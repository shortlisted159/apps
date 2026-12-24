/* The small person who shows each move. She has real joints in three directions, so she can be turned.
   poses.js says where her hips, hands and feet are at each step; this file bends the knees and elbows to fit, moves her between the steps and draws her.
   Everything is in centimetres. x is the way she faces, y is up, z is her right-hand side. The floor is y = 0. */
(function (root) {
'use strict';
const { P, HL, AX } = typeof module !== 'undefined' && module.exports ? require('./poses.js') : root.Poses;
const THIGH = 42, SHIN = 42, SPINE = 48, UPPER = 28, FORE = 26, HIP = 9, SHO = 17, R = Math.PI / 180;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => a + (b - a) * t, mixv = (a, b, t) => a.map((v, i) => mix(v, b[i], t)), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function slerp(a, b, t) { const d = clamp(dot(a, b), -1, 1), w = Math.acos(d); return w < .02 ? unit(mixv(a, b, t)) : unit(add(mul(a, Math.sin((1 - t) * w) / Math.sin(w)), b, Math.sin(t * w) / Math.sin(w))); }
/* two bones from a towards b, the middle joint pushed towards pole */
function reach(a, b, l1, l2, pole) {
  let v = sub(b, a), d = len(v) || .01; const n = mul(v, 1 / d); d = clamp(d, Math.abs(l1 - l2) + 3, l1 + l2 - .15);
  let p = sub(pole, mul(n, dot(pole, n))); if (len(p) < .05) p = sub([.3, .2, .9], mul(n, dot([.3, .2, .9], n))); p = unit(p);
  const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q)); return [add(add(a, n, q), p, h), add(a, n, d)];
}
const turnY = (v, y) => y ? [v[0] * Math.cos(y * R) + v[2] * Math.sin(y * R), v[1], -v[0] * Math.sin(y * R) + v[2] * Math.cos(y * R)] : v;
const NUM = { t: 0, ro: 0, tw: 0, sb: 0, y: 0, hd: 0, hr: 0, arc: 0, tp: 0, wr: 0 };
/* hips, spine, shoulders and head from the plain numbers */
function trunk(k) {
  const S = Math.sin(k.t * R), C = Math.cos(k.t * R); let u = [S, C, 0], f = [C, -S, 0], s = [0, 0, 1];
  const roll = (f, s, a) => [add(mul(f, Math.cos(a * R)), s, Math.sin(a * R)), add(mul(s, Math.cos(a * R)), f, -Math.sin(a * R))];
  if (k.ro) [f, s] = roll(f, s, k.ro);
  const pu = u; let ps = s, pf = f; if (k.sb) { const a = k.sb * R; [u, s] = [add(mul(u, Math.cos(a)), s, Math.sin(a)), add(mul(s, Math.cos(a)), u, -Math.sin(a))]; }
  let sf = f, ss = s; if (k.tw) [sf, ss] = roll(f, s, k.tw); [u, ps, pf, sf, ss] = [u, ps, pf, sf, ss].map(v => turnY(v, k.y));
  const hip = k.h, top = add(hip, u, SPINE), hu = unit(add(add(mul(u, Math.cos(k.hd * R)), sf, Math.sin(k.hd * R)), ss, Math.sin(k.hr * R))), face = unit(sub(add(mul(sf, Math.cos(k.hd * R)), u, -Math.sin(k.hd * R)), mul(hu, 0)));
  const back = mul(sf, -k.arc); return { hip, top, u, pf, ps, sf, ss, hR: add(hip, ps, HIP), hL: add(hip, ps, -HIP), sR: add(add(top, ss, SHO), u, -3), sL: add(add(top, ss, -SHO), u, -3), chest: add(add(hip, u, 33), back, .8), waist: add(add(hip, u, 15), back), neck: add(top, hu, 6), head: add(top, hu, 21), hu, face };
}
const side = { R: 1, L: -1 };
function full(k) { return { ...NUM, ...k, h: k.h.length === 3 ? k.h : [...k.h, 0] }; }
function want(k, c, w) { // where one hand should be: G is a fixed spot, B follows the chest, H is measured from the shoulder
  const o = side[w], sh = c['s' + w]; if (k['G' + w] || k.G && !k['H' + w] && !k['B' + w]) { const g = k['G' + w] ?? k.G; return [k['G' + w] ? g : [g[0], g[1], g[2] * o], 1]; }
  if (k['B' + w] || k.B && !k['H' + w]) { const b = k['B' + w] ?? k.B; return [add(add(add(sh, c.sf, b[0]), c.u, b[1]), c.ss, b[2] * o), 0]; }
  const h = k['H' + w] ?? k.H; return [add(sh, [h[0], h[1], h[2] * o]), 0];
}
function foot(k, c, w) { const o = side[w], q = c['h' + w]; if (k['f' + w] || k.f && !k['F' + w]) { const f = k['f' + w] ?? k.f; return [add(q, [f[0], f[1], (f[2] ?? 0) * o]), 0]; } const F = k['F' + w] ?? k.F; return [k['F' + w] ? F : [F[0], F[1], F[2] * o], 1]; }
const pole = (k, n, w, d, y) => { const v = k[n + w] ?? k[n] ?? d; return turnY([v[0], v[1], v[2] * side[w]], y); };
const knee0 = k => k.t < -30 ? [0, 1, .12] : [1, 0, .12], elbow0 = [-1, -.6, .25];
function solve(k) { k = full(k); const c = trunk(k), J = { c, k };
  for (const w of 'RL') { const [f, ff] = foot(k, c, w), [h, hf] = want(k, c, w), kp = pole(k, 'k', w, knee0(k), k.y), ep = pole(k, 'e', w, elbow0, k.y); const [kn, an] = reach(c['h' + w], f, THIGH, SHIN, kp), [el, wr] = reach(c['s' + w], h, UPPER, FORE, ep); J[w] = { kn, an, el, wr, kp, ep, ff, hf, f, h }; }
  return finish(J); }
