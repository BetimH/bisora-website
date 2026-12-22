/* Quote / order / contact modal. Saves to Supabase and emails via Web3Forms (see SETUP.md).
   Opened by any [data-quote] (quote or order, optional preselected service) or [data-contact] (short message). */
(function () {
  const C = window.BISORA_CONFIG || {};
  const SERVICES = ['Web Development', 'Web Applications', 'Digital Menus', '3D & AR Experiences', 'Branding & Graphic Design', 'Promotional Video Production', 'UI/UX Design', 'Other'];
  const BUDGETS = ['Under €100', '€100–€300', '€300–€500', '€500–€1,000', '€1,000–€2,500', '€2,500+'];
  const TIMES = ['ASAP', '1–2 weeks', '2–4 weeks', '1–2 months', 'Flexible'];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const chips = (n, list, t) => list.map(v => `<label class="chip"><input type="${t}" name="${n}" value="${esc(v)}"><span>${esc(v)}</span></label>`).join('');
  const F = (n, label, tag = 'input', x = '') => `<label class="fld"><span>${label}</span>${tag === 'textarea' ? `<textarea name="${n}" ${x}></textarea>` : `<input name="${n}" ${x}>`}</label>`;

  const modal = document.createElement('div');
  modal.className = 'modal'; modal.hidden = true; modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true'); modal.setAttribute('aria-labelledby', 'mt'); modal.setAttribute('data-lenis-prevent', '');
  modal.innerHTML = `<div class="mbox"><button class="mx" type="button" aria-label="Close">&times;</button><div class="prog" id="prog"></div><p class="tag" id="mk"></p><h2 id="mt"></h2>
  <form id="qf" novalidate>
    <section class="step" data-t="Choose a service"><div class="chips">${chips('services', SERVICES, 'checkbox')}</div></section>
    <section class="step" data-t="Project information">${F('project_name', 'Project name *')}${F('description', 'Short project description *', 'textarea')}${F('goals', 'Main goals', 'textarea')}${F('features', 'Required features', 'textarea')}${F('refs', 'Reference websites (optional)')}${F('existing_url', 'Existing website URL (optional)', 'input', 'type="url" placeholder="https://"')}</section>
    <section class="step" data-t="Budget"><div class="chips">${chips('budget', BUDGETS, 'radio')}</div>${F('custom_budget', 'Or enter a custom budget')}</section>
    <section class="step" data-t="Timeline"><div class="chips">${chips('timeline', TIMES, 'radio')}</div></section>
    <section class="step" data-t="Your details">${F('name', 'Full name *', 'input', 'autocomplete="name"')}${F('email', 'Email address *', 'input', 'type="email" autocomplete="email"')}${F('company', 'Company name (optional)')}${F('phone', 'Phone number (optional)', 'input', 'type="tel"')}${F('message', 'Additional message', 'textarea')}<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"></section>
    <section class="step" data-t="Send us a message">${F('c_name', 'Full name *', 'input', 'autocomplete="name"')}${F('c_email', 'Email address *', 'input', 'type="email" autocomplete="email"')}${F('c_message', 'Message *', 'textarea')}</section>
    <p class="err" id="err" role="alert" aria-live="assertive"></p>
    <div class="mnav"><button type="button" class="btn ghost" id="bk">Back</button><button type="submit" class="btn" id="nx">Next</button></div>
  </form>
  <div class="ok" id="ok" hidden><h2>Request received</h2><p id="okp"></p><div class="btns" style="justify-content:center;margin-top:1.4rem"><button type="button" class="btn" id="okc">Close</button></div></div></div>`;
  document.body.appendChild(modal);

  const $ = s => modal.querySelector(s), form = $('#qf'), steps = [...form.querySelectorAll('.step')], err = $('#err'), nx = $('#nx'), bk = $('#bk');
  const val = n => ((form.elements[n] || {}).value || '').trim();
  let vis = [0, 1, 2, 3, 4], pos = 0, mode = 'quote', svc = '', opener = null, busy = false;

  function show() {
    steps.forEach((s, i) => s.hidden = i !== vis[pos]);
    $('#prog').innerHTML = vis.length > 1 ? vis.map((_, i) => `<i class="${i <= pos ? 'on' : ''}"></i>`).join('') : '';
    $('#mk').textContent = mode === 'contact' ? 'CONTACT' : `STEP ${pos + 1} / ${vis.length}`;
    $('#mt').textContent = steps[vis[pos]].dataset.t; err.textContent = '';
    bk.style.visibility = pos ? 'visible' : 'hidden';
    nx.textContent = pos === vis.length - 1 ? (mode === 'contact' ? 'Send message' : 'Submit request') : 'Next';
    const f = steps[vis[pos]].querySelector('input:not(.hp),textarea'); f && f.focus();
  }
  function validate(i) {
    const em = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (i === 0 && !form.querySelector('[name=services]:checked')) return 'Please choose at least one service.';
    if (i === 1 && (!val('project_name') || !val('description'))) return 'Please add a project name and a short description.';
    if (i === 1 && val('existing_url') && !/^https?:\/\//i.test(val('existing_url'))) return 'The website URL must start with https://';
    if (i === 2 && !val('budget') && !val('custom_budget')) return 'Please choose a budget or enter your own.';
    if (i === 3 && !val('timeline')) return 'Please choose a timeline.';
    if (i === 4 && (!val('name') || !em.test(val('email')))) return 'Please enter your name and a valid email address.';
    if (i === 5 && (!val('c_name') || !em.test(val('c_email')) || !val('c_message'))) return 'Please enter your name, a valid email and a message.';
    return '';
  }
  function collect() {
    if (mode === 'contact') return { type: 'contact', name: val('c_name'), email: val('c_email'), message: val('c_message') };
    return { type: svc ? 'order' : 'quote', services: [...form.querySelectorAll('[name=services]:checked')].map(x => x.value), project_name: val('project_name'), description: val('description'), goals: val('goals'), features: val('features'), refs: val('refs'), existing_url: val('existing_url'),
      budget: val('custom_budget') ? 'Custom: ' + val('custom_budget') : val('budget'), timeline: val('timeline'), name: val('name'), email: val('email'), company: val('company'), phone: val('phone'), message: val('message') };
  }
  async function send(d) {
    const jobs = [];
    if (C.SUPABASE_URL && C.SUPABASE_ANON_KEY) jobs.push(fetch(C.SUPABASE_URL + '/rest/v1/requests', { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + C.SUPABASE_ANON_KEY, Prefer: 'return=minimal' }, body: JSON.stringify(d) }).then(r => { if (!r.ok) throw new Error('db'); }));
    if (C.WEB3FORMS_KEY) {
      const text = Object.entries(d).filter(([, v]) => v && v.length).map(([k, v]) => `${k}: ${[].concat(v).join(', ')}`).join('\n');
      jobs.push(fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ access_key: C.WEB3FORMS_KEY, subject: `BISORA ${d.type}: ${d.name}`, from_name: 'BISORA website', name: d.name, email: d.email, message: text }) }).then(r => r.json()).then(j => { if (!j.success) throw new Error('mail'); }));
    }
    if (!jobs.length) throw new Error('config');
    if (!(await Promise.allSettled(jobs)).some(x => x.status === 'fulfilled')) throw new Error('send'); // saved OR emailed counts as received
  }
  form.addEventListener('submit', async e => {
    e.preventDefault(); if (busy) return; // prevents duplicate submissions
    const m = validate(vis[pos]); if (m) { err.textContent = m; return; }
    if (pos < vis.length - 1) { pos++; show(); return; }
    if (val('website')) { done(); return; } // honeypot: bots fill the hidden field
    busy = true; nx.disabled = true; nx.textContent = 'Sending…'; err.textContent = '';
    try { await send(collect()); done(); }
    catch (x) { err.textContent = x.message === 'config' ? 'The request system is not configured yet. Please email bisorastudio@gmail.com directly.' : 'Something went wrong. Please try again or email bisorastudio@gmail.com.'; nx.textContent = pos === vis.length - 1 ? 'Try again' : 'Next'; }
    busy = false; nx.disabled = false;
  });
  function done() {
    form.hidden = true; $('#prog').hidden = true; $('#mk').textContent = ''; $('#mt').textContent = '';
    $('#okp').textContent = `Thank you${val('name') || val('c_name') ? ', ' + (val('name') || val('c_name')).split(' ')[0] : ''}. We have received your ${mode === 'contact' ? 'message' : 'request'} and will reply to ${val('email') || val('c_email')} soon.`;
    $('#ok').hidden = false; $('#okc').focus();
  }
  bk.addEventListener('click', () => { if (pos) { pos--; show(); } });
  form.addEventListener('input', e => { if (e.target.name === 'custom_budget' && e.target.value) form.querySelectorAll('[name=budget]').forEach(r => r.checked = false); if (e.target.name === 'budget') form.elements.custom_budget.value = ''; });

  function open(o) {
    opener = document.activeElement; form.reset(); form.hidden = false; $('#ok').hidden = true; $('#prog').hidden = false;
    mode = o.mode; svc = o.service || ''; vis = mode === 'contact' ? [5] : [0, 1, 2, 3, 4]; pos = 0;
    if (svc) { const c = [...form.querySelectorAll('[name=services]')].find(x => x.value === svc); c && (c.checked = true); }
    modal.hidden = false; document.body.style.overflow = 'hidden'; window.lenis && lenis.stop(); show();
  }
  function close() { modal.hidden = true; document.body.style.overflow = ''; window.lenis && lenis.start(); opener && opener.focus && opener.focus(); }
  $('.mx').addEventListener('click', close); $('#okc').addEventListener('click', close);
  modal.addEventListener('mousedown', e => { if (e.target === modal) close(); });
  modal.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { const f = [...modal.querySelectorAll('button,input:not(.hp),textarea')].filter(x => x.offsetParent && !x.disabled); if (!f.length) return; const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
  });
  document.addEventListener('click', e => { const b = e.target.closest('[data-quote],[data-contact]'); if (!b) return; e.preventDefault(); open({ service: b.dataset.quote || '', mode: b.hasAttribute('data-contact') ? 'contact' : 'quote' }); });

  // Services: "Learn more" expands the description
  document.querySelectorAll('#services .more').forEach(b => b.addEventListener('click', () => { const li = b.closest('li'), o = li.classList.toggle('open'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Less' : 'Learn more'; }));
})();
