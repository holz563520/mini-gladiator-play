'use strict';
// WAS DIE DATEI TUT: SK3a (BAER_FAHRPLAN.md „Skalpieren“, LOEWE_FAHRPLAN.md L4b): bleibendes abgezogenes Gesicht in 1.0. Zustand am Gladiator
// (g.faceFlayed: fresh → healing → scar), Narbe und Verletzungsgeschichte, Veteranenmaske (g.faceMask: iron/silver/gold, nur aufwerten), Zeichnung
// an Arena-Figur, Porträt und Listen über einen Anschluss in arena.js (M.flayFace, ersetzt Gesicht und Bart; Haar davor, Helm und Wunden danach bleiben
// darüber). Schalter: ?skalp3=1 an, ?skalp3=0 aus, ohne Angabe AUS (bis Thomas abnimmt; window.SKALP3=true schaltet ebenfalls an).
// Ist der Schalter aus, wird nichts markiert und nichts gezeichnet; schon markierte Gladiatoren sehen dann wieder heil aus (Spielstand bleibt).
(()=>{
const M=window.MG;if(!M)return;
let q=null;try{q=((typeof location!=='undefined'&&location.search)||'').match(/[?&]skalp3=([01])/)?.[1]||null;}catch{}
const SK={on:q==='1'||q!=='0'&&!!window.SKALP3,
 // Empfehlung SK1 (Vorschlag): guter Veteran = mindestens 10 Kämpfe und mehr Siege als Niederlagen; Maske nach Ruhm
 VET:{fights:10},MASK:[['gold',600],['silver',350],['iron',150]],
 // Kopf gilt als verheilt (Narbengesicht), wenn er so weit ist; vorher „im Heilen“
 HEALED:{hp:80}};
const S=()=>M.s;
const inBattle=g=>!!S()?.battle?.actors?.some?.(a=>a.g===g||a.g?.id===g.id);
function headHealed(g){const p=g.body?.head;if(!p)return true;return p.hp>=SK.HEALED.hp&&!(p.bleed>0)&&!p.fracture&&!(p.wounds?.length);}
// Zustand fortschreiben (leicht, ohne Zufall): fresh nur im laufenden Kampf, danach healing, verheilt → scar; Maske nur bei scar
function update(g){const F=g?.faceFlayed;if(!F)return null;
 if(F.s==='fresh'&&!inBattle(g))F.s='healing';
 if(F.s==='healing'&&!inBattle(g)&&headHealed(g)){F.s='scar';F.healed=S()?.day??0;}
 if(F.s==='scar'&&!g.enemy&&(g.fights||0)>=SK.VET.fights&&(g.wins||0)>(g.fights||0)-(g.wins||0)){const fame=g.fame||0,rank={iron:1,silver:2,gold:3};
  for(const [m,min] of SK.MASK)if(fame>=min){if((rank[m]||0)>(rank[g.faceMask]||0))g.faceMask=m;break;}}
 return F.s;}
// Gesicht abziehen (aus dem Kampf: Löwe, später Hunde ☠5). Höchstens einmal, für immer.
function mark(g,by,kind){if(!SK.on||!g||g.faceFlayed||g.body?.head?.missing)return false;g.faceFlayed={s:'fresh',day:S()?.day??0,by:by||'',kind:kind||''};
 try{M.addScar?.(g,'head','Gesicht abgezogen');}catch{}try{if(g.history)g.history.unshift({day:S()?.day??0,text:'Kopf: Gesicht abgezogen'+(by?' ('+by+')':'')});}catch{}return true;}
// Anzeige: welcher Zustand ist zu sehen (Maske nicht an Leichen: die fällt ab)
function look(g){if(!SK.on||!g?.faceFlayed)return null;let s=g._skalpView||update(g);/* _skalpView: nur Prüfbilder (tools/sk3a-bilder.cjs) */if(MET[s]&&g.dead)s='scar';if(s==='scar'&&g.faceMask&&!g.dead&&!g._skalpView)return g.faceMask;return s;}
// ---------- Zeichnung in Kopfkoordinaten von arena.js (wie drawFace: Gesicht x−5…x+8, y−5…y+10; Ohr bei x−6…x−4 bleibt Haut) ----------
const H=(x,y,s)=>{let n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n);};
const seedOf=g=>{const t=String(g.id??g.name??'');let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%9973;return h;};
const hx=s=>{const n=parseInt(s.slice(1,7),16);return [n>>16&255,n>>8&255,n&255];},mix=(a,b,k)=>{const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('');};
const RAW={base:'#9b2a21',lite:'#c4564a',dark:'#6b140f',wet:'#e07a6a',sock:'#4e0c08',fat:'#dcc08e',gum:'#b8443a',tooth:'#efe6d0',gap:'#3a0a06',blood:'#8a1a12',blood2:'#b3261a'};
const MET={iron:{b:'#5e6167',l:'#8f9298',d:'#34373c',r:'#b0b4b9',x:'#6b4128'},silver:{b:'#b9bdc4',l:'#eceef2',d:'#767b83',r:'#ffffff',x:'#9aa0a8'},gold:{b:'#c99a32',l:'#f2d36e',d:'#7c5c16',r:'#fff2b0',x:'#9e7420'}};
// Gesichtsfläche (wie drawFace sie mit Haut füllt)
function inFace(i,j){return (i>=-5&&i<=5&&j>=-3&&j<=9)||(i>=-4&&i<=3&&j>=-5&&j<=-4)||(i>=6&&i<=8&&j>=2&&j<=6);}
function edgeOf(i,j){return !inFace(i-1,j)||!inFace(i+1,j)||!inFace(i,j-1)||!inFace(i,j+1);}
function draw(rect,h,a,skin){const g=a.g,st=look(g);if(!st)return false;const x=Math.round(h.x),y=Math.round(h.y),sd=seedOf(g),shade=g.appearance?.shade||skin,
 F=M.faceTraits?.(g)||M.faceTraits?.neutral||{},gap=F.gap>0?F.gap:0,eyes=[-4-gap,3+gap],met=MET[st];
 // 1) Fläche: erst Grundfarbe in drei großen Stücken (wie drawFace), dann Flecken zeilenweise als Läufe gleicher Farbe (keine Nähte beim Vergrößern)
 const base=st==='fresh'?RAW.base:st==='healing'?'#8e3428':st==='scar'?mix(skin,'#d9928a',.5):met.b;rect(x-5,y-3,11,13,base);rect(x-4,y-5,8,2,base);rect(x+6,y+2,3,5,base);
 for(let j=-5;j<=9;j++){let run=null,rx=0,rn=0;const flush=()=>{if(run&&run!==base)rect(x+rx,y+j,rn,1,run);};
  for(let i=-5;i<=9;i++){let c=null;if(i<=8&&inFace(i,j)){const n=H(i,j,sd),n2=H(i+31,j+17,sd),e=edgeOf(i,j);
   if(st==='fresh'){c=n<.3?RAW.dark:n>.68?RAW.lite:RAW.base;if(n2>.9)c=RAW.wet;if(e&&n2>.4)c=j<=-4?RAW.fat:mix(skin,RAW.fat,.4);}// Rand: zerrissene Haut, an der Stirn Fett
   else if(st==='healing'){c=n<.34?'#4a1a12':n>.7?'#b85a4a':'#8e3428';if(n2>.88)c='#d4b56a';if(e)c=mix(skin,'#e0a090',.5);}// Wundbelag, vom Rand neue Haut
   else if(st==='scar'){c=base;if(n<.26)c=mix(skin,'#9a5650',.45);else if(n>.78)c=mix(skin,'#f2cfc4',.4);if(n2>.86&&!e)c=mix(skin,'#f6d8cc',.6);if(e&&n2>.5)c=mix(c,skin,.5);}// wulstige, fleckige Narbenhaut
   else{c=met.b;if(i<=-3||j<=-4)c=met.l;if(i>=8||j>=9)c=met.d;if(e)c=met.d;if(st==='iron'&&n2<.12&&!e)c=met.x;}}
   if(c===run){rn++;continue;}flush();run=c;rx=i;rn=1;}flush();}
 // 2) Augen: lidlos (Augapfel frei, dunkle Höhle drumherum); Maske: dunkles Augenloch, darin ein Schimmer des Augapfels
 for(const ex of eyes){if(met){rect(x+ex,y+2,3,3,'#0e0806');rect(x+ex+1,y+3,1,1,'#bdb5a6');continue;}
  const sock=st==='scar'?mix(skin,'#a04c46',.65):st==='healing'?'#4a140e':RAW.sock;
  rect(x+ex,y+1,3,1,sock);rect(x+ex,y+5,3,1,sock);rect(x+ex,y+2,3,3,st==='scar'?'#e4dccd':'#ece4d6');rect(x+ex+1,y+3,1,2,'#1d1410');rect(x+ex+(ex<0?2:0),y+3,1,1,F.iris||'#4c5a4e');}
 // 3) Nase: keine, nur die Löcher; Maske: Nasengrat
 if(met){rect(x+1,y-2,1,8,met.l);rect(x+2,y-2,1,8,met.d);}else{const nc=st==='scar'?'#3a1210':RAW.gap;rect(x+1,y+5,1,1,nc);rect(x+3,y+5,1,1,nc);}
 // 4) Mund: ohne Lippen liegen die Zähne frei (oben und unten, dazwischen der Rachen); Maske: Schlitz
 if(met){rect(x-2,y+8,6,1,'#120806');}
 else{const tc=st==='scar'?'#e2d6bc':RAW.tooth;if(st==='fresh')rect(x-3,y+7,8,1,RAW.gum);for(let i=-2;i<=3;i++){rect(x+i,y+8,1,1,(i&1)?tc:mix(tc,'#3a0a06',.35));rect(x+i,y+9,1,1,(i&1)?RAW.gap:tc);}}
 // 5) Maske: Nieten, Zierde, Riemen zum Ohr; frisch: Blut läuft über Kinn und Hals
 if(met){rect(x-4,y-1,1,1,met.r);rect(x+4,y-1,1,1,met.r);rect(x-4,y+7,1,1,met.r);rect(x+4,y+7,1,1,met.r);if(st==='gold')for(let i=-3;i<=3;i+=2)rect(x+i,y-4,1,1,met.r);if(st==='silver')rect(x-3,y-3,3,1,met.r);rect(x-7,y+1,2,1,'#3a2618');}
 else if(st==='fresh'||st==='healing'){const fr=st==='fresh';for(let i=-3;i<=4;i++){const n=H(i,40,sd);if(n<(fr?.45:.8))continue;const len=fr?2+Math.floor(H(i,41,sd)*4):1+Math.floor(H(i,41,sd)*2);for(let k=0;k<len;k++)rect(x+i,y+10+k,1,1,fr?(k>len*.6?RAW.blood:RAW.blood2):'#5a1c14');}}
 return true;}
M.flayFace=(rect,h,a,skin)=>{if(!SK.on||!a?.g?.faceFlayed)return false;try{return draw(rect,h,a,skin);}catch(e){return false;}};
SK.update=update;SK.mark=mark;SK.look=look;SK.draw=draw;M.skalp=SK;window.SKALP=SK;
})();
// ===================================================================================================================================================
// SK3b (BAER_FAHRPLAN.md „Skalpieren“): Nahaufnahmen, Medicus, Leiche. Ein Anschluss in face-shots.js (M.skalpShot, in head() nach den Gesichtszügen,
// vor Haar und Helm): Alle Nahaufnahmen (Kampf, Verletzung, Tod, Moderator, Medicus, Tiere) zeigen das abgezogene Gesicht, den Heilverlauf, das
// Narbengesicht oder die Maske. Haar und Helm kommen danach und liegen darüber. Gewebe als Bild je Gladiator, Zustand, Heilstufe und Blickwinkel
// vorgezeichnet (einmal, dann nur kopiert); live gezeichnet werden nur Augäpfel, Zähne (Kiefer folgt der Mimik) und laufendes Blut.
// Lidlose Augen schließen sich nie, auch nicht im Tod (dann trüb). Beim Medicus (Krankenhaus, Behandlungstisch) und an Leichen ohne Maske.
(()=>{
const M=window.MG,SK=M?.skalp;if(!SK)return;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const hx=s=>{const n=parseInt(String(s).slice(1,7),16);return [n>>16&255,n>>8&255,n&255];};
const mixA=(A,B,k)=>[A[0]+(B[0]-A[0])*k,A[1]+(B[1]-A[1])*k,A[2]+(B[2]-A[2])*k];
const toHex=A=>'#'+A.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const mix=(a,b,k)=>toHex(mixA(hx(a),hx(b),k));
const H=(x,y,s)=>{let n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n);};
function vn(x,y,s,sc){x/=sc;y/=sc;const ix=Math.floor(x),iy=Math.floor(y),fx=x-ix,fy=y-iy,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy);
 const a=H(ix,iy,s),b=H(ix+1,iy,s),c=H(ix,iy+1,s),d=H(ix+1,iy+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
const seedOf=g=>{const t=String(g.id??g.name??'');let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%9973;return h;};
const MET=new Set(['iron','silver','gold']);
const medicNow=()=>{try{return M.ui?.getPage?.()==='medic'||!!document.querySelector?.('.dok-chair,.dok-ask,.dok-result,.dok-choice');}catch{return false;}};
// Heilfortschritt 0…1 (nur Anzeige): Kopfleben zwischen 15 und der Grenze „verheilt“
function healK(g){if(g._skalpK!=null)return g._skalpK;const p=g.body?.head;if(!p)return .5;let k=cl((p.hp-15)/(SK.HEALED.hp-15));if(k>=1&&(p.bleed>0||p.fracture||p.wounds?.length))k=.95;return k;}
// Zustand für die Nahaufnahme: null = heil (nichts tun)
function state(g,o={}){if(!SK.on||!g?.faceFlayed)return null;let s=SK.look(g);if(!s)return null;
 if(MET.has(s)&&(o.noMask||g.dead||(!g._skalpView&&medicNow())))s='scar';
 return {s,k:s==='healing'?Math.round(healK(g)*6)/6:s==='fresh'?0:1,g};}
// ---------- Umriss der abgezogenen Fläche (Kopfkoordinaten von face-shots.js: Augen y≈27–32, Nase 25–46, Mund 51, Kinn 62) ----------
const ZONE=[[-22,10],[-14,7],[-6,8],[0,7],[7,8],[14,7],[21,10],[24,18],[24.5,28],[23.5,37],[20.5,46],[14.5,54],[6,59.5],[-5,59.5],[-14.5,54],[-20.5,46],[-23.5,37],[-24.5,27],[-24.5,18]];
const zones=new Map();
function zoneOf(seed,metal){const key=seed+(metal?'m':'');let z=zones.get(key);if(z)return z;z=[];const N=ZONE.length;
 for(let i=0;i<N;i++){const a=ZONE[i],b=ZONE[(i+1)%N],sub=metal?1:3;for(let k=0;k<sub;k++){const u=k/sub,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;
  if(metal){const dx=x,dy=y-33,l=Math.hypot(dx,dy)||1;z.push([x+dx/l*1.2,y+dy/l*1.4]);continue;}
  const dx=x,dy=y-33,l=Math.hypot(dx,dy)||1,j=(H(i*3+k,seed,5)-.5)*3.2+(k===1?(H(i,seed,9)-.5)*2:0);z.push([x+dx/l*j,y+dy/l*j]);}}
 zones.set(key,z);return z;}
function inside(z,x,y){let c=false;for(let i=0,j=z.length-1;i<z.length;j=i++){const a=z[i],b=z[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c;}return c;}
function edgeDist(z,x,y){let d=1e9;for(let i=0,j=z.length-1;i<z.length;j=i++){const a=z[j],b=z[i],ex=b[0]-a[0],ey=b[1]-a[1],l=ex*ex+ey*ey,u=cl(((x-a[0])*ex+(y-a[1])*ey)/(l||1));const q=Math.hypot(x-a[0]-ex*u,y-a[1]-ey*u);if(q<d)d=q;}return d;}
// Umriss als Raster (einmal je Gladiator): innen ja/nein und Abstand zum Rand, halbe Kopfeinheiten
const grids=new Map();
function gridOf(sd,metalS){const key=sd+(metalS?'m':'');let G=grids.get(key);if(G)return G;const z=zoneOf(sd,metalS),W=110,Hh=124,d=new Float32Array(W*Hh).fill(-1);
 for(let j=0;j<Hh;j++){const y=3+j*.5;for(let i=0;i<W;i++){const x=-27.5+i*.5;if(inside(z,x,y))d[j*W+i]=edgeDist(z,x,y);}}
 G={W,Hh,d,at(x,y){const i=Math.round((x+27.5)*2),j=Math.round((y-3)*2);return i<0||j<0||i>=W||j>=Hh?-1:d[j*W+i];}};grids.set(key,G);if(grids.size>64)grids.delete(grids.keys().next().value);return G;}
// ---------- Gewebe je Punkt (Farbe als RGB); fx = Kopfkoordinate für Augen, Nase, Mund (verschoben mit dem Blickwinkel wie in face-shots.js) ----------
const C={musc:hx('#8c2219'),muscL:hx('#b2402f'),muscD:hx('#5e110c'),wet:hx('#ec9484'),fat:hx('#dcc07e'),fatD:hx('#b8944e'),bone:hx('#e6d7b8'),fascia:hx('#d9c3b0'),sock:hx('#3e0906'),cav:hx('#220504'),
 gran:hx('#a8392f'),granL:hx('#c8584a'),granD:hx('#7a2118'),slough:hx('#d6bf72'),crust:hx('#4b1a12'),crustL:hx('#6e2a1c'),epi:hx('#e6aa9a'),
 gum:hx('#b8443a'),gumScar:hx('#c87068'),ectro:hx('#c2453c')};
function tissue(st,k,sd,x,y,fx,F,skin,e){
 const gap=F.gap>0?F.gap:0,eL=[-16-gap,29],eR=[15+gap,29];
 // Abstände zu Augen (Höhle), Nase, Mund in Merkmal-Koordinaten
 const de=Math.min(Math.hypot((fx-eL[0])/7.6,(y-eL[1])/5.8),Math.hypot((fx-eR[0])/7.6,(y-eR[1])/5.8)),ex=fx<0?eL[0]:eR[0];
 const nose=y>=31&&y<=45&&Math.abs(fx)<=1.1+(y-31)*.2,noseRim=y>=30&&y<=46&&Math.abs(fx)<=2.2+(y-31)*.22&&!nose;
 const dm=Math.hypot(fx/13.5,(y-51.5)/6.2);
 const lit=fx<-6?.1:fx>10?-.14:0;// Licht von links oben wie im Gesicht des Spiels
 const n1=vn(x,y,sd,2.2),n2=H(Math.round(x),Math.round(y),sd),n3=vn(x,y,sd+7,5);
 if(MET.has(st))return null;
 if(st==='fresh'){
  if(e<1.1)return e<.55?mixA(C.musc,C.muscD,.6):(n2>.5?C.fat:C.fatD);// Risskante: Lederhaut und gelbes Unterhautfett
  if(nose)return n2>.82?mixA(C.cav,C.muscD,.5):C.cav;// Nasenhöhle (Knorpel weg)
  if(noseRim)return Math.abs(fx)<1&&y<36?C.bone:mixA(C.bone,C.musc,.35+n2*.3);// Knochenrand der Nasenöffnung
  if(de<1.02+n1*.12)return n2>.7?mixA(C.sock,C.muscD,.5):C.sock;// Augenhöhle (Augapfel live darüber), Lider fehlen; Rand unregelmäßig
  if(dm<.6)return C.cav;// Mund (Zähne live darüber)
  let base,f;
  if(de<2.1){f=Math.sin(de*11+n1*4+Math.atan2(y-29,fx-ex)*1.5);base=f>.55?mixA(C.musc,C.muscL,.6):f<-.6?mixA(C.musc,C.muscD,.6):C.musc;if(de<1.4&&n2>.55)base=C.muscD;}// Ringmuskel ums Auge, unregelmäßig
  else if(dm<1.18){f=Math.sin(dm*15+n1*2);base=f>.3?C.muscL:f<-.5?C.muscD:C.musc;}// Ringmuskel um den Mund
  else if(y<21){f=Math.sin(x*1.45+n1*2.6);base=f>.45?C.muscL:f<-.55?C.muscD:C.musc;if(n3>.66&&y<16)base=mixA(base,C.fascia,.55);if(Math.hypot(x+3,y-14)<2.6+n1)base=mixA(C.bone,C.musc,n2*.35);}// Stirnmuskel senkrecht, Knochenhaut, Stirnbein
  else if(Math.abs(fx)>17&&y>37){f=Math.sin(x*.4+y*1.25+n1*2);base=f>.4?C.muscL:f<-.5?C.muscD:C.musc;}// Kaumuskel
  else{const s=fx<0?-1:1,ax=(fx-s*21)*.55+(y-33)*.84;f=Math.sin(((fx-s*21)*.84-(y-33)*.55)*s*1.7+n1*2);base=f>.4?C.muscL:f<-.5?C.muscD:C.musc;// Jochbeinmuskeln schräg zum Mundwinkel
   if(Math.hypot(fx-s*19,y-34)<2.2+n2*.6)base=mixA(C.bone,C.musc,.2);if(Math.hypot((fx-s*16.5)/4.2,(y-44)/3.4)<1-n1*.25)base=n2>.4?C.fat:C.fatD;}// Jochbein frei, Wangenfett
  if(n2>.93&&lit>=0)base=C.wet;if(y>52&&n3>.6)base=mixA(base,hx('#b0241a'),.5);
  return lit?mixA(base,lit>0?C.wet:[40,4,2],Math.abs(lit)*1.3):base;}
 if(st==='healing'){const epiW=(1.2+k*17)*(.7+.6*n3),isle=k>.3&&vn(x,y,sd+11,3)>1.08-k*.55;// unregelmäßige Heilfront, Hautinseln aus Haarbälgen
  if(de<1.02+n1*.12)return n2>.6?hx('#5a1810'):hx('#3e0b08');if(de<1.3)return k>.6&&y<29?mixA(C.ectro,hx(skin),.35):mixA(hx('#6a1c14'),C.ectro,n2*.5+k*.3);if(dm<.6)return C.cav;// Höhlen und Mund zuerst: dort wächst keine Haut
  if(e<epiW||isle){const sk=hx(skin);let c=mixA(C.epi,sk,cl(1-e/epiW)*.55);if(e>epiW-1)c=mixA(c,[248,232,220],.5);else if(n3<.35)c=mixA(c,hx('#c77a6e'),.35);else if(n1>.75)c=mixA(c,[250,226,214],.3);return c;}// neue Haut wächst vom Rand
  if(nose)return C.crust;if(noseRim)return mixA(C.crustL,C.gran,n2);
  if(de<1.02+n1*.12)return n2>.6?hx('#5a1810'):hx('#3e0b08');if(de<1.3)return mixA(hx('#6a1c14'),C.ectro,n2*.5);
  if(dm<.6)return C.cav;
  let c=n2>.62?C.granL:n2<.2?C.granD:C.gran;// Granulationsgewebe, körnig
  if(vn(x,y,sd+3,2.6)>.7+k*.2)c=mixA(C.slough,c,.25+n2*.35);// Fibrinbelag in kleinen Inseln, wird weniger
  if(e<epiW+2.2&&n1>.45)c=n2>.5?C.crust:C.crustL;// Schorf an der Grenze
  if(y<18&&n3<.25)c=C.crust;return lit?mixA(c,lit>0?[236,150,130]:[30,6,4],Math.abs(lit)):c;}
 // Narbengesicht: wulstige, fleckige Haut, Zugfalten zu Augen und Mund, keine Nase (nur Löcher), keine Lippen
 const sk=hx(skin),scar=mixA(sk,hx('#e2b4a6'),.55);
 if(e<1.4&&n2>.35)return mixA(sk,scar,.5);// unregelmäßiger Übergang zur heilen Haut
 if(nose&&y>41&&Math.abs(fx)>.6&&Math.abs(fx)<3.6)return hx('#2a0c0a');// zwei Nasenlöcher
 const ey=y-(fx<0?eL[1]:eR[1]);if(de<1.02)return hx('#4a1410');if(ey>0&&de<1.3+n1*.15||de<1.12)return ey>0?C.ectro:mixA(C.ectro,scar,.35+n2*.3);// Unterlid umgestülpt: roter Rand, oben nur schmal
 if(dm<.6)return hx('#2a0c0a');if(dm<.78)return mixA(C.gumScar,scar,(dm-.6)*3);
 let c=scar;if(n3<.3)c=mixA(scar,hx('#a8605c'),.4);else if(n3>.72)c=mixA(scar,hx('#f4d6cc'),.45);
 const ang=Math.atan2(y-(fx<0?eL[1]:eR[1]),fx-ex),rid=Math.abs(Math.sin(ang*5+n1*2.5))<.1&&de<2.6||Math.abs(Math.sin(Math.atan2(y-51,fx)*7+n1*2))<.08&&dm<1.6;
 if(rid)c=mixA(c,[255,236,228],.45);if(nose||noseRim)c=mixA(c,hx('#c88a80'),.25);if(n2>.975)c=mixA(c,[255,245,238],.5);
 return lit?mixA(c,lit>0?[255,236,224]:[60,30,28],Math.abs(lit)*.9):c;}
// Maske: getriebenes Idealgesicht (wie römische Reitermasken), Augenlöcher, Nasengrat, Lippen mit Schlitz, Nieten; Eisen rostig, Silber, Gold mit Lorbeer
const MC={iron:{b:'#626569',l:'#9a9ea3',d:'#33363b',r:'#c2c6ca',x:'#7a4428',x2:'#55301c'},silver:{b:'#b6bac2',l:'#eef0f4',d:'#6f747c',r:'#ffffff',x:'#8d939b'},gold:{b:'#c79a34',l:'#f4d878',d:'#7a5a14',r:'#fff4bc',x:'#9a7020'}};
function metal(st,sd,x,y,fx,F,e){const P=MC[st],B=hx(P.b),L=hx(P.l),D=hx(P.d),gap=F.gap>0?F.gap:0,n2=H(Math.round(x),Math.round(y),sd),n1=vn(x,y,sd,3);
 if(e<.8)return D;if(e<1.6)return mixA(L,B,.4);// Bördelrand
 // Augenlöcher (mandelförmig): live schimmert darin das lidlose Auge
 for(const exx of [-16-gap,15+gap]){const q=Math.hypot((fx-exx)/5.6,(y-29.5)/2.6);if(q<1)return hx('#0b0705');if(q<1.3)return y<29.5?D:mixA(D,B,.5);}
 if(Math.abs(fx)<5.5&&y>51&&y<53)return hx('#120806');// Mundschlitz
 let c=B,sh=fx<-4?.25:fx>9?-.3:0;
 if(y>=19&&y<=24&&Math.abs(fx)>3&&Math.abs(fx)<23)sh+=y<21?.35:-.35;// Brauenbogen
 if(Math.abs(fx)<3.6&&y>22&&y<43)sh+=fx<0?.45:-.4;// Nasengrat
 if(y>=42&&y<=44&&Math.abs(fx)>.8&&Math.abs(fx)<3.2)return D;// Atemlöcher
 if(Math.abs(fx)<8&&y>=49&&y<=55){sh+=y<51?.3:y>53?-.25:.15;}// getriebene Lippen
 if(Math.abs(fx)>12&&y>30&&y<44)sh+=fx<0?.15:-.15;// Wangen
 c=sh>0?mixA(B,L,sh):mixA(B,D,-sh);
 if(st==='iron'){if(n1>.68)c=mixA(c,hx(n2>.5?P.x:P.x2),.55+n2*.3);if(n2>.985)c=D;if(n2<.012)c=L;}// Rost, Hammerdellen
 if(st==='silver'){if(Math.abs(Math.hypot((fx-(fx<0?-16-gap:15+gap))/7.2,(y-29.5)/4)-1)<.07)c=D;if(n2>.992&&fx<4)c=hx(P.r);}// Gravur um die Augen, Glanz
 if(st==='gold'){if(y>9&&y<17){const lx=Math.abs(fx),ph=(lx*.9+(y-13)*1.6)%4;if(lx>2&&lx<20&&ph<1.1)c=mixA(c,L,.8);if(lx>2&&lx<20&&Math.abs(y-13-Math.sin(lx*.35)*1.2)<.55)c=D;}if(n2>.992&&fx<4)c=hx(P.r);}// Lorbeer auf der Stirn
 return c;}
// ---------- Vorzeichnen (Gewebe als Bild in den Pixeln von face-shots.js; eine Zeile je Kopfpunkt) ----------
const cache=new Map();
function bake(A,S,key){let cv=cache.get(key);if(cv!==undefined){cache.delete(key);cache.set(key,cv);return cv;}cv=null;
 try{const W=160,Hh=144,{sx,sy,cy,SK:SKj,F,P}=A,sd=seedOf(S.g),Z=gridOf(sd,MET.has(S.s)),fs=Math.round(A.yaw*5)/sx,pl=Math.round(cl(+A.o.pale||0)*3)/3;
  cv=document.createElement('canvas');cv.width=W;cv.height=Hh;const q=cv.getContext('2d'),img=q.createImageData(W,Hh),D=img.data;
  const y0=Math.floor(cy+4*sy),y1=Math.ceil(cy+63*sy);
  for(let py=y0;py<=y1;py++){const y=(py+.5-cy)/sy,sk=SKj(y);for(let px=46;px<114;px++){const x=(px+.5-80-sk)/sx,e=Z.at(x,y);if(e<0)continue;
   let c=MET.has(S.s)?metal(S.s,sd,x,y,x-fs,F,e):tissue(S.s,S.k,sd,x,y,x-fs,F,P.skin,e);if(!c)continue;if(pl>0&&S.s!=='scar'&&!MET.has(S.s))c=mixA(c,[84,46,40],pl*.4);/* tot: Fleisch wird stumpf */const i=(py*W+px)*4;D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2];D[i+3]=255;}}
  q.putImageData(img,0,0);}catch(e){cv=null;}
 cache.set(key,cv);if(cache.size>48)cache.delete(cache.keys().next().value);return cv;}
// Kiefer: ohne Lippen sieht man jede Bewegung (Mimik und Sprechen)
const JAW={roar:7,o:5,shock:5,terror:5,scared:3,plead:2,gape:3,dumb:3,out:2,calm:1,confident:1,determined:0,pain:0,teeth:0,grin:0,relief:1,nervous:1};
function paint(A,S){const {q,R,F,o,t,yaw,m,mood}=A,st=S.s,metalS=MET.has(st),gap=F.gap>0?F.gap:0;
 const key=[S.g.id??S.g.name,st,S.k,Math.round((A.P.skin||'').length?parseInt(A.P.skin.slice(1),16)%997:0),Math.round(A.sx*100),Math.round(A.sy*100),F.gap||0,F.jaw||0,Math.round(yaw*5),Math.round(cl(+o.pale||0)*3)].join('|');
 const cv=bake(A,S,key);if(cv&&typeof q.drawImage==='function')q.drawImage(cv,A.dx,0);
 A.feat(true);
 const dead=!!(S.g.dead||mood==='out'&&(o.pale||0)>.4),look=dead?0:(m.dart?Math.round(Math.sin(t*5.5)*2):Math.round(yaw*1.6))+(m.cross||o.crossEyes?0:0);
 // Augäpfel: rund, ganz frei (keine Lider), schließen sich nie; im Tod trüb mit weiter Pupille
 for(const [ex,far] of [[-16-gap,false],[15+gap,true]]){const iris=F.iris||'#5a6a52';
  if(metalS){const lk=Math.round(look*.5);R(ex-3,28,6,3,'#0b0705');R(ex-2+lk,29,4,2,dead?'#6a665e':'#9a9284');R(ex-1+lk,28,2,2,dead?mix(iris,'#5a564e',.6):mix(iris,'#1a1410',.35));R(ex-1+lk,29,1,1,'#0e0a08');continue;}// im Schatten der Maske: Augapfel matt, Iris
  const white=st==='scar'?'#e2d8be':dead?'#cfc8b8':'#ece6da',shade=st==='scar'?'#bfae8c':'#c4b8a2',vein=st==='fresh'?'#c0574a':st==='healing'?'#c8665a':'#c98a74';
  for(let dy=-4;dy<=4;dy++){const hw=Math.round(6*Math.sqrt(Math.max(0,1-(dy/4.9)**2)));if(hw<1)continue;R(ex-hw,29+dy,hw*2,1,white);R(ex+hw-2,29+dy,2,1,shade);}
  for(let i=0;i<4;i++){const vx=ex+(i<2?-5+i:3+i-2),vy=27+((i*3)%5);R(vx,vy,1,1,vein);}if(st!=='scar'||!dead)R(ex-4,31,2,1,vein);
  const ix=ex-1+look+(far?0:0),iy=28+(m.up?-1:0),ic=dead?mix(iris,'#a6a396',.6):iris;R(ix-1,iy,4,3,ic);R(ix,iy-1,2,5,ic);R(ix,iy,2,dead?3:2,'#1a1410');if(!dead)R(ix-1,iy,1,1,'#f8f2dc');
  if(st==='healing'||st==='scar'&&!dead){R(ex-5,33,2,1,'#d8ece8');}// tränt, weil nichts das Auge schützt
 }
 if(metalS)return;
 // Zähne ohne Lippen; Unterkiefer geht mit der Mimik und beim Sprechen auf
 const tk=cl(+o.talk||0),j=Math.min(8,(JAW[mood]??1)+(tk>.06?Math.round(tk*6):0)),TT=S.g.teeth,tooth=st==='fresh'?'#efe3c8':st==='healing'?'#e8dcbe':'#ddcfaa',gum=st==='fresh'?'#b8443a':st==='healing'?'#b04a40':'#c87068';
 const col=i=>TT?.missing?.includes(i)?'#1a0806':TT?.gold?.includes(i)?'#e0b02a':null;
 R(-11,46,22,2,gum);R(-10,48,20,2,tooth);for(let i=0;i<8;i++){const x=-10+i*2.5,c=col(i);if(c)R(x,48,2,2,c);R(x+2,48,1,2,'#9e8c72');}R(-8,50,2,1,tooth);R(6,50,2,1,tooth);// Eckzähne
 R(-10,50,20,1+j,'#1c0806');if(j>2)R(-6,50+j-1,12,1,'#7a2a28');// Rachen, Zunge
 R(-9,51+j,18,2,tooth);for(let i=0;i<7;i++)R(-9+i*2.6+2,51+j,1,2,'#9e8c72');R(-10,53+j,20,2,gum);
 if(st==='fresh'){R(-6,48,1,2,'#a8372f');R(3,51+j,2,1,'#a8372f');}
 // frisch: Blut läuft über Kinn und Hals (im Tod gerinnt es, läuft nicht mehr)
 if(st==='fresh'){A.feat(false);for(let i=0;i<9;i++){const x=-14+i*3.4+(H(i,3,seedOf(S.g))*2|0),sp=.35+H(i,4,seedOf(S.g))*.5,len=dead?6+i%4*3:4+((t*sp+H(i,5,1))%1)*22;R(x,56+(i%3),i%2?1:2,len,i%3?'#8a1a12':'#b3261a');R(x,56+(i%3)+len,2,1,'#b3261a');}}
 else if(st==='healing'&&S.k<.5){A.feat(false);for(let i=0;i<3;i++)R(-6+i*6,58,1,2+i%2,'#c9a050');}// Wundwasser
}
M.skalpShot={state,paint,cache};
// ---------- Medicus: Heilverlauf mit Bild und Text im Krankenhaus (medic.js wardFile ruft M.skalp.medicHtml) ----------
const LINES={healing:['Halt still. Ich nähe nichts an, was nicht mehr da ist.','Die Haut wächst vom Rand nach innen. Langsam. Wie meine Bezahlung.','Riecht schlimm? Gut. Was nicht riecht, ist tot.','Lider kann ich nicht nähen. Schlaf mit einem Tuch drüber oder gar nicht.','Der gelbe Belag gehört dazu. Nicht kratzen, sonst fange ich wieder an.','Ich habe Spiegel aus dem Zimmer genommen. Aus Mitleid. Mit den Spiegeln.'],
 scar:['Verheilt. Hübscher wird er nicht. Ehrlicher schon.','Für die Arena ist er jetzt gut. Für Hochzeiten nicht mehr.','Das bleibt so. Die Gegner erschrecken sich, das ist doch etwas.','Er sieht aus wie ein Urteil. Gesund ist er trotzdem.'],
 mask:['Die Maske nehme ich zum Behandeln ab. Danach setzt er sie schneller auf, als ich die Hände waschen kann.','Unter dem Metall ist alles verheilt. Das Metall ist das Hübschere von beiden.']};
const STAGE={fresh:'frisch abgezogen',healing:'im Heilen',scar:'Narbengesicht'},MASKN={iron:'Eisen',silver:'Silber',gold:'Gold'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function etaDays(g){const p=g.body?.head;if(!p)return 0;const X=M.HEAL_SPEED||1,Hs=M.s?.buildings?.hospital||0,tr=g.healing?.tier?[0,7,16,26][g.healing.tier]:0;
 let d=Math.ceil(Math.max(0,SK.HEALED.hp-p.hp)/Math.max(.5,(3+Hs+tr)*X));if(p.fracture)d=Math.max(d,Math.ceil((p.fracture.days||0)/X));if(p.bleed>0||p.wounds?.length)d=Math.max(d,1);return Math.max(1,d);}
function medicHtml(g){if(!SK.on||!g?.faceFlayed)return '';let s=SK.update(g);if(!s)return '';const sd=seedOf(g),day=M.s?.day||0,F=g.faceFlayed;
 const k=s==='healing'?healK(g):s==='fresh'?0:1,pct=Math.round(k*100),masked=s==='scar'&&g.faceMask;
 const pick=a=>a[(sd+day)%a.length],line=masked?pick(LINES.mask):pick(LINES[s==='scar'?'scar':'healing']);
 const steps=['fresh','healing','scar'].map(x=>`<span style="padding:1px 6px;border-radius:3px;${x===s?'background:#7a2a20;color:#f4e6cc;font-weight:bold':'opacity:.55'}">${STAGE[x]}</span>`).join(' → ');
 const info=s==='scar'?`Verheilt${F.healed!=null?' an Tag '+F.healed:''}. Bleibt für immer: keine Lider, keine Nase, keine Lippen, kein Bart.${masked?' Trägt die Maske aus '+MASKN[g.faceMask]+' (zur Behandlung abgenommen).':''}`
  :`Neue Haut wächst vom Rand nach innen · ${pct} % · etwa ${etaDays(g)} ${etaDays(g)===1?'Tag':'Tage'} bis zur Narbe (Kopf ab ${SK.HEALED.hp} % ohne offene Wunde). Behandlungen helfen über das Kopfleben.`;
 setTimeout(()=>{for(const c of document.querySelectorAll('canvas[data-skalp-face]'))if(c.dataset.skalpFace===String(g.id))paintMedic(c,g);},0);
 return `<div class="skalp-medic" style="display:flex;gap:10px;align-items:center;margin:6px 0;padding:6px;border:1px solid #6b3a2a;background:rgba(60,20,14,.35)"><canvas data-skalp-face="${esc(g.id)}" width="160" height="104" style="width:160px;height:104px;image-rendering:pixelated;flex:none"></canvas><div><p style="margin:0 0 4px"><b>Gesicht abgezogen</b>${F.by?' · '+esc(F.by):''}${F.day!=null?' · Tag '+F.day:''}</p><p style="margin:0 0 4px;font-size:.9em">${steps}</p>${s!=='scar'?`<div class="medic-bar"><i style="width:${pct}%"></i><b>Heilung ${pct} %</b></div>`:''}<p class="tiny" style="margin:4px 0">${esc(info)}</p><p class="medic-quip" style="margin:0"><b>Medicus:</b> „${esc(line)}“</p></div></div>`;}
let off=null;
function paintMedic(c,g){const x=c.getContext('2d');if(!x||!M.faceShot?.paint)return;const W=c.width,Hh=c.height;x.imageSmoothingEnabled=false;
 // Behandlungsraum: Kalkwand mit Flecken, Leinen, Kerzenschein von links
 x.fillStyle='#4a3c2e';x.fillRect(0,0,W,Hh);const sd=seedOf(g);for(let i=0;i<90;i++){const px=H(i,1,sd)*W|0,py=H(i,2,sd)*Hh|0;x.fillStyle=i%5?'#54463a':'#3a2a20';x.fillRect(px,py,2+(i%3),1);}
 x.fillStyle='#5e2a22';x.fillRect(W-30,18,6,3);x.fillRect(W-28,21,2,7);x.fillStyle='#d8ccb0';x.fillRect(4,Hh-14,W-8,14);x.fillStyle='#b8ab90';for(let i=8;i<W-8;i+=9)x.fillRect(i,Hh-14,1,14);
 off??=document.createElement('canvas');off.width=W;off.height=Hh;const o=off.getContext('2d');o.clearRect(0,0,W,Hh);
 const s=SK.look(g),mood=s==='healing'?'pain':'calm';M.faceShot.paint(o,W,Hh,{g,mood,yaw:.28,clear:true,noMask:true,_sprech:true,zoom:1.22},1.3);x.drawImage(off,0,0);
 const vg=x.createRadialGradient(W*.4,Hh*.4,10,W/2,Hh/2,W*.7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=vg;x.fillRect(0,0,W,Hh);}
SK.medicHtml=medicHtml;SK.paintMedic=paintMedic;SK.etaDays=etaDays;SK.healK=healK;
})();
