// WAS DIE DATEI TUT: Spielfeld 4.0, Karten unter Tage (SPIELFELD2_FAHRPLAN.md, Schritt SL0): gemeinsame Bausteine self.L4UBAU für alle Karten unten und die Probekarte
// unter der Kaserne (SL4 ersetzt sie). Volle Farben und Pixelstil wie das Spielfeld oben, keine gemalten Menschen oder Tiere (Regel 22: die Ratte ist ein echtes kleines Leben).
// · grundriss({w, h, hallen:[{x,y,w,h,wand}], gaenge:[{p:[[x,y],…], b}]}): Boden als Maske in 4er-Zellen (Hallen mit ausgefransten Rändern, krumme Gänge mit Breite b und
//   rauen Kanten, Abnutzung zur Gangmitte hin), daraus gehkarte(K, G) (Fels 2, Gang 1, Boden 0, Rand am Fels gesperrt) und bodenMaler(G, opt) für K.bodenMaler:
//   unregelmäßige Steinplatten mit Fugen, ausgetretene Mitte (hellere, glatte Platten, Strohreste), fehlende Platten, Risse, Pfützen, Fackellicht, Rattenkot,
//   Felswände mit sichtbarer Stirnseite über dem Boden und Dunkel zum Fels hin (der Schattenbogen ist ins Bild gebacken). Je Streifen nur, was ihn schneidet.
// · gewoelbe(K, {id, x, w, fy, hoch, boegen, treppe:{x,w}, fackeln:[x], schild:{x,text}, kreide:[x], loecher:[x]}): Rückwand eines Gewölbes ('hinten'): Steinlagen mit
//   ungleichen Steinen und ausgefranster Oberkante, Bögen mit Bogensteinen, darüber Schattenbogen ins Dunkel, Nässe, Moos, Wurzeln aus der Decke, Rattenlöcher, Kreide,
//   Schild an der Treppe, Fackelhalter mit Ruß und Schein. Treppennische mit Stufen hinauf und Tageslicht oben; Rahmen und Wand über der Nische als eigenes Bild
//   ('sortiert', Fußlinie = Wandfuß), damit wer hinaufsteigt, im Gewölbe verschwindet.
// · saeule(K, {id, x, fy}), fackel(K, {id, x, y, fy}) (4 vorgezeichnete Bilder, 8 je Sekunde), ratte(K, {id, x0, x1, fy}) (huscht ab und zu an der Wand entlang).
// · Maße (Regel 9, L4.MASS = 52): Gewölbescheitel 2,1 Figurenhöhen, Gang 1,7 breit, Treppe 1,23 breit mit Stufen 0,12 hoch, Fackelflamme auf 1,3, Säule 2,1.
// Notausschalter ?sl0=0 (über unten/kern.js). Probekarte: L4U-Karte 'probe-barracks' (Ort barracks), Raumtyp 'junk' zum Verschieben.
(function(root){
'use strict';
var L4=root.L4,L4U=root.L4U;if(!L4||!L4U)return;
var MASS=L4.MASS,Q=4;
function hs(a,b,c){var x=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,1274126177)|0;x=Math.imul(x^(x>>>13),1274126177);x^=x>>>16;return (x>>>0)/4294967296}
var P={fels:'#17120f',fels2:'#221b17',fels3:'#0f0c0a',fuge:'#241d18',
 platte:['#4d443b','#463d35','#544a40','#3f372f','#5a4f44'],mitte:['#5c5145','#564b40','#62574a'],glatt:['#6c6052','#665a4c','#736655'],
 wand:['#5e5247','#675a4d','#54493f','#716253','#4c4239'],wfuge:'#2c2520',dunkel:'#100d0b',stirn:['#3b322b','#4a3f36','#2e2620'],
 pfuetze:'#26303a',pfuetze2:'#4f5c69',moos:'#3d4a33',wurzel:'#4a3423',kreide:'#d8d2c4',holz:['#7a5a34','#5e4426','#3a2616'],eisen:['#3a3a3e','#55565c'],stroh:'#8a7a4a'};
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}

// ══════ Grundriss ══════
function abstand(x,y,p,grenze){var best=grenze!=null?grenze*grenze:1e9;for(var i=0;i+1<p.length;i++){var ax=p[i][0],ay=p[i][1],bx=p[i+1][0],by=p[i+1][1],dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?((x-ax)*dx+(y-ay)*dy)/l:0;
 t=t<0?0:t>1?1:t;var ex=ax+t*dx-x,ey=ay+t*dy-y,d=ex*ex+ey*ey;if(d<best)best=d}return Math.sqrt(best)}
