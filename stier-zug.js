'use strict';
// WAS DIE DATEI TUT: Stiere und Ochsen, Zug (Anfang aus ST6, 30.11.2026): Joch in Zughaltung, Gabeldeichsel und zweirädriger Karren als Zeichner im Pixelraster,
// räumlich wie der Stier gezeichnet (x nach vorn, y Höhe mit −y oben, z zur Seite, Drehung th, Tiefe dk wie STIER.draw mit opt.dk).
// Gebraucht für die Weltbilder (tools/at3-stier.cjs, Editor-Reiter Weltgrafik). ST5 (07.12.2026): Zugrechnung, Zugbewegung (Anziehen, Zug, Bocken, Rast), Paar am Doppeljoch,
// Anschluss der Weltbilder an die Zugbewegung (Z.weltBilder); Editor-Reiter Zug in stier-zug-editor.js.
// Eigenständige Testversion: ändert keine Spieldatei, wird nur geladen, wenn Zug- oder Karrenbilder gebraucht werden.
// Maße wie im Spiel: 81 Einheiten = 180 cm. Karren nach dem römischen Plaustrum: Kasten 185 × 110 cm, Boden 75 cm hoch, Scheibenräder 110 cm.
(()=>{
const S=window.STIER,CM=180/81,TAU=Math.PI*2,lerp=(a,b,t)=>a+(b-a)*t;
const Z=S.Z=S.Z||{};
// Holz und Eisen (Farben werden für AT3 auf die Palette umgerechnet)
const C={holzD:'#3a230f',holz:'#6e4723',holzM:'#8a5e30',holzL:'#b0844a',holzH:'#cfa569',boden:'#4e3219',eisen:'#3d3934',eisenL:'#6b655d',strick:'#a88f62',fleck:'#5a1a10',dreck:'#5c4630'};
Z.COL=C;
// Maße in Einheiten (cm / CM)
const u=cm=>cm/CM;
const CART={len:u(185),wid:u(110),floor:u(75),side:u(34),wheelR:u(55),wheelW:u(9),axle:u(0),shaft:u(6),gap:u(24)};
Z.CART=CART;

// ---------------------------------------------------------------- Raster: Vielecke als waagerechte Spannen ganzer Bildpunkte (keine weichen Kanten)
function spans(c,P,col){let y0=1e9,y1=-1e9;for(const p of P){if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];}
 c.fillStyle=col;const n=P.length;
 for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const yc=y+.5,xs=[];
  for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]));}
  xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2){const x0=Math.round(xs[i]),x1=Math.round(xs[i+1]);if(x1>x0)c.fillRect(x0,y,x1-x0,1);}}}
function line(c,a,b,col,w=1){const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])));c.fillStyle=col;
 for(let i=0;i<=n;i++){const t=i/n,x=Math.round(lerp(a[0],b[0],t)-w/2),y=Math.round(lerp(a[1],b[1],t)-w/2);c.fillRect(x,y,Math.max(1,Math.round(w)),Math.max(1,Math.round(w)));}}
Z.spans=spans;Z.line=line;

// ---------------------------------------------------------------- Ansicht: Ort im Bild, Bildpunkte je Einheit, Drehung, Tiefe
// v = {px, py, s, th, dk}. Punkt (x vorn, y Höhe −oben, z Seite) → Bild. Tiefe d > 0: näher am Betrachter (wie DY in STIER.draw).
Z.view=(px,py,s,th,dk)=>({px,py,s,th,dk,c:Math.cos(th),n:Math.sin(th)});
const P=(v,x,y,z)=>[v.px+v.s*(x*v.c-z*v.n),v.py+v.s*(y+v.dk*(x*v.n+z*v.c))];
const depth=(v,x,z)=>x*v.n+z*v.c;
Z.P=P;Z.depth=depth;
// Licht fest von oben links: Flächen, deren Normale im Bild nach links zeigt, sind heller
const lit=(v,nx,nz)=>-(nx*v.c-nz*v.n);

