'use strict';
const $ = s => document.querySelector(s);
const kareler = $('#kareler'), yazilar = $('#yazilar'), elKutu = $('#el'), tutulan = $('#tutulan'), pencere = $('#pencere'), tahta = $('#tahta');
const sayi = n => n.toLocaleString('tr-TR'), bekle = ms => new Promise(r => setTimeout(r, ms));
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

let mod = 'klasik', ekran = 'ana';
const aktif = () => mod === 'gunluk' ? S.gun : S.oyun;
function bugun() { const d = new Date(), i = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${i(d.getMonth() + 1)}-${i(d.getDate())}`; }
const tarihYaz = (g, o) => new Date(g + 'T12:00:00').toLocaleDateString('tr-TR', o);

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
  if (pencere.open) { if (ekran === 'oyun' && aktif().bitti) anaEkran(); else pencere.close(); return true; }
  if (ekran === 'oyun') { anaEkran(); return true; }
  return false;
}
geceSorgu.addEventListener('change', temaUygula);
kenarPay(); temaUygula();

// ---- Ana ekran
for (const [id, s] of [['istAc', 'cubuk'], ['ayarAc', 'cark'], ['evAc', 'ev'], ['menuAc', 'cark']]) $('#' + id).innerHTML = SIMGE[s];
$('#logo').innerHTML = ['TAŞ', 'KARE'].map((s, j) => `<span>${[...s].map((h, i) => `<i class="tas r${[4, 3, 1, 2, 7, 6, 5][j * 3 + i]}" style="--n:${j * 3 + i}">${h}</i>`).join('')}</span>`).join('');
const seriGun = () => M.seri(S.gunler, bugun());
function hafta() { // son 7 gün; bugün sonda
  const b = bugun();
  return `<span class="hafta">${[...Array(7).keys()].map(i => { const g = M.gunEkle(b, i - 6); return `<span class="${S.gunler.includes(g) ? 'tamam' : ''}${g === b ? ' bugun' : ''}"><i></i>${tarihYaz(g, { weekday: 'narrow' })}</span>`; }).join('')}</span>`;
}
function anaCiz() {
  const b = bugun(), tamam = S.gunler.includes(b), h = M.gunBolum(b).hedef, surer = S.gun?.tarih === b && !S.gun.bitti && S.gun.hamle, o = S.oyun, devam = o.hamle && !o.bitti;
  $('#gunAc').innerHTML = `<span class="kUst"><span><b>Günlük bulmaca</b><small>${tarihYaz(b, { day: 'numeric', month: 'long' })} · ${h.tur === 'inci' ? h.n + ' inci topla' : sayi(h.n) + ' puan yap'}</small></span>
    <span class="seri${seriGun() ? '' : ' yok'}">${SIMGE.alev}<b>${seriGun()}</b><small>gün</small></span></span>${hafta()}<span class="cagri">${tamam ? 'Bugün tamam ✓' : surer ? 'Devam et' : 'Oyna'}</span>`;
  $('#gunAc').classList.toggle('bitik', tamam);
  $('#klasikAc').innerHTML = `<span class="kUst"><span><b>Klasik</b><small>${devam ? `Süren oyun: ${sayi(o.puan)} puan` : 'Yer bitene kadar puan topla'}</small></span>
    <span class="seri">${SIMGE.tac}<b>${sayi(S.rekor)}</b><small>rekor</small></span></span><span class="cagri">${devam ? 'Devam et' : 'Oyna'}</span>`;
}
function ekranGec(e) { ekran = e; $('#ana').classList.toggle('gizli', e !== 'ana'); $('#oyun').classList.toggle('gizli', e !== 'oyun'); }
function anaEkran() { if (tut) vazgec(); if (pencere.open) pencere.close(); anaCiz(); ekranGec('ana'); if (yeniSurum && !soruldu) guncelSor(); }
function ac(m) {
  mod = m;
  if (m === 'gunluk') {
    const b = bugun();
    if (S.gunler.includes(b)) return istatistik();
    if (S.gun?.tarih !== b || S.gun.bitti) M.gunBaslat(S, b);
  } else if (S.oyun.bitti) M.bastan(S);
  kaydet(); basla();
}
function basla() {
  gorunen = aktif().puan; hepsiniCiz(true); ekranGec('oyun');
  kare.forEach((k, n) => canlandir(k, [{ transform: 'scale(.3)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: 16 * ((n / 8 | 0) + n % 8), fill: 'backwards', easing: 'cubic-bezier(.2,1.4,.4,1)' }));
}

// ---- Çizim
for (let k = 0; k < 64; k++) kareler.append(document.createElement('i'));
const kare = [...kareler.children];
const canlandir = (e, k, a) => azHareket.matches ? null : e.animate(k, a);
let gorunen = 0; // ekranda sayılmakta olan puan
function parcaCiz({ id, renk }) {
  const s = M.SEKIL[id], d = document.createElement('div');
  d.className = 'parca'; d.style.setProperty('--en', s.en); d.style.setProperty('--boy', s.boy);
  for (const [r, c] of s.h) { const i = document.createElement('i'); i.className = 'tas r' + renk; i.style.setProperty('--r', r); i.style.setProperty('--c', c); d.append(i); }
  return d;
}
const kareSinif = (o, v, k) => v ? `tas r${v}${o.inci?.[k] ? ' inci' : ''}` : '';
function tahtaCiz() { const o = aktif(); o.tahta.forEach((v, k) => { const s = kareSinif(o, v, k); if (kare[k].className !== s) kare[k].className = s; }); }
function elCiz(yeni) {
  const o = aktif();
  elKutu.replaceChildren(...o.el.map((p, i) => {
    const y = document.createElement('div'); y.className = 'yuva' + (yeni ? ' gir' : ''); y.dataset.i = i;
    if (p) { y.append(parcaCiz(p)); if (!M.yerler(o.tahta, p.id).length) y.classList.add('sigmaz'); }
    return y;
  }));
}
function puanYaz() {
  const o = aktif(), h = o.hedef;
  $('#puan').innerHTML = h?.tur === 'inci' ? `${SIMGE.inci}<span id="inciSay">${Math.max(0, h.n - o.toplanan)}</span>` : sayi(Math.round(gorunen)) + (h ? `<small>/${sayi(h.n)}</small>` : '');
}
function ustCiz() {
  const o = aktif(), h = o.hedef;
  $('#ust').innerHTML = h ? 'Günlük bulmaca' : `${SIMGE.tac}${sayi(S.rekor)}`;
  $('#ilerleme').hidden = !h;
  if (h) $('#ilerleme i').style.transform = `scaleX(${Math.min(1, (h.tur === 'inci' ? o.toplanan : o.puan) / h.n)})`;
  $('#oyun').classList.toggle('rekorda', !h && o.eskiRekor > 0 && o.puan > o.eskiRekor);
  const k = $('#kombo'); k.classList.toggle('acik', o.kombo > 1);
  if (o.kombo > 1) k.innerHTML = `Kombo${o.kombo > 2 ? ' ' + (o.kombo - 1) : ''}<span>${'<i></i>'.repeat(M.KOMBO_SURE - o.bos)}</span>`; // noktalar: kombo bitmeden kalan hamle
  tahta.dataset.alev = o.kombo > 10 ? 3 : o.kombo > 5 ? 2 : o.kombo > 1 ? 1 : 0; // çarpan basamakları
}
function hepsiniCiz(yeni) { $('#oyun').classList.remove('bitti'); yazilar.replaceChildren(); tahtaCiz(); elCiz(yeni); ustCiz(); puanYaz(); }
let sayan = 0;
function puanSay() { // puan akarak artar
  const o = aktif(), ilk = gorunen, son = o.puan, t0 = performance.now(), no = ++sayan, sure = Math.min(900, 250 + (son - ilk) * 4);
  const adim = t => {
    if (no !== sayan || aktif() !== o) return;
    const u = azHareket.matches ? 1 : Math.min(1, (t - t0) / sure); gorunen = ilk + (son - ilk) * (1 - (1 - u) ** 3); puanYaz();
    if (u < 1) requestAnimationFrame(adim);
  };
  requestAnimationFrame(adim);
  if (son - ilk > 9) canlandir($('#puan'), { transform: ['scale(1)', 'scale(1.18)', 'scale(1)'] }, { duration: 320, easing: 'ease-out' });
}

// ---- Sürükleme
let tut = null;
// Sürükleme tarayıcı için kaydırma hareketi sayılmasın; sayılırsa sonraki ilk düğme dokunuşu yutulur
elKutu.addEventListener('touchstart', e => e.preventDefault(), { passive: false });
elKutu.addEventListener('pointerdown', e => {
  const o = aktif(), y = e.target.closest('.yuva'), p = y && o.el[y.dataset.i];
  if (tut || !p || o.bitti || e.button) return;
  e.preventDefault();
  const kutu = kareler.getBoundingClientRect(), h = kutu.width / 8, s = M.SEKIL[p.id];
  tut = { i: +y.dataset.i, p, y, no: e.pointerId, s, kutu, h, yerler: M.yerler(o.tahta, p.id), hedef: null, alt: innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ka')) || 0) };
  tutulan.style.setProperty('--h', h + 'px');
  const m = parcaCiz(p); tutulan.replaceChildren(m); y.classList.add('bos');
  tasi(e);
  // Elden kalkış: tepsideki yerinden parmağın üstüne büyüyerek gelir
  const b = y.getBoundingClientRect();
  canlandir(m, { transform: [`translate(${b.left + b.width / 2 - tut.x - s.en * h / 2}px,${b.top + b.height / 2 - tut.ust - s.boy * h / 2}px) scale(.55)`, 'none'] }, { duration: 130, easing: 'cubic-bezier(.2,.8,.3,1)' });
  Ses.cal('al', 1, .7);
});
function tasi(e) {
  const { s, h, kutu } = tut;
  // Parça parmağın üstünde durur; ekranın altına yaklaşınca aralık kapanır ki yatayda en alt satıra da ulaşılsın
  const x = tut.x = e.clientX - s.en * h / 2, y = tut.ust = e.clientY - Math.min(h * 1.3, Math.max(0, tut.alt - e.clientY)) - s.boy * h;
  tutulan.style.transform = `translate(${x}px,${y}px)`;
  const c = (x - kutu.left) / h, r = (y - kutu.top) / h;
  let en = .85, hedef = null;
  for (const [a, b] of tut.yerler) { const u = Math.hypot(a - r, b - c); if (u < en) { en = u; hedef = [a, b]; } }
  if (String(hedef) !== String(tut.hedef)) { tut.hedef = hedef; golge(); }
}
function golge() {
  tahtaCiz();
  if (!tut?.hedef) return;
  const [r, c] = tut.hedef, o = aktif(), k = M.koy(o.tahta, tut.p.id, r, c, tut.p.renk);
  for (const [a, b] of tut.s.h) kare[(r + a) * 8 + c + b].className = 'tas golge r' + tut.p.renk;
  k.dolu.forEach((_, n) => { if (o.tahta[n] && (k.satir.includes(n / 8 | 0) || k.sutun.includes(n % 8))) kare[n].className = `tas silinecek r${tut.p.renk}${o.inci?.[n] ? ' inci' : ''}`; });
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
  tut = null; tahtaCiz(); Ses.cal('al', .7, .5);
  const bit = () => { m.remove(); y.classList.remove('bos'); };
  const a = canlandir(m, { transform: ['none', `translate(${k.left + k.width / 2 - x - s.en * h / 2}px,${k.top + k.height / 2 - ust - s.boy * h / 2}px) scale(.55)`] }, { duration: 170, easing: 'cubic-bezier(.3,0,.2,1)' });
  if (a) a.onfinish = bit; else bit();
}
function birak() {
  const { i, hedef: [r, c], s, p, kutu, h: kb } = tut, o = aktif(), rekordu = o.puan > o.eskiRekor;
  tut = null; tutulan.replaceChildren();
  const h = M.hamle(S, i, r, c, undefined, o);
  kaydet(); // canlandırmadan önce: uygulama şu an kapansa bile hamle saklı
  tahtaCiz(); elCiz(h.yeniEl); ustCiz(); if (o.hedef?.tur !== 'inci') puanSay();
  Ses.koy();
  const orta = (a, b) => [kutu.left + (b + .5) * kb, kutu.top + (a + .5) * kb];
  s.h.forEach(([a, b], n) => { // yerine oturma: basılır, yaylanır, toz kalkar
    const k = (r + a) * 8 + c + b;
    if (o.tahta[k]) canlandir(kare[k], [{ transform: 'scale(1.16)', filter: 'brightness(1.5)' }, { transform: 'scale(.9)', offset: .45 }, { transform: 'scale(1.04)', offset: .75 }, { transform: 'none', filter: 'none' }], { duration: 260, delay: n * 12 });
    if (!h.n) Efekt.toz(...orta(r + a, c + b), kb, p.renk);
  });
  if (h.n) patlat(h, r + (s.boy - 1) / 2, c + (s.en - 1) / 2, kb, kutu, p.renk, orta);
  if (S.ayar.titresim) navigator.vibrate?.(h.n ? 22 + 14 * h.n : 9);
  if (!o.hedef && !rekordu && o.eskiRekor > 0 && o.puan > o.eskiRekor && !h.bitti) { duyur('Yeni rekor!'); Efekt.konfeti(60); Ses.cal('kazan', 1.1, .6, .25); }
  if (h.bitti) bitir(o, h.n ? 900 : 500);
}
const OVGU = ['', '', 'Güzel!', 'Harika!', 'Muhteşem!', 'Efsane!'];
function patlat(h, r, c, kb, kutu, renk, orta) {
  const boy = kb * 8, o = aktif();
  for (const i of h.satir) Efekt.isin(kutu.left, kutu.top + (i + .5) * kb, boy, kb, false, (c + .5) * kb, renk);
  for (const j of h.sutun) Efekt.isin(kutu.left + (j + .5) * kb, kutu.top, boy, kb, true, (r + .5) * kb, renk);
  const cok = (h.satir.length + h.sutun.length) > 3; // çok kare birden kırılırken zayıf telefon zorlanmasın
  h.dolu.forEach((v, k) => { if (v && !h.tahta[k]) { const a = k / 8 | 0, b = k % 8; Efekt.kir(...orta(a, b), kb, v, .032 * (Math.abs(a - r) + Math.abs(b - c)), cok); } });
  Ses.sil(h.n, h.kombo);
  if (h.n > 1 || h.kombo > 3) { // çoklu silmede ve uzun komboda tahta sarsılır
    const g = Math.min(kb * .16, 2 + h.n * 1.5 + h.kombo * .3);
    canlandir(tahta, { transform: ['none', `translate(${g}px,${-g}px)`, `translate(${-g}px,${g * .7}px)`, `translate(${g * .6}px,${g * .5}px)`, `translate(${-g * .3}px,0)`, 'none'] }, { duration: 300 });
    Efekt.halka(...orta(r, c), kb * (1.4 + h.n * .5), RENKLER[renk][0]);
  }
  if (h.temiz) { Efekt.halka(kutu.left + boy / 2, kutu.top + boy / 2, boy * .8, '#ffe184', .8); Efekt.konfeti(80); Ses.cal('kazan', 1, .8, .2); }
  if (h.kombo > 1) canlandir($('#kombo'), { transform: ['translate(-50%,-50%) scale(.6)', 'translate(-50%,-50%) scale(1.35)', 'translate(-50%,-50%) scale(1)'] }, { duration: 380, easing: 'ease-out' });
  const y = document.createElement('div'); y.className = 'kazanc';
  const ust = h.temiz ? `Tertemiz! +${M.TEMIZ}` : OVGU[Math.min(h.n, 5)];
  y.innerHTML = `${ust ? `<em class="v${Math.min(h.n, 5)}">${ust}</em>` : ''}<b>+${sayi(h.cizgi)}</b>`;
  y.style.top = Math.min(78, Math.max(20, (r + .5) * 12.5)) + '%'; y.style.left = Math.min(68, Math.max(32, (c + .5) * 12.5)) + '%';
  Object.assign(yazilar.style, { left: kutu.left + 'px', top: kutu.top + 'px', width: boy + 'px', height: boy + 'px' }); yazilar.style.setProperty('--h', kb + 'px');
  yazilar.append(y);
  const a = y.animate([{ transform: 'translate(-50%,-50%) scale(.3) rotate(-8deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.18) rotate(2deg)', opacity: 1, offset: .16 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: .28 },
    { transform: 'translate(-50%,-58%) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-110%) scale(.9)', opacity: 0 }], { duration: 1150, easing: 'ease-out' });
  a.onfinish = () => y.remove();
  // İnciler sayaca uçar; sayaç her varışta azalır
  if (h.inciler.length) {
    const g = $('#puan').getBoundingClientRect(); let kalan = Math.max(0, o.hedef.n - o.toplanan) + h.inciler.length;
    h.inciler.forEach((k, n) => Efekt.uc(...orta(k / 8 | 0, k % 8), g.left + g.width * .3, g.top + g.height / 2, kb * .8, .12 + n * .09, () => {
      kalan--; const e = $('#inciSay'); if (!e || aktif() !== o) return;
      e.textContent = kalan; Ses.cal('inci', 1 + n * .06, .7); canlandir($('#puan'), { transform: ['scale(1.25)', 'none'] }, { duration: 160 });
    }));
  }
}
async function bitir(o, once) {
  const ayni = () => aktif() === o && ekran === 'oyun';
  if (o.kazandi) {
    await bekle(once + 500); if (!ayni()) return;
    Ses.cal('kazan'); Efekt.konfeti(); await bekle(500); if (ayni()) sonuc(true);
    return;
  }
  await bekle(once); if (!ayni()) return;
  Ses.cal('bitti'); $('#oyun').classList.add('bitti');
  // Boş kareler alttan yukarı taşla dolar
  o.tahta.forEach((v, k) => { if (v) return; const d = (7 - (k / 8 | 0)) * 70 + k % 8 * 12; kare[k].className = `tas dolgu r${1 + (k * 5 + (k / 8 | 0)) % 7}`; canlandir(kare[k], { transform: ['scale(0)', 'scale(1.1)', 'none'] }, { duration: 220, delay: d, fill: 'backwards' }); });
  await bekle(1050); if (ayni()) sonuc(true);
}
let duyuruSaat;
function duyur(m) { const d = $('#duyuru'); d.textContent = m; d.classList.add('acik'); clearTimeout(duyuruSaat); duyuruSaat = setTimeout(() => d.classList.remove('acik'), 1800); }

// ---- Pencereler. Dış metin (sürüm notu) yalnız textContent ile yazılır.
const isler = {
  kapat: () => pencere.close(),
  ana: () => anaEkran(),
  yeni() { if (mod === 'gunluk') M.gunBaslat(S, S.gun.tarih); else M.bastan(S); kaydet(); pencere.close(); basla(); },
  sor() { pencereAc(`<h2>Baştan başlansın mı?</h2><p>${mod === 'gunluk' ? 'Bugünkü tahta ilk hâline döner.' : `${sayi(S.oyun.puan)} puanlık oyunun kapanır. Rekorun kalır.`}</p><button class="dugme ana" data-is="yeni">Baştan başla</button><button class="dugme" data-is="kapat">Oyuna dön</button>`); },
  ses() { S.ayar.ses = !S.ayar.ses; ayarDegisti(); },
  titresim() { S.ayar.titresim = !S.ayar.titresim; ayarDegisti(); if (S.ayar.titresim) navigator.vibrate?.(20); },
  tema(b) { S.ayar.tema = b.dataset.t; ayarDegisti(); temaUygula(); },
  guncel: () => guncelSor(),
  ara(b) { b.lastElementChild.textContent = 'Bakılıyor…'; guncelBak(true); },
  kur() { iniyor = true; kurDugme(); Kabuk.guncelle(); },
};
addEventListener('click', e => { if (e.target.closest('button')) Ses.cal('dugme'); }, true);
pencere.addEventListener('click', e => {
  const b = e.target.closest('[data-is]');
  if (b) isler[b.dataset.is](b);
  else if (e.target === pencere) geri(); // karartıya dokunma
});
pencere.addEventListener('cancel', e => { e.preventDefault(); geri(); });
function pencereAc(html) { pencere.innerHTML = `<div class="kart" tabindex="-1" autofocus>${html}</div>`; if (!pencere.open) pencere.showModal(); }

const anahtar = (ad, is) => `<button class="satir" role="switch" aria-checked="${S.ayar[is]}" data-is="${is}">${ad}<span class="anahtar"></span></button>`;
function ayarlar() {
  const oyunda = ekran === 'oyun';
  pencereAc(`<h2>${oyunda ? 'Duraklatıldı' : 'Ayarlar'}</h2>
    ${yeniSurum ? '<button class="dugme ana" data-is="guncel">Güncelleme hazır</button>' : ''}
    ${oyunda ? `<button class="dugme ana" data-is="kapat">Devam et</button><div class="ikili"><button class="dugme" data-is="${aktif().hamle ? 'sor' : 'kapat'}">Baştan</button><button class="dugme" data-is="ana">Ana ekran</button></div>` : ''}
    <section>${anahtar('Ses', 'ses')}${anahtar('Titreşim', 'titresim')}
    <div class="satir">Tema<span class="secim">${[['oto', 'Oto'], ['acik', 'Açık'], ['koyu', 'Koyu']].map(([k, ad]) => `<button data-is="tema" data-t="${k}" aria-pressed="${S.ayar.tema === k}">${ad}</button>`).join('')}</span></div>
    ${window.Kabuk?.surumAdi && !yeniSurum ? `<button class="satir" data-is="ara">Sürüm ${Kabuk.surumAdi()}<span class="ara">Güncelleme ara</span></button>` : ''}</section>
    ${oyunda ? '' : '<button class="dugme ana" data-is="kapat">Tamam</button>'}`);
}
function ayarDegisti() {
  kaydet();
  for (const b of pencere.querySelectorAll('[role=switch]')) b.setAttribute('aria-checked', S.ayar[b.dataset.is]);
  for (const b of pencere.querySelectorAll('[data-t]')) b.setAttribute('aria-pressed', S.ayar.tema === b.dataset.t);
}
function istatistik() {
  const t = S.ist, b = bugun(), ilk = b.slice(0, 8) + '01', kayma = (new Date(ilk + 'T12:00:00').getDay() + 6) % 7, gunSay = new Date(+b.slice(0, 4), +b.slice(5, 7), 0).getDate();
  const bilgi = [['Rekor', S.rekor], ['Ortalama puan', t.oyun ? Math.round(t.toplam / t.oyun) : 0], ['Oynanan', t.oyun], ['Silinen çizgi', t.cizgi], ['En iyi hamle', t.enHamle], ['En uzun kombo', t.enKombo]];
  pencereAc(`<h2>Günlük seri</h2><div class="seriOzet"><span>${SIMGE.alev}<b>${seriGun()}</b><small>gün üst üste</small></span><span><b>${S.enSeri}</b><small>en uzun seri</small></span></div>
    ${S.gunler.includes(b) ? '<p>Bugünkü bulmaca tamam. Yenisi yarın gelecek.</p>' : ''}
    <div class="takvim" aria-label="${tarihYaz(b, { month: 'long', year: 'numeric' })}"><b>${tarihYaz(b, { month: 'long', year: 'numeric' })}</b>${['P', 'S', 'Ç', 'P', 'C', 'C', 'P'].map(x => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(kayma)}${[...Array(gunSay).keys()].map(i => { const g = M.gunEkle(ilk, i); return `<span class="${S.gunler.includes(g) ? 'tamam' : ''}${g === b ? ' bugun' : ''}">${i + 1}</span>`; }).join('')}</div>
    <h3>Klasik</h3><dl>${bilgi.map(([ad, v]) => `<div><dt>${ad}</dt><dd>${sayi(v)}</dd></div>`).join('')}</dl><button class="dugme ana" data-is="kapat">Tamam</button>`);
}
function sonuc(yeni) {
  const o = aktif(), rekor = !o.hedef && o.puan > o.eskiRekor;
  if (o.kazandi) return pencereAc(`<h2>Bulmaca tamam!</h2><div class="buyukAlev">${SIMGE.alev}<b>${M.seri(S.gunler, o.tarih)}</b></div><p>gün üst üste</p>${hafta()}<button class="dugme ana" data-is="ana">Harika</button>`);
  if (o.hedef) return pencereAc(`<h2>Yer kalmadı</h2><p>${o.hedef.tur === 'inci' ? `${o.hedef.n - o.toplanan} inci kalmıştı.` : `Hedefe ${sayi(o.hedef.n - o.puan)} puan kalmıştı.`} Serin için bugün istediğin kadar deneyebilirsin.</p><button class="dugme ana" data-is="yeni">Tekrar dene</button><button class="dugme" data-is="ana">Ana ekran</button>`);
  pencereAc(`<h2>${rekor ? 'Yeni rekor!' : 'Yer kalmadı'}</h2><div class="sonuc">${sayi(o.puan)}</div><p>${rekor && !o.eskiRekor ? 'İlk rekorun' : `${SIMGE.tac} ${rekor ? 'Önceki rekorun' : 'Rekorun'} ${sayi(rekor ? o.eskiRekor : S.rekor)}`}</p>
    <button class="dugme ana" data-is="yeni">Yeniden oyna</button><button class="dugme" data-is="ana">Ana ekran</button>`);
  if (yeni && rekor) { Efekt.konfeti(); Ses.cal('kazan'); }
}
$('#istAc').onclick = istatistik; $('#ayarAc').onclick = $('#menuAc').onclick = ayarlar; $('#evAc').onclick = anaEkran;
$('#gunAc').onclick = () => ac('gunluk'); $('#klasikAc').onclick = () => ac('klasik');

// ---- Güncelleme: uygulamaya her girişte bakılır; ana ekranda ya da oyuna henüz dokunulmadıysa sorulur, oyunu bölmez
// İlk adres günceldir ama saatte 60 istekle sınırlı; ikincisi sınırsız ama önbelleği dakikalarca eski kalabiliyor
const SURUM = [['https://api.github.com/repos/abdurrahmanayd1n/taskare/contents/surum.json', { Accept: 'application/vnd.github.raw' }],
  ['https://raw.githubusercontent.com/abdurrahmanayd1n/taskare/main/surum.json', {}]], ARA = 2 * 60e3;
let yeniSurum = null, soruldu = false, iniyor = false, sonBakis = 0, dokunuldu = false;
addEventListener('pointerdown', () => { dokunuldu = true; }, true);
async function surumOku() {
  for (const [u, headers] of SURUM) try {
    const r = await fetch(u, { cache: 'no-store', headers }), s = await r.json();
    if (r.ok && s.kod > 0) return s;
  } catch { /* öbür adrese geç */ }
  return null; // internet yok: oyun sürer, sonraki girişte yine bakılır
}
async function guncelBak(elle) {
  if (!window.Kabuk || (!elle && Date.now() - sonBakis < ARA)) return;
  const s = await surumOku();
  if (s) sonBakis = Date.now();
  if (s && s.kod > Kabuk.surum()) {
    if (yeniSurum?.kod !== s.kod) soruldu = false;
    yeniSurum = s; $('#ayarAc').classList.add('yeni'); $('#menuAc').classList.add('yeni');
    if (elle || (!soruldu && !pencere.open && (ekran === 'ana' || !dokunuldu))) guncelSor();
  } else if (elle) { const b = pencere.querySelector('[data-is=ara]'); if (b) b.lastElementChild.textContent = s ? 'En güncel sürüm' : 'İnternet yok'; }
}
function guncelSor() {
  soruldu = true;
  pencereAc(`<h2>Yeni sürüm: <span id="gAd"></span></h2><p id="gNot"></p><p>Oyunun, rekorun ve serin korunur. Android kurulum için onay ister.</p>
    <button class="dugme ana" id="kur" data-is="kur"></button><button class="dugme" data-is="kapat">Sonra</button>`);
  $('#gAd').textContent = yeniSurum.ad; $('#gNot').textContent = yeniSurum.not; kurDugme();
}
function kurDugme() { const b = $('#kur'); if (b) { b.disabled = iniyor; b.textContent = iniyor ? 'İndiriliyor…' : 'Güncelle'; } }
function guncelHazir() { iniyor = false; kurDugme(); } // indirme bitti ya da olmadı
document.addEventListener('visibilitychange', () => { if (!document.hidden) { dokunuldu = false; if (ekran === 'ana') anaCiz(); guncelBak(); } }); // gün değişmiş olabilir

anaCiz(); guncelBak();
