// Word run: Number run for a line of words. The words arrive one by one on a single line, each sliding in from the
// right; the camera rides along (motion-blurred) so the newest word stays in view near the right of the frame, a
// glowing accent cursor leads the line, and at the end (pullBack) the camera pulls back until the whole line fits on
// its underline. Synced word by word with props._times (clip frames); otherwise the words are spread over the build.
import React from 'react';
import { spring, useVideoConfig } from 'remotion';
import { loadFont as loadDMSerif } from '@remotion/google-fonts/DMSerifDisplay';
import { Common, FONT, Full, clamp, useInOut, useUnit, wordTimes } from '../lib/common';
import { useVibe } from '../lib/vibe';
import { Backdrop, BlurDefs, blurUrl, drift, driftCss, glide, glow, spread, stageInk, textWidth } from '../lib/glow';

const DMSERIF = loadDMSerif('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily;

type P = Common & { text: string; accentWords: string[]; stage: string; size: number; font: string; ink?: string; accentStyle?: string; pullBack: boolean; cursor: boolean; driftAmt: number };

// Real advance widths from the loaded face (the render waits for the font), so the gaps stay even and the pulled-back
// line fits; the Poppins table in glow.tsx is a fallback when there is no canvas.
const widths = new Map<string, number>();
let ctx: CanvasRenderingContext2D | null | undefined;
function measure(s: string, px: number, serif: boolean) {
    const key = `${serif ? 's' : 'n'}|${px}|${s}`;
    const hit = widths.get(key);
    if (hit !== undefined) return hit;
    if (ctx === undefined) ctx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
    let w = textWidth(s, px) * (serif ? 0.92 : 1);
    if (ctx) {
        ctx.font = serif ? `400 ${px}px "${DMSERIF}"` : `800 ${px}px "${FONT.sans}"`;
        w = ctx.measureText(s).width * (serif ? 0.99 : 0.975);   // letter-spacing below
    }
    widths.set(key, w);
    return w;
}

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}$%]/gu, '');