function grundriss(o){var G={w:o.w,h:o.h,hallen:o.hallen||[],gaenge:o.gaenge||[],seed:o.seed|0,mw:Math.ceil(o.w/Q),mh:Math.ceil(o.h/Q)};
 G.gaenge.forEach(function(ga){var r=ga.b/2+6,b=[1e9,1e9,-1e9,-1e9];ga.p.forEach(function(q){b[0]=Math.min(b[0],q[0]-r);b[1]=Math.min(b[1],q[1]-r);b[2]=Math.max(b[2],q[0]+r);b[3]=Math.max(b[3],q[1]+r)});ga.bb=b});
 G.m=new Uint8Array(G.mw*G.mh);G.a=new Uint8Array(G.mw*G.mh);G.fertig=new Uint8Array(G.mh);
 G.roh=function(x,y){var cx=Math.floor(x/Q),cy=Math.floor(y/Q),s=G.seed,wear=0,boden=0,i;
  for(i=0;i<G.hallen.length;i++){var W0=G.hallen[i];if(W0.wand&&y<W0.y&&x>=W0.x-8&&x<W0.x+W0.w+8)return 0}   // über einer Rückwand ist Fels
  for(i=0;i<G.gaenge.length;i++){var ga=G.gaenge[i],bb=ga.bb,hb=ga.b/2;if(x<bb[0]||x>bb[2]||y<bb[1]||y>bb[3])continue;var d=abstand(x,y,ga.p,hb+4);if(d<hb+(hs(cx,cy,s+7)-.5)*8){boden=1;wear=Math.max(wear,1-d/hb)}}
  for(i=0;i<G.hallen.length;i++){var H=G.hallen[i],j=hs(Math.floor(x/8),Math.floor(y/8),s+3)*7;if(x>=H.x+j&&x<H.x+H.w-j&&y>=H.y&&y<H.y+H.h-j)boden=1}
  return boden?1+Math.round(Math.max(0,wear)*254):0};
 G.zeile=function(cy){if(cy<0||cy>=G.mh||G.fertig[cy])return;for(var cx=0;cx<G.mw;cx++){var v=G.roh(cx*Q+2,cy*Q+2),k=cy*G.mw+cx;G.m[k]=v?1:0;G.a[k]=v?v-1:0}G.fertig[cy]=1};
 G.maske=function(cx,cy){if(cx<0||cy<0||cx>=G.mw||cy>=G.mh)return 0;if(!G.fertig[cy])G.zeile(cy);return G.m[cy*G.mw+cx]};
 G.abn=function(cx,cy){if(!G.maske(cx,cy))return 0;return G.a[cy*G.mw+cx]/255};
 G.boden=function(x,y){return G.maske(Math.floor(x/Q),Math.floor(y/Q))};
 G.r=new Int8Array(G.mw*G.mh).fill(-1);
 G.rand=function(cx,cy){var k=cy*G.mw+cx,v=G.r[k];if(v>=0)return v;v=0;if(G.maske(cx,cy))for(var dd=1;dd<=3&&!v;dd++)if(!G.maske(cx-dd,cy)||!G.maske(cx+dd,cy)||!G.maske(cx,cy-dd)||!G.maske(cx,cy+dd))v=4-dd;G.r[k]=v;return v};
 // nach dem Laden in Leerlauf-Häppchen vorrechnen (je höchstens 3 ms), damit das Öffnen der Karte die Maske fertig vorfindet
 var vz=0,vr=0;G.vorrechnen=function(ms){var t0=Date.now();while(vz<G.mh&&Date.now()-t0<(ms||3))G.zeile(vz++);
  while(vz>=G.mh&&vr<G.mh&&Date.now()-t0<(ms||3)){for(var cx=0;cx<G.mw;cx++)G.rand(cx,vr);vr++}
  if(vr>=G.mh&&!G.gk&&Date.now()-t0<(ms||3))gkRoh(G,8);return !!G.gk};
 (function weiter(){if(G.vorrechnen(3))return;if(root.requestIdleCallback)root.requestIdleCallback(weiter,{timeout:1000});else if(root.setTimeout)root.setTimeout(weiter,50)})();
 return G}
function gkRoh(G,Z){var r=Z/Q,gb=Math.ceil(G.w/Z),gh=Math.ceil(G.h/Z),d=new Uint8Array(gb*gh);
 for(var cy=0;cy<gh;cy++)for(var cx=0;cx<gb;cx++){var mx=cx*r,my=cy*r,alle=1,weg=0,xx,yy;
  for(yy=-1;yy<=r&&alle;yy++)for(xx=-1;xx<=r;xx++)if(!G.maske(mx+xx,my+yy)){alle=0;break}   // ganze Zelle samt Rand muss Boden sein
  if(alle)for(yy=0;yy<r;yy++)for(xx=0;xx<r;xx++)if(G.abn(mx+xx,my+yy)>0)weg=1;
  d[cy*gb+cx]=alle?(weg?1:0):2}
 G.gk=d;G.gkZ=Z;return d}
function gehkarte(K,G,frei){var Z=K.ZELLE,d=(G.gk&&G.gkZ===Z)?G.gk:gkRoh(G,Z);if(d.length===K.gehkarte.d.length)K.gehkarte.d.set(d);
 (frei||[]).forEach(function(f){K.gehkarte.setze(f,1)})}

