// WAS DIE DATEI TUT: FS23 (NATUERLICH_FAHRPLAN.md): Axt, Doppelaxt und Wurfaxt in der Hand. Hieb, Stoß, Überkopfschlag und Drehschlag, je drei Ausführungen, Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs23=0.
// Kopflastig: Der Axtkopf bleibt lange hinter der Hand zurück und schlägt erst im letzten Augenblick um. Die Schneide (sitzt unten am Stiel, wenn er nach vorn zeigt) geht immer voraus, darum schwingt die einfache Axt nie rückwärts nach oben.
// Danach gibt es vier Wege (ausgang), abgelesen an dem, was der Kampf schon entschieden hat:
//   steckt  Treffer: die Schneide sinkt tiefer ein und sitzt fest, er zerrt, dann kommt sie mit einem Ruck frei. Der Tölpel zerrt lange und stolpert zurück, die Legende dreht sie sofort heraus
//   hakt    vom Schild geblockt, ab Stufe 4: der Bart hakt sich über den Schildrand und reißt ihn kurz herunter. Nur Bild, der Kampf weiß nichts davon
//   prallt  geblockt ohne Einhaken: die Axt springt zurück und nimmt den Arm mit
//   vorbei  daneben: der schwere Kopf zieht ihn hinterher
// Die Wurfaxt wird hier nur gehalten (Grundhaltung), der Wurf selbst ist FS29.
// Eigene Schlüsselbilder wie in schwert.js, gelesen von kern.js (steckt, anker, zweihand, riss: Anleitung dort). Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.axt)return;const{mische,kurve,schlagzeit,federn,zug}=N.kern;
const TAU=Math.PI*2,kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};

// ══════ Grundhaltungen ══════ w = Winkel des Stiels: 0 nach vorn, negativ nach oben, ±π nach hinten · s Schultern (zweihändig)
const G={t:3,l:3,n:0,x:0,r:[10,0,0],f:[-10,0,.05],m:[16,-44],o:[13,-51],k:[0,0,0],w:-.95},P=o=>Object.assign({},G,o);
const G2={t:4,l:3,n:0,x:0,r:[11,0,0],f:[-11,0,.05],m:[15,-45],o:[10,-38],k:[0,0,0],w:-.95,s:3},Q=o=>Object.assign({},G2,o);
// Tölpel: der Kopf zieht ihm den Arm herunter. Legende: Axt fast aufrecht, Gewicht über der Hand, Schneide zum Gegner
const HALT={axe:[P({t:1.5,l:6,n:.04,r:[6,0,0],f:[-6,0,0],m:[19,-37],o:[5,-42],k:[.06,1.4,.8],w:.12}),G,P({t:5,l:3,n:.01,r:[12,0,0],f:[-12,0,.12],m:[14,-46],o:[17,-54],k:[-.02,-.3,.6],w:-1.2})],
 doubleaxe:[Q({t:3,l:8,n:.06,r:[7,0,0],f:[-7,0,0],m:[15,-36],k:[.05,1.2,.8],w:.3,s:5}),G2,Q({t:6,l:2,n:0,r:[13,0,0],f:[-13,0,.12],m:[14,-46],k:[-.02,-.3,.6],w:-1.18,s:2})],
 throwaxe:[P({t:1.5,l:5,n:.03,r:[6,0,0],f:[-6,0,0],m:[20,-39],o:[4,-42],k:[.05,1.2,.8],w:.1}),P({t:3,l:1,n:-.01,m:[17,-50],o:[14,-50],w:-1.15}),P({t:5,l:-1,n:-.02,r:[13,0,0],f:[-12,0,.1],m:[16,-54],o:[20,-54],w:-1.3})]},WACHE={};
const wache=(id,l)=>{const W=WACHE[id]||(WACHE[id]=[]),h=HALT[id];return W[l]||(W[l]=(s=>s<.5?mische(h[0],h[1],s*2):mische(h[1],h[2],s*2-1))((l-1)/9))};

