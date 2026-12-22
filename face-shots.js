'use strict';
// ARENA THEORY · FACE RENDERER V3 · optional replacement for dist/face-shots.js
// Großes Pixelbild von Kopf und Schultern im Stil der Nahaufnahmen aus Intro und Attentat: kleines Bild (160 × 104),
// ganzzahlig vergrößert. Haut, Schatten, Haar, Frisur und Bart kommen vom Gladiator (g.appearance); Helm, Brustpanzer
// und Schulterplatten von dem, was er wirklich trägt (M.armorItems, Farben aus M.itemLook je Material und Güte).
// Dazu Mimik je Stimmung und eine Kamera, die langsam um den Kopf fährt (yaw: Gesichtszüge, Ohren und Hintergrund
// verschieben sich gegeneinander). Reine Darstellung.
(()=>{
const M=window.MG;if(!M)return;
const FW=160,FH=104,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=v=>{v=cl(v);return v*v*(3-2*v);};
const mix=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),x=p(a),y=p(b);return '#'+x.map((v,i)=>Math.max(0,Math.min(255,Math.round(v+(y[i]-v)*k))).toString(16).padStart(2,'0')).join('');};
const hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null;
// Mimik: Augenöffnung, Pupillen, Brauen (inner/outer: + ist tiefer), Mund, Zugaben
const MOODS={
 calm:{open:1,brow:[0,0],mouth:'line'},
 confident:{open:.75,brow:[1,-1],lift:1,mouth:'smirk'},
 grin:{open:.45,brow:[-1,0],mouth:'grin'},
 determined:{open:.8,brow:[2,-1],mouth:'firm'},
 dumb:{open:1.25,brow:[-3,-3],uneven:2,cross:1,mouth:'gape'},
 nervous:{open:1.1,brow:[-2,1],dart:1,mouth:'wobble',sweat:1},
 scared:{open:1.35,brow:[-3,1],tiny:1,mouth:'o',sweat:2,pale:.35,tremble:1},
 plead:{open:1.3,brow:[-4,2],up:1,mouth:'wobble',tears:1,pale:.15},
 terror:{open:1.45,brow:[-4,1],tiny:1,mouth:'o',tears:2,sweat:2,pale:.45,tremble:1},
 relief:{open:.18,brow:[-3,1],mouth:'grin',tears:2},
 roar:{open:.5,brow:[3,-2],mouth:'roar'},
 shock:{open:1.4,brow:[-3,0],tiny:1,mouth:'o'},
 pain:{open:.15,brow:[2,-2],mouth:'teeth'},
 out:{open:0,brow:[0,0],mouth:'slack',pale:.5}};
function tools(q){const r=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};return {r};}
// ---------- Hintergrund: Arenamauer, Ränge, Banner in Mannschaftsfarbe, Fackelschein; verschiebt sich gegen die Kamera ----------
function backdrop(q,T,o,yaw,t){const sx=Math.round(-yaw*14),team=o.team===1?['#6e201b','#a3352c','#d6b45a']:o.team===0?['#1d4a6e','#2f7fb8','#d6b45a']:['#4a3f22','#7a6a3a','#d6b45a'];
 T.r(0,0,FW,FH,'#1c150e');{const wall=(q2,T2)=>{for(let y=0;y<34;y+=2)for(let x=-20;x<FW+20;x+=3){const n=Math.sin(x*12.9+y*78.2)*43758.5,v=n-Math.floor(n);T2.r(x+sx*.5+(y%4?1:0),y,2,2,v>.66?'#5a4632':v>.33?'#3f3122':'#2c2218');}},c=stillArt('wall'+sx,FW,36,wall);if(c&&typeof q.drawImage==='function')q.drawImage(c,0,0);else wall(q,T);}
 T.r(0,34,FW,3,'#8a7550');T.r(0,37,FW,FH,'#3a2c1c');for(let x=-30;x<FW+30;x+=22){T.r(x+sx,40,20,30,'#4a3824');T.r(x+sx,40,20,1,'#6a5236');}
 for(const bx of [18,134]){T.r(bx+sx,0,12,46,team[0]);T.r(bx+2+sx,0,8,44,team[1]);T.r(bx+2+sx,22,8,2,team[2]);T.r(bx+4+sx,30,4,4,team[2]);}
 const gx=128+sx,gl=q.createRadialGradient(gx,18,2,gx,18,70);gl.addColorStop(0,'rgba(245,170,90,'+(.5+.06*Math.sin(t*9)).toFixed(3)+')');gl.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=gl;q.fillRect(0,0,FW,FH);
 for(let i=0;i<6;i++){const k=(t*.22+i/6)%1;T.r(10+i*27+sx*.3+Math.sin(t+i)*3,FH-4-k*70,1,1,'#e8c890');}}