// ══════ Boden ══════
function reihen(G){if(G.reihen)return G.reihen;var a=[],y=0,i=0;while(y<G.h){var h=13+Math.floor(hs(i,1,G.seed+11)*9);a.push([y,h,i]);y+=h;i++}G.reihen=a;return a}
function bodenMaler(G,o){o=o||{};var pf=o.pfuetzen||[],li=o.licht||[],st=o.stufen,kn=o.knochen||[];
 return function(g,x0,y0,w,h){var x1=x0+w,y1=y0+h,cx0=Math.max(0,Math.floor(x0/Q)),cx1=Math.min(G.mw,Math.ceil(x1/Q)),cy0=Math.max(0,Math.floor(y0/Q)),cy1=Math.min(G.mh,Math.ceil(y1/Q)),cx,cy,i;
  R(g,x0,y0,w,h,P.fels);
  // Steinplatten: Reihen über die ganze Karte, Platten mit Fugen; nur wo die Mitte Boden ist
  var RR=reihen(G);for(i=0;i<RR.length;i++){var ry=RR[i][0],rh=RR[i][1],ri=RR[i][2];if(ry>=y1||ry+rh<=y0)continue;
   var sx=-Math.floor(hs(ri,2,G.seed)*24),k=0;
   while(sx<x1){var sw=18+Math.floor(hs(ri,k,G.seed+5)*20);if(sx+sw>x0-2){var mx=sx+sw/2,my=ry+rh/2,mcx=Math.floor(mx/Q),mcy=Math.floor(my/Q);
     if(G.maske(mcx,mcy)){var a=G.abn(mcx,mcy),z=hs(ri,k,G.seed+9),q=Math.floor(z*5);
      if(z<.035&&a<.3){R(g,sx,ry,sw,rh,'#33291f');R(g,sx+3+Math.floor(z*90)%(sw-6||1),ry+4,2,2,'#5a4e42');R(g,sx+sw-6,ry+rh-5,3,2,'#4a3e33')}   // fehlende Platte: Dreck
      else{var c=a>.62?P.glatt[q%3]:a>.3?P.mitte[q%3]:P.platte[q];R(g,sx,ry,sw,rh,a>.62?'#3a3129':P.fuge);R(g,sx+1,ry+1,sw-2,rh-2,c);
       R(g,sx+1,ry+1,sw-2,1,'rgba(255,240,210,.07)');R(g,sx+1,ry+rh-2,sw-2,1,'rgba(0,0,0,.16)');
       if(z>.86){var cxk=sx+4+Math.floor(hs(ri,k,7)*(sw-10));for(var t=0;t<rh-4;t+=2)R(g,cxk+(t>>1)%3-1,ry+2+t,1,2,'rgba(20,14,10,.55)')}   // Riss
       if(z>.5&&z<.6)R(g,sx+1,ry+1,2,2,P.fuge);if(z>.2&&z<.27)R(g,sx+sw-3,ry+rh-3,2,2,P.fuge)}}}   // abgeplatzte Ecken
    sx+=sw;k++}}
  // Fels (über die Plattenreste am Rand), Stirnseite der Felswand über dem Boden, Dunkel zum Fels hin; gleiche Zellen in einem Zug
  for(cy=cy0;cy<cy1;cy++){var y=cy*Q,run=-1,runC=null;
   for(cx=cx0;cx<=cx1;cx++){var c2=null;
    if(cx<cx1){var m=G.maske(cx,cy);
     if(!m){var unten=G.maske(cx,cy+1)?1:G.maske(cx,cy+2)?2:G.maske(cx,cy+3)?3:0;c2=unten?P.stirn[(unten+(hs(cx>>1,cy,G.seed+13)<.3?1:0))%3]:P.fels}
     else{var n=G.rand(cx,cy);
      c2=n===3?'rgba(0,0,0,.42)':n===2?'rgba(0,0,0,.26)':n===1?'rgba(0,0,0,.13)':null}}
    if(c2!==runC){if(runC)R(g,run*Q,y,(cx-run)*Q,Q,runC);run=cx;runC=c2}}}
  for(cy=cy0;cy<cy1;cy++)for(cx=cx0;cx<cx1;cx++){var z2=hs(cx,cy,G.seed+17),mm=G.maske(cx,cy);
   if(!mm){if(z2<.05)R(g,cx*Q+(z2*80|0)%3,cy*Q+1,2,1,P.fels2);else if(z2>.97)R(g,cx*Q+1,cy*Q+(z2*99|0)%3,1,1,P.fels3);
    else if(z2>.9&&G.maske(cx,cy+1))R(g,cx*Q,cy*Q+3,Q,1,'rgba(0,0,0,.35)')}   // Fugen in der Stirnseite
   else{var ab=G.abn(cx,cy);if(ab>.25&&z2<.05)R(g,cx*Q,cy*Q+1,3,1,P.stroh);                                      // Strohreste auf dem Gang
    if(!G.maske(cx,cy-1)&&!G.maske(cx,cy-2)&&z2<.12)R(g,cx*Q+(z2*40|0)%3,cy*Q+1+(z2*90|0)%2,1,1,'#120d0a')}}   // Rattenkot am Wandfuß
  // Pfützen (flach gedrückte Flecken aus Zeilen), Knochen, Fackelschein, Stufen
  pf.forEach(function(p,j){var px=p[0],py=p[1],r=p[2];if(py+r<y0||py-r>y1)return;for(var dy=-r;dy<=r;dy+=2){var hw=Math.round(r*1.7*Math.sqrt(Math.max(0,1-(dy/r)*(dy/r)))+(hs(j,dy,3)-.5)*4);
    if(hw>0)R(g,px-hw,py+dy*.55|0,hw*2,2,P.pfuetze)}R(g,px-r+3,py-2,4,1,P.pfuetze2);R(g,px+2,py,2,1,P.pfuetze2);R(g,px-1,py+2,3,1,'rgba(160,180,200,.25)')});
  kn.forEach(function(b){if(b[1]<y0-6||b[1]>y1+6)return;R(g,b[0],b[1],7,2,'#cfc3a8');R(g,b[0]-1,b[1]-1,2,4,'#cfc3a8');R(g,b[0]+6,b[1]-1,2,4,'#b8ab90');R(g,b[0],b[1]+2,7,1,'rgba(0,0,0,.3)')});
  li.forEach(function(l){var lx=l[0],ly=l[1],r=l[2];if(ly+r<y0||ly-r>y1)return;for(var s=4;s>=1;s--){var rr=r*s/4;for(var dy=-rr*.55;dy<=rr*.55;dy+=2){var hw=Math.round(rr*Math.sqrt(Math.max(0,1-(dy/(rr*.55))*(dy/(rr*.55)))));
    if(hw>0)R(g,lx-hw,Math.round(ly+dy),hw*2,2,'rgba(255,170,80,.055)')}}});
  if(st&&st.y<y1&&st.y+st.n*7>y0)for(var k2=0;k2<st.n;k2++){var sy=st.y+k2*7,ex=k2;R(g,st.x-ex,sy,st.w+2*ex,7,'#2c241e');R(g,st.x-ex+1,sy,st.w+2*ex-2,5,k2?'#62574a':'#6d6052');
   R(g,st.x-ex+1+Math.floor(hs(k2,1,5)*6),sy,3,1,'#2c241e');R(g,st.x+st.w+ex-4,sy+1,2,2,'#2c241e')}}}

