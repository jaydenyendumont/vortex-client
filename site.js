'use strict';
const themes = [['Blaze', 120, ['#ffb02e', '#ff3d71', '#6a4dff']], ['Prismarine', 135, ['#b8ffd9', '#21c7b7', '#1668c7']], ['Cherry grove', 110, ['#ffe3ec', '#ff8fb8', '#c44a8c']], ['Lava lake', 90, ['#ffe14a', '#ff7a1a', '#c4161c']], ['Slime', 100, ['#f2ff8a', '#74d94c', '#118a5b']], ['Aurora', 130, ['#4dffb4', '#3fa9ff', '#b65cff', '#ff6fae']]]
  .map(([name, angle, cs]) => ({ name, angle, stops: cs.map((c, i) => ({ c, p: i / (cs.length - 1) })) }));
const sheet = new CSSStyleSheet(); document.adoptedStyleSheets = [sheet];
const box = document.getElementById('swatches');
function use(t, i) {
  sheet.replaceSync(`:root{--grad:${Gradient.css(t)};--mid:${Gradient.at(t.stops, 0.5)};--ink:${Gradient.ink(t.stops)}} .get{background:${Gradient.flowing(t)};animation:flow 16s linear infinite} @keyframes flow{to{--shift:200%}}`);
  Vortex.colours(t); [...box.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}
themes.forEach((t, i) => { const b = document.createElement('button'); b.style.background = Gradient.css(t); b.title = t.name; b.setAttribute('aria-label', `${t.name} gradient`); b.onclick = () => { use(t, i); Vortex.burst(4); }; box.append(b); });
Vortex.go('play'); use(themes[0], 0); Vortex.still(matchMedia('(prefers-reduced-motion: reduce)').matches); Vortex.start();
// Stop drawing once the vortex has scrolled out of view.
new IntersectionObserver(([e]) => Vortex.pause(!e.isIntersecting)).observe(document.querySelector('.hero'));