/* which way the feet and hands point */
function finish(J) { const { k, c } = J; for (const w of 'RL') { const q = J[w], shin = unit(sub(q.an, q.kn)); let d;
    let flat = [q.kp[0], 0, q.kp[2]]; if (len(flat) < .3) flat = [c.pf[0], 0, c.pf[2]]; if (len(flat) < .3) flat = [1, 0, 0]; flat = unit(flat); const up = q.kn[1] - q.an[1];
    if (q.an[1] < 27 && up > 14 && !k.air) { const dn = clamp((q.an[1] - 7) / 20, 0, .85); d = unit([flat[0] * Math.sqrt(1 - dn * dn), -dn, flat[2] * Math.sqrt(1 - dn * dn)]); }
    else { d = sub(q.kp, mul(shin, dot(q.kp, shin))); d = len(d) < .08 ? flat : unit(d); }
    const tp = k['tp' + w] ?? k.tp; if (tp) d = unit(add(mul(d, Math.cos(tp * R)), shin, Math.sin(tp * R)));
    q.toe = add(q.an, d, 14); q.heel = add(q.an, d, -4); q.fd = d; q.shin = shin; const fore = unit(sub(q.wr, q.el)), wr = k['wr' + w] ?? k.wr; let hd = fore; if (wr) { const n = unit(sub([0, 1, 0], mul(fore, fore[1]))); hd = unit(add(mul(fore, Math.cos(wr * R)), n, Math.sin(wr * R))); } q.hand = add(q.wr, hd, wr ? 11 : 4); q.fore = fore; }
  return J; }
/* the body part-way between two steps. A hand or foot that stays put stays put; everything else swings on its joints */
function between(A, B, t, lift) { if (t <= 0) return A; if (t >= 1) return B; const a = A.k, b = B.k, k = { ...a }; for (const n in NUM) k[n] = mix(a[n], b[n], t); k.h = mixv(a.h, b.h, t); for (const n of ['tpR', 'tpL', 'wrR', 'wrL']) if (a[n] != null || b[n] != null) k[n] = mix(a[n] ?? a[n.slice(0, 2)], b[n] ?? b[n.slice(0, 2)], t); k.air = a.air && b.air;
  const c = trunk(k), J = { c, k }; for (const w of 'RL') { const p = A[w], q = B[w], o = {}; o.kp = unit(mixv(p.kp, q.kp, t)); o.ep = unit(mixv(p.ep, q.ep, t));
    const bones = (s, x, y, l1, l2, r0, r1) => { const m = add(s, slerp(unit(sub(p[x], r0)), unit(sub(q[x], r1)), t), l1); return [m, add(m, slerp(unit(sub(p[y], p[x])), unit(sub(q[y], q[x])), t), l2)]; };
    if (p.ff && q.ff) { const f = mixv(p.f, q.f, t), moved = Math.hypot(p.f[0] - q.f[0], p.f[2] - q.f[2]); if (moved > 6) f[1] += 4 * t * (1 - t) * (lift ?? (p.f[1] < 16 && q.f[1] < 16 ? 7 : 0)); [o.kn, o.an] = reach(c['h' + w], f, THIGH, SHIN, o.kp); } else [o.kn, o.an] = bones(c['h' + w], 'kn', 'an', THIGH, SHIN, A.c['h' + w], B.c['h' + w]);
    if (p.hf && q.hf) [o.el, o.wr] = reach(c['s' + w], mixv(p.h, q.h, t), UPPER, FORE, o.ep); else [o.el, o.wr] = bones(c['s' + w], 'el', 'wr', UPPER, FORE, A.c['s' + w], B.c['s' + w]); J[w] = o; }
  return finish(J); }
const memo = {}; const steps = n => memo[n] ??= P[n].k.map(solve);
const ease = t => t * t * (3 - 2 * t);
/* t runs 0 to 1 from the first step to the last. In a round (running, a burpee) 1 is back at the start */
function at(n, t) { const p = P[n], K = steps(n), N = p.loop ? K.length : K.length - 1, v = clamp(t, 0, 1) * N, i = Math.min(Math.floor(v), N - 1); return N < 1 ? K[0] : between(K[i], K[(i + 1) % K.length], p.loop && !p.l2 ? v - i : ease(v - i), p.lift); }

/* ---------- drawing ---------- */
const n1 = v => Math.round(v * 10) / 10, PITCH = 11 * R, SP = Math.sin(PITCH), CP = Math.cos(PITCH);
function camera(yaw) { const s = Math.sin(yaw * R), c = Math.cos(yaw * R); return { yaw, v: [s * CP, SP, c * CP], to: p => { const d = p[0] * s + p[2] * c; return [p[0] * c - p[2] * s, -p[1] * CP + d * SP, d * CP + p[1] * SP]; } }; }
/* the outline round two circles */
function pill(a, b, r1, r2) { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); if (d <= Math.abs(r1 - r2) + .3) { const [c, r] = r1 > r2 ? [a, r1] : [b, r2]; return `M${n1(c[0] - r)} ${n1(c[1])}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0Z`; }
  const g = Math.atan2(dy, dx), h = Math.acos(clamp((r1 - r2) / d, -1, 1)), pt = (c, r, x) => `${n1(c[0] + r * Math.cos(x))} ${n1(c[1] + r * Math.sin(x))}`, big = h > Math.PI / 2 ? 1 : 0; return `M${pt(a, r1, g + h)}A${n1(r1)} ${n1(r1)} 0 ${1 - big} 1 ${pt(a, r1, g - h)}L${pt(b, r2, g - h)}A${n1(r2)} ${n1(r2)} 0 ${big} 1 ${pt(b, r2, g + h)}Z`; }
