/* A person's 29 scores and first name as a short code that lives after the # in a link, so it is never sent to a server. */
const GrainCode = (() => {
  const DOM = ['O', 'C', 'E', 'A', 'N'], KEYS = DOM.flatMap(d => [1, 2, 3, 4, 5, 6].filter(n => d !== 'O' || n < 6).map(n => d + n));   // the 29 traits, always in this order
  return {
  make(facets, name) {
    const lv = KEYS.map(f => Math.max(0, Math.min(16, Math.round((facets[f] == null ? 50 : facets[f]) / 6.25))).toString(36)).join('');
    const n = btoa(unescape(encodeURIComponent(String(name || '').trim().slice(0, 24)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return '1' + lv + n;
  },
  read(code) {
    const m = /^1([0-9a-g]{29})([A-Za-z0-9_-]*)$/.exec(String(code || '')); if (!m) return null;
    let name = ''; try { name = decodeURIComponent(escape(atob(m[2].replace(/-/g, '+').replace(/_/g, '/')))).replace(/[<>]/g, '').slice(0, 24); } catch (e) {}
    const facets = {}; KEYS.forEach((f, i) => facets[f] = Math.round(parseInt(m[1][i], 36) * 6.25));
    const domains = {}; DOM.forEach(d => { const fs = KEYS.filter(f => f[0] === d); domains[d] = Math.round(fs.reduce((a, f) => a + facets[f], 0) / fs.length); });
    return { code, name, facets, domains };
  }
  };
})();
