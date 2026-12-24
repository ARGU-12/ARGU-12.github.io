// Jumping out of a moving vehicle, stronger slowing down, steering wheel and pedals on phones, full screen on phones.
'use strict';
const MVX = { TR: MAP.id === 'sarimsakli', L: (en, pl, tr) => LG.en ? en : MVX.TR ? tr : pl, wh: 0, ang: 0, gas: 0, brk: 0, gasP: 0, brkP: 0, ghosts: [] };
// ---------- jumping out ----------
MVX.sp = c => c ? Math.hypot(c.vx || 0, c.vz || 0) : 0;
MVX.can = c => !!c && c.kind !== 'heli' && MVX.sp(c) > 3.4;
{ const e0 = exitCar; exitCar = function (force) {
  const c = G.car; if (force || !MVX.can(c)) return e0(force); const v = MVX.sp(c), vx = c.vx, vz = c.vz, bike = !!CARK[c.kind]?.bike, y = c.y; e0(true); const R_ = RIGHT(c.yaw), s = Math.sign((P.x - c.x) * R_[0] + (P.z - c.z) * R_[1]) || -1;
  P.y = Math.max(y, W.ground(P.x, P.z)) + (c.kind === 'boat' ? .7 : .45); P.vy = 2.9; P.gnd = false; P.chute = false; G.cut = false;
  P.tum = { t: 0, vx: vx * .82 + R_[0] * s * 2.7, vz: vz * .82 + R_[1] * s * 2.7, a: 0, hit: 0, v, up: 0 }; P.yaw = Math.atan2(-P.tum.vx, -P.tum.vz);
  c.free = 9; c.ghost = 9; c.mine = true; if (bike) { c.down = s < 0 ? 1 : -1; c.free = 5; } if (!MVX.ghosts.includes(c)) MVX.ghosts.push(c); Au.play('door', .7) || Snd.noise(400, .15, .3); Snd.noise(700, .45, .22, 'bandpass', 250);
}; }
MVX.tumble = function (dt) {
  const q = P.tum; q.t += dt; P.regen = Math.max(P.regen, .5); P.aim = 0; P.gun = null; const roofY = W.roof(P.x, P.z), gd = roofY > -900 && P.y > roofY - .8 ? roofY : W.ground(P.x, P.z);
  if (gd < -1.2 && P.y < -.75) { P.tum = null; P.M = undefined; P.vx = q.vx * .3; P.vz = q.vz * .3; return; } // into the water: swim
  P.vy -= 14 * dt; P.x += q.vx * dt; P.z += q.vz * dt; P.y += P.vy * dt; const x0 = P.x, z0 = P.z; W.push(P, .34, P.y); if (Math.hypot(P.x - x0, P.z - z0) > .02) { q.vx *= .25; q.vz *= .25; q.wall = 1; }
  W.trunks(P.x, P.z, (t, dx, dz) => { if (t[3] === 'umb') return; const d = Math.hypot(dx, dz); if (d < .5 && d > .01) { P.x += dx / d * (.5 - d); P.z += dz / d * (.5 - d); q.vx *= .3; q.vz *= .3; } });
  for (const c of G.vehicles) if (Math.abs(c.x - P.x) < 6 && Math.abs(c.z - P.z) < 6 && Math.abs(c.y - P.y) < 1.4) { const f = FWD(c.yaw), r = RIGHT(c.yaw), K = Cars.k[c.kind], X = (P.x - c.x) * r[0] + (P.z - c.z) * r[1], Y = (P.x - c.x) * f[0] + (P.z - c.z) * f[1], w = K.W + .3, l = K.L + .3; if (Math.abs(X) < w && Math.abs(Y) < l) { if (w - Math.abs(X) < l - Math.abs(Y)) { const d = (w - Math.abs(X)) * Math.sign(X || 1); P.x += r[0] * d; P.z += r[1] * d; } else { const d = (l - Math.abs(Y)) * Math.sign(Y || 1); P.x += f[0] * d; P.z += f[1] * d; } if (!c.ghost) { q.vx = q.vx * .4 + c.vx * .3; q.vz = q.vz * .4 + c.vz * .3; } } }
  P.x = clamp(P.x, W.x0 + 6, W.x1 - 6); P.z = clamp(P.z, W.z0 + 6, W.z1 - 6);
  const v = Math.hypot(q.vx, q.vz); if (P.y <= gd) {
    P.y = gd; if (!q.hit) { q.hit = 1; const n = clamp((q.v - 7) * 1.9, 0, 55); if (n > 1) { const h = P.hp; hurt(Math.min(n, Math.max(0, h - 5))); } else Snd.noise(300, .15, .3); G.shake = clamp(q.v / 40, .15, .7); P.vy = clamp(q.v * .09, 0, 2.4); } else P.vy = 0;
    const m = Math.max(0, v - (6.5 + v * .28) * dt) / Math.max(v, .01); q.vx *= m; q.vz *= m; if (v > 3 && Math.random() < dt * 34) { const g = MAP.snow ? .86 : .52; FX.add(P.x, P.y + .15, P.z, q.vx * .3 + (Math.random() - .5), .7, q.vz * .3 + (Math.random() - .5), .4, .8, 1.4, g, MAP.snow ? .88 : g * .92, MAP.snow ? .92 : g * .8, .4, -.2); } if (Math.random() < dt * v * .5) Snd.noise(260, .07, .16);
    if (v < 1.3 && q.t > .55 && !q.up) q.up = .001;
  }
  P.sp = 0; if (v > .5) P.yaw += angDiff(Math.atan2(-q.vx, -q.vz), P.yaw) * Math.min(1, dt * 9);
  if (q.up) { // back on the feet
    q.up += dt * 2.1; const k = Math.min(1, q.up); P.M = undefined; P.pose = k < .8 ? 'crouch' : ''; if (k >= 1) { P.tum = null; P.gnd = true; P.vx = P.vz = P.vy = 0; P.pose = ''; } return;
  }
  const turn = Math.PI * 2, rate = Math.max(2.6, v / .52); q.a += rate * dt; if (v < 3.2) { const goal = Math.ceil(q.a / turn - .12) * turn; if (goal - q.a < rate * dt * 1.5) { q.a = goal; if (q.hit && q.t > .55) q.up = .001; } } // finish the last roll the right way up
  P.pose = q.t < .12 ? 'air' : 'duck'; const M = MVX.M ||= new T.Matrix4(), A = MVX.A ||= new T.Matrix4(); M.makeRotationY(P.yaw).setPosition(P.x, P.y + .5, P.z); A.makeRotationX(-q.a); M.multiply(A); A.makeTranslation(0, -.55, .1); M.multiply(A); P.M = M;
};
{ const s0 = stepPlayer; stepPlayer = function (dt) { if (P.tum && (P.dead || G.car || G.in || G.tram)) { P.tum = null; P.M = undefined; } if (!P.tum) return s0(dt); P.cd -= dt; P.hurt = Math.max(0, P.hurt - dt * 2); MVX.tumble(dt); }; }
{ const f0 = findAct; findAct = function () { if (P.tum) return null; const a = f0(); if (a && a.t === 'Get out' && MVX.can(G.car)) return { t: 'Jump out', f: a.f }; return a; }; }
{ const t0 = travel; travel = function (s) { P.tum = null; P.M = undefined; t0(s); }; }
// ---------- cars lose speed faster ----------
{ const s0 = stepCar; stepCar = function (c, th, st, hb, dt) {
  const gh = c.ghost > 0 && c !== G.car; if (gh) { c.ghost -= dt; hb = false; th = 0; } s0(c, th, st, hb, dt); if (c !== G.car && !gh || c.kind === 'boat' || c.kind === 'heli' || c.y > W.ground(c.x, c.z) + .16) return;
  const F = FWD(c.yaw), v = c.vx * F[0] + c.vz * F[1], av = Math.abs(v); if (av < .02) return; const K = CARK[c.kind] || CARK.sedan, big = (K.m || 1400) > 5000 ? .7 : 1, sl = c.slide > 2.4;
  let d = 0; if (gh) d = 1.1; else if (th < -.05 && v > .3) d = 5.5 * -th; else if (hb) d = sl ? 0 : 2; else if (Math.abs(th) < .08 && !sl) d = 2.9 + av * .06; if (K.bike && !gh) d *= .55; const n = Math.min(av, d * big * dt) * Math.sign(v); c.vx -= F[0] * n; c.vz -= F[1] * n;
}; }
{ const t0 = DRV.tick; DRV.tick = function (dt) {
  t0.call(this, dt); if (MVX.ghosts.length) MVX.ghosts = MVX.ghosts.filter(c => { if (c === G.car || c.gone || !(c.ghost > 0) || MVX.sp(c) < .4) { c.ghost = 0; return false; } const o = G.car, k = this.ct; G.car = c; this.ct = G.t - dt; try { this.runOver(); } finally { G.car = o; this.ct = k; } return true; }); // an empty car still makes people hop aside
  if (!MVX.on) { MVX.on = 1; if (MVX.TR) for (const p of MAP.pads) if (p[2] > 1) { const h = G.vehicles.find(v => v.kind === 'heli' && Math.hypot(v.x - p[0], v.z - p[1]) < 2); if (h) h.yaw = p[3]; let b = null, bd = 9; for (const e of W.edges) { const l = e.len || 1, dx = (e.bx - e.ax) / l, dz = (e.bz - e.az) / l, s = clamp((p[0] - e.ax) * dx + (p[1] - e.az) * dz, 0, l), d = Math.hypot(e.ax + dx * s - p[0], e.az + dz * s - p[1]); if (d < bd) { bd = d; b = e; } } if (b) b.blk = 1; } }
  if (touch) MVX.pad(dt);
}; }
// ---------- steering wheel and pedals ----------
MVX.use = (() => { try { return localStorage.getItem('gta-wheel') !== '0'; } catch (e) { return true; } })();
MVX.drives = () => !!(MVX.use && G.car && G.car.kind !== 'heli' && G.car.kind !== 'boat');
if (touch) {
  const s = document.createElement('style'); s.textContent = `
#wheel,#pads,#t-out,#t-nos{display:none}
.incar #pad #t-out{display:block;bottom:100px;right:max(20px,env(safe-area-inset-right));font-size:13px;line-height:1.05;padding:0 4px;border-color:#ffd45e}
@media(orientation:landscape) and (max-height:500px){.incar #pad #t-out{width:var(--b);height:var(--b);right:var(--sr);bottom:calc(28px + var(--b)*2 + env(safe-area-inset-bottom)/2);font-size:12px}}
.whl{--ph:clamp(96px,33vh,132px);--rr:max(14px,env(safe-area-inset-right));--bb:calc(10px + env(safe-area-inset-bottom)/2);--k:clamp(42px,14vh,52px)}
.whl #wheel{display:block;position:absolute;pointer-events:auto;touch-action:none;left:max(14px,env(safe-area-inset-left));bottom:var(--bb);width:clamp(124px,43vh,178px);aspect-ratio:1;border-radius:50%;opacity:.86;filter:drop-shadow(0 3px 8px rgba(0,15,22,.45))}
#wheel svg{width:100%;height:100%;display:block;pointer-events:none;will-change:transform}
.whl #pads{display:flex;gap:10px;align-items:flex-end;position:absolute;right:var(--rr);bottom:var(--bb)}
#pad #pads button{position:static;border-radius:12px;border:2px solid rgba(255,255,255,.8);height:var(--ph);width:62px;display:flex;align-items:flex-end;justify-content:center;padding:0 2px 8px;font-size:15px;text-shadow:0 1px 3px #000;background:repeating-linear-gradient(rgba(255,255,255,.2) 0 4px,transparent 4px 13px) 50% 12px/62% calc(100% - 46px) no-repeat,rgba(20,34,40,.66)}
#pad #pads #t-brk{width:78px;height:calc(var(--ph)*.78)}
#pad #pads button.dn{background-color:rgba(224,83,61,.85);transform:perspective(220px) rotateX(16deg)}#pad #pads #t-gas.dn{background-color:rgba(46,140,84,.88)}
.whl #joy,.whl #pad #t-dive{display:none}
.whl #pad #t-out,.whl #pad #t-gun,.whl #pad #t-eat,.whl #pad #t-jump,.whl #pad #t-nos{display:block;width:var(--k);height:var(--k);font-size:12px;bottom:calc(var(--bb) + var(--ph) + 10px)}
.whl #pad #t-out{right:var(--rr);width:calc(var(--k) + 16px);border-radius:24px}.whl #pad #t-eat{right:calc(var(--rr) + var(--k) + 24px)}.whl #pad #t-gun{right:calc(var(--rr) + var(--k)*2 + 32px)}
.whl #pad #t-jump{right:calc(var(--rr) + 160px);bottom:var(--bb);width:58px;height:58px;font-size:14px}
.whl #pad #t-nos{right:calc(var(--rr) + 160px);bottom:calc(var(--bb) + 66px);width:58px;background:rgba(20,110,190,.75)}.whl:not(.nos) #pad #t-nos{display:none}
.whl.outb #act{display:none!important}.incar.outb #act{display:none!important}
@media(orientation:portrait){.whl #wheel{width:min(42vw,170px)}.whl #pad #t-jump{right:var(--rr);bottom:calc(var(--bb) + var(--ph) + var(--k) + 22px)}.whl #pad #t-nos{right:calc(var(--rr) + 68px);bottom:calc(var(--bb) + var(--ph) + var(--k) + 22px)}.touch.whl #gauge{left:max(14px,env(safe-area-inset-left));transform:none;bottom:calc(min(42vw,170px) + 26px + env(safe-area-inset-bottom));width:min(42vw,170px)}.touch.whl #gauge #tach{margin:0 auto}}
.fsx{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:rgba(5,20,28,.72);padding:16px}.fsx>div{background:#fff;color:#13292f;border-radius:14px;max-width:430px;max-height:94vh;overflow:auto;padding:18px 22px}.fsx h2{margin:0 0 8px;font-size:24px;line-height:1.15}.fsx ol{margin:0 0 14px;padding-left:22px;font-size:17px;line-height:1.4}.fsx li{margin:5px 0}.fsx svg{width:18px;height:18px;vertical-align:-3px}
#title .plr{display:flex;gap:12px;align-items:stretch;flex:none}#title #fsb{background:rgba(255,255,255,.16);border:1.5px solid rgba(255,255,255,.8);font-size:17px}`; document.head.append(s);
  const mk = (id, h) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.innerHTML = h || ''; return b; }, pad = $('pad'), out = mk('t-out'), nos = mk('t-nos', 'Nitro'), gas = mk('t-gas'), brk = mk('t-brk'), box = document.createElement('div'), w = document.createElement('div'); box.id = 'pads'; box.append(brk, gas); w.id = 'wheel';
  w.innerHTML = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="42.5" fill="none" stroke="#10181c" stroke-width="12"/><circle r="42.5" fill="none" stroke="#2c383e" stroke-width="8"/><circle r="45.6" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="1"/><path d="M-38 -5 L-12 -9 A15 15 0 0 1 12 -9 L38 -5 L38 6 L13 9 L7 14 L6 38 L-6 38 L-7 14 L-13 9 L-38 6Z" fill="#1b262b" stroke="rgba(255,255,255,.22)" stroke-width="1"/><circle r="10.5" fill="#2c383e" stroke="rgba(255,255,255,.35)" stroke-width="1"/><rect x="-3.4" y="-49" width="6.8" height="13" rx="1.5" fill="#ffd45e"/></svg>'; w.setAttribute('role', 'slider'); w.setAttribute('aria-label', 'Steering wheel'); pad.append(w, box, out, nos); MVX.svg = w.firstChild; MVX.el = { out, gas, brk, nos };
  const press = (b, on, off) => { b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); b.classList.add('dn'); on(); }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(k, () => { b.classList.remove('dn'); off(); }); };
  press(gas, () => { MVX.gasP = 1; }, () => { MVX.gasP = 0; }); press(brk, () => { MVX.brkP = 1; }, () => { MVX.brkP = 0; }); press(nos, () => { G.keys.ShiftLeft = true; }, () => { G.keys.ShiftLeft = false; });
  out.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); act(); });
  let id = null, last = 0; const at = e => { const r = w.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; return Math.hypot(x, y) < r.width * .1 ? null : Math.atan2(y, x); };
  w.addEventListener('pointerdown', e => { e.preventDefault(); if (id !== null) return; id = e.pointerId; w.setPointerCapture?.(id); last = at(e); MVX.held = 1; }); w.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const a = at(e); if (a === null) return; if (last !== null) MVX.ang = clamp(MVX.ang + angDiff(a, last) * 180 / Math.PI, -120, 120); last = a; }); for (const k of ['pointerup', 'pointercancel', 'lostpointercapture']) w.addEventListener(k, e => { if (e.pointerId === id) { id = null; MVX.held = 0; } });
}
MVX.pad = function (dt) {
  const on = MVX.drives() && !QS.T, B = document.body.classList, e = this.el; if (on !== this.was) { this.was = on; B.toggle('whl', on); if (!on) { this.ang = this.gas = this.brk = this.gasP = this.brkP = this.held = 0; e.gas.classList.remove('dn'); e.brk.classList.remove('dn'); if (!G.car) G.keys.ShiftLeft = false; } }
  if (on) { if (!this.held) this.ang -= clamp(this.ang, -560 * dt, 560 * dt); this.gas += clamp(this.gasP - this.gas, -8 * dt, 5 * dt); this.brk += clamp(this.brkP - this.brk, -10 * dt, 7 * dt); const a = Math.round(this.ang * 2) / 2; if (a !== this.a_) { this.a_ = a; this.svg.style.transform = `rotate(${a}deg)`; } B.toggle('nos', !!CARK[G.car.kind]?.nos); const g = this.L('Gas', 'Gaz', 'Gaz'); if (e.gas._t !== g) { e.gas._t = g; e.gas.textContent = g; e.brk.textContent = this.L('Brake', 'Hamulec', 'Fren'); } }
  if (G.car) { const a = findAct(), o = !!a && (a.t === 'Get out' || a.t === 'Jump out' || a.t === 'Jump with a parachute'); B.toggle('outb', o || !a); const t = !a ? '' : a.t === 'Get out' ? this.L('Get out', 'Wysiądź', 'İn') : o ? this.L('Jump out', 'Wyskocz', 'Atla') : LG.en ? a.t : LG.t(a.t); if (e.out._t !== t) { e.out._t = t; e.out.textContent = t; e.out.style.visibility = o ? '' : 'hidden'; } }
};
{ const i0 = input; input = function () { if (!touch || !MVX.drives() || QS.T) return i0(); const j = G.joy; G.joy = { x: 0, y: 0 }; const r = i0(); G.joy = j; const a = MVX.ang / 105, s = Math.sign(a) * Math.pow(Math.min(1, Math.abs(a)), 1.25), x = clamp(r.x + s, -1, 1), y = clamp(r.y + (MVX.brk > .05 ? -MVX.brk : MVX.gas), -1, 1); r.x = x; r.y = y; r.l = Math.max(Math.abs(x), Math.abs(y)); return r; }; }
// ---------- full screen ----------
MVX.alone = navigator.standalone === true || matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches; MVX.root = document.documentElement; MVX.req = MVX.root.requestFullscreen || MVX.root.webkitRequestFullscreen;
MVX.isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
// want: the player's choice, kept for the next visit. Phones that can do it start in full screen, laptops only when asked
MVX.want = (() => { let v = null; try { v = localStorage.getItem('gta-full'); } catch (e) { } return v === null ? touch : v === '1'; })(); MVX.keep = v => { MVX.want = v; try { localStorage.setItem('gta-full', v ? '1' : '0'); } catch (e) { } };
MVX.full = function () { if (!this.req) return this.steps(); if (this.isFs()) return; try { const p = this.req.call(this.root, { navigationUI: 'hide' }), t = () => { if (touch) try { screen.orientation?.lock?.('landscape')?.catch?.(() => { }); } catch (e) { } else try { navigator.keyboard?.lock?.(['Escape'])?.catch?.(() => { }); } catch (e) { } }; p?.then ? p.then(t).catch(() => { }) : t(); } catch (e) { } };
MVX.unfull = function () { try { navigator.keyboard?.unlock?.(); } catch (e) { } try { const f = document.exitFullscreen || document.webkitExitFullscreen, p = f?.call(document); p?.catch?.(() => { }); } catch (e) { } };
MVX.flip = function () { if (!this.req) return this.steps(); const on = !this.isFs(); this.keep(on); on ? this.full() : this.unfull(); for (const t of [300, 1200]) setTimeout(() => this.lab?.(), t); };
if (MVX.req && !MVX.alone) { // F switches it; a click into the game brings it back if the browser dropped it on Escape
  addEventListener('keydown', e => { if (e.code !== 'KeyF' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input,select,textarea')) return; e.preventDefault(); MVX.flip(); });
  document.addEventListener('click', e => { if (e.target.closest?.('#fsb,.fsk')) return; if (MVX.want && !MVX.isFs() && G.mode === 'play') MVX.full(); });
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { MVX.lab?.(); dispatchEvent(new Event('resize')); });
}
MVX.steps = function () {
  const L = this.L, app = /LinkedIn|Instagram|FBA[NV]|TikTok|musical_ly|Line\//i.test(navigator.userAgent), d = document.createElement('div'), sh = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 15V3m0 0L8 7m4-4 4 4M7 10H5v11h14V10h-2"/></svg>'; d.className = 'fsx';
  d.innerHTML = `<div role="dialog"><h2>${L('Full screen on iPhone', 'Pełny ekran na iPhonie', 'iPhone’da tam ekran')}</h2><ol>${app ? `<li>${L('Open this page in Safari first', 'Najpierw otwórz tę stronę w Safari', 'Önce bu sayfayı Safari’de aç')}</li>` : ''}<li>${L(`Tap Share ${sh} in Safari (it may be behind the ••• button)`, `Dotknij Udostępnij ${sh} w Safari (czasem pod przyciskiem •••)`, `Safari’de Paylaş ${sh} düğmesine dokun (bazen ••• altında)`)}</li><li>${L('Choose “Add to Home Screen”', 'Wybierz „Do ekranu początkowego”', '“Ana Ekrana Ekle”yi seç')}</li><li>${L('Open the game from the new icon', 'Otwórz grę z nowej ikony', 'Oyunu yeni simgeden aç')}</li></ol><button type="button" class="btn">OK</button></div>`; d.onclick = e => { if (e.target === d || e.target.closest('button')) d.remove(); }; document.body.append(d);
};
if (!MVX.alone && !(touch && MVX.req)) { // the button beside Play: laptops, and iPhones, where it shows the way over the home screen
  if (!touch) { const c = document.createElement('style'); c.textContent = '#title .plr{display:flex;gap:12px;align-items:stretch;flex:none}#title .plr .btn{margin:0}#title #fsb{background:rgba(255,255,255,.16);border:1.5px solid rgba(255,255,255,.8);color:#fff;font-size:18px;padding:0 22px}#title #fsb:hover{background:rgba(255,255,255,.28)}@media(min-height:481px) and (max-height:690px){body #title h1{font-size:64px}body #title p{max-width:900px;font-size:17px;margin:4px 0 12px}body #ctl{gap:6px 12px;font-size:15px;margin-bottom:14px}body #title #sog{margin-bottom:12px}body #play{min-height:50px}}'; document.head.append(c); }
  const b = document.createElement('button'), row = document.createElement('div'); b.type = 'button'; b.id = 'fsb'; b.className = 'btn'; b.onclick = () => MVX.flip(); row.className = 'plr'; $('play').before(row); row.append($('play'), b); MVX.fsb = b;
  const w = MVX.lab = () => { b.textContent = MVX.isFs() ? MVX.L('Leave full screen', 'Zamknij pełny ekran', 'Tam ekrandan çık') : MVX.L('Full screen', 'Pełny ekran', 'Tam ekran'); if (!touch) b.title = 'F'; }; w(); const d0 = LG.dom; LG.dom = function () { d0.call(this); w(); };
}
{ const m0 = openMenu; openMenu = function () {
  m0(); if (G.mode !== 'panel') return; const h = document.createElement('div'); if (touch) { const r = document.createElement('label'), i = document.createElement('input'), b = document.createElement('b'); r.className = 'row'; b.textContent = MVX.L('Steering wheel and pedals', 'Kierownica i pedały', 'Direksiyon ve pedallar'); i.type = 'checkbox'; i.checked = MVX.use; i.onchange = () => { MVX.use = i.checked; try { localStorage.setItem('gta-wheel', MVX.use ? '1' : '0'); } catch (e) { } }; r.append(b, i); h.append(r); }
  if (!MVX.alone) { const q = document.createElement('div'), t = document.createElement('b'), k = document.createElement('button'), l0 = MVX.lab0 ||= MVX.lab, w = () => { k.textContent = MVX.isFs() ? MVX.L('Turn off', 'Wyłącz', 'Kapat') : MVX.L('Turn on', 'Włącz', 'Aç'); }; q.className = 'row'; t.textContent = MVX.L('Full screen', 'Pełny ekran', 'Tam ekran') + (touch ? '' : ' (F)'); k.className = 'btn fsk'; k.type = 'button'; w(); MVX.lab = () => { l0?.(); w(); }; k.onclick = () => MVX.flip(); q.append(t, k); h.append(q); } $('pbody').prepend(h);
}; }
// ---------- texts ----------
Object.assign(LG.T, MVX.TR ? { 'Full screen': 'Tam ekran', 'Jump out': 'Atla', 'Jump out of a moving car, or get out': 'Giderken arabadan atla ya da in', 'Wheel and pedals': 'Direksiyon', 'Steer, gas and brake. Hold the brake to reverse': 'Döndür, gaz, fren. Freni basılı tut: geri', 'Jump, swim up, fly up': 'Zıpla, yüksel' } : { 'Full screen': 'Pełny ekran', 'Jump out': 'Wyskocz', 'Jump out of a moving car, or get out': 'Wyskocz z jadącego auta albo wysiądź', 'Wheel and pedals': 'Kierownica', 'Steer, gas and brake. Hold the brake to reverse': 'Skręt, gaz, hamulec. Przytrzymaj hamulec: wsteczny', 'Jump, swim up, fly up': 'Skok, w górę' });
if (touch) { for (const k of KEYS) { if (k[0] === 'Jump') k[1] = 'Jump, swim up, fly up'; if (k[0] === 'Edit') { k[0] = 'Wheel and pedals'; k[1] = 'Steer, gas and brake. Hold the brake to reverse'; } } } else { const i = KEYS.findIndex(k => k[0] === 'E'); if (i >= 0) KEYS.splice(i + 1, 0, ['E', 'Jump out of a moving car, or get out']); if (MVX.req && !MVX.alone) KEYS.splice(Math.min(KEYS.length, 13), 0, ['F', 'Full screen']); }
$('ctl').replaceChildren(...KEYS.slice(0, touch ? 7 : 15).flatMap(([k, d]) => [el('kbd', '', k), el('span', '', d)])); LG.dom();
