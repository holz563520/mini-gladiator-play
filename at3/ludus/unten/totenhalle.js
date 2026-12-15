// WAS DIE DATEI TUT: Halle der Toten unter Tage (TOTENHALLE_FAHRPLAN.md, Schritt TH1): self.L4TOTE. Karte 'totenhalle' am Ort hall-of-dead: eine Etage = ein verkommener Gewölberaum
// wie das Trainingsgelände (46 × 32 Felder) mit neun Räumen und 60 festen Gräbern, dazu das Musterstück: ein Grab mit Geist in Endqualität (Maßstab für TH3, TH4).
// · Lage: RAEUME in Feldern, je 14 × 6. Kammern k1–k5 mit je 12 Plätzen (zwei Reihen, die hintere eine Stufe höher). Ein Gang läuft vorn durch alle Räume, links führt ein Bogen von
//   Reihe zu Reihe, auch an vernagelten Kammern vorbei. platz(nr) und stelle(nr) sind reine Rechnung aus der Grabnummer (ab 0), es wird nie umsortiert.
// · Boden: Platten aus L4UBAU, darüber je Raum Schimmel, Erde, Löcher, Knochen; Wände aus L4UBAU.gewoelbe, Sprüche schlecht daraufgemalt (gemalt()). Alles einmal gebacken.
// · Bewegt: Geister (ein fertiges Bild aus KK.geisterbild, nur höher und tiefer gezeichnet), Kerzen, acht Ratten, Augen hinter den Brettern, Tropfen, Fliegen, zwei Dunstschwaden.
// · Schnittstelle: etage(n), zuGrab(nr), geist(nr), offen(), karte({id, zeilen(e), knoepfe(e)}), quelle({zahl(), kurz(ab, n)}) (TH0/TH3 hängen das Totenbuch ein, bis dahin ein erfundenes
//   Mustergrab), stein(stufe, {w, h, male(g, e)}) (TH3 meldet seine Grabmale an), dreh(nr, seite). Ereignis at3:geist {nr} beim Antippen, abbrechbar.
// · Kosten: je Bild nur drawImage und kleine Rechtecke in kleinen Kästen; alles wird beim Verlassen und beim Etagenwechsel freigegeben, geladen ist immer nur eine Etage.
// Texte sprache/unten-tote-en.json. Notausschalter ?th=0 (alles) und ?th1=0: Abgang zeigt wieder den Spruch aus SF8. Werkzeug tools/th-halle.cjs.
(function(root){
'use strict';
var L4=root.L4,U=root.L4U,B=root.L4UBAU,D=root.document;if(!L4||!U||!B)return;
if(/[?&](th|th1)=0\b/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var F=32,MASS=L4.MASS,KW=1472,KH=1024,WAND=Math.round(MASS*2.1)+26,hs=B.hs,TX=null,GD=null,SCHR='"AT3 Text",monospace';
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function T(k){return TX&&TX[k]!=null?TX[k]:k}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

// ══════ Lage ══════
var RAEUME={stairs:[1,4],k1:[16,4],k2:[31,4],k3:[1,14.5],k4:[16,14.5],k5:[31,14.5],down:[1,25],family:[16,25],digger:[31,25]},IDS=Object.keys(RAEUME),JE_KAMMER=12,JE_ETAGE=60;
function rect(id){var r=RAEUME[id];return{x:r[0]*F,y:r[1]*F,w:14*F,h:6*F}}
var REIHEN=[['stairs','k1','k2'],['k3','k4','k5'],['down','family','digger']],BOGEN={k3:'stairs',down:'k3'},BX=38,BW=56,TX0=136,TW=64,REI=[32,124],SPERR=132;   // Bogen links, Treppe, Fußlinien der zwei Grabreihen, Bretterwand
function platz(nr){nr|=0;return{etage:Math.floor(nr/JE_ETAGE),kammer:Math.floor(nr%JE_ETAGE/JE_KAMMER),platz:nr%JE_KAMMER}}
function stelle(nr){var p=platz(nr),r=rect('k'+(p.kammer+1)),q=nr%JE_ETAGE;return{x:Math.round(r.x+94+p.platz%6*64+(hs(q,1,301)-.5)*3),y:Math.round(r.y+REI[p.platz/6|0]+(hs(q,2,301)-.5)*4)}}
function offeneKammern(n){return Math.max(1,Math.min(5,Math.floor(n/JE_KAMMER)+1))}
function laneY(id){return rect(id).y+160+Math.round((hs(IDS.indexOf(id),3,302)-.5)*8)}
var NETZ={knoten:[{id:'treppe',x:TX0+TW/2+0,y:rect('stairs').y+22}],kanten:[['treppe','m-stairs']]},GAENGE=[];
(function(){REIHEN.forEach(function(z){var p=[];z.forEach(function(id,i){var r=rect(id),y=laneY(id),xs=[{id:'m-'+id,x:id==='stairs'?TX0+TW/2:r.x+250}];if(i)xs.push({id:'l-'+id,x:r.x+24});else xs.push({id:'v-'+id,x:BX+BW/2});if(i<2)xs.push({id:'r-'+id,x:r.x+r.w-24});
   xs.sort(function(a,b){return a.x-b.x});xs.forEach(function(q,j){q.y=y+(j&1?3:-3);NETZ.knoten.push(q);if(p.length)NETZ.kanten.push([p[p.length-1].id,q.id]);p.push(q)})});GAENGE.push({p:p.map(function(q){return[q.x,q.y]}),b:62})});
 Object.keys(BOGEN).forEach(function(id){var x=BX+BW/2,fy=rect(id).y;NETZ.knoten.push({id:'b-'+id,x:x,y:fy+20});NETZ.kanten.push(['v-'+BOGEN[id],'b-'+id],['b-'+id,'v-'+id]);GAENGE.push({p:[[x,laneY(BOGEN[id])],[x,laneY(id)]],b:BW})});
 GAENGE.push({p:[[TX0+TW/2,rect('stairs').y+12],[TX0+TW/2,laneY('stairs')]],b:60})})();
var G=B.grundriss({w:KW,h:KH,seed:131,hallen:IDS.map(rect),gaenge:GAENGE});

// ══════ Boden (einmal gebacken) ══════
var ERDE=['#3a2c1e','#443424','#33271b','#4d3b29'],SCHIMMEL=['#3c4a30','#4a5a38','#33402b'],KNOCHEN=['#cfc3a8','#b8ab90','#e0d6bd'],STEIN=['#8b8a82','#77766e','#5f5e57','#a3a198','#43423d'],HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],GOLD=['#e0b23c','#a87a1e','#fbe7a0'],EISEN=['#3a3a3e','#6a6b71','#8f9096'],BLAU='rgba(150,200,255,';
function fleck(g,x,y,r,s,c){for(var d=-r;d<=r;d+=2){var w=Math.round(r*1.6*Math.sqrt(Math.max(0,1-d*d/(r*r)))*(.7+hs(d,s,5)*.5));if(w>0)R(g,Math.round(x-w+hs(d,s,6)*3),Math.round(y+d*.6),2*w,2,c)}}
function sprenkel(g,x,y,rx,ry,n,s,farben,w){for(var i=0;i<n;i++){var a=hs(i,1,s)*6.283,q=Math.sqrt(hs(i,2,s));R(g,Math.round(x+Math.cos(a)*q*rx),Math.round(y+Math.sin(a)*q*ry),1+(hs(i,3,s)*(w||3)|0),1,farben[hs(i,4,s)*farben.length|0])}}
function knochen(g,x,y,s,n){for(var i=0;i<n;i++){var a=hs(i,1,s),bx=Math.round(x+(a-.5)*46),by=Math.round(y+(hs(i,2,s)-.5)*18),l=5+(hs(i,3,s)*6|0),c=KNOCHEN[i%3];if(i%3===2){R(g,bx,by-l+2,2,l,c);R(g,bx-1,by-l+1,4,2,c);R(g,bx-1,by+1,4,2,KNOCHEN[1])}else{R(g,bx,by+2,l,1,'rgba(0,0,0,.35)');R(g,bx,by,l,2,c);R(g,bx-1,by-1,2,4,c);R(g,bx+l-1,by-1,2,4,KNOCHEN[1])}}}
function schaedel(g,x,y,blick){R(g,x-4,y-7,9,6,'#2a231c');R(g,x-3,y-8,7,6,KNOCHEN[0]);R(g,x-2,y-2,5,2,KNOCHEN[1]);R(g,x-3,y-8,6,1,KNOCHEN[2]);R(g,x-2+(blick|0),y-5,2,2,'#1a120c');R(g,x+1+(blick|0),y-5,2,2,'#1a120c');R(g,x-1,y-1,1,1,'#1a120c');R(g,x+1,y-1,1,1,'#1a120c')}
// offene Grube (Family Plots; TH3 nimmt sie für das offene Grab Reserved): x = Mitte, y = Fußlinie des künftigen Steins
function grube(g,x,y,s){var i,w=19,h=21;sprenkel(g,x,y+14,27,16,46,s,ERDE);
 for(i=0;i<h;i++){var e=i<3||i>h-4?3-Math.min(i,h-1-i):0,l=Math.round(hs(i,s,7)*2);R(g,x-w+e-1+l,y+3+i,2*w-2*e+2-l,1,'#221810')}
 for(i=2;i<h-1;i++){var e2=i<4||i>h-4?2:0;R(g,x-w+2+e2,y+3+i,2*w-4-2*e2,1,i<9?['#4a3725','#3f2f20','#34261a'][(i-2)/3|0]:'#0c0806')}
 for(i=0;i<5;i++)R(g,x-13+i*6,y+6+(i&1),2,3+(i%3),'#57432d');                                                                            // Spatenstiche in der Stirnseite
 for(i=0;i<13;i++){var b=Math.round(12*Math.sin((i+.5)/13*3.1416));R(g,x+w+1-(b>>2),y+2+i,b>>1,1,ERDE[(i+s)%4])}                         // Aushub rechts
 R(g,x+w+1,y+14,8,2,'rgba(0,0,0,.3)')}
function schutt(g,x,y,s,n){sprenkel(g,x,y+3,n*3.4,6,n*6,s,['#2a231d','#5a4e42','#3a3028'],3);for(var i=0;i<n;i++){var a=hs(i,1,s)*6.28,q=hs(i,2,s),w=4+(hs(i,3,s)*8|0),h=3+(hs(i,4,s)*4|0),bx=Math.round(x+Math.cos(a)*q*n*2.4),by=Math.round(y+Math.sin(a)*q*5-(1-q)*4);R(g,bx,by,w,h+1,'#17110d');R(g,bx+1,by,w-2,h-1,['#6e604f','#5e5247','#7a6a5a'][i%3]);R(g,bx+1,by,w-2,1,'rgba(255,235,200,.16)')}}
function malGrund(g,id,r,s){var i,x,y;
 schutt(g,r.x+r.w-26,r.y+12,s+3,9);schutt(g,r.x+r.w-40-hs(s,1,2)*120,r.y+182,s+5,6);if(id!=='stairs'&&!BOGEN[id])schutt(g,r.x+22,r.y+176,s+7,7);
 for(i=0;i<26;i++){x=r.x+10+hs(i,11,s)*(r.w-20);y=r.y+84+hs(i,12,s)*100;R(g,Math.round(x),Math.round(y),3+(hs(i,13,s)*7|0),1,i%3?'rgba(20,14,9,.55)':'#6d5f45')}
 for(i=0;i<7;i++){x=r.x+20+hs(i,1,s)*(r.w-40);y=r.y+8+hs(i,2,s)*(r.h-24);fleck(g,x,y,6+(hs(i,3,s)*9|0),s+i,'rgba(52,66,38,.34)');sprenkel(g,x,y,18,8,18,s+i,SCHIMMEL,3)}             // Schimmel
 for(i=0;i<4;i++){x=r.x+(i&1?r.w-18:16);y=r.y+(i&2?r.h-12:8);sprenkel(g,x,y,26,12,26,s+40+i,SCHIMMEL,4)}
 if(/^k/.test(id)){var n=+id[1];
  // hintere Reihe: eine Stufe höher, Kante aus ungleichen Steinen
  R(g,r.x+62,r.y,r.w-66,64,'rgba(255,235,200,.045)');for(x=r.x+62,i=0;x<r.x+r.w-6;i++){var w=Math.min(13+(hs(i,s,9)*15|0),r.x+r.w-4-x),d=Math.round(hs(i,s,10)*3);R(g,x,r.y+63+d,w,11,'#17110d');R(g,x+1,r.y+63+d,w-2,2,['#8a7b68','#7a6c5b','#95866f'][i%3]);R(g,x+1,r.y+66+d,w-2,7-d,['#4a3f34','#54483b','#41372d'][i%3]);x+=w}
  R(g,r.x+62,r.y+75,r.w-66,4,'rgba(0,0,0,.28)');
  for(i=0;i<12;i++){var q=stelle((n-1)*12+i);sprenkel(g,q.x,q.y+14,25,12,40,s+60+i,ERDE,4);fleck(g,q.x,q.y+13,9,s+i,'rgba(58,44,30,.55)');                              // ungenutzter Platz: festgetretene Erde, Pflock mit Nummer
   R(g,q.x-23,q.y+6,2,9,HOLZ[2]);R(g,q.x-27,q.y+3,10,7,HOLZ[2]);R(g,q.x-26,q.y+4,8,5,HOLZ[0]);g.font='5px '+SCHR;for(var z=0;z<Math.min(4,i%4+1);z++)R(g,q.x-25+z*2,q.y+5,1,3,'#1d120a')}}
 if(id==='stairs'){fleck(g,r.x+330,r.y+120,9,4,'rgba(0,0,0,.25)');for(i=0;i<14;i++)R(g,r.x+150+(i&1)*7,r.y+44+i*8,4,2,'rgba(70,26,20,.5)');                              // Schleifspur von der Treppe: hier kommt niemand zu Fuß an
  for(i=0;i<22;i++)R(g,r.x+170+i*12,Math.round(r.y+152+Math.sin(i*.6)*3),11,2,'rgba(74,30,22,.42)')}
 if(id==='family')for(i=0;i<12;i++){var p=stelle(i),o=rect('k1');grube(g,p.x-o.x+r.x,p.y-o.y+r.y,s+i*3)}
 if(id==='digger'){knochen(g,r.x+388,r.y+34,5,22);schaedel(g,r.x+372,r.y+36,0);schaedel(g,r.x+396,r.y+30,1);schaedel(g,r.x+410,r.y+44,-1);
  fleck(g,r.x+100,r.y+38,15,3,'#2a1e14');sprenkel(g,r.x+100,r.y+40,40,15,80,9,ERDE,4);R(g,r.x+84,r.y+35,32,4,'#130d08');R(g,r.x+88,r.y+39,24,2,'#130d08');                        // „Complaints: Dig Here“: jemand hat es versucht
  R(g,r.x+92,r.y+32,3,4,'#b58a5e');R(g,r.x+96,r.y+31,2,5,'#b58a5e');R(g,r.x+99,r.y+31,2,5,'#a67c52');R(g,r.x+102,r.y+33,2,4,'#a67c52');                                    // eine Hand ragt heraus
  sprenkel(g,r.x+214,r.y+66,30,10,40,12,['#1a1412','#2a2320','#4a4440'],3)}
 for(i=0;i<3;i++)knochen(g,r.x+30+hs(i,7,s)*(r.w-60),r.y+(hs(i,8,s)>.5?184:80),s+i,1)}
var STUFEN=[['stairs',BX],['k3',BX]];
function bodenAn(){var li=[],platten=B.bodenMaler(G,{pfuetzen:[[300,300,9],[640,306,7],[1110,296,11],[410,632,12],[930,640,8],[1270,624,10],[300,966,13],[820,972,9],[1180,968,8],[90,290,6]],stufen:{x:TX0,w:TW,y:rect('stairs').y,n:3},knochen:[[452,300],[1404,292],[44,640],[970,300],[700,640]]});
 [['stairs',232],['stairs',436],['k1',40],['k1',430],['family',34],['family',424],['digger',34],['digger',346]].forEach(function(l){var r=rect(l[0]);li.push([r.x+l[1],r.y+16,50])});li.push([rect('digger').x+214,rect('digger').y+60,70]);
 return function(g,x0,y0,w,h){platten(g,x0,y0,w,h);
  IDS.forEach(function(id,n){var r=rect(id);if(r.y-4>y0+h||r.y+r.h+4<y0||r.x-8>x0+w||r.x+r.w+8<x0)return;g.save();g.beginPath();g.rect(r.x+3,r.y-1,r.w-6,r.h-2);g.clip();malGrund(g,id,r,400+n*17);g.restore();
   for(var i=0;i<6;i++){var q=12+i*12;R(g,r.x,r.y,q,r.h,'rgba(6,8,4,.08)');R(g,r.x+r.w-q,r.y,q,r.h,'rgba(6,8,4,.08)');R(g,r.x,r.y+r.h-q*.7,r.w,q*.7,'rgba(6,8,4,.07)')}});
  GR.forEach(function(q){var hx=q.x-32,hy=q.y-2;if(hx>x0+w||hx+64<x0||hy>y0+h||hy+34<y0)return;g.save();g.translate(hx,hy);huegel(g,q.e);g.restore()});
  DK.forEach(function(d){if(d[0]>x0+w||d[0]+d[2]<x0||d[1]>y0+h||d[1]+d[3]<y0)return;for(var i=0;i<5;i++)R(g,d[0]+i*3,d[1],d[2]-i*3,d[3],'rgba(5,5,8,.42)')});
  STUFEN.forEach(function(b){var r=rect(b[0]),y=r.y+r.h-22;if(y>y0+h||y+36<y0)return;for(var i=0;i<6;i++){var u=1-i/6;R(g,b[1]+i,y+i*6,BW-2*i,6,'#15100d');R(g,b[1]+i+1,y+i*6,BW-2*i-2,4,'rgb('+Math.round(24+74*u)+','+Math.round(20+64*u)+','+Math.round(17+52*u)+')')}});
  li.forEach(function(l){if(l[1]+l[2]<y0||l[1]-l[2]>y0+h||l[0]+l[2]<x0||l[0]-l[2]>x0+w)return;for(var s=4;s>=1;s--){var rr=l[2]*s/4;for(var dy=-Math.round(rr*.55);dy<=rr*.55;dy+=2){var hw=Math.round(rr*Math.sqrt(Math.max(0,1-Math.pow(dy/(rr*.55),2))));if(hw>0)R(g,l[0]-hw,l[1]+dy,hw*2,2,'rgba(255,170,80,.055)')}}})}}

// ══════ Wände, Bretter, Sprüche ══════
// Flaches an der Wand (Sprüche, Schilder, Tafeln, Spinnweben) wird in die Wandbilder gebacken: spart rund 40 Bilder je Bild. über ein Zwischenbild, weil Sprüche Löcher ausradieren
var WD=[];function anWand(b){WD.push(b);return b}
function wandDeko(g,w){WD.forEach(function(b){if(b.x>=w.x+w.w||b.x+b.w<=w.x)return;var c=D.createElement('canvas');c.width=b.w;c.height=b.h;var k=c.getContext('2d');k.imageSmoothingEnabled=false;b.male(k);if(b.y+b.h>w.y&&b.y<w.y+w.h)g.drawImage(c,b.x-w.x,b.y-w.y)})}
function messG(px){var g=D.createElement('canvas').getContext('2d');g.font=px+'px '+SCHR;return g}
// schlecht gemalter Wandspruch: jeder Buchstabe sitzt anders, Farbe läuft; o: {px, farbe, frass:[[x,y,r]] (von Ratten angefressen), strich:[Zeile] (durchgestrichen), fuss}
function gemalt(K,id,x,y,zl,o){o=o||{};var px=o.px||14,m=messG(px),w=0,s=o.seed||x,zh=px+4;zl.forEach(function(z){w=Math.max(w,m.measureText(z).width+z.length*.6)});w=Math.ceil(w)+10;var h=zl.length*zh+14;x=Math.round(x-w/2);
 return anWand({id:'th-spruch-'+id,x:x,y:y,w:w,h:h,male:function(g){g.textBaseline='top';g.textAlign='left';var f=o.farbe||'#c9bfa4';
  zl.forEach(function(z,i){g.font=px+'px '+SCHR;var zw=g.measureText(z).width+z.length*.6,xx=Math.round((w-zw)/2),yy=3+i*zh;for(var k=0;k<z.length;k++){var c=z[k],q=hs(k,i,s),dy=Math.round((q-.5)*1.9+k*(hs(i,3,s)-.5)*.14);
    if(c!==' '){g.fillStyle='rgba(10,7,5,.75)';g.fillText(c,xx+1,yy+dy+1);g.fillStyle=f;g.fillText(c,xx,yy+dy);if(q>.9&&px>11&&/[a-z]/i.test(c)){var l=3+(q*97%5|0);R(g,xx+3,yy+dy+px-2,1,l,f);R(g,xx+3,yy+dy+px-2+l,1,1,'rgba(0,0,0,.4)')}}xx+=g.measureText(c).width+.6}
   if((o.strich||[]).indexOf(i)>=0)for(k=0;k<zw;k+=2)R(g,Math.round((w-zw)/2+k),yy+(px>>1)+Math.round(Math.sin(k*.09)*1.5),2,2,'#8e2a1c')});
  g.globalCompositeOperation='destination-out';for(var j=0;j<w*h/230;j++)R(g,hs(j,1,s+9)*w|0,hs(j,2,s+9)*h|0,1,1,'#000');(o.frass||[]).forEach(function(b){for(var d=-b[2];d<=b[2];d++){var u=Math.round(Math.sqrt(b[2]*b[2]-d*d));R(g,(b[0]<0?w+b[0]:b[0])-u,b[1]+d,2*u,1,'#000')}})}})}
function brett(g,x,y,w,h,s,fugen){var f=[0].concat(fugen||[],[h]);for(var i=0;i+1<f.length;i++){var y0=y+f[i],bh=f[i+1]-f[i],l=hs(i,s,141)*4|0,q=hs(i,s,142)*4|0;
  R(g,x+l,y0,w-l-q,bh,'#1f140b');R(g,x+l+1,y0+1,w-l-q-2,bh-2,['#735532','#6a4d2c','#7c5d38'][(i+s)%3]);R(g,x+l+1,y0+1,w-l-q-2,1,'rgba(255,225,170,.16)');R(g,x+l+1,y0+bh-2,w-l-q-2,1,'rgba(30,16,8,.35)');
  for(var k=0;k<3;k++)R(g,x+l+4+(hs(i,k,s+145)*Math.max(1,w-22)|0),y0+(k&1?2:bh-3),7+(hs(k,i,s)*8|0),1,'rgba(30,16,8,.35)');R(g,x+l+2,y0+2,2,2,EISEN[0]);R(g,x+w-q-5,y0+3,2,2,EISEN[0])}}
function zeilen(g,zl,x,y,zh,px,c,al){g.font=px+'px '+SCHR;g.textAlign=al||'center';g.textBaseline='top';g.fillStyle=c;zl.forEach(function(z,i){g.fillText(z,x,y+i*zh)})}
function umbruch(g,t,mx){var z=[''];String(t).split(' ').forEach(function(x){var v=z[z.length-1]?z[z.length-1]+' '+x:x;if(g.measureText(v).width>mx&&z[z.length-1])z.push(x);else z[z.length-1]=v});return z}
function schild(K,id,cx,y,zl,s,schief){var m=messG(9),w=0;zl.forEach(function(z){w=Math.max(w,m.measureText(z).width)});w=Math.ceil(w)+16;var h=zl.length*11+7;
 return anWand({id:'th-schild-'+id,x:Math.round(cx-w/2),y:y,w:w,h:h+6,male:function(g){if(schief)g.setTransform(1,schief,0,1,0,schief<0?-schief*w:0);R(g,2,h,w-4,2,'rgba(0,0,0,.35)');brett(g,0,0,w,h,s);zeilen(g,zl,w/2,4,11,9,'#170c05')}})}
function pfostenschild(K,id,x,fy,zl,s){var m=messG(9),w=0;zl.forEach(function(z){w=Math.max(w,m.measureText(z).width)});w=Math.ceil(w)+14;var h=zl.length*11+7,H=h+20;
 K.gehkarte.setze({x:x-w/2-L4.RAND,y:fy-10,w:w+2*L4.RAND,h:12},2);
 return K.bild({id:'th-pfosten-'+id,x:Math.round(x-w/2),y:fy-H,w:w,h:H+2,fy:fy,fuss:{x:x-w/2,y:fy-6,w:w,h:6},male:function(g){R(g,w/2-9,H-2,18,3,'rgba(0,0,0,.4)');R(g,w/2-2,h-2,5,22,'#1f140b');R(g,w/2-1,h-2,3,21,HOLZ[1]);R(g,w/2-6,H-4,13,4,ERDE[1]);brett(g,0,0,w,h,s);zeilen(g,zl,w/2,4,11,9,'#170c05')}})}
function waende(K,auf){IDS.forEach(function(id,i){var r=rect(id),k=/^k/.test(id)?+id[1]:0,zu=k?k>auf:id==='down',bo=BOGEN[id],tr=id==='stairs'?{x:TX0,w:TW,hoehe:Math.round(MASS*1.55),stufen:9}:bo?{x:BX,w:BW,hoehe:Math.round(MASS*1.5),stufen:6}:null,
   fa=id==='stairs'?[232,436]:id==='digger'?[34,346]:id==='family'?[34,424]:k&&!zu?[k===3?112:40,430]:bo?[112]:[26],P=Object.create(K);
  P.bild=function(b){if(id!=='stairs'&&/-nische$/.test(b.id))b.id=b.id.replace('-nische','-bogen');var m=b.male;if(b.ebene==='hinten')b.male=function(g){m(g);g.setTransform(1,0,0,1,0,0);for(var j=0;j<b.w*b.h/260;j++){var sx=hs(j,1,i+77)*b.w|0,sy=b.h-(hs(j,2,i+77)*hs(j,3,i+77)*b.h|0);R(g,sx,sy,2+(j%4),1,SCHIMMEL[j%3])}
     if(zu){for(var v=0;v<4;v++){var xx=Math.max(0,r.x+(bo?150:60)+v*12-b.x);if(xx<b.w)R(g,xx,0,b.w-xx,b.h,'rgba(5,5,8,.24)')}}wandDeko(g,b)};return K.bild(b)};
  B.gewoelbe(P,{id:'th-wand-'+id,x:r.x,w:r.w,fy:r.y,seed:61+i*5,treppe:tr,fackeln:fa.map(function(x){return r.x+x}),schild:null,kreide:id==='digger'?[r.x+250]:[],loecher:id==='family'?[r.x+14]:id==='digger'?[r.x+438]:[r.x+r.w-9]});
  [[r.x-4,0],[r.x+r.w-34,1]].forEach(function(c,j){if(hs(i,j,88)<.25)return;anWand({id:'th-netz-'+id+j,x:c[0],y:r.y-86,w:38,h:30,male:function(g){if(c[1]){g.translate(38,0);g.scale(-1,1)}for(var a=0;a<5;a++){var wi=a*Math.PI/8,l=28-(a&1)*5;for(var d=0;d<l;d++)R(g,Math.round(Math.cos(wi)*d*1.25),Math.round(Math.sin(wi)*d),1,1,'rgba(214,214,204,.42)')}
   for(var ring=7;ring<27;ring+=6)for(a=0;a<4;a++)for(d=0;d<=8;d++){var u=d/8,w0=(a+u)*Math.PI/8,rr=ring-Math.sin(u*Math.PI)*2.2;R(g,Math.round(Math.cos(w0)*rr*1.25),Math.round(Math.sin(w0)*rr),1,1,'rgba(214,214,204,.32)')}}})});
  K.ort({id:'th-'+id,name:T('ort.'+id).name,sub:T('ort.'+id).sub,sign:T('ort.'+id).sign,flach:true,platzhalter:false,rect:{x:r.x,y:r.y-WAND+26,w:r.w,h:r.h+WAND-26},tuer:{x:r.x+r.w/2,y:laneY(id)},anker:{x:r.x+r.w/2,y:r.y-60}})})}
// Bretterwand quer durch eine vernagelte Kammer: ungleiche Bretter mit Ritzen, dahinter Dunkel; der Gang davor bleibt frei
var DK=[];
var LOECHER=[22,58,322,352];   // ausgebrochene Löcher zwischen den Querlatten, neben dem Schild: nur dort sieht man Augen

function vernagelt(K,id,nr){var r=rect(id),x0=r.x+64,w=r.w-70,h=82,fy=r.y+SPERR,s=700+nr*13;
 K.gehkarte.setze({x:x0-L4.RAND-8,y:r.y,w:w+2*L4.RAND+8,h:SPERR+6},2);
 DK.push([x0,r.y-2,w,SPERR-h+12]);
 K.bild({id:'th-seite-'+id,x:x0-5,y:r.y-h,w:8,h:SPERR+1,fy:fy-.5,fuss:{x:x0-5,y:r.y,w:8,h:SPERR},male:function(g){for(var y=0,i=0;y<SPERR;i++){var l=Math.min(9+(hs(i,s,3)*9|0),SPERR-y);R(g,0,y,8,l,'#150d07');R(g,1,y,6,l-1,HOLZ[i%2]);R(g,1,y,2,l-1,'rgba(255,225,170,.14)');y+=l}}});   // Seitenwand von oben gesehen
 K.bild({id:'th-bretter-'+id,x:x0-3,y:fy-h-6,w:w+6,h:h+8,fy:fy,fuss:{x:x0,y:fy-8,w:w,h:8},male:function(g){var i,x;
  R(g,4,12,w-4,h-8,'#070506');
  for(x=2,i=0;x<w;i++){var bw=Math.min(13+(hs(i,s,1)*13|0),w+3-x),o=Math.round(hs(i,s,2)*13),u=Math.round(hs(i,s,4)*4),ri=hs(i,s,5)>.6?3:1;if(hs(i,s,6)<.06){x+=bw;continue}                       // Ritzen; hier und da fehlt ein Brett
   R(g,x,o,bw-ri,h+6-o-u,'#150d07');R(g,x+1,o+1,bw-ri-2,h+4-o-u,['#5c4428','#664b2c','#523b22','#6e5232'][hs(i,s,7)*4|0]);R(g,x+1,o+1,1,h+4-o-u,'rgba(255,225,170,.13)');R(g,x+bw-ri-2,o+1,1,h+4-o-u,'rgba(0,0,0,.3)');
   for(var k=0;k<4;k++)R(g,x+2+(hs(i,k,s+8)*Math.max(1,bw-8)|0),o+6+(hs(k,i,s+9)*(h-20)|0),1,6+(hs(i,k,s)*12|0),'rgba(20,10,5,.45)');if(hs(i,s,10)>.8)R(g,x+3,o+18,3,3,'#1d120a');if(hs(i,s,11)>.75)sprenkel(g,x+bw/2,h-4,bw/2,9,14,s+i,SCHIMMEL,2);x+=bw}
  [[24,-.018],[58,.014]].forEach(function(q,j){for(var xx=0;xx<w+4;xx+=6){var y=Math.round(q[0]+xx*q[1]+(j?0:5));R(g,xx,y,6,10,'#150d07');R(g,xx,y+1,6,8,xx%90<46?'#7c5d38':'#715331');R(g,xx,y+1,6,1,'rgba(255,225,170,.2)');if(xx%48===0){R(g,xx+1,y+3,2,2,EISEN[2]);R(g,xx+1,y+5,2,3,'rgba(120,60,30,.6)')}}});   // zwei Querlatten, rostige Nägel
  LOECHER.forEach(function(lx,j){for(var q=0;q<9;q++){var e=q<2||q>6?3:0;R(g,lx-8+e+Math.round(hs(q,j+nr,21)*2),43+q,17-2*e,1,'#070506')}R(g,lx-5,42,5,1,'#8a6a40')});
  R(g,0,h+4,w+4,3,'rgba(0,0,0,.4)');
  var zl=umbruch((g.font='9px '+SCHR,g),T('ort.'+id).sign,150),sw=0;zl.forEach(function(z){sw=Math.max(sw,g.measureText(z).width)});sw=Math.max(sw,60)+18;var sh=zl.length*11+22,sx=Math.round(w*.5-sw/2+(hs(nr,1,s)-.5)*60),sy=24;
  g.save();g.translate(sx,sy);g.transform(1,(hs(nr,2,s)-.5)*.09,0,1,0,0);R(g,2,sh,sw-2,3,'rgba(0,0,0,.45)');brett(g,0,0,sw,sh,nr+4,[17]);zeilen(g,[T('ort.'+id).name],sw/2,3,12,12,'#f0dca6');zeilen(g,zl,sw/2,20,11,9,'#170c05');g.restore()}});
 // Augenpaare hinter den Ritzen: mal da, mal weg, nie im Gleichtakt. Ratten. Wahrscheinlich.
 [0,1,2].forEach(function(j){var ex=x0-3+LOECHER[(j+nr)%4],ey=fy-h-6+46;K.leben({id:'th-augen-'+id+j,rect:{x:ex-5,y:ey-2,w:12,h:5},fps:4,fy:fy+.2,ebene:'sortiert',male:function(g,t){if(FERN)return;var z=hs(Math.floor(t/3.1+j*.37+nr*.6),j+nr*7,55);if(z<.45)return;var b=(t*1.3+j)%3.7;if(b<.25)return;var c=j===1?'#e6c24a':j?'#d8563a':'#b9d86a',bl=z>.75?1:0;R(g,ex-3+bl,ey,2,2,c);R(g,ex+3+bl,ey,2,2,c)}})})}

// ══════ Dinge in den Räumen ══════
function ding(K,o){K.gehkarte.setze({x:o.x-L4.RAND,y:o.fy-o.tief-4,w:o.w+2*L4.RAND,h:o.tief+6},2);K.bild({id:'th-'+o.id,x:o.x,y:o.fy-o.h,w:o.w,h:o.h+2,fy:o.fy,fuss:{x:o.x,y:o.fy-o.tief,w:o.w,h:o.tief},male:o.male});
 if(T('orte')[o.ort])K.ort({id:'th-ding-'+o.ort,name:T('orte')[o.ort].name,sub:T('orte')[o.ort].sub,platzhalter:false,rect:{x:o.x,y:o.fy-o.h,w:o.w,h:o.h}})}
function stuetze(K,id,x,fy,s){ding(K,{id:'stuetze-'+id,x:x-15,fy:fy,w:30,h:114,tief:8,male:function(g){R(g,5,111,22,4,'rgba(0,0,0,.4)');for(var y=10;y<112;y++){var d=Math.round(Math.sin(y*.04+s)*2);R(g,10+d,y,10,1,'#1f140b');R(g,11+d,y,8,1,HOLZ[0]);R(g,11+d,y,2,1,HOLZ[3]);R(g,17+d,y,2,1,HOLZ[1])}
  R(g,0,2,30,9,'#1f140b');R(g,1,3,28,7,HOLZ[0]);R(g,1,3,28,1,HOLZ[3]);R(g,6,106,20,7,'#1f140b');R(g,7,107,18,5,HOLZ[1]);for(var i=0;i<7;i++)R(g,9,44+i*2,13,1,i%2?'#8d7443':'#c8ad74');   // mit Seil geflickt
  R(g,4,66,24,11,'#1f140b');R(g,5,67,22,9,'#cbb98a');zeilen(g,[T('stuetze')],16,67,9,7,'#3a1a10');R(g,14,20,2,18,'#1d120a');R(g,15,36,3,10,'#1d120a')}})}
function dingeAn(K,auf){var r=rect('stairs'),y=r.y;
 K.bild({id:'th-exit',x:TX0-14,y:y-112,w:92,h:34,fy:y+.2,fuss:{x:TX0-14,y:y-4,w:2,h:2},male:function(g){[12,78].forEach(function(x){for(var i=0;i<12;i+=3)R(g,x+(i&1),i,2,2,EISEN[1])});g.setTransform(1,.04,0,1,0,0);R(g,2,30,88,2,'rgba(0,0,0,.35)');brett(g,0,10,92,20,3);zeilen(g,T('wand.treppe'),46,14,11,11,'#f0dca6')}});
 gemalt(K,'eingang',r.x+336,y-97,T('wand.eingang'),{px:12,seed:5,frass:[[-2,14,4]]});
 // Rentenplan (Vertrag mit Siegel), Ehrentafel, Angestellter des Monats
 anWand({id:'th-vertrag',x:r.x+16,y:y-78,w:78,h:62,male:function(g){R(g,2,3,74,58,'rgba(0,0,0,.4)');for(var i=0;i<58;i++){var a=hs(i,1,31)*3|0,b=hs(i,2,31)*3|0;R(g,a,i,76-a-b,1,i%9===8?'#c9b98d':'#d9caa0')}R(g,36,1,4,4,EISEN[1]);zeilen(g,T('vertrag').slice(0,2),38,6,10,9,'#6d1f15');zeilen(g,T('vertrag').slice(2),38,30,10,7,'#2a1a10');R(g,60,49,9,8,'#8e2a1c');R(g,62,51,5,4,'#b23c2a');R(g,8,52,30,1,'#2a1a10');R(g,12,50,3,4,'#2a1a10')}});
 anWand({id:'th-tafel',x:r.x+250,y:y-74,w:92,h:70,male:function(g){R(g,2,66,88,3,'rgba(0,0,0,.4)');R(g,0,0,92,67,'#1b1a18');R(g,1,1,90,65,STEIN[2]);R(g,4,4,84,59,'#34332f');R(g,1,1,90,1,STEIN[3]);var z=T('tafel');zeilen(g,[z[0]],46,7,10,9,GOLD[0]);R(g,10,18,72,1,GOLD[1]);zeilen(g,z.slice(1,4),12,21,10,8,'#c9c4b4','left');zeilen(g,[z[4]],46,52,10,7,'#a0553f');for(var i=0;i<4;i++)R(g,84,6+i*17,2,2,EISEN[2]);R(g,66,30,18,1,'#1b1a18');R(g,72,31,1,9,'#1b1a18');R(g,74,38,6,1,'#1b1a18')}});
 K.ort({id:'th-ding-tafel',name:T('orte').tafel.name,sub:T('orte').tafel.sub,platzhalter:false,rect:{x:r.x+250,y:y-74,w:92,h:70}});
 anWand({id:'th-monat',x:r.x+358,y:y-76,w:66,h:74,male:function(g){g.setTransform(1,.05,0,1,0,0);R(g,2,2,62,42,'#1f140b');R(g,3,3,60,40,GOLD[1]);R(g,3,3,60,1,GOLD[2]);R(g,7,7,52,32,'#2c2520');for(var i=0;i<34;i++){var u=Math.abs(i-17);R(g,16+i,24+(u*u/24|0),1,15-(u*u/24|0),'#3b332c')}R(g,27,11,13,15,'#3b332c');g.fillStyle='#57493c';R(g,30,16,2,2,'#57493c');R(g,35,16,2,2,'#57493c');   // nur ein Umriss: gerade niemand
  R(g,0,45,66,27,'#1f140b');R(g,1,46,64,25,'#cbb98a');zeilen(g,T('monat').slice(0,2),33,47,8,7,'#2a1a10');zeilen(g,[T('monat')[2]],33,62,8,7,'#8e2a1c')}});
 pfostenschild(K,'geruch',r.x+300,y+118,T('geruch'),6);
 ding(K,{id:'trage',x:r.x+214,fy:r.y+64,w:76,h:20,tief:12,male:function(g){R(g,3,17,70,3,'rgba(0,0,0,.4)');R(g,0,4,76,3,HOLZ[2]);R(g,0,14,76,3,HOLZ[2]);R(g,0,4,76,1,HOLZ[0]);R(g,0,14,76,1,HOLZ[0]);R(g,9,5,58,10,'#a89c7c');for(var i=0;i<9;i++)R(g,11+i*6,5+(i%3),2,9-(i%3),'#92866a');R(g,26,7,17,6,'#6b2a1f');R(g,30,6,9,8,'#5a2019');R(g,50,8,6,3,'#6b2a1f')}});   // Trage, zuletzt benutzt: immer
 // Opferstock: Schloss größer als der Schlitz
 ding(K,{id:'opferstock',ort:'opferstock',x:r.x+372,fy:y+74,w:60,h:62,tief:14,male:function(g){R(g,4,59,54,4,'rgba(0,0,0,.4)');brett(g,0,0,60,36,8,[12,24]);zeilen(g,T('opferstock'),30,2,11,8,'#170c05');R(g,14,35,32,27,'#1f140b');R(g,15,36,30,25,HOLZ[0]);R(g,15,36,30,3,HOLZ[3]);[18,40].forEach(function(x){R(g,x,36,3,25,EISEN[1])});R(g,25,37,10,2,'#080504');R(g,22,43,17,14,EISEN[0]);R(g,23,44,15,12,EISEN[2]);R(g,23,44,15,2,'#b9bac0');R(g,29,48,3,5,'#1a1412')}});
 stuetze(K,'a',r.x+22,y+112,1);
 // Kammer I
 r=rect('k1');gemalt(K,'k1',r.x+238,r.y-98,T('wand.k1'),{px:15,seed:21,farbe:'#cdb98a',frass:[[-2,30,6]]});schild(K,'k1-name',r.x+32,r.y-64,[T('ort.k1').name],2,-.06);
 // Family Plots: der Spruch, das Kleingedruckte, die Werbung
 r=rect('family');gemalt(K,'family',r.x+196,r.y-99,T('wand.family'),{px:17,seed:33,farbe:'#c4452f',frass:[[4,38,5]]});gemalt(K,'family-klein',r.x+196,r.y-49,T('wand.family.klein'),{px:9,seed:34,farbe:'#d8cfb8'});
 anWand({id:'th-werbung',x:r.x+342,y:r.y-88,w:80,h:72,male:function(g){R(g,3,68,76,3,'rgba(0,0,0,.4)');brett(g,0,0,80,68,5,[17,34,51]);R(g,5,5,70,58,'#e3d3a6');R(g,66,54,9,9,'#735532');zeilen(g,T('werbung').slice(0,2),40,8,12,9,'#2a1a10');zeilen(g,T('werbung').slice(2),40,34,13,11,'#a3301e');R(g,9,46,62,1,'#2a1a10')}});
 ding(K,{id:'schaufel',x:r.x+432,fy:r.y+96,w:14,h:50,tief:6,male:function(g){R(g,0,46,14,4,ERDE[1]);R(g,5,4,4,36,'#1f140b');R(g,6,4,2,36,HOLZ[3]);R(g,2,0,10,4,'#1f140b');R(g,3,1,8,2,HOLZ[0]);R(g,2,36,10,11,EISEN[0]);R(g,3,36,8,9,EISEN[2])}});schild(K,'ratten',r.x+36,r.y-29,T('wand.ratten'),4,0);stuetze(K,'b',r.x+20,r.y+120,2.2);
 K.gehkarte.setze({x:r.x+8,y:r.y+38,w:80,h:14},2);
 // Rex, die Ratte mit mehr Blumen als der Nachbar
 K.bild({id:'th-rattengrab',x:r.x+30,y:r.y+32,w:36,h:26,fy:r.y+50,fuss:{x:r.x+36,y:r.y+46,w:22,h:4},male:function(g){R(g,5,15,26,8,ERDE[1]);sprenkel(g,18,20,15,4,26,6,ERDE,3);R(g,12,4,13,14,'#2c2b28');R(g,13,3,11,14,STEIN[0]);R(g,13,3,11,1,STEIN[3]);zeilen(g,[T('ratte')],18.5,6,8,6,'#1b1a18');['#c8402f','#e0b23c','#d9d3c4','#b65a9a','#c8402f','#e0b23c','#7f9fd8'].forEach(function(c,i){var x=3+i*4.6|0,y=16+(i*5%4);R(g,x+1,y+2,1,5,'#4a6a34');R(g,x,y,3,3,c);R(g,x+1,y+1,1,1,'#fbe7a0')})}});
 K.ort({id:'th-ding-rattengrab',name:T('orte').rattengrab.name,sub:T('orte').rattengrab.sub,platzhalter:false,rect:{x:r.x+28,y:r.y+30,w:40,h:30}});
 // Loch des Totengräbers: Bett im offenen Sarg, Suppenkessel, Münzstapel, Ersatzteile
 r=rect('digger');gemalt(K,'digger',r.x+120,r.y-84,T('wand.digger'),{px:15,seed:44,farbe:'#d8cfb8'});anWand({id:'th-pfeil',x:r.x+90,y:r.y-58,w:20,h:34,male:function(g){for(var i=0;i<24;i++)R(g,8+(i%5===0?1:0),i,4,1,'#d8cfb8');for(i=0;i<9;i++)R(g,1+i,23+i,18-2*i,1,'#d8cfb8')}});
 gemalt(K,'knochen',r.x+390,r.y-86,T('wand.knochen'),{px:12,seed:45,farbe:'#b9b09a'});schild(K,'teile',r.x+392,r.y-40,T('teile'),7,.05);
 ding(K,{id:'kessel',ort:'kessel',x:r.x+188,fy:r.y+64,w:54,h:52,tief:12,male:function(g){R(g,4,48,46,5,'rgba(0,0,0,.45)');R(g,4,6,3,46,HOLZ[2]);R(g,47,6,3,46,HOLZ[2]);R(g,3,5,48,4,HOLZ[1]);R(g,26,9,2,7,EISEN[1]);for(var y=0;y<27;y++){var b=Math.round(19*Math.sqrt(Math.max(0,1-Math.pow((y-11)/17,2))));R(g,27-b,16+y,2*b,1,'#141215');R(g,28-b,16+y,Math.max(1,b>>1),1,'#34333a')}R(g,9,15,36,4,'#46454d');R(g,11,16,32,2,'#5a6b2c');R(g,18,15,4,2,'#cfc3a8');R(g,31,16,3,1,'#cfc3a8');
  R(g,9,25,36,11,'#cbb98a');R(g,9,35,36,1,'#8d7a50');zeilen(g,[T('kessel')],27,26,9,6,'#6d1f15');[13,21,30,38].forEach(function(x,i){R(g,x,46-(i&1),8,4,i&1?'#3a2616':'#4a331c')})}});
 ding(K,{id:'bett',ort:'bett',x:r.x+262,fy:r.y+70,w:88,h:34,tief:20,male:function(g){R(g,3,31,82,4,'rgba(0,0,0,.4)');for(var i=0;i<26;i++){var e=i<6?6-i:i>20?(i-20)*2:0;R(g,e>>1,6+i,88-e,1,'#1f140b');R(g,(e>>1)+1,6+i,86-e,1,i>20?HOLZ[1]:HOLZ[0])}R(g,8,10,72,12,'#120b06');R(g,9,11,16,9,'#b9ae92');R(g,10,11,13,3,'#d8cfb8');R(g,26,11,53,10,'#5a3d34');for(i=0;i<5;i++)R(g,30+i*10,11+(i%3),8,7,i&1?'#6d4a3c':'#4b5a3c');R(g,15,13,4,2,'#8a6a4a');R(g,58,0,22,5,'#1f140b');R(g,59,1,20,3,HOLZ[3]);R(g,4,24,40,1,'rgba(255,225,170,.2)');zeilen(g,['VII'],70,23,8,7,'#1d120a')}});
 ding(K,{id:'muenzen',x:r.x+146,fy:r.y+46,w:34,h:32,tief:8,male:function(g){R(g,2,29,30,4,'rgba(0,0,0,.4)');R(g,3,14,28,4,HOLZ[3]);R(g,3,18,28,2,HOLZ[2]);R(g,5,20,3,11,HOLZ[1]);R(g,26,20,3,11,HOLZ[1]);[[7,5],[13,8],[19,3],[24,6]].forEach(function(p){for(var i=0;i<p[1];i++)R(g,p[0],13-i,5,1,i&1?GOLD[1]:GOLD[0]);R(g,p[0]+1,13-p[1],3,1,GOLD[2])});R(g,12,24,9,7,'#8a7a5a');R(g,14,22,5,3,'#6d5f45')}});   // Münzstapel, darunter der Beutel, den er nicht erwähnt
 ding(K,{id:'lager',ort:'lager',x:r.x+64,fy:r.y+124,w:92,h:52,tief:16,male:function(g){R(g,3,48,86,4,'rgba(0,0,0,.4)');[[52,2,0],[36,5,1],[20,8,0],[3,12,1]].forEach(function(p,i){var h=48-p[1];R(g,p[0],p[1]+2,36,h,'#24231f');R(g,p[0]+1,p[1]+2,34,h-1,i&1?STEIN[1]:STEIN[2]);R(g,p[0]+5,p[1],26,3,'#24231f');R(g,p[0]+6,p[1]+1,24,3,i&1?STEIN[0]:STEIN[1]);R(g,p[0]+1,p[1]+3,2,h-3,STEIN[0])});zeilen(g,T('lager'),21,19,8,7,'#24231f');sprenkel(g,40,46,36,4,26,3,SCHIMMEL,3)}});
 ding(K,{id:'karre',ort:'karre',x:r.x+330,fy:r.y+122,w:78,h:40,tief:12,male:function(g){R(g,6,36,66,4,'rgba(0,0,0,.4)');for(var i=0;i<30;i++)R(g,i,13+(i>>2),2,2,HOLZ[0]);for(i=0;i<15;i++)R(g,20+(i>>1),10+i,48-i,1,i%5===4?'#1f140b':i<2?HOLZ[3]:HOLZ[1]);R(g,20,9,49,1,'#1f140b');R(g,30,24,4,13,HOLZ[2]);for(i=0;i<15;i++){var b=Math.round(7*Math.sqrt(Math.max(0,1-Math.pow((i-7)/7.5,2))));R(g,60-b,23+i,2*b,1,'#1f140b');if(i>1&&i<13)R(g,61-b,23+i,2*b-2,1,HOLZ[1])}R(g,58,28,4,5,EISEN[1]);
  R(g,30,4,10,6,'#8e7a5a');R(g,28,2,4,8,'#b58a5e');R(g,27,1,4,3,'#7a4a28');R(g,36,3,4,7,'#b58a5e');R(g,35,2,4,3,'#7a4a28');R(g,42,5,22,5,'#6d665a');R(g,42,5,22,1,'#8f8778')}});   // zwei Füße ragen heraus, Sandalen noch dran
 K.leben({id:'th-dampf',rect:{x:r.x+200,y:r.y+14,w:32,h:38},fps:6,ebene:'sortiert',fy:r.y+64.2,male:function(g,t){if(FERN)return;for(var i=0;i<4;i++){var u=(t*.35+i*.25)%1;R(g,Math.round(r.x+211+i*3+Math.sin(u*6+i)*4),Math.round(r.y+50-u*34),2+(u*5|0),2,'rgba(150,170,90,'+(.34*(1-u)).toFixed(2)+')')}}});
 K.leben({id:'th-glut',rect:{x:r.x+200,y:r.y+54,w:30,h:10},fps:8,ebene:'sortiert',fy:r.y+64.3,male:function(g,t){for(var i=0;i<6;i++){var h=2+(hs(i,t*8|0,5)*6|0);R(g,r.x+203+i*4,r.y+63-h,3,h,i%2?'#e0661c':'#b23c12');R(g,r.x+204+i*4,r.y+63-(h>>1),1,h>>1,'#f6c24a')}}})}

// ══════ Gräber ══════
// Grabmale: STEINE[stufe] = {w, h, male(g, e)}, gemalt in eine Zelle w × h, Fußlinie = Unterkante, Mitte = w/2. Stufe 3 ist das Musterstück, die übrigen sind schlicht nach 1.0 (TH3 ersetzt sie mit stein()).
var STEINE={
 1:{w:34,h:30,male:function(g){g.save();g.translate(18,29);g.rotate(-.16);R(g,-8,-18,15,18,'#2c2b28');R(g,-7,-18,13,17,STEIN[2]);R(g,-6,-20,11,3,STEIN[1]);R(g,-7,-18,2,17,STEIN[0]);R(g,-1,-15,1,8,'#33322e');R(g,-3,-12,5,1,'#33322e');g.restore()}},
 2:{w:34,h:36,male:function(g){R(g,5,6,24,30,'#2c2b28');R(g,6,6,22,29,STEIN[1]);R(g,9,3,16,4,STEIN[0]);R(g,12,1,10,3,STEIN[0]);R(g,6,6,2,29,STEIN[3]);R(g,16,11,2,14,'#3c3e39');R(g,13,14,8,2,'#3c3e39')}},
 3:{w:56,h:60,male:steinVeteran},
 4:{w:56,h:34,male:function(g){R(g,4,26,48,8,'#2f2415');R(g,6,13,44,15,'#1f1509');R(g,7,13,42,14,'#8a6a3a');R(g,7,13,42,2,'#b08848');R(g,4,8,48,6,'#6e5530');R(g,4,8,48,1,'#d6b45a');[10,22,34,44].forEach(function(x){R(g,x,15,2,10,'#d6b45a')});R(g,24,4,8,5,'#d6b45a');R(g,26,2,4,2,GOLD[2])}},
 5:{w:56,h:40,male:function(g){R(g,4,28,48,11,'#33322e');R(g,5,28,46,10,STEIN[2]);R(g,9,18,38,11,'#33322e');R(g,10,18,36,10,STEIN[1]);R(g,10,18,36,1,'#d6b45a');R(g,20,21,16,5,'#34332f')}}};
// Veteran: zwei Säulen, Giebel, Wappenschild mit Gladius; gesprungen und geklammert, darunter schimmert noch der Name des Vorbesitzers, das Preisschild hängt noch dran
function steinVeteran(g){var i,y,DK='#24231f';R(g,2,55,52,4,'rgba(0,0,0,.45)');
 R(g,3,48,50,10,DK);R(g,4,49,48,8,STEIN[2]);R(g,4,49,48,2,STEIN[0]);R(g,17,50,1,7,DK);R(g,35,50,1,7,DK);R(g,48,55,4,3,'#17110d');                                                  // Sockel, eine Ecke fehlt
 R(g,10,17,36,32,DK);R(g,11,18,34,31,STEIN[1]);for(i=0;i<40;i++)R(g,12+(hs(i,1,9)*31|0),19+(hs(i,2,9)*28|0),2,1,i&1?STEIN[0]:STEIN[2]);
 [5,42].forEach(function(x,j){R(g,x,16,10,33,DK);for(y=17;y<48;y++){R(g,x+1,y,8,1,STEIN[0]);R(g,x+1,y,2,1,STEIN[3]);R(g,x+4,y,1,1,STEIN[2]);R(g,x+6,y,1,1,STEIN[2]);R(g,x+8,y,1,1,STEIN[2])}R(g,x-1,14,12,4,DK);R(g,x,14,10,3,STEIN[3]);R(g,x-1,45,12,4,DK);R(g,x,45,10,3,STEIN[0]);if(j){R(g,x+2,29,7,2,DK);R(g,x+1,31,7,1,STEIN[3])}});         // rechte Säule verrutscht
 R(g,2,10,52,5,DK);R(g,3,10,50,4,STEIN[0]);R(g,3,10,50,1,STEIN[3]);for(i=0;i<9;i++){R(g,7+i*2.2|0,9-i,42-(i*4.4|0),1,i===8?DK:STEIN[i&1]);R(g,6+(i*2.2|0),9-i,2,1,STEIN[3]);R(g,48-(i*2.2|0),9-i,2,1,DK)}                                     // Giebel
 R(g,25,3,6,5,DK);R(g,26,3,4,3,KNOCHEN[0]);R(g,26,4,1,1,DK);R(g,29,4,1,1,DK);R(g,27,6,2,1,KNOCHEN[1]);                                                                                // kleiner Schädel im Giebel
 for(y=0;y<20;y++){var b=y<11?8:8-Math.round((y-11)*.85);if(b<1)break;R(g,28-b-1,20+y,2*b+2,1,DK);R(g,28-b,20+y,b,1,'#7d2d22');R(g,28,20+y,b,1,'#93392b')}R(g,20,20,16,1,'#b5604c');
 R(g,27,18,2,18,'#d7d4c8');R(g,28,18,1,18,'#8f8d84');R(g,24,31,8,2,GOLD[0]);R(g,27,33,2,5,HOLZ[0]);R(g,27,38,2,1,GOLD[0]);                                                            // Wappen mit gesenktem Gladius
 g.globalAlpha=.5;R(g,16,42,9,1,DK);R(g,27,42,5,1,DK);R(g,34,42,7,1,DK);R(g,15,43,27,1,'#8e2a1c');g.globalAlpha=1;                                                                    // Vorbesitzer, durchgestrichen
 [[38,18],[37,20],[38,22],[36,24],[37,26],[35,28],[36,30],[34,33],[35,36]].forEach(function(p){R(g,p[0],p[1],1,3,DK)});R(g,33,25,8,2,EISEN[2]);R(g,33,25,2,4,EISEN[1]);R(g,39,25,2,4,EISEN[1]);   // Sprung, Eisenklammer
 for(i=0;i<34;i++)R(g,4+(hs(i,3,8)*46|0),57-(hs(i,4,8)*hs(i,5,8)*26|0),2+(i&1),1,SCHIMMEL[i%3]);
 R(g,47,17,1,6,'#c8ad74');R(g,41,23,15,9,'#1f140b');R(g,42,24,13,7,'#e3d3a6');zeilen(g,[T('preis')],48.5,24,7,5,'#a3301e')}
// Grabhügel mit Namensbrett; mit Schmuck 1 (Loved) Kerzenstummel, geklaute Blumen und eine Opferschale mit einem Knopf darin
function huegel(g,e){var w=64,i;sprenkel(g,32,15,30,12,70,e.nr+5,ERDE,4);for(i=0;i<16;i++){var b=Math.round(19*Math.sqrt(Math.max(0,1-Math.pow((i-9)/10,2)))+(hs(i,e.nr,4)-.5)*3);R(g,32-b,2+i,2*b,1,i<5?ERDE[3]:i<11?ERDE[1]:ERDE[2])}sprenkel(g,32,10,16,6,26,e.nr+6,['#5c4832','#2a1e14','#6b563d'],3);
 if(e.schmuck>0){for(i=3;i>0;i--){var q=13*i;for(var dy=-Math.round(q*.4);dy<=q*.4;dy+=2){var hw=Math.round(q*Math.sqrt(Math.max(0,1-Math.pow(dy/(q*.4),2))));R(g,Math.max(0,32-hw),Math.max(0,10+dy),Math.min(w,hw*2),2,'rgba(255,180,90,.07)')}}}
 for(i=2;i>0;i--){var v=11*i;for(var d2=-Math.round(v*.36);d2<=v*.36;d2+=2){var h2=Math.round(v*Math.sqrt(Math.max(0,1-Math.pow(d2/(v*.36),2))));R(g,45-h2,Math.max(0,11+d2),Math.min(h2*2,w-45+h2),2,BLAU+'.08)')}}       // Schein des Geists
 var n=String(e.n||'?').split(' ')[0].slice(0,11),fein=e.st>=3;g.font='9px '+SCHR;var nw=Math.min(60,Math.ceil(g.measureText(n).width)+10),x=32-(nw>>1);R(g,x,20,nw,12,'#1a120b');R(g,x+1,21,nw-2,10,fein?STEIN[2]:HOLZ[1]);R(g,x+1,21,nw-2,1,fein?STEIN[0]:HOLZ[3]);g.fillStyle=e.st>=4?'#f0d27a':'#efe4c6';g.textAlign='center';g.textBaseline='top';g.fillText(n,32,21,nw-4);
 if(e.schmuck>0){[['#c8402f',8,9],['#e0b23c',13,13],['#d9d3c4',4,14],['#c8402f',17,8]].forEach(function(b){R(g,b[1]+1,b[2]+3,1,6,'#4a6a34');R(g,b[1],b[2],3,3,b[0]);R(g,b[1]+1,b[2]+1,1,1,'#fbe7a0')});for(i=0;i<4;i++)R(g,0+i,20+(i&1),2,1,'#4a6a34');   // Stiele zeigen zum Nachbarn
  R(g,24,12,14,6,'#3a1d10');R(g,25,12,12,5,'#a85f35');R(g,26,12,10,2,'#4a2413');R(g,30,12,3,1,'#cfc3a8');R(g,25,14,2,2,'#d9935c')}}
var KERZEN=[[-27,2,7],[-21,6,4],[-32,8,5]];   // neben dem Sockel: dx, dy, Höhe des Stummels

// ══════ Quelle der Toten, Etage, Geister ══════
// Eintrag wie im Fahrplan (Totenbuch): {nr, n, t, u, m, w, o, k, s, st, kl, kw, z, a, ch, au}; nur hier: saat, zeug (erfundenes Aussehen), schmuck (0–3, bis TH8 aus der Quelle), muster
var QUELLE=null,MUSTER=null,ETAGE=0,GR=[],KARTEN=[],AUFZ=0,K=null,PROBE=null,uhr=0;
function muster(){if(MUSTER)return MUSTER;var m=T('muster');if(!m.n)m={n:'?'};return MUSTER=[{nr:0,muster:true,n:m.n,t:12,u:m.u,m:m.m,w:'axe',o:m.o,s:3,st:3,kl:m.kl,kw:[412,455],z:[14,10,6],titel:m.titel,spruch:m.spruch,schmuck:1,saat:902,dir:0,zeug:['gladius','roundshield',['helm','leftshoulder','rightshoulder','leftarm']]}]}
function zahl(){return QUELLE?Math.max(0,QUELLE.zahl()|0):1}
function eintraege(n){if(!QUELLE)return n?[]:muster().slice();var ab=n*JE_ETAGE;return(QUELLE.kurz(ab,JE_ETAGE)||[]).filter(function(e){return e&&platz(e.nr).etage===n}).slice(0,JE_ETAGE)}
function quelle(q){QUELLE=q||null;if(K)neuAufbau();return zahl()}
// Bilder aus dem Kampfkern (wie ludus/grom.js über den Anschluss des Spiels; die Probeseite der Werkzeuge startet ihn selbst)
var KAp=null;function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(A)return KAp=A().then(function(k){return{k:k,b:''}});
 if(root.AT3Kampf)return KAp=Promise.resolve({k:root.AT3Kampf,b:BASIS+'../../'});return KAp=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../../kampfanschluss.js'+(V?'?v='+V:'');s.onload=function(){ok({k:root.AT3Kampf,b:BASIS+'../../'})};s.onerror=function(){KAp=null;no(new Error('kampfanschluss.js'))};D.head.appendChild(s)})}
function frage(gs){return anschluss().then(function(a){var k=a.k.starteKern(a.b,V);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++a.k.nr;a.k.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:'geisterbild',nr:nr,wunsch:{gs:gs}})})})})}
function wunsch(e,art){return{id:e.nr,art:art||'geist',look:e.a||null,saat:e.saat,zeug:e.zeug}}
function zu(b){if(b&&b.close)try{b.close()}catch(x){}}
function bilderLaden(){var lauf=++AUFZ,off=GR.filter(function(q){return !q.b});(function weiter(){if(lauf!==AUFZ||!K||!off.length)return;var teil=off.splice(0,8);
  frage(teil.map(function(q){return wunsch(q.e)})).then(function(r){(r.bilder||[]).forEach(function(b,i){if(!b)return;if(lauf!==AUFZ||!K){zu(b.bild);return}var q=teil[i];q.b=b;kasten(q);q.l._fi=-1;FR.forEach(function(f){f.neu=true})});M.kernMs=r.ms;if(r.fehler)M.fehler=r.fehler;weiter()},function(x){M.fehler=String(x&&x.message||x);if(root.console)console.warn('TH1 ghosts:',x)})})()}
