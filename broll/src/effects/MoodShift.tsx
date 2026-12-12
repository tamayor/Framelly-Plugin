// Mood shift: one message bubble (or a word) holds in the middle while the room changes around it: the light
// stage dims to near-black, then a coloured glow blooms behind the bubble and breathes, and a small notification dot
// pops on its corner and glows. For the beat where the mood turns ("Why?", silence, bad news).
import React from 'react';
import { interpolate, useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, useInOut, useUnit } from '../lib/common';
import { face, plainClassic, tint, useVibe } from '../lib/vibe';
import { Backdrop, drift, driftCss, glow, pop } from '../lib/glow';

type P = Common & { text: string; glowColor: string; from: string; dot: boolean; bubble: boolean; driftAmt: number };

export const MoodShift: React.FC<P> = (p) => {
    const { frame, real, fps, durationInFrames: D } = useInOut(p, (D0) => Math.round(D0 * 0.85));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p), C = plainClassic(p, L);
    const col = p.glowColor || L.danger;
    const fromLight = p.from !== 'dark';
    const ease = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
    const dim = fromLight ? interpolate(frame, [D * 0.1, D * 0.32], [0, 1], ease) : 1;
    const bloom = interpolate(frame, [D * 0.38, D * 0.85], [0, 1], ease);
    const breathe = bloom * (0.85 + 0.15 * Math.sin(real / fps * Math.PI * 1.6));
    const k = pop(frame, 0, fps, L.spring);
    const dotK = p.dot ? pop(frame, Math.round(D * 0.36), fps, L.spring) : 0;
    const d = drift(real, fps, Number(p.driftAmt ?? 1));
    const cx = clamp(p.x ?? 0.5) * W, cy = clamp(p.y ?? 0.5) * H;
    const body = face(L, 'display', { fontFamily: FONT.sans, fontWeight: 700 }, C);
    const dark = dim > 0.5;
    const txt = String(p.text || 'Why?');

    return (
        <Full p={p}>
            {fromLight && <Backdrop stage="light" k={1 - dim} u={u} />}
            <Backdrop stage="dark" k={dim} u={u} />
            <div style={{ position: 'absolute', inset: 0, opacity: breathe,
                background: `radial-gradient(circle at ${cx}px ${cy}px, ${tint(col, 0.55)} 0%, ${tint(col, 0.22)} ${18 + 10 * bloom}%, transparent ${46 + 14 * bloom}%)` }} />
            <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) ${driftCss(d)} scale(${(0.5 + 0.5 * k) * (1 + bloom * 0.06)})` }}>
                <div style={{ position: 'relative', padding: p.bubble === false ? 0 : `${26 * u}px ${46 * u}px`, borderRadius: `${44 * u}px ${44 * u}px ${44 * u}px ${12 * u}px`,
                    background: p.bubble === false ? 'transparent' : interpolateColor(dim, '#e9e9ec', '#f2f2f4'),
                    boxShadow: p.bubble === false ? undefined : `${dark ? glow(col, 30 * u, 0.35 * bloom) + ', ' : ''}0 ${14 * u}px ${36 * u}px rgba(0,0,0,${(0.12 + dim * 0.3).toFixed(2)})`,
                    ...body, fontSize: 64 * u, lineHeight: 1.1, whiteSpace: 'nowrap',
                    color: p.bubble === false ? (dark ? '#ffffff' : '#121214') : '#3a3a40',
                    textShadow: p.bubble === false && dark ? glow(col, 24 * u, 0.6 * bloom) : undefined }}>
                    {txt}
                    {dotK > 0 && (
                        <div style={{ position: 'absolute', right: -10 * u, top: -12 * u, width: 30 * u, height: 30 * u, borderRadius: 15 * u,
                            background: `radial-gradient(circle at 35% 35%, #ffd27a, ${col} 70%)`, transform: `scale(${dotK})`,
                            boxShadow: glow(col, 16 * u, 0.6 + 0.4 * breathe) }} />
                    )}
                </div>
            </div>
        </Full>
    );
};

// grey bubble brightening a touch as the room goes dark (k 0..1)
function interpolateColor(k: number, a: string, b: string) {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp(k))).join(',')})`;
}
