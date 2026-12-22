/* Admin dashboard. Signs in with Supabase Auth; every read/write is authorised by the database's Row Level Security,
   so nothing here can be abused by editing this file. Only the admin email in supabase-schema.sql gets data. */
(function () {
  const C = window.BISORA_CONFIG || {}, ST = ['New', 'Reviewing', 'Quote Sent', 'Approved', 'In Progress', 'Completed', 'Rejected'];
  const $ = s => document.querySelector(s), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let token = sessionStorage.getItem('bisora_t'), rows = [];
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) $('#le').textContent = 'Not configured: fill in js/config.js (see SETUP.md).';
  $('#f').innerHTML = '<option value="">All statuses</option>' + ST.map(s => `<option>${s}</option>`).join('');
  async function api(path, o = {}) {
    const r = await fetch(C.SUPABASE_URL + path, { ...o, headers: { apikey: C.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', Prefer: 'return=minimal', ...o.headers } });
    if (r.status === 401) { out(); throw new Error('Session expired, please sign in again.'); }
    if (!r.ok) throw new Error('Request failed (' + r.status + ')');
    const t = await r.text(); return t ? JSON.parse(t) : null;
  }
  $('#lf').addEventListener('submit', async e => {
    e.preventDefault(); $('#le').textContent = '';
    try { const r = await fetch(C.SUPABASE_URL + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: C.SUPABASE_ANON_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: $('#em').value, password: $('#pw').value }) });
      const j = await r.json(); if (!r.ok || !j.access_token) throw 0; token = j.access_token; sessionStorage.setItem('bisora_t', token); $('#pw').value = ''; start(); }
    catch (_) { $('#le').textContent = 'Sign-in failed.'; }
  });
  function out() { token = null; sessionStorage.removeItem('bisora_t'); $('#app').hidden = true; $('#login').hidden = false; }
  async function load() { try { $('#ae').textContent = ''; rows = await api('/rest/v1/requests?select=*&order=created_at.desc', { headers: { Prefer: '' } }); render(); } catch (x) { $('#ae').textContent = x.message; } }
  function start() { $('#login').hidden = true; $('#app').hidden = false; load(); }
  function render() {
    const n = s => rows.filter(r => s.includes(r.status)).length;
    $('#st').innerHTML = [['Total requests', rows.length], ['New', n(['New'])], ['Pending', n(['Reviewing', 'Quote Sent'])], ['Approved', n(['Approved', 'In Progress'])], ['Completed', n(['Completed'])]].map(([a, b]) => `<div><b>${b}</b>${a}</div>`).join('');
    const q = $('#q').value.toLowerCase(), f = $('#f').value;
    $('#tb').innerHTML = rows.filter(r => (!f || r.status === f) && JSON.stringify(r).toLowerCase().includes(q)).map(r => `<tr data-id="${esc(r.id)}"><td>${esc(new Date(r.created_at).toLocaleDateString())}</td><td>${esc(r.name)}<br><small>${esc(r.email)}</small></td><td>${esc(r.type)}</td><td>${esc((r.services || []).join(', ') || '-')}</td><td>${esc(r.budget || '-')}</td><td><span class="bd">${esc(r.status)}</span></td></tr>`).join('') || '<tr><td colspan="6">No requests found.</td></tr>';
  }
  $('#q').addEventListener('input', render); $('#f').addEventListener('change', render); $('#rf').addEventListener('click', load); $('#so').addEventListener('click', out);
  $('#tb').addEventListener('click', e => { const tr = e.target.closest('tr[data-id]'); tr && detail(rows.find(r => r.id === tr.dataset.id)); });
  function detail(r) {
    const d = $('#dt'), F = [['Submitted', new Date(r.created_at).toLocaleString()], ['Type', r.type], ['Name', r.name], ['Email', r.email], ['Company', r.company], ['Phone', r.phone], ['Services', (r.services || []).join(', ')], ['Project', r.project_name], ['Description', r.description], ['Goals', r.goals], ['Features', r.features], ['References', r.refs], ['Current site', r.existing_url], ['Budget', r.budget], ['Timeline', r.timeline], ['Message', r.message]];
    d.hidden = false;
    d.innerHTML = `<button class="g" id="cl">Close</button><h2>${esc(r.name)}</h2><dl>${F.filter(x => x[1]).map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      <label>Status <select id="ds">${ST.map(s => `<option${s === r.status ? ' selected' : ''}>${s}</option>`).join('')}</select></label>
      <label>Internal notes<textarea id="dn">${esc(r.notes)}</textarea></label><div><button id="sv">Save</button> <button class="d" id="dl">Delete</button></div><p class="e" id="de"></p>`;
    $('#cl').onclick = () => d.hidden = true;
    $('#sv').onclick = async () => { try { await api('/rest/v1/requests?id=eq.' + encodeURIComponent(r.id), { method: 'PATCH', body: JSON.stringify({ status: $('#ds').value, notes: $('#dn').value }) }); r.status = $('#ds').value; r.notes = $('#dn').value; render(); $('#de').textContent = 'Saved.'; } catch (x) { $('#de').textContent = x.message; } };
    $('#dl').onclick = async () => { if (!confirm('Delete this request permanently?')) return; try { await api('/rest/v1/requests?id=eq.' + encodeURIComponent(r.id), { method: 'DELETE' }); rows = rows.filter(x => x.id !== r.id); d.hidden = true; render(); } catch (x) { $('#de').textContent = x.message; } };
  }
  if (token && C.SUPABASE_URL) start();
})();
