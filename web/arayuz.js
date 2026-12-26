'use strict';
const $ = s => document.querySelector(s);
const kareler = $('#kareler'), efekt = $('#efekt'), elKutu = $('#el'), tutulan = $('#tutulan'), pencere = $('#pencere');
const sayi = n => n.toLocaleString('tr-TR');
const azHareket = matchMedia('(prefers-reduced-motion: reduce)'), geceSorgu = matchMedia('(prefers-color-scheme: dark)');

// ---- Kayıt: uygulamada Android'in kalıcı deposu, tarayıcıda localStorage
const ANAHTAR = 'taskare1';
const oku = () => { try { return window.Kabuk ? Kabuk.oku() : localStorage.getItem(ANAHTAR); } catch { return null; } };
function kaydet() {
  const m = JSON.stringify(S);
  try { window.Kabuk ? Kabuk.yaz(m) : localStorage.setItem(ANAHTAR, m); } catch { /* depo kapalıysa oyun yine sürer */ }
}
const S = M.kayitCoz(oku());
kaydet(); // ilk açılışta dağıtılan el de saklansın

// ---- Android kabuğunun çağırdıkları
function kenarPay() { // üst, sağ, alt, sol sistem çubukları ve çentik (CSS pikseli)
  if (window.Kabuk) Kabuk.pay().split(',').forEach((v, i) => document.documentElement.style.setProperty('--k' + 'usal'[i], v + 'px'));
}
function temaUygula() {
  const t = S.ayar.tema, koyu = t === 'koyu' || (t === 'oto' && (window.Kabuk ? Kabuk.gece() : geceSorgu.matches));
  document.documentElement.dataset.tema = koyu ? 'koyu' : 'acik';
  window.Kabuk?.cubuk(koyu);
}
function geri() {
  if (!pencere.open || S.oyun.bitti) return false; // oyun bittiyse geri tuşu uygulamadan çıkar
  pencere.close(); return true;
}
geceSorgu.addEventListener('change', temaUygula);
kenarPay(); temaUygula();

// ---- Çizim
for (let k = 0; k < 64; k++) kareler.append(document.createElement('i'));
const kare = [...kareler.children];
function parcaCiz({ id, renk }) {
  const s = M.SEKIL[id], d = document.createElement('div');
  d.className = 'parca'; d.style.setProperty('--en', s.en); d.style.setProperty('--boy', s.boy);
  for (const [r, c] of s.h) { const i = document.createElement('i'); i.className = 'tas r' + renk; i.style.setProperty('--r', r); i.style.setProperty('--c', c); d.append(i); }
  return d;
}
function tahtaCiz() { S.oyun.tahta.forEach((v, k) => { kare[k].className = v ? 'tas r' + v : ''; }); }
function elCiz(yeni) {
  elKutu.replaceChildren(...S.oyun.el.map((p, i) => {
    const y = document.createElement('div'); y.className = 'yuva' + (yeni ? ' gir' : ''); y.dataset.i = i;
    if (p) { y.append(parcaCiz(p)); if (!M.yerler(S.oyun.tahta, p.id).length) y.classList.add('sigmaz'); }
    return y;
  }));
}
function ustCiz() {
  const o = S.oyun;
  $('#puan').textContent = sayi(o.puan); $('#rekor').textContent = sayi(S.rekor);
  $('#oyun').classList.toggle('rekorda', o.eskiRekor > 0 && o.puan > o.eskiRekor);
  $('#kombo').textContent = o.kombo > 1 ? `Kombo ×${o.kombo}` : '';
  $('#kombo').style.opacity = 1 - o.bos * .3; // sönükleştikçe kombo bitmeye yaklaşır
}
function hepsiniCiz(yeni) { tahtaCiz(); elCiz(yeni); ustCiz(); $('#oyun').classList.toggle('bitti', S.oyun.bitti); }

