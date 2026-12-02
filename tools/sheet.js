/* Spreadsheet - Google Sheets style - Developed by Nahin */
(() => {
App.addLang({
  s_title: 'Untitled spreadsheet', s_sort: 'Last modified', s_new: 'New spreadsheet', s_import: 'Import file', s_none: 'None', s_empty: 'No spreadsheets yet. Tap + to create one.',
  s_auto: 'Spreadsheets save automatically. Open one and tap the save icon to download it.', s_enter: 'Enter text or formula', s_rename: 'Rename', s_dup: 'Duplicate', s_del: 'Delete', s_dl: 'Download .xlsx', s_dlcsv: 'Download .csv',
  s_chart: 'Insert chart', s_ira: 'Insert row above', s_irb: 'Insert row below', s_ica: 'Insert column left', s_icb: 'Insert column right', s_dr: 'Delete row', s_dc: 'Delete column', s_fd: 'Fill down', s_fr: 'Fill right', s_clear: 'Clear cells',
  s_all: 'All sheets', s_ml: 'Move left', s_mr: 'Move right', s_fmt: 'Format cells', s_nf: 'Number format', s_g: 'General', s_2: '0.00', s_n: '1,234.00', s_c: 'Currency $', s_p: 'Percent', s_fs: 'Font size',
  s_al: 'Alignment', s_tc: 'Text color', s_bgc: 'Fill color', s_custom: 'Custom', s_dsq: 'Delete this sheet?', s_dssq: 'Delete this spreadsheet permanently?', s_shn: 'Sheet name:', s_ssn: 'Spreadsheet name:',
  s_sel: 'Select cells with numbers first', s_big: 'Large file: only the first 1500 rows / 52 columns were loaded', s_bar: 'Bar', s_line: 'Line', s_pie: 'Pie', s_pngs: 'Save PNG', s_dragfill: 'Drag to fill', s_open: 'Open', s_more: 'More', s_text: 'Text',
}, {
  s_title: 'নামহীন স্প্রেডশিট', s_sort: 'সর্বশেষ পরিবর্তন', s_new: 'নতুন স্প্রেডশিট', s_import: 'ফাইল ইমপোর্ট', s_none: 'কিছু না', s_empty: 'এখনো কোনো স্প্রেডশিট নেই। বানাতে + চাপুন।',
  s_auto: 'স্প্রেডশিট নিজে থেকেই সেভ হয়। খুলে সেভ আইকনে চাপলে ডাউনলোড হবে।', s_enter: 'লেখা বা ফর্মুলা দিন', s_rename: 'নাম বদল', s_dup: 'কপি', s_del: 'মুছুন', s_dl: '.xlsx ডাউনলোড', s_dlcsv: '.csv ডাউনলোড',
  s_chart: 'চার্ট বসান', s_ira: 'উপরে সারি যোগ', s_irb: 'নিচে সারি যোগ', s_ica: 'বাঁয়ে কলাম যোগ', s_icb: 'ডানে কলাম যোগ', s_dr: 'সারি মুছুন', s_dc: 'কলাম মুছুন', s_fd: 'নিচে ভরুন', s_fr: 'ডানে ভরুন', s_clear: 'ঘর খালি করুন',
  s_all: 'সব শিট', s_ml: 'বাঁয়ে সরান', s_mr: 'ডানে সরান', s_fmt: 'ঘরের ফরম্যাট', s_nf: 'নাম্বার ফরম্যাট', s_g: 'সাধারণ', s_2: '0.00', s_n: '1,234.00', s_c: 'কারেন্সি $', s_p: 'শতাংশ', s_fs: 'ফন্ট সাইজ',
  s_al: 'অ্যালাইনমেন্ট', s_tc: 'লেখার রং', s_bgc: 'ঘরের রং', s_custom: 'কাস্টম', s_dsq: 'এই শিট মুছবেন?', s_dssq: 'স্প্রেডশিটটি চিরতরে মুছবেন?', s_shn: 'শিটের নাম:', s_ssn: 'স্প্রেডশিটের নাম:',
  s_sel: 'আগে সংখ্যাসহ ঘর সিলেক্ট করুন', s_big: 'বড় ফাইল: প্রথম ১৫০০ সারি / ৫২ কলাম লোড হয়েছে', s_bar: 'বার', s_line: 'লাইন', s_pie: 'পাই', s_pngs: 'PNG সেভ', s_dragfill: 'টেনে ভরুন', s_open: 'খুলুন', s_more: 'আরও', s_text: 'লেখা',
});
const FE = Formula.FErr, CN = Formula.colName;
const NF = { g: 'General', 2: '0.00', n: '#,##0.00', c: '$#,##0.00', p: '0.00%' };
const newBook = () => ({ sheets: [{ name: 'Sheet1', cells: {}, rows: 100, cols: 26 }], cur: 0 });
const T = { libs: ['libs/xlsx.full.min.js'], emptyMsg: 's_auto', doc: null, open: false, active: false, fillMode: false, undo: [], redo: [], sel: { r1: 0, c1: 0, r2: 0, c2: 0 }, cur: { r: 0, c: 0 }, editing: null, book: newBook() };
const sh = () => T.book.sheets[T.book.cur];
const dump = b => JSON.stringify(b, (k, v) => k === '_c' ? undefined : v);
const K = (r, c) => r + ',' + c;
const CIRC = {};
let saveT = null;

/* ---------- evaluation ---------- */
function evalVal(s, r, c) {
  s._c ||= new Map(); const k = K(r, c), cell = s.cells[k];
  if (!cell || cell.v === '' || cell.v == null) return null;
  const raw = cell.v;
  if (typeof raw === 'string' && raw[0] === '=') {
    if (s._c.has(k)) { const x = s._c.get(k); if (x === CIRC) throw new FE('#CIRC!'); if (x instanceof FE) throw x; return x; }
    s._c.set(k, CIRC);
    try {
      const ctx = { cell: (rr, cc) => evalVal(s, rr, cc), range: (r1, c1, r2, c2) => { if ((r2 - r1 + 1) * (c2 - c1 + 1) > 200000) throw new FE('#REF!'); const o = []; for (let i = r1; i <= r2; i++) for (let j = c1; j <= c2; j++) o.push(evalVal(s, i, j)); return o; } };
      let v = Formula.compile(raw)(ctx); if (Array.isArray(v)) v = v.length ? v[0] : null; s._c.set(k, v); return v;
    } catch (e) { const er = e instanceof FE ? e : new FE('#ERR!'); s._c.set(k, er); throw er; }
  }
  if (typeof raw === 'number') return raw;
  const t = String(raw); if (t.trim() !== '' && !isNaN(Number(t))) return Number(t);
  if (t.toUpperCase() === 'TRUE') return true; if (t.toUpperCase() === 'FALSE') return false; return t;
}
const recalc = () => T.book.sheets.forEach(s => s._c = null);
function fmtNum(v, nf) {
  const th = x => x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (nf === '2') return v.toFixed(2); if (nf === 'n') return th(v); if (nf === 'c') return (v < 0 ? '-$' : '$') + th(Math.abs(v)); if (nf === 'p') return (v * 100).toFixed(2) + '%';
  return Number.isInteger(v) ? String(v) : String(+v.toPrecision(12));
}
function display(s, r, c) {
  const cell = s.cells[K(r, c)]; if (!cell || cell.v === '' || cell.v == null) return { t: '', n: false };
  let v; try { v = evalVal(s, r, c); } catch (e) { return { t: e.msg || '#ERR!', n: false }; }
  if (v === null) return { t: '', n: false };
  const nf = cell.nf || 'g';
  if (typeof v === 'number') { if (nf === 'g' && typeof cell.v === 'string' && cell.v[0] !== '=') return { t: cell.v, n: true }; return { t: fmtNum(v, nf), n: true }; }
  return { t: typeof v === 'boolean' ? (v ? 'TRUE' : 'FALSE') : String(v), n: false };
}

/* ---------- state helpers ---------- */
function snap() { try { T.undo.push(dump(T.book)); if (T.undo.length > 30) T.undo.shift(); T.redo = []; } catch (e) { } }
function changed() { recalc(); paint(); showFx(); mark(); }
function setRaw(r, c, v, keepStyle = true) {
  const s = sh(), k = K(r, c), old = s.cells[k]; v = v == null ? '' : v;
  if (v === '' && !(old && Object.keys(old).some(x => x !== 'v' && old[x] && old[x] !== 'g'))) { delete s.cells[k]; return; }
  s.cells[k] = { ...(keepStyle && old ? old : {}), v };
}
const norm = () => { const q = T.sel; return { r1: Math.min(q.r1, q.r2), r2: Math.max(q.r1, q.r2), c1: Math.min(q.c1, q.c2), c2: Math.max(q.c1, q.c2) }; };
function eachSel(fn) { const q = norm(); for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) fn(r, c); }


/* ---------- grid ---------- */
const CW = 104;
function buildGrid() {
  const s = sh(); let h = '<table class="grid" style="width:' + (42 + CW * s.cols) + 'px"><colgroup><col style="width:42px">'; for (let c = 0; c < s.cols; c++) h += '<col style="width:' + CW + 'px">';
  h += '</colgroup><thead><tr><th class="corner rh"></th>'; for (let c = 0; c < s.cols; c++) h += `<th data-ch="${c}">${CN(c)}</th>`;
  h += '</tr></thead><tbody>'; for (let r = 0; r < s.rows; r++) { h += `<tr><th class="rh" data-rh="${r}">${r + 1}</th>`; for (let c = 0; c < s.cols; c++) h += `<td data-r="${r}" data-c="${c}"><span></span></td>`; h += '</tr>'; }
  T.wrap.innerHTML = h + '</tbody></table>'; T.tb = T.wrap.querySelector('tbody'); paint();
}
const tdAt = (r, c) => T.tb && T.tb.rows[r] && T.tb.rows[r].cells[c + 1];
function paint() {
  const s = sh(); if (!T.tb) return;
  for (let r = 0; r < s.rows; r++) { const row = T.tb.rows[r]; for (let c = 0; c < s.cols; c++) {
    const td = row.cells[c + 1], f = s.cells[K(r, c)] || {}, sp = td.firstChild; if (!sp || sp.tagName !== 'SPAN') continue;
    const d = display(s, r, c); if (sp.textContent !== d.t) sp.textContent = d.t;
    td.classList.toggle('n', d.n && !f.al); td.style.fontWeight = f.b ? '700' : ''; td.style.fontStyle = f.i ? 'italic' : ''; td.style.textDecoration = f.s ? 'line-through' : '';
    td.style.textAlign = f.al === 'l' ? 'left' : f.al === 'c' ? 'center' : f.al === 'r' ? 'right' : ''; td.style.color = f.c || ''; td.style.background = f.bg || ''; td.style.fontSize = f.fs ? f.fs + 'px' : '';
    td.style.boxShadow = f.bd ? 'inset 0 0 0 1px #94a3b8' : ''; sp.style.whiteSpace = f.wr ? 'normal' : ''; sp.style.lineHeight = f.wr ? '1.25' : ''; sp.style.padding = f.wr ? '4px 0' : '';
  } }
  paintSel();
}
function paintSel() {
  if (!T.tb) return; $$('td.sel,td.cur', T.tb).forEach(x => x.classList.remove('sel', 'cur')); [T.fh, T.hbr, T.htl].forEach(e => e && e.remove());
  if (T.active) {
    const q = norm(); for (let r = q.r1; r <= q.r2; r++) for (let c = q.c1; c <= q.c2; c++) { const td = tdAt(r, c); td && td.classList.add('sel'); }
    const cu = tdAt(T.cur.r, T.cur.c); cu && cu.classList.add('cur');
    if (!T.editing) { const last = tdAt(q.r2, q.c2), first = tdAt(q.r1, q.c1); if (T.fillMode) last && last.appendChild(T.fh); else { last && last.appendChild(T.hbr); first && first.appendChild(T.htl); } }
  }
  showFx();
}
const alIcon = a => a === 'c' ? 'alignC' : a === 'r' ? 'alignR' : 'alignL';
function showFx() {
  if (!T.ed) return; const c = sh().cells[K(T.cur.r, T.cur.c)] || {}, fx = $('#sx-fx', T.ed);
  if (document.activeElement !== fx) fx.value = c.v == null ? '' : c.v;
  ['b', 'i', 's', 'wr', 'bd'].forEach(k => { const e = $('#sx-t-' + k, T.ed); e && e.classList.toggle('on', !!c[k]); });
  $('#sx-al', T.ed).innerHTML = App.ico(alIcon(c.al)) + '<small>' + (c.al ? '' : '') + '</small>'; $('#sx-al', T.ed).classList.toggle('on', !!c.al);
  $('#sx-tc i', T.ed).style.color = c.c || ''; $('#sx-bg i', T.ed).style.color = c.bg || '';
  $('#sx-fm', T.ed).classList.toggle('on', T.fillMode);
}
function select(r, c, extend) {
  const s = sh(); r = Math.max(0, Math.min(s.rows - 1, r)); c = Math.max(0, Math.min(s.cols - 1, c)); const was = T.active; T.active = true;
  if (extend) T.sel = { r1: T.sel.r1, c1: T.sel.c1, r2: r, c2: c }; else { T.cur = { r, c }; T.sel = { r1: r, c1: c, r2: r, c2: c }; }
  paintSel(); if (!was) bars();
  const td = tdAt(r, c); if (td) { const w = T.wrap, a = td.getBoundingClientRect(), b = w.getBoundingClientRect(); if (a.bottom > b.bottom - 6) w.scrollTop += a.bottom - b.bottom + 40; if (a.top < b.top + 30) w.scrollTop -= b.top + 40 - a.top; if (a.right > b.right - 6) w.scrollLeft += a.right - b.right + 40; if (a.left < b.left + 44) w.scrollLeft -= b.left + 50 - a.left; }
}
function startEdit(r, c, init) {
  if (T.editing) return; const td = tdAt(r, c); if (!td) return; const cell = sh().cells[K(r, c)];
  T.editing = { r, c }; paintSel(); const inp = document.createElement('input'); inp.type = 'text'; inp.value = init !== undefined ? init : (cell && cell.v != null ? cell.v : ''); inp.autocapitalize = 'off'; inp.autocomplete = 'off';
  td.firstChild.style.visibility = 'hidden'; td.appendChild(inp); inp.focus(); if (init === undefined) inp.select();
  let done = false; const fin = (commit, mv) => { if (done) return; done = true; T.editing = null; const v = inp.value; inp.remove(); td.firstChild.style.visibility = ''; if (commit) { snap(); setRaw(r, c, v); changed(); } if (mv) select(r + mv[0], c + mv[1]); else paintSel(); };
  inp.oninput = () => { $('#sx-fx', T.ed).value = inp.value; };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); fin(true, [e.shiftKey ? -1 : 1, 0]); } else if (e.key === 'Tab') { e.preventDefault(); fin(true, [0, e.shiftKey ? -1 : 1]); } else if (e.key === 'Escape') fin(false); e.stopPropagation(); };
  inp.onblur = () => fin(true);
}


