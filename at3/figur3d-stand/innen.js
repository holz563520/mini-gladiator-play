// WAS DIE DATEI TUT: KD4c1 (KAMPF3D_FAHRPLAN.md): Innenleben des Körpers aus KD3: Knochen, Organe, Adern, Sehnen, Kreislauf, Atem, Schmerz, Bewusstsein. Reine Rechnung ohne Browser, Bild, Uhr und Zufall. Zahlen und Bauplan: innen-werte.js.
// const I=KD4INNEN(M,{wille 0..100, robust 0..100}) hängt es an den Mann aus muskeln.js (M.innen). I.treffer(…) = eine Waffe trifft, danach folgt alles von selbst: humpeln, langsamer werden, fallen, bewusstlos, verbluten.
// I.treffer({art:'stich'|'schnitt'|'stumpf', teil, p, ri, tiefe, breite, wucht, kante, umkreis}): p und ri am Körperteil (Bezugspunkt wie im Bauplan) oder welt:true. Wie tief und wie wuchtig eine Waffe wirklich kommt, rechnet KD4c2.
// Gerechnet wird beim Treffer (Weg durch den Körper) und der Kreislauf zehnmal je Sekunde. I.spiel() gibt Körperteile und Verletzungen so, wie das Spiel sie kennt.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,P=node?require('./physik.js'):W.KD3PHYSIK,ST=node?require('./innen-werte.js'):W.KD4INNENWERTE,{T,G,TEIL,MITTE,qd,qk,cl,lies}=P;
const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},sanft=u=>{u=cl(u,0,1);return u*u*(3-2*u)},stufe=(v,[a,b])=>sanft((v-a)/(b-a));
const S=['R','L'],WIRBEL=[['halswirbel','halsmark'],['brustwirbel','brustmark'],['lendenwirbel','lendenmark']],amGelenk=(t,p)=>{const n=TEIL[t];return/^fuss/.test(n)||/^(oberarm|unterarm|wade)/.test(n)&&p[1]<3||/^unterarm/.test(n)&&p[1]>12},amStab=(p,a,b)=>{const u=sub(b,a),l=dot(u,u),t=l?cl(dot(sub(p,a),u)/l,0,1):0;return len(sub(p,add(a,u,t)))};
// ══════ Bauplan → Liste ══════ jedes Stück: {n Name, art, seite, t Teil (Nummer), a, b, r, fest, txt}. Der Brustkorb wächst mit den Schultern
function bauplan(K,PL=ST.PLAN){const br=cl(K.sw/10.55,.85,1.2),rf=K.mann.rumpf||{b:9.9,t:6.7,bb:8,bt:6},L=[],teil=(q,s)=>T[/^(kopf|brust|becken)$/.test(q)?q:q+S[s]];
 const sp=(p,s,q)=>p&&[p[0]*(s?1:-1)*(q==='brust'?br:1),p[1],p[2]],neu=(art,n,q,s,x)=>L.push({n:n+(s==null?'':S[s]),art,grund:n,s,t:teil(q[0],s),a:s==null?q[1]:sp(q[1],s,q[0]),b:s==null?q[2]:sp(q[2],s,q[0]),r:q[3],...x});
 for(const n in PL.knochen)neu('knochen',n,PL.knochen[n],null,{fest:PL.knochen[n][4],txt:PL.knochen[n][5]});
 for(const s of[0,1]){for(const n in PL.knochenS)neu('knochen',n,PL.knochenS[n],s,{fest:PL.knochenS[n][4],txt:PL.knochenS[n][5]});for(const n in PL.organeS)neu('organ',n,PL.organeS[n],s,{txt:PL.organeS[n][4]});for(const n in PL.adernS)neu('ader',n,PL.adernS[n],s,{txt:PL.adernS[n][4]});for(const n in PL.sehnenS)neu('sehne',n,PL.sehnenS[n],s,{txt:PL.sehnenS[n][4]})}
 for(const n in PL.organe)neu('organ',n,PL.organe[n],null,{txt:PL.organe[n][4]});
 /* KD4c1-3 */for(const n in PL.adern)neu('ader',n,PL.adern[n],null,{txt:PL.adern[n][4]});for(const n in PL.mark)neu('mark',n,PL.mark[n],null,{txt:PL.mark[n][4]});for(const q of L)if(PL.spalt&&PL.spalt[q.grund])q.spalt=PL.spalt[q.grund];
 const kb=PL.korb,korb={...kb,achse:[kb.achse[0]*br,kb.achse[1],Math.min(kb.achse[2],rf.t-.9)]};
 // Haut je Teil
 const H=TEIL.map((n,t)=>{const g=n.replace(/[RL]$/,''),q=PL.huelle[g];if(q)return[q];if(n==='brust')return[[[0,-.6,0],[0,9,0],rf.b,rf.t],PL.huelle.hals];return[[[0,-9,0],[0,3,0],rf.bb,rf.bt]]});
 return{L,korb,H,JE:TEIL.map((_,t)=>L.map((q,i)=>i).filter(i=>L[i].t===t&&L[i].a))/* je Körperteil nur seine eigenen Stücke */,GLEICH:PL.gleich||{},N:Object.fromEntries(L.map((q,i)=>[q.n,i]))}}
// Tiefe unter der Haut (negativ = innen): Kapsel mit ovalem Querschnitt
const haut=(p,[a,b,rx,rz])=>{const u=sub(b,a),l=dot(u,u),t=l?cl(dot(sub(p,a),u)/l,0,1):0,d=sub(p,add(a,u,t));return Math.hypot(d[0]/rx,d[1]/Math.min(rx,rz),d[2]/rz)-1};
// Brustkorb: {schale, rippe, seite}
const imKorb=(p,k)=>{const d=[p[0]/k.achse[0],(p[1]-k.mitte[1])/k.achse[1],p[2]/k.achse[2]],r=Math.hypot(...d),m=(k.achse[0]+k.achse[2])/2;if(Math.abs(r-1)*m>k.dick/2)return null;if(p[2]>0&&Math.abs(p[0])<k.vorn)return null;/* dort sitzt das Brustbein */if(p[2]>0&&p[1]>k.bogen[0]+Math.abs(p[0])*k.bogen[1])return null;/* unter dem Rippenbogen ist der Bauch frei */const y=p[1]-p[2]*k.schraeg*.6+20*k.abstand;return{rippe:y%k.abstand<k.rippe,s:p[0]>0?1:0}};
// Körperteil des Spiels (18 Namen) zu einer Stelle am Teil der Physik
const spielTeil=(t,p)=>{const n=TEIL[t],s=/L$/.test(n)?'l':'r';if(n==='kopf')return'head';if(n==='brust')return p[1]<-5.2&&Math.abs(p[0])<4?'neck':p[1]>5.4&&Math.abs(p[2])>1?'belly':'chest';if(n==='becken')return'belly';if(/^oberarm/.test(n))return p[1]<3?s+'s':s+'ua';if(/^unterarm/.test(n))return p[1]>12.4?s+'h':s+'fa';if(/^schenkel/.test(n))return s+'t';if(/^wade/.test(n))return s+'sh';return s+'f'};

