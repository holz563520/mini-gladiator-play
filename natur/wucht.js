// WAS DIE DATEI TUT: FS24 (NATUERLICH_FAHRPLAN.md): Keule, Streitkolben und Hammer. Hieb, Stoß, Überkopfschlag und Drehschlag, je drei Ausführungen, Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs24=0.
// Reine Wucht: Die Waffe hängt beim Ausholen bis hinter den Rücken, dann wirft sich der ganze Mann hinein. Nichts schneidet, nichts bleibt stecken.
// Danach gibt es drei Wege (ausgang), abgelesen an dem, was der Kampf schon entschieden hat:
//   trifft  der Aufprall staucht: die Waffe steht, der Schläger sackt in sie hinein, der Getroffene wird zusammengedrückt (stauch), dann prallt sie ab. Die Keule springt weit zurück, der Streitkolben kurz, der Hammer steigt auf und fällt mit seinem Gewicht wieder herunter
//   prallt  geblockt: härter, ohne Einsinken, der Stiel zittert in der Hand und reißt den Mann zurück
//   vorbei  daneben: die Waffe zieht ihn hinterher bis in den Sand
// Der Hammer liegt immer in beiden Händen, und vor jedem Schlag macht er einen Schritt: Fuß zurück, anheben, aufstampfen, dann erst kommt der Kopf. Seine flache Schlagfläche geht voraus (M.hammerKehrt, weapon-art.js), nur von unten herauf trifft der Dorn.
// Eigene Schlüsselbilder wie in schwert.js und axt.js, gelesen von kern.js. Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.wucht)return;const{mische,kurve,schlagzeit,federn,zug}=N.kern;
const TAU=Math.PI*2,kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};

// ══════ Die drei Waffen ══════ weit Ausholen · hoch Rückprall · hart Stauchen · lang Dauer des Rückpralls · ab Beginn des Kopfs am Stiel (Anteil) · dick Schlagfläche neben dem Stiel, dorn auf der anderen Seite · T, R Kopf über dem Sand
const ART={club:{weit:1.06,hoch:1.2,hart:.75,lang:.95,ab:.6,dick:7,dorn:7,T:27,R:5},mace:{weit:.97,hoch:.92,hart:1,lang:.85,ab:.7,dick:10,dorn:10,T:28,R:8},hammer:{weit:1,hoch:.85,hart:1.25,lang:1.2,ab:.77,dick:13,dorn:15,T:30,R:11}};

// ══════ Grundhaltungen ══════ w = Winkel des Stiels: 0 nach vorn, negativ nach oben, ±π nach hinten · s Schultern (zweihändig)
const G={t:3.5,l:3,n:0,x:0,r:[11,0,0],f:[-10,0,.05],m:[16,-45],o:[13,-51],k:[0,0,.3],w:-.95},P=o=>Object.assign({},G,o);
const G2={t:6,l:3,n:.01,x:-1,r:[13,0,0],f:[-13,0,.05],m:[16,-40],o:[10,-33],k:[0,.2,.6],w:-.8,s:3},Q=o=>Object.assign({},G2,o);
// Tölpel: die Waffe zieht ihm den Arm herunter. Legende: Keule locker auf der Schulter, Streitkolben hinter dem Schild, Hammer aufrecht vor dem Leib
const HALT={club:[P({t:1.5,l:6,n:.04,r:[6,0,0],f:[-6,0,0],m:[20,-36],o:[5,-42],k:[.06,1.4,.9],w:.1}),P({l:4,n:.01,m:[18,-43],w:-.75}),P({t:4.5,l:2,n:-.01,r:[13,0,0],f:[-12,0,.12],m:[13,-51],o:[17,-53],k:[-.02,-.3,.5],w:-1.75})],
 mace:[P({t:1.5,l:5.5,n:.04,r:[6,0,0],f:[-6,0,0],m:[19,-38],o:[5,-42],k:[.05,1.2,.8],w:.05}),P({}),P({t:5.5,l:3,n:.01,r:[12,0,0],f:[-12,0,.12],m:[14,-47],o:[18,-54],k:[-.02,-.3,.6],w:-1.25})],
 hammer:[Q({t:3,l:8,n:.06,r:[7,0,0],f:[-7,0,0],m:[16,-35],k:[.05,1.2,.9],w:.28,s:5}),G2,Q({t:7,l:2,n:0,r:[14,0,0],f:[-14,0,.12],m:[15,-43],k:[-.02,-.2,.7],w:-1.12,s:2})]},WACHE={};
const wache=(id,l)=>{const W=WACHE[id]||(WACHE[id]=[]),h=HALT[id];return W[l]||(W[l]=(s=>s<.5?mische(h[0],h[1],s*2):mische(h[1],h[2],s*2-1))((l-1)/9))};

