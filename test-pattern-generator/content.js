// Content templates and placed images. They share the surface, the projectors and the blend with the test patterns,
// so a finished picture lines up pixel for pixel with the grid that was used to set up the projectors.
Object.assign(window.PATTERN_DEFAULTS, {
  kind: 'pattern', safeOn: true, safe: [], safeK: 100, bestOn: false, best: [], bestDir: 'across', bestSide: [], areas: [], tGrid: true, tMarks: true, tTitle: true, tOver: false, tRef: false, refX: 0, refY: 0, tHd: false, hdX: 0, hdY: 0, refMore: [], hdMore: [], tSize: 100, tAlpha: 100,
  cTitle: '#2ec8f0', cGround: '#1b1f27',
  img: '', imgName: '', imgW: 0, imgH: 0, imgFit: 'fill', imgScale: 100, imgX: 0, imgY: 0, cFill: '#000000', guides: true
});
{
  window.AREA_KINDS = {
    wall: { l: 'Wall section', col: '#2ec8f0' },
    back: { l: 'Background only', col: '#f5a02c', sub: 'background only' },
    hidden: { l: 'Not seen', col: '#ff5a4d', sub: 'background only' },
    blocked: { l: 'Blocked', col: '#ff6b5c', sub: 'nothing shows here' }
  };
  const WALLS = ['', '#f25cc0', '#ffd23f', '#b79cf0', '#f0a35e'], SAFE = '#5fe07f', BEST = '#8fd0ff', REF = '#ffd23f';
  const cond = (px, wt = 600) => `${wt} ${px}px Antonio, "Arial Narrow", Arial, sans-serif`;

  // Margins in pixels: left, right, top, bottom for the safe area, and top, bottom for the best-view band,
  // or left, right when the band runs up and down. Each direction keeps its own numbers.
  // The slider scales the safe area's four margins together, up to where a tenth of the canvas is left.
  window.safeMargins = c => {
    const [l, r, t, b] = c.safe.length === 4 ? c.safe : Array(4).fill(Math.round(Math.min(c.w, c.h) * 0.06)), k = c.safeK / 100;
    const z = k > 1 ? Math.max(1, Math.min(k, 0.9 * c.w / (l + r || 1), 0.9 * c.h / (t + b || 1))) : k;
    return [l, r, t, b].map(m => Math.round(m * z));
  };
  window.bestMargins = c => c.bestDir === 'down' ? (c.bestSide.length === 2 ? c.bestSide : Array(2).fill(Math.round(c.w * 0.3))) : c.best.length === 2 ? c.best : Array(2).fill(Math.round(c.h * 0.15));

  // Outlines of what one 4K or 1080p file covers at full size. Kept as a distance from the center of the canvas, 0 being centered.
  window.FILE_FRAMES = { tRef: { w: 3840, h: 2160, kx: 'refX', ky: 'refY', more: 'refMore', n: '4K', px: '3840 × 2160', col: REF, big: true, text: 'One 3840 × 2160 file at full size covers this much', short: 'One 4K file' }, tHd: { w: 1920, h: 1080, kx: 'hdX', ky: 'hdY', more: 'hdMore', n: '1080p', px: '1920 × 1080', col: '#ff9a62', text: 'One 1920 × 1080 file', short: 'One 1080p file' } };
  // There can be several of each: the first in kx and ky, the others in the list called more.
  window.fileFrames = c => Object.entries(FILE_FRAMES).filter(([k, f]) => c[k] && (c.w > f.w || c.h > f.h)).flatMap(([k, f]) => {
    const w = Math.min(c.w, f.w), h = Math.min(c.h, f.h), put = (room, d) => Math.max(0, Math.min(room, Math.round(room / 2 + d))), all = [[c[f.kx], c[f.ky]], ...c[f.more]];
    return all.map(([dx, dy], i) => ({ ...f, k, i, id: k + i, w, h, x: put(c.w - w, dx), y: put(c.h - h, dy), ...(all.length > 1 ? { text: `${f.px} file ${i + 1}`, short: `${f.n} file ${i + 1}` } : {}) }));
  });
  // How many it takes to cover the canvas, and the standard places for n of them: side by side in the middle, without
  // overlapping if they fit that way, or else spread evenly over the canvas.
  const across = (c, k) => { const f = FILE_FRAMES[k]; return [[c.w, Math.min(c.w, f.w)], [c.h, Math.min(c.h, f.h)]]; };
  window.framesMax = (c, k) => across(c, k).reduce((n, [L, l]) => n * Math.ceil(L / l), 1);
  window.framesTidy = (c, k, n) => {
    const [[W, w], [H, h]] = across(c, k), fits = Math.min(n, Math.floor(W / w)), cols = Math.ceil(n / fits) <= Math.floor(H / h) ? fits : Math.min(n, Math.ceil(W / w)), rows = Math.ceil(n / cols);
    const step = (m, l, L) => m * l <= L ? l : (L - l) / (m - 1), sx = step(cols, w, W), sy = step(rows, h, H), half = v => Math.round(v * 2) / 2;
    return Array.from({ length: n }, (_, i) => { const r = Math.floor(i / cols), m = r < rows - 1 ? cols : n - cols * r; return [half((i % cols - (m - 1) / 2) * sx), half((r - (rows - 1) / 2) * sy)]; });
  };

  // The sections that get their own safe area and title: the wall sections, or else the whole canvas.
  window.templateParts = c => {
    const walls = c.areas.filter(a => a.k === 'wall'), m = safeMargins(c), others = c.areas.filter(a => a.k !== 'wall');
    return (walls.length ? walls : [{ n: c.name, x: 0, y: 0, w: c.w, h: c.h, whole: true }]).map((a, i) => {
      let l = a.x + m[0], r = a.x + a.w - m[1], t = a.y + m[2], b = a.y + a.h - m[3];
      // An area that runs along most of one side, like a railing, pushes the safe area back.
      for (const o of others) {
        const ox = Math.min(r, o.x + o.w) - Math.max(l, o.x), oy = Math.min(b, o.y + o.h) - Math.max(t, o.y);
        if (ox <= 0 || oy <= 0) continue;
        if (ox > (r - l) * 0.6) { o.y + o.h / 2 > (t + b) / 2 ? b = Math.max(t, o.y) : t = Math.min(b, o.y + o.h); }
        else if (oy > (b - t) * 0.6) { o.x + o.w / 2 > (l + r) / 2 ? r = Math.max(l, o.x) : l = Math.min(r, o.x + o.w); }
      }
      return { ...a, col: i ? WALLS[(i - 1) % 4 + 1] : c.cTitle, safe: { x: l, y: t, w: Math.max(0, r - l), h: Math.max(0, b - t) } };
    });
  };

  // clear: only the markings, on nothing, to lay over other artwork.
  window.drawTemplate = (x, c, logo, version, clear) => {
    const { w, h } = c, U = Math.min(w, h), lw = Math.max(2, Math.round(U / 540)), parts = templateParts(c);
    x.textBaseline = 'middle'; x.textAlign = 'center'; x.lineJoin = 'miter';
    if (!clear) {
      x.fillStyle = c.cGround; x.fillRect(0, 0, w, h);
      if (c.tGrid) { // the same squares as the test pattern
        const s = Math.max(8, cellPx(c)), mid = c.origin === 'center', t = Math.max(1, Math.round(lw / 2));
        for (const [vert, len] of [[true, w], [false, h]]) for (const heavy of [false, true]) {
          const o = mid ? len / 2 : 0; x.fillStyle = heavy ? '#8fa0b866' : '#8fa0b826';
          for (let k = Math.ceil(-o / s); o + k * s <= len; k++) if (!!(c.major && k % c.major === 0) === heavy) { const p = Math.round(o + k * s - t / 2); vert ? x.fillRect(p, 0, t, h) : x.fillRect(0, p, w, t); }
        }
      }
    }
    const taken = []; // what the labels cover, so the file frames' labels can find a clear spot
    const plate = (s, px, py, size, col, align = 'center', wt = 600) => {
      x.font = cond(size, wt); const tw = x.measureText(s).width, a = align === 'left' ? px : align === 'right' ? px - tw : px - tw / 2;
      x.fillStyle = c.cGround + 'e0'; x.fillRect(a - size * 0.3, py - size * 0.72, tw + size * 0.6, size * 1.44); taken.push([a - size * 0.3, py - size * 0.72, tw + size * 0.6, size * 1.44]);
      x.fillStyle = col; x.textAlign = 'left'; x.fillText(s, a, py + size * 0.05); x.textAlign = 'center'; return tw;
    };
    const fit = (s, size, room, wt) => { x.font = cond(size, wt); const m = x.measureText(s).width; return m > room ? size * room / m : size; };
    const dash = (b, col, t = lw * 1.5) => { x.strokeStyle = col; x.lineWidth = t; x.setLineDash([U * 0.016, U * 0.009]); x.strokeRect(b.x + t / 2, b.y + t / 2, b.w - t, b.h - t); x.setLineDash([]); };

    if (c.tOver && isMulti(c)) {
      const L = blendLayout(c); x.fillStyle = '#ffffff14';
      L.ovx.forEach((o, i) => o && x.fillRect(L.xs[i + 1], 0, o, h)); L.ovy.forEach((o, i) => o && x.fillRect(0, L.ys[i + 1], w, o));
    }
    const [bt, bb] = bestMargins(c), tall = c.bestDir === 'down', best = c.bestOn && (tall ? w : h) - bt - bb > 0, bestLines = tall ? [[bt, 0, lw, h], [w - bb - lw, 0, lw, h]] : [[0, bt, w, lw], [0, h - bb - lw, w, lw]];
    if (best) {
      x.fillStyle = BEST + '14'; tall ? x.fillRect(bt, 0, w - bt - bb, h) : x.fillRect(0, bt, w, h - bt - bb);
      x.fillStyle = BEST; for (const l of bestLines) x.fillRect(...l);
    }

    for (const p of parts) {
      const s = p.safe, cx = s.x + s.w / 2, cy = s.y + s.h / 2, u = Math.min(s.w, s.h);
      if (c.tMarks && !clear && u > 0) {
        x.fillStyle = '#c3cddd99'; x.fillRect(Math.round(cx - lw / 2), s.y, lw, s.h); x.fillRect(s.x, Math.round(cy - lw / 2), s.w, lw);
        x.strokeStyle = '#c3cddd'; x.lineWidth = lw; x.beginPath(); x.arc(cx, cy, u * 0.46, 0, 7); x.stroke();
      }
    }
    for (const a of c.areas) {
      if (a.k === 'wall') continue;
      const K = AREA_KINDS[a.k], solid = a.k === 'hidden';
      x.save(); x.beginPath(); x.rect(a.x, a.y, a.w, a.h); x.clip();
      x.fillStyle = { back: '#5a4022d0', hidden: '#541010e8', blocked: '#702420' }[a.k]; x.fillRect(a.x, a.y, a.w, a.h);
      if (!solid) {
        const g = U * (a.k === 'blocked' ? 0.018 : 0.034); x.strokeStyle = K.col + (a.k === 'blocked' ? 'b0' : '90'); x.lineWidth = lw; x.beginPath();
        for (let d = Math.floor((a.x + a.y) / g) * g; d < a.x + a.w + a.y + a.h; d += g) { x.moveTo(d - a.y, a.y); x.lineTo(d - a.y - a.h, a.y + a.h); } x.stroke();
      }
      x.restore();
    }
    for (const p of parts) if (!p.whole) { x.strokeStyle = p.col; x.lineWidth = lw * 2; x.strokeRect(p.x + lw, p.y + lw, p.w - lw * 2, p.h - lw * 2); }
    const frames = fileFrames(c); for (const b of frames) dash(b, b.col, lw);

    for (const p of parts) {
      const s = p.safe, u = Math.min(s.w, s.h), cx = s.x + s.w / 2, cy = s.y + s.h / 2; if (u <= 0) continue;
      const f = Math.min(U * 0.032, u * 0.045), ins = f * 0.9;
      if (c.safeOn) {
        dash(s, SAFE);
        const names = [['TOP LEFT', 0, 0], ['TOP RIGHT', 1, 0], ['BOTTOM LEFT', 0, 1], ['BOTTOM RIGHT', 1, 1]];
        for (const [t, r, b] of names) plate(t, r ? s.x + s.w - ins : s.x + ins, b ? s.y + s.h - f * 1.3 : s.y + f * 1.3, f, SAFE, r ? 'right' : 'left');
        x.font = cond(f); const t = 'Keep text, logos and faces inside the green dashes', room = s.w - 2 * (x.measureText('BOTTOM RIGHT').width + ins + f * 1.2), z = fit(t, f, Math.max(1, room));
        if (z > f * 0.55) plate(t, cx, s.y + s.h - f * 1.3, z, SAFE); else plate(t, cx, s.y + s.h - f * 3, fit(t, f, s.w * 0.9), SAFE); // no room between the corner names: go above them
      }
      if (best && tall) { // at the top and bottom of the band, a row farther in when a corner name or the note is there
        const l = Math.max(s.x, bt) + f, room = Math.min(s.x + s.w, w - bb) - f - l, long = fit('BEST VIEW: most visitors see this band', f * 0.9, room), t = long > f * 0.6 ? 'BEST VIEW: most visitors see this band' : 'BEST VIEW', z = Math.max(f * 0.7, fit(t, f * 0.9, Math.max(1, room))); // on a very narrow band it runs past the edges
        if (room > -f * 2) for (const d of [1, -1]) {
          x.font = cond(z); const tw = x.measureText(t).width + z, a = l + room / 2 - tw / 2; let y = d > 0 ? s.y + f * 1.3 : s.y + s.h - f * 1.3;
          for (let n = 0; n < 3 && taken.some(o => a < o[0] + o[2] && o[0] < a + tw && y - z * 0.72 < o[1] + o[3] && o[1] < y + z * 0.72); n++) y += d * f * 1.7;
          plate(t, l + room / 2, y, z, BEST);
        }
      }
      if (best && !tall) { // beside the corner names when the band starts right next to them
        const room = c.safeOn ? f * 1.5 : 0;
        for (const [y, top] of [[bt + f * 1.1, s.y + f * 1.3], [h - bb - f * 1.1, s.y + s.h - f * 1.3]]) {
          if (y < s.y || y > s.y + s.h || (c.safeOn && y > cy && y > s.y + s.h - f * 5)) continue; // the notes at the bottom come first
          x.font = cond(f); const off = Math.abs(y - top) < room ? x.measureText('BOTTOM LEFT').width + f * 1.4 : 0, t = off ? 'BEST VIEW' : 'BEST VIEW: most visitors see this band';
          plate(t, s.x + ins + off, y, fit(t, f * 0.9, s.w * 0.4), BEST, 'left');
        }
      }
      if (!c.tTitle || clear) continue;
      const name = (p.n || 'Wall').toUpperCase(), size = p.whole ? `${w} × ${h} px` : `export x ${p.x} to ${p.x + p.w}` + (p.h < h ? `, y ${p.y} to ${p.y + p.h}` : '');
      const top = [c.project && c.showProject ? [c.project, u * 0.05, '#ffffff', 400] : 0, [name, u * 0.15, p.col, 700], [size, u * 0.07, '#ffffff', 600], [p.whole ? `v${version || 1}` : `${p.w} × ${p.h} px  v${version || 1}`, u * 0.04, REF, 600]].filter(Boolean)
        .map(([t, z, col, wt]) => { z = fit(t, z, Math.min(s.w * 0.84, u * 2), wt); x.font = cond(z, wt); return { t, z, col, wt, w: x.measureText(t).width }; });
      const pic = logo && c.logo !== 'none' ? Math.min(u * 0.11 * c.logoSize / 100 / logo.height, s.w * 0.6 / logo.width) : 0;
      const H = top.reduce((a, l) => a + l.z * 1.3, 0) + (pic ? logo.height * pic + u * 0.02 : 0), W = Math.max(...top.map(l => l.w), pic ? logo.width * pic : 0) + u * 0.1;
      // Scaled as one piece around the middle. Above 100% it stops when it fills the safe area, clear of the notes along its edges.
      const want = c.tSize / 100, K = want > 1 ? Math.min(want, Math.max(1, Math.min(s.w / W, (s.h - (c.safeOn ? f * 5 : 0)) / (H + u * 0.04)))) : want, block = (a, b, bw, bh, ...o) => taken.push([cx + (a - cx) * K, cy + (b - cy) * K, bw * K, bh * K, ...o]);
      x.save(); if (K !== 1) { x.translate(cx, cy); x.scale(K, K); x.translate(-cx, -cy); }
      let y = cy - H / 2; x.fillStyle = c.cGround; x.globalAlpha = c.tAlpha / 100; x.fillRect(cx - W / 2, y - u * 0.02, W, H + u * 0.04); x.globalAlpha = 1; block(cx - W / 2, y - u * 0.02, W, H + u * 0.04, 0.3); // its empty parts are better than its words
      for (const l of top) { x.font = cond(l.z, l.wt); x.fillStyle = l.col; x.fillText(l.t, cx, y + l.z * 0.7); block(cx - l.w / 2, y, l.w, l.z * 1.3); y += l.z * 1.3; }
      if (pic) { const at = [cx - logo.width * pic / 2, y + u * 0.02, logo.width * pic, logo.height * pic]; x.drawImage(logo, ...at); block(...at); }
      x.restore();
    }
    for (const a of c.areas) { // names last, so nothing covers them
      if (a.k === 'wall') continue;
      const K = AREA_KINDS[a.k], up = a.h > a.w * 1.5, len = up ? a.h : a.w, wide = up ? a.w : a.h, name = a.n.trim();
      let t = name ? `${name.toUpperCase()}: ${K.sub}` : { back: 'BACKGROUND ONLY', hidden: 'NOT SEEN: background only', blocked: 'BLOCKED: nothing shows here' }[a.k];
      let z = fit(t, Math.min(U * 0.036, wide * 0.55), len * 0.85);
      if (z < U * 0.016) { t = t.split(':')[0]; z = fit(t, Math.min(U * 0.036, wide * 0.55), len * 0.85); }
      if (z < 6) continue;
      x.save(); x.translate(a.x + a.w / 2, a.y + a.h / 2); if (up) x.rotate(-Math.PI / 2);
      if (a.k === 'back') plate(t, 0, 0, z, K.col); else { x.font = cond(z, 700); x.fillStyle = '#fff'; x.fillText(t, 0, z * 0.05); }
      x.restore(); if (a.k === 'back') taken.pop(); // that one was measured sideways or off center
      x.font = cond(z, 700); const tw = x.measureText(t).width + z * 0.6, [bw, bh] = up ? [z * 1.44, tw] : [tw, z * 1.44]; taken.push([a.x + a.w / 2 - bw / 2, a.y + a.h / 2 - bh / 2, bw, bh]);
    }

    // The file frames' labels come last and go on top. Each tries the inside of its frame along the top, then along the
    // bottom, just outside, and down the middle, until nothing is in the way. Crossing a line is better than covering a label.
    const line = (b, t = lw * 3) => [[b.x, b.y, b.w, t], [b.x, b.y + b.h - t, b.w, t], [b.x, b.y, t, b.h], [b.x + b.w - t, b.y, t, b.h]];
    const meets = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
    for (const b of frames) {
      const lines = [...(c.safeOn ? parts.flatMap(p => line(p.safe, lw * 1.5)) : []), ...frames.flatMap(f => line(f)), ...(best ? bestLines : [])];
      let pick = null;
      for (const [n, words] of [b.text, b.short].entries()) {
        const f = fit(words, U * 0.024, b.w * 0.9), g = f * 0.9; x.font = cond(f); const tw = x.measureText(words).width + f * 0.6, th = f * 1.44;
        const rows = [b.y + g, b.y + g + f * 2, b.y + b.h - g - th, b.y - g - th, b.y + b.h + g]; for (let y = b.y + g + f * 4; y < b.y + b.h - g - th; y += f * 2) rows.push(y);
        const from = b.big ? 0.5 : 0, at = Array.from({ length: 21 }, (_, i) => i / 20).sort((p, q) => Math.abs(p - from) - Math.abs(q - from));
        rows.forEach((y, r) => { if (y < 0 || y + th > h) return; for (const [i, t] of at.entries()) {
          const box = [b.x + g + (b.w - g * 2 - tw) * t, y, tw, th], over = taken.reduce((a, o) => a + meets(box, o) * (o[4] || 1), 0) / (tw * th), cross = lines.some(l => meets(box, l));
          const cost = over * 100 + (cross ? 5 : 0) + n * 4 + r * 0.5 + i * 0.05; if (!pick || cost < pick.cost) pick = { cost, words, f, x: box[0] + f * 0.3, y: y + f * 0.72 };
        } });
      }
      if (pick) plate(pick.words, pick.x, pick.y, pick.f, b.col, 'left');
    }
  };

  // ---------- placed image ----------
  // Where the image goes, in whole canvas pixels. imgX and imgY are the distance from the canvas center to the image center.
  window.imageBox = c => {
    const w = Math.max(1, Math.round(c.imgW * c.imgScale / 100)), h = Math.max(1, Math.round(c.imgH * c.imgScale / 100));
    return { x: Math.round((c.w - w) / 2 + c.imgX), y: Math.round((c.h - h) / 2 + c.imgY), w, h };
  };
  // Fill, fit and safe keep working when the canvas changes size. Anything set by hand is left alone.
  window.settleImage = c => {
    if (!c.imgW || !c.imgH || c.imgFit === 'free') return c;
    const three = n => Math.max(0.1, Math.min(5000, Math.round(n * 1000) / 1000));
    if (c.imgFit === 'fill') {
      c.imgScale = three(Math.max(c.w / c.imgW, c.h / c.imgH) * 100); const b = imageBox(c), lim = (v, n) => Math.max(-n, Math.min(n, v));
      c.imgX = lim(Math.round(c.imgX), Math.floor(Math.max(0, b.w - c.w) / 2)); c.imgY = lim(Math.round(c.imgY), Math.floor(Math.max(0, b.h - c.h) / 2));
    } else {
      const s = c.imgFit === 'safe' ? templateParts(c)[0].safe : { x: 0, y: 0, w: c.w, h: c.h };
      if (s.w < 1 || s.h < 1) return c;
      c.imgScale = three(Math.min(s.w / c.imgW, s.h / c.imgH) * 100);
      c.imgX = Math.round(s.x + s.w / 2 - c.w / 2); c.imgY = Math.round(s.y + s.h / 2 - c.h / 2);
    }
    return c;
  };
  const arrange = window.derive; window.derive = c => settleImage(arrange(c));

  window.drawPlaced = (x, c, pic) => {
    x.fillStyle = c.cFill; x.fillRect(0, 0, c.w, c.h); if (!c.imgW) return;
    const b = imageBox(c); x.imageSmoothingEnabled = c.imgScale !== 100; x.imageSmoothingQuality = 'high';
    if (pic) return x.drawImage(pic, b.x, b.y, b.w, b.h);
    const f = Math.min(c.w, c.h) * 0.04; x.fillStyle = '#2b2737'; x.fillRect(b.x, b.y, b.w, b.h); x.strokeStyle = '#b79cf0'; x.lineWidth = f / 8; x.strokeRect(b.x, b.y, b.w, b.h);
    x.fillStyle = '#fff'; x.font = cond(f); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(`${c.imgName || 'The image'} is not loaded. Choose it again.`, c.w / 2, c.h / 2);
  };

  // Everything that draws a pattern comes through here, so projector files, zips and previews work for all three kinds.
  const pattern = window.drawPattern;
  window.drawPattern = (x, c, logo, version, part, scale = 1) => {
    if (!['template', 'image', 'check'].includes(c.kind)) return pattern(x, c, logo, version, part, scale);
    x.setTransform(scale, 0, 0, scale, part ? -part.x : 0, part ? -part.y : 0);
    x.save(); x.beginPath(); x.rect(0, 0, c.w, c.h); x.clip(); x.globalAlpha = 1;
    c.kind === 'template' ? drawTemplate(x, c, logo, version) : c.kind === 'check' ? drawMarkers(x, c, part) : drawPlaced(x, c, window.pictureFor?.(c.img));
    x.restore();
  };
  const auto = window.autoName;
  window.autoName = c => c.kind === 'template' ? 'Content template' : c.kind === 'check' ? 'Photo check' : c.kind === 'image' ? c.imgName.replace(/\.\w+$/, '').trim() || 'Image' : auto(c);
}
