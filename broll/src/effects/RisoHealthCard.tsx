// Before 2028 special "bicam-maifip-40b-philhealth-cut" (2026-12-15): "Mahigit 40 billion sa MAP, halos 17 billion ibinaba ng PhilHealth sa Bicam".
// Motif = THE HEALTH CARD vs THE GUARANTEE LETTER: the automatic benefit (a matcha card) against the paper you queue for at an
// official's office (strawberry GL, purple boss = the one person the line is about). Built from the RisoKit drawing kit.
// Scene coordinates: ground line y = 0, x -410..410, up = negative y. Label rows: A at y -600, B at y -510; drawings stay below y -470.
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, box, act, on, idle, two, cl, ez, INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const PURPLE = '#6b3fa0';
const RA = -600, RB = -510;

// the health card: matcha plastic card, chip, HEALTH CARD caps, ₱ rows; `cut` 0..1 = how much of the right part is cut away
const Card: React.FC<{ x: number; y: number; k?: number; r?: number; cut?: number; w?: number }> = ({ x, y, k = 1, r = 0, cut = 0, w = 360 }) => {
    const ww = w * (1 - 0.4 * cut);
    return (
        <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
            <Shape d={box(-w / 2, -110, ww, 220, 18)} fill={MATCHA} plate={STRAW} />
            <rect x={-w / 2 + 26} y={-86} width={56} height={40} rx={8} fill={WHITE} stroke={INK} strokeWidth={DW} />
            <text x={-w / 2 + 26} y={4} fontFamily={ARIAL} fontWeight={700} fontSize={42} fill={WHITE}>HEALTH</text>
            <text x={-w / 2 + 26} y={52} fontFamily={ARIAL} fontWeight={700} fontSize={42} fill={WHITE}>CARD</text>
            <text x={-w / 2 + 26} y={96} fontFamily={SERIF} fontWeight={700} fontSize={40} fill={WHITE}>{ww > w * 0.8 ? '₱₱₱₱₱' : '₱₱'}</text>
        </g>
    );
};
// the cut-off strip of the card
const Strip: React.FC<{ x: number; y: number; r?: number; w?: number }> = ({ x, y, r = 0, w = 144 }) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
        <Shape d={box(-w / 2, -110, w, 220, 14)} fill={MATCHA} sw={DW + 2} />
        <text x={0} y={14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>₱₱₱</text>
    </g>
);
// scissors, open/closed on twos
const Scissors: React.FC<{ x: number; y: number; f: number; open?: boolean }> = ({ x, y, f, open = true }) => {
    const a = open ? (idle(f, 4) ? 18 : 6) : 2;
    return (
        <g transform={`translate(${x} ${y}) rotate(90)`}>
            <g transform={`rotate(${-a})`}><path d="M0 0 L120 -8 L120 4 Z" fill={WHITE} stroke={INK} strokeWidth={DW} /><circle cx={-34} cy={-10} r={22} fill="none" stroke={STRAW} strokeWidth={10} /></g>
            <g transform={`rotate(${a})`}><path d="M0 0 L120 8 L120 -4 Z" fill={WHITE} stroke={INK} strokeWidth={DW} /><circle cx={-34} cy={10} r={22} fill="none" stroke={STRAW} strokeWidth={10} /></g>
            <circle r={6} fill={INK} />
        </g>
    );
};
const Coin: React.FC<{ x: number; y: number; k?: number }> = ({ x, y, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}><circle r={26} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text y={11} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={34} fill={WHITE}>₱</text></g>
);
// the guarantee letter: white sheet, strawberry GL band, lines, a purple seal (the politician's signature)
const GL: React.FC<{ x: number; y: number; k?: number; r?: number }> = ({ x, y, k = 1, r = 0 }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d={box(-60, -160, 120, 160, 6)} fill={WHITE} plate={STRAW} sw={DW + 1} />
        <rect x={-60} y={-160} width={120} height={40} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text x={0} y={-128} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={30} fill={WHITE}>GL</text>
        <line x1={-42} y1={-96} x2={40} y2={-96} stroke={INK} strokeWidth={3} /><line x1={-42} y1={-74} x2={26} y2={-74} stroke={INK} strokeWidth={3} />
        <circle cx={26} cy={-34} r={18} fill={PURPLE} stroke={INK} strokeWidth={3} />
    </g>
);
// the boss / the official: purple silhouette
const Boss: React.FC<{ x: number; h?: number; f?: number; lean?: number }> = ({ x, h = 240, f = 0, lean = 0 }) => {
    const k = h / 200, b = idle(f, 5) ? -3 : 0;
    return (
        <g transform={`translate(${x} ${b}) scale(${k}) rotate(${lean})`}>
            <rect x={-20} y={-78} width={16} height={78} fill={INK} /><rect x={4} y={-78} width={16} height={78} fill={INK} />
            <rect x={-30} y={-164} width={60} height={96} rx={18} fill={PURPLE} stroke={INK} strokeWidth={DW} />
            <circle cx={0} cy={-184} r={22} fill={PURPLE} stroke={INK} strokeWidth={DW} />
        </g>
    );
};
// the boss's office: a door frame with a nameplate, a strongbox in front (`open` 0..1 lid)
const Office: React.FC<{ x: number; f: number; lid?: number; plate?: string }> = ({ x, f, lid = 0, plate = 'OPISINA' }) => (
    <g transform={`translate(${x} 0)`}>
        <rect x={-150} y={-420} width={16} height={420} fill={INK} /><rect x={134} y={-420} width={16} height={420} fill={INK} />
        <rect x={-150} y={-420} width={300} height={16} fill={INK} />
        <Shape d={box(-120, -470, 240, 56, 6)} fill={WHITE} plate={PURPLE} sw={DW + 1} />
        <text x={0} y={-430} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={34} fill={PURPLE}>{plate}</text>
        <Boss x={40} h={250} f={f} />
        <g transform="translate(-40 0)">
            <Shape d={box(-80, -130, 160, 130, 8)} fill={STRAW} plate={INK} />
            <circle cx={0} cy={-64} r={22} fill={WHITE} stroke={INK} strokeWidth={DW} />
            <line x1={0} y1={-64} x2={idle(f, 6) ? 14 : 10} y2={-78} stroke={INK} strokeWidth={DW} />
            <g transform={`rotate(${-70 * lid} -80 -130)`}><Shape d={box(-84, -146, 168, 18, 4)} fill={STRAW} sw={DW + 1} /></g>
        </g>
    </g>
);
// the hospital billing window with its screen
const Billing: React.FC<{ x: number; screen?: string; ok?: number }> = ({ x, screen = '', ok = 0 }) => (
    <g transform={`translate(${x} 0)`}>
        <Shape d={box(-170, -200, 340, 200, 8)} fill={WHITE} plate={MATCHA} />
        <rect x={-170} y={-200} width={340} height={28} fill={INK} />
        <Shape d={box(-150, -440, 300, 180, 8)} fill={WHITE} plate={STRAW} />
        <rect x={-150} y={-440} width={300} height={44} fill={MATCHA} stroke={INK} strokeWidth={DW} />
        <text x={0} y={-406} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={32} fill={WHITE}>BILLING</text>
        {screen && <text x={0} y={-318} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={70} fill={ok ? MATCHA : STRAW}>{screen}</text>}
        <rect x={-60} y={-214} width={120} height={14} rx={6} fill={INK} />
    </g>
);
const Q: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 140 }) =>
    on(f, at) ? <text x={x} y={y + (idle(f, 4) ? -4 : 0)} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.15 - 0.15 * act(f, at, 6))} fill={STRAW} stroke={INK} strokeWidth={3}>?</text> : null;
