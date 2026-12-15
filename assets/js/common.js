/* NEST — ortak site davranışları: menü, alt bilgi, sunum modu, animasyonlar */
(function () {
  const PAGES = [
    { href: 'index.html', label: 'Anasayfa' },
    { href: 'hakkinda.html', label: 'Hakkında' },
    { href: 'planlar.html', label: 'Proje Planları' },
    { href: 'iletisim.html', label: 'İletişim' },
  ];
  const here = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  const pageIdx = Math.max(0, PAGES.findIndex(p => p.href === here));

  // Ortak veriler (sayfalarda kullanılır)
  window.NEST_DATA = {
    location: [
      { name: 'Mahall Ankara', km: '750 m', mode: 'Yürüyerek 11 dk' },
      { name: 'TOBB İkiz Kuleleri', km: '800 m', mode: 'Yürüyerek 11 dk' },
      { name: 'Bilkent Metro İstasyonu (M2)', km: '1,1 km', mode: 'Yürüyerek 15 dk' },
      { name: 'ODTÜ', km: '5,0 km', mode: 'Araçla ~6 dk' },
      { name: 'Armada AVM', km: '5,4 km', mode: 'Araçla ~7 dk' },
      { name: 'Ankara YHT Garı', km: '10,0 km', mode: 'Araçla ~11 dk' },
      { name: 'Kızılay Meydanı', km: '10,1 km', mode: 'Araçla ~14 dk' },
      { name: 'Esenboğa Havalimanı', km: '40 km', mode: 'Araçla ~31 dk' },
    ],
  };

  // Şematik konum haritası (Google Haritalar'daki çevreye göre çizildi)
  window.NEST_LOCMAP = function () {
    return `<svg viewBox="0 0 800 520" role="img" aria-label="NEST şematik konum haritası">
      <rect width="800" height="520" fill="#eef2f5"/>
      <path d="M0,0 H800 V60 L0,235 Z" fill="#dfe9d6"/>
      <text x="150" y="60" font-size="13" fill="#5d7a47" font-weight="700" font-family="Montserrat">MİLLET BAHÇESİ / YEŞİL ALAN</text>
      <g fill="#e3e8ed" stroke="#d5dce3">
        <rect x="430" y="200" width="250" height="140" rx="6" transform="rotate(-8 555 270)"/>
        <rect x="140" y="270" width="150" height="90" rx="6"/><rect x="420" y="400" width="110" height="40" rx="6"/>
        <rect x="200" y="395" width="120" height="50" rx="6"/><rect x="560" y="380" width="200" height="50" rx="6"/>
      </g>
      <g fill="none" stroke-linecap="round">
        <path d="M-10,252 L810,66" stroke="#cfd6de" stroke-width="22"/><path d="M-10,252 L810,66" stroke="#fff" stroke-width="18"/>
        <path d="M-10,478 L810,458" stroke="#cfd6de" stroke-width="32"/><path d="M-10,478 L810,458" stroke="#fbe6b0" stroke-width="28"/>
        <path d="M130,362 C260,350 330,352 392,372 S560,392 650,380" stroke="#fff" stroke-width="10"/>
        <path d="M392,190 L392,470" stroke="#fff" stroke-width="9"/>
        <path d="M330,215 L330,470" stroke="#fff" stroke-width="7"/>
        <path d="M700,90 L705,470" stroke="#fff" stroke-width="9"/>
      </g>
      <g font-family="Montserrat" font-size="11.5" font-weight="700" fill="#6b7787">
        <text transform="translate(560,128) rotate(-12.8)">SAKIP SABANCI BLV.</text>
        <text x="40" y="500">ESKİŞEHİR YOLU (D200 · DUMLUPINAR BLV.)</text>
        <text x="200" y="380">2082. CADDE</text>
        <text transform="translate(406,300) rotate(90)">2081. CADDE</text>
        <text transform="translate(320,300) rotate(-90)" text-anchor="middle" font-size="10">PARK İÇİ YOL</text>
      </g>
      <circle cx="360" cy="290" r="210" fill="rgba(22,103,168,.06)" stroke="#1667a8" stroke-dasharray="6 6" stroke-width="1.5"/>
      <text x="360" y="72" text-anchor="middle" font-size="11" fill="#1667a8" font-family="Manrope" font-weight="700">≈ 500 m yürüme çemberi</text>
      <polygon points="335,232 388,233 384,352 332,344" fill="#0c2550"/>
      <text x="360" y="296" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="Montserrat">NEST</text>
      <g font-family="Manrope" font-size="12.5" font-weight="700" fill="#142033">
        <g transform="translate(275,440)"><circle r="7" fill="#1667a8"/><text x="12" y="4">Mahall Ankara</text></g>
        <g transform="translate(440,420)"><circle r="7" fill="#1667a8"/><text x="12" y="4">Turkcell Plaza</text></g>
        <g transform="translate(560,355)"><circle r="7" fill="#1667a8"/><text x="12" y="4">TOBB İkiz Kuleleri</text></g>
        <g transform="translate(725,488)"><circle r="11" fill="#c8102e"/><text x="0" y="4.5" fill="#fff" text-anchor="middle" font-size="12">M</text><text x="-14" y="-14" text-anchor="end">Bilkent Metro (M2)</text></g>
        <g transform="translate(150,455)"><circle r="7" fill="#1667a8"/><text x="12" y="4">ODTÜ Bilim ve İnovasyon Mrk.</text></g>
      </g>
      <g font-family="Montserrat" font-size="11.5" font-weight="700">
        <rect x="610" y="150" width="176" height="56" rx="8" fill="#0c2550"/>
        <text x="624" y="172" fill="#fff">Kızılay · YHT Garı →</text><text x="624" y="192" fill="#9fd0f5" font-size="10.5">~10 km · Araçla ~14 dk</text>
        <rect x="610" y="20" width="176" height="34" rx="8" fill="#0c2550"/>
        <text x="624" y="42" fill="#fff">Esenboğa Havalimanı ↗</text>
      </g>
      <g transform="translate(40,40)"><path d="M0,-16 L8,8 L0,3 L-8,8Z" fill="#0c2550"/><text y="24" text-anchor="middle" font-size="11" font-weight="800" fill="#0c2550" font-family="Montserrat">K</text></g>
    </svg>`;
  };

  // ---------- Header ----------
  const header = document.createElement('header');
  header.className = 'site-header';
  header.innerHTML = `
    <div class="container">
      <a class="brand" href="index.html" aria-label="NEST Anasayfa">
        <img src="assets/img/nest-logo.png" alt="NEST logosu">
        <span><b>NEST</b><small>OFFICE &amp; RETAIL CENTER</small></span>
      </a>
      <button class="menu-toggle" aria-label="Menü">☰</button>
      <nav class="nav">
        ${PAGES.map((p, i) => `<a href="${p.href}" class="${i === pageIdx ? 'active' : ''}">${p.label}</a>`).join('')}
        <button class="present-btn" type="button" title="Sunum modu (bölümler arasında ok tuşlarıyla ilerleyin)">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>Sunum Modu
        </button>
      </nav>
    </div>`;
  document.body.prepend(header);
  const nav = header.querySelector('.nav');
  header.querySelector('.menu-toggle').onclick = () => nav.classList.toggle('open');
  const onScroll = () => header.classList.toggle('solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ---------- Footer ----------
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="container">
      <div class="fgrid">
        <div>
          <a class="brand" href="index.html"><img src="assets/img/nest-logo.png" alt=""><span><b>NEST</b><small>OFFICE &amp; RETAIL CENTER</small></span></a>
          <p style="margin-top:18px;max-width:380px">Çankaya'nın merkezinde ofis, alışveriş ve yeşil yaşamı bir araya getiren karma kullanımlı proje.</p>
        </div>
        <div>
          <h4>Sayfalar</h4>
          <ul>${PAGES.map(p => `<li><a href="${p.href}">${p.label}</a></li>`).join('')}</ul>
        </div>
        <div>
          <h4>Konum</h4>
          <p>Mustafa Kemal Mah. (Tapu: Lodumu)<br>2081. Cadde, Çankaya / Ankara<br>Ada 28293 · Parsel 1</p>
        </div>
      </div>
      <div class="copy"><span>© 2026 NEST Office &amp; Retail Center</span><span>Gayrimenkul Değerleme ve Yönetimi — Proje Sunumu</span></div>
    </div>`;
  document.body.appendChild(footer);

  // ---------- Reveal animasyonları ----------
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12 }) : null;
  document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  // ---------- Sunum modu ----------
  const bar = document.createElement('div');
  bar.className = 'present-bar';
  bar.innerHTML = `<button data-a="prev" title="Önceki (←)">‹</button><span id="pb-label"></span><button data-a="next" title="Sonraki (→)">›</button><button data-a="exit" title="Sunumdan çık (Esc)">✕</button>`;
  document.body.appendChild(bar);
  const label = bar.querySelector('#pb-label');
  const sections = () => [...document.querySelectorAll('main > section, main > .hero')];
  const current = () => { let i = 0; sections().forEach((el, k) => { if (el.getBoundingClientRect().top < window.innerHeight * 0.45) i = k; }); return i; };
  function updateLabel() {
    const s = sections();
    label.innerHTML = `${PAGES[pageIdx].label}<small>Bölüm ${current() + 1} / ${s.length} · Sayfa ${pageIdx + 1} / ${PAGES.length}</small>`;
  }
  function setPresent(on) {
    document.body.classList.toggle('present', on);
    sessionStorage.setItem('nestPresent', on ? '1' : '');
    if (on) updateLabel();
  }
  function step(d) {
    const s = sections(), i = current() + d;
    if (i < 0) { if (pageIdx > 0) location.href = PAGES[pageIdx - 1].href + '#son'; return; }
    if (i >= s.length) { if (pageIdx < PAGES.length - 1) location.href = PAGES[pageIdx + 1].href; return; }
    s[i].scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(updateLabel, 700);
  }
  bar.onclick = e => {
    const a = e.target.closest('button')?.dataset.a;
    if (a === 'prev') step(-1); else if (a === 'next') step(1); else if (a === 'exit') setPresent(false);
  };
  header.querySelector('.present-btn').onclick = () => { setPresent(true); nav.classList.remove('open'); const s = sections(); s[current()].scrollIntoView({ behavior: 'smooth' }); };
  document.addEventListener('keydown', e => {
    if (!document.body.classList.contains('present')) return;
    if (/input|textarea|select/i.test(document.activeElement?.tagName || '')) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); step(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (e.key === 'Escape') setPresent(false);
  });
  window.addEventListener('scroll', () => { if (document.body.classList.contains('present')) updateLabel(); }, { passive: true });
  if (sessionStorage.getItem('nestPresent') === '1') {
    setPresent(true);
    if (location.hash === '#son') setTimeout(() => { const s = sections(); s[s.length - 1].scrollIntoView(); updateLabel(); }, 60);
  }

  // ---------- Lightbox (galeri ve tanıtım görselleri) ----------
  window.NEST_LIGHTBOX = function (items) {
    let lb = document.querySelector('.lightbox');
    if (!lb) {
      lb = document.createElement('div'); lb.className = 'lightbox';
      lb.innerHTML = `<button class="lb-close" aria-label="Kapat">✕</button><button class="lb-prev" aria-label="Önceki">‹</button><img alt=""><div class="lb-cap"><b></b><span></span></div><button class="lb-next" aria-label="Sonraki">›</button>`;
      document.body.appendChild(lb);
    }
    let idx = 0;
    const img = lb.querySelector('img'), cb = lb.querySelector('.lb-cap b'), cs = lb.querySelector('.lb-cap span');
    const show = i => { idx = (i + items.length) % items.length; const it = items[idx]; img.src = it.src; cb.textContent = it.title; cs.textContent = it.cat || ''; };
    lb.querySelector('.lb-close').onclick = () => lb.classList.remove('open');
    lb.querySelector('.lb-prev').onclick = () => show(idx - 1);
    lb.querySelector('.lb-next').onclick = () => show(idx + 1);
    lb.onclick = e => { if (e.target === lb) lb.classList.remove('open'); };
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      e.stopImmediatePropagation();
      if (e.key === 'Escape') lb.classList.remove('open');
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    }, true);
    return { open: i => { show(i); lb.classList.add('open'); } };
  };
})();
