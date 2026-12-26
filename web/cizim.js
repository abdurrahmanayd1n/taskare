// Taşların görüntüsü: her renk bir SVG; hem CSS arka planı hem tuval kırıkları buradan beslenir.
const RENKLER = [null, ['#8fc0ff', '#3b7cf4', '#1f4cb8'], ['#7df0e2', '#12b3aa', '#08776f'], ['#ffa98c', '#f2593a', '#b2331a'], ['#ffe184', '#f8ad12', '#bd7600'],
  ['#d3adff', '#9455ee', '#6231ae'], ['#b6ef86', '#4fb236', '#2f7a1d'], ['#ffaad0', '#ee4d95', '#ab2765']];
const OYMA = [null, '<path d="M12 3l9 9-9 9-9-9z"/>', '<path fill-rule="evenodd" d="M12 3a9 9 0 100 18 9 9 0 000-18zm0 5a4 4 0 110 8 4 4 0 010-8z"/>',
  '<path d="M12 1c1.500 7 4 9.500 11 11-7 1.500-9.500 4-11 11-1.500-7-4-9.500-11-11 7-1.500 9.500-4 11-11z"/>', '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>', '<path d="M12 3l10 17H2z"/>',
  '<path d="M4 20C4 9 9 4 20 4c0 11-5 16-16 16z"/>', '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>'];
const uri = s => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 64 64">${s}</svg>`);
const tasSvg = r => {
  const [a, o, k] = RENKLER[r];
  return uri(`<defs><linearGradient id="u" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".55" stop-color="${o}"/></linearGradient><linearGradient id="i" x2="0" y2="1"><stop stop-color="${o}"/><stop offset="1" stop-color="${a}"/></linearGradient></defs>
<rect x="1" y="1" width="62" height="62" rx="14" fill="${k}"/><rect x="1" y="1" width="62" height="55" rx="14" fill="url(#u)"/><rect x="9" y="8" width="46" height="41" rx="10" fill="url(#i)" fill-opacity=".85"/>
<g transform="translate(19 17.500) scale(1.083)" fill="${k}" fill-opacity=".75">${OYMA[r]}</g><g transform="translate(19 15.500) scale(1.083)" fill="#fff" fill-opacity=".92">${OYMA[r]}</g>
<path d="M8 16q0-9 9-9h20" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="3" stroke-linecap="round"/>`);
};
const INCI = uri('<defs><radialGradient id="g" cx=".36" cy=".3" r=".75"><stop stop-color="#fff"/><stop offset=".5" stop-color="#fdeef6"/><stop offset="1" stop-color="#b9a7d6"/></radialGradient></defs><circle cx="32" cy="34" r="25" fill="#1a1030" fill-opacity=".35"/><circle cx="32" cy="31" r="24" fill="url(#g)" stroke="#fff" stroke-width="2"/><ellipse cx="24" cy="21" rx="7" ry="4.500" fill="#fff" transform="rotate(-35 24 21)"/>');
{
  const s = document.createElement('style');
  s.textContent = RENKLER.map((r, i) => r ? `.r${i}{--renk:${r[1]};--gor:url("${tasSvg(i)}")}` : '').join('') + `:root{--inci:url("${INCI}")}`;
  document.head.append(s);
}
// Tuval için önceden çizilmiş kopyalar
const resim = src => { const c = document.createElement('canvas'), i = new Image(); c.width = c.height = 96; i.onload = () => c.getContext('2d').drawImage(i, 0, 0, 96, 96); i.src = src; return c; };
const TAS_RESIM = RENKLER.map((r, i) => r && resim(tasSvg(i))), INCI_RESIM = resim(INCI);
const SIMGE = {
  alev: '<svg class="si" viewBox="0 0 24 24" aria-hidden="true"><path fill="#ff7a2f" d="M12.500 1C13 6 19 8.500 19 15a7 7 0 01-14 0c0-3.500 2-5 3-7.500 1 .8 1.600 1.700 1.800 3C12 8 13 5 12.500 1z"/><path fill="#ffd44d" d="M12.300 11c.3 2.500 3.200 3.300 3.200 6.200a3.500 3.500 0 01-7 0c0-2.700 2.800-3.700 3.800-6.200z"/></svg>',
  tac: '<svg class="si" viewBox="0 0 24 24" aria-hidden="true"><path fill="#f8ad12" d="M2 7l5 4 5-7 5 7 5-4-2 12H4z"/><path fill="#bd7600" d="M4 19h16v2.500H4z"/></svg>',
  inci: '<i class="si inciSi" aria-hidden="true"></i>',
  cark: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M10 1h4l.6 3 2 .9 2.600-1.700 2.700 2.700-1.700 2.600.9 2 3 .5v4l-3 .6-.9 2 1.700 2.600-2.700 2.700-2.600-1.700-2 .9-.6 3h-4l-.5-3-2-.9-2.600 1.700-2.700-2.700 1.700-2.600-.9-2L0 14v-4l3-.6.9-2-1.700-2.500 2.700-2.700 2.600 1.700 2-.9zM12 8a4 4 0 100 8 4 4 0 000-8z"/></svg>',
  cubuk: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M3 12h4.500v9H3zM9.700 3h4.600v18H9.700zM16.500 8H21v13h-4.500z"/></svg>',
  ev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2L1.500 11.500H5V21h5v-6h4v6h5v-9.500h3.500z"/></svg>',
};
