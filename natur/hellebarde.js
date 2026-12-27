// WAS DIE DATEI TUT: FS26 (NATUERLICH_FAHRPLAN.md): Hellebarde. Stich, weiter Hieb, Überkopfhieb und Drehhieb, je drei Ausführungen, dazu der Haken nach dem Bein, Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs26=0.
// Beide Hände am Schaft, und sie wandern: g = Abstand der vorderen Hand von der hinteren (beim Ausholen weit vorn, im Hieb rutscht sie zurück, der Kreis wird groß) · d = der Schaft rückt in der hinteren Hand vor (sie greift ganz am Ende, großer Radius) oder zurück (kurz gefasst, wenn der Gegner nah ist).
// In den Schlüsselbildern ist m die vordere Hand, sie trägt die Waffe. Die hintere rechnet griffe() daraus. Große Bögen liegen wie in zweihand.js auf einem geneigten Kreis (w, q, zeig).
// Getroffen wird mit dem Beil, wenn der Abstand passt, sonst mit dem langen Dorn davor.
// Nach dem Treffer zieht das schwere Eisen den Mann (NACH, je Richtung drei Wege): gerissen (Stufe 1, bis 5 gemischt) · gefangen (5 bis 7) · Schwung (ab 8, die Waffe läuft im Kreis weiter). Alles langsamer als beim Zweihandschwert, auch das Umdrehen (weich der Wache).
// Haken: Trifft ein Hieb ein Bein und steht der Gegner nah genug, fährt er tief hinter die Wade, der rückwärts zeigende Zacken des Beils hakt ein, und er zieht. Das Bein rückt im Bild ein Stück mit (riss, gelesen in kern.js), sein Platz im Kampf bleibt gleich.
// Links geführt oder mit krankem Arm: eine Hand in der Mitte des Schafts. Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.hellebarde)return;const{mische,kurve,schlagzeit,federn,zug}=N.kern;
const ID='halberd',TAU=Math.PI*2,LANG=61.6,BEIL=36,ZACKEN=31,RADIUS=14,DMIN=-15,DMAX=11,HAKWEIT=114,kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};

// ══════ Grundhaltung ══════
const G={t:5,l:1.5,n:0,x:-1,r:[14,0,0],f:[-13,0,.08],m:[19,-46],k:[0,0,.3],w:-.42,q:1,s:8,g:22},P=o=>Object.assign({},G,o);
// Tölpel: schmal, das Eisen zieht die Spitze herunter, die Hände kleben eng beieinander. Legende: tief und breit, die Hände weit auseinander, die Spitze ruhig vor dem Gesicht des Gegners
const TOELPEL=P({t:2,l:5.5,n:.035,x:0,r:[7,0,0],f:[-7,0,0],m:[19,-39],k:[.06,1.3,.9],w:-.2,s:5,g:12}),LEGENDE=P({t:7,l:1,n:-.005,x:-1.5,r:[16,0,0],f:[-15,0,.14],m:[20,-49],k:[-.02,-.3,.6],w:-.52,s:9,g:26}),WACHE=[];
const wache=l=>WACHE[l]||(WACHE[l]=(s=>s<.5?mische(TOELPEL,G,s*2):mische(G,LEGENDE,s*2-1))((l-1)/9));

