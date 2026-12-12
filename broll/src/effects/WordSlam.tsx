// Word slam: the line arrives one word at a time in the middle of the frame. Each word lands with an overshoot pop,
// the camera slides along the line so the newest word is always centred (motion-blurred while it moves), and the
// words before it fall back grey and soft. Accent words come in the accent with a glow. Synced word by word when
// the clip is (Land on word); otherwise the words are spread over the build.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, useInOut, useUnit, wordTimes } from '../lib/common';
import { face, plainClassic, useVibe } from '../lib/vibe';
import { Backdrop, BlurDefs, blurUrl, drift, driftCss, glide, glow, pop, spread, stageInk, textWidth } from '../lib/glow';

type P = Common & { text: string; accentWords: string[]; stage: string; size: number; trail: number; driftAmt: number };

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}$%]/gu, '');

export const WordSlam: React.FC<P> = (p) => {
    const words = String(p.text || 'Everybody kept telling me').split(/\s+/).filter(Boolean).slice(0, 24);
    const n = words.length;
    const { frame: f0, real, fps, durationInFrames: D } = useInOut(p, (D0) => Math.round(D0 * 0.82));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p), C = plainClassic(p, L);
    const times = wordTimes(p, n);
    const frame = times ? real : f0;
    const at = times || spread(n, 0, Math.max(n, Math.round(D * 0.82)));
    const size = Math.max(30, Number(p.size) || 110);
    const gap = size * 0.3;
    const accent = new Set((p.accentWords || []).map(clean).filter(Boolean));
    const ink = stageInk(p.stage, L.bare.color);
    const font = face(L, 'display', { fontFamily: FONT.sans, fontWeight: 800, letterSpacing: '-0.02em' }, C);

    // word centres along the line
    const ws = words.map((w) => textWidth(w, size));
    const cx: number[] = [];
    let run = 0;
    for (let i = 0; i < n; i++) { cx.push(run + ws[i] / 2); run += ws[i] + gap; }
    let c = -1;
    for (let i = 0; i < n; i++) if (frame >= at[i]) c = i;
    const camAt = (f: number) => {
        let ci = -1;
        for (let i = 0; i < n; i++) if (f >= at[i]) ci = i;
        if (ci < 0) return cx[0];
        if (ci === 0) return cx[0];
        const k = glide(f, at[ci], fps);
        return cx[ci - 1] + (cx[ci] - cx[ci - 1]) * k;
    };
    const cam = camAt(frame), dx = (cam - camAt(frame - 1)) * u;
    const d = drift(real, fps, Number(p.driftAmt ?? 1));
    const trail = Math.max(0, Math.round(Number(p.trail ?? 3)));
    const id = 'ws-blur';

    return (
        <Full p={p}>
            <Backdrop stage={p.stage} u={u} accent={L.accent} />
            <BlurDefs id={id} dx={dx} dy={0} />
            <div style={{ position: 'absolute', left: clamp(p.x ?? 0.5) * W, top: clamp(p.y ?? 0.5) * H, transform: driftCss(d) }}>
                <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${-cam * u}px)`, filter: blurUrl(id, dx, 0) }}>
                    {words.map((w, i) => {
                        if (i > c || c - i > trail) return null;
                        const isAcc = accent.has(clean(w));
                        const age = c - i;
                        const k = pop(frame, at[i], fps, L.spring);
                        const sc = i === c ? 0.72 + 0.28 * k : 1 - age * 0.04;
                        const col = isAcc ? L.accent : ink;
                        return (
                            <div key={i} style={{ position: 'absolute', left: cx[i] * u, top: 0, transform: `translate(-50%, -50%) scale(${sc})`,
                                ...font, fontSize: size * u, lineHeight: 1, whiteSpace: 'nowrap', color: col,
                                opacity: i === c ? 1 : clamp(0.42 - (age - 1) * 0.14, 0, 1),
                                filter: i === c ? undefined : `blur(${(age * 1.6 * u).toFixed(1)}px)`,
                                textShadow: isAcc && i === c ? glow(L.accent, 22 * u, 0.7) : p.stage === 'none' || !p.stage ? L.bare.shadow : undefined }}>{w}</div>
                        );
                    })}
                </div>
            </div>
        </Full>
    );
};
