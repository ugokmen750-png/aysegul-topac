// Ayşegül Topaç — site içeriği. Tüm metinler ve kitap listesi buradan yönetilir.
// Künye bilgileri (ISBN, sayfa, tarih) build sırasında src/veri/*.json dosyalarından tamamlanır.

export const site = {
  // Alan adı belli olunca buraya yaz (örn. "https://www.aysegultopac.com"); canonical, og:image ve sitemap buna göre üretilir.
  url: '',
  name: 'Ayşegül Topaç',
  tagline: 'Şair ve çocuk kitapları yazarı',
  description:
    'Şair ve çocuk kitapları yazarı Ayşegül Topaç’ın biyografisi, şiir kitabı, masal ve boyama kitapları, derlediği antolojiler, şiir albümleri ve aldığı ödüller.',
  instagram: 'https://www.instagram.com/terapitadinnda/',
  instagramHandle: '@terapitadinnda',
  // Kitaplar hakkında bilgi için WhatsApp hattı (uluslararası biçim, + ve boşluk olmadan).
  // Numara sitede yazıyla gösterilmez; yalnızca WhatsApp düğmesinin bağlantısında kullanılır.
  whatsapp: '905444187336',
  binkitap: 'https://1000kitap.com/yazar/aysegul-topac',
  kitapyurdu: 'https://www.kitapyurdu.com/yazar/aysegul-topac/273364.html',
};

// 13 Aralık 2026'dan sonra kendiliğinden gizlenir (site.js).
export const event = {
  until: '2026-12-13',
  title: '24. Ankara Kitap Fuarı',
  days: '6–10',
  month: 'Aralık 2026',
  text: 'Ayşegül Topaç 6–10 Aralık 2026 tarihlerinde, 14.00–18.00 arasında Pinhan Kitap standında okurlarıyla buluşuyor.',
  place: 'ATO Congresium, Ankara · Stant A-208',
};

export const cats = [
  {
    id: 'siir',
    title: 'Şiir',
    intro: 'Ayşegül Topaç’ın ilk kitabı; şiirlerini ve denemelerini bir araya getiriyor.',
  },
  {
    id: 'masal',
    title: 'Masal kitapları',
    intro:
      'İlkokul ve ortaokul çağındaki çocuklar için yazılmış resimli masallar. Topaç, çocuk kitaplarının çoğunu kendisi resimliyor.',
  },
  {
    id: 'boyama',
    title: 'Boyama kitapları',
    intro: 'Masal kahramanlarının boyama kitapları. Hepsi Temmuz 2026’da Koç Yayınları’ndan çıktı.',
  },
  {
    id: 'derleme',
    title: 'Derlediği kitaplar',
    intro: 'Ayşegül Topaç’ın derleyen olarak hazırladığı, onlarca yazarı bir araya getiren antolojiler.',
  },
];

