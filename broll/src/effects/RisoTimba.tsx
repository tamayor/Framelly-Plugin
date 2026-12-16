// Before 2028 special "el-nino-timba-solution" (2026-12-15): "Timba raw ang sagot sa El Niño".
// Motif = THE BARANGAY RAINWATER TANK and THE TIMBA (bucket): the tank the law promised in 1989 stays a dashed outline on paper,
// the family ends up with its own bucket. Built from the RisoKit drawing kit. No blue in the palette: water = white with ink
// outlines and the halftone, rain = ink strokes.
// Scene coordinates: ground line y = 0, x -410..410, up = negative y. Label rows: A at y -600, B at y -510; drawings stay below y -470.
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, box, act, on, idle, two, cl, ez, rnd, INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const PURPLE = '#6b3fa0';
const RA = -600, RB = -510;

// the timba: a strawberry bucket with a handle; `lvl` 0..1 water inside (white with ink rim lines)
const Bucket: React.FC<{ x: number; y?: number; k?: number; lvl?: number; r?: number; tag?: string }> = ({ x, y = 0, k = 1, lvl = 0, r = 0, tag }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <path d="M-56 -110 Q0 -190 56 -110" fill="none" stroke={INK} strokeWidth={DW + 1} />
        <Shape d="M-64 -110 L64 -110 L50 0 L-50 0 Z" fill={STRAW} plate={INK} />
        {lvl > 0 && <path d={`M${-62 + 2} ${-110 + 12} L${62 - 2} ${-110 + 12}`} stroke={WHITE} strokeWidth={10} opacity={Math.min(1, lvl * 2)} />}
        <rect x={-64} y={-118} width={128} height={12} rx={4} fill={WHITE} stroke={INK} strokeWidth={DW} />
        {tag && <g transform="translate(40 -60) rotate(12)"><rect x={-4} y={-22} width={tag.length * 20 + 18} height={40} fill={WHITE} stroke={INK} strokeWidth={DW} />
            <text x={6} y={8} fontFamily={ARIAL} fontWeight={700} fontSize={30} fill={STRAW}>{tag}</text></g>}
    </g>
);
// the rainwater tank on a stand: `draw` 0..1 = the dashed outline traced on (paper only), `solid` = built; `lvl` 0..1 water
const Tank: React.FC<{ x: number; y?: number; k?: number; draw?: number; solid?: boolean; lvl?: number; tap?: boolean }> = ({ x, y = 0, k = 1, draw = 1, solid = false, lvl = 0, tap = true }) => {
    const per = 2 * (180 + 200);
    return (
        <g transform={`translate(${x} ${y}) scale(${k})`}>
            {[-70, 70].map((lx) => <rect key={lx} x={lx - 8} y={-110} width={16} height={110} fill={INK} opacity={solid ? 1 : draw} />)}
            {solid ? <Shape d={box(-90, -310, 180, 200, 20)} fill={WHITE} plate={MATCHA} />
                : <path d={box(-90, -310, 180, 200, 20)} fill="none" stroke={MATCHA} strokeWidth={SW} pathLength={per}
                    strokeDasharray={draw < 1 ? `${per * draw} ${per}` : '18 14'} />}
            {solid && lvl > 0 && <rect x={-84} y={-116 - 188 * lvl} width={168} height={188 * lvl} fill="url(#kitht)" opacity={0.5} />}
            {tap && <path d="M60 -130 h34 v22" fill="none" stroke={INK} strokeWidth={DW + 2} opacity={solid ? 1 : draw} />}
        </g>
    );
};
// a small barangay house: walls, roof
const House: React.FC<{ x: number; k?: number; fill?: string }> = ({ x, k = 1, fill = WHITE }) => (
    <g transform={`translate(${x} 0) scale(${k})`}>
        <Shape d={box(-80, -150, 160, 150, 4)} fill={fill} plate={STRAW} />
        <Shape d="M-100 -146 L0 -230 L100 -146 Z" fill={INK} />
        <rect x={-22} y={-80} width={44} height={80} fill={INK} />
        <rect x={34} y={-120} width={32} height={30} fill={WHITE} stroke={INK} strokeWidth={DW} />
    </g>
);
// the law binder standing on the floor
const Binder: React.FC<{ x: number; y?: number; k?: number; l1: string; l2?: string }> = ({ x, y = 0, k = 1, l1, l2 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d={box(-140, -360, 280, 360, 10)} fill={MATCHA} plate={STRAW} />
        <rect x={-140} y={-360} width={36} height={360} fill={INK} />
        <rect x={-90} y={-300} width={214} height={l2 ? 170 : 110} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
        <text x={17} y={-232} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={l1.length > 7 ? 42 : 52} fill={INK}>{l1}</text>
        {l2 && <text x={17} y={-162} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={56} fill={STRAW}>{l2}</text>}
    </g>
);
// a rain cloud with ink rain strokes falling on twos
const Cloud: React.FC<{ x: number; y: number; f: number; k?: number; rain?: boolean; w?: number }> = ({ x, y, f, k = 1, rain = true, w = 300 }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        {rain && Array.from({ length: 28 }, (_, i) => {
            const rx = -w / 2 + 20 + ((i % 14) * (w - 40)) / 13 + (i >= 14 ? 14 : 0), ph = (two(f) * 11 + i * 53) % 330;
            return <line key={i} x1={rx} y1={40 + ph} x2={rx - 10} y2={84 + ph} stroke={INK} strokeWidth={SW} />;
        })}
        <Shape d={`M${-w / 2} 40 Q${-w / 2} -20 ${-w / 4} -10 Q${-w / 6} -70 ${w / 12} -40 Q${w / 4} -80 ${w / 3} -20 Q${w / 2} -20 ${w / 2} 40 Z`} fill={WHITE} plate={INK} />
    </g>
);
// the drought sun: strawberry disc, rays stepping on twos
const Sun: React.FC<{ x: number; y: number; f: number; k?: number }> = ({ x, y, f, k = 1 }) => (
    <g transform={`translate(${x} ${y}) scale(${k}) rotate(${idle(f, 4) ? 8 : 0})`}>
        {Array.from({ length: 10 }, (_, i) => <line key={i} x1={0} y1={-76} x2={0} y2={-104} stroke={STRAW} strokeWidth={10} transform={`rotate(${i * 36})`} />)}
        <circle r={60} fill={STRAW} stroke={INK} strokeWidth={SW} />
    </g>
);
// cracked dry ground lines (drought)
const Cracks: React.FC<{ x: number; w: number; p: number }> = ({ x, w, p }) => (
    <g opacity={p}>{[0, 1, 2, 3].map((i) => <path key={i} d={`M${x - w / 2 + i * w / 4 + 20} 12 l18 16 l-10 14 l20 10`} fill="none" stroke={INK} strokeWidth={DW} />)}</g>
);
// the agency office box (a small building with a flag)
const Agency: React.FC<{ x: number; y: number; k: number; fill: string }> = ({ x, y, k, fill }) => (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
        <Shape d={box(-30, -44, 60, 44, 4)} fill={fill} sw={DW} />
        <path d="M-34 -44 L0 -64 L34 -44 Z" fill={INK} />
        <rect x={-8} y={-22} width={16} height={22} fill={INK} />
    </g>
);
const Big: React.FC<{ x: number; y: number; text: string; f: number; at: number; size?: number; fill?: string }> = ({ x, y, text, f, at, size = 110, fill = STRAW }) =>
    on(f, at) ? <text x={x} y={y} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.1 - 0.1 * act(f, at, 6))} fill={fill}>{text}</text> : null;
