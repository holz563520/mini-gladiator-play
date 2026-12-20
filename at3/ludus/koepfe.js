// WAS DIE DATEI TUT: Der Stand mit der Leine (MARKT_FAHRPLAN.md, Schritt MV13b): self.L4KOEPFE. Sechster Stand „Headquarters“ zwischen The Stranger und Fenced Goods (L4MARKT.staende 'heads').
// · Leine: zwei Seile unter einem kleinen Schindeldach, je sechs Plätze, höchstens zwölf echte Köpfe aus MV13a (KERN.koepfe, die wertvollsten; frische hängen tropfend am rechten Rand der unteren
//   Leine). Jeder Kopf ist der Schrumpfkopf seines Kämpfers (Kampfkern schrumpfbild aus AT3KOEPFE.figur: Gesicht, Haut, Haar, Bart wie im Leben, ledrig, Augen und Lippen zugenäht, Haar zu lang).
//   Der Rest liegt im Korb „Assorted“ (Haarfarben der echten Köpfe). Ohne Köpfe: leere Leine mit Wäscheklammern und dem Schild „Coming Soon. Ask Your Gladiators.“
// · Leben: Köpfe pendeln an ihrer Klammer, drehen sich langsam (sechs Drehbilder) und schauen weg, wenn jemand vorbeigeht; frische tropfen in eine Schüssel. Der Händler Crinitus (echte 1.0-Figur,
//   Haltung kaemmen im Kampfkern) geht hinter der Theke zu einem Kopf, kämmt ihm das lange Haar, fragt ihn nach seiner Meinung, der Kopf dreht sich weg. Rauch aus dem Trockenofen zieht durch die Leine.
// · Antippen: ein Kopf öffnet die Karte des Kriegers (KERN.kopf): Wert und woraus er sich ergibt, Kämpfer, Gesicht und Kopf nebeneinander, wer er war, seine Geschichte aus echten Daten und ein
//   trockener Schlusssatz. Eigene Köpfe: „He was family. How much?“ (Befehl kopfVerkauf). Der Stand öffnet die Liste aller Köpfe und das Verkaufsbuch (at3:koepfe, log). Gerechnet wird hier nichts.
// · Leistung: Stand, Theke, Boden vorgezeichnet; je Kopf ein kleiner Streifen (einmal, im Kampfkern gemalt), je Bild ein drawImage je Kopf; Rauch und Tropfen höchstens 20 lose Teile; außerhalb
//   des Bildausschnitts und weit herausgezoomt steht alles still. Fragen an den Weltkern nur, solange der Markt im Bild ist.
// Nichts im Spielstand. Notausschalter ?mv13b=0 (auch ?mv=0, ?mv13a=0): Datei wird nicht geladen, der Platz bleibt frei. Werkzeug tools/mv13b-koepfe.cjs.
(function(root){
'use strict';
var G0=root.L4MARKT,WZ=G0&&G0.werk,L4=root.L4,D=root.document;if(!L4||!WZ||!WZ.MV4||!D)return;
var Q=root.location&&root.location.search||'';if(/[?&]mv(13[ab]?)?=0(?![0-9])/.test(Q))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var R=WZ.R,al=WZ.al,oval=WZ.oval,linie=WZ.linie,leinwand=WZ.leinwand,brett=WZ.brett,pfosten=WZ.pfosten,seil=WZ.seil,schild=WZ.schild,zettel=WZ.zettel,schatten=WZ.schatten,hs=WZ.hs,ih=WZ.ih,
 noise=WZ.noise,shade=WZ.shade,O=WZ.O,sperre=WZ.sperre,pend=WZ.pend,klein=G0.klein,kleinB=G0.kleinB,TAU=Math.PI*2,FY=WZ.FY,TT=FY-27;
var E={bereit:false,figuren:false,fehler:'',bytes:0,schrittMax:0,n:0,summe:0,koepfe:0,bilder:0,ms:0},TX=null,TAG=12000;
var jetzt=function(){return root.performance.now()};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:'';return w&&typeof s==='string'?s.replace(/\{(\w+)\}/g,function(m,n){return w[n]!=null?w[n]:m}):s}
function blatt(w,h){E.bytes+=w*h*4;return leinwand(w,h)}

// ══════ Lage (Weltkoordinaten) ══════
var X0=1126,X1=1324,XM=1225,PL=1136,PR=1314,SEIL=[{y:FY-161,sag:5,x0:1150,dx:29},{y:FY-113,sag:5,x0:1157,dx:28.8}],S=.3,KW=Math.round(80*S),KH=Math.round(132*S),
 HX0=1176,HX1=1300,HY=FY-30,PLAETZE=12;
function seilY(r,x){var L=SEIL[r];return L.y+L.sag*Math.sin(Math.PI*Math.max(0,Math.min(1,(x-PL)/(PR-PL))))}
function platz(i){var r=i<6?0:1,L=SEIL[r],x=Math.round(L.x0+(i%6)*L.dx);return{r:r,x:x,y:Math.round(seilY(r,x))+2}}

// ══════ Boden: festgetreten, Haarbüschel vom Kämmen, alte Tropfspur unter der Schüssel, Klammer verloren ══════
L4.bodenMaler({id:'mv13b-boden',z:2,male:function(g,x,y,w,h){if(y>1640||y+h<1490||x>X1+20||x+w<X0-20)return;var i,a,r;
 for(var yy=1518;yy<1592;yy++)for(var xx=X0+4;xx<X1-4;xx++){var u=(xx-XM)/82,v=(yy-1556)/30,d=u*u+v*v;if(d>1.12)continue;var n=noise(xx*.08+41,yy*.12);if(ih(xx,yy)<(1.12-d)*(.25+n*.75)*.6)R(g,xx,yy,1,1,n>.55?'rgba(86,60,32,.5)':'rgba(116,84,48,.42)')}
 for(i=0;i<46;i++){a=hs(i*3+5)*TAU;r=Math.sqrt(hs(i*7+1));var hx=XM+Math.cos(a)*r*60,hy=1566+Math.sin(a)*r*8;linie(g,hx,hy,hx+2+hs(i)*3,hy-1+hs(i*5)*2,['#2e2a33','#6d4930','#d3b76e','#943f27','#201c1b'][i%5],1)}      // Haare
 for(i=0;i<30;i++){R(g,1270+hs(i)*14,1561+hs(i*3)*5,1,1,'rgba(60,24,16,.55)')}oval(g,1276,1563,7,2,'rgba(70,30,20,.35)');                                                   // alte Tropfspur
 R(g,1192,1570,5,2,'#a88152');R(g,1193,1570,3,1,'#d0a870');R(g,1196,1569,1,2,'#3a3430')}});                                                                                    // eine Klammer, verloren

// ══════ Vorgezeichnete Teile ══════
var bau=[],offen0=L4._offen,alles0=L4._allesVorzeichnen;
L4._offen=function(){return(offen0?offen0():0)+bau.length};L4._allesVorzeichnen=function(){if(alles0)alles0();while(bau.length)bau.shift()();fertig()};
function fertig(){if(E.bereit||bau.length)return;E.bereit=true;aufbauen()}
function bild(id,x,y,w,h,fy,m,fuss){return L4.bild({id:id,ort:'stall-heads',x:x,y:y,w:w,h:h,fy:fy,fuss:fuss||{x:x+8,y:FY-10,w:w-16,h:8},male:function(g){g.translate(-x,-y);m(g)}})}
// Rückwand: Tuch in Ochsenblut, geflickt, mit Saum; Pfosten, Schindeldach (ausgefranst, eine Schindel fehlt), zwei Seile, Trockenofen aus Lehm
bild('mv13b-wand',X0,FY-212,X1-X0,184,FY-40,function(g){var x,y,i;
 for(x=PL+4;x<PR-2;x++){var fa=.5+.5*Math.sin(x*.19+Math.sin(x*.05)*2.4);for(y=FY-168;y<FY-33;y++){var u=(y-FY+168)/135,li=.42+u*.22+fa*.16+(ih(x,y)-.5)*.08;if(noise(x*.05+3,y*.04)>.68)li*=.86;R(g,x,y,1,1,'rgb('+((122*li)|0)+','+((40*li)|0)+','+((38*li)|0)+')')}}
 for(x=PL+4;x<PR-2;x++){R(g,x,FY-37+Math.round(Math.sin(x*.4)*1.2),1,4,(x>>2)&1?'#c9a24a':'#6a2a24')}                                                                        // Saum mit Goldborte
 [[1188,FY-140,18,14,'#5a4a6a'],[1262,FY-96,14,12,'#4a5a44']].forEach(function(p){R(g,p[0]-1,p[1]-1,p[2]+2,p[3]+2,'#3a1a16');R(g,p[0],p[1],p[2],p[3],p[4]);for(i=0;i<p[2];i+=3){R(g,p[0]+i,p[1]-1,1,1,'#d8c8a0');R(g,p[0]+i,p[1]+p[3],1,1,'#d8c8a0')}});  // Flicken
 al(g,.4,function(){oval(g,1236,FY-64,9,5,'#2a0e0a');oval(g,1208,FY-122,5,3,'#2a0e0a')});                                                                                     // Flecken, besser nicht fragen
 pfosten(g,PL-3,FY-176,FY,6,61,1);pfosten(g,PR-3,FY-176,FY+1,6,67,-2);
 // Seile mit Knoten am Pfosten
 SEIL.forEach(function(L,r){for(x=PL+2;x<PR-1;x++){var yy=seilY(r,x);R(g,x,yy-1,1,3,O);R(g,x,yy,1,1,(x+r)&2?'#cdb27a':'#9a8250')}seil(g,PL-1,L.y-3,8,3);seil(g,PR-4,L.y-3,8,3)});
 // Dach: Brettlage, Schindeln in drei Reihen mit ungleichen Enden, eine fehlt, Schattenreihe darunter
 brett(g,PL-14,FY-182,PR-PL+28,5,'#6b4a2c',612);for(var rr=0;rr<3;rr++){var y0=FY-206+rr*8;for(x=PL-16+(rr&1)*5;x<PR+14;x+=10){if(rr===2&&x>1236&&x<1247){R(g,x,y0+2,10,6,'#2a1a10');continue}var l=8+(hs(x*1.3+rr)*3|0),c=['#7a5a3a','#8a6a44','#6a4a30','#94744c'][(hs(x+rr*7)*4)|0];
  R(g,x-1,y0-1,11,l+2,O);for(i=0;i<10;i++)R(g,x+i,y0,1,l-(i>7&&hs(x+i)>.5?2:0),shade(c,1.08-i*.03+(ih(x+i,y0)-.5)*.1));R(g,x,y0+l-1,10,1,shade(c,.6))}}
 al(g,.5,function(){R(g,PL-10,FY-178,PR-PL+20,3,'#1a0e06')});
 // Trockenofen: Lehmkuppel mit Glut im Loch, Rohr nach oben
 for(y=0;y<36;y++){var w=Math.round(15*Math.sqrt(1-Math.pow((y-36)/36,2)));R(g,1154-w-1,FY-64+y,2*w+3,1,O);for(x=-w;x<=w;x++)R(g,1154+x,FY-64+y,1,1,shade(noise((1154+x)*.2,y*.25)>.62?'#96683e':'#a8784e',1.15-.4*(x+w)/(2*w+1)+(ih(1154+x,y)-.5)*.16))}
 for(i=0;i<5;i++)R(g,1144+i*5,FY-52+(i&1)*7,3,1,'#6a4428');oval(g,1154,FY-38,6,5,O);oval(g,1154,FY-38,5,4,'#3a1a0e');oval(g,1154,FY-37,4,2,'#e0661c');R(g,1153,FY-37,2,1,'#fbe7a0');R(g,1151,FY-102,6,40,O);R(g,1152,FY-102,4,40,'#5d5850');R(g,1152,FY-102,1,40,'#8a8478');R(g,1150,FY-104,8,3,O);R(g,1151,FY-103,6,1,'#7a746a');
 WZ.text(g,'SMOKED',1154,FY-58,5,'#3a2010');WZ.text(g,'DAILY',1154,FY-51,5,'#3a2010')});
// Theke vorn: Bretter auf zwei Böcken, Kamm, Haarwasser, Handspiegel zum Kunden, Schüssel für frische, Hut auf dem Haken; Tafel und Korb kommen lebend
bild('mv13b-theke',X0+4,FY-48,X1-X0-4,56,FY,function(g){var i;schatten(g,XM,FY-1,70,6,.38);
 [1158,1298].forEach(function(x,j){linie(g,x-6,FY,x,TT+4,O,3);linie(g,x+6,FY,x,TT+4,O,3);linie(g,x-5,FY,x,TT+4,'#7d5834',1);linie(g,x+5,FY,x,TT+4,'#6b4a2c',1)});
 for(i=0;i<3;i++)brett(g,1146+[0,2,-1][i],TT+i*5,164+[0,-3,2][i],5,['#8f6b41','#7a5632','#966f43'][i],701+i*5);brett(g,1144,TT-3,168,3,'#a88152',733);
 // Vorderbrett mit eingeritzten Köpfen (Zählstriche)
 for(i=0;i<9;i++){R(g,1160+i*3,TT+6,1,5,'#3a2414')}linie(g,1159,TT+9,1187,TT+7,'#3a2414',1);
 // Kamm, Haarwasser, Hut (der Zettel davor), Spiegel (zeigt zum Kunden), Schüssel für frische
 R(g,1172,TT-6,12,3,O);R(g,1173,TT-5,10,1,'#e8dcc0');for(i=0;i<5;i++)R(g,1173+i*2,TT-4,1,2,'#d8c8a4');
 R(g,1194,TT-15,7,12,O);R(g,1195,TT-14,5,10,'#5a8a6a');R(g,1195,TT-14,1,9,'#9ad0b0');R(g,1196,TT-17,3,3,'#8a6740');R(g,1195,TT-10,5,3,'#e8dcc0');R(g,1196,TT-9,3,1,'#5a8a6a');
 oval(g,1222,TT-4,8,2,O);oval(g,1222,TT-4,7,1,'#6a5a3a');R(g,1218,TT-10,9,6,O);R(g,1219,TT-9,7,5,'#7a6a44');R(g,1219,TT-6,7,1,'#a8402e');zettel(g,1205,TT+3,t('hut')||['HAT SOLD','SEPARATELY'],5,{f:'#e6dab4'});
 oval(g,1252,TT-9,5,6,O);oval(g,1252,TT-9,4,5,'#b8c8cc');oval(g,1251,TT-10,2,2,'#e8f4f4');R(g,1251,TT-3,3,4,'#8a6740');
 R(g,1270,TT-5,40,5,O);R(g,1271,TT-4,38,3,'#8a6a4a');R(g,1271,TT-4,38,1,'#b48a5c');R(g,1274,TT-4,32,1,'#5a2016')},{x:1144,y:FY-12,w:168,h:10});
sperre(1140,FY-44,174,44);

// Bewegliche Teile: Schild, leeres Schild, Klammer, Laterne, Preisschilder je Kopf
var SCHILD=null,LEER=null,LAMPE=null,KLAMMER=null,TAFEL=null,TAFELN=-1,KORB=null,KORBK='';
bau.push(function(){SCHILD=blatt(150,44);var g=SCHILD.getContext('2d');schild(g,75,2,t('schild.gross')||'HEADQUARTERS',12,{farbe:'#5a3a2a',s:31,w:136,h:7,hell:'#e8c878'});schild(g,75,24,t('schild.klein')||'Slightly Smaller Than Life',5,{farbe:'#7a5236',s:33,w:118,h:6,schief:-.02});R(g,34,20,1,5,'#3a3430');R(g,114,20,1,5,'#3a3430')});
bau.push(function(){LEER=blatt(96,30);var g=LEER.getContext('2d'),Z=t('leer.schild')||['Coming Soon.','Ask Your Gladiators.'];R(g,2,4,92,24,'#3a2a18');R(g,3,5,90,22,'#e9dcb6');R(g,3,5,90,1,'#f8efd2');Z.forEach(function(z,i){klein(g,z,48,9+i*8,i?'#8a2a1c':'#33221a')});
 [14,80].forEach(function(x){R(g,x-1,0,4,9,O);R(g,x,1,2,7,'#b08a58')})});
bau.push(function(){KLAMMER=blatt(5,8);var g=KLAMMER.getContext('2d');R(g,0,0,5,8,O);R(g,1,1,3,6,'#b48a56');R(g,1,1,1,6,'#d8b07a');R(g,2,4,2,1,'#5a4030')});
bau.push(function(){LAMPE=blatt(26,32);var g=LAMPE.getContext('2d');R(g,12,0,1,6,'#3a3430');for(var r=10;r>3;r-=2)al(g,.1,function(){oval(g,12,16,r,r,'#ffc060')});R(g,8,6,9,2,'#221e19');R(g,7,8,11,13,'#221e19');R(g,9,9,7,11,'#c08a3a');R(g,10,11,5,8,'#f0b050');R(g,11,13,3,5,'#fff2c0');R(g,12,9,1,12,'#221e19');R(g,8,21,9,2,'#3d372e')});
function tafelMalen(n){if(TAFELN===n&&TAFEL)return;TAFELN=n;if(!TAFEL)TAFEL=blatt(30,34);var g=TAFEL.getContext('2d');g.clearRect(0,0,30,34);linie(g,3,33,9,2,O,2);linie(g,27,33,21,2,O,2);R(g,4,1,22,24,O);R(g,5,2,20,22,'#2a2e2a');R(g,5,2,20,1,'#4a4e48');
 klein(g,'HEAD',15,4,'#e8e4d4');klein(g,'COUNT',15,10,'#e8e4d4');klein(g,String(n),15,17,'#f0d078');for(var i=0;i<6;i++)R(g,6+((hs(i)*18)|0),3+((hs(i*3)*20)|0),1,1,'#5a5e58')}
function korbMalen(L){var k=L.length+':'+L.slice(0,8).map(function(x){return x.haar}).join(',');if(KORBK===k&&KORB)return;KORBK=k;if(!KORB)KORB=blatt(40,40);var g=KORB.getContext('2d'),i;g.clearRect(0,0,40,40);
 L.slice(0,8).forEach(function(x,j){var q=[[12,20],[20,18],[28,20],[16,15],[24,14],[20,11],[10,16],[30,15]][j];oval(g,q[0],q[1],5,4,O);oval(g,q[0],q[1],4,3,x.haar||'#3a2a20');R(g,q[0]-2,q[1]-2,2,1,shade(x.haar||'#3a2a20',1.4));for(var k=0;k<3;k++)R(g,q[0]-3+k*3,q[1]+3,1,4,shade(x.haar||'#3a2a20',.8))});
 for(i=0;i<12;i++){var w=17-i*.4;R(g,20-w-1,22+i,2*w+2,1,O);for(var j=-w;j<w;j++)R(g,20+j,22+i,1,1,(((j+30)>>1)+i)&1?shade('#b08c4a',1.1-.3*(j+w)/(2*w)):shade('#7d5f2e',1.1-.3*(j+w)/(2*w)))}R(g,3,22,34,1,'#d8b870');
 R(g,2,27,36,7,'#3a2a18');R(g,3,28,34,5,'#e6dab4');klein(g,t('korb')||'ASSORTED',20,28,'#33221a');if(L.length){R(g,27,3,13,8,'#3a2a18');R(g,28,4,11,6,'#f0e4c0');klein(g,'+'+L.length,33,5,'#8a2a1c')}}
// Preisschild am Kopf: kurz, damit es zwischen zwei Köpfe passt
function kurzGold(n){return n>=10000?Math.round(n/1000)+'K':n>=1000?(Math.round(n/100)/10)+'K':String(n)}
function etikett(H){var s=H.e&&!H.frei?'KIN':!H.trocken?'WET':kurzGold(H.wert),w=kleinB(s)+4,c=blatt(w+2,9),g=c.getContext('2d');R(g,0,1,w+2,8,'#3a2a18');R(g,1,2,w,6,H.e&&!H.frei?'#e6d8c4':!H.trocken?'#d8e0e4':'#f0e4c0');klein(g,s,1+w/2,3,H.e&&!H.frei?'#8a1a1a':'#33221a');return c}

// ══════ Köpfe: vom Weltkern, Bilder vom Kampfkern ══════
var LISTE=[],KORBL=[],AUF=[],CACHE={},V0=-1,ERL=0,LOG=[],HOLT=false,WARTEN={},NEUBILD=false;      // AUF[i] = Kopf auf Platz i
function kern(){if(PROBE)return PROBE;var S2=root.AT3SPIEL;return S2&&S2.kern?S2.kern():null}
var PROBE=null;
function skript(url,da){return new Promise(function(ok,no){if(da())return ok();var x=D.createElement('script');x.src=BASIS+'../'+url+VQ;x.onload=ok;x.onerror=function(){no(new Error(url))};D.head.appendChild(x)})}
var HELFER=null;function helfer(){return HELFER||(HELFER=skript('totenbuch.js',function(){return root.AT3TOTENBUCH}).then(function(){return skript('koepfe.js',function(){return root.AT3KOEPFE})}).catch(function(e){HELFER=null;throw e}))}
var BEGR=null;function begriffe(){if(BEGR)return BEGR;var j=function(f){return root.fetch(BASIS+'../sprache/kampf-en/'+f+VQ).then(function(r){if(!r.ok)throw new Error(f);return r.json()})};
 return BEGR=Promise.all([skript('kampf-en.js',function(){return root.AT3KampfEN}).then(function(){return j('begriffe.json')}).then(function(b){return root.AT3KampfEN.begriffe(b)}).catch(function(){return null}),j('aufstellung-core.json').then(function(a){return a.t||{}}).catch(function(){return{}})]).then(function(r){return{tr:r[0],kampf:r[1]}})}
var TRB=null;begriffe().then(function(b){TRB=b});
function tr(s){return s&&TRB&&TRB.tr?TRB.tr(String(s)):s}
function kampfName(k){return k&&TRB&&TRB.kampf&&TRB.kampf[k]?TRB.kampf[k]:k}
function haarVon(k){return k.look&&k.look.v&&k.look.v.hair||'#3a2a20'}
// Auswahl: frische (nicht trocken) zuerst an den rechten Rand der unteren Leine, dann die wertvollsten; der Rest in den Korb
function auswahl(L){var fr=L.filter(function(k){return !k.trocken}).slice(0,2),re=L.filter(function(k){return fr.indexOf(k)<0}),auf=new Array(PLAETZE),frei=[];for(var i=0;i<PLAETZE;i++)frei.push(i);
 fr.forEach(function(k,j){var p=11-j;auf[p]=k;frei.splice(frei.indexOf(p),1)});var oben=re.slice(0,frei.length);oben.forEach(function(k,j){auf[frei[j]]=k});return{auf:auf,korb:re.slice(frei.length)}}
function listeHolen(){var K=kern();if(HOLT||!K||!K.koepfe)return Promise.resolve();HOLT=true;return K.koepfe().then(function(L){HOLT=false;LISTE=Array.isArray(L)?L:[];var a=auswahl(LISTE);KORBL=a.korb.map(function(k){return{id:k.id,haar:haarVon(k)}});
  AUF=a.auf.map(function(k,i){if(!k)return null;var alt=AUF[i]&&AUF[i].id===k.id?AUF[i]:null,H=alt||{id:k.id,phi:0,basis:0,ziel:0,a:0,v:0,ph:hs(k.id*7.3)*TAU,om:.22+hs(k.id*3.1)*.22,amp:.5+hs(k.id*1.7)*.6,halt:0,tr:-1,trT:hs(k.id)*2,ring:9};
   H.k=k;H.wert=k.wert;H.e=k.eigen;H.frei=k.frei;H.trocken=k.trocken;H.name=k.name;var c=CACHE[k.id];if(!c||c.frisch!==!k.trocken)NEUBILD=true;if(!H.tag||H.tagK!==H.wert+':'+H.frei+':'+H.trocken){H.tag=etikett(H);H.tagK=H.wert+':'+H.frei+':'+H.trocken}return H});
  E.koepfe=LISTE.length;tafelMalen(LISTE.length);korbMalen(KORBL);setzeFiguren();if(NEUBILD)bilderHolen()},function(e){HOLT=false;E.fehler='koepfe '+(e&&e.message||e)})}
// Je Kopf einmal: Gladiator aus der Momentaufnahme (AT3KOEPFE.figur), Schrumpfkopf im Kampfkern, dann klein und scharf für die Leine
var BH=false;function bilderHolen(){if(BH)return;NEUBILD=false;var fehlt=AUF.filter(function(H){if(!H)return false;var c=CACHE[H.id];return !c||c.frisch!==!H.trocken}).map(function(H){return H.k});if(!fehlt.length)return;BH=true;var t0=jetzt();
 helfer().then(function(){var gs=[];fehlt.forEach(function(k){var g=root.AT3KOEPFE.figur(k);if(g)gs.push({id:k.id,g:g,frisch:!k.trocken});else CACHE[k.id]={id:k.id,frisch:!k.trocken,ohne:true}});if(!gs.length)return null;return WZ.frage('schrumpfbild',{gs:gs}).then(function(r){
  (r&&r.bilder||[]).forEach(function(b,i){if(!b)return;var k=gs[i];CACHE[k.id]={id:k.id,frisch:k.frisch,b:b,klein:verkleinern(b),g:k.g};E.bilder++});E.ms=Math.max(E.ms,jetzt()-t0)})}).then(function(){BH=false;if(NEUBILD)bilderHolen()},function(e){BH=false;E.fehler='schrumpfbild '+(e&&e.message||e);NEUBILD=true;BWIEDER=jetzt()+5000})}
var BWIEDER=0;
// Klein für die Leine: weich verkleinert, dann Kanten wieder hart (Pixelbild), Haarspitzen bleiben
function verkleinern(b){var n=b.n,c=blatt(KW*n,KH),g=c.getContext('2d'),sx=KW/b.kw,sy=KH/b.kh,L=b.lage;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(b.streifen,0,0,b.kw*n,b.kh,0,0,KW*n,KH);
 var A=g.getImageData(0,0,KW*n,KH),d=A.data,i;for(i=3;i<d.length;i+=4){if(d[i]<96){d[i]=0}else{var f=255/d[i];d[i-3]=Math.min(255,d[i-3]*f*1.06);d[i-2]=Math.min(255,d[i-2]*f*1.04);d[i-1]=Math.min(255,d[i-1]*f);d[i]=255}}g.putImageData(A,0,0);
 // Klein verschwimmen die Nähte: Augen und Mund hier noch einmal hart nachziehen (nicht im Hinterkopf, Bild 3)
 if(L)for(var k=0;k<n;k++){if(k===3)continue;var ox=k*KW,cx=ox+Math.round(b.ax*sx),ay=Math.round(L.aY*sy),my=Math.round(L.mY*sy),ew=Math.max(2,Math.round(8*sx)),eo=Math.max(2,Math.round(3*sx)),mw=Math.max(2,Math.round(L.mw*sx));
  [-1,1].forEach(function(sg){var x0=sg<0?cx-eo-ew:cx+eo;R(g,x0,ay,ew,1,'#22140c');R(g,x0+Math.floor(ew/2),ay-1,1,1,'#8a7450')});R(g,cx-mw,my,2*mw+1,1,'#22140c');for(var j=-mw+1;j<mw;j+=2){R(g,cx+j,my-1,1,1,'#3a2416');R(g,cx+j,my+1,1,1,'#3a2416')}R(g,cx,my+2,1,3,'#7a6440')}
 return c}

// ══════ Leute: Crinitus, echte 1.0-Figur ══════
var CRIN={id:'crinitus',x:1240,fy:HY,dir:1,pose:'stehen',t:0,b:0,fig:null,o:{name:'Crinitus',age:61,h:166,w:66,fat:24,ap:{skin:'#c49470',shade:'#8a6048',hair:'#d8d4c8',style:9,beard:6,cloth:'#3a2c3c'}},
 st:'warten',zeit:2,ziel:null,kamm:-1,sagt:0};
function holenLeute(){if(E.holt||E.figuren)return;E.holt=true;var g=WZ.person('mv13b-crinitus',CRIN.o);
 Promise.all([WZ.frage('ludusbild',{gs:[{id:1,g:g}]}),WZ.frage('uebungsbild',{gs:[{id:1,g:g,uebung:'kaemmen',dir:0},{id:2,g:g,uebung:'kaemmen',dir:1}]})]).then(function(r){
  CRIN.grund=r[0].bilder[0];CRIN.ueb=[r[1].bilder[0],r[1].bilder[1]];if(!CRIN.grund||!CRIN.ueb[0]||!CRIN.ueb[1])throw new Error('Figur Crinitus');
  CRIN.fig=L4.figur({id:'mv13b-crinitus',art:'markt',x:CRIN.x,y:CRIN.fy,fy:CRIN.fy,bw:34,bh:74,unten:4,tw:12,th:46,male:function(g){figMalen(g,CRIN)},tippen:function(){ansicht()}});E.figuren=true;E.holt=false},
  function(e){E.holt=false;E.fehler=String(e&&e.message||e);E.wieder=jetzt()+4000})}
function figMalen(g,p){var b=p.grund,c=p.pose==='gehen'?(Math.floor(p.t*9)%8):p.pose==='umschauen'?(p.t%2<1?10:11):8,z=p.dir,k=1;if(p.pose==='kaemmen'){b=p.ueb[p.dir];c=p.b;z=0;k=b.k||1}if(!b)return;
 g.drawImage(b.bild,c*b.cw,z*b.ch,b.cw,b.ch,p.fig.x-b.ax*k,p.fig.fy-b.ay*k,b.cw*k,b.ch*k)}
function bildVon(p,dt){var u=p.ueb[p.dir];p.t+=dt;var d=u.dauer,s=p.t*1000,gs=0,i;for(i=0;i<d.length;i++)gs+=d[i];s%=gs;for(i=0;i<d.length-1&&s>=d[i];i++)s-=d[i];p.b=i}

// ── Sprechblase: eine zur Zeit, selten ──
var REDE=0,BLASE=null,ZN=20261220;function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}      // nur Darstellung, kein Spielzufall
function spruch(k){var A=TX&&TX[k];return A&&A.length?A[Math.floor(zf()*A.length)]:''}
function sage(x,y,s,ms){if(!s||!L4.zeige||UHR<REDE||!sichtbar(x))return;if(BLASE)L4.zeige(BLASE,null);BLASE={x:Math.round(x),y:Math.round(y)};L4.zeige(BLASE,s,{ms:ms||2800});REDE=UHR+(ms||2800)/1000+2}
function sichtbar(x){var c=L4.kamera();return c.z>.5&&Math.abs(x-c.x)<c.cw/2/c.z+40}

