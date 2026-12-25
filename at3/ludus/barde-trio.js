// WAS DIE DATEI TUT: Spielfeld 4.0, Phase BD „The Skeleton Crew“ (BARDE_FAHRPLAN.md, Schritt BD11): Gluttonius Hollow (G, Kessel „Second Helping“) und Dormius Rattlebone (D, Harfe
// „The Quiet Neighbor“) am Pfahl von Tullius, als Bild. self.L4BARDETRIO = {G, D, …}, reine Darstellung.
// · Plätze nachgemessen: Pfahl x 889, y 1489. G sitzt rechts davon auf x 914, y 1498 und schaut zur Straße, D lehnt rechts hinten am Pfahl auf x 904, y 1483. Frei bleiben Straße, Kessel des Händlers
//   (unter y 1505), Zeltdach (ab x 932) und die sechs Zuhörerplätze. Das zweite Schild, die höhere Stange und die Laterne am Schildende malt barde.js.
// · Figuren: Bildbögen barde-gluttonius.png und barde-dormius.png (tools/bd-trio-bild.cjs bogen, Kopf aus dem 1.0-Figurenzeichner), Lage von Schelle, Mund und Scheitel in barde-trio.json.
// · Es geht ihnen dreckig, aber komisch (Wunsch Thomas, 22.12.2026): normale Körper, nie Rippen, hohle Wangen, kahl geschorene Köpfe oder gestreifte Kleidung. G trägt ein Fass an Hosenträgern,
//   volle gepunktete Unterhosen und eine alte Kochmütze. Nur er hat die Hose voll, stinkt sichtbar und hat Fliegen. D ist nur schmutzig und trägt Nachthemd, Schlafmütze und löchrige Decke.
// · Feste Schnittstelle je Figur wie L4BARDE: ort, haltung(name, ms, art), mund(0…1), schlag(staerke), blase(text, ms, {breit, bei}), lage(), tippen (ersetzbar, BD14).
//   Haltungen: sitzen (Grundhaltung: G sitzt am Kessel, D lehnt am Pfahl), spielen, singen, schlafen, wecken, meckern. Ohne Dauer bleiben sitzen, spielen, singen und schlafen, wecken und meckern laufen einmal.
// · schlafen: art 'angelehnt' (G auf dem Kessel, D im Stehen), 'sitzend', 'umgesunken' (G auf dem Rücken, D über der Harfe); ohne art der Reihe nach. Vorher nickt er mit dem Instrument in der Hand ein
//   (1,4 s, auch mitten im Takt). Wer schläft, bekommt Atem, Schnarchblase und Zzz. schlag() weckt nicht, das macht haltung('wecken').
// · spielen und singen folgen schlag() und mund(); ohne sie schlagen sie im eigenen Takt (600 ms).
// · Solange sie niemand führt (60 s Ruhe), dösen, meckern und warten sie von selbst; gesungen und gespielt wird erst mit BD13. Singt Tullius, reden sie nicht dazwischen.
// · Leistung: je Figur ein drawImage; die Kette wird, sobald sie still liegt, einmal in ein kleines Bild gelegt, Blase und Zzz sind vorgezeichnet. Schläft er still, liegt ein ganzer Atemzug (18 Bilder) als Streifen bereit: ein drawImage für alles. Außer Sicht steht alles still.
// · Ersatzinstrumente auf einem Tuch vor Gluttonius, rechts neben dem Helm: Drehleier, Leier, Rahmentrommel, Knochenflöte (Klangstil barde/stil/spielleute.js). Ein Bild, nur neu gemalt, wenn etwas fehlt:
//   L4BARDETRIO.ersatz({drehleier:true, …}) nimmt weg, was gerade gespielt wird, ersatz() legt alles zurück.
// · BD20: L4BARDETRIO.spielt({T:'drehleier', G:'rahmentrommel', D:'floete'}) gibt ihnen die neuen Instrumente in die Hand und ruft ersatz() selbst auf, spielt() stellt alles zurück (barde-haende.js).
// · BD14: reisst(ms, Satz, Haltung, {breit, bei}) wie bei Tullius (barde.js): Er lässt sich mitten im Lied ohne Ton stören, was die Regie so lange verlangt, gilt erst danach; false = lässt sich nicht stören. gesicht() = Weltpunkt seines Gesichts im jetzigen Bild.
// Nichts im Spielstand. Notausschalter ?bd11=0 (dann auch der Pfahl wie in BD3), ?bd3=0, ?bd=0. Texte: sprache/barde-trio-en.json.
(function(root){
'use strict';
var AUSSEHEN={G:{name:'Gluttonius Hollow',age:38,braue:'#6b4a2c',ap:{skin:'#cf9f78',shade:'#94694c',hair:'#9a6a35',style:0,beard:0,cloth:'#75694c',voice:1}},
 D:{name:'Dormius Rattlebone',age:58,braue:'#a39b87',ap:{skin:'#cdaa8c',shade:'#927262',hair:'#8b8474',style:3,beard:0,cloth:'#6f6757',voice:1}}};
var RING={x:889,y:1468},GLIED=3.4,ARTEN=['angelehnt','sitzend','umgesunken'],DAUER={sitzen:0,spielen:0,singen:0,schlafen:0,wecken:2400,meckern:4800},NICK=1400;
var ORT={G:{x:914,y:1498},D:{x:904,y:1483}},GLIEDER={G:17,D:11};
function mundBild(v){return v<.15?0:v<.55?1:2}
// Bild einer Haltung nach u ms: [Reihe im Bogen, Bild]; m Mundbild, s Schlagbild 0–3, art Schlafart; reine Rechnung, schreibt in E
function bildVon(n,u,D,m,s,art,E){if(!(u>0))u=0;E[0]=n;E[1]=0;
 if(n==='sitzen')E[1]=u%5100>4960?4:Math.floor(u/620)%4;
 else if(n==='spielen')E[1]=s;
 else if(n==='singen')E[1]=s*3+m;
 else if(n==='schlafen'){if(u<NICK){E[0]='nicken';E[1]=u<350?0:u<700?1:u<1000?2:1}else{E[0]=art;E[1]=[0,1,2,1][Math.floor((u-NICK)/900)%4]}}
 else if(n==='wecken'){var p=D?u/D:1;E[1]=p<.4?Math.floor(u/110)%2:p<.72?2:3}
 else if(n==='meckern'){var i=Math.floor(u/800)%2;E[1]=i*2+(m?1:0)}
 return E}
if(typeof module!=='undefined'&&module.exports){module.exports={AUSSEHEN:AUSSEHEN,ORT:ORT,RING:RING,DAUER:DAUER,ARTEN:ARTEN,NICK:NICK,GLIEDER:GLIEDER,GLIED:GLIED,bildVon:bildVon,mundBild:mundBild};return}
var L4=root.L4,LOC=root.location&&root.location.search||'';if(!L4||!L4.MV||/[?&](bd|bd3|bd11)=0(?![0-9])/.test(LOC))return;
var D=root.document,SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',Q=V?'?v='+V:'',O='#22150c';
var ZEIT=null,NACHT=null,TX=null,DATEN=null,KB=null,ZB=null,MB=null,SB=[],REDET=-1e9,MESS={bereit:false,fehler:'',bytes:0};
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function nacht(){if(NACHT!=null)return NACHT;var G=root.L4GEB;return!!(G&&G.nacht&&G.nacht())}
var zn=(Math.random()*1e6)|1;function zf(){zn=(zn*16807)%2147483647;return zn/2147483647}      // nur Darstellung, kein Spielzufall
function tulliusSingt(){var A=root.AT3AUFTRITT,B=root.L4BARDE;return!!(A&&A.lage&&A.lage()||B&&B.lage&&B.lage().haltung==='singen')}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function bild(w,h,s,f){var c=L4._leinwand(w*s,h*s),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.scale(s,s);f(g);return c}
// Kettenglieder: Reihe 0 rostig und grau (G), Reihe 1 blank, weil er sich nie bewegt (D); je vier Richtungen, flach und hochkant
function gliederMalen(){return bild(40,10,2,function(g){for(var r=0;r<2;r++)for(var q=0;q<4;q++)for(var a=0;a<2;a++){g.save();g.translate((q*2+a)*5+2.5,r*5+2.5);g.rotate([0,Math.PI/2,Math.PI/4,-Math.PI/4][q]);var h=r?'#f1efe6':'#a5a298',d=r?'#b4b6b2':'#6f6a5e';
 if(a){R(g,-2.4,-.8,4.8,1.6,'#1b1815');R(g,-2,-.4,4,.8,h)}else{R(g,-2.4,-1.5,4.8,3,'#1b1815');R(g,-2,-1.1,4,2.2,d);R(g,-2,-1.1,4,.8,h);R(g,-1,-.5,2,1,'#1b1815')}g.restore()}})}
function zMalen(){var Z=[0,0,5,3,1,1,2,2,1,1,3,1,0,4,5];return bild(8,8,3,function(g){for(var o=0;o<2;o++)for(var i=0;i<Z.length;i+=3){var e=o?0:.6;R(g,1+Z[i]-e,1+Z[i+1]-e,Z[i+2]+2*e,1+2*e,o?'#f3ead0':O)}})}
function miefMalen(){return bild(8,16,2,function(g){[['#8f9a3a',.95]].forEach(function(c){g.strokeStyle=c[0];g.lineWidth=c[1];g.lineCap='round';g.beginPath();for(var i=0;i<=14;i++)g[i?'lineTo':'moveTo'](4+Math.sin(i*.8)*1.5,1+i);g.stroke()})})}
function blaseMalen(r){return bild(14,14,2,function(g){g.beginPath();g.arc(7,7,r,0,7);g.fillStyle='rgba(214,236,240,.55)';g.fill();g.lineWidth=.8;g.strokeStyle='#4d6b78';g.stroke();g.beginPath();g.arc(7,7,r*.62,3.5,4.6);g.strokeStyle='#ffffff';g.lineWidth=.9;g.stroke()})}

// Tuch mit den Ersatzinstrumenten, flach vor Gluttonius neben dem Helm, 32 × 17 Weltpunkte. weg = was gerade gespielt wird
var TUCH={x:881,y:1500,w:32,h:17,fy:1515};
function ersatzMalen(weg,nur){if(OHNE21)weg=Object.assign({},weg,{dudelsack:1,maultrommel:1,fidel:1});return bild(TUCH.w,TUCH.h,2,function(g){var i,a;
 function rund(x,y,r,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,r,ry,0,0,7);g.fill()}
 function strich(p,b,c){g.strokeStyle=c;g.lineWidth=b;g.lineCap='round';g.lineJoin='round';g.beginPath();for(var j=0;j<p.length;j+=2)g[j?'lineTo':'moveTo'](p[j],p[j+1]);g.stroke()}
 // Zerlumptes Tuch mit Flicken und ausgefransten Rändern
 if(!nur){[[2,8,28,7,O],[2.6,8.6,26.8,5.8,'#6d3a34'],[3.4,9,24,1,'#85493f'],[20,12,4,2,'#8a7a52']].forEach(function(r){R(g,r[0],r[1],r[2],r[3],r[4])});for(i=0;i<9;i++)R(g,2.5+i*3.1,14.4,1.4,1+(i*5%3)*.6,i%2?'#6d3a34':'#57302b')}
 // BD21, hinten in der Mitte: Dudelsack aus einer Schweineblase, schlaff, mit zwei Brummern und Ringelschwanz
 if(!weg.dudelsack){strich([18.4,3.4,23,.9],2.4,O);strich([18.4,3.4,23,.9],1.1,'#a0713f');strich([17.6,2.6,20.8,.7],2.2,O);strich([17.6,2.6,20.8,.7],1,'#7a5230');rund(15.4,4,5,3.2,O);rund(15.4,4,4.3,2.5,'#c98f84');rund(14.8,3.4,3.2,1.5,'#dba99a');rund(14.2,2.9,1.3,.6,'#f0cdbc');R(g,16,3.4,1.8,1.5,'#8a7a52');strich([11.2,3.8,10.4,3,11,2.2],.9,'#dba99a')}
 // Leier, liegt links: zwei Arme, Joch, vier Saiten, Schallkasten
 if(!weg.leier){strich([4,9,2.4,5,3.4,1.8],2.4,O);strich([9,9,10.6,5,9.6,1.8],2.4,O);strich([2,2,11,2],2.4,O);strich([4,9,2.4,5,3.4,1.8],1.1,'#c08a4a');strich([9,9,10.6,5,9.6,1.8],1.1,'#a87238');strich([2,2,11,2],1.1,'#d9aa62');for(i=0;i<4;i++)R(g,4.4+i*1.35,2.4,.5,7,'#efe6cc');rund(6.5,9.6,4.6,2.8,O);rund(6.5,9.6,3.8,2,'#8a5a2c');R(g,5,9,3,.6,'#e9dcb4')}
 // Rahmentrommel lehnt rechts hinten, Fell nach vorn
 if(!weg.rahmentrommel){rund(26.5,6.4,5.2,5.8,O);rund(26.5,6.4,4.6,5.1,'#a8713a');rund(26.7,6.6,3.6,4.1,'#e6d5ae');rund(27.2,7.6,1.8,2,'#d2bb8c');for(i=0;i<7;i++){a=i*.9+.3;R(g,26.1+Math.cos(a)*4.1,6+Math.sin(a)*4.6,.7,.7,'#3a2512')}}
 // Drehleier in der Mitte: Bauch, Rad, Tasten, Kurbel
 if(!weg.drehleier){strich([11.6,8.6,9.6,8.6,9.6,5.8],1.8,O);rund(15.4,8.4,5.4,3.2,O);R(g,18.6,6.4,7,4,O);rund(15.4,8.4,4.6,2.4,'#9c4a24');rund(15,7.8,3.6,1.3,'#c26a35');R(g,18.6,7.2,6.2,2.4,'#b98448');for(i=0;i<4;i++)R(g,19.4+i*1.4,6.4,.7,1.3,i%2?'#e9dcb4':'#3a2512');rund(13.6,8.2,1.2,1.9,O);rund(13.6,8.2,.6,1.3,'#dcc79a');R(g,13,7.9,11.6,.4,'#efe6cc');strich([11.6,8.6,9.6,8.6,9.6,5.8],.8,'#b9b4a4');rund(9.6,5.6,1,1,'#6e4a28')}
 // BD21, vorn links die Fidel mit ihrer einen Saite, vorn rechts die Maultrommel
 if(!weg.fidel){strich([5.4,13.4,10.6,11.2],2.4,O);rund(3.9,13.9,3.2,2.3,O);strich([5.4,13.4,10.6,11.2],1.1,'#a0713f');rund(3.9,13.9,2.5,1.6,'#9c5a2c');rund(3.6,13.6,1.6,.9,'#bf7a3c');strich([2.4,14.4,10.4,11.2],.4,'#efe6cc');R(g,10,10,1.2,1,'#d8cba0')}
 if(!weg.maultrommel){strich([25.6,13.2,28,13,29.4,12.2,30.6,13.3,29.4,14.6,28,14,25.6,13.9],1.9,O);strich([25.6,13.2,28,13,29.4,12.2,30.6,13.3,29.4,14.6,28,14,25.6,13.9],.8,'#c3c9c4');strich([30.4,13.4,25.2,13.5],.5,'#d8ac3c')}
 // Knochenflöte vorn quer
 if(!weg.floete){strich([12,13.6,24,12.2],2.6,O);strich([12,13.6,24,12.2],1.4,'#efe8d2');rund(11.8,13.6,1.4,1.4,O);rund(11.8,13.6,.8,.8,'#efe8d2');for(i=0;i<4;i++)R(g,15+i*1.9,12.9-i*.22,.6,.6,'#3a2512')}
})}
var ERSATZ=null,WEG='',EINZELN={},INSTR=['drehleier','leier','rahmentrommel','floete','dudelsack','maultrommel','fidel'],OHNE21=/[?&]bd21=0(?![0-9])/.test(root.location&&root.location.search||'');
function ersatzBild(n){return EINZELN[n]||(EINZELN[n]=ersatzMalen(INSTR.reduce(function(o,k){o[k]=k!==n;return o},{}),true))}      // ein Instrument allein, gleicher Ausschnitt wie das Tuch
// Von außen heißt ersatz({drehleier:true, …}) dasselbe wie spielt(…): wer das Instrument vom Tuch nimmt, hat es auch in der Hand (BD20). Nur ohne barde-haende.js ändert sich allein das Tuch
function ersatzAussen(w){var H=root.L4BARDEHAENDE;if(!H||!ERSATZ)return ersatz(w);H.ausTuch(w);return true}
function spielt(w){var H=root.L4BARDEHAENDE,o={};if(H)return H.spielt(w);for(var k in w||{})o[w[k]]=true;ersatz(o);return Promise.resolve(false)}
function ersatz(w){w=w||{};var k=INSTR.filter(function(n){return w[n]}).join();if(!ERSATZ)return false;if(k!==WEG){WEG=k;ERSATZ.img=ersatzMalen(w);ERSATZ._zi=null;ERSATZ._zq=null;L4.neuStelle('bd11-ersatz');L4.neuStelle({x:TUCH.x,y:TUCH.y,w:TUCH.w,h:TUCH.h})}return true}
function Figur(wer){var ort=ORT[wer],N=GLIEDER[wer],rx=RING.x-ort.x,ry=RING.y-ort.y,vorn=wer==='G',I=this;
 this.wer=wer;this.ort=ort;this.mess={bilder:0,ms:0,max:0};this.bogen=null;
 var Z={n:'sitzen',t:0,d:0},E=['sitzen',0],ART=0,HA=null,SZENE=null,SB_=null,TIEFER=0,MUND=0,MT=-1e9,ST=-1e9,SA=600,HAND=0,TAKT=0,AUSSEN=-1e9,NAECHST=0,SPRICHT=-1e9,LETZT={};
 // ── Kette ── Seilrechnung wie bei Tullius; der Boden steigt zum Pfahl hin an
 var KX=new Float32Array(N),KY=new Float32Array(N),AX=new Float32Array(N),AY=new Float32Array(N),KT=0,RUHE=0,STOSS=0,KBILD=null,KOX=0,KOY=0,FERTIG=false,BO=new Float32Array(N);
 for(var b=0;b<N;b++){var bu=b/(N-1);BO[b]=vorn?Math.min(2,-7+bu*22)+(b%3)*.4:Math.min(1,3-bu*2)+(b%3)*.3}
 function neu(ax,ay){for(var i=0;i<N;i++){var u=i/(N-1);KX[i]=AX[i]=rx+(ax-rx)*u;KY[i]=AY[i]=Math.min(BO[i],ry+(ay-ry)*u+Math.sin(u*3.14)*16)}RUHE=0;FERTIG=false}
 function schritt(ax,ay){var e=N-1,i,k,dx,dy,d,z,weit=0;if(Math.abs(KX[e]-ax)>.01||Math.abs(KY[e]-ay)>.01||STOSS){RUHE=0;FERTIG=false}else if(RUHE>12)return;
  for(i=1;i<e;i++){dx=KX[i]-AX[i];dy=KY[i]-AY[i];weit=Math.max(weit,Math.abs(dx),Math.abs(dy));AX[i]=KX[i];AY[i]=KY[i];dx=Math.max(-1.4,Math.min(1.4,dx));dy=Math.max(-1.4,Math.min(1.4,dy));KX[i]+=dx*(KY[i]>=BO[i]+TIEFER*i/e-.1?.5:.95);KY[i]+=dy*.95+.17;if(STOSS&&i>e-5)KY[i]-=STOSS*(i-e+5)*.3}STOSS=0;RUHE=weit<.2?RUHE+1:0;
  for(k=0;k<14;k++){var zug=0;KX[0]=rx;KY[0]=ry;KX[e]=ax;KY[e]=ay;for(i=0;i<e;i++){dx=KX[i+1]-KX[i];dy=KY[i+1]-KY[i];d=Math.sqrt(dx*dx+dy*dy)||1;if(d<=GLIED)continue;if(d-GLIED>zug)zug=d-GLIED;z=(d-GLIED)/d*.5;if(i){KX[i]+=dx*z;KY[i]+=dy*z}if(i+1<e){KX[i+1]-=dx*z;KY[i+1]-=dy*z}}
   for(i=1;i<e;i++){z=BO[i]+TIEFER*i/e;if(KY[i]>z)KY[i]=z}if(zug<.02)break}
  KX[0]=rx;KY[0]=ry;KX[e]=ax;KY[e]=ay}
 function glieder(g,x,y){for(var i=0;i<N-1;i++){var dx=KX[i+1]-KX[i],dy=KY[i+1]-KY[i],q=Math.abs(dx)>1.6*Math.abs(dy)?0:Math.abs(dy)>1.6*Math.abs(dx)?1:dx*dy>0?2:3;g.drawImage(KB,(q*2+(i&1))*10,vorn?0:10,10,10,x+(KX[i]+KX[i+1])/2-2.5,y+(KY[i]+KY[i+1])/2-2.5,5,5)}}
 function kette(g,t,ax,ay){var i,n;if(!KT||t<KT||t-KT>1500){if(!KT||t<KT)neu(ax,ay);for(i=0;i<60;i++)schritt(ax,ay);KT=t}else{n=Math.min(4,Math.floor((t-KT)/16.7));if(n){for(i=0;i<n;i++)schritt(ax,ay);KT=t-Math.min(16,(t-KT)-n*16.7)}}
  if(RUHE<=12){glieder(g,ort.x,ort.y);return}
  if(!FERTIG){var x0=1e9,y0=1e9;for(i=0;i<N;i++){x0=Math.min(x0,KX[i]);y0=Math.min(y0,KY[i])}KOX=Math.floor(x0)-4;KOY=Math.floor(y0)-4;if(!KBILD)KBILD=L4._leinwand(96,96);var k=KBILD.getContext('2d');k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,96,96);k.imageSmoothingEnabled=false;k.setTransform(2,0,0,2,0,0);glieder(k,-KOX,-KOY);FERTIG=true}
  g.drawImage(KBILD,ort.x+KOX,ort.y+KOY,48,48)}
 this.kette=function(){var s=0;for(var i=1;i<N;i++)s+=Math.hypot(KX[i]-KX[i-1],KY[i]-KY[i-1]);return{laenge:s,max:(N-1)*GLIED,x:Array.from(KX),y:Array.from(KY),boden:Array.from(BO),ruht:RUHE>12}};
 // ── Haltung, Mund, Schlag ──
 function grund(){return nacht()?'schlafen':'sitzen'}
 function setze(n,d,art){var t=jetzt(),i=ARTEN.indexOf(art),weiter=n==='schlafen'&&Z.n==='schlafen'&&(i<0||i===ART);if(weiter){Z.d=d>0?t-Z.t+d:0;return}
  if(n==='schlafen')ART=i>=0?i:(ART+1)%3;if(n!==Z.n)STOSS=.6;var schon=n==='schlafen'&&Z.n==='schlafen';Z.n=n;Z.t=schon?t-NICK:t;Z.d=d==null?DAUER[n]:Math.max(0,+d||0);if(schon&&Z.d)Z.d+=NICK;TAKT=t;L4.neuZeichnen()}
 var RISS=0,RN='sitzen',RD=0,RA=null;
 this.reisst=function(ms,s,h,o){var t=jetzt(),A=root.AT3AUFTRITT,l=A&&A.lage&&A.lage();if(!I.bogen||RISS||SZENE||nacht()||l&&l.ton)return false;RN=Z.n;RD=0;RA=null;ms=Math.max(2200,ms||5200);AUSSEN=t;MUND=0;setze(h&&DAUER.hasOwnProperty(h)?h:'meckern',ms);if(s)sage(s,ms-150,o);RISS=t+ms;return true};
 function rissEnde(t){if(t<RISS&&t>RISS-60000)return;RISS=0;AUSSEN=t;setze(RN,RD||null,RA)}
 this.gesicht=function(){var p=(SB_||HA||DATEN[wer]).p[bildNr()];return{x:ort.x+p.mund[0],y:ort.y+p.mund[1]-3}};
 this.haltung=function(n,d,art){if(!DAUER.hasOwnProperty(n))return false;AUSSEN=jetzt();if(RISS){RN=n;RD=d||0;RA=art;return true}setze(n,d,art);return true};
 this.mund=function(v){if(RISS)return;AUSSEN=MT=jetzt();MUND=Math.max(0,Math.min(1,+v||0))};
 var RUHIG=false;this.ruhig=function(an){RUHIG=!!an};      // BD9: Lied ohne Instrumente, die Hände ruhen
 this.schlag=function(s){if(RISS||RUHIG)return;var t=jetzt(),a=t-ST;AUSSEN=t;if(a>220&&a<1600)SA=a;ST=t;HAND^=1;if(Z.n==='spielen'||Z.n==='singen')STOSS=Math.max(STOSS,vorn?.25*(s==null?.6:Math.max(0,Math.min(1,+s||0))):0)};
 function spruch(k){var L=TX&&TX[wer][k];if(!L||!L.length)return'';var i=Math.floor(zf()*(L.length-1));if(LETZT[k]!=null&&i>=LETZT[k])i++;LETZT[k]=i;return L[i]}
 function wo(){return vorn?{x:ort.x+5,y:ort.y-40}:{x:ort.x,y:ort.y-64}}      // die Blase von G geht nach rechts über das Zelt, sonst verdeckt sie die Gesichter der beiden anderen
 function sage(s,ms,o){if(!s||!L4.zeige)return false;var t=jetzt();SPRICHT=t+ms*.8;REDET=t+ms;return L4.zeige(wo(),s,{ms:ms,breit:o&&o.breit||(vorn?88:128),bei:o&&o.bei||(vorn?.1:.5),ton:o&&o.ton})}
 this.blase=function(s,ms,o){AUSSEN=jetzt();if(RISS)return false;if(!s){SPRICHT=-1e9;return L4.zeige?L4.zeige(wo(),null):false}return sage(s,ms||2800,o)};
 this.tippen=function(){var n=Z.n==='schlafen'?'schlafen':'sitzen';sage(spruch(n),3200);return true};      // BD14 ersetzt das durch die Karte
 // Zeitvertreib, nur wenn sie niemand führt: gut die Hälfte der Zeit schläft er
 function selbst(t){if(t-AUSSEN<60000){NAECHST=0;return}if(!NAECHST||NAECHST<t-20000){NAECHST=t+(vorn?6000:3000)+zf()*9000;return}if(t<NAECHST||Z.d)return;var still=t<REDET||tulliusSingt(),n=Z.n;
  NAECHST=t+15000+zf()*22000;if(nacht()){if(n!=='schlafen')setze('schlafen');else if(!still&&zf()<.2)sage(spruch('schlafen'),3200);return}
  if(n==='schlafen'){if(zf()<.4){setze('wecken');if(!still)sage(spruch('wecken'),2800)}else if(!still&&zf()<.4)sage(spruch('schlafen'),3000);return}
  if(zf()<.62){setze('schlafen');return}if(!still){if(zf()<.5){setze('meckern');sage(spruch('meckern'),4000)}else sage(spruch('sitzen'),3400)}}
 function mundJetzt(t,n){if(t-MT<700)return MUND;if(n==='singen')return[.9,.3,.7,0,.8,.4,0,.6][Math.floor(t/150)%8];if(t<SPRICHT)return[.7,0,.4,.8,0,.5][Math.floor(t/120)%6];return 0}
 function schlagJetzt(t){if(RUHIG)return 0;var a=t-ST,h=HAND,p=SA;if(a>2200){p=600;a=(t-TAKT)%600;h=Math.floor((t-TAKT)/600)&1}return a<Math.min(170,p*.4)?h*2+1:(h^1)*2}      // getroffen, dann holt die andere Hand aus
 this.szene=function(f){SZENE=f||null;SB_=null};      // Lied mit eigener Szene (barde-vogel.js): f(E, Mundbild) setzt E und gibt es zurück oder null, siehe barde.js. Mit eigenem Bogen (barde-bowlblues.js, barde-sausagetango.js) gibt f ihn zurück: {bogen, col, p, …}, dazu dx, dy (steht neben seinem Platz) und boden (so viel tiefer liegt die Kette an seinem Fuß)
 this.haende=function(h){HA=h||null;SART=-1};      // BD20: Bogen mit dem neuen Instrument, null = gewohnt
 function bildNr(){var k=(SB_||HA||DATEN).col[E[0]];return k[0]+Math.min(k[1]-1,E[1])}
 function figurMalen(g,x,y){var d=SB_||HA||DATEN[wer],s=DATEN.sk,i=bildNr(),w=d.cw,h=d.ch,sp=SB_&&SB_.spalten||DATEN.spalten;L4.zelle(g,SB_?SB_.bogen:HA?HA.bogen:I.bogen,(i%sp)*w*s,Math.floor(i/sp)*h*s,w*s,h*s,x-d.ax,y-d.ay,w,h)}
 // Gestank steigt vom Hosenboden auf, fünf Fliegen kreisen, nur bei G, eine Runde alle 3,6 s
 function fliegen(g,x,y,u,p){if(!vorn)return;for(var i=0;i<2;i++){var v=(u+i/2)%1;g.globalAlpha=v<.2?v*3.5:(1-v)*.87;g.drawImage(MB,x+2+i*7,y-22-v*20,8,16)}g.globalAlpha=1;
  for(var j=0;j<5;j++){var w=(u*(1+j%3)+j/3)*6.2832,fx=x+p.h[0]+Math.cos(w)*(11+j%3*2),fy=y+(j>2?-10:p.h[1]+7)+Math.sin(w*(j===1?1:2)+j)*(5+j%3*2),a=j&1?1:0;g.fillStyle='#1b1815';g.fillRect(fx,fy,1.5,1);g.fillStyle='#dfe6e4';g.fillRect(fx-.5+a,fy-.5-(Math.floor(u*36+j)&1)*.5,1,.5)}}
 // Schnarchblase: wächst mit dem Atem und platzt; dazu zwei Z
 function schnarchen(g,x,y,u,p){var q=u<.62?Math.floor(u/.62*SB.length):-1,li=vorn?-1:1;if(q>=0)g.drawImage(SB[q],x+p.mund[0]-7+li*4,y+p.mund[1]-8,14,14);
  for(var j=0;j<2;j++){var v=(u+j/2)%1,a=v<.15?v/.15:v>.7?(1-v)/.3:1,z=6+v*5;g.globalAlpha=Math.max(0,a);g.drawImage(ZB,x+p.h[0]+li*(2+v*8)-z/2+Math.sin(v*7)*1.5,y+p.h[1]-3-v*16-z/2,z,z)}g.globalAlpha=1}
 var SF=18,SX=vorn?38:20,SY=vorn?62:90,SW=vorn?66:60,SH=SY+6,SBILD=[],SART=-1,SDA=0;
 this.lage=function(){return{haltung:Z.n,reihe:E[0],bild:E[1],art:Z.n==='schlafen'?ARTEN[ART]:null,nacht:nacht()}};
 this.male=function(g){if(!I.bogen)return;var t0=root.performance.now(),t=jetzt(),n;if(RISS)rissEnde(t);n=Z.n;
  if(Z.d&&t-Z.t>=Z.d||t<Z.t)setze(grund(),0);else if(!Z.d&&(n==='sitzen'||n==='schlafen')&&t-AUSSEN>=60000&&nacht()&&n!=='schlafen')setze('schlafen',0);
  selbst(t);n=Z.n;bildVon(n,t-Z.t,Z.d,mundBild(mundJetzt(t,n)),n==='spielen'||n==='singen'?schlagJetzt(t):0,ARTEN[ART],E);
  var gr=root.L4BARDEHAENDE?root.L4BARDEHAENDE.griff(wer,t):null;if(gr!=null&&HA){E[0]='greifen';E[1]=gr}else gr=null;
  SB_=null;if(SZENE&&gr==null&&n!=='schlafen'){SB_=SZENE(E,mundBild(mundJetzt(t,n)));if(!SB_||!SB_.bogen)SB_=null}
  var DX=SB_&&SB_.dx||0,DY=SB_&&SB_.dy||0;TIEFER=SB_&&SB_.boden||0;
  var p=(SB_||HA||DATEN[wer]).p[bildNr()],tief=gr==null&&n==='schlafen'&&t-Z.t>NICK,u=tief?((t-Z.t-NICK)%3600)/3600:0;
  if(tief&&RUHE>12&&Math.abs(KX[N-1]-p.k[0])<.01&&Math.abs(KY[N-1]-p.k[1])<.01){      // liegt alles still: ein Atemzug als fertiger Streifen, jedes Bild wird beim ersten Mal gemalt und dann nur noch gezeigt
   var f=Math.floor(u*SF),sb=SBILD[f]||(SBILD[f]=L4._leinwand(SW*2,SH*2));      // MF1: je Atembild eine kleine Leinwand statt eines Streifens, der ganz festgehalten wird
   if(SART!==ART){SART=ART;SDA=0}
   if(!(SDA>>f&1)){var k=sb.getContext('2d');k.clearRect(0,0,SW*2,SH*2);k.save();k.imageSmoothingEnabled=false;k.setTransform(2,0,0,2,SX*2,SY*2);k.beginPath();k.rect(-SX,-SY,SW,SH);k.clip();figurMalen(k,0,0);glieder(k,0,0);schnarchen(k,0,0,f/SF,p);fliegen(k,0,0,f/SF,p);k.restore();SDA|=1<<f}
   g.drawImage(sb,0,0,SW*2,SH*2,ort.x-SX,ort.y-SY,SW,SH)}
  else{figurMalen(g,ort.x+DX,ort.y+DY);kette(g,t,p.k[0]+DX,p.k[1]+DY);if(tief)schnarchen(g,ort.x,ort.y,u,p);fliegen(g,ort.x,ort.y,tief?u:t%3600/3600,p)}
  t0=root.performance.now()-t0;var M=I.mess;M.bilder++;M.ms+=(t0-M.ms)/Math.min(M.bilder,120);if(t0>M.max)M.max=t0};
 this.start=function(){setze(grund(),0);AUSSEN=-1e9}}