// ══════ Schlüsselbilder: [ms, Haltung], Treffer bei hit ══════ Was nach dem Treffer steht, gilt fürs Danebenschlagen
const EIN={
 slash:[
  // Bis tief hinter den Rücken, dann mit dem ganzen Gewicht schräg herunter
  {name:'Schulterschwung',hit:400,ende:'tief',K:[[0,G],
   [120,P({t:5,l:-2,n:-.03,x:-2,m:[0,-55],w:-1.95,o:[19,-53],r:[11,0,0],k:[.03,-.6,0]})],
   [245,P({t:7,l:-10,n:-.11,x:-5,m:[-20,-59],w:-3.35,o:[22,-54],r:[12,-3,-.2],f:[-12,0,0],k:[.07,-1,0]})],
   [325,P({t:6,l:-1,n:-.02,x:2,m:[-9,-65],w:-3.3,o:[18,-53],r:[19,0,-.05],f:[-12,0,.35],k:[.03,-1,0]})],
   [368,P({t:5,l:8,n:.05,x:6,m:[16,-69],w:-2.15,o:[8,-50],r:[19,0,0],f:[-12,0,.55],k:[-.02,-.8,0]})],
   [400,P({t:8,l:13,n:.1,x:8,m:[34,-57],w:-.5,o:[0,-48],r:[19,0,0],f:[-12,0,.7],k:[-.05,0,0]})],
   [455,P({t:11,l:16,n:.14,x:9,m:[31,-36],w:.85,o:[-6,-47],r:[19,0,0],f:[-12,0,.75],k:[-.04,.4,.5]})],
   [590,P({t:12,l:15,n:.13,x:9,m:[17,-27],w:1.8,o:[-6,-46],r:[19,0,0],f:[-11,0,.6],k:[0,.6,.8]})],
   [830,P({t:7,l:8,n:.05,x:5,m:[14,-34],w:.7,o:[5,-49],r:[15,0,0],f:[-10,0,.25]})],[1080,G]]},
  // Flach auf Hüfthöhe herum, wie mit dem Dreschflegel
  {name:'Breitseite',hit:400,ende:'vorn',K:[[0,G],
   [125,P({t:8,l:0,n:-.01,x:-2,m:[2,-43],w:-2.1,o:[18,-55],r:[11,0,0],k:[.02,0,.2]})],
   [245,P({t:12,l:-7,n:-.07,x:-5,m:[-20,-46],w:-3.3,o:[22,-58],r:[13,0,-.1],f:[-12,0,.05],k:[.05,-.6,.5]})],
   [326,P({t:11,l:1,n:-.01,x:2,m:[-10,-48],w:-3.3,o:[17,-56],r:[20,0,0],f:[-13,0,.4],k:[.02,-.4,.3]})],
   [370,P({t:9,l:8,n:.04,x:6,m:[15,-55],w:-2.05,o:[7,-52],r:[20,0,0],f:[-13,0,.6]})],
   [400,P({t:9,l:12,n:.07,x:8,m:[34,-51],w:-.24,o:[-1,-50],r:[20,0,0],f:[-13,0,.7],k:[-.04,-.2,0]})],
   [455,P({t:10,l:14,n:.1,x:9,m:[33,-40],w:.6,o:[-7,-48],r:[20,0,0],f:[-13,0,.7],k:[-.03,.1,.2]})],
   [590,P({t:10,l:13,n:.1,x:8,m:[22,-32],w:1.35,o:[-6,-47],r:[19,0,0],f:[-12,0,.55]})],
   [810,P({t:7,l:7,n:.04,x:4,m:[16,-37],w:.35,o:[6,-50],r:[15,0,0],f:[-10,0,.2]})],[1040,G]]},
  // Von unten hinten herauf, aus den Knien
  {name:'Schwung von unten',hit:400,ende:'hoch',kante:-1,K:[[0,G],
   [125,P({t:8,l:4,n:.02,x:-1,m:[9,-33],w:1.2,o:[18,-55],r:[11,0,0],k:[.01,.4,.6]})],
   [245,P({t:14,l:-1,n:-.03,x:-4,m:[-15,-33],w:2.55,o:[21,-59],r:[14,0,-.05],f:[-12,0,.05],k:[.04,0,1.2]})],
   [328,P({t:13,l:4,n:.01,x:2,m:[-6,-32],w:2.8,o:[17,-57],r:[20,0,0],f:[-13,0,.4],k:[.02,.2,.8]})],
   [372,P({t:9,l:9,n:.05,x:6,m:[17,-34],w:1.9,o:[8,-52],r:[20,0,0],f:[-13,0,.6]})],
   [400,P({t:5,l:12,n:.06,x:8,m:[34,-49],w:.3,o:[0,-50],r:[20,0,0],f:[-13,0,.75],k:[-.03,-.5,0]})],
   [455,P({t:1,l:9,n:.02,x:8,m:[29,-68],w:-1,o:[-5,-49],r:[20,0,0],f:[-13,0,.75],k:[.04,-1,0]})],
   [590,P({t:1,l:2,n:-.03,x:5,m:[10,-74],w:-2.1,o:[3,-50],r:[18,0,0],f:[-12,0,.45],k:[.06,-1,0]})],
   [820,P({t:4,l:3,n:0,x:3,m:[14,-56],w:-1.6,o:[11,-51],r:[14,0,0],f:[-11,0,.2]})],[1050,G]]}],
 // Gerammt mit dem Kopf der Waffe voran
 thrust:[
  {name:'Rammstoß',hit:400,ende:'vorn',stumpf:1,K:[[0,G],
   [130,P({t:7,l:-1,n:-.01,x:-2,m:[2,-44],w:-.55,o:[19,-54],r:[10,0,0]})],
   [270,P({t:11,l:-8,n:-.07,x:-5,m:[-18,-44],w:-.2,o:[22,-57],r:[13,-2,-.15],f:[-12,0,0],k:[.04,0,.4]})],
   [350,P({t:9,l:4,n:.01,x:5,m:[-1,-46],w:-.1,o:[14,-55],r:[21,-1,-.05],f:[-13,0,.5]})],
   [400,P({t:8,l:14,n:.09,x:10,m:[40,-49],w:0,o:[-2,-49],r:[21,0,0],f:[-13,0,.75],k:[-.05,-.4,0]})],
   [445,P({t:10,l:15,n:.1,x:10,m:[36,-48],w:.07,o:[-3,-48],r:[21,0,0],f:[-13,0,.75],k:[-.02,.4,1]})],
   [545,P({t:8,l:2,n:.01,x:3,m:[9,-46],w:-.55,o:[11,-51],r:[18,0,0],f:[-12,0,.35],k:[.04,-.4,0]})],[830,G]]},
  {name:'Stoß ins Gesicht',hit:400,ende:'vorn',stumpf:1,K:[[0,G],
   [130,P({t:4,l:-1,n:-.02,x:-1,m:[4,-52],w:-.75,o:[18,-53],r:[10,0,0]})],
   [270,P({t:5,l:-9,n:-.08,x:-4,m:[-16,-57],w:-.35,o:[22,-54],r:[12,-3,-.2],f:[-12,0,0],k:[.06,-.6,0]})],
   [350,P({t:4,l:4,n:.01,x:4,m:[0,-57],w:-.18,o:[14,-52],r:[19,0,0],f:[-12,0,.45]})],
   [400,P({t:3,l:13,n:.09,x:9,m:[38,-61],w:-.06,o:[-1,-48],r:[19,0,0],f:[-12,0,.7],k:[-.05,-.4,0]})],
   [445,P({t:5,l:14,n:.1,x:9,m:[34,-59],w:0,o:[-2,-48],r:[19,0,0],f:[-12,0,.7],k:[-.02,.3,.8]})],
   [550,P({t:5,l:2,n:0,x:2,m:[10,-54],w:-.75,o:[10,-50],r:[16,0,0],f:[-11,0,.3],k:[.05,-.5,0]})],[830,G]]},
  {name:'Stoß in den Bauch',hit:400,ende:'vorn',stumpf:1,K:[[0,G],
   [130,P({t:9,l:4,n:.02,m:[5,-36],w:-.15,o:[18,-56],r:[12,0,0],k:[-.02,.5,1]})],
   [270,P({t:14,l:-1,n:-.01,x:-3,m:[-15,-35],w:-.2,o:[22,-60],r:[15,0,-.05],f:[-13,0,.15],k:[-.03,.5,2]})],
   [350,P({t:13,l:6,n:.02,x:4,m:[1,-37],w:-.28,o:[15,-58],r:[21,0,0],f:[-13,0,.55],k:[-.05,.5,1]})],
   [400,P({t:10,l:14,n:.08,x:10,m:[39,-46],w:-.3,o:[1,-51],r:[21,0,0],f:[-13,0,.8],k:[-.08,-.4,0]})],
   [445,P({t:11,l:14,n:.09,x:10,m:[35,-46],w:-.3,o:[0,-51],r:[21,0,0],f:[-13,0,.8],k:[-.05,.3,.8]})],
   [560,P({t:9,l:4,n:.01,x:3,m:[10,-39],w:-.55,o:[11,-52],r:[18,0,0],f:[-12,0,.35]})],[840,G]]}],
 overhead:[
  // So weit zurück, dass der Kopf der Waffe am Gesäß hängt
  {name:'Scheitelschlag',hit:600,ende:'tief',K:[[0,G],
   [170,P({t:4,l:-2,n:-.02,x:-2,m:[14,-66],w:-1.7,o:[18,-55],r:[11,0,0],k:[.03,-.5,0]})],
   [390,P({t:0,l:-11,n:-.12,x:-6,m:[-2,-76],w:-3.35,o:[21,-61],r:[13,-5,-.3],f:[-12,0,0],k:[.11,-1,-.5]})],
   [500,P({t:2,l:-1,n:-.03,x:2,m:[7,-77],w:-3.4,o:[18,-58],r:[21,-1,-.1],f:[-13,0,.4],k:[.06,-1,0]})],
   [562,P({t:5,l:8,n:.05,x:7,m:[22,-74],w:-2.3,o:[7,-52],r:[21,0,0],f:[-13,0,.65],k:[-.02,-.5,0]})],
   [600,P({t:12,l:15,n:.14,x:9,m:[34,-56],w:-.5,o:[-4,-48],r:[21,0,0],f:[-13,0,.8],k:[-.08,0,0]})],
   [655,P({t:15,l:18,n:.17,x:10,m:[29,-31],w:.95,o:[-10,-46],r:[21,0,0],f:[-13,0,.85],k:[-.08,.5,.6]})],
   [800,P({t:15,l:17,n:.16,x:10,m:[20,-25],w:1.35,o:[-10,-46],r:[21,0,0],f:[-12,0,.8],k:[-.02,.6,1]})],
   [1060,P({t:8,l:8,n:.05,x:5,m:[14,-34],w:.55,o:[4,-49],r:[16,0,0],f:[-11,0,.3]})],[1330,G]]},
  // Knie hoch, der Fuß stampft auf, der Schlag fällt mit ihm
  {name:'Stampfer',hit:600,ende:'tief',K:[[0,G],
   [165,P({t:8,l:1,n:0,x:-3,m:[17,-58],w:-1.35,o:[17,-54],r:[8,0,0],k:[0,.2,.6]})],
   [385,P({t:-1,l:-8,n:-.11,x:-4,m:[1,-77],w:-3,o:[21,-63],r:[13,-13,-.35],f:[-11,0,0],k:[.11,-1,-.6]})],
   [495,P({t:-2,l:-1,n:-.04,x:4,m:[8,-77],w:-3.25,o:[19,-60],r:[22,-10,-.25],f:[-12,0,.5],k:[.07,-1,0]})],
   [560,P({t:7,l:8,n:.05,x:9,m:[22,-73],w:-2.25,o:[7,-53],r:[24,0,0],f:[-12,0,.75],k:[-.02,-.5,0]})],
   [600,P({t:14,l:14,n:.13,x:11,m:[34,-55],w:-.45,o:[-2,-49],r:[24,0,0],f:[-13,0,.9],k:[-.08,0,.2]})],
   [660,P({t:15,l:17,n:.16,x:11,m:[29,-31],w:.95,o:[-7,-47],r:[24,0,0],f:[-13,0,.9],k:[-.06,.6,1]})],
   [810,P({t:14,l:15,n:.13,x:10,m:[20,-28],w:1.2,o:[-5,-47],r:[24,0,0],f:[-12,0,.7],k:[0,.6,.8]})],
   [1050,P({t:8,l:8,n:.05,x:6,m:[15,-36],w:.4,o:[6,-50],r:[18,0,0],f:[-11,0,.3]})],[1320,G]]},
  // Der Schwung von unten hinten herum, über den Kopf und herunter
  {name:'Kreisschwung',hit:600,ende:'tief',K:[[0,G],
   [150,P({t:7,l:5,n:.03,x:0,m:[16,-34],w:.95,o:[16,-54],r:[10,0,0],k:[0,.4,.6]})],
   [290,P({t:9,l:-4,n:-.04,x:-3,m:[-10,-33],w:2.25,o:[21,-57],r:[12,0,0],f:[-12,0,0],k:[.03,0,.2]})],
   [408,P({t:4,l:-10,n:-.1,x:-5,m:[-22,-54],w:2.95,o:[22,-59],r:[14,-4,-.25],f:[-12,0,0],k:[.08,-.6,0]})],
   [466,P({t:2,l:-6,n:-.06,x:-1,m:[-14,-70],w:3.2,o:[20,-58],r:[19,-3,-.15],f:[-13,0,.2],k:[.07,-1,0]})],
   [520,P({t:2,l:1,n:-.02,x:3,m:[9,-77],w:3.4,o:[17,-56],r:[21,0,-.05],f:[-13,0,.45],k:[.05,-1,0]})],
   [564,P({t:6,l:8,n:.05,x:7,m:[22,-73],w:4.1,o:[7,-52],r:[21,0,0],f:[-13,0,.65],k:[-.02,-.5,0]})],
   [600,P({t:12,l:15,n:.13,x:9,m:[34,-56],w:TAU-.48,o:[-4,-48],r:[21,0,0],f:[-13,0,.8],k:[-.08,0,0]})],
   [656,P({t:15,l:17,n:.15,x:10,m:[29,-31],w:TAU+.95,o:[-9,-46],r:[21,0,0],f:[-13,0,.8],k:[-.06,.5,.6]})],
   [805,P({t:13,l:15,n:.13,x:9,m:[17,-27],w:TAU+1.65,o:[-8,-46],r:[21,0,0],f:[-12,0,.7],k:[0,.6,.9]})],
   [1050,P({t:8,l:8,n:.05,x:5,m:[14,-35],w:TAU+.5,o:[5,-49],r:[16,0,0],f:[-11,0,.3]})],[1310,P({w:G.w+TAU})]]}],
 // Die Waffe zieht ihn einmal ganz herum
 spin:[
  {name:'Schleuderschwung',hit:400,ende:'vorn',dreh:[100,390],K:[[0,G],
   [100,P({t:7,l:-1,n:-.02,x:-1,m:[-2,-48],w:-2.2,o:[18,-51],r:[9,0,0],f:[-8,0,.05],k:[.03,0,0]})],
   [212,P({t:8,l:-3,n:-.04,x:0,m:[-19,-49],w:-3.1,o:[17,-52],r:[8,0,0],f:[-7,-2,.2],k:[.03,-.3,0]})],
   [318,P({t:7,l:1,n:0,x:4,m:[-13,-54],w:-3.3,o:[14,-51],r:[14,-3,-.1],f:[-9,0,.4]})],
   [368,P({t:7,l:8,n:.05,x:7,m:[14,-61],w:-2.15,o:[6,-50],r:[19,0,0],f:[-11,0,.55]})],
   [400,P({t:8,l:13,n:.08,x:8,m:[34,-55],w:-.4,o:[-3,-49],r:[19,0,0],f:[-12,0,.7],k:[-.03,0,0]})],
   [455,P({t:9,l:15,n:.11,x:9,m:[33,-42],w:.6,o:[-9,-47],r:[19,0,0],f:[-12,0,.7],k:[-.03,.2,.3]})],
   [590,P({t:10,l:13,n:.1,x:9,m:[22,-32],w:1.35,o:[-8,-47],r:[19,0,0],f:[-11,0,.55]})],
   [820,P({t:6,l:7,n:.04,x:5,m:[17,-38],w:.3,o:[5,-50],r:[15,0,0],f:[-10,0,.2]})],[1070,G]]},
  {name:'tiefer Schleuderschwung',hit:400,ende:'tief',dreh:[100,388],K:[[0,G],
   [100,P({t:11,l:1,n:-.01,x:-1,m:[0,-41],w:-2.3,o:[17,-54],r:[10,0,0],f:[-9,0,.1],k:[-.01,.5,1]})],
   [212,P({t:15,l:0,n:-.01,x:0,m:[-17,-42],w:-3.2,o:[17,-55],r:[10,0,0],f:[-9,-1,.2],k:[-.02,.5,1.6]})],
   [318,P({t:15,l:3,n:.01,x:4,m:[-12,-45],w:-3.35,o:[13,-55],r:[16,-1,-.1],f:[-11,0,.45],k:[-.03,.5,1.2]})],
   [369,P({t:13,l:8,n:.04,x:7,m:[14,-53],w:-2.15,o:[7,-52],r:[20,0,0],f:[-12,0,.6]})],
   [400,P({t:12,l:12,n:.07,x:8,m:[34,-50],w:-.24,o:[-1,-50],r:[20,0,0],f:[-12,0,.7],k:[-.05,0,.2]})],
   [455,P({t:13,l:14,n:.1,x:9,m:[32,-36],w:.75,o:[-7,-48],r:[20,0,0],f:[-12,0,.7],k:[-.02,.5,.6]})],
   [590,P({t:13,l:13,n:.1,x:9,m:[21,-28],w:1.4,o:[-6,-47],r:[19,0,0],f:[-11,0,.55],k:[0,.5,.8]})],
   [820,P({t:8,l:7,n:.04,x:5,m:[16,-36],w:.4,o:[6,-50],r:[15,0,0],f:[-10,0,.2]})],[1070,G]]},
  {name:'fallender Schleuderschwung',hit:400,ende:'tief',dreh:[92,372],K:[[0,G],
   [92,P({t:7,l:-2,n:-.03,x:-1,m:[-2,-53],w:-2.1,o:[18,-53],r:[9,0,0],f:[-8,0,.05],k:[.03,0,0]})],
   [203,P({t:2,l:-6,n:-.05,x:0,m:[-18,-62],w:-3,o:[18,-55],r:[8,0,0],f:[-7,-4,.3],k:[.06,-.6,0]})],
   [310,P({t:1,l:-1,n:-.02,x:4,m:[-9,-71],w:-3.25,o:[15,-54],r:[15,-6,-.25],f:[-9,0,.5],k:[.04,-1,0]})],
   [366,P({t:5,l:8,n:.05,x:7,m:[18,-73],w:-2.2,o:[7,-51],r:[20,0,0],f:[-12,0,.65],k:[-.01,-.5,0]})],
   [400,P({t:11,l:14,n:.12,x:9,m:[34,-56],w:-.48,o:[-3,-48],r:[20,0,0],f:[-12,0,.75],k:[-.05,0,0]})],
   [457,P({t:14,l:17,n:.15,x:10,m:[29,-33],w:.92,o:[-9,-46],r:[20,0,0],f:[-12,0,.75],k:[-.04,.5,.6]})],
   [600,P({t:14,l:15,n:.14,x:10,m:[20,-27],w:1.4,o:[-8,-46],r:[20,0,0],f:[-11,0,.6],k:[0,.6,.8]})],
   [840,P({t:8,l:8,n:.05,x:6,m:[15,-35],w:.55,o:[5,-49],r:[16,0,0],f:[-10,0,.25]})],[1100,G]]}]};
