// WAS DIE DATEI TUT: FS7 (NATUERLICH_FAHRPLAN.md): Brustschlag, Aufwärtshaken (beide spin) und Tritt ohne Waffe. Die Schläge links und rechts, je drei Ausführungen, Stufe 1 bis 10. Nur Bild, nur im Kampffenster von AT3, seit FS10 für Faustkämpfer eingeschaltet, aus mit ?fs7=0.
// Brustschlag: abtauchen, der Kopf geht aus der Linie, dann drückt der hintere Fuß und die Faust kommt von unten in die Rippen. Aufwärtshaken: gleicher Anfang, dann richten sich die Beine auf und tragen die Faust unters Kinn.
// Bis der Schwung beginnt, weiß das Bild nicht, wohin der Kampf trifft. Darum holen beide gleich aus (VOR), danach entscheidet die wirkliche Trefferstelle: Kopf und Hals der Aufwärtshaken, alles andere der Brustschlag.
// Tritt: erst das Gewicht auf das Standbein, Knie hoch, dann schiebt die Hüfte nach und die Sohle trifft. Danach Knie zurück und absetzen. Zeiten aus dem Kampf (Treffer 0,24 s nach dem Beginn, wie KS9), der Fuß zielt selbst auf die Trefferstelle.
// Anfang und Ende ist immer die Deckung aus faust-gerade.js. Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur,F=N&&N.faust;if(!F||N.tief)return;const{mische,kurve,schlagzeit,zug,stelle}=N.kern,{deckung,regler,setze,fussfrei}=F;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};
// Grundhaltung der Vorlagen, dieselbe wie in faust-gerade.js (setze misst daran)
const G={t:3,l:3,n:.005,x:0,r:[9,0,0],f:[-9,0,.06],m:[25,-53],o:[18,-61],k:[0,0,.4]},P=o=>Object.assign({},G,o);

// ══════ Schläge: Schlüsselbilder [ms, Haltung], Treffer bei hit ══════ m = schlagende Faust, o = die andere bleibt am Kinn, für rechts gezeichnet
const VOR=[
 // Tief in die Knie, die Faust sinkt neben die Hüfte
 [[0,G],[105,P({t:9,l:6,n:.04,x:0,m:[13,-43],o:[20,-62],r:[12,0,0],f:[-10,0,.1],k:[-.05,1.2,1.4]})],[196,P({t:14,l:3.5,n:.03,x:0,m:[-3,-37],o:[22,-62],r:[15,0,0],f:[-12,0,.22],k:[-.08,1.5,2.4]})]],
 // Kurz: nur ein Knicks, die Faust fällt eine Handbreit
 [[0,G],[130,P({t:6.5,l:4,n:.02,x:0,m:[19,-47],o:[19,-62],r:[11,0,0],f:[-10,0,.08],k:[-.03,.6,1]})],[204,P({t:9.5,l:3,n:.02,x:0,m:[8,-42],o:[20,-62],r:[12,0,0],f:[-10,0,.18],k:[-.05,1,1.6]})]],
 // Unter der Deckung hindurch: mit langem Schritt hinein, der Kopf taucht am weitesten ab
 [[0,G],[100,P({t:10,l:8,n:.05,x:1,m:[12,-41],o:[20,-61],r:[14,-1,-.08],f:[-11,0,.15],k:[-.02,2,2]})],[190,P({t:16.5,l:7,n:.05,x:3,m:[-1,-33],o:[24,-59],r:[19,-1,-.06],f:[-13,0,.4],k:[-.08,2.6,3.2]})]]];
