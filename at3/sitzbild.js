// WAS DIE DATEI TUT: N12i1c1 Sitzbilder der 60 Besuchertypen (Thomas 01.12.2026): ganze Sitzpose aus derselben Figur wie beim Gehen und Stehen (figurbild.js, 1.0 unverändert),
// in denselben Ansichten wie die normalen Figuren: Karte Seite rechts/links in 1× (einfache Figur), 2× und 4× (volle Figur), First Person vorn/hinten (Zuschauerbild AR2c1).
// Beine: die Figur wird ganz, ohne Oberschenkel und ohne Oberarme gezeichnet; die Unterschiede sind die echten Beine und Arme. Die Figur schaut schräg zum Betrachter, darum zeigen
// die Oberschenkel beim Sitzen auf ihn zu (verkürzt, Knie knapp unter der Hüfte), die Unterschenkel hängen herab, die Hände liegen auf den Knien. Anker = Sitzpunkt (Gesäß auf der
// Bankkante); fuss = Fußpunkt relativ zum Anker. Übergang (halb): Füße bleiben stehen, Hüfte hebt sich (kein Sprung zwischen Sitzen, Aufstehen, Stehen). Kern: Kampfkern (1.0 geladen); der Hauptkern bekommt nur fertige Bildpunkte.
'use strict';
(function(G){
var POSEN=['sitzen','halb'],QUETSCH={sitzen:.3,halb:.65};
// Die Kartenfigur von 1.0 schaut schräg zum Betrachter: Sitzen heißt von vorn gesehen Oberschenkel zum Betrachter (verkürzt), Knie knapp unter der Hüfte,
// Unterschenkel hängen senkrecht, Füße bleiben auf der Stufe davor. Hüfte und Knie aus dem Skelett von 1.0 (Hüfte 26, Knie 13 Einheiten über dem Fuß).
function maske(F,U,n){var L=new Uint8Array(n);for(var i=0;i<n;i++)L[i]=F[i*4+3]>96&&U[i*4+3]<=96?1:0;return L}
function beine(F,UL,UA,W,H,fuss,e){var L=maske(F,UL,W*H),A=maske(F,UA,W*H),top=H,bot=-1;
 for(var i=0;i<W*H;i++)if(L[i]&&!A[i]){var y=(i/W)|0;if(y<top)top=y;if(y>bot)bot=y}
 if(bot<0)return null;var hy=Math.min(top,Math.round(fuss-26*e)),ky=Math.max(hy+2,Math.round(fuss-13*e));
 return {L:L,A:A,hy:hy,ky:ky,fy:bot}}
// Sitzpose: Körper (ohne Arme) zeilenweise abgebildet: über der Hüfte verschoben, Oberschenkel gestaucht (q), Unterschenkel verschoben; Arme starr mit dem Oberkörper (Hände auf den Knien).
function pose(F,B,W,H,p,ay){var O=new Uint8ClampedArray(W*H*4),q=QUETSCH[p],T=B.ky-B.hy,kyN=ay+Math.round(T*QUETSCH.sitzen),hyN=kyN-Math.round(T*q),dU=hyN-B.hy,      // Knie und Füße bleiben, die Hüfte hebt sich
 
  zeile=function(y){return y<hyN?y-dU:y<kyN?B.hy+Math.min(T-1,Math.floor((y-hyN)/q)):y-kyN+B.ky},
  setze=function(arm){for(var y=0;y<H;y++){var sy=arm?y-dU:zeile(y);if(sy<0||sy>=H)continue;for(var x=0;x<W;x++){var i=sy*W+x;if(F[i*4+3]<=96||(B.A[i]?!arm:arm))continue;
   var o=(y*W+x)*4;O[o]=F[i*4];O[o+1]=F[i*4+1];O[o+2]=F[i*4+2];O[o+3]=255}}};
 setze(false);setze(true);
 return {O:O,fuss:[0,B.fy-B.ky+kyN-ay]}}
function ohne(g,teile){var b=Object.assign({},g.body||{});teile.forEach(function(k){b[k]=Object.assign({},b[k]||{},{missing:true})});return Object.assign({},g,{body:b})}
// Eine Stufe: zeichne(c, g, dir) malt die stehende Figur (Fuß auf Zeile fuss, Maß e je 1.0-Einheit); Ergebnis {w,h,p64, fuss:[[dx,dy] je Pose]}
function stufe(c,k,W,H,zeichne,klein,g,pal,nah,cw,ch,ax,ay,fuss,e){var p64=new Uint8Array(cw*POSEN.length*ch*2).fill(255),fu=[],B0=null,bild=function(gg,dir){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);zeichne(c,gg,dir);return c.getImageData(0,0,W,H).data};
 for(var dir=0;dir<2;dir++){var F=bild(g,dir),UL=bild(ohne(g,['lt','rt']),dir),UA=bild(ohne(g,['lua','rua']),dir),B=beine(F,UL,UA,W,H,fuss,e);
  if(!B)continue;if(!B0)B0=B;
  POSEN.forEach(function(p,pi){var r=pose(F,B,W,H,p,ay);if(!dir)fu[pi]=r.fuss;
   c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W,H);c.putImageData(new ImageData(r.O,W,H),0,0);klein(p64,cw*POSEN.length,pi*cw,dir*ch)})}
 return {w:cw*POSEN.length,h:ch*2,p64:p64,fuss:fu,beine:B0?B0.fy-B0.hy:0}}