var G=new Figur('G'),DO=new Figur('D');
function aufstellen(){KB=gliederMalen();ZB=zMalen();MB=miefMalen();SB=[1,1.6,2.3,3,3.7,4.3].map(blaseMalen);
 [[G,'bd11-gluttonius',30,48,14,34],[DO,'bd11-dormius',34,76,9,58]].forEach(function(a){var f=a[0];L4.figur({id:a[1],name:AUSSEHEN[f.wer].name,x:f.ort.x,y:f.ort.y,fy:f.ort.y,bw:a[2],bh:a[3],unten:6,tw:a[4],th:a[5],male:f.male,tippen:function(){return f.tippen()}});f.start()});
 L4.gehkarte.setze({x:893,y:1476,w:38,h:26},2);
 ERSATZ=L4.bild({id:'bd11-ersatz',x:TUCH.x,y:TUCH.y,w:TUCH.w,h:TUCH.h,fy:TUCH.fy,img:ersatzMalen({})});
 MESS.bytes=(G.bogen.width*G.bogen.height+DO.bogen.width*DO.bogen.height+2*96*96+(66*68+60*96)*4*18+80*20+24*24+6*28*28+4*TUCH.w*TUCH.h)*4;MESS.bereit=true}
var API=root.L4BARDETRIO={AUSSEHEN:AUSSEHEN,ARTEN:ARTEN,G:G,D:DO,ersatz:ersatzAussen,_tuch:ersatz,ersatzBild:ersatzBild,spielt:spielt,TUCH:TUCH,jetzt:jetzt,texte:function(){return TX},mess:MESS,_zeit:function(t){ZEIT=t;return ZEIT},_nacht:function(v){NACHT=v==null?null:!!v;return NACHT}};
function json(u){return root.fetch(u+Q).then(function(r){if(!r.ok)throw Error(u+' '+r.status);return r.json()})}
function blatt(n){return new Promise(function(ok,nein){var im=new root.Image();im.onload=function(){var c=L4._leinwand(im.width,im.height);c.getContext('2d').drawImage(im,0,0);ok(c)};im.onerror=function(){nein(Error(n))};im.src=BASIS+n+Q})}
API.bereit=Promise.all([json(BASIS+'../sprache/barde-trio-en.json'),json(BASIS+'barde-trio.json'),blatt('barde-gluttonius.png'),blatt('barde-dormius.png')])
 .then(function(a){TX=a[0];DATEN=a[1];G.bogen=a[2];DO.bogen=a[3];aufstellen();return true}).catch(function(e){MESS.fehler=String(e&&e.message||e);if(root.console)console.warn('BD11 Trio:',e);return false});
})(typeof self!=='undefined'?self:this);