const BRUST=[
 {name:'Brustschlag aus der Tiefe',hit:300,K:[...VOR[0],
  [250,P({t:12.5,l:7,n:.05,x:3,m:[13,-38],o:[19,-61],r:[16,0,0],f:[-12,0,.45],k:[-.08,.6,1.6]})],
  [300,P({t:9,l:11,n:.085,x:5,m:[39,-45],o:[14,-60],r:[17,0,0],f:[-12,0,.65],k:[-.09,-.6,.8]})],
  [345,P({t:8.6,l:12,n:.095,x:6.5,m:[40,-46.5],o:[13,-60],r:[17,0,0],f:[-12,0,.7],k:[-.09,-.6,.8]})],
  [450,P({t:8,l:8.5,n:.05,x:4,m:[23,-48],o:[15,-60],r:[16,0,0],f:[-11,0,.36],k:[-.05,0,1]})],
  [640,P({t:5.5,l:5,n:.015,x:1.5,m:[22,-51],r:[12,0,0],f:[-10,0,.14]})],[860,G]]},
 {name:'kurz in die Rippen',hit:300,K:[...VOR[1],
  [252,P({t:8.5,l:5.5,n:.03,x:2.5,m:[17,-42],o:[18,-62],r:[13,0,0],f:[-10,0,.32],k:[-.06,.2,1.2]})],
  [300,P({t:6.8,l:8.5,n:.055,x:4.5,m:[38,-45.5],o:[16,-61],r:[14,0,0],f:[-10,0,.48],k:[-.06,-.4,.8]})],
  [330,P({t:6.6,l:9,n:.06,x:5,m:[38.5,-46],o:[16,-61],r:[14,0,0],f:[-10,0,.5],k:[-.06,-.4,.8]})],
  [405,P({t:6,l:6,n:.03,x:2.5,m:[24,-49],o:[17,-61],r:[13,0,0],f:[-10,0,.26]})],
  [540,P({t:4.4,l:3.8,n:.01,x:1,m:[24,-52],r:[11,0,0]})],[690,G]]},
 {name:'Brustschlag mit langem Schritt',hit:300,K:[...VOR[2],
  [246,P({t:14.5,l:10,n:.07,x:6,m:[16,-36],o:[19,-59],r:[21,-.4,0],f:[-13,0,.65],k:[-.08,1.2,2.2]})],
  [300,P({t:11,l:13,n:.105,x:8,m:[42,-44],o:[13,-58],r:[21,0,0],f:[-13,0,.85],k:[-.1,-.4,1]})],
  [350,P({t:10.4,l:14,n:.115,x:9.5,m:[43,-46],o:[12,-58],r:[21,0,0],f:[-13,0,.88],k:[-.1,-.4,1]})],
  [470,P({t:9.5,l:9.5,n:.065,x:6.5,m:[25,-47],o:[15,-59],r:[20,0,0],f:[-12,0,.46],k:[-.05,.4,1.2]})],
  [690,P({t:6,l:5.5,n:.02,x:2.5,m:[22,-51],r:[14,0,0],f:[-11,0,.16]})],[930,G]]}];
// Aufwärtshaken: Er geht nah heran, der Arm bleibt gebeugt, die Beine heben ihn. Nach dem Treffer steigt die Faust weiter, erst dann kommt sie zurück ans Kinn
const KINN=[
 {name:'Aufwärtshaken aus den Knien',kraft:.3,hit:300,K:[...VOR[0],
  [250,P({t:14,l:7,n:.03,x:8.5,m:[17,-34],o:[18,-61],r:[18,-.4,0],f:[-10,0,.6],k:[-.05,.4,1.4]})],
  [300,P({t:9.5,l:10,n:.03,x:15.5,m:[31,-56],o:[12,-58],r:[19,0,0],f:[-8,0,.95],k:[-.1,-1.4,.4]})],
  [352,P({t:1,l:8,n:-.02,x:14.5,m:[27,-72],o:[11,-56],r:[19,0,0],f:[-8,0,1.05],k:[-.16,-2,0]})],
  [455,P({t:2.4,l:4.5,n:-.015,x:7,m:[22,-68],o:[14,-58],r:[17,0,0],f:[-10,0,.5],k:[-.08,-1,.2]})],
  [640,P({t:4.4,l:4,n:.01,x:2,m:[22,-56],r:[13,0,0],f:[-10,0,.14]})],[860,G]]},
 {name:'kurzer Aufwärtshaken',kraft:.3,hit:300,K:[...VOR[1],
  [252,P({t:10.5,l:6,n:.02,x:7,m:[18,-37],o:[17,-61],r:[15,-.4,0],f:[-9,0,.45],k:[-.04,.2,1]})],
  [300,P({t:8,l:9,n:.025,x:14,m:[31,-56],o:[14,-59],r:[17,0,0],f:[-8,0,.75],k:[-.08,-1,.4]})],
  [334,P({t:3,l:8,n:0,x:12,m:[28,-67],o:[14,-59],r:[17,0,0],f:[-8,0,.78],k:[-.11,-1.4,.2]})],
  [412,P({t:3,l:4.6,n:0,x:5.5,m:[23,-64],o:[16,-60],r:[15,0,0],f:[-9,0,.36],k:[-.04,-.5,.3]})],
  [540,P({t:3.6,l:3.5,n:.005,x:1.5,m:[24,-55],r:[12,0,0]})],[690,G]]},
 {name:'Aufwärtshaken mit ganzem Körper',kraft:.3,hit:300,K:[...VOR[2],
  [246,P({t:16,l:9,n:.045,x:10,m:[19,-32],o:[17,-58],r:[21,0,0],f:[-11,0,.8],k:[-.06,.8,1.8]})],
  [300,P({t:10,l:11,n:.035,x:18,m:[32,-55],o:[9,-56],r:[21,0,0],f:[-7,0,1.1],k:[-.13,-1.6,.2]})],
  // Auf die Zehen, der Körper streckt sich der Faust nach und sackt dann zurück
  [365,P({t:-1.2,l:8,n:-.04,x:16.5,m:[25,-77],o:[7,-54],r:[21,0,.1],f:[-6,0,1.2],k:[-.2,-2.4,-.4]})],
  [440,P({t:.6,l:5.5,n:-.035,x:12,m:[21,-75],o:[10,-55],r:[20,0,0],f:[-7,0,.75],k:[-.14,-1.6,0]})],
  [545,P({t:6,l:6,n:.02,x:6.5,m:[21,-62],o:[15,-58],r:[18,0,0],f:[-10,0,.3],k:[-.03,0,1]})],
  [730,P({t:4.8,l:4.6,n:.012,x:2.5,m:[22,-55],r:[14,0,0],f:[-10,0,.14]})],[940,G]]}];
