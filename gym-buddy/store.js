/* Saving. Every change is written twice on the phone: localStorage at once, then IndexedDB. If one copy is lost, the other brings it back.
   Nothing is ever sent anywhere. */
(function () {
'use strict';
const KEY = 'gym-buddy-2', DB = 'gym-buddy-2', readLocal = () => { try { return Plan.clean(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } };
const db = new Promise((yes, no) => { try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => yes(r.result); r.onerror = r.onblocked = () => no(new Error('no database')); } catch (e) { no(e); } }); db.catch(() => {});
const idb = (mode, run) => db.then(d => new Promise((yes, no) => { const t = d.transaction('kv', mode), r = run(t.objectStore('kv')); t.oncomplete = () => yes(r.result); t.onerror = t.onabort = () => no(t.error); }));
const Store = window.Store = { state: null,
  async load() { const a = readLocal(), b = await Promise.race([idb('readonly', s => s.get('state')).then(Plan.clean).catch(() => null), new Promise(r => setTimeout(r, 2000, null))]); const best = a && b ? (b.rev > a.rev ? b : a) : a ?? b; Store.state = best ?? Plan.fresh(); if (best && (!a || !b || a.rev !== b.rev)) Store.write(); return Store.state; },
  save() { Store.state.rev++; Store.state.at = Date.now(); return Store.write(); },
  write() { const text = JSON.stringify(Store.state); let ok = false; try { localStorage.setItem(KEY, text); ok = localStorage.getItem(KEY) === text; } catch {} return idb('readwrite', s => s.put(JSON.parse(text), 'state')).then(() => true, () => false).then(two => { if (!ok && !two) Store.onfail?.(); return ok || two; }); },
  keep: async () => { try { return await navigator.storage.persisted() || await navigator.storage.persist(); } catch { return false; } },
  file() { const day = new Date().toLocaleDateString('en-CA'); return new File([JSON.stringify({ app: 'gym-buddy', saved: day, state: Store.state })], `gym-buddy-${day}.json`, { type: 'application/json' }); },
  read(text) { const o = JSON.parse(text), s = Plan.clean(o?.state ?? o); if (!s || !s.people.length) throw new Error('not a backup'); return s; } };
addEventListener('storage', e => { if (e.key !== KEY) return; const s = readLocal(); if (s && s.rev > Store.state.rev) { Store.state = s; Store.onchange?.(); } });
})();
