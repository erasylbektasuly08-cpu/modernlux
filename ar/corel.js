// Modernlux: макет из CorelDRAW (SVG) -> точные размеры, борт, площадь и 3D-модель для камеры.
// Размеры берутся из файла: Corel пишет width/height в мм и viewBox, отсюда масштаб.
(function () {
  const UNITS = { mm: 0.001, cm: 0.01, m: 1, in: 0.0254, pt: 0.0254 / 72, pc: 0.0254 / 6, px: 0.0254 / 96, '': 0.0254 / 96 };
  function lenM(v) { const m = /^\s*([\d.]+)\s*([a-z]*)\s*$/i.exec(v || ''); if (!m) return null; return parseFloat(m[1]) * (UNITS[m[2].toLowerCase()] ?? UNITS.px); }

  // sample every filled shape of the SVG into closed contours, in metres
  function parse(text) {
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const src = doc.documentElement; if (!src || src.nodeName.toLowerCase() !== 'svg') throw new Error('not svg');
    const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:-99999px;top:0;width:10px;height:10px;overflow:hidden;visibility:hidden';
    const svg = document.importNode(src, true); host.appendChild(svg); document.body.appendChild(host);
    try {
      const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
      const wM = lenM(svg.getAttribute('width')), hM = lenM(svg.getAttribute('height'));
      let mPerUnit = UNITS.px;
      if (vb.length === 4 && vb[2] > 0) { if (wM) mPerUnit = wM / vb[2]; else if (hM) mPerUnit = hM / vb[3]; }
      else if (wM && svg.width && svg.width.baseVal) mPerUnit = UNITS.px; // no viewBox: user units are px
      const els = [...svg.querySelectorAll('path,polygon,polyline,rect,circle,ellipse')];
      const shapes = [];
      const rootInv = svg.getScreenCTM() ? svg.getScreenCTM().inverse() : null;
      for (const el of els) {
        if (el.closest('defs,clipPath,mask,symbol,pattern')) continue;
        const cs = getComputedStyle(el), fill = cs.fill, stroke = cs.stroke;
        const filled = fill && fill !== 'none' && cs.fillOpacity !== '0';
        if (!filled && (!stroke || stroke === 'none')) continue;
        let total; try { total = el.getTotalLength(); } catch (e) { continue; }
        if (!(total > 0)) continue;
        const m = rootInv && el.getScreenCTM() ? rootInv.multiply(el.getScreenCTM()) : el.getCTM();
        const N = Math.min(8000, Math.max(80, Math.ceil(total / (0.002 / mPerUnit)))), step = total / N;
        const contours = []; let cur = [], prev = null;
        for (let i = 0; i <= N; i++) {
          const p = el.getPointAtLength(Math.min(total, i * step));
          const x = (m.a * p.x + m.c * p.y + m.e) * mPerUnit, y = (m.b * p.x + m.d * p.y + m.f) * mPerUnit;
          if (prev && Math.hypot(x - prev[0], y - prev[1]) > step * mPerUnit * Math.max(1, Math.hypot(m.a, m.b)) * 3) { if (cur.length > 2) contours.push(cur); cur = []; }
          cur.push([x, y]); prev = [x, y];
        }
        if (cur.length > 2) contours.push(cur);
        shapes.push({ contours, filled, color: filled ? fill : stroke });
      }
      return shapes;
    } finally { host.remove(); }
  }
  const area = c => { let a = 0; for (let i = 0, n = c.length; i < n; i++) { const p = c[i], q = c[(i + 1) % n]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const perim = c => { let l = 0; for (let i = 0, n = c.length; i < n; i++) { const p = c[i], q = c[(i + 1) % n]; l += Math.hypot(q[0] - p[0], q[1] - p[1]); } return l; };
  function inside(pt, c) { let r = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) { const a = c[i], b = c[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }

  // group contours into parts (outer contour + its holes), compute sizes
  function analyse(shapes, scale) {
    let use = shapes.filter(s => s.filled); if (!use.length) use = shapes;
    const all = [];
    use.forEach(s => s.contours.forEach(c => {
      const cc = c.map(([x, y]) => [x * scale, y * scale]);
      all.push({ c: cc, a: Math.abs(area(cc)), color: s.color });
    }));
    all.sort((p, q) => q.a - p.a);
    all.forEach((k, i) => { k.parent = null; for (let j = 0; j < i; j++) if (all[j].a > k.a && inside(k.c[Math.floor(k.c.length / 2)], all[j].c)) k.parent = j; k.depth = k.parent == null ? 0 : all[k.parent].depth + 1; });
    const parts = [];
    all.forEach((k, i) => { if (k.depth % 2 === 0) { k.part = parts.length; parts.push({ outer: k, holes: [] }); } });
    all.forEach(k => { if (k.depth % 2 === 1 && k.parent != null && all[k.parent].part != null) parts[all[k.parent].part].holes.push(k); });
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9, border = 0, face = 0;
    parts.forEach(p => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      p.outer.c.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
      p.box = [x0, y0, x1, y1]; minX = Math.min(minX, x0); minY = Math.min(minY, y0); maxX = Math.max(maxX, x1); maxY = Math.max(maxY, y1);
      p.per = perim(p.outer.c) + p.holes.reduce((s, h) => s + perim(h.c), 0);
      p.area = p.outer.a - p.holes.reduce((s, h) => s + h.a, 0);
      border += p.per; face += p.area;
    });
    parts.sort((a, b) => a.box[0] - b.box[0]);
    return { parts, W: maxX - minX, H: maxY - minY, minX, minY, maxX, maxY, border, face };
  }

  // 3D: extrude every part with three.js, export GLB
  let THREEp = null;
  function three() {
    if (!THREEp) THREEp = Promise.all([import('https://esm.sh/three@0.160.1'), import('https://esm.sh/three@0.160.1/examples/jsm/exporters/GLTFExporter.js')]);
    return THREEp;
  }
  async function model(res, depthM, colorOverride) {
    const [THREE, { GLTFExporter }] = await three();
    const scene = new THREE.Scene(), cx = (res.minX + res.maxX) / 2;
    const toV = ([x, y]) => new THREE.Vector2(x - cx, res.maxY - y); // flip Y: SVG y goes down
    const mats = {};
    res.parts.forEach(p => {
      const sh = new THREE.Shape(p.outer.c.map(toV));
      p.holes.forEach(h => sh.holes.push(new THREE.Path(h.c.map(toV))));
      const g = new THREE.ExtrudeGeometry(sh, { depth: depthM, bevelEnabled: false, curveSegments: 1 });
      const col = colorOverride || p.outer.color || '#ffffff';
      const key = col;
      if (!mats[key]) { const c = new THREE.Color(); try { c.setStyle(col); } catch (e) { c.set('#ffffff'); } mats[key] = [new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .55, roughness: .45 }), new THREE.MeshStandardMaterial({ color: 0x2a2c31, roughness: .5, metalness: .2 })]; }
      scene.add(new THREE.Mesh(g, mats[key]));
    });
    const buf = await new GLTFExporter().parseAsync(scene, { binary: true });
    return new Blob([buf], { type: 'model/gltf-binary' });
  }
  window.mlCorel = { parse, analyse, model };
})();
