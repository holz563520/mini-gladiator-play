// WAS DIE DATEI TUT: FS25 (NATUERLICH_FAHRPLAN.md): Speer, Dreizack und Wurfspeer in der Hand. Stich, Schaftstoß, Blatthieb, Stoß von oben und Drehstich, je drei Ausführungen, Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs25=0.
// Ohne Schild (ZWEI) führt er mit beiden Händen: Die hintere stößt, die vordere führt nur, der Schaft gleitet durch sie hindurch (g = Abstand der Hände am Schaft, siehe kern.js). Beim Ausholen greift sie weit vorn, im Treffer stoßen beide Hände fast aneinander.
// Mit Schild, links geführt oder mit krankem Arm (EIN) stößt er einhändig: neben dem Schild aus der Hüfte, über den Schildrand oder darunter hindurch.
// Nach dem Treffer kommt die Spitze sofort zurück (HAFT = so lange steckt sie), der Tölpel braucht dreimal so lang wie die Legende. Geblockt prellt es ihm den Schaft hoch, daneben läuft er dem Stoß hinterher.
// Kommt ihm der Gegner nah, zieht er den Speer durch die Hand zurück, statt ihn hineinzuhalten. Schaftstoß (ende): mit dem hinteren Ende, nur wenn der Gegner nah genug steht.
// Der Wurfspeer wird hier nur gehalten (Grundhaltung), der Wurf selbst ist FS29.
// Eigene Schlüsselbilder wie in schwert.js und axt.js. Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.speer)return;const{mische,kurve,schlagzeit,federn,zug}=N.kern;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};
const ENDE=13.2,NAHKAMPF=72;                      // so weit ragt der Schaft hinter der Hand heraus · bis zu diesem Abstand kommt der Schaftstoß hin

// ══════ Grundhaltungen ══════ m Waffenhand, w Winkel (0 nach vorn, negativ nach oben) · EIN: o Schild · ZWEI: g Griff der führenden Hand vor der Waffenhand, s Schultern
const G={t:4,l:2,n:0,x:-1,r:[13,0,0],f:[-13,0,.1],m:[0,-38],o:[16,-52],k:[0,0,.2],w:-.17},P=o=>Object.assign({},G,o);
const G2={t:4,l:2,n:0,x:-1,r:[13,0,0],f:[-13,0,.1],m:[-6,-34],k:[0,0,.2],w:-.2,s:8,g:23},Q=o=>Object.assign({},G2,o);
// Tölpel: Spitze sinkt, steht steif. Legende: tief, weit auseinander, Spitze ruhig auf Brusthöhe des Gegners
const EINH=[P({t:1.5,l:5,n:.03,x:0,r:[7,0,0],f:[-7,0,0],m:[7,-34],o:[6,-43],k:[.06,1.3,.8],w:.12}),G,P({t:6,l:2.5,n:.01,x:-2,r:[15,0,0],f:[-15,0,.16],m:[-5,-39],o:[18,-54],k:[-.02,-.3,.6],w:-.19})];
const ZWEIH=[Q({t:2,l:5,n:.03,x:0,r:[7,0,0],f:[-7,0,0],m:[2,-32],k:[.06,1.3,.8],w:.08,s:5,g:14}),G2,Q({t:6.5,l:2.5,n:.01,x:-2,r:[15,0,0],f:[-15,0,.16],m:[-10,-35],k:[-.02,-.3,.6],w:-.21,s:9,g:26})];
// Der Dreizack ist vorn schwerer: etwas höher geführt, die vordere Hand greift weiter vorn
const hoeher=(L,g)=>L.map(p=>Object.assign({},p,{m:[p.m[0]-1,p.m[1]-3],w:p.w+.03},p.g?{g:p.g+g}:{}));
const HALT={spear:[EINH,ZWEIH],trident:[hoeher(EINH,0),hoeher(ZWEIH,2)],
 // Wurfspeer: der Tölpel trägt ihn wie einen Stock, der Könner wurfbereit über der Schulter, die freie Hand zeigt auf den Gegner
 javelin:[[P({t:1.5,l:5,n:.03,r:[7,0,0],f:[-7,0,0],m:[14,-38],o:[6,-42],k:[.05,1.2,.8],w:-.25}),P({t:3,l:1,n:-.01,m:[4,-60],o:[17,-52],w:-.2}),P({t:5,l:-1,n:-.03,r:[14,0,0],f:[-13,0,.12],m:[-6,-68],o:[21,-55],k:[0,-.4,.5],w:-.1})]]},WACHE={};
const wache=(id,zwei,l)=>{const W=WACHE[id+zwei]||(WACHE[id+zwei]=[]),h=HALT[id][zwei?1:0]||HALT[id][0];return W[l]||(W[l]=(s=>s<.5?mische(h[0],h[1],s*2):mische(h[1],h[2],s*2-1))((l-1)/9))};

