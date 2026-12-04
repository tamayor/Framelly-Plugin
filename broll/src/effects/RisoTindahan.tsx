// Before 2028 Ep. 22 (2026-12-02): "₱50 na pancit, may pirma at picture; ₱125 million, selyadong sobre lang".
// Motif = THE SARI-SARI STORE COUNTER: the ₱50 meryenda at the front needs a receipt, an attendance sheet and a picture;
// the confidential millions go out the back in a sealed envelope. Built from the RisoKit drawing kit.
// Scene coordinates: ground line y = 0, x -410..410, up = negative y. Label rows: A at y -600, B at y -510;
// drawings stay below y -470. Purple = the one official the line is about (emphasis only).
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, PenLoop, box, act, on, idle, two, cl, ez, rnd,
    INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW, PX, PY } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const HAND = 'Caveat, "Segoe Print", cursive';
const PURPLE = '#6b3fa0';
const RA = -600, RB = -510;
const TOP = -190;   // the counter top

// the store counter: a matcha counter with a white top board and the halftone shadow side
const Counter: React.FC<{ x?: number; w?: number }> = ({ x = 0, w = 800 }) => (
    <g transform={`translate(${x} 0)`}>
        <Shape d={box(-w / 2, -170, w, 170, 8)} fill={MATCHA} plate={STRAW} />
        <rect x={w / 2 - 90} y={-164} width={84} height={160} fill="url(#kitht)" />
        {[-w / 4, 0, w / 4].map((lx) => <line key={lx} x1={lx} y1={-150} x2={lx} y2={-20} stroke={INK} strokeWidth={DW} />)}
        <Shape d={box(-w / 2 - 20, TOP, w + 40, 26, 6)} fill={WHITE} sw={DW + 2} />
    </g>
);
// the official (the one purple figure)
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
// a receipt printing up from its bottom edge (p 0..1), total at the foot
const Receipt: React.FC<{ x: number; y: number; k?: number; p?: number; total?: string; r?: number }> = ({ x, y, k = 1, p = 1, total = '₱50', r = 0 }) => {
    if (p <= 0) return null; const h = 220 * p;
    return (
        <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
            <path d={`M-70 0 V${-h} l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10 V0 Z`} fill={WHITE} stroke={INK} strokeWidth={DW} />
            {[0, 1, 2, 3].map((i) => (i * 34 + 40 < h - 70 ? <line key={i} x1={-50} y1={-h + 40 + i * 34} x2={i % 2 ? 20 : 46} y2={-h + 40 + i * 34} stroke={INK} strokeWidth={DW} /> : null))}
            {p > 0.8 && <text x={0} y={-22} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={STRAW}>{total}</text>}
        </g>
    );
};
// the attendance sheet: header band, rows with signatures (n signed, the last one drawing on)
const Sheet: React.FC<{ x: number; y: number; k?: number; n?: number; r?: number }> = ({ x, y, k = 1, n = 5, r = 0 }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d={box(-110, -280, 220, 280, 8)} fill={WHITE} plate={STRAW} sw={DW + 2} />
        <rect x={-110} y={-280} width={220} height={46} fill={INK} />
        {[0, 1, 2, 3, 4].map((i) => {
            const yy = -196 + i * 40;
            return <g key={i}><line x1={-90} y1={yy} x2={90} y2={yy} stroke={INK} strokeWidth={3} />
                {i < n && <path d={`M-70 ${yy - 6} q12 -22 22 -2 q8 14 18 -10 q10 -18 20 4 q10 12 24 -6`} fill="none" stroke={INK} strokeWidth={DW} />}</g>;
        })}
    </g>
);
// a picture print (the activity photo): white border, matcha print with two heads
const Polaroid: React.FC<{ x: number; y: number; k?: number; r?: number; ghost?: boolean }> = ({ x, y, k = 1, r = 0, ghost }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        {ghost ? <rect x={-80} y={-190} width={160} height={190} rx={6} fill="none" stroke={INK} strokeWidth={DW} strokeDasharray="14 10" />
            : <g><Shape d={box(-80, -190, 160, 190, 6)} fill={WHITE} plate={STRAW} sw={DW + 2} />
                <rect x={-64} y={-174} width={128} height={124} fill={MATCHA} stroke={INK} strokeWidth={DW} />
                {[-26, 26].map((hx) => <g key={hx}><circle cx={hx} cy={-130} r={16} fill={INK} /><rect x={hx - 20} y={-112} width={40} height={62} rx={14} fill={INK} /></g>)}</g>}
    </g>
);
// the ₱50 pancit: white plate, noodles, a strawberry carrot bit, steam
const Pancit: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        {[-40, 0, 40].map((sx, i) => <path key={sx} d={`M${sx} -96 q${idle(f + i * 3, 6) ? 12 : -12} -20 0 -44`} fill="none" stroke={INK} strokeWidth={DW} />)}
        <ellipse cx={0} cy={-18} rx={130} ry={30} fill={WHITE} stroke={INK} strokeWidth={SW} />
        <path d="M-96 -30 Q-60 -86 0 -84 Q60 -86 96 -30 Z" fill={WHITE} stroke={INK} strokeWidth={DW} />
        {[-60, -30, 0, 30, 60].map((nx) => <path key={nx} d={`M${nx - 20} -40 q10 -26 20 -8 q10 18 20 -12`} fill="none" stroke={INK} strokeWidth={3} />)}
        <rect x={-18} y={-74} width={22} height={12} rx={3} fill={STRAW} /><rect x={28} y={-58} width={20} height={11} rx={3} fill={STRAW} />
        <rect x={-50} y={-62} width={18} height={10} rx={3} fill={MATCHA} />
    </g>
);
// the sealed envelope: seal 0..1 = the wax seal pressing on, text on the face
const Env: React.FC<{ x: number; y: number; k?: number; seal?: number; text?: string; r?: number }> = ({ x, y, k = 1, seal = 0, text, r = 0 }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d={box(-170, -110, 340, 220, 8)} fill={WHITE} plate={STRAW} />
        <path d="M-164 -104 L0 14 L164 -104" fill="none" stroke={INK} strokeWidth={DW} />
        {text && <text x={0} y={84} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={56} fill={INK}>{text}</text>}
        {seal > 0 && <g transform={`translate(0 14) scale(${1.4 - 0.4 * seal})`}>
            <path d="M-40 -6 q-6 -30 22 -38 q28 -12 46 10 q22 14 10 40 q-6 28 -38 26 q-34 4 -40 -38 Z" fill={STRAW} stroke={INK} strokeWidth={DW} />
            <text x={0} y={14} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={40} fill={WHITE}>₱</text></g>}
    </g>
);
// a cash bundle
const Bundle: React.FC<{ x: number; y: number; k?: number; r?: number }> = ({ x, y, k = 1, r = 0 }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d={box(-70, -36, 140, 72, 6)} fill={MATCHA} plate={STRAW} sw={DW + 2} />
        <rect x={-14} y={-36} width={28} height={72} fill={WHITE} stroke={INK} strokeWidth={DW} />
        <text x={-42} y={12} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={36} fill={WHITE}>₱</text>
    </g>
);
// a sack of money (the millions going out the back)
const Sack: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d="M-70 0 Q-96 -70 -46 -110 L-30 -130 Q0 -146 30 -130 L46 -110 Q96 -70 70 0 Z" fill={STRAW} plate={INK} />
        <path d="M-30 -122 Q0 -108 30 -122" fill="none" stroke={INK} strokeWidth={DW} />
        <text x={0} y={-30} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={56} fill={WHITE}>₱</text>
    </g>
);
// a rubber-stamp mark: lands big and settles (p 0..1)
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
// a law binder standing on the counter: cover colour, two lines of cover text, an optional padlock
const Binder: React.FC<{ x: number; y?: number; k?: number; fill: string; l1: string; l2?: string; lock?: number; dim?: boolean }> = ({ x, y = TOP, k = 1, fill, l1, l2, lock = 0, dim }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={dim ? 0.55 : 1}>
        <Shape d={box(-140, -360, 280, 360, 10)} fill={fill} plate={fill === STRAW ? INK : STRAW} />
        <rect x={-140} y={-360} width={36} height={360} fill={INK} />
        <rect x={-90} y={-300} width={214} height={l2 ? 170 : 110} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
        <text x={17} y={-232} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={l1.length > 6 ? 46 : 60} fill={INK}>{l1}</text>
        {l2 && <text x={17} y={-162} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={l2.length > 6 ? 40 : 56} fill={STRAW}>{l2}</text>}
        {lock > 0 && <g transform={`translate(17 -70) scale(${1.3 - 0.3 * lock})`}>
            <path d="M-26 -10 V-36 Q-26 -62 0 -62 Q26 -62 26 -36 V-10" fill="none" stroke={INK} strokeWidth={12} />
            <Shape d={box(-40, -12, 80, 64, 8)} fill={STRAW} sw={DW + 2} />
            <circle cx={0} cy={16} r={8} fill={INK} /></g>}
    </g>
);
// a magnifying glass (the public trying to look)
const Lens: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <line x1={50} y1={50} x2={118} y2={118} stroke={INK} strokeWidth={24} strokeLinecap="round" />
        <circle r={70} fill="none" stroke={STRAW} strokeWidth={DW} transform={`translate(${PX} ${PY})`} />
        <circle r={70} fill={WHITE} fillOpacity={0.35} stroke={INK} strokeWidth={SW + 4} />
    </g>
);
const Tick: React.FC<{ x: number; y: number; f: number; at: number }> = ({ x, y, f, at }) => on(f, at)
    ? <path d={`M${x - 26} ${y} l20 22 l36 -46`} fill="none" stroke={MATCHA} strokeWidth={14} strokeDasharray={`${120 * act(f, at, 6)} 200`} /> : null;
