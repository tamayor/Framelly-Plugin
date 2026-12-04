// Before 2028 Ep. 27 (2026-12-02): "Sobrang init sa labas ... ₱180 para lang magkape" / "nawawala ang libreng tambayan sa lungsod".
// Motif = THE HOT STREET: the free shade tree + bench (matcha, the public good) against the air-conditioned mall
// (white facade, strawberry sign, cold air at the door) under a strawberry sun. The tree disappears, the green plot
// shrinks and gets fenced, the mall is private inside, the empty lot is sold, the school fountain is switched off.
// Scene coordinates: ground line y = 0, x -410..410, up = negative y. Label rows: A at y -600, B at y -510;
// drawings stay below y -470. Purple = the one official the line is about (the developer / the principal).
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, PenLoop, box, act, on, idle, two, cl, ez,
    INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW, PX, PY } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const PURPLE = '#6b3fa0';
const RA = -600, RB = -510;

// the sun: strawberry disc, rays stepping round on twos; `hot` 0..1 swells it and adds heat waves under it
const Sun: React.FC<{ x: number; y: number; k?: number; f: number; hot?: number }> = ({ x, y, k = 1, f, hot = 0 }) => {
    const r = 62 + 18 * hot, rot = (two(f) * 3) % 45;
    return (
        <g transform={`translate(${x} ${y}) scale(${k})`}>
            <g transform={`rotate(${rot})`}>{Array.from({ length: 8 }, (_, i) => <rect key={i} x={-9} y={-r - 44} width={18} height={30} rx={6} fill={STRAW} stroke={INK} strokeWidth={DW} transform={`rotate(${i * 45})`} />)}</g>
            <circle r={r} fill={STRAW} stroke={INK} strokeWidth={SW} transform={`translate(${PX} ${PY})`} opacity={0} />
            <circle r={r} fill={STRAW} stroke={INK} strokeWidth={SW} />
            <circle cx={-r * 0.3} cy={-r * 0.3} r={r * 0.22} fill={WHITE} />
            {hot > 0.5 && [-50, 0, 50].map((hx, i) => <path key={hx} d={`M${hx} ${r + 70} q12 -14 0 -28 q-12 -14 0 -28`} transform={`translate(0 ${idle(f + i, 4) ? 4 : 0})`} fill="none" stroke={STRAW} strokeWidth={DW + 2} />)}
        </g>
    );
};
// the shade tree: ink trunk, matcha canopy (strawberry plate), the halftone pool of shade on the ground.
// leaves 0..1 = the canopy (0 = only the stump left)
const Tree: React.FC<{ x: number; k?: number; leaves?: number; f: number; ghost?: boolean }> = ({ x, k = 1, leaves = 1, f, ghost }) => {
    if (ghost) return (
        <g transform={`translate(${x} 0) scale(${k})`} fill="none" stroke={MATCHA} strokeWidth={DW + 2} strokeDasharray="16 12">
            <rect x={-22} y={-200} width={44} height={200} />
            <circle cx={-60} cy={-250} r={80} /><circle cx={60} cy={-250} r={80} /><circle cx={0} cy={-320} r={92} />
        </g>
    );
    const c = cl(leaves), sway = idle(f, 6) ? 3 : -3;
    return (
        <g transform={`translate(${x} 0) scale(${k})`}>
            {c > 0 && <ellipse cx={0} cy={8} rx={190 * c} ry={22} fill="url(#kitht)" />}
            <Shape d={c > 0 ? box(-22, -200, 44, 200, 6) : 'M-30 0 V-70 L-14 -60 L0 -76 L14 -60 L30 -72 V0 Z'} fill={INK} />
            {c > 0 && <g transform={`translate(${sway} -250) scale(${c})`}>
                <Shape d="M-140 0 A80 80 0 0 1 -60 -80 A92 92 0 0 1 60 -80 A80 80 0 0 1 140 0 A70 70 0 0 1 60 70 L-60 70 A70 70 0 0 1 -140 0 Z" fill={MATCHA} plate={STRAW} />
                <path d="M-80 10 q20 -20 40 0 M20 -20 q20 -20 40 0 M-20 40 q20 -20 40 0" fill="none" stroke={INK} strokeWidth={DW} />
            </g>}
        </g>
    );
};
// a park bench (white slats, ink legs); a mall bench is the same with `mall`
const Bench: React.FC<{ x: number; k?: number; mall?: boolean }> = ({ x, k = 1, mall }) => (
    <g transform={`translate(${x} 0) scale(${k})`}>
        <rect x={-110} y={-70} width={14} height={70} fill={INK} /><rect x={96} y={-70} width={14} height={70} fill={INK} />
        <Shape d={box(-130, -86, 260, 26, 6)} fill={mall ? MATCHA : WHITE} plate={STRAW} />
        {!mall && <Shape d={box(-130, -150, 260, 24, 6)} fill={WHITE} />}
        {!mall && [-90, 90].map((bx) => <rect key={bx} x={bx - 6} y={-128} width={12} height={44} fill={INK} />)}
    </g>
);
// sweat drops beside a person's head (height h)
const Sweat: React.FC<{ x: number; h?: number; f: number }> = ({ x, h = 220, f }) => (
    <g transform={`translate(${x} ${-h * 0.96 + (idle(f, 4) ? 6 : 0)})`}>
        {[[-46, 0], [44, 14]].map(([dx, dy], i) => <path key={i} d={`M${dx} ${dy - 22} q14 20 0 28 q-14 -8 0 -28 Z`} fill={WHITE} stroke={INK} strokeWidth={DW} />)}
    </g>
);
// the mall: white facade, strawberry MALL sign, glass doors; cold air puffs out of the door
const Mall: React.FC<{ x: number; k?: number; f: number; cold?: boolean; open?: number }> = ({ x, k = 1, f, cold = true, open = 1 }) => {
    const d = 46 * cl(open);
    return (
        <g transform={`translate(${x} 0) scale(${k})`}>
            <Shape d={box(-180, -440, 360, 440, 8)} fill={WHITE} plate={STRAW} />
            <rect x={-180} y={-440} width={360} height={84} fill={STRAW} stroke={INK} strokeWidth={SW} />
            <text x={0} y={-380} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={56} letterSpacing={6} fill={WHITE}>MALL</text>
            {[-120, 120].map((wx) => <rect key={wx} x={wx - 40} y={-320} width={80} height={90} rx={6} fill={INK} />)}
            <rect x={-96} y={-190} width={192} height={190} fill={INK} />
            <rect x={-92 - d} y={-186} width={88} height={186} fill={WHITE} fillOpacity={0.25} stroke={WHITE} strokeWidth={DW} />
            <rect x={4 + d} y={-186} width={88} height={186} fill={WHITE} fillOpacity={0.25} stroke={WHITE} strokeWidth={DW} />
            {cold && [0, 1, 2].map((i) => <path key={i} d={`M${-150 - i * 36 - (idle(f + i, 4) ? 10 : 0)} ${-150 + i * 46} q-20 -16 -40 0 q-20 16 -40 0`} fill="none" stroke={WHITE} strokeWidth={DW + 4} />)}
            {cold && [0, 1, 2].map((i) => <path key={'o' + i} d={`M${-150 - i * 36 - (idle(f + i, 4) ? 10 : 0)} ${-150 + i * 46} q-20 -16 -40 0 q-20 16 -40 0`} fill="none" stroke={INK} strokeWidth={2} />)}
        </g>
    );
};
// a coffee cup: white cup, strawberry sleeve with the price, ink lid, steam
const Cup: React.FC<{ x: number; y: number; k?: number; f: number; price?: string }> = ({ x, y, k = 1, f, price = '₱180' }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        {[-20, 20].map((sx, i) => <path key={sx} d={`M${sx} -196 q${idle(f + i * 3, 6) ? 10 : -10} -18 0 -36`} fill="none" stroke={INK} strokeWidth={DW} />)}
        <Shape d="M-70 -170 L70 -170 L54 0 L-54 0 Z" fill={WHITE} plate={STRAW} />
        <Shape d={box(-82, -186, 164, 24, 6)} fill={INK} />
        <rect x={-64} y={-120} width={128} height={64} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text x={0} y={-74} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>{price}</text>
    </g>
);
// the green plot, 3 x 3 square-metre tiles seen from the front (skewed): `green` tiles are grass, the rest concrete;
// `ghost` = dashed outline only; `tufts` 0..1 grows grass tufts on the green tiles
const PLOT_W = 140, PLOT_H = 56;
const tileXY = (i: number) => ({ c: i % 3, r: Math.floor(i / 3) });
const Plot: React.FC<{ x: number; green: number; show?: number; tufts?: number; f: number; order?: number[] }> = ({ x, green, show = 9, tufts = 0, f, order }) => {
    const ord = order || [0, 1, 2, 3, 4, 5, 6, 7, 8];
    return (
        <g transform={`translate(${x} 0) skewX(-24)`}>
            {ord.map((ti, n) => {
                const { c, r } = tileXY(ti), tx = -210 + c * PLOT_W, ty = -3 * PLOT_H + r * PLOT_H;
                const vis = n < show, g = n < green;
                return <g key={ti}>
                    {vis ? <rect x={tx} y={ty} width={PLOT_W} height={PLOT_H} fill={g ? MATCHA : WHITE} stroke={INK} strokeWidth={DW} />
                        : <rect x={tx} y={ty} width={PLOT_W} height={PLOT_H} fill="none" stroke={INK} strokeWidth={DW} strokeDasharray="10 8" />}
                    {vis && !g && <rect x={tx + 4} y={ty + 4} width={PLOT_W - 8} height={PLOT_H - 8} fill="url(#kitht)" />}
                    {vis && g && tufts > 0 && <path d={`M${tx + 40} ${ty + 40} l8 ${-18 * tufts} l8 ${18 * tufts} M${tx + 86} ${ty + 36} l8 ${-16 * tufts} l8 ${16 * tufts}`} fill="none" stroke={INK} strokeWidth={DW} />}
                </g>;
            })}
        </g>
    );
};
// a fence round the plot with a padlock (p 0..1 = slams down)
const Fence: React.FC<{ x: number; w?: number; p: number }> = ({ x, w = 560, p }) => {
    if (p <= 0) return null;
    const y = -40 * (1 - p), n = 12;
    return (
        <g transform={`translate(${x} ${y})`}>
            <rect x={-w / 2} y={-250} width={w} height={14} fill={INK} /><rect x={-w / 2} y={-90} width={w} height={14} fill={INK} />
            {Array.from({ length: n }, (_, i) => <path key={i} d={`M${-w / 2 + 10 + i * (w - 20) / (n - 1)} 0 V-270 l-10 16 M${-w / 2 + 10 + i * (w - 20) / (n - 1)} -270 l10 16`} stroke={INK} strokeWidth={SW + 2} fill="none" />)}
            <g transform={`translate(0 -150) scale(${1.25 - 0.25 * p})`}>
                <path d="M-28 -8 V-40 Q-28 -68 0 -68 Q28 -68 28 -40 V-8" fill="none" stroke={INK} strokeWidth={14} />
                <Shape d={box(-46, -12, 92, 76, 10)} fill={STRAW} sw={SW} />
                <circle cx={0} cy={22} r={9} fill={INK} />
            </g>
        </g>
    );
};
// a golf flag on its hole
const Flag: React.FC<{ x: number; y?: number; p: number; f: number }> = ({ x, y = -60, p, f }) => p > 0 ? (
    <g transform={`translate(${x} ${y + 30 * (1 - p)})`}>
        <ellipse cx={0} cy={0} rx={26} ry={8} fill={INK} />
        <rect x={-5} y={-230} width={10} height={230} fill={INK} />
        <path d={`M5 -230 L${idle(f, 4) ? 110 : 100} -200 L5 -170 Z`} fill={STRAW} stroke={INK} strokeWidth={DW} />
    </g>) : null;
