// Before 2028 Ep. 28 (2026-12-02): "Cashier lang, pero 4-year college degree pa rin ang hanap, kahit may +2 taon sa K-12".
// Motif = THE GROCERY CHECKOUT COUNTER with its HIRING: CASHIER board: the requirement on the board climbs to COLLEGE GRAD,
// the K-12 graduate walks up to it and is turned away. Built from the RisoKit drawing kit.
// Scene coordinates: ground line y = 0, x -410..410, up = negative y. Label rows: A at y -600, B at y -510;
// drawings stay below y -470. Purple = the one person the line is about (the HR screener), emphasis only.
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, PenLoop, box, act, on, idle, two, cl, ez,
    INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const HAND = 'Caveat, "Segoe Print", cursive';
const PURPLE = '#6b3fa0';
const RA = -600, RB = -510;
const TOP = -190;   // the counter top

// drop from above onto y1 over `dur` frames starting at `at`
const drop = (f: number, at: number, y1: number, h = 160, dur = 8) => y1 - h * (1 - Math.min(1, Math.pow(cl(two(f - at) / dur), 2)));

// the checkout counter: matcha body, ink conveyor belt with moving slats, the strawberry scanner glass, the register
const Checkout: React.FC<{ x?: number; w?: number; f: number; beam?: number; screen?: string }> = ({ x = 0, w = 800, f, beam = 0, screen = '' }) => {
    const belt = w * 0.6, off = (two(f) * 3) % 40;
    return (
        <g transform={`translate(${x} 0)`}>
            <Shape d={box(-w / 2, -170, w, 170, 8)} fill={MATCHA} plate={STRAW} />
            <rect x={w / 2 - 90} y={-164} width={84} height={160} fill="url(#kitht)" />
            {[-w / 4, 0, w / 4].map((lx) => <line key={lx} x1={lx} y1={-150} x2={lx} y2={-20} stroke={INK} strokeWidth={DW} />)}
            <Shape d={box(-w / 2 - 20, TOP, w + 40, 26, 6)} fill={WHITE} sw={DW + 2} />
            <rect x={-w / 2} y={TOP - 4} width={belt} height={14} fill={INK} />
            {Array.from({ length: Math.ceil(belt / 40) }, (_, i) => {
                const lx = -w / 2 + ((i * 40 + off) % belt);
                return <line key={i} x1={lx} y1={TOP - 2} x2={lx} y2={TOP + 8} stroke={WHITE} strokeWidth={3} />;
            })}
            <g transform={`translate(${-w / 2 + belt + 50} 0)`}>
                <rect x={-44} y={TOP - 12} width={88} height={16} rx={4} fill={STRAW} stroke={INK} strokeWidth={DW} />
                {beam > 0 && beam < 1 && <path d={`M-40 ${TOP - 12} L0 ${TOP - 150} L40 ${TOP - 12} Z`} fill={STRAW} opacity={0.35} />}
                {beam > 0 && beam < 1 && <line x1={-60} y1={TOP - 60} x2={60} y2={TOP - 60} stroke={STRAW} strokeWidth={6} />}
            </g>
            <g transform={`translate(${w / 2 - 80} 0)`}>
                <Shape d={box(-84, TOP - 170, 168, 170, 10)} fill={INK} plate={STRAW} />
                <rect x={-72} y={TOP - 154} width={144} height={62} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
                {screen && <text x={0} y={TOP - 108} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={Math.min(40, 128 / (screen.length * 0.72))} fill={STRAW}>{screen}</text>}
                {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-44 + c * 32} y={TOP - 76 + r * 22} width={24} height={14} rx={3} fill={WHITE} />))}
            </g>
        </g>
    );
};
// the HIRING board on its two posts: line 1 the job (ink), line 2 the requirement (strawberry); strike 0..1 crosses line 2
const Board: React.FC<{ x: number; y?: number; w?: number; l1: string; l2?: string; l2fill?: string; strike?: number; k?: number }> = ({ x, y = TOP, w = 460, l1, l2, l2fill = STRAW, strike = 0, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <rect x={-w / 2 + 40} y={-130} width={14} height={130} fill={INK} /><rect x={w / 2 - 54} y={-130} width={14} height={130} fill={INK} />
        <Shape d={box(-w / 2, -290, w, 170, 10)} fill={WHITE} plate={STRAW} />
        <rect x={-w / 2} y={-290} width={w} height={20} fill={INK} />
        <text x={0} y={-216} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={Math.min(44, (w - 40) / (l1.length * 0.66))} fill={INK}>{l1}</text>
        {l2 && <text x={0} y={-150} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={Math.min(42, (w - 40) / (l2.length * 0.66))} fill={l2fill}>{l2}</text>}
        {strike > 0 && <line x1={-w / 2 + 30} y1={-164} x2={-w / 2 + 30 + (w - 60) * strike} y2={-160} stroke={STRAW} strokeWidth={12} />}
    </g>
);
// a rolled diploma (the college degree): white scroll, strawberry ribbon, a seal
const Diploma: React.FC<{ x: number; y: number; k?: number; r?: number; fill?: string }> = ({ x, y, k = 1, r = 0, fill = WHITE }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d={box(-110, -26, 220, 52, 24)} fill={fill} plate={STRAW} />
        <ellipse cx={-104} cy={0} rx={10} ry={24} fill={WHITE} stroke={INK} strokeWidth={DW} />
        <rect x={-14} y={-28} width={28} height={56} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <path d="M-10 26 l-14 34 l14 -8 l8 12 l6 -36" fill={STRAW} stroke={INK} strokeWidth={DW} />
    </g>
);
// a flat certificate (Senior High diploma / training certificate): header band, seal, two lines
const Cert: React.FC<{ x: number; y: number; k?: number; r?: number; head?: string; band?: string }> = ({ x, y, k = 1, r = 0, head = '', band = MATCHA }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d={box(-120, -170, 240, 170, 8)} fill={WHITE} plate={STRAW} sw={DW + 2} />
        <rect x={-120} y={-170} width={240} height={56} fill={band} stroke={INK} strokeWidth={DW} />
        {head && <text x={0} y={-128} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>{head}</text>}
        <line x1={-90} y1={-80} x2={60} y2={-80} stroke={INK} strokeWidth={DW} /><line x1={-90} y1={-50} x2={20} y2={-50} stroke={INK} strokeWidth={DW} />
        <circle cx={70} cy={-40} r={24} fill={STRAW} stroke={INK} strokeWidth={DW} />
    </g>
);
// a graduation cap on a Person of height h (sits on the head)
const Cap: React.FC<{ x: number; y?: number; h?: number; f: number }> = ({ x, y = 0, h = 200, f }) => {
    const k = h / 200, hy = y - 206 * k;
    return <g transform={`translate(${x} ${hy}) scale(${k})`}>
        <path d="M-44 0 L0 -16 L44 0 L0 16 Z" fill={INK} stroke={INK} strokeWidth={DW} />
        <path d={`M30 4 L${idle(f, 6) ? 36 : 32} 34`} stroke={STRAW} strokeWidth={6} />
    </g>;
};
// the one emphasised person: purple silhouette (the HR screener)
const PurplePerson: React.FC<{ x: number; h?: number; f?: number; lean?: number }> = ({ x, h = 260, f = 0, lean = 0 }) => {
    const k = h / 200, b = idle(f, 5) ? -3 : 0;
    return (
        <g transform={`translate(${x} ${b}) scale(${k}) rotate(${lean})`}>
            <rect x={-20} y={-78} width={16} height={78} fill={INK} /><rect x={4} y={-78} width={16} height={78} fill={INK} />
            <rect x={-30} y={-164} width={60} height={96} rx={18} fill={PURPLE} stroke={INK} strokeWidth={DW} />
            <circle cx={0} cy={-184} r={22} fill={PURPLE} stroke={INK} strokeWidth={DW} />
        </g>
    );
};
// a résumé sheet: photo box, lines; `deg` = a small diploma badge (has a college degree)
const Resume: React.FC<{ x: number; y: number; k?: number; r?: number; deg?: boolean }> = ({ x, y, k = 1, r = 0, deg }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d={box(-70, -96, 140, 96, 6)} fill={WHITE} sw={DW} />
        <rect x={-58} y={-84} width={36} height={40} fill={INK} />
        <line x1={-12} y1={-76} x2={56} y2={-76} stroke={INK} strokeWidth={DW} /><line x1={-12} y1={-56} x2={40} y2={-56} stroke={INK} strokeWidth={DW} />
        <line x1={-58} y1={-26} x2={56} y2={-26} stroke={INK} strokeWidth={3} />
        {deg && <rect x={24} y={-44} width={36} height={18} rx={8} fill={STRAW} stroke={INK} strokeWidth={3} />}
    </g>
);
// a rubber-stamp mark: lands big and settles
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
// a law binder standing on the floor / counter
const Binder: React.FC<{ x: number; y?: number; k?: number; fill: string; l1: string; l2?: string }> = ({ x, y = 0, k = 1, fill, l1, l2 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d={box(-140, -360, 280, 360, 10)} fill={fill} plate={fill === STRAW ? INK : STRAW} />
        <rect x={-140} y={-360} width={36} height={360} fill={INK} />
        <rect x={-90} y={-300} width={214} height={l2 ? 170 : 110} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
        <text x={17} y={-232} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={l1.length > 7 ? 42 : l1.length > 6 ? 50 : 60} fill={INK}>{l1}</text>
        {l2 && <text x={17} y={-162} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={56} fill={STRAW}>{l2}</text>}
    </g>
);
const Coin: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}><circle r={26} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text y={11} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={34} fill={WHITE}>₱</text></g>
);
const Q: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 150 }) =>
    on(f, at) ? <text x={x} y={y + (idle(f, 4) ? -4 : 0)} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.15 - 0.15 * act(f, at, 6))} fill={STRAW} stroke={INK} strokeWidth={3}>?</text> : null;