// ══════ Gewölbe-Rückwand ══════
function wandMalen(g,o,ox,oy,W,Hh){   // Steinlagen in Weltlage (gleiche Steine in Wand und Nischenrahmen); ox, oy = Weltlage der Bildecke
 var fy=o.fy,top=fy-o.hoch,s=o.seed|0,bo=o.boegen,ki;
 function oben(x){for(var i=0;i+1<bo.length;i++)if(x>=bo[i]&&x<=bo[i+1]){var m=(bo[i]+bo[i+1])/2,r=(bo[i+1]-bo[i])/2,u=(x-m)/r;return top+8+o.tiefe*u*u}return top+8+o.tiefe}
 R(g,0,0,W,Hh,P.dunkel);
 var y=fy,ri=0;while(y>top-4){var rh=9+Math.floor(hs(ri,3,s)*5),sx=o.x-12-Math.floor(hs(ri,4,s)*16),k=0;
  while(sx<o.x+o.w+12){var sw=12+Math.floor(hs(ri,k,s+1)*17),mx=sx+sw/2,ok=oben(mx)+(hs(ri,k,s+2)-.5)*8;
   if(y-rh>=ok-6&&sx+sw>ox&&sx<ox+W){var z=hs(ri,k,s+3),c=P.wand[Math.floor(z*5)],tt=Math.max(y-rh,Math.round(ok));if(tt<y-2){
    R(g,sx-ox,tt-oy,sw,y-tt,P.wfuge);R(g,sx-ox+1,tt-oy+1,sw-2,y-tt-2,c);R(g,sx-ox+1,tt-oy+1,sw-2,1,'rgba(255,235,200,.08)');R(g,sx-ox+1,y-oy-2,sw-2,1,'rgba(0,0,0,.18)');
    if(z>.9)R(g,sx-ox+2,tt-oy+2,3,2,P.wfuge);if(z<.06)R(g,sx-ox+sw-4,y-oy-4,3,3,P.wfuge)}}
   sx+=sw;k++}y-=rh;ri++}
 // Bogensteine entlang der Gewölbelinie, darüber Schattenbogen ins Dunkel
 for(var x=o.x-6;x<o.x+o.w+6;x+=7){var yo=Math.round(oben(x+3)),z3=hs(x,5,s);if(x+8<ox||x>ox+W)continue;
  R(g,x-ox,yo-oy-8,7,8,P.wfuge);R(g,x-ox+1,yo-oy-7-(z3>.7?1:0),5+(z3<.2?1:0),6,P.wand[3+(z3>.5?1:0)]);
  for(var sb=1;sb<=3;sb++)R(g,x-ox,yo-oy-8-sb*5,7,5,'rgba(0,0,0,'+(.18*sb)+')')}
 for(ki=0;ki<bo.length;ki++){var bx=bo[ki];if(bx+10<ox||bx-10>ox+W)continue;var py0=Math.round(top+8);   // Wandpfeiler unter den Bogenansätzen
  for(var yy=fy-12;yy>py0;yy-=12){var zz=hs(ki,yy,s+4);R(g,bx-7-ox,yy-oy,14,12,P.wfuge);R(g,bx-6-ox,yy-oy+1,12,10,zz>.5?'#7a6a5a':'#6e604f');R(g,bx+4-ox,yy-oy+1,2,10,'rgba(0,0,0,.2)')}}
}
function gewoelbe(K,o){o.hoch=o.hoch||Math.round(MASS*2.1);o.tiefe=o.tiefe==null?18:o.tiefe;o.seed=o.seed||7;
 if(!o.boegen){o.boegen=[];var n=Math.max(1,Math.round(o.w/120));for(var i=0;i<=n;i++)o.boegen.push(Math.round(o.x+o.w*i/n))}
 var fy=o.fy,bx=o.x-8,by=fy-o.hoch-26,W=o.w+16,Hh=fy-by,tr=o.treppe,fa=o.fackeln||[],FL=Math.round(MASS*1.3),STK=128;
 // in Stücken zu 128 Punkten vorgezeichnet (jedes ein Häppchen), gemalt wird in Weltlage, jedes Stück malt nur seinen Ausschnitt
 for(var sx0=0;sx0<W;sx0+=STK)(function(sx0){var sw0=Math.min(STK,W-sx0);
 K.bild({id:o.id+(sx0?'-'+sx0:''),x:bx+sx0,y:by,w:sw0,h:Hh,ebene:'hinten',male:function(g){wandMalen(g,o,bx+sx0,by,sw0,Hh);g.translate(-sx0,0);var s=o.seed,i;
  // Nässe, Moos, Wurzeln, Rattenlöcher
  for(i=0;i<o.w/36;i++){var dx=o.x+Math.floor(hs(i,1,s+20)*o.w)-bx,dl=20+Math.floor(hs(i,2,s+20)*50),dy=Math.floor(hs(i,3,s+20)*20)+30;R(g,dx,dy,1+(i&1),dl,'rgba(10,12,10,.28)');R(g,dx,dy+dl,2,2,'rgba(10,12,10,.2)')}
  for(i=0;i<o.w/5;i++){var mx=o.x+Math.floor(hs(i,4,s+21)*o.w)-bx,my=Hh-4-Math.floor(hs(i,5,s+21)*16);R(g,mx,my,2,1,hs(i,6,s)<.5?P.moos:'#4b5a3c')}
  for(i=0;i<Math.max(2,o.w/110);i++){var wx=o.x+Math.floor(hs(i,7,s+22)*o.w)-bx,wl=14+Math.floor(hs(i,8,s+22)*30),xx=wx;for(var t=0;t<wl;t+=2){xx+=hs(i,t,s+23)<.3?-1:hs(i,t,s+23)>.7?1:0;R(g,xx,4+t,1,2,P.wurzel);if(hs(i,t,s+24)>.9)R(g,xx+1,5+t,2,1,P.wurzel)}}
  R(g,0,Hh-3,W,3,'rgba(0,0,0,.45)');R(g,0,Hh-6,W,3,'rgba(0,0,0,.18)');
  (o.loecher||[]).forEach(function(lx){lx-=bx;R(g,lx-3,Hh-7,7,5,'#060504');R(g,lx-2,Hh-8,5,1,'#060504');R(g,lx+4,Hh-5,2,1,'#1d1714')});
  // Fackeln: Schein auf der Wand, Ruß darüber, Halter
  fa.forEach(function(fx){fx-=bx;var fyy=Hh-FL;for(var r=4;r>=1;r--){var rr=10*r;for(var dy=-rr;dy<=rr;dy+=2){var hw=Math.round(rr*Math.sqrt(Math.max(0,1-(dy/rr)*(dy/rr))));R(g,fx-hw,fyy+dy,hw*2,2,'rgba(255,175,90,.05)')}}
   for(var sy=0;sy<22;sy+=2)R(g,fx-3-(sy>>3),fyy-8-sy,6+(sy>>2),2,'rgba(0,0,0,.13)');
   R(g,fx-1,fyy,3,12,P.eisen[0]);R(g,fx-4,fyy,9,3,P.eisen[1]);R(g,fx-3,fyy+3,7,1,P.eisen[0]);R(g,fx-2,fyy+11,5,2,P.eisen[1])});
  // Kreidestriche: Zählgruppen, eine durchgestrichen
  (o.kreide||[]).forEach(function(kx,j){kx-=bx;var ky=Hh-Math.round(MASS*1.1);for(var gi=0;gi<4;gi++){for(var l=0;l<4;l++)R(g,kx+gi*9+l*2,ky,1,7,P.kreide);R(g,kx+gi*9-1,ky+3,9,1,P.kreide)}R(g,kx-2,ky+9,36,1,'rgba(216,210,196,.6)')});
  // Schild an der Treppe (Brett, zwei Nägel, ein Ende tiefer)
  if(o.schild){var S=o.schild,f2='9px "AT3 Text",monospace';g.font=f2;var tw=Math.ceil(g.measureText(S.text).width)+12,sx2=S.x-bx,sy2=Hh-Math.round(MASS*1.45);
   for(var q=0;q<tw;q+=6)R(g,sx2+q,sy2+Math.floor(q*3/tw),Math.min(6,tw-q),15,q%12?P.holz[0]:'#83633b');R(g,sx2,sy2+14+Math.floor(3),tw,2,'rgba(0,0,0,.4)');
   R(g,sx2+3,sy2+3,2,2,P.eisen[1]);R(g,sx2+tw-5,sy2+5,2,2,P.eisen[1]);g.fillStyle='#24160c';g.textBaseline='middle';g.textAlign='center';g.fillText(S.text,sx2+tw/2,sy2+8,tw-8)}
  // Treppennische: dunkle Öffnung, Stufen hinauf, oben Tageslicht
  if(tr){var tx=tr.x-bx,tw2=tr.w,ab=Hh-tr.hoehe+tw2/2;R(g,tx,ab,tw2,Hh-ab,'#0a0807');for(var dy2=0;dy2<tw2/2;dy2++){var hw2=Math.round(Math.sqrt(tw2*tw2/4-dy2*dy2));R(g,tx+tw2/2-hw2,ab-dy2,hw2*2,1,'#0a0807')}
   var n=tr.stufen||9;for(var k=0;k<n;k++){var syk=Hh-(k+1)*7,e=Math.floor(k/2),hell=1-k/n;
    R(g,tx+e,syk,tw2-2*e,7,'rgb('+Math.round(30+58*hell)+','+Math.round(25+50*hell)+','+Math.round(21+42*hell)+')');R(g,tx+e,syk+5,tw2-2*e,2,'rgba(0,0,0,.45)');R(g,tx+e+Math.floor(hs(k,9,s)*20),syk,3,1,'rgba(0,0,0,.35)')}
   var lt=Hh-(n+1)*7;for(var lq=0;lq<5;lq++)R(g,tx+6+lq*2,lt-lq*3,tw2-12-lq*4,3,'rgba(225,205,150,'+(.30-lq*.05)+')');
   for(k=n-3;k<n;k++)R(g,tx+4,Hh-(k+1)*7,tw2-8,5,'rgba(225,205,150,.12)')}}})})(sx0);
 // Nischenrahmen mit der Wand darüber: über allen, die in der Nische stehen (Fußlinie = Wandfuß)
 if(tr){var rx=tr.x-12,rw=tr.w+24,ry=by,rh=Hh,ab0=fy-tr.hoehe+tr.w/2;
  K.bild({id:o.id+'-nische',x:rx,y:ry,w:rw,h:rh,fy:fy,ebene:'sortiert',fuss:{x:rx,y:fy-4,w:12,h:4},oeffnung:{x:tr.x,w:tr.w,scheitel:fy-tr.hoehe},male:function(g){wandMalen(g,o,rx,ry,rw,rh);
   g.globalCompositeOperation='destination-out';var cx=12+tr.w/2,ro=tr.w/2;R(g,12,ab0-ry,tr.w,fy-ab0+2,'#000');for(var dy=0;dy<=ro;dy++){var hw=Math.round(Math.sqrt(ro*ro-dy*dy));R(g,cx-hw,ab0-ry-dy,hw*2,1,'#000')}
   g.globalCompositeOperation='source-over';
   for(var a=0;a<=12;a++){var an=Math.PI*a/12,vx=Math.round(cx-Math.cos(an)*(ro+4)),vy=Math.round(ab0-ry-Math.sin(an)*(ro+4)),z=hs(a,1,o.seed+30);R(g,vx-4,vy-4,8,8,P.wfuge);R(g,vx-3,vy-3-(z>.6?1:0),6+(z<.3?1:0),6,P.wand[3])}
   for(var yy=fy-ry-10;yy>ab0-ry;yy-=10){R(g,4,yy,9,10,P.wfuge);R(g,5,yy+1,7,8,'#6e604f');R(g,tr.w+12,yy,9,10,P.wfuge);R(g,tr.w+13,yy+1,7,8,'#6e604f');R(g,tr.w+18,yy+1,2,8,'rgba(0,0,0,.25)')}
   R(g,12,fy-ry-2,2,2,'rgba(0,0,0,.4)')}})}
 fa.forEach(function(fx,i){fackel(K,{id:o.id+'-fackel-'+i,x:fx,y:fy-FL,fy:fy+.5})});
 return{fy:fy,oben:by,flamme:fy-FL}}

