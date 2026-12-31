{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),KEY='kempo-v1';
let S={kyu:5,box:{},ck:{},note:{},vid:{},days:[]};try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const today=()=>{const d=new Date;return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const mix=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.floor(Math.random()*i--);[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>mix(a).slice(0,n),cap=s=>s[0].toUpperCase()+s.slice(1),nm=k=>k==1?'1er kyu':k+'e kyu';
const inK=(t,k)=>t.k===k||t.also===k;
const OUVERTS=[6,5];if(!OUVERTS.includes(S.kyu))S.kyu=5;
/* voix japonaise : fichiers audio enregistrés, puis voix de l'appareil en secours */
const voice=true,sy=window.speechSynthesis,pl=new Audio();
const synth=t=>{if(!sy)return;sy.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';u.rate=.85;sy.speak(u)};
let pack=null;const urls={},load=()=>fetch('voix.mp3').then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>pack=b);load().catch(()=>{});
const msg=t=>{$('novoice').textContent=t;$('novoice').hidden=!t;clearTimeout(msg.t);if(t)msg.t=setTimeout(()=>msg(''),4000)};
const say=t=>{const p=AUDIO[t];if(!p)return synth(t);if(!pack){msg('Le son se charge. Réessaie dans un instant.');load().then(()=>msg('')).catch(()=>{msg('Le son n’a pas pu se charger. Vérifie ta connexion.');synth(t)});return}
 pl.src=urls[t]??=URL.createObjectURL(new Blob([pack.slice(p[0],p[0]+p[1])],{type:'audio/mpeg'}));pl.play().then(()=>msg('')).catch(e=>{if(e.name==='NotSupportedError'){msg('Ce navigateur ne lit pas le fichier audio.');synth(t)}})};
const SAY=(t,l)=>`<button class="say" data-say="${esc(t)}" aria-label="Écouter ${esc(l)}"><svg viewBox="0 0 20 20"><path d="M2 7h4l5-4v14l-5-4H2z"/><path d="M14 6q3 4 0 8" fill="none" stroke="currentColor" stroke-width="2"/></svg></button>`;
document.addEventListener('click',e=>{const b=e.target.closest('[data-say]');if(b)say(b.dataset.say)});
/* nombres */
const DG=['','ichi','ni','san','yon','go','roku','nana','hachi','kyū'],DK=['','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'];
const num=n=>{const t=Math.floor(n/10),u=n%10;return[[(t>1?DG[t]+' ':'')+'jū',DG[u]].filter(Boolean).join(' '),(t>1?DK[t]:'')+'じゅう'+DK[u]]};
const flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/* questions : chacune a un identifiant de mémoire */
const mc=(id,a,q,good,bad,o={})=>({t:'mc',id,a,q,good,opts:mix([good,...bad]),...o});
/* deux réponses qui pourraient être justes toutes les deux ne sont jamais proposées ensemble */
const gen=(a,b)=>b.endsWith(' '+a),near2=(a,b)=>gen(a,b)||gen(b,a)||PROCHES.some(p=>p.includes(a)&&p.includes(b));
const bits=s=>flat(s).replace(/’/g,"'").replace(/\b(gyaku|jun|kumade) zuki\b/g,'coup de poing').replace(/\b(gyaku|jun) geri\b/g,'coup de pied').replace(/\buraken uchi\b/g,'uraken').replace(/\bdeux (poignets)|\b(poignets?|mains?)\b/g,(x,p,q)=>(p||q).replace(/s$/,'')).replace(/\b(saisi|tire|pousse)e?s?\b/g,'$1').split(/, puis |, | et | ou |\bpuis /).map(x=>x.trim()).filter(Boolean);
const same=(x,y)=>{if(x===y)return true;const p=s=>/visage/.test(s)&&/poing|zuki/.test(s);if(p(flat(x))&&p(flat(y)))return true;const A=bits(x),B=bits(y),i=(U,V)=>U.every(u=>V.some(v=>v===u||v.startsWith(u+' ')||u.startsWith(v+' ')));return i(A,B)||i(B,A)};
const apart=(list,not,n,bad)=>{const o=[];for(const x of mix(list))if(o.length<n&&!bad(x,not)&&!o.some(y=>bad(x,y)))o.push(x);return o};
const wordQ=(u,w)=>{const bad=k=>apart(u.w,w,3,(x,y)=>x===y||x[2]===y[2]||near2(x[0],y[0])).map(x=>x[k]),r=Math.random(),id=w[0],o={why:`${w[0]} : ${w[2]}`,say:w[1]};
 if(voice&&r<.3)return mc(id,'Écoute et choisis le sens',null,w[2],bad(2),{...o,listen:1});
 return r<.65?mc(id,'Que veut dire',w[0],w[2],bad(2),{...o,show:1}):mc(id,'Comment dit-on en japonais',cap(w[2]),w[0],bad(0),o)};
const numQ=()=>{const n=11+Math.floor(Math.random()*89),s=new Set;const rev=n%10*10+Math.floor(n/10);if(rev>10&&rev!==n)s.add(rev);while(s.size<3){const x=11+Math.floor(Math.random()*89);if(x!==n)s.add(x)}const o={why:`${n} : ${num(n)[0]}`,say:num(n)[1]},b=[...s];return Math.random()<.5?mc('grands','Quel est ce nombre',num(n)[0],String(n),b.map(String),{...o,show:1}):mc('grands','Comment dit-on',String(n),num(n)[0],b.map(x=>num(x)[0]),o)};
const pairQ=u=>{const ws=[],f=new Set;for(const w of mix(u.w))if(!f.has(w[2])&&ws.length<4&&!ws.some(x=>near2(x[0],w[0]))){f.add(w[2]);ws.push(w)}return{t:'pair',id:u.id+'-paires',a:'Associe les paires',q:u.n,ws}};
const distinct=(arr,not,n)=>pick([...new Set(arr)].filter(x=>x&&x!==not),n);
const techQ=t=>{const near=T.filter(x=>JU.includes(x.f)===JU.includes(t.f)),qs=[];
 if(t.a)qs.push(()=>mc('t:'+t.n,'Contre quelle attaque',cap(t.n),t.a,apart(near.map(x=>x.a).filter(Boolean),t.a,3,same),{why:t.r}));
 if(t.r)qs.push(()=>mc('t:'+t.n,'Quelle est la réponse dans',cap(t.n),t.r,apart(near.map(x=>x.r).filter(Boolean),t.r,3,same),{why:t.a?'Attaque : '+t.a:''}));
 qs.push(()=>mc('t:'+t.n,'À quelle famille appartient',cap(t.n),FAM[t.f],distinct(Object.values(FAM),FAM[t.f],3)));return pick(qs,1)[0]()};
const ordQ=n=>({t:'ord',id:'o:'+n,a:'Remets les étapes dans l’ordre',q:cap(n),steps:D[n].s.map(x=>x[0]),why:D[n].t});
const kgQ=n=>{const c=D[n].s.filter(x=>x[1]!=='?');if(!c.length)return null;const s=pick(c,1)[0],m={A:'Sur le pied avant',R:'Sur le pied arrière'};return mc('w:'+n,cap(n)+' : où est le poids ?',s[0],m[s[1]],[m[s[1]==='A'?'R':'A']],{why:D[n].t,small:1})};
const phQ=p=>mc('p:'+p[1],'Philosophie',p[1],p[2],p[3],{why:p[4],small:1});
const coQ=n=>({t:'ord',id:'c:'+n,a:'Remets les étapes dans l’ordre',q:cap(n),steps:CO[n][0],why:CO[n][1]});
const CV=CQ.filter(c=>c[4]!=='?'),cqQ=c=>mc('c:'+c[0],'Le cours type',c[0],c[1],c[2],{why:c[3],small:1});
/* leçons */
const box=i=>S.box[i]||0;
/* le 5e kyu suppose le 6e acquis : ses leçons restent proposées, dans le groupe 'r' */
const gradeL=(k,g,not)=>{const ts=T.filter(t=>inK(t,k)&&!(not&&inK(t,not))),ns=ts.map(t=>t.n).filter(n=>D[n]),wn=ns.filter(n=>kgQ(n)),ph=P.filter(p=>p[0]===k),L=[];
 L.push({id:'tech'+k,n:'Techniques du '+nm(k),k:'技',ids:ts.map(t=>'t:'+t.n),q:()=>mix(ts).map(techQ)});
 L.push({id:'ordre'+k,n:'Les étapes dans l’ordre',k:'順',ids:ns.map(n=>'o:'+n),q:()=>mix(ns).slice(0,6).map(ordQ)});
 L.push({id:'poids'+k,n:'Où mettre son poids',k:'重',ids:wn.map(n=>'w:'+n),q:()=>mix(wn).map(kgQ)});
 L.push({id:'philo'+k,n:'Philosophie du '+nm(k),k:'心',ids:ph.map(p=>'p:'+p[1]),q:()=>mix(ph).map(phQ)});
 for(const l of L)l.g=g;return L};
const lessons=()=>{const L=gradeL(S.kyu,'k');if(S.kyu===5)L.push(...gradeL(6,'r',5));
 const W=UNITS.map(u=>u.gen?{...u,ids:['grands'],q:()=>Array.from({length:10},numQ)}:{...u,ids:u.w.map(w=>w[0]),q:()=>[...mix(u.w).sort((a,b)=>box(a[0])-box(b[0])).slice(0,8).map(w=>wordQ(u,w)),pairQ(u)]});
 W.unshift({id:'cours',n:'Le cours type',k:'場',ids:[...Object.keys(CO),...CV.map(c=>c[0])].map(x=>'c:'+x),q:()=>mix([...Object.keys(CO).map(coQ),...pick(CV,7).map(cqQ)])});for(const w of W)w.g='c';return[...L,...W]};
const pct=l=>Math.round(l.ids.reduce((s,i)=>s+Math.min(3,box(i)),0)/l.ids.length/3*100);
const daily=()=>{const all=lessons().flatMap(l=>l.q()).filter(q=>q.t!=='pair'),seen=new Set;return[...mix(all).sort((a,b)=>box(a.id)-box(b.id)).filter(q=>!seen.has(q.id)&&seen.add(q.id)).slice(0,30)].sort(()=>Math.random()-.5).slice(0,9).concat(pairQ(pick(UNITS.filter(u=>u.w),1)[0]))};
/* séance */
let Q=[],tot=0,done=0,cur=null,miss=new Set,first=0;
const start=qs=>{Q=qs.slice(0,10);tot=Q.length;done=0;first=0;miss=new Set;$('g').hidden=false;document.body.style.overflow='hidden';next()};
const close=()=>{$('g').hidden=true;document.body.style.overflow='';pl.pause();home();(location.hash==='#cours'?$('cgo'):$('go')).focus()};
const end=(ok,txt)=>{const id=cur.id;if(ok){if(!miss.has(cur)){S.box[id]=Math.min(5,box(id)+1);first++}done++}else{S.box[id]=Math.max(0,box(id)-1);if(!miss.has(cur)){miss.add(cur)}Q.push(cur)}save();$('pb').style.width=done/tot*100+'%';
 $('fb').innerHTML=`<p><b>${ok?'Juste.':'Pas encore.'}</b> ${esc(txt||'')}</p><button class="b" id="nx">Continuer</button>`;$('nx').onclick=next;$('nx').focus()};
const next=()=>{cur=Q.shift();const o=$('qo');$('fb').innerHTML='';$('qs').innerHTML='';o.className='o';$('g').scrollTop=0;
 if(!cur){const d=today();if(!S.days.includes(d))S.days.push(d);save();$('pb').style.width='100%';$('qa').textContent='Séance terminée';$('qq').className='q';$('qq').textContent=`${first} sur ${tot} du premier coup`;o.innerHTML='';$('fb').innerHTML='<button class="b" id="nx">Revenir aux leçons</button>';$('nx').onclick=close;$('nx').focus();return}
 $('pb').style.width=done/tot*100+'%';$('qa').textContent=cur.a;$('qq').textContent=cur.q||'';$('qq').className='q'+(cur.small||(cur.q||'').length>34?' m':'');
 if(cur.say&&(cur.listen||cur.show)){$('qs').innerHTML=SAY(cur.say,'le mot');if(cur.listen)say(cur.say)}
 if(cur.t==='mc'){o.innerHTML=mix(cur.opts).map(x=>`<button>${esc(x)}</button>`).join('');for(const b of o.children)b.onclick=()=>{const ok=b.textContent===cur.good;for(const c of o.children){c.disabled=true;if(c.textContent===cur.good)c.classList.add('good')}if(!ok)b.classList.add('bad');if(cur.say&&!cur.listen)say(cur.say);end(ok,cur.why)}}
 if(cur.t==='pair'){o.classList.add('p');const l=mix(cur.ws),r=mix(cur.ws);let s=null,left=4,bad=0;o.innerHTML=l.map((w,i)=>`<button data-k="${esc(w[0])}" data-s="0">${esc(w[0])}</button><button data-k="${esc(r[i][0])}" data-s="1">${esc(r[i][2])}</button>`).join('');
  for(const b of o.children)b.onclick=()=>{if(b.dataset.s==='0')say(cur.ws.find(w=>w[0]===b.dataset.k)[1]);if(!s||s.dataset.s===b.dataset.s){s?.classList.remove('sel');s=b;b.classList.add('sel');return}
   if(s.dataset.k===b.dataset.k){for(const x of[s,b]){x.className='done';x.disabled=true}left--}else{bad++;s.classList.remove('sel');b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),450)}s=null;if(!left)end(true,bad?`${bad} essai${bad>1?'s':''} de trop.`:'Sans faute.')}}
 if(cur.t==='ord'){let i=0,bad=0;o.innerHTML=mix(cur.steps).map(x=>`<button>${esc(x)}</button>`).join('');for(const b of o.children)b.onclick=()=>{if(b.textContent===cur.steps[i]){i++;b.disabled=true;b.className='good';b.style.order=i-20;b.textContent=i+'. '+b.textContent;if(i===cur.steps.length)end(bad<2||miss.has(cur),bad<2||miss.has(cur)?cur.why:'Trop d’hésitations, on y revient.')}else{bad++;b.classList.add('bad');setTimeout(()=>b.classList.remove('bad'),450)}}}
 $('qq').focus({preventScroll:true})};