/* ---------- structure ---------- */
function remap(fnCell, fnRef) {
  const s = sh(), nc = {};
  for (const k in s.cells) { const [r, c] = k.split(',').map(Number), p = fnCell(r, c); if (!p) continue; const cell = { ...s.cells[k] }; if (typeof cell.v === 'string' && cell.v[0] === '=') cell.v = Formula.mapRefs(cell.v, fnRef); nc[K(p[0], p[1])] = cell; }
  s.cells = nc;
}
function insRow(at) { snap(); const s = sh(); remap((r, c) => [r >= at ? r + 1 : r, c], x => ({ ...x, r: x.r >= at ? x.r + 1 : x.r })); s.rows++; rebuild(); select(at, T.cur.c); }
function insCol(at) { snap(); const s = sh(); remap((r, c) => [r, c >= at ? c + 1 : c], x => ({ ...x, c: x.c >= at ? x.c + 1 : x.c })); s.cols++; rebuild(); select(T.cur.r, at); }
function delRows(a, b) { snap(); const s = sh(), n = b - a + 1; if (s.rows - n < 1) return App.toast('Min 1 row', true); remap((r, c) => r >= a && r <= b ? null : [r > b ? r - n : r, c], x => x.r >= a && x.r <= b ? null : { ...x, r: x.r > b ? x.r - n : x.r }); s.rows -= n; rebuild(); select(Math.min(a, s.rows - 1), T.cur.c); }
function delCols(a, b) { snap(); const s = sh(), n = b - a + 1; if (s.cols - n < 1) return App.toast('Min 1 column', true); remap((r, c) => c >= a && c <= b ? null : [r, c > b ? c - n : c], x => x.c >= a && x.c <= b ? null : { ...x, c: x.c > b ? x.c - n : x.c }); s.cols -= n; rebuild(); select(T.cur.r, Math.min(a, s.cols - 1)); }
function rebuild() { recalc(); buildGrid(); mark(); }

