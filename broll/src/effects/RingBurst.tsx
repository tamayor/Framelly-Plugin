// Ring burst: on the moment that matters (a press, a reveal, the key word), a ring of halftone dots grows out from a
// point and thins as it goes: the dots are largest on the ring's crest and shrink to nothing either side of it. The
// footage behind can dim a little for the moment and lift again. No flash, no white frame. Once, on the beat that
// matters. Optionally a short word sits in the middle of it.
// Move after cinetic's RingBurst (github.com/Leonxlnx/cinetic, MIT): 16 f on an expo-out from the start radius to
// 30-40 % of the short side; the band 18 % of the short side wide at the start, 6 % at the end; dots on a 1.5 %
// pitch, up to 0.42 of the pitch on the crest; the dim 0-35 % over 6 f, back over 10 f.
import React from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, useInOut, useUnit, wordTimes } from '../lib/common';
import { face, plainClassic, useVibe } from '../lib/vibe';
import { MEASURED } from '../lib/measured';

type P = Common & { word: string; reach: number; dur: number; dim: number; pitch: number; size: number };

export const RingBurst: React.FC<P> = (p) => {
    const dur = Math.max(6, Math.round(Number(p.dur) || 16));
    const { frame: f0, real } = useInOut(p, () => dur);
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p), C = plainClassic(p, L);
    const times = wordTimes(p, 1);
    const frame = times ? real - times[0] : f0;
    const S = Math.min(W, H);
    const cx = clamp(p.x ?? 0.5) * W, cy = clamp(p.y ?? 0.5) * H;
    const R0 = 40 * u, R1 = S * clamp(Number(p.reach) || 0.36, 0.1, 0.8) * (p.scale || 1);
    const pz = Math.max(5, Math.round(S * (Number(p.pitch) || 0.015)));
    const t = clamp(frame / dur);
    const live = frame >= 0 && t < 1;
    const k = MEASURED.softLand(t);
    const r = R0 + (R1 - R0) * k;
    const band = S * (0.18 - 0.12 * k);
    const fade = 1 - MEASURED.gentleIn(t);
    const dim = clamp(Number(p.dim) || 0, 0, 0.6);
    const dimA = dim * (frame < 0 ? 0 : frame < 6 ? (frame + 1) / 6 : 1 - clamp((frame - 6) / 10));
    const dots: React.ReactNode[] = [];
    if (live) {
        const m = Math.ceil((r + band) / pz);
        for (let j = -m; j <= m; j++) {
            for (let i = -m; i <= m; i++) {
                const dx = i * pz, dy = j * pz, dd = Math.hypot(dx, dy);
                const q = 1 - Math.abs(dd - r) / (band / 2);
                if (q <= 0 || dd < R0 * 0.8) continue;
                const rr = pz * 0.42 * Math.pow(q, 0.8) * fade;
                if (rr < 0.4) continue;
                dots.push(<circle key={`${i}_${j}`} cx={cx + dx} cy={cy + dy} r={rr} fill={L.accent} />);
            }
        }
    }
    const word = String(p.word || '').trim();
    const wk = MEASURED.crashIn(clamp(frame / 10));
    const font = face(L, 'display', { fontFamily: FONT.sans, fontWeight: 800, letterSpacing: '-0.02em' }, C);
    return (
        <Full p={p}>
            {dimA > 0.005 && <AbsoluteFill style={{ background: `rgba(20,20,22,${dimA.toFixed(3)})` }} />}
            {dots.length > 0 && <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>{dots}</svg>}
            {word && frame >= 0 && (
                <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) scale(${(0.6 + 0.4 * wk).toFixed(4)})`, opacity: clamp(wk * 2),
                    ...font, fontSize: (Number(p.size) || 120) * u, color: L.bare.color, textShadow: L.bare.shadow, whiteSpace: 'nowrap', lineHeight: 1 }}>{word}</div>
            )}
        </Full>
    );
};
