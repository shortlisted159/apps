/* QR Designer: the standee designs. Each one paints its own background and says which lettering suits it. u is the card's scale (1 = 1080 wide). */
(function(){
'use strict';
const T = Math.PI*2;
const box = (g,x,y,w,h,r)=>{ g.beginPath(); g.roundRect(x,y,w,h,r); };
const poly = (g,p)=>{ g.beginPath(); p.forEach((q,i)=> i ? g.lineTo(q[0],q[1]) : g.moveTo(q[0],q[1])); g.closePath(); };
const disc = (g,x,y,r)=>{ g.beginPath(); g.arc(x,y,r,0,T); g.fill(); };
// walk a tile all the way round the edge, turned to face inwards
function round(g,W,H,s,fn){ const a = Math.max(2,Math.round((W-s)/s)), b = Math.max(2,Math.round((H-s)/s)), sx = (W-s)/a, sy = (H-s)/b; let k = 0;
  const at = (x,y,r,sc)=>{ g.save(); g.translate(x,y); g.rotate(r); g.scale(sc,1); fn(k++); g.restore(); };
  for (let i=0;i<a;i++) at(s/2+sx*i, s/2, 0, 1); for (let i=0;i<b;i++) at(W-s/2, s/2+sy*i, T/4, 1); for (let i=0;i<a;i++) at(W-s/2-sx*i, H-s/2, T/2, 1); for (let i=0;i<b;i++) at(s/2, H-s/2-sy*i, -T/4, 1); }
const petal = (g,n,r1,r2,w)=>{ for (let i=0;i<n;i++){ g.save(); g.rotate(i/n*T); g.beginPath(); g.moveTo(0,-r1); g.bezierCurveTo(w,-r1-(r2-r1)*.35,w*.7,-r2*.92,0,-r2); g.bezierCurveTo(-w*.7,-r2*.92,-w,-r1-(r2-r1)*.35,0,-r1); g.fill(); g.restore(); } };

const D = [
{ id:'kolam', name:'Kolam', font:'Yatra', c1:'#7A2415', c2:'#A33A1E', cbg:'#8E2F1C', ink:'#FFF6E8', acc:'#FFF6E8',
  paint(g,W,H,u,C){ g.fillStyle = C.cbg; g.fillRect(0,0,W,H); g.strokeStyle = C.acc; g.fillStyle = C.acc; g.lineWidth = 5*u; g.lineCap = 'round';
    // rice-flour loops: two lines weave round a row of dots
    const s = 58*u, m = 52*u, run = (x0,y0,len,ang)=>{ g.save(); g.translate(x0,y0); g.rotate(ang); const n = Math.round(len/s), st = len/n; for (const q of [1,-1]){ g.beginPath(); for (let i=0;i<=n*18;i++){ const x = i/18*st, y = q*Math.sin(i/18*Math.PI)*24*u; i ? g.lineTo(x,y) : g.moveTo(x,y); } g.stroke(); } for (let i=0;i<n;i++) disc(g,(i+.5)*st,0,5.5*u); g.restore(); };
    run(m+30*u,m,W-2*m-60*u,0); run(W-m,m+30*u,H-2*m-60*u,T/4); run(m+30*u,H-m,W-2*m-60*u,0); run(m,m+30*u,H-2*m-60*u,T/4);
    for (const [x,y] of [[m,m],[W-m,m],[m,H-m],[W-m,H-m]]){ g.save(); g.translate(x,y); for (let i=0;i<4;i++){ g.rotate(T/4); g.beginPath(); g.ellipse(0,-19*u,11*u,18*u,0,0,T); g.stroke(); } disc(g,0,0,5*u); g.restore(); }
    // a lotus of loops over the name
    g.save(); g.translate(W/2,116*u+C.shift*.55); for (let i=-3;i<=3;i++){ g.save(); g.rotate(i*.42); g.beginPath(); g.ellipse(0,-30*u,11*u,27*u,0,0,T); g.stroke(); g.restore(); } g.restore(); } },
{ id:'ajrakh', name:'Indigo print', font:'Fraunces', c1:'#12235A', c2:'#1D3A86', cbg:'#14265E', ink:'#FBF3E2', acc:'#C8361F',
  paint(g,W,H,u,C){ g.fillStyle = C.cbg; g.fillRect(0,0,W,H); const s = 108*u, a = Math.round(W/s), b = Math.round(H/s), sx = W/a, sy = H/b;
    for (let i=0;i<a;i++) for (let j=0;j<b;j++){ g.save(); g.translate((i+.5)*sx,(j+.5)*sy); g.scale(sx/108,sy/108); g.fillStyle = (i+j)%2 ? C.acc : '#0C1840'; g.fillRect(-54,-54,108.6,108.6); g.fillStyle = '#FBF3E2'; petal(g,8,12,48,10); g.fillStyle = (i+j)%2 ? '#0C1840' : C.acc; petal(g,8,20,38,5); g.fillStyle = '#FBF3E2'; disc(g,0,0,11); g.fillStyle = C.cbg; disc(g,0,0,6); g.fillStyle = '#FBF3E2'; for (const [x,y] of [[-54,-54],[54,-54],[54,54],[-54,54]]) disc(g,x,y,9); g.restore(); }
    g.fillStyle = '#FBF3E2'; g.fillRect(sx*.86,sy*.86,W-sx*1.72,H-sy*1.72); g.fillStyle = C.cbg; g.fillRect(sx*.93,sy*.93,W-sx*1.86,H-sy*1.86); } },
{ id:'truck', name:'Truck art', font:'Rammetto', c1:'#0B6B3A', c2:'#B3141E', cbg:'#FFC914', ink:'#B3141E', acc:'#0B6B3A', sh:'#fff',
  paint(g,W,H,u,C){ g.fillStyle = C.acc; g.fillRect(0,0,W,H); const s = 60*u; round(g,W,H,s,k=>{ const c = ['#E3202B','#FFFFFF','#1C4FC4','#FFFFFF'][k%4]; g.fillStyle = c; poly(g,[[-s*.5,s*.42],[0,-s*.42],[s*.5,s*.42]]); g.fill(); g.fillStyle = '#FFC914'; disc(g,0,s*.16,s*.1); });
    g.fillStyle = '#E3202B'; box(g,s,s,W-2*s,H-2*s,30*u); g.fill(); g.fillStyle = '#fff'; box(g,s+11*u,s+11*u,W-2*s-22*u,H-2*s-22*u,22*u); g.fill(); g.fillStyle = C.cbg; box(g,s+19*u,s+19*u,W-2*s-38*u,H-2*s-38*u,16*u); g.fill();
    for (const [x,q] of [[158*u,1],[W-158*u,-1]]){ g.save(); g.translate(x,132*u+C.shift*.6); g.scale(q*.8,.8); g.fillStyle = '#E8397A'; petal(g,9,12*u,56*u,17*u); g.fillStyle = '#fff'; petal(g,9,14*u,38*u,8*u); g.fillStyle = '#FFC914'; disc(g,0,0,15*u); g.fillStyle = '#0B6B3A'; for (const r of [2.2,2.75]){ g.save(); g.rotate(r); g.beginPath(); g.ellipse(0,-78*u,13*u,34*u,0,0,T); g.fill(); g.restore(); } g.restore(); }
    for (const x of [172*u,W-172*u]){ g.save(); g.translate(x,H-150*u-C.shift*.6); g.fillStyle = '#1C4FC4'; petal(g,12,10*u,42*u,9*u); g.fillStyle = '#fff'; disc(g,0,0,13*u); g.restore(); } } },
{ id:'tiles', name:'Floor tiles', font:'Bricolage', c1:'#0D5C63', c2:'#C24E1E', cbg:'#FFF8E7', ink:'#10393D', acc:'#0D5C63',
  paint(g,W,H,u,C){ const s = 135*u, a = Math.round(W/s), b = Math.round(H/s), sx = W/a, sy = H/b; for (let i=0;i<a;i++) for (let j=0;j<b;j++){ g.save(); g.translate(i*sx,j*sy); g.scale(sx/100,sy/100); g.fillStyle = '#F2B441'; g.fillRect(0,0,100.6,100.6); g.fillStyle = C.acc; for (const [x,y] of [[0,0],[100,0],[100,100],[0,100]]){ g.beginPath(); g.moveTo(x,y); g.arc(x,y,48,Math.atan2(50-y,50-x)-T/8,Math.atan2(50-y,50-x)+T/8); g.closePath(); g.fill(); } g.fillStyle = '#FFF8E7'; for (const [x,y] of [[0,0],[100,0],[100,100],[0,100]]){ g.beginPath(); g.moveTo(x,y); g.arc(x,y,30,Math.atan2(50-y,50-x)-T/8,Math.atan2(50-y,50-x)+T/8); g.closePath(); g.fill(); } g.translate(50,50); g.fillStyle = '#C24E1E'; petal(g,4,3,34,15); g.fillStyle = '#FFF8E7'; disc(g,0,0,7); g.restore(); }
    g.fillStyle = C.acc; box(g,sx*.62,sy*.62,W-sx*1.24,H-sy*1.24,34*u); g.fill(); g.fillStyle = C.cbg; box(g,sx*.62+10*u,sy*.62+10*u,W-sx*1.24-20*u,H-sy*1.24-20*u,26*u); g.fill(); } },
{ id:'cinema', name:'Cinema', font:'Limelight', c1:'#6E0F22', c2:'#A8691A', cbg:'#5C0D1E', ink:'#FFE3A3', acc:'#E9A93B',
  paint(g,W,H,u,C){ g.fillStyle = C.cbg; g.fillRect(0,0,W,H); const cx = W/2, cy = 790*u+C.shift; g.save(); g.beginPath(); g.rect(0,0,W,H); g.clip(); g.fillStyle = 'rgba(233,169,59,.2)'; for (let i=0;i<36;i++){ const a = i/36*T, b = a+T/72, R = Math.hypot(W,H); poly(g,[[cx,cy],[cx+Math.cos(a)*R,cy+Math.sin(a)*R],[cx+Math.cos(b)*R,cy+Math.sin(b)*R]]); g.fill(); } g.restore();
    g.fillStyle = C.acc; g.beginPath(); g.rect(0,0,W,H); g.roundRect(58*u,58*u,W-116*u,H-116*u,34*u); g.fill('evenodd'); g.strokeStyle = C.cbg; g.lineWidth = 4*u; box(g,68*u,68*u,W-136*u,H-136*u,28*u); g.strokeStyle = C.acc; g.stroke();
    round(g,W,H,58*u,()=>{ g.fillStyle = '#8A4A0C'; disc(g,0,0,17*u); g.fillStyle = '#FFF6D8'; disc(g,0,0,13*u); g.fillStyle = '#FFFFFF'; disc(g,-4*u,-4*u,5*u); }); } },
{ id:'chai', name:'Chai', font:'Bricolage', c1:'#8A3E12', c2:'#5A2508', cbg:'#F6C58F', ink:'#4A1D06', acc:'#C4611F',
  paint(g,W,H,u,C){ g.fillStyle = C.cbg; g.fillRect(0,0,W,H); const s = 134*u, rows = Math.ceil(H/s)+1, cols = Math.ceil(W/s)+1; for (let j=0;j<rows;j++) for (let i=0;i<cols;i++){ const x = i*s+(j%2?0:s/2)-s*.1, y = j*s+s*.4; if (x>112*u && x<W-112*u && y>90*u && y<H-90*u) continue; g.save(); g.translate(x,y); g.rotate((j*7+i*3)%5*.09-.18); g.scale(u,u); poly(g,[[-24,-38],[24,-38],[17,38],[-17,38]]); g.fillStyle = '#FFF4E3'; g.fill(); poly(g,[[-21,-20],[21,-20],[16,34],[-16,34]]); g.fillStyle = C.acc; g.fill(); g.fillStyle = '#E8964F'; g.fillRect(-21,-24,42,8); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; for (const q of [-9,0,9]){ g.beginPath(); g.moveTo(q*1.1,-12); g.lineTo(q*.85,28); g.stroke(); } g.restore(); }
    g.fillStyle = C.cbg; box(g,92*u,92*u,W-184*u,H-184*u,40*u); g.fill(); g.strokeStyle = C.ink; g.lineWidth = 6*u; g.stroke(); } },
{ id:'banana', name:'Banana leaf', font:'Yatra', c1:'#125B2F', c2:'#0C3F28', cbg:'#1E7A3E', ink:'#FFF9DC', acc:'#4FA64F',
  paint(g,W,H,u,C){ g.fillStyle = C.cbg; g.fillRect(0,0,W,H); g.save(); g.beginPath(); g.rect(0,0,W,H); g.clip(); g.lineWidth = 5*u; for (let y=-W;y<H+W;y+=30*u){ g.strokeStyle = (Math.round(y/(30*u)))%3 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.13)'; g.beginPath(); g.moveTo(W/2,y+W*.42); g.quadraticCurveTo(W*.78,y+W*.3,W,y); g.moveTo(W/2,y+W*.42); g.quadraticCurveTo(W*.22,y+W*.3,0,y); g.stroke(); } g.fillStyle = '#2B8A4A'; poly(g,[[W/2-13*u,0],[W/2+13*u,0],[W/2+7*u,H],[W/2-7*u,H]]); g.fill(); g.restore();
    // marigolds strung along the top
    for (let i=0;i<=14;i++){ const x = i/14*W, y = 34*u+Math.sin(i/14*Math.PI*3)*Math.sin(i/14*Math.PI*3)*34*u; g.save(); g.translate(x,y); g.fillStyle = i%2 ? '#F28C1B' : '#FFC52E'; petal(g,13,6*u,41*u,11*u); g.fillStyle = i%2 ? '#D96C0A' : '#F0A411'; petal(g,9,3*u,24*u,8*u); g.restore(); } } },
{ id:'plain', name:'Big and plain', font:'Bricolage', c1:'#111111', c2:'#111111', cbg:'#FFFFFF', ink:'#111111', acc:'#E5341F',
  paint(g,W,H,u,C){ g.fillStyle = C.cbg; g.fillRect(0,0,W,H); g.fillStyle = C.acc; g.fillRect(0,0,W,66*u); g.fillRect(0,H-66*u,W,66*u); } }
];
window.QRART = D;
/* the counter the card stands on */
window.COUNTER = `<svg viewBox="0 0 1200 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="1200" height="900" fill="#BFDCD2"/><g fill="#B0D1C6">${Array.from({length:13},(_,i)=>`<rect x="${i*100}" width="50" height="640"/>`).join('')}</g><rect y="120" width="1200" height="16" fill="#8A5A34"/><rect y="136" width="1200" height="9" fill="#6A4122"/>
<g><rect x="60" y="28" width="58" height="92" rx="8" fill="#F4F0E4"/><rect x="66" y="58" width="46" height="60" fill="#E2A23A"/><rect x="56" y="16" width="66" height="18" rx="4" fill="#C4432B"/><rect x="140" y="28" width="58" height="92" rx="8" fill="#F4F0E4"/><rect x="146" y="46" width="46" height="72" fill="#8A4A22"/><rect x="136" y="16" width="66" height="18" rx="4" fill="#C4432B"/><rect x="220" y="28" width="58" height="92" rx="8" fill="#F4F0E4"/><rect x="226" y="72" width="46" height="46" fill="#5F8F3E"/><rect x="216" y="16" width="66" height="18" rx="4" fill="#C4432B"/><rect x="980" y="44" width="150" height="26" rx="3" fill="#2E5C8A"/><rect x="968" y="70" width="150" height="24" rx="3" fill="#E2A23A"/><rect x="988" y="94" width="150" height="26" rx="3" fill="#C4432B"/></g>
<rect y="640" width="1200" height="260" fill="#A86B3C"/><rect y="640" width="1200" height="20" fill="#C58A56"/><g stroke="#97602F" stroke-width="3">${[712,770,834].map(y=>`<path d="M0 ${y}H1200"/>`).join('')}</g>
<g transform="translate(110 560)"><path d="M16 60h108l-14 108H30z" fill="#C4633A"/><rect x="8" y="48" width="124" height="22" rx="5" fill="#D9774B"/><g fill="#2F7A45"><path d="M70 52C58 10 20-20-16-14 0 14 34 46 70 52Z"/><path d="M70 52C74 0 108-34 150-36 146 0 112 40 70 52Z"/><path d="M70 52C58 0 66-60 92-88 112-46 98 12 70 52Z" fill="#3E9158"/></g></g>
<g transform="translate(990 626)"><ellipse cx="56" cy="104" rx="76" ry="13" fill="#7B4A22"/><path d="M12 96C12 48 34 30 56 30s44 18 44 66z" fill="#E7B84A"/><path d="M24 90c2-32 12-46 24-50" stroke="#FCE6A6" stroke-width="7" fill="none" stroke-linecap="round"/><rect y="92" width="112" height="14" rx="7" fill="#B98420"/><circle cx="56" cy="24" r="9" fill="#B98420"/></g></svg>`;
})();