// ══════ Bewegung ══════
var UHR=0,WIND=0,TEIL=[],TN=0;for(var ti=0;ti<20;ti++)TEIL.push({an:false,x:0,y:0,vx:0,vy:0,t:0,l:0,r:2,c:'',art:''});
function teil(x,y,art){var q=TEIL[TN=(TN+1)%20];q.an=true;q.t=0;q.x=x;q.y=y;q.art=art;if(art==='rauch'){q.vx=5+zf()*6;q.vy=-9-zf()*5;q.l=3.2+zf()*1.4;q.r=3;q.c='#cfc8b8'}else{q.vx=(zf()-.5)*14;q.vy=-12;q.l=.5;q.r=1;q.c='#9a2a22'}}
function andere(){var K=root.AT3KUNDEN,L=[];try{(K&&K.leute?K.leute():[]).forEach(function(q){if(q&&q.fig)L.push(q.fig.x)})}catch(e){}return L}
function schritt(dt){UHR+=dt;if(!E.bereit)return;WIND=pend(UHR*.17)*.6+pend(UHR*.61+2)*.4;var vor=andere(),i;
 AUF.forEach(function(H,n){if(!H)return;var P=platz(n),weg=0;vor.forEach(function(x){if(Math.abs(x-P.x)<70)weg=x<P.x?1:-1});if(CRIN.kamm===n)weg=CRIN.dir===0?1:-1;
  H.ziel=weg?weg*TAU/3:0;H.basis+=(H.ziel-H.basis)*Math.min(1,dt*.7);var halt=CRIN.kamm===n?.25:1;H.phi=H.basis+H.amp*halt*Math.sin(UHR*H.om+H.ph);
  var soll=(pend(UHR*(.9+H.om)+H.ph)*.05+WIND*.07)*halt;H.v+=((soll-H.a)*9-H.v*2.2)*dt;H.a+=H.v*dt;
  if(!H.trocken){H.trT-=dt;if(H.trT<0&&H.tr<0){H.tr=0;H.trT=1.6+hs(UHR*3+n)*2.2}if(H.tr>=0){H.tr+=dt*95;if(P.y+KH+H.tr>TT-3){H.tr=-1;H.ring=0;if(sichtbar(P.x))teil(P.x,TT-4,'spritz')}}if(H.ring<1)H.ring+=dt*2.4}});
 // Rauch aus dem Ofenrohr, gemächlich
 if(sichtbar(1154)&&zf()<dt*2.2)teil(1154+(zf()-.5)*3,FY-104,'rauch');
 for(i=0;i<20;i++){var q=TEIL[i];if(!q.an)continue;q.t+=dt;if(q.t>q.l){q.an=false;continue}if(q.art==='rauch'){q.vx+=WIND*4*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy*=.995}else{q.vy+=90*dt;q.x+=q.vx*dt;q.y+=q.vy*dt}}
 crinSchritt(dt)}
