// WAS DIE DATEI TUT: FS22 (NATUERLICH_FAHRPLAN.md): Zweihandschwert. Hieb, Stich, Überkopfschlag und Drehschlag, je drei Ausführungen, Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs22=0.
// Beide Hände immer am Griff, die hintere 9 Punkte hinter der vorderen. Die Klinge ist länger als der Arm samt Rumpf, darum schwingt nicht der Arm, sondern der Mann: erst Hüfte, dann Schultern (s), zuletzt kommt die Klinge.
// Große Bögen liegen in einer Ebene im Raum: w = Winkel auf dem Kreis (0 nach vorn, −π/2 oben oder vom Betrachter weg, ±π hinten, π/2 unten oder zum Betrachter hin), q = Neigung des Kreises (1 steht er aufrecht wie bisher, 0,3 liegt er fast flach).
//   Zeigt die Klinge bei flachem Kreis zum Betrachter, wird sie wirklich kürzer gemalt (v in der Haltung, kern.js und arena.js). zeig() rechnet w und q in Bildwinkel und Länge um.
// Nach dem Treffer zieht die Waffe den Mann (NACH, je Richtung des Hiebs drei Wege, nach Stufe):
//   gerissen (Stufe 1, bis 5 gemischt)  sie reißt ihn mit: er stolpert ihr nach, die Spitze haut in den Sand. Schlägt er quer daneben, dreht sie ihn bis Stufe 3 einmal um sich selbst (wende)
//   gefangen (Stufe 5 bis 7)            er fängt sie ab und holt sie zurück
//   Schwung  (ab Stufe 8)               er lässt sie laufen, ein ganzer Kreis neben dem Leib oder über dem Kopf, und steht schon zum nächsten Hieb bereit. Der nächste Hieb geht in dieselbe Richtung weiter (sinn)
// Geblockt prallt die Klinge zurück und schüttelt beide Arme. Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.zweihand)return;const{mische,kurve,schlagzeit,federn,zug}=N.kern;
const ID='greatsword',TAU=Math.PI*2,LANG=64.7,GRIFF=9,kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};

// ══════ Grundhaltung ══════
const G={t:4,l:2,n:0,x:0,r:[12,0,0],f:[-12,0,.06],m:[15,-46],k:[0,0,0],w:-1.1,q:1,s:3},P=o=>Object.assign({},G,o);
// Tölpel: schmal, die Waffe hängt schwer nach vorn und zieht ihn krumm. Legende: breit und ruhig, die Klinge steht neben dem Gesicht fast senkrecht, schon halb ausgeholt
const TOELPEL=P({t:2,l:7,n:.05,x:0,r:[7,0,0],f:[-6,0,0],m:[17,-38],k:[.06,1.3,.9],w:-.62,s:5}),LEGENDE=P({t:7,l:1,n:-.01,x:-1,r:[15,0,0],f:[-14,0,.12],m:[18,-49],k:[-.02,-.3,.6],w:-1.46,s:2}),WACHE=[];
const wache=l=>WACHE[l]||(WACHE[l]=(s=>s<.5?mische(TOELPEL,G,s*2):mische(G,LEGENDE,s*2-1))((l-1)/9));

