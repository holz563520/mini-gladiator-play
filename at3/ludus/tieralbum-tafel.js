// WAS DIE DATEI TUT: Die Sammeltafel „Cage 'Em All“ vor dem Beastrium und das Klappzahlenschild auf seinem Dach (AT3 Schritt CE3, BESTIENTAFEL_FAHRPLAN.md). self.L4BEASTTAFEL, geladen von geb-beastrium.js.
// · Schild: drei Klappzahlen und %, darunter ein Satz. Steht auf dem First über der Dachbeule, kippt und hüpft mit ihr, rattert bei einem neuen Haken hoch und bei einem verlorenen herunter
//   (erst wenn man hinsieht: außerhalb des Bilds wartet die Zahl).
// · Tafel: je Klasse ein Feld mit Zettel, je Haken ein Kreidestrich in echter Zahl, je offenem Haken ein blasser Punkt. Neu gemalt wird nur, wenn sich die Zahlen ändern. Bewegt: ein Zettel, nachts die Laterne.
// · Zahlen nur aus dem Tieralbum (tieralbum.js): glaDaten({album:1|2}) und Meldung at3:tieralbum. Eine neue Klasse bekommt von selbst ein Feld (Name aus der Textdatei, sonst ihre Kennung).
// · Antippen: eigener Ort beast-tafel mit eigener Fläche, die Tür bleibt beim Haus. Öffnet die Liste L4ALBUM (CE4); fehlt sie oder lädt sie noch, die Namenskarte mit den Zahlen.
// · Kosten: ein festes Bild und drei bewegte Teile, je Bild nur drawImage. Nichts im Spielstand, kein Spielzufall. Notausschalter ?ce=0, ?ce3=0 (auch ohne Album: ?ce1=0). ?ce3platz=2 zeigt den zweiten Platz.
// Test tests/at3-ce3.cjs (mit Bildern und Messung).
(function(root){
'use strict';
var L4=root.L4,G=root.L4GEB,Q=root.location&&root.location.search||'';if(!L4||!G||!G.werk||root.L4BEASTTAFEL||/[?&]ce[13]?=0(?![0-9])/.test(Q))return;
var D=root.document,SK=D.currentScript&&D.currentScript.src||'',V=(SK.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var w=G.werk,R=w.R,al=w.al,oval=w.oval,linie=w.linie,klein=w.klein,brett=w.brett,shade=w.shade,hs=w.hs,O=w.O,KREIDE='#e6e0d0',ROT='#c0392b',PAPIER='#e9dcb6',SCHIEFER='#2b332f';
// Plätze: Schild links oben (x, y), Pfosten auf dem First; Tafel links oben, Fußlinie. 1 = Empfehlung, 2 = Vergleich (?ce3platz=2)
var PLATZ=[{sx:985,sy:371,beule:true,tx:1026,ty:601},{sx:1108,sy:371,beule:false,tx:872,ty:448}][/[?&]ce3platz=2(?![0-9])/.test(Q)?1:0];
var SB=80,SH=28,PO=[19,59],TB=86,TH=64,FUSS=5,SX=PLATZ.sx,SY=PLATZ.sy,TX0=PLATZ.tx,TY0=PLATZ.ty,FY=TY0+TH+FUSS,LX=TX0+TB+3;
var BILD={x:TX0-8,y:TY0-2,w:TB+24,h:TH+FUSS+5},ORT='beast-tafel';
var H=null,TX=null,Z={prozent:0,hat:0,alle:0,klassen:[]},da=false,ist=0,soll=0,von=0,start=0,wenigerBis=0,bild=null,sblatt=null,sKey='',PROBE=null,mess={gemalt:0,schild:0,fragen:0};
function jetzt(){return root.performance.now()/1000}
function T(k,o){var s=TX&&TX[k]!=null?String(TX[k]):'';return o?s.replace(/\{(\w+)\}/g,function(a,n){return o[n]!=null?o[n]:a}):s}
// Kleinschrift mit %, das der Schrift aus markt.js fehlt (3 breit)
var PZ=['101','001','010','100','101'];
function teile(s){return String(s).split(/(%)/).filter(Boolean)}
function breit(s){return teile(s).reduce(function(a,t){return a+(t==='%'?3:w.kleinB(t))+1},-1)}
function schrift(g,s,x,y,c,mitte){if(mitte)x=Math.round(x-breit(s)/2);teile(s).forEach(function(t){if(t==='%'){PZ.forEach(function(z,j){for(var i=0;i<3;i++)if(z[i]==='1')R(g,x+i,y+j,1,1,c)});x+=4}else{klein(g,t,x,y,c,'left');x+=w.kleinB(t)+1}})}
function mal(g,s,x,y,n,c){g.save();g.translate(x,y);g.scale(n,n);schrift(g,s,0,0,c);g.restore()}

// ══════ Klappzahlen ══════
function ziffern(n){var s=String(n);while(s.length<3)s=' '+s;return s.split('')}
function kachel(g,x,y,neu,alt){R(g,x,y,12,17,'#0c0a09');R(g,x+1,y+1,10,15,'#1f1c1a');R(g,x+1,y+1,10,1,'#3b3632');
 [[neu,y,8],[alt,y+8,9]].forEach(function(p){if(p[0]===' ')return;g.save();g.beginPath();g.rect(x,p[1],12,p[2]);g.clip();mal(g,p[0],x+Math.round((12-breit(p[0])*3)/2),y+1,3,'#f6e7b4');g.restore()});
 R(g,x+1,y+8,10,1,neu===alt?'#0c0a09':'#fff6d8');R(g,x-1,y+7,1,3,'#8a8f90');R(g,x+12,y+7,1,3,'#8a8f90')}
// Schild in eigenen Punkten: neu und alt sind die Zahlen vor und nach dem halben Umklappen
function schildMalen(g,neu,alt,satz){var i,a=ziffern(neu),b=ziffern(alt);
 PO.forEach(function(x,k){R(g,x-1,SH-2,5,8,O);R(g,x,SH-2,3,7,'#6b4a2c');R(g,x,SH-2,1,7,'#94683e');R(g,x-3,SH+4,9,3,O);R(g,x-2,SH+4,7,2,'#55565c');R(g,x-1+k*4,SH+4,1,1,'#c9cfcc')});
 R(g,0,0,SB,SH,O);R(g,1,1,SB-2,SH-2,'#7a2a38');R(g,1,1,SB-2,1,'#c96a80');R(g,1,SH-2,SB-2,1,'#4a121c');
 for(i=0;i<9;i++)R(g,3+hs(i*3)*(SB-10),2+hs(i*7)*(SH-5),2+hs(i)*4,1,i&1?'#8d3444':'#642030');
 for(i=0;i<3;i++)kachel(g,3+i*13,2,a[i],b[i]);mal(g,'%',43,3,3,'#f6e7b4');
 for(i=0;i<20;i+=3)R(g,57+i,4,1,9,i===9?'#4a121c':'#c9cfcc');R(g,56,3,21,1,'#c9cfcc');R(g,56,12,21,1,'#8a8f90');linie(g,66,5,68,11,'#c9cfcc',1);      // kleiner Käfig, ein Stab ist verbogen
 schrift(g,T('schild'),67,14,'#f6e7b4',true);
 R(g,2,SH-8,SB-4,6,PAPIER);R(g,2,SH-8,SB-4,1,'#f8efd2');schrift(g,satz,SB/2,SH-7,satz===T('weniger')||satz===T('null')?'#9a2a1c':'#3a2414',true)}
function satz(n){return wenigerBis>jetzt()?T('weniger'):n<=0?T('null'):n>=100?T('voll'):T('frei',{n:100-n})}
function backe(neu,alt){var s=satz(neu),k=neu+'|'+alt+'|'+s;if(k===sKey)return;sKey=k;mess.schild++;var g=sblatt.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,sblatt.width,sblatt.height);schildMalen(g,neu,alt,s)}
// Rattern: je Schritt ein Umklappen, zusammen höchstens drei Sekunden
function rattern(){if(ist===soll){start=0;return false}var u=jetzt();if(!start){start=u;von=ist}var n=Math.abs(soll-von),d=Math.min(.22,3/n),k=(u-start)/d,s=soll>von?1:-1,v=von+s*Math.min(n,Math.floor(k));
 if(k>=n){ist=soll;start=0;backe(ist,ist);return false}ist=v;var halb=k-Math.floor(k)>.45;backe(halb?v+s:v,v);return true}
// Wie hoch der First an einem Pfosten gerade steht; nach dem Zurückfallen federt das Schild nach
function hub(t){var B=root.L4BEASTHAUS;if(!PLATZ.beule||!B||!B.hub)return[0,0];return PO.map(function(x,i){var b=B.beule(t),h=B.hub(SX+x+1,t)*1.3;if(b.nach>0&&b.nach<.7&&b.k===i)h+=3*Math.exp(-5*b.nach)*Math.abs(Math.sin(b.nach*16));return Math.min(5,h)})}
// In der Übersicht steht das Schild still (das Hüpfen wäre dort zwei Bildpunkte groß), nur eine neue Zahl rattert
function schildTeil(g,t){var r=rattern(),nah=L4.kamera().z>=G.NAH||g.getTransform().a/(root.devicePixelRatio||1)>=G.NAH,h=nah?hub(t):[0,0],a=Math.round(h[0]),b=Math.round(h[1]),z=r?Math.floor(jetzt()*16)&1:0,p=this_.p||(this_.p=teil('schild'));if(!r)backe(ist,ist);
 if(p){var q=root.L4BEASTHAUS&&PLATZ.beule?root.L4BEASTHAUS.beule(t):null,ruht=!q||q.nach>.8&&q.nach<4.2,f=r?nah?14:8:nah?ruht?1.5:12:.2;if(p.fps!==f)p.fps=f}
 if(a===b){g.drawImage(sblatt,SX,SY-a-z);return}
 for(var x=0;x<SB;x+=8){var y=Math.max(-3,Math.min(7,Math.round(a+(b-a)*(x+4-PO[0])/(PO[1]-PO[0]))));g.drawImage(sblatt,x,0,8,SH+8,SX+x,SY-y-z,8,SH+8)}}
var this_={p:null};
function teil(id){var L=G.teile();for(var i=0;i<L.length;i++)if(L[i].id==='gb4-'+id)return L[i];return null}

// ══════ Tafel ══════
var NAMEN=20,JE=5,REIHE=Math.floor((TB-6-NAMEN)/9)*JE,ENG={b:9,z:5,r:REIHE,je:1};                                  // Zettelspalte, Striche je Bündel, Striche je Reihe
function zettel(g,x,y,s,c){var b=breit(s)+4;R(g,x-1,y-1,b+2,9,'#1c130b');R(g,x,y,b,7,PAPIER);R(g,x,y,b,1,'#f8efd2');schrift(g,s,x+2,y+1,c||'#3a2414');R(g,x+b/2,y-1,1,2,'#c0392b');return b}
function striche(g,x,y,hat,alle,saat){var E=ENG,n=Math.ceil(Math.max(hat,alle)/E.je);hat=hat>=alle?n:Math.min(n-1,Math.ceil(hat/E.je));for(var i=0;i<n;i++){var r=Math.floor(i/E.r),q=i%E.r,bu=Math.floor(q/JE),k=q%JE,X=x+bu*E.b,Y=y+r*E.z;
  if(i>=hat){if(k<4)R(g,X+k*2,Y+3,1,1,'#56625b');else R(g,X+3,Y+1,1,1,'#56625b');continue}
  var c=hs(i*7+saat)>.88?ROT:shade(KREIDE,.86+.16*hs(i+saat));if(k<4)R(g,X+k*2,Y+(hs(i*3+saat)>.7?1:0),1,hs(i*5+saat)>.75?3:4,c);else linie(g,X-1,Y+3,X+7,Y,c,1)}}
function hoehen(L){return L.map(function(k){return Math.max(1,Math.ceil(Math.max(k.hat,k.alle)/ENG.je/ENG.r))*ENG.z+(k.alle>ENG.r*ENG.je?1:2)})}
// CE7: Wächst die Liste (neue Rassen), rücken die Striche zusammen, bis alle Felder auf das Brett passen; erst ganz zuletzt steht ein Strich für mehrere Haken
function einpassen(L){var frei=TH-2-14-(L.length-1),N=TB-6-NAMEN,S=[[9,5,1],[8,5,1],[8,4,1]],i;for(i=2;i<40;i++)S.push([8,4,i]);
 for(i=0;i<S.length;i++){ENG={b:S[i][0],z:S[i][1],r:Math.floor(N/S[i][0])*JE,je:S[i][2]};var h=hoehen(L);if(h.reduce(function(a,b){return a+b},0)<=frei)return h}return hoehen(L)}
function felder(){var L=Z.klassen.length?Z.klassen:['wolf','baer','katze','rind','hund'].map(function(id){return{id:id,hat:0,alle:0}}),h=einpassen(L),y=TY0+14,o=[];
 for(var i=0;i<L.length;i++){o.push({k:L[i],y:y,h:h[i]});y+=h[i]+1}return o}
function tafelMalen(g){var x=TX0,y=TY0,i,F=felder(),e=F[F.length-1].y+F[F.length-1].h,S=Math.max(TH,e-y+2);      // der Laufweg geht links unten vorbei: Tafel bleibt rechts und über ihm
 al(g,.32,function(){oval(g,x+TB/2,FY,TB/2+2,3,'#1d160c')});
 [x+20,x+TB-22].forEach(function(p,k){R(g,p-1,y+TH-3,6,FUSS+4,O);R(g,p,y+TH-3,4,FUSS+3,'#6b4a2c');R(g,p,y+TH-3,1,FUSS+3,'#94683e');R(g,p-2,FY-1,8,2,k?'#4c5a34':'#5b6a3c')});
 var B=['#7a5a34','#86643c','#6e5030','#8f6b42','#775530'],yy=y+12;                      // Bretter, ungleich lang, zwei Flicken
 for(i=0;yy<y+S;i++){var hh=Math.min(8+(hs(i*3)*4|0),y+S-yy);if(hh<4)hh=4;var l=(hs(i*5)*3|0),r=(hs(i*7)*3|0);brett(g,x+l,yy,TB-l-r,hh,B[i%5],i*11+3);yy+=hh}
 F.forEach(function(f,n){al(g,.9,function(){R(g,x+3,f.y,TB-6,f.h,SCHIEFER)});R(g,x+3,f.y,TB-6,1,'#1a201d');for(var j=0;j<3;j++)R(g,x+24+hs(n*9+j)*50,f.y+1+hs(n+j*5)*(f.h-3),6,1,'#36403b')});
 brett(g,x-4,y,TB+8,13,'#a8322a',5);var t=T('titel');mal(g,t,Math.round(x+TB/2-breit(t)),y+2,2,'#3a0d0a');mal(g,t,Math.round(x+TB/2-breit(t))-1,y+1,2,'#f6e7b4');
 F.forEach(function(f,n){striche(g,x+4+NAMEN,f.y+1,f.k.hat,f.k.alle,n*31+5);
  var s=T(f.k.id)||String(f.k.id).toUpperCase().slice(0,4),b=zettel(g,x+1+(n&1),f.y+Math.floor((f.h-7)/2),f.k.id==='hund'?s+' ':s);
  if(f.k.id==='hund'){var ex=x+1+(n&1)+b,ey=f.y+Math.floor((f.h-7)/2);[[0,5,3],[-4,7,2],[1,1,2]].forEach(function(q){oval(g,ex+q[0],ey+q[1],q[2],q[2],SCHIEFER)});R(g,ex-4,ey+4,1,1,'#fff6d8');R(g,ex-6,ey+5,1,1,'#fff6d8')}});      // angebissen
 var W=F[0],bz=F[1];if(W&&W.k.alle<=20)flatter(g,0);if(bz&&bz.k.alle<=25)zettel(g,x+TB-16,bz.y+1,T('zettel2'),'#9a2a1c');
 linie(g,x-3,y+6,x-4,y+10,'#cdb27a',1);for(i=0;i<30;i++)R(g,x-4+Math.round(Math.sin(i*.2)),y+10+i,1,1,i&1?'#cdb27a':'#8f7a4c');      // Schnur für die Kreide: abgebissen
 [[-2,41],[-1,40],[1,40],[2,41]].forEach(function(q,k){R(g,x-4+q[0],y+q[1],1,2-(k&1),'#e6d29a')});R(g,x-5,y+39,3,1,'#a8281e');
 var ex=x+TB-1,ey=FY-9;R(g,ex-1,ey-1,15,12,O);for(i=0;i<10;i++)R(g,ex+(i>6?1:0),ey+i,13-(i>6?2:0),1,shade('#7d929b',1.1-i*.03));R(g,ex,ey,13,1,'#38262a');R(g,ex+1,ey+2,1,6,'#b9ccd2');
 [[2,4],[5,5],[8,3]].forEach(function(q,k){R(g,ex+q[0]-1,ey-q[1]-1,4,q[1]+1,O);R(g,ex+q[0],ey-q[1],2,q[1],k===1?'#d86a5a':KREIDE)});
 R(g,x+TB+2,y+3,9,3,O);R(g,x+TB+2,y+4,8,1,'#6a6c74');R(g,x+TB+7,y+6,1,3,'#8a8f90');laterne(g,false)}
function laterne(g,an){var x=LX,y=TY0+9;R(g,x,y,9,13,O);R(g,x+1,y+1,7,2,'#55565c');R(g,x+1,y+10,7,2,'#55565c');R(g,x+1,y+3,7,7,an?'#ffb84e':'#5d6a68');R(g,x+3,y+4,3,5,an?'#fff0b8':'#8fa09c');R(g,x+4,y+3,1,7,an?'#e08a30':'#3a4442')}
function flatterOrt(){return{x:TX0+TB-32,y:TY0+14,w:32,h:12}}
function flatter(g,k){var r=flatterOrt(),s=T('zettel1'),b=breit(s)+4,x=r.x,y=r.y+1;R(g,x-1,y-1,b+2,2,'#1c130b');                  // k 0 ruht, 1 und 2 der untere Rand hebt sich
 for(var j=0;j<8;j++){var v=k&&j>3?(j-3)*k/3:0;R(g,x-1+v,y+j-(k===2&&j>5?1:0),b+2,1,'#1c130b')}
 for(j=0;j<7;j++){v=k&&j>3?Math.round((j-3)*k/3):0;R(g,x+v,y+j-(k===2&&j>5?1:0),b,1,k&&j>4?'#d2c295':PAPIER)}schrift(g,s,x+2,y+1,'#9a2a1c');R(g,x+b/2,y-1,1,2,'#c0392b')}
function neuMalen(){if(!bild||!bild.img)return;mess.gemalt++;var g=bild.img.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,BILD.w,BILD.h);g.translate(-BILD.x,-BILD.y);tafelMalen(g);karteText();if(L4.neuStelle)L4.neuStelle(BILD)}

// ══════ Zahlen aus dem Album ══════
function setzen(d,sofort){if(!d)return;Z={prozent:d.prozent|0,hat:d.hat|0,alle:d.alle|0,klassen:d.klassen||Z.klassen};soll=Z.prozent;if(sofort||!da){ist=soll;start=0}else if(start){start=0}da=true;neuMalen()}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.glaDaten?k:null}
var FRAGT=false,NOCH=false,LEER=0;                                                  // LEER: Antworten ohne Album (noch kein eigener Platz), dann seltener fragen
function holen(){var k=kern();if(!k||PROBE)return Promise.resolve();if(FRAGT){NOCH=true;return Promise.resolve()}FRAGT=true;mess.fragen++;
 return k.glaDaten({album:1}).then(function(d){FRAGT=false;if(d&&d.klassen&&!PROBE)setzen(d);else if(!da)LEER++;if(NOCH){NOCH=false;return holen()}},function(){FRAGT=false;NOCH=false})}