// Crinitus: wartet, sucht sich einen Kopf auf der unteren Leine, geht hin, kämmt, sagt etwas, der Kopf dreht sich weg, schaut sich um, wieder von vorn
function crinSchritt(dt){var C=CRIN;if(!C.fig)return;C.zeit-=dt;
 if(C.st==='warten'){C.pose=C.zeit%3<1.4?'umschauen':'stehen';C.t+=dt;if(C.zeit<0){var L=[];for(var i=6;i<12;i++)if(AUF[i]&&!AUF[i].e)L.push(i);if(!L.length){C.zeit=6+zf()*4;if(!AUF.some(Boolean))sage(C.x,C.fy-58,spruch('rede.leer'),3200);return}
   var n=L[Math.floor(zf()*L.length)],P=platz(n),links=P.x-13>=HX0;C.ziel={n:n,x:links?P.x-13:P.x+13,dir:links?0:1};C.st='geht';C.pose='gehen';C.dir=C.ziel.x>C.x?0:1}}
 else if(C.st==='geht'){var d=C.ziel.x-C.x,s=Math.sign(d)*Math.min(Math.abs(d),dt*24);C.x+=s;C.t+=dt;C.dir=d>0?0:1;if(Math.abs(d)<.6){C.x=C.ziel.x;C.dir=C.ziel.dir;C.st='kaemmt';C.pose='kaemmen';C.t=0;C.zeit=4.4+zf()*2.4;C.kamm=C.ziel.n;C.sagt=1.2}}
 else if(C.st==='kaemmt'){bildVon(C,dt);C.sagt-=dt;if(C.sagt<0&&C.sagt>-1){C.sagt=-9;var H=AUF[C.kamm];sage(C.x+(C.dir?-6:6),C.fy-50,H&&!H.trocken?spruch('rede.frisch'):spruch('rede.kaemmen'),3000)}
  if(C.zeit<0||!AUF[C.kamm]){C.kamm=-1;C.st='warten';C.pose='stehen';C.zeit=3+zf()*5}}
 C.fig.x=Math.round(C.x);C.fig.fy=C.fy}