// ══════ Säule, Fackel, Ratte ══════
function saeule(K,o){var h=o.hoch||Math.round(MASS*2.1),x=o.x,fy=o.fy,bx=x-22,by=fy-h-8,s=o.seed||x;
 K.gehkarte.setze({x:x-15-L4.RAND,y:fy-14,w:30+2*L4.RAND,h:18},2);
 return K.bild({id:o.id,x:bx,y:by,w:44,h:h+8,fy:fy,ebene:'sortiert',fuss:{x:x-15,y:fy-10,w:30,h:10},male:function(g){var H=h+8;
  R(g,8,H-3,30,3,'rgba(0,0,0,.4)');R(g,7,H-11,30,9,P.wfuge);R(g,8,H-10,28,7,'#6e604f');R(g,8,H-10,28,1,'rgba(255,235,200,.12)');   // Sockel
  for(var y=H-11,k=0;y>18;k++){var rh=10+Math.floor(hs(k,1,s)*4),j=Math.floor(hs(k,2,s)*3)-1;R(g,11+j,y-rh,22,rh,P.wfuge);R(g,12+j,y-rh+1,20,rh-2,P.wand[Math.floor(hs(k,3,s)*4)]);
   R(g,12+j,y-rh+1,2,rh-2,'rgba(255,235,200,.08)');R(g,29+j,y-rh+1,3,rh-2,'rgba(0,0,0,.22)');y-=rh}
  R(g,6,12,32,8,P.wfuge);R(g,7,13,30,6,'#7a6a5a');                                               // Kämpfer
  for(var a=0;a<4;a++){R(g,6-a*2,10-a*3,7,4,'rgba(110,96,79,'+(.9-a*.22)+')');R(g,31+a*2,10-a*3,7,4,'rgba(110,96,79,'+(.9-a*.22)+')')}   // Bogenansätze ins Dunkel
  for(var b2=0;b2<5;b2++)R(g,8+b2*6,9-(b2*7%4),5,3,'rgba(16,13,11,.7)')}})}   // ausgefranster Abbruch nach oben ins Dunkel
