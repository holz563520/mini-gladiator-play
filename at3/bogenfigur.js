// WAS DIE DATEI TUT: Bildstreifen echter Leute für die Bogenturniere (BOGENTURNIER_FAHRPLAN.md, BS8): eigener kleiner Kern (Worker), der Gladiatoren und Einheimische mit ihrem Gesicht, ihrer Kleidung und Rüstung in den Haltungen der Bühnen malt.
// Dieselben Haltungen, derselbe Maßstab (2 Bildpunkte je Weltpunkt, harte Kanten) und derselbe Zeilenaufbau wie tools/bs-figuren.cjs (BS1) und tools/bs7-figuren.cjs (Stürze), nur entsteht der Streifen hier beim Öffnen des Festplatzes statt als Datei.
// Gemalt wird mit dem Figurenzeichner von 1.0 (kampfkern.js lädt ihn), die Bogenhaltung ist natur/bogen.js, unverändert. Eigener Kern, damit weder Spiel noch Kämpfe warten und nichts in ihnen verstellt wird: Ist der Festplatz zu, wird er beendet.
// Auftrag {nr, id, g, satz:'schuetze'|'feld'|'traeger'|'sturz', blau:0|1} → {nr, bild (ImageBitmap), posen:{name:[[x, y, b, h, ax, ay, kx, ky, px, py, pw]]}, ms} oder {nr, fehler}. Kein Spielzufall, kein Spielstand.
// Laden und Fragen: bogen/buehne.js (L4BOGEN.eigene). Notausschalter ?bs8=0 (dann stehen Eigene wie auf den Prüfseiten als Nero da).
'use strict';
(function(G){
const SU=G.location&&G.location.search||'',v=(SU.match(/[?&]v=([^&]*)/)||[])[1]||'';
// renderLudusActors reicht je Bild eine Kopie der Figur weiter; die Merker der Bogenhaltung hängen am Kämpfer, darum zählt für Kennungen mit bs- die Kennung (wie im Werkzeug, nur in diesem Kern)
const WM=G.WeakMap,ken=o=>o&&o.g&&typeof o.id==='string'&&o.id.startsWith('bs-')?o.id:null,MERK=[];
G.WeakMap=class extends WM{constructor(){super();this.q=new Map;MERK.push(this.q)}get(o){const i=ken(o);return i?this.q.get(i):super.get(o)}set(o,w){const i=ken(o);if(i)this.q.set(i,w);else super.set(o,w);return this}has(o){const i=ken(o);return i?this.q.has(i):super.has(o)}delete(o){const i=ken(o);return i?this.q.delete(i):super.delete(o)}};
G.importScripts('kampfkern.js'+SU);const KK=G.AT3Kampfkern;let da=false;
function bereit(){if(!da)KK.leutebild({gs:[]})}      // lädt und richtet den Zeichner ein
const G0={t:0,l:0,n:0,r:[8,0],f:[-7,0],m:[13,-27],o:[-11,-27],a:0,mu:0},P=o=>Object.assign({},G0,o),GEB={m:[4,-27],o:[8,-25]};
// Haltungen: m vordere Hand, o hintere Hand, r/f Füße, l Vorlage, n Neigung, t Höhe, a Augen (1 zu 2 weit 3 schielt), mu Mund (1 offen 2 Zähne 3 froh 4 wellig)
const FROH=[P({t:-1,m:[21,-64],o:[-16,-34],mu:3}),P({t:1,m:[23,-59],o:[-17,-33],mu:3,a:1}),P({t:-2,m:[18,-68],o:[-15,-35],mu:3})],FLUCHT=[P({l:-3,n:-.06,m:[13,-22],o:[5,-58],a:1,mu:2}),P({l:3,n:.1,m:[13,-21],o:[4,-57],a:1,mu:2})],STILL=[P({l:2,n:.05,m:[10,-22],o:[-4,-26],a:1})];
const GEHT=[...Array(8)].map((_,i)=>{const w=i/8*Math.PI*2,f=k=>[Math.round(Math.cos(k)*13),Math.round(-Math.max(0,-Math.sin(k))*7)];return P({l:3,n:.03,t:Math.round(-Math.abs(Math.sin(w))*2+1),r:f(w),f:f(w+Math.PI),m:[8-Math.round(Math.cos(w)*9),-27],o:[1+Math.round(Math.cos(w)*9),-27]})});
const SATZ={
 schuetze:{geht:GEHT,froh:FROH,flucht:FLUCHT,still:STILL},
 feld:{froh:FROH.slice(0,2),flucht:FLUCHT.slice(0,1),still:STILL},
 traeger:{steht:[P({}),P({t:.6,l:1,m:[13,-26.4]})],fest:[P({...GEB,mu:4}),P({...GEB,l:.6,mu:4}),P({...GEB,l:-.6,t:.5,a:3,mu:4}),P({...GEB,l:.3,a:2,mu:1})],duckt:[P({...GEB,l:-2,t:3,a:1,mu:2}),P({...GEB,l:-1.5,t:3.5,a:1,mu:2})],
  froh:[P({t:1,m:[16,-34],o:[-13,-34],a:1,mu:1}),P({t:-2,m:[20,-62],o:[-17,-60],mu:3}),P({m:[22,-57],o:[-19,-64],mu:3,a:1})],
  dong:[P({l:-6,n:-.12,m:[16,-36],o:[-14,-36],a:2,mu:1}),P({l:5,n:.1,m:[15,-30],o:[-15,-32],a:3,mu:2}),P({l:-4,n:-.07,m:[14,-29],o:[-14,-31],a:3,mu:2}),P({l:3,n:.06,m:[14,-28],o:[-13,-29],a:3,mu:4})],
  benommen:[P({t:4,l:3,n:.08,r:[11,0],f:[-10,0],m:[12,-22],o:[-10,-20],a:3,mu:4}),P({t:4.5,l:-2,n:-.05,r:[11,0],f:[-10,0],m:[12,-21],o:[-10,-21],a:3,mu:3}),P({t:4,l:1,n:.03,r:[11,0],f:[-10,0],m:[13,-22],o:[-10,-20],a:3,mu:4})],
  wund:[P({l:7,n:.2,t:2,m:[11,-29],o:[7,-31],a:2,mu:1}),P({l:9,n:.24,t:4,r:[10,0],f:[-6,-6],m:[11,-28],o:[8,-30],a:1,mu:2}),P({l:7,n:.18,t:1,r:[10,0],f:[-6,-9],m:[11,-29],o:[8,-31],a:1,mu:1}),P({l:9,n:.25,t:5,r:[10,0],f:[-7,-3],m:[11,-27],o:[8,-29],a:1,mu:2})],
  kippt:[P({m:[14,-40],o:[-14,-40],a:2,mu:1}),P({m:[15,-36],o:[-13,-37],a:2,mu:0})],still:[P({l:2,n:.05,m:[5,-26],o:[7,-24],a:1})]},
 sturz:{luft:[P({m:[20,-62],o:[-17,-64],r:[10,0],f:[-9,0],a:2,mu:1}),P({l:5,n:.16,m:[17,-34],o:[-13,-36],r:[9,0],f:[-8,0],a:2,mu:4}),P({m:[19,-58],o:[-9,-25],r:[8,0],f:[-7,0],a:1,mu:4})],
  strampelt:[P({l:-2,m:[24,-48],o:[-21,-58],r:[15,-7],f:[-13,0],a:2,mu:1}),P({l:-2,m:[25,-52],o:[-19,-62],r:[-6,0],f:[12,-7],a:1,mu:1})],
  haengt:[P({m:[5,-74],o:[-3,-74],r:[5,0],f:[-3,0],a:2,mu:2}),P({l:2,n:.06,m:[5,-74],o:[-3,-74],r:[9,-2],f:[1,0],a:1,mu:2}),P({l:-2,n:-.06,m:[5,-74],o:[-3,-74],r:[1,0],f:[-7,-2],a:2,mu:1})],
  rutscht:[P({t:15,l:-5,n:-.2,m:[20,-40],o:[-16,-44],r:[21,-9],f:[16,-5],a:2,mu:1}),P({t:15,l:-6,n:-.24,m:[22,-46],o:[-18,-38],r:[22,-10],f:[15,-6],a:1,mu:2})],
  flach:[P({m:[27,-50],o:[-25,-50],r:[17,0],f:[-16,0],a:2,mu:1})],
  mist:[P({l:1,m:[12,-25],o:[-10,-25],a:1,mu:4}),P({m:[14,-40],o:[-12,-26],mu:4}),P({m:[12,-25],o:[-10,-25],a:3})]}};
const O='#22150c',SK=2,W=150,H=124,AX=75,AY=104;
function male(w){bereit();const M=G.MG;if(!da){for(const n of['ebenen','kern','koennen','mut','bogen'])G.importScripts('../natur/'+n+'.js?v='+v);da=true}
 const N=M.natur,alt={sm:M.skillMoves,fd:M.figureDecor,py:M.practiceYard,b:M.s.battle,r:Math.random,rng:M.s.rng,wm:M.shieldNearOff},uhr={clock:0},aus=[],satz=w.satz,bogen=satz==='schuetze'||satz==='feld',id='bs-'+w.id;
 const g=JSON.parse(JSON.stringify(w.g));if(!g.appearance){/* Stadtleute: Aussehen aus der Kennung wie kampfkern.js leuteFigur */const tuch=g.tuch,tal=g.talent;delete g.tuch;delete g.talent;if(tal!=null)g.potential=tal;if(M.ensureIdentity)M.ensureIdentity(g);g.appearance=Object.assign({},g.appearance||{},tuch?{cloth:tuch}:{})}
 const ge=g.enemyGear||(g.enemyGear={armor:{}}),alte=ge.weapon||g.equipment&&g.equipment.weapon,arm=alte&&alte.def==='crossbow';
 // Auf der Bühne halten alle einen Bogen: Eine Armbrusthaltung haben die Bühnen nicht. Schild und Zweitwaffe bleiben am Zaun
 ge.weapon=bogen?(alte&&alte.def==='bow'?Object.assign({},alte,{blood:0}):{id:'w-'+id,kind:'weapon',def:'bow',q:1,lb:50,rolls:{damage:1},durability:100,maxDurability:100,up:{sharp:0,durable:0,balance:0,penetration:0}}):null;ge.secondary=ge.shield=null;if(bogen)g.role='Fernkämpfer';
 if(g.equipment)g.equipment=Object.assign({},g.equipment,{weapon:null,secondary:null,shield:null});
 const helm=!!(ge.armor&&ge.armor.helm||g.equipment&&g.equipment.armor&&g.equipment.armor.helm),A=g.appearance||{},haut=A.skin||'#d39a72',haar=A.hair||'#3a2616';
 const c=new G.OffscreenCanvas(W*SK,H*SK),x=c.getContext('2d',{willReadFrequently:true}),a={g,team:0,ammo:9,energy:100,index:0,seed:0,baseX:0,baseY:0,x:0,y:0,a:0,down:false,fallSide:-1,id,cool:0,phase:0,moveSpeed:0,state:'idle',_ksLevel:w.blau?7:5,wind:0,swing:0,falls:0};
 let K=null;const R=(p,q,b,h,f)=>{x.fillStyle=f;x.fillRect(Math.round(p*2)/2,Math.round(q*2)/2,b,h)};
 // Köcher auf dem Rücken, Federn blau für Eigene
 const koecher=p=>{const X=p.chest.x,Y=p.chest.y,q=p.ctx,V=['#6f4826','#8a5e34','#4a2e18'],li=(s,t,u,z,f,d)=>{q.strokeStyle=f;q.lineWidth=d;q.lineCap='butt';q.beginPath();q.moveTo(s,t);q.lineTo(u,z);q.stroke()},poly=(L,f,r)=>{q.beginPath();L.forEach((k,i)=>q[i?'lineTo':'moveTo'](k[0],k[1]));q.closePath();q.fillStyle=f;q.fill();if(r){q.strokeStyle=O;q.lineWidth=1.3;q.lineJoin='round';q.stroke()}};
  q.save();poly([[X-13,Y-14],[X-5,Y-17],[X-2,Y+13],[X-8,Y+15]],V[0],1);li(X-11,Y-12,X-6,Y+13,V[1],2);li(X-13,Y-8,X-4,Y-11,'#c9a94e',1.4);li(X-9,Y+8,X-3,Y+6,V[2],1.6);for(let i=0;i<4;i++){const s=X-12+i*2.4,t=Y-19-(i*7%4)*1.4;li(s,t,s+1,Y-13,'#d2ab72',1);poly([[s-1.6,t-2],[s+1.6,t-3],[s+1.8,t+3],[s-1,t+4]],i%2?(w.blau?'#4f86c0':'#c23a2a'):'#efe6cf')}q.restore()};
 M.figureDecor=(b,p)=>{if(p.layer==='back'&&bogen)koecher(p);if(alt.fd)try{alt.fd(b,p)}catch(e){}K={head:{...p.head}};try{const m=p.ctx.getTransform();K.m=[m.a,m.b,m.c,m.d,m.e,m.f]}catch(e){}};
 const gesicht=h=>{const m=K&&K.m||[SK*.7117,0,0,SK*.7117,AX*SK,AY*SK],k=K&&K.head||{x:0,y:-62},X=(m[0]*k.x+m[2]*k.y+m[4])/SK-AX,Y=(m[1]*k.x+m[3]*k.y+m[5])/SK-AY;K=Object.assign(K||{},{kx:X,ky:Y});if(!h||helm||!(h.a||h.mu))return;
  const s=.6*Math.hypot(m[0],m[1])/SK/.7117,Q=(p,q,b,v2,f)=>R(p*s,q*s,Math.max(.5,b*s),Math.max(.5,v2*s),f);x.save();x.translate(X,Y);const wi=Math.atan2(m[1],m[0]);if(Math.abs(wi)>.03)x.rotate(wi);
  if(h.a){Q(-2.6,-3.6,6.4,5,haut);Q(4,-3.6,4.6,5,haut);if(h.a===1){Q(-1.6,-.6,4.2,1.3,O);Q(4.4,-.6,4,1.3,O);Q(-1.8,-3.6,4,1,haar);Q(4.4,-3.6,4,1,haar)}else{const z=h.a===2?5:3.8;Q(-2,-3.2,4.4,z,O);Q(4,-3.2,4.4,z,O);Q(-1.4,-2.6,3.4,z-1.2,'#fff8e4');Q(4.4,-2.6,3.4,z-1.2,'#fff8e4');Q(h.a===3?.6:0,-1.6,1.4,1.6,O);Q(h.a===3?4.4:5.4,-1.6,1.4,1.6,O);Q(-2,h.a===2?-5.4:-4.4,4.4,1,haar);Q(4.2,h.a===2?-5.4:-4.4,4,1,haar)}}
  if(h.mu===1){Q(1,5,5.4,4.6,O);Q(1.8,5.8,3.8,3,'#7a2018');Q(1.8,8,3.4,.9,'#c2564a')}if(h.mu===2){Q(.4,5.2,7,3.4,O);Q(1,5.8,5.8,2.2,'#f3ecd2');Q(2.6,5.8,.7,2.2,O);Q(4.8,5.8,.7,2.2,O)}if(h.mu===3){Q(0,4.8,7.6,1.2,O);Q(.8,5.6,6.2,2.8,O);Q(1.4,5.6,5,1.2,'#fff6dc');Q(1.8,6.8,4,1.2,'#8c2a20')}if(h.mu===4){Q(.6,6,2,1.2,O);Q(2.6,7,2,1.2,O);Q(4.6,6,2.4,1.2,O)}x.restore()};
 const leer=()=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.setTransform(SK,0,0,SK,AX*SK,AY*SK);x.imageSmoothingEnabled=false;K=null};
 const foto=(pose,z)=>{const D=x.getImageData(0,0,c.width,c.height),d=D.data;let l=1e9,r=-1,t=1e9,b=-1;for(let m=3;m<d.length;m+=4){if(d[m]&&d[m]<255)d[m]=(d[m-3]<90&&d[m]<130)?0:d[m]>127?255:0;if(d[m]){const i=m>>2,px=i%c.width,py=i/c.width|0;if(px<l)l=px;if(px>r)r=px;if(py<t)t=py;if(py>b)b=py}}
  if(r<0)throw Error('leeres Bild: '+pose);const b2=r-l+1,h2=b-t+1,o=new G.OffscreenCanvas(b2,h2);o.getContext('2d').putImageData(D,-l,-t,l,t,b2,h2);aus.push({pose,o,b:b2,h:h2,z:[AX*SK-l,AY*SK-t,Math.round(K.kx*2)/2,Math.round(K.ky*2)/2].concat(z||[])})};
 try{Math.random=()=>.3;M.shieldNearOff=true;M.practiceYard={visual:s=>s,state:uhr,owns:()=>false,speaking:()=>false};
  if(bogen){const z={...a,id:'bs-ziel',x:400,team:1,g:JSON.parse(JSON.stringify(g))};a.target=z.id;const KS=1.12,WI=.55/KS,SW=.3/KS,LOS=satz==='feld'?3.2:5,L=satz==='feld'?[['bereit',2],['bereit',2.4]]:[['bereit',2],['bereit',2.65],['bereit',3.3],['bereit',3.95]];
   if(satz==='schuetze'){[.5,.45,.4,.35,.31,.27,.23,.19,.15,.1].forEach(d=>L.push(['zieht',LOS-d]));[.06,.045,.03].forEach(d=>L.push(['haelt',LOS-d]));[.005,.03,.06,.1,.16,.26,.4,.55].forEach(d=>L.push(['los',LOS+d]));[.72,.85,.98,1.1,1.22,1.4].forEach(d=>L.push(['holt',LOS+d]))}
   else[.4,.25,.06].forEach(d=>L.push(['zielt',LOS-d]));
   L.sort((p,q)=>p[1]-q[1]);M.s.battle={id:'bs'+w.id,time:0,actors:[a,z],leaders:[]};MERK.forEach(m=>m.clear());N.kern.vergiss();let i=0;for(let t=satz==='feld'?1.2:0;t<LOS+1.9&&i<L.length;t+=1/60){a.wind=a.swing=0;a.state='idle';a.cool=0;M.s.battle.time=uhr.clock=t;const d=LOS-t;if(d>0&&d<=WI){a.windMax=.55;a.wind=Math.max(1e-4,d*KS);a.state='attack';a.technique='slash'}else if(d>0)a.cool=(d-WI)*KS;else if(-d<SW){a.swingKind='shoot';a.swingMax=.3;a.swing=Math.max(1e-4,.3+d*KS);a.cool=2}else a.cool=2;
    leer();M.renderLudusActors(x,[a]);while(i<L.length&&t>=L[i][1]-1/120){const pf=N.bogen&&N.bogen.von&&N.bogen.von(a);gesicht(null);foto(L[i][0],pf&&pf.pf&&/bereit|zieht|haelt|zielt/.test(L[i][0])?[Math.round(pf.pf.x*.6*2)/2,Math.round(pf.pf.y*.6*2)/2,+pf.pf.w.toFixed(2)]:null);i++;if(L[i]&&t<L[i][1]-1/120)break}}
   const f=Object.values(N.kern.aus);if(f.length)throw f[0]}
  M.s.battle=null;if(satz==='traeger'){leer();M.renderLudusActors(x,[{...a,down:true}]);gesicht(null);foto('tot')}
  const S=SATZ[satz];for(const pose in S)for(const h of S[pose]){leer();uhr.clock=0;M.skillMoves={active:true,motion:(b,q,r)=>{r.lean+=h.l;r.tilt+=h.n;return r},evade:()=>({lift:h.t,feet:{r:{x:h.r[0]-9,y:h.r[1],toe:h.r[1]<-2?-.35:0},l:{x:h.f[0]+9,y:h.f[1],toe:0}}}),pose:()=>({main:{x:h.m[0],y:h.m[1]},off:{x:h.o[0],y:h.o[1]},angle:bogen?-.9:0})};
   M.renderLudusActors(x,[{...a,state:'guard',practice:true,closeCombat:!bogen,ammo:0,armFront:false,eyesClosed:false}]);gesicht(h);foto(pose)}
 }finally{M.skillMoves=alt.sm;M.figureDecor=alt.fd;M.practiceYard=alt.py;M.s.battle=alt.b;Math.random=alt.r;M.s.rng=alt.rng;M.shieldNearOff=alt.wm}
 // packen: so tief wie möglich, größte zuerst (wie tools/bs7-figuren.cjs)
 const B=Math.max(...aus.map(e=>e.b+1),Math.ceil(Math.sqrt(aus.reduce((n,e)=>n+(e.b+1)*(e.h+1),0))*1.05/32)*32),Hh=new Int32Array(B+1),ord=aus.slice().sort((p,q)=>q.h-p.h);let Y=0;for(const e of ord){const b=e.b+1,h=e.h+1;let bx=0,by=1e9;for(let X=0;X+b<=B+1;X+=2){let y=0;for(let i=X;i<X+b&&y<by;i++)if(Hh[i]>y)y=Hh[i];if(y<by){by=y;bx=X}}for(let i=bx;i<bx+b;i++)Hh[i]=by+h;e.x=bx;e.y=by;Y=Math.max(Y,by+h)}
 const f=new G.OffscreenCanvas(B,Y),q=f.getContext('2d'),posen={};for(const e of aus){q.drawImage(e.o,e.x,e.y);(posen[e.pose]=posen[e.pose]||[]).push([e.x,e.y,e.b,e.h].concat(e.z))}return{bild:f.transferToImageBitmap(),posen}}
G.onmessage=e=>{const d=e.data,t0=G.performance.now();try{const r=male(d);r.nr=d.nr;r.ms=Math.round(G.performance.now()-t0);G.postMessage(r,[r.bild])}catch(x){G.postMessage({nr:d.nr,fehler:String(x&&x.stack||x)})}};
})(self);
