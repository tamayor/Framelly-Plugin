// Before 2028 Ep. 29.1 (2026-12-19): "Kahit walang income tax, araw-araw ka bang nagbabayad ng buwis?"
// Motif = THE RECEIPT: a cream till receipt printing its lines, the VAT / excise line in strawberry (the tax you never see),
// the total in black. Modes (it.color): hook | day | water | pump | trillion. it.steps = clip frames each part appears.
// Scene coordinates: ground y = 0, x -410..410, up = negative y. Label rows A at y -600, B at y -510; drawings below -470.
import React from 'react';
import { KitItem, Stage, Ground, Shape, Label, box, act, on, idle, two, cl, ez,
    INK, MATCHA, STRAW, WHITE, ARIAL, SW, DW, PX, PY } from './RisoKit';

const RA = -600, RB = -510;
const MONO = 'Courier New, Courier, monospace';

type Row = { a: string; b?: string; tax?: boolean; at?: number };
// a till receipt: zigzag torn edge, rows [label ... amount], tax rows in strawberry with a marker bar; rows show from their `at`
const Receipt: React.FC<{ x: number; y: number; k?: number; rot?: number; title: string; rows: Row[]; total?: string; totalAt?: number; f: number; w?: number; slam?: number }> = ({
    x, y, k = 1, rot = 0, title, rows, total, totalAt, f, w = 300, slam }) => {
    const shown = rows.filter((r) => on(f, r.at));
    const rh = 52, head = 96, H = head + rows.length * rh + (total ? 96 : 30);
    const half = w / 2, nz = Math.floor(w / 32);
    const zk = (e: number) => (slam === undefined ? 1 : f < slam ? 0 : 1.12 - 0.12 * ez(two(f - slam) / 6)) * e;
    if (slam !== undefined && f < slam) return null;
    return (
        <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k * zk(1)})`}>
            <path d={`M${-half} 0 H${half} V${H} H${-half} Z`} fill={MATCHA} transform={`translate(${PX} ${PY})`} />
            <path d={`M${-half} 0 H${half} V${H - 14} ${Array.from({ length: nz }, () => 'l-16 14 l-16 -14').join(' ')} Z`.replace(/ Z$/, ' Z')} fill="#fbfaf6" stroke={INK} strokeWidth={SW} />
            <text x={0} y={54} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={32} letterSpacing={3} fill={INK}>{title}</text>
            <line x1={-half + 22} y1={74} x2={half - 22} y2={74} stroke={INK} strokeWidth={3} strokeDasharray="10 8" />
            {shown.map((r, i) => {
                const j = rows.indexOf(r), yy = head + j * rh, pop = 1.1 - 0.1 * ez(two(f - (r.at || 0)) / 5);
                return (
                    <g key={i} transform={`translate(0 ${yy}) scale(${pop})`}>
                        {r.tax && <rect x={-half + 14} y={-34} width={w - 28} height={46} fill={STRAW} opacity={0.14} />}
                        <text x={-half + 26} y={0} fontFamily={MONO} fontWeight={700} fontSize={30} fill={r.tax ? STRAW : INK}>{r.a}</text>
                        {r.b && <text x={half - 26} y={0} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={30} fill={r.tax ? STRAW : INK}>{r.b}</text>}
                    </g>
                );
            })}
            {total && totalAt !== undefined && on(f, totalAt) && (
                <g transform={`translate(0 ${H - 50}) scale(${1.1 - 0.1 * ez(two(f - totalAt) / 6)})`}>
                    <line x1={-half + 22} y1={-40} x2={half - 22} y2={-40} stroke={INK} strokeWidth={3} strokeDasharray="10 8" />
                    <text x={0} y={0} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={38} fill={STRAW}>{total}</text>
                </g>
            )}
        </g>
    );
};

// a utility bill: header band, rows, one line marked with a strawberry bracket
const Bill: React.FC<{ x: number; y: number; k?: number; rot?: number; title: string; rows: Row[]; f: number; slam?: number; w?: number }> = ({ x, y, k = 1, rot = 0, title, rows, f, slam, w = 340 }) => {
    if (slam !== undefined && f < slam) return null;
    const half = w / 2, H = 130 + rows.length * 62;
    const pop = slam === undefined ? 1 : 1.12 - 0.12 * ez(two(f - slam) / 6);
    return (
        <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k * pop})`}>
            <rect x={-half} y={0} width={w} height={H} fill={STRAW} transform={`translate(${PX} ${PY})`} />
            <rect x={-half} y={0} width={w} height={H} fill="#fbfaf6" stroke={INK} strokeWidth={SW} />
            <rect x={-half} y={0} width={w} height={58} fill={INK} />
            <text x={-half + 22} y={40} fontFamily={ARIAL} fontWeight={700} fontSize={30} letterSpacing={2} fill={WHITE}>{title}</text>
            {rows.filter((r) => on(f, r.at)).map((r) => {
                const j = rows.indexOf(r), yy = 112 + j * 62;
                return (
                    <g key={j} transform={`translate(0 ${yy})`}>
                        {r.tax && <rect x={-half + 10} y={-36} width={w - 20} height={52} fill={STRAW} opacity={0.16} stroke={STRAW} strokeWidth={4} />}
                        <text x={-half + 26} y={0} fontFamily={MONO} fontWeight={700} fontSize={28} fill={r.tax ? STRAW : INK}>{r.a}</text>
                        {r.b && <text x={half - 26} y={0} textAnchor="end" fontFamily={MONO} fontWeight={700} fontSize={28} fill={r.tax ? STRAW : INK}>{r.b}</text>}
                    </g>
                );
            })}
        </g>
    );
};