const HINEIN={l:2,x:2,n:.01},DREH=[-3,13,5,-4];      // wie in faust-gerade.js: so viel weiter mit der hinteren Faust · Schulterdrehung beim Ausholen und im Treffer, erst links, dann rechts

// ══════ Dieselben Schlüsselbilder für jede Stufe ══════ Der Treffer bleibt nach Zeit und Hand gleich
const MERK=new WeakMap(),deckel=(x,ab,max)=>x<=ab?x:ab+(max-ab)*(1-Math.exp(-(x-ab)/(max-ab))),tausch=p=>Object.assign({},p,{m:p.o,o:p.m});
const merke=(S,k,f)=>{let m=MERK.get(S);if(!m)MERK.set(S,m={});return m[k]||(m[k]=f())};
// Ausholen nach Stufe: Der Tölpel steht früh und lange so da, der Veteran erst im letzten Augenblick
const frueh=(ms,hit,r)=>Math.min(hit*Math.pow(ms/hit,1/zw(1,r.verrat,.7)),hit-(hit-ms)*.6);
function forme(S,stufe,li=false){return merke(S,stufe+(li?20:0),()=>{const r=regler(stufe),D=deckung(stufe),E=li?tausch(D):D,{K,hit}=S,letzt=K[K.length-1][0]-hit,off=r.offen,R=[[0,Object.assign({},E,{s:0})]];
 for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],d=ms-hit,u=ms/hit;let o,T;
  if(d<0){const e=1-u**5;T=frueh(ms,hit,r);o=setze(p,D,E,{koerper:1+(zw(.72,1.12,r.b)-1)*e,hand:1+(kl(r.ausholen,.5,1.25)-1)*e});
   // Der Anfänger beugt sich, statt in die Knie zu gehen, und vergisst die andere Faust
   o.t-=3.5*off*e;o.l+=3*off*e;o.o=[o.o[0]-9*off*u,o.o[1]+10*off*u]}
  else if(!d){T=hit;o=setze(p,D,E,{koerper:zw(1,r.kraft,S.kraft??.7),hand:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));o.o=[o.o[0]-11*off,o.o[1]+11*off]}
  else{const v=sanft(d/190),b=Math.sin(Math.PI*kl(d/letzt,0,1)**.7);T=hit+d*zw(1,r.zurueck,v);o=setze(p,D,E,{koerper:zw(zw(1,r.kraft,S.kraft??.7),r.nach,v),hand:1-.4*r.s*v});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));
   // Der Anfänger fällt der Faust hinterher, fängt sich mit einem Schritt, beide Hände hängen
   o.x=deckel(o.x+5*off*b,8,12);o.l=deckel(o.l+4*off*b,12,17);o.n=deckel(o.n+.05*off*b,.1,.16);o.t=deckel(o.t+2*off*b,11,15);o.r=[o.r[0]+6*off*b,o.r[1],o.r[2]];o.m=[o.m[0]-2*off*b,o.m[1]+12*off*b];o.o=[o.o[0]-9*off*b,o.o[1]+5*off*b];o.k=[o.k[0]+.06*off*b,o.k[1]+1.5*off*b,o.k[2]+off*b]}
  {const a=DREH[li?0:2]*kl(r.ausholen,.5,1.2),h=DREH[li?1:3]*zw(.8,1.05,r.s);o.s=d<0?(u<.62?a*sanft(u/.62):zw(a,h,sanft((u-.62)/.38))):h*(1-sanft((d-35)/230))}
  if(li){const h=d<0?sanft((u-.62)/.38):1-sanft((d-30)/190);o.l+=HINEIN.l*h;o.x+=HINEIN.x*h;o.n+=HINEIN.n*h}
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 R.push([hit+letzt*r.zurueck,R[0][1]]);return R})}

