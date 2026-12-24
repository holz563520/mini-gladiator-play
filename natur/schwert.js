// WAS DIE DATEI TUT: FS20 (NATUERLICH_FAHRPLAN.md): Gladius und Langschwert, das Muster für alle Waffen. Hieb, Stich, Überkopfschlag und Drehschlag, je drei Ausführungen, Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs20=0.
// Kraft kommt aus dem Boden: erst drückt der hintere Fuß, dann geht die Hüfte vor, dann die Schulter, dann die Hand, zuletzt kommt die Klinge. Darum hinkt der Winkel w in jedem Schlüsselbild der Hand hinterher und überholt sie erst nach dem Treffer.
// Getroffen wird beim Stich mit der Spitze, sonst mit der Schneide (schneide:true, rechnet kern.js). Beim Drehschlag dreht sich der Mann wirklich um sich selbst (wende, kern.js und arena.js), man sieht dabei kurz seinen Rücken.
// Schläge gehen ineinander über: Endet ein Hieb unten, kommt der nächste von unten herauf, und umgekehrt (folge). Den Übergang aus der laufenden Haltung macht der Kern.
// Für die anderen Waffen (FS21 bis FS26): M.natur.schwert.forme formt Schlüsselbilder mit Waffe je Stufe, M.natur.schwert.wache ist die Grundhaltung. Vorlage: SCHLAG = {art: [{hit, K, ende hoch|tief|vorn, dreh?}, …]}.
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.schwert)return;const{mische,kurve,schlagzeit,federn,zug}=N.kern;
const WAFFEN={gladius:1,long:1},TAU=Math.PI*2,kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};

// ══════ Grundhaltung ══════ w = Winkel der Klinge: 0 nach vorn, negativ nach oben, ±π nach hinten
const G={t:3,l:3,n:0,x:0,r:[10,0,0],f:[-10,0,.05],m:[17,-44],o:[13,-51],k:[0,0,0],w:-.72},P=o=>Object.assign({},G,o);
// Tölpel: schmal und steif, Klinge hängt weit vorn herum. Legende: breit und tief, Hand an der Hüfte, Klinge zeigt auf das Gesicht des Gegners
const TOELPEL=P({t:1,l:5,n:.03,r:[6,0,0],f:[-6,0,0],m:[22,-40],o:[5,-42],k:[.05,1.4,.8],w:-.3}),LEGENDE=P({t:5,l:3,n:.015,r:[12,0,0],f:[-12,0,.12],m:[15,-43],o:[17,-54],k:[-.02,-.3,.6],w:-.62}),WACHE=[];
const wache=l=>WACHE[l]||(WACHE[l]=(s=>s<.5?mische(TOELPEL,G,s*2):mische(G,LEGENDE,s*2-1))((l-1)/9));