/* ---------- fill ---------- */
function fillRange(q, dir, n) {
  const s = sh(), vert = dir === 'd' || dir === 'u', fwd = dir === 'd' || dir === 'r', lines = vert ? q.c2 - q.c1 + 1 : q.r2 - q.r1 + 1;
  for (let L = 0; L < lines; L++) {
    let co = []; if (vert) for (let r = q.r1; r <= q.r2; r++) co.push([r, q.c1 + L]); else for (let c = q.c1; c <= q.c2; c++) co.push([q.r1 + L, c]); if (!fwd) co.reverse();
    const cells = co.map(([r, c]) => s.cells[K(r, c)]);
    const nums = cells.map(x => x && x.v !== '' && !(typeof x.v === 'string' && x.v[0] === '=') && !isNaN(Number(x.v)) ? Number(x.v) : null);
    const series = cells.length >= 2 && nums.every(x => x !== null), step = series ? (nums[nums.length - 1] - nums[0]) / (nums.length - 1) : 0, last = co[co.length - 1];
    for (let k = 1; k <= n; k++) {
      const tr = last[0] + (vert ? (fwd ? k : -k) : 0), tc = last[1] + (vert ? 0 : (fwd ? k : -k)); if (tr < 0 || tc < 0 || tr >= s.rows || tc >= s.cols) break;
      const j = (k - 1) % cells.length, src = cells[j], [sr, sc] = co[j]; if (!src) { delete s.cells[K(tr, tc)]; continue; }
      let v = src.v;
      if (series) v = +(nums[nums.length - 1] + step * k).toPrecision(12);
      else if (typeof v === 'string' && v[0] === '=') v = Formula.shift(v, tr - sr, tc - sc);
      else if (cells.length === 1 && typeof v === 'string' && /\d+$/.test(v) && isNaN(Number(v))) v = v.replace(/\d+$/, m => String(+m + k).padStart(m.length, '0'));
      s.cells[K(tr, tc)] = { ...src, v };
    }
  }
}
function fillSel(dir) { const q = norm(), s = sh(); snap(); if (dir === 'd') { fillRange({ ...q, r2: q.r1 }, 'd', q.r2 - q.r1); } else fillRange({ ...q, c2: q.c1 }, 'r', q.c2 - q.c1); changed(); }