// ══════ Schlüsselbilder: [ms, Haltung], Treffer bei hit ══════ Was nach dem Treffer steht, gilt fürs Danebenschlagen
const EIN={
 slash:[
  // Weit über die Schulter zurück, der Kopf hängt im Rücken und kippt erst ganz zum Schluss herum
  {name:'Schulterhieb',hit:400,ende:'tief',K:[[0,G],
   [130,P({t:5,l:-2,n:-.03,x:-1,m:[2,-52],w:-1.75,o:[18,-53],r:[11,0,0],k:[.02,-.6,0]})],
   [250,P({t:7,l:-8,n:-.08,x:-3,m:[-18,-62],w:-2.75,o:[21,-54],r:[12,-2,-.15],f:[-12,0,0],k:[.05,-1,0]})],
   [330,P({t:6,l:1,n:0,x:3,m:[-6,-63],w:-3.05,o:[16,-52],r:[18,0,-.05],f:[-12,0,.35],k:[.02,-1,0]})],
   [372,P({t:4,l:8,n:.04,x:6,m:[19,-69],w:-2.35,o:[8,-50],r:[18,0,0],f:[-12,0,.5],k:[-.02,-1,0]})],
   [400,P({t:6,l:11,n:.08,x:7,m:[34,-58],w:-.42,o:[2,-49],r:[18,0,0],f:[-12,0,.6],k:[-.05,-.3,0]})],
   [450,P({t:9,l:14,n:.11,x:8,m:[31,-38],w:.95,o:[-3,-48],r:[18,0,0],f:[-12,0,.65],k:[-.04,.3,.4]})],
   [570,P({t:10,l:13,n:.11,x:8,m:[17,-28],w:2,o:[-4,-47],r:[18,0,0],f:[-11,0,.5],k:[0,.6,.7]})],
   [780,P({t:6,l:7,n:.04,x:4,m:[14,-33],w:.9,o:[7,-49],r:[14,0,0],f:[-10,0,.2]})],[1010,G]]},
  // Auf Hüfthöhe herum, die Beine arbeiten, der Kopf kommt flach hinterher
  {name:'Flankenhieb',hit:400,ende:'vorn',K:[[0,G],
   [130,P({t:7,l:0,n:-.01,x:-1,m:[3,-42],w:-2,o:[17,-54],r:[11,0,0],k:[.02,0,0]})],
   [250,P({t:11,l:-5,n:-.05,x:-3,m:[-19,-46],w:-3.05,o:[21,-57],r:[13,0,0],f:[-12,0,.05],k:[.04,-.5,.5]})],
   [332,P({t:10,l:2,n:0,x:3,m:[-8,-47],w:-3.2,o:[15,-55],r:[19,0,0],f:[-13,0,.4]})],
   [374,P({t:8,l:8,n:.04,x:6,m:[18,-55],w:-2.3,o:[7,-52],r:[19,0,0],f:[-13,0,.55]})],
   [400,P({t:7,l:11,n:.06,x:7,m:[34,-52],w:-.2,o:[1,-50],r:[19,0,0],f:[-13,0,.65],k:[-.03,-.3,0]})],
   [450,P({t:8,l:13,n:.08,x:8,m:[33,-41],w:.65,o:[-5,-49],r:[19,0,0],f:[-13,0,.65],k:[-.03,0,0]})],
   [570,P({t:8,l:11,n:.08,x:7,m:[23,-33],w:1.25,o:[-4,-48],r:[18,0,0],f:[-12,0,.5]})],
   [770,P({t:6,l:6,n:.03,x:3,m:[16,-37],w:.4,o:[7,-50],r:[14,0,0],f:[-10,0,.2]})],[980,G]]},
  // Kurz aus dem Ellbogen, wie beim Holzhacken
  {name:'Hackhieb',hit:400,ende:'vorn',K:[[0,G],
   [150,P({t:4,l:1,n:0,m:[13,-56],w:-1.5,o:[17,-53],r:[10,0,0]})],
   [280,P({t:5,l:-3,n:-.04,x:-2,m:[2,-67],w:-2.35,o:[19,-54],r:[12,0,0],f:[-11,0,.05],k:[.04,-.6,0]})],
   [350,P({t:5,l:3,n:.01,x:3,m:[10,-68],w:-2.6,o:[14,-52],r:[16,0,0],f:[-11,0,.35]})],
   [377,P({t:5,l:7,n:.04,x:5,m:[22,-66],w:-1.95,o:[9,-51],r:[16,0,0],f:[-11,0,.45]})],
   [400,P({t:6,l:10,n:.07,x:6,m:[33,-56],w:-.35,o:[5,-50],r:[16,0,0],f:[-11,0,.55],k:[-.04,-.3,0]})],
   [445,P({t:7,l:11,n:.08,x:6,m:[32,-43],w:.55,o:[4,-49],r:[16,0,0],f:[-11,0,.55],k:[-.03,0,0]})],
   [560,P({t:6,l:8,n:.05,x:4,m:[23,-39],w:.7,o:[7,-50],r:[15,0,0],f:[-11,0,.35]})],[840,G]]}],
 // Gestoßen wird mit dem Eisen vorn auf dem Stiel, stumpf. Er prallt zurück, nichts bleibt stecken
 thrust:[
  {name:'Stoß mit dem Axtkopf',hit:400,ende:'vorn',stumpf:1,K:[[0,G],
   [130,P({t:6,l:0,n:0,x:-1,m:[4,-43],w:-.5,o:[18,-53],r:[10,0,0]})],
   [270,P({t:9,l:-6,n:-.05,x:-3,m:[-14,-44],w:-.22,o:[21,-55],r:[12,-1,-.1],f:[-12,0,0],k:[.03,0,0]})],
   [350,P({t:8,l:4,n:.01,x:5,m:[0,-46],w:-.12,o:[14,-54],r:[20,-1,-.05],f:[-13,0,.45]})],
   [400,P({t:7,l:13,n:.08,x:9,m:[40,-49],w:0,o:[-1,-49],r:[20,0,0],f:[-13,0,.7],k:[-.05,-.5,0]})],
   [440,P({t:7,l:13,n:.08,x:9,m:[38,-49],w:.05,o:[-2,-49],r:[20,0,0],f:[-13,0,.7],k:[-.05,-.5,0]})],
   [530,P({t:8,l:4,n:.02,x:4,m:[12,-45],w:-.35,o:[10,-51],r:[17,0,0],f:[-12,0,.35]})],[800,G]]},
  {name:'hoher Stoß',hit:400,ende:'vorn',stumpf:1,K:[[0,G],
   [130,P({t:4,l:0,n:-.01,m:[6,-51],w:-.7,o:[17,-52],r:[10,0,0]})],
   [270,P({t:4,l:-7,n:-.06,x:-2,m:[-12,-57],w:-.35,o:[21,-53],r:[12,-2,-.15],f:[-12,0,0],k:[.05,-.5,0]})],
   [350,P({t:4,l:4,n:.01,x:4,m:[2,-57],w:-.18,o:[14,-51],r:[18,0,0],f:[-12,0,.4]})],
   [400,P({t:3,l:12,n:.08,x:8,m:[38,-61],w:-.05,o:[0,-48],r:[18,0,0],f:[-12,0,.65],k:[-.05,-.5,0]})],
   [440,P({t:3,l:12,n:.08,x:8,m:[36,-61],w:-.02,o:[0,-48],r:[18,0,0],f:[-12,0,.65],k:[-.05,-.5,0]})],
   [540,P({t:5,l:4,n:.01,x:3,m:[13,-53],w:-.55,o:[9,-50],r:[15,0,0],f:[-11,0,.3]})],[800,G]]},
  {name:'Stoß von unten',hit:400,ende:'vorn',stumpf:1,K:[[0,G],
   [130,P({t:8,l:4,n:.02,m:[6,-37],w:-.2,o:[18,-56],r:[12,0,0],k:[-.02,.5,1]})],
   [270,P({t:13,l:0,n:0,x:-2,m:[-12,-36],w:-.25,o:[21,-59],r:[15,0,0],f:[-13,0,.15],k:[-.04,.5,2]})],
   [350,P({t:12,l:6,n:.02,x:4,m:[2,-37],w:-.32,o:[15,-57],r:[20,0,0],f:[-13,0,.5],k:[-.05,.5,1]})],
   [400,P({t:9,l:13,n:.07,x:9,m:[39,-47],w:-.32,o:[2,-51],r:[20,0,0],f:[-13,0,.75],k:[-.08,-.5,0]})],
   [440,P({t:8,l:13,n:.07,x:9,m:[37,-48],w:-.36,o:[1,-51],r:[20,0,0],f:[-13,0,.75],k:[-.08,-.5,0]})],
   [550,P({t:9,l:5,n:.02,x:4,m:[13,-39],w:-.4,o:[10,-52],r:[17,0,0],f:[-12,0,.35]})],[810,G]]}],
 overhead:[
  // Bis hinter den Rücken, dann fällt der ganze Mann mit der Axt nach vorn
  {name:'Spalter',hit:600,ende:'tief',K:[[0,G],
   [180,P({t:4,l:-2,n:-.02,x:-1,m:[15,-65],w:-1.5,o:[18,-55],r:[11,0,0],k:[.03,-.5,0]})],
   [400,P({t:0,l:-9,n:-.1,x:-4,m:[2,-76],w:-2.75,o:[21,-60],r:[13,-4,-.25],f:[-12,0,0],k:[.09,-1,-.5]})],
   [505,P({t:3,l:0,n:-.02,x:3,m:[10,-76],w:-3.1,o:[17,-57],r:[20,-1,-.1],f:[-13,0,.4],k:[.05,-1,0]})],
   [567,P({t:6,l:8,n:.05,x:7,m:[23,-73],w:-2.35,o:[7,-52],r:[20,0,0],f:[-13,0,.6],k:[-.02,-.5,0]})],
   [600,P({t:11,l:14,n:.12,x:8,m:[35,-55],w:-.45,o:[-3,-48],r:[20,0,0],f:[-13,0,.75],k:[-.08,0,0]})],
   [655,P({t:14,l:17,n:.15,x:9,m:[29,-32],w:1,o:[-9,-46],r:[20,0,0],f:[-13,0,.8],k:[-.08,.5,.5]})],
   [790,P({t:14,l:16,n:.15,x:9,m:[20,-26],w:1.4,o:[-9,-46],r:[20,0,0],f:[-12,0,.75],k:[-.02,.5,1]})],
   [1030,P({t:8,l:8,n:.05,x:4,m:[14,-34],w:.6,o:[4,-49],r:[16,0,0],f:[-11,0,.3]})],[1290,G]]},
  {name:'Schritthieb',hit:600,ende:'tief',K:[[0,G],
   [170,P({t:7,l:1,n:0,x:-2,m:[17,-60],w:-1.35,o:[17,-54],r:[9,0,0]})],
   [390,P({t:0,l:-7,n:-.1,x:-3,m:[3,-76],w:-2.55,o:[21,-62],r:[14,-9,-.3],f:[-11,0,0],k:[.1,-1,-.5]})],
   [500,P({t:-1,l:0,n:-.03,x:5,m:[10,-76],w:-3,o:[18,-59],r:[22,-6,-.2],f:[-12,0,.45],k:[.05,-1,0]})],
   [566,P({t:6,l:8,n:.05,x:8,m:[23,-73],w:-2.3,o:[7,-53],r:[23,0,0],f:[-12,0,.7],k:[-.02,-.5,0]})],
   [600,P({t:12,l:13,n:.11,x:10,m:[35,-54],w:-.4,o:[-1,-49],r:[23,0,0],f:[-13,0,.85],k:[-.08,0,0]})],
   [660,P({t:15,l:15,n:.14,x:10,m:[29,-32],w:.95,o:[-6,-47],r:[23,0,0],f:[-13,0,.85],k:[-.06,.5,.8]})],
   [800,P({t:13,l:13,n:.11,x:9,m:[20,-29],w:1.2,o:[-4,-47],r:[23,0,0],f:[-12,0,.65],k:[0,.5,.6]})],
   [1020,P({t:7,l:7,n:.04,x:5,m:[15,-36],w:.4,o:[6,-50],r:[17,0,0],f:[-11,0,.3]})],[1280,G]]},
  // Er lässt den Kopf unten herum fallen und nimmt den Schwung mit über den Rücken
  {name:'Kreishieb',hit:600,ende:'tief',K:[[0,G],
   [150,P({t:6,l:4,n:.02,x:0,m:[15,-37],w:.9,o:[16,-54],r:[10,0,0]})],
   [290,P({t:7,l:-3,n:-.03,x:-2,m:[-8,-34],w:2.15,o:[20,-56],r:[11,0,0],f:[-12,0,0],k:[.03,0,0]})],
   [410,P({t:4,l:-8,n:-.08,x:-4,m:[-22,-53],w:2.95,o:[21,-58],r:[13,-3,-.2],f:[-12,0,0],k:[.07,-.5,0]})],
   [468,P({t:3,l:-5,n:-.05,x:0,m:[-15,-69],w:3.2,o:[19,-57],r:[18,-2,-.1],f:[-13,0,.2],k:[.06,-1,0]})],
   [522,P({t:3,l:1,n:-.02,x:3,m:[10,-77],w:3.45,o:[16,-56],r:[20,0,-.05],f:[-13,0,.4],k:[.04,-1,0]})],
   [568,P({t:6,l:8,n:.05,x:7,m:[23,-73],w:4.1,o:[7,-52],r:[20,0,0],f:[-13,0,.6],k:[-.02,-.5,0]})],
   [600,P({t:11,l:14,n:.12,x:8,m:[35,-55],w:TAU-.42,o:[-3,-48],r:[20,0,0],f:[-13,0,.75],k:[-.08,0,0]})],
   [655,P({t:14,l:16,n:.14,x:9,m:[29,-32],w:TAU+1,o:[-8,-46],r:[20,0,0],f:[-13,0,.75],k:[-.06,.5,.5]})],
   [800,P({t:12,l:14,n:.12,x:8,m:[17,-28],w:TAU+1.7,o:[-7,-46],r:[20,0,0],f:[-12,0,.65],k:[0,.5,.8]})],
   [1030,P({t:7,l:7,n:.04,x:4,m:[14,-35],w:TAU+.5,o:[5,-49],r:[16,0,0],f:[-11,0,.3]})],[1280,P({w:G.w+TAU})]]}],
 spin:[
  {name:'Wirbel in Schulterhöhe',hit:400,ende:'vorn',dreh:[105,392],K:[[0,G],
   [105,P({t:6,l:0,n:-.01,x:0,m:[0,-47],w:-2.1,o:[18,-51],r:[9,0,0],f:[-8,0,.05],k:[.02,0,0]})],
   [215,P({t:7,l:-1,n:-.02,x:1,m:[-17,-48],w:-2.95,o:[16,-51],r:[8,0,0],f:[-7,-2,.2]})],
   [320,P({t:6,l:2,n:.01,x:4,m:[-12,-53],w:-3.1,o:[13,-51],r:[13,-2,-.1],f:[-9,0,.4]})],
   [372,P({t:6,l:7,n:.04,x:6,m:[14,-61],w:-2.3,o:[7,-50],r:[17,0,0],f:[-11,0,.5]})],
   [400,P({t:6,l:11,n:.06,x:7,m:[34,-55],w:-.35,o:[-1,-49],r:[18,0,0],f:[-12,0,.6],k:[-.03,0,0]})],
   [450,P({t:7,l:13,n:.08,x:8,m:[33,-44],w:.6,o:[-7,-48],r:[18,0,0],f:[-12,0,.65],k:[-.03,0,0]})],
   [570,P({t:8,l:11,n:.08,x:8,m:[23,-34],w:1.3,o:[-7,-47],r:[18,0,0],f:[-11,0,.5]})],
   [780,P({t:5,l:6,n:.03,x:4,m:[17,-38],w:.3,o:[6,-50],r:[14,0,0],f:[-10,0,.2]})],[1010,G]]},
  {name:'tiefer Wirbel',hit:400,ende:'tief',dreh:[105,390],K:[[0,G],
   [105,P({t:10,l:2,n:0,x:0,m:[2,-41],w:-2.2,o:[17,-54],r:[10,0,0],f:[-9,0,.1],k:[-.02,.5,1]})],
   [215,P({t:14,l:2,n:0,x:1,m:[-15,-42],w:-3.1,o:[16,-54],r:[10,0,0],f:[-9,-1,.2],k:[-.03,.5,1.5]})],
   [320,P({t:14,l:4,n:.01,x:4,m:[-11,-45],w:-3.25,o:[12,-54],r:[15,-1,-.1],f:[-11,0,.45],k:[-.03,.5,1]})],
   [373,P({t:12,l:8,n:.04,x:6,m:[15,-53],w:-2.3,o:[7,-52],r:[19,0,0],f:[-12,0,.55]})],
   [400,P({t:10,l:11,n:.06,x:7,m:[34,-50],w:-.2,o:[0,-50],r:[19,0,0],f:[-12,0,.65],k:[-.05,0,0]})],
   [450,P({t:11,l:13,n:.08,x:8,m:[32,-37],w:.75,o:[-6,-48],r:[19,0,0],f:[-12,0,.65],k:[-.02,.4,.4]})],
   [570,P({t:11,l:12,n:.08,x:8,m:[21,-29],w:1.35,o:[-5,-47],r:[18,0,0],f:[-11,0,.5],k:[0,.5,.6]})],
   [780,P({t:7,l:6,n:.03,x:4,m:[16,-36],w:.4,o:[6,-50],r:[14,0,0],f:[-10,0,.2]})],[1010,G]]},
  {name:'fallender Wirbel',hit:400,ende:'tief',dreh:[95,374],K:[[0,G],
   [95,P({t:7,l:-1,n:-.02,x:0,m:[0,-52],w:-2,o:[18,-53],r:[9,0,0],f:[-8,0,.05],k:[.02,0,0]})],
   [205,P({t:3,l:-4,n:-.03,x:1,m:[-17,-61],w:-2.8,o:[17,-54],r:[8,0,0],f:[-7,-3,.25],k:[.04,-.5,0]})],
   [312,P({t:2,l:0,n:-.01,x:4,m:[-9,-70],w:-3,o:[14,-53],r:[14,-4,-.2],f:[-9,0,.45],k:[.03,-1,0]})],
   [370,P({t:5,l:8,n:.04,x:6,m:[19,-73],w:-2.3,o:[7,-51],r:[19,0,0],f:[-12,0,.6],k:[-.01,-.5,0]})],
   [400,P({t:9,l:13,n:.1,x:8,m:[35,-56],w:-.42,o:[-2,-49],r:[19,0,0],f:[-12,0,.7],k:[-.05,0,0]})],
   [455,P({t:12,l:15,n:.13,x:9,m:[29,-34],w:.95,o:[-8,-47],r:[19,0,0],f:[-12,0,.7],k:[-.04,.5,.4]})],
   [580,P({t:12,l:14,n:.12,x:9,m:[20,-28],w:1.4,o:[-7,-47],r:[19,0,0],f:[-11,0,.55],k:[0,.5,.6]})],
   [800,P({t:7,l:7,n:.04,x:5,m:[15,-35],w:.6,o:[5,-49],r:[15,0,0],f:[-10,0,.2]})],[1040,G]]}]};