const Q: React.FC<{ x: number; y: number; f: number; at: number; size?: number }> = ({ x, y, f, at, size = 140 }) =>
    on(f, at) ? <text x={x} y={y + (idle(f, 4) ? -4 : 0)} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={size * (1.15 - 0.15 * act(f, at, 6))} fill={STRAW} stroke={INK} strokeWidth={3}>?</text> : null;
const StampMark: React.FC<{ x: number; y: number; text: string; f: number; at: number; r?: number; size?: number; fill?: string }> = ({ x, y, text, f, at, r = -8, size = 44, fill = STRAW }) => {
    if (!on(f, at)) return null;
    const k = 1.5 - 0.5 * act(f, at, 6), w = text.length * size * 0.74 + size;
    return (
        <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
            <rect x={-w / 2} y={-size * 0.95} width={w} height={size * 1.6} fill={WHITE} stroke={fill} strokeWidth={8} />
            <text x={0} y={size * 0.38} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={size} letterSpacing={2} fill={fill}>{text}</text>
        </g>
    );
};

// THE SCENE (it.color = mode, steps = frames from the clip start)
//  law    the RA 6716 binder lands from frame 0 · [0] the year counter 1989 -> 2026 + label A ("37 years") · [1] 1989 on the binder ("batas")
//         · [2] the rainwater tank traced on in dashed matcha beside it ("rainwater tank") + label B
//  rain   the cloud rains from frame 0, the water runs off the ground and away · [0] the runoff streams past an empty tank ("kakulangan")
//         · [1] label A ("tubig-ulan") · [2] "?" ("problema")
//  empty  three barangay houses, each with its dashed tank on paper · [0] 37 YEARS ("37 years") · [1] HINDI NAPONDOHAN stamp + label A
//         · [2] the empty buckets under the taps ("barangay") · [3] one drop, nothing more + label B ("nakaimbak na tubig")
//  pipes  agency offices pop and count from frame 0 · [0] the count runs to 30 + label A · [1] their pipes tangle ("kanya-kanyang")
//         · [2] [3] [4] the outlets BAHA / IRIGASYON / GRIPO · [5] the empty head chair + "?" + label B ("walang iisang namumuno")
//  condo  the condo block from frame 0 · [0] the law sheet pinned on it + label A ("37 years") · [1] the roof tank traced dashed ("water tank")
//         · [2] the sun, cracks, the tank stays empty ("tagtuyot") · [3] a bucket with a price tag lands at the door ("pinabili") · [4] label B
//  back   the person carries the bucket to the tap and back, on a loop, the count rising · [0] label A ("paulit-ulit") · [1] the bucket
//         count jumps ("timba") · [2] the dashed tank with "?" + label B ("pangmatagalang plano") · [3] the sun ("El Niño")
export const Timba: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'law';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW) => txt ? <Label x={0} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK) => txt ? <Label x={0} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    let body: React.ReactNode = null;
    if (m === 'law') {
        const land = act(f, 0, 8);
        const yr = on(f, t(0)) ? Math.round(1989 + 37 * ez(two(f - t(0)) / 20)) : 1989;
        body = <g>
            <g transform={`translate(0 ${-50 * (1 - land)})`}><Binder x={-200} k={0.95} l1="RA 6716" l2={on(f, t(1)) ? '1989' : undefined} /></g>
            <text x={-200} y={-400} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={84} fill={on(f, t(0)) ? STRAW : INK}>{yr}</text>
            {on(f, t(2)) && <Tank x={220} draw={act(f, t(2), 14)} />}
            {on(f, t(2) + 14) && <text x={220} y={-190} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={MATCHA}>?</text>}
            {A(lab[0], t(0))}{B(lab[1], t(2), MATCHA)}
        </g>;
    } else if (m === 'rain') {
        const run = (two(f) * 6) % 120;
        body = <g>
            <Cloud x={-120} y={-420} f={f} w={420} />
            <Tank x={250} draw={1} />
            {/* the runoff: white streams with ink edges running right, off the ground, past the empty tank */}
            {[0, 1, 2].map((i) => <path key={i} d={`M${-330 + i * 40 + run} -10 q40 -10 80 0 t80 0`} fill="none" stroke={INK} strokeWidth={DW} />)}
            {on(f, t(0)) && <g>
                <path d="M-380 -6 H400" stroke={WHITE} strokeWidth={12} />
                {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-360 + ((run * 2 + i * 190) % 760)} -6 l26 0 l-8 -8 M${-334 + ((run * 2 + i * 190) % 760)} -6 l-8 8`} fill="none" stroke={INK} strokeWidth={DW} />)}
            </g>}
            <Q x={250} y={-360} f={f} at={t(2)} size={130} />
            {A(lab[0], t(1))}
        </g>;
    } else if (m === 'empty') {
        const xs = [-270, 0, 270];
        body = <g>
            {xs.map((hx, i) => <g key={i}>
                <House x={hx - 40} k={0.72} />
                <Tank x={hx + 70} k={0.55} draw={1} />
                {on(f, t(2) + i * 4) && <Bucket x={hx + 122} k={0.42 * (1.1 - 0.1 * act(f, t(2) + i * 4, 6))} />}
            </g>)}
            <Big x={0} y={-330} text="37 YEARS" f={f} at={t(0)} size={80} fill={INK} />
            <StampMark x={0} y={-250} text="₱0" f={f} at={t(1)} size={56} />
            {on(f, t(3)) && (() => { const p = cl(two(f - t(3)) / 12) ; return p < 1 ? <path d={`M${270 + 122} ${-70 + 50 * p} q-8 14 0 18 q8 -4 0 -18`} fill={WHITE} stroke={INK} strokeWidth={3} /> : null; })()}
            {A(lab[0], t(1))}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'pipes') {
        // 30 agency offices in a 10 x 3 grid at y -440..-280; count from frame 0 (slow) and to 30 on step 0
        const n = on(f, t(0)) ? Math.min(30, Math.round(6 + 24 * ez(two(f - t(0)) / 18))) : Math.min(6, Math.floor(two(f) / 6));
        const tangle = act(f, t(1), 12);
        const outs = [['BAHA', -300], ['IRIGASYON', -50], ['GRIPO', 190]] as const;
        body = <g>
            {Array.from({ length: n }, (_, i) => {
                const c = i % 10, r = Math.floor(i / 10), ax = -360 + c * 80, ay = -380 + r * 70;
                return <g key={i}>
                    {tangle > 0 && <path d={`M${ax} ${ay} C${ax + 60 * (rnd(i) - 0.5)} ${ay + 120} ${outs[i % 3][1] + 80 * (rnd(i + 9) - 0.5)} -260 ${outs[i % 3][1]} -170`}
                        fill="none" stroke={INK} strokeWidth={3} strokeDasharray={`${600 * tangle} 600`} />}
                    <Agency x={ax} y={ay} k={0.95} fill={i % 3 === 0 ? MATCHA : i % 3 === 1 ? WHITE : STRAW} />
                </g>;
            })}
            <text x={330} y={-470} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={70} fill={STRAW}>{n}</text>
            {outs.map(([w, ox], i) => on(f, t(2 + i)) && <g key={w} transform={`translate(${ox} 0) scale(${1.1 - 0.1 * act(f, t(2 + i), 6)})`}>
                <path d="M0 -170 V-120 h20 v18" fill="none" stroke={INK} strokeWidth={DW + 4} />
                <rect x={-w.length * 13 - 10} y={-96} width={w.length * 26 + 20} height={52} fill={WHITE} stroke={INK} strokeWidth={DW} />
                <text x={0} y={-58} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={36} fill={INK}>{w}</text>
            </g>)}
            {/* the empty head chair */}
            {on(f, t(5)) && <g transform={`translate(0 ${-30 * (1 - act(f, t(5), 8))})`}>
                <g transform="translate(330 -10)"><Shape d={box(-40, -130, 80, 70, 8)} fill={PURPLE} sw={DW} /><Shape d={box(-46, -64, 92, 20, 4)} fill={PURPLE} sw={DW} />
                    <rect x={-40} y={-44} width={10} height={44} fill={INK} /><rect x={30} y={-44} width={10} height={44} fill={INK} /></g>
                <Q x={330} y={-170} f={f} at={t(5)} size={110} />
            </g>}
            {A(lab[0], t(0))}{B(lab[1], t(5), PURPLE)}
        </g>;
    } else if (m === 'condo') {
        const dry = act(f, t(2), 10);
        body = <g>
            {/* the condo block: tall, windows, the roof at y -380 */}
            <g transform="translate(-120 0)">
                <Shape d={box(-170, -380, 340, 380, 6)} fill={WHITE} plate={STRAW} />
                {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={-130 + c * 100} y={-350 + r * 80} width={60} height={46} fill={(r + c) % 3 ? WHITE : INK} stroke={INK} strokeWidth={DW} />))}
                <rect x={-30} y={-60} width={60} height={60} fill={INK} />
                {on(f, t(1)) && <Tank x={90} y={-380} k={0.42} draw={act(f, t(1), 14)} tap={false} />}
                {on(f, t(0)) && <g transform={`translate(-150 -300) rotate(-6) scale(${1.15 - 0.15 * act(f, t(0), 6)})`}>
                    <rect x={-50} y={-60} width={100} height={124} fill={WHITE} stroke={INK} strokeWidth={DW} />
                    <rect x={-50} y={-60} width={100} height={28} fill={MATCHA} />
                    <text x={0} y={-38} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={22} fill={WHITE}>BATAS</text>
                    <text x={0} y={20} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={40} fill={INK}>1989</text></g>}
            </g>
            {on(f, t(2)) && <Sun x={300} y={-400} f={f} k={0.9 * (1.1 - 0.1 * dry)} />}
            <Cracks x={-120} w={400} p={dry} />
            <Person x={160} h={200} f={f} />
            {on(f, t(3)) && <Bucket x={250} y={-160 * (1 - act(f, t(3), 8))} k={0.7} tag="₱" />}
            {A(lab[0], t(0))}{B(lab[1], t(4), STRAW)}
        </g>;
    } else if (m === 'back') {
        // the loop: tap at the left, the house at the right; the person walks over and back every 40 frames
        const cyc = 40, ph = (two(f) % cyc) / cyc, go = ph < 0.5 ? ph * 2 : 2 - ph * 2;
        const px = -230 + 400 * ez(go), trips = 1 + Math.floor(two(f) / cyc) + (on(f, t(1)) ? 3 : 0);
        body = <g>
            <g transform="translate(-330 0)"><rect x={-10} y={-140} width={20} height={140} fill={INK} /><path d="M0 -140 h40 v20" fill="none" stroke={INK} strokeWidth={DW + 4} /></g>
            <House x={300} k={0.85} />
            <path d="M-260 -330 Q30 -440 260 -330" fill="none" stroke={STRAW} strokeWidth={SW} />
            <path d="M260 -330 l-36 -4 M260 -330 l-14 -32" fill="none" stroke={STRAW} strokeWidth={SW} />
            <path d="M-260 -300 Q30 -200 260 -300" fill="none" stroke={STRAW} strokeWidth={SW} strokeDasharray="20 16" />
            <Person x={px} h={180} f={f} walk />
            <Bucket x={px + 40} y={-70} k={0.45} lvl={ph < 0.5 ? 0 : 1} />
            {Array.from({ length: Math.min(6, trips) }, (_, i) => <Bucket key={i} x={200 + (i % 3) * 52 - 60} y={-(Math.floor(i / 3)) * 64} k={0.36} />)}
            {on(f, t(2)) && <g><Tank x={30} y={-150} k={0.5} draw={act(f, t(2), 12)} tap={false} /><Q x={30} y={-210} f={f} at={t(2) + 8} size={80} /></g>}
            {on(f, t(3)) && <Sun x={-300} y={-420} f={f} k={0.7} />}
            {A(lab[0], t(0))}{B(lab[1], t(2), STRAW)}
        </g>;
    }
    void PURPLE;
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const timbaScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'timba' ? <Timba key={key} it={it} f={f} /> : undefined;
