(() => {
  const T = window.TWO, CFG = window.TWO_CONFIG, app = document.getElementById('app'), topAct = document.getElementById('topAct');
  const HOME = location.pathname.replace(/two\/?(index\.html)?$/, ''), GRAIN = location.origin + HOME, HERE = location.origin + location.pathname.replace(/index\.html$/, '');
  const toast = m => { const t = document.getElementById('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2800); };
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

  /* ---------- who ---------- */
  function type(dom) {
    const s = ORDER.map(d => ({ d, v: dom[d] - 50 })).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
    if (Math.abs(s[0].v) < 9) return { key: 'BAL', name: 'The Balancer' };
    const k1 = s[0].d + (s[0].v > 0 ? 'H' : 'L'), k2 = s[1].d + (s[1].v > 0 ? 'H' : 'L');
    return { key: k1, name: 'The ' + (Math.abs(s[1].v) >= 7 ? ARCH[k2][1] + ' ' : '') + ARCH[k1][0] };
  }
  /* ---------- choosing what matters for this pair ---------- */
  function read(a, b) {
    const rows = Object.keys(T.topics).map(f => {
      const t = T.topics[f], x = a.facets[f], y = b.facets[f], d = Math.abs(x - y); let kind, s;
      if (Math.min(x, y) >= 60 && d < 25) { kind = 'hi'; s = (Math.min(x, y) - 45) / 55 * .85; }
      else if (Math.max(x, y) <= 40 && d < 25) { kind = 'lo'; s = (55 - Math.max(x, y)) / 55 * .85; }
      else { kind = 'gap'; s = d / 100 * 1.25; }
      return { f, kind, d, s: s * t.w, hi: x >= y ? 'a' : 'b' };
    }).sort((p, q) => q.s - p.s);
    const pick = []; for (const r of rows) { if (pick.length === 5) break; if (r.kind === 'gap' && r.d < 18) continue; if (r.kind === 'gap' && pick.filter(p => p.kind === 'gap').length === 4 && rows.some(q => q.kind !== 'gap' && q.s > .2 && !pick.includes(q))) continue; pick.push(r); }
    for (const r of rows) { if (pick.length === 5) break; if (!pick.includes(r)) pick.push(Object.assign(r, { mild: true })); }
    const gifts = []; for (const f in T.gifts) { const x = a.facets[f], y = b.facets[f], g = T.gifts[f]; if (g[0] && Math.min(x, y) >= 60) gifts.push({ s: Math.min(x, y) - 50, t: g[0], f }); else if (g[1] && Math.abs(x - y) >= 30) gifts.push({ s: Math.abs(x - y) * .55, t: g[1], f, hi: x >= y ? 'a' : 'b' }); }
    for (const f in T.giftsLow) if (Math.max(a.facets[f], b.facets[f]) <= 40) gifts.push({ s: 50 - Math.max(a.facets[f], b.facets[f]), t: T.giftsLow[f], f });
    gifts.sort((p, q) => q.s - p.s); const seen = {}, g3 = gifts.filter(g => (seen[g.f] ? 0 : seen[g.f] = 1)).slice(0, 3);
    if (!g3.length) g3.push({ t: 'You are both close to the middle on most things. That is rarer than it sounds, and it makes you easy to live with: neither of you pulls hard in one direction.' });
    return { rows, pick, gifts: g3 };
  }
  function badDay(p) {
    const out = []; for (const f in T.bad) { const v = p.facets[f], g = v >= 60 ? T.bad[f][0] : v <= 40 ? T.bad[f][1] : null; if (g) out.push({ s: Math.abs(v - 50), g }); }
    out.sort((x, y) => y.s - x.s); const r = out.slice(0, 3).map(x => x.g); if (r.length < 2) r.push(['Hard to read, because nothing looks extreme', 'Ask "out of ten, how is today?" and take the number seriously']); return r;
  }

  /* ---------- drawing ---------- */
  function pairArt(a, b, ka, kb) {
    const inner = s => s.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''), W = 520, H = 390;
    const A = inner(grainArt(ka, FORDER.map(f => a.facets[f]), { w: W, h: H, medal: false })), B = inner(grainArt(kb === ka && ka === 'BAL' ? 'OH' : kb, FORDER.map(f => b.facets[f]), { w: W, h: H, medal: false }));
    let seam = `M${W / 2} 0`; for (let y = 0; y <= H; y += 6) seam += `L${(W / 2 + Math.sin(y / 38 + a.facets.O1 / 20) * 26 + Math.sin(y / 17 + b.facets.E1 / 15) * 9).toFixed(1)} ${y}`;
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Two wood grains meeting along a seam, one drawn from each person's answers"><defs><clipPath id="cl"><path d="${seam}L0 ${H}L0 0Z"/></clipPath><clipPath id="cr"><path d="${seam}L${W} ${H}L${W} 0Z"/></clipPath></defs><g clip-path="url(#cl)">${A}</g><g clip-path="url(#cr)">${B}</g><path d="${seam}" fill="none" stroke="#1E1A15" stroke-width="4"/></svg>`;
  }

  /* ---------- the guide ---------- */
  function guide(a, b, opt) {
    const na = a.name || 'Person one', nb = b.name || 'Person two', nm = { a: na, b: nb }, ta = type(a.domains), tb = type(b.domains), R = read(a, b);
    const say = (s, hi) => esc(s).replace(/\{H\}/g, `<strong class="p${hi || 'a'}">${esc(nm[hi || 'a'])}</strong>`).replace(/\{L\}/g, `<strong class="p${hi === 'b' ? 'a' : 'b'}">${esc(nm[hi === 'b' ? 'a' : 'b'])}</strong>`);
    const open = opt.sample || !CFG.checkout || get('grain-two-key') === '1';
    const talk = (r, i) => { const t = T.topics[r.f], c = t[r.kind]; return i > 0 && !open ? `<div class="talk lock"><div><span class="t0">Conversation ${i + 1}</span><h3>${esc(t.name)}</h3></div><span class="fine">In the full guide</span></div>`
      : `<article class="talk"><div><span class="t0">${esc(t.name)}</span><h3>${esc(c[0])}</h3></div>${r.mild ? '<p class="fine">A small difference for you two, but worth naming.</p>' : ''}<p>${say(c[1], r.hi)}</p><div class="try"><b>Try this</b>${say(c[2], r.hi)}</div><p class="ask"><b>Ask each other</b>${say(c[3], r.hi)}</p></article>`; };
    const pos = v => 2 + v * .96, map = r => { const x = pos(a.facets[r.f]), y = pos(b.facets[r.f]), same = Math.abs(x - y) < 6; return `<div class="mr"><span>${esc(FPOLE[r.f][1])}</span><span class="r">${esc(FPOLE[r.f][0])}</span><div class="trk" role="img" aria-label="${esc(FNAME[r.f])}: ${esc(na)} ${a.facets[r.f]} of 100, ${esc(nb)} ${b.facets[r.f]} of 100"><s style="left:${Math.min(x, y)}%;width:${Math.abs(x - y)}%"></s><i class="ia" style="left:${same ? Math.min(x, y) - 1.5 : x}%">${esc(na[0].toUpperCase())}</i><i class="ib" style="left:${same ? Math.max(x, y) + 3 : y}%">${esc(nb[0].toUpperCase())}</i></div></div>`; };
    const bad = (p, n, c) => `<div class="bad ${c}"><h3>When ${esc(n)} is having a bad day</h3><dl>${badDay(p).map(([s, d]) => `<div><dt>${esc(s)}</dt><dd>${esc(d)}.</dd></div>`).join('')}</dl></div>`;
    const order = R.rows.slice().sort((p, q) => q.d - p.d), far = order.filter((r, i) => i < 4 || (i < 8 && r.d >= 15)), near = order.filter(r => !far.includes(r) && r.d < 15);
    document.title = opt.sample ? 'Sample guide: Grain for Two' : `${na} and ${nb}: Grain for Two`;
    topAct.innerHTML = opt.sample ? `<a class="btn" href="${HOME}">Make yours</a>` : `<button class="btn" id="send">Send to ${esc(opt.me === 'a' ? nb : na)}</button>`;
    app.innerHTML = `
    ${opt.sample ? '<p class="fine noprint" style="margin-bottom:22px">This is a sample. Maya and Dev are made up. Everything below is what a real pair gets.</p>' : ''}
    ${!a.name || !b.name ? `<form class="names noprint" id="nf"><input id="n1" maxlength="24" aria-label="First person's name" placeholder="First name" value="${esc(a.name)}"><input id="n2" maxlength="24" aria-label="Second person's name" placeholder="And the other" value="${esc(b.name)}"><button class="btn gh">Use these names</button></form>` : ''}
    <div class="hero"><div><h1><span class="pa">${esc(na)}</span> and <span class="pb">${esc(nb)}</span></h1><p class="lede">${esc(ta.name)} and ${esc(tb.name)}. Two grains, one table.</p></div>
      <figure class="plate">${pairArt(a, b, ta.key, tb.key)}<figcaption>${esc(na)} on the left, ${esc(nb)} on the right. Every ring comes from your own answers, so no other pair has this picture.</figcaption></figure></div>
    <section class="why"><h3>You will not find a score here</h3><p>Most tests for couples end in a percentage. We left it out because it would be made up. Studies of thousands of couples find that how alike two personalities are says almost nothing about how happy they are together. What you do with the differences matters far more, so that is what this guide is about.</p></section>
    <section><h2>What you have going for you</h2><ul class="gift">${R.gifts.map(g => `<li>${say(g.t, g.hi)}</li>`).join('')}</ul></section>
    <section><h2>Where you each sit</h2><p class="sub">Neither end is the good end. Far apart means you will need to explain yourselves. Close together means you will share the same blind spot.</p><div class="map">${far.map(map).join('')}</div>${near.length ? `<p class="sub" style="margin-top:20px">You sit almost side by side on ${near.map(r => FNAME[r.f].toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' and $1')}.</p>` : ''}</section>
    <section><h2>The five conversations you two will keep having</h2><p class="sub">Chosen from sixteen, using both sets of answers. You have probably had at least one of these this month.</p>${R.pick.map(talk).join('')}${open ? '' : payBox(na, nb)}</section>
    ${open ? `<section><h2>Bad-day instructions</h2><p class="sub">Swap these. Correct them. The corrections are the best part.</p><div class="bads">${bad(a, na, '')}${bad(b, nb, 'b2')}</div></section>
    <section class="noprint"><h2>Questions for a long dinner</h2><div class="deck"><div class="qcard" id="qc" aria-live="polite"></div><button class="btn" id="draw">Draw another</button></div></section>
    <section><h2>Five small agreements</h2><div class="agree"><p>Print this, argue about it, cross things out, sign what is left.</p><ol>${R.pick.map(r => `<li><b style="font-family:var(--head)">${esc(T.topics[r.f].name)}.</b> ${say(T.topics[r.f][r.kind][2], r.hi)}</li>`).join('')}</ol><div class="sign"><div>${esc(na)}</div><div>${esc(nb)}</div></div></div></section>` : ''}
    <section><h3>What this cannot tell you</h3><p class="sub" style="margin-top:12px">It cannot tell you whether to stay, marry or leave. It knows 116 answers from each of you, on one day, in one mood. If something here is wrong about you, you are right and the guide is wrong.</p><p class="sub" style="margin-top:12px">And one thing it is not for: if you are ever afraid of how the other person will react, that is not a personality difference. Please talk to someone you trust, or a local helpline.</p>
      <p class="fine" style="margin-top:18px">On similarity: Dyrenforth, Kashy, Donnellan and Lucas (2010), Journal of Personality and Social Psychology, using national samples from three countries. This is a self-reflection tool, not a clinical assessment or therapy.</p></section>
    ${opt.sample ? `<div class="row"><a class="btn" href="${HOME}">Make one for the two of you</a></div>` : `<div class="row noprint"><button class="btn" id="pdf">Print or save as PDF</button><button class="btn gh" id="copy">Copy the link</button>${CFG.checkout ? '' : `<a class="btn gh" href="mailto:${CFG.feedback}?subject=${encodeURIComponent('Grain for Two')}&body=${encodeURIComponent('What it got right:\n\nWhat it got wrong:\n')}">Tell us what it got wrong</a>`}</div><p class="fine" style="margin-top:20px">Your answers live inside this page's link and are not stored by us. Anyone who has the link can read the guide, so share it like you would share a diary.</p>`}
    <section class="noprint" id="deckLink"><h3>The other eleven topics</h3><p class="sub" style="margin-top:12px">This guide picked five topics out of sixteen. The card deck has all sixteen, to read on a phone or print at home. Nine cards are free, the full 48 are $7.</p><div class="row"><a class="btn gh" href="https://sanjukta12.gumroad.com/l/grain-for-two-free" target="_blank" rel="noopener">Get nine free cards</a><a class="btn gh" href="https://sanjukta12.gumroad.com/l/grain-for-two" target="_blank" rel="noopener">See the full deck</a></div></section>`;
    const on = (id, f) => { const e = document.getElementById(id); if (e) e.addEventListener(id === 'nf' ? 'submit' : 'click', f); };
    const deck = Object.values(T.topics).map(t => t.gap[3]).concat(Object.values(T.topics).map(t => t.hi[3]), Object.values(T.topics).map(t => t.lo[3])).filter(q => !/\{/.test(q)); let last = -1;
    const draw = () => { let i; do i = Math.floor(Math.random() * deck.length); while (i === last); last = i; const q = document.getElementById('qc'); if (q) q.textContent = deck[i]; }; if (open) draw(); on('draw', draw);
    on('nf', e => { e.preventDefault(); const x = GrainCode.make(a.facets, document.getElementById('n1').value || a.name), y = GrainCode.make(b.facets, document.getElementById('n2').value || b.name); location.hash = `a=${x}&b=${y}&me=${opt.me}`; });
    const link = HERE + `#a=${a.code}&b=${b.code}`, copy = async () => { try { await navigator.clipboard.writeText(link); toast('Link copied'); } catch (e) { prompt('Copy this link', link); } };
    on('copy', copy); on('pdf', () => print()); on('send', async () => { const d = { title: 'Grain for Two', text: `Our guide is ready. No score, just the five conversations we keep having.`, url: link }; if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share(d); return; } catch (e) { if (e && e.name === 'AbortError') return; } } copy(); });
    on('unlock', unlock);
  }
  function payBox(na, nb) { return `<div class="pay"><h3>Open the rest of ${esc(na)} and ${esc(nb)}</h3><ul><li>The other four conversations, with what to try and what to ask</li><li>Bad-day instructions for each of you</li><li>A deck of ${Object.keys(T.topics).length * 3} dinner questions</li><li>Your five agreements, ready to print and sign</li></ul><p>One payment of ${esc(CFG.price)} for both of you. No subscription.</p><div class="row"><a class="btn" href="${esc(CFG.checkout)}" target="_blank" rel="noopener">Get the full guide, ${esc(CFG.price)}</a></div><div class="key"><label for="lk">Already bought it?</label><input id="lk" placeholder="Paste your key" autocomplete="off"><button class="btn" id="unlock" type="button">Open</button></div></div>`; }
  async function unlock() { const key = document.getElementById('lk').value.trim(); if (!key) { toast('Paste the key from your receipt'); return; } try { const r = await fetch(HOME + 'api/unlock', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key }) }), j = await r.json(); if (j.ok) { put('grain-two-key', '1'); route(); toast('Open. Enjoy it, both of you'); } else toast(j.error || 'That key did not work'); } catch (e) { toast('Could not check the key. Try again in a minute'); } }

  /* ---------- the front door ---------- */
  const SA = { O1: 81, O2: 75, O3: 81, O4: 88, O5: 69, C1: 56, C2: 25, C3: 44, C4: 56, C5: 38, C6: 25, E1: 81, E2: 88, E3: 56, E4: 69, E5: 75, E6: 88, A1: 75, A2: 69, A3: 75, A4: 69, A5: 50, A6: 81, N1: 69, N2: 56, N3: 44, N4: 25, N5: 69, N6: 63 };
  const SB = { O1: 44, O2: 38, O3: 31, O4: 25, O5: 69, C1: 75, C2: 81, C3: 88, C4: 69, C5: 81, C6: 81, E1: 44, E2: 19, E3: 50, E4: 38, E5: 25, E6: 44, A1: 44, A2: 81, A3: 63, A4: 31, A5: 56, A6: 56, N1: 25, N2: 25, N3: 31, N4: 56, N5: 19, N6: 13 };
  const mk = (f, n) => GrainCode.read(GrainCode.make(f, n)), MAYA = mk(SA, 'Maya'), DEV = mk(SB, 'Dev');
  function front() {
    document.title = 'Grain for Two'; topAct.innerHTML = '<a class="btn gh" href="#sample">See a sample</a>';
    app.innerHTML = `<div class="hero"><div><h1>No score. On purpose.</h1><p class="lede">A guide for two people, drawn from both your personalities: the five conversations you will keep having, and how to have them better.</p><div class="row"><a class="btn" href="${HOME}">Start with your half</a><a class="btn gh" href="#sample">See a sample guide</a></div><p class="fine" style="margin-top:20px">About 15 minutes each, on your own phones. No sign-up. ${CFG.checkout ? `Part of it is free, the full guide is ${esc(CFG.price)} for both of you.` : 'Free while it is new.'}</p></div>
      <figure class="plate">${pairArt(MAYA, DEV, type(MAYA.domains).key, type(DEV.domains).key)}<figcaption>Two people, two grains, one seam. Yours will look different.</figcaption></figure></div>
    <section><h2>How it works</h2><div class="three"><div><b>You answer</b>116 plain statements about you. Your progress saves if you stop.</div><div><b>They answer</b>Send them your link. They do the same on their own, without seeing your answers first.</div><div><b>You read it together</b>One guide opens for both of you. Bring snacks.</div></div></section>
    <section><h2>What a page sounds like</h2><article class="talk"><div><span class="t0">Weekends and people</span><h3>${esc(T.topics.E2.gap[0])}</h3></div><p>${esc(T.topics.E2.gap[1]).replace(/\{H\}/g, '<strong class="pa">Maya</strong>').replace(/\{L\}/g, '<strong class="pb">Dev</strong>')}</p><div class="try"><b>Try this</b>${esc(T.topics.E2.gap[2])}</div></article></section>
    <section class="why"><h3>Why there is no percentage</h3><p>Because it would be made up. Studies of thousands of couples find that how alike two people are says almost nothing about how happy they are. Knowing where you differ, and having something to say when it comes up, is far more useful than being told you are an 84.</p></section>
    <section><h2>Not only for couples</h2><p class="sub">It works for best friends, siblings, housemates and the person you are about to start a company with. Anyone you will have the same small argument with more than once.</p><div class="row"><a class="btn" href="${HOME}">Start with your half</a></div></section>`;
  }
  function half(a) {
    const n = a.name || 'Someone'; document.title = `${n} is waiting: Grain for Two`; topAct.innerHTML = '';
    app.innerHTML = `<div class="hero"><div><h1>${esc(n)} has done their half</h1><p class="lede">Yours takes about 15 minutes. Then one guide opens for both of you.</p><div class="row"><a class="btn" href="${GRAIN}#with=${a.code}">Do my half</a><a class="btn gh" href="#sample">See a sample</a></div><p class="fine" style="margin-top:20px">No sign-up, and no score at the end. ${esc(n)} will only see your results if you send the finished guide back.</p></div><figure class="plate">${grainArt(type(a.domains).key, FORDER.map(f => a.facets[f]), { w: 520, h: 390 })}<figcaption>${esc(n)}'s grain. The other half of the picture is yours.</figcaption></figure></div>`;
  }
  function route() {
    const h = location.hash.replace(/^#/, ''), q = new URLSearchParams(h); scrollTo(0, 0);
    if (h === 'sample') return guide(MAYA, DEV, { sample: true, me: 'a' });
    const a = GrainCode.read(q.get('a')), b = GrainCode.read(q.get('b'));
    if (a && b) return guide(a, b, { me: q.get('me') === 'a' ? 'a' : 'b' }); if (a || b) return half(a || b); front();
  }
  addEventListener('hashchange', route); route();
})();
