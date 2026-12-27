// WAS DIE DATEI TUT: FS21 (NATUERLICH_FAHRPLAN.md): Dolch und Kurzschwert. Nah heran, schnelle Stiche, Dolch mit der Klinge nach vorn oder umgekehrt in der Faust, die freie Hand schützt oder hält den Gegner fest, der Assassine schleicht. Je Waffe zwölf Ausführungen, Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs21=0.
// Kurze Klinge heißt: Der Weg kommt aus den Beinen. Steht der Gegner weit weg, geht der Ausfallschritt tiefer (weit), steht er nah, bleiben Hüfte und Schulter zurück (nah).
//   Griff      w = Winkel der Klinge: um 0 zeigt sie nach vorn, beim umgekehrten Griff (um:true) kommt sie unten aus der Faust, um 1,8. Jeder merkt sich seinen Griff (GRIFF) bis zum nächsten Schlag, der einen anderen braucht: dann dreht er den Dolch beim Ausholen in der Hand. Unter Stufe 4 wechselt keiner.
//   Festhalten greift:[von, bis] in Millisekunden um den Treffer: die freie Hand liegt am gemalten Waffenarm des Gegners, solange sie ihn erreicht. Reicht sie nicht schützt sie die Kehle. Mit Schild oder wenn ein Dritter dicht dabeisteht, packt er nicht
//   Schleichen Assassine auf dem Weg in die Flanke: tief, Klinge zurückgenommen, freie Hand voraus
// Getroffen wird mit der Spitze, bei schnitt:true mit der Schneide (kern.js). Vorlage für Aufbau und Stufen: schwert.js.
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.kurz)return;const{mische,kurve,schlagzeit,federn,zug,stelle}=N.kern;
const TAU=Math.PI*2,kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};

// ══════ Grundhaltung ══════
const G={t:4.5,l:4.5,n:.015,x:0,r:[11,0,0],f:[-11,0,.12],m:[17,-45],o:[19,-55],k:[-.02,0,.5],w:-.35},P=o=>Object.assign({},G,o);
const HALT={
 // Tölpel: steif, streckt die Klinge weit von sich, die freie Hand hängt. Legende: tief, Klinge an der Hüfte, freie Hand vor der Kehle
 dagger:[P({t:1.5,l:6,n:.035,r:[6,0,0],f:[-6,0,0],m:[26,-44],o:[4,-40],k:[.06,1.5,.9],w:-.1}),P({m:[17,-44],o:[21,-55],w:-.3}),P({t:7,l:6,n:.02,r:[13,0,0],f:[-12,0,.2],m:[13,-42],o:[24,-57],k:[-.03,.2,1],w:-.22})],
 um:[P({t:1.5,l:5.5,n:.03,r:[6,0,0],f:[-6,0,0],m:[23,-61],o:[4,-41],k:[.06,1.4,.9],w:1.45}),P({m:[21,-57],o:[17,-50],w:1.75}),P({t:7,l:5.5,n:.02,r:[13,0,0],f:[-12,0,.2],m:[20,-56],o:[19,-49],k:[-.03,.2,1],w:1.95})],
 short:[P({t:1.2,l:5.5,n:.03,r:[6,0,0],f:[-6,0,0],m:[23,-41],o:[5,-42],k:[.05,1.4,.8],w:-.25}),P({m:[15,-43],o:[16,-52],w:-.5}),P({t:6,l:4.5,n:.02,r:[12.5,0,0],f:[-12,0,.14],m:[12,-42],o:[19,-55],k:[-.02,0,.8],w:-.42})]},WACHE={};
function wache(id,um,l){l=kl(Math.round(l),1,10);const n=id==='dagger'&&um?'um':id,k=n+l;if(WACHE[k])return WACHE[k];const[a,b,c]=HALT[n],s=(l-1)/9;return WACHE[k]=s<.5?mische(a,b,s*2):mische(b,c,s*2-1)}