// ══════ Aufbau: lebende Teile ══════
var LEB=[];
function aufbauen(){if(!L4.leben)return;var Lb=function(id,fy,fps,x,y,w,h,m){var l=L4.leben({id:'mv13b-'+id,ebene:'sortiert',fy:fy,fps:fps,rect:{x:x,y:y,w:w,h:h},male:m});l.fps0=fps;LEB.push(l)};
 Lb('schild',FY-39.8,12,XM-76,FY-236,152,50,function(g,tt){g.save();g.translate(XM,FY-230);g.rotate(pend(tt*1.1)*.018+WIND*.012);R(g,-41,-6,1,8,'#3a3430');R(g,41,-6,1,8,'#3a3430');g.drawImage(SCHILD,-75,0);g.restore()});
 Lb('lampe',FY-28,12,PL-22,FY-150,28,36,function(g,tt){g.save();g.translate(PL-9,FY-148);g.rotate(pend(tt*1.6+1)*.07+WIND*.05);g.globalAlpha=.92+.08*pend(tt*7);g.drawImage(LAMPE,-12,0);g.restore();g.globalAlpha=1});
 Lb('rauch',FY-29.2,10,1136,FY-210,178,120,function(g){for(var i=0;i<20;i++){var q=TEIL[i];if(!q.an||q.art!=='rauch')continue;var u=q.t/q.l,r=3+u*7;g.globalAlpha=(1-u)*.32;oval(g,q.x,q.y,r,r*.8,q.c)}g.globalAlpha=1});
 Lb('koepfe',FY-29,10,1148,FY-156,156,116,koepfeMalen);
 Lb('tropfen',FY-28.5,20,1262,FY-120,58,96,function(g){AUF.forEach(function(H,n){if(!H||H.trocken)return;var P=platz(n);if(H.tr>=0)R(g,P.x,P.y+KH-2+H.tr,1,2,'#8a1a16');if(H.ring<.6){var r=1+H.ring*5;g.globalAlpha=1-H.ring*1.6;R(g,P.x-r,TT-4,2*r,1,'#b03028');g.globalAlpha=1}});
  for(var i=0;i<20;i++){var q=TEIL[i];if(q.an&&q.art==='spritz')R(g,q.x,q.y,1,1,q.c)}});
 Lb('tafel',FY+6,2,1136,FY-30,34,38,function(g){if(TAFEL)g.drawImage(TAFEL,1138,FY-30)});
 Lb('korb',FY+8,2,1263,FY-36,42,44,function(g){if(KORB)g.drawImage(KORB,1264,FY-34)});
 L4.ort({id:'stall-heads',name:t('titel')||'Headquarters',sub:t('sub')||'',sign:t('schild')||'',platzhalter:false,beweglich:true,rect:{x:X0,y:FY-236,w:X1-X0,h:236},tuer:{x:XM,y:FY+32}});
 listeHolen()}
