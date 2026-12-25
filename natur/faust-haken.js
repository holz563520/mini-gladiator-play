// WAS DIE DATEI TUT: FS6 (NATUERLICH_FAHRPLAN.md): Haken (slash) und Schwinger (overhead) mit den Fäusten, links und rechts, je drei Ausführungen, Stufe 1 bis 10, samt Nachstolpern beim Danebenschlagen. Nur Bild, nur im Kampffenster von AT3, seit FS10 für Faustkämpfer eingeschaltet, aus mit ?fs6=0.
// Haken: kurz, aus der Hüfte, um die Deckung herum. Erst dreht die Hüfte, dann die Schulter, die Faust kommt im Bogen hinterher. Der Veteran schlägt ihn fast ohne Ausholen.
// Schwinger: der Mann lehnt sich zurück, die Faust ist weit hinter dem Kopf, dann fällt das ganze Gewicht hinterher. Der Anfänger steht lange so da und verrät ihn.
// Daneben: Nichts hält die Faust auf. Sie zieht den Mann mit, der hintere Fuß muss nachsetzen, die andere Hand rudert. Der Tölpel stolpert weit, die Legende fängt sich im ersten Schritt.
// Ob er vorbeischlug, sagt der Kampf selbst (miss, evade, whiff in combatResponses), hier wird es nur mitgelesen.
// Vorlage ist faust-gerade.js: Anfang und Ende jedes Schlags ist deren Deckung. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur,F=N&&N.faust;if(!F||!N.kern||N.haken)return;const{kurve,schlagzeit,zug}=N.kern,{deckung,regler,setze,fussfrei}=F;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},deckel=(x,ab,max)=>x<=ab?x:ab+(max-ab)*(1-Math.exp(-(x-ab)/(max-ab)));
const G={t:3,l:3,n:.005,x:0,r:[9,0,0],f:[-9,0,.06],m:[25,-53],o:[18,-61],k:[0,0,.4]},P=o=>Object.assign({},G,o);       // dieselbe Ruhe wie in faust-gerade.js
// ══════ Schlüsselbilder [ms, Haltung], Treffer bei hit, V = weiter so, wenn er vorbeischlägt [ms nach dem Treffer, Haltung] ══════ m = schlagende Faust, o = die andere, für rechts gezeichnet
// e = Ellbogen im Treffer (−1 oben, siehe kern.js) · dreh = Schulterdrehung (s im Kern) beim Ausholen und im Treffer, erst links, dann rechts · hol = Ausholen vom Tölpel bis zur Legende
const VH=[[45,P({t:4,l:11,n:.08,x:5,m:[37,-60],o:[10,-57],r:[15,0,0],f:[-9,0,.6],k:[-.02,0,.6]})],
 [120,P({t:6,l:14,n:.12,x:8,m:[27,-48],o:[2,-54],r:[16,0,0],f:[-6,-2,.7],k:[.04,1.5,1.4]})],
 [240,P({t:7.5,l:13,n:.13,x:10,m:[15,-44],o:[-4,-55],r:[17,0,0],f:[4,-4,.35],k:[.05,1.6,1.6]})],
 [390,P({t:6.5,l:9,n:.07,x:8,m:[17,-47],o:[7,-56],r:[17,0,0],f:[3,0,.1],k:[.02,1,1]})],
 [560,P({t:4.5,l:5,n:.02,x:4,m:[22,-51],o:[16,-59],r:[13,0,0],f:[-5,0,.1]})],[760,G]];
