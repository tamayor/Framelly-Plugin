// Chapter list: the "In this video" side list. The highlight slides from the previous item to the current one and the
// counter ticks, so a clip per chapter reads as one list running through the video.
import React from 'react';
import { interpolate } from 'remotion';
import { Common, FONT, Place, ease, useInOut } from '../lib/common';
import { readable, useVibe } from '../lib/vibe';

type P = Common & { title: string; items: string[]; active: number; total: number; first?: number; footer: string; panel: string };

export const ChapterList: React.FC<P> = (p) => {
    const { frame, inn, out } = useInOut(p, () => 14);
    const items = (p.items && p.items.length ? p.items : ['Item']).slice(0, 30);
    const act = Math.max(1, Math.min(items.length, Math.round(p.active || 1)));
    const off = Math.max(1, Math.round(p.first || 1)) - 1;   // number of the first item - 1: one clip per chapter can list just its own item
    const total = Math.round(p.total || 0) || items.length + off;
    const move = interpolate(frame, [2, 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease });
    const rowH = 40;
    const hl = (act - 2 + move) * rowH;   // from the previous row to this one
    const pad = (n: number) => String(n).padStart(2, '0');
    const enter = p.enter ?? 10;
    // Classic keeps its own panel colour; any other vibe draws the list on the vibe's card
    const L = useVibe(p), classic = L.v.id === 'classic';
    // Classic draws in Inter + mono unless the clip's vibe names its own label / num / body face (brand fonts)
    const fo = ((p as any)._vibe?.font || {}) as Record<string, string>;
    const bodyF = classic && !fo.body ? FONT.sans : L.v.font.body;
    const labelF = classic && !fo.label ? FONT.mono : L.v.font.label;
    const numF = classic && !fo.num ? FONT.mono : L.v.font.num;
    const ink = classic ? '#fff' : L.ink, hlBg = classic ? '#fff' : L.ink, hlInk = classic ? '#14251b' : readable(L.ink);

    return (
        <Place p={p}>
            <div style={{ ...(classic
                    ? { background: p.panel || '#1f3a2c', borderRadius: 16, border: '1.5px solid rgba(255,255,255,.12)', boxShadow: '0 16px 40px rgba(0,0,0,.4)' }
                    : L.card(16)),
                width: 340, padding: '16px 12px 14px', opacity: out,
                transform: enter > 0 ? `translateX(${(1 - inn) * 80}px)` : 'none', fontFamily: bodyF }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: labelF, fontSize: 14, letterSpacing: 2.5, alignItems: 'baseline',
                    color: classic ? 'rgba(255,255,255,.65)' : L.dim, textTransform: 'uppercase', padding: '0 8px 10px' }}>
                    <span style={{ fontWeight: fo.label ? 600 : undefined }}>{p.title}</span><span style={{ fontFamily: numF, letterSpacing: fo.num ? 0.5 : undefined, fontSize: fo.num ? 20 : undefined, lineHeight: 1, color: classic || L.accent !== L.ink ? L.accent : L.ink }}>{pad(act + off)} / {pad(total)}</span>
                </div>
                <div style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: 0, right: 0, top: Math.max(0, hl), height: rowH - 4, borderRadius: L.r(7), background: hlBg }} />
                    {items.map((t, i) => {
                        const on = i + 1 === act && move > 0.5;
                        return (
                            <div key={i} style={{ position: 'relative', height: rowH, display: 'flex', alignItems: 'center', gap: 10, padding: '0 8px',
                                marginBottom: 0, color: on ? hlInk : ink, fontSize: 21, fontWeight: on ? 600 : 500 }}>
                                <span style={{ fontFamily: numF, fontSize: fo.num ? 15 : 12, opacity: 0.55, width: 18 }}>{pad(i + 1 + off)}</span>{t}
                            </div>
                        );
                    })}
                </div>
                {p.footer && (
                    <div style={{ marginTop: 12, display: 'inline-block', background: L.accent, color: classic ? '#14251b' : L.onAccent, fontWeight: 800,
                        fontSize: 19, padding: '7px 12px', borderRadius: L.r(7) }}>{p.footer}</div>
                )}
            </div>
        </Place>
    );
};
