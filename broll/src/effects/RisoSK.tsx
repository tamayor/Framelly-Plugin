// Before 2028 Ep. 23 (2026-12-02): "May anti-dynasty law sa SK, pero bakit apelyido pa rin ng politiko ang nakaupo?"
// Motif = THE SK DESK AND ITS NAMEPLATE: the same surname plate ("APELYIDO", a stand-in, never a real family) comes back
// in every section: behind the barrier, on the family board, at the budget, the pa-liga jersey, the ladder to MAYOR.
// Built from the RisoKit drawing kit. Scene coordinates: ground line y = 0, x -410..410, up = negative y.
// Label rows: A at y -600, B at y -510; drawings stay below y -470. Purple = the one official the line is about.
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, Person, PenLoop, box, act, on, idle, two, cl, ez,
    INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW, PX, PY } from './RisoKit';

const SERIF = 'EB Garamond, Georgia, serif';
const PURPLE = '#6b3fa0';
const RA = -600, RB = -510;
const NAME = 'APELYIDO';

// the official (the one purple figure); walk = stepping legs
const Official: React.FC<{ x: number; y?: number; h?: number; f?: number; walk?: boolean }> = ({ x, y = 0, h = 260, f = 0, walk }) => {
    const k = h / 200, b = idle(f, 5) ? -3 : 0, st = walk ? idle(f, 4) : 0;
    return (
        <g transform={`translate(${x} ${y + b}) scale(${k})`}>
            <rect x={-20} y={-78} width={16} height={78} fill={INK} transform={`rotate(${walk ? (st ? 9 : -9) : 0} -12 -78)`} />
            <rect x={4} y={-78} width={16} height={78} fill={INK} transform={`rotate(${walk ? (st ? -9 : 9) : 0} 12 -78)`} />
            <rect x={-30} y={-164} width={60} height={96} rx={18} fill={PURPLE} stroke={INK} strokeWidth={DW} />
            <path d="M-26 -158 L26 -84" stroke={STRAW} strokeWidth={12} />
            <circle cx={0} cy={-184} r={22} fill={PURPLE} stroke={INK} strokeWidth={DW} />
        </g>
    );
};
// the nameplate: strawberry tab (role) + the surname, Arial Bold >= 40 px
const Plate: React.FC<{ x: number; y: number; role?: string; name?: string; k?: number }> = ({ x, y, role = 'SK', name = NAME, k = 1 }) => {
    const w = Math.max(name.length * 30 + 50, 200);
    return (
        <g transform={`translate(${x} ${y}) scale(${k})`}>
            <rect x={-w / 2 + PX} y={-120 + PY} width={w} height={120} fill={STRAW} />
            <rect x={-w / 2} y={-120} width={w} height={120} rx={8} fill={WHITE} stroke={INK} strokeWidth={SW} />
            <rect x={-w / 2} y={-120} width={w} height={50} rx={8} fill={STRAW} stroke={INK} strokeWidth={DW} />
            <text x={0} y={-80} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>{role}</text>
            {name && <text x={0} y={-20} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={44} fill={INK}>{name}</text>}
        </g>
    );
};
// the SK desk: matcha front, white top board, chair back behind; plate on top
const Desk: React.FC<{ x: number; w?: number; role?: string; name?: string; chair?: boolean; sit?: React.ReactNode }> = ({ x, w = 240, role = 'SK', name, chair = true, sit }) => (
    <g transform={`translate(${x} 0)`}>
        {chair && <Shape d={box(-50, -300, 100, 130, 10)} fill={WHITE} plate={STRAW} />}
        {sit}
        <Shape d={box(-w / 2, -170, w, 170, 8)} fill={MATCHA} plate={STRAW} />
        <rect x={w / 2 - 60} y={-164} width={54} height={160} fill="url(#kitht)" />
        <Shape d={box(-w / 2 - 14, -190, w + 28, 24, 6)} fill={WHITE} sw={DW + 2} />
        {name !== undefined && <Plate x={0} y={-24} role={role} name={name} k={0.8} />}
    </g>
);
// a strip on the family board: text strip with its plate; x = 0..1 cross progress, ok = matcha tick
const Tag: React.FC<{ x: number; y: number; text: string; fill: string; f: number; at: number; cross?: number; dim?: boolean; size?: number }> = ({ x, y, text, fill, f, at, cross = 0, dim, size = 44 }) => {
    if (!on(f, at)) return null;
    const w = text.length * size * 0.74 + size * 1.4, h = size * 1.55, k = 1.12 - 0.12 * act(f, at, 6);
    return (
        <g transform={`translate(${x} ${y}) scale(${k})`} opacity={dim ? 0.8 : 1}>
            <rect x={-w / 2 + PX} y={-h / 2 + PY} width={w} height={h} fill={INK} />
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={fill} />
            <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={size} letterSpacing={size * 0.04} fill={WHITE}>{text}</text>
            {cross > 0 && <line x1={-w / 2 + 12} y1={-size * 0.02} x2={-w / 2 + 12 + (w - 24) * cl(cross)} y2={-size * 0.02} stroke={INK} strokeWidth={5} strokeLinecap="round" />}
        </g>
    );
};
// a rubber stamp mark landing big and settling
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
// the ANTI-DYNASTY barrier: two posts, a striped boom and its sign; p = drop progress
const Barrier: React.FC<{ x: number; p: number }> = ({ x, p }) => (
    <g transform={`translate(${x} ${-160 * (1 - p)})`}>
        <rect x={-150} y={-230} width={22} height={230} fill={INK} /><rect x={128} y={-230} width={22} height={230} fill={INK} />
        <Shape d={box(-170, -230, 340, 50, 6)} fill={WHITE} plate={INK} />
        {[-130, -50, 30, 110].map((sx) => <path key={sx} d={`M${sx} -230 h40 l-30 50 h-40 Z`} fill={STRAW} />)}
        <rect x={-170} y={-230} width={340} height={50} rx={6} fill="none" stroke={INK} strokeWidth={SW} />
        <Shape d={box(-120, -360, 240, 116, 8)} fill={STRAW} plate={INK} />
        <text x={0} y={-312} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={42} fill={WHITE}>BAWAL</text>
        <text x={0} y={-264} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={42} fill={WHITE}>DYNASTY</text>
    </g>
);
// a pay envelope with ₱
const Env: React.FC<{ x: number; y: number; k?: number; r?: number }> = ({ x, y, k = 1, r = 0 }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d={box(-70, -46, 140, 92, 6)} fill={WHITE} plate={STRAW} sw={DW + 2} />
        <path d="M-66 -42 L0 8 L66 -42" fill="none" stroke={INK} strokeWidth={DW} />
        <circle cx={0} cy={22} r={18} fill={STRAW} stroke={INK} strokeWidth={DW} />
        <text x={0} y={34} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={30} fill={WHITE}>₱</text>
    </g>
);
// the jersey: white shirt, strawberry trim, surname + number on the back
const Jersey: React.FC<{ x: number; y: number; k?: number; r?: number; num?: string; name?: string }> = ({ x, y, k = 1, r = 0, num = '10', name = NAME }) => (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${k})`}>
        <Shape d="M-80 -300 L-150 -250 L-120 -190 L-100 -200 L-100 0 L100 0 L100 -200 L120 -190 L150 -250 L80 -300 Q0 -270 -80 -300 Z" fill={WHITE} plate={STRAW} />
        <path d="M-80 -300 Q0 -270 80 -300" fill="none" stroke={STRAW} strokeWidth={12} />
        <text x={0} y={name.length > 5 ? -212 : -200} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={name.length > 5 ? 40 : 64} letterSpacing={name.length > 5 ? 0 : 4} fill={INK}>{name}</text>
        <text x={0} y={-60} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={140} fill={STRAW}>{num}</text>
    </g>
);
// basketball hoop on its pole; ball bouncing under it
const Hoop: React.FC<{ x: number; f: number; ball?: boolean }> = ({ x, f, ball = true }) => {
    const ph = (two(f) % 16) / 16, by = -30 - 220 * 4 * ph * (1 - ph);
    return (
        <g transform={`translate(${x} 0)`}>
            <rect x={-12} y={-440} width={24} height={440} fill={INK} />
            <Shape d={box(-10, -470, 170, 120, 6)} fill={WHITE} plate={STRAW} />
            <rect x={40} y={-440} width={70} height={50} fill="none" stroke={STRAW} strokeWidth={DW} />
            <ellipse cx={135} cy={-350} rx={44} ry={10} fill="none" stroke={STRAW} strokeWidth={8} />
            <path d="M95 -348 L110 -300 M135 -340 L135 -296 M175 -348 L160 -300" stroke={INK} strokeWidth={3} />
            {ball && <g transform={`translate(110 ${by})`}><circle r={30} fill={STRAW} stroke={INK} strokeWidth={DW} />
                <path d="M-30 0 H30 M0 -30 V30" stroke={INK} strokeWidth={3} /></g>}
        </g>
    );
};
// the job-training folder gathering dust on a shelf; dust = 0..1
const Training: React.FC<{ x: number; f: number; dust: number }> = ({ x, f, dust }) => (
    <g transform={`translate(${x} 0)`}>
        <rect x={-130} y={-200} width={260} height={20} fill={INK} />
        <rect x={-110} y={-180} width={16} height={180} fill={INK} /><rect x={94} y={-180} width={16} height={180} fill={INK} />
        <g transform="translate(0 -200)">
            <Shape d={box(-110, -250, 220, 250, 8)} fill={MATCHA} plate={STRAW} />
            <rect x={-110} y={-250} width={30} height={250} fill={INK} />
            <rect x={-70} y={-210} width={164} height={150} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
            {[0, 1, 2, 3].map((i) => <line key={i} x1={-48} y1={-176 + i * 34} x2={i % 2 ? 40 : 72} y2={-176 + i * 34} stroke={INK} strokeWidth={DW} />)}
            {dust > 0 && <g>
                <rect x={-110} y={-250} width={220} height={250 * dust} fill="url(#kitht)" />
                <path d={`M-110 -250 q40 ${30 * dust} 0 ${70 * dust} M110 -250 q-40 ${30 * dust} 0 ${70 * dust}`} fill="none" stroke={INK} strokeWidth={3} />
                </g>}
        </g>
    </g>
);
// the gambling den: dark facade, door, SUGALAN sign, an age sign that slams on
const Den: React.FC<{ x: number; f: number; age: number }> = ({ x, f, age }) => (
    <g transform={`translate(${x} 0)`}>
        <Shape d={box(-190, -420, 380, 420, 8)} fill={INK} plate={STRAW} />
        <Shape d={box(-170, -470, 340, 86, 8)} fill={STRAW} plate={INK} />
        <text x={0} y={-412} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={48} letterSpacing={3} fill={WHITE}>SUGALAN</text>
        <rect x={-70} y={-280} width={140} height={280} fill={idle(f, 6) ? WHITE : STRAW} stroke={WHITE} strokeWidth={DW} />
        {[0, 1, 2].map((i) => <g key={i} transform={`translate(${-40 + i * 40} ${-150 + (idle(f + i * 2, 4) ? -6 : 0)}) rotate(${-15 + i * 15})`}>
            <rect x={-18} y={-26} width={36} height={52} rx={4} fill={WHITE} stroke={INK} strokeWidth={3} /></g>)}
        {age > 0 && <g transform={`translate(-130 -250) scale(${1.4 - 0.4 * age}) rotate(-6)`}>
            <Shape d={box(-72, -60, 144, 120, 8)} fill={WHITE} sw={SW} plate={STRAW} />
            <text x={0} y={26} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={80} fill={STRAW}>18+</text></g>}
    </g>
);
// a playing card in a hand-dealt arc (p 0..1)
const Card: React.FC<{ x: number; y: number; r?: number; face?: boolean }> = ({ x, y, r = 0, face }) => (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
        <rect x={-26} y={-36} width={52} height={72} rx={5} fill={face ? WHITE : STRAW} stroke={INK} strokeWidth={DW} />
        {face && <text x={0} y={12} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={36} fill={STRAW}>A</text>}
    </g>
);
// the budget pie: matcha disc; the strawberry 10 % slice pulled out by `out` (0..1) and flown to (tx, ty) by `fly`
const Pie: React.FC<{ x: number; y: number; r: number; out: number; fly: number; tx: number; ty: number }> = ({ x, y, r, out, fly, tx, ty }) => {
    const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * 0.1, mid = (a0 + a1) / 2;
    const p = (a: number) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
    const sx = Math.cos(mid) * 50 * out + (tx - x) * fly, sy = Math.sin(mid) * 50 * out + (ty - y) * fly;
    return (
        <g transform={`translate(${x} ${y})`}>
            <circle cx={PX} cy={PY} r={r} fill={STRAW} />
            <path d={`M0 0 L${p(a1)} A${r} ${r} 0 1 1 ${p(a0)} Z`} fill={MATCHA} stroke={INK} strokeWidth={SW} />
            <path d={`M0 0 L${p(a1)} A${r} ${r} 0 1 1 ${p(a0)} Z`} fill="url(#kitht)" opacity={0.25} />
            <text x={-20} y={30} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={120} fill={WHITE}>₱</text>
            <g transform={`translate(${sx} ${sy}) scale(${1 - 0.35 * fly})`}>
                <path d={`M0 0 L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z`} fill={STRAW} stroke={INK} strokeWidth={SW} />
                {out > 0.5 && <text x={Math.cos(mid) * r * 0.62} y={Math.sin(mid) * r * 0.62 + 14} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={WHITE}>10%</text>}
            </g>
        </g>
    );
};
// a staircase step with a role plate on its riser
const Step: React.FC<{ x: number; top: number; w: number; role: string; lit?: boolean }> = ({ x, top, w, role, lit }) => (
    <g>
        <Shape d={box(x - w / 2, top, w, -top, 6)} fill={lit ? STRAW : WHITE} plate={lit ? INK : STRAW} />
        <text x={x} y={top + 56} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={role.length > 5 ? 40 : 46} fill={lit ? WHITE : INK}>{role}</text>
    </g>
);
// drop from above onto y1 over `dur` frames starting at `at`
const drop = (f: number, at: number, y1: number, h = 160, dur = 8) => y1 - h * (1 - Math.min(1, Math.pow(cl(two(f - at) / dur), 2)));

// THE SCENE (it.color = mode, steps = frames from the clip start)
//  bypass    the official walks in from frame 0, the empty SK desk · [0] the BAWAL DYNASTY barrier drops · [1] a relative steps out
//            beside him · [2] the relative goes round the barrier to the desk, the plate reads APELYIDO + label A · [3] label B
//  family    the official + the empty SK desk · [0] label A (the law) · [1] BAWAL stamp · [2..4] ANAK / KAPATID / APO strips land
//            and are crossed · [5] pen loop round the official
//  loophole  the crossed strips (dim) · [0] dashed fence round them + label A · [1..3] PINSAN / PAMANGKIN / TAUHAN land in matcha
//            · [4] ticks on them + label B
//  budget    the barangay budget pie from frame 0 · [0] the 10 % slice pulls out · [1] label A · [2] it flies to the SK desk · [3] label B
//  honoraria three seats at a long desk · [0] label A · [1] label B · [2..4] an envelope lands at KAGAWAD / SECRETARY / TREASURER
//  liga      the hoop, the ball bouncing from frame 0 · [0] the APELYIDO jersey drops · [1] label A · [2] two more jerseys pile on
//            · [3] the job-training folder gathers dust + label B · [4] the kids run to the court
//  sugalan   the den, cards in the doorway · [0] the 18+ sign slams on + label A · [1] (sign pulse) · [2] the official deals cards to
//            two kids at a small table outside · [3] their table gets its own SUGALAN sign + label B
//  ladder    the steps SK / KAGAWAD / KAPITAN / MAYOR, the youth at the foot · [0] label A · [1] the SK step lights · [2] label B
//            · [3] the relative climbs SK -> MAYOR, the youth left at the foot
export const SKDesk: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const s = it.s || 1, st = it.steps || [], lab = (it.text || '').split('|'), m = it.color || 'bypass';
    const t = (i: number) => (st[i] === undefined ? 99999 : st[i]);
    const A = (txt: string | undefined, at: number, fill = STRAW) => txt ? <Label x={0} y={RA} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    const B = (txt: string | undefined, at: number, fill = INK) => txt ? <Label x={0} y={RB} text={txt} s={s} size={44} fill={fill} f={f} at={at} /> : null;
    let body: React.ReactNode = null;
    if (m === 'bypass') {
        const walk = cl(two(f) / 20), bar = act(f, t(0), 8);
        const go = cl(two(f - t(2)) / 24), seated = go >= 1;
        // relative: beside the official, then an arc over the barrier to the desk
        const rx = -250 + 520 * go, ry = -260 * Math.sin(Math.PI * go);
        body = <g>
            <Desk x={290} name={on(f, t(2)) && seated ? NAME : ''} sit={seated ? <Person x={0} y={-150} h={190} f={f} /> : null} />
            <Official x={-400 + 120 * ez(walk)} h={270} f={f} walk={walk < 1} />
            {on(f, t(0)) && <Barrier x={-20} p={bar} />}
            {on(f, t(1)) && !seated && <g transform={`translate(0 ${ry})`}><Person x={rx} h={200} f={f} walk={on(f, t(2))} /></g>}
            {A(lab[0], t(2), MATCHA)}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'family') {
        const x0 = -20;
        const rows: [string, number][] = [['ANAK', -380], ['KAPATID', -250], ['APO', -120]];
        body = <g>
            <Official x={-330} h={300} f={f} />
            <Desk x={300} w={200} name="" />
            {rows.map(([txt, y], i) => on(f, t(2 + i)) ? <path key={'l' + i} d={`M-300 -200 C-200 -200 -220 ${y} ${x0 - 120} ${y}`} fill="none" stroke={INK} strokeWidth={DW} /> : null)}
            {rows.map(([txt, y], i) => <Tag key={txt} x={x0} y={y} text={txt} fill={STRAW} f={f} at={t(2 + i)} cross={act(f, t(2 + i) + 6, 8)} />)}
            <StampMark x={300} y={-380} text="BAWAL" f={f} at={t(1)} size={56} r={-8} />
            <PenLoop cx={-330} cy={-150} rx={90} ry={190} f={f} at={t(5)} />
            {A(lab[0], t(0), INK)}{B(lab[1], t(1), STRAW)}
        </g>;
    } else if (m === 'loophole') {
        const bad: [string, number][] = [['ANAK', -380], ['KAPATID', -250], ['APO', -120]];
        const ok: [string, number][] = [['PINSAN', -380], ['PAMANGKIN', -250], ['TAUHAN', -120]];
        const fence = act(f, t(0), 8);
        body = <g>
            <Official x={-360} h={260} f={f} />
            {bad.map(([txt, y]) => <Tag key={txt} x={-160} y={y} text={txt} fill={STRAW} f={f} at={0} cross={1} dim size={40} />)}
            {on(f, t(0)) && <g transform={`translate(-160 -250) scale(${1.15 - 0.15 * fence})`}>
                <rect x={-150} y={-200} width={300} height={400} rx={14} fill="none" stroke={STRAW} strokeWidth={8} strokeDasharray="22 14" /></g>}
            {ok.map(([txt, y], i) => <g key={txt}>
                <Tag x={215} y={y} text={txt} fill={MATCHA} f={f} at={t(1 + i)} size={40} />
                {on(f, t(4) + i * 4) && <path d={`M2 ${y - 4} l14 16 l28 -34`} fill="none" stroke={MATCHA} strokeWidth={12} strokeDasharray={`${90 * act(f, t(4) + i * 4, 6)} 200`} />}
            </g>)}
            {A(lab[0], t(0), STRAW)}{B(lab[1], t(4), MATCHA)}
        </g>;
    } else if (m === 'budget') {
        const out = act(f, t(0), 8), fly = act(f, t(2), 14);
        body = <g>
            <Desk x={290} w={240} name={NAME} />
            <Pie x={-160} y={-220} r={200} out={out} fly={fly} tx={250} ty={-240} />
            {A(lab[0], t(1), MATCHA)}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'honoraria') {
        const seats: [string, number][] = [['KAGAWAD', -262], ['SECRETARY', 0], ['TREASURER', 262]];
        body = <g>
            {seats.map(([r, x]) => <g key={r}><Shape d={box(x - 56, -310, 112, 130, 10)} fill={WHITE} plate={STRAW} /><Person x={x} y={-150} h={190} f={f + x} /></g>)}
            <Shape d={box(-400, -170, 800, 170, 8)} fill={MATCHA} plate={STRAW} />
            <Shape d={box(-410, -190, 820, 24, 6)} fill={WHITE} sw={DW + 2} />
            {seats.map(([r, x], i) => {
                const w = r.length * 30 + 28, y = i === 1 ? -74 : -150;
                return <g key={'p' + r}><rect x={x - w / 2} y={y} width={w} height={60} rx={6} fill={WHITE} stroke={INK} strokeWidth={DW} />
                    <text x={x} y={y + 44} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} fill={INK}>{r}</text></g>;
            })}
            {seats.map(([r, x], i) => on(f, t(2 + i)) ? <Env key={'e' + r} x={x} y={drop(f, t(2 + i), -236, 200)} k={0.9} r={i % 2 ? 5 : -5} /> : null)}
            {A(lab[0], t(0), INK)}{B(lab[1], t(1), STRAW)}
        </g>;
    } else if (m === 'liga') {
        const kid = on(f, t(4));
        body = <g>
            <Hoop x={-370} f={f} ball={!kid} />
            {on(f, t(2)) && <Jersey x={-40} y={drop(f, t(2), -6, 120)} k={0.95} r={-8} num="22" name="LMR" />}
            {on(f, t(2) + 6) && <Jersey x={20} y={drop(f, t(2) + 6, -2, 120)} k={0.95} r={6} num="22" name="LMR" />}
            {on(f, t(0)) && <Jersey x={-10} y={drop(f, t(0), 0, 160)} k={1.05} num="22" name="LMR" />}
            <Training x={300} f={f} dust={on(f, t(3)) ? act(f, t(3), 12) : 0} />
            {kid && [0, 1, 2].map((i) => <g key={i} transform={`translate(0 ${-30 * (1 - act(f, t(4) + i * 3, 6))})`}><Person x={-320 + i * 50} h={115} f={f + i} /></g>)}
            {kid && <g transform={`translate(-270 ${-150 + (idle(f, 4) ? -8 : 0)})`}><circle r={26} fill={STRAW} stroke={INK} strokeWidth={DW} /><path d="M-26 0 H26 M0 -26 V26" stroke={INK} strokeWidth={3} /></g>}
            {A(lab[0], t(1), STRAW)}{B(lab[1], t(3), MATCHA)}
        </g>;
    } else if (m === 'sugalan') {
        const deal = (i: number) => cl(two(f - t(2) - i * 6) / 8);
        body = <g>
            <Den x={210} f={f} age={on(f, t(0)) ? act(f, t(0), 6) : 0} />
            {on(f, t(2)) && <g>
                <Official x={-370} h={250} f={f} />
                <Shape d={box(-300, -110, 220, 24, 6)} fill={WHITE} sw={DW + 2} />
                <rect x={-280} y={-86} width={16} height={86} fill={INK} /><rect x={-116} y={-86} width={16} height={86} fill={INK} />
                <Person x={-230} h={130} f={f} /><Person x={-150} h={130} f={f + 2} />
                {[0, 1, 2, 3].map((i) => deal(i) > 0 ? <Card key={i} x={-330 + (130 + i * 30) * deal(i)} y={-140 - 60 * Math.sin(Math.PI * deal(i))} r={-10 + i * 8} face={i % 2 === 1} /> : null)}
            </g>}
            {on(f, t(3)) && <g transform={`translate(-190 ${-300 - 40 * (1 - act(f, t(3), 6))})`}>
                <Shape d={box(-120, -40, 240, 70, 6)} fill={STRAW} plate={INK} />
                <text x={0} y={12} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={40} letterSpacing={2} fill={WHITE}>SUGALAN</text></g>}
            {A(lab[0], t(0), INK)}{B(lab[1], t(3), STRAW)}
        </g>;
    } else if (m === 'ladder') {
        const steps: [string, number, number][] = [['SK', -140, -110], ['KAPITAN', 60, -220], ['MAYOR', 260, -330]];
        const climb = cl(two(f - t(3)) / 24), k = Math.min(2, Math.floor(climb * 3));
        const cx = steps[k][1] - 40, cy = steps[k][2];
        body = <g>
            {steps.map(([r, x, top], i) => <Step key={r} x={x} top={top} w={200} role={r} lit={i === 0 && on(f, t(1))} />)}
            <Official x={300} y={-330} h={140} f={f} />
            {[0, 1, 2].map((i) => <g key={'y' + i} transform={`translate(0 ${idle(f + i * 2, 5) ? -3 : 0})`}><Person x={-385 + i * 45} h={i === 1 ? 140 : 125} f={f} /></g>)}
            {on(f, t(1)) && <Person x={on(f, t(3)) ? cx : -180} y={on(f, t(3)) ? cy : -110} h={140} f={f} sash />}
            {A(lab[0], t(0), MATCHA)}{B(lab[1], t(2), STRAW)}
        </g>;
    }
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const skScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'skdesk' ? <SKDesk key={key} it={it} f={f} /> : undefined;