function gemeldet(e){var m=e&&e.detail;if(!m||PROBE)return;if(m.weg&&m.weg.length&&!(m.neu&&m.neu.length))wenigerBis=jetzt()+20;else if(m.neu&&m.neu.length)wenigerBis=0;holen()}
// Bis zur ersten Antwort alle zwei Sekunden, danach selten und nur im Blick: ein geladener Spielstand meldet nichts
function blick(){var k=kern(),c=L4.kamera(),nah=(!L4.laeuft||L4.laeuft())&&c.cw&&BILD.x<c.x+c.cw/c.z/2&&BILD.x+BILD.w>c.x-c.cw/c.z/2&&SY<c.y+c.ch/c.z/2&&FY>c.y-c.ch/c.z/2;
 if(k&&!PROBE){if(!da)holen();else if(nah)k.glaDaten({album:2}).then(function(d){if(d&&(d.hat!==Z.hat||d.alle!==Z.alle))holen()},function(){})}root.setTimeout(blick,da||LEER>4?9000:2000)}

// ══════ Antippen ══════
function karteText(){var o=L4.ortVon(ORT);if(o)o.tafel=T('karte',{n:Z.prozent,frei:100-Z.prozent,hat:Z.hat,alle:Z.alle})}
function tippen(){var P=root.L4TIPPEN;if(P)P.leuchten(ORT);var A=root.L4ALBUM;if(A&&A.bereit()){L4.karteZu();return A.auf()}if(!(P&&P.karte(ORT)))L4.karte(ORT)}