// ══════ Schlüsselbilder: [ms, Haltung], Treffer bei hit ══════
const V={r:[20,0,0],f:[-13,0,.65]},W={r:[13,-1,-.1],f:[-12,0,.05]};      // Füße: im Ausfallschritt, beim Abdrücken
const SCHLAG={dagger:{
 thrust:[
  // Aus der Hüfte, kaum ausgeholt, sofort wieder zurück
  {name:'schneller Stich',hit:400,ende:'vorn',K:[[0,G],
   [150,P({t:6,l:1,n:0,x:-1,m:[4,-43],w:-.15,o:[22,-56]})],
   [285,P({t:8.5,l:-3,n:-.03,x:-2,m:[-8,-43],w:-.04,o:[24,-58],...W})],
   [350,P({t:9,l:5,n:.02,x:4,m:[6,-45],w:-.02,o:[17,-57],r:[19,-1,-.05],f:[-13,0,.45]})],
   [400,P({t:8,l:13,n:.08,x:7,m:[44,-50],w:0,o:[11,-56],...V,k:[-.06,-.5,0]})],
   [430,P({t:8,l:13,n:.08,x:7,m:[44,-50],w:0,o:[11,-56],...V,k:[-.06,-.5,0]})],
   [500,P({t:8,l:6,n:.03,x:4,m:[14,-44],w:-.12,o:[19,-56],r:[17,0,0],f:[-12,0,.4]})],[640,G]]},
  // Tief hinein, die freie Hand hält ihn am Arm fest, dann von unten in den Bauch
  {name:'festhalten und zustechen',hit:400,ende:'tief',greift:[-150,190],K:[[0,G],
   [150,P({t:8,l:3,n:.01,m:[5,-37],w:.05,o:[25,-55],k:[-.03,.3,1]})],
   [280,P({t:12,l:4,n:.02,x:1,m:[-9,-34],w:-.1,o:[34,-55],r:[16,0,0],f:[-13,0,.3],k:[-.05,.4,1.6]})],
   [350,P({t:12,l:8,n:.03,x:5,m:[8,-34],w:-.3,o:[34,-55],r:[20,0,0],f:[-13,0,.5],k:[-.06,.4,1]})],
   [400,P({t:9,l:12,n:.07,x:7,m:[41,-45],w:-.35,o:[32,-55],...V,k:[-.08,0,0]})],
   [455,P({t:8,l:12,n:.07,x:7,m:[41,-48],w:-.42,o:[31,-55],...V,k:[-.08,0,0]})],
   [540,P({t:9,l:6,n:.03,x:4,m:[15,-39],w:-.15,o:[26,-55],r:[17,0,0],f:[-12,0,.35]})],[690,G]]},
  // Klinge unten aus der Faust: quer vor der Brust geholt, der Arm schnappt auf wie ein Riegel
  {name:'Rückhandstich',um:true,hit:400,ende:'hoch',K:[[0,G],
   [150,P({t:6,l:1,n:0,x:-1,m:[11,-61],w:2.1,o:[17,-49]})],
   [285,P({t:8,l:-3,n:-.03,x:-2,m:[-1,-63],w:2.35,o:[21,-51],...W,k:[.03,-.3,.5]})],
   [352,P({t:8,l:5,n:.02,x:4,m:[17,-68],w:1.6,o:[14,-50],r:[19,-1,-.05],f:[-13,0,.45]})],
   [400,P({t:7,l:12,n:.07,x:7,m:[41,-66],w:.75,o:[3,-49],...V,k:[-.05,0,0]})],
   [435,P({t:7,l:12,n:.08,x:7,m:[41,-64],w:.8,o:[2,-49],...V,k:[-.05,0,0]})],
   [520,P({t:7,l:6,n:.03,x:4,m:[23,-63],w:1.45,o:[12,-50],r:[17,0,0],f:[-12,0,.35]})],[680,G]]}],
 slash:[
  // Kurzer Bogen von der Schulter, quer über ihn hinweg
  {name:'Schnitt über die Brust',schnitt:true,hit:400,ende:'tief',K:[[0,G],
   [145,P({t:6,l:0,n:-.01,x:-1,m:[5,-54],w:-1.4,o:[21,-55]})],
   [280,P({t:7,l:-4,n:-.04,x:-2,m:[-8,-61],w:-2.2,o:[23,-56],...W,k:[.03,-.5,0]})],
   [352,P({t:7,l:4,n:.02,x:4,m:[12,-63],w:-1.8,o:[17,-54],r:[18,0,-.05],f:[-12,0,.4]})],
   [400,P({t:6,l:11,n:.06,x:6,m:[40,-54],w:-.35,o:[8,-52],...V,k:[-.04,-.3,0]})],
   [440,P({t:7,l:12,n:.08,x:7,m:[37,-43],w:.45,o:[4,-51],...V,k:[-.04,0,0]})],
   [525,P({t:8,l:9,n:.06,x:5,m:[21,-37],w:.9,o:[9,-52],r:[18,0,0],f:[-12,0,.45]})],[700,G]]},
  // Umgekehrter Griff: die Faust fährt nach außen vorbei, die Klinge zieht darunter nach
  {name:'Rückhandschnitt',um:true,schnitt:true,hit:400,ende:'hoch',K:[[0,G],
   [145,P({t:7,l:1,n:0,x:-1,m:[9,-55],w:2.2,o:[17,-48]})],
   [280,P({t:9,l:-2,n:-.02,x:-2,m:[-4,-53],w:2.6,o:[21,-50],...W,k:[.03,0,.5]})],
   [352,P({t:8,l:5,n:.02,x:4,m:[15,-58],w:2,o:[14,-49],r:[18,0,0],f:[-12,0,.4]})],
   [400,P({t:6,l:11,n:.06,x:6,m:[42,-63],w:1.05,o:[3,-48],...V,k:[-.03,-.2,0]})],
   [445,P({t:5,l:10,n:.05,x:6,m:[38,-71],w:.6,o:[-1,-47],...V,k:[.01,-.6,0]})],
   [535,P({t:5,l:6,n:.02,x:4,m:[25,-68],w:1.2,o:[8,-49],r:[17,0,0],f:[-12,0,.35]})],[710,G]]},
  // Aus der Hocke schräg nach oben gezogen
  {name:'Schnitt von unten',schnitt:true,hit:400,ende:'hoch',K:[[0,G],
   [145,P({t:8,l:3,n:.01,m:[6,-36],w:.9,o:[21,-55],k:[-.02,.3,1]})],
   [280,P({t:12,l:1,n:0,x:-1,m:[-6,-33],w:1.8,o:[23,-57],r:[14,0,0],f:[-13,0,.2],k:[-.03,.4,1.5]})],
   [352,P({t:11,l:6,n:.03,x:4,m:[14,-33],w:1.3,o:[17,-55],r:[19,0,0],f:[-13,0,.5],k:[-.04,.3,1]})],
   [400,P({t:6,l:10,n:.05,x:6,m:[40,-47],w:.1,o:[8,-52],...V,k:[-.03,-.3,0]})],
   [445,P({t:4,l:9,n:.03,x:6,m:[37,-62],w:-.8,o:[3,-50],...V,k:[.02,-.8,0]})],
   [530,P({t:4,l:5,n:.01,x:4,m:[23,-64],w:-1.2,o:[11,-52],r:[17,0,0],f:[-12,0,.35],k:[.02,-.6,0]})],[710,G]]}],
 overhead:[
  // Faust über dem Kopf, Klinge unten heraus, das ganze Gewicht fällt hinein
  {name:'Dolchstoß von oben',um:true,hit:600,ende:'tief',K:[[0,G],
   [190,P({t:4,l:0,n:-.01,x:-1,m:[20,-69],w:.9,o:[19,-52],k:[.03,-.4,0]})],
   [400,P({t:1,l:-6,n:-.07,x:-3,m:[2,-75],w:-.4,o:[24,-57],r:[14,-4,-.25],f:[-12,0,0],k:[.08,-.8,-.5]})],
   [510,P({t:3,l:1,n:-.01,x:3,m:[14,-76],w:-.35,o:[20,-55],r:[20,-1,-.1],f:[-13,0,.4],k:[.04,-.6,0]})],
   [565,P({t:6,l:8,n:.05,x:6,m:[33,-74],w:.2,o:[12,-52],...V,k:[-.02,-.2,0]})],
   [600,P({t:9,l:12,n:.1,x:7,m:[41,-68],w:.95,o:[4,-50],...V,k:[-.07,.2,.3]})],
   [650,P({t:11,l:14,n:.12,x:8,m:[40,-61],w:1.05,o:[1,-49],...V,k:[-.08,.5,.6]})],
   [760,P({t:9,l:9,n:.07,x:6,m:[25,-58],w:1.45,o:[9,-50],r:[19,0,0],f:[-12,0,.5]})],[960,G]]},
  // Erst packt die freie Hand zu und zieht ihn heran, dann kommt der Dolch von oben
  {name:'packen und von oben',um:true,hit:600,ende:'tief',greift:[-260,210],K:[[0,G],
   [180,P({t:6,l:3,n:.01,m:[16,-66],w:1.1,o:[27,-54]})],
   [380,P({t:5,l:2,n:0,x:2,m:[1,-73],w:-.35,o:[35,-55],r:[16,0,0],f:[-12,0,.25],k:[.03,-.3,0]})],
   [505,P({t:6,l:3,n:.01,x:3,m:[11,-76],w:-.35,o:[33,-54],r:[18,0,0],f:[-13,0,.4],k:[.02,-.4,0]})],
   [562,P({t:7,l:8,n:.05,x:5,m:[31,-74],w:.25,o:[31,-53],r:[19,0,0],f:[-13,0,.55]})],
   [600,P({t:9,l:11,n:.08,x:6,m:[39,-68],w:1,o:[30,-52],...V,k:[-.06,.2,.3]})],
   [660,P({t:11,l:12,n:.1,x:7,m:[38,-61],w:1.1,o:[29,-51],...V,k:[-.07,.4,.6]})],
   [780,P({t:8,l:8,n:.05,x:5,m:[24,-58],w:1.5,o:[22,-52],r:[18,0,0],f:[-12,0,.4]})],[970,G]]},
  // Klinge nach vorn, der vordere Fuß stampft auf
  {name:'Hackschnitt',schnitt:true,hit:600,ende:'tief',K:[[0,G],
   [185,P({t:4,l:0,n:-.01,x:-1,m:[16,-63],w:-1.4,o:[20,-54],k:[.02,-.4,0]})],
   [395,P({t:1,l:-6,n:-.07,x:-3,m:[3,-75],w:-2.2,o:[24,-58],r:[14,-6,-.25],f:[-12,0,0],k:[.08,-.9,-.5]})],
   [505,P({t:3,l:1,n:-.02,x:3,m:[13,-76],w:-2.2,o:[19,-56],r:[20,-3,-.15],f:[-13,0,.4],k:[.04,-.7,0]})],
   [562,P({t:6,l:8,n:.04,x:6,m:[28,-72],w:-1.4,o:[11,-53],...V,k:[-.02,-.3,0]})],
   [600,P({t:9,l:12,n:.09,x:7,m:[40,-56],w:-.3,o:[4,-51],...V,k:[-.07,0,.2]})],
   [650,P({t:11,l:14,n:.12,x:8,m:[34,-40],w:.7,o:[0,-49],...V,k:[-.06,.4,.6]})],
   [760,P({t:10,l:10,n:.08,x:6,m:[21,-36],w:.8,o:[8,-51],r:[19,0,0],f:[-12,0,.5]})],[970,G]]}],
 spin:[
  // Dreht sich mit dem Rücken hinein, der Dolch kommt umgekehrt zuerst an
  {name:'Wirbel mit Rückhandstich',um:true,hit:400,ende:'hoch',dreh:[95,385],K:[[0,G],
   [95,P({t:7,l:1,n:0,m:[15,-57],w:2,o:[16,-50],r:[9,0,0],f:[-8,0,.05]})],
   [210,P({t:9,l:0,n:-.01,x:1,m:[8,-57],w:2.3,o:[14,-50],r:[8,0,0],f:[-7,-2,.2]})],
   [310,P({t:8,l:3,n:.01,x:3,m:[11,-61],w:2.1,o:[13,-50],r:[13,-2,-.1],f:[-9,0,.4]})],
   [365,P({t:7,l:7,n:.04,x:5,m:[27,-66],w:1.4,o:[8,-49],r:[17,0,0],f:[-11,0,.5]})],
   [400,P({t:7,l:11,n:.06,x:6,m:[41,-65],w:.75,o:[1,-49],r:[18,0,0],f:[-12,0,.6],k:[-.04,0,0]})],
   [445,P({t:7,l:12,n:.07,x:7,m:[40,-62],w:.85,o:[-3,-48],r:[18,0,0],f:[-12,0,.6],k:[-.03,0,0]})],
   [550,P({t:6,l:7,n:.04,x:5,m:[25,-61],w:1.5,o:[8,-50],r:[17,0,0],f:[-11,0,.4]})],[760,G]]},
  // In den Knien, die Klinge fährt flach herum
  {name:'tiefer Wirbel',schnitt:true,hit:400,ende:'vorn',dreh:[100,388],K:[[0,G],
   [100,P({t:10,l:2,n:0,m:[5,-40],w:1.9,o:[17,-53],r:[10,0,0],f:[-9,0,.1],k:[-.02,.4,1]})],
   [215,P({t:14,l:2,n:0,x:1,m:[-9,-39],w:2.6,o:[15,-53],r:[10,0,0],f:[-9,-1,.2],k:[-.03,.5,1.5]})],
   [310,P({t:13,l:4,n:.01,x:3,m:[-4,-38],w:2.4,o:[13,-53],r:[14,-1,-.1],f:[-11,0,.4],k:[-.03,.4,1]})],
   [365,P({t:10,l:7,n:.03,x:5,m:[19,-38],w:1.4,o:[8,-52],r:[18,0,0],f:[-12,0,.5]})],
   [400,P({t:8,l:10,n:.05,x:6,m:[39,-46],w:.15,o:[2,-50],r:[18,0,0],f:[-12,0,.6],k:[-.04,0,0]})],
   [445,P({t:7,l:10,n:.05,x:6,m:[37,-52],w:-.5,o:[-3,-49],r:[18,0,0],f:[-12,0,.6]})],
   [550,P({t:6,l:6,n:.03,x:4,m:[24,-51],w:-.7,o:[8,-51],r:[17,0,0],f:[-11,0,.4]})],[760,G]]},
  {name:'hoher Wirbel',schnitt:true,hit:400,ende:'tief',dreh:[95,380],K:[[0,G],
   [95,P({t:6,l:0,n:-.01,m:[5,-52],w:-1.7,o:[18,-53],r:[9,0,0],f:[-8,0,.05]})],
   [210,P({t:5,l:-2,n:-.02,x:1,m:[-9,-60],w:-2.5,o:[16,-53],r:[8,0,0],f:[-7,-3,.25],k:[.03,-.4,0]})],
   [308,P({t:4,l:1,n:0,x:3,m:[-3,-68],w:-2.4,o:[13,-52],r:[13,-3,-.15],f:[-9,0,.45],k:[.02,-.6,0]})],
   [363,P({t:5,l:6,n:.03,x:5,m:[20,-70],w:-1.6,o:[8,-51],r:[18,0,0],f:[-12,0,.55]})],
   [400,P({t:7,l:11,n:.07,x:6,m:[40,-55],w:-.3,o:[1,-49],r:[18,0,0],f:[-12,0,.65],k:[-.05,0,0]})],
   [450,P({t:8,l:12,n:.09,x:7,m:[34,-40],w:.7,o:[-5,-48],r:[18,0,0],f:[-12,0,.65],k:[-.04,.3,.3]})],
   [555,P({t:7,l:8,n:.06,x:5,m:[21,-37],w:.8,o:[5,-49],r:[17,0,0],f:[-11,0,.45]})],[770,G]]}]},
// ── Kurzschwert ── zehn Punkte mehr Klinge: eng am Leib, kurze Hiebe aus dem Ellbogen, vor allem Stiche
short:{
 thrust:[
  {name:'Stich aus der Hüfte',hit:400,ende:'vorn',K:[[0,G],
   [140,P({t:6.5,l:1,n:0,x:-1,m:[3,-41],w:-.2,o:[18,-54]})],
   [280,P({t:9,l:-4,n:-.04,x:-3,m:[-12,-41],w:-.05,o:[21,-56],...W,k:[.02,0,.3]})],
   [348,P({t:8.5,l:3,n:.01,x:4,m:[0,-43],w:-.04,o:[16,-55],r:[19,-1,-.05],f:[-13,0,.42]})],
   [400,P({t:7,l:12,n:.07,x:6,m:[40,-49],w:0,o:[4,-52],...V,k:[-.05,-.4,0]})],
   [435,P({t:7,l:12,n:.08,x:7,m:[41,-49],w:0,o:[3,-52],...V,k:[-.05,-.4,0]})],
   [520,P({t:7.5,l:5,n:.03,x:4,m:[13,-43],w:-.15,o:[13,-53],r:[17,0,0],f:[-12,0,.35]})],[700,G]]},
  {name:'Stich über den Arm',hit:400,ende:'vorn',K:[[0,G],
   [140,P({t:5,l:1,n:0,m:[4,-51],w:-.3,o:[18,-52]})],
   [280,P({t:5,l:-5,n:-.05,x:-2,m:[-11,-61],w:.1,o:[21,-53],...W,k:[.04,-.4,0]})],
   [348,P({t:5,l:3,n:.01,x:3,m:[3,-59],w:.18,o:[16,-52],r:[18,0,0],f:[-12,0,.38]})],
   [400,P({t:5,l:11,n:.07,x:6,m:[38,-61],w:.24,o:[4,-50],...V,k:[-.05,-.3,0]})],
   [435,P({t:5,l:12,n:.08,x:6,m:[39,-60],w:.26,o:[3,-50],...V,k:[-.05,-.3,0]})],
   [525,P({t:5,l:5,n:.02,x:3,m:[14,-53],w:-.1,o:[12,-51],r:[16,0,0],f:[-11,0,.32]})],[710,G]]},
  {name:'festhalten, Stich von unten',hit:400,ende:'tief',greift:[-140,180],K:[[0,G],
   [140,P({t:8.5,l:3,n:.01,m:[4,-36],w:.1,o:[23,-54],k:[-.02,.4,1]})],
   [275,P({t:12.5,l:2,n:.01,x:-1,m:[-12,-34],w:-.05,o:[33,-55],r:[15,0,0],f:[-13,0,.2],k:[-.04,.5,1.8]})],
   [348,P({t:12,l:7,n:.03,x:4,m:[1,-34],w:-.25,o:[33,-55],r:[19,0,0],f:[-13,0,.48],k:[-.05,.4,1]})],
   [400,P({t:9,l:12,n:.07,x:6,m:[38,-45],w:-.32,o:[31,-54],...V,k:[-.07,-.2,0]})],
   [445,P({t:8,l:12,n:.07,x:7,m:[39,-47],w:-.37,o:[30,-54],...V,k:[-.07,-.2,0]})],
   [540,P({t:9,l:6,n:.03,x:4,m:[14,-38],w:-.15,o:[24,-54],r:[17,0,0],f:[-12,0,.35]})],[730,G]]}],
 slash:[
  {name:'kurzer Hieb',schnitt:true,hit:400,ende:'tief',K:[[0,G],
   [135,P({t:5.5,l:0,n:-.02,x:-1,m:[4,-51],w:-1.7,o:[18,-53]})],
   [265,P({t:7,l:-5,n:-.05,x:-2,m:[-11,-61],w:-2.4,o:[21,-54],...W,k:[.04,-.7,0]})],
   [340,P({t:6,l:2,n:0,x:3,m:[4,-62],w:-2.3,o:[16,-52],r:[17,0,-.05],f:[-12,0,.35]})],
   [400,P({t:5,l:10,n:.06,x:5,m:[36,-55],w:-.35,o:[5,-50],...V,k:[-.04,-.4,0]})],
   [445,P({t:6,l:12,n:.08,x:6,m:[34,-42],w:.6,o:[1,-49],...V,k:[-.04,0,0]})],
   [535,P({t:8,l:10,n:.07,x:5,m:[20,-34],w:1.2,o:[5,-49],r:[18,0,0],f:[-12,0,.45]})],[770,G]]},
  {name:'Rückhand aus dem Ellbogen',schnitt:true,hit:400,ende:'hoch',K:[[0,G],
   [135,P({t:6.5,l:2,n:.01,x:-1,m:[8,-36],w:1.3,o:[17,-54]})],
   [265,P({t:9,l:0,n:-.02,x:-2,m:[-8,-37],w:2.3,o:[20,-56],...W,k:[.03,-.2,.5]})],
   [342,P({t:8,l:4,n:.02,x:3,m:[9,-35],w:1.9,o:[15,-54],r:[17,0,0],f:[-12,0,.38]})],
   [400,P({t:4,l:9,n:.05,x:5,m:[36,-51],w:.05,o:[4,-50],...V,k:[-.02,-.4,0]})],
   [445,P({t:3,l:8,n:.03,x:5,m:[33,-64],w:-.85,o:[0,-48],...V,k:[.02,-.9,0]})],
   [535,P({t:3,l:4,n:0,x:4,m:[19,-68],w:-1.5,o:[4,-48],r:[16,0,0],f:[-11,0,.35],k:[.03,-.8,0]})],[770,G]]},
  {name:'Schnitt aus dem Handgelenk',schnitt:true,hit:400,ende:'vorn',K:[[0,G],
   [150,P({t:5,l:2,n:0,m:[11,-49],w:-1.1,o:[18,-53]})],
   [285,P({t:6.5,l:-1,n:-.02,x:-1,m:[3,-53],w:-1.7,o:[20,-54],r:[12,0,0],f:[-11,0,.1]})],
   [352,P({t:6,l:5,n:.02,x:3,m:[16,-54],w:-1.5,o:[16,-53],r:[17,0,0],f:[-12,0,.38]})],
   [400,P({t:5.5,l:10,n:.06,x:5,m:[37,-52],w:-.25,o:[7,-51],...V,k:[-.03,-.3,0]})],
   [435,P({t:5.5,l:10,n:.06,x:5,m:[36,-47],w:.2,o:[6,-51],...V,k:[-.03,-.3,0]})],
   [520,P({t:6,l:7,n:.04,x:4,m:[22,-43],w:.1,o:[11,-52],r:[16,0,0],f:[-11,0,.35]})],[700,G]]}],
 overhead:[
  {name:'Scheitelhieb',schnitt:true,hit:600,ende:'tief',K:[[0,G],
   [180,P({t:4,l:-1,n:-.02,x:-1,m:[16,-64],w:-1.6,o:[18,-55],k:[.02,-.4,0]})],
   [390,P({t:1,l:-7,n:-.08,x:-3,m:[4,-75],w:-2.45,o:[21,-59],r:[13,-4,-.25],f:[-12,0,0],k:[.08,-.9,-.5]})],
   [498,P({t:3,l:0,n:-.02,x:3,m:[12,-76],w:-2.5,o:[18,-57],r:[19,-1,-.1],f:[-13,0,.38],k:[.04,-.8,0]})],
   [560,P({t:5.5,l:7,n:.04,x:5,m:[25,-73],w:-1.7,o:[9,-53],...V,k:[-.02,-.4,0]})],
   [600,P({t:9,l:12,n:.1,x:6,m:[36,-54],w:-.35,o:[1,-49],...V,k:[-.08,0,0]})],
   [652,P({t:12,l:14,n:.13,x:7,m:[31,-37],w:.75,o:[-4,-47],...V,k:[-.07,.5,.5]})],
   [765,P({t:12,l:13,n:.11,x:7,m:[20,-31],w:1.15,o:[-3,-47],r:[19,0,0],f:[-12,0,.6],k:[-.02,.5,.8]})],[1060,G]]},
  // Spitze voran von oben über die Deckung
  {name:'Stoß von oben herab',hit:600,ende:'vorn',K:[[0,G],
   [190,P({t:4,l:0,n:-.01,x:-1,m:[12,-65],w:-.7,o:[18,-54]})],
   [400,P({t:1,l:-7,n:-.07,x:-3,m:[-3,-74],w:-.2,o:[22,-57],r:[14,-4,-.25],f:[-12,0,0],k:[.07,-.6,-.4]})],
   [510,P({t:2,l:1,n:-.01,x:3,m:[8,-76],w:-.12,o:[18,-55],r:[20,-1,-.1],f:[-13,0,.42],k:[.04,-.5,0]})],
   [565,P({t:5,l:8,n:.05,x:6,m:[25,-74],w:.15,o:[10,-52],...V})],
   [600,P({t:8,l:12,n:.09,x:7,m:[38,-68],w:.5,o:[3,-50],...V,k:[-.06,.1,.2]})],
   [645,P({t:10,l:13,n:.11,x:7,m:[38,-64],w:.55,o:[1,-49],...V,k:[-.07,.3,.4]})],
   [755,P({t:7,l:7,n:.05,x:5,m:[17,-56],w:0,o:[10,-51],r:[18,0,0],f:[-12,0,.45]})],[1020,G]]},
  {name:'Stampfer',schnitt:true,hit:600,ende:'tief',K:[[0,G],
   [175,P({t:7,l:1,n:0,x:-2,m:[17,-59],w:-1.3,o:[17,-54],r:[9,0,0]})],
   [385,P({t:0,l:-6,n:-.09,x:-3,m:[5,-75],w:-2.2,o:[21,-61],r:[14,-9,-.3],f:[-11,0,0],k:[.09,-.9,-.5]})],
   [493,P({t:0,l:0,n:-.03,x:4,m:[13,-76],w:-2.4,o:[18,-58],r:[21,-6,-.2],f:[-12,0,.45],k:[.05,-.8,0]})],
   [560,P({t:5.5,l:7,n:.04,x:7,m:[25,-73],w:-1.7,o:[9,-54],r:[22,0,0],f:[-12,0,.65],k:[-.02,-.4,0]})],
   [600,P({t:11,l:12,n:.1,x:8,m:[36,-53],w:-.3,o:[2,-50],r:[22,0,0],f:[-13,0,.8],k:[-.08,0,0]})],
   [655,P({t:13,l:13,n:.12,x:8,m:[31,-36],w:.75,o:[-2,-48],r:[22,0,0],f:[-13,0,.8],k:[-.06,.5,.7]})],
   [780,P({t:11,l:11,n:.09,x:7,m:[20,-33],w:.9,o:[1,-49],r:[21,0,0],f:[-12,0,.6],k:[0,.4,.6]})],[1060,G]]}],
 spin:[
  {name:'Wirbel in Schulterhöhe',schnitt:true,hit:400,ende:'vorn',dreh:[100,390],K:[[0,G],
   [100,P({t:6,l:1,n:0,m:[3,-46],w:-2,o:[17,-52],r:[9,0,0],f:[-8,0,.05]})],
   [212,P({t:7,l:0,n:-.01,x:1,m:[-12,-49],w:-2.8,o:[15,-52],r:[8,0,0],f:[-7,-2,.2]})],
   [310,P({t:6,l:2,n:.01,x:3,m:[-8,-53],w:-2.8,o:[13,-51],r:[12,-2,-.1],f:[-9,0,.38]})],
   [365,P({t:5,l:6,n:.03,x:5,m:[15,-60],w:-1.8,o:[8,-50],r:[17,0,0],f:[-11,0,.48]})],
   [400,P({t:5.5,l:10,n:.06,x:6,m:[36,-54],w:-.28,o:[1,-49],r:[18,0,0],f:[-12,0,.6],k:[-.03,0,0]})],
   [445,P({t:6,l:11,n:.07,x:6,m:[35,-46],w:.4,o:[-4,-48],r:[18,0,0],f:[-12,0,.6],k:[-.03,0,0]})],
   [550,P({t:6.5,l:8,n:.05,x:5,m:[24,-41],w:.55,o:[0,-49],r:[17,0,0],f:[-11,0,.45]})],[830,G]]},
  // Aus der Drehung mit der Spitze voran
  {name:'Drehstich',hit:400,ende:'vorn',dreh:[95,380],K:[[0,G],
   [95,P({t:7,l:1,n:0,m:[5,-43],w:-.4,o:[17,-53],r:[9,0,0],f:[-8,0,.05]})],
   [210,P({t:9,l:-1,n:-.01,x:1,m:[-9,-43],w:-.15,o:[16,-53],r:[8,0,0],f:[-7,-2,.2]})],
   [308,P({t:9,l:1,n:.01,x:3,m:[-9,-43],w:-.08,o:[14,-53],r:[14,-1,-.1],f:[-10,0,.42]})],
   [363,P({t:8,l:7,n:.04,x:5,m:[12,-46],w:-.02,o:[10,-52],r:[18,0,0],f:[-12,0,.55]})],
   [400,P({t:7,l:12,n:.07,x:7,m:[40,-49],w:0,o:[3,-51],...V,k:[-.05,-.2,0]})],
   [440,P({t:7,l:12,n:.08,x:7,m:[40,-49],w:0,o:[1,-50],...V,k:[-.05,-.2,0]})],
   [540,P({t:7,l:6,n:.03,x:4,m:[15,-44],w:-.2,o:[10,-52],r:[17,0,0],f:[-12,0,.4]})],[800,G]]},
  {name:'fallender Wirbel',schnitt:true,hit:400,ende:'tief',dreh:[95,374],K:[[0,G],
   [95,P({t:6.5,l:0,n:-.01,m:[4,-52],w:-1.9,o:[18,-53],r:[9,0,0],f:[-8,0,.05]})],
   [205,P({t:3.5,l:-3,n:-.03,x:1,m:[-12,-60],w:-2.6,o:[16,-54],r:[8,0,0],f:[-7,-3,.25],k:[.03,-.4,0]})],
   [305,P({t:2.5,l:0,n:-.01,x:3,m:[-7,-68],w:-2.6,o:[14,-53],r:[13,-4,-.2],f:[-9,0,.45],k:[.03,-.8,0]})],
   [362,P({t:4.5,l:7,n:.03,x:5,m:[19,-72],w:-1.75,o:[8,-51],r:[18,0,0],f:[-12,0,.55],k:[-.01,-.4,0]})],
   [400,P({t:7,l:11,n:.08,x:6,m:[36,-54],w:-.35,o:[1,-49],...V,k:[-.05,0,0]})],
   [452,P({t:9,l:13,n:.1,x:7,m:[31,-38],w:.75,o:[-5,-48],...V,k:[-.04,.4,.4]})],
   [560,P({t:9,l:11,n:.08,x:6,m:[21,-33],w:1.1,o:[-1,-48],r:[18,0,0],f:[-11,0,.5],k:[0,.4,.5]})],[840,G]]}]}};