function hull(pts) { pts = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const x = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = L => { const h = []; for (const p of L) { while (h.length > 1 && x(h[h.length - 2], h[h.length - 1], p) <= 1e-6) h.pop(); h.push(p); } h.pop(); return h; }; return [...half(pts), ...half(pts.reverse())]; }
const poly = p => 'M' + p.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L') + 'Z', round = n => Array.from({ length: n }, (_, i) => [Math.cos(i / n * 2 * Math.PI), Math.sin(i / n * 2 * Math.PI)]), ring = round(16), rim = round(28), blob = cs => poly(hull(cs.flatMap(([p, r]) => ring.map(([x, y]) => [p[0] + x * r, p[1] + y * r]))));
const path = (d, c) => `<path class="${c}" d="${d}"/>`;
/* a round plate seen from any side */
function disc(cam, c, axis, r, thick) { const a = Math.abs(axis[1]) > .9 ? [1, 0, 0] : [0, 1, 0], e1 = unit(sub(a, mul(axis, dot(a, axis)))), e2 = [axis[1] * e1[2] - axis[2] * e1[1], axis[2] * e1[0] - axis[0] * e1[2], axis[0] * e1[1] - axis[1] * e1[0]], pts = []; for (const s of [-1, 1]) for (const [x, y] of rim) pts.push(cam.to(add(add(add(c, axis, s * thick / 2), e1, x * r), e2, y * r))); return poly(hull(pts)); }
function box(cam, b) { const [cx, cy, cz] = b.at, [lx, ly, lz] = b.s, a = (b.r ?? 0) * R, ex = [Math.cos(a), Math.sin(a), 0], ey = [-Math.sin(a), Math.cos(a), 0], ez = [0, 0, 1], P8 = (i, j, k) => add(add(add([cx, cy, cz], ex, i * lx / 2), ey, j * ly / 2), ez, k * lz / 2);
  const F = [[ey, 1, 'pt', [[-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]]], [ey, -1, 'ps', [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]]], [ez, 1, 'pf', [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]]], [ez, -1, 'pf', [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1]]], [ex, 1, 'ps', [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]]], [ex, -1, 'ps', [[-1, -1, -1], [-1, 1, -1], [-1, 1, 1], [-1, -1, 1]]]];
  return F.filter(([n, s]) => dot(n, cam.v) * s > .01).map(([, , c, q]) => path(poly(q.map(v => cam.to(P8(...v)))), c)).join(''); }
/* where a move should be felt */
const JOB = { squat: 'quad glute', hinge: 'ham glute low', lunge: 'quad glute', quad: 'quad', ham: 'ham', glute: 'glute', calf: 'calf', hpush: 'chest tri', chest: 'chest', vpush: 'delt tri', delt: 'delt', hpull: 'back bi', vpull: 'back bi', bi: 'bi', tri: 'tri', grip: 'fore', core: 'abs', rot: 'abs', jump: 'quad calf', feet: 'calf quad', bal: 'calf glute', throw: 'abs delt' };
const felt = m => HL[m.id] ?? JOB[m.job] ?? [...m.m].map(x => ['back', 'bi', 'delt', 'chest', 'quad', 'abs'][x]).filter(Boolean).join(' ');

