/* BISORA interactions: Lenis flight navigation, HUD, quote request modal and form delivery. */
(function () {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const year = document.getElementById('year'); if (year) year.textContent = new Date().getFullYear();
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (!reduced && window.Lenis) { lenis = new Lenis({ lerp: .08 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  initAnimations();

  // Accessible mobile navigation
  const menuToggle = document.getElementById('menuToggle');
  const menu = document.getElementById('menu');
  function closeMobileMenu() {
    document.body.classList.remove('menu-open');
    if (menuToggle) {
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    }
  }
  if (menuToggle && menu) {
    menuToggle.addEventListener('click', () => {
      const isOpen = document.body.classList.toggle('menu-open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMobileMenu));
    menu.querySelector('[data-open-quote]')?.addEventListener('click', closeMobileMenu);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMobileMenu(); });
    window.addEventListener('resize', () => { if (innerWidth > 860) closeMobileMenu(); });
  }

  const spacer = document.getElementById('spacer');
  document.querySelectorAll('a[data-i]').forEach(a => a.addEventListener('click', e => {
    if (document.documentElement.classList.contains('static')) return;
    e.preventDefault(); const y = ((+a.dataset.i + .5) / 6) * (spacer.offsetHeight - innerHeight);
    lenis ? lenis.scrollTo(y, { duration: 2.2 }) : scrollTo({ top: y, behavior: 'smooth' });
  }));
  const depth = document.getElementById('depth'), pct = document.getElementById('pct'), marks = [...document.querySelectorAll('.dots a')], tops = [...document.querySelectorAll('.top a[data-i]')];
  let lastTxt = '', lastI = -1;
  gsap.ticker.add(() => { if (!window.Flight || !Flight.tl) return; const p = Flight.tl.progress(), d = (Flight.depth || 0).toFixed(1).padStart(5, '0'), i = Math.min(5, Math.floor(p * 6));
    if (d !== lastTxt) { lastTxt = d; depth.textContent = d; pct.textContent = String(Math.round(p * 100)).padStart(3, '0'); }
    if (i !== lastI) { lastI = i; marks.forEach((m, k) => m.classList.toggle('on', +m.dataset.i === i)); tops.forEach(m => m.classList.toggle('on', +m.dataset.i === i)); }
  });

  const modal = document.getElementById('quoteModal'), form = document.getElementById('quoteForm'), status = document.getElementById('formStatus'), serviceSelect = document.getElementById('serviceSelect');
  let previousFocus = null;
  function openQuote(service = '') {
    previousFocus = document.activeElement; if (service && serviceSelect) serviceSelect.value = service;
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); document.body.classList.add('modal-open');
    setTimeout(() => modal.querySelector('input[name="name"]').focus(), 80);
  }
  function closeQuote() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); document.body.classList.remove('modal-open'); if (previousFocus) previousFocus.focus(); }
  document.querySelectorAll('[data-open-quote]').forEach(b => b.addEventListener('click', () => openQuote()));
  document.querySelectorAll('.service-quote').forEach(b => b.addEventListener('click', () => openQuote(b.dataset.service)));
  document.querySelectorAll('[data-close-quote]').forEach(b => b.addEventListener('click', closeQuote));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('open')) closeQuote(); });

  form.addEventListener('submit', async e => {
    e.preventDefault(); if (!form.reportValidity()) return;
    const submit = form.querySelector('button[type="submit"]'), label = submit.querySelector('.submit-label');
    const payload = Object.fromEntries(new FormData(form).entries());
    delete payload.consent; delete payload._honey;
    payload._subject = 'New BISORA project inquiry — ' + (payload.service || 'Website');
    payload._template = 'table';
    submit.disabled = true; label.textContent = 'Sending request…'; status.textContent = 'Sending your project request securely…'; status.className = 'form-status';
    try {
      const response = await fetch('https://formsubmit.co/ajax/bisorastudio@gmail.com', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok || result.success === 'false' || result.success === false) throw new Error(result.message || 'The request could not be sent.');
      status.textContent = 'Thank you! Your request has been sent. BISORA will get back to you soon.'; status.classList.add('success');
      form.reset();
      setTimeout(closeQuote, 2800);
    } catch (err) {
      status.textContent = 'We could not send the form right now. Please email bisorastudio@gmail.com or try again.'; status.classList.add('error');
    } finally { submit.disabled = false; label.textContent = 'Send project request'; }
  });
})();
