// Before 2028 special "fast-track-mining-ancestral-lands" (2026-12-15): "Bakit minamadali ang mining permit?"
// Motif = THE ANCESTRAL LAND behind its BAKOD (bamboo fence) and gate: the mountain, the trees, the community; the bulldozer at the
// gate, the yard of the kapitbahay analogy, the scale of quick money against the land. Built from the RisoKit drawing kit.
// Scene coordinates: ground line y = 0, x -410..410, up = negative y. Label rows: A at y -600, B at y -510; drawings stay below y -470.
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, box, act, on, idle, two, cl, ez, INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const PURPLE = '#6b3fa0';
const RA = -600, RB = -510;

// the mountain: matcha slope with ink ridge; `scar` 0..1 = the strawberry mined cut eating into it
const Mountain: React.FC<{ x: number; w?: number; h?: number; scar?: number }> = ({ x, w = 420, h = 380, scar = 0 }) => (
    <g transform={`translate(${x} 0)`}>
        <Shape d={`M${-w / 2} 0 L${-w / 8} ${-h} L${w / 10} ${-h * 0.72} L${w / 4} ${-h * 0.86} L${w / 2} 0 Z`} fill={MATCHA} plate={STRAW} />
        {scar > 0 && <path d={`M${-w / 8 + 10} ${-h + 20} L${-w / 8 + 10 + w * 0.3 * scar} ${-h * (1 - 0.5 * scar)} L${-w / 8 + 10 + w * 0.1 * scar} ${-h * (1 - 0.95 * scar)} L${-w / 4} ${-h * 0.3 * (1 - scar)} Z`} fill={STRAW} stroke={INK} strokeWidth={DW} />}
    </g>
);
// a tree; `fall` 0..1 tips it over
const Tree: React.FC<{ x: number; k?: number; fall?: number }> = ({ x, k = 1, fall = 0 }) => (
    <g transform={`translate(${x} 0) scale(${k}) rotate(${80 * fall})`}>
        <rect x={-8} y={-70} width={16} height={70} fill={INK} />
        <Shape d="M0 -170 L48 -60 L-48 -60 Z" fill={MATCHA} sw={DW + 1} />
    </g>
);
// the bamboo fence: vertical poles with two rails; `broken` 0..1 tilts every other pole
const Fence: React.FC<{ x0: number; x1: number; h?: number; broken?: number }> = ({ x0, x1, h = 130, broken = 0 }) => {
    const n = Math.max(2, Math.round((x1 - x0) / 34));
    return (
        <g>
            {broken < 1 && <line x1={x0} y1={-h * 0.75} x2={x1} y2={-h * 0.75} stroke={INK} strokeWidth={DW + 2} opacity={1 - broken} />}
            <line x1={x0} y1={-h * 0.35} x2={x1 - (x1 - x0) * 0.5 * broken} y2={-h * 0.35 + 30 * broken} stroke={INK} strokeWidth={DW + 2} />
            {Array.from({ length: n + 1 }, (_, i) => {
                const px = x0 + (i * (x1 - x0)) / n, tilt = i % 2 ? 50 * broken : -20 * broken;
                return <rect key={i} x={px - 7} y={-h} width={14} height={h} rx={4} fill={WHITE} stroke={INK} strokeWidth={DW - 1} transform={`rotate(${tilt} ${px} 0)`} />;
            })}
        </g>
    );
};
// the bulldozer: strawberry body, ink tracks, a blade at the front (facing right)
const Dozer: React.FC<{ x: number; f: number; k?: number }> = ({ x, f, k = 1 }) => (
    <g transform={`translate(${x} ${idle(f, 4) ? -3 : 0}) scale(${k})`}>
        <Shape d={box(-130, -60, 220, 60, 26)} fill={INK} />
        {[-100, -50, 0, 50].map((wx) => <circle key={wx} cx={wx} cy={-30} r={14} fill={WHITE} />)}
        <Shape d={box(-120, -170, 170, 110, 8)} fill={STRAW} plate={INK} />
        <rect x={-80} y={-220} width={90} height={60} fill={WHITE} stroke={INK} strokeWidth={DW} />
        <path d="M60 -110 L110 -110 L130 -10 L90 0 Z" fill={WHITE} stroke={INK} strokeWidth={DW + 1} />
        <path d="M110 -120 L150 -150 L160 0 L130 0 Z" fill={INK} />
    </g>
);
// the consent paper with three checkboxes (free, prior, informed): ticked as `p0..p2` turn on
const Consent: React.FC<{ x: number; y: number; ticks: boolean[]; f: number }> = ({ x, y, ticks, f }) => (
    <g transform={`translate(${x} ${y}) rotate(${idle(f, 8) ? -3 : -1})`}>
        <Shape d={box(-120, -10, 270, 220, 6)} fill={WHITE} plate={MATCHA} />
        {['FREE', 'PRIOR', 'INFORMED'].map((w, i) => <g key={w}>
            <rect x={-100} y={20 + i * 62} width={40} height={40} fill={WHITE} stroke={INK} strokeWidth={DW} />
            {ticks[i] && <path d={`M-94 ${40 + i * 62} l12 14 l24 -28`} fill="none" stroke={MATCHA} strokeWidth={9} strokeLinecap="round" />}
            <text x={-46} y={54 + i * 62} fontFamily={ARIAL} fontWeight={700} fontSize={34} fill={INK}>{w}</text>
        </g>)}
    </g>
);
const Coin: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}><circle r={26} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text y={11} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={34} fill={WHITE}>₱</text></g>
);
const Q: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 140 }) =>
    on(f, at) ? <text x={x} y={y + (idle(f, 4) ? -4 : 0)} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.15 - 0.15 * act(f, at, 6))} fill={STRAW} stroke={INK} strokeWidth={3}>?</text> : null;
