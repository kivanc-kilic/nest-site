/* NEST Office & Retail Center — 3D sahne
   Klasik script (file:// ile çalışır). three.bundle.js'ten sonra yüklenmeli.
   Kullanım: const s = NEST3D.create(canvas, { labels: el, quality: 'high', autoRotate: true, onBlockClick: fn }) */
(function () {
  const T = THREE;

  // ---------------- Proje ölçüleri ----------------
  // Bloklar: 34 × 34 m kare, köşeleri yuvarlatılmış; Zemin (ticari) + 1.–6. kat ofis + 7. kat etkinlik terası
  const BS = 34, RAD = 3.2, GLI = 1.4, GF = 5.5, FH = 3.75, N = 7, N_OFF = 6, BASE = 0.3, BX = 30.5;
  const PARCEL = [[-58, -101], [69, -99], [53, 115], [-66, 86]];
  const BLOCKS = [
    { name: 'A', x: -BX, z: -BX, ry: 0 },
    { name: 'B', x: BX, z: -BX, ry: 0 },
    { name: 'C', x: BX, z: BX, ry: Math.PI },
    { name: 'D', x: -BX, z: BX, ry: Math.PI },
  ];
  const VIEWS = {
    aerial:  { label: 'Kuşbakışı',            p: [-112, 72, 128],  t: [2, 6, 2] },
    plaza:   { label: 'İç Avlu',              p: [0, 2, 33],       t: [0, 4.5, -4] },
    street:  { label: '2082. Cadde',          p: [-12, 2, 74],     t: [34, 7, 44] },
    east:    { label: '2081. Cadde',          p: [74, 2, 30],      t: [48, 4, -6] },
    terrace: { label: 'Etkinlik Terası',      p: [-4, 47, 2],      t: [-31, 28, -22] },
    north:   { label: 'Kuzey Parkı',          p: [40, 34, -150],   t: [-4, 6, -40] },
    top:     { label: 'Vaziyet (Üstten)',     p: [0, 330, 10],     t: [0, 0, 8] },
  };

  function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

  // ---------------- Doku üreticileri (canvas) ----------------
  function canvasTex(w, h, draw, srgb = true) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    if (srgb) t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function speckle(ctx, w, h, base, cols, n, rmax, r) {
    ctx.fillStyle = base; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = cols[Math.floor(r() * cols.length)];
      ctx.globalAlpha = 0.25 + r() * 0.5;
      const s = 0.6 + r() * rmax;
      ctx.fillRect(r() * w, r() * h, s, s);
    }
    ctx.globalAlpha = 1;
  }

  function makeTextures(r) {
    const tex = {};
    // Ofis camı: 8 panel × 4 kat
    const panelCols = [];
    for (let i = 0; i < 32; i++) panelCols.push(r());
    tex.glass = canvasTex(512, 512, (c, w, h) => {
      const pw = w / 8, ph = h / 4;
      for (let fy = 0; fy < 4; fy++) for (let px = 0; px < 8; px++) {
        const v = panelCols[fy * 8 + px];
        const g = c.createLinearGradient(0, fy * ph, 0, fy * ph + ph);
        const l1 = 92 + v * 22, l2 = 70 + v * 18;
        g.addColorStop(0, `rgb(${l1 - 30},${l1 - 8},${l1 + 8})`);
        g.addColorStop(1, `rgb(${l2 - 26},${l2 - 6},${l2 + 6})`);
        c.fillStyle = g; c.fillRect(px * pw, fy * ph, pw, ph);
        // iç perde/blind izlenimi
        if (v > 0.7) { c.fillStyle = 'rgba(220,220,215,.25)'; c.fillRect(px * pw, fy * ph, pw, ph * 0.35); }
      }
      c.fillStyle = '#2a2e32';
      for (let px = 0; px <= 8; px++) c.fillRect(px * pw - 2, 0, 4, h);
      for (let fy = 0; fy <= 4; fy++) { c.fillRect(0, fy * ph - 3, w, 6); c.fillRect(0, fy * ph + ph * 0.78, w, 3); }
    });
    tex.glassEm = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      const pw = w / 8, ph = h / 4;
      for (let fy = 0; fy < 4; fy++) for (let px = 0; px < 8; px++) {
        const v = r();
        if (v < 0.62) {
          const k = 0.55 + r() * 0.45;
          c.fillStyle = r() > 0.25 ? `rgba(255,${200 + r() * 40 | 0},${140 + r() * 60 | 0},${k})` : `rgba(235,240,255,${k})`;
          c.fillRect(px * pw + 3, fy * ph + 4, pw - 6, ph - 8);
        }
      }
    });
    // Zemin kat vitrinleri: 4 bölme × 1 kat
    tex.retail = canvasTex(512, 256, (c, w, h) => {
      const pw = w / 4;
      for (let i = 0; i < 4; i++) {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, '#5d6a70'); g.addColorStop(0.25, '#8d8273'); g.addColorStop(1, '#6e5e4c');
        c.fillStyle = g; c.fillRect(i * pw, 0, pw, h);
        // raf / mobilya siluetleri
        c.fillStyle = 'rgba(60,45,35,.55)';
        c.fillRect(i * pw + 12, h * 0.62, pw * 0.35, h * 0.3);
        c.fillRect(i * pw + pw * 0.55, h * 0.5, pw * 0.3, h * 0.42);
        c.fillStyle = 'rgba(255,240,215,.35)';
        c.fillRect(i * pw + 8, 18, pw - 16, 6);
      }
      c.fillStyle = '#26292c';
      for (let i = 0; i <= 4; i++) c.fillRect(i * pw - 4, 0, 8, h);
      c.fillRect(0, 0, w, 10); c.fillRect(0, h * 0.18, w, 5); c.fillRect(0, h - 8, w, 8);
    });
    tex.retailEm = canvasTex(512, 256, (c, w, h) => {
      c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      const pw = w / 4;
      for (let i = 0; i < 4; i++) {
        const g = c.createLinearGradient(0, 0, 0, h);
        g.addColorStop(0, 'rgba(255,230,190,.9)'); g.addColorStop(1, 'rgba(255,190,120,.55)');
        c.fillStyle = g; c.fillRect(i * pw + 6, h * 0.2, pw - 12, h * 0.75);
      }
    });
    tex.concrete = canvasTex(256, 256, (c, w, h) => speckle(c, w, h, '#d4d0c7', ['#bdb8ae', '#e2ded6', '#c8c3b9'], 2600, 2.2, r));
    tex.stone = canvasTex(512, 512, (c, w, h) => {
      // 8 m'lik karo: 1 × 0.5 m şaşırtmalı taş
      speckle(c, w, h, '#d8d2c4', ['#cbc4b5', '#e3ddd0', '#c2baa9'], 5000, 2, r);
      const tw = w / 8, th = h / 16;
      for (let y = 0; y < 16; y++) for (let x = 0; x < 9; x++) {
        const off = (y % 2) * tw / 2;
        c.fillStyle = `rgba(${150 + r() * 40},${145 + r() * 35},${130 + r() * 35},${0.08 + r() * 0.1})`;
        c.fillRect(x * tw - off, y * th, tw, th);
      }
      c.strokeStyle = 'rgba(120,112,100,.45)'; c.lineWidth = 1.2;
      for (let y = 0; y <= 16; y++) { c.beginPath(); c.moveTo(0, y * th); c.lineTo(w, y * th); c.stroke(); }
      for (let y = 0; y < 16; y++) for (let x = 0; x <= 8; x++) {
        const xx = x * tw - (y % 2) * tw / 2; c.beginPath(); c.moveTo(xx, y * th); c.lineTo(xx, y * th + th); c.stroke();
      }
    });
    tex.plazaStone = canvasTex(512, 512, (c, w, h) => {
      speckle(c, w, h, '#cfc8b8', ['#bfb7a5', '#ddd6c8', '#b6ad9a'], 5000, 2, r);
      const t = w / 6;
      for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
        c.fillStyle = `rgba(${140 + r() * 40},${135 + r() * 35},${120 + r() * 30},${0.06 + r() * 0.12})`;
        c.fillRect(x * t, y * t, t, t);
      }
      c.strokeStyle = 'rgba(110,100,88,.5)'; c.lineWidth = 1.5;
      for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(i * t, 0); c.lineTo(i * t, h); c.moveTo(0, i * t); c.lineTo(w, i * t); c.stroke(); }
    });
    tex.asphalt = canvasTex(256, 256, (c, w, h) => speckle(c, w, h, '#3d3f42', ['#2e3033', '#4b4d50', '#56585b'], 4000, 1.6, r));
    tex.lawn = canvasTex(256, 256, (c, w, h) => speckle(c, w, h, '#62783f', ['#566c36', '#6f8649', '#4d6232', '#7a8f52'], 7000, 2.4, r));
    tex.foliage = canvasTex(256, 256, (c, w, h) => {
      speckle(c, w, h, '#3f5a2c', ['#2f4721', '#56733a', '#4a6532', '#6a8546', '#35502a'], 2600, 7, r);
    });
    tex.leaf = canvasTex(256, 256, (c, w, h) => speckle(c, w, h, '#c8c8c8', ['#8c8c8c', '#e6e6e6', '#a6a6a6', '#ffffff', '#7a7a7a'], 3200, 6, r));
    tex.ground = canvasTex(256, 256, (c, w, h) => speckle(c, w, h, '#a9a493', ['#9a9584', '#b6b1a0', '#8f8a78'], 4000, 2.5, r));
    tex.wood = canvasTex(256, 64, (c, w, h) => {
      c.fillStyle = '#8a6545'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 8) { c.fillStyle = `rgba(${90 + r() * 40},${60 + r() * 25},${35 + r() * 20},.6)`; c.fillRect(0, y, w, 7); }
    });
    // Çevre konutlar: 4 kat × 4 pencere
    tex.facade = canvasTex(512, 512, (c, w, h) => {
      speckle(c, w, h, '#ffffff', ['#f1efea', '#e8e5de'], 3000, 2, r);
      const cw = w / 4, ch = h / 4;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
        c.fillStyle = '#4a5560'; c.fillRect(x * cw + cw * 0.2, y * ch + ch * 0.28, cw * 0.6, ch * 0.5);
        c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(x * cw + cw * 0.2, y * ch + ch * 0.28, cw * 0.6, ch * 0.12);
        c.fillStyle = '#d9d4ca'; c.fillRect(x * cw + cw * 0.15, y * ch + ch * 0.78, cw * 0.7, 6);
      }
    });
    tex.facadeEm = canvasTex(512, 512, (c, w, h) => {
      c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      const cw = w / 4, ch = h / 4;
      for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (r() < 0.45) {
        c.fillStyle = `rgba(255,${190 + r() * 50 | 0},120,.9)`; c.fillRect(x * cw + cw * 0.2, y * ch + ch * 0.28, cw * 0.6, ch * 0.5);
      }
    });
    tex.office = canvasTex(256, 512, (c, w, h) => { // çevre ofis kuleleri: cam giydirme
      const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#71838f'); g.addColorStop(1, '#55646f');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.fillStyle = '#30363b';
      for (let x = 0; x <= 4; x++) c.fillRect(x * w / 4 - 1.5, 0, 3, h);
      for (let y = 0; y <= 8; y++) c.fillRect(0, y * h / 8 - 2, w, 4);
    });
    tex.officeEm = canvasTex(256, 512, (c, w, h) => {
      c.fillStyle = '#000'; c.fillRect(0, 0, w, h);
      for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) if (r() < 0.5) { c.fillStyle = 'rgba(230,238,255,.8)'; c.fillRect(x * w / 4 + 3, y * h / 8 + 4, w / 4 - 6, h / 8 - 8); }
    });
    tex.pv = canvasTex(128, 128, (c, w, h) => {
      c.fillStyle = '#1d2c44'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#7c8ba3'; c.lineWidth = 1;
      for (let i = 0; i <= 8; i++) { c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16, h); c.moveTo(0, i * 16); c.lineTo(w, i * 16); c.stroke(); }
    });
    tex.parkSign = canvasTex(128, 128, (c, w, h) => {
      c.fillStyle = '#1667a8'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#fff'; c.font = 'bold 96px Arial'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', w / 2, h / 2 + 6);
    });
    return tex;
  }

  // Kutuya, yüz boyutlarına göre ölçeklenmiş UV'ler (tekrarlı doku için)
  function boxGeo(w, h, d, uu = 1, vv = 1, ou = 0, ov = 0) {
    const g = new T.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) {
      const [su, sv] = dims[f];
      for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * su / uu + ou, uv.getY(i) * sv / vv + ov); }
    }
    return g;
  }

  // ---------------- Gökyüzü ----------------
  function skyMaterial() {
    return new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, toneMapped: false, fog: false,
      uniforms: {
        zenith: { value: new T.Color('#5d8fc4') }, horizon: { value: new T.Color('#dfe7ec') },
        groundC: { value: new T.Color('#c9cdc9') }, sunDir: { value: new T.Vector3(0, 1, 0) },
        sunC: { value: new T.Color('#fff3dc') }, sunAmt: { value: 1.0 },
      },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position.z = gl_Position.w; }',
      fragmentShader: `uniform vec3 zenith, horizon, groundC, sunC, sunDir; uniform float sunAmt; varying vec3 vDir;
        void main(){ vec3 d = normalize(vDir); float y = d.y;
          vec3 c = y > 0.0 ? mix(horizon, zenith, pow(clamp(y,0.0,1.0), 0.38)) : mix(horizon, groundC, clamp(-y*6.0,0.0,1.0));
          float s = max(dot(d, normalize(sunDir)), 0.0);
          c += sunC * (pow(s, 600.0) * 4.0 + pow(s, 12.0) * 0.18) * sunAmt;
          gl_FragColor = vec4(c, 1.0); }`,
    });
  }

  // =====================================================================
  function create(canvas, opts = {}) {
    const high = opts.quality !== 'low';
    const r = rng(11);
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, high ? 2 : 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.outputColorSpace = T.SRGBColorSpace;

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(38, 1, 0.5, 3000);
    const controls = new T.OrbitControls(camera, canvas);
    controls.enableDamping = true; controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.03;
    controls.minDistance = 5; controls.maxDistance = 700;
    controls.autoRotateSpeed = 0.45;

    const tex = makeTextures(r);

    // --- gökyüzü & ortam ışığı ---
    const skyMat = skyMaterial();
    const sunDir = new T.Vector3().setFromSphericalCoords(1, T.MathUtils.degToRad(90 - 36), T.MathUtils.degToRad(215));
    skyMat.uniforms.sunDir.value.copy(sunDir);
    const sky = new T.Mesh(new T.SphereGeometry(2000, 32, 16), skyMat);
    scene.add(sky);
    const pmrem = new T.PMREMGenerator(renderer);
    function envFrom(z, h, g, sunAmt) {
      const s = new T.Scene();
      const m = skyMaterial();
      m.uniforms.zenith.value.set(z); m.uniforms.horizon.value.set(h); m.uniforms.groundC.value.set(g);
      m.uniforms.sunDir.value.copy(sunDir); m.uniforms.sunAmt.value = sunAmt;
      s.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), m));
      const rt = pmrem.fromScene(s, 0.02, 0.1, 200);
      return rt.texture;
    }
    const envDay = envFrom('#5d8fc4', '#dfe7ec', '#8f8f86', 0.6);
    const envNight = envFrom('#0a1426', '#1c2b45', '#0d0f12', 0.0);
    scene.environment = envDay;
    scene.fog = new T.Fog('#d9e1e6', 380, 1400);

    const hemi = new T.HemisphereLight('#eaf2fb', '#6f6a5c', 0.35);
    scene.add(hemi);
    const sun = new T.DirectionalLight('#fff0db', 3.1);
    sun.position.copy(sunDir).multiplyScalar(260);
    sun.castShadow = true;
    sun.shadow.mapSize.set(high ? 4096 : 2048, high ? 4096 : 2048);
    Object.assign(sun.shadow.camera, { left: -160, right: 160, top: 160, bottom: -160, near: 20, far: 650 });
    sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.06;
    scene.add(sun);

    // --- malzemeler ---
    function rep(t, x, y) { const c = t.clone(); c.needsUpdate = true; c.repeat.set(x, y); return c; }
    const M = {
      ground: new T.MeshStandardMaterial({ map: rep(tex.ground, 60, 60), roughness: 1 }),
      paving: new T.MeshStandardMaterial({ map: tex.stone, roughness: 0.92 }),
      plaza: new T.MeshStandardMaterial({ map: tex.plazaStone, roughness: 0.9 }),
      road: new T.MeshStandardMaterial({ map: tex.asphalt, roughness: 0.95 }),
      curb: new T.MeshStandardMaterial({ map: tex.concrete, color: '#bdb9b0', roughness: 0.95 }),
      lawn: new T.MeshStandardMaterial({ map: tex.lawn, roughness: 1 }),
      water: new T.MeshStandardMaterial({ color: '#203a46', metalness: 0.9, roughness: 0.04, envMapIntensity: 1.3 }),
      slab: new T.MeshStandardMaterial({ map: tex.concrete, color: '#f1eee8', roughness: 0.85 }),
      stoneStep: new T.MeshStandardMaterial({ map: tex.concrete, color: '#a9a397', roughness: 0.9 }),
      glass: new T.MeshStandardMaterial({ map: tex.glass, metalness: 0.55, roughness: 0.1, envMapIntensity: 1.25, emissive: '#ffffff', emissiveMap: tex.glassEm, emissiveIntensity: 0 }),
      retail: new T.MeshStandardMaterial({ map: tex.retail, metalness: 0.3, roughness: 0.12, envMapIntensity: 0.9, emissive: '#ffffff', emissiveMap: tex.retailEm, emissiveIntensity: 0.35 }),
      fin: new T.MeshStandardMaterial({ color: '#8a5d3d', roughness: 0.5, metalness: 0.15 }),
      band: new T.MeshStandardMaterial({ color: '#2c3034', roughness: 0.6, metalness: 0.3 }),
      planter: new T.MeshStandardMaterial({ map: tex.concrete, color: '#cfcac0', roughness: 0.9 }),
      hedge: new T.MeshStandardMaterial({ map: tex.foliage, roughness: 1 }),
      greenWall: new T.MeshStandardMaterial({ map: tex.foliage, roughness: 1 }),
      wood: new T.MeshStandardMaterial({ map: tex.wood, roughness: 0.75 }),
      canopy: new T.MeshStandardMaterial({ map: rep(tex.leaf, 3, 2), color: '#ffffff', roughness: 0.95 }),
      trunk: new T.MeshStandardMaterial({ color: '#4f3f31', roughness: 1 }),
      metal: new T.MeshStandardMaterial({ color: '#4a4f54', roughness: 0.45, metalness: 0.7 }),
      mech: new T.MeshStandardMaterial({ map: tex.concrete, color: '#a9a8a4', roughness: 0.8 }),
      pv: new T.MeshStandardMaterial({ map: tex.pv, roughness: 0.25, metalness: 0.4 }),
      facade: [
        new T.MeshStandardMaterial({ map: tex.facade, color: '#efe6d6', roughness: 0.95, emissive: '#ffffff', emissiveMap: tex.facadeEm, emissiveIntensity: 0 }),
        new T.MeshStandardMaterial({ map: tex.facade, color: '#e2ddd3', roughness: 0.95, emissive: '#ffffff', emissiveMap: tex.facadeEm, emissiveIntensity: 0 }),
        new T.MeshStandardMaterial({ map: tex.facade, color: '#ead9c6', roughness: 0.95, emissive: '#ffffff', emissiveMap: tex.facadeEm, emissiveIntensity: 0 }),
      ],
      roof: new T.MeshStandardMaterial({ color: '#9a5a44', roughness: 0.85 }),
      roofFlat: new T.MeshStandardMaterial({ color: '#8d8b86', roughness: 0.9 }),
      office: new T.MeshStandardMaterial({ map: tex.office, metalness: 0.5, roughness: 0.15, emissive: '#ffffff', emissiveMap: tex.officeEm, emissiveIntensity: 0 }),
      lampHead: new T.MeshStandardMaterial({ color: '#f3f1ea', emissive: '#ffd9a0', emissiveIntensity: 0 }),
      umbrella: new T.MeshStandardMaterial({ color: '#e9e3d6', roughness: 0.95 }),
      jet: new T.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 0.1 }),
      dark: new T.MeshStandardMaterial({ color: '#1e2124', roughness: 0.9 }),
      navy: new T.MeshStandardMaterial({ color: '#0c2550', roughness: 0.4, metalness: 0.3 }),
      sign: new T.MeshStandardMaterial({ map: tex.parkSign, emissive: '#ffffff', emissiveMap: tex.parkSign, emissiveIntensity: 0.1 }),
      line: new T.MeshStandardMaterial({ color: '#e9e6dd', roughness: 0.8 }),
    };

    function mesh(geo, mat, x, y, z, parent = scene, cast = true, recv = true) {
      const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = recv; parent.add(m); return m;
    }
    function box(w, h, d, mat, x, y, z, parent = scene, cast = true, uvUnit = 4) {
      return mesh(boxGeo(w, h, d, uvUnit, uvUnit), mat, x, y, z, parent, cast);
    }

    // instanced toplayıcılar
    const inst = { fin: [], trunk: [], blob: [], blobCol: [], hedge: [], mull: [], pier: [], bulb: [] };
    const _m = new T.Matrix4(), _q = new T.Quaternion(), _s = new T.Vector3(), _p = new T.Vector3(), _e = new T.Euler();
    function push(list, parent, x, y, z, sx, sy, sz, ry = 0) {
      _q.setFromEuler(_e.set(0, ry, 0));
      _m.compose(_p.set(x, y, z), _q, _s.set(sx, sy, sz));
      if (parent) _m.premultiply(parent.matrixWorld);
      list.push(_m.clone());
    }
    const LEAF = ['#3e5a2b', '#4a6631', '#57703a', '#36502a', '#5f7a40', '#46602f'];
    const PINK = ['#c98aa0', '#d79db0', '#b97c93', '#e0b3c2'];
    function tree(x, z, h = 8, rad = 2.8, parent = null, y0 = 0, kind = 'round') {
      push(inst.trunk, parent, x, y0 + h * 0.3, z, 0.22 + rad * 0.04, h * 0.6, 0.22 + rad * 0.04);
      const pal = kind === 'pink' ? PINK : LEAF;
      const col = new T.Color(pal[Math.floor(r() * pal.length)]).offsetHSL(0, 0, (r() - 0.5) * 0.05);
      if (kind === 'column') {
        push(inst.blob, parent, x, y0 + h * 0.58, z, rad * 0.55, h * 0.42, rad * 0.55); inst.blobCol.push(col);
        return;
      }
      push(inst.blob, parent, x, y0 + h * 0.66, z, rad, rad * 0.85, rad); inst.blobCol.push(col);
      for (let k = 0; k < 3; k++) {
        const a = r() * Math.PI * 2, d = rad * 0.5;
        push(inst.blob, parent, x + Math.cos(a) * d, y0 + h * (0.6 + r() * 0.12), z + Math.sin(a) * d, rad * 0.62, rad * 0.55, rad * 0.62);
        inst.blobCol.push(col.clone().offsetHSL(0, 0, (r() - 0.5) * 0.06));
      }
    }

    // ---------------- Zemin, parsel, yollar ----------------
    mesh(new T.PlaneGeometry(3000, 3000).rotateX(-Math.PI / 2), M.ground, 0, 0, 0, scene, false);
    function flatPoly(pts, mat, y, texScale = 8) {
      const s = new T.Shape(pts.map(([x, z]) => new T.Vector2(x, -z)));
      const g = new T.ShapeGeometry(s);
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / texScale, uv.getY(i) / texScale);
      const m = new T.Mesh(g, mat); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; scene.add(m); return m;
    }
    const cx = PARCEL.reduce((a, p) => a + p[0], 0) / 4, cz = PARCEL.reduce((a, p) => a + p[1], 0) / 4;
    const grow = (k) => PARCEL.map(([x, z]) => [cx + (x - cx) * k, cz + (z - cz) * k]);
    flatPoly(grow(1.055), M.curb, 0.05, 4);
    flatPoly(PARCEL, M.paving, 0.1, 8);

    function road(p1, p2, offset, width, ext, lanes = true) {
      const dx = p2[0] - p1[0], dz = p2[1] - p1[1], len = Math.hypot(dx, dz);
      const ux = dx / len, uz = dz / len;
      let nx = -uz, nz = ux;
      const mx = (p1[0] + p2[0]) / 2, mz = (p1[1] + p2[1]) / 2;
      if (nx * (mx - cx) + nz * (mz - cz) < 0) { nx = -nx; nz = -nz; }
      const ry = -Math.atan2(dz, dx);
      const g = new T.Group(); g.position.set(mx + nx * offset, 0, mz + nz * offset); g.rotation.y = ry; scene.add(g);
      const total = len + 2 * ext;
      mesh(boxGeo(total, 0.06, width, 6, 6), M.road, 0, 0.03, 0, g, false);
      mesh(boxGeo(total, 0.18, 2.5, 4, 4), M.curb, 0, 0.09, width / 2 + 1.25, g, false);
      mesh(boxGeo(total, 0.18, 2.5, 4, 4), M.curb, 0, 0.09, -width / 2 - 1.25, g, false);
      if (lanes) for (let t = -total / 2; t < total / 2; t += 9) mesh(new T.BoxGeometry(4.5, 0.07, 0.18), M.line, t, 0.04, 0, g, false, false);
      g.updateMatrixWorld(true);
      return { g, nx, nz, ux, uz, len, width, total };
    }
    const [NW, NE, SE, SW] = PARCEL;
    const R2082 = road(SW, SE, 15, 16, 330);
    const R2081 = road(NE, SE, 12.5, 12, 320);
    road(SW, NW, 9.5, 8, 60, false);
    // Sakıp Sabancı Blv. (kuzey) ve Eskişehir Yolu / D200 (güney)
    const RSAKIP = road([-500, -205], [500, -150], 0, 26, 0);
    const RD200 = road([-500, 300], [500, 245], 0, 40, 0);

    // otomobiller
    const CAR_COLS = ['#e8e8e6', '#b9bcbf', '#2b2f33', '#121416', '#3a4656', '#5a1f22', '#d9d6cf', '#6b7076'];
    function car(rd, t, lane, flip) {
      const g = new T.Group();
      const s = lane;
      g.position.set(0, 0, 0);
      rd.g.add(g); g.position.set(t, 0, s); if (flip) g.rotation.y = Math.PI;
      const mat = new T.MeshStandardMaterial({ color: CAR_COLS[Math.floor(r() * CAR_COLS.length)], metalness: 0.6, roughness: 0.3 });
      mesh(new T.BoxGeometry(4.4, 0.75, 1.8), mat, 0, 0.62, 0, g);
      mesh(new T.BoxGeometry(2.3, 0.6, 1.62), M.band, -0.25, 1.25, 0, g);
      mesh(new T.BoxGeometry(2.4, 0.08, 1.66), mat, -0.25, 1.58, 0, g);
    }
    [[R2082, 4.2, false], [R2082, -4.2, true], [R2082, 6.6, false], [R2081, 3, false], [R2081, -3, true], [RSAKIP, 6, false], [RSAKIP, -6, true], [RD200, 8, false], [RD200, -8, true], [RD200, 13, false], [RD200, -13, true]]
      .forEach(([rd, lane, flip]) => { for (let t = -rd.total / 2 + 10; t < rd.total / 2 - 10; t += 14 + r() * 40) car(rd, t, lane, flip); });

    // ---------------- Çevre dokusu ----------------
    function apartment(x, z, ry, w, d, floors, matIdx) {
      const h = floors * 3;
      const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
      mesh(boxGeo(w, h, d, 12, 12), M.facade[matIdx], 0, h / 2, 0, g);
      if (r() < 0.75) {
        const roof = new T.Mesh(new T.ConeGeometry(Math.hypot(w, d) / 2 * 1.02, 2.6, 4, 1), M.roof);
        roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
        roof.position.set(0, h + 1.3, 0); roof.castShadow = true; g.add(roof);
      } else mesh(new T.BoxGeometry(w + 0.3, 0.5, d + 0.3), M.roofFlat, 0, h + 0.25, 0, g);
    }
    // doğu: 2081. Cadde arkasındaki konut adası (çapraz sokak dokusu)
    const EG = new T.Group(); EG.position.set(150, 0, -10); EG.rotation.y = -0.62; scene.add(EG); EG.updateMatrixWorld(true);
    const ev = new T.Vector3();
    for (let i = -6; i <= 6; i++) for (let j = -8; j <= 8; j++) {
      if (r() < 0.12) continue;
      ev.set(i * 20 + (r() - 0.5) * 2, 0, j * 19 + (r() - 0.5) * 2).applyMatrix4(EG.matrixWorld);
      if (ev.x < 88) continue;
      apartment(ev.x, ev.z, -0.62 + (r() - 0.5) * 0.05, 12 + r() * 3, 11 + r() * 3, 4 + Math.floor(r() * 3), Math.floor(r() * 3));
      if (r() < 0.5) tree(ev.x + 9, ev.z + 4, 7, 2.4);
    }
    // güney: 2082. Caddenin karşısı — ofis kuleleri ve plazalar
    [[-40, 165, 34, 26, 42], [30, 170, 40, 30, 30], [110, 150, 30, 30, 55], [-120, 175, 50, 30, 24], [-200, 150, 36, 36, 18], [180, 195, 40, 28, 36]]
      .forEach(([x, z, w, d, h]) => mesh(boxGeo(w, h, d, 16, 30), M.office, x, h / 2, z));
    // batı: kamu yerleşkesi (alçak, geniş yapılar)
    [[-140, -40, 60, 36, 14], [-150, 50, 44, 48, 18], [-130, 120, 56, 30, 12], [-230, -10, 40, 60, 16]]
      .forEach(([x, z, w, d, h]) => mesh(boxGeo(w, h, d, 12, 12), M.facade[1], x, h / 2, z));
    // kuzeybatı: Millet Bahçesi
    flatPoly([[-300, -330], [-80, -320], [-85, -215], [-300, -225]], M.lawn, 0.04, 6);
    for (let i = 0; i < 70; i++) tree(-290 + r() * 200, -320 + r() * 95, 7 + r() * 4, 2.6 + r() * 1.2, null, 0, r() < 0.2 ? 'column' : 'round');
    // kuzey: Sakıp Sabancı Blv. kenarı
    for (let x = -420; x < 420; x += 14) { const z = -205 + (x + 500) * 0.055; tree(x, z + 18, 7, 2.3); tree(x + 5, z - 18, 7, 2.3); }

    // ---------------- Ek malzemeler (yeni tasarım) ----------------
    M.slabW = new T.MeshStandardMaterial({ map: tex.concrete, color: '#f6f4ef', roughness: 0.8 });
    M.railing = new T.MeshStandardMaterial({ color: '#8fa3b0', metalness: 0.4, roughness: 0.08, transparent: true, opacity: 0.32, depthWrite: false });
    M.mull = new T.MeshStandardMaterial({ color: '#5b4c3e', metalness: 0.55, roughness: 0.4 });
    M.canvas = new T.MeshStandardMaterial({ color: '#f7f5f0', roughness: 0.85, side: T.DoubleSide, emissive: '#ffe2b8', emissiveIntensity: 0 });
    M.bulb = new T.MeshStandardMaterial({ color: '#fff4d6', emissive: '#ffcf7a', emissiveIntensity: 0.6 });
    M.stage = new T.MeshStandardMaterial({ color: '#23262c', roughness: 0.6 });
    M.bar = new T.MeshStandardMaterial({ color: '#3a3f47', roughness: 0.5, metalness: 0.2 });
    M.sofa = new T.MeshStandardMaterial({ color: '#d9cbb4', roughness: 0.95 });
    {
      const sc = document.createElement('canvas'); sc.width = 512; sc.height = 240;
      const sx = sc.getContext('2d'); const gr = sx.createLinearGradient(0, 0, 512, 240);
      gr.addColorStop(0, '#0c2550'); gr.addColorStop(1, '#1667a8'); sx.fillStyle = gr; sx.fillRect(0, 0, 512, 240);
      sx.fillStyle = '#fff'; sx.textAlign = 'center'; sx.font = '800 92px Montserrat, Arial'; sx.fillText('NEST', 256, 120);
      sx.font = '600 30px Montserrat, Arial'; sx.fillStyle = '#9fd0ff'; sx.fillText('EVENTS · TERRACE', 256, 175);
      const st = new T.CanvasTexture(sc); st.colorSpace = T.SRGBColorSpace;
      M.screen = new T.MeshStandardMaterial({ map: st, emissive: '#ffffff', emissiveMap: st, emissiveIntensity: 0.8, roughness: 0.4 });
    }
    M.glassX = M.glass.clone(); M.glassX.map = rep(tex.glass, 1 / 12.8, 1 / (FH * 4)); M.glassX.emissiveMap = rep(tex.glassEm, 1 / 12.8, 1 / (FH * 4));
    M.retailX = M.retail.clone(); M.retailX.map = rep(tex.retail, 1 / 14, 1 / (GF - 0.55)); M.retailX.emissiveMap = rep(tex.retailEm, 1 / 14, 1 / (GF - 0.55));

    // köşeleri yuvarlatılmış dikdörtgen (yerel merkezli)
    function rrect(w, d, rad) {
      const s = new T.Shape(), x = -w / 2, y = -d / 2;
      s.moveTo(x + rad, y); s.lineTo(x + w - rad, y); s.absarc(x + w - rad, y + rad, rad, -Math.PI / 2, 0);
      s.lineTo(x + w, y + d - rad); s.absarc(x + w - rad, y + d - rad, rad, 0, Math.PI / 2);
      s.lineTo(x + rad, y + d); s.absarc(x + rad, y + d - rad, rad, Math.PI / 2, Math.PI);
      s.lineTo(x, y + rad); s.absarc(x + rad, y + rad, rad, Math.PI, Math.PI * 1.5);
      return s;
    }
    function rring(w, d, rad, t) { const s = rrect(w, d, rad); s.holes.push(rrect(w - 2 * t, d - 2 * t, Math.max(0.2, rad - t))); return s; }
    function extrude(shape, h, mat, y, parent, cast = true) {
      const g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false, curveSegments: 8 });
      g.rotateX(-Math.PI / 2);
      return mesh(g, mat, 0, y, 0, parent, cast);
    }

    // ---------------- Peyzaj (parsel içi) ----------------
    // Kuzey parkı
    flatPoly([[-55, -96], [66, -95], [64, -52], [-57, -52]], M.lawn, 0.16, 6);
    const ring = new T.Mesh(new T.RingGeometry(14, 16.5, 64).rotateX(-Math.PI / 2), M.paving); ring.position.set(4, 0.18, -74); ring.scale.set(2.6, 1, 0.62); ring.receiveShadow = true; scene.add(ring);
    for (let i = 0; i < 34; i++) {
      const x = -50 + r() * 106, z = -94 + r() * 38;
      if (Math.abs(((x - 4) / 2.6) ** 2 + ((z + 74) / 0.62) ** 2 - 15.2 ** 2) < 70) continue;
      if (x > 44 && z < -74) continue; // otopark rampası
      tree(x, z, 7 + r() * 3, 2.4 + r(), null, 0, r() < 0.25 ? 'column' : r() < 0.15 ? 'pink' : 'round');
    }
    // Ana cadde ağaçları
    const along = (a, b, t, off) => [a[0] + (b[0] - a[0]) * t + off[0], a[1] + (b[1] - a[1]) * t + off[1]];
    for (let t = 0.05; t < 0.97; t += 0.064) { const [x, z] = along(SW, SE, t, [1.5, -6]); tree(x, z, 9, 2.8); }
    for (let t = 0.05; t < 0.95; t += 0.055) { const [x, z] = along(NE, SE, t, [-4.5, 0]); if (z > -90 && z < -74) continue; tree(x, z, 8, 2.4); }
    for (let t = 0.06; t < 0.94; t += 0.07) { const [x, z] = along(NW, SW, t, [4.5, 0]); tree(x, z, 8, 2.4, null, 0, 'column'); }

    // İç avlu (bloklar ve ticari kanatlar arasındaki artı biçimli alan)
    const HB = BS / 2, OFF = BX, IN = OFF - HB, OUT = OFF + HB; // IN = 13.5, OUT = 47.5
    flatPoly([[-IN, -OUT + 12], [IN, -OUT + 12], [IN, OUT - 12], [-IN, OUT - 12]], M.plaza, 0.12, 9);
    flatPoly([[-OUT + 12, -IN], [OUT - 12, -IN], [OUT - 12, IN], [-OUT + 12, IN]], M.plaza, 0.125, 9);
    const circ = new T.Mesh(new T.CircleGeometry(9.5, 64).rotateX(-Math.PI / 2), M.paving); circ.position.y = 0.14; circ.receiveShadow = true; scene.add(circ);
    // süs havuzu
    mesh(new T.CylinderGeometry(3.6, 3.8, 0.55, 48), M.stoneStep, 0, 0.4, 0);
    mesh(new T.CylinderGeometry(3.2, 3.2, 0.1, 48), M.water, 0, 0.64, 0, scene, false);
    const jetG = new T.CylinderGeometry(0.05, 0.12, 1.8, 6);
    for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; mesh(jetG, M.jet, Math.cos(a) * 2.2, 1.4, Math.sin(a) * 2.2, scene, false, false); }
    mesh(new T.CylinderGeometry(0.08, 0.16, 3, 8), M.jet, 0, 2.0, 0, scene, false, false);
    // beyaz membran şemsiye çatılar
    const parasolG = new T.LatheGeometry([new T.Vector2(0.35, 0), new T.Vector2(2.5, 0.45), new T.Vector2(5.2, 1.25), new T.Vector2(6.2, 1.6)], 40);
    function parasol(x, z, s = 1) {
      mesh(new T.CylinderGeometry(0.22 * s, 0.32 * s, 6 * s, 16), M.slabW, x, 3 * s, z);
      const c = mesh(parasolG, M.canvas, x, 6 * s, z, scene, true, true); c.scale.setScalar(s);
    }
    parasol(-6.5, -4.5, 1); parasol(6.5, 4.5, 0.92);
    // halka bank
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.2; const b = box(2.4, 0.45, 0.6, M.wood, Math.cos(a) * 7.6, 0.4, Math.sin(a) * 7.6); b.rotation.y = -a + Math.PI / 2; }
    // dört kolda yeşil yataklar + ağaçlar + banklar + kafe masaları
    const PINKS = 0.3;
    const umbG = new T.ConeGeometry(1.6, 0.42, 4, 1, true); umbG.rotateY(Math.PI / 4);
    function cafe(x, z, y0 = 0) {
      mesh(umbG, M.umbrella, x, y0 + 2.7, z, scene, true, false);
      mesh(new T.CylinderGeometry(0.04, 0.04, 2.5, 6), M.metal, x, y0 + 1.45, z, scene, false);
      mesh(new T.CylinderGeometry(0.5, 0.5, 0.05, 16), M.metal, x, y0 + 0.88, z, scene, false);
    }
    const lamps = [];
    function lamp(x, z, h = 6) {
      mesh(new T.CylinderGeometry(0.07, 0.1, h, 8), M.metal, x, h / 2, z, scene, false);
      mesh(new T.BoxGeometry(0.9, 0.12, 0.3), M.lampHead, x, h, z, scene, false, false);
    }
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([dx, dz]) => {
      const P = (a, b) => dx ? [dx * a, b] : [b, dz * a]; // a: kol boyunca, b: kola dik
      [-1, 1].forEach(side => {
        const b0 = side * 6.0, b1 = side * 2.6; // yatak 2.6..6 m (ortada 5.2 m yol, kenarda 7.5 m yürüyüş)
        const [x0, z0] = P(13, b1), [x1, z1] = P(33, b0);
        const cxp = (x0 + x1) / 2, czp = (z0 + z1) / 2, w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
        box(w, 0.5, d, M.planter, cxp, 0.35, czp, scene, true);
        mesh(boxGeo(w - 0.4, 0.2, d - 0.4, 6, 6), M.lawn, cxp, 0.66, czp, scene, false);
        for (let a = 15.5; a < 32; a += 5.5) { const [tx, tz] = P(a, side * 4.3); tree(tx, tz, 7 + r() * 1.5, 2.1 + r() * 0.5, null, 0.5, r() < PINKS ? 'pink' : 'round'); }
        for (let a = 16; a < 32; a += 8) { const [bx, bz] = P(a, side * 2.1); const bn = box(dx ? 2.4 : 0.6, 0.45, dx ? 0.6 : 2.4, M.wood, bx, 0.4, bz); }
        for (let a = 14.5; a < 33; a += 4.6) { const [ux, uz] = P(a, side * 10.6); cafe(ux, uz); }
        for (let a = 14; a < 34; a += 9) { const [lx, lz] = P(a, side * 7.6); lamp(lx, lz, 4.5); }
      });
    });

    // Dış cepheler boyunca kafe masaları (2082 ve 2081 tarafı)
    for (let x = -OUT + 2; x <= OUT - 2; x += 5.5) if (Math.abs(x) > 4) cafe(x, OUT + 2.8);
    for (let z = -OUT + 2; z <= OUT - 2; z += 5.5) if (Math.abs(z) > 4) cafe(OUT + 2.8, z);

    // Güney giriş meydanı: NEST totemi + bayrak direkleri + oturma + ağaçlı saksılar
    const totem = new T.Group(); totem.position.set(-22, 0, 79); totem.rotation.y = 0.55; scene.add(totem);
    box(5, 7.5, 1.1, M.navy, 0, 3.75, 0, totem);
    if (window.NEST_LOGO) {
      const lt = new T.TextureLoader().load(window.NEST_LOGO); lt.colorSpace = T.SRGBColorSpace;
      const lm = new T.MeshStandardMaterial({ map: lt, transparent: true, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.12, roughness: 0.4 });
      M.logo = lm;
      const d1 = new T.Mesh(new T.CircleGeometry(2.0, 64), lm); d1.position.set(0, 4.8, 0.57); totem.add(d1);
      const d2 = d1.clone(); d2.position.z = -0.57; d2.rotation.y = Math.PI; totem.add(d2);
    }
    for (let i = 0; i < 3; i++) mesh(new T.CylinderGeometry(0.08, 0.1, 12, 8), M.metal, -13 + i * 3.2, 6, 78.5 - i * 0.75);
    for (let i = 0; i < 5; i++) box(4, 0.5, 0.7, M.wood, 4 + i * 7, 0.4, 80);
    [[-42, 62], [-8, 64], [24, 64], [42, 70]].forEach(([x, z]) => { box(6, 0.55, 6, M.planter, x, 0.35, z); mesh(boxGeo(5.6, 0.2, 5.6, 6, 6), M.lawn, x, 0.68, z, scene, false); tree(x, z, 8, 2.6, null, 0.6, r() < 0.5 ? 'pink' : 'round'); });

    // Otopark girişi: 2081. Cadde (kuzeydoğu)
    const ramp = new T.Group(); ramp.position.set(55.5, 0, -82); ramp.rotation.y = -0.07; scene.add(ramp);
    box(16, 0.2, 7, M.dark, 0, 0.12, 0, ramp, false);
    box(16, 1.1, 0.35, M.slab, 0, 0.6, 3.7, ramp); box(16, 1.1, 0.35, M.slab, 0, 0.6, -3.7, ramp);
    box(6, 0.35, 8.2, M.slab, -6, 3.6, 0, ramp);
    box(0.3, 3.5, 0.3, M.metal, -3.2, 1.8, 3.8, ramp); box(0.3, 3.5, 0.3, M.metal, -3.2, 1.8, -3.8, ramp);
    const sign = mesh(new T.PlaneGeometry(1.4, 1.4), M.sign, 7.9, 2.6, 4.2, ramp, false); sign.rotation.y = Math.PI / 2;
    mesh(new T.CylinderGeometry(0.06, 0.06, 2.2, 6), M.metal, 7.9, 1.1, 4.2, ramp, false);

    // sokak aydınlatması
    for (let t = 0.08; t < 0.95; t += 0.12) { const [x, z] = along(SW, SE, t, [0, -1.5]); lamp(x, z, 7); }
    for (let t = 0.08; t < 0.95; t += 0.12) { const [x, z] = along(NE, SE, t, [-1.5, 0]); lamp(x, z, 7); }

    // ---------------- Ticari kanatlar (bloklar arası tek katlı, ortasında avlu geçidi) ----------------
    function wing(cx0, cz0, alongX) {
      const g = new T.Group(); g.position.set(cx0, BASE, cz0); g.rotation.y = alongX ? 0 : Math.PI / 2; scene.add(g); g.updateMatrixWorld(true);
      const len = IN * 2, half = (len - 7) / 2, dep = 12;
      [-1, 1].forEach(s => {
        const x = s * (3.5 + half / 2);
        mesh(boxGeo(half, GF - 0.55, dep - 1.6, 14, GF - 0.55), M.retail, x, (GF - 0.55) / 2, 0, g);
        box(half + 0.4, 0.55, dep + 0.2, M.slabW, x, GF - 0.28, 0, g);
        box(half + 2, 0.22, dep + 2.6, M.slabW, x, GF - 0.85, 0, g, true, 4);
        mesh(boxGeo(half - 1.2, 0.3, dep - 1.4, 5, 5), M.lawn, x, GF + 0.1, 0, g, false);
        push(inst.hedge, g, x, GF + 0.35, dep / 2 - 0.35, half - 0.4, 0.45, 0.5);
        push(inst.hedge, g, x, GF + 0.35, -dep / 2 + 0.35, half - 0.4, 0.45, 0.5);
      });
      // geçit üstü kiriş + "AVLU" girişi
      box(7.6, 0.8, dep + 0.2, M.slabW, 0, GF - 0.4, 0, g);
    }
    wing(0, -OUT + 6, true); wing(0, OUT - 6, true); wing(-OUT + 6, 0, false); wing(OUT - 6, 0, false);

    // ---------------- Bloklar ----------------
    const blockGroups = {};
    const labelAnchors = [];
    BLOCKS.forEach((b, bi) => {
      const g = new T.Group(); g.position.set(b.x, BASE, b.z); g.rotation.y = b.ry; g.userData.block = b.name;
      scene.add(g); g.updateMatrixWorld(true); blockGroups[b.name] = g;

      // Zemin kat: çift yükseklik vitrin, beyaz bant, saçak
      extrude(rrect(BS - 1.8, BS - 1.8, RAD - 0.9), GF - 0.55, M.retailX, 0, g);
      extrude(rrect(BS + 0.4, BS + 0.4, RAD + 0.2), 0.55, M.slabW, GF - 0.55, g);
      extrude(rrect(BS + 2.6, BS + 2.6, RAD + 1.3), 0.22, M.slabW, GF - 1.0, g);
      // ofis lobisi girişi (avlu cephesi ortası)
      box(9, GF - 1.1, 0.3, M.band, 0, (GF - 1.1) / 2, HB - 0.75, g);
      mesh(boxGeo(7.8, GF - 1.8, 0.2, 1.95, GF - 1.8), M.glass, 0, (GF - 1.8) / 2 + 0.1, HB - 0.6, g);

      // 1.–6. katlar: ofis — çevresel balkonlu beyaz döşeme bantları
      for (let i = 0; i <= N_OFF; i++) {
        const y0 = GF + i * FH;
        extrude(rrect(BS + 1.6, BS + 1.6, RAD + 0.8), 0.42, M.slabW, y0, g);
        extrude(rring(BS + 1.4, BS + 1.4, RAD + 0.7, 0.08), 1.05, M.railing, y0 + 0.42, g, false);
        if (i === N_OFF) break; // son döşeme = etkinlik terası zemini
        const gh = FH - 0.42;
        extrude(rrect(BS - 2 * GLI, BS - 2 * GLI, RAD - GLI + 0.6), gh, M.glassX, y0 + 0.42, g);
        // kayıtlar ve beyaz ayaklar
        const half = BS / 2 - GLI, sp = 1.7;
        for (let t = -half + RAD; t <= half - RAD + 0.01; t += sp) {
          const k = Math.round((t + half) / sp);
          const big = k % 3 === 0;
          const sx = big ? 0.45 : 0.1, sz = big ? 0.45 : 0.22, list = big ? inst.pier : inst.mull;
          push(list, g, t, y0 + 0.42 + gh / 2, half + sz / 2, sx, gh, sz);
          push(list, g, t, y0 + 0.42 + gh / 2, -half - sz / 2, sx, gh, sz);
          push(list, g, half + sz / 2, y0 + 0.42 + gh / 2, t, sz, gh, sx);
          push(list, g, -half - sz / 2, y0 + 0.42 + gh / 2, t, sz, gh, sx);
        }
        // balkonlarda saksı bitkileri (seyrek)
        if (r() < 0.8) for (let k = 0; k < 3; k++) { const t = (r() - 0.5) * (BS - 10); push(inst.hedge, g, t, y0 + 0.75, HB + 0.25, 1.6, 0.6, 0.5); }
      }

      // 7. kat: etkinlik terası — kapalı salon (arka şerit) + açık teras (avluya bakan)
      const yT = GF + N_OFF * FH + 0.42;
      const hallH = FH + 0.6;
      mesh(boxGeo(BS - 1.6, hallH, 11.4, 12.8, FH * 4), M.glass, 0, yT + hallH / 2, -HB + 0.8 + 5.7, g);
      for (let x = -HB + 1.2; x <= HB - 1.2; x += 3.2) push(inst.mull, g, x, yT + hallH / 2, -HB + 0.8 + 11.4 + 0.08, 0.12, hallH, 0.16);
      box(BS + 0.8, 0.5, 13.2, M.slabW, 0, yT + hallH + 0.25, -HB + 6.2, g);
      box(10, hallH + 0.5, 10, M.slabW, 0, yT + (hallH + 0.5) / 2, 0, g); // çekirdek / teras girişi
      mesh(boxGeo(4.2, 2.6, 0.12, 1.05, 2.6), M.glass, 0, yT + 1.3, 5.04, g);
      // teras zemini: tamamı ahşap deck, kenarlarda çiçeklikler
      mesh(boxGeo(BS - 1.4, 0.12, 22, 3, 3), M.wood, 0, yT + 0.06, 5.9, g, false);
      push(inst.hedge, g, 0, yT + 0.45, HB - 0.3, BS - 6, 0.8, 0.7);
      push(inst.hedge, g, -HB + 0.4, yT + 0.45, 6, 0.7, 0.8, 20);
      push(inst.hedge, g, HB - 0.4, yT + 0.45, 6, 0.7, 0.8, 20);
      tree(-15, 15, 3.4, 1.1, g, yT + 0.2, 'pink'); tree(15, 15, 3.4, 1.1, g, yT + 0.2, 'pink');
      // sahne + LED ekran (batı kanadı, seyirciye dönük)
      box(6, 0.7, 10, M.stage, -12.6, yT + 0.47, 10.5, g);
      box(0.4, 4.4, 8.4, M.metal, -15.7, yT + 2.9, 10.5, g);
      mesh(new T.PlaneGeometry(7.6, 3.6), M.screen, -15.45, yT + 3.1, 10.5, g, false, false).rotation.y = Math.PI / 2;
      for (const sz of [5.8, 15.2]) { box(0.6, 2.4, 0.6, M.mull, -14.6, yT + 1.92, sz, g); } // hoparlörler
      // seyirci sandalyeleri (beyaz, sahneye dönük)
      for (let x = -7.6; x <= 3.5; x += 1.25) for (let z = 6.2; z <= 15.6; z += 0.85) {
        if (Math.abs(z - 10.9) < 0.6) continue; // orta koridor
        push(inst.pier, g, x, yT + 0.58, z, 0.48, 0.9, 0.46);
        push(inst.pier, g, x + 0.24, yT + 1.0, z, 0.06, 0.6, 0.46);
      }
      // beyaz pagoda çadırlar (seyirci alanı üstü)
      for (const [tx, tz] of [[-4.6, 8.4], [-4.6, 13.6], [1.6, 8.4], [1.6, 13.6]]) {
        const tn = mesh(new T.ConeGeometry(3.9, 2.2, 4, 1, true), M.canvas, tx, yT + 4.4, tz, g, true, true); tn.rotation.y = Math.PI / 4;
        for (const [dx, dz] of [[-2.7, -2.5], [2.7, -2.5], [-2.7, 2.5], [2.7, 2.5]]) box(0.12, 3.3, 0.12, M.metal, tx + dx, yT + 1.7, tz + dz, g, false);
      }
      // bar (çekirdeğin doğu yüzü) + yüksek kokteyl masaları
      box(1.1, 1.15, 7, M.bar, 6.4, yT + 0.68, 0, g);
      box(1.3, 0.08, 7.2, M.slabW, 6.4, yT + 1.29, 0, g);
      for (const [cx, cz] of [[9.5, -3], [13, -3], [9.5, 1], [13, 1], [11.3, 4.4], [14.8, 4.4], [8.3, 8], [7.6, 13.5]]) {
        mesh(new T.CylinderGeometry(0.05, 0.05, 1.1, 6), M.metal, cx, yT + 0.65, cz, g, false);
        mesh(new T.CylinderGeometry(0.42, 0.42, 0.05, 14), M.slabW, cx, yT + 1.2, cz, g, true);
      }
      // lounge oturma grupları (doğu kanadı ön kısım)
      for (const [lx, lz] of [[12.5, 9.5], [12.5, 14]]) {
        box(3.4, 0.45, 0.9, M.sofa, lx, yT + 0.35, lz - 1.3, g); box(3.4, 0.45, 0.9, M.sofa, lx, yT + 0.35, lz + 1.3, g);
        box(1.4, 0.35, 0.9, M.wood, lx, yT + 0.3, lz, g);
      }
      // ışık zincirleri: direkler arası sarkık ampul dizileri
      const poles = [[-16, -4], [-16, 4.4], [5.8, -4.6], [16, -4.6], [16, 5.4], [16, 16], [5.8, 16.4], [-9, 16.4]];
      for (const [px, pz] of poles) box(0.12, 4.6, 0.12, M.metal, px, yT + 2.3, pz, g, false);
      const lines = [[0, 1], [2, 3], [3, 4], [4, 5], [5, 6], [2, 4], [3, 5], [6, 4], [2, 6]];
      for (const [i, j] of lines) {
        const [x1, z1] = poles[i], [x2, z2] = poles[j];
        const n = Math.max(6, Math.round(Math.hypot(x2 - x1, z2 - z1) / 0.9));
        for (let k = 1; k < n; k++) {
          const t = k / n, sag = Math.sin(Math.PI * t) * 0.9;
          push(inst.bulb, g, x1 + (x2 - x1) * t, yT + 4.5 - sag, z1 + (z2 - z1) * t, 0.13, 0.13, 0.13);
        }
      }
      // çatı: güneş panelleri + teknik hacim
      const yR = yT + hallH + 0.5;
      box(BS + 0.8, 0.9, 0.2, M.slabW, 0, yR + 0.45, -HB - 0.2, g);
      box(7, 2.6, 4, M.mech, HB - 5, yR + 1.3, -HB + 4, g);
      for (let x = -HB + 2; x < HB - 9; x += 2.3) for (let z = -HB + 1.6; z < -HB + 11; z += 1.9) {
        const p = mesh(new T.BoxGeometry(2.0, 0.06, 1.1), M.pv, x, yR + 0.5, z, g, true, false); p.rotation.x = -0.3;
      }
      // blok tabelası (lobi üstü, avlu cephesi)
      const lc = document.createElement('canvas'); lc.width = 256; lc.height = 128;
      const lx = lc.getContext('2d'); lx.fillStyle = '#0c2550'; lx.font = '700 64px Montserrat, Arial'; lx.textAlign = 'center'; lx.textBaseline = 'middle'; lx.fillText('NEST ' + b.name, 128, 66);
      const lt = new T.CanvasTexture(lc); lt.colorSpace = T.SRGBColorSpace;
      const lm = new T.MeshStandardMaterial({ map: lt, transparent: true, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.3 });
      mesh(new T.PlaneGeometry(3.6, 1.8), lm, 0, GF - 0.28, HB + 0.22, g, false, false);
      M['sign' + b.name] = lm;

      labelAnchors.push({ name: b.name + ' BLOK', block: b.name, pos: new T.Vector3(0, yR + 6, 0).applyMatrix4(g.matrixWorld) });
    });

    // ---------------- Instanced aktarım ----------------
    function flush(list, geo, mat, cast = true, cols = null) {
      if (!list.length) return null;
      const im = new T.InstancedMesh(geo, mat, list.length);
      list.forEach((m, i) => im.setMatrixAt(i, m));
      if (cols) cols.forEach((c, i) => im.setColorAt(i, c));
      im.castShadow = cast; im.receiveShadow = true; scene.add(im); return im;
    }
    flush(inst.fin, new T.BoxGeometry(1, 1, 1), M.fin);
    flush(inst.trunk, new T.CylinderGeometry(0.6, 1, 1, 7), M.trunk);
    flush(inst.blob, new T.SphereGeometry(1, 14, 10), M.canopy, true, inst.blobCol);
    flush(inst.hedge, boxGeo(1, 1, 1, 0.5, 0.5), M.hedge);
    flush(inst.mull, new T.BoxGeometry(1, 1, 1), M.mull);
    flush(inst.pier, new T.BoxGeometry(1, 1, 1), M.slabW);
    flush(inst.bulb, new T.SphereGeometry(1, 8, 6), M.bulb, false);

    // ---------------- Etiketler ----------------
    const labelsEl = opts.labels || null;
    if (labelsEl) labelAnchors.forEach(a => {
      const d = document.createElement('div'); d.className = 'label3d'; d.textContent = a.name;
      labelsEl.appendChild(d); a.el = d;
    });

    // ---------------- Blok vurgusu + tıklama ----------------
    const hlMat = new T.LineBasicMaterial({ color: '#4fb3ff', transparent: true, opacity: 0.95 });
    let highlight = null;
    function highlightBlock(name) {
      if (highlight) { scene.remove(highlight); highlight = null; }
      if (!name || !blockGroups[name]) return;
      const g = blockGroups[name];
      const geo = new T.EdgesGeometry(new T.BoxGeometry(BS + 2.4, GF + N * FH + 1.4, BS + 2.4));
      highlight = new T.LineSegments(geo, hlMat);
      highlight.position.set(0, (GF + N * FH) / 2 + 0.6, 0);
      g.add(highlight);
    }
    const ray = new T.Raycaster(), ndc = new T.Vector2();
    let downAt = null;
    canvas.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
    canvas.addEventListener('pointerup', e => {
      if (!downAt || !opts.onBlockClick) return;
      if (Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
      const rc = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - rc.left) / rc.width) * 2 - 1, -((e.clientY - rc.top) / rc.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(Object.values(blockGroups), true);
      if (hits.length) {
        let o = hits[0].object; while (o && !o.userData.block) o = o.parent;
        if (o) { highlightBlock(o.userData.block); opts.onBlockClick(o.userData.block); }
      }
    });

    // ---------------- Kamera ----------------
    let anim = null;
    function setView(k, instant) {
      const v = VIEWS[k]; if (!v) return;
      const p1 = new T.Vector3(...v.p), t1 = new T.Vector3(...v.t);
      if (instant) { anim = null; camera.position.copy(p1); controls.target.copy(t1); controls.update(); return; }
      anim = { p0: camera.position.clone(), t0: controls.target.clone(), p1, t1, s: performance.now() };
    }
    setView(opts.view || 'aerial', true);
    controls.autoRotate = !!opts.autoRotate;
    if (opts.interactive === false) { controls.enableZoom = false; controls.enablePan = false; controls.enableRotate = false; }

    // ---------------- Gece / gündüz ----------------
    let night = false;
    function setNight(n) {
      night = n;
      const u = skyMat.uniforms;
      u.zenith.value.set(n ? '#050b18' : '#5d8fc4'); u.horizon.value.set(n ? '#1a2840' : '#dfe7ec');
      u.groundC.value.set(n ? '#0b0d10' : '#c9cdc9'); u.sunAmt.value = n ? 0 : 1;
      scene.environment = n ? envNight : envDay;
      scene.fog.color.set(n ? '#121b2b' : '#d9e1e6');
      hemi.intensity = n ? 0.12 : 0.35;
      sun.intensity = n ? 0.25 : 3.1; sun.color.set(n ? '#9db3ff' : '#fff0db');
      M.glass.emissiveIntensity = n ? 1.1 : 0;
      M.retail.emissiveIntensity = n ? 1.6 : 0.35;
      M.glassX.emissiveIntensity = n ? 1.1 : 0;
      M.retailX.emissiveIntensity = n ? 1.6 : 0.35;
      M.canvas.emissiveIntensity = n ? 0.5 : 0;
      M.bulb.emissiveIntensity = n ? 5 : 0.6;
      M.screen.emissiveIntensity = n ? 1.4 : 0.8;
      M.office.emissiveIntensity = n ? 0.7 : 0;
      M.facade.forEach(m => m.emissiveIntensity = n ? 0.9 : 0);
      M.lampHead.emissiveIntensity = n ? 4 : 0;
      M.sign.emissiveIntensity = n ? 1.2 : 0.1;
      if (M.logo) M.logo.emissiveIntensity = n ? 0.8 : 0.12;
      BLOCKS.forEach(b => M['sign' + b.name].emissiveIntensity = n ? 1.5 : 0.3);
      M.water.color.set(n ? '#0f2230' : '#203a46');
      renderer.toneMappingExposure = n ? 1.15 : 0.95;
    }

    // ---------------- Döngü ----------------
    function resize() {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false); camera.aspect = w / h;
      if (opts.shiftX && w > 760) camera.setViewOffset(w, h, -w * opts.shiftX, 0, w, h); else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize); resize();
    let visible = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(canvas);
    const v3 = new T.Vector3();
    function frame(now) {
      requestAnimationFrame(frame);
      if (!visible) return;
      if (anim) {
        const k = Math.min(1, (now - anim.s) / 1700), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        camera.position.lerpVectors(anim.p0, anim.p1, e); controls.target.lerpVectors(anim.t0, anim.t1, e);
        if (k >= 1) anim = null;
      }
      controls.update();
      renderer.render(scene, camera);
      if (labelsEl) {
        const w = canvas.clientWidth, h = canvas.clientHeight;
        labelAnchors.forEach(a => {
          v3.copy(a.pos).project(camera);
          const vis = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05 && camera.position.distanceTo(a.pos) > 28;
          a.el.style.display = vis ? 'block' : 'none';
          a.el.style.left = ((v3.x + 1) / 2 * w) + 'px'; a.el.style.top = ((1 - v3.y) / 2 * h) + 'px';
        });
      }
    }
    requestAnimationFrame(frame);

    function capture(w, h, type = 'image/jpeg', q = 0.9) {
      const pr = renderer.getPixelRatio();
      renderer.setPixelRatio(1); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix();
      controls.update(); renderer.render(scene, camera);
      const url = renderer.domElement.toDataURL(type, q);
      renderer.setPixelRatio(pr); resize();
      return url;
    }

    // Fotoğraf modu için güneş/gökyüzü ayarı (yalnızca görsel üretiminde kullanılır)
    function setSun(o) {
      const d = new T.Vector3().setFromSphericalCoords(1, T.MathUtils.degToRad(90 - o.elev), T.MathUtils.degToRad(o.az));
      sunDir.copy(d); skyMat.uniforms.sunDir.value.copy(d);
      sun.position.copy(d).multiplyScalar(260);
      if (o.color) sun.color.set(o.color);
      if (o.intensity != null) sun.intensity = o.intensity;
      if (o.hemi != null) hemi.intensity = o.hemi;
      if (o.zenith) skyMat.uniforms.zenith.value.set(o.zenith);
      if (o.horizon) skyMat.uniforms.horizon.value.set(o.horizon);
      if (o.fog) scene.fog.color.set(o.fog);
      if (o.exposure != null) renderer.toneMappingExposure = o.exposure;
      if (!night) scene.environment = envFrom(o.envZenith || o.zenith || '#5d8fc4', o.envHorizon || o.horizon || '#dfe7ec', o.envGround || '#8f8f86', 0.6);
    }

    return {
      setView, setNight, highlightBlock, capture, resize, setSun, materials: M,
      isNight: () => night,
      setAutoRotate: v => { controls.autoRotate = v; },
      goto: (p, t) => { anim = null; camera.position.set(...p); controls.target.set(...t); controls.update(); },
      views: VIEWS, camera, controls, scene, renderer,
    };
  }

  window.NEST3D = { create, VIEWS, DIM: { BS, GF, FH, N } };
})();