// First Person vorn/hinten (Zuschauerbild AR2c1, figurbild.js vhBild): Bild 0 vorn sitzen, 1 vorn halb, 2 hinten sitzen, 3 hinten halb. Anker = Sitzpunkt (ay VAY), Füße darunter.
var VAY=21,VH_H=27,VOBEN=1;      // Feld 14 × 27: Hut beim Aufstehen und Sandalen haben Luft zum Rand
function vhSitz(I,c,T,hinten,halb){var PW=14,PH=24,PH2=VH_H,Q=function(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)},hoch=halb?2:0,dark='#2b2119';
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,PW,PH2);
 // Oberkörper und Kopf aus dem normalen Zuschauerbild (sitzend), um VOBEN (+ hoch beim Aufstehen) nach oben gerückt
 var t=new G.OffscreenCanvas(PW,PH).getContext('2d');I.vhBild(t,T,hinten,'sitz',0);c.drawImage(t.canvas,0,0,PW,PH-4,0,-VOBEN-hoch,PW,PH-4);      // ohne die Oberschenkelzeilen des alten Bilds
 c.translate(7,VAY);
 if(!hinten){Q(-3,-2-hoch,7,2,T.cloth2);Q(-3,-hoch,7,1,'rgba(0,0,0,.25)');      // Oberschenkel zum Betrachter, Knie
  Q(-3,-hoch,2,3+hoch,T.cloth2);Q(1,-hoch,2,3+hoch,T.cloth2);Q(-1,1-hoch,2,1,'rgba(0,0,0,.25)');      // Unterschenkel hängen herab
  Q(-3,2,1,1,T.skin);Q(2,2,1,1,T.skin);Q(-4,3,3,1,dark);Q(1,3,3,1,dark)}      // Knöchel, Sandalen auf der Stufe davor
 else{Q(-3,-2-hoch,7,1,T.cloth2);Q(-2,-1-hoch,5,1,T.cloth2);Q(-1,-1-hoch,1,1,'rgba(0,0,0,.25)');Q(2,-hoch,1,1,T.cloth2);      // Gesäß rund auf der Bankkante, Saum ungleich
  if(halb){Q(-3,-1,2,3,T.cloth2);Q(1,-1,2,3,T.cloth2);Q(-3,2,2,1,dark);Q(1,2,2,1,dark)}}      // beim Aufstehen kommen Fersen hinter der Bank hervor
 c.setTransform(1,0,0,1,0,0)}
function vh(I,g,i,c,pal,nah){var a=g.appearance||{},T={skin:a.skin||'#d9ac82',hair:a.hair||'#443025',cloth:a.cloth||'#8a6f4a',cloth2:I.VH_DUNKEL[i%4],style:I.vhStil(g,i)},
  PW=14,PH=VH_H,W=PW*4,p64=new Uint8Array(W*PH).fill(255);c=new G.OffscreenCanvas(PW,PH).getContext('2d',{willReadFrequently:true});
 [[0,0],[0,1],[1,0],[1,1]].forEach(function(A,b){vhSitz(I,c,T,!!A[0],!!A[1]);var d=c.getImageData(0,0,PW,PH).data;
  for(var y=0;y<PH;y++)for(var x=0;x<PW;x++){var q=(y*PW+x)*4;if(d[q+3]<=96)continue;var key=(d[q]<<16)|(d[q+1]<<8)|d[q+2],n=nah[key];if(n===undefined)n=nah[key]=pal(d[q],d[q+1],d[q+2]);p64[y*W+b*PW+x]=n}});
 return {w:W,h:PH,p64:p64}}
