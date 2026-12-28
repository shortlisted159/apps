(() => {
'use strict';
const $ = id => document.getElementById(id), STARS = window.STARS, CONS = window.CONS, YEAR = 365.25 * 864e5, NOW = new Date();
const MON = 'January February March April May June July August September October November December'.split(' ');
const fDate = d => `${d.getDate()} ${MON[d.getMonth()]} ${d.getFullYear()}`, fMon = d => `${MON[d.getMonth()]} ${d.getFullYear()}`;
// Distances are only known so well. Near stars are good to a month or so, far ones to a year at best.
const about = (birth, s) => { const d = new Date(+birth + s.ly * YEAR); return s.ly < 22 ? fMon(d) : String(d.getFullYear()); };
const ly = s => s.ly < 20 ? s.ly.toFixed(1) : String(Math.round(s.ly));
const big = n => { for (const [v, w] of [[1e12, 'trillion'], [1e9, 'billion'], [1e6, 'million']]) if (n >= v) return (n / v).toFixed(n / v >= 100 ? 0 : 1) + ' ' + w; return Math.round(n).toLocaleString('en-GB'); };

/* one palette for each kind of star, picked by its real temperature */
const PAL = [
  [3950, { k: 'red', bg: '#2C1140', ring: '#6B2C66', star: '#FF5A36', g1: '#FF8147', g2: '#8E2B4F', land: '#14071F', land2: '#4B1A48', ink: '#FFE6C7', pg: '#1D0A2A', ac: '#FF7A4A', ai: '#1D0A2A' }],
  [5300, { k: 'orange', bg: '#F4B24B', ring: '#D98A2B', star: '#D8431A', g1: '#EE6F2B', g2: '#F79A3C', land: '#571B2B', land2: '#A33A2B', ink: '#FFEBCB', pg: '#4A1624', ac: '#F4B24B', ai: '#3B0F1B', dark: '#3B0F1B' }],
  [6600, { k: 'yellow', bg: '#0E6B6B', ring: '#4DA197', star: '#FFD04A', g1: '#F2B33A', g2: '#2D8A7F', land: '#06343C', land2: '#0A4F57', ink: '#FFF3D1', pg: '#06343C', ac: '#FFD04A', ai: '#06343C' }],
  [8900, { k: 'white', bg: '#86C8DC', ring: '#4E9CBB', star: '#FFFDF1', g1: '#E3F4F6', g2: '#A9DAE6', land: '#16375F', land2: '#33719F', ink: '#FFFDF1', pg: '#16375F', ac: '#A9DAE6', ai: '#0F2A4A', dark: '#0F2A4A' }],
  [1e9, { k: 'blue-white', bg: '#18277A', ring: '#4A5FC4', star: '#DCEBFF', g1: '#A9C6FF', g2: '#3F57BE', land: '#D9473C', land2: '#F2745A', ink: '#FFF4E6', pg: '#111C5C', ac: '#FF8A6B', ai: '#111C5C' }]];
const pal = s => PAL.find(p => s.t < p[0])[1];
const KIND = { red: 'Red', orange: 'Orange', yellow: 'Yellow', white: 'White', 'blue-white': 'Blue-white' };
const seeded = str => { let a = 2166136261; for (const c of str) { a ^= c.charCodeAt(0); a = Math.imul(a, 16777619); } return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const hill = (r, y, h, n, W, H) => { let d = `M0 ${H}V${y}`, x = 0; const w = W / n; for (let i = 0; i < n; i++) { const y2 = y + (r() - .5) * h; d += `C${x + w * .4} ${y - h * r() * .7} ${x + w * .6} ${y2 - h * r() * .5} ${x + w} ${y2}`; x += w; y = y2; } return d + `V${H}Z`; };
const mc = document.createElement('canvas').getContext('2d'), fit = (t, w, top, wt = 700) => { let z = top; do { mc.font = `${wt} ${z}px Josefin,Jost,sans-serif`; z -= 3; } while (mc.measureText(t).width > w && z > 40); return z + 3; };

/* ---------- the poster ---------- */
function poster(c, css) {
  const s = c.star, P = pal(s), r = seeded(s.n), W = 1080, H = 1350, up = P.dark || P.ink, ex = 128, ey = 1010, sx = 742, sy = 400;
  // true to scale: whatever the star's size is, our Sun is drawn at the same scale beside it
  const R = s.r >= 1 ? 176 + 88 * Math.log10(s.r) : Math.max(15, 176 * Math.pow(s.r, .42)), sun = R / s.r, dist = Math.hypot(sx - ex, sy - ey) - R - 6, n = Math.floor(c.age);
  let o = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Poster of ${s.n}">${css ? `<style>${css}</style>` : ''}<rect width="${W}" height="${H}" fill="${P.bg}"/>`;
  for (let i = 0; i < 90; i++) { const q = r() * r() * 3 + .8; o += `<circle cx="${(r() * W).toFixed(0)}" cy="${(r() * 900).toFixed(0)}" r="${q.toFixed(1)}" fill="${up}" opacity="${(.25 + r() * .6).toFixed(2)}"/>`; }
  o += `<g fill="none" stroke="${P.ring}">`; for (let i = 1; i <= n; i++) o += `<circle cx="${ex}" cy="${ey}" r="${(dist * i / Math.max(1, c.age)).toFixed(1)}" stroke-width="${i % 10 ? (n > 60 ? 1.3 : 2) : 4.5}"/>`; o += '</g>';
  o += `<circle cx="${sx}" cy="${sy}" r="${(R * 1.34).toFixed(1)}" fill="${P.g2}"/><circle cx="${sx}" cy="${sy}" r="${(R * 1.16).toFixed(1)}" fill="${P.g1}"/><circle cx="${sx}" cy="${sy}" r="${R.toFixed(1)}" fill="${P.star}"/>`;
  const lab = (x, y, t, a = 'middle') => `<text x="${x.toFixed(0)}" y="${y.toFixed(0)}" text-anchor="${a}" font-family="Jost,sans-serif" font-size="27" font-weight="500" fill="${up}">${t}</text>`;
  if (s.r > 1.16) { const q = Math.max(3.5, sun), x = Math.min(W - 90, sx + R * .98 + q), y = Math.min(870, sy + R * 1.12 + q); o += `<circle cx="${x}" cy="${y}" r="${q}" fill="${P.k === 'yellow' ? '#FFF3D1' : '#FFD04A'}"/>` + lab(Math.min(W - 74, x), y + q + 32, 'our Sun'); }
  else if (s.r < .86) { const y = sun > 330 ? sy + 250 : sy + sun + 36; o += `<circle cx="${sx}" cy="${sy}" r="${sun.toFixed(1)}" fill="none" stroke="${up}" stroke-width="3" stroke-dasharray="3 12" stroke-linecap="round"/>`; o += s.r < .05 ? lab(sx, sy + 90, 'our Sun would be wider than this poster') : sun > 330 ? lab(sx, sy + R * 1.34 + 44, 'dotted line: our Sun') : lab(sx, y, 'dotted line: our Sun'); }
  else o += lab(sx, sy + R * 1.34 + 40, 'the same size as our Sun');
  o += `<path d="${hill(r, 940, 130, 4, W, H)}" fill="${P.land2}"/><path d="${hill(r, 1040, 90, 3, W, H)}" fill="${P.land}"/><circle cx="${ex}" cy="${ey}" r="10" fill="${P.ink}"/>`;
  o += `<g fill="${P.land}" transform="translate(${ex - 22} ${ey - 24})"></g><path d="M0 1080Q540 1010 1080 1080V1350H0Z" fill="${P.land}"/>`;
  // someone on the hill with a telescope, looking up at it
  o += `<g transform="translate(905 1028)" fill="${P.land}"><path d="M-7 0V-62q0-8 8-8h6q8 0 8 8V0zM4-76a13 13 0 1 1 .1 0z"/><path d="M-22-70-66-104l10-13L-10-83z"/><path d="M-32-72-48 2h7l14-62 14 62h7l-18-76z"/></g>`;
  const z = fit(s.n, 920, 168); o += `<text x="76" y="${1184}" font-family="Josefin,Jost,sans-serif" font-weight="700" font-size="${z}" letter-spacing="-2" fill="${P.ink}">${s.n}</text>`;
  const l1 = `${ly(s)} light years away in ${CONS[s.c].n}`, l2 = c.young ? `My light gets there around ${about(c.birth, s)}` : `Light from ${fDate(c.birth)} got here in ${new Date(+c.birth + s.ly * YEAR).getFullYear()}`;
  o += `<g font-family="Jost,sans-serif" fill="${P.ink}" font-size="36"><text x="80" y="1242" font-weight="500">${l1}</text><text x="80" y="1292">${l2}</text></g></svg>`; return o;
}

/* ---------- sky chart ---------- */
function chart(s, P) {
  const c = CONS[s.c]; let o = `<svg viewBox="-4 -4 108 108" role="img" aria-label="Map of ${c.n} with ${s.n} marked"><circle cx="50" cy="50" r="53" fill="${P.ink}" opacity=".1"/><clipPath id="cc"><circle cx="50" cy="50" r="53"/></clipPath><g clip-path="url(#cc)"><g fill="none" stroke="${P.ink}" stroke-width=".7" opacity=".6">`;
  for (const l of c.l) { let d = ''; for (let i = 0; i < l.length; i += 2) d += (i ? 'L' : 'M') + l[i] + ' ' + l[i + 1]; o += `<path d="${d}"/>`; } o += `</g><g fill="${P.ink}">`; for (let i = 0; i < c.s.length; i += 3) o += `<circle cx="${c.s[i]}" cy="${c.s[i + 1]}" r="${Math.max(.45, 2.3 - c.s[i + 2] * .38).toFixed(2)}"/>`;
  const [x, y] = s.q; return o + `</g></g><circle cx="${x}" cy="${y}" r="1.9" fill="${P.ac}"/><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${P.ac}" stroke-width="1.6"/></svg>`;
}
function when(s) { // the time of year it stands highest at about nine in the evening
  const day = (265 + (s.ra - 21) / 24 * 365.25 + 730.5) % 365.25, d = new Date(2027, 0, 1 + day), part = d.getDate() < 11 ? 'early' : d.getDate() < 21 ? 'the middle of' : 'late'; return `${part} ${MON[d.getMonth()]}`;
}
function eyes(s) { return s.m > 14 ? 'Too faint for any backyard telescope. You can only find the patch of sky it sits in.' : s.m > 9 ? 'You need a good telescope to see it.' : s.m > 6.3 ? 'You need binoculars to see it.' : s.m > 4.6 ? 'You can just see it with your own eyes, away from city lights.' : s.m > 2.6 ? 'You can see it with your own eyes on a clear night.' : 'Easy to see with your own eyes, even from a city.'; }
function place(s) { const n = Math.round(90 + s.de), t = Math.round(90 - s.de); return s.de < -35 ? `Best from the south. It never rises if you live north of about ${Math.max(5, n)}° north${n > 28 && n < 40 ? ', so not from Europe' : ''}.` : s.de > 50 ? `Best from the north. It never rises if you live south of about ${t}° south.` : 'You can see it from India, Europe and the Americas.'; }
const size = s => s.r < .05 ? 'About as wide as Earth, but far heavier' : s.r < .86 ? `${s.r < .3 ? 'About ' + Math.round(1 / s.r) + ' of them would fit across our Sun' : Math.round(s.r * 100) + '% as wide as our Sun'}` : s.r <= 1.16 ? 'Almost exactly as wide as our Sun' : `${s.r >= 10 ? Math.round(s.r) : s.r.toFixed(1).replace('.0', '')} times as wide as our Sun`;

/* ---------- the answer ---------- */
function work(birth) {
  const age = (NOW - birth) / YEAR; let i = -1; STARS.forEach((s, k) => { if (s.ly <= age) i = k; }); const young = i < 0; return { birth, age, i, young, star: STARS[Math.max(0, i)], next: STARS[i + 1] || null };
}
const h = (t, a, ...k) => { const n = document.createElement(t); for (const i in a || {}) if (i === 'html') n.innerHTML = a[i]; else if (i.startsWith('on')) n[i] = a[i]; else if (a[i] != null) n.setAttribute(i, a[i]); n.append(...k.flat().filter(x => x != null && x !== false)); return n; };
let cur = null;
const hit = e => { try { window.Relay && Relay.hit(e); } catch (x) {} }; // a count only, never the date
function show(c) {
  cur = c; const s = c.star, P = pal(s), D = document.documentElement.style; [['--pg', P.pg], ['--tx', P.ink], ['--ac', P.ac], ['--ai', P.ai]].forEach(x => D.setProperty(...x)); document.querySelector('meta[name=theme-color]').content = P.pg;
  $('ask').hidden = true; $('res').hidden = false; $('post').innerHTML = poster(c); const T = $('txt'), days = (NOW - c.birth) / 864e5, seen = new Date(NOW - s.ly * YEAR), pass = STARS.slice(0, c.i + 1).reverse(), wait = c.next ? c.next.ly - c.age : 0;
  const waits = wait < .12 ? 'any week now' : wait < 1 ? `in about ${Math.max(2, Math.round(wait * 12))} months` : wait < 1.75 ? 'in a bit over a year' : `in about ${Math.round(wait)} years`;
  T.replaceChildren(
    h('p', { class: 'lead' }, c.young ? `The light that left Earth on ${fDate(c.birth)} has not reached a star yet. The first one in its way is` : `The light that left Earth on ${fDate(c.birth)} has been travelling for ${Math.floor(c.age)} ${Math.floor(c.age) === 1 ? 'year' : 'years'}. The last star it reached is`),
    h('h2', {}, s.n), h('p', { class: 'story' }, s.x),
    h('dl', {}, ...[['Distance', `${ly(s)} light years, which is ${big(s.ly * 9.4607e12)} km`], ['Your light', c.young ? `gets there around ${about(c.birth, s)}` : `got there around ${about(c.birth, s)}`], ['Colour', `${KIND[P.k]}, about ${(Math.round(s.t / 100) * 100 - 273 > 0 ? Math.round((s.t - 273) / 100) * 100 : 0).toLocaleString('en-GB')} °C at the surface`], ['Size', size(s)], ['Planets', s.p ? `${s.p} that we know of` : 'none confirmed yet']].flatMap(([a, b]) => [h('dt', {}, a), h('dd', {}, b)])),
    c.young ? '' : h('p', {}, `If someone there pointed a good enough telescope at us tonight, they would see Earth as it was ${s.ly < 22 ? 'in ' + fMon(seen) : 'around ' + seen.getFullYear()}.`),
    h('h3', {}, 'Where to look'), h('div', { class: 'look' }, h('div', { html: chart(s, P) }), h('div', {}, h('p', {}, `In ${CONS[s.c].n}. It stands highest at about 9 in the evening in ${when(s)}.`), h('p', {}, eyes(s)), h('p', {}, place(s)))),
    c.next ? h('h3', {}, c.young ? 'When it arrives' : 'Next stop') : '', c.next ? h('div', { class: 'next' }, h('p', {}, h('b', {}, c.next.n), `, ${ly(c.next)} light years away. Your light gets there ${waits}, around ${about(c.birth, c.next)}.`), h('button', { type: 'button', onclick: cal }, 'Put it in my calendar')) : '',
    ...(pass.length > 1 ? (() => { const ol = h('ol', {}), fill = n => ol.replaceChildren(...pass.slice(0, n).map(x => h('li', {}, x.n, h('span', {}, about(c.birth, x))))), b = h('button', { class: 'more', type: 'button', onclick: () => { fill(999); b.remove(); } }, `Show all ${pass.length}`); fill(5); return [h('h3', {}, `It has passed ${pass.length} stars on this list`), ol, pass.length > 5 ? b : '']; })() : []),
    h('p', {}, `Meanwhile you have been ${big(days * 2573000)} km round the Sun, and seen up to ${Math.floor(days / 29.53).toLocaleString('en-GB')} full moons.`),
    c.next && !c.young ? h('p', {}, `Everyone born between ${fMon(new Date(NOW - c.next.ly * YEAR))} and ${fMon(new Date(NOW - s.ly * YEAR))} shares ${s.n} with you tonight.`) : '',
    h('div', { class: 'acts' }, h('button', { class: 'btn', type: 'button', id: 'saveCard', onclick: card }, 'Save my poster'), h('button', { class: 'btn q', type: 'button', onclick: link }, 'Send it to someone'), h('button', { class: 'btn q', type: 'button', id: 'again', onclick: back }, 'Another birthday')), h('p', { id: 'toast', role: 'status' }),
    h('p', { class: 'src', html: 'Distances, brightness and positions come from the <a href="https://github.com/astronexus/HYG-Database" target="_blank" rel="noopener">HYG star database</a> by David Nash (CC BY-SA 4.0). Star distances are not known to the day, so dates here say around. The list holds ' + STARS.length + ' stars out to ' + Math.round(STARS[STARS.length - 1].ly) + ' light years.' }));
  scrollTo(0, 0); $('res').focus({ preventScroll: true });
}
const toast = m => { const t = $('toast'); if (!t) return; t.textContent = m; clearTimeout(toast.t); toast.t = setTimeout(() => t.textContent = '', 4500); };
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

/* ---------- save, send, remind ---------- */
const b64 = async u => { const b = await (await fetch(u)).blob(); return new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b); }); };
async function render(c) {
  const [a, j] = await Promise.all([b64('josefin-700.woff2'), b64('jost.woff2')]), svg = poster(c, `@font-face{font-family:Josefin;src:url(${a});font-weight:700}@font-face{font-family:Jost;src:url(${j});font-weight:100 900}`), url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try { const im = new Image(); im.src = url; await im.decode().catch(() => new Promise((y, n) => { im.onload = y; im.onerror = n; })); const v = document.createElement('canvas'); v.width = 1080; v.height = 1350; const g = v.getContext('2d'); g.drawImage(im, 0, 0, 1080, 1350); await new Promise(r => setTimeout(r, 120)); g.drawImage(im, 0, 0, 1080, 1350); return await new Promise(r => v.toBlob(r, 'image/png')); } finally { URL.revokeObjectURL(url); }
}
async function card() { const b = $('saveCard'); b.disabled = true; try { const blob = await render(cur), d = await window.claude.use('downloads'); await d.save({ filename: `birth-star-${cur.star.n.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`, data: blob }); toast('Poster saved.'); hit('share'); } catch (e) { toast(e && e.code === 'declined' ? 'Not saved.' : 'Could not save here. Take a screenshot of the poster instead.'); } finally { b.disabled = false; } }
async function link() {
  const url = location.origin + location.pathname + '#' + iso(cur.birth), t = `The light from my first day ${cur.young ? 'is on its way to' : 'has reached'} ${cur.star.n}. Which star is yours?`;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ title: 'Birth Star', text: t, url }); hit('share'); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(t + ' ' + url); toast('Link copied. It opens on this star, and it does show the birth date.'); hit('share'); } catch (e) { toast('Copying is blocked here. The link is ' + url); }
}
function cal() {
  const n = cur.next, d = new Date(+cur.birth + n.ly * YEAR), f = x => iso(x).replace(/-/g, ''), t = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Birth Star//EN', 'BEGIN:VEVENT', `UID:${f(d)}-${n.n.replace(/\W/g, '')}@birth-star`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${f(d)}`, `DTEND;VALUE=DATE:${f(new Date(+d + 864e5))}`, `SUMMARY:My birthday light reaches ${n.n}`, `DESCRIPTION:Around now the light from the day you were born reaches ${n.n}\\, ${n.ly} light years away in ${CONS[n.c].n}.`, 'BEGIN:VALARM', 'TRIGGER:PT9H', 'ACTION:DISPLAY', 'DESCRIPTION:Look up tonight', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'), a = h('a', { href: URL.createObjectURL(new Blob([t], { type: 'text/calendar' })), download: 'birth-star.ics' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Open the file to add it to your calendar.');
}
function back() { if (history.state && history.state.star) history.back(); else ask(); }
function ask() { $('res').hidden = true; $('ask').hidden = false; ['--pg', '--tx', '--ac', '--ai'].forEach(k => document.documentElement.style.removeProperty(k)); if (location.hash) history.replaceState(null, '', location.pathname); scrollTo(0, 0); $('dob').focus({ preventScroll: true }); }
addEventListener('popstate', () => { if (!$('res').hidden) ask(); });

