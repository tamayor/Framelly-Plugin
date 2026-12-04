// Before 2028 Ep. 25 (2026-12-02): "Pareho ang presyo ng bigas at kuryente, pero ₱300 na mas mababa ang sahod sa probinsya".
// Motif = TWO BRANCHES OF THE SAME SHOP side by side: MANILA (city in the window) and PROBINSYA (trees in the window).
// Same price tags on both counters, a different pay envelope for the barista. Built from the RisoKit drawing kit.
// Scene coordinates: ground line y = 0, x -410..410, up = negative y. Label rows: A at y -600, B at y -510;
// drawings stay below y -470. Matcha = the wage owed, strawberry = money / the problem, ink = people + structures.
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, PenLoop, box, act, on, idle, two, cl, ez,
    INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const RA = -625, RB = -540;
const BW = 340, BX = 205;          // branch width, branch centre offset
const TOP = -170;                  // counter top

// city skyline / trees inside a window (g = tree growth 0..1)
const Window: React.FC<{ x: number; y: number; w: number; h: number; kind: 'city' | 'tree'; g?: number; f: number }> = ({ x, y, w, h, kind, g = 1, f }) => (
    <g transform={`translate(${x} ${y})`}>
        <Shape d={box(0, 0, w, h, 6)} fill={WHITE} sw={DW + 2} />
        {kind === 'city' ? <g>
            {[[10, 70, 30], [44, 40, 34], [82, 90, 26], [112, 56, 36], [152, 100, 22]].map(([bx, bh, bw], i) => bx + bw < w - 6
                ? <rect key={i} x={bx} y={h - bh - 6} width={bw} height={bh} fill={INK} /> : null)}
            {[[20, 0], [56, 1], [124, 0]].map(([wx, k]) => <rect key={wx} x={wx} y={h - 50 + k * 10} width={8} height={8} fill={WHITE} />)}
        </g> : <g>
            {[[w * 0.28, 0], [w * 0.68, 1]].map(([tx, k]) => {
                const s = Math.max(0.35, g) * (k ? 0.9 : 1.1), sw = idle(f + k * 2, 6) ? 2 : -2;
                return <g key={k} transform={`translate(${tx} ${h - 6}) scale(${s})`}>
                    <rect x={-7} y={-56} width={14} height={56} fill={INK} />
                    <circle cx={sw} cy={-86} r={44} fill={MATCHA} stroke={INK} strokeWidth={DW} />
                    <circle cx={sw - 22} cy={-66} r={26} fill={MATCHA} stroke={INK} strokeWidth={DW} />
                </g>;
            })}
        </g>}
        <line x1={w / 2} y1={0} x2={w / 2} y2={h} stroke={INK} strokeWidth={DW} />
    </g>
);

// the barista behind the counter (ink silhouette, apron in matcha)
const Barista: React.FC<{ x: number; f: number }> = ({ x, f }) => (
    <g>
        <Person x={x} y={idle(f, 5) ? -2 : 0} h={240} f={f} />
        <rect x={x - 24} y={-230} width={48} height={60} rx={8} fill={MATCHA} stroke={INK} strokeWidth={DW} />
    </g>
);