// ══════ Schlüsselbilder: [ms, Haltung], Treffer bei hit ══════ hieb: trifft mit dem Blatt · ende: trifft mit dem Schaftende · nah: braucht einen nahen Gegner
const ZWEI={
 thrust:[
  {name:'Stich aus der Hüfte',hit:400,K:[[0,G2],
   [140,Q({t:6,l:0,n:-.01,x:-2,m:[-12,-32],w:-.21,g:27,s:9})],
   [275,Q({t:8,l:-4,n:-.04,x:-4,m:[-19,-31],w:-.2,g:31,s:11,r:[13,-1,-.1],f:[-12,0,0],k:[.03,0,.3]})],
   [350,Q({t:7,l:5,n:.02,x:4,m:[-4,-36],w:-.16,g:20,s:8,r:[21,-1,-.05],f:[-13,0,.45]})],
   [400,Q({t:6,l:12,n:.07,x:9,m:[25,-43],w:-.08,g:6,s:3,r:[21,0,0],f:[-13,0,.7],k:[-.04,-.4,0]})],
   [425,Q({t:6,l:12,n:.07,x:9,m:[25,-43],w:-.08,g:6,s:3,r:[21,0,0],f:[-13,0,.7],k:[-.04,-.4,0]})],
   [515,Q({t:7,l:1,n:0,x:1,m:[-16,-33],w:-.2,g:30,s:10,r:[18,0,0],f:[-12,0,.3]})],[740,G2]]},
  // Der Schaft liegt neben dem Kopf, die Spitze senkt sich über die Deckung
  {name:'Stich von oben',hit:400,K:[[0,G2],
   [130,Q({t:4,l:0,n:-.02,x:-1,m:[-14,-49],w:-.55,g:22,s:9,k:[.03,0,1.5]})],
   [275,Q({t:1,l:-4,n:-.05,x:-3,m:[-10,-75],w:.13,g:26,s:10,r:[13,-2,-.15],f:[-12,0,0],k:[.08,.5,4]})],
   [350,Q({t:2,l:5,n:.01,x:4,m:[2,-76],w:.21,g:18,s:8,r:[20,-1,-.05],f:[-12,0,.45],k:[.05,.5,4]})],
   [400,Q({t:5,l:12,n:.08,x:8,m:[24,-64],w:.26,g:6,s:3,r:[20,0,0],f:[-13,0,.7],k:[-.03,0,1]})],
   [425,Q({t:5,l:12,n:.08,x:8,m:[24,-64],w:.26,g:6,s:3,r:[20,0,0],f:[-13,0,.7],k:[-.03,0,1]})],
   [525,Q({t:4,l:1,n:0,x:1,m:[-12,-70],w:-.02,g:26,s:10,r:[17,0,0],f:[-12,0,.3],k:[.05,0,3]})],[620,Q({t:4,l:1,n:0,x:0,m:[-13,-49],w:-.5,g:23,s:9,r:[15,0,0],f:[-12,0,.2],k:[.02,0,1]})],[790,G2]]},
  // Tief geduckt, der Schaft kommt von den Knien herauf
  {name:'Stich von unten',hit:400,K:[[0,G2],
   [140,Q({t:9,l:3,n:.02,x:-1,m:[-8,-33],w:-.2,g:24,s:9,k:[-.02,.4,1]})],
   [275,Q({t:14,l:1,n:0,x:-3,m:[-15,-29],w:-.32,g:29,s:11,r:[16,0,0],f:[-13,0,.15],k:[-.04,.5,2]})],
   [350,Q({t:13,l:7,n:.03,x:4,m:[-2,-32],w:-.38,g:19,s:8,r:[21,0,0],f:[-13,0,.5],k:[-.05,.4,1]})],
   [400,Q({t:9,l:13,n:.07,x:9,m:[25,-43],w:-.4,g:6,s:3,r:[21,0,0],f:[-13,0,.75],k:[-.07,-.4,0]})],
   [425,Q({t:9,l:13,n:.07,x:9,m:[25,-43],w:-.4,g:6,s:3,r:[21,0,0],f:[-13,0,.75],k:[-.07,-.4,0]})],
   [525,Q({t:10,l:3,n:.01,x:2,m:[-10,-34],w:-.25,g:28,s:10,r:[18,0,0],f:[-13,0,.35]})],[760,G2]]}],
 slash:[
  {name:'Blatthieb',hit:400,hieb:1,K:[[0,G2],
   [130,Q({t:6,l:0,n:-.02,x:-1,m:[1,-49],w:-1.1,g:17,s:4})],
   [255,Q({t:8,l:-5,n:-.06,x:-3,m:[-5,-56],w:-1.95,g:14,s:-1,r:[13,-1,-.1],f:[-12,0,0],k:[.05,-.6,0]})],
   [335,Q({t:8,l:2,n:0,x:3,m:[2,-58],w:-1.9,g:13,s:4,r:[19,0,0],f:[-13,0,.4]})],
   [375,Q({t:7,l:8,n:.04,x:6,m:[14,-58],w:-1.15,g:12,s:7,r:[19,0,0],f:[-13,0,.55]})],
   [400,Q({t:7,l:11,n:.06,x:7,m:[21,-52],w:-.3,g:12,s:8,r:[19,0,0],f:[-13,0,.65],k:[-.03,-.2,0]})],
   [450,Q({t:8,l:12,n:.08,x:7,m:[19,-44],w:.3,g:13,s:9,r:[19,0,0],f:[-13,0,.65]})],
   [570,Q({t:7,l:7,n:.04,x:4,m:[8,-40],w:.25,g:17,s:9,r:[17,0,0],f:[-12,0,.35]})],[800,G2]]},
  // Der Schaft dreht sich in den Händen, das hintere Ende kommt von unten herauf
  {name:'Schaftstoß',hit:400,ende:1,nah:1,K:[[0,G2],
   [130,Q({t:7,l:1,n:0,x:-2,m:[1,-41],w:-.95,g:17,s:7})],
   [255,Q({t:9,l:-3,n:-.04,x:-3,m:[-7,-41],w:-1.75,g:16,s:6,r:[13,-1,-.1],f:[-12,0,0],k:[.03,0,.3]})],
   [345,Q({t:8,l:5,n:.02,x:4,m:[4,-43],w:-2.35,g:15,s:3,r:[21,-1,-.05],f:[-13,0,.45]})],
   [400,Q({t:7,l:12,n:.07,x:9,m:[28,-49],w:-2.9,g:14,s:-2,r:[21,0,0],f:[-13,0,.7],k:[-.04,-.3,0]})],
   [430,Q({t:7,l:12,n:.07,x:9,m:[28,-49],w:-2.9,g:14,s:-2,r:[21,0,0],f:[-13,0,.7],k:[-.04,-.3,0]})],
   [550,Q({t:7,l:4,n:.01,x:3,m:[5,-44],w:-1.7,g:16,s:5,r:[17,0,0],f:[-12,0,.35]})],[820,G2]]},
  {name:'Riss von unten',hit:400,hieb:1,K:[[0,G2],
   [130,Q({t:8,l:2,n:.01,x:-1,m:[-4,-38],w:.2,g:21,s:8,k:[-.01,.3,.6]})],
   [255,Q({t:12,l:-1,n:-.01,x:-3,m:[-11,-36],w:.36,g:24,s:8,r:[14,0,0],f:[-13,0,.05],k:[-.02,.4,1.2]})],
   [345,Q({t:11,l:6,n:.02,x:4,m:[4,-38],w:.42,g:17,s:7,r:[20,0,0],f:[-13,0,.45]})],
   [400,Q({t:7,l:11,n:.05,x:7,m:[22,-49],w:-.12,g:12,s:7,r:[20,0,0],f:[-13,0,.65],k:[-.02,-.3,0]})],
   [450,Q({t:4,l:9,n:.03,x:6,m:[17,-59],w:-.7,g:13,s:7,r:[20,0,0],f:[-13,0,.6],k:[.02,-.6,0]})],
   [570,Q({t:4,l:4,n:0,x:3,m:[4,-57],w:-.85,g:17,s:7,r:[17,0,0],f:[-12,0,.35]})],[800,G2]]}],
 overhead:[
  {name:'Stoß von oben herab',hit:600,K:[[0,G2],
   [180,Q({t:4,l:-1,n:-.02,x:-1,m:[-13,-50],w:-.6,g:21,s:9,k:[.03,0,1.5]})],
   [400,Q({t:-1,l:-6,n:-.08,x:-4,m:[-9,-75],w:.16,g:25,s:10,r:[14,-4,-.25],f:[-12,0,0],k:[.09,.5,4]})],
   [520,Q({t:1,l:2,n:-.01,x:3,m:[2,-76],w:.32,g:18,s:8,r:[21,-2,-.1],f:[-13,0,.45],k:[.05,.5,4]})],
   [600,Q({t:9,l:14,n:.11,x:9,m:[25,-58],w:.5,g:6,s:3,r:[21,0,0],f:[-13,0,.8],k:[-.06,.2,.8]})],
   [630,Q({t:10,l:14,n:.12,x:9,m:[25,-57],w:.5,g:6,s:3,r:[21,0,0],f:[-13,0,.8],k:[-.06,.2,.8]})],
   [745,Q({t:7,l:4,n:.02,x:2,m:[-13,-52],w:-.4,g:25,s:9,r:[18,0,0],f:[-12,0,.35],k:[.02,0,1.5]})],[1010,G2]]},
  // Mit dem ganzen Schaft von oben, wie mit dem Dreschflegel
  {name:'Dreschhieb',hit:600,hieb:1,K:[[0,G2],
   [180,Q({t:4,l:0,n:-.02,x:-1,m:[7,-59],w:-1.15,g:16,s:6,k:[.03,-.3,0]})],
   [400,Q({t:0,l:-6,n:-.09,x:-4,m:[1,-67],w:-2,g:8,s:8,r:[14,-3,-.2],f:[-12,0,0],k:[.09,-.8,-.3]})],
   [508,Q({t:2,l:2,n:-.02,x:3,m:[6,-69],w:-2.1,g:8,s:9,r:[21,-1,-.1],f:[-13,0,.45],k:[.05,-.8,0]})],
   [567,Q({t:6,l:9,n:.05,x:7,m:[17,-65],w:-1.4,g:9,s:9,r:[21,0,0],f:[-13,0,.65],k:[-.02,-.4,0]})],
   [600,Q({t:11,l:14,n:.11,x:8,m:[24,-54],w:-.35,g:12,s:9,r:[21,0,0],f:[-13,0,.8],k:[-.07,0,0]})],
   [660,Q({t:13,l:15,n:.13,x:8,m:[20,-40],w:.32,g:13,s:9,r:[21,0,0],f:[-13,0,.8],k:[-.06,.4,.5]})],
   [790,Q({t:10,l:10,n:.07,x:6,m:[10,-38],w:.28,g:17,s:9,r:[20,0,0],f:[-12,0,.6]})],[1070,G2]]},
  // Knie hoch, ein weiter Satz nach vorn, der ganze Mann hinter der Spitze
  {name:'Ausfallstich',hit:600,K:[[0,G2],
   [170,Q({t:8,l:1,n:0,x:-2,m:[-8,-40],w:-.1,g:25,s:9})],
   [395,Q({t:1,l:-5,n:-.08,x:-4,m:[-17,-46],w:-.04,g:31,s:11,r:[15,-9,-.3],f:[-12,0,0],k:[.07,-.4,0]})],
   [515,Q({t:1,l:4,n:0,x:6,m:[-5,-47],w:0,g:21,s:8,r:[24,-5,-.2],f:[-12,0,.55],k:[.03,-.4,0]})],
   [600,Q({t:11,l:14,n:.11,x:13,m:[25,-49],w:.05,g:6,s:3,r:[26,0,0],f:[-14,0,.95],k:[-.07,0,.4]})],
   [630,Q({t:12,l:14,n:.11,x:13,m:[25,-49],w:.05,g:6,s:3,r:[26,0,0],f:[-14,0,.95],k:[-.07,0,.4]})],
   [745,Q({t:9,l:3,n:.01,x:5,m:[-11,-41],w:-.05,g:28,s:10,r:[23,0,0],f:[-13,0,.5]})],[1020,G2]]}],
 spin:[
  {name:'Wirbel mit dem Blatt',hit:400,hieb:1,dreh:[105,392],K:[[0,G2],
   [105,Q({t:6,l:1,n:-.01,x:0,m:[2,-47],w:-1.2,g:15,s:4,r:[9,0,0],f:[-9,0,.05]})],
   [215,Q({t:7,l:0,n:-.02,x:1,m:[-4,-50],w:-1.8,g:13,s:1,r:[9,0,0],f:[-8,-2,.2]})],
   [320,Q({t:7,l:3,n:.01,x:4,m:[1,-54],w:-1.85,g:12,s:4,r:[14,-2,-.1],f:[-10,0,.4]})],
   [372,Q({t:7,l:8,n:.04,x:6,m:[13,-56],w:-1.15,g:12,s:7,r:[18,0,0],f:[-12,0,.55]})],
   [400,Q({t:7,l:11,n:.06,x:7,m:[21,-52],w:-.25,g:12,s:8,r:[19,0,0],f:[-13,0,.65],k:[-.03,0,0]})],
   [455,Q({t:8,l:12,n:.08,x:7,m:[19,-43],w:.3,g:13,s:9,r:[19,0,0],f:[-13,0,.65]})],
   [580,Q({t:7,l:7,n:.04,x:5,m:[8,-40],w:.2,g:17,s:9,r:[18,0,0],f:[-12,0,.4]})],[820,G2]]},
  // Er dreht sich mit angezogenem Speer und sticht aus der Drehung heraus zu
  {name:'Drehstich',hit:400,dreh:[100,350],K:[[0,G2],
   [100,Q({t:7,l:1,n:0,x:0,m:[-5,-41],w:-.6,g:19,s:7,r:[9,0,0],f:[-9,0,.05]})],
   [205,Q({t:9,l:0,n:-.01,x:0,m:[-9,-42],w:-1.05,g:17,s:6,r:[9,0,0],f:[-8,-2,.2]})],
   [300,Q({t:9,l:0,n:-.01,x:1,m:[-14,-41],w:-.55,g:25,s:9,r:[14,-2,-.1],f:[-10,0,.3]})],
   [355,Q({t:8,l:6,n:.02,x:5,m:[-4,-42],w:-.15,g:19,s:8,r:[20,0,0],f:[-13,0,.5]})],
   [400,Q({t:7,l:12,n:.07,x:9,m:[25,-46],w:-.04,g:6,s:3,r:[21,0,0],f:[-13,0,.7],k:[-.04,-.3,0]})],
   [425,Q({t:7,l:12,n:.07,x:9,m:[25,-46],w:-.04,g:6,s:3,r:[21,0,0],f:[-13,0,.7],k:[-.04,-.3,0]})],
   [520,Q({t:7,l:2,n:0,x:2,m:[-12,-40],w:-.1,g:29,s:10,r:[18,0,0],f:[-12,0,.35]})],[760,G2]]},
  {name:'tiefer Wirbel',hit:400,hieb:1,dreh:[105,390],K:[[0,G2],
   [105,Q({t:10,l:2,n:0,x:0,m:[1,-43],w:-1,g:16,s:4,r:[11,0,0],f:[-10,0,.1],k:[-.02,.4,1]})],
   [215,Q({t:14,l:2,n:0,x:1,m:[-6,-44],w:-1.7,g:13,s:1,r:[11,0,0],f:[-10,-1,.2],k:[-.03,.4,1.4]})],
   [320,Q({t:14,l:4,n:.01,x:4,m:[-1,-46],w:-1.7,g:12,s:4,r:[16,-1,-.1],f:[-12,0,.45],k:[-.03,.4,1]})],
   [373,Q({t:12,l:8,n:.04,x:6,m:[13,-50],w:-1,g:12,s:7,r:[19,0,0],f:[-13,0,.6]})],
   [400,Q({t:10,l:11,n:.06,x:7,m:[21,-48],w:-.1,g:12,s:8,r:[20,0,0],f:[-13,0,.7],k:[-.04,0,0]})],
   [455,Q({t:11,l:12,n:.08,x:7,m:[19,-42],w:.3,g:13,s:9,r:[20,0,0],f:[-13,0,.7]})],
   [580,Q({t:9,l:7,n:.04,x:5,m:[8,-39],w:.2,g:17,s:9,r:[18,0,0],f:[-12,0,.45]})],[830,G2]]}]};