/* jeu : suis l'ordre */
const DIR=[['mae hidari',-1,-1,['まえ','ひだり'],'devant à gauche'],['mae',0,-1,['まえ'],'devant'],['mae migi',1,-1,['まえ','みぎ'],'devant à droite'],['hidari',-1,0,['ひだり'],'à gauche'],null,['migi',1,0,['みぎ'],'à droite'],['ushiro hidari',-1,1,['うしろ','ひだり'],'derrière à gauche'],['ushiro',0,1,['うしろ'],'derrière'],['ushiro migi',1,1,['うしろ','みぎ'],'derrière à droite']];
const LV=[['4 directions',[1,3,5,7]],['8 directions',[0,1,2,3,5,6,7,8]],['Mémoire',[1,3,5,7]]];
let lv=0,seq=[],pos=0,X=3,Y=2,sc=0,life=3,busy=true,tm=[],wrong=0;
const later=(f,ms)=>tm.push(setTimeout(f,ms)),put=()=>$('me').style.transform=`translate(${X*40+20}px,${Y*40+20}px)`;
const speak=(ks,done)=>{const l=[...ks];const go=()=>{const k=l.shift();if(!k){pl.onended=null;done();return}pl.onended=()=>later(go,120);say(k);clearTimeout(speak.t);speak.t=setTimeout(()=>{if(!$('d').hidden&&pl.onended&&(pl.paused||pl.ended||!pl.currentTime))go()},4200);tm.push(speak.t)};go()};
const stopD=()=>{pl.playbackRate=pl.defaultPlaybackRate=1;tm.forEach(clearTimeout);tm=[];pl.onended=null;pl.pause()};
const best=()=>S.dojo||(S.dojo=[0,0,0]);
const score=()=>$('dsc').textContent=`Score ${sc}, record ${best()[lv]}, vies ${life}`;
const O=()=>S.opt||(S.opt={txt:true,slow:true});
const opts=()=>{for(const b of $('dop').children)b.setAttribute('aria-pressed',!!O()[b.dataset.o])};
const hear=()=>{stopD();busy=true;pl.playbackRate=pl.defaultPlaybackRate=O().slow?.7:1;$('dm').innerHTML=O().txt?`<b class="wd">${seq.map(i=>esc(DIR[i][0])).join(', ')}</b>`:lv===2?`Écoute ${seq.length} ordres…`:'Écoute…';speak(seq.flatMap(i=>DIR[i][3]),()=>{});busy=false};
const free=i=>{const d=DIR[i];return X+d[1]>=0&&X+d[1]<7&&Y+d[2]>=0&&Y+d[2]<5};
const round=()=>{pos=0;wrong=0;if(lv===2){const n=2+Math.floor(sc/3);X=3;Y=2;put();let x=3,y=2;seq=[];while(seq.length<n){const i=pick(LV[2][1],1)[0],d=DIR[i];if(x+d[1]>=0&&x+d[1]<7&&y+d[2]>=0&&y+d[2]<5){seq.push(i);x+=d[1];y+=d[2]}}}else seq=[pick(LV[lv][1].filter(free),1)[0]];hear()};
const over=()=>{busy=true;$('dm').innerHTML=`<b>Partie finie : ${sc} point${sc>1?'s':''}.</b> Touche « Rejouer ».`;$('re').textContent='Rejouer';life=0};
const move=i=>{if(busy||!life)return;const w=DIR[seq[pos]];if(i===seq[pos]){pl.onended=null;X+=w[1];Y+=w[2];put();pos++;if(pos<seq.length){$('dm').textContent=`${cap(w[0])}. Encore ${seq.length-pos}.`;return}
  busy=true;if(!wrong){sc++;if(sc>best()[lv])best()[lv]=sc}save();score();$('dm').textContent=`Juste. ${lv===2?seq.map(k=>DIR[k][0]).join(', '):cap(w[0])+' : '+w[4]}.`;later(round,1300)}
 else{wrong=1;life--;score();const m=$('me');m.classList.remove('no');void m.getBoundingClientRect();m.classList.add('no');if(!life){stopD();over();$('dm').innerHTML+=` C’était « ${esc(w[0])} », ${esc(w[4])}.`;return}$('dm').textContent=`Pas là. « ${cap(w[0])} » veut dire ${w[4]}.`}};