function person(J, cam, m, ghost) { const { c } = J, out = [], T = cam.to, hot = new Set((m ? felt(m) : '').split(' ')), mid = T(add(c.hip, c.u, 24))[2];
  const put = (d, svg) => out.push([d, svg]), piece = (a, b, r1, r2, cls, more = '', bias = 0) => { const p = T(a), q = T(b), z = (p[2] + q[2]) / 2 + bias, dk = z < mid - 5 ? ' far' : ''; const s = pill(p, q, r1, r2); put(z, path(s, 'halo') + path(s, cls + dk) + more); };
  const patch = (a, b, n, off, r1, r2, lim = -.6) => { const f = dot(n, cam.v); if (f < lim) return ''; const g = add(a, n, off), h = add(b, n, off); return path(pill(T(g), T(h), r1, r2), 'hot'); }, along = (a, b, t) => add(a, sub(b, a), t);
  for (const w of 'RL') { const q = J[w], H = c['h' + w], S = c['s' + w], o = side[w], th = unit(sub(q.kn, H)), up = unit(sub(q.el, S));
    let fr = sub(q.kp, mul(th, dot(q.kp, th))); fr = len(fr) < .1 ? c.pf : unit(fr); let eb = sub(q.ep, mul(up, dot(q.ep, up))); eb = len(eb) < .1 ? mul(c.sf, -1) : unit(eb); const bi = mul(eb, -1);
    piece(H, q.kn, 8.6, 6, 'leg', (hot.has('quad') ? patch(along(H, q.kn, .28), along(H, q.kn, .8), fr, 3, 4.6, 3.6) : '') + (hot.has('ham') ? patch(along(H, q.kn, .3), along(H, q.kn, .8), mul(fr, -1), 3, 4.6, 3.4) : '') + (hot.has('inner') ? patch(along(H, q.kn, .2), along(H, q.kn, .7), mul(c.ps, -o), 3, 4.4, 3.2) : ''));
    let bk = sub(mul(q.kp, -1), mul(q.shin, -dot(q.kp, q.shin))); bk = len(bk) < .1 ? mul(c.pf, -1) : unit(bk);
    piece(q.kn, q.an, 5.8, 4, 'leg', (hot.has('calf') ? patch(along(q.kn, q.an, .2), along(q.kn, q.an, .6), bk, 2.4, 4, 2.6) : '') + (hot.has('shin') ? patch(along(q.kn, q.an, .2), along(q.kn, q.an, .75), mul(bk, -1), 2, 3.2, 2.2) : ''));
    const sole = q.an[1] < 27 && q.fd[1] > -.9 ? [0, -2.4, 0] : mul(q.shin, 2); piece(add(q.heel, sole), add(q.toe, sole), 4.4, 3.4, 'shoe', '', .5);
    piece(S, q.el, 5.6, 4.4, 'arm', path(pill(T(S), T(along(S, q.el, .3)), 6, 5.6), 'vest' + (T(S)[2] < mid - 5 ? ' far' : '')) + (hot.has('delt') ? patch(S, along(S, q.el, .3), unit(add(mul(c.ss, o), up, -.3)), 1.2, 4.6, 3.6) : '') + (hot.has('bi') ? patch(along(S, q.el, .42), along(S, q.el, .85), bi, 1.8, 3.4, 2.8) : '') + (hot.has('tri') ? patch(along(S, q.el, .38), along(S, q.el, .88), eb, 1.8, 3.4, 2.8) : ''), 1);
    piece(q.el, q.hand, 4.3, 3.4, 'arm', path(pill(T(q.hand), T(q.hand), 4, 4), 'arm' + (T(q.hand)[2] < mid - 5 ? ' far' : '')) + (hot.has('fore') ? patch(along(q.el, q.wr, .15), along(q.el, q.wr, .7), unit(add(mul(q.fore, 0), [0, 1, .3])), .6, 3, 2.4) : ''), 1.5); }
  const s1 = T(add(c.sR, c.u, .5)), s2 = T(add(c.sL, c.u, .5)), ch = T(c.chest), wa = T(c.waist), ha = T(add(c.hR, c.u, 2)), hb = T(add(c.hL, c.u, 2)), hi = T(add(c.hip, c.u, 3));
  const up = blob([[s1, 6], [s2, 6], [ch, 12]]), low = blob([[ch, 12], [wa, 11]]), pel = blob([[wa, 10.5], [ha, 9], [hb, 9]]), ff = dot(c.sf, cam.v), fp = dot(c.pf, cam.v); let mark = '';
  const spot = (o, u, s, r) => T(add(add(add(c.hip, c.u, u), c.ss, s), c.sf, o)), oval = (L, r) => path(blob(L.map(p => [p, r])), 'hot');
  if (hot.has('chest') && ff > -.3) mark += oval([spot(8, 40, 9), spot(8, 34, 9)], 4.6) + oval([spot(8, 40, -9), spot(8, 34, -9)], 4.6);
  if (hot.has('abs') && ff > -.3) mark += oval([spot(8, 24, 0), spot(8, 9, 0)], 5.2);
  if (hot.has('back') && ff < .3) mark += oval([spot(-8, 41, 9), spot(-7, 24, 5)], 4.6) + oval([spot(-8, 41, -9), spot(-7, 24, -5)], 4.6); if (hot.has('low') && ff < .3) mark += oval([spot(-8, 19, 0), spot(-8, 10, 0)], 4.6);
  for (const w of 'RL') { const h = c['h' + w], o = side[w]; if (hot.has('glute') && fp < .5) { const g = add(h, c.pf, -5.5), z = T(h)[2]; put(z + (o * dot(c.ps, cam.v) > -.3 ? 20 : 0), path(pill(T(add(g, c.u, -1)), T(add(g, c.u, 4)), 5, 4.8), 'hot')); } if (hot.has('side') && o * dot(c.ps, cam.v) > -.3) { const g = add(h, c.ps, o * 4), k = unit(sub(J[w].kn, h)); put(T(h)[2] + 9, path(pill(T(add(g, c.u, 3)), T(add(g, k, 9)), 5, 4), 'hot')); } }
  put(mid, path(up, 'halo') + path(low, 'halo') + path(pel, 'halo') + path(pel, 'short') + path(low, 'vest') + path(up, 'vest') + mark);
  const hd = T(c.head), nk = T(add(c.top, c.u, -1)), fa = add(c.head, c.face, 3.6), fv = dot(c.face, cam.v); put((hd[2] + nk[2]) / 2 - .5, path(pill(nk, T(add(c.top, c.hu, 11)), 4.6, 4.4), 'arm'));
  const nose = T(add(add(c.head, c.face, 10.6), c.hu, -1.5)), fp2 = T(add(fa, c.hu, -1.2)), bun = T(add(add(c.head, c.face, -9.5), c.hu, 6.5)), bn = path(pill(bun, bun, 4.6, 4.6), 'hair'), hc = pill(hd, hd, 10.8, 10.8), eye = s => { const e = add(add(add(c.head, c.face, 10), c.ss, s * 3.8), c.hu, 1.4); return dot(unit(sub(e, c.head)), cam.v) > .3 ? path(pill(T(e), T(e), 1.15, 1.15), 'hair') : ''; };
  put(hd[2] + 2, (fv > 0 ? bn : '') + path(hc, 'halo') + path(hc, 'hair') + (fv > -.55 ? path(pill(nose, nose, 2, 2), 'skin') + path(pill(fp2, fp2, 8.4, 8.4), 'skin') + eye(1) + eye(-1) : '') + (fv > 0 ? '' : bn));
  return ghost ? `<g class="ghost">${out.map(x => x[1]).join('').replace(/<path class="(halo|hot)"[^>]*>/g, '')}</g>` : out;
}
const AXIS = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
/* weights, cables and bands, tied to the hands */
function gear(J, cam, p, kit, m, u) { const out = [], T = cam.to, put = (pt, s, b = 2) => out.push([T(pt)[2] + b, s]), a = J.R.hand, b = J.L.hand, both = mixv(a, b, .5), kind = p.hold ?? (kit === 'd' ? 'd' : kit === 'k' ? 'k' : kit === 'b' ? 'b' : kit === 'o' && p.ball ? 'ball' : ''), one = p.one;
  const ax = AXIS[AX[m.id] ?? p.ax ?? 'z'], bell = (c, x = ax) => { const e1 = add(c, x, 9), e2 = add(c, x, -9), s = path(pill(T(e2), T(e1), 1.5, 1.5), 'rod'); put(c, s + [e2, e1].sort((g, h) => T(g)[2] - T(h)[2]).map(e => { const d = disc(cam, e, x, 6.2, 6); return path(d, 'halo') + path(d, 'wt'); }).join(''), 6); };
  const kb = c => { const g = add(c, [0, -14, 0]), o = pill(T(g), T(g), 8.5, 8.5), h1 = T(add(c, ax, -4)), h2 = T(add(c, ax, 4)), g1 = T(add(g, ax, -5)), g2 = T(add(g, ax, 5)); put(c, `<path class="hd" d="M${n1(g1[0])} ${n1(g1[1])}L${n1(h1[0])} ${n1(h1[1])}L${n1(h2[0])} ${n1(h2[1])}L${n1(g2[0])} ${n1(g2[1])}"/>` + path(o, 'halo') + path(o, 'wt'), 6); };
  if (kind === 'd') { if (p.two) bell(add(both, [0, -7, 0]), AXIS.y); else { if (one !== 'L') bell(a); if (one !== 'R') bell(b); } } else if (kind === 'k') { if (p.up) { const c = J.R.hand, g = add(c, [-9, -4, 4]), o = pill(T(g), T(g), 8.5, 8.5); put(g, path(o, 'halo') + path(o, 'wt'), 3); } else kb(p.two ? both : one === 'L' ? b : a); }
  else if (kind === 'plate') for (const c of [a, b]) { const g = add(c, [0, -11, 0]), d = disc(cam, g, [0, 0, 1], 13, 4); put(g, path(d, 'halo') + path(d, 'wt'), 6); }
  else if (kind === 'b') { let c = p.bar === 'back' ? add(add(J.c.top, J.c.sf, -8), J.c.u, 0) : p.bar === 'hips' ? add(add(J.c.hip, J.c.pf, 13), J.c.u, 0) : both; const x = unit(p.bar ? J.c.ss : sub(a, b)), hw = p.trap ? 30 : 46, big = p.plate ?? 14, end = s => add(c, x, s * hw), line = path(pill(T(end(-1.2)), T(end(1.2)), 1.5, 1.5), 'rod'); put(c, line, p.bar === 'back' ? -9 : 5); for (const s of [-1, 1]) { const d = disc(cam, end(s), x, big, 5), i = pill(T(end(s * 1.07)), T(end(s * 1.07)), 2.4, 2.4); put(end(s), path(d, 'halo') + path(d, 'wt') + (dot(x, cam.v) * s > 0 ? path(i, 'hub') : '')); } }
  else if (kind === 'racket') { const d = J.R.fore, n = unit([d[1], -d[0], .2]), h = add(J.R.hand, d, 26); put(h, path(pill(T(J.R.hand), T(add(J.R.hand, d, 16)), 1.4, 1.2), 'rod') + path(disc(cam, h, unit(sub(n, mul(d, dot(n, d)))), 11, .6), 'net'), 4); }
  else if (kind === 'wheel') { const d = disc(cam, both, [0, 0, 1], 10, 6); put(both, path(pill(T(a), T(b), 1.8, 1.8), 'rod') + path(d, 'halo') + path(d, 'wt'), 2); }
  else if (kind === 'rope') { const lo = add(J.c.hip, [0, 0, 0]), y = u < .5 ? 1 : 0, bx = T([lo[0] + (u % 1 - .5) * 90, -Math.cos(u * 2 * Math.PI) * -105 + 95, 0]); const A = T(a), B = T(b); out.push([Math.sin(u * 2 * Math.PI) > 0 ? 99 : -99, `<path class="cab" d="M${n1(A[0])} ${n1(A[1])}Q${n1(bx[0])} ${n1(2 * bx[1] - (A[1] + B[1]) / 2)} ${n1(B[0])} ${n1(B[1])}"/>`]); }
  if (kind === 'ball' || p.ball) { const g = Array.isArray(p.ball) ? ball(p, u, J) : p.ball === 'R' ? add(J.R.hand, J.R.fore, 4) : both, r = p.br ?? 11, o = pill(T(g), T(g), r, r); put(g, path(o, 'halo') + path(o, 'ball'), 3); }
  const wire = (from, to, cls) => { const A = T(from), B = T(to); out.push([(A[2] + B[2]) / 2 + (p.wz ?? 0), `<path class="${cls}" d="M${n1(A[0])} ${n1(A[1])}L${n1(B[0])} ${n1(B[1])}"/>`]); }, cls = kit === 'e' ? 'band' : 'cab';
  if (p.rod) { const g = p.rod === 1 ? a : add(both, [16, -8, 0]), f = p.rod === 1 ? [112, 4, 0] : [-96, 4, 0]; const e = path(pill(T(f), T(g), 2.2, 2.2), 'rod'); out.push([p.rod === 1 ? T(g)[2] - 2 : -60, e]); }
  if (p.an && 'cemr'.includes(kit)) { const an = Array.isArray(p.an[0]) ? p.an : [p.an], ends = p.to === 'foot' ? [J.R.an] : p.to === 'knees' ? [J.R.kn, J.L.kn] : an.length > 1 ? [a, b] : p.mid ? [both] : one === 'R' ? [a] : [a, b]; ends.forEach((e, i) => wire(an[i] ?? an[0], e, cls)); if (p.mid) out.push([T(both)[2] + 3, path(pill(T(add(a, unit(sub(a, b)), 7)), T(add(b, unit(sub(b, a)), 7)), 1.6, 1.6), 'rod')]); }
  if (kit === 'e' && p.band === 'hands') wire(a, b, 'band'); if (kit === 'e' && p.band === 'knees') wire(mixv(J.c.hR, J.R.kn, .85), mixv(J.c.hL, J.L.kn, .85), 'band'); if (kit === 'e' && p.foot) { wire([2, 1, 0], a, 'band'); wire([2, 1, 0], b, 'band'); }
  if (p.trap) for (const s of [a, b]) out.push([T(s)[2] + 4, path(pill(T(add(s, [-14, 0, 0])), T(add(s, [14, 0, 0])), 1.4, 1.4), 'rod')]);
  return out; }
