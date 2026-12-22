/* Made by build-lib.py from ../index.html. Edit there, not here. */
const ORDER = ["O","C","E","A","N"];
const COL = { O: "#6A4BB5", C: "#1D6FB0", E: "#EE8421", A: "#2E9A66", N: "#D6443C" };
const TINT = { O: "#EEE8FA", C: "#E3EFF9", E: "#FDEEDD", A: "#E2F4EA", N: "#FBE5E3" };
const ARCH = {
  OH: ["Explorer", "Curious", "You are drawn to the unknown: new ideas, new places, new ways of seeing. You are happiest learning something you didn't know yesterday, and you get restless when life stays the same for too long."],
  OL: ["Keeper", "Grounded", "You hold on to what works. While others chase the next new thing, you value what is proven and practical, and you are often the one who stops a group from fixing what isn't broken."],
  CH: ["Architect", "Disciplined", "You build things. Plans, habits, promises kept. You turn ideas into reality, and people come to rely on your quiet high standards."],
  CL: ["Improviser", "Spontaneous", "You go with the flow. Strict plans bore you, and you shine when you react to what is actually happening. Chaos that stops other people is often where you come alive."],
  EH: ["Spark", "Outgoing", "You make things happen. You bring energy into a room, pull people together and get things moving. You often think and decide out loud."],
  EL: ["Observer", "Quiet", "You notice things. While others talk, you read the room. You speak less, but when you do, it counts. Depth matters more to you than numbers."],
  AH: ["Peacemaker", "Warm", "You hold people together. You trust, you help, and you look for the answer everyone can live with. People feel safer when you are around."],
  AL: ["Truth-teller", "Direct", "You say what others won't. You question things, push back on weak ideas and choose honesty over comfort. Nobody has to guess what you think."],
  NH: ["Sentinel", "Sensitive", "You feel the weather before it arrives. Your emotional radar is sharp, so you pick up on risks and moods early, and you feel pressure more than most."],
  NL: ["Anchor", "Calm", "You stay steady when everything shakes. Stress rolls off you, and people naturally gather around you when things go wrong."]
};
const MOD = {
  OH: "On top of that, you are curious: you always want to know what's next.",
  OL: "On top of that, you are grounded: your feet stay firmly on the floor.",
  CH: "On top of that, you are disciplined: you finish what you start.",
  CL: "On top of that, you are spontaneous: you trust your gut over the plan.",
  EH: "On top of that, you are outgoing: people are drawn to your energy.",
  EL: "On top of that, you are quiet: you work from the edge of the room, not the centre.",
  AH: "On top of that, you are warm: you care how people feel along the way.",
  AL: "On top of that, you are direct: you won't soften the truth to keep the peace.",
  NH: "On top of that, you are sensitive: you feel things deeply, pressure included.",
  NL: "On top of that, you are calm: stress rarely knocks you off course."
};
const FPOLE = {"N1": ["Thinks ahead about risks", "Rarely worries"], "N2": ["Quick to react", "Hard to annoy"], "N3": ["Feels things deeply", "Emotionally steady"], "N4": ["Reserved with new people", "Socially at ease"], "N5": ["Lives in the moment", "Strong self-restraint"], "N6": ["Feels pressure keenly", "Cool under pressure"], "E1": ["Instantly friendly", "Slow to open up"], "E2": ["Loves a crowd", "Prefers small circles"], "E3": ["Natural leader", "Happy to support"], "E4": ["Fast-paced", "Unhurried"], "E5": ["Thrill-seeker", "Prefers calm"], "E6": ["Radiates joy", "Quietly content"], "O1": ["Vivid imagination", "Grounded in reality"], "O2": ["Loves beauty", "Values function"], "O3": ["Emotionally deep", "Level-headed"], "O4": ["Craves variety", "Loves the familiar"], "O5": ["Loves big ideas", "Practical thinker"], "A1": ["Trusting", "Careful with trust"], "A2": ["Plays it straight", "Strategic"], "A3": ["Loves to help", "Protects own priorities"], "A4": ["Peacekeeper", "Stands their ground"], "A5": ["Modest", "Self-assured"], "A6": ["Deeply compassionate", "Clear-eyed"], "C1": ["Confident", "Humble about ability"], "C2": ["Tidy and organised", "Comfortable with mess"], "C3": ["Totally reliable", "Flexible with rules"], "C4": ["Highly ambitious", "Content with enough"], "C5": ["Self-driven", "Energy-driven"], "C6": ["Careful thinker", "Quick decider"]};
const r1 = v => Math.round(v * 10) / 10;
function hsh(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
function mixHex(hex, f) {
  const c = parseInt(hex.slice(1), 16); let r = c >> 16, g = (c >> 8) & 255, b = c & 255;
  if (f > 0) { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; } else { r *= 1 + f; g *= 1 + f; b *= 1 + f; }
  return '#' + [r, g, b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
}
const GLYPH = {
  OH: `<circle cx="24" cy="24" r="17"/><path d="M24 9l4.5 15L24 39l-4.5-15z" fill="currentColor"/><path d="M9 24l15-4.5L39 24l-15 4.5z" fill="currentColor" fill-opacity=".35"/>`,
  OL: `<circle cx="15" cy="24" r="7.5"/><path d="M22.5 24H41M35 24v7M40 24v5"/>`,
  CH: `<rect x="9" y="9" width="30" height="30" rx="2"/><path d="M14 34L24 14l10 20z"/><path d="M9 21h6M9 27h4"/>`,
  CL: `<path d="M6 30c5-16 11 8 16-8s12 10 20-4"/><circle cx="42" cy="18" r="2.5" fill="currentColor"/>`,
  EH: `<path d="M27 5L11 27h12l-3 16 17-23H26z" fill="currentColor"/>`,
  EL: `<path d="M5 24c7-11 31-11 38 0-7 11-31 11-38 0z"/><circle cx="24" cy="24" r="6" fill="currentColor"/>`,
  AH: `<circle cx="18" cy="24" r="11"/><circle cx="30" cy="24" r="11"/>`,
  AL: `<path d="M8 10h32v22H22l-8 8v-8H8z"/><path d="M24 15v9"/><circle cx="24" cy="28" r="1.4" fill="currentColor"/>`,
  NH: `<circle cx="24" cy="36" r="3" fill="currentColor"/><path d="M15 29a13 13 0 0 1 18 0M10 23a20 20 0 0 1 28 0M5 17a27 27 0 0 1 38 0"/>`,
  NL: `<circle cx="24" cy="10" r="4"/><path d="M24 14v28M16 20h16M9 30c2 8 8 12 15 12s13-4 15-12"/>`,
  BAL: `<path d="M24 8v32M14 42h20M8 14h32"/><path d="M8 14l-5 12h10zM40 14l-5 12h10z"/>`
};
function glyph(key, size = 48, color = '#1E1A15', sw = 3.4) {
  return `<svg viewBox="0 0 48 48" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" style="color:${color}" aria-hidden="true">${GLYPH[key]}</svg>`;
}
function archColor(key) { return key === 'BAL' ? '#B8860B' : COL[key[0]]; }
function archTint(key) { return key === 'BAL' ? '#FBF1D6' : TINT[key[0]]; }
function grainArt(key, vals, opts = {}) {
  const W = opts.w || 400, H = opts.h || 300;
  const c1 = archColor(key), c2 = opts.c2 || mixHex(c1, .55), bg = opts.bg || archTint(key);
  const v = vals && vals.length ? vals : Array.from({ length: 29 }, (_, i) => Math.round(hsh(i + key.charCodeAt(0) * 7 + key.charCodeAt(1 % key.length) * 13) * 100));
  const p = i => v[i % v.length] / 100;
  const cx = W * (0.5 + (p(3) - .5) * .18), cy = H * (0.5 + (p(7) - .5) * .14);
  const rot = (p(11) - .5) * 0.9;
  const harm = [2, 3, 5, 7].map((j, ix) => ({ j, a: 0.025 + p(ix * 5 + 1) * 0.06, ph: p(ix * 5 + 2) * 6.283, dr: (p(ix * 5 + 4) - .5) * 0.35 }));
  const N = opts.rings || 30, sx = 1.75, step = Math.max(W, H) / N * 0.6;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  let s = `<rect width="${W}" height="${H}" fill="${bg}"/>`;
  const paths = [];
  for (let k = 2; k <= N; k++) {
    const r = k * step; let d = '';
    for (let t = 0; t <= 180; t++) {
      const th = t / 180 * Math.PI * 2;
      let m = 0; harm.forEach(h => m += h.a * Math.sin(h.j * th + h.ph + k * h.dr));
      const rr = r * (1 + m * (0.5 + k / N));
      const x = rr * Math.cos(th) * sx, y = rr * Math.sin(th);
      d += (t ? 'L' : 'M') + r1(cx + x * cr - y * sr) + ' ' + r1(cy + x * sr + y * cr);
    }
    paths.push([k, d]);
  }
  for (let q = paths.length - 1; q >= 0; q--) { const [k, d] = paths[q]; s += `<path d="${d}Z" fill="${k % 2 ? mixHex(c1, .93 - (k / N) * .05) : mixHex(c1, .86 - (k / N) * .05)}" stroke="none"/>`; }
  paths.forEach(([k, d]) => { const col = mixHex(c1, (k / N) * 0.5); s += `<path class="ring" d="${d}Z" fill="none" stroke="${k % 5 === 0 ? mixHex(c1, -.15) : col}" stroke-width="${k % 5 === 0 ? 2.2 : 1.1}" opacity="${k % 5 === 0 ? .95 : .75}"/>`; });
  // knots
  [[p(13), p(17)], [p(19), p(23)]].forEach(([a, b], n) => {
    const kx = W * (n ? .82 - a * .1 : .12 + a * .1), ky = H * (.2 + b * .6);
    for (let i = 1; i <= 5; i++) s += `<ellipse cx="${r1(kx)}" cy="${r1(ky)}" rx="${i * 5.5}" ry="${i * 3}" transform="rotate(${r1(rot * 57)} ${r1(kx)} ${r1(ky)})" fill="${i === 1 ? c1 : 'none'}" stroke="${c1}" stroke-width="${i === 5 ? 1.8 : 1}" opacity=".75"/>`;
  });
  if (opts.medal !== false) {
    const R = Math.min(W, H) * (opts.medalR || .2);
    s += `<circle cx="${r1(cx + 5)}" cy="${r1(cy + 5)}" r="${r1(R)}" fill="#1E1A15"/><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}" fill="#FFFFFF" stroke="#1E1A15" stroke-width="3.5"/>`;
    const gs = R * 1.3;
    s += `<g transform="translate(${r1(cx - gs / 2)} ${r1(cy - gs / 2)})">${glyph(key, r1(gs), c1, 3.6)}</g>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${opts.label || 'Grain artwork'}" style="display:block">${s}</svg>`;
}
const FNAME = {N1: "Worry", N2: "Temper", N3: "Low moods", N4: "Shyness", N5: "Cravings", N6: "Pressure", E1: "Friendliness", E2: "Love of crowds", E3: "Leadership", E4: "Pace", E5: "Thrill-seeking", E6: "Cheerfulness", O1: "Imagination", O2: "Love of beauty", O3: "Emotional depth", O4: "Love of variety", O5: "Love of ideas", A1: "Trust", A2: "Honesty", A3: "Helpfulness", A4: "Peacekeeping", A5: "Modesty", A6: "Compassion", C1: "Confidence", C2: "Tidiness", C3: "Reliability", C4: "Ambition", C5: "Self-control", C6: "Carefulness"};
const FORDER = ORDER.flatMap(d => Object.keys(FNAME).filter(f => f[0] === d));
function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
