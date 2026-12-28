// WAS DIE DATEI TUT: GB14 (GEBAEUDE_FAHRPLAN.md): Abend und Nacht über dem Spielfeld (self.L4NACHT). Eine Abdunklung liegt über allem, Fenster, Feuer, Laternen und Kerzen bleiben hell und werfen einen warmen Schein,
// auch weit herausgezoomt (dort zeichnen die Häuser ihre kleinen Lichter nicht mehr, der Schein steht hier im Bild).
// · Ein kleines Bild (ein Bildpunkt = 4 × 4 Weltpunkte, 0,8 MB): Nachtfarbe mit Löchern an den Lichtern. Es wird nur neu gemischt, wenn die Stunde weitergeht (höchstens zehnmal je Spielstunde, nur in Dämmerung) oder ein Licht dazukommt.
//   kern.js legt es je Bild einmal über die geänderten Stellen (L4.nachtbild), vor allem, was selbst leuchtet oder gelesen wird (hell()): Lichtscheine, Sprechblasen, Gold, Schilder.
// · Lichter: Tabelle LICHT. Ein Licht zählt nur, wenn sein bewegtes Teil wirklich angemeldet ist (altes Haus, ausgeschaltete Datei, gelöschte Marktlaterne: kein Licht). immer = brennt auch vor 19:36 Uhr.
// · Nur Anzeige: keine Spielregel, nichts im Spielstand, unter Tage und auf der Weltkarte ändert sich nichts. Tagsüber kostet es nichts.
// · Tiefe Nacht (TIEF) seit „Nacht am Marktplatz“ (24.12.2026) etwas heller, damit Gesichter und Schilder lesbar bleiben; ?mvn=0 = dunkel wie bei GB14.
// Notausschalter: ?gb14=0, ?gb14n=0. Werkzeug tools/gb14-nacht.cjs, Test tests/at3-gb14.cjs.
(function(root){
'use strict';
var L4=root.L4;if(!L4||!L4.lebendes||/[?&]gb14n?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var F=4,W=L4.W,H=L4.H,BW=Math.ceil(W/F),BH=Math.ceil(H/F);
// Farbe der Dunkelheit je Stunde: [Stunde, rot, grün, blau, Deckkraft]; dazwischen gleitend. Nacht heißt 19,6 bis 6,3 wie bei den Häusern und am Markt
var HELLER=!/[?&]mvn=0(?![0-9])/.test(root.location&&root.location.search||''),TIEF=HELLER?.56:.66;
var VERLAUF=[[0,4,8,38,TIEF],[4.6,4,8,38,TIEF],[5.6,20,14,48,HELLER?.44:.5],[6.3,58,26,40,.3],[7.6,90,50,40,0],[17.4,140,56,10,0],[18.6,118,40,16,.2],[19.6,44,14,42,HELLER?.35:.38],[20.6,14,9,40,HELLER?.48:.56],[21.4,4,8,38,TIEF],[24,4,8,38,TIEF]];
function ton(h){for(var i=1;i<VERLAUF.length;i++){var b=VERLAUF[i];if(h<=b[0]){var a=VERLAUF[i-1],u=(h-a[0])/(b[0]-a[0]||1),o=[];for(var k=1;k<5;k++)o.push(a[k]+(b[k]-a[k])*u);return o}}return VERLAUF[0].slice(1)}
// Lichter: [Kennung des Teils, Form, x, y, Breite, Höhe, Helligkeit, Farbe, Stärke der Farbe, immer, Bedingung]. Form 'o' = weicher Schein um x, y (halbe Maße), 'r' = Fläche (Fenster, Leuchtschrift) ab x, y
var WARM='255,170,70',ROT='255,90,50',KALT='120,200,255',GRUEN='150,240,130';
var LICHT=[
 // Hall of the Dead: Feuerschalen, Kerzen, blaues Tor, Sanduhr
 ['sf7-feuer-l','o',266,352,74,58,1,WARM,.3,1],['sf7-feuer-r','o',411,352,74,58,1,WARM,.3,1],['gb1-kerzen','o',310,297,30,26,.8,WARM,.2],['gb1-kerzen','o',368,297,30,26,.8,WARM,.2],['gb1-kerzen','r',313,288,50,72,.95,KALT,.1],['gb1-sanduhr','o',338,180,70,70,.75,KALT,.06],
 // Forge: Esse, Leuchtschrift, Klappe, Schornsteinhelme
 ['gb6-esse','o',836,346,120,86,1,ROT,.26,1],['gb6-esse','r',798,312,72,52,1,WARM,.1,1],['gb6-schild','r',650,222,100,34,.95,WARM,.12],['gb6-klappe','o',786,234,26,18,.9,ROT,.25,1],['gb6-schlot','o',834,128,30,16,.8,ROT,.25],
 // Armoury: Tresortür und drei Fackeln
 ['gb3-licht','o',1107,318,62,62,1,WARM,.2],['gb3-fackel0','o',1011,275,34,34,.9,WARM,.25,1],['gb3-fackel1','o',1084,286,30,30,.9,WARM,.25,1],['gb3-fackel2','o',1130,286,30,30,.9,WARM,.25,1],
 // Bowyer: Licht durch die Löcher, Laube, Laterne
 ['gb7-nachtdach','o',1345,206,110,46,.5,WARM,.12],['gb7-nachtlaube','o',1330,300,120,54,.85,WARM,.14],['gb7-laterne','o',1233,297,44,40,1,WARM,.3,1],
 // Beastrium: Fackeln im Maul, rote Nase, Laterne an der Tafel
 ['gb4-maul','o',1106,533,34,36,.95,WARM,.28,1],['gb4-maul','o',1190,533,34,36,.95,WARM,.28,1],['gb4-nase','o',1147,475,40,26,1,ROT,.24],['gb4-laterne','o',1119,617,56,46,1,WARM,.26],
 // Training Cellar: Fackeln, Tor, Leuchtschild, Visier
 ['gb5-fackeln','o',1332,546,48,46,1,WARM,.28,1],['gb5-fackel2','o',1465,546,48,46,1,WARM,.28,1],['gb5-tor','o',1398,590,34,32,.7,WARM,.14],['gb5-offen','r',1290,484,66,24,1,WARM,.06],['gb5-visier','o',1398,407,20,10,.9,ROT,.25],
 // Ludus: Zelt des Penthouse, Kochstelle, Kerze im Stall
 ['gb8-licht','o',1480,658,60,44,1,WARM,.22],['gb8-topf','o',1447,732,30,26,.8,WARM,.22],['gb8-licht','o',1247,805,44,36,.95,WARM,.24],
 // Kellerfenster des Komitees (KO8): nur solange unten jemand sitzt
 ['gb8-keller','o',1262,848,40,24,1,WARM,.3,1,function(){var K=root.L4KOLEBEN;return !!K&&K.licht(stunde())}],
 // Warehouse: Gold durch die Ritzen, Luke, Laterne
 ['gb10-nacht','o',1000,1016,46,40,1,WARM,.28],['gb10-luke','o',1240,946,28,30,.8,WARM,.24],['gb10-nacht','o',1108,1076,34,40,.7,WARM,.18],
 // Barracks: drei Fackeln, ein Zimmer noch wach
 ['gb2-fackel-0','o',213,582,42,36,.95,WARM,.28,1],['gb2-fackel-1','o',298,599,42,38,1,WARM,.28,1],['gb2-fackel-2','o',362,599,42,38,1,WARM,.28,1],['gb2-nacht','r',184,508,28,24,1,WARM,.16],
 // Slave Market: Rampenlichter, Spiegel, Scheinwerfer, Lampe am Pfosten
 ['gb9-rampe','o',326,1236,190,40,.9,WARM,.18],['gb9-spiegel','o',229,1112,42,30,.95,WARM,.2],['gb9-spot','o',120,1258,40,18,.8,WARM,.1],['gb9-lampe','o',185,1091,26,22,.8,WARM,.26],
 // Tor: Wachstube, Fenster, zwei Laternen, Leuchtschrift
 ['gb12-licht0','o',697,1306,46,42,1,WARM,.28],['gb12-licht1','o',907,1304,46,42,1,WARM,.28],['gb12-nacht','r',711,1221,18,20,1,WARM,.2],['gb12-nacht','r',706,1308,40,52,.9,WARM,.14],['gb12-leuchtschrift','r',732,1242,138,18,1,WARM,.04],
 // Truppenplatz: Kerze auf dem Kartentisch, Laterne am Aussichtsturm
 ['gb11-kerze','o',864,1043,48,34,1,WARM,.28],['gb11-turm','o',686,816,36,32,.9,WARM,.28],
 // Medicus: das rote Licht von unten, eine Laterne neben der Tür
 ['khh-treppe','o',274,914,40,40,.75,ROT,.2],
 // Gelände: Strohwache, die Augen des Olivenbaums
 ['gl2-laterne','o',62,79,40,36,1,WARM,.3],['gl2-augen','o',892,664,11,9,.95,WARM,.1],['gl2-augen','o',909,663,11,9,.95,WARM,.1],
 // Markt: Laternen an den Ständen (nur, wenn der Laternenmann da war), Feuer, Kerzen, Barde, Maler, Fundbüro
 ['mv11-schein-0','o',389,1500,84,66,1,WARM,.24],['mv11-schein-1','o',205,1494,84,66,1,WARM,.24],['mv11-schein-2','o',1088,1486,84,66,1,WARM,.24],['mv11-schein-3','o',1331,1492,84,66,1,GRUEN,.14],
 ['mv4-str-feuer','o',921,1551,46,34,1,ROT,.26,1],['mv4-souv-kerzen','o',260,1517,26,22,.8,WARM,.24,1],['bd3-licht','o',930,1432,74,56,1,WARM,.24],['ml3-uhr','o',903,1719,66,50,1,WARM,.24],['td3-laterne','o',609,1652,66,48,1,WARM,.24],
 // „Hold Me (I Am Cold)“ (barde-coldballad.js): nur solange das Lied läuft, auch schon vor 19:36 Uhr: Laterne am Schild, Lichtkegel auf dem kleinen Hund
 ['cb-laterne','o',926,1432,80,66,.9,WARM,.26,1],['cb-licht','o',880,1514,64,50,.95,WARM,.22,1]];
// Was über der Dunkelheit liegt: eigenes Licht und alles, was man lesen muss
var HELL=/^(sf5-blase-|sf6-sb-|sf8-|mv11-schein-|bd3-licht$|ml3-uhr$|td3-laterne$|cb-laterne$|sf4-funken|sf4-marke$|mv13b-gold$|wk5-gold|ml5-gold|mv5-gold|td\d+-zeichen|ml6-z\d)|blase|spruch|gold/;
function hell(o){return o._hell===undefined?(o._hell=o.hell===true||HELL.test(o.id)):o._hell}

var loch=null,schein=null,bild=null,stempel=null,AN='',STUFE=-1,MESS={gemischt:0,lichter:0,ms:0,max:0,bytes:0};
var jetzt=function(){return root.performance.now()};
function stunde(){var G=root.L4GEB;return G&&G.stunde?G.stunde():12}
function nacht(h){return h>=19.6||h<6.3}
function leinwand(w,h){MESS.bytes+=w*h*4;return L4._leinwand(w,h)}
function anlegen(){if(bild)return;loch=leinwand(BW,BH);schein=leinwand(BW,BH);bild=leinwand(BW,BH);stempel={}}
// Weicher Fleck, einmal je Farbe gemalt und danach nur gestreckt
function fleck(farbe){var c=stempel[farbe];if(c)return c;c=stempel[farbe]=leinwand(64,64);var g=c.getContext('2d'),v=g.createRadialGradient(32,32,2,32,32,32);v.addColorStop(0,'rgba('+farbe+',1)');v.addColorStop(.35,'rgba('+farbe+',.72)');v.addColorStop(.7,'rgba('+farbe+',.22)');v.addColorStop(1,'rgba('+farbe+',0)');g.fillStyle=v;g.fillRect(0,0,64,64);return c}
function lichter(n){var da={},L=L4.lebendes(),i,k='';for(i=0;i<L.length;i++)da[L[i].id]=1;var A=LICHT.filter(function(l){return da[l[0]]&&(n||l[9])&&(!l[10]||l[10]())});A.forEach(function(l){k+=LICHT.indexOf(l)+','});return{A:A,k:k}}
// Löcher und Schein malen (nur wenn sich die Lichter ändern)
function lichterMalen(A){var a=loch.getContext('2d'),b=schein.getContext('2d');a.globalAlpha=b.globalAlpha=1;a.clearRect(0,0,BW,BH);b.clearRect(0,0,BW,BH);
 A.forEach(function(l){var x=l[2]/F,y=l[3]/F,w=l[4]/F,h=l[5]/F;a.globalAlpha=l[6];b.globalAlpha=l[8];
  if(l[1]==='o'){a.drawImage(fleck('0,0,0'),x-w,y-h,2*w,2*h);b.drawImage(fleck(l[7]),x-w,y-h,2*w,2*h)}else{a.fillStyle='#000';a.fillRect(x,y,w,h);b.fillStyle='rgb('+l[7]+')';b.fillRect(x,y,w,h)}})}
// Aufteilung für kern.js: Rechtecke [x0, y0, x1, y1, Licht?] in Bildpunkten des Nachtbilds. Ohne Licht genügt eine Fläche in FARBE. Raster 16 Punkte, gleiche Nachbarn werden zusammengefasst
function aufteilen(A){var R=16,nx=Math.ceil(BW/R),ny=Math.ceil(BH/R),m=new Uint8Array(nx*ny),o=[],x,y,i;
 A.forEach(function(l){var r=l[1]==='o',x0=(r?l[2]-l[4]:l[2])/F-2,y0=(r?l[3]-l[5]:l[3])/F-2,x1=(l[2]+l[4])/F+2,y1=(l[3]+l[5])/F+2;
  for(var yy=Math.max(0,Math.floor(y0/R));yy<ny&&yy*R<y1;yy++)for(var xx=Math.max(0,Math.floor(x0/R));xx<nx&&xx*R<x1;xx++)m[yy*nx+xx]=1});
 for(y=0;y<ny;y++)for(x=0;x<nx;x++){i=y*nx+x;var v=m[i];if(v===2)continue;var w=1,h=1;while(x+w<nx&&m[i+w]===v)w++;
  aussen:while(y+h<ny){for(var k=0;k<w;k++)if(m[i+h*nx+k]!==v)break aussen;h++}
  for(var b=0;b<h;b++)for(k=0;k<w;k++)m[i+b*nx+k]=2;o.push([x*R,y*R,Math.min(BW,(x+w)*R),Math.min(BH,(y+h)*R),v])}
 return o}
function mischen(h){var t0=jetzt(),t=ton(h),g=bild.getContext('2d');g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,BW,BH);g.fillStyle='rgba('+t.slice(0,3).map(Math.round).join(',')+','+t[3].toFixed(3)+')';FARBE=g.fillStyle;g.fillRect(0,0,BW,BH);
 g.globalCompositeOperation='destination-out';g.drawImage(loch,0,0);g.globalCompositeOperation='source-over';g.globalAlpha=Math.min(1,t[3]/.42);g.drawImage(schein,0,0);g.globalAlpha=1;
 MESS.gemischt++;MESS.ms=jetzt()-t0;MESS.max=Math.max(MESS.max,MESS.ms)}
var FARBE='',E={c:null,farbe:'',hell:hell,w:BW,h:BH,felder:[],weich:true,schwenk:schwenk};
// Beim Wischen und Zoomen (zwei Kamerawechsel dicht hintereinander) wird hart gestreckt, spätestens eine halbe Sekunde nach dem letzten kommt einmal das weiche Bild
var KX=0,KY=0,KS=0,KT=-1e9;
function schwenk(x,y,s){if(x===KX&&y===KY&&s===KS){if(jetzt()-KT>200)E.weich=true;return}KX=x;KY=y;KS=s;var t=jetzt();E.weich=t-KT>200;KT=t}
function stufe(h){var s=Math.floor(h*10+1e-6),q=ton(s/10)[3];return q<=.004?-1:q>=TIEF?(nacht(h)?1000:s):s}      // tiefe Nacht ist eine einzige Stufe: kein Neumalen
// Nur ein ganz neu gemaltes Bild darf die Farbe wechseln, sonst stünden zwei Dunkelheiten nebeneinander
L4.nachtbild=function(ganz){if(ganz){var h=stunde(),s=stufe(h);if(s<0){STUFE=-1;AN='';E.c=null;return null}anlegen();var l=lichter(nacht(h));
  if(l.k!==AN||s!==STUFE){if(l.k!==AN||STUFE<0){lichterMalen(l.A);E.felder=aufteilen(l.A);MESS.lichter=l.A.length}AN=l.k;STUFE=s;mischen(s===1000?0:s/10)}E.c=bild;E.farbe=FARBE}
 return E.c?E:null};
// Viermal je Sekunde nachsehen, ob die Stunde weiter ist oder ein Licht dazukam
function nachsehen(){if(!L4.laeuft||!L4.laeuft())return;var h=stunde(),s=stufe(h);if(s!==STUFE||E.c&&!E.weich&&jetzt()-KT>200||s>=0&&lichter(nacht(h)).k!==AN)L4.neuZeichnen()}
if(root.setInterval&&root.document)root.setInterval(nachsehen,250);
root.L4NACHT={LICHT:LICHT,VERLAUF:VERLAUF,ton:ton,stufe:stufe,hell:hell,mess:MESS,masse:[BW,BH,F],felder:function(){return E.felder},weich:function(){return E.weich},an:function(){return AN},stufeJetzt:function(){return STUFE}};
})(typeof self!=='undefined'?self:this);
