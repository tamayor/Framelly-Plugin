// Blur sweep: a line comes into focus left to right, each letter sharpening from a heavy blur inside a soft front a
// few letters wide. Calm: for a quote, a message, a line that should feel spoken. Slow by nature (a 30-letter line
// takes about 45 frames at the default speed); Sync to words / the range bar pace the sweep to the clip.
// Move after cinetic's BlurSweep (github.com/Leonxlnx/cinetic, MIT): 0.8 letters a frame, a 7-letter front, 14 px.
import React from 'react';
import { useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, useInOut, useUnit } from '../lib/common';
import { face, plainClassic, useVibe } from '../lib/vibe';
import { Backdrop, drift, driftCss, glow, stageInk, textWidth } from '../lib/glow';
import { MEASURED } from '../lib/measured';

type P = Common & { text: string; accentWords: string[]; stage: string; size: number; speed: number; soft: number; blur: number; driftAmt: number };

const clean = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}$%]/gu, '');

export const BlurSweep: React.FC<P> = (p) => {
    const text = String(p.text || 'Some things you only learn the hard way');
    const chars = Array.from(text);
    const speed = Math.max(0.1, Number(p.speed) || 0.8), soft = Math.max(1, Number(p.soft) || 7), blur = Math.max(0, Number(p.blur ?? 14));
    const { frame, real, fps } = useInOut(p, () => Math.round((chars.length + soft) / speed));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p), C = plainClassic(p, L);
    // one line, shrunk to fit 90 % of the frame width
    const want = Math.max(24, Number(p.size) || 96);
    const lineW = textWidth(text, want) * u;
    const size = lineW > W * 0.9 ? want * (W * 0.9) / lineW : want;
    const ink = stageInk(p.stage, L.bare.color);
    const font = face(L, 'display', { fontFamily: FONT.sans, fontWeight: 500, letterSpacing: '-0.015em' }, C);
    const accent = new Set((p.accentWords || []).map(clean).filter(Boolean));
    // which word each letter belongs to, for the accent colour
    const wordOf: number[] = [];
    const words = text.split(/(\s+)/);
    let wi = 0;
    for (const part of words) { for (const _ of Array.from(part)) wordOf.push(wi); wi++; }
    const front = frame * speed;
    const d = drift(real, fps, Number(p.driftAmt ?? 0.6));

    return (
        <Full p={p}>
            <Backdrop stage={p.stage} u={u} accent={L.accent} />
            <div style={{ position: 'absolute', left: clamp(p.x ?? 0.5) * W, top: clamp(p.y ?? 0.5) * H, transform: `translate(-50%, -50%) ${driftCss(d)}`,
                ...font, fontSize: size * u, color: ink, whiteSpace: 'pre', lineHeight: 1.1, maxWidth: W * 0.9, textAlign: 'center',
                textShadow: !p.stage || p.stage === 'none' ? L.bare.shadow : undefined }}>
                {chars.map((ch, i) => {
                    const k = MEASURED.softLand(clamp((front - i) / soft));
                    const acc = accent.has(clean(words[wordOf[i]] || ''));
                    return (
                        <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', opacity: clamp(k * 1.4), color: acc ? L.accent : undefined,
                            textShadow: acc && k > 0.9 ? glow(L.accent, 18 * u, 0.6) : undefined,
                            filter: k < 0.99 ? `blur(${((1 - k) * blur * u).toFixed(2)}px)` : undefined, transform: `translateX(${((1 - k) * 0.08).toFixed(3)}em)` }}>{ch}</span>
                    );
                })}
            </div>
        </Full>
    );
};