// ---- Sürükleme
let tut = null, dokunuldu = false;
elKutu.addEventListener('pointerdown', e => {
  const y = e.target.closest('.yuva'), p = y && S.oyun.el[y.dataset.i];
  if (tut || !p || S.oyun.bitti || e.button) return;
  e.preventDefault(); dokunuldu = true;
  const i = +y.dataset.i, kutu = kareler.getBoundingClientRect();
  tut = { i, p, y, no: e.pointerId, s: M.SEKIL[p.id], kutu, h: kutu.width / 8, yerler: M.yerler(S.oyun.tahta, p.id), hedef: null };
  tutulan.style.setProperty('--h', tut.h + 'px');
  tutulan.replaceChildren(parcaCiz(p)); y.classList.add('bos');
  tasi(e); Ses('al');
});
function tasi(e) {
  const { s, h, kutu } = tut;
  // Parça parmağın üstünde durur; ekranın altına yaklaşınca aralık kapanır ki yatayda en alt satıra da ulaşılsın
  const alt = innerHeight - parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ka') || 0);
  const x = tut.x = e.clientX - s.en * h / 2, y = tut.ust = e.clientY - Math.min(h * 1.3, Math.max(0, alt - e.clientY)) - s.boy * h;
  tutulan.style.transform = `translate(${x}px,${y}px)`;
  const c = (x - kutu.left) / h, r = (y - kutu.top) / h;
  let en = .85, hedef = null;
  for (const [a, b] of tut.yerler) { const u = Math.hypot(a - r, b - c); if (u < en) { en = u; hedef = [a, b]; } }
  if (String(hedef) !== String(tut.hedef)) { tut.hedef = hedef; golge(); }
}
function golge() {
  tahtaCiz();
  if (!tut?.hedef) return;
  const [r, c] = tut.hedef, k = M.koy(S.oyun.tahta, tut.p.id, r, c, tut.p.renk);
  for (const [a, b] of tut.s.h) kare[(r + a) * 8 + c + b].className = 'golge r' + tut.p.renk;
  k.dolu.forEach((_, n) => { if (k.satir.includes(n / 8 | 0) || k.sutun.includes(n % 8)) kare[n].className += ' silinecek r' + tut.p.renk; });
}
addEventListener('pointermove', e => { if (tut && e.pointerId === tut.no) tasi(e); });
addEventListener('pointerup', e => {
  if (!tut || e.pointerId !== tut.no) return;
  tasi(e);
  if (tut.hedef) birak(); else vazgec();
});
addEventListener('pointercancel', e => { if (tut && e.pointerId === tut.no) vazgec(); });
addEventListener('resize', () => { if (tut) vazgec(); });
addEventListener('blur', () => { if (tut) vazgec(); });