// Doppelaxt: beide Hände am Stiel, die hintere 9 Punkte dahinter. Arme bleiben näher am Körper, dafür dreht der ganze Rumpf (s). Zwei Schneiden, darum geht auch der Rückschwung
const ZWEI={
 slash:[
  {name:'Schulterhieb',hit:400,ende:'tief',K:[[0,G2],
   [130,Q({t:6,l:-1,n:-.03,x:-1,m:[8,-55],w:-1.6,s:0,k:[.02,-.5,0]})],
   [250,Q({t:8,l:-7,n:-.08,x:-4,m:[-7,-63],w:-2.65,s:-4,r:[12,-1,-.1],f:[-12,0,0],k:[.05,-1,0]})],
   [332,Q({t:7,l:1,n:0,x:3,m:[-1,-65],w:-2.95,s:3,r:[19,0,0],f:[-13,0,.4],k:[.03,-1,0]})],
   [372,Q({t:7,l:8,n:.05,x:6,m:[16,-66],w:-2.25,s:7,r:[19,0,0],f:[-13,0,.55]})],
   [400,Q({t:9,l:13,n:.1,x:8,m:[28,-54],w:-.38,s:9,r:[19,0,0],f:[-13,0,.7],k:[-.05,0,0]})],
   [455,Q({t:13,l:16,n:.14,x:9,m:[25,-33],w:.95,s:10,r:[19,0,0],f:[-13,0,.75],k:[-.05,.4,.5]})],
   [590,Q({t:14,l:16,n:.14,x:9,m:[14,-26],w:1.75,s:9,r:[19,0,0],f:[-12,0,.6],k:[0,.5,.8]})],
   [820,Q({t:8,l:8,n:.05,x:5,m:[13,-35],w:.7,s:5,r:[15,0,0],f:[-11,0,.25]})],[1080,G2]]},
  // Das zweite Blatt: von unten hinten herauf
  {name:'Rückschwung',hit:400,ende:'hoch',kante:-1,K:[[0,G2],
   [130,Q({t:8,l:3,n:.02,x:-1,m:[9,-35],w:1.3,s:0,k:[.02,.3,.4]})],
   [250,Q({t:12,l:0,n:-.02,x:-3,m:[-7,-32],w:2.45,s:-5,r:[13,0,0],f:[-12,0,.05],k:[.03,0,.8]})],
   [335,Q({t:11,l:5,n:.02,x:3,m:[2,-31],w:2.65,s:2,r:[19,0,0],f:[-13,0,.4]})],
   [374,Q({t:8,l:9,n:.05,x:6,m:[17,-35],w:1.85,s:6,r:[19,0,0],f:[-13,0,.6]})],
   [400,Q({t:5,l:11,n:.06,x:7,m:[28,-49],w:.15,s:9,r:[19,0,0],f:[-13,0,.7],k:[-.02,-.4,0]})],
   [455,Q({t:2,l:9,n:.03,x:7,m:[23,-67],w:-1.1,s:7,r:[19,0,0],f:[-13,0,.7],k:[.03,-.8,0]})],
   [590,Q({t:2,l:4,n:-.01,x:5,m:[10,-70],w:-1.95,s:4,r:[18,0,0],f:[-12,0,.45],k:[.05,-.8,0]})],
   [820,Q({t:4,l:4,n:0,x:3,m:[14,-54],w:-1.4,s:3,r:[14,0,0],f:[-11,0,.2]})],[1060,G2]]},
  {name:'Flankenhieb',hit:400,ende:'vorn',K:[[0,G2],
   [130,Q({t:8,l:1,n:-.01,x:-1,m:[5,-45],w:-1.95,s:-1,k:[.02,0,.3]})],
   [250,Q({t:12,l:-4,n:-.05,x:-4,m:[-10,-48],w:-3,s:-6,r:[13,0,0],f:[-13,0,0],k:[.04,-.4,.5]})],
   [334,Q({t:11,l:3,n:.01,x:3,m:[-3,-50],w:-3.15,s:2,r:[20,0,0],f:[-13,0,.45]})],
   [374,Q({t:9,l:9,n:.05,x:6,m:[16,-55],w:-2.2,s:7,r:[20,0,0],f:[-13,0,.6]})],
   [400,Q({t:9,l:12,n:.07,x:8,m:[28,-50],w:-.2,s:9,r:[20,0,0],f:[-13,0,.7],k:[-.03,0,0]})],
   [455,Q({t:10,l:14,n:.1,x:9,m:[26,-38],w:.7,s:11,r:[20,0,0],f:[-13,0,.7],k:[-.03,.2,.2]})],
   [590,Q({t:11,l:13,n:.1,x:8,m:[16,-31],w:1.4,s:10,r:[19,0,0],f:[-12,0,.55]})],
   [820,Q({t:7,l:7,n:.04,x:4,m:[14,-38],w:.3,s:5,r:[15,0,0],f:[-11,0,.2]})],[1060,G2]]}],
 thrust:[
  {name:'Stoß mit dem Axtkopf',hit:400,ende:'vorn',stumpf:1,K:[[0,G2],
   [130,Q({t:7,l:0,n:0,x:-1,m:[8,-45],w:-.55,s:0})],
   [270,Q({t:10,l:-5,n:-.05,x:-4,m:[-2,-46],w:-.2,s:-3,r:[13,-1,-.1],f:[-12,0,0],k:[.03,0,0]})],
   [350,Q({t:9,l:5,n:.02,x:5,m:[8,-47],w:-.1,s:4,r:[21,-1,-.05],f:[-13,0,.5]})],
   [400,Q({t:8,l:14,n:.09,x:10,m:[33,-49],w:0,s:10,r:[21,0,0],f:[-13,0,.75],k:[-.05,-.4,0]})],
   [440,Q({t:8,l:14,n:.09,x:10,m:[32,-48],w:.05,s:10,r:[21,0,0],f:[-13,0,.75],k:[-.05,-.4,0]})],
   [545,Q({t:8,l:4,n:.02,x:4,m:[12,-46],w:-.4,s:3,r:[17,0,0],f:[-12,0,.35]})],[830,G2]]},
  {name:'hoher Stoß',hit:400,ende:'vorn',stumpf:1,K:[[0,G2],
   [130,Q({t:5,l:0,n:-.01,m:[9,-51],w:-.7,s:0})],
   [270,Q({t:5,l:-6,n:-.06,x:-3,m:[-1,-56],w:-.4,s:-3,r:[13,-2,-.15],f:[-12,0,0],k:[.05,-.5,0]})],
   [350,Q({t:5,l:5,n:.02,x:5,m:[9,-56],w:-.25,s:4,r:[19,0,0],f:[-12,0,.45]})],
   [400,Q({t:4,l:13,n:.09,x:9,m:[32,-60],w:-.15,s:10,r:[19,0,0],f:[-12,0,.7],k:[-.05,-.4,0]})],
   [440,Q({t:4,l:13,n:.09,x:9,m:[31,-60],w:-.1,s:10,r:[19,0,0],f:[-12,0,.7],k:[-.05,-.4,0]})],
   [545,Q({t:5,l:4,n:.02,x:4,m:[13,-52],w:-.6,s:3,r:[16,0,0],f:[-11,0,.3]})],[830,G2]]},
  {name:'Stoß von unten',hit:400,ende:'vorn',stumpf:1,K:[[0,G2],
   [130,Q({t:9,l:4,n:.02,m:[9,-38],w:-.25,s:0,k:[-.02,.5,1]})],
   [270,Q({t:14,l:0,n:0,x:-3,m:[-1,-37],w:-.3,s:-3,r:[16,0,0],f:[-13,0,.15],k:[-.04,.5,2]})],
   [350,Q({t:13,l:7,n:.03,x:5,m:[9,-39],w:-.35,s:4,r:[21,0,0],f:[-13,0,.55],k:[-.05,.4,1]})],
   [400,Q({t:10,l:14,n:.08,x:10,m:[32,-47],w:-.32,s:10,r:[21,0,0],f:[-13,0,.8],k:[-.08,-.4,0]})],
   [440,Q({t:9,l:14,n:.08,x:10,m:[31,-48],w:-.36,s:10,r:[21,0,0],f:[-13,0,.8],k:[-.08,-.4,0]})],
   [555,Q({t:9,l:5,n:.03,x:4,m:[12,-41],w:-.45,s:3,r:[18,0,0],f:[-12,0,.35]})],[840,G2]]}],
 overhead:[
  {name:'Spalter',hit:600,ende:'tief',K:[[0,G2],
   [180,Q({t:4,l:-1,n:-.02,x:-1,m:[14,-62],w:-1.45,s:2,k:[.03,-.5,0]})],
   [400,Q({t:0,l:-7,n:-.1,x:-5,m:[4,-73],w:-2.6,s:3,r:[14,-3,-.2],f:[-12,0,0],k:[.09,-1,-.5]})],
   [507,Q({t:3,l:1,n:-.02,x:3,m:[8,-74],w:-2.95,s:5,r:[21,-1,-.1],f:[-13,0,.45],k:[.05,-1,0]})],
   [568,Q({t:8,l:9,n:.06,x:7,m:[19,-70],w:-2.25,s:7,r:[21,0,0],f:[-13,0,.65],k:[-.02,-.5,0]})],
   [600,Q({t:13,l:15,n:.14,x:9,m:[29,-53],w:-.42,s:9,r:[21,0,0],f:[-13,0,.8],k:[-.08,0,0]})],
   [660,Q({t:15,l:19,n:.18,x:10,m:[25,-29],w:1,s:9,r:[21,0,0],f:[-13,0,.85],k:[-.08,.5,.6]})],
   [820,Q({t:15,l:18,n:.17,x:10,m:[17,-24],w:1.35,s:8,r:[21,0,0],f:[-12,0,.8],k:[-.02,.5,1]})],
   [1090,Q({t:9,l:9,n:.06,x:5,m:[13,-34],w:.6,s:5,r:[16,0,0],f:[-11,0,.3]})],[1370,G2]]},
  {name:'Schritthieb',hit:600,ende:'tief',K:[[0,G2],
   [170,Q({t:8,l:2,n:0,x:-2,m:[13,-57],w:-1.3,s:2})],
   [395,Q({t:0,l:-6,n:-.1,x:-4,m:[4,-73],w:-2.5,s:3,r:[15,-9,-.3],f:[-12,0,0],k:[.1,-1,-.5]})],
   [502,Q({t:-1,l:1,n:-.03,x:5,m:[8,-74],w:-2.9,s:5,r:[23,-6,-.2],f:[-12,0,.5],k:[.05,-1,0]})],
   [567,Q({t:8,l:9,n:.06,x:9,m:[19,-70],w:-2.2,s:7,r:[24,0,0],f:[-13,0,.75],k:[-.02,-.5,0]})],
   [600,Q({t:14,l:14,n:.13,x:11,m:[29,-52],w:-.4,s:9,r:[24,0,0],f:[-13,0,.9],k:[-.08,0,0]})],
   [662,Q({t:15,l:17,n:.16,x:11,m:[25,-30],w:.95,s:9,r:[24,0,0],f:[-13,0,.9],k:[-.06,.5,.8]})],
   [820,Q({t:14,l:15,n:.14,x:10,m:[17,-27],w:1.2,s:8,r:[24,0,0],f:[-12,0,.7],k:[0,.5,.6]})],
   [1080,Q({t:8,l:8,n:.05,x:6,m:[13,-36],w:.4,s:5,r:[18,0,0],f:[-11,0,.3]})],[1360,G2]]},
  {name:'Kreishieb',hit:600,ende:'tief',K:[[0,G2],
   [150,Q({t:8,l:5,n:.03,x:0,m:[14,-36],w:.8,s:4})],
   [290,Q({t:9,l:-1,n:-.02,x:-2,m:[-2,-33],w:2.05,s:-3,r:[12,0,0],f:[-12,0,0],k:[.03,0,0]})],
   [412,Q({t:6,l:-6,n:-.07,x:-4,m:[-10,-52],w:2.85,s:-5,r:[13,-2,-.15],f:[-13,0,0],k:[.07,-.5,0]})],
   [470,Q({t:4,l:-4,n:-.05,x:0,m:[-6,-66],w:3.15,s:-1,r:[19,-2,-.1],f:[-13,0,.25],k:[.06,-1,0]})],
   [524,Q({t:4,l:2,n:-.01,x:3,m:[7,-74],w:3.45,s:4,r:[21,0,-.05],f:[-13,0,.45],k:[.04,-1,0]})],
   [569,Q({t:8,l:9,n:.06,x:7,m:[19,-70],w:4.1,s:7,r:[21,0,0],f:[-13,0,.65],k:[-.02,-.5,0]})],
   [600,Q({t:13,l:15,n:.14,x:9,m:[29,-53],w:TAU-.42,s:9,r:[21,0,0],f:[-13,0,.8],k:[-.08,0,0]})],
   [660,Q({t:15,l:18,n:.17,x:10,m:[25,-29],w:TAU+1,s:9,r:[21,0,0],f:[-13,0,.8],k:[-.06,.5,.6]})],
   [820,Q({t:14,l:16,n:.15,x:9,m:[15,-26],w:TAU+1.6,s:8,r:[21,0,0],f:[-12,0,.7],k:[0,.5,.8]})],
   [1090,Q({t:8,l:8,n:.05,x:5,m:[13,-35],w:TAU+.5,s:5,r:[16,0,0],f:[-11,0,.3]})],[1360,Q({w:G2.w+TAU})]]}],
 spin:[
  {name:'Wirbel in Schulterhöhe',hit:400,ende:'vorn',dreh:[105,392],K:[[0,G2],
   [105,Q({t:7,l:1,n:-.01,x:0,m:[6,-48],w:-1.9,s:-1,r:[9,0,0],f:[-9,0,.05]})],
   [215,Q({t:8,l:0,n:-.02,x:1,m:[-8,-50],w:-2.85,s:-5,r:[9,0,0],f:[-8,-2,.2]})],
   [320,Q({t:7,l:3,n:.01,x:4,m:[-4,-54],w:-3.05,s:0,r:[14,-2,-.1],f:[-10,0,.4]})],
   [372,Q({t:7,l:8,n:.05,x:7,m:[14,-60],w:-2.2,s:6,r:[19,0,0],f:[-12,0,.55]})],
   [400,Q({t:8,l:12,n:.07,x:8,m:[28,-54],w:-.32,s:9,r:[20,0,0],f:[-13,0,.65],k:[-.03,0,0]})],
   [455,Q({t:9,l:14,n:.1,x:9,m:[26,-41],w:.65,s:11,r:[20,0,0],f:[-13,0,.7],k:[-.03,.2,.2]})],
   [590,Q({t:10,l:13,n:.1,x:9,m:[16,-32],w:1.35,s:10,r:[20,0,0],f:[-12,0,.55]})],
   [830,Q({t:6,l:7,n:.04,x:5,m:[14,-39],w:.2,s:5,r:[15,0,0],f:[-11,0,.2]})],[1090,G2]]},
  {name:'tiefer Wirbel',hit:400,ende:'tief',dreh:[105,390],K:[[0,G2],
   [105,Q({t:11,l:3,n:0,x:0,m:[6,-43],w:-2,s:-1,r:[11,0,0],f:[-10,0,.1],k:[-.02,.5,1]})],
   [215,Q({t:15,l:3,n:0,x:1,m:[-8,-44],w:-3,s:-5,r:[11,0,0],f:[-10,-1,.2],k:[-.03,.5,1.5]})],
   [320,Q({t:14,l:5,n:.02,x:4,m:[-4,-47],w:-3.2,s:0,r:[16,-1,-.1],f:[-12,0,.45],k:[-.03,.5,1]})],
   [373,Q({t:12,l:9,n:.05,x:7,m:[14,-53],w:-2.25,s:6,r:[20,0,0],f:[-13,0,.6]})],
   [400,Q({t:11,l:12,n:.07,x:8,m:[28,-49],w:-.18,s:9,r:[20,0,0],f:[-13,0,.7],k:[-.05,0,0]})],
   [455,Q({t:13,l:14,n:.1,x:9,m:[25,-36],w:.8,s:11,r:[20,0,0],f:[-13,0,.7],k:[-.02,.4,.4]})],
   [590,Q({t:13,l:13,n:.1,x:9,m:[15,-29],w:1.4,s:10,r:[19,0,0],f:[-12,0,.55],k:[0,.5,.6]})],
   [830,Q({t:8,l:7,n:.04,x:5,m:[13,-37],w:.35,s:5,r:[15,0,0],f:[-11,0,.2]})],[1090,G2]]},
  {name:'fallender Wirbel',hit:400,ende:'tief',dreh:[95,374],K:[[0,G2],
   [95,Q({t:8,l:0,n:-.02,x:0,m:[6,-52],w:-1.85,s:-1,r:[9,0,0],f:[-9,0,.05],k:[.02,0,0]})],
   [205,Q({t:4,l:-3,n:-.03,x:1,m:[-6,-61],w:-2.7,s:-4,r:[9,0,0],f:[-8,-3,.25],k:[.04,-.5,0]})],
   [314,Q({t:3,l:1,n:-.01,x:4,m:[1,-69],w:-2.9,s:2,r:[15,-4,-.2],f:[-10,0,.5],k:[.03,-1,0]})],
   [370,Q({t:7,l:9,n:.05,x:7,m:[17,-69],w:-2.2,s:7,r:[20,0,0],f:[-13,0,.65],k:[-.01,-.5,0]})],
   [400,Q({t:11,l:14,n:.12,x:9,m:[29,-54],w:-.4,s:9,r:[20,0,0],f:[-13,0,.75],k:[-.05,0,0]})],
   [457,Q({t:14,l:17,n:.16,x:10,m:[25,-31],w:.95,s:10,r:[20,0,0],f:[-13,0,.75],k:[-.04,.5,.5]})],
   [600,Q({t:14,l:16,n:.15,x:10,m:[15,-26],w:1.45,s:9,r:[20,0,0],f:[-12,0,.6],k:[0,.5,.7]})],
   [840,Q({t:8,l:8,n:.05,x:6,m:[13,-35],w:.55,s:5,r:[16,0,0],f:[-11,0,.25]})],[1110,G2]]}]};