// ---------------------------------------------------------------- Karren (leer, schäbig): Kasten aus Brettern, zwei Scheibenräder auf der Achse, vorn die Deichselarme
// x0: Vorderkante des Kastens (Einheiten, in Fahrtrichtung), seed: kleine Unterschiede (Flecken, fehlendes Brett)
Z.cartFaces=(x0,o={})=>{const K=CART,L=K.len,W=K.wid/2,fl=-K.floor,top=-K.floor-K.side,xb=x0-L,xa=x0-L/2;return {L,W,fl,top,xb,xa};};
Z.drawCart=(c,v,x0,o={})=>{const K=CART,{L,W,fl,top,xb,xa}=Z.cartFaces(x0),R=K.wheelR,ww=K.wheelW,shafts=o.shafts!==false;
 const items=[];
 // Rad als Scheibe in der Ebene x–y bei z; Felge, Nabe und zwei Bohlenfugen
 const wheel=zs=>{const z=zs*(W+ww*.6),d=depth(v,xa,z);items.push({d:d-(zs<0?.01:-.4),f:()=>{const rim=[],hub=[],inn=[];for(let i=0;i<20;i++){const an=i/20*TAU,ca=Math.cos(an),sa=Math.sin(an);
   rim.push(P(v,xa+ca*R,-R+sa*R,z));inn.push(P(v,xa+ca*R*.8,-R+sa*R*.8,z+zs*.5));hub.push(P(v,xa+ca*R*.2,-R+sa*R*.2,z+zs*1.5));}
  const near=zs*v.c>0||Math.abs(v.c)<.05&&zs>0,lt=lit(v,0,zs)>0;
  // Lauffläche (Dicke des Rads) als zweite Scheibe innen, dann die Seite
  const back=[];for(let i=0;i<20;i++){const an=i/20*TAU;back.push(P(v,xa+Math.cos(an)*R,-R+Math.sin(an)*R,z-zs*ww));}
  spans(c,back,C.holzD);spans(c,rim,C.eisen);spans(c,inn,near?(lt?C.holzM:C.holz):C.holz);
  // ST5: o.rot dreht die Bohlenfugen mit dem Rad (rollt sichtbar); ohne o.rot bildgleich wie in ST6
  const ro=o.rot||0,rc=Math.cos(ro),rs=Math.sin(ro),rp=(dx,dy)=>P(v,xa+dx*rc-dy*rs,-R+dx*rs+dy*rc,z+zs*.6);
  for(const k of [-.35,.35]){const h=R*.75*Math.sqrt(1-k*k),a=ro?rp(k*R,-h):P(v,xa+k*R,-R-h,z+zs*.6),b=ro?rp(k*R,h):P(v,xa+k*R,-R+h,z+zs*.6);line(c,a,b,C.holzD);}
  spans(c,hub,C.eisenL);}});};
 wheel(-1);wheel(1);
 // Kasten: Boden (von oben sichtbar), Seitenbretter, Stirnbretter; jede Fläche mit Tiefe der Mitte
 const quad=(pts,col,d,extra)=>items.push({d,f:()=>{spans(c,pts.map(p=>P(v,...p)),col);if(extra)extra();}});
 quad([[x0,fl,-W],[x0,fl,W],[xb,fl,W],[xb,fl,-W]],C.boden,-1e3);
 // Bodenbretter (Fugen) und ein alter dunkler Fleck: man fragt besser nicht
 items.push({d:-999,f:()=>{for(const q of [-.33,.33])line(c,P(v,x0-1,fl,q*W*2*.75),P(v,xb+1,fl,q*W*2*.75),C.holzD);
  const fx=x0-L*.62,fz=-W*.25,F=[];for(let i=0;i<8;i++){const an=i/8*TAU;F.push(P(v,fx+Math.cos(an)*u(22),fl,fz+Math.sin(an)*u(14)));}spans(c,F,C.fleck);}});
 const board=(xa_,za,xb_,zb,nx,nz,lo,hi)=>{const d=depth(v,(xa_+xb_)/2,(za+zb)/2),lt=lit(v,nx,nz),col=lt>.15?C.holzL:lt>-.15?C.holzM:C.holz;
  quad([[xa_,lo,za],[xb_,lo,zb],[xb_,hi,zb],[xa_,hi,za]],col,d,()=>{// Bretterfugen und ausgefranste Oberkante (ungleiche Brettenden)
   const m=(lo+hi)/2;line(c,P(v,xa_,m,za),P(v,xb_,m,zb),C.holzD);
   const n=5;for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(xa_,xb_,t),z=lerp(za,zb,t),h=(S.prim.hrand(i*3.1+x)>.6?1.2:0);if(h)line(c,P(v,x,hi,z),P(v,x,hi-h,z),col);}
   line(c,P(v,xa_,lo,za),P(v,xb_,lo,zb),C.holzD);});};
 board(x0,-W,xb,-W,0,-1,fl,top);// ferne Seite
 board(xb,-W,xb,W,-1,0,fl,top);// hinten
 board(x0,W,x0,-W,1,0,fl,top+u(8));// vorn (niedriger)
 board(xb,W,x0,W,0,1,fl,top);// nahe Seite
 // Seitenstreben (Rungen) an den Ecken und in der Mitte
 for(const zs of [-1,1])for(const t of [0,.5,1]){const x=lerp(x0,xb,t),z=zs*W;items.push({d:depth(v,x,z)+.3,f:()=>line(c,P(v,x,fl+u(4),z),P(v,x,top-u(6),z),C.holzD,Math.max(1,v.s*1.6))});}
 // Strick um die vordere Runge, ein Ende hängt
 items.push({d:depth(v,x0,W)+.5,f:()=>{line(c,P(v,x0,top+u(3),W),P(v,x0-u(10),top+u(16),W),C.strick);}});
 // Deichselarme: vom Kasten vorn nach vorn zum Joch (Gabeldeichsel), Länge o.shaftLen, Höhe o.shaftY am Ende
 if(shafts&&o.shaftEnd)for(const zs of [-1,1]){const e=o.shaftEnd(zs),a=[x0+u(2),fl+u(6),zs*(W-u(8))];
  const near=zs*v.c>0||Math.abs(v.c)<.05&&zs>0,d=o.bullD!=null?o.bullD+(near?.5:-.5):depth(v,(a[0]+e[0])/2,(a[2]+e[2])/2);// neben dem Rind: nah vor, fern hinter ihm
  items.push({d,shaft:true,f:()=>line(c,P(v,...a),P(v,...e),near?C.holzM:C.holz,Math.max(1,v.s*u(7)))});}
 // ST5: Paar am Doppeljoch: eine Deichsel in der Mitte zwischen den Tieren (o.pole = Ende am Joch)
 if(o.pole){const e=o.pole,a=[x0+u(2),fl+u(6),0];items.push({d:o.poleD!=null?o.poleD:depth(v,(a[0]+e[0])/2,0),shaft:true,f:()=>line(c,P(v,...a),P(v,...e),C.holzM,Math.max(1,v.s*u(9)))});}
 return items;};
