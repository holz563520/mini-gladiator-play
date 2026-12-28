// WAS DIE DATEI TUT: 3D-Kampfprobe (nur Probeseite kampf3d-probe.html): baut die Kämpfer als Originalfigur. Jeder Mann ist ein gewöhnlicher Gladiator des Spiels (makeGladiator, Ausrüstung aus makeItem).
// Die Kampffigur aus arena.js wird unverändert gezeichnet und Ebene für Ebene abgegriffen (layerTap); aus diesen Punkten entstehen kantige Blöcke je Knochen. Das Spiel lädt diese Datei nicht.
(function(root){
'use strict';
var K=3,BW=160,BH=150,OX=70,OY=120;
// ── Der Mann als Spieldaten ──
var WAFFE={gladius:'gladius',axt:'axe',speer:'spear',keule:'club',hammer:'hammer',grossschwert:'greatsword'},SCHILD={scutum:'scutum',rund:'roundshield'},STOFF={leder:'leather',platte:'metal'};
function mann(M,d,nr,saat){var alt=M.s.rng,zf=Math.random,z=((nr+1)*7919+(saat||1)*104729+(d.team?50021:0))>>>0,g;M.s.rng=z;
 // derselbe Kampf zeigt immer dieselben Männer: auch Math.random steht beim Erschaffen fest
 Math.random=function(){z=(z+0x6D2B79F5)|0;var t=Math.imul(z^z>>>15,1|z);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 try{g=M.makeGladiator(Math.min(5,Math.round((d.stufe||1)/2)));g.id='kampf3d-'+saat+'-'+nr+'-'+(d.team||0);delete g.appearance;M.ensureIdentity(g);/* Aussehen folgt der Kennung, die sonst zufällig wäre */
  g.height=Math.round(180*(d.gr||1));g.fatigue=0;g.blood=100;if(g.stats)g.stats.morale=50;
  var q=Math.max(0,Math.min(6,Math.round(((d.stufe||1)-1)/9*6))),r=d.ruest||{},A={},st=function(id,m){if(m&&m!=='nichts')A[id]=M.makeItem('armor',id,q,STOFF[m]||'leather')};
  st('helm',r.kopf);st('chestplate',r.rumpf);st('leftarm',r.arm);st('rightarm',r.arm);st('leftleg',r.bein);st('rightleg',r.bein);if(r.rumpf==='platte'){st('leftshoulder','platte');st('rightshoulder','platte')}
  var w=(root.SIM3D&&root.SIM3D.WAFFEN[d.waffe||'gladius'])||{};
  g.enemyGear={weapon:M.makeItem('weapon',WAFFE[d.waffe||'gladius']||'gladius',q),secondary:null,shield:!w.zwei&&SCHILD[d.schild]?M.makeItem('shield',SCHILD[d.schild],q):null,armor:A};
  // feste Kennungen: Bemalung und Gebrauchsspuren der Stücke hängen an ihnen
  [g.enemyGear.weapon,g.enemyGear.shield].concat(Object.keys(A).map(function(k){return A[k]})).forEach(function(it,i){if(it)it.id=g.id+'-stueck-'+i})}finally{M.s.rng=alt;Math.random=zf}
 return g}
// ── Abgreifen: die Kampffigur zeichnet sich selbst, jede Ebene landet einzeln in einem Punktbild (K Punkte je Figureneinheit) ──
var LAGE={ruhig:{},wuetend:{wind:.01},angst:{surrendered:true},schmerz:{facePain:1},schrei:{shoutTimer:1},bewusstlos:{down:true},tot:{tot:true}};
var FLAECHE=null;
function abgreifen(M,g,team,o){o=o||{};if(!FLAECHE){FLAECHE=document.createElement('canvas');FLAECHE.width=BW*K;FLAECHE.height=BH*K;FLAECHE.x=FLAECHE.getContext('2d',{willReadFrequently:true})}var c=FLAECHE,x=c.x,L={},cur=null,A=null,altT=M.layerTap,altD=M.figureDecor,sc=g.height/180*1.14,nur=o.nur,
  wide=Math.max(.98,Math.min(1.18,.85+g.weight/420))*(g.statureWide||1),lage=Object.assign({},LAGE[o.miene]||{}),tot=g.dead,liegt=lage.down,natur=M.natur,hof=M.practiceYard;delete lage.down;if(lage.tot){g.dead=true;liegt=true;delete lage.tot}
 function snap(n){if(n==='-'||n==='vor'||nur&&nur!==n)return;var kl=n==='head',d=kl?x.getImageData((OX-30)*K,(OY-112)*K,64*K,76*K):x.getImageData(0,0,c.width,c.height);if(kl){d={data:d.data,width:d.width,height:d.height,x0:(OX-30)*K,y0:(OY-112)*K}}/* der Kopf braucht nur seinen Ausschnitt */if(!L[n])L[n]=d;else{var a=L[n].data,b=d.data;for(var i=3;i<b.length;i+=4)if(b[i]>127){a[i-3]=b[i-3];a[i-2]=b[i-2];a[i-1]=b[i-1];a[i]=b[i]}}}
 M.layerTap=function(n){if(cur!==null)snap(cur);x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.restore();cur=n||'-'};
 M.figureDecor=function(a,P){if(P.layer==='front')A={a:JSON.parse(JSON.stringify(P.anchors)),head:{x:P.head.x,y:P.head.y},chest:{x:P.chest.x,y:P.chest.y},main:P.mainHand&&{x:P.mainHand.x,y:P.mainHand.y},off:P.offHand&&{x:P.offHand.x,y:P.offHand.y}}};
 M.practiceYard={visual:function(){return null},state:{clock:3.3}};/* feste Uhr: jedes Abgreifen zeigt denselben Augenblick */
 x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);
 try{x.translate(OX*K,OY*K);x.scale(K/.6/sc/wide,K/.6/sc);cur='vor';
  var akt=Object.assign({g:g,team:team||0,ammo:0,energy:100,index:0,seed:0,baseX:0,baseY:0,x:0,y:0,a:o.hinten?-Math.PI/2:0,down:false,fallSide:-1,id:g.id,cool:0,phase:0,moveSpeed:0,closeCombat:true,state:'guard',practice:false,armFront:false,eyesClosed:false},lage);
  if(liegt){var L0=o.miene==='tot'?'dead':'unconscious';M.natur=Object.assign({},natur,{angst:new Proxy({},{get:function(_,k){return function(){return k==='miene'?L0:null}}})});g.dead=tot}
  M.renderLudusActors(x,[akt]);snap(cur)}finally{x.restore();M.layerTap=altT;M.figureDecor=altD;M.natur=natur;M.practiceYard=hof;g.dead=tot}
 return{L:L,A:A,wide:wide,sc:sc}}
// Das Original für die Vergleichsansicht: Kampfhaltung, z Bildpunkte je Figureneinheit bei 180 cm, Füße auf (x,y); miene wie in LAGE
function zeichne(M,g,team,ctx,x,y,z,a,miene){var hof=M.practiceYard,natur=M.natur,tot=g.dead,lage=Object.assign({},LAGE[miene]||{}),liegt=lage.down;delete lage.down;if(lage.tot){liegt=true;delete lage.tot}M.practiceYard={visual:function(){return null},state:{clock:3.3}};ctx.save();
 try{if(liegt){var L0=miene==='tot'?'dead':'unconscious';M.natur=Object.assign({},natur,{angst:new Proxy({},{get:function(_,k){return function(){return k==='miene'?L0:null}}})})}
  ctx.translate(x,y);ctx.scale(z/.6/1.14,z/.6/1.14);M.renderLudusActors(ctx,[Object.assign({g:g,team:team||0,ammo:0,energy:100,index:0,seed:0,baseX:0,baseY:0,x:0,y:0,a:a||0,down:false,fallSide:-1,id:g.id,cool:0,phase:0,moveSpeed:0,closeCombat:true,state:'guard',practice:true,armFront:false,eyesClosed:false},lage)])}finally{ctx.restore();M.practiceYard=hof;M.natur=natur;g.dead=tot}}
// Ein Punkt der Figur: häufigste Farbe der K×K Teilpunkte um (fx,fy), gedreht um (ux,uy) = Richtung der Spalten. -1 = leer
function punkt(img,fx,fy,ax,ay,hell){var d=img.data,w=img.width,h=img.height,X0=img.x0||0,Y0=img.y0||0,n=0,keys=[],cols=[],cnt=[],bx=-ay,by=ax;
 for(var i=0;i<K;i++)for(var j=0;j<K;j++){var s=(i+.5)/K-.5,t=(j+.5)/K-.5,px=Math.floor((OX+fx+s*ax+t*bx)*K)-X0,py=Math.floor((OY+fy+s*ay+t*by)*K)-Y0;if(px<0||py<0||px>=w||py>=h)continue;var q=(py*w+px)*4;if(d[q+3]<128)continue;n++;
  var r=d[q],gg=d[q+1],b=d[q+2];if(d[q+3]<255){/* halb durchsichtig: Farbe bleibt */}var key=(r>>3)<<10|(gg>>3)<<5|(b>>3),z=keys.indexOf(key);if(z<0){keys.push(key);cols.push(r<<16|gg<<8|b);cnt.push(1)}else cnt[z]++}
 if(n<K*K/2)return-1;var m=-1;for(var k=0;k<cnt.length;k++){if(hell&&cnt[k]<n/4||hell&&(umriss(cols[k])||finster(cols[k])))continue;if(m<0||cnt[k]>cnt[m])m=k}/* hell: bei dünnen Teilen (Schaft, Klinge) zählt die Farbe innen, nicht der gemalte Umriss */
 if(m<0){m=0;for(k=1;k<cnt.length;k++)if(cnt[k]>cnt[m])m=k}return cols[m]}
// Gitter: Zeilen entlang (ax,ay) ab (x0,y0), Spalten quer; streck = Länge im Bild je Zeile
function gitter(img,x0,y0,ax,ay,zeilen,v0,v1,streck,hell){var l=Math.hypot(ax,ay)||1;ax/=l;ay/=l;var bx=ay,by=-ax,G=[];streck=streck||1;/* quer: bei Zeilen nach unten zeigt v nach +x */
 for(var u=0;u<zeilen;u++){var Z=[];for(var v=v0;v<=v1;v++)Z.push(punkt(img,x0+(u+.5)*streck*ax+(v+.5)*bx,y0+(u+.5)*streck*ay+(v+.5)*by,ax,ay,hell));G.push(Z)}G.v0=v0;return G}

// ── Blöcke: ein Würfel je Punkt der Figur, Farbe je Würfel, Knochen wie in figur.js ──
var KN={rumpf:0,becken:1,rockL:2,rockR:3,kopf:4,oaL:5,uaL:6,oaR:7,uaR:8,osL:9,usL:10,osR:11,usR:12,fuL:13,fuR:14,waffe:15,schild:16},U0=.025;
function Bau(){this.m=new Map();this.b=0}
Bau.prototype.k=function(b){this.b=b;return this};
Bau.prototype.w=function(x,y,z,c){if(c<0||x<-127||x>127||y<-127||y>127||z<-127||z>127)return;this.m.set(((this.b*256+x+128)*256+y+128)*256+z+128,c)};
Bau.prototype.hat=function(x,y,z){return this.m.has(((this.b*256+x+128)*256+y+128)*256+z+128)};
var RI=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],EC=[[[1,0,0],[1,1,0],[1,1,1],[1,0,1]],[[0,0,1],[0,1,1],[0,1,0],[0,0,0]],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]]];
// netz: wie Bau.netz in figur.js (vier Ecken je Fläche, ein Knochen je Ecke), dazu die Liste der Gesichtsflächen.
// Gleichfarbige Nachbarflächen einer Ebene werden zu Rechtecken von höchstens 3 × 3 Punkten zusammengefasst (weniger Ecken für den Grafikchip, Blutflecken bleiben klein); das Gesicht bleibt Punkt für Punkt.
var AX=[[0,1,2],[0,1,2],[1,0,2],[1,0,2],[2,0,1],[2,0,1]],MAXF=3;
Bau.prototype.netz=function(T,U,breit,vornZ){var m=this.m,E0=new Map(),n=0;
 m.forEach(function(c,key){var z=key%256-128,y=Math.floor(key/256)%256-128,x=Math.floor(key/65536)%256-128,b=Math.floor(key/16777216),p=[x,y,z];for(var r=0;r<6;r++){var d=RI[r];if(m.has(key+(d[0]*256+d[1])*256+d[2]))continue;var a=AX[r],k=(b*6+r)*256+p[a[0]]+128,L=E0.get(k);if(!L)E0.set(k,L=[]);L.push(p[a[1]],p[a[2]],c)}});
 var Q=[],G0=new Int32Array(65536).fill(-1);
 E0.forEach(function(L,k){var pl=k%256-128,r=Math.floor(k/256)%6,b=Math.floor(k/1536),i,einzeln=b===KN.kopf&&r===4&&pl===vornZ;for(i=0;i<L.length;i+=3)G0[(L[i]+128)*256+L[i+1]+128]=L[i+2];
  for(i=0;i<L.length;i+=3){var i0=L[i],j0=L[i+1],c=G0[(i0+128)*256+j0+128];if(c<0)continue;var w=1,h=1;
   if(!einzeln){while(w<MAXF&&G0[(i0+128)*256+j0+w+128]===c)w++;aus:while(h<MAXF){for(var q=0;q<w;q++)if(G0[(i0+h+128)*256+j0+q+128]!==c)break aus;h++}}
   for(var a=0;a<h;a++)for(q=0;q<w;q++)G0[(i0+a+128)*256+j0+q+128]=-1;Q.push(b,r,pl,i0,j0,h,w,c)}
  for(i=0;i<L.length;i+=3)G0[(L[i]+128)*256+L[i+1]+128]=-1});
 n=Q.length/8;var P=new Float32Array(n*12),N=new Float32Array(n*12),C=new Float32Array(n*12),B=new Uint16Array(n*16),W=new Float32Array(n*16),I=new Uint32Array(n*6),ges=[],lo=[0,0,0],gr=[1,1,1];
 for(var f=0;f<n;f++){var b=Q[f*8],r=Q[f*8+1],ax=AX[r],c=Q[f*8+7],d=RI[r],E=EC[r],o=f*12,q4=f*16,v=f*4,sx=U*(breit[b]||1);lo[ax[0]]=Q[f*8+2];lo[ax[1]]=Q[f*8+3];lo[ax[2]]=Q[f*8+4];gr[ax[0]]=1;gr[ax[1]]=Q[f*8+5];gr[ax[2]]=Q[f*8+6];var cr=(c>>16&255)/255,cg=(c>>8&255)/255,cb=(c&255)/255;
  for(var e=0;e<4;e++){P[o+e*3]=(lo[0]+E[e][0]*gr[0]-.5)*sx;P[o+e*3+1]=(lo[1]+E[e][1]*gr[1]-.5)*U;P[o+e*3+2]=(lo[2]+E[e][2]*gr[2]-.5)*U;N[o+e*3]=d[0];N[o+e*3+1]=d[1];N[o+e*3+2]=d[2];C[o+e*3]=cr;C[o+e*3+1]=cg;C[o+e*3+2]=cb;B[q4+e*4]=b;W[q4+e*4]=1}
  I[f*6]=v;I[f*6+1]=v+1;I[f*6+2]=v+2;I[f*6+3]=v;I[f*6+4]=v+2;I[f*6+5]=v+3;if(b===KN.kopf&&r===4&&lo[2]===vornZ)ges.push(v,lo[0],lo[1])}
 var G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('normal',new T.BufferAttribute(N,3));G.setAttribute('color',new T.BufferAttribute(C,3));G.setAttribute('skinIndex',new T.BufferAttribute(B,4));G.setAttribute('skinWeight',new T.BufferAttribute(W,4));G.setIndex(new T.BufferAttribute(I,1));G.userData.gesicht=ges;G.userData.flaechen=n;return G};