// ══════ Schlüsselbilder bis zum Treffer: [ms, Haltung] ══════ e = volle Kreise bis zum Treffer · nach = welcher Nachschwung · sinn = Drehrichtung
const SCHLAG={
 slash:[
  // Steil hochgestellt, dann fällt das Eisen schräg herunter, die vordere Hand rutscht zur hinteren
  {name:'Weiter Hieb',hit:400,e:0,sinn:1,nach:'tief',K:[[0,G],
   [120,P({t:6,l:-1,n:-.02,x:-1,m:[14,-60],w:-1.2,g:20,s:4,k:[.02,-.3,0]})],
   [240,P({t:8,l:-7,n:-.08,x:-4,m:[4,-71],w:-2.15,g:16,s:-3,r:[14,-1,-.1],f:[-13,0,0],k:[.05,-.8,0]})],
   [315,P({t:8,l:1,n:-.01,x:3,m:[9,-72],w:-2.05,q:.95,g:14,s:2,r:[22,0,0],f:[-13,0,.45],k:[.03,-.8,0]})],
   [360,P({t:8,l:9,n:.05,x:7,m:[25,-67],w:-1.3,q:.9,g:12,s:8,r:[22,0,0],f:[-13,0,.6]})],
   [400,P({t:9,l:14,n:.1,x:9,m:[38,-53],w:-.18,q:.9,g:8,s:11,r:[22,0,0],f:[-13,0,.75],k:[-.05,0,0]})]]},
  // Flach um den Leib herum, das Eisen kommt am Betrachter vorbei nach vorn
  {name:'Querhieb',hit:400,e:-1,sinn:-1,nach:'quer',K:[[0,G],
   [110,P({t:7,l:0,n:-.02,x:-1,m:[9,-62],w:-2,g:14,s:0,k:[.02,-.2,.2]})],
   [225,P({t:11,l:-6,n:-.06,x:-5,m:[-7,-50],w:-3.05,q:.6,g:14,s:-8,r:[15,0,0],f:[-13,0,0],k:[.05,-.5,.4]})],
   [305,P({t:11,l:0,n:-.01,x:2,m:[-2,-51],w:-3.6,q:.36,g:14,s:-3,r:[22,0,0],f:[-13,0,.45]})],
   [355,P({t:10,l:8,n:.04,x:7,m:[18,-52],w:-4.7,q:.34,g:12,s:7,r:[22,0,0],f:[-13,0,.6]})],
   [400,P({t:9,l:13,n:.08,x:9,m:[37,-51],w:-TAU+.06,q:.36,g:8,s:12,r:[22,0,0],f:[-13,0,.75],k:[-.04,0,0]})]]},
  // Von hinten unten herauf
  {name:'Aufschwung',hit:400,e:-1,sinn:-1,nach:'hoch',K:[[0,G],
   [110,P({t:7,l:1,n:-.01,x:-1,m:[9,-61],w:-2.1,g:14,s:0,k:[.02,0,.3]})],
   [225,P({t:13,l:-3,n:-.04,x:-5,m:[-7,-44],w:-3.35,q:.8,g:13,s:-7,r:[15,0,0],f:[-13,0,.05],k:[.03,0,.8]})],
   [305,P({t:13,l:3,n:.01,x:2,m:[-1,-43],w:-3.75,q:.5,g:13,s:-2,r:[22,0,0],f:[-13,0,.45],k:[0,0,.6]})],
   [355,P({t:10,l:9,n:.05,x:7,m:[18,-44],w:-4.75,q:.42,g:12,s:7,r:[22,0,0],f:[-13,0,.65]})],
   [400,P({t:6,l:12,n:.06,x:8,m:[36,-51],w:-TAU+.2,q:.7,g:8,s:11,r:[22,0,0],f:[-13,0,.75],k:[-.02,-.5,0]})]]},
  // Nur nach einem Bein: tief herunter, weiter Schritt, die Spitze fährt hinter der Wade vorbei
  {name:'Haken nach dem Bein',hit:400,e:0,sinn:0,nach:'haken',haken:1,K:[[0,G],
   [120,P({t:7,l:0,n:-.01,x:-2,m:[14,-50],w:-.85,g:22,s:6})],
   [240,P({t:10,l:-5,n:-.04,x:-4,m:[7,-52],w:-1.25,g:22,s:3,r:[15,-1,-.1],f:[-13,0,0],k:[.02,0,.6]})],
   [320,P({t:13,l:5,n:.03,x:5,m:[20,-47],w:-.5,g:20,s:7,r:[25,-1,-.1],f:[-13,0,.5],k:[-.03,.2,1]})],
   [368,P({t:14,l:12,n:.07,x:10,m:[32,-39],w:.12,g:14,s:9,r:[28,0,0],f:[-14,0,.75],k:[-.06,.3,.9]})],
   [400,P({t:14.5,l:15,n:.1,x:13,m:[39,-32],w:.2,g:9,s:10,r:[28,0,0],f:[-14,0,.9],k:[-.08,.3,.7]})]]}],
 thrust:[
  {name:'Stich aus der Hüfte',hit:400,e:0,sinn:0,nach:'stich',K:[[0,G],
   [135,P({t:7,l:0,n:-.01,x:-2,m:[15,-40],w:-.24,g:26,s:9})],
   [270,P({t:9,l:-5,n:-.04,x:-5,m:[11,-39],w:-.17,g:28,s:11,r:[14,-1,-.1],f:[-13,0,0],k:[.03,0,.3]})],
   [347,P({t:8,l:5,n:.02,x:4,m:[17,-41],w:-.13,g:20,s:8,r:[23,-1,-.05],f:[-13,0,.5]})],
   [400,P({t:8,l:14,n:.08,x:11,m:[36,-46],w:-.06,g:7,s:6,r:[23,0,0],f:[-13,0,.8],k:[-.05,-.4,0]})]]},
  // Der Schaft geht über den gesenkten Kopf, der Dorn senkt sich über die Deckung
  {name:'Hoher Stich',hit:400,e:0,sinn:0,nach:'stich',K:[[0,G],
   [135,P({t:5,l:0,n:-.02,x:-1,m:[15,-60],w:-.5,g:21,s:9,k:[.03,-.3,1.6]})],
   [270,P({t:4,l:-5,n:-.05,x:-4,m:[18,-77],w:.1,g:21,s:8,r:[14,-2,-.15],f:[-13,0,0],k:[.05,-.6,4.6]})],
   [347,P({t:4,l:4,n:.01,x:4,m:[22,-76],w:.2,g:17,s:8,r:[21,-1,-.05],f:[-13,0,.5],k:[.03,-.4,4.6]})],
   [400,P({t:6,l:13,n:.08,x:10,m:[35,-61],w:.2,g:7,s:6,r:[21,0,0],f:[-13,0,.8],k:[-.03,0,1]})]]},
  {name:'Tiefer Stich',hit:400,e:0,sinn:0,nach:'stich',K:[[0,G],
   [135,P({t:9,l:3,n:.02,x:-1,m:[16,-41],w:-.22,g:24,s:9,k:[-.02,.4,1]})],
   [270,P({t:14,l:0,n:0,x:-4,m:[12,-39],w:-.18,g:28,s:11,r:[17,0,0],f:[-13,0,.15],k:[-.04,.5,2]})],
   [347,P({t:14,l:7,n:.03,x:5,m:[18,-39],w:-.2,g:20,s:8,r:[25,0,0],f:[-13,0,.55],k:[-.05,.4,1.4]})],
   [400,P({t:12,l:15,n:.09,x:12,m:[36,-42],w:-.16,g:7,s:6,r:[25,0,0],f:[-14,0,.9],k:[-.08,-.2,.6]})]]}],
 overhead:[
  // Das Eisen steht hoch über ihm, dann fällt der ganze Mann mit herunter
  {name:'Spalter',hit:600,e:0,sinn:1,nach:'tief',K:[[0,G],
   [170,P({t:4,l:-1,n:-.02,x:-1,m:[14,-65],w:-1.4,g:21,s:4,k:[.03,-.4,0]})],
   [385,P({t:0,l:-7,n:-.1,x:-5,m:[4,-72],w:-2.3,g:17,s:0,r:[15,-4,-.22],f:[-13,0,0],k:[.08,-1,-.4]})],
   [500,P({t:3,l:1,n:-.02,x:3,m:[11,-74],w:-2.3,g:14,s:3,r:[23,-1,-.1],f:[-13,0,.45],k:[.05,-1,0]})],
   [557,P({t:8,l:9,n:.06,x:8,m:[26,-70],w:-1.45,g:10,s:9,r:[23,0,0],f:[-13,0,.7],k:[-.02,-.5,0]})],
   [600,P({t:9,l:15,n:.12,x:10,m:[38,-55],w:-.2,g:7,s:10,r:[23,0,0],f:[-13,0,.85],k:[-.08,0,0]})]]},
  // Knie hoch, ein weiter Satz trägt den Hieb
  {name:'Schritthieb',hit:600,e:0,sinn:1,nach:'tief',K:[[0,G],
   [160,P({t:8,l:1,n:0,x:-3,m:[15,-62],w:-1.25,g:21,s:4,r:[10,0,0]})],
   [380,P({t:1,l:-6,n:-.09,x:-5,m:[4,-70],w:-2.05,g:19,s:0,r:[16,-10,-.35],f:[-13,0,.05],k:[.08,-1,-.4]})],
   [495,P({t:0,l:1,n:-.03,x:6,m:[10,-73],w:-2.25,g:15,s:3,r:[26,-7,-.2],f:[-13,0,.6],k:[.05,-1,0]})],
   [555,P({t:8,l:9,n:.06,x:11,m:[26,-69],w:-1.45,g:10,s:9,r:[28,0,0],f:[-13,0,.85],k:[-.02,-.5,0]})],
   [600,P({t:10,l:14,n:.11,x:13,m:[38,-54],w:-.18,g:7,s:10,r:[28,0,0],f:[-13,0,1],k:[-.08,0,0]})]]},
  // Einmal flach über dem Kopf herum, dann herunter
  {name:'Kreishieb',hit:600,e:-1,sinn:-1,nach:'tief',K:[[0,G],
   [135,P({t:5,l:-1,n:-.01,x:-1,m:[12,-64],w:-1.8,q:.8,g:16,s:0,k:[.02,-.5,0]})],
   [240,P({t:3,l:-4,n:-.05,x:-3,m:[4,-75],w:-3.14,q:.28,g:11,s:-4,r:[14,0,0],f:[-13,0,0],k:[.05,-.6,0]})],
   [325,P({t:3,l:-1,n:-.02,x:-1,m:[8,-76],w:-4.71,q:.18,g:11,s:1,r:[15,0,0],f:[-13,0,.1],k:[.03,-.3,0]})],
   [405,P({t:2,l:1,n:-.01,x:0,m:[14,-76],w:-6.28,q:.18,g:11,s:6,r:[15,0,0],f:[-13,0,.2]})],
   [483,P({t:1,l:-3,n:-.06,x:-1,m:[9,-76],w:-7.85,q:.3,g:12,s:3,r:[20,-5,-.2],f:[-13,0,.35],k:[.05,-.8,0]})],
   [540,P({t:4,l:3,n:0,x:5,m:[11,-75],w:-8.45,q:.75,g:12,s:5,r:[23,0,0],f:[-13,0,.6],k:[.02,-.8,0]})],
   [572,P({t:9,l:10,n:.07,x:8,m:[26,-69],w:-7.7,g:9,s:9,r:[23,0,0],f:[-13,0,.75],k:[-.02,-.5,0]})],
   [600,P({t:9,l:15,n:.12,x:10,m:[38,-55],w:-TAU-.2,g:7,s:10,r:[23,0,0],f:[-13,0,.85],k:[-.08,0,0]})]]}],
 spin:[
  {name:'Weiter Wirbel',hit:400,e:-1,sinn:-1,nach:'quer',dreh:[95,390],K:[[0,G],
   [95,P({t:7,l:0,n:-.02,x:0,m:[9,-61],w:-2,g:14,s:-1,r:[11,0,0],f:[-10,0,.05]})],
   [200,P({t:8,l:-1,n:-.03,x:1,m:[-5,-54],w:-3,q:.7,g:12,s:-6,r:[10,0,0],f:[-9,-2,.2]})],
   [310,P({t:8,l:3,n:.01,x:4,m:[-1,-54],w:-3.55,q:.36,g:12,s:-2,r:[16,-2,-.1],f:[-11,0,.45]})],
   [358,P({t:8,l:8,n:.04,x:7,m:[18,-54],w:-4.75,q:.32,g:11,s:7,r:[21,0,0],f:[-12,0,.6]})],
   [400,P({t:8,l:13,n:.07,x:9,m:[37,-52],w:-TAU+.05,q:.36,g:8,s:12,r:[22,0,0],f:[-13,0,.7],k:[-.03,0,0]})]]},
  {name:'Tiefer Wirbel',hit:400,e:-1,sinn:-1,nach:'hoch',dreh:[95,388],K:[[0,G],
   [95,P({t:11,l:2,n:0,x:0,m:[8,-57],w:-2.1,g:13,s:-1,r:[13,0,0],f:[-11,0,.1],k:[-.02,.5,1]})],
   [200,P({t:14,l:2,n:-.01,x:1,m:[-5,-46],w:-3.2,q:.7,g:12,s:-6,r:[13,0,0],f:[-11,-1,.2],k:[-.03,.5,1.4]})],
   [310,P({t:14,l:5,n:.02,x:4,m:[-1,-45],w:-3.65,q:.42,g:12,s:-2,r:[18,-1,-.1],f:[-12,0,.5],k:[-.03,.5,1]})],
   [358,P({t:13,l:9,n:.05,x:7,m:[19,-45],w:-4.75,q:.38,g:11,s:7,r:[22,0,0],f:[-13,0,.65]})],
   [400,P({t:10,l:13,n:.08,x:9,m:[37,-48],w:-TAU+.2,q:.5,g:8,s:12,r:[22,0,0],f:[-13,0,.75],k:[-.04,0,0]})]]},
  {name:'Fallender Wirbel',hit:400,e:0,sinn:1,nach:'tief',dreh:[90,372],K:[[0,G],
   [90,P({t:7,l:0,n:-.02,x:0,m:[11,-62],w:-1.6,g:18,s:2,r:[11,0,0],f:[-10,0,.05],k:[.02,0,0]})],
   [195,P({t:4,l:-3,n:-.03,x:1,m:[4,-69],w:-2.2,g:15,s:-2,r:[10,0,0],f:[-9,-3,.25],k:[.04,-.5,0]})],
   [305,P({t:3,l:1,n:-.01,x:4,m:[7,-73],w:-2.3,g:13,s:2,r:[17,-4,-.2],f:[-11,0,.5],k:[.03,-1,0]})],
   [360,P({t:7,l:9,n:.05,x:8,m:[24,-68],w:-1.5,g:10,s:8,r:[22,0,0],f:[-13,0,.7],k:[-.01,-.5,0]})],
   [400,P({t:11,l:14,n:.11,x:10,m:[38,-54],w:-.2,g:7,s:10,r:[22,0,0],f:[-13,0,.8],k:[-.05,0,0]})]]}]};

