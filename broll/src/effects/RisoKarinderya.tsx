// Before 2028 Ep. 26 (2026-12-02): "₱0 ang binabayaran ng gobyerno sa 20% senior discount".
// Motif = THE KARINDERYA COUNTER AND ITS KAHA: the eatery's counter with its pots and the cash register. The 20% the
// politician promised comes out of this drawer; the government's hand at the counter is empty. Built from the RisoKit kit.
// Scene coordinates: ground line y = 0, x -410..410, up = negative y. Label rows: A at y -600, B at y -510;
// drawings stay below y -470. Purple = the one politician the line is about (emphasis only).
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, PenLoop, box, act, on, idle, two, cl, ez,
    INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const PURPLE = '#6b3fa0';
const RA = -600, RB = -510;
const TOP = -180;   // the counter top

// a caldero of ulam on the counter: ink pot, white rim, lid, steam on the idle loop
const Pot: React.FC<{ x: number; f: number; fill?: string; k?: number }> = ({ x, f, fill = INK, k = 1 }) => (
    <g transform={`translate(${x} ${TOP}) scale(${k})`}>
        {[-26, 0, 26].map((sx, i) => <path key={sx} d={`M${sx} -112 q${idle(f + i * 3, 6) ? 10 : -10} -18 0 -38`} fill="none" stroke={INK} strokeWidth={DW} />)}
        <Shape d={box(-62, -84, 124, 84, 12)} fill={fill} />
        <rect x={-72} y={-92} width={144} height={16} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
        <rect x={-14} y={-104} width={28} height={12} rx={4} fill={INK} />
    </g>
);
// the karinderya counter: white glass display with three trays, a matcha foot band, the top board
const Counter: React.FC = () => (
    <g>
        <Shape d={box(-400, TOP, 800, -TOP, 8)} fill={WHITE} plate={STRAW} />
        <rect x={-400} y={-44} width={800} height={44} fill={MATCHA} stroke={INK} strokeWidth={DW} />
        {[-260, 0, 260].map((tx) => <g key={tx}>
            <rect x={tx - 110} y={TOP + 34} width={220} height={86} rx={8} fill="none" stroke={INK} strokeWidth={DW} />
            <ellipse cx={tx} cy={TOP + 92} rx={80} ry={18} fill={tx === 0 ? STRAW : MATCHA} stroke={INK} strokeWidth={DW} /></g>)}
        <rect x={326} y={TOP + 12} width={66} height={124} fill="url(#kitht)" />
        <Shape d={box(-412, TOP - 10, 824, 22, 6)} fill={WHITE} sw={DW + 2} />
    </g>
);
// the kaha (cash register) standing on the counter: display (`show`), keypad, drawer that drops open (open 0..1) with bills
const Kaha: React.FC<{ x?: number; show?: string; open?: number; empty?: boolean; f: number }> = ({ x = 270, show = '', open = 0, empty, f }) => (
    <g transform={`translate(${x} ${TOP - 10})`}>
        {open > 0 && <g transform={`translate(0 ${58 * open})`}>
            <rect x={-118} y={-58} width={236} height={50} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
            {!empty && [-80, -30, 20, 70].map((bx, i) => <rect key={bx} x={bx - 18} y={-76 - (i % 2) * 6} width={40} height={26} rx={3} fill={MATCHA} stroke={INK} strokeWidth={3} />)}
        </g>}
        <Shape d={box(-120, -70, 240, 70, 8)} fill={INK} />
        <Shape d={box(-104, -214, 208, 150, 10)} fill={WHITE} plate={STRAW} />
        {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-74 + c * 50} y={-180 + r * 36} width={34} height={24} rx={5}
            fill={r === 2 && c === 2 ? STRAW : WHITE} stroke={INK} strokeWidth={DW} />))}
        <Shape d={box(-92, -270, 184, 58, 8)} fill={INK} />
        <text x={0} y={-226} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={42} fill={show.startsWith('-') ? STRAW : '#9fd39b'}>{show}</text>
        {idle(f, 6) === 1 && !show && <rect x={-60} y={-250} width={20} height={6} fill="#9fd39b" />}
    </g>
);
// the owner behind the counter: ink person with a white apron bib, only the shoulders and head show over the counter
const Owner: React.FC<{ x?: number; f: number; lean?: number }> = ({ x = 30, f, lean = 0 }) => (
    <g transform={`translate(${x} ${TOP + 150 + (idle(f, 5) ? -3 : 0)}) rotate(${lean})`}>
        <Person x={0} h={330} />
        <rect x={-24} y={-200} width={48} height={60} rx={8} fill={WHITE} stroke={INK} strokeWidth={DW} />
        <rect x={-36} y={-326} width={72} height={14} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
    </g>
);
// a senior citizen at the front: ink person with white hair, a cane, the SENIOR ID held up (id 0..1)
const Senior: React.FC<{ x: number; f: number; id?: number }> = ({ x, f, id = 0 }) => (
    <g transform={`translate(${x} 0)`}>
        <Person x={0} h={240} lean={4} f={f} />
        <path d="M-30 -258 q30 -26 60 0" fill={WHITE} stroke={INK} strokeWidth={DW} />
        <line x1={40} y1={-120} x2={52} y2={0} stroke={INK} strokeWidth={10} />
        <path d="M40 -120 q0 -18 -16 -18" fill="none" stroke={INK} strokeWidth={10} />
        {id > 0 && <g transform={`translate(-70 ${-190 - 20 * id}) scale(${0.6 + 0.4 * id}) rotate(-8)`}>
            <Shape d={box(-70, -46, 140, 92, 8)} fill={WHITE} plate={MATCHA} />
            <rect x={-60} y={-36} width={40} height={50} rx={4} fill={INK} />
            <text x={20} y={-2} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={26} fill={MATCHA}>SENIOR</text>
            <line x1={-6} y1={22} x2={58} y2={22} stroke={INK} strokeWidth={DW} />
        </g>}
    </g>
);
// the politician (the one purple figure); arm: 'down' | 'mega' (megaphone up) | 'stamp' | 'hand' (empty palm out)
const Politico: React.FC<{ x: number; f: number; h?: number; arm?: string; walk?: boolean; flip?: boolean; lean?: number }> = ({ x, f, h = 290, arm = 'down', walk, flip, lean = 0 }) => {
    const k = h / 200, st = walk ? idle(f, 4) : 0, b = idle(f, 5) ? -3 : 0;
    return (
        <g transform={`translate(${x} ${b}) scale(${flip ? -k : k} ${k}) rotate(${lean})`}>
            <rect x={-20} y={-78} width={16} height={78} fill={INK} transform={`rotate(${walk ? (st ? 12 : -12) : 0} -12 -78)`} />
            <rect x={4} y={-78} width={16} height={78} fill={INK} transform={`rotate(${walk ? (st ? -12 : 12) : 0} 12 -78)`} />
            <rect x={-30} y={-164} width={60} height={96} rx={18} fill={PURPLE} stroke={INK} strokeWidth={DW} />
            <path d="M-8 -164 L0 -120 L8 -164 Z" fill={WHITE} stroke={INK} strokeWidth={2} />
            <circle cx={0} cy={-184} r={22} fill={PURPLE} stroke={INK} strokeWidth={DW} />
            {arm === 'mega' && <g transform="translate(26 -150) rotate(-32)">
                <rect x={0} y={-8} width={34} height={16} fill={PURPLE} stroke={INK} strokeWidth={3} />
                <path d="M30 -12 L86 -36 L86 36 L30 12 Z" fill={WHITE} stroke={INK} strokeWidth={DW} />
                <path d="M86 -36 L86 36" stroke={STRAW} strokeWidth={8} /></g>}
            {arm === 'hand' && <g transform="translate(26 -140)">
                <rect x={0} y={-9} width={60} height={18} rx={8} fill={PURPLE} stroke={INK} strokeWidth={3} />
                <path d="M58 -14 q30 -10 34 12 q-4 22 -34 14 Z" fill={WHITE} stroke={INK} strokeWidth={3} /></g>}
            {arm === 'stamp' && <g transform="translate(30 -120)">
                <rect x={0} y={-8} width={40} height={16} fill={PURPLE} stroke={INK} strokeWidth={3} /></g>}
        </g>
    );
};
// a speech bubble (Arial Bold caps); tail points down-left to the speaker
const Bubble: React.FC<{ x: number; y: number; text: string; f: number; at: number; size?: number; fill?: string; tail?: number }> = ({ x, y, text, f, at, size = 60, fill = WHITE, tail = -1 }) => {
    if (!on(f, at)) return null;
    const w = text.length * size * 0.66 + size * 1.2, h = size * 1.7, k = 1.12 - 0.12 * act(f, at, 6);
    return (
        <g transform={`translate(${x} ${y + (idle(f, 4) ? -3 : 0)}) scale(${k})`}>
            <path d={`M${-w / 2 + 50} ${h / 2 - 4} L${-w / 2 + 50 + tail * -10} ${h / 2 + 46} L${-w / 2 + 100} ${h / 2 - 4} Z`} fill={fill} stroke={INK} strokeWidth={DW} />
            <Shape d={box(-w / 2, -h / 2, w, h, 26)} fill={fill} plate={STRAW} />
            <rect x={-w / 2 + 40} y={h / 2 - 10} width={70} height={12} fill={fill} />
            <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={size} fill={fill === STRAW ? WHITE : STRAW}>{text}</text>
        </g>
    );
};
// a rubber-stamp mark: lands big and settles
const StampMark: React.FC<{ x: number; y: number; text: string; f: number; at: number; r?: number; size?: number; fill?: string }> = ({ x, y, text, f, at, r = -8, size = 52, fill = STRAW }) => {
    if (!on(f, at)) return null;
    const k = 1.5 - 0.5 * act(f, at, 6), w = text.length * size * 0.74 + size;
    return (
        <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
            <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.6} fill={WHITE} stroke={fill} strokeWidth={8} />
            <text x={0} y={size * 0.38} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={size} letterSpacing={2} fill={fill}>{text}</text>
        </g>
    );
};
// the bill / receipt standing on the counter, printing up (p 0..1); `cut` 0..1 = the -20% line strikes in
const Bill: React.FC<{ x: number; y?: number; k?: number; p?: number; cut?: number; r?: number; head?: string }> = ({ x, y = TOP - 10, k = 1, p = 1, cut = 0, r = 0, head = 'BILL' }) => {
    if (p <= 0) return null; const h = 300 * p;
    return (
        <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
            <path d={`M-90 0 V${-h} l18 -12 l18 12 l18 -12 l18 12 l18 -12 l18 12 l18 -12 l18 12 l18 -12 l18 12 V0 Z`} fill={WHITE} stroke={INK} strokeWidth={DW} />
            {p > 0.5 && <text x={0} y={-h + 52} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={INK}>{head}</text>}
            {[0, 1, 2].map((i) => (i * 36 + 80 < h - 90 ? <line key={i} x1={-66} y1={-h + 84 + i * 36} x2={i % 2 ? 30 : 64} y2={-h + 84 + i * 36} stroke={INK} strokeWidth={DW} /> : null))}
            {cut > 0 && <g transform={`translate(0 -54) scale(${1.3 - 0.3 * cut})`}>
                <text x={0} y={18} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={56} fill={STRAW}>-20%</text></g>}
        </g>
    );
};
// a coin (₱ or a dashed empty outline = ₱0)
const Coin: React.FC<{ x: number; y: number; k?: number; empty?: boolean }> = ({ x, y, k = 1, empty }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        {empty ? <circle r={44} fill="none" stroke={INK} strokeWidth={DW} strokeDasharray="12 9" />
            : <g><circle r={44} fill={STRAW} stroke={INK} strokeWidth={DW} /><circle r={30} fill="none" stroke={WHITE} strokeWidth={3} /></g>}
        <text y={16} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={empty ? 44 : 48} fill={empty ? INK : WHITE}>{empty ? '₱0' : '₱'}</text>
    </g>
);
// the government's hand reaching in from the left at counter height: purple sleeve, open empty palm, a dashed ₱0 coin
const GovHand: React.FC<{ reach: number; open: number; f: number }> = ({ reach, open, f }) => {
    const tip = -420 + 470 * reach;
    return (
        <g transform={`translate(0 ${-300 + (idle(f, 5) ? -3 : 0)})`}>
            <Shape d={box(-430, -40, tip + 430, 80, 10)} fill={PURPLE} plate={STRAW} />
            <rect x={tip - 34} y={-40} width={22} height={80} fill={WHITE} stroke={INK} strokeWidth={DW} />
            <path d={open > 0.5 ? `M${tip - 12} -34 q70 -30 96 10 q8 30 -30 36 l-66 22 Z` : `M${tip - 12} -34 q46 -8 52 30 q-6 34 -52 38 Z`} fill={WHITE} stroke={INK} strokeWidth={SW} />
            {open > 0.5 && <g transform={`translate(${tip + 40} ${-110 - 10 * (open - 0.5)})`}><Coin x={0} y={0} k={1.3} empty /></g>}
        </g>
    );
};
// the tax form (resibo sa buwis) standing on the ground at the left: header, rows; ded 0..1 = TAX DEDUCTION row written on
const TaxForm: React.FC<{ x: number; slide: number; ded: number }> = ({ x, slide, ded }) => (
    <g transform={`translate(${x - 120 * (1 - slide)} 0) rotate(${-3 * (1 - slide)})`}>
        <Shape d={box(-180, -450, 360, 450, 10)} fill={WHITE} plate={STRAW} />
        <rect x={-180} y={-450} width={360} height={70} fill={INK} />
        <text x={0} y={-400} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={42} fill={WHITE}>BUWIS</text>
        <text x={-150} y={-320} fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={STRAW}>DISCOUNT</text>
        <line x1={-150} y1={-300} x2={150} y2={-300} stroke={INK} strokeWidth={DW} />
        {[-240, -180].map((ly) => <line key={ly} x1={-150} y1={ly} x2={ly === -240 ? 130 : 60} y2={ly} stroke={INK} strokeWidth={DW} />)}
        {ded > 0 && <g>
            <rect x={-160} y={-152} width={320 * ded} height={64} fill={MATCHA} stroke={INK} strokeWidth={DW} />
            {ded > 0.6 && <text x={-146} y={-106} fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>DEDUCTION</text>}
        </g>}
        <line x1={-150} y1={-50} x2={150} y2={-50} stroke={INK} strokeWidth={DW} />
    </g>
);
// a stack of coins (n coins) with a tag under it
const Stack: React.FC<{ x: number; n: number; tag?: string; fill?: string }> = ({ x, n, tag, fill = STRAW }) => (
    <g transform={`translate(${x} 0)`}>
        {Array.from({ length: n }, (_, i) => <g key={i}>
            <ellipse cx={0} cy={-20 - i * 26 + 10} rx={70} ry={20} fill={INK} />
            <ellipse cx={0} cy={-20 - i * 26} rx={70} ry={20} fill={fill} stroke={INK} strokeWidth={DW} /></g>)}
        {tag && <g transform={`translate(0 ${-20 - n * 26 - 50})`}>
            <rect x={-tag.length * 14 - 20} y={-30} width={tag.length * 28 + 40} height={56} fill={WHITE} stroke={INK} strokeWidth={DW} />
            <text y={14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={INK}>{tag}</text></g>}
    </g>
);
// a big strawberry X drawn over something (k 0..1)
const XMark: React.FC<{ x: number; y: number; r: number; k: number }> = ({ x, y, r, k }) => k <= 0 ? null : (
    <g stroke={STRAW} strokeWidth={16} strokeLinecap="round">
        <line x1={x - r} y1={y - r} x2={x - r + 2 * r * Math.min(1, k * 2)} y2={y - r + 2 * r * Math.min(1, k * 2)} />
        {k > 0.5 && <line x1={x + r} y1={y - r} x2={x + r - 2 * r * (k - 0.5) * 2} y2={y - r + 2 * r * (k - 0.5) * 2} />}
    </g>
);
// the money sack (the discount the owner carries)
const Sack: React.FC<{ x: number; y: number; k?: number; text?: string }> = ({ x, y, k = 1, text }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d="M-110 0 Q-150 -100 -72 -160 L-46 -190 Q0 -212 46 -190 L72 -160 Q150 -100 110 0 Z" fill={STRAW} plate={INK} />
        <path d="M-46 -178 Q0 -158 46 -178" fill="none" stroke={INK} strokeWidth={DW} />
        <text x={0} y={-58} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={text ? 40 : 76} fill={WHITE}>{text || '₱'}</text>
    </g>
);
// the menu board above the counter (chalk on ink); promo 0..1 = the PROMO banner slapped across, month = the month strip
const MenuBoard: React.FC<{ x: number; promo: number; month?: string }> = ({ x, promo, month }) => (
    <g transform={`translate(${x} 0)`}>
        <Shape d={box(-230, -460, 460, 230, 10)} fill={INK} plate={STRAW} />
        <text x={0} y={-410} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={48} fill={WHITE}>MENU</text>
        {['ADOBO', 'SINIGANG', 'GULAY'].map((d, i) => <text key={d} x={-190} y={-354 + i * 46} fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>{d}</text>)}
        {month && <g><rect x={70} y={-372} width={140} height={60} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
            <text x={140} y={-328} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={STRAW}>{month}</text></g>}
        {promo > 0 && <g transform={`translate(20 -320) rotate(-9) scale(${1.25 - 0.25 * promo})`}>
            <rect x={-232} y={-46} width={464} height={92} fill={INK} transform="translate(9 8)" />
            <rect x={-232} y={-46} width={464} height={92} fill={STRAW} stroke={INK} strokeWidth={DW} />
            <text x={0} y={22} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={64} letterSpacing={4} fill={WHITE}>PROMO</text></g>}
    </g>
);
// a hanging price tag (rect with a string hole)
const Tag: React.FC<{ x: number; y: number; text: string; fill: string; r?: number; strike?: number }> = ({ x, y, text, fill, r = 0, strike = 0 }) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
        <Shape d={`M-90 -40 H60 L96 0 L60 40 H-90 Z`} fill={fill} plate={fill === STRAW ? INK : STRAW} />
        <circle cx={62} cy={0} r={8} fill={WHITE} stroke={INK} strokeWidth={3} />
        <text x={-16} y={14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={text.length > 3 ? 36 : 42} fill={WHITE}>{text}</text>
        {strike > 0 && <line x1={-84} y1={0} x2={-84 + 140 * strike} y2={0} stroke={INK} strokeWidth={6} strokeLinecap="round" />}
    </g>
);
// a law page (RA 9994): white sheet, ink header, PASADO stamp slot
const LawPage: React.FC<{ x: number; y: number; k?: number; r?: number }> = ({ x, y, k = 1, r = 0 }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d={box(-130, -170, 260, 170, 8)} fill={WHITE} plate={MATCHA} />
        <text x={0} y={-118} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={46} fill={INK}>RA 9994</text>
        <text x={0} y={-66} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={MATCHA}>20% OFF</text>
        <line x1={-100} y1={-34} x2={100} y2={-34} stroke={INK} strokeWidth={DW} />
    </g>
);
// drop from above onto y1 over `dur` frames starting at `at`
const drop = (f: number, at: number, y1: number, h = 160, dur = 8) => y1 - h * (1 - Math.min(1, Math.pow(cl(two(f - at) / dur), 2)));

// THE SCENE (it.color = mode, steps = frames from the clip start)
//  galit    the counter, kaha, owner; a senior walks in from frame 0 · [0] label A · [1] an angry bubble at the owner · [2] the drawer drops open, empty + label B
//  madamot  the counter, owner, kaha · [0] MADAMOT stamp on the owner · [1] the politician cuts in · [2] megaphone + "20% DISCOUNT!" + label A
//           · [3] his empty hand: ₱0 + label B
//  bawas    the counter, kaha, a senior at the front · [0] label A RA 9994 · [1] the bill prints · [2] -20% strikes in · [3] the SENIOR ID up
//           · [4] the drawer opens, bills fly out + label B
//  walang   the kaha with its drawer open, owner's hand out · [0] the government's hand reaches in · [1] it opens empty, ₱0 + label A · [2] label B
//  buwis    the tax form slides in from frame 0 · [0] TAX DEDUCTION row writes on + label A · [1] one small coin comes back
//           · [2] the REFUND coin stack · [3] struck out + label B
//  pasan    the owner in front of the counter · [0] label A · [1] the DISCOUNT sack drops on his back · [2] he bends under it · [3] label B
//  promo    (n: 1 = under the RA 9994 page: no tags, no SEC. 4) the menu board over the counter · [0] the 20% and PROMO tags + label A · [1] struck out, SEC. 4 · [2] the months flip
//           · [3] PROMO slapped on the board + label B · [4] pen loop round the board
//  sigaw    the karinderya · [0] the politician cuts in · [1] megaphone up · [2] "20% OFF!" + label A · [3] he runs out
//           · [4] the bill drops on the counter · [5] label B
//  final    the counter, owner; the politician walks in from frame 0 · [0] RA 9994 page stamped PASADO + label A · [1] the bill slides to him
//           · [2] his empty hand ₱0 + label B · [3] the kaha reads ₱0?
export const Karinderya: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'galit';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW) => txt ? <Label x={0} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK) => txt ? <Label x={0} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const pots = (xs: number[]) => xs.map((px, i) => <Pot key={px} x={px} f={f} fill={i === 1 ? STRAW : INK} />);
    let body: React.ReactNode = null;
    if (m === 'galit') {
        const walk = cl(two(f) / 30);
        body = <g>
            <Owner x={110} f={f} lean={on(f, t(1)) ? -5 : 0} />
            <Counter />
            {pots([-110, 30])}
            <Kaha show="" open={act(f, t(2), 8)} empty f={f} />
            {on(f, t(2)) && <Coin x={270 + 60 * act(f, t(2) + 4, 12)} y={drop(f, t(2) + 4, -40, 90, 12)} k={0.7} />}
            <Senior x={-420 + 130 * walk} f={f} />
            <Bubble x={-60} y={-400} text="#@!?" f={f} at={t(1)} size={64} />
            {A(lab[0], t(0), MATCHA)}{B(lab[1], t(2), STRAW)}
        </g>;
    } else if (m === 'madamot') {
        body = <g>
            <Owner x={30} f={f} lean={on(f, t(0)) ? -4 : 0} />
            <Counter />
            {pots([-290, -140])}
            <Kaha show="-20%" f={f} />
            <StampMark x={10} y={-340} text="MADAMOT" f={f} at={t(0)} size={44} r={-8} />
            {on(f, t(1)) && <Politico x={-270} f={f} arm={on(f, t(3)) ? 'hand' : on(f, t(2)) ? 'mega' : 'down'} />}
            {on(f, t(3)) && <Coin x={-215} y={-400} k={1.0} empty />}
            {A(lab[0], t(2))}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'bawas') {
        const flyOut = act(f, t(4), 14);
        body = <g>
            <Owner x={40} f={f} />
            <Counter />
            <Pot x={-300} f={f} />
            <Kaha show={on(f, t(2)) ? '-20%' : ''} open={act(f, t(4), 8)} f={f} />
            {on(f, t(4)) && [0, 1, 2].map((i) => <rect key={i} x={240 - 40 + i * 30 - 260 * flyOut * (0.6 + 0.2 * i)} y={TOP - 60 - 200 * Math.sin(Math.PI * flyOut * 0.8) - i * 20}
                width={56} height={34} rx={4} fill={MATCHA} stroke={INK} strokeWidth={3} transform={`rotate(${-20 + i * 15} ${240 + i * 30} ${TOP - 60})`} />)}
            <Bill x={-80} p={on(f, t(1)) ? act(f, t(1), 14) : 0} cut={act(f, t(2), 6)} />
            <Senior x={-280} f={f} id={act(f, t(3), 6)} />
            {A(lab[0], t(0), MATCHA)}{B(lab[1], t(4), STRAW)}
        </g>;
    } else if (m === 'walang') {
        body = <g>
            <Owner x={10} f={f} />
            <Counter />
            <Pot x={-260} f={f} fill={STRAW} />
            <Kaha show="₱0" open={1} empty f={f} />
            {on(f, t(0)) && <GovHand reach={act(f, t(0), 10)} open={act(f, t(1), 6)} f={f} />}
            {A(lab[0], t(1), PURPLE)}{B(lab[1], t(2), STRAW)}
        </g>;
    } else if (m === 'buwis') {
        const back = act(f, t(1), 14), strike = act(f, t(3), 8);
        body = <g>
            <TaxForm x={-200} slide={act(f, 0, 12)} ded={act(f, t(0), 10)} />
            {on(f, t(1)) && <Coin x={-200 + 260 * back} y={-150 * (1 - back) - 40 - 90 * Math.sin(Math.PI * back)} k={0.6} />}
            {on(f, t(2)) && <g transform={`translate(240 ${-120 * (1 - act(f, t(2), 8))})`}><Stack x={0} n={9} tag="REFUND" /></g>}
            <XMark x={240} y={-200} r={150} k={strike} />
            {A(lab[0], t(0), MATCHA)}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'pasan') {
        const sack = act(f, t(1), 8), bend = act(f, t(2), 8);
        body = <g>
            <g transform="translate(0 0) scale(1)"><Counter /></g>
            {pots([60])}
            <Kaha show="-20%" f={f} />
            <g transform={`translate(-80 0)`}>
                <g transform={`rotate(${14 * bend} 0 0)`}>
                    {on(f, t(1)) && <Sack x={-150} y={drop(f, t(1), -150, 180)} k={0.8 + 0.2 * act(f, t(1) + 12, 10)} text="DISCOUNT" />}
                    <Person x={0} h={300} f={f} />
                    <rect x={-30} y={-210} width={60} height={70} rx={8} fill={WHITE} stroke={INK} strokeWidth={DW} />
                </g>
            </g>
            {A(lab[0], t(0))}{B(lab[1], t(3), STRAW)}
            {void sack}
        </g>;
    } else if (m === 'promo') {
        const months = ['ENE', 'PEB', 'MAR', 'ABR', 'MAY', 'HUN', 'HUL', 'AGO', 'SET', 'OKT', 'NOB', 'DIS'];
        const mi = on(f, t(2)) ? Math.min(11, Math.floor(two(f - t(2)) / 2)) : 0;
        body = <g>
            <Counter />
            <MenuBoard x={-150} promo={act(f, t(3), 6)} month={months[mi]} />
            {it.n !== 1 && on(f, t(0)) && <g transform={`translate(0 ${-80 * (1 - act(f, t(0), 8))})`}>
                <Tag x={250} y={-400} text="20%" fill={MATCHA} r={-6} strike={act(f, t(1), 6)} />
                <Tag x={250} y={-300} text="PROMO" fill={STRAW} r={5} strike={act(f, t(1) + 4, 6)} /></g>}
            {it.n !== 1 && on(f, t(1)) && <g transform="translate(250 -216)"><rect x={-90} y={-30} width={180} height={56} fill={WHITE} stroke={INK} strokeWidth={DW} />
                <text y={14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={STRAW}>SEC. 4</text></g>}
            <PenLoop cx={-150} cy={-345} rx={270} ry={140} f={f} at={t(4)} />
            {A(lab[0], t(0), MATCHA)}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'sigaw') {
        const run = act(f, t(3), 20);
        body = <g>
            <Owner x={110} f={f} lean={on(f, t(4)) ? -6 : 0} />
            <Counter />
            {pots([-300, -110])}
            <Kaha show={on(f, t(2)) ? '-20%' : ''} f={f} />
            {on(f, t(0)) && run < 1 && <Politico x={-250 + 700 * run} f={f} arm={on(f, t(3)) ? 'down' : on(f, t(1)) ? 'mega' : 'down'} walk={on(f, t(3))} lean={on(f, t(3)) ? 10 : 0} />}
            {!on(f, t(3)) && <Bubble x={-40} y={-410} text="20% OFF!" f={f} at={t(2)} size={62} fill={STRAW} />}
            {on(f, t(4)) && <Bill x={-120} y={drop(f, t(4), TOP - 10, 220)} k={0.85} head="BAYARIN" r={-4} />}
            {A(lab[0], t(2))}{B(lab[1], t(5), STRAW)}
        </g>;
    } else if (m === 'final') {
        const walk = cl(two(f) / 30), slide = act(f, t(1), 14);
        body = <g>
            <Owner x={120} f={f} />
            <Counter />
            <Pot x={-60} f={f} fill={STRAW} />
            <Kaha show={on(f, t(3)) ? '₱0?' : '₱0'} f={f} />
            <Politico x={-420 + 130 * walk} f={f} walk={walk < 1} arm={on(f, t(2)) ? 'hand' : on(f, t(0)) ? 'stamp' : 'down'} />
            {on(f, t(0)) && !on(f, t(1)) && <g><LawPage x={-20} y={drop(f, t(0), TOP - 10, 120)} k={0.95} r={-3} />
                <StampMark x={-20} y={TOP - 120} text="PASADO" f={f} at={t(0) + 8} size={42} fill={MATCHA} r={-10} /></g>}
            {on(f, t(1)) && <Bill x={120 - 90 * slide} y={TOP - 10} k={0.6} head="BAYARIN" r={-3} />}
            {on(f, t(2)) && <Coin x={-125} y={-320} k={0.85} empty />}
            {A(lab[0], t(0), MATCHA)}{B(lab[1], t(2), STRAW)}
        </g>;
    }
    void ez; void SW;
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const karinderyaScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'karinderya' ? <Karinderya key={key} it={it} f={f} /> : undefined;
