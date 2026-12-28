// WAS DIE DATEI TUT: Untergrund-Trainingsgelände, Schritt UG4a (UNTERGRUND_FAHRPLAN.md): Kraftkammer (strength), Schildreihe (wall) und Faustkeller (fists). self.L4KKRAFT, hängt an L4KELLER (UG1).
// · Kraftkammer, zehn Plätze: 0/1 Klimmzugstange (biegt sich unter jedem), 2 zieht am Seilzug, 3 hängt am anderen Ende, 4–9 heben Stein, Amphore oder Balken (Bohle unter der Last federt im
//   Aufschlag). Rutscht das Seil durch, fällt der Hängende und der Ziehende fliegt hoch. REGRET ist ein runder Stein in einer Rinne: rollt ab und zu los, die zwei vorderen springen, er kommt immer zurück.
//   Die Tafel zählt gehoben und fallen gelassen. Unter TAXES schaut eine Sandale hervor.
// · Schildreihe, sechs gegen sechs: Die Reihe schiebt hin und her (Schild an Schild: aus jedem Streifen wird gemessen, wie weit der Schild in jedem Bild reicht), bis eine Seite einbricht; die Tafel zählt
//   die Siege. Füße graben Furchen. Ab vier Paaren schiebt manche Runde einer in die falsche Richtung, gegen den Pfosten NOT THE ENEMY.
// · Faustkeller, drei Paare: Gerade, Haken, Doppeldeckung, Abducken, nach fünf Treffern sitzt einer. Schweiß fliegt, die Riemen flattern. Bei jedem Niederschlag zerspringt die Tonnase BEFORE, der
//   Scherbenhaufen AFTER wächst, Ersatz kommt vom Regal (nach Größe sortiert).
// · Leute wie in keller-grube.js: kommen und gehen zu Fuß, Weg über L4KELLER.NETZ; außerhalb des Bilds stehen sie sofort am Platz. Übungsstreifen aus L4LEUTE.uebung (heben, ziehen, klimmzug, druecken, boxen).
//   Solange einer fehlt, steht die Figur mit dem Grundstreifen da.
// · Kosten: je Figur ein drawImage, alles Bewegte hat kleine Kästen, Ruhendes 1 Bild je Sekunde; von weitem halbe Bildrate.
// Texte sprache/unten-keller-kraft-en.json. Notausschalter ?ug4a=0 (auch ?ug4=0, ?ug=0): Hallen abgesperrt, niemand wird dorthin eingeteilt (kellerplan.js ZU).
(function(root){
'use strict';
var KE=root.L4KELLER,U=root.L4U,L4=root.L4,D=root.document;if(!KE||!U||!KE.malen)return;
if(/[?&](ug|ug4|ug4a)=0\b/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var Z=KE.malen,R=Z.R,hs=Z.hs,teile=KE.teile,O='#33220f',MASS=L4.MASS,TX=null,uhr=0,nr=0,FPS=30,KK=null;
function T(k){return TX&&TX[k]!=null?TX[k]:k}
var zuletzt={};function aus(k){var a=T(k);if(!Array.isArray(a))return a;var i=hs(nr++,k.length,471)*a.length|0;if(i===zuletzt[k])i=(i+1)%a.length;zuletzt[k]=i;return a[i]}
function zf(){return hs(nr++,7,472)}      // nur fürs Bild, kein Spielzufall
function von(a,b){return a+(b-a)*zf()}
function LU(){return root.L4LEUTE||null}
var tab={};['puppe','kopf','sack','kette','brett'].forEach(function(a){tab[a]=KE.pendel(a)});
var redePause=0;function sage(m,k,immer){if(!m||!m.sicht||redePause>0&&!immer)return;redePause=6.5+zf()*5;KE.sage(m.f.x,m.f.yy-m.hoch-MASS-10,aus(k),2.7,KE.kopfVon(m))}
function wirf(b,art,x,y,bo,n,ri,st){if(teile.zahl()>38)n=Math.ceil(n/2);teile.wirf({bereich:b,art:art,x:x,y:y,boden:bo,n:n,richtung:ri||0,staerke:st||.6})}
function neu(w,h){var c=U.leinwand(w,h),g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]}
// Bewegtes mit Ruhebild: steht es still (ruht() gibt einen Schlüssel statt null), genügt ein drawImage; neu gemalt wird das Bild nur, wenn sich der Schlüssel ändert
function lebenRuhe(K,l,ruht){var q=l.rect,w=q.w,h=q.h,c=U.leinwand(w,h),key=null,malt=l.male;l.male=function(g,t){var k=ruht();if(k===null){malt(g,t);return}if(k!==key){key=k;var x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.translate(-q.x,-q.y);malt(x,t)}g.drawImage(c,q.x,q.y)};return K.leben(l)}
// Grundfläche gesperrt samt halber Figurenbreite, damit niemand seitlich in das Ding ragt
function sperr(K,x,y,w,h){K.gehkarte.setze({x:x-L4.RAND,y:y-4,w:w+2*L4.RAND,h:h+8},2)}
function weich(a,b,v){return a+(b-a)*Math.min(1,v)}

// ══════ Plätze ══════
var HEBER={4:[264,502],5:[320,502],6:[166,560],7:[232,560],8:[250,641],9:[334,641]},BAR=[[166,502],[206,502]],ZUG=[302,559],HANG=[366,559];
var KRAFT=[0,1,2,3,4,5,6,7,8,9].map(function(i){var p=i<2?BAR[i]:i===2?ZUG:i===3?HANG:HEBER[i];return[p[0],p[1],0]});
var WX=1308,WY=function(k){return 500+k*22},HALB=25;      // Schildreihe: Mitte, sechs Reihen hintereinander
var WAND=[];for(var wi=0;wi<6;wi++)WAND.push([WX-HALB,WY(wi),0],[WX+HALB,WY(wi),1]);
var PFOSTEN=[1415,548];
var RING=[[962,850],[1056,847],[1009,906]];      // Faustkeller: Mitte der Paare
var FAUST=[];RING.forEach(function(p){FAUST.push([p[0]-20,p[1],0],[p[0]+20,p[1],1])});

// ══════ Boden ══════
function bretter(g,x0,y0,w,h,s,dunkel){R(g,x0-3,y0-3,w+6,h+6,'#1c120a');for(var j=0;j*13<h;j++)for(var x=x0,k=0;x<x0+w;k++){var b=Math.min(34+(hs(j,k,s)*36|0),x0+w-x),y=y0+j*13,hh=Math.min(13,y0+h-y);R(g,x,y,b,hh,'#2c1d10');R(g,x,y,b-1,hh-1,(dunkel?['#5f4326','#543a20','#684a2a','#4b331c']:Z.BRETT)[hs(j,k,s+1)*4|0]);R(g,x,y,b-1,1,'rgba(255,220,160,.10)');
 R(g,x+3,y+4+(k&1)*4,b-9,1,'rgba(0,0,0,.2)');if(hs(j,k,s+2)>.6)R(g,x+6+(hs(k,j,s+3)*(b-14)|0),y+8,5,1,'rgba(0,0,0,.22)');R(g,x+2,y+2,1,1,'#8f8f92');R(g,x+b-4,y+9,1,1,'#8f8f92');x+=b}}
function loch(g,x,y,r,s){Z.fleck(g,x,y,r,s,'#23160c');Z.fleck(g,x,y-1,Math.max(2,r-4),s+3,'#120b06');for(var k=0;k<7;k++)Z.linie(g,x,y,x+Math.round(Math.cos(k*.9+s)*r*2.1),y+Math.round(Math.sin(k*.9+s)*r*1.1),'#24170d',1,k+s)}
function grundKraft(g,r,b){bretter(g,138,486,272,86,461);loch(g,280,530,8,3);loch(g,202,528,6,7);loch(g,352,500,7,12);
 [[264,502,0],[320,502,1],[166,560,2],[232,560,3],[250,641,4],[334,641,5]].forEach(function(p){Z.schrift(g,T('kreide')[p[2]],p[0]+(p[2]>3?-16:6),p[1]+(p[2]>3?-14:5),9,'rgba(207,201,186,.75)',p[2]>3?'right':'center')});
 // Rinne, die REGRET sich selbst gegraben hat
 R(g,190,640,208,9,'#120d0a');R(g,191,641,206,6,'#2a211b');R(g,191,646,206,2,'#4a3d33');for(var i=0;i<20;i++)R(g,194+i*10,642+(hs(i,1,463)*3|0),3+(hs(i,2,463)*5|0),1,'rgba(0,0,0,.35)');
 for(i=0;i<34;i++){var x=150+hs(i,1,464)*250,y=490+hs(i,2,464)*78;R(g,x|0,y|0,2+(i&1),1,i%3?'rgba(225,215,190,.30)':'rgba(0,0,0,.3)')}      // Kreidestaub
 Z.fleck(g,203,548,5,4,Z.BLUT)}
function grundWand(g,r,b){Z.flaeche(g,1156,480,1430,632,481,['#4a3a28','#3f3122'],Z.kasten(1156,480,274,152),b);Z.flaeche(g,1162,484,1424,628,482,Z.SAND,Z.kasten(1162,484,262,144),b);var i;
 for(i=0;i<13;i++){var y=494+i*10;Z.linie(g,1238+(hs(i,1,483)*24|0),y,1360+(hs(i,2,483)*24|0),y+2,'#6d5832',2,i)}
 for(i=0;i<26;i++){var li=i&1,fx=li?1268-(i>>1)*7:1346+(i>>1)*6,fy=500+(hs(i,3,484)*112|0);R(g,fx,fy,6,3,'#5c4a2a');R(g,li?fx+7:fx-2,fy,1,3,'#5c4a2a')}      // alle Füße zeigen nach vorn, alle Spuren führen nach hinten
 R(g,WX-1,486,2,138,'rgba(142,46,28,.55)');for(i=0;i<9;i++)R(g,WX-1,488+i*15+(hs(i,1,485)*5|0),2,5,'#82693b');Z.fleck(g,1226,612,6,5,Z.BLUT);Z.fleck(g,1386,520,5,8,Z.BLUT)}
function grundFaust(g,r,b){bretter(g,914,816,190,104,491,true);[[962,836,10],[1044,862,12],[1010,892,9],[1080,906,6]].forEach(function(p,i){Z.fleck(g,p[0],p[1],p[2],i+495,i===3?'#6d1f15':Z.BLUT);R(g,p[0]+p[2]+3,p[1]+4,3,1,Z.BLUT)});
 [[938,894],[1030,838],[1072,880],[984,866],[1090,832]].forEach(function(p){R(g,p[0],p[1],2,3,'#efe6cf');R(g,p[0],p[1]+3,2,1,'#7c6a50')});Z.schrift(g,T('ring'),1009,922,9,Z.KREIDE,'center')}

// ══════ Figuren ══════
var M={},SL={kraft:[],wand:[],faust:[]};
function mann(e){var m=M[e.id];if(m){m.e=e;return m}
 var f=U.figur({id:'ug4a-m-'+e.id,name:e.name,bild:e.bild,x:-9999,fy:-9999});m=M[e.id]={id:e.id,e:e,f:f,x:-9999,y:-9999,dx:0,dz:0,sitz:0,sz:0,hoch:0,vor:0,wink:0,griff:0,blick:0,weg:null,wi:0,lauf:0,st:null,sicht:false,stern:0,da:false,halle:null,auf:null,tun:null,spruch:hs(e.id,1,473),z:'weg',t:0,tempo:.9+hs(e.id,2,473)*.25,platt:0};
 var alt=f.male;f.pid=e.id;f.tippen=null;f.aus=true;f.yy=-9999;
 f.male=function(g,t){if(f.aus)return;var b=f.b;if(!b||!b.bild){f.fy=f.yy;alt(g);return}var k=b.k||1,w=b.cw,h=b.ch,x=f.x-b.ax*k,y=f.yy-b.ay*k-m.hoch;
  if(m.platt)R(g,f.x-8,f.yy-1,18,3,'rgba(0,0,0,.28)');      // Schatten bleibt am Boden, wenn er hängt
  if(m.sitz>.05){var hu=Math.round(17/k),s=Math.round(hu*k*(m.sand?.8:.66)*m.sitz),o=Math.floor(b.ay)-hu,z=f.row*h;g.drawImage(b.bild,f.col*w,z,w,o,x,y+s,w*k,o*k);g.drawImage(b.bild,f.col*w,z+o,w,h-o,x,y+o*k+s,w*k,(h-o)*k-s)}
  else if(m.wink){g.save();g.translate(f.x+3,f.yy-m.hoch-m.griff);g.rotate(m.wink);g.drawImage(b.bild,f.col*w,f.row*h,w,h,-b.ax*k-3,m.griff-b.ay*k,w*k,h*k);g.restore()}
  else g.drawImage(b.bild,f.col*w,f.row*h,w,h,x,y,w*k,h*k);
  if(m.danach)m.danach(g,f,b,k);
  if(m.stern>0)for(var j=0;j<3;j++){var a=t*5+j*2.1,q=f.yy-b.ay*k+12+m.sitz*12;R(g,Math.round(f.x+Math.cos(a)*11),Math.round(q+Math.sin(a)*3),2,2,j?'#f0d878':'#fff6d0')}};
 f.antippen=function(){var h=m.e.hp==null?100:Math.round(m.e.hp),a=T('tipp.'+(m.z==='raus'?'raus':m.weg?'geht':m.tun||'geht')),s=Array.isArray(a)?a[m.spruch*a.length|0]:a;U.hinweis(m.e.name+' '+s+' '+T('gesund').replace('{n}',h)+'.')};
 return m}
function stand(m,col,row){m.f.b=LU()&&LU().bild(m.id)||null;m.f.col=col;m.f.row=row|0;m.sand=false}
function zeig(m){var f=m.f,b;f.aus=false;f.x=Math.round(m.x+m.dx);f.yy=f.y=Math.round(m.y);f.fy=m.y+m.vor;b=f.b;if(b&&b.bild){var k=b.k||1;f.bw=Math.ceil(Math.max(b.ax,b.cw-b.ax)*k)+4+(m.wink?10:0);f.bh=Math.ceil(b.ay*k+Math.max(0,m.hoch))+8}}
// Übungsstreifen holen; b._r[Spalte] = wie weit Hand oder Schild in diesem Bild nach vorn reicht, b._o = Höhe der Hände über dem Fußpunkt im ersten Bild (Weltpunkte, einmal je Bild gemessen)
var mcv=null;
function miss(b,links,u){if(b._rb===b.bild)return;b._rb=b.bild;b._r=[];b._o=62;for(var i=0;i<12;i++)b._r.push(22);
 try{var w=b.cw,h=b.ch,k=b.k||1;if(!mcv)mcv=D.createElement('canvas');mcv.width=w*12;mcv.height=h;var g=mcv.getContext('2d',{willReadFrequently:true});g.drawImage(b.bild,0,0);var d=g.getImageData(0,0,w*12,h).data,bis=Math.floor(b.ay-16/k),x,y;
  for(i=0;i<12;i++){var mx=0;for(y=0;y<bis;y++)for(x=0;x<w;x++)if(d[(y*w*12+i*w+x)*4+3]>120){var r=links?b.ax-x:x+1-b.ax;if(r>mx)mx=r}if(mx>4)b._r[i]=mx*k}
  if(u==='ziehen'||u==='klimmzug'){var a=Math.max(0,Math.floor(b.ax+6/k)),e=Math.min(w-1,Math.ceil(b.ax+12/k));for(y=0;y<h;y++){for(x=a;x<=e;x++)if(d[(y*w*12+x)*4+3]>120)break;if(x<=e)break}b._o=(b.ay-y)*k-2}}catch(e){}}
function streif(m,u,links){var b=LU()&&LU().uebung?LU().uebung(m.id,u,links?1:0):null;if(b&&b.bild&&b.n===12){miss(b,!!links,u);m.st=b}else m.st=null;return m.st}
function zeigeSt(m,col){m.f.b=m.st;m.f.row=0;m.f.col=col;m.sand=false}
function loese(m){for(var h in SL)for(var i=0;i<SL[h].length;i++)if(SL[h][i]===m)SL[h][i]=null;m.auf=null;m.da=false;m.sz=m.sitz=m.dx=m.dz=m.hoch=m.wink=m.platt=m.stern=m.vor=0;m.danach=null;m.ab=null;m.fl=null;m.falsch=false}
function park(m){loese(m);var f=m.f;f.aus=true;m.sicht=false;m.halle=null;m.weg=null;m.wo=null;f.x=f.y=f.fy=f.yy=-9999;m.x=m.y=-9999;m.z='fort';if(LU()&&LU().uebungFrei)LU().uebungFrei(m.id);m.st=null}

// ── Wege: vom Platz zum Gang der Halle, über das Wegnetz (kürzester Weg), zum neuen Platz ──
var TREPPE=[128,100],NB=null,KN={};
function netz(){if(NB)return;NB={};KE.NETZ.knoten.forEach(function(q){KN[q.id]=q;NB[q.id]=[]});KE.NETZ.kanten.forEach(function(e){var d=Math.hypot(KN[e[0]].x-KN[e[1]].x,KN[e[0]].y-KN[e[1]].y);NB[e[0]].push([e[1],d]);NB[e[1]].push([e[0],d])})}
var GANG={strength:604,wall:604,fists:938};
function zumGang(h,x,y){var g=GANG[h],o=[[x,y]];
 if(h==='strength'){if(y<530){var gx=x<232?200:282;if(x<185)gx=142;o.push([gx,y+8],[gx,g])}else if(y>620)o.push([x+26,y-8],[x+26,g]);else o.push([x,g])}
 else if(h==='wall'){if(x>WX)o.push([1398,y+2],[1398,638],[1262,638],[1248,g]);else o.push([1250,y+2],[1250,g])}
 else o.push([x,g]);return o}
function netzweg(a,b){netz();var d={},v={},off={},k,n;a.forEach(function(q){d[q[0]]=q[1];off[q[0]]=1});var z={};b.forEach(function(q){z[q[0]]=q[1]});var best=null,bd=1e9;
 for(;;){n=null;for(k in off)if(off[k]&&(n===null||d[k]<d[n]))n=k;if(n===null||d[n]>=bd)break;off[n]=0;if(z[n]!=null&&d[n]+z[n]<bd){bd=d[n]+z[n];best=n}NB[n].forEach(function(e){var w=d[n]+e[1];if(d[e[0]]==null||w<d[e[0]]){d[e[0]]=w;v[e[0]]=n;off[e[0]]=1}})}
 var o=[];for(k=best;k!=null;k=v[k])o.unshift([KN[k].x,KN[k].y]);return o}
function ein(h,p){netz();var o=[];for(var k in KN)if(/^[lmruo]-/.test(k)&&Math.abs(KN[k].y-GANG[h])<26){var r=KE.rect(h);if(KN[k].x>r.x&&KN[k].x<r.x+r.w)o.push([k,Math.hypot(KN[k].x-p[0],KN[k].y-p[1])])}return o}
function pfad(h1,x1,y1,h2,x2,y2){netz();var a,b,va=[],vb=[];
 if(h1&&h1===h2&&Math.abs(y1-y2)<3&&Math.abs(x1-x2)<46)return[[x2,y2]];
 if(h1){va=zumGang(h1,x1,y1).slice(1);a=ein(h1,va[va.length-1])}else{var n=null,nd=1e9;for(var k in KN){var q=Math.hypot(KN[k].x-x1,KN[k].y-y1);if(q<nd){nd=q;n=k}}a=[[n,0]]}
 if(h2){vb=zumGang(h2,x2,y2);b=ein(h2,vb[vb.length-1]);vb.reverse()}else{vb=[TREPPE];b=[['treppe',0]]}
 if(h1&&h1===h2)return va.concat(vb);return va.concat(netzweg(a,b),vb)}
function geh(m,h,x,y,dann){m.weg=pfad(m.wo,m.x,m.y,h,x,y);m.wi=0;m.wo=null;m.dann=dann||null;m.dx=m.dz=m.sitz=m.sz=m.hoch=m.wink=m.platt=m.stern=m.vor=0;m.danach=null;m.eile=84+hs(m.id,3,474)*34}
function laufe(m,dt){if(m.spaet>0){m.spaet-=dt;return}var v=m.eile*dt,w=m.weg[m.wi],dx=w[0]-m.x,dy=w[1]-m.y,d=Math.hypot(dx,dy);
 while(d<=v){m.x=w[0];m.y=w[1];v-=d;m.wi++;if(m.wi>=m.weg.length){m.weg=null;var f=m.dann;m.dann=null;if(f)f();return}w=m.weg[m.wi];dx=w[0]-m.x;dy=w[1]-m.y;d=Math.hypot(dx,dy)}
 m.x+=dx/d*v;m.y+=dy/d*v;m.lauf+=m.eile*dt;if(Math.abs(dx)>2)m.blick=dx<0?1:0;stand(m,Math.floor(m.lauf/5)&7,m.blick);zeig(m)}
// kurzer Weg am Platz (zum Pfosten und zurück)
function schritt(m,x,y,dt,v){var dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy),s=(v||52)*dt;if(d<=s){m.x=x;m.y=y;return true}m.x+=dx/d*s;m.y+=dy/d*s;m.lauf+=s;stand(m,Math.floor(m.lauf/4.6)&7,dx<0?1:0);return false}

var HN={strength:'kraft',wall:'wand',fists:'faust'},TUN={strength:'hebt',wall:'schiebt',fists:'boxt'};
function setzen(m,h,p,sofort){var q=(h==='strength'?KRAFT:h==='wall'?WAND:FAUST)[p],x=q[0],y=q[1];m.halle=h;m.platz=p;m.auf=h+p;m.tun=h==='strength'?p<2?'stange':p===2?'zieht':p===3?'haengt':'hebt':TUN[h];m.links=!!q[2];m.z='weg';SL[HN[h]][p]=m;
 var an=function(){m.x=x;m.y=y;m.da=true;m.wo=h;m.z='neu';m.blick=m.links?1:0};if(sofort){m.weg=null;m.spaet=0;an();stand(m,8,m.blick);zeig(m)}else geh(m,h,x,y,an)}
// Kraftkammer: Steht nur einer am Seilzug, zieht er (am anderen Ende hängt dann EX-WIFE). Schildreihe: wenige rücken in die Mitte zusammen
function ordnen(h,l){var o={};l.forEach(function(e){if(e.platz>=0)o[e.platz]=e});if(h==='strength'&&o[3]&&!o[2]){o[2]=o[3];delete o[3]}
 if(h==='wall'){var P=[],n={};for(var k=0;k<6;k++)if(o[2*k]||o[2*k+1])P.push([o[2*k],o[2*k+1]]);var s=(6-P.length+1)>>1;P.forEach(function(p,i){if(p[0])n[2*(i+s)]=p[0];if(p[1])n[2*(i+s)+1]=p[1]});return n}return o}
function wechsel(h,l,o){o=o||{};var N=ordnen(h,l),da={},p,k,m,alle=o.alle||{};for(p in N)da[N[p].id]=1;
 for(k in M){m=M[k];if(m.halle!==h||da[k])continue;var anders=['strength','wall','fists'].some(function(b){return b!==h&&(alle[b]||[]).some(function(e){return e.id===m.id})});loese(m);m.halle=null;
  if(anders)continue;if(o.sofort||!m.sicht){park(m);continue}m.z='raus';geh(m,null,0,0,(function(m){return function(){park(m)}})(m))}
 for(p in N){m=mann(N[p]);if(m.auf===h+p&&m.sicht)continue;var frisch=!m.sicht;loese(m);if(frisch&&!o.sofort){m.x=TREPPE[0];m.y=TREPPE[1]-hs(m.id,5,475)*8;m.wo=null;m.spaet=hs(m.id,6,475)*3.5}m.sicht=true;setzen(m,h,+p,o.sofort)}}

// ══════ Kraftkammer ══════
var BARY=430,HK=[79,78,74,68,62,57,54,54,60,69,77,79],ZK=[78,74,67,58,48,41,40,40,58,69,70,76],KR=null;      // Höhe der (oberen) Hand je Bild, wie in kampfkern.js HALT
function zaehltafel(K,id,x,y,w,zeilen,fy){var c=U.leinwand(w,zeilen.length*11+6),S={n:zeilen.map(function(z){return z[1]})};S.neu=function(){var g=c.getContext('2d');R(g,0,0,w,c.height,'#3a2616');R(g,1,1,w-2,c.height-2,'#7a5a34');R(g,1,1,w-2,1,'#a98048');R(g,3,3,w-6,c.height-6,'#20211f');zeilen.forEach(function(z,i){Z.schrift(g,z[0],6,4+i*11,9,Z.KREIDE);Z.schrift(g,String(S.n[i]),w-6,4+i*11,9,'#f3dfa8','right')});K.neuStelle(id)};
 S.plus=function(i){S.n[i]++;S.neu()};K.bild({id:id,x:x,y:y,w:w,h:c.height,ebene:'hinten',flach:true,img:c});S.neu();return S}
function kraftMale(K){KR={regret:null,stange:null,zug:null,bohlen:[],uhr:0};KR.tafel=zaehltafel(K,'ug4a-tafel-kraft',235,426,64,[[T('gehoben'),212],[T('gefallen'),214]]);
 // Klimmzugstange: zwei Pfosten (hinter den Leuten), die Stange biegt sich
 var x0=140,x1=234;K.bild({id:'ug4a-stange',x:x0-9,y:BARY-8,w:x1-x0+18,h:502-BARY+14,fy:500,fuss:{x:x0-8,y:494,w:16,h:8},male:function(g){[9,x1-x0+9].forEach(function(x,j){var h=502-BARY+8;R(g,x-8,h-3,17,4,'rgba(0,0,0,.35)');R(g,x-4,2,8,h-3,O);R(g,x-3,3,6,h-5,'#6e4c2a');R(g,x-3,3,2,h-5,'#94693b');R(g,x+2,3,1,h-5,'#543a20');R(g,x-8,h-6,16,6,O);R(g,x-7,h-5,14,4,'#5c3e21');R(g,x-7,h-5,14,1,'#94693b');R(g,x-5,4,10,8,'#24252a');R(g,x-5,4,10,1,'#8f9096');for(var i=0;i<5;i++)R(g,x-3+(hs(i,j,476)*5|0),18+i*10,2,1,'#3a2616');
   for(i=0;i<3;i++){R(g,x-4,24+i*4,8,2,i&1?'#8d7443':'#c8ad74')}})}});sperr(K,x0-8,492,16,10);sperr(K,x1-8,492,16,10);
 var S=KR.stange={last:[0,0],a:[0,0],t:[-99,-99]};S.senk=function(x){var y=0;for(var i=0;i<2;i++){var b=BAR[i][0]+3,u=x<b?(x-x0)/(b-x0):(x1-x)/(x1-b);u=Math.max(0,Math.min(1,u));y+=(S.last[i]*4+S.a[i]*KE.ausschlag(tab.brett,KR.uhr-S.t[i]))*u*(2-u)}return y};
 S.l=lebenRuhe(K,{id:'ug4a-stab',rect:{x:x0-6,y:BARY-8,w:x1-x0+12,h:24},fps:2,ebene:'sortiert',fy:501,male:function(g){var n=FPS<30?10:3;for(var x=x0-5;x<x1+5;x+=n){var y=BARY+Math.round(S.senk(x));R(g,x,y-2,n,5,'#1d1a18');R(g,x,y-1,n,3,'#8a6338');if(n<9)R(g,x,y-1,n,1,'#c79a5c')}if(n>9)return;[BAR[0][0]+3,BAR[1][0]+3].forEach(function(b){var y=BARY+Math.round(S.senk(b));R(g,b-9,y-1,19,3,'#4d2f17');R(g,b-9,y-1,19,1,'#8a5a30')})}},function(){return S.last[0]<.01&&S.last[1]<.01&&KR.uhr-S.t[0]>1.3&&KR.uhr-S.t[1]>1.3?'r':null});      // Lederwickel an den Griffen
 // Bohlen unter den Lasten: federn im Aufschlag
 for(var i=4;i<10;i++)(function(i){var p=HEBER[i],B={a:0,t:-99};KR.bohlen[i]=B;B.l=lebenRuhe(K,{id:'ug4a-bohle-'+i,rect:{x:p[0]-4,y:p[1]-6,w:40,h:14},fps:1,ebene:'sortiert',fy:p[1]-40,male:function(g){var d=Math.round(B.a*KE.ausschlag(tab.brett,KR.uhr-B.t)),x=p[0]-2,y=p[1]-3;R(g,x,y+4,36,4,'rgba(0,0,0,.35)');
   for(var k=0;k<4;k++){var dd=k===1||k===2?d:-(d>>1);R(g,x+k*9,y+dd,9,6,O);R(g,x+k*9,y+1+dd,9,4,k&1?'#7a5630':'#8a6338');R(g,x+k*9,y+1+dd,9,1,'#b08a55')}R(g,x,y+1,3,4,'#55565c');R(g,x+33,y+1,3,4,'#55565c');R(g,x+12,y+2+d,9,2,'#4a331c')}},function(){return KR.uhr-B.t>1?'r':null})})(i);
 seilzug(K);regret(K);
 // TAXES und die Sandale
 K.bild({id:'ug4a-taxes',x:128,y:612,w:48,h:42,fy:651,fuss:{x:131,y:642,w:42,h:9},male:function(g){R(g,2,36,46,5,'rgba(0,0,0,.4)');for(var y=0;y<36;y++){var b=y<3?10+y*2:y<8?16+(y-3):y<30?21:21-(y-30);R(g,22-b-1,3+y,2*b+2,1,'#1d1c1a');R(g,22-b,3+y,2*b,1,'#77756b');R(g,22-b,3+y,6,1,'#989589');R(g,22+b-9,3+y,9,1,'#56554d');if(hs(y,1,477)>.4)R(g,22-b+6+(hs(y,2,477)*(2*b-16)|0),3+y,4,1,hs(y,3,477)>.5?'#8b887d':'#63625a')}
   R(g,13,3,17,1,'#b3b0a2');Z.linie(g,30,6,36,20,'#3c3b36',1,2);Z.linie(g,36,20,33,28,'#3c3b36',1,3);Z.schrift(g,T('steine')[0],23,16,9,'#1d1c1a','center');Z.schrift(g,T('steine')[0],22,15,9,'#d8d3c0','center');
   R(g,35,36,13,4,O);R(g,36,37,11,2,'#8a5a30');R(g,39,33,2,5,'#a8703e');R(g,43,34,2,4,'#a8703e');R(g,46,36,2,2,'#c79a5c')}});sperr(K,129,636,46,16);
 K.ort({id:'ug4a-ort-taxes',name:T('ort.taxes').name,sub:T('ort.taxes').sub,platzhalter:false,rect:{x:128,y:612,w:46,h:42},tuer:{x:150,y:606},anker:{x:150,y:608}});
 K.ort({id:'ug4a-ort-regret',name:T('ort.regret').name,sub:T('ort.regret').sub,platzhalter:false,rect:{x:356,y:618,w:56,h:36},tuer:{x:384,y:606},anker:{x:384,y:614}})}

// Seilzug: Galgen, zwei Rollen, Seil von den Händen über die Rollen zum Trapez
function seilzug(K){var P1=[314,442],P2=[369,442],S=KR.zug={h:0,v:0,z:'zieht',t:0,puller:0,pv:0,dreh:0,runden:0,wi:0,hand:0,last:0};
 K.bild({id:'ug4a-galgen',x:300,y:424,w:112,h:140,fy:556,fuss:{x:396,y:549,w:14,h:8},male:function(g){var x=98,y=132;R(g,88,y-2,24,4,'rgba(0,0,0,.35)');R(g,x-1,4,10,y-4,O);R(g,x,5,8,y-6,'#6e4c2a');R(g,x,5,2,y-6,'#94693b');R(g,x+6,5,2,y-6,'#543a20');R(g,2,4,108,8,O);R(g,3,5,106,6,'#7a5630');R(g,3,5,106,1,'#a98048');R(g,3,9,106,1,'#5c3e21');
   for(var i=0;i<20;i++)R(g,x-1-i,32-i,4,4,i%5?'#5c3e21':'#4a331c');R(g,x-8,y-6,24,7,O);R(g,x-7,y-5,22,5,'#5c3e21');R(g,x-7,y-5,22,1,'#94693b');[40,74,100].forEach(function(k){R(g,x-2,k,12,4,'#24252a');R(g,x-2,k,12,1,'#8f9096')});R(g,x+1,56,6,1,'#d9c9a0');R(g,x+1,59,6,1,'#d9c9a0');R(g,x+1,62,4,1,'#d9c9a0');
   [14,69].forEach(function(k){R(g,k-1,10,3,5,'#24252a')})}});sperr(K,394,548,16,10);
 S.seil=lebenRuhe(K,{id:'ug4a-seil',rect:{x:302,y:432,w:94,h:126},fps:30,ebene:'sortiert',fy:557,male:function(g){var c1='#c8ad74',c2='#8d7443',i,x;
   function ab(x0,y0,x1,y1){var n=Math.max(1,Math.round(y1-y0)),off=Math.round(S.hand)&3;if(FPS<30){R(g,Math.round((x0+x1)/2),y0,2,n,c1);return}for(var i=0;i<n;i++)R(g,Math.round(x0+(x1-x0)*i/n),y0+i,2,1,((i+off)>>1)&1?c1:c2)}
   [P1,P2].forEach(function(p){if(FPS<30){R(g,p[0]-6,p[1]-6,12,12,'#1d1a18');R(g,p[0]-4,p[1]-4,8,8,'#8a6338');return}for(var y=-7;y<=7;y++){var b=Math.round(Math.sqrt(55-y*y));R(g,p[0]-b,p[1]+y,2*b,1,'#1d1a18');if(b>3&&y>-7&&y<7){b-=2;R(g,p[0]-b,p[1]+y,2*b,1,y<-3?'#b08a55':y>3?'#6b4a28':'#8a6338')}}for(var k=0;k<2;k++){var a=S.dreh+k*1.571;Z.linie(g,p[0]-Math.round(Math.cos(a)*4),p[1]-Math.round(Math.sin(a)*4),p[0]+Math.round(Math.cos(a)*4),p[1]+Math.round(Math.sin(a)*4),'#4a331c',1,1)}R(g,p[0]-1,p[1]-1,2,2,'#c4c8cc')});
   if(FPS<30)R(g,P1[0]-2,P1[1]-8,P2[0]-P1[0]+5,2,c1);else for(i=P1[0]-2;i<=P2[0]+2;i++)R(g,i,P1[1]-8,1,2,((i+Math.round(S.hand))>>1)&1?c1:c2);
   ab(P1[0]-6,P1[1]-4,P1[0]-4,549);R(g,P1[0]-10,548,16,4,c2);R(g,P1[0]-9,548,14,1,c1);R(g,P1[0]-7,551,12,2,c2);      // Rest des Seils liegt am Boden
   var y=S.griffY||480,ex=Math.round(P2[0]+6+Math.sin(S.wi)*(y-P2[1]));ab(P2[0]+6,P2[1]-4,ex,y-4);
   if(S.netz){x=ex-15;y-=2;for(i=0;i<9;i++){R(g,ex-1-i,y+i,2,1,c2);R(g,ex+i,y+i,2,1,c2)}R(g,x-1,y+9,32,27,'#1d1c1a');R(g,x+1,y+7,28,31,'#1d1c1a');R(g,x,y+10,30,25,'#7c7a70');R(g,x+2,y+8,26,29,'#7c7a70');R(g,x+2,y+8,20,4,'#a5a294');R(g,x+24,y+14,5,20,'#56554d');for(i=0;i<4;i++){R(g,x+3+i*8,y+8,1,29,'rgba(200,173,116,.75)');R(g,x,y+12+i*7,30,1,'rgba(200,173,116,.75)')}R(g,x+3,y+15,24,13,'#8a6338');Z.schrift(g,T('steine')[1],x+15,y+17,9,'#1d120a','center');if(S.h<14)R(g,ex-15,552,30,3,'rgba(0,0,0,.25)')}
   else{R(g,ex-11,y-4,23,5,O);R(g,ex-10,y-3,21,3,'#8a6338');R(g,ex-10,y-3,21,1,'#c79a5c')}}},function(){return S.netz&&!S.zieher&&S.h<.1?'r':null})}
function zugTakt(dt){var S=KR.zug,a=SL.kraft[2],b=SL.kraft[3],ok=a&&a.da&&streif(a,'ziehen',0),hb=b&&b.da&&streif(b,'klimmzug',0);S.netz=!hb;S.zieher=ok;S.t+=dt;S.seil.fps=ok||S.v?FPS:2;
 var oben=hb?36:40,vorher=S.h;
 if(!ok){S.v=S.h>0?Math.min(60,S.v+80*dt):0;S.h=Math.max(0,S.h-S.v*dt);S.puller=0;if(a&&a.da){stand(a,8,0);a.hoch=0;zeig(a)}}
 else{if(a.z==='neu'){a.z='los';a.col=0;a.ms=0}var du=a.st.dauer;
  if(S.z==='zieht'){a.ms+=dt*1000*a.tempo;while(a.ms>du[a.col]){a.ms-=du[a.col];a.col=(a.col+1)%12;if(a.col===6){S.runden++;S.ruck=1;if(b&&b.da)b.schwung=.07;wirf('strength','staub',a.x-6,a.y-1,a.y,1)}
     if(a.col===0&&S.runden>=3&&(S.h>=oben-2||zf()<.22)){S.z='haelt';S.t=0;break}}
   if(a.col>0&&a.col<7)S.h=Math.min(oben,S.h+dt*17*a.tempo);}
  else if(S.z==='haelt'){a.col=0;a.zit=1;if(S.t>.9){S.z='rutscht';S.v=0;a.zit=0;S.pv=165}}
  else if(S.z==='rutscht'){S.v+=420*dt;S.h-=S.v*dt;S.puller+=S.pv*dt;S.pv-=330*dt;if(S.puller<0)S.puller=0;if(S.h<=0){S.h=0;S.v=0;S.z='unten';S.t=0;wirf('strength','staub',HANG[0],HANG[1]-1,HANG[1],6);wirf('strength','splitter',HANG[0],HANG[1]-3,HANG[1]+4,S.netz?3:1);KR.tafel.plus(1);beben(1);
    if(hb){b.sz=1;b.sitz=1;b.stern=1;sage(zf()<.5?b:a,zf()<.5?'zug.unten':'zug.oben')}else sage(a,'zug.oben')}}
  else{S.puller=Math.max(0,S.puller+S.pv*dt);S.pv-=300*dt;if(S.puller===0&&!S.gelandet){S.gelandet=true;wirf('strength','staub',a.x,a.y-1,a.y,3);a.sitz=.5;a.sz=0}if(S.t>2){S.z='zieht';S.runden=0;S.gelandet=false;a.col=0;a.ms=0;if(b){b.sz=0;b.stern=0}}}
  zeigeSt(a,a.col);a.hoch=Math.round(S.puller);a.platt=a.hoch>2?1:0;a.dx=a.zit&&S.z==='haelt'?((uhr*22|0)&1?1:-1):0;a.sitz=weich(a.sitz,a.sz,dt*7);a.vor=0;zeig(a)}
 S.hand+=(S.h-vorher)*1;S.dreh+=(S.h-vorher)*.18;
 S.wi=hb?S.wi:S.h>6?Math.sin(uhr*2.2)*.035:0;
 if(hb){b.schw=weich(b.schw||0,S.h>3?.075:0,dt*2);S.wi=Math.sin(uhr*2.1)*b.schw;var o=b.st._o,unten=S.h<1.5;b.griff=o;
   if(unten&&b.sitz>.1){zeigeSt(b,0);b.hoch=0;S.griffY=HANG[1]-o+b.sitz*12}
   else{zeigeSt(b,S.h>8?((uhr*2.3|0)%5===0?1:(uhr*2.3|0)%3?0:11):0);b.hoch=Math.round(S.h);S.griffY=HANG[1]-o-b.hoch}
   b.platt=b.hoch>2?1:0;b.wink=b.hoch>3?-S.wi*.9:0;b.dx=Math.round(HANG[0]+9+Math.sin(S.wi)*(S.griffY-442)-HANG[0]-6);b.sitz=weich(b.sitz,b.sz,dt*(b.sz?30:5));b.vor=.4;zeig(b)}
 else{S.griffY=521-S.h;if(b&&b.da){stand(b,8,0);b.hoch=0;zeig(b)}}}
function beben(st){for(var i=4;i<10;i++){var B=KR.bohlen[i];if(KR.uhr-B.t>.8){B.a=1.2*st;B.t=KR.uhr;B.l.fps=FPS}}}

// REGRET: rollt los, prallt links ab und kommt zurück
function regret(K){var S=KR.regret={x:382,v:0,z:'ruht',t:8,an:0},RR=13,c=neu(30*16,30),r=D.createElement('canvas'),i;r.width=r.height=30;var q=r.getContext('2d');
 for(var y=-RR;y<=RR;y++){var b=Math.round(Math.sqrt(RR*RR-y*y)+(hs(y,1,478)-.5)*1.4);R(q,15-b-1,15+y,2*b+2,1,'#1d1c1a');if(Math.abs(y)<RR){R(q,15-b,15+y,2*b,1,'#7f7c71');for(var k=0;k<3;k++)R(q,15-b+(hs(y,k,479)*2*b|0),15+y,2,1,k?'#63625a':'#9a978a')}}
 Z.linie(q,7,10,14,14,'#3c3b36',1,1);Z.linie(q,14,14,12,22,'#3c3b36',1,2);R(q,18,8,5,4,'#56554d');R(q,9,18,4,3,'#a5a294');R(q,19,17,2,2,'#1d1c1a');R(q,21,19,3,1,'#1d1c1a');R(q,16,19,2,1,'#1d1c1a');      // schaut bekümmert
 for(i=0;i<16;i++){c[1].save();c[1].translate(i*30+15,15);c[1].rotate(i*Math.PI/8);c[1].drawImage(r,-15,-15);c[1].restore()}
 S.l=K.leben({id:'ug4a-regret',rect:{x:366,y:618,w:32,h:34},fps:1,ebene:'sortiert',fy:647,male:function(g){var x=Math.round(S.x),k=((Math.round((S.x-382)/RR/(Math.PI/8))%16)+16)%16;R(g,x-12,645,25,4,'rgba(0,0,0,.4)');g.drawImage(c[0],k*30,0,30,30,x-15,632-13-(S.hops|0),30,30);
   R(g,x-12,645,25,2,'#2a211b')}});      // steckt ein Stück in der Rinne
 K.bild({id:'ug4a-regretschild',x:388,y:620,w:28,h:34,fy:650,fuss:{x:397,y:643,w:8,h:7},male:function(g){R(g,12,10,5,22,O);R(g,13,10,3,21,'#6e4c2a');R(g,4,28,20,5,O);R(g,5,29,18,3,'#5c3e21')}});
 K.bild({id:'ug4a-regretbrett',x:372,y:610,w:44,h:15,fy:650.2,fuss:{x:397,y:643,w:8,h:7},male:function(g){Z.brett(g,0,0,44,15,27);Z.schrift(g,T('steine')[2],22,3,9,'#24140a','center')}});
 K.bild({id:'ug4a-prell',x:186,y:630,w:10,h:22,fy:650,fuss:{x:187,y:644,w:8,h:6},male:function(g){R(g,0,2,9,19,O);R(g,1,3,7,17,'#6e4c2a');R(g,1,3,2,17,'#94693b');R(g,0,6,9,4,'#8d7443');R(g,0,7,9,1,'#c8ad74');R(g,6,12,3,5,'#543a20')}});sperr(K,188,636,224,14)}
function regretTakt(dt){var S=KR.regret,vor=SL.kraft[8]||SL.kraft[9],x=S.x;S.t-=dt;
 if(S.z==='ruht'){if(S.t<1.1&&S.t>0){S.hops=(S.t*14|0)&1;S.l.fps=FPS}if(S.t<=0){S.z='hin';S.v=-30;S.hops=0;S.l.fps=30;var r=SL.kraft.filter(function(m){return m&&m.da});if(r.length)sage(r[zf()*r.length|0],'regret.los',true)}}
 else if(S.z==='hin'){S.v-=70*dt;if(S.v<-118)S.v=-118;S.x+=S.v*dt;if(S.x<=211){S.x=211;S.v=34;S.z='ab';S.t=1.5;wirf('strength','splitter',197,636,650,4,1);wirf('strength','staub',203,644,648,3);beben(1.4);KR.tafel.plus(1)}}
 else if(S.z==='ab'){S.v-=S.v*1.6*dt;S.x+=S.v*dt;if(S.t<=0){S.z='her';S.v=8;if(vor)sage(vor,'regret.da')}}
 else{S.v=Math.min(86,S.v+38*dt);S.x+=S.v*dt;if(S.x>=382){S.x=382;S.v=0;S.z='ruht';S.t=von(17,32);S.l.fps=1;S.l._fi=-1;wirf('strength','staub',394,644,648,3)}}
 var q=S.l.rect;q.x=Math.round(S.x)-16;if(S.z!=='ruht'&&((x/14|0)!==(S.x/14|0)))wirf('strength','staub',S.x-(S.v>0?10:-10),645,648,1);
 for(var i=8;i<10;i++){var m=SL.kraft[i];if(!m||!m.da)continue;var d=Math.abs(m.x+5-S.x),vv=Math.abs(S.v);m.huepf=S.z!=='ruht'&&vv>12&&d<40?Math.round(31*Math.sqrt(Math.max(0,1-d*d/1600))):0}}

// Stein, Amphore oder Balken: heben, manchmal zittern und fallen lassen
var HUB=[0,1,2,3,4,5,6,7,8,9,10,11],PATZER=[0,1,2,3,4,5,4,5,4,5,4,5,4,5,10,11];
function heber(m,dt){var S=streif(m,'heben',0),B=KR.bohlen[m.platz];if(!S){stand(m,(uhr*.7+m.spruch*5|0)&1?11:8,0);m.hoch=m.huepf||0;zeig(m);return}
 if(m.z==='neu'){m.z='ruh';m.t=von(.1,1.6);m.zahl=0}
 var art=m.id%3,col;
 if(m.z==='ruh'){m.t-=dt;col=m.t>.5?11:0;if(m.t<=0){m.z='hub';m.i=0;m.ms=0;m.patzt=zf()<.24;m.lang=zf()<.22;if(m.patzt&&zf()<.35)sage(m,'heben.vor')}}
 if(m.z==='hub'){var L=m.patzt?PATZER:HUB,d;m.ms+=dt*1000*m.tempo;for(;;){col=L[m.i];d=S.dauer[col]*(m.patzt&&m.i>5&&m.i<14?.8:m.lang&&col===7?4.5:col<6?1.15:1);if(m.ms<d)break;m.ms-=d;m.i++;if(m.i>=L.length){m.z='ruh';m.t=von(.5,1.9);m.zahl++;col=11;break}
   if(L[m.i]===10){var st=m.patzt?1:.6,x=m.x+13;B.a=m.patzt?5:3;B.t=KR.uhr;B.l.fps=FPS;wirf('strength',art===1?'sand':'staub',x,m.y-4,m.y+4,art===1?5:3,0,.8);if(art===2)wirf('strength','splitter',x,m.y-5,m.y+5,2);wirf('strength','staub',x,m.y-1,m.y+2,m.patzt?4:2);KR.tafel.plus(m.patzt?1:0);m.ruck=.16;if(m.patzt){beben(.8);sage(m,'heben.fall')}else if(zf()<.16)sage(m,'heben.gut')}
   if(L[m.i]===7&&art===1)wirf('strength','sand',m.x+8,m.y-58,m.y+3,3,zf()<.5?-1:1,.5)}}      // die Amphore schwappt
 zeigeSt(m,col==null?0:col);var zit=m.z==='hub'&&(m.patzt&&m.i>4&&m.i<14||m.lang&&col===7);m.dx=zit?((uhr*20|0)&1?1:0):0;if(m.ruck>0)m.ruck-=dt;m.hoch=(m.huepf||0)+(m.ruck>0?1:0);m.vor=.2;zeig(m)}
function klimmer(m,i,dt){var S=streif(m,'klimmzug',0),G=KR.stange;if(!S){G.last[i]=weich(G.last[i],0,dt*8);stand(m,8,0);m.hoch=0;zeig(m);return}
 if(m.z==='neu'){m.z='ruh';m.t=von(.2,1.2)}var o=S._o,boden=m.y,hangY=BARY+G.senk(m.x+3),fac=o/79;
 if(m.z==='ruh'){m.t-=dt;G.last[i]=weich(G.last[i],0,dt*14);stand(m,(uhr*1.4+i|0)&1?11:8,0);m.hoch=0;m.platt=0;m.sitz=weich(m.sitz,0,dt*6);if(m.t<=0){m.z='sprung';m.t=0}}
 else if(m.z==='sprung'){m.t+=dt/.2;G.last[i]=m.t>.8?1:0;zeigeSt(m,0);m.platt=1;m.hoch=Math.max(0,(boden-o-hangY)*Math.min(1,m.t));if(m.t>=1){m.z='zug';m.col=0;m.ms=0;m.soll=3+(zf()*5|0);m.zahl=0;G.a[i]=3;G.t[i]=KR.uhr}}
 else if(m.z==='zug'){m.ms+=dt*1000*m.tempo;var letzter=m.zahl>=m.soll,d=S.dauer[m.col]*(letzter&&m.col>1&&m.col<5?3.2:1);if(m.ms>d){m.ms-=d;if(letzter&&m.col===4){m.z='faellt';m.v=0;sage(m,'stange');}else{m.col=(m.col+1)%12;if(m.col===6){m.zahl++;KR.tafel.plus(0)}if(m.col===10){G.a[i]=3;G.t[i]=KR.uhr}}}
  G.last[i]=1+(m.col>1&&m.col<6?.35:0);zeigeSt(m,m.col);m.hoch=boden-HK[m.col]*fac-hangY;m.dx=letzter&&m.col>1?((uhr*20|0)&1?1:0):0}
 else{G.last[i]=weich(G.last[i],0,dt*20);if(!m.v){G.a[i]=-5;G.t[i]=KR.uhr}m.v+=420*dt;m.hoch-=m.v*dt;zeigeSt(m,0);if(m.hoch<=0){m.hoch=0;m.dx=0;m.platt=0;m.z='ruh';m.t=von(2.2,4);m.sitz=.9;wirf('strength','staub',m.x,m.y-1,m.y+1,4);beben(.6)}}
 m.vor=.2;zeig(m)}
function kraftTakt(dt,t){KR.uhr+=dt;var i,m;regretTakt(dt);zugTakt(dt);KR.stange.l.fps=SL.kraft[0]&&SL.kraft[0].da||SL.kraft[1]&&SL.kraft[1].da?FPS:1;
 for(i=0;i<10;i++){if(i>3&&KR.bohlen[i].l.fps>1&&KR.uhr-KR.bohlen[i].t>1){KR.bohlen[i].l.fps=1;KR.bohlen[i].l._fi=-1}m=SL.kraft[i];if(!m||!m.da||i===2||i===3)continue;if(i<2)klimmer(m,i,dt);else heber(m,dt)}
 for(i=0;i<2;i++)if(!(SL.kraft[i]&&SL.kraft[i].da))KR.stange.last[i]=weich(KR.stange.last[i],0,dt*10)}

// ══════ Schildreihe ══════
var WD=null;
function wandMale(K){WD={s:0,v:0,ziel:0,zt:0,z:'sammeln',t:0,uhr:0,fu:[],fi:0,sieg:0,falsch:null,pf:{a:0,t:-99}};WD.tafel=zaehltafel(K,'ug4a-tafel-wand',1192,428,78,[[T('links'),11],[T('rechts'),11]]);
 // Fleck in der Form eines Mannes: dort, wo die Reihe einmal nicht gehalten hat
 K.bild({id:'ug4a-abdruck',x:1346,y:424,w:40,h:40,ebene:'hinten',flach:true,male:function(g){var c='rgba(58,20,14,.55)',d='rgba(40,14,10,.5)';R(g,16,1,8,8,c);R(g,13,10,14,15,c);R(g,2,8,12,4,c);R(g,0,4,4,6,c);R(g,26,10,11,4,c);R(g,35,12,4,6,c);R(g,12,24,6,13,c);R(g,9,34,6,4,c);R(g,21,24,6,10,c);R(g,25,31,7,4,c);R(g,15,12,9,9,d);R(g,17,3,5,4,d);[[8,14],[30,18],[20,37],[36,22],[4,20]].forEach(function(p,i){R(g,p[0],p[1],1,3+i%3,c)});
   Z.linie(g,20,0,30,-2,'#1a1410',1,3);Z.linie(g,6,0,1,16,'#1a1410',1,4);Z.linie(g,38,4,34,20,'#1a1410',1,5)}});
 // ausgemusterte Schilde
 K.bild({id:'ug4a-schilde',x:1160,y:522,w:50,h:48,fy:566,fuss:{x:1163,y:557,w:44,h:9},male:function(g){R(g,2,41,46,5,'rgba(0,0,0,.35)');function rund(x,y,r,a,b){for(var d=-r;d<=r;d++){var w=Math.round(Math.sqrt(r*r-d*d)*.62);R(g,x-w-1,y+d,2*w+2,1,O);R(g,x-w,y+d,2*w,1,d%5===0?b:a)}R(g,x-2,y-3,5,6,'#24252a');R(g,x-1,y-2,3,4,'#8f9096')}
   rund(13,28,15,'#8a6338','#6b4a28');R(g,9,14,2,9,'#15100c');R(g,24,12,17,32,O);R(g,25,13,15,30,'#8e2a1c');R(g,25,13,4,30,'#b8452f');R(g,37,13,3,30,'#5f1a11');R(g,30,24,6,7,'#c9a24a');R(g,32,13,1,30,'#5f1a11');R(g,26,36,9,2,'#15100c');R(g,33,16,7,3,'#15100c');R(g,36,18,4,4,'#15100c');
   R(g,34,30,14,14,O);R(g,35,31,12,12,'#76562f');R(g,35,31,12,1,'#a98048');R(g,35,36,12,1,'#4a331c');R(g,44,31,3,5,'#15100c');Z.brett(g,0,0,50,13,33);Z.schrift(g,T('schilde'),25,2,9,'#24140a','center')}});sperr(K,1161,552,48,14);
 K.ort({id:'ug4a-ort-schilde',name:T('ort.schilde').name,sub:T('ort.schilde').sub,platzhalter:false,rect:{x:1160,y:522,w:50,h:46},tuer:{x:1185,y:590},anker:{x:1185,y:518}});
 K.ort({id:'ug4a-ort-fleck',name:T('ort.fleck').name,sub:T('ort.fleck').sub,platzhalter:false,rect:{x:1346,y:422,w:40,h:40},tuer:{x:1366,y:490},anker:{x:1366,y:420}});
 var px=PFOSTEN[0],py=PFOSTEN[1],P=WD.pf;P.l=lebenRuhe(K,{id:'ug4a-pfosten',rect:{x:px-24,y:py-72,w:46,h:76},fps:1,ebene:'sortiert',fy:py,male:function(g){var d=P.a*KE.ausschlag(tab.brett,WD.uhr-P.t);R(g,px-9,py-1,20,4,'rgba(0,0,0,.35)');for(var h=0;h<50;h+=5){var x=px+Math.round(d*h/50);R(g,x-5,py-h-5,11,5,O);R(g,x-4,py-h-5,9,5,'#6e4c2a');R(g,x-4,py-h-5,2,5,'#94693b');R(g,x+3,py-h-5,2,5,'#543a20');if(h>20&&h<42){R(g,x-6,py-h-5,12,5,h%10?'#b59a62':'#8a7446')}}
   var sx=px-23+Math.round(d*1.2);g.save();g.translate(sx,py-71);Z.brett(g,0,0,44,24,29,[12]);Z.schrift(g,T('feind')[0],22,2,9,'#24140a','center');Z.schrift(g,T('feind')[1],22,13,9,'#24140a','center');g.restore();R(g,px-7,py-5,15,6,O);R(g,px-6,py-4,13,4,'#5c3e21')}},function(){return WD.uhr-P.t>1?'r':null});sperr(K,px-8,py-8,16,10);
 // Furchen im Sand (die letzten 48), unter allen Figuren
 WD.l=K.leben({id:'ug4a-furchen',rect:{x:1166,y:486,w:250,h:142},fps:.5,ebene:'sortiert',fy:470,male:function(g){for(var i=0;i<WD.fu.length;i++){var q=WD.fu[i];R(g,q[0],q[1],q[2],2,'#6a5530');if(FPS===30)R(g,q[0],q[1]+2,q[2],1,'#b29758')}}})}
function furche(x,y,w){var q=[Math.round(x),Math.round(y),Math.max(3,Math.round(w))];if(WD.fu.length<48)WD.fu.push(q);else{WD.fu[WD.fi]=q;WD.fi=(WD.fi+1)%48}}
function wandTakt(dt,t){var W=WD,i,k,m,n=0,alle=0,da=0;W.uhr+=dt;W.t+=dt;for(i=0;i<12;i++){m=SL.wand[i];if(!m)continue;alle++;if(m.da){da++;if(!m.falsch)streif(m,'druecken',i&1)}}
 if(W.pf.l.fps>1&&W.uhr-W.pf.t>1.2){W.pf.l.fps=1}
 var li=0,re=0;for(k=0;k<6;k++){if(SL.wand[2*k]&&SL.wand[2*k].da)li++;if(SL.wand[2*k+1]&&SL.wand[2*k+1].da)re++}
 if(!li||!re){W.z='sammeln';W.t=0;W.s=weich(W.s,0,dt*3)}
 else if(W.z==='sammeln'&&(da===alle&&W.t>1||W.t>9)){W.z='druck';W.t=0;W.ziel=0;W.zt=0;W.dauer=von(13,21);falschStart()}
 else if(W.z==='druck'){W.zt-=dt;if(W.zt<=0){W.zt=von(1.1,2.2);W.ziel=W.t>W.dauer?(W.ziel<0?-1:1)*60:von(-24,24);if(W.t>W.dauer&&W.sieger==null){W.sieger=zf()<(W.falsch?.72:.5)?0:1;W.ziel=W.sieger?-60:60}}
   if(W.t>W.dauer&&W.sieger!=null)W.ziel=W.sieger?-60:60;W.v+=((W.ziel-W.s)*2.2-W.v*2.4)*dt;W.s+=W.v*dt;
   if(W.sieger!=null&&Math.abs(W.s)>29){W.z='bruch';W.t=0;W.tafel.plus(W.sieger);W.s=W.sieger?-29:29;var ver=[],gew=[];for(i=0;i<12;i++){m=SL.wand[i];if(!m||!m.da||m.falsch)continue;((i&1)===W.sieger?gew:ver).push(m)}
     ver.forEach(function(m,j){m.faellt=j%3!==2||ver.length<3;m.bt=.05+zf()*.35;m.hopser=von(10,20)});if(zf()<.5&&ver.length)sage(ver[zf()*ver.length|0],'wand.verloren',true);else if(gew.length)sage(gew[zf()*gew.length|0],'wand.gewonnen',true)}}
 else if(W.z==='bruch'){if(W.t>4.2){W.z='zurueck';W.t=0}}
 else if(W.z==='zurueck'){W.s=weich(W.s,0,dt*2.6);W.v=0;if(W.t>2&&!(W.falsch&&W.falsch.falsch)){W.z='sammeln';W.t=0;W.sieger=null}}
 if(W.z==='sammeln'&&W.sieger!=null&&W.t===0)W.sieger=null;
 for(k=0;k<6;k++){var a=SL.wand[2*k],b=SL.wand[2*k+1],wx=WX+W.s+Math.sin(W.uhr*.9+k*.8)*3,A=a&&a.da&&a,Bm=b&&b.da&&b;
   if(Bm&&Bm.falsch){falschTakt(Bm,dt);Bm=null}
   for(i=0;i<2;i++){m=i?Bm:A;if(!m)continue;var ri=i?-1:1,g=i?A:Bm,S=m.st,col=8,x;m.y=WY(k);m.vor=i?.1:.2;if(m.z==='neu'){m.z='da';m.ph=(hs(k,3,486)*12)+(i?6:0);m.x=WX-ri*HALB}
    if(!S){stand(m,8,i);m.dx=0;m.x=weich(m.x,wx-ri*HALB,dt*5);zeig(m);continue}
    var druck=W.z==='druck'&&g&&g.st;
    if(druck){var vor=m.ph;m.ph+=dt*1000*m.tempo/120*(1+Math.min(.5,Math.abs(W.v)*.02));col=Math.floor(m.ph)%12;if(Math.floor(vor)!==Math.floor(m.ph)&&col===S.treffer){if(g){g.klapp=.09}if(zf()<.5)wirf('wall','staub',m.x-ri*6,m.y-1,m.y,1,-ri);if(zf()<.18)wirf('wall','splitter',wx,m.y-30,m.y+4,2,ri);if(Math.abs(W.v)>5||zf()<.2)furche(m.x-ri*9,m.y-2+(hs(nr,1,487)*4|0),5+Math.abs(W.v)*.3);if(zf()<.02)sage(m,'wand.druck')}
     // Schilde berühren sich: Summe der Reichweiten im jetzigen Bild bestimmt den Abstand
     x=wx-ri*(S._r[col]-1.5);m.sitz=weich(m.sitz,0,dt*8);m.sz=0;m.stern=0;m.hoch=0;m.dx=0;m.x=weich(m.x,x,dt*16);zeigeSt(m,col)}
    else if(W.z==='bruch'&&W.sieger!=null){if(i===W.sieger){x=wx-ri*(S._r[5]-10);m.x=weich(m.x,x,dt*(W.t<.5?10:2));if(W.t<.55)zeigeSt(m,W.t<.3?5:7);else{zeigeSt(m,(uhr*3+k|0)&1?9:10);m.hoch=W.t<3.4?Math.round(Math.abs(Math.sin(uhr*7+k*1.7))*5):0}}
      else{var u=W.t-(m.bt||0);x=wx-ri*(30+(m.hopser||12));if(u>0){m.x=weich(m.x,x,dt*7);if(m.faellt){if(!m.sz){m.sz=1;wirf('wall','staub',m.x,m.y-1,m.y,2);furche(m.x-ri*4,m.y-1,12)}m.stern=W.t<3.2?1:0;if(W.t>3.3)m.sz=0.01}zeigeSt(m,m.sz>.5?4:10)}else zeigeSt(m,5);m.sitz=weich(m.sitz,m.sz||0,dt*9);if(m.sz>.5&&m.sitz>.5)m.sand=true}}
    else{m.sz=0;m.stern=0;m.hoch=0;m.sitz=weich(m.sitz,0,dt*6);x=wx-ri*(HALB+(W.z==='druck'?0:5));m.x=weich(m.x,x,dt*3.2);if(W.z==='druck'&&!g){if(W.t>.8&&W.t<.8+dt&&zf()<.7)sage(m,'wand.allein',true);stand(m,(uhr*.8+k|0)%3===0?10:(uhr*.8+k|0)%3===1?11:8,i)}else if(Math.abs(m.x-x)>4){m.lauf+=dt*40;zeigeSt(m,[8,9,10,11][Math.floor(m.lauf/5)&3])}else zeigeSt(m,(uhr*1.3+k+i*.5|0)&1?9:10)}
    if(m.klapp>0){m.klapp-=dt;m.dx=-ri}else m.dx=0;zeig(m)}}}
// Einer versteht die Aufgabe nicht
function falschStart(){var W=WD,p=0,c=[];W.falsch=null;W.sieger=null;for(var k=0;k<6;k++){var a=SL.wand[2*k],b=SL.wand[2*k+1];if(a&&a.da&&b&&b.da){p++;c.push(b)}}if(p<4||zf()<.42)return;var m=c[zf()*c.length|0];m.falsch=true;m.fz='hin';W.falsch=m}
function falschTakt(m,dt){var W=WD,zx,px=PFOSTEN[0],py=PFOSTEN[1]+1;m.sitz=0;m.hoch=0;m.stern=0;m.dx=0;m.vor=.3;
 if(m.fz==='hin'){if(schritt(m,px-26,py,dt,60)){m.fz='schiebt';m.ph=0}}
 else if(m.fz==='schiebt'){var S=streif(m,'druecken',0);if(!S)stand(m,8,0);else{var vor=m.ph;m.ph+=dt*8.4;var col=Math.floor(m.ph)%12;if(Math.floor(vor)!==Math.floor(m.ph)&&col===S.treffer){W.pf.a=3.2;W.pf.t=W.uhr;W.pf.l.fps=FPS;wirf('wall','staub',m.x-8,m.y-1,m.y,2,-1);if(zf()<.25)sage(m,'wand.falsch')}zeigeSt(m,col);m.x=px-5-S._r[col]+2}if(W.z!=='druck'){m.fz='staunt';m.t=2.2}}
 else if(m.fz==='staunt'){m.t-=dt;stand(m,m.t>1.3?11:10,m.t>1.3?0:1);if(m.t<=0){m.fz='her';sage(m,'wand.merkt')}}
 else{zx=WX+HALB+6;if(schritt(m,zx,WY(m.platz>>1),dt,58)){m.falsch=false;m.z='da';if(W.falsch===m)W.falsch=null}}
 zeig(m)}

// ══════ Faustkeller ══════
var FK=null,NASEN=7;
function nase(g,x,y,s,f){var h=Math.round(7*s),w=Math.round(5*s),i;f=f||['#c9764a','#e09a68','#8f4b2a'];for(i=0;i<h;i++){var b=Math.max(1,Math.round(w*(.35+.65*i/h)));R(g,x-b-1,y-h+i,2*b+2,1,'#4a2214');R(g,x-b,y-h+i,2*b,1,f[0]);R(g,x-b,y-h+i,Math.max(1,b>>1),1,f[1]);R(g,x+b-Math.max(1,b>>2),y-h+i,Math.max(1,b>>2),1,f[2])}
 R(g,x-w-1,y,2*w+2,Math.max(2,Math.round(2*s)),'#4a2214');R(g,x-w,y,2*w,Math.max(1,Math.round(s*1.4)),f[0]);var q=Math.max(1,Math.round(s));R(g,x-w+q,y,q,q,'#2a120a');R(g,x+w-2*q,y,q,q,'#2a120a')}
function faustMale(K){FK={uhr:0,paare:[],vor:NASEN,nase:{z:'steht',a:0,t:-99,x:0,y:0,v:0},hauf:2,glocke:{a:0,t:-99}};FK.tafel=zaehltafel(K,'ug4a-tafel-faust',880,770,104,[[T('gerade'),0],[T('krumm'),41]]);
 FK.paare=RING.map(function(p,n){return{n:n,x:p[0],y:p[1],z:'warten',zeit:n*2.7,an:0,D:46,warte:0,serie:0}});
 // Regal: Ersatznasen nach Größe
 FK.regal=lebenRuhe(K,{id:'ug4a-nasen',rect:{x:994,y:768,w:104,h:30},fps:.2,ebene:'sortiert',fy:KE.rect('fists').y+.6,male:function(g){var x=994,y=789;R(g,x,y,104,5,O);R(g,x+1,y,102,3,'#8a6338');R(g,x+1,y,102,1,'#b08a55');[10,90].forEach(function(k){R(g,x+k,y+4,4,5,'#4a331c')});for(var i=0;i<NASEN;i++){var s=.75+i*.2,px=x+8+i*14;if(i>=NASEN-FK.vor)nase(g,px,y-Math.max(2,Math.round(2*s)),s);else R(g,px-3,y-1,6,1,'rgba(0,0,0,.35)')}}},function(){return FK.vor});
 K.ort({id:'ug4a-ort-regal',name:T('ort.regal').name,sub:T('ort.regal').sub,platzhalter:false,rect:{x:994,y:764,w:104,h:34},tuer:{x:1046,y:826},anker:{x:1046,y:762}});
 // Sockel mit der Tonnase, daneben der Scherbenhaufen
 var sx=884,sy=856,N=FK.nase;FK.sock=[sx,sy];K.bild({id:'ug4a-sockel',x:sx-20,y:sy-34,w:40,h:38,fy:sy,fuss:{x:sx-14,y:sy-8,w:28,h:8},male:function(g){R(g,3,33,35,4,'rgba(0,0,0,.35)');R(g,7,2,26,33,O);R(g,8,3,24,31,'#7a756a');R(g,8,3,6,31,'#979286');R(g,26,3,6,31,'#5a564d');R(g,4,0,32,6,O);R(g,5,1,30,4,'#979286');R(g,5,1,30,1,'#b8b3a4');R(g,4,30,32,6,O);R(g,5,31,30,4,'#6b665b');Z.brett(g,1,13,38,13,41);Z.schrift(g,T('vorher'),20,15,9,'#24140a','center')}});sperr(K,sx-16,sy-9,32,10);
 N.l=lebenRuhe(K,{id:'ug4a-tonnase',rect:{x:sx-14,y:sy-62,w:28,h:32},fps:1,ebene:'sortiert',fy:sy+.4,male:function(g){if(N.z==='weg')return;var x=sx+Math.round(N.x),y=sy-39+Math.round(N.y);if(N.z==='steht'){var d=Math.round(N.a*KE.ausschlag(tab.kopf,FK.uhr-N.t));nase(g,x+d,y,2.1);return}g.save();g.translate(x,y-7);g.rotate(N.dreh||0);nase(g,0,7,2.1);g.restore()}},function(){return N.z==='steht'&&FK.uhr-N.t>1.2?'r':null});
 FK.haufL=lebenRuhe(K,{id:'ug4a-scherben',rect:{x:sx-20,y:sy+14,w:44,h:28},fps:.2,ebene:'sortiert',fy:sy+36,male:function(g){var x=sx+2,y=sy+38;R(g,x-18,y-2,37,4,'rgba(0,0,0,.3)');for(var i=0;i<10+FK.hauf*5;i++){var q=hs(i,1,492),e=i/(10+FK.hauf*5),h=Math.round(e*(3+FK.hauf*1.6)),b=16-h;R(g,x+Math.round((q-.5)*2*b)-1,y-h-2,4+(i&1),3,'#4a2214');R(g,x+Math.round((q-.5)*2*b),y-h-2,2+(i&1),2,['#c9764a','#e09a68','#8f4b2a','#b5653c'][i&3])}
   g.save();g.translate(x-19,y-23-Math.round(FK.hauf*.7));Z.brett(g,0,0,36,12,43);Z.schrift(g,T('nachher'),18,1,9,'#24140a','center');g.restore()}},function(){return FK.hauf});sperr(K,sx-16,sy+28,34,10);
 K.ort({id:'ug4a-ort-nase',name:T('ort.nase').name,sub:T('ort.nase').sub,platzhalter:false,rect:{x:sx-20,y:sy-58,w:40,h:100},tuer:{x:sx+30,y:sy+50},anker:{x:sx,y:sy-62}});
 // Glocke, Hocker, Wassereimer rechts
 var G=FK.glocke,gx=1122,gy=792;K.bild({id:'ug4a-glockenpfahl',x:gx-12,y:gy+10,w:26,h:72,fy:gy+78,fuss:{x:gx-6,y:gy+71,w:12,h:7},male:function(g){R(g,3,66,20,4,'rgba(0,0,0,.35)');R(g,9,0,7,67,O);R(g,10,1,5,65,'#6e4c2a');R(g,10,1,2,65,'#94693b');R(g,0,0,25,5,O);R(g,1,1,23,3,'#7a5630');R(g,4,62,17,6,O);R(g,5,63,15,4,'#5c3e21')}});sperr(K,gx-8,gy+68,18,10);
 G.l=lebenRuhe(K,{id:'ug4a-glocke',rect:{x:gx-26,y:gy+11,w:34,h:26},fps:1,ebene:'sortiert',fy:gy+78.3,male:function(g){var d=G.a*KE.ausschlag(tab.sack,FK.uhr-G.t),x=gx-9,y=gy+15;for(var k=0;k<14;k++){var b=k<2?2+k:k<10?4+(k>>2):7,o=Math.round(d*k/14);R(g,x+o-b-1,y+k,2*b+2,1,'#3a2410');R(g,x+o-b,y+k,2*b,1,'#b9934a');R(g,x+o-b,y+k,2,1,'#e6c677');R(g,x+o+b-2,y+k,2,1,'#7c5a14')}R(g,x+Math.round(d*1.35)-1,y+14,3,4,'#3a2410')}},function(){return FK.uhr-G.t>3.5?'r':null});
 K.bild({id:'ug4a-eimer',x:1112,y:884,w:30,h:26,fy:907,fuss:{x:1114,y:899,w:24,h:8},male:function(g){R(g,2,21,26,4,'rgba(0,0,0,.35)');for(var y=0;y<16;y++){var b=10-(y>>2);R(g,14-b-1,6+y,2*b+2,1,O);R(g,14-b,6+y,2*b,1,'#7a5630');R(g,14-b,6+y,3,1,'#a98048')}R(g,4,9,20,1,'#6a6b71');R(g,6,17,16,1,'#6a6b71');R(g,5,4,18,4,'#1d120a');R(g,6,5,16,2,'#7a3a34');R(g,9,5,3,1,'#efe6cf');R(g,20,1,9,12,'#d8cba8');R(g,20,1,9,1,'#efe6cf');R(g,22,6,5,4,'#8e2a1c');R(g,20,12,3,3,'#d8cba8')}});sperr(K,1113,896,26,11)}
// [Spalte, ms, Treffer?]
var GERADE=[[1,90],[2,120,1],[3,80]],HAKEN=[[4,70],[5,110],[6,170],[7,130,1],[8,90],[9,90]];
function grundF(m,k){zeigeSt(m,(((uhr*2.4+k*.7)|0)%4===1)?11:((uhr*2.4+k*.7)|0)%4===3?1:0)}
function los(c){c.schlag=zf()<.55?GERADE:HAKEN;c.i=0;c.ms=0;c.tempo=von(.95,1.3);var r=zf();c.art=r<.44?0:r<.62?1:2;c.z='angriff';c.traf=false}
function boxTakt(c,dt){var a=SL.faust[2*c.n],b=SL.faust[2*c.n+1],i,m;[a,b].forEach(function(m,i){if(m&&m.da)streif(m,'boxen',i)});var bereit=a&&b&&a.da&&b.da&&a.st&&b.st;
 if(!bereit){c.z='warten';for(i=0;i<2;i++){m=i?b:a;if(!m||!m.da)continue;m.sitz=m.sz=m.stern=m.hoch=m.dx=m.dz=0;m.danach=null;m.x=weich(m.x,c.x+(i?20:-20),dt*5);if(m.st)grundF(m,i*3);else stand(m,8,i);zeig(m)}return}
 if(c.z==='warten'){a.herz=b.herz=0;c.z='lauern';c.warte=von(.3,1);a.dz=b.dz=0}
 c.zeit+=dt;var mx=c.x+Math.sin(c.zeit*.6+c.n)*5,my=Math.sin(c.zeit*.8+c.n*2)*1.6,D0=Math.max(38,Math.max(a.st._r[7],b.st._r[7])+13);c.D=weich(c.D,D0,dt*5);a.x=mx-c.D/2;b.x=mx+c.D/2;a.y=c.y+my;b.y=c.y-my;
 var an=c.m=c.an?b:a,ab=c.an?a:b,ri=c.an?-1:1;a.danach=b.danach=null;
 if(c.z==='lauern'){grundF(a,a.id%5);grundF(b,b.id%5+2);a.dz=b.dz=a.sz=b.sz=0;a.hoch=(uhr*5+c.n|0)&3?0:1;b.hoch=(uhr*5+c.n+2|0)&3?0:1;c.warte-=dt;if(c.warte<=0){c.an=zf()<.5?0:1;c.serie=1+(zf()*4|0);los(c)}}
 else if(c.z==='angriff'){an.hoch=ab.hoch=0;c.ms+=dt*1000*c.tempo;var q=c.schlag[c.i];while(q&&c.ms>q[1]){c.ms-=q[1];c.i++;q=c.schlag[c.i];if(q&&q[2])c.ms=0}
   if(!q){if(c.ko){c.ko=false;c.z='sitzt';c.warte=von(3.4,5);ab.sz=1;ab.stern=1;wirf('fists','staub',ab.x,c.y-1,c.y,5);naseAb();FK.glocke.a=11;FK.glocke.t=FK.uhr;FK.glocke.l.fps=FPS;FK.tafel.plus(1);sage(zf()<.6?ab:an,zf()<.6?'faust.ko':'faust.sieg',true);c.ms=0}
     else if(--c.serie>0)los(c);else{c.z='lauern';c.warte=von(.3,1.2)}zeigeSt(ab,c.z==='sitzt'?6:0);grundF(an,1)}
   else{var col=q[0],r=an.st._r[col],ziel=c.D-r+(c.art===1?1:c.art===0?-9:2),jetztT=!!q[2];zeigeSt(an,col);an.vor=.6;ab.vor=0;an.dz=jetztT?ziel:c.schlag===HAKEN&&c.i<3?-3:ziel*.35;
     if(jetztT&&!c.traf){c.traf=true;c.funke=.1;var fx=an.x+ri*(ziel+r),fy=c.y-37;c.fx=fx;c.fy=fy;if(c.art===2){ab.herz++;if(ab.herz>=5)c.ko=true;wirf('fists','schweiss',ab.x-ri*2,c.y-46,c.y+5,c.schlag===HAKEN?7:4,ri,.75);if(c.schlag===HAKEN&&zf()<.2)wirf('fists','splitter',ab.x,c.y-40,c.y+4,1,ri);if(FK.nase.z==='steht'){FK.nase.a=2.4;FK.nase.t=FK.uhr;FK.nase.l.fps=FPS}}else if(c.art===0){wirf('fists','staub',fx,fy,c.y,1,ri)}else if(zf()<.08)sage(ab,'faust.duck')}
     var N46=ab.st.fs46&&ab.st.mehr;/* FS46: eigene Bilder für Treffer, Block und Abtauchen */if(N46){ab.sz=0;ab.dz=0;if(c.traf){zeigeSt(ab,(c.art===2?N46.getroffen:c.art===0?N46.block:N46.duck)[jetztT?0:1]);ab.dz=c.art===2?(c.schlag===HAKEN?-6:-3):-2}else zeigeSt(ab,0)}
     else if(c.traf){if(c.art===2){zeigeSt(ab,6);ab.dz=-ri*(c.schlag===HAKEN?-9:-5)*1;ab.dz=c.schlag===HAKEN?-9:-5;ab.sz=c.schlag===HAKEN?.3:.12}else if(c.art===0){zeigeSt(ab,10);ab.dz=-3;ab.sz=0}else{zeigeSt(ab,10);ab.dz=-4;ab.sz=.75}}else{zeigeSt(ab,c.art===1&&c.i>0?10:0);ab.dz=0;ab.sz=c.art===1&&c.i>0?.4:0}
     if(col===7||col===8||col===2)riemen(an,ri,r,c)}}
 else{c.warte-=dt;an.vor=.3;an.dz=-4;ab.dz=-7;if(c.warte>.9){zeigeSt(an,(uhr*3|0)&1?0:8);an.hoch=Math.round(Math.abs(Math.sin(uhr*6.8))*5);zeigeSt(ab,10);ab.sand=true;ab.sz=1}else{an.hoch=0;grundF(an,1);zeigeSt(ab,10);ab.sz=0;ab.stern=0}if(c.warte<=0){a.herz=b.herz=0;c.z='lauern';c.warte=von(.6,1.4)}}
 for(i=0;i<2;i++){m=i?b:a;var s=i?-1:1;m.off=weich(m.off||0,m.dz,dt*(m===an&&c.z==='angriff'?30:17));m.dx=m.off*s;m.sitz=weich(m.sitz,m.sz,dt*(m.sz>.9?8:15));zeig(m)}
 if(c.funke>0){c.funke-=dt;var w=c.art===2?5:3;(function(x,y,w){var alt=an.danach;an.danach=function(g,f,b,k){if(alt)alt(g,f,b,k);R(g,x-w,y,2*w+1,1,'#fff3c4');R(g,x,y-w,1,2*w+1,'#fff3c4');if(w>4){R(g,x-3,y-3,2,2,'#ffc850');R(g,x+2,y+2,2,2,'#ffc850');R(g,x+2,y-3,2,2,'#ffc850')}R(g,x-1,y-1,3,3,'#ffffff')}})(Math.round(c.fx),Math.round(c.fy),w)}}
// lose Riemenenden flattern hinter der Faust her
function riemen(m,ri,r,c){m.danach=function(g,f){var x=f.x+ri*Math.round(r-6),y=f.yy-38,s=Math.round(Math.sin(uhr*38+c.n)*2);for(var i=0;i<6;i++){R(g,x-ri*i,y+Math.round(s*i/6),1,1,'#c79a5c');if(i<5)R(g,x-ri*i,y+3-Math.round(s*i/5),1,1,'#8a5a30')}}}
function naseAb(){var N=FK.nase;if(N.z!=='steht')return;N.z='faellt';N.x=0;N.y=0;N.vx=16;N.vy=-46;N.dreh=0;N.l.fps=30;N.l.rect.w=56;N.l.rect.h=66}
function naseTakt(dt){var N=FK.nase,sx=FK.sock[0],sy=FK.sock[1];if(N.z==='steht'){if(N.l.fps>1&&FK.uhr-N.t>1.2){N.l.fps=1;N.l._fi=-1}return}
 if(N.z==='faellt'){N.vy+=330*dt;N.x+=N.vx*dt;N.y+=N.vy*dt;N.dreh+=7*dt;if(N.y>38){N.z='weg';N.t=FK.uhr;N.l.fps=2;wirf('fists','scherbe',sx+N.x,sy-4,sy+5,9,0,.8);wirf('fists','staub',sx+N.x,sy,sy+3,3);FK.hauf=FK.hauf>=6?2:FK.hauf+1;FK.haufL._fi=-1}}
 else if(FK.uhr-N.t>3.6){N.z='steht';N.x=N.y=0;N.a=3;N.t=FK.uhr;N.l.rect.w=28;N.l.rect.h=32;N.l.fps=FPS;FK.vor--;if(FK.vor<1)FK.vor=NASEN;FK.regal._fi=-1;wirf('fists','staub',sx,sy-38,sy-34,3)}}
function faustTakt(dt){FK.uhr+=dt;naseTakt(dt);if(FK.glocke.l.fps>1&&FK.uhr-FK.glocke.t>3.5)FK.glocke.l.fps=1;for(var i=0;i<3;i++)boxTakt(FK.paare[i],dt)}

// ══════ Anmelden ══════
function anfang(K){KK=K;M={};SL={kraft:[],wand:[],faust:[]};redePause=4;
 U.takt(function(dt,t){uhr=t;FPS=K.kamera().z<.62?15:30;if(redePause>0)redePause-=dt;for(var k in M){var m=M[k];if(m.weg)laufe(m,dt)}});      // auch unterwegs durch die anderen Hallen
 var alt=K.treffer;K.treffer=function(x,y){var best=null;for(var k in M){var f=M[k].f,h=M[k].hoch||0;if(f.aus||Math.abs(x-f.x)>12||y<f.yy-h-56||y>f.yy-h+5)continue;if(!best||f.fy>best.fy)best=f}return best?{figur:{id:best.id,tippen:best.antippen}}:alt(x,y)}}
function bereich(id,plaetze,uebung,grund,male,takt){KE.bereich({id:id,plaetze:plaetze,uebung:uebung,geraete:[],grund:grund,male:male,leute:function(K,l,o){if(o&&o.alle)wechsel(id,l,{sofort:true,alle:o.alle})},wechsel:function(K,l,o){wechsel(id,l,o)},takt:takt})}

root.L4KKRAFT={KRAFT:KRAFT,WAND:WAND,FAUST:FAUST,pfad:pfad,ordnen:ordnen,leute:function(){return M},stand:function(){return{kraft:KR,wand:WD,faust:FK,sl:SL}},
 bereit:(root.fetch?root.fetch(BASIS+'../../sprache/unten-keller-kraft-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;
  bereich('strength',KRAFT,'heben',grundKraft,function(K){anfang(K);kraftMale(K)},kraftTakt);bereich('wall',WAND,'druecken',grundWand,wandMale,wandTakt);bereich('fists',FAUST,'boxen',grundFaust,faustMale,faustTakt)}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('UG4a texts:',e)})};
})(typeof self!=='undefined'?self:this);