const SCHLAG={axe:EIN,doubleaxe:ZWEI};

// ══════ Dieselben Schlüsselbilder für jede Stufe und jeden Ausgang ══════ (Regler aus koennen.js, Tabelle im Fahrplan)
const OHNE={stufe:6,s:5/9,b:4/9,ausholen:.94,verrat:1,kraft:.84,fuss:.66,nach:1.02,zurueck:.96,offen:.38,trippeln:0,breite:8.8},regler=l=>N.koennen?N.koennen.regler(l):OHNE;
const deckel=(x,ab,max)=>x<=ab?x:ab+(max-ab)*(1-Math.exp(-(x-ab)/(max-ab))),MERK=new WeakMap();
// Sekunden, die das Eisen festsitzt: der Tölpel zerrt, die Legende dreht es heraus. Eingehakt am Schild kürzer
const FEST=l=>zw(.3,.11,regler(l).s),HAKEN={ab:.05,bis:.27,stufe:4};
function setze(p,D,B,g){const o={},plus=(k,w)=>Array.isArray(D[k])?D[k].map((v,i)=>v+(p[k][i]-B[k][i])*w):D[k]+(p[k]-B[k])*w;for(const k of['t','l','n','x','k'])o[k]=plus(k,g.koerper);for(const k of['r','f'])o[k]=plus(k,1);
 o.m=[zw(D.m[0],p.m[0],g.hand),zw(D.m[1],p.m[1],g.hand)];o.w=zw(D.w+(g.rund?TAU*Math.round((p.w-D.w)/TAU):0),p.w,g.stiel??g.hand);if(p.o&&D.o)o.o=[zw(D.o[0],p.o[0],.85),zw(D.o[1],p.o[1],.85)];if(p.s!==undefined)o.s=zw(D.s,p.s,g.hand);return o}