// ══════ Schlüsselbilder: [ms, Haltung], Treffer bei hit ══════
const SCHLAG={
 slash:[
  // Von der Schulter schräg herab, läuft unten aus
  {name:'Schulterhieb',hit:400,ende:'tief',K:[[0,G],
   [130,P({t:5,l:-2,n:-.03,x:-1,m:[0,-49],w:-1.9,o:[18,-53],r:[11,0,0],k:[.02,-.6,0]})],
   [245,P({t:7,l:-7,n:-.07,x:-3,m:[-19,-62],w:-2.7,o:[21,-54],r:[12,-2,-.15],f:[-12,0,0],k:[.05,-1,0]})],
   [325,P({t:6,l:0,n:-.01,x:2,m:[-8,-60],w:-2.8,o:[17,-52],r:[17,0,-.05],f:[-12,0,.3],k:[.02,-1,0]})],
   [368,P({t:4,l:6,n:.03,x:4,m:[17,-67],w:-1.85,o:[10,-50],r:[17,0,0],f:[-12,0,.45],k:[-.02,-1,0]})],
   [400,P({t:5,l:9,n:.06,x:4,m:[32,-57],w:-.4,o:[4,-49],r:[17,0,0],f:[-12,0,.55],k:[-.04,-.5,0]})],
   [450,P({t:6,l:12,n:.09,x:5,m:[31,-41],w:.7,o:[0,-48],r:[17,0,0],f:[-12,0,.6],k:[-.04,0,0]})],
   [550,P({t:8,l:12,n:.1,x:5,m:[19,-31],w:1.6,o:[-2,-47],r:[17,0,0],f:[-11,0,.5],k:[0,.5,.4]})],
   [720,P({t:6,l:7,n:.04,x:3,m:[14,-34],w:.9,o:[7,-49],r:[14,0,0],f:[-10,0,.2]})],[920,G]]},
  // Rückhand von unten herauf, endet hoch über der Schulter
  {name:'Rückhand von unten',hit:400,ende:'hoch',K:[[0,G],
   [130,P({t:6,l:2,n:.01,x:-1,m:[6,-35],w:1.7,o:[17,-54],r:[11,0,0],k:[.02,0,0]})],
   [250,P({t:9,l:-1,n:-.03,x:-3,m:[-12,-35],w:2.6,o:[21,-56],r:[12,0,0],f:[-12,0,.05],k:[.04,-.5,.5]})],
   [335,P({t:8,l:3,n:.01,x:2,m:[4,-31],w:2.2,o:[15,-54],r:[16,0,0],f:[-12,0,.35]})],
   [372,P({t:6,l:6,n:.03,x:4,m:[21,-36],w:1.1,o:[8,-51],r:[16,0,0],f:[-12,0,.45]})],
   [400,P({t:3,l:8,n:.04,x:4,m:[32,-51],w:.05,o:[2,-49],r:[16,0,0],f:[-12,0,.55],k:[-.02,-.5,0]})],
   [450,P({t:2,l:7,n:.02,x:4,m:[30,-66],w:-.95,o:[-3,-47],r:[16,0,0],f:[-12,0,.55],k:[.02,-1,0]})],
   [550,P({t:2,l:3,n:-.02,x:3,m:[17,-73],w:-1.75,o:[-3,-46],r:[15,0,0],f:[-11,0,.35],k:[.04,-1,0]})],
   [720,P({t:3,l:3,n:0,x:2,m:[17,-58],w:-1.4,o:[8,-49],r:[13,0,0],f:[-10,0,.15]})],[920,G]]},
  // Kurz aus Hüfte und Handgelenk, vorn abgefangen
  {name:'kurzer Hieb',hit:400,ende:'vorn',K:[[0,G],
   [140,P({t:5,l:0,n:-.01,m:[8,-50],w:-1.5,o:[17,-53],r:[10,0,0]})],
   [270,P({t:7,l:-4,n:-.04,x:-2,m:[-4,-57],w:-2.25,o:[19,-54],r:[11,0,0],f:[-11,0,.05],k:[.03,-.5,0]})],
   [350,P({t:6,l:3,n:.01,x:3,m:[10,-57],w:-2.1,o:[14,-52],r:[15,0,0],f:[-11,0,.35]})],
   [400,P({t:4,l:8,n:.05,x:4,m:[32,-53],w:-.3,o:[6,-50],r:[15,0,0],f:[-11,0,.5],k:[-.03,-.5,0]})],
   [445,P({t:4,l:9,n:.06,x:4,m:[33,-46],w:.35,o:[5,-49],r:[15,0,0],f:[-11,0,.5],k:[-.03,-.5,0]})],
   [550,P({t:5,l:7,n:.04,x:3,m:[24,-42],w:.25,o:[8,-50],r:[14,0,0],f:[-11,0,.35]})],[800,G]]}],
 thrust:[
  {name:'Stich aus der Hüfte',hit:400,ende:'vorn',K:[[0,G],
   [130,P({t:6,l:0,n:0,x:-1,m:[1,-42],w:-.2,o:[18,-53],r:[10,0,0]})],
   [270,P({t:9,l:-6,n:-.05,x:-3,m:[-16,-42],w:-.05,o:[21,-55],r:[12,-1,-.1],f:[-12,0,0],k:[.03,0,0]})],
   [345,P({t:8,l:2,n:0,x:4,m:[-4,-44],w:-.04,o:[15,-54],r:[19,-1,-.05],f:[-13,0,.4]})],
   [400,P({t:6,l:11,n:.07,x:6,m:[38,-49],w:0,o:[-1,-49],r:[19,0,0],f:[-13,0,.65],k:[-.05,-.5,0]})],
   [440,P({t:6,l:12,n:.08,x:7,m:[39,-49],w:0,o:[-2,-49],r:[19,0,0],f:[-13,0,.65],k:[-.05,-.5,0]})],
   [540,P({t:7,l:5,n:.03,x:4,m:[13,-44],w:-.08,o:[9,-51],r:[17,0,0],f:[-12,0,.35]})],[780,G]]},
  // Über den Schildrand von oben herab
  {name:'hoher Stich',hit:400,ende:'vorn',K:[[0,G],
   [130,P({t:4,l:0,n:-.01,m:[1,-51],w:-.4,o:[17,-52],r:[10,0,0]})],
   [270,P({t:4,l:-7,n:-.06,x:-2,m:[-17,-63],w:.08,o:[21,-53],r:[12,-2,-.15],f:[-12,0,0],k:[.05,-.5,0]})],
   [345,P({t:4,l:2,n:0,x:3,m:[-2,-58],w:.14,o:[15,-51],r:[17,0,0],f:[-12,0,.35]})],
   [400,P({t:4,l:10,n:.07,x:5,m:[36,-60],w:.18,o:[1,-48],r:[17,0,0],f:[-12,0,.6],k:[-.05,-.5,0]})],
   [440,P({t:4,l:11,n:.08,x:6,m:[37,-59],w:.2,o:[0,-48],r:[17,0,0],f:[-12,0,.6],k:[-.05,-.5,0]})],
   [550,P({t:5,l:5,n:.02,x:3,m:[13,-54],w:-.1,o:[9,-50],r:[15,0,0],f:[-11,0,.3]})],[790,G]]},
  // Tief geduckt unter der Deckung hindurch nach oben
  {name:'Stich von unten',hit:400,ende:'tief',K:[[0,G],
   [130,P({t:8,l:4,n:.02,m:[3,-37],w:.1,o:[18,-56],r:[12,0,0],k:[-.02,.5,1]})],
   [270,P({t:13,l:0,n:0,x:-2,m:[-14,-35],w:-.1,o:[21,-59],r:[15,0,0],f:[-13,0,.15],k:[-.04,.5,2]})],
   [345,P({t:13,l:5,n:.02,x:3,m:[-2,-35],w:-.25,o:[16,-57],r:[19,0,0],f:[-13,0,.45],k:[-.05,.5,1]})],
   [400,P({t:9,l:12,n:.07,x:6,m:[37,-46],w:-.3,o:[2,-51],r:[19,0,0],f:[-13,0,.7],k:[-.08,-.5,0]})],
   [440,P({t:8,l:12,n:.07,x:7,m:[38,-48],w:-.34,o:[1,-51],r:[19,0,0],f:[-13,0,.7],k:[-.08,-.5,0]})],
   [550,P({t:9,l:6,n:.03,x:4,m:[14,-38],w:-.1,o:[10,-52],r:[17,0,0],f:[-12,0,.35]})],[800,G]]}],
 overhead:[
  {name:'Scheitelhieb',hit:600,ende:'tief',K:[[0,G],
   [180,P({t:4,l:-2,n:-.02,x:-1,m:[17,-65],w:-1.6,o:[18,-55],r:[11,0,0],k:[.03,-.5,0]})],
   [390,P({t:1,l:-8,n:-.09,x:-4,m:[5,-76],w:-2.55,o:[21,-60],r:[13,-4,-.25],f:[-12,0,0],k:[.09,-1,-.5]})],
   [495,P({t:3,l:-1,n:-.03,x:2,m:[12,-76],w:-2.7,o:[18,-57],r:[19,-1,-.1],f:[-13,0,.35],k:[.05,-1,0]})],
   [560,P({t:5,l:7,n:.04,x:5,m:[22,-73],w:-1.9,o:[8,-52],r:[19,0,0],f:[-13,0,.55],k:[-.02,-.5,0]})],
   [600,P({t:9,l:12,n:.1,x:6,m:[33,-53],w:-.35,o:[-2,-48],r:[19,0,0],f:[-13,0,.7],k:[-.08,0,0]})],
   [655,P({t:12,l:15,n:.13,x:7,m:[28,-34],w:.85,o:[-8,-46],r:[19,0,0],f:[-13,0,.75],k:[-.08,.5,.5]})],
   [770,P({t:13,l:15,n:.13,x:7,m:[20,-28],w:1.35,o:[-9,-46],r:[19,0,0],f:[-12,0,.7],k:[-.02,.5,1]})],
   [980,P({t:8,l:8,n:.05,x:4,m:[14,-34],w:.6,o:[4,-49],r:[16,0,0],f:[-11,0,.3]})],[1230,G]]},
  // Der vordere Fuß stampft auf, das Gewicht fällt in den Schlag
  {name:'Stampfer',hit:600,ende:'tief',K:[[0,G],
   [170,P({t:7,l:1,n:0,x:-2,m:[18,-60],w:-1.35,o:[17,-54],r:[9,0,0]})],
   [380,P({t:0,l:-7,n:-.1,x:-3,m:[5,-76],w:-2.35,o:[21,-62],r:[14,-9,-.3],f:[-11,0,0],k:[.1,-1,-.5]})],
   [490,P({t:-1,l:-1,n:-.04,x:4,m:[12,-76],w:-2.6,o:[18,-59],r:[21,-6,-.2],f:[-12,0,.45],k:[.05,-1,0]})],
   [558,P({t:5,l:7,n:.04,x:7,m:[22,-73],w:-1.85,o:[8,-53],r:[22,0,0],f:[-12,0,.65],k:[-.02,-.5,0]})],
   [600,P({t:11,l:12,n:.1,x:8,m:[33,-52],w:-.3,o:[-1,-49],r:[22,0,0],f:[-13,0,.8],k:[-.08,0,0]})],
   [660,P({t:14,l:14,n:.13,x:9,m:[28,-33],w:.8,o:[-6,-47],r:[22,0,0],f:[-13,0,.8],k:[-.06,.5,.8]})],
   [790,P({t:12,l:12,n:.1,x:8,m:[20,-31],w:1.05,o:[-4,-47],r:[22,0,0],f:[-12,0,.6],k:[0,.5,.6]})],
   [990,P({t:7,l:7,n:.04,x:4,m:[15,-37],w:.3,o:[6,-50],r:[17,0,0],f:[-11,0,.3]})],[1230,G]]},
  // Die Klinge zieht erst unten herum nach hinten und kommt mit dem ganzen Kreis über den Kopf
  {name:'Kreishieb',hit:600,ende:'tief',K:[[0,G],
   [150,P({t:6,l:3,n:.01,x:0,m:[15,-35],w:1.1,o:[16,-54],r:[10,0,0]})],
   [290,P({t:7,l:-3,n:-.03,x:-2,m:[-9,-32],w:2.4,o:[20,-56],r:[11,0,0],f:[-12,0,0],k:[.03,0,0]})],
   [410,P({t:4,l:-8,n:-.08,x:-4,m:[-23,-52],w:3.25,o:[21,-58],r:[13,-3,-.2],f:[-12,0,0],k:[.07,-.5,0]})],
   [462,P({t:3,l:-6,n:-.06,x:-1,m:[-19,-68],w:3.45,o:[19,-57],r:[17,-2,-.1],f:[-13,0,.15],k:[.06,-1,0]})],
   [512,P({t:3,l:0,n:-.03,x:2,m:[8,-77],w:3.7,o:[17,-56],r:[19,0,-.05],f:[-13,0,.35],k:[.04,-1,0]})],
   [562,P({t:5,l:7,n:.04,x:5,m:[21,-73],w:4.45,o:[8,-52],r:[19,0,0],f:[-13,0,.55],k:[-.02,-.5,0]})],
   [600,P({t:9,l:12,n:.1,x:6,m:[33,-53],w:TAU-.35,o:[-2,-48],r:[19,0,0],f:[-13,0,.7],k:[-.08,0,0]})],
   [655,P({t:12,l:14,n:.12,x:7,m:[28,-34],w:TAU+.8,o:[-7,-46],r:[19,0,0],f:[-13,0,.7],k:[-.06,.5,.5]})],
   [780,P({t:11,l:13,n:.1,x:7,m:[17,-29],w:TAU+1.55,o:[-7,-46],r:[19,0,0],f:[-12,0,.6],k:[0,.5,.8]})],
   [990,P({t:7,l:7,n:.04,x:4,m:[14,-35],w:TAU+.5,o:[5,-49],r:[16,0,0],f:[-11,0,.3]})],[1230,P({w:G.w+TAU})]]}],
 // dreh: [von, bis] Millisekunden, in denen er sich einmal um sich selbst dreht. Die Klinge schleppt hinterher und kommt zuletzt herum
 spin:[
  {name:'Wirbel in Schulterhöhe',hit:400,ende:'vorn',dreh:[105,392],K:[[0,G],
   [105,P({t:6,l:0,n:-.01,x:0,m:[-1,-46],w:-2.2,o:[18,-51],r:[9,0,0],f:[-8,0,.05],k:[.02,0,0]})],
   [215,P({t:7,l:-1,n:-.02,x:1,m:[-17,-48],w:-2.95,o:[16,-51],r:[8,0,0],f:[-7,-2,.2]})],
   [310,P({t:6,l:1,n:0,x:3,m:[-14,-51],w:-2.95,o:[13,-51],r:[12,-2,-.1],f:[-9,0,.35]})],
   [365,P({t:5,l:5,n:.03,x:4,m:[10,-59],w:-1.9,o:[8,-50],r:[16,0,0],f:[-11,0,.45]})],
   [400,P({t:5,l:9,n:.05,x:5,m:[33,-54],w:-.3,o:[0,-49],r:[17,0,0],f:[-12,0,.55],k:[-.03,0,0]})],
   [450,P({t:6,l:11,n:.07,x:6,m:[33,-46],w:.45,o:[-6,-48],r:[17,0,0],f:[-12,0,.6],k:[-.03,0,0]})],
   [560,P({t:7,l:9,n:.06,x:6,m:[25,-39],w:.85,o:[-6,-47],r:[17,0,0],f:[-11,0,.45]})],
   [740,P({t:5,l:6,n:.03,x:3,m:[18,-40],w:.2,o:[6,-50],r:[14,0,0],f:[-10,0,.2]})],[960,G]]},
  // Tief in den Knien
  {name:'tiefer Wirbel',hit:400,ende:'hoch',dreh:[105,390],K:[[0,G],
   [105,P({t:10,l:2,n:0,x:0,m:[0,-38],w:2.3,o:[17,-54],r:[10,0,0],f:[-9,0,.1],k:[-.02,.5,1]})],
   [215,P({t:14,l:2,n:0,x:1,m:[-15,-38],w:2.85,o:[16,-54],r:[10,0,0],f:[-9,-1,.2],k:[-.03,.5,1.5]})],
   [310,P({t:13,l:3,n:.01,x:3,m:[-12,-36],w:2.75,o:[13,-54],r:[14,-1,-.1],f:[-11,0,.4],k:[-.03,.5,1]})],
   [365,P({t:10,l:6,n:.03,x:4,m:[12,-34],w:1.7,o:[8,-52],r:[18,0,0],f:[-12,0,.5]})],
   [400,P({t:7,l:9,n:.05,x:5,m:[33,-46],w:.15,o:[1,-50],r:[18,0,0],f:[-12,0,.6],k:[-.05,0,0]})],
   [450,P({t:5,l:9,n:.04,x:6,m:[32,-57],w:-.6,o:[-5,-48],r:[18,0,0],f:[-12,0,.6],k:[0,-.5,0]})],
   [560,P({t:4,l:5,n:.01,x:5,m:[22,-65],w:-1.3,o:[-4,-47],r:[17,0,0],f:[-11,0,.4],k:[.02,-.5,0]})],
   [740,P({t:4,l:4,n:.01,x:3,m:[18,-54],w:-1.1,o:[7,-50],r:[14,0,0],f:[-10,0,.2]})],[960,G]]},
  // Aus der Drehung von oben herab
  {name:'fallender Wirbel',hit:400,ende:'tief',dreh:[95,372],K:[[0,G],
   [95,P({t:7,l:-1,n:-.02,x:0,m:[0,-52],w:-2,o:[18,-53],r:[9,0,0],f:[-8,0,.05],k:[.02,0,0]})],
   [205,P({t:3,l:-4,n:-.03,x:1,m:[-18,-60],w:-2.75,o:[17,-54],r:[8,0,0],f:[-7,-3,.25],k:[.04,-.5,0]})],
   [305,P({t:2,l:-1,n:-.02,x:3,m:[-12,-69],w:-2.7,o:[14,-53],r:[13,-4,-.2],f:[-9,0,.45],k:[.03,-1,0]})],
   [362,P({t:4,l:6,n:.03,x:5,m:[16,-73],w:-1.85,o:[8,-51],r:[18,0,0],f:[-12,0,.55],k:[-.01,-.5,0]})],
   [400,P({t:7,l:11,n:.08,x:6,m:[33,-54],w:-.35,o:[-1,-49],r:[18,0,0],f:[-12,0,.65],k:[-.05,0,0]})],
   [455,P({t:9,l:13,n:.1,x:7,m:[29,-36],w:.8,o:[-7,-47],r:[18,0,0],f:[-12,0,.65],k:[-.04,.5,.4]})],
   [570,P({t:9,l:12,n:.09,x:7,m:[20,-31],w:1.35,o:[-6,-47],r:[18,0,0],f:[-11,0,.5],k:[0,.5,.6]})],
   [750,P({t:6,l:7,n:.04,x:4,m:[15,-36],w:.6,o:[5,-49],r:[15,0,0],f:[-10,0,.2]})],[980,G]]}]};