const VS=[[50,P({t:5,l:15,n:.13,x:6,m:[38,-53],o:[-6,-50],r:[18,0,0],f:[-10,0,.75],k:[-.02,.5,.6]})],
 [140,P({t:9,l:19,n:.22,x:10,m:[25,-34],o:[-17,-54],r:[19,0,0],f:[-6,-3,.8],k:[.06,2,2]})],
 [270,P({t:11,l:20,n:.27,x:14,m:[10,-31],o:[-19,-62],r:[20,0,0],f:[8,-6,.4],k:[.1,2.4,2.4]})],
 [400,P({t:10,l:18,n:.24,x:17,m:[9,-37],o:[-15,-66],r:[21,0,.1],f:[17,0,0],k:[.06,2,2]})],
 [520,P({t:9,l:15,n:.16,x:18,m:[16,-42],o:[-6,-60],r:[27,-4,-.2],f:[16,0,.2],k:[.02,1.4,1.6]})],
 [650,P({t:8.5,l:10,n:.07,x:16,m:[19,-44],o:[5,-55],r:[27,0,0],f:[14,0,.25],k:[0,.8,1.2]})],
 [860,P({t:6,l:6,n:.02,x:8,m:[21,-49],o:[14,-58],r:[18,0,0],f:[0,0,.12]})],[1150,G]];