// ══════ Welche Ausführung, welche Faust? ══════ Fest je Schlag, eigener Darstellungszufall
const LETZTE=new WeakMap(),KOPF=new Set(['head','neck']);
function wahl(z){const s=z.schlag,q=LETZTE.get(z.a);if(q&&q.nr===s.nr&&Math.abs(q.tT-s.tT)<.5)return q;const r=regler(z.koennen?z.koennen.stufe:6),stark=z.w.hand==='l'?'l':'r',x=z.wurf(s.nr*7+3),y=z.wurf(s.nr*7+5),T=N.tief;
 // Der Könner schlägt kurz, den langen Schritt wagt er, wenn der andere weiter weg steht. Von unten schlägt oft die hintere Faust
 let i=x<zw(.6,.34,r.s)?0:x<zw(.76,.74,r.s)?1:2;if(z.abstand<46&&i===2)i=1;if(z.abstand>66&&i===1)i=2;let hand=y<zw(.72,.5,r.s)?stark:stark==='r'?'l':'r';
 if(N.faust.gesund)hand=N.faust.gesund(z,hand);/* FS10 */if(T.nur!=null)i=T.nur;if(T.hand)hand=T.hand;const e={nr:s.nr,tT:s.tT,i,hand};LETZTE.set(z.a,e);return e}
// Geht der Schlag ans Bein, nimmt er immer die vordere Faust: die hintere käme hinter dem eigenen Körper nicht davor (gewechselt wird tief unten, ehe eine Faust unterwegs ist)
const linke=(z,q)=>q.hand==='l'&&!/^[lr](t|sh|f)$/.test(z.schlag.stelle||'');
const art=z=>KOPF.has(z.schlag.stelle)?KINN:BRUST,stufe=z=>z.koennen?z.koennen.stufe:6;
zug('faust-tief',{rang:20,weich:.12,lauf:true,ellbogen:true,
 gilt:z=>{const s=z.schlag;if(z.w.id!=='fist'||!s||s.art!=='spin')return false;const q=wahl(z),A=art(z),S=A[q.i],K=forme(S,stufe(z),linke(z,q));return s.nach*1000>K[K.length-1][0]-S.hit?false:{key:s.nr+(A===KINN?'k':'b'),links:linke(z,q)}},
 // Der Aufwärtshaken trifft den Kopf unten am Kinn, nicht in der Mitte
 versatz:z=>z.schlag.stelle==='head'?[-2,8]:null,
 haltung:z=>{const s=z.schlag,q=wahl(z),S=art(z)[q.i],ms=schlagzeit(s,S.hit),p=kurve(forme(S,stufe(z),linke(z,q)),ms);
  // Nah dran fängt er sich früher, sonst risse ihn der Schwung in den Gegner hinein
  if(ms>S.hit){const nah=kl((66-z.abstand)/26,0,1),u=sanft((ms-S.hit)/110),g=(v,max)=>v>max?v-(v-max)*nah*u:v;p.l=g(p.l,7);p.x=g(p.x,S===KINN[q.i]?zw(11,2,sanft((ms-S.hit-60)/220)):2);p.n=g(p.n,.035)}return fussfrei(p,z.abstand)}});