// Die Leine: je Kopf Klammer, Kopf (Drehbild, schmaler, wenn er sich dreht), Schild; ohne Köpfe nur Klammern und das Schild „Coming Soon“
var DREHF=[0,1,2,3,4,5];
function koepfeMalen(g,tt){var leer=true,i;
 for(i=0;i<PLAETZE;i++){var H=AUF[i],P=platz(i);if(!H){if(!LISTE.length)g.drawImage(KLAMMER,P.x-2,P.y-6);continue}leer=false;var c=CACHE[H.id];
  if(c&&c.klein){var ph=((H.phi%TAU)+TAU)%TAU,k=Math.round(ph/(TAU/6))%6,ws=.86+.14*Math.abs(Math.cos(ph)),dw=Math.max(8,Math.round(KW*ws));
   g.save();g.translate(P.x,P.y);g.rotate(H.a);g.drawImage(c.klein,DREHF[k]*KW,0,KW,KH,-dw/2,0,dw,KH);g.restore()}
  else{g.save();g.translate(P.x,P.y);g.rotate(H.a);R(g,-1,0,1,6,'#9a8250');oval(g,0,12,6,7,O);oval(g,0,12,5,6,'#6a4a30');R(g,-3,9,6,1,'#2a1a10');g.restore()}      // Ersatzbild, bis der Kampfkern fertig ist
  g.drawImage(KLAMMER,P.x-2,P.y-6);if(H.tag){var tx=Math.round(P.x+SEIL[P.r].dx/2-H.tag.width/2),ty=Math.round(seilY(P.r,P.x+SEIL[P.r].dx/2));g.drawImage(H.tag,tx,ty-1);R(g,tx+Math.round(H.tag.width/2),ty-2,1,2,'#3a3430')}}
 if(leer&&!LISTE.length){g.save();g.translate(XM,seilY(0,XM)-1);g.rotate(pend(tt*.9)*.03+WIND*.03);g.drawImage(LEER,-48,0);g.restore()}}

