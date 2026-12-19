// İlk boyamadan önce çalışır (head içinde, engelleyici): kayıtlı seçim koyuysa renkli temayı kapatır.
// Varsayılan her zaman açık (renkli) tema; sistemin koyu modu dikkate alınmaz.
(() => {
  let koyu = false;
  try { koyu = localStorage.getItem('tema') === 'koyu'; } catch { /* depolama kapalı */ }
  document.documentElement.dataset.tema = koyu ? 'koyu' : 'acik';
  if (!koyu) return;
  const renkli = document.getElementById('tema-renkli');
  if (renkli) renkli.media = 'not all';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = '#110e1d';
})();