var M={kernMs:0,fehler:''},ERS=null;
function ersatz(){if(ERS)return ERS;var c=U.leinwand(20,50),g=c.getContext('2d'),y;for(y=0;y<46;y++){var b=y<14?5:y<32?8:Math.max(1,6-((y-32)>>2));R(g,10-b+(y>34?(y>>1&1):0),y,2*b,1,'rgba(150,195,245,'+(.6-y*.009).toFixed(2)+')')}return ERS=c}
// Kasten des Geists: Bild plus Spielraum fürs Schweben (3–9 Punkte über der Fußlinie). Neben und vor seinem Stein, hinter der nächsten Reihe.
var GX=18,HUB=10;
function kasten(q){var b=q.b,r=q.l.rect,s=q.dir?(b?b.cw-b.ax:10):(b?b.ax:10);r.x=Math.round(q.gx-s);r.w=b?b.cw:20;r.h=(b?b.ch:50)+HUB;r.y=q.gy-(b?Math.min(56,b.ay):48)-HUB}   // sehr große schweben etwas tiefer, damit sie das Namensbrett der Reihe dahinter frei lassen
function geistMalen(g,q,t){if(FERN)return;var h=3+Math.round(3+3*Math.sin(t*1.3+q.ph)),f=Math.floor(t*10),z=hs(f,q.e.nr,61),aus=z<.03||(z<.5&&hs(f>>2,q.e.nr,62)<.02);   // Flackern wie 1.0: ab und zu ein schwaches Bild
 if(aus)g.globalAlpha=.45;geistBild(g,q,t,h);if(aus)g.globalAlpha=1}