// ══════ Schlüsselbilder bis zum Treffer: [ms, Haltung] ══════ e = volle Kreise bis zum Treffer · nach = welcher Nachschwung · sinn = Drehrichtung, damit der nächste Hieb weiterlaufen kann
const SCHLAG={
 slash:[
  // Weit über die Schulter zurück und schräg herunter
  {name:'Schulterhieb',hit:400,e:0,sinn:1,nach:'tief',K:[[0,G],
   [120,P({t:6,l:-2,n:-.03,x:-2,m:[7,-57],w:-1.95,s:-1,k:[.02,-.5,0]})],
   [240,P({t:8,l:-8,n:-.09,x:-5,m:[-5,-64],w:-2.85,s:-7,r:[13,-1,-.1],f:[-13,0,0],k:[.05,-1,0]})],
   [315,P({t:8,l:1,n:0,x:3,m:[0,-66],w:-2.75,q:.95,s:1,r:[21,0,0],f:[-13,0,.45],k:[.03,-1,0]})],
   [360,P({t:8,l:9,n:.05,x:7,m:[18,-67],w:-1.8,q:.9,s:7,r:[21,0,0],f:[-13,0,.6]})],
   [400,P({t:9,l:14,n:.1,x:9,m:[34,-54],w:-.22,q:.9,s:11,r:[21,0,0],f:[-13,0,.75],k:[-.05,0,0]})]]},
  // Flach um den Leib herum, die Klinge kommt am Betrachter vorbei nach vorn
  {name:'Querhieb',hit:400,e:-1,sinn:-1,nach:'quer',K:[[0,G],
   [110,P({t:7,l:0,n:-.02,x:-1,m:[7,-51],w:-2.1,s:-3,k:[.02,-.2,.2]})],
   [225,P({t:11,l:-6,n:-.06,x:-5,m:[-8,-50],w:-3.1,q:.6,s:-9,r:[14,0,0],f:[-13,0,0],k:[.05,-.5,.4]})],
   [305,P({t:11,l:0,n:-.01,x:2,m:[-3,-51],w:-3.6,q:.36,s:-3,r:[21,0,0],f:[-13,0,.45]})],
   [355,P({t:10,l:8,n:.04,x:7,m:[17,-52],w:-4.7,q:.34,s:7,r:[21,0,0],f:[-13,0,.6]})],
   [400,P({t:9,l:13,n:.08,x:9,m:[34,-51],w:-TAU+.08,q:.36,s:12,r:[21,0,0],f:[-13,0,.75],k:[-.04,0,0]})]]},
  // Von hinten unten herauf
  {name:'Aufschwung',hit:400,e:-1,sinn:-1,nach:'hoch',K:[[0,G],
   [110,P({t:7,l:1,n:-.01,x:-1,m:[8,-50],w:-2.2,s:-2,k:[.02,0,.3]})],
   [225,P({t:13,l:-3,n:-.04,x:-5,m:[-8,-42],w:-3.45,q:.9,s:-8,r:[14,0,0],f:[-13,0,.05],k:[.03,0,.8]})],
   [305,P({t:13,l:3,n:.01,x:2,m:[-3,-42],w:-3.75,q:.55,s:-2,r:[21,0,0],f:[-13,0,.45],k:[0,0,.6]})],
   [355,P({t:10,l:9,n:.05,x:7,m:[16,-43],w:-4.75,q:.46,s:7,r:[21,0,0],f:[-13,0,.65]})],
   [400,P({t:6,l:12,n:.06,x:8,m:[33,-51],w:-TAU+.22,q:.7,s:11,r:[21,0,0],f:[-13,0,.75],k:[-.02,-.5,0]})]]}],
 thrust:[
  {name:'Stich aus der Hüfte',hit:400,e:0,sinn:0,nach:'stich',K:[[0,G],
   [130,P({t:7,l:-1,n:-.01,x:-2,m:[7,-45],w:-.4,s:-2})],
   [265,P({t:10,l:-6,n:-.05,x:-6,m:[-7,-44],w:-.1,s:-8,r:[14,-1,-.1],f:[-13,0,0],k:[.03,0,.2]})],
   [345,P({t:10,l:5,n:.02,x:4,m:[6,-45],w:-.05,s:2,r:[23,-1,-.05],f:[-13,0,.5]})],
   [400,P({t:9,l:15,n:.09,x:11,m:[36,-49],w:0,s:12,r:[23,0,0],f:[-13,0,.85],k:[-.05,-.4,0]})]]},
  // Hände neben dem Gesicht, die Klinge zeigt schon auf ihn
  {name:'hoher Stich',hit:400,e:0,sinn:0,nach:'stich',K:[[0,G],
   [130,P({t:5,l:-1,n:-.02,x:-1,m:[8,-58],w:-.7,s:-2,k:[.02,0,0]})],
   [265,P({t:6,l:-7,n:-.07,x:-5,m:[-5,-65],w:.02,s:-7,r:[14,-2,-.15],f:[-13,0,0],k:[.05,-.6,.4]})],
   [345,P({t:6,l:4,n:.01,x:4,m:[7,-65],w:.08,s:3,r:[21,0,0],f:[-13,0,.5]})],
   [400,P({t:6,l:14,n:.09,x:10,m:[35,-61],w:.12,s:12,r:[21,0,0],f:[-13,0,.8],k:[-.05,-.3,0]})]]},
  {name:'Stich von unten',hit:400,e:0,sinn:0,nach:'stich',K:[[0,G],
   [130,P({t:9,l:3,n:.02,x:-1,m:[9,-39],w:-.35,s:-1,k:[-.02,.4,.8]})],
   [265,P({t:14,l:-1,n:-.01,x:-5,m:[-5,-37],w:-.2,s:-7,r:[16,0,0],f:[-13,0,.15],k:[-.03,.5,1.5]})],
   [345,P({t:13,l:6,n:.03,x:4,m:[8,-39],w:-.24,s:3,r:[23,0,0],f:[-13,0,.6],k:[-.04,.4,1]})],
   [400,P({t:10,l:15,n:.08,x:11,m:[35,-47],w:-.24,s:12,r:[23,0,0],f:[-13,0,.85],k:[-.07,-.4,0]})]]}],
 overhead:[
  // Bis hinter den Rücken, dann fällt der ganze Mann mit der Klinge nach vorn
  {name:'Scheitelhieb',hit:600,e:0,sinn:1,nach:'tief',K:[[0,G],
   [170,P({t:4,l:-1,n:-.02,x:-1,m:[13,-63],w:-1.5,s:2,k:[.03,-.5,0]})],
   [380,P({t:0,l:-8,n:-.11,x:-6,m:[1,-74],w:-2.75,s:-3,r:[14,-4,-.22],f:[-13,0,0],k:[.09,-1,-.5]})],
   [495,P({t:3,l:1,n:-.02,x:3,m:[7,-75],w:-2.9,s:1,r:[22,-1,-.1],f:[-13,0,.45],k:[.05,-1,0]})],
   [555,P({t:8,l:9,n:.06,x:8,m:[21,-72],w:-1.95,s:8,r:[22,0,0],f:[-13,0,.7],k:[-.02,-.5,0]})],
   [600,P({t:13,l:15,n:.13,x:10,m:[34,-56],w:-.3,s:10,r:[22,0,0],f:[-13,0,.85],k:[-.08,0,0]})]]},
  // Ein ganzer Schritt trägt den Hieb
  {name:'Schritthieb',hit:600,e:0,sinn:1,nach:'tief',K:[[0,G],
   [160,P({t:8,l:1,n:0,x:-4,m:[12,-58],w:-1.4,s:1,r:[9,0,0]})],
   [375,P({t:1,l:-6,n:-.1,x:-5,m:[2,-73],w:-2.6,s:-3,r:[15,-10,-.35],f:[-13,0,.05],k:[.09,-1,-.5]})],
   [490,P({t:0,l:1,n:-.03,x:6,m:[7,-75],w:-2.85,s:1,r:[25,-7,-.2],f:[-13,0,.6],k:[.05,-1,0]})],
   [553,P({t:8,l:9,n:.06,x:11,m:[21,-71],w:-1.9,s:8,r:[27,0,0],f:[-12,0,.85],k:[-.02,-.5,0]})],
   [600,P({t:14,l:14,n:.12,x:13,m:[34,-55],w:-.28,s:10,r:[27,0,0],f:[-12,0,1],k:[-.08,0,0]})]]},
  // Einmal flach über dem Kopf herum, dann herunter
  {name:'Kreishieb',hit:600,e:-1,sinn:-1,nach:'tief',K:[[0,G],
   [130,P({t:5,l:-1,n:-.01,x:-1,m:[10,-64],w:-2,q:.8,s:-2,k:[.02,-.5,0]})],
   [235,P({t:3,l:-4,n:-.05,x:-3,m:[3,-76],w:-3.14,q:.3,s:-6,r:[13,0,0],f:[-13,0,0],k:[.05,-.6,0]})],
   [320,P({t:3,l:-1,n:-.02,x:-1,m:[10,-77],w:-4.71,q:.2,s:1,r:[14,0,0],f:[-13,0,.1],k:[.03,-.3,0]})],
   [400,P({t:2,l:1,n:-.01,x:0,m:[13,-76],w:-6.28,q:.2,s:6,r:[14,0,0],f:[-13,0,.2]})],
   [480,P({t:1,l:-3,n:-.06,x:-1,m:[7,-76],w:-7.85,q:.3,s:3,r:[19,-5,-.2],f:[-13,0,.35],k:[.05,-.8,0]})],
   [538,P({t:4,l:3,n:0,x:5,m:[8,-75],w:-8.75,q:.75,s:5,r:[22,0,0],f:[-13,0,.6],k:[.02,-.8,0]})],
   [570,P({t:9,l:10,n:.07,x:8,m:[22,-71],w:-8,q:1,s:8,r:[22,0,0],f:[-13,0,.75],k:[-.02,-.5,0]})],
   [600,P({t:13,l:15,n:.13,x:10,m:[34,-56],w:-TAU-.3,s:10,r:[22,0,0],f:[-13,0,.85],k:[-.08,0,0]})]]}],
 spin:[
  {name:'Wirbel in Schulterhöhe',hit:400,e:-1,sinn:-1,nach:'quer',dreh:[95,390],K:[[0,G],
   [95,P({t:7,l:0,n:-.02,x:0,m:[7,-53],w:-2,s:-3,r:[10,0,0],f:[-9,0,.05]})],
   [200,P({t:8,l:-1,n:-.03,x:1,m:[-6,-55],w:-3,q:.7,s:-7,r:[9,0,0],f:[-8,-2,.2]})],
   [310,P({t:8,l:3,n:.01,x:4,m:[-2,-54],w:-3.55,q:.36,s:-2,r:[15,-2,-.1],f:[-10,0,.45]})],
   [358,P({t:8,l:8,n:.04,x:7,m:[17,-54],w:-4.75,q:.32,s:7,r:[20,0,0],f:[-12,0,.6]})],
   [400,P({t:8,l:13,n:.07,x:9,m:[34,-53],w:-TAU+.06,q:.36,s:12,r:[21,0,0],f:[-13,0,.7],k:[-.03,0,0]})]]},
  {name:'tiefer Wirbel',hit:400,e:-1,sinn:-1,nach:'hoch',dreh:[95,388],K:[[0,G],
   [95,P({t:11,l:2,n:0,x:0,m:[7,-47],w:-2.1,s:-3,r:[12,0,0],f:[-10,0,.1],k:[-.02,.5,1]})],
   [200,P({t:14,l:2,n:-.01,x:1,m:[-6,-46],w:-3.2,q:.7,s:-7,r:[12,0,0],f:[-10,-1,.2],k:[-.03,.5,1.4]})],
   [310,P({t:14,l:5,n:.02,x:4,m:[-2,-45],w:-3.65,q:.42,s:-2,r:[17,-1,-.1],f:[-12,0,.5],k:[-.03,.5,1]})],
   [358,P({t:13,l:9,n:.05,x:7,m:[17,-45],w:-4.75,q:.38,s:7,r:[21,0,0],f:[-13,0,.65]})],
   [400,P({t:10,l:13,n:.08,x:9,m:[34,-49],w:-TAU+.2,q:.5,s:12,r:[21,0,0],f:[-13,0,.75],k:[-.04,0,0]})]]},
  {name:'fallender Wirbel',hit:400,e:0,sinn:1,nach:'tief',dreh:[90,372],K:[[0,G],
   [90,P({t:7,l:0,n:-.02,x:0,m:[8,-56],w:-1.9,s:-2,r:[10,0,0],f:[-9,0,.05],k:[.02,0,0]})],
   [195,P({t:4,l:-3,n:-.03,x:1,m:[-3,-65],w:-2.75,s:-5,r:[9,0,0],f:[-8,-3,.25],k:[.04,-.5,0]})],
   [305,P({t:3,l:1,n:-.01,x:4,m:[1,-71],w:-2.85,s:2,r:[16,-4,-.2],f:[-10,0,.5],k:[.03,-1,0]})],
   [360,P({t:7,l:9,n:.05,x:8,m:[19,-70],w:-1.9,s:8,r:[21,0,0],f:[-13,0,.7],k:[-.01,-.5,0]})],
   [400,P({t:11,l:14,n:.11,x:10,m:[34,-56],w:-.3,s:10,r:[21,0,0],f:[-13,0,.8],k:[-.05,0,0]})]]}]};