// ══════ Nach dem Treffer: [ms danach, Haltung], w vom Treffer aus gezählt ══════ ab = Dauer bis zur Grundhaltung · e = volle Kreise bis dahin. Gerissen und gefangen haben gleich viele Bilder, sie werden gemischt
const L=o=>P(Object.assign({g:10},o)),NACH={
 tief:{
  // Das Eisen haut in den Sand, er stolpert hinterher und stemmt es wieder hoch, die vordere Hand greift dafür weit vor
  gerissen:{ab:1450,e:0,K:[[65,L({t:13,l:17,n:.15,x:12,m:[35,-38],w:.4,s:11,r:[22,0,0],f:[-13,0,.85],k:[-.03,.5,.6]})],[185,L({t:15,l:18,n:.17,x:16,m:[33,-32],w:.42,s:11,r:[24,0,0],f:[-6,-4,.6],k:[.02,.8,1]})],
   [430,L({t:14,l:16,n:.14,x:19,m:[31,-33],w:.36,g:14,s:10,r:[24,0,0],f:[13,0,.1],k:[.05,.8,1]})],[760,L({t:9,l:-1,n:-.03,x:12,m:[19,-38],w:.34,g:20,s:4,r:[21,0,0],f:[3,0,0],k:[.05,0,.5]})],[1090,L({t:4,l:-1,n:-.03,x:6,m:[16,-44],w:-.3,g:18,s:4,r:[14,0,0],f:[-4,0,0]})]]},
  gefangen:{ab:900,e:0,K:[[65,L({t:11,l:15,n:.12,x:10,m:[34,-41],w:.32,s:11,r:[22,0,0],f:[-13,0,.8],k:[-.03,.4,.4]})],[170,L({t:12,l:14,n:.11,x:10,m:[30,-37],w:.4,g:13,s:10,r:[22,0,0],f:[-13,0,.7],k:[0,.5,.6]})],
   [360,L({t:10,l:9,n:.06,x:7,m:[24,-40],w:.22,g:19,s:9,r:[20,0,0],f:[-13,0,.45]})],[540,L({t:8,l:4,n:.02,x:3,m:[20,-43],w:-.1,g:23,s:8,r:[17,0,0],f:[-13,0,.2]})],[720,L({t:6,l:2,n:0,x:0,m:[19,-45],w:-.35,g:23,s:8})]]},
  // neben dem Leib durch, hinten hoch und über die Schulter wieder nach vorn
  schwung:{ab:760,e:1,K:[[60,L({t:9,l:13,n:.08,x:9,m:[33,-47],w:.35,q:.5,s:10,r:[22,0,0],f:[-13,0,.7]})],[155,L({t:9,l:9,n:.05,x:7,m:[20,-48],w:1.5,q:.32,s:5,r:[22,0,0],f:[-13,0,.5]})],[260,L({t:9,l:2,n:-.01,x:3,m:[2,-52],w:2.75,q:.4,s:-4,r:[20,0,0],f:[-13,0,.3],k:[.02,-.3,.2]})],
   [385,L({t:8,l:-3,n:-.05,x:-1,m:[-1,-59],w:3.75,q:.85,g:12,s:-4,r:[18,0,0],f:[-13,0,.15],k:[.03,-.5,.1]})],[540,L({t:7,l:0,n:-.02,x:-1,m:[11,-56],w:4.9,g:17,s:3,r:[16,0,0]})]]}},
 quer:{
  gerissen:{ab:1450,e:0,K:[[65,L({t:9,l:15,n:.1,x:11,m:[36,-50],w:-.12,q:.4,s:13,r:[22,0,0],f:[-13,0,.85],k:[-.02,0,0]})],[200,L({t:8,l:15,n:.1,x:15,m:[35,-51],w:-.3,q:.4,s:14,r:[20,-3,.1],f:[-2,-3,.4],k:[.06,.4,0]})],
   [450,L({t:9,l:15,n:.11,x:17,m:[34,-46],w:-.1,q:.5,s:13,r:[14,0,0],f:[18,0,0],k:[.08,.5,.3]})],[760,L({t:11,l:12,n:.09,x:14,m:[31,-38],w:.32,q:.8,g:15,s:10,r:[25,0,0],f:[4,0,.2],k:[.04,.6,.8]})],[1090,L({t:6,l:3,n:0,x:7,m:[18,-41],w:.05,g:18,s:5,r:[16,0,0],f:[-4,0,.1]})]]},
  gefangen:{ab:900,e:0,K:[[65,L({t:8,l:13,n:.09,x:10,m:[35,-51],w:-.18,q:.4,s:13,r:[22,0,0],f:[-13,0,.75]})],[170,L({t:7,l:11,n:.07,x:9,m:[30,-53],w:-.5,q:.6,g:12,s:12,r:[22,0,0],f:[-13,0,.6]})],
   [360,L({t:7,l:7,n:.04,x:6,m:[25,-53],w:-.72,q:.85,g:18,s:10,r:[20,0,0],f:[-13,0,.4]})],[540,L({t:6,l:4,n:.02,x:3,m:[21,-50],w:-.68,g:22,s:9,r:[17,0,0],f:[-13,0,.2]})],[720,L({t:6,l:2,n:0,x:0,m:[19,-47],w:-.55,g:23,s:8})]]},
  // die Hände gehen über den Kopf, das Eisen kreist flach darüber hinweg
  schwung:{ab:760,e:-1,K:[[55,L({t:7,l:12,n:.07,x:9,m:[35,-56],w:-.3,q:.4,s:12,r:[22,0,0],f:[-13,0,.7]})],[150,L({t:4,l:8,n:.03,x:7,m:[21,-70],w:-1.3,q:.3,s:9,r:[22,0,0],f:[-13,0,.5],k:[.02,-.4,0]})],[275,L({t:3,l:2,n:-.02,x:3,m:[8,-75],w:-2.75,q:.28,s:2,r:[20,0,0],f:[-13,0,.3],k:[.03,-.4,0]})],
   [400,L({t:4,l:0,n:-.02,x:0,m:[7,-73],w:-4.3,q:.26,s:0,r:[18,0,0],f:[-13,0,.15],k:[.02,-.3,0]})],[545,L({t:6,l:1,n:-.01,x:-1,m:[17,-62],w:-6,q:.4,g:15,s:6,r:[16,0,0]})]]}},
 hoch:{
  gerissen:{ab:1450,e:0,K:[[65,L({t:3,l:9,n:.03,x:9,m:[31,-66],w:-.75,s:9,r:[22,0,0],f:[-13,0,.8],k:[.02,-.8,0]})],[180,L({t:0,l:-3,n:-.08,x:2,m:[14,-73],w:-1.8,s:4,r:[19,-4,-.3],f:[-13,0,.4],k:[.08,-1.2,-.4]})],
   [410,L({t:3,l:-11,n:-.16,x:-7,m:[0,-69],w:-2.45,s:-2,r:[10,-6,-.4],f:[-20,0,0],k:[.12,-1.2,0]})],[730,L({t:9,l:-8,n:-.09,x:-11,m:[2,-59],w:-2.3,g:14,s:-2,r:[-1,0,0],f:[-24,0,.1],k:[.05,-.4,.6]})],[1090,L({t:5,l:2,n:0,x:-5,m:[14,-51],w:-1.2,g:16,s:3,r:[6,0,0],f:[-17,0,.05]})]]},
  gefangen:{ab:900,e:0,K:[[65,L({t:4,l:10,n:.04,x:8,m:[31,-64],w:-.65,s:10,r:[22,0,0],f:[-13,0,.75],k:[.02,-.7,0]})],[170,L({t:3,l:5,n:-.01,x:6,m:[20,-70],w:-1.45,s:7,r:[22,0,0],f:[-13,0,.55],k:[.04,-.8,0]})],
   [360,L({t:4,l:2,n:-.02,x:3,m:[16,-63],w:-1.6,g:15,s:5,r:[19,0,0],f:[-13,0,.3],k:[.02,-.4,0]})],[540,L({t:5,l:2,n:-.01,x:1,m:[17,-55],w:-1.15,g:20,s:6,r:[16,0,0],f:[-13,0,.15]})],[720,L({t:5,l:2,n:0,x:-1,m:[19,-48],w:-.7,g:22,s:8})]]},
  schwung:{ab:700,e:0,K:[[55,L({t:4,l:10,n:.04,x:8,m:[31,-63],w:-.55,s:10,r:[22,0,0],f:[-13,0,.7],k:[.02,-.6,0]})],[145,L({t:3,l:6,n:0,x:6,m:[20,-70],w:-1.35,s:7,r:[22,0,0],f:[-13,0,.5],k:[.03,-.7,0]})],[250,L({t:4,l:0,n:-.04,x:2,m:[9,-68],w:-2.05,g:13,s:2,r:[20,0,0],f:[-13,0,.3],k:[.03,-.6,0]})],
   [370,L({t:6,l:-1,n:-.03,x:-1,m:[10,-61],w:-1.9,g:18,s:1,r:[18,0,0],f:[-13,0,.15]})],[520,L({t:7,l:0,n:-.01,x:-1,m:[16,-54],w:-1.1,g:23,s:6,r:[16,0,0]})]]}},
 // Der Dorn kommt erst durch die Hände zurück, dann richtet er sich auf
 stich:{
  gerissen:{ab:1250,e:0,K:[[70,L({t:9,l:16,n:.12,x:13,m:[37,-45],w:.08,s:8,r:[23,0,0],f:[-13,0,.9],k:[-.02,0,0]})],[200,L({t:11,l:17,n:.15,x:18,m:[35,-41],w:.24,s:9,r:[25,0,0],f:[-2,-4,.5],k:[.03,.6,.8]})],
   [430,L({t:12,l:13,n:.1,x:18,m:[31,-37],w:.34,g:15,s:9,r:[25,0,0],f:[13,0,.1],k:[.05,.8,1]})],[700,L({t:8,l:1,n:-.02,x:11,m:[18,-40],w:.18,g:22,s:6,r:[21,0,0],f:[3,0,0]})],[960,L({t:4,l:1,n:-.01,x:5,m:[17,-43],w:-.15,g:16,s:5,r:[14,0,0],f:[-5,0,0]})]]},
  gefangen:{ab:740,e:0,K:[[45,L({t:8,l:14,n:.08,x:11,m:[36,-46],w:.01,g:8,s:6,r:[23,0,0],f:[-13,0,.8]})],[150,L({t:8,l:8,n:.04,x:7,m:[22,-43],w:-.02,g:20,s:9,r:[23,0,0],f:[-13,0,.55]})],[270,L({t:8,l:1,n:0,x:2,m:[14,-41],w:-.1,g:28,s:10,r:[20,0,0],f:[-13,0,.35]})],[420,L({t:7,l:1,n:0,x:0,m:[17,-43],w:-.22,g:26,s:9,r:[17,0,0],f:[-13,0,.2]})],[590,L({t:6,l:2,n:0,x:-1,m:[19,-45],w:-.34,g:23,s:8})]]},
  schwung:{ab:540,e:0,K:[[30,L({t:8,l:14,n:.08,x:11,m:[36,-46],w:0,g:8,s:6,r:[23,0,0],f:[-13,0,.8]})],[110,L({t:8,l:6,n:.02,x:5,m:[18,-42],w:-.05,g:24,s:9,r:[23,0,0],f:[-13,0,.5]})],[195,L({t:8,l:-1,n:-.02,x:0,m:[12,-41],w:-.16,g:28,s:11,r:[20,0,0],f:[-13,0,.25]})],[300,L({t:7,l:0,n:-.01,x:-1,m:[16,-44],w:-.3,g:28,s:10,r:[18,0,0],f:[-13,0,.15]})],[420,L({t:7,l:1,n:0,x:-1,m:[19,-47],w:-.42,g:27,s:9,r:[16,0,0]})]]}},
 // Eingehakt: er setzt sich nach hinten, die Hände ziehen, dann kommt das Eisen mit einem Ruck frei
 haken:{
  gerissen:{ab:1350,e:0,K:[[70,L({t:15,l:14,n:.09,x:12,m:[38,-35],w:-.02,g:11,s:10,r:[28,0,0],f:[-14,0,.85],k:[-.05,.4,.8]})],[230,L({t:14,l:6,n:0,x:10,m:[29,-37],w:-.05,g:17,s:8,r:[28,0,-.1],f:[-14,0,.4],k:[.03,0,.6]})],
   [400,L({t:12,l:-11,n:-.15,x:-3,m:[6,-43],w:-.16,g:22,s:5,r:[22,-4,-.35],f:[-19,0,0],k:[.1,-1,.2]})],[680,L({t:9,l:-8,n:-.09,x:-9,m:[6,-44],w:-.4,g:20,s:5,r:[2,0,0],f:[-22,0,.05],k:[.05,-.4,.6]})],[1000,L({t:4,l:2,n:0,x:-3,m:[15,-43],w:-.45,g:16,s:5,r:[8,0,0],f:[-13,0,0]})]]},
  gefangen:{ab:950,e:0,K:[[70,L({t:15.5,l:13,n:.07,x:11,m:[37,-35],w:-.03,g:12,s:10,r:[27,0,0],f:[-15,0,.75],k:[-.05,.4,.9]})],[200,L({t:15,l:5,n:-.01,x:8,m:[26,-37],w:-.07,g:20,s:9,r:[27,0,-.08],f:[-17,0,.15],k:[.02,0,.8]})],
   [330,L({t:13,l:-8,n:-.1,x:-4,m:[8,-41],w:-.14,g:24,s:8,r:[24,0,-.15],f:[-18,0,0],k:[.05,-.4,.4]})],[510,L({t:9,l:-3,n:-.04,x:-3,m:[11,-44],w:-.5,g:24,s:8,r:[18,0,0],f:[-16,0,0]})],[730,L({t:6,l:1,n:0,x:-1,m:[17,-46],w:-.5,g:23,s:8,r:[15,0,0]})]]},
  schwung:{ab:760,e:0,K:[[60,L({t:16,l:12,n:.06,x:10,m:[36,-35],w:-.04,g:13,s:10,r:[27,0,0],f:[-15,0,.7],k:[-.05,.4,1]})],[180,L({t:16,l:5,n:-.01,x:7,m:[25,-37],w:-.08,g:22,s:10,r:[27,0,-.06],f:[-18,0,.1],k:[0,.1,1]})],
   [280,L({t:14,l:-7,n:-.09,x:-4,m:[7,-41],w:-.16,g:27,s:9,r:[24,0,-.1],f:[-18,0,0],k:[.03,-.2,.6]})],[430,L({t:10,l:-3,n:-.04,x:-3,m:[11,-45],w:-.6,g:27,s:9,r:[19,0,0],f:[-17,0,.05]})],[590,L({t:8,l:0,n:-.01,x:-2,m:[18,-48],w:-.6,g:26,s:9,r:[17,0,0],f:[-15,0,.1]})]]}}};

