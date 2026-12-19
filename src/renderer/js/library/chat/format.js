// Chat tab, pure part (test/renderer/chat.test.js): the Markdown Claude answers in, read into plain blocks and spans.
// No DOM here: chat/tab.js builds the nodes with createEl, so nothing Claude writes is ever parsed as HTML.
//
//   chatBlocks(text) -> [ { type: 'p', spans } | { type: 'h', level, spans } | { type: 'ul' | 'ol', items: [spans], start }
//                        | { type: 'code', text } | { type: 'quote', spans } | { type: 'table', rows: [[spans]] } | { type: 'hr' } ]
//   chatInline(text) -> [ { t: 'text' | 'b' | 'i' | 'code', s } | { t: 'link', s, href } ]

function chatInline(text) {
    const out = [];
    const src = String(text || '');
    // `code` · **bold** · __bold__ · *italic* · [label](http…) · a bare http(s) address
    const re = /`([^`\n]+)`|\*\*([^*\n]+?)\*\*|__([^_\n]+?)__|\*([^*\s][^*\n]*?)\*|\[([^\]\n]+)\]\(([^)\s]+)\)|(https?:\/\/[^\s<>()[\]"']+)/g;
    let last = 0, m;
    const push = (t, s, href) => {
        if (!s) return;
        const prev = out[out.length - 1];
        if (t === 'text' && prev && prev.t === 'text') prev.s += s;
        else out.push(href ? { t, s, href } : { t, s });
    };
    while ((m = re.exec(src))) {
        push('text', src.slice(last, m.index));
        if (m[1] !== undefined) push('code', m[1]);
        else if (m[2] !== undefined) push('b', m[2]);
        else if (m[3] !== undefined) push('b', m[3]);
        else if (m[4] !== undefined) push('i', m[4]);
        else if (m[7] !== undefined) {
            const url = m[7].replace(/[.,;:!?]+$/, '');            // the sentence's own punctuation is not part of the address
            push('link', url, url);
            push('text', m[7].slice(url.length));
        }
        else if (/^https?:\/\//i.test(m[6])) push('link', m[5], m[6]);
        else push('text', m[5]);                       // a file or other link: only its label
        last = m.index + m[0].length;
    }
    push('text', src.slice(last));
    return out;
}

function chatTableRow(line) {
    return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => chatInline(c.trim()));
}

function chatBlocks(text) {
    const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    const blocks = [];
    let para = [];
    const flush = () => { if (para.length) { blocks.push({ type: 'p', spans: chatInline(para.join('\n')) }); para = []; } };
    const isTableSep = (l) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l || '') && (l || '').includes('-');

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const fence = /^\s*```/.test(line);
        if (fence) {
            flush();
            const body = [];
            i++;
            while (i < lines.length && !/^\s*```/.test(lines[i])) body.push(lines[i++]);      // an open fence (still streaming) runs to the end
            blocks.push({ type: 'code', text: body.join('\n') });
            continue;
        }
        if (!line.trim()) { flush(); continue; }
        let m;
        if ((m = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(line))) { flush(); blocks.push({ type: 'h', level: m[1].length, spans: chatInline(m[2]) }); continue; }
        if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) { flush(); blocks.push({ type: 'hr' }); continue; }
        if (/^\s*\|.*\|\s*$/.test(line) && isTableSep(lines[i + 1])) {
            flush();
            const rows = [chatTableRow(line)];
            i += 2;
            while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(chatTableRow(lines[i++]));
            i--;
            blocks.push({ type: 'table', rows });
            continue;
        }
        if ((m = /^\s*(?:[-*+•]|(\d+)[.)])\s+(.*)$/.exec(line))) {
            flush();
            const type = m[1] ? 'ol' : 'ul';
            const prev = blocks[blocks.length - 1];
            const list = prev && prev.type === type && prev.open ? prev : { type, items: [], open: true };
            if (m[1] && !list.items.length) list.start = Number(m[1]);          // "3." after a break keeps its number
            if (list !== prev) blocks.push(list);
            list.items.push(chatInline(m[2]));
            // the list goes on while the next line is another item (or a wrapped line of this one)
            const next = lines[i + 1];
            if (next === undefined || !next.trim()) delete list.open;
            continue;
        }
        const prevList = blocks[blocks.length - 1];
        if (prevList && prevList.open && /^\s{2,}\S/.test(line) && !para.length) {        // a wrapped list item
            const item = prevList.items[prevList.items.length - 1];
            item.push(...chatInline(' ' + line.trim()));
            if (lines[i + 1] === undefined || !lines[i + 1].trim()) delete prevList.open;
            continue;
        }
        if (prevList && prevList.open) delete prevList.open;
        if ((m = /^\s*>\s?(.*)$/.exec(line))) { flush(); blocks.push({ type: 'quote', spans: chatInline(m[1]) }); continue; }
        para.push(line);
    }
    flush();
    for (const b of blocks) delete b.open;
    return blocks;
}

// The model the CLI reported, as people say it: claude-opus-4-8 -> "Opus 4.8", claude-haiku-4-5-20251001 ->
// "Haiku 4.5", claude-fable-5 -> "Fable 5". Any other name is shown as given.
function chatModelName(id) {
    const s = String(id || '');
    const m = /^claude-([a-z]+)-(\d+)(?:-(\d{1,2}))?(?:-\d{8})?(?:\[[^\]]*\])?$/i.exec(s);
    if (!m) return s;
    return m[1].charAt(0).toUpperCase() + m[1].slice(1).toLowerCase() + ' ' + m[2] + (m[3] ? '.' + m[3] : '');
}

// The sidebar group of a conversation last changed at `ts` (local days): Today, Yesterday, Previous 7 days,
// Previous 30 days, then "Month Year".
function chatWhenGroup(ts, now) {
    const d = new Date(ts || 0), n = new Date(now);
    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diff = Math.round((day(n) - day(d)) / 86400000);
    if (diff <= 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7) return 'Previous 7 days';
    if (diff < 30) return 'Previous 30 days';
    return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}
