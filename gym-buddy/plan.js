/* Gym Buddy rules: which workout is next, which moves are in it, how many sets, and what counts as done. No page code.
   Workouts wait in a line. A day off moves nothing: the next workout is simply still next. */
(function (root) {
'use strict';
const M = typeof module !== 'undefined' && module.exports ? require('./moves.js') : root.Moves, { ALL, LIST } = M, Food = typeof module !== 'undefined' && module.exports ? require('./food.js') : root.Food;
const DAY = 864e5, ROLL = 4; // a day ends at 4 in the morning
const dayOf = (ms = Date.now()) => { const d = new Date(ms - ROLL * 36e5); return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY; };
const weekday = d => new Date(d * DAY).getUTCDay(), weekStart = d => d - (weekday(d) + 6) % 7, say = (d, o) => new Intl.DateTimeFormat('en-GB', { ...o, timeZone: 'UTC' }).format(new Date(d * DAY));

/* ---------- the workouts: a name, and the jobs in it from most to least important ---------- */
const W = {
  L1: ['Full body', 'squat hpush hpull hinge core cond rot'], L2: ['Quick feet and core', 'feet lunge jump rot bal core glute'], L3: ['Upper body', 'vpull hpush delt hpull tri core bi'], L4: ['Legs and balance', 'hinge lunge glute bal calf core ham'], L5: ['Long and easy', 'core glute bal delt rot'],
  A: ['Full body A', 'squat hpush hpull ham delt bi core'], B: ['Full body B', 'hinge vpull vpush lunge chest tri calf'], P: ['Power and games', 'jump throw squat hpull rot feet grip'], U1: ['Upper body, heavy', 'hpush hpull vpush vpull bi tri delt'], D1: ['Legs, heavy', 'squat hinge lunge ham calf core quad'], U2: ['Upper body, more', 'vpull chest hpull delt hpush tri bi'], D2: ['Legs, more', 'lunge glute squat ham calf rot quad'],
  F1: ['Full body', 'squat hpush hpull core feet delt glute'], F2: ['Move and carry', 'hinge vpull vpush grip bal rot calf'], F3: ['Light and quick', 'lunge chest hpull jump cond core bi'],
  C2: ['Full body, part two', 'squat vpull vpush glute rot delt calf'], C3: ['Full body, part three', 'hinge chest hpull lunge core tri bal'],
  /* agility | combinations | strength for one part of the body | core. Every one opens with mobility */
  Q1: ['Legs and glutes', 'bal|cleg|squat hinge lunge glute calf|core rot', 'Legs'], Q2: ['Chest and shoulders', 'jump|cpush|hpush vpush chest delt tri|rot core', 'Push'], Q3: ['Back and arms', 'feet|cpull|hpull vpull bi delt hpull|core rot', 'Back'], Q4: ['Core and agility', 'feet jump|cfull|rot bal core rot|core rot', 'Core'], Q5: ['Full body combinations', 'throw|cleg cpull cpush|cfull cfull grip|rot core', 'Full'], Q6: ['Upper body', 'feet|cpull|hpush vpull vpush hpull|rot core', 'Upper'],
  Q7: ['Stamina and mobility', 'feet|cfull|cond cond cond|core rot', 'Stamina'], G1: ['Gentle day', 'glute core bal', 'Gentle'],
  T1: ['Together: legs', 'bal|cleg|squat hinge lunge glute|core rot', 'Legs'], T2: ['Together: upper body', 'feet|cpull|hpush vpull vpush hpull|rot core', 'Upper'], T3: ['Together: core and court', 'feet jump|cfull|rot glute bal|core rot', 'Core'] };
const short = k => W[k][2] ?? { L1: 'Full', L2: 'Quick', L3: 'Upper', L4: 'Legs', L5: 'Easy', A: 'Full A', B: 'Full B', P: 'Power', U1: 'Upper', U2: 'Upper', D1: 'Legs', D2: 'Legs' }[k] ?? 'Full';
const GOALS = { lean: 'Lose weight and tone up', muscle: 'Build muscle', fit: 'Stay fit' };
const LINE = { muscle: { 2: 'A B', 3: 'A B P', 4: 'U1 D1 U2 P', 5: 'U1 D1 P U2 D2', 6: 'U1 D1 P U2 D2 F3' } };
const TOGETHER = ['T1', 'T2', 'T3'];
/* Each day works a different part of the body. With few gym days, legs and upper body come round sooner; classes fill the rest of the week */
const gymDays = p => Math.max(1, p.days - p.classes), DAYS = n => n < 4 ? 'Q1 Q6 Q4 Q5' : 'Q1 Q2 Q4 Q3 Q5';
/* strength, core and agility first; after twelve workouts a stamina and mobility day joins the end of the line */
const LATER = 12, lineOf = p => (p.goal !== 'muscle' ? DAYS(gymDays(p)) + (count(p) >= LATER ? ' Q7' : '') : p.classes && gymDays(p) < 4 ? 'A B P' : LINE.muscle[Math.max(2, gymDays(p))]).split(' ');
const BIG = 'squat hinge lunge hpush vpush hpull vpull'.split(' ');
/* sets and reps for one job, by goal */
function dose(p, x, easy) {
  const g = p.goal, big = BIG.includes(x.job); let sets = 3, n = g === 'muscle' ? (big ? 8 : 12) : g === 'lean' ? 12 : 10;
  if (big && g === 'muscle') sets = 4; if (x.job === 'jump') n = 6; if (x.job === 'throw') n = 8; if (['core', 'rot'].includes(x.job)) n = 10; if (x.job === 'calf') n = 15; if (x.unit === 'e' && n > 10) n = 10;
  if (x.unit === 's' || x.unit === 'x') { n = { feet: 20, jump: 20, cond: g === 'muscle' ? 20 : 30, bal: 30, grip: 30 }[x.job] ?? 30; if (x.job === 'feet' || x.job === 'cond') sets = g === 'muscle' || p.lvl === 1 ? 3 : 4; if (x.job === 'bal') sets = 2; if (g === 'muscle' && x.job === 'core') n = 40; }
  if (x.job === 'warm') { sets = 1; n = x.unit === 's' ? 30 : 8; } if (x.job === 'stretch') { sets = 1; n = 30; }
  if (x.job === 'cardio') { sets = 1; n = { lean: { 30: 5, 45: 10, 60: 15 }, muscle: { 30: 5, 45: 8, 60: 10 }, fit: { 30: 5, 45: 8, 60: 12 } }[g][p.time]; }
  if (x.job[0] === 'c' && x.job.length > 4 && x.job !== 'cardio') n = x.unit === 'e' ? 8 : 10; if (g !== 'muscle' && ['core', 'rot', 'feet', 'jump', 'throw'].includes(x.job)) sets = 2;
  if (x.job === 'cardio' && g !== 'muscle' && easy !== 'period') n += Math.min(6, Math.floor(count(p) / 6) * 2); // stamina grows a little every six workouts
  if (easy && sets > 2 && x.job !== 'cardio') sets--; return [sets, n];
}
const amount = (x, d) => { const u = { '': '', e: ' each side', s: ' s', x: ' s each side', m: ' min' }[x.unit]; return (d[0] > 1 ? d[0] + ' × ' : '') + d[1] + u; };

/* ---------- people ---------- */
const person = (o = {}) => ({ name: '', goal: 'lean', days: 4, classes: 0, time: 45, lvl: 1, kit: 'ndkbcmeopr', games: true, sore: '', colour: 0, fav: {}, nah: {}, log: {}, kg: {}, reps: {}, body: {}, food: Food.blank(), eat: {}, tests: {}, line: 0, pick: null, track: false, per: {}, ...o });
const fresh = () => ({ v: 2, rev: 0, at: 0, on: 0, both: false, sound: true, rest: 60, look: 'auto', setup: false, people: [] });
const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o), num = (x, lo, hi, d = lo) => Number.isFinite(+x) ? Math.min(hi, Math.max(lo, +x)) : d;
const okDay = d => Number.isInteger(+d) && +d > 10000 && +d < 60000;
/* whatever is read from the phone or a file comes through here: damaged parts are dropped, the rest is kept */
function clean(raw) {
  if (!isObj(raw) || !Array.isArray(raw.people)) return null; const s = fresh();
  s.rev = num(raw.rev, 0, 1e12); s.at = num(raw.at, 0, 1e14); s.sound = raw.sound !== false; if (['light', 'dark'].includes(raw.look)) s.look = raw.look; s.rest = [0, 45, 60, 90, 120].includes(raw.rest) ? raw.rest : 60;
  s.people = raw.people.slice(0, 2).filter(isObj).map(q => { const p = person(); p.name = String(q.name ?? '').slice(0, 20); if (GOALS[q.goal]) p.goal = q.goal; p.days = Math.round(num(q.days, 2, 6, 4)); p.classes = Math.round(num(q.classes, 0, Math.min(3, p.days - 1), 0)); if ([30, 45, 60].includes(q.time)) p.time = q.time; p.lvl = Math.round(num(q.lvl, 1, 3, 1)); p.kit = 'n' + [...'dkbcmeopr'].filter(k => String(q.kit ?? 'dkbcmeopr').includes(k)).join(''); p.games = q.games !== false; p.sore = [...'skwb'].filter(k => String(q.sore ?? '').includes(k)).join(''); p.colour = Math.round(num(q.colour, 0, 5)); p.line = Math.round(num(q.line, 0, 1e6));
    for (const k of ['fav', 'nah']) if (isObj(q[k])) for (const id in q[k]) if (Object.hasOwn(ALL, id) && q[k][id]) p[k][id] = 1;
    if (isObj(q.kg)) for (const id in q.kg) if (Object.hasOwn(ALL, id) && isObj(q.kg[id])) for (const d in q.kg[id]) if (okDay(d) && q.kg[id][d] > 0 && q.kg[id][d] <= 400) (p.kg[id] ??= {})[d] = Math.round(q.kg[id][d] * 2) / 2;
    if (isObj(q.reps)) for (const id in q.reps) if (Object.hasOwn(ALL, id) && isObj(q.reps[id])) for (const d in q.reps[id]) if (okDay(d) && Array.isArray(q.reps[id][d])) { const L = q.reps[id][d].filter(Array.isArray).slice(0, 12).map(v => [Math.round(num(v[0], 0, 400) * 4) / 4, Math.round(num(v[1], 0, 999))]); if (L.length) (p.reps[id] ??= {})[d] = L; }
    if (isObj(q.body)) for (const d in q.body) if (okDay(d) && q.body[d] >= 25 && q.body[d] <= 300) p.body[d] = Math.round(q.body[d] * 10) / 10;
    p.food = Food.cleanFood(q.food); p.eat = Food.cleanEat(q.eat);
    p.track = q.track !== false; if (isObj(q.per)) for (const d in q.per) if (okDay(d) && [1, 2, 3].includes(q.per[d])) p.per[d] = q.per[d];
    if (isObj(q.tests)) for (const d in q.tests) if (okDay(d) && isObj(q.tests[d])) { const t = {}; for (const k of TESTS.map(t => t[0])) if (q.tests[d][k] >= 0 && q.tests[d][k] <= 999) t[k] = Math.round(+q.tests[d][k]); if (Object.keys(t).length) p.tests[d] = t; }
    if (isObj(q.log)) for (const d in q.log) { const r = q.log[d]; if (!okDay(d) || !isObj(r)) continue; const e = {}; if (W[r.k] && Array.isArray(r.ids)) { e.k = r.k; e.ids = r.ids.filter(id => Object.hasOwn(ALL, id)); e.dose = {}; e.sets = {}; for (const id of e.ids) { const q2 = r.dose?.[id]; e.dose[id] = Array.isArray(q2) ? [Math.round(num(q2[0], 1, 8)), Math.round(num(q2[1], 1, 200))] : dose(p, ALL[id]); const n = Math.round(num(r.sets?.[id], 0, e.dose[id][0], 0)); if (n) e.sets[id] = n; } if (r.fin) e.fin = 1; if (r.with) e.with = 1; if (r.step) e.step = r.step === 2 ? 2 : 1; }
      if (r.rest) e.rest = 1; if (Array.isArray(r.act)) { const a = r.act.filter(isObj).slice(0, 6).map(x => ({ n: String(x.n ?? 'Something').slice(0, 30), min: Math.round(num(x.min, 5, 600, 60)), m: [...new Set(String(x.m ?? '6').replace(/[^0-7]/g, ''))].join('') || '6' })); if (a.length) e.act = a; } if (Object.keys(e).length) p.log[d] = e; }
    if (isObj(q.pick) && okDay(q.pick.day) && W[q.pick.k]) p.pick = { day: +q.pick.day, k: q.pick.k }; return p; });
  s.on = Math.min(s.people.length - 1, Math.max(0, Math.round(num(raw.on, 0, 1)))); s.both = !!raw.both && s.people.length === 2; s.setup = !!raw.setup && s.people.length > 0; if (s.on < 0) s.on = 0; return s;
}

/* ---------- choosing moves ---------- */
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); return (h ^ h >>> 16) >>> 0; };
/* when each move was last done, over the last few workouts: 0 is the newest */
const recent = (ps, day, n) => { const old = new Map(); ps.forEach(p => Object.keys(p.log).map(Number).filter(d => d < day && p.log[d].ids).sort((a, b) => b - a).slice(0, n).forEach((d, i) => p.log[d].ids.forEach(id => old.set(id, Math.min(i, old.get(id) ?? 99))))); return old; };
const count = (p, day = 1e9) => Object.keys(p.log).filter(d => +d < day && p.log[d].k && trained(p, +d)).length;
/* what a beginner has earned: harder combinations after three workouts, harder free-weight moves after eight */
const cap = (p, day) => { const n = p.lvl === 1 ? count(p, day) : 0; return x => p.lvl > 1 ? p.lvl + 1 : COMBO.includes(x.job) ? n >= 3 ? 2 : 1 : n >= 8 && 'ndkeo'.includes(x.kit) ? 2 : 1; }, COMBO = ['cleg', 'cpush', 'cpull', 'cfull'];
/* How often this workout was done before. Someone building muscle keeps the same moves for four rounds, so weights can go up. Then half of them change. Everyone else gets new ones every time. */
const rounds = (p, k, day) => Object.keys(p.log).filter(d => +d < day && p.log[d].k === k && trained(p, +d)).length;
const allowed = (p, x, top = cap(p)) => p.kit.includes(x.kit) && !p.nah[x.id] && ![...p.sore].some(s => x.sore.includes(s)) && (x.lvl <= top(x) || p.fav[x.id]);
/* what can stand in when a whole kind of move is out, for a sore shoulder or an empty gym */
const NEAR = { cleg: ['lunge', 'glute'], cpush: ['chest', 'hpush', 'core'], cpull: ['hpull', 'bi'], cfull: ['cleg', 'rot', 'glute'], squat: ['glute', 'quad'], hinge: ['glute', 'ham'], lunge: ['glute', 'calf'], quad: ['glute'], ham: ['glute'], hpush: ['chest', 'tri', 'core'], chest: ['hpush', 'tri'], vpush: ['delt', 'tri', 'bi'], delt: ['hpull', 'bi'], hpull: ['vpull', 'bi'], vpull: ['hpull', 'delt'], jump: ['feet', 'bal', 'glute'], feet: ['bal', 'cond', 'glute'], throw: ['rot', 'core', 'glute'], cond: ['feet', 'glute', 'core'], rot: ['core'], core: ['rot', 'glute'], grip: ['bi', 'core'], bal: ['glute', 'core'], tri: ['bi', 'glute'], bi: ['tri', 'hpull'], calf: ['bal', 'glute'], glute: ['ham', 'calf'], cardio: [], warm: [], stretch: [] };
const EASY = ['walk', 'bike', 'incline', 'cross'];
function choose(ps, job, seed, used, old = new Map(), day) {
  const soft = Math.max(...ps.map(p => p.per[day] ?? 0)), caps = ps.map(p => cap(p, day)), ok = x => !used.has(x.id) && x.id !== 'swim' && (soft < 2 || (x.lvl === 1 && !['skip', 'butt'].includes(x.id) && !(job === 'cardio' && !EASY.includes(x.id)))) && (soft < 3 || ('nr'.includes(x.kit) && x.id !== 'cross')) && ps.every((p, i) => allowed(p, x, caps[i])); let pool = LIST.filter(x => x.job === job && ok(x)); for (const j of ['cardio', 'warm', 'stretch'].includes(job) ? [] : [...NEAR[job], 'core', 'rot', 'glute', 'bal', 'feet', 'calf']) if (!pool.length) pool = LIST.filter(x => x.job === j && ok(x)); if (!pool.length) return null;
  const lvl = Math.max(...ps.map(p => p.lvl)), begin = lvl === 1, big = BIG.includes(job);
  /* first a liked move, then one that suits, then any other, and only then one done lately, longest ago first */
  const suits = x => job === 'cardio' ? !begin || !['jog', 'intervals', 'runint'].includes(x.id) : begin ? 'ndkeo'.includes(x.kit) && (!big || x.kit !== 'n' || pool.length < 3) : x.lvl >= 2 && (!big || 'dkbcm'.includes(x.kit) || (x.kit === 'p' && x.job === job));
  const rank = x => old.has(x.id) ? 90 - old.get(x.id) : ps.some(p => p.fav[x.id]) ? 0 : suits(x) ? 1 : 2, x = pool.map(x => [rank(x), hash(seed + job + x.id), x]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0][2]; used.add(x.id); return x;
}
const EASE = 10; // this many days away and the first workout back is one set shorter
const lastDay = (p, day) => Math.max(-1, ...Object.keys(p.log).map(Number).filter(d => d < day && trained(p, d)));
/* a long class or game today or yesterday */
const hard = (p, day) => [day, day - 1].some(d => (p.log[d]?.act ?? []).some(a => a.min >= 40 && a.m.includes('4')));
const gentle = (p, day) => { const n = Object.keys(p.log).filter(d => +d < day && p.log[d].k && trained(p, +d)).length, l = lastDay(p, day); return p.per[day] >= 2 ? 'period' : p.lvl === 1 && n < 3 ? 'new' : l > 0 && day - l > EASE ? 'back' : hard(p, day) ? 'class' : ''; };
/* one workout for one person, or a shared one for two. Returns the ids in order. */
function build(ps, k, day, me = 0, near = []) {
  const p = ps[me], shared = k[0] === 'T' && ps.length > 1, all = shared ? ps : [p], steady = all.some(q => q.goal === 'muscle'), done = rounds(p, k, day), salt = near.length * 31, block = (steady ? Math.floor(done / 4) : done) + salt, turn = all.reduce((t, q) => t + count(q, day), salt), used = new Set(), old = recent(all, day, steady ? 2 : 4), out = [], put = x => x && out.push(x.id), time = Math.min(...all.map(q => q.time)), split = W[k][1].includes('|');
  near.forEach((ids, n) => ids.forEach(id => old.set(id, Math.min(n, old.get(id) ?? 99))));
  const calm = all.some(q => q.per[day] >= 2), gentleDay = k === 'G1', long = k === 'Q7' || gentleDay;
  let jobs; if (gentleDay) jobs = W.G1[1].split(' '); else if (split) { const [ag, co, st, core] = W[k][1].split('|').map(v => v.split(' ')), sport = all.some(q => q.games); jobs = [...ag.map(j => sport || j === 'feet' ? j : 'bal'), ...co.slice(0, time === 30 ? 1 : time === 45 ? 2 : 3), ...st.slice(0, (time === 30 ? 2 : time === 45 ? 3 : 4) - (co.length > 1 ? 1 : 0) - (ag.length > 1 ? 1 : 0)), ...core.slice(0, time === 30 ? 1 : 2)]; if (calm) jobs = jobs.map(j => ['jump', 'throw', 'feet', 'cond'].includes(j) ? 'bal' : j); }
  else { const n = time === 30 ? 4 : time === 45 ? 5 : 7, quick = j => ['feet', 'jump', 'throw'].includes(j); jobs = W[k][1].split(' ').slice(0, n); if (p.games && !jobs.some(j => ['feet', 'bal', 'throw', 'jump'].includes(j))) jobs = [...jobs.slice(0, time === 30 ? 3 : 9), ['feet', 'bal', 'throw'][hash(k) % 3]]; jobs = [...jobs.filter(quick), ...jobs.filter(j => !quick(j))]; } // fast work first, while the legs are fresh
  for (let i = 0; i < (time === 30 ? 2 : 3) + (long ? 1 : 0); i++) put(choose(all, 'warm', k + 'w' + i + turn, used, old, day));
  jobs.forEach((j, i) => put(choose(all, j, k + (steady ? i % 2 ? Math.floor((block + 1) / 2) : Math.floor(block / 2) : block) + i, used, old, day)));
  if (shared) { const own = p.goal === 'muscle' ? ['bi', 'tri'] : ['cond']; own.slice(0, time === 30 ? 1 : 2).forEach(j => put(choose([p], j, k + 'own' + block, used, old, day))); }
  if (p.goal !== 'muscle' || time > 30) put(choose([p], 'cardio', k + 'c' + block, used, old, day));
  for (let i = 0; i < (long ? 3 : 2); i++) put(choose(all, 'stretch', k + 's' + i + turn, used, old, day)); return out;
}