const WAFFEN={dagger:1,short:1};

// ══════ Dieselben Schlüsselbilder für jede Stufe ══════ (Regler aus koennen.js, Tabelle im Fahrplan)
const OHNE={stufe:6,s:5/9,b:4/9,ausholen:.94,verrat:1,kraft:.84,fuss:.66,nach:1.02,zurueck:.96,offen:.38},regler=l=>N.koennen?N.koennen.regler(l):OHNE;
const MERK=new WeakMap(),deckel=(x,ab,max)=>x<=ab?x:ab+(max-ab)*(1-Math.exp(-(x-ab)/(max-ab)));
function setze(p,D,g){const o={},plus=(k,w)=>Array.isArray(D[k])?D[k].map((v,i)=>v+(p[k][i]-G[k][i])*w):D[k]+(p[k]-G[k])*w;for(const k of['t','l','n','x','k'])o[k]=plus(k,g.koerper);for(const k of['r','f'])o[k]=plus(k,1);
 o.m=[zw(D.m[0],p.m[0],g.hand),zw(D.m[1],p.m[1],g.hand)];o.w=zw(D.w,p.w,g.klinge??g.hand);o.o=[zw(D.o[0],p.o[0],g.frei),zw(D.o[1],p.o[1],g.frei)];return o}
