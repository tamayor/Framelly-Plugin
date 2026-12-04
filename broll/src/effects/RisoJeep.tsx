// Before 2028 Ep. 24 (2026-12-02): "₱2.4 million ang modern jeepney, 10% lang ang sagot ng gobyerno, ₱2M na utang sa driver".
// Motif = THE MODERN JEEPNEY: the boxy white-and-matcha unit that the driver pays for, the bank loan chained to it,
// the commuters' queue and the fare. Built from the RisoKit drawing kit.
// Scene coordinates: ground line y = 0, x -410..410, up = negative y. Label rows: A at y -600, B at y -510;
// drawings stay below y -470. Purple = the one official the line is about (emphasis only: the principal).
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, PenLoop, box, act, on, idle, two, cl, ez,
    INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const PURPLE = '#6b3fa0';
const RA = -600, RB = -510;

// the modern jeepney (side view, facing left). pax = passengers seen in the 5 windows, spin = wheel turn, sign on the roof
const Jeep: React.FC<{ x: number; k?: number; f: number; pax?: number; spin?: number; sign?: string; strike?: number; lugi?: number }> = ({ x, k = 1, f, pax = 0, spin = 0, sign = 'MODERN', strike = 0 }) => {
    const wins = [-150, -62, 26, 114, 202];
    return (
        <g transform={`translate(${x} 0) scale(${k})`}>
            <Shape d={box(-120, -372, 240, 58, 8)} fill={STRAW} />
            <text x={0} y={-330} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>{sign}</text>
            <Shape d={box(-270, -318, 540, 272, 22)} fill={WHITE} plate={STRAW} />
            <rect x={-270} y={-128} width={540} height={42} fill={MATCHA} stroke={INK} strokeWidth={DW} />
            <path d="M-262 -296 L-206 -296 L-206 -170 L-262 -170 Z" fill="url(#kitht)" stroke={INK} strokeWidth={DW} />
            {wins.map((wx, i) => (
                <g key={wx}>
                    <rect x={wx - 38} y={-282} width={76} height={98} rx={8} fill={WHITE} stroke={INK} strokeWidth={DW} />
                    {i < pax && <g><circle cx={wx} cy={-238} r={17} fill={INK} /><rect x={wx - 22} y={-220} width={44} height={36} rx={10} fill={INK} /></g>}
                </g>
            ))}
            <rect x={232} y={-280} width={30} height={190} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
            {[-170, 170].map((wx) => (
                <g key={wx} transform={`translate(${wx} -46) rotate(${spin})`}>
                    <circle r={46} fill={INK} /><circle r={18} fill={WHITE} stroke={INK} strokeWidth={DW} />
                    <line x1={-30} y1={0} x2={30} y2={0} stroke={WHITE} strokeWidth={DW} />
                </g>
            ))}
            {strike > 0 && <g transform={`translate(-40 -196) rotate(-6) scale(${1.25 - 0.25 * strike})`}>
                <rect x={-150} y={-52} width={300} height={104} fill={WHITE} stroke={STRAW} strokeWidth={10} />
                <text x={0} y={22} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={64} letterSpacing={4} fill={STRAW}>STRIKE</text>
            </g>}
            {void f}
        </g>
    );
};
// the price tag hanging off the roof on a string: swings down (p 0..1), one or two lines
const Tag: React.FC<{ x: number; y: number; p: number; l1: string; l2?: string; f: number; size?: number }> = ({ x, y, p, l1, l2, f, size = 64 }) => {
    if (p <= 0) return null;
    const sw = (1 - p) * 40 + (idle(f, 6) ? 2 : -2), w = Math.max(l1.length, (l2 || '').length) * size * 0.6 + 70, h = l2 ? size * 2.4 : size * 1.5;
    return (
        <g transform={`translate(${x} ${y}) rotate(${sw})`}>
            <line x1={0} y1={0} x2={0} y2={70} stroke={INK} strokeWidth={DW} />
            <g transform="translate(0 70)">
                <Shape d={`M-${w / 2} 20 L-${w / 2 - 30} 0 H${w / 2 - 30} L${w / 2} 20 V${h} H-${w / 2} Z`} fill={STRAW} plate={INK} />
                <circle cx={0} cy={18} r={8} fill={WHITE} stroke={INK} strokeWidth={DW} />
                <text x={0} y={20 + size * 1.15} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size} fill={WHITE}>{l1}</text>
                {l2 && <text x={0} y={20 + size * 2.15} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size} fill={WHITE}>{l2}</text>}
            </g>
        </g>
    );
};
// a sheet of paper (bill / loan contract), title text, ruled lines
const Paper: React.FC<{ x: number; y: number; k?: number; r?: number; title?: string; big?: string; w?: number; h?: number }> = ({ x, y, k = 1, r = 0, title, big, w = 220, h = 270 }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d={box(-w / 2, -h, w, h, 8)} fill={WHITE} plate={STRAW} sw={DW + 2} />
        {title && <g><rect x={-w / 2} y={-h} width={w} height={56} fill={INK} />
            <text x={0} y={-h + 42} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>{title}</text></g>}
        {[0, 1, 2].map((i) => <line key={i} x1={-w / 2 + 24} y1={-h + 90 + i * 34} x2={w / 2 - (i % 2 ? 60 : 24)} y2={-h + 90 + i * 34} stroke={INK} strokeWidth={DW} />)}
        {big && <text x={0} y={-30} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={64} fill={STRAW}>{big}</text>}
    </g>
);
// the bank: pediment, columns, ink base
const Bank: React.FC<{ x: number; k?: number }> = ({ x, k = 1 }) => (
    <g transform={`translate(${x} 0) scale(${k})`}>
        <Shape d="M-170 -330 L0 -440 L170 -330 Z" fill={STRAW} plate={INK} />
        <rect x={-160} y={-330} width={320} height={56} fill={INK} />
        <text x={0} y={-288} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} letterSpacing={4} fill={WHITE}>BANKO</text>
        {[-120, -40, 40, 120].map((cx) => <rect key={cx} x={cx - 20} y={-274} width={40} height={244} fill={WHITE} stroke={INK} strokeWidth={DW} />)}
        <Shape d={box(-180, -30, 360, 30, 4)} fill={INK} />
    </g>
);
// a cash bundle and a stack of them (n bundles)
const Bundle: React.FC<{ x: number; y: number; k?: number; fill?: string }> = ({ x, y, k = 1, fill = STRAW }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d={box(-90, -40, 180, 40, 6)} fill={fill} />
        <rect x={-18} y={-40} width={36} height={40} fill={WHITE} stroke={INK} strokeWidth={DW} />
    </g>
);
// a calendar: strawberry header, rings, big text, a page that tears off upward (tear 0..1)
const Cal: React.FC<{ x: number; y: number; k?: number; text: string; sub?: string; tear?: number; w?: number }> = ({ x, y, k = 1, text, sub, tear = 0, w = 260 }) => {
    const page = (dy: number, op: number) => <g transform={`translate(0 ${dy}) rotate(${-30 * (1 - op)})`} opacity={op}>
        <Shape d={box(-w / 2, -300, w, 300, 10)} fill={WHITE} plate={STRAW} />
        <rect x={-w / 2} y={-300} width={w} height={64} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text x={0} y={-130} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={text.length > 4 ? 66 : 90} fill={INK}>{text}</text>
        {sub && <text x={0} y={-50} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={45} fill={STRAW}>{sub}</text>}
    </g>;
    return (
        <g transform={`translate(${x} ${y}) scale(${k})`}>
            {page(0, 1)}
            {tear > 0 && tear < 1 && page(-200 * tear, 1 - tear)}
            {[-70, 0, 70].map((rx) => <rect key={rx} x={rx - 8} y={-322} width={16} height={44} rx={6} fill={INK} />)}
        </g>
    );
};
// a peso coin
const Coin: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <circle r={28} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text y={12} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={34} fill={WHITE}>₱</text>
    </g>
);
// a rubber-stamp mark: lands big and settles
const StampMark: React.FC<{ x: number; y: number; text: string; f: number; at: number; r?: number; size?: number; fill?: string }> = ({ x, y, text, f, at, r = -8, size = 56, fill = STRAW }) => {
    if (!on(f, at)) return null;
    const k = 1.5 - 0.5 * act(f, at, 6), w = text.length * size * 0.74 + size;
    return (
        <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
            <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.6} fill={WHITE} stroke={fill} strokeWidth={8} />
            <text x={0} y={size * 0.38} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={size} letterSpacing={2} fill={fill}>{text}</text>
        </g>
    );
};
// the one purple official (the principal)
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
// a private car (side view)
const Car: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d="M-110 -30 V-60 Q-100 -76 -70 -78 L-40 -112 H40 L74 -78 Q104 -74 110 -54 V-30 Z" fill={WHITE} plate={STRAW} />
        <path d="M-34 -104 H-4 V-80 H-58 Z M8 -104 H34 L58 -80 H8 Z" fill="url(#kitht)" stroke={INK} strokeWidth={DW} />
        {[-62, 62].map((wx) => <circle key={wx} cx={wx} cy={-28} r={24} fill={INK} />)}
    </g>
);
// a money sack (the budget)
const Sack: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d="M-70 0 Q-96 -70 -46 -110 L-30 -130 Q0 -146 30 -130 L46 -110 Q96 -70 70 0 Z" fill={STRAW} plate={INK} />
        <path d="M-30 -122 Q0 -108 30 -122" fill="none" stroke={INK} strokeWidth={DW} />
        <text x={0} y={-30} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={56} fill={WHITE}>₱</text>
    </g>
);
const Q: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 140 }) =>
    on(f, at) ? <text x={x} y={y + (idle(f, 4) ? -4 : 0)} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.15 - 0.15 * act(f, at, 6))} fill={STRAW} stroke={INK} strokeWidth={3}>?</text> : null;