// Alle Teile nach Tiefe zeichnen (fern zuerst)
Z.paint=(items,c)=>{items.sort((a,b)=>a.d-b.d);for(const it of items)it.f(c);};

// ---------------------------------------------------------------- Joch: Nackenjoch (Balken quer über dem Nacken vor dem Widerrist), Jochbögen um den Hals, Zughaltung
// Lage aus dem Skelett (STIER.rig), Bildpunkte wie STIER.draw(c,a,px,py,k,1,{dk}): Punkte des Rinds werden mit der Größe sz multipliziert.
Z.yokePoints=(a,R,sz)=>{const t=.3,x=lerp(R.nbx,R.hcx,t),y=lerp(R.nby,R.hcy,t),nw=21*R.SHneckW*.5;
 return {x:x*sz,y:(y-nw*.62)*sz,half:u(46),neckY:y*sz,nw:nw*sz};};
Z.drawYoke=(c0,a,v,t=0,o={})=>{const D=a.cat,SH=a.SH||S.shapeOf(D),sz=S.szOf(D,SH),R=S.rig(a,t);R.SHneckW=SH.neckW*SH.bulk;
 const Y=Z.yokePoints(a,R,sz),h=Y.half,items=[];
 // Balken: leicht gebogen, an den Enden höher, mit Eisenband in der Mitte
 const pts=[];for(let i=0;i<=8;i++){const q=i/8*2-1;pts.push([Y.x,Y.y-u(5)*q*q,q*h]);}
 const seg=(i)=>{const a0=pts[i],a1=pts[i+1],d=depth(v,a0[0],(a0[2]+a1[2])/2);items.push({d:d+.2,f:(c=c0)=>{line(c,P(v,...a0),P(v,...a1),C.holzM,Math.max(1,v.s*u(9)));line(c,P(v,a0[0],a0[1]-u(3),a0[2]),P(v,a1[0],a1[1]-u(3),a1[2]),C.holzL);}});};
 for(let i=0;i<8;i++)seg(i);
 items.push({d:depth(v,Y.x,0)+.3,f:(c=c0)=>{const m=P(v,Y.x,Y.y,0);c.fillStyle=C.eisen;c.fillRect(Math.round(m[0]),Math.round(m[1]-1),1,2);}});
 // Jochbögen: links und rechts am Hals hinunter
 for(const zs of [-1,1]){const z=zs*Y.nw*1.05,a0=[Y.x,Y.y,z],a1=[Y.x+u(4),Y.neckY+Y.nw*.7,z*.9];items.push({d:depth(v,Y.x,z)+.25,fern:bogenFern(v,zs),f:(c=c0)=>line(c,P(v,...a0),P(v,...a1),C.holzD)});}
 if(o.items)return items;Z.paint(items);return items;};
// ST20c (24.12.2026): Joch richtig zwischen Hals und Kopf. Vorher lag es von vorn als Ganzes über Kopf und Hörnern und verschwand von hinten ganz hinter dem Tier, der ferne Jochbogen lag auf dem Hals.
// Z.jochOpt liefert STIER.draw die Teile für opt.joch: fern (Bogen hinter dem Hals) und nah (Balken, Band, naher Bogen). Notausschalter ?stierST20c=0 (Reihenfolge wie vorher).
Z.ST20C=1;try{if(new URLSearchParams(location.search).get('stierST20c')==='0')Z.ST20C=0;}catch{}
const bogenFern=(v,zs)=>zs*v.c<-.05;// von genau vorn oder hinten liegen beide Bögen neben dem Hals
Z.jochOpt=(a,v,t=0)=>{const I=Z.drawYoke(null,a,v,t,{items:true});return {fern:c=>Z.paint(I.filter(i=>i.fern),c),nah:c=>Z.paint(I.filter(i=>!i.fern),c)};};
// Ende eines Deichselarms am Joch (für drawCart)
Z.shaftEnd=(a,t=0)=>{const D=a.cat,SH=a.SH||S.shapeOf(D),sz=S.szOf(D,SH),R=S.rig(a,t);R.SHneckW=SH.neckW*SH.bulk;const Y=Z.yokePoints(a,R,sz);
 return zs=>[Y.x-u(4),Y.y+u(6),zs*(Y.half-u(6))];};
// Zughaltung: Schritt mit tief gelegtem Hals, die Hinterhand schiebt (Werte für den Zeichner, vom Werkzeug bzw. ab ST5 vom Zug gesetzt)
Z.HALTUNG={hl:.38,aq:.3};
// Vorderkante des Karrens hinter dem Rind (Einheiten, ohne Größe): hinter der Kruppe plus Abstand
// ST20c: Rassen mit langem Schritt bekommen etwas mehr Abstand (cm), sonst tritt der Hinterhuf ins Rad (gemessen über den ganzen Gang: jetzt überall mindestens 16 cm Luft)
const LUFT={chianina:{bull:10,ox:20},latifrons:{bull:4,ox:12},pelorovis:{bull:4,ox:12}};
Z.cartFront=(a)=>{const D=a.cat,SH=a.SH||S.shapeOf(D),sz=S.szOf(D,SH),R=S.rig(a,0),l=Z.ST20C&&LUFT[D.breed];return (R.hx-12*SH.rump)*sz-CART.gap-(l?u(l[D.form]):0);};