// ══════ Dieselben Schlüsselbilder für jede Stufe ══════ (Regler aus koennen.js, Tabelle im Fahrplan)
const OHNE={stufe:6,s:5/9,b:4/9,ausholen:.94,verrat:1,kraft:.84,fuss:.66,nach:1.02,zurueck:.96,offen:.38,trippeln:0,breite:8.8},regler=l=>N.koennen?N.koennen.regler(l):OHNE;
const MERK=new WeakMap(),deckel=(x,ab,max)=>x<=ab?x:ab+(max-ab)*(1-Math.exp(-(x-ab)/(max-ab)));
function setze(p,D,g){const o={},plus=(k,w)=>Array.isArray(D[k])?D[k].map((v,i)=>v+(p[k][i]-G[k][i])*w):D[k]+(p[k]-G[k])*w;for(const k of['t','l','n','x','k'])o[k]=plus(k,g.koerper);for(const k of['r','f'])o[k]=plus(k,g.fuesse??1);
 o.m=[zw(D.m[0],p.m[0],g.hand),zw(D.m[1],p.m[1],g.hand)];o.w=zw(D.w+(g.rund?TAU*Math.round((p.w-D.w)/TAU):0),p.w,g.klinge??g.hand);o.o=[zw(D.o[0],p.o[0],.85),zw(D.o[1],p.o[1],.85)];return o}