function geistBild(g,q,t,h){var r=q.l.rect,y=r.y+HUB-h,b=q.b;if(!b){g.drawImage(ersatz(),r.x,y);return}var c=Math.floor(t*5+q.ph)%b.n;
 if(q.dir){g.translate(r.x+b.cw,0);g.scale(-1,1);g.drawImage(b.bild,c*b.cw,0,b.cw,b.ch,0,y,b.cw,b.ch)}else g.drawImage(b.bild,c*b.cw,0,b.cw,b.ch,r.x,y,b.cw,b.ch)}
function grabAn(e){var p=stelle(e.nr),id='th-grab-'+e.nr,q={e:e,x:p.x,y:p.y,gx:p.x+GX,gy:p.y+4,ph:hs(e.nr,3,303)*6.28,dir:e.dir!=null?e.dir:hs(e.nr,4,303)>.5?1:0,b:null};
 K.gehkarte.setze({x:p.x-32,y:p.y-12,w:64,h:32},2);
 if(e.schmuck>0){var kx=p.x,ky=p.y+3;K.leben({id:id+'-kerzen',rect:{x:kx-35,y:ky-11,w:17,h:21},fps:8,ebene:'sortiert',fy:p.y+9,male:function(g,t){if(FERN){R(g,kx-28,ky-8,3,9,'#f3cf7a');return}KERZEN.forEach(function(k,i){var x=kx+k[0],y=ky+k[1],f=hs(t*8|0,i,71),h=3+(f*3|0);R(g,x-2,y-1,5,2,'#8d8468');R(g,x-1,y-k[2],3,k[2],'#e6dcc0');R(g,x+1,y-k[2],1,k[2],'#b9ad8c');if(i===2&&hs(t/5|0,9,71)<.4)return;R(g,x-1+(f>.7?1:0),y-k[2]-h,2,h,'#f09a2c');R(g,x,y-k[2]-h+1,1,h-1,'#fbe7a0')})}})}   // der dritte Stummel geht manchmal aus
 q.l=K.leben({id:'th-geist-'+e.nr,rect:{x:0,y:0,w:1,h:1},fps:10,ebene:'sortiert',fy:p.y+5,male:function(g,t){geistMalen(g,q,t)}});kasten(q);
 K.ort({id:'th-geist-'+e.nr,name:e.n,sub:'',platzhalter:false,rect:{x:p.x-32,y:p.y-58,w:64,h:88},tuer:{x:p.x,y:p.y+34},anker:{x:p.x+GX,y:p.y-62}});GR.push(q);return q}
