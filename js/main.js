/* Boot: smooth scroll, nav-to-stop jumps, HUD readouts, footer year. */
(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('year').textContent = new Date().getFullYear();
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (!reduced && window.Lenis) { lenis = new Lenis({ lerp: .08 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  window.lenis = lenis; // quote.js pauses smooth scroll while the form is open
  initAnimations();

  // Every link with data-i flies the camera to that stop (stop i sits at (i+0.5)/6 of the scroll range)
  const spacer = document.getElementById('spacer');
  document.querySelectorAll('a[data-i]').forEach(a => a.addEventListener('click', e => {
    if (document.documentElement.classList.contains('static')) return; // plain anchors in reduced-motion mode
    e.preventDefault(); const y = ((+a.dataset.i + .5) / 6) * (spacer.offsetHeight - innerHeight);
    lenis ? lenis.scrollTo(y, { duration: 2.2 }) : scrollTo({ top: y, behavior: 'smooth' });
  }));

  // HUD: depth and scroll readouts, active marker. Writes only when the value changes.
  const depth = document.getElementById('depth'), pct = document.getElementById('pct'), marks = [...document.querySelectorAll('.dots a')], tops = [...document.querySelectorAll('.top a')];
  let lastTxt = '', lastI = -1;
  gsap.ticker.add(() => { if (!Flight.tl) return; const p = Flight.tl.progress(), d = (Flight.depth || 0).toFixed(1).padStart(5, '0'), i = Math.min(5, Math.floor(p * 6));
    if (d !== lastTxt) { lastTxt = d; depth.textContent = d; pct.textContent = String(Math.round(p * 100)).padStart(3, '0'); }
    if (i !== lastI) { lastI = i; marks.forEach((m, k) => m.classList.toggle('on', +m.dataset.i === i)); tops.forEach(m => m.classList.toggle('on', +m.dataset.i === i)); } });
})();

/* Mobile hamburger: the top nav becomes a full-screen overlay under 861px */
(function () {
  const b = document.getElementById('burger'), m = document.getElementById('menu'); if (!b || !m) return;
  const set = o => { m.classList.toggle('open', o); b.setAttribute('aria-expanded', o); b.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); };
  b.addEventListener('click', () => set(!m.classList.contains('open')));
  m.addEventListener('click', e => { if (e.target.closest('a,button')) set(false); });
  addEventListener('keydown', e => e.key === 'Escape' && set(false));
  matchMedia('(min-width: 861px)').addEventListener('change', () => set(false));
})();