// ══════ Dieselben Schlüsselbilder für jede Stufe und jeden Ausgang ══════ (Regler aus koennen.js, Tabelle im Fahrplan)
const OHNE={stufe:6,s:5/9,b:4/9,ausholen:.94,verrat:1,kraft:.84,fuss:.66,nach:1.02,zurueck:.96,offen:.38},regler=l=>N.koennen?N.koennen.regler(l):OHNE,MERK=new WeakMap();
// Sekunden, die der Dorn im Körper bleibt, und wie lange der Haken zieht
const HAFT=l=>zw(.17,.06,regler(l).s),HAKEN=l=>({ab:.02,bis:zw(.29,.21,regler(l).s),weg:.07});
function setze(p,D,g){const o={},plus=(k,w)=>Array.isArray(D[k])?D[k].map((v,i)=>v+(p[k][i]-G[k][i])*w):D[k]+(p[k]-G[k])*w;for(const k of['t','l','n','x','k'])o[k]=plus(k,g.koerper);for(const k of['r','f'])o[k]=plus(k,1);
 o.m=[zw(D.m[0],p.m[0],g.hand),zw(D.m[1],p.m[1],g.hand)];o.s=zw(D.s,p.s,g.hand);o.g=zw(D.g,p.g,g.hand);o.w=p.w;o.q=p.q;return o}