// Grabsteine: je Reihe ein Bild (60 einzelne kosten in der Übersicht zu viel Zeit je Bild); ein neues oder geändertes Grab malt nur seine Reihe neu
function reiheAn(k,z){var L=GR.filter(function(q){var p=platz(q.e.nr);return p.kammer===k&&(p.platz/6|0)===z});if(!L.length)return;var r=rect('k'+(k+1)),x=r.x+50,y=r.y+REI[z]-64,e=L[L.length-1].x+26;
 K.bild({id:'th-steine-'+k+'-'+z,x:x,y:y,w:e-x,h:67,fy:y+67,fuss:{x:x,y:y+57,w:e-x,h:10},male:function(g){L.forEach(function(q){var S=STEINE[q.e.st]||STEINE[1];g.save();g.translate(Math.round(q.x-9-S.w/2)-x,q.y-S.h-y);S.male(g,q.e);g.restore()})}})}
// Übersicht (FERN): das Schweben ist dort kleiner als ein Bildpunkt, darum stehen die Geister einer Reihe zusammen in einem halb so großen Bild; die einzelnen ruhen
var FR=[];
function fernReihe(k,z){var L=GR.filter(function(q){var p=platz(q.e.nr);return p.kammer===k&&(p.platz/6|0)===z});if(!L.length)return;var r=rect('k'+(k+1)),x=r.x+40,y=r.y+REI[z]-84,w=424,h=96,c=U.leinwand(w/2,h/2),F0={x:x,y:y,neu:true};FR.push(F0);
 K.leben({id:'th-fern-'+k+'-'+z,rect:{x:x,y:y,w:w,h:h},fps:2,ebene:'sortiert',fy:r.y+REI[z]+8,male:function(g,t){if(!FERN)return;if(F0.neu){F0.neu=false;var m=c.getContext('2d');m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,w/2,h/2);m.imageSmoothingEnabled=true;L.forEach(function(q){m.setTransform(.5,0,0,.5,-x/2,-y/2);geistBild(m,q,0,6)})}g.drawImage(c,x,y+(Math.floor(t*2+k+z)%4===0?2:0),w,h)}})}