export const books = [
  // ───── Şiir
  {
    slug: 'sayfa-38-bir-dus-vurgunu',
    cat: 'siir',
    title: 'Sayfa 38',
    subtitle: 'Bir Düş Vurgunu',
    role: 'Yazan',
    publisher: 'Lora Yayıncılık',
    date: '2024',
    pages: 410,
    size: '13,5 × 21 cm',
    isbn: '9786256473386',
    binding: 'Karton kapak',
    kind: 'Şiir, deneme',
    cover: { w: 471, h: 742 },
    summary: [
      'Ayşegül Topaç’ın ilk kitabı. “Bir kimyacıdan şair olur mu?” sorusuyla açılıyor ve ömrü bir kitaba, yaşı da o kitabın sayfasına benzetiyor: kitap, yazarın otuz sekizinci sayfasında yazdıklarından oluşuyor.',
      'Şiirleri ve denemeleri bir araya getiren 410 sayfalık kitap, okuru kendi içine dönmeye ve şifayı kendinde aramaya çağırıyor. Aynı adı taşıyan şiir albümüyle birlikte okunabilir.',
    ],
    quote: { text: 'Eğer ki ömür bir kitap ise, kitabın 38. sayfasındayım.', source: 'Kitabın tanıtım yazısından' },
    links: {
      'D&R': 'https://www.dr.com.tr/kitap/sayfa-38-bir-dus-vurgunu/edebiyat/deneme-yazin/urunno=0002099906001',
      '1000Kitap': 'https://1000kitap.com/kitap/sayfa-38-bir-dus-vurgunu--455334',
    },
  },

  // ───── Masal
  {
    slug: 'loranin-bahcesi',
    cat: 'masal',
    title: 'Lora’nın Bahçesi',
    ky: '715151',
    date: 'Ocak 2025',
    kind: 'Masal',
    cover: { w: 448, h: 401 },
    summary: [
      'Kuşlara ve kelebeklere meraklı Lora, doğanın içinde kendine ait bir bahçe bulur. Çiçekleri, ağaçları ve kuşları tanıdıkça hem doğayı hem de kendi geçmişini keşfeder.',
      'Üç kitaplık dizinin ilk kitabı.',
    ],
    links: { '1000Kitap': 'https://1000kitap.com/kitap/lora-nin-bahcesi--483169' },
  },
  {
    slug: 'loranin-bahcesi-2',
    cat: 'masal',
    title: 'Lora’nın Bahçesi 2',
    publisher: 'Koç Yayınları',
    date: 'Şubat 2025',
    pages: 24,
    size: '22 × 22 cm',
    kind: 'Masal',
    cover: { w: 423, h: 428 },
    summary: [
      'Lora bu kez kuşların dünyasına yönelir ve onlara renkli kartonlardan bir yuva yapmaya girişir. Annesi ve arkadaşı Kiraz da ona yardım eder.',
      'Kiraz’la aralarında yaşanan küçük bir kıskançlık, ikisine de birbirine güvenmeyi ve birlikte çalışmayı öğretir.',
    ],
    links: { '1000Kitap': 'https://1000kitap.com/kitap/lora-nin-bahcesi-2--483170' },
  },
  {
    slug: 'loranin-bahcesi-3',
    cat: 'masal',
    title: 'Lora’nın Bahçesi 3',
    ky: '717873',
    kind: 'Masal',
    cover: { w: 582, h: 600 },
    summary: [
      'Lora artık ilkokula gidiyor. Arkadaşı Mine ile geri dönüşüm malzemelerinden kuşlar ve kelebekler için yıldızlı bir ev yapmaya koyulurlar.',
      'Dans kursuna gidip gelirken projelerini bitirir, dostluklarını da büyütürler.',
    ],
  },
  {
    slug: 'ayperi-ve-renkli-orgu-sisleri',
    cat: 'masal',
    title: 'Ayperi ve Renkli Örgü Şişleri',
    ky: '717866',
    kind: 'Masal',
    cover: { w: 581, h: 600 },
    summary: [
      'Ayperi, deniz kenarındaki kasabasında babaannesiyle yaşayan bir kız çocuğu. Bir sabah yumurta dolu sepetiyle yola çıkar; düşer, üzülür, sonra yeniden ayağa kalkar.',
      'Hayvan dostlarıyla kurduğu hayalî sohbetler ve babaannesinin sözleri eşliğinde hayal kurmanın, emek vermenin ve şükretmenin değerini anlatan bir hikâye.',
    ],
  },
  {
    slug: 'ruyanin-dunyasi',
    cat: 'masal',
    title: 'Rüya’nın Dünyası',
    ky: '720935',
    kind: 'Masal',
    cover: { w: 577, h: 600 },
    summary: [
      'Karlı dağların eteğindeki bir köyde yaşayan Rüya harfleri karıştırır, arkadaşlarına uyum sağlamakta zorlanır; ailesi de onu anlamakta güçlük çeker. Rüya’nın fark edilmemiş bir sırrı vardır: disleksi.',
      'Kitap, disleksiyi bir çocuğun iç dünyasından ve ailesinin sabrıyla birlikte anlatıyor. Topaç’ın disleksi eğitmenliği eğitimi aldığını da hatırlatmak gerek.',
    ],
  },
  {
    slug: 'doruk-ve-su-perisi-fureyya',
    cat: 'masal',
    title: 'Doruk ve Su Perisi Füreyya',
    ky: '722786',
    kind: 'Masal',
    cover: { w: 578, h: 600 },
    summary: ['Doruk ile su perisi Füreyya’nın masalı. Ciltli ve kuşe kâğıda basılı, resimli bir kitap.'],
  },
  {
    slug: 'lina-ve-dus-tohumu',
    cat: 'masal',
    title: 'Lina ve Düş Tohumu',
    ky: '730130',
    kind: 'Masal',
    cover: { w: 589, h: 600 },
    summary: ['Lina ile düş tohumunun masalı. Ciltli ve kuşe kâğıda basılı, 48 sayfalık resimli bir kitap.'],
  },
  {
    slug: 'demir-ve-isik-perisi',
    cat: 'masal',
    title: 'Demir ve Işık Perisi',
    ky: '758867',
    kind: 'Masal',
    cover: { w: 589, h: 600 },
    summary: ['Demir ile ışık perisinin masalı. Topaç’ın 2026’da yayımlanan masal kitabı; 48 sayfa.'],
  },
  {
    slug: 'aysunun-hayranlik-penceresi',
    cat: 'masal',
    title: 'Aysu’nun Hayranlık Penceresi',
    subtitle: 'Sânî-i Bâsir',
    publisher: 'Koç Yayınları',
    kind: 'Masal',
    cover: { w: 440, h: 448 },
    summary: [
      'Aysu çevresine dikkatle bakan, gördüğü her şeyi anlamaya çalışan bir çocuk. Düşen bir yaprak, gökyüzündeki kuşlar, sayılar ve harfler onun gözünde birer şekilden ibaret değil; her birinin anlatacak bir hikâyesi var.',
      'Öğrendikçe merakı, merakı arttıkça da dünyadaki düzene duyduğu hayranlık büyüyor. Masal çocuklara bakmayı, görmeyi ve düşünmeyi, küçük şeylerde büyük anlamlar aramayı öneriyor.',
      'Ayşegül Topaç’ın masalları arasında saydığı dokuzuncu kitap. Alt başlığı “Sânî-i Bâsir”.',
    ],
  },
  {
    slug: 'liya-ve-kar-perisi',
    cat: 'masal',
    title: 'Liya ve Kar Perisi',
    publisher: 'Koç Yayınları',
    isbn: '9786255012210',
    kind: 'Masal',
    cover: { w: 590, h: 603 },
    summary: [
      'Liya karlarla konuşabilen, doğayı koruyan, çevresine sevgi dağıtan bir kız çocuğu. Hayalleri kışın büyülü dünyasında gerçeğe dönüşüyor.',
      'Kar perisi ortadan kaybolunca bu dünya tehlikeye giriyor; büyüyü yeniden uyandırmak Liya’nın cesaretine ve iyiliğine kalıyor.',
    ],
    quote: { text: 'Gerçek sihir, sevgiyle başlar…', source: 'Kitabın arka kapağından' },
  },

  // ───── Boyama
  {
    slug: 'loranin-bahcesi-1-2-3-boyama-kitabi',
    cat: 'boyama',
    title: 'Lora’nın Bahçesi 1-2-3',
    subtitle: 'Boyama Kitabı',
    ky: '760215',
    kind: 'Boyama kitabı',
    cover: { w: 586, h: 600 },
    summary: ['Lora’nın Bahçesi dizisindeki üç masalın sahnelerinden oluşan boyama kitabı.'],
  },
  {
    slug: 'ayperi-boyama-kitabi',
    cat: 'boyama',
    title: 'Ayperi',
    subtitle: 'Boyama Kitabı',
    ky: '760218',
    kind: 'Boyama kitabı',
    cover: { w: 580, h: 600 },
    summary: ['Ayperi ve Renkli Örgü Şişleri masalının boyama kitabı.'],
  },
  {
    slug: 'doruk-ve-lina-boyama-kitabi',
    cat: 'boyama',
    title: 'Doruk ve Lina',
    subtitle: 'Boyama Kitabı',
    ky: '760214',
    kind: 'Boyama kitabı',
    cover: { w: 594, h: 600 },
    summary: ['Doruk ve Lina’nın masallarından sahnelerle hazırlanmış boyama kitabı.'],
  },
  {
    slug: 'demir-ve-isik-perisi-boyama-kitabi',
    cat: 'boyama',
    title: 'Demir ve Işık Perisi',
    subtitle: 'Boyama Kitabı',
    ky: '760216',
    kind: 'Boyama kitabı',
    cover: { w: 594, h: 600 },
    summary: ['Demir ve Işık Perisi masalının boyama kitabı.'],
  },
  {
    slug: 'aysu-ve-ruyanin-harflerle-dansi-boyama-kitabi',
    cat: 'boyama',
    title: 'Aysu ve Rüya’nın Harflerle Dansı',
    subtitle: 'Boyama Kitabı',
    ky: '760213',
    kind: 'Boyama kitabı',
    cover: { w: 589, h: 600 },
    summary: ['Aysu ve Rüya’nın harflerle tanıştığı, 16 sayfalık boyama kitabı.'],
  },

  // ───── Derleme
  {
    slug: 'aurora-ve-apollo', cover: { w: 594, h: 930 },
    cat: 'derleme',
    title: 'Aurora ve Apollo',
    role: 'Derleyen',
    coRole: 'Nur Lavinya Bozkurt ile birlikte',
    publisher: 'Pinhan Kitap',
    date: '2026',
    kind: 'Antoloji',
    summary: [
      'Pinhan Kültür ve Sanat Derneği’nin yayın kolu Pinhan Kitap’tan çıkan antoloji, 46 yazarın metinlerini bir araya getiriyor.',
      'Derleyenler Ayşegül Topaç ve Nur Lavinya Bozkurt, editör Mustafa Asım Kahyaoğlu. Kapak tasarımı Aziz İba ile Ayşegül Topaç’a ait.',
    ],
    people: { Editör: 'Mustafa Asım Kahyaoğlu', 'Kapak tasarımı': 'Aziz İba, Ayşegül Topaç' },
    links: { 'Pinhan Kitap (Instagram)': 'https://www.instagram.com/pinhan.kitap/' },
  },
  {
    slug: 'lemurya-ve-atlantis',
    cat: 'derleme',
    title: 'Lemurya ve Atlantis',
    role: 'Derleyen',
    publisher: 'Koç Yayınları',
    date: 'Aralık 2025',
    pages: 218,
    isbn: '9786255668813',
    kind: 'Antoloji · şiir, öykü, deneme',
    cover: { w: 385, h: 566 },
    bin: 'lemurya-ve-atlantis--518537',
    summary: ['Şiir, öykü ve denemelerden oluşan antoloji. Ayşegül Topaç’ın Koç Yayınları’ndan çıkan ikinci derlemesi.'],
    people: { Editör: 'Mustafa Asım Kahyaoğlu', Tasarım: 'Demet Gök' },
    links: { '1000Kitap': 'https://1000kitap.com/kitap/lemurya-ve-atlantis--518537' },
  },
  {
    slug: 'kristal-acilar-arcturus',
    cat: 'derleme',
    title: 'Kristal Acılar',
    subtitle: 'Arcturus',
    role: 'Derleyen',
    ky: '712584',
    date: 'Aralık 2024',
    kind: 'Antoloji · şiir, öykü, deneme',
    cover: { w: 378, h: 600 },
    bin: 'kristal-acilar-arcturus--471559',
    summary: ['Şiir, öykü ve denemeleri bir araya getiren 296 sayfalık antoloji. Topaç’ın Koç Yayınları’ndaki ilk derlemesi.'],
    people: { Editör: 'Asya Nur Şener', Tasarım: 'Demet Gök' },
    links: { '1000Kitap': 'https://1000kitap.com/kitap/kristal-acilar-arcturus--471559' },
  },
  {
    slug: 'kutsanmis-ruhlar',
    cat: 'derleme',
    title: 'Kutsanmış Ruhlar',
    role: 'Derleyen',
    ky: '692168',
    kind: 'Antoloji',
    cover: { w: 412, h: 600 },
    summary: [
      'Ayşegül Topaç’ın derlediği ilk ortak kitap. Yirmi yazarın metinlerini bir araya getiriyor ve Kaf Suresi’nin 22. ayetiyle açılıyor.',
    ],
    authors: [
      'Züleyha Öksüz', 'Birsen Eker', 'Mutlu Kılıç', 'Canan Gören', 'Aydın Baş', 'Sabire Kahyaoğlu Kaya',
      'Nur Lavinya Bozkurt', 'Nuray Sezen', 'Murat Emir Yıldız', 'Nevin Şenay Öztürk', 'Fatma Aydın Şahin',
      'Ahmet Baş', 'Ayça Sinem Şişmanca', 'Nuray Özbek', 'Elif Esinti', 'Sibel Kaya', 'Leyla Yaman',
      'Yurdanur Avcı', 'Hakan Karcı', 'Mucize Fatma İnan',
    ],
  },
];

