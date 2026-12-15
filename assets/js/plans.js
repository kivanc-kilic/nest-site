/* NEST — kat planları ve örnek ofis çizimleri (SVG)
   Blok: 34 × 34 m kare. Yerel koordinat: x -17..17, z -17..17 (+z = iç avlu cephesi) */
(function () {
  const S = 13;                 // 1 m = 13 px (kat planı)
  const PADX = 44, PADY = 60;   // kenar boşlukları
  const H = 17;                 // yarım blok
  const X = x => PADX + (x + H) * S;
  const Y = z => PADY + (H - z) * S;
  const VW = PADX * 2 + 2 * H * S, VH = PADY * 2 + 2 * H * S;

  const COLORS = { S: '#dbe8f5', M: '#aecbe6', L: '#6fa3d2', T: '#cfe6c4', shop: '#f3d7a6', food: '#eab37a', core: '#c9ced6', corr: '#eef1f5', lobby: '#e3e7ee', terr: '#e4f1dc', lounge: '#e9e4f3' };
  const TYPE_LABEL = { S: 'Küçük ofis (≤ 80 m²)', M: 'Orta ofis (81–110 m²)', L: 'Büyük ofis (> 110 m²)', T: 'Teraslı ofis', shop: 'Mağaza', food: 'Kafe / Restoran' };
  const sizeType = a => a <= 80 ? 'S' : a <= 110 ? 'M' : 'L';

  // ---------- Kat tanımları ----------
  const CORE = [-5, 5, -5, 5];
  const RINGC = [[-7, 7, 5, 7], [-7, 7, -7, -5], [-7, -5, -5, 5], [5, 7, -5, 5]];
  function typical() {
    const u = [];
    // saat yönünde numaralama: avlu cephesi → doğu → dış cephe → batı
    [[-17, -5], [-5, 5], [5, 17]].forEach(([a, b]) => u.push({ x0: a, x1: b, z0: 7, z1: 17, face: 'Avlu', door: 'z0' }));
    [[0, 7], [-7, 0]].forEach(([a, b]) => u.push({ x0: 7, x1: 17, z0: a, z1: b, face: 'Yan cephe', door: 'x0' }));
    [[5, 17], [-5, 5], [-17, -5]].forEach(([a, b]) => u.push({ x0: a, x1: b, z0: -17, z1: -7, face: 'Dış cephe', door: 'z1' }));
    [[-7, 0], [0, 7]].forEach(([a, b]) => u.push({ x0: -17, x1: -7, z0: a, z1: b, face: 'Yan cephe', door: 'x1' }));
    return { units: u, core: CORE, corridor: RINGC, extra: [] };
  }
  function ground() {
    const u = [
      { x0: -17, x1: -5, z0: 7, z1: 17, face: 'Avlu', kind: 'food' },
      { x0: 5, x1: 17, z0: 7, z1: 17, face: 'Avlu', kind: 'food' },
    ];
    [[-17, -5], [-5, 5], [5, 17]].forEach(([a, b]) => u.push({ x0: a, x1: b, z0: -17, z1: -7, face: 'Cadde', kind: 'shop' }));
    [[-7, 0], [0, 7]].forEach(([a, b]) => {
      u.push({ x0: -17, x1: -7, z0: a, z1: b, face: 'Yan cephe', kind: 'shop' });
      u.push({ x0: 7, x1: 17, z0: a, z1: b, face: 'Yan cephe', kind: 'shop' });
    });
    return {
      units: u, core: CORE, corridor: [], extra: [
        { x0: -7, x1: 7, z0: -7, z1: 7, fill: COLORS.corr, label: '' },
        { x0: -5, x1: 5, z0: 7, z1: 17, fill: COLORS.lobby, label: 'Ofis Lobisi' },
      ],
    };
  }
  function event() {
    return {
      units: [], core: CORE, corridor: [], event: true, extra: [
        { x0: -17, x1: 17, z0: -17, z1: -5, fill: COLORS.lounge, label: 'Etkinlik Salonu · 408 m²' },
        { x0: -17, x1: -5, z0: -5, z1: 17, fill: COLORS.terr, label: '', hatch: true },
        { x0: 5, x1: 17, z0: -5, z1: 17, fill: COLORS.terr, label: '', hatch: true },
        { x0: -5, x1: 5, z0: 5, z1: 17, fill: COLORS.terr, label: '', hatch: true },
        { x0: -15.6, x1: -9.6, z0: 5.5, z1: 15.5, fill: '#4a4f58', label: 'Sahne', text: '#fff' },
        { x0: -8, x1: 4.4, z0: 5.6, z1: 16.2, fill: '#f3f0ea', label: '' },
        { x0: 5.8, x1: 7, z0: -3.5, z1: 3.5, fill: '#5d6470', label: '' },
      ],
      info: 'Kapalı etkinlik salonu (408 m²) ve avluya bakan 648 m² açık etkinlik terası: LED ekranlı sahne, yaklaşık 120 kişilik oturma alanı, çadırlar, bar, kokteyl masaları ve ışık zincirleri. Lansman, konser, söyleşi ve çalışan etkinlikleri için.',
    };
  }
  function roof() {
    return {
      units: [], core: CORE, corridor: [], roof: true, outline: [-17, 17, -17, -4.4], extra: [
        { x0: 9, x1: 16, z0: -16, z1: -12, fill: '#b7b9bd', label: 'Teknik' },
      ],
      info: 'Salonun çatısında güneş panelleri ve teknik hacim; altında 7. kat etkinlik terası.',
    };
  }
  function basement() {
    return { units: [], core: CORE, corridor: [], parking: true, extra: [], info: 'Bodrum katlar tüm parsel altında devam eder: 2 kat, yaklaşık 1.000 araçlık kapalı otopark. Giriş 2081. Cadde\'den.' };
  }

  const FLOORS = [
    { key: 'B', label: 'Bodrum', name: '-1 / -2 Bodrum · Otopark', build: basement },
    { key: '0', label: 'Zemin', name: 'Zemin Kat · Mağaza, Kafe, Restoran', build: ground },
    { key: '1', label: '1. Kat', name: '1. Kat · Ofis', build: typical },
    { key: '2', label: '2. Kat', name: '2. Kat · Ofis', build: typical },
    { key: '3', label: '3. Kat', name: '3. Kat · Ofis', build: typical },
    { key: '4', label: '4. Kat', name: '4. Kat · Ofis', build: typical },
    { key: '5', label: '5. Kat', name: '5. Kat · Ofis', build: typical },
    { key: '6', label: '6. Kat', name: '6. Kat · Ofis', build: typical },
    { key: '7', label: '7. Kat', name: '7. Kat · Etkinlik Terası', build: event },
    { key: 'R', label: 'Çatı', name: 'Çatı · Enerji', build: roof },
  ];
  const BLOCK_INFO = {
    A: 'Kuzeybatı blok · Kuzey parkı ve iç avluya bakar',
    B: 'Kuzeydoğu blok · 2081. Cadde ve iç avluya bakar',
    C: 'Güneydoğu blok · 2082. ve 2081. Caddelerin köşesinde',
    D: 'Güneybatı blok · 2082. Cadde ve giriş meydanına bakar',
  };

  function unitsFor(block, fl) {
    const def = fl.build();
    let n = 1;
    def.units.forEach(u => {
      u.area = Math.round((u.x1 - u.x0) * (u.z1 - u.z0) * 10) / 10;
      u.kind = u.kind || sizeType(u.area);
      const prefix = fl.key === '0' ? 'Z' : fl.key;
      u.id = `${block}-${prefix}${String(n++).padStart(2, '0')}`;
    });
    return def;
  }

  // ---------- Çizim ----------
  const r = (x0, x1, z0, z1, attrs) => `<rect x="${X(x0)}" y="${Y(z1)}" width="${(x1 - x0) * S}" height="${(z1 - z0) * S}" ${attrs}/>`;
  const tx = (x, z, t, attrs = '') => `<text x="${X(x)}" y="${Y(z)}" text-anchor="middle" ${attrs}>${t}</text>`;

  function drawCore(c, simple) {
    const [x0, x1, z0, z1] = c;
    let s = r(x0, x1, z0, z1, `fill="${COLORS.core}" stroke="#7d8794" stroke-width="1.5"`);
    if (simple) return s + tx(0, 0, 'Merdiven / Asansör', 'font-size="10.5" font-weight="700" fill="#3b4656"');
    for (let i = 0; i < 2; i++) { const a = x0 + 0.6 + i * 2.5, b = a + 2.2; s += r(a, b, z1 - 2.8, z1 - 0.6, 'fill="#fff" stroke="#7d8794"'); s += `<line x1="${X(a)}" y1="${Y(z1 - 0.6)}" x2="${X(b)}" y2="${Y(z1 - 2.8)}" stroke="#9aa3ae"/><line x1="${X(b)}" y1="${Y(z1 - 0.6)}" x2="${X(a)}" y2="${Y(z1 - 2.8)}" stroke="#9aa3ae"/>`; }
    const sx0 = x1 - 4.4, sx1 = x1 - 0.5, sz0 = z0 + 0.5, sz1 = z0 + 5;
    s += r(sx0, sx1, sz0, sz1, 'fill="#fff" stroke="#7d8794"');
    for (let k = 1; k < 9; k++) s += `<line x1="${X(sx0)}" y1="${Y(sz0 + k * 0.5)}" x2="${X(sx1)}" y2="${Y(sz0 + k * 0.5)}" stroke="#c0c6ce"/>`;
    s += r(x0 + 0.6, x0 + 4.6, z0 + 0.5, z0 + 4, 'fill="#fff" stroke="#7d8794"');
    s += tx(x0 + 2.6, z0 + 1.9, 'WC', 'font-size="10.5" fill="#5d6773" font-weight="700"');
    return s;
  }
  function hatch(id, color) {
    return `<pattern id="${id}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="${color}"/><line x1="0" y1="0" x2="0" y2="8" stroke="#a9cf98" stroke-width="2"/></pattern>`;
  }

  function drawPlan(block, flKey) {
    const fl = FLOORS.find(f => f.key === flKey);
    const def = unitsFor(block, fl);
    let s = `<svg viewBox="0 0 ${VW} ${VH}" xmlns="http://www.w3.org/2000/svg" font-family="Manrope, Arial">`;
    s += `<defs>${hatch('hatchT', COLORS.terr)}</defs>`;
    s += `<rect width="${VW}" height="${VH}" fill="#fafbfc"/>`;
    s += `<text x="${VW / 2}" y="26" text-anchor="middle" font-size="12" font-weight="700" letter-spacing="3" fill="#1667a8" font-family="Montserrat">▲ İÇ AVLU CEPHESİ</text>`;
    s += `<text x="${VW / 2}" y="${VH - 12}" text-anchor="middle" font-size="12" font-weight="700" letter-spacing="3" fill="#758092" font-family="Montserrat">DIŞ CEPHE ▼</text>`;
    // dış hat (köşeleri yuvarlatılmış) + balkon çizgisi
    const RR = 3.2 * S;
    s += `<rect x="${X(-H) - 0.8 * S}" y="${Y(H) - 0.8 * S}" width="${(2 * H + 1.6) * S}" height="${(2 * H + 1.6) * S}" rx="${RR + 0.8 * S}" fill="none" stroke="#b9c3ce" stroke-dasharray="5 4"/>`;
    s += `<rect x="${X(-H)}" y="${Y(H)}" width="${2 * H * S}" height="${2 * H * S}" rx="${RR}" fill="#fff" stroke="#1d2b3d" stroke-width="3"/>`;
    s += `<clipPath id="cp"><rect x="${X(-H)}" y="${Y(H)}" width="${2 * H * S}" height="${2 * H * S}" rx="${RR}"/></clipPath><g clip-path="url(#cp)">`;

    if (def.parking) {
      s += r(-H, H, -H, H, 'fill="#eceff3"');
      for (let x = -H; x < H - 0.1; x += 2.5) { s += r(x, x + 2.5, 12, H, 'fill="#fff" stroke="#9aa3ae"'); s += r(x, x + 2.5, -H, -12, 'fill="#fff" stroke="#9aa3ae"'); }
      for (let z = -5; z < 5; z += 2.5) { s += r(-H, -12, z, z + 2.5, 'fill="#fff" stroke="#9aa3ae"'); s += r(12, H, z, z + 2.5, 'fill="#fff" stroke="#9aa3ae"'); }
      s += r(-H, H, 6.5, 12, 'fill="#dfe3e9"') + r(-H, H, -12, -6.5, 'fill="#dfe3e9"');
      for (let x = -14; x < 14; x += 6) { s += `<path d="M${X(x)},${Y(9.25)} l18,0 m-6,-5 l6,5 l-6,5" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M${X(x + 3)},${Y(-9.25)} l-18,0 m6,-5 l-6,5 l6,5" stroke="#fff" stroke-width="2.5" fill="none"/>`; }
    }
    def.corridor.forEach(c => { s += r(c[0], c[1], c[2], c[3], `fill="${COLORS.corr}"`); });
    if (def.corridor.length) s += tx(0, 5.6, 'KORİDOR', 'font-size="8.5" fill="#9aa3ae" letter-spacing="2"');
    def.extra.forEach(e => {
      s += r(e.x0, e.x1, e.z0, e.z1, `fill="${e.hatch ? 'url(#hatchT)' : e.fill}" stroke="#7d8794" stroke-width="1"`);
      if (e.label) s += tx((e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2 - 0.3, e.label, `font-size="12" font-weight="700" fill="${e.text || '#3b4656'}"`);
    });
    if (def.event) {
      for (let x = -7.6; x <= 3.5; x += 1.25) for (let z = 6.2; z <= 15.6; z += 0.85) { if (Math.abs(z - 10.9) < 0.6) continue; s += r(x - 0.24, x + 0.24, z - 0.23, z + 0.23, 'fill="#fff" stroke="#9aa3ae" stroke-width=".6"'); }
      for (const [cx, cz] of [[-4.6, 8.4], [-4.6, 13.6], [1.6, 8.4], [1.6, 13.6]]) s += `<path d="M${X(cx - 2.7)},${Y(cz + 2.5)} L${X(cx + 2.7)},${Y(cz - 2.5)} M${X(cx + 2.7)},${Y(cz + 2.5)} L${X(cx - 2.7)},${Y(cz - 2.5)}" stroke="#c6bfb2" stroke-dasharray="4 3"/>` + r(cx - 2.7, cx + 2.7, cz - 2.5, cz + 2.5, 'fill="none" stroke="#c6bfb2" stroke-dasharray="4 3"');
      s += tx(-1.7, 10.6, 'SEYİRCİ ALANI · ÇADIRLAR', 'font-size="9" font-weight="700" fill="#5d6773"');
      s += `<rect x="${X(-15.9)}" y="${Y(14.6)}" width="${0.4 * S}" height="${8.2 * S}" fill="#1667a8"/>`;
      s += tx(-12.6, 9, 'LED ekran ◂', 'font-size="9" fill="#cfd6e0"');
      for (const [cx, cz] of [[9.5, -3], [13, -3], [9.5, 1], [13, 1], [11.3, 4.4], [14.8, 4.4], [8.3, 8], [7.6, 13.5]]) s += `<circle cx="${X(cx)}" cy="${Y(cz)}" r="${0.42 * S}" fill="#fff" stroke="#7d8794"/>`;
      for (const [lx, lz] of [[12.5, 9.5], [12.5, 14]]) s += r(lx - 1.7, lx + 1.7, lz - 1.75, lz - 0.85, 'fill="#d9cbb4" stroke="#a89a82"') + r(lx - 1.7, lx + 1.7, lz + 0.85, lz + 1.75, 'fill="#d9cbb4" stroke="#a89a82"') + r(lx - 0.7, lx + 0.7, lz - 0.45, lz + 0.45, 'fill="#c9ab84"');
      s += tx(8, 0, 'Bar', 'font-size="10" font-weight="700" fill="#3b4656" transform="rotate(-90 ' + X(8) + ' ' + Y(0) + ')"');
      s += tx(12.3, -0.9, 'Kokteyl', 'font-size="10" font-weight="700" fill="#3d6b2f"') + tx(12.5, 6.6, 'Lounge', 'font-size="10" font-weight="700" fill="#3d6b2f"');
    }
    if (def.roof) {
      s += r(-H, H, -4.4, H, 'fill="#e4f1dc" opacity=".5"');
      s += tx(0, 10, 'Etkinlik terası (alt kat)', 'font-size="11" fill="#5d6773" font-style="italic"');
      s += r(-H, H, -H, -4.4, 'fill="#fff" stroke="#1d2b3d" stroke-width="2"');
      for (let x = -15.5; x < 7; x += 2.3) for (let z = -15.8; z < -6.8; z += 1.6) s += r(x, x + 2, z, z + 1.2, 'fill="#3e5379" stroke="#7d8eae" stroke-width=".6"');
      s += r(9, 16, -16, -12, 'fill="#b7b9bd" stroke="#7d8794"') + tx(12.5, -14.3, 'Teknik', 'font-size="10.5" font-weight="700" fill="#3b4656"');
      s += tx(-4, -11, 'Güneş Panelleri', 'font-size="12" font-weight="800" fill="#fff"');
    }
    s += drawCore(def.core, def.roof || def.parking || def.event);
    // birimler
    def.units.forEach(u => {
      s += `<g class="unit" data-id="${u.id}">${r(u.x0, u.x1, u.z0, u.z1, `fill="${COLORS[u.kind]}" stroke="#1d2b3d" stroke-width="1.4"`)}`;
      const cx = (u.x0 + u.x1) / 2, cz = (u.z0 + u.z1) / 2;
      s += tx(cx, cz + 0.4, u.id, `font-size="11.5" font-weight="800" fill="#0c2550" font-family="Montserrat"`);
      s += tx(cx, cz - 0.9, `${u.area.toLocaleString('tr-TR')} m²`, `font-size="11" fill="#3b4656"`);
      if (u.door) {
        const w = 1.2 * S;
        if (u.door[0] === 'z') { const y = Y(u[u.door]); const x = X(cx) - w / 2; s += `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#fff" stroke-width="3"/>`; }
        else { const x = X(u[u.door]); const y = Y(cz) - w / 2; s += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + w}" stroke="#fff" stroke-width="3"/>`; }
      }
      s += `</g>`;
    });
    s += `</g>`;
    if (def.roof) { const o = def.outline; s += r(o[0], o[1], o[2], o[3], 'fill="none" stroke="#1d2b3d" stroke-width="2.5"'); }
    else s += `<rect x="${X(-H)}" y="${Y(H)}" width="${2 * H * S}" height="${2 * H * S}" rx="${RR}" fill="none" stroke="#1d2b3d" stroke-width="3"/>`;
    // ölçüler
    s += `<g font-size="11" fill="#758092"><line x1="${X(-H)}" y1="${VH - 32}" x2="${X(H)}" y2="${VH - 32}" stroke="#9aa3ae"/><text x="${X(-H) + 6}" y="${VH - 36}">34,00 m</text>`;
    s += `<line x1="${VW - 20}" y1="${Y(H)}" x2="${VW - 20}" y2="${Y(-H)}" stroke="#9aa3ae"/><text transform="translate(${VW - 25},${VH / 2}) rotate(-90)" text-anchor="middle">34,00 m</text></g>`;
    s += `</svg>`;
    return { svg: s, def, fl };
  }

  // ---------- Örnek ofis planları ----------
  const P = 30; // 1 m = 30 px
  function officeSVG(w, d, draw, terraceD = 0) {
    const pad = 22, W = w * P + pad * 2, H = (d + terraceD) * P + pad * 2 + 18;
    const ox = pad, oy = pad + 10;
    const m = (v) => v * P;
    const g = { ox, oy, m, out: '' };
    let s = `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" font-family="Manrope, Arial">`;
    s += `<defs>${hatch('ht' + w + d, '#e4f1dc')}</defs>`;
    if (terraceD) {
      s += `<rect x="${ox}" y="${oy}" width="${m(w)}" height="${m(terraceD)}" fill="url(#ht${w}${d})" stroke="#7d8794"/>`;
      s += `<text x="${ox + m(w) / 2}" y="${oy + 18}" text-anchor="middle" font-size="12" font-weight="700" fill="#3d6b2f">ÖZEL TERAS · ${(w * terraceD)} m²</text>`;
    }
    const fy = oy + m(terraceD);
    s += `<rect x="${ox}" y="${fy}" width="${m(w)}" height="${m(d)}" fill="#fff" stroke="#1d2b3d" stroke-width="4"/>`;
    // cephe camı + lameller
    s += `<line x1="${ox}" y1="${fy}" x2="${ox + m(w)}" y2="${fy}" stroke="#7fb0da" stroke-width="5"/>`;
    for (let x = 0.8; x < w; x += 1.6) s += `<rect x="${ox + m(x) - 2}" y="${fy - 8}" width="4" height="8" fill="#8a5d3d"/>`;
    g.out = '';
    g.oy = fy;
    draw(g);
    s += g.out;
    s += `<text x="${ox + m(w) / 2}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#758092">${w.toLocaleString('tr-TR')} m × ${d.toLocaleString('tr-TR')} m${terraceD ? ' + teras' : ''}</text>`;
    s += `</svg>`;
    return s;
  }
  // çizim yardımcıları (metre cinsinden, ofis köşesine göre)
  const F = {
    wall(g, x1, y1, x2, y2) { g.out += `<line x1="${g.ox + g.m(x1)}" y1="${g.oy + g.m(y1)}" x2="${g.ox + g.m(x2)}" y2="${g.oy + g.m(y2)}" stroke="#1d2b3d" stroke-width="2.5"/>`; },
    glassWall(g, x1, y1, x2, y2) { g.out += `<line x1="${g.ox + g.m(x1)}" y1="${g.oy + g.m(y1)}" x2="${g.ox + g.m(x2)}" y2="${g.oy + g.m(y2)}" stroke="#7fb0da" stroke-width="3"/>`; },
    room(g, x, y, w, h, fill, label) {
      g.out += `<rect x="${g.ox + g.m(x)}" y="${g.oy + g.m(y)}" width="${g.m(w)}" height="${g.m(h)}" fill="${fill}"/>`;
      if (label) g.out += `<text x="${g.ox + g.m(x + w / 2)}" y="${g.oy + g.m(y) + 14}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5d6773" letter-spacing=".5">${label}</text>`;
    },
    desk(g, x, y, rot = 0) { // 1.6 x 0.8, sandalye
      const X0 = g.ox + g.m(x), Y0 = g.oy + g.m(y);
      g.out += `<rect x="${X0}" y="${Y0}" width="${g.m(1.4)}" height="${g.m(0.7)}" rx="2" fill="#e9dccb" stroke="#a88f74"/>`;
      g.out += `<circle cx="${X0 + g.m(0.7)}" cy="${rot ? Y0 - g.m(0.3) : Y0 + g.m(1.0)}" r="${g.m(0.24)}" fill="#334a6b"/>`;
    },
    cluster(g, x, y, cols) { for (let c = 0; c < cols; c++) { F.desk(g, x + c * 1.5, y, 1); F.desk(g, x + c * 1.5, y + 0.72, 0); } },
    table(g, cx, cy, w, h, n) {
      const X0 = g.ox + g.m(cx - w / 2), Y0 = g.oy + g.m(cy - h / 2);
      g.out += `<rect x="${X0}" y="${Y0}" width="${g.m(w)}" height="${g.m(h)}" rx="${g.m(h / 2)}" fill="#d9c7ae" stroke="#a88f74"/>`;
      const per = Math.ceil(n / 2);
      for (let i = 0; i < per; i++) {
        const xx = g.ox + g.m(cx - w / 2 + (i + 0.5) * w / per);
        g.out += `<circle cx="${xx}" cy="${Y0 - g.m(0.32)}" r="${g.m(0.22)}" fill="#334a6b"/>`;
        if (i < n - per) g.out += `<circle cx="${xx}" cy="${Y0 + g.m(h) + g.m(0.32)}" r="${g.m(0.22)}" fill="#334a6b"/>`;
      }
    },
    sofa(g, x, y, w) {
      g.out += `<rect x="${g.ox + g.m(x)}" y="${g.oy + g.m(y)}" width="${g.m(w)}" height="${g.m(0.85)}" rx="6" fill="#8fa3bd"/>`;
      g.out += `<rect x="${g.ox + g.m(x + w / 2 - 0.5)}" y="${g.oy + g.m(y + 1.2)}" width="${g.m(1)}" height="${g.m(0.6)}" rx="3" fill="#d9c7ae"/>`;
    },
    kitchen(g, x, y, w) {
      g.out += `<rect x="${g.ox + g.m(x)}" y="${g.oy + g.m(y)}" width="${g.m(w)}" height="${g.m(0.65)}" fill="#c9ced6" stroke="#7d8794"/>`;
      g.out += `<circle cx="${g.ox + g.m(x + 0.6)}" cy="${g.oy + g.m(y + 0.32)}" r="${g.m(0.2)}" fill="none" stroke="#7d8794"/>`;
    },
    plant(g, x, y) { g.out += `<circle cx="${g.ox + g.m(x)}" cy="${g.oy + g.m(y)}" r="${g.m(0.35)}" fill="#6f9a55"/>`; },
    door(g, x, y) { // koridor tarafı (alt kenar) kapı
      const X0 = g.ox + g.m(x), Y0 = g.oy + g.m(y);
      g.out += `<line x1="${X0}" y1="${Y0}" x2="${X0 + g.m(1)}" y2="${Y0}" stroke="#fff" stroke-width="6"/>`;
      g.out += `<path d="M${X0},${Y0} L${X0},${Y0 - g.m(1)} A${g.m(1)},${g.m(1)} 0 0,1 ${X0 + g.m(1)},${Y0}" fill="none" stroke="#7d8794" stroke-dasharray="3 3"/>`;
    },
    label(g, x, y, t) { g.out += `<text x="${g.ox + g.m(x)}" y="${g.oy + g.m(y)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5d6773">${t}</text>`; },
  };

  const OFFICE_TYPES = [
    {
      key: 'S', title: 'Tip S · Butik Ofis', area: 70, dims: [7, 10], desc: 'Girişimler ve serbest çalışanlar için kompakt, gün ışığı alan ofis.',
      specs: ['6 çalışma masası', 'Toplantı odası (4 kişi)', 'Mutfak nişi', 'Meydan cephesi'],
      draw: g => {
        F.room(g, 0, 6.6, 3.4, 3.4, '#f1f4f8', 'TOPLANTI'); F.wall(g, 3.4, 6.6, 3.4, 10); F.glassWall(g, 0, 6.6, 3.4, 6.6);
        F.table(g, 1.7, 8.5, 1.8, 0.9, 4);
        F.cluster(g, 0.8, 1.0, 3); F.desk(g, 0.8, 3.6, 0); F.desk(g, 2.3, 3.6, 0); F.desk(g, 3.8, 3.6, 0);
        F.kitchen(g, 4.6, 9.1, 2.3); F.label(g, 5.8, 8.8, 'MUTFAK');
        F.plant(g, 6.4, 0.7); F.plant(g, 6.4, 5.5);
        F.door(g, 4.4, 10);
      },
    },
    {
      key: 'M', title: 'Tip M · Standart Ofis', area: 100, dims: [10, 10], desc: 'Açık ofis düzeni, yönetici ve toplantı odasıyla dengeli plan.',
      specs: ['10 çalışma masası', 'Yönetici odası', 'Toplantı odası (6 kişi)', 'Mutfak + dinlenme köşesi'],
      draw: g => {
        F.room(g, 6.6, 0, 3.4, 3.8, '#f1f4f8', 'YÖNETİCİ'); F.glassWall(g, 6.6, 0, 6.6, 3.8); F.wall(g, 6.6, 3.8, 10, 3.8);
        F.desk(g, 7.5, 1.3, 0); F.table(g, 8.3, 3.0, 0.8, 0.5, 0);
        F.room(g, 6.6, 3.8, 3.4, 3.4, '#f1f4f8', 'TOPLANTI'); F.glassWall(g, 6.6, 3.8, 6.6, 7.2); F.wall(g, 6.6, 7.2, 10, 7.2);
        F.table(g, 8.3, 5.7, 2.2, 1.0, 6);
        F.cluster(g, 0.8, 1.0, 3); F.cluster(g, 0.8, 3.6, 2);
        F.sofa(g, 0.4, 7.6, 2.4); F.label(g, 1.6, 7.3, 'DİNLENME');
        F.kitchen(g, 7.4, 9.15, 2.4); F.label(g, 8.6, 8.8, 'MUTFAK');
        F.plant(g, 5.9, 0.7); F.plant(g, 3.6, 9.4);
        F.door(g, 4.4, 10);
      },
    },
    {
      key: 'L', title: 'Tip L · Geniş Ofis', area: 120, dims: [12, 10], desc: 'İki yönetici odası, toplantı salonu ve lounge ile kurumsal düzen.',
      specs: ['12 çalışma masası', '2 yönetici odası', 'Toplantı odası (8 kişi)', 'Lounge + mutfak'],
      draw: g => {
        F.room(g, 0, 0, 3.4, 3.8, '#f1f4f8', 'YÖNETİCİ'); F.glassWall(g, 3.4, 0, 3.4, 3.8); F.wall(g, 0, 3.8, 3.4, 3.8); F.desk(g, 1.0, 1.3, 0);
        F.room(g, 8.6, 0, 3.4, 3.8, '#f1f4f8', 'YÖNETİCİ'); F.glassWall(g, 8.6, 0, 8.6, 3.8); F.wall(g, 8.6, 3.8, 12, 3.8); F.desk(g, 9.6, 1.3, 0);
        F.room(g, 8.6, 3.8, 3.4, 3.6, '#f1f4f8', 'TOPLANTI'); F.glassWall(g, 8.6, 3.8, 8.6, 7.4); F.wall(g, 8.6, 7.4, 12, 7.4);
        F.table(g, 10.3, 5.8, 2.4, 1.0, 8);
        F.cluster(g, 3.9, 1.0, 3); F.cluster(g, 3.9, 3.7, 3);
        F.room(g, 0, 4.4, 3.4, 3.2, '#f5f1ea', 'LOUNGE'); F.sofa(g, 0.4, 5.3, 2.6);
        F.kitchen(g, 0.3, 9.15, 2.8); F.label(g, 1.7, 8.8, 'MUTFAK');
        F.plant(g, 8.2, 7.9); F.plant(g, 3.9, 9.4);
        F.door(g, 5.5, 10);
      },
    },
  ];

  function officeCard(t) {
    const svg = officeSVG(t.dims[0], t.dims[1], t.draw, t.terrace || 0);
    return `<article class="otype reveal in">
      <div class="ohead"><h3>${t.title}</h3><div class="m2">${t.area}<small> m²</small></div></div>
      <p class="odesc">${t.desc}</p>${svg}
      <div class="ospecs">${t.specs.map(x => `<span>${x}</span>`).join('')}</div></article>`;
  }

  // ---------- Özet sayımlar ----------
  function summary() {
    const out = { S: 0, M: 0, L: 0, T: 0, shop: 0, food: 0, office: 0 };
    FLOORS.forEach(f => unitsFor('A', f).units.forEach(u => { out[u.kind]++; if (!['shop', 'food'].includes(u.kind)) out.office++; }));
    return out;
  }

  window.NEST_PLANS = { FLOORS, COLORS, TYPE_LABEL, BLOCK_INFO, drawPlan, OFFICE_TYPES, officeCard, summary };
})();