// Umrissfarbe des Originals (#29332d, #33372b …): am Rand einer Zeile durch die Farbe daneben ersetzt, den Umriss zieht die Probe selbst
function umriss(c){if(c<0)return false;var r=c>>16&255,g=c>>8&255,b=c&255;return r<70&&g<72&&b<62&&g>=r+4&&g>=b+2&&r>24}/* dunkles Grün, nicht schwarzes Haar */
function finster(c){return c>=0&&(c>>16&255)+(c>>8&255)+(c&255)<190}/* gemalter Rand der Waffenbilder (fast schwarz) */
function randWeg(G){for(var u=0;u<G.length;u++){var Z=G[u],a=0,e=Z.length-1;while(a<=e&&Z[a]<0)a++;while(e>=a&&Z[e]<0)e--;if(a>e)continue;
  for(var i=a;i<=Math.min(e,a+1);i++)if(umriss(Z[i])){var j=i;while(j<=e&&umriss(Z[j]))j++;if(j<=e&&j-i<=3&&Z[j]>=0)for(var k=i;k<j;k++)Z[k]=Z[j];break}
  for(i=e;i>=Math.max(a,e-1);i--)if(umriss(Z[i])){j=i;while(j>=a&&umriss(Z[j]))j--;if(j>=a&&i-j<=3&&Z[j]>=0)for(k=i;k>j;k--)Z[k]=Z[j];break}}return G}