// Antippen der Köpfe: unsichtbare Figuren genau auf ihrem Platz (die Leine malt selbst)
var TF=[];function setzeFiguren(){for(var i=0;i<PLAETZE;i++){var H=AUF[i],id='mv13b-kopf-'+i;if(!H){if(TF[i]){L4.entferne(id);TF[i]=null}continue}if(TF[i]&&TF[i].kopf===H.id)continue;var P=platz(i);
  TF[i]=L4.figur({id:id,art:'markt',x:P.x,y:P.y+KH,fy:P.y+KH,bw:12,bh:KH+4,tw:Math.round(KW/2),th:KH,unten:0,male:function(){},tippen:(function(n){return function(){var H2=AUF[n];if(H2)karte(H2.id)}})(i)});TF[i].kopf=H.id}}

// ══════ Takt ══════
var FERN=false,KLEIN=/-(rauch|tropfen|zettel|lampe)$/;
function takten(){var z=L4.kamera().z,f=FERN?z<.44:z<.4;if(f===FERN)return;FERN=f;LEB.forEach(function(l){if(KLEIN.test(l.id)){if(f)L4.entferne(l.id);else L4.leben(l)}else l.fps=f?Math.min(l.fps0,3):l.fps0})}
function imBild(){var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return c.y+h>1400&&c.y-h<1640&&c.x+w>X0-40&&c.x-w<X1+40&&c.z>.2}
var RAF=0,LETZT=0,PAUSE=false,N1=0;function planen(ms){if(RAF||PAUSE)return;RAF=1;if(ms)setTimeout(function(){root.requestAnimationFrame(takt)},ms);else root.requestAnimationFrame(takt)}
function takt(ts){RAF=0;if(PAUSE)return;if(!L4.laeuft||!L4.laeuft()){LETZT=0;planen(500);return}var t0=jetzt();
 if(bau.length){if(!offen0||offen0()===0)while(bau.length&&jetzt()-t0<2)bau.shift()();planen();return}fertig();
 if(!imBild()){LETZT=0;planen(400);return}if(!E.figuren&&!E.holt&&t0>(E.wieder||0))holenLeute();
 if(t0>N1){N1=t0+3000;listeHolen()}if(NEUBILD&&t0>BWIEDER)bilderHolen();
 var dt=LETZT?Math.min(.06,(ts-LETZT)/1000):0;LETZT=ts;takten();schritt(dt);var ms=jetzt()-t0;E.n++;E.summe+=ms;E.schrittMax=Math.max(E.schrittMax,ms);planen()}
planen(400);
root.addEventListener('at3:koepfe',function(e){var m=e.detail;if(!m)return;ERL=m.erl||0;LOG=m.log||[];if(m.v!==V0){V0=m.v;N1=0}});
if(root.fetch)root.fetch(BASIS+'../sprache/koepfe-en.json'+VQ).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j},function(e){E.fehler='texts '+e});

// ══════ Antippen: Stand und Karte des Kriegers ══════
var OFFEN=null,KLICK=false,KNR=0;
function kartEl(){return D.querySelector('#ludus4 .l4karte')}
function stil(){if(D.getElementById('mv13bCss'))return;var s=D.createElement('style');s.id='mv13bCss';s.textContent='#ludus4 .l4karte.kpKarte{max-height:calc(100% - 16px);overflow:auto;overscroll-behavior:contain;box-sizing:border-box}'+
 '#ludus4 .kpBilder{display:flex;gap:6px;align-items:flex-end;justify-content:center;margin:6px 0 2px}#ludus4 .kpBilder figure{margin:0;text-align:center}#ludus4 .kpBilder canvas{display:block;image-rendering:pixelated;background:#2a201a;border:2px solid #3b2a1e}'+
 '#ludus4 .kpBilder figcaption{font-size:12px;color:var(--tinte2)}#ludus4 .kpWert{font-size:22px;margin:4px 0 0}#ludus4 .kpGruende{margin:0 0 4px;padding:0;list-style:none;font-size:13px;color:var(--tinte2)}'+
 '#ludus4 .kpWerte{display:grid;grid-template-columns:auto 1fr;gap:1px 10px;margin:4px 0}#ludus4 .kpWerte span{color:var(--tinte2)}#ludus4 .kpG p{margin:3px 0}#ludus4 .kpG .kpSchluss{font-style:italic}'+
 '#ludus4 .kpListe{max-height:30vh;overflow:auto;margin:4px 0}#ludus4 .kpZ{display:flex;justify-content:space-between;align-items:center;gap:6px;border-bottom:1px dotted var(--rand);padding:3px 2px}#ludus4 .kpZ button,#ludus4 .kpKn button{min-height:44px}'+
 '#ludus4 .kpKn{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}#ludus4 .kpLog{font-size:13px}#ludus4 .kpLog p{margin:2px 0}';D.head.appendChild(s)}