function forme(S,id,stufe){let m=MERK.get(S);if(!m)MERK.set(S,m={});if(m[stufe])return m[stufe];const r=regler(stufe),D=wache(id,S.um,stufe),{K,hit}=S,letzt=K[K.length-1][0]-hit,R=[[0,D]],off=r.offen,frei=S.greift?1:.85,ab=S.greift?.25:1;
 const Z=ms=>Math.min(hit*Math.pow(ms/hit,1/zw(1,r.verrat,.7)),hit-(hit-ms)*.55);
 for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],d=ms-hit;let o,T;
  if(d<0){// Ausholen: der Tölpel weit und früh, die Legende nur ein Zucken. Kurz vor dem Treffer sind alle auf derselben Bahn
   const u=ms/hit,e=1-u**5;T=S.dreh?ms:Z(ms);o=setze(p,D,{koerper:1+(r.ausholen-1)*e,hand:1+(kl(r.ausholen,.74,1.08)-1)*e,klinge:1+(kl(r.ausholen,.8,1.05)-1)*e,frei});o.o=[o.o[0]-9*off*u*ab,o.o[1]+8*off*u*ab]}
  else if(!d){T=hit;o=setze(p,D,{koerper:r.kraft,hand:1,frei});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));o.o=[o.o[0]-9*off*ab,o.o[1]+8*off*ab]}
  else{const v=sanft(d/160),b=Math.sin(Math.PI*kl(d/letzt,0,1)**.7);T=hit+d*zw(1,r.zurueck,v);o=setze(p,D,{koerper:zw(r.kraft,r.nach,v),hand:1-.35*r.s*v,klinge:1-.45*r.s*v,frei});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));
   // Der Anfänger stolpert dem kurzen Schlag nach und steht dem Gegner ohne Deckung vor der Nase
   o.x+=4*off*b;o.l=deckel(o.l+3.5*off*b,12,17);o.n=deckel(o.n+.045*off*b,.1,.16);o.t=deckel(o.t+2*off*b,11,15);o.r=[o.r[0]+5*off*b,o.r[1],o.r[2]];o.o=[o.o[0]-9*off*b*ab,o.o[1]+5*off*b*ab]}
  if(d>0)o.m[0]=Math.max(o.m[0],o.l+10);      // die Hand bleibt vor der Schulter, sonst steckt der Arm im Körper
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 R.push([hit+letzt*r.zurueck,D]);return m[stufe]=R}