const Check: React.FC<{ x: number; y: number; f: number; at: number }> = ({ x, y, f, at }) =>
    on(f, at) ? <g transform={`translate(${x} ${y}) scale(${1.4 - 0.4 * act(f, at, 6)})`}>
        <circle r={44} fill={MATCHA} stroke={INK} strokeWidth={SW} />
        <path d="M-20 0 l14 16 l28 -32" fill="none" stroke={WHITE} strokeWidth={12} strokeLinecap="round" /></g> : null;

// THE SCENE (it.color = mode, steps = frames from the clip start)
//  card   the employee holds the full health card from frame 0 · [0] the scissors cut it ("binawasan") + label A · [1] the cut strip's
//         coins fly into the boss's strongbox ("nagtabi ng pondo") · [2] the lid shuts ("opisina ng boss") + label B
//  right  the billing window, the patient with the card from frame 0 · [0] the card slides into the slot ("karapatan") + label A
//         · [1] ₱0 + a matcha check ("maaasahang sistema") · [2] the GL queue at the official's door appears ("o mananatili") + label B
//         · [3] the queue grows, a "?" ("umaasa")
export const HealthCard: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'card';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW) => txt ? <Label x={0} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK) => txt ? <Label x={0} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    let body: React.ReactNode = null;
    if (m === 'card') {
        const cut = act(f, t(0) + 6, 8);
        const snip = on(f, t(0)) && !on(f, t(0) + 14);
        const cx = -160, cy = -300;
        // the cut strip falls to the floor, then its coins fly to the strongbox
        const fall = act(f, t(0) + 10, 10);
        body = <g>
            <Person x={-340} h={220} f={f} />
            <Office x={250} f={f} lid={on(f, t(2)) ? 1 - act(f, t(2), 6) : on(f, t(1)) ? 1 : 0} plate="BOSS" />
            <Card x={cx} y={cy + (idle(f, 8) ? -3 : 0)} cut={cut} />
            {on(f, t(0) + 10) && !on(f, t(1) + 4) && <Strip x={cx + 180 - 72 + 10} y={cy + 220 * fall} r={18 * fall} />}
            {(snip || (!on(f, t(0)) && f > 4)) && <Scissors x={cx + 36} y={cy - 150 + (on(f, t(0)) ? 40 * act(f, t(0), 8) : 0)} f={f} open={!on(f, t(0) + 8)} />}
            {on(f, t(1)) && [0, 1, 2, 3].map((i) => {
                const p = cl(two(f - t(1) - i * 4) / 12);
                return p > 0 && p < 1 ? <Coin key={i} x={cx + 120 + (210 - cx - 120) * p} y={-110 - 200 * Math.sin(Math.PI * p) - 30 * p} k={0.95} /> : null;
            })}
            {A(lab[0], t(0))}{B(lab[1], t(2), PURPLE)}
        </g>;
    } else if (m === 'right') {
        const slide = ez(two(f) / Math.max(10, t(1) - 6));
        const qn = on(f, t(3)) ? Math.min(4, 2 + Math.floor(two(f - t(3)) / 6)) : 2;
        const qa = act(f, t(2), 8);
        body = <g>
            <Billing x={-210} screen={on(f, t(1)) ? '₱0' : ''} ok={1} />
            <Person x={-360} h={200} f={f} />
            {!on(f, t(1)) && <Card x={-300 + 90 * slide} y={-250 + 40 * slide - (idle(f, 8) ? 3 : 0)} k={0.42} r={-8 + 8 * slide} />}
            <Check x={-20} y={-330} f={f} at={t(1)} />
            {/* the official's door at the right, the GL queue facing it */}
            {on(f, t(2)) && <g transform={`translate(0 ${30 * (1 - qa)})`}>
                <g transform="translate(330 0)">
                    <rect x={-70} y={-380} width={12} height={380} fill={INK} /><rect x={58} y={-380} width={12} height={380} fill={INK} />
                    <rect x={-70} y={-380} width={140} height={12} fill={INK} />
                    <Boss x={0} h={230} f={f} />
                </g>
                {Array.from({ length: qn }, (_, i) => {
                    const px = 220 - i * 72;
                    return <g key={i}><Person x={px} h={170 - (i % 2) * 12} f={f + i * 2} />
                        <GL x={px + 26} y={-150 - (idle(f + i * 3, 6) ? 10 : 0)} k={0.55} r={-6 + i * 4} /></g>;
                })}
            </g>}
            <Q x={150} y={-330} f={f} at={t(3)} size={120} />
            {A(lab[0], t(0), MATCHA)}{B(lab[1], t(2), STRAW)}
        </g>;
    }
    void ez;
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const healthCardScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'hcard' ? <HealthCard key={key} it={it} f={f} /> : undefined;