function vazgec() {
  const { y, x, ust, s, h } = tut, k = y.getBoundingClientRect(), m = tutulan.firstChild;
  tut = null; tahtaCiz(); Ses('don');
  const bit = () => { m.remove(); y.classList.remove('bos'); };
  if (azHareket.matches) return bit();
  m.animate({ transform: ['none', `translate(${k.left + k.width / 2 - x - s.en * h / 2}px,${k.top + k.height / 2 - ust - s.boy * h / 2}px) scale(.55)`] },
    { duration: 170, easing: 'cubic-bezier(.3,0,.2,1)' }).onfinish = bit;
}
function birak() {
  const { i, hedef: [r, c], s, p } = tut;
  tut = null; tutulan.replaceChildren();
  const rekordu = S.oyun.eskiRekor > 0 && S.oyun.puan > S.oyun.eskiRekor;
  const h = M.hamle(S, i, r, c);
  kaydet(); // canlandırmadan önce: uygulama şu an kapansa bile hamle saklı
  hepsiniCiz(h.yeniEl);
  Ses('koy');
  for (const [a, b] of s.h) kare[(r + a) * 8 + c + b].classList.add('kondu');
  if (h.n) {
    silEfekti(h, r, c);
    yaziEfekti(h, r + s.boy / 2, c + s.en / 2);
    Ses('sil', h.n, h.kombo);
  }
  if (S.ayar.titresim) navigator.vibrate?.(h.n ? 25 + 12 * h.n : 9);
  if (!rekordu && S.oyun.eskiRekor > 0 && S.oyun.puan > S.oyun.eskiRekor && !h.bitti) { duyur('Yeni rekor!'); Ses('rekor'); }
  if (h.bitti) { const o = S.oyun; setTimeout(() => { if (S.oyun === o) bittiAc(true); }, 1100); }
}
function silEfekti({ dolu, tahta }, r, c) {
  if (azHareket.matches) return;
  dolu.forEach((v, k) => {
    if (!v || tahta[k]) return;
    const i = document.createElement('i'), a = k / 8 | 0, b = k % 8;
    i.className = 'tas r' + v; i.style.setProperty('--r', a); i.style.setProperty('--c', b); efekt.append(i);
    i.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.12)', opacity: 1, offset: .3 }, { transform: 'scale(.2) rotate(45deg)', opacity: 0 }],
      { duration: 340, delay: 28 * (Math.abs(a - r) + Math.abs(b - c)), fill: 'both', easing: 'ease-in' }).onfinish = () => i.remove();
  });
}
function yaziEfekti(h, r, c) {
  const y = document.createElement('div'); y.className = 'kazanc';
  const ust = h.temiz ? 'Tahta tertemiz!' : h.n > 1 ? `${h.n} çizgi` : '';
  if (ust) { const u = document.createElement('small'); u.textContent = ust; y.append(u); }
  y.append('+' + sayi(h.kazanc));
  y.style.top = Math.min(80, Math.max(14, r * 12.5)) + '%'; y.style.left = Math.min(76, Math.max(24, c * 12.5)) + '%';
  efekt.append(y);
  y.animate([{ transform: 'translate(-50%,-30%) scale(.7)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .18 },
    { transform: 'translate(-50%,-60%) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-95%) scale(1)', opacity: 0 }], { duration: 1100, easing: 'ease-out' }).onfinish = () => y.remove();
}
let duyuruSaat;
function duyur(m) { const d = $('#duyuru'); d.textContent = m; d.classList.add('acik'); clearTimeout(duyuruSaat); duyuruSaat = setTimeout(() => d.classList.remove('acik'), 1800); }

// ---- Pencereler. Dış metin (sürüm notu) yalnız textContent ile yazılır.
const isler = {
  kapat: () => pencere.close(),
  yeni() { M.bastan(S); kaydet(); pencere.close(); hepsiniCiz(true); if (yeniSurum) guncelSor(); },
  sor() { pencereAc(`<h2>Bu oyun bitsin mi?</h2><p>${sayi(S.oyun.puan)} puanlık oyunun kapanır. Rekorun ve istatistiklerin kalır.</p><button class="ana" data-is="yeni">Yeni oyun başlat</button><button data-is="kapat">Oyuna dön</button>`); },
  ses() { S.ayar.ses = !S.ayar.ses; ayarDegisti(); Ses('koy'); },
  titresim() { S.ayar.titresim = !S.ayar.titresim; ayarDegisti(); if (S.ayar.titresim) navigator.vibrate?.(20); },
  tema(b) { S.ayar.tema = b.dataset.t; ayarDegisti(); temaUygula(); },
  guncel: () => guncelSor(),
  kur() { iniyor = true; kurDugme(); Kabuk.guncelle(); },
};
pencere.addEventListener('click', e => {
  const b = e.target.closest('[data-is]');
  if (b) isler[b.dataset.is](b);
  else if (e.target === pencere) geri(); // karartıya dokunma
});
pencere.addEventListener('cancel', e => { if (S.oyun.bitti) e.preventDefault(); });
pencere.addEventListener('close', () => { if (S.oyun.bitti) bittiAc(); }); // biten oyunun üstünde açılan pencere kapanınca sonuç geri gelir
function pencereAc(html) { pencere.innerHTML = `<div class="kart">${html}</div>`; if (!pencere.open) pencere.showModal(); }

const anahtar = (ad, is) => `<button class="satir" role="switch" aria-checked="${S.ayar[is]}" data-is="${is}">${ad}<span class="anahtar"></span></button>`;
function menuAc() {
  dokunuldu = true;
  const t = S.ist, bilgi = [['Oynanan', t.oyun], ['Ortalama puan', t.oyun ? Math.round(t.toplam / t.oyun) : 0], ['Silinen çizgi', t.cizgi], ['Konan parça', t.hamle],
    ['En iyi hamle', t.enHamle], ['En uzun kombo', t.enKombo]];
  pencereAc(`<h2>Taşkare</h2>
    ${yeniSurum ? '<button class="ana" data-is="guncel">Güncelleme hazır</button>' : ''}
    <button class="${yeniSurum ? '' : 'ana'}" data-is="kapat">Devam et</button><button data-is="${S.oyun.hamle ? 'sor' : 'kapat'}">Yeni oyun</button>
    <section>${anahtar('Ses', 'ses')}${anahtar('Titreşim', 'titresim')}
    <div class="satir">Tema<span class="secim">${[['oto', 'Oto'], ['acik', 'Açık'], ['koyu', 'Koyu']].map(([k, ad]) => `<button data-is="tema" data-t="${k}" aria-pressed="${S.ayar.tema === k}">${ad}</button>`).join('')}</span></div></section>
    <dl>${bilgi.map(([ad, v]) => `<div><dt>${ad}</dt><dd>${sayi(v)}</dd></div>`).join('')}</dl>`);
}
function ayarDegisti() {
  kaydet();
  for (const b of pencere.querySelectorAll('[role=switch]')) b.setAttribute('aria-checked', S.ayar[b.dataset.is]);
  for (const b of pencere.querySelectorAll('[data-t]')) b.setAttribute('aria-pressed', S.ayar.tema === b.dataset.t);
}
$('#menuAc').addEventListener('click', menuAc);
function bittiAc(sesli) {
  const o = S.oyun, rekor = o.puan > o.eskiRekor;
  if (sesli) Ses(rekor ? 'rekor' : 'bitti');
  pencereAc(`<h2>${rekor ? 'Yeni rekor!' : 'Yer kalmadı'}</h2><div class="sonuc">${sayi(o.puan)}</div><p>${rekor ? (o.eskiRekor ? `Önceki rekorun ${sayi(o.eskiRekor)}` : 'İlk rekorun') : `Rekorun ${sayi(S.rekor)}`}</p>
    <button class="ana" data-is="yeni">Yeniden oyna</button>`);
}

// ---- Güncelleme: pencere yalnız açılışta (henüz dokunulmadıysa) ya da oyun bitince çıkar; arada menüde bekler
const SURUM = 'https://raw.githubusercontent.com/abdurrahmanayd1n/taskare/main/surum.json', ARA = 6 * 3600e3;
let yeniSurum = null, iniyor = false, sonBakis = 0;
async function guncelBak() {
  if (!window.Kabuk || Date.now() - sonBakis < ARA) return;
  try {
    const r = await fetch(SURUM, { cache: 'no-store' }), s = await r.json();
    if (!r.ok) return;
    sonBakis = Date.now();
    if (!(s.kod > Kabuk.surum())) return;
    yeniSurum = s; $('#menuAc').classList.add('yeni');
    if (!dokunuldu && !pencere.open) guncelSor();
  } catch { /* internet yoksa oyun sürer, sonraki açılışta yine bakılır */ }
}
function guncelSor() {
  pencereAc(`<h2>Yeni sürüm: <span id="gAd"></span></h2><p id="gNot"></p><p>Oyunun, rekorun ve ayarların korunur. Android kurulum için onay ister.</p>
    <button class="ana" id="kur" data-is="kur"></button><button data-is="kapat">Sonra</button>`);
  $('#gAd').textContent = yeniSurum.ad; $('#gNot').textContent = yeniSurum.not; kurDugme();
}
function kurDugme() { const b = $('#kur'); if (b) { b.disabled = iniyor; b.textContent = iniyor ? 'İndiriliyor…' : 'Güncelle'; } }
function guncelHazir() { iniyor = false; kurDugme(); } // indirme bitti ya da olmadı
document.addEventListener('visibilitychange', () => { if (!document.hidden) { dokunuldu = false; guncelBak(); } });

hepsiniCiz();
if (S.oyun.bitti) bittiAc();
guncelBak();