// ================================================================ ST5 Ziehen (07.12.2026): Zugrechnung, Zugbewegung (Anziehen, Zug, Bocken, Rast), Paar am Doppeljoch, Anschluss der Weltbilder
// Alle Zahlen sind Vorschläge (Regel 11), eingemessen wird in ST19. Tempo und Ladung der Karren in AT3 bleiben bis Phase D unberührt (Regel 6).
const cl=(x,a,b)=>x<a?a:x>b?b:x,G=9.81;
// Boden: Rollwiderstand des Plaustrums (Scheibenräder, Holzachse). Trittsicherheit mindert den Abzug über der Straße (Acker, Schlamm, Hang).
Z.BODEN={strasse:{de:'Straße',en:'Road',crr:.03},feldweg:{de:'Feldweg',en:'Track',crr:.055},acker:{de:'Acker',en:'Field',crr:.11},schlamm:{de:'Schlamm',en:'Mud',crr:.19}};
Z.CART_KG=220;// leerer Karren
const st=(D,k)=>(D.stats&&D.stats[k])||50;
// Dauerzug eines Tiers in Newton: um 11–16 % des Körpergewichts (echte Ochsen ziehen auf Dauer etwa ein Siebtel), kurz beim Anziehen bis zum 3,5-Fachen (gut ein Drittel des Körpergewichts)
Z.kraftOf=D=>Z.ST19?D.weight*G*(.05+.07*st(D,'zug')/100+.04*st(D,'kraft')/100):D.weight*G*(.08+.08*st(D,'zug')/100);
// ST19 (15.12.2026, Vorschlag, Empfehlung ohne Rückfrage): eingemessene Zugrechnung. Dauerzug auch aus der Kraft (der Ochse hat weniger Muskeln),
// Anziehkraft aus der Wildheit (der Stier reißt eine schwerere Last an), Tempo fällt mit der Auslastung, jedes Bocken kostet rund eine Viertelstunde.
// Teststrecke: Paar, voller Karren 1000 kg, Feldweg mit 3 % Steigung, Arbeitstag 8 h (STIER_SORTEN.md, „Einmessen (ST19)“). Notausschalter ?stierST19=0.
Z.ST19=1;try{if(new URLSearchParams(location.search).get('stierST19')==='0')Z.ST19=0;}catch{}
Z.TEST={ladung:1000,boden:'feldweg',steigung:3};Z.BOCK_H=1/4;
// Gehtempo ohne Last (km/h): Ochsen gehen 3–4 km/h
Z.gehOf=D=>2.8+1.4*st(D,'tempo')/100;
// Ein Paar zieht mehr als zwei einzelne Tiere, wenn beide ähnlich stark sind, sonst bremst das schwächere
Z.paarKraft=(f1,f2)=>{const lo=Math.min(f1,f2),hi=Math.max(f1,f2);return 2*lo*1.08+(hi-lo)*.35;};
// Zugrechnung für ein Gespann: Ds = [Tier] oder [Tier, Tier]; o = {ladung kg, boden, steigung (Prozent), muede 0–1}
Z.rechne=(Ds,o={})=>{const B=Z.BODEN[o.boden]||Z.BODEN.strasse,s=(o.steigung||0)/100,last=Z.CART_KG+(o.ladung||0),n=Ds.length;
 const mitt=k=>Ds.reduce((a,D)=>a+st(D,k),0)/n,tritt=Math.min(...Ds.map(D=>st(D,'tritt'))),folg=Math.min(...Ds.map(D=>st(D,'folg'))),aus=mitt('ausdauer'),genug=mitt('genug');
 const crr=Z.BODEN.strasse.crr+(B.crr-Z.BODEN.strasse.crr)*(1-.4*tritt/100),hang=s*(1-.25*tritt/100);
 const kg=Ds.reduce((a,D)=>a+D.weight,0),R=last*G*(crr+s)+kg*G*hang;
 const F=n>1?Z.paarKraft(Z.kraftOf(Ds[0]),Z.kraftOf(Ds[1])):Z.kraftOf(Ds[0]),wildM=Ds.reduce((a,D)=>a+st(D,'wild'),0)/n,Fmax=F*(Z.ST19?2.5+2*wildM/100:3.5),v0=Math.min(...Ds.map(Z.gehOf)),e=R/F;
 const zuSchwer=R>Fmax;let kmh=zuSchwer?0:Z.ST19?Math.max(.6,v0*Math.min(1,1.1/(1+.6*e*e))):Math.max(.6,Math.min(v0,v0/Math.max(e,1e-3)*.9));kmh*=1-.35*cl(o.muede||0,0,1);
 const rate=(.06+.22*e*e)*(1.3-.6*aus/100),Tw=1/rate,Tr=.8/(.8+.4*aus/100);// Stunden bis zur Rast, Stunden Rast
 const bock=(Z.ST19?8:6)*Math.pow(1-folg/100,1.5)*(1+.5*Math.min(e,2));// Bocken je Stunde
 const frei=Tw>=8?1:Tw/(Tw+Tr),rastH=Tw>=8?0:8*(1-frei),bockH=Z.ST19?8*frei*bock*Z.BOCK_H/(1+bock*Z.BOCK_H):0;// ST19: Stunden, die das Bocken am Tag kostet
 const kmTag=zuSchwer?0:Z.ST19?Math.max(0,kmh*(8*frei-bockH)):Math.max(0,kmh*8*frei-bock*8*kmh/40);
 const heu=Ds.reduce((a,D)=>a+D.weight*.02*(1+.4*Math.min(e,1.5))*(1.3-.6*st(D,'genug')/100),0);
 return {R:Math.round(R),F:Math.round(F),Fmax:Math.round(Fmax),e:+e.toFixed(2),kmh:+kmh.toFixed(2),v0:+v0.toFixed(2),zuSchwer,rate:+rate.toFixed(3),Tw:+Tw.toFixed(2),Tr:+Tr.toFixed(2),
  rastH:+rastH.toFixed(1),bock:+bock.toFixed(2),bockH:+bockH.toFixed(1),kmTag:+kmTag.toFixed(1),heu:+heu.toFixed(1),folg,tritt,aus,genug,crr:+crr.toFixed(3)};};

