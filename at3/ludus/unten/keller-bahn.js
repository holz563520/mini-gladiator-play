// WAS DIE DATEI TUT: Untergrund-Trainingsgelände, Schritt UG4b (UNTERGRUND_FAHRPLAN.md): Hindernisbahn (course), Balken über dem Matsch (beam) und Bänke (benches). self.L4KBAHN, hängt an L4KELLER.
// · Hindernisbahn: ein Rundkurs mit neun Stationen (STATION): Start, pendelnde Sandsäcke, zwei Seile mit Glocke, Holzwand, Wippe, Kriechnetz, zwei Hürden, Falltür unter dem Schild EXIT, Strohkiste.
//   Die Falltür führt unter der Ziellinie hindurch zurück an den Start: niemand kommt je ins Ziel. Jede Station hat Platz für kap Leute; wer fertig ist, wartet, bis die nächste frei ist.
//   Wer an den Säcken schlecht schätzt, wird wirklich getroffen (Lage des Sacks, kein Würfel). Kriechen ist der Kletterstreifen aus UG0, um 90° gedreht.
// · Balken: zwei Paare mit Polsterstangen (Streifen 'balancieren'). Treffer lassen den anderen wackeln, dann fällt er: Spritzer, untertauchen, manchmal kommt erst nur eine Hand mit Daumen nach unten,
//   dann watet er matschig an den Rand und steigt wieder hinauf. Der Matsch (m.matsch) bleibt an ihm, auch auf dem Weg in andere Hallen, und trocknet in etwa einer Minute.
//   Die Tafel zählt wirklich mit.
// · Bänke: fünf Bänke mit 16 Sitzen, Wasserfass mit Schöpfkelle. Bleibt nach dem Aufstehen nur einer am Ende sitzen, kippt die Bank und er landet auf dem Boden.
// · Leute kommen und gehen zu Fuß über das Wegnetz (K.weg). Wer aus einer anderen Halle (UG3a, UG3b, UG4a) kommt, wird dort übernommen, wo er gerade geht, und umgekehrt (holen, uebergeben): nie doppelt im Bild.
// · Kosten: je Figur ein drawImage (matschig: ein kleines Zwischenbild, nur bei neuem Einzelbild neu), Geräte aus kleinen fertigen Bildern, ruhende Geräte mit 1 Bild je Sekunde. Kein Objekt je Bild.
// Texte sprache/unten-keller-bahn-en.json. Notausschalter ?ug4b=0 (auch ?ug4=0, ?ug=0): Hallen bleiben abgesperrt, wer dorthin gehört, übt anderswo.
(function(root){
'use strict';
var KE=root.L4KELLER,U=root.L4U,L4=root.L4,D=root.document;if(!KE||!U||!KE.malen)return;
if(/[?&](ug|ug1|ug4|ug4b)=0\b/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var Z=KE.malen,R=Z.R,hs=Z.hs,STROH=Z.STROH,BRETT=Z.BRETT,teile=KE.teile,O='#33220f',MASS=L4.MASS,P2=Math.PI/2,TX=null,KK=null,uhr=0,nr=0,FPS=30;
var MATSCH=['#35251a','#3d2b1b','#2d2018','#46331f'],NASS=['#2b1d11','#3a2817','#4b351f','#6b4f30'],HOLZ=['#6e4c2a','#94693b','#543a20','#b08a55'];
function T(k){return TX&&TX[k]!=null?TX[k]:k}
var zuletzt={};function aus(k){var a=T(k);if(!Array.isArray(a))return a;var i=hs(nr++,k.length,411)*a.length|0;if(i===zuletzt[k])i=(i+1)%a.length;zuletzt[k]=i;return a[i]}
function zf(){return hs(nr++,11,412)}      // nur fürs Bild, kein Spielzufall
function LU(){return root.L4LEUTE||null}
function neu(w,h){var c=U.leinwand(w,h),g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]}
function klemm(x,a,b){return x<a?a:x>b?b:x}
var C=KE.rect('course'),B=KE.rect('beam'),Q=KE.rect('benches');
function gangY(id){var k=KE.NETZ.knoten.filter(function(q){return q.id==='m-'+id})[0];return k.gy||k.y}
var GC=gangY('course'),GB=gangY('beam'),GQ=gangY('benches');
var redePause=0;function sage(m,k,immer){if(!m.sicht||redePause>0&&!immer)return;redePause=7+zf()*6;KE.sage(m.f.x,m.f.yy-MASS-12-m.hoch,aus(k),2.7,KE.kopfVon(m))}
function wirf(b,a,x,y,boden,n,ri,st){if(teile.zahl()>36)n=Math.max(1,n>>1);teile.wirf({bereich:b,art:a,x:x,y:y,boden:boden,n:n,richtung:ri||0,staerke:st||.6})}
function balken(g,x,y,w,h,f){R(g,x,y,w,h,O);R(g,x+1,y+1,w-2,h-2,f||HOLZ[0]);if(w>h){R(g,x+1,y+1,w-2,1,HOLZ[1]);R(g,x+1,y+h-2,w-2,1,HOLZ[2])}else{R(g,x+1,y+1,1,h-2,HOLZ[1]);R(g,x+w-2,y+1,1,h-2,HOLZ[2])}}
function schraeg(g,x0,y0,x1,y1,d){var n=Math.abs(y1-y0);for(var i=0;i<=n;i++){var x=Math.round(x0+(x1-x0)*i/n),y=y0+(y1>y0?i:-i);R(g,x-1,y,d+2,1,O);R(g,x,y,d,1,HOLZ[0]);R(g,x,y,1,1,HOLZ[1])}}

// ══════ Lage ══════
var Y1=848,Y2=900,SACK=[218,246],SEIL=[294,322],WAND=[352,372,36],WIPPE=[430,36],NETZ=[362,458],HUERDE=[334,304],FALLE=[222,900],KISTE=[150,890],ZIEL=188;
var BALKEN=[[700,852],[700,900]],BLANG=66,BHOCH=20,MCX=700,MCY=876,MRX=95,MRY=52,RAND=[612,788];
var BANK=[[1274,838,74,3],[1352,838,74,3],[1274,884,74,3],[1352,884,74,3],[1282,972,100,4]],SITZE=[];
BANK.forEach(function(b,j){for(var i=0;i<b[3];i++)SITZE.push([Math.round(b[0]+12+i*(b[2]-24)/(b[3]-1)),b[1],j,i])});
var FASS=[1412,922],TRINK=[1389,925];
function imMatsch(x,y){var a=(x-MCX)/MRX,b=(y-MCY)/MRY;return a*a+b*b<.92}

// ══════ Boden (einmal gebacken) ══════
function grundBahn(g,r,b){Z.flaeche(g,136,824,502,872,401,['#5b4d38','#655640','#51442f'],Z.kasten(136,824,366,48),b);Z.flaeche(g,176,880,502,918,402,['#5b4d38','#6b5b43','#51442f'],Z.kasten(176,880,326,38),b);Z.flaeche(g,462,836,504,912,403,['#5b4d38','#655640'],Z.kasten(462,836,42,76),b);
 var i,j;for(i=0;i<64;i++){var u=hs(i,1,404),unten=i&1;R(g,Math.round(180+u*300),(unten?Y2:Y1)-5+(hs(i,2,404)*9|0),5,2,'rgba(30,20,12,.3)')}      // Trampelpfad
 Z.linie(g,176,828,176,868,Z.KREIDE,3,1);Z.schrift(g,'START',172,829,9,Z.KREIDE,'right');
 for(i=0;i<8;i++)for(j=0;j<3;j++)R(g,ZIEL-7+j*5,882+i*5,5,5,(i+j)&1?'#cfc9ba':'#2c2520');
 R(g,ZIEL-9,882,20,2,'rgba(225,225,220,.25)');for(i=0;i<9;i++)R(g,ZIEL-7+(i*5)%15,884+i*4,3,1,'rgba(120,105,85,.6)');      // Staub: hier lief nie jemand
 Z.fleck(g,SACK[0]+6,Y1+12,6,3,Z.BLUT);Z.fleck(g,HUERDE[1]-16,Y2+6,5,5,Z.BLUT);[[270,876],[404,878],[480,924]].forEach(function(p,i){R(g,p[0],p[1],2,3,'#efe6cf');R(g,p[0]+9,p[1]+3,5,1,'#8a5a30')});
 for(i=0;i<40;i++)R(g,122+(hs(i,1,405)*58|0),880+(hs(i,2,405)*28|0),4+(i&3),1,STROH[i%4])}
function grundBalken(g,r,b){Z.flaeche(g,MCX-MRX-8,MCY-MRY-6,MCX+MRX+8,MCY+MRY+6,111,['#2a1d12','#332315'],Z.oval(MCX,MCY,MRX+7,MRY+5),b);Z.flaeche(g,MCX-MRX,MCY-MRY,MCX+MRX,MCY+MRY,112,MATSCH,Z.oval(MCX,MCY,MRX,MRY),b);
 var i;for(i=0;i<26;i++){var a=hs(i,1,421)*6.28,q=Math.sqrt(hs(i,2,421))*.85,x=Math.round(MCX+Math.cos(a)*q*MRX),y=Math.round(MCY+Math.sin(a)*q*MRY),w=5+(hs(i,3,421)*12|0);R(g,x-w,y,2*w,1,i%3?'#2b1d11':'#7c6040');if(i%3===0)R(g,x-w+3,y-1,w,1,'#9a7b55')}      // nasser Glanz
 for(i=0;i<30;i++){a=hs(i,4,421)*6.28;x=Math.round(MCX+Math.cos(a)*(MRX+6+hs(i,5,421)*14));y=Math.round(MCY+Math.sin(a)*(MRY+3+hs(i,6,421)*9));R(g,x,y,2+(i&3),2,NASS[i%3])}
 for(i=0;i<9;i++)R(g,586-(i%3)*7,928+i*5,6,3,NASS[(i&1)+1]);      // matschige Fußspuren zum Gang
 // getrocknete Abdrücke mit Namensschild (Südrand)
 [582,654,726].forEach(function(x,i){Z.flaeche(g,x-30,952,x+30,976,430+i,['#4b3722','#553f28'],Z.oval(x,964,30,12),b);g.save();g.translate(x,964);g.scale(.8,.55);Z.umriss(g,0,0,'#2a1b10',i===1);g.restore();var t=T('abdruck')[i]||'',w=t.length*5+8;R(g,x-(w>>1),978,w,11,'#2a1a0e');R(g,x-(w>>1)+1,979,w-2,9,'#b9934a');R(g,x-(w>>1)+1,979,w-2,1,'#e0c08a');Z.schrift(g,t,x,979,9,'#24140a','center')})}
function grundBaenke(g,r,b){Z.flaeche(g,1264,822,1432,900,131,['#7d6a3e','#8a7646','#6f5d35'],Z.kasten(1264,822,168,78),b);Z.flaeche(g,1272,954,1394,984,132,['#7d6a3e','#8a7646','#6f5d35'],Z.kasten(1272,954,122,30),b);
 for(var i=0;i<70;i++)R(g,1268+(hs(i,1,132)*156|0),826+(hs(i,2,132)*70|0),4+(i&3),1,STROH[i%4]);
 Z.fleck(g,FASS[0]+2,FASS[1]+5,11,7,'#26303a');Z.fleck(g,FASS[0]-2,FASS[1]+4,6,8,'#3b4a56');Z.fleck(g,1262,956,8,6,'#a89c7c');Z.fleck(g,1266,957,4,7,'#c2b694');      // Pfütze; Brei, oder auch Brei
 Z.fleck(g,1330,862,5,2,Z.BLUT);for(i=0;i<9;i++){R(g,1300+i*9,908+(i&1)*4,5,2,'rgba(0,0,0,.25)');if(i&1)R(g,1304+i*9,904,2,2,'rgba(0,0,0,.35)')}}      // Fußspuren mit Krückenpunkt

// ══════ Figuren ══════
var M={},RUN=[];
function mann(e){var m=M[e.id];if(m){m.e=e;return m}
 var f=U.figur({id:'ug4b-m-'+e.id,name:e.name,bild:e.bild,x:-9999,fy:-9999}),alt=f.male;
 m=M[e.id]={id:e.id,e:e,f:f,x:-9999,y:-9999,z:'fort',hier:null,soll:null,weg:null,wi:0,lauf:0,links:false,hoch:0,tief:0,rot:0,rotz:0,rate:12,pf:0,sitz:0,sand:false,sp:false,vor:0,dx:0,matsch:0,zm:0,mc:null,mk:'',s:-1,ph:0,t:0,bi:0,bz:0,sicht:false,spaet:0,spruch:hs(e.id,1,413),eile:84+hs(e.id,3,414)*30,l:{tempo:1,streifen:{n:12,treffer:6}},sl:0};
 f.pid=e.id;f.tippen=null;f.aus=true;f.yy=-9999;
 f.male=function(g,t){if(f.aus)return;var b=f.b;if(!b||!b.bild){var fy=f.fy;f.fy=f.yy-m.hoch;alt(g);f.fy=fy;return}
  var k=b.k||1,w=b.cw,h=b.ch,im=b.bild,sx=f.col*w,sy=f.row*h,x=f.x,y=f.yy-m.hoch;
  if(m.matsch>.04){im=dreckig(m,b);sx=sy=0}
  if(m.sitz>.05){var hu=Math.round(17/k),s=Math.round(hu*k*(m.sand?.8:.6)*m.sitz),o=Math.floor(b.ay)-hu,x0=x-b.ax*k,y0=y-b.ay*k;g.drawImage(im,sx,sy,w,o,x0,y0+s,w*k,o*k);g.drawImage(im,sx,sy+o,w,h-o,x0,y0+o*k+s,w*k,(h-o)*k-s)}
  else if(Math.abs(m.rot)>.015||m.sp){var ri=m.links&&!m.sp?-1:1,u=Math.min(1,Math.abs(m.rot)/P2),mi=m.pf*24;g.save();g.translate(x,y-mi+u*m.pf*15);if(m.sp)g.scale(-1,1);g.rotate(m.rot*ri);g.drawImage(im,sx,sy,w,h,-b.ax*k,-b.ay*k+mi,w*k,h*k);g.restore()}      // pf 0: kippt um die Füße, 1: liegt
  else if(m.tief>0){var sh=Math.min(h,Math.floor((b.ay*k-m.tief+1)/k));if(sh>0){g.drawImage(im,sx,sy,w,sh,x-b.ax*k,y-b.ay*k+m.tief,w*k,sh*k);if(m.watet)for(var j=0;j<3;j++){var q=10+((t*9+j*5)%15|0);R(g,x-q,f.yy-1+(j&1)*2,2*q,1,j?'rgba(138,108,73,.5)':'#2b1d11')}}}
  else g.drawImage(im,sx,sy,w,h,x-b.ax*k,y-b.ay*k,w*k,h*k);
  if(m.schlaeft)for(j=0;j<3;j++){var v=(t*.5+j/3)%1;R(g,x+8+Math.round(v*9),y-44-Math.round(v*12),3+j,1,'#e8e2d2');R(g,x+9+Math.round(v*9),y-43-Math.round(v*12),1,1,'#e8e2d2');R(g,x+8+Math.round(v*9),y-42-Math.round(v*12),3+j,1,'#e8e2d2')}};
 f.antippen=function(){var h=m.e.hp==null?100:Math.round(m.e.hp),k=m.z==='weg'?(m.soll?'geht':'raus'):m.matsch>.5?'matschig':m.hier==='course'?'bahn':m.hier==='beam'?'balken':'bank',a=T(k),s=Array.isArray(a)?a[m.spruch*a.length|0]:a;U.hinweis(m.e.name+' '+s+' '+T('gesund').replace('{n}',h)+'.')};
 return m}
// Matschig: ein kleines Zwischenbild je Figur, neu nur bei neuem Einzelbild; Flecken sitzen fest am Körper und werden beim Trocknen weniger und heller
function dreckig(m,b){var f=m.f,st=Math.ceil(m.matsch*6),k=f.col+'.'+f.row+'.'+st+'.'+(b._nr||(b._nr=++nr));if(!m.mc){m.mc=D.createElement('canvas');m.mc.width=m.mc.height=1}if(m.mk===k)return m.mc;m.mk=k;if(m.mc.width<b.cw||m.mc.height<b.ch){m.mc.width=Math.max(m.mc.width,b.cw);m.mc.height=Math.max(m.mc.height,b.ch)}
 var g=m.mc.getContext('2d'),q=b.k||1,n=st*15,i;g.globalCompositeOperation='source-over';g.clearRect(0,0,m.mc.width,m.mc.height);g.drawImage(b.bild,f.col*b.cw,f.row*b.ch,b.cw,b.ch,0,0,b.cw,b.ch);g.globalCompositeOperation='source-atop';
 if(st>4){g.fillStyle='rgba(122,90,54,.42)';g.fillRect(0,0,b.cw,b.ch)}
 for(i=0;i<n;i++){var u=hs(i,m.id,415),v=hs(i,m.id,416),w=2+(hs(i,m.id,417)*5|0);v=1-v*v*(st>3?1:.75);g.fillStyle=(st>3?['#6b4e2f','#8a6840','#a17d50','#573d24']:['#7a5c3a','#8f6f48','#a5855c','#6a4d30'])[i&3];g.fillRect(Math.round(b.ax+(u-.5)*34/q),Math.round(b.ay-(1-v)*50/q-1),Math.max(1,w/q|0),Math.max(1,(2+(i&1))/q|0))}
 g.globalCompositeOperation='source-over';return m.mc}
function grundbild(m){return LU()&&LU().bild(m.id)||null}
function stand(m,col){m.f.b=grundbild(m);m.f.col=col;m.f.row=m.links?1:0;m.sp=false}
function ruht(m){var h=Math.floor(uhr/1.7+m.spruch*9),c=hs(m.id,h,418);stand(m,c<.2?10:c<.36?11:8)}
function uebung(m,u,ri){var b=LU()&&LU().uebung?LU().uebung(m.id,u,ri):null;return b&&b.bild&&b.n===12?b:null}
// Streifen mit eigenem Takt weiterlaufen lassen; fehlt er noch, der Grundstreifen
function spiel(m,u,ri,dt,tempo,spiegel){var b=uebung(m,u,ri);if(!b){stand(m,m.lauf/5&7);return false}m.bz+=dt*1000*tempo;while(m.bz>b.dauer[m.bi]){m.bz-=b.dauer[m.bi];m.bi=(m.bi+1)%12}m.f.b=b;m.f.col=m.bi;m.f.row=0;m.sp=!!spiegel;return true}
function zeig(m,dt){var f=m.f,b;m.rot+=(m.rotz-m.rot)*Math.min(1,dt*m.rate);if(Math.abs(m.rotz-m.rot)<.01)m.rot=m.rotz;f.aus=!!m.weg_;m.sicht=!f.aus;f.x=Math.round(m.x+m.dx);f.yy=Math.round(m.y);f.y=f.yy;f.fy=m.y+m.vor;b=f.b;
 if(b&&b.bild){var k=b.k||1,bw=Math.ceil(Math.max(b.ax,b.cw-b.ax)*k)+3,bh=Math.ceil(b.ay*k)+m.hoch+6+Math.abs(m.vor);if(Math.abs(m.rot)>.015||m.sp){bw=Math.max(bw,Math.ceil(b.ay*k)+6);bh+=10;f.unten=30}else f.unten=10;if(m.schlaeft)bw=Math.max(bw,28),bh+=12;f.bw=bw;f.bh=bh}
 if(m.matsch>0&&!m.watet){m.zm-=dt;m.matsch=Math.max(0,m.matsch-dt/62);if(m.zm<=0&&m.sicht&&m.matsch>.45){m.zm=.5+zf();var ha=halleVon(m.x,m.y);if(ha)wirf(ha,'spritzer',m.x,m.y-12,m.y,1,0,.15)}}}
function halleVon(x,y){var I=['course','beam','benches'];for(var i=0;i<3;i++){var r=KE.rect(I[i]);if(x>=r.x&&x<=r.x+r.w&&y>=r.y-20&&y<=r.y+r.h)return I[i]}return null}
function ruecksetzen(m){m.hoch=m.tief=m.rot=m.rotz=m.sitz=m.vor=m.dx=m.pf=0;m.sand=m.sp=m.watet=m.weg_=m.schlaeft=false;m.rate=12;m.s=-1;m.ph=0;m.t=0}
function park(m){ruecksetzen(m);m.f.aus=true;m.sicht=false;m.z='fort';m.hier=null;m.weg=null;m.matsch=0;if(m.mc){m.mc.width=m.mc.height=1;m.mk=''}m.x=m.y=m.f.x=m.f.y=m.f.fy=m.f.yy=-9999;if(LU()&&LU().uebungFrei)LU().uebungFrei(m.id)}
// Schritt auf (x, y) zu, true = da
function hin(m,x,y,v,dt,blick){var dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy),w=v*dt;if(blick!=null)m.links=!!blick;else if(Math.abs(dx)>2)m.links=dx<0;if(d<=w){m.x=x;m.y=y;m.lauf+=d;return true}m.x+=dx/d*w;m.y+=dy/d*w;m.lauf+=w;stand(m,Math.floor(m.lauf/5)&7);return false}
function staub(b,x,y,n,ri){wirf(b,'staub',x,y-2,y,n,ri)}

// ══════ Wege zwischen den Hallen ══════
// Vom Platz zum Gang der Halle (umgekehrt gelesen: vom Gang zum Platz)
function zumGang(x,y){var h=halleVon(x,y);if(h==='course'){if(y>=886)return[[x,GC]];var sx=x<300?130:492;return[[x,873],[sx,873],[sx,GC]]}
 if(h==='beam'){var s=x<MCX?RAND[0]-6:RAND[1]+4;return y>GB-14?[[x,GB]]:[[s,y],[s,GB]]}
 if(h==='benches'){if(y>GQ+12){var se=x<1332?1274:1390;return[[x,y],[se,y],[se,GQ]]}if(y>865)return[[x,y+13],[x,GQ]];var q=x<1350?1262:1432;return[[x,y+13],[q,y+13],[q,GQ]]}
 // andere Hallen: senkrecht auf den nächsten Gang
 var best=null;KE.NETZ.knoten.forEach(function(k){if(k.id.slice(0,2)!=='m-')return;var r=KE.rect(k.id.slice(2));if(x>=r.x-30&&x<=r.x+r.w+30&&y>=r.y-100&&y<=r.y+r.h)best=k});return best?[[x,best.y]]:[]}
function strecke(ax,ay,bx,by){var a=ay<160&&ax<170?[]:zumGang(ax,ay),b=by<160&&bx<170?[]:zumGang(bx,by),p=a.length?a[a.length-1]:[ax,ay],q=b.length?b[b.length-1]:[bx,by],w=KK.weg({x:p[0],y:p[1]},{x:q[0],y:q[1]})||[];w=w.map(function(k){return[k.x,k.y]});
 // Umweg am Anfang und Ende wegnehmen: der nächste Knoten liegt manchmal hinter einem
 function kurz(l){while(l.length>2&&Math.abs(l[0][1]-l[2][1])<24&&Math.abs(l[0][1]-l[1][1])<24&&(l[1][0]-l[0][0])*(l[2][0]-l[1][0])<=0)l.splice(1,1);return l}
 w=kurz(w);w.reverse();w=kurz(w);w.reverse();return a.concat(w.slice(1,-1),b.slice().reverse(),[[bx,by]])}
function geh(m,x,y,dann){m.weg=strecke(m.x,m.y,x,y);m.wi=0;m.dann=dann;m.z='weg';var l=0,p=[m.x,m.y];m.weg.forEach(function(q){l+=Math.hypot(q[0]-p[0],q[1]-p[1]);p=q});m.tempoWeg=m.eile*(m.e.hp!=null&&m.e.hp<70?.72:l>800?1.5:1)}
function laufe(m,dt){if(m.spaet>0){m.spaet-=dt;if(m.spaet>0)return;holen(m)}var w=m.weg[m.wi];if(hin(m,w[0],w[1],m.tempoWeg,dt)){m.wi++;if(m.wi>=m.weg.length){m.weg=null;var f=m.dann;m.dann=null;f()}}
 if(m.z==='weg'){m.dx=0;m.hoch=m.e.hp<70&&(Math.floor(m.lauf/5)&7)>4?1:0;zeig(m,dt)}}
// Wer gerade aus einer anderen Halle kommt, wird dort übernommen, wo er läuft
function kraft(id){return root.L4KKRAFT?root.L4KKRAFT.leute()[id]:null}      // UG4a: Kraftkammer, Schildreihe, Faustkeller
function fremd(id){var G=root.L4KGRUBE,a=G&&G.leute()[id],S=root.L4KSCHUSS&&root.L4KSCHUSS.stand(),i;if(a&&a.sicht&&a.weg&&a.z==='raus')return{x:a.x,y:a.y,weg:function(){a.weg=null;a.f.aus=true;a.sicht=false;a.z='fort';a.x=a.y=a.f.x=a.f.y=a.f.fy=a.f.yy=-9999}};
 var q=kraft(id);if(q&&q.sicht&&!q.f.aus&&q.weg&&q.z==='raus')return{x:q.x,y:q.y,weg:function(){q.weg=null;q.dann=null;q.f.aus=true;q.sicht=false;q.halle=null;q.z='fort';q.x=q.y=q.f.x=q.f.y=q.f.fy=q.f.yy=-9999}};
 if(S)for(i=0;i<S.leute.length;i++){var s=S.leute[i];if(s.geht&&!s.fort&&s.w.id===id)return{x:s.f.x,y:s.f.fy,weg:function(){s.fort=true}}}return null}
function holen(m){var q=fremd(m.id),z=m.weg[m.weg.length-1],d=m.dann;if(!q)return;m.x=q.x;m.y=q.y;q.weg();geh(m,z[0],z[1],d)}
// Wer in eine andere Halle geht, für den wartet dort sein zweites Ich unsichtbar, bis er ankommt
function drueben(id){var G=root.L4KGRUBE,a=G&&G.leute()[id],S=root.L4KSCHUSS&&root.L4KSCHUSS.stand(),i;if(a&&a.weg&&a.z!=='raus'&&a.z!=='fort')return{a:a};var k=kraft(id);if(k&&k.weg&&k.halle&&k.z!=='raus')return{a:k,kraft:true};if(S)for(i=0;i<S.leute.length;i++)if(S.leute[i].w.id===id&&S.leute[i].kommt===true)return{s:S.leute[i]};return null}
function anhalten(m){var q=drueben(m.id);if(q){if(q.a){if(q.a.f.aus)q.a.spaet=1e9}else if(!q.s.f.aus_){q.s.spaet=1e9;q.s.f.aus=true;q.s.f.aus_=true}}}
function uebergeben(m){var q=drueben(m.id);if(!q)return;if(q.s){q.s.spaet=0;q.s.f.aus=false;q.s.f.aus_=false;return}var a=q.a,z=a.weg[a.weg.length-1];a.spaet=0;if(q.kraft){if(m.sicht){a.x=m.x;a.y=m.y;a.wo=null;a.weg=root.L4KKRAFT.pfad(null,m.x,m.y,a.halle,z[0],z[1]);a.wi=0}}else if(m.sicht&&m.y<700){a.x=m.x;a.y=m.y;a.weg=root.L4KGRUBE.pfad(m.x,m.y,z[0],z[1]);a.wi=0}}
var TOR={pit:[590,null],dummies:[590,null],range:[814,null],strength:[226,null],wall:[1080,null],fists:[846,null]};
function hinaus(m){var b=m.wohin,t=b&&TOR[b];m.hier=null;if(t){var g=gangY(b==='dummies'?'pit':b);if(b==='range')t=[814,KE.rect('range').y+145];geh(m,t[0],t[1]||g,function(){uebergeben(m);park(m)})}else geh(m,128,100,function(){uebergeben(m);park(m)});m.soll=null}

// ══════ Verteilen ══════
function sichtbar(id){var r=KE.rect(id),a=KK.welt(0,0),c=KK.kamera(),b=KK.welt(c.cw,c.ch);return r.x<b.x&&r.x+r.w>a.x&&r.y-KE.WAND<b.y&&r.y+r.h>a.y}
var LISTE=null,MEIN=['course','beam','benches'];
function zuteilen(K,o){var alle=o&&o.alle;if(!alle||LISTE===alle)return;LISTE=alle;var da={},wo={},war={},k,b;
 for(b in alle)if(Array.isArray(alle[b]))alle[b].forEach(function(e){wo[e.id]=b});if(o.vorher)for(b in o.vorher)if(Array.isArray(o.vorher[b]))o.vorher[b].forEach(function(e){war[e.id]=b});
 MEIN.forEach(function(b){(alle[b]||[]).forEach(function(e){if(e.platz>=0)da[e.id]=e})});
 for(k in M){var m=M[k],e=da[k];if(m.z==='fort')continue;if(e){if(m.soll&&m.soll.bereich===e.bereich&&m.soll.platz===e.platz){m.e=m.soll=e;continue}}
  m.wohin=e?null:wo[k]||null;
  if(!e){m.soll=null;if(o.sofort||!gesehen(m)){loese(m);uebergeben(m);park(m)}else if(m.z==='weg'&&!m.hier)hinaus(m);continue}
  m.e=e;m.soll=e;if(o.sofort||!gesehen(m)&&!sichtbar(e.bereich)){loese(m);hinstellen(m)}else if(m.z==='weg')antreten(m)}
 for(k in da){if(M[k]&&M[k].z!=='fort')continue;e=da[k];m=mann(e);m.soll=e;m.wohin=null;ruecksetzen(m);
  if(o.sofort||!sichtbar(e.bereich)){hinstellen(m);continue}
  if(war[k]){var bo=e.bereich==='course'?94:e.bereich==='beam'?590:1230;m.x=bo;m.y=C.y-80}else{m.x=128;m.y=100-hs(+k,5,419)*8}      // kam er von unten irgendwo außer Sicht: durch den Bogen, sonst die Treppe herab
  m.spaet=.15+hs(+k,6,420)*2.2;antreten(m)}}
function gesehen(m){if(!m.sicht)return false;var a=KK.welt(0,0),c=KK.kamera(),b=KK.welt(c.cw,c.ch);return m.x>a.x-40&&m.x<b.x+40&&m.y>a.y-10&&m.y-60<b.y}
function loese(m){SE.forEach(function(s){if(s.wer===m)s.wer=null});if(WI&&WI.wer===m)WI.wer=null;if(NE&&NE.zerrt===m)NE.zerrt=null;if(m.hier==='benches'&&FA&&FA.wer===m)FA.wer=null;if(m.paar){m.paar.m[m.seite]=null;m.paar=null}m.hier=null;m.s=-1}
function antreten(m){var e=m.soll,p=e.bereich==='course'?[138,866]:e.bereich==='beam'?[RAND[e.platz&1],BALKEN[e.platz>>1][1]+4]:[SITZE[e.platz][0],SITZE[e.platz][1]+(e.platz>11?8:12)];geh(m,p[0],p[1],function(){ankommen(m)})}
function ankommen(m){var e=m.soll;if(!e){hinaus(m);return}ruecksetzen(m);m.hier=e.bereich;m.z='da';m.platz=e.platz;m.nr=++nr;
 if(m.hier==='course'){m.s=0;m.kommt=uhr}else if(m.hier==='beam')aufBalken(m,'steigt');else{m.ph='setzt';m.t=0}}
var ANFANG=[1,5,2,7,4,0,3,6];
function hinstellen(m){var e=m.soll;ruecksetzen(m);m.spaet=0;m.weg=null;m.sicht=true;ankommen(m);
 if(m.hier==='course'){var s=ANFANG[e.platz&7];m.s=s;var p=STATION[s].da;m.x=p[0];m.y=p[1];m.links=s>4;m.kommt=uhr-e.platz}
 else if(m.hier==='beam'){m.z2='oben';m.x=BALKEN[e.platz>>1][0]+(e.platz&1?26:-26);m.y=BALKEN[e.platz>>1][1];m.hoch=BHOCH}
 else{var q=SITZE[e.platz];m.x=q[0];m.y=q[1]+.5;m.ph='sitzt';m.t=3+zf()*16}}
// Bricht an einer Stelle ab, an der es passt: true = geht jetzt
function wegVonHier(m){if(m.soll&&m.soll.bereich===m.hier&&m.soll.platz===m.platz)return false;loese(m);m.hoch=m.tief=0;m.sitz=0;m.rotz=m.rot=0;m.watet=false;if(m.soll)antreten(m);else hinaus(m);return true}

// ══════ Hindernisbahn ══════
var SA=[],SE=[],WI=null,NE=null,FT=null,KI=null;
function faellt(m,ri,t){m.rate=13;m.pf=1;m.rotz=ri*P2;m.liegt=t||1}
function liegt(m,dt){if(!(m.liegt>0))return false;m.liegt-=dt;stand(m,m.liegt<.35?9:8);if(m.liegt<.3)m.rotz=0;if(m.liegt<=0){m.rot=m.rotz=0;m.pf=0;m.liegt=0}return true}
function steht(s,m){for(var i=0;i<RUN.length;i++)if(RUN[i]!==m&&RUN[i].s===s&&RUN[i].fertig)return true;return false}      // einer ist schon fertig und wartet am Ausgang der Station
function zahl(s){var n=0;for(var i=0;i<RUN.length;i++)if(RUN[i].s===s)n++;return n}
function frei(s){if(zahl(s)>=STATION[s].kap)return false;if(s===5)for(var i=0;i<RUN.length;i++)if(RUN[i].s===5&&RUN[i].x>NETZ[0]+42)return false;return true}
var STATION=[
 {n:'start',kap:99,da:[160,846],tu:function(m,dt){var r=0;for(var i=0;i<RUN.length;i++)if(RUN[i].s===0&&RUN[i].kommt<m.kommt)r++;var p=[[164,846],[146,850],[134,862],[130,880]][Math.min(3,r)],y=p[1]+(r>3?(r-3)*9:0);if(hin(m,p[0],y,60,dt)){m.links=false;ruht(m);m.t+=dt;return r===0&&m.t>.5}return false}},
 {n:'sack',kap:1,da:[192,Y1],tu:function(m,dt){if(m.ph===0){if(hin(m,194,Y1,62,dt)){m.ph=1;m.t=0;m.mut=zf()<.34}}
   else if(m.ph===1){m.t+=dt;m.links=false;stand(m,(m.t*5|0)&1?8:0);m.sitz=.15;var gut=SA.every(function(s,i){return Math.abs(s.tiefe(i?.52:.24))>9});if(m.mut&&m.t>.5||gut&&m.t>.4||m.t>3.5){m.ph=2;m.sitz=0;m.hit=0}}
   else{if(liegt(m,dt))return false;if(!m.hit)for(var i=0;i<2;i++){var s=SA[i],d=s.tiefe(0);if(Math.abs(d)<7&&Math.abs(m.x-SACK[i])<8){m.hit=1;var v=s.tempo()>0?1:-1;s.ruck=.5;faellt(m,v>0?-1:1,1.15);m.y=Y1+v*7;staub('course',m.x,m.y,4);wirf('course','splitter',m.x,Y1-32,Y1+4,2,v);sage(m,'sack');return false}}
    if(hin(m,272,Y1,96,dt))return true}return false}},
 {n:'seil',kap:2,da:[280,Y1+7],tu:function(m,dt){var i,s;if(m.ph===0){for(i=1;i>=0;i--){s=SE[i];if(!s.wer||s.wer===m){s.wer=m;m.seil=i;break}}m.ph=1}s=SE[m.seil];var x=SEIL[m.seil]-8;
   if(m.ph===1){if(m.y<Y1+6&&Math.abs(m.x-x)>4){hin(m,m.x+3,Y1+7,56,dt);return false}if(Math.abs(m.x-x)>1){hin(m,x,Y1+7,56,dt);return false}if(hin(m,x,Y1,40,dt)){m.ph=2;m.links=false;m.t=0;s.ruck=.5}}
   else if(m.ph===2){spiel(m,'klettern',0,dt,1.1);m.hoch+=dt*(13+7*Math.sin(m.bi*1.05));if(m.hoch>=33){m.hoch=33;m.ph=3;m.faul=zf()<.3;m.t=m.faul?2.6:.55;s.laeute();if(m.faul)sage(m,'seil')}}
   else if(m.ph===3){m.t-=dt;spiel(m,'klettern',0,m.faul?dt*.25:0,1);m.rotz=m.faul?Math.sin(uhr*2.4)*.09:0;if(m.t<=0){m.ph=4;m.rotz=0;m.v=0}}
   else if(m.ph===4){m.v+=190*dt;m.hoch-=m.v*dt;spiel(m,'klettern',0,0,1);m.rot=m.rotz=0;if(m.hoch<=0){m.hoch=0;m.ph=5;m.t=.28;staub('course',m.x,Y1,3);s.wer=null;s.ruck=.7}}
   else if(m.ph===5){m.t-=dt;stand(m,8);m.sitz=m.t>0?.5:0;if(m.t<=0){if(steht(2,m))ruht(m);else m.ph=6}}
   else if(m.y<Y1+6)hin(m,m.x+2,Y1+7,56,dt);else return hin(m,336,Y1+7,60,dt);return false}},
 {n:'wand',kap:1,da:[338,Y1],tu:function(m,dt){var x=WAND[0]-9;if(m.ph===0){if(hin(m,x,Y1,60,dt)){m.ph=1;m.links=false;m.aus_=zf()<.28}}
   else if(m.ph===1){spiel(m,'klettern',0,dt,1.5);m.hoch+=dt*25;if(m.aus_&&m.hoch>25){m.ph=8;m.v=10;m.aus_=false}else if(m.hoch>=WAND[2]-2){m.ph=2;m.t=0}}
   else if(m.ph===8){m.v+=260*dt;m.hoch-=m.v*dt;spiel(m,'klettern',0,0,1);if(m.hoch<=0){m.hoch=0;m.ph=9;m.t=.9;staub('course',x,Y1,4);wirf('course','splitter',x+8,Y1-20,Y1+5,2,-1);sage(m,'wand')}}
   else if(m.ph===9){m.t-=dt;stand(m,m.t>.45?11:8);m.sand=true;m.sitz=m.t>.25?1:0;if(m.t<=0){m.sitz=0;m.sand=false;m.ph=1}}
   else if(m.ph===2){m.t+=dt;var u=Math.min(1,m.t/.3);m.x=x+(361-x)*u;m.hoch=WAND[2]-2+2*u;stand(m,9);if(m.t>.75)m.ph=3,m.t=0}
   else if(m.ph===3){m.t+=dt;u=Math.min(1,m.t/.46);m.x=361+27*u;m.hoch=WAND[2]*(1-u*u)+10*Math.sin(u*Math.PI)*(1-u);stand(m,2);m.rotz=-.12;if(u>=1){m.ph=4;m.t=.3;m.hoch=0;m.rotz=0;staub('course',m.x,Y1,5)}}
   else{m.t-=dt;stand(m,8);m.sitz=m.t>0?.75:0;return m.t<=0}return false}},
 {n:'wippe',kap:1,da:[390,Y1],tu:function(m,dt){if(m.ph===0){if(hin(m,WIPPE[0]-WIPPE[1]-2,Y1,56,dt)){m.ph=1;WI.wer=m;m.ab=zf()<.3}}
   else if(m.ph===1){var da=hin(m,WIPPE[0]+WIPPE[1]+3,Y1,WI.kippt>0?9:40,dt,0);m.hoch=WI.hoehe(m.x);m.rotz=WI.kippt>0?Math.sin(uhr*15)*.17:0;if(m.ab&&WI.kippt>0&&WI.kippt<.35){m.ph=2;WI.wer=null;m.t=0;m.x0=m.x;m.h0=m.hoch;sage(m,'wippe')}else if(da){WI.wer=null;m.hoch=0;m.rotz=0;return true}}
   else if(m.ph===2){m.t+=dt;var u=Math.min(1,m.t/.4);m.y=Y1+13*u;m.x=m.x0+10*u;m.hoch=m.h0*(1-u)+9*Math.sin(u*Math.PI);stand(m,3);m.pf=1;m.rate=9;m.rotz=P2;if(u>=1){m.hoch=0;m.liegt=1.05;m.ph=3;staub('course',m.x,m.y,5)}}
   else{if(liegt(m,dt))return false;return hin(m,WIPPE[0]+WIPPE[1]+3,Y1+7,56,dt)}return false}},
 {n:'netz',kap:2,da:[478,Y2],tu:function(m,dt){if(m.ph===0){if(m.x<484&&m.y<Y1+24)hin(m,486,Y1+26,62,dt);else if(hin(m,NETZ[1]+14,Y2,62,dt)){m.ph=1;m.t=.4;m.links=true;m.haengt=zf()<.36?NETZ[0]+26+zf()*44:0}}
   else if(m.ph===1){m.t-=dt;m.links=true;spiel(m,'klettern',0,0,1,true)||stand(m,9);m.pf=1;m.rate=10;m.rotz=P2;if(m.t<=0)m.ph=2}
   else if(m.ph===2){var h=m.haengt&&m.x<m.haengt;m.links=true;spiel(m,'klettern',0,dt,h?2.1:1.15,true);if(h){m.t+=dt;NE.zerrt=m;m.dx=Math.round(Math.sin(uhr*19)*1.4);if(m.t>1.5){m.haengt=0;m.dx=0;m.t=0;NE.zerrt=null}else if(m.t>.3&&m.t-dt<=.3)sage(m,'netz')}else if(m.x<NETZ[0]+26&&m.x>NETZ[0]+20&&steht(5,m))spiel(m,'klettern',0,0,1,true);else{m.t=0;m.x-=dt*(17+9*Math.sin(m.bi*1.05));if(zf()<dt*1.2)staub('course',m.x+18,Y2,1)}if(m.x<NETZ[0]-14){m.ph=3;m.t=.45;m.rotz=0}}
   else{m.t-=dt;if(m.t<.2){stand(m,9);m.rot=m.rotz=0;m.pf=0}if(m.t<=0){m.rot=m.rotz=0;m.pf=0;return true}}return false}},
 {n:'huerde',kap:1,da:[350,Y2],tu:function(m,dt){if(m.ph===0){m.ph=1;m.stolpert=zf()<.3}if(liegt(m,dt)){if(m.liegt>.75)m.x-=dt*46;return false}
   var da=hin(m,280,Y2,74,dt),h=0;for(var i=0;i<2;i++){var u=(m.x-HUERDE[i])/15;if(u*u<1)h=Math.max(h,13*(1-u*u))}m.hoch=Math.round(h);
   if(m.stolpert&&m.x<HUERDE[1]+5){m.stolpert=false;m.hoch=0;m.x=HUERDE[1]-8;faellt(m,1,1.2);HU.ruck=.6;staub('course',m.x-14,Y2,5,-1);wirf('course','splitter',HUERDE[1],Y2-8,Y2+4,2,-1);sage(m,'huerde')}else if(h>0)stand(m,2);return da}},
 {n:'falle',kap:1,da:[272,Y2],tu:function(m,dt){if(m.ph===0){if(hin(m,FALLE[0],Y2,m.x<250?34:56,dt)){m.ph=1;m.t=.5;m.links=true}}
   else if(m.ph===1){m.t-=dt;stand(m,m.t>.25?10:11);if(m.t<=0){FT.auf=true;FT.n++;m.ph=2;m.t=.3;staub('course',FALLE[0],FALLE[1]+4,3)}}
   else if(m.ph===2){m.t-=dt;stand(m,(uhr*16|0)&1?1:5);m.hoch=2;if(m.t<=0){m.ph=3;m.v=40;m.hoch=0;sage(m,'falle')}}      // einen Augenblick lang steht er in der Luft
   else if(m.ph===3){m.v+=520*dt;m.tief+=m.v*dt;stand(m,10);if(m.tief>56){m.weg_=true;m.ph=4;m.t=1+zf()*.7}}
   else{m.t-=dt;if(m.t<.6)FT.auf=false;return m.t<=0}return false}},
 {n:'kiste',kap:1,da:[KISTE[0],KISTE[1]],tu:function(m,dt){if(m.ph===0){m.x=KISTE[0];m.y=KISTE[1];m.tief=52;m.hoch=0;m.weg_=false;m.ph=1;m.t=.55;KI.ruck=.6;m.links=false;stand(m,10)}
   else if(m.ph===1){m.t-=dt;if(zf()<dt*9)wirf('course','stroh',KISTE[0],KISTE[1]-18,KISTE[1]+6,1,zf()<.5?-1:1,.7);if(m.t<=0){m.ph=2;m.v=262;wirf('course','stroh',KISTE[0],KISTE[1]-20,KISTE[1]+8,9,zf()<.5?-1:1,.9)}}
   else if(m.ph===2){m.v-=560*dt;m.tief-=m.v*dt;if(m.tief<0){m.hoch=-m.tief;m.tief=0;m.ph=3;m.t=0;m.h0=m.hoch}stand(m,11)}
   else if(m.ph===3){m.t+=dt;var u=Math.min(1,m.t/.5);m.x=KISTE[0]-4*u;m.y=KISTE[1]-22*u;m.hoch=m.h0*(1-u)+16*Math.sin(u*Math.PI)+6*(1-u);stand(m,3);if(u>=1){m.hoch=0;m.ph=4;m.t=.8;staub('course',m.x,m.y,2);sage(m,'kiste')}}
   else{m.t-=dt;stand(m,m.t>.4?10:8);return m.t<=0}return false}}];
function laeufer(m,dt){if(m.fertig||STATION[m.s].tu(m,dt)){m.fertig=true;if(!m.weg_)m.links=m.s>4&&m.s<8;if(m.s!==7&&wegVonHier(m)){m.fertig=false;return}
  var n=(m.s+1)%9;if(n===0||frei(n)){m.s=n;m.ph=0;m.t=0;m.fertig=false;if(n===0)m.kommt=uhr}else if(m.s&&!m.weg_)ruht(m)}
 zeig(m,dt)}
var HU={ruck:0};
// Steht ein Gerät still, genügt ein fertiges Bild davon (wie bei den Puppen): in der Übersicht malt der Zeichenkern alles im umschließenden Rechteck neu
function ruhebild(l,still){var c=null,da=false,alt=l.male,r=l.rect;l.male=function(g,t){if(!still()){da=false;alt(g,t);return}if(!c)c=neu(r.w,r.h);if(!da){var q=c[1];q.clearRect(0,0,r.w,r.h);q.save();q.translate(-r.x,-r.y);alt(q,t);q.restore();da=true}g.drawImage(c[0],r.x,r.y)};return l}
// Sperrfläche unter einem Ding, so breit wie sein Bild: wer frei läuft, hält Abstand (die Läufer der Bahn gehen nach Drehbuch)
function sperre(K,x,w,fy){K.gehkarte.setze({x:x-L4.RAND,y:fy-18,w:w+2*L4.RAND,h:20},2)}
function stroh(g,x,y,w,h,s){for(var i=0;i<w*h/7;i++)R(g,x+(hs(i,1,s)*(w-4)|0),y+(hs(i,2,s)*h|0),4+(i&3),1,STROH[i%4])}
// Gestell: Querbalken in Laufrichtung auf zwei Böcken, je ein Bein vor und hinter der Bahn; dazwischen läuft man durch (raum: die Überlappungsprüfung meldet es darum nicht als seitlich hineinragend, drunter und drüber prüft sie weiter)
function gestell(K,id,x0,x1,h,deko){var w=x1-x0+26,y0=Y1-h-3;K.bild({id:id+'-h',x:x0-12,y:y0,w:w,h:h-9,fy:Y1-14,fuss:{x:x0,y:Y1-18,w:4,h:4},raum:'durchgang',male:function(g){[12,w-14].forEach(function(x){schraeg(g,x+1,3,x+6,h-11,3)})}});
 K.bild({id:id+'-v',x:x0-12,y:y0,w:w,h:h+18,fy:Y1+14,fuss:{x:x0-8,y:Y1+10,w:4,h:4},raum:'durchgang',male:function(g){[12,w-14].forEach(function(x){schraeg(g,x,3,x-6,h+16,4);R(g,x-8,h+15,9,3,'rgba(0,0,0,.35)')});balken(g,2,1,w-4,7);for(var i=0;i<7;i++)R(g,8+(hs(i,w,431)*(w-20)|0),3+(i&1)*2,5+(i&3),1,HOLZ[2]);[12,w-14].forEach(function(x){R(g,x-3,0,9,9,'#8d7443');R(g,x-3,2,9,1,'#c8ad74');R(g,x-3,5,9,1,'#c8ad74')});if(deko)deko(g,w)}})}
function bahnAn(K){
 SA=[];SE=[];
 gestell(K,'ug4b-sackgestell',200,264,72);gestell(K,'ug4b-seilgestell',278,338,86);
 // Sandsäcke: pendeln quer zur Bahn, vor und hinter den Läufer
 var sb=neu(48,32);[0,1].forEach(function(v){var g=sb[1],x=12+v*24,J=v?['#a8703e','#8a5a30','#6e4524','#4d2f17']:['#c9a873','#b5925e','#977546','#73562f'];for(var k=0;k<29;k++){var b=k<4?4+k:k<22?9:k<26?8:8-(k-25);R(g,x-b-1,2+k,2*b+2,1,O);R(g,x-b,2+k,2*b,1,J[1]);R(g,x-b,2+k,3,1,J[0]);R(g,x+b-5,2+k,3,1,J[2]);R(g,x+b-2,2+k,2,1,J[3])}R(g,x-4,0,8,3,'#8d7443');
  if(v){R(g,x-6,11,7,7,'#5d6f8a');R(g,x-6,11,7,1,'#8ea0ba');for(k=0;k<7;k+=2){R(g,x-6+k,10,1,2,'#e8dcb8');R(g,x-6+k,17,1,2,'#e8dcb8')}R(g,x-6,23,3,2,'#e9dcc0')}      // ein Zahn steckt noch drin
  else{R(g,x-5,10,3,3,'#1d120a');R(g,x+2,10,3,3,'#1d120a');R(g,x-5,10,1,1,'#f3e2b8');R(g,x+2,10,1,1,'#f3e2b8');for(k=0;k<8;k++)R(g,x-4+k,18-(k>1&&k<6?1:0),1,2,'#6d1f15');R(g,x-7,7,5,1,'#1d120a');R(g,x+2,8,5,1,'#1d120a')}});
 SACK.forEach(function(x,i){var s={p:i*2.1,ruck:0,w:2.35+i*.3};function win(v){return .74*Math.sin(s.p+v*s.w)}s.tiefe=function(v){return 33*Math.sin(win(v))};s.tempo=function(){return Math.cos(s.p)};
  s.l=K.leben({id:'ug4b-sack-'+i,rect:{x:x-14,y:Y1-72,w:28,h:96},fps:30,ebene:'sortiert',fy:Y1,male:function(g){var a=win(0),d=33*Math.sin(a),h=Math.round(30*(1-Math.cos(a))),y=Math.round(Y1-44+d*.5-h),rx=s.ruck>0?Math.round(Math.sin(s.ruck*40)*3):0,n=y-(Y1-66),k;
   R(g,x-9,Math.round(Y1+d*.5)-1,18,3,'rgba(0,0,0,.28)');if(FPS<30)R(g,x-1,Y1-66,2,n,'#b0935c');else for(k=0;k<n;k+=2)R(g,x-1+Math.round(rx*k/n)+((k>>1)&1),Y1-66+k,2,2,k&2?'#c8ad74':'#8d7443');g.drawImage(sb[0],i*24,0,24,32,x-12+rx,y,24,32)}});
  s.takt=function(dt){s.p+=dt*s.w;if(s.ruck>0)s.ruck-=dt;s.l.fy=Y1+s.tiefe(0)*.5;s.l.fps=FPS};SA.push(s)});
 // Seile mit Glocke
 SEIL.forEach(function(x,i){var s={wer:null,ruck:0,gl:0,zeit:0};s.l=K.leben({id:'ug4b-seil-'+i,rect:{x:x-9,y:Y1-84,w:18,h:88},fps:2,ebene:'sortiert',fy:Y1-.4,male:function(g){var a=s.ruck>0?Math.sin(s.zeit*9)*s.ruck*5:Math.sin(s.zeit*1.3+i*2)*.8,n=74,k;R(g,x-5,Y1-2,10,2,'rgba(0,0,0,.25)');for(k=0;k<n;k+=2){var u=k/n,dx=Math.round(s.wer&&s.wer.hoch>4?(u>.6?a*(u-.6)*2.5:0):a*u*u);R(g,x-1+dx+((k>>1)&1),Y1-80+k,2,2,k&2?'#d9c08a':'#8d7443');if(k%16===10){R(g,x-2+dx,Y1-80+k,5,3,'#6b5430');R(g,x-2+dx,Y1-80+k,5,1,'#d9c08a')}}R(g,x-2+Math.round(a),Y1-7,4,4,'#8d7443');R(g,x-1+Math.round(a),Y1-3,2,2,'#c8ad74')}});
  s.gb=K.leben({id:'ug4b-glocke-'+i,rect:{x:x-10,y:Y1-102,w:20,h:18},fps:2,ebene:'sortiert',fy:Y1+14.5,male:function(g){var w=s.gl>0?Math.sin(s.gl*22)*Math.min(1,s.gl)*4:0,q=Math.round(w);R(g,x-1,Y1-101,2,3,'#42444a');for(var y=0;y<9;y++){var b=y<2?2+y:y<6?4:y<8?5:6,d=Math.round(q*y/9);R(g,x-b-1+d,Y1-98+y,2*b+2,1,'#4b3c14');R(g,x-b+d,Y1-98+y,2*b,1,'#c9a24a');R(g,x-b+d,Y1-98+y,1,1,'#f3dfa8')}R(g,x-1-Math.round(w*.7),Y1-89,3,3,'#4b3c14');if(s.gl>1.1){R(g,x-9,Y1-97,2,1,'#f3dfa8');R(g,x-10,Y1-93,2,1,'#f3dfa8');R(g,x+8,Y1-97,2,1,'#f3dfa8');R(g,x+8,Y1-93,2,1,'#f3dfa8')}}});
  ruhebild(s.l,function(){return FPS<30&&!s.wer&&s.ruck<=0});ruhebild(s.gb,function(){return s.gl<=0});s.laeute=function(){s.gl=1.5};s.takt=function(dt){s.zeit+=dt;if(s.ruck>0)s.ruck=Math.max(0,s.ruck-dt*.4);if(s.gl>0)s.gl-=dt;s.l.fps=s.ruck>0||s.wer?FPS:4;s.gb.fps=s.gl>0?FPS:1};SE.push(s)});
 // Holzwand: Krone und Rückseite hinter dem Kletterer, Stirnseite davor
 var wb=WAND[1]-WAND[0],wh=WAND[2];K.bild({id:'ug4b-wand-h',x:WAND[0]-2,y:Y1-wh-14,w:wb+4,h:wh+6,fy:Y1-11,fuss:{x:WAND[0],y:Y1-14,w:wb,h:3},male:function(g){for(var i=0;i<5;i++){R(g,2+i*4,2-(i&1)*2,4,26,O);R(g,3+i*4,3-(i&1)*2,3,25,BRETT[i%4]);R(g,3+i*4,3-(i&1)*2,3,2,'#b08a55')}R(g,2,24,wb,wh-19,HOLZ[2])}});
 K.bild({id:'ug4b-wand-v',x:WAND[0]-5,y:Y1-wh+8,w:wb+12,h:wh+6,fy:Y1+12,fuss:{x:WAND[0],y:Y1+6,w:wb,h:6},male:function(g){R(g,2,wh+1,wb+9,4,'rgba(0,0,0,.35)');for(var i=0;i<5;i++){var o=(hs(i,3,432)*3|0);R(g,5+i*4,o,4,wh+3-o,O);R(g,5+i*4,o+1,3,wh+1-o,BRETT[(i+1)%4]);R(g,5+i*4,o+1,1,wh+1-o,'#8a6a42');R(g,6+i*4,o+6+(hs(i,4,432)*20|0),1,4,'#3a2616')}
   [8,wh-8].forEach(function(y){R(g,3,y,wb+5,4,'#24252a');R(g,3,y,wb+5,1,'#6a6b71');R(g,5,y+1,2,2,'#8f9096');R(g,wb+3,y+1,2,2,'#8f9096')});R(g,0,12,5,9,'#6d1f15');R(g,1,12,3,7,'#8e2a1c');      // Fetzen einer Tunika
   for(i=0;i<4;i++){R(g,8+i*3,19,1,7,'#e0b88a')}R(g,7,22,13,1,'#e0b88a')}});      // Strichliste: fünf Nasen
 sperre(K,WAND[0]-5,wb+12,Y1-11);sperre(K,WAND[0]-5,wb+12,Y1+12);
 // Wippe
 WI={a:-1,va:0,wer:null,kippt:0,rest:0};var wx=WIPPE[0],wl=WIPPE[1];WI.hoehe=function(x){var u=klemm((x-wx)/wl,-1.1,1.1);return Math.max(0,Math.round(8-WI.a*u*7)+2)*(Math.abs(u)>1.05?0:1)};
 WI.l=K.leben({id:'ug4b-wippe',rect:{x:wx-wl-4,y:Y1-24,w:2*wl+8,h:34},fps:1,ebene:'sortiert',fy:Y1-5,male:function(g){R(g,wx-wl,Y1+4,2*wl,3,'rgba(0,0,0,.25)');R(g,wx-7,Y1-6,14,13,O);R(g,wx-6,Y1-5,12,11,HOLZ[0]);R(g,wx-4,Y1-3,8,7,HOLZ[3]);R(g,wx-2,Y1-1,4,3,HOLZ[0]);for(var i=-wl;i<wl;i+=4){var y=Y1-8+Math.round(WI.a*i/wl*7);R(g,wx+i,y-6,4,14,O);R(g,wx+i,y-5,4,9,BRETT[(i+wl>>4)&3]);R(g,wx+i,y-5,4,1,'#a98048');R(g,wx+i,y+4,4,3,HOLZ[2]);if((i+wl)%24===8)R(g,wx+i,y-5,1,9,O)}}});
 ruhebild(WI.l,function(){return !WI.wer&&Math.abs(WI.va)<.02&&WI.a<-.99});
 WI.takt=function(dt){var m=WI.wer,z=m?klemm((m.x-wx)/10,-1,1):-1,v=WI.a;WI.va+=((z-WI.a)*(m?26:34)-WI.va*(m?3.4:4.6))*dt;WI.a+=WI.va*dt;if(WI.a>1){WI.a=1;if(WI.va>1.5)staub('course',wx+wl,Y1+5,3);WI.va*=-.3}if(WI.a<-1){WI.a=-1;if(WI.va<-1.5)staub('course',wx-wl,Y1+5,3);WI.va*=-.3}
  if(m&&v<-.2&&WI.a>=-.2)WI.kippt=.55;if(WI.kippt>0)WI.kippt-=dt;WI.l.fps=m||Math.abs(WI.va)>.05?FPS:1};
 // Kriechnetz: Maschen in Streifen, die sich über dem Kriechenden heben
 var nw=NETZ[1]-NETZ[0],nb=neu(nw,32);(function(g){for(var y=0;y<32;y++)for(var x=0;x<nw;x++){if((x+y)%10===0||(x-y+200)%10===0)R(g,x,y,1,1,y<3?'#8d7443':'#b99e66');if((x+y)%10===1||(x-y+200)%10===9)R(g,x,y,1,1,'rgba(30,20,10,.45)')}for(y=0;y<32;y+=5)for(x=(y%10?5:0);x<nw;x+=10)R(g,x-1,y-1,3,2,'#d9c08a');R(g,0,0,nw,2,'#8d7443');R(g,0,30,nw,2,'#c8ad74');R(g,0,31,nw,1,'#6b5430');
  [[18,9],[62,20]].forEach(function(p,i){R(g,p[0],p[1],i?9:6,i?5:8,i?'#3f7a72':'#8e2a1c');R(g,p[0],p[1],i?9:6,1,i?'#6aa39a':'#b8452f')})})(nb[1]);      // hängen gebliebene Stoffreste
 NE={zerrt:null};NE.l=K.leben({id:'ug4b-netz',rect:{x:NETZ[0]-4,y:Y2-42,w:nw+8,h:62},fps:1,ebene:'sortiert',fy:Y2+14,male:function(g){var a=null,b=null,i;for(i=0;i<RUN.length;i++)if(RUN[i].s===5&&RUN[i].ph===2)if(a)b=RUN[i];else a=RUN[i];
  var sb=FPS<30?12:4;for(var x=0;x<nw;x+=sb){var u=x/nw,d=Math.round(5*4*u*(1-u)),h=0,q;for(i=0;i<2;i++){q=i?b:a;if(q){var e=(NETZ[0]+x-q.x)/30;if(e*e<1)h=Math.max(h,(1-e*e)*(9+(NE.zerrt===q?Math.sin(uhr*23+x*.3)*4:Math.sin(uhr*8+x*.2)*1)))}}g.drawImage(nb[0],x,0,sb,32,NETZ[0]+x,Math.round(Y2-30+d-h),sb,32)}
  [0,nw].forEach(function(x){balken(g,NETZ[0]+x-2,Y2-34,5,18);balken(g,NETZ[0]+x-2,Y2-4,5,21)})}});
 ruhebild(NE.l,function(){return !NE.n});
 NE.takt=function(){var n=0;for(var i=0;i<RUN.length;i++)if(RUN[i].s===5&&RUN[i].ph===2)n++;NE.n=n;NE.l.fps=n?FPS:1};
 K.gehkarte.setze({x:NETZ[0]-2,y:Y2-18,w:nw+4,h:32},2);
 // Hürden
 HU={ruck:0};HU.l=K.leben({id:'ug4b-huerden',rect:{x:HUERDE[1]-16,y:Y2-24,w:HUERDE[0]-HUERDE[1]+38,h:40},fps:1,ebene:'sortiert',fy:Y2-9,male:function(g){HUERDE.forEach(function(x,i){if(i&&HU.ruck>0)x+=Math.round(Math.sin(HU.ruck*38)*3);R(g,x-11,Y2+11,14,3,'rgba(0,0,0,.3)');R(g,x+4,Y2-6,10,2,'rgba(0,0,0,.25)');R(g,x+6,Y2-18,3,13,O);R(g,x+7,Y2-18,1,12,HOLZ[2]);R(g,x+11,Y2-18,3,12,O);R(g,x+12,Y2-18,1,11,HOLZ[2]);
  R(g,x-10,Y2,3,13,O);R(g,x-9,Y2,1,12,HOLZ[0]);R(g,x-3,Y2,3,12,O);R(g,x-2,Y2,1,11,HOLZ[0]);for(var k=0;k<22;k++){var q=Math.round(k*.75),y=Y2-20+k;R(g,x+4-q+4,y,9,5,O)}for(k=0;k<22;k++){q=Math.round(k*.75);y=Y2-20+k;R(g,x+9-q,y+1,7,1,k%9===4?'#8d7443':HOLZ[3]);R(g,x+9-q,y+1,2,1,'#d0a870')}R(g,x-7,Y2+3,7,3,HOLZ[0]);R(g,x+1,Y2-9+i*4,4,3,Z.BLUT)})}});
 ruhebild(HU.l,function(){return HU.ruck<=0});
 HU.takt=function(dt){if(HU.ruck>0){HU.ruck-=dt;HU.l.fps=HU.ruck>0?FPS:1}};
 // Falltür
 FT={auf:false,a:0,n:0};var fx=FALLE[0],fy=FALLE[1];FT.l=K.leben({id:'ug4b-falltuer',rect:{x:fx-21,y:fy-15,w:42,h:27},fps:1,ebene:'sortiert',fy:C.y+3,male:function(g){R(g,fx-20,fy-13,40,23,'#1d150e');if(FT.a<=0){for(var i=0;i<4;i++){R(g,fx-18+i*9,fy-11,9,19,'#2c1d10');R(g,fx-18+i*9,fy-11,8,18,['#a98048','#b08a55','#9c7845','#b9934a'][i]);R(g,fx-15+i*9,fy-8+(i&1)*7,3,1,'#6b4a28')}R(g,fx-1,fy-11,1,19,'#120b06');[[-18,-7],[-18,2],[12,-7],[12,2]].forEach(function(p){R(g,fx+p[0],fy+p[1],6,2,'#55565c')});return}
  R(g,fx-18,fy-11,36,19,'#060403');R(g,fx-18,fy-11,36,3,'#2a1e14');var w=Math.round(18*(1-FT.a));if(w>0){R(g,fx-18,fy-11,w,19,'#7a5a34');R(g,fx+18-w,fy-11,w,19,'#7a5a34')}R(g,fx-18,fy-11,3,19,'#8a6338');R(g,fx+15,fy-11,3,19,'#5e4426')}});
 ruhebild(FT.l,function(){return FT.a<=0});
 FT.takt=function(dt){var z=FT.auf?1:0,a=FT.a;FT.a=klemm(FT.a+(z?9:-5)*dt,0,1);if(a>0&&FT.a===0)staub('course',fx,fy+3,2);FT.l.fps=FT.a!==z?FPS:2};
 K.bild({id:'ug4b-exit',x:fx+16,y:fy-60,w:48,h:42,fy:fy-19,fuss:{x:fx+38,y:fy-22,w:5,h:4},male:function(g){R(g,15,38,16,3,'rgba(0,0,0,.35)');balken(g,21,16,5,25);Z.brett(g,0,2,48,20,33);Z.schrift(g,T('exit'),27,7,9,'#f3dfa8','center');Z.schrift(g,T('exit'),27,6,9,'#24140a','center');for(var i=0;i<5;i++)R(g,4+i,11-i,1,2*i+1,'#8e2a1c');R(g,9,10,4,3,'#8e2a1c');R(g,32,24,9,11,'#cbb98a');R(g,33,26,7,1,'#6d1f15');R(g,33,29,5,1,'#3a2616');R(g,33,32,6,1,'#3a2616')}});sperre(K,fx+16,48,fy-19);
 // Ziellinie: zwei Pfosten mit Band und Spinnweben
 K.bild({id:'ug4b-ziel',x:ZIEL-18,y:Y2-56,w:38,h:72,fy:Y2+15,fuss:{x:ZIEL-3,y:Y2+9,w:6,h:6},male:function(g){R(g,10,69,16,3,'rgba(0,0,0,.35)');balken(g,18,14,4,36);balken(g,14,22,5,49);R(g,16,12,3,12,O);      // hinterer und vorderer Pfosten
   Z.brett(g,0,0,38,13,35);Z.schrift(g,T('ziel'),19,2,9,'#24140a','center');var w='rgba(232,232,226,.75)',v='rgba(232,232,226,.4)';for(var i=0;i<14;i++){R(g,19+(i>>1),16+i,1,1,w);R(g,22+(i>>2),18+i*2,1,1,v);R(g,19+i,16+(i>>2),1,1,w);if(i<9){R(g,19+i,22-(i>>2),1,1,v);R(g,18+i,28-(i>>1),1,1,v)}}for(i=0;i<12;i++){R(g,14-i,24+i,1,1,w);R(g,14-i,24+(i>>1),1,1,v);if(i<8){R(g,13-i,30-(i>>1),1,1,v);R(g,13-i,35-(i>>1),1,1,v)}}}});
 // Strohkiste, aus der man wieder am Start herauskommt
 var kx=KISTE[0],ky=KISTE[1];K.bild({id:'ug4b-kiste-h',x:kx-24,y:ky-26,w:48,h:22,fy:ky-5,fuss:{x:kx-22,y:ky-8,w:44,h:4},male:function(g){balken(g,1,4,46,16,HOLZ[2]);R(g,4,10,40,12,'#1d120a');stroh(g,4,7,40,14,441)}});
 KI={ruck:0};var kb=neu(52,28);(function(g){R(g,2,24,48,4,'rgba(0,0,0,.35)');Z.brett(g,2,6,48,20,37,[10]);stroh(g,3,2,44,7,442);R(g,2,6,4,20,O);R(g,3,7,2,18,HOLZ[1]);R(g,46,6,4,20,O);R(g,47,7,2,18,HOLZ[0]);Z.schrift(g,T('kiste.schild'),26,14,9,'#24140a','center')})(kb[1]);
 KI.l=K.leben({id:'ug4b-kiste-v',rect:{x:kx-29,y:ky-20,w:58,h:32},fps:1,ebene:'sortiert',fy:ky+5,male:function(g){g.drawImage(kb[0],kx-26+(KI.ruck>0?Math.round(Math.sin(KI.ruck*46)*2):0),ky-19)}});KI.takt=function(dt){if(KI.ruck>0){KI.ruck-=dt;KI.l.fps=KI.ruck>0?FPS:1}};
 sperre(K,kx-26,52,ky-5);sperre(K,kx-26,52,ky+5);sperre(K,ZIEL-18,38,Y2+15);
 // Siegerpodest als Feuerholz gestapelt
 K.bild({id:'ug4b-podest',x:316,y:944,w:78,h:44,fy:986,fuss:{x:320,y:974,w:70,h:12},male:function(g){R(g,4,38,72,5,'rgba(0,0,0,.35)');[[28,8,24,32,'1'],[4,18,24,22,'2'],[52,24,22,16,'3']].forEach(function(q,j){for(var y=q[1];y<q[1]+q[3];y+=6){R(g,q[0],y,q[2],6,O);R(g,q[0]+1,y+1,q[2]-2,4,BRETT[(y/6+j|0)&3]);R(g,q[0]+1,y+1,q[2]-2,1,'#a98048');R(g,q[0]+q[2]-4,y+1,3,4,'#c79a5c')}R(g,q[0]+(q[2]>>1)-6,q[1]+3,11,11,O);R(g,q[0]+(q[2]>>1)-5,q[1]+4,9,9,'#cbb98a');Z.schrift(g,q[4],q[0]+(q[2]>>1),q[1]+4,9,'#6d1f15','center')});for(var i=0;i<74;i+=2)R(g,3+i,30+((i>>2)&1),2,2,i&2?'#c8ad74':'#8d7443');
   R(g,38,0,3,10,O);for(i=0;i<14;i++)R(g,41+i,i*.5|0,2,2,'#8a6338');R(g,34,3,8,8,'#42444a');R(g,34,3,3,8,'#c4c8cc')}});sperre(K,316,78,986);
 orte(K,[['seil',SEIL[0]-12,Y1-100,52,40],['wand',WAND[0]-3,Y1-42,30,58],['wippe',WIPPE[0]-36,Y1-14,72,22],['netz',NETZ[0],Y2-32,nw,46],['exit',fx-20,fy-60,84,72],['ziel',ZIEL-18,Y2-56,24,66],['kiste',kx-24,ky-22,42,32],['podest',318,946,74,42]])}
function orte(K,l){l.forEach(function(q){var t=T('ort.'+q[0]);K.ort({id:'ug4b-'+q[0],name:t.name,sub:t.sub,platzhalter:false,rect:{x:q[1],y:q[2],w:q[3],h:q[4]},tuer:{x:q[1]+q[3]/2,y:q[2]+q[4]+16},anker:{x:q[1]+q[3]/2,y:q[2]}})})}

// ══════ Balken über dem Matsch ══════
var PA=[],TA=null,HAND=null;
function aufBalken(m,z){var p=PA[m.platz>>1];m.paar=p;m.seite=m.platz&1;p.m[m.seite]=m;m.links=!!m.seite;m.z2=z;m.t=0;m.wack=0;m.wz=0}
function balkenAn(K){PA=[];TA={p:61,g:0};HAND=null;
 var bb=neu(BLANG*2+8,30);(function(g){var w=BLANG*2+8;R(g,0,4,w,10,O);R(g,1,5,w-2,4,HOLZ[3]);R(g,1,8,w-2,5,HOLZ[0]);R(g,1,5,w-2,1,'#d0a870');R(g,1,12,w-2,1,HOLZ[2]);for(var i=0;i<16;i++)R(g,4+(hs(i,1,451)*(w-20)|0),6+(i%4)*2,7+(i&7),1,i&1?HOLZ[2]:'#8a6338');for(i=0;i<9;i++)R(g,w/2-40+i*9,5,4+(i&3),2,NASS[1+(i&1)]);      // Matsch von oben, vom letzten Mal
  [w/2-30,w/2+26].forEach(function(x){R(g,x,5,4,9,'#8d7443');R(g,x,5,1,9,'#c8ad74');R(g,x+2,5,1,9,'#c8ad74')})})(bb[1]);
 BALKEN.forEach(function(q,n){var x=q[0],y=q[1],p={n:n,x:x,y:y,m:[null,null],z:'warten',warte:1,an:0,art:0,a0:0,t0:-9,zeit:n*2.3,b:0};
  K.bild({id:'ug4b-bock-'+n,x:x-BLANG-2,y:y-BHOCH+4,w:BLANG*2+4,h:BHOCH+4,fy:y-3,fuss:{x:x-BLANG+12,y:y-8,w:8,h:5},male:function(g){[16,BLANG*2-22].forEach(function(k){schraeg(g,k+3,1,k-5,BHOCH+1,4);schraeg(g,k+3,1,k+10,BHOCH+1,4);balken(g,k-3,9,14,4);R(g,k-9,BHOCH,10,3,'#2b1d11');R(g,k+7,BHOCH,10,3,'#2b1d11')})}});
  p.l=K.leben({id:'ug4b-balken-'+n,rect:{x:x-BLANG-5,y:y-BHOCH-9,w:BLANG*2+10,h:26},fps:1,ebene:'sortiert',fy:y-2,male:function(g){var d=Math.round(p.b),w=BLANG*2+8;for(var i=0;i<w;i+=d?12:w){var u=(i+6)/w;g.drawImage(bb[0],i,0,Math.min(d?12:w,w-i),16,x-BLANG-4+i,y-BHOCH-7+Math.round(d*4*u*(1-u)),Math.min(d?12:w,w-i),16)}}});
  [0,1].forEach(function(s){var sx=s?x+BLANG-1:x-BLANG-19;K.bild({id:'ug4b-stufe-'+n+s,x:sx,y:y-BHOCH-3,w:20,h:BHOCH+8,fy:y-2.5,fuss:{x:sx,y:y-8,w:20,h:6},male:function(g){R(g,0,BHOCH+3,20,4,'rgba(0,0,0,.35)');var a=s?0:9,b=s?11:0;balken(g,a,2,11,BHOCH+2);R(g,a+1,3,9,5,HOLZ[3]);balken(g,b,11,9,BHOCH-7);R(g,b+1,12,7,4,HOLZ[3]);R(g,b+2,13,3,2,NASS[1]);R(g,a+3,5,4,1,NASS[1])}})});
  // Hand aus dem Matsch, Daumen nach unten
  var ha=p.hand={t:0,x:0,y:0};ha.ri=0;ha.l=K.leben({id:'ug4b-hand-'+n,rect:{x:-99,y:-99,w:0,h:0},fps:30,ebene:'sortiert',fy:y+15,male:function(g){if(!(ha.t>0))return;var u=klemm(Math.min((1.7-ha.t)*4,ha.t*4),0,1),h=Math.round(30*u),X=Math.round(ha.x),Y=Math.round(ha.y),w=Math.round(Math.sin(uhr*7)*1.2),i;R(g,X-9,Y-1,18,2,'#2b1d11');R(g,X-12,Y+1,24,1,'#7c6040');
   for(i=0;i<h-9;i++){R(g,X-4+(w>>1),Y-1-i,9,1,'#2b1d11');R(g,X-3+(w>>1),Y-1-i,7,1,'#8a6840');R(g,X-3+(w>>1),Y-1-i,2,1,'#b48e5e');if(i%5===3)R(g,X+1+(w>>1),Y-1-i,2,1,'#573d24')}
   if(h>10){var T0=Y-h;R(g,X-6+w,T0,15,11,'#2b1d11');R(g,X-5+w,T0+1,13,9,'#a17d50');R(g,X-5+w,T0+1,13,2,'#c9a473');for(i=0;i<3;i++)R(g,X-1+w,T0+3+i*2,9,1,'#573d24');R(g,X-11+w,T0+3,7,15,'#2b1d11');R(g,X-10+w,T0+4,5,13,'#a17d50');R(g,X-10+w,T0+4,2,13,'#c9a473');R(g,X-6+w,T0+4,3,4,'#a17d50');R(g,X-9+w,T0+15,3,2,'#e0c08a')}}});
  // Platsch: eine Krone aus Matsch, dazu ein Ring
  var pl=p.platsch={t:0,x:0,y:0};pl.l=K.leben({id:'ug4b-platsch-'+n,rect:{x:-99,y:-99,w:0,h:0},fps:30,ebene:'sortiert',fy:y+15,male:function(g){if(!(pl.t>0))return;var u=1-pl.t/.6,X=Math.round(pl.x),Y=Math.round(pl.y),q=Math.round(14+u*24),i;R(g,X-q,Y-1,2*q,1,'#a17d50');R(g,X-q+4,Y+2,2*q-8,1,'#6b4e2f');
   var H=34*Math.sin(Math.min(1,u*1.2)*Math.PI),W=9+u*18;for(i=-W;i<=W;i+=2){var v=Math.abs(i)/W,ho=Math.round(H*(.3+.7*Math.pow(v,1.4))*(1-Math.pow(v,9))*(.75+hs(i+40|0,n,471)*.25));if(ho<2)continue;R(g,X+i,Y-ho-1,2,ho+1,'#2b1d11');R(g,X+i,Y-ho,2,ho,v>.55?'#6b4e2f':'#573d24');R(g,X+i,Y-ho,2,Math.min(ho,2+(v*3|0)),v>.5?'#b48e5e':'#8a6840')}
   for(i=0;i<16;i++){var s=(hs(i,n,472)-.5)*2,hh=26+hs(i,n,473)*26,uu=u*(.8+hs(i,n,474)*.5);if(uu>1)continue;var dx=X+Math.round(s*40*uu),dy=Y-Math.round(hh*4*uu*(1-uu)*.95);R(g,dx-1,dy-1,4,4,'#2b1d11');R(g,dx,dy,2+(i&1),2,i%3?'#a17d50':'#c9a473')}}});
  PA.push(p)});
 BALKEN.forEach(function(q){sperre(K,q[0]-BLANG-20,2*BLANG+40,q[1])});
 // Blasen im Matsch
 [[650,874],[736,868],[700,920],[630,892]].forEach(function(q,i){K.leben({id:'ug4b-blase-'+i,rect:{x:q[0]-8,y:q[1]-9,w:17,h:13},fps:6,ebene:'sortiert',fy:B.y+4,male:function(g,t){if(FPS<30)return;var u=(t*.31+i*.37)%1,x=q[0],y=q[1];if(u<.45)return;if(u<.88){var r=1+Math.round((u-.45)*11);R(g,x-r-1,y-r,2*r+2,r+1,'#2b1d11');R(g,x-r,y-r,2*r,r,NASS[2]);R(g,x-r+1,y-r,Math.max(1,r),1,'#9a7b55')}else{R(g,x-7,y,14,1,'#7c6040');R(g,x-5,y-5,2,2,NASS[2]);R(g,x+4,y-6,2,2,NASS[2]);R(g,x,y-8,1,2,NASS[3])}}})});
 // Tafel: zählt wirklich mit
 var tc=neu(94,36);TA.neu=function(){var g=tc[1];g.clearRect(0,0,94,36);R(g,0,0,94,36,'#3a2616');R(g,1,1,92,34,'#7a5a34');R(g,4,4,86,28,'#20211f');var t=T('tafel');Z.schrift(g,t[0],8,7,9,Z.KREIDE);Z.schrift(g,t[1],8,19,9,Z.KREIDE);Z.schrift(g,String(TA.p),86,7,9,Z.KREIDE,'right');Z.schrift(g,String(TA.g),86,19,9,Z.KREIDE,'right');R(g,74,32,8,2,'#e8e2d2')};TA.neu();
 K.bild({id:'ug4b-tafel',x:B.x+116,y:B.y-40,w:94,h:36,ebene:'hinten',flach:true,img:tc[0]});
 orte(K,[['matsch',RAND[0]+4,914,180,16],['abdruck',552,952,190,38]])}
function imTeich(m){return imMatsch(m.x,m.y)}
// Alles, was einer allein tut: hinauf, fallen, untertauchen, waten. true = steht oben bereit
function balkenMann(m,p,dt){var s=m.seite,x0=p.x+(s?26:-26),r=RAND[s],u;m.wz=Math.max(0,m.wz-dt);
 if(m.z2==='oben'){if(p.z!=='angriff'&&wegVonBalken(m))return false;return true}
 if(m.z2==='steigt'){if(wegVonHier2(m))return false;if(Math.abs(m.y-p.y)>1||Math.abs(m.x-r)>1&&(s?m.x>r:m.x<r)){hin(m,r,p.y,48,dt);m.vor=0;return false}m.z2='auf'}
 if(m.z2==='auf'){m.vor=.3;var da=hin(m,x0,p.y,m.hoch<BHOCH?24:34,dt);u=klemm((s?r-m.x:m.x-r)/14,0,1);m.hoch=Math.round(u*BHOCH);if(da){m.z2='oben';m.links=!!s;m.wack=0;m.l.col=0}return false}
 if(m.z2==='ab'){m.vor=.3;da=hin(m,r,p.y,34,dt);u=klemm((s?r-m.x:m.x-r)/14,0,1);m.hoch=Math.round(u*BHOCH);if(da){m.hoch=0;m.vor=0;wegVonHier(m)}return false}
 if(m.z2==='faellt'){m.t+=dt;u=Math.min(1,m.t/.62);m.x=m.fx+m.fr*22*u;m.y=p.y+14*u;m.hoch=BHOCH*(1-u*u)+15*Math.sin(u*Math.PI);m.vor=3;if(u>=1){m.z2='weg';m.weg_=true;m.hoch=0;m.rot=m.rotz=0;m.pf=0;m.vor=0;m.matsch=1;m.sp=false;stand(m,10);
   wirf('beam','spritzer',m.x-6,m.y-4,m.y+2,8,-1,1);wirf('beam','spritzer',m.x+6,m.y-4,m.y+2,8,1,1);wirf('beam','spritzer',m.x,m.y-8,m.y+3,4,0,1.25);p.platsch.t=.6;p.platsch.x=m.x;p.platsch.y=m.y;TA.p++;TA.neu();KK.neuStelle('ug4b-tafel');var ha=zf()<.5;m.t=ha?2.5:.75;if(ha){p.hand.t=1.7;p.hand.x=m.x;p.hand.y=m.y}}return false}
 if(m.z2==='weg'){m.t-=dt;if(m.t<=0){m.weg_=false;m.watet=true;m.z2='taucht';m.tief=46;m.t=.9;wirf('beam','spritzer',m.x,m.y-10,m.y+2,5,0,.7)}return false}
 if(m.z2==='taucht'){m.t-=dt;m.tief=Math.max(13,m.tief-dt*95);stand(m,m.t>.4?11:10);if(m.t<=0){m.z2='watet';sage(m,'matsch')}return false}
 if(m.z2==='watet'){da=hin(m,r,m.y,23,dt);var t=imTeich(m)?13:0;m.tief+=klemm(t-m.tief,-30*dt,30*dt);if(m.tief<=.5){m.tief=0;m.watet=false}else if(zf()<dt*2)wirf('beam','spritzer',m.x,m.y-3,m.y+2,1,0,.4);if(da){m.tief=0;m.watet=false;if(!wegVonHier2(m)){m.z2='steigt'}}return false}
 return false}
function wegVonBalken(m){if(m.soll&&m.soll.bereich==='beam'&&m.soll.platz===m.platz)return false;m.z2='ab';m.rotz=0;return true}
function wegVonHier2(m){return wegVonHier(m)}
function sturz(m,p,ri){m.z2='faellt';m.t=0;m.fx=m.x;m.fr=ri;m.pf=1;m.rate=5;m.rotz=-P2*1.1;m.dx=0;m.wz=0;m.wack=0}      // rücklings, weg vom Gegner
function balkenPaar(p,dt){var i,m,b=[null,null];p.zeit+=dt;if(p.hand.t>0){p.hand.t-=dt;var r=p.hand.l.rect;if(p.hand.t>0){r.x=p.hand.x-16;r.y=p.hand.y-34;r.w=32;r.h=38;p.hand.l.fy=p.hand.y+.2}else{r.x=r.y=-99;r.w=r.h=0}}
 if(p.platsch.t>0){p.platsch.t-=dt;r=p.platsch.l.rect;if(p.platsch.t>0){r.x=p.platsch.x-44;r.y=p.platsch.y-52;r.w=88;r.h=58;p.platsch.l.fy=p.platsch.y+.4}else{r.x=r.y=-99;r.w=r.h=0}}
 p.b=p.a0*KE.ausschlag(KE.pendel('brett'),p.zeit-p.t0);p.l.fps=p.zeit-p.t0<1.4&&p.a0?FPS:1;
 for(i=0;i<2;i++){m=p.m[i];if(m&&balkenMann(m,p,dt))b[i]=m}
 for(i=0;i<2;i++)if(b[i]){m=b[i];m.st=uebung(m,'balancieren',i);if(m.st)m.l.streifen=m.st}
 function bild(m,c){if(m.st){m.f.b=m.st;m.f.row=0;m.f.col=c;m.sp=false}else stand(m,8)}
 function wiegt(m){var q=(uhr*2.1*(1+m.spruch*.35)+m.spruch*7|0)%6;bild(m,[0,1,0,2,3,11][q]);m.rotz=Math.sin(uhr*1.9+m.spruch*9)*.035;m.pf=0;m.rate=9}
 if(!b[0]||!b[1]){for(i=0;i<2;i++)if(b[i]){m=b[i];m.x+=(p.x+(i?26:-26)-m.x)*Math.min(1,dt*5);m.dx*=.85;if(p.jubel>0&&p.sieger===m){p.jubel-=dt;bild(m,[9,9,3,8,2,9][(uhr*4|0)%6]);m.rotz=0;m.hoch=BHOCH+Math.round(Math.abs(Math.sin(uhr*7))*5);if(p.jubel<=0){m.hoch=BHOCH;if(p.patzer){p.patzer=false;sturz(m,p,m.seite?1:-1);sage(m,'patzer',true)}}}else{m.hoch=BHOCH;wiegt(m)}}p.z='warten';p.warte=.7;}
 else if(p.z==='warten'){p.jubel=0;wiegt(b[0]);wiegt(b[1]);p.warte-=dt;b.forEach(function(m){m.hoch=BHOCH;m.dx*=.85});if(p.warte<=0){p.z='lauern';p.warte=.4+zf()}}
 else if(p.z==='lauern'){for(i=0;i<2;i++){m=b[i];m.x+=(p.x+(i?25:-25)-m.x)*Math.min(1,dt*6);m.dx*=.8;if(m.wz>0)wackelt(m);else wiegt(m)}p.warte-=dt;if(p.warte<=0&&b[0].st&&b[1].st){var v=b[0].wz>0?1:b[1].wz>0?0:zf()<.5?0:1;p.an=v;p.z='angriff';m=b[v];m.wz=0;m.rotz=0;m.l.tempo=.95+zf()*.3;KE.schlag(m.l);p.art=zf()<.36?0:1}}
 else if(p.z==='angriff'){var an=b[p.an],ab=b[1-p.an],e=KE.schlagfolge(an.l,dt),k=an.l.col,ri=p.an?-1:1;bild(an,k);an.rotz=0;an.dx+=((k<4?0:k<6?-3:k<8?6:0)*ri-an.dx)*Math.min(1,dt*20);if(p.art===0&&k>3&&k<9){bild(ab,k<7?5:3);ab.dx=-ri*(k>5?-2:0)}else if(ab.wz>0)wackelt(ab);else wiegt(ab);an.vor=1;ab.vor=.3;
  if(e==='treffer'){p.a0=2.4;p.t0=p.zeit;if(p.art===0){wirf('beam','staub',p.x,p.y-BHOCH-30,p.y,2,ri)}else{wirf('beam','stroh',ab.x-ri*6,p.y-BHOCH-32,p.y+6,2,ri,.6);ab.dx=ri*5;ab.wz=1.25;ab.wack++;if(ab.wack>=2&&zf()<.62||ab.wack>3){sturz(ab,p,ri);an.wack=0;p.sieger=an;p.jubel=2+zf();p.patzer=zf()<.2;if(zf()<.4)sage(an,'sieg')}}}
  if(e==='ende'&&p.z==='angriff'){p.z='lauern';p.warte=.35+zf()*1.1}}
 function wackelt(m){bild(m,[8,9,10,9][(uhr*5+m.spruch*4|0)&3]);m.rate=16;m.pf=0;m.rotz=Math.sin(uhr*11+m.spruch*5)*.24*Math.min(1,m.wz);m.dx*=.9}
 for(i=0;i<2;i++)if(p.m[i]){m=p.m[i];if(m.z==='da')zeig(m,dt)}}

// ══════ Bänke ══════
var BA=[],FA=null;
function baenkeAn(K){BA=[];
 BANK.forEach(function(q,j){var w=q[2],c=neu(w,24);(function(g){[6,w-12].forEach(function(x){R(g,x,8,6,14,O);R(g,x+1,8,4,13,'#5c3e21')});if(w>80){R(g,(w>>1)-3,8,6,14,O);R(g,(w>>1)-2,8,4,13,'#5c3e21')}R(g,0,3,w,8,O);R(g,1,4,w-2,6,BRETT[(j+2)&3]);R(g,1,4,w-2,1,'#b08a55');R(g,1,8,w-2,1,'#6b4a28');for(var i=0;i<6;i++)R(g,7+(hs(i,j,461)*(w-22)|0),6+(i&1)*2,5+(i&3),1,HOLZ[2]);for(i=0;i<3+j;i++)R(g,11+i*3,5,1,3,'#d9c9a0');if(j===1){R(g,w-22,4,10,5,Z.BLUT)}if(j===2){R(g,30,3,9,6,'#8f9096');R(g,31,4,7,4,'#6a6b71')}})(c[1]);      // Kerben: wie lange er schon sitzt
  var b={j:j,x:q[0],y:q[1],w:w,a:0,z:0,ri:0,t:0};b.l=K.leben({id:'ug4b-bank-'+j,rect:{x:q[0]-6,y:q[1]-40,w:w+12,h:46},fps:1,ebene:'sortiert',fy:q[1]-.5,male:function(g){var x=b.x,y=b.y;R(g,x+2,y-3,w-4,3,'rgba(0,0,0,.3)');if(Math.abs(b.a)<.01){g.drawImage(c[0],x,y-22);return}var px=b.a>0?x+w-9:x+9;g.save();g.translate(px,y);g.rotate(b.a);g.drawImage(c[0],x-px,-22);g.restore()}});
  b.kipp=function(ri){b.ri=ri;b.z=1;b.t=0;b.l.fps=FPS};
  b.takt=function(dt){if(!b.z)return;b.t+=dt;if(b.z===1){b.a=b.ri*.3*Math.min(1,b.t/.2);if(b.t>1.25){b.z=2;b.t=0}}else{var u=b.t/.22;b.a=b.ri*.3*Math.max(0,1-u*u);if(u>=1){b.a=0;b.z=0;b.l.fps=1;staub('benches',b.ri>0?b.x+8:b.x+b.w-8,b.y,4);b.l._fi=-1}}};
  K.gehkarte.setze({x:q[0],y:q[1]-12,w:w,h:12},2);BA.push(b)});
 // Wasserfass mit Schöpfkelle
 var fb=neu(38,40);(function(g){R(g,2,34,36,6,'rgba(0,0,0,.35)');for(var y=0;y<32;y++){var b=y<3?12+(y>>1):y<12?14:y<22?15:y<29?14:13;R(g,19-b-1,5+y,2*b+2,1,O);for(var i=0;i<5;i++){var l=-b+i*2*b/5|0,r=-b+(i+1)*2*b/5|0;R(g,19+l,5+y,r-l,1,['#8a6338','#7a5630','#94693b','#6b4a28','#543a20'][i])}}[9,26].forEach(function(y){R(g,4,y,30,3,'#42444a');R(g,5,y,9,1,'#8f9096')});R(g,6,2,26,6,O);R(g,7,3,24,4,'#26303a');R(g,10,4,12,1,'#5f7a8c');R(g,24,5,4,1,'#5f7a8c');R(g,3,30,4,3,'#8d7443');Z.schrift(g,T('fass'),19,14,9,'#e8dcb8','center')})(fb[1]);
 FA={wer:null,t:0,z:0,kx:0,ky:0,voll:false};FA.l=K.leben({id:'ug4b-fass',rect:{x:FASS[0]-40,y:FASS[1]-60,w:64,h:68},fps:8,ebene:'sortiert',fy:FASS[1]+4,male:function(g,t){var x=FASS[0],y=FASS[1];g.drawImage(fb[0],x-19,y-33);var u=(t*.8)%1;if(u<.6){var d=Math.round(u*u*25);R(g,x-17,y-3+Math.min(6,d),1,2,'#8fb0c4')}else R(g,x-20,y+4,7,1,'#8fb0c4');      // es tropft
   var kx,ky,a=FA.wer&&FA.wer.ph==='trinkt';if(a){kx=Math.round(FA.kx);ky=Math.round(FA.ky);R(g,kx-4,ky,9,5,O);R(g,kx-3,ky+1,7,3,'#8f9096');if(FA.voll)R(g,kx-3,ky,7,1,'#8fb0c4');for(var i=0;i<13;i++)R(g,kx-5-i*.35|0,ky+2+i,2,1,i%4?'#8a6338':'#543a20')}else{R(g,x+4,y-36,9,4,O);R(g,x+5,y-35,7,2,'#8f9096');for(i=0;i<14;i++)R(g,x+11+(i>>1),y-38-i,2,1,'#8a6338')}}});
 K.gehkarte.setze({x:FASS[0]-15,y:FASS[1]-9,w:32,h:13},2);
 // Speisekarte und Krückenplatz
 K.bild({id:'ug4b-speisen',x:1194,y:934,w:74,h:54,fy:986,fuss:{x:1200,y:980,w:60,h:6},male:function(g){R(g,6,49,62,4,'rgba(0,0,0,.35)');schraeg(g,12,8,6,51,4);schraeg(g,58,8,64,51,4);R(g,4,2,66,38,'#3a2616');R(g,5,3,64,36,'#7a5a34');R(g,8,6,58,30,'#20211f');var t=T('speisen');t.forEach(function(q,i){Z.schrift(g,q,37,8+i*9,9,i?Z.KREIDE:'#e0b23c','center')});R(g,50,37,8,2,'#e8e2d2')}});sperre(K,1194,74,986);
 K.bild({id:'ug4b-reserviert',x:1386,y:936,w:54,h:52,fy:985,fuss:{x:1408,y:980,w:6,h:5},male:function(g){R(g,16,48,24,3,'rgba(0,0,0,.35)');balken(g,24,24,5,26);Z.brett(g,0,2,54,24,39,[12]);var t=T('reserviert');Z.schrift(g,t[0],27,4,9,'#24140a','center');Z.schrift(g,t[1],27,15,9,'#24140a','center');for(var i=0;i<21;i++)R(g,39+(i>>2),29+i,2,1,i%5?'#8a6338':'#6b4a28');R(g,34,27,11,3,O);R(g,35,27,9,2,'#b9a472')}});sperre(K,1386,54,985);
 orte(K,[['fass',FASS[0]-17,FASS[1]-34,36,40],['speisen',1194,934,74,54],['reserviert',1396,936,44,50]])}
function besetzt(j){var l=[];for(var k in M){var m=M[k];if(m.hier==='benches'&&m.ph==='sitzt'&&SITZE[m.platz][2]===j)l.push(m)}return l}
// Steht einer am Ende auf und am anderen Ende sitzt noch jemand (höchstens zwei übrig): die Bank kippt, er landet am Boden, der in der Mitte fährt mit hoch
function pruefeBank(j){var l=besetzt(j),n=BANK[j][3],b=BA[j],m=null,ri=0;if(b.z||!l.length||l.length>2)return;var am=l.map(function(q){return SITZE[q.platz][3]}),li=am.indexOf(0),re=am.indexOf(n-1);if(li>=0&&re>=0||li<0&&re<0)return;m=l[li>=0?li:re];ri=li>=0?-1:1;if(l.length===2&&Math.abs(am[0]-am[1])>1)return;b.kipp(ri);m.ph='kippt';m.t=0;m.ri=ri;m.schlaeft=false}
function sitzHoch(m){var b=m.f.b;return Math.max(0,18-(b&&b.sitz||10))}
function sitzer(m,dt){var q=SITZE[m.platz],b=BA[q[2]],fr;m.dx=0;m.vor=0;
 if(m.ph==='setzt'){if(hin(m,q[0],q[1]+.5,50,dt)&&!b.z){m.ph='sitzt';m.t=6+zf()*20;m.schlaeft=false;m.rotz=0}else if(b.z&&m.x===q[0])stand(m,8)}
 else if(m.ph==='sitzt'){var h=Math.floor(uhr/2.3+m.spruch*7),z=hs(m.id,h,463);m.links=hs(m.id,h>>1,462)<.5;stand(m,9);m.hoch=sitzHoch(m);m.t-=dt;m.pf=0;m.rate=4;if(b.z&&b.a){m.hoch+=Math.round(Math.abs(b.a)*22);m.links=b.ri<0}m.rotz=b.z?b.a*(m.links?-1:1)*.8:m.schlaeft?.13+Math.sin(uhr*1.2+m.id)*.04:z<.2?.06:0;
  if(!(m.soll&&m.soll.bereich==='benches'&&m.soll.platz===m.platz)){m.hoch=0;m.rotz=0;m.ph='fort';fr=q[2];m.schlaeft=false;if(wegVonHier(m)){pruefeBank(fr);return}}
  if(m.t<=0){m.hoch=0;var r=zf();if(m.schlaeft){m.schlaeft=false;m.t=4+zf()*8}else if(r<.2&&(m.e.hp==null||m.id%3)){m.schlaeft=true;m.t=9+zf()*8}else if(r<.62&&!FA.wer){FA.wer=m;m.ph='hin';m.rotz=0;m.wp=zumFass(q);m.wi2=0;pruefeBank(q[2])}else{m.t=6+zf()*12;if(r>.8)pruefeBank(q[2]);else sage(m,'bank.rede')}if(m.ph==='sitzt')m.hoch=sitzHoch(m)}}
 else if(m.ph==='kippt'){m.t+=dt;var u=Math.min(1,m.t/.32);stand(m,9);m.hoch=Math.round(sitzHoch(m)*(1-u*u));m.x=q[0]+m.ri*13*u;m.y=q[1]+.5+4*u;m.links=m.ri>0;m.rate=14;m.pf=0;m.rotz=-.32*u;if(u>=1){m.ph='boden';m.t=1.5+zf()*.6;staub('benches',m.x,m.y,5);m.rotz=0;sage(m,'bank.kippt',true)}}
 else if(m.ph==='boden'){m.t-=dt;stand(m,m.t>.8?11:10);m.hoch=0;m.sand=true;m.sitz=m.t>.2?1:0;if(m.t<=0){m.sitz=0;m.sand=false;m.ph='setzt'}}
 else if(m.ph==='hin'||m.ph==='zurueck'){m.hoch=0;var p=m.wp[m.wi2];if(hin(m,p[0],p[1],m.e.hp<70?38:54,dt)){m.wi2++;if(m.wi2>=m.wp.length){if(m.ph==='hin'){m.ph='trinkt';m.t=0;m.links=false;m.mal=1+(zf()*2|0);if(zf()<.5)sage(m,'wasser')}else m.ph='setzt'}}if(m.ph!=='setzt'&&m.e.hp<70)m.hoch=(Math.floor(m.lauf/5)&7)>4?1:0}
 else if(m.ph==='trinkt'){m.t+=dt;m.links=false;var t=m.t,fx=FASS[0]-2,fy=FASS[1]-36,mx=m.x+9,my=m.y-40;u=t<.5?0:t<1?(t-.5)/.5:t<1.9?1:t<2.4?1-(t-1.9)/.5:0;FA.voll=t>.3&&t<1.5;FA.kx=fx+(mx-fx)*u;FA.ky=fy+(t<.5?Math.sin(t*6.3)*4:0)+(my-fy)*u-Math.sin(u*Math.PI)*6;stand(m,t>1&&t<1.9?10:8);m.rotz=t>1&&t<1.9?-.1:0;m.rate=9;if(t>1.1&&t<1.5&&zf()<dt*8)wirf('benches','spritzer',m.x+8,m.y-34,m.y+2,1,0,.25);
  if(t>2.6){if(--m.mal>0)m.t=0;else{FA.wer=null;m.rotz=0;if(wegVonHier(m))return;m.ph='zurueck';m.wp=zumFass(q).slice(0,-1).reverse().concat([[q[0],q[1]+(q[1]>GQ?8:12)]]);m.wi2=0}}}
 zeig(m,dt)}
function zumFass(q){var x=q[0],y=q[1];if(y>GQ)return[[x,y+8],[x<1332?1274:1390,y+8],[x<1332?1274:1390,GQ+6],TRINK];if(y>860)return[[x,y+13],[x<1380?x:1380,y+26],TRINK];return[[x,y+13],[1436,y+13],[1436,FASS[1]-28],[1384,FASS[1]-20],TRINK]}

// ══════ Anmelden ══════
// Bewegung aller Leute dieser Datei: eigener Takt, damit niemand auf dem Weg durch eine fremde Halle stehen bleibt
function takt(dt,t){uhr=t;if(!KK)return;FPS=KK.kamera().z<.62?15:30;if(redePause>0)redePause-=dt;RUN.length=0;var k,m;for(k in M){m=M[k];if(m.hier==='course'&&m.z==='da')RUN.push(m);if(m.z==='weg'){if(m.wohin)anhalten(m);laufe(m,dt)}else if(m.z==='da'&&m.wohin&&!m.soll)anhalten(m)}
 if(sichtbar('course')){for(k=0;k<2;k++){SA[k].takt(dt);SE[k].takt(dt)}WI.takt(dt);NE.takt();HU.takt(dt);FT.takt(dt);KI.takt(dt);for(k=0;k<RUN.length;k++)laeufer(RUN[k],dt)}else abseits('course');
 if(sichtbar('beam')){for(k=0;k<PA.length;k++)balkenPaar(PA[k],dt)}else abseits('beam');
 if(sichtbar('benches')){for(k=0;k<BA.length;k++)BA[k].takt(dt);for(k in M)if(M[k].hier==='benches'&&M[k].z==='da')sitzer(M[k],dt)}else abseits('benches')}
// Halle nicht im Bild: wer gehen soll, ist sofort weg
function abseits(id){for(var k in M){var m=M[k];if(m.hier!==id||m.z!=='da'||m.soll&&m.soll.bereich===id&&m.soll.platz===m.platz)continue;loese(m);if(m.soll)hinstellen(m);else{uebergeben(m);park(m)}}}
function anlegen(K){KK=K;M={};RUN=[];LISTE=null;PA=[];BA=[];redePause=3;uhr=0;U.takt(takt);var alt=K.treffer;K.treffer=function(x,y){var best=null;for(var k in M){var f=M[k].f;if(f.aus||Math.abs(x-f.x)>13||y<f.yy-56-M[k].hoch||y>f.yy+5)continue;if(!best||f.fy>best.fy)best=f}return best?{figur:{id:best.id,tippen:best.antippen}}:alt(x,y)}}
// Öffnen: alle stehen sofort; Schichtwechsel: wer zu sehen ist, geht zu Fuß (zuteilen prüft das je Person)
function oeffnen(K,l,o){if(o&&o.alle)zuteilen(K,{alle:o.alle,sofort:true})}
function wechsel(K,l,o){if(o&&o.alle)zuteilen(K,{alle:o.alle,vorher:o.vorher,sofort:o.alleSofort})}
KE.bereich({id:'course',plaetze:[0,1,2,3,4,5,6,7].map(function(i){var p=STATION[ANFANG[i]].da;return[p[0],p[1],0]}),uebung:'klettern',geraete:[],grund:grundBahn,male:function(K){anlegen(K);bahnAn(K)},leute:oeffnen,wechsel:wechsel});
KE.bereich({id:'beam',plaetze:[0,1,2,3].map(function(i){var b=BALKEN[i>>1];return[b[0]+(i&1?26:-26),b[1],i&1]}),uebung:'balancieren',geraete:[],grund:grundBalken,male:balkenAn,leute:oeffnen,wechsel:wechsel});
KE.bereich({id:'benches',plaetze:SITZE.map(function(s){return[s[0],s[1],0]}),uebung:null,geraete:[],grund:grundBaenke,male:baenkeAn,leute:oeffnen,wechsel:wechsel});
if(root.addEventListener)root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='keller'||!KK)return;if(d.id==='ug4b-seil')SE.forEach(function(s){s.laeute();s.ruck=.5});else if(d.id==='ug4b-kiste')KI.ruck=.5;else if(d.id==='ug4b-exit'&&!zahl(7)){FT.auf=true;root.setTimeout(function(){if(FT&&!zahl(7))FT.auf=false},700)}});
if(root.addEventListener)root.addEventListener('ludus4u:zu',function(){KK=null;M={};RUN=[];SA=[];SE=[];PA=[];BA=[];FA=WI=NE=FT=KI=null});

root.L4KBAHN={STATION:STATION,SITZE:SITZE,BALKEN:BALKEN,leute:function(){return M},paare:function(){return PA},baenke:function(){return BA},saecke:function(){return SA},dinge:function(){return{wippe:WI,falle:FT,netz:NE,fass:FA,tafel:TA}},strecke:strecke,_karte:function(K){KK=K},
 bereit:(root.fetch?root.fetch(BASIS+'../../sprache/unten-keller-bahn-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('UG4b texts:',e)})};
})(typeof self!=='undefined'?self:this);