const Big: React.FC<{ x: number; y: number; text: string; f: number; at: number; size?: number; fill?: string }> = ({ x, y, text, f, at, size = 110, fill = STRAW }) =>
    on(f, at) ? <text x={x} y={y} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.1 - 0.1 * act(f, at, 6))} fill={fill}>{text}</text> : null;
// a grocery item on the belt (a can)
const Can: React.FC<{ x: number; y: number }> = ({ x, y }) => (
    <g transform={`translate(${x} ${y})`}><Shape d={box(-30, -70, 60, 70, 8)} fill={STRAW} sw={DW} /><rect x={-30} y={-50} width={60} height={22} fill={WHITE} stroke={INK} strokeWidth={DW} /></g>
);

// THE SCENE (it.color = mode, steps = frames from the clip start)
//  scan     the checkout from frame 0, a can rides the belt · [0] the board's requirement turns COLLEGE GRAD + label A · [1] the scanner beeps on
//           the item: it is a rolled diploma · [2] two strawberry "11" "12" blocks drop beside it + label B · [3] coins spill out (gastos)
//  stairs   the school stairs Grade 7..10 to the checkout at the top · [0] steps 11 + 12 build on · [1] RA 10533 binder · [2] 2013 on it
//           · [3] grads crowd the top step, the one counter stays one + label B
//  filter   the résumé stack counts up from frame 0 · [0] 300 + label A · [1] the HR screener (purple) + COLLEGE GRAD LANG on the board
//           · [2] the no-degree pile feeds the shredder · [3] the list is short + label B
//  ad       [0] the job ad (HIRING CASHIER / AGE LIMIT) is pinned on the board · [1] the RA 10911 binder slides in · [2] AGE LIMIT struck + BAWAL stamp
//  swap     the struck ad from frame 0, the pen moving · [0] PLEASING PERSONALITY written over it · [1] the queue, the purple screener's
//           lens picks · [2] faces tagged + label B · [3] the oldest one struck
//  pay      [0] the applicant walks up to the counter · [1] coins fly from the wallet into a TRAINING certificate + label A · [2] READY stamp
//  sink     the karinderya counter, steam · [0] WANTED board · [1] CULINARY ARTS DEGREE on it + label A · [2] the dishwasher at the sink,
//           plates pile · [3] the queue outside + 50 · [4] label B
//  final    the checkout + board · [0] the K-12 grad walks up with the Senior High diploma · [1] the board says COLLEGE GRAD, a cross
//           · [2] +2 TAON blocks + label A · [3] MINIMUM WAGE on the register + label B · [4] "?"
export const Cashier: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'scan';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW) => txt ? <Label x={0} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK) => txt ? <Label x={0} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    let body: React.ReactNode = null;
    if (m === 'scan') {
        // the item rides the belt from the left to the scanner (x 20) by step 1, then on
        const ride = on(f, t(1)) ? 20 + 120 * act(f, t(1) + 10, 16) : -380 + 400 * ez(two(f) / Math.max(1, t(1)));
        const scan = on(f, t(1)) ? cl(two(f - t(1)) / 10) : 0;
        body = <g>
            <Board x={-150} l1="HIRING: CASHIER" l2={on(f, t(0)) ? 'COLLEGE GRAD' : undefined} />
            <Checkout f={f} beam={scan} screen={on(f, t(1)) ? 'BEEP' : ''} />
            {on(f, t(1)) ? <Diploma x={ride} y={TOP - 40} k={0.8} /> : <Can x={ride} y={TOP - 4} />}
            {on(f, t(2)) && <g>
                {[0, 1].map((i) => <g key={i} transform={`translate(${-330 + i * 120} ${drop(f, t(2) + i * 6, TOP - 6)})`}>
                    <Shape d={box(-52, -100, 104, 100, 8)} fill={STRAW} plate={INK} />
                    <text x={0} y={-30} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={64} fill={WHITE}>{i ? '12' : '11'}</text></g>)}
            </g>}
            {on(f, t(3)) && [0, 1, 2].map((i) => { const p = act(f, t(3) + i * 4, 10); return <Coin key={i} x={-330 + (240 + 46 * i) * p} y={TOP - 150 + 124 * p - 70 * Math.sin(Math.PI * p)} k={0.85} />; })}
            {A(lab[0], t(0))}{B(lab[1], t(2), STRAW)}
        </g>;
    } else if (m === 'stairs') {
        // steps rise left to right; grades 7..10 white, 11 + 12 strawberry built on step 0; the one job on a pillar at the top right
        const sw = 96, sh = 52, x0 = -400;
        const built = (i: number) => (i < 4 ? 1 : act(f, t(0) + (i - 4) * 8, 8));
        const topY = on(f, t(0)) ? -6 * sh : -4 * sh;
        const crowd = on(f, t(3)) ? Math.min(3, 1 + Math.floor(two(f - t(3)) / 6)) : 0;
        const stepX = (i: number) => x0 + i * sw + sw / 2;
        body = <g>
            {Array.from({ length: 6 }, (_, i) => {
                const b = built(i); if (b <= 0) return null;
                const yy = -(i + 1) * sh;
                return <g key={i} transform={`translate(0 ${-30 * (1 - b)})`}>
                    <Shape d={box(x0 + i * sw, yy, sw, (i + 1) * sh, 4)} fill={i < 4 ? WHITE : STRAW} plate={i < 4 ? STRAW : INK} sw={DW + 2} />
                    <text x={stepX(i)} y={yy + 42} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={40} fill={i < 4 ? INK : WHITE}>{i + 7}</text>
                </g>;
            })}
            {/* the one job: a small checkout stand on a pillar beside the top step */}
            <g transform="translate(300 0)">
                <rect x={-30} y={topY} width={60} height={-topY} fill={INK} />
                <g transform={`translate(0 ${topY})`}>
                    <Shape d={box(-100, -110, 200, 110, 8)} fill={MATCHA} plate={STRAW} />
                    <rect x={-90} y={-160} width={180} height={52} fill={WHITE} stroke={INK} strokeWidth={DW} />
                    <text x={0} y={-118} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={INK}>1 JOB</text>
                </g>
            </g>
            {/* the student climbing from frame 0, then the grads crowd the top steps */}
            {crowd === 0 && (() => {
                const n = on(f, t(0)) ? 4 + 2 * act(f, t(0), 24) : 3.6 * ez(two(f) / 60);
                const i = Math.min(5, Math.floor(n));
                return <g><Person x={stepX(i)} y={-(i + 1) * sh} h={150} f={f} walk /><Cap x={stepX(i)} y={-(i + 1) * sh} h={150} f={f} /></g>;
            })()}
            {crowd > 0 && Array.from({ length: crowd }, (_, j) => { const i = 5 - j; return <g key={j}>
                <Person x={stepX(i)} y={-(i + 1) * sh} h={140} f={f + j * 3} /><Cap x={stepX(i)} y={-(i + 1) * sh} h={140} f={f} /></g>; })}
            {on(f, t(1)) && <g transform={`translate(${-60 * (1 - act(f, t(1), 8))} 0)`}><Binder x={-250} y={-250} k={0.6} fill={MATCHA} l1="RA 10533" l2={on(f, t(2)) ? '2013' : undefined} /></g>}
            {B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'filter') {
        const n = on(f, t(0)) ? Math.round(300 * ez(two(f - t(0)) / 24)) : Math.round(40 * ez(two(f) / 20));
        const cut = act(f, t(2), 20);
        const stackH = 9 * (1 - 0.7 * cut);
        body = <g>
            <Board x={220} y={0} l1="HIRING" l2={on(f, t(1)) ? 'COLLEGE GRAD' : undefined} w={380} />
            {/* the résumé stack */}
            <g transform="translate(-300 0)">
                {Array.from({ length: Math.max(1, Math.round(stackH)) }, (_, i) => <Resume key={i} x={(i % 2) * 8} y={-i * 30} k={1.2} r={(i % 3) - 1} deg={i % 3 === 0} />)}
                <text x={0} y={-stackH * 30 - 140} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={84} fill={STRAW}>{on(f, t(2)) ? '' : n}</text>
            </g>
            {/* the HR screener (purple) feeding the shredder */}
            {on(f, t(1)) && <g>
                <g transform="translate(-130 0)"><Shape d={box(-70, -120, 140, 120, 8)} fill={INK} plate={STRAW} />
                    <rect x={-50} y={-128} width={100} height={12} fill={WHITE} />
                    {on(f, t(2)) && [0, 1, 2, 3].map((i) => <line key={i} x1={-30 + i * 20} y1={-100} x2={-30 + i * 20} y2={-100 + 70 * cl(two(f - t(2) - i * 2) / 10)} stroke={WHITE} strokeWidth={8} />)}
                </g>
                <PurplePerson x={-10} h={250} f={f} lean={on(f, t(2)) ? -6 : 0} /></g>}
            {on(f, t(1)) && !on(f, t(2)) && (() => { const q = cl((two(f - t(1)) % 24) / 12); return <Resume x={-300 + 250 * q} y={-280 + 60 * q - 50 * Math.sin(Math.PI * q)} k={1.1} r={-14 + 24 * q} deg={Math.floor((f - t(1)) / 24) % 2 === 0} />; })()}
            {on(f, t(2)) && cut < 1 && [0, 1].map((i) => { const p = cl(two(f - t(2) - i * 6) / 10); return p < 1 ? <Resume key={i} x={-300 + 170 * p} y={-230 + 100 * p} k={1.0} r={20} /> : null; })}
            {A(lab[0], t(0))}{B(lab[1], t(3), INK)}
        </g>;
    } else if (m === 'ad' || m === 'swap') {
        const pinned = m === 'swap' ? 1 : act(f, t(0), 8);
        const struck = m === 'swap' ? 1 : act(f, t(2), 8);
        const typed = m === 'swap' ? cl(two(f - t(0)) / 26) : 0;
        const w1 = 'PLEASING', w2 = 'PERSONALITY', nn = Math.ceil((w1.length + w2.length) * typed);
        const s1 = m === 'swap' && on(f, t(0)) ? w1.slice(0, nn) : '', s2 = m === 'swap' && on(f, t(0)) ? w2.slice(0, Math.max(0, nn - w1.length)) : '';
        const penX = m === 'swap' ? (on(f, t(0)) ? (nn <= w1.length ? -110 + 220 * nn / w1.length : -130 + 260 * (nn - w1.length) / w2.length) : -60 + (idle(f, 6) ? 20 : -20)) : 0;
        const penY = m === 'swap' && nn > w1.length ? 370 : 316;
        // the job ad: a poster taped on the wall
        const ax0 = m === 'ad' ? -120 : -170;
        const Ad = <g transform={`translate(${ax0} ${-440 + (1 - pinned) * -60})`}>
            <Shape d={box(-210, 0, 420, 420, 10)} fill={WHITE} plate={STRAW} />
            <rect x={-210} y={0} width={420} height={70} fill={STRAW} stroke={INK} strokeWidth={DW} />
            <text x={0} y={50} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={46} fill={WHITE}>HIRING</text>
            <text x={0} y={124} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={50} fill={INK}>CASHIER</text>
            <text x={0} y={186} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={42} fill={INK}>COLLEGE GRAD</text>
            <text x={0} y={248} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={42} fill={struck > 0 ? '#8a8a8a' : INK}>AGE LIMIT</text>
            {struck > 0 && <line x1={-120} y1={234} x2={-120 + 240 * struck} y2={232} stroke={STRAW} strokeWidth={12} />}
            {s1 && <text x={0} y={318} textAnchor="middle" fontFamily={HAND} fontSize={58} fontWeight={700} fill={PURPLE}>{s1}</text>}
            {s2 && <text x={0} y={378} textAnchor="middle" fontFamily={HAND} fontSize={58} fontWeight={700} fill={PURPLE}>{s2}</text>}
            {m === 'swap' && <g transform={`translate(${penX} ${penY}) rotate(30)`}>
                <rect x={-8} y={-70} width={16} height={90} rx={6} fill={STRAW} stroke={INK} strokeWidth={DW} /><path d="M-8 20 L0 44 L8 20 Z" fill={INK} /></g>}
            {[-180, 180].map((tx) => <rect key={tx} x={tx - 26} y={-10} width={52} height={22} fill={MATCHA} transform={`rotate(${tx > 0 ? 12 : -12} ${tx} 0)`} />)}
        </g>;
        if (m === 'ad') {
            body = <g>
                {Ad}
                {on(f, t(1)) && <g transform={`translate(${80 * (1 - act(f, t(1), 8))} 0)`}><Binder x={265} k={0.8} fill={MATCHA} l1="RA 10911" /></g>}
                {on(f, t(0) + 10) && !on(f, t(2) + 8) && (() => { const k = two(f - t(0) - 10), row = on(f, t(2) - 20) ? 2 : Math.floor(k / 20) % 3, q = (k % 20) / 20;
                    return <g transform={`translate(${-120 - 120 + 240 * q} ${-440 + 116 + row * 62}) rotate(30)`}>
                        <rect x={-8} y={-70} width={16} height={90} rx={6} fill={STRAW} stroke={INK} strokeWidth={DW} /><path d="M-8 20 L0 44 L8 20 Z" fill={INK} /></g>; })()}
                <StampMark x={-120} y={-50} text="BAWAL" f={f} at={t(2) + 6} size={50} />
                {A(lab[0], t(1), MATCHA)}{B(lab[1], t(2), STRAW)}
            </g>;
        } else {
            const pick = act(f, t(1), 10);
            body = <g>
                {Ad}
                <g transform="translate(250 0)">
                    {[0, 1, 2].map((i) => {
                        const px = -90 + i * 95, hh = 170 + (i % 2) * 20, tagged = on(f, t(2) + i * 4), out = i === 2 && on(f, t(3)), ok = i === 1;
                        return <g key={i}>
                            <Person x={px} h={hh} f={f + i * 2} />
                            {tagged && <g transform={`translate(${px} ${-hh * 1.04 - 70}) scale(${1.3 - 0.3 * act(f, t(2) + i * 4, 6)})`}>
                                <circle r={30} fill={ok ? MATCHA : STRAW} stroke={INK} strokeWidth={DW} />
                                {ok ? <path d="M-14 0 l10 12 l20 -24" fill="none" stroke={WHITE} strokeWidth={8} strokeLinecap="round" />
                                    : <path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke={WHITE} strokeWidth={8} strokeLinecap="round" />}</g>}
                            {out && <line x1={px - 40} y1={-hh * 0.9} x2={px + 40} y2={-hh * 0.1} stroke={STRAW} strokeWidth={10} />}
                        </g>;
                    })}
                    {on(f, t(1)) && !on(f, t(2)) && <g transform={`translate(${-90 + 190 * pick + (idle(f, 4) ? 6 : -6)} -300)`}>
                        <line x1={34} y1={34} x2={80} y2={80} stroke={INK} strokeWidth={18} strokeLinecap="round" />
                        <circle r={50} fill={WHITE} fillOpacity={0.35} stroke={PURPLE} strokeWidth={SW + 4} /></g>}
                </g>
                {B(lab[1], t(2), STRAW)}
            </g>;
        }
    } else if (m === 'pay') {
        const walk = ez(two(f) / Math.max(10, t(0)));
        const ax = -340 + 140 * walk;
        const cert = act(f, t(1) + 18, 8);
        body = <g>
            <Checkout x={215} w={380} f={f} screen="" />
            <Board x={215} l1="HIRING" w={300} />
            <Person x={ax} h={230} f={f} walk={!on(f, t(0))} />
            <g transform={`translate(${ax + 40} -120)`}><Shape d={box(-30, -22, 60, 44, 6)} fill={INK} plate={STRAW} sw={DW} /></g>
            {on(f, t(1)) && [0, 1, 2, 3].map((i) => {
                const p = cl(two(f - t(1) - i * 4) / 12);
                return p > 0 && p < 1 ? <Coin key={i} x={ax + 40 + (-60 - ax - 40) * p} y={-140 - 150 * Math.sin(Math.PI * p) - 140 * p} k={0.9} /> : null;
            })}
            {on(f, t(1) + 18) && <g transform={`translate(0 ${-30 * (1 - cert)})`}><Cert x={-60} y={-290} k={0.95} head="TRAINING" /></g>}
            <StampMark x={-60} y={-360} text="READY" f={f} at={t(2)} size={44} r={-8} />
            {A(lab[0], t(1))}
        </g>;
    } else if (m === 'sink') {
        const plates = on(f, t(2)) ? Math.min(7, 2 + Math.floor(two(f - t(2)) / 6)) : 2;
        const q = on(f, t(3)) ? Math.min(5, 1 + Math.floor(two(f - t(3)) / 4)) : 0;
        const cx = -190;
        body = <g>
            {/* the dishwasher stands behind the karinderya counter, at the sink */}
            {on(f, t(2)) && <Person x={cx + 165} h={230} f={f} lean={-4} />}
            <g transform={`translate(${cx} 0)`}>
                <Shape d={box(-210, -150, 420, 150, 8)} fill={WHITE} plate={STRAW} />
                <rect x={-210} y={-150} width={420} height={28} fill={INK} />
                {[-140, -30].map((px, i) => <g key={px} transform={`translate(${px} -150)`}>
                    {[-20, 0, 20].map((sx, j) => <path key={sx} d={`M${sx} -70 q${idle(f + i * 3 + j, 6) ? 10 : -10} -18 0 -36`} fill="none" stroke={INK} strokeWidth={DW} />)}
                    <Shape d={box(-50, -60, 100, 60, 10)} fill={i ? MATCHA : STRAW} sw={DW + 2} /></g>)}
                <g transform="translate(70 -150)">
                    <path d="M40 0 V-70 h-34" fill="none" stroke={INK} strokeWidth={10} />
                    {Array.from({ length: plates }, (_, i) => <ellipse key={i} cx={-6} cy={-10 - i * 13} rx={52} ry={11} fill={WHITE} stroke={INK} strokeWidth={DW} />)}
                    {[0, 1, 2].map((i) => <circle key={i} cx={-30 + i * 28} cy={-24 - plates * 13 - (idle(f + i, 4) ? 8 : 0)} r={10} fill="none" stroke={MATCHA} strokeWidth={4} />)}
                </g>
                {on(f, t(1)) && <Diploma x={-60 + 0} y={drop(f, t(1), -190, 120)} k={0.9} r={-6} />}
            </g>
            {/* WANTED board above */}
            {on(f, t(0)) && <g transform={`translate(${cx} ${-60 * (1 - act(f, t(0), 8))})`}>
                <Shape d={box(-210, -460, 420, 150, 10)} fill={WHITE} plate={STRAW} />
                <rect x={-210} y={-460} width={420} height={20} fill={INK} />
                <text x={0} y={-394} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={STRAW}>WANTED:</text>
                <text x={0} y={-336} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={INK}>TAGAHUGAS</text>
            </g>}
            {/* the door frame and the queue outside */}
            <rect x={80} y={-330} width={14} height={330} fill={INK} />
            <rect x={80} y={-330} width={110} height={14} fill={INK} />
            {Array.from({ length: q }, (_, i) => <Person key={i} x={140 + i * 64} h={170 - (i % 2) * 14} f={f + i * 2} />)}
            {on(f, t(3)) && <Big x={270} y={-290} text="50" f={f} at={t(3)} size={110} />}
            {A(lab[0], t(1))}{B(lab[1], t(4), INK)}
        </g>;
    } else if (m === 'final') {
        const walk = on(f, t(0)) ? act(f, t(0), 24) : 0;
        const pre = ez(two(f) / Math.max(10, t(0))), back = on(f, t(1)) ? 60 * act(f, t(1) + 10, 14) : 0, gx = -440 + 90 * pre + 120 * walk - back;
        const lift = on(f, t(2)) ? 90 * act(f, t(2) + 8, 8) : 0;
        body = <g>
            <Board x={40} l1="HIRING: CASHIER" l2="COLLEGE GRAD" w={420} />
            <Checkout x={150} w={500} f={f} screen="" />
            {on(f, t(2)) && [0, 1].map((i) => <g key={i} transform={`translate(${gx - 46 + i * 92} ${drop(f, t(2) + i * 4, 0)})`}>
                <Shape d={box(-44, -90, 88, 90, 8)} fill={STRAW} plate={INK} />
                <text x={0} y={-26} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={54} fill={WHITE}>{i ? '12' : '11'}</text></g>)}
            <g transform={`translate(0 ${-lift})`}>
                <Person x={gx} h={220} f={f} walk={walk < 1} lean={on(f, t(1)) ? -5 : 0} />
                <Cap x={gx} h={220} f={f} />
                {on(f, t(0)) && <Cert x={gx + 70} y={-110 - (on(f, t(1)) && !on(f, t(2) + 8) ? (idle(f, 8) ? 70 : 30) : 0)} k={0.5} r={-8} head="SHS" />}
                {on(f, t(1)) && <g transform={`translate(${gx} -300) scale(${1.4 - 0.4 * act(f, t(1), 6)})`}>
                    <circle r={44} fill={STRAW} stroke={INK} strokeWidth={SW} />
                    <path d="M-20 -20 L20 20 M20 -20 L-20 20" stroke={WHITE} strokeWidth={12} strokeLinecap="round" /></g>}
            </g>
            {on(f, t(3)) && <g transform={`translate(330 ${TOP - 190}) scale(${1.2 - 0.2 * act(f, t(3), 6)})`}>
                <line x1={0} y1={60} x2={0} y2={0} stroke={INK} strokeWidth={DW} />
                <path d="M-70 0 h140 v-60 h-140 Z" fill={STRAW} stroke={INK} strokeWidth={DW} />
                <text x={0} y={-16} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={44} fill={WHITE}>₱MIN</text></g>}
            <Q x={-340} y={-370} f={f} at={t(4)} size={150} />
        </g>;
        body = <g>{body}{A(lab[0], t(2))}{B(lab[1], t(3), STRAW)}</g>;
    }
    void PenLoop; void Big; void Diploma;
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const cashierScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'cashier' ? <Cashier key={key} it={it} f={f} /> : undefined;