const EIN={
 thrust:[
  {name:'Stich aus der Hüfte',hit:400,K:[[0,G],
   [140,P({t:6,l:0,n:-.01,x:-2,m:[-10,-35],o:[18,-53],w:-.18})],
   [275,P({t:8,l:-5,n:-.05,x:-4,m:[-19,-33],o:[21,-55],w:-.18,r:[13,-1,-.1],f:[-12,0,0],k:[.03,0,.3]})],
   [350,P({t:7,l:4,n:.01,x:4,m:[-3,-38],o:[14,-53],w:-.15,r:[21,-1,-.05],f:[-13,0,.45]})],
   [400,P({t:6,l:12,n:.07,x:9,m:[36,-46],o:[1,-49],w:-.08,r:[21,0,0],f:[-13,0,.7],k:[-.05,-.4,0]})],
   [425,P({t:6,l:12,n:.07,x:9,m:[36,-46],o:[1,-49],w:-.08,r:[21,0,0],f:[-13,0,.7],k:[-.05,-.4,0]})],
   [515,P({t:7,l:1,n:0,x:1,m:[-12,-36],o:[15,-52],w:-.18,r:[18,0,0],f:[-12,0,.3]})],[740,G]]},
  // Der Schild bleibt vor ihm stehen, die Hand geht über den Kopf und der Speer über den Rand
  {name:'Stich über den Schildrand',hit:400,K:[[0,G],
   [130,P({t:4,l:0,n:-.02,x:-1,m:[-13,-50],o:[17,-51],w:-.55,k:[.03,0,1.5]})],
   [275,P({t:2,l:-5,n:-.05,x:-3,m:[-8,-75],o:[19,-51],w:.1,r:[13,-2,-.15],f:[-12,0,0],k:[.07,.5,4]})],
   [350,P({t:3,l:4,n:.01,x:4,m:[4,-76],o:[16,-50],w:.16,r:[20,-1,-.05],f:[-12,0,.45],k:[.04,.5,4]})],
   [400,P({t:5,l:11,n:.07,x:8,m:[34,-67],o:[13,-49],w:.2,r:[20,0,0],f:[-13,0,.7],k:[-.03,0,1]})],
   [425,P({t:5,l:11,n:.07,x:8,m:[34,-67],o:[13,-49],w:.2,r:[20,0,0],f:[-13,0,.7],k:[-.03,0,1]})],
   [525,P({t:4,l:1,n:0,x:1,m:[-8,-71],o:[17,-51],w:-.02,r:[17,0,0],f:[-12,0,.3],k:[.05,0,3]})],[620,P({t:4,l:1,n:0,x:0,m:[-11,-50],o:[16,-52],w:-.5,r:[15,0,0],f:[-12,0,.2],k:[.02,0,1]})],[790,G]]},
  {name:'Stich unter dem Schild',hit:400,K:[[0,G],
   [140,P({t:9,l:3,n:.02,x:-1,m:[-5,-35],o:[18,-56],w:-.18,k:[-.02,.4,1]})],
   [275,P({t:14,l:0,n:0,x:-3,m:[-16,-32],o:[21,-60],w:-.28,r:[16,0,0],f:[-13,0,.15],k:[-.04,.5,2]})],
   [350,P({t:13,l:6,n:.02,x:4,m:[-2,-34],o:[17,-59],w:-.33,r:[21,0,0],f:[-13,0,.5],k:[-.05,.4,1]})],
   [400,P({t:9,l:12,n:.07,x:9,m:[36,-45],o:[8,-54],w:-.34,r:[21,0,0],f:[-13,0,.75],k:[-.07,-.4,0]})],
   [425,P({t:9,l:12,n:.07,x:9,m:[36,-45],o:[8,-54],w:-.34,r:[21,0,0],f:[-13,0,.75],k:[-.07,-.4,0]})],
   [525,P({t:10,l:3,n:.01,x:2,m:[-7,-36],o:[17,-56],w:-.22,r:[18,0,0],f:[-13,0,.35]})],[760,G]]}],
 slash:[
  {name:'Blatthieb',hit:400,hieb:1,K:[[0,G],
   [130,P({t:6,l:0,n:-.02,x:-1,m:[3,-52],o:[18,-53],w:-1.15})],
   [255,P({t:7,l:-6,n:-.06,x:-3,m:[-12,-59],o:[21,-54],w:-2,r:[13,-1,-.1],f:[-12,0,0],k:[.05,-.6,0]})],
   [335,P({t:7,l:2,n:0,x:3,m:[-2,-61],o:[15,-52],w:-1.95,r:[19,0,0],f:[-13,0,.4]})],
   [375,P({t:6,l:7,n:.04,x:6,m:[17,-61],o:[8,-50],w:-1.15,r:[19,0,0],f:[-13,0,.55]})],
   [400,P({t:6,l:10,n:.06,x:7,m:[31,-54],o:[2,-49],w:-.3,r:[19,0,0],f:[-13,0,.65],k:[-.03,-.2,0]})],
   [450,P({t:7,l:12,n:.08,x:7,m:[30,-44],o:[-2,-48],w:.28,r:[19,0,0],f:[-13,0,.65]})],
   [570,P({t:7,l:7,n:.04,x:4,m:[17,-41],o:[7,-50],w:.2,r:[17,0,0],f:[-12,0,.35]})],[800,G]]},
  {name:'Schaftstoß',hit:400,ende:1,nah:1,K:[[0,G],
   [130,P({t:6,l:1,n:0,x:-2,m:[4,-45],o:[18,-53],w:-.95})],
   [255,P({t:8,l:-4,n:-.04,x:-3,m:[-9,-45],o:[21,-54],w:-1.75,r:[13,-1,-.1],f:[-12,0,0],k:[.03,0,.3]})],
   [345,P({t:7,l:4,n:.02,x:4,m:[4,-47],o:[14,-52],w:-2.35,r:[21,-1,-.05],f:[-13,0,.45]})],
   [400,P({t:6,l:12,n:.07,x:9,m:[36,-52],o:[1,-49],w:-2.9,r:[21,0,0],f:[-13,0,.7],k:[-.04,-.3,0]})],
   [430,P({t:6,l:12,n:.07,x:9,m:[36,-52],o:[1,-49],w:-2.9,r:[21,0,0],f:[-13,0,.7],k:[-.04,-.3,0]})],
   [550,P({t:6,l:4,n:.01,x:3,m:[11,-46],o:[11,-51],w:-1.7,r:[17,0,0],f:[-12,0,.35]})],[820,G]]},
  {name:'Riss von unten',hit:400,hieb:1,K:[[0,G],
   [130,P({t:8,l:2,n:.01,x:-1,m:[0,-40],o:[18,-54],w:.2,k:[-.01,.3,.6]})],
   [255,P({t:12,l:-2,n:-.01,x:-3,m:[-13,-38],o:[21,-58],w:.36,r:[14,0,0],f:[-13,0,.05],k:[-.02,.4,1.2]})],
   [345,P({t:11,l:5,n:.02,x:4,m:[6,-40],o:[15,-55],w:.4,r:[20,0,0],f:[-13,0,.45]})],
   [400,P({t:6,l:10,n:.05,x:7,m:[32,-51],o:[3,-50],w:-.12,r:[20,0,0],f:[-13,0,.65],k:[-.02,-.3,0]})],
   [450,P({t:4,l:9,n:.03,x:6,m:[27,-62],o:[-1,-48],w:-.7,r:[20,0,0],f:[-13,0,.6],k:[.02,-.6,0]})],
   [570,P({t:4,l:4,n:0,x:3,m:[13,-59],o:[8,-50],w:-.8,r:[17,0,0],f:[-12,0,.35]})],[800,G]]}],
 overhead:[
  {name:'Stoß über den Schildrand herab',hit:600,K:[[0,G],
   [180,P({t:4,l:-1,n:-.02,x:-1,m:[-12,-51],o:[17,-52],w:-.6,k:[.03,0,1.5]})],
   [400,P({t:-1,l:-7,n:-.08,x:-4,m:[-10,-74],o:[19,-53],w:.14,r:[14,-4,-.25],f:[-12,0,0],k:[.09,.5,4]})],
   [520,P({t:1,l:1,n:-.01,x:3,m:[4,-76],o:[17,-51],w:.3,r:[21,-2,-.1],f:[-13,0,.45],k:[.05,.5,4]})],
   [600,P({t:8,l:13,n:.1,x:9,m:[34,-62],o:[11,-47],w:.45,r:[21,0,0],f:[-13,0,.8],k:[-.06,.2,.8]})],
   [630,P({t:9,l:13,n:.11,x:9,m:[34,-61],o:[11,-47],w:.45,r:[21,0,0],f:[-13,0,.8],k:[-.06,.2,.8]})],
   [745,P({t:7,l:4,n:.02,x:2,m:[-11,-53],o:[17,-51],w:-.4,r:[18,0,0],f:[-12,0,.35],k:[.02,0,1.5]})],[1010,G]]},
  {name:'Dreschhieb',hit:600,hieb:1,K:[[0,G],
   [180,P({t:4,l:-1,n:-.02,x:-1,m:[12,-63],o:[18,-54],w:-1.2,k:[.03,-.3,0]})],
   [400,P({t:0,l:-7,n:-.09,x:-4,m:[1,-74],o:[21,-58],w:-2.2,r:[14,-3,-.2],f:[-12,0,0],k:[.09,-.8,-.3]})],
   [508,P({t:2,l:1,n:-.02,x:3,m:[9,-75],o:[17,-55],w:-2.35,r:[21,-1,-.1],f:[-13,0,.45],k:[.05,-.8,0]})],
   [567,P({t:5,l:8,n:.05,x:7,m:[23,-71],o:[8,-51],w:-1.45,r:[21,0,0],f:[-13,0,.65],k:[-.02,-.4,0]})],
   [600,P({t:10,l:13,n:.1,x:8,m:[33,-55],o:[-1,-48],w:-.35,r:[21,0,0],f:[-13,0,.8],k:[-.07,0,0]})],
   [660,P({t:12,l:15,n:.13,x:8,m:[29,-41],o:[-6,-47],w:.3,r:[21,0,0],f:[-13,0,.8],k:[-.06,.4,.5]})],
   [790,P({t:10,l:10,n:.07,x:6,m:[18,-40],o:[2,-49],w:.25,r:[20,0,0],f:[-12,0,.6]})],[1070,G]]},
  {name:'Ausfallstich',hit:600,K:[[0,G],
   [170,P({t:8,l:1,n:0,x:-2,m:[-5,-43],o:[18,-55],w:-.1})],
   [395,P({t:1,l:-6,n:-.08,x:-4,m:[-18,-49],o:[21,-57],w:-.04,r:[15,-9,-.3],f:[-12,0,0],k:[.07,-.4,0]})],
   [515,P({t:1,l:3,n:0,x:6,m:[-4,-50],o:[17,-54],w:0,r:[24,-5,-.2],f:[-12,0,.55],k:[.03,-.4,0]})],
   [600,P({t:11,l:13,n:.1,x:13,m:[36,-52],o:[2,-50],w:.04,r:[26,0,0],f:[-14,0,.95],k:[-.07,0,.4]})],
   [630,P({t:12,l:13,n:.1,x:13,m:[36,-52],o:[2,-50],w:.04,r:[26,0,0],f:[-14,0,.95],k:[-.07,0,.4]})],
   [745,P({t:9,l:3,n:.01,x:5,m:[-7,-44],o:[14,-53],w:-.05,r:[23,0,0],f:[-13,0,.5]})],[1020,G]]}],
 spin:[
  {name:'Wirbel mit dem Blatt',hit:400,hieb:1,dreh:[105,392],K:[[0,G],
   [105,P({t:6,l:0,n:-.01,x:0,m:[2,-49],o:[18,-51],w:-1.25,r:[9,0,0],f:[-8,0,.05]})],
   [215,P({t:7,l:-1,n:-.02,x:1,m:[-11,-52],o:[16,-51],w:-1.85,r:[8,0,0],f:[-7,-2,.2]})],
   [320,P({t:6,l:2,n:.01,x:4,m:[-5,-56],o:[13,-51],w:-1.9,r:[13,-2,-.1],f:[-9,0,.4]})],
   [372,P({t:6,l:7,n:.04,x:6,m:[16,-60],o:[7,-50],w:-1.15,r:[17,0,0],f:[-11,0,.5]})],
   [400,P({t:6,l:10,n:.06,x:7,m:[31,-54],o:[0,-49],w:-.25,r:[18,0,0],f:[-12,0,.6],k:[-.03,0,0]})],
   [455,P({t:7,l:12,n:.08,x:7,m:[30,-44],o:[-5,-48],w:.28,r:[18,0,0],f:[-12,0,.6]})],
   [580,P({t:7,l:7,n:.04,x:5,m:[17,-41],o:[5,-50],w:.15,r:[17,0,0],f:[-11,0,.4]})],[820,G]]},
  {name:'Drehstich',hit:400,dreh:[100,350],K:[[0,G],
   [100,P({t:7,l:1,n:0,x:0,m:[-1,-44],o:[17,-52],w:-.65,r:[9,0,0],f:[-9,0,.05]})],
   [205,P({t:9,l:0,n:-.01,x:0,m:[-8,-45],o:[16,-53],w:-1.1,r:[9,0,0],f:[-8,-2,.2]})],
   [300,P({t:9,l:-1,n:-.01,x:1,m:[-15,-43],o:[16,-54],w:-.55,r:[14,-2,-.1],f:[-10,0,.3]})],
   [355,P({t:7,l:5,n:.02,x:5,m:[-2,-45],o:[12,-52],w:-.15,r:[20,0,0],f:[-13,0,.5]})],
   [400,P({t:6,l:12,n:.07,x:9,m:[36,-50],o:[1,-49],w:-.04,r:[21,0,0],f:[-13,0,.7],k:[-.04,-.3,0]})],
   [425,P({t:6,l:12,n:.07,x:9,m:[36,-50],o:[1,-49],w:-.04,r:[21,0,0],f:[-13,0,.7],k:[-.04,-.3,0]})],
   [520,P({t:7,l:2,n:0,x:2,m:[-8,-43],o:[14,-52],w:-.1,r:[18,0,0],f:[-12,0,.35]})],[760,G]]},
  {name:'tiefer Wirbel',hit:400,hieb:1,dreh:[105,390],K:[[0,G],
   [105,P({t:10,l:2,n:0,x:0,m:[3,-45],o:[17,-54],w:-1.05,r:[10,0,0],f:[-9,0,.1],k:[-.02,.4,1]})],
   [215,P({t:14,l:2,n:0,x:1,m:[-10,-46],o:[16,-54],w:-1.75,r:[10,0,0],f:[-9,-1,.2],k:[-.03,.4,1.4]})],
   [320,P({t:14,l:4,n:.01,x:4,m:[-5,-48],o:[12,-54],w:-1.75,r:[15,-1,-.1],f:[-11,0,.45],k:[-.03,.4,1]})],
   [373,P({t:12,l:8,n:.04,x:6,m:[16,-53],o:[7,-52],w:-1,r:[19,0,0],f:[-12,0,.55]})],
   [400,P({t:9,l:11,n:.06,x:7,m:[31,-50],o:[0,-50],w:-.1,r:[19,0,0],f:[-12,0,.65],k:[-.04,0,0]})],
   [455,P({t:10,l:12,n:.08,x:7,m:[29,-43],o:[-5,-48],w:.28,r:[19,0,0],f:[-12,0,.65]})],
   [580,P({t:9,l:7,n:.04,x:5,m:[16,-41],o:[5,-50],w:.15,r:[18,0,0],f:[-11,0,.45]})],[830,G]]}]};