const dazu=(p,d)=>{const o=Object.assign({},p);for(const k of['t','l','n','x','w','s','g'])if(d[k])o[k]+=d[k];for(const k of['m','r','f','k'])if(d[k])o[k]=o[k].map((v,i)=>v+(d[k][i]||0));return o};
const wege=(S,l)=>{const T=NACH[S.nach];if(l>=8)return T.schwung;const u=kl((l-1)/4,0,1),a=T.gerissen,b=T.gefangen;return{ab:zw(a.ab,b.ab,u),e:0,K:a.K.map(([ms,p],i)=>[zw(ms,b.K[i][0],u),mische(p,b.K[i][1],u)])}};
function forme(S,stufe,aus='vorbei'){let m=MERK.get(S);if(!m)MERK.set(S,m={});const key=stufe+aus;if(m[key])return m[key];
 const D=wache(stufe),r=regler(stufe),{K,hit}=S,E=TAU*S.e,off=r.offen,b=r.b,R=[[0,D]];let H=null;
 const Z=ms=>{const u=ms/hit;return Math.min(hit*Math.pow(u,1/zw(1,r.verrat,.7)),hit-(hit-ms)*.55)};
 for(let i=1;i<K.length;i++){const[ms,p]=K[i],u=ms/hit;let o,T;
  if(ms<hit){// Ausholen: den Tölpel zieht das Eisen weit nach hinten, die Legende stellt es nur hoch. Kurz vor dem Treffer sind alle auf derselben Bahn
   const e=1-u**5;T=S.dreh||S.e?ms:Z(ms);const a=kl(r.ausholen,.66,1.12);o=setze(p,D,{koerper:1+(kl(r.ausholen,.55,1.3)-1)*e,hand:1+(Math.min(a,1.05)-1)*e});if(!S.e)o.w=zw(D.w,p.w,1+(kl(a,.72,1.04)-1)*kl(e*1.6,0,1));
   const zg=Math.sin(Math.PI*kl(u*1.15,0,1))*off;o.l-=4*zg;o.n-=.05*zg;o.x-=3*zg;o.g=Math.max(7,o.g-4*zg);if(!S.dreh)o.r=[o.r[0]-2*zg,o.r[1]-3*zg,o.r[2]-.15*zg]}
  else{T=hit;o=setze(p,D,{koerper:r.kraft,hand:1});o.f[2]=zw(D.f[2],p.f[2],Math.min(1,r.fuss));H=o}
  if(T>R[R.length-1][0]+4)R.push([T,o])}
 if(aus==='prallt'){// Das Eisen springt zurück, beide Arme zittern nach, die vordere Hand greift schnell wieder vor. Der Tölpel taumelt
  const p=dazu(H,{t:Math.min(0,8-H.t),l:Math.min(0,11-H.l),n:Math.min(0,.06-H.n)}),W=(d,q)=>R.push([hit+d,dazu(p,q)]),y=S.nach==='hoch'?1:-1,st=S.nach==='stich'||S.nach==='haken'?.45:1;
  W(45,{l:-2,m:[-3,y],w:.06*y});W(155,{t:1,l:-9-5*b,n:-.08-.05*b,x:-5-4*b,m:[-16-3*b,-5*st],w:(-.9-.1*b)*st,g:7,s:-4,k:[.04,-.6,0],r:[-6*b,-2*b,-.1*b],f:[-3*b,0,0]});
  W(240,{t:2,l:-9-4*b,n:-.07-.04*b,x:-5-4*b,m:[-17-2*b,-2],w:(-.72-.05*b)*st,g:10,s:-4,k:[.03,-.3,.3],r:[-8*b,0,0],f:[-6*b,0,0]});W(330,{t:2,l:-9-3*b,n:-.06-.03*b,x:-5-4*b,m:[-17-2*b,-1],w:(-.85-.05*b)*st,g:12,s:-3,r:[-9*b,0,0],f:[-8*b,0,0]});
  R.push([hit+470+380*r.zurueck,Object.assign({},D,{w:D.w+E})])}
 else{const T=wege(S,stufe),satt=aus==='trifft'&&S.nach!=='haken'?.82:1,spaet=aus!=='trifft'||S.haken?0:S.nach==='stich'?HAFT(stufe)*1000-20:35/* im Körper wird sie langsamer */;for(const[ms,p]of T.K){const o=mische(H,Object.assign({},p,{w:p.w+E}),satt);o.w=p.w+E;if(satt<1&&p.k)o.k=p.k;R.push([hit+ms+spaet,o])}R.push([hit+T.ab+spaet,Object.assign({},D,{w:D.w+E+TAU*T.e})])}
 return m[key]=R}

