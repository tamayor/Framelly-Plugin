#!/usr/bin/env node
// B-roll render worker (run with the system's Node by src/main/broll.js).
//   node render.mjs --serve        one job per JSON line on stdin, answers on stdout (keeps the bundle and browser warm)
//   node render.mjs job.json       one job, then exits
// Job: { id, op: "video" | "still" | "strip", effect, props, width, height, fps, frames, frame?, scale?, count?, out }
// strip: `count` small frames spread over the clip, rendered in one parallel pass into the folder `out` (f<frame>.png),
// so the panel's Moment slider can scrub without a render per move.
// Answers: "PROGRESS {id, p}", "RESULT {id, out, ms, ...}", "ERROR {id, error}", and "READY" once warm.
// The bundle is cached in .bundle/<hash of src + effects.json>, so it is only rebuilt when an effect changes.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import readline from 'node:readline';
import { fileURLToPath } from 'node:url';
import { bundle } from '@remotion/bundler';
import { ensureBrowser, openBrowser, renderFrames, renderMedia, renderStill, selectComposition } from '@remotion/renderer';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ENTRY = path.join(HERE, 'src', 'index.ts');
const say = (tag, obj) => process.stdout.write(tag + (obj === undefined ? '' : ' ' + JSON.stringify(obj)) + '\n');

function srcHash() {
    const h = crypto.createHash('sha1');
    const walk = (d) => {
        for (const n of fs.readdirSync(d).sort()) {
            const p = path.join(d, n), st = fs.statSync(p);
            if (st.isDirectory()) walk(p); else h.update(p + ':' + st.size + ':' + st.mtimeMs);
        }
    };
    walk(path.join(HERE, 'src'));
    const ej = path.join(HERE, 'effects.json');
    h.update(fs.readFileSync(ej));
    return h.digest('hex').slice(0, 12);
}

let serveUrl = null, servedHash = null, browser = null;