const SCHLAG={spear:{ein:EIN,zwei:ZWEI},trident:{ein:EIN,zwei:ZWEI}};

// ══════ Dieselben Schlüsselbilder für jede Stufe und jeden Ausgang ══════ (Regler aus koennen.js, Tabelle im Fahrplan)
const OHNE={stufe:6,s:5/9,b:4/9,ausholen:.94,verrat:1,kraft:.84,fuss:.66,nach:1.02,zurueck:.96,offen:.38},regler=l=>N.koennen?N.koennen.regler(l):OHNE;
const deckel=(x,ab,max)=>x<=ab?x:ab+(max-ab)*(1-Math.exp(-(x-ab)/(max-ab))),MERK=new WeakMap();
// Sekunden, die die Spitze im Körper bleibt. Der Dreizack sitzt mit drei Zinken etwas fester
const HAFT=(l,id)=>zw(.15,.045,regler(l).s)*(id==='trident'?1.25:1);
function setze(p,D,B,g){const o={},plus=(k,w)=>Array.isArray(D[k])?D[k].map((v,i)=>v+(p[k][i]-B[k][i])*w):D[k]+(p[k]-B[k])*w;for(const k of['t','l','n','x','k'])o[k]=plus(k,g.koerper);for(const k of['r','f'])o[k]=plus(k,1);
 o.m=[zw(D.m[0],p.m[0],g.hand),zw(D.m[1],p.m[1],g.hand)];o.w=zw(D.w,p.w,g.hand);if(p.o)o.o=[zw(D.o[0],p.o[0],.85),zw(D.o[1],p.o[1],.85)];for(const k of['s','g'])if(p[k]!==undefined)o[k]=zw(D[k],p[k],g.hand);return o}