const dazu=(p,d)=>{const o=Object.assign({},p);for(const k of['t','l','n','x','w','s'])if(d[k]&&o[k]!==undefined)o[k]+=d[k];for(const k of['m','o','r','f','k'])if(d[k]&&o[k])o[k]=o[k].map((v,i)=>v+(d[k][i]||0));return o};
// Der Axtkopf (Halbmesser rund) bleibt über dem Sand: erst kommt die Hand höher, dann legt sich der Stiel flacher. Haut er daneben, schlägt er so im Sand auf
function boden(p,id,flach){const T=id==='throwaxe'?17:id==='doubleaxe'?27:26,c=Math.cos(p.n||0),s=Math.sin(p.n||0),y=w=>s*(p.m[0]+Math.cos(w)*T)+c*(p.m[1]+Math.sin(w)*T)+p.t+4+7*Math.abs(Math.cos(w));let u=y(p.w);if(u<=1)return p;p.m=[p.m[0],p.m[1]-Math.min(9,(u-1)*.6)];u=y(p.w);// flach: nur wenn der Stiel nach vorn zeigen soll, beim Ausholen schwingt er unten durch
 if(u>1&&flach)for(let i=0;i<60&&y(p.w)>1;i++)p.w-=.03;return p}
const griff=o=>{o.o=[o.m[0]-9*Math.cos(o.w),o.m[1]-9*Math.sin(o.w)];return o};
function forme(S,id,stufe,aus='vorbei'){let m=MERK.get(S);if(!m)MERK.set(S,m={});const key=stufe+aus;if(m[key])return m[key];if(S.stumpf)aus='vorbei';
 const zwei=id==='doubleaxe',B=zwei?G2:G,r=regler(stufe),D=wache(id,stufe),{K,hit}=S,letzt=K[K.length-1][0]-hit,R=[[0,D]],off=r.offen,b=r.b,we=K[K.length-1][1].w>3?TAU:0;
 const Z=ms=>{const u=ms/hit;return Math.min(hit*Math.pow(u,1/zw(1,r.verrat,.7)),hit-(hit-ms)*.55)};let H=null;
 for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],d=ms-hit;let o,T;
  if(d<0){// Ausholen: den Tölpel zieht der schwere Kopf weit nach hinten, die Legende holt kurz aus. Kurz vor dem Treffer sind alle auf derselben Bahn
   const u=ms/hit,e=1-u**5;T=S.dreh?ms:Z(ms);o=setze(p,D,B,{koerper:1+(r.ausholen-1)*e,hand:1+(kl(r.ausholen,.86,1.06)-1)*e,stiel:1+(kl(r.ausholen,.84,1.06)-1)*e});if(o.o)o.o=[o.o[0]-10*off*u,o.o[1]+8*off*u];
   const zug=Math.sin(Math.PI*kl(u*1.15,0,1))*off;o.l-=2.5*zug;o.n-=.03*zug;o.x-=1.5*zug}
  else if(!d){T=hit;o=setze(p,D,B,{koerper:r.kraft,hand:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));if(o.o)o.o=[o.o[0]-9*off,o.o[1]+8*off];H=o}
  else{if(aus!=='vorbei')break;const v=sanft(d/200),q=Math.sin(Math.PI*kl(d/letzt,0,1)**.7),g=S.stumpf?.5:1;T=hit+d*zw(1,r.zurueck,v);o=setze(p,D,B,{koerper:zw(r.kraft,r.nach,v),hand:1-.3*r.s*v,stiel:1-.4*r.s*v,rund:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));
   // Der schwere Kopf zieht ihn hinterher, viel weiter als ein Schwert: er macht einen Schritt nach und steht offen da
   o.x+=8*off*q*g;o.l=deckel(o.l+5*off*q*g,12,16.5);o.n=deckel(o.n+.05*off*q*g,.11,.16);o.t=deckel(o.t+3*off*q*g,11,15);o.r=[o.r[0]+9*off*q*g,o.r[1],o.r[2]];if(!S.stumpf&&p.w-we>0){o.m=[o.m[0]-3*off*q,o.m[1]+4*off*q];o.w+=.3*off*q}if(o.o)o.o=[o.o[0]-10*off*q,o.o[1]+5*off*q]}
  if(d>0)o.m[0]=Math.max(o.m[0],o.l+(zwei?6:11));      // die Hand bleibt vor der Schulter, sonst steckt der Arm im Körper
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 if(aus==='steckt'){const f=FEST(stufe)*1000,hoch=S.kante===-1,y=hoch?-1:1,p=H,W=(d,q)=>R.push([hit+d,dazu(p,q)]);
  W(45,{t:2.5*y,l:2.5,n:.03,x:1,m:[1,3*y],k:[-.02,.3,.5]});                          // sinkt ein, das Gewicht drückt nach
  if(stufe<5){W(f*.42,{t:1,l:-7,n:-.07,x:-5,m:[-7,-2],k:[.04,0,0],s:-4});W(f*.66,{t:3,l:1,n:0,x:-1,m:[-2,1.5],k:[0,.5,.8]})}   // sitzt fest: einmal vergeblich gezerrt
  W(f*.96,{t:2,l:-4,n:-.05,x:-3,m:[-6,-1],k:[.03,0,.4],s:-3});
  W(f+60,{t:1+2*b,l:-13-4*b,n:-.12-.05*b,x:-6-3*b,m:[-19-3*b,-5],w:-.45-.35*b,s:-8,k:[.05,-1,0],r:[-3-7*b,0,0],f:[-2*b,0,0]});       // der Ruck: Rumpf und Hand schnellen zurück, der Kopf der Axt wippt nach
  W(f+165,{t:1+3*b,l:-10-5*b,n:-.08-.05*b,x:-5-4*b,m:[-17-2*b,3],w:.1+.5*b,s:-6,k:[.02,0,.4],r:[-5-8*b,0,0],f:[-5*b,0,0]});
  R.push([hit+f+190+330*r.zurueck,we?Object.assign({},D,{w:D.w+TAU}):D])}
 else if(aus==='hakt'){const p=dazu(H,{w:we-.12-H.w,t:Math.min(0,6-H.t),l:Math.min(0,9-H.l),n:Math.min(0,.05-H.n)}),W=(d,q)=>R.push([hit+d,dazu(p,q)]),v=zw(.75,1.1,r.s);
  W(70,{t:1,l:-1,m:[-3,-4]});W(150,{t:4,l:-7*v,n:-.06*v,x:-4*v,m:[-10*v,3],f:[-1,0,-.2],s:-4});W(235,{t:6,l:-12*v,n:-.1*v,x:-6*v,m:[-17*v,7],f:[-2,0,-.2],k:[.03,0,.5],s:-8});
  W(320,{t:3,l:-14*v,n:-.11*v,x:-7*v,m:[-22*v,-2],w:-.7,s:-7,k:[.04,-.6,0]});W(420,{t:3,l:-9*v,n:-.05*v,x:-4*v,m:[-18*v,3],w:-.4,s:-4});R.push([hit+470+230*r.zurueck,we?Object.assign({},D,{w:D.w+TAU}):D])}
 else if(aus==='prallt'){const p=dazu(H,{t:Math.min(0,8-H.t),l:Math.min(0,10-H.l),n:Math.min(0,.06-H.n)}),W=(d,q)=>R.push([hit+d,dazu(p,q)]);W(55,{l:-2,m:[-3,-1]});W(150,{t:1,l:-8-4*b,n:-.07-.04*b,x:-4-2*b,m:[-13-3*b,-5],w:-.55,s:-5,k:[.04,-.6,0],r:[-5*b,0,0],f:[-2*b,0,0]});W(270,{t:2,l:-7-3*b,n:-.05-.02*b,x:-3-2*b,m:[-13-2*b,1],w:-.2,s:-5,r:[-6*b,0,0],f:[-4*b,0,0]});R.push([hit+330+270*r.zurueck,we?Object.assign({},D,{w:D.w+TAU}):D])}
 else R.push([hit+letzt*r.zurueck,we?Object.assign({},D,{w:D.w+TAU}):D]);
 if(zwei)for(const q of R)q[1]=griff(Object.assign({},q[1]));return m[key]=R}

