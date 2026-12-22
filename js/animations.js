/* One master GSAP timeline, 6 units long (one per stop), scrubbed by scroll.
   Every slide enters and leaves from its own direction, and its content arrives in its own pattern. */
window.initAnimations = function () {
  gsap.registerPlugin(ScrollTrigger);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { document.documentElement.classList.add('static'); return; }
  const split = el => { el.innerHTML = el.innerHTML.split(/(<br>)/).map(p => p === '<br>' ? p : p.split(' ').filter(Boolean).map(w => `<span class="word"><span>${w}</span></span>`).join(' ')).join(''); };
  document.querySelectorAll('h1.split,#about h2,#contact h2').forEach(split);
  gsap.timeline({ delay: .2 }).from('#home .tag', { opacity: 0, y: 16, duration: .7 }).from('#home .word>span', { yPercent: 115, duration: 1.1, stagger: .1, ease: 'power4.out' }, '-=.3')
    .from('#home .lead,#home .btns,#home .hint', { opacity: 0, y: 24, duration: .8, stagger: .12 }, '-=.5').from('.hud>*', { opacity: 0, duration: 1, stagger: .05 }, 0);

  const slides = gsap.utils.toArray('.slide'), mobile = matchMedia('(max-width: 860px)').matches, f = v => mobile ? 'none' : `blur(${v}px)`;
  const IN = [null, { xPercent: 35, scale: .95 }, { yPercent: 30, scale: .9 }, { scale: .6, rotate: -6 }, { xPercent: -35, yPercent: 10 }, { scale: 1.4 }];   // where each slide arrives from
  const OUT = [{ xPercent: -35 }, { xPercent: 30, yPercent: -15 }, { yPercent: -30, scale: .95 }, { scale: 1.5, rotate: 5 }, { xPercent: 35, yPercent: 15 }]; // where it leaves to
  const REST = { autoAlpha: 1, filter: f(0), xPercent: 0, yPercent: 0, scale: 1, rotate: 0 };
  const tl = gsap.timeline({ defaults: { duration: .35, ease: 'power1.inOut' }, scrollTrigger: { trigger: '#spacer', start: 'top top', end: 'bottom bottom', scrub: 1 } });
  slides.forEach((s, i) => {
    if (i > 0) tl.fromTo(s, { autoAlpha: 0, filter: f(14), ...IN[i] }, REST, i - .25);
    if (i < slides.length - 1) tl.to(s, { autoAlpha: 0, filter: f(14), ...OUT[i] }, i + .75);
  });
  const c = { opacity: 0, duration: .28 }; // content patterns, one per stop
  tl.from('#about .word>span', { xPercent: 110, stagger: .03, duration: .3 }, .95)                                        // headline slides in from the right
    .from('#about .lead,#about .stats>div', { ...c, y: 30, stagger: .05 }, 1.05)
    .from('#services .rows li', { ...c, xPercent: i => i % 2 ? 40 : -40, stagger: .06 }, 1.9)                              // rows zip in from alternating sides
    .from('#work .cards li', { ...c, x: i => [-320, 0, 320, 0][i], y: i => [0, 320, 0, 200][i], rotate: i => [-8, 0, 8, 0][i], stagger: .05, duration: .32 }, 2.9) // cards fly in from left, below, right
    .from('#process .steps li', { ...c, yPercent: 70, rotateX: -35, stagger: { each: .06, from: 'end' } }, 3.9)            // steps rise up, last first
    .from('#contact .word>span', { yPercent: -120, stagger: .04, duration: .3 }, 4.9)                                     // headline drops from above
    .from('#contact .mail,#contact .socials,#contact .foot', { ...c, y: 30, stagger: .06 }, 5);
  tl.to({}, { duration: 1 }, 5); // hold the final stop so the timeline is exactly 6 units
  Flight.tl = tl;
};