// Hammer: beide Hände am Stiel, die hintere 9 Punkte dahinter. Vor jedem Schlag der Schritt: vorderer Fuß heran, hoch, weit vor und aufgestampft, der hintere zieht nach
const ZWEI={
 slash:[
  {name:'Schulterwurf',hit:400,ende:'tief',K:[[0,G2],
   [120,Q({t:8,l:-1,n:-.03,x:-3,m:[8,-53],w:-1.6,s:0,r:[7,0,0],k:[.02,-.4,.2]})],
   [240,Q({t:6,l:-9,n:-.1,x:-6,m:[-8,-63],w:-2.95,s:-5,r:[10,-9,-.3],f:[-13,0,0],k:[.07,-1,0]})],
   [322,Q({t:4,l:-1,n:-.03,x:2,m:[-2,-66],w:-3.15,s:2,r:[22,-6,-.2],f:[-13,0,.45],k:[.04,-1,0]})],
   [366,Q({t:8,l:8,n:.05,x:8,m:[16,-66],w:-2.2,s:7,r:[25,0,0],f:[-13,0,.65]})],
   [400,Q({t:12,l:14,n:.12,x:11,m:[28,-54],w:-.45,s:10,r:[25,0,0],f:[-13,0,.8],k:[-.05,.1,.2]})],
   [460,Q({t:15,l:18,n:.17,x:12,m:[25,-32],w:.85,s:11,r:[25,0,0],f:[-12,0,.85],k:[-.05,.5,.7]})],
   [600,Q({t:15,l:18,n:.17,x:12,m:[15,-26],w:1.55,s:10,r:[25,0,0],f:[-8,0,.7],k:[0,.6,1]})],
   [850,Q({t:10,l:9,n:.06,x:7,m:[13,-34],w:.65,s:5,r:[19,0,0],f:[-9,0,.3]})],[1130,G2]]},
  // Auf Rippenhöhe herum, die Hüfte dreht mit
  {name:'Rippenbrecher',hit:400,ende:'vorn',K:[[0,G2],
   [120,Q({t:10,l:1,n:-.01,x:-3,m:[5,-44],w:-1.95,s:-1,r:[7,0,0],k:[.02,0,.5]})],
   [242,Q({t:10,l:-6,n:-.07,x:-6,m:[-11,-48],w:-3.1,s:-7,r:[10,-8,-.3],f:[-13,0,0],k:[.05,-.5,.4]})],
   [324,Q({t:9,l:1,n:-.01,x:2,m:[-4,-50],w:-3.2,s:1,r:[22,-5,-.2],f:[-13,0,.45]})],
   [368,Q({t:11,l:9,n:.05,x:8,m:[15,-55],w:-2.15,s:7,r:[25,0,0],f:[-13,0,.65]})],
   [400,Q({t:12,l:13,n:.09,x:11,m:[28,-50],w:-.24,s:10,r:[25,0,0],f:[-13,0,.8],k:[-.03,.1,.2]})],
   [460,Q({t:13,l:16,n:.12,x:12,m:[26,-37],w:.65,s:12,r:[25,0,0],f:[-12,0,.8],k:[-.03,.3,.4]})],
   [600,Q({t:13,l:15,n:.12,x:11,m:[16,-30],w:1.3,s:11,r:[25,0,0],f:[-8,0,.6]})],
   [840,Q({t:9,l:8,n:.05,x:6,m:[14,-37],w:.3,s:6,r:[19,0,0],f:[-9,0,.25]})],[1110,G2]]},
  // Der Kopf pendelt unten durch, von unten trifft der Dorn
  {name:'Pendelschwung',hit:400,ende:'hoch',kante:-1,K:[[0,G2],
   [120,Q({t:9,l:5,n:.03,x:-2,m:[11,-33],w:1.15,s:1,r:[8,0,0],k:[.01,.4,.8]})],
   [242,Q({t:13,l:-1,n:-.03,x:-6,m:[-8,-33],w:2.5,s:-6,r:[11,-6,-.25],f:[-13,0,.05],k:[.04,0,1.2]})],
   [326,Q({t:12,l:4,n:.01,x:2,m:[1,-32],w:2.7,s:1,r:[22,-4,-.15],f:[-13,0,.45]})],
   [370,Q({t:11,l:9,n:.05,x:8,m:[16,-35],w:1.9,s:6,r:[25,0,0],f:[-13,0,.65]})],
   [400,Q({t:8,l:12,n:.07,x:10,m:[28,-48],w:.3,s:10,r:[25,0,0],f:[-13,0,.8],k:[-.02,-.4,0]})],
   [460,Q({t:3,l:9,n:.03,x:10,m:[23,-66],w:-1,s:7,r:[25,0,0],f:[-12,0,.8],k:[.04,-.9,0]})],
   [600,Q({t:3,l:3,n:-.02,x:7,m:[9,-70],w:-1.95,s:3,r:[24,0,0],f:[-9,0,.5],k:[.06,-.9,0]})],
   [850,Q({t:6,l:4,n:0,x:4,m:[14,-52],w:-1.4,s:3,r:[18,0,0],f:[-10,0,.2]})],[1110,G2]]}],
 thrust:[
  {name:'Rammstoß',hit:400,ende:'vorn',stumpf:1,K:[[0,G2],
   [125,Q({t:9,l:0,n:-.01,x:-3,m:[8,-45],w:-.55,s:0,r:[7,0,0]})],
   [262,Q({t:9,l:-7,n:-.07,x:-6,m:[-4,-46],w:-.2,s:-4,r:[11,-8,-.3],f:[-13,0,0],k:[.04,0,.2]})],
   [342,Q({t:8,l:4,n:.01,x:4,m:[7,-47],w:-.1,s:3,r:[23,-5,-.15],f:[-13,0,.5]})],
   [400,Q({t:11,l:14,n:.1,x:12,m:[33,-49],w:0,s:10,r:[26,0,0],f:[-13,0,.85],k:[-.05,-.3,.1]})],
   [448,Q({t:13,l:15,n:.11,x:12,m:[30,-48],w:.07,s:9,r:[26,0,0],f:[-13,0,.85],k:[-.01,.5,1.2]})],
   [560,Q({t:10,l:3,n:.01,x:5,m:[10,-46],w:-.5,s:2,r:[23,0,0],f:[-10,0,.4],k:[.04,-.4,0]})],[880,G2]]},
  {name:'Stoß ins Gesicht',hit:400,ende:'vorn',stumpf:1,K:[[0,G2],
   [125,Q({t:7,l:0,n:-.01,x:-2,m:[9,-50],w:-.7,s:0,r:[7,0,0]})],
   [262,Q({t:5,l:-8,n:-.08,x:-5,m:[-3,-56],w:-.4,s:-4,r:[11,-9,-.3],f:[-13,0,0],k:[.06,-.6,0]})],
   [342,Q({t:4,l:4,n:.01,x:4,m:[8,-56],w:-.25,s:3,r:[22,-6,-.2],f:[-13,0,.5]})],
   [400,Q({t:7,l:13,n:.1,x:11,m:[32,-60],w:-.15,s:10,r:[25,0,0],f:[-13,0,.8],k:[-.05,-.3,0]})],
   [448,Q({t:9,l:14,n:.11,x:11,m:[29,-58],w:-.08,s:9,r:[25,0,0],f:[-13,0,.8],k:[-.01,.4,1]})],
   [560,Q({t:7,l:3,n:0,x:4,m:[11,-52],w:-.7,s:2,r:[22,0,0],f:[-10,0,.35],k:[.05,-.5,0]})],[880,G2]]},
  {name:'Stoß in den Bauch',hit:400,ende:'vorn',stumpf:1,K:[[0,G2],
   [125,Q({t:11,l:4,n:.02,x:-2,m:[9,-37],w:-.2,s:0,r:[8,0,0],k:[-.02,.5,1]})],
   [262,Q({t:13,l:-1,n:-.02,x:-5,m:[-3,-37],w:-.28,s:-4,r:[12,-6,-.25],f:[-13,0,.15],k:[-.03,.5,1.8]})],
   [342,Q({t:12,l:6,n:.02,x:4,m:[8,-39],w:-.32,s:3,r:[23,-3,-.1],f:[-13,0,.55],k:[-.05,.4,1]})],
   [400,Q({t:12,l:14,n:.09,x:12,m:[32,-46],w:-.3,s:10,r:[26,0,0],f:[-13,0,.85],k:[-.07,-.3,.1]})],
   [448,Q({t:13,l:14,n:.1,x:12,m:[29,-46],w:-.3,s:9,r:[26,0,0],f:[-13,0,.85],k:[-.04,.4,1]})],
   [570,Q({t:11,l:4,n:.02,x:5,m:[11,-41],w:-.5,s:2,r:[23,0,0],f:[-10,0,.4]})],[890,G2]]}],
 overhead:[
  {name:'Pfahlramme',hit:600,ende:'tief',K:[[0,G2],
   [170,Q({t:8,l:0,n:-.02,x:-3,m:[14,-58],w:-1.4,s:2,r:[7,0,0],k:[.03,-.3,.3]})],
   [390,Q({t:-1,l:-9,n:-.12,x:-7,m:[2,-73],w:-3,s:2,r:[11,-12,-.35],f:[-13,0,0],k:[.11,-1,-.5]})],
   [495,Q({t:-1,l:0,n:-.04,x:3,m:[7,-75],w:-3.2,s:4,r:[24,-8,-.25],f:[-13,0,.5],k:[.06,-1,0]})],
   [560,Q({t:9,l:9,n:.06,x:10,m:[19,-70],w:-2.2,s:7,r:[26,0,0],f:[-13,0,.75],k:[-.02,-.4,.2]})],
   [600,Q({t:15,l:16,n:.15,x:12,m:[28,-53],w:-.48,s:9,r:[26,0,0],f:[-13,0,.9],k:[-.08,.1,.4]})],
   [664,Q({t:15,l:20,n:.2,x:13,m:[25,-28],w:.9,s:10,r:[26,0,0],f:[-12,0,.95],k:[-.08,.6,1]})],
   [840,Q({t:15,l:19,n:.19,x:13,m:[17,-24],w:1.2,s:9,r:[26,0,0],f:[-7,0,.85],k:[-.01,.6,1.4]})],
   [1130,Q({t:11,l:10,n:.07,x:7,m:[13,-33],w:.55,s:5,r:[20,0,0],f:[-8,0,.35]})],[1430,G2]]},
  // Der Fuß stampft zuerst, der Hammer fällt einen Augenblick später
  {name:'Donnerschritt',hit:600,ende:'tief',K:[[0,G2],
   [165,Q({t:11,l:3,n:.01,x:-4,m:[14,-52],w:-1.2,s:2,r:[6,0,0],k:[0,.3,.8]})],
   [380,Q({t:-2,l:-6,n:-.11,x:-5,m:[3,-74],w:-2.8,s:3,r:[13,-17,-.4],f:[-13,0,.05],k:[.11,-1,-.6]})],
   [478,Q({t:-2,l:0,n:-.05,x:5,m:[6,-75],w:-3.15,s:4,r:[26,-11,-.3],f:[-13,0,.6],k:[.08,-1,0]})],
   [545,Q({t:9,l:6,n:.03,x:11,m:[15,-72],w:-2.6,s:6,r:[28,0,0],f:[-12,0,.8],k:[.01,-.4,.4]})],
   [600,Q({t:15,l:15,n:.14,x:13,m:[28,-53],w:-.45,s:9,r:[28,0,0],f:[-12,0,.95],k:[-.08,.1,.4]})],
   [664,Q({t:15,l:19,n:.18,x:14,m:[25,-29],w:.9,s:10,r:[28,0,0],f:[-11,0,.95],k:[-.06,.6,1.2]})],
   [840,Q({t:15,l:17,n:.16,x:13,m:[17,-26],w:1.15,s:9,r:[28,0,0],f:[-6,0,.75],k:[0,.6,1.2]})],
   [1120,Q({t:10,l:9,n:.06,x:8,m:[13,-35],w:.45,s:5,r:[21,0,0],f:[-7,0,.3]})],[1420,G2]]},
  {name:'Mühlrad',hit:600,ende:'tief',K:[[0,G2],
   [150,Q({t:10,l:6,n:.04,x:-1,m:[14,-34],w:.85,s:4,r:[8,0,0],k:[0,.4,.8]})],
   [290,Q({t:11,l:-1,n:-.03,x:-4,m:[-2,-32],w:2.1,s:-4,r:[10,0,0],f:[-13,0,0],k:[.03,0,.5]})],
   [408,Q({t:5,l:-8,n:-.09,x:-6,m:[-11,-52],w:2.85,s:-6,r:[13,-9,-.3],f:[-13,0,0],k:[.08,-.6,0]})],
   [468,Q({t:2,l:-5,n:-.06,x:-1,m:[-6,-66],w:3.12,s:-1,r:[20,-8,-.25],f:[-13,0,.3],k:[.07,-1,0]})],
   [522,Q({t:4,l:2,n:-.02,x:4,m:[6,-74],w:3.4,s:4,r:[25,-3,-.1],f:[-13,0,.5],k:[.05,-1,0]})],
   [563,Q({t:9,l:9,n:.06,x:9,m:[18,-70],w:4.08,s:7,r:[26,0,0],f:[-13,0,.7],k:[-.02,-.4,.2]})],
   [600,Q({t:14,l:16,n:.15,x:12,m:[28,-53],w:TAU-.47,s:9,r:[26,0,0],f:[-13,0,.9],k:[-.08,.1,.4]})],
   [664,Q({t:15,l:19,n:.19,x:13,m:[25,-28],w:TAU+.9,s:10,r:[26,0,0],f:[-12,0,.9],k:[-.06,.6,1]})],
   [840,Q({t:15,l:17,n:.16,x:12,m:[15,-25],w:TAU+1.4,s:9,r:[26,0,0],f:[-7,0,.75],k:[0,.6,1.2]})],
   [1130,Q({t:10,l:9,n:.06,x:7,m:[13,-34],w:TAU+.5,s:5,r:[20,0,0],f:[-8,0,.3]})],[1430,Q({w:G2.w+TAU})]]}],
 spin:[
  {name:'Hammerwurfdrehung',hit:400,ende:'vorn',dreh:[100,388],K:[[0,G2],
   [100,Q({t:9,l:0,n:-.02,x:-1,m:[5,-47],w:-1.95,s:-1,r:[9,0,0],f:[-9,0,.05],k:[.02,0,.2]})],
   [212,Q({t:10,l:-3,n:-.05,x:0,m:[-9,-49],w:-2.95,s:-6,r:[9,0,0],f:[-8,-3,.25],k:[.03,-.3,.2]})],
   [316,Q({t:8,l:1,n:-.01,x:4,m:[-5,-53],w:-3.15,s:-1,r:[17,-6,-.2],f:[-10,0,.45]})],
   [366,Q({t:9,l:8,n:.05,x:9,m:[14,-60],w:-2.15,s:6,r:[23,0,0],f:[-12,0,.6]})],
   [400,Q({t:11,l:13,n:.09,x:11,m:[28,-53],w:-.38,s:10,r:[24,0,0],f:[-13,0,.75],k:[-.03,.1,.2]})],
   [460,Q({t:12,l:16,n:.12,x:12,m:[26,-39],w:.6,s:12,r:[24,0,0],f:[-12,0,.8],k:[-.03,.3,.5]})],
   [600,Q({t:12,l:15,n:.12,x:12,m:[16,-31],w:1.25,s:11,r:[24,0,0],f:[-9,0,.6]})],
   [850,Q({t:9,l:8,n:.05,x:7,m:[14,-38],w:.2,s:6,r:[19,0,0],f:[-10,0,.25]})],[1130,G2]]},
  {name:'tiefe Drehung',hit:400,ende:'tief',dreh:[100,386],K:[[0,G2],
   [100,Q({t:12,l:2,n:-.01,x:-1,m:[5,-42],w:-2.05,s:-1,r:[11,0,0],f:[-10,0,.1],k:[-.01,.5,1]})],
   [212,Q({t:15,l:1,n:-.02,x:0,m:[-9,-43],w:-3.05,s:-6,r:[11,0,0],f:[-10,-2,.2],k:[-.02,.5,1.6]})],
   [316,Q({t:14,l:4,n:.01,x:4,m:[-5,-46],w:-3.25,s:-1,r:[18,-4,-.15],f:[-12,0,.45],k:[-.03,.5,1.2]})],
   [367,Q({t:13,l:9,n:.05,x:9,m:[14,-53],w:-2.15,s:6,r:[24,0,0],f:[-13,0,.65]})],
   [400,Q({t:13,l:13,n:.08,x:11,m:[28,-49],w:-.22,s:10,r:[24,0,0],f:[-13,0,.75],k:[-.05,.1,.3]})],
   [460,Q({t:15,l:16,n:.12,x:12,m:[25,-35],w:.75,s:12,r:[24,0,0],f:[-12,0,.8],k:[-.02,.5,.7]})],
   [600,Q({t:15,l:15,n:.12,x:12,m:[15,-28],w:1.3,s:11,r:[24,0,0],f:[-9,0,.6],k:[0,.5,.9]})],
   [850,Q({t:10,l:8,n:.05,x:7,m:[13,-36],w:.35,s:6,r:[19,0,0],f:[-10,0,.25]})],[1130,G2]]},
  {name:'fallende Drehung',hit:400,ende:'tief',dreh:[92,370],K:[[0,G2],
   [92,Q({t:9,l:-1,n:-.03,x:-1,m:[5,-51],w:-1.9,s:-1,r:[9,0,0],f:[-9,0,.05],k:[.03,0,0]})],
   [203,Q({t:4,l:-6,n:-.06,x:0,m:[-7,-61],w:-2.85,s:-5,r:[9,0,0],f:[-8,-4,.3],k:[.06,-.6,0]})],
   [310,Q({t:2,l:0,n:-.02,x:4,m:[0,-69],w:-3.05,s:1,r:[18,-9,-.3],f:[-10,0,.5],k:[.04,-1,0]})],
   [364,Q({t:8,l:9,n:.05,x:9,m:[16,-69],w:-2.15,s:7,r:[25,0,0],f:[-13,0,.7],k:[-.01,-.4,.1]})],
   [400,Q({t:13,l:15,n:.13,x:12,m:[28,-53],w:-.45,s:10,r:[25,0,0],f:[-13,0,.85],k:[-.05,.1,.3]})],
   [462,Q({t:15,l:19,n:.18,x:13,m:[25,-30],w:.88,s:11,r:[25,0,0],f:[-12,0,.85],k:[-.04,.6,.8]})],
   [610,Q({t:15,l:17,n:.17,x:13,m:[15,-26],w:1.35,s:10,r:[25,0,0],f:[-9,0,.65],k:[0,.6,1]})],
   [860,Q({t:10,l:9,n:.06,x:8,m:[13,-35],w:.5,s:6,r:[20,0,0],f:[-10,0,.3]})],[1150,G2]]}]};
