// Number run: a number types itself out huge, faster and faster, with a glowing accent cursor; the camera rides
// along the digits (motion-blurred) so the newest ones stay in frame, then pulls back until the whole absurd number
// fits, small, on its underline. For numbers meant to feel enormous ("$2,000,000,000,000 in lost revenue").
import React from 'react';
import { spring, useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, useInOut, useUnit } from '../lib/common';
import { face, plainClassic, useVibe } from '../lib/vibe';
import { Backdrop, BlurDefs, blurUrl, drift, driftCss, glow, stageInk, textWidth } from '../lib/glow';

type P = Common & { value: string; label: string; stage: string; size: number; pullBack: boolean; driftAmt: number };

export const NumberRun: React.FC<P> = (p) => {
    const value = String(p.value || '$2,000,000,000,000');
    const { frame, real, fps, durationInFrames: D } = useInOut(p, (D0) => Math.round(D0 * 0.6));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p), C = plainClassic(p, L);
    const ink = stageInk(p.stage, L.bare.color);
    const size = Math.max(40, Number(p.size) || 210);
    const typeEnd = Math.max(4, Math.round(D * 0.6));
    const nAt = (f: number) => Math.min(value.length, Math.floor(Math.pow(clamp(f / typeEnd), 1.5) * value.length + (f > 0 ? 1 : 0)));
    const n = nAt(frame);
    const shown = value.slice(0, n);
    const view = W / (Math.min(W, H) / 1080) / (p.scale || 1) - 140;   // usable frame width at the design size
    const full = textWidth(value, size);
    const fit = Math.min(1, view / full);
    // the camera, as the line's left edge (0 = frame centre): centred while short, then the cursor is held at 72% of
    // the view and the digits run off the left. Continuous where the two meet (w = 0.44 view).
    const left = (f: number) => {
        const w = textWidth(value.slice(0, nAt(f)), size);
        return w <= view * 0.44 ? -w / 2 : view * 0.22 - w;
    };
    const pb = p.pullBack === false ? 0 : frame < typeEnd ? 0 : spring({ frame: frame - typeEnd - 3, fps, config: { damping: 20, stiffness: 120, mass: 1 } });
    const camNow = left(frame), camPrev = left(frame - 1);
    const fitLeft = -full / 2;
    const x0 = camNow + (fitLeft - camNow) * pb;
    const sc = 1 + (fit - 1) * pb;
    const dx = frame < typeEnd ? (camNow - camPrev) * u : 0;
    const blink = frame < typeEnd || Math.floor((frame - typeEnd) / Math.round(fps * 0.4)) % 2 === 0;
    const num = face(L, 'num', { fontFamily: FONT.sans, fontWeight: 800, letterSpacing: '-0.025em' }, C);
    const d = drift(real, fps, Number(p.driftAmt ?? 1));
    const id = 'nr-blur';

    return (
        <Full p={p}>
            <Backdrop stage={p.stage} u={u} accent={L.accent} />
            <BlurDefs id={id} dx={dx} dy={0} />
            <div style={{ position: 'absolute', left: clamp(p.x ?? 0.5) * W, top: clamp(p.y ?? 0.5) * H, transform: `${driftCss(d)} scale(${sc})` }}>
                <div style={{ position: 'absolute', left: x0 * u, top: 0, transform: 'translateY(-50%)', display: 'flex', alignItems: 'center', filter: blurUrl(id, dx, 0) }}>
                    <div style={{ ...num, fontSize: size * u, lineHeight: 1, whiteSpace: 'nowrap', color: ink,
                        textShadow: p.stage === 'dark' ? `0 0 ${(40 * u).toFixed(0)}px rgba(255,255,255,${(0.18 + 0.25 * pb).toFixed(2)})` : p.stage === 'none' || !p.stage ? L.bare.shadow : undefined }}>{shown}</div>
                    <div style={{ width: size * 0.09 * u, height: size * 0.9 * u, marginLeft: size * 0.05 * u, background: L.accent, borderRadius: 4 * u,
                        opacity: blink ? 1 : 0, boxShadow: glow(L.accent, 26 * u, 0.9) }} />
                </div>
                <div style={{ position: 'absolute', left: (fitLeft - 20) * u, top: size * 0.62 * u, width: (full + 40) * u, height: Math.max(2, 3 * u),
                    background: p.stage === 'dark' ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.15)', opacity: 0.4 + 0.6 * pb }} />
                {p.label && (
                    <div style={{ position: 'absolute', left: 0, top: size * 0.62 * u + 40 * u / Math.max(0.2, sc), transform: `translateX(-50%) scale(${1 / Math.max(0.2, sc)})`, transformOrigin: '50% 0',
                        ...L.text.label(34 * u, { color: p.stage === 'dark' ? 'rgba(255,255,255,.7)' : L.dim, whiteSpace: 'nowrap' }), opacity: pb }}>{p.label}</div>
                )}
            </div>
        </Full>
    );
};
