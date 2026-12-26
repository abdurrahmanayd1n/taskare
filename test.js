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
a.equal(Object.keys(M.SEKIL).length, 41, 'yalnız Block Blast şekilleri');

// Yerleştirme: sınır, çakışma, geçersiz hamle hiçbir şeyi değiştirmez
let S = S0(); S.oyun.el = [P('111/111/111', 3), P('1'), P('11')];
a.ok(!M.sigar(S.oyun.tahta, '111/111/111', 6, 0)); a.ok(!M.sigar(S.oyun.tahta, '11', 0, 7)); a.ok(!M.sigar(S.oyun.tahta, '1', -1, 0));
let h = M.hamle(S, 0, 5, 5, rng);
a.deepEqual([h.kazanc, h.cizgi, S.oyun.puan], [9, 0, 9]); a.equal(S.oyun.tahta[63], 3); a.equal(S.oyun.tahta[36], 0); a.equal(S.oyun.el[0], null);
let once = JSON.stringify(S);
a.equal(M.hamle(S, 1, 7, 7, rng), null); a.equal(M.hamle(S, 0, 0, 0, rng), null); a.equal(JSON.stringify(S), once);
M.hamle(S, 1, 0, 0, rng); M.hamle(S, 2, 0, 1, rng);
a.ok(S.oyun.el.every(Boolean), 'el bitince yeni üçlü gelir');

// Satır + sütun birlikte silinir, kesişim iki kez sayılmaz; tahta temizlenirse ek puan
S = S0(); S.oyun.tahta = doldur(M.bosTahta(), (r, c) => (r === 3 || c === 4) && !(r === 3 && c === 4)); S.oyun.el = [P('1'), P('1'), P('1')];
h = M.hamle(S, 0, 3, 4, rng);
a.deepEqual([h.satir, h.sutun, h.temiz], [[3], [4], true]); a.deepEqual([h.kazanc, h.cizgi], [1 + 40 + M.TEMIZ, 40]); a.ok(S.oyun.tahta.every(v => !v));
a.deepEqual([1, 2, 3, 4, 5, 6, 9].map(n => M.cizgiPuani(n, 1)), [10, 20, 60, 120, 200, 300, 300]);
// Gerçek oyun videosundan okunan hamleler: [çizgi, ekrandaki kombo + 1, ekranda yazan puan]
for (const [n, k, p] of [[1, 1, 10], [2, 2, 40], [1, 2, 20], [2, 1, 20], [3, 4, 240], [1, 5, 50], [1, 6, 90], [3, 9, 810], [1, 10, 150], [1, 11, 220], [1, 12, 240], [1, 14, 280], [1, 15, 300],
  [2, 5, 100], [2, 7, 210], [2, 9, 270], [2, 11, 440], [2, 13, 520], [2, 4, 80], [1, 7, 105], [1, 8, 120], [3, 2, 120], [2, 3, 60]]) a.equal(M.cizgiPuani(n, k), p, `${n} çizgi, kombo ${k}`);

// Kombo: art arda silmede çarpan büyür, silmesiz 3. hamlede biter
S = S0(); S.oyun.tahta = doldur(M.bosTahta(), (r, c) => (r < 2 && c < 7) || (r === 7 && c === 0)); S.oyun.el = [P('1'), P('1'), P('1')];
a.equal(M.hamle(S, 0, 0, 7, rng).kazanc, 11); a.equal(M.hamle(S, 1, 1, 7, rng).kazanc, 21);
for (const [i, kombo] of [[0, 2], [1, 2], [2, -1]]) { S.oyun.el = [P('1'), P('1'), P('1')]; M.hamle(S, 0, 4, i * 2, rng); a.equal(S.oyun.kombo, kombo); }
a.equal(S.ist.enKombo, 1); a.equal(S.ist.cizgi, 2);

// Kombo silinen çizgi kadar büyür; kopuştan sonra ilk silme 1 (üçlüyse 2) ile başlar
for (const [once, n, sonra] of [[0, 2, 2], [1, 3, 4], [6, 3, 9], [-1, 1, 1], [-1, 2, 1], [-1, 3, 2]]) {
  S = S0(); S.oyun.tahta = doldur(M.bosTahta(), (r, c) => (r < n && c < 7) || (r === 7 && c === 0)); S.oyun.kombo = once;
  S.oyun.el = [P(['', '1', '1/1', '1/1/1'][n]), P('1'), P('1')]; M.hamle(S, 0, 0, 7, rng); a.equal(S.oyun.kombo, sonra);
}

// Oyun sonu: kalan parça hiçbir yere sığmıyorsa biter, istatistiğe bir kez girer
S = S0(); S.oyun.tahta = doldur(M.bosTahta(), (r, c) => (r + c) % 2); S.oyun.el = [P('1'), P('11/11'), null]; S.oyun.puan = 50;
h = M.hamle(S, 0, 0, 0, rng);
a.ok(h.bitti && S.oyun.bitti); a.equal(S.ist.oyun, 1); a.equal(M.hamle(S, 1, 0, 0, rng), null);
M.bastan(S, rng); a.equal(S.ist.oyun, 1); a.equal(S.oyun.puan, 0); a.equal(S.oyun.eskiRekor, 51); a.equal(S.rekor, 51);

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

