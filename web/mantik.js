// Saf oyun mantığı: ekran, ses ve kayıt yeri bilmez. test.js bunu Node'da sınar.
(function (kok) {
'use strict';
const N = 8, RENK = 7, KOMBO_SURE = 3; // kombo, silmesiz geçen 3. hamlede biter

// Taban şekil: gelme ağırlığı. Dönüş ve aynaları otomatik türetilir, ağırlık aralarında bölünür.
const TABAN = {
  '1': 3, '11': 5, '111': 8, '1111': 8, '11111': 5,
  '11/11': 8, '111/111': 9, '111/111/111': 5,
  '10/11': 8, '100/111': 13, '100/100/111': 7,
  '010/111': 9, '011/110': 9,
  '10/01': 4, '100/010/001': 3,
};
const SEKIL = {};
for (const [taban, agirlik] of Object.entries(TABAN)) {
  const bicim = new Set();
  let g = taban.split('/').map(x => [...x]);
  for (let i = 0; i < 8; i++) {
    bicim.add(g.map(x => x.join('')).join('/'));
    g = i === 3 ? g.map(x => [...x].reverse()) : g[0].map((_, c) => g.map(x => x[c]).reverse());
  }
  for (const id of bicim) {
    const sat = id.split('/'), h = [];
    sat.forEach((x, r) => [...x].forEach((v, c) => { if (v === '1') h.push([r, c]); }));
    SEKIL[id] = { id, h, boy: sat.length, en: sat[0].length, agirlik: agirlik / bicim.size };
  }
}

const bosTahta = () => Array(N * N).fill(0);
const sigar = (t, id, r, c) => {
  const s = SEKIL[id];
  return r >= 0 && c >= 0 && r + s.boy <= N && c + s.en <= N && s.h.every(([a, b]) => !t[(r + a) * N + c + b]);
};
function yerler(t, id) {
  const y = [];
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (sigar(t, id, r, c)) y.push([r, c]);
  return y;
}
/** Parçayı koyar, dolan satır ve sütunları birlikte siler. t değişmez. */
function koy(t, id, r, c, renk = 1) {
  const dolu = t.slice(), dizi = [...Array(N).keys()];
  for (const [a, b] of SEKIL[id].h) dolu[(r + a) * N + c + b] = renk;
  const satir = dizi.filter(i => dizi.every(j => dolu[i * N + j]));
  const sutun = dizi.filter(j => dizi.every(i => dolu[i * N + j]));
  const tahta = dolu.map((v, k) => satir.includes(k / N | 0) || sutun.includes(k % N) ? 0 : v);
  return { dolu, tahta, satir, sutun };
}

function agirlikliSec(idler, rng) {
  let x = rng() * idler.reduce((a, id) => a + SEKIL[id].agirlik, 0);
  return idler.find(id => (x -= SEKIL[id].agirlik) < 0) || idler[idler.length - 1];
}
/** En çok çizgi silen, eşitlikte en çok komşuya değen yer. */
function iyiYer(t, id) {
  let en = -1, sec;
  for (const [r, c] of yerler(t, id)) {
    const k = koy(t, id, r, c);
    let p = (k.satir.length + k.sutun.length) * 100;
    for (const [a, b] of SEKIL[id].h) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const i = r + a + x, j = c + b + y;
      if (i < 0 || j < 0 || i >= N || j >= N || t[i * N + j]) p++;
    }
    if (p > en) { en = p; sec = [r, c]; }
  }
  return sec;
}
function karistir(d, rng) {
  for (let i = d.length - 1; i > 0; i--) { const j = rng() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
/** Üçlü sırayla sanal tahtaya konarak seçilir; bu yüzden üçünü de yerleştirmenin en az bir yolu hep vardır. */
function dagit(t, rng = Math.random) {
  const renkler = karistir([...Array(RENK).keys()], rng), el = [];
  for (let i = 0; i < 3; i++) {
    const uygun = Object.keys(SEKIL).filter(x => yerler(t, x).length);
    let id = agirlikliSec(uygun, rng);
    // Yarı olasılıkla birkaç aday çekilip çizgi silebilen yeğlenir: kombo kovalamak mümkün olsun
    if (rng() < .5) for (let n = 0; n < 5; n++) {
      const k = koy(t, id, ...iyiYer(t, id));
      if (k.satir.length + k.sutun.length) break;
      id = agirlikliSec(uygun, rng);
    }
    el.push({ id, renk: renkler[i] + 1 });
    t = koy(t, id, ...iyiYer(t, id)).tahta;
  }
  return karistir(el, rng);
}

const CIZGI = [0, 10, 20, 60, 120, 200, 300];
// Block Blast oynanış videosundaki puanlarla sınandı: taban x kombo, kombo 6'dan sonra 1,5 ve 11'den sonra 2 kat
const cizgiPuani = (n, kombo) => CIZGI[Math.min(n, 6)] * kombo * (kombo > 10 ? 2 : kombo > 5 ? 1.5 : 1);
const TEMIZ = 300;

const yeniOyun = (rekor, rng) => ({ tahta: bosTahta(), el: dagit(bosTahta(), rng), puan: 0, kombo: 0, bos: 0, hamle: 0, eskiRekor: rekor, bitti: false });
const yeniKayit = rng => ({
  v: 1, oyun: yeniOyun(0, rng), rekor: 0,
  gun: null, gunler: [], enSeri: 0, // günlük bulmaca: sürmekte olan, tamamlanan tarihler, en uzun seri
  ist: { oyun: 0, toplam: 0, hamle: 0, cizgi: 0, enKombo: 0, enHamle: 0, temiz: 0 },
  ayar: { ses: true, titresim: true, tema: 'oto' },
});
const oynanir = o => o.el.some(p => p && yerler(o.tahta, p.id).length);
const oyunuSay = S => { S.ist.oyun++; S.ist.toplam += S.oyun.puan; };

// ---- Günlük bulmaca. Tarih "2026-12-27" biçiminde; aynı gün herkese aynı tahta ve hedef gelir.
const TARIH = /^\d{4}-\d\d-\d\d$/;
const gunEkle = (g, n) => new Date(Date.parse(g + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const tarihMi = g => typeof g === 'string' && TARIH.test(g) && !isNaN(Date.parse(g + 'T00:00:00Z'));
const gunNo = g => Math.round(Date.parse(g + 'T00:00:00Z') / 864e5);
function tohumlu(t) {
  return () => { t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 2 ** 32; };
}
function gunBolum(g) {
  const no = gunNo(g), r = tohumlu(no * 7919), tahta = bosTahta(), inci = bosTahta();
  const renk = karistir([1, 2, 3, 4, 5, 6, 7], r), dik = r() < .5;
  const kareler = karistir([...Array(32).keys()].map(k => [k / 4 | 0, k % 4]), r).slice(0, 11 + (r() * 3 | 0));
  const puanGunu = no % 3 === 0, inciSayi = puanGunu ? 0 : 3 + (r() * 3 | 0);
  kareler.forEach(([a, b], i) => { // yarısı çizilir, öbür yarısı aynası
    for (const c of [b, 7 - b]) { const k = dik ? c * 8 + a : a * 8 + c; tahta[k] = renk[i % 3]; if (i < inciSayi) inci[k] = 1; }
  });
  // Baştan dolu çizgi kalmasın
  for (let a = 0; a < 8; a++) for (const f of [c => a * 8 + c, c => c * 8 + a]) if ([...Array(8).keys()].every(c => tahta[f(c)])) for (const c of [3, 4]) { tahta[f(c)] = 0; inci[f(c)] = 0; }
  const n = inci.reduce((x, y) => x + y);
  return { tahta, inci, hedef: n ? { tur: 'inci', n } : { tur: 'puan', n: 400 + (r() * 5 | 0) * 100 } };
}
function gunBaslat(S, g, rng) {
  const b = gunBolum(g);
  S.gun = { ...yeniOyun(0, rng), tahta: b.tahta, el: dagit(b.tahta, rng), tarih: g, hedef: b.hedef, inci: b.inci, toplanan: 0, kazandi: false };
}
/** Bugüne ya da bugün henüz oynanmadıysa düne kadar kesintisiz gün sayısı. */
function seri(gunler, bugun) {
  let g = gunler.includes(bugun) ? bugun : gunEkle(bugun, -1), n = 0;
  while (gunler.includes(g)) { n++; g = gunEkle(g, -1); }
  return n;
}

/** Eldeki i. parçayı (r, c)'ye koyar, S'yi günceller. Geçersizse null döner ve hiçbir şey değişmez. */
function hamle(S, i, r, c, rng, o = S.oyun) {
  const p = o.el[i], gunluk = o === S.gun;
  if (!p || o.bitti || !sigar(o.tahta, p.id, r, c)) return null;
  const k = koy(o.tahta, p.id, r, c, p.renk), n = k.satir.length + k.sutun.length;
  // Kombo silinen çizgi kadar büyür. Kopunca -1'e iner: kopuştan sonraki ilk ikili silme de 1'den başlar
  if (n) { o.kombo = Math.max(1, o.kombo + n); o.bos = 0; } else if (++o.bos >= KOMBO_SURE) o.kombo = -1;
  const temiz = n > 0 && k.tahta.every(v => !v);
  const cizgi = n ? cizgiPuani(n, o.kombo) : 0, kazanc = SEKIL[p.id].h.length + cizgi + (temiz ? TEMIZ : 0);
  o.tahta = k.tahta; o.puan += kazanc; o.hamle++;
  o.el[i] = null;
  const yeniEl = o.el.every(x => !x);
  if (yeniEl) o.el = dagit(o.tahta, rng);
  const inciler = [];
  if (gunluk) {
    k.dolu.forEach((v, x) => { if (v && !k.tahta[x] && o.inci[x]) { o.inci[x] = 0; inciler.push(x); } });
    o.toplanan += inciler.length;
    o.kazandi = (o.hedef.tur === 'inci' ? o.toplanan : o.puan) >= o.hedef.n;
    if (o.kazandi && !S.gunler.includes(o.tarih)) { S.gunler.push(o.tarih); S.enSeri = Math.max(S.enSeri, seri(S.gunler, o.tarih)); }
  } else S.rekor = Math.max(S.rekor, o.puan);
  const t = S.ist;
  t.hamle++; t.cizgi += n; t.temiz += temiz;
  t.enKombo = Math.max(t.enKombo, o.kombo - 1); // ekranda yazan sayı
  t.enHamle = Math.max(t.enHamle, kazanc);
  o.bitti = o.kazandi || !oynanir(o);
  if (o.bitti && !gunluk) oyunuSay(S);
  return { ...k, inciler, n, cizgi, kazanc, temiz, kombo: o.kombo, yeniEl, bitti: o.bitti };
}
/** Yeni oyun başlatır; yarım bırakılan oyun da istatistiğe girer. */
function bastan(S, rng) {
  if (!S.oyun.bitti && S.oyun.hamle) oyunuSay(S);
  S.oyun = yeniOyun(S.rekor, rng);
}

/** Kayıt metnini okur. Bozuk ya da eksik parça varsayılana döner, sağlam olan korunur. */
function kayitCoz(metin, rng) {
  const S = yeniKayit(rng);
  let k;
  try { k = JSON.parse(metin); } catch { return S; }
  if (!k || typeof k !== 'object') return S;
  const sayi = x => Number.isSafeInteger(x) && x >= 0;
  if (sayi(k.rekor)) S.rekor = k.rekor;
  for (const a in S.ist) if (sayi(k.ist?.[a])) S.ist[a] = k.ist[a];
  for (const a of ['ses', 'titresim']) if (typeof k.ayar?.[a] === 'boolean') S.ayar[a] = k.ayar[a];
  if (['oto', 'acik', 'koyu'].includes(k.ayar?.tema)) S.ayar.tema = k.ayar.tema;
  if (sayi(k.enSeri)) S.enSeri = k.enSeri;
  if (Array.isArray(k.gunler)) S.gunler = [...new Set(k.gunler.filter(tarihMi))];
  // 1.0'da olup sonra kaldırılan şekiller elde kaldıysa oyun bozulmasın, tekliye döner
  for (const p of Array.isArray(k.oyun?.el) ? k.oyun.el : []) if (p && ['010/111/010', '101/111', '111/101', '11/01/11', '11/10/11', '111/010/010', '010/010/111', '100/111/100', '001/111/001'].includes(p.id)) p.id = '1';
  const renkMi = x => sayi(x) && x <= RENK;
  const saglam = o => o && Array.isArray(o.tahta) && o.tahta.length === N * N && o.tahta.every(renkMi)
    && Array.isArray(o.el) && o.el.length === 3 && o.el.some(Boolean)
    && o.el.every(p => p === null || (p && Object.prototype.hasOwnProperty.call(SEKIL, p.id) && renkMi(p.renk) && p.renk))
    && ['puan', 'bos', 'hamle', 'eskiRekor'].every(a => sayi(o[a])) && (o.kombo === -1 || sayi(o.kombo)) && typeof o.bitti === 'boolean';
  if (saglam(k.oyun)) S.oyun = k.oyun; else S.oyun.eskiRekor = S.rekor;
  const g = k.gun;
  if (saglam(g) && tarihMi(g.tarih) && Array.isArray(g.inci) && g.inci.length === N * N && g.inci.every(x => x === 0 || x === 1)
    && sayi(g.toplanan) && typeof g.kazandi === 'boolean') { S.gun = g; g.hedef = gunBolum(g.tarih).hedef; }
  return S;
}

const M = { N, RENK, KOMBO_SURE, SEKIL, bosTahta, sigar, yerler, koy, iyiYer, dagit, cizgiPuani, TEMIZ, yeniKayit, hamle, bastan, gunEkle, gunBolum, gunBaslat, seri, kayitCoz };
if (typeof module !== 'undefined') module.exports = M; else kok.M = M;
})(this);