// Image fields (effects.json type "image") hold a file path; the page cannot read the disk, so the picture goes in as
// a data URL. A missing or unreadable file becomes '' (the effect draws its placeholder).
const MIME = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif', svg: 'image/svg+xml' };
let registryCache = null;
function imageKeys(effect) {
    try {
        const st = fs.statSync(path.join(HERE, 'effects.json'));
        if (!registryCache || registryCache.t !== st.mtimeMs) registryCache = { t: st.mtimeMs, reg: JSON.parse(fs.readFileSync(path.join(HERE, 'effects.json'), 'utf8')) };
        const e = registryCache.reg.effects.find((x) => x.id === effect);
        return e ? e.fields.filter((f) => f.type === 'image').map((f) => f.key) : [];
    } catch { return []; }
}
function withImages(effect, props) {
    const out = { ...props };
    for (const k of imageKeys(effect)) {
        const v = String(out[k] || '').trim();
        if (!v || /^(data:|https?:)/i.test(v)) continue;
        try {
            const file = v.replace(/^file:\/\//, '').replace(/^~(?=\/)/, process.env.HOME || '~');
            out[k] = dataUrl(file);
        } catch { out[k] = ''; }
    }
    // from the footage (src/main/broll-footage.js): one cut-out picture, and small frames of the timeline's clips
    if (out._image) { try { out._image = dataUrl(out._image); } catch { delete out._image; } }
    if (Array.isArray(out._thumbs)) out._thumbs = out._thumbs.map((f) => { try { return dataUrl(f); } catch { return null; } }).filter(Boolean);
    return out;
}
function dataUrl(file) {
    if (/^data:/i.test(file)) return file;
    const mime = MIME[path.extname(file).slice(1).toLowerCase()];
    if (!mime) throw new Error('not a picture');
    return 'data:' + mime + ';base64,' + fs.readFileSync(file).toString('base64');
}

// props._seq.dir: a folder of footage frames (c%05d.png cut-outs, f%05d.jpg frames, p%05d.jpg clean plates);
// props._bg.dir: a video backdrop's frames (b%05d.jpg). The page can only load what the bundle's server serves, so each
// folder is linked into the bundle for this job (hard links, a copy across volumes) and the effect gets its URL in
// .url. Returns the function that takes them out again.
// props._assets.dir: a collage project's assets/ folder (pictures and video clips by name), linked the same way.
const FRAME_FILE = /^[cfpb]\d{5}\.(png|jpg)$/;
const ASSET_FILE = /^[^/\\]+\.(png|jpe?g|webp|svg|mp4|webm|mov)$/i;
function linkFootage(props, serveDir) {
    const made = [];
    for (const key of ['_seq', '_bg', '_assets']) {
        const seq = props[key];
        if (!seq || !seq.dir || !fs.existsSync(seq.dir)) { delete props[key]; continue; }
        const name = (key === '_assets' ? 'assets-' : 'footage-') + crypto.randomBytes(4).toString('hex');
        const to = path.join(serveDir, name);
        fs.mkdirSync(to, { recursive: true });
        made.push(to);
        for (const n of fs.readdirSync(seq.dir)) {
            if (!(key === '_assets' ? ASSET_FILE : FRAME_FILE).test(n)) continue;
            try { fs.linkSync(path.join(seq.dir, n), path.join(to, n)); } catch { fs.copyFileSync(path.join(seq.dir, n), path.join(to, n)); }
        }
        props[key] = { ...seq, url: name, dir: undefined };
    }
    return () => { for (const to of made) { try { fs.rmSync(to, { recursive: true, force: true }); } catch { /* next bundle clears it */ } } };
}

// Which Chrome: $BROLL_CHROME, else Remotion's own (the version its renderer is made for), then the fallbacks:
// the Chrome for Testing 154 that setup-chrome.mjs puts in .chrome/, Puppeteer's cached 154 / 152.
// In Nov 2026 Remotion's Chrome 157 never drew a frame on this Mac (its GPU process hung at start-up, every render
// timed out at "Waiting for root component to load"), so 154 was pinned. On 2026-12-22 157 rendered fine in every gl
// mode. So each Chrome is now tried with a small probe render when the worker opens it: one that hangs is skipped and
// remembered in .chrome/bad.json (per version, for 14 days), so the slow probe happens once and not on every start.
const CHROME_REL = 'chrome-headless-shell-mac-arm64/chrome-headless-shell';
const BAD_FILE = path.join(HERE, '.chrome', 'bad.json');
const BAD_DAYS = 14;
const PROBE_MS = 20000;
function chromeCandidates() {
    const home = process.env.HOME || '';
    if (process.env.BROLL_CHROME) return [{ exe: process.env.BROLL_CHROME, key: 'env:' + process.env.BROLL_CHROME }];
    let ownVersion = 'unknown';
    try { ownVersion = fs.readFileSync(path.join(HERE, 'node_modules', '.remotion', 'chrome-headless-shell', 'VERSION'), 'utf8').trim(); } catch { /* not downloaded yet: ensureBrowser does it */ }
    const fallbacks = [
        path.join(HERE, '.chrome', CHROME_REL),
        path.join(home, '.cache/puppeteer/chrome-headless-shell/mac_arm-154.0.8037.57', CHROME_REL),
        path.join(home, '.cache/puppeteer/chrome-headless-shell/mac_arm-152.0.7977.42', CHROME_REL)
    ].filter((p) => fs.existsSync(p));
    return [{ exe: null, key: 'remotion:' + ownVersion }, ...[...new Set(fallbacks)].map((exe) => ({ exe, key: exe }))];
}
function readBad() {
    try {
        const all = JSON.parse(fs.readFileSync(BAD_FILE, 'utf8'));
        const cut = Date.now() - BAD_DAYS * 86400000;
        return Object.fromEntries(Object.entries(all).filter(([, at]) => Date.parse(at) > cut));
    } catch { return {}; }
}
function markBad(key) {
    try {
        fs.mkdirSync(path.dirname(BAD_FILE), { recursive: true });
        fs.writeFileSync(BAD_FILE, JSON.stringify({ ...readBad(), [key]: new Date().toISOString() }, null, 2));
    } catch { /* only a memo */ }
}
// The probe: open the composition list and draw one small frame, which is where a hanging Chrome gets stuck.
async function probe(br, url) {
    let id = null;
    try { id = JSON.parse(fs.readFileSync(path.join(HERE, 'effects.json'), 'utf8')).effects[0].id; } catch { return; }
    const inputProps = { _w: 320, _h: 180, _fps: 30, _frames: 30 };
    const composition = await selectComposition({ serveUrl: url, id, inputProps, puppeteerInstance: br, timeoutInMilliseconds: PROBE_MS });
    await renderStill({ serveUrl: url, composition, inputProps, frame: 15, output: path.join(HERE, '.bundle', 'probe.png'), imageFormat: 'png', puppeteerInstance: br, overwrite: true, timeoutInMilliseconds: PROBE_MS });
}
async function openWorkingBrowser(url) {
    const bad = readBad();
    const all = chromeCandidates();
    const tries = all.filter((c) => !bad[c.key]);
    if (!tries.length) tries.push(...all);       // all marked bad: try them again rather than not at all
    let lastErr = null;
    for (const c of tries) {
        let br = null;
        try {
            if (!c.exe) await ensureBrowser();
            br = await openBrowser('chrome', { browserExecutable: c.exe, chromiumOptions: { gl: 'angle' } });
            if (tries.length > 1) await probe(br, url);       // a single choice is used as it is
            process.stderr.write('chrome: ' + c.key + '\n');
            return br;
        } catch (e) {
            lastErr = e;
            process.stderr.write('chrome: ' + c.key + ' failed: ' + String(e && e.message || e).split('\n')[0] + '\n');
            try { await br?.close({ silent: true }); } catch { /* gone */ }
            if (tries.length > 1) markBad(c.key);
        }
    }
    throw lastErr || new Error('No Chrome could render');
}

async function warm() {
    const hash = srcHash();
    if (serveUrl && hash === servedHash) return serveUrl;
    const outDir = path.join(HERE, '.bundle', hash);
    if (fs.existsSync(path.join(outDir, 'index.html'))) {
        serveUrl = outDir;
    } else {
        // drop older bundles
        try { for (const n of fs.readdirSync(path.join(HERE, '.bundle'))) fs.rmSync(path.join(HERE, '.bundle', n), { recursive: true, force: true }); } catch { /* none yet */ }
        serveUrl = await bundle({ entryPoint: ENTRY, outDir, webpackOverride: (c) => c });
    }
    servedHash = hash;
    if (!browser) browser = await openWorkingBrowser(serveUrl);
    return serveUrl;
}

async function run(job) {
    const t0 = Date.now();
    const url = await warm();
    const inputProps = { ...withImages(job.effect, job.props || {}), _w: job.width, _h: job.height, _fps: job.fps, _frames: job.frames };
    const unlink = linkFootage(inputProps, url);
    try { return await render(job, url, inputProps, t0); } finally { unlink(); }
}

async function render(job, url, inputProps, t0) {
    const composition = await selectComposition({ serveUrl: url, id: job.effect, inputProps, puppeteerInstance: browser });
    fs.mkdirSync(path.dirname(job.out), { recursive: true });
    const scale = Math.max(0.1, Math.min(1, Number(job.scale) || 1));
    if (job.op === 'still') {
        const frame = Math.max(0, Math.min(composition.durationInFrames - 1, Math.round(job.frame ?? composition.durationInFrames * 0.6)));
        await renderStill({ serveUrl: url, composition, inputProps, frame, output: job.out, imageFormat: 'png', puppeteerInstance: browser, overwrite: true, scale });
        return { out: job.out, frame, ms: Date.now() - t0 };
    }
    if (job.op === 'strip') {
        const D = composition.durationInFrames, n = Math.max(2, Math.min(60, Math.round(job.count || 24)));
        const frames = [...new Set(Array.from({ length: n }, (_, i) => Math.round(i * (D - 1) / (n - 1))))];
        fs.mkdirSync(job.out, { recursive: true });
        const tmp = job.out + '.part';
        fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true });
        try {
            await renderFrames({ serveUrl: url, composition, inputProps, frames, imageFormat: 'png', puppeteerInstance: browser, scale,
                outputDir: null, onStart: () => {}, onFrameUpdate: () => {},
                onFrameBuffer: (buf, frame) => { fs.writeFileSync(path.join(tmp, 'f' + frame + '.png'), buf); } });
            fs.rmSync(job.out, { recursive: true, force: true });
            fs.renameSync(tmp, job.out);
        } catch (err) {
            fs.rmSync(tmp, { recursive: true, force: true });
            throw err;
        }
        return { out: job.out, frames, total: D, ms: Date.now() - t0 };
    }
    const opaque = job.opaque === true || ((job.effect === 'reason-scene' || job.effect === 'collage-track') && job.opaque !== false);   // opaque: false = keep the alpha (a split-screen thought: photos above, the speaker showing below)
    const tmp = job.out + (opaque ? '.part.mp4' : '.part.mov');
    try {
        await renderMedia({
            serveUrl: url, composition, inputProps, outputLocation: tmp, overwrite: true, puppeteerInstance: browser,
            ...(opaque
                ? { codec: 'h264', pixelFormat: 'yuv420p', crf: 16, imageFormat: 'jpeg' }
                : { codec: 'prores', proResProfile: '4444', pixelFormat: 'yuva444p10le', imageFormat: 'png' }),
            muted: true,
            // draft: a smaller file for scrubbing in Resolve (the clip is set to Fit there); finalize re-renders at 1
            scale,
            // Every overlay is written with the Rec.709 matrix and tags, which is how Resolve reads an HD ProRes file.
            // Without it ffmpeg writes BT.601 untagged: footage inside the picture came back off its own clip (a
            // (160, 90, 80) wall read back as (166, 96, 78)) and flat colours shifted (matcha #8ccf8e as about
            // (135, 197, 140)). Clips rendered before 2026-11-13 keep the old shift until they are re-rendered.
            colorSpace: 'bt709',
            onProgress: ({ progress }) => say('PROGRESS', { id: job.id, p: Math.round(progress * 100) / 100 })
        });
        fs.renameSync(tmp, job.out);
    } catch (err) {
        fs.rmSync(tmp, { force: true });
        throw err;
    }
    return { out: job.out, frames: composition.durationInFrames, fps: composition.fps, ms: Date.now() - t0 };
}