const SCHLAG={slash:[
 // Aus der Hüfte: tief hinein, die Faust fällt ab und kommt waagerecht herum
 {name:'Haken aus der Hüfte',e:-.65,hit:300,hol:[1.45,.42],dreh:[-7,15,7,-7],V:VH,K:[[0,G],
  [95,P({t:5,l:1,n:-.01,x:-.5,m:[16,-49],o:[19,-61],r:[10,0,0],f:[-10,0,.04],k:[.01,-.3,.5]})],
  [178,P({t:7.5,l:-3.5,n:-.045,x:-2,m:[0,-47],o:[21,-61],r:[12,0,0],f:[-11,0,.04],k:[.04,-.8,.8]})],
  [243,P({t:7,l:4,n:.01,x:4.5,m:[20,-43],o:[17,-61],r:[14,0,0],f:[-11,0,.4],k:[.02,-.2,.6]})],
  [300,P({t:4.4,l:10,n:.06,x:10,m:[33,-62],o:[12,-59],r:[18,0,0],f:[-10,0,.7],k:[-.04,-.8,.6]})],
  [345,P({t:4.4,l:11,n:.075,x:10.5,m:[31,-65],o:[11,-58],r:[18,0,0],f:[-10,0,.75],k:[-.04,-.7,.6]})],
  [430,P({t:4.8,l:9,n:.05,x:8,m:[21,-64],o:[12,-58],r:[17,0,0],f:[-10,0,.5],k:[-.02,-.2,.6]})],
  [560,P({t:4.6,l:5.5,n:.02,x:1.5,m:[19,-60],o:[16,-60],r:[12,0,0],f:[-10,0,.2]})],[780,G]]},
 // Kurz und eng: der Ellbogen hebt sich, die Faust macht nur einen kleinen Bogen
 {name:'kurzer Haken',e:-.45,hit:300,hol:[1.35,.3],dreh:[-4,14,5,-6],V:VH,K:[[0,G],
  [150,P({t:4.5,l:2,n:0,x:-.5,m:[20,-52],o:[18,-61],f:[-10,0,.08]})],
  [215,P({t:6.5,l:0,n:-.015,x:-1,m:[11,-52],o:[20,-61],r:[10,0,0],f:[-10,0,.14],k:[.02,-.2,.7]})],
  [258,P({t:6,l:4,n:.02,x:5,m:[22,-49],o:[18,-61],r:[12,0,0],f:[-10,0,.4],k:[.01,0,.6]})],
  [300,P({t:4.6,l:8.5,n:.045,x:9.5,m:[32,-63],o:[14,-60],r:[17,0,0],f:[-10,0,.6],k:[-.03,-.5,.6]})],
  [330,P({t:4.6,l:9,n:.05,x:10,m:[30,-65],o:[14,-60],r:[17,0,0],f:[-10,0,.6],k:[-.03,-.5,.6]})],
  [400,P({t:4.6,l:6.5,n:.03,x:6.5,m:[21,-61],o:[16,-61],r:[15,0,0],f:[-10,0,.32]})],
  [500,P({t:4,l:4,n:.01,x:1,m:[21,-57],r:[11,0,0],f:[-10,0,.15]})],[650,G]]},
 // Über die Deckung: der Ellbogen steigt, die Faust fällt von oben herein
 {name:'Haken über die Deckung',e:-1,hit:300,hol:[1.4,.45],dreh:[-6,15,6,-6],V:VH,K:[[0,G],
  [100,P({t:4.5,l:.5,n:-.01,x:-.5,m:[16,-55],o:[19,-60],r:[10,0,0],f:[-10,0,.04]})],
  [180,P({t:6.5,l:-3,n:-.045,x:-1.5,m:[-2,-57],o:[21,-60],r:[13,-1.5,-.12],f:[-11,0,.04],k:[.05,-.8,.8]})],
  [246,P({t:4,l:4,n:.01,x:2.5,m:[20,-74],o:[18,-59],r:[16,-.6,-.05],f:[-11,0,.4],k:[.03,-.2,.6]})],
  [300,P({t:4.4,l:11,n:.075,x:10,m:[34,-65],o:[12,-57],r:[18,0,0],f:[-11,0,.7],k:[-.02,-.4,.6]})],
  [345,P({t:5.2,l:12.5,n:.09,x:10.5,m:[33,-60],o:[11,-57],r:[18,0,0],f:[-11,0,.75],k:[0,.2,.8]})],
  [445,P({t:6.4,l:9.5,n:.06,x:7.5,m:[25,-49],o:[13,-58],r:[15,0,0],f:[-10,0,.45],k:[.01,.4,.9]})],
  [600,P({t:4.8,l:5.5,n:.02,x:1.5,m:[22,-50],o:[17,-60],r:[12,0,0],f:[-10,0,.16]})],[810,G]]}],
overhead:[
 // Weit zurückgelehnt, die Faust hinter dem Kopf, der vordere Fuß hebt sich
 {name:'weiter Schwinger',hit:470,hol:[1.22,.68],dreh:[-9,16,8,-8],V:VS,K:[[0,G],
  [165,P({t:5,l:-4,n:-.05,x:-1,m:[-4,-39],o:[22,-58],r:[8,0,0],f:[-12,0,0],k:[.01,-1,.4]})],
  [320,P({t:6.5,l:-10,n:-.13,x:-3,m:[-27,-59],o:[25,-58],r:[12,-4,-.25],f:[-13,0,0],k:[.07,-1.8,.4]})],
  [394,P({t:5,l:-3,n:-.05,x:1,m:[8,-77],o:[17,-56],r:[17,-2,-.15],f:[-13,0,.3],k:[.03,-.4,.4]})],
  [470,P({t:4,l:11.5,n:.09,x:5,m:[40,-65],o:[-1,-51],r:[18,0,0],f:[-12,0,.7],k:[-.05,-1,.4]})],
  [525,P({t:5,l:14,n:.12,x:6.5,m:[39,-59],o:[-7,-50],r:[18,0,0],f:[-12,0,.8],k:[-.03,-.2,.5]})],
  [650,P({t:8,l:16,n:.16,x:7,m:[24,-41],o:[-11,-54],r:[18,0,0],f:[-9,-2,.8],k:[.03,1.4,1.2]})],
  [840,P({t:7,l:10,n:.07,x:5,m:[16,-43],o:[6,-55],r:[16,0,0],f:[-7,0,.3],k:[0,.8,1]})],[1180,G]]},
 // Der Bauernschwinger: die Faust hängt tief hinten und kommt mit langem Arm außen herum
 {name:'Schwinger von unten herum',hit:470,hol:[1.2,.66],dreh:[-10,16,9,-8],V:VS,K:[[0,G],
  [170,P({t:7,l:-2,n:-.03,x:-1,m:[2,-39],o:[21,-59],r:[9,0,0],f:[-12,0,0],k:[.02,-.6,.8]})],
  [325,P({t:10,l:-6,n:-.09,x:-3,m:[-22,-39],o:[24,-60],r:[12,0,0],f:[-13,0,.05],k:[.07,-1.2,1.2]})],
  [405,P({t:8,l:3,n:0,x:2,m:[8,-29],o:[18,-58],r:[16,-1.8,-.12],f:[-13,0,.45],k:[.03,0,.8]})],
  [470,P({t:4.5,l:12,n:.09,x:5.5,m:[41,-62],o:[1,-52],r:[18,0,0],f:[-12,0,.8],k:[-.05,-.8,.5]})],
  [525,P({t:4,l:13.5,n:.11,x:6.5,m:[39,-68],o:[-5,-51],r:[18,0,0],f:[-12,0,.85],k:[-.05,-.6,.5]})],
  [650,P({t:5.5,l:13,n:.11,x:6.5,m:[24,-71],o:[-8,-53],r:[18,0,0],f:[-10,-1,.75],k:[.02,.6,.8]})],
  [840,P({t:6,l:8,n:.05,x:4,m:[17,-58],o:[8,-56],r:[15,0,0],f:[-9,0,.3]})],[1150,G]]},
 // Mit langem Schritt: alles fällt in einen Schlag von oben
 {name:'Schwinger mit Schritt',hit:470,hol:[1.2,.7],dreh:[-8,16,7,-8],V:VS,K:[[0,G],
  [150,P({t:7,l:0,n:-.02,x:-1.5,m:[6,-49],o:[22,-59],r:[6,0,0],f:[-12,0,.05],k:[.01,-.4,1]})],
  [300,P({t:8,l:-7,n:-.1,x:-3,m:[-23,-66],o:[26,-59],r:[8,-7,-.3],f:[-13,0,.1],k:[.08,-1.4,.8]})],
  [390,P({t:5,l:-1,n:-.04,x:3,m:[10,-77],o:[18,-56],r:[20,-5,-.25],f:[-14,0,.5],k:[.03,-.2,.5]})],
  [470,P({t:6,l:13,n:.11,x:8,m:[41,-63],o:[-2,-52],r:[21,0,0],f:[-14,0,.9],k:[-.03,-.6,.6]})],
  [525,P({t:8,l:16,n:.15,x:9,m:[39,-55],o:[-8,-52],r:[21,0,0],f:[-14,0,.95],k:[0,.4,.9]})],
  [660,P({t:10,l:17,n:.18,x:9,m:[23,-37],o:[-12,-57],r:[21,0,0],f:[-9,-3,.8],k:[.05,1.6,1.6]})],
  [860,P({t:8,l:10,n:.08,x:6,m:[16,-42],o:[5,-56],r:[18,0,0],f:[-6,0,.3],k:[.01,.8,1.2]})],[1220,G]]}]};
