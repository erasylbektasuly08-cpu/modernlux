// Modernlux AR: builds a real-size 3D model (GLB) of a sign in the browser
// and shows it through the phone camera with <model-viewer> (WebXR on Android, Quick Look on iPhone).
(function () {
  const $ = id => document.getElementById(id);
  const tr = s => (window.I18N && I18N.tr) ? I18N.tr(s) : s;
  const mv = $('arView'); if (!mv) return;

  // ---------- tiny GLB writer ----------
  function glb(meshes, images) {
    const bin = [], views = [], accessors = [], gltfMeshes = [], nodes = [], materials = [], textures = [], imgs = [];
    let len = 0;
    const push = (buf, target) => {
      const pad = (4 - (len % 4)) % 4; if (pad) { bin.push(new Uint8Array(pad)); len += pad; }
      const u8 = new Uint8Array(buf.buffer || buf, buf.byteOffset || 0, buf.byteLength);
      bin.push(u8); const v = { buffer: 0, byteOffset: len, byteLength: u8.byteLength }; if (target) v.target = target;
      len += u8.byteLength; views.push(v); return views.length - 1;
    };
    images.forEach(png => { const bv = push(png); imgs.push({ bufferView: bv, mimeType: 'image/png' }); textures.push({ source: imgs.length - 1, sampler: 0 }); });
    meshes.forEach(m => {
      const n = m.pos.length / 3, min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
      for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const v = m.pos[i * 3 + k]; if (v < min[k]) min[k] = v; if (v > max[k]) max[k] = v; }
      const pa = accessors.push({ bufferView: push(new Float32Array(m.pos), 34962), componentType: 5126, count: n, type: 'VEC3', min, max }) - 1;
      const na = accessors.push({ bufferView: push(new Float32Array(m.nor), 34962), componentType: 5126, count: n, type: 'VEC3' }) - 1;
      const ua = accessors.push({ bufferView: push(new Float32Array(m.uv), 34962), componentType: 5126, count: n, type: 'VEC2' }) - 1;
      const ia = accessors.push({ bufferView: push(new Uint16Array(m.idx), 34963), componentType: 5123, count: m.idx.length, type: 'SCALAR' }) - 1;
      const mat = { pbrMetallicRoughness: { baseColorFactor: m.color || [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: m.rough ?? 0.6 }, doubleSided: true };
      if (m.tex != null) mat.pbrMetallicRoughness.baseColorTexture = { index: m.tex };
      if (m.emissive) { mat.emissiveFactor = m.emissive; if (m.tex != null && m.emTex) mat.emissiveTexture = { index: m.tex }; }
      if (m.alpha) mat.alphaMode = m.alpha;
      materials.push(mat);
      gltfMeshes.push({ primitives: [{ attributes: { POSITION: pa, NORMAL: na, TEXCOORD_0: ua }, indices: ia, material: materials.length - 1 }] });
      nodes.push({ mesh: gltfMeshes.length - 1 });
    });
    const json = {
      asset: { version: '2.0', generator: 'modernlux-ar' }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }],
      nodes, meshes: gltfMeshes, materials, accessors, bufferViews: views, buffers: [{ byteLength: len }],
      samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }]
    };
    if (imgs.length) { json.images = imgs; json.textures = textures; }
    const enc = new TextEncoder().encode(JSON.stringify(json));
    const jpad = (4 - enc.length % 4) % 4, bpad = (4 - len % 4) % 4;
    const total = 12 + 8 + enc.length + jpad + 8 + len + bpad, out = new Uint8Array(total), dv = new DataView(out.buffer);
    dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
    dv.setUint32(12, enc.length + jpad, true); dv.setUint32(16, 0x4E4F534A, true); out.set(enc, 20); out.fill(32, 20 + enc.length, 20 + enc.length + jpad);
    let o = 20 + enc.length + jpad; dv.setUint32(o, len + bpad, true); dv.setUint32(o + 4, 0x004E4942, true); o += 8;
    bin.forEach(b => { out.set(b, o); o += b.byteLength; });
    return new Blob([out], { type: 'model/gltf-binary' });
  }
  // quad facing +Z in a local frame, then placed with a function
  function quad(w, h, tf, uv = [0, 1, 1, 1, 1, 0, 0, 0]) {
    const p = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => tf(x, y));
    return { pos: p.flatMap(v => v.p), nor: p.flatMap(v => v.n), uv, idx: [0, 1, 2, 0, 2, 3] };
  }
  const merge = (list, extra) => {
    const m = { pos: [], nor: [], uv: [], idx: [], ...extra };
    list.forEach(q => { const b = m.pos.length / 3; m.pos.push(...q.pos); m.nor.push(...q.nor); m.uv.push(...q.uv); m.idx.push(...q.idx.map(i => i + b)); });
    return m;
  };
  // box W x H x D centred at x=0, y=H/2 (sits on the wall plane: back at z=0, front at z=D)
  function boxSides(W, H, D) {
    return [
      quad(D, H, (x, y) => ({ p: [-W / 2, y + H / 2, x + D / 2], n: [-1, 0, 0] })),
      quad(D, H, (x, y) => ({ p: [W / 2, y + H / 2, -x + D / 2], n: [1, 0, 0] })),
      quad(W, D, (x, y) => ({ p: [x, H, -y + D / 2], n: [0, 1, 0] })),
      quad(W, D, (x, y) => ({ p: [x, 0, y + D / 2], n: [0, -1, 0] })),
    ];
  }
  const front = (W, H, z) => quad(W, H, (x, y) => ({ p: [x, y + H / 2, z], n: [0, 0, 1] }));
  const back = (W, H) => quad(W, H, (x, y) => ({ p: [-x, y + H / 2, 0], n: [0, 0, -1] }));
  function disc(R, z, nz, seg = 48) {
    const pos = [0, R, z], nor = [0, 0, nz], uv = [.5, .5], idx = [];
    for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(c * R, R + s * R, z); nor.push(0, 0, nz); uv.push(.5 + c / 2, .5 - s / 2); if (i) idx.push(...(nz > 0 ? [0, i, i + 1] : [0, i + 1, i])); }
    return { pos, nor, uv, idx };
  }
  function ring(R, D, seg = 48) {
    const pos = [], nor = [], uv = [], idx = [];
    for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); pos.push(c * R, R + s * R, 0, c * R, R + s * R, D); nor.push(c, s, 0, c, s, 0); uv.push(i / seg, 0, i / seg, 1); if (i) { const b = (i - 1) * 2; idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); } }
    return { pos, nor, uv, idx };
  }
  const rgb = hex => { const n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
  const lum = hex => { const [r, g, b] = rgb(hex); return .299 * r + .587 * g + .114 * b; };
  async function png(canvas) { return new Uint8Array(await (await new Promise(r => canvas.toBlob(r, 'image/png'))).arrayBuffer()); }
  const FONT = '800 {s}px Onest, "Segoe UI", Arial, sans-serif';

  // ---------- state ----------
  const st = { kind: 'letters', text: 'КОФЕЙНЯ', h: 40, w: 300, bh: 80, d: 60, col: '#FFFFFF' };
  const num = (v, d, lo, hi) => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? Math.min(hi, Math.max(lo, x)) : d; };
  const val = n => (document.querySelector('input[name=' + n + ']:checked') || {}).value;

  let seq = 0;
  async function build() {
    const my = ++seq;
    const k = st.kind, text = (st.text || 'MODERNLUX').trim().toUpperCase();
    if (k === 'file') return buildFile(my);
    let meshes = [], images = [], W, H, D;
    if (k === 'letters') {
      // letters: cap height st.h cm, width from the real font metrics, 8 cm deep
      const s = 400, c = document.createElement('canvas'), x = c.getContext('2d');
      x.font = FONT.replace('{s}', s); const tw = Math.ceil(x.measureText(text).width);
      const cap = s * 0.72; c.width = tw + 40; c.height = Math.ceil(cap * 1.5);
      x.font = FONT.replace('{s}', s); x.textBaseline = 'alphabetic'; x.fillStyle = st.col; x.fillText(text, 20, c.height / 2 + cap / 2);
      H = st.h / 100; W = H * c.width / cap; D = 0.08;
      const c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; const y = c2.getContext('2d');
      y.font = x.font; y.fillStyle = '#8A8D93'; y.fillText(text, 20, c.height / 2 + cap / 2);
      images = [await png(c), await png(c2)];
      const fh = H * c.height / cap; const off = (fh - H) / 2;
      const f = (z, tex) => merge([quad(W, fh, (a, b) => ({ p: [a, b + fh / 2 - off, z], n: [0, 0, 1] }))], { tex, alpha: 'MASK' });
      meshes.push(f(D, 0), f(D * 0.66, 1), f(D * 0.33, 1), f(0.004, 1));
      meshes[0].emissive = [1, 1, 1]; meshes[0].emTex = true;
    } else if (k === 'box') {
      W = st.w / 100; H = st.bh / 100; D = 0.12;
      const c = document.createElement('canvas'); c.width = 1024; c.height = Math.max(64, Math.round(1024 * H / W)); const x = c.getContext('2d');
      x.fillStyle = st.col; x.fillRect(0, 0, c.width, c.height);
      x.fillStyle = lum(st.col) > .6 ? '#1C1D20' : '#FFFFFF'; let s = c.height * .55; x.font = FONT.replace('{s}', s);
      const tw = x.measureText(text).width; if (tw > c.width * .86) { s *= c.width * .86 / tw; x.font = FONT.replace('{s}', s); }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, c.width / 2, c.height / 2);
      images = [await png(c)];
      meshes.push(merge([front(W, H, D)], { tex: 0, emissive: [.9, .9, .9], emTex: true }));
      meshes.push(merge([...boxSides(W, H, D), back(W, H)], { color: [.12, .12, .13, 1], rough: .4 }));
    } else {
      const R = st.d / 200; W = H = R * 2; D = 0.12;
      const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
      x.fillStyle = st.col; x.fillRect(0, 0, 1024, 1024); x.fillStyle = lum(st.col) > .6 ? '#1C1D20' : '#FFFFFF';
      let s = 300; x.font = FONT.replace('{s}', s); const tw = x.measureText(text).width; if (tw > 760) { s *= 760 / tw; x.font = FONT.replace('{s}', s); }
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 512, 512);
      images = [await png(c)];
      meshes.push(merge([disc(R, D, 1)], { tex: 0, emissive: [.9, .9, .9], emTex: true }));
      meshes.push(merge([ring(R, D), disc(R, 0, -1)], { color: [.12, .12, .13, 1], rough: .4 }));
    }
    if (my !== seq) return;
    const url = URL.createObjectURL(glb(meshes, images));
    if (mv.dataset.url) URL.revokeObjectURL(mv.dataset.url);
    mv.dataset.url = url; mv.src = url;
    const cm = v => Math.round(v * 100);
    $('arDims').textContent = k === 'round' ? `Ø ${cm(W)} ${tr('см')}` : `${cm(W)} × ${cm(H)} ${tr('см')}`;
  }


  // ---------- макет из CorelDRAW ----------
  let shapes = null, rawW = 0, corelP = null, lastFile = null;
  const loadCorel = () => corelP || (corelP = new Promise((ok, no) => { if (window.mlCorel) return ok(); const s = document.createElement('script'); s.src = '/ar/corel.js?v=1'; s.onload = ok; s.onerror = no; document.body.appendChild(s); }));
  const fmt = (v, d = 0) => (Math.round(v * Math.pow(10, d)) / Math.pow(10, d)).toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
  $('arFile').addEventListener('change', async () => {
    const f = $('arFile').files[0]; if (!f) return; lastFile = f.name;
    $('arFileName').textContent = f.name;
    try {
      await loadCorel(); shapes = mlCorel.parse(await f.text());
      const r = mlCorel.analyse(shapes, 1); if (!r.parts.length || !(r.W > 0)) throw new Error('empty');
      rawW = r.W; $('arFW').value = fmt(r.W * 100, 1).replace(/\s/g, '');
      build();
    } catch (e) { shapes = null; $('arCalc').hidden = false; $('arCalc').textContent = tr('Не получилось прочитать файл. Сохраните в CorelDRAW как SVG и переведите текст в кривые.'); }
  });
  async function buildFile(my) {
    if (!shapes) { $('arDims').textContent = tr('Загрузите макет'); return; }
    const want = num($('arFW').value, 0, 0, 100000) / 100, depth = num($('arDepth').value, 6, 1, 60) / 100;
    const scale = want > 0 && Math.abs(want - rawW) > 0.0005 ? want / rawW : 1;
    const r = mlCorel.analyse(shapes, scale);
    const mm = v => fmt(v * 1000);
    let h = '<div class="muted">' + tr('Размер вывески') + '</div><div class="big">' + mm(r.W) + ' × ' + mm(r.H) + ' ' + tr('мм') + '</div>';
    h += '<div>' + tr('Деталей') + ': <b>' + r.parts.length + '</b> · ' + tr('Борт (периметр)') + ': <b>' + fmt(r.border, 2) + ' ' + tr('м') + '</b> · ' + tr('Площадь лица') + ': <b>' + fmt(r.face, 3) + ' ' + tr('м²') + '</b></div>';
    h += '<table>' + r.parts.slice(0, 40).map((p, i) => '<tr><td>' + (i + 1) + '. ' + mm(p.box[2] - p.box[0]) + ' × ' + mm(p.box[3] - p.box[1]) + ' ' + tr('мм') + '</td><td>' + fmt(p.per, 2) + ' ' + tr('м') + '</td></tr>').join('') + '</table>';
    $('arCalc').innerHTML = h; $('arCalc').hidden = false;
    $('arDims').textContent = tr('Строим 3D…');
    st.fileNote = mm(r.W) + ' × ' + mm(r.H) + ' ' + tr('мм') + ', ' + tr('Борт (периметр)').toLowerCase() + ' ' + fmt(r.border, 2) + ' ' + tr('м') + ', ' + tr('Площадь лица').toLowerCase() + ' ' + fmt(r.face, 3) + ' ' + tr('м²');
    const blob = await mlCorel.model(r, depth, null);
    if (my !== seq) return;
    const url = URL.createObjectURL(blob); if (mv.dataset.url) URL.revokeObjectURL(mv.dataset.url); mv.dataset.url = url; mv.src = url;
    $('arDims').textContent = mm(r.W) + ' × ' + mm(r.H) + ' ' + tr('мм');
  }
  let t = 0; const later = () => { clearTimeout(t); t = setTimeout(build, 250); };
  function read() {
    st.kind = val('arkind') || 'letters';
    $('arLetters').hidden = st.kind !== 'letters'; $('arBox').hidden = st.kind !== 'box'; $('arRound').hidden = st.kind !== 'round';
    $('arFileF').hidden = st.kind !== 'file'; $('arTextF').hidden = st.kind === 'file'; $('arColL').parentNode.hidden = st.kind === 'file';
    st.text = $('arText').value; st.col = val('arcol') || '#FFFFFF';
    st.h = num($('arH').value, 40, 5, 300); st.w = num($('arW').value, 300, 20, 2000); st.bh = num($('arBH').value, 80, 10, 500); st.d = num($('arD').value, 60, 20, 300);
    later();
  }
  $('arForm').addEventListener('input', read); $('arForm').addEventListener('change', read); $('arForm').addEventListener('submit', e => e.preventDefault());

  // AR availability
  function arState() {
    const can = mv.canActivateAR, mobile = matchMedia('(pointer:coarse)').matches;
    $('arGo').hidden = !can; $('arNo').hidden = can;
    $('arNoText').textContent = tr(mobile
      ? 'На этом телефоне AR в браузере недоступен. На Android откройте сайт в Chrome, на iPhone — в Safari.'
      : 'Камера с AR работает на телефоне. Откройте www.modernlux.kz на телефоне: Android — Chrome, iPhone — Safari.');
  }
  mv.addEventListener('load', arState);
  $('arGo').addEventListener('click', () => { try { mv.activateAR(); } catch (e) { arState(); } });
  mv.addEventListener('ar-status', e => { if (e.detail.status === 'failed') { $('arNo').hidden = false; $('arNoText').textContent = tr('Не удалось найти стену. Наведите камеру на фасад при хорошем свете и медленно поводите телефоном.'); } });
  $('arSend').addEventListener('click', () => {
    const k = st.kind, txt = $('txt');
    const map = { letters: 'k1', box: 'k6', round: 'k6', file: 'k1' }, ch = $(map[k]); if (ch) { ch.checked = true; ch.dispatchEvent(new Event('change', { bubbles: true })); }
    if (k === 'letters' && window.mlQuote && mlQuote.fromTryon) mlQuote.fromTryon({ mode: 'face', h: st.h, n: (st.text || '').replace(/\s/g, '').length });
    if (txt) { txt.value = k === 'file' ? tr('Макет из Corel на сайте') + (lastFile ? ' (' + lastFile + ')' : '') + ': ' + (st.fileNote || '') + '. ' + tr('Файл приложу в WhatsApp.') : tr('Смотрел(а) вывеску через камеру на сайте') + ': «' + (st.text || '').trim() + '», ' + $('arDims').textContent + '.'; txt.dispatchEvent(new Event('input', { bubbles: true })); }
    $('quote').scrollIntoView({ behavior: 'smooth' });
  });
  document.addEventListener('langchange', () => setTimeout(() => { arState(); build(); }, 0));
  read();
})();