// Kleinstes ruht in der Übersicht: kein neues Einzelbild, kein Kasten zum Neumalen
function fernTakt(){K.lebendes().forEach(function(l){if(!/^th-(geist|augen|tropf|fliegen|dampf|grab)/.test(l.id))return;if(l.nah==null)l.nah=l.fps;l.fps=FERN?.1:l.nah})}
function graeberWeg(){AUFZ++;GR.forEach(function(q){if(q.b)zu(q.b.bild);q.b=null});GR=[]}
function neuAufbau(){if(U.offen()!=='totenhalle')return;U.zu({sofort:true});U.oeffne('totenhalle',{sofort:true})}
function etagen(){return Math.max(1,Math.ceil(zahl()/JE_ETAGE))}
function etage(n){if(n==null)return ETAGE;n=Math.max(0,Math.min(etagen()-1,n|0));if(n!==ETAGE){ETAGE=n;if(K)neuAufbau()}return ETAGE}
function geist(nr){for(var i=0;i<GR.length;i++)if(GR[i].e.nr===nr)return GR[i];return null}
function dreh(nr,seite){var q=geist(nr);if(!q)return false;q.dir=seite?1:0;kasten(q);FR.forEach(function(f){f.neu=true});K.neuZeichnen();return true}
function zuGrab(nr,zoom){if(nr<0||nr>=zahl())return false;etage(platz(nr).etage);if(!K)return false;var p=stelle(nr);K.fokus({x:p.x,y:p.y+10},zoom||2);return true}