// ══════ Was hat der Kampf entschieden? Nur mitlesen ══════
const AUSGANG=new WeakMap(),jetzt=()=>M.s.battle?.time||0;
{const R=M.combatResponses,hoer=(n,was)=>{const f=R&&R[n];if(f)R[n]=function(a,b){const r=f.apply(this,arguments);try{if(a&&typeof a==='object'&&!(n==='impact'?arguments[3]:arguments[2]===true))AUSGANG.set(a,{t:jetzt(),was,wen:b})}catch(e){}return r}};hoer('impact','steckt');hoer('block','hakt');for(const n of['miss','evade','whiff'])hoer(n,'vorbei')}

// ══════ Welche Ausführung? Fest je Schlag, eigener Darstellungszufall. Hiebe hängen sich aneinander ══════
const LETZTE=new WeakMap(),links=z=>z.w.hand==='l',fuehrt=z=>!!SCHLAG[z.w.id],stufe=z=>z.koennen?z.koennen.stufe:6,liste=z=>SCHLAG[z.w.id][z.schlag.art];
function wahl(z){const s=z.schlag;let q=LETZTE.get(z.a);if(q&&q.nr===s.nr&&q.art===s.art&&q.id===z.w.id&&Math.abs(q.tT-s.tT)<.5)return q;const vor=q&&q.id===z.w.id&&s.t0-q.tT<1.3&&s.t0>=q.tT?q.S.ende:null,x=z.wurf(s.nr*7+3),L=liste(z);let i=Math.min(2,Math.floor(x*3));
 // Hängt der Kopf unten, kommt der nächste Schlag aus dem Kreis oder (Doppelaxt) mit dem Rückschwung
 if(s.art==='overhead'&&vor==='tief')i=2;if(s.art==='slash'&&z.w.id==='doubleaxe'&&vor)i=vor==='tief'?1:vor==='hoch'?0:i;
 const f=N.axt.nur;if(f!=null)i=f;q={nr:s.nr,art:s.art,id:z.w.id,tT:s.tT,i,S:L[i],aus:null,wen:null,los:null};LETZTE.set(z.a,q);return q}