function ball(p, u, J) { const B = p.ball, v = clamp(u, 0, 1) * (B.length - 1), i = Math.min(Math.floor(v), B.length - 2), g = q => q === 'R' ? add(J.R.hand, J.R.fore, 4) : q === 'H' ? mixv(J.R.hand, J.L.hand, .5) : q; return mixv(g(B[i]), g(B[i + 1]), v - i); }
/* benches, seats, walls. Some of them ride along with a hip, hand or foot */
const spotOf = (J, w) => ({ hip: J.c.hip, chest: J.c.chest, hands: mixv(J.R.hand, J.L.hand, .5), feet: mixv(J.R.an, J.L.an, .5), hR: J.R.hand, hL: J.L.hand, fR: J.R.an, fL: J.L.an, kR: J.R.kn, kL: J.L.kn })[w];
function props(J, cam, p) { return (p.p ?? []).filter(b => !b.kit).map(b => { const o = b.on ? add(spotOf(J, b.on), b.d || [0, 0, 0]) : b.at, T = cam.to;
    if (b.l) { const q = b.on ? b.l.map(x => add(x, o)) : b.l; return { z: (T(q[0])[2] + T(q[1])[2]) / 2, top: Math.max(q[0][1], q[1][1]), svg: path(pill(T(q[0]), T(q[1]), b.w ?? 1.8, b.w ?? 1.8), b.c ?? 'pl') }; }
    if (b.o) { const d = b.sph ? pill(T(o), T(o), b.o, b.o) : disc(cam, o, AXIS[b.ax ?? 'z'], b.o, b.k ?? 4); return { z: T(o)[2], top: o[1], svg: path(d, b.c ?? 'pt') }; }
    return { z: T(o)[2], top: o[1] + b.s[1] / 2 * Math.cos((b.r ?? 0) * R), svg: box(cam, { ...b, at: o }), front: b.front }; }); }