// ══════ Nach dem Treffer: [ms danach, Haltung], w vom Treffer aus gezählt ══════ ab = Dauer bis zur Grundhaltung · e = volle Kreise bis dahin. Gerissen und gefangen haben gleich viele Bilder, sie werden gemischt
const NACH={
 tief:{
  gerissen:{ab:1240,e:0,K:[[60,P({t:13,l:17,n:.15,x:12,m:[33,-38],w:.4,s:11,r:[21,0,0],f:[-13,0,.85],k:[-.03,.5,.6]})],[170,P({t:15,l:18,n:.17,x:16,m:[31,-31],w:.42,s:11,r:[23,0,0],f:[-6,-4,.6],k:[.02,.8,1]})],
   [390,P({t:14,l:16,n:.14,x:19,m:[27,-32],w:.36,s:9,r:[23,0,0],f:[13,0,.1],k:[.05,.8,1]})],[660,P({t:9,l:-1,n:-.03,x:12,m:[14,-37],w:.42,s:-1,r:[20,0,0],f:[4,0,0],k:[.05,0,.5]})],[930,P({t:4,l:-1,n:-.03,x:6,m:[13,-45],w:-.5,s:1,r:[13,0,0],f:[-3,0,0]})]]},
  gefangen:{ab:720,e:0,K:[[60,P({t:11,l:15,n:.12,x:10,m:[32,-41],w:.32,s:11,r:[21,0,0],f:[-13,0,.8],k:[-.03,.4,.4]})],[150,P({t:12,l:14,n:.11,x:10,m:[26,-36],w:.42,s:10,r:[21,0,0],f:[-12,0,.7],k:[0,.5,.6]})],
   [300,P({t:10,l:9,n:.06,x:7,m:[19,-39],w:.2,s:6,r:[19,0,0],f:[-12,0,.45]})],[440,P({t:7,l:4,n:.02,x:4,m:[16,-44],w:-.45,s:4,r:[16,0,0],f:[-12,0,.2]})],[570,P({t:5,l:2,n:0,x:1,m:[15,-46],w:-.95})]]},
  // neben dem Leib durch, hinten hoch und wieder an die Schulter
  schwung:{ab:560,e:1,K:[[50,P({t:9,l:13,n:.08,x:9,m:[31,-47],w:.35,q:.5,s:10,r:[21,0,0],f:[-13,0,.7]})],[125,P({t:9,l:9,n:.05,x:7,m:[18,-48],w:1.5,q:.34,s:4,r:[21,0,0],f:[-13,0,.5]})],[205,P({t:9,l:2,n:-.01,x:3,m:[2,-52],w:2.75,q:.42,s:-5,r:[19,0,0],f:[-13,0,.3],k:[.02,-.3,.2]})],
   [300,P({t:8,l:-3,n:-.05,x:-1,m:[-2,-60],w:3.75,q:.9,s:-6,r:[17,0,0],f:[-13,0,.15],k:[.03,-.5,.1]})],[410,P({t:7,l:0,n:-.02,x:-1,m:[7,-56],w:4.45,s:-1,r:[15,0,0]})]]}},
 quer:{
  gerissen:{ab:1240,e:0,K:[[60,P({t:9,l:15,n:.1,x:11,m:[34,-50],w:-.12,q:.4,s:13,r:[21,0,0],f:[-13,0,.85],k:[-.02,0,0]})],[180,P({t:8,l:15,n:.1,x:15,m:[33,-51],w:-.35,q:.4,s:14,r:[19,-3,.1],f:[-2,-3,.4],k:[.06,.4,0]})],
   [400,P({t:8,l:14,n:.1,x:17,m:[33,-48],w:-.3,q:.4,s:13,r:[13,0,0],f:[18,0,0],k:[.08,.5,.3]})],[650,P({t:11,l:12,n:.09,x:14,m:[29,-38],w:.3,q:.8,s:9,r:[25,0,0],f:[4,0,.2],k:[.04,.6,.8]})],[930,P({t:6,l:3,n:0,x:7,m:[15,-41],w:.05,s:3,r:[15,0,0],f:[-4,0,.1]})]]},
  gefangen:{ab:720,e:0,K:[[60,P({t:8,l:13,n:.09,x:10,m:[33,-51],w:-.2,q:.4,s:13,r:[21,0,0],f:[-13,0,.75]})],[150,P({t:7,l:11,n:.07,x:9,m:[27,-54],w:-.6,q:.6,s:12,r:[21,0,0],f:[-12,0,.6]})],
   [300,P({t:7,l:7,n:.04,x:6,m:[20,-54],w:-.95,q:.85,s:9,r:[19,0,0],f:[-12,0,.4]})],[440,P({t:6,l:4,n:.02,x:3,m:[17,-50],w:-1.1,s:6,r:[16,0,0],f:[-12,0,.2]})],[570,P({t:5,l:3,n:0,x:1,m:[15,-47],w:-1.1,s:4})]]},
  // die Hände gehen über den Kopf, die Klinge kreist flach darüber hinweg nach hinten
  schwung:{ab:560,e:0,K:[[45,P({t:7,l:12,n:.07,x:9,m:[33,-56],w:-.3,q:.4,s:12,r:[21,0,0],f:[-13,0,.7]})],[120,P({t:4,l:8,n:.03,x:7,m:[21,-70],w:-1.2,q:.3,s:9,r:[21,0,0],f:[-13,0,.5],k:[.02,-.4,0]})],[215,P({t:3,l:2,n:-.02,x:3,m:[8,-75],w:-2.4,q:.35,s:2,r:[19,0,0],f:[-13,0,.3],k:[.03,-.4,0]})],
   [310,P({t:5,l:-1,n:-.03,x:0,m:[3,-68],w:-2.75,q:.7,s:-3,r:[17,0,0],f:[-13,0,.15],k:[.02,-.3,0]})],[420,P({t:6,l:0,n:-.02,x:-1,m:[7,-58],w:-2.1,s:-1,r:[15,0,0]})]]}},
 hoch:{
  // sie fliegt ihm über die Schulter davon und reißt ihn nach hinten
  gerissen:{ab:1260,e:0,K:[[60,P({t:3,l:9,n:.03,x:9,m:[28,-66],w:-.75,s:9,r:[21,0,0],f:[-13,0,.8],k:[.02,-.8,0]})],[165,P({t:0,l:-3,n:-.08,x:2,m:[11,-74],w:-1.95,s:3,r:[18,-4,-.3],f:[-13,0,.4],k:[.08,-1.2,-.4]})],
   [360,P({t:3,l:-12,n:-.17,x:-7,m:[-3,-69],w:-2.8,s:-4,r:[9,-6,-.4],f:[-20,0,0],k:[.12,-1.2,0]})],[620,P({t:9,l:-9,n:-.1,x:-11,m:[-2,-58],w:-2.75,s:-5,r:[-2,0,0],f:[-24,0,.1],k:[.05,-.4,.6]})],[930,P({t:5,l:2,n:0,x:-5,m:[11,-52],w:-1.5,s:1,r:[5,0,0],f:[-16,0,.05]})]]},
  gefangen:{ab:720,e:0,K:[[60,P({t:4,l:10,n:.04,x:8,m:[28,-64],w:-.65,s:10,r:[21,0,0],f:[-13,0,.75],k:[.02,-.7,0]})],[150,P({t:3,l:5,n:-.01,x:6,m:[16,-71],w:-1.55,s:6,r:[21,0,0],f:[-13,0,.55],k:[.04,-.8,0]})],
   [300,P({t:4,l:2,n:-.02,x:3,m:[12,-64],w:-1.8,s:4,r:[18,0,0],f:[-12,0,.3],k:[.02,-.4,0]})],[440,P({t:5,l:2,n:-.01,x:1,m:[13,-54],w:-1.5,r:[15,0,0],f:[-12,0,.15]})],[570,P({t:4,l:2,n:0,x:0,m:[14,-48],w:-1.22})]]},
  schwung:{ab:500,e:0,K:[[45,P({t:4,l:10,n:.04,x:8,m:[28,-63],w:-.55,s:10,r:[21,0,0],f:[-13,0,.7],k:[.02,-.6,0]})],[115,P({t:3,l:6,n:0,x:6,m:[17,-71],w:-1.45,s:7,r:[21,0,0],f:[-13,0,.5],k:[.03,-.7,0]})],[195,P({t:4,l:0,n:-.04,x:2,m:[5,-69],w:-2.35,s:0,r:[19,0,0],f:[-13,0,.3],k:[.03,-.6,0]})],
   [280,P({t:6,l:-2,n:-.04,x:-1,m:[4,-61],w:-2.4,s:-3,r:[17,0,0],f:[-13,0,.15]})],[380,P({t:7,l:0,n:-.02,x:-1,m:[8,-55],w:-1.95,s:-1,r:[15,0,0]})]]}},
 stich:{
  gerissen:{ab:1180,e:0,K:[[60,P({t:9,l:16,n:.12,x:13,m:[38,-48],w:.08,s:12,r:[23,0,0],f:[-12,0,.9],k:[-.02,0,0]})],[180,P({t:11,l:17,n:.15,x:18,m:[36,-42],w:.28,s:11,r:[25,0,0],f:[-2,-4,.5],k:[.03,.6,.8]})],
   [390,P({t:12,l:14,n:.11,x:19,m:[29,-36],w:.38,s:8,r:[25,0,0],f:[14,0,.1],k:[.05,.8,1]})],[640,P({t:8,l:1,n:-.02,x:11,m:[14,-40],w:.2,s:1,r:[20,0,0],f:[3,0,0]})],[890,P({t:4,l:1,n:-.01,x:5,m:[14,-44],w:-.5,s:2,r:[13,0,0],f:[-5,0,0]})]]},
  gefangen:{ab:640,e:0,K:[[45,P({t:9,l:15,n:.09,x:11,m:[36,-49],w:.02,s:12,r:[23,0,0],f:[-13,0,.85]})],[130,P({t:9,l:8,n:.04,x:7,m:[18,-47],w:-.02,s:4,r:[23,0,0],f:[-13,0,.6]})],[240,P({t:8,l:2,n:0,x:3,m:[7,-47],w:-.2,s:-2,r:[20,0,0],f:[-12,0,.35]})],[360,P({t:6,l:2,n:0,x:1,m:[11,-47],w:-.65,s:1,r:[16,0,0],f:[-12,0,.2]})],[500,P({t:5,l:2,n:0,x:0,m:[14,-46],w:-.98})]]},
  schwung:{ab:420,e:0,K:[[35,P({t:9,l:15,n:.09,x:11,m:[36,-49],w:0,s:12,r:[23,0,0],f:[-13,0,.85]})],[105,P({t:9,l:6,n:.02,x:5,m:[14,-48],w:-.04,s:0,r:[23,0,0],f:[-13,0,.5]})],[185,P({t:8,l:-1,n:-.03,x:0,m:[0,-52],w:-.3,s:-7,r:[19,0,0],f:[-13,0,.25]})],[270,P({t:7,l:-1,n:-.03,x:-1,m:[4,-55],w:-.95,s:-4,r:[17,0,0],f:[-13,0,.15]})],[345,P({t:7,l:0,n:-.02,x:-1,m:[8,-54],w:-1.4,s:-1,r:[15,0,0]})]]}}};