// ---------------------------------------------------------------- Zugbewegung: ein Gespann (einzeln oder Paar) mit Karren auf einer geraden Strecke
// Zustände: steht · anziehen (Hals tief, Hinterhand schiebt, erst die Kette straff, dann ein Ruck am Karren) · zieht · bockt (stur, zurück, Kopf) · rast · zuSchwer
// Zeitraffer o.raffer: so viele Spielsekunden je echter Sekunde für Ermüdung, Rast und Bocken (Bewegung immer in Echtzeit)
const BOCK={stur:{de:'bleibt stur stehen und wirft den Kopf',dur:2.6},zurueck:{de:'tritt zurück und schiebt den Karren',dur:2.2},kopf:{de:'schüttelt das Joch und geht langsamer',dur:2.4}};
Z.BOCK=BOCK;Z.ZUSTAND={steht:'steht',anziehen:'zieht an',zieht:'zieht',bockt:'bockt',rast:'rastet',zuSchwer:'zu schwer'};
Z.gespann=(Ds,o={})=>{const acts=Ds.map(D=>{const a=S.actor(D,'stand');a.SH=S.shapeOf(D.breed,D.form);a.sz=S.szOf(D,a.SH);S.step(a,0,0);a.hl=Z.HALTUNG.hl;return a;});
 const a0=acts[0],R0=S.rig(a0,0),wf=Math.cbrt(Ds.reduce((m,D)=>Math.max(m,D.weight),0)/650);
 const g={Ds,acts,paar:Ds.length>1,zp:Ds.length>1?u(50)*cl(wf,.8,1.35):0,x:0,v:0,cs:0,cv:0,rot:0,cf:Z.cartFront(a0),slack:u(9),zust:'steht',zt:0,t:0,muede:0,fahren:false,
  bock:null,bockN:0,rastN:0,km:0,ruck:0,o:{ladung:0,boden:'strasse',steigung:0,raffer:60,...o},rng:((o.seed||Ds[0].seed||1)*7919+12345)%2147483646+1,ruhe:4,calc:null,msg:''};
 g.cs=g.x+g.cf-g.slack*.7;return g;};
const rnd=g=>{g.rng=(g.rng*16807)%2147483647;return g.rng/2147483647;};
Z.los=g=>{g.fahren=true;if(g.zust==='steht'||g.zust==='zuSchwer')Z.setz(g,'anziehen');};
Z.halt=g=>{g.fahren=false;if(g.zust!=='bockt')Z.setz(g,'steht');};
Z.rast=g=>Z.setz(g,'rast');
Z.bocken=(g,art)=>{const L=Object.keys(BOCK);Z.setz(g,'bockt');g.bock=art&&BOCK[art]?art:L[Math.floor(rnd(g)*L.length)];g.bockN++;
 const a=g.acts[Math.floor(rnd(g)*g.acts.length)];g.bocker=a;S.expr(a,g.bock==='kopf'?'toss':g.bock==='stur'?'toss':'snort',g.t);};
Z.setz=(g,z)=>{g.zust=z;g.zt=0;if(z!=='bockt'){g.bock=null;g.bocker=null;}for(const a of g.acts){S.back(a,0);if(z==='steht'||z==='rast'||z==='zuSchwer'||z==='bockt')S.go(a,null);}
 if(z==='rast')g.rastN++;};