// Topaç'ın Instagram'da "vakti gelince" diye andığı kitaplar.
export const upcoming = ['Sedef’in Denizinde Bir Nefes', 'Lisa ve Papatyalar', 'Dua ve Ezgi: Sihirli Altın Harfler'];

export const albums = [
  {
    no: '38',
    title: 'Sayfa 38',
    note: 'Topaç’ın şiirlerinden oluşan ilk albüm. Müzik Aydın Baş’a ait.',
    tracks: ['Dua', 'Gurbet', 'Aldanıp Durma', 'Son Fasıl', 'Masal'],
    links: {
      YouTube: 'https://youtu.be/oJf5z2GkUgY',
      'Spotify (Gurbet)': 'https://open.spotify.com/track/47EV6jGrHCS36wHMpDxtnl',
    },
  },
  {
    no: '39',
    title: 'Sayfa 39',
    note: '2023’te Bydin Sound etiketiyle yayımlandı. Müzik Aydın Baş, keman Deniz Yazıcı, miks ve mastering Besim Koçak.',
    tracks: ['İzahat', 'Asude'],
    links: {
      YouTube: 'https://youtu.be/vvIoiKLOHxs',
      Spotify: 'https://open.spotify.com/album/63tAUZ01kmmvNN8bUvK4Qw',
    },
  },
  {
    no: '40',
    title: 'Sayfa 40',
    note: 'Albümden tekli olarak çıkan “Sabr” şiiri, Bydin etiketiyle dijital platformlarda.',
    tracks: ['Sabr'],
    links: { 'Instagram’da izle': 'https://www.instagram.com/reel/C8So7rKtrvO/' },
  },
];

