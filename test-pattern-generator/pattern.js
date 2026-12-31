// Draws a test pattern. drawPattern(ctx, cfg, logoImg, version) paints cfg.w x cfg.h real pixels.
window.PATTERN_DEFAULTS = {
  project: '', name: 'Projector 1', pattern: '', note: '', showProject: true, w: 3840, h: 2160,
  type: 'grid', style: 'house',
  cellMode: 'down', cell: 32, origin: 'center', lw: 3, major: 8, dirs: 'both', colors: 'full',
  over: false, wobble: false, inv: false,
  cBg: '#000000', cLine: '#ff0025', cMajor: '#0000ff', cBorder: '#00ff00', cText: '#ffffff', cCircle: '#ffffff', cOver: '#ffffff',
  cA: '#b79cf0', cB: '#f0a35e',
  border: true, center: true, circles: true, labels: true, corners: true,
  info: true, infoSize: 100, infoPos: 'below', infoAlpha: 60, textAlpha: 0, frameAlpha: 100, bars: true, barsSize: 100, gray: false, graySize: 100,
  test: 'bars', level: 100, steps: 11, cField: '#ffffff', clean: true,
  logo: 'hl', logoSize: 100
};
{
  const invert = hex => '#' + [1, 3, 5].map(i => (255 - parseInt(hex.slice(i, i + 2), 16)).toString(16).padStart(2, '0')).join('');
  const letters = n => { let s = ''; n++; while (n > 0) { n--; s = String.fromCharCode(65 + n % 26) + s; n = Math.floor(n / 26); } return s; };
  const num = n => String(Math.round(n * 100) / 100);

  // Size of one square in pixels.
  window.cellPx = c => Math.max(c.type === 'squares' ? 8 : 4,
    c.cellMode === 'px' ? c.cell : c.cellMode === 'across' ? c.w / c.cell : c.h / c.cell);
  window.fullSquares = c => {
    const s = cellPx(c), f = L => c.origin === 'center' ? 2 * Math.floor(L / 2 / s + 1e-6) : Math.floor(L / s + 1e-6);
    return [f(c.w), f(c.h)];
  };

  // Line positions along one axis: [{k, p}], k = 0 at the origin.
  const stops = (L, s, origin) => {
    const o = origin === 'center' ? L / 2 : 0, a = [];
    for (let k = Math.ceil(-o / s - 1e-6); o + k * s <= L + 1e-6; k++) a.push({ k, p: o + k * s });
    return a;
  };

  const squareColor = (set, col, row, bg, fg) => {
    if (set === 'check') return (col + row) & 1 ? fg : bg;
    if (set === 'pure') return ['#ff0000', '#00ffff', '#0000ff', '#ffff00', '#ff00ff', '#00ff00', '#ffffff'][(((col - row) % 7) + 7) % 7];
    const n = col - row, h = (((n * 147 + 120) % 360) + 360) % 360;
    return `hsl(${h} 74% ${[60, 48, 55][((n % 3) + 3) % 3]}%)`;
  };

  // Color and intensity tests, filling the whole canvas.
  const TESTS = window.COLOR_TESTS = { bars: 'Color bars', smpte: 'SMPTE-style bars', ramps: 'Color ramps', steps: 'Gray steps', shadow: 'Near black and white', ansi: 'Contrast checkerboard', hue: 'Hue and saturation', field: 'Solid field' };
  // A pattern without its own name is called after its type.
  window.autoName = c => c.type === 'color' ? TESTS[testOf(c)] : { grid: 'Grid', squares: 'Color squares', cross: '45° crosshatch' }[c.type] || 'Grid';
  window.patternName = c => c.pattern.trim() || autoName(c);
  const testOf = c => TESTS[c.test] ? c.test : 'bars';
  const rgb = a => `rgb(${a.map(v => Math.round(v)).join()})`;
  const PRIM = [[1, 1, 1], [1, 1, 0], [0, 1, 1], [0, 1, 0], [1, 0, 1], [1, 0, 0], [0, 0, 1], [0, 0, 0]];
  const drawTest = (x, c, U) => {
    const { w, h } = c, t = testOf(c), lv = c.level / 100, notes = [];
    // Fill a box given as fractions of the canvas, on whole pixels.
    const box = (a, b, d, e, col) => { const l = Math.round(a * w), q = Math.round(b * h); x.fillStyle = col; x.fillRect(l, q, Math.round(d * w) - l, Math.round(e * h) - q); };
    const g = f => rgb([255 * f, 255 * f, 255 * f]);
    const note = (s, fx, fy, room, on = 0) => notes.push([s, fx * w, fy * h, room * w, on]); // on = brightness behind the label
    if (t === 'bars') PRIM.forEach((p, i) => box(i / 8, 0, (i + 1) / 8, 1, rgb(p.map(v => v * 255 * lv))));
    if (t === 'smpte') {
      const at = (p, k) => rgb(p.map(v => v * 255 * k));
      PRIM.slice(0, 7).forEach((p, i) => box(i / 7, 0, (i + 1) / 7, 2 / 3, at(p, 0.75)));
      [6, 7, 4, 7, 2, 7, 0].forEach((n, i) => box(i / 7, 2 / 3, (i + 1) / 7, 3 / 4, at(PRIM[n], 0.75)));
      const u = 5 / 28;
      ['rgb(0,33,76)', '#fff', 'rgb(50,0,106)', '#000'].forEach((k, i) => box(i * u, 3 / 4, (i + 1) * u, 1, k));
      [0, 0.02, 0.04].forEach((f, i) => box(5 / 7 + i / 21, 3 / 4, 5 / 7 + (i + 1) / 21, 1, g(f)));
      box(6 / 7, 3 / 4, 1, 1, '#000');
      note('2%', 5 / 7 + 1.5 / 21, 0.96, 1 / 21); note('4%', 5 / 7 + 2.5 / 21, 0.96, 1 / 21);
    }
    if (t === 'ramps') PRIM.slice(0, 7).forEach((p, r) => { for (let i = 0; i < 256; i++) box(i / 256, r / 7, (i + 1) / 256, (r + 1) / 7, rgb(p.map(v => v * i * lv))); });
    if (t === 'steps') for (let n = c.steps, i = 0; i < n; i++) {
      const f = i / (n - 1), a = i / n, b = (i + 1) / n, s = Math.round(f * 100) + '%', back = Math.round((1 - f) * 100) + '%';
      box(a, 0, b, 0.5, g(f * lv)); box(a, 0.5, b, 1, g((1 - f) * lv));
      note(s, (a + b) / 2, 0.45, 1 / n, f * lv); note(back, (a + b) / 2, 0.55, 1 / n, (1 - f) * lv);
    }
    if (t === 'shadow') {
      box(0, 0, 1, 0.5, '#000'); box(0, 0.5, 1, 1, '#fff');
      for (let i = 0; i < 10; i++) {
        const a = 0.05 + i * 0.09 + 0.01, b = a + 0.07;
        box(a, 0.12, b, 0.36, g((i + 1) / 100)); box(a, 0.62, b, 0.86, g((90 + i) / 100));
        note(i + 1 + '%', (a + b) / 2, 0.42, 0.09); note(90 + i + '%', (a + b) / 2, 0.92, 0.09, 1);
      }
    }
    if (t === 'ansi') for (let r = 0; r < 4; r++) for (let i = 0; i < 4; i++) box(i / 4, r / 4, (i + 1) / 4, (r + 1) / 4, (r + i) & 1 ? g(lv) : '#000');
    if (t === 'hue') for (let r = 0; r < 8; r++) {
      const sat = 1 - r / 8;
      for (let i = 0; i < 360; i++) {
        const ch = n => { const k = (n + i / 60) % 6; return 255 * lv * (1 - sat * Math.max(0, Math.min(k, 4 - k, 1))); };
        box(i / 360, r / 8, (i + 1) / 360, (r + 1) / 8, rgb([ch(5), ch(3), ch(1)]));
      }
      note(Math.round(sat * 100) + '%', 0.03, (r + 0.5) / 8, 0.06, lv / 2);
    }
    if (t === 'field') box(0, 0, 1, 1, rgb([1, 3, 5].map(i => parseInt(c.cField.slice(i, i + 2), 16) * lv)));
    if (c.inv) { x.globalCompositeOperation = 'difference'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over'; }
    if (c.labels) for (const [s, px, py, room, on] of notes) {
      let f = U * 0.022; x.font = `bold ${f}px Arial, Helvetica, sans-serif`;
      const m = x.measureText(s).width; if (m > room * 0.8) f *= room * 0.8 / m;
      if (f < 7) continue;
      x.font = `bold ${f}px Arial, Helvetica, sans-serif`; const seen = c.inv ? 1 - on : on; x.fillStyle = g(seen > 0.45 ? Math.max(0, seen - 0.45) : seen + 0.45); x.fillText(s, px, py);
    }
  };

  // part: draw only this projector's rectangle, at the top left. scale: shrink, for previews of huge canvases.
  window.drawPattern = (x, c, logo, version, part, scale = 1) => {
    const { w, h } = c, s = cellPx(c), lw = c.lw;
    const v = hex => c.inv ? invert(hex) : hex;
    const bg = v(c.cBg), text = v(c.cText), circ = v(c.cCircle);
    const U = Math.min(w, h);
    const sans = px => `${px}px Arial, Helvetica, sans-serif`;
    const cond = (px, wt = 600) => `${wt} ${px}px Antonio, "Arial Narrow", Arial, sans-serif`;
    const L = isMulti(c) ? blendLayout(c) : null;
    x.setTransform(scale, 0, 0, scale, part ? -part.x : 0, part ? -part.y : 0);
    x.save(); x.beginPath(); x.rect(0, 0, w, h); x.clip();
    const boxes = []; // what the text, panel, logo and corner names cover, so projector labels can keep clear
    const cover = (px, py, bw, bh) => boxes.push([px, py, bw, bh]);
    paintAll(); if (L && !(c.type === 'color' && c.clean)) drawTags(x, c, L, cond, boxes);
    x.restore();
    function paintAll() {
    x.globalAlpha = 1; x.textBaseline = 'middle'; x.textAlign = 'center';
    x.fillStyle = bg; x.fillRect(0, 0, w, h);

    if (c.type === 'color') { drawTest(x, c, U); if (c.clean) return; }

    const xs = stops(w, s, c.origin), ys = stops(h, s, c.origin);
    const bar = (vert, p, t, col) => { x.fillStyle = col; const q = Math.round(p - t / 2); vert ? x.fillRect(q, 0, t, h) : x.fillRect(0, q, w, t); };

    if (c.type === 'squares') {
      const edge = (a, L) => [0, ...a.map(o => Math.round(o.p)).filter(p => p > 0 && p < L), L];
      const ex = edge(xs, w), ey = edge(ys, h);
      const part = (e, i) => e[i + 1] - e[i] < s - 1.5;
      const c0 = part(ex, 0) ? 1 : 0, r0 = part(ey, 0) ? 1 : 0;
      const fs = Math.min(s * 0.24, 90), lab = c.labels && s >= 24;
      for (let r = 0; r < ey.length - 1; r++) for (let i = 0; i < ex.length - 1; i++) {
        x.fillStyle = squareColor(c.colors, i - c0, r - r0, bg, text);
        x.fillRect(ex[i], ey[r], ex[i + 1] - ex[i], ey[r + 1] - ey[r]);
      }
      if (lab) {
        x.font = `bold ${sans(fs)}`; x.lineJoin = 'round'; x.lineWidth = fs * 0.22;
        for (let r = r0; r < ey.length - 1; r++) for (let i = c0; i < ex.length - 1; i++) {
          if (part(ex, i) || part(ey, r)) continue;
          const t = letters(r - r0) + (i - c0 + 1), px = (ex[i] + ex[i + 1]) / 2, py = (ey[r] + ey[r + 1]) / 2;
          x.strokeStyle = '#000'; x.strokeText(t, px, py); x.fillStyle = '#fff'; x.fillText(t, px, py);
        }
      }
    }

    // 45 degree lines. Spacing is measured square to the lines.
    const hatch = (col, majorCol) => {
      const step = s * Math.SQRT2, mid = c.origin === 'center';
      const fam = dir => {
        // dir 1: y = x + b.  dir -1: y = -x + b.
        const b0 = mid ? (dir > 0 ? h / 2 - w / 2 : h / 2 + w / 2) : 0;
        const lo = dir > 0 ? -w : 0, hi = dir > 0 ? h : w + h;
        const minor = new Path2D(), maj = new Path2D();
        for (let k = Math.ceil((lo - b0) / step); b0 + k * step <= hi; k++) {
          const b = b0 + k * step, P = c.major && k % c.major === 0 ? maj : minor;
          P.moveTo(-20, dir * -20 + b); P.lineTo(w + 20, dir * (w + 20) + b);
        }
        x.lineWidth = Math.max(lw, 1);
        x.strokeStyle = col; x.stroke(minor); x.strokeStyle = majorCol; x.stroke(maj);
      };
      if (c.dirs !== 'left') fam(-1);
      if (c.dirs !== 'right') fam(1);
    };

    // Lines in each projector's own color. Where two overlap, lined-up lines add up to the mixed color.
    const lines = fn => {
      if (!L || !c.tint) return fn(c.cLine);
      if (part) return fn(part.color);
      for (const [col, areas] of Object.entries(tintAreas(c, L))) { x.save(); x.beginPath(); for (const a of areas) x.rect(...a); x.clip(); fn(col); x.restore(); }
    };
    if (c.type === 'cross') lines(col => hatch(col, c.cMajor));
    else if (lw > 0 && c.type !== 'color') {
      const isMaj = o => c.major && o.k % c.major === 0;
      const pass = (m, col) => {
        for (const o of xs) if (!!isMaj(o) === m) bar(true, o.p, lw, col);
        for (const o of ys) if (!!isMaj(o) === m) bar(false, o.p, lw, col);
      };
      lines(col => pass(false, col)); pass(true, c.cMajor);
    }
    if (c.over && c.type !== 'cross') hatch(v(c.cOver), v(c.cOver));

    if (c.center) {
      const t = Math.max(2, lw * 2), both = col => { bar(true, w / 2, t, col); bar(false, h / 2, t, col); };
      c.type === 'squares' || c.type === 'color' ? both(text) : lines(both);
    }

    if (c.circles) {
      const r = U / 2, t = Math.max(2, lw);
      x.strokeStyle = circ;
      const ring = (cx, cy, wt) => { x.lineWidth = wt; x.beginPath(); x.arc(cx, cy, r - t / 2, 0, 7); x.stroke(); };
      ring(w / 2, h / 2, t);
      for (let d = 2 * r; d - r < Math.max(w, h) / 2; d += 2 * r) for (const g of [-d, d])
        w >= h ? ring(w / 2 + g, h / 2, Math.max(1, t / 2)) : ring(w / 2, h / 2 + g, Math.max(1, t / 2));
    }

    // Numbers along the top and bottom, letters down the sides.
    const fs = Math.max(9, Math.min(s * 0.27, U * 0.03));
    if (c.labels && c.type === 'grid' && s >= 10) {
      x.font = sans(fs);
      const every = Math.ceil(fs * 2.2 / s), inset = fs * 0.95;
      const tag = (t, px, py) => {
        const tw = x.measureText(t).width + fs * 0.3;
        x.fillStyle = bg; x.fillRect(px - tw / 2, py - fs * 0.55, tw, fs * 1.1);
        x.fillStyle = text; x.fillText(t, px, py + fs * 0.05);
      };
      const mid = c.origin === 'center';
      for (const o of xs) {
        const p = o.p + s / 2, n = mid ? (o.k >= 0 ? o.k + 1 : o.k) : o.k + 1;
        if (p > w - fs || p < fs || Math.abs(n) % every) continue;
        tag(String(n), p, inset); tag(String(n), p, h - inset);
      }
      for (const o of ys) {
        const p = o.p + s / 2;
        if (p > h - fs * 2.2 || p < fs * 2.2) continue;
        const i = mid ? (o.k >= 0 ? o.k : -o.k - 1) : o.k;
        if (every > 1 && (i + 1) % every) continue;
        const t = mid ? (o.k >= 0 ? letters(i).toLowerCase() : letters(i)) : letters(i);
        tag(t, inset, p); tag(t, w - inset, p);
      }
    }

    if (c.border) {
      const t = Math.max(1, lw); x.fillStyle = c.cBorder;
      x.fillRect(0, 0, w, t); x.fillRect(0, h - t, w, t); x.fillRect(0, 0, t, h); x.fillRect(w - t, 0, t, h);
    }

    if (L) drawZones(x, c, L);

    if (c.corners) {
      const f = U * 0.022, ph = f * 1.7, off = c.type === 'grid' && c.labels ? fs * 2.2 : U * 0.02;
      x.font = cond(f);
      [['Top left', 0, 0], ['Top right', 1, 0], ['Bottom left', 0, 1], ['Bottom right', 1, 1]].forEach(([t, r, b]) => {
        const pw = x.measureText(t).width + f * 2, px = r ? w - off - pw : off, py = b ? h - off - ph : off;
        x.fillStyle = r === b ? c.cA : c.cB; cover(px, py, pw, ph);
        x.beginPath(); x.roundRect(px, py, pw, ph, r ? [0, ph / 2, ph / 2, 0] : [ph / 2, 0, 0, ph / 2]); x.fill();
        x.fillStyle = '#000'; x.fillText(t, px + pw / 2, py + ph * 0.53);
      });
    }

    const [nx, ny] = fullSquares(c);
    const ratio = `${(w / h).toFixed(2)}:1`;
    const count = c.type === 'color' ? (['smpte', 'shadow'].includes(testOf(c)) ? 'Fixed levels' : `${num(c.level)}% intensity`) : c.type === 'cross' ? `45° lines every ${num(s)} px` : `${nx} × ${ny} full squares`;
    const COLS = ['#ffffff', '#ffff00', '#00ffff', '#00ff00', '#ff00ff', '#ff0000', '#0000ff', '#000000'];
    const strip = (px, py, pw, ph, cols) => cols.forEach((k, i) => {
      const a = Math.round(px + pw * i / cols.length), b = Math.round(px + pw * (i + 1) / cols.length);
      x.fillStyle = k; x.fillRect(a, Math.round(py), b - a, Math.round(ph));
      if (i === cols.length - 1) { x.strokeStyle = '#808080'; x.lineWidth = Math.max(1, U / 1080); x.strokeRect(Math.round(px), Math.round(py), Math.round(pw), Math.round(ph)); }
    });
    const grays = Array.from({ length: 11 }, (_, i) => { const g = Math.round(i * 25.5); return `rgb(${g},${g},${g})`; });
    const fit = (t, font, px, max) => { x.font = font(px); const m = x.measureText(t).width; if (m > max) px *= max / m; x.font = font(px); return px; };
    const drawLogo = (cx, cy, mw, mh) => {
      const k = Math.min(mw / logo.width, mh / logo.height), a = logo.width * k, b = logo.height * k;
      x.drawImage(logo, cx - a / 2, cy - b / 2, a, b); cover(cx - a / 2, cy - b / 2, a, b);
    };

    if (c.style === 'off') return;
    const tall = logo && logo.width / logo.height < 1.6 ? 1.5 : 1; // square-ish logos need more height to read
    if (c.style === 'classic') {
      // Laid out at 100% in fractions of U, 0.5 being the middle of the canvas, then scaled as one piece by K.
      const textK = 1; // size of the text within the label, ready for a setting of its own
      const rows = [];
      if (c.info) {
        rows.push([c.name, 0.1, 0.195, 700], [`${w}px x ${h}px`, 0.05, 0.298, 600], [ratio, 0.05, 0.374, 400], [count.replace('×', 'x'), 0.05, 0.449, 400]);
        rows.push([(c.project && c.showProject ? c.project + ' · ' : '') + `${patternName(c)} v${version || 1}`, 0.04, 0.115, 600]);
        if (c.note) rows.push([c.note, 0.035, 0.55, 400]);
      }
      // Bars and gray steps stack from 0.6 down and move up when they are large. The logo sits midway between whatever is
      // above it and the edge labels. Only a logo too tall for that space covers the labels, and after that the text.
      const bs = c.barsSize / 100, gs = c.graySize / 100, bh = c.bars ? (c.gray ? 0.09 : 0.14) * bs : 0, gh = c.gray ? (c.bars ? 0.05 : 0.09) * gs : 0;
      const hasLogo = logo && c.logo !== 'none', lw1 = Math.min(w * 0.92, U * 0.9 * c.logoSize / 100);
      const lh = hasLogo ? Math.min(0.146 * tall * c.logoSize / 100, lw1 * logo.height / logo.width / U) : 0;
      const edged = c.labels && c.type === 'grid' && s >= 10, foot = Math.min(0.97, 0.49 + (h / 2 - (edged ? fs * 1.5 : 0)) / U);
      const top = Math.max(c.note ? 0.58 : 0.5, Math.min(0.6, foot - 0.02 - bh - gh - lh));
      const from = bh + gh ? top + bh + gh + 0.02 : c.info && c.note ? 0.59 : 0.5;
      const at = Math.min(0.99 - lh / 2, Math.max((from + foot) / 2, from + lh / 2));
      // Above 100% the label grows until it fills the height between the edge labels, and moves over to stay inside.
      const pad = c.textAlpha ? 0.03 : 0, spans = [...rows.map(([, z, f]) => [f - z * textK * 0.55, f + z * textK * 0.55]), ...(bh + gh ? [[top, top + bh + gh]] : []), ...(lh ? [[at - lh / 2, at + lh / 2]] : [])];
      if (!spans.length) return;
      const a0 = Math.min(...spans.map(s => s[0])) - pad, b0 = Math.max(...spans.map(s => s[1])) + pad;
      const half = h / 2 / U - (edged ? fs * 1.5 / U : 0) - 0.01, want = c.infoSize / 100, K = want > 1 ? Math.min(want, Math.max(1, half * 2 / (b0 - a0))) : want;
      const move = K > 1 ? Math.max(-half - (a0 - 0.5) * K, Math.min(0, half - (b0 - 0.5) * K)) : 0;
      const V = U * K, y = f => h / 2 + (f - 0.5) * V + move * U, mw = w * 0.92 * Math.min(1, K), lw2 = Math.min(mw, V * 0.9 * c.logoSize / 100);
      const lineOf = ([t, z, f, wt]) => { const z2 = fit(t, px => cond(px, wt), V * z * textK, mw); return { t, f, z: z2, w: x.measureText(t).width }; };
      const row = (f, hh, k, cols) => { const bw = Math.min(V * 1.2 * k, mw); strip(w / 2 - bw / 2, y(f), bw, V * hh, cols); cover(w / 2 - bw / 2, y(f), bw, V * hh); };
      if (c.textAlpha && (rows.length || lh)) { // one plate behind the text and the logo; the bars lie across it
        const all = rows.map(lineOf), m = V * 0.03, side = Math.max(lh ? Math.min(lw2, V * lh * logo.width / logo.height) : 0, ...all.map(l => l.w)) / 2 + m * 1.3;
        const a = Math.max(0, Math.min(lh ? y(at) - V * lh / 2 : h, ...all.map(l => y(l.f) - l.z * 0.55)) - m);
        const low = Math.max(lh ? y(at) + V * lh / 2 : 0, bh + gh ? y(top + bh + gh) : 0, ...all.map(l => y(l.f) + l.z * 0.55)), b = Math.min(h, low + Math.min(m, Math.max(V * 0.008, y(foot) - low)));
        const l = Math.max(0, w / 2 - side), wide = Math.min(w, side * 2);
        x.globalAlpha = c.textAlpha / 100; x.fillStyle = bg; x.beginPath(); x.roundRect(l, a, wide, b - a, V * 0.015); x.fill(); x.globalAlpha = 1; // projector and overlap tags may sit on the plate, just not on the text
      }
      x.fillStyle = text;
      for (const r of rows) { const l = lineOf(r); x.fillText(l.t, w / 2, y(l.f)); cover(w / 2 - l.w / 2, y(l.f) - l.z * 0.55, l.w, l.z * 1.1); }
      if (c.bars) row(top, bh, bs, COLS);
      if (c.gray) row(top + bh, gh, gs, grays);
      if (lh) drawLogo(w / 2, y(at), lw2, V * lh);
      return;
    }

    // House style: one bracket-shaped panel.
    const hasLogo = logo && c.logo !== 'none';
    if (!c.info && !c.bars && !c.gray && !hasLogo) return;
    const pw = Math.min(U * 0.84 * c.infoSize / 100, w * 0.9), K = pw / 1.2;
    const side = K * 0.085, cap = K * 0.04, gap = K * 0.012, pad = K * 0.035, inW = pw - side - pad * 2;
    let H = cap + pad * 0.7;
    const items = [];
    const add = (hh, f) => { items.push([H, hh, f]); H += hh + pad * 0.5; };
    if (c.info) {
      if (c.project && c.showProject) add(K * 0.042, (px, py, hh) => { fit(c.project, z => cond(z, 600), hh, inW); x.fillStyle = c.inv ? '#000' : c.cA; x.fillText(c.project, px, py + hh * 0.54); });
      add(K * 0.115, (px, py, hh) => { fit(c.name, z => cond(z, 700), hh, inW); x.fillStyle = text; x.fillText(c.name, px, py + hh * 0.54); });
      add(K * 0.06, (px, py, hh) => {
        x.fillStyle = c.inv ? '#000' : c.cB; const t = `${w} × ${h}`; fit(t, cond, hh, inW * 0.45); x.fillText(t, px, py + hh * 0.54);
        const t2 = `${ratio}   ${count}`; x.textAlign = 'right'; fit(t2, z => cond(z, 400), hh * 0.62, inW * 0.52); x.fillStyle = text; x.fillText(t2, px + inW, py + hh * 0.56); x.textAlign = 'left';
      });
      if (c.note) add(K * 0.038, (px, py, hh) => { fit(c.note, z => cond(z, 400), hh, inW); x.fillStyle = text; x.fillText(c.note, px, py + hh * 0.54); });
    }
    if (c.bars) add(K * 0.075 * c.barsSize / 100, (px, py, hh) => strip(px, py, inW, hh, COLS));
    if (c.gray) add(K * 0.045 * c.graySize / 100, (px, py, hh) => strip(px, py, inW, hh, grays));
    if (hasLogo) {
      const mh = K * 0.115 * tall * c.logoSize / 100, k = Math.min(inW / logo.width, mh / logo.height);
      add(logo.height * k, (px, py) => x.drawImage(logo, px, py, logo.width * k, logo.height * k));
    }
    H += pad * 0.2 + cap;
    const clear = Math.max(U * 0.02, lw * 4), x0 = Math.round(w / 2 - pw / 2);
    let y0 = c.infoPos === 'center' ? h / 2 - H / 2 : c.infoPos === 'above' ? h / 2 - clear - H : h / 2 + clear;
    y0 = Math.round(Math.max(0, Math.min(h - H, y0)));
    cover(x0 - gap, y0 - gap, pw + gap * 2, H + gap * 2);
    const R = side * 0.8;
    x.globalAlpha = c.infoAlpha / 100; x.fillStyle = bg; x.beginPath(); x.roundRect(x0 - gap, y0 - gap, pw + gap * 2, H + gap * 2, [R + gap, cap / 2 + gap, cap / 2 + gap, R + gap]); x.fill();
    x.globalAlpha = c.frameAlpha / 100;
    const elbow = (top, len, col, end) => {
      const e = y => top ? y0 + y : y0 + H - y, r2 = cap * 0.9;
      x.fillStyle = col; x.beginPath();
      x.moveTo(x0, e(len)); x.lineTo(x0, e(R)); x.quadraticCurveTo(x0, e(0), x0 + R, e(0));
      x.lineTo(x0 + end, e(0)); x.lineTo(x0 + end, e(cap)); x.lineTo(x0 + side + r2, e(cap));
      x.quadraticCurveTo(x0 + side, e(cap), x0 + side, e(cap + r2)); x.lineTo(x0 + side, e(len)); x.closePath(); x.fill();
    };
    const kind = patternName(c) + `  v${version || 1}`;
    x.textAlign = 'left'; fit(kind, cond, cap * 0.95, pw * 0.6);
    const kw = x.measureText(kind).width, tip = cap * 1.4;
    elbow(true, H * 0.62 - gap / 2, c.cA, pw - kw - tip - gap * 4);
    elbow(false, H * 0.38 - gap / 2, c.cB, pw - tip - gap);
    x.globalAlpha = 1; x.fillStyle = text; x.fillText(kind, x0 + pw - kw - tip - gap * 2.5, y0 + cap * 0.55);
    x.globalAlpha = c.frameAlpha / 100;
    for (const [y, col] of [[y0, c.cA], [y0 + H - cap, c.cB]]) { x.fillStyle = col; x.beginPath(); x.roundRect(x0 + pw - tip, y, tip, cap, [0, cap / 2, cap / 2, 0]); x.fill(); }
    x.globalAlpha = 1;
    for (const [y, hh, f] of items) f(x0 + side + pad, y0 + y, hh);
    }
  };

  // Don't Press. Draws the whole canvas aside, then puts it back row by row and column by column, each one shifted and
  // stretched a little differently. A blend is bent as a whole, so its projector files still line up.
  const straight = window.drawPattern, sheet = [0, 1].map(() => document.createElement('canvas'));
  window.drawPattern = (x, c, logo, version, part, scale = 1) => {
    if (!c.wobble || c.type !== 'grid') return straight(x, c, logo, version, part, scale);
    const k = Math.min(scale, 8192 / Math.max(c.w, c.h)), W = Math.max(1, Math.round(c.w * k)), H = Math.max(1, Math.round(c.h * k)), [a, b] = sheet;
    for (const s of sheet) { s.width = W; s.height = H; }
    straight(a.getContext('2d'), c, logo, version, null, k);
    const bend = (t, n) => Math.sin(t * 9 + n) * 0.5 + Math.sin(t * 21 + n * 2.3) * 0.3 + Math.sin(t * 47 + n * 4.1) * 0.12;
    const U = Math.min(W, H), y = b.getContext('2d'), bg = c.inv ? invert(c.cBg) : c.cBg; y.fillStyle = bg; y.fillRect(0, 0, W, H);
    for (let j = 0; j < H; j++) { const t = j / U, z = 1 + 0.16 * bend(t, 1.7), d = U * 0.06 * bend(t, 0.4); y.drawImage(a, 0, j, W, 1, W / 2 - W * z / 2 + d, j, W * z, 1); }
    x.setTransform(scale, 0, 0, scale, part ? -part.x : 0, part ? -part.y : 0); x.globalAlpha = 1;
    x.save(); x.beginPath(); x.rect(0, 0, c.w, c.h); x.clip(); x.fillStyle = bg; x.fillRect(0, 0, c.w, c.h);
    x.scale(c.w / W, c.h / H);
    for (let i = 0; i < W; i++) { const t = i / U, z = 1 + 0.2 * bend(t, 3.1), d = U * 0.07 * bend(t, 5.2); x.drawImage(b, i, 0, 1, H, i, H / 2 - H * z / 2 + d, 1, H * z); }
    x.restore(); for (const s of sheet) s.width = s.height = 1;
  };
}
