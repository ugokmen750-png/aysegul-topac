(() => {
  // Açık / koyu mod: varsayılan açık (renkli). Seçim tarayıcıda saklanır; ilk boyamadan önce js/tema.js uygular.
  const tema = document.querySelector('.hd__tema');
  if (tema) {
    const kok = document.documentElement;
    const renkli = document.getElementById('tema-renkli');
    const meta = document.querySelector('meta[name="theme-color"]');
    const uygula = (koyu) => {
      kok.dataset.tema = koyu ? 'koyu' : 'acik';
      if (renkli) renkli.media = koyu ? 'not all' : 'all';
      if (meta) meta.content = koyu ? '#110e1d' : '#fff7ea';
      tema.setAttribute('aria-label', koyu ? 'Açık moda geç' : 'Koyu moda geç');
      tema.title = koyu ? 'Açık mod' : 'Koyu mod';
    };
    uygula(kok.dataset.tema === 'koyu');
    tema.hidden = false;
    tema.addEventListener('click', () => {
      const koyu = kok.dataset.tema !== 'koyu';
      // Renkler tek seferde değişsin: geçiş anında animasyonlar kapatılır (yoksa kartlar eski renkte takılabiliyor).
      kok.classList.add('tema-gecis');
      uygula(koyu);
      setTimeout(() => kok.classList.remove('tema-gecis'), 80);
      try { localStorage.setItem('tema', koyu ? 'koyu' : 'acik'); } catch { /* gizli sekme: seçim yalnız bu sayfada geçerli */ }
    });
  }

  // Mobil menü
  const hd = document.querySelector('.hd');
  const btn = document.querySelector('.hd__btn');
  if (hd && btn) {
    btn.addEventListener('click', () => {
      const open = hd.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
      btn.textContent = open ? 'Kapat' : 'Menü';
    });
    // Sayfa içi bağlantıya (İletişim) basılınca açık menü kapanır.
    hd.querySelectorAll('.hd__nav a[href^="#"]').forEach((a) => a.addEventListener('click', () => {
      hd.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      btn.textContent = 'Menü';
    }));
  }

  // Üst bant: sayfa kayınca alt çizgi
  if (hd) {
    const stuck = () => hd.classList.toggle('is-stuck', window.scrollY > 8);
    stuck();
    window.addEventListener('scroll', stuck, { passive: true });
  }

  // Yatay raf okları
  const raf = document.getElementById('raf');
  if (raf) {
    document.querySelectorAll('.arr').forEach((b) =>
      b.addEventListener('click', () => {
        const step = raf.firstElementChild.getBoundingClientRect().width + 24;
        raf.scrollBy({ left: step * 2 * Number(b.dataset.dir), behavior: 'smooth' });
      }),
    );
  }

  // Etkinlik bandı: tarihi geçince kendiliğinden gizlenir
  document.querySelectorAll('.ev[data-until]').forEach((el) => {
    const until = new Date(el.dataset.until + 'T23:59:59');
    if (Date.now() > until.getTime()) el.hidden = true;
  });

  // Ortak kitaplar süzgeci
  const list = document.getElementById('ok');
  if (!list) return;
  const items = [...list.children];
  const q = document.getElementById('q');
  const y = document.getElementById('y');
  const p = document.getElementById('p');
  const n = document.getElementById('n');
  const none = document.getElementById('none');
  const chips = [...document.querySelectorAll('.chip')];
  let type = 'hepsi';

  const apply = () => {
    const term = q.value.trim().toLocaleLowerCase('tr');
    let shown = 0;
    for (const li of items) {
      const ok =
        (type === 'hepsi' || li.dataset.t.split(' ').includes(type)) &&
        (!y.value || li.dataset.y === y.value) &&
        (!p.value || li.dataset.p === p.value) &&
        (!term || li.dataset.q.includes(term));
      li.hidden = !ok;
      if (ok) shown++;
    }
    n.textContent = shown === items.length ? `${shown} kitap` : `${items.length} kitaptan ${shown} tanesi gösteriliyor`;
    none.hidden = shown !== 0;
  };

  chips.forEach((c) =>
    c.addEventListener('click', () => {
      type = c.dataset.t;
      chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
      apply();
    }),
  );
  q.addEventListener('input', apply);
  y.addEventListener('change', apply);
  p.addEventListener('change', apply);
  document.getElementById('flt').addEventListener('submit', (e) => e.preventDefault());
})();