/* the picture's edges, found once for each drawing and angle */
const fits = {};
function fit(n, yaw) { const key = n + '|' + Math.round(yaw / 3); if (fits[key]) return fits[key]; const p = P[n], cam = camera(yaw); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const see = (q, r) => { const s = cam.to(q); x0 = Math.min(x0, s[0] - r); x1 = Math.max(x1, s[0] + r); y0 = Math.min(y0, s[1] - r); y1 = Math.max(y1, s[1] + r); };
  for (const J of steps(n)) { see(J.c.head, 14); if (!p.crop) see(J.c.hip, 12); for (const w of 'RL') { see(J[w].hand, p.crop === 'head' ? 1 : 9); see(J[w].el, 6); if (p.crop) { if (p.crop === 'hands') see(J[w].kn, 9); continue; } see(J[w].toe, 6); see(J[w].an, 9); see(J[w].kn, 7); } if (p.crop) continue; if (p.hold === 'racket') see(add(J.R.hand, J.R.fore, 27), 12); if (p.hold === 'rope') see([0, 203, 0], 2); if (p.b) for (const w of 'RL') see(add(J[w].hand, [0, 0, side[w] * 28]), p.plate ?? 14); for (const b of p.p ?? []) if (!b.wide) { const o = b.on ? add(spotOf(J, b.on), b.d || [0, 0, 0]) : b.at; if (b.l) b.l.forEach(q => see(b.on ? add(q, o) : q, 2)); else if (b.o) see(o, b.o); else { const h = Math.abs(b.r ?? 0) > 5 ? Math.max(b.s[0], b.s[1]) / 2 * .8 : 0; for (const i of [-.5, .5]) for (const j of [-.5, .5]) for (const k of [-.5, .5]) see(add(o, h ? [i * 1.5 * h, j * 1.5 * h, k * b.s[2]] : [i * b.s[0], j * b.s[1], k * b.s[2]]), 1); } } }
  for (const a of p.an ? Array.isArray(p.an[0]) ? p.an : [p.an] : []) see(a, 1); if (!p.crop) y1 = Math.max(y1, 6); let w = Math.max(x1 - x0 + 12, p.crop ? 80 : 130), h = Math.max(y1 - y0 + 14, p.crop ? 70 : 120); const A = 1.16; if (w / h < A) w = h * A; else h = w / A; const cx = (x0 + x1) / 2, base = y1 + 9; return fits[key] = [cx - w / 2, base - h, w, h].map(n1); }