const HINEIN={l:2,x:2,n:.01};                               // so viel weiter, wenn die hintere Faust schlägt (wie bei der Geraden)

// ══════ Dieselben Schlüsselbilder für jede Stufe ══════ Bis zum Treffer sind Treffen und Danebenschlagen gleich
const MERK=new WeakMap(),tausch=p=>Object.assign({},p,{m:p.o,o:p.m});
function forme(S,stufe,li=false,vorbei=false){const k=stufe+(li?20:0)+(vorbei?40:0);let m=MERK.get(S);if(!m)MERK.set(S,m={});if(m[k])return m[k];
 const r=regler(stufe),D=deckung(stufe),E=li?tausch(D):D,{hit,dreh}=S,K=vorbei?S.K.filter(q=>q[0]<=hit).concat(S.V.map(([d,p])=>[hit+d,p])):S.K,letzt=K[K.length-1][0]-hit,off=r.offen,hol=zw(S.hol[0],S.hol[1],r.s),R=[[0,Object.assign({},E,{s:0})]],dauer=vorbei?zw(1.15,.62,r.s):r.zurueck;
 for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],d=ms-hit,u=ms/hit;let o,T;
  if(d<0){// Der Tölpel reißt die Faust weit zurück und steht früh so da, der Veteran holt kaum aus und erst zuletzt
   const e=1-u**5;T=Math.min(hit*Math.pow(u,1/zw(1,r.verrat,.8)),hit-(hit-ms)*.55);o=setze(p,D,E,{koerper:1+(hol-1)*e,hand:1+(kl(hol,.3,1.2)-1)*e});o.o=[o.o[0]-9*off*u,o.o[1]+9*off*u];
   /* wer kurz ausholt, lädt die Faust neben den Rippen statt vor dem eigenen Mund */const w=1+(kl(hol,.3,1.2)-1)*e;if(w<1&&p.m[0]<14)o.m[1]+=(o.m[1]<-56?22:o.m[1]<-46?14:5)*Math.min(1,(1-w)*3)}
  else if(!d){T=hit;o=setze(p,D,E,{koerper:r.kraft,hand:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));o.o=[o.o[0]-9*off,o.o[1]+9*off]}
  else if(vorbei){// Nichts hält ihn auf: je weniger er kann, desto weiter reißt es ihn mit
   const v=sanft(d/170),g=zw(r.kraft,zw(1.12,.42,r.s),v);T=hit+d*zw(1,dauer,v);o=setze(p,D,E,{koerper:g,fuesse:zw(1.05,.45,r.s),hand:zw(1,.5,r.s*v)});
   const w=off*Math.sin(Math.PI*kl(d/letzt,0,1)**.6)*(i%2?1:-.5);/* die andere Hand rudert */o.o=[o.o[0]-3*w,o.o[1]-9*w];o.o=[zw(E.o[0],o.o[0],zw(1,.45,r.s)),zw(E.o[1],o.o[1],zw(1,.45,r.s))];o.x=deckel(o.x,15,21);o.l=deckel(o.l,17,22);o.n=deckel(o.n,.22,.32);o.t=deckel(o.t,10,13)}
  else{const v=sanft(d/190),b=Math.sin(Math.PI*kl(d/letzt,0,1)**.7);T=hit+d*zw(1,r.zurueck,v);o=setze(p,D,E,{koerper:zw(r.kraft,zw(1.15,.5,r.s),v),hand:1-.4*r.s*v});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));
   o.x=deckel(o.x+4*off*b,8,12);o.l=deckel(o.l+3*off*b,13,18);o.n=deckel(o.n+.04*off*b,.12,.2);o.t=deckel(o.t+2*off*b,9,12);o.m=[o.m[0]-2*off*b,o.m[1]+9*off*b];o.o=[o.o[0]-7*off*b,o.o[1]+4*off*b];o.k=[o.k[0]+.05*off*b,o.k[1]+1.2*off*b,o.k[2]+off*b]}
  // Hüfte und Schultern: erst mit der Faust zurück, dann vor ihr her. Wer nur aus dem Arm schlägt, dreht sie weniger. Schlägt er vorbei, dreht es ihn weiter
  {const a=dreh[li?0:2]*kl(hol,.5,1.2),h=dreh[li?1:3]*zw(.85,1.05,r.s);o.s=d<0?(u<.66?a*sanft(u/.66):zw(a,h,sanft((u-.66)/.3))):h*(1-sanft((d-(vorbei?150:45))/(vorbei?300:250)))*(vorbei?1+.25*sanft(d/90)*r.b:1)}
  if(li){const h=d<0?sanft((u-.66)/.34):1-sanft((d-30)/190);o.l+=HINEIN.l*h;o.x+=HINEIN.x*h;o.n+=HINEIN.n*h;o.o=[o.o[0]+3*h,o.o[1]+9*h*(1-off*.6)]}
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 R.push([hit+letzt*dauer,R[0][1]]);return m[k]=R}