// Beim ersten Bild nach dem Treffer festgehalten
function ausgang(z,q){const s=z.schlag;if(!s.traf)return'vorbei';if(!q.aus){const e=AUSGANG.get(z.a),da=e&&jetzt()-e.t<.12+s.nach*2?e:null;let w=N.axt.zwang||(da?da.was:'vorbei');q.wen=da&&da.wen||M.s.battle?.actors.find(x=>x.id===s.wen)||null;
  if(w==='hakt'&&(q.S.stumpf||q.S.kante===-1||stufe(z)<HAKEN.stufe||!q.wen||!M.usableShield?.(q.wen)||M.weapon(q.wen).twoHand))w='prallt';if(q.S.stumpf)w='vorbei';q.aus=w}return q.aus}
const bild=(z,q)=>forme(q.S,z.w.id,stufe(z),ausgang(z,q)),faellt=v=>!v||v.down||v.fallTimer>0||v.g&&v.g.dead;
// Ab wann er die Axt loslässt: planmäßig, oder sofort, wenn der Getroffene zu Boden geht (sie darf ihn nicht hinterherziehen)
function los(z,q){const plan=ausgang(z,q)==='steckt'?FEST(stufe(z)):0;if(q.los==null&&(z.schlag.nach>=plan||plan&&faellt(q.wen)))q.los=Math.min(plan,z.schlag.nach);return q.los??plan}