// Seri: bugün oynanmadıysa düne kadar sayılır, arada boş gün bitirir; ay ve yıl geçişi
a.equal(M.gunEkle('2026-12-31', 1), '2027-01-01'); a.equal(M.gunEkle('2028-03-01', -1), '2028-02-29');
a.equal(M.seri([], '2027-01-02'), 0); a.equal(M.seri(['2026-12-31', '2027-01-01'], '2027-01-02'), 2);
a.equal(M.seri(['2026-12-31', '2027-01-01', '2027-01-02'], '2027-01-02'), 3); a.equal(M.seri(['2026-12-30', '2027-01-01'], '2027-01-02'), 1); a.equal(M.seri(['2026-12-31'], '2027-01-02'), 0);

// Günlük: aynı gün aynı tahta; dolu çizgi yok; basit oyuncu her günü birkaç denemede kazanabiliyor
let deneme = 0, enCok = 0;
for (let n = 0; n < 90; n++) {
  const g = M.gunEkle('2026-12-27', n), b = M.gunBolum(g);
  a.deepEqual(b, M.gunBolum(g)); a.ok(b.hedef.n > 0);
  for (let k = 0; k < 64; k++) a.ok(!b.inci[k] || b.tahta[k], 'boş karede inci');
  for (let i = 0; i < 8; i++) { a.ok(b.tahta.some((v, k) => (k / 8 | 0) === i && !v)); a.ok(b.tahta.some((v, k) => k % 8 === i && !v)); }
  S = S0(); let kac = 0;
  do {
    a.ok(++kac <= 40, g + ' kazanılamıyor'); M.gunBaslat(S, g, rng);
    while (!S.gun.bitti) {
      const i = S.gun.el.findIndex(p => p && M.yerler(S.gun.tahta, p.id).length);
      const o = S.gun, inciVar = o.inci.reduce((x, y) => x + y);
      const h = M.hamle(S, i, ...M.iyiYer(o.tahta, o.el[i].id), rng, o);
      a.equal(h.inciler.length, inciVar - o.inci.reduce((x, y) => x + y));
      a.deepEqual(M.kayitCoz(JSON.stringify(S), rng), S);
    }
  } while (!S.gun.kazandi);
  deneme += kac; enCok = Math.max(enCok, kac);
  a.deepEqual(S.gunler, [g]); a.equal(S.enSeri, 1); a.equal(S.rekor, 0); a.equal(S.ist.oyun, 0);
}

// 1.0 kaydı güncellemeden sonra aynen açılır
const eski = { v: 1, oyun: { tahta: M.bosTahta().fill(3, 0, 5), el: [null, P('11', 2), P('1', 5)], puan: 412, kombo: 2, bos: 1, hamle: 30, eskiRekor: 900, bitti: false }, rekor: 900, ist: { oyun: 4, toplam: 2000, hamle: 200, cizgi: 40, enKombo: 5, enHamle: 90, temiz: 1 }, ayar: { ses: false, titresim: true, tema: 'koyu' } };
a.deepEqual(M.kayitCoz(JSON.stringify(eski), rng), { ...eski, gun: null, gunler: [], enSeri: 0 });
eski.oyun.el[1].id = '101/111'; a.equal(M.kayitCoz(JSON.stringify(eski), rng).oyun.el[1].id, '1'); a.equal(M.kayitCoz(JSON.stringify(eski), rng).oyun.puan, 412);

// Bozuk kayıt oyunu düşürmez, sağlam kısmı korunur
for (const x of [null, '', '{', '[]', '5', 'null']) a.equal(M.kayitCoz(x, rng).rekor, 0);
for (const boz of [o => o.tahta.pop(), o => { o.tahta[0] = 99; }, o => { o.el[0] = P('toString'); }, o => { o.el = [null, null, null]; }, o => { o.puan = '5'; }]) {
  S = S0(); S.rekor = 77; S.ayar.ses = false; boz(S.oyun);
  const y = M.kayitCoz(JSON.stringify(S), rng);
  a.equal(y.rekor, 77); a.equal(y.ayar.ses, false); a.equal(y.oyun.puan, 0); a.ok(y.oyun.el.every(Boolean)); a.equal(y.oyun.eskiRekor, 77);
}
S = S0(); M.gunBaslat(S, '2026-12-27', rng); S.gun.inci[0] = 5; S.gunler = ['2026-12-26', 'x', 7, '2026-99-99', '2026-12-26'];
a.equal(M.kayitCoz(JSON.stringify(S), rng).gun, null); a.deepEqual(M.kayitCoz(JSON.stringify(S), rng).gunler, ['2026-12-26']);

// Sözdizimi bozuk dosya APK'ya girmesin
for (const f of fs.readdirSync(__dirname + '/web').filter(f => f.endsWith('.js'))) new (require('node:vm').Script)(fs.readFileSync(`${__dirname}/web/${f}`, 'utf8'), { filename: f });

// Yayın bilgisi APK sürümüyle aynı olmalı, yoksa uygulama yanlış güncelleme sorar
const bildirim = fs.readFileSync(__dirname + '/android/AndroidManifest.xml', 'utf8'), surum = require('./surum.json');
a.equal(+bildirim.match(/versionCode="(\d+)"/)[1], surum.kod); a.equal(bildirim.match(/versionName="([^"]+)"/)[1], surum.ad);
const ort = k => Math.round(puanlar.filter((_, i) => i % 2 === k).reduce((x, y) => x + y) / 30);
console.log(`Tamam: ${gelen.size} şekil, ${uclu} üçlü çözülebilir; ortalama hamle rastgele ${ort(0)}, dikkatli ${ort(1)}; günlük bulmaca ort. ${(deneme / 90).toFixed(1)}, en çok ${enCok} deneme`);