// ══════ Traf er? ══════ Nur mitlesen: der Kampf meldet miss, evade oder whiff. Streift er doch (glance), folgt impact und es gilt als Treffer
const VORBEI=new WeakMap();
{const R=M.combatResponses,merke=(n,v)=>{const f=R&&R[n];if(f)R[n]=function(a,b,fern){const r=f.apply(this,arguments);if(a&&typeof a==='object'&&!(n==='impact'?arguments[3]:fern))if(v)VORBEI.set(a,M.s.battle?.time||0);else VORBEI.delete(a);return r}};
 for(const n of['miss','evade','whiff'])merke(n,true);for(const n of['impact','block'])merke(n,false)}
// Beim ersten Bild nach dem Treffer festgehalten, damit der nächste Schlag nichts mehr ändert
function vorbei(z,q){const s=z.schlag;if(!s.traf)return false;if(q.vorbei==null){const t=VORBEI.get(z.a);q.vorbei=N.haken.daneben??(t!=null&&Math.abs((M.s.battle?.time||0)-t)<.12+s.nach*2)}return q.vorbei}

// ══════ Welche Ausführung, welche Faust? ══════ Fest je Schlag, eigener Darstellungszufall
function wahl(z){const s=z.schlag,L=F.letzte,q=L.get(z.a);if(q&&q.nr===s.nr&&Math.abs(q.tT-s.tT)<.5&&q.art===s.art)return q;const r=regler(z.koennen?z.koennen.stufe:6),stark=z.w.hand==='l'?'l':'r',x=z.wurf(s.nr*7+3),y=z.wurf(s.nr*7+5),schnell=q&&s.t0-q.tT<1.2&&s.t0>=q.tT;
 // Haken: der Könner schlägt meist den kurzen. Schwinger: fast immer die starke Faust, der Könner nimmt den Schritt dazu
 let i=s.art==='slash'?(x<zw(.55,.25,r.s)?0:x<zw(.7,.75,r.s)?1:2):x<zw(.5,.3,r.s)?0:x<zw(.85,.55,r.s)?1:2;if(schnell&&q.art===s.art&&q.i===i&&y<.6)i=(i+1)%3;
 let hand=schnell?(y<zw(.55,.85,r.s)?(q.hand==='r'?'l':'r'):q.hand):y<(s.art==='slash'?zw(.7,.45,r.s):.8)?stark:stark==='r'?'l':'r';
 if(hand==='l'&&F.kreuzt(z))hand='r';if(F.gesund)hand=F.gesund(z,hand);/* FS10 */if(F.nur!=null)i=F.nur;if(F.hand)hand=F.hand;const e={nr:s.nr,tT:s.tT,art:s.art,i,hand,vorbei:null};L.set(z.a,e);return e}