// ══════ Griff und Ausführung ══════ eigener Darstellungszufall, fest je Schlag
const stufe=z=>z.koennen?z.koennen.stufe:6,eigen=z=>z.koennen?z.koennen.eigen:6,links=z=>z.w.hand==='l',fuehrt=z=>!!WAFFEN[z.w.id]&&!z.w.twoHand&&!z.w.ammo;
const meuchler=a=>!!a.g&&a.g.role==='Assassine',GRIFF=new WeakMap(),LETZTE=new WeakMap();
// Womit er beginnt: Assassinen meist umgekehrt, die anderen selten, unter Stufe 4 niemand
function umgekehrt(z){if(z.w.id!=='dagger')return false;if(N.kurz.griff!=null)return!!N.kurz.griff;let g=GRIFF.get(z.a);if(g===undefined)GRIFF.set(z.a,g=eigen(z)>3&&z.wurf(77)<(meuchler(z.a)?.7:.25));return g}
const ziel=a=>{const id=a.target==null?null:a.target.id||a.target;return id==null?null:M.s.battle.actors.find(x=>x.id===id)};
// Steht er im Rücken des Gegners?
const imRuecken=a=>{const v=ziel(a);if(!v)return false;const d=Math.atan2(a.y-v.y,a.x-v.x)-(v.a||0);return Math.cos(d)<-.35};
// Nur zu zweit wird gepackt: Steht ein Dritter dicht dabei, läge die Hand zwischen drei Körpern, und die Reihenfolge ginge nicht mehr auf
const zuZweit=a=>{const v=ziel(a),k=(a.renderScale||1)*78;return!!v&&!M.s.battle.actors.some(x=>x!==a&&x!==v&&[a,v].some(q=>Math.abs(x.x-q.x)<k&&Math.abs(x.y-q.y)<k*.65))};
const freieHand=z=>!z.fs27a&&!links(z)&&z.arm.l&&!M.usableShield?.(z.a);
function wahl(z){const s=z.schlag,L=SCHLAG[z.w.id][s.art],q=LETZTE.get(z.a);if(q&&q.nr===s.nr&&q.art===s.art&&q.id===z.w.id&&Math.abs(q.tT-s.tT)<.5)return q.S;
 const n=N.kurz.nur;let S;if(n!=null)S=L[n];else{const um=umgekehrt(z),l=eigen(z),hand=freieHand(z)&&z.abstand<64&&zuZweit(z.a),rueck=meuchler(z.a)&&imRuecken(z.a),vor=q&&s.t0-q.tT<1&&s.t0>=q.tT?q.S:null;let summe=0;
  // Gewicht je Ausführung: gleicher Griff lieber, Festhalten nur nah und mit freier Hand, nie zweimal dieselbe, und wo die Klinge zuletzt endete, beginnt der nächste Schlag
  const G=L.map(x=>{let g=1;if(!!x.um!==um)g*=l<4&&L.some(y=>!!y.um===um)?0:zw(.15,.6,(l-1)/9);if(x.greift)g*=hand?rueck?5:2.2:.12;if(rueck&&x.um)g*=1.8;if(x===vor)g*=.06;if(vor&&vor.ende===x.ende&&x.ende!=='vorn')g*=.4;summe+=g;return g});
  let w=z.wurf(s.nr*7+3)*summe,i=0;while(i<L.length-1&&(w-=G[i])>=0)i++;S=L[i]}
 GRIFF.set(z.a,!!S.um);LETZTE.set(z.a,{nr:s.nr,art:s.art,id:z.w.id,tT:s.tT,S,packt:!!S.greift&&zuZweit(z.a)});return S}

