// Statik site üretici: `node src/build.mjs` → public/
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { site, event, cats, books, upcoming, albums, awards, press, quotes, timeline } from './data.mjs';

const SRC = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SRC, '..');
// Tek site, iki görünüm: varsayılan renkli (açık) tema css/renkli.css ile gelir;
// sağ üstteki düğme bu dosyayı kapatıp koyu temaya geçirir (js/tema.js + js/site.js).
// `node src/build.mjs onizleme`: içeriği kısıtlı önizleme sürümünü public/onizleme/ altına üretir.
// Tam siteden SONRA çalıştırılır (tam üretim public/ klasörünü baştan kurar). Ayrı bir adresten paylaşılır,
// tam siteye bağlantı vermez; kilitli içeriğe giden bağlantılar tam-surumde/ sayfasına yönlenir.
const ONIZ = process.argv[2] === 'onizleme';
// Alan adına (Cloudflare) yalnız tam sürüm çıkar; önizleme orada hiç üretilmez.
// CF_PAGES / WORKERS_CI: Cloudflare'ın derleme ortamında kendiliğinden tanımlı değişkenler.
if (ONIZ && (process.env.CF_PAGES || process.env.WORKERS_CI || process.env.SITE_ONIZLEME === 'yok')) {
  console.log('önizleme: bu ortamda üretilmez (yalnız tam sürüm yayınlanır)');
  process.exit(0);
}
const OUT = path.join(ROOT, 'public', ONIZ ? 'onizleme' : '');
const BASE = (process.env.SITE_BASE || '/') + (ONIZ ? 'onizleme/' : '');
// Cloudflare derlemesi alan adının kendisidir; adres panelde unutulsa da doğru çıkar.
const SITE_URL = process.env.SITE_URL || (process.env.CF_PAGES || process.env.WORKERS_CI ? 'https://aysegultopac.com' : '');
if (SITE_URL) site.url = SITE_URL + (ONIZ ? '/onizleme' : '');
// Önizleme kartı değişince paylaşım uygulamalarının (WhatsApp vb.) önbelleği de yenilensin.
const OG_VER = crypto.createHash('sha1').update(fs.readFileSync(path.join(ROOT, 'static/img/og.jpg'))).digest('hex').slice(0, 8);
// Stil ve betik adreslerine içerik özeti eklenir; dosya değişince tarayıcı önbelleği eskiyi kullanmaz.
const VER = crypto.createHash('sha1').update(['style.css', 'theme-renkli.css', 'site.js', 'tema.js'].map((f) => fs.readFileSync(path.join(SRC, f), 'utf8')).join('\n') + books.map((b) => b.slug).join()).digest('hex').slice(0, 8);
const read = (f) => JSON.parse(fs.readFileSync(path.join(SRC, 'veri', f), 'utf8'));

// ───────── yardımcılar
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const trDate = (d) => { const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(d || ''); return m ? `${AY[+m[2] - 1]} ${m[3]}` : d || ''; };
const dateKey = (s) => { const y = +(/\d{4}/.exec(s || '') || [0])[0]; const m = AY.findIndex((a) => (s || '').includes(a)); return y * 100 + (m < 0 ? 0 : m + 1); };
const trLower = (s) => s.toLocaleLowerCase('tr');
const full = (b) => (b.subtitle ? `${b.title} – ${b.subtitle}` : b.title);
const PUB = { 'KOÇ YAYINLARI': 'Koç Yayınları', 'SİRYA YAYINCILIK': 'Sirya Yayıncılık' };

// ───────── künyeleri tamamla (Kitapyurdu + D&R verisi)
const kyAll = read('ky_all.json');
const drAll = read('dr_all.json');
const detAll = read('det_all.json');
for (const b of books) {
  b.links = { ...(b.links || {}) };
  if (b.ky) {
    const k = kyAll.find((x) => x.url.includes(`/${b.ky}.html`));
    const d = drAll.find((x) => x.id === b.ky);
    const a = k.attrs;
    b.publisher ??= PUB[k.heads[1]] || k.heads[1];
    b.date ??= trDate(a['Yayın Tarihi']);
    b.pages ??= +a['Sayfa Sayısı'] || undefined;
    b.isbn ??= a.ISBN;
    b.binding ??= a['Cilt Tipi'];
    b.paper ??= a['Kağıt Cinsi'];
    b.size ??= (a.Boyut || '').replace(/\./g, ',').replace(/ x /g, ' × ');
    b.links = { Kitapyurdu: k.url, ...(d?.href ? { 'D&R': d.href } : {}), ...b.links };
  }
  if (b.bin && !b.authors) {
    const d = detAll.find((x) => x.h.endsWith(b.bin));
    b.authors = d.yazarlar.filter((n) => n !== 'Kolektif');
  }
  b.role ??= 'Yazan';
  b.href = `kitaplar/${b.slug}/`;
}
const byCat = (id) => books.filter((b) => b.cat === id);
// Önizlemede sayfası açık kalan kitaplar (her türden örnek); diğerleri listede görünür ama kilitlidir.
const ACIK = ['sayfa-38-bir-dus-vurgunu', 'loranin-bahcesi', 'liya-ve-kar-perisi', 'ayperi-boyama-kitabi', 'aurora-ve-apollo'];
for (const s of ACIK) if (!books.some((b) => b.slug === s)) throw new Error(`Önizleme: kitap bulunamadı: ${s}`);
if (ONIZ) for (const b of books) b.locked = !ACIK.includes(b.slug);
const ORTAK_ACIK = 12; // önizlemede gösterilen ortak kitap sayısı

// ───────── ortak kitaplar (1000Kitap yazar sayfasındaki liste − kendi kitapları)
const OWN = new Set(['Lora\'nın Bahçesi', 'Lora\'nın Bahçesi 2', 'Sayfa 38 - Bir Düş Vurgunu', 'Kristal Acılar Arcturus', 'Lemurya Ve Atlantis']);
const PUBFIX = [[/^Kiba/, 'Kiba Yayıncılık'], [/^Oleksa/, 'Oleksa Yayınevi'], [/^Hemera/, 'Hemera Yayınları'], [/^Sirya Çocuk/, 'Sirya Çocuk Yayınları']];
const ortakTum = detAll
  .filter((o) => !OWN.has(o.t))
  .map((o) => {
    let p = o.yayinevi; for (const [re, v] of PUBFIX) if (re.test(p)) p = v;
    const t = [];
    if (o.tur.includes('Şiir')) t.push('siir');
    if (o.tur.includes('Öykü')) t.push('oyku');
    if (o.tur.includes('Deneme–İnceleme')) t.push('deneme');
    if (o.hedef.includes('Çocuk') || o.tur.includes('Masal')) t.push('cocuk');
    const names = { siir: 'şiir', oyku: 'öykü', deneme: 'deneme', cocuk: 'çocuk' };
    return {
      t: o.t.replace(/ Ve /g, ' ve ').replace(/\s+/g, ' ').replace(/\.$/, ''), id: o.h.split('--')[1], url: 'https://1000kitap.com' + o.h, pub: p, date: o.basim, year: (/\d{4}/.exec(o.basim) || [''])[0],
      pages: o.sayfa, types: t, typeText: t.map((x) => names[x]).join(', '), key: dateKey(o.basim),
    };
  })
  .sort((a, b) => b.key - a.key || a.t.localeCompare(b.t, 'tr'));