const bild=(z,q)=>forme(SCHLAG[q.art][q.i],z.koennen?z.koennen.stufe:6,q.hand==='l',vorbei(z,q));
zug('faust-haken',{rang:20,weich:.12,lauf:true,ellbogen:true,daneben:z=>vorbei(z,wahl(z)),
 gilt:z=>{const s=z.schlag;if(z.w.id!=='fist'||!s||!SCHLAG[s.art])return false;const q=wahl(z),K=bild(z,q);return s.nach*1000>K[K.length-1][0]-SCHLAG[q.art][q.i].hit?false:{key:s.nr,links:q.hand==='l'}},
 haltung:z=>{const s=z.schlag,q=wahl(z),S=SCHLAG[q.art][q.i],ms=schlagzeit(s,S.hit),p=kurve(bild(z,q),ms);
  // Der Schwung reißt ihn nicht in den Gegner hinein: nah dran fängt er sich früher
  if(ms>S.hit){const nah=kl(((q.vorbei?84:68)-z.abstand)/30,0,1),u=sanft((ms-S.hit)/110),g=(v,max)=>v>max?v-(v-max)*nah*u:v;p.l=g(p.l,q.vorbei?11:8);p.x=g(p.x,q.vorbei?5:3);p.n=g(p.n,q.vorbei?.13:.05)}
  // Der Ellbogen des Hakens hebt sich erst auf dem Weg ins Ziel und sinkt gleich danach
  if(S.e){const h=ms<S.hit?sanft((ms/S.hit-.72)/.2):1-sanft((ms-S.hit-60)/150);if(h>0)p.e={[q.hand]:zw(1,S.e,h)}}
  // Schlägt der hintere Arm aus nächster Nähe, bleiben die Knie auf der eigenen Seite. Sonst hielten die verschränkten Beine fest, wessen Arm vorn liegt
  const eng=q.hand==='l'?sanft((58-z.abstand)/14):0;if(eng){p.t=zw(p.t,Math.min(p.t,5),eng);p.x=zw(p.x,Math.min(p.x,1),eng)}
  return fussfrei(p,z.abstand-10*eng)}});
for(const k in SCHLAG)F.gebaut.add(k);
N.haken={SCHLAG,forme,wahl,vorbei,daneben:null};
})();