async function main() {
    const arg = process.argv[2];
    if (arg === '--serve') {
        try { await warm(); say('READY'); } catch (e) { say('ERROR', { id: null, error: String(e && e.stack || e) }); process.exit(1); }
        const rl = readline.createInterface({ input: process.stdin });
        let chain = Promise.resolve();
        rl.on('line', (line) => {
            let job;
            try { job = JSON.parse(line); } catch { return; }
            if (job.op === 'quit') { chain.then(async () => { try { await browser?.close({ silent: true }); } catch { /* gone */ } process.exit(0); }); return; }
            chain = chain.then(async () => {
                try { say('RESULT', { id: job.id, ...(await run(job)) }); } catch (e) {
                    say('ERROR', { id: job.id, error: String(e && e.message || e) });
                    // Chrome may have crashed or hung: drop it so the next job's warm() opens a fresh one
                    const dead = browser; browser = null;
                    try { await dead?.close({ silent: true }); } catch { /* gone */ }
                }
            });
        });
        rl.on('close', async () => { await chain; try { await browser?.close({ silent: true }); } catch { /* gone */ } process.exit(0); });
        return;
    }
    if (!arg) { console.error('usage: node render.mjs --serve | job.json'); process.exit(2); }
    const job = JSON.parse(fs.readFileSync(arg, 'utf8'));
    try { say('RESULT', { id: job.id, ...(await run(job)) }); } catch (e) { say('ERROR', { id: job.id, error: String(e && e.stack || e) }); process.exitCode = 1; }
    try { await browser?.close({ silent: true }); } catch { /* gone */ }
}

main();