// the security guard: an ink person with a cap and a white badge
const Guard: React.FC<{ x: number; h?: number; f: number }> = ({ x, h = 250, f }) => {
    const k = h / 200;
    return (
        <g>
            <Person x={x} h={h} f={f} />
            <g transform={`translate(${x} ${idle(f, 8) ? -2 : 0}) scale(${k})`}>
                <path d="M-26 -196 Q0 -224 26 -196 L34 -190 L-26 -190 Z" fill={INK} stroke={INK} strokeWidth={DW} />
                <rect x={-28} y={-198} width={56} height={10} fill={STRAW} />
                <path d="M6 -150 l10 -6 l10 6 l-2 14 l-8 6 l-8 -6 Z" fill={WHITE} stroke={INK} strokeWidth={2} />
            </g>
        </g>
    );
};
// the one purple figure (the developer, the principal)
const Official: React.FC<{ x: number; h?: number; f?: number; lean?: number }> = ({ x, h = 260, f = 0, lean = 0 }) => {
    const k = h / 200, b = idle(f, 5) ? -3 : 0;
    return (
        <g transform={`translate(${x} ${b}) scale(${k}) rotate(${lean})`}>
            <rect x={-20} y={-78} width={16} height={78} fill={INK} /><rect x={4} y={-78} width={16} height={78} fill={INK} />
            <rect x={-30} y={-164} width={60} height={96} rx={18} fill={PURPLE} stroke={INK} strokeWidth={DW} />
            <circle cx={0} cy={-184} r={22} fill={PURPLE} stroke={INK} strokeWidth={DW} />
        </g>
    );
};
// a price tag on a string (pops in at `at`)
const Tag: React.FC<{ x: number; y: number; f: number; at: number; r?: number; text?: string }> = ({ x, y, f, at, r = -10, text = '₱' }) => on(f, at) ? (
    <g transform={`translate(${x} ${y}) rotate(${r + (idle(f + at, 6) ? 4 : 0)}) scale(${1.15 - 0.15 * act(f, at, 6)})`}>
        <line x1={0} y1={-60} x2={0} y2={-30} stroke={INK} strokeWidth={DW} />
        <Shape d="M-44 -30 L44 -30 L44 30 L0 56 L-44 30 Z" fill={WHITE} plate={STRAW} />
        <circle cx={0} cy={-16} r={7} fill={INK} />
        <text x={0} y={26} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={STRAW}>{text}</text>
    </g>) : null;