const dazu=(p,d)=>{const o=Object.assign({},p);for(const k of['t','l','n','x','w','s','g'])if(d[k]&&o[k]!==undefined)o[k]+=d[k];for(const k of['m','o','r','f','k'])if(d[k]&&o[k])o[k]=o[k].map((v,i)=>v+(d[k][i]||0));return o};
const LANG={spear:54,trident:49,javelin:43};
// Die Spitze bleibt über dem Sand
function boden(p,id){const T=LANG[id],y=w=>Math.sin(p.n||0)*(p.m[0]+Math.cos(w)*T)+Math.cos(p.n||0)*(p.m[1]+Math.sin(w)*T)+p.t+3;for(let i=0;i<40&&y(p.w)>0&&Math.cos(p.w)>0;i++)p.w-=.03;return p}
function forme(S,id,stufe,aus='vorbei'){let m=MERK.get(S);if(!m)MERK.set(S,m={});const key=id+stufe+aus;if(m[key])return m[key];
 const zwei=S.K[0][1]===G2,B=zwei?G2:G,r=regler(stufe),D=wache(id,zwei,stufe),{K,hit}=S,letzt=K[K.length-1][0]-hit,R=[[0,D]],off=r.offen,Z=ms=>{const u=ms/hit;return Math.min(hit*Math.pow(u,1/zw(1,r.verrat,.7)),hit-(hit-ms)*.55)},haft=aus==='trifft'&&!S.hieb&&!S.ende?HAFT(stufe,id)*1000:0;let H=null;
 for(let i=1;i<K.length-1;i++){const[ms,p]=K[i],d=ms-hit;let o,T;
  if(d<0){// Ausholen: der Tölpel zieht weit zurück und verrät sich, die Legende stößt fast aus der Haltung. Kurz vor dem Treffer sind alle auf derselben Bahn
   const u=ms/hit,e=1-u**5,h=1+(kl(r.ausholen,.7,1.06)-1)*e;T=S.dreh?ms:Z(ms);o=setze(p,D,B,{koerper:1+(r.ausholen-1)*e,hand:h});if(o.o)o.o=[o.o[0]-10*off*u,o.o[1]+8*off*u]}
  else if(!d){T=hit;o=setze(p,D,B,{koerper:r.kraft,hand:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));if(o.o)o.o=[o.o[0]-7*off,o.o[1]+7*off];H=o}
  else{if(aus==='prallt')break;const v=sanft(d/120),q=Math.sin(Math.PI*kl(d/letzt,0,1)**.7);T=hit+haft+d*zw(1,r.zurueck,v)*(S.hieb?1:zw(1.5,.82,r.s));o=setze(p,D,B,{koerper:zw(r.kraft,1,v),hand:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));
   // Daneben läuft der Tölpel dem Stoß einen Schritt hinterher, im Treffer kommt er nur langsam weg
   const g=(aus==='vorbei'?1:.4)*off*q;o.x+=8*g;o.l=deckel(o.l+6*g,12,16.5);o.n=deckel(o.n+.06*g,.11,.16);o.t=deckel(o.t+2*g,11,15);o.r=[o.r[0]+9*g,o.r[1],o.r[2]];o.m=[o.m[0]+9*g,o.m[1]+3*g];if(aus==='vorbei'&&!S.ende)o.w+=.18*g;if(o.o)o.o=[o.o[0]-9*g,o.o[1]+5*g]}
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 // Geblockt: der Stoß staucht den Arm, die Spitze springt hoch, er zieht zurück. Nach dem Schaftstoß richtet sich der Schaft dabei auf, sonst müsste die führende Hand hinter den Rücken greifen
 if(aus==='prallt'){const b=r.b,W=(d,q)=>R.push([hit+d,dazu(H,q)]),e=S.ende,w=e?.55:-.3;W(45,{l:-1,m:[-4,-1],g:3});W(130,{t:1,l:-7-3*b,n:-.05-.03*b,x:-4-3*b,m:[-20-4*b,-3],w:w*(1+.6*b),g:e?0:12,s:4,k:[.03,-.4,0],r:[-4*b,0,0]});W(230,{t:1,l:-9-3*b,n:-.06-.02*b,x:-6-2*b,m:[e?-24:-28,1],w:e?1.25:w*.4,g:e?1:17,s:6,r:[-5*b,0,0]});R.push([hit+300+230*r.zurueck,D])}
 else R.push([R[R.length-1][0]+(K[K.length-1][0]-K[K.length-2][0])*r.zurueck,D]);
 return m[key]=R}

// ══════ Was hat der Kampf entschieden? Nur mitlesen ══════
const AUSGANG=new WeakMap(),jetzt=()=>M.s.battle?.time||0;
{const R=M.combatResponses,hoer=(n,was)=>{const f=R&&R[n];if(f)R[n]=function(a,b){const r=f.apply(this,arguments);try{if(a&&typeof a==='object'&&!(n==='impact'?arguments[3]:arguments[2]===true))AUSGANG.set(a,{t:jetzt(),was,wen:b})}catch(e){}return r}};hoer('impact','trifft');hoer('block','prallt');for(const n of['miss','evade','whiff'])hoer(n,'vorbei')}

// ══════ Welche Ausführung? Fest je Schlag, eigener Darstellungszufall, nie zweimal dieselbe hintereinander ══════
const LETZTE=new WeakMap(),links=z=>z.w.hand==='l',fuehrt=z=>!!SCHLAG[z.w.id]&&!z.w.ammo,stufe=z=>z.koennen?z.koennen.stufe:6;
const beide=z=>z.w.hand!=='l'&&z.arm.l&&z.arm.r&&!M.usableShield?.(z.a),satz=z=>SCHLAG[z.w.id][beide(z)?'zwei':'ein'][z.schlag.art];
function wahl(z){const s=z.schlag;let q=LETZTE.get(z.a);if(q&&q.nr===s.nr&&q.art===s.art&&q.id===z.w.id&&Math.abs(q.tT-s.tT)<.5)return q;const x=z.wurf(s.nr*7+3),L=satz(z);let i=Math.min(2,Math.floor(x*3));
 if(q&&q.art===s.art&&q.i===i&&s.t0-q.tT<3)i=(i+1+(z.wurf(s.nr*11+5)<.5?1:0))%3;
 // Nah dran nimmt er das Schaftende, weiter weg kommt es nicht hin
 if(s.art==='slash'){if(z.abstand>NAHKAMPF&&i===1)i=x*7%1<.5?0:2;else if(z.abstand<46)i=1}
 const f=N.speer.nur;if(f!=null)i=f;q={nr:s.nr,art:s.art,id:z.w.id,tT:s.tT,i,S:L[i],aus:null,wen:null,los:null};LETZTE.set(z.a,q);return q}
// Beim ersten Bild nach dem Treffer festgehalten
function ausgang(z,q){const s=z.schlag;if(!s.traf)return'vorbei';if(!q.aus){const e=AUSGANG.get(z.a),da=e&&jetzt()-e.t<.12+s.nach*2?e:null;q.aus=N.speer.zwang||(da?da.was:'vorbei');q.wen=da&&da.wen||M.s.battle?.actors.find(x=>x.id===s.wen)||null}return q.aus}
const bild=(z,q)=>forme(q.S,z.w.id,stufe(z),ausgang(z,q)),faellt=v=>!v||v.down||v.fallTimer>0||v.g&&v.g.dead;
// Ab wann er die Spitze herauszieht: planmäßig, oder sofort, wenn der Getroffene zu Boden geht
function los(z,q){const plan=ausgang(z,q)==='trifft'&&!q.S.hieb&&!q.S.ende?HAFT(stufe(z),z.w.id):.02;if(q.los==null&&(z.schlag.nach>=plan||faellt(q.wen)))q.los=Math.min(plan,z.schlag.nach);return q.los??plan}
// Die führende Hand für alle, die ihre Lage lesen; genau auf den Schaft legt sie der Kern
const fuehre=p=>{p.o=[p.m[0]+p.g*Math.cos(p.w),p.m[1]+p.g*Math.sin(p.w)];p.vorn=true;return p};

// Abstand halten: Die Spitze steht nie im Gegner. Erst geht der Schaft durch die Hand zurück, dann stellt er sich steiler. u = wie sehr das gilt
function halte(p,z,zwei,u=1){const L=LANG[z.w.id],max=z.abstand-13-(p.x||0),m0=p.m[0],w0=p.w,g0=p.g;let zu=m0+Math.cos(w0)*L-max;if(!(zu>0&&u>0&&Math.cos(w0)>0))return p;const d=Math.min(zu,Math.max(0,m0+(zwei?17:13)));let x=m0-d,w=w0;zu=(max-x)/L;if(Math.cos(w)>zu)w=-Math.max(Math.acos(kl(zu,.2,1)),Math.abs(Math.min(0,w)));
 p.m=[m0-d*u,p.m[1]];p.w=w0+(w-w0)*u;if(zwei)p.g=g0+d*.6*u;return p}
zug('speer-wache',{rang:0,weich:.24,lauf:true,ellbogen:true,gilt:z=>(fuehrt(z)&&z.abstand<150||z.w.id==='javelin'&&!(z.a.wind>0||z.a.swing>0||z.a.state==='retreat'))&&z.a.target!=null&&!z.a.surrendered?{key:fuehrt(z)&&beide(z)?2:1,links:links(z)}:false,
 haltung:z=>{const id=z.w.id,l=z.koennen?z.koennen.eigen:6,r=regler(l),zwei=fuehrt(z)&&beide(z),D=wache(id,zwei,l),v=z.wurf(1)*6,p=federn(z.t,v,{takt:zw(1.5,.85,r.s),stark:zw(1.05,.45,r.s),basis:zwei?Object.assign({o:[16,-41]},D):D});
  // Die Spitze zittert beim Tölpel, beim Könner tastet sie ruhig vor und zurück, der Schaft läuft dabei durch die Hand
  p.w=D.w+Math.sin(z.t*zw(3.2,1.8,r.s)+v)*zw(.1,.03,r.s);const tast=Math.sin(z.t*zw(1.3,1.9,r.s)+v)*zw(1,2.6,r.s);p.m=[p.m[0]+tast,p.m[1]];if(zwei){p.s=D.s;p.g=D.g-tast}
  // Abstand halten: Kommt der Gegner heran, geht der Speer zurück und wird erst dann steiler
  halte(p,z,zwei);
  boden(p,id);return zwei?fuehre(p):p}});
zug('speer-schlag',{rang:20,weich:.12,lauf:true,ellbogen:true,bremst:true,stich:true,zielt:.12,schneide:z=>wahl(z).S.hieb?.8:false,ende:z=>wahl(z).S.ende?ENDE+3:0,
 gilt:z=>{const s=z.schlag;if(!fuehrt(z)||!s||!SCHLAG[z.w.id].ein[s.art])return false;const q=wahl(z),K=bild(z,q);return s.nach*1000>K[K.length-1][0]-q.S.hit?false:{key:s.nr,links:links(z)}},
 daneben:z=>ausgang(z,wahl(z))==='vorbei',steckt:z=>({bis:los(z,wahl(z)),weg:.05}),
 haltung:z=>{const s=z.schlag,q=wahl(z),S=q.S,zwei=S.K[0][1]===G2,ms=schlagzeit(s,S.hit),p=kurve(bild(z,q),ms);
  // Nah am Gegner bleibt der Körper weg, sonst steckten die Köpfe ineinander. Den Rest macht die Hand, die weiter hinten bleibt
  {const nah=kl((74-z.abstand)/30,0,1),u=ms<S.hit?sanft(ms/S.hit*1.4-.3):1-sanft((ms-S.hit)/300);p.x-=8*nah*u;p.l-=5*nah*u;p.n-=.04*nah*u}
  if(ms>S.hit){const nah=kl((78-z.abstand)/30,0,1),u=sanft((ms-S.hit)/90),g=(v,max)=>v>max?v-(v-max)*nah*u:v;p.l=g(p.l,6);p.x=g(p.x,1);p.n=g(p.n,.03)}
  if(ms>S.hit)halte(p,z,zwei,sanft((ms-S.hit-(S.hieb?60:90)-(ausgang(z,q)==='trifft'?HAFT(stufe(z),z.w.id)*1000:0))/120));
  if(!S.ende)boden(p,z.w.id);return zwei?fuehre(p):p},
 wende:(a,s)=>{const q=LETZTE.get(a),S=q&&s.art==='spin'&&q.S;if(!S||!S.dreh||s.nach>0)return 0;const u=kl((schlagzeit(s,S.hit)-S.dreh[0])/(S.dreh[1]-S.dreh[0]),0,1);return u*u*(3-2*u)*.45+u**1.5*.55}});
N.speer={SCHLAG,forme,wache,HAFT,NAHKAMPF,ausgang:a=>LETZTE.get(a)?.aus||null,wahl:a=>LETZTE.get(a)?.S.name||null,nur:null,zwang:null};
})();