const newGame=()=>{stopD();sc=0;life=3;X=3;Y=2;put();score();$('re').textContent='Réécouter';for(const b of $('dlv').children)b.setAttribute('aria-pressed',b.dataset.i==lv);for(const b of $('pad').querySelectorAll('[data-d]'))b.disabled=!LV[lv][1].includes(+b.dataset.d);round()};
$('dlv').innerHTML=LV.map((l,i)=>`<button data-i="${i}">${l[0]}</button>`).join('');for(const b of $('dlv').children)b.onclick=()=>{lv=+b.dataset.i;newGame()};
$('pad').innerHTML=DIR.map((d,i)=>d?`<button data-d="${i}" aria-label="${d[4]}"><svg viewBox="0 0 24 24" style="rotate:${Math.atan2(d[2],d[1])*180/Math.PI+90}deg"><path d="M12 2l9 11h-6v9H9v-9H3z"/></svg></button>`:'<button id="re">Réécouter</button>').join('');
for(const b of $('pad').querySelectorAll('[data-d]'))b.onclick=()=>move(+b.dataset.d);$('re').onclick=()=>{if(!life)return newGame();if(!busy&&!pos)hear()};
for(const b of $('dop').children)b.onclick=()=>{O()[b.dataset.o]=!O()[b.dataset.o];save();opts();if(life&&!busy&&!pos)hear()};
$('dgo').onclick=()=>{opts();$('d').hidden=false;document.body.style.overflow='hidden';newGame();$('dq').focus()};$('dq').onclick=()=>{stopD();$('d').hidden=true;document.body.style.overflow='';home();$('dgo').focus()};
document.addEventListener('keydown',e=>{if($('d').hidden)return;const k={ArrowUp:1,ArrowLeft:3,ArrowRight:5,ArrowDown:7}[e.key];if(k){e.preventDefault();move(k)}if(e.key==='Escape')$('dq').click()});
/* vues */
const COL=['#0f5257','#8f2212','#3d4a1c','#5a3a22'];
const belt=c=>`<svg viewBox="0 0 60 40" aria-hidden="true"><path d="M2 10q28 8 56 0v10q-28 8-56 0z" fill="${c}"/><path d="M24 20L12 38l9 2 11-17zM36 20l12 18-9 2-11-17z" fill="${c}"/><path d="M22 10h16v15H22z" fill="${c}" stroke="#fff" stroke-width="2"/></svg>`;
const card=(l,i,c)=>`<button class="u" data-i="${i}" style="--c:${c};--p:${pct(l)}%"><i><b lang="ja">${l.k}</b></i><span><h3>${esc(l.n)}</h3><span class="s"><em></em>${pct(l)} % acquis</span></span></button>`;
const setK=k=>{S.kyu=k;save();V[V[location.hash.slice(1)]?location.hash.slice(1):'reviser']()};
const kch=id=>{$(id).innerHTML=OUVERTS.map(k=>`<button data-k="${k}" aria-pressed="${k===S.kyu}">${cap(nm(k))}</button>`).join('');for(const b of $(id).children)b.onclick=()=>setK(+b.dataset.k)};
const home=()=>{const L=lessons();$('belts').innerHTML=[6,5,4,3,2,1].map(k=>`<button ${OUVERTS.includes(k)?`aria-pressed="${k===S.kyu}"`:'disabled'} data-k="${k}">${belt(OUVERTS.includes(k)?'#d93a22':'#6a5b57')}${k===1?'1er':k+'e'}<small>${OUVERTS.includes(k)?'ouvert':'bientôt'}</small></button>`).join('');
 for(const b of $('belts').children)b.onclick=()=>setK(+b.dataset.k);$('hk').textContent='Programme du '+nm(S.kyu);$('secr').hidden=$('pathr').hidden=S.kyu!==5;
 for(const[id,g]of[['pathk','k'],['pathr','r'],['path','c']]){$(id).innerHTML=L.map((l,i)=>[l,i]).filter(x=>x[0].g===g).map(([l,i],n)=>card(l,i,g==='k'?['#b92a17','#d9482c'][(n+(n>>1))%2]:g==='r'?['#8f2212','#5a3a22'][(n+(n>>1))%2]:COL[(n+(n>>1))%4])).join('');for(const b of $(id).children)b.onclick=()=>start(L[b.dataset.i].q())}$('dst').textContent=best().some(Boolean)?'Record : '+Math.max(...best()):'Écoute l’ordre, déplace le pratiquant.';const n=S.days.length;$('stat').textContent=n?`${n} jour${n>1?'s':''} d’entraînement`:'Dix questions, tout mélangé.'};