/* ---------- a day ---------- */
const S0 = ['warm', 'stretch'];
const at = (l, i) => l[(i % l.length + l.length) % l.length];
const nextKey = p => at(lineOf(p), p.line);
/* an empty day in the past shows the workout that came before in the line, so no two days look alike */
let NOW = 0; const setNow = d => { NOW = d; };
const keyFor = (s, i, day) => { const p = s.people[i], r = p.log[day], back = NOW > day ? NOW - day : 0; if (r?.k) return r.k; if (p.pick?.day === day) return p.pick.k; if (p.per[day] === 3 && !s.both) return 'G1'; return s.both ? at(TOGETHER, TOGETHER.reduce((t, k) => t + rounds(p, k, day), 0) - back) : at(lineOf(p), p.line - back); };
/* the list for a day not started yet. For an empty day in the past, leave out what the days after it hold, so the week never looks like one workout */
function plan(s, i, d) { const ps = s.both ? s.people : [s.people[i]], me = s.both ? i : 0, near = []; for (let e = NOW; e > d && NOW - d < 8; e--) near.unshift(s.people[i].log[e]?.ids ?? build(ps, keyFor(s, i, e), e, me, near)); return build(ps, keyFor(s, i, d), d, me, near); }
function day(s, i, d) {
  const p = s.people[i], r = p.log[d] ?? {}, k = keyFor(s, i, d), ids = r.ids ?? plan(s, i, d), easy = r.ids ? '' : gentle(p, d);
  const list = ids.map(id => { const x = ALL[id], dz = r.dose?.[id] ?? dose(p, x, easy); return { ...x, sets: dz[0], dose: dz, done: Math.min(r.sets?.[id] ?? 0, dz[0]) }; });
  const main = list.filter(x => !S0.includes(x.job)), all = main.reduce((t, x) => t + x.sets, 0), done = main.reduce((t, x) => t + x.done, 0);
  return { k, name: W[k][0], list, all, done, begun: list.some(x => x.done), fin: !!r.fin || done >= all, rest: !!r.rest, act: r.act ?? [], easy: r.ids ? '' : easy, left: main.filter(x => x.done < x.sets).length };
}
/* the next few workouts, as they will be if each one is finished */
function ahead(s, i, d, n = 3) { const c = JSON.parse(JSON.stringify(s)), out = [], who = c.both ? c.people.map((_, q) => q) : [i]; for (let j = 0; j <= n; j++) { const t = day(c, i, d + j); if (j) out.push(t); /* a day off or a class today leaves the workout waiting */ if (j || !who.every(q => { const r = c.people[q].log[d]; return (r?.rest || r?.act) && !r.ids; })) who.forEach(q => finish(c, q, d + j)); } return out; }
function trained(p, d) { const r = p.log[d]; if (!r) return false; if (r.act?.length || r.fin) return true; if (!r.ids) return false; let a = 0, n = 0; for (const id of r.ids) if (!S0.includes(ALL[id].job)) { a += r.dose[id][0]; n += Math.min(r.sets[id] ?? 0, r.dose[id][0]); } return n * 2 >= a; }
/* the first set fixes the day's list, so a later like or swap never rewrites it */
function open(s, i, d) { const p = s.people[i], r = p.log[d] ??= {}; if (!r.ids) { const t = day(s, i, d); r.k = t.k; r.ids = t.list.map(x => x.id); r.dose = Object.fromEntries(t.list.map(x => [x.id, x.dose])); r.sets = {}; if (s.both) r.with = 1; } delete r.rest; return r; }
/* the line moves on once, when the workout that was next is done. Filling in an old day or picking another leaves the line alone */
function advance(p, d) { const r = p.log[d]; if (r?.k && !r.step && trained(p, d)) { if (r.k === nextKey(p)) { p.line = (p.line + 1) % lineOf(p).length; r.step = 1; } else r.step = 2; } else if (r?.step && !trained(p, d)) { if (r.step === 1) p.line = (p.line - 1 + lineOf(p).length) % lineOf(p).length; delete r.step; } }
function set(s, i, d, id, n) { const r = open(s, i, d); if (!r.dose[id]) return; n = Math.max(0, Math.min(r.dose[id][0], n)); if (n) r.sets[id] = n; else delete r.sets[id]; trim(s.people[i], id, d, n); if (!Object.keys(r.sets).length && !r.fin) { delete r.ids; delete r.dose; delete r.sets; delete r.k; delete r.with; if (!r.act && !r.rest) delete s.people[i].log[d]; } advance(s.people[i], d); }
const finish = (s, i, d, on = 1) => { const r = open(s, i, d); if (on) r.fin = 1; else delete r.fin; advance(s.people[i], d); };
/* how long the next workout has been waiting: the day it was first due, or 0 */
function waiting(p, d) { const l = Math.max(0, ...Object.keys(p.log).map(Number).filter(x => x < d && p.log[x].k && trained(p, x))); return l && d - l > 1 && d - l < 8 ? l + 1 : 0; }
/* period days: 1 as usual, 2 a bit low, 3 cramps or worn out. Days up to two apart are one period */
function feel(p, d, n) { if (n) p.per[d] = n; else delete p.per[d]; if (p.pick?.day === d) p.pick = null; }
function cycle(p) { const D = Object.keys(p.per).map(Number).sort((a, b) => a - b), runs = []; for (const d of D) { const r = runs.at(-1); if (r && d - r[1] <= 3) r[1] = d; else runs.push([d, d]); } const gaps = runs.slice(1).map((r, i) => r[0] - runs[i][0]).filter(g => g >= 18 && g <= 45).slice(-6), mean = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length), last = runs.at(-1); return { runs, last, every: gaps.length ? mean(gaps) : 0, len: runs.length ? Math.min(8, Math.max(3, mean(runs.slice(-6).map(r => r[1] - r[0] + 1)))) : 0, next: gaps.length ? last[0] + mean(gaps) : 0 }; }
const periodDay = (p, d) => { const r = cycle(p).runs.find(r => d >= r[0] && d <= r[1]); return r ? d - r[0] + 1 : 0; };
function rest(p, d, on) { if (on) { if (!p.log[d]?.ids) p.log[d] = { ...p.log[d], rest: 1 }; } else if (p.log[d]) { delete p.log[d].rest; if (!Object.keys(p.log[d]).length) delete p.log[d]; } }
function act(p, d, a) { const r = p.log[d] ??= {}; (r.act ??= []).push(a); delete r.rest; }
function unact(p, d, i) { const r = p.log[d]; r.act.splice(i, 1); if (!r.act.length) delete r.act; if (!Object.keys(r).length) delete p.log[d]; }
/* swap one move for another of the same job, for everyone who shares it */
function swap(s, who, d, id, to) {
  const x = ALL[id]; let y = to && ALL[to]; for (const i of who) { const p = s.people[i], r = open(s, i, d); if (!r.ids.includes(id)) continue; const used = new Set(r.ids); y ??= choose(who.map(w => s.people[w]), x.job, id + d + r.ids.join(''), used); if (!y || r.ids.includes(y.id)) { if (!Object.keys(r.sets).length) set(s, i, d, id, 0); return null; }
    r.ids[r.ids.indexOf(id)] = y.id; const was = r.dose[id], dz = dose(p, y); r.dose[y.id] = [was[0], dz[1]]; delete r.dose[id]; delete r.sets[id]; trim(p, id, d, 0); r.sw = 1; } return y;
}
function addMove(s, i, d, id) { const r = open(s, i, d); if (r.ids.includes(id)) return false; const at = r.ids.findIndex(q => ['cardio', 'stretch'].includes(ALL[q].job)); r.ids.splice(at < 0 ? r.ids.length : at, 0, id); r.dose[id] = dose(s.people[i], ALL[id]); return true; }

