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
  '010/111/010': 2, '101/111': 3, '111/010/010': 3,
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
    const id = agirlikliSec(Object.keys(SEKIL).filter(x => yerler(t, x).length), rng);
    el.push({ id, renk: renkler[i] + 1 });
    t = koy(t, id, ...iyiYer(t, id)).tahta;
  }
  return karistir(el, rng);
}

const cizgiPuani = n => 5 * n * (n + 1); // 10, 30, 60, 100...
const TEMIZ = 300;

const yeniOyun = (rekor, rng) => ({ tahta: bosTahta(), el: dagit(bosTahta(), rng), puan: 0, kombo: 0, bos: 0, hamle: 0, eskiRekor: rekor, bitti: false });
const yeniKayit = rng => ({
  v: 1, oyun: yeniOyun(0, rng), rekor: 0,
  ist: { oyun: 0, toplam: 0, hamle: 0, cizgi: 0, enKombo: 0, enHamle: 0, temiz: 0 },
  ayar: { ses: true, titresim: true, tema: 'oto' },
});
const oynanir = o => o.el.some(p => p && yerler(o.tahta, p.id).length);
const oyunuSay = S => { S.ist.oyun++; S.ist.toplam += S.oyun.puan; };

/** Eldeki i. parçayı (r, c)'ye koyar, S'yi günceller. Geçersizse null döner ve hiçbir şey değişmez. */
function hamle(S, i, r, c, rng) {
  const o = S.oyun, p = o.el[i];
  if (!p || o.bitti || !sigar(o.tahta, p.id, r, c)) return null;
  const k = koy(o.tahta, p.id, r, c, p.renk), n = k.satir.length + k.sutun.length;
  if (n) { o.kombo++; o.bos = 0; } else if (++o.bos >= KOMBO_SURE) o.kombo = 0;
  const temiz = n > 0 && k.tahta.every(v => !v);
  const kazanc = SEKIL[p.id].h.length + cizgiPuani(n) * Math.max(1, o.kombo) + (temiz ? TEMIZ : 0);
  o.tahta = k.tahta; o.puan += kazanc; o.hamle++;
  o.el[i] = null;
  const yeniEl = o.el.every(x => !x);
  if (yeniEl) o.el = dagit(o.tahta, rng);
  S.rekor = Math.max(S.rekor, o.puan);
  const t = S.ist;
  t.hamle++; t.cizgi += n; t.temiz += temiz;
  t.enKombo = Math.max(t.enKombo, o.kombo); t.enHamle = Math.max(t.enHamle, kazanc);
  if (!oynanir(o)) { o.bitti = true; oyunuSay(S); }
  return { ...k, n, kazanc, temiz, kombo: o.kombo, yeniEl, bitti: o.bitti };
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
  const o = k.oyun, renkMi = x => sayi(x) && x <= RENK;
  const saglam = o && Array.isArray(o.tahta) && o.tahta.length === N * N && o.tahta.every(renkMi)
    && Array.isArray(o.el) && o.el.length === 3 && o.el.some(Boolean)
    && o.el.every(p => p === null || (p && Object.prototype.hasOwnProperty.call(SEKIL, p.id) && renkMi(p.renk) && p.renk))
    && ['puan', 'kombo', 'bos', 'hamle', 'eskiRekor'].every(a => sayi(o[a])) && typeof o.bitti === 'boolean';
  if (saglam) S.oyun = o; else S.oyun.eskiRekor = S.rekor;
  return S;
}

const M = { N, RENK, KOMBO_SURE, SEKIL, bosTahta, sigar, yerler, koy, iyiYer, dagit, cizgiPuani, TEMIZ, yeniKayit, hamle, bastan, kayitCoz };
if (typeof module !== 'undefined') module.exports = M; else kok.M = M;
})(this);
