/* Image Resizer - Developed by Nahin */
(() => {
App.addLang({
  i_gallery: 'Gallery', i_camera: 'Camera', i_hint: 'Pick one or many images to start', i_w: 'Width (px)', i_h: 'Height (px)', i_tl: 'File size (max, optional)', i_tph: 'e.g. 200',
  i_before: 'Before', i_after: 'After', i_save: 'Download', i_saveall: 'Save all', i_remove: 'Remove', i_clear: 'Clear all', i_bad: 'Could not read this image', i_saved: 'saved smaller',
  i_tmet: 'target met', i_tsm: 'already below target', i_tmin: 'could not reach target',
}, {
  i_gallery: 'গ্যালারি', i_camera: 'ক্যামেরা', i_hint: 'এক বা একাধিক ছবি বেছে নিন', i_w: 'প্রস্থ (px)', i_h: 'উচ্চতা (px)', i_tl: 'ফাইল সাইজ (সর্বোচ্চ, ঐচ্ছিক)', i_tph: 'যেমন 200',
  i_before: 'আগে', i_after: 'পরে', i_save: 'ডাউনলোড', i_saveall: 'সব সেভ', i_remove: 'বাদ দিন', i_clear: 'সব মুছুন', i_bad: 'ছবিটি পড়া যায়নি', i_saved: 'ছোট হয়েছে',
  i_tmet: 'টার্গেট পূরণ', i_tsm: 'আগেই টার্গেটের চেয়ে ছোট', i_tmin: 'টার্গেটে পৌঁছানো যায়নি',
});

const T = {
  libs: ['libs/jszip.min.js'], items: [], bm: new Map(), run: 0,
  s: { w: '', h: '', tVal: '', tUnit: 'KB' },

  mount(el) {
    el.innerHTML = `
    <div class="panel"><div class="row">
      <button class="btn grow" id="im-gal">${App.ico('image')} <span data-i18n="i_gallery"></span></button>
      <button class="btn sec grow" id="im-cam">${App.ico('camera')} <span data-i18n="i_camera"></span></button></div>
      <p class="muted" id="im-hint" data-i18n="i_hint" style="margin:10px 0 0"></p></div>
    <div class="panel"><div class="row">
      <label class="f"><span data-i18n="i_w"></span><input id="im-w" type="number" min="1" inputmode="numeric"></label>
      <label class="f"><span data-i18n="i_h"></span><input id="im-h" type="number" min="1" inputmode="numeric"></label></div>
      <label class="f" style="margin-top:12px"><span data-i18n="i_tl"></span>
        <div class="row" style="flex-wrap:nowrap"><input id="im-tv" type="number" min="1" inputmode="numeric" data-i18n-ph="i_tph" class="grow"><select id="im-tu" style="width:100px"><option>KB</option><option>MB</option></select></div></label></div>
    <div class="row" style="margin-bottom:12px"><button class="btn ok grow" id="im-all">${App.ico('download')} <span data-i18n="i_saveall"></span></button><button class="btn sec" id="im-clr">${App.ico('trash')} <span data-i18n="i_clear"></span></button></div>
    <div class="list" id="im-list"></div>`;
    const $e = s => $(s, el), s = T.s;
    $e('#im-gal').onclick = async () => T.add(await App.pick('image/*', true));
    $e('#im-cam').onclick = async () => T.add(await App.pick('image/*', false, true));
    $e('#im-w').oninput = e => { s.w = e.target.value; T.sched(); };
    $e('#im-h').oninput = e => { s.h = e.target.value; T.sched(); };
    $e('#im-tv').oninput = e => { s.tVal = e.target.value; T.sched(); };
    $e('#im-tu').onchange = e => { s.tUnit = e.target.value; T.sched(); };
    $e('#im-all').onclick = () => App.onSaveBtn();
    $e('#im-clr').onclick = () => { T.items.forEach(T.free); T.items = []; T.renderList(); App.touch('image'); };
    T.el = el; T.sync();
  },
  sync() { const el = T.el, s = T.s; $('#im-w', el).value = s.w; $('#im-h', el).value = s.h; $('#im-tv', el).value = s.tVal; $('#im-tu', el).value = s.tUnit; },
  async add(files, saved) {
    files = files.filter(f => f.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp)$/i.test(f.name)); if (!files.length) return;
    App.busy(true);
    try {
      for (const f of files) {
        const it = { id: App.uid(), blob: f, name: (f.name || 'photo').replace(/\.[^.]+$/, ''), w: 0, h: 0 };
        try { const b = await T.bitmap(it); it.w = b.width; it.h = b.height; if (saved) it.fileId = saved; T.items.push(it); }
        catch (e) { App.toast(App.t('i_bad') + ': ' + f.name, true); }
      }
    } finally { App.busy(false); }
    T.renderList(); T.sched(); App.touch('image');
  },
  async bitmap(it) {
    if (T.bm.has(it.id)) return T.bm.get(it.id);
    let b;
    try { b = await createImageBitmap(it.blob); }
    catch (e) { b = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(it.blob); }); }
    T.bm.set(it.id, b); return b;
  },
  free(it) { T.bm.delete(it.id); it.srcUrl && URL.revokeObjectURL(it.srcUrl); it.outUrl && URL.revokeObjectURL(it.outUrl); },
  renderList() {
    const L = $('#im-list', T.el); L.innerHTML = '';
    $('#im-hint', T.el).classList.toggle('hidden', T.items.length > 0);
    if (!T.items.length) return;
    T.items.forEach(it => {
      it.srcUrl ||= URL.createObjectURL(it.blob);
      const d = document.createElement('div'); d.className = 'imgcard'; d.dataset.id = it.id;
      d.innerHTML = `<div class="row"><div class="meta grow" style="min-width:0"><b style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${App.esc(it.name)}</b>
        <div class="stat"><span data-i18n="i_before"></span>: <b>${it.w}&times;${it.h}</b> &middot; <b>${App.fmtSize(it.blob.size)}</b></div>
        <div class="stat"><span data-i18n="i_after"></span>: <b class="o">...</b></div></div></div>
        <div class="imgcmp"><div><img src="${it.srcUrl}" alt=""><span data-i18n="i_before"></span></div><div><img class="oi" alt=""><span data-i18n="i_after"></span></div></div>
        <div class="row" style="margin-top:10px"><button class="btn ok sm grow dl">${App.ico('download')} <span data-i18n="i_save"></span></button><button class="btn sec sm rm">${App.ico('x')} <span data-i18n="i_remove"></span></button></div>`;
      d.querySelector('.dl').onclick = async () => { try { await T.ready(); const r = T.rec(it); await T.store(r); App.download(r.blob, r.name + '.' + r.ext); App.toast(App.t('saved')); } catch (e) { App.toast(e.message, true); } };
      d.querySelector('.rm').onclick = () => { T.free(it); T.items = T.items.filter(x => x !== it); T.renderList(); App.touch('image'); };
      L.appendChild(d); if (it.out) T.paint(it);
    });
    App.i18n(L);
  },
  paint(it) {
    const d = $(`[data-id="${it.id}"]`, T.el); if (!d) return;
    const pct = Math.round((1 - it.out.size / it.blob.size) * 100);
    $('.o', d).innerHTML = `${it.ow}&times;${it.oh} &middot; ${App.fmtSize(it.out.size)} ` + (pct > 0 ? `<span class="good">(${pct}% ${App.t('i_saved')})</span>` : `<span>(+${-pct}%)</span>`);
    $('.oi', d).src = it.outUrl;
    if (it.note) { const t = T.s.tVal + ' ' + T.s.tUnit, m = it.note === 'min' ? '<span style="color:#b45309"> &#9888; ' + App.t('i_tmin') + '</span>' : '<span class="good"> &#10003; ' + App.t(it.note === 'small' ? 'i_tsm' : 'i_tmet') + ' (&le; ' + t + ')</span>'; $('.o', d).insertAdjacentHTML('beforeend', m); }
  },
  sched() { clearTimeout(T._st); T._st = setTimeout(() => { T.prom = T.processAll(); }, 220); App.touch('image'); },
  async ready() { clearTimeout(T._st); if (T.items.some(i => !i.out)) T.prom = T.processAll(); await T.prom; },
  async processAll() {
    const my = ++T.run;
    for (const it of T.items) {
      if (my !== T.run) return;
      try { await T.proc(it); T.paint(it); } catch (e) { console.error(e); App.toast(App.t('err') + ': ' + e.message, true); }
    }
  },
  async proc(it) {
    const s = T.s, bm = await T.bitmap(it), ar = it.w / it.h; let w = +s.w || 0, h = +s.h || 0, exact = false;
    if (!w && !h) { w = it.w; h = it.h; } else if (!w) w = Math.round(h * ar); else if (!h) h = Math.round(w / ar); else exact = true;
    let tw = Math.max(1, Math.min(w, 12000)), th = Math.max(1, Math.min(h, 12000));
    const target = +s.tVal > 0 ? s.tVal * (s.tUnit === 'MB' ? 1048576 : 1024) : 0, fmt = (!target && it.blob.type === 'image/png') ? 'png' : 'jpeg', mime = 'image/' + fmt;
    const draw = (W, H) => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
      if (fmt === 'jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); }
      if (!exact) x.drawImage(bm, 0, 0, W, H);
      else { const sc = Math.max(W / it.w, H / it.h), dw = it.w * sc, dh = it.h * sc; x.drawImage(bm, (W - dw) / 2, (H - dh) / 2, dw, dh); }
      return c;
    };
    const enc = (c, q) => new Promise(r => c.toBlob(r, mime, q));
    let blob, W = tw, H = th, note = '';
    if (!target) blob = await enc(draw(W, H), fmt === 'png' ? undefined : .92);
    else {
      for (let round = 0; round < 8; round++) {
        const c = draw(W, H), top = await enc(c, .95); blob = top;
        if (top.size > target) {
          let lo = .03, hi = .95, best = null; for (let i = 0; i < 7; i++) { const q = (lo + hi) / 2, b2 = await enc(c, q); if (b2.size <= target) { best = b2; lo = q; } else hi = q; }
          blob = best || await enc(c, .03);
        }
        if (blob.size <= target) break;
        const k = Math.max(.5, Math.min(.92, Math.sqrt(target / blob.size) * .96)); W = Math.max(16, Math.round(W * k)); H = Math.max(16, Math.round(H * k));
      }
      note = blob.size <= target ? (blob.size < target * .5 && W === tw ? 'small' : 'met') : 'min';
    }
    if (!blob) throw new Error('Could not encode image');
    it.note = note; it.outUrl && URL.revokeObjectURL(it.outUrl); it.out = blob; it.ow = W; it.oh = H; it.outUrl = URL.createObjectURL(blob);
  },
  rec(it) {
    const ext = it.out.type === 'image/png' ? 'png' : it.out.type === 'image/webp' ? 'webp' : 'jpg';
    return { id: it.fileId ||= App.uid(), name: it.name.replace(/-resized$/, '') + '-resized', ext, blob: it.out, mime: it.out.type };
  },
  store: r => App.DB.put('files', { id: r.id, type: 'image', name: r.name, ext: r.ext, mime: r.mime, blob: r.blob, size: r.blob.size, updated: Date.now() }),
  hasContent: () => T.items.length > 0,
  async exportFile() { await T.ready(); return T.items.filter(i => i.out).map(T.rec); },
  getState: () => ({ s: T.s, items: T.items.map(i => ({ id: i.id, name: i.name, blob: i.blob, w: i.w, h: i.h, fileId: i.fileId })) }),
  async setState(st) {
    Object.assign(T.s, { w: st.s.w || '', h: st.s.h || '', tVal: st.s.tVal || '', tUnit: st.s.tUnit || 'KB' }); T.items.forEach(T.free); T.items = (st.items || []).map(i => ({ ...i })); T.sync();
    for (const i of T.items) { try { await T.bitmap(i); } catch (e) { i.bad = true; } }
    T.items = T.items.filter(i => !i.bad); T.renderList(); T.sched();
  },
  async openFile(r) { await T.add([new File([r.blob], r.name + '.' + r.ext, { type: r.blob.type })]); },
};
App.reg('image', T);
})();