const Q: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 130 }) =>
    on(f, at) ? <text x={x} y={y + (idle(f, 4) ? -4 : 0)} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.15 - 0.15 * act(f, at, 6))} fill={STRAW} stroke={INK} strokeWidth={3}>?</text> : null;
const Big: React.FC<{ x: number; y: number; text: string; f: number; at: number; size?: number; fill?: string }> = ({ x, y, text, f, at, size = 110, fill = STRAW }) =>
    on(f, at) ? <text x={x} y={y} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.1 - 0.1 * act(f, at, 6))} fill={fill} stroke={INK} strokeWidth={3}>{text}</text> : null;
// drop from above onto y1 over `dur` frames starting at `at`
const drop = (f: number, at: number, y1: number, h = 160, dur = 8) => y1 - h * (1 - Math.min(1, Math.pow(cl(two(f - at) / dur), 2)));

// THE SCENE (it.color = mode, steps = frames from the clip start)
//  compare    the ₱50 pancit at the counter · [0] papers pile on it (receipt, sheet, picture) · [1] label A · [2] the big sealed envelope, no papers + label B
//  rules      the ₱50 receipt on the counter from frame 0 · [0] PD 1445 binder slams down · [1] COA / CIRCULAR binder · [2] its number 2012-001
//  checklist  the pancit · [0..2] receipt / attendance sheet / picture land, each ticked · [3] the picture goes missing + label A
//             · [4] DISALLOWED stamp · [5] the coins go back + label B
//  jc         the two binders (dim) · [0] the JOINT CIRCULAR binder · [1] 2015-01 + the padlock
//  sealed     the official slides an envelope across from frame 0 · [0] label A · [1] the wax seal · [2] into the COA SPECIAL UNIT slot
//             · [3] the public's lens bumps the shutter + label B
//  count      cash bundles pile behind the back door · [0] ₱125M counts up · [1] the 11 DAYS calendar · [2] REJECTED stamp · [3] ₱73.2M
//  pirma      the sheet of signatures drawing on · [0] pen loop round the signatures · [1] "Mary Grace Piattos" written on · [2] WALANG RECORD stamp · [3] label B
//  store      the whole store: buyer at the front · [0] label A · [1] the receipt prints · [2] ₱50 total · [3] the back door opens, sacks go out · [4] label B
//  final      [0] the ₱50 meryenda · [1] pirma (sheet) · [2] picture + label A · [3] the sealed envelope · [4] ₱125M on it + label B · [5] "?"
export const Tindahan: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'compare';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW) => txt ? <Label x={0} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK) => txt ? <Label x={0} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    let body: React.ReactNode = null;
    if (m === 'compare') {
        const big = act(f, t(2), 8);
        body = <g>
            <Counter />
            <g transform="translate(-200 0)">
                <Pancit x={0} y={TOP} k={0.9} f={f} />
                {on(f, t(0)) && <Receipt x={-70} y={drop(f, t(0), TOP - 40)} k={0.8} r={-8} />}
                {on(f, t(0) + 12) && <Sheet x={60} y={drop(f, t(0) + 12, TOP - 30)} k={0.8} r={6} />}
                {on(f, t(0) + 24) && <Polaroid x={-10} y={drop(f, t(0) + 24, TOP - 10)} k={0.85} r={-4} />}
                <g transform={`translate(${120 + (idle(f, 6) ? 8 : -8)} -380)`}><Lens x={0} y={0} k={0.6} /></g>
            </g>
            {on(f, t(2)) && <g transform={`translate(210 ${-330 - 60 * (1 - big)})`}><Env x={0} y={0} k={1.05} seal={1} /></g>}
            {A(lab[0], t(1), MATCHA)}{B(lab[1], t(2), STRAW)}
        </g>;
    } else if (m === 'rules') {
        const pd = act(f, t(0), 8), coa = act(f, t(1), 8);
        body = <g>
            <Counter />
            <Receipt x={0} y={TOP - 6} k={0.75} p={cl(two(f) / 16)} />
            <g transform={`translate(${-24 + (idle(f, 6) ? 4 : -4)} ${-450 + (idle(f, 6) ? 6 : 0)}) rotate(30)`}>
                <rect x={-8} y={-70} width={16} height={90} rx={6} fill={STRAW} stroke={INK} strokeWidth={DW} /><path d="M-8 20 L0 44 L8 20 Z" fill={INK} /></g>
            {on(f, t(0)) && <g transform={`translate(0 ${-120 * (1 - pd)})`}><Binder x={-230} fill={MATCHA} l1="PD 1445" /></g>}
            {on(f, t(1)) && <g transform={`translate(0 ${-120 * (1 - coa)})`}><Binder x={230} fill={WHITE} l1="COA" l2={on(f, t(2)) ? '2012-001' : 'CIRCULAR'} /></g>}
            {A(lab[0], t(2), INK)}
        </g>;
    } else if (m === 'checklist') {
        const back = act(f, t(5), 16);
        body = <g>
            <Counter />
            <Pancit x={250} y={TOP} k={0.95} f={f} />
            {on(f, t(0)) && <g><Receipt x={-310} y={drop(f, t(0), TOP)} k={0.85} r={-4} /><Tick x={-310} y={TOP - 230} f={f} at={t(0) + 6} /></g>}
            {on(f, t(1)) && <g><Sheet x={-130} y={drop(f, t(1), TOP)} k={0.85} r={3} /><Tick x={-130} y={TOP - 270} f={f} at={t(1) + 6} /></g>}
            {on(f, t(2)) && <g>{on(f, t(3)) ? <Polaroid x={50} y={TOP} k={0.9} ghost />
                : <Polaroid x={50} y={drop(f, t(2), TOP)} k={0.9} r={-3} />}{!on(f, t(3)) && <Tick x={50} y={TOP - 200} f={f} at={t(2) + 6} />}</g>}
            {on(f, t(3)) && f < t(3) + 12 && <Polaroid x={50 + 40 * act(f, t(3), 10)} y={TOP - 260 * act(f, t(3), 10)} k={0.9} r={30 * act(f, t(3), 10)} />}
            <StampMark x={-200} y={TOP - 130} text="DISALLOWED" f={f} at={t(4)} />
            {on(f, t(5)) && [0, 1, 2].map((i) => <g key={i} transform={`translate(${250 - 520 * back + i * 40} ${TOP - 150 - 120 * Math.sin(Math.PI * back) - i * 10})`}>
                <circle r={26} fill={STRAW} stroke={INK} strokeWidth={DW} /><text y={10} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={30} fill={WHITE}>₱</text></g>)}
            {A(lab[0], t(3))}{B(lab[1], t(5), STRAW)}
        </g>;
    } else if (m === 'jc') {
        const jc = act(f, t(0), 8);
        body = <g>
            <Counter />
            <Binder x={-290} k={0.7} fill={MATCHA} l1="PD 1445" dim />
            <Binder x={-60} k={0.7} fill={WHITE} l1="COA" l2="CIRCULAR" dim />
            <g transform={`translate(${idle(f, 6) ? 3 : -3} 0)`}><Env x={290} y={TOP - 70} k={0.6} seal={1} r={-6} /></g>
            {on(f, t(0)) && <g transform={`translate(0 ${-140 * (1 - jc)})`}><Binder x={200} k={0.95} fill={STRAW} l1="JOINT" l2={on(f, t(1)) ? '2015-01' : 'CIRCULAR'} lock={act(f, t(1), 6)} /></g>}
            {A(lab[0], t(0))}
        </g>;
    } else if (m === 'sealed') {
        const slide = ez(two(f) / 26), into = act(f, t(2), 14), peek = act(f, t(3), 8);
        const ex = on(f, t(2)) ? -20 + 250 * into : -330 + 310 * slide;
        body = <g>
            <Counter />
            <Official x={-330} h={300} f={f} lean={on(f, t(2)) ? 0 : 4} />
            {(!on(f, t(2)) || into < 0.95) && <Env x={ex} y={TOP - 110 - 30 * into} k={0.62 * (1 - 0.4 * into)} seal={act(f, t(1), 6)} />}
            <g transform="translate(250 0)">
                <Shape d={box(-120, TOP - 300, 240, 300, 10)} fill={INK} plate={STRAW} />
                <rect x={-70} y={TOP - 260} width={140} height={16} rx={6} fill={WHITE} />
                <text x={0} y={TOP - 130} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={54} fill={WHITE}>COA</text>
                <text x={0} y={TOP - 70} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={STRAW}>{on(f, t(2)) ? 'SPECIAL' : ''}</text>
            </g>
            {on(f, t(3)) && <g>
                <Person x={60} h={210} f={f} />
                <g transform={`translate(${90 + 60 * peek - (idle(f, 4) && peek > 0.9 ? 10 : 0)} ${TOP - 250})`}><Lens x={0} y={0} k={0.65} /></g>
                <path d={`M140 ${TOP - 320} l40 40 M180 ${TOP - 320} l-40 40`} stroke={STRAW} strokeWidth={14} opacity={peek > 0.9 ? 1 : 0} />
            </g>}
            {A(lab[0], t(0))}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'count') {
        const n = 125 * ez(two(f - t(0)) / 26), r = 73.2 * ez(two(f - t(3)) / 20);
        const piles = Math.min(9, Math.floor(two(f) / 6) + 1);
        body = <g>
            <g transform="translate(-200 0)">
                <Shape d={box(-180, -440, 360, 440, 8)} fill={WHITE} plate={STRAW} />
                <Shape d={box(-130, -380, 260, 380, 6)} fill={INK} />
                {Array.from({ length: piles }, (_, i) => <Bundle key={i} x={-60 + (i % 3) * 60 + (Math.floor(i / 3) % 2) * 20} y={-40 - Math.floor(i / 3) * 70} k={0.8} />)}
            </g>
            {on(f, t(1)) && <g transform={`translate(230 ${-40 * (1 - act(f, t(1), 8))})`}>
                <Shape d={box(-130, -330, 260, 330, 10)} fill={WHITE} plate={STRAW} />
                <rect x={-130} y={-330} width={260} height={64} fill={STRAW} stroke={INK} strokeWidth={DW} />
                {[-70, 0, 70].map((rx) => <rect key={rx} x={rx - 8} y={-352} width={16} height={44} rx={6} fill={INK} />)}
                <text x={0} y={-108} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={150} fill={INK}>11</text>
                <text x={0} y={-40} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={STRAW}>DAYS</text>
            </g>}
            <Big x={0} y={-500} text={`₱${Math.round(n)}M`} f={f} at={t(0)} size={110} fill={on(f, t(3)) ? INK : STRAW} />
            <StampMark x={-180} y={-260} text="REJECTED" f={f} at={t(2)} size={52} />
            {on(f, t(3)) && <g transform="translate(-180 -150)"><rect x={-170} y={-60} width={340} height={96} fill={STRAW} stroke={INK} strokeWidth={DW} />
                <text x={0} y={14} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={70} fill={WHITE}>₱{r.toFixed(1)}M</text></g>}
        </g>;
    } else if (m === 'pirma') {
        const name = 'Mary Grace Piattos', nl = on(f, t(1)) ? Math.ceil(name.length * cl(two(f - t(1)) / 30)) : 0;
        const rows = 5, signed = Math.min(rows, Math.floor(two(f) / 8) + 1);
        body = <g>
            <Shape d={box(-330, -470, 660, 470, 10)} fill={WHITE} plate={STRAW} />
            <rect x={-330} y={-470} width={660} height={64} fill={INK} />
            <text x={0} y={-424} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>₱ RECEIVED</text>
            {Array.from({ length: rows }, (_, i) => {
                const yy = -340 + i * 70, hl = i === 2;
                return <g key={i}>
                    <line x1={-290} y1={yy} x2={290} y2={yy} stroke={INK} strokeWidth={3} />
                    {hl && on(f, t(1)) ? <text x={-270} y={yy - 10} fontFamily={HAND} fontSize={60} fill={PURPLE}>{name.slice(0, nl)}</text>
                        : i < signed && !hl && <path d={`M-260 ${yy - 8} q16 -30 30 -4 q12 20 26 -12 q14 -24 28 6 q14 16 34 -8 q20 -16 40 4`} fill="none" stroke={INK} strokeWidth={DW} />}
                    <text x={270} y={yy - 12} textAnchor="end" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={INK}>₱</text>
                </g>;
            })}
            {!on(f, t(1)) && <g transform={`translate(${-120 + 40 * Math.sin(two(f) / 3)} ${-370 + signed * 70 - 60}) rotate(30)`}>
                <rect x={-8} y={-70} width={16} height={90} rx={6} fill={STRAW} stroke={INK} strokeWidth={DW} /><path d="M-8 20 L0 44 L8 20 Z" fill={INK} /></g>}
            <PenLoop cx={-60} cy={-250} rx={300} ry={190} f={f} at={on(f, t(1)) ? 99999 : t(0)} />
            {on(f, t(1)) && <PenLoop cx={-40} cy={-220} rx={280} ry={52} f={f} at={t(1) + 30} />}
            <StampMark x={130} y={-90} text="WALANG RECORD" f={f} at={t(2)} size={44} r={-10} />
            {B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'store') {
        const door = act(f, t(3), 8);
        const out = (i: number) => cl(two(f - t(3) - 8 - i * 10) / 26);
        body = <g>
            <g transform="translate(-110 0)">
                <Shape d={box(-220, -470, 440, 470, 8)} fill={WHITE} plate={STRAW} />
                {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-220 + i * 88} -470 h88 v40 q-44 30 -88 0 Z`} fill={i % 2 ? WHITE : STRAW} stroke={INK} strokeWidth={DW} />)}
                <Counter x={0} w={420} />
                <Person x={-275} h={230} f={f} lean={idle(f, 8) ? 3 : 0} />
                <Receipt x={-60} y={TOP} k={0.8} p={on(f, t(1)) ? act(f, t(1), 14) : 0} total={on(f, t(2)) ? '₱50' : ''} />
                <Pancit x={110} y={TOP} k={0.65} f={f} />
            </g>
            <g transform="translate(260 0)">
                <Shape d={box(-130, -400, 260, 400, 6)} fill={INK} />
                <g transform={`translate(-110 0) scale(${1 - 0.8 * door} 1)`}><Shape d={box(0, -380, 220, 380, 6)} fill={MATCHA} plate={STRAW} /></g>
                {on(f, t(3)) && <Official x={-10} h={240} f={f} />}
            </g>
            {on(f, t(3)) && [0, 1, 2].map((i) => out(i) > 0 ? <Sack key={i} x={250 + 110 * out(i)} y={-10} k={0.7 + 0.1 * i} /> : null)}
            {A(lab[0], t(0), MATCHA)}{B(lab[1], t(4), STRAW)}
        </g>;
    } else if (m === 'final') {
        const e = act(f, t(3), 8);
        body = <g>
            <Counter />
            <g transform="translate(-210 0)">
                <Pancit x={0} y={TOP} k={0.85} f={f} />
                {on(f, t(1)) && <Sheet x={-90} y={drop(f, t(1), TOP - 30)} k={0.75} r={-6} />}
                {on(f, t(2)) && <Polaroid x={100} y={drop(f, t(2), TOP - 20)} k={0.8} r={5} />}
            </g>
            {on(f, t(3)) && <g transform={`translate(210 ${-330 - 60 * (1 - e)})`}><Env x={0} y={0} k={1.0} seal={1} text={on(f, t(4)) ? '₱125M' : undefined} /></g>}
            <Q x={0} y={-330} f={f} at={t(5)} />
            {A(lab[0], t(2), MATCHA)}{B(lab[1], t(4), STRAW)}
        </g>;
    }
    void rnd; void Person;
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const tindahanScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'tindahan' ? <Tindahan key={key} it={it} f={f} /> : undefined;
