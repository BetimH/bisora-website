/* The journey. A winding flight path lined with neon pylons and a light lane, and one 3D model per stop.
   Camera depth is read from the GSAP scroll timeline (Flight.tl) so text and 3D never drift apart. */
(function () {
  const cv = document.getElementById('scene'), mobile = matchMedia('(max-width: 860px)').matches, reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const F = window.Flight = { tl: null, STEP: 12 };
  let r; try { r = new THREE.WebGLRenderer({ canvas: cv, antialias: !mobile, powerPreference: 'high-performance' }); } catch (e) { cv.remove(); return; }
  r.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.5 : 2)); r.setClearColor(0x080a0f); r.toneMapping = THREE.ACESFilmicToneMapping;
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .1, 200); sc.fog = new THREE.FogExp2(0x080a0f, .03); sc.add(cam);

  // Painted studio environment so chrome has bright softboxes to reflect
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#080A0F'; g.fillRect(0, 0, 512, 256);
  [['#0066FF', 30, 70, 100], ['#7A5CFF', 290, 100, 120], ['#FFFFFF', 170, 30, 60], ['#D8DCE5', 430, 150, 70]].forEach(([col, x, y, w]) => { const l = g.createLinearGradient(x, 0, x + w, 0); l.addColorStop(0, 'transparent'); l.addColorStop(.5, col); l.addColorStop(1, 'transparent'); g.fillStyle = l; g.fillRect(x, y, w, 40); });
  const tx = new THREE.CanvasTexture(c); tx.mapping = THREE.EquirectangularReflectionMapping; const pm = new THREE.PMREMGenerator(r); sc.environment = pm.fromEquirectangular(tx).texture; tx.dispose(); pm.dispose();
  const bl = new THREE.PointLight(0x0066ff, 80, 40), vi = new THREE.PointLight(0x7a5cff, 80, 40); bl.position.set(-4, 2, -2); vi.position.set(4, -2, -2); cam.add(bl, vi);

  const S = F.STEP, X = mobile ? 1.1 : 3.2, M4 = THREE.MeshStandardMaterial;
  const chrome = new M4({ color: 0xd8dce5, metalness: 1, roughness: .14 }), chromeD = new M4({ color: 0xd8dce5, metalness: 1, roughness: .18, side: THREE.DoubleSide });
  const blue = () => new THREE.MeshBasicMaterial({ color: 0x0066ff });
  const wire = (col, o = .5) => new THREE.MeshBasicMaterial({ color: col, wireframe: true, transparent: true, opacity: o });
  const glow = (col, o = .6) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false });

  // Flat "screens" drawn in code, so no image files are needed for the 3D scene
  const tex = (w, h, draw) => { const k = document.createElement('canvas'); k.width = w; k.height = h; draw(k.getContext('2d'), w, h); return new THREE.CanvasTexture(k); };
  const grad = (g, w, h, a, b) => { const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, w, h); };
  const mocks = {
    north: (g, w, h) => { grad(g, w, h, '#0b1a3a', '#0066FF'); g.strokeStyle = 'rgba(216,220,229,.5)'; g.lineWidth = 3; [260, 210, 160].forEach(y => { g.beginPath(); g.moveTo(-10, y); g.quadraticCurveTo(200, y - 110, 410, y - 190); g.stroke(); }); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(250, 110); g.lineTo(330, 78); g.lineTo(298, 156); g.lineTo(282, 126); g.fill(); },
    ember: (g, w, h) => { grad(g, w, h, '#2a0d1c', '#7A5CFF'); g.fillStyle = '#080A0F'; g.fillRect(140, 24, 120, 252); g.fillStyle = '#fff'; [[165, 70], [205, 70], [165, 110], [215, 120]].forEach(([x, y]) => g.fillRect(x, y, 30, 30)); g.fillStyle = '#7A5CFF'; g.fillRect(165, 190, 70, 10); g.fillStyle = 'rgba(216,220,229,.5)'; g.fillRect(165, 212, 50, 10); },
    pulse: (g, w, h) => { g.fillStyle = '#111827'; g.fillRect(0, 0, w, h); g.fillStyle = '#0066FF'; [[50, 170, 80], [95, 140, 110], [140, 190, 60], [185, 110, 140]].forEach(([x, y, hh]) => g.fillRect(x, y, 30, hh)); g.strokeStyle = '#7A5CFF'; g.lineWidth = 4; g.beginPath(); g.moveTo(40, 120); [[110, 90], [170, 130], [240, 60], [300, 80], [360, 40]].forEach(p => g.lineTo(...p)); g.stroke(); g.fillStyle = 'rgba(216,220,229,.5)'; [150, 175, 200].forEach(y => g.fillRect(250, y, 110, 10)); },
    ui: (g, w, h) => { g.fillStyle = '#0b0f1a'; g.fillRect(0, 0, w, h); g.fillStyle = '#0066FF'; g.fillRect(0, 0, w, 44); g.fillStyle = '#fff'; g.fillRect(24, 16, 90, 12); g.fillRect(24, 80, 260, 26); g.fillStyle = '#D8DCE5'; g.fillRect(24, 124, 200, 10); g.fillRect(24, 144, 170, 10); g.fillStyle = '#7A5CFF'; g.fillRect(24, 180, 110, 34); [330, 400].forEach(x => { g.fillStyle = '#111827'; g.fillRect(x, 80, 66, 134); }); }
  };
  const tri = (...v) => { const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); gm.computeVertexNormals(); return new THREE.Mesh(gm, chromeD); };

  const make = [ // one model per stop: jet, idea lattice, laptop, project screens, rising steps, globe
    () => { const gr = new THREE.Group(); gr.add(new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, 1.8, 16).rotateX(Math.PI / 2), chrome), new THREE.Mesh(new THREE.ConeGeometry(.2, .8, 16).rotateX(-Math.PI / 2).translate(0, 0, -1.3), chrome),
      tri(-.1, 0, -.2, -1.7, 0, .8, -.1, 0, .6), tri(.1, 0, -.2, 1.7, 0, .8, .1, 0, .6), tri(0, .15, .5, 0, .8, .95, 0, .15, .95),
      new THREE.Mesh(new THREE.SphereGeometry(.15, 12, 12).translate(0, 0, .92), blue()), new THREE.Mesh(new THREE.ConeGeometry(.14, .9, 12).rotateX(Math.PI / 2).translate(0, 0, 1.4), glow(0x0066ff, .7))); gr.scale.setScalar(1.25); return gr; },
    () => { const gr = new THREE.Group(), b = new THREE.BoxGeometry(.5, .5, .5), bm = blue(); for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { if ((x + y + z + 3) % 2) continue; const m = new THREE.Mesh(b, x * y * z ? bm : chrome); m.position.set(x * .62, y * .62, z * .62); gr.add(m); } gr.add(new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.1, 2.1), wire(0x7a5cff, .35))); return gr; },
    () => { const gr = new THREE.Group(), hinge = new THREE.Group(), base = new THREE.Mesh(new THREE.BoxGeometry(2.2, .08, 1.5), chrome), scr = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.4, .06), chrome),
      face = new THREE.Mesh(new THREE.PlaneGeometry(2.04, 1.26), new THREE.MeshBasicMaterial({ map: tex(512, 320, mocks.ui), toneMapped: false })); scr.position.y = .7; face.position.set(0, .7, .04); hinge.position.set(0, -.46, -.75); hinge.rotation.x = -.25; hinge.add(scr, face); base.position.y = -.5; gr.add(base, hinge); gr.scale.setScalar(1.15); return gr; },
    () => { const gr = new THREE.Group(), sub = new THREE.Group(); ['north', 'ember', 'pulse'].forEach((k, i) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.43), new THREE.MeshBasicMaterial({ map: tex(400, 300, mocks[k]), side: THREE.DoubleSide, toneMapped: false })); p.position.set((i - 1) * 2, [.3, -.3, .3][i], [0, .5, 0][i]); p.rotation.y = (1 - i) * .4; sub.add(p); }); sub.scale.setScalar(.75); gr.add(sub); return gr; },
    () => { const gr = new THREE.Group(); for (let i = 0; i < 4; i++) { const h = .5 + i * .5, m = new THREE.Mesh(new THREE.BoxGeometry(.8, h, .8), i === 3 ? blue() : chrome); m.position.set((i - 1.5) * .95, h / 2 - 1, 0); gr.add(m); } gr.add(new THREE.Mesh(new THREE.BoxGeometry(4, .06, 1.1), wire(0x7a5cff, .6)).translateY(-1)); return gr; },
    () => { const gr = new THREE.Group(); gr.add(new THREE.Mesh(new THREE.SphereGeometry(.95, 32, 32), blue()), new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 2), wire(0xd8dce5, .45))); for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(.14), chrome), a = i * 1.05; m.position.set(Math.cos(a) * 2, Math.sin(a * 1.7) * 1.1, Math.sin(a) * 2); gr.add(m); } return gr; }
  ];
  const MOT = [{ sy: .35, rx: .25, rz: -.2 }, { sx: .2, sy: .3 }, { osc: .55 }, { osc: .5 }, { sy: .3, rx: .3 }, { sy: .3, rx: .25 }]; // how each model moves

  // Flight path: a winding curve, one point per stop
  const WP = [[0, 0], [-5, 2], [6, -2.5], [-4.5, 3], [5.5, -1], [-3, 2.5], [2, 0], [0, 0]];
  const curve = new THREE.CatmullRomCurve3(WP.map(([x, y], i) => new THREE.Vector3(x * (mobile ? .6 : 1), y, -i * S)));
  const P = d => curve.getPoint(Math.min(Math.max(d, 0), 7) / 7);
  const FX = [[X, 0], [-X, .2], [X, -.3], [X * 1.2, mobile ? 1.6 : 2.4], [-X, mobile ? 1.8 : 2.6], [X * .9, 0]]; // placed opposite each slide's text
  const DIR = [[0, -1, 0], [-1, 0, 0], [0, 1, 0], [1, .2, .7], [-1, -1, 0], [0, 0, 1]]; // each model arrives from a different side
  const forms = make.map((fn, i) => { const o = fn(); o.userData = { a: P(i + .5 + 7 / S).add(new THREE.Vector3(FX[i][0], FX[i][1], 0)), dir: new THREE.Vector3(...DIR[i]) }; sc.add(o); return o; });

  // Light lane under the path
  const lane = new THREE.CatmullRomCurve3(curve.points.map(p => p.clone().add(new THREE.Vector3(0, -2.4, 0)))), tg = new THREE.TubeGeometry(lane, mobile ? 200 : 420, .045, 6, false);
  const cn = tg.attributes.position.count, col = new Float32Array(cn * 3), c1 = new THREE.Color(0x0066ff), c2 = new THREE.Color(0x7a5cff), tc = new THREE.Color();
  for (let i = 0; i < cn; i++) { tc.copy(c1).lerp(c2, .5 + .5 * Math.sin(Math.floor(i / 7) * .04)); col.set([tc.r, tc.g, tc.b], i * 3); }
  tg.setAttribute('color', new THREE.BufferAttribute(col, 3)); sc.add(new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false })));

  // Neon pylons on both sides of the path, pulsing at their own pace
  const pyl = [], pg = new THREE.BoxGeometry(.1, 1, .1), pmat = [0x0066ff, 0x7a5cff].map(k => glow(k, .7)), gap = mobile ? 4.5 : 6.5; let n0 = 0;
  for (let u = .2; u < 6.9; u += mobile ? .5 : .24) { const a = P(u), rt = P(u + .05).sub(a).cross(new THREE.Vector3(0, 1, 0)).normalize(); n0++;
    [-1, 1].forEach((s, j) => { const m = new THREE.Mesh(pg, pmat[(n0 + j) % 2]), w = gap + Math.random() * 3; m.position.set(a.x + rt.x * s * w, 0, a.z + rt.z * s * w); m.userData = { h: 2.5 + Math.random() * 6, base: a.y - 4, ph: Math.random() * 6 }; sc.add(m); pyl.push(m); }); }

  const deb = [], dg = new THREE.OctahedronGeometry(.35), dm = wire(0xd8dce5, .35);
  for (let i = 0; i < (mobile ? 18 : 42); i++) { const m = new THREE.Mesh(dg, dm), a = Math.random() * 6.28, rad = 6 + Math.random() * 7; m.position.set(Math.cos(a) * rad, Math.sin(a) * rad, -Math.random() * 85); m.userData.s = .2 + Math.random() * .5; sc.add(m); deb.push(m); }
  const n = mobile ? 500 : 1800, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * 36; pos[i * 3 + 1] = (Math.random() - .5) * 36; pos[i * 3 + 2] = 10 - Math.random() * 100; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); sc.add(new THREE.Points(sg, new THREE.PointsMaterial({ size: .06, color: 0xd8dce5, transparent: true, opacity: .6, depthWrite: false })));

  const m = { x: 0, y: 0, cx: 0, cy: 0 }; addEventListener('pointermove', e => { m.x = e.clientX / innerWidth - .5; m.y = e.clientY / innerHeight - .5; });
  function size() { r.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); } addEventListener('resize', size); size();
  let raf = 0, last = 0, t = 0;
  function frame(now) { raf = requestAnimationFrame(frame); const dt = Math.min((now - last) / 1000, .05); last = now; if (!reduced) t += dt;
    const p = F.tl ? F.tl.progress() : 0, d = p * 6; F.depth = d * S;
    m.cx += (m.x - m.cx) * .05; m.cy += (m.y - m.cy) * .05;
    const a = P(d), bank = THREE.MathUtils.clamp((P(d + .5).x - 2 * a.x + P(d - .5).x) * -.03, -.3, .3); // lean into the turns
    cam.position.set(a.x + m.cx * 1.4, a.y - m.cy * .9, a.z); cam.lookAt(P(d + .45)); cam.rotateZ(bank); cam.rotateY(-m.cx * .12); cam.rotateX(-m.cy * .08);
    forms.forEach((o, i) => { const e = (i === 0 && d < .5) ? 0 : Math.min(Math.abs(d - i - .5) / .85, 1), k = e * e, v = MOT[i];
      o.position.copy(o.userData.a).addScaledVector(o.userData.dir, k * 18); o.scale.setScalar(1 - .7 * k);
      o.rotation.set((v.rx || 0) + t * (v.sx || 0), (v.osc ? Math.sin(t * .6 + i) * v.osc : t * (v.sy || 0)) + k * 3, v.rz || 0); });
    pyl.forEach(q => { const u = q.userData, h = u.h * (1 + .15 * Math.sin(t * 1.6 + u.ph)); q.scale.y = h; q.position.y = u.base + h / 2; });
    deb.forEach(o => { o.rotation.x += dt * o.userData.s; o.rotation.y += dt * o.userData.s * .7; });
    bl.color.setHSL(.6 + .03 * Math.sin(d), 1, .5); vi.color.setHSL(.72 - .04 * Math.sin(d * .8), .9, .6);
    r.render(sc, cam); }
  const start = () => { if (!raf) raf = requestAnimationFrame(frame); }, stop = () => { cancelAnimationFrame(raf); raf = 0; };
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start()); start();
  addEventListener('pagehide', () => { stop(); sc.traverse(o => { o.geometry && o.geometry.dispose(); o.material && [].concat(o.material).forEach(x => { x.map && x.map.dispose(); x.dispose(); }); }); r.dispose(); });
})();
