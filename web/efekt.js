// Kırık, kıvılcım, ışın, konfeti: tek tuval, yalnız parçacık varken çalışan tek döngü.
const Efekt = (() => {
  const t = document.querySelector('#tuval'), c = t.getContext('2d'), azalt = matchMedia('(prefers-reduced-motion: reduce)');
  let p = [], son = 0, calisiyor = false, olcek = 1;
  // Parçacıklar hareketli, tam çözünürlük gerekmiyor
  const boyut = () => { olcek = Math.min(1.5, devicePixelRatio || 1); t.width = innerWidth * olcek; t.height = innerHeight * olcek; };
  addEventListener('resize', boyut); boyut();
  const r = (a, b) => a + Math.random() * (b - a);
  function ekle(...q) { if (azalt.matches) { q.forEach(x => x.bit?.()); return; } p.push(...q); if (!calisiyor) { calisiyor = true; son = 0; requestAnimationFrame(kare); } }
  function kare(z) {
    const d = son ? Math.min(.05, (z - son) / 1000) : .016; son = z;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, t.width, t.height);
    const kalan = [];
    for (const q of p) {
      if (q.gecik > 0) { q.gecik -= d; kalan.push(q); continue; }
      q.yas = (q.yas || 0) + d; const u = q.yas / q.omur;
      if (u >= 1) { q.bit?.(); continue; }
      kalan.push(q); c.setTransform(olcek, 0, 0, olcek, 0, 0); c.globalAlpha = 1; q.ciz(q, u, d);
    }
    p = kalan;
    if (p.length) requestAnimationFrame(kare); else { calisiyor = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, t.width, t.height); }
  }
  const ucus = (q, d) => { q.vy += (q.g || 0) * d; q.x += q.vx * d; q.y += q.vy * d; q.a = (q.a || 0) + (q.va || 0) * d; c.translate(q.x, q.y); c.rotate(q.a); };
  const kirik = (q, u, d) => { ucus(q, d); c.globalAlpha = u < .55 ? 1 : (1 - u) / .45; const s = q.s * (1 - u * .45); c.drawImage(q.resim, q.kx, q.ky, 48, 48, -s / 2, -s / 2, s, s); };
  const yildiz = (q, u, d) => { ucus(q, d); const s = q.s * (1 - u); c.fillStyle = q.renk; c.beginPath(); for (let i = 0; i < 8; i++) { const k = i % 2 ? s * .32 : s; c.lineTo(Math.cos(i * Math.PI / 4) * k, Math.sin(i * Math.PI / 4) * k); } c.fill(); };
  const serpinti = (q, u, d) => { q.vx *= .985; ucus(q, d); c.globalAlpha = Math.min(1, (1 - u) * 3); c.fillStyle = q.renk; c.fillRect(-q.s / 2, -q.s / 4 * Math.abs(Math.cos(q.yas * 9 + q.va)), q.s, q.s / 2 * Math.abs(Math.cos(q.yas * 9 + q.va)) + 1); };
  return {
    /** Kare parlayıp şişer, sonra dört kırığa ayrılır. */
    kir(x, y, h, renk, gecik, az) {
      const resim = TAS_RESIM[renk], q = [{ gecik, omur: .13, ciz(_, u) { const s = h * (1 + u * .16); c.drawImage(resim, x - s / 2, y - s / 2, s, s); c.globalAlpha = u * .85; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, s * .52, 0, 7); c.fill(); } }];
      for (let i = 0; i < 4; i += az ? 3 : 1) { const sx = i % 2 ? 1 : -1, sy = i > 1 ? 1 : -1;
        q.push({ gecik: gecik + .12, omur: r(.5, .8), x: x + sx * h / 4, y: y + sy * h / 4, vx: sx * r(1, 5) * h, vy: (sy * 1.5 - r(2, 5)) * h, g: 24 * h, va: r(-9, 9), s: h / 2, resim, kx: i % 2 * 48, ky: (i > 1) * 48, ciz: kirik }); }
      if (!az) q.push({ gecik: gecik + .1, omur: r(.35, .6), x, y, vx: r(-3, 3) * h, vy: r(-4, 1) * h, va: 4, s: h * r(.16, .3), renk: RENKLER[renk][0], ciz: yildiz });
      ekle(...q);
    },
    /** Silinen satır ya da sütun boyunca açılan ışın. */
    isin(x, y, boy, h, dikey, orta, renk) {
      ekle({ omur: .38, ciz(_, u) {
        const e = 1 - (1 - u) ** 3, b0 = orta - orta * e, b1 = orta + (boy - orta) * e, k = h * (1 - u) * .9; c.globalAlpha = 1 - u * u;
        for (const [g, f] of [[k, RENKLER[renk][0]], [k * .5, '#fff']]) { c.fillStyle = f; dikey ? c.fillRect(x - g / 2, y + b0, g, b1 - b0) : c.fillRect(x + b0, y - g / 2, b1 - b0, g); } } });
    },
    halka(x, y, cap, renk = '#fff', omur = .5) { ekle({ omur, ciz(_, u) { c.globalAlpha = 1 - u; c.strokeStyle = renk; c.lineWidth = cap * .06 * (1 - u) + .5; c.beginPath(); c.arc(x, y, cap * (1 - (1 - u) ** 3), 0, 7); c.stroke(); } }); },
    toz(x, y, h, renk) { ekle(...Array.from({ length: 3 }, () => ({ omur: r(.2, .35), x: x + r(-.4, .4) * h, y: y + h * .4, vx: r(-2, 2) * h, vy: r(-1.6, -.3) * h, va: 3, s: h * r(.08, .15), renk: RENKLER[renk][0], ciz: yildiz }))); },
    /** Kaynaktan hedefe yay çizerek uçar, varınca bit() çağrılır. */
    uc(x, y, hx, hy, s, gecik, bit) {
      const kx = x + r(-1.5, 1.5) * s * 2, ky = Math.max(y, hy) + s * 1.2;
      ekle({ gecik, omur: .6, bit, ciz(_, u) { const e = u * u * (3 - 2 * u), a = 1 - e, w = s * (1.25 - .55 * e); c.drawImage(INCI_RESIM, a * a * x + 2 * a * e * kx + e * e * hx - w / 2, a * a * y + 2 * a * e * ky + e * e * hy - w / 2, w, w); } });
    },
    konfeti(n = 110) {
      const w = innerWidth, h = innerHeight, b = Math.min(w, h);
      ekle(...Array.from({ length: n }, (_, i) => { const sol = i % 2; return { gecik: r(0, .35), omur: r(1.6, 2.6), x: sol ? 0 : w, y: h * .62, vx: (sol ? 1 : -1) * r(.2, 1.1) * w, vy: -r(.7, 1.5) * h, g: h * 1.5, va: r(-7, 7), s: b * r(.018, .034), renk: RENKLER[1 + i % 7][1], ciz: serpinti }; }));
    },
    get sayi() { return p.length; },
  };
})();