// ══════ Die freie Hand hält den Gegner am Arm fest ══════ nur im Bild, seine Bewegung bleibt seine
function halte(z,p,S,ms){if(!S.greift||!freieHand(z)||!LETZTE.get(z.a)?.packt)return;const d=ms-S.hit,k0=sanft((d-S.greift[0])/70)*(1-sanft((d-S.greift[1])/90));p.s=14*k0;if(k0<=0)return;const v=ziel(z.a),B=N.kern.von(z.a);let k=0;
 if(v&&!v.down&&!(v.g&&v.g.dead)&&!(v.fallTimer>0)&&B&&B.c&&B.nun.gut&&B.L!==undefined){// der Kern nimmt Vorlage und Hände gleich noch zurück, wenn der Gegner nah steht (enger), das wird hier vorweggenommen
  // Zum Packen geht er selbst heran
  const eng=B.nun.eng||0;p.l+=12*eng*k0;p.x+=11*eng*k0;const l1=eng>0?(p.l>0?p.l*(1-.85*eng)-3.5*eng:p.l-3.5*eng):p.l,rx=l1-9+p.s*(B.dr||1);let q=null,e=99;
  for(const t of['rfa','rua','lfa']){const h=v.g.body&&v.g.body[t];if(h&&h.missing)continue;const g=stelle(v,t);if(!g)continue;const x=B.vonBoden((g.x-B.c.X)/B.c.sx,(g.y-B.c.Y)/B.c.sy),d=Math.hypot(x[0]-rx,x[1]+49);if(d<e){e=d;q=x}}
  if(q){k=k0*sanft((38-e)/7)*(q[0]>rx+4?1:0);if(k>0)p.o=[zw(p.o[0],q[0]+p.l-l1,k),zw(p.o[1],q[1],k)]}}
 // Reicht sie nicht, hebt er sie vor die Kehle
 const r=k0-k;if(r>0)p.o=[zw(p.o[0],p.l+17,r),zw(p.o[1],-57,r)];if(k>.02||p.o[0]>p.l+12)p.vorn=true}

