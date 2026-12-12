// Shared pieces of the "Glow explainer" effects (effects.json group "Glow explainer"), the motion-designer explainer
// look: a soft vignetted stage (white or near-black room whose corners fall off), a camera that never stands still
// (slow push and sway), pops that overshoot and settle, directional motion blur on fast moves, and glow on the
// accent. Every one of them reads the clip's vibe (lib/vibe.tsx) for its colours and fonts; Glow Pop is the vibe
// made for them.
import React from 'react';
import { AbsoluteFill, spring } from 'remotion';
import { clamp } from './common';
import { tint } from './vibe';

export const STAGES = ['none', 'light', 'dark', 'grid'] as const;
export type Stage = typeof STAGES[number];

// The stage behind a graphic. none = straight over the footage. grid = the light room with a faint accent grid
// (a design-tool canvas). `k` fades it in.
export const Backdrop: React.FC<{ stage?: string; k?: number; accent?: string; u?: number }> = ({ stage, k = 1, accent = '#e01be0', u = 1 }) => {
    if (stage !== 'light' && stage !== 'dark' && stage !== 'grid') return null;
    const room = stage === 'dark'
        ? 'radial-gradient(ellipse 78% 62% at 50% 46%, #2b2a30 0%, #19181c 58%, #0b0b0d 100%)'
        : 'radial-gradient(ellipse 78% 62% at 50% 46%, #ffffff 0%, #f6f5f8 56%, #d6d5da 100%)';
    const cell = Math.round(54 * u);
    const grid = stage === 'grid'
        ? `linear-gradient(${tint(accent, 0.09)} 1px, transparent 1px), linear-gradient(90deg, ${tint(accent, 0.09)} 1px, transparent 1px)`
        : '';
    return (
        <AbsoluteFill style={{ opacity: clamp(k), background: stage === 'grid' ? `${tint(accent, 0.05)}` : undefined }}>
            <AbsoluteFill style={{ background: room, opacity: stage === 'grid' ? 0.9 : 1 }} />
            {grid && <AbsoluteFill style={{ backgroundImage: grid, backgroundSize: `${cell}px ${cell}px` }} />}
        </AbsoluteFill>
    );
};

// Text colour on a stage (none: the vibe's bare colour, for text straight on footage).
export function stageInk(stage: string | undefined, bare: string) {
    return stage === 'dark' ? '#ffffff' : stage === 'light' || stage === 'grid' ? '#121214' : bare;
}

// The camera drift: a slow push with a little sway, so a held graphic still breathes. amt 0 = locked off.
export function drift(frame: number, fps: number, amt = 1) {
    const t = frame / Math.max(1, fps);
    return { x: Math.sin(t * 0.9) * 6 * amt, y: Math.cos(t * 0.7) * 5 * amt, s: 1 + t * 0.014 * amt, r: Math.sin(t * 0.5) * 0.35 * amt };
}
export const driftCss = (d: ReturnType<typeof drift>) => `translate(${d.x.toFixed(2)}px, ${d.y.toFixed(2)}px) scale(${d.s.toFixed(4)}) rotate(${d.r.toFixed(3)}deg)`;

// A layered glow (text-shadow or box-shadow value) in `c`.
export const glow = (c: string, px = 24, a = 1) =>
    `0 0 ${(px * 0.35).toFixed(1)}px ${tint(c, 0.9 * a)}, 0 0 ${px.toFixed(1)}px ${tint(c, 0.55 * a)}, 0 0 ${(px * 2.2).toFixed(1)}px ${tint(c, 0.3 * a)}`;

// The overshoot pop: a fast, under-damped spring (0 → past 1 → 1) starting at frame `at`. The vibe's own spring is
// made livelier, never calmer, so even Editorial pops here.
export function pop(frame: number, at: number, fps: number, cfg: { damping: number; stiffness: number; mass: number }) {
    if (frame < at) return 0;
    return spring({ frame: frame - at, fps, config: { damping: Math.min(cfg.damping, 11), stiffness: Math.max(cfg.stiffness, 230), mass: Math.min(cfg.mass, 0.8) } });
}

// A quick ease for camera moves (fast in, long settle), 0..1 from frame `at`.
export function glide(frame: number, at: number, fps: number) {
    if (frame < at) return 0;
    return spring({ frame: frame - at, fps, config: { damping: 24, stiffness: 260, mass: 0.7 } });
}

// Directional motion blur: an SVG filter blurring along the move. Render <BlurDefs/> once, then
// style={{ filter: blurUrl(id, dx, dy) }} where dx / dy are the move in px this frame.
export const BlurDefs: React.FC<{ id: string; dx: number; dy: number }> = ({ id, dx, dy }) => {
    const sx = Math.min(40, Math.abs(dx) * 0.45), sy = Math.min(40, Math.abs(dy) * 0.45);
    return (
        <svg width={0} height={0} style={{ position: 'absolute' }} aria-hidden>
            <filter id={id} x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation={`${sx.toFixed(2)} ${sy.toFixed(2)}`} />
            </filter>
        </svg>
    );
};
export const blurUrl = (id: string, dx: number, dy: number) => (Math.abs(dx) > 1.2 || Math.abs(dy) > 1.2 ? `url(#${id})` : undefined);

// Width of a word at `px`, from Poppins ExtraBold's advance widths (ASCII 32..126, in 1/1000 em; measured from the
// font file 2026-12-11). Lays words out on a line without measuring the DOM, so every render is the same. Narrower
// faces (Inter) come out a little wide, which only opens the gaps.
const ADV = [191, 423, 451, 919, 661, 904, 814, 243, 470, 470, 548, 589, 314, 578, 301, 426, 657, 387, 569, 610, 691, 655, 635, 523, 653, 606,
    302, 366, 524, 661, 519, 538, 1104, 755, 671, 758, 735, 548, 561, 757, 743, 308, 584, 726, 491, 935, 765, 787, 636, 788, 661, 620, 604, 712,
    747, 1076, 739, 701, 613, 522, 840, 521, 733, 772, 307, 680, 680, 607, 680, 616, 373, 680, 686, 308, 307, 647, 308, 1067, 686, 636, 680, 680,
    447, 568, 421, 686, 649, 885, 628, 655, 507, 492, 277, 492, 674];
export function textWidth(s: string, px: number) {
    let w = 0;
    for (const ch of String(s)) {
        const c = ch.codePointAt(0) || 0;
        w += c >= 32 && c <= 126 ? ADV[c - 32] : 680;
    }
    return (w / 1000) * px;
}

// Even spread of n items over [a, b) frames, used when a clip is not synced word by word.
export const spread = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => Math.round(a + (i * (b - a)) / Math.max(1, n)));