// Am Boden: Sand der Arena von oben, mit Wellen, Steinchen und Blut
/* Leistung (26.10.): Sand und Mauerrauschen ändern sich nie (nur mit dem Kameraschwenk) – einmal vorberechnet und als Bild eingesetzt, pixelgleich */
const still=new Map();function stillArt(key,w,h,draw){let c=still.get(key);if(c===undefined){c=null;try{c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');if(!x||typeof x.fillRect!=='function')c=null;else{x.imageSmoothingEnabled=false;draw(x,tools(x));}}catch{c=null;}if(still.size>80)still.clear();still.set(key,c);}return c;}
function sandBase(q,T){T.r(0,0,FW,FH+40,'#b38c54');for(let y=0;y<FH+40;y+=2)for(let x=0;x<FW;x+=2){const n=Math.sin(x*12.9898+y*78.233)*43758.5453,v=n-Math.floor(n);if(v>.8)T.r(x,y,2,1,'#c9a268');else if(v<.12)T.r(x,y,2,1,'#96733f');}
 for(let i=0;i<7;i++)for(let x=0;x<FW;x+=3)T.r(x,12+i*17+Math.round(Math.sin(x*.07+i*1.7)*3),3,1,'#a17c47');
 for(const [x,y,r] of [[30,70,9],[120,30,6],[136,84,11],[52,22,4]]){for(let j=-r;j<=r;j++){const hw=Math.sqrt(r*r-j*j)*1.5;T.r(x-hw,y+j*.5,hw*2,1,'#7b2f2a');}}}
function sand(q,T,o,t){const c=stillArt('sand',FW,FH+40,sandBase);if(c&&typeof q.drawImage==='function')q.drawImage(c,0,0);else sandBase(q,T);
 if(o.pool>0){const r=10+o.pool*24;for(let j=-r;j<=r;j++){const hw=Math.sqrt(r*r-j*j)*1.6;T.r(80-hw,88+j*.45,hw*2,1,j>r*.3?'#5e1f1c':'#8f2f28');}}}
// ---------- Schultern und Rüstung ----------
function torso(q,T,C,o,yaw){/* Besondere Gladiatoren (4.11.): breitere Schultern */const SW={sumo:1.8,giant:1.5,dwarf:1.35}[o.g?.stature]||1,H=o.ground?FH+38:FH,sx=Math.round(yaw*3),A=o.armor||{},chest=A.chestplate,sk=C.skin,sh=C.shade,row=(y,hw,c0,c1,c2)=>{/* gleiche Pixel wie früher, aber gleichfarbige Nachbarn als ein Streifen statt einzeln (Leistung) */const e=Math.ceil(hw);let x0=-e,cp=null;for(let x=-e;x<=e;x++){const c=x<e?(x/hw>.5?c2:x/hw<-.55?c0:c1):null;if(c!==cp){if(cp!==null)T.r(80+sx+x0,y,x-x0,1,cp);x0=x;cp=c;}}};
 /* breiter Hals, der weich in die Schultern übergeht (sonst wirkt der Hals bei breiten Figuren abgeschnitten) */if(SW>1)for(let y=56;y<80;y++){const u=(y-56)/24,hw=(16+u*u*14)*SW;row(y,hw,C.light,sk,sh);if(o.g?.stature==='sumo'&&(y===66||y===73))T.r(80+sx-hw*.7,y,hw*1.4,1,mix(sh,'#3b2523',.35));}
 for(let y=80;y<H;y++){const hw=(30+(y-80)*4.4)*SW;row(y,Math.min(80,hw),C.light,sk,sh);}
 // Trapezmuskel und Schlüsselbein
 T.r(80+sx-30,88,22,1,C.light);T.r(80+sx+10,88,22,1,sh);
 if(chest){const p=M.itemLook(chest),soft=chest.material==='leather',mid=chest.material==='medium',base=mid?p.leather:p.metal,q2=chest.q||0,NC=chest.modell&&M.modellRuestung?.(chest);
  if(NC){/* NG3: Brust eines Arsenal-Satzes, dieselbe Zeichnung wie an der Figur */const g0=NC.grund(chest,null);if(g0)for(let y=88;y<H;y++)row(y,Math.min(78,(38+(y-88)*3.6)*SW),mix(g0,'#ffffff',.18),g0,mix(g0,'#000000',.3));
   q.save();q.beginPath();q.moveTo(80+sx-38*SW,88);q.lineTo(80+sx+38*SW,88);q.lineTo(80+sx+Math.min(78,(38+(H-88)*3.6)*SW),H);q.lineTo(80+sx-Math.min(78,(38+(H-88)*3.6)*SW),H);q.closePath();q.clip();NC.nahTeil(q,chest,'brust',77+sx,142,5.6*SW,5.6);q.restore();
   for(let y=88;y<98;y++){const hw=17-(y-88)*1.5;if(hw>0)row(y,hw,C.light,sk,sh);}}
  else{
  for(let y=88;y<H;y++){const hw=Math.min(78,(38+(y-88)*3.6)*SW);row(y,hw,mix(base,'#ffffff',.18),base,mix(base,'#000000',.3));}
  // Halsausschnitt
  for(let y=88;y<98;y++){const hw=17-(y-88)*1.5;if(hw>0)row(y,hw,C.light,sk,sh);}
  for(let x=-17;x<=17;x++)T.r(80+sx+x,88+Math.round(Math.max(0,10-Math.abs(x)*.6)),1,2,p.trim);
  if(soft){for(let x=-50;x<=50;x+=6)T.r(80+sx+x,101,2,1,p.edge);T.r(80+sx-1,100,2,FH,p.dark);if(q2>=3)for(const x of [-30,30])T.r(80+sx+x,97,3,3,p.stud);}
  else{T.r(80+sx-44,99,88,1,p.edge);T.r(80+sx-1,100,2,FH,mix(base,'#000000',.4));for(const x of [-36,-22,22,36])T.r(80+sx+x,102,2,2,p.stud||p.edge);if(mid)for(const x of [-28,28]){T.r(80+sx+x-3,94,6,FH,p.metal);T.r(80+sx+x-3,94,1,FH,p.edge);}}
  if(q2>=5)T.r(80+sx-3,96,6,6,p.gem||p.trim);}}
 else{/* nackter Oberkörper mit Schultergurt */for(let i=0;i<34;i++){T.r(80+sx-44+i*2.2,FH-2-i*.75,5,2,'#5a4128');T.r(80+sx-44+i*2.2,FH-2-i*.75,5,1,'#7b5a38');}}
 // Schulterplatten: Bildseite links ist seine rechte Schulter
 for(const [id,side] of [['rightshoulder',-1],['leftshoulder',1]]){const it=A[id];if(!it)continue;const NS=it.modell&&M.modellRuestung?.(it);if(NS){NS.nahTeil(q,it,side<0?'rs':'ls',80+sx+side*56,90,4.3*(side*yaw>0?.82:1),2.7,{spiegel:side>0});continue;}/* NG3 */const p=M.itemLook(it),base=it.material==='medium'?p.leather:p.metal,x0=80+sx+side*56,far=side*yaw>0?.82:1;
  for(let y=0;y<24;y++){const hw=(26-Math.abs(y-8)*.9)*far;for(let x=-Math.ceil(hw);x<Math.ceil(hw);x++)T.r(x0+x,79+y,1,1,y<2?mix(base,'#ffffff',.3):x*side>hw*.4?mix(base,'#000000',.3):base);}
  T.r(x0-22*far,92,44*far,2,p.trim);T.r(x0-2,84,4,4,p.stud||p.edge);if(it.material==='leather')for(let x=-16;x<=16;x+=5)T.r(x0+x*far,97,2,1,p.edge);else T.r(x0-20*far,96,40*far,1,mix(base,'#000000',.35));}}
// ---------- Kopf: eigene Fläche, damit er als Ganzes sinken und kippen kann ----------
function head(q,T,C,o,yaw,t,mood){
 /* Fester Hauptschmied Grom Ironeye (grom.js): Besonderheiten nur bei appearance.mark==='grom' */const GR=M.grom?.is(o.g)?M.grom:null;if(GR)yaw=GR.yaw(yaw);
 const r=T.r,dx=Math.round(yaw*4),cx=80+dx,cy=10,m=MOODS[mood]||MOODS.calm;
 let seed=2166136261;for(const c of String(o.g?.appearance?.faceSeed??C.faceSeed??o.g?.id??C.identity??'portrait'))seed=Math.imul(seed^c.charCodeAt(0),16777619);seed>>>=0;
 /* Besondere Gladiatoren (4.11.): Sumo rundes, breites Gesicht mit Doppelkinn, Riese langes, schweres Gesicht, Kleinwuchs breit und kurz */const STW={sumo:[1.55,.95],giant:[1.18,1.2],dwarf:[1.28,.84]}[o.g?.stature]||[1,1],sx=(.96+(seed%9)*.01)*STW[0],sy=(.98+((seed>>>5)%5)*.01)*STW[1],pale=Math.max(m.pale||0,o.pale||0),sk=mix(C.skin,'#c9c4b0',pale*.6),sh=mix(C.shade,'#8a8778',pale*.6);
 /* SK3b: abgezogenes Gesicht (skalp.js); Bart geht mit dem Hautlappen ab */const FL=o.g&&M.skalpShot?.state?.(o.g,o)||null;
 const st=C.style,beard=FL?0:C.beard;let feature=false;
 /* Gesichtszüge aus M.faceTraits (Talent prägt sie); SK = schiefer Kiefer, wirkt nur zwischen Wange und Kinn */
 const F=(o.g&&M.faceTraits?.(o.g))||M.faceTraits?.neutral||{iris:'#6d7960',gap:0,size:1,uneven:0,lid:0,brow:1,nose:1,mouth:'line',lipOff:0,chin:1,jaw:0,ears:1},SK=y=>F.jaw?F.jaw*(y<38?0:y<58?(y-38)/20:y<74?(74-y)/16:0):0;
 const X=x=>cx+x*sx+(feature?yaw*5:0),Y=y=>cy+y*sy,GS=GR&&!FL?{cx,cy,sx,sy,yaw}:null,bOn=()=>{if(GS){q.save();GR.beardClip(q,GS);}},bOff=()=>{if(GS)q.restore();};

 const P={outline:mix(sh,'#281b1b',.58),deep:mix(sh,'#3b2523',.40),shadow:mix(sh,'#794c3d',.20),half:mix(sk,sh,.38),skin:sk,warm:mix(sk,'#c98964',.25),light:mix(sk,'#f6d2a0',.30),bright:mix(sk,'#ffe0b2',.47),red:mix(sk,'#ad6054',.35),hair:C.hair,hairDark:mix(C.hair,'#100f13',.53),hairMid:mix(C.hair,'#927255',.23),hairLight:mix(C.hair,'#b79769',.36)};
 // Scanline polygons: actual pixel art, with no blurred edges or raster-image assets.
 function poly(points,color){const ps=points.map(([x,y])=>[X(x)+SK(y),Y(y)]);let lo=Math.floor(Math.min(...ps.map(p=>p[1]))),hi=Math.ceil(Math.max(...ps.map(p=>p[1])));for(let y=lo;y<hi;y++){const xs=[];for(let i=0,j=ps.length-1;i<ps.length;j=i++){const a=ps[j],b=ps[i];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))xs.push(a[0]+(y+.5-a[1])*(b[0]-a[0])/(b[1]-a[1]));}xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)if(xs[i+1]>xs[i])r(Math.ceil(xs[i]),y,Math.floor(xs[i+1])-Math.ceil(xs[i])+1,1,color);}}
 const R=(x,y,w,h,c)=>r(X(x)+SK(y),Y(y),w*sx,h*sy,c);
 // Neck and the shadow cast by the jaw connect the portrait to the original torso.
 poly([[-13,55],[12,55],[14,76],[23,82],[-23,82],[-15,76]],P.half);
 poly([[-13,58],[-3,63],[-3,78],[-16,79]],P.light);poly([[3,63],[12,58],[14,76],[22,82],[6,82]],P.shadow);
 poly([[-14,57],[14,57],[12,65],[1,70],[-11,65]],P.deep);
 if(o.g?.stature==='sumo'){/* Doppelkinn, Hängebacken und Speckfalten am Hals */poly([[-27,44],[27,44],[26,62],[14,74],[-14,74],[-26,62]],P.outline);poly([[-26,45],[26,45],[25,61],[13,72],[-13,72],[-25,61]],P.half);poly([[-18,62],[18,62],[11,71],[-11,71]],P.shadow);R(-15,67,30,1,P.deep);R(-10,71,20,1,P.deep);}
 if(o.g?.stature==='giant'){/* massiger, kantiger Unterkiefer */poly([[-27,40],[27,40],[25,58],[14,68],[-14,68],[-25,58]],P.outline);poly([[-26,41],[26,41],[24,57],[13,66],[-13,66],[-24,57]],P.shadow);}
 /* 8.11.: Pferdeschwanz hängt hinter dem Kopf auf seiner linken Seite herab */
 if(st===8){poly([[18,6],[29,12],[34,30],[33,55],[29,72],[24,74],[26,52],[26,30],[21,16]],P.hairDark);poly([[22,12],[29,18],[31,34],[29,56],[26,68],[27,48],[27,30]],P.hair);for(const y of [24,40,56])R(25,y,6,1,P.hairDark);R(23,14,7,3,'#6b4a2a');}
 if(st===10){poly([[-27,12],[-31,18],[-31,44],[-26,48],[-24,30]],P.hairDark);poly([[25,12],[30,18],[30,44],[25,47],[24,30]],P.hairDark);}
 if(st===3||st===4){poly([[-24,5],[-33,17],[-32,73],[-23,77],[-21,40]],P.hair);poly([[22,7],[32,18],[31,74],[23,72],[22,37]],P.hairDark);for(const x of [-30,-26,26,29])R(x,31,1,36,x<0?P.hairMid:P.hair);}
 // Ears, helix and concha remain attached to the head silhouette.
 if(GS){q.save();GR.earClip(q,GS);}
 for(const sd of [-1,1]){if(F.ears!==2&&F.oneEar!==sd)continue;const x=sd*32;R(x-4,22,8,21,P.deep);R(x-3,23,6,18,sd<0?P.warm:P.half);R(x-2,25,3,3,P.light);R(x-1,28,2,9,P.shadow);}
 if(F.ears===0)for(const sd of [-1,1]){const x=sd*28;R(x-3,25,6,16,P.deep);R(x-3,26,5,12,sd<0?P.warm:P.half);}
 else for(const sd of [-1,1]){const x=sd*28;R(x-3,25,6,16,P.deep);R(x-3,26,5,12,sd<0?P.warm:P.half);R(x-2,27,3,2,P.light);R(x-1,30,2,7,P.shadow);R(x-2,36,2,3,P.red);}
 if(F.cauli)for(const sd of [-1,1]){const x=sd*29;R(x-3,27,3,3,P.warm);R(x+1,31,3,3,P.half);R(x-2,35,3,2,P.shadow);R(x,29,1,1,P.light);}
 // Angular skull: narrower temples and a distinct jaw, avoiding a circular mask.
 poly([[-20,0],[-8,-5],[10,-5],[23,2],[29,14],[28,39],[24,51],[16,60],[6,65],[-6,65],[-18,59],[-26,49],[-29,34],[-28,14]],P.outline);
 poly([[-19,1],[-7,-3],[11,-3],[22,4],[26,16],[25,37],[21,49],[13,58],[4,62],[-7,61],[-18,55],[-24,44],[-26,29],[-25,14]],P.skin);
 // Broad light planes are continuous, with smaller accents on the bony landmarks.
 poly([[-19,8],[-9,5],[-7,15],[-12,24],[-18,28],[-23,23],[-24,16]],P.light);
 poly([[-9,6],[10,5],[17,13],[14,19],[-6,18]],P.warm);
 poly([[18,8],[25,15],[25,36],[19,39],[14,30],[16,20]],P.shadow);
 poly([[-24,26],[-18,29],[-19,35],[-12,39],[-17,45],[-23,42],[-25,33]],P.half);
 poly([[-17,32],[-8,35],[-9,41],[-18,41],[-22,37]],P.light);
 poly([[-17,33],[-11,34],[-13,36],[-20,37]],P.bright);
 poly([[10,33],[18,31],[24,35],[20,43],[10,39]],P.half);
 poly([[10,33],[18,32],[20,34],[12,36]],P.warm);
 poly([[-18,42],[-8,45],[-9,52],[-19,50],[-23,44]],P.shadow);
 poly([[12,41],[21,39],[20,49],[11,55],[7,49]],P.shadow);
 if(GS)q.restore();
 feature=true;
 // Brow ridge, bridge and anatomical eye sockets.
 poly([[-23,23],[-17,20],[-8,21],[-4,25],[-7,30],[-19,30],[-24,27]],P.half);
 poly([[4,24],[9,21],[19,20],[23,24],[22,29],[8,30]],P.deep);
 poly([[-23,23],[-17,21],[-7,22],[-5,24],[-8,25],[-20,25]],P.shadow);
 poly([[6,24],[10,22],[20,22],[23,25],[19,26],[8,26]],P.shadow);
 const blink=(t%4.4)<.12&&m.open>.2,open=blink?0:m.open,look=m.dart?Math.round(Math.sin(t*5.5)*2):Math.round(yaw*1.6),eyeY=27;
 function eye(x,far){
  const w=(far?10:12)+(F.size-1)-(F.uneven&&far?Math.min(3,F.uneven):0)+(F.uneven>1&&!far?1:0),up=(m.uneven&&far?-2:0)+(far?F.uneven:0),yy=eyeY+up,eh=open<.2?0:Math.max(1,Math.round(open*3)+(F.size===2&&open>.5?1:0)+(F.bulge&&open>.4?2:0)-(F.lid===1&&open>.5?1:0)),dx=(m.cross||o.crossEyes)?(far?-2:2):F.wall?(far?2:-2):look;
  if(eh===0){R(x+1,yy+1,w-2,1,P.deep);R(x+2,yy+2,w-4,1,P.half);}
  else{
   R(x+1,yy-1,w-2,eh+3,P.shadow);R(x,yy,w,1,P.deep);R(x+1,yy+1,w-2,eh,'#c6b89c');R(x+2,yy+1,w-4,Math.max(1,eh-1),'#e0d4b7');
   const iw=m.tiny||F.bulge?2:3,ix=x+Math.floor(w/2)-1+dx,ih=Math.min(eh,iw),iy=yy+1+Math.max(0,Math.floor((eh-ih)/2)-(m.up?1:0));R(ix,iy,iw,ih,F.iris);R(ix+1,iy,1,ih,'#282c24');if(!m.tiny&&!F.bulge)R(ix,iy,1,1,'#f5efcf');if(F.eyeBags){R(x+1,yy+eh+3,w-2,1,P.shadow);R(x+2,yy+eh+4,w-4,1,mix(P.shadow,'#6a4a6a',.35));}if(F.bulge)R(x+1,yy-1,w-2,1,P.deep);
   R(x,yy+1,1,Math.min(2,eh),P.red);R(x+w-1,yy+1,1,eh,P.deep);R(x+2,yy+eh+1,w-4,1,P.half);R(x+3,yy+eh+2,w-5,1,P.light);
   /* Lider: hängend (stumpf) oder klar gezeichnet (wach) */if(F.lid===-1&&eh>1){R(x+1,yy,w-2,2,P.half);R(x+1,yy+2,w-2,1,P.deep);R(x+2,yy-1,w-4,1,P.light);}else if(F.lid===1){R(x,yy,w,1,P.outline);R(x+w-2,yy-1,2,1,P.outline);}
  }
  if(m.tears){const tx=x+(far?w-2:1),ty=yy+Math.max(2,eh);R(tx,ty,2,2,'#d2e6e4');if(m.tears>1){const len=3+((t*.8+(far?.4:0))%1)*15;R(tx,ty+2,1,len,'#a3c4c6');R(tx,ty+len+1,2,2,'#d7ebdf');}}
 }
 eye(-22-F.gap,false);eye(9+F.gap,true);
 // Separate hair strokes in the brows; expressive shape without giant rectangular eyebrows.
 function brow(x,side){const w=side<0?17:16,bi=m.brow[0],bo=m.brow[1],raise=(m.lift&&side>0?-2:0)+(F.browLow?2:0)+(F.puzzled?(F.puzzled===side?-4:1):0),thick=F.brow===2||F.brow===3?1:F.brow===0?-1:0,arch=F.browArch?2:1;for(let i=0;i<w;i++){const inner=side<0?i/(w-1):1-i/(w-1),y=21+raise+Math.round(bo+(bi-bo)*inner)-Math.round(Math.sin(i/(w-1)*Math.PI)*arch);R(x+i,y,1,Math.max(1,2+thick+(i%4===0?1:0)),P.hairDark);if(i>3&&i<w-3)R(x+i,y,1,1,P.hairMid);}}
 if(F.ridge){poly([[-27,15],[-10,13],[10,13],[27,15],[26,21],[-26,21]],P.light);R(-26,21,52,2,P.half);R(-24,23,20,1,P.deep);R(5,23,20,1,P.deep);}
 brow(-24-F.gap,-1);brow(6+F.gap,1);if(F.brow===3){R(-8,22+(F.browLow?2:0),16,2,P.hairDark);R(-5,21+(F.browLow?2:0),10,1,P.hairDark);}R(-3,22,1,5,P.half);R(3,22,1,5,P.shadow);
 if(['determined','roar','pain'].includes(mood)){R(-5,21,1,4,P.shadow);R(4,21,1,4,P.shadow);}
 // Nose has a continuous light-facing ridge, a side plane, tip and nostrils.
 /* Gebrochene Nase (8.11., Boxen): bleibt für immer schief. bend −1,6…1,6 = Richtung und Stärke; unterhalb des Höckers knickt die Nase zur Seite ab, am Nasenrücken ein Höcker */
 const GN=GR?GR.nose:o.g?.nose,ntype=o.noseType||GN?.type||'schief',ndir=o.noseDir||GN?.dir||Math.sign(GN?.bend||1)||1,nk=o.noseK??GN?.k??Math.abs(GN?.bend||0),nb=ndir*nk;
 /* schief: unterhalb der Wurzel zur Seite · zickzack: oben zur einen, Spitze zur anderen Seite · hoecker: gerade, Höcker mitten auf dem Rücken */
 const NX=(x,y)=>x+Math.round(ntype==='zickzack'?ndir*nk*(y<35?(Math.max(0,y-26))*.55:5-(y-35)*.95):ntype==='hoecker'?0:nb*Math.max(0,y-30)*.8),NP=pts=>pts.map(([x,y])=>[NX(x,y),y]);
 poly(NP([[-3,26],[1,25],[3,36],[7,41],[5,44],[-5,44],[-7,41],[-3,37]]),P.half);
 poly(NP([[-3,27],[-1,27],[0,37],[-3,40],[-5,40]]),P.light);
 poly(NP([[1,27],[3,36],[7,41],[5,44],[2,42],[1,36]]),P.shadow);
 poly(NP([[-3,38],[1,37],[4,40],[2,42],[-3,42],[-5,41]]),P.warm);R(NX(-3,39),39,4,1,P.bright);
 /* Nasenform: 2 Knolle, 3 Römernase (Höcker oben, edel), 0 schmal */if(F.nose===2){poly(NP([[-6,37],[5,37],[9,41],[7,46],[-7,46],[-9,41]]),P.warm);poly(NP([[-6,38],[-1,37],[0,41],[-4,43],[-8,42]]),P.light);R(NX(-7,44),44,4,2,P.deep);R(NX(4,44),44,4,2,P.deep);R(NX(-3,39),39,4,1,P.bright);}
 else if(F.nose===3){R(NX(-1,29),29,3,4,P.light);R(NX(2,30),30,1,5,P.deep);R(NX(-2,28),28,2,1,P.bright);}
 else if(F.nose===0){R(NX(2,30),30,1,6,P.shadow);}
 if(F.redNose){poly(NP([[-5,37],[4,37],[7,41],[5,45],[-5,45],[-7,41]]),mix(P.red,'#c24e44',.45));R(NX(-3,39),39,3,1,mix(P.bright,'#ffd0c0',.4));}
 R(NX(-5,43),43,3,1,P.deep);R(NX(3,43),43,3,1,P.deep);if(F.pigNose){R(NX(-6,40),40,4,4,P.deep);R(NX(-5,41),41,2,2,'#2a1414');R(NX(2,40),40,4,4,P.deep);R(NX(3,41),41,2,2,'#2a1414');R(NX(-2,38),38,4,1,P.bright);}if(F.noseHair){R(NX(-4,44),44,1,3,P.hairDark);R(NX(3,44),44,1,3,P.hairDark);R(NX(-3,45),45,1,2,P.hairDark);}R(NX(-1,43),43,3,2,P.skin);R(NX(-1,46),46,2,2,P.shadow);
 if(nk>.05){const s=ndir;
  if(ntype==='hoecker'){const hw=Math.round(2+nk*2);R(-hw,29,hw*2+1,3,P.light);R(-hw+1,28,hw*2-1,1,P.bright);R(-hw,32,hw*2+1,1,P.shadow);R(-hw-1,30,1,2,P.deep);R(hw+1,30,1,2,P.deep);/* dicker Höcker in der Mitte, Schatten darunter */}
  else if(ntype==='zickzack'){R(NX(0,31)+(s>0?2:-3),30,2,2,P.light);R(NX(0,38)+(s>0?-3:2),38,2,2,P.light);R(NX(0,35)+(s>0?-2:1),34,1,3,P.deep);/* zwei Knicke */}
  else{R(s>0?1:-4,29,4,3,P.light);R(s>0?3:-4,32,2,1,P.shadow);R(s>0?-2:1,31,1,4,P.deep);R(s>0?-1:0,35,1,2,P.shadow);}}
 if(o.noseCrack>0){const c=o.noseCrack;for(let i=0;i<3;i++){const y=29+i*2,x=NX(0,y)+(i%2?2:-2);R(x,y,2,1,c>.5?'#fff2e0':'#e8c9b0');}}
 feature=false;
 // Chin and lip anatomy remains visible for clean-shaven men as well as under beards.
 poly([[-13,49],[-6,46],[0,47],[6,46],[13,49],[12,57],[5,62],[-5,62],[-12,57]],P.skin);
 poly([[-9,55],[7,55],[9,59],[3,61],[-6,60]],P.half);R(-6,57,10,1,P.light);
 /* Kinn: 0 fliehend, 2 kantig, 3 kantig mit Grübchen; Wangenknochen bei Begabten */
 if(F.chin===0){poly([[-15,57],[15,57],[12,67],[-12,67]],P.half);poly([[-12,58],[12,58],[9,64],[-9,64]],P.shadow);poly([[-17,54],[-9,59],[0,60],[9,59],[17,54],[16,57],[9,61],[0,62],[-9,61],[-16,57]],P.outline);R(-6,56,10,1,P.light);}
 else if(F.chin>=2){poly([[-13,57],[13,57],[12,65],[-12,65]],P.outline);poly([[-12,57],[12,57],[11,63],[-11,63]],P.skin);poly([[3,58],[11,57],[10,63],[4,63]],P.shadow);R(-8,59,9,1,P.light);if(F.chin===3)R(0,59,1,4,P.deep);}
 if(F.pox)for(let i=0;i<14;i++){const px=(i%2?1:-1)*(10+((i*37)%11)),py=32+((i*53)%14);R(px,py,1,1,i%3?P.shadow:P.deep);}
 if(F.chubby)for(const sd of [-1,1]){poly([[sd*27,34],[sd*21,32],[sd*15,40],[sd*17,50],[sd*25,48]],sd<0?P.warm:P.half);R(sd<0?-23:16,38,6,2,mix(P.red,P.light,.25));}
 if(F.doubleChin){poly([[-15,62],[15,62],[13,71],[-13,71]],P.half);R(-13,66,26,1,P.shadow);R(-11,71,22,1,P.deep);R(-8,63,14,1,P.light);}
 if(F.pimples)for(let i=0;i<6;i++){const px=(i%2?1:-1)*(6+((i*29)%15)),py=14+((i*41)%30);R(px,py,2,2,'#b8504a');R(px,py,1,1,'#f0b0a0');}
 if(F.cheek){R(-23,33,10,1,P.bright);R(14,34,9,1,P.light);R(-22,39,9,1,P.shadow);R(13,40,8,1,P.deep);}
 bOn();if(beard===2){
  poly([[-25,35],[-21,39],[-19,46],[-13,49],[-7,47],[-2,49],[5,48],[12,46],[18,44],[24,36],[23,50],[17,59],[7,65],[-6,65],[-17,60],[-24,52]],P.hairDark);
  poly([[-24,39],[-20,46],[-15,52],[-8,56],[-5,63],[-15,59],[-22,52]],P.hair);
  poly([[-17,51],[-8,55],[7,55],[15,51],[14,57],[6,62],[-5,62]],P.hair);poly([[-18,52],[-10,56],[-6,60],[-14,57]],P.hairMid);
 }else if(beard===3){poly([[-7,55],[8,55],[7,64],[2,67],[-5,64]],P.hairDark);poly([[-6,55],[-1,57],[0,64],[-4,63]],P.hair);}
 if(beard===1){for(let y=47;y<61;y+=2)for(let x=-18;x<=18;x+=3){if(Math.abs(x)<6&&y<56||Math.abs(x)>(62-y)*1.7)continue;R(x+(y%3),y,1,1,mix(P.half,P.hair,.48));}}
 /* 8.11.: Backenbart (6) und Langbart (7) unter dem Mund; 5 Spitzbart */
 if(beard===6){for(const sd of [-1,1]){poly([[sd*25,26],[sd*21,26],[sd*19,40],[sd*15,48],[sd*12,53],[sd*13,57],[sd*18,54],[sd*23,46],[sd*26,36]].map(([x,y])=>[x,y]),sd<0?P.hairDark:P.hair);poly([[sd*24,30],[sd*21,31],[sd*19,42],[sd*16,48],[sd*20,47],[sd*23,40]],sd<0?P.hair:P.hairMid);}}
 if(beard===7){poly([[-25,35],[-21,40],[-19,46],[-13,49],[-7,47],[-2,49],[5,48],[12,46],[18,44],[24,36],[24,52],[20,64],[13,76],[5,84],[-4,85],[-13,77],[-20,65],[-25,52]],P.hairDark);
  poly([[-23,41],[-18,49],[-12,54],[-6,58],[-4,72],[-2,82],[-10,75],[-17,64],[-22,52]],P.hair);poly([[2,58],[10,54],[17,49],[20,54],[15,66],[9,76],[3,80],[4,68]],P.hair);
  for(const [x,y,len]of [[-18,56,8],[-13,62,10],[-8,64,12],[-3,66,14],[3,64,12],[8,62,10],[13,58,8],[17,52,7]])R(x,y,1,len,x<0?P.hairMid:P.hairLight);}
 if(beard===5){poly([[-7,55],[8,55],[7,63],[3,70],[0,74],[-3,70],[-6,63]],P.hairDark);poly([[-5,56],[0,58],[1,68],[0,72],[-3,66]],P.hair);R(-1,62,1,6,P.hairMid);}
 bOff();feature=true;
 const my=51,mouth=m.mouth==='line'?(F.mouth==='slack'?'slack':F.mouth==='firm'?'firm':'line'):m.mouth,LO=F.lipOff||0;
 bOn();if(beard===2||beard===3)poly([[-8,47],[-3,46],[0,48],[3,46],[8,47],[11,50],[4,50],[0,49],[-5,50],[-11,51]],P.hair);bOff();
 function lips(){if(LO){q.save();q.translate(LO*sx,0);}poly([[-9,my],[-4,my-1],[0,my],[4,my-1],[9,my],[6,my+2],[-6,my+2]],P.deep);R(-6,my+1,12,1,mix(P.red,'#5b3230',.43));R(-4,my+2,9,1,P.red);R(-2,my+2,5,1,mix(P.red,P.light,.27));if(LO)q.restore();}
 // Sprechen (o.talk 0–1, aus der Sprechstimme): Mund öffnet sich je nach Laut, Oberzähne, dunkle Mundhöhle, Zunge
 const tk=cl(+o.talk||0);
 if(tk>.06){const wide=Math.round(6+tk*3),top=my-1,bot=top+Math.max(2,Math.round(1+tk*8));poly([[-wide+2,top],[wide-2,top],[wide,top+1],[wide-2,bot],[-wide+2,bot],[-wide,top+1]],'#32191a');if(bot-top>3){R(-wide+3,top,wide*2-6,1,'#ddd0ac');R(-wide+4,bot-1,wide*2-8,1,'#854943');}R(-wide+2,bot+1,wide*2-4,1,P.red);R(-wide+1,top-1,wide*2-2,1,P.deep);}
 else if(mouth==='line'||mouth==='firm'||mouth==='slack'){lips();if(!GR&&o.g?.teeth?.gold?.length&&mouth!=='firm'){R(-2,my+1,2,1,'#e0b02a');R(-2,my+1,1,1,'#fff2a0');}if(mouth==='firm'){R(-9,my,18,1,P.deep);R(-10,my+1,2,1,P.shadow);}if(mouth==='slack'){const op=F.q<-.6?3:2;R(-5+LO,my+1,10,op,P.deep);R(-3+LO,my+op,6,1,'#7a3c38');if(F.overbite){R(-2+LO,my+1,2,op,'#ddd0ac');R(1+LO,my+1,2,op-1,'#cfc09d');}}}
 else if(mouth==='smirk'){for(let x=-9;x<=9;x++){const y=my-Math.max(0,Math.round(x*.25));R(x,y,1,1,P.deep);if(x>-7&&x<7)R(x,y+1,1,1,P.red);}R(10,my-2,1,3,P.shadow);}
 else if(mouth==='wobble'){for(let x=-8;x<=8;x++){const y=my+Math.round(Math.sin(x*.5+t*7)*.65);R(x,y,1,1,P.deep);R(x,y+1,1,1,P.red);}}
 else{const roar=mouth==='roar',grin=mouth==='grin',teeth=mouth==='teeth',wide=roar?12:grin?12:teeth?10:6,top=roar?47:50,bot=roar?62:grin?57:teeth?56:60;
  poly([[-wide+3,top-1],[wide-3,top-1],[wide,top+2],[wide-2,bot-1],[wide-5,bot],[-wide+4,bot],[-wide+1,bot-2],[-wide,top+2]],'#32191a');
  R(-wide+3,top,wide*2-6,2,'#ddd0ac');if(grin||teeth||roar){for(let x=-wide+6;x<wide-3;x+=4)R(x,top,1,2,'#9e8c72');}{const TT=GR?GR.teeth:o.g?.teeth;if(TT&&(TT.missing?.length||TT.gold?.length)){const w=wide*2-6;for(let i=0;i<8;i++){const c=TT.missing?.includes(i)?'#1a0c0c':TT.gold?.includes(i)?'#e0b02a':null;if(!c)continue;const x0=-wide+3+Math.floor(i*w/8),x1=-wide+3+Math.floor((i+1)*w/8);R(x0,top,Math.max(1,x1-x0),2,c);if(c!=='#1a0c0c')R(x0,top,1,1,'#fff2a0');}}}
  if(teeth)R(-wide+2,bot-2,wide*2-4,1,GR?'#c8921f':'#d0bc99');else{R(-wide+4,bot-3,wide*2-8,2,'#854943');R(-wide+5,bot-3,wide*2-10,1,'#ac635a');}
  R(-wide+3,bot+1,wide*2-6,1,P.red);R(-wide-1,top+2,1,3,P.shadow);R(wide,top+2,1,3,P.deep);
 }
 /* Hängelippe, Zungenspitze, Hasenzähne bei geschlossenem oder schlaffem Mund */
 if(tk<=.06&&['line','firm','slack','smirk','wobble'].includes(mouth)){if(F.droopLip){R(-5+LO,my+2,10,2,P.red);R(-4+LO,my+4,8,1,P.deep);R(-3+LO,my+2,5,1,mix(P.red,P.light,.3));}if(F.tongue&&mouth==='slack')R(-1+LO,my+2,4,2,'#c45a5a');if(F.toothGap&&mouth==='slack')R(LO,my+1,1,2,'#1a0c0c');if(F.fang){R(3+LO,my+1,2,4,'#e6dcbc');R(3+LO,my+5,2,1,P.deep);}if(F.drool){const dl=3+Math.round(2*(.5+.5*Math.sin(t*1.7)));R(7+LO,my+1,1,dl,'#d8e8e6');R(7+LO,my+1+dl,2,2,'#c4dcda');}if(F.buck){R(-3+LO,my+1,3,3,'#e6dcbc');R(0+LO,my+1,3,3,'#d6c8a4');R(0+LO,my+1,1,3,'#9e8c72');R(-3+LO,my+4,6,1,P.deep);}}
 if(F.wart){const [wx,wy]=F.wart;R(wx,wy,3,3,mix(P.shadow,'#5a3a2a',.35));R(wx,wy,1,1,P.light);R(wx+1,wy-1,1,1,P.hairDark);}
 bOn();if(beard===2){for(const [x,y,len]of [[-23,43,3],[-21,48,3],[-18,52,4],[-14,55,3],[-11,59,2],[-6,63,2],[0,63,2],[6,63,2],[12,57,3],[17,50,3],[20,45,3]])R(x,y,1,len,x<0?P.hairMid:P.hair);}
 if(beard===3){R(-4,60,1,3,P.hairMid);R(3,61,1,3,P.hair);}
 /* Schnurrbart über der Oberlippe (4 Schnurrbart, 5 Spitzbart, 6 Backenbart, 7 Langbart) */
 if(beard>=4){const tk2=cl(+o.talk||0)>.06||['roar','grin','teeth','open','scream'].includes(mouth)?-1:0;poly([[-13,51],[-8,47],[-3,46],[0,47],[3,46],[8,47],[13,51],[15,55],[11,52],[5,50+tk2],[0,50+tk2],[-5,50+tk2],[-11,52],[-15,55]],P.hairDark);poly([[-10,49],[-4,47],[0,48],[4,47],[10,49],[5,49],[0,49],[-5,49]],P.hair);R(-6,48,3,1,P.hairLight);R(3,48,3,1,P.hairMid);}
 bOff();feature=false;
 /* SK3b: Gesicht abgezogen, im Heilen, Narbe oder Maske über die fertigen Züge; Haar und Helm danach bleiben darüber */if(FL){try{M.skalpShot.paint({q,R,poly,P,F,o,t,yaw,m,mood,eyeY,sx,sy,cx,cy,SK,X,Y,dx,feat:v=>{feature=v;}},FL);}catch(e){}feature=false;}
 // Six real game hairstyles, each built on the same anatomical head.
 if(st===0){poly([[-27,13],[-24,17],[-23,27],[-26,30]],P.hair);poly([[24,13],[27,17],[26,29],[23,26]],P.hairDark);poly([[-17,5],[-7,1],[8,1],[15,5],[12,8],[-10,8]],P.light);}
 else if(st===2){
 // Sculpted hairline and swept locks, with a few warm highlights.
 poly([[-28,21],[-29,10],[-25,1],[-16,-6],[-4,-9],[10,-8],[23,-2],[29,8],[27,25],[23,23],[21,14],[15,9],[9,11],[2,7],[-7,11],[-11,8],[-19,14],[-23,24]],P.hairDark);
 poly([[-27,9],[-22,1],[-12,-4],[2,-6],[13,-4],[19,0],[13,5],[4,4],[-4,8],[-9,6],[-18,11],[-22,18],[-25,20]],P.hair);
 poly([[-20,3],[-11,-2],[1,-4],[9,-3],[6,0],[-4,0],[-10,4],[-18,8]],P.hairMid);
 poly([[-11,1],[-3,-1],[5,-1],[1,2],[-7,4]],P.hairLight);
 poly([[9,0],[18,1],[23,6],[24,16],[20,11],[15,8],[7,7],[4,5]],P.hair);
 poly([[12,1],[19,4],[20,7],[13,5],[8,6]],P.hairMid);
 R(-23,12,2,4,P.hairMid);R(-21,9,2,3,P.hairLight);R(-9,6,4,1,P.hairMid);R(5,6,3,1,P.hairMid);

 }else if(st===1){poly([[-28,22],[-28,9],[-22,0],[-9,-5],[9,-5],[23,1],[28,10],[27,25],[23,22],[22,12],[16,8],[5,7],[-7,8],[-19,12],[-24,23]],P.hairDark);poly([[-24,9],[-18,2],[-6,-2],[9,-2],[18,3],[20,7],[8,5],[-5,6],[-19,11]],P.hair);for(let i=0;i<9;i++)R(-19+i*4,3+(i%3),2,1,P.hairMid);}
 else if(st===3||st===4){poly([[-29,24],[-29,10],[-23,0],[-10,-6],[9,-6],[23,1],[29,11],[27,29],[22,20],[19,9],[9,6],[1,4],[-8,6],[-19,12],[-23,29]],P.hairDark);poly([[-25,12],[-19,3],[-8,-2],[0,1],[-9,6],[-18,15],[-22,29],[-25,38]],P.hair);poly([[2,0],[12,-2],[22,5],[25,15],[22,25],[18,10],[10,5]],P.hair);for(const [x,y]of [[-21,10],[-18,7],[-13,4],[14,5],[20,12]])R(x,y,1,9,P.hairMid);if(st===4){poly([[-7,-5],[-9,-11],[-4,-16],[6,-15],[10,-9],[7,-4]],P.hairDark);R(-5,-12,9,4,P.hair);R(-3,-13,5,1,P.hairMid);}}
 else if(st===5){poly([[-6,10],[-8,0],[-6,-14],[0,-18],[7,-14],[8,-2],[5,11]],P.hairDark);poly([[-4,5],[-4,-12],[0,-15],[4,-12],[3,6]],P.hair);R(-3,-11,2,12,P.hairMid);R(-2,8,7,2,P.hair);}
 /* 8.11.: Fransen (6), Glatze (7), Pferdeschwanz (8), Locken (9), Haarkranz (10), Zöpfe (11) */
 else if(st===6){poly([[-28,20],[-28,8],[-22,-1],[-9,-6],[9,-6],[23,0],[28,9],[27,22],[23,19],[22,12],[16,13],[10,11],[4,13],[-2,11],[-8,13],[-14,11],[-19,13],[-24,20]],P.hairDark);
  poly([[-24,8],[-18,1],[-6,-3],[9,-3],[19,2],[22,9],[16,10],[10,9],[4,10],[-2,9],[-8,10],[-14,9],[-20,11]],P.hair);for(let i=0;i<10;i++)R(-19+i*4,3+(i%2),1,6,P.hairMid);R(-8,0,10,1,P.hairLight);}
 else if(st===7){poly([[-16,0],[-7,-3],[4,-3],[-4,1],[-12,4]],P.bright);poly([[-12,1],[-5,-1],[1,-1],[-6,2]],mix(P.bright,'#ffffff',.35));R(18,4,4,1,P.half);R(21,7,3,1,P.shadow);}
 else if(st===8){poly([[-28,20],[-28,8],[-22,-1],[-9,-6],[9,-6],[23,0],[28,9],[27,22],[23,19],[21,11],[14,7],[4,6],[-7,7],[-19,11],[-24,20]],P.hairDark);poly([[-24,8],[-18,1],[-6,-3],[9,-3],[18,1],[21,6],[9,4],[-5,5],[-19,10]],P.hair);for(let i=0;i<6;i++)R(-16+i*6,0+(i%2),5,1,P.hairLight);}
 else if(st===9){const curl=(x,y)=>{R(x-2,y-3,5,1,P.hairDark);R(x-3,y-2,7,4,P.hairDark);R(x-2,y+2,5,1,P.hairDark);R(x-2,y-2,4,3,P.hair);R(x-1,y-2,2,1,P.hairLight);R(x+1,y,2,1,P.hairMid);R(x-1,y+1,1,1,P.hairMid);};
  poly([[-29,22],[-29,9],[-23,-1],[-10,-7],[9,-7],[23,0],[29,10],[28,24],[22,18],[14,10],[0,8],[-14,10],[-23,20]],P.hairDark);
  for(const [x,y]of [[-26,18],[-27,10],[-23,3],[-16,-2],[-8,-5],[0,-6],[8,-5],[16,-2],[22,3],[26,10],[26,18],[-18,6],[-10,3],[-2,2],[6,3],[14,6],[-20,12],[20,12]])curl(x,y);}
 else if(st===10){poly([[-28,24],[-29,12],[-25,8],[-22,14],[-22,26]],P.hair);poly([[23,10],[27,12],[28,24],[24,24],[23,16]],P.hairDark);for(const x of [-27,-25,25])R(x,13,1,10,P.hairMid);
  poly([[-15,1],[-6,-2],[3,-2],[-5,2],[-12,5]],P.bright);R(-7,0,5,1,mix(P.bright,'#ffffff',.35));}
 else if(st===11){poly([[-29,24],[-29,9],[-23,-1],[-10,-7],[9,-7],[23,0],[29,10],[28,24],[23,19],[21,11],[14,8],[5,9],[-6,7],[-18,12],[-24,22]],P.hairDark);poly([[-25,10],[-19,2],[-7,-3],[8,-3],[19,2],[22,8],[12,5],[2,6],[-8,5],[-19,11]],P.hair);for(let i=0;i<8;i++)R(-18+i*5,1+(i%3),3,1,P.hairMid);
  for(const sd of [-1,1]){const x0=sd*29;for(let k=0;k<7;k++){const y=24+k*7;poly([[x0-4,y],[x0+3,y],[x0+4,y+4],[x0,y+8],[x0-5,y+4]],k%2?P.hairDark:P.hair);R(x0-2,y+1,2,2,P.hairLight);}R(x0-3,74,7,3,'#6b4a2a');R(x0-2,77,5,4,P.hair);}}
 // Small skin highlights, a lower eyelid crease and subtle age lines.
 if(!FL){R(-19,16,8,1,P.warm);R(-12,14,14,1,P.light);R(4,16,8,1,P.half);
 R(-24,30,2,1,P.shadow);R(22,30,2,1,P.deep);R(-19,38,3,1,P.light);}
 feature=true;
 if(o.scar&&!FL&&!GR){for(let i=0;i<13;i++)R(-19+i*.55,32+i,1,1,mix(P.skin,'#edc4ad',.50));}
 if(o.box){/* Boxschäden (Faustkampf): Veilchen, geschwollene Wange/Lippe/Nase, Platzwunde. o.box = {eyeL,eyeR,cheek,nose,lip,cut,blood} jeweils 0–1,5 */const B=o.box,k=v=>Math.min(1,v||0);
  for(const [x0,v] of [[-22,B.eyeL],[9,B.eyeR]]){if(v>.12){const w=12,a=Math.min(.85,v*.7);q.globalAlpha=a*.7;R(x0-3,eyeY-3,w+6,12,'#5b2b5e');q.globalAlpha=a;R(x0-1,eyeY-2,w+2,9,v>.8?'#3a1d4a':'#6b3563');q.globalAlpha=a*.6;R(x0,eyeY+8,w,3,'#8a4a4a');q.globalAlpha=1;
   if(v>.7){R(x0,eyeY-1,w,1+Math.round(k(v)*3),P.skin);R(x0+1,eyeY-1,w-2,1,P.shadow);}}}
  if(B.cheek>.1){const a=Math.min(.7,B.cheek*.6);q.globalAlpha=a;R(-23,36,15,9,'#6e3a60');R(10,36,14,9,'#6e3a60');q.globalAlpha=a*.5;R(-26,40,6,6,'#8e4a52');q.globalAlpha=1;}
  if(B.nose>.15){const a=Math.min(.8,B.nose*.55);q.globalAlpha=a;poly([[-4,30],[2,30],[5,41],[7,44],[-6,44],[-7,41]],'#9c4048');q.globalAlpha=1;if(B.nose>.9){R(-2,44,2,3+Math.round(k(B.blood)*10),'#8a2a2a');R(4,44,2,2+Math.round(k(B.blood)*8),'#8a2a2a');}}
  if(B.lip>.2){const a=Math.min(.9,B.lip*.7);q.globalAlpha=a;R(-8,50,17,5,'#a64a4a');R(-7,55,15,2,'#8a3636');q.globalAlpha=1;R(-3,50,4,1,'#d98a82');if(B.lip>.7)R(5,55,1,3+Math.round(k(B.blood)*6),'#8a2020');}
  if(B.cut>.1){R(8,17,10,2,'#6b1c1c');R(9,18,8,1,'#b02a2a');const len=3+Math.round(k(B.cut)*16);R(11,19,1,len,'#9a2020');R(15,19,1,Math.max(2,len-5),'#8a1c1c');if(B.cut>.6)R(10,19+len,3,2,'#b02a2a');}}
 if(o.hurt>0){const n=Math.round(o.hurt*24);R(-17,14,7,1,'#682c2c');R(-14,15,1,n,'#9d443b');if(o.hurt>.4){q.globalAlpha=.35;R(9,26,13,8,'#663d57');q.globalAlpha=1;}}
 for(let i=0;i<(m.sweat||0);i++){const y=16+((t*.65+i*.5)%1)*23;R(i?-24:23,y,1,3,'#c3d9d4');R(i?-24:23,y,1,1,'#edf2df');}

 if(o.blood>0)R(8,53,1,Math.round(o.blood*8),'#943a33');
 // Schaum vor dem Mund (Rabies immer, sonst o.foam): Blasen an beiden Mundwinkeln, Fäden laufen ins Kinn, Tropfen fallen
 {const fo=o.foam??(o.g?.foam?1:0);if(fo>0){const W1='#f7f5ee',W2='#dcd8cc';for(const s of [-1,1]){const cx=s*11;R(cx-2,my-1,4,2,W1);R(cx-1,my-2,2,1,W1);R(cx+s,my+1,2,1,W2);R(s*8,my+1,3,1,W1);
   const len=3+Math.round(2.5*(.5+.5*Math.sin(t*2.2+s)));R(cx,my+1,1,len,W1);R(cx+s,my+1,1,Math.max(1,len-2),W2);const q=(t*.55+(s>0?0:.5))%1;if(q<.8)R(cx,my+2+len+Math.round(q*q*16),1,2,W1);}
  for(let i=0;i<5;i++)R(-5+i*2+Math.round(Math.sin(t*3+i)),my+2,1,1,W1);}}


 feature=false;
 if(GS)GR.head(q,GS,mouth,tk);
 const helm=o.armor?.helm,NH=helm?.modell&&M.modellRuestung?.(helm);
 if(NH)NH.helmNah(q,helm,{cx,cy,sx,sy,yaw});/* NG3: Helm eines Arsenal-Satzes */
 else if(helm){
  const p=M.itemLook(helm),quality=cl(Math.round(helm.q||0),0,6),soft=helm.material==='leather',hybrid=helm.material==='medium';
  const base=hybrid?p.leather:p.metal,edge=p.edge,trim=quality>=4?p.trim:mix(base,'#d8c5a0',.32);
  const ink=mix(base,'#10161b',.78),deep=mix(base,'#151d24',.56),shadow=mix(base,'#202933',.32),light=mix(base,soft?'#d8af77':'#d8e5e5',.32),shine=mix(base,'#fff3d4',.58);
  const plate=hybrid?p.metal:base,plight=mix(plate,'#e1e6d5',.4),pdark=mix(plate,'#18232a',.55);
  // Solid, fitted silhouette covers hairstyles; polygons follow the portrait's proportions.
  poly([[-34,22],[-34,3],[-29,-10],[-19,-18],[-7,-21],[10,-20],[23,-14],[31,-4],[34,10],[33,23]],ink);
  poly([[-32,17],[-32,3],[-27,-8],[-17,-16],[-5,-18],[10,-17],[21,-11],[29,-2],[31,16]],base);
  poly([[-31,13],[-29,0],[-23,-9],[-13,-15],[-4,-16],[-8,-9],[-14,-1],[-17,14]],light);
  poly([[-28,3],[-23,-7],[-14,-13],[-8,-14],[-14,-7],[-19,2]],shine);
  poly([[8,-17],[20,-11],[28,-1],[31,15],[20,15],[18,1],[13,-8]],shadow);
  poly([[23,-6],[29,2],[31,16],[27,16],[25,3]],deep);
  // Center reinforcing rib, with a light edge and shadow beneath it.
  if(!soft||quality>=2){poly([[-4,-19],[1,-19],[6,16],[-1,17]],ink);poly([[-3,-18],[0,-18],[4,15],[0,15]],hybrid?p.metal:trim);R(-2,-15,1,9,shine);R(0,-4,1,16,light);}
  if(soft){
   for(const side of [-1,1])for(let i=0;i<8;i++){const x=side*(12+i*.9),y=-10+i*3;R(x,y,2,1,deep);R(x,y-1,1,1,light);}
   for(let i=0;i<24;i++){const x=(i*17%55)-27,y=(i*11%25)-9;if(Math.abs(x)<22||y>1)R(x,y,1,1,i%3?shadow:light);}
   if(quality===0){poly([[-22,-4],[-10,-8],[-7,4],[-19,8]],deep);poly([[-21,-3],[-11,-6],[-9,3],[-18,6]],mix(base,'#c59a68',.18));for(let i=0;i<4;i++)R(-20+i*3,-2-i,1,2,shine);}
  }else{
   // Fixed surface marks never shimmer from frame to frame.
   for(const [x,y,l]of [[-23,5,4],[-16,-7,3],[12,4,5],[18,10,3]]){R(x,y,l,1,shadow);R(x,y+1,l-1,1,light);}
  }
  // Brow follows the skull instead of forming a rectangular band.
  poly([[-35,14],[-21,12],[-8,14],[0,16],[9,14],[23,12],[35,15],[34,22],[20,19],[9,20],[0,22],[-11,20],[-24,19],[-34,22]],ink);
  poly([[-33,15],[-22,14],[-9,16],[0,18],[10,16],[23,14],[33,16],[32,19],[21,17],[10,18],[0,20],[-10,18],[-23,17],[-32,19]],soft?deep:trim);
  for(const [x,y]of [[-30,15],[-23,14],[-16,15],[13,15],[22,14],[29,15]])R(x,y,3,1,soft?light:shine);
  function rivet(x,y){R(x-1,y-1,3,3,ink);R(x-1,y-1,2,2,trim);R(x-1,y-1,1,1,shine);}
  for(const x of [-28,-16,16,28])rivet(x,17);
  if(quality>=1){for(const side of [-1,1]){
   const f=1-cl(side*yaw*.32,0,.25),pts=a=>a.map(([x,y])=>[side*(24+(x-24)*f),y]);
   poly(pts([[25,20],[34,20],[34,39],[29,54],[23,57],[19,51],[21,38]]),ink);
   poly(pts([[26,22],[32,22],[32,38],[28,51],[24,54],[21,50],[23,38]]),soft?base:plate);
   poly(pts([[26,23],[28,24],[27,38],[23,49],[24,52],[21,49],[23,36]]),side<0?(soft?light:plight):(soft?shadow:pdark));
   poly(pts([[31,24],[32,26],[31,39],[27,51],[25,52],[28,40]]),deep);
   rivet(side*28,24);R(side*27-1,43,3,1,ink);R(side*26-1,46,3,1,ink);
   if(quality>=4){poly(pts([[23,40],[25,41],[23,48],[25,51],[28,46],[28,49],[24,54],[21,50]]),trim);}
  }}
  if(quality>=2&&!soft){const nx=yaw*5;poly([[nx-3,19],[nx+3,19],[nx+3,33],[nx,38],[nx-3,33]],ink);poly([[nx-2,20],[nx+1,20],[nx+1,34],[nx,36],[nx-2,32]],trim);R(nx-2,21,1,11,shine);}
  if(hybrid){for(const side of [-1,1]){poly([[side*17,-14],[side*22,-10],[side*29,3],[side*30,12],[side*25,12],[side*24,1]],plate);R(side*25,3,1,7,plight);rivet(side*25,10);}}
  // Quality is expressed through construction and ornament, not only color.
  if(quality>=3){
   const crest=soft?mix(p.cloth,base,.35):p.cloth,cd=mix(crest,'#170f19',.57),ch=mix(crest,'#ffcf98',.32);
   poly([[-9,-17],[-10,-27],[-7,-32],[0,-35],[7,-32],[11,-26],[10,-17]],ink);
   poly([[-7,-18],[-8,-26],[-5,-30],[0,-32],[6,-29],[8,-24],[8,-18]],cd);
   for(let i=-6;i<=6;i+=2){const y=-31+Math.abs(i)*.7;R(i,y,1,12-Math.abs(i)*.5,i<1?ch:crest);}
   R(-9,-18,19,3,deep);R(-8,-18,17,1,trim);rivet(-5,-16);rivet(5,-16);
  }
  if(quality>=5){for(const side of [-1,1])for(let i=0;i<4;i++){const x=side*(12+i*4),y=9-i*3;poly([[x,y],[x-side*3,y-4],[x-side*4,y-3],[x-side*2,y+1]],trim);R(x-side*2,y-2,1,1,shine);}}
  if(quality===6){poly([[-5,12],[0,8],[5,12],[4,18],[0,21],[-4,18]],ink);poly([[-4,12],[0,9],[4,12],[3,17],[0,19],[-3,17]],trim);poly([[-2,12],[1,11],[3,14],[0,17],[-2,15]],p.gem||'#b44039');R(-1,12,1,2,'#ffe4ba');}
 }

}
const bufs=new WeakMap();
// o: {g, team, mood, yaw?, sink?, tilt?, dark?, pale?, blood?, zoom?}; t: Sekunden seit Beginn der Einstellung
// Wer wo gemalt wurde (für Sprechstimmen: stehende Großaufnahmen beim Sprechen neu malen)
const recs=new Map();
const paintClock=new WeakMap();
function paint(g,w,h,o,t){if(g?.canvas&&o?.g&&!o._sprech){recs.set(g.canvas,{ctx:g,w,h,o,t,time:(typeof performance!=='undefined'?performance.now():Date.now()),repaint:talk=>paint(g,w,h,{...o,talk,_sprech:true},t)});if(recs.size>40)recs.delete(recs.keys().next().value);}
 /* Leistung (26.10.): Großaufnahmen wurden in jedem Bild (60/s) komplett neu gemalt und kosteten im langen Kampf rund ein Drittel der Rechenzeit.
    Mit o.throttle (ms) wird dieselbe Figur auf derselben Leinwand höchstens so oft neu gemalt; die Leinwand behält das letzte Bild. Nur für Aufrufer,
    die die Leinwand nicht selbst vorher leeren. Wechselt die Figur oder die Größe, wird sofort gemalt; Mundbewegung beim Sprechen (_sprech) immer. */
 if(o?.throttle&&g?.canvas&&!o._sprech&&typeof performance!=='undefined'){const now=performance.now(),id=o?.g?.id??o?.g?.name??'',L=paintClock.get(g.canvas);if(L&&L.id===id&&L.w===w&&L.h===h&&now-L.t<o.throttle)return;paintClock.set(g.canvas,{t:now,id,w,h});}let B=bufs.get(g.canvas);if(!B){B={a:document.createElement('canvas'),b:document.createElement('canvas'),c:document.createElement('canvas'),d:document.createElement('canvas')};B.a.width=B.b.width=B.c.width=B.d.width=FW;B.a.height=B.b.height=B.c.height=B.d.height=FH+40;bufs.set(g.canvas,B);}
 const colors=x=>{const A=x?.appearance||{},skin=hex(A.skin)||'#c19169',shade=hex(A.shade)||'#875e43';return {identity:x?.id,faceSeed:A.faceSeed,skin,shade,light:mix(skin,'#fff2dc',.22),hair:hex(A.hair)||'#443025',style:(A.style??1)%12,beard:(A.beard??0)%8};},gearOf=x=>{const r={};try{for(const it of M.armorItems(x)||[])r[it.def]=it;}catch{}return r;},C=colors(o.g),armor=gearOf(o.g);
 const opt={talk:o.talk??(M.talkMouth?.(o.g)||0),...o,armor,scar:o.scar??((o.g?.scars||[]).length>0||(o.g?.kills||0)>=5)},mood=o.mood||'calm',m=MOODS[mood]||MOODS.calm;
 // Kamerafahrt um den Kopf: langsamer Schwenk von einer Seite zur anderen
 const yaw=o.yaw??Math.sin(t*.55+(o.team===1?Math.PI:0))*.75;
 const bq=B.a.getContext('2d');bq.imageSmoothingEnabled=false;bq.setTransform(1,0,0,1,0,0);bq.clearRect(0,0,FW,FH+40);const BT=tools(bq);
 /* black: schwarzer Hintergrund (Nahaufnahmen im Kampf – passt auch, wenn er liegt oder unterwegs ist) */if(o.black&&!o.clear)BT.r(0,0,FW,FH+40,'#000');else if(o.ground)sand(bq,BT,opt,t);else if(!o.clear)backdrop(bq,BT,opt,yaw,t);
 // Figur auf eigener Fläche, damit sie am Boden als Ganzes liegen kann
 const q=B.c.getContext('2d');q.imageSmoothingEnabled=false;q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH+40);const T=tools(q);torso(q,T,C,opt,yaw);if(M.grom?.is(o.g)&&!armor.chestplate)M.grom.neck(T,yaw);/* under: Zeichnung hinter dem Kopf (Hals, Stumpf …), Rumpfkoordinaten */try{o.under?.(q,T,t,yaw);}catch(e){}
 const hq=B.b.getContext('2d');hq.imageSmoothingEnabled=false;hq.setTransform(1,0,0,1,0,0);hq.clearRect(0,0,FW,FH+40);if(armor.helm){hq.translate(80,43);hq.scale(.78,.78);hq.translate(-80,0);}else hq.translate(0,20);head(hq,tools(hq),C,opt,yaw,t,mood);/* onHead: Wunden am Kopf in Kopfkoordinaten – bewegen und neigen sich mit dem Kopf */try{o.onHead?.(hq,tools(hq),t,yaw);}catch(e){}hq.setTransform(1,0,0,1,0,0);
 const bob=Math.round(Math.sin(t*1.6)*.6)+(m.tremble?Math.round(Math.sin(t*38)*.8):0);q.save();q.translate(80,70+(o.sink||0)+bob);q.rotate(o.tilt||0);/* noHead: Kopf weglassen (Tier-Nahaufnahme „Kopf zerdrückt“, Kopf fliegt dort in Stücken) */if(!o.noHead)q.drawImage(B.b,-80,-90);q.restore();
 if(o.fist||o.trophy){const pump=Math.round(Math.sin(t*7)*3),arm=(x0,x1,y1)=>{for(let y=y1;y<FH;y++){const u=(y-y1)/(FH-y1),x=x1+(x0-x1)*u;T.r(x-7,y,14,1,C.skin);T.r(x-7,y,3,1,C.light);T.r(x+4,y,3,1,C.shade);}};
  arm(24,20,24+pump);T.r(11,10+pump,19,16,C.skin);T.r(11,10+pump,19,3,C.light);T.r(26,10+pump,4,16,C.shade);for(let i=0;i<4;i++)T.r(12+i*4.5,13+pump,1,10,C.shade);
  const ty=o.trophy?-pump:pump;arm(138,142,(o.trophy?20:24)+ty);
  if(o.trophy){/* der Kopf des Besiegten, an den Haaren hochgehalten */const dq=B.d.getContext('2d');dq.imageSmoothingEnabled=false;dq.setTransform(1,0,0,1,0,0);dq.clearRect(0,0,FW,FH+40);dq.translate(0,20);head(dq,tools(dq),colors(o.trophy),{armor:{},pale:.7,hurt:.8,scar:false},-.2,t,'out');dq.setTransform(1,0,0,1,0,0);
   const sw=74,sh=80,dw=46,dh=50,dx=119+Math.round(Math.sin(t*2.2)*2),dy=22+ty;q.save();q.translate(dx+dw/2,dy);q.rotate(Math.sin(t*2.2)*.12);q.drawImage(B.d,43,14,sw,sh,-dw/2,0,dw,dh);q.restore();T.r(dx+14,dy+dh-2,18,3,'#6b2420');for(let i=0;i<4;i++){const k=((t*1.1+i*.27)%1);T.r(dx+16+i*4,dy+dh+1,i%2?1:2,3+Math.round(k*16),'#a8372f');}
   T.r(dx+13,dy-4,20,12,C.skin);T.r(dx+13,dy-4,20,3,C.light);T.r(dx+29,dy-4,4,12,C.shade);for(let i=0;i<4;i++)T.r(dx+15+i*4.5,dy-2,1,8,C.shade);}
  else{T.r(132,8+ty,19,16,C.skin);T.r(132,8+ty,19,3,C.light);T.r(147,8+ty,4,16,C.shade);for(let i=0;i<4;i++)T.r(133+i*4.5,11+ty,1,10,C.shade);}}
 const X=o.fx||{};
 if(X.stump>0){/* Halsstumpf mit pulsierendem Blut */T.r(66,84,28,4,'#6b2420');T.r(69,83,22,3,'#a8372f');T.r(78,83,4,2,'#efe6d0');for(let i=0;i<26;i++){const u=((X.stump*1.3+i/26)%1),a=-1.57+(((i*29)%26)/26-.5)*1.1,d=u*56*(.7+.3*Math.sin(X.stump*8));T.r(80+Math.cos(a)*d,84+Math.sin(a)*d+u*u*40,i%3?1:2,i%3?1:2,i%2?'#a8372f':'#c9584a');}}
 if(X.gash>0){/* quer durch den Rumpf */const p=cl(X.gash/.2),wd=Math.round(150*p);T.r(80-wd/2,96,wd,3,'#3d0f0d');T.r(80-wd/2,95,wd,1,'#c9584a');for(let i=0;i<24;i++){const x=80-wd/2+i*wd/24,l=cl((X.gash-.15-(i%5)*.06)*14,0,FH);T.r(x,99,i%2?1:2,l,'#a8372f');}}
 if(X.stab>0){/* Spitze von oben ins Herz */const p=cl(X.stab/.22),tx=86,ty=97,ang=-1.05,len=120,d=(1-p)*70;for(let i=0;i<len;i++){const w=i<10?1+i*.4:i<70?5:4;T.r(tx+Math.cos(ang)*(i+d)-w/2,ty+Math.sin(ang)*(i+d)-w/2,w,w,i<70?(i%6?'#c2cbc0':'#f4f6ea'):'#6e5230');}if(p>=1){const g=cl((X.stab-.22)/1.2);T.r(tx-4-g*10,ty-1,8+g*20,3+g*6,'#a8372f');for(let i=0;i<6;i++)T.r(tx-8+i*4,ty+3,i%2?1:2,g*(8+i*2),'#a8372f');}}
 if(X.blade>0&&X.blade<1){/* heller Hieb quer durchs Bild */q.globalAlpha=1-Math.abs(X.blade-.5)*1.4;const bx=-40+X.blade*240;for(let i=0;i<70;i++)T.r(bx-i*1.6,(X.bladeY||84)-8+i*.22,3,2,i<10?'#ffffff':'#e8ecdc');q.globalAlpha=1;}
 if(o.wave){/* winkende Hand */const hx=128+Math.round(Math.sin(t*9)*5),hy=40+Math.round(Math.cos(t*9)*2);T.r(hx+3,hy+14,8,40,C.shade);T.r(hx+3,hy+14,5,40,C.skin);T.r(hx,hy,14,15,C.skin);T.r(hx+11,hy,3,15,C.shade);for(let i=0;i<4;i++){T.r(hx+i*3.5,hy-9+(i%3===0?2:0),3,10,C.skin);T.r(hx+i*3.5+2,hy-9+(i%3===0?2:0),1,10,C.shade);}T.r(hx-4,hy+5,5,4,C.skin);}
 bq.save();if(o.ground){/* Schatten, dann die liegende Figur von schräg oben */bq.globalAlpha=.3;bq.fillStyle='#2a1a0c';bq.beginPath();bq.ellipse(84,62,58,40,-.5,0,Math.PI*2);bq.fill();bq.globalAlpha=1;bq.translate(80,56);bq.rotate(o.lie??-.62);bq.scale(.86,.86);bq.translate(-80,-50);}bq.drawImage(B.c,0,0);bq.restore();
 if(o.dark>0){bq.globalAlpha=cl(o.dark);bq.fillStyle='#050302';bq.fillRect(0,0,FW,FH+40);bq.globalAlpha=1;}
 // Ausgabe: füllt die Fläche, langsamer Zug ins Bild
 const z=(o.zoom||1)*1.12*(1+.07*ease(t/5)),s=Math.max(w/FW,h/FH)*z,dw=Math.round(FW*s),dh=Math.round(FH*s);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;/* clear: ohne Hintergrund, z. B. zum Freistellen */if(o.clear)g.clearRect(0,0,w,h);else{g.fillStyle=o.black?'#000':'#120c09';g.fillRect(0,0,w,h);}
 if(o.cheer){/* Blütenblätter und Tücher aus den Rängen */for(let i=0;i<34;i++){const n=Math.sin(i*91.7)*43758.5,v=n-Math.floor(n),k=((t*(.18+v*.22)+v*7)%1),x=(v*1.9*FW+Math.sin(t*1.3+i)*9)%FW,y=k*(FH+10)-6;BT.r(x,y,2+(i%3===0?1:0),2,['#d6453a','#f0c94a','#f4ead0','#c8372f'][i%4]);}}
 const sh=o.shake||0,ox=sh?Math.round((Math.random()-.5)*sh*s):0,oy=sh?Math.round((Math.random()-.5)*sh*s*.7):0;g.drawImage(B.a,0,0,FW,FH,Math.round(w/2-dw/2)+ox,Math.round(Math.min(0,(h-dh)*.42))+oy,dw,dh);
 // Kennzeichen einzelner Figuren (Hut, Pfeil im Kopf …): M.faceOverlays[g.id](ctx,{s,to},t,o) in Gesichtskoordinaten (0,0 = Kopfmitte unten)
 {const ov=o.g&&M.faceOverlays?.[o.g.id];if(ov){const X0=Math.round(w/2-dw/2)+ox,Y0=Math.round(Math.min(0,(h-dh)*.42))+oy,ya=Math.round(yaw*4),by=(o.sink||0);try{ov(g,{s,to:(rx,ry)=>({x:X0+(80+rx+ya)*s,y:Y0+(70+ry+by)*s})},t,o);}catch(e){}}}
 if(o.lines>0){/* Schrei: Linien vom Rand zur Mitte */g.save();g.globalAlpha=cl(o.lines)*.75;g.strokeStyle='#fff6dc';g.lineWidth=Math.max(2,w/160);for(let i=0;i<18;i++){const a=i/18*Math.PI*2+Math.floor(t*14)*.37,r0=Math.max(w,h)*.74,r1=Math.max(w,h)*(.4+((i*7)%5)*.035);g.beginPath();g.moveTo(w/2+Math.cos(a)*r0,h*.45+Math.sin(a)*r0);g.lineTo(w/2+Math.cos(a)*r1,h*.45+Math.sin(a)*r1);g.stroke();}g.restore();}
 if(o.clear)return;const vg=g.createRadialGradient(w/2,h*.45,Math.min(w,h)*.35,w/2,h*.5,Math.max(w,h)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.62)');g.fillStyle=vg;g.fillRect(0,0,w,h);}