// ══════ Anmelden ══════
const schleicht=z=>meuchler(z.a)&&(z.a.state==='flank'||z.a.flankTimer>0)&&!z.schlag;
zug('kurz-wache',{rang:0,weich:.2,lauf:true,ellbogen:true,gilt:z=>fuehrt(z)&&z.a.target!=null&&!z.a.surrendered&&z.abstand<(schleicht(z)?320:150)?{key:(umgekehrt(z)?2:1)+(schleicht(z)?10:0),links:links(z)}:false,
 haltung:z=>{const l=eigen(z),r=regler(l),um=umgekehrt(z),D=wache(z.w.id,um,l),v=z.wurf(1)*6,p=federn(z.t,v,{takt:zw(1.75,1.05,r.s),stark:zw(1.15,.55,r.s),basis:D}),u=z.t*zw(3.6,2.2,r.s)+v;
  p.w=D.w+Math.sin(u)*zw(.13,.05,r.s);
  // Die freie Hand tastet nach dem Gegner, der Könner zuckt ab und zu mit der Klinge vor
  if(!z.fs27a){p.o=[p.o[0]+Math.sin(u*.6+1)*zw(1,2.4,r.s),p.o[1]+Math.cos(u*.45)*zw(1,1.6,r.s)]}
  const zuck=Math.max(0,Math.sin(z.t*.9+v*2))**24*r.s;p.m=[p.m[0]+5*zuck,p.m[1]-zuck];
  if(schleicht(z)){const g=zw(.55,1,r.s);p.t+=6*g;p.l+=5*g;p.n+=.03*g;p.k=[p.k[0]-.05*g,p.k[1]+.8*g,p.k[2]+2*g];p.m=um?[zw(p.m[0],13,g),zw(p.m[1],-46,g)]:[zw(p.m[0],10,g),zw(p.m[1],-39,g)];p.w=um?zw(p.w,2.5,g):zw(p.w,.12,g);p.o=[zw(p.o[0],26,g),zw(p.o[1],-52,g)]}
  // Steht der Gegner sehr nah, nimmt er die Klinge zurück, dann stellt er sie steiler: sie steckt nie schon vor dem Stich in ihm
  if(!um){const T=N.kern.spitze(z.w),max=z.abstand-13-(p.x||0),v=p.m[0]+Math.cos(p.w)*T-max;if(v>0){p.m[0]-=Math.min(v,Math.max(0,p.m[0]-7));const c=(max-p.m[0])/T;if(Math.cos(p.w)>c)p.w=-Math.max(Math.acos(kl(c,.15,1)),-p.w)}}
  else p.m[0]=Math.min(p.m[0],Math.max(13,z.abstand-24));
  return p}});
