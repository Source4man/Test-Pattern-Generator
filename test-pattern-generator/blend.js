// Multi-projector layout. The canvas is one picture; each projector shows its own rectangle of it.
Object.assign(window.PATTERN_DEFAULTS, {
  pw: 3840, ph: 2160, cols: 1, rows: 1, sizeBy: 'overlap', ovEach: false, ovx: [768], ovy: [432], tw: 7000, th: 2160,
  cropL: 0, cropR: 0, cropT: 0, cropB: 0, vpj: 'VPJ', tint: true, cP1: '#ff0000', cP2: '#00ff00', zones: true, tags: true,
  own: 'slice', ramp: false, gamma: 2.2, zipInv: false, zipMask: false
});
{
  const sum = a => a.reduce((x, y) => x + y, 0);
  window.isMulti = c => c.cols * c.rows > 1;

  // Overlaps along one axis, in whole pixels. Past half a projector, three or more images can cover the same spot.
  const seams = (c, n, size, list, target) => {
    const max = size - 1, lim = v => Math.max(0, Math.min(max, Math.round(v) || 0));
    if (n < 2) return { ov: [], off: false };
    if (c.sizeBy === 'canvas') {
      const need = n * size - target, each = Math.floor(need / (n - 1)), extra = need - each * (n - 1);
      const raw = Array.from({ length: n - 1 }, (_, i) => each + (i < extra ? 1 : 0)), ov = raw.map(lim);
      return { ov, off: ov.some((v, i) => v !== raw[i]) };
    }
    return { ov: Array.from({ length: n - 1 }, (_, i) => lim(c.ovEach ? list[i] ?? list.at(-1) : list[0])), off: false };
  };

  // Everything about the arrangement. Positions are in canvas pixels, after the crop.
  window.blendLayout = c => {
    const X = seams(c, c.cols, c.pw, c.ovx, c.tw + c.cropL + c.cropR), Y = seams(c, c.rows, c.ph, c.ovy, c.th + c.cropT + c.cropB);
    const w = Math.max(64, c.cols * c.pw - sum(X.ov) - c.cropL - c.cropR), h = Math.max(64, c.rows * c.ph - sum(Y.ov) - c.cropT - c.cropB);
    const xs = Array.from({ length: c.cols }, (_, i) => i * c.pw - sum(X.ov.slice(0, i)) - c.cropL);
    const ys = Array.from({ length: c.rows }, (_, i) => i * c.ph - sum(Y.ov.slice(0, i)) - c.cropT);
    const projs = [];
    for (let r = 0; r < c.rows; r++) for (let i = 0; i < c.cols; i++)
      projs.push({ n: projs.length + 1, col: i, row: r, x: xs[i], y: ys[r], label: `${c.vpj.trim()} ${projs.length + 1}`.trim(), color: (i + r) % 2 ? c.cP2 : c.cP1 });
    return { w, h, ovx: X.ov, ovy: Y.ov, off: X.off || Y.off, xs, ys, projs };
  };

  // Keep w and h, the size of the picture, in step with the projectors.
  window.derive = c => { if (isMulti(c)) { const L = blendLayout(c); c.w = L.w; c.h = L.h; } else { c.w = c.pw; c.h = c.ph; } return c; };

  const mix = (a, b, inv) => '#' + [1, 3, 5].map(i => Math[inv ? 'min' : 'max'](parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16)).toString(16).padStart(2, '0')).join('');

  // Areas of the canvas grouped by the line color seen there: one projector's, or both added together.
  window.tintAreas = (c, L) => {
    const cuts = (a, size, W) => [...new Set([0, W, ...a, ...a.map(p => p + size)])].filter(p => p >= 0 && p <= W).sort((p, q) => p - q);
    const cx = cuts(L.xs, c.pw, L.w), cy = cuts(L.ys, c.ph, L.h), out = {};
    for (let i = 0; i < cx.length - 1; i++) for (let j = 0; j < cy.length - 1; j++) {
      const on = L.projs.filter(p => p.x <= cx[i] && p.x + c.pw >= cx[i + 1] && p.y <= cy[j] && p.y + c.ph >= cy[j + 1]);
      if (!on.length) continue;
      const col = on.reduce((a, p) => a ? mix(a, p.color, c.inv) : p.color, '');
      (out[col] ||= []).push([cx[i], cy[j], cx[i + 1] - cx[i], cy[j + 1] - cy[j]]);
    }
    return out;
  };

  // The part of row or column i that no neighbor covers. If that is thin or missing, the part closest to its own center.
  const free = (a, size, i, W) => {
    const last = i === a.length - 1, own = [Math.max(0, i ? a[i - 1] + size : a[i]), Math.min(W, last ? a[i] + size : a[i + 1])];
    if (own[1] - own[0] > size * 0.15) return own;
    return [Math.max(0, i ? (a[i - 1] + a[i] + size) / 2 : a[i]), Math.min(W, last ? a[i] + size : (a[i] + a[i + 1] + size) / 2)];
  };

  // Overlap edges and seam centers. Drawn on the canvas, so both projectors show the same marks.
  window.drawZones = (x, c, L) => {
    if (!c.zones) return;
    const t = Math.max(2, c.lw), f = Math.min(c.pw, c.ph) * 0.024;
    const seam = (vert, a, b, colA, colB) => {
      const line = (p, col) => { x.fillStyle = col; vert ? x.fillRect(p, 0, t, c.h) : x.fillRect(0, p, c.w, t); };
      line(a, colB); line(b - t, colA); // a: where the next projector starts. b: where the last one ends.
      x.strokeStyle = c.inv ? '#000' : '#fff'; x.lineWidth = Math.max(1, t / 2); x.setLineDash([f, f * 0.6]); x.beginPath();
      const m = (a + b) / 2; vert ? (x.moveTo(m, 0), x.lineTo(m, c.h)) : (x.moveTo(0, m), x.lineTo(c.w, m)); x.stroke(); x.setLineDash([]);
    };
    const colAt = (i, r) => L.projs[r * c.cols + i].color;
    L.ovx.forEach((o, i) => { if (o) seam(true, L.xs[i + 1], L.xs[i + 1] + o, colAt(i, 0), colAt(i + 1, 0)); });
    L.ovy.forEach((o, i) => { if (o) seam(false, L.ys[i + 1], L.ys[i + 1] + o, colAt(0, i), colAt(0, i + 1)); });
  };

  // Overlap sizes and projector names, drawn last. boxes lists what is already covered, as [x, y, width, height].
  window.drawTags = (x, c, L, cond, boxes) => {
    const U = Math.min(c.pw, c.ph), f = U * 0.024, pad = U * 0.01;
    const pill = (s, col, size, room) => { // measure now, place later
      x.font = cond(size); let tw = x.measureText(s).width;
      if (tw + size * 1.4 > room) { size *= room / (tw + size * 1.4); x.font = cond(size); tw = x.measureText(s).width; }
      return size < 7 ? null : { s, col, size, w: tw + size * 1.4, h: size * 1.6 };
    };
    const hit = (p, px, py) => boxes.reduce((n, [a, b, w, h]) => n + Math.max(0, Math.min(px + p.w / 2 + pad, a + w) - Math.max(px - p.w / 2 - pad, a)) * Math.max(0, Math.min(py + p.h / 2 + pad, b + h) - Math.max(py - p.h / 2 - pad, b)), 0);
    // Put a group of pills at the first spot in the list where none of them touches anything, or else where they touch least.
    const place = (pills, at, spots) => {
      pills = pills.filter(p => p); if (!pills.length) return;
      let best = null;
      for (const s of spots) { const n = pills.reduce((sum, p) => sum + hit(p, ...at(p, s)), 0); if (!best || n < best.n) best = { n, s }; if (!n) break; }
      for (let p of pills) {
        let [px, py] = at(p, best.s);
        if (hit(p, px, py)) { // no shared spot: search this pill's own area, getting smaller if needed
          let own = null;
          search: for (const k of [1, 0.75, 0.55, 0.4]) for (const s of spots) for (const m of p.slide ? [0.5, 0.3, 0.7, 0.1, 0.9, 0, 1] : [0.5]) {
            const q = { ...p, size: p.size * k, w: p.w * k, h: p.h * k }, a = at(q, s);
            if (p.slide) a[0] = p.slide[0] + q.w / 2 + pad + (p.slide[1] - p.slide[0] - q.w - pad * 2) * m;
            const n = hit(q, ...a); if (!own || n < own.n) own = { n, q, a }; if (!n) break search;
          }
          p = own.q; [px, py] = own.a;
        }
        const n = i => parseInt(p.col.slice(i, i + 2), 16);
        x.font = cond(p.size); x.fillStyle = p.col; x.beginPath(); x.roundRect(px - p.w / 2, py - p.h / 2, p.w, p.h, p.h / 2); x.fill();
        x.fillStyle = n(1) * 0.3 + n(3) * 0.59 + n(5) * 0.11 > 70 ? '#000000' : '#ffffff'; x.textAlign = 'center'; x.fillText(p.s, px, py + p.size * 0.05);
        boxes.push([px - p.w / 2, py - p.h / 2, p.w, p.h]);
      }
    };
    const between = [0.2, 0.25, 0.3, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.35, 0.4, 0.45];
    if (c.zones) {
      const [y0, y1] = free(L.ys, c.ph, 0, c.h), [x0, x1] = free(L.xs, c.pw, 0, c.w);
      place(L.ovx.map((o, i) => { const p = o && pill(`${o} px`, '#ffffff', f, o * 0.9); return p && { ...p, x: L.xs[i + 1] + o / 2 }; }), (p, s) => [p.x, y0 + (y1 - y0) * s], [0.08, 0.05, 0.92, 0.95, ...between]);
      place(L.ovy.map((o, i) => { const p = o && pill(`${o} px`, '#ffffff', Math.min(f, o * 0.5), x1 - x0); return p && { ...p, y: L.ys[i + 1] + o / 2, slide: [0, c.w] }; }), (p, s) => [x0 + (x1 - x0) * s, p.y], [0.12, 0.06, 0.88, ...between]);
    }
    if (c.tags) for (let r = 0; r < c.rows; r++) {
      const [d, e] = free(L.ys, c.ph, r, c.h);
      if (e > d) place(L.projs.filter(p => p.row === r).map(p => { const [a, b] = free(L.xs, c.pw, p.col, c.w), t = b > a && pill(p.label, p.color, U * 0.05, (b - a) * 0.8); return t && { ...t, x: (a + b) / 2, slide: [a, b] }; }), (p, s) => [p.x, d + (e - d) * s], [0.14, 0.9, 0.06, 0.95, ...between]);
    }
  };

  // Soft edges. How much of the light projector i gives at each pixel along one axis. The shares of all the projectors
  // covering a spot add up to one, also where three or more pile up.
  const share = t => t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t);
  const weights = (at, ov, size, i) => {
    const raw = (n, p) => { // p: canvas position, at a pixel center
      const d = p - at[n]; if (d <= 0 || d >= size) return 0;
      return (ov[n - 1] ? share(d / ov[n - 1]) : 1) * (ov[n] ? share((size - d) / ov[n]) : 1);
    };
    return Float64Array.from({ length: size }, (_, j) => { const p = at[i] + j + 0.5, all = at.reduce((t, _, n) => t + raw(n, p), 0); return all ? raw(i, p) / all : 0; });
  };
  const fade = (x, c, L, p) => {
    const side = (w, put) => w.forEach((v, j) => { if (v < 0.99999) { x.fillStyle = `rgba(0,0,0,${1 - Math.pow(v, 1 / c.gamma)})`; put(j); } });
    side(weights(L.xs, L.ovx, c.pw, p.col), j => x.fillRect(j, 0, 1, c.ph));
    side(weights(L.ys, L.ovy, c.ph, p.row), j => x.fillRect(0, j, c.pw, 1));
  };
  const blank = (cv, w, h) => { if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, w, h); return x; };

  // One projector's own file: its part of the canvas, or a pattern of its own.
  window.drawProjector = (cv, c, i, logo, version) => {
    const L = blendLayout(c), p = L.projs[i], x = blank(cv, c.pw, c.ph);
    if (c.own === 'own' && c.kind === 'pattern') return drawPattern(x, { ...c, cols: 1, rows: 1, w: c.pw, h: c.ph, name: `${c.name} ${p.label}`, cLine: c.tint ? p.color : c.cLine }, logo, version);
    drawPattern(x, c, logo, version, p); x.setTransform(1, 0, 0, 1, 0, 0);
    if (c.ramp && c.kind !== 'check') fade(x, c, L, p); // the markers have to stay evenly bright
  };
  window.drawMask = (cv, c, i) => {
    const L = blendLayout(c), p = L.projs[i], x = blank(cv, c.pw, c.ph);
    const a = Math.max(0, -p.x), b = Math.max(0, -p.y);
    x.fillStyle = '#fff'; x.fillRect(a, b, Math.min(c.pw, c.w - p.x) - a, Math.min(c.ph, c.h - p.y) - b); fade(x, c, L, p);
  };

  // A plain zip with no compression, since PNGs are already compressed. files: [[name, Blob]]
  const TABLE = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
  window.makeZip = async files => {
    const parts = [], dir = []; let at = 0; const now = new Date();
    const time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1, date = now.getFullYear() - 1980 << 9 | now.getMonth() + 1 << 5 | now.getDate();
    for (const [name, blob] of files) {
      const data = new Uint8Array(await blob.arrayBuffer()), nm = new TextEncoder().encode(name);
      let crc = -1; for (let i = 0; i < data.length; i++) crc = TABLE[(crc ^ data[i]) & 255] ^ (crc >>> 8); crc = ~crc >>> 0;
      const shared = v => { v.setUint16(2, 0x800, true); v.setUint16(6, time, true); v.setUint16(8, date, true); v.setUint32(10, crc, true); v.setUint32(14, data.length, true); v.setUint32(18, data.length, true); v.setUint16(22, nm.length, true); };
      const a = new Uint8Array(30), va = new DataView(a.buffer); va.setUint32(0, 0x04034b50, true); shared(new DataView(a.buffer, 4)); va.setUint16(4, 20, true);
      const b = new Uint8Array(46), vb = new DataView(b.buffer); vb.setUint32(0, 0x02014b50, true); vb.setUint16(4, 20, true); shared(new DataView(b.buffer, 6)); vb.setUint16(6, 20, true); vb.setUint32(42, at, true);
      parts.push(a, nm, blob); dir.push(b, nm); at += 30 + nm.length + data.length;
    }
    const size = sum(dir.map(d => d.length)), e = new Uint8Array(22), v = new DataView(e.buffer);
    v.setUint32(0, 0x06054b50, true); v.setUint16(8, files.length, true); v.setUint16(10, files.length, true); v.setUint32(12, size, true); v.setUint32(16, at, true);
    return new Blob([...parts, ...dir, e], { type: 'application/zip' });
  };
}