// ══════ Tritt ohne Waffe ══════ r = der Fuß, der tritt (das nahe Bein), f = Standbein. Fuß [x, Höhe, Zehe], Zehe unter 0 zeigt nach oben
const TRITT=[
 // Knie hoch, dann drückt die ganze Sohle
 {name:'Stoßtritt',hit:300,K:[[0,G],
  [95,P({t:4.5,l:1,n:-.01,x:-3,m:[24,-56],o:[17,-61],r:[8,-2,.25],f:[-8,0,.02],k:[0,-.3,.6]})],
  [195,P({t:1.5,l:-2,n:-.03,x:-1,m:[21,-58],o:[13,-58],r:[14,-23,-.15],f:[-7,0,0],k:[.03,-1,.6]})],
  [252,P({t:1.5,l:-5,n:-.05,x:4,m:[17,-55],o:[7,-55],r:[27,-30,-.75],f:[-7,0,.12],k:[.04,-1,.6]})],
  [300,P({t:2,l:-8,n:-.07,x:10,m:[13,-51],o:[1,-52],r:[42,-34,-1.25],f:[-7,0,.35],k:[.06,-1,.8]})],
  [345,P({t:2,l:-8,n:-.07,x:12,m:[13,-51],o:[0,-52],r:[44,-34,-1.25],f:[-7,0,.42],k:[.06,-1,.8]})],
  [430,P({t:2,l:-4,n:-.035,x:7,m:[18,-54],o:[8,-56],r:[23,-21,-.35],f:[-7,0,.2],k:[.02,-.6,.6]})],
  [560,P({t:4.5,l:4,n:.01,x:3,m:[23,-54],o:[16,-60],r:[15,0,0],f:[-8,0,.1],k:[0,0,.8]})],[780,G]]},
 // Aus dem Knie hochgeschnappt, der Fußballen trifft, sofort zurück
 {name:'Schnapptritt',hit:300,K:[[0,G],
  [130,P({t:4,l:1.5,n:0,x:-2,m:[25,-55],o:[18,-61],r:[7,-1.5,.4],f:[-8,0,.02]})],
  [215,P({t:2,l:-.5,n:-.015,x:0,m:[23,-57],o:[15,-60],r:[11,-17,.35],f:[-7,0,.02],k:[.01,-.6,.6]})],
  [258,P({t:1.6,l:-3,n:-.03,x:4,m:[20,-56],o:[11,-58],r:[25,-24,-.2],f:[-7,0,.14],k:[.02,-.8,.6]})],
  [300,P({t:1.6,l:-5.5,n:-.045,x:8,m:[17,-54],o:[7,-56],r:[41,-34,-.8],f:[-7,0,.3],k:[.04,-.8,.7]})],
  [326,P({t:1.6,l:-5.5,n:-.045,x:8.5,m:[17,-54],o:[7,-56],r:[42,-35,-.85],f:[-7,0,.3],k:[.04,-.8,.7]})],
  [388,P({t:1.8,l:-2,n:-.02,x:4,m:[21,-56],o:[13,-59],r:[15,-20,.1],f:[-7,0,.1],k:[.01,-.5,.6]})],
  [490,P({t:3.6,l:2.5,n:0,x:.5,m:[24,-54],o:[17,-61],r:[9,0,.05],f:[-8,0,.06]})],[650,G]]},
 // Der ganze Mann schiebt, danach fällt er in den Schritt nach vorn
 {name:'Tritt mit Nachsetzen',hit:300,K:[[0,G],
  [100,P({t:6.5,l:3,n:.01,x:-3.5,m:[22,-54],o:[18,-60],r:[7,-1,.3],f:[-7,0,.05],k:[-.02,.4,1]})],
  [190,P({t:1,l:-1,n:-.02,x:0,m:[18,-60],o:[12,-57],r:[15,-26,-.1],f:[-6,0,.05],k:[.02,-1,.6]})],
  [250,P({t:1.4,l:-5,n:-.05,x:6,m:[12,-57],o:[3,-54],r:[29,-32,-.8],f:[-6,0,.3],k:[.04,-1,.6]})],
  [300,P({t:2.4,l:-9,n:-.08,x:13,m:[7,-51],o:[-5,-52],r:[45,-34,-1.3],f:[-6,0,.6],k:[.07,-1,.8]})],
  [355,P({t:2.6,l:-8,n:-.07,x:15,m:[7,-50],o:[-6,-52],r:[47,-33,-1.3],f:[-6,0,.7],k:[.06,-1,.8]})],
  [440,P({t:3,l:1,n:.01,x:12,m:[15,-51],o:[4,-54],r:[30,-15,-.3],f:[-7,0,.6],k:[0,0,.8]})],
  // hart aufgesetzt, das Knie gibt nach
  [525,P({t:9,l:7,n:.04,x:8,m:[21,-46],o:[13,-54],r:[21,0,0],f:[-9,0,.5],k:[.02,1,1.8]})],
  [690,P({t:5.5,l:5,n:.02,x:3,m:[23,-52],o:[17,-60],r:[14,0,0],f:[-9,0,.2],k:[0,.3,.8]})],[930,G]]}];
