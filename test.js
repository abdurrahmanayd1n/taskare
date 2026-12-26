// Bağımlılıksız kontrol: node test.js
const a = require('node:assert'), fs = require('node:fs'), M = require('./web/mantik.js');
const rastgele = t => () => { t = t + 0x6D2B79F5 | 0; let x = Math.imul(t ^ t >>> 15, 1 | t); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 2 ** 32; };
const rng = rastgele(1), P = (id, renk = 1) => ({ id, renk }), S0 = () => M.yeniKayit(rng);
const doldur = (t, f) => t.map((_, k) => f(k / 8 | 0, k % 8) ? 1 : 0);

// İstenen bütün şekiller ve dönüşleri var
for (const id of ['1', '11', '1/1', '111', '1/1/1', '1111', '1/1/1/1', '11111', '1/1/1/1/1', '11/11', '111/111', '11/11/11', '111/111/111',
  '10/11', '01/11', '11/10', '11/01', '100/111', '001/111', '111/100', '111/001', '10/10/11', '01/01/11', '11/10/10', '11/01/01',
  '100/100/111', '001/001/111', '111/100/100', '111/001/001', '010/111', '111/010', '10/11/10', '01/11/01',
  '011/110', '110/011', '10/11/01', '01/11/10', '10/01', '01/10', '100/010/001', '001/010/100']) a.ok(M.SEKIL[id], id);

// Yerleştirme: sınır, çakışma, geçersiz hamle hiçbir şeyi değiştirmez
let S = S0(); S.oyun.el = [P('111/111/111', 3), P('1'), P('11')];
a.ok(!M.sigar(S.oyun.tahta, '111/111/111', 6, 0)); a.ok(!M.sigar(S.oyun.tahta, '11', 0, 7)); a.ok(!M.sigar(S.oyun.tahta, '1', -1, 0));
let h = M.hamle(S, 0, 5, 5, rng);
a.equal(h.kazanc, 9); a.equal(S.oyun.tahta[63], 3); a.equal(S.oyun.tahta[36], 0); a.equal(S.oyun.el[0], null);
let once = JSON.stringify(S);
a.equal(M.hamle(S, 1, 7, 7, rng), null); a.equal(M.hamle(S, 0, 0, 0, rng), null); a.equal(JSON.stringify(S), once);
M.hamle(S, 1, 0, 0, rng); M.hamle(S, 2, 0, 1, rng);
a.ok(S.oyun.el.every(Boolean), 'el bitince yeni üçlü gelir');

// Satır + sütun birlikte silinir, kesişim iki kez sayılmaz; tahta temizlenirse ek puan
S = S0(); S.oyun.tahta = doldur(M.bosTahta(), (r, c) => (r === 3 || c === 4) && !(r === 3 && c === 4)); S.oyun.el = [P('1'), P('1'), P('1')];
h = M.hamle(S, 0, 3, 4, rng);
a.deepEqual([h.satir, h.sutun, h.temiz], [[3], [4], true]); a.equal(h.kazanc, 1 + 30 + M.TEMIZ); a.ok(S.oyun.tahta.every(v => !v));
a.deepEqual([1, 2, 3, 4].map(M.cizgiPuani), [10, 30, 60, 100]);

// Kombo: art arda silmede çarpan büyür, silmesiz 3. hamlede biter
S = S0(); S.oyun.tahta = doldur(M.bosTahta(), (r, c) => (r < 2 && c < 7) || (r === 7 && c === 0)); S.oyun.el = [P('1'), P('1'), P('1')];
a.equal(M.hamle(S, 0, 0, 7, rng).kazanc, 11); a.equal(M.hamle(S, 1, 1, 7, rng).kazanc, 21);
for (const [i, kombo] of [[0, 2], [1, 2], [2, 0]]) { S.oyun.el = [P('1'), P('1'), P('1')]; M.hamle(S, 0, 4, i * 2, rng); a.equal(S.oyun.kombo, kombo); }
a.equal(S.ist.enKombo, 2); a.equal(S.ist.cizgi, 2);