// Eingehakt: 0 bis 1, wie weit der Schildrand schon heruntergezogen ist. Der andere liest es über riss()
const RISS=new WeakMap(),zieht=n=>sanft((n-.09)/.13)*(1-sanft((n-HAKEN.bis+.03)/.12));
const riss=a=>{const r=RISS.get(a);return r&&jetzt()-r.t<.1&&jetzt()>=r.t?r:null};

zug('axt-wache',{rang:0,weich:.26,lauf:true,ellbogen:true,gilt:z=>(fuehrt(z)&&z.abstand<150||z.w.id==='throwaxe'&&!(z.a.wind>0||z.a.swing>0||z.a.state==='retreat'))&&z.a.target!=null&&!z.a.surrendered?{key:1,links:links(z)}:false,
 haltung:z=>{const l=z.koennen?z.koennen.eigen:6,id=z.w.id,r=regler(l),D=wache(id,l),v=z.wurf(1)*6,p=federn(z.t,v,{takt:zw(1.45,.85,r.s),stark:zw(1.1,.5,r.s),basis:D}),u=z.t*zw(2.7,1.7,r.s)+v;
  // Das Gewicht vorn wippt träge nach, dem Tölpel sinkt der Kopf immer wieder ab
  p.w=D.w+Math.sin(u)*zw(.16,.05,r.s)+(id==='throwaxe'?Math.sin(z.t*1.1+v)**8*-.35*r.s:0);p.m[1]+=Math.max(0,Math.sin(u))*zw(2,.4,r.s);boden(p,id,true);if(id==='doubleaxe'){griff(p);p.vorn=true}return p}});
zug('axt-schlag',{rang:20,weich:.14,lauf:true,ellbogen:true,bremst:true,zielt:.085,zweihand:z=>z.w.id==='doubleaxe',schneide:z=>z.schlag.art!=='thrust'&&.76,
 gilt:z=>{const s=z.schlag;if(!fuehrt(z)||!s||!liste(z))return false;const q=wahl(z),K=bild(z,q);return s.nach*1000>K[K.length-1][0]-q.S.hit?false:{key:s.nr,links:links(z)}},
 daneben:z=>ausgang(z,wahl(z))==='vorbei'&&!wahl(z).S.stumpf,
 steckt:z=>{const q=wahl(z);return q.S.stumpf?null:{bis:los(z,q),weg:.055}},
 // Erst berührt nur die Schneide die Stelle, dann sinkt sie ein: der Stiel rückt nach
 versatz:z=>{const q=wahl(z),S=q.S;if(S.stumpf)return null;const w=S.w0??(S.w0=S.K.find(k=>k[0]===S.hit)[1].w),y=S.kante||1,t=-4.5+(z.schlag.traf&&ausgang(z,q)==='steckt'?7*sanft(z.schlag.nach/.055):0);return[-Math.sin(w)*y*t,Math.cos(w)*y*t]},
 // Eingehakt: so weit (k) liegt der Stiel an der Stelle am auf dem Schildrand
 anker:z=>{const s=z.schlag;if(!s.traf)return null;const q=wahl(z);if(ausgang(z,q)!=='hakt'||s.nach<HAKEN.ab)return null;const n=s.nach,k=sanft((n-HAKEN.ab)/.05)*(1-sanft((n-HAKEN.bis)/.05)),v=q.wen;if(faellt(v)||!M.usableShield?.(v))return null;const B=N.kern.von(v),sh=M.usableShield(v);if(!B||!B.c||!B.nun.gut)return null;
  const g=zieht(n)*zw(.7,1.1,regler(stufe(z)).s);RISS.set(v,{t:jetzt(),x:8*g,y:7*g});if(k<=0)return{k:0};
  const gr=sh.modell&&M.modellSchild?.(sh)||M.shieldArt,g0=gr?.size?.(sh.def),h=g0?.hh??13,b=g0?.hw??h,p=B.zuBoden(B.nun.p[15]+b*.55,B.nun.p[16]-h*.78);return{x:B.c.X+p[0]*B.c.sx,y:B.c.Y+p[1]*B.c.sy,k,am:.72}},
 haltung:z=>{const s=z.schlag,q=wahl(z),S=q.S,ms=schlagzeit(s,S.hit),p=kurve(bild(z,q),ms);
  if(S.stumpf){const nah=kl((60-z.abstand)/26,0,1)*(ms<S.hit?sanft(ms/S.hit*1.5):1-sanft((ms-S.hit)/380));p.x-=8*nah;p.l-=7*nah;p.n-=.05*nah}
  // nah dran fängt er sich früher, sonst steckten die Köpfe ineinander
  if(ms>S.hit){const nah=kl((74-z.abstand)/28,0,1),u=sanft((ms-S.hit)/110),g=(v,max)=>v>max?v-(v-max)*nah*u:v;p.l=g(p.l,8);p.x=g(p.x,2);p.n=g(p.n,.04)}
  boden(p,z.w.id,ms>S.hit);
  if(z.w.id==='doubleaxe'){griff(p);p.vorn=true}return p},
 wende:(a,s)=>{const q=LETZTE.get(a),S=q&&s.art==='spin'&&q.S;if(!S||!S.dreh||s.nach>0)return 0;const u=kl((schlagzeit(s,S.hit)-S.dreh[0])/(S.dreh[1]-S.dreh[0]),0,1);return u*u*(3-2*u)*.45+u**1.5*.55}});
N.axt={SCHLAG,forme,wache,FEST,HAKEN,riss,ausgang:a=>LETZTE.get(a)?.aus||null,nur:null,zwang:null};
})();