function spanne(Z){var m=Z.length>>1,a=-1;for(var d=0;d<=3&&a<0;d++){if(Z[m-d]>=0)a=m-d;else if(Z[m+d]>=0)a=m+d}if(a<0)return null;var e=a;while(a>0&&Z[a-1]>=0)a--;while(e<Z.length-1&&Z[e+1]>=0)e++;return[a,e]}/* zusammenhängendes Stück um die Achse */
function breite(Z){var n=0;for(var i=0;i<Z.length;i++)if(Z[i]>=0)n++;return n}
function zeileFuellen(Z){var s=spanne(Z);if(!s)return;var l=-1;for(var i=s[0];i<=s[1];i++){if(Z[i]<0)Z[i]=l;else l=Z[i]}}
// Glied: gerade gezogener Streifen (Zeilen ab dem Gelenk), als kantiger Balken um die Knochenachse; alle vier Seiten tragen das Muster
function glied(B,knochen,V,H,y0,kern){var n=V.length,zeile=function(G,u){u=Math.max(0,Math.min(n-1,u));var s=G&&G[u]&&spanne(G[u]);if(!s&&G){for(var d=1;d<n&&!s;d++){if(G[u-d]&&(s=spanne(G[u-d])))u-=d;else if(G[u+d]&&(s=spanne(G[u+d])))u+=d}}return s?[G[u],s[0],s[1]]:null};B.k(knochen);
 // kern: so viele Zeilen ragt ein um einen Punkt schmalerer Kern über das Gelenk hinaus und füllt die Beuge, ohne dass zwei Balken sichtbar ineinanderstecken
 for(var u=-kern;u<n;u++){var a=zeile(V,u);if(!a)continue;var b=zeile(H,u)||a,w=a[2]-a[1]+1,e=0,h0=-Math.floor(w/2),h1=h0+w-1,y=y0-u,
   f=function(q,i){var Z=q[0],c=Z[Math.max(q[1],Math.min(q[2],q[1]+Math.round(i*(q[2]-q[1])/Math.max(1,w-1))))];return c<0?Z[q[1]]:c};
  var rund=false;for(var x=h0+e;x<=h1-e;x++)for(var z=h0+e;z<=h1-e;z++){var c;if(rund&&(x===h0||x===h1)&&(z===h0||z===h1))continue;if(z>=h1-e)c=f(a,x-h0);else if(z<=h0+e)c=f(b,h1-x);else c=f(a,z-h0);B.w(x,y,z,c)}}}