let fam='tout';
const foot=w=>w==='?'?'<span class="f"><span>Poids ?</span></span>':`<span class="f" aria-label="Poids sur le pied ${w==='A'?'avant':'arrière'}"><span class="${w==='R'?'on':''}">Arr.</span><span class="${w==='A'?'on':''}">Av.</span></span>`;
const yt=u=>{try{const x=new URL(u);return x.protocol==='https:'&&/(^|\.)(youtube\.com|youtu\.be)$/.test(x.hostname)?x.href:''}catch{return''}};
/* vidéos : lecture dans la page, avec repères de début et de fin. S.cut['fiche|id']=[début, fin] */
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0'),wurl=(id,s)=>'https://www.youtube.com/watch?v='+id+(s?'&t='+Math.floor(s)+'s':'');
const vkey=(n,id)=>(n||'commun')+'|'+id,base=(n,id)=>{const v=(n?VIDS[n]:YTC).find(x=>x[0]===id);return[v[2]||0,v[3]||0]},cutOf=(n,id)=>S.cut?.[vkey(n,id)]||base(n,id);
const span=(n,id)=>{const[c,e]=cutOf(n,id);return c||e?`<small>${mmss(c)} à ${e?mmss(e):'la fin'}</small>`:''};
const vids=(l,n='')=>`<ul class="vs">${l.map(v=>`<li><button data-v="${v[0]}" data-n="${esc(n)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg><span>${esc(v[1])}${span(n,v[0])}</span></button></li>`).join('')}</ul>`;
let vp=null,vc=null,vt=0,vlp=false,vfrom=null,vld=null;
const api=()=>vld??=new Promise((ok,no)=>{if(window.YT?.Player)return ok();window.onYouTubeIframeAPIReady=ok;const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=no;document.head.append(s);setTimeout(no,9000)}).catch(e=>{vld=null;throw e});
const vfail=t=>{$('vm').textContent=t;$('vbox').hidden=true;$('vtools').hidden=true};
const vshow=()=>{const[c,e]=cutOf(vc.n,vc.id);$('vr').textContent=`Début ${mmss(c)}, fin ${e?mmss(e):'de la vidéo'}`;$('vy').href=wurl(vc.id,c);$('vx').hidden=!S.cut?.[vkey(vc.n,vc.id)];const n=Object.keys(S.cut||{}).length;$('vcp').hidden=!n;$('vcp').textContent=`Copier mes repères (${n})`};
const vtick=()=>{if(!vp?.getCurrentTime||!vc)return;const[c,e]=cutOf(vc.n,vc.id),t=vp.getCurrentTime()||0;$('vnow').textContent=mmss(t);if(e&&t>=e&&t<e+1.5&&vp.getPlayerState()===1){vp.seekTo(c,true);if(!vlp)vp.pauseVideo()}};
const vopen=(b)=>{const id=b.dataset.v,n=b.dataset.n,me={id,n};vc=me;vfrom=b;stopC();pl.pause();const v=(n?VIDS[n]:YTC).find(x=>x[0]===id);$('vt').textContent=n?cap(n):v[1];$('vs').textContent=n?v[1]:'';$('vm').textContent='La vidéo se charge…';$('vbox').hidden=false;$('vtools').hidden=false;$('vbox').innerHTML='<div id="vf"></div>';$('vout').hidden=true;$('vp').hidden=false;document.body.style.overflow='hidden';$('vq2').focus();vshow();for(const c of $('vsp').children)c.setAttribute('aria-pressed',c.dataset.r==='1');
 api().then(()=>{if(vc!==me)return;const[c]=cutOf(n,id);vp=new window.YT.Player('vf',{host:'https://www.youtube-nocookie.com',videoId:id,width:'100%',height:'100%',playerVars:{start:Math.floor(c),playsinline:1,rel:0,autoplay:1,origin:location.origin},events:{onReady:()=>{if(vc!==me)return;$('vm').textContent='';clearInterval(vt);vt=setInterval(vtick,200)},onStateChange:e=>{if(vc===me&&e.data===0){vp.seekTo(cutOf(n,id)[0],true);if(!vlp)vp.pauseVideo()}},onError:()=>{if(vc===me)vfail('Cette vidéo ne peut pas être lue ici. Ouvre-la sur YouTube.')}}})}).catch(()=>{if(vc===me)vfail('Le lecteur n’a pas pu se charger. Ouvre la vidéo sur YouTube.')})};
