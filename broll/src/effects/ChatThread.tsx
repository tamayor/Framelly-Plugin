// Chat thread: a messaging conversation builds up. Their messages are announced by typing dots, then each bubble
// pops in from its corner with an overshoot; yours come in from the right in the accent. "file: Name.pdf" is an
// attachment chip. Older bubbles are pushed up as new ones land. With tilt the whole thread sits in 3D perspective
// and the camera pushes in, like a phone filmed on a desk. One line per message: "them: text", "me: text",
// "file: Contract.Doc" (a line with no prefix is theirs).
import React from 'react';
import { spring, useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, useInOut, useUnit, wordTimes } from '../lib/common';
import { face, plainClassic, readable, useVibe } from '../lib/vibe';
import { Backdrop, drift, driftCss, glow, pop, spread, textWidth } from '../lib/glow';

type P = Common & { messages: string[]; stage: string; tilt: boolean; typing: boolean; meColor: string; driftAmt: number };
type Msg = { who: 'me' | 'them'; file: boolean; text: string };

function parse(line: string): Msg {
    const m = /^\s*(me|them|file|you|i)\s*:\s*(.*)$/i.exec(line);
    if (!m) return { who: 'them', file: false, text: line.trim() };
    const k = m[1].toLowerCase();
    if (k === 'file') return { who: 'me', file: true, text: m[2].trim() || 'Contract.Doc' };
    return { who: k === 'them' ? 'them' : 'me', file: false, text: m[2].trim() };
}

const FS = 40, PADX = 30, PADY = 20, MAXW = 620, LINE = 1.28, GAP = 18;

function bubbleSize(m: Msg) {
    if (m.file) return { w: Math.min(MAXW, 120 + textWidth(m.text, 34)), h: 96 };
    const one = textWidth(m.text, FS * 0.92);
    const lines = Math.max(1, Math.ceil(one / (MAXW - PADX * 2)));
    return { w: Math.min(MAXW, one + PADX * 2 + 4), h: lines * FS * LINE + PADY * 2 };
}