export const WordRun: React.FC<P> = (p) => {
    const words = String(p.text || 'Before I invested a single dollar').split(/\s+/).filter(Boolean).slice(0, 24);
    const n = words.length;
    const { frame: f0, real, fps, durationInFrames: D } = useInOut(p, (D0) => Math.round(D0 * 0.7));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p);
    const times = wordTimes(p, n);
    const frame = times ? real : f0;
    const at = times || spread(n, 0, Math.max(n, Math.round(D * 0.7)));
    const size = Math.max(30, Number(p.size) || 130);
    const serif = String(p.font || 'serif') !== 'sans';
    const wOf = (s: string) => measure(s, size, serif);
    const gap = size * 0.28;
    const ink = p.ink || stageInk(p.stage, L.bare.color);
    const accent = new Set((p.accentWords || []).map(clean).filter(Boolean));
    // accent words: a solid rounded box in the accent behind white type (default), or the old glowing accent type
    const boxed = String(p.accentStyle || 'box') === 'box';
    const padX = boxed ? size * 0.2 : 0;
    const isAccAt = (i: number) => accent.has(clean(words[i]));

    // each word's left edge and the line's right edge after it
    const lx: number[] = [], rx: number[] = [];
    let run = 0;
    for (let i = 0; i < n; i++) { const px = isAccAt(i) ? padX : 0; lx.push(run + px); run += wOf(words[i]) + px * 2; rx.push(run); run += gap; }
    const full = n ? rx[n - 1] : 0;
    const view = W / (Math.min(W, H) / 1080) / (p.scale || 1) - 140;   // usable frame width at the design size
    // the camera, as the line's left edge (0 = frame centre): centred while short, then the newest word's end is
    // held at 72 % of the view and the line runs off the left (continuous where the two meet, as in Number run)
    const target = (i: number) => (i < 0 ? 0 : rx[i] <= view * 0.44 ? -rx[i] / 2 : view * 0.22 - rx[i]);
    let c = -1;
    for (let i = 0; i < n; i++) if (frame >= at[i]) c = i;
    const camAt = (f: number) => {
        let ci = -1;
        for (let i = 0; i < n; i++) if (f >= at[i]) ci = i;
        if (ci <= 0) return target(0);
        return target(ci - 1) + (target(ci) - target(ci - 1)) * glide(f, at[ci], fps);
    };
    const lastAt = n ? at[n - 1] : 0;
    const pbStart = lastAt + Math.round(fps * 0.16);
    const pb = p.pullBack === false || frame < pbStart ? 0 : spring({ frame: frame - pbStart, fps, config: { damping: 18, stiffness: 210, mass: 0.8 } });
    const fit = Math.min(1, view / Math.max(1, full));
    const camNow = camAt(frame);
    const x0 = camNow + (-full / 2 - camNow) * pb;
    const sc = 1 + (fit - 1) * pb;
    // motion blur along the ride, capped so the line still reads mid-move
    const dxRaw = (camNow - camAt(frame - 1)) * u * (1 - pb);
    const dx = Math.sign(dxRaw) * Math.min(Math.abs(dxRaw) * 0.35, 7 * u);
    const typing = frame < pbStart;
    const blink = typing || Math.floor((frame - pbStart) / Math.round(fps * 0.4)) % 2 === 0;
    const d = drift(real, fps, Number(p.driftAmt ?? 1));
    const bare = p.stage === 'none' || !p.stage;
    const font: React.CSSProperties = serif ? { fontFamily: DMSERIF, fontWeight: 400, letterSpacing: '-0.01em' } : { fontFamily: FONT.sans, fontWeight: 800, letterSpacing: '-0.025em' };
    const id = 'wr-blur';
    // the cursor rides just after the newest word as it slides in
    const slideK = (i: number) => (i < 0 ? 1 : spring({ frame: frame - at[i], fps, config: { damping: 16, stiffness: 240, mass: 0.6 } }));
    const kc = slideK(c);
    const curX = c < 0 ? 0 : rx[c] + (1 - kc) * size * 0.9;

    return (
        <Full p={p}>
            <Backdrop stage={p.stage} u={u} accent={L.accent} />
            <BlurDefs id={id} dx={dx} dy={0} />
            <div style={{ position: 'absolute', left: clamp(p.x ?? 0.5) * W, top: clamp(p.y ?? 0.5) * H, transform: `${driftCss(d)} scale(${sc})` }}>
                <div style={{ position: 'absolute', left: x0 * u, top: 0, filter: blurUrl(id, dx, 0) }}>
                    {words.map((w, i) => {
                        if (i > c) return null;
                        const k = slideK(i);
                        const isAcc = isAccAt(i);
                        const box = isAcc && boxed;
                        return (
                            <div key={i} style={{ position: 'absolute', left: lx[i] * u, top: 0, transform: `translate(${((1 - k) * size * 0.9 * u).toFixed(1)}px, -50%)`,
                                opacity: clamp(k * 1.6), ...font, fontSize: size * u, lineHeight: 1, whiteSpace: 'nowrap', color: box ? '#ffffff' : isAcc ? L.accent : ink,
                                ...(box ? { background: L.accent, borderRadius: size * 0.16 * u, padding: `${(size * 0.1 * u).toFixed(1)}px ${(padX * u).toFixed(1)}px ${(size * 0.14 * u).toFixed(1)}px`, marginLeft: -padX * u } : {}),
                                textShadow: box ? undefined : isAcc ? glow(L.accent, 22 * u, 0.7) : bare ? L.bare.shadow : p.stage === 'dark' ? `0 0 ${(40 * u).toFixed(0)}px rgba(255,255,255,.18)` : undefined }}>{w}</div>
                        );
                    })}
                    {p.cursor !== false && c >= 0 && (
                        <div style={{ position: 'absolute', left: (curX + size * 0.06) * u, top: 0, transform: 'translateY(-50%)', width: size * 0.08 * u, height: size * 0.86 * u,
                            background: L.accent, borderRadius: 4 * u, opacity: blink ? 1 - pb : 0, boxShadow: glow(L.accent, 26 * u, 0.9) }} />
                    )}
                </div>
                {p.pullBack !== false && (
                    <div style={{ position: 'absolute', left: (-full / 2 - 20) * u, top: size * 0.6 * u, width: (full + 40) * u, height: Math.max(2, 3 * u),
                        background: p.stage === 'dark' || bare ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.15)', opacity: pb }} />
                )}
            </div>
        </Full>
    );
};