const vclose=()=>{clearInterval(vt);try{vp?.destroy?.()}catch{}vp=null;vc=null;$('vbox').innerHTML='';$('vp').hidden=true;document.body.style.overflow='';for(const b of document.querySelectorAll('.vs [data-v]')){const s=b.querySelector('span'),t=span(b.dataset.n,b.dataset.v);s.querySelector('small')?.remove();s.insertAdjacentHTML('beforeend',t)}if(vfrom?.isConnected)vfrom.focus()};
const vset=k=>{if(!vp?.getCurrentTime)return;const t=Math.round(vp.getCurrentTime()*10)/10,c=[...cutOf(vc.n,vc.id)];if(k?t<=c[0]:c[1]&&t>=c[1]){$('vm').textContent=k?'La fin doit venir après le début.':'Le début doit venir avant la fin.';return}c[k]=t;(S.cut??={})[vkey(vc.n,vc.id)]=c;save();$('vm').textContent=k?'Fin enregistrée.':'Début enregistré.';if(k){vp.pauseVideo();vp.seekTo(c[0],true)}vshow()};
const tech=()=>{kch('tk');$('tc').innerHTML=vids(YTC);$('tof').innerHTML=[4,3,2,1].map(k=>`<div><b>${cap(nm(k))}</b><span>${T.filter(t=>t.k===k).length} techniques, bientôt</span></div>`).join('');$('tt').textContent='Techniques du '+nm(S.kyu);$('fil').innerHTML=[['tout','Toutes'],['go','Gōhō, frappes'],['ju','Jūhō, clés']].map(([k,n])=>`<button data-k="${k}" aria-pressed="${fam===k}">${n}</button>`).join('');for(const b of $('fil').children)b.onclick=()=>{fam=b.dataset.k;tech()};
 const q=$('tq').value.toLowerCase(),L=[...T.filter(t=>inK(t,S.kyu)),...(S.kyu===5?T.filter(t=>t.k===6&&!inK(t,5)):[])].filter(t=>(!q||flat(t.n).includes(flat(q)))&&(fam==='tout'||(fam==='ju')===(JU.includes(t.f)||t.n.startsWith('ryu’o'))));
 $('tl').innerHTML=L.map(t=>{const d=D[t.n],ju=JU.includes(t.f)||t.n.startsWith('ryu’o'),v=yt(S.vid[t.n]||''),i=T.indexOf(t),h=S.kyu===5&&!inK(t,5)&&t===L.find(x=>!inK(x,5))?'<h3 class="gh">Du 6e kyu, à garder en tête</h3>':'';return h+`<details data-i="${i}"><summary><span><h3>${esc(cap(t.n))}</h3><small>${FAM[t.f]}${q?', '+nm(t.k):''}</small></span><span class="tag ${ju?'j':''}">${ju?'Jūhō':'Gōhō'}</span></summary><div class="d">${d?`<div class="two">${AUDIO[d.j]?SAY(d.j,t.n):''}<span>${esc(d.g)}</span></div>`:''}${t.a?`<p><b>Attaque :</b> ${esc(t.a)}</p>`:''}${t.r?`<p><b>Réponse :</b> ${esc(t.r)}</p>`:''}${d?`<ol>${d.s.map(s=>`<li><span>${esc(s[0])}</span>${foot(s[1])}</li>`).join('')}</ol><p><b>À retenir :</b> ${esc(d.t)}</p><p class="warn"><b>À valider avec le professeur :</b> ${esc(d.v)}</p>`:'<p class="s">Le détail pas à pas viendra quand tu prépareras ce grade.</p>'}${VIDS[t.n]?`<div><b>Vidéos</b>${vids(VIDS[t.n],t.n)}</div>`:''}<p class="two">${v?`<a class="vl" href="${esc(v)}">Voir ma vidéo</a>`:''}<a href="https://www.youtube.com/results?search_query=${encodeURIComponent('shorinji kempo '+t.n.replace(/[()’]/g,' '))}">Chercher sur YouTube</a></p><label for="vd${i}">Ajouter mon propre lien<input id="vd${i}" class="vi" type="url" placeholder="https://youtu.be/…" value="${esc(S.vid[t.n]||'')}"></label><label for="nt${i}">Mes notes<textarea id="nt${i}" class="ni" rows="2" placeholder="Pas, talon, distance…">${esc(S.note[t.n]||'')}</textarea></label></div></details>`}).join('')||'<p>Aucune technique trouvée. Essaie un mot plus court.</p>';
 for(const x of $('tl').querySelectorAll('details')){const n=T[x.dataset.i].n;x.querySelector('.ni').oninput=e=>{S.note[n]=e.target.value;save()};const vi=x.querySelector('.vi');vi.onchange=()=>{const v=vi.value.trim();vi.setCustomValidity(v&&!yt(v)?'Colle un lien YouTube qui commence par https://':'');if(!vi.reportValidity())return;S.vid[n]=v;save();let a=x.querySelector('.vl');if(!v){a?.remove();return}if(!a){a=document.createElement('a');a.className='vl';a.textContent='Voir ma vidéo';x.querySelector('p.two').prepend(a)}a.href=yt(v)}}};
