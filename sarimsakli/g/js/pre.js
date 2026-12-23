// Sarımsaklı: small stand-ins for the parts of the game that only the Polish towns need, plus the markets and rental e-scooters.
'use strict';
const PL = { grp: [], dw: [], trees: [], tick() { } }, RY = { H: [], skip: () => false, near: () => false }, TM = { AV: [], stops: [], out: 0 };
const XM = { huts: [], spots: [], sp: [1e6, 1e6], tree: [0, 0], oldAv: 1, act() { }, pose(p) { p.sp = 0; } };
const ZB = { L: [], S: [], ms: [], add() { }, mark(p) { if (p.k === 'supermarket' && p.d) ZB.L.push(p); return false; }, build() { } };
const XDS = [], XDC = []; const zebra0 = W.buildZebra;
