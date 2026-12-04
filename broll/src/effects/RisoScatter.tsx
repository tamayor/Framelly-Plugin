// Before 2028 Ep. 21 "Bakit hindi mapigilan ang online sugal?" (2026-12-02). Motif = THE SLOT-PHONE: a phone whose screen
// is a 3-reel scatter slot (the pocket casino), back in every section in a new state. PAGCOR = the ONE purple figure
// (the referee, palette 2026-11-26: purple = emphasis only); everyone else is black. Built from the RisoKit drawing kit.
// Scene coordinates: ground line y = 0, x -410..410, up = negative y. Label rows: A at y -600, B at y -510;
// drawings stay below y -470.
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, PenLoop, box, act, on, idle, two, cl, ez, rnd,
    INK, PAPER, MATCHA, STRAW, WHITE, ARIAL, SW, DW, PX, PY } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const PURPLE = '#6b3fa0';
const RA = -600, RB = -510;

// ---------------------------------------------------------------- props
const Coin: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <circle r={28} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text y={11} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={32} fill={WHITE}>₱</text>
    </g>
);
const Star: React.FC<{ x: number; y: number; k?: number; fill?: string }> = ({ x, y, k = 1, fill = MATCHA }) => {
    const p = Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 15 : 34, a = -Math.PI / 2 + i * Math.PI / 5; return `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; });
    return <path d={`M${p.join(' L')} Z`} transform={`translate(${x} ${y}) scale(${k})`} fill={fill} stroke={INK} strokeWidth={DW} />;
};
// one reel symbol: 0 = 7, 1 = star (scatter), 2 = peso coin
const Sym: React.FC<{ s: number; x: number; y: number }> = ({ s, x, y }) =>
    s === 0 ? <text x={x} y={y + 30} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={86} fill={STRAW}>7</text>
        : s === 1 ? <Star x={x} y={y} /> : <Coin x={x} y={y} k={0.95} />;

// THE SLOT-PHONE, standing on its base (origin = bottom centre). spin = reels spinning (on twos); dim = screen off;
// stop = the 3 symbols it shows when not spinning; head = the screen header; flash = a strawberry strip across the reels
// (TALO / WIN ...); glow = the 24/7 rays.
type PhoneP = { x?: number; y?: number; k?: number; f: number; spin?: boolean; dim?: boolean; stop?: number[]; head?: string; flash?: string; glow?: boolean; ban?: number; tilt?: number };
const Phone: React.FC<PhoneP> = ({ x = 0, y = 0, k = 1, f, spin = true, dim = false, stop = [1, 1, 1], head = 'SCATTER', flash, glow, ban = 0, tilt = 0 }) => {
    const ph = two(f) / 2;
    return (
        <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${k})`}>
            {glow && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                const a = -Math.PI / 2 + (i - 3.5) * 0.42, r0 = 270 + (idle(f, 4) ? 0 : 14), r1 = r0 + 60;
                return <line key={i} x1={r0 * Math.cos(a)} y1={-240 + r0 * Math.sin(a) * 0.9} x2={r1 * Math.cos(a)} y2={-240 + r1 * Math.sin(a) * 0.9} stroke={STRAW} strokeWidth={10} />;
            })}
            <Shape d={box(-140, -460, 280, 460, 36)} fill={INK} plate={STRAW} />
            <rect x={-118} y={-432} width={236} height={384} rx={14} fill={dim ? '#3a3a3a' : WHITE} stroke={INK} strokeWidth={DW} />
            {!dim && <g>
                <text x={0} y={-386} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={STRAW} letterSpacing={2}>{head}</text>
                {[-74, 0, 74].map((rx, i) => {
                    const s = spin ? Math.floor(ph + i * 2 + rnd(i) * 3) % 3 : stop[i];
                    const j = spin ? (idle(f + i, 2) ? -10 : 10) : 0;
                    return <g key={i}>
                        <rect x={rx - 34} y={-350} width={68} height={140} rx={8} fill={PAPER} stroke={INK} strokeWidth={DW} />
                        <g transform={`translate(0 ${j})`}><Sym s={s} x={rx} y={-280} /></g>
                    </g>;
                })}
                <Shape d={box(-78, -186, 156, 58, 14)} fill={STRAW} sw={DW} />
                <text x={0} y={-143} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>SPIN</text>
                {flash && <g><rect x={-130} y={-316} width={260} height={70} fill={STRAW} stroke={INK} strokeWidth={DW} transform="rotate(-6 0 -281)" />
                    <text x={0} y={-266} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={WHITE} transform="rotate(-6 0 -281)">{flash}</text></g>}
            </g>}
            <rect x={-40} y={-30} width={80} height={8} rx={4} fill={PAPER} />
            {ban > 0 && <g transform={`translate(0 -240) scale(${1.15 - 0.15 * ban})`}>
                <circle r={170} fill="none" stroke={STRAW} strokeWidth={26} />
                <line x1={-120} y1={-120} x2={120} y2={120} stroke={STRAW} strokeWidth={26} />
            </g>}
        </g>
    );
};
// the PAGCOR figure: purple silhouette in a referee's striped shirt with a whistle. arm = right arm raised 0..1
const Ref: React.FC<{ x: number; h?: number; f: number; arm?: number; whistle?: boolean; lean?: number }> = ({ x, h = 300, f, arm = 0, whistle = true, lean = 0 }) => {
    const k = h / 200, b = idle(f, 6) ? -1.5 : 1.5;
    return (
        <g transform={`translate(${x} 0) scale(${k}) rotate(${lean + b * 0.5})`}>
            <rect x={-20} y={-78} width={16} height={78} fill={PURPLE} /><rect x={4} y={-78} width={16} height={78} fill={PURPLE} />
            <rect x={-30} y={-164} width={60} height={96} rx={18} fill={PURPLE} />
            {[-14, 0, 14].map((sx) => <rect key={sx} x={sx - 3} y={-158} width={6} height={84} fill={WHITE} />)}
            <rect x={26} y={-158} width={14} height={66} rx={7} fill={PURPLE} transform={`rotate(${-160 * arm} 33 -152)`} />
            <circle cx={0} cy={-184} r={22} fill={PURPLE} />
            {whistle && <g><path d="M-10 -168 Q0 -140 10 -168" fill="none" stroke={INK} strokeWidth={2} /><rect x={-6} y={-146} width={12} height={8} rx={2} fill={INK} /></g>}
        </g>
    );
};
// a black person with a free colour (Person from the kit is always ink)
const Body: React.FC<{ x: number; h?: number; f?: number; walk?: boolean; lean?: number }> = (p) => <Person {...p} />;
const Q: React.FC<{ x: number; y: number; f: number; at?: number; size?: number }> = ({ x, y, f, at, size = 130 }) =>
    on(f, at) ? <text x={x} y={y + (idle(f, 4) ? -4 : 0)} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.15 - 0.15 * act(f, at, 6))} fill={STRAW}>?</text> : null;