const SCHLAG={club:EIN,mace:EIN,hammer:ZWEI};

// ══════ Dieselben Schlüsselbilder für jede Waffe, Stufe und jeden Ausgang ══════ (Regler aus koennen.js, Tabelle im Fahrplan)
const OHNE={stufe:6,s:5/9,b:4/9,ausholen:.94,verrat:1,kraft:.84,fuss:.66,nach:1.02,zurueck:.96,offen:.38,trippeln:0,breite:8.8},regler=l=>N.koennen?N.koennen.regler(l):OHNE;
const deckel=(x,ab,max)=>x<=ab?x:ab+(max-ab)*(1-Math.exp(-(x-ab)/(max-ab))),MERK=new WeakMap();
const DRUCK=.05;      // Sekunden, die die Waffe beim Stauchen an der Stelle steht
function setze(p,D,B,g){const o={},plus=(k,w)=>Array.isArray(D[k])?D[k].map((v,i)=>v+(p[k][i]-B[k][i])*w):D[k]+(p[k]-B[k])*w;for(const k of['t','l','n','x','k'])o[k]=plus(k,g.koerper);for(const k of['r','f'])o[k]=plus(k,1);
 o.m=[zw(D.m[0],p.m[0],g.hand),zw(D.m[1],p.m[1],g.hand)];o.w=zw(D.w+(g.rund?TAU*Math.round((p.w-D.w)/TAU):0),p.w,g.stiel??g.hand);if(p.o&&D.o)o.o=[zw(D.o[0],p.o[0],.85),zw(D.o[1],p.o[1],.85)];if(p.s!==undefined)o.s=zw(D.s,p.s,g.hand);return o}