// ══════ Malen ══════
// Eisen und Spitze bleiben über dem Sand: erst kommt die Hand etwas höher, dann legt sich der Kreis flacher
function boden(p){const c=Math.cos(p.n||0),s=Math.sin(p.n||0),d=p.d||0,y=()=>{const a=Math.cos(p.w),b=Math.sin(p.w)*p.q,u=L=>s*(p.m[0]+a*L)+c*(p.m[1]+b*L)+p.t-9*Math.abs(Math.sin(p.w))*(1-p.q);return Math.max(u(LANG+d-p.g)-2,u(BEIL+d-p.g)+10*Math.abs(a)-2)};let u=y();if(u<=0)return p;p.m=[p.m[0],p.m[1]-Math.min(5,u*.35)];for(let i=0;i<45&&Math.sin(p.w)>0&&y()>0;i++)p.q=Math.max(.06,p.q-.022);u=y();if(u>0)p.m=[p.m[0],p.m[1]-Math.min(9,u)];return p}
// Kreis im Raum → Winkel und Länge im Bild
function zeig(p,zwei){boden(p);const a=Math.cos(p.w),b=Math.sin(p.w)*p.q,d=Math.atan2(b,a)-p.w;p.v=Math.max(.22,Math.hypot(a,b));p.w+=Math.atan2(Math.sin(d),Math.cos(d));return griffe(p,zwei)}
// Aus der vorderen Hand (m) werden beide: die hintere hält die Waffe, die vordere liegt g Punkte davor auf dem Schaft. Mit nur einer Hand fasst er ihn weiter vorn, die andere hängt vor dem Leib
function griffe(p,zwei){p=Object.assign({},p);if(!zwei){delete p.g;p.d=(p.d||0)-7;p.o=[(p.l||0)+9,-43+.4*(p.t||0)];return p}
 p.g=Math.min(p.g,29+(p.d||0));const v=p.v||1,x=Math.cos(p.w),y=Math.sin(p.w);p.g*=v;p.o=p.m;p.m=[p.m[0]-p.g*x,p.m[1]-p.g*y];p.vorn=true;return p}