// a digit window (counter) with a big strawberry value
const Counter: React.FC<{ x: number; y: number; k?: number; value: string; label?: string; f: number; at: number }> = ({ x, y, k = 1, value, label, f, at }) => {
    if (!on(f, at)) return null;
    const pop = 1.1 - 0.1 * ez(two(f - at) / 6), w = Math.max(240, value.length * 62 + 60);
    return (
        <g transform={`translate(${x} ${y}) scale(${k * pop})`}>
            <rect x={-w / 2} y={-60} width={w} height={120} rx={14} fill={INK} transform={`translate(${PX} ${PY})`} />
            <rect x={-w / 2} y={-60} width={w} height={120} rx={14} fill="#fbfaf6" stroke={INK} strokeWidth={SW} />
            <text x={0} y={30} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={84} fill={STRAW}>{value}</text>
            {label && <text x={0} y={-80} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={34} letterSpacing={3} fill={INK}>{label}</text>}
        </g>
    );
};

// the fuel pump: matcha body, window with the tax per litre, hose, strawberry tag
const Pump: React.FC<{ x: number; k?: number; f: number; at: number; value: string; tag: string }> = ({ x, k = 1, f, at, value, tag }) => {
    const swing = idle(f, 6) ? 2 : 0;
    return (
        <g transform={`translate(${x} 0) scale(${k})`}>
            <Shape d={box(-110, -330, 220, 330, 14)} fill={MATCHA} plate={STRAW} />
            <rect x={-82} y={-300} width={164} height={110} rx={8} fill="#fbfaf6" stroke={INK} strokeWidth={DW + 1} />
            {on(f, at) && <text x={0} y={-222 + swing} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={58} fill={STRAW}>{value}</text>}
            <rect x={-82} y={-170} width={164} height={44} fill={INK} />
            <text x={0} y={-139} textAnchor="middle" fontFamily={ARIAL} fontWeight={700} fontSize={26} letterSpacing={2} fill={WHITE}>{tag}</text>
            <path d="M110 -230 q70 0 70 70 v80 q0 30 -26 30" fill="none" stroke={INK} strokeWidth={14} />
            <rect x={-130} y={-8} width={260} height={16} fill={INK} />
        </g>
    );
};