function forme(S,stufe){let m=MERK.get(S);if(!m)MERK.set(S,m={});if(m[stufe])return m[stufe];const r=regler(stufe),D=wache(stufe),{K,hit}=S,letzt=K[K.length-1][0]-hit,R=[[0,D]],Z=ms=>{const u=ms/hit;return ms<hit?Math.min(hit*Math.pow(u,1/zw(1,r.verrat,.7)),hit-(hit-ms)*.55):ms},off=r.offen;
 for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],d=ms-hit;let o,T;
  if(d<0){// Ausholen: der Veteran nur halb so weit, kurz vor dem Treffer sind alle auf derselben Bahn
   const u=ms/hit,e=1-u**5,w=1+(r.ausholen-1)*e;T=S.dreh?ms:Z(ms);o=setze(p,D,{koerper:w,hand:1+(kl(r.ausholen,.86,1.06)-1)*e,klinge:1+(kl(r.ausholen,.82,1.05)-1)*e});o.o=[o.o[0]-10*off*u,o.o[1]+8*off*u]}
  else if(!d){T=hit;o=setze(p,D,{koerper:r.kraft,hand:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));o.o=[o.o[0]-9*off,o.o[1]+8*off]}
  else{const v=sanft(d/200),b=Math.sin(Math.PI*kl(d/letzt,0,1)**.7);T=hit+d*zw(1,r.zurueck,v);o=setze(p,D,{koerper:zw(r.kraft,r.nach,v),hand:1-.35*r.s*v,klinge:1-.45*r.s*v,rund:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));
   // Der Anfänger wird von der Klinge mitgerissen, macht einen Schritt nach und steht offen da
   o.x+=5*off*b;o.l=deckel(o.l+4*off*b,12,17);o.n=deckel(o.n+.05*off*b,.1,.16);o.t=deckel(o.t+2*off*b,11,15);o.r=[o.r[0]+6*off*b,o.r[1],o.r[2]];if(p.w-TAU*Math.round(p.w/TAU)>0){o.m=[o.m[0]-4*off*b,o.m[1]+4*off*b];o.w+=.45*off*b}o.o=[o.o[0]-10*off*b,o.o[1]+5*off*b]}
  if(d>0)o.m[0]=Math.max(o.m[0],o.l+11);      // die Hand bleibt vor der Schulter, sonst steckt der Arm im Körper
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 const we=K[K.length-1][1].w;R.push([hit+letzt*r.zurueck,we>3?Object.assign({},D,{w:D.w+TAU}):D]);return m[stufe]=R}