function achse(a,b){var x=b.x-a.x,y=b.y-a.y,l=Math.hypot(x,y)||1;return{x:x/l,y:y/l,l:l}}
function streifen(img,a,b,zeilen,dazu,ab){var r=achse(a,b),l=r.l-(ab||0),G=gitter(img,a.x,a.y,r.x,r.y,zeilen,-8,7,l/zeilen),i,j;if(dazu){var H=gitter(img,a.x+r.x*l,a.y+r.y*l,r.x,r.y,dazu,-8,7,1);for(i=0;i<H.length;i++)G.push(H[i])}
 // festes Fenster: mittlere linke und rechte Kante der Zeilen im Mittelstück; was daneben liegt (das abgewinkelte Nachbarglied), fällt weg
 randWeg(G);var L=[],R=[];for(i=Math.floor(zeilen*.2);i<Math.ceil(zeilen*.8);i++){var s=spanne(G[i]);if(s){L.push(s[0]);R.push(s[1])}}if(L.length){L.sort(function(a,b){return a-b});R.sort(function(a,b){return a-b});var l0=L[L.length>>1],r0=R[R.length>>1];
  for(i=0;i<G.length;i++){var fest=i>=zeilen?2:0;for(j=0;j<G[i].length;j++)if(j<l0-fest||j>r0+fest)G[i][j]=-1}
  // gleich breite Zeilen: der Balken bleibt kantig, Lücken am Rand bekommen die Farbe daneben
  for(i=0;i<zeilen;i++){var Z=G[i],da=-1;for(j=l0;j<=r0;j++)if(Z[j]>=0){da=j;break}if(da<0){var q=G[i-1]||G[i+1];if(q)for(j=l0;j<=r0;j++)Z[j]=q[j];continue}for(j=da-1;j>=l0;j--)Z[j]=Z[j+1];for(j=l0+1;j<=r0;j++)if(Z[j]<0)Z[j]=Z[j-1]}}
 return randWeg(G)}