// Ein Zeitschritt (einmal je Bild). Kosten: wenige Rechnungen je Tier, kein Zeichnen.
Z.schritt=(g,dt)=>{if(dt<=0)return;g.t+=dt;g.zt+=dt;const O=g.o,calc=g.calc=Z.rechne(g.Ds,{...O,muede:g.muede}),h=dt*O.raffer/3600;
 const ziel=calc.kmh/(CM*.036);// Welt-Einheiten je Sekunde
 let ziehen=false,zurueck=false,hl=Z.HALTUNG.hl,aq=0,tempo=1;
 switch(g.zust){
  case 'anziehen':{// Hals tief, Gewicht nach vorn; erst wird die Kette straff, dann reißt der Karren an (Ruck)
   hl=.62;aq=1;if(calc.zuSchwer){tempo=.25;ziehen=g.x+g.cf-g.cs<g.slack*.9;if(g.zt>3.2){Z.setz(g,'zuSchwer');g.msg='Last zu schwer: Zugkraft '+calc.Fmax+' N reicht nicht für '+calc.R+' N';}}
   else{ziehen=g.zt>.35;tempo=.55;if(g.cv>ziel*.5||g.zt>3)Z.setz(g,'zieht');}break;}
  case 'zieht':{ziehen=true;hl=Z.HALTUNG.hl+.12*cl(calc.e-.6,0,1);aq=cl(.3+.35*(calc.e-.5),.25,.85);
   g.muede=cl(g.muede+calc.rate*h,0,1.2);if(g.muede>=1){Z.setz(g,'rast');break;}
   g.ruhe-=dt;if(g.ruhe<=0&&g.zt>2&&rnd(g)<calc.bock*h)Z.bocken(g);break;}// nach dem Bocken einige Sekunden Ruhe, auch im Zeitraffer
  case 'bockt':{const B=BOCK[g.bock];hl=g.bock==='kopf'?.15:.25;
   if(g.bock==='zurueck'&&g.zt>.3&&g.zt<1.6){zurueck=true;tempo=.6;}
   if(g.bock==='kopf'){ziehen=true;tempo=.45;if(g.zt%1<dt*1.5)S.expr(g.bocker||g.acts[0],'toss',g.t);}
   if(g.bock==='stur'&&Math.abs(g.zt-1.3)<dt)S.expr(g.bocker||g.acts[0],'snort',g.t);
   if(g.zt>B.dur){g.ruhe=6;Z.setz(g,g.fahren?'anziehen':'steht');}break;}
  case 'rast':{hl=.55;g.muede=Math.max(0,g.muede-h*(.8+.4*calc.aus/100)/.8);if(g.muede<=.2&&g.zt>1.5)Z.setz(g,g.fahren?'anziehen':'steht');break;}
  default:hl=Z.HALTUNG.hl;}
 // Tiere: gleicher Weg für beide (Tempo je Größe umgerechnet), Kopfhaltung und Anstrengung nach dem Zug
 for(const a of g.acts){const sz=a.sz;
  if(ziehen||zurueck){a.pace=Math.max(.05,ziel*tempo/(S.GAITS.walk.v*sz));S.back(a,zurueck?1:0);if(a.go!=='walk')S.go(a,'walk');}else if(a.go)S.go(a,null);
  S.step(a,dt,g.t);a.hl=(a.hl||0)+cl(hl-(a.hl||0),-dt*1.6,dt*1.6);a.aq=(a.aq||0)+cl(aq-(a.aq||0),-dt*2.5,dt*2.5);}
 // Weg des Gespanns aus dem ersten Tier (seine Hufe rutschen nicht), Karren an Kette und Deichsel
 const a0=g.acts[0],v=(a0.v||0)*a0.sz*(a0.back?-1:1);g.v=v;g.x+=v*dt;
 // straff: Ort des Karrens, wenn die Deichsel am Joch anliegt; die Kette lässt ihm g.slack Spiel nach hinten
 const straff=g.x+g.cf,vor=g.cs;
 if(g.cs<straff-g.slack){if(!g.kette){g.kette=true;g.ruck=1;if(g.zust==='anziehen')for(const a of g.acts)a.v*=.45;}g.cs=straff-g.slack;}// Kette straff: Ruck, der Karren wird mitgerissen
 else{if(g.cs>straff-g.slack*.6)g.kette=false;if(Math.abs(v)<.5&&g.cs<straff)g.cs+=Math.min(straff-g.cs,dt*u(12));}// steht das Tier, rollt der Karren nach, bis die Deichsel ans Joch stößt
 if(g.cs>straff)g.cs=straff;// zurück: die Deichsel schiebt den Karren
 g.cv=(g.cs-vor)/dt;g.ruck=Math.max(0,g.ruck-dt*3);
 g.rot+=(g.cs-vor)/CART.wheelR;g.km+=Math.max(0,g.cs-vor)*CM/1e5;
 if(g.fahren&&g.zust==='steht')Z.setz(g,'anziehen');
 if(g.zust!=='zuSchwer'&&g.zust!=='anziehen')g.msg='';};