// ══════ Dieselben Schlüsselbilder für jede Stufe und jeden Ausgang ══════ (Regler aus koennen.js, Tabelle im Fahrplan)
const OHNE={stufe:6,s:5/9,b:4/9,ausholen:.94,verrat:1,kraft:.84,fuss:.66,nach:1.02,zurueck:.96,offen:.38},regler=l=>N.koennen?N.koennen.regler(l):OHNE,MERK=new WeakMap(),RUNDUM=3;
function setze(p,D,g){const o={},plus=(k,w)=>Array.isArray(D[k])?D[k].map((v,i)=>v+(p[k][i]-G[k][i])*w):D[k]+(p[k]-G[k])*w;for(const k of['t','l','n','x','k'])o[k]=plus(k,g.koerper);for(const k of['r','f'])o[k]=plus(k,1);
 o.m=[zw(D.m[0],p.m[0],g.hand),zw(D.m[1],p.m[1],g.hand)];o.s=zw(D.s,p.s,g.hand);o.w=p.w;o.q=p.q;return o}
const dazu=(p,d)=>{const o=Object.assign({},p);for(const k of['t','l','n','x','w','s'])if(d[k])o[k]+=d[k];for(const k of['m','r','f','k'])if(d[k])o[k]=o[k].map((v,i)=>v+(d[k][i]||0));return o};
// Welcher Nachschwung? Bis Stufe 5 gemischt, ab 8 läuft die Waffe weiter
const wege=(S,l)=>{const T=NACH[S.nach];if(l>=8)return T.schwung;const u=kl((l-1)/4,0,1),a=T.gerissen,b=T.gefangen;return{ab:zw(a.ab,b.ab,u),e:0,K:a.K.map(([ms,p],i)=>[zw(ms,b.K[i][0],u),mische(p,b.K[i][1],u)])}};
function forme(S,stufe,aus='vorbei'){let m=MERK.get(S);if(!m)MERK.set(S,m={});const key=stufe+aus;if(m[key])return m[key];
 const D=wache(stufe),r=regler(stufe),{K,hit}=S,E=TAU*S.e,off=r.offen,b=r.b,R=[[0,D]];let H=null;
 const Z=ms=>{const u=ms/hit;return Math.min(hit*Math.pow(u,1/zw(1,r.verrat,.7)),hit-(hit-ms)*.55)};
 for(let i=1;i<K.length;i++){const[ms,p]=K[i],u=ms/hit;let o,T;
  if(ms<hit){// Ausholen: den Tölpel zieht das Gewicht weit nach hinten, die Legende steht fast schon bereit. Kurz vor dem Treffer sind alle auf derselben Bahn
   const e=1-u**5;T=S.dreh||S.e?ms:Z(ms);const a=kl(r.ausholen,.62,1.15);o=setze(p,D,{koerper:1+(kl(r.ausholen,.55,1.3)-1)*e,hand:1+(Math.min(a,1.05)-1)*e});if(!S.e&&S.sinn)o.w=zw(D.w,p.w,1+(kl(a,.68,1.04)-1)*kl(e*1.6,0,1));
   const zg=Math.sin(Math.PI*kl(u*1.15,0,1))*off;o.l-=4*zg;o.n-=.05*zg;o.x-=3*zg;if(!S.dreh)o.r=[o.r[0]-2*zg,o.r[1]-3*zg,o.r[2]-.15*zg]}
  else{T=hit;o=setze(p,D,{koerper:r.kraft,hand:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));H=o}
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 if(aus==='prallt'){// Eisen auf Eisen: die Klinge springt zurück, beide Arme zittern nach. Der Tölpel taumelt, die Legende nimmt den Rückprall gleich als Ausholen
  const p=dazu(H,{t:Math.min(0,8-H.t),l:Math.min(0,11-H.l),n:Math.min(0,.06-H.n)}),W=(d,q)=>R.push([hit+d,dazu(p,q)]),y=S.nach==='hoch'?1:-1;
  W(45,{l:-2,m:[-3,y],w:.06*y});W(140,{t:1,l:-9-5*b,n:-.08-.05*b,x:-5-4*b,m:[-15-3*b,-6],w:-.95-.1*b,s:-7,k:[.04,-.6,0],r:[-6*b,-2*b,-.1*b],f:[-3*b,0,0]});
  W(210,{t:2,l:-9-4*b,n:-.07-.04*b,x:-5-4*b,m:[-16-2*b,-3],w:-.78-.05*b,s:-8,k:[.03,-.3,.3],r:[-8*b,0,0],f:[-6*b,0,0]});W(275,{t:2,l:-8-3*b,n:-.06-.03*b,x:-4-4*b,m:[-15-2*b,-4],w:-1-.05*b,s:-7,r:[-9*b,0,0],f:[-8*b,0,0]});
  R.push([hit+360+330*r.zurueck,Object.assign({},D,{w:D.w+E})])}
 else{const T=wege(S,stufe),satt=aus==='trifft'?.82:1,spaet=aus==='trifft'?35:0/* im Körper wird sie langsamer */;for(const[ms,p]of T.K){const o=mische(H,Object.assign({},p,{w:p.w+E}),satt);o.w=p.w+E;if(satt<1&&p.k)o.k=p.k;R.push([hit+ms+spaet,o])}R.push([hit+T.ab+spaet,Object.assign({},D,{w:D.w+E+TAU*T.e})])}
 return m[key]=R}

// ══════ Malen ══════
// Die Spitze bleibt über dem Sand (haut er daneben, schlägt sie gerade hinein): liegt sie zu tief, kommt die Hand etwas höher, dann legt sich der Kreis flacher. Zum Betrachter hin darf sie tiefer stehen
function boden(p){const c=Math.cos(p.n||0),s=Math.sin(p.n||0),y=()=>s*(p.m[0]+Math.cos(p.w)*LANG)+c*(p.m[1]+p.q*Math.sin(p.w)*LANG)+p.t-2.5-9*Math.abs(Math.sin(p.w))*(1-p.q);let u=y();if(u<=0)return p;p.m=[p.m[0],p.m[1]-Math.min(5,u*.35)];for(let i=0;i<45&&Math.sin(p.w)>0&&y()>0;i++)p.q=Math.max(.06,p.q-.022);u=y();if(u>0)p.m=[p.m[0],p.m[1]-Math.min(9,u)];return p}
// Kreis im Raum → Winkel und Länge im Bild, die hintere Hand sitzt am Griff
function zeig(p){boden(p);const a=Math.cos(p.w),b=Math.sin(p.w)*p.q,d=Math.atan2(b,a)-p.w;p.v=Math.max(.22,Math.hypot(a,b));p.w+=Math.atan2(Math.sin(d),Math.cos(d));p.o=[p.m[0]-GRIFF*p.v*Math.cos(p.w),p.m[1]-GRIFF*p.v*Math.sin(p.w)];p.vorn=true;return p}

// ══════ Was hat der Kampf entschieden? Nur mitlesen ══════
const AUSGANG=new WeakMap(),jetzt=()=>M.s.battle?.time||0;
{const R=M.combatResponses,hoer=(n,was)=>{const f=R&&R[n];if(f)R[n]=function(a,b){const r=f.apply(this,arguments);try{if(a&&typeof a==='object'&&!(n==='impact'?arguments[3]:arguments[2]===true))AUSGANG.set(a,{t:jetzt(),was})}catch(e){}return r}};hoer('impact','trifft');hoer('block','prallt');for(const n of['miss','evade','whiff'])hoer(n,'vorbei')}

// ══════ Welche Ausführung? Fest je Schlag, eigener Darstellungszufall ══════
const LETZTE=new WeakMap(),links=z=>z.w.hand==='l',fuehrt=z=>z.w.id===ID&&!z.w.ammo,stufe=z=>z.koennen?z.koennen.stufe:6;
function wahl(z){const s=z.schlag;let q=LETZTE.get(z.a);if(q&&q.nr===s.nr&&q.art===s.art&&Math.abs(q.tT-s.tT)<.5)return q;const l=stufe(z),vor=q&&s.t0-q.tT<1.4&&s.t0>=q.tT?q.S:null,L=SCHLAG[s.art];let i=Math.min(2,Math.floor(z.wurf(s.nr*7+3)*3));
 // Könner lassen die Klinge in ihrer Richtung weiterlaufen, keiner macht zweimal dasselbe
 if(vor){const gut=L.map((_,k)=>k).filter(k=>L[k]!==vor&&!(l>=6&&vor.sinn&&L[k].sinn&&L[k].sinn!==vor.sinn));if(gut.length&&!gut.includes(i))i=gut[Math.floor(z.wurf(s.nr*7+5)*gut.length)%gut.length]}
 if(s.art==='thrust'&&i===1&&z.abstand<98)i=z.wurf(s.nr*7+5)<.5?0:2;/* der hohe Stich braucht Platz */
 const f=N.zweihand.nur;if(f!=null)i=f;q={nr:s.nr,art:s.art,tT:s.tT,S:L[i],l,aus:null};LETZTE.set(z.a,q);return q}
function ausgang(z,q){const s=z.schlag;if(!s.traf)return'vorbei';if(!q.aus){const e=AUSGANG.get(z.a);q.aus=N.zweihand.zwang||(e&&jetzt()-e.t<.12+s.nach*2?e.was:'vorbei')}return q.aus}
const bild=(z,q)=>forme(q.S,q.l,ausgang(z,q));

zug('zweihand-wache',{rang:0,weich:.26,lauf:true,ellbogen:true,griff:true,gilt:z=>fuehrt(z)&&z.abstand<150&&z.a.target!=null&&!z.a.surrendered?{key:1,links:links(z)}:false,
 haltung:z=>{z.ks=1;/* steht der Gegner zu nah, stellt schritt.js die Klinge steiler */const l=z.koennen?z.koennen.eigen:6,r=regler(l),D=wache(l),v=z.wurf(1)*6,p=federn(z.t,v,{takt:zw(1.3,.75,r.s),stark:zw(1.05,.45,r.s),basis:Object.assign({o:[6,-38]},D)}),u=z.t*zw(2.2,1.5,r.s)+v;
  // Dem Tölpel sinkt die Spitze ab, dann reißt er sie mit einem Ruck wieder hoch
  const h=(z.t*.55+v)%1,sinkt=h<.72?sanft(h/.72):1-sanft((h-.72)/.28);p.w=D.w+Math.sin(u)*zw(.07,.035,r.s)+sinkt*.42*r.b**1.4;p.m[1]+=sinkt*2.5*r.b;p.l+=sinkt*2*r.b;return zeig(p)}});
zug('zweihand-schlag',{rang:20,weich:.14,lauf:true,ellbogen:true,griff:true,bremst:z=>z.schlag.art==='thrust',zielt:.1,zweihand:()=>true,schneide:z=>z.schlag.art!=='thrust',stich:z=>z.schlag.art==='thrust',
 gilt:z=>{const s=z.schlag;if(!fuehrt(z)||!s||!SCHLAG[s.art])return false;const q=wahl(z),K=bild(z,q);return s.nach*1000>K[K.length-1][0]-q.S.hit?false:{key:s.nr,links:links(z)}},
 daneben:z=>ausgang(z,wahl(z))==='vorbei',
 haltung:z=>{const s=z.schlag,q=wahl(z),S=q.S,ms=schlagzeit(s,S.hit),p=kurve(bild(z,q),ms);
  // Die Klinge ist lang: steht der Gegner nah, bleibt der Leib zurück, sonst müssten die Hände hinter das eigene Gesicht
  {const n=kl((112-z.abstand)/(s.art==='thrust'?22:34),0,1)*(ms<S.hit?sanft(ms/S.hit*1.25-.1):1-sanft((ms-S.hit)/260)),k=s.art==='thrust'?1.6:s.art==='overhead'?1.25:.6;p.x-=7*k*n;p.l-=5*k*n;p.n-=.035*k*n;if(s.art==='overhead')p.t-=4*n;if(s.art==='thrust'&&S!==SCHLAG.thrust[1])p.m[1]+=9*n/* nah kommt der Stich aus der Hüfte */}
  // nah dran fängt er sich früher, sonst steckten die Köpfe ineinander
  if(ms>S.hit){const nah=kl((104-z.abstand)/34,0,1),u=sanft((ms-S.hit)/110),g=(v,max)=>v>max?v-(v-max)*nah*u:v;p.l=g(p.l,9);p.x=g(p.x,3);p.n=g(p.n,.05)}
  return zeig(p)},
 // Drehschlag vor dem Treffer. Danach (nach > 0): quer vorbei, und die Waffe dreht den Anfänger einmal ganz herum
 wendeNach:true,wende:(a,s)=>{const q=LETZTE.get(a),S=q&&q.nr===s.nr&&q.S;if(!S)return 0;if(s.nach>0){if(q.aus!=='vorbei'||q.l>RUNDUM||S.nach!=='quer')return 0;const u=kl((s.nach-.04)/.6,0,1);return u>=1?0:1-(1-u)**1.7}
  if(!S.dreh)return 0;const u=kl((schlagzeit(s,S.hit)-S.dreh[0])/(S.dreh[1]-S.dreh[0]),0,1);return u*u*(3-2*u)*.45+u**1.5*.55}});
N.zweihand={SCHLAG,NACH,LANG,GRIFF,forme,wache,zeig,ausgang:a=>LETZTE.get(a)?.aus||null,letzte:a=>LETZTE.get(a)||null,nur:null,zwang:null};
})();