function trittForm(S,l){return merke(S,l,()=>{const r=regler(l),D=deckung(l),{K,hit}=S,letzt=K[K.length-1][0]-hit,off=r.offen,R=[[0,D]];
 for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],d=ms-hit,u=ms/hit,b=Math.sin(Math.PI*kl((ms-90)/(letzt+hit-90),0,1)**.8);let T,g;
  if(d<0){T=frueh(ms,hit,r);g=zw(.85,1.1,r.b)}else{const v=sanft(d/190);T=hit+d*zw(1,r.zurueck,v);g=zw(1,r.nach,v*.6)}
  const o=setze(p,D,D,{koerper:g,hand:1});
  // Knie: der Könner zieht es hoch an, der Tölpel schwingt das halb gestreckte Bein. Der Fuß in der Luft steht, wo die Vorlage ihn hat
  if(p.r[1]<-3){o.r=[p.r[0],p.r[1],p.r[2]];if(d<0){o.r[1]*=zw(.62,1.06,r.s)+.2*u;o.r[0]+=3*off}}
  o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));o.f[0]=zw(D.f[0],p.f[0],.8);
  // Hände: der Könner behält eine Faust oben, dem Anfänger fliegen beide Arme zur Seite, er kippt nach hinten und stolpert beim Absetzen
  const h=zw(.45,1,r.b);o.m=[zw(D.m[0],p.m[0],h),zw(D.m[1],p.m[1],h)];o.o=[zw(D.o[0],p.o[0],h),zw(D.o[1],p.o[1],h)];
  o.m=[o.m[0]-5*off*b,o.m[1]+6*off*b];o.o=[o.o[0]-15*off*b,o.o[1]+3*off*b];if(d<=60){o.l-=4*off*u;o.n-=.045*off*u}
  else{o.x=deckel(o.x+4*off*b,10,15);o.l=deckel(o.l+5*off*b,11,16);o.n=deckel(o.n+.05*off*b,.08,.14);o.t=deckel(o.t+3*off*b,10,14);if(p.r[1]>-3)o.r[0]+=6*off*b;o.k=[o.k[0]+.07*off*b,o.k[1]+1.5*off*b,o.k[2]+off*b]}
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 R.push([hit+letzt*r.zurueck,D]);return R})}
// Der laufende Tritt: ab dem Ausholen bis er wieder steht. ms auf der Uhr der Vorlage, sie rechnet mit den Zeiten des Kampfs
const TR=new WeakMap(),W=()=>M.T?.kickWind||.24,KT=()=>M.T?.kickTime||.48,TEMPO=()=>M.combatStepRate||1.12;
function tritt(z){const a=z.a,w=a.wind>0&&a.technique==='kick',k=a.kickTimer>0;let q=TR.get(a);if(q&&(z.t<q.t0-.001||z.t-q.t>.6)){TR.delete(a);q=null}
 if(!w&&!k){if(!q)return null;/* anderer Schlag, oder abgebrochen, ehe er traf */if(a.wind>0||a.swing>0||!q.traf){TR.delete(a);return null}q.t=z.t;q.ms=300+(z.t-q.tT)*1000;return q}
 const rest=w?a.wind+W():W()-(KT()-a.kickTimer);
 if(!q||q.traf&&(w||rest>.03)){const nr=(q?q.nr:0)+1,T=N.tief,s=stufe(z),r=regler(s),x=z.wurf(nr*13+401);let i=x<zw(.55,.36,r.s)?0:x<zw(.65,.76,r.s)?1:2;if(z.abstand<40&&i===2)i=0;if(T.nur!=null)i=T.nur;q={nr,t0:z.t,ges:Math.max(.05,rest),stufe:s,i,wen:a.target&&(a.target.id||a.target),traf:false};TR.set(a,q)}
 if(a.pendingStrike&&a.pendingStrike.kind==='kick'){const p=a.pendingStrike;q.wen=p.target&&p.target.id||p.target;q.stelle=p.ef&&p.ef.partId||'belly'}
 q.t=z.t;if(rest>0){q.ms=300*(1-kl(rest/q.ges,0,1));q.tT=z.t+rest/TEMPO()}else{q.traf=true;q.ms=300-rest/TEMPO()*1000}return q}