/* a dotted trail with an arrowhead: the way the hand, foot or hips travel */
function trail(n, cam) { const p = P[n]; if (p.loop || p.tr === 0 || steps(n).length < 2) return ''; const K = steps(n), A = K[0], B = K[K.length - 1], O = { R: J => J.R.hand, L: J => J.L.hand, FR: J => J.R.an, FL: J => J.L.an, H: J => J.c.hip, S: J => J.c.top, KL: J => J.L.kn, KR: J => J.R.kn }; const gone = k => { let s = 0, q = O[k](K[0]); for (const J of K) { const w = O[k](J); s += len(sub(w, q)); q = w; } return s; }, best = p.tr ?? ['R', 'FR', 'FL', 'H', 'L'].map(k => [k, gone(k) * (k === 'H' ? 1.6 : 1)]).sort((a, b) => b[1] - a[1])[0][0]; if (gone(best) < 9) return '';
  const pts = Array.from({ length: 19 }, (_, i) => { const J = at(n, i / 18), q = O[best](J); return cam.to(best === 'H' ? add(q, J.c.pf, -16) : 'RL'.includes(best) ? add(q, J[best].fore, 5) : q); }), e = pts[18]; let i = 17; while (i > 0 && Math.hypot(e[0] - pts[i][0], e[1] - pts[i][1]) < 5) i--; const g = Math.atan2(e[1] - pts[i][1], e[0] - pts[i][0]), hd = a => `${n1(e[0] + Math.cos(g + a) * 10)} ${n1(e[1] + Math.sin(g + a) * 10)}`; if (Math.hypot(e[0] - pts[0][0], e[1] - pts[0][1]) < 4 && !p.tr) return ''; const d = 'M' + pts.map(q => n1(q[0]) + ' ' + n1(q[1])).join('L'), tip = `M${hd(2.5)}L${n1(e[0])} ${n1(e[1])}L${hd(-2.5)}`; return `<g class="way"><path class="wh" d="${d}"/><path class="wh" d="${tip}"/><path class="wd" d="${d}"/><path class="wa" d="${tip}"/></g>`; }

function draw(m, t = 1, o = {}) { const p = P[m.pose] ?? P.airsquat, yaw = o.yaw ?? p.c ?? 35, cam = camera(yaw), n = P[m.pose] ? m.pose : 'airsquat', J = at(n, t), kit = m.kit; let parts = person(J, cam, m); parts.push(...gear(J, cam, p, kit, m, t));
  const boxes = props(J, cam, p).sort((a, b) => a.z - b.z), f0 = cam.to([J.c.hip[0], 0, J.c.hip[2]]), low = J.c.hip[1], sh = `<ellipse class="shade" cx="${n1(f0[0])}" cy="${n1(f0[1])}" rx="${n1(clamp(52 - low * .2, 26, 46))}" ry="${n1(clamp(12 - low * .03, 7, 11))}"/>`, box0 = fit(n, yaw), mat = `<path class="floor" d="M${n1(box0[0] + 6)} ${n1(cam.to([0, 0, 0])[1] + 13)}H${n1(box0[0] + box0[2] - 6)}"/>`;
  parts.sort((a, b) => a[0] - b[0]); const back = boxes.filter(b => !b.front), front = boxes.filter(b => b.front);
  return (p.water ? '' : mat + sh) + (o.ghost ? person(at(n, 0), cam, null, 1) : '') + back.map(b => b.svg).join('') + parts.map(x => x[1]).join('') + front.map(b => b.svg).join('') + (p.water ? `<path class="sea" d="M${box0[0]} ${n1(-p.water)}q12 -7 24 0${'t24 0'.repeat(14)}V${n1(box0[1] + box0[3])}H${box0[0]}Z"/>` : '') + (o.way === false ? '' : trail(n, cam)); }

/* ---------- on the page ---------- */
const yaws = {}, all = () => (root.Moves ?? {}).ALL ?? {};
const thumb = p => p.loop ? p.l2 ? (p.at?.[1] ?? 1) / p.k.length : 0 : 1;
const svg = (m, t = 1, c = '') => { if (!c && typeof IntersectionObserver !== 'undefined') return `<svg class="fig wait" viewBox="0 0 116 100" aria-hidden="true" data-id="${m.id}"></svg>`; const y = c.includes('go') ? yaws[m.id] : undefined, n = P[m.pose] ? m.pose : 'airsquat'; return `<svg class="fig ${c}" viewBox="${fit(n, y ?? P[n].c ?? 35).join(' ')}" aria-hidden="true" data-id="${m.id}">${draw(m, t, { yaw: y, ghost: !c && !P[n].loop && steps(n).length > 1 && P[n].gh !== 0 })}</svg>`; };
const small = s => { const m = all()[s.dataset.id], n = P[m.pose] ? m.pose : 'airsquat', p = P[n]; s.setAttribute('viewBox', fit(n, p.c ?? 35).join(' ')); s.innerHTML = draw(m, thumb(p), { ghost: !p.loop && steps(n).length > 1 }); };
const words = m => (P[m.pose] ?? P.airsquat).l;
/* the big picture: tap a step to stop on it, drag to turn her */
function stage(m) { const L = words(m), h = felt(m).trim(); return `<div class="stage" data-stage="${m.id}"><div class="turn" tabindex="0" role="img" aria-label="${m.name}: ${L.join(', then ').toLowerCase()}">${svg(m, 0, 'go')}</div><div class="steps${L.length > 2 ? ' many' : ''}">${L.length > 1 ? L.map((w, i) => `<button data-step="${i}"><b>${i + 1}</b>${w}</button>`).join('') : `<p>${L[0]}</p>`}</div><p class="tip"><button class="hold" data-play aria-label="Pause">${PAUSE}</button><span>Drag to turn her${h ? '. <i></i>Yellow is where you should feel it' : ''}</span></p></div>`; }
const PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.500v14H7zM13.500 5H17v14h-3.500z"/></svg>', PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
/* she waits at each step, so there is time to look */
function clock(n) { const p = P[n]; if (p._c) return p._c; const K = p.k.length, mv = p.ms ?? 950, seg = p.loop ? K : K - 1, at = p.at ?? (p.loop && !p.l2 ? [] : p.k.map((_, i) => i)), T = []; let c = 0; const run = (a, b, ms, s) => { T.push([c, c + ms, a, b, s]); c += ms; }, wait = i => at.includes(i) ? p.w ?? 850 : 0; if (K < 2) { run(0, 0, 1000, 0); return p._c = { T, c }; }
  for (let i = 0; i < seg; i++) { if (wait(i)) run(i / seg, i / seg, wait(i), i); run(i / seg, (i + 1) / seg, mv, i); } if (!p.loop) { run(1, 1, (wait(seg) || 300) * (p.long ?? 1), seg); for (let i = seg; i > 0; i--) { if (i < seg && wait(i)) run(i / seg, i / seg, wait(i) * .5, i); run(i / seg, (i - 1) / seg, mv * 1.15, i - 1); } } return p._c = { T, c }; }