function fackel(K,o){var FW=24,FH=30,c=L4U.leinwand(FW*4,FH),g=c.getContext('2d'),s=o.seed||o.x;
 for(var f=0;f<4;f++){var ox=f*FW,cx=ox+12,by=26;
  for(var r=3;r>=1;r--){var rr=4+r*3+(f&1);for(var dy=-rr;dy<=rr;dy++){var hw=Math.round(rr*Math.sqrt(Math.max(0,1-(dy/rr)*(dy/rr))));R(g,cx-hw,by-6+dy,hw*2,1,'rgba(255,170,70,.07)')}}
  var hh=8+(f===1?2:f===3?-1:0),sw=[0,1,-1,0][f];
  R(g,cx-3,by-4,7,4,'#b23c12');R(g,cx-2+sw,by-hh+2,5,hh-4,'#e0661c');R(g,cx-1+sw,by-hh,3,3,'#e0661c');R(g,cx-1,by-5,3,4,'#f6c24a');R(g,cx+sw,by-hh+3,1,3,'#fbe7a0');
  if(f===2)R(g,cx+3,by-hh-3,1,1,'#f6c24a');if(f===0)R(g,cx-3,by-hh-1,1,1,'#e0661c');R(g,cx-3,by,7,2,'#3a2616')}
 var rect={x:o.x-12,y:o.y-26,w:FW,h:FH},fr=[0,1,2,1,3,0,2,3];
 return K.leben({id:o.id,rect:rect,fps:o.fps||8,ebene:'sortiert',fy:o.fy,male:function(g2,t){var q=fr[(Math.floor(t*8)+(s&7))&7];g2.drawImage(c,q*FW,0,FW,FH,rect.x,rect.y,FW,FH)}})}