const voc=()=>{const q=flat($('vq').value);$('vl').innerHTML=UNITS.filter(u=>u.w).map(u=>{const w=u.w.filter(x=>!q||flat(x[0]+' '+x[2]).includes(q));return w.length?`<h3 style="margin-top:22px">${esc(u.n)}</h3>`+w.map(x=>`<div class="voc">${SAY(x[1],x[0])}<span><b>${esc(x[0])}</b><br><span class="s" lang="ja">${x[1]}</span></span><span>${esc(x[2])}</span></div>`).join(''):''}).join('')||'<p>Aucun mot trouvé.</p>'};
const exam=()=>{kch('xk');const k=S.kyu,own='Propre au '+nm(k)+' : ',hok=T.filter(t=>inK(t,k)&&!t.n.endsWith('(solo)')&&!(k===6&&HORS6.includes(t.n))).map(t=>cap(t.n)),G=[...(k===6?E6:E5).map((g,i)=>[(i?own:'Programme commun : ')+g[0][0].toLowerCase()+g[0].slice(1),g[1]]),[own+'hokei, hidari et migi',hok],[own+'philosophie à préparer',TH[k]]],all=G.flatMap(g=>g[1]),id=x=>k+':'+x,n=()=>all.filter(x=>S.ck[id(x)]).length;
 $('ex').innerHTML=`<p class="s">Conditions minimales : ${k>3?'16 jours de pratique sur au moins 2 mois':'24 jours de pratique sur au moins 3 mois'} depuis ${k==6?'l’inscription':'le grade précédent'}, et l’accord du professeur. Source : programme WSKO d’avril 2022.</p>`+G.map(g=>`<h3 style="margin-top:26px">${esc(g[0])}</h3><div>${g[1].map(x=>`<label class="ck"><input type="checkbox" data-c="${esc(id(x))}" ${S.ck[id(x)]?'checked':''}><span>${esc(x.replace('à gauche et à droite','hidari et migi'))}</span></label>`).join('')}</div>`).join('')+(k===5?'<h3 style="margin-top:26px">En plus : hokei du 6e kyu</h3><p class="s">La liste officielle du 5e kyu ne les cite pas, mais ton professeur peut te les demander.</p><div>'+T.filter(t=>t.k===6&&!inK(t,5)).map(t=>{const c='6:'+cap(t.n);return`<label class="ck"><input type="checkbox" data-c="${esc(c)}" ${S.ck[c]?'checked':''}><span>${esc(cap(t.n))}</span></label>`}).join('')+'</div>':'<p class="s" style="margin-top:18px">Au programme, mais absentes de la liste d’examen : '+HORS6.join(', ')+'.</p>');
 const t=()=>$('en').textContent=`${nm(k)} : ${n()} point${n()>1?'s':''} prêt${n()>1?'s':''} sur ${all.length}`;t();for(const c of $('ex').querySelectorAll('input'))c.onchange=()=>{S.ck[c.dataset.c]=c.checked;save();t()}};
