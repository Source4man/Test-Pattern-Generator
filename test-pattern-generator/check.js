// Photo check. Each projector gets a file of coded markers. The code in a marker says which projector sent it and where on
// the canvas it belongs, so a photo of the wall shows how far each projector is from where it should be.
Object.assign(window.PATTERN_DEFAULTS, { ckLevel: 70, ckTarget: 'p1', ckInside: false });
{
  // ---------- 3 x 3 matrices, for flat surfaces seen at an angle ----------
  const mul = (a, b) => { const o = Array(9); for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) o[r * 3 + k] = a[r * 3] * b[k] + a[r * 3 + 1] * b[k + 3] + a[r * 3 + 2] * b[k + 6]; return o; };
  const inv = m => {
    const [a, b, c, d, e, f, g, h, i] = m, A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, D = a * A + b * B + c * C;
    return [A, c * h - b * i, b * f - c * e, B, a * i - c * g, c * d - a * f, C, b * g - a * h, a * e - b * d].map(v => v / D);
  };
  const map = (m, [x, y]) => { const w = m[6] * x + m[7] * y + m[8]; return [(m[0] * x + m[1] * y + m[2]) / w, (m[3] * x + m[4] * y + m[5]) / w]; };
  const solve = (A, b) => { // Gauss elimination, changes its input
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; if (Math.abs(A[i][i]) < 1e-14) return null;
      for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; if (f) { for (let k = i; k < n; k++) A[r][k] -= f * A[i][k]; b[r] -= f * b[i]; } }
    }
    for (let i = n - 1; i >= 0; i--) { for (let k = i + 1; k < n; k++) b[i] -= A[i][k] * b[k]; b[i] /= A[i][i]; }
    return b;
  };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const median = a => { const s = [...a].sort((p, q) => p - q); return s.length ? s[s.length >> 1] : 0; };
  // Best flat mapping from points A to points B. Points that clearly don't belong are left out.
  const fitMap = (A, B, robust = true) => {
    if (A.length < 4) return null;
    const norm = P => { const cx = P.reduce((s, p) => s + p[0], 0) / P.length, cy = P.reduce((s, p) => s + p[1], 0) / P.length, k = P.reduce((s, p) => s + Math.hypot(p[0] - cx, p[1] - cy), 0) / P.length || 1; return [1 / k, 0, -cx / k, 0, 1 / k, -cy / k, 0, 0, 1]; };
    let use = A.map((_, i) => i), H = null;
    for (let pass = 0; pass < (robust ? 3 : 1); pass++) {
      const Ta = norm(use.map(i => A[i])), Tb = norm(use.map(i => B[i])); let w = use.map(() => 1), h = null;
      for (let it = 0; it < 4; it++) {
        const M = Array.from({ length: 8 }, () => Array(8).fill(0)), v = Array(8).fill(0);
        use.forEach((i, n) => {
          const [x, y] = map(Ta, A[i]), [X, Y] = map(Tb, B[i]);
          for (const [row, t] of [[[x, y, 1, 0, 0, 0, -X * x, -X * y], X], [[0, 0, 0, x, y, 1, -Y * x, -Y * y], Y]]) for (let r = 0; r < 8; r++) { const q = row[r] * w[n]; v[r] += q * t; for (let k = 0; k < 8; k++) M[r][k] += q * row[k]; }
        });
        const s = solve(M, v); if (!s) return null; h = [...s, 1];
        w = use.map(i => { const [x, y] = map(Ta, A[i]); return 1 / (h[6] * x + h[7] * y + 1) ** 2; });
      }
      H = mul(inv(Tb), mul(h, Ta));
      const e = A.map((p, i) => dist(map(H, p), B[i])), lim = Math.max(1, 5 * median(use.map(i => e[i]))), next = A.map((_, i) => i).filter(i => e[i] <= lim);
      if (next.length < 4 || next.length === use.length) break; use = next;
    }
    return { H, use };
  };
  const scaleAt = (H, p) => { const a = map(H, p), b = map(H, [p[0] + 1, p[1]]), d = map(H, [p[0], p[1] + 1]); return Math.sqrt(Math.abs((b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]))); };

  // ---------- markers ----------
  // A marker is 8 x 8 blocks: a white ring around 36 bits. 12 bits place, 5 projector, 5 setup, 14 to catch misreads.
  const crc = (bits, n) => { let r = 0x1D0F; for (let i = 0; i < n; i++) { const b = bits[i] ^ (r >> 15 & 1); r = r << 1 & 0xffff; if (b) r ^= 0x1021; } return r & 0x3fff; };
  const HIDE = 0b1011001110001011010011; // keeps simple numbers from making plain blocks
  const encode = (id, proj, tag) => { const v = (id * 1024 + proj * 32 + tag) ^ HIDE, b = Array.from({ length: 22 }, (_, i) => v >> 21 - i & 1), s = crc(b, 22); return [...b, ...Array.from({ length: 14 }, (_, i) => s >> 13 - i & 1)]; };
  const decode = b => { let s = 0; for (let i = 22; i < 36; i++) s = s * 2 + b[i]; if (s !== crc(b, 22)) return null; let v = 0; for (let i = 0; i < 22; i++) v = v * 2 + b[i]; v ^= HIDE; return { id: v >> 10, proj: v >> 5 & 31, tag: v & 31 }; };

  // Where the markers go. Neighbors that overlap use different squares, like a checkerboard, so one photo can show them all.
  window.markerLayout = c => {
    const L = blendLayout(c), U = Math.min(c.pw, c.ph), seams = [...L.ovx, ...L.ovy].filter(o => o > 0);
    let p = Math.max(U / 18, Math.min(U / 12, ...seams.map(o => o / 2.2)), 48); p = Math.round(Math.max(p, Math.sqrt(c.w * c.h / 4000)));
    while (Math.floor(c.w / p) * Math.floor(c.h / p) > 4095) p++;
    const block = Math.max(1, Math.floor(p * 0.72 / 8)), size = block * 8, nx = Math.floor(c.w / p), ny = Math.floor(c.h / p), ox = Math.round((c.w - nx * p) / 2), oy = Math.round((c.h - ny * p) / 2);
    const colors = [], meet = (a, b) => Math.min(a.x, b.x) + c.pw > Math.max(a.x, b.x) && Math.min(a.y, b.y) + c.ph > Math.max(a.y, b.y);
    L.projs.forEach((q, i) => { let k = 0; while (L.projs.slice(0, i).some((o, j) => colors[j] === k && meet(o, q))) k++; colors.push(k); });
    const n = Math.max(...colors) + 1, stride = n > 3 ? 2 : 1;
    let tag = 7; for (const v of [c.pw, c.ph, c.cols, c.rows, ...L.ovx, ...L.ovy, c.cropL, c.cropR, c.cropT, c.cropB]) tag = (tag * 33 + v) % 65521; tag %= 31;
    const at = id => [ox + (id % nx) * p + p / 2, oy + Math.floor(id / nx) * p + p / 2];
    const list = L.projs.map((q, i) => {
      const l = Math.max(0, q.x), r = Math.min(c.w, q.x + c.pw), t = Math.max(0, q.y), b = Math.min(c.h, q.y + c.ph), ids = [];
      for (let id = 0; id < nx * ny; id++) { const [x, y] = at(id), h = size / 2; if (((id % nx) + Math.floor(id / nx) * stride) % n === colors[i] && x - h >= l && x + h <= r && y - h >= t && y + h <= b) ids.push(id); }
      // One marker near the middle of each projector gives up its place to the projector's name.
      const far = id => Math.hypot(at(id)[0] - (l + r) / 2, at(id)[1] - (t + b) / 2), name = ids.length > 12 ? ids.reduce((a, d) => far(d) < far(a) ? d : a) : -1;
      return { ...q, ids: ids.filter(d => d !== name), name };
    });
    return { p, size, block, at, tag, list, n };
  };
  window.drawMarkers = (x, c, part) => {
    const M = markerLayout(c), v = Math.round(c.ckLevel * 2.55); x.fillStyle = '#000'; x.fillRect(0, 0, c.w, c.h);
    for (const q of M.list) {
      if (part && q.n !== part.n) continue;
      x.fillStyle = part || !isMulti(c) ? `rgb(${v},${v},${v})` : q.color;
      for (const id of q.ids) {
        const [px, py] = M.at(id), l = Math.round(px - M.size / 2), t = Math.round(py - M.size / 2), b = M.block, bits = encode(id, q.n - 1, M.tag);
        x.fillRect(l, t, M.size, b); x.fillRect(l, t + 7 * b, M.size, b); x.fillRect(l, t + b, b, 6 * b); x.fillRect(l + 7 * b, t + b, b, 6 * b);
        bits.forEach((on, i) => { if (on) x.fillRect(l + (1 + i % 6) * b, t + (1 + Math.floor(i / 6)) * b, b, b); });
      }
      if (q.name >= 0) { const [px, py] = M.at(q.name); x.font = `600 ${M.size * 0.4}px Antonio, "Arial Narrow", Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q.label, px, py, M.size); }
    }
  };

  // ---------- reading a photo ----------
  const blur = (src, w, h, r) => { // box average with radius r
    const a = new Float32Array(w * h), o = new Float32Array(w * h), n = r * 2 + 1;
    for (let y = 0; y < h; y++) { const k = y * w; let s = src[k] * r; for (let i = 0; i <= r; i++) s += src[k + Math.min(i, w - 1)]; for (let x = 0; x < w; x++) { a[k + x] = s / n; s += src[k + Math.min(w - 1, x + r + 1)] - src[k + Math.max(0, x - r)]; } }
    const s = new Float64Array(w); for (let x = 0; x < w; x++) { s[x] = a[x] * r; for (let i = 0; i <= r; i++) s[x] += a[Math.min(i, h - 1) * w + x]; }
    for (let y = 0; y < h; y++) { const k = y * w, d = Math.min(h - 1, y + r + 1) * w, u = Math.max(0, y - r) * w; for (let x = 0; x < w; x++) { o[k + x] = s[x] / n; s[x] += a[d + x] - a[u + x]; } }
    return o;
  };
  // Finds every marker in a gray image. Gives [{id, proj, tag, at: [x, y], corners}], with positions finer than a pixel.
  window.findMarkers = (gray, w, h) => {
    const g = blur(gray, w, h, 1), found = new Map();
    const val = (x, y) => { x = Math.max(0, Math.min(w - 1.001, x)); y = Math.max(0, Math.min(h - 1.001, y)); const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * w + i; return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + w] * (1 - u) + g[k + w + 1] * u) * v; };
    const read = quad => {
      const area = quad.reduce((s, p, i) => { const q = quad[(i + 1) % 4]; return s + p[0] * q[1] - p[1] * q[0]; }, 0); if (area < 0) quad = [quad[0], quad[3], quad[2], quad[1]];
      const lines = quad.map((p, i) => { // slide each side onto the exact edge between light and dark
        const q = quad[(i + 1) % 4], len = dist(p, q), dx = (q[0] - p[0]) / len, dy = (q[1] - p[1]) / len, nx = dy, ny = -dx, r = Math.max(2, Math.min(len / 11, 14)), pts = [];
        for (let k = 0, n = Math.min(80, Math.max(12, len | 0)); k < n; k++) {
          const t = len * (0.12 + 0.76 * k / (n - 1)), x = p[0] + dx * t, y = p[1] + dy * t, lo = val(x + nx * r, y + ny * r), hi = Math.max(val(x - nx * r * 0.7, y - ny * r * 0.7), val(x - nx * r, y - ny * r)), mid = (lo + hi) / 2;
          if (hi - lo < 5) continue; let last = lo;
          for (let d = r - 0.5; d >= -r; d -= 0.5) { const v = val(x + nx * d, y + ny * d); if (v >= mid && last < mid) { const e = d + 0.5 * (v - mid) / (v - last); pts.push([x + nx * e, y + ny * e]); break; } last = v; }
        }
        if (pts.length < 6) return null;
        let use = pts, L;
        for (let it = 0; it < 3; it++) {
          const mx = use.reduce((s, a) => s + a[0], 0) / use.length, my = use.reduce((s, a) => s + a[1], 0) / use.length; let a = 0, b = 0, d = 0; for (const [X, Y] of use) { a += (X - mx) ** 2; b += (X - mx) * (Y - my); d += (Y - my) ** 2; }
          const th = Math.atan2(2 * b, a - d) / 2; L = [-Math.sin(th), Math.cos(th), 0]; L[2] = -(L[0] * mx + L[1] * my);
          const e = P => Math.abs(L[0] * P[0] + L[1] * P[1] + L[2]), lim = Math.max(0.3, 2.5 * median(use.map(e))), next = pts.filter(P => e(P) < lim); if (next.length < 6) return null; use = next;
        }
        return L;
      });
      if (lines.some(l => !l)) return null;
      const cr = lines.map((b, i) => { const a = lines[(i + 3) % 4], d = a[0] * b[1] - a[1] * b[0]; return [(a[1] * b[2] - a[2] * b[1]) / d, (a[2] * b[0] - a[0] * b[2]) / d]; });
      const size = dist(quad[0], quad[1]); if (cr.some((p, i) => !(dist(p, quad[i]) < size * 0.25))) return null;
      const f = fitMap([[0, 0], [8, 0], [8, 8], [0, 8]], cr, false); if (!f) return null;
      const cell = (i, j) => { let s = 0; for (const a of [0.3, 0.5, 0.7]) for (const b of [0.3, 0.5, 0.7]) s += val(...map(f.H, [i + a, j + b])); return s / 9; };
      const ring = [], out = []; for (let i = 0; i < 8; i++) { ring.push(cell(i, 0), cell(i, 7), cell(0, i), cell(7, i)); out.push(cell(i, -1), cell(i, 8), cell(-1, i), cell(8, i)); }
      const lo = median(out), hi = median(ring); if (hi - lo < 6) return null; const mid = (lo + hi) / 2; if (ring.filter(v => v < mid).length > 2) return null;
      const m = []; for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) m.push(cell(i + 1, j + 1) > mid ? 1 : 0);
      for (let r = 0, b = m; r < 4; r++) {
        const d = decode(b); if (d) return { ...d, at: map(f.H, [4, 4]), corners: cr };
        b = b.map((_, k) => { const i = k % 6, j = Math.floor(k / 6); return b[(5 - i) * 6 + j]; });
      }
      return null;
    };
    const label = new Int32Array(w * h), root = [0], top = a => { while (root[a] !== a) a = root[a] = root[root[a]]; return a; };
    for (const part of [14, 45]) {
      const avg = blur(g, w, h, Math.max(8, Math.round(Math.max(w, h) / part / 2))); root.length = 1; const box = [null];
      for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) {
        if (g[k] < avg[k] * 1.06 + 4) { label[k] = 0; continue; }
        const a = x ? label[k - 1] : 0, b = y ? label[k - w] : 0; let t;
        if (a && b) { const p = top(a), q = top(b); t = Math.min(p, q); root[p] = root[q] = t; } else if (a || b) t = a || b; else { t = root.length; root.push(t); }
        label[k] = t;
      }
      for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k++) if (label[k]) { const t = label[k] = top(label[k]), b = box[t]; if (!b) box[t] = [x, y, x, y, 1]; else { if (x < b[0]) b[0] = x; if (x > b[2]) b[2] = x; b[3] = y; b[4]++; } }
      for (let t = 1; t < root.length; t++) {
        const b = box[t]; if (!b) continue; const bw = b[2] - b[0] + 1, bh = b[3] - b[1] + 1; if (bw < 16 || bh < 16 || bw > w / 3 || bh > h / 3 || b[4] < (bw + bh) * 1.5) continue;
        const P = []; let area = 0;
        for (let y = b[1]; y <= b[3]; y++) { let l = -1, r = -1; for (let x = b[0], k = y * w + x; x <= b[2]; x++, k++) if (label[k] === t) { if (l < 0) l = x; r = x; } if (l >= 0) { P.push([l, y], [r + 1, y], [l, y + 1], [r + 1, y + 1]); area += r - l + 1; } }
        const mid = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], far = q => P.reduce((a, p) => dist(p, q) > dist(a, q) ? p : a), A = far(mid), C = far(A), side = p => (C[0] - A[0]) * (p[1] - A[1]) - (C[1] - A[1]) * (p[0] - A[0]);
        const B = P.reduce((a, p) => side(p) > side(a) ? p : a), D = P.reduce((a, p) => side(p) < side(a) ? p : a), full = (side(B) - side(D)) / 2;
        if (!(full > 200) || area < full * 0.8 || area > full * 1.3) continue;
        const m = read([A, B, C, D]); if (m) { const key = m.proj * 4096 + m.id; if (!found.has(key)) found.set(key, m); }
      }
    }
    return [...found.values()];
  };

  // ---------- measuring ----------
  // photos: [{w, h, marks}]. wall: the four canvas corners as set by hand in photo 1, or null.
  window.measurePhotos = (c, photos, wall) => {
    const M = markerLayout(c), out = { notes: [], per: [], seams: [], ready: false }, P = photos.map(ph => {
      const good = ph.marks.filter(m => m.tag === M.tag && M.list[m.proj]?.ids.includes(m.id)); return { ...ph, good, old: ph.marks.length - good.length };
    });
    if (!P.length) return out;
    if (P.some(p => p.old > p.good.length && p.old > 5)) { out.notes.push('A photo shows markers from a different setup. Use the marker files made from this blend.'); }
    // Straighten the lens. One amount of bend for all photos, the one that makes every projector's markers fit a flat wall best.
    const bend = (p, ph, k) => { const cx = ph.w / 2, cy = ph.h / 2, r = Math.hypot(cx, cy), x = p[0] - cx, y = p[1] - cy, f = 1 + k * (x * x + y * y) / (r * r); return [cx + x * f, cy + y * f]; };
    const groups = P.flatMap(ph => M.list.map(q => ({ ph, ms: ph.good.filter(m => m.proj === q.n - 1) })).filter(g => g.ms.length >= 12));
    const cost = k => { let s = 0, n = 0; for (const { ph, ms } of groups) { const A = ms.map(m => M.at(m.id)), B = ms.map(m => bend(m.at, ph, k)), f = fitMap(A, B); if (f) for (const i of f.use) { s += dist(map(f.H, A[i]), B[i]) ** 2; n++; } } return n ? Math.sqrt(s / n) : 0; };
    let k = 0; if (groups.length) { let a = -0.15, b = 0.15; for (let i = 0; i < 18; i++) { const u = a + (b - a) * 0.382, v = a + (b - a) * 0.618; cost(u) < cost(v) ? b = v : a = u; } k = (a + b) / 2; if (cost(k) > cost(0) * 0.85) k = 0; }
    out.bend = k; out.straight = (p, i = 0) => bend(p, P[i], k);
    out.onPhoto = (p, i = 0) => { let q = p; for (let n = 0; n < 12; n++) { const e = bend(q, P[i], k); q = [q[0] + p[0] - e[0], q[1] + p[1] - e[1]]; } return q; };
    // Bring every photo into the frame of the first. Photos that share markers are matched on them. Others must come from the same spot.
    const all = new Map(), add = (ph, i, H) => { ph.H = H; for (const m of ph.good) { const key = m.proj * 4096 + m.id, at = H ? map(H, bend(m.at, ph, k)) : bend(m.at, ph, k), e = all.get(key); e ? (e.at = [(e.at[0] * e.n + at[0]) / (e.n + 1), (e.at[1] * e.n + at[1]) / (e.n + 1)], e.n++) : all.set(key, { proj: m.proj, id: m.id, at, n: 1 }); } };
    add(P[0], 0, null); let left = P.slice(1).map((ph, i) => [ph, i + 1]);
    while (left.length) {
      let pick = null; for (const [ph, i] of left) { const s = ph.good.filter(m => all.has(m.proj * 4096 + m.id)); if (s.length >= 8 && (!pick || s.length > pick.s.length)) pick = { ph, i, s }; }
      if (pick) { const f = fitMap(pick.s.map(m => bend(m.at, pick.ph, k)), pick.s.map(m => all.get(m.proj * 4096 + m.id).at)); if (f) add(pick.ph, pick.i, f.H); left = left.filter(l => l[1] !== pick.i); continue; }
      const [ph, i] = left.shift(); if (ph.w !== P[0].w || ph.h !== P[0].h) { out.notes.push(`Photo ${i + 1} is a different size from photo 1 and shares no markers with it, so it was left out.`); continue; }
      if (ph.good.length) { out.fixed = true; add(ph, i, null); }
    }
    if (out.fixed) out.notes.push('Some photos share no markers, so this only holds if the camera did not move at all between them.');
    const marks = [...all.values()];
    for (const q of M.list) {
      const ms = marks.filter(m => m.proj === q.n - 1), A = ms.map(m => M.at(m.id)), B = ms.map(m => m.at), xs = A.map(a => a[0]), ys = A.map(a => a[1]);
      const f = ms.length >= 10 && Math.max(...xs) - Math.min(...xs) > c.pw * 0.3 && Math.max(...ys) - Math.min(...ys) > c.ph * 0.3 ? fitMap(A, B) : null, r = { q, count: ms.length, of: q.ids.length };
      if (f) { const e = f.use.map(i => dist(map(f.H, A[i]), B[i]) / scaleAt(f.H, A[i])); Object.assign(r, { G: f.H, A: f.use.map(i => A[i]), B: f.use.map(i => B[i]), rms: Math.sqrt(e.reduce((s, v) => s + v * v, 0) / e.length) }); }
      out.per.push(r);
    }
    const seen = out.per.filter(r => r.G), miss = out.per.filter(r => !r.G);
    if (miss.length) out.notes.push(`Not enough markers found for ${miss.map(r => `${r.q.label || 'the projector'} (${r.count} of ${r.of})`).join(', ')}.`);
    if (!seen.length) return out;
    out.rms = Math.max(...seen.map(r => r.rms)); out.flat = out.rms < Math.max(1.2, M.size * 0.012);
    const avg = fitMap(seen.flatMap(r => r.A), seen.flatMap(r => r.B)), C4 = [[0, 0], [c.w, 0], [c.w, c.h], [0, c.h]]; out.corners = C4.map(p => map(avg.H, p));
    let T = avg.H; const hold = c.ckTarget[0] === 'p' && seen.find(r => 'p' + r.q.n === c.ckTarget);
    if (c.ckTarget === 'wall' && wall) T = fitMap(C4, wall.map(p => out.straight(p)), false)?.H || T; else if (hold && isMulti(c)) T = hold.G; else if (c.ckTarget[0] === 'p' && isMulti(c)) { out.notes.push('The projector set to stay put was not found, so the difference is shared instead.'); }
    const edge = r => { const { x, y } = r.q; return [[x, y], [x + c.pw, y], [x + c.pw, y + c.ph], [x, y + c.ph]]; };
    const shrink = s => mul(T, [s, 0, c.w / 2 * (1 - s), 0, s, c.h / 2 * (1 - s), 0, 0, 1]);
    const past = (r, H) => Math.max(...edge(r).map(p => { const q = map(mul(inv(r.G), H), p); return Math.max(r.q.x - q[0], q[0] - r.q.x - c.pw, r.q.y - q[1], q[1] - r.q.y - c.ph); }));
    if (c.ckInside) { let a = 0.8, b = 1; if (seen.every(r => past(r, shrink(1)) <= 0.3)) a = 1; else if (seen.some(r => past(r, shrink(a)) > 0.3)) { out.notes.push('Pulling inward alone cannot fix this. Move, zoom or shift a projector first.'); a = 1; } else for (let i = 0; i < 24; i++) { const m = (a + b) / 2; seen.every(r => past(r, shrink(m)) <= 0.3) ? a = m : b = m; } T = shrink(a); out.shrunk = a; }
    out.T = T; out.ready = true;
    for (const r of seen) { // where each corner has to move, in the projector's own pixels
      const F = mul(inv(r.G), T), E = edge(r), to = E.map(p => map(F, p)); r.fix = F; r.moves = E.map((p, i) => [to[i][0] - p[0], to[i][1] - p[1]]);
      const mid = [r.q.x + c.pw / 2, r.q.y + c.ph / 2], m = map(F, mid); r.shift = [m[0] - mid[0], m[1] - mid[1]];
      let a = 0, b = 0, n = 0; E.forEach((p, i) => { const u = [p[0] - mid[0], p[1] - mid[1]], v = [to[i][0] - m[0], to[i][1] - m[1]]; a += u[0] * v[0] + u[1] * v[1]; b += u[0] * v[1] - u[1] * v[0]; n += u[0] ** 2 + u[1] ** 2; });
      r.turn = Math.atan2(b, a) * 180 / Math.PI; r.grow = Math.hypot(a, b) / n; r.max = Math.max(...r.moves.map(m => Math.hypot(...m))); r.past = past(r, T);
    }
    // The gap along each overlap, taken from the markers nearby. This holds on curved walls too.
    const near = (r, p) => {
      const base = map(r.G, p), M3 = Array.from({ length: 3 }, () => [0, 0, 0]), vx = [0, 0, 0], vy = [0, 0, 0], R = M.p * 1.6 * Math.sqrt(M.n);
      r.A.forEach((a, i) => { const u = (a[0] - p[0]) / R, v = (a[1] - p[1]) / R, w = Math.exp(-(u * u + v * v) / 1.5); if (w < 1e-4) return; const g = map(r.G, a), row = [1, u, v]; for (let i2 = 0; i2 < 3; i2++) { vx[i2] += w * row[i2] * (r.B[i][0] - g[0]); vy[i2] += w * row[i2] * (r.B[i][1] - g[1]); for (let j = 0; j < 3; j++) M3[i2][j] += w * row[i2] * row[j]; } });
      M3[0][0] += 1e-3; M3[1][1] += 0.15; M3[2][2] += 0.15; const X = solve(M3.map(a => [...a]), vx), Y = solve(M3.map(a => [...a]), vy); return [base[0] + (X?.[0] || 0), base[1] + (Y?.[0] || 0)];
    };
    for (const a of seen) for (const b of seen) {
      const side = b.q.row === a.q.row && b.q.col === a.q.col + 1, down = b.q.col === a.q.col && b.q.row === a.q.row + 1; if (!side && !down) continue;
      const l = Math.max(0, a.q.x, b.q.x), r = Math.min(c.w, a.q.x + c.pw, b.q.x + c.pw), t = Math.max(0, a.q.y, b.q.y), d = Math.min(c.h, a.q.y + c.ph, b.q.y + c.ph); if (r - l < 2 || d - t < 2) continue;
      const pts = [0.06, 0.28, 0.5, 0.72, 0.94].map(s => { const p = side ? [(l + r) / 2, t + (d - t) * s] : [l + (r - l) * s, (t + d) / 2], back = inv(a.G), u = map(back, near(a, p)), v = map(back, near(b, p)); return { p, gap: [v[0] - u[0], v[1] - u[1]] }; });
      out.seams.push({ a, b, side, pts, max: Math.max(...pts.map(q => Math.hypot(...q.gap))) });
    }
    return out;
  };

  // ---------- plain words ----------
  const px = v => String(Math.round(Math.abs(v) * 2) / 2), way = ([x, y], none = 'leave it') => [Math.abs(x) >= 0.75 ? `${px(x)} px ${x > 0 ? 'right' : 'left'}` : '', Math.abs(y) >= 0.75 ? `${px(y)} px ${y > 0 ? 'down' : 'up'}` : ''].filter(Boolean).join(', ') || none;
  // Gives [{title, lines, ok}] to show on the page or save as text.
  window.photoDirections = (c, res) => {
    if (!res.ready) return []; const out = [];
    for (const s of res.seams) {
      const at = s.side ? ['Top', 'Upper middle', 'Middle', 'Lower middle', 'Bottom'] : ['Left end', 'Left of middle', 'Middle', 'Right of middle', 'Right end'], ok = s.max < 1;
      out.push({ title: `Overlap of ${s.a.q.label} and ${s.b.q.label}`, ok, lines: ok ? ['Lined up to within 1 px.'] : [`Up to ${px(s.max)} px apart. Where ${s.b.q.label} lands compared with ${s.a.q.label}:`, ...s.pts.map((p, i) => `${at[i]}: ${way(p.gap, 'lined up')}`)] });
    }
    for (const r of res.per) {
      if (!r.G) continue; const name = r.q.label || 'Projector';
      if (isMulti(c) && c.ckTarget === 'p' + r.q.n && !(res.shrunk < 1)) { out.push({ title: name, ok: true, lines: ['Leave it as it is. The others are lined up to it.'] }); continue; }
      if (r.max < 1) { out.push({ title: name, ok: true, lines: ['No change needed.'] }); continue; }
      const sum = [way(r.shift, ''), Math.abs(r.turn) >= 0.03 ? `turn ${Math.abs(r.turn).toFixed(2)}° ${r.turn > 0 ? 'clockwise' : 'counterclockwise'}` : '', Math.abs(r.grow - 1) >= 0.0008 ? `${Math.abs((r.grow - 1) * 100).toFixed(1)}% ${r.grow > 1 ? 'larger' : 'smaller'}` : ''].filter(Boolean).join(', ');
      const lines = [sum ? `Overall: ${sum}.` : 'Overall position is right. Only the corners are off.', 'Or move the corners:', ...['Top left', 'Top right', 'Bottom right', 'Bottom left'].map((t, i) => `${t}: ${way(r.moves[i])}`)];
      if (r.past > 0.75) lines.push(`A corner has to go ${px(r.past)} px past the edge of this projector's image. A corner pin can't do that unless the image is already pulled in. Use lens shift or zoom, or turn on "Only pull inward".`);
      out.push({ title: name, ok: false, lines });
    }
    return out;
  };

  // ---------- simulated photos ----------
  // off[i]: how far the corners of projector i are from where they belong, in canvas pixels. fix[i]: a corner pin already applied.
  window.simulatePhoto = (c, o) => {
    const L = blendLayout(c), W = o.w || 3200, H = o.h || 2400, k = o.fill || 0.84, s = Math.min(W * k / c.w, H * k / c.h), cw = c.w * s, ch = c.h * s, X = (W - cw) / 2, Y = (H - ch) / 2, t = o.tilt || [[0, 0], [0, 0], [0, 0], [0, 0]];
    const rnd = o.rnd || Math.random, cam = fitMap([[0, 0], [c.w, 0], [c.w, c.h], [0, c.h]], [[X, Y], [X + cw, Y], [X + cw, Y + ch], [X, Y + ch]].map((p, i) => [p[0] + t[i][0] * W, p[1] + t[i][1] * H]), false).H;
    const light = new Float32Array(W * H).fill(o.dark ?? 5), hd = Math.hypot(W, H) / 2, cv = document.createElement('canvas'); cv.width = c.pw; cv.height = c.ph; const x = cv.getContext('2d', { willReadFrequently: true });
    L.projs.forEach((q, i) => {
      if (o.only && !o.only.includes(q.n)) return;
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, c.pw, c.ph); x.setTransform(1, 0, 0, 1, -q.x, -q.y); x.save(); x.beginPath(); x.rect(0, 0, c.w, c.h); x.clip(); drawMarkers(x, c, q); x.restore();
      const d = x.getImageData(0, 0, c.pw, c.ph).data, img = new Uint8Array(c.pw * c.ph); for (let j = 0; j < img.length; j++) img[j] = d[j * 4];
      const E = [[q.x, q.y], [q.x + c.pw, q.y], [q.x + c.pw, q.y + c.ph], [q.x, q.y + c.ph]]; let P = fitMap(E, E.map((p, j) => [p[0] + (o.off?.[i]?.[j]?.[0] || 0), p[1] + (o.off?.[i]?.[j]?.[1] || 0)]), false).H; if (o.fix?.[i]) P = mul(P, o.fix[i]);
      const back = inv(mul(cam, P)), gain = o.gain?.[i] ?? 1;
      for (let y = 0, n = 0; y < H; y++) for (let u = 0; u < W; u++, n++) {
        let px0 = u + 0.5, py0 = y + 0.5; if (o.lens) { const a = px0 - W / 2, b = py0 - H / 2, f = 1 + o.lens * (a * a + b * b) / (hd * hd); px0 = W / 2 + a * f; py0 = H / 2 + b * f; }
        const z = back[6] * px0 + back[7] * py0 + back[8]; let a = (back[0] * px0 + back[1] * py0 + back[2]) / z - q.x - 0.5, b = (back[3] * px0 + back[4] * py0 + back[5]) / z - q.y - 0.5;
        if (o.curve) a -= o.curve * (i % 2 ? 1 : -1) * Math.sin((b / c.ph) * Math.PI);
        if (a < 0 || b < 0 || a >= c.pw - 1 || b >= c.ph - 1) continue;
        const i0 = a | 0, j0 = b | 0, fu = a - i0, fv = b - j0, m = j0 * c.pw + i0; light[n] += gain * (3 + 0.8 * ((img[m] * (1 - fu) + img[m + 1] * fu) * (1 - fv) + (img[m + c.pw] * (1 - fu) + img[m + c.pw + 1] * fu) * fv));
      }
    });
    const soft = blur(light, W, H, o.blur ?? 1), pic = new ImageData(W, H);
    for (let y = 0, n = 0; y < H; y++) for (let u = 0; u < W; u++, n++) { // uneven wall paint, darker corners, sensor noise
      const wall = 1 + 0.05 * Math.sin(u / 97 + Math.sin(y / 61)) * Math.sin(y / 83), v = soft[n] * wall * (1 - 0.35 * ((u - W / 2) ** 2 + (y - H / 2) ** 2) / (hd * hd)) + (rnd() + rnd() + rnd() - 1.5) * 2 * (o.noise ?? 4);
      pic.data[n * 4] = v * 1.02; pic.data[n * 4 + 1] = v; pic.data[n * 4 + 2] = v * 0.95; pic.data[n * 4 + 3] = 255;
    }
    cv.width = W; cv.height = H; x.putImageData(pic, 0, 0); return cv;
  };
  window.grayOf = cv => { const { width: w, height: h } = cv, d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, g = new Float32Array(w * h); for (let i = 0, k = 0; i < g.length; i++, k += 4) g[i] = d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11; return g; };
  window.warp = { map, mul, inv };
}
