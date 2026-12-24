/* The body map, front and back. Each part belongs to a muscle group:
   0 back, 1 arms, 2 shoulders, 3 chest, 4 legs, 5 core. Cardio and agility are the two signs beside them. */
(function(){
'use strict';
const r = (x, y, w, h, rx, turn) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"${turn ? ` transform="rotate(${turn} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
const p = d => `<path d="${d}"/>`, flip = s => `<g transform="translate(100 0) scale(-1 1)">${s}</g>`, both = s => s + flip(s);
const g = (n, s) => `<g data-g="${n}">${s}</g>`;
const arms = both(r(14.5, 47, 11, 31, 5.5, 9) + r(9, 80, 9, 30, 4.5, 7)), hands = both('<circle cx="10.5" cy="116" r="4.6"/>');
const shoulders = both(p('M33 33C24 32 18 37 17.500 46C22 47.500 28 46 33 41Z')), head = '<circle cx="50" cy="13" r="10.500"/>' + r(45.500, 24, 9, 7, 2), feet = both(p('M36.500 196h10v4a2.500 2.500 0 0 1-2.500 2.500h-10.500a2 2 0 0 1-1.500-3.300Z'));
const FRONT = `<g class="n">${head}${hands}${feet}${p('M35 96H65L63.500 107 52 112H48L36.500 107Z')}</g>`
  + g(2, shoulders) + g(3, both(p('M35 33H49V54C43 57.500 37 56 34.500 50Z'))) + g(1, arms)
  + g(5, both(r(41, 60, 8, 9, 2.5) + r(41, 71, 8, 9, 2.5) + r(41.500, 82, 7.500, 11, 2.5) + p('M34.500 58C37 60 38.500 61 38.800 62V93H35.500C37 80 36.500 68 34.500 58Z')))
  + g(4, both(p('M35.500 109.500 48.500 114.500 47.500 150C44 153 39 153 36.500 150C34 136 33.500 122 35.500 109.500Z') + p('M37 155.500C41 157.500 44 157.500 47 155.500C48.500 168 47 182 45.500 194H38.500C36 182 35 168 37 155.500Z')));
const BACK = `<g class="n">${head}${hands}${feet}</g>`
  + g(2, shoulders) + g(0, both(p('M41 30.500H49V50L35 44.500V34Z') + p('M35 47.500 49 53V80L44 88C38 78 35 62 35 47.500Z') + p('M44.800 90.500 49 84V95H42.500Z')))
  + g(1, arms) + g(4, both(p('M36.500 98H49V113C44 118 37 117 34.500 112Z') + p('M34.800 116.500C39 120 44 120 48.500 117.500L47.500 150C44 153 39 153 36.500 150C34.500 139 34 128 34.800 116.500Z') + p('M37 155.500C41 157.500 44 157.500 47 155.500C49 164 47.500 182 45.500 194H38.500C36 182 34 166 37 155.500Z')));
const SIGN = { 6: 'M12 20.500C5 15.500 2.500 12 2.500 8.300A4.800 4.800 0 0 1 12 6.500A4.800 4.800 0 0 1 21.500 8.300C21.500 12 19 15.500 12 20.500Z', 7: 'M13.500 2 4.500 13.500H11L9.500 22 19.500 9.800H12.800Z' };
const names = m => Moves.MUSCLES.filter((_, i) => m.includes(i));
/* hits: groups worked. aims: groups still on the list. Both are strings of group numbers. */
window.Body = {
  names,
  draw(hits, aims = ''){
    const css = n => hits.includes(n) ? 'hit' : aims.includes(n) ? 'aim' : 'off';
    const paint = svg => svg.replace(/data-g="(\d)"/g, (_, n) => `class="${css(n)}"`);
    const says = (hits ? 'Worked: ' + names(hits).join(', ') + '. ' : '') + (names(aims).some(n => !names(hits).includes(n)) ? 'To work: ' + names(aims).filter(n => !names(hits).includes(n)).join(', ') + '.' : '');
    return `<div class="figure" role="img" aria-label="${says || 'No muscle groups yet'}"><svg viewBox="4 0 92 204">${paint(FRONT)}</svg><svg viewBox="4 0 92 204">${paint(BACK)}</svg>`
      + `<div class="signs">${[6, 7].map(n => `<svg viewBox="0 0 24 24" class="${css(String(n))}"><path d="${SIGN[n]}"/></svg>`).join('')}</div></div>`;
  }
};
})();