/* ---------- weights ---------- */
const HEAVY = x => 'dkbcm'.includes(x.kit) && !['cardio', 'cond', 'warm', 'stretch'].includes(x.job), stepOf = x => ({ d: 1, k: 2, b: 2.5, c: 2.5, m: 5 })[x.kit] ?? 1;
const kgOf = (p, id, d = 1e9) => { const ds = Object.keys(p.kg[id] ?? {}).map(Number).filter(q => q <= d); return ds.length ? p.kg[id][Math.max(...ds)] : 0; };
function setKg(p, id, d, w) { const v = Math.min(400, Math.max(0, Math.round(w * 4) / 4)), o = p.kg[id] ??= {}; if (v) o[d] = v; else delete o[d]; Object.keys(o).map(Number).sort((a, b) => b - a).slice(60).forEach(q => delete o[q]); if (!Object.keys(o).length) delete p.kg[id]; }
/* every set as it was done: p.reps[move][day] = [[kg, reps], ...] */
const setsOf = (p, id, d) => p.reps[id]?.[d] ?? [];
function trim(p, id, d, n) { const o = p.reps[id]; if (!o?.[d]) return; o[d].length = Math.min(o[d].length, n); if (!o[d].length) delete o[d]; if (!Object.keys(o).length) delete p.reps[id]; }
function logSet(p, id, d, n, kg, reps) { const o = p.reps[id] ??= {}, L = o[d] ??= []; while (L.length < n - 1) L.push([kg, reps]); L[n - 1] = [kg, reps]; Object.keys(o).map(Number).sort((a, b) => b - a).slice(60).forEach(q => delete o[q]); }
function fixSet(p, id, d, n, at, v) { const s = setsOf(p, id, d)[n]; if (!s || !Number.isFinite(v) || v < 0) return; s[at] = at ? Math.min(999, Math.round(v)) : Math.min(400, Math.round(v * 4) / 4); const last = setsOf(p, id, d).at(-1)[0]; if (last) setKg(p, id, d, last); }
function lastTime(p, id, d) { const D = [...new Set([...Object.keys(p.kg[id] ?? {}), ...Object.keys(p.reps[id] ?? {})].map(Number))].filter(q => q < d); if (!D.length) return null; const q = Math.max(...D); return { d: q, sets: setsOf(p, id, q), kg: p.kg[id]?.[q] ?? 0 }; }
/* the heaviest on each day, oldest first */
const lifted = (p, id) => [...new Set([...Object.keys(p.kg[id] ?? {}), ...Object.keys(p.reps[id] ?? {})].map(Number))].sort((a, b) => a - b).map(d => ({ d, kg: setsOf(p, id, d).length ? Math.max(...setsOf(p, id, d).map(s => s[0])) : p.kg[id]?.[d] ?? 0 })).filter(v => v.kg);
const best = (p, id, d = 1e9) => Math.max(0, ...lifted(p, id).filter(v => v.d < d).map(v => v.kg));
const saySets = L => !L.length ? '' : L.every(s => s[0] === L[0][0]) ? `${L[0][0] ? L[0][0] + ' kg × ' : ''}${L.map(s => s[1]).join(', ')}` : L.map(s => `${s[0]} kg × ${s[1]}`).join(', ');
/* body weight moves a kilo or two from water alone, so compare one week's average with another */
function trend(p, d) { const D = Object.keys(p.body).map(Number).sort((a, b) => a - b), mean = (a, b) => { const v = D.filter(q => q >= a && q <= b).map(q => p.body[q]); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : 0; }; if (!D.length) return null; const last = D.at(-1), now = mean(last - 6, last); let old = 0, gap = 0; for (const g of [28, 21, 14]) { old = mean(last - g - 6, last - g); if (old) { gap = g; break; } } return { last, kg: p.body[last], now, old, gap, fast: gap && (old - now) / old / (gap / 7) > .01 }; }
/* every set done, twice in a row, at the same weight: time to try one step more */
function nudge(p, x, d) { const ds = Object.keys(p.kg[x.id] ?? {}).map(Number).filter(q => q < d).sort((a, b) => b - a).slice(0, 2), k = p.kg[x.id]; if (ds.length < 2 || k[ds[0]] !== k[ds[1]] || (k[d] ?? 0) > k[ds[0]]) return 0; return ds.every(q => { const r = p.log[q]; return r?.dose?.[x.id] && (r.sets[x.id] ?? 0) >= r.dose[x.id][0] && setsOf(p, x.id, q).every(s => s[1] >= r.dose[x.id][1]); }) ? k[ds[0]] + stepOf(x) : 0; }