function kasten(img){var d=img.data,w=img.width,h=img.height,x0=w,x1=-1,y0=h,y1=-1,sx=0,sy=0,n=0;for(var y=0;y<h;y++)for(var x=0;x<w;x++)if(d[(y*w+x)*4+3]>127){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;sx+=x;sy+=y;n++}
 if(!n)return null;var mx=sx/n,my=sy/n,xx=0,xy=0,yy=0;for(y=y0;y<=y1;y++)for(x=x0;x<=x1;x++)if(d[(y*w+x)*4+3]>127){xx+=(x-mx)*(x-mx);xy+=(x-mx)*(y-my);yy+=(y-my)*(y-my)}
 var th=.5*Math.atan2(2*xy,xx-yy);return{x0:x0/K-OX,x1:(x1+1)/K-OX,y0:y0/K-OY,y1:(y1+1)/K-OY,ax:Math.cos(th),ay:Math.sin(th)}}
function weite(img,o,ax,ay){var d=img.data,w=img.width,h=img.height,a=0,b=0;for(var y=0;y<h;y+=2)for(var x=0;x<w;x+=2)if(d[(y*w+x)*4+3]>127){var t=(x/K-OX-o.x)*ax+(y/K-OY-o.y)*ay;if(t>a)a=t;if(t<b)b=t}return[b,a]}
var MIENEN=['ruhig','wuetend','angst','schmerz','schrei','bewusstlos','tot'];
function bauen(T,M,d,nr,saat){var g=mann(M,d,nr,saat),V=abgreifen(M,g,d.team,{}),Hn=abgreifen(M,g,d.team,{hinten:true}),B=new Bau(),A=V.A,AH=Hn.A,u,v,i,c,x,y,z,w,cf,cb;
 // Kopf: Block, vorn das Originalgesicht, hinten die Originalrückseite
 var hx=Math.round(A.head.x),hy=Math.round(A.head.y),kopfG=function(C){return gitter(C.L.head,Math.round(C.A.head.x),Math.round(C.A.head.y)-28,0,1,44,-15,14)},KV=kopfG(V),KH=kopfG(Hn),hw=0,oben=-1,kinn=-1;
 for(u=22;u<=34;u++)hw=Math.max(hw,breite(KV[u]));for(u=0;u<44;u++)if(breite(KV[u])>=.8*hw){if(oben<0)oben=u;kinn=u}
 randWeg(KV);randWeg(KH);var hz=Math.max(4,Math.round(hw/2)-1),hf0=[g.appearance.skin,g.appearance.shade].map(function(h){return parseInt(String(h||'#000000').slice(1,7),16)}),haut=function(c){for(var i=0;i<2;i++){var h=hf0[i];if(Math.abs((c>>16&255)-(h>>16&255))+Math.abs((c>>8&255)-(h>>8&255))+Math.abs((c&255)-(h&255))<70)return true}return false};B.k(KN.kopf);
 for(u=0;u<44;u++){var wr=Math.max(breite(KV[u]),breite(KH[u]));for(v=-15;v<=14;v++){var cf=KV[u][v+15],cb=KH[u][-v-1+15],F=cf>=0,R=cb>=0,z0,z1;if(!F&&!R)continue;
   if(u<oben){var hf=wr>5?1:Math.min(hz,Math.max(1,wr>>1));z0=-hf;z1=hf}else if(u>kinn){if(F&&R){z0=-3;z1=3}else if(F){z0=hz-2;z1=hz}else{z0=-hz;z1=2-hz}}else{z0=R?-hz:0;z1=F?hz:0;if(F&&!R&&haut(cf)){z0=-1;z1=2}/* Ohr: sitzt seitlich in der Mitte, nicht bis nach vorn */}
   for(var z=z0;z<=z1;z++)B.w(v,33-u,z,z>0?(F?cf:cb):(R?cb:cf))}}
 // Rumpf, Gürtel, Rock: vorn und hinten das Original, dazwischen die Randfarben
 var rumpfG=function(C){return randWeg(gitter(C.L.torso,0,-62,0,1,50,-18,17))},TV=rumpfG(V),TH=rumpfG(Hn),dzB=4,dzS=5,dunkel=-1;
 for(u=0;u<50;u++){var y=-62+u,w=breite(TV[u]),dz=Math.max(3,Math.min(6,Math.round(w*.29)));if(y===-34)dzB=dz;if(y===-48)dzS=dz;if(y>=-33)dz=dzB;if(y>=-28)dz=dzB+1;var s0=99,s1=-99;for(v=-18;v<=17;v++)if(TV[u][v+18]>=0||TH[u][-v-1+18]>=0){if(v<s0)s0=v;if(v>s1)s1=v}
  for(v=-18;v<=17;v++){cf=TV[u][v+18];cb=TH[u][-v-1+18];if(cf<0&&cb<0)continue;if(cf<0)cf=cb;if(cb<0)cb=cf;
   if(y<-33){B.k(KN.rumpf);for(z=-dz;z<=dz;z++)B.w(v,-50-y,z,z>0?cf:cb)}
   else if(y<-28){B.k(KN.becken);for(z=-dz;z<=dz;z++)B.w(v,-30-y,z,z>0?cf:cb)}
   else{if(v>=-4&&v<=3){B.k(KN.becken);B.w(v,-30-y,dz-1,cf);B.w(v,-30-y,1-dz,cb)}B.k(v>=0?KN.rockL:KN.rockR);for(z=-dz;z<=dz;z++){c=z===dz?cf:z===-dz?cb:(v===s0||v===s1)?TV[u][Math.max(s0+1,Math.min(s1-1,s0+1+z+dz))+18]:cf;if(c<0)c=cf;B.w(v,-30-y,z,c)}if(y===-24&&(dunkel<0||(cf&255)+(cf>>8&255)+(cf>>16)<(dunkel&255)+(dunkel>>8&255)+(dunkel>>16)))dunkel=cf}}}
 B.k(KN.becken);for(v=-6;v<=5;v++)for(y=-6;y<=1;y++)for(z=1-dzB;z<=dzB-1;z++)if(!B.hat(v,y,z))B.w(v,y,z,dunkel<0?0x3a2b22:dunkel);
 // Arme und Beine: gerade gezogen, kantig
 [['l',KN.oaL,KN.uaL,KN.osL,KN.usL,KN.fuL],['r',KN.oaR,KN.uaR,KN.osR,KN.usR,KN.fuR]].forEach(function(q){var s='r',arm=function(C){var a=C.A.a,im=C.L[s==='l'?'armL':'armR'];if(!im||!a[s+'s']||!a[s+'_el'])return null;var F2=C.L.armLF&&s==='l'?C.L.armLF:im;return[streifen(im,a[s+'s'],a[s+'_el'],11),streifen(F2,a[s+'_el'],a[s+'h'],11,3)]},
   bein=function(C){var a=C.A.a,im=C.L.legs;if(!im||!a[s+'_hp']||!a[s+'_kn'])return null;return[streifen(im,a[s+'_hp'],a[s+'_kn'],16),streifen(im,a[s+'_kn'],a[s+'f'],16,0,3)]},av=arm(V),ah=arm(Hn),bv=bein(V),bh=bein(Hn);
  if(av){glied(B,q[1],av[0],ah&&ah[0],0,2);glied(B,q[2],av[1],ah&&ah[1],0,1)}
  // Schulterpanzer: eigener Kasten an der Schulter, unverdreht aus dem Original; nur die Zeilen, die breiter sind als der Arm
  if(av&&g.enemyGear.armor.rightshoulder){var sp=A.a.rs,sph=AH.a.rs,SG=gitter(V.L.armR,Math.round(sp.x),Math.round(sp.y)-8,0,1,16,-9,8),SGH=sph&&Hn.L.armR?gitter(Hn.L.armR,Math.round(sph.x),Math.round(sph.y)-8,0,1,16,-9,8):null,aw=av[0][5]?breite(av[0][5]):5;randWeg(SG);if(SGH)randWeg(SGH);B.k(KN.rumpf);var sxo=Math.round((q[0]==='l'?9:-9)/V.wide);/* sitzt fest am Rumpf wie im Original, der Arm bewegt sich darunter */
   for(u=0;u<16;u++){var sb=breite(SG[u]);if(sb<aw+3)continue;var a0=99,a1=-99;for(v=-9;v<=8;v++)if(SG[u][v+9]>=0){if(v<a0)a0=v;if(v>a1)a1=v}var mh=(a0+a1)>>1,hs=(a1-a0+1)>>1;
    hs=Math.max(hs,dzS+1);for(v=a0;v<=a1;v++)for(z=-hs;z<=hs;z++){if(Math.abs(sxo+(q[0]==='l'?v-mh:mh-v))<6)continue;/* innen frei: Brust und Rücken bleiben sichtbar */c=z===hs?SG[u][v+9]:z===-hs&&SGH?SGH[u][a1-(v-a0)+9]:(v===a0||v===a1)?SG[u][Math.max(a0,Math.min(a1,a0+z+hs))+9]:SG[u][v+9];if(c<0)c=SG[u][v+9];if(c<0)continue;B.w(sxo+(q[0]==='l'?v-mh:mh-v),6-u,z,c)}}}
  if(bv){glied(B,q[3],bv[0],bh&&bh[0],0,2);glied(B,q[4],bv[1],bh&&bh[1],0,1);
   var f=A.a[q[0]+'f'],fx=Math.round(f.x),fy=Math.round(f.y),FG=gitter(V.L.legs,fx,fy-3,0,1,6,-5,9);B.k(q[5]);for(u=0;u<6;u++)for(v=-5;v<=9;v++){c=FG[u][v+5];if(c<0||umriss(c)&&(v===-5||FG[u][v+4]<0||v===9||FG[u][v+6]<0))continue;for(var x=-2;x<=2;x++)B.w(x,2-u,v,c)}}});
 // Waffe: Griff bei 0, Spitze in +y, Schneide in z
 var WL=V.L.weapon,wk=WL&&kasten(WL),hand=A.main;if(wk&&hand){var e=weite(WL,hand,wk.ax,wk.ay);if(-e[0]>e[1]){wk.ax=-wk.ax;wk.ay=-wk.ay;e=[-e[1],-e[0]]}
  var soll=((root.SIM3D&&root.SIM3D.WAFFEN[d.waffe||'gladius'])||{len:.7}).len/U0,st=Math.max(.6,Math.min(1.6,e[1]/soll)),hinten=Math.ceil(-e[0]/st)+1,zl=hinten+Math.ceil(e[1]/st)+1,
   WG=gitter(WL,hand.x-wk.ax*hinten*st,hand.y-wk.ay*hinten*st,wk.ax,wk.ay,zl,-12,11,st,true),stumpf=d.waffe==='keule'||d.waffe==='hammer';B.k(KN.waffe);
  for(u=0;u<zl;u++){/* der gemalte Umriss an den Rändern bekommt die Farbe daneben, sonst bliebe von Klinge und Schaft fast nur Dunkles */var wz=WG[u],wa=0,we=wz.length-1;while(wa<=we&&wz[wa]<0)wa++;while(we>=wa&&wz[we]<0)we--;if(we-wa>=2){if(finster(wz[wa])&&!finster(wz[wa+1])&&wz[wa+1]>=0)wz[wa]=wz[wa+1];if(finster(wz[we])&&!finster(wz[we-1])&&wz[we-1]>=0)wz[we]=wz[we-1]}w=breite(WG[u]);var t=stumpf?Math.min(w,5):d.waffe==='speer'?(w<=4?w:2):w<=3?w:1,t0=-(t>>1);/* Schaft und Griff kantig, Klinge flach */for(v=-12;v<=11;v++){c=WG[u][v+12];if(c<0)continue;for(x=t0;x<t0+t;x++)B.w(x,u-hinten,v,c)}}}
 // Schild: Mitte bei 0, Vorderseite +z
 var SV=V.L.shield,sk=SV&&kasten(SV),SH=Hn.L.shield,skh=SH&&kasten(SH);if(sk&&d.schild){var bw=Math.round(sk.x1-sk.x0),bh2=Math.round(sk.y1-sk.y0),GV=gitter(SV,Math.round(sk.x0),Math.round(sk.y0),0,1,bh2,0,bw-1),GH=skh?gitter(SH,Math.round(skh.x0),Math.round(skh.y0),0,1,bh2,0,bw-1):null,rund=d.schild!=='scutum';B.k(KN.schild);
  for(u=0;u<bh2;u++)for(v=0;v<bw;v++){cf=GV[u][v];if(cf<0)continue;cb=GH&&GH[u]?GH[u][bw-1-v]:-1;if(cb<0)cb=cf;x=v-(bw>>1);y=(bh2>>1)-u;z=rund?(Math.hypot(x,y)>bw*.36?-1:0):-Math.round(x*x/22);B.w(x,y,z,cf);B.w(x,y,z-1,cb)}}
 var breit={};breit[KN.rumpf]=breit[KN.becken]=breit[KN.rockL]=breit[KN.rockR]=V.wide;var G=B.netz(T,U0*(d.gr||1),breit,hz),ges=G.userData.gesicht,MI={};
 // Mienen: nur die Vorderseite des Kopfs wechselt die Farben
 MIENEN.forEach(function(m){var KG=m==='ruhig'?KV:kopfG(abgreifen(M,g,d.team,{miene:m,nur:'head'})),F=new Float32Array(ges.length),bx=0,by=0,best=-1;
  // der Kopf sitzt je nach Haltung ein, zwei Punkte anders: so verschieben, dass Haar und Haut wieder auf dem ruhigen Kopf liegen
  if(KG!==KV)for(var dy=-4;dy<=4;dy++)for(var dx=-3;dx<=3;dx++){var tr=0;for(var a=4;a<40;a+=2)for(var b=4;b<26;b+=2){var q=KG[a+dy]&&KG[a+dy][b+dx];if(q!==undefined&&q===KV[a][b])tr++}if(tr>best){best=tr;bx=dx;by=dy}}
  for(var i=0;i<ges.length;i+=3){var zl=KG[33-ges[i+2]+by],c=zl?zl[ges[i+1]+15+bx]:-1;if(c===undefined||c<0)c=KV[33-ges[i+2]][ges[i+1]+15];F[i]=(c>>16&255)/255;F[i+1]=(c>>8&255)/255;F[i+2]=(c&255)/255}MI[m]=F});
 G.userData.mienen=MI;G.userData.miene='ruhig';G.userData.g=g;return G}