const dazu=(p,d)=>{const o=Object.assign({},p);for(const k of['t','l','n','x','w','s'])if(d[k]&&o[k]!==undefined)o[k]+=d[k];for(const k of['m','o','r','f','k'])if(o[k])o[k]=o[k].map((v,i)=>v+(d[k]?d[k][i]||0:0));return o};
// Der Kopf der Waffe bleibt über dem Sand: erst kommt die Hand höher, dann legt sich der Stiel flacher. Haut er daneben, schlägt er so im Sand auf
function boden(p,id,flach){const A=ART[id],c=Math.cos(p.n||0),s=Math.sin(p.n||0),y=w=>s*(p.m[0]+Math.cos(w)*A.T)+c*(p.m[1]+Math.sin(w)*A.T)+p.t+3+A.R*Math.abs(Math.cos(w));let u=y(p.w);if(u<=1)return p;p.m=[p.m[0],p.m[1]-Math.min(9,(u-1)*.6)];u=y(p.w);
 if(u>1&&flach)for(let i=0;i<60&&y(p.w)>1;i++)p.w-=.03;return p}
const griff=o=>{o.o=[o.m[0]-9*Math.cos(o.w),o.m[1]-9*Math.sin(o.w)];return o};
function forme(S,id,stufe,aus='vorbei'){let m=MERK.get(S);if(!m)MERK.set(S,m={});const key=id+stufe+aus;if(m[key])return m[key];
 const A=ART[id],zwei=id==='hammer',B=zwei?G2:G,r=regler(stufe),D=wache(id,stufe),{K,hit}=S,letzt=K[K.length-1][0]-hit,R=[[0,D]],off=r.offen,b=r.b,we=K[K.length-1][1].w>3?TAU:0,E=we?Object.assign({},D,{w:D.w+TAU}):D;
 const Z=ms=>{const u=ms/hit;return Math.min(hit*Math.pow(u,1/zw(1,r.verrat,.7)),hit-(hit-ms)*.55)};let H=null;
 for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],d=ms-hit;let o,T;
  if(d<0){// Ausholen: auch die Legende holt weit aus, ohne Weg keine Wucht. Den Tölpel reißt das Gewicht noch weiter nach hinten, er taumelt. Kurz vor dem Treffer sind alle auf derselben Bahn
   const u=ms/hit,e=1-u**5,h=kl(r.ausholen,.92,1.06)*A.weit;T=S.dreh?ms:Z(ms);o=setze(p,D,B,{koerper:1+(zw(1,r.ausholen,.7)*A.weit-1)*e,hand:1+(Math.min(h,1.07)-1)*e,stiel:1+(h-1)*e});if(o.o)o.o=[o.o[0]-10*off*u,o.o[1]+8*off*u];
   const zug=Math.sin(Math.PI*kl(u*1.15,0,1))*off;o.l-=3.5*zug;o.n-=.045*zug;o.x-=2*zug;if(zwei)o.t+=2*zug}
  else if(!d){T=hit;o=setze(p,D,B,{koerper:zw(1,r.kraft,.8),hand:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));o.t=deckel(o.t,7,11);if(zwei)o.f[0]+=4;if(o.o)o.o=[o.o[0]-9*off,o.o[1]+8*off];H=o}
  else{if(aus!=='vorbei'&&!S.stumpf)break;const v=sanft(d/200),q=Math.sin(Math.PI*kl(d/letzt,0,1)**.7),g=S.stumpf?.5:1;T=hit+d*zw(1,r.zurueck,v);o=setze(p,D,B,{koerper:zw(r.kraft,r.nach,v),hand:1-.3*r.s*v,stiel:1-.4*r.s*v,rund:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));
   // Das Gewicht zieht ihn hinterher: er macht einen Schritt nach und steht offen da
   o.x+=(zwei?5:7)*off*q*g;if(!S.stumpf)o.f=[o.f[0]+(4+8*off)*q,o.f[1],o.f[2]];o.l=deckel(o.l+6*off*q*g,13,17.5);o.n=deckel(o.n+.05*off*q*g,.12,.18);o.t=deckel(o.t+3*off*q*g,11,15);o.r=[o.r[0]+(zwei?4:9)*off*q*g,o.r[1],o.r[2]];if(!S.stumpf&&p.w-we>0){o.m=[o.m[0]-3*off*q,o.m[1]+4*off*q];o.w+=.25*off*q}if(o.o)o.o=[o.o[0]-10*off*q,o.o[1]+5*off*q]}
  if(d>0)o.m[0]=Math.max(o.m[0],o.l+(zwei?6:11));      // die Hand bleibt vor der Schulter, sonst steckt der Arm im Körper
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 if(S.stumpf||aus==='vorbei')R.push([hit+letzt*r.zurueck,E]);
 else{const y=S.kante===-1?-1:1,h=A.hoch*zw(1.12,.92,r.s),L=A.lang,W=(p,d,q)=>{const o=dazu(p,q);o.t=Math.min(o.t,13);o.f[2]*=1-.75*sanft(d/160);/* die Ferse kommt wieder herunter */R.push([hit+d,o])};
  if(aus==='trifft'){const g=A.hart;
   W(H,24,{t:2.6*g,l:2,n:.022,x:1,k:[-.05,.5,1.3*g],m:[-1,1.5*y]});                       // staucht: Knie und Rumpf sacken in den Schlag hinein, der Kopf nickt
   W(H,DRUCK*1000+8,{t:3.8*g,l:1.5,n:.015,x:1,k:[.03,-.3,1.8*g],m:[-3,.5*y],s:-1});
   const p=dazu(H,{t:Math.min(0,9-H.t),l:Math.min(0,11-H.l),n:Math.min(0,.08-H.n)});
   W(p,58+62*L,{t:1.5,l:-6-3*b,n:-.06-.04*b,x:-3-2*b,m:[-9,-9*y],w:-.95*h*y,s:-5,k:[.06,-1,-.3]});                                // prallt ab, der Arm fliegt mit
   W(p,58+150*L,{t:0,l:-10-5*b,n:-.1-.05*b,x:-5-4*b,m:[-15-3*b,(y>0?-12:9)],w:-1.6*h*y,s:-8,k:[.05,-1,0],r:[-2-6*b,0,0],f:[-3*b,0,0]});
   if(zwei)W(p,58+285*L,{t:3+2*b,l:-5+3*b,n:-.04+.03*b,x:-4-2*b,m:[-15,y>0?4+7*b:8],w:y>0?-.55+.75*b:-1.1*h*y,s:-5,k:[0,.3,.8],r:[-4-6*b,0,0],f:[1,0,0]}); // was hochspringt, fällt wieder: beim Tölpel bis fast in den Sand
   else W(p,58+255*L,{t:2,l:-8-4*b,n:-.06-.03*b,x:-5-4*b,m:[-16-2*b,y>0?-4+4*b:7],w:-1.05*h*y,s:-6,k:[.02,0,.4],r:[-4-7*b,0,0],f:[-4*b,0,0]});
   R.push([hit+58+(zwei?300:265)*L+(170+200*b)*r.zurueck*L,E])}
  else{// geblockt: nichts gibt nach, alles kommt zurück
   const g=A.hart,p=dazu(H,{t:Math.min(0,8-H.t),l:Math.min(0,10-H.l),n:Math.min(0,.06-H.n)});W(p,20,{l:-1,m:[-1,-1*y],k:[.03,-.4,0]});
   W(p,62+45*L,{t:1,l:-9*g-3*b,n:-.08*g-.05*b,x:-5-2*b,m:[-13,-9*y],w:-1.15*h*y,s:-6,k:[.09,-1.2,-.3],r:[-3-4*b,-1.5*b,0]});
   W(p,62+135*L,{t:0,l:-13-4*b,n:-.12-.05*b,x:-7-5*b,m:[-18-2*b,y>0?-12:8],w:-1.85*h*y,s:-8,k:[.07,-1,0],r:[-6-6*b,0,0],f:[-3-5*b,0,0]});
   W(p,62+260*L,{t:zwei?4:2,l:-8-3*b,n:-.05-.03*b,x:-6-4*b,m:[-17,y>0?-2+(zwei?5:0):8],w:-.95*h*y,s:-6,k:[.02,0,.5],r:[-6-7*b,0,0],f:[-4-5*b,0,0]});R.push([hit+62+275*L+(180+210*b)*r.zurueck*L,E])}}
 if(zwei)for(const q of R)q[1]=griff(Object.assign({},q[1]));return m[key]=R}