// ---------------------------------------------------------------- Zeichnen: Gespann mit Karren in der Seitenansicht des Zeichners (v = Z.view mit Ort des ersten Tiers)
// Einzeln: Nackenjoch und Gabeldeichsel. Paar: Doppeljoch über beide Nacken, eine Deichsel in der Mitte.
Z.drawYoke2=(c0,g,v,t)=>{const a=g.acts[0],D=a.cat,SH=a.SH,sz=a.sz,R=S.rig(a,t);R.SHneckW=SH.neckW*SH.bulk;const Y=Z.yokePoints(a,R,sz),zp=g.zp,h=zp+Y.nw*1.5,items=[];
 const pts=[];for(let i=0;i<=12;i++){const q=i/12*2-1;pts.push([Y.x,Y.y-u(4)*q*q+u(3)*Math.sin(q*Math.PI*2)*0,q*h]);}
 for(let i=0;i<12;i++){const a0=pts[i],a1=pts[i+1];const zm=(a0[2]+a1[2])/2,tier=Math.abs(Math.abs(zm)-zp)<=Y.nw*1.25||Math.abs(zm)>zp?(zm<0?0:1):-1;items.push({tier,d:depth(v,a0[0],zm)+.2,f:(c=c0)=>{line(c,P(v,...a0),P(v,...a1),C.holzM,Math.max(1,v.s*u(10)));line(c,P(v,a0[0],a0[1]-u(3),a0[2]),P(v,a1[0],a1[1]-u(3),a1[2]),C.holzL);}});}
 for(const zc of [-zp,zp])for(const zs of [-1,1]){const z=zc+zs*Y.nw*1.05,a0=[Y.x,Y.y,z],a1=[Y.x+u(4),Y.neckY+Y.nw*.7,zc+zs*Y.nw*.95];items.push({tier:zc<0?0:1,fern:bogenFern(v,zs),d:depth(v,Y.x,z)+.25,f:(c=c0)=>line(c,P(v,...a0),P(v,...a1),C.holzD)});}
 // Eisenring für die Deichsel in der Mitte
 items.push({tier:-1,d:depth(v,Y.x,0)+.3,f:(c=c0)=>{const m=P(v,Y.x,Y.y+u(4),0);c.fillStyle=C.eisen;c.fillRect(Math.round(m[0])-1,Math.round(m[1]),2,2);}});
 return {items,pole:[Y.x-u(2),Y.y+u(6),0]};};
Z.drawTeam=(c,g,v,t,opt={})=>{const items=[],Y2=g.paar?Z.drawYoke2(c,g,v,t):null;
 g.acts.forEach((a,i)=>{const z=g.paar?(i?g.zp:-g.zp):0,o=P(v,0,0,z),d=depth(v,S.rig(a,t).cx*a.sz,z);
  // ST20c: jedes Tier trägt sein Stück Joch zwischen Hals und Kopf
  let joch=null;if(Z.ST20C){if(Y2){const L=Y2.items.filter(q=>q.tier===i);joch={fern:c=>Z.paint(L.filter(q=>q.fern),c),nah:c=>Z.paint(L.filter(q=>!q.fern),c)};}else joch=Z.jochOpt(a,v,t);}
  items.push({d,f:()=>S.draw(c,a,o[0],o[1],v.s,1,{time:t,dk:v.dk,noShadow:opt.noShadow,back:opt.back,joch})});});
 const x0=g.cs-g.x;// Vorderkante des Karrens relativ zum ersten Tier
 if(g.paar){const mitte=depth(v,S.rig(g.acts[0],t).cx*g.acts[0].sz,0),M=Z.ST20C?Y2.items.filter(q=>q.tier<0).map(q=>({...q,d:mitte+.1+q.d*1e-3})):Y2.items;// Mitte des Doppeljochs: zwischen den beiden Tieren, über der Deichsel
  items.push(...M);items.push(...Z.drawCart(c,v,x0,{pole:Y2.pole,poleD:Z.ST20C?mitte:0,rot:g.rot}));}
 else{const a=g.acts[0],bD=depth(v,S.rig(a,t).cx*a.sz,0);items.push(...Z.drawCart(c,v,x0,{shaftEnd:Z.shaftEnd(a,t),bullD:bD,rot:g.rot}));
  if(!Z.ST20C){const yk=Z.drawYoke(c,a,v,t,{items:true});yk.forEach(it=>{it.d=bD+(Math.sin(v.th)<-.002?-1:1)+it.d*1e-3});items.push(...yk);}}
 Z.paint(items);return items;};

// ---------------------------------------------------------------- Anschluss der Weltbilder (ST6) an die Zugbewegung: welche Kartei-Bilder wo, für Karte und Phase D
// Ochse/Stier und Karren sind zwei Bilder: das Zugbild (-zug, mit Joch) und der Karren mit angehobenen Deichselarmen (einmal je Richtung vorgezeichnet, hier aus dem Zeichner).
// Steht das Gespann: das fertige Bild -gespann. Ausgespannt: der leere Karren (stier-karren, Deichsel abgelegt) und das Tier im Stand.
// Paar: zwei Zugbilder nebeneinander und ein Karren mit Mittendeichsel (das Paar passt als ein Bild nicht in 48 × 40, darum zusammengesetzt).
Z.WELT={pxProCm:21/180,dk:.3,richt:[Math.PI/4,3*Math.PI/4,-Math.PI/4,-3*Math.PI/4]};
const MASSE={};
Z.weltMasse=(breed,form)=>{const key=breed+form;if(MASSE[key])return MASSE[key];const D=S.typical(breed,form),SH=S.shapeOf(D),a=S.actor(D,'stand');a.SH=SH;const sz=S.szOf(D,SH);
 let t=0;S.step(a,0,0);for(let i=0;i<30;i++){t+=1/60;S.step(a,1/60,t);}a.hl=Z.HALTUNG.hl;a.aq=Z.HALTUNG.aq;const R=S.rig(a,t),wf=Math.cbrt(D.weight/650);
 return MASSE[key]={a,t,bx:R.cx*sz,cf:Z.cartFront(a),zp:u(50)*cl(wf,.8,1.35),sz};};