zug('faust-tritt',{rang:21,weich:.1,lauf:true,ellbogen:true,platz:false,ausdruck:false,ziel:false,beine:true,trotz:['kickTimer','postKickPose'],
 gilt:z=>{if(z.w.id!=='fist')return false;const q=tritt(z);if(!q)return false;const K=trittForm(TRITT[q.i],q.stufe);return q.ms>K[K.length-1][0]?false:q.nr},
 haltung:z=>{const q=tritt(z),p=kurve(trittForm(TRITT[q.i],q.stufe),q.ms),c=N.kern.von(z.a).c,co=kl((c.fx-.55)/.45,0,1),e=sanft((62-z.abstand)/30);
  // Steht der andere nah, bleibt die Hüfte hinten und das Knie gebeugt
  if(p.x>0)p.x*=1-.75*e;p.x-=5*e;if(p.l>5)p.l=5+(p.l-5)*(1-.7*e);if(q.ms>400){const nah=kl((70-z.abstand)/26,0,1),u=sanft((q.ms-400)/90),g=(v,m)=>v>m?v-(v-m)*nah*u:v;p.l=g(p.l,6);p.x=g(p.x,2);p.n=g(p.n,.03)}
  // Die Sohle auf die Trefferstelle, so wie sie gerade gemalt ist
  const k=q.ms<300?sanft((q.ms-205)/88):1-sanft((q.ms-340)/75);if(k>0&&q.wen!=null){const v=M.s.battle.actors.find(x=>x.id===q.wen),g=v&&!v.down&&!(v.fallTimer>0&&q.ms>300)&&stelle(v,q.stelle||'belly');if(g){
   const n=p.n*(.5+.5*co),X=p.x*(.4+.6*co),gx=(g.x-c.X)/c.sx,gy=(g.y-c.Y)/c.sy,hx=6*Math.cos(n)+30*Math.sin(n)+X,hy=6*Math.sin(n)-30*Math.cos(n)+p.t,dx=gx-hx,dy=gy-hy,d=Math.hypot(dx,dy)||1,ab=d-10/* halber Bauch und Sohle */,fehlt=Math.max(0,ab-31),vor=Math.min(9,fehlt)*k;
   p.x+=vor/(.4+.6*co);const l=kl(ab,9,31.4),fx=hx+vor+dx/d*l,fy=hy+dy/d*l,r0=p.r[0]*c.fx,r1=p.r[1]+p.r[0]*c.fy,x=zw(r0,fx,k),y=zw(r1,fy,k);p.r=[x/c.fx,y-x/c.fx*c.fy,p.r[2]]}}
  // Beim Absetzen kommt der Fuß auf die eigene Seite, je näher am Boden, desto mehr (fussfrei, aber ohne Ruck)
  const zu=(p.r[0]-Math.max(3,z.abstand/2-10))*sanft(1+p.r[1]/27)*sanft((q.ms-330)/60+(q.ms<200));if(zu>0){p.r=[p.r[0]-zu,p.r[1],p.r[2]];p.x-=Math.min(zu,6)*.4}return p}});
N.tief={BRUST,KINN,TRITT,forme,trittForm,wahl,tritt,nur:null,hand:null};
})();
