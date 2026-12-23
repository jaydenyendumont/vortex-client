'use strict';
// Gradient maths. Colours are mixed in OKLab so blends stay vivid instead of going grey.
const Gradient = (() => {
  const toLin = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const toS = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const lab = (h) => {
    const [r, g, b] = rgb(h).map(toLin);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  };
  const hex = ([L, a, b]) => {
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
      .map((v) => Math.round(Math.min(1, Math.max(0, toS(Math.max(0, v)))) * 255).toString(16).padStart(2, '0')).join('');
  };
  const sorted = (stops) => [...stops].sort((a, b) => a.p - b.p);
  function at(stops, p) {
    const s = sorted(stops);
    if (p <= s[0].p) return s[0].c;
    for (let i = 1; i < s.length; i++) if (p <= s[i].p) {
      const t = (p - s[i - 1].p) / (s[i].p - s[i - 1].p || 1);
      const a = lab(s[i - 1].c); const b = lab(s[i].c);
      return hex(a.map((v, k) => v + (b[k] - v) * t));
    }
    return s[s.length - 1].c;
  }
  const lum = (h) => { const [r, g, b] = rgb(h).map(toLin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const css = (t, angle = t.angle) => `linear-gradient(${angle}deg in oklab, ${sorted(t.stops).map((s) => `${s.c} ${(s.p * 100).toFixed(1)}%`).join(', ')})`;
  // Forwards then backwards, so it can scroll forever without a seam.
  const flowing = (t) => {
    const s = sorted(t.stops);
    const loop = [{ c: s[0].c, p: 0 }, ...s, ...[...s].reverse().map((x) => ({ c: x.c, p: 2 - x.p })), { c: s[0].c, p: 2 }];
    return `repeating-linear-gradient(${t.angle}deg in oklab, ${loop.map((x) => `${x.c} calc(${(x.p * 100).toFixed(1)}% + var(--shift))`).join(', ')})`;
  };
  // Dark or light text: whichever stays more readable over the whole gradient.
  function ink(stops) {
    const l = Array.from({ length: 9 }, (_, i) => lum(at(stops, i / 8)));
    const dark = (Math.min(...l) + 0.05) / 0.057; const light = 1.05 / (Math.max(...l) + 0.05);
    return dark >= light ? '#120d18' : '#ffffff';
  }
  const encode = (t) => `VX1-${t.angle}-${t.flow}-${sorted(t.stops).map((s) => `${s.c.slice(1)}.${Math.round(s.p * 100)}`).join('-')}`;
  function decode(code) {
    const m = code.trim().match(/^VX1-(\d{1,3})-(\d{1,3})((?:-[0-9a-f]{6}\.\d{1,3}){2,8})$/i);
    if (!m) return null;
    return { angle: Math.min(360, +m[1]), flow: Math.min(100, +m[2]), stops: m[3].slice(1).split('-').map((x) => { const [c, p] = x.split('.'); return { c: `#${c.toLowerCase()}`, p: Math.min(1, p / 100) }; }) };
  }
  function random() {
    const n = 2 + Math.floor(Math.random() * 3); const h = Math.random() * 6.283; const spread = (0.7 + Math.random() * 1.5) * (Math.random() < 0.5 ? -1 : 1);
    const L0 = 0.84; const L1 = 0.62;
    return { angle: Math.round(Math.random() * 360), stops: Array.from({ length: n }, (_, i) => { const t = i / (n - 1); const a = h + spread * t; return { c: hex([L0 + (L1 - L0) * t, 0.17 * Math.cos(a), 0.17 * Math.sin(a)]), p: t }; }) };
  }
  return { at, css, flowing, ink, encode, decode, random, rgb };
})();
