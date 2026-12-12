// Flow nodes: a process drawn as a design-tool flowchart. Square nodes with icons pop in along a line, a cursor
// glides in, a "PASTE" tooltip shows, it clicks, and a new step is pasted into the chain (the nodes after it slide
// apart to make room). With fail on, one node then turns red and shakes, and a red loss tag drops beside it. For
// "my process / system / workflow" and the step that broke it.
import React from 'react';
import { spring, useVideoConfig } from 'remotion';
import { Common, FONT, Full, clamp, lerp, prog, useInOut, useUnit } from '../lib/common';
import { face, plainClassic, readable, useVibe } from '../lib/vibe';
import { Backdrop, drift, driftCss, glow, pop, textWidth } from '../lib/glow';

type P = Common & { nodes: string[]; insert: string; insertAt: number; fail: boolean; failAt: number; failTag: string; stage: string; driftAmt: number };

const S = 112, G = 46;

// the node's icon by name, or null (the name is then written as a word)
function iconFor(name: string, color: string, u: number): React.ReactElement | null {
    const n = name.toLowerCase().trim();
    const st = { fill: 'none', stroke: color, strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
    const box = (kids: React.ReactNode) => <svg width={52 * u} height={52 * u} viewBox="0 0 24 24">{kids}</svg>;
    if (/^(chat|message|dm|msg)$/.test(n)) return box(<><path {...st} strokeWidth={2} d="M4 5h16v11H9l-5 4z" /><circle cx="9" cy="10.5" r="1" fill={color} /><circle cx="12" cy="10.5" r="1" fill={color} /><circle cx="15" cy="10.5" r="1" fill={color} /></>);
    if (/^(doc|file|contract|invoice|pdf)$/.test(n)) return box(<><path {...st} strokeWidth={2} d="M6 3h8l4 4v14H6z" /><path {...st} strokeWidth={2} d="M14 3v4h4M9 12h6M9 16h6" /></>);
    if (/^(\$|money|pay|paid|cash)$/.test(n)) return box(<path {...st} strokeWidth={2.2} d="M15.5 7.5c-.6-1.2-1.9-2-3.5-2-2 0-3.5 1.1-3.5 2.7 0 3.8 7.5 2 7.5 6 0 1.6-1.6 2.8-3.8 2.8-1.8 0-3.2-.8-3.9-2.1M12 3.5v17" />);
    if (/^(check|done|ok|yes)$/.test(n)) return box(<path {...st} strokeWidth={2.6} d="M5 12.5l4.5 4.5L19 7.5" />);
    if (/^(user|client|person)$/.test(n)) return box(<><circle {...st} strokeWidth={2} cx="12" cy="8" r="3.6" /><path {...st} strokeWidth={2} d="M5 20c.8-3.8 3.6-5.6 7-5.6s6.2 1.8 7 5.6" /></>);
    if (/^(mail|email)$/.test(n)) return box(<><path {...st} strokeWidth={2} d="M3.5 6h17v12h-17z" /><path {...st} strokeWidth={2} d="M4 7l8 6 8-6" /></>);
    return null;
}

export const FlowNodes: React.FC<P> = (p) => {
    const base = (Array.isArray(p.nodes) && p.nodes.length ? p.nodes : ['chat', 'doc', '$']).map(String).slice(0, 6);
    const ins = String(p.insert || '').trim();
    const insAt = Math.max(1, Math.min(base.length, Math.round(Number(p.insertAt) || 1)));
    const { frame, real, fps, durationInFrames: D } = useInOut(p, (D0) => Math.round(D0 * 0.8));
    const { width: W, height: H } = useVideoConfig();
    const u = useUnit() * (p.scale || 1);
    const L = useVibe(p), C = plainClassic(p, L);
    const label = face(L, 'body', { fontFamily: FONT.sans, fontWeight: 700 }, C);
    const dark = p.stage === 'dark';
    const nodeBg = dark ? '#f4f4f6' : '#111113', nodeInk = dark ? '#111113' : '#ffffff';

    // timeline: nodes pop (0..25%), cursor travels (28..48%), tooltip (44..56%), click (56%), pasted node (58%), fail (74%)
    const tNodes = (i: number) => Math.round(D * 0.04 + i * Math.max(3, D * 0.06));
    const tMove = Math.round(D * 0.28), tArrive = Math.round(D * 0.48), tClick = Math.round(D * 0.56), tPaste = Math.round(D * 0.58), tFail = Math.round(D * 0.74);
    const doIns = !!ins;
    const insW = doIns ? (iconFor(ins, '#000', 1) ? S : Math.max(S, textWidth(ins, 34) + 64)) : 0;
    const open = doIns ? clamp(frame < tPaste ? 0 : spring({ frame: frame - tPaste, fps, config: { damping: 18, stiffness: 220, mass: 0.7 } })) : 0;
    // node list with the pasted one
    const items = base.map((name, i) => ({ name, w: S, key: 'n' + i }));
    const widths = items.map((it) => it.w);
    const xs: number[] = [];
    let x = 0;
    for (let i = 0; i < items.length; i++) {
        if (i === insAt) x += (insW + G) * open;
        xs.push(x + widths[i] / 2);
        x += widths[i] + G;
    }
    const totalW = x - G + 0;
    const insX = (insAt > 0 ? xs[insAt - 1] + S / 2 + G : 0) + insW / 2;
    const off = -totalW / 2;
    const failIdx = Math.max(0, Math.min(items.length - 1, Math.round(Number(p.failAt) || 0)));
    const failK = p.fail ? pop(frame, tFail, fps, L.spring) : 0;
    const shake = p.fail && frame >= tFail && frame < tFail + 10 ? Math.sin((frame - tFail) * 2.4) * 10 * (1 - (frame - tFail) / 10) : 0;
    // the cursor: from the lower right to the gap where the new node goes
    const gapX = (insAt > 0 ? xs[insAt - 1] + S / 2 + G / 2 : 0) + off;
    const mv = clamp(frame < tMove ? 0 : spring({ frame: frame - tMove, fps, config: { damping: 22, stiffness: 90, mass: 1 } }));
    const curX = lerp(380, gapX + 18, mv), curY = lerp(330, 40, mv);
    const press = frame >= tClick && frame < tClick + 4 ? 0.82 : 1;
    const tip = doIns && frame >= tArrive - 4 && frame < tPaste + 4 ? pop(frame, tArrive - 4, fps, L.spring) : 0;
    const curOut = prog(frame, tPaste + 10, tPaste + 22);
    const d = drift(real, fps, Number(p.driftAmt ?? 1));

    const nodeBox = (name: string, w: number, fill: string, ink: string, k: number, extra?: React.CSSProperties) => (
        <div style={{ position: 'absolute', left: -w / 2 * u, top: -S / 2 * u, width: w * u, height: S * u, borderRadius: 24 * u, background: fill,
            display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${(0.3 + 0.7 * k).toFixed(4)})`, opacity: clamp(k * 2),
            boxShadow: `0 ${10 * u}px ${26 * u}px rgba(0,0,0,.22)`, ...extra }}>
            {iconFor(name, ink, u) || <span style={{ ...label, fontSize: 34 * u, color: ink, whiteSpace: 'nowrap' }}>{name}</span>}
        </div>
    );

    return (
        <Full p={p}>
            <Backdrop stage={p.stage} u={u} accent={L.accent} />
            <div style={{ position: 'absolute', left: clamp(p.x ?? 0.5) * W, top: clamp(p.y ?? 0.5) * H, transform: driftCss(d) }}>
                <div style={{ position: 'absolute', left: (off - 160) * u, top: -1.5 * u, width: (totalW + 320) * u, height: 3 * u, background: dark ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.35)',
                    transformOrigin: '0 50%', transform: `scaleX(${prog(frame, 0, tNodes(0) + 8)})` }} />
                {items.map((it, i) => {
                    const k = pop(frame, tNodes(i), fps, L.spring);
                    const isFirst = i === 0, failing = p.fail && i === failIdx && failK > 0;
                    const fill = failing ? L.danger : isFirst ? L.accent : nodeBg;
                    const ink = failing ? '#ffffff' : isFirst ? readable(L.accent) : nodeInk;
                    return (
                        <div key={it.key} style={{ position: 'absolute', left: (off + xs[i] + (failing ? shake : 0)) * u, top: 0 }}>
                            {nodeBox(it.name, it.w, fill, ink, k, isFirst && !failing ? { boxShadow: glow(L.accent, 22 * u, 0.45), outline: `${3 * u}px solid ${nodeBg}`, outlineOffset: 5 * u } : undefined)}
                            {failing && p.failTag && (
                                <div style={{ position: 'absolute', left: -60 * u, top: -S * 1.25 * u, ...label, fontSize: 52 * u, fontWeight: 800, color: L.danger, whiteSpace: 'nowrap',
                                    transform: `translateY(${(1 - failK) * -30 * u}px) rotate(-4deg)`, opacity: clamp(failK * 2), textShadow: `0 ${4 * u}px ${14 * u}px rgba(0,0,0,.25)` }}>{p.failTag}</div>
                            )}
                        </div>
                    );
                })}
                {doIns && open > 0 && (
                    <div style={{ position: 'absolute', left: (off + insX) * u, top: 0 }}>
                        {nodeBox(ins, insW, L.accent, readable(L.accent), pop(frame, tPaste, fps, L.spring), { boxShadow: glow(L.accent, 22 * u, 0.5) })}
                    </div>
                )}
                {doIns && tip > 0 && (
                    <div style={{ position: 'absolute', left: (gapX - 10) * u, top: -150 * u, transform: `translate(-50%, 0) scale(${tip})`, padding: `${12 * u}px ${26 * u}px`,
                        borderRadius: 14 * u, background: '#111113', color: '#ffffff', ...label, fontSize: 24 * u, letterSpacing: '0.08em' }}>PASTE</div>
                )}
                {doIns && frame >= tMove && curOut < 1 && (
                    <svg width={46 * u} height={46 * u} viewBox="0 0 24 24" style={{ position: 'absolute', left: curX * u, top: curY * u, opacity: 1 - curOut,
                        transform: `scale(${press})`, transformOrigin: '0 0', filter: `drop-shadow(0 ${3 * u}px ${6 * u}px rgba(0,0,0,.35))` }}>
                        <path d="M3 2l7.5 19 2.6-7.9L21 10.5z" fill="#ffffff" stroke="#111113" strokeWidth={1.6} strokeLinejoin="round" />
                    </svg>
                )}
            </div>
        </Full>
    );
};