function when(n, ms) { const { T, c } = clock(n), x = ms % c, s = T.find(s => x < s[1]) ?? T[T.length - 1], k = (x - s[0]) / (s[1] - s[0]); return [mix(s[2], s[3], k), s[2] === s[3] ? s[4] : k > .5 ? Math.round(s[3] * (P[n].loop ? P[n].k.length : P[n].k.length - 1)) % P[n].k.length : s[4]]; }
const still = root.matchMedia?.('(prefers-reduced-motion: reduce)'); let raf = 0; const hold = {};
const stepOf = (n, i) => { const p = P[n], a = p.at ?? p.k.map((_, j) => j), at = a[Math.min(i, a.length - 1)]; return at / (p.loop ? p.k.length : Math.max(1, p.k.length - 1)); };
function paint(s, ms) { const m = all()[s.dataset.id]; if (!m) return; const n = P[m.pose] ? m.pose : 'airsquat', big = s.closest('[data-stage]'), h = big ? hold[m.id] : null, y = big ? yaws[m.id] : undefined; s._0 ??= ms; let u, i; if (h != null) { u = h.u; i = h.i; } else if (still?.matches && !(big && hold[m.id] === null)) { u = stepOf(n, words(m).length - 1); i = -1; } else [u, i] = when(n, ms - s._0); const sig = u + '|' + y; if (s._s === sig) return mark(big, m, n, i, h); s._s = sig; s._u = u; s.setAttribute('viewBox', fit(n, y ?? P[n].c ?? 35).join(' ')); s.innerHTML = draw(m, u, { yaw: y, way: !!big }); mark(big, m, n, i, h); }
function mark(big, m, n, i, h) { if (!big) return; const a = P[n].at ?? P[n].k.map((_, j) => j), on = h?.s ?? a.indexOf(i); if (big._i !== on && on >= 0) { big._i = on; big.querySelectorAll('[data-step]').forEach((b, j) => b.classList.toggle('on', j === on)); } const p = h != null || !!still?.matches && hold[m.id] !== null; if (big._p !== p) { big._p = p; const b = big.querySelector('[data-play]'); b.innerHTML = p ? PLAY : PAUSE; b.setAttribute('aria-label', p ? 'Play' : 'Pause'); } }
function tick(ms) { document.querySelectorAll(document.querySelector('dialog[open]') ? 'dialog .fig.go' : '.fig.go').forEach(s => paint(s, ms)); raf = requestAnimationFrame(tick); }
const start = () => { if (!raf && !document.hidden) raf = requestAnimationFrame(tick); }, stop = () => { cancelAnimationFrame(raf); raf = 0; };
function press(b) { const g = b.closest('[data-stage]'), id = g.dataset.stage; for (const k in hold) if (k !== id) delete hold[k]; const s = g.querySelector('.fig'), n = P[all()[id].pose] ? all()[id].pose : 'airsquat'; if (b.dataset.step) { const i = +b.dataset.step; hold[id] = { u: stepOf(n, i), i: (P[n].at ?? [])[i] ?? i, s: i }; } else if (hold[id] || still?.matches && hold[id] !== null) { hold[id] = null; s._0 = undefined; } else hold[id] = { u: s._u ?? 0, i: -1 }; }
if (typeof document !== 'undefined') { document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  let g = null; document.addEventListener('pointerdown', e => { const t = e.target.closest?.('.turn'); if (t) { const id = t.closest('[data-stage]').dataset.stage; g = { x: e.clientX, id, y: yaws[id] ?? (P[all()[id].pose] ?? P.airsquat).c ?? 35, t }; try { t.setPointerCapture(e.pointerId); } catch { /* the finger already left */ } } }); document.addEventListener('pointermove', e => { if (g) yaws[g.id] = g.y - (e.clientX - g.x) * .7; }); for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, () => { g = null; });
  document.addEventListener('keydown', e => { const t = e.target.closest?.('.turn'), d = { ArrowLeft: 15, ArrowRight: -15 }[e.key]; if (t && d) { const id = t.closest('[data-stage]').dataset.stage; yaws[id] = (yaws[id] ?? P[all()[id].pose].c ?? 35) + d; e.preventDefault(); } });
  document.addEventListener('click', e => { const b = e.target.closest?.('[data-step],[data-play]'); if (b) press(b); });
  if (typeof IntersectionObserver !== 'undefined') { const eye = new IntersectionObserver(L => L.forEach(x => { if (x.isIntersecting) { eye.unobserve(x.target); small(x.target); } }), { rootMargin: '300px' }), look = () => document.querySelectorAll('.fig.wait').forEach(s => { s.classList.remove('wait'); eye.observe(s); }); new MutationObserver(look).observe(document.documentElement, { childList: true, subtree: true }); look(); } }
const out = { svg, draw, stage, start, stop, P, at, fit, clock, when, felt, words, solve }; if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.Fig = out;
})(typeof window !== 'undefined' ? window : globalThis);