function Innen(M,o={}){const K=M.K,Q=o.WERTE||ST.WERTE,B=bauplan(K,o.PLAN),{L,N,korb}=B,wille=cl((o.wille??50)/100,0,1),erf=(M.stufe-1)/9,festK=Q.bruch.robust[0]+Q.bruch.robust[1]*(o.robust??50),KR=Q.kreislauf,AT=Q.atem;
 // schaden: Organ, Ader, Sehne 0..1 · Knochen 0 heil, 1 angebrochen, 2 gebrochen, 3 zertrümmert
 const I={M,B,WERTE:Q,krumm:0,schaden:new Float64Array(L.length),muskel:new Float64Array(P.N)/* durchtrennte Fläche je Teil */,wunden:[],spuren:[],blut:100,druck:1,puls:KR.puls[0],luft:1/* wie viel Luft die Muskeln haben: Ausdauer */,sauer:1/* Sauerstoff im Blut: davon leben Kopf und Herz */,beutel:0/* Blut im Herzbeutel */,muskeln:1,kollaps:[0,0],schmerz:0,ko:0,dumpf:0,hirndruck:0,versorgt:1,wach:1,tot:false,ursache:'',ohneLuft:0,
  gelenk:new Float64Array(P.NG).fill(1),bein:[1,1],lahm:[0,0],arm:[1,1],kraft:1,tempo:1,schwindel:0,atem:{takt:AT.zug[0],tiefe:.3,phase:0},stuerze:0,halt:null,verlust:0,aussen:0,innenBlut:0,ereignis:[],zug:0,ab:[]/* abgetrennte Körperteile */,stumpf:[null,null]/* KD9c2-3: rechts, links: null oder t, sh, f = dort ist das Bein ab oder hängt nur noch */,versucht:false/* er hat schon einmal versucht, mit einem Bein aufzustehen */};
 const sch=n=>I.schaden[N[n]]||0,/* Rückenmark, so gezählt wie ein Wirbel: 0 heil, 1 angebrochen oder angeritzt, 2 und mehr durchtrennt */mark=(w,m)=>{const x=sch(m);return Math.max(sch(w),x>=Q.folge.markDurch?2:x>=.12?1:0)},melde=(was,x)=>{I.ereignis.push([+M.zeit.toFixed(2),was,x]);M.ereignis.push([M.nr,was,x])},welt=(t,p)=>lies.punkt(K,t,p),ort=(t,p)=>{const v=qd(qk(lies.q(K,t)),[p[0]-K.X[3*t],p[1]-K.X[3*t+1],p[2]-K.X[3*t+2]]);return add(v,MITTE[t])};
 I.welt=welt;I.ort=ort;
 // ══════ Ein Weg durch den Körper ══════ gerade Linie in Welt-Orten, in kleinen Stücken. Gibt, was getroffen ist und wo es anfängt
 const FEIN=.22;
 function strahl(von,ri,tiefe,breite,wucht,nurHaut,spitze,hieb){let p=von,drin=-1,q=null;for(let i=0;i<260&&drin<0;i++){for(let t=0;t<P.N&&drin<0;t++){const l=ort(t,p);if(B.H[t].some(h=>haut(l,h)<0)){drin=t;q=l}}if(drin<0)p=add(p,ri,FEIN)}if(drin<0)return null;const aus={welt:p,t:drin,p:q,tief:0,weg:new Map(),fleisch:new Map(),knochen:null};if(nurHaut)return aus;
  let rest=tiefe,W0=wucht,hinten=null/* Wirbel, zwischen denen die Spitze von hinten hineingeht */;const treffe=(i,x)=>{const w=aus.weg.get(i);if(!w)aus.weg.set(i,{ab:aus.tief,x,lang:FEIN,p});else{w.x=Math.max(w.x,x);w.lang+=FEIN}};
  const hart=(i,p0)=>{/* Knochen im Weg: kommt sie durch? */if(aus.weg.has(i)){aus.weg.get(i).lang+=FEIN;return true}const f=L[i].fest*festK*Q.bruch.spitze*(1-.25*I.schaden[i]);aus.weg.set(i,{ab:aus.tief,x:W0/f,lang:FEIN,p:p0});if(W0<f){aus.knochen=i;return false}const W1=W0;W0-=f*.7;rest*=hieb?Math.max(Q.bruch.rest,W0/W1)/* KD4c1-4: Ein Hieb mit viel Wucht wird vom Knochen kaum gebremst, die Tiefe schrumpft nur so weit wie die Wucht */:Q.bruch.rest;return true};
  while(rest>0){let innen=false;for(let t=0;t<P.N;t++){const l=ort(t,p);if(!B.H[t].some(h=>haut(l,h)<0))continue;innen=true;aus.fleisch.set(t,(aus.fleisch.get(t)||0)+FEIN);
    if(t===T.brust){const k=imKorb(l,korb);if(k&&k.rippe&&!hart(N['rippen'+S[k.s]],p)){rest=0;break}}
    for(const i of B.JE[t]){const s=L[i],d=amStab(l,s.a,s.b);if(s.art==='knochen'){if(spitze&&s.spalt&&d<s.r){const[y0,je,h]=s.spalt,y=(l[1]-y0)/je;if(Math.abs(y-Math.round(y))*je<h&&(hinten===i||!aus.weg.has(i)&&l[2]<s.a[2]+(s.b[2]-s.a[2])*cl((l[1]-s.a[1])/(s.b[1]-s.a[1]),0,1))){hinten=i;continue}}/* der Schädel ist hohl: hart ist nur die Schale */if(d<s.r&&(s.grund!=='schaedel'||d>s.r-1.1)&&!hart(i,p)){rest=0;break}}else{const z=s.r+(s.art==='mark'?.3/* der Knochen hält eine breite Klinge weg, nur die Spitze selbst reicht hin */:breite/2*(s.art==='organ'?.6:1));if(d<z)treffe(i,s.art==='organ'?cl((z-d)/s.r,0,1):cl((z-d)/(s.r*1.3),0,1))}}if(rest<=0)break}
   if(rest<=0)break;if(!innen){aus.durch=true;break}p=add(p,ri,FEIN);aus.tief+=FEIN;rest-=FEIN}aus.ende=p;return aus}
 I.haut=(von,ri)=>strahl(von,ri,0,0,0,true);// wo trifft diese Gerade die Haut? {t Teil, p Ort am Teil}
 // ══════ Eine Verletzung eintragen ══════ gemeinsam für Treffer und Messung (tools/innen-organe.cjs)
 const BL=Q.blutung,S0=Q.schmerz,wunde0=(kind,teil,rate,aussen,gerinnt,schmerz,i,x)=>{const w={kind,teil,rate,aussen,gerinnt,schmerz,alter:0,struktur:i==null?null:L[i].n,txt:i==null?null:L[i].txt,x,spur:I.spuren.length,verband:false};I.wunden.push(w);return w};
 // Organ, Ader oder Sehne i mit Schaden x (0..1)
 I.verletze=(i,x,ort)=>{const s=L[i],b=BL[s.grund];I.schaden[i]=Math.min(1,I.schaden[i]+x);if(s.art==='mark')return wunde0(s.grund==='halsmark'&&I.schaden[i]>=Q.folge.markDurch?'neckbreak':'deepstab',spielTeil(s.t,s.a),0,1,100,S0.mark,i,x);if(s.art==='sehne')return wunde0('sinew',spielTeil(s.t,s.a),.05,1,40,S0.sehne*x,i,x);const rate=b[0]*Math.pow(x,b[3]||Q.klein);
  if(s.art==='ader'&&s.s==null)/* tief im Rumpf: gezählt wird, wo die Waffe hineinging */return wunde0('deepstab',/^(chest|belly)$/.test(ort)?ort:s.t===T.becken?'belly':'chest',rate,b[1],b[2],S0.ader,i,x);
  if(s.art==='ader')return wunde0('deepcut',s.grund==='halsader'?'neck':s.grund==='achselader'?(s.s?'ls':'rs'):spielTeil(s.t,s.a),rate,b[1],b[2],S0.ader,i,x);
  return wunde0(({lunge:'lung',herz:'heart',leber:'liver',milz:'spleen',niere:'kidney',darm:'gut',magen:'gut',luftroehre:'larynx',gehirn:'skullfracture'})[s.grund],s.grund==='gehirn'?'head':s.grund==='luftroehre'?'neck':s.grund==='herz'||s.grund==='lunge'?'chest':'belly',rate,b[1],b[2],S0.organ*(.5+.5*x),i,x)};
 // Gehirn und Genick wirken im selben Augenblick. oben = ganz oben am Schädel durchtrennt
 I.schlagartig=oben=>{const g=sch('gehirn'),KQ=Q.kopf;if(g>=KQ.hirn)return sterbe('Tödliche Schädelverletzung');if(oben&&mark('halswirbel','halsmark')>=2)return sterbe('Genickbruch');if(g>0){I.hirnblut=Math.max(I.hirnblut||0,KQ.blut[0]*Math.pow(g,KQ.blut[1]));I.ko=Math.max(I.ko,g>=KQ.aus?1e6:KQ.stich);I.dumpf=Math.max(I.dumpf,KQ.stich*3);I.wach=0}folgen()};
 // ══════ Ein Bein trägt nicht mehr (KD9c2-3) ══════ abgetrennt oder nur noch an Haut und Muskel. k = t, sh, f, y = Höhe des Schnitts am Glied. Der Körper dazu (Sturz, kein Halt mehr, ein Versuch aufzustehen) steht in muskeln.js
 const HOCH={t:[6,12.4],sh:[3.4,11],f:[12.4,13]}/* dort sitzt der Stumpf im Bild (KD9STUMPF.TEILE) */,beinAus=(s,k,sp,haengt)=>{const alt=I.stumpf[s],R='fsht';if(alt&&R.indexOf(alt)>R.indexOf(k))return;I.stumpf[s]=k;const g=k==='t'?'schenkel':'wade',n=TEIL[sp.t],[lo,hi]=HOCH[k],y=n.startsWith(g)?cl(sp.p[1],lo,hi):n.startsWith('schenkel')?lo:hi;if(M.beinWeg)M.beinWeg(s,k,y,haengt)};
 // Hängt es nur noch? Dieselbe Frage wie KD9HAENGT.finde (wunden/kd9c2-2.js): Knochen durch und tiefer als die halbe Dicke
 const beinHaengt=(sp,neu)=>{const n=TEIL[sp.t];if(sp.art!=='schnitt'||!/^(schenkel|wade)/.test(n))return;const e=n.slice(-1);let k=null;for(const w of neu)if(w.x>=2){if(w.struktur==='schenkel'+e)k='t';else if(w.struktur==='wade'+e)k??='sh'}if(!k)return;if(!sp.durch){const r=norm(sp.ri);let d=0;while(d<14&&B.H[sp.t].some(h=>haut(add(sp.p,r,d+.1),h)<0))d+=.1;if(sp.tief<Q.bein.halb*d)return}beinAus(e==='L'?1:0,k,sp,true)};
 I.versucht1=()=>{I.versucht=true;folgen()};
 // ══════ Treffer ══════
 // BF2-14: welche Knochen liegen auf dieser Geraden? Verletzt nichts. [[Name, Stücklänge]]
 I.knochenAuf=(von,ri)=>{const s=strahl(von,ri,1e4,0,1e6);return s?[...s.weg].filter(([i])=>L[i].art==='knochen').map(([i,w])=>[L[i].grund,w.lang]):[]};
 I.treffer=q=>{const t=q.welt?-1:T[q.teil],ri=norm(q.welt?q.ri:qd(lies.q(K,t),q.ri)),von=q.welt?q.p:welt(t,q.p),breite=q.breite??2,tiefe=q.tiefe??0,wucht=q.wucht??0,neu=[],teile=new Map(),br=new Map(),fl=new Map();let kopf=null;
  const tiefDrin=(i,w)=>.35+.65*cl(w.lang/(L[i].r*1.6),0,1),merke=(m,k,v)=>{const a=m.get(k);if(!a||a.x<v.x)m.set(k,v)};
  if(q.art==='stumpf'){// die Wucht läuft in den Körper hinein und wird mit dem Abstand kleiner
   const e=strahl(von,ri,0,0,0,true);if(!e)return null;kopf=e;const um=q.umkreis??3.2,E=[...Array(12)].map((_,i)=>add(e.welt,ri,i*.5));
   for(let i=0;i<L.length;i++){const s=L[i];if(s.art!=='knochen'&&s.art!=='organ')continue;let d=1e9;if(s.grund==='rippen'){for(const w of E){const l=ort(s.t,w);if((l[0]>0?1:0)===s.s&&!(l[2]>0&&Math.abs(l[0])<korb.vorn)&&l[1]>-6.5&&l[1]<(l[2]>0?korb.bogen[0]+Math.abs(l[0])*korb.bogen[1]+1:9.4)){const m=Math.hypot(l[0]/korb.achse[0],(l[1]-korb.mitte[1])/korb.achse[1],l[2]/korb.achse[2]);d=Math.min(d,Math.max(0,m-1)*6)}}}else{const a=welt(s.t,s.a),b=welt(s.t,s.b);for(const w of E)d=Math.min(d,amStab(w,a,b)-s.r)}
    const x=wucht*cl(1-Math.max(0,d-.6)/um,0,1);if(x<=0)continue;if(s.art==='knochen')br.set(i,{x:x/(s.fest*festK*(1-Q.bruch.vorher*I.schaden[i])),ab:0});else if(s.art==='organ'&&s.grund!=='gehirn')teile.set(i,{x:cl((x-150)/260,0,1),ab:0})}
   fl.set(e.t,wucht*.022);
   // ein gebrochener Rippenbogen sticht nach innen, ein Schädelbruch drückt aufs Gehirn
   for(const s of[0,1]){const b=br.get(N['rippen'+S[s]]);if(b&&b.x>=Q.bruch.stufen[2])merke(teile,N['lunge'+S[s]],{x:cl((b.x-2.2)*.45,0,.8),ab:2})}
   const sd=br.get(N.schaedel);if(sd){const a=sd.x;if(a>Q.kopf.ko[0]){const d=Q.kopf.dauer*cl((a-Q.kopf.ko[0])/(Q.kopf.ko[1]-Q.kopf.ko[0]),0,1.6)*(1.2-.4*wille);if(a>1)I.ko=Math.max(I.ko,d);I.dumpf=Math.max(I.dumpf,d*3)}if(a>=3.6)merke(teile,N.gehirn,{x:cl((a-3)/2,0,1),ab:2})}
  }else{const hl=q.art==='schnitt'?len(q.kante||[0,0,0]):0,/* KD4c1-4: festes Raster von der Mitte der Schneide aus. Eine breitere Klinge bekommt außen Stellen dazu, die innen bleiben, wo sie sind: Breiter ist nie harmloser */n=q.art!=='schnitt'?0:hl<.4?1:2*Math.ceil(hl/.8-1e-9),/* die äußerste Stelle zählt nur, soweit die Schneide reicht: ende = Breite dort */ende=hl-(n/2-1)*.8,kante=q.kante&&(q.welt?q.kante:qd(lies.q(K,t),q.kante));let R=[];for(let i=0;i<=n;i++){const f0=!n?0:n===1?i*2-1:(i-n/2)*.8/hl,f=cl(f0,-1,1),s=strahl(kante?add(von,kante,f0):von,ri,q.art==='schnitt'?tiefe*Math.sqrt(1-.6*f*f):tiefe,q.art==='schnitt'?.8:breite,q.art==='schnitt'?wucht*(1-.4*f*f):wucht,false,q.art==='stich',q.art==='schnitt');if(s)R.push([f,s,n>1&&(i===0||i===n)?ende:.8])}if(!R.length)return null;R.sort((a,b)=>Math.abs(a[0])-Math.abs(b[0]));kopf=R[0][1];
   for(const[,s,br0]of R){if(br0>=.4)for(const[i,w]of s.weg)merke(L[i].art==='knochen'?br:teile,i,{x:L[i].art==='organ'?w.x*tiefDrin(i,w):w.x,ab:w.ab,p:w.p});for(const[t1,l]of s.fleisch)fl.set(t1,(fl.get(t1)||0)+l*(q.art==='schnitt'?br0:Math.min(breite,3)*.8))}
   // Länge des Schadens in Organen zählt mit
   for(const[i,w]of teile)if(L[i].art==='organ')w.x=cl(w.x*(.55+breite*.18),0,1)}
  const haupt=spielTeil(kopf.t,kopf.p),spur={art:q.art,t:kopf.t,p:kopf.p,ri:qd(qk(lies.q(K,kopf.t)),ri),tief:kopf.tief||0,durch:!!kopf.durch,kante:q.kante&&qd(qk(lies.q(K,kopf.t)),q.welt?q.kante:qd(lies.q(K,t),q.kante)),teil:haupt,wucht,nr:M.nr,folgt:[]};
  const wunde=(...a)=>{const w=wunde0(...a);neu.push(w);return w};
  // Knochen
  for(const[i,{x}]of br){const s=L[i],b=Q.bruch.stufen,g=x>=b[2]?3:x>=b[1]?2:x>=b[0]?1:0;if(!g||g<=I.schaden[i])continue;if(q.art!=='stumpf'&&g>2&&!['hand','fuss','kiefer'].includes(s.grund))I.schaden[i]=s.grund==='rippen'&&q.art==='stich'?1/* eine Spitze bricht eine Rippe, nicht die ganze Reihe */:2;else I.schaden[i]=s.grund==='rippen'&&q.art==='stich'?1:g;const h=I.schaden[i],mitte=add(s.a||[(s.s?1:-1)*6,2,2],s.b?sub(s.b,s.a):[0,0,0],.5),pt=s.grund==='rippen'?'chest':s.grund==='becken'||s.grund==='lendenwirbel'?'belly':s.grund==='halswirbel'?'neck':s.grund==='schluesselbein'?(s.s?'ls':'rs'):s.grund==='schaedel'||s.grund==='kiefer'?'head':spielTeil(s.t,mitte);
   const kind=s.grund==='rippen'?(h>1?'ribseries':'ribs'):s.grund==='schaedel'?(h>1?'skullfracture':'concussion'):({brustbein:'sternum',becken:'pelvis',schluesselbein:'collarbone',halswirbel:'neckbreak'})[s.grund]||['','fracture','badfracture','shatter'][h];wunde(kind,pt,BL.knochen[0]*h*(s.r>1.2?1.6:1),BL.knochen[1],BL.knochen[2],S0.bruch[h-1]*(s.grund==='rippen'?S0.rippen:1),i,h);spur.folgt.push(s.n);if(s.grund==='schaedel'&&h>1)I.hirnblut=h>2?2:1}
  // Dieselbe Ader in Brust und Becken: nur das schwerer getroffene Stück
  for(const n in B.GLEICH){const a=N[n],b=N[B.GLEICH[n]],A=teile.get(a),C=teile.get(b);if(A&&C)teile.delete(A.x>C.x?b:a)}
  // Organe, Adern, Sehnen, Rückenmark
  for(const[i,{x}]of teile){const s=L[i];if(x<.12)continue;neu.push(I.verletze(i,x,haupt));spur.folgt.push(s.n)}
  // Ein gebrochener Wirbel durchtrennt das Rückenmark
  for(const[w,m]of WIRBEL)if(sch(w)>=2&&N[m]!=null&&sch(m)<1){I.schaden[N[m]]=1;if(!spur.folgt.includes(m))spur.folgt.push(m)}
  // Fleisch und Haut
  for(const[t1,f]of fl){I.muskel[t1]+=q.art==='stumpf'?f*.5:f;if(t1===kopf.t){const tief=q.art==='schnitt'?tiefe:kopf.tief,k=q.art==='stumpf'?(haupt==='head'&&wucht>35?'concussion':q.gelenk&&wucht>q.gelenk&&amGelenk(t1,kopf.p)?'joint':'bruise'):q.art==='stich'?(tief>5?'deepstab':'stab'):tief>2.2?'deepcut':tief>.8?'cut':'scrape';if(!(q.art==='stumpf'&&neu.some(w=>w.teil===haupt)))wunde(k,haupt,q.art==='stumpf'?0:BL.fleisch[0]*f,1,BL.fleisch[2],Math.min(.3,S0.fleisch*f*(q.art==='stumpf'?6:1)+.05),null,f)}}
  I.spuren.push(spur);beinHaengt(spur,neu);neu.sort((a,b)=>b.rate+b.schmerz*2-a.rate-a.schmerz*2);I.zeigt=neu.length?spur:I.zeigt;melde('getroffen',neu.map(w=>w.kind+' '+w.teil).join(', '));{const h=br.get(N.halswirbel)||teile.get(N.halsmark),p=h&&(h.p||kopf.welt);I.schlagartig(!!p&&mark('halswirbel','halsmark')>=2&&ort(T.brust,p)[1]<Q.kopf.oben)}
  return{spur,wunden:neu}};
 // ══════ Gezogener Schnitt (BF2-23) ══════ Eine Klinge liegt an und wird hin und her gezogen (KD4SCHADEN.zieht). C = {t Teil, p Ort auf der Haut, ri hinein, kante halbe Schneide}, alles am Teil, tief in Punkten. Derselbe Schnitt wird tiefer: Die Wunden in C.w wachsen mit, neue kommen nur dazu, wenn etwas Neues erreicht ist. Knochen hält eine gezogene Klinge auf
 const schnittWelt=C=>{const q=lies.q(K,C.t),ri=norm(qd(q,C.ri));return{ri,kante:qd(q,C.kante),von:add(welt(C.t,C.p),ri,-.6)}};
 // Was liegt unter dieser Stelle? [{ab, bis (Punkte unter der Haut), art, grund}], vorn zuerst
 I.schichten=C=>{const{ri,von}=schnittWelt(C),s=strahl(von,ri,14,0,1e9);return s?[...s.weg].map(([i,w])=>({ab:w.ab,bis:w.ab+w.lang,art:L[i].art,grund:L[i].grund})).sort((a,b)=>a.ab-b.ab):[]};
 I.schneide=(C,tief,schmerz=[.05,0])=>{const{ri,kante,von}=schnittWelt(C),hl=len(kante),n=Math.max(2,Math.round(hl*2/.5)),je=hl*2/n,teile=new Map(),fl=new Map(),neu=[];let mitte=0,lang=0;const m0=strahl(von,ri,0,0,0,true);if(!m0)return null;const e0=dot(sub(m0.welt,von),ri);
  for(let k=0;k<=n;k++){const o=add(von,kante,k/n*2-1),h=strahl(o,ri,0,0,0,true);if(!h)continue;/* Die Klinge ist gerade, das Glied ist rund: Außen kommt sie später an */const d=tief-(dot(sub(h.welt,o),ri)-e0);if(d<=0)continue;const s=strahl(o,ri,Math.min(d,tief+1),.8,0);lang+=je;if(k===n>>1)mitte=s.tief;for(const[i,w]of s.weg){if(L[i].art==='knochen')continue;const a=teile.get(i);if(!a)teile.set(i,{x:w.x,lang:w.lang});else{a.x=Math.max(a.x,w.x);a.lang=Math.max(a.lang,w.lang)}}for(const[t1,l]of s.fleisch)fl.set(t1,(fl.get(t1)||0)+l*je)}
  if(!C.w){C.w=new Map();C.fl=new Map();C.nr=I.spuren.length;I.spuren.push(C.spur={art:'schnitt',t:m0.t,p:m0.p,ri:qd(qk(lies.q(K,m0.t)),ri),tief,durch:false,kante:qd(qk(lies.q(K,m0.t)),kante),teil:spielTeil(m0.t,m0.p),wucht:0,nr:M.nr,folgt:[],gezogen:true})}
  /* Das Bild (wunden/) baut eine Wunde nur einmal, beim ersten Anblick. Wird aus dem Kratzer ein tiefer Schnitt, bekommt es dafür eine zweite Spur, die Wunden ziehen mit um */
  if(!C.offen&&tief>1.25){C.offen=true;C.nr=I.spuren.length;I.spuren.push(C.spur={...C.spur,tief,nr:M.nr,folgt:C.spur.folgt.slice()});for(const w of C.w.values())w.spur=C.nr}
  C.spur.tief=tief;for(const[i,a]of teile){const s=L[i],x=s.art==='organ'?cl(a.x*(.35+.65*cl(a.lang/(s.r*1.6),0,1))*.91,0,1):a.x;if(x<.12)continue;const w=C.w.get(i);if(!w){const q=I.verletze(i,x,C.spur.teil);q.spur=C.nr;q.x=x;C.w.set(i,q);C.spur.folgt.push(s.n);neu.push(q)}else if(x>w.x+.01){I.schaden[i]=Math.min(1,I.schaden[i]+x-w.x);if(s.art==='sehne')w.schmerz=S0.sehne*x;else if(s.art!=='mark'){const b=BL[s.grund];w.rate=b[0]*Math.pow(x,b[3]||Q.klein);if(s.art==='organ')w.schmerz=S0.organ*(.5+.5*x)}w.x=x;w.alter=0}}
  let f=0;for(const[t1,v]of fl){const alt=C.fl.get(t1)||0;if(v>alt){I.muskel[t1]+=v-alt;C.fl.set(t1,v)}f+=v}
  {const kind=tief>2.2?'deepcut':tief>.8?'cut':'scrape',rate=BL.fleisch[0]*f,sm=Math.min(.3,S0.fleisch*f+schmerz[0]+schmerz[1]*lang);let w=C.w.get('haut');if(!w){w=wunde0(kind,C.spur.teil,rate,1,BL.fleisch[2],sm,null,f);w.spur=C.nr;C.w.set('haut',w);neu.push(w)}else if(f>w.x){w.kind=kind;w.rate=rate;w.schmerz=Math.max(w.schmerz,sm);w.x=f;w.alter=0}}
  if(neu.length)melde('getroffen',neu.map(w=>w.kind+' '+w.teil).join(', '));I.zeigt=C.spur;folgen();return{neu,tief:mitte}};
 // ══════ Abgetrennt (KD4c2) ══════ was: hals, oberarm, unterarm, hand, schenkel, wade, fuss; t, p = wo der Schnitt sitzt
 I.trenne=(was,t,p)=>{if(was==='hals'){I.ab.push('neck','head');sterbe('Enthauptung');return[]}const s=/L$/.test(TEIL[t])?1:0,v=s?'l':'r',arm=['oberarm','unterarm','hand'],bein=['schenkel','wade','fuss'],R=arm.includes(was)?arm:bein,ab=R.slice(R.indexOf(was)),teile=ab.map(n=>v+({oberarm:'ua',unterarm:'fa',hand:'h',schenkel:'t',wade:'sh',fuss:'f'})[n]);if(I.ab.includes(teile[0]))return[];for(const n of ab)I.schaden[N[n+S[s]]]=3;if(was!=='fuss'&&was!=='hand'&&R===bein)I.schaden[N['knie'+S[s]]]=3;I.ab.push(...teile.filter(x=>!I.ab.includes(x)));const b=Q.blutung.stumpf[was],w={kind:'sever',teil:teile[0],rate:b[0],aussen:b[1],gerinnt:b[2],schmerz:Q.schmerz.bruch[2],alter:0,struktur:null,txt:null,x:1,spur:I.spuren.length-1,verband:false};I.wunden.push(w);melde('abgetrennt',teile[0]);if(R===bein)beinAus(s,teile[0].slice(1),I.spuren[I.spuren.length-1]||{t,p});folgen();return[w]};
 I.verbinde=teil=>{for(const w of I.wunden)if(!teil||w.teil===teil)w.verband=true};

 // ══════ Folgen für Muskeln, Beine, Arme ══════
 const FO=Q.folge,kn=(n,s)=>{const g=I.schaden[N[n+S[s]]]|0;return g?FO[n][g-1]:1},se=(n,s)=>1-FO.sehne[n]*sch(n+S[s]),mu=t=>Math.max(FO.muskelMin,1-FO.muskel*I.muskel[t]);
 function folgen(){const hw=mark('halswirbel','halsmark'),taub=hw>=1?FO.hals:1,sw=I.tot||hw>=2/* Halsmark durch: nichts gehorcht mehr */?0:stufe(Math.min(I.versorgt,I.muskeln),FO.schwach)*(.72+.28*I.luft)*(1-Q.schmerz.kraft*I.schmerz);I.kraft=sw;const mb=Math.max(mark('lendenwirbel','lendenmark'),mark('brustwirbel','brustmark')),lende=mb>=2?0:mb>=1?FO.mark:1,rueck=1-.2*Math.max(sch('lendenwirbel'),sch('brustwirbel')),bk=sch('becken')?FO.becken[sch('becken')-1]:1,ri=Math.min(kn('rippen',0),kn('rippen',1)),g=I.gelenk;
  g[G.taille]=sw*ri*rueck*mu(T.becken)*mu(T.brust);g[G.hals]=sw*(1-.2*sch('halswirbel'));
  for(const s of[0,1]){const n=S[s],ob=kn('oberarm',s),un=kn('unterarm',s),sc=kn('schenkel',s),kk=kn('knie',s),wa=kn('wade',s),fu=kn('fuss',s),mS=mu(T['schenkel'+n]),mW=mu(T['wade'+n]),ks=se('kniesehne',s),fs=se('fersensehne',s);
   g[G['schulter'+n]]=sw*taub*kn('schluesselbein',s)*mu(T['oberarm'+n])*ri*ob;g[G['ellbogen'+n]]=sw*taub*se('ellbogensehne',s)*mu(T['oberarm'+n])*Math.min(ob,un);I.arm[s]=Math.min(g[G['schulter'+n]],g[G['ellbogen'+n]])*un*kn('hand',s)*se('handsehne',s)*(1-FO.pulsader*sch('pulsader'+n));
   g[G['huefte'+n]]=sw*lende*bk*sc*Math.max(.5,mS);g[G['knie'+n]]=sw*lende*sc*kk*ks*mS;g[G['knoechel'+n]]=sw*lende*wa*fs*mW*fu;
   const nur=I.stumpf[s]?0/* KD9c2-3: Was ab ist oder nur noch hängt, trägt nichts */:lende*bk*sc*kk*wa*fu*ks*fs*mS*mW;if(I.stumpf[s]){if(I.stumpf[s]==='t')/* über dem Schnitt ist alles heil: Den Rest des Schenkels bewegt er noch, sonst stünde der Stumpf im Liegen senkrecht unter ihm */g[G['huefte'+n]]=sw*lende*bk*.6;if(I.stumpf[s]!=='f')g[G['knie'+n]]*=I.stumpf[s]==='t'?0:1;g[G['knoechel'+n]]=0}I.bein[s]=nur*sw;I.lahm[s]=1-nur}
  const schl=Math.min(I.bein[0],I.bein[1]),lahm=Math.max(I.lahm[0],I.lahm[1]);
  // so schnell will er noch: Luft, Kreislauf, Schmerz, Beine
  I.tempo=I.tot?0:cl((.25+.75*I.luft)*stufe(Math.min(I.versorgt,I.muskeln),[.3,.9])*(1-Q.schmerz.tempo*I.schmerz)*(1-.62*lahm)*(schl<.3?.75:1)*(1-.45*cl(I.dumpf/30,0,1)-.5*I.hirndruck),0,1);if(I.tempo<.2||schl<Q.bein.traegt&&I.stuerze>=Q.bein.versuche)I.tempo=0;
  I.schwindel=cl(1.15*(1-stufe(I.versorgt,[.3,.85]))+cl(I.dumpf/22,0,.8)+I.hirndruck*.8,0,1);
  // vornübergebeugt: Luftnot, Schmerz, Schwäche. Der Atem hebt und senkt ihn
  I.gebeugt=I.tot?0:cl(.32*(1-I.luft)+.3*I.schmerz+.3*(1-stufe(I.versorgt,[.35,.9])),0,.45);
  I.kannAuf=!I.tot&&I.ko<=0&&I.wach>.6&&sw>.42&&Math.max(I.bein[0],I.bein[1])>Q.bein.traegt&&I.stuerze<Q.bein.versuche+(schl>=Q.bein.traegt?1:0);
  if(I.stumpf[0]||I.stumpf[1])/* mit einem Bein: genau ein Versuch, und nur, wenn er sich auf einen Arm stützen kann */I.kannAuf=!I.versucht&&!I.tot&&I.ko<=0&&I.wach>.6&&sw>.42&&Math.max(I.bein[0],I.bein[1])>Q.bein.traegt&&Math.max(I.arm[0],I.arm[1])>.3;
  I.waffe=I.arm[0]>.3;I.schild=I.arm[1]>.25}
 // Wie viel tragen die Beine, die gerade stehen (Anteil der vollen Kraft)?
 I.traegt=(r,l)=>{const a=I.bein[0],b=I.bein[1];return r===l?cl((a+b)*.66,0,1):r?a:b};
 I.steht=(r,l)=>(r?I.bein[0]:0)+(l?I.bein[1]:0)>=Q.bein.traegt;
 function sterbe(u){if(I.tot)return;I.tot=true;if(M.leben)M.leben.z.tot=true;/* sofort, nicht erst im nächsten Bild (BF2-2) */I.ursache=u;I.wach=0;folgen();melde('tot',u);if(!M.ohne)M.bewusstlos()}
 // Woran? Die Verletzung, die am meisten dazu beigetragen hat
 const woran=()=>{if(I.hirndruck>.6||sch('gehirn')>=Q.kopf.aus)return'Tödliche Schädelverletzung';if(mark('halswirbel','halsmark')>=2)return'Genickbruch';if(I.beutel>.3||sch('herz')>.3)return'Tödlicher Stich: Brust';if(I.sauer<.35&&I.blut>45)return'Tödlicher Stich: '+(1-I.rohr>(I.kollaps[0]+I.kollaps[1])/2?'Hals':'Brust');return I.innenBlut>I.aussen?'Innere Verletzungen':'Massive Blutung'};

 // ══════ Kreislauf ══════ zehnmal je Sekunde
 function kreislauf(dt){const liegt=M.modus==='liegt'||M.modus==='faellt',v=liegt||M.modus==='steht'?0:Math.hypot(K.V[0],K.V[2])/44,last=cl(v+(M.modus==='faengt'||M.modus==='stehtAuf'?.6:0),0,1.6);
  // Schmerz lässt nach, die Wunde bleibt
  let frei=1,auss=0,inn=0;const eil=1+KR.pulsBlutung*(I.puls-KR.puls[0])/120;for(const w of I.wunden){w.alter+=dt;frei*=1-w.schmerz*(Q.schmerz.bleibt+(1-Q.schmerz.bleibt)*Math.exp(-w.alter/Q.schmerz.akut));if(!w.rate||I.tot&&I.druck<.02)continue;const zu=w.verband?KR.verband:I.halt&&I.halt.teil===w.teil?KR.zudruecken:1,f=w.rate*Math.exp(-w.alter/w.gerinnt)*I.druck*eil*(liegt?KR.boden:1);auss+=f*w.aussen*zu;inn+=f*(1-w.aussen)}
  I.aussen+=auss*dt;I.innenBlut+=inn*dt;I.verlust=auss+inn;I.fliesst=auss;I.blut=Math.max(0,I.blut-(auss+inn)*dt);
  const roh=1-frei;I.schmerz+=(roh*(1-Q.schmerz.wille*wille)*(1-Q.schmerz.erfahrung*erf)-I.schmerz)*(1-Math.exp(-dt*6));
  const hd=sch('herz'),genick=mark('halswirbel','halsmark')>=2,herz=I.tot?0:(1-KR.herz*hd)*(1-I.beutel)*stufe(I.sauer,AT.herz)*(genick?KR.genick:1),fuell=stufe(I.blut+(liegt?KR.liegt:0),KR.druck),ziel=fuell*herz;if(hd)/* je mehr Druck, desto mehr läuft in den Herzbeutel */I.beutel+=(1-I.beutel)*dt*KR.beutel*Math.pow(hd,Q.klein);I.druck+=(ziel-I.druck)*(1-Math.exp(-dt/(I.tot?.8:1.1)));
  const pz=I.tot?0:I.druck<.12?35:Math.min(KR.puls[4],KR.puls[0]+KR.puls[1]*last+KR.puls[2]*(1-fuell)+KR.puls[3]*I.schmerz+30*(1-I.luft));I.puls+=(pz-I.puls)*(1-Math.exp(-dt/2.2));
  // Lungen: eine angestochene fällt zusammen, dann drückt die Luft auch auf die andere
  for(const s of[0,1]){const d=sch('lunge'+S[s]);if(!d)continue;const ganz=1-Math.pow(1-d,AT.loch);if(I.kollaps[s]<ganz)I.kollaps[s]=Math.min(ganz,I.kollaps[s]+dt*(.35+.65*d)/AT.kollaps);const o=1-s,hoch=AT.drueckt*d;if(I.kollaps[s]>=ganz*.98&&I.kollaps[o]<hoch)I.kollaps[o]=Math.min(hoch,I.kollaps[o]+dt*d/AT.andere)}
  I.rohr=Math.max(AT.rohr[1],1-AT.rohr[0]*sch('luftroehre'));
  const brust=Math.min(1,(sch('rippenR')?AT.rippen[sch('rippenR')-1]:1)*(sch('rippenL')?AT.rippen[sch('rippenL')-1]:1)),kann=(I.tot||genick?0:1)*AT.kraft*(1-(I.kollaps[0]+I.kollaps[1])/2)*brust*I.rohr*(.3+.7*I.druck),braucht=AT.ruhe+AT.gehen*last,lz=cl(kann*(1-AT.stich*Math.max(sch('lungeR')&&I.kollaps[0],sch('lungeL')&&I.kollaps[1]))/braucht,0,1),bilanz=kann/(AT.ruhe+AT.denkt*last)-1;
  // Sauerstoff im Blut: Reicht der Atem nicht einmal für die Ruhe, geht er zur Neige, je weniger da ist, desto sparsamer
  I.sauer=cl(I.sauer+(bilanz<0?bilanz*dt/AT.vorrat*(AT.spar+(1-AT.spar)*I.sauer):(1-I.sauer)*Math.min(1,bilanz*2)*(1-Math.exp(-dt/AT.traege[1]))),0,1);
  I.kannAtmen=kann;I.luft+=(lz-I.luft)*(1-Math.exp(-dt/AT.traege[lz<I.luft?0:1]));const not=cl(1-I.luft+.55*last+.5*(1-fuell)+(brust<1?.25:0),0,1);I.atem.takt+=((I.tot?0:AT.zug[0]+AT.zug[1]*not)-I.atem.takt)*(1-Math.exp(-dt/1.5));I.atem.tiefe=I.tot?0:(.3+.7*not)*(brust<1?.45:1)*(I.kollaps[0]+I.kollaps[1]>.6?.7:1);
  // Kopf
  I.ko=Math.max(0,I.ko-dt);I.dumpf=Math.max(0,I.dumpf-dt);if(I.hirnblut)I.hirndruck=Math.min(1,I.hirndruck+dt*I.hirnblut/Q.kopf.druck);
  I.versorgt=I.druck*(.3+.7*stufe(I.sauer,AT.kopf));I.muskeln=I.druck*(.3+.7*stufe(I.luft,[.12,.7]));const w=I.tot?0:stufe(I.versorgt,Q.wach.versorgt)*(I.ko>0?0:1)*(1-stufe(I.hirndruck,[.6,.95]));I.wach+=(w-I.wach)*(1-Math.exp(-dt/(w<I.wach?.5:1.4)));
  I.ohneLuft=I.versorgt<Q.tod.versorgt||I.hirndruck>=1?I.ohneLuft+dt:Math.max(0,I.ohneLuft-dt);if(!I.tot&&I.ohneLuft>Q.tod.nach/(1+Q.kopf.eil*sch('gehirn')))sterbe(woran());
  folgen();
  if(!I.tot){if(!M.ohne&&I.wach<Q.wach.um){melde('verliert das Bewusstsein');M.bewusstlos()}else if(M.ohne&&I.wach>Q.wach.auf){melde('kommt zu sich');M.wach()}}
  halten()}
 // ══════ Hand auf die Wunde ══════ die nähere gesunde Hand, solange er wach ist
 function halten(){let b=null,w0=.1;if(M.ohne||I.tot){I.halt=null;return}for(const w of I.wunden){const g=(w.rate*w.aussen*Math.exp(-w.alter/w.gerinnt)*1.2+w.schmerz)*(w.verband?.2:1);if(g>w0&&w.teil!=='head'&&!/^[lr](s|ua|lfa|fa|h|sh|f)$/.test(w.teil)){w0=g;b=w}}if(!b){I.halt=null;return}const sp=I.spuren[b.spur],links=welt(sp.t,sp.p),d=ort(T.brust,links)[0];let s=d>0?1:0;if(I.arm[s]<.3||b.teil==='chest'&&Math.abs(d)>7)s=1-s;if(M.K.waffe&&M.K.waffe.greift&&!s){/* KD4d: in der rechten Hand ist die Waffe */s=1}if(I.arm[s]<.3||M.kampf&&M.kampf.frei===false){I.halt=null;return}I.halt={s,t:sp.t,p:add(sp.p,norm(sub(sp.p,[0,sp.p[1],0])),b.teil==='chest'||b.teil==='belly'?2.4:1.4),teil:b.teil}}
 // Ort für die Hand, von der Schulter aus im Achsenkreuz der Brust (so wie muskeln.js ihn braucht)
 I.handZiel=()=>{const h=I.halt;if(!h)return null;const p=ort(T.brust,welt(h.t,h.p));const z=sub(p,[(h.s?1:-1)*K.sw,1,-.4]);return len(z)>27.5?null:z};
 // Richtung des Ellbogens: am Hals und Bauch nach außen, vor der Brust nach unten
 I.handPol=()=>{const v=I.halt.s?1:-1,t=I.halt.teil;return t==='chest'?[v*(o.pa??.5),o.pb??.8,o.pc??-.3]:t==='neck'?[v*.8,.6,-.2]:[v*.9,.35,-.35]};

 // ══════ Vor jedem Schritt der Muskeln ══════
 I.schritt=()=>{const dt=M.WE.zeit.schritt;I.atem.phase+=dt*I.atem.takt/60;if(M.nr%Q.takt===0)kreislauf(dt*Q.takt);I.krumm=(I.gebeugt||0)+Math.sin(I.atem.phase*2*Math.PI)*.045*I.atem.tiefe};
 I.sturz=()=>{if(Math.min(I.bein[0],I.bein[1])<Q.bein.traegt||I.kraft<.45)I.stuerze++;folgen()};
 // Wie geht es ihm? Für Bild, Kampfverstand und Prüfseite
 I.lage=()=>I.tot?'tot':M.ohne?'bewusstlos':M.modus==='liegt'?(I.kannAuf?'liegt':'kommt nicht mehr hoch'):M.modus==='faellt'?'fällt':M.modus==='stehtAuf'?'steht auf':M.modus==='faengt'?'taumelt':M.modus==='geht'?(Math.max(...I.lahm)>.25?'humpelt':I.dumpf>4||I.hirndruck>.5?'torkelt':I.luft<.6?'ringt nach Luft':I.versorgt<.62?'wankt':I.tempo<.8?'wird langsamer':'geht'):I.versorgt<.62?'schwankt':'steht';
 I.miene=()=>I.tot?'dead':M.ohne?'unconscious':I.schmerz>.3||['faellt','liegt'].includes(M.modus)?'pain':I.versorgt<.7||I.luft<.65||I.dumpf>4?'tired':M.modus==='faengt'?'fear':I.schmerz>.12?'pain':M.modus==='stehtAuf'?'tired':'focused';
 I.blass=()=>I.tot?1:cl(1-stufe(I.blut,[34,90])*.9-.1*I.druck,0,1);

 // ══════ Übersetzt in das Spiel ══════ nur Körperteile, Felder und Namen, die es dort schon gibt
 I.spiel=()=>{const SP=Q.spiel,body={};for(const w of I.wunden){const[name,hp,bl]=SP[w.kind],p=body[w.teil]||(body[w.teil]={hp:100,pain:0,bleed:0,fracture:null,internal:null,missing:false,injury:'',wounds:[]});const h0=p.hp;p.hp=Math.min(p.hp,hp);if(p.hp<h0||!p.injury)p.injury=name;p.pain=Math.min(100,Math.round(p.pain+w.schmerz*120));p.bleed=+(p.bleed+bl*Math.exp(-w.alter/w.gerinnt)*(w.verband?0:1)).toFixed(1);if(!p.wounds.some(q=>q.type===name))p.wounds.push({type:name});
   if(w.struktur&&L[N[w.struktur]].art==='knochen'&&w.kind!=='concussion'){const s=w.x>1,d=w.kind==='skullfracture'?60:w.kind==='neckbreak'||w.kind==='pelvis'?60:w.kind==='sternum'||w.kind==='collarbone'?28:w.kind==='ribs'?21:w.kind==='ribseries'?35:s?42:21;p.fracture={days:d,total:d,severe:s};if(w.kind==='skullfracture'){p.fracture.severe=true;p.fracture.skull=true;p.skullFracture=true}if(w.kind==='shatter'){p.fracture.crushed=true;p.chronic=8}}
   if(['lung','heart','liver','spleen','kidney','gut'].includes(w.kind)){p.internal={days:35,severe:true};p.deepStabs=(p.deepStabs||0)+1}if(w.kind==='deepstab')p.deepStabs=(p.deepStabs||0)+1}
  for(const k of I.ab)body[k]={hp:0,pain:body[k]?.pain||0,bleed:body[k]?.bleed||0,fracture:null,internal:null,missing:true,injury:'Abgetrennt',wounds:body[k]?.wounds||[]};
  return{blood:Math.round(I.blut),dead:I.tot,cause:I.ursache,body}};
 folgen();M.innen=I;return I}
Object.assign(Innen,{bauplan,spielTeil,imKorb,haut});W.KD4INNEN=Innen;if(node)module.exports=Innen;
})(typeof self!=='undefined'?self:globalThis);