// one branch: sign, awning, window, barista, counter
const Branch: React.FC<{ x: number; kind: 'city' | 'tree'; sign: string; f: number; g?: number; k?: number }> = ({ x, kind, sign, f, g = 1, k = 1 }) => (
    <g transform={`translate(${x} 0) scale(${k})`}>
        <Shape d={box(-BW / 2, -420, BW, 420, 8)} fill={WHITE} plate={STRAW} />
        <rect x={-BW / 2} y={-466} width={BW} height={50} fill={INK} stroke={INK} strokeWidth={DW} />
        <text x={0} y={-427} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} letterSpacing={2} fill={WHITE}>{sign}</text>
        {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M${-BW / 2 + i * BW / 5} -416 h${BW / 5} v34 q${-BW / 10} 22 ${-BW / 5} 0 Z`} fill={i % 2 ? WHITE : STRAW} stroke={INK} strokeWidth={DW} />)}
        <Window x={-BW / 2 + 22} y={-350} w={180} h={160} kind={kind} g={g} f={f} />
        <Barista x={BW / 2 - 78} f={f} />
        <Shape d={box(-BW / 2, TOP + 20, BW, -TOP - 20, 8)} fill={MATCHA} plate={STRAW} />
        <rect x={BW / 2 - 70} y={TOP + 26} width={62} height={-TOP - 32} fill="url(#kitht)" />
        <Shape d={box(-BW / 2 - 12, TOP, BW + 24, 24, 6)} fill={WHITE} sw={DW + 2} />
    </g>
);

// a price tag on a string (text in strawberry)
const Tag: React.FC<{ x: number; y: number; text: string; k?: number; r?: number }> = ({ x, y, text, k = 1, r = -6 }) => {
    const w = Math.max(120, text.length * 30 + 50);
    return (
        <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
            <Shape d={`M${-w / 2 + 26} -34 H${w / 2} V34 H${-w / 2 + 26} L${-w / 2} 0 Z`} fill={WHITE} plate={STRAW} sw={DW + 2} />
            <circle cx={-w / 2 + 22} cy={0} r={7} fill={INK} />
            <text x={14} y={15} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={STRAW}>{text}</text>
        </g>
    );
};
// the everyday bills / goods that cost the same everywhere
const Bolt: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d={box(-50, -120, 100, 120, 6)} fill={WHITE} plate={STRAW} sw={DW + 2} />
        <path d="M8 -108 L-24 -52 H2 L-12 -10 L26 -70 H2 Z" fill={STRAW} stroke={INK} strokeWidth={DW} />
    </g>
);
const Pump: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d={box(-44, -130, 72, 130, 8)} fill={STRAW} plate={INK} />
        <rect x={-32} y={-116} width={48} height={34} rx={4} fill={WHITE} stroke={INK} strokeWidth={DW} />
        <path d="M28 -100 h14 v62 q0 14 -12 14" fill="none" stroke={INK} strokeWidth={DW + 2} />
    </g>
);
const Bag: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <path d="M-24 -96 q0 -34 24 -34 q24 0 24 34" fill="none" stroke={INK} strokeWidth={DW + 2} />
        <Shape d="M-50 -96 H50 L58 0 H-58 Z" fill={MATCHA} plate={STRAW} />
        <text x={0} y={-30} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={WHITE}>₱</text>
    </g>
);
const Sack: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d="M-52 0 Q-66 -60 -38 -106 L-28 -122 H28 L38 -106 Q66 -60 52 0 Z" fill={WHITE} plate={STRAW} />
        <path d="M-30 -112 Q0 -98 30 -112" fill="none" stroke={INK} strokeWidth={DW} />
        {[[-16, -60], [8, -50], [-4, -32], [20, -74], [-24, -40]].map(([gx, gy], i) => <ellipse key={i} cx={gx} cy={gy} rx={7} ry={4} fill={INK} transform={`rotate(${i * 30} ${gx} ${gy})`} />)}
    </g>
);
const Cup: React.FC<{ x: number; y: number; k?: number; f: number }> = ({ x, y, k = 1, f }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        {[-16, 14].map((sx, i) => <path key={sx} d={`M${sx} -142 q${idle(f + i * 3, 6) ? 10 : -10} -18 0 -38`} fill="none" stroke={INK} strokeWidth={DW} />)}
        <Shape d="M-46 -124 H46 L36 0 H-36 Z" fill={WHITE} plate={STRAW} />
        <rect x={-52} y={-134} width={104} height={18} rx={6} fill={INK} />
        <rect x={-40} y={-84} width={80} height={36} fill={MATCHA} stroke={INK} strokeWidth={DW} />
    </g>
);
// the barista's pay envelope (matcha = the wage owed); cut 0..1 = the right half drops away along a dashed line
const Pay: React.FC<{ x: number; y: number; k?: number; text?: string; cut?: number; stamp?: string; sp?: number }> = ({ x, y, k = 1, text, cut = 0, stamp, sp = 0 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <g>
            <Shape d={box(-120, -80, 120, 160, 8)} fill={MATCHA} plate={STRAW} />
            <path d="M-116 -74 L0 4" fill="none" stroke={INK} strokeWidth={DW} />
        </g>
        {cut < 1 && <g transform={`translate(${30 * cut} ${260 * cut * cut}) rotate(${40 * cut})`}>
            <Shape d={box(0, -80, 120, 160, 8)} fill={MATCHA} plate={STRAW} />
            <path d="M116 -74 L0 4" fill="none" stroke={INK} strokeWidth={DW} />
        </g>}
        {cut > 0 && <line x1={0} y1={-96} x2={0} y2={96} stroke={STRAW} strokeWidth={DW + 2} strokeDasharray="14 10" />}
        <rect x={-110} y={-24} width={cut > 0 ? 104 : 220} height={60} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
        {text && <text x={cut > 0 ? -58 : 0} y={cut > 0 ? 26 : 20} textAnchor="middle" fontFamily={cut > 0 ? SERIF : ARIAL} fontWeight={700} fontSize={cut > 0 ? 64 : 44} fill={cut > 0 ? STRAW : INK}>{cut > 0 ? '½' : text}</text>}
        {stamp && sp > 0 && <g transform={`rotate(-12) scale(${1.5 - 0.5 * sp})`}>
            <rect x={-150} y={-38} width={300} height={70} fill={WHITE} stroke={STRAW} strokeWidth={8} />
            <text x={0} y={14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} letterSpacing={2} fill={STRAW}>{stamp}</text></g>}
    </g>
);
// a wage column: matcha coin stack up to h; `dashTo` = a dashed upper range
const Column: React.FC<{ x: number; h: number; dashTo?: number }> = ({ x, h, dashTo }) => (
    <g transform={`translate(${x} ${TOP})`}>
        {dashTo !== undefined && dashTo > h && <rect x={-46} y={-dashTo} width={92} height={dashTo - h} fill="none" stroke={MATCHA} strokeWidth={DW + 2} strokeDasharray="14 10" />}
        {h > 0 && <Shape d={box(-46, -h, 92, h, 6)} fill={MATCHA} plate={STRAW} />}
        {Array.from({ length: Math.floor(h / 34) }, (_, i) => <line key={i} x1={-46} y1={-i * 34 - 34} x2={46} y2={-i * 34 - 34} stroke={INK} strokeWidth={DW} />)}
    </g>
);
// a factory: sawtooth roof + chimney; dashed = only promised (on paper)
const Factory: React.FC<{ x: number; k?: number; dashed?: boolean; f: number }> = ({ x, k = 1, dashed, f }) => {
    const d = 'M-130 0 V-150 L-80 -200 V-150 L-30 -200 V-150 L20 -200 V-150 L70 -200 V-150 H90 V-290 H130 V0 Z';
    return (
        <g transform={`translate(${x} 0) scale(${k})`}>
            {dashed ? <path d={d} fill="none" stroke={MATCHA} strokeWidth={SW} strokeDasharray="18 12" />
                : <g><Shape d={d} fill={INK} plate={STRAW} />
                    {[-100, -50, 0].map((wx) => <rect key={wx} x={wx} y={-110} width={30} height={30} fill={WHITE} />)}
                    <circle cx={110 + (idle(f, 6) ? 6 : 0)} cy={-320} r={18} fill={WHITE} stroke={INK} strokeWidth={DW} />
                    <circle cx={126 + (idle(f, 6) ? 0 : 6)} cy={-352} r={24} fill={WHITE} stroke={INK} strokeWidth={DW} /></g>}
        </g>
    );
};
// a tear-off calendar counting years
const Calendar: React.FC<{ x: number; y: number; n: number; flip: boolean }> = ({ x, y, n, flip }) => (
    <g transform={`translate(${x} ${y})`}>
        <Shape d={box(-120, -230, 240, 230, 10)} fill={WHITE} plate={STRAW} />
        <rect x={-120} y={-230} width={240} height={56} fill={STRAW} stroke={INK} strokeWidth={DW} />
        {[-60, 0, 60].map((rx) => <rect key={rx} x={rx - 8} y={-252} width={16} height={44} rx={6} fill={INK} />)}
        <text x={0} y={-70} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={110} fill={INK}>{n}{n >= 30 ? '+' : ''}</text>
        <text x={0} y={-22} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={STRAW}>TAON</text>
        {flip && <path d="M-116 -170 Q0 -130 116 -170 L116 -150 Q0 -110 -116 -150 Z" fill={WHITE} stroke={INK} strokeWidth={DW} />}
    </g>
);
// the company tower (the same company behind both branches)
const Tower: React.FC<{ x: number; y?: number; k?: number }> = ({ x, y = 0, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d={box(-110, -470, 220, 470, 8)} fill={INK} plate={STRAW} />
        {Array.from({ length: 4 }, (_, r) => [-60, 0, 60].map((cx) => <rect key={`${r}${cx}`} x={cx - 16} y={-330 + r * 70} width={32} height={40} fill={WHITE} />))}
        <circle cx={0} cy={-400} r={44} fill={STRAW} stroke={WHITE} strokeWidth={DW} />
        <text x={0} y={-384} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={50} fill={WHITE}>₱</text>
    </g>
);
const Coin: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <g transform={`translate(${x} ${y})`}><circle r={24} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text y={10} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={28} fill={WHITE}>₱</text></g>
);
// the "=" between the two branches
const Eq: React.FC<{ y: number; f: number; at: number }> = ({ y, f, at }) => on(f, at)
    ? <g transform={`translate(0 ${y}) scale(${1.2 - 0.2 * act(f, at, 6)})`}>
        <rect x={-26} y={-24} width={52} height={14} fill={INK} /><rect x={-26} y={6} width={52} height={14} fill={INK} /></g> : null;
const Q: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 130 }) =>
    on(f, at) ? <text x={x} y={y + (idle(f, 4) ? -4 : 0)} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.15 - 0.15 * act(f, at, 6))} fill={STRAW} stroke={INK} strokeWidth={3}>?</text> : null;
// drop from above onto y1 over `dur` frames starting at `at`
const drop = (f: number, at: number, y1: number, h = 160, dur = 8) => y1 - h * (1 - Math.min(1, Math.pow(cl(two(f - at) / dur), 2)));
// a pair of identical items landing on both counters
const Both: React.FC<{ f: number; at: number; dx: number; y?: number; el: (x: number, y: number) => React.ReactNode }> = ({ f, at, dx, y = TOP, el }) =>
    on(f, at) ? <g>{el(-BX + dx, drop(f, at, y))}{el(BX + dx, drop(f, at, y))}</g> : null;

// THE SCENE (it.color = mode, steps = frames from the clip start)
//  bills    both branches from frame 0 · [0] power bill on both counters · [1] fuel · [2] mall bag + "=" + label A
//           · [3] DISCOUNT tag slaps on the province barista's pay + label B · [4] pen loop on the MANILA sign
//  split    [0] RA 6727 binder lands · [1] the one national wage board splits · [2] into 17 regional boards (counter) · [3] label A
//  wages    both branches · [0] ₱755 column rises in Manila + label · [1] pen loop on MANILA · [2] ₱411 column in the province
//           · [3] dashed range up to ₱645 + label · [4] pen loop on PROBINSYA
//  company  both branches (small) · [0] coins rise from both registers, equal · [1] the company tower lands between them · [2] label A
//  promise  the province: branch + trees · [0] label A · [1] dashed factories pop in (on paper) · [2] a queue of workers
//           · [3] the wage column drops + label B
//  thirty   [0] calendar counts up to 30+ TAON · [1] the dashed factories stay empty · [2] solid factories in MANILA + label B · [3] workers walk to Manila
//  coffee   both branches · [0] coffee cups on both counters · [1] ₱180 tags on both + "=" · [2] cups lifted, steam · [3] label B
//  half     both branches, pay envelopes · [0] the province envelope is cut in half + label A · [1] pen loop on the barista
//           · [2] the half drops · [4] trees grow big in the window + label B · [5] pen loop on the window
//  final    both branches · [0] "=" + label A · [1] rice sack · [2] power bill · [3] fuel, all on both counters
//           · [4] the province pay envelope · [5] PROVINCIAL RATE stamp + label B · [6] "?"
export const Branches: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'bills';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW, x = 0) => txt ? <Label x={x} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK, x = 0) => txt ? <Label x={x} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const pair = (g = 1) => <g><Branch x={-BX} kind="city" sign="MANILA" f={f} /><Branch x={BX} kind="tree" sign="PROBINSYA" f={f} g={g} /></g>;
    let body: React.ReactNode = null;
    if (m === 'bills') {
        const slap = act(f, t(3), 6);
        body = <g>
            {pair()}
            <Both f={f} at={t(0)} dx={-110} el={(x, y) => <Bolt x={x} y={y} k={0.9} />} />
            <Both f={f} at={t(1)} dx={-20} el={(x, y) => <Pump x={x} y={y} k={0.85} />} />
            <Both f={f} at={t(2)} dx={60} el={(x, y) => <Bag x={x} y={y} k={0.8} />} />
            <Eq y={-90} f={f} at={t(2)} />
            {on(f, t(3)) && <g transform={`translate(${BX + 120} ${-300})`}><Pay x={0} y={0} k={0.7} text="SAHOD" />
                <g transform={`translate(0 ${-30 * (1 - slap)}) scale(${1.4 - 0.4 * slap})`}><Tag x={0} y={-6} text="−%" k={0.9} r={-14} /></g></g>}
            <PenLoop cx={-BX} cy={-441} rx={150} ry={46} f={f} at={t(4)} />
            {A(lab[0], t(2), MATCHA)}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'split') {
        const sp = act(f, t(1), 10), n = on(f, t(2)) ? Math.max(1, Math.round(17 * ez(two(f - t(2)) / 18))) : 1;
        const law = act(f, t(0), 8);
        body = <g>
            {on(f, t(0)) && <g transform={`translate(-280 ${-120 * (1 - law)})`}>
                <Shape d={box(-110, -330, 220, 330, 10)} fill={WHITE} plate={STRAW} />
                <rect x={-110} y={-330} width={30} height={330} fill={INK} />
                <text x={15} y={-210} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={56} fill={INK}>RA</text>
                <text x={15} y={-140} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={64} fill={STRAW}>6727</text>
            </g>}
            <g transform="translate(130 0)">
                {!on(f, t(1)) || sp < 0.2 ? <g>
                    <Shape d={box(-230, -440, 460, 380, 10)} fill={MATCHA} plate={STRAW} />
                    <rect x={-200} y={-410} width={400} height={90} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
                    <text x={0} y={-350} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={INK}>SAHOD</text>
                    <text x={0} y={-160} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={150} fill={WHITE}>₱</text>
                    <rect x={-10} y={-60} width={20} height={60} fill={INK} />
                    {on(f, t(1)) && <line x1={-240} y1={-260} x2={240} y2={-240} stroke={STRAW} strokeWidth={14} strokeDasharray={`${520 * act(f, t(1), 4)} 600`} />}
                </g> : <g>
                    {Array.from({ length: 17 }, (_, i) => {
                        const r = Math.floor(i / 5), c = i % 5, shown = i < n;
                        const tx = -200 + c * 100 + (r === 3 ? 100 : 0), ty = -420 + r * 100;
                        const jx = (1 - sp) * (c - 2) * -30, jy = (1 - sp) * (r - 1.5) * -30;
                        return shown ? <g key={i} transform={`translate(${tx + jx} ${ty + jy})`}>
                            <Shape d={box(-40, -40, 80, 80, 6)} fill={i % 3 === 0 ? STRAW : MATCHA} sw={DW + 2} />
                            <text y={14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>₱</text></g> : null;
                    })}
                    <rect x={-10} y={-60} width={20} height={60} fill={INK} />
                </g>}
            </g>
            {on(f, t(2)) && <text x={-280} y={-400} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={120} fill={STRAW}>{n}</text>}
            {A(lab[0], t(3), INK)}
        </g>;
    } else if (m === 'wages') {
        const hm = 210 * act(f, t(0), 12), hp = 114 * act(f, t(2), 10), hr = 179;
        body = <g>
            {pair()}
            {on(f, t(0)) && <Column x={-BX - 70} h={hm} />}
            {on(f, t(2)) && <Column x={BX - 70} h={hp} dashTo={on(f, t(3)) ? 114 + (hr - 114) * act(f, t(3), 10) : undefined} />}
            <PenLoop cx={-BX} cy={-441} rx={150} ry={46} f={f} at={t(1)} />
            <PenLoop cx={BX} cy={-441} rx={170} ry={46} f={f} at={t(4)} />
            {A(lab[0], t(0), MATCHA, -BX)}{A(on(f, t(3)) ? lab[2] : lab[1], t(2), STRAW, BX)}
        </g>;
    } else if (m === 'company') {
        const land = act(f, t(1), 8);
        const flow = (i: number, side: number) => { const p = cl(((two(f - t(0)) + i * 8) % 32) / 32); return { x: side * (BX * 0.72) * (1 - p), y: -160 - 260 * p }; };
        body = <g>
            <Branch x={-BX - 45} kind="city" sign="MANILA" f={f} k={0.78} />
            <Branch x={BX + 45} kind="tree" sign="PROBINSYA" f={f} k={0.78} />
            {on(f, t(1)) && <g transform={`translate(0 ${-140 * (1 - land)})`}><Tower x={0} k={0.85} /></g>}
            {on(f, t(0)) && [0, 1, 2, 3].map((i) => <g key={i}>
                <Coin x={flow(i, -1).x} y={flow(i, -1).y} /><Coin x={flow(i, 1).x} y={flow(i, 1).y} /></g>)}
            {A(lab[0], t(2), STRAW)}
        </g>;
    } else if (m === 'promise') {
        const low = act(f, t(3), 10), q = (i: number) => cl(two(f - t(2) - i * 4) / 8);
        body = <g>
            <Branch x={-220} kind="tree" sign="PROBINSYA" f={f} />
            <Column x={-290} h={200 - 90 * low} />
            {on(f, t(1)) && [0, 1].map((i) => on(f, t(1) + i * 6) ? <g key={i} transform={`scale(${1.1 - 0.1 * act(f, t(1) + i * 6, 6)})`}>
                <Factory x={125 + i * 180} k={0.85 - 0.1 * i} dashed f={f} /></g> : null)}
            {on(f, t(2)) && [0, 1, 2].map((i) => q(i) > 0 ? <Person key={i} x={60 + i * 90} h={150} f={f} walk /> : null)}
            {A(lab[0], t(0), INK)}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'thirty') {
        const n = Math.min(30, Math.max(1, Math.round(30 * ez(two(f) / Math.max(8, t(0)))))), snap = act(f, t(2), 8);
        const walk = cl(two(f - t(3)) / 40);
        body = <g>
            <line x1={0} y1={-20} x2={0} y2={-260} stroke={INK} strokeWidth={DW} strokeDasharray="12 10" />
            <text x={-275} y={-330} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={INK}>MANILA</text>
            <text x={285} y={-330} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={INK}>PROBINSYA</text>
            {[0, 1].map((i) => <Factory key={i} x={120 + i * 170} k={0.62} dashed f={f} />)}
            {on(f, t(2)) && <g transform={`translate(${-160 * (1 - snap)} 0)`}>{[0, 1].map((i) => <Factory key={i} x={-300 + i * 180} k={0.66} f={f} />)}</g>}
            {on(f, t(3)) && [0, 1, 2].map((i) => <Person key={i} x={260 - 360 * cl(walk - i * 0.12) + i * 30} h={140} f={f} walk />)}
            <Calendar x={0} y={-300} n={n} flip={idle(f, 4) === 1 && n < 30} />
            {B(lab[1], t(2), STRAW)}
        </g>;
    } else if (m === 'coffee') {
        const lift = act(f, t(2), 8);
        body = <g>
            {pair()}
            <Both f={f} at={t(0)} dx={-60} el={(x, y) => <Cup x={x} y={y - 14 * lift} k={0.95} f={f} />} />
            {on(f, t(1)) && [-1, 1].map((sd) => <Tag key={sd} x={sd * BX + 60} y={-322} text="₱180" k={1.18 - 0.18 * act(f, t(1), 6)} r={sd * 6} />)}
            <Eq y={-90} f={f} at={t(1)} />
            {B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'half') {
        const cut = act(f, t(2), 12), g = 0.6 + 0.5 * act(f, t(4), 10);
        body = <g>
            <Branch x={-BX} kind="city" sign="MANILA" f={f} />
            <Branch x={BX} kind="tree" sign="PROBINSYA" f={f} g={g} />
            <Pay x={-BX + 70} y={-260} k={0.62} text="SAHOD" />
            <Pay x={BX + 70} y={-260} k={0.62} text="SAHOD" cut={on(f, t(0)) ? (on(f, t(2)) ? cut : 0.0001) : 0} />
            {on(f, t(0)) && !on(f, t(2)) && <g transform={`translate(${BX + 70} ${-300 + (idle(f, 4) ? 6 : -6)})`}>
                <circle cx={-14} cy={-30} r={16} fill="none" stroke={INK} strokeWidth={DW + 2} /><circle cx={14} cy={-30} r={16} fill="none" stroke={INK} strokeWidth={DW + 2} />
                <path d="M-6 -16 L18 60 M6 -16 L-18 60" stroke={STRAW} strokeWidth={10} /></g>}
            <PenLoop cx={BX + 134} cy={-246} rx={64} ry={60} f={f} at={t(1)} />
            <PenLoop cx={BX - 63} cy={-270} rx={110} ry={96} f={f} at={t(5)} />
            {A(lab[0], t(0), STRAW)}{B(lab[1], t(4), INK)}
        </g>;
    } else if (m === 'final') {
        const sp = act(f, t(5), 6);
        body = <g>
            {pair()}
            <Both f={f} at={t(1)} dx={-120} el={(x, y) => <Sack x={x} y={y} k={0.8} />} />
            <Both f={f} at={t(2)} dx={-40} el={(x, y) => <Bolt x={x} y={y} k={0.8} />} />
            <Both f={f} at={t(3)} dx={40} el={(x, y) => <Pump x={x} y={y} k={0.75} />} />
            <Eq y={-90} f={f} at={t(0)} />
            {on(f, t(4)) && <Pay x={BX + 60} y={-290} k={0.62} text="SAHOD" />}
            {on(f, t(5)) && <g transform={`translate(${BX + 20} -250) rotate(-10) scale(${1.5 - 0.5 * sp})`}>
                <rect x={-178} y={-62} width={356} height={124} fill={WHITE} stroke={STRAW} strokeWidth={8} />
                <text x={0} y={-10} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} letterSpacing={2} fill={STRAW}>PROVINCIAL</text>
                <text x={0} y={42} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} letterSpacing={2} fill={STRAW}>RATE</text></g>}
            <Q x={0} y={-215} f={f} at={t(6)} size={110} />
            {A(lab[0], t(0), MATCHA)}{B(lab[1], t(5), STRAW)}
        </g>;
    }
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const branchScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'branch' ? <Branches key={key} it={it} f={f} /> : undefined;