// Abstand halten: Das Eisen steht nie im Gegner. Erst fasst er kürzer, dann geht die Hand zurück, dann stellt sich der Schaft steiler. u = wie sehr das gilt
function halte(p,z,u=1){if(!p.m||p.w===undefined||!(u>0))return p;const v=p.v||1,max=nahe(z)-13-(p.x||0),zwei=p.g!==undefined,c=Math.cos(p.w);let zu=p.m[0]+c*(LANG+(p.d||0))*v-max;if(!(zu>0&&c>0))return p;const o=Object.assign({},p),dd=Math.min(zu/Math.max(.4,c),Math.max(0,(p.d||0)-DMIN));o.d=(p.d||0)-dd*u;zu-=dd*c;
 const h=Math.min(Math.max(0,zu),Math.max(0,p.m[0]+(zwei?15:2)));o.m=[p.m[0]-h*u,p.m[1]];zu-=h;if(zu>.01){const w=-Math.acos(kl((max-p.m[0]+h)/((LANG+(p.d||0)-dd)*v),.1,1));if(w<p.w)o.w=p.w+(w-p.w)*u}
 if(zwei){o.g=Math.min(p.g+h*.4*u,(29+o.d)*v);o.o=[o.m[0]+o.g*Math.cos(o.w),o.m[1]+o.g*Math.sin(o.w)]}return o}

// ══════ Was hat der Kampf entschieden? Nur mitlesen ══════
const AUSGANG=new WeakMap(),jetzt=()=>M.s.battle?.time||0;
{const R=M.combatResponses,hoer=(n,was)=>{const f=R&&R[n];if(f)R[n]=function(a,b){const r=f.apply(this,arguments);try{if(a&&typeof a==='object'&&!(n==='impact'?arguments[3]:arguments[2]===true))AUSGANG.set(a,{t:jetzt(),was,wen:b})}catch(e){}return r}};hoer('impact','trifft');hoer('block','prallt');for(const n of['miss','evade','whiff'])hoer(n,'vorbei')}

// ══════ Welche Ausführung? Fest je Schlag, eigener Darstellungszufall ══════
const LETZTE=new WeakMap(),WEIT=new WeakMap(),links=z=>z.w.hand==='l',fuehrt=z=>z.w.id===ID&&!z.w.ammo,stufe=z=>z.koennen?z.koennen.stufe:6,beide=z=>!links(z)&&z.arm.l&&z.arm.r,UNTEN=/^[lr](t|sh|f)$/;
// Der Abstand läuft weich, sonst spränge der Griff, wenn das Ziel wechselt
function nahe(z){let q=WEIT.get(z.a);const ab=Math.min(z.abstand,160);if(!q||z.t<q.t0||z.t-q.t>.25)WEIT.set(z.a,q={t:z.t,t0:z.t,v0:ab,v:ab});if(z.t!==q.t){q.t0=q.t;q.v0=q.v;q.t=z.t}q.v=q.v0+(ab-q.v0)*(1-Math.exp(-13*Math.max(0,q.t-q.t0)));return q.v}
const faellt=v=>!v||v.down||v.fallTimer>0||v.g&&v.g.dead;
function wahl(z){const s=z.schlag;let q=LETZTE.get(z.a);if(!(q&&q.nr===s.nr&&q.art===s.art&&Math.abs(q.tT-s.tT)<.5)){const l=stufe(z),vor=q&&s.t0-q.tT<1.6&&s.t0>=q.tT?q.S:null,L=SCHLAG[s.art];let i=Math.min(2,Math.floor(z.wurf(s.nr*7+3)*3));
  // Könner lassen das Eisen in seiner Richtung weiterlaufen, keiner macht zweimal dasselbe
  if(vor){const gut=[0,1,2].filter(k=>L[k]!==vor&&!(l>=6&&vor.sinn&&L[k].sinn&&L[k].sinn!==vor.sinn));if(gut.length&&!gut.includes(i))i=gut[Math.floor(z.wurf(s.nr*7+5)*gut.length)%gut.length]}
  const f=N.hellebarde.nur;if(f!=null)i=f;q={nr:s.nr,art:s.art,tT:s.tT,S:L[i],l,aus:null,wen:null,los:null,fest:f!=null,ab:nahe(z)};LETZTE.set(z.a,q)}
 // Erst wenn der Schwung beginnt, steht fest, was er trifft. Ist es ein Bein, wird aus dem Hieb der Haken, aus dem Stich der tiefe
 if(!q.fest&&s.stelle&&!s.traf){q.fest=true;const v=M.s.battle?.actors.find(x=>x.id===s.wen);if(UNTEN.test(s.stelle)&&!faellt(v)){if(s.art==='slash'&&z.abstand<HAKWEIT)q.S=SCHLAG.slash[3];else if(s.art==='thrust')q.S=SCHLAG.thrust[2]}}
 if(!s.traf)q.ab=nahe(z);return q}
function ausgang(z,q){const s=z.schlag;if(!s.traf)return'vorbei';if(!q.aus){const e=AUSGANG.get(z.a),da=e&&jetzt()-e.t<.12+s.nach*2?e:null;q.aus=N.hellebarde.zwang||(da?da.was:'vorbei');q.wen=da&&da.wen||M.s.battle?.actors.find(x=>x.id===s.wen)||null}return q.aus}
const bild=(z,q)=>forme(q.S,q.l,ausgang(z,q));
function los(z,q){const plan=ausgang(z,q)!=='trifft'?.02:q.S.haken?HAKEN(q.l).ab:q.S.nach==='stich'?HAFT(q.l):.04;if(q.los==null&&(z.schlag.nach>=plan||faellt(q.wen)))q.los=Math.min(plan,z.schlag.nach);return q.los??plan}
// So weit rückt der Schaft im Treffer vor oder zurück, damit das Eisen und nicht der Schaft ankommt
const griffweite=q=>{const x=q.S.nach==='stich'?LANG+41:q.S.haken?BEIL+42:BEIL+34;return kl(q.ab-7-x,DMIN,DMAX)};

// ══════ Der Haken ══════ zieht: 0 bis 1, wie weit das Bein schon mitgekommen ist
const RISS=new WeakMap(),zieht=(n,H)=>sanft((n-.07)/(H.bis-.09))*(1-sanft((n-H.bis)/.16));
const riss=(a,seite)=>{const r=RISS.get(a);return r&&r.seite===seite&&jetzt()-r.t<.1&&jetzt()>=r.t?r:null};