const Big: React.FC<{ x?: number; y: number; f: number; at: number; text: string; size?: number; fill?: string }> = ({ x = 0, y, f, at, text, size = 104, fill = STRAW }) =>
    on(f, at) ? <text x={x} y={y} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.1 - 0.1 * act(f, at, 6))} fill={fill}>{text}</text> : null;
const Bldg: React.FC<{ x: number; w?: number; h?: number; sign: string; f: number; dark?: boolean; lights?: boolean }> = ({ x, w = 300, h = 380, sign, f, dark, lights }) => (
    <g transform={`translate(${x} 0)`}>
        <Shape d={box(-w / 2, -h, w, h, 8)} fill={dark ? INK : WHITE} plate={STRAW} />
        <Shape d={box(-w / 2 - 10, -h - 64, w + 20, 64, 6)} fill={STRAW} sw={DW + 2} />
        <text x={0} y={-h - 18} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={WHITE} letterSpacing={3}>{sign}</text>
        {[0, 1].map((r) => [0, 1, 2].map((c) => <rect key={r * 3 + c} x={-w / 2 + 30 + c * (w - 60) / 3} y={-h + 36 + r * 92} width={(w - 60) / 3 - 18} height={62}
            fill={dark ? '#3a3a3a' : lights && idle(f + r * 3 + c, 4) ? STRAW : PAPER} stroke={INK} strokeWidth={DW} />))}
        <rect x={-46} y={-130} width={92} height={130} fill={dark ? '#3a3a3a' : MATCHA} stroke={INK} strokeWidth={DW} />
    </g>
);
// a coin flying from (x0, y0) to (x1, y1) along an arc, starting on `at`, 12 frames
const Fly: React.FC<{ f: number; at: number; x0: number; y0: number; x1: number; y1: number; dur?: number; k?: number }> = ({ f, at, x0, y0, x1, y1, dur = 12, k = 0.9 }) => {
    if (f < at || f >= at + dur) return null; const p = cl(two(f - at) / dur);
    return <Coin x={x0 + (x1 - x0) * p} y={y0 + (y1 - y0) * p - 140 * Math.sin(p * Math.PI)} k={k} />;
};
const Box: React.FC<{ x: number; y?: number; k?: number }> = ({ x, y = 0, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d={box(-80, -110, 160, 110, 10)} fill={STRAW} plate={INK} />
        <rect x={-40} y={-118} width={80} height={14} rx={5} fill={INK} />
        <text x={0} y={-40} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={48} fill={WHITE}>₱</text>
    </g>
);
const Arrow: React.FC<{ x0: number; x1: number; y: number; p: number; dash?: boolean }> = ({ x0, x1, y, p, dash = true }) => {
    if (p <= 0) return null; const xe = x0 + (x1 - x0) * p, d = x1 > x0 ? 1 : -1;
    return <g><line x1={x0} y1={y} x2={xe} y2={y} stroke={INK} strokeWidth={SW + 2} strokeDasharray={dash ? '22 14' : undefined} />
        {p > 0.9 && <path d={`M${xe - 26 * d} ${y - 22} L${xe + 6 * d} ${y} L${xe - 26 * d} ${y + 22} Z`} fill={INK} />}</g>;
};
const Window: React.FC<{ x: number; y: number; f: number; x2?: boolean; k?: number }> = ({ x, y, f, x2, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d={box(-110, -80, 220, 160, 10)} fill={WHITE} />
        <rect x={-110} y={-80} width={220} height={34} fill={INK} />
        {[0, 1, 2].map((i) => <circle key={i} cx={-88 + i * 22} cy={-63} r={6} fill={i === 0 ? STRAW : PAPER} />)}
        <Star x={-40} y={10} k={0.9} fill={STRAW} /><rect x={10} y={-10} width={70} height={14} fill={INK} /><rect x={10} y={18} width={50} height={14} fill={INK} />
        {x2 && <g><line x1={-90} y1={-60} x2={90} y2={70} stroke={STRAW} strokeWidth={16} /><line x1={90} y1={-60} x2={-90} y2={70} stroke={STRAW} strokeWidth={16} /></g>}
        {void f}
    </g>
);

// the influencer's ring light: a white ring with ink edges
const Ring: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => (
    <g><circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={34} /><circle cx={x} cy={y} r={r} fill="none" stroke={WHITE} strokeWidth={24} /></g>
);

// THE SCENE (it.color = mode, steps = frames from the clip start; labels A/B from it.text "A|B")
export const Scatter: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'talo';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW) => txt ? <Label x={0} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK) => txt ? <Label x={0} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const swap = (row: number, list: [string, number, string?][]) => {   // the label of a row changes on each word
        const cur = list.filter(([, at]) => f >= at).pop(); if (!cur) return null;
        return <Label key={cur[0]} x={0} y={row} text={cur[0]} s={s} size={44} fill={cur[2] || (row === RA ? STRAW : INK)} f={f} at={cur[1]} />;
    };
    let body: React.ReactNode = null;
    if (m === 'talo') {   // ₱201B lost: the slot-phone spins, two players watch, coins pour out into a pile
        const n = Math.round(201 * ez(two(f - t(0)) / 22)), pile = on(f, t(1)) ? Math.min(9, 1 + Math.floor((f - t(1)) / 4)) : 0;
        body = <g>
            <Body x={-330} h={250} f={f} lean={8} /><Body x={-220} h={220} f={f} lean={6} />
            <Phone x={20} f={f} flash={on(f, t(1)) && idle(f, 6) ? 'TALO' : undefined} />
            {on(f, t(1)) && Array.from({ length: pile }, (_, i) => <Coin key={i} x={250 + (i % 3) * 54 - (Math.floor(i / 3) % 2) * 27} y={-28 - Math.floor(i / 3) * 40} />)}
            {on(f, t(1)) && [0, 1, 2].map((i) => <Fly key={i} f={f} at={t(1) + ((two(f - t(1)) + i * 6) % 18 === 0 ? 0 : 0) + Math.floor((f - t(1)) / 18) * 18 + i * 6} x0={110} y0={-200} x1={300} y1={-60} />)}
            {on(f, t(0)) && <text x={0} y={RA + 25} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={104 * (1.1 - 0.1 * act(f, t(0), 6))} fill={STRAW}>₱{n} BILLION</text>}
            {B(lab[1], t(1))}
        </g>;
    } else if (m === 'pogo') {   // the POGO office shuts; the phone next to it lights up, buhay na buhay
        const shut = act(f, t(0), 8), live = on(f, t(1));
        body = <g>
            <Bldg x={-215} w={330} h={360} sign="POGO" f={f} dark={on(f, t(0))} />
            {on(f, t(0)) && <g transform={`translate(-215 -180) rotate(-14) scale(${1.15 - 0.15 * shut})`}>
                <rect x={-190 + PX} y={-40 + PY} width={380} height={80} fill={INK} /><rect x={-190} y={-40} width={380} height={80} fill={STRAW} />
                <text x={0} y={17} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={50} fill={WHITE} letterSpacing={4}>SARADO</text></g>}
            {!on(f, t(0)) && <Body x={-60 - Math.min(140, two(f) * 3)} h={200} f={f} walk />}
            <Phone x={235} k={0.84} f={f} dim={!live} spin={live} glow={live} head="24/7" />
            {A(lab[0], t(0))}{B(lab[1], t(2), MATCHA)}
        </g>;
    } else if (m === 'bagal') {   // the action bar crawls like a snail while the slot spins at full speed
        const p = 0.04 + 0.0009 * Math.max(0, two(f - t(0)));
        const sx = -360 + two(f) * 0.6;
        body = <g>
            <Phone x={235} k={0.84} f={f} glow />
            {on(f, t(0)) && <g>
                <Shape d={box(-400, -360, 390, 80, 14)} fill={WHITE} />
                <rect x={-392} y={-352} width={374 * p} height={64} rx={10} fill={MATCHA} />
                <text x={-205} y={-300} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={INK}>{Math.round(p * 100)}%</text>
            </g>}
            <g transform={`translate(${sx} 0)`}>
                <ellipse cx={30} cy={-52} rx={52} ry={50} fill={STRAW} stroke={INK} strokeWidth={SW} />
                <path d="M30 -52 m-26 0 a26 26 0 1 1 26 26" fill="none" stroke={INK} strokeWidth={DW} />
                <path d="M-70 0 Q-80 -40 -40 -40 L80 -10 Q100 0 90 0 Z" fill={MATCHA} stroke={INK} strokeWidth={SW} />
                <line x1={-56} y1={-34} x2={-74} y2={-80} stroke={INK} strokeWidth={DW} /><circle cx={-74} cy={-84} r={7} fill={INK} />
            </g>
            {A(lab[0], t(0))}{B(lab[1], t(1))}
        </g>;
    } else if (m === 'ahensya') {   // the agency raises STOP, but a coin from every loss drops into its box
        const arm = act(f, t(0), 8);
        body = <g>
            <Ref x={-300} h={300} f={f} arm={arm} />
            {on(f, t(0)) && <g transform={`translate(-240 ${-400 + (idle(f, 6) ? -3 : 3)})`}>
                <path d="M-40 -96 L40 -96 L96 -40 L96 40 L40 96 L-40 96 L-96 40 L-96 -40 Z" transform="scale(0.62)" fill={STRAW} stroke={INK} strokeWidth={SW} />
                <text y={15} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>STOP</text></g>}
            <Box x={-120} />
            <Phone x={200} k={0.9} f={f} flash={on(f, t(2)) && idle(f, 6) ? 'TALO' : undefined} />
            {on(f, t(1)) && [0, 1, 2, 3, 4, 5, 6].map((i) => <Fly key={i} f={f} at={t(1) + i * 12} x0={140} y0={-230} x1={-120} y1={-110} />)}
            {A(lab[0], t(0))}{B(lab[1], t(1))}
        </g>;
    } else if (m === 'referee') {   // PAGCOR: referee, owner, guard and collector in one purple figure
        const box2 = act(f, t(4), 8);
        body = <g>
            <g transform="translate(-330 0)">
                <Shape d={box(-90, -150, 180, 150, 8)} fill={MATCHA} plate={STRAW} />
                <rect x={-90} y={-150} width={24} height={150} fill={INK} />
                <text x={10} y={-60} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>BATAS</text>
            </g>
            <Ref x={-80} h={330} f={f} arm={on(f, t(1)) && !on(f, t(2)) ? (idle(f, 8) ? 0.25 : 0.1) : 0} />
            {on(f, t(1)) && !on(f, t(2)) && [0, 1, 2].map((i) => <line key={i} x1={-110 - i * 18} y1={-300 + i * 22} x2={-150 - i * 26} y2={-310 + i * 30} stroke={STRAW} strokeWidth={8} />)}
            {on(f, t(2)) && <g><Phone x={210} k={0.78} f={f} /><rect x={-20} y={-215} width={130} height={18} rx={9} fill={PURPLE} transform="rotate(-8 -20 -215)" /></g>}
            <PenLoop cx={210} cy={-190} rx={150} ry={210} f={f} at={on(f, t(4)) ? undefined : t(3)} />
            {on(f, t(4)) && <g><Box x={-210} y={-150 + 20 * (1 - box2)} k={0.8} />
                {[0, 1, 2, 3, 4].map((i) => <Fly key={i} f={f} at={t(4) + 4 + i * 12} x0={160} y0={-250} x1={-210} y1={-240} />)}</g>}
            {swap(RA, [['PAGCOR', t(0), PURPLE], ['REFEREE', t(1), PURPLE], ['REFEREE AT MAY-ARI', t(2), PURPLE]])}
            {swap(RB, [['TAGA-BANTAY', t(3)], ['TAGA-KOLEKTA RIN', t(4), STRAW]])}
        </g>;
    } else if (m === 'egames') {   // the collection jar: the POGO layer drains, e-games coins fill past half, from Filipino bets
        const pogo = 130 * (1 - act(f, t(0), 14)), eg = 250 * act(f, t(1), 34);
        const half = -215;
        body = <g>
            <g transform="translate(-60 0)">
                <Shape d={box(-170, -440, 340, 440, 34)} fill={WHITE} plate={STRAW} />
                <rect x={-150} y={-20 - pogo} width={300} height={pogo} fill={PAPER} stroke={INK} strokeWidth={DW} />
                {pogo > 30 && <text x={0} y={-20 - pogo / 2 + 14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={INK}>POGO</text>}
                {eg > 0 && <rect x={-150} y={-20 - pogo - eg} width={300} height={eg} fill={STRAW} stroke={INK} strokeWidth={DW} />}
                {eg > 70 && <text x={0} y={-20 - pogo - eg / 2 + 14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={WHITE}>E-GAMES</text>}
                {on(f, t(2)) && <g><line x1={-190} y1={half} x2={190} y2={half} stroke={MATCHA} strokeWidth={10} strokeDasharray="20 12" />
                    <text x={-200} y={half + 14} textAnchor="end" fontFamily={SERIF} fontWeight={700} fontSize={48} fill={MATCHA}>½</text></g>}
                <rect x={-180} y={-470} width={360} height={36} rx={10} fill={INK} />
                {!on(f, t(0)) && [0, 1, 2].map((i) => <Fly key={i} f={f} at={i * 14} x0={-300} y0={-520} x1={-20} y1={-200} dur={14} />)}
                {on(f, t(1)) && [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <Fly key={i} f={f} at={t(1) + i * 8} x0={300} y0={-260} x1={20} y1={-300} />)}
            </g>
            {on(f, t(3)) && [0, 1, 2].map((i) => <Body key={i} x={250 + i * 70} h={210 - i * 18} f={f} walk={idle(f, 8) === 0} />)}
            {on(f, t(3)) && [0, 1, 2, 3].map((i) => <Fly key={'b' + i} f={f} at={t(3) + 6 + i * 10} x0={260} y0={-220} x1={-40} y1={-320} />)}
            {swap(RA, [['POGO SARADO', t(0)], ['E-GAMES ANG PUMUNO', t(1)]])}
            {swap(RB, [['MAHIGIT KALAHATI', t(2), MATCHA], ['TAYA NG PILIPINO', t(3)]])}
        </g>;
    } else if (m === 'pocket') {   // then: walk to the casino; now: the casino is in your pocket, 24/7
        const walkP = cl(two(f) / Math.max(1, t(0)));
        if (!on(f, t(1))) body = <g>
            <Bldg x={-180} w={380} h={380} sign="CASINO" f={f} lights={on(f, t(0))} />
            <Body x={330 - 470 * walkP} h={230} f={f} walk={f < t(0)} />
            {swap(RA, [[lab[0], 0]])}
        </g>;
        else {
            const up = act(f, t(2), 10);
            body = <g>
                <Body x={-250} h={300} f={f} />
                <g transform="translate(110 0)">
                    <Phone y={-40 - 100 * up} k={0.72} f={f} glow={on(f, t(3))} head={on(f, t(3)) ? '24/7' : 'SCATTER'} />
                    <Shape d="M-210 -360 L210 -360 L230 0 L-230 0 Z" fill={INK} plate={MATCHA} />
                    <path d="M-190 -340 Q0 -200 190 -340" fill="none" stroke={PAPER} strokeWidth={DW} strokeDasharray="14 10" />
                    <path d="M-200 -20 L-190 -330 M200 -20 L190 -330" fill="none" stroke={PAPER} strokeWidth={DW} strokeDasharray="14 10" />
                    <circle cx={150} cy={-300} r={12} fill={PAPER} stroke={INK} strokeWidth={3} />
                    <path d="M-180 -330 Q0 -210 180 -330 L180 -350 L-180 -350 Z" fill="#2a2a2a" />
                </g>
                {swap(RA, [[lab[1], t(1), MATCHA]])}
                {B('24/7', t(3), STRAW)}
            </g>;
        }
    } else if (m === 'bed') {   // lying in bed at midnight, a few taps, the salary drains
        const left = on(f, t(3)) ? Math.max(0, 5 - Math.floor((f - t(3)) / 6)) : 5;
        body = <g>
            <g transform="translate(-60 0)">
                <Shape d={box(-330, -250, 34, 250, 6)} fill={MATCHA} />
                <Shape d={box(-300, -150, 560, 60, 10)} fill={WHITE} plate={MATCHA} />
                <rect x={-290} y={-90} width={20} height={90} fill={INK} /><rect x={240} y={-90} width={20} height={90} fill={INK} />
                <ellipse cx={-230} cy={-170} rx={60} ry={26} fill={PAPER} stroke={INK} strokeWidth={DW} />
                <circle cx={-220} cy={-206} r={30} fill={INK} />
                <rect x={-190} y={-200} width={300} height={56} rx={24} fill={INK} />
                <rect x={-20} y={-198} width={260} height={54} rx={10} fill={STRAW} stroke={INK} strokeWidth={DW} />
                <g transform={`translate(-150 -300) rotate(${on(f, t(1)) && idle(f, 4) ? 6 : 0})`}><rect x={-6} y={0} width={14} height={90} fill={INK} transform="rotate(30)" /></g>
                <Phone x={-130} y={-260} k={0.36} f={f} spin={on(f, t(1))} glow tilt={160} />
            </g>
            <g transform="translate(260 -330)">
                <Shape d={box(-110, -120, 220, 200, 8)} fill={on(f, t(0)) ? INK : PAPER} />
                <line x1={0} y1={-120} x2={0} y2={80} stroke={WHITE} strokeWidth={DW} /><line x1={-110} y1={-20} x2={110} y2={-20} stroke={WHITE} strokeWidth={DW} />
                {on(f, t(0)) && <path d="M-40 -80 a34 34 0 1 0 30 50 a26 26 0 1 1 -30 -50 Z" fill={PAPER} />}
            </g>
            <g transform="translate(320 0)">
                <Shape d={box(-95, -120, 190, 120, 8)} fill={PAPER} />
                <Shape d={box(-90, -196, 180, 80, 6)} fill={WHITE} plate={STRAW} />
                {Array.from({ length: left }, (_, i) => <rect key={i} x={-50 + i * 4} y={-208 - i * 6} width={100} height={30} rx={4} fill={MATCHA} stroke={INK} strokeWidth={3} />)}
                <text x={0} y={-142} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={STRAW}>SAHOD</text>
            </g>
            {on(f, t(2)) && [0, 1, 2, 3, 4, 5].map((i) => <Fly key={i} f={f} at={t(2) + i * 8} x0={320} y0={-220} x1={-190} y1={-330} />)}
            {A(lab[0], t(0), INK)}{B(lab[1], t(3))}
        </g>;
    } else if (m === 'ewallet') {   // the slot icon is deleted from the e-wallet; web-pay, QR and loan apps still feed the slot
        const gone = act(f, t(0), 10);
        const tiles = [[0, MATCHA], [1, PAPER], [2, MATCHA], [3, PAPER], [4, STRAW], [5, PAPER]] as const;
        body = <g>
            <g transform="translate(-195 0)">
                <Shape d={box(-150, -460, 300, 460, 36)} fill={INK} plate={MATCHA} />
                <rect x={-128} y={-432} width={256} height={384} rx={14} fill={WHITE} />
                <rect x={-128} y={-432} width={256} height={64} rx={14} fill={MATCHA} />
                <text x={0} y={-386} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>E-WALLET</text>
                {tiles.map(([i, c]) => {
                    const x = -78 + (i % 3) * 78, y = -320 + Math.floor(i / 3) * 96;
                    if (i === 4) return gone < 1 ? <g key={i} transform={`translate(${x} ${y + 30}) scale(${1 - gone})`}>
                        <rect x={-30} y={-30} width={60} height={60} rx={12} fill={STRAW} stroke={INK} strokeWidth={DW} />
                        <text y={22} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={58} fill={WHITE}>7</text>
                        {on(f, t(0)) && <g><line x1={-40} y1={-40} x2={40} y2={40} stroke={INK} strokeWidth={10} /><line x1={40} y1={-40} x2={-40} y2={40} stroke={INK} strokeWidth={10} /></g>}
                    </g> : <rect key={i} x={x - 30} y={y} width={60} height={60} rx={12} fill="none" stroke={INK} strokeWidth={DW} strokeDasharray="8 8" />;
                    return <rect key={i} x={x - 30} y={y} width={60} height={60} rx={12} fill={c} stroke={INK} strokeWidth={DW} />;
                })}
                {on(f, t(4)) && <g transform={`translate(0 -116) scale(${1.1 - 0.1 * act(f, t(4), 6)})`}>
                    <rect x={-100} y={-34} width={200} height={68} rx={14} fill={STRAW} stroke={INK} strokeWidth={DW} />
                    <text y={14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>LOAN ₱</text></g>}
            </g>
            <Phone x={250} k={0.66} f={f} />
            <Arrow x0={-30} x1={150} y={-200} p={act(f, t(1), 12)} />
            {on(f, t(3)) && <g transform={`translate(60 -380) scale(${1.1 - 0.1 * act(f, t(3), 6)})`}>
                <rect x={-56} y={-56} width={112} height={112} fill={WHITE} stroke={INK} strokeWidth={DW} />
                {[[-40, -40], [16, -40], [-40, 16]].map(([x, y], i) => <g key={i}><rect x={x} y={y} width={24} height={24} fill={INK} /></g>)}
                {[[0, 0], [-8, 28], [28, 8], [36, 36], [8, -20], [-20, 0]].map(([x, y], i) => <rect key={i} x={x} y={y} width={12} height={12} fill={INK} />)}
            </g>}
            {on(f, t(5)) && [0, 1, 2, 3].map((i) => <Fly key={i} f={f} at={t(5) + i * 8} x0={-60} y0={-160} x1={250} y1={-200} />)}
            {A(lab[0], t(0))}
            {swap(RB, [['PERO LUSOT PA RIN', t(1)], ['WEB-PAY AT QR', t(2)], ['PATI LOAN APP', t(4), STRAW], ['PUWEDENG ITAYA', t(5), STRAW]])}
        </g>;
    } else if (m === 'influencer') {   // the illegal sites get caught; the influencer's demo account always wins
        if (!on(f, t(3))) {
            const net = act(f, t(0), 10);
            body = <g>
                {[[-250, -300], [0, -340], [250, -290], [-130, -130], [140, -120]].map(([x, y], i) => <Window key={i} x={x} y={y + (idle(f + i, 6) ? -3 : 3)} f={f} x2={on(f, t(2))} k={0.85} />)}
                {on(f, t(0)) && <g transform={`translate(0 ${-480 + 470 * net})`}>
                    {Array.from({ length: 9 }, (_, i) => <line key={'v' + i} x1={-380 + i * 95} y1={-460} x2={-380 + i * 95} y2={0} stroke={INK} strokeWidth={DW} />)}
                    {Array.from({ length: 6 }, (_, i) => <line key={'h' + i} x1={-400} y1={-460 + i * 92} x2={400} y2={-460 + i * 92} stroke={INK} strokeWidth={DW} />)}
                    <rect x={-410} y={-470} width={820} height={18} fill={STRAW} stroke={INK} strokeWidth={DW} />
                </g>}
                {A(lab[0], t(1), INK)}{B('ILLEGAL SITE', t(2))}
            </g>;
        } else {
            body = <g>
                <Ring x={-230} y={-300} r={150} />
                <Body x={-230} h={330} f={f} lean={idle(f, 6) ? -3 : 3} />
                <Phone x={150} k={0.88} f={f} spin={idle(f, 20) < 1} stop={[0, 0, 0]} flash={on(f, t(3)) && idle(f, 6) ? 'BIG WIN' : undefined} glow />
                {on(f, t(4)) && <g transform={`translate(150 -260) rotate(-10) scale(${1.12 - 0.12 * act(f, t(4), 6)})`}>
                    <rect x={-200 + PX} y={-44 + PY} width={400} height={88} fill={INK} /><rect x={-200} y={-44} width={400} height={88} fill={WHITE} stroke={INK} strokeWidth={DW} />
                    <text y={16} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={46} fill={STRAW}>DEMO ACCOUNT</text></g>}
                {swap(RA, [['TULOY-TULOY ANG PROMO', t(3)], ['LAGING PANALO', t(5)]])}
            </g>;
        }
    } else if (m === 'affiliate') {   // follower clicks the link, deposits, loses; a cut of every loss goes to the influencer
        const loop = (i: number, base: number) => base + i * 26;
        body = <g>
            <Ring x={-300} y={-290} r={125} />
            <Body x={-300} h={290} f={f} />
            {on(f, t(0)) && !on(f, t(1)) && <g transform={`translate(-170 -420) rotate(-6) scale(${1.1 - 0.1 * act(f, t(0), 6)})`}>
                <Shape d={box(-60, -50, 120, 100, 10)} fill={WHITE} /><Coin x={0} y={0} k={0.9} /></g>}
            <Phone x={20} k={0.72} f={f} flash={on(f, t(4)) && idle(f, 8) ? 'TALO' : undefined} />
            {[0, 1].map((i) => <Body key={i} x={270 + i * 100} h={230 - i * 20} f={f} />)}
            {on(f, t(5)) && <g><path d={`M-200 -380 Q60 ${-600 + (idle(f, 6) ? 6 : 0)} 300 -330`} fill="none" stroke={MATCHA} strokeWidth={10} strokeDasharray="24 14" />
                {[0, 1].map((i) => <rect key={i} x={40 + i * 34} y={-500} width={54} height={30} rx={15} fill="none" stroke={INK} strokeWidth={8} />)}</g>}
            {on(f, t(3)) && [0, 1, 2, 3, 4].map((i) => <Fly key={'d' + i} f={f} at={loop(i, t(3))} x0={280} y0={-230} x1={60} y1={-220} />)}
            {on(f, t(2)) && [0, 1, 2, 3, 4, 5].map((i) => <g key={'c' + i}>{f >= loop(i, t(2)) && f < loop(i, t(2)) + 12 &&
                <g transform={`translate(${-20 - 260 * cl(two(f - loop(i, t(2))) / 12)} ${-200 - 120 * Math.sin(cl(two(f - loop(i, t(2))) / 12) * Math.PI)})`}>
                    <circle r={30} fill={MATCHA} stroke={INK} strokeWidth={DW} /><text y={13} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={36} fill={WHITE}>%</text></g>}</g>)}
            {swap(RA, [[lab[0], t(0)], ['AFFILIATE AGENT', t(1), INK]])}
            {B(lab[1], t(4))}
        </g>;
    } else if (m === 'family') {   // chasing losses: the player hunched over the phone, the house behind him cracks
        const crack = act(f, t(2), 10);
        body = <g>
            <g transform={`translate(-150 0) rotate(${-3 * crack} -150 0)`}>
                <Shape d="M-230 -260 L0 -440 L230 -260 Z" fill={STRAW} plate={INK} />
                <Shape d={box(-200, -262, 400, 262, 6)} fill={WHITE} />
                <Body x={-110} h={200} f={f} /><Body x={0} h={130} f={f} /><Body x={100} h={185} f={f} />
                {on(f, t(2)) && <path d={`M30 -440 L10 -350 L50 -280 L0 -190 L40 -100 L10 0`} fill="none" stroke={INK} strokeWidth={SW + 4} strokeDasharray={`${700 * crack} 700`} />}
            </g>
            <g transform="translate(260 0)">
                <Body x={0} h={250} f={f} lean={22} />
                <Phone x={70} y={-120} k={0.32} f={f} spin glow={idle(f, 8) === 0} />
                {on(f, t(1)) && [0, 1, 2].map((i) => <ellipse key={i} cx={-30 + i * 34} cy={-300 - (i % 2) * 20} rx={34} ry={22} fill="none" stroke={STRAW} strokeWidth={8}
                    transform={`rotate(${two(f) * 6 + i * 60} ${-30 + i * 34} ${-300 - (i % 2) * 20})`} />)}
            </g>
            {on(f, t(3)) && <g transform={`translate(80 ${-140 - 30 * idle(f, 6)}) rotate(-12)`}>
                <Shape d={box(-60, -36, 120, 72, 6)} fill={WHITE} plate={STRAW} /><rect x={-44} y={-16} width={88} height={10} fill={INK} /><rect x={-44} y={6} width={60} height={10} fill={INK} /></g>}
            {A(lab[0], t(0))}{B(lab[1], t(2))}
        </g>;
    } else if (m === 'pawn') {   // the pawnshop counter: heirloom, jewellery, land title; one tap and all of it is gone
        const gone = on(f, t(4)), g = act(f, t(4), 8);
        const it3 = (i: number, at: number, node: React.ReactNode) => on(f, at) && (!gone || g < 1) ?
            <g key={i} transform={`translate(${-230 + i * 170} ${-170}) scale(${gone ? 1 - g : 1.1 - 0.1 * act(f, at, 6)})`}>{node}</g> : null;
        body = <g>
            <Shape d={box(-400, -150, 600, 150, 8)} fill={MATCHA} plate={STRAW} />
            <Shape d={box(-400, -460, 600, 40, 6)} fill={INK} />
            {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-380 + i * 110} y={-420} width={10} height={250} fill={INK} />)}
            {it3(0, t(0), <g><Shape d={box(-60, -80, 120, 80, 8)} fill={STRAW} /><rect x={-60} y={-80} width={120} height={20} fill={INK} /></g>)}
            {it3(1, t(1), <g transform="translate(0 -40)"><circle r={34} fill="none" stroke={INK} strokeWidth={20} /><circle r={34} fill="none" stroke={PAPER} strokeWidth={10} /><path d="M-16 -36 L0 -60 L16 -36 Z" fill={STRAW} stroke={INK} strokeWidth={3} /></g>)}
            {it3(2, t(2), <g><Shape d={box(-60, -110, 120, 110, 4)} fill={WHITE} /><rect x={-40} y={-90} width={80} height={46} fill={MATCHA} stroke={INK} strokeWidth={3} /><rect x={-40} y={-34} width={80} height={10} fill={INK} /></g>)}
            {gone && g >= 1 && [0, 1, 2].map((i) => <rect key={'e' + i} x={-290 + i * 170} y={-290} width={120} height={120} rx={8} fill="none" stroke={STRAW} strokeWidth={DW + 2} strokeDasharray="14 10" />)}
            {on(f, t(0)) && <g transform="translate(-250 -50) rotate(-4)"><rect x={-70} y={-20} width={140} height={44} fill={WHITE} stroke={INK} strokeWidth={DW} /><rect x={-56} y={-6} width={70} height={10} fill={STRAW} /></g>}
            <Phone x={320} k={0.5} f={f} spin={on(f, t(4))} glow={on(f, t(4))} flash={on(f, t(4)) && idle(f, 6) ? 'TALO' : undefined} />
            {on(f, t(4)) && f < t(4) + 10 && <g transform="translate(300 -260)"><circle r={60 + 4 * two(f - t(4))} fill="none" stroke={STRAW} strokeWidth={8} /></g>}
            {A(lab[0], t(0))}{B(lab[1], t(3))}
        </g>;
    } else if (m === 'counsel') {   // PAGCOR's desk: a self-exclusion form and counseling, the slot still spinning behind
        const walk = on(f, t(3)) ? cl(two(f - t(3)) / 30) : 0;
        body = <g>
            <Phone x={300} k={0.64} f={f} glow head="24/7" />
            <Ref x={-300} h={290} f={f} whistle={false} />
            <Shape d={box(-260, -170, 300, 30, 6)} fill={PAPER} />
            <rect x={-240} y={-140} width={18} height={140} fill={INK} /><rect x={10} y={-140} width={18} height={140} fill={INK} />
            <g transform={`translate(${-120 + 40 * act(f, t(0), 8)} -200) rotate(-6)`}>
                <Shape d={box(-60, -80, 120, 110, 6)} fill={WHITE} plate={MATCHA} />
                <rect x={-24} y={-90} width={48} height={20} rx={4} fill={INK} />
                {[0, 1, 2].map((i) => <rect key={i} x={-44} y={-50 + i * 22} width={88 - i * 16} height={8} fill={INK} />)}
            </g>
            {on(f, t(1)) && <g transform={`translate(-150 -390) scale(${1.1 - 0.1 * act(f, t(1), 6)})`}>
                <Shape d="M-70 -50 H70 Q90 -50 90 -30 V20 Q90 40 70 40 H-20 L-50 70 L-40 40 H-70 Q-90 40 -90 20 V-30 Q-90 -50 -70 -50 Z" fill={WHITE} />
                <path d="M0 22 C-40 -6 -30 -40 0 -18 C30 -40 40 -6 0 22 Z" fill={MATCHA} stroke={INK} strokeWidth={3} /></g>}
            <PenLoop cx={-300} cy={-180} rx={90} ry={200} f={f} at={on(f, t(3)) ? undefined : t(2)} />
            {on(f, t(3)) && <Body x={160 - 60 * walk} h={230} f={f} walk={walk < 1} />}
            {swap(RA, [['SELF-EXCLUSION', t(0), PURPLE], ['COUNSELING DAW', t(1), PURPLE]])}
            {B(lab[1], t(3))}
        </g>;
    } else if (m === 'sells') {   // the same purple figure hands the slot-phone over, 24/7
        const give = act(f, t(1), 12);
        body = <g>
            <Ref x={-250} h={310} f={f} arm={0.35} whistle={false} />
            <Body x={250} h={280} f={f} />
            <Phone x={-120 + 250 * give} y={-160 + (idle(f, 6) ? -4 : 4)} k={0.55} f={f} glow />
            <Arrow x0={-110} x1={140} y={-470} p={act(f, t(1), 10)} />
            {on(f, t(0)) && <Big y={RA + 30} f={f} at={t(0)} text="24/7" size={110} />}
            {B(lab[1], t(1))}
        </g>;
    } else if (m === 'illegal') {   // "pag binan, lilipat lang daw sa illegal": the banned phone, players walk to the dark door
        const go = on(f, t(2)) ? cl(two(f - t(2)) / 50) : 0;
        body = <g>
            <Phone x={-230} k={0.78} f={f} ban={act(f, t(1), 6) * (on(f, t(1)) ? 1 : 0)} spin={!on(f, t(1))} />
            <g transform="translate(300 0)">
                <Shape d={box(-90, -340, 180, 340, 8)} fill={INK} plate={STRAW} />
                <circle cx={50} cy={-170} r={10} fill={STRAW} />
                <text x={0} y={-370} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={70} fill={STRAW}>?</text>
            </g>
            {[0, 1, 2].map((i) => <Body key={i} x={-40 + i * 70 + 160 * go} h={200 - i * 14} f={f} walk={on(f, t(2)) && go < 1} />)}
            {on(f, t(2)) && <Arrow x0={-20} x1={180} y={-300} p={act(f, t(2), 12)} />}
            {A(lab[0], t(0), INK)}{B(lab[1], t(3))}
        </g>;
    } else if (m === 'harang') {   // no barrier: ads fly straight in and cash-in slides right through
        body = <g>
            <Phone x={260} k={0.8} f={f} />
            <g transform="translate(-90 0)">
                <Shape d={box(-150, -360, 30, 360, 6)} fill={INK} /><Shape d={box(120, -360, 30, 360, 6)} fill={INK} />
                {on(f, t(0)) && <rect x={-120} y={-250} width={240} height={34} rx={8} fill="none" stroke={STRAW} strokeWidth={DW + 2} strokeDasharray="16 12" />}
            </g>
            {on(f, t(1)) && [0, 1, 2, 3].map((i) => { const p = cl(((two(f - t(1)) + i * 16) % 60) / 60), x = -400 + 600 * p;
                return <g key={i} transform={`translate(${x} ${-400 + i * 40}) rotate(${-8 + i * 5})`}>
                    <Shape d={box(-50, -36, 100, 72, 8)} fill={STRAW} /><path d="M-12 -18 L18 0 L-12 18 Z" fill={WHITE} /></g>; })}
            {on(f, t(2)) && [0, 1, 2, 3].map((i) => <Fly key={i} f={f} at={t(2) + i * 10} x0={-360} y0={-120} x1={200} y1={-150} dur={14} />)}
            {on(f, t(2)) && <g transform="translate(-300 -40)"><Shape d={box(-90, -40, 180, 80, 16)} fill={MATCHA} /><text y={14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>+₱</text></g>}
            {A(lab[0], t(0))}{B(lab[1], t(2))}
        </g>;
    } else if (m === 'final') {   // ₱53B for them, ₱201B industry: a real barrier, or one held loosely?
        const stack = on(f, t(0)) ? Math.min(7, 1 + Math.floor((f - t(0)) / 4)) : 0, bar = act(f, t(1), 12);
        const sag = on(f, t(1)) ? 14 + (idle(f, 6) ? 4 : -4) : 90;
        body = <g>
            <Ref x={-340} h={240} f={f} arm={0.25} />
            {Array.from({ length: stack }, (_, i) => <Coin key={i} x={-220} y={-28 - i * 30} k={1.1} />)}
            <g transform="translate(-20 0)">
                <Shape d={box(-20, -300, 40, 300, 6)} fill={INK} />
                {on(f, t(1)) && <g transform={`rotate(${sag * (1 - bar) + (sag) * bar * 0.2} 0 -260)`}>
                    <rect x={0} y={-276} width={170} height={32} fill={WHITE} stroke={INK} strokeWidth={DW} />
                    {[0, 1, 2].map((i) => <rect key={i} x={20 + i * 52} y={-276} width={26} height={32} fill={STRAW} />)}</g>}
            </g>
            <Phone x={260} k={0.86} f={f} head={on(f, t(2)) ? '₱201B' : 'SCATTER'} glow={on(f, t(2))} />
            <Q x={70} y={-360} f={f} at={t(3)} size={150} />
            {A(lab[0], t(0))}{B(lab[1], t(1))}
        </g>;
    }
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const scatterScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'scatter' ? <Scatter key={key} it={it} f={f} /> : undefined;