const ortak = ONIZ ? ortakTum.slice(0, ORTAK_ACIK) : ortakTum;
const ortakYears = [...new Set(ortak.map((o) => o.year).filter(Boolean))].sort().reverse();
const ortakPubs = Object.entries(ortak.reduce((m, o) => ((m[o.pub] = (m[o.pub] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);

// ───────── yazı tipleri (fontsource → public/fonts, yalnız latin + latin-ext)
function fontCss() {
  const pick = (file) => {
    const css = fs.readFileSync(path.join(ROOT, 'node_modules', file), 'utf8');
    return css.split('/*').slice(1).map((x) => '/*' + x).filter((x) => /-(latin|latin-ext)-/.test(x.split('*/')[0]));
  };
  const blocks = [
    ...pick('@fontsource-variable/bricolage-grotesque/opsz.css'),
    ...pick('@fontsource-variable/hanken-grotesk/index.css'),
    ...pick('@fontsource-variable/newsreader/opsz-italic.css'),
  ];
  fs.mkdirSync(path.join(OUT, 'fonts'), { recursive: true });
  return blocks.map((b) => b.replace(/\/\*[^*]*\*\/\s*/, '').replace(/url\(\.\/files\/([^)]+)\)/g, (_, f) => {
    const pkg = ['newsreader', 'hanken-grotesk', 'bricolage-grotesque'].find((p) => f.startsWith(p));
    fs.copyFileSync(path.join(ROOT, 'node_modules/@fontsource-variable', pkg, 'files', f), path.join(OUT, 'fonts', f));
    return `url(../fonts/${f})`;
  }).replace(/\s+/g, ' ').trim()).join('\n');
}

// ───────── parçalar
const NAV = [
  ['hakkinda/', 'Hakkında'],
  ['kitaplar/', 'Kitaplar'],
  ['ortak-kitaplar/', 'Ortak kitaplar'],
  ['siir-albumleri/', 'Şiir albümleri'],
  ['basin-oduller/', 'Basın ve ödüller'],
];
const WA_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>';
// WhatsApp bağlantısı: hazır mesajla sohbeti açar.
const waUrl = (msg) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(msg)}`;
const waBtn = (msg, label) => `<a class="btn btn--wa" href="${esc(waUrl(msg))}" target="_blank" rel="noopener">${WA_ICON}${label}</a>`;
const kilitNot = (t) => `<p class="kilit-not"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>${t}</span></p>`;
const ext = (url, label, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(url)}" target="_blank" rel="noopener">${label}</a>`;

function coverImg(b, root, { eager = false, sizes = '' } = {}) {
  if (b.cover) {
    return `<img src="${root}img/kapak/${b.slug}.webp" width="${b.cover.w}" height="${b.cover.h}" alt="${esc(full(b))} kitap kapağı" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
  }
  return `<span class="cvx" role="img" aria-label="${esc(full(b))}"><span class="cvx__t">${esc(b.title)}</span>${b.subtitle ? `<span class="cvx__s">${esc(b.subtitle)}</span>` : ''}<span class="cvx__a">Ayşegül Topaç</span></span>`;
}
const shape = (b) => (b.cat === 'masal' || b.cat === 'boyama' ? 'kare' : 'dik');
function bookCard(b, root) {
  const meta = [b.publisher, b.date].filter(Boolean).join(' · ');
  return `<li><a class="bk bk--${shape(b)}${b.locked ? ' bk--kilit' : ''}" href="${root}${b.href}">
    <span class="bk__cv vt-${b.slug}">${coverImg(b, root)}${b.locked ? '<span class="bk__kilit">Tam sürümde</span>' : ''}</span>
    <span class="bk__t">${esc(b.title)}${b.subtitle ? ` <span class="bk__st">${esc(b.subtitle)}</span>` : ''}</span>
    <span class="bk__m">${esc(meta)}</span></a></li>`;
}
const quoteBlock = (q, cls = '') => `<figure class="quote ${cls}"><blockquote><p>${esc(q.text)}</p></blockquote><figcaption>${esc(q.source)}</figcaption></figure>`;

// ───────── arama motorları için yapısal veri (schema.org)
const abs = (p = '') => `${site.url}/${p}`;
const YAZAR = () => ({ '@type': 'Person', '@id': abs('#yazar'), name: 'Ayşegül Topaç', url: abs() });
const personLd = () => ({
  ...YAZAR(), image: abs('img/foto/portre.webp'), description: site.description, jobTitle: ['Şair', 'Yazar'], birthDate: '1983',
  birthPlace: { '@type': 'Place', name: 'Seydişehir, Konya' }, homeLocation: { '@type': 'Place', name: 'Ankara' },
  alumniOf: ['Erciyes Üniversitesi', 'İstanbul Üniversitesi'].map((name) => ({ '@type': 'CollegeOrUniversity', name })),
  memberOf: { '@type': 'Organization', name: 'Pinhan Kültür ve Sanat Derneği' },
  sameAs: [site.instagram, site.binkitap, site.kitapyurdu], award: awards.map((a) => `${a.title} (${a.org}, 2026)`),
});
const siteLd = () => ({ '@type': 'WebSite', '@id': abs('#site'), url: abs(), name: site.name, description: site.description, inLanguage: 'tr-TR', publisher: { '@id': abs('#yazar') } });
// Sayfa yolu: [ad, adres] çiftleri; ana sayfa kendiliğinden başa eklenir.
const crumbLd = (...yol) => ({ '@type': 'BreadcrumbList', itemListElement: [['Ana sayfa', ''], ...yol].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })) });
const pageLd = (type, name, p, ek = {}) => ({ '@type': type, '@id': abs(p), url: abs(p), name, inLanguage: 'tr-TR', isPartOf: { '@id': abs('#site') }, about: { '@id': abs('#yazar') }, ...ek });
const isoAy = (d) => { const y = (/\d{4}/.exec(d || '') || [])[0]; const m = AY.findIndex((a) => (d || '').includes(a)); return y ? (m < 0 ? y : `${y}-${String(m + 1).padStart(2, '0')}`) : undefined; };
// Açıklamayı sözcük ortasından kesmeden kısaltır.
const kisalt = (t, n = 156) => { if (t.length <= n) return t; const k = t.slice(0, n - 1); return k.slice(0, k.lastIndexOf(' ')).replace(/[\s,;:–-]+$/, '') + '…'; };

// ───────── alt bölüm: her sayfada sitenin açıklamalı haritası (bütün kitaplara doğrudan bağlantı)
const ftSay = (id) => byCat(id).length;
const FT_SAYFA = [
  ['hakkinda/', 'Hakkında', () => 'Biyografisi, öğrenimi ve yıl yıl yazarlık yolu.'],
  ['kitaplar/', 'Kitaplar', () => `Yazdığı ve derlediği ${books.length} kitap, türlerine göre.`],
  ['ortak-kitaplar/', 'Ortak kitaplar', () => `Şiir, öykü ve denemeleriyle yer aldığı ${ortakTum.length} antoloji.`],
  ['siir-albumleri/', 'Şiir albümleri', () => 'Sayfa 38, 39 ve 40: şiirler ve dinleme bağlantıları.'],
  ['basin-oduller/', 'Basın ve ödüller', () => 'Aldığı ödül, röportajlar ve haberler.'],
];
function ftKitap(id, aciklama, root) {
  const c = cats.find((x) => x.id === id);
  return `<p class="ft__h ft__h--${id}"><a href="${root}kitaplar/#${id}">${c.title}</a> <span>${byCat(id).length}</span></p>
        <p class="ft__d">${aciklama}</p>
        <ul>${byCat(id).map((b) => `<li><a href="${root}${b.href}">${esc(full(b)).replace(/\S+-\S+/g, '<span class="nb">$&</span>')}</a></li>`).join('')}</ul>`;
}

function layout({ title, desc, p = '', depth = 0, body, cls = '', ld, ogType = 'website', ogImage, ogAlt, waMsg }) {
  const root = '../'.repeat(depth);
  const canonical = site.url ? `<link rel="canonical" href="${site.url}/${p}">` : '';
  // Kitap sayfaları kendi kapağını, diğer sayfalar 1200×630 önizleme kartını (src/og.html → `npm run og`) kullanır.
  const og = site.url ? `<meta property="og:url" content="${site.url}/${p}"><meta property="og:image" content="${site.url}/${ogImage || `img/og.jpg?v=${OG_VER}`}">${ogImage ? `<meta property="og:image:alt" content="${esc(ogAlt || title)}"><meta name="twitter:card" content="summary">` : '<meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Ayşegül Topaç, şair ve çocuk kitapları yazarı"><meta name="twitter:card" content="summary_large_image">'}` : '';
  const nav = NAV.map(([h, l]) => `<li><a href="${root}${h}"${p.startsWith(h) ? ' aria-current="page"' : ''}>${l}</a></li>`).join('');
  return `<!doctype html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${ONIZ || p === '404.html' ? '<meta name="robots" content="noindex">' : `${canonical}\n<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">`}
<meta name="author" content="Ayşegül Topaç">
<meta property="og:type" content="${ogType}"><meta property="og:locale" content="tr_TR"><meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${og}
<meta name="theme-color" content="#fff7ea">
<link rel="icon" href="${root}img/favicon.svg" type="image/svg+xml">
<link rel="preload" href="${root}fonts/bricolage-grotesque-latin-opsz-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}css/site.css?v=${VER}">
<link rel="stylesheet" href="${root}css/renkli.css?v=${VER}" id="tema-renkli">
<script src="${root}js/tema.js?v=${VER}"></script>
${ld && site.url && !ONIZ ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body class="${cls}">
<a class="skip" href="#icerik">İçeriğe geç</a>
${ONIZ ? '<p class="oniz"><strong>Önizleme sürümü</strong> <span>İçeriğin bir bölümü gösteriliyor.</span></p>' : ''}
<header class="hd">
  <div class="wrap hd__in">
    <a class="hd__name" href="${root || './'}">Ayşegül Topaç</a>
    <button class="hd__btn" type="button" aria-expanded="false" aria-controls="menu">Menü</button>
    <nav class="hd__nav" id="menu" aria-label="Ana menü"><ul>${nav}<li><a href="#iletisim">İletişim</a></li><li class="hd__ig">${ext(site.instagram, 'Instagram')}</li></ul></nav>
    <button class="hd__tema" type="button" hidden aria-label="Koyu moda geç" title="Koyu mod"><svg class="i-ay" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg><svg class="i-gunes" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg></button>
  </div>
</header>
<main id="icerik">
${body}
<section class="ilt" id="iletisim" aria-labelledby="iletisim-b">
  <div class="wrap">
    <div class="ilt__in">
      <div>
        <h2 id="iletisim-b">Kitaplar hakkında bilgi için</h2>
        <p>Kitaplarla ilgili merak ettiklerinizi WhatsApp’tan sorabilirsiniz.</p>
      </div>
      <div class="ilt__act">
        ${waBtn(waMsg || 'Merhaba, Ayşegül Topaç’ın kitapları hakkında bilgi almak istiyorum.', 'WhatsApp’tan yazın')}
      </div>
    </div>
  </div>
</section>
</main>
<footer class="ft">
  <div class="wrap">
    <div class="ft__top">
      <div class="ft__a">
        <p class="ft__name">Ayşegül Topaç</p>
        <p>1983 Seydişehir doğumlu şair ve çocuk kitapları yazarı. Erciyes Üniversitesi’nde kimya, İstanbul Üniversitesi’nde çocuk gelişimi okudu; Ankara’da yaşıyor. İlk kitabı <a href="${root}kitaplar/sayfa-38-bir-dus-vurgunu/">Sayfa 38 – Bir Düş Vurgunu</a> 2024’te yayımlandı. Bugüne kadar ${ftSay('masal')} masal kitabı ve ${ftSay('boyama')} boyama kitabı çıktı, ${ftSay('derleme')} antoloji derledi; şiirleri ${albums.length} albümde seslendirildi, ${ortakTum.length} ortak kitapta yer aldı. Pinhan Kültür ve Sanat Derneği’nin yönetim kurulu üyesi.</p>
        <p>Bu sitede yazarın biyografisi, kitaplarının künyeleri ve tanıtımları, şiir albümleri, aldığı ödül ve hakkında çıkan haberler bir arada.</p>
      </div>
      <ul class="ft__soc">
        <li>${ext(site.instagram, `<span>Instagram</span>${site.instagramHandle}`)}<p>Yeni şiirler, kitap ve etkinlik duyuruları.</p></li>
        <li><a href="#iletisim"><span>WhatsApp</span>Kitaplar hakkında sorun</a><p>Merak ettiklerinizi doğrudan yazın.</p></li>
      </ul>
    </div>
    <nav class="ft__map" aria-label="Alt menü">
      <div class="ft__col ft__col--site">
        <p class="ft__h">Sitede</p>
        <ul class="ft__dl">${FT_SAYFA.map(([h, l, d]) => `<li><a href="${root}${h}">${l}</a><span>${d()}</span></li>`).join('')}</ul>
      </div>
      <div class="ft__col">${ftKitap('masal', 'Çocuklar için resimli masallar; çoğunu yazar kendisi resimledi.', root)}</div>
      <div class="ft__col">${ftKitap('boyama', 'Masal kahramanlarının boyama kitapları.', root)}${ftKitap('siir', 'Şiirlerini ve denemelerini topladığı ilk kitabı.', root)}</div>
      <div class="ft__col">${ftKitap('derleme', 'Onlarca yazarı bir araya getirdiği antolojiler.', root)}
        <p class="ft__h">Başka yerlerde</p>
        <p class="ft__d">Künyeler, okur yorumları ve yayınevleri.</p>
        <ul><li>${ext(site.kitapyurdu, 'Kitapyurdu yazar sayfası')}</li><li>${ext(site.binkitap, '1000Kitap yazar sayfası')}</li><li>${ext('https://www.instagram.com/kocyayinlari/', 'Koç Yayınları')}</li><li>${ext('https://www.instagram.com/pinhan.kitap/', 'Pinhan Kitap')}</li></ul>
      </div>
    </nav>
    <div class="ft__end"><p>© 2026 Ayşegül Topaç. Kitap kapakları yayınevlerine aittir.</p><p><a href="${root}basin-oduller/#kaynaklar">Bu sitedeki bilgilerin kaynakları</a></p></div>
  </div>
</footer>
<script src="${root}js/site.js?v=${VER}" defer></script>
</body>
</html>`;
}

const pageHead = (title, lead, crumbs = '') => `<section class="ph"><div class="wrap">${crumbs}<h1>${title}</h1>${lead ? `<p class="ph__lead">${lead}</p>` : ''}</div></section>`;

// ───────── sayfalar
function home() {
  const root = '';
  const feat = books.find((b) => b.slug === 'sayfa-38-bir-dus-vurgunu');
  const fan = ['demir-ve-isik-perisi', 'sayfa-38-bir-dus-vurgunu', 'lemurya-ve-atlantis'].map((s) => books.find((b) => b.slug === s));
  const mini = (id, n = 3) => byCat(id).filter((b) => b.cover).slice(0, n).map((b) => `<img src="img/kapak/${b.slug}.webp" width="${b.cover.w}" height="${b.cover.h}" alt="" loading="lazy" decoding="async">`).join('');
  const body = `
<section class="hero">
  <div class="wrap hero__in">
    <div class="hero__txt">
      <p class="hero__kicker">${site.tagline}</p>
      <h1><span>Ayşegül</span> <span>Topaç</span></h1>
      <p class="hero__lead">1983 Seydişehir doğumlu, Ankara’da yaşıyor. Kimya ve çocuk gelişimi okudu. Şiirlerini kitaplarda ve albümlerde topluyor; çocuklar için masallar yazıyor, çoğunu da kendisi resimliyor. Pinhan Kültür ve Sanat Derneği’nin yönetim kurulu üyesi.</p>
      <p class="hero__cta"><a class="btn btn--rose" href="kitaplar/">Kitaplarına bak</a><a class="btn btn--line" href="siir-albumleri/">Şiirlerini dinle</a></p>
    </div>
    <div class="hero__vis">
      <img class="hero__ph" src="img/foto/portre.webp" width="1100" height="1144" alt="Ayşegül Topaç, şair ve çocuk kitapları yazarı" fetchpriority="high" decoding="async">
      <ul class="fan">${fan.map((b) => `<li><a href="${b.href}" title="${esc(full(b))}"><img src="img/kapak/${b.slug}.webp" width="${b.cover.w}" height="${b.cover.h}" alt="${esc(full(b))}" decoding="async"></a></li>`).join('')}</ul>
    </div>
  </div>
  <div class="wrap">
    <ul class="stats">
      <li><a href="kitaplar/"><span class="stats__n">${books.length}</span><span class="stats__l">yazdığı ve derlediği kitap</span></a></li>
      <li><a href="ortak-kitaplar/"><span class="stats__n">${ortakTum.length}</span><span class="stats__l">yer aldığı ortak kitap</span></a></li>
      <li><a href="siir-albumleri/"><span class="stats__n">${albums.length}</span><span class="stats__l">şiir albümü</span></a></li>
      <li><a href="hakkinda/"><span class="stats__n">5.000+</span><span class="stats__l">şiir (1000Kitap yazar sayfasına göre)</span></a></li>
    </ul>
  </div>
</section>

<aside class="ev" data-until="${event.until}" aria-label="Etkinlik duyurusu">
  <div class="wrap"><div class="ev__in">
    <p class="ev__d">${event.days} <small>${event.month}</small></p>
    <div class="ev__b"><p class="ev__t">${event.title}</p><p>${event.text}</p></div>
    <p class="ev__p">${event.place.replace(' · ', '<br>')}</p>
  </div></div>
</aside>

<section class="spot">
  <div class="wrap"><article class="spot__in">
    <div class="spot__txt">
      <p class="label">Şiir · ${esc(feat.publisher)}, ${esc(feat.date)}</p>
      <blockquote class="spot__q">${esc(quotes.omur.text)}</blockquote>
      <h2><a href="${feat.href}">Sayfa 38 <span>Bir Düş Vurgunu</span></a></h2>
      <p>${feat.summary[0]}</p>
      <p><a class="btn btn--ink" href="${feat.href}">Kitabın sayfası</a></p>
    </div>
    <a class="spot__cv" href="${feat.href}" tabindex="-1" aria-hidden="true">${coverImg(feat, root)}</a>
  </article></div>
</section>

<section class="row" id="masal">
  <div class="wrap row__h">
    <div><h2>Masal kitapları <span class="count">${byCat('masal').length}</span></h2><p>${cats[1].intro}</p></div>
    <div class="row__nav"><button class="arr" type="button" data-dir="-1" aria-label="Rafı geri kaydır">←</button><button class="arr" type="button" data-dir="1" aria-label="Rafı ileri kaydır">→</button></div>
  </div>
  <ul class="strip" id="raf" tabindex="0" aria-label="Masal kitapları rafı">${byCat('masal').map((b) => bookCard(b, root)).join('')}</ul>
  <div class="wrap">
    <ul class="tiles">
      <li class="tile tile--boyama"><a href="kitaplar/#boyama"><span class="tile__cv">${mini('boyama')}</span><span class="tile__n">${byCat('boyama').length}</span><span class="tile__t">Boyama kitapları</span><span class="tile__d">Masal kahramanlarının boyama kitapları</span></a></li>
      <li class="tile tile--derleme"><a href="kitaplar/#derleme"><span class="tile__cv">${mini('derleme')}</span><span class="tile__n">${byCat('derleme').length}</span><span class="tile__t">Derlediği kitaplar</span><span class="tile__d">Onlarca yazarı bir araya getirdiği antolojiler</span></a></li>
      <li class="tile tile--ortak"><a href="ortak-kitaplar/"><span class="tile__wall" aria-hidden="true">${ortakTum.slice(0, 45).map((o) => `<img src="img/ortak/${o.id}.webp" width="240" height="360" alt="" loading="lazy" decoding="async">`).join('')}</span><span class="tile__n">${ortakTum.length}</span><span class="tile__t">Yer aldığı ortak kitaplar</span><span class="tile__d">Şiir, öykü ve denemeleriyle katıldığı antolojiler; türe, yıla ve yayınevine göre süzülebilir.</span></a></li>
    </ul>
  </div>
</section>

<section class="sec" id="albumler">
  <div class="wrap">
    <div class="sh"><h2>Şiir albümleri</h2><a class="more" href="siir-albumleri/">Albümlerin sayfası</a></div>
    <p class="sec__lead">Topaç ömrü bir kitaba, yaşını da o kitabın sayfasına benzetiyor. Şiirlerinin seslendirildiği albümler adlarını bu sayfalardan alıyor.</p>
    ${albumTiles()}
  </div>
</section>

<section class="sec">
  <div class="wrap about">
    <div class="about__ph">
      <img src="img/foto/imza.webp" width="1306" height="1114" alt="Ayşegül Topaç okuru için kitabını imzalıyor" loading="lazy" decoding="async">
      <img src="img/foto/stant.webp" width="600" height="429" alt="Ayşegül Topaç kitap fuarında, standında" loading="lazy" decoding="async">
    </div>
    <div class="about__txt">
      <h2>Kimyager, şair, masal yazarı</h2>
      <p>Ayşegül Topaç kendini “aslen kimyager” diye tanıtıyor. Erciyes Üniversitesi’nde kimya, İstanbul Üniversitesi’nde çocuk gelişimi okudu; edebiyattaki yolunu şiirle ve çocuk kitaplarıyla sürdürüyor.</p>
      <p>İlk kitabı <a href="${feat.href}">Sayfa 38 – Bir Düş Vurgunu</a> 2024’te çıktı. Şiirleri Aydın Baş’ın müziğiyle üç albümde seslendirildi. 2025’ten bu yana ${byCat('masal').length} masal kitabı ve ${byCat('boyama').length} boyama kitabı yayımlandı, ${byCat('derleme').length} antoloji derledi.</p>
      <ul class="pills">
        <li>1983, Seydişehir</li><li>Ankara’da yaşıyor</li><li>Kimya · Erciyes Üniversitesi</li><li>Çocuk Gelişimi · İstanbul Üniversitesi</li><li>Pinhan Kültür ve Sanat Derneği yönetim kurulu üyesi</li>
      </ul>
      <p><a class="more" href="hakkinda/">Biyografinin tamamı</a></p>
    </div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    ${awards.map((a) => awardCard(a, root)).join('')}
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sh"><h2>Basında</h2><a class="more" href="basin-oduller/">Tüm haberler ve kaynaklar</a></div>
    ${pressList(press.slice(0, ONIZ ? 2 : 3))}
  </div>
</section>

<section class="close">
  <div class="wrap close__in">
    <figure>
      <blockquote class="close__q">${esc(quotes.iz.text)}</blockquote>
      <figcaption class="close__s">${esc(quotes.iz.source)}</figcaption>
    </figure>
    <div class="close__cta">
      <p>Okurlarıyla en çok Instagram’da buluşuyor: şiirlerini, yeni kitaplarını ve etkinlik duyurularını oradan paylaşıyor.</p>
      <p>${ext(site.instagram, `Instagram’da ${site.instagramHandle}`, 'btn btn--rose')}</p>
    </div>
  </div>
</section>`;
  return layout({
    title: 'Ayşegül Topaç | Şair ve çocuk kitapları yazarı', desc: site.description, p: '', depth: 0, body, cls: 'home',
    ld: [siteLd(), personLd()],
  });
}

function awardCard(a, root, full = false) {
  return `<article class="award">
    <img src="${root}img/foto/odul.webp" width="1400" height="891" alt="Ayşegül Topaç ödül töreninde" loading="lazy" decoding="async">
    <div class="award__b">
      <p class="label">Ödül · ${a.date}</p>
      <h3>${a.title}</h3>
      <p>${a.text}</p>
      ${full ? `<p class="award__pl">${a.org} · ${a.place}</p><p>${ext(a.source.url, `Haber: ${a.source.name}`, 'more')}</p>` : `<p class="award__pl">${a.org}</p>`}
    </div>
  </article>`;
}

function albumTiles() {
  return `<ul class="albums">${albums.map((a, i) => `<li class="alb alb--${a.no}">
    <p class="alb__no" aria-hidden="true">${a.no}</p>
    <h3>${a.title}</h3>
    <p class="alb__note">${a.note}</p>
    ${ONIZ && i > 0 ? kilitNot('Şiir listesi ve dinleme bağlantıları tam sürümde.') : `<p class="alb__tr"><span>Şiirler</span> ${a.tracks.join(' · ')}</p>
    <p class="alb__ln">${Object.entries(a.links).map(([l, u]) => ext(u, l)).join('')}</p>`}
  </li>`).join('')}</ul>`;
}
function pressList(items) {
  return `<ul class="press">${items.map((x) => `<li><a href="${esc(x.url)}" target="_blank" rel="noopener"><span class="press__m">${x.date} · ${x.outlet} · ${x.kind}</span><span class="press__t">${x.title}</span></a></li>`).join('')}</ul>`;
}

function about() {
  const body = `${pageHead('Hakkında', 'Seydişehir’de başlayıp kimyadan şiire, şiirden masala uzanan bir yol.')}
<section class="sec">
  <div class="wrap bio">
    <div class="bio__txt prose">
      <p>Ayşegül Topaç 1983’te Konya’nın Seydişehir ilçesinde doğdu. İlk, orta ve lise öğrenimini Seydişehir’de tamamladı. Erciyes Üniversitesi’nde kimya, İstanbul Üniversitesi’nde çocuk gelişimi okudu. Kendi deyişiyle “aslen kimyager”. Bugün Ankara’da yaşıyor; evli ve iki kız annesi.</p>
      <p>Şiir ve çocuk kitapları yazıyor. Yazıya bakışını kimyadan getirdiği bir benzetmeyle anlatıyor:</p>
      ${quoteBlock(quotes.kimya)}
      <h2>Şiir</h2>
      <p>İlk kitabı <a href="../kitaplar/sayfa-38-bir-dus-vurgunu/">Sayfa 38 – Bir Düş Vurgunu</a> 2024’te Lora Yayıncılık’tan çıktı. Kitabın adı, ömrü bir kitaba ve yaşı o kitabın sayfasına benzetmesinden geliyor. Aynı fikir şiir albümlerine de adını verdi: <a href="../siir-albumleri/">Sayfa 38, Sayfa 39 ve Sayfa 40</a>. Şiirleri bu albümlerde Aydın Baş’ın müziğiyle seslendirildi.</p>
      <p>1000Kitap’taki yazar sayfasına göre beş binden fazla şiiri var; şiirleri ve söyleşileri çeşitli dergilerde, gazetelerde ve ${ortakTum.length} ortak kitapta yayımlandı. Edebî dünyasını besleyen isimler arasında Nesîmî, Hallâc-ı Mansûr, Sa‘dî-i Şîrâzî, İbnü’l-Arabî, Mevlânâ ve Şems-i Tebrîzî’yi sayıyor.</p>
      <h2>Çocuk kitapları</h2>
      <p>2025’te <a href="../kitaplar/loranin-bahcesi/">Lora’nın Bahçesi</a> ile başlayan masal kitapları Koç Yayınları’ndan çıkıyor. Bugüne kadar ${byCat('masal').length} masal kitabı ve ${byCat('boyama').length} boyama kitabı yayımlandı. Çocuk kitaplarının çoğunu kendisi resimliyor; bir kahramanın bakışını ya da odasına düşen ışığı, masalı yazarken gördüğü gibi yansıtmak istediğini söylüyor.</p>
      <p>Masallarında “şifreleme” dediği bir anlatım kullanıyor: bir kuş, bir ışık ya da bir tohum, hikâyedeki yerini korurken yetişkin okura başka bir anlam da taşıyabiliyor.</p>
      ${quoteBlock(quotes.iz)}
      <h2>Eğitimler ve çalışmalar</h2>
      <p>Çocuk gelişimi öğreniminin yanında 0–6 yaş grubuna yönelik pedagoji, masal ve oyun terapisi, yaratıcı drama ve disleksi eğitmenliği eğitimleri aldı. Ankara’da AHOB’un yetkili eğitmenleri arasında yer alıyor. Fizyonomi ve biyoenerji alanlarında da çalışıyor.</p>
      <p>Pinhan Kültür ve Sanat Derneği’nin yönetim kurulu üyesi. 2023’te Ankara merkezli yaşam, kültür ve sanat dergisi Asonans’ın halkla ilişkiler yöneticiliğini yürüttü. Derleyen olarak dört antoloji hazırladı: <a href="../kitaplar/kutsanmis-ruhlar/">Kutsanmış Ruhlar</a>, <a href="../kitaplar/kristal-acilar-arcturus/">Kristal Acılar – Arcturus</a>, <a href="../kitaplar/lemurya-ve-atlantis/">Lemurya ve Atlantis</a> ve <a href="../kitaplar/aurora-ve-apollo/">Aurora ve Apollo</a>.</p>
      <p>Yazmak dışında amigurumi bebekler örmüş, mum ve sabun yapımıyla uğraşmış; yemek yapmayı seviyor. Televizyon izlemediğini, sakin kalmayı ve kendiyle baş başa geçirdiği vakti sevdiğini anlatıyor.</p>
      <h2>Ödül</h2>
      ${awards.map((a) => `<p>${a.date} tarihinde Ankara’da düzenlenen ${a.org}’nde <strong>${a.title}</strong>’nü aldı. <a href="../basin-oduller/">Ödül ve basın sayfası</a></p>`).join('')}
    </div>
    <aside class="bio__side">
      <img src="../img/foto/portre.webp" width="1100" height="1144" alt="Ayşegül Topaç" decoding="async">
      <dl class="facts facts--side">
        <div><dt>Doğum</dt><dd>1983, Seydişehir (Konya)</dd></div>
        <div><dt>Yaşadığı yer</dt><dd>Ankara</dd></div>
        <div><dt>Öğrenim</dt><dd>Kimya, Erciyes Üniversitesi<br>Çocuk Gelişimi, İstanbul Üniversitesi</dd></div>
        <div><dt>İlk kitap</dt><dd>Sayfa 38 – Bir Düş Vurgunu (2024)</dd></div>
        <div><dt>Yayınevleri</dt><dd>Koç Yayınları, Lora Yayıncılık, Pinhan Kitap, Sirya Yayıncılık</dd></div>
        <div><dt>Instagram</dt><dd>${ext(site.instagram, site.instagramHandle)}</dd></div>
      </dl>
    </aside>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <h2>Yıl yıl</h2>
    <ol class="tl">${timeline.map(([y, t]) => `<li><span class="tl__y">${y}</span><p>${t}</p></li>`).join('')}</ol>
  </div>
</section>
<section class="sec">
  <div class="wrap gal">
    <figure><img src="../img/foto/imza.webp" width="1306" height="1114" alt="Ayşegül Topaç okuru için kitabını imzalıyor" loading="lazy" decoding="async"><figcaption>İmza gününde</figcaption></figure>
    <figure><img src="../img/foto/odul.webp" width="1400" height="891" alt="Ayşegül Topaç ödül töreninde" loading="lazy" decoding="async"><figcaption>Ödül töreninde</figcaption></figure>
  </div>
</section>`;
  if (ONIZ) {
    // Önizlemede biyografinin girişi kalır; devamı ve yıl yıl dökümü çıkarılır.
    const kisa = body
      .replace(/<h2>Şiir<\/h2>[\s\S]*?(?=\s*<\/div>\s*<aside class="bio__side">)/, kilitNot('Biyografinin devamı tam sürümde: şiir, çocuk kitapları, eğitimler ve ödül.'))
      .replace(/<section class="sec">\s*<div class="wrap">\s*<h2>Yıl yıl<\/h2>[\s\S]*?<\/section>\n/, '');
    if (kisa.includes('<h2>Şiir</h2>') || kisa.includes('Yıl yıl')) throw new Error('Önizleme: Hakkında sayfası kısaltılamadı');
    return layout({ title: 'Hakkında | Ayşegül Topaç', desc: 'Ayşegül Topaç’ın kısa biyografisi.', p: 'hakkinda/', depth: 1, body: kisa });
  }
  return layout({
    title: 'Ayşegül Topaç kimdir? Hayatı, kitapları ve ödülü', ogType: 'profile',
    desc: 'Ayşegül Topaç kimdir? 1983 Seydişehir doğumlu şair ve çocuk kitapları yazarının biyografisi: öğrenimi, kitapları, şiir albümleri ve aldığı ödül.',
    p: 'hakkinda/', depth: 1, body,
    ld: [pageLd('ProfilePage', 'Ayşegül Topaç hakkında', 'hakkinda/', { mainEntity: { '@id': abs('#yazar') } }), personLd(), crumbLd(['Hakkında', 'hakkinda/'])],
  });
}

function oneBook(b, root) {
  return `<article class="one">
    <a class="one__cv vt-${b.slug}" href="${root}${b.href}">${coverImg(b, root)}</a>
    <div>
      <h3><a href="${root}${b.href}">${esc(b.title)}${b.subtitle ? ` <span>${esc(b.subtitle)}</span>` : ''}</a></h3>
      <p class="one__m">${esc([b.publisher, b.date, b.pages ? `${b.pages} sayfa` : ''].filter(Boolean).join(' · '))}</p>
      <p>${b.summary[0]}</p>
      <p><a class="more" href="${root}${b.href}">Kitabın sayfası</a></p>
    </div>
  </article>`;
}

function booksPage() {
  const root = '../';
  const sections = cats.map((c) => {
    const list = byCat(c.id);
    return `<section class="cat" id="${c.id}">
      <div class="sh sh--sub"><h2>${c.title} <span class="count">${list.length}</span></h2><p>${c.intro}</p></div>
      ${list.length === 1 ? oneBook(list[0], root) : `<ul class="grid ${c.id === 'masal' || c.id === 'boyama' ? 'grid--5' : 'grid--dik'}">${list.map((b) => bookCard(b, root)).join('')}</ul>`}
    </section>`;
  }).join('');
  const body = `${pageHead('Kitaplar', `Ayşegül Topaç’ın yazdığı ve derlediği ${books.length} kitap, türlerine göre.`)}
<nav class="sub" aria-label="Kitap kategorileri"><div class="wrap"><ul>
  ${cats.map((c) => `<li><a href="#${c.id}">${c.title} <span>${byCat(c.id).length}</span></a></li>`).join('')}
  <li><a href="#hazirlanan">Hazırlananlar <span>${upcoming.length}</span></a></li>
  <li><a href="../ortak-kitaplar/">Ortak kitaplar <span>${ortakTum.length}</span></a></li>
</ul></div></nav>
<div class="sec"><div class="wrap">
  ${sections}
  <section class="cat" id="hazirlanan">
    <div class="sh sh--sub"><h2>Hazırlananlar <span class="count">${upcoming.length}</span></h2><p>Topaç’ın Instagram’da “vakti gelince” diyerek andığı, yayına hazırlanan kitaplar.</p></div>
    <ul class="soon">${upcoming.map((t) => `<li>${t}</li>`).join('')}</ul>
  </section>
  <section class="cat cat--link">
    <div><h2>Yer aldığı ortak kitaplar <span class="count">${ortakTum.length}</span></h2><p>Şiir, öykü ve denemeleriyle katıldığı antolojiler. Türe, yıla ve yayınevine göre süzülebilir.</p></div>
    <a class="btn btn--ink" href="../ortak-kitaplar/">Ortak kitapları gör</a>
  </section>
</div></div>`;
  return layout({
    title: 'Ayşegül Topaç’ın kitapları: masal, şiir, boyama, antoloji',
    desc: `Ayşegül Topaç’ın ${books.length} kitabı: Sayfa 38 – Bir Düş Vurgunu, Lora’nın Bahçesi dizisi ve diğer masal kitapları, boyama kitapları, derlediği antolojiler.`,
    p: 'kitaplar/', depth: 1, body,
    ld: [pageLd('CollectionPage', 'Ayşegül Topaç’ın kitapları', 'kitaplar/', { mainEntity: { '@type': 'ItemList', numberOfItems: books.length, itemListElement: books.map((b, i) => ({ '@type': 'ListItem', position: i + 1, name: full(b), url: abs(b.href) })) } }), crumbLd(['Kitaplar', 'kitaplar/'])],
  });
}

function bookPage(b) {
  const root = '../../';
  const cat = cats.find((c) => c.id === b.cat);
  const sibs = byCat(b.cat).filter((x) => !x.locked); const i = sibs.indexOf(b);
  const prev = sibs[i - 1], next = sibs[i + 1];
  const rows = [
    [b.role, b.coRole ? `Ayşegül Topaç (${b.coRole})` : 'Ayşegül Topaç'],
    ...Object.entries(b.people || {}),
    ['Tür', b.kind], ['Yayınevi', b.publisher], ['Yayın tarihi', b.date], ['Sayfa', b.pages], ['Boyut', b.size],
    ['Cilt', [b.binding, b.paper].filter(Boolean).join(', ')], ['ISBN', b.isbn],
  ].filter(([, v]) => v);
  const links = Object.entries(b.links || {});
  const waMsg = `Merhaba, “${full(b)}” kitabı hakkında bilgi almak istiyorum.`;
  const body = `<article class="bp bp--${b.cat}">
  <div class="wrap">
    <nav class="crumb" aria-label="Sayfa yolu"><a href="../">Kitaplar</a><span aria-hidden="true">/</span><a href="../#${cat.id}">${cat.title}</a></nav>
    <div class="bp__in">
      <div class="bp__cv bp__cv--${shape(b)}"><span class="bp__book vt-${b.slug}">${coverImg(b, root, { eager: true })}</span></div>
      <div class="bp__txt">
        <p class="label">${cat.title}</p>
        <h1>${esc(b.title)}${b.subtitle ? ` <span>${esc(b.subtitle)}</span>` : ''}</h1>
        <div class="prose">${b.summary.map((p) => `<p>${p}</p>`).join('')}</div>
        ${b.quote ? quoteBlock(b.quote) : ''}
        <dl class="kunye">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        <div class="buy"><p>Kitabı bulabileceğiniz yerler</p><ul>${links.map(([l, u]) => `<li>${ext(u, esc(l), 'btn btn--ink')}</li>`).join('')}<li>${waBtn(waMsg, 'WhatsApp’tan sor')}</li></ul></div>
        ${b.authors ? `<div class="authors"><h2>Kitapta yer alan yazarlar <span class="count">${b.authors.length}</span></h2><p>${b.authors.map(esc).join(' · ')}</p></div>` : ''}
      </div>
    </div>
    <nav class="pn" aria-label="Aynı kategorideki kitaplar">
      ${prev ? `<a class="pn__p" href="../${prev.slug}/"><span>Önceki</span>${esc(full(prev))}</a>` : '<span></span>'}
      ${next ? `<a class="pn__n" href="../${next.slug}/"><span>Sonraki</span>${esc(full(next))}</a>` : '<span></span>'}
    </nav>
  </div>
</article>`;
  const firstSentence = b.summary[0].replace(/<[^>]+>/g, '');
  // Başlıkta tür de geçer (aramada "… masal kitabı", "… antoloji" diye arananlar için); uzun adlarda atlanır.
  const tur = { siir: 'şiir', masal: 'masal kitabı', derleme: 'antoloji' }[b.cat];
  const uzun = `${full(b)} (${tur}) | Ayşegül Topaç`;
  const desc = kisalt(`${full(b)} (${[b.publisher, b.date].filter(Boolean).join(', ')}). ${firstSentence}`);
  return layout({
    waMsg, ogType: 'book',
    title: tur && uzun.length <= 60 ? uzun : `${full(b)} | Ayşegül Topaç`, desc,
    p: b.href, depth: 2, body, ogImage: b.cover ? `img/kapak/${b.slug}.webp` : undefined, ogAlt: `${full(b)} kitap kapağı`,
    ld: [{
      '@type': 'Book', '@id': abs(b.href), url: abs(b.href), name: full(b), inLanguage: 'tr', description: firstSentence, genre: b.kind,
      ...(b.cover ? { image: abs(`img/kapak/${b.slug}.webp`) } : {}),
      [b.role === 'Derleyen' ? 'editor' : 'author']: YAZAR(),
      ...(b.publisher ? { publisher: { '@type': 'Organization', name: b.publisher } } : {}),
      ...(isoAy(b.date) ? { datePublished: isoAy(b.date) } : {}),
      ...(b.isbn ? { isbn: b.isbn } : {}), ...(b.pages ? { numberOfPages: b.pages } : {}),
    }, crumbLd(['Kitaplar', 'kitaplar/'], [full(b), b.href])],
  });
}

function ortakPage() {
  const chips = [['hepsi', 'Tümü'], ['siir', 'Şiir'], ['oyku', 'Öykü'], ['deneme', 'Deneme'], ['cocuk', 'Çocuk']];
  const cnt = (k) => (k === 'hepsi' ? ortak.length : ortak.filter((o) => o.types.includes(k)).length);
  const body = `${pageHead('Ortak kitaplar', `Ayşegül Topaç’ın şiir, öykü ve denemeleriyle yer aldığı ${ortakTum.length} antoloji. Liste 1000Kitap’taki yazar sayfasından derlendi; bir kitap birden çok türde yazı içerebilir.`)}
<div class="sec"><div class="wrap">
  <form class="flt" id="flt" role="search" aria-label="Ortak kitapları süz">
    <div class="flt__chips" role="group" aria-label="Tür">${chips.map(([k, l], i) => `<button type="button" class="chip" data-t="${k}" aria-pressed="${i === 0}">${l} <span>${cnt(k)}</span></button>`).join('')}</div>
    <div class="flt__row">
      <label class="flt__f"><span>Kitap adı</span><input type="search" id="q" placeholder="Ara" autocomplete="off"></label>
      <label class="flt__f"><span>Yıl</span><select id="y"><option value="">Tüm yıllar</option>${ortakYears.map((y) => `<option>${y}</option>`).join('')}</select></label>
      <label class="flt__f"><span>Yayınevi</span><select id="p"><option value="">Tüm yayınevleri</option>${ortakPubs.map(([p, n]) => `<option value="${esc(p)}">${esc(p)} (${n})</option>`).join('')}</select></label>
    </div>
    <p class="flt__n" id="n" aria-live="polite">${ortak.length} kitap</p>
  </form>
  <ul class="ok" id="ok">${ortak.map((o) => `<li data-t="${o.types.join(' ')}" data-y="${o.year}" data-p="${esc(o.pub)}" data-q="${esc(trLower(o.t))}">
    <a href="${esc(o.url)}" target="_blank" rel="noopener"><img src="../img/ortak/${o.id}.webp" width="120" height="180" alt="" loading="lazy" decoding="async">
    <span class="ok__t">${esc(o.t)}</span><span class="ok__m">${esc([o.pub, o.date].filter(Boolean).join(' · '))}${o.pages ? ` · ${o.pages} s.` : ''}</span>${o.typeText ? `<span class="ok__k">${o.typeText}</span>` : ''}</a></li>`).join('')}</ul>
  <p class="ok__none" id="none" hidden>Bu süzgeçlere uyan kitap yok.</p>
  ${ONIZ ? kilitNot(`${ortakTum.length} ortak kitabın en yeni ${ortak.length} tanesi gösteriliyor; tamamı tam sürümde.`) : ''}
</div></div>`;
  return layout({
    title: `Ayşegül Topaç’ın yer aldığı ${ortakTum.length} ortak kitap ve antoloji`,
    desc: `Ayşegül Topaç’ın şiir, öykü ve denemeleriyle yer aldığı ${ortakTum.length} ortak kitap ve antoloji; türe, yıla ve yayınevine göre süzülebilen tam liste.`,
    p: 'ortak-kitaplar/', depth: 1, body,
    ld: [pageLd('CollectionPage', 'Ayşegül Topaç’ın yer aldığı ortak kitaplar', 'ortak-kitaplar/'), crumbLd(['Ortak kitaplar', 'ortak-kitaplar/'])],
  });
}

function albumsPage() {
  const body = `${pageHead('Şiir albümleri', 'Ayşegül Topaç’ın şiirleri, Aydın Baş’ın müziğiyle üç albümde seslendirildi.')}
<section class="sec"><div class="wrap">
  ${albumTiles()}
</div></section>
<section class="sec"><div class="wrap narrow prose">
  <h2>Neden “sayfa”?</h2>
  <p>Topaç ömrü bir kitaba, yaşını da o kitabın sayfasına benzetiyor. İlk albümü ve ilk kitabı bu yüzden Sayfa 38 adını taşıyor; sonraki albümler Sayfa 39 ve Sayfa 40 olarak devam ediyor.</p>
  ${quoteBlock(quotes.omur)}
  <p>Şiirlerinin seslendirilmesini, kendi dizesini başka bir sesten yeniden okumak olarak anlatıyor: başka bir sesin nerede durduğunu, nerede nefes aldığını duymak. Seslendirmeler sayesinde şiirlerinin hiç tanımadığı insanlara ulaşmasını da kıymetli buluyor.</p>
  <p>Albümlerin şiir kitabı karşılığı: <a href="../kitaplar/sayfa-38-bir-dus-vurgunu/">Sayfa 38 – Bir Düş Vurgunu</a>.</p>
</div></section>`;
  return layout({
    title: 'Ayşegül Topaç şiir albümleri: Sayfa 38, Sayfa 39, Sayfa 40',
    desc: 'Ayşegül Topaç’ın şiirlerinin Aydın Baş’ın müziğiyle seslendirildiği üç albüm: Sayfa 38, Sayfa 39 ve Sayfa 40. Şiir listeleri ve dinleme bağlantıları.',
    p: 'siir-albumleri/', depth: 1, body,
    ld: [pageLd('CollectionPage', 'Ayşegül Topaç’ın şiir albümleri', 'siir-albumleri/'), crumbLd(['Şiir albümleri', 'siir-albumleri/'])],
  });
}

function pressPage() {
  const sources = [
    ['Seydişehir Gündem röportajı (4 Aralık 2026)', press[0].url, 'biyografi, eğitimler, yazıya bakışı'],
    ['Seydişehir Toroslar Gazetesi söyleşisi (24 Kasım 2026)', press[1].url, 'kitap sayıları, Pinhan Kültür ve Sanat Derneği görevi'],
    ['Seydişehir Toroslar Gazetesi (25 Ocak 2023)', press[3].url, 'Asonans dergisi, Sayfa 38 ve Sayfa 39 albümleri'],
    ['Yeni Ankara (22 Ocak 2026)', press[2].url, 'ödül'],
    ['1000Kitap yazar sayfası', site.binkitap, 'kısa biyografi, ortak kitaplar listesi'],
    ['Kitapyurdu yazar sayfası', site.kitapyurdu, 'kitap künyeleri'],
    ['D&R', 'https://www.dr.com.tr/kitap/sayfa-38-bir-dus-vurgunu/edebiyat/deneme-yazin/urunno=0002099906001', 'Sayfa 38 künyesi, kapak görselleri'],
    [`Instagram ${site.instagramHandle}`, site.instagram, 'albüm bilgileri, Aurora ve Apollo, hazırlanan kitaplar, fuar duyurusu'],
  ];
  const body = `${pageHead('Basın ve ödüller', 'Ayşegül Topaç’ın aldığı ödül, hakkında çıkan haber ve söyleşiler.')}
<section class="sec"><div class="wrap">
  ${awards.map((a) => awardCard(a, '../', true)).join('')}
</div></section>
<section class="sec"><div class="wrap">
  <div class="sh"><h2>Haberler ve söyleşiler</h2></div>
  ${ONIZ ? pressList(press.slice(0, 2)) + kilitNot(`${press.length} haber ve söyleşinin 2’si gösteriliyor; tamamı tam sürümde.`) : pressList(press)}
  <figure class="pressfig"><img src="../img/foto/asonans.webp" width="1000" height="750" alt="Ayşegül Topaç, Asonans dergisinin kurucusu Gamze Demirezen ile dergiyi tanıtırken" loading="lazy" decoding="async"><figcaption>Seydişehir, Ocak 2023. Asonans dergisinin tanıtımı. Fotoğraf: Seydişehir Toroslar Gazetesi</figcaption></figure>
</div></section>
<section class="sec" id="kaynaklar"><div class="wrap narrow">
  <h2>Bu sitedeki bilgilerin kaynakları</h2>
  <p>Sitedeki biyografi, künye ve tarih bilgileri aşağıdaki açık kaynaklardan derlendi.</p>
  <ul class="src">${sources.map(([l, u, n]) => `<li>${ext(u, l)}<span>${n}</span></li>`).join('')}</ul>
</div></section>`;
  return layout({
    title: 'Ayşegül Topaç: ödül, röportajlar ve basında çıkan haberler',
    desc: 'Ayşegül Topaç’ın aldığı Yazarlık Başarı ve Onur Ödülü, hakkında çıkan haberler, röportajlar ve söyleşiler; sitedeki bilgilerin kaynakları.',
    p: 'basin-oduller/', depth: 1, body,
    ld: [pageLd('CollectionPage', 'Ayşegül Topaç: basın ve ödüller', 'basin-oduller/'), crumbLd(['Basın ve ödüller', 'basin-oduller/'])],
  });
}

function notFound() {
  // 404 sayfası herhangi bir derinlikte sunulabildiği için kök-göreli yol kullanır.
  const html = layout({ title: 'Sayfa bulunamadı | Ayşegül Topaç', desc: 'Aradığınız sayfa bulunamadı.', p: '404.html', depth: 0, body: `${pageHead('Bu sayfa yok', 'Aradığınız sayfa taşınmış ya da hiç yazılmamış olabilir.')}<div class="sec"><div class="wrap"><p><a class="btn btn--ink" href="./">Ana sayfaya dön</a> <a class="btn btn--line-ink" href="kitaplar/">Kitaplara bak</a></p></div></div>` });
  return html.replace(/(href|src)="(?!https?:|\/|#|mailto:)([^"]*)"/g, `$1="${BASE}$2"`).replace(/href="\/\.\/"/g, 'href="/"');
}

function lockPage() {
  return layout({ title: 'Tam sürümde | Ayşegül Topaç', desc: 'Bu içerik önizleme sürümünde yer almıyor.', p: 'tam-surumde/', depth: 1, body: `${pageHead('Bu bölüm tam sürümde', 'Önizleme sürümünde yalnızca seçili içerikler açık. Aradığınız sayfa sitenin tam sürümünde yer alıyor.')}<div class="sec"><div class="wrap"><p><a class="btn btn--ink" href="../">Ana sayfaya dön</a> <a class="btn btn--line-ink" href="../kitaplar/">Açık kitaplara bak</a></p></div></div>` });
}

// ───────── yaz
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, 'static'), OUT, { recursive: true });
fs.mkdirSync(path.join(OUT, 'css'), { recursive: true });
fs.mkdirSync(path.join(OUT, 'js'), { recursive: true });
const vtCss = books.map((b) => `.vt-${b.slug}{view-transition-name:k-${b.slug}}`).join('');
fs.writeFileSync(path.join(OUT, 'css/site.css'), fontCss() + '\n' + fs.readFileSync(path.join(SRC, 'style.css'), 'utf8') + '\n' + vtCss + '\n');
fs.copyFileSync(path.join(SRC, 'theme-renkli.css'), path.join(OUT, 'css/renkli.css'));
fs.copyFileSync(path.join(SRC, 'site.js'), path.join(OUT, 'js/site.js'));
fs.copyFileSync(path.join(SRC, 'tema.js'), path.join(OUT, 'js/tema.js'));

const pages = [
  ['index.html', home()], ['hakkinda/index.html', about()], ['kitaplar/index.html', booksPage()],
  ...books.filter((b) => !b.locked).map((b) => [`${b.href}index.html`, bookPage(b)]),
  ['ortak-kitaplar/index.html', ortakPage()], ['siir-albumleri/index.html', albumsPage()], ['basin-oduller/index.html', pressPage()],
  ...(ONIZ ? [['tam-surumde/index.html', lockPage()]] : [['404.html', notFound()]]),
];
// Eski adres (GitHub Pages): tam site alan adına taşındıysa içerik yerine yönlendirme sayfaları yazılır.
// Önizleme sürümü aynı adreste /onizleme/ altında kalır.
const TASINDI = !ONIZ && process.env.SITE_TASINDI;
if (TASINDI) {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const stub = (yol) => {
    const hedef = `${TASINDI}/${yol}`;
    return `<!doctype html>\n<html lang="tr"><head><meta charset="utf-8"><title>Ayşegül Topaç</title><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="canonical" href="${hedef}"><meta http-equiv="refresh" content="0; url=${hedef}"><meta property="og:title" content="Ayşegül Topaç"><meta property="og:url" content="${hedef}"><meta property="og:image" content="${TASINDI}/img/og.jpg?v=${OG_VER}"></head><body><p><a href="${hedef}">Bu site ${TASINDI.replace(/^https?:\/\//, '')} adresine taşındı, buradan devam edin.</a></p></body></html>\n`;
  };
  let n = 0;
  for (const [f] of pages) {
    const yol = f === '404.html' ? '' : f.replace(/index\.html$/, '');
    for (const on of f === '404.html' ? [''] : ['', 'renkli/']) {
      const t = path.join(OUT, on, f);
      fs.mkdirSync(path.dirname(t), { recursive: true });
      fs.writeFileSync(t, stub(yol));
      n++;
    }
  }
  fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nAllow: /\n');
  console.log(`taşındı: ${n} yönlendirme sayfası → ${TASINDI}`);
  process.exit(0);
}
if (ONIZ) {
  // Önizlemede üretilmeyen sayfalara giden site içi bağlantılar "tam sürümde" sayfasına yönlenir.
  const varOlan = new Set(pages.map(([f]) => f));
  for (const pg of pages) {
    const dir = path.posix.dirname(pg[0]);
    const kok = dir === '.' ? '' : '../'.repeat(dir.split('/').length);
    pg[1] = pg[1].replace(/href="(?!https?:|\/|#|mailto:|tel:)([^"#]*)(#[^"]*)?"/g, (m, h) => {
      const yol = h.split('?')[0];
      if (/\.[a-z0-9]+$/i.test(yol) && !yol.endsWith('.html')) return m; // stil, görsel, yazı tipi
      const hedef = path.posix.normalize(path.posix.join(dir, yol || '.')).replace(/\/$/, ''); // "tam-surumde/../" → "." (ana sayfa)
      const f = (hedef === '.' || hedef === '' ? '' : hedef + '/') + 'index.html';
      return varOlan.has(f) ? m : `href="${kok}tam-surumde/"`;
    });
  }
}
for (const [f, html] of pages) {
  const t = path.join(OUT, f);
  fs.mkdirSync(path.dirname(t), { recursive: true });
  fs.writeFileSync(t, html);
}

// Eski /renkli/ adresleri (ayrı renkli kopya döneminden, paylaşılmış bağlantılar) aynı sayfaya yönlendirir.
for (const [f] of ONIZ ? [] : pages) {
  if (f === '404.html') continue;
  const hedef = BASE + f.replace(/index\.html$/, '');
  const t = path.join(OUT, 'renkli', f);
  fs.mkdirSync(path.dirname(t), { recursive: true });
  fs.writeFileSync(t, `<!doctype html>\n<html lang="tr"><head><meta charset="utf-8"><title>Ayşegül Topaç</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${hedef}">${site.url ? `<link rel="canonical" href="${site.url}/${f.replace(/index\.html$/, '')}">` : ''}</head><body><p><a href="${hedef}">Bu sayfa taşındı, buradan devam edin.</a></p></body></html>\n`);
}

if (!ONIZ) {
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n${site.url ? `Sitemap: ${site.url}/sitemap.xml\n` : ''}`);
if (site.url) {
  const urls = pages.filter(([f]) => f !== '404.html').map(([f]) => `<url><loc>${site.url}/${f.replace(/index\.html$/, '')}</loc></url>`).join('');
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
}
fs.writeFileSync(path.join(OUT, '.htaccess'), `ErrorDocument 404 /404.html
Options -Indexes
<IfModule mod_headers.c>
  Header always set X-Content-Type-Options "nosniff"
  Header always set X-Frame-Options "DENY"
  Header always set Referrer-Policy "strict-origin-when-cross-origin"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains" env=HTTPS
  Header always set Content-Security-Policy "default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
  <FilesMatch "\\.(woff2|webp|jpg|svg|css|js)$">
    Header set Cache-Control "public, max-age=2592000"
  </FilesMatch>
</IfModule>
`);
// Aynı başlıkların Cloudflare karşılığı (.htaccess orada okunmaz).
fs.writeFileSync(path.join(OUT, '_headers'), `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  Content-Security-Policy: default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; font-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'

/css/*
  Cache-Control: public, max-age=2592000

/js/*
  Cache-Control: public, max-age=2592000

/img/*
  Cache-Control: public, max-age=2592000

/fonts/*
  Cache-Control: public, max-age=2592000
`);
}
console.log(ONIZ ? `önizleme: ${pages.length} sayfa · ${books.filter((b) => !b.locked).length}/${books.length} kitap açık · ${ortak.length}/${ortakTum.length} ortak kitap → public/onizleme/` : `${pages.length} sayfa · ${books.length} kitap · ${ortak.length} ortak kitap → public/`);