zug('kurz-schlag',{rang:20,weich:.12,lauf:true,ellbogen:true,bremst:true,zielt:.075/* sonst sackte die Hand beim Schnitt schon vor dem Treffer unter die kurze Klinge */,schneide:z=>!!wahl(z).schnitt,stich:z=>!wahl(z).schnitt,steckt:z=>wahl(z).schnitt?null:{bis:zw(.085,.025,regler(stufe(z)).s),weg:.06},
 gilt:z=>{const s=z.schlag;if(!fuehrt(z)||!s||!SCHLAG[z.w.id][s.art])return false;const S=wahl(z),K=forme(S,z.w.id,stufe(z));return s.nach*1000>K[K.length-1][0]-S.hit?false:{key:s.nr,links:links(z)}},
 haltung:z=>{const s=z.schlag,S=wahl(z),ms=schlagzeit(s,S.hit),p=kurve(forme(S,z.w.id,stufe(z)),ms),u=ms<S.hit?sanft((ms/S.hit-.55)/.42):1-sanft((ms-S.hit-30)/230),kurz=z.w.id==='dagger'?1:.6;
  // Weit weg: der Ausfallschritt geht tiefer. Sehr nah: Hüfte und Schulter bleiben zurück, der Stich kommt aus dem Ellbogen
  if(z.abstand<200){const weit=kl((z.abstand-60)/22,0,1)*u*kurz;p.x+=6*weit;p.l+=2*weit;p.t+=2.5*weit;p.r=[p.r[0]+6*weit,p.r[1],p.r[2]]}
  {const nah=kl((60-z.abstand)/26,0,1)*(S.greift?.4:1)*(ms<S.hit?sanft(ms/S.hit*1.5):1-sanft((ms-S.hit)/320));p.x-=6*nah;p.l-=6*nah;p.n-=.04*nah}
  if(ms>S.hit){const nah=kl((70-z.abstand)/26,0,1),v=sanft((ms-S.hit)/100),g=(w,max)=>w>max?w-(w-max)*nah*v:w;p.l=g(p.l,7);p.x=g(p.x,2);p.n=g(p.n,.035)}
  // Die Hand bleibt eine Klingenlänge vor dem Gegner, sonst stünde der Dolch beim Stich steil nach unten
  if(!S.schnitt&&z.abstand<200){const max=z.abstand-11-N.kern.spitze(z.w)*(S.um?.6:.95)-p.x,v=p.m[0]-max;if(v>0)p.m[0]-=Math.min(v,Math.max(0,p.m[0]-p.l-8))*u}
  halte(z,p,S,ms);return p},
 wende:(a,s)=>{const q=LETZTE.get(a),S=q&&s.art==='spin'&&q.S;if(!S||!S.dreh||s.nach>0)return 0;const u=kl((schlagzeit(s,S.hit)-S.dreh[0])/(S.dreh[1]-S.dreh[0]),0,1);return u*u*(3-2*u)*.45+u**1.5*.55}});
N.kurz={SCHLAG,WAFFEN,forme,wache:(id,l,um)=>wache(id,um,l),
 // Grundhaltung mit dem Griff, den er gerade hat (für schild.js, parade.js, schritt.js)
 wacheVon:z=>wache(z.w.id,umgekehrt(z),eigen(z)),umgekehrt,wahl:a=>LETZTE.get(a)?.S||null,nur:null,griff:null};
})();