const Tick: React.FC<{ x: number; y: number; f: number; at: number }> = ({ x, y, f, at }) => on(f, at)
    ? <g><circle cx={x} cy={y} r={34} fill={MATCHA} stroke={INK} strokeWidth={DW} /><path d={`M${x - 16} ${y} l11 13 l22 -28`} fill="none" stroke={WHITE} strokeWidth={10} strokeDasharray={`${70 * act(f, at, 6)} 100`} /></g> : null;
const Q: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 140 }) =>
    on(f, at) ? <text x={x} y={y + (idle(f, 4) ? -4 : 0)} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.15 - 0.15 * act(f, at, 6))} fill={STRAW} stroke={INK} strokeWidth={3}>?</text> : null;
const StampMark: React.FC<{ x: number; y: number; text: string; f: number; at: number; r?: number; size?: number; fill?: string }> = ({ x, y, text, f, at, r = -8, size = 48, fill = STRAW }) => {
    if (!on(f, at)) return null;
    const k = 1.5 - 0.5 * act(f, at, 6), w = text.length * size * 0.74 + size;
    return (
        <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
            <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.6} fill={WHITE} stroke={fill} strokeWidth={8} />
            <text x={0} y={size * 0.38} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={size} letterSpacing={2} fill={fill}>{text}</text>
        </g>
    );
};
// a sign on a post (FOR SALE): drops into the ground at `at`
const Sign: React.FC<{ x: number; f: number; at: number; text: string }> = ({ x, f, at, text }) => on(f, at) ? (
    <g transform={`translate(${x} ${-90 * (1 - act(f, at, 6))})`}>
        <rect x={-8} y={-260} width={16} height={260} fill={INK} />
        <Shape d={box(-150, -300, 300, 110, 8)} fill={WHITE} plate={STRAW} />
        <text x={0} y={-228} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={50} letterSpacing={2} fill={STRAW}>{text}</text>
    </g>) : null;
