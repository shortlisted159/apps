/* AXIOM live: today's board, and a race between two phones. Both need the network; the rest of the app does not. */
(function(){
'use strict';
const $ = s => document.querySelector(s), el = (...a) => AX.el(...a), S = () => AX.state;

/* ---------- today's board ---------- */
AX.board = async (game, score) => {
  const box = $('#board'); if(!box || !window.Relay || !score) return; const turn = AX._bt = (AX._bt || 0) + 1, on = () => turn === AX._bt && $('#resultView').classList.contains('active');
  const draw = (d, sent) => {
    if(!on()) return; box.hidden = false; box.innerHTML = '';
    const rows = d.top.map((x,i) => el('li', x.me ? {class:'me'} : {}, [el('span',{}, `${i+1}. ${x.n}`), el('b',{}, String(x.s))]));
    box.append(el('h2',{}, game === 'axiom-daily' ? "Today's set, everyone" : 'Lightning today, everyone'));
    if(rows.length) box.append(el('ol',{}, rows)); else box.append(el('p',{}, 'Nobody is on the board yet today.'));
    if(sent){ box.append(el('p',{}, d.at > 10 ? `You are number ${d.at} of ${d.players}.` : d.players === 1 ? 'You are first. Send it to someone.' : `You are number ${d.at} of ${d.players} today.`)); return; }
    const name = el('input',{type:'text', maxlength:'14', placeholder:'Your name', 'aria-label':'Name on the board', autocomplete:'nickname'}), go = el('button',{class:'share-button'}, 'Put my score up'), form = el('form',{class:'put'}, [name, go]); name.value = Relay.name();
    form.onsubmit = async e => { e.preventDefault(); go.disabled = true; Relay.name(name.value); try{ draw(await Relay.post(game, score), true); }catch(x){ go.disabled = false; go.textContent = 'Not sent. Try again'; } }; box.append(form);
  };
  try{ const d = await Relay.scores(game), mine = d.top.find(x => x.me); draw(d, (mine && mine.s >= score) || (game === 'axiom-daily' && d.at > 0)); }catch(e){}
};

/* ---------- a live race ---------- */
let line = null, room = '', seat = 0, them = 'Your friend', mine = 0, theirs = 0, playing = false, over = false, dlg = null;
const rival = () => { const r = $('#rival'); r.hidden = !playing; if(!playing) return; const top = Math.max(200, mine, theirs); r.innerHTML = ''; [['You', mine, 'a'], [them, theirs, 'b']].forEach(([n,s,c]) => { const b = el('i',{class:c}); b.style.width = Math.max(2, s / top * 100) + '%'; r.append(el('div',{}, [el('span',{}, n), el('div',{class:'track'}, [b]), el('b',{}, String(s))])); }); };
const show = (...kids) => { if(!dlg){ dlg = el('dialog',{class:'race-dialog', 'aria-label':'Race a friend'}); document.body.append(dlg); dlg.addEventListener('cancel', e => { e.preventDefault(); leave(); }); } dlg.replaceChildren(...kids.filter(Boolean)); if(!dlg.open) dlg.showModal(); };
const btn = (t, f, c) => { const b = el('button',{type:'button', class:c || 'primary-button'}, [el('span',{}, t)]); b.onclick = () => f(b); return b; };
const leave = () => { if(line){ line.close(); line = null; } playing = false; over = false; rival(); if(dlg && dlg.open) dlg.close(); if(/^#race=/.test(location.hash)) history.replaceState(history.state, '', location.pathname + location.search); };
const link = () => location.origin + location.pathname + '#race=' + room;
const wait = () => show(el('h2',{}, 'Waiting for your friend'), el('p',{}, 'Send them this link. When they open it, you both start together on the same sums.'), el('div',{class:'code', 'aria-label':'Room code'}, room), btn('Send the link', async b => { const text = 'Race me on Axiom. Same sums, 60 seconds, right now.'; if(navigator.share && matchMedia('(pointer: coarse)').matches){ try{ await navigator.share({ text, url: link() }); return; }catch(e){ if(e.name === 'AbortError') return; } } try{ await navigator.clipboard.writeText(text + '\n' + link()); b.firstChild.textContent = 'Copied. Paste it to them'; }catch(e){ b.firstChild.textContent = link(); } }), btn('Cancel', leave, 'text-button'));
const go = m => { let n = 3; over = false; mine = theirs = 0; const num = el('div',{class:'code'}, '3'); show(el('h2',{}, `You and ${them}`), num, el('p',{}, 'Same sums. 60 seconds.')); const l = line; const t = setInterval(() => { if(l !== line) return clearInterval(t); if(--n > 0) num.textContent = n; else { clearInterval(t); dlg.close(); playing = true; AX.launchGame('lightning', { seed: m.seed, live: { tick: s => { mine = s; rival(); line && line.send({ t:'score', s }); }, end: s => { mine = s; playing = false; rival(); const b = $('#resultPrimary'); $('#resultShare').hidden = true; b.querySelector('span').textContent = 'Race again'; b.onclick = () => { if(!line) return start(); line.send({ t:'again' }); b.querySelector('span').textContent = 'Waiting for ' + them; }; if(!over){ $('#resultTitle').textContent = 'Time.'; $('#resultCopy').textContent = `${them} is still going.`; } line && line.send({ t:'score', s, done:true }); } } }); rival(); } }, m.in / 3.5); };
const heard = m => {
  if(m.t === 'you') seat = m.seat;
  if(m.t === 'who'){ const o = m.who.find(x => x.seat !== seat); if(o) them = o.name === 'Someone' ? 'Your friend' : o.name; else if(!playing) wait(); }
  if(m.t === 'go'){ $('#resultPrimary').onclick = oldPrimary; go(m); }
  if(m.t === 'them'){ theirs = m.s; if(playing) rival(); }
  if(m.t === 'again' && m.seat !== seat && $('#resultView').classList.contains('active')) $('#resultCopy').textContent = `${them} wants to race again.`;
  if(m.t === 'end'){ over = true; const a = m.s.find(x => x.seat === seat).s, b = m.s.find(x => x.seat !== seat).s; $('#resultTitle').textContent = a > b ? 'You won.' : a === b ? 'A draw.' : `${them} won.`; $('#resultCopy').textContent = `You ${a}, ${them} ${b}. Same sums, same 60 seconds.`; if(a > b && AX.confettiBurst) AX.confettiBurst(); }
  if(m.t === 'gone'){ if(playing){ them += ' (left)'; rival(); } else if(dlg && dlg.open) wait(); else if($('#resultView').classList.contains('active') && line){ $('#resultCopy').textContent += ` ${them} has left.`; leave(); } }
  if(m.t === 'closed'){ line = null; if(playing) return; if(dlg && dlg.open) show(el('h2',{}, 'That did not connect'), el('p',{}, 'The room may be full, or the connection dropped.'), btn('Make a new room', () => start()), btn('Close', leave, 'text-button')); }
};
let oldPrimary = null;
const start = code => { oldPrimary = oldPrimary || $('#resultPrimary').onclick; if(line) line.close(); room = code || Relay.code(5); them = 'Your friend'; show(el('h2',{}, 'Connecting')); line = Relay.race(room, heard); Relay.hit('share'); };
const ask = code => { const name = el('input',{type:'text', maxlength:'14', placeholder:'Your name', 'aria-label':'Your name', autocomplete:'nickname'}); name.value = Relay.name(); const f = el('form',{}, [el('h2',{}, code ? 'You are invited to a race' : 'Race a friend, live'), el('p',{}, 'Two phones, the same sums, 60 seconds. You see their score move while you play.'), name, el('button',{class:'primary-button'}, [el('span',{}, code ? 'Join the race' : 'Make a room')])]); f.onsubmit = e => { e.preventDefault(); Relay.name(name.value); start(code); }; show(f, btn('Not now', leave, 'text-button')); };
addEventListener('DOMContentLoaded', () => {
  const b = $('#raceButton'); if(!window.Relay || !('WebSocket' in window)){ b.hidden = true; return; } b.onclick = () => ask();
  const m = () => { const c = /^#race=([A-HJ-NP-Z2-9]{5})$/i.exec(location.hash); if(c && !line) ask(c[1].toUpperCase()); }; m(); addEventListener('hashchange', m); $('#exitGame').addEventListener('click', () => { if(line) leave(); }); $('#resultHomeButton').addEventListener('click', () => { if(line) leave(); });
});
})();