function ratte(K,o){var c=L4U.leinwand(40,6),g=c.getContext('2d');
 for(var f=0;f<4;f++){var ox=f*10;g.save();if(f>=2){g.translate(ox+10,0);g.scale(-1,1);ox=0}else g.translate(0,0);
  var b=ox,l=f&1;R(g,b+2,1,5,3,'#3b3330');R(g,b+6,1,2,2,'#3b3330');R(g,b+7,2,1,1,'#120e0c');R(g,b+6,0,1,1,'#5a4e4a');R(g,b,3,2,1,'#6e5a52');R(g,b+1,4,1,1,'#6e5a52');
  R(g,b+2+l,4,1,1,'#241e1c');R(g,b+5-l,4,1,1,'#241e1c');g.restore()}
 var x0=o.x0,x1=o.x1,P2=o.periode||13,off=o.seed||5,rect={x:x0-10,y:o.fy-6,w:x1-x0+20,h:7};
 return K.leben({id:o.id,rect:rect,fps:8,ebene:'sortiert',fy:o.fy+1,male:function(g2,t){var u=t+off,p=u%P2;if(p>=2.4)return;var s=p/2.4,rueck=Math.floor(u/P2)&1;
  if(s>.45&&s<.6)s=.45+(s-.45)*.2;var x=Math.round(rueck?x1-(x1-x0)*s:x0+(x1-x0)*s),fr=(rueck?2:0)+(Math.floor(t*8)&1);g2.drawImage(c,fr*10,0,10,6,x-5,o.fy-6,10,6)}})}

// ══════ Probekarte unter der Kaserne (SL4 ersetzt sie) ══════
var PW=704,PH=480,FY=150;
var PG=grundriss({w:PW,h:PH,seed:51,hallen:[{x:40,y:FY,w:440,h:290,wand:true},{x:560,y:200,w:104,h:110,wand:true}],
 gaenge:[{p:[[128,150],[146,212],[230,250],[330,264],[420,300],[490,326],[540,322],[586,290],[612,262]],b:Math.round(MASS*1.7)}]});
var WEG=[[128,FY-54],[128,FY+22],[146,212],[230,250],[330,264],[420,300],[490,326],[540,322],[586,290],[612,262]];
L4U.typen.junk={name:'Junk Corner',w:2,h:2,hoch:16,fy:56,fuss:{x:4,y:24,w:56,h:32},witz:'Crates nobody opens. Nobody wants to know what died in them.',
 boden:function(g){for(var i=0;i<40;i++)R(g,Math.floor(hs(i,1,3)*60)+2,Math.floor(hs(i,2,3)*58)+3,2+(i&1),1,i%3?P.stroh:'rgba(0,0,0,.25)')},
 male:function(g,o){var b=o.hoch,K2=function(x,y,w,h){R(g,x,y,w,h,P.holz[2]);R(g,x+1,y+1,w-2,h-2,P.holz[1]);R(g,x+1,y+1,w-2,5,P.holz[0]);for(var q=y+8;q<y+h-2;q+=5)R(g,x+1,q,w-2,1,'rgba(0,0,0,.3)');R(g,x+2,y+1,1,h-2,'rgba(0,0,0,.25)')};
  R(g,6,b+50,54,6,'rgba(0,0,0,.35)');
  K2(6,b+32,22,24);K2(8,b+12,19,22);R(g,10,b+20,5,1,P.kreide);R(g,9,b+22,7,1,P.kreide);                       // Kisten 0,35 je Stück, gestapelt, Kreidekreuz
  R(g,36,b+33,19,23,P.holz[2]);R(g,37,b+34,17,21,'#6a4a2a');R(g,37,b+38,17,2,P.eisen[0]);R(g,37,b+49,17,2,P.eisen[0]);R(g,38,b+34,15,4,'#3a2616');R(g,47,b+35,4,18,'rgba(255,230,180,.08)');   // Fass 0,45
  R(g,28,b+44,11,12,'#8a7a5a');R(g,29,b+43,8,3,'#9b8a66');R(g,30,b+48,3,1,'rgba(0,0,0,.3)');                     // Sack
  R(g,54,b+46,2,10,P.holz[1]);R(g,52,b+52,8,2,P.holz[2])}};                                                       // Stuhlbein