// Oyun sonu: kalan parça hiçbir yere sığmıyorsa biter, istatistiğe bir kez girer
S = S0(); S.oyun.tahta = doldur(M.bosTahta(), (r, c) => (r + c) % 2); S.oyun.el = [P('1'), P('11/11'), null];
h = M.hamle(S, 0, 0, 0, rng);
a.ok(h.bitti && S.oyun.bitti); a.equal(S.ist.oyun, 1); a.equal(M.hamle(S, 1, 0, 0, rng), null);
M.bastan(S, rng); a.equal(S.ist.oyun, 1); a.equal(S.oyun.puan, 0); a.equal(S.oyun.eskiRekor, 1); a.equal(S.rekor, 1);

// Dağıtım adil: her üçlünün bağımsız aramayla bulunan bir çözümü var. Kayıt her hamlede birebir geri yüklenir.
const cozulur = (t, el) => !el.length || el.some((id, i) => M.yerler(t, id).some(([r, c]) => cozulur(M.koy(t, id, r, c).tahta, el.filter((_, j) => j !== i))));
const gelen = new Set(), puanlar = []; let uclu = 0;
for (let oyun = 0; oyun < 60; oyun++) {
  S = S0();
  for (let n = 0; !S.oyun.bitti && n < 400; n++) {
    const el = S.oyun.el;
    if (el.every(Boolean)) { el.forEach(p => gelen.add(p.id)); uclu++; a.ok(cozulur(S.oyun.tahta, el.map(p => p.id)), 'çözümsüz üçlü'); a.equal(new Set(el.map(p => p.renk)).size, 3); }
    const i = [0, 1, 2].find(j => el[j] && M.yerler(S.oyun.tahta, el[j].id).length);
    // oyunların yarısı rastgele, yarısı iyi yerlere oynanır
    const y = M.yerler(S.oyun.tahta, el[i].id), [r, c] = oyun % 2 ? M.iyiYer(S.oyun.tahta, el[i].id) : y[rng() * y.length | 0];
    a.ok(M.hamle(S, i, r, c, rng));
    a.deepEqual(M.kayitCoz(JSON.stringify(S), rng), S);
  }
  puanlar.push(S.oyun.hamle);
}
a.equal(gelen.size, Object.keys(M.SEKIL).length, 'bazı şekiller hiç gelmiyor');

// Bozuk kayıt oyunu düşürmez, sağlam kısmı korunur
for (const x of [null, '', '{', '[]', '5', 'null']) a.equal(M.kayitCoz(x, rng).rekor, 0);
for (const boz of [o => o.tahta.pop(), o => { o.tahta[0] = 99; }, o => { o.el[0] = P('toString'); }, o => { o.el = [null, null, null]; }, o => { o.puan = '5'; }]) {
  S = S0(); S.rekor = 77; S.ayar.ses = false; boz(S.oyun);
  const y = M.kayitCoz(JSON.stringify(S), rng);
  a.equal(y.rekor, 77); a.equal(y.ayar.ses, false); a.equal(y.oyun.puan, 0); a.ok(y.oyun.el.every(Boolean)); a.equal(y.oyun.eskiRekor, 77);
}

// Yayın bilgisi APK sürümüyle aynı olmalı, yoksa uygulama yanlış güncelleme sorar
const bildirim = fs.readFileSync(__dirname + '/android/AndroidManifest.xml', 'utf8'), surum = require('./surum.json');
a.equal(+bildirim.match(/versionCode="(\d+)"/)[1], surum.kod); a.equal(bildirim.match(/versionName="([^"]+)"/)[1], surum.ad);
const ort = k => Math.round(puanlar.filter((_, i) => i % 2 === k).reduce((x, y) => x + y) / 30);
console.log(`Tamam: ${gelen.size} şekil, ${uclu} üçlü çözülebilir; ortalama hamle rastgele ${ort(0)}, dikkatli ${ort(1)}`);