export const ChatThread: React.FC<P> = (p) => {
    const msgs = (Array.isArray(p.messages) && p.messages.length ? p.messages : ['them: Can you sign the contract?', 'me: It\'s the process', 'them: Why?'])
        .map(String).filter((s) => s.trim()).slice(0, 7).map(parse);
    const n = msgs.length;
    const { frame: f0, real, fps, durationInFrames: D } = useInOut(p, (D0) => Math.round(D0 * 0.78));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p), C = plainClassic(p, L);
    const times = wordTimes(p, n);
    const frame = times ? real : f0;
    const TYPE = Math.round(fps * 0.55);
    const at = times || spread(n, p.typing ? TYPE : 2, Math.max(n, Math.round(D * 0.78)));
    const dark = p.stage === 'dark' || (!!p.dark && p.stage !== 'light' && p.stage !== 'grid');
    const theirs = { bg: dark ? '#2c2c30' : '#e9e9ec', ink: dark ? '#f4f4f6' : '#1c1c1f' };
    const mine = p.meColor || L.accent;
    const mineInk = readable(mine);
    const body = face(L, 'body', { fontFamily: FONT.sans, fontWeight: 600 }, C);

    const sizes = msgs.map(bubbleSize);
    // y of each bubble's top in a column where the newest shown sits at the bottom (0)
    const shown = msgs.map((_, i) => (frame >= at[i] ? pop(frame, at[i], fps, L.spring) : 0));
    const typingNow = p.typing ? msgs.findIndex((m, i) => m.who === 'them' && frame < at[i] && frame >= at[i] - TYPE) : -1;
    // the column's height so far (spring-weighted, so older bubbles glide up as one lands)
    let stackH = 0;
    const tops: number[] = [];
    for (let i = 0; i < n; i++) {
        const k = clamp(frame < at[i] ? 0 : spring({ frame: frame - at[i], fps, config: { damping: 22, stiffness: 240, mass: 0.7 } }));
        tops.push(stackH);
        stackH += (sizes[i].h + GAP) * k;
    }
    const dotsH = typingNow >= 0 ? 96 + GAP : 0;
    const total = stackH + dotsH;
    const d = drift(real, fps, Number(p.driftAmt ?? 1));
    const push = p.tilt ? clamp(real / Math.max(1, D)) : 0;
    const tiltCss = p.tilt ? `perspective(${1500}px) rotateX(${(16 - push * 7).toFixed(2)}deg) rotateY(${(-9 + push * 4).toFixed(2)}deg) translateZ(${(push * 120).toFixed(1)}px)` : '';

    return (
        <Full p={p}>
            <Backdrop stage={p.stage} u={u} accent={L.accent} />
            <div style={{ position: 'absolute', left: clamp(p.x ?? 0.5) * W, top: clamp(p.y ?? 0.5) * H, width: 0, height: 0,
                transform: `${driftCss(d)} ${tiltCss}`, transformStyle: 'preserve-3d' }}>
                <div style={{ position: 'absolute', left: -(MAXW / 2 + 40) * u, top: 0, width: (MAXW + 80) * u, transform: `translateY(${(-total / 2) * u}px)` }}>
                    {msgs.map((m, i) => {
                        const k = shown[i];
                        if (k <= 0) return null;
                        const me = m.who === 'me';
                        const s = sizes[i];
                        const age = msgs.slice(i + 1).filter((_, j) => frame >= at[i + 1 + j]).length;
                        const r = 34 * u, tail = 10 * u;
                        const style: React.CSSProperties = {
                            position: 'absolute', top: tops[i] * u, [me ? 'right' : 'left']: 40 * u, width: s.w * u, minHeight: s.h * u, boxSizing: 'border-box',
                            borderRadius: me ? `${r}px ${r}px ${tail}px ${r}px` : `${r}px ${r}px ${r}px ${tail}px`,
                            transformOrigin: me ? '100% 100%' : '0% 100%', transform: `scale(${(0.35 + 0.65 * k).toFixed(4)})`,
                            opacity: clamp(k * 2) * (1 - Math.min(0.55, Math.max(0, age - 2) * 0.18)),
                            filter: age > 3 ? `blur(${((age - 3) * 1.5 * u).toFixed(1)}px)` : undefined,
                            boxShadow: me ? glow(mine, 18 * u, 0.25) : dark ? '0 10px 30px rgba(0,0,0,.4)' : '0 10px 26px rgba(0,0,0,.08)'
                        };
                        if (m.file) {
                            return (
                                <div key={i} style={{ ...style, background: mine, display: 'flex', alignItems: 'center', gap: 18 * u, padding: `0 ${26 * u}px` }}>
                                    <div style={{ width: 54 * u, height: 62 * u, borderRadius: 10 * u, background: readable(mine) === '#111111' ? '#1f7a3a' : '#ffffff', flex: 'none',
                                        display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 8 * u, boxSizing: 'border-box',
                                        ...body, fontSize: 15 * u, fontWeight: 800, color: readable(mine) === '#111111' ? '#ffffff' : mine }}>PDF</div>
                                    <div style={{ ...body, fontSize: 34 * u, color: mineInk, whiteSpace: 'nowrap', fontWeight: 700 }}>{m.text}</div>
                                </div>
                            );
                        }
                        return (
                            <div key={i} style={{ ...style, background: me ? mine : theirs.bg, padding: `${PADY * u}px ${PADX * u}px`,
                                ...body, fontSize: FS * 0.92 * u, lineHeight: LINE, color: me ? mineInk : theirs.ink }}>{m.text}</div>
                        );
                    })}
                    {typingNow >= 0 && (() => {
                        const t0 = at[typingNow] - TYPE;
                        const k = pop(frame, t0, fps, L.spring);
                        return (
                            <div style={{ position: 'absolute', top: stackH * u, left: 40 * u, width: 150 * u, height: 84 * u, borderRadius: 42 * u, background: theirs.bg,
                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 * u, transformOrigin: '0% 100%', transform: `scale(${0.4 + 0.6 * k})` }}>
                                {[0, 1, 2].map((j) => {
                                    const b = Math.sin((frame - t0) / fps * Math.PI * 3.2 - j * 0.9);
                                    return <div key={j} style={{ width: 18 * u, height: 18 * u, borderRadius: 9 * u, background: theirs.ink,
                                        opacity: 0.35 + 0.4 * Math.max(0, b), transform: `translateY(${(-Math.max(0, b) * 6 * u).toFixed(1)}px)` }} />;
                                })}
                            </div>
                        );
                    })()}
                </div>
            </div>
        </Full>
    );
};