function kopfZeile(){return '<button class="l4zu" aria-label="Close">×</button><b>'+ESC(t('titel'))+'</b><br><span class="leise">'+ESC(t('sub'))+'</span><p class="l4schild">“'+ESC(t('schild'))+'”</p>'}
function zeile(k){var d=Math.ceil((k.rest||0)/TAG),s=k.eigen&&!k.frei?t('liste.familie'):!k.trocken?(d<=1?t('liste.frisch1'):t('liste.frisch',{n:d})):'';
 return '<div class="kpZ"><span><b>'+ESC(k.name)+'</b><br><span class="leise">'+ESC(t('liste.zeile',{gold:k.wert,kw:k.kampfwert})+(s?' · '+s:''))+'</span></span><button class="knopf klein" data-kp="'+k.id+'">'+ESC('Card')+'</button></div>'}
function ansicht(){var e=kartEl();if(!e||!TX)return false;stil();klickAn(e);OFFEN={stand:true};e.classList.add('kpKarte');e.scrollTop=0;var h=kopfZeile(),auf=AUF.filter(Boolean).map(function(H){return H.k}),korb=LISTE.filter(function(k){return auf.indexOf(k)<0});
 if(!LISTE.length)h+='<p>'+ESC(t('leer.text'))+'</p>';else{h+='<p class="leise">'+ESC(t('liste.titel'))+'</p><div class="kpListe">'+auf.map(zeile).join('')+(korb.length?'<p class="leise">'+ESC(t('liste.korb'))+'</p>'+korb.map(zeile).join(''):'')+'</div>'}
 var G=root.AT3MARKTGAST,mg=G&&G.an&&G.an();h+='<p class="leise">'+ESC(t('ledger'))+'</p><div class="kpLog">'+(LOG.length?LOG.slice(0,8).map(function(l){var wer=mg&&l.heim!=null&&l.pid!=null?'<button type="button" class="mgName" data-mg="gast" data-nr="0" data-k="'+l.heim+'" data-pid="'+l.pid+'">'+ESC(l.wer)+'</button>':ESC(l.wer);
  return '<p>'+ESC(t('ledger.zeile',{name:l.n,wer:'§',gold:l.gold,schild:l.schild})).replace('§',wer)+'</p>'}).join(''):'<p>'+ESC(t('ledger.leer'))+'</p>')+(ERL?'<p class="leise">'+ESC(t('erloes',{gold:ERL}))+'</p>':'')+'</div>'+leiste();
 e.innerHTML=h;e.hidden=false;e.dataset.id='stall-heads';return true}
// Leiste zu den anderen Ständen (staende.js), dieser zuletzt
function leiste(){var S2=root.L4STAENDE,T2=S2&&S2.texte&&S2.texte()||{},L=['arms','souvenirs','goods','stranger','fenced'];return '<p class="mv4leiste">'+L.map(function(s){return '<button class="knopf klein" data-kpst="'+s+'">'+ESC(T2['kurz.'+s]||s)+'</button>'}).join('')+'<button class="knopf klein an" disabled>'+ESC(t('kurz'))+'</button></p>'}
// Karte des Kriegers: erst das Wichtigste, Bilder kommen nach
function karte(id){var e=kartEl(),K=kern();if(!e||!TX||!K||!K.kopf)return false;stil();klickAn(e);var nr=++KNR;OFFEN={id:id};
 return Promise.all([K.kopf(id),helfer().catch(function(){return null}),begriffe()]).then(function(r){var k=r[0];if(nr!==KNR||!k)return false;OFFEN={id:id,k:k};e.classList.add('kpKarte');e.scrollTop=0;e.innerHTML=karteHtml(k);e.hidden=false;e.dataset.id='mv13b-kopf';bilderKarte(e,k,nr);return true})}
function wtag(tag){var W=t('wochentag');return W&&W.length?W[((tag|0)%7+7)%7]:'day '+tag}
function waffe(w){var W=t('waffen')||{};return W[w]!=null?W[w]:w||W['']||''}
function kh(k){var h=0x811c9dc5,s=String(k.name)+'|'+k.id+'|'+(k.tod&&k.tod.tag);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0}
function geschichte(k){var Z=[],T=t('taten')||{},x=kh(k);
 if(k.best)Z.push(t('g.best',{skulls:k.best.skulls,kampf:kampfName(k.best.kampf),tag:k.best.tag}));
 (k.taten||[]).filter(function(q){return q.tot||q.art==='glied'||q.art==='schaedel'}).slice(0,2).forEach(function(q){var s=(T[q.art]||T.kill||'').replace('{opfer}',q.opfer||'');if(!s)return;Z.push(q.waffe?t('g.tat',{tag:q.tag,tat:s,waffe:waffe(q.waffe),kampf:kampfName(q.kampf)}):t('g.tatOhne',{tag:q.tag,tat:s,kampf:kampfName(q.kampf)}))});
 if(k.narben&&k.narben.length){var n=k.narben[0],TE=t('teile')||{};Z.push(t('g.narbe',{teil:TE[n.teil]||n.teil,grund:String(tr(n.grund)||'').toLowerCase()}))}
 if(k.verletzungen&&k.verletzungen.length)Z.push(t('g.wunde',{wunde:tr(k.verletzungen[0])}));
 var d=k.tod||{};Z.push(d.durch?t('g.letzt',{kampf:kampfName(d.kampf)||'',tag:d.tag,durch:d.durch,waffe:waffe(d.waffe)}):t('g.letztOhne',{kampf:kampfName(d.kampf)||'',tag:d.tag}));
 var bi=k.bilanz||[];if(Z.length<3&&bi.length&&bi[0]>1)Z.splice(Z.length-1,0,t(bi[1]?'g.bilanz':'g.bilanz0',{a:bi[0],b:bi[1],c:bi[2]}));
 if(Z.length<3&&k.herkunft&&k.herkunft.name)Z.splice(Z.length-1,0,t(k.geburtsort&&k.geburtsort.name&&k.geburtsort.name!==k.herkunft.name?'g.her2':'g.her',{ort:k.herkunft.name,geb:k.geburtsort&&k.geburtsort.name,alter:k.alter||'?'}));
 if((k.nurDieser||Z.length<3)&&Z.length<5){Z.push(t('g.nur'));var G2=t('geruechte');if(G2&&G2.length)Z.push(t('g.geruecht',{s:G2[x%G2.length]}))}
 var S2=t('schluss');return{z:Z.slice(0,6),schluss:S2&&S2.length?String(S2[(x>>>4)%S2.length]).replace('{wtag}',wtag(d.tag)):''}}
