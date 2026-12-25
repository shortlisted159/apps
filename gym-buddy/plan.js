/* Gym Buddy rules: which workout is next, which moves are in it, how many sets, and what counts as done. No page code.
   Workouts wait in a line. A day off moves nothing: the next workout is simply still next. */
(function (root) {
'use strict';
const M = typeof module !== 'undefined' && module.exports ? require('./moves.js') : root.Moves, { ALL, LIST } = M;
const DAY = 864e5, ROLL = 4; // a day ends at 4 in the morning
const dayOf = (ms = Date.now()) => { const d = new Date(ms - ROLL * 36e5); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY; };
const weekday = d => new Date(d * DAY).getUTCDay(), weekStart = d => d - (weekday(d) + 6) % 7, say = (d, o) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' }).format(new Date(d * DAY));

/* ---------- the workouts: a name, and the jobs in it from most to least important ---------- */
const W = {
  L1: ['Full body', 'squat hpush hpull hinge core cond rot'], L2: ['Quick feet and core', 'feet lunge jump rot bal core glute'], L3: ['Upper body', 'vpull hpush delt hpull tri core bi'], L4: ['Legs and balance', 'hinge lunge glute bal calf core ham'], L5: ['Long and easy', 'core glute bal delt rot'],
  A: ['Full body A', 'squat hpush hpull ham delt bi core'], B: ['Full body B', 'hinge vpull vpush lunge chest tri calf'], P: ['Power and games', 'jump throw squat hpull rot feet grip'], U1: ['Upper body, heavy', 'hpush hpull vpush vpull bi tri delt'], D1: ['Legs, heavy', 'squat hinge lunge ham calf core quad'], U2: ['Upper body, more', 'vpull chest hpull delt hpush tri bi'], D2: ['Legs, more', 'lunge glute squat ham calf rot quad'],
  F1: ['Full body', 'squat hpush hpull core feet delt glute'], F2: ['Move and carry', 'hinge vpull vpush grip bal rot calf'], F3: ['Light and quick', 'lunge chest hpull jump cond core bi'],
  C2: ['Full body, part two', 'lunge vpull vpush hinge glute rot delt'],
  T1: ['Together: full body', 'squat hpush hpull feet core delt'], T2: ['Together: pull and power', 'hinge vpull throw vpush rot bal'], T3: ['Together: legs and court', 'lunge chest hpull glute jump core'] };
const GOALS = { lean: 'Lose weight and tone up', muscle: 'Build muscle', fit: 'Stay fit' };
const LINE = { lean: { 2: 'L1 L2', 3: 'L1 L2 L3', 4: 'L1 L2 L3 L4', 5: 'L1 L2 L3 L4 L5', 6: 'L1 L2 L3 L4 L5 F3' }, muscle: { 2: 'A B', 3: 'A B P', 4: 'U1 D1 U2 P', 5: 'U1 D1 P U2 D2', 6: 'U1 D1 P U2 D2 F3' }, fit: { 2: 'F1 F2', 3: 'F1 F2 F3', 4: 'F1 F2 F3 L4', 5: 'F1 F2 F3 L4 L5', 6: 'F1 F2 F3 L4 L5 P' } };
const TOGETHER = ['T1', 'T2', 'T3'];
/* Classes fill some of the week. The gym days left over each work the whole body, so nothing is missed */
const gymDays = p => Math.max(1, p.days - p.classes), MIXED = { lean: ['L1', 'L1 C2', 'L1 C2 L2'], muscle: ['A'], fit: ['F1'] };
const lineOf = p => ((p.classes && MIXED[p.goal][gymDays(p) - 1]) || LINE[p.goal][Math.max(2, gymDays(p))]).split(' ');
const BIG = 'squat hinge lunge hpush vpush hpull vpull'.split(' ');
/* sets and reps for one job, by goal */
function dose(p, x, easy) {
  const g = p.goal, big = BIG.includes(x.job); let sets = 3, n = g === 'muscle' ? (big ? 8 : 12) : g === 'lean' ? 12 : 10;
  if (big && g === 'muscle') sets = 4; if (x.job === 'jump') n = 6; if (x.job === 'throw') n = 8; if (['core', 'rot'].includes(x.job)) n = 10; if (x.job === 'calf') n = 15; if (x.unit === 'e' && n > 10) n = 10;
  if (x.unit === 's' || x.unit === 'x') { n = { feet: 20, jump: 20, cond: g === 'muscle' ? 20 : 30, bal: 30, grip: 30 }[x.job] ?? 30; if (x.job === 'feet' || x.job === 'cond') sets = g === 'muscle' || p.lvl === 1 ? 3 : 4; if (x.job === 'bal') sets = 2; if (g === 'muscle' && x.job === 'core') n = 40; }
  if (x.job === 'warm') { sets = 1; n = x.unit === 's' ? 30 : 8; } if (x.job === 'stretch') { sets = 1; n = 30; }
  if (x.job === 'cardio') { sets = 1; n = { lean: { 30: 10, 45: 15, 60: 25 }, muscle: { 30: 5, 45: 8, 60: 10 }, fit: { 30: 8, 45: 12, 60: 20 } }[g][p.time]; }
  if (easy && sets > 2 && x.job !== 'cardio') sets--; return [sets, n];
}
const amount = (x, d) => { const u = { '': '', e: ' each side', s: ' s', x: ' s each side', m: ' min' }[x.unit]; return (d[0] > 1 ? d[0] + ' × ' : '') + d[1] + u; };

/* ---------- people ---------- */
const person = (o = {}) => ({ name: '', goal: 'lean', days: 4, classes: 0, time: 45, lvl: 1, kit: 'ndkbcmeopr', games: true, sore: '', colour: 0, fav: {}, nah: {}, log: {}, kg: {}, tests: {}, line: 0, pick: null, ...o });
const fresh = () => ({ v: 2, rev: 0, at: 0, on: 0, both: false, sound: true, rest: 60, setup: false, people: [] });
const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o), num = (x, lo, hi, d = lo) => Number.isFinite(+x) ? Math.min(hi, Math.max(lo, +x)) : d;
const okDay = d => Number.isInteger(+d) && +d > 10000 && +d < 60000;
/* whatever is read from the phone or a file comes through here: damaged parts are dropped, the rest is kept */
function clean(raw) {
  if (!isObj(raw) || !Array.isArray(raw.people)) return null; const s = fresh();
  s.rev = num(raw.rev, 0, 1e12); s.at = num(raw.at, 0, 1e14); s.sound = raw.sound !== false; s.rest = [0, 45, 60, 90, 120].includes(raw.rest) ? raw.rest : 60;
  s.people = raw.people.slice(0, 2).filter(isObj).map(q => { const p = person(); p.name = String(q.name ?? '').slice(0, 20); if (GOALS[q.goal]) p.goal = q.goal; p.days = Math.round(num(q.days, 2, 6, 4)); p.classes = Math.round(num(q.classes, 0, Math.min(3, p.days - 1), 0)); if ([30, 45, 60].includes(q.time)) p.time = q.time; p.lvl = Math.round(num(q.lvl, 1, 3, 1)); p.kit = 'n' + [...'dkbcmeopr'].filter(k => String(q.kit ?? 'dkbcmeopr').includes(k)).join(''); p.games = q.games !== false; p.sore = [...'skwb'].filter(k => String(q.sore ?? '').includes(k)).join(''); p.colour = Math.round(num(q.colour, 0, 5)); p.line = Math.round(num(q.line, 0, 1e6));
    for (const k of ['fav', 'nah']) if (isObj(q[k])) for (const id in q[k]) if (Object.hasOwn(ALL, id) && q[k][id]) p[k][id] = 1;
    if (isObj(q.kg)) for (const id in q.kg) if (Object.hasOwn(ALL, id) && isObj(q.kg[id])) for (const d in q.kg[id]) if (okDay(d) && q.kg[id][d] > 0 && q.kg[id][d] <= 400) (p.kg[id] ??= {})[d] = Math.round(q.kg[id][d] * 2) / 2;
    if (isObj(q.tests)) for (const d in q.tests) if (okDay(d) && isObj(q.tests[d])) { const t = {}; for (const k of TESTS.map(t => t[0])) if (q.tests[d][k] >= 0 && q.tests[d][k] <= 999) t[k] = Math.round(+q.tests[d][k]); if (Object.keys(t).length) p.tests[d] = t; }
    if (isObj(q.log)) for (const d in q.log) { const r = q.log[d]; if (!okDay(d) || !isObj(r)) continue; const e = {}; if (W[r.k] && Array.isArray(r.ids)) { e.k = r.k; e.ids = r.ids.filter(id => Object.hasOwn(ALL, id)); e.dose = {}; e.sets = {}; for (const id of e.ids) { const q2 = r.dose?.[id]; e.dose[id] = Array.isArray(q2) ? [Math.round(num(q2[0], 1, 8)), Math.round(num(q2[1], 1, 200))] : dose(p, ALL[id]); const n = Math.round(num(r.sets?.[id], 0, e.dose[id][0], 0)); if (n) e.sets[id] = n; } if (r.fin) e.fin = 1; if (r.with) e.with = 1; if (r.step) e.step = 1; }
      if (r.rest) e.rest = 1; if (Array.isArray(r.act)) { const a = r.act.filter(isObj).slice(0, 6).map(x => ({ n: String(x.n ?? 'Something').slice(0, 30), min: Math.round(num(x.min, 5, 600, 60)), m: [...new Set(String(x.m ?? '6').replace(/[^0-7]/g, ''))].join('') || '6' })); if (a.length) e.act = a; } if (Object.keys(e).length) p.log[d] = e; }
    if (isObj(q.pick) && okDay(q.pick.day) && W[q.pick.k]) p.pick = { day: +q.pick.day, k: q.pick.k }; return p; });
  s.on = Math.min(s.people.length - 1, Math.max(0, Math.round(num(raw.on, 0, 1)))); s.both = !!raw.both && s.people.length === 2; s.setup = !!raw.setup && s.people.length > 0; if (s.on < 0) s.on = 0; return s;
}

/* ---------- choosing moves ---------- */
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
/* How often this workout was done before. The same moves stay for four rounds, so weights can go up, then half of them change. */
const rounds = (p, k, day) => Object.keys(p.log).filter(d => +d < day && p.log[d].k === k && trained(p, +d)).length;
const allowed = (p, x) => p.kit.includes(x.kit) && !p.nah[x.id] && ![...p.sore].some(s => x.sore.includes(s)) && (x.lvl <= p.lvl + (p.lvl > 1 ? 1 : 0) || p.fav[x.id]);
/* starting out and here to lose weight: simple moves with free weights or none, nothing that jumps, and easy cardio. Coming back matters more than going hard */
const simple = ps => ps.every(p => p.goal === 'lean' && p.lvl === 1), EASY = ['incline', 'bike', 'cross', 'walk'];
/* what can stand in when a whole kind of move is out, for a sore shoulder or an empty gym */
const NEAR = { squat: ['glute', 'quad'], hinge: ['glute', 'ham'], lunge: ['glute', 'calf'], quad: ['glute'], ham: ['glute'], hpush: ['chest', 'tri', 'core'], chest: ['hpush', 'tri'], vpush: ['delt', 'tri', 'bi'], delt: ['hpull', 'bi'], hpull: ['vpull', 'bi'], vpull: ['hpull', 'delt'], jump: ['feet', 'bal', 'glute'], feet: ['bal', 'cond', 'glute'], throw: ['rot', 'core', 'glute'], cond: ['feet', 'glute', 'core'], rot: ['core'], core: ['rot', 'glute'], grip: ['bi', 'core'], bal: ['glute', 'core'], tri: ['bi', 'glute'], bi: ['tri', 'hpull'], calf: ['bal', 'glute'], glute: ['ham', 'calf'], cardio: [], warm: [], stretch: [] };
function choose(ps, job, seed, used, skip = 0) {
  const ok = x => !used.has(x.id) && ps.every(p => allowed(p, x)); let pool = LIST.filter(x => x.job === job && ok(x)); for (const j of ['cardio', 'warm', 'stretch'].includes(job) ? [] : [...NEAR[job], 'core', 'rot', 'glute', 'bal', 'feet', 'calf']) if (!pool.length) pool = LIST.filter(x => x.job === j && ok(x)); if (!pool.length) return null;
  const fav = pool.filter(x => ps.some(p => p.fav[x.id])), rich = pool.filter(x => !BIG.includes(job) || 'dkbcm'.includes(x.kit) || (x.kit === 'p' && x.job === job)); let from = fav.length ? fav : rich.length ? rich : pool; if (!fav.length && simple(ps)) { const plain = from.filter(x => job === 'cardio' ? EASY.includes(x.id) : 'ndkeo'.includes(x.kit)); if (plain.length > 1) from = plain; } const lvl = Math.max(...ps.map(p => p.lvl)), best = from.filter(x => x.lvl >= Math.min(lvl, 2)), use = best.length > 1 && lvl > 1 ? best : from;
  const x = use[(hash(seed + job) + skip) % use.length]; used.add(x.id); return x;
}
const EASE = 10; // this many days away and the first workout back is one set shorter
const lastDay = (p, day) => Math.max(-1, ...Object.keys(p.log).map(Number).filter(d => d < day && trained(p, d)));
/* a long class or game today or yesterday */
const hard = (p, day) => [day, day - 1].some(d => (p.log[d]?.act ?? []).some(a => a.min >= 40 && a.m.includes('4')));
const gentle = (p, day) => { const n = Object.keys(p.log).filter(d => +d < day && p.log[d].k && trained(p, +d)).length, l = lastDay(p, day); return p.lvl === 1 && n < (p.goal === 'lean' ? 6 : 3) ? 'new' : l > 0 && day - l > EASE ? 'back' : hard(p, day) ? 'class' : ''; };
/* one workout for one person, or a shared one for two. Returns the ids in order. */
function build(ps, k, day, me = 0) {
  const p = ps[me], shared = k[0] === 'T' && ps.length > 1, all = shared ? ps : [p], block = Math.floor(rounds(p, k, day) / 4), used = new Set(), out = [], put = x => x && out.push(x.id), time = Math.min(...all.map(q => q.time)), n = time === 30 ? 4 : time === 45 ? 5 : 7;
  let jobs = W[k][1].split(' ').slice(0, shared ? n - (time > 30 ? 1 : 0) : n); if (all.some(q => q.games) && !jobs.some(j => ['feet', 'bal', 'throw', 'jump'].includes(j))) jobs = [...jobs.slice(0, time === 30 ? 3 : 9), ['feet', 'bal', 'throw'][hash(k) % 3]];
  if (simple(all)) jobs = jobs.map(j => ({ jump: 'cond', throw: 'bal' })[j] ?? j);
  const quick = j => ['feet', 'jump', 'throw'].includes(j); jobs = [...jobs.filter(quick), ...jobs.filter(j => !quick(j))]; // fast work first, while the legs are fresh
  for (let i = 0; i < (time === 30 ? 2 : 3); i++) put(choose(all, 'warm', k + 'w' + i + Math.floor(day / 7), used));
  jobs.forEach((j, i) => put(choose(all, j, k + (i % 2 ? Math.floor((block + 1) / 2) : Math.floor(block / 2)) + i, used)));
  if (shared) { const own = p.goal === 'muscle' ? ['bi', 'tri'] : ['cond']; own.slice(0, time === 30 ? 1 : 2).forEach(j => put(choose([p], j, k + 'own', used))); }
  if (p.goal !== 'muscle' || time > 30) put(choose([p], 'cardio', k + 'c' + block, used));
  for (let i = 0; i < 2; i++) put(choose(all, 'stretch', k + 's' + i + Math.floor(day / 7), used)); return out;
}

/* ---------- a day ---------- */
const S0 = ['warm', 'stretch'];
const nextKey = p => { const l = lineOf(p); return l[p.line % l.length]; };
const keyFor = (s, i, day) => { const p = s.people[i], r = p.log[day]; if (r?.k) return r.k; if (p.pick?.day === day) return p.pick.k; return s.both ? TOGETHER[rounds(p, 'T1', day) + rounds(p, 'T2', day) + rounds(p, 'T3', day) - 0 ? (rounds(p, 'T1', day) + rounds(p, 'T2', day) + rounds(p, 'T3', day)) % 3 : 0] : nextKey(p); };
function day(s, i, d) {
  const p = s.people[i], r = p.log[d] ?? {}, k = keyFor(s, i, d), ids = r.ids ?? build(s.both ? s.people : [p], k, d, s.both ? i : 0), easy = r.ids ? '' : gentle(p, d);
  const list = ids.map(id => { const x = ALL[id], dz = r.dose?.[id] ?? dose(p, x, easy); return { ...x, sets: dz[0], dose: dz, done: Math.min(r.sets?.[id] ?? 0, dz[0]) }; });
  const main = list.filter(x => !S0.includes(x.job)), all = main.reduce((t, x) => t + x.sets, 0), done = main.reduce((t, x) => t + x.done, 0);
  return { k, name: W[k][0], list, all, done, begun: list.some(x => x.done), fin: !!r.fin || done >= all, rest: !!r.rest, act: r.act ?? [], easy: r.ids ? '' : easy, left: main.filter(x => x.done < x.sets).length };
}
function trained(p, d) { const r = p.log[d]; if (!r) return false; if (r.act?.length || r.fin) return true; if (!r.ids) return false; let a = 0, n = 0; for (const id of r.ids) if (!S0.includes(ALL[id].job)) { a += r.dose[id][0]; n += Math.min(r.sets[id] ?? 0, r.dose[id][0]); } return n * 2 >= a; }
/* the first set fixes the day's list, so a later like or swap never rewrites it */
function open(s, i, d) { const p = s.people[i], r = p.log[d] ??= {}; if (!r.ids) { const t = day(s, i, d); r.k = t.k; r.ids = t.list.map(x => x.id); r.dose = Object.fromEntries(t.list.map(x => [x.id, x.dose])); r.sets = {}; if (s.both) r.with = 1; } delete r.rest; return r; }
/* the line moves on once, when a workout counts as done */
function advance(p, d) { const r = p.log[d]; if (r?.k && !r.step && trained(p, d)) { r.step = 1; const at = lineOf(p).indexOf(r.k); if (at >= 0) p.line = at + 1; } else if (r?.step && !trained(p, d)) { delete r.step; const at = lineOf(p).indexOf(r.k); if (at >= 0) p.line = at; } }
function set(s, i, d, id, n) { const r = open(s, i, d); if (!r.dose[id]) return; n = Math.max(0, Math.min(r.dose[id][0], n)); if (n) r.sets[id] = n; else delete r.sets[id]; if (!Object.keys(r.sets).length && !r.fin) { delete r.ids; delete r.dose; delete r.sets; delete r.k; delete r.with; if (!r.act && !r.rest) delete s.people[i].log[d]; } advance(s.people[i], d); }
const finish = (s, i, d, on = 1) => { const r = open(s, i, d); if (on) r.fin = 1; else delete r.fin; advance(s.people[i], d); };
function rest(p, d, on) { if (on) { if (!p.log[d]?.ids) p.log[d] = { ...p.log[d], rest: 1 }; } else if (p.log[d]) { delete p.log[d].rest; if (!Object.keys(p.log[d]).length) delete p.log[d]; } }
function act(p, d, a) { const r = p.log[d] ??= {}; (r.act ??= []).push(a); delete r.rest; }
function unact(p, d, i) { const r = p.log[d]; r.act.splice(i, 1); if (!r.act.length) delete r.act; if (!Object.keys(r).length) delete p.log[d]; }
/* swap one move for another of the same job, for everyone who shares it */
function swap(s, who, d, id, to) {
  const x = ALL[id]; let y = to && ALL[to]; for (const i of who) { const p = s.people[i], r = open(s, i, d); if (!r.ids.includes(id)) continue; const used = new Set(r.ids); y ??= choose(who.map(w => s.people[w]), x.job, id + d + r.ids.join(''), used); if (!y || r.ids.includes(y.id)) { if (!Object.keys(r.sets).length) set(s, i, d, id, 0); return null; }
    r.ids[r.ids.indexOf(id)] = y.id; const was = r.dose[id], dz = dose(p, y); r.dose[y.id] = [was[0], dz[1]]; delete r.dose[id]; delete r.sets[id]; r.sw = 1; } return y;
}
function addMove(s, i, d, id) { const r = open(s, i, d); if (r.ids.includes(id)) return false; const at = r.ids.findIndex(q => ['cardio', 'stretch'].includes(ALL[q].job)); r.ids.splice(at < 0 ? r.ids.length : at, 0, id); r.dose[id] = dose(s.people[i], ALL[id]); return true; }

/* ---------- weights ---------- */
const HEAVY = x => 'dkbcm'.includes(x.kit) && !['cardio', 'cond', 'warm', 'stretch'].includes(x.job), stepOf = x => ({ d: 1, k: 2, b: 2.5, c: 2.5, m: 5 })[x.kit] ?? 1;
const kgOf = (p, id, d = 1e9) => { const ds = Object.keys(p.kg[id] ?? {}).map(Number).filter(q => q <= d); return ds.length ? p.kg[id][Math.max(...ds)] : 0; };
function setKg(p, id, d, w) { const v = Math.min(400, Math.max(0, Math.round(w * 2) / 2)), o = p.kg[id] ??= {}; if (v) o[d] = v; else delete o[d]; Object.keys(o).map(Number).sort((a, b) => b - a).slice(24).forEach(q => delete o[q]); if (!Object.keys(o).length) delete p.kg[id]; }
/* every set done, twice in a row, at the same weight: time to try one step more */
function nudge(p, x, d) { const ds = Object.keys(p.kg[x.id] ?? {}).map(Number).filter(q => q < d).sort((a, b) => b - a).slice(0, 2), k = p.kg[x.id]; if (ds.length < 2 || k[ds[0]] !== k[ds[1]] || (k[d] ?? 0) > k[ds[0]]) return 0; return ds.every(q => { const r = p.log[q]; return r?.dose?.[x.id] && (r.sets[x.id] ?? 0) >= r.dose[x.id][0]; }) ? k[ds[0]] + stepOf(x) : 0; }

/* ---------- what it adds up to ---------- */
function week(p, start) {
  const days = Array.from({ length: 7 }, (_, i) => start + i), hits = {}; let n = 0, min = 0, sets = 0; const per = Array(8).fill(0);
  for (const d of days) { const r = p.log[d]; if (!r) continue; if (trained(p, d)) n++; for (const id in r.sets ?? {}) { const x = ALL[id]; if (S0.includes(x.job)) continue; const q = r.sets[id]; sets += q; [...x.m].forEach((g, j) => { per[g] += j ? q / 2 : q; }); if (x.job === 'cardio') min += r.dose[id][1]; else if (x.job === 'cond' || x.job === 'feet') min += q; } (r.act ?? []).forEach(a => { min += a.min; [...a.m].forEach(g => { hits[g] = 1; }); }); }
  per.forEach((v, g) => { if (v) hits[g] = 1; }); return { days, n, min, sets, per, hits: Object.keys(hits).join('') };
}
const TESTS = [['push', 'Push-ups in a row', 'Knees down is fine. Use the same kind each time', 'reps'], ['stand', 'Sit to stand in 30 seconds', 'Arms crossed, a chair against a wall', 'reps'], ['hop', 'Side hops in 20 seconds', 'Both feet, over a line', 'hops'], ['bal', 'One-leg balance, eyes closed', 'Your weaker leg, near a wall. Stop at 60', 'seconds']];
const video = x => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(x.find + ' exercise form');
const out = { dayOf, weekday, weekStart, say, W, GOALS, LINE, TOGETHER, lineOf, dose, amount, person, fresh, clean, build, day, trained, open, set, finish, rest, act, unact, swap, addMove, gymDays, HEAVY, stepOf, kgOf, setKg, nudge, week, TESTS, video, keyFor, nextKey, allowed, gentle, lastDay };
if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.Plan = out;
})(typeof window !== 'undefined' ? window : globalThis);