// ══════ Was hat der Kampf entschieden? Nur mitlesen ══════
const AUSGANG=new WeakMap(),jetzt=()=>M.s.battle?.time||0;
{const R=M.combatResponses,hoer=(n,was)=>{const f=R&&R[n];if(f)R[n]=function(a,b){const r=f.apply(this,arguments);try{if(a&&typeof a==='object'&&!(n==='impact'?arguments[3]:arguments[2]===true))AUSGANG.set(a,{t:jetzt(),was,wen:b})}catch(e){}return r}};hoer('impact','trifft');hoer('block','prallt');for(const n of['miss','evade','whiff'])hoer(n,'vorbei')}

// ══════ Welche Ausführung? Fest je Schlag, eigener Darstellungszufall. Schläge hängen sich aneinander ══════
const LETZTE=new WeakMap(),links=z=>z.w.hand==='l',fuehrt=z=>!!SCHLAG[z.w.id],stufe=z=>z.koennen?z.koennen.stufe:6,liste=z=>SCHLAG[z.w.id][z.schlag.art];
function wahl(z){const s=z.schlag;let q=LETZTE.get(z.a);if(q&&q.nr===s.nr&&q.art===s.art&&q.id===z.w.id&&Math.abs(q.tT-s.tT)<.5)return q;const da=q&&q.id===z.w.id&&s.t0-q.tT<1.3&&s.t0>=q.tT?q:null,x=z.wurf(s.nr*7+3),L=liste(z);let i=Math.min(2,Math.floor(x*3));
 // Nie zweimal dasselbe. Hängt die Waffe nach einem Fehlschlag unten, kommt der nächste Schlag von unten oder aus dem Kreis
 if(q&&q.art===s.art&&q.i===i)i=(i+1+Math.floor(x*97)%2)%3;if(da&&da.aus==='vorbei'&&da.S.ende==='tief'&&(s.art==='slash'||s.art==='overhead'))i=2;
 const f=N.wucht.nur;if(f!=null)i=f;q={nr:s.nr,art:s.art,id:z.w.id,tT:s.tT,i,S:L[i],aus:null,wen:null};LETZTE.set(z.a,q);return q}