// a condo tower rising (p 0..1) with a crane arm
const Tower: React.FC<{ x: number; p: number; f: number }> = ({ x, p, f }) => {
    if (p <= 0) return null; const h = 360 * p;
    return (
        <g transform={`translate(${x} 0)`}>
            <Shape d={box(-110, -h, 220, h, 6)} fill={INK} plate={STRAW} />
            {Array.from({ length: Math.floor(h / 70) }, (_, i) => [-60, 0, 60].map((wx) => <rect key={i + '-' + wx} x={wx - 18} y={-h + 30 + i * 70} width={36} height={34} fill={WHITE} />))}
            {p > 0.9 && <g transform={`translate(110 ${-h - 10})`}>
                <rect x={-8} y={-60} width={16} height={60} fill={STRAW} stroke={INK} strokeWidth={DW} />
                <rect x={-150} y={-70} width={230} height={14} fill={STRAW} stroke={INK} strokeWidth={DW} />
                <line x1={-130} y1={-56} x2={-130} y2={-56 + (idle(f, 6) ? 50 : 40)} stroke={INK} strokeWidth={DW} />
            </g>}
        </g>
    );
};
// the school drinking fountain: white bowl on an ink pedestal; water arcs while it runs; `off` 0..1 = the tape X
const Fountain: React.FC<{ x: number; k?: number; f: number; run: boolean; off?: number }> = ({ x, k = 1, f, run, off = 0 }) => (
    <g transform={`translate(${x} 0) scale(${k})`}>
        <Shape d={box(-40, -200, 80, 200, 8)} fill={INK} />
        <Shape d="M-110 -230 L110 -230 Q100 -170 0 -170 Q-100 -170 -110 -230 Z" fill={WHITE} plate={STRAW} />
        <rect x={-12} y={-262} width={24} height={34} rx={6} fill={INK} />
        {run && <path d={`M0 -262 Q${idle(f, 4) ? 60 : 66} -360 ${idle(f, 4) ? 96 : 104} -236`} fill="none" stroke={WHITE} strokeWidth={14} />}
        {run && <path d={`M0 -262 Q${idle(f, 4) ? 60 : 66} -360 ${idle(f, 4) ? 96 : 104} -236`} fill="none" stroke={INK} strokeWidth={3} />}
        {off > 0 && <g transform={`scale(${1.2 - 0.2 * off})`}>
            <rect x={-150} y={-230} width={300} height={44} fill={STRAW} stroke={INK} strokeWidth={DW} transform="rotate(-24 0 -208)" />
            <rect x={-150} y={-230} width={300} height={44} fill={STRAW} stroke={INK} strokeWidth={DW} transform="rotate(24 0 -208)" />
        </g>}
    </g>
);
// a water bottle
const Bottle: React.FC<{ x: number; y: number; k?: number; r?: number }> = ({ x, y, k = 1, r = 0 }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d="M-26 0 V-110 Q-26 -136 -12 -146 V-166 H12 V-146 Q26 -136 26 -110 V0 Z" fill={WHITE} sw={SW} />
        <rect x={-14} y={-184} width={28} height={20} rx={4} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <rect x={-26} y={-90} width={52} height={40} fill={MATCHA} stroke={INK} strokeWidth={DW} />
    </g>
);
const Coin: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <g transform={`translate(${x} ${y})`}><circle r={26} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text y={10} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={30} fill={WHITE}>₱</text></g>
);
const Bubble: React.FC<{ x: number; y: number; f: number; at: number }> = ({ x, y, f, at }) => on(f, at) ? (
    <g transform={`translate(${x} ${y}) scale(${1.12 - 0.12 * act(f, at, 6)})`}>
        <Shape d="M-80 -60 H80 Q100 -60 100 -40 V20 Q100 40 80 40 H-10 L-40 70 L-34 40 H-80 Q-100 40 -100 20 V-40 Q-100 -60 -80 -60 Z" fill={WHITE} plate={STRAW} />
        <g transform={`translate(0 -10) scale(${idle(f, 4) ? 1.06 : 1})`}><path d="M0 22 L-34 -10 Q-46 -34 -24 -40 Q-8 -42 0 -26 Q8 -42 24 -40 Q46 -34 34 -10 Z" fill={STRAW} stroke={INK} strokeWidth={DW} /></g>
    </g>) : null;