export const awards = [
  {
    title: 'Yazarlık Başarı ve Onur Ödülü',
    org: '23. Altın Başarı Ödülleri',
    date: '22 Ocak 2026',
    place: '29 Ekim Şair Baki Nedim Kültür Merkezi, Altındağ / Ankara',
    text: 'Spiker Dünyası’nın düzenlediği 23. Altın Başarı Ödülleri’nde Ayşegül Topaç, Yazarlık Başarı ve Onur Ödülü’ne değer görüldü.',
    source: { name: 'Yeni Ankara', url: 'https://www.yeniankara.com.tr/ankara/altindagda-23-altin-basari-odulleri-sahiplerini-buldu-151843' },
  },
];

export const press = [
  {
    date: '4 Aralık 2026',
    outlet: 'Seydişehir Gündem',
    title: 'Yazar Ayşegül Topaç ile şiir, masal ve insanın özü üzerine röportaj',
    kind: 'Röportaj',
    url: 'https://www.seydisehirgundem.com/haber-yazar-aysegul-topac-ile-siir-masal-ve-insanin-ozu-uzerine-roportaj-16997.html',
  },
  {
    date: '24 Kasım 2026',
    outlet: 'Seydişehir Toroslar Gazetesi',
    title: 'Seydişehir’den Ankara’ya uzanan bir edebiyat yolculuğu',
    kind: 'Söyleşi',
    url: 'https://www.toroslargazetesi.com.tr/haber-seydisehirden-ankaraya-uzanan-bir-edebiyat-yolculugu-22243.html',
  },
  {
    date: '22 Ocak 2026',
    outlet: 'Yeni Ankara',
    title: 'Altındağ’da 23. Altın Başarı Ödülleri sahiplerini buldu',
    kind: 'Haber',
    url: 'https://www.yeniankara.com.tr/ankara/altindagda-23-altin-basari-odulleri-sahiplerini-buldu-151843',
  },
  {
    date: '25 Ocak 2023',
    outlet: 'Seydişehir Toroslar Gazetesi',
    title: 'Memleketi Seydişehir’e Asonans dergiyi tanıttı',
    kind: 'Haber',
    url: 'https://toroslargazetesi.com.tr/haber-memleketi-seydisehire-asonans-dergiyi-tanitti-17164.html',
  },
];

