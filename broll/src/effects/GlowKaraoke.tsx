// Glow karaoke: the spoken sentence builds up word by word. The word being said is bright with a soft glow and a
// touch bigger, the ones already said fall back dim, and the camera eases toward the line being spoken. When the
// key phrase (highlight) is said, an accent box wipes in behind it and it stays bright; a blinking underscore cursor
// trails the last word. For the closing line or the thesis of a video.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, prog, useInOut, useUnit, wordTimes } from '../lib/common';
import { face, plainClassic, readable, useVibe } from '../lib/vibe';
import { Backdrop, drift, driftCss, glide, glow, spread, stageInk, textWidth } from '../lib/glow';

type P = Common & { text: string; highlight: string; stage: string; size: number; cursor: boolean; driftAmt: number };

const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');

export const GlowKaraoke: React.FC<P> = (p) => {
    const words = String(p.text || 'And the reason is simple. It was made to solve my problem').split(/\s+/).filter(Boolean).slice(0, 30);
    const n = words.length;
    const { frame: f0, real, fps, durationInFrames: D } = useInOut(p, (D0) => Math.round(D0 * 0.8));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p), C = plainClassic(p, L);
    const times = wordTimes(p, n);
    const frame = times ? real : f0;
    const at = times || spread(n, 0, Math.max(n, Math.round(D * 0.8)));
    const size = Math.max(24, Number(p.size) || 62);
    const ink = stageInk(p.stage, L.bare.color);
    const font = face(L, 'display', { fontFamily: FONT.sans, fontWeight: 700, letterSpacing: '-0.015em' }, C);

    // highlight phrase: the first run of words matching it
    const hl = String(p.highlight || '').split(/\s+/).map(norm).filter(Boolean);
    let h0 = -1;
    if (hl.length) for (let i = 0; i + hl.length <= n && h0 < 0; i++) if (hl.every((w, j) => norm(words[i + j]) === w)) h0 = i;
    const inHl = (i: number) => h0 >= 0 && i >= h0 && i < h0 + hl.length;

    // lines: wrap at ~900 design px
    const maxW = 900, sp = size * 0.28;
    const lines: number[][] = [[]];
    let lw = 0;
    words.forEach((w, i) => {
        const ww = textWidth(w, size);
        if (lw > 0 && lw + sp + ww > maxW) { lines.push([]); lw = 0; }
        lines[lines.length - 1].push(i); lw += (lw > 0 ? sp : 0) + ww;
    });
    const lineOf = (i: number) => lines.findIndex((l) => l.includes(i));
    let c = -1;
    for (let i = 0; i < n; i++) if (frame >= at[i]) c = i;
    const lh = size * 1.3;
    // camera: ease toward the line being spoken
    const cl = Math.max(0, lineOf(Math.max(0, c)));
    const prevL = c > 0 ? lineOf(c - 1) : cl;
    const lineK = cl !== prevL ? glide(frame, at[c], fps) : 1;
    const camY = (prevL + (cl - prevL) * lineK) * lh - ((lines.length - 1) * lh) / 2;
    const hlDone = h0 >= 0 && c >= h0 + hl.length - 1 ? prog(frame, at[h0 + hl.length - 1], at[h0 + hl.length - 1] + 8) : 0;
    const d = drift(real, fps, Number(p.driftAmt ?? 1));
    const blink = Math.floor(real / Math.round(fps * 0.45)) % 2 === 0;

    return (
        <Full p={p}>
            <Backdrop stage={p.stage} u={u} accent={L.accent} />
            <div style={{ position: 'absolute', left: clamp(p.x ?? 0.5) * W, top: clamp(p.y ?? 0.5) * H, transform: `${driftCss(d)} translateY(${(-camY * 0.35 * u).toFixed(1)}px)` }}>
                {lines.map((l, li) => {
                    const y = li * lh - ((lines.length - 1) * lh) / 2;
                    const lineW = l.reduce((s, i, j) => s + textWidth(words[i], size) + (j ? sp : 0), 0);
                    let x = -lineW / 2;
                    return l.map((i) => {
                        const ww = textWidth(words[i], size);
                        const left = x; x += ww + sp;
                        if (i > c) return null;
                        const cur = i === c;
                        const k = clamp((frame - at[i]) / 4);
                        const hi = inHl(i);
                        const lit = cur || (hi && hlDone > 0);
                        const op = lit ? 1 : 0.32;
                        return (
                            <div key={i} style={{ position: 'absolute', left: left * u, top: y * u, transform: `translateY(-50%) translateY(${((1 - k) * 12 * u).toFixed(1)}px) scale(${cur ? 1.04 : 1})`,
                                transformOrigin: '0 50%', ...font, fontSize: size * u, lineHeight: 1, whiteSpace: 'nowrap', opacity: op * clamp(k * 1.5 + 0.3),
                                color: hi && hlDone > 0 ? readable(L.accent) : ink,
                                textShadow: cur && !(hi && hlDone > 0) && p.stage !== 'light' && p.stage !== 'grid' ? glow('#ffffff', 22 * u, 0.55) : p.stage === 'none' || !p.stage ? L.bare.shadow : undefined }}>
                                {hi && hlDone > 0 && (
                                    <span style={{ position: 'absolute', left: -10 * u, right: -(sp + 10) * u * (i === h0 + hl.length - 1 ? 0.35 : 1), top: '-14%', bottom: '-14%', zIndex: -1,
                                        background: L.accent, boxShadow: glow(L.accent, 20 * u, 0.6), transformOrigin: '0 50%',
                                        transform: `scaleX(${clamp(hlDone * hl.length - (i - h0))})` }} />
                                )}
                                {words[i]}
                                {p.cursor !== false && cur && blink && <span style={{ marginLeft: sp * 0.5 * u, color: ink, opacity: 0.9 }}>_</span>}
                            </div>
                        );
                    });
                })}
            </div>
        </Full>
    );
};