// ══════ Karte des Toten ══════
function stil(){if(D.getElementById('thStil'))return;var s=D.createElement('style');s.id='thStil';s.textContent='#ludus4 .l4karte.thKarte{max-height:54%;overflow:auto;overscroll-behavior:contain}#ludus4 .thKopf{display:flex;gap:10px;align-items:flex-start}#ludus4 .thKopf canvas{flex:none;width:84px;height:112px;background:#12161d;border:2px solid #3b2a1e;image-rendering:pixelated}'+
 '#ludus4 .thKopf p{margin:4px 0}#ludus4 .thWerte{display:grid;grid-template-columns:auto 1fr;gap:1px 10px;margin:6px 0}#ludus4 .thWerte span{color:var(--tinte2)}#ludus4 .thKnoepfe{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#ludus4 .thKnoepfe:empty{display:none}';D.head.appendChild(s)}
// Werte auf der Karte: nur was im Eintrag steht; ohne Aussehen der graue Geist
function werte(e){var N=T('karte.werte'),k=e.kw||[],z=e.z||[],o=[];function a(n,v){if(v!=null&&v!=='')o.push([N[n],v])}a('kl',e.kl);a('kw1',k[0]);a('kw2',k[1]);a('kaempfe',z[0]);a('siege',z[1]);a('kills',z[2]);a('u',e.u||T('karte.unbekannt'));a('m',e.m);a('w',e.w);a('o',e.o);a('t',e.t);return o}
function aufschrift(e){var s=String(e.n)+'|'+(e.t|0)+'|'+String(e.k||''),h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h>>>=0;var L=GD&&GD.titel&&GD.titel[e.st]||[],I=GD&&GD.inschriften&&GD.inschriften[e.st]||[];return{titel:e.titel||(L.length?L[h%L.length]:''),spruch:e.spruch||(I.length?I[(h>>>8)%I.length]:'')}}
function karteZeigen(nr){var q=geist(nr),k=D.querySelector('#ludus4 .l4u .l4karte');if(!q||!k)return false;stil();var e=q.e,a=aufschrift(e);k.classList.add('thKarte');k.scrollTop=0;
 k.innerHTML='<button class="l4zu" aria-label="Close">×</button><div class="thKopf"><canvas width="42" height="56" aria-label="Ghost"></canvas><div><b>'+ESC(e.n)+'</b><br><span class="leise">'+ESC(a.titel)+(a.titel?' · ':'')+ESC(T('karte.stufe')[e.st]||'')+'</span>'+(a.spruch?'<p class="l4schild">“'+ESC(a.spruch)+'”</p>':'')+
  (e.muster?'<p class="l4tafel">'+ESC(T('muster.hinweis'))+'</p>':!e.a&&e.saat==null?'<p class="leise">“'+ESC(T('karte.grau'))+'”</p>':'')+'</div></div><div class="thZeilen"></div><div class="thWerte">'+werte(e).map(function(w){return'<span>'+ESC(w[0])+'</span><b>'+ESC(w[1])+'</b>'}).join('')+'</div><div class="thKnoepfe"></div>';
 k.hidden=false;k.dataset.id='th-geist-'+nr;
 var zl=k.querySelector('.thZeilen'),kn=k.querySelector('.thKnoepfe');KARTEN.forEach(function(s){try{(s.zeilen&&s.zeilen(e)||[]).forEach(function(z){var p=D.createElement('p');if(Array.isArray(z)){p.innerHTML='<span class="leise">'+ESC(z[0])+'</span> <b>'+ESC(z[1])+'</b>'}else p.textContent=z;zl.appendChild(p)});
   (s.knoepfe&&s.knoepfe(e)||[]).forEach(function(b){var x=D.createElement('button');x.type='button';x.className='knopf klein';x.textContent=b.text;x.onclick=function(){b.tu(e)};kn.appendChild(x)})}catch(x){if(root.console)console.warn('TH card '+s.id+':',x)}});
 var g=k.querySelector('canvas').getContext('2d');g.imageSmoothingEnabled=false;if(q.b)g.drawImage(q.b.bild,0,0,q.b.cw,q.b.ch,21-q.b.ax,54-q.b.ay,q.b.cw,q.b.ch);else g.drawImage(ersatz(),11,5);return true}