/* ---------- the first screen ---------- */
{ const r = seeded('home'), P = PAL[2][1]; let o = `<rect width="1600" height="1000" fill="${P.bg}"/>`; for (let i = 0; i < 150; i++) o += `<circle cx="${(r() * 1600).toFixed(0)}" cy="${(r() * 820).toFixed(0)}" r="${(r() * r() * 3 + .7).toFixed(1)}" fill="#FFF3D1" opacity="${(.3 + r() * .6).toFixed(2)}"/>`;
  o += `<circle cx="1120" cy="210" r="150" fill="${P.g2}"/><circle cx="1120" cy="210" r="128" fill="${P.g1}"/><circle cx="1120" cy="210" r="108" fill="${P.star}"/>`; for (let i = 0; i < 12; i++) o += `<circle class="ring" cx="520" cy="800" r="1150" style="--ox:520px;--oy:800px;animation-delay:${(-i * .75).toFixed(2)}s"/>`;
  $('sky').innerHTML = o + `<path d="${hill(r, 640, 130, 5, 1600, 1000)}" fill="${P.land2}"/><path d="${hill(r, 720, 80, 4, 1600, 1000)}" fill="${P.land}"/>`; }
const dob = $('dob'); dob.max = iso(NOW); dob.min = '1905-01-01';
function go(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''), E = t => { $('err').textContent = t; dob.focus(); return false; }; if (!m) return E('Pick a full date: day, month and year.');
  const b = new Date(+m[1], m[2] - 1, +m[3], 12); if (b.getMonth() !== m[2] - 1) return E('That day does not exist. Check the month.'); if (iso(b) > iso(NOW)) return E('That date has not happened yet.'); if (+m[1] < 1905) return E('Pick a year from 1905 on. The star list ends after that.'); $('err').textContent = ''; return b;
}
$('form').addEventListener('submit', e => { e.preventDefault(); const b = go(dob.value); if (!b) return; const c = work(+b > +NOW ? NOW : b); history.pushState({ star: 1 }, ''); (document.fonts ? document.fonts.load('700 100px Josefin').catch(() => 0) : Promise.resolve()).then(() => show(c)); hit('finish'); });
if (/^#\d{4}-\d{2}-\d{2}$/.test(location.hash)) { dob.value = location.hash.slice(1); if (dob.value) { $('intro').textContent = 'Someone found your star and sent it to you. The date is filled in already.'; document.querySelector('#form .btn').textContent = 'Show me my star'; } }
window.BS = { work, STARS, poster, show, render };
})();