zug('hellebarde-wache',{rang:0,weich:.42/* dreht er sich um, schwingt der lange Schaft langsam über den Kopf mit */,lauf:true,ellbogen:true,gilt:z=>fuehrt(z)&&z.abstand<165&&z.a.target!=null&&!z.a.surrendered?{key:beide(z)?2:1,links:links(z)}:false,
 haltung:z=>{z.ks=1;const l=z.koennen?z.koennen.eigen:6,r=regler(l),D=wache(l),v=z.wurf(1)*6,p=federn(z.t,v,{takt:zw(1.25,.7,r.s),stark:zw(1.05,.45,r.s),basis:Object.assign({o:[6,-38]},D)}),u=z.t*zw(2.1,1.3,r.s)+v;delete p.o;
  // Dem Tölpel sinkt das Eisen ab, dann reißt er es wieder hoch. Der Könner fasst ab und zu um, die vordere Hand wandert am Schaft
  const h=(z.t*.5+v)%1,sinkt=h<.72?sanft(h/.72):1-sanft((h-.72)/.28);p.w=Math.min(-.02,D.w+Math.sin(u)*zw(.07,.025,r.s)+sinkt*.2*r.b**1.4);p.m[1]+=sinkt*3*r.b;p.l+=sinkt*2*r.b;p.g=D.g+Math.sin(z.t*.9+v)*zw(1,3,r.s);
  return halte(zeig(p,beide(z)),z)}});
zug('hellebarde-schlag',{rang:20,weich:.15,lauf:true,ellbogen:true,zielt:.12,vorn:true,bremst:z=>z.schlag.art==='thrust',
 stich:z=>z.schlag.art==='thrust',
 schneide:z=>{if(z.schlag.art==='thrust')return false;const q=wahl(z),d=griffweite(q)-(beide(z)?0:7),T=LANG+d,am=(q.S.haken?ZACKEN+2:BEIL)+d;return{von:(ZACKEN+d)/T,bis:.99,am:am/T,fest:!!q.S.haken}},
 // Erst berührt nur die Schneide die Stelle, dann sinkt sie ein. Steht er zu weit weg, trifft der schmale Dorn
 versatz:z=>{const q=wahl(z),S=q.S;if(S.nach==='stich')return null;if(S.haken)return[4,-2];/* hinter die Wade */const w=S.K[S.K.length-1][1].w,y=S.nach==='hoch'?-1:1,t=-zw(9,2,sanft((q.ab-86)/14))+(z.schlag.traf&&ausgang(z,q)==='trifft'?6*sanft(z.schlag.nach/.06):0);return[-Math.sin(w)*y*t,Math.cos(w)*y*t]},
 gilt:z=>{const s=z.schlag;if(!fuehrt(z)||!s||!SCHLAG[s.art])return false;const q=wahl(z),K=bild(z,q);return s.nach*1000>K[K.length-1][0]-q.S.hit?false:{key:s.nr+(q.S.haken?'h':''),links:links(z)}},
 daneben:z=>ausgang(z,wahl(z))==='vorbei',steckt:z=>({bis:los(z,wahl(z)),weg:.07}),
 // Eingehakt: der Schaft liegt am Bein, das Bein kommt ein Stück mit
 anker:z=>{const s=z.schlag;if(!s.traf)return null;const q=wahl(z);if(!q.S.haken||ausgang(z,q)!=='trifft')return null;const H=HAKEN(q.l),n=s.nach,v=q.wen;if(n>H.bis+.2||faellt(v)||!UNTEN.test(s.stelle||''))return null;const B=N.kern.von(z.a);if(!B||!B.c)return null;const seite=s.stelle[0],S0=N.kern.stelle(v,s.stelle),S1=N.kern.stelle(v,seite+'sh');if(!S0||!S1)return null;const rutscht=sanft((n-H.ab)/.09),p={x:zw(S0.x,S1.x,rutscht),y:zw(S0.y,S1.y,rutscht)};/* trifft er das Knie, rutscht das Eisen bis an die Wade */
  const zu=z.a.x>v.x?1:-1,g=zieht(n,H)*zw(.75,1.15,regler(q.l).s);if(g>0)RISS.set(v,{t:jetzt(),seite,x:12*g*zu,y:-2.6*g});if(n<H.ab)return null;const k=1-sanft((n-H.bis)/H.weg);if(k<=0)return{k:0};
  const d=griffweite(q)-(beide(z)?0:7);return{x:p.x-zu*3*Math.abs(B.c.sx),y:p.y+2*B.c.sy,k,zeigt:true,am:(ZACKEN+d)/(LANG+d)}},
 haltung:z=>{const s=z.schlag,q=wahl(z),S=q.S,ms=schlagzeit(s,S.hit),p=kurve(bild(z,q),ms),zwei=beide(z),K=bild(z,q),ende=K[K.length-1][0]-S.hit;
  // Der Schaft: beim Ausholen steht das Eisen hoch über dem Kopf, im Hieb rutscht er so weit hinaus, wie es der Abstand braucht, danach greift er wieder um
  const dh=griffweite(q);p.d=ms<S.hit?zw(0,dh,sanft((ms/S.hit-.5)/.42))+(S.nach==='stich'||S.haken?-2:7)*Math.sin(Math.PI*kl(ms/S.hit/.85,0,1)):dh*(1-sanft((ms-S.hit-(S.haken?300:140))/(ende*.55)));
  // Steht der Gegner nah, bleibt der Leib zurück und die Hände gehen weiter nach hinten
  {const n=kl((92-z.abstand)/36,0,1)*(ms<S.hit?sanft(ms/S.hit*1.25-.1):1-sanft((ms-S.hit)/280)),k=s.art==='thrust'?1.4:s.art==='overhead'?1.2:.8;p.x-=8*k*n;p.l-=6*k*n;p.n-=.04*k*n;if(s.art==='overhead')p.t-=4*n}
  // nah dran fängt er sich früher, sonst steckten die Köpfe ineinander
  if(ms>S.hit){const nah=kl((96-z.abstand)/34,0,1),u=sanft((ms-S.hit)/110),g=(v,max)=>v>max?v-(v-max)*nah*u:v;p.l=g(p.l,8);p.x=g(p.x,2);p.n=g(p.n,.05)}
  const o=zeig(p,zwei);return ms>S.hit&&!S.haken?halte(o,z,sanft((ms-S.hit-(S.nach==='stich'?90+HAFT(q.l)*1000:260))/200)):S.haken&&ms>S.hit?halte(o,z,sanft((ms-S.hit-380)/200)):o},
 // Drehschlag vor dem Treffer
 wende:(a,s)=>{const q=LETZTE.get(a),S=q&&q.nr===s.nr&&q.S;if(!S||!S.dreh||s.nach>0)return 0;const u=kl((schlagzeit(s,S.hit)-S.dreh[0])/(S.dreh[1]-S.dreh[0]),0,1);return u*u*(3-2*u)*.45+u**1.5*.55}});
N.hellebarde={SCHLAG,NACH,LANG,HAKWEIT,HAKEN,HAFT,DMIN,DMAX,forme,wache,griffe,halte,riss,ausgang:a=>LETZTE.get(a)?.aus||null,letzte:a=>LETZTE.get(a)||null,nur:null,zwang:null};
})();
