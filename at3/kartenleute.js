// WAS DIE DATEI TUT: Kartenblatt eines eigenen Gladiators für die neue Nahansicht (NK12c1, NAHANSICHT_FAHRPLAN.md, Muster NK12c von Thomas freigegeben): neue Pixelfigur mit rundem Kopf, seine echte Rüstung und Waffe, vier Richtungen, vier Feinheiten. Läuft im Kampfkern (feldkern.js, Auftrag „kartenblatt“), der Hauptkern bekommt nur fertige Farbnummern (gk/nah/gladiatoren.js).
// Gemalt wird mit der Originalfigur (M.renderLudusActors) und den Körpern aus dist/figur/, nichts ist neu erfunden. Jede Feinheit wird ausgezählt statt weichgezeichnet: auf 1× je Bildpunkt 8 × 8 Proben, das häufigste Material gewinnt, darin der mittlere Ton; die Waffe zählt doppelt, damit eine Klinge nicht verschwindet.
// AT3LEUTE.stueck(M, S64, g, m, pose) → { m, pose, fw, fh, ax, ay, n, w, h, p64, kopf } = eine Haltung in einer Feinheit, auf den gebrauchten Ausschnitt geschnitten, ringsum ein freier Punkt für den Rand. kopf (Int16, Zeile · n + Bild) = Höhe des Scheitels über dem Fuß in Bildpunkten, für Lasten auf der Schulter · kasten (nur m 4: x, y, b, h je Bild) = gebrauchter Teil des Bilds, damit die Tafel der Grafikkarte reicht
//   m 4, 2, 1 = Punkte je Punkt von 1× · m .7 = kleines Bild für 1/8 und 1/4 (rund 15 Punkte hoch, fester dunkler Umriss) · pose gehen 8, stehen 4 (0 ruhig, 1 atmet, 2 schaut sich um, 3 schaut und atmet), arbeiten 6 Bilder mit Axt
// NK12c5: stueck(…, mantel) mantel 1–5 = derselbe Mann unter Kapuze und Umhang (Nachttrupp, fünf Stoffe): Gesicht im Schatten, Falten, Flicken, Knochenspange, zerfetzter Saum, der beim Gehen schwingt; Beine und was seitlich herausragt (Klingen, Schildrand) bleiben zu sehen. Rechnet nur auf den fertigen Farbnummern
// Zeilen = Richtung wie dirVon in gk/reisende.js und dir in personen.js: 0 vorn rechts, 1 vorn links, 2 hinten rechts, 3 hinten links. blatt() ist die Fassung des Musters. Besitzer: NK12c1.
'use strict';
(function(G){
var BW=110,BH=100,FX=55,FY=87,EIN=.4,WALK=8,TAU=Math.PI*2,POSEN=[{id:'gehen',n:8},{id:'stehen',n:4},{id:'arbeiten',n:6}];
function akteur(g,r,pose,f){var links=r&1,hinten=r>1,a={g:g,ownCloth:!!g.zuschauer,team:0,ammo:0,energy:100,index:0,baseX:0,baseY:0,x:FX,y:FY,a:links?(hinten?Math.PI+.6:Math.PI):(hinten?-.6:0),state:'idle',moveSpeed:0,phase:0};
 if(pose==='gehen'){a.state='move';a.moveSpeed=40;a.phase=f/WALK*TAU}
 else if(pose==='arbeiten'){a.state='attack';a.swingKind='overhead';a.swingMax=.44;a.swing=.44*(1-[0,.12,.3,.5,.72,.9][f])+.01}
 return a}
function mitAxt(M,g){var k=JSON.parse(JSON.stringify(g)),rng=M.s.rng;try{k.enemyGear=Object.assign({},k.enemyGear||{},{weapon:M.makeItem('weapon','axe',1),shield:null})}finally{M.s.rng=rng}return k}
function flaeche(w,h){return new G.OffscreenCanvas(w,h).getContext('2d',{willReadFrequently:true})}
var REIHE=null;function reihen(S){if(REIHE)return REIHE;REIHE=new Uint8Array(64);var o=0;S.REIHEN.forEach(function(r,i){for(var k=0;k<r.n;k++)REIHE[o+k]=i;o+=r.n});return REIHE}
// Ein Bild auszählen: d Proben (8 je Punkt), waffe = Maske der Waffenproben
function zaehlen(S,pal,d,wd,wn,W,w,h,q,aus,AW,ox,oy){var R=reihen(S),Z=new Float32Array(64),RZ=new Float32Array(16);for(var y=0;y<h;y++)for(var x=0;x<w;x++){Z.fill(0);RZ.fill(0);var voll=0,wa=0,best=-1,b=-1;
  for(var j=0;j<q;j++)for(var i=0;i<q;i++){var o=((y*q+j)*W+x*q+i)*4;if(d[o+3]<128)continue;var n=pal(d[o],d[o+1],d[o+2]),lum=d[o]*.3+d[o+1]*.59+d[o+2]*.11,g=lum<44?.45:1;voll++;if(wd&&(wd[o]!==wn[o]||wd[o+1]!==wn[o+1]||wd[o+2]!==wn[o+2]||wd[o+3]!==wn[o+3])){wa++;g*=2.2}Z[n]+=g;RZ[R[n]]+=g}
  if(voll<q*q*.44&&wa<q*q*.2)continue;for(var r=0;r<16;r++)if(RZ[r]>best){best=RZ[r];b=r}
  var s=0,c=-1;for(var k=0;k<64;k++)if(R[k]===b){s+=Z[k];if(s>=best*.5){c=k;break}}aus[(oy+y)*AW+ox+x]=c}}
// Nachputzen auf 1× und darunter: Punkte der alten Außenkontur (Ton 2 am Rand, keine Waffe) fallen weg, dinge.js bzw. nk12c-bauen.cjs legt die Kontur neu darum; Kopfecken rund; auf 1× zwei Augen in der Blickrichtung, wo das Gesicht frei ist
function putzen(P,W,w,h,ox,oy,ax,ay,r,m,haut,R){var g=function(x,y){return x<0||y<0||x>=w||y>=h?255:P[(oy+y)*W+ox+x]},weg=[],x,y,i;
 for(y=0;y<h;y++)for(x=Math.max(0,ax-6);x<=Math.min(w-1,ax+6);x++)if(g(x,y)===2&&(g(x-1,y)===255||g(x+1,y)===255||g(x,y-1)===255||g(x,y+1)===255))weg.push((oy+y)*W+ox+x);weg.forEach(function(i){P[i]=255});
 var top=-1;for(y=0;y<h&&top<0;y++){var z=0;for(x=ax-4;x<=ax+4;x++)if(g(x,y)<255&&g(x,y+1)<255&&g(x,y+3)<255)z++;if(z>=2)top=y}if(top<0||ay-top<12*m)return;
 var lauf=function(y,ok){var a=-1,b=-1,ba=-1,bb=-2;for(x=ax-6;x<=ax+7;x++){if(x<=ax+6&&ok(g(x,y))){if(a<0)a=x;b=x}else if(a>=0){if(b-a>bb-ba)ba=a,bb=b;a=-1}}return[ba,bb]},voll=function(c){return c<255},a0=lauf(top,voll),a1=lauf(top+1,voll);
 if(a0[1]-a0[0]>=3&&a0[1]-a0[0]>=a1[1]-a1[0]-1&&a0[1]-a0[0]<=6){if(a0[0]<=a1[0])P[(oy+top)*W+ox+a0[0]]=255;if(a0[1]>=a1[1])P[(oy+top)*W+ox+a0[1]]=255}
 if(m<1||r>1)return;var hh=Math.round((ay-top)*.29),e=top+Math.round(hh*.52),istHaut=function(c){return c<64&&R[c]===R[haut]&&Math.abs(c-haut)<=1},q=lauf(e,function(c){return istHaut(c)||c<3||c===7||c===21||c===5||c===6}),n=0;for(x=q[0];x<=q[1];x++)if(istHaut(g(x,e)))n++;if(q[1]-q[0]<2||n<2)return;
 for(y=e-1;y<=e;y++)for(x=q[0]+(y<e);x<=q[1]-(y<e);x++)if(!istHaut(g(x,y))&&(y===e||g(x,y)<3||g(x,y)===7||g(x,y)===21))P[(oy+y)*W+ox+x]=haut;
 var v=r?q[0]:q[1],d=r?1:-1,br=q[1]-q[0];P[(oy+e)*W+ox+v+(br>3?d:0)]=1;P[(oy+e)*W+ox+v+(br>3?3*d:2*d)]=1}
// Atmen: alles über dem Gürtel sinkt um einen Punkt von 1×. Umschauen: Kopf der Gegenrichtung (derselbe Mann, andersherum), am Hals aufgesetzt
function stehen(P,W,w,h,sp,ax,ay,m){var d=Math.max(1,Math.round(m*.7)),alt=[];for(var r=0;r<4;r++){var o=new Uint8Array(w*h);for(var y=0;y<h;y++)for(var x=0;x<w;x++)o[y*w+x]=P[(r*h+y)*W+sp*w+x];alt.push(o)}
 for(r=0;r<4;r++){var A=alt[r],B=alt[r^1],top=h;for(y=0;y<h&&top===h;y++)for(x=ax-Math.ceil(4*m);x<=ax+Math.ceil(4*m);x++)if(A[y*w+x]<255){top=y;break}var hals=top+Math.round((ay-top)*.27),gurt=top+Math.round((ay-top)*.56),kw=Math.ceil(5.5*m);
  for(var f=1;f<4;f++)for(y=0;y<h;y++)for(x=0;x<w;x++){var tief=f&1?d:0,yy=y<=gurt?y-tief:y,v=yy<0?255:A[yy*w+x];if(f>1&&yy<hals&&yy>=0&&Math.abs(x-ax)<=kw){var bx=Math.min(w-1,x);v=B[yy*w+bx]}P[(r*h+y)*W+(sp+f)*w+x]=v}}}
// Neue Pixelfigur mit rundem Kopf (PK2b bis PK7a): dieselben Männer, vom Zeichner aus dist/figur/, geliehen über feldkern.js (AT3FELDKERN.mit). Ohne ihn, oder mit alt:1, malt die alte Figur
function blatt(M,S,g,o){return G.AT3FELDKERN&&!(o&&o.alt)?G.AT3FELDKERN.mit(function(){return blatt0(M,S,g,o)}):blatt0(M,S,g,o)}
function blatt0(M,S,g,o){var m=o.m||1,q=m<=1?8:m===2?4:2,sc=EIN*m*q,w=Math.round(BW*EIN*m),h=Math.round(BH*EIN*m),posen=o.posen||POSEN,n=0;posen.forEach(function(p){n+=p.n});
 var W=w*n,H=h*4,p64=new Uint8Array(W*H).fill(255),merk={},pal=function(r,g,b){var k=r<<16|g<<8|b,v=merk[k];return v===undefined?merk[k]=S.naechste(r,g,b,S.PALETTE):v};
 var gs=sc,c=flaeche(Math.ceil(BW*gs),Math.ceil(BH*gs)),axt=null,alt=M.layerTap,hx=(g.appearance||{}).skin||'#d9ac82',haut=pal(parseInt(hx.slice(1,3),16),parseInt(hx.slice(3,5),16),parseInt(hx.slice(5,7),16));
 for(var r=0;r<4;r++){var sp=0;posen.forEach(function(p){for(var f=0;f<p.n;f++,sp++){if(p.id==='stehen'&&f)continue;/* macht stehen() aus dem ersten */c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,c.canvas.width,c.canvas.height);c.setTransform(gs,0,0,gs,0,0);
   var ga=g;if(p.id==='arbeiten'){if(!axt)axt=mitAxt(M,g);ga=axt}var vor=null,wd=null,cw=c.canvas.width,ch=c.canvas.height;
   var nach=null;M.layerTap=function(e){if(e==='weapon')vor=c.getImageData(0,0,cw,ch).data;else if(vor&&!nach)nach=c.getImageData(0,0,cw,ch).data};
   try{M.renderLudusActors(c,[akteur(ga,r,p.id,f)])}finally{M.layerTap=alt}c.setTransform(1,0,0,1,0,0);
   var d=c.getImageData(0,0,cw,ch).data;zaehlen(S,pal,d,vor,nach||d,cw,w,h,q,p64,W,sp*w,r*h);if(m<=1)putzen(p64,W,w,h,sp*w,r*h,Math.round(FX*EIN*m),Math.round(FY*EIN*m),r,m,haut,reihen(S))}})}
 var st=0;posen.some(function(p){if(p.id==='stehen')return true;st+=p.n});if(posen.some(function(p){return p.id==='stehen'}))stehen(p64,W,w,h,st,Math.round(FX*EIN*m),Math.round(FY*EIN*m),m);
 return{fw:w,fh:h,ax:Math.round(FX*EIN*m),ay:Math.round(FY*EIN*m),n:n,w:W,h:H,p64:p64,m:m}}
// Eine Haltung, geschnitten: gemeinsamer Ausschnitt aller Bilder und Richtungen, ein Punkt frei ringsum. Das kleine Bild bekommt darin seinen festen Umriss (Farbe 0)
function scheitel(b,s,r){var ax=b.ax,br=Math.max(3,Math.ceil(4*b.m)),O=r*b.fh*b.w+s*b.fw,g=function(x,y){return y<b.fh&&b.p64[O+y*b.w+x]<255};for(var y=0;y<b.ay;y++){var z=0;for(var x=ax-br;x<=ax+br;x++)if(g(x,y)&&g(x,y+1)&&g(x,y+3))z++;if(z>=Math.max(2,2*b.m))return b.ay-y}return Math.round(17*b.m)}
var STOFF=[[1,2,3,4,5],[21,21,22,23,24],[54,54,54,55,56],[7,7,8,9,10],[38,38,39,39,40]];      // dunkel → hell, Nummern der Palette A: grau, braun, purpur, ocker, blau
function umhang(S,b,nr,pose){var m=b.m,ax=b.ax,W=b.w,fw=b.fw,P=b.p64,T=STOFF[(nr-1)%5],R=reihen(S),knochen=S.naechste(228,218,190,S.PALETTE),faden=S.naechste(150,120,80,S.PALETTE),rand=S.naechste(20,16,24,S.PALETTE);
 function ha(x,y){var h=Math.abs(Math.sin(x*12.9898+y*78.233+nr*37.7)*43758.5453);return h-Math.floor(h)}
 for(var r=0;r<4;r++)for(var s=0;s<b.n;s++){var O=r*b.fh*W+s*fw,links=r&1?-1:1,hinten=r>1,top=b.ay-scheitel(b,s,r),H=b.ay-top,hals=top+H*.33,saum=top+H*.8,ph=pose==='gehen'?s/b.n*TAU:0,weht=pose==='gehen'?1:0,alt=new Uint8Array(fw*b.fh),x,y;
  for(y=0;y<b.fh;y++)for(x=0;x<fw;x++)alt[y*fw+x]=P[O+y*W+x];
  // Helmbusch und Haar über und neben der Kapuze weg, Waffen weiter außen bleiben
  for(y=0;y<hals;y++)for(x=Math.max(0,Math.floor(ax-6*m));x<=Math.min(fw-1,ax+6*m);x++)P[O+y*W+x]=255;
  for(y=Math.max(0,Math.floor(top-m));y<=Math.min(b.fh-1,saum+1.6*m);y++){var v=(y-top)/m,mx,br,k=y<hals;
   if(k){var q=(y-top+m)/(hals-top+m);br=(q<.5?Math.sqrt(1-(1-q*2)*(1-q*2))*3.9:3.9-.5*(q-.5)*2)*m;mx=ax-links*(1-q)*(1-q)*1.3*m}      // Kapuze, der Zipfel hängt nach hinten
   else{var e=(y-hals)/(saum-hals);br=(4.1+Math.min(1,e*4)*1.1+e*1.7)*m;mx=ax-links*weht*e*e*(1.1+.7*Math.sin(ph*2))*m}
   var x0=Math.round(mx-br),x1=Math.round(mx+br-1);for(x=Math.max(0,x0);x<=Math.min(fw-1,x1);x++){var u=(x-mx)/m,a=x-x0,z=x1-x,c;
    if(!k&&y>saum-1.4*m+Math.round((ha(Math.floor((x-mx)/(m<1?1.4:m*1.1)),3)*2.6+(weht?.5*Math.sin(ph*2+u):0))*m))continue;      // zerfetzter Saum
    if(k){var g=(u-links*.9)/2.5,f=(v-H/m*.2)/(H/m*.125);if(!hinten&&g*g+f*f<1){var o=alt[y*fw+x];if(o<255&&f>-.45&&R[o]!==0){var o1=o-1;P[O+y*W+x]=o1>=0&&R[o1]===R[o]?o1:o}else P[O+y*W+x]=rand;continue}      // Gesicht im Schatten der Kapuze
     if(!hinten&&g*g+f*f<1.7)c=u*links>0?1:3;else c=u<-1.6?3:u>1.8?1:2}
    else{var fa=Math.sin(u*1.55+Math.sin(v*.22+nr)*.7+(weht?Math.sin(ph*2)*.5:0));c=fa>.55?3:fa<-.45?1:2;if(u<-br/m*.62&&c<4)c++;if(u>br/m*.62)c=Math.max(0,c-1);if(y<hals+1.2*m)c=1;
     // Flicken mit Stichen, Spange am Hals, vorn der Schlitz
     var fx=(u-(nr&1?-2.1:1.9))/1.5,fy=(v-H/m*(.55+nr%3*.05))/1.7;if(m>=1&&Math.abs(fx)<1&&Math.abs(fy)<1){if(m>1&&Math.max(Math.abs(fx),Math.abs(fy))>.72&&(Math.floor(u*2)+Math.floor(v*2)&1)){P[O+y*W+x]=faden;continue}c=fa>0?1:0}
     if(!hinten&&Math.abs(u-links*1.1)<.5&&v>H/m*.42)c=0;if(!hinten&&m>=1&&Math.abs(u-links*1)<.85&&Math.abs(y-hals-.6*m)<.75*m){P[O+y*W+x]=knochen;continue}}
    if(m>=2&&(a<m*.45||z<m*.45))c=0;P[O+y*W+x]=T[c]}}}}
function stueck(M,S,g,m,pose,mantel){var P=POSEN.filter(function(p){return p.id===pose});if(!P.length)throw Error('Haltung '+pose);var b=blatt(M,S,g,{m:m,posen:P});if(mantel>0)umhang(S,b,mantel,pose);var n=b.n,x0=b.fw,y0=b.fh,x1=0,y1=0,x,y,r,s,i;
 for(y=0;y<b.h;y++)for(x=0;x<b.w;x++)if(b.p64[y*b.w+x]<255){var u=x%b.fw,v=y%b.fh;if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v}if(x1<x0)throw Error('leeres Blatt');
 var fw=x1-x0+3,fh=y1-y0+3,w=fw*n,h=fh*4,p=new Uint8Array(w*h).fill(255),kopf=new Int16Array(4*n);
 for(r=0;r<4;r++)for(s=0;s<n;s++){kopf[r*n+s]=scheitel(b,s,r);for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)p[(r*fh+y-y0+1)*w+s*fw+x-x0+1]=b.p64[(r*b.fh+y)*b.w+s*b.fw+x]}
 if(m<1){var o=p.slice();for(y=0;y<h;y++)for(x=0;x<w;x++){i=y*w+x;if(p[i]<255)continue;var a=x%fw,c=y%fh;if(a&&p[i-1]<255||a<fw-1&&p[i+1]<255||c&&p[i-w]<255||c<fh-1&&p[i+w]<255)o[i]=0}p=o}
 var kasten=new Int16Array(16*n);if(m>2)for(r=0;r<4;r++)for(s=0;s<n;s++){var X0=fw,Y0=fh,X1=0,Y1=0;for(y=0;y<fh;y++)for(x=0;x<fw;x++)if(p[(r*fh+y)*w+s*fw+x]<255){if(x<X0)X0=x;if(x>X1)X1=x;if(y<Y0)Y0=y;if(y>Y1)Y1=y}if(X1<X0)X0=Y0=X1=Y1=0;kasten.set([X0,Y0,X1-X0+1,Y1-Y0+1],(r*n+s)*4)}
 return{m:m,pose:pose,kasten:m>2?kasten:null,fw:fw,fh:fh,ax:b.ax-x0+1,ay:b.ay-y0+1,n:n,w:w,h:h,p64:p,kopf:kopf}}
G.AT3LEUTE={blatt:blatt,stueck:stueck,POSEN:POSEN,akteur:akteur};
})(typeof self!=='undefined'?self:globalThis);
