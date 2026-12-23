// The friendly version: no weapons, no bandits, and nobody gets hurt. People step out of the way and cars brake for them.
'use strict';
document.body.classList.add('calm'); { const s = document.createElement('style'); s.textContent = '.calm #t-fire,.calm #t-aim,.calm #cross,.calm #hit{display:none!important}.calm:not(.incar) #t-gun{display:none!important}'; document.head.append(s); }
shoot = reload = selW = spawnCamp = hitEnemy = boom = function () { };
for (const k in GUNGEO) delete GUNGEO[k];
DRV.rocket = DRV.hurtPed = DRV.blast = DRV.blow = Au.scared = function () { };
DRV.hit = function (c, n) { c.hp = Math.max(1, c.hp - n * .5); };
{ const K = ['Fire', 'Left click', 'Right click', '1 to 7', 'R']; for (let i = KEYS.length; i--;) if (K.includes(KEYS[i][0])) KEYS.splice(i, 1); }
{ const p0 = people; people = function (dt) { G.noise = 0; for (const p of G.peds) { p.scare = 0; p.quick = .8; } p0(dt); }; }
DRV.runOver = function () {
  const c = G.car, sp = c ? Math.hypot(c.vx, c.vz) : 0; if (!c || c.kind === 'heli' || c.kind === 'boat') return; const K = Cars.k[c.kind], F = FWD(c.yaw), R_ = RIGHT(c.yaw), dt = Math.min(.05, Math.max(0, G.t - (this.ct ?? G.t))); this.ct = G.t; const dir = c.vx * F[0] + c.vz * F[1] < -.3 ? -1 : 1, W_ = K.W + .5, L_ = K.L + .4; let near = 1e9;
  for (const p of G.peds) {
    const dx = p.x - c.x, dz = p.z - c.z; if (Math.abs(dx) > 48 || Math.abs(dz) > 48 || Math.abs(p.y - c.y) > 2) continue; const f = (dx * F[0] + dz * F[1]) * dir, s = dx * R_[0] + dz * R_[1], sd = Math.sign(s) || 1, gap = f - L_; if (f < -L_ || Math.abs(s) > W_ + .35) continue;
    if (sp > 1 && gap < 3 + sp * 1.1) { const m = 5.5 * dt; p.x += R_[0] * sd * m; p.z += R_[1] * sd * m; if (Math.abs(s) < W_) near = Math.min(near, Math.max(0, gap)); } // hop aside
    if (gap < 0 && Math.abs(s) < W_) { const q = (W_ - Math.abs(s)) * sd; p.x += R_[0] * q; p.z += R_[1] * q; W.push(p, .3, p.y); }
  }
  if (sp > 1 && near < .8 + sp * sp / 26) { const k = Math.max(0, 1 - 15 * dt / sp); c.vx *= k; c.vz *= k; } // the car brakes by itself
};
{ const t0 = DRV.tick; DRV.tick = function (dt) { t0.call(this, dt); document.body.classList.toggle('incar', !!G.car); const B = G.bal; if (B && !G.in && Math.abs(P.z - B.z) < 1.3 && Math.abs(P.x - B.x) < 5) for (const b of B.L) if (b.on && Math.abs(b.x - P.x) < .55 && b.y < P.y + 2.5) popBalloon(b); }; } // the balloon wall is popped by hand