L4U.karte({id:'probe-barracks',ort:'barracks',probe:true,name:'Under the Barracks',sign:'Nothing Down Here Yet. Except the Damp.',w:PW,h:PH,zoom:1.1,fokus:{x:240,y:250},
 treppe:{rect:{x:96,y:FY-80,w:64,h:92},tuer:{x:128,y:FY+22},anker:{x:128,y:FY-96},text:'Up into the daylight. Such as it is.'},
 grund:[['junk',2,10,0]],
 boden:bodenMaler(PG,{pfuetzen:[[300,418,9],[598,292,8],[186,312,6]],licht:[[192,FY+18,52],[446,FY+18,34],[612,212,40]],stufen:{x:96,w:64,y:FY,n:3},knochen:[[452,426],[70,404]]}),
 anmelden:function(K,U){gehkarte(K,PG,[{x:114,y:FY-58,w:28,h:66}]);
  gewoelbe(K,{id:'sl0-wand-a',x:40,w:440,fy:FY,seed:11,treppe:{x:96,w:64,hoehe:Math.round(MASS*1.55),stufen:9},fackeln:[192,452],schild:{x:216,text:'Nothing Down Here Yet. Except the Damp.'},kreide:[44],loecher:[64,466]});
  gewoelbe(K,{id:'sl0-wand-b',x:560,w:104,fy:200,seed:12,hoch:Math.round(MASS*1.9),boegen:[560,664],tiefe:14,fackeln:[612],loecher:[650]});
  saeule(K,{id:'sl0-saeule-0',x:236,fy:388});saeule(K,{id:'sl0-saeule-1',x:384,fy:400});
  ratte(K,{id:'sl0-ratte',x0:66,x1:464,fy:FY+1,seed:3});
  var kn=WEG.map(function(p,i){return{id:'w'+i,x:p[0],y:p[1]}}),ka=[];for(var i=0;i+1<kn.length;i++)ka.push(['w'+i,'w'+(i+1)]);K.wegnetz({knoten:kn,kanten:ka});
  // Zwei Probefiguren: wer laut Plan in der Kaserne schläft, sonst irgendein eigener Gladiator, sonst Ersatzbild
  var LL=root.L4LEUTE,wer=U.leute('probe-barracks');if(wer.length<2&&LL&&LL.liste)LL.liste().forEach(function(e){if(wer.length<2&&!wer.some(function(w){return w.id===e.id}))wer.push({id:e.id,name:e.name,bild:LL.bild(e.id)})});
  var namen=['Spare Gladiator','Another Spare'],L=[0],i2;for(i2=1;i2<WEG.length;i2++)L.push(L[i2-1]+Math.hypot(WEG[i2][0]-WEG[i2-1][0],WEG[i2][1]-WEG[i2-1][1]));var ges=L[L.length-1];
  [0,1].forEach(function(n){var w=wer[n]||{},f=U.figur({id:'sl0-probe-'+n,name:w.name||namen[n],bild:w.bild||null,x:WEG[1][0],fy:WEG[1][1],text:'is exploring the cellar. Bravely. Slowly.'}),
   z={s:n?ges*.55:ges*.2,v:n?34:42,dir:n?-1:1,pause:0};
   U.takt(function(dt,t){if(z.pause>0){z.pause-=dt;f.col=t%3<1.5?8:10;return}z.s+=z.v*z.dir*dt;
    if(z.s>=ges){z.s=ges;z.dir=-1;z.pause=2.5}else if(z.s<=0){z.s=0;z.dir=1;z.pause=3;f.aus=true}else f.aus=false;
    var k=1;while(k<L.length-1&&L[k]<z.s)k++;var a=WEG[k-1],b=WEG[k],u=(z.s-L[k-1])/((L[k]-L[k-1])||1),x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;
    f.row=(b[0]-a[0])*z.dir>0?0:(b[0]-a[0])*z.dir<0?1:f.row;f.x=Math.round(x+(n?-10:10));f.fy=f.y=Math.round(y);f.col=Math.floor(z.s/4.2)&7})})}});

root.L4UBAU={P:P,hs:hs,grundriss:grundriss,gehkarte:gehkarte,bodenMaler:bodenMaler,gewoelbe:gewoelbe,saeule:saeule,fackel:fackel,ratte:ratte,probe:{G:PG,WEG:WEG,FY:FY}};
})(typeof self!=='undefined'?self:this);
