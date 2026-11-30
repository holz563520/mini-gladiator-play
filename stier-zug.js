'use strict';
// WAS DIE DATEI TUT: Stiere und Ochsen, Zug (Anfang aus ST6, 30.11.2026): Joch in Zughaltung, Gabeldeichsel und zweirädriger Karren als Zeichner im Pixelraster,
// räumlich wie der Stier gezeichnet (x nach vorn, y Höhe mit −y oben, z zur Seite, Drehung th, Tiefe dk wie STIER.draw mit opt.dk).
// Gebraucht für die Weltbilder (tools/at3-stier.cjs, Editor-Reiter Weltgrafik). Die Zugbewegung (Anziehen, Zug, Bocken, Zugrechnung) kommt mit ST5 in diese Datei.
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
  for(const k of [-.35,.35]){const a=P(v,xa+k*R,-R-R*.75*Math.sqrt(1-k*k),z+zs*.6),b=P(v,xa+k*R,-R+R*.75*Math.sqrt(1-k*k),z+zs*.6);line(c,a,b,C.holzD);}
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
 return items;};
// Alle Teile nach Tiefe zeichnen (fern zuerst)
Z.paint=(items)=>{items.sort((a,b)=>a.d-b.d);for(const it of items)it.f();};

// ---------------------------------------------------------------- Joch: Nackenjoch (Balken quer über dem Nacken vor dem Widerrist), Jochbögen um den Hals, Zughaltung
// Lage aus dem Skelett (STIER.rig), Bildpunkte wie STIER.draw(c,a,px,py,k,1,{dk}): Punkte des Rinds werden mit der Größe sz multipliziert.
Z.yokePoints=(a,R,sz)=>{const t=.3,x=lerp(R.nbx,R.hcx,t),y=lerp(R.nby,R.hcy,t),nw=21*R.SHneckW*.5;
 return {x:x*sz,y:(y-nw*.62)*sz,half:u(46),neckY:y*sz,nw:nw*sz};};
Z.drawYoke=(c,a,v,t=0,o={})=>{const D=a.cat,SH=a.SH||S.shapeOf(D),sz=S.szOf(D,SH),R=S.rig(a,t);R.SHneckW=SH.neckW*SH.bulk;
 const Y=Z.yokePoints(a,R,sz),h=Y.half,items=[];
 // Balken: leicht gebogen, an den Enden höher, mit Eisenband in der Mitte
 const pts=[];for(let i=0;i<=8;i++){const q=i/8*2-1;pts.push([Y.x,Y.y-u(5)*q*q,q*h]);}
 const seg=(i)=>{const a0=pts[i],a1=pts[i+1],d=depth(v,a0[0],(a0[2]+a1[2])/2);items.push({d:d+.2,f:()=>{line(c,P(v,...a0),P(v,...a1),C.holzM,Math.max(1,v.s*u(9)));line(c,P(v,a0[0],a0[1]-u(3),a0[2]),P(v,a1[0],a1[1]-u(3),a1[2]),C.holzL);}});};
 for(let i=0;i<8;i++)seg(i);
 items.push({d:depth(v,Y.x,0)+.3,f:()=>{const m=P(v,Y.x,Y.y,0);c.fillStyle=C.eisen;c.fillRect(Math.round(m[0]),Math.round(m[1]-1),1,2);}});
 // Jochbögen: links und rechts am Hals hinunter
 for(const zs of [-1,1]){const z=zs*Y.nw*1.05,a0=[Y.x,Y.y,z],a1=[Y.x+u(4),Y.neckY+Y.nw*.7,z*.9];items.push({d:depth(v,Y.x,z)+.25,f:()=>line(c,P(v,...a0),P(v,...a1),C.holzD)});}
 if(o.items)return items;Z.paint(items);return items;};
// Ende eines Deichselarms am Joch (für drawCart)
Z.shaftEnd=(a,t=0)=>{const D=a.cat,SH=a.SH||S.shapeOf(D),sz=S.szOf(D,SH),R=S.rig(a,t);R.SHneckW=SH.neckW*SH.bulk;const Y=Z.yokePoints(a,R,sz);
 return zs=>[Y.x-u(4),Y.y+u(6),zs*(Y.half-u(6))];};
// Zughaltung: Schritt mit tief gelegtem Hals, die Hinterhand schiebt (Werte für den Zeichner, vom Werkzeug bzw. ab ST5 vom Zug gesetzt)
Z.HALTUNG={hl:.38,aq:.3};
// Vorderkante des Karrens hinter dem Rind (Einheiten, ohne Größe): hinter der Kruppe plus Abstand
Z.cartFront=(a)=>{const D=a.cat,SH=a.SH||S.shapeOf(D),sz=S.szOf(D,SH),R=S.rig(a,0);return (R.hx-12*SH.rump)*sz-CART.gap;};
})();