M.faceShot={records:()=>recs,paint,moods:Object.keys(MOODS),FW,FH,version:'helmet-lab-v4'};
M.faceShot.paintHead=(q,actor,o={},t=0)=>{const A=actor?.appearance||{},skin=hex(A.skin)||'#c19169',shade=hex(A.shade)||'#875e43';const C={identity:actor?.id,faceSeed:A.faceSeed,skin,shade,light:mix(skin,'#fff2dc',.22),hair:hex(A.hair)||'#443025',style:(A.style??1)%12,beard:(A.beard??0)%8};head(q,tools(q),C,{...o,g:actor,armor:o.armor||{}},o.yaw||0,t,o.mood||'calm');};
})();

// Hühnerhändlerin: besondere Großaufnahme im Stil des gemeinsamen Kopf-Renderers.
(()=>{'use strict';const M=window.MG,buffers=new WeakMap(),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function setup(g){let b=buffers.get(g.canvas);if(!b){b={canvas:mk(240,156)};buffers.set(g.canvas,b)}const q=b.canvas.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,240,156);q.imageSmoothingEnabled=false;const R=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))};const line=(x,y,xx,yy,c,width=1)=>{const n=Math.ceil(Math.max(Math.abs(xx-x),Math.abs(yy-y)));for(let i=0;i<=n;i++)R(x+(xx-x)*i/(n||1),y+(yy-y)*i/(n||1),width,width,c)};return {...b,q,R,line};}
function finish(g,w,h,b,t,shake=0){g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#171512';g.fillRect(0,0,w,h);const s=Math.min(w/240,h/156),dx=(w-240*s)/2,dy=(h-156*s)/2;g.drawImage(b.canvas,Math.round(dx+Math.sin(t*47)*shake*s),Math.round(dy+Math.cos(t*39)*shake*.5*s),240*s,156*s);}
function room(b,kind,t){const {q,R}=b;R(0,0,240,156,'#504535');for(let y=0;y<156;y+=16)for(let x=(y%32?-15:0);x<240;x+=32){R(x+1,y+1,30,14,'#635a45');R(x+1,y+1,30,1,'#746c54');}const v=q.createRadialGradient(120,72,30,120,72,150);v.addColorStop(0,'#00000000');v.addColorStop(1,'#00000088');q.fillStyle=v;q.fillRect(0,0,240,156);}
function body(b,actor,kind){const {R}=b;for(let y=109;y<156;y++){const hw=Math.min(93,26+(y-109)*2.5);R(120-hw,y,hw*2,1,'#587446');R(120+hw*.45,y,hw*.55,1,'#354b31');}}
function raw(b,actor,o,t,x=40,y=22,scale=1){b.q.save();b.q.translate(x,y);b.q.scale(scale,scale);M.faceShot.paintHead(b.q,actor,o,t);b.q.restore();}
function seller(g,w,h,actor,t,o={}){const recs=M.faceShot?.records?.();if(recs&&g?.canvas&&actor&&!o._sprech)recs.set(g.canvas,{ctx:g,w,h,o:{...o,g:actor},t,time:(typeof performance!=='undefined'?performance.now():Date.now()),repaint:talk=>seller(g,w,h,actor,t,{...o,talk,_sprech:true})});const b=setup(g),{q,R,line}=b;room(b,'seller',t);body(b,actor,'seller');const hair='#c9562a',dark='#74301e',hi='#ed9550';
 // Sculpted, individually shaded copper curls; same fixed silhouette from frame to frame.
 for(let i=0;i<38;i++){const a=i/38*Math.PI*2,x=120+Math.cos(a)*(39+(i%3)*2),y=78+Math.sin(a)*(43+(i%4));const n=6+i%4;R(x-n,y-n,n*2,n*2,dark);R(x-n+1,y-n+1,n*2-3,n*2-3,hair);R(x-n+2,y-n+1,n,2,hi);R(x-2,y-2,n,2,dark);R(x-2,y-2,2,n,dark);}
 raw(b,actor,{mood:o.mood||'grin',armor:{},crossEyes:true,yaw:0,talk:o.talk??(M.talkMouth?.(actor)||0)},t,40,43);
 // Frame the face with separate locks, earrings and fine feather shafts.
 for(const side of [-1,1]){for(let i=0;i<5;i++){const x=120+side*(28+i*.9),y=68+i*9;R(x-2,y,5,11,dark);R(x-2,y,2,8,hi);}const x=120+side*32;R(x-4,105,8,12,'#623e23');R(x-3,105,6,2,'#edc465');R(x-3,115,6,2,'#bc8b39');R(x-4,107,2,8,'#dba84b');R(x+2,107,2,8,'#aa7831');}
 for(const side of [-1,1])for(let i=0;i<3;i++){const x=120+side*(25+i*4),y=49-i*5;line(x,y,x+side*13,y-20,'#c9b585');for(let j=0;j<9;j++){line(x+side*j,y-j*1.5,x+side*(j+5),y-j*1.5-4,i%2?'#e5d6ba':'#c78641');}}
 // Small brooding hen: shaded breast, layered wing, comb and amber beak.
 const hy=25+Math.round(Math.sin(t*2)*.5);for(let y=0;y<16;y++){const hw=14*Math.sqrt(Math.max(0,1-Math.pow((y-8)/9,2)));R(120-hw,hy+y,hw*2,1,y<5?'#f5e9cd':y>12?'#a59678':'#d8c9a6');}R(108,hy+5,13,2,'#f5ecd8');for(let i=0;i<5;i++)line(113+i*2,hy+7,117+i*2,hy+13,'#b7aa8d');R(128,hy-5,9,11,'#e8dbbb');R(128,hy-5,3,7,'#faf0d5');R(136,hy-1,6,3,'#db9a38');R(133,hy-2,2,2,'#28221c');R(133,hy-2,1,1,'#fff4d5');R(130,hy-8,6,3,'#ac3d32');R(131,hy-10,2,3,'#d1503f');R(135,hy+3,2,4,'#a53c31');for(let i=0;i<4;i++)line(108,hy+7,101-i,hy-2+i*3,i%2?'#c4b593':'#ede1c4');
 for(let i=0;i<28;i++){const x=56+i*4.8,y=139+Math.sin(i*.6)*5+Math.sin(t*3+i)*.5,c=['#e4d5b6','#bb663a','#8f4633','#dfad55'][i%4];line(x,y+8,x+2,y-7,'#4e392a',2);for(let j=0;j<7;j++){line(x,y+j-5,x-3,y+j-8,c);line(x+1,y+j-5,x+5,y+j-8,c);}}
 finish(g,w,h,b,t,o.shake?Math.sin(t*5)*.4:0);}
M.sceneHeads={...(M.sceneHeads||{}),seller,version:'seller-head-v1'};
})();

