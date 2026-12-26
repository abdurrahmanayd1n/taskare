// ElevenLabs ile üretilen kısa sesler (sesler.js) açılışta çözülür, gecikmesiz çalınır.
const Ses = (() => {
  const GAM = [0, 2, 4, 7, 9]; // beş sesli dizi: kombo büyüdükçe tını tırmanır
  const perde = n => 2 ** ((GAM[n % 5] + 12 * (n / 5 | 0)) / 12);
  let ctx, tampon = {};
  try {
    ctx = new AudioContext();
    for (const [ad, b] of Object.entries(SESLER)) ctx.decodeAudioData(Uint8Array.from(atob(b), c => c.charCodeAt(0)).buffer).then(t => { tampon[ad] = t; }, () => {});
  } catch { /* ses yoksa oyun sürer */ }
  function cal(ad, hiz = 1, guc = 1, gecik = 0) {
    if (!S.ayar.ses || !tampon[ad]) return;
    ctx.resume();
    const k = ctx.createBufferSource(), g = ctx.createGain();
    k.buffer = tampon[ad]; k.playbackRate.value = hiz; g.gain.value = guc;
    k.connect(g).connect(ctx.destination); k.start(ctx.currentTime + gecik);
  }
  return {
    cal,
    koy: () => cal('koy', .94 + Math.random() * .12),
    sil(n, kombo) {
      cal(n > 1 ? 'buyuk' : 'sil', 1, .85);
      const b = Math.min(kombo - 1, 9);
      for (let i = 0; i < Math.min(n + 1, 4); i++) cal('kombo', perde(b + i) * .67, .6, .05 + i * .08);
    },
  };
})();