// ══════ Welche Ausführung? Fest je Schlag, eigener Darstellungszufall. Hiebe hängen sich aneinander ══════
const LETZTE=new WeakMap();
function wahl(z){const s=z.schlag;let q=LETZTE.get(z.a);if(q&&q.nr===s.nr&&q.art===s.art&&Math.abs(q.tT-s.tT)<.5)return q.i;const vor=q&&s.t0-q.tT<1.1&&s.t0>=q.tT?SCHLAG[q.art][q.i].ende:null,x=z.wurf(s.nr*7+3);let i=Math.min(2,Math.floor(x*3));
 if(s.art==='slash'&&vor)i=vor==='tief'?1:vor==='hoch'?0:x<.6?0:1;if(s.art==='thrust'&&vor==='hoch')i=1;if(s.art==='thrust'&&vor==='tief')i=x<.5?2:0;if(s.art==='overhead'&&vor==='tief')i=2;if(s.art==='spin'&&vor==='hoch')i=2;
 const f=N.schwert.nur;if(f!=null)i=f;LETZTE.set(z.a,{nr:s.nr,art:s.art,tT:s.tT,i});return i}
const stufe=z=>z.koennen?z.koennen.stufe:6,links=z=>z.w.hand==='l',fuehrt=z=>!!WAFFEN[z.w.id]&&!z.w.twoHand&&!z.w.ammo;