const Tax: React.FC<{ it: KitItem; f: number }> = ({ it, f }) => {
    const mode = it.color || 'hook', st = it.steps || [], t = (n: number) => st[n];
    const lab = (it.text || '|').split('|');
    const A = (s: string, at?: number, fill = INK) => !!s && <Label x={0} y={RA} text={s} f={f} at={at ?? 0} fill={fill} />;
    const B = (s: string, at?: number, fill = STRAW) => !!s && <Label x={0} y={RB} text={s} f={f} at={at ?? 0} fill={fill} />;
    let body: React.ReactNode = null;
    if (mode === 'hook') {
        // frame 0: the grocery receipt (12 % VAT line) and the Meralco bill slam in side by side
        body = <g>
            <Receipt x={-175} y={-420} k={1} rot={-4} title="GROCERY" f={f} slam={0}
                rows={[{ a: 'BIGAS', b: '280.00', at: 0 }, { a: 'DELATA', b: '45.00', at: 0 }, { a: 'SODA', b: '38.00', at: 0 }, { a: '12% VAT', b: '43.56', tax: true, at: t(0) ?? 0 }]}
                total="TOTAL 406.56" totalAt={t(1) ?? 0} />
            <Bill x={195} y={-330} k={1} rot={5} title="MERALCO" f={f} slam={t(2) ?? 2}
                rows={[{ a: 'KURYENTE', b: '2,400', at: 0 }, { a: 'VAT 12%', b: '288', tax: true, at: t(3) ?? 0 }]} />
            {A(lab[0], 0, INK)}{B(lab[1], t(1) ?? 0)}
        </g>;
    } else if (mode === 'day') {
        const names = ['KAPE', 'JEEP', 'TANGHALIAN', 'LOAD', 'KURYENTE', 'HAPUNAN'];
        const amts = ['85', '14', '120', '50', '90', '160'];
        const rows: Row[] = names.map((n, i) => ({ a: n, b: '+VAT', tax: i % 2 === 1, at: t(i) ?? 9999 }));
        body = <g>
            <Receipt x={0} y={-470} k={1} title="ARAW-ARAW" f={f} rows={rows} total="BAWAT BILI" totalAt={t(6) ?? 9999} w={420} />
            {A(lab[0], 0, INK)}{B(lab[1], t(6) ?? 9999)}
        </g>;
    } else if (mode === 'water') {
        body = <g>
            <Bill x={0} y={-430} k={1.15} title="WATER BILL" f={f} w={400}
                rows={[{ a: 'CONSUMPTION', b: '₱ 412', at: 0 }, { a: 'FRANCHISE TAX', b: '₱ 8', tax: true, at: t(0) ?? 0 }, { a: 'TOTAL', b: '₱ 420', at: t(1) ?? 9999 }]} />
            {A(lab[0], 0, INK)}{B(lab[1], t(0) ?? 0)}
        </g>;
    } else if (mode === 'pump') {
        body = <g>
            <Pump x={-190} f={f} at={t(0) ?? 0} value="₱6" tag="DIESEL" />
            <Pump x={190} f={f} at={t(1) ?? 0} value="₱10" tag="GASOLINE" />
            {A(lab[0], 0, INK)}{B(lab[1], t(0) ?? 0)}
        </g>;
    } else if (mode === 'trillion') {
        body = <g>
            <Counter x={0} y={-300} k={0.95} value="₱4.08 TRILLION" label="KOLEKSYON NOONG 2025" f={f} at={0} />
            {A(lab[0], 0, INK)}{B(lab[1], t(0) ?? 0)}
        </g>;
    }
    return <Stage it={it} f={f}>{body}<Ground /></Stage>;
};

export const taxScene = (it: KitItem, f: number, key: number): React.ReactNode | undefined =>
    it.kind === 'tax' ? <Tax key={key} it={it} f={f} /> : undefined;
