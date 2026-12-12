// Evidence board: a detective's board on a dark wall. A sticky note lands in the middle, then polaroid photos are
// pinned around it one by one (each drops in tilted and settles), a red string draws from the note to each one, and
// the camera slowly pulls back to show the whole web. Black name tags under the photos. Photos are pictures on this
// computer; without one a polaroid gets a grey silhouette. For "the people who...", clients, a network, connecting
// the dots.
import React from 'react';
import { Img, useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, prog, rand, useInOut, useUnit } from '../lib/common';
import { tint, useVibe } from '../lib/vibe';
import { Backdrop, drift, driftCss, pop, spread } from '../lib/glow';

type P = Common & { note: string; names: string[]; photo1: string; photo2: string; photo3: string; photo4: string; photo5: string; photo6: string;
    stringColor: string; stage: string; pullBack: boolean; driftAmt: number };

// spots around the note (design px from the centre), alternating sides, a little seeded jitter
const SPOTS = [[-300, -330], [300, -300], [-330, 40], [330, 80], [-250, 380], [270, 400]];

export const EvidenceBoard: React.FC<P> = (p) => {
    const names = (Array.isArray(p.names) && p.names.length ? p.names : ['Abi', 'Jack', 'Allan', 'Maya']).map(String).slice(0, 6);
    const photos = [p.photo1, p.photo2, p.photo3, p.photo4, p.photo5, p.photo6].map((s) => String(s || ''));
    const n = names.length;
    const { frame, real, fps, durationInFrames: D } = useInOut(p, (D0) => Math.round(D0 * 0.75));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p);
    const red = p.stringColor || '#e3262b';
    const at = spread(n, Math.round(D * 0.12), Math.round(D * 0.7));
    const noteK = pop(frame, 0, fps, L.spring);
    const zoom = p.pullBack === false ? 1 : 1.22 - 0.22 * Math.pow(clamp(real / Math.max(1, D)), 0.7);
    const d = drift(real, fps, Number(p.driftAmt ?? 1));
    const PW = 190, PH = 220;

    // dark (the default) = the textured wall; light / grid = the shared stages; none = straight over the footage
    const wall = p.stage !== 'dark' ? null : (
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 80% 65% at 50% 45%, #4a3a36 0%, #2a1f1d 60%, #120c0b 100%)' }}>
            <div style={{ position: 'absolute', inset: 0, opacity: 0.18, backgroundImage: 'repeating-radial-gradient(circle at 30% 40%, rgba(255,255,255,.08) 0 1px, transparent 1px 3px)' }} />
        </div>
    );

    return (
        <Full p={p}>
            {p.stage === 'light' || p.stage === 'grid' ? <Backdrop stage={p.stage} u={u} accent={L.accent} /> : wall}
            <div style={{ position: 'absolute', left: clamp(p.x ?? 0.5) * W, top: clamp(p.y ?? 0.5) * H, transform: `${driftCss(d)} scale(${zoom})` }}>
                {/* strings, drawn from the note to each pinned photo once it has landed */}
                <svg width={2} height={2} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
                    {names.map((_, i) => {
                        const [sx, sy] = SPOTS[i];
                        const k = prog(frame, at[i] + 5, at[i] + 14);
                        if (k <= 0) return null;
                        const x2 = sx * k, y2 = (sy - PH / 2 + 10) * k;
                        return <line key={i} x1={0} y1={0} x2={x2 * u} y2={y2 * u} stroke={red} strokeWidth={6 * u} strokeLinecap="round"
                            style={{ filter: `drop-shadow(0 ${4 * u}px ${4 * u}px rgba(0,0,0,.45)) drop-shadow(0 0 ${8 * u}px ${tint(red, 0.5)})` }} />;
                    })}
                </svg>
                {/* the note */}
                <div style={{ position: 'absolute', left: -120 * u, top: -80 * u, width: 240 * u, height: 160 * u, background: '#f3e27a', borderRadius: 4 * u,
                    transform: `rotate(-4deg) scale(${(0.4 + 0.6 * noteK).toFixed(4)})`, boxShadow: `0 ${12 * u}px ${24 * u}px rgba(0,0,0,.45)`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 14 * u, boxSizing: 'border-box',
                    fontFamily: FONT.hand, fontWeight: 700, fontSize: 46 * u, lineHeight: 1, color: '#2a2418' }}>{p.note || 'High earners'}</div>
                {names.map((name, i) => {
                    const [sx, sy] = SPOTS[i];
                    const k = pop(frame, at[i], fps, L.spring);
                    if (k <= 0) return null;
                    const rot = (rand(i * 7.1) - 0.5) * 14;
                    const img = photos[i];
                    return (
                        <div key={i} style={{ position: 'absolute', left: (sx - PW / 2) * u, top: (sy - PH / 2) * u, width: PW * u, height: PH * u,
                            transform: `translateY(${(1 - k) * -60 * u}px) rotate(${rot * (2 - k)}deg) scale(${1.25 - 0.25 * k})`, opacity: clamp(k * 2) }}>
                            <div style={{ position: 'absolute', inset: 0, background: '#f1f1ee', padding: `${12 * u}px ${12 * u}px ${44 * u}px`, boxSizing: 'border-box',
                                boxShadow: `0 ${16 * u}px ${30 * u}px rgba(0,0,0,.55)` }}>
                                <div style={{ width: '100%', height: '100%', background: '#9a9a9a', overflow: 'hidden', position: 'relative' }}>
                                    {img ? <Img src={img} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'grayscale(1) contrast(1.1)' }} /> : (
                                        <svg viewBox="0 0 100 100" width="100%" height="100%" preserveAspectRatio="xMidYMax slice">
                                            <rect width="100" height="100" fill="#8d8d8d" />
                                            <circle cx="50" cy="40" r="17" fill="#5d5d5d" /><path d="M18 100c3-24 16-35 32-35s29 11 32 35z" fill="#5d5d5d" />
                                        </svg>
                                    )}
                                </div>
                            </div>
                            <div style={{ position: 'absolute', left: '50%', top: -8 * u, width: 20 * u, height: 20 * u, marginLeft: -10 * u, borderRadius: 10 * u,
                                background: `radial-gradient(circle at 35% 35%, #ff8a8a, ${red} 65%)`, boxShadow: `0 ${3 * u}px ${4 * u}px rgba(0,0,0,.5)` }} />
                            <div style={{ position: 'absolute', left: '50%', bottom: -34 * u, transform: `translateX(-50%) rotate(${-rot * 0.6}deg)`, background: '#141416',
                                color: '#f2f2f2', padding: `${8 * u}px ${18 * u}px`, fontFamily: FONT.hand, fontWeight: 700, fontSize: 30 * u, whiteSpace: 'nowrap',
                                letterSpacing: '0.04em', boxShadow: `0 ${8 * u}px ${16 * u}px rgba(0,0,0,.5)` }}>{name}</div>
                        </div>
                    );
                })}
            </div>
        </Full>
    );
};