const House: React.FC<{ x: number; k?: number; fill?: string; plate?: string }> = ({ x, k = 1, fill = WHITE, plate = STRAW }) => (
    <g transform={`translate(${x} 0) scale(${k})`}>
        <Shape d={box(-80, -150, 160, 150, 4)} fill={fill} plate={plate} />
        <Shape d="M-100 -146 L0 -230 L100 -146 Z" fill={INK} />
        <rect x={-22} y={-80} width={44} height={80} fill={INK} />
    </g>
);
const Neighbor: React.FC<{ x: number; h?: number; f?: number }> = ({ x, h = 220, f = 0 }) => {
    const k = h / 200, b = idle(f, 5) ? -3 : 0;
    return (
        <g transform={`translate(${x} ${b}) scale(${k})`}>
            <rect x={-20} y={-78} width={16} height={78} fill={INK} /><rect x={4} y={-78} width={16} height={78} fill={INK} />
            <rect x={-30} y={-164} width={60} height={96} rx={18} fill={PURPLE} stroke={INK} strokeWidth={DW} />
            <circle cx={0} cy={-184} r={22} fill={PURPLE} stroke={INK} strokeWidth={DW} />
        </g>
    );
};

// THE SCENE (it.color = mode, steps = frames from the clip start)
//  fpic   the fenced domain (mountain, trees, gate) from frame 0, the bulldozer rolls in from the left · [0] it stops at the shut gate
//         ("pasukin") · [1] the ANCESTRAL DOMAIN sign ("ancestral domain") · [2] [3] [4] FREE / PRIOR / INFORMED ticked · [5] label A ("FPIC")
//         · [6] the community stands behind the gate + label B ("katutubong komunidad")
//  yard   your house + yard (left), the purple kapitbahay's house (right) · [0] he plants PAUPAHAN in your yard ("nagpaupa")
//         · [1] you at the door with "?" + label A ("hindi ka tinatanong") · [2] the rent coins fly to him ("kumuha ng bayad")
//         · [3] the flood + mud fill your yard + label B ("baha, putik") · [4] the fence breaks ("sirang bakod")
//  trade  the scale from frame 0: left pan empty, right pan the land (mountain + trees) · [0] coins pour fast onto the left + label A
//         ("mabilisang kita") · [1] the dozer bites the mountain ("mining") · [2] the scar spreads + label B ("permanenteng pagkasira")
//         · [3] the last trees fall ("kalikasan")
export const Lupa: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'fpic';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW) => txt ? <Label x={0} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK) => txt ? <Label x={0} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    let body: React.ReactNode = null;
    if (m === 'fpic') {
        const dx = on(f, t(0)) ? -205 + (two(f - t(0)) < 6 ? -14 * Math.sin(two(f - t(0))) : 0) : -520 + 315 * ez(two(f) / Math.max(10, t(0)));
        const people = on(f, t(6)) ? Math.min(3, 1 + Math.floor(two(f - t(6)) / 4)) : 0;
        body = <g>
            <Mountain x={230} w={380} h={400} />
            <Tree x={130} k={0.8} /><Tree x={330} k={0.9} />
            {Array.from({ length: people }, (_, i) => <Person key={i} x={150 + i * 85} h={190 - (i % 2) * 16} f={f + i * 2} />)}
            <Fence x0={-30} x1={410} />
            {/* the gate posts and the shut gate */}
            <rect x={-46} y={-200} width={20} height={200} fill={INK} /><rect x={36} y={-200} width={20} height={200} fill={INK} />
            <Shape d={box(-36, -170, 82, 150, 4)} fill={WHITE} sw={DW} />
            <path d="M-30 -160 L40 -30 M40 -160 L-30 -30" stroke={INK} strokeWidth={DW} />
            {on(f, t(1)) && <g transform={`translate(230 -440) scale(${1.1 - 0.1 * act(f, t(1), 6)})`}>
                <rect x={-4} y={10} width={8} height={30} fill={INK} />
                <Shape d={box(-170, -36, 340, 52, 6)} fill={WHITE} plate={STRAW} sw={DW + 1} />
                <text x={0} y={2} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={32} fill={INK}>ANCESTRAL DOMAIN</text></g>}
            {on(f, t(2)) && <Consent x={-260} y={-450} ticks={[on(f, t(2)), on(f, t(3)), on(f, t(4))]} f={f} />}
            <Dozer x={dx} f={f} k={0.85} />
            {A(lab[0], t(5), MATCHA)}{B(lab[1], t(6), MATCHA)}
        </g>;
    } else if (m === 'yard') {
        const flood = act(f, t(3), 16);
        const broken = act(f, t(4), 8);
        body = <g>
            <House x={-300} k={0.9} />
            <House x={300} k={0.9} fill={WHITE} plate={PURPLE} />
            <Fence x0={-200} x1={200} h={110} broken={broken} />
            {flood > 0 && <g>
                <rect x={-200} y={-70 * flood} width={400} height={70 * flood} fill="url(#kitht)" opacity={0.75} />
                <path d={`M-200 ${-70 * flood} q25 ${idle(f, 4) ? -10 : 10} 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0`} fill="none" stroke={INK} strokeWidth={DW} />
            </g>}
            {on(f, t(0)) && <g transform={`translate(-40 ${-40 * (1 - act(f, t(0), 8))})`}>
                <rect x={-6} y={-200} width={12} height={200} fill={INK} />
                <Shape d={box(-120, -280, 240, 80, 6)} fill={WHITE} plate={PURPLE} sw={DW + 1} />
                <text x={0} y={-226} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={38} fill={PURPLE}>PAUPAHAN</text></g>}
            <Neighbor x={190} h={210} f={f} />
            {on(f, t(1)) && <g><Person x={-200} h={200} f={f} /><Q x={-200} y={-250} f={f} at={t(1)} size={110} /></g>}
            {on(f, t(2)) && [0, 1, 2, 3].map((i) => {
                const p = cl(two(f - t(2) - i * 4) / 12);
                return p > 0 && p < 1 ? <Coin key={i} x={-40 + 230 * p} y={-260 - 120 * Math.sin(Math.PI * p) + 60 * p} k={0.9} /> : null;
            })}
            {A(lab[0], t(1))}{B(lab[1], t(3), INK)}
        </g>;
    } else if (m === 'trade') {
        const coins = on(f, t(0)) ? Math.min(7, 1 + Math.floor(two(f - t(0)) / 2)) : 0;
        const scar = on(f, t(2)) ? 0.25 + 0.75 * act(f, t(2), 30) : on(f, t(1)) ? 0.25 * act(f, t(1), 10) : 0;
        const tilt = -8 * Math.min(1, coins / 7) + 4 * scar;
        const bite = on(f, t(1)) ? (idle(f, 6) ? 10 : -10) : 0;
        body = <g>
            {/* the post and the beam */}
            <rect x={-12} y={-330} width={24} height={330} fill={INK} />
            <Shape d="M-80 0 L80 0 L40 -40 L-40 -40 Z" fill={INK} />
            <g transform={`translate(0 -330) rotate(${tilt})`}>
                <rect x={-330} y={-10} width={660} height={20} rx={8} fill={WHITE} stroke={INK} strokeWidth={DW} />
                {/* left pan: the quick money */}
                <g transform={`translate(-260 0) rotate(${-tilt})`}>
                    <path d="M-110 120 Q0 170 110 120 Z" fill={WHITE} stroke={INK} strokeWidth={DW} />
                    {Array.from({ length: coins }, (_, i) => <Coin key={i} x={-60 + (i % 4) * 40} y={112 - Math.floor(i / 4) * 34} k={0.8} />)}
                    <line x1={-110} y1={120} x2={0} y2={0} stroke={INK} strokeWidth={3} /><line x1={110} y1={120} x2={0} y2={0} stroke={INK} strokeWidth={3} />
                </g>
                {/* right pan: the land */}
                <g transform={`translate(260 0) rotate(${-tilt})`}>
                    <line x1={-120} y1={130} x2={0} y2={0} stroke={INK} strokeWidth={3} /><line x1={120} y1={130} x2={0} y2={0} stroke={INK} strokeWidth={3} />
                    <g transform="translate(0 130) scale(0.55)">
                        <Mountain x={0} w={380} h={300} scar={scar} />
                        <Tree x={-140} k={0.8} fall={act(f, t(3), 8)} /><Tree x={150} k={0.8} fall={act(f, t(2) + 10, 8)} />
                    </g>
                    <path d="M-130 130 Q0 170 130 130 Z" fill={WHITE} stroke={INK} strokeWidth={DW} />
                </g>
            </g>
            {on(f, t(1)) && <g transform={`translate(${190 + bite} -90) rotate(-20)`}>
                <rect x={-10} y={-120} width={20} height={120} fill={STRAW} stroke={INK} strokeWidth={DW} />
                <path d="M-40 0 L40 0 L30 40 L-30 40 Z" fill={INK} /></g>}
            {A(lab[0], t(0))}{B(lab[1], t(2), STRAW)}
        </g>;
    }
    void SW;
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const lupaScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'lupa' ? <Lupa key={key} it={it} f={f} /> : undefined;
