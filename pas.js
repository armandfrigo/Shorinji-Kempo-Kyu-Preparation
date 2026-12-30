// Déplacements vus de dessus. y négatif = vers l'adversaire. Pied : [x, y, angle]. g = pied gauche, d = pied droit.
// Départ : garde gauche. Chaque étape : p pied qui bouge, a arrivée, h hauteur du saut, w poids (0 gauche, 1 droit), t texte.
{
const G0=[-15,-30,20],D0=[17,30,55];
const PAS=[
{n:'Kani ashi, migi',ok:1,ax:'x',s:[{p:'d',a:[55,30,55],w:0,t:'Le pied migi part vers migi.'},{p:'g',a:[23,-30,20],w:.5,t:'Le pied hidari le rejoint : la garde est reconstruite.'}],v:'Le pied extérieur, du côté où tu vas, bouge en premier. Ordre vérifié sur vidéo ; angles et distances approximatifs.'},
{n:'Kani ashi, hidari',ok:1,ax:'x',s:[{p:'g',a:[-53,-30,20],w:1,t:'Le pied hidari part vers hidari.'},{p:'d',a:[-21,30,55],w:.5,t:'Le pied migi le rejoint : la garde est reconstruite.'}],v:'Le pied extérieur, du côté où tu vas, bouge en premier. Ordre vérifié sur vidéo ; angles et distances approximatifs.'},
{n:'Juji ashi',ax:'x',s:[{p:'g',a:[52,-26,25],w:1,t:'Le pied hidari croise devant le pied migi.'},{p:'d',a:[86,30,55],w:.5,t:'Le pied migi se dégage vers migi.'}],v:'le croisement devant, et la version en reculant'},
{n:'Sashikae ashi',ax:'y',s:[{p:'d',a:[4,-66,55],w:0,t:'Le pied arrière croise devant le pied avant.'},{p:'g',a:[-20,-126,20],w:.5,t:'L’autre pied avance : la garde est reconstruite.'}],v:'l’angle du pied croisé'},
{n:'Ushiro kumo ashi',ax:'y',s:[{p:'g',a:[-8,-8,20],w:1,h:12,t:'Le pied avant se lève, le poids passe derrière.'},{p:'2',a:[-8,42,20],b:[17,80,55],w:1,h:20,t:'Petit saut en arrière sur la jambe arrière.'},{p:'g',a:[-15,20,20],w:.5,t:'Le pied avant se pose.'}],v:'la hauteur, et l’ordre des pieds'}
];
const $=i=>document.getElementById(i),E=t=>t*t*(3-2*t),mix=(a,b,k)=>a+(b-a)*k;
let m=0,t=0,run=false,slow=true,mir=false,last=0,raf=0;
const pose=(M,T)=>{let g=[...G0,0],d=[...D0,0],w=.5;for(let i=0;i<M.s.length;i++){const s=M.s[i],k=Math.min(1,Math.max(0,T-i));if(k<=0)break;const kw=E(Math.min(1,k/.35)),km=E(Math.min(1,Math.max(0,(k-.25)/.6))),ke=E(Math.max(0,(k-.8)/.2)),hold=s.w===.5?(s.p==='g'?1:0):s.w;w=mix(mix(w,hold,kw),s.w,ke);
 const lift=Math.sin(Math.PI*km)*(s.h||5),go=(f,a,l)=>f.slice(0,3).map((v,j)=>mix(v,a[j],km)).concat(l);if(s.p==='2'){g=go(g,s.a,lift+12);d=go(d,s.b,lift)}else{const f=s.p==='g'?g:d,up=s.h===12?12*km:lift;const n=go(f,s.a,f[3]>5&&s.h!==12?12*(1-km):up);if(s.p==='g')g=n;else d=n}}return{g,d,w}};
const flip=s=>mir?s.replace(/\b(migi|hidari)\b/g,x=>x==='migi'?'hidari':'migi'):s;
const RC='#d93a22',TC='#0f5257',F=620,VUES={'Biais':[-.62,.85],'Derrière':[0,.78],'Côté':[-1.57,.3],'Dessus':[0,1.5]};
let ya=-.62,pi=.85,body=true;
// contour du pied droit : pointe vers -y, gros orteil du côté intérieur
const FT=[[-6,-15],[-3,-18],[1,-17],[5,-14],[7,-8],[6,0],[5,8],[4,14],[0,17],[-4,14],[-5,8],[-4,0],[-6,-8]];
const draw=()=>{const M=PAS[m],n=M.s.length,i=Math.max(0,Math.min(n-1,Math.ceil(t-.001)-1)),p=pose(M,t),e=pose(M,n),sx=mir?-1:1;
 const f3=f=>[f[0]*sx,f[1],f[3],f[2]*sx],g=f3(p.g),d=f3(p.d),all=[f3(G0.concat(0)),f3(D0.concat(0)),f3(e.g),f3(e.d)];
 const cx=(Math.min(...all.map(q=>q[0]))+Math.max(...all.map(q=>q[0])))/2,cy=(Math.min(...all.map(q=>q[1]))+Math.max(...all.map(q=>q[1])))/2;
 const ca=Math.cos(ya),sa=Math.sin(ya),ce=Math.cos(pi),se=Math.sin(pi);
 const pr=(x,y,z=0)=>{x-=cx;y-=cy;const X=ca*x-sa*y,Y=sa*x+ca*y,D=Y*ce+z*se,k=F/(F-D);return[X*k,(Y*se-z*ce)*k,k,D]};
 const pt=(x,y,z)=>pr(x,y,z).slice(0,2).map(v=>v.toFixed(1)).join(' '),poly=(P,a)=>`<path d="M${P.join('L')}Z" ${a}/>`;
 /* sol : dalles en perspective, repères au sol */
 let o='',R=130;for(let u=-3;u<3;u++)for(let v=-3;v<3;v++){const x=cx+u*55,y=cy+v*55;o+=poly([pt(x,y),pt(x+55,y),pt(x+55,y+55),pt(x,y+55)],`fill="${(u+v)&1?'#a3ad66':'#96a158'}"`)}
 for(const[w,x,y]of[['mae',0,-R],['ushiro',0,R],['migi',R,0],['hidari',-R,0]]){const q=pr(cx+x,cy+y);o+=`<text x="${q[0]}" y="${q[1]+5}" text-anchor="middle" font-size="${(15*q[2]).toFixed(1)}" font-weight="900" fill="#26300c">${w}</text>`}
 const loc=(f,x,y,left)=>{const r=f[3]*Math.PI/180,X=(left?-x:x)*1.5,Y=y*1.5;return[f[0]+X*Math.cos(r)-Y*Math.sin(r),f[1]+X*Math.sin(r)+Y*Math.cos(r)]};
 const out=(f,z,left)=>FT.map(q=>pt(...loc(f,q[0],q[1],left),z));
 const L=!mir; // le pied g des données est hidari, sauf en garde inversée
 o+=poly(out(all[0],0,L),'fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"')+poly(out(all[1],0,!L),'fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"');
 const disc=(f,k)=>{const P=[];for(let q=0;q<24;q++)P.push(pt(f[0]+30*Math.cos(q*.262),f[1]+30*Math.sin(q*.262)));return poly(P,`fill="#fff" opacity="${(.08+.6*k).toFixed(2)}"`)};
 o+=disc(g,1-p.w)+disc(d,p.w);for(const[f,l]of[[g,L],[d,!L]])o+=poly(out(f,0,l),`fill="#1c2408" opacity="${f[2]>.5?.45:.3}" transform="translate(2 3)"`);
 const mv=t>0&&t<n?M.s[i].p:'',parts=[];
 const foot=(f,l,k)=>{const c=l?RC:TC,dk=l?'#8f2212':'#062e31',on=mv===k||mv==='2',z=f[2],a=loc(f,0,9,l);let s='';for(let h=0;h<=6;h+=1.5)s+=poly(out(f,z+h,l),`fill="${h<6?dk:c}" ${h<6?'':`stroke="#fff" stroke-width="${on?3:1.2}" stroke-linejoin="round"`}`);parts.push([pr(f[0],f[1],z)[3]+(pi<.4?0:22),s]);return a};
 const ag=foot(g,L,'g'),ad=foot(d,!L,'d');
 if(body&&pi<1.25){const mx=mix(g[0],d[0],p.w*.5+.25),my=mix(g[1],d[1],p.w*.5+.25),r=38*sx*Math.PI/180,ux=Math.cos(r),uy=Math.sin(r),fx=Math.sin(r),fy=-Math.cos(r),hz=82+Math.min(g[2],d[2]);
  const limb=(P,w,c,ed)=>{const q=P.map(v=>pr(...v)),k=q.reduce((s,v)=>s+v[2],0)/q.length,D=q.map(v=>v[0].toFixed(1)+' '+v[1].toFixed(1)).join('L');return[q.reduce((s,v)=>s+v[3],0)/q.length,`<path d="M${D}" fill="none" stroke="${ed}" stroke-width="${(w+3)*k}" stroke-linecap="round" stroke-linejoin="round"/><path d="M${D}" fill="none" stroke="${c}" stroke-width="${w*k}" stroke-linecap="round" stroke-linejoin="round"/>`]};
  const leg=(f,a,sd,l)=>{const h=[mx+ux*9*sd,my+uy*9*sd,hz],q=[a[0],a[1],f[2]+9],v=[q[0]-h[0],q[1]-h[1],q[2]-h[2]],D=Math.min(87.9,Math.hypot(...v)),b=Math.sqrt(44*44-D*D/4),rr=f[3]*Math.PI/180,kx=Math.sin(rr),ky=-Math.cos(rr),K=[h[0]+v[0]/2+kx*b,h[1]+v[1]/2+ky*b,h[2]+v[2]/2+b*.25];const s=limb([h,K,q],13,l?'#fbe0da':'#d5e8e8','#8a7f7a');s[0]+=4;parts.push(s);};
  leg(g,ag,-sx,L);leg(d,ad,sx,!L);
  const S=(k,z,w=17)=>[mx+ux*w*k,my+uy*w*k,z],top=hz+54,T=[S(-1,hz,11),S(1,hz,11),S(1,top),S(-1,top)].map(v=>pr(...v)),K=T[2][2],TD=pr(mx,my,hz+30)[3];
  parts.push([TD,`<path d="M${T.map(v=>v[0]+' '+v[1]).join('L')}Z" fill="#fff" stroke="#8a7f7a" stroke-width="${13*K}" stroke-linejoin="round"/><path d="M${T.map(v=>v[0]+' '+v[1]).join('L')}Z" fill="#fff" stroke="#fff" stroke-width="${10*K}" stroke-linejoin="round"/><path d="M${pt(...S(-1,hz+3,16))}L${pt(...S(1,hz+3,16))}" stroke="#1b1413" stroke-width="${8*K}" stroke-linecap="round"/>`]);
  for(const k of[-1,1]){const fr=k===-sx,s=S(k,top-2,19),q=[mx+(fr?-3*sx:2*sx)+fx*4,my-(fr?40:24),top-(fr?8:22)],el=[(s[0]+q[0])/2+ux*k*5,(s[1]+q[1])/2,top-32];parts.push(limb([s,el,q],10,'#fff','#8a7f7a'));const c=pr(...q);parts.push([c[3]+2,`<circle cx="${c[0]}" cy="${c[1]}" r="${6*c[2]}" fill="#f3c7a6" stroke="#8a5f42"/>`])}
  const H=pr(mx,my,top+24),N=pr(mx,my-13,top+22);parts.push([H[3]+3,`<circle cx="${H[0]}" cy="${H[1]}" r="${15*H[2]}" fill="#1b1413"/>`+(N[3]>H[3]-6?`<circle cx="${H[0]+(N[0]-H[0])*.55}" cy="${H[1]+(N[1]-H[1])*.55+3}" r="${11*H[2]}" fill="#f3c7a6"/>`:'')])}
 o+=parts.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('');
 {const A=pr(g[0],g[1],0),B=pr(d[0],d[1],0),dx=A[0]-B[0],dy=A[1]-B[1],D=Math.hypot(dx,dy)||1;for(const[q,l,s]of[[A,L,1],[B,!L,-1]])o+=`<text x="${q[0]+s*dx/D*48}" y="${q[1]+5+s*dy/D*32}" text-anchor="middle" font-size="14" font-weight="900" fill="${l?'#9c1f0c':TC}" stroke="#fff" stroke-width="4" paint-order="stroke">${l?'hidari':'migi'}</text>`}
 const el=$('ptop'),A=(el.clientWidth||350)/(el.clientHeight||330),ht=body&&pi<1.25?150*ce:0,H=Math.max(270*se+ht*.95+50,300/A),W=H*A;
 el.setAttribute('viewBox',`${-W/2} ${-H/2-ht/2} ${W} ${H}`);el.innerHTML=o;
 $('pt').textContent=t<=0?`Départ en ${mir?'migi':'hidari'} gamae.`:`${i+1}. ${flip(M.s[i].t)}`;$('pv').textContent=M.ok?M.v:'À vérifier : '+M.v+'.';for(const b of $('pl').children)b.textContent=flip(PAS[b.dataset.i].n);$('pr').max=n;$('pr').value=t;$('pp').textContent=run?'Pause':'Lire'};
$('pvu').innerHTML=Object.keys(VUES).map(k=>`<button data-k="${k}">${k}</button>`).join('');
let vk='Biais';const vue=k=>{vk=k;if(k)[ya,pi]=VUES[k];if(k==='Biais')ya=(PAS[m].n==='Juji ashi'?.62:-.62)*(mir?-1:1);for(const b of $('pvu').children)b.setAttribute('aria-pressed',b.dataset.k===k);draw()};
for(const b of $('pvu').children)b.onclick=()=>vue(b.dataset.k);
{const el=$('ptop');let o=null;el.onpointerdown=e=>{o=[e.clientX,e.clientY,ya,pi];el.setPointerCapture(e.pointerId)};el.onpointermove=e=>{if(!o)return;ya=o[2]-(e.clientX-o[0])*.01;pi=Math.min(1.5,Math.max(.15,o[3]+(e.clientY-o[1])*.007));vue()};el.onpointerup=el.onpointercancel=()=>o=null}
const tick=now=>{if(!run)return;t+=Math.min(60,now-last)/(slow?2400:900);last=now;if(t>=PAS[m].s.length){t=PAS[m].s.length;run=false}draw();if(run)raf=requestAnimationFrame(tick)};
const play=()=>{if(run){run=false;draw();return}if(t>=PAS[m].s.length)t=0;run=true;last=performance.now();raf=requestAnimationFrame(tick)};
const stop=()=>{run=false;cancelAnimationFrame(raf)};
$('pl').innerHTML=PAS.map((x,i)=>`<button data-i="${i}">${x.n}</button>`).join('');
const sel=i=>{stop();m=i;t=0;for(const b of $('pl').children)b.setAttribute('aria-pressed',b.dataset.i==i);vue(vk)};
for(const b of $('pl').children)b.onclick=()=>{sel(+b.dataset.i);play()};
$('pp').onclick=play;$('pr').oninput=e=>{stop();t=+e.target.value;draw()};
$('pn').onclick=()=>{stop();t=Math.min(PAS[m].s.length,Math.floor(t+1.001));draw()};$('pb0').onclick=()=>{stop();t=Math.max(0,Math.ceil(t-1.001));draw()};
const tg=(b,f)=>b.onclick=()=>b.setAttribute('aria-pressed',f());tg($('psl'),()=>slow=!slow);tg($('pmi'),()=>{mir=!mir;vue(vk);return mir});tg($('pbo'),()=>{body=!body;draw();return body});
const close=()=>{stop();$('pas').hidden=true;document.body.style.overflow='';$('pgo').focus()};
$('pgo').onclick=()=>{$('pas').hidden=false;document.body.style.overflow='hidden';sel(0);vue('Biais');$('pq').focus()};$('pq').onclick=close;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('pas').hidden)close()});
}