function karte(s){if(!s||!s.id)throw new Error('L4TOTE.karte: id fehlt');KARTEN=KARTEN.filter(function(k){return k.id!==s.id});KARTEN.push(s);return KARTEN.length}
if(root.addEventListener){root.addEventListener('ludus4u:tap',function(ev){var d=ev.detail||{};if(d.karte!=='totenhalle')return;var k=D.querySelector('#ludus4 .l4u .l4karte');if(k)k.classList.remove('thKarte');var m=/^th-geist-(\d+)$/.exec(d.id);if(!m)return;ev.preventDefault();var nr=+m[1],q=geist(nr);if(!q)return;
  var e2=new root.CustomEvent('at3:geist',{detail:{nr:nr},cancelable:true});root.dispatchEvent(e2);if(!e2.defaultPrevented&&karteZeigen(nr)){var c=K.kamera(),z=Math.max(c.z,1.5);K.fokus({x:q.x+6,y:q.y-16+c.ch*.24/z},z)}});
 root.addEventListener('ludus4u:zu',function(ev){if(ev.detail&&ev.detail.id==='totenhalle')frei()})}
function frei(){graeberWeg();RA=[];DU=[];FR=[];K=null;ERS=null}

// ══════ Ratten, Dunst, Tropfen, Fliegen ══════
// Bewegtes mit wanderndem Kasten: alter und neuer Platz gehören dazu, damit nichts stehen bleibt
function ruecke(l,x,y,w,h){var r=l.rect,a=l.p||(l.p=[x,y]),x0=Math.min(a[0],x),y0=Math.min(a[1],y);r.w=Math.max(a[0],x)-x0+w;r.h=Math.max(a[1],y)-y0+h;r.x=x0;r.y=y0;a[0]=x;a[1]=y;l._fi=-1}
var RA=[],DU=[],RB=null,RW=18,RH=12;
function rattenBild(){var c=U.leinwand(RW*6,RH*2),g=c.getContext('2d'),f,z;for(z=0;z<2;z++)for(f=0;f<6;f++){g.save();g.translate(f*RW+(z?RW:0),z*RH);if(z)g.scale(-1,1);var k='#3f3632',k2='#564a44',k3='#261f1c';
  if(f<4){var b=f&1;R(g,5,4-b,8,5,k);R(g,6,3-b,6,2,k2);R(g,11,4-b,4,4,k);R(g,14,6-b,2,2,k2);R(g,16,7-b,1,1,'#c98a80');R(g,11,2-b,2,2,'#8a6a60');R(g,14,5-b,1,1,'#0e0a08');R(g,[4,6,5,7][f],9-b,2,1+b,k3);R(g,[12,10,11,9][f],9-b,2,1+b,k3);[[4,7],[3,7],[2,6+(f>1?1:0)],[1,6+(f>1?1:0)],[0,5+b]].forEach(function(p){R(g,p[0],p[1]-b,1,1,'#9a7268')})}
  else{var n=f-4;R(g,5,4,6,7,k);R(g,6,3,4,4,k2);R(g,8,1-n+1,5,4,k);R(g,12,3-n+1,2,2,k2);R(g,14,4-n+1,1,1,'#c98a80');R(g,8,0-n+1,2,2,'#8a6a60');R(g,11,2-n+1,1,1,'#0e0a08');R(g,10,6,3,1,k3);R(g,5,10,7,1,k3);[[4,10],[3,10],[2,9],[1,9+n]].forEach(function(p){R(g,p[0],p[1],1,1,'#9a7268')})}g.restore()}return c}
// Wege: [x, y, Höhe über dem Boden, Pause in s]; Beute: 1 Finger mit Ring, 2 Käse, 3 Münze
function wege(){var s=rect('stairs'),a=rect('k1'),f=rect('family'),d=rect('digger'),c=rect('k4'),g=stelle(0),u=rect('down'),b=rect('k2');return[
 {p:[[a.x+430,a.y+84,0,2],[a.x+250,a.y+88,0,1],[a.x+120,a.y+84,0,3],[a.x+34,a.y+110,0,.5],[a.x+30,a.y+150,0,2]],v:74,beute:1},
 {p:[[g.x-9,a.y+REI[0]+3.1,59,9],[g.x-36,a.y+REI[0]+3.1,0,.2],[g.x-44,a.y+4,0,1],[a.x+16,a.y+4,0,4]],v:60},                                                   // sitzt auf dem Grabstein
 {p:[[s.x+110,s.y+5,0,1],[s.x+20,s.y+5,0,3],[s.x+20,s.y+150,0,1],[s.x+230,s.y+182,0,2]],v:82},
 {p:[[s.x+438,s.y+6,0,4],[s.x+250,s.y+6,0,.4],[s.x+250,s.y+90,0,2]],v:88,beute:3},
 {p:[[f.x+14,f.y+3,0,3],[f.x+52,f.y+64,0,1.5],[f.x+200,f.y+88,0,1],[f.x+420,f.y+84,0,2]],v:78},
 {p:[[d.x+436,d.y+5,0,2],[d.x+330,d.y+84,0,2],[d.x+210,d.y+80,0,4]],v:70,beute:2},
 {p:[[c.x+20,c.y+150,0,3],[c.x+240,c.y+176,0,.5],[c.x+436,c.y+150,0,2]],v:92},
 {p:[[b.x+20,b.y+176,0,2],[b.x+300,b.y+150,0,.3],[b.x+440,b.y+180,0,5]],v:86}]}
function rattenAn(n){RB=rattenBild();RA=[];wege().slice(0,n).forEach(function(w,i){var q={w:w,i:0,ri:1,warte:hs(i,1,81)*4,x:w.p[0][0],y:w.p[0][1],h:w.p[0][2],lauf:0,seite:0,nr:i};
  q.l=K.leben({id:'th-ratte-'+i,rect:{x:q.x-9,y:q.y-q.h-11,w:RW,h:RH},fps:30,ebene:'sortiert',fy:q.y,male:function(g){var sitz=q.warte>0,fr=sitz?4+(hs(uhr*2.4|0,i,82)>.6?1:0):Math.floor(q.lauf/5)&3,x=Math.round(q.x)-9,y=Math.round(q.y-q.h)-11;g.drawImage(RB,fr*RW,q.seite*RH,RW,RH,x,y,RW,RH);
    if(w.beute){var mx=q.seite?x+(sitz?3:0):x+(sitz?11:14),my=y+(sitz?5:7);if(w.beute===1){R(g,mx-1,my,6,2,'#c99a74');R(g,mx+(q.seite?0:4),my,1,1,'#efe4d0');R(g,mx+1,my-1,1,3,GOLD[0]);R(g,q.seite?mx+5:mx-1,my,1,2,'#8e2a1c')}else if(w.beute===2){R(g,mx,my-1,4,3,'#d9b24a');R(g,mx+1,my,1,1,'#8a6a20')}else R(g,mx,my,3,2,GOLD[0])}}});RA.push(q)})}
function rattenTakt(dt){for(var i=0;i<RA.length;i++){var q=RA[i],P=q.w.p;if(q.warte>0){q.warte-=dt;q.l.fps=4;if(q.warte>0)continue;q.l.fps=30;if(q.i+q.ri<0||q.i+q.ri>=P.length)q.ri=-q.ri}
  var z=P[q.i+q.ri],dx=z[0]-q.x,dy=z[1]-q.y,dh=z[2]-q.h,d=Math.hypot(dx,dy,dh),s=q.w.v*dt;if(d<=s){q.x=z[0];q.y=z[1];q.h=z[2];q.i+=q.ri;q.warte=z[3]*(.6+hs(uhr*10|0,i,83)*.9)+.01}else{q.x+=dx/d*s;q.y+=dy/d*s;q.h+=dh/d*s;q.lauf+=s;if(Math.abs(dx)>2)q.seite=dx<0?1:0}
  q.l.fy=q.y;ruecke(q.l,Math.round(q.x)-11,Math.round(q.y-q.h)-11,RW+4,RH)}}