const drop = (f: number, at: number, y1: number, h = 160, dur = 8) => y1 - h * (1 - Math.min(1, Math.pow(cl(two(f - at) / dur), 2)));

// THE SCENE (it.color = mode, steps = frames from the clip start)
//  strike    the jeep parked, driver + commuter beside it from frame 0 · [0] STRIKE placard on the jeep · [1] one big bill drops on both
//            their shoulders (they bend) · [2] label A · [3] label B
//  price     the jeep drives in from frame 0 · [0] label A · [1] the price tag swings down ₱2.4M · [2] "– ₱2.8M" joins it · [3] pen loop + label B
//  subsidy   the ₱2.4M cash stack beside the jeep from frame 0 · [0] a thin ₱160K matcha slab · [1] it grows to ₱280K (still thin) · [2] label B SUBSIDY
//  loan      bank + driver + jeep · [0] the loan paper slides from the bank to the driver · [1] ₱2M on it · [2] a chain from the paper to the jeep + label B
//  hulog     jeep with passengers + the HULOG calendar · [0] a page tears off · [1] coins fly from the jeep to the bank · [2] LUGI stamp
//            · [3] passengers get off until two are left + label B
//  pila      the jeep stop post + 2 people shuffling · [0] the queue grows long · [1] label A · [2] the fare board's arrow climbs · [3] label B
//  aircon    classroom: matcha blackboard · [0] the principal (purple) walks in · [1] the aircon lands on the wall · [2] the HULOG bill
//            tears in two · [3] the teacher takes half · [4] two students take the other half · [5] label B
//  kalsada   the expressway, a car running from frame 0 · [0] budget sacks drop on it + label A · [1] a new lane paints on · [2] more cars run
//  final     the driver, the jeep and the commuters · [0] the driver pops · [1] the commuters · [2] the ₱2.4M tag · [3] the UTANG bill + label B · [4] "?"
export const JeepScene: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'price';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW) => txt ? <Label x={0} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK) => txt ? <Label x={0} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    let body: React.ReactNode = null;
    if (m === 'strike') {
        const load = act(f, t(1), 8), bend = 10 * load;
        body = <g>
            <Jeep x={60} k={0.78} f={f} strike={act(f, t(0), 6)} />
            <Person x={-330} h={230} f={f} lean={-bend + (idle(f, 8) ? 2 : 0)} />
            <Person x={360} h={230} f={f} lean={bend} />
            {on(f, t(1)) && <g transform={`translate(0 ${drop(f, t(1), -258, 200)})`}>
                <Shape d={box(-400, -64, 800, 64, 8)} fill={WHITE} plate={STRAW} sw={DW + 2} />
                <text x={0} y={-14} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={52} fill={STRAW}>₱ BAYARIN</text>
            </g>}
            {A(lab[0], t(2), INK)}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'price') {
        const inn = ez(two(f) / 14), sp = -360 * (1 - inn);
        body = <g>
            <Jeep x={-60 + 560 * (1 - inn)} k={0.95} f={f} spin={sp} />
            <Tag x={-60} y={-372 * 0.95 + 20} p={act(f, t(1), 8)} l1="₱2.4M" l2={on(f, t(2)) ? '– ₱2.8M' : undefined} f={f} />
            <PenLoop cx={-60} cy={-160} rx={300} ry={190} f={f} at={t(3)} />
            {A(lab[0], t(0), INK)}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'subsidy') {
        const n = Math.min(10, Math.floor(two(f) / 2) + 1), g1 = act(f, t(0), 6), g2 = act(f, t(1), 8);
        const sh = on(f, t(1)) ? 18 + 18 * g2 : 18 * g1;
        body = <g>
            <g transform="translate(-320 0)">
                {Array.from({ length: n }, (_, i) => <Bundle key={i} x={0} y={-i * 40} k={0.9} />)}
                {n >= 10 && <text x={0} y={-424} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={64} fill={STRAW}>₱2.4M</text>}
            </g>
            {on(f, t(0)) && <g transform="translate(-90 0)">
                <Shape d={box(-60, -Math.max(8, sh), 120, Math.max(8, sh), 4)} fill={MATCHA} plate={STRAW} sw={DW} />
                <text x={0} y={-Math.max(8, sh) - 24} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={56} fill={MATCHA}>{on(f, t(1)) ? '₱280K' : '₱160K'}</text>
            </g>}
            <Jeep x={212} k={0.66} f={f} />
            {lab[1] ? <Label x={-90} y={-280} text={lab[1]} s={s} size={40} fill={MATCHA} f={f} at={t(2)} /> : null}
        </g>;
    } else if (m === 'loan') {
        const slide = act(f, t(0), 12), chain = act(f, t(2), 10);
        const px = -250 + 210 * slide;
        body = <g>
            <Bank x={-280} k={0.72} />
            <Person x={-20} h={230} f={f} lean={idle(f, 8) ? 2 : 0} />
            <Jeep x={280} k={0.58} f={f} />
            {on(f, t(0)) && <Paper x={px + 50} y={-250} k={0.62} r={-6 + 6 * slide} title="UTANG" big={on(f, t(1)) ? '₱2M' : undefined} />}
            {on(f, t(2)) && <path d={`M60 -300 Q${60 + 60 * chain} ${-120 * chain - 60} ${60 + 70 * chain} -90`} fill="none" stroke={INK} strokeWidth={10} strokeDasharray="22 10" />}
            {A(lab[0], t(1), STRAW)}{B(lab[1], t(2), INK)}
        </g>;
    } else if (m === 'hulog') {
        const left = on(f, t(3)) ? Math.max(2, 5 - Math.floor(two(f - t(3)) / 6)) : 5;
        const fly = (i: number) => cl(two(f - t(1) - i * 4) / 14);
        body = <g>
            <Cal x={-222} y={0} k={0.9} w={400} text="HULOG" sub="BUWAN-BUWAN" tear={on(f, t(0)) ? cl(two(f - t(0)) / 12) : 0} />
            <Jeep x={196} k={0.76} f={f} pax={left} spin={idle(f, 4) ? 10 : 0} />
            {on(f, t(1)) && [0, 1, 2].map((i) => fly(i) > 0 && fly(i) < 1
                ? <Coin key={i} x={110 - 390 * fly(i)} y={-260 - 140 * Math.sin(Math.PI * fly(i))} k={1} /> : null)}
            <StampMark x={196} y={-380} text="LUGI" f={f} at={t(2)} size={64} />
            {B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'pila') {
        const grow = on(f, t(0)) ? Math.min(8, 2 + Math.floor(two(f - t(0)) / 4)) : 2;
        const up = act(f, t(2), 10);
        body = <g>
            <g transform="translate(-340 0)">
                <rect x={-8} y={-430} width={16} height={430} fill={INK} />
                <Shape d={box(-70, -470, 140, 90, 8)} fill={MATCHA} plate={STRAW} />
                <text x={0} y={-412} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>JEEP</text>
                <g transform="translate(110 -290)">
                    <Shape d={box(-90, -60, 180, 110, 8)} fill={WHITE} plate={STRAW} />
                    <text x={-10} y={10} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={INK}>₱</text>
                    {on(f, t(2)) && <path d={`M30 ${36 - 60 * up} l0 ${-50} m-20 20 l20 -20 l20 20`} fill="none" stroke={STRAW} strokeWidth={10} transform={`translate(0 ${-0})`} />}
                </g>
            </g>
            {Array.from({ length: grow }, (_, i) => <Person key={i} x={-220 + i * 82} h={200 - (i % 2) * 14} f={f + i * 2} lean={idle(f + i, 6) ? 2 : -2} />)}
            {A(lab[0], t(1), STRAW)}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'aircon') {
        const walk = act(f, t(0), 24), ac = act(f, t(1), 8), tear = act(f, t(2), 8);
        const half = (i: number, at: number) => cl(two(f - at) / 10);
        body = <g>
            <Shape d={box(-400, -440, 520, 260, 8)} fill={MATCHA} plate={STRAW} />
            <rect x={-400} y={-180} width={520} height={18} fill={WHITE} stroke={INK} strokeWidth={DW} />
            <text x={-140} y={-300} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontSize={56} fill={WHITE}>Aralin 1</text>
            {on(f, t(1)) && <g transform={`translate(270 ${-380 - 120 * (1 - ac)})`}>
                <Shape d={box(-120, -50, 240, 100, 10)} fill={WHITE} plate={STRAW} />
                {[-80, -40, 0, 40, 80].map((vx) => <line key={vx} x1={vx} y1={20} x2={vx} y2={40} stroke={INK} strokeWidth={DW} />)}
                {on(f, t(1) + 8) && [-60, 0, 60].map((wx, i) => <path key={wx} d={`M${wx} 64 q${idle(f + i, 4) ? 12 : -12} 20 0 40`} fill="none" stroke={MATCHA} strokeWidth={DW} />)}
            </g>}
            {on(f, t(0)) && <Official x={360 - 140 * walk} h={250} f={f} />}
            {on(f, t(2)) && (() => {
                const tx = on(f, t(3)) ? half(0, t(3)) : 0, sx = on(f, t(4)) ? half(1, t(4)) : 0;
                return <g>
                    <g transform={`translate(${60 - 220 * tx - 30 * tear} ${-300 + 160 * tx}) rotate(${-8 * tear})`}><Paper x={0} y={0} k={0.55} title="HULOG" w={200} h={240} /></g>
                    <g transform={`translate(${100 + 30 * tear + 0 * sx} ${-300 + 0 * sx}) rotate(${8 * tear})`} opacity={on(f, t(4)) ? 0 : 1}><Paper x={0} y={0} k={0.55} w={200} h={240} /></g>
                </g>;
            })()}
            {on(f, t(3)) && <Person x={-200} h={240} f={f} />}
            {on(f, t(4)) && <g>
                <Person x={-20} h={150} f={f + 2} /><Person x={60} h={150} f={f + 4} />
                <g transform={`translate(20 ${-200 + 40 * half(1, t(4))})`}><Paper x={0} y={0} k={0.45} w={200} h={240} /></g>
            </g>}
            {A(lab[0], t(1), MATCHA)}{B(lab[1], t(5), STRAW)}
        </g>;
    } else if (m === 'kalsada') {
        const lanes = on(f, t(1)) ? 4 : 3, wide = act(f, t(1), 10);
        const car = (i: number, sp: number) => -460 + ((two(f) * sp + i * 300) % 920);
        const H = 250 + 60 * wide;
        body = <g>
            <Shape d={`M-400 0 L-400 ${-H} L400 ${-H} L400 0 Z`} fill={INK} plate={STRAW} />
            {Array.from({ length: lanes - 1 }, (_, i) => {
                const y = -H + (H / lanes) * (i + 1);
                return <line key={i} x1={-390} y1={y} x2={390} y2={y} stroke={WHITE} strokeWidth={8} strokeDasharray="50 34" />;
            })}
            {[0, 1, 2, 3].slice(0, on(f, t(2)) ? 4 : 1).map((i) => {
                const lane = i % lanes, y = -H + (H / lanes) * (lane + 1) - 10;
                const x = car(i, 6 + i);
                return x > -400 && x < 400 ? <Car key={i} x={x} y={y} k={0.62} /> : null;
            })}
            {on(f, t(0)) && [-260, 0, 260].map((sx, i) => <Sack key={sx} x={sx} y={drop(f, t(0) + i * 4, -H, 180)} k={0.7} />)}
            {A(lab[0], t(0), STRAW)}{B(lab[1], t(2), INK)}
        </g>;
    } else if (m === 'final') {
        const pop = 1.12 - 0.12 * act(f, t(0), 6);
        body = <g>
            <Jeep x={185} k={0.72} f={f} />
            <g transform={`translate(-330 0) scale(${on(f, t(0)) ? pop : 1})`}><Person x={0} h={240} f={f} /></g>
            {on(f, t(1)) && [0, 1, 2].map((i) => <Person key={i} x={-200 + i * 56} h={150} f={f + i * 2} lean={idle(f + i, 6) ? 2 : -2} />)}
            <Tag x={185} y={-372 * 0.72 + 14} p={act(f, t(2), 8)} l1="₱2.4M" f={f} size={56} />
            {on(f, t(3)) && <g transform={`translate(-330 ${drop(f, t(3), -250, 120)})`}><Paper x={0} y={0} k={0.55} title="UTANG" w={220} h={200} /></g>}
            <Q x={300} y={-360} f={f} at={t(4)} />
            {A(lab[0], t(1), INK)}{B(lab[1], t(3), STRAW)}
        </g>;
    }
    void SW;
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const jeepScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'jeep' ? <JeepScene key={key} it={it} f={f} /> : undefined;