zug('schwert-wache',{rang:0,weich:.24,lauf:true,ellbogen:true,gilt:z=>fuehrt(z)&&z.a.target!=null&&!z.a.surrendered&&z.abstand<150?{key:1,links:links(z)}:false,
 haltung:z=>{const l=z.koennen?z.koennen.eigen:6,r=regler(l),D=wache(l),v=z.wurf(1)*6,p=federn(z.t,v,{takt:zw(1.6,.95,r.s),stark:zw(1.1,.5,r.s),basis:D});p.w=D.w+Math.sin(z.t*zw(3.4,2.1,r.s)+v)*zw(.11,.045,r.s);return p}});
zug('schwert-schlag',{rang:20,weich:.13,lauf:true,ellbogen:true,bremst:true,schneide:z=>z.schlag.art!=='thrust',
 gilt:z=>{const s=z.schlag;if(!fuehrt(z)||!s||!SCHLAG[s.art])return false;const S=SCHLAG[s.art][wahl(z)],K=forme(S,stufe(z));return s.nach*1000>K[K.length-1][0]-S.hit?false:{key:s.nr,links:links(z)}},
 haltung:z=>{const s=z.schlag,S=SCHLAG[s.art][wahl(z)],ms=schlagzeit(s,S.hit),p=kurve(forme(S,stufe(z)),ms);
  // Steht der Gegner sehr nah, macht er für den Stich Platz: Hüfte und Schulter zurück, damit der Arm sich trotzdem streckt
  if(s.art==='thrust'){const nah=kl((64-z.abstand)/26,0,1)*(ms<S.hit?sanft(ms/S.hit*1.5):1-sanft((ms-S.hit)/380));p.x-=8*nah;p.l-=7*nah;p.n-=.05*nah}
  // … und der Schwung reißt ihn nicht in den Gegner hinein: nah dran fängt er sich früher
  if(ms>S.hit){const nah=kl((76-z.abstand)/28,0,1),u=sanft((ms-S.hit)/110),g=(v,max)=>v>max?v-(v-max)*nah*u:v;p.l=g(p.l,7);p.x=g(p.x,1.5);p.n=g(p.n,.035)}return p},
 // 0 bis 1: wie weit er sich schon um sich selbst gedreht hat
 wende:(a,s)=>{const q=LETZTE.get(a),S=q&&s.art==='spin'&&SCHLAG.spin[q.i];if(!S||s.nach>0)return 0;const u=kl((schlagzeit(s,S.hit)-S.dreh[0])/(S.dreh[1]-S.dreh[0]),0,1);return u*u*(3-2*u)*.45+u**1.5*.55}});
N.schwert={SCHLAG,WAFFEN,forme,wache,nur:null};
})();