const faellt=v=>!v||v.down||v.fallTimer>0||v.g&&v.g.dead;
// Beim ersten Bild nach dem Treffer festgehalten
function ausgang(z,q){const s=z.schlag;if(!s.traf)return'vorbei';if(!q.aus){const e=AUSGANG.get(z.a),da=e&&jetzt()-e.t<.12+s.nach*2?e:null;q.wen=da&&da.wen||M.s.battle?.actors.find(x=>x.id===s.wen)||null;q.aus=N.wucht.zwang||(da?da.was:'vorbei');
  if(q.aus!=='vorbei'&&q.wen&&!faellt(q.wen)&&!(q.aus==='prallt'&&N.schild&&M.usableShield?.(q.wen))/* den Schild drückt FS27 zurück */)STAUCH.set(q.wen,{t:jetzt()-s.nach,g:ART[z.w.id].hart*zw(.75,1.1,regler(stufe(z)).s)*(q.aus==='prallt'?.55:1)*(q.S.stumpf?.7:1),oben:q.art==='overhead'&&q.aus==='trifft'})}return q.aus}
const bild=(z,q)=>forme(q.S,z.w.id,stufe(z),ausgang(z,q));

// ══════ Der Getroffene wird gestaucht ══════ Färbung wie in haltung.js: kern.js legt sie über das, was er gerade tut. Von oben: Knie und Kopf sinken ein. Von der Seite: er knickt um den Schlag. Den Rest malt FS31
const STAUCH=new WeakMap(),DAUER=.34,leer=()=>({t:[0,0,0],l:[0,0,0],n:[0,0,0],x:[0,0,0],k:[0,0,0],r:[0,0,0],f:[0,0,0],sch:0,um:0,arme:null});
function stauch(a,A){const q=STAUCH.get(a);if(!q)return A;const d=jetzt()-q.t;if(!(d>=0&&d<DAUER)||faellt(a))return A;const u=sanft(d/.045)*(1-sanft((d-.075)/(DAUER-.075)))*q.g,o=A||leer();
 o.t[2]+=(q.oben?5:2.6)*u;o.k[2]+=(q.oben?3:1.2)*u;o.sch+=(q.oben?2.2:1)*u;if(!q.oben){o.l[2]-=2.2*u;o.k[1]+=1.6*u;o.k[0]+=.07*u}return o}