function karteHtml(k){var G=t('karte.gruende')||{},F=t('karte.felder')||{},TN=t('titelname')||{},KL=t('klassen')||{},W=[];
 var gruende=(k.wertAus||[]).map(function(w){var s=G[w.grund]||w.grund;s=s.replace('{kw}',k.kampfwert).replace('{n}',w.n!=null?w.n:w.grund==='turnier'?k.turniere:'').replace('{titel}',TN[w.titel]||w.titel||'').replace('{wer}',w.wer||(k.bezwinger&&k.bezwinger.name)||'');return '<li>'+ESC(s)+' · '+ESC(w.gold)+' g</li>'}).join('');
 function a(n,v){if(v!=null&&v!=='')W.push('<span>'+ESC(F[n]||n)+'</span><b>'+ESC(v)+'</b>')}
 var b=k.bilanz||[];a('alter',k.alter||t('karte.unbekannt'));a('herkunft',k.herkunft&&k.herkunft.name||t('karte.unbekannt'));a('klasse',KL[k.klasse]||k.klasse||t('karte.unbekannt'));a('waffe',k.waffe?waffe(k.waffe):t('karte.unbekannt'));
 a('bilanz',b.length?t('karte.bilanz',{a:b[0],b:b[1],c:b[2]}):t('karte.unbekannt'));a('narben',k.narbenZahl||t('karte.keine'));a('tod',t('karte.tod',{tag:k.tod&&k.tod.tag,kampf:kampfName(k.tod&&k.tod.kampf)||''}));if(k.tod&&k.tod.durch)a('durch',k.tod.durch);
 var gs=geschichte(k),d=Math.ceil((k.rest||0)/TAG),frei=!k.eigen||k.frei;
 var h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(k.name)+'</b>'+(k.titel?'<br><span class="leise">'+ESC(TN[k.titel]||k.titel)+'</span>':'')+
  '<p class="kpWert">'+ESC(frei?t('karte.wert',{gold:k.wert}):t('karte.wertNix'))+'</p><ul class="kpGruende">'+gruende+'</ul>'+
  (!k.trocken?'<p class="leise">'+ESC(d<=1?t('karte.trocken1'):t('karte.trocken',{n:d}))+'</p>':'')+(k.eigen?'<p class="leise">'+ESC(k.frei?t('karte.familieFrei'):t('karte.familie'))+'</p>':'')+
  '<div class="kpBilder"><figure><canvas class="kpK" width="68" height="92"></canvas><figcaption>'+ESC(t('karte.kaempfer'))+'</figcaption></figure><figure><canvas class="kpL" width="74" height="96"></canvas><figcaption>'+ESC(t('karte.gesicht'))+'</figcaption></figure><figure><canvas class="kpS" width="80" height="132"></canvas><figcaption>'+ESC(t('karte.kopf'))+'</figcaption></figure></div>'+
  '<p class="leise">'+ESC(t('karte.wer'))+'</p><div class="kpWerte">'+W.join('')+'</div><p class="leise">'+ESC(t('karte.geschichte'))+'</p><div class="kpG">'+gs.z.map(function(s){return '<p>'+ESC(s)+'</p>'}).join('')+(gs.schluss?'<p class="kpSchluss">'+ESC(gs.schluss)+'</p>':'')+'</div>'+
  '<div class="kpKn">'+(k.eigen?'<button class="knopf" data-kpfrei="'+(k.frei?0:1)+'">'+ESC(k.frei?t('knopf.zurueck'):t('knopf.frei'))+'</button>':'')+'<button class="knopf" data-kpstand="1">'+ESC(t('knopf.stand'))+'</button></div>';return h}
// Bilder der Karte: Kämpfer (stehend, 1.0-Figur), Gesicht zu Lebzeiten, Schrumpfkopf; aus dem Zwischenspeicher, sonst einmal vom Kampfkern
function bilderKarte(e,k,nr){var c=CACHE[k.id],g=c&&c.g||(root.AT3KOEPFE?root.AT3KOEPFE.figur(k):null);if(!g)return;var lad=c&&c.b?Promise.resolve(c.b):WZ.frage('schrumpfbild',{gs:[{id:k.id,g:g,frisch:!k.trocken}]}).then(function(r){return r&&r.bilder&&r.bilder[0]});
 var fig=c&&c.fig?Promise.resolve(c.fig):WZ.frage('ludusbild',{gs:[{id:5000+(k.id|0),g:g}]}).then(function(r){var b=r&&r.bilder&&r.bilder[0];if(b&&c)c.fig=b;return b});
 Promise.all([lad,fig]).then(function(r){if(nr!==KNR||e.hidden)return;var b=r[0],f=r[1],q;
  if(f){q=e.querySelector('canvas.kpK');if(q){q.width=f.cw;q.height=f.ch;q.style.width=Math.round(f.cw*1.4)+'px';q.style.height=Math.round(f.ch*1.4)+'px';var x=q.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(f.bild,8*f.cw,0,f.cw,f.ch,0,0,f.cw,f.ch)}}
  if(b){q=e.querySelector('canvas.kpL');if(q){q.style.width=Math.round(b.lw*1.2)+'px';q.style.height=Math.round(b.lh*1.2)+'px';q.getContext('2d').drawImage(b.lebend,0,0)}q=e.querySelector('canvas.kpS');if(q){q.style.width=b.kw+'px';q.style.height=b.kh+'px';q.getContext('2d').drawImage(b.streifen,0,0,b.kw,b.kh,0,0,b.kw,b.kh)}}})['catch'](function(){})}
function klickAn(e){if(KLICK)return;KLICK=true;e.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-kp],[data-kpst],[data-kpstand],[data-kpfrei]'):null;if(!b||b.disabled)return;
 if(b.dataset.kp){karte(+b.dataset.kp);return}if(b.dataset.kpstand){ansicht();return}
 if(b.dataset.kpst){var z=b.dataset.kpst,s=(G0.staende||[]).filter(function(q){return q.id===z})[0];if(s)L4.fokus({x:s.x,y:1530});if(root.L4STAENDE)root.L4STAENDE.ansicht(z);return}
 if(b.dataset.kpfrei!=null&&OFFEN&&OFFEN.k){var K=kern(),id=OFFEN.k.id,an=b.dataset.kpfrei==='1';if(!K)return;b.disabled=true;K.befehl('kopfVerkauf',{id:id,frei:an?1:0});sage(CRIN.x,CRIN.fy-58,an?t('frei.ok'):t('zurueck.ok'),3200);setTimeout(function(){N1=0;listeHolen();karte(id)},600)}})}
root.addEventListener('ludus4:tap',function(e){if((e.detail&&e.detail.id)==='stall-heads'&&ansicht()&&e.preventDefault)e.preventDefault()});

root.L4KOEPFE={mess:E,ansicht:ansicht,karte:karte,schritt:schritt,pause:function(an){PAUSE=!!an;if(!an)planen()},probe:function(k){PROBE=k;N1=0},liste:function(){return LISTE},auf:function(){return AUF},korb:function(){return KORBL},
 cache:function(){return CACHE},crinitus:function(){return CRIN},teile:function(){return TEIL.filter(function(q){return q.an}).length},listeHolen:listeHolen,bilderHolen:bilderHolen,holen:holenLeute,platz:platz,auswahl:auswahl,
 geschichte:geschichte,texte:function(){return TX},uhr:function(){return UHR},bilderFertig:function(){return !BH&&!NEUBILD},KW:KW,KH:KH};
})(typeof self!=='undefined'?self:this);
