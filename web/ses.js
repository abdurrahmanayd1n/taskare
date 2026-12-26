// Sesler dosyadan değil, çalma anında üretilir: taş tıkırtısı ve marimba benzeri tınılar.
const Ses = (() => {
  let ctx;
  const GAM = [0, 2, 4, 7, 9]; // beş sesli dizi: üst üste binince de uyumlu
  const nota = n => 392 * 2 ** ((GAM[n % 5] + 12 * (n / 5 | 0)) / 12);
  function tin(f, t, sure, guc, tur = 'sine') {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tur; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(guc, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + sure);
  }
  const marimba = (f, t, guc = .2) => { tin(f, t, .5, guc); tin(f * 4, t, .12, guc * .35); };
  const calan = {
    al(t) { tin(520, t, .05, .07, 'triangle'); },
    koy(t) { tin(170, t, .11, .3, 'triangle'); tin(940, t, .03, .08); },
    don(t) { tin(230, t, .09, .1, 'triangle'); },
    sil(t, n, kombo) { const b = Math.min(kombo - 1, 7); for (let i = 0; i < 2 + Math.min(n, 5); i++) marimba(nota(b + i), t + i * .065); },
    bitti(t) { [7, 5, 3, 0].forEach((n, i) => marimba(nota(n) / 2, t + i * .17, .22)); },
    rekor(t) { [0, 2, 4, 5, 7, 9].forEach((n, i) => marimba(nota(n), t + i * .09)); },
  };
  return (ad, ...v) => {
    if (!S.ayar.ses) return;
    try { ctx = ctx || new AudioContext(); ctx.resume(); calan[ad](ctx.currentTime + .005, ...v); } catch { /* ses yoksa oyun sürer */ }
  };
})();