/* page « Le cours type » */
let cnt=0;const NB=['いち','に','さん','し','ご','ろく','しち','はち','く','じゅう'];
const stopC=()=>{if(cnt){cnt=0;pl.onended=null;pl.pause();clearTimeout(stopC.t);const b=$('cnt');if(b)b.textContent='Compter en rythme'}};
const count=()=>{if(cnt)return stopC();cnt=1;let i=0;const go=()=>{if(!cnt)return;if(i>=NB.length)return stopC();$('cnt').textContent='Arrêter : '+(['ichi','ni','san','shi','go','roku','shichi','hachi','ku','jū'][i]);pl.onended=()=>{stopC.t=setTimeout(go,350)};say(NB[i++])};go()};
const cours=()=>{stopC();$('cl').innerHTML=COURS.map((p,i)=>`<h3 class="ch"><b lang="ja" aria-hidden="true">${p.k}</b><span>${i+1}. ${esc(p.n)}${p.q?' <small>à confirmer</small>':''}</span></h3>`+p.e.map(e=>`<div class="ce"><h4>${esc(e[0])}</h4><p>${esc(e[1])}</p>${e[2].map(w=>`<div class="voc">${AUDIO[w[1]]?SAY(w[1],w[0]):'<span></span>'}<span><b>${esc(w[0])}</b><br><span class="s" lang="ja">${w[1]}</span></span><span>${esc(w[2])}</span></div>`).join('')}${e[3]?`<p class="warn"><b>À vérifier :</b> ${esc(e[3])}</p>`:''}</div>`).join('')+(p.c?'<button class="b" id="cnt">Compter en rythme</button>':'')).join('')+`<h3 class="ch"><b aria-hidden="true">?</b><span>À montrer au professeur</span></h3><p>Ces points ne sont pas encore validés. Les formules japonaises incertaines ne sont pas posées dans le quiz.</p><ul class="cv">${COURS.flatMap(p=>p.e).filter(e=>e[3]).map(e=>`<li><b>${esc(e[0])} :</b> ${esc(e[3])}</li>`).join('')}</ul>`;$('cnt').onclick=count};
const V={reviser:home,cours,techniques:tech,mots:voc,examen:exam};
const route=()=>{stopC();const h=location.hash.slice(1),v=V[h]?h:'reviser';for(const k in V)$('v-'+k).hidden=k!==v;document.querySelector('header').hidden=v!=='reviser';for(const a of document.querySelectorAll('nav a'))a.hash==='#'+(v==='cours'?'reviser':v)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current');V[v]();scrollTo(0,0)};
$('go').onclick=()=>start(daily());$('cgo').onclick=()=>{stopC();start(lessons().find(l=>l.id==='cours').q())};$('quit').onclick=close;$('tq').oninput=tech;$('vq').oninput=voc;
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('g').hidden)close()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)vopen(b)});
$('vq2').onclick=vclose;$('v0').onclick=()=>vset(0);$('v1').onclick=()=>vset(1);$('vx').onclick=()=>{delete S.cut[vkey(vc.n,vc.id)];save();$('vm').textContent='Repères effacés.';vshow()};
$('vl2').onclick=()=>{vlp=!vlp;$('vl2').setAttribute('aria-pressed',vlp)};$('vre').onclick=()=>{if(vp?.seekTo){vp.seekTo(cutOf(vc.n,vc.id)[0],true);vp.playVideo()}};
for(const b of $('vsp').children)b.onclick=()=>{vp?.setPlaybackRate?.(+b.dataset.r);for(const c of $('vsp').children)c.setAttribute('aria-pressed',c===b)};
$('vcp').onclick=()=>{const t=Object.entries(S.cut).map(([k,c])=>k.replace('|',' | ')+' | '+c[0]+' | '+(c[1]||'fin')).join('\n'),o=$('vout');o.value=t;o.hidden=false;const ok=()=>$('vm').textContent='Repères copiés. Tu peux les coller dans un message.',no=()=>{o.focus();o.select();$('vm').textContent='Sélectionne le texte ci-dessous et copie-le.'};navigator.clipboard?navigator.clipboard.writeText(t).then(ok,no):no()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('vp').hidden)vclose()});
addEventListener('hashchange',()=>{if(!$('vp').hidden)vclose();route()});route();
}