// Karren mit Deichsel (einzeln: Gabel, paar: Mitte) als Bild im AT3-Maßstab, Farben auf die Palette gebracht (pal: AT3_64). Anker = Ort des (ersten) Tiers wie im Zugbild.
Z.weltKarren=(breed,form,r,paar,pal)=>{const M=Z.weltMasse(breed,form),th=Z.WELT.richt[r],k=Z.WELT.pxProCm*CM,Wd=220,Hd=170,ox=Wd/2,oy=120,cv=document.createElement('canvas');cv.width=Wd;cv.height=Hd;
 const c=cv.getContext('2d'),v=Z.view(ox,oy,k,th,Z.WELT.dk);let o;
 if(paar){const Rg=S.rig(M.a,M.t);Rg.SHneckW=M.a.SH.neckW*M.a.SH.bulk;const Y=Z.yokePoints(M.a,Rg,M.sz);o={pole:[Y.x-u(2),Y.y+u(6),0]};}else o={shaftEnd:Z.shaftEnd(M.a,M.t),bullD:depth(v,M.bx,0)};
 Z.paint(Z.drawCart(c,v,M.cf,o));
 if(pal){const id=c.getImageData(0,0,Wd,Hd),d=id.data,P0=pal.PALETTEN[pal.PALETTE],memo={};for(let i=0;i<d.length;i+=4){if(d[i+3]<128){d[i+3]=0;continue;}
  const kk=d[i]<<16|d[i+1]<<8|d[i+2];let f=memo[kk];if(!f)f=memo[kk]=pal.farbe(P0.farben[pal.naechste(d[i],d[i+1],d[i+2],P0)]);d[i]=f[0];d[i+1]=f[1];d[i+2]=f[2];d[i+3]=255;}c.putImageData(id,0,0);}
 const p=P(v,M.bx,0,0);return {cv,ax:Math.round(p[0]),ay:Math.round(p[1])};};
// Versatz eines Punkts (x vorn, z Seite, Welt-Einheiten) gegenüber dem Anker des Tiers in Bildpunkten der Karte
Z.weltVersatz=(breed,form,r,x,z)=>{const M=Z.weltMasse(breed,form),v=Z.view(0,0,Z.WELT.pxProCm*CM,Z.WELT.richt[r],Z.WELT.dk),a=P(v,M.bx,0,0),b=P(v,M.bx+x,0,z);return [b[0]-a[0],b[1]-a[1]];};
// Welche Bilder das Gespann gerade braucht. obj: Kartei-Objekte nach Kennung, A: AT3_64 (richtungsBild), kar: Karrenbilder je [r][paar]. Rückgabe: Liste {b|cv, dx, dy} in Zeichenfolge.
Z.weltBilder=(g,r,obj,A,kar,aus)=>{const D=g.Ds[0],key='stier-'+D.breed+'-'+D.form,zo=obj[key+'-zug'],go=obj[key+'-gespann'],so=obj[key],ko=obj['stier-karren'];if(!zo)return null;
 const M=Z.weltMasse(D.breed,D.form),hinten=Math.sin(Z.WELT.richt[r])<0,L=[];
 if(aus){// ausgespannt: Karren an seinem Ort, die Tiere stehen daneben
  const xc=M.cf-CART.len/2-M.bx,kv=Z.weltVersatz(D.breed,D.form,r,xc,0);if(ko)L.push({b:A.richtungsBild(ko,r),dx:kv[0],dy:kv[1]});
  g.acts.forEach((a,i)=>{const z=g.paar?(i?M.zp:-M.zp):0,w=Z.weltVersatz(D.breed,D.form,r,u(60),z+u(280));L.push({b:A.richtungsBild(obj['stier-'+a.cat.breed+'-'+a.cat.form]||so,r),dx:w[0],dy:w[1],d:z});});
  return L.sort((p,q)=>(p.d??-9)-(q.d??-9));}
 const geht=Math.abs(g.v)>.5||g.zust==='anziehen';
 if(!g.paar&&!geht&&go){const w=Z.weltVersatz(D.breed,D.form,r,(M.cf-CART.len/2-M.bx)/2,0);return [{b:A.richtungsBild(go,r),dx:w[0],dy:w[1],gespann:true}];}
 // Zugbild: Schrittbild nach dem Gang des Tiers (Posen der Kartei gibt es für Richtung 1 und 3), sonst das Richtungsbild
 const zugBild=(a)=>{const ps=zo.fp&&zo.fp.posen;if(geht&&ps&&ps.length&&(r===0||r===2)){const cy=((a.cyc%1)+1)%1,p=ps[cy<.5?0:1];return r===0?p.vorn:p.hinten;}
  const oo=obj['stier-'+a.cat.breed+'-'+a.cat.form+'-zug']||zo;return A.richtungsBild(oo,r);};
 const K=kar[r][g.paar?1:0],ks={cv:K.cv,dx:-K.ax,dy:-K.ay,cvAnker:true};const tiere=[];
 g.acts.forEach((a,i)=>{const z=g.paar?(i?M.zp:-M.zp):0,w=Z.weltVersatz(D.breed,D.form,r,0,z);tiere.push({b:zugBild(a),dx:w[0],dy:w[1],d:depth(Z.view(0,0,1,Z.WELT.richt[r],1),0,z)});});
 tiere.sort((p,q)=>p.d-q.d);return hinten?[...tiere,ks]:[ks,...tiere];};
})();