var LAGER=new Map();
function figur(T,M,d,nr,saat){var key=[saat,nr,d.team,d.stufe,d.waffe,d.schild,d.gr,JSON.stringify(d.ruest||{})].join('|'),alt=LAGER.get(key);if(!alt){var N=bauen(T,M,d,nr,saat);alt={a:{},i:N.index.array,u:N.userData};for(var k in N.attributes)alt.a[k]=N.attributes[k].array;LAGER.set(key,alt);if(LAGER.size>80)LAGER.delete(LAGER.keys().next().value);N.dispose()}
 // jede Figur bekommt eigene Farben (Blut, Mienen), Form und Knochen teilen sich alle Kopien
 var G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(alt.a.position,3));G.setAttribute('normal',new T.BufferAttribute(alt.a.normal,3));G.setAttribute('color',new T.BufferAttribute(new Float32Array(alt.a.color),3));G.setAttribute('skinIndex',new T.BufferAttribute(alt.a.skinIndex,4));G.setAttribute('skinWeight',new T.BufferAttribute(alt.a.skinWeight,4));G.setIndex(new T.BufferAttribute(alt.i,1));
 G.userData={gesicht:alt.u.gesicht,mienen:alt.u.mienen,miene:'ruhig',g:alt.u.g,flaechen:alt.u.flaechen,original:true};return G}
// Miene setzen: nur wenn sie wechselt; Flächen mit Blut (von der Probe umgefärbt) bleiben
function miene(G,m){var D=G.userData;if(!D.mienen||D.miene===m||!D.mienen[m])return;var C=G.attributes.color,a=C.array,alt=D.mienen[D.miene],neu=D.mienen[m],ges=D.gesicht;
 for(var i=0;i<ges.length;i+=3){var o=ges[i]*3;if(Math.abs(a[o]-alt[i])>.004||Math.abs(a[o+1]-alt[i+1])>.004||Math.abs(a[o+2]-alt[i+2])>.004)continue;for(var e=0;e<4;e++){a[o+e*3]=neu[i];a[o+e*3+1]=neu[i+1];a[o+e*3+2]=neu[i+2]}}D.miene=m;C.needsUpdate=true}
root.KAMPF3D=Object.assign(root.KAMPF3D||{},{orig:{mann:mann,abgreifen:abgreifen,punkt:punkt,gitter:gitter,bauen:bauen,figur:figur,zeichne:zeichne,miene:miene,MIENEN:MIENEN,U0:U0,K:K,OX:OX,OY:OY,BW:BW,BH:BH}});
})(typeof window!=='undefined'?window:self);
