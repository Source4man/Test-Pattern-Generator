{
  const $ = id => document.getElementById(id), D = window.PATTERN_DEFAULTS;
  const copy = o => JSON.parse(JSON.stringify(o));
  let S = { cfg: copy(D), id: null, v: 1, clean: '' };   // current pattern
  let loaded = false, docs = [], logos = [], store = null, undo = [], redo = [], lastKey = '', lastAt = 0;
  const imgs = {};
  const BUILT_IN = [['hl', 'House Lumina horizontal'], ['hl-mark', 'House Lumina mark only'], ['lcars', 'LCARS horizontal'], ['lcars-mark', 'LCARS mark only'], ['none', 'No logo']];

  // ---------- controls ----------
  const notCross = c => c.type !== 'cross', house = c => c.style === 'house', label = c => c.style !== 'off', test = c => c.type === 'color';
  const marks = c => !test(c) || !c.clean, spaced = c => !test(c) || (!c.clean && c.over), tests = (...a) => c => test(c) && a.includes(c.test);
  const pat = c => c.kind === 'pattern', tpl = c => c.kind === 'template', im = c => c.kind === 'image', ck = c => c.kind === 'check', blendPat = c => isMulti(c) && pat(c);
  const SIZES = [['1920x1080', '1080p HD'], ['1920x1200', 'WUXGA'], ['2560x1600', 'WQXGA'], ['3840x2160', '4K UHD'], ['4096x2160', '4K DCI'], ['3840x2400', '4K 16:10'], ['1280x800', 'WXGA'], ['1024x768', 'XGA']];
  const SECTIONS = [
    ['Surface', [
      { k: 'project', l: 'Project or exhibit', t: 'text', ph: 'Optional', dl: 1 }, { k: 'name', l: 'Surface', t: 'text', dl: 1 }, { k: 'pattern', l: 'Pattern name', t: 'text', dl: 1 }, { k: 'note', l: 'Note', t: 'text', ph: 'Throw, lens, location' },
      { k: 'size', l: 'Preset size', t: 'size' }, { k: 'wh', l: 'Width and height in pixels', t: 'wh', wide: 1 }]],
    ['Projectors and blend', [
      { k: 'cols', l: 'Projectors across', t: 'range', min: 1, max: 8, cap: 8 }, { k: 'rows', l: 'Projectors down', t: 'range', min: 1, max: 4, cap: 4 }, { note: 'bcalc' },
      { k: 'sizeBy', l: 'Set up by', t: 'sel', o: [['overlap', 'Overlap size'], ['canvas', 'Finished canvas size']], show: isMulti },
      { k: 'ovEach', l: 'Different overlap at each seam', t: 'check', show: c => isMulti(c) && c.sizeBy === 'overlap' && Math.max(c.cols, c.rows) > 2 },
      { k: 'ov', l: 'Overlap in pixels', t: 'nums', wide: 1, show: c => isMulti(c) && c.sizeBy === 'overlap' },
      { k: 'target', l: 'Finished canvas in pixels', t: 'nums', wide: 1, show: c => isMulti(c) && c.sizeBy === 'canvas' },
      { k: 'crop', l: 'Crop off the outside edges, in pixels', t: 'nums', wide: 1, show: isMulti },
      { k: 'vpj', l: 'Projector label', t: 'text', show: isMulti },
      { k: 'tint', l: 'Own line color per projector', t: 'check', show: blendPat }, { k: 'cP1', l: 'Odd projectors', t: 'color', show: blendPat }, { k: 'cP2', l: 'Even projectors', t: 'color', show: blendPat },
      { k: 'zones', l: 'Mark the overlaps', t: 'check', show: blendPat }, { k: 'tags', l: 'Projector names', t: 'check', show: blendPat },
      { k: 'own', l: 'Projector files show', t: 'sel', o: [['slice', 'Part of the canvas'], ['own', 'A pattern of its own']], show: blendPat },
      { k: 'ramp', l: 'Fade the overlaps', t: 'check', show: c => isMulti(c) && !ck(c) && (c.own === 'slice' || !pat(c)) },
      { k: 'gamma', l: 'Fade gamma', t: 'range', min: 1, max: 3, cap: 4, show: c => isMulti(c) && !ck(c) && (c.zipMask || (c.ramp && (c.own === 'slice' || !pat(c)))) },
      { k: 'zipInv', l: 'Inverted copies in the zip', t: 'check', show: blendPat }, { k: 'zipMask', l: 'Blend masks in the zip', t: 'check', show: c => isMulti(c) && !ck(c) }]],
    ['Template', [
      { k: 'safeOn', l: 'Safe area', t: 'check' }, { k: 'safeK', l: 'Safe margins %', t: 'range', min: 0, max: 300, cap: 600, show: c => c.safeOn },
      { k: 'safeM', l: 'Safe area, pixels in from each edge', t: 'nums', wide: 1, show: c => c.safeOn },
      { k: 'bestOn', l: 'Best-view band', t: 'check' }, { k: 'bestDir', l: 'Band direction', t: 'sel', o: [['across', 'Side to side'], ['down', 'Top to bottom']], show: c => c.bestOn }, { k: 'bestM', l: 'Best-view band, pixels in from each edge', t: 'nums', wide: 1, show: c => c.bestOn },
      { k: 'tTitle', l: 'Name and size', t: 'check' }, { k: 'tSize', l: 'Label size %', t: 'range', min: 20, max: 200, cap: 300, show: c => c.tTitle }, { k: 'tAlpha', l: 'Label background %', t: 'range', min: 0, max: 100, cap: 100, show: c => c.tTitle }, { k: 'tMarks', l: 'Center lines and circle', t: 'check' }, { k: 'tGrid', l: 'Grid', t: 'check' },
      { k: 'tOver', l: 'Shade the overlaps', t: 'check', show: isMulti }, { k: 'tRef', l: 'Show 4K files', t: 'check', show: c => c.w > 3840 || c.h > 2160 }, { k: 'tHd', l: 'Show 1080p files', t: 'check', show: c => c.w > 1920 || c.h > 1080 }, { frames: 1 },
      { k: 'cTitle', l: 'Title color', t: 'color' }, { k: 'cGround', l: 'Background', t: 'color' }], tpl],
    ['Walls, railings and other areas', [{ areas: 1 }], tpl],
    ['Image', [
      { imgbtn: 1 }, { note: 'icalc' },
      { k: 'imgFit', l: 'Placement', t: 'sel', o: [['fill', 'Fill the canvas'], ['fit', 'Show the whole image'], ['safe', 'Fit inside the safe area'], ['free', 'By hand']] },
      { k: 'imgScale', l: 'Size %', t: 'range', min: 5, max: 300, cap: 5000, low: 0.1 }, { k: 'imgPos', l: 'Position of the image, in pixels', t: 'nums', wide: 1 },
      { k: 'cFill', l: 'Empty area color', t: 'color' }, { k: 'guides', l: 'Show template on top (never exported)', t: 'check' }], im],
    ['Photo check', [
      { check: 1 }, { k: 'ckLevel', l: 'Marker brightness %', t: 'range', min: 20, max: 100, cap: 100 }, { photos: 1 },
      { k: 'ckInside', l: 'Only pull inward', t: 'check' }, { results: 1 }], ck],
    ['Pattern', [
      { k: 'type', l: 'Type', t: 'seg', wide: 1, o: [['grid', 'Grid'], ['squares', 'Squares'], ['cross', '45° hatch'], ['color', 'Color tests']] },
      { k: 'test', l: 'Test', t: 'sel', o: Object.entries(COLOR_TESTS), show: test },
      { k: 'level', l: 'Intensity %', t: 'range', min: 0, max: 100, cap: 100, show: tests('bars', 'ramps', 'steps', 'ansi', 'hue', 'field') },
      { k: 'steps', l: 'Number of steps', t: 'range', min: 2, max: 32, cap: 64, show: tests('steps') },
      { k: 'cField', l: 'Field color', t: 'color', show: tests('field') },
      { k: 'clean', l: 'Hide panel and marks', t: 'check', show: test },
      { k: 'cellMode', l: 'Set spacing by', t: 'sel', o: [['down', 'Squares down'], ['across', 'Squares across'], ['px', 'Pixels']], show: spaced },
      { k: 'cell', l: 'Spacing', t: 'range', min: 1, max: 400, cap: 4000, show: spaced }, { calc: 1 },
      { k: 'dirs', l: 'Direction', t: 'sel', o: [['both', 'Both ways'], ['right', 'Rising right /'], ['left', 'Falling right \\']], show: c => spaced(c) && (!notCross(c) || c.over) },
      { k: 'colors', l: 'Square colors', t: 'sel', o: [['full', 'Full mix'], ['pure', 'Pure RGB and CMY'], ['check', 'Checkerboard']], show: c => c.type === 'squares' },
      { k: 'over', l: 'Crosshatch on top', t: 'check', show: c => notCross(c) && marks(c) },
      { k: 'origin', l: 'Start from', t: 'sel', o: [['center', 'Center'], ['corner', 'Top left corner']], show: spaced },
      { k: 'lw', l: 'Line width (px)', t: 'range', min: 0, max: 20, cap: 100, show: marks },
      { k: 'major', l: 'Heavy line every', t: 'range', min: 0, max: 20, cap: 100, show: spaced },
      { k: 'wobble', l: 'Don\'t Press', t: 'check', show: c => c.type === 'grid' }], pat],
    ['Color', [
      { k: 'inv', l: 'Inverted', t: 'check' }, { k: 'cLine', l: 'Lines', t: 'color', sw: 1 },
      { k: 'cMajor', l: 'Heavy lines', t: 'color' }, { k: 'cBg', l: 'Background', t: 'color' }, { k: 'cText', l: 'Text', t: 'color' },
      { k: 'cCircle', l: 'Circles', t: 'color' }, { k: 'cBorder', l: 'Border', t: 'color' }, { k: 'cOver', l: 'Crosshatch on top', t: 'color', show: c => c.over && notCross(c) },
      { k: 'cA', l: 'Panel color 1', t: 'color', show: c => house(c) || c.corners }, { k: 'cB', l: 'Panel color 2', t: 'color', show: c => house(c) || c.corners }], pat],
    ['Labels and marks', [
      { k: 'style', l: 'Style', t: 'seg', wide: 1, o: [['house', 'House panel'], ['classic', 'Classic text'], ['off', 'Off']] },
      { k: 'info', l: 'Name and size text', t: 'check', show: label }, { k: 'showProject', l: 'Project name', t: 'check', show: c => c.info && label(c) }, { k: 'infoSize', l: 'Label size %', t: 'range', min: 20, max: 150, cap: 200, show: label },
      { k: 'textAlpha', l: 'Text background %', t: 'range', min: 0, max: 100, cap: 100, show: c => c.style === 'classic' },
      { k: 'infoAlpha', l: 'Panel background %', t: 'range', min: 0, max: 100, cap: 100, show: house },
      { k: 'frameAlpha', l: 'Panel frame %', t: 'range', min: 0, max: 100, cap: 100, show: house },
      { k: 'infoPos', l: 'Panel position', t: 'sel', o: [['below', 'Below center'], ['center', 'Center'], ['above', 'Above center']], show: house },
      { k: 'labels', l: 'Square and step labels', t: 'check', show: notCross }, { k: 'corners', l: 'Corner names', t: 'check' }, { k: 'center', l: 'Center lines', t: 'check' },
      { k: 'circles', l: 'Circles', t: 'check' }, { k: 'border', l: 'Border', t: 'check' }, 
      { k: 'bars', l: 'Color bars', t: 'check', show: label }, { k: 'barsSize', l: 'Color bar size %', t: 'range', min: 20, max: 200, cap: 200, show: c => c.bars && label(c) },
      { k: 'gray', l: 'Gray steps', t: 'check', show: label }, { k: 'graySize', l: 'Gray step size %', t: 'range', min: 20, max: 200, cap: 200, show: c => c.gray && label(c) }], pat],
    ['Logo', [
      { k: 'logo', l: 'Logo', t: 'logo' }, { k: 'logoSize', l: 'Logo size %', t: 'range', min: 20, max: 250, cap: 400 }, { btn: 1 }], c => (pat(c) && label(c)) || tpl(c)]
  ];
  const FIELDS = SECTIONS.flatMap(s => s[1]);
  const opt = o => o.map(([v, t]) => `<option value="${v}">${t}</option>`).join('');
  const drawn = SECTIONS.map(([t, fs], i) => `<details id="sec-${i}" ${/^(Color|Logo)$/.test(t) ? '' : 'open'}><summary>${t}</summary>${fs.map(f => {
    if (f.note) return `<p id="${f.note}" class="calc"></p>`;
    if (f.calc) return '<p id="calc"></p>';
    if (f.check) return '<ol><li>Put each projector\'s own marker file on that projector. Turn edge blending off and leave the geometry as it is.</li><li>Darken the room. Stand back so one photo shows everything, and tap a marker so the phone sets its exposure.</li><li>Choose the photo here, follow the directions, then shoot again. If one photo can\'t show it all, take several that share some markers and choose them together.</li></ol><div class="row" style="margin-bottom:12px"><button class="go" id="ckfiles">Download marker files</button></div>';
    if (f.photos) return '<div class="row" style="margin-bottom:12px"><button class="go" id="ckadd">Choose photos</button><button id="cksim">Try a simulated photo</button><button id="ckclear">Clear</button></div><div id="shots"></div><div class="f" id="row-ckTarget"><label for="f-ckTarget">Line up to</label><select id="f-ckTarget"></select></div><p class="calc" id="ckwall">Drag the four yellow targets in photo 1 to where the corners of the canvas should land.</p>';
    if (f.results) return '<div class="row" style="margin-bottom:12px"><button class="b" id="simagain">Apply and shoot again</button><button id="ckreport">Save directions</button></div><div id="ckout" aria-live="polite"></div>';
    if (f.frames) return `<div id="frames"><p class="calc">Drag an outline in the preview to move it.</p>${Object.entries(FILE_FRAMES).map(([k, f]) => `<div class="row" data-k="${k}">${['Add', 'Remove', 'Center'].map(t => `<button data-do="${t}">${t} ${f.n}</button>`).join('')}</div>`).join('')}</div>`;
    if (f.areas) return `<p class="calc">Add an area, then drag it in the preview. Drag its edges to resize it.</p><div class="row" id="addarea" style="margin-bottom:12px">${Object.entries(AREA_KINDS).map(([v, k]) => `<button data-v="${v}">+ ${k.l}</button>`).join('')}</div><div id="areas"></div>`;
    if (f.imgbtn) return '<div class="row" style="margin:4px 0 12px"><button class="go" id="pick">Choose an image</button></div>';
    if (f.btn) return '<div class="row" style="margin-bottom:12px"><button id="addlogo">Add a logo</button><button id="dellogo">Remove this logo</button></div>';
    const id = 'f-' + f.k;
    const inp = {
      text: () => `<input id="${id}" type="text" maxlength="80" placeholder="${f.ph || ''}"${f.dl ? ` list="dl-${f.k}" autocomplete="off"` : ''}>${f.dl ? `<datalist id="dl-${f.k}"></datalist>` : ''}`,
      size: () => `<select id="${id}">${opt([...SIZES.map(([v, t]) => [v, `${t}, ${v.replace('x', ' × ')}`]), ['', 'Custom']])}</select>`,
      wh: () => `<div class="xy"><input id="f-w" type="number" min="64" max="16384" aria-label="Width in pixels"><input id="f-h" type="number" min="64" max="16384" aria-label="Height in pixels"><button id="rot">Rotate</button></div>`,
      seg: () => `<div class="seg" id="${id}" role="group" aria-label="${f.l}">${f.o.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('')}</div>`,
      sel: () => `<select id="${id}">${opt(f.o)}</select>`, logo: () => `<select id="${id}"></select>`,
      range: () => `<div class="rg"><input id="${id}-r" type="range" min="${f.min}" max="${f.max}" aria-label="${f.l}"><input id="${id}" type="number" step="any" min="${f.min}" max="${f.cap}"></div>`,
      nums: () => `<div class="nums" id="${id}"></div>`,
      check: () => `<input id="${id}" type="checkbox">`,
      color: () => `<div><input id="${id}" type="color">${f.sw ? `<div class="sw">${[['#ff0025', 'Red'], ['#00ff00', 'Green'], ['#0000ff', 'Blue'], ['#ffffff', 'White'], ['#00ffff', 'Cyan'], ['#ff00ff', 'Magenta'], ['#ffff00', 'Yellow']].map(([v, t]) => `<button data-c="${v}" aria-label="${t} lines" title="${t}" style="background:${v}"></button>`).join('')}</div>` : ''}</div>`
    }[f.t]();
    return `<div class="f${f.wide ? ' w' : ''}" id="row-${f.k}">${['wh', 'seg', 'nums'].includes(f.t) ? `<span>${f.l}</span>` : `<label for="${id}">${f.l}</label>`}${inp}</div>`;
  }).join('')}</details>`);
  // Surface and projectors, then the settings of the picture: one under the other, or side by side when there is room.
  $('ctl').innerHTML = [drawn.slice(0, 2), drawn.slice(2)].map(a => `<div class="part">${a.join('')}</div>`).join('');

  // ---------- state ----------
  const sig = () => JSON.stringify(S.cfg);
  const dirty = () => sig() !== S.clean;
  const remember = key => {
    const now = Date.now();
    if (!key || key !== lastKey || now - lastAt > 900) { undo.push(copy(S)); if (undo.length > 100) undo.shift(); }
    redo = []; lastKey = key; lastAt = now;
  };
  const set = (patch, key) => { remember(key || Object.keys(patch).join()); 
    const was = isMulti(S.cfg), first = !was && ('cols' in patch || 'rows' in patch);
    Object.assign(S.cfg, patch);
    if (first) { S.cfg.ovx = [Math.round(S.cfg.pw * 0.2)]; S.cfg.ovy = [Math.round(S.cfg.ph * 0.2)]; S.cfg.sizeBy = 'overlap'; }
    if (patch.sizeBy === 'canvas') { S.cfg.tw = S.cfg.w; S.cfg.th = S.cfg.h; }
    if (('imgScale' in patch || 'imgX' in patch || 'imgY' in patch) && !patch.imgFit && (S.cfg.imgFit !== 'fill' || 'imgScale' in patch)) S.cfg.imgFit = 'free';
    derive(S.cfg); refresh();
  };
  const fix = c => { // accept only known fields of the right type
    const o = copy(D);
    for (const k in D) if (c && typeof c[k] === typeof D[k] && !(k[0] === 'c' && /[A-Z]/.test(k[1]) && !/^#[0-9a-f]{6}$/i.test(c[k]))) o[k] = c[k];
    for (const f of FIELDS) {
      if (f.t === 'text') o[f.k] = o[f.k].slice(0, 80);
      if (f.o && !f.o.some(p => p[0] === o[f.k])) o[f.k] = D[f.k];
      if (f.t === 'range') o[f.k] = Math.max(f.low ?? f.min, Math.min(f.cap, Number.isFinite(o[f.k]) ? o[f.k] : D[f.k]));
    }
    if (!Number.isFinite(c?.pw)) { o.pw = o.w; o.ph = o.h; } // saved before blends existed
    for (const k of ['pw', 'ph']) o[k] = clampPx(o[k]);
    for (const k of ['tw', 'th']) o[k] = Math.max(64, Math.min(99999, Math.round(o[k]) || 64));
    for (const k of ['cols', 'rows']) o[k] = Math.round(o[k]);
    for (const k of ['cropL', 'cropR', 'cropT', 'cropB']) o[k] = clampCrop(o, k, o[k]);
    for (const k of ['ovx', 'ovy']) { o[k] = (Array.isArray(o[k]) ? o[k] : []).slice(0, 7).map(n => Math.max(0, Math.round(n) || 0)); if (!o[k].length) o[k] = [...D[k]]; }
    if (!['pattern', 'template', 'image', 'check'].includes(o.kind)) o.kind = 'pattern';
    if (!/^(avg|wall|p\d{1,2})$/.test(o.ckTarget)) o.ckTarget = 'p1';
    const whole = (a, n) => Array.isArray(a) && a.length === n ? a.map(v => Math.max(0, Math.round(v) || 0)) : [];
    o.safe = whole(o.safe, 4); o.best = whole(o.best, 2); o.bestSide = whole(o.bestSide, 2);
    o.areas = (Array.isArray(o.areas) ? o.areas : []).filter(a => Object.hasOwn(AREA_KINDS, a?.k)).slice(0, 40).map(a => fixArea({ k: a.k, n: String(a.n ?? '').slice(0, 80), x: a.x, y: a.y, w: a.w, h: a.h }));
    if (!/^[\w-]{0,64}$/.test(o.img)) o.img = ''; o.imgName = o.imgName.slice(0, 120);
    for (const k of ['imgW', 'imgH']) o[k] = Math.max(0, Math.min(100000, Math.round(o[k]) || 0));
    for (const k of ['imgX', 'imgY']) o[k] = clampPos(o[k]);
    const near = n => clampPos(n * 2) / 2; // the outlines may sit half a pixel off center on an odd canvas
    for (const f of Object.values(FILE_FRAMES)) { for (const k of [f.kx, f.ky]) o[k] = near(o[k]); o[f.more] = (Array.isArray(o[f.more]) ? o[f.more] : []).filter(Array.isArray).slice(0, 63).map(a => [near(a[0]), near(a[1])]); }
    derive(o); o.cell = Math.max(1, o.cell); return o;
  };
  const clampPos = n => Math.max(-99999, Math.min(99999, Math.round(n) || 0));
  const fixArea = a => ({ ...a, x: clampPos(a.x), y: clampPos(a.y), w: Math.max(4, clampPos(a.w)), h: Math.max(4, clampPos(a.h)) });
  const clampCrop = (c, k, n) => Math.max(0, Math.min(Math.floor((/[LR]/.test(k) ? c.pw : c.ph) / 2) - 32, Math.round(n) || 0));
  const clampPx = n => Math.max(64, Math.min(16384, Math.round(n) || 64));

  const put = (el, v) => { if (el !== document.activeElement && el.value !== String(v)) el.value = v; };
  const sync = () => {
    const c = S.cfg;
    if (loaded && !inPlace()) S.v = topV(c) + 1; // the number the next save will get
    $('f-pattern').placeholder = autoName(c);
    SECTIONS.forEach((s, i) => $('sec-' + i).hidden = s[2] ? !s[2](c) : false);
    for (const b of $('kind').children) b.setAttribute('aria-pressed', b.dataset.v === c.kind);
    $('dli').hidden = !pat(c); $('dlg').hidden = !tpl(c); $('cv').classList.toggle('edit', !pat(c)); $('cv').classList.toggle('photo', ck(c));
    $('cv').tabIndex = pat(c) || ck(c) ? -1 : 0; $('cv').setAttribute('aria-label', pat(c) ? 'Test pattern preview' : ck(c) ? 'Marker pattern, or a photo with its markers outlined' : tpl(c) ? 'Content template. Drag areas, or nudge the selected one with the arrow keys.' : 'Placed image. Drag to move it, or nudge it with the arrow keys.');
    areaList(c); frameRow(c); imageInfo(c); checkPanel(c);
    for (const f of FIELDS) {
      if (!f.k) continue;
      const el = $('f-' + f.k); $('row-' + f.k).hidden = f.show ? !f.show(c) : false;
      if (f.t === 'check') el.checked = c[f.k];
      else if (f.t === 'seg') for (const b of el.children) b.setAttribute('aria-pressed', b.dataset.v === c[f.k]);
      else if (f.t === 'range') { put(el, c[f.k]); $('f-' + f.k + '-r').value = c[f.k]; }
      else if (f.t === 'size') el.value = SIZES.some(s => s[0] === `${c.pw}x${c.ph}`) ? `${c.pw}x${c.ph}` : '';
      else if (f.t === 'nums') nums(f.k, el, c);
      else if (f.t === 'wh') { put($('f-w'), c.pw); put($('f-h'), c.ph); $('row-wh').firstChild.textContent = isMulti(c) ? 'Each projector, width and height in pixels' : 'Width and height in pixels'; }
      else put(el, c[f.k]);
    }
    const s = Math.round(cellPx(c) * 100) / 100, [a, b] = fullSquares(c);
    $('calc').textContent = !spaced(c) ? (c.clean ? 'The test fills the whole image. Name, logo and marks are hidden.' : 'The test fills the whole image, with your name, logo and marks on top.') : c.type === 'cross' ? `Lines are ${s} px apart, measured square to the line.` : `Each square is ${s} px. ${a} across and ${b} down fit whole.`;
    blendInfo(c); views(c);
    $('dellogo').hidden = BUILT_IN.some(b => b[0] === c.logo);
    $('undo').disabled = !undo.length; $('redo').disabled = !redo.length;
    status(); mark();
  };
  // Groups of small number boxes: overlaps, finished size and crop. Rebuilt only when the set of boxes changes.
  const nums = (k, el, c) => {
    const L = blendLayout(c), many = c.ovEach && Math.max(c.cols, c.rows) > 2, setAt = (key, i, v) => { const a = many ? L[key].slice() : [0]; a[i] = v; return { [key]: a }; };
    const four = (key, all, names) => names.map((t, i) => [t, all[i], v => { const a = [...all]; a[i] = v; return key === 'safe' ? { safe: a, safeK: 100 } : { [key]: a }; }]); // typed margins become the new 100%
    const list = k === 'safeM' ? four('safe', safeMargins(c), ['Left', 'Right', 'Top', 'Bottom']) : k === 'bestM' ? (c.bestDir === 'down' ? four('bestSide', bestMargins(c), ['Left', 'Right']) : four('best', bestMargins(c), ['Top', 'Bottom']))
      : k === 'imgPos' ? (b => [['From left', b.x, v => ({ imgX: Math.round(v - (c.w - b.w) / 2) })], ['From top', b.y, v => ({ imgY: Math.round(v - (c.h - b.h) / 2) })]])(imageBox(c))
      : k === 'crop' ? [['Left', 'cropL'], ['Right', 'cropR'], ['Top', 'cropT'], ['Bottom', 'cropB']].map(([t, p]) => [t, c[p], v => ({ [p]: clampCrop(c, p, v) })])
      : k === 'target' ? [...(c.cols > 1 ? [['Width', c.tw, v => ({ tw: Math.max(64, v) })]] : []), ...(c.rows > 1 ? [['Height', c.th, v => ({ th: Math.max(64, v) })]] : [])]
      : [['ovx', c.cols, 'Side by side', ''], ['ovy', c.rows, 'Top to bottom', 'Row ']].flatMap(([key, n, all, pre]) => n < 2 ? [] : many ? L[key].map((o, i) => [`${pre}${i + 1} to ${i + 2}`, o, v => setAt(key, i, v)]) : [[all, L[key][0], v => setAt(key, 0, v)]]);
    const shape = list.map(l => l[0]).join();
    if (el.dataset.shape !== shape) {
      el.dataset.shape = shape;
      el.innerHTML = list.map(([t], i) => `<label>${t}<input id="f-${k}-${i}" type="number"${k === 'imgPos' ? '' : ' min="0"'} step="1"></label>`).join('');
    }
    list.forEach(([, v, fn], i) => { const b = $(`f-${k}-${i}`); put(b, v); b.oninput = () => { const n = Math.round(parseFloat(b.value)); if (n >= 0 || (k === 'imgPos' && Number.isFinite(n))) set(fn(n), `${k}${i}`); }; b.onblur = sync; });
  };
  const blendInfo = c => {
    if (!isMulti(c)) return $('bcalc').textContent = 'One projector. Add more to set up a blend.';
    // Colors alternate like a checkerboard, so neighbors always differ. That is odd and even, except in some stacked setups.
    const all = blendLayout(c).projs, odd = all.every(p => (p.col + p.row) % 2 !== p.n % 2);
    ['Odd', 'Even'].forEach((t, i) => { const ns = all.filter(p => (p.col + p.row) % 2 === i).map(p => p.n); $('row-cP' + (i + 1)).firstChild.textContent = odd ? `${t} projectors` : `Projectors ${ns.slice(0, 8).join(', ')}${ns.length > 8 ? '...' : ''}`; });
    const L = blendLayout(c), pc = (o, s) => `${Math.round(o / s * 1000) / 10}%`, uniq = a => [...new Set(a)];
    const say = [];
    if (L.ovx.length) say.push(`side overlap ${uniq(L.ovx).map(o => `${o} px (${pc(o, c.pw)})`).join(', ')}`);
    if (L.ovy.length) say.push(`top to bottom ${uniq(L.ovy).map(o => `${o} px (${pc(o, c.ph)})`).join(', ')}`);
    $('bcalc').textContent = `Canvas is ${c.w} × ${c.h}, ${say.join(', ')}.` + (L.off ? ` These projectors can't make the size you asked for. Overlaps run from 0 to just under one projector.` : '') + (tooBig(c) ? ' The canvas is too large for one PNG, but the projector files will work.' : '');
  };
  // Which picture is on screen: 0 is the whole canvas, 1 and up are projectors.
  let which = 0;
  const views = c => {
    const names = isMulti(c) ? ['Canvas', ...blendLayout(c).projs.map(p => p.label)] : ck(c) && shots.length ? ['Markers'] : [];
    if (ck(c)) names.push(...shots.map((_, i) => `Photo ${i + 1}`));
    if (which >= Math.max(1, names.length)) which = 0;
    $('which').hidden = !names.length; $('zip').hidden = !isMulti(c);
    if ($('which').dataset.n !== names.join('|')) { $('which').dataset.n = names.join('|'); $('which').replaceChildren(...names.map((t, i) => Object.assign(document.createElement('button'), { textContent: t, onclick: () => { which = i; views(S.cfg); paint(); } }))); }
    [...$('which').children].forEach((b, i) => b.setAttribute('aria-pressed', i === which));
  };
  const status = () => {
    if (!store) return;
    $('state').textContent = (inPlace() ? `${patternName(S.cfg)} v${S.v}, ` + (dirty() ? 'unsaved changes' : 'saved') : `Not saved yet. Save will add ${pathOf(S.cfg).join(' / ')} v${S.v}`) + (store.local ? '. Kept on this computer only.' : '');
  };
  const mark = () => { for (const b of $('saved').querySelectorAll('[data-id]')) b.setAttribute('aria-pressed', b.dataset.id === S.id); };

  // ---------- drawing ----------
  const logoFor = c => {
    if (c.logo === 'none') return null;
    let id = c.logo, src;
    const set = window.LCARS_LOGOS[id];
    if (set) { // these come in two colorings: pick the one for the background, after inverting
      const [r, g, b] = [1, 3, 5].map(i => parseInt((tpl(c) ? c.cGround : c.cBg).slice(i, i + 2), 16)), light = (r * 0.3 + g * 0.59 + b * 0.11 > 127) !== (c.inv && pat(c));
      const tone = light ? 'light' : 'dark'; id += tone; src = 'data:image/svg+xml,' + encodeURIComponent(set[tone]);
    } else src = id === 'hl' ? window.HL_LOGO : id === 'hl-mark' ? window.HL_MARK : logos.find(l => l.id === id)?.data;
    if (!src) return null;
    if (!imgs[id]) { const i = imgs[id] = new Image(); i.onload = paint; i.src = src; }
    return imgs[id].complete && imgs[id].naturalWidth ? imgs[id] : null;
  };
  const MAXSIDE = 16384, MAXAREA = 2.6e8, tooBig = c => c.w > MAXSIDE || c.h > MAXSIDE || c.w * c.h > MAXAREA;
  const render = (cv, c, n = 0, preview = false) => {
    const shot = n && shotAt(c); if (shot) return drawShot(cv, c, shot);
    if (n && isMulti(c)) return drawProjector(cv, c, n - 1, logoFor(c), S.v);
    const k = preview && tooBig(c) ? Math.min(MAXSIDE / 2 / Math.max(c.w, c.h), Math.sqrt(4e7 / (c.w * c.h))) : 1;
    const w = Math.round(c.w * k), h = Math.round(c.h * k);
    if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h;
    drawPattern(cv.getContext('2d'), c, logoFor(c), S.v, null, k);
  };
  // The full-size pattern is drawn off screen, then shrunk smoothly so thin lines stay even in the preview.
  // Full screen and Actual pixels show the real pixels.
  const big = document.createElement('canvas');
  let bare = false; try { bare = localStorage.getItem('hide-preview') === '1'; } catch { }
  // The sizes set with the bars: the preview's share of the window height, and the width of the settings. 0 is standard.
  const size = { y: 0, x: 0 }; try { const o = JSON.parse(localStorage.getItem('sizes')); for (const k of ['y', 'x']) if (o?.[k] > 0) size[k] = +o[k]; } catch { }
  const wide = () => innerWidth > 900;
  // The tallest the preview may be, leaving the buttons and a strip of the saves in sight.
  const room = () => Math.max(80, $('left').clientHeight - ($('stage').offsetHeight - $('view').offsetHeight) - 12 - 110);
  const show = () => {
    const split = $('ctl').parentElement.style; size.x ? split.setProperty('--set', size.x + 'px') : split.removeProperty('--set');
    $('ctl').classList.toggle('two', wide() && $('ctl').clientWidth >= 700);
    if (bare) return;
    const c = { w: big.width, h: big.height }, cv = $('cv'), real = $('view').classList.contains('real'), exact = real || document.fullscreenElement === cv;
    const vw = $('view').clientWidth, vh = wide() ? Math.min(innerHeight * (size.y || 0.48), room()) : innerHeight * 0.36, k = Math.min(vw / c.w, vh / c.h);
    $('stage').style.setProperty('--ph', vh + 'px');
    const cw = real ? c.w / devicePixelRatio : c.w * k, ch = real ? c.h / devicePixelRatio : c.h * k;
    const pw = exact ? c.w : Math.max(1, Math.round(cw * devicePixelRatio)), ph = exact ? c.h : Math.max(1, Math.round(ch * devicePixelRatio));
    if (cv.width !== pw) cv.width = pw; if (cv.height !== ph) cv.height = ph;
    cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
    const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.imageSmoothingEnabled = !exact; x.imageSmoothingQuality = 'high'; x.drawImage(big, 0, 0, pw, ph);
    const a = tpl(S.cfg) && document.fullscreenElement !== cv && S.cfg.areas[sel]; if (!a) return;
    const f = frame(), q = pw / f.w, r = devicePixelRatio, [l, t, w, h] = [(a.x - f.x) * q, (a.y - f.y) * q, a.w * q, a.h * q]; // the selected area's handles
    x.strokeStyle = '#ec5bb0'; x.lineWidth = 2 * r; x.strokeRect(l, t, w, h); x.fillStyle = '#ec5bb0';
    for (const i of [0, 0.5, 1]) for (const j of [0, 0.5, 1]) if (i !== 0.5 || j !== 0.5) x.fillRect(l + w * i - 4 * r, t + h * j - 4 * r, 8 * r, 8 * r);
  };
  addEventListener('resize', show); document.addEventListener('fullscreenchange', show);
  for (const [id, k] of [['gripY', 'y'], ['gripX', 'x']]) {
    const g = $(id), now = () => k === 'y' ? $('view').offsetHeight : $('ctl').offsetWidth;
    const put = (px, keep) => {
      if (k === 'x') size.x = Math.round(Math.max(320, Math.min($('ctl').parentElement.clientWidth - 32 - 440, px)));
      else { // no taller than the picture gets at this width
        const full = $('view').classList.contains('real') ? Infinity : $('view').clientWidth * big.height / big.width; size.y = Math.max(80, Math.min(room(), full, px)) / innerHeight;
      }
      show(); if (keep) keepSizes();
    };
    const keepSizes = () => { try { localStorage.setItem('sizes', JSON.stringify(size)); } catch { } };
    let from = null;
    g.onpointerdown = e => { if (e.button) return; e.preventDefault(); g.setPointerCapture(e.pointerId); from = { at: k === 'y' ? e.clientY : e.clientX, px: now(), moved: false }; g.classList.add('on'); };
    g.onpointermove = e => { if (!from) return; const d = k === 'y' ? e.clientY - from.at : from.at - e.clientX; if (d || from.moved) { from.moved = true; put(from.px + d); } };
    g.onpointerup = g.onpointercancel = () => { if (from?.moved) keepSizes(); from = null; g.classList.remove('on'); };
    g.ondblclick = () => { size[k] = 0; show(); keepSizes(); };
    g.onkeydown = e => {
      const step = { ArrowDown: ['y', 1], ArrowUp: ['y', -1], ArrowLeft: ['x', 1], ArrowRight: ['x', -1] }[e.key];
      if (e.key === 'Enter') { e.preventDefault(); g.ondblclick(); } else if (step?.[0] === k) { e.preventDefault(); put(now() + step[1] * 30, true); }
    };
  }
  let raf = 0;
  const paint = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (bare) return; render(big, S.cfg, which, true); if (im(S.cfg) && S.cfg.guides) guidesOn(big); show(); }); };

  // ---------- content templates and placed images ----------
  // The part of the canvas on screen, in canvas pixels.
  const frame = () => { const c = S.cfg, p = which ? blendLayout(c).projs[which - 1] : null; return p ? { x: p.x, y: p.y, w: c.pw, h: c.ph } : { x: 0, y: 0, w: c.w, h: c.h }; };
  // Template markings alone: over the preview, or as a see-through PNG.
  const guidesOn = (cv, fresh) => {
    const c = S.cfg, f = frame(); if (fresh) { cv.width = f.w; cv.height = f.h; }
    const x = cv.getContext('2d'), k = cv.width / f.w; x.setTransform(k, 0, 0, k, -f.x * k, -f.y * k);
    x.save(); x.beginPath(); x.rect(0, 0, c.w, c.h); x.clip(); drawTemplate(x, c, null, S.v, true); x.restore(); x.setTransform(1, 0, 0, 1, 0, 0);
  };
  const SHARED = ['safeOn', 'safe', 'safeK', 'bestOn', 'best', 'bestDir', 'bestSide', 'areas', 'tGrid', 'tMarks', 'tTitle', 'tOver', 'tRef', 'refX', 'refY', 'tHd', 'hdX', 'hdY', 'refMore', 'hdMore', 'tSize', 'tAlpha', 'cTitle', 'cGround'], names = {};
  const plain = c => SHARED.every(k => JSON.stringify(c[k]) === JSON.stringify(D[k]));
  $('kind').onclick = e => {
    const kind = e.target.dataset.v, c = S.cfg; if (!kind || kind === c.kind) return;
    names[c.kind] = { p: c.project, n: c.name, pattern: c.pattern, S: inPlace() ? { id: S.id, v: S.v, clean: S.clean } : null };
    const back = names[kind]?.p === c.project && names[kind].n === c.name ? names[kind] : null, patch = { kind, pattern: back?.pattern || '' };
    if (plain(c)) { // use the template already saved for this surface
      const t = docs.map(d => ({ d, c: fix(d.cfg) })).filter(t => tpl(t.c) && t.c.project.trim() === c.project.trim() && t.c.name.trim() === c.name.trim() && t.c.w === c.w && t.c.h === c.h).sort((a, b) => b.d.updated - a.d.updated)[0];
      if (t) for (const k of SHARED) patch[k] = copy(t.c[k]);
    }
    set(patch, 'kind');
    if (back?.S && docs.some(d => d.id === back.S.id)) { Object.assign(S, back.S); refresh(); } // back on the save it came from
  };


  // ---------- photo check ----------
  // Photos and results stay in memory. The setup itself saves like any other pattern.
  let shots = [], wall = null, sim = null, result = null, resultKey = '', wallDrag = -1;
  const shotAt = c => ck(c) ? shots[which - 1 - (isMulti(c) ? c.cols * c.rows : 0)] : undefined;
  const measure = c => {
    const key = JSON.stringify([c.pw, c.ph, c.w, c.h, c.cols, c.rows, blendLayout(c), c.ckTarget, c.ckInside, wall, shots.map(s => s.id)]);
    if (key !== resultKey) { resultKey = key; result = shots.length ? measurePhotos(c, shots, wall) : null; }
    return result;
  };
  const showShot = i => { which = 1 + (isMulti(S.cfg) ? S.cfg.cols * S.cfg.rows : 0) + i; refresh(); };
  const addShot = (cv, name) => { shots.push({ id: newId(), name, cv, w: cv.width, h: cv.height, marks: findMarkers(grayOf(cv), cv.width, cv.height) }); };
  const pause = () => new Promise(r => setTimeout(r, 30));
  let reading = false;
  const addPhotos = async files => {
    if (reading) return; reading = true;
    try {
      const old = shots; shots = []; // a new set of photos is a new check, never mixed with what was on the wall before
      for (const f of files) {
        toast(`Reading ${f.name}`); await pause();
        let i; try { i = await decode(f); } catch { toast(`Could not open ${f.name}. Use a JPEG or PNG.${/hei[cf]$/i.test(f.name) ? ' On an iPhone, set Camera > Formats to Most Compatible.' : ''}`); continue; }
        const k = Math.min(1, 4400 / Math.max(i.naturalWidth, i.naturalHeight)), cv = document.createElement('canvas'); cv.width = Math.round(i.naturalWidth * k); cv.height = Math.round(i.naturalHeight * k);
        const x = cv.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, cv.width, cv.height); URL.revokeObjectURL(i.src); addShot(cv, f.name);
      }
      if (!shots.length) shots = old; else { sim = null; wall = null; const n = shots.reduce((s, p) => s + p.marks.length, 0); toast(n ? `Found ${n} markers.` : 'No markers found. Get closer, hold steady, and make sure the marker files are on the wall.'); showShot(0); }
    } finally { reading = false; }
  };
  // A made-up photo of this blend with random errors, to try the steps without a projector.
  const simulate = async again => {
    if (reading) return; reading = true; const c = S.cfg, n = c.cols * c.rows, R = a => (Math.random() * 2 - 1) * a, U = Math.min(c.pw, c.ph) * 0.006;
    try {
      toast('Making a simulated photo'); await pause(); const key = JSON.stringify(blendLayout(c)) + c.pw + 'x' + c.ph;
      if (again && sim?.key === key) { const r = measure(c); for (const p of r?.per || []) if (p.fix) sim.fix[p.q.n - 1] = sim.fix[p.q.n - 1] ? warp.mul(sim.fix[p.q.n - 1], p.fix) : p.fix; }
      else sim = { key, fix: Array(n).fill(null), off: Array.from({ length: n }, () => { const s = [R(U), R(U)]; return [0, 0, 0, 0].map(() => [s[0] + R(U), s[1] + R(U)]); }), tilt: [0, 0, 0, 0].map(() => [R(0.03), R(0.03)]) };
      const wide = c.w >= c.h; addAfter(simulatePhoto(c, { ...sim, w: wide ? 3600 : 2700, h: wide ? 2700 : 3600 }), again);
    } finally { reading = false; }
  };
  const addAfter = (cv, again) => { shots = []; if (!again) wall = null; addShot(cv, 'Simulated photo'); showShot(0); toast(again ? 'Applied the directions and took another simulated photo.' : 'This is a simulated photo with random errors. Follow the directions, or press Apply and shoot again.'); };
  const drawShot = (cv, c, s) => {
    cv.width = s.w; cv.height = s.h; const x = cv.getContext('2d'), res = measure(c), i = shots.indexOf(s), u = Math.max(s.w, s.h) / 1000, tag = markerLayout(c).tag, L = blendLayout(c); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(s.cv, 0, 0);
    x.lineJoin = 'round'; for (const m of s.marks) { x.strokeStyle = m.tag === tag && L.projs[m.proj] ? L.projs[m.proj].color : '#888'; x.lineWidth = 1.6 * u; x.beginPath(); m.corners.forEach((p, k) => k ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.stroke(); }
    if (!res?.ready || i) return;
    const spot = p => res.onPhoto(warp.map(res.T, p)), line = (a, b, n = 12) => { for (let k = 0; k <= n; k++) { const p = spot([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); k ? x.lineTo(...p) : x.moveTo(...p); } };
    x.strokeStyle = '#fff'; x.lineWidth = 1.5 * u; x.setLineDash([8 * u, 6 * u]); x.beginPath(); for (const [a, b] of [[[0, 0], [c.w, 0]], [[c.w, 0], [c.w, c.h]], [[c.w, c.h], [0, c.h]], [[0, c.h], [0, 0]]]) line(a, b); x.stroke(); x.setLineDash([]);
    // Arrows from where a marker is to where it should be, drawn longer than life.
    const M = markerLayout(c), arrows = res.per.filter(r => r.G).flatMap(r => r.A.map((p, k) => [res.onPhoto(r.B[k]), spot(p)])), most = Math.max(0.01, ...arrows.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]))), k = Math.max(1, Math.min(20, Math.round(45 * u / most)));
    if (most * k > 3 * u) for (const [w, col] of [[5, '#000'], [2.4, '#ec5bb0']]) { x.strokeStyle = col; x.lineWidth = w * u; x.beginPath(); for (const [a, b] of arrows) { const d = [(b[0] - a[0]) * k, (b[1] - a[1]) * k], n = Math.hypot(...d); if (n < 3 * u) continue; const e = [a[0] + d[0], a[1] + d[1]], t = Math.atan2(d[1], d[0]), h = Math.min(9 * u, n * 0.5); x.moveTo(...a); x.lineTo(...e); for (const s2 of [2.6, -2.6]) { x.moveTo(...e); x.lineTo(e[0] + Math.cos(t + s2) * h, e[1] + Math.sin(t + s2) * h); } } x.stroke(); }
    x.font = `600 ${20 * u}px Antonio, "Arial Narrow", Arial, sans-serif`; x.textAlign = 'left'; x.textBaseline = 'middle'; const t = most * k > 3 * u ? `Arrows show where the light has to move, ${k} times longer than real` : 'Lined up'; x.fillStyle = '#000c'; x.fillRect(0, 0, x.measureText(t).width + 24 * u, 32 * u); x.fillStyle = '#fff'; x.fillText(t, 12 * u, 17 * u);
    if (c.ckTarget === 'wall' && wall) wall.forEach((p, n) => { x.strokeStyle = '#000'; x.lineWidth = 6 * u; for (const q of [0, 1]) { x.beginPath(); x.arc(...p, 11 * u, 0, 7); x.moveTo(p[0] - 18 * u, p[1]); x.lineTo(p[0] + 18 * u, p[1]); x.moveTo(p[0], p[1] - 18 * u); x.lineTo(p[0], p[1] + 18 * u); x.stroke(); x.strokeStyle = '#ffd23f'; x.lineWidth = 2.5 * u; } x.fillStyle = '#ffd23f'; x.textAlign = n % 3 ? 'right' : 'left'; x.fillText(['Top left', 'Top right', 'Bottom right', 'Bottom left'][n], p[0] + (n % 3 ? -20 : 20) * u, p[1] + (n < 2 ? -18 : 20) * u); });
  };
  const checkPanel = c => {
    if (!ck(c)) return; const L = blendLayout(c), multi = isMulti(c), names = [...(multi ? [...L.projs.map(p => ['p' + p.n, `${p.label || 'Projector ' + p.n} stays put`]), ['avg', 'Share the difference']] : []), ['wall', 'Four points on the wall']];
    if (!names.some(n => n[0] === c.ckTarget)) c.ckTarget = names[0][0];
    const T = $('f-ckTarget'); if (T.dataset.n !== JSON.stringify(names)) { T.dataset.n = JSON.stringify(names); T.innerHTML = ''; T.append(...names.map(([v, t]) => new Option(t, v))); } T.value = c.ckTarget;
    let res = measure(c); if (c.ckTarget === 'wall' && !wall && res?.ready) { wall = res.corners.map(p => res.onPhoto(p)); res = measure(c); }
    $('ckwall').hidden = c.ckTarget !== 'wall' || !shots.length; $('simagain').hidden = !sim || !res?.ready; $('ckreport').hidden = !res?.ready; $('ckclear').hidden = !shots.length;
    const line = (t, cls) => Object.assign(document.createElement('p'), { textContent: t, className: cls || '' });
    $('shots').replaceChildren(...shots.map((s, i) => { const tag = markerLayout(c).tag, per = L.projs.map(p => [p.label || 'Projector', s.marks.filter(m => m.tag === tag && m.proj === p.n - 1).length]).filter(p => p[1]); return line(`${i + 1}. ${s.name}: ${per.length ? per.map(p => `${p[0]} ${p[1]} markers`).join(', ') : 'no markers from this setup'}`, 'calc'); }));
    const out = []; for (const t of res?.notes || []) out.push(line(t, 'warn'));
    if (res?.ready && !res.flat) out.push(line('The wall does not look flat, so treat the corner moves as a start. Go by the numbers along each overlap.', 'warn'));
    if (res?.ready && res.shrunk < 1) out.push(line(`Pulling inward makes the whole picture ${((1 - res.shrunk) * 100).toFixed(1)}% smaller.`, 'calc'));
    for (const d of res ? photoDirections(c, res) : []) { const box = document.createElement('div'); box.className = 'dir' + (d.ok ? ' ok' : ''); const h = document.createElement('h3'); h.textContent = d.title; box.append(h, ...d.lines.map(t => line(t))); out.push(box); }
    $('ckout').replaceChildren(...out);
  };
  $('ckfiles').onclick = () => isMulti(S.cfg) ? $('zip').click() : $('dl').click();
  $('ckadd').onclick = () => $('ckfile').click(); $('ckfile').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) addPhotos(f); };
  $('cksim').onclick = () => simulate(false); $('simagain').onclick = () => simulate(true);
  $('ckclear').onclick = () => { shots = []; sim = null; wall = null; which = 0; refresh(); };
  $('f-ckTarget').onchange = e => { set({ ckTarget: e.target.value }); if (shots.length) showShot(0); };
  $('ckreport').onclick = () => { const c = S.cfg, res = measure(c); if (!res?.ready) return; give(`${fileName(c.project, c.name)}_directions.txt`, new Blob([[pathOf(c).slice(0, 2).join(' / '), `Lined up to: ${$('f-ckTarget').selectedOptions[0].text}`, ...(sim ? ['SIMULATED PHOTO, not a real wall'] : []), '', ...res.notes, ...photoDirections(c, res).flatMap(d => [d.title, ...d.lines.map(l => '  ' + l), ''])].join('\r\n')], { type: 'text/plain' })); };
  const photoPoint = e => { const s = shotAt(S.cfg), r = $('cv').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * s.w, (e.clientY - r.top) / r.height * s.h, s.w / r.width]; };
  const nearWall = e => { const s = shotAt(S.cfg); if (!wall || S.cfg.ckTarget !== 'wall' || s !== shots[0]) return -1; const [x, y, k] = photoPoint(e), d = wall.map(p => Math.hypot(p[0] - x, p[1] - y)), n = d.indexOf(Math.min(...d)); return d[n] < 30 * k ? n : -1; };

  let sel = -1;
  const setArea = (i, patch, tag) => set({ areas: S.cfg.areas.map((a, n) => n === i ? fixArea({ ...a, ...patch }) : a) }, `area${i}${tag}`);
  $('addarea').onclick = e => {
    const k = e.target.dataset.v, { w, h, areas } = S.cfg; if (!k) return;
    if (areas.length >= 40) return toast('That is the most areas one template can hold.');
    const n = areas.filter(a => a.k === k).length, box = {
      wall: n ? [w / 2, 0, w / 2, h] : [0, 0, w / 2, h], back: [0, h * 0.8, w, h * 0.2], hidden: [0, 0, w, h * 0.12], blocked: [w * 0.48, 0, w * 0.04, h] }[k];
    sel = areas.length; set({ areas: [...areas, fixArea({ k, n: k === 'wall' ? `${S.cfg.name} ${n + 1}` : '', x: box[0], y: box[1], w: box[2], h: box[3] })] }, 'addarea' + sel);
  };
  const areaList = c => {
    if (sel >= c.areas.length) sel = -1;
    const box = $('areas'), shape = c.areas.map(a => a.k).join();
    if (box.dataset.shape !== shape) {
      box.dataset.shape = shape;
      box.replaceChildren(...c.areas.map((a, i) => {
        const row = document.createElement('div'); row.className = 'area'; row.style.setProperty('--k', AREA_KINDS[a.k].col);
        row.innerHTML = `<div class="xy"><select aria-label="Kind of area">${opt(Object.entries(AREA_KINDS).map(([v, k]) => [v, k.l]))}</select><input type="text" maxlength="80" placeholder="Name" aria-label="Name of the area"><button>Remove</button></div><div class="nums">${['Left', 'Top', 'Width', 'Height'].map(t => `<label>${t}<input type="number" step="1"></label>`).join('')}</div>`;
        const [kind] = row.getElementsByTagName('select'), [name, ...ns] = row.getElementsByTagName('input');
        row.onfocusin = () => { if (sel !== i) { sel = i; areaList(S.cfg); show(); } };
        kind.onchange = () => setArea(i, { k: kind.value }, 'k'); name.oninput = () => setArea(i, { n: name.value }, 'n');
        ns.forEach((b, j) => { b.oninput = () => { const v = parseFloat(b.value); if (Number.isFinite(v)) setArea(i, { ['xywh'[j]]: v }, j); }; b.onblur = sync; });
        row.querySelector('button').onclick = () => { sel = -1; set({ areas: S.cfg.areas.filter((_, n) => n !== i) }, 'removearea' + Date.now()); };
        return row;
      }));
    }
    c.areas.forEach((a, i) => { const row = box.children[i], f = row.querySelectorAll('select,input'); row.classList.toggle('on', i === sel); [a.k, a.n, a.x, a.y, a.w, a.h].forEach((v, j) => put(f[j], v)); });
  };

  // The 4K and 1080p outlines. held: the id of the one the arrow keys move.
  let held = null;
  const kin = (c, k) => fileFrames(c).filter(f => f.k === k);
  const setGroup = (k, l, tag) => { const f = FILE_FRAMES[k]; set({ [f.kx]: l[0][0], [f.ky]: l[0][1], [f.more]: l.slice(1) }, tag); };
  const offset = (c, f, x, y) => [[x, c.w - f.w], [y, c.h - f.h]].map(([v, room]) => Math.round((Math.max(0, Math.min(room, v)) - room / 2) * 2) / 2); // kept on the canvas
  const placed = (c, k) => kin(c, k).map(f => offset(c, f, f.x, f.y));
  const tidy = (c, k) => { const f = FILE_FRAMES[k], l = framesTidy(c, k, 1 + c[f.more].length), t = kin({ ...c, [f.kx]: l[0][0], [f.ky]: l[0][1], [f.more]: l.slice(1) }, k); return kin(c, k).every((a, i) => a.x === t[i].x && a.y === t[i].y); };
  const frameRow = c => {
    $('frames').hidden = !fileFrames(c).length;
    for (const row of $('frames').querySelectorAll('.row')) {
      const k = row.dataset.k, n = kin(c, k).length; row.hidden = !n; if (!n) continue;
      const [add, remove, center] = row.children; add.disabled = n >= framesMax(c, k); remove.hidden = n < 2; center.disabled = tidy(c, k);
    }
  };
  const moveFrame = (f, x, y, tag) => { const c = S.cfg, l = placed(c, f.k); l[f.i] = offset(c, f, x, y); setGroup(f.k, l, tag); };
  $('frames').onclick = e => {
    const k = e.target.parentElement.dataset.k, what = e.target.dataset.do, c = S.cfg; if (!what) return;
    const fs = kin(c, k), l = placed(c, k), n = l.length, was = tidy(c, k), tag = 'frames' + Date.now();
    if (what === 'Center') return setGroup(k, framesTidy(c, k, n), tag);
    if (what === 'Remove') { const i = Math.max(-1, fs.findIndex(f => f.id === held)); held = null; l.splice(i, 1); return setGroup(k, was ? framesTidy(c, k, n - 1) : l, tag); }
    held = k + n; if (was) return setGroup(k, framesTidy(c, k, n + 1), tag);
    // Some were moved by hand, so those stay. The new one goes next to them, wherever it covers the least of the others.
    const { w, h } = fs[0], X = c.w - w, Y = c.h - h, at = [...fs.flatMap(f => [[f.x + w, f.y], [f.x - w, f.y], [f.x, f.y + h], [f.x, f.y - h]]), [0, 0], [X, 0], [0, Y], [X, Y], [X / 2, Y / 2], [X / 2, 0], [X / 2, Y], [0, Y / 2], [X, Y / 2]].map(([x, y]) => [Math.max(0, Math.min(X, x)), Math.max(0, Math.min(Y, y))]);
    const over = ([x, y]) => fs.reduce((t, f) => t + Math.max(0, w - Math.abs(f.x - x)) * Math.max(0, h - Math.abs(f.y - y)), 0);
    setGroup(k, [...l, offset(c, fs[0], ...at.reduce((a, b) => over(b) < over(a) ? b : a))], tag);
  };

  // Images. The original stays in memory while the page is open. Saving stores it with the page.
  let assets = null; const pics = {}, loading = {};
  window.pictureFor = id => { if (id && !pics[id] && !loading[id]) fetchPicture(id); return pics[id]?.image || null; };
  const decode = async blob => { const i = new Image(); i.src = URL.createObjectURL(blob); await i.decode(); return i; };
  // The stored original, or null. The installable version keeps its images in window.localImage.
  const getPicture = async id => {
    if (!id || pics[id]) return pics[id] || null; if (id.startsWith('local-')) return null;
    try { let file; if (window.localImage) file = await window.localImage(id); else { const r = await fetch('/_blob/' + id); if (r.ok) file = await r.blob(); } return file ? pics[id] = { image: await decode(file), file } : null; } catch { return null; }
  };
  const fetchPicture = async id => { loading[id] = true; await getPicture(id) ? refresh() : imageInfo(S.cfg); };
  const noPicture = () => { const no = im(S.cfg) && !window.pictureFor(S.cfg.img); if (no) toast(S.cfg.imgName ? `Choose ${S.cfg.imgName} again first.` : 'Choose an image first.'); return no; };
  // Gives back a sentence when the image could not be stored, or nothing.
  const storePicture = async () => {
    const id = S.cfg.img, p = pics[id]; if (!p || !id.startsWith('local-')) return '';
    if (!assets) return 'The placement is saved, but not the image. Keep the file.';
    if (p.file.size > 32 * 1024 * 1024) return 'The placement is saved, but the image is over 32 MB. Keep the file and choose it again next time.';
    try { toast('Storing the image'); const r = await assets.upload(p.file); pics[r.id] = p; S.cfg.img = r.id; return ''; }
    catch (e) { return e?.code === 'quota_or_state' ? 'The placement is saved, but image storage is full. Keep the file.' : 'The placement is saved, but not the image. Keep the file.'; }
  };
  const placeFile = async file => {
    let image; try { image = await decode(file); } catch { return toast('Could not open that image. Use a PNG, JPEG, WebP or SVG.'); }
    const c = S.cfg, w = image.naturalWidth || 1920, h = image.naturalHeight || 1080, id = 'local-' + newId(); pics[id] = { image, file };
    const patch = { kind: 'image', img: id, imgName: file.name.slice(0, 120), imgW: w, imgH: h };
    const swap = im(c) && c.imgW && Math.abs(c.imgW / c.imgH / (w / h) - 1) < 0.005; // the same shape keeps its place
    if (swap) patch.imgScale = c.imgScale * c.imgW / w; else Object.assign(patch, { imgFit: 'fill', imgX: 0, imgY: 0 });
    if (swap) patch.imgFit = c.imgFit; if (!im(c)) $('kind').querySelector('[data-v=image]').click();
    set(patch, 'image' + id); toast(swap ? 'Swapped the image and kept its place.' : 'Drag the image to place it. Scroll over it to resize it.');
  };
  $('pick').onclick = () => $('imgfile').click();
  $('imgfile').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (f) placeFile(f); };
  const takeFiles = async files => { const photos = files.filter(f => f.type.startsWith('image/') || /\.hei[cf]$/i.test(f.name)); if (ck(S.cfg) && photos.length) { const rest = files.filter(f => !photos.includes(f)); if (rest.length) await importFiles(rest); return addPhotos(photos); } const pic = files.find(f => f.type.startsWith('image/')), rest = files.filter(f => !f.type.startsWith('image/')); if (rest.length) await importFiles(rest); if (pic) placeFile(pic); };
  const imageInfo = c => {
    if (!im(c)) return;
    $('pick').textContent = c.imgW ? 'Choose another image' : 'Choose an image';
    if (!c.imgW) return $('icalc').textContent = 'Choose a PNG or JPEG, or drop one on the page. It gets cropped to this canvas and each projector.';
    const b = imageBox(c), sides = [['left', b.x], ['right', c.w - b.x - b.w], ['top', b.y], ['bottom', c.h - b.y - b.h]], say = f => sides.map(([t, v]) => [t, f(v)]).filter(s => s[1] > 0).map(([t, v]) => `${v} px ${t}`).join(', ');
    const cut = say(v => -v), gap = say(v => v), k = Math.round(c.imgScale * 10) / 10;
    $('icalc').textContent = (pics[c.img] ? '' : `${c.imgName || 'The image'} is not loaded. Choose it again and it goes back to the same place. `) + `${c.imgW} × ${c.imgH} image shown at ${k}%, ${b.w} × ${b.h} px.` + (cut ? ` Cropped: ${cut}.` : '') + (gap ? ` Empty: ${gap}.` : ' Covers the whole canvas.')
      + (c.imgScale > 100.5 ? ` It is enlarged, so it will look softer than a file made at ${b.w} × ${b.h}.` : '');
  };

  // Dragging in the preview. Edges snap to the canvas, its center and other areas.
  const at = e => { const r = $('cv').getBoundingClientRect(), f = frame(); return { x: f.x + (e.clientX - r.left) / r.width * f.w, y: f.y + (e.clientY - r.top) / r.height * f.h, px: f.w / r.width }; };
  const snap = (edges, lines, near) => { let best = 0, gap = near; for (const e of edges) for (const l of lines) if (Math.abs(l - e) < gap) { gap = Math.abs(l - e); best = l - e; } return best; };
  const grab = (a, p) => { // which edges of an area the pointer is on, or its inside
    const n = 9 * p.px, i = p.x > a.x - n && p.x < a.x + a.w + n && p.y > a.y - n && p.y < a.y + a.h + n; if (!i) return null;
    const side = (v, s, len) => len > n * 3 || v < s || v > s + len ? (Math.abs(v - s) < n ? -1 : Math.abs(v - s - len) < n ? 1 : 0) : 0;
    return [side(p.x, a.x, a.w), side(p.y, a.y, a.h)];
  };
  const pickArea = p => {
    const as = S.cfg.areas, on = sel >= 0 && as[sel] && grab(as[sel], p); if (on) return [sel, on];
    let hit = null; as.forEach((a, i) => { const g = grab(a, p); if (g && (!hit || a.w * a.h <= as[hit[0]].w * as[hit[0]].h)) hit = [i, g]; }); return hit; // the smallest one wins
  };
  // What a press on a template would take hold of. A frame's outline beats an area's inside. Its inside gives way to
  // anything but a wall section, which would otherwise cover it.
  const pickAny = p => {
    const c = S.cfg, area = pickArea(p), edge = g => g[0] || g[1]; let f = null;
    for (const b of fileFrames(c)) { const g = grab(b, p); if (g && (!f || (!edge(f.g) && !!edge(g)) || (!!edge(f.g) === !!edge(g) && b.w * b.h < f.b.w * f.b.h))) f = { b, g }; }
    return f && (!area || (!edge(area[1]) && (edge(f.g) || c.areas[area[0]].k === 'wall'))) ? { frame: f.b } : area && { area };
  };
  const CURSOR = { '0,0': 'move', '1,0': 'ew-resize', '-1,0': 'ew-resize', '0,1': 'ns-resize', '0,-1': 'ns-resize', '1,1': 'nwse-resize', '-1,-1': 'nwse-resize', '1,-1': 'nesw-resize', '-1,1': 'nesw-resize' };
  const cvs = $('cv'); let drag = null, dragN = 0;
  cvs.onpointerdown = e => {
    if (pat(S.cfg) || e.button || document.fullscreenElement === cvs) return;
    if (ck(S.cfg)) { if (shotAt(S.cfg) && (wallDrag = nearWall(e)) >= 0) { cvs.setPointerCapture(e.pointerId); e.preventDefault(); } return; }
    const p = at(e), c = S.cfg;
    if (im(c)) { if (!c.imgW) return $('imgfile').click(); drag = { p, x: c.imgX, y: c.imgY }; }
    else { const any = pickAny(p), hit = any?.area; held = any?.frame?.id || null; if (held) { sel = -1; areaList(c); show(); drag = { p, f: any.frame }; } else { sel = hit ? hit[0] : -1; areaList(c); show(); if (!hit) return; drag = { p, a: { ...c.areas[sel] }, g: hit[1] }; $('areas').children[sel].scrollIntoView({ block: 'nearest' }); } }
    drag.id = ++dragN; cvs.setPointerCapture(e.pointerId); cvs.focus({ preventScroll: true }); e.preventDefault();
  };
  cvs.onpointermove = e => {
    const c = S.cfg; if (pat(c)) return cvs.style.cursor = '';
    if (ck(c)) { const s = shotAt(c); if (!s) return cvs.style.cursor = ''; if (wallDrag < 0) return cvs.style.cursor = nearWall(e) >= 0 ? 'grab' : ''; const [x, y] = photoPoint(e); wall = wall.map((p, i) => i === wallDrag ? [Math.max(0, Math.min(s.w, x)), Math.max(0, Math.min(s.h, y))] : p); checkPanel(c); return paint(); }
    const p = at(e); if (!drag) { const h = tpl(c) && pickAny(p); return cvs.style.cursor = tpl(c) ? (h?.frame ? 'move' : h ? CURSOR[h.area[1].join()] : 'default') : ''; }
    lastAt = Date.now(); // one drag is one undo step
    const dx = p.x - drag.p.x, dy = p.y - drag.p.y, near = 8 * p.px;
    if (im(c)) {
      const b = imageBox({ ...c, imgX: drag.x + dx, imgY: drag.y + dy });
      return set({ imgX: Math.round(drag.x + dx + snap([b.x, b.x + b.w / 2, b.x + b.w], [0, c.w / 2, c.w], near)), imgY: Math.round(drag.y + dy + snap([b.y, b.y + b.h / 2, b.y + b.h], [0, c.h / 2, c.h], near)) }, 'drag' + drag.id);
    }
    if (drag.f) {
      const f = drag.f, x = f.x + dx, y = f.y + dy, o = [...c.areas, ...fileFrames(c).filter(b => b.id !== f.id)];
      return moveFrame(f, x + snap([x, x + f.w / 2, x + f.w], [0, c.w / 2, c.w, ...o.flatMap(b => [b.x, b.x + b.w])], near), y + snap([y, y + f.h / 2, y + f.h], [0, c.h / 2, c.h, ...o.flatMap(b => [b.y, b.y + b.h])], near), 'drag' + drag.id);
    }
    const { a, g } = drag, rest = c.areas.filter((_, i) => i !== sel), X = [0, c.w / 2, c.w, ...rest.flatMap(o => [o.x, o.x + o.w])], Y = [0, c.h / 2, c.h, ...rest.flatMap(o => [o.y, o.y + o.h])];
    const axis = (s, len, d, side, lines) => {
      if (!g[0] && !g[1]) { const v = s + d; return [v + snap([v, v + len], lines, near), len]; }
      if (!side) return [s, len];
      let v = (side < 0 ? s : s + len) + d; v = Math.round(v + snap([v], lines, near));
      return side < 0 ? [Math.min(v, s + len - 4), Math.max(4, s + len - v)] : [s, Math.max(4, v - s)];
    };
    const [x, w] = axis(a.x, a.w, dx, g[0], X), [y, h] = axis(a.y, a.h, dy, g[1], Y); setArea(sel, { x, y, w, h }, 'drag' + drag.id);
  };
  cvs.onpointerup = cvs.onpointercancel = () => { drag = null; wallDrag = -1; };
  cvs.addEventListener('wheel', e => {
    const c = S.cfg; if (!im(c) || !c.imgW || $('view').classList.contains('real')) return; e.preventDefault();
    const p = at(e), s = Math.max(1, Math.min(5000, Math.round(c.imgScale * Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0012) * 1000) / 1000)), k = s / c.imgScale, ox = p.x - c.w / 2, oy = p.y - c.h / 2;
    set({ imgScale: s, imgX: Math.round(ox - (ox - c.imgX) * k), imgY: Math.round(oy - (oy - c.imgY) * k) }, 'wheel');
  }, { passive: false });
  cvs.onkeydown = e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], c = S.cfg, n = e.shiftKey ? 10 : 1; if (!d || pat(c) || ck(c)) return;
    if (im(c)) set({ imgX: c.imgX + d[0] * n, imgY: c.imgY + d[1] * n }, 'nudge'); else if (c.areas[sel]) setArea(sel, { x: c.areas[sel].x + d[0] * n, y: c.areas[sel].y + d[1] * n }, 'nudge'); else { const f = fileFrames(c).find(f => f.id === held); if (!f) return; moveFrame(f, f.x + d[0] * n, f.y + d[1] * n, 'nudge'); }
    e.preventDefault();
  };

  const refresh = () => { sync(); paint(); hot?.snapshot?.(() => ({ S, undo: undo.slice(-20) })); };

  // ---------- events ----------
  for (const f of FIELDS) {
    if (!f.k) continue;
    const el = $('f-' + f.k), k = f.k;
    if (f.t === 'text') el.oninput = () => set({ [k]: el.value });
    if (f.t === 'sel') el.onchange = () => {
      if (k !== 'cellMode') return set({ [k]: el.value });
      const s = cellPx(S.cfg), v = el.value; // keep the same spacing when the unit changes
      set({ cellMode: v, cell: Math.round((v === 'px' ? s : (v === 'across' ? S.cfg.w : S.cfg.h) / s) * 1000) / 1000 });
    };
    if (f.t === 'logo') el.onchange = () => set({ logo: el.value });
    if (f.t === 'check') el.onchange = () => set({ [k]: el.checked });
    if (f.t === 'color') { el.oninput = () => set({ [k]: el.value }); }
    if (f.t === 'seg') el.onclick = e => { const v = e.target.dataset.v; if (v && v !== S.cfg[k]) set({ [k]: v }); };
    if (f.t === 'range') {
      const go = v => { v = parseFloat(v); if (isFinite(v)) set({ [k]: Math.max(f.low ?? f.min, Math.min(f.cap, ['lw', 'major', 'steps', 'cols', 'rows'].includes(k) ? Math.round(v) : v)) }); };
      el.oninput = () => go(el.value); el.onblur = sync; $('f-' + k + '-r').oninput = e => go(e.target.value);
    }
    if (f.t === 'size') el.onchange = () => { if (el.value) { const [pw, ph] = el.value.split('x').map(Number); set({ pw, ph }); } else $('f-w').focus(); };
  }
  for (const k of ['w', 'h']) $('f-' + k).onchange = e => { e.target.blur(); set({ ['p' + k]: clampPx(e.target.value) }); };
  $('rot').onclick = () => set({ pw: S.cfg.ph, ph: S.cfg.pw });
  document.querySelector('.sw').onclick = e => { const v = e.target.dataset.c; if (v) set({ cLine: v, ...(isMulti(S.cfg) ? { tint: false } : {}) }); };
  const step = (from, to) => { if (!from.length) return; to.push(copy(S)); S = from.pop(); lastKey = ''; refresh(); };
  $('undo').onclick = () => step(undo, redo); $('redo').onclick = () => step(redo, undo);
  addEventListener('keydown', e => {
    if (!(e.metaKey || e.ctrlKey) || document.getElementById('guide')?.open) return;
    const k = e.key.toLowerCase();
    if (k === 's') { e.preventDefault(); $('save').click(); }
    if (k === 'z' && !/^(text|number)$/.test(e.target.type)) { e.preventDefault(); $(e.shiftKey ? 'redo' : 'undo').click(); }
  });
  const dress = () => { $('stage').classList.toggle('bare', bare); $('hidep').textContent = bare ? 'Show preview' : 'Hide preview'; $('full').hidden = $('real').hidden = bare; };
  $('hidep').onclick = () => { bare = !bare; try { localStorage.setItem('hide-preview', bare ? '1' : '0'); } catch { } dress(); paint(); }; dress();
  $('real').onclick = () => { $('real').setAttribute('aria-pressed', $('view').classList.toggle('real')); show(); };
  $('full').onclick = () => { const r = $('cv').requestFullscreen?.(); r ? r.catch(() => toast('Full screen is blocked here. Download the PNG instead.')) : toast('This browser has no full screen here. Download the PNG instead.'); };

  let tt; const toast = (msg, label, fn) => {
    clearTimeout(tt); $('toast').textContent = msg;
    if (label) { const b = document.createElement('button'); b.textContent = label; b.onclick = () => { $('toast').textContent = ''; fn(); }; $('toast').append(b); }
    tt = setTimeout(() => $('toast').textContent = '', label ? 9000 : 4500);
  };

  // ---------- export ----------
  const download = async (inv, only) => {
    if (!saver) return toast('Downloads are not available in this view.');
    if (noPicture()) return;
    if (ck(S.cfg) && !which && isMulti(S.cfg)) return toast('Each projector needs its own marker file. Use Download all, or pick a projector above.');
    if (!which && tooBig(S.cfg)) return toast('This canvas is too large for one PNG. Pick a projector, or use Download all.');
    const c = { ...S.cfg, inv }, cv = document.createElement('canvas');
    await document.fonts.ready;
    if (!logoFor(c)) for (let n = 0; n < 20 && !logoFor(c) && c.logo !== 'none'; n++) await new Promise(r => setTimeout(r, 50));
    if (only) guidesOn(cv, true); else render(cv, c, which);
    const pic = shotAt(c), one = which && !pic, blob = await new Promise(r => cv.toBlob(r, 'image/png')); cv.width = cv.height = 1;
    if (!blob) return toast('This browser cannot make an image that large. Try a smaller size.');
    await give(`${fileName(c.project, c.name, patternName(c))}${pic ? '_Result' : one ? '_' + fileName(blendLayout(c).projs[which - 1].label) : ''}${only ? '_GUIDES' : inv && pat(c) ? '_INV' : ''}_${pic ? pic.w : one ? c.pw : c.w}x${pic ? pic.h : one ? c.ph : c.h}_v${S.v}.png`, blob);
  };
  // Everything for a blend in one zip: canvas, each projector, config, and the extras that are switched on.
  $('zip').onclick = async () => {
    if (!saver) return toast('Downloads are not available in this view.');
    if (noPicture()) return;
    const base = S.cfg, L = blendLayout(base), v = S.v, name = fileName(base.project, base.name, patternName(base)), files = [], cv = document.createElement('canvas');
    $('zip').disabled = true;
    try {
      await document.fonts.ready;
      const add = async (file, draw) => {
        toast(`Making ${file}`); await new Promise(r => setTimeout(r)); draw();
        const b = await new Promise(r => cv.toBlob(r, 'image/png')); if (!b) throw new Error('size'); files.push([file, b]);
      };
      const c0 = copy(base);
      for (const inv of base.zipInv && pat(base) ? [c0.inv, !c0.inv] : [c0.inv]) {
        const c = { ...c0, inv }, tag = inv && pat(c) ? '_INV' : '';
        for (let n = 0; n < 20 && !logoFor(c) && c.logo !== 'none'; n++) await new Promise(r => setTimeout(r, 50));
        if (!tooBig(c) && !ck(c)) await add(`${name}_Canvas${tag}_${c.w}x${c.h}_v${v}.png`, () => render(cv, c));
        for (const p of L.projs) await add(`${name}_${fileName(p.label)}${tag}_${c.pw}x${c.ph}_v${v}.png`, () => render(cv, c, p.n));
      }
      if (c0.zipMask && !ck(c0)) for (const p of L.projs) await add(`${name}_${fileName(p.label)}_MASK_${c0.pw}x${c0.ph}_v${v}.png`, () => drawMask(cv, c0, p.n - 1));
      files.push([`${name}_v${v}_config.json`, await configBlob([{ v, updated: Date.now(), cfg: c0 }])]);
      const zip = await makeZip(files); toast(`Ready: ${files.length} files`); await give(`${name}_v${v}.zip`, zip);
    } catch { toast('Could not make the files. Try a smaller size.'); }
    cv.width = cv.height = 1; $('zip').disabled = !saver;
  };
  const fileName = (...a) => a.map(t => t.replace(/[\\/:*?"<>|\x00-\x1f]+/g, '-').trim()).filter(Boolean).join('_') || 'Pattern';
  const give = async (filename, data) => {
    if (!saver) return toast('Downloads are not available in this view.');
    try { await saver.save({ filename, data }); }
    catch (e) { if (e?.code !== 'declined') toast(e?.code === 'rate_limited' ? 'A download is already waiting for your answer.' : 'The download did not go through. Try again.'); }
  };
  let saver = null;
  $('dl').onclick = () => download(S.cfg.inv); $('dli').onclick = () => download(!S.cfg.inv); $('dlg').onclick = () => download(S.cfg.inv, true);

  // ---------- saving ----------
  const localStore = () => {
    const read = k => { try { return JSON.parse(localStorage.getItem('patterns-' + k)) || {}; } catch { return {}; } };
    return {
      local: true,
      watch: (k, cb) => { const go = () => cb(Object.entries(read(k)).map(([id, d]) => ({ id, ...d }))); (this_[k] = go)(); },
      set: async (k, id, d) => { const a = read(k); a[id] = d; localStorage.setItem('patterns-' + k, JSON.stringify(a)); this_[k]?.(); },
      del: async (k, id) => { const a = read(k); delete a[id]; localStorage.setItem('patterns-' + k, JSON.stringify(a)); this_[k]?.(); }
    };
  };
  const this_ = {};
  const dbStore = db => ({
    local: db.local,
    watch: (k, cb) => db.collection(k).onSnapshot(s => cb(s.docs.map(d => ({ id: d.id, ...d.data() })), s.metadata.fromCache), () => { $('state').textContent = 'Lost the connection to saved patterns. Reload to reconnect.'; }),
    set: (k, id, d) => db.collection(k).doc(id).set(d), del: (k, id) => db.collection(k).doc(id).delete()
  });
  const newId = () => 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const body = d => ({ name: d.name, v: d.v, cfg: d.cfg, updated: d.updated });

  // Saves live in folders: project / surface / pattern, each with versions. The folder names are part of cfg.
  const NOPROJ = 'No project';
  const pathOf = c => [c.project.trim() || NOPROJ, c.name.trim() || 'Untitled', patternName(c)];
  const key = c => JSON.stringify(pathOf(c));
  const topV = c => Math.max(0, ...docs.filter(d => key(fix(d.cfg)) === key(c)).map(d => +d.v || 1));
  // True when the open save still sits at the path shown in the form, so Save may replace it.
  const inPlace = () => { if (!S.id) return false; if (!loaded) return true; const d = docs.find(d => d.id === S.id); if (!d) return false; const c = fix(d.cfg); return c.kind === S.cfg.kind && key(c) === key(S.cfg); };
  const keep = (id, d) => { const i = docs.findIndex(o => o.id === id); i < 0 ? docs.push({ id, ...d }) : docs[i] = { id, ...d }; };
  const failed = e => toast(e?.code === 'quota_exceeded' ? 'Storage is full. Delete some saved patterns first.' : 'Could not save. Check the connection and try again.');

  let busy = false;
  const work = async fn => { if (!store || busy) return; busy = true; try { return await fn(); } catch (e) { failed(e); } finally { busy = false; list(); refresh(); } };
  const write = (id, v) => work(async () => {
    const lost = im(S.cfg) && await storePicture();
    const cfg = copy(S.cfg), d = { name: cfg.name || 'Untitled', v, cfg, updated: Date.now() };
    await store.set('patterns', id, d); keep(id, d);
    S.id = id; S.v = v; S.clean = JSON.stringify(cfg); toast(`Saved ${pathOf(cfg).join(' / ')} v${v}` + (lost ? `. ${lost}` : ''));
  });
  $('save').onclick = () => inPlace() ? write(S.id, S.v) : write(newId(), topV(S.cfg) + 1);
  $('savev').onclick = () => write(newId(), topV(S.cfg) + 1);
  const load = (cfg, id, v, msg) => {
    const lost = dirty() && (S.id || undo.length); remember(); S = { cfg: fix(cfg), id, v, clean: '' }; S.clean = sig();
    document.activeElement?.blur?.(); refresh(); list(); if (lost) toast(msg + ' Your last edits were not saved.', 'Bring them back', () => $('undo').click());
  };
  $('new').onclick = () => load({ project: S.cfg.project }, null, 1, 'Started a new pattern.');

  // ---------- config files ----------
  const APP = 'test-pattern-generator';
  const dataUrl = blob => new Promise((r, j) => { const q = new FileReader(); q.onload = () => r(q.result); q.onerror = j; q.readAsDataURL(blob); });
  const configBlob = async items => {
    const images = [], ids = new Set(items.map(d => fix(d.cfg)).filter(im).map(c => c.img).filter(Boolean)); let room = (window.localImage ? 300 : 24) * 1024 * 1024, out_ = 0;
    for (const id of ids) { const p = await getPicture(id); if (p && p.file.size <= room) { room -= p.file.size; images.push({ id, data: await dataUrl(p.file) }); } else out_++; }
    if (out_) toast(`${out_} placed image${out_ > 1 ? 's are' : ' is'} not in this file, only the placement. Keep the original${out_ > 1 ? 's' : ''}.`);
    const used = new Set(items.map(d => d.cfg.logo));
    const out = { app: APP, format: 1, version: window.APP_VERSION, patterns: items.map(d => ({ v: d.v, updated: d.updated, cfg: d.cfg })), logos: logos.filter(l => used.has(l.id)).map(l => ({ id: l.id, name: l.name, data: l.data })), images };
    return new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' });
  };
  const exportCfg = async (items, name) => give(name + '.json', await configBlob(items));
  // Stores an image that came inside a config file and gives back its id here.
  const takePicture = async ({ id, data }) => {
    const m = /^data:(image\/(?:png|jpeg|webp|gif|avif|svg\+xml));base64,/.exec(typeof data === 'string' ? data.slice(0, 60) : ''); if (!m || typeof id !== 'string') return null;
    if (await getPicture(id)) return id;
    const s = atob(data.slice(m[0].length)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    const file = new Blob([a], { type: m[1] }), p = { image: await decode(file), file }; let mine = 'local-' + newId();
    if (assets) try { mine = (await assets.upload(file)).id; } catch { }
    pics[mine] = p; return mine;
  };
  $('cfgdl').onclick = () => exportCfg([{ v: S.v, updated: Date.now(), cfg: S.cfg }], `${fileName(S.cfg.project, S.cfg.name, patternName(S.cfg))}_v${S.v}_config`);
  $('all').onclick = () => docs.length ? exportCfg(docs, 'All test patterns_config') : toast('Nothing is saved yet.');
  const importFiles = files => work(async () => {
    const added = []; let same = 0, bad = 0;
    for (const f of files) {
      let o; try { o = JSON.parse(await f.text()); } catch { bad++; continue; }
      const ps = (o?.app === APP && Array.isArray(o.patterns) ? o.patterns : o?.type && o?.w ? [{ v: 1, cfg: o }] : []).filter(p => p?.cfg && typeof p.cfg === 'object');
      if (!ps.length) { bad++; continue; }
      const map = {}; // logo ids in the file -> logo ids here
      for (const l of Array.isArray(o.logos) ? o.logos : []) {
        if (typeof l?.data !== 'string' || !/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(l.data) || l.data.length > 240000) continue;
        let mine = logos.find(m => m.data === l.data);
        if (!mine) { mine = { id: newId(), name: String(l.name || 'Logo').slice(0, 60), data: l.data }; await store.set('logos', mine.id, { name: mine.name, data: mine.data }); if (!logos.some(m => m.id === mine.id)) logos.push(mine); }
        map[l.id] = mine.id;
      }
      const mapped = {}; // the same for placed images
      for (const g of Array.isArray(o.images) ? o.images : []) try { const mine = await takePicture(g); if (mine) mapped[g.id] = mine; } catch { }
      const before = {}; // was this pattern already here when the upload began?
      for (const p of ps.sort((a, b) => (+a.v || 1) - (+b.v || 1))) {
        const cfg = fix(p.cfg); if (Object.hasOwn(map, cfg.logo)) cfg.logo = map[cfg.logo]; if (Object.hasOwn(mapped, cfg.img)) cfg.img = mapped[cfg.img];
        const k = key(cfg); before[k] ??= topV(cfg) > 0;
        // A file with one pattern always makes a new save. A bigger file skips what is already here.
        if (ps.length > 1 && docs.some(d => JSON.stringify(fix(d.cfg)) === JSON.stringify(cfg) && !added.some(a => a.id === d.id))) { same++; continue; }
        const want = Math.max(1, Math.floor(+p.v) || 1), v = before[k] || want <= topV(cfg) ? topV(cfg) + 1 : want;
        const d = { name: cfg.name || 'Untitled', v, cfg, updated: Date.now() }, id = newId();
        await store.set('patterns', id, d); keep(id, d); added.push({ id, ...d });
      }
    }
    logoList();
    if (!added.length) return toast(same ? 'Everything in that file is already saved here.' : 'That is not a config file from this page.');
    const last = added.at(-1); load(last.cfg, last.id, last.v, '');
    toast((added.length === 1 ? `Added ${pathOf(last.cfg).join(' / ')} v${last.v}.` : `Added ${added.length} saves.`) + (same ? ` Skipped ${same} already here.` : '') + (bad ? ` ${bad} file${bad > 1 ? 's' : ''} could not be read.` : ''), 'Undo', () => removeAll(added));
  });
  $('up').onclick = () => $('cfgfile').click();
  $('cfgfile').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (f.length) takeFiles(f); };
  const hasFiles = e => [...(e.dataTransfer?.types || [])].includes('Files');
  // Browsers repeat dragover while a file is over the page and don't always say when it leaves, so hide the prompt once they stop.
  let dropT; const endDrop = () => { clearTimeout(dropT); document.body.classList.remove('drop'); };
  addEventListener('dragover', e => { if (hasFiles(e)) { e.preventDefault(); document.body.classList.add('drop'); clearTimeout(dropT); dropT = setTimeout(endDrop, 700); } });
  addEventListener('dragleave', e => { if (!e.relatedTarget) endDrop(); });
  for (const t of ['dragend', 'pointerdown', 'keydown']) addEventListener(t, endDrop);
  addEventListener('drop', e => { if (!hasFiles(e)) return; e.preventDefault(); endDrop(); takeFiles([...e.dataTransfer.files]); });

  // ---------- library ----------
  const removeAll = ds => work(async () => {
    opened = '';
    for (const d of ds) { await store.del('patterns', d.id); docs = docs.filter(o => o.id !== d.id); if (S.id === d.id) S.id = null; }
    toast(ds.length === 1 ? `Deleted ${pathOf(fix(ds[0].cfg)).join(' / ')} v${ds[0].v}.` : `Deleted ${ds.length} saves.`, 'Undo', () => work(async () => { for (const d of ds) { await store.set('patterns', d.id, body(d)); keep(d.id, body(d)); } }));
  });
  // patch holds any of project, name, pattern.
  const moveAll = (ds, patch) => work(async () => {
    const ids = new Set(ds.map(d => d.id)), others = new Set(docs.filter(d => !ids.has(d.id)).map(d => key(fix(d.cfg))));
    const next = ds.map(d => { const cfg = { ...fix(d.cfg), ...patch }; if (cfg.pattern.trim() === autoName(cfg)) cfg.pattern = ''; return { d, cfg }; });
    if (next.some(n => others.has(key(n.cfg)))) { toast('A pattern with that name is already there. Pick another name.'); return false; }
    for (const { d, cfg } of next) {
      const nd = { ...body(d), name: cfg.name || 'Untitled', cfg }; await store.set('patterns', d.id, nd); keep(d.id, nd);
      if (S.id === d.id) { const clean = !dirty(); for (const k of ['project', 'name', 'pattern']) S.cfg[k] = cfg[k]; S.clean = clean ? sig() : JSON.stringify(cfg); }
    }
    toast('Moved.'); return true;
  });

  let shut = new Set(), opened = '', editing = false;
  try { shut = new Set(JSON.parse(localStorage.getItem('shut-folders')) || []); } catch { }
  const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const nat = (a, b) => (a === NOPROJ) - (b === NOPROJ) || a.localeCompare(b, undefined, { numeric: true });
  const group = (ds, i) => { const m = new Map(); for (const d of ds) { const k = pathOf(fix(d.cfg))[i]; m.set(k, [...(m.get(k) || []), d]); } return [...m].sort((a, b) => nat(a[0], b[0])); };
  const LABELS = { project: 'Project or exhibit', name: 'Surface', pattern: 'Pattern name' };
  // The row of actions behind each More button. fields: which folder names can be edited here.
  const actions = (id, ds, fields, file, extra) => {
    const box = el('div', { className: 'acts', hidden: opened !== id });
    const btn = (t, fn) => el('button', { textContent: t, onclick: fn });
    const c = fix(ds[0].cfg);
    const edit = () => {
      editing = true;
      const ins = fields.map(k => { const i = el('input', { type: 'text', maxLength: 80, value: k === 'pattern' ? patternName(c) : c[k] }); return [k, i]; });
      const done = () => { editing = false; list(); };
      const go = async () => {
        const patch = Object.fromEntries(ins.map(([k, i]) => [k, i.value.trim()]));
        if ('name' in patch && !patch.name) return toast('Give the surface a name.');
        if (await moveAll(ds, patch)) { opened = ''; done(); }
      };
      box.replaceChildren(...ins.map(([k, i]) => { i.onkeydown = e => { if (e.key === 'Enter') go(); if (e.key === 'Escape') done(); }; return el('label', {}, LABELS[k], i); }), btn('Apply', go), btn('Cancel', done));
      ins.at(-1)[1].focus();
    };
    const del = btn(ds.length === 1 ? 'Delete' : `Delete all ${ds.length}`, () => {
      if (ds.length > 1 && !del.classList.contains('sure')) { del.classList.add('sure'); del.textContent = `Really delete ${ds.length} saves?`; return; }
      removeAll(ds);
    });
    box.append(...extra.map(([t, fn]) => btn(t, fn)), btn(fields.length > 1 ? 'Move or rename' : 'Rename', edit), btn('Download config', () => exportCfg(ds, fileName(...file) + '_config')), del);
    const more = el('button', { textContent: 'More', onclick: e => { e.preventDefault(); opened = opened === id ? '' : id; editing = false; list(); } });
    more.setAttribute('aria-expanded', opened === id); more.setAttribute('aria-label', `More for ${file.at(-1)}`);
    return [more, box];
  };
  const folder = (cls, id, title, sub, more, ...kids) => {
    const d = el('details', { className: cls, open: !shut.has(id) }, el('summary', {}, el('span', { textContent: title }), el('small', { textContent: sub }), more), ...kids);
    d.ontoggle = () => { d.open ? shut.delete(id) : shut.add(id); try { localStorage.setItem('shut-folders', JSON.stringify([...shut])); } catch { } };
    return d;
  };
  const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
  const list = () => {
    for (const [k, i] of [['project', 0], ['name', 1], ['pattern', 2]]) $('dl-' + k).replaceChildren(...group(docs, i).map(g => g[0]).filter(n => n !== NOPROJ).map(n => new Option(n, n)));
    if (editing) return;
    $('empty').hidden = !!docs.length;
    $('saved').replaceChildren(...group(docs, 0).map(([proj, pd]) => {
      const pid = JSON.stringify([proj]), surfaces = group(pd, 1), pname = proj === NOPROJ ? '' : proj;
      const [pm, pa] = actions(pid, pd, ['project'], [proj], [['Add surface', () => load({ project: pname, name: `Projector ${surfaces.length + 1}` }, null, 1, 'Started a new surface.')]]);
      return folder('p', pid, proj, many(surfaces.length, 'surface'), pm, pa, ...surfaces.map(([surf, sd]) => {
        const sid = JSON.stringify([proj, surf]), pats = group(sd, 2), newest = [...sd].sort((a, b) => b.updated - a.updated)[0];
        const [sm, sa] = actions(sid, sd, ['project', 'name'], [pname, surf], [['Add pattern', () => { load({ ...newest.cfg, pattern: '', kind: 'pattern' }, null, 1, `Started from ${surf}.`); $('f-pattern').focus(); }]]);
        return folder('s', sid, surf, many(pats.length, 'pattern'), sm, sa, ...pats.map(([pat, vd]) => {
          vd.sort((a, b) => b.v - a.v);
          const top = vd[0], c = fix(top.cfg), cur = vd.find(d => d.id === S.id) || top;
          const show = d => load(d.cfg, d.id, +d.v || 1, `Opened ${pat} v${d.v}.`);
          const extra = [['Duplicate', () => load({ ...cur.cfg, pattern: `${pat} copy` }, null, 1, `Copied ${pat}.`)]];
          if (vd.length > 1) extra.push([`Delete v${cur.v}`, () => removeAll([cur])]);
          const [m, a] = actions(JSON.stringify([proj, surf, pat]), vd, ['project', 'name', 'pattern'], [pname, surf, pat], extra);
          const when = new Date(top.updated).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
          return el('div', { className: 'pat' },
            el('button', { className: 'open', onclick: () => show(top) }, pat, el('small', { textContent: `${isMulti(c) ? `${c.cols * c.rows} projectors, ` : ''}${c.w} × ${c.h}, ${when}` })),
            el('div', { className: 'vs' }, ...vd.map(d => { const b = el('button', { textContent: 'v' + d.v, onclick: () => show(d) }); b.dataset.id = d.id; b.setAttribute('aria-label', `Open ${pat} v${d.v}`); return b; })), m, a);
        }));
      }));
    })); mark();
  };

  // ---------- logos ----------
  const logoList = () => {
    const el = $('f-logo'), ids = logos.map(l => l.id);
    el.replaceChildren(...[...BUILT_IN.slice(0, -1), ...logos.map(l => [l.id, l.name]), BUILT_IN.at(-1)].map(([v, t]) => new Option(t, v)));
    if (![...BUILT_IN.map(b => b[0]), ...ids].includes(S.cfg.logo)) el.append(new Option('Missing logo', S.cfg.logo));
    el.value = S.cfg.logo; paint();
  };
  $('addlogo').onclick = () => $('logofile').click();
  $('logofile').onchange = async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f || !store) return;
    try {
      const url = await new Promise((r, j) => { const q = new FileReader(); q.onload = () => r(q.result); q.onerror = j; q.readAsDataURL(f); });
      const i = new Image(); i.src = url; await i.decode();
      const iw = i.naturalWidth || 1000, ih = i.naturalHeight || 1000; let max = 1200, data;
      do { // shrink until it fits in one saved record
        const k = Math.min(f.type.includes('svg') ? 99 : 1, max / Math.max(iw, ih)), cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(iw * k)); cv.height = Math.max(1, Math.round(ih * k)); cv.getContext('2d').drawImage(i, 0, 0, cv.width, cv.height);
        data = cv.toDataURL('image/png'); max *= 0.8;
      } while (data.length > 230000 && max > 100);
      const id = newId(); await store.set('logos', id, { name: f.name.replace(/\.\w+$/, '').slice(0, 60), data });
      if (!logos.some(l => l.id === id)) logos.push({ id, name: f.name.replace(/\.\w+$/, ''), data });
      set({ logo: id }); logoList();
    } catch { toast('Could not add that image. Use a PNG, JPEG, WebP or SVG.'); }
  };
  $('dellogo').onclick = async () => {
    const l = logos.find(l => l.id === S.cfg.logo); set({ logo: 'hl' }); if (!l) return logoList();
    try { await store.del('logos', l.id); toast(`Removed ${l.name}. Patterns that use it will show no logo.`, 'Undo', async () => { await store.set('logos', l.id, { name: l.name, data: l.data }); set({ logo: l.id }); }); } catch { toast('Could not remove that logo.'); }
  };

  // ---------- start ----------
  let hot = null;
  const start = d => {
    if (d?.S?.cfg) { S = { ...d.S, cfg: fix(d.S.cfg) }; try { S.clean = JSON.stringify(fix(JSON.parse(S.clean))); } catch { } undo = d.undo || []; }
    else S.clean = sig();
    logoList(); refresh();
  };
  const connect = async () => {
    const use = n => window.claude?.use ? window.claude.use(n).catch(() => null) : null;
    Promise.resolve(use('downloads')).then(s => { saver = s; if (!s) $('dl').disabled = $('dli').disabled = $('cfgdl').disabled = $('all').disabled = $('zip').disabled = true; });
    for (const b of ['save', 'savev', 'addlogo', 'up']) $(b).disabled = true;
    const db = await use('db'); store = db ? dbStore(db) : localStore();
    for (const b of ['save', 'savev', 'addlogo', 'up']) $(b).disabled = false;
    const slow = setTimeout(() => $('state').textContent = 'Saved patterns are slow to load. Still trying.', 10000);
    store.watch('patterns', (a, cached) => { if (!cached) clearTimeout(slow); loaded = loaded || !cached; docs = a; list(); refresh(); });
    use('assets')?.then(a => { assets = a; });
    store.watch('logos', a => { logos = a; logoList(); });
    status();
  };
  window.keepWork = () => ({ S, undo: undo.slice(-20) });
  hot = window.claude?.hot || null;
  hot?.ready ? hot.ready(start) : start(hot?.data);
  connect();
  Promise.all(['400', '600', '700'].map(w => document.fonts.load(`${w} 40px Antonio`))).then(paint, paint);
}