function dunstAn(){var c=U.leinwand(230,44),g=c.getContext('2d');for(var j=0;j<16;j++){var x=30+hs(j,1,91)*170,y=12+hs(j,2,91)*22,r=10+hs(j,3,91)*12;for(var dy=-Math.round(r*.6);dy<=r*.6;dy+=2){var w=Math.round(r*1.7*Math.sqrt(Math.max(0,1-Math.pow(dy/(r*.6),2))));R(g,Math.round(x-w),Math.round(y+dy),2*w,2,'rgba(122,148,62,.045)')}}
 DU=[[rect('k1').x+150,rect('k1').y+128,6,90],[rect('digger').x+120,rect('digger').y+96,-5,110]].map(function(d,i){var q={x0:d[0],y:d[1],v:d[2],s:d[3],x:d[0]};q.l=K.leben({id:'th-dunst-'+i,rect:{x:d[0],y:d[1],w:230,h:44},fps:2,ebene:'oben',male:function(g2){g2.drawImage(c,q.x,q.y)}});return q})}
function dunstTakt(){for(var i=0;i<DU.length;i++){var q=DU[i],x=Math.round(q.x0+Math.sin(uhr*Math.abs(q.v)/q.s+i*2)*q.s);if(x!==q.x){q.x=x;ruecke(q.l,x,q.y,230,44)}}}
function tropfen(id,x,y0,fy,s,ziel){K.leben({id:'th-tropf-'+id,rect:{x:x-4,y:y0,w:9,h:fy-y0+2},fps:15,ebene:'sortiert',fy:fy+.4,male:function(g,t){if(FERN)return;var u=(t+s)%(2.6+s*.3);if(u<.9){if(u>.3)R(g,x,y0+(u*2|0),1,2,'#8fb0c8');return}var v=u-.9,y=y0+260*v*v;if(y<fy-ziel){R(g,x,Math.round(y),1,3,'#a9c8dc');return}var w=v-Math.sqrt((fy-ziel-y0)/260);if(w<.22){var q=1+(w*14|0);R(g,x-q,fy-ziel-q,1,1,'#a9c8dc');R(g,x+q,fy-ziel-q,1,1,'#a9c8dc')}}})}
function fliegen(id,x,y,fy,n){K.leben({id:'th-fliegen-'+id,rect:{x:x-16,y:y-11,w:33,h:23},fps:12,ebene:'sortiert',fy:fy,male:function(g,t){if(FERN)return;for(var i=0;i<n;i++)R(g,Math.round(x+Math.sin(t*(3.1+i*.7)+i*2)*13),Math.round(y+Math.cos(t*(4.3+i*.5)+i*3)*8),(t*12+i|0)&1?2:1,1,'#0d0b0a')}})}
function eimer(nr){var p=stelle(nr),z=T('eimer');ding(K,{id:'eimer',ort:'eimer',x:p.x-26,fy:p.y+16,w:56,h:44,tief:10,male:function(g){R(g,2,41,50,3,'rgba(0,0,0,.35)');R(g,18,0,38,30,'#2c2b28');R(g,19,0,36,29,STEIN[1]);R(g,19,0,36,1,STEIN[3]);zeilen(g,[z[0]],37,2,8,7,'#1b1a18');zeilen(g,z.slice(1),37,11,8,5,'#1b1a18');
  R(g,1,22,20,21,'#150d07');R(g,2,23,18,19,HOLZ[1]);R(g,2,23,4,19,HOLZ[0]);R(g,2,27,18,2,EISEN[1]);R(g,2,37,18,2,EISEN[1]);R(g,2,22,18,4,'#1c2a35');R(g,5,23,9,1,'#6f93a8')}});tropfen('eimer',p.x-15,rect('k1').y-66,p.y+16.5,.4,21)}

// ══════ Karte anmelden ══════
// Übersicht: von weitem trägt jeder Raum seinen Namen groß, nah verschwindet er (wie im Trainingsgelände)
function namenAn(){var an=false;IDS.forEach(function(id){if(id==='stairs')return;var r=rect(id),c=U.leinwand(10,10),px=34,t=T('ort.'+id).name,g=c.getContext('2d');g.font=px+'px '+SCHR;var z=umbruch(g,t,r.w-24),mx=0;z.forEach(function(q){mx=Math.max(mx,g.measureText(q).width)});var w=Math.ceil(mx)+10,h=z.length*36+4,x=Math.round(r.x+r.w/2-w/2),y=Math.round(r.y-(id==='family'||id==='digger'||/^k/.test(id)&&+id[1]<=AUF?12:-42)-h/2);c.width=w;c.height=h;g=c.getContext('2d');g.font=px+'px '+SCHR;g.textAlign='center';g.textBaseline='top';
  z.forEach(function(q,i){g.fillStyle='#0b0a08';for(var a=0;a<8;a++)g.fillText(q,w/2+Math.round(Math.cos(a*.785)*3),2+i*36+Math.round(Math.sin(a*.785)*3));g.fillStyle='#d9e0c0';g.fillText(q,w/2,2+i*36)});K.leben({id:'th-name-'+id,rect:{x:x,y:y,w:w,h:h},fps:.2,ebene:'oben',male:function(g){if(an)g.drawImage(c,x,y)}})});
 return function(){var n=K.kamera().z<.5;if(n!==an){an=FERN=n;fernTakt();K.neuZeichnen()}}}
var AUF=1,FERN=false;   // FERN: ganze Etage im Bild, dann ruht das Kleinste (Tropfen, Fliegen, Kerzenflammen, Dampf)
function anmelden(k){K=k;uhr=0;FERN=false;GR=[];FR=[];WD=[];DK=[];ERS=null;var liste=eintraege(ETAGE),r;AUF=PROBE&&PROBE.auf||offeneKammern(liste.length?liste[liste.length-1].nr%JE_ETAGE+1:0);
 B.gehkarte(K,G,[{x:TX0+18,y:rect('stairs').y-58,w:28,h:66}]);
 Object.keys(BOGEN).forEach(function(id){var o=rect(BOGEN[id]),y=o.y+o.h-10,h=rect(id).y+4-y;K.gehkarte.setze({x:BX-8,y:y,w:24,h:h},2);K.gehkarte.setze({x:BX+BW-16,y:y,w:24,h:h},2)});      // im Bogen nur die Mitte
 waende(K,AUF);for(var i=1;i<=5;i++)if(i>AUF)vernagelt(K,'k'+i,i);vernagelt(K,'down',6);dingeAn(K,AUF);
 r=rect('family');K.gehkarte.setze({x:r.x+64,y:r.y,w:r.w-64,h:70},2);K.gehkarte.setze({x:r.x+64,y:r.y+106,w:r.w-64,h:42},2);r=rect('digger');K.gehkarte.setze({x:r.x+340,y:r.y,w:104,h:56},2);K.gehkarte.setze({x:r.x+70,y:r.y+18,w:60,h:34},2);
 K.wegnetz(NETZ);liste.forEach(grabAn);for(i=0;i<AUF;i++){reiheAn(i,0);reiheAn(i,1);fernReihe(i,0);fernReihe(i,1)}if(liste.length<=8)eimer(8);
 tropfen('a',rect('stairs').x+330,rect('stairs').y-70,rect('stairs').y+124,1.2,0);tropfen('b',rect('digger').x+300,rect('digger').y-60,rect('digger').y+120,1.9,0);tropfen('c',rect('family').x+250,rect('family').y-60,rect('family').y+90,.7,0);
 fliegen('kessel',rect('digger').x+214,rect('digger').y+24,rect('digger').y+64.5,5);if(liste.length){var l=stelle(liste[liste.length-1].nr);fliegen('frisch',l.x-4,l.y+4,l.y+6,4)}fliegen('knochen',rect('digger').x+390,rect('digger').y+24,rect('digger').y+50,4);
 rattenAn(8);dunstAn();if(PROBE&&PROBE.fans)fansAn(PROBE.fans);var namen=namenAn(),seit=9;namen();bilderLaden();
 U.takt(function(dt){if(!K)return;uhr+=dt;seit+=dt;if(seit>.4){seit=0;namen()}rattenTakt(dt);dunstTakt();for(var i=0;i<FA.length;i++)FA[i](dt)})}
function karteAn(){var st=rect('stairs');U.karte({id:'totenhalle',ort:'hall-of-dead',name:T('karte'),sign:T('spruch'),w:KW,h:KH,zoom:.86,fokus:{x:rect('k1').x+rect('k1').w/2-18,y:st.y+30},farben:['#0a0a08','#1d1b16'],
 treppe:{rect:{x:TX0,y:st.y-80,w:TW,h:92},tuer:{x:TX0+TW/2,y:st.y+22},anker:{x:TX0+TW/2,y:st.y-96},text:T('treppe')},boden:bodenAn(),anmelden:anmelden})}
function lade(p){return root.fetch(BASIS+'../../'+p+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}

// ══════ Nur zum Messen (tools/th-halle.cjs): erfundene Tote, Platzhalter für die Fans aus TH9 ══════
var FA=[],ZEUG=[['gladius','scutum',['helm']],['spear',null,['helm','leftshoulder']],['axe','buckler',[]],['trident',null,['leftshoulder']],['mace','roundshield',['helm','chestplate']],['dagger',null,[]],['greatsword',null,['chestplate']],['club','smallshield',['rightarm']]],NAMEN=['Gaius','Titus','Varro','Brutus','Felix','Maximus','Otho','Cassius','Spurius','Nero','Quintus','Flavius'];
function erfunden(nr){return nr===0?muster()[0]:{nr:nr,n:NAMEN[nr%12]+' '+(nr+1),t:nr,u:'Bled out',st:[1,1,2,3,2,1,3,4,1,2,5,1][nr%12],schmuck:nr%5===0?1:0,kw:[200,240],z:[3,2,1],saat:1000+nr*37,zeug:ZEUG[nr%8]}}
function probe(o){PROBE=o||null;FA=[];if(!o){quelle(null);ETAGE=0;return 0}var n=o.tote|0;QUELLE={zahl:function(){return n},kurz:function(ab,m){var a=[];for(var i=ab;i<Math.min(n,ab+m);i++)a.push(erfunden(i));return a}};ETAGE=Math.max(0,Math.min(etagen()-1,o.etage|0));if(K)neuAufbau();return n}
function fansAn(n){var L=root.L4LEUTE&&root.L4LEUTE.liste?root.L4LEUTE.liste():[];FA=[];for(var i=0;i<n;i++)(function(i){var id=IDS[1+i%5],r=rect(id),y=r.y+152+(i*7)%26,w=L[i%Math.max(1,L.length)]||{},f=U.figur({id:'th-fan-'+i,name:w.name||'Fan',bild:w.id!=null?root.L4LEUTE.bild(w.id):null,x:r.x+40+i*23%360,fy:y}),x=f.x,ri=i&1?-1:1;
  FA.push(function(dt){x+=ri*(26+i%5*4)*dt;if(x>r.x+r.w-30)ri=-1;if(x<r.x+30)ri=1;f.x=Math.round(x);f.row=ri<0?1:0;f.col=Math.floor(Math.abs(x)/4.2)&7})})(i)}

root.L4TOTE={RAEUME:RAEUME,WAND:WAND,JE_ETAGE:JE_ETAGE,JE_KAMMER:JE_KAMMER,G:G,NETZ:NETZ,rect:rect,platz:platz,stelle:stelle,offeneKammern:offeneKammern,eintraege:eintraege,quelle:quelle,zahl:zahl,etagen:etagen,etage:etage,zuGrab:zuGrab,geist:geist,dreh:dreh,
 offen:function(){return U.offen()==='totenhalle'},karte:karte,karteZeigen:karteZeigen,stein:function(st,d){STEINE[st]=d},grube:grube,frage:frage,wunsch:wunsch,probe:probe,mess:M,
 speicher:function(){var b=0;GR.forEach(function(q){if(q.b)b+=q.b.bytes});return b},
 bereit:(root.fetch?Promise.all([lade('sprache/unten-tote-en.json'),lade('daten/totenhalle.json').catch(function(){return null})]).then(function(a){TX=a[0];GD=a[1];MUSTER=null;karteAn()}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('TH1 texts:',e)})};
})(typeof self!=='undefined'?self:this);