// the mall interior: back wall line, shop windows with strawberry awnings
const Interior: React.FC = () => (
    <g>
        <rect x={-410} y={-470} width={820} height={470} fill={WHITE} stroke={INK} strokeWidth={SW} />
        <rect x={-410} y={-90} width={820} height={90} fill="url(#kitht)" opacity={0.5} />
        <line x1={-410} y1={-90} x2={410} y2={-90} stroke={INK} strokeWidth={DW} />
    </g>
);
const Shop: React.FC<{ x: number; w?: number }> = ({ x, w = 200 }) => (
    <g transform={`translate(${x} 0)`}>
        {Array.from({ length: 4 }, (_, i) => <path key={i} d={`M${-w / 2 + i * w / 4} -420 h${w / 4} v34 q${-w / 8} 24 ${-w / 4} 0 Z`} fill={i % 2 ? WHITE : STRAW} stroke={INK} strokeWidth={DW} />)}
        <rect x={-w / 2} y={-380} width={w} height={290} fill={INK} />
        <rect x={-w / 2 + 14} y={-366} width={w - 28} height={262} fill={WHITE} fillOpacity={0.2} stroke={WHITE} strokeWidth={DW} />
    </g>
);

// THE SCENE (it.color = mode, steps = frames from the clip start)
//  adik      hot street, sun; a person walks toward the mall's cold door from frame 0 · [0] label A · [1] stops, "?" above
//  nawawala  tree + bench, a person resting in the shade · [0] the leaves go, tree to a stump, shade gone · [1] label A struck
//            · [2] the sun swells, the person stands sweating
//  nine      the empty plot (dashed) + a person · [0] 9 tiles turn green one by one + label A · [1] grass + a small tree · [2] label B + pen loop on the person
//  five      9 green tiles · [0] the city skyline rises behind + label A · [1] 4 tiles turn concrete, 5 left + label B · [2] pen loop on the 5
//  locked    5 green tiles, a person outside · [0] the fence + padlock slam down · [1] label A · [2] the golf flag + label B
//  upuan     the mall inside: bench, shops, a person sitting · [0] pen loop on the bench · [1] PRIVATE PROPERTY stamp
//  gastos    the mall inside · [0] aircon ✓ · [1] CR ✓ · [2] misa ✓ · [3] the guard · [4] price tags in every corner · [5] coins out of the hand + label B
//  forsale   the empty lot of grass · [0] FOR SALE sign · [1] label A · [2] the developer + a condo tower rises · [3] dashed ghost park over it + label B
//  fountain  the school fountain running, kids queue · [0] school sign · [1] switched off, taped X · [2] label A · [3] the sun swells, kids sweat
//  bottled   the taped fountain + a bottled-water table, the principal (purple) · [0] his bubble with a heart · [1] kids pay, bottles go out + label A · [2] label B
//  ask       stump + empty bench vs the cold mall · [0] label A · [1] "?" over the person
//  final     [0] three dashed tree spots + label A · [1] one tree grows, a person rests in its shade · [2] the sun swells · [3] the ₱180 cup at the mall + label B
export const Parke: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'adik';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW) => txt ? <Label x={0} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK) => txt ? <Label x={0} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    let body: React.ReactNode = null;
    if (m === 'adik') {
        const stop = on(f, t(1)), px = stop ? -300 + 300 * ez(two(t(1)) / 60) : -300 + 300 * ez(two(f) / 60);
        body = <g>
            <Sun x={-290} y={-380} f={f} hot={1} />
            <Mall x={220} f={f} />
            <Person x={Math.min(-20, px)} h={230} f={f} walk={!stop} />
            <Sweat x={Math.min(-20, px)} h={230} f={f} />
            <Q x={Math.min(-20, px)} y={-280} f={f} at={t(1)} />
            {A(lab[0], t(0))}
        </g>;
    } else if (m === 'nawawala') {
        const gone = 1 - cl(two(f - t(0)) / 30), stand = on(f, t(2));
        body = <g>
            <Sun x={-320} y={-400} k={0.7 + 0.25 * act(f, t(2), 8)} f={f} hot={act(f, t(2), 8)} />
            <Tree x={-110} k={1.05} leaves={on(f, t(0)) ? gone : 1} f={f} />
            <Bench x={-60} k={0.95} />
            {stand ? <g><Person x={110} h={230} f={f} /><Sweat x={110} h={230} f={f} /></g>
                : <g transform="translate(-60 -60)"><Person x={0} h={170} f={f} /></g>}
            <Mall x={300} k={0.55} f={f} />
            {A(lab[0], t(1))}
            {on(f, t(1) + 8) && <line x1={-240} y1={RA + 2} x2={-240 + 480 * act(f, t(1) + 8, 6)} y2={RA - 2} stroke={INK} strokeWidth={4} />}
        </g>;
    } else if (m === 'nine') {
        const n = on(f, t(0)) ? Math.min(9, Math.floor(two(f - t(0)) / 2) + 1) : 0;
        body = <g>
            <Sun x={-320} y={-400} k={0.6} f={f} />
            <Plot x={20} green={n} show={n} tufts={act(f, t(1), 8)} f={f} />
            {on(f, t(1)) && <Tree x={-250} k={0.55 * (0.6 + 0.4 * act(f, t(1), 8))} f={f} />}
            <Person x={40} y={-70} h={220} f={f} />
            <PenLoop cx={40} cy={-190} rx={80} ry={150} f={f} at={t(2)} />
            {A(lab[0], t(0), MATCHA)}{B(lab[1], t(2))}
        </g>;
    } else if (m === 'five') {
        const sky = act(f, t(0), 10), lost = on(f, t(1)) ? Math.min(4, Math.floor(two(f - t(1)) / 4) + 1) : 0;
        body = <g>
            <g transform={`translate(0 ${200 * (1 - sky)})`} opacity={on(f, t(0)) ? 1 : 0}>
                {[[-330, 300], [-220, 380], [-100, 260], [210, 340], [330, 400]].map(([bx, bh]) => <g key={bx}>
                    <rect x={bx - 50} y={-bh} width={100} height={bh} fill={INK} />
                    {Array.from({ length: Math.floor(bh / 60) }, (_, i) => <rect key={i} x={bx - 26} y={-bh + 24 + i * 60} width={52} height={26} fill={WHITE} />)}</g>)}
            </g>
            <Plot x={20} green={9 - lost} f={f} tufts={1} order={[0, 2, 4, 6, 8, 1, 3, 5, 7]} />
            <Person x={40} y={-70} h={220} f={f} />
            <PenLoop cx={30} cy={-90} rx={260} ry={110} f={f} at={t(2)} />
            {A(lab[0], t(0), INK)}{B(lab[1], t(1), STRAW)}
        </g>;
    } else if (m === 'locked') {
        body = <g>
            <Plot x={-60} green={5} f={f} tufts={1} order={[0, 2, 4, 6, 8, 1, 3, 5, 7]} />
            <Flag x={-20} p={act(f, t(2), 6)} f={f} />
            <Fence x={-70} w={600} p={act(f, t(0), 6)} />
            <Person x={330} h={230} f={f} walk={!on(f, t(0))} />
            {on(f, t(0)) && <Sweat x={330} h={230} f={f} />}
            {A(lab[0], t(1))}{B(lab[1], t(2), MATCHA)}
        </g>;
    } else if (m === 'upuan') {
        body = <g>
            <Interior />
            <Shop x={-240} /><Shop x={240} />
            <Bench x={0} k={1.25} mall />
            <g transform="translate(-30 -100)"><Person x={0} h={180} f={f} /></g>
            <PenLoop cx={0} cy={-120} rx={200} ry={110} f={f} at={on(f, t(1)) ? 99999 : t(0)} />
            <StampMark x={0} y={-300} text="PRIVATE PROPERTY" f={f} at={t(1)} size={46} r={-6} />
        </g>;
    } else if (m === 'gastos') {
        const pay = cl(two(f - t(5)) / 16);
        body = <g>
            <Interior />
            {/* aircon on the wall */}
            <g transform="translate(-270 -400)">
                <Shape d={box(-90, -40, 180, 80, 8)} fill={WHITE} plate={STRAW} />
                {[-60, -20, 20, 60].map((vx) => <line key={vx} x1={vx} y1={10} x2={vx} y2={30} stroke={INK} strokeWidth={DW} />)}
                {[0, 1].map((i) => <path key={i} d={`M${-50 + i * 60} ${60 + (idle(f + i, 4) ? 6 : 0)} q14 14 0 28 q-14 14 0 28`} fill="none" stroke={INK} strokeWidth={DW} />)}
                <Tick x={110} y={0} f={f} at={t(0)} />
            </g>
            {/* CR door */}
            <g transform="translate(-30 -90)">
                <Shape d={box(-60, -230, 120, 230, 6)} fill={MATCHA} />
                <rect x={-44} y={-210} width={88} height={56} fill={WHITE} stroke={INK} strokeWidth={DW} />
                <text x={0} y={-166} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={INK}>CR</text>
                <Tick x={60} y={-250} f={f} at={t(1)} />
            </g>
            {/* misa: the altar with its cross */}
            <g transform="translate(190 -90)">
                <Shape d={box(-90, -110, 180, 110, 6)} fill={WHITE} plate={STRAW} />
                <rect x={-10} y={-260} width={20} height={130} fill={INK} /><rect x={-48} y={-226} width={96} height={20} fill={INK} />
                <text x={0} y={-40} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={42} fill={STRAW}>MISA</text>
                <Tick x={90} y={-250} f={f} at={t(2)} />
            </g>
            {on(f, t(3)) && <g transform={`translate(${60 * (1 - act(f, t(3), 8)) + (on(f, t(3) + 12) ? 24 * idle(f - t(3), 14) : 0)} 0)`}><Guard x={340} h={230} f={f} /></g>}
            <Person x={-330} h={230} f={f} />
            <Tag x={-200} y={-70} f={f} at={t(4)} r={-8} />
            <Tag x={80} y={-70} f={f} at={t(4) + 6} r={6} />
            {on(f, t(5)) && [0, 1, 2].map((i) => <Coin key={i} x={-300 + 120 * pay + i * 30} y={-190 - 80 * Math.sin(Math.PI * pay) + i * 16} />)}
            {B(lab[1], t(5), STRAW)}
        </g>;
    } else if (m === 'forsale') {
        const rise = cl(two(f - t(2)) / 24);
        body = <g>
            <rect x={-410} y={-40} width={820} height={40} fill={MATCHA} stroke={INK} strokeWidth={DW} />
            {[-360, -200, -40, 120, 280].map((gx) => <path key={gx} d={`M${gx} -40 l10 -24 l10 24 M${gx + 40} -40 l8 -18 l8 18`} fill="none" stroke={INK} strokeWidth={DW} />)}
            {on(f, t(3)) && <g transform="translate(150 -40)"><Tree x={0} k={0.9} f={f} ghost /></g>}
            <Tower x={150} p={on(f, t(2)) ? rise : 0} f={f} />
            <Sign x={-250} f={f} at={t(0)} text="FOR SALE" />
            {on(f, t(2)) && <g transform={`translate(${-20 + 40 * (1 - act(f, t(2), 8))} 0)`}><Official x={0} h={250} f={f} /></g>}
            <g transform={`translate(${idle(f, 6) ? 4 : -4} 0)`}><Person x={-360} h={170} f={f} /></g>
            {A(lab[0], t(1), MATCHA)}{B(lab[1], t(3), MATCHA)}
        </g>;
    } else if (m === 'fountain') {
        const off = on(f, t(1)), hot = act(f, t(3), 8);
        body = <g>
            <rect x={-410} y={-420} width={820} height={420} fill={WHITE} stroke={INK} strokeWidth={SW} />
            {[-340, 340].map((wx) => <rect key={wx} x={wx - 40} y={-300} width={80} height={100} fill={INK} />)}
            {on(f, t(0)) && <g transform={`scale(${1.1 - 0.1 * act(f, t(0), 6)})`}><rect x={60} y={-400} width={300} height={64} fill={MATCHA} stroke={INK} strokeWidth={DW} />
                <text x={210} y={-352} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} letterSpacing={4} fill={WHITE}>PAARALAN</text></g>}
            <Sun x={340} y={-490} k={0.45 + 0.15 * hot} f={f} hot={hot} />
            <Fountain x={-60} k={1.1} f={f} run={!off} off={act(f, t(1), 6)} />
            {[150, 260, 360].map((kx, i) => <g key={kx}><Person x={kx} h={150 + i * 6} f={f} />{hot > 0.5 && <Sweat x={kx} h={150 + i * 6} f={f} />}</g>)}
            {A(lab[0], t(2))}
        </g>;
    } else if (m === 'bottled') {
        const sell = cl(two(f - t(1)) / 20);
        body = <g>
            <Fountain x={-300} k={0.85} f={f} run={false} off={1} />
            <g transform="translate(130 0)">
                <Shape d={box(-170, -150, 340, 26, 6)} fill={WHITE} plate={STRAW} />
                <rect x={-150} y={-124} width={14} height={124} fill={INK} /><rect x={136} y={-124} width={14} height={124} fill={INK} />
                {[-110, -50, 10, 70, 130].map((bx, i) => (on(f, t(1)) && i < 2 && sell > 0.5 ? null : <Bottle key={bx} x={bx} y={-150} k={0.6} />))}
                <Official x={0} h={250} f={f} lean={on(f, t(0)) ? -4 : 0} />
                <Bubble x={-150} y={-340} f={f} at={t(0)} />
            </g>
            {[-120, 360].map((kx, i) => <g key={kx}><Person x={kx} h={150} f={f} />
                {on(f, t(1)) && sell > 0.5 && <Bottle x={kx + 30} y={-80} k={0.5} r={10} />}
                {on(f, t(1)) && sell < 1 && <Coin x={kx + (130 - kx) * sell} y={-120 - 60 * Math.sin(Math.PI * sell) - i * 10} />}</g>)}
            {A(lab[0], t(1))}{B(lab[1], t(2))}
        </g>;
    } else if (m === 'ask') {
        body = <g>
            <Sun x={-60} y={-400} k={0.6} f={f} hot={1} />
            <Tree x={-300} leaves={0} f={f} />
            <Bench x={-210} k={0.8} />
            <Mall x={250} k={0.85} f={f} />
            <Person x={-10} h={220} f={f} />
            <Sweat x={-10} h={220} f={f} />
            <Q x={-10} y={-270} f={f} at={t(1)} />
            {A(lab[0], t(0), INK)}
        </g>;
    } else if (m === 'final') {
        const grow = act(f, t(1), 10), hot = act(f, t(2), 8);
        body = <g>
            <Sun x={-10} y={-400} k={0.5 + 0.2 * hot} f={f} hot={hot} />
            {!on(f, t(1)) && [-330, -200, -70].map((tx, i) => on(f, t(0) + i * 24) ? <g key={tx}><Tree x={tx} k={0.6} f={f} ghost /></g> : null)}
            {on(f, t(1)) && <Tree x={-250} k={0.6 + 0.4 * grow} f={f} />}
            {on(f, t(1)) && <Bench x={-230} k={0.8} />}
            {on(f, t(1)) && <g transform="translate(-230 -50)"><Person x={0} h={150} f={f} /></g>}
            <Mall x={250} k={0.85} f={f} />
            {!on(f, t(1)) && <g><Person x={60} h={220} f={f} /><Sweat x={60} h={220} f={f} /></g>}
            {on(f, t(3)) && <g transform={`scale(${1.1 - 0.1 * act(f, t(3), 6)})`}><Cup x={60} y={0} k={0.8} f={f} /></g>}
            {A(lab[0], t(0))}{B(lab[1], t(3), STRAW)}
        </g>;
    }
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const parkeScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'parke' ? <Parke key={key} it={it} f={f} /> : undefined;