export const quotes = {
  kimya: {
    text: 'Kimyada maddenin hangi koşullarda değiştiğine baktım. Yazıda insanın değişirken hangi hâllerden geçtiğini gözlüyorum.',
    source: 'Seydişehir Gündem röportajı, 4 Aralık 2026',
  },
  iz: {
    text: 'Bir çocuk masalı bitirdiğinde kendi duygusuna biraz daha güvenebilsin isterim.',
    source: 'Seydişehir Gündem röportajı, 4 Aralık 2026',
  },
  omur: {
    text: 'Eğer ki ömür bir kitap ise, kitabın 38. sayfasındayım.',
    source: 'Sayfa 38 – Bir Düş Vurgunu',
  },
};

export const timeline = [
  ['1983', 'Konya’nın Seydişehir ilçesinde doğdu. İlk, orta ve lise öğrenimini Seydişehir’de tamamladı.'],
  ['Üniversite', 'Erciyes Üniversitesi’nde kimya, İstanbul Üniversitesi’nde çocuk gelişimi okudu.'],
  ['2023', 'Sayfa 38 albümü dijital platformlarda dinleyiciyle buluşmuştu; Sayfa 39 albümünden “İzahat” yayımlandı. Ankara merkezli Asonans dergisinin halkla ilişkiler yöneticiliğini yürüttü.'],
  ['2024', 'İlk kitabı Sayfa 38 – Bir Düş Vurgunu Lora Yayıncılık’tan çıktı. Kutsanmış Ruhlar ve Kristal Acılar – Arcturus antolojilerini derledi.'],
  ['2025', 'Lora’nın Bahçesi dizisiyle çocuk kitaplarına başladı; yıl içinde Koç Yayınları’ndan yedi masal kitabı yayımlandı. Aralık’ta Lemurya ve Atlantis çıktı.'],
  ['2026', 'Ocak’ta Yazarlık Başarı ve Onur Ödülü’nü aldı. Demir ve Işık Perisi ile beş boyama kitabı yayımlandı; Pinhan Kitap’tan Aurora ve Apollo çıktı. Aralık’ta 24. Ankara Kitap Fuarı’nda Pinhan Kitap standında imza günleri.'],
];