// Texte gleich beim Laden holen, dann steht die Tafel mit dem Haus da
var LADT=Promise.all([root.fetch(SK.replace(/[^/?#]*([?#].*)?$/,'')+'../sprache/tieralbum-tafel-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}),
 D.fonts&&D.fonts.load?D.fonts.load('10px "AT3 Text"').catch(function(){}):null]).then(function(r){TX=r[0]},function(x){if(root.console)console.error('L4GEB: tieralbum-tafel',x)});

// ══════ Aufbau ══════ gerufen von geb-beastrium.js, wenn das Haus fertig gemalt ist
function bau(h){if(H)return;H=h;function weiter(){h.bau(function*(){sblatt=h.blatt(SB,SH+8);backe(ist,ist);yield;var c=h.blatt(BILD.w,BILD.h);c.getContext('2d').imageSmoothingEnabled=false;
   bild={id:'gb4-tafel',ort:ORT,x:BILD.x,y:BILD.y,w:BILD.w,h:BILD.h,fy:FY,fuss:{x:TX0-2,y:FY-8,w:TB+22,h:8},ebene:'sortiert',zuschnitt:true,img:c};L4.bild(bild);L4.gehkarte.setze({x:TX0-2,y:FY-8,w:TB+22,h:8},2);
   L4.ort({id:ORT,name:T('name'),sub:T('unter'),sign:T('spruch'),platzhalter:false,beweglich:true,offen:true,rect:{x:TX0-6,y:TY0,w:TB+18,h:FY-TY0+4},anker:{x:TX0+TB/2,y:TY0},tuer:{x:TX0+TB/2,y:FY+10},tippen:tippen});neuMalen()});
  h.bau(function(){var f=[1,2].map(function(k){var r=flatterOrt(),c=h.blatt(r.w,r.h),g=c.getContext('2d');g.translate(-r.x,-r.y);R(g,r.x,r.y+1,r.w-3,r.h-4,SCHIEFER);flatter(g,k);return c}),lat=h.blatt(9,13),g=lat.getContext('2d');g.translate(-LX,-(TY0+9));laterne(g,true);
   h.teil({id:'schild',gross:true,rang:0,fps:12,rect:{x:SX,y:SY-9,w:SB,h:SH+21},male:schildTeil});
   h.teil({id:'zettel',rang:2,fps:7,rect:flatterOrt(),fy:FY+.01,male:function(q,t){var u=t%6.3,r=flatterOrt(),p=this_.z||(this_.z=teil('zettel')),an=u<1.7||u>5.6;if(p&&p.fps!==(an?7:2))p.fps=an?7:2;if(!Z.klassen.length||Z.klassen[0].alle>20||u>1.7)return;var k=[1,2,1,0,2,1][Math.floor(u*7)%6];if(k)q.drawImage(f[k-1],r.x,r.y)}});
   h.teil({id:'laterne',rang:2,fps:5,rect:{x:LX-28,y:TY0-14,w:66,h:62},fy:FY+.02,male:function(q,t){if(!h.nacht())return;var p=.85+.15*Math.sin(t*7+Math.sin(t*3)),x=LX+4,y=TY0+16;al(q,.09*p,function(){oval(q,x,y,30,28,'#ffb050')});al(q,.12*p,function(){oval(q,x,y,18,17,'#ffc060')});q.drawImage(lat,LX,TY0+9)}});
   if(root.addEventListener)root.addEventListener('at3:tieralbum',gemeldet);blick()})}
 if(TX)weiter();else LADT.then(function(){if(TX)weiter()})}
// probe(d, rattern): feste Zahlen für Tests und Bilder; probe(null) wieder das echte Album
function probe(d,rattert){PROBE=d;if(d)setzen(d,!rattert);else{da=false;holen()}}
root.L4BEASTTAFEL={bau:bau,ORT:ORT,SCHILD:{x:SX,y:SY,w:SB,h:SH},TAFEL:{x:TX0,y:TY0,w:TB,h:TH},FY:FY,REIHE:REIHE,probe:probe,holen:holen,breit:breit,tippen:tippen,fertig:function(){return!!teil('laterne')},
 zahl:function(){return{ist:ist,soll:soll,hat:Z.hat,alle:Z.alle,satz:TX?satz(ist):''}},weniger:function(s){wenigerBis=s?jetzt()+s:0},felder:felder,hub:hub,mess:mess};
})(typeof self!=='undefined'?self:this);