/* ---------- import / export ---------- */
function toNf(z) { z = z || ''; return /%/.test(z) ? 'p' : /\$/.test(z) ? 'c' : /#,##0\.00/.test(z) ? 'n' : /^0\.00$/.test(z) ? '2' : undefined; }
async function importFile(f) {
  App.busy(true);
  try {
    const isCsv = /\.(csv|tsv|txt)$/i.test(f.name), wb = isCsv ? XLSX.read(await f.text(), { type: 'string' }) : XLSX.read(await f.arrayBuffer(), { type: 'array' }), sheets = []; let big = false;
    for (const name of wb.SheetNames) {
      const ws = wb.Sheets[name], rg = XLSX.utils.decode_range(ws['!ref'] || 'A1:A1'), cells = {}; let mr = 0, mc = 0;
      if (rg.e.r > 1499 || rg.e.c > 51) big = true;
      for (let r = rg.s.r; r <= Math.min(rg.e.r, 1499); r++) for (let c = rg.s.c; c <= Math.min(rg.e.c, 51); c++) {
        const x = ws[XLSX.utils.encode_cell({ r, c })]; if (!x) continue;
        let v = x.f ? '=' + x.f : x.t === 'n' ? (x.w && /[\/]/.test(x.w) && /[dmy]/i.test(x.z || '') ? x.w : x.v) : x.t === 'b' ? (x.v ? 'TRUE' : 'FALSE') : String(x.v ?? x.w ?? ''); if (v === '') continue;
        const cell = { v }; const nf = toNf(x.z); if (nf) cell.nf = nf; cells[K(r - rg.s.r, c - rg.s.c)] = cell; mr = Math.max(mr, r - rg.s.r + 1); mc = Math.max(mc, c - rg.s.c + 1);
      }
      sheets.push({ name: name.slice(0, 31), cells, rows: Math.max(100, mr + 30), cols: Math.max(26, mc + 2) });
    }
    if (!sheets.length) throw new Error('Empty file'); await persist(); const doc = { id: App.uid(), name: f.name.replace(/\.[^.]+$/, '').slice(0, 60), book: { sheets, cur: 0 } }; openDoc(doc); T.docDirty = true; await persist(); if (big) App.toast(App.t('s_big'));
  } catch (e) { App.toast(App.t('err') + ': ' + e.message, true); } finally { App.busy(false); }
}
function toWs(s) {
  const ws = {}; let mr = 0, mc = 0;
  for (const k in s.cells) {
    const [r, c] = k.split(',').map(Number), cell = s.cells[k], addr = XLSX.utils.encode_cell({ r, c }); let v; try { v = evalVal(s, r, c); } catch (e) { v = e.msg; } if (v === null) continue;
    const o = typeof v === 'number' ? { t: 'n', v } : typeof v === 'boolean' ? { t: 'b', v } : { t: 's', v: String(v) };
    if (typeof cell.v === 'string' && cell.v[0] === '=') o.f = cell.v.slice(1); if (cell.nf && cell.nf !== 'g' && o.t === 'n') o.z = NF[cell.nf]; ws[addr] = o; mr = Math.max(mr, r); mc = Math.max(mc, c);
  }
  ws['!ref'] = XLSX.utils.encode_range({ s: { r: 0, c: 0 }, e: { r: mr, c: mc } }); return ws;
}
function buildXlsx() { recalc(); const wb = XLSX.utils.book_new(); T.book.sheets.forEach((s, i) => XLSX.utils.book_append_sheet(wb, toWs(s), (s.name || 'Sheet' + (i + 1)).replace(/[\\\/?*\[\]:]/g, '').slice(0, 31) || 'Sheet' + (i + 1))); return new Blob([XLSX.write(wb, { bookType: 'xlsx', type: 'array' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); }
function buildCsv() { recalc(); return new Blob(['\uFEFF' + XLSX.utils.sheet_to_csv(toWs(sh()))], { type: 'text/csv;charset=utf-8' }); }

/* ---------- chart ---------- */
function chartData() {
  const s = sh(), q = norm(), val = (r, c) => { try { return evalVal(s, r, c); } catch (e) { return null; } };
  const multi = q.c2 > q.c1, vc0 = multi ? q.c1 + 1 : q.c1; let hdr = false;
  if (q.r2 > q.r1) { hdr = true; for (let c = vc0; c <= q.c2; c++) if (typeof val(q.r1, c) === 'number') hdr = false; }
  const r0 = hdr ? q.r1 + 1 : q.r1, labels = [], series = [];
  for (let r = r0; r <= q.r2; r++) labels.push(multi ? display(s, r, q.c1).t : String(r - r0 + 1));
  for (let c = vc0; c <= q.c2; c++) { const v = []; for (let r = r0; r <= q.r2; r++) { const x = val(r, c); v.push(typeof x === 'number' ? x : 0); } series.push({ name: hdr ? display(s, q.r1, c).t : CN(c), v }); }
  return { labels, series };
}
const PAL = ['#4f46e5', '#f59e0b', '#10b981', '#ef4444', '#3b82f6', '#a855f7', '#14b8a6', '#f97316'];
function drawChart(cv, type, d) {
  const W = cv.width = 800, H = cv.height = 500, x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.font = '15px sans-serif'; x.textBaseline = 'middle';
  if (type === 'pie') {
    const v = d.series[0].v.map(a => Math.max(0, a)), tot = v.reduce((a, b) => a + b, 0) || 1; let ang = -Math.PI / 2;
    v.forEach((a, i) => { const e = ang + a / tot * Math.PI * 2; x.beginPath(); x.moveTo(280, 250); x.arc(280, 250, 200, ang, e); x.closePath(); x.fillStyle = PAL[i % 8]; x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); ang = e; });
    d.labels.slice(0, 16).forEach((l, i) => { x.fillStyle = PAL[i % 8]; x.fillRect(520, 40 + i * 26, 16, 16); x.fillStyle = '#111'; x.textAlign = 'left'; x.fillText(l.slice(0, 18) + ' (' + Math.round(v[i] / tot * 100) + '%)', 544, 49 + i * 26); }); return;
  }
  const L = 64, R = 20, Tp = d.series.length > 1 ? 44 : 24, B = 60, pw = W - L - R, ph = H - Tp - B; let mx = 0, mn = 0; d.series.forEach(s => s.v.forEach(a => { mx = Math.max(mx, a); mn = Math.min(mn, a); })); if (mx === mn) mx = mn + 1;
  const rng = mx - mn, mag = Math.pow(10, Math.floor(Math.log10(rng))), step = rng / mag <= 2 ? mag / 5 : rng / mag <= 5 ? mag / 2 : mag, top = Math.ceil(mx / step) * step, bot = Math.floor(mn / step) * step, y = v => Tp + ph - (v - bot) / (top - bot) * ph;
  x.strokeStyle = '#e5e7eb'; x.fillStyle = '#555'; x.textAlign = 'right'; x.lineWidth = 1; for (let t = bot; t <= top + 1e-9; t += step) { x.beginPath(); x.moveTo(L, y(t)); x.lineTo(W - R, y(t)); x.stroke(); x.fillText(+t.toPrecision(6), L - 6, y(t)); }
  const n = d.labels.length, gw = pw / n; x.textAlign = 'center';
  d.labels.forEach((l, i) => { x.fillStyle = '#333'; x.save(); x.translate(L + gw * (i + .5), H - B + 14); if (n > 12) x.rotate(-.6); x.fillText(l.slice(0, 10), 0, 0); x.restore(); });
  d.series.forEach((s, si) => {
    x.fillStyle = x.strokeStyle = PAL[si % 8];
    if (type === 'bar') { const bw = gw * .8 / d.series.length; s.v.forEach((a, i) => { const bx = L + gw * i + gw * .1 + bw * si; x.fillRect(bx, Math.min(y(a), y(0 < bot ? bot : 0)), bw - 2, Math.abs(y(a) - y(0 < bot ? bot : 0))); }); }
    else { x.lineWidth = 3; x.beginPath(); s.v.forEach((a, i) => { const px = L + gw * (i + .5); i ? x.lineTo(px, y(a)) : x.moveTo(px, y(a)); }); x.stroke(); s.v.forEach((a, i) => { x.beginPath(); x.arc(L + gw * (i + .5), y(a), 4, 0, 7); x.fill(); }); }
    if (d.series.length > 1) { x.fillRect(L + si * 130, 12, 14, 14); x.fillStyle = '#111'; x.textAlign = 'left'; x.fillText(s.name.slice(0, 12), L + si * 130 + 20, 20); }
  });
}
function openChart() {
  const q = norm(); if (q.r1 === q.r2 && q.c1 === q.c2) return App.toast(App.t('s_sel'), true);
  const box = document.createElement('div'), cv = document.createElement('canvas'); cv.className = 'chart';
  box.innerHTML = `<div class="tabs"><button data-k="bar" data-i18n="s_bar"></button><button data-k="line" data-i18n="s_line"></button><button data-k="pie" data-i18n="s_pie"></button></div>`; box.appendChild(cv); App.i18n(box);
  const d = chartData(); let kind = 'bar'; const go = () => { $$('[data-k]', box).forEach(b => b.classList.toggle('on', b.dataset.k === kind)); drawChart(cv, kind, d); };
  $$('[data-k]', box).forEach(b => b.onclick = () => { kind = b.dataset.k; go(); }); go();
  App.modal({ title: App.t('s_chart'), body: box, buttons: [{ label: '\u2B07\uFE0F ' + App.t('s_pngs'), cls: 'ok', fn: () => cv.toBlob(b => App.download(b, 'chart.png')) }, { label: App.t('close'), cls: 'sec', fn: App.closeModal }] });
}


/* ---------- documents (autosave) ---------- */
const hasData = () => T.book.sheets.some(s => Object.values(s.cells).some(c => c.v !== '' && c.v != null));
async function persist() {
  clearTimeout(saveT); if (!T.doc || !T.docDirty) return; T.docDirty = false; if (T.doc.isNew && !hasData()) return;
  try { recalc(); const blob = buildXlsx(), book = JSON.parse(dump(T.book)); await App.DB.put('files', { id: T.doc.id, type: 'sheet', name: T.doc.name, ext: 'xlsx', mime: blob.type, blob, state: { book, name: T.doc.name }, size: blob.size, updated: Date.now() }); T.doc.isNew = false; }
  catch (e) { console.warn('sheet save', e); }
}
function mark() { if (!T.doc) return; T.docDirty = true; clearTimeout(saveT); saveT = setTimeout(persist, 1200); }

/* ---------- small helpers ---------- */
const icon = n => App.ico(n);
function menu(title, items) {
  const b = document.createElement('div'); b.className = 'list';
  items.filter(Boolean).forEach(it => { const x = document.createElement('button'); x.className = 'btn sec' + (it.red ? ' red' : ''); x.style.justifyContent = 'flex-start'; x.textContent = it.label; x.onclick = () => { App.closeModal(); setTimeout(it.fn, 200); }; b.appendChild(x); });
  App.modal({ title, body: b });
}
const SWATCH = ['#000000', '#ffffff', '#ef4444', '#f97316', '#f59e0b', '#facc15', '#22c55e', '#10b981', '#06b6d4', '#3b82f6', '#6366f1', '#a855f7', '#ec4899', '#94a3b8', '#fde68a', '#bbf7d0', '#bfdbfe', '#fbcfe8'];
function pickColor(title, cb) {
  const b = document.createElement('div');
  b.innerHTML = '<div class="swatches">' + SWATCH.map(c => `<button class="sw" data-c="${c}" style="background:${c}"></button>`).join('') + `</div><div class="row" style="margin-top:12px"><button class="btn sec grow" data-c="">${App.t('s_none')}</button><label class="btn sec grow" style="position:relative">${App.t('s_custom')}<input type="color" id="sx-cc" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label></div>`;
  b.onclick = e => { const x = e.target.closest('button[data-c]'); if (x) { App.closeModal(); cb(x.dataset.c); } };
  App.modal({ title, body: b }); $('#sx-cc', b).onchange = e => { App.closeModal(); cb(e.target.value); };
}
function applyFmt(fn) { snap(); eachSel((r, c) => { fn(sh().cells[K(r, c)] ||= { v: '' }); }); changed(); }
const toggle = k => { const cur = (sh().cells[K(T.cur.r, T.cur.c)] || {})[k]; applyFmt(c => { c[k] = cur ? 0 : 1; }); };

/* ---------- editor ---------- */
function bars() {
  const ed = T.ed, act = T.active;
  $('#sx-lf', ed).innerHTML = icon(act ? 'check' : 'arrowLeft'); $('#sx-lf', ed).classList.toggle('pill', act);
  $('#sx-ins', ed).classList.toggle('hidden', !act); $('#sx-title', ed).style.visibility = act ? 'hidden' : 'visible';
  $('#sx-tabs', ed).classList.toggle('hidden', act); $('#sx-edit', ed).classList.toggle('hidden', !act);
}
function renderTabs() {
  const box = $('#sx-tabs', T.ed); box.innerHTML = `<button class="sxb" id="sx-all" aria-label="sheets">${icon('menu')}</button><div class="sxts" id="sx-ts"></div><button class="sxb sq" id="sx-addsh" aria-label="add sheet">${icon('plus')}</button>`;
  const ts = $('#sx-ts', box); T.book.sheets.forEach((s, i) => { const b = document.createElement('button'); b.className = 'pillt' + (i === T.book.cur ? ' on' : ''); b.innerHTML = App.esc(s.name) + (i === T.book.cur ? icon('chevronDown') : ''); b.onclick = () => i === T.book.cur ? sheetMenu() : switchSheet(i); ts.appendChild(b); });
  const on = $('.on', ts); on && on.scrollIntoView({ inline: 'center', block: 'nearest' });
  $('#sx-addsh', box).onclick = () => { snap(); T.book.sheets.push({ name: 'Sheet' + (T.book.sheets.length + 1), cells: {}, rows: 100, cols: 26 }); switchSheet(T.book.sheets.length - 1); };
  $('#sx-all', box).onclick = () => menu(App.t('s_all'), T.book.sheets.map((s, i) => ({ label: (i === T.book.cur ? '\u2713 ' : '') + s.name, fn: () => switchSheet(i) })));
}
function switchSheet(i) { T.book.cur = i; T.sel = { r1: 0, c1: 0, r2: 0, c2: 0 }; T.cur = { r: 0, c: 0 }; T.active = false; renderTabs(); buildGrid(); bars(); mark(); }
function sheetMenu() {
  const s = sh(), i = T.book.cur, n = T.book.sheets.length;
  menu(s.name, [
    { label: App.t('s_rename'), fn: () => { const v = prompt(App.t('s_shn'), s.name); if (v && v.trim()) { snap(); s.name = v.trim().slice(0, 31); renderTabs(); mark(); } } },
    { label: App.t('s_dup'), fn: () => { snap(); const c = JSON.parse(dump(s)); c.name = ('Copy of ' + s.name).slice(0, 31); T.book.sheets.splice(i + 1, 0, c); switchSheet(i + 1); } },
    i > 0 && { label: App.t('s_ml'), fn: () => { snap(); [T.book.sheets[i - 1], T.book.sheets[i]] = [T.book.sheets[i], T.book.sheets[i - 1]]; T.book.cur = i - 1; renderTabs(); mark(); } },
    i < n - 1 && { label: App.t('s_mr'), fn: () => { snap(); [T.book.sheets[i + 1], T.book.sheets[i]] = [T.book.sheets[i], T.book.sheets[i + 1]]; T.book.cur = i + 1; renderTabs(); mark(); } },
    n > 1 && { label: App.t('s_del'), red: 1, fn: () => { if (!confirm(App.t('s_dsq'))) return; snap(); T.book.sheets.splice(i, 1); switchSheet(0); } },
  ]);
}
function insertMenu() {
  const q = norm();
  menu('+', [
    { label: App.t('s_ira'), fn: () => insRow(q.r1) }, { label: App.t('s_irb'), fn: () => insRow(q.r2 + 1) },
    { label: App.t('s_ica'), fn: () => insCol(q.c1) }, { label: App.t('s_icb'), fn: () => insCol(q.c2 + 1) },
    { label: App.t('s_dr'), fn: () => delRows(q.r1, q.r2) }, { label: App.t('s_dc'), fn: () => delCols(q.c1, q.c2) },
    { label: App.t('s_fd'), fn: () => fillSel('d') }, { label: App.t('s_fr'), fn: () => fillSel('r') },
    { label: App.t('s_chart'), fn: openChart }, { label: App.t('s_clear'), fn: () => { snap(); eachSel((r, c) => setRaw(r, c, '')); changed(); } },
  ]);
}
function moreMenu() {
  menu(T.doc.name, [
    { label: App.t('s_rename'), fn: renameDoc }, { label: App.t('s_chart'), fn: openChart },
    { label: App.t('s_dl'), fn: () => { persist(); App.download(buildXlsx(), T.doc.name + '.xlsx'); } }, { label: App.t('s_dlcsv'), fn: () => App.download(buildCsv(), T.doc.name + '.csv') },
    { label: App.t('s_import'), fn: async () => { const [f] = await App.pick('.xlsx,.xls,.csv,.tsv,.ods'); if (f) importFile(f); } },
    { label: App.t('s_del'), red: 1, fn: () => deleteDoc(T.doc.id, true) },
  ]);
}
function renameDoc() { const v = prompt(App.t('s_ssn'), T.doc.name); if (v && v.trim()) { T.doc.name = v.trim().slice(0, 60); $('#sx-title', T.ed).textContent = T.doc.name; T.docDirty = true; mark(); } }
async function deleteDoc(id, fromEditor) {
  if (!confirm(App.t('s_dssq'))) return; await App.DB.del('files', id);
  if (fromEditor) { T.doc = null; T.docDirty = false; App.closeLayer(); } else renderList();
}
function formatPanel() {
  const c = sh().cells[K(T.cur.r, T.cur.c)] || {}, b = document.createElement('div');
  const pills = (key, opts, cur) => `<div class="pills">${opts.map(([v, l]) => `<button class="btn sec${String(cur || '') === String(v) ? ' on' : ''}" data-k="${key}" data-v="${v}">${l}</button>`).join('')}</div>`;
  b.innerHTML = `<h3>${App.t('s_nf')}</h3>${pills('nf', [['g', App.t('s_g')], ['2', App.t('s_2')], ['n', App.t('s_n')], ['c', App.t('s_c')], ['p', App.t('s_p')]], c.nf || 'g')}
    <h3 style="margin-top:14px">${App.t('s_text')}</h3><div class="pills"><button class="btn sec" data-t="b"><b>B</b></button><button class="btn sec" data-t="i"><i>I</i></button><button class="btn sec" data-t="s"><s>S</s></button><button class="btn sec" data-t="wr">${icon('wrap')}</button><button class="btn sec" data-t="bd">${icon('grid4')}</button></div>
    <h3 style="margin-top:14px">${App.t('s_fs')}</h3>${pills('fs', [['', 'Auto'], ['10', '10'], ['12', '12'], ['14', '14'], ['16', '16'], ['20', '20'], ['24', '24']], c.fs)}
    <h3 style="margin-top:14px">${App.t('s_al')}</h3>${pills('al', [['', 'Auto'], ['l', icon('alignL')], ['c', icon('alignC')], ['r', icon('alignR')]], c.al)}
    <div class="row" style="margin-top:14px"><button class="btn sec grow" data-p="c">${App.t('s_tc')}</button><button class="btn sec grow" data-p="bg">${App.t('s_bgc')}</button></div>`;
  b.onclick = e => {
    const x = e.target.closest('button'); if (!x) return;
    if (x.dataset.k) { const k = x.dataset.k, v = x.dataset.v; applyFmt(cell => { if (k === 'fs') cell.fs = v ? +v : 0; else if (k === 'nf') cell.nf = v; else cell[k] = v; }); $$('[data-k="' + k + '"]', b).forEach(y => y.classList.toggle('on', y === x)); }
    else if (x.dataset.t) { toggle(x.dataset.t); x.classList.toggle('on'); }
    else if (x.dataset.p) { const k = x.dataset.p; App.closeModal(); setTimeout(() => pickColor(App.t(k === 'c' ? 's_tc' : 's_bgc'), v => applyFmt(cell => { cell[k] = v; })), 200); }
  };
  $$('[data-t]', b).forEach(y => y.classList.toggle('on', !!c[y.dataset.t]));
  App.modal({ title: App.t('s_fmt'), body: b, buttons: [{ label: App.t('close'), cls: 'sec', fn: App.closeModal }] });
}
function drag(h, onMove) {
  h.addEventListener('pointerdown', e => {
    e.stopPropagation(); e.preventDefault();
    const mv = ev => { const o = document.elementFromPoint(ev.clientX, ev.clientY), td = o && o.closest('td[data-r]'); if (td) onMove(+td.dataset.r, +td.dataset.c); };
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); paintSel(); };
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  });
}
function buildEditor() {
  const tb = (id, ico, cap) => `<button class="tbtn" id="${id}">${icon(ico)}${cap ? `<small>${cap}</small>` : ''}</button>`;
  const ed = document.createElement('div'); ed.className = 'sx hidden';
  ed.innerHTML = `
  <div class="sxbar"><button class="sxb" id="sx-lf"></button><div class="sxtitle" id="sx-title"></div>
    <button class="sxb" id="sx-un" aria-label="undo">${icon('undo')}</button><button class="sxb" id="sx-re" aria-label="redo">${icon('redo')}</button>
    <button class="sxb hidden" id="sx-ins" aria-label="insert">${icon('plus')}</button><button class="sxb" id="sx-sv" aria-label="save">${icon('save')}</button><button class="sxb" id="sx-mo" aria-label="more">${icon('more')}</button></div>
  <div class="sxwrap" id="sx-wrap"></div>
  <div class="sxbot"><div class="sxtabs" id="sx-tabs"></div>
    <div id="sx-edit" class="hidden"><div class="sxfx"><span class="fxi">fx</span><input type="text" id="sx-fx" autocomplete="off" autocapitalize="off" placeholder="${App.esc(App.t('s_enter'))}"></div>
      <div class="sxtool"><div class="sxscroll">
        <button class="tbtn" id="sx-t-b"><b>B</b></button><button class="tbtn" id="sx-t-i">${icon('italic')}</button><button class="tbtn" id="sx-t-s">${icon('strike')}</button>
        <button class="tbtn" id="sx-tc"><b>A</b><i class="bar"></i></button><span class="sep"></span>
        <button class="tbtn" id="sx-al">${icon('alignL')}</button><button class="tbtn" id="sx-t-wr">${icon('wrap')}</button><span class="sep"></span>
        <button class="tbtn" id="sx-bg">${icon('bucket')}<i class="bar"></i></button><button class="tbtn" id="sx-t-bd">${icon('grid4')}</button><span class="sep"></span>
        ${tb('sx-ar', 'rows', '+Row')}${tb('sx-ac', 'cols', '+Col')}${tb('sx-fm', 'fillh', App.t('s_dragfill'))}
      </div><button class="sxfmt" id="sx-fmt" aria-label="format">${icon('type')}</button></div></div></div>`;
  return ed;
}
function fitVV() { const v = window.visualViewport; if (!v || !T.open) return; T.ed.style.height = v.height + 'px'; T.ed.style.transform = `translateY(${v.offsetTop}px)`; }
function openDoc(doc) { T.doc = doc; T.book = doc.book; T.undo = []; T.redo = []; T.active = false; T.sel = { r1: 0, c1: 0, r2: 0, c2: 0 }; T.cur = { r: 0, c: 0 }; recalc(); showEditor(); }
function showEditor() {
  if (!T.open) App.pushLayer(closeEditor); T.open = true; T.ed.classList.remove('hidden'); document.body.classList.add('sx-open'); $('#sx-title', T.ed).textContent = T.doc.name;
  renderTabs(); buildGrid(); bars(); fitVV(); T.wrap.scrollTop = 0; T.wrap.scrollLeft = 0;
}
function closeEditor() { if (!T.open) return; T.open = false; T.active = false; T.editing = null; T.ed.classList.add('hidden'); T.ed.style.height = ''; T.ed.style.transform = ''; document.body.classList.remove('sx-open'); persist().then(renderList); }
function newDoc() { openDoc({ id: App.uid(), name: App.t('s_title'), book: newBook(), isNew: true }); }

/* ---------- list screen ---------- */
function mini(book) {
  book.sheets.forEach(x => x._c = null); const s = book.sheets[0]; let h = '<table class="mini">';
  for (let r = 0; r < 8; r++) { h += '<tr>'; for (let c = 0; c < 6; c++) { const cell = s.cells[K(r, c)] || {}; let t = ''; try { t = display(s, r, c).t; } catch (e) { } h += `<td style="${cell.bg ? 'background:' + cell.bg + ';' : ''}${cell.c ? 'color:' + cell.c + ';' : ''}${cell.b ? 'font-weight:700' : ''}">${App.esc(t)}</td>`; } h += '</tr>'; }
  return h + '</table>';
}
async function renderList() {
  if (!T.el) return; const box = $('#sx-cards', T.el); const files = (await App.DB.all('files')).filter(f => f.type === 'sheet').sort((a, b) => b.updated - a.updated);
  box.innerHTML = files.length ? '' : `<div class="empty" style="grid-column:1/-1;font-size:15px">${icon('table')}<br>${App.t('s_empty')}</div>`;
  files.forEach(f => {
    const d = document.createElement('div'); d.className = 'sxcard';
    d.innerHTML = `<div class="sxh"><span class="sxi">${icon('table')}</span><b>${App.esc(f.name)}</b><button class="sxm" aria-label="menu">${icon('more')}</button></div><div class="mw">${f.state && f.state.book ? mini(f.state.book) : ''}</div>`;
    const open = () => T.openFile(f);
    d.onclick = e => { if (e.target.closest('.sxm')) { e.stopPropagation(); menu(f.name, [
      { label: App.t('s_open'), fn: open },
      { label: App.t('s_rename'), fn: async () => { const v = prompt(App.t('s_ssn'), f.name); if (v && v.trim()) { f.name = v.trim().slice(0, 60); if (f.state) f.state.name = f.name; await App.DB.put('files', f); renderList(); } } },
      { label: App.t('s_dl'), fn: () => App.download(f.blob, f.name + '.xlsx') },
      { label: App.t('s_del'), red: 1, fn: () => deleteDoc(f.id, false) }]); } else open(); };
    box.appendChild(d);
  });
}

/* ---------- mount ---------- */
T.mount = function (el) {
  T.el = el;
  el.innerHTML = `<div class="sxsort"><span>${icon('chevronDown')}</span><b data-i18n="s_sort"></b></div><div class="sxcards" id="sx-cards"></div>
  <div class="sxfabw" id="sx-fabw"><div class="sxfabm hidden" id="sx-fabm"><button class="sxpill" id="sx-imp">${icon('fileText')}<span data-i18n="s_import"></span></button><button class="sxpill" id="sx-new">${icon('pencil')}<span data-i18n="s_new"></span></button></div><button class="sxfab" id="sx-fab" aria-label="new">${icon('plus')}</button></div>`;
  T.ed = buildEditor(); document.body.appendChild(T.ed); T.wrap = $('#sx-wrap', T.ed);
  T.fh = document.createElement('div'); T.fh.className = 'fillh'; T.hbr = document.createElement('div'); T.hbr.className = 'hnd br'; T.htl = document.createElement('div'); T.htl.className = 'hnd tl';
  const fab = $('#sx-fab', el), fm = $('#sx-fabm', el), setFab = on => { fm.classList.toggle('hidden', !on); fab.innerHTML = icon(on ? 'x' : 'plus'); };
  fab.onclick = () => setFab(fm.classList.contains('hidden')); $('#sx-new', el).onclick = () => { setFab(false); newDoc(); };
  $('#sx-imp', el).onclick = async () => { setFab(false); const [f] = await App.pick('.xlsx,.xls,.csv,.tsv,.ods'); if (f) importFile(f); };
  const $e = s => $(s, T.ed);
  $e('#sx-lf').onclick = () => { if (T.active) { const fx = $e('#sx-fx'); if (document.activeElement === fx) fx.blur(); else { T.active = false; paintSel(); bars(); } } else App.closeLayer(); };
  $e('#sx-un').onclick = () => { const p = T.undo.pop(); if (!p) return; T.redo.push(dump(T.book)); restore(p); };
  $e('#sx-re').onclick = () => { const p = T.redo.pop(); if (!p) return; T.undo.push(dump(T.book)); restore(p); };
  $e('#sx-ins').onclick = insertMenu; $e('#sx-mo').onclick = moreMenu; $e('#sx-title').onclick = renameDoc;
  $e('#sx-sv').onclick = () => App.onSaveBtn();
  $e('#sx-fx').onchange = e => { snap(); setRaw(T.cur.r, T.cur.c, e.target.value); changed(); };
  $e('#sx-fx').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); select(T.cur.r + 1, T.cur.c); } };
  $e('#sx-fx').onfocus = () => { setTimeout(() => { const td = tdAt(T.cur.r, T.cur.c); td && td.scrollIntoView({ block: 'nearest', inline: 'nearest' }); }, 300); };
  ['b', 'i', 's', 'wr', 'bd'].forEach(k => $e('#sx-t-' + k).onclick = () => toggle(k));
  $e('#sx-tc').onclick = () => pickColor(App.t('s_tc'), v => applyFmt(c => { c.c = v; }));
  $e('#sx-bg').onclick = () => pickColor(App.t('s_bgc'), v => applyFmt(c => { c.bg = v; }));
  $e('#sx-al').onclick = () => { const a = (sh().cells[K(T.cur.r, T.cur.c)] || {}).al; const n = a === 'l' ? 'c' : a === 'c' ? 'r' : a === 'r' ? '' : 'l'; applyFmt(c => { c.al = n; }); };
  $e('#sx-ar').onclick = () => insRow(norm().r2 + 1); $e('#sx-ac').onclick = () => insCol(norm().c2 + 1);
  $e('#sx-fm').onclick = () => { T.fillMode = !T.fillMode; paintSel(); App.toast(T.fillMode ? App.t('s_dragfill') + ' ON' : 'OFF'); };
  $e('#sx-fmt').onclick = formatPanel;
  /* grid events */
  let pt = 'mouse', down = false;
  T.wrap.addEventListener('pointerdown', e => {
    pt = e.pointerType; const td = e.target.closest('td[data-r]'); if (!td || e.target.closest('.fillh,.hnd') || T.editing) return;
    if (pt === 'mouse' && e.button === 0 && !e.shiftKey) { down = true; T.active = true; T.cur = { r: +td.dataset.r, c: +td.dataset.c }; T.sel = { r1: T.cur.r, c1: T.cur.c, r2: T.cur.r, c2: T.cur.c }; paintSel(); bars(); }
  });
  T.wrap.addEventListener('pointermove', e => { if (!down) return; const o = document.elementFromPoint(e.clientX, e.clientY), td = o && o.closest('td[data-r]'); if (td) { T.sel.r2 = +td.dataset.r; T.sel.c2 = +td.dataset.c; paintSel(); } });
  window.addEventListener('pointerup', () => { down = false; });
  T.wrap.addEventListener('click', e => {
    const th = e.target.closest('th'); if (th) { T.active = true; if (th.dataset.ch !== undefined) { const c = +th.dataset.ch; T.cur = { r: 0, c }; T.sel = { r1: 0, c1: c, r2: sh().rows - 1, c2: c }; } else if (th.dataset.rh !== undefined) { const r = +th.dataset.rh; T.cur = { r, c: 0 }; T.sel = { r1: r, c1: 0, r2: r, c2: sh().cols - 1 }; } paintSel(); bars(); return; }
    const td = e.target.closest('td[data-r]'); if (!td || T.editing) return; const r = +td.dataset.r, c = +td.dataset.c, q = norm(), single = q.r1 === q.r2 && q.c1 === q.c2, same = T.active && single && T.cur.r === r && T.cur.c === c;
    if (e.shiftKey) return select(r, c, true);
    if (same) { if (pt === 'mouse') return startEdit(r, c); return $e('#sx-fx').focus(); }
    select(r, c);
  });
  drag(T.hbr, (r, c) => { const q = norm(); T.sel = { r1: q.r1, c1: q.c1, r2: r, c2: c }; paintSel(); });
  drag(T.htl, (r, c) => { const q = norm(); T.sel = { r1: r, c1: c, r2: q.r2, c2: q.c2 }; paintSel(); });
  /* fill handle (drag fill mode) */
  let fill = null;
  const fmv = e => {
    if (!fill) return; $$('td.fillp', T.tb).forEach(x => x.classList.remove('fillp')); const o = document.elementFromPoint(e.clientX, e.clientY), td = o && o.closest('td[data-r]'); if (!td) return;
    const tr = +td.dataset.r, tc = +td.dataset.c, q = fill.q, dr = tr > q.r2 ? tr - q.r2 : tr < q.r1 ? tr - q.r1 : 0, dc = tc > q.c2 ? tc - q.c2 : tc < q.c1 ? tc - q.c1 : 0;
    if (!dr && !dc) { fill.ext = null; return; }
    if (Math.abs(dr) >= Math.abs(dc)) { fill.ext = { dir: dr > 0 ? 'd' : 'u', n: Math.abs(dr) }; const a = dr > 0 ? q.r2 + 1 : tr, b = dr > 0 ? tr : q.r1 - 1; for (let r = a; r <= b; r++) for (let c = q.c1; c <= q.c2; c++) { const t = tdAt(r, c); t && t.classList.add('fillp'); } }
    else { fill.ext = { dir: dc > 0 ? 'r' : 'l', n: Math.abs(dc) }; const a = dc > 0 ? q.c2 + 1 : tc, b = dc > 0 ? tc : q.c1 - 1; for (let c = a; c <= b; c++) for (let r = q.r1; r <= q.r2; r++) { const t = tdAt(r, c); t && t.classList.add('fillp'); } }
  };
  const fend = () => { window.removeEventListener('pointermove', fmv); window.removeEventListener('pointerup', fend); window.removeEventListener('pointercancel', fend); if (!fill) return; $$('td.fillp', T.tb).forEach(x => x.classList.remove('fillp')); const f = fill; fill = null; if (!f.ext) return; snap(); fillRange(f.q, f.ext.dir, f.ext.n); const q = f.q, n = f.ext.n; T.sel = { r1: f.ext.dir === 'u' ? q.r1 - n : q.r1, r2: f.ext.dir === 'd' ? q.r2 + n : q.r2, c1: f.ext.dir === 'l' ? q.c1 - n : q.c1, c2: f.ext.dir === 'r' ? q.c2 + n : q.c2 }; changed(); };
  T.fh.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); fill = { q: norm(), ext: null }; window.addEventListener('pointermove', fmv); window.addEventListener('pointerup', fend); window.addEventListener('pointercancel', fend); });
  document.addEventListener('keydown', e => {
    if (!T.open || !T.active || T.editing || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || !$('#modal').classList.contains('hidden')) return;
    const { r, c } = T.cur, ex = e.shiftKey, k = e.key;
    if (k === 'ArrowDown') select(r + 1, c, ex), e.preventDefault(); else if (k === 'ArrowUp') select(r - 1, c, ex), e.preventDefault(); else if (k === 'ArrowLeft') select(r, c - 1, ex), e.preventDefault(); else if (k === 'ArrowRight' || k === 'Tab') select(r, c + 1, ex), e.preventDefault();
    else if (k === 'Enter' || k === 'F2') { startEdit(r, c); e.preventDefault(); } else if (k === 'Delete' || k === 'Backspace') { snap(); eachSel((rr, cc) => setRaw(rr, cc, '')); changed(); e.preventDefault(); }
    else if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { startEdit(r, c, k); e.preventDefault(); }
  });
  if (window.visualViewport) { visualViewport.addEventListener('resize', fitVV); visualViewport.addEventListener('scroll', fitVV); }
  window.addEventListener('pagehide', persist); document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); });
  renderList();
};
function restore(json) { T.book = JSON.parse(json); T.doc.book = T.book; T.cur = { r: Math.min(T.cur.r, sh().rows - 1), c: Math.min(T.cur.c, sh().cols - 1) }; T.sel = { r1: T.cur.r, c1: T.cur.c, r2: T.cur.r, c2: T.cur.c }; recalc(); renderTabs(); buildGrid(); bars(); mark(); }
T.hasContent = () => T.open && !!T.doc && hasData();
T.exportFile = async function () { recalc(); await persist(); return { id: T.doc.id, name: T.doc.name, ext: 'xlsx', blob: buildXlsx(), state: { book: JSON.parse(dump(T.book)), name: T.doc.name } }; };
T.getState = () => null;
T.openFile = async function (r) {
  if (r.state && r.state.book) { openDoc({ id: r.id, name: r.name, book: JSON.parse(dump(r.state.book)) }); }
  else await importFile(new File([r.blob], r.name + '.' + r.ext));
};
T.onShow = () => { renderList(); };
T.onLang = () => { renderList(); };
App.reg('sheet', T);
})();