// Auftrag {btypen:[0–59], bseed, stufen:[1,2,4], vh:true, palette} → {posen, stufen:{1:{fw,fh,ax,ay}, 2:…, 4:…}, vhMass:{fw,fh,ax,ay}, blaetter:[{pid, s1, s2, s4, vh, ms}], ms}
function karte(M,S64,FB,w){if(typeof G.OffscreenCanvas!=='function')throw new Error('OffscreenCanvas fehlt');var I=FB.intern;if(!I)throw new Error('figurbild.js ohne N12i1c1');
 var t0=G.performance.now(),rng=M.s.rng,nah={},palName=w.palette||S64.PALETTE,pal=function(r,g,b){return S64.naechste(r,g,b,palName)},aus=[],mass={},st=w.stufen||[1,2,4];
 // Stufe 1: einfache Figur 48 × 84 → 14 × 24 (wie die Gehbilder), Sitzpunkt 20 große Punkte über dem Fuß des Stehbilds (Kopf und Füße passen ins Feld)
 var c1=new G.OffscreenCanvas(FB.NW,FB.NH).getContext('2d',{willReadFrequently:true}),k1=new G.OffscreenCanvas(FB.PW,FB.PH).getContext('2d',{willReadFrequently:true}),AY1=I.NAY-20;
 if(st.indexOf(1)>=0)mass[1]={fw:FB.PW,fh:FB.PH,ax:FB.PAX,ay:Math.round(AY1*FB.PH/FB.NH)};
 var nahC={};st.filter(function(s){return s!==1}).forEach(function(s){var m=I.nahMass(s);nahC[s]={m:m,c:new G.OffscreenCanvas(m.rw,m.rh).getContext('2d',{willReadFrequently:true}),k:new G.OffscreenCanvas(m.qw,m.qh).getContext('2d',{willReadFrequently:true}),ay:(I.FY-16)*m.sc};
  mass[s]={fw:m.qw,fh:m.qh,ax:m.ax,ay:Math.round(nahC[s].ay*m.k/m.sc)}});
 try{var gs=I.btypenGs(M,{btypen:w.btypen||[],bseed:w.bseed>>>0});
  gs.forEach(function(e){var t=G.performance.now(),g=e.g,b={pid:e.pid};if(!g.appearance)try{M.ensureIdentity&&M.ensureIdentity(g)}catch(x){}
   if(mass[1])b.s1=stufe(c1,k1,FB.NW,FB.NH,function(c,gg,dir){M.renderSimpleFigure(c,I.akteur(gg,dir,'stehen',0))},function(z,W,ox,oy){I.kleinP64(k1,c1,pal,nah,W,ox,oy,z)},
    g,pal,nah,FB.PW,FB.PH,I.NAX,AY1,I.NAY,(g.height||180)/180);
   Object.keys(nahC).forEach(function(s){var N=nahC[s],m=N.m,gn=Object.assign({},g,{enemyGear:{},nahG:null});
    b['s'+s]=stufe(N.c,N.k,m.rw,m.rh,function(c,gg,dir){c.setTransform(m.sc,0,0,m.sc,0,0);M.renderLudusActors(c,[I.nahAkteur(gg,dir,'stehen',0)]);c.setTransform(1,0,0,1,0,0)},
     function(z,W,ox,oy){I.kleinQ(N.k,N.c,pal,nah,W,ox,oy,z,m)},gn,pal,nah,m.qw,m.qh,I.FX*m.sc,N.ay,I.FY*m.sc,m.sc*(g.height||180)/180)});
   if(w.vh!==false)b.vh=vh(I,g,e.pid|0,k1,pal,nah);
   b.ms=G.performance.now()-t;aus.push(b)})}finally{M.s.rng=rng}
 // Fußpunkte auf die Blattgröße umrechnen (große Zeichnung → Blatt)
 aus.forEach(function(b){if(b.s1)b.s1.fuss=b.s1.fuss.map(function(q){return[q[0]*FB.PW/FB.NW,q[1]*FB.PH/FB.NH]});
  Object.keys(nahC).forEach(function(s){var m=nahC[s].m,B=b['s'+s];if(B)B.fuss=B.fuss.map(function(q){return[q[0]*m.k/m.sc,q[1]*m.k/m.sc]})})});
 return {posen:POSEN,stufen:mass,vhMass:{fw:14,fh:VH_H,ax:7,ay:VAY,bilder:['vorn sitzen','vorn halb','hinten sitzen','hinten halb']},blaetter:aus,palette:palName,ms:G.performance.now()-t0}}
var SB={POSEN:POSEN,QUETSCH:QUETSCH,karte:karte,beine:beine,pose:pose,VAY:VAY};
if(typeof module!=='undefined'&&module.exports)module.exports=SB;else G.AT3Sitzbild=SB;
})(typeof self!=='undefined'?self:globalThis);