/* ---------- what it adds up to ---------- */
function week(p, start) {
  const days = Array.from({ length: 7 }, (_, i) => start + i), hits = {}; let n = 0, min = 0, sets = 0; const per = Array(8).fill(0);
  for (const d of days) { const r = p.log[d]; if (!r) continue; if (trained(p, d)) n++; for (const id in r.sets ?? {}) { const x = ALL[id]; if (S0.includes(x.job)) continue; const q = r.sets[id]; sets += q; [...x.m].forEach((g, j) => { per[g] += j ? q / 2 : q; }); if (x.job === 'cardio') min += r.dose[id][1]; else if (x.job === 'cond' || x.job === 'feet') min += q; } (r.act ?? []).forEach(a => { min += a.min; [...a.m].forEach(g => { hits[g] = 1; }); }); }
  per.forEach((v, g) => { if (v) hits[g] = 1; }); return { days, n, min, sets, per, hits: Object.keys(hits).join('') };
}
const TESTS = [['push', 'Push-ups in a row', 'Knees down is fine. Use the same kind each time', 'reps'], ['stand', 'Sit to stand in 30 seconds', 'Arms crossed, a chair against a wall', 'reps'], ['hop', 'Side hops in 20 seconds', 'Both feet, over a line', 'hops'], ['bal', 'One-leg balance, eyes closed', 'Your weaker leg, near a wall. Stop at 60', 'seconds']];
const video = x => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(x.find + ' exercise form');
const out = { dayOf, weekday, weekStart, say, W, GOALS, LINE, TOGETHER, lineOf, dose, amount, person, fresh, clean, build, day, trained, open, set, finish, rest, act, unact, swap, addMove, ahead, waiting, feel, cycle, periodDay, LATER, setNow, short, count, gymDays, HEAVY, stepOf, kgOf, setKg, setsOf, logSet, fixSet, lastTime, lifted, best, saySets, trend, nudge, week, TESTS, video, keyFor, nextKey, allowed, gentle, lastDay };
if (typeof module !== 'undefined' && module.exports) module.exports = out; else root.Plan = out;
})(typeof window !== 'undefined' ? window : globalThis);