zug('wucht-wache',{rang:0,weich:.28,lauf:true,ellbogen:true,gilt:z=>fuehrt(z)&&z.abstand<150&&z.a.target!=null&&!z.a.surrendered?{key:1,links:links(z)}:false,
 haltung:z=>{const l=z.koennen?z.koennen.eigen:6,id=z.w.id,r=regler(l),D=wache(id,l),v=z.wurf(1)*6,p=federn(z.t,v,{takt:zw(1.4,.8,r.s)*(id==='hammer'?.8:1),stark:zw(1.1,.5,r.s),basis:D}),u=z.t*zw(2.5,1.5,r.s)+v;
  // Der schwere Kopf wippt träge nach. Der Könner lässt die Keule ab und zu auf der Schulter federn
  p.w=D.w+Math.sin(u)*zw(.17,.05,r.s)+(id==='club'?Math.sin(z.t*.9+v)**10*-.4*r.s:0);p.m[1]+=Math.max(0,Math.sin(u))*zw(2.2,.5,r.s);boden(p,id,true);if(id==='hammer'){griff(p);p.vorn=true}return p}});
zug('wucht-schlag',{rang:20,weich:.14,lauf:true,ellbogen:true,zielt:.1,zweihand:z=>z.w.id==='hammer'&&z.arm.l&&z.arm.r,schneide:z=>z.schlag.art!=='thrust'&&ART[z.w.id].ab,
 gilt:z=>{const s=z.schlag;if(!fuehrt(z)||!s||!liste(z))return false;const q=wahl(z),K=bild(z,q);return s.nach*1000>K[K.length-1][0]-q.S.hit?false:{key:s.nr,links:links(z)}},
 daneben:z=>ausgang(z,wahl(z))==='vorbei',
 steckt:z=>ausgang(z,wahl(z))==='trifft'?{bis:DRUCK,weg:.05}:null,
 // Die Schlagfläche liegt an der Stelle, nicht der Stiel. Beim Stauchen drückt sie sich ein kleines Stück hinein
 versatz:z=>{const q=wahl(z),S=q.S;if(S.stumpf)return null;const A=ART[z.w.id],w=S.w0??(S.w0=S.K.find(k=>k[0]===S.hit)[1].w),y=S.kante||1,t=-(y<0?A.dorn:A.dick)+(z.schlag.traf&&ausgang(z,q)==='trifft'?3.5*sanft(z.schlag.nach/DRUCK):0);return[-Math.sin(w)*y*t,Math.cos(w)*y*t]},
 haltung:z=>{const s=z.schlag,q=wahl(z),S=q.S,id=z.w.id,ms=schlagzeit(s,S.hit),p=kurve(bild(z,q),ms),n=s.nach,r=regler(stufe(z));
  if(S.stumpf){const nah=kl((60-z.abstand)/26,0,1)*(ms<S.hit?sanft(ms/S.hit*1.5):1-sanft((ms-S.hit)/380));p.x-=8*nah;p.l-=7*nah;p.n-=.05*nah}
  // nah dran fängt er sich früher, sonst steckten die Köpfe ineinander
  if(ms>S.hit){const nah=kl((74-z.abstand)/28,0,1),u=sanft((ms-S.hit)/110),g=(v,max)=>v>max?v-(v-max)*nah*u:v;p.l=g(p.l,8);p.x=g(p.x,2);p.n=g(p.n,.04)}
  // Prellschlag: der Stiel zittert in den Händen, am Schild stärker als am Körper
  if(s.traf&&q.aus!=='vorbei'&&n<.4){const st=(q.aus==='prallt'?.17:.07)*zw(1.25,.6,r.s)*Math.exp(-n*9)*sanft((n-.03)/.04),v=Math.sin(n*95);p.w+=st*v;p.m=[p.m[0]+st*6*v,p.m[1]-st*5*v];p.k=[p.k[0]+st*.25*v,p.k[1],p.k[2]]}
  boden(p,id,ms>S.hit);
  if(id==='hammer'){griff(p);p.vorn=true}return p},
 wende:(a,s)=>{const q=LETZTE.get(a),S=q&&s.art==='spin'&&q.S;if(!S||!S.dreh||s.nach>0)return 0;const u=kl((schlagzeit(s,S.hit)-S.dreh[0])/(S.dreh[1]-S.dreh[0]),0,1);return u*u*(3-2*u)*.5+u**1.6*.5}});
M.hammerKehrt=true;
N.wucht={SCHLAG,ART,forme,wache,stauch,DRUCK,ausgang:a=>LETZTE.get(a)?.aus||null,wahl:a=>LETZTE.get(a)?.S.name||null,nur:null,zwang:null};
})();
