// Comet pass: a transition. A glowing dot appears, pulls back a little (anticipation), then shoots across the frame
// as a comet: white-hot core, coloured halo, a blue fringe and a streak behind it that stretches with the speed. It
// can leave a thin line behind (the red string the next scene picks up). Put the moment it crosses the middle on the
// cut.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { Common, Full, clamp, prog, useInOut, useUnit } from '../lib/common';
import { tint, useVibe } from '../lib/vibe';

type P = Common & { color: string; direction: string; trail: boolean; flare: boolean; darken: boolean };

const ANGLE: Record<string, number> = { 'left-right': 0, 'right-left': 180, 'top-bottom': 90, 'bottom-top': -90 };
const easeIn = (k: number) => k * k * k;

export const CometPass: React.FC<P> = (p) => {
    const { frame, durationInFrames: D } = useInOut(p, (D0) => Math.round(D0 * 0.8));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p);
    const col = p.color || L.danger;
    const ang = ANGLE[p.direction] ?? 0;
    const along = Math.abs(ang) === 90 ? H : W;
    // phases: the dot appears and pulls back (0..30%), it shoots across (30..80%), the trail fades (80..100%)
    const a = Math.round(D * 0.3), b = Math.round(D * 0.8);
    const start = 0.3, back = 0.24, end = 1.25;
    const posAt = (f: number) => (f <= a ? start + (back - start) * Math.sin(prog(f, 0, a) * Math.PI / 2) : back + (end - back) * easeIn(prog(f, a, b)));
    const pos = posAt(frame), v = (pos - posAt(frame - 1)) * along;   // px per frame
    const head = pos * along - along / 2;
    const appear = clamp(frame / 5);
    const tailLen = Math.min(along * 0.9, 40 * u + Math.abs(v) * 5.5);
    const R = (26 + Math.min(40, Math.abs(v) * 0.15)) * u;
    const fade = 1 - prog(frame, b, D);
    const flare = p.flare !== false;
    const cx = clamp(p.x ?? 0.5) * W, cy = clamp(p.y ?? 0.5) * H;

    return (
        <Full p={p}>
            {p.darken && <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: appear * fade }} />}
            <div style={{ position: 'absolute', left: cx, top: cy, width: 0, height: 0, transform: `rotate(${ang}deg)` }}>
                {/* the line left behind */}
                {p.trail !== false && frame > a && (
                    <div style={{ position: 'absolute', left: -along, top: -5 * u, width: Math.max(0, head - tailLen * 0.5 + along), height: 10 * u, borderRadius: 5 * u,
                        background: col, opacity: 0.85 * fade, boxShadow: `0 0 ${12 * u}px ${tint(col, 0.6)}` }} />
                )}
                {/* the streak */}
                <div style={{ position: 'absolute', left: head - tailLen, top: -R * 0.45, width: tailLen, height: R * 0.9, borderRadius: R,
                    background: `linear-gradient(90deg, ${tint(col, 0)} 0%, ${tint(col, 0.85)} 55%, #ffe9d6 92%, #ffffff 100%)`,
                    filter: `blur(${(2 * u).toFixed(1)}px)`, opacity: appear * (frame < b ? 1 : fade) }} />
                {/* blue fringe, halo, core */}
                {flare && <div style={{ position: 'absolute', left: head - R * 2.2 - Math.min(30, Math.abs(v) * 0.1) * u, top: -R * 1.6, width: R * 3.2, height: R * 3.2, borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(70,90,255,.55) 0%, rgba(70,90,255,0) 65%)', opacity: clamp(Math.abs(v) / 40) * (frame < b ? 1 : fade) }} />}
                <div style={{ position: 'absolute', left: head - R * 3, top: -R * 3, width: R * 6, height: R * 6, borderRadius: '50%',
                    background: `radial-gradient(circle, ${tint(col, 0.75)} 0%, ${tint(col, 0.25)} 35%, ${tint(col, 0)} 68%)`, opacity: appear * (frame < b ? 1 : fade) }} />
                <div style={{ position: 'absolute', left: head - R, top: -R * 0.75, width: R * 2, height: R * 1.5, borderRadius: R,
                    background: 'radial-gradient(circle at 60% 50%, #ffffff 0%, #fff3e6 45%, ' + tint(col, 0.9) + ' 100%)',
                    boxShadow: flare ? `0 0 ${30 * u}px #fff, 0 0 ${80 * u}px ${tint(col, 0.8)}` : undefined, opacity: appear * (frame < b ? 1 : fade) }} />
                {flare && Math.abs(v) > 20 && (
                    <div style={{ position: 'absolute', left: head - R * 6, top: -1.5 * u, width: R * 12, height: 3 * u, opacity: clamp((Math.abs(v) - 20) / 60) * 0.8,
                        background: 'linear-gradient(90deg, rgba(255,255,255,0), #ffffff 50%, rgba(255,255,255,0))' }} />
                )}
            </div>
        </Full>
    );
};
