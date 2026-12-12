// Scale jump: size as meaning. The first word arrives giant, cropped by the frame and pushing in; a hard cut to it at
// a middle size for two frames; a cut again to line size, and the rest of the line joins word by word (the line
// re-centres on each word as a cut). The finished line keeps a slow idle. The first word must be short (up to about
// 9 letters) or the giant reads as noise. Synced, the giant lands on the first word and each later word on its own.
// Move after cinetic's ScaleJump (github.com/Leonxlnx/cinetic, MIT): giant 3.9x pushing 1 -> 1.12 over 9 f, 2 f at
// 1.7x, then line size; it starts low, cropped by the bottom edge, and rises as it grows.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, useInOut, useUnit, wordTimes } from '../lib/common';
import { face, plainClassic, useVibe } from '../lib/vibe';
import { Backdrop, drift, driftCss, glow, stageInk, textWidth } from '../lib/glow';

type P = Common & { text: string; accentWords: string[]; stage: string; size: number; big: number; hold: number; driftAmt: number };

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}$%]/gu, '');

export const ScaleJump: React.FC<P> = (p) => {
    const words = String(p.text || 'Everything changed that year').split(/\s+/).filter(Boolean).slice(0, 12);
    const n = words.length;
    const hold = Math.max(3, Math.round(Number(p.hold) || 9)), midFor = 2;
    const { frame: f0, real, fps, durationInFrames: D } = useInOut(p, (D0) => Math.round(Math.min(D0 * 0.8, hold + midFor + 12 * n)));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p), C = plainClassic(p, L);
    const times = wordTimes(p, n);
    const frame = times ? real : f0;
    const at = times ? times[0] : 0;
    const lineAt = at + hold + midFor;
    const step = times ? 0 : Math.max(4, Math.round((Math.min(D * 0.8, hold + midFor + 12 * n) - hold - midFor) / Math.max(1, n)));
    const T = words.map((_, i) => (i === 0 ? lineAt : Math.max(lineAt, times ? times[i] : lineAt + step * i)));
    const big = Math.max(1.5, Number(p.big) || 3.9);
    // the finished line fits 90 % of the frame width (the giant is meant to crop)
    const want = Math.max(40, Number(p.size) || 150);
    const lineW = (words.reduce((a, w) => a + textWidth(w, want), 0) + want * 0.26 * (n - 1)) * useUnit() * (p.scale || 1);
    const size = lineW > W * 0.9 ? want * (W * 0.9) / lineW : want;
    const ink = stageInk(p.stage, L.bare.color);
    const font = face(L, 'display', { fontFamily: FONT.sans, fontWeight: 600, letterSpacing: '-0.03em' }, C);
    const accent = new Set((p.accentWords || []).map(clean).filter(Boolean));
    const shadow = !p.stage || p.stage === 'none' ? L.bare.shadow : undefined;
    const cx = clamp(p.x ?? 0.5) * W, cy = clamp(p.y ?? 0.5) * H;
    const colour = (w: string) => (accent.has(clean(w)) ? L.accent : ink);

    let body: React.ReactNode = null;
    if (frame >= at && frame < lineAt) {
        const giant = frame < at + hold;
        // an exponential push still moving on the cut (it hands its speed to the cut, never stops dead before it)
        const k = (1 - Math.pow(0.5, (frame - at + 1) / 4)) / (1 - Math.pow(0.5, hold / 4));
        const s = giant ? big * (1 + 0.12 * k) : 1.7;
        const dy = giant ? size * big * (0.38 - 0.23 * k) : 0;
        body = (
            <div style={{ position: 'absolute', left: cx, top: cy + dy * u, transform: `translate(-50%, -50%) scale(${s})`, ...font, fontSize: size * u,
                lineHeight: 1.2, whiteSpace: 'pre', color: colour(words[0]), textShadow: shadow }}>{words[0]}</div>
        );
    } else if (frame >= lineAt) {
        const d = drift(Math.max(0, frame - T[n - 1]), fps, Number(p.driftAmt ?? 0.7));
        body = (
            <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) ${driftCss(d)}`, display: 'flex', gap: size * 0.26 * u,
                ...font, fontSize: size * u, lineHeight: 1.2, whiteSpace: 'pre', textShadow: shadow }}>
                {words.map((w, i) => (frame >= T[i] ? (
                    <span key={i} style={{ color: colour(w), textShadow: accent.has(clean(w)) ? glow(L.accent, 20 * u, 0.6) : undefined }}>{w}</span>
                ) : null))}
            </div>
        );
    }
    return (
        <Full p={p}>
            <Backdrop stage={p.stage} u={u} accent={L.accent} />
            {body}
        </Full>
    );
};
