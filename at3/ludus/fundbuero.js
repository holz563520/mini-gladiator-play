// WAS DIE DATEI TUT: Phase TD „Lost & Found“ (TASCHENDIEB_FAHRPLAN.md, Schritt TD3): das Fundbüro der Taschendiebe am Markt und acht Verstecke auf dem ganzen Spielfeld. self.L4FUND, reine Darstellung.
// · Platz (nachgemessen 22.12.2026): Verschlag x 604 bis 682, Fußlinie y 1704, zwischen Laderampe und Laufspur der Karrenknechte (x 694 bis 722). Auf dem Grasstreifen daneben Schlüsselbrett und Glöckchenmantel.
//   Drei Lagen: Rückwand mit Regal (fy 1686), die Diebe hinter der Theke (y 1697), Theke, Pfosten und Dach (fy 1704). Leer, mit einem und mit zwei Dieben, nachts Klappe zu und Laterne an.
// · Feste Schnittstelle: PLAETZE [{nr, x, y}], theke {x, y}, mantel {x, y, ueben}, regal(liste), verstecke [{id, x, y, fy, vor, rein(p), raus(p)}], leben(an). Dazu besetzt(n), frei(id), lage(id).
// · Verstecke arbeiten mit jeder Figur aus L4.figur, die sich um ihr eigenes x, y malt: rein(p) nimmt ihr Malen in die Hand (springen, sinken, beschneiden, hervorlugen), raus(p) gibt es zurück.
//   Gemessen wird die Figur einmal beim Verstecken (Scheitel), darum passen Große, Kleine und Dicke. Kein Zeitgeber: Alles folgt aus der Uhr beim Malen, ungesehen kostet es nichts.
// · Hund und Ratte sind die Tiere aus leben.js, nichts davon ist neu gemalt. Wind und Pendel aus markt.js.
// Nichts im Spielstand. Notausschalter ?td3=0, ?td=0. Texte: sprache/diebe-en.json, Abschnitt „platz“. Werkzeug tools/td-stand.cjs, Test tests/at3-td3.cjs.
(function(root){
'use strict';
var FY=1704,X0=604,X1=682;
var PLAETZE=[{nr:0,x:629,y:1697},{nr:1,x:658,y:1697}],THEKE={x:662,y:1719},MANTEL={x:732,y:1656,ueben:{x:712,y:1659}};
// Verstecke: x, y = Fußpunkt darin, vor = davor (von hier hinein, hierhin heraus), fy = Zeichenlage, w/h = Sperrfläche der eigenen Dinge
var VER=[
 {id:'fass',x:1010,y:2006,fy:2006.5,vor:{x:1010,y:1986},sperr:[994,1996,32,10]},
 {id:'heu',x:978,y:1101,fy:1101.5,vor:{x:932,y:1108}},
 {id:'plane',x:1012,y:1672,fy:1672.5,vor:{x:966,y:1664},sperr:[982,1662,60,10]},
 {id:'koepfe',x:1291,y:1555,fy:1555.5,vor:{x:1326,y:1580},sperr:[1276,1548,30,10]},
 {id:'statue',x:914,y:826,fy:847.5,vor:{x:914,y:864},sperr:[894,834,40,14]},
 {id:'barde',x:877,y:1488,fy:1488.4,vor:{x:844,y:1484}},
 {id:'sarg',x:512,y:383,fy:384.5,vor:{x:512,y:404},sperr:[496,376,32,10]},
 {id:'vogelscheuche',x:MANTEL.x,y:MANTEL.y,fy:MANTEL.y+.1,vor:{x:732,y:1670},sperr:[720,1648,24,10]}];
var HOPP=280,SINK=240,RAUS=340;
// Lugen: meist geduckt, alle paar Sekunden kurz hoch. ms seit dem Verstecken, n = Nummer des Verstecks (eigenes Tempo)
function lugen(ms,n){var T=4300+n*370,u=(ms+n*900)%T/T;return u<.62?0:u<.67?(u-.62)/.05:u<.9?1:u<.95?(.95-u)/.05:0}
var GEO={PLAETZE:PLAETZE,theke:THEKE,mantel:MANTEL,VER:VER,FUSS:{x:X0-2,y:FY-16,w:X1-X0+4,h:16},HOPP:HOPP,SINK:SINK,RAUS:RAUS,lugen:lugen};
if(typeof module!=='undefined'&&module.exports){module.exports=GEO;return}

var L4=root.L4,LOC=root.location&&root.location.search||'';if(!L4||!L4.MV||!root.L4MARKT||!L4MARKT.werk||/[?&](td|td3)=0(?![0-9])/.test(LOC))return;
var D=root.document,SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var Wz=L4MARKT.werk,R=Wz.R,al=Wz.al,oval=Wz.oval,linie=Wz.linie,brett=Wz.brett,pfosten=Wz.pfosten,schatten=Wz.schatten,hs=Wz.hs,klein=Wz.klein,kleinB=Wz.kleinB,shade=Wz.shade,seil=Wz.seil,pend=Wz.pend,O=Wz.O,MASS=L4.MASS,TX=null;
var ZEIT=null,NACHT=null,LEBT=true,N=0,LISTE=[],M={bereit:false,fehler:'',bytes:0,bilder:0,ms:0,max:0};
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function nacht(){if(NACHT!=null)return NACHT;var G=root.L4GEB;return!!(G&&G.nacht&&G.nacht())}
function wind(x){return L4MARKT.leben.w(x)||0}
function blatt(w,h){M.bytes+=w*h*4;return Wz.leinwand(w,h)}
function mal(w,h,f){var c=blatt(w,h);f(c.getContext('2d'));return c}
function poly(g,Q,c){var y0=1e9,y1=-1e9,y,i;Q.forEach(function(p){y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});for(y=Math.round(y0);y<Math.round(y1);y++){var X=[],m=y+.5;for(i=0;i<Q.length;i++){var a=Q[i],b=Q[(i+1)%Q.length];if((a[1]>m)!==(b[1]>m))X.push(a[0]+(m-a[1])*(b[0]-a[0])/(b[1]-a[1]))}X.sort(function(p,q){return p-q});for(i=0;i+1<X.length;i+=2)R(g,X[i],y,X[i+1]-X[i],1,typeof c==='function'?c(y,(y-y0)/(y1-y0)):c)}}
function zettel(g,x,y,Z,o){o=o||{};var w=0,h=Z.length*6+4;Z.forEach(function(z){w=Math.max(w,kleinB(z))});w+=6;R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,o.f||'#eadfbd');R(g,x,y,w,1,'#fbf4dc');R(g,x,y+h-1,w-3,1,'#cdbf98');R(g,x+w-3,y+h-3,3,3,'#b9a878');Z.forEach(function(z,i){klein(g,z,x+w/2+.5,y+2+i*6,i===o.rot?'#a3271c':'#33220f')});if(!o.ohneNagel)R(g,x+w/2-1,y-2,2,2,'#8a2a1e');return w}
function zettelB(Z){return Z.reduce(function(a,z){return Math.max(a,kleinB(z))},0)+6}
function zettelM(g,cx,y,Z,o){return zettel(g,Math.round(cx-zettelB(Z)/2),y,Z,o)}
// Festes Bild in Weltkoordinaten; gebacken im Häppchentakt von kern.js
function bild(id,x,y,w,h,fy,m,o){M.bytes+=w*h*4;return L4.bild(Object.assign({id:'td3-'+id,x:x,y:y,w:w,h:h,fy:fy,male:function(g){g.translate(-x,-y);m(g)}},o||{}))}
function tafel(id,x,y,w,h,fy,m){return L4.bild({id:'td3-'+id,x:x,y:y,w:w,h:h,fy:fy,neu:m,img:mal(w,h,function(g){g.translate(-x,-y);m(g)})})}
// ruhig = Bilder je Sekunde, solange m false meldet (nichts oder wenig bewegt sich). Alle Takte sind Teiler von 8: Mehrere Teile fallen auf dasselbe Bild, statt jedes Bild neu malen zu lassen
function leben(id,x,y,w,h,fy,fps,m,oben,ruhig){var l=L4.leben({id:'td3-'+id,ebene:oben?'oben':'sortiert',fy:fy,fps:fps,rect:{x:x,y:y,w:w,h:h},male:function(g){var t0=root.performance.now();g.imageSmoothingEnabled=false;var an=m(g,jetzt()/1000);if(ruhig)l.fps=an===false?ruhig:fps;mess(t0)}});return l}
function mess(t0){t0=root.performance.now()-t0;M.bilder++;M.ms+=(t0-M.ms)/Math.min(M.bilder,200);if(t0>M.max)M.max=t0}

// ══════ Boden ══════ festgetretene Erde vor der Theke, Schleichspur nur aus Zehen, Kreis um die Vogelscheuche
function bodenMalen(g){var i,x,y;
 for(i=0;i<260;i++){x=600+hs(i*1.7)*96;y=1690+hs(i*3.1)*38;al(g,.45,function(){R(g,x,y,1+hs(i)*2,1,hs(i*5)>.5?'#8a6a3e':'#dcc08a')})}
 al(g,.26,function(){oval(g,643,1705,44,6,'#3a2814');oval(g,664,1716,20,5,'#5a4020')});
 for(i=0;i<190;i++){var a=hs(i*2.3)*6.3,r=.55+hs(i*4.1)*.5;x=728+Math.cos(a)*22*r;y=1659+Math.sin(a)*8*r;al(g,.8,function(){R(g,x,y,2,1,hs(i*7)>.4?'#a9854f':'#8f6f3f')})}      // im Kreis herumgeschlichen, das Gras hat aufgegeben
 for(i=0;i<9;i++){var u=i/8;x=752-u*66;y=1694+Math.sin(u*2.6)*20;al(g,.62,function(){for(var k=0;k<4;k++)R(g,x-k,y+(i&1?4:0)+(k===1||k===2?-1:0),1,1,'#4a3318')})}      // nur Zehen
 al(g,.75,function(){[[671,1724,9,1],[684,1724,7,1],[695,1725,8,1]].forEach(function(q){R(g,q[0],q[1],q[2],q[3],'#efe6cc')})});klein(g,TX.boden,688,1727,'#efe6cc');
 [[612,1712],[676,1709],[701,1719],[655,1721]].forEach(function(q,j){R(g,q[0],q[1],2,1,j&1?'#d8b04a':'#e8e0cc');R(g,q[0],q[1]+1,2,1,'#6b4a22')})}

// ══════ Fundsachen ══════ je Form höchstens 8 × 9; Mitte unten (x, b). TD0 und TD7 können ein eigenes Bild mitgeben ({img})
var FORM={
 auge:function(g,x,b){oval(g,x,b-4,4,4,O);oval(g,x,b-4,3,3,'#f2ede0');R(g,x-1,b-5,3,3,'#3f7fa0');R(g,x,b-4,1,1,O)},
 ring:function(g,x,b){oval(g,x,b-3,3,3,O);oval(g,x,b-3,2,2,'#e0b040');R(g,x-1,b-4,2,2,'#4a3018');R(g,x-1,b-8,3,2,'#c8362a')},
 brief:function(g,x,b){R(g,x-4,b-7,8,7,O);R(g,x-3,b-6,6,5,'#efe4c4');R(g,x-2,b-5,4,1,'#8a6a4a');R(g,x-2,b-3,3,1,'#8a6a4a');R(g,x+2,b-6,2,5,'#6b4a2c')},
 schluessel:function(g,x,b){oval(g,x,b-7,2,2,O);R(g,x-1,b-6,2,6,O);R(g,x,b-8,1,7,'#b8bfc2');R(g,x+1,b-2,2,1,'#b8bfc2');R(g,x+1,b-4,1,1,'#b8bfc2')},
 fuss:function(g,x,b){R(g,x-3,b-8,4,6,O);R(g,x-3,b-3,7,3,O);R(g,x-2,b-7,2,6,'#c98f62');R(g,x-2,b-2,5,1,'#c98f62');R(g,x-2,b-8,2,1,'#b3261c')},
 hand:function(g,x,b){R(g,x-3,b-6,7,6,O);R(g,x-2,b-5,5,4,'#c98f62');for(var i=0;i<4;i++){R(g,x-3+i*2,b-9,1,4,O);R(g,x-2+i*2,b-8+(i&1),1,3,'#dba678')}R(g,x-2,b-1,5,1,'#8a6a4a')},
 zahn:function(g,x,b){R(g,x-3,b-6,6,4,O);R(g,x-2,b-5,4,3,'#f0e8d0');R(g,x-2,b-2,1,2,'#f0e8d0');R(g,x+1,b-2,1,2,'#f0e8d0');R(g,x-1,b-5,1,1,'#d8b04a')},
 beutel:function(g,x,b){oval(g,x,b-3,4,3,O);oval(g,x,b-3,3,2,'#a0653a');R(g,x-1,b-8,3,2,'#c98a50');R(g,x-1,b-6,3,1,'#d8b04a')},
 sandale:function(g,x,b){R(g,x-4,b-2,8,2,O);R(g,x-3,b-2,6,1,'#a17848');linie(g,x-2,b-5,x+2,b-3,'#6b4a2c',1);linie(g,x+1,b-5,x-1,b-3,'#6b4a2c',1)},
 wuerfel:function(g,x,b){R(g,x-3,b-6,6,6,O);R(g,x-2,b-5,4,4,'#efe6cc');R(g,x-2,b-5,1,1,'#b3261c');R(g,x+1,b-2,1,1,'#b3261c');R(g,x,b-4,1,1,O)},
 flasche:function(g,x,b){R(g,x-1,b-9,3,3,O);oval(g,x,b-3,3,3,O);oval(g,x,b-3,2,2,'#4f8a6a');R(g,x,b-8,1,4,'#6fb08a');R(g,x-1,b-4,1,2,'#a8e0c0')},
 loeffel:function(g,x,b){R(g,x-1,b-5,3,5,O);R(g,x,b-6,1,6,'#c9ced0');oval(g,x,b-7,2,2,O);oval(g,x,b-7,1,1,'#e4e8ea')},
 kamm:function(g,x,b){R(g,x-4,b-6,8,6,O);R(g,x-3,b-5,6,2,'#d8c9a0');for(var i=0;i<3;i++)R(g,x-3+i*2,b-3,1,2,'#d8c9a0')},
 peruecke:function(g,x,b){oval(g,x,b-4,4,4,O);oval(g,x,b-4,3,3,'#c8782a');R(g,x-3,b-2,2,2,'#a85a1c');R(g,x+2,b-2,2,2,'#a85a1c');R(g,x-1,b-7,2,1,'#e8a050')},
 buendel:function(g,x,b){oval(g,x,b-3,4,3,O);oval(g,x,b-3,3,2,'#7a5a7a');R(g,x-1,b-8,3,3,O);R(g,x,b-7,1,2,'#a88aa8');R(g,x-2,b-3,1,1,'#d8b04a');R(g,x+1,b-4,1,1,'#d8b04a')}};
// TD0: 29 Gegenstände als eigene Pixelbilder (je Buchstabe ein Farbton, Umriss kommt von selbst), die übrigen elf haben oben eine Form
var PF={w:'#f2ede0',g:'#c2c9cc',G:'#7d8487',y:'#e8b83c',Y:'#a87a1c',r:'#c8362a',b:'#a17848',B:'#5d4028',s:'#d29a6c',n:'#6f9a3e',u:'#4f8fb0',p:'#eadfbd',v:'#8a5a8a',k:'#24170c'},PIX={'shopping-list':'ppppp/pnBBp/ppppp/pnBBp/ppppp/prBBp/ppppp','harbour-map':'puuppp/uuppbp/uppbpp/uubppp/uurppp','recipe':'pppppp/pBBBpp/pprrpp/prrrrp/pprrpp/pBBBBp','tax-receipt':'ppppp/pyBBp/pBBBp/prrrp/prprp/prrrp/p.p.p','thumb':'.sss./.swws/.ssss/gggggg/gGgGgg/.gggg/.gGgg','saint-finger':'.yyy./y.s.y/..w../..s../..s../.yyy./yyyyy','gold-toothpick':'.....y/....y./...y../..y.../.yY.../yY....','spare-nose':'..ss../..ss../.sss../.ssss./ssssss/sBssBs','sea-air':'.bbbb./.wwww./wuuuuw/w.uu.w/wu..uw/wuuuuw/.wwww.','hook':'.ggg./g...g/....g/...gg/..gg./.bbb./.bBb.','rope-end':'.pp.../pBpp../.ppBp./...pp./.pBp../ppp...','arrowhead':'..g../..gg./.gGg./ggGgg/g.G.g/..b../..b..','whistle':'....yy/.yyyyy/yykyyy/yYYy../.yy...','last-words':'bppppb/bpBBpb/.pBBp./.pBBp./bprrpb/bppppb','turnip':'.n.n./..n../.vvv./vwwwv/wkwkw/wwwww/.wkw./..w..','cowbell':'..BB../.yyyy./.yyYy./yyyyYy/yyyyYy/YYYYYY/..kk..','scarecrow-button':'.bbbb./bbbbbb/bkbbkb/bbbbbb/bkbbkb/.bbbb.','bent-nail':'ggggg./..g.../..g.../..gg../...gg./....gg','tiny-anvil':'gggggg/GGGGGg/..GGg./..GG../.GGGG./GGGGGG','sausage':'..rr../.rrrr./.rwrr./rrrr../rrwr../pprr../.pp...','stamp':'..bb../..bb../.bbbb./.BBBB./bbbbbb/rrrrrr','school-report':'pppppp/pBBBBp/pprrrp/pprppp/pprrpp/pprppp/pppppp','pocket-urn':'..gg../.gggg./..GG../.vvvv./vvyyvv/vvvvvv/.vvvv.','prayer':'p....p/pp..pp/pBppBp/pBppBp/ppppup/pppppp','own-portrait':'yyyyyy/yBBBBy/yBssBy/yBssBy/yrrrry/yyyyyy','boiled-egg':'..ww../.wwww./.wwww./wwyyww/wwyyww/.wwww.','medal':'rr.rr/.rwr./..r../.yyy./yyYyy/yYYYy/.yyy.','ear-necklace':'p...p/p...p/.p.p./sspss/sBpBs/.s.s.','coffin-string':'bbbbbb/.wwww./.wGww./.wwGw./.wwww./bbbbbb'};
function pixel(k){var Z=PIX[k].split('/');return function(g,x,b){var x0=x-3,y0=b-Z.length;[1,0].forEach(function(u){Z.forEach(function(z,j){for(var i=0;i<z.length;i++)if(z[i]!=='.')u?R(g,x0+i-1,y0+j-1,3,3,O):R(g,x0+i,y0+j,1,1,PF[z[i]])})})}}
for(var pk in PIX)FORM[pk]=pixel(pk);
var WORT=[['auge',/eye|monocle|lens/i],['schluessel',/key/i],['brief',/letter|note|map|recipe|poem|will|list|receipt|book|scroll/i],['fuss',/foot|toe|leg/i],['hand',/hand|finger|glove|thumb/i],['zahn',/tooth|teeth|dentur/i],['sandale',/sandal|shoe|boot/i],['wuerfel',/dice|die\b|game/i],
 ['flasche',/bottle|perfume|potion|vial|oil|wine|tear/i],['loeffel',/spoon|knife|fork/i],['kamm',/comb|brush/i],['peruecke',/wig|hair|beard/i],['ring',/ring|brooch|amulet|medal|chain|necklace|earring/i],['beutel',/purse|pouch|bag|coin/i]];
function formVon(s){s=String(s||'');if(FORM[s])return s;for(var i=0;i<WORT.length;i++)if(WORT[i][1].test(s))return WORT[i][0];return'buendel'}
var FX=611,FYO=1641,FW=11,FH=14,AUGE=3;      // Regal: 6 × 2 Fächer; in Fach 4 liegt das Glasauge, solange dort keine Beute steht
function regalMalen(g){var i;for(i=0;i<12;i++){var x=FX+(i%6)*FW,y=FYO+(i/6|0)*FH,e=LISTE[i];R(g,x,y,FW-1,FH-2,'#2b1c10');R(g,x,y,FW-1,2,'#1a100a');R(g,x+1,y+FH-4,FW-3,1,'#4a331e');
  if(e){if(e.img)g.drawImage(e.img,x+1,y+FH-12,8,9);else FORM[formVon(typeof e==='string'?e:e.form||e.ding||e.name)](g,x+4,y+FH-3)}
  else if(i===0){for(var k=0;k<6;k++){linie(g,x,y+k,x+6-k,y,'#7d7466',1);k++}}                                   // Spinnweben: eröffnet und schon verlassen
  else if(i===2||i===7||i===10)al(g,.5,function(){R(g,x+3,y+FH-7,4,3,'#6b573c');R(g,x+4,y+FH-8,2,1,'#6b573c')});  // heller Fleck im Staub: hier lag eben noch etwas
  else if(i===8){R(g,x+1,y+FH-5,8,2,'#a17848');R(g,x+1,y+FH-6,5,1,'#c9ced0');R(g,x+6,y+FH-7,2,2,'#f0c64e')}      // Mausefalle, für Kollegen
  else if(i===5){R(g,x+3,y+5,4,5,'#7a5a3c');R(g,x+3,y+3,1,3,'#94704c');R(g,x+5,y+3,1,3,'#94704c')}}
 for(i=0;i<=2;i++){R(g,FX-2,FYO-2+i*FH,6*FW+2,2,'#8c6740');R(g,FX-2,FYO-2+i*FH,6*FW+2,1,'#b58a58')}for(i=0;i<=6;i++){R(g,FX-1+i*FW-1,FYO,1,2*FH-2,'#6b4a2c')}}

// ══════ Der Verschlag ══════ alles daran hat einmal jemand anderem gehört
function hintenMalen(g){var i;schatten(g,646,1703,44,4,.3);R(g,X0+2,1636,X1-X0-4,56,O);
 for(i=0;i<9;i++)brett(g,X0+3+i*8,1637,7,53,['#5d4028','#6b4a2c','#4f6470','#5d4028','#6e4f30','#7a3a34','#5d4028','#66482a','#58422c'][i],i*7+2,{ohneNagel:1});
 al(g,.4,function(){R(g,X0+2,1636,X1-X0-4,8,'#120a05');R(g,X0+2,1636,5,56,'#120a05');R(g,X1-7,1636,5,56,'#120a05')});
 R(g,X0+3,1686,X1-X0-6,6,'#4a3520')}
var DACH=[[0,'#3f6a86',3],[9,'#46738f',5],[18,'#3f6a86',2],[27,'#8a5a34',6],[35,'#9a6a3e',1],[43,'#a8402e',4],[51,'#8f3426',7],[59,'#a8402e',2],[67,'#7d8a5a',5],[75,'#6b7a4c',0]];
function vornMalen(g){var i,x,y;
 pfosten(g,X0,1626,FY,4,3.1,1);pfosten(g,X1-4,1628,FY,4,8.7,-1);
 // Theke: Platte, Vorderwand aus einer Haustür (Klopfer noch dran), Schublade und Kistendeckel
 brett(g,X0+3,1683,30,20,'#7a3f2c',11);R(g,X0+7,1686,9,14,shade('#7a3f2c',.78));R(g,X0+20,1686,9,14,shade('#7a3f2c',.78));oval(g,X0+18,1692,2,3,O);oval(g,X0+18,1692,1,2,'#d8b04a');
 brett(g,X0+34,1683,40,9,'#8c6740',23);brett(g,X0+34,1693,40,10,'#6d5a3c',31);R(g,X0+51,1696,6,2,O);R(g,X0+52,1696,4,1,'#c9ced0');for(i=0;i<5;i++)R(g,X0+36+i*8,1701,3,2,shade('#6d5a3c',.7));
 brett(g,X0-3,1677,X1-X0+6,5,'#a17848',14);R(g,X0-2,1682,X1-X0+4,1,'#3a2614');
 [[0,1],[7,1],[38,2],[59,1]].forEach(function(q){R(g,X0+8+q[0],1678,2+q[1],1,'#6b4a2c')});      // Kratzer: hier hat sich jemand an seinem Ring festgehalten
 // Dach: fremde Haustür mit Nummer, Bretter, ein Stück Tempelziegel, ein Fensterladen. Jede Kante ausgefranst
 for(i=0;i<DACH.length;i++){var d=DACH[i],o=1618+Math.round(i*.35),u=1637+d[2];x=X0-7+d[0];brett(g,x,o,i===9?14:8,u-o,d[1],i*5+3,{ohneNagel:1});
  if(i>4&&i<8)for(y=o+3;y<u;y+=5){R(g,x,y,8,1,'#5e1f16');R(g,x,y+1,8,1,'#c65a40')}
  if(i>7)for(y=o+2;y<u;y+=3)R(g,x,y,i===9?14:8,1,'#4c5a34');
  for(var k=0;k<4;k++)R(g,x+k*2+(i&1),u,1,1+hs(i*4+k)*3,shade(d[1],.6))}
 R(g,X0-7,1617,94,2,O);R(g,X0-6,1617,92,1,'#caa070');
 R(g,X0-1,1626,7,7,O);R(g,X0,1627,5,5,'#e8dcb8');klein(g,'7',X0+3,1627,'#2a190c');R(g,X0+14,1630,3,3,O);R(g,X0+15,1631,1,1,'#f0c64e');
 oval(g,X0+37,1628,5,5,O);oval(g,X0+37,1628,4,4,'#9aa19c');oval(g,X0+37,1628,2,2,'#7a241a');      // geflickt mit einem Rundschild
 linie(g,X0+22,1622,X0+28,1636,'#d9c08a',1);for(i=0;i<4;i++)R(g,X0+21+i*2,1625+i*3,4,1,'#d9c08a');
 al(g,.34,function(){R(g,X0+4,1641,X1-X0-8,3,'#0f0804')});
 // Name
 linie(g,X0+8,1606,X0+8,1619,'#4a3018',2);linie(g,X1-10,1604,X1-10,1620,'#4a3018',2);
 var nb=kleinB(TX.name)*2+12,nc=Wz.leinwand(nb+4,20),ng=nc.getContext('2d');brett(ng,2,2,nb,15,'#8a5f34',21);ng.setTransform(2,0,0,2,0,0);klein(ng,TX.name,(nb+4)/4+.5,3,'#24150b');ng.setTransform(2,0,0,2,-1,-1);klein(ng,TX.name,(nb+4)/4+.5,3,'#fff0c4');ng.setTransform(1,0,0,1,0,0);
 for(i=0;i<nb+4;i++)g.drawImage(nc,i,0,1,20,632-(nb>>1)+i,1602-Math.round(i*.022),1,20);      // schief aufgehängt, Bildpunkte bleiben scharf
 // Unterzeile auf der Theke
 var w=zettelB(TX.unter)+2,xx=Math.round(655-w/2);brett(g,xx,1685,w,16,'#33291f',9);TX.unter.forEach(function(z,j){klein(g,z,656,1688+j*6,j?'#f0c64e':'#f3e2b8')});
 // Hölzerne Hand über der Ecke, zwei Finger spitz: daran hängt der Beutel (bewegt, unten)
 g.save();g.translate(4,0);
 poly(g,[[X1-3,1626],[X1-1,1616],[X1+7,1608],[X1+15,1608],[X1+14,1614],[X1+8,1616],[X1+6,1626]],O);poly(g,[[X1-1,1625],[X1+1,1617],[X1+8,1610],[X1+13,1610],[X1+12,1613],[X1+6,1615],[X1+4,1625]],'#d0a468');
 R(g,X1+12,1609,6,3,O);R(g,X1+12,1610,5,1,'#e0b87c');R(g,X1+11,1612,6,3,O);R(g,X1+11,1613,5,1,'#c08f56');R(g,X1+4,1606,3,5,O);R(g,X1+5,1607,1,4,'#e0b87c');R(g,X1+7,1605,3,5,O);R(g,X1+8,1606,1,4,'#d0a468');R(g,X1-4,1623,11,4,O);R(g,X1-3,1624,9,2,'#7a1f2c');g.restore()}
// Aushang auf der Theke je nach Besetzung; Quittungsblock und Feder, wenn jemand arbeitet
function aushangMalen(g){if(N===0)zettelM(g,646,1655,TX.frei[0],{rot:0,ohneNagel:1});else{R(g,640,1673,10,5,O);R(g,641,1674,8,3,'#efe4c4');R(g,642,1675,5,1,'#8a6a4a');linie(g,648,1673,652,1667,'#e8e8e0',1);if(N===1)zettelM(g,646,1660,TX.frei[1],{rot:1,ohneNagel:1})}
 oval(g,611,1676,3,1,O);R(g,609,1673,5,3,'#5d4028');R(g,610,1672,3,1,'#f0c64e')}

// ══════ Nebendran ══════
function staenderMalen(g){var x=558;schatten(g,576,1696,16,3,.3);pfosten(g,574,1622,1697,4,5.3,-1);
 // Steckbrief: Der Gesuchte trägt einen Sack. Jemand hat ihm einen Schnurrbart gemalt
 R(g,x+2,1620,32,39,O);R(g,x+3,1621,30,37,'#e6d8b0');R(g,x+3,1621,30,1,'#fbf4dc');R(g,x+29,1654,4,4,'#b9a878');klein(g,TX.wanted,x+18,1623,'#a3271c');
 R(g,x+9,1631,18,18,'#cdbd90');oval(g,x+18,1640,6,8,O);oval(g,x+18,1640,5,7,'#b2965c');R(g,x+14,1637,3,3,O);R(g,x+19,1637,3,3,O);R(g,x+14,1633,9,1,'#8f7543');R(g,x+12,1643,5,2,'#1a1a22');R(g,x+19,1643,5,2,'#1a1a22');R(g,x+10,1642,2,2,'#1a1a22');R(g,x+24,1642,2,2,'#1a1a22');R(g,x+15,1647,7,2,'#8f7543');klein(g,TX.wanted2,x+18,1651,'#33220f');
 R(g,x+17,1619,2,2,'#8a2a1e');
 // „Ring for service“ mit leerem Haken
 linie(g,578,1661,590,1661,'#4a3018',2);R(g,589,1662,1,4,'#8a8478');R(g,587,1665,3,1,'#8a8478');zettelM(g,577,1666,TX.glocke,{})}
function kisteMalen(g){var i;g.translate(-12,1);schatten(g,590,1708,18,3,.3);
 [[576,1691,'#8a5a3a'],[583,1688,'#4f5f6a'],[590,1690,'#a8402e'],[597,1689,'#7a6a4a'],[602,1692,'#5a4a6a']].forEach(function(q,j){R(g,q[0]-1,q[1],7,10,O);R(g,q[0],q[1]+3,5,6,q[2]);for(i=0;i<3;i++){R(g,q[0]-1+i*2,q[1]-3-(j+i&1),2,6,O);R(g,q[0]+i*2-(i?1:0),q[1]-2-(j+i&1),1,5,shade(q[2],1.2))}});
 var w=kleinB(TX.handschuhe)+4,x=Math.round(590-w/2);brett(g,x,1698,w,10,'#9a7448',41);klein(g,TX.handschuhe,591,1701,'#24150b');klein(g,TX.handschuhe,590,1700,'#fff0c4')}
function schluesselMalen(g){var i,j;schatten(g,696,1657,15,3,.28);pfosten(g,686,1616,1658,3,2.2,0);pfosten(g,705,1617,1658,3,6.1,0);brett(g,683,1618,28,24,'#6d4a2a',17);
 for(j=0;j<5;j++)for(i=0;i<12;i++){var x=684+i*2.2,y=1620+j*4.5,c=['#d8b04a','#b8bfc2','#8f866c','#c98a50'][(i*7+j*3)%4];R(g,x,y,1,1,O);R(g,x,y+1,1,2+((i+j)%2),c);if((i*5+j)%3===0)R(g,x+1,y+2,1,1,c)}      // 5 × 12 = 60, nachgezählt
 var w=zettelB(TX.schluessel);zettel(g,Math.round(697-w/2),1643,TX.schluessel,{rot:1,ohneNagel:1})}
// Glöckchenmantel: Pfahl und Querholz fest, der Mantel schwingt am Querholz
function pfahlMalen(g){schatten(g,732,1656,13,3,.32);pfosten(g,730,1612,1657,4,4.4,0);oval(g,732,1657,6,2,'#6b4f2a');R(g,727,1655,3,2,'#8f866c');R(g,735,1656,4,2,'#a39a7e')}
var GL=[[-13,9],[-10,20],[-5,30],[2,33],[8,28],[11,17],[13,8]];
function mantelMalen(g){var i,y;g.translate(20,2);      // Ursprung: Mitte des Querholzes
 brett(g,-15,-1,30,3,'#7d5834',5);
 for(y=0;y<38;y++){var b=y<9?9+y*.35:8.6+Math.sin(y*.5)*.7+y*.12,l=Math.round(-b),r=Math.round(b);R(g,l-1,y+1,r-l+2,1,O);R(g,l,y+1,r-l,1,y%9<1?'#3a3346':'#4a4258');R(g,l,y+1,2,1,'#655b78');R(g,r-2,y+1,2,1,'#332c40');R(g,-1+(y>>4),y+1,1,1,'#2a2434')}
 [-1,1].forEach(function(s){for(var k=0;k<8;k++)R(g,s>0?8+k:-9-k,1,1,10-k*.4,k===7?O:'#4a4258');R(g,s>0?15:-17,0,3,5,O);for(k=0;k<3;k++)R(g,(s>0?15:-17)+k,3,1,3+k%2,'#d6b96e')});      // Ärmel, Stroh statt Händen
 for(i=0;i<9;i++)R(g,-10+i*2.4,38,1,1+hs(i*3)*4,'#3a3346');
 R(g,-6,14,6,6,'#7a3a3e');R(g,-6,14,6,1,'#a05a5a');for(i=0;i<3;i++){R(g,-7+i*3,13,1,1,'#e8dcb8');R(g,-7+i*3,20,1,1,'#e8dcb8')}R(g,3,22,5,4,'#5a6a4a');
 linie(g,-10,24,10,23,'#8a6a3a',1);oval(g,5,28,4,4,O);oval(g,5,28,3,3,'#b07a44');R(g,4,23,3,2,'#d8b04a')}      // Gürtel mit Beutel
var MF=7,MA=.1;function mantelWinkel(k){return(k*2/(MF-1)-1)*MA}
function glocke(g,x,y,hell){R(g,x-1,y,3,4,O);R(g,x,y,1,3,hell?'#fff3b0':'#e8b83c');R(g,x-1,y+2,3,1,hell?'#ffe27a':'#c8952c');R(g,x,y+4,1,1,'#7a5518')}
function kopfMalen(g){g.translate(13,20);oval(g,0,-6,7,7,O);oval(g,0,-6,6,6,'#e2d4b8');oval(g,-1,-9,4,2.4,'#b85a92');R(g,-4,-7,2,2,O);R(g,2,-7,2,2,O);R(g,-3,-3,6,1,O);R(g,-1,-4,1,1,O);R(g,1,-4,1,1,O);hutMalen(g,0,-10)}      // eine Rübe mit ehrlichem Gesicht
function hutMalen(g,x,y){R(g,x-10,y-1,20,3,O);R(g,x-9,y-1,18,1,'#8a6a3a');R(g,x-6,y-8,12,8,O);R(g,x-5,y-7,10,6,'#7a5c34');R(g,x-5,y-3,10,1,'#a3271c');R(g,x-5,y-7,3,3,'#9a7848');R(g,x+2,y-9,1,3,'#d6b96e');R(g,x+4,y-8,1,2,'#d6b96e')}

// ══════ Dinge der Verstecke ══════
function rundFass(g,cx,b,h,w,c){for(var y=0;y<h;y++){var v=y/(h-1),bw=Math.round(w+Math.sin(v*Math.PI)*2.4);R(g,cx-bw-1,b-h+y,2*bw+3,1,O);for(var x=-bw;x<=bw;x++){var u=(x+bw)/(2*bw);R(g,cx+x,b-h+y,1,1,shade(c,(1.24-.62*u)*(((x+40)%6)===0?.74:1)*(.95+.1*hs(((x+40)/6|0)*3+(y>>3)))))}}
 [4,13,h-6].forEach(function(q){var bw=Math.round(w+Math.sin(q/(h-1)*Math.PI)*2.4);R(g,cx-bw-1,b-h+q,2*bw+3,3,'#2a2826');R(g,cx-bw,b-h+q,2*bw+1,1,'#6f6a62');R(g,cx-bw+3,b-h+q,5,1,'#a8a298')})}
var FASS={x:1010,b:2006,h:37,w:13};
function fassMalen(g){schatten(g,1012,2006,19,4,.34);rundFass(g,FASS.x,FASS.b,FASS.h,FASS.w,'#94652f');oval(g,FASS.x,FASS.b-FASS.h,FASS.w+1,3,O);oval(g,FASS.x,FASS.b-FASS.h,FASS.w-1,2,'#1b1008');zettelM(g,FASS.x,1984,TX.fass,{rot:1})}
function deckelMalen(g){oval(g,16,5,15,4,O);oval(g,16,4,14,3,'#a8763e');R(g,4,3,24,1,'#c99655');R(g,6,5,20,1,'#7d5630');R(g,14,0,5,3,O);R(g,15,1,3,1,'#c99655')}
var PL={x0:984,x1:1042,b:1672};
function planeMalen(g,voll){var x,y;schatten(g,1014,1672,32,4,.32);for(x=PL.x0;x<PL.x1;x++){var u=(x-PL.x0)/(PL.x1-PL.x0),h=voll?19+12*Math.exp(-Math.pow((u-.74)/.17,2))+4*Math.exp(-Math.pow((u-.35)/.2,2)):17+16*Math.exp(-Math.pow((u-.3)/.17,2))+8*Math.exp(-Math.pow((u-.74)/.13,2));
   h=Math.round(h*Math.min(1,Math.min(u,1-u)*9+.35));var o=PL.b-h,ende=PL.b-1+Math.round(hs(x>>1)*2);R(g,x,o-1,1,ende-o+2,O);for(y=o;y<ende;y++){var f=Math.sin(x*.42+y*.16)*.1+Math.sin(x*.17-y*.3)*.08;R(g,x,y,1,1,shade('#7f8a6a',1.12-(y-o)/h*.42+f+(hs(x*3+y)-.5)*.06))}R(g,x,o,1,1,'#aeb892')}
 if(!voll)[[996,1645],[1027,1650]].forEach(function(q){R(g,q[0],q[1],7,6,'#8c6f4a');R(g,q[0],q[1],7,1,'#b0916a');[0,2,4,6].forEach(function(k){R(g,q[0]+k,q[1]-1,1,1,'#e8dcb8');R(g,q[0]+k,q[1]+6,1,1,'#e8dcb8')})});
 [[PL.x0+1,1671],[PL.x1-3,1671]].forEach(function(q){R(g,q[0]-1,q[1]-5,3,7,O);R(g,q[0],q[1]-4,1,5,'#a17848')});zettelM(g,1019,1660,TX.plane,{rot:0})}
function schirmMalen(g){var x=1277,o=1521,b=1558;schatten(g,1291,1557,17,3,.28);[0,14].forEach(function(d,j){var y=o+j*2;R(g,x+d-1,y-1,15,b-y+1,O);R(g,x+d,y,13,b-y-3,j?'#b9a888':'#cfc0a0');for(var i=0;i<4;i++)R(g,x+d+2+i*3,y+2,1,b-y-6,j?'#a39272':'#b9a888');R(g,x+d,y,1,b-y-1,'#8c6740');R(g,x+d+12,y,1,b-y-1,'#6b4a2c');R(g,x+d,y,13,1,'#b58a58')});
 zettelM(g,1291,1530,TX.schirm,{ohneNagel:1})}
var SOC={x:914,b:847,o:823};
function sockelMalen(g){var x=SOC.x,o=SOC.o,i;schatten(g,x+3,SOC.b,25,5,.34);R(g,x-21,841,43,7,O);R(g,x-20,842,41,5,'#a9a08a');R(g,x-20,842,41,1,'#d4cbb2');R(g,x-17,o+3,35,19,O);R(g,x-16,o+4,33,17,'#b3aa92');R(g,x-16,o+4,3,17,'#cbc2aa');R(g,x+14,o+4,3,17,'#8f866f');R(g,x-19,o-1,39,6,O);R(g,x-18,o,37,4,'#c9c0a8');R(g,x-18,o,37,1,'#e8e0ca');
 for(i=0;i<30;i++)R(g,x-15+hs(i*3)*28,o+5+hs(i*7)*15,1+hs(i)*2,1,i%3?'#978e78':'#cfc6ae');linie(g,x+9,o,x+13,o+9,'#6f6753',1);R(g,x-20,844,6,3,'#6f7f4a');R(g,x-18,843,3,1,'#8a9a5c');[[-7,1],[3,1]].forEach(function(q){R(g,x+q[0],o+q[1],5,2,'#8f866f')});      // Fußabdrücke des Helden
 zettelM(g,x,836,TX.sockel,{rot:1,ohneNagel:1})}
var SA={x:512,b:384,h:66};
function sargForm(d){var x=SA.x,o=SA.b-SA.h;return[[x-7-d,o-d],[x+7+d,o-d],[x+14+d,o+17],[x+9+d,SA.b+(d>0?1:0)],[x-9-d,SA.b+(d>0?1:0)],[x-14-d,o+17]]}
function sargMalen(g){var x=SA.x,o=SA.b-SA.h;schatten(g,x+2,SA.b,19,4,.34);poly(g,sargForm(2),O);poly(g,sargForm(1),function(y){return shade('#7a4a2a',(y%7<1)?.75:1)});poly(g,sargForm(-1),'#160d08');poly(g,[[x-5,o+5],[x+5,o+5],[x+8,o+17],[x-8,o+17]],'#2c1a2a');R(g,x-6,o+10,12,4,O);R(g,x-5,o+10,10,3,'#8a3a4e');R(g,x-4,o+10,5,1,'#b8566a')}      // Kissen im Sarg, man ist ja kein Unmensch
function sargDeckelMalen(voll){return function(g){var x=SA.x,o=SA.b-SA.h;g.translate(20-x,2-o);poly(g,sargForm(1),O);poly(g,sargForm(0),function(y){return shade('#94602f',(y%9<1)?.78:1+((y*7)%5-2)*.02)});R(g,x-1,o+4,3,17,'#5d3a1e');R(g,x-5,o+9,11,3,'#5d3a1e');R(g,x-1,o+4,1,17,'#c08a4e');[[-7,3],[6,3],[-11,19],[11,19],[-7,61],[7,61]].forEach(function(q){R(g,x+q[0],o+q[1],1,1,'#e0d8c0')});if(voll)zettelM(g,x,o+30,TX.sargVoll,{rot:0})}}
function heuMalen(g){zettel(g,948,1085,TX.heu,{rot:1})}

// ══════ Verstecken ══════
var A={},VMAP={};      // vorgezeichnete lose Teile
function vor(id){return VMAP[id]}
function voll(id){var v=VMAP[id];return!!(v&&v.p)}
// Ist er schon hineingesprungen? Bis dahin bleiben Deckel, Sargdeckel, Plane und Rübenkopf, wo sie sind
function drin(id){var v=VMAP[id];return!!(v.p&&!(jetzt()-v.t0<HOPP))}
// Die Figur einmal für sich malen und messen: Scheitel über dem Fuß, Mitte des Kopfs. Das Bild wird nur für die Statue behalten
var MW=120,MH=128,MX=60,MY=112;
function messen(p,m0){var c=Wz.leinwand(MW,MH),g=c.getContext('2d',{willReadFrequently:true}),d,x,y,o=-1,l=MW,r=-1;g.imageSmoothingEnabled=false;g.save();g.translate(MX-p.x,MY-p.y);m0.call(p,g,jetzt()/1000);g.restore();d=g.getImageData(0,0,MW,MH).data;
 for(y=0;y<MH&&(o<0||y<o+7);y++)for(x=0;x<MW;x++)if(d[(y*MW+x)*4+3]>120){if(o<0)o=y;l=Math.min(l,x);r=Math.max(r,x)}
 return{h:o<0?MASS:Math.max(20,Math.min(100,MY-o)),kx:o<0?0:(l+r)/2-MX,bild:c}}
function stein(v){var g=v.m.bild.getContext('2d'),im=g.getImageData(0,0,MW,MH),d=im.data,i,n,l,k;for(i=0;i<d.length;i+=4){if(d[i+3]<90){d[i+3]=0;continue}n=i>>2;l=(d[i]*.3+d[i+1]*.55+d[i+2]*.15)/255;l=Math.min(1,l*1.5+.02);k=(hs(n*1.37)-.5)*.1;l=Math.max(0,Math.min(1,l+k));
  if(l>.3&&(n/MW|0)>MY-12&&hs(n*.31)>.6){d[i]=104;d[i+1]=122;d[i+2]=72}else{d[i]=44+l*196;d[i+1]=41+l*190;d[i+2]=36+l*172}d[i+3]=255}g.putImageData(im,0,0)}      // unten Moos
function rechteck(g,x,y,w,h){g.beginPath();g.rect(x,y,w,h);g.clip()}
function fig(g,v,x,y,t){g.save();g.translate(x-v.p.x,y-v.p.y);v.m0.call(v.p,g,t);g.restore()}
// Je Versteck: u = wie tief drin (0 bis 1), l = Lugen (0 bis 1), a = ms seit dem Verstecken
var ZEIG={
 fass:function(g,v,u,l,a,t){var rand=FASS.b-FASS.h,oben=u<1?v.m.h*(1-u)+2:2+l*9,y=rand-oben+v.m.h;g.save();rechteck(g,FASS.x-40,rand-90,80,91);fig(g,v,FASS.x-Math.round(v.m.kx),y,t);g.restore();g.drawImage(A.deckel,FASS.x-16,Math.round(Math.min(rand-3,rand-oben-4)))},
 heu:function(g,v,u,l,a,t){var o=1061-(u<1?v.m.h*.4*(1-u):-2)-Math.round(l*12);g.save();rechteck(g,960,1000,37,62);fig(g,v,v.x-Math.round(v.m.kx),o+v.m.h,t);g.restore();if(u>=1){for(var i=0;i<7;i++)R(g,v.x-7+i*2.2,o-2+(i*5%3),1,4,i%2?'#e8cf7a':'#c9a84a');R(g,v.x-9,o+1,4,1,'#e8cf7a')}},
 plane:function(g,v,u,l,a,t){if(u<1){g.save();rechteck(g,960,1560,110,1658-1560);fig(g,v,v.x,v.y+u*46,t);g.restore();return}g.drawImage(A.planeVoll,PL.x0-6,1632);var z=l>.5&&(a/160|0)%2?1:0;g.save();rechteck(g,PL.x0-20,1650,22,26);g.translate(PL.x0-13-z,1666);g.rotate(Math.PI/2);g.translate(-v.p.x,-v.p.y);v.m0.call(v.p,g,t);g.restore()},
 koepfe:function(g,v,u,l,a,t){var o=1506+Math.round((1-l)*2)-(1-u)*6;g.save();rechteck(g,1262,1440,58,1527-1440);fig(g,v,v.x-Math.round(v.m.kx)+Math.round(pend(a*.0011)*1.4),o+v.m.h,t);g.restore()},
 statue:function(g,v,u,l,a,t){var z=l>.9&&(a/90|0)%2?1:0,y=SOC.o+3;if(u<1){fig(g,v,v.x,y,t);return}g.drawImage(v.m.bild,v.x-MX+z,y-MY)},      // zittert, wenn die Nase juckt
 barde:function(g,v,u,l,a,t){g.save();rechteck(g,862,1400,37,1487-1400);fig(g,v,v.x+Math.round(l*7*u),v.y+Math.round(u*(7+Math.max(0,v.m.h-52))),t);g.restore()},
 sarg:function(g,v,u,l,a,t){var sp=u<1?Math.round(22*(1-u)):Math.round(l*10);g.save();rechteck(g,v.x-13,SA.b-SA.h-4,26,SA.h+4);fig(g,v,v.x-Math.round(v.m.kx+l*6*u),v.y-1,t);g.restore();if(u>=1){var f=1-l*.8;al(g,f*.6,function(){R(g,v.x-11,SA.b-61,22,58,'#0e0805')})}g.drawImage(u<1?A.sargAuf:A.sargZu,SA.x-20+sp,SA.b-SA.h-2)},
 vogelscheuche:function(g,v,u,l,a,t){var o=v.y-52,y=v.y+Math.round((o+v.m.h-v.y)*u);g.save();rechteck(g,v.x-40,v.y-130,80,132);fig(g,v,v.x-Math.round(v.m.kx*u),y,t);g.restore();if(u>=1)hutMalen(g,v.x,o+3-Math.round(l*2))}};
function rein(id,p){var v=VMAP[id];if(!v||!p||!p.male||v.p||p._td3)return 0;v.p=p;v.m0=p.male;v.alt={bw:p.bw,bh:p.bh,unten:p.unten,fy:p.fy};v.von={x:p.x,y:p.y};v.t0=jetzt();v.m=messen(p,v.m0);p._td3=id;if(id==='statue')stein(v);else v.m.bild=null;
 p.x=v.x;p.y=v.y;p.fy=Math.max(v.fy,v.von.y);p.bw=Math.max(64,Math.abs(v.von.x-v.x)+40);p.bh=Math.max(120,v.fy-v.von.y+110);p.unten=Math.max(14,v.von.y-v.fy+14);
 p.male=function(g,t){var t0=root.performance.now(),a=jetzt()-v.t0;g.imageSmoothingEnabled=false;if(a<HOPP&&a>=0){var k=a/HOPP,e=k*k*(3-2*k);if(k>.5)p.fy=v.fy;fig(g,v,v.von.x+(v.x-v.von.x)*e,v.von.y+(v.y-v.von.y)*e-Math.sin(k*Math.PI)*16,t)}
  else{if(!v.drin){v.drin=1;p.fy=v.fy;p.bw=64;p.bh=120;p.unten=14}var u=a<0?1:Math.min(1,(a-HOPP)/SINK);ZEIG[id](g,v,u,u<1?0:lugen(a-HOPP-SINK,v.nr),a,t)}mess(t0)};
 umstellen(v);return HOPP+SINK}
// Heraus: Die Figur steht sofort wieder bei vor (dort übernimmt der Aufrufer), das Bild holt den Sprung in RAUS ms nach
function raus(id,p){var v=VMAP[id];if(!v||!v.p||p&&v.p!==p)return null;p=v.p;var m0=v.m0,al0=v.alt,h=v.m.h,t0=jetzt(),z={x:v.vor.x,y:v.vor.y};p.x=z.x;p.y=p.fy=z.y;v.p=null;v.drin=0;v.m=null;v.m0=null;
 var weg=function(){if(p.male===huelle)p.male=m0;p.bw=al0.bw;p.bh=al0.bh;p.unten=al0.unten;delete p._td3};
 var huelle=function(g,t){var k=(jetzt()-t0)/RAUS;if(k<0||k>=1){weg();m0.call(p,g,t);return}var e=k*k*(3-2*k),dx=(v.x-z.x)*(1-e),dy=(v.y-z.y)*(1-e)-Math.sin(k*Math.PI)*18;g.save();if(k<.3){rechteck(g,v.x-60,v.y-150,120,150-h*.3+h*k)}g.translate(dx,dy);m0.call(p,g,t);g.restore()};
 p.male=huelle;p.bw=Math.max(64,Math.abs(v.x-z.x)+40);p.bh=130+Math.max(0,z.y-v.y);p.unten=14+Math.max(0,v.y-z.y);umstellen(v);return z}
function umstellen(){L4.neuZeichnen()}

// ══════ Leben ══════
var KL={auf:null,t:-1e9,s:-1e9};      // Klappe: 0 offen, 1 zu
function klappe(){var zu=nacht()&&N===0?1:0,t=jetzt();if(KL.auf===null){KL.auf=zu;KL.t=-1e9}if(KL.auf!==zu){KL.auf=zu;KL.t=t-KL.s>2500?-1e9:t}KL.s=t;var k=Math.max(0,Math.min(1,(t-KL.t)/900));k=k<1?k*k:1;return zu?k:1-k}
function lebendig(){
 // Beutel an der hölzernen Hand
 leben('beutel',X1+8,1608,28,34,FY+.3,8,function(g,t){var w=wind(690),a=LEBT?pend(t*1.7)*(.1+w*.35)+pend(t*.43+1)*.07+w*.1:0;g.save();g.translate(X1+21,1612);g.rotate(a);g.drawImage(A.beutel,-7,0);g.restore();return w>.2},0,4);
 // Regal: Das Glasauge sieht sich um, am liebsten nach Beuteln
 leben('auge',FX+AUGE*FW,FYO,FW,FH,1686.2,2,function(g,t){if(LISTE[AUGE])return;var x=FX+AUGE*FW+4,b=FYO+FH-4,q=Math.floor(t*.7)%7,dx=!LEBT?0:[0,-1,-1,0,1,1,0][q],zu=LEBT&&t%5.3<.16;if(zu)g.drawImage(A.augeZu,x-4,b-8);else g.drawImage(A.auge,(dx+1)*9,0,9,9,x-4,b-8,9,9)});
 // Eine Ratte trägt alle halbe Minute etwas über die Theke davon. Unter Kollegen
 leben('ratte',X0-4,1666,X1-X0+10,14,FY+.4,8,function(g,t){if(!LEBT||!root.L4LEBEN||N>1)return false;var u=(t+9)%27;if(u>4.6)return false;var x=u<1.6?X0+u*20:u<2.5?X0+32:X0+32+(u-2.5)*24,st=root.L4LEBEN.tier('ratte');if(x>X1-6)return;root.L4LEBEN.setze(g,st,u>=1.6&&u<2.5?0:Math.floor(t*9)%2,Math.round(x),1671);if(u>=2.1){R(g,Math.round(x)+8,1674,3,3,O);R(g,Math.round(x)+9,1675,1,1,'#f0c64e')}},0,2);
 // Münze am Faden: rückt vor, wartet, wird zurückgezogen
 leben('muenze',668,1704,40,18,1719,8,function(g,t){if(nacht()&&N===0)return false;var u=LEBT?t%11:4,k=u<2?u/2:u<8?1:u<8.35?1-(u-8)/.35:0,x=Math.round(676+k*22),y=Math.round(1709+k*9)-(u>8&&u<8.35?3:0);for(var i=0,n=Math.max(1,Math.round((x-675)/4));i<n;i++)R(g,675+(x-675)*i/n,1705+(y-1705)*i/n,2,1,'#c9b98a');g.drawImage(A.muenze,x-1,y-1);if(u>2&&u<8&&(t*2|0)%4===0){R(g,x+1,y-2,1,1,'#fff6d0');R(g,x+3,y,1,1,'#fff6d0')}return u<2||u>7.5&&u<9},0,2);
 // Hund an der Leine, am anderen Ende niemand. Das Tier ist der Hofhund aus leben.js
 leben('hund',586,1682,58,34,1711.5,4,function(g,t){var L=root.L4LEBEN,st=L&&L.tier('hund');if(!st)return;var q=nacht()?20:Math.floor(t/3.7)%9,k=!LEBT?4:q===20?9+(t*.7%2|0)+2:q<4?4:q<6?5+(t*3%2|0):q===6?4:9+(t*.8%2|0),zieh=LEBT&&q===6?1+(t*6%2|0):0;for(var i=0;i<4;i++)R(g,606-(3+zieh)*i/4,1687+i*2.5,1,3,'#7a3a24');L.setze(g,st,k,594+zieh,1687);R(g,k>=9?620:615+zieh,k>=9?1700:1693,2,k>=9?6:5,'#e0b040')});
 // Glöckchenmantel: schwingt im Wind, einzelne Glöckchen blitzen, wenn sie anschlagen
 // (gebacken in MF Schräglagen mit und ohne Rübenkopf, denn gedrehte Rechtecke sind teuer; Glöckchen sind kleine gerade Bilder)
 leben('mantel',706,1590,52,70,MANTEL.y+.2,8,function(g,t){var w=LEBT?wind(732):0,a=LEBT?pend(t*.9+.4)*(.03+w*.07)+w*.04:0,klang=LEBT&&(t%7.4<1.3||w>.35),k=Math.max(0,Math.min(MF-1,Math.round((a/MA+1)*(MF-1)/2))),q=mantelWinkel(k),c=Math.cos(q),z=Math.sin(q);g.drawImage(A.mantelB,k*52,drin('vogelscheuche')?70:0,52,70,706,1590,52,70);
  GL.forEach(function(p,i){var s=klang?Math.round(pend(t*(9+i)+i)*1.2):0,h=klang&&((t*11|0)+i)%5===0;g.drawImage(A.glocke,h?3:0,0,3,5,Math.round(732+p[0]*c-p[1]*z)-1+s,Math.round(1616+p[0]*z+p[1]*c),3,5)});return klang||w>.2},0,4);
 leben('deckel',992,1962,36,12,2006.3,1,function(g,t){if(!drin('fass'))g.drawImage(A.deckel,FASS.x-16,FASS.b-FASS.h-3)});
 leben('plane',976,1632,74,48,1672.3,1,function(g){if(!drin('plane'))g.drawImage(A.planeLeer,PL.x0-6,1632)});
 // Der Sargdeckel lehnt dahinter, das Schild steht davor, bis jemand einzieht
 leben('sargdeckel',488,308,60,80,383.9,1,function(g){if(drin('sarg'))return;g.save();g.translate(SA.x+10,SA.b-1);g.rotate(.1);g.drawImage(A.sargAuf,-20,-SA.h-1);g.restore()});
 leben('sargschild',486,362,56,24,384.6,1,function(g){if(!drin('sarg'))g.drawImage(A.sargSchild,SA.x-(A.sargSchild.width>>1),366)});
 // Nacht: Klappe herunter, Laterne an, dahinter manchmal zwei Augen
 leben('klappe',X0+3,1638,X1-X0-6,42,FY+.2,8,function(g,t){var k=klappe();if(k<=0)return false;var h=Math.round(39*k);g.drawImage(A.klappe,0,39-h,72,h,X0+3,1639,72,h);if(k>=1&&LEBT){var u=t%9;if(u>5&&u<8&&!(u>6.4&&u<6.55)){R(g,621,1646,16,4,'#0d0704');var d=Math.floor(t*.9)%3-1;[624,631].forEach(function(x){R(g,x,1647,3,2,'#f4ecd0');R(g,x+1+d,1647,1,2,O)})}}return k<1},0,2);
 leben('laterne',560,1616,112,76,0,8,function(g,t){if(!nacht())return false;g.globalCompositeOperation='lighter';g.globalAlpha=.55+(LEBT?.07*pend(t*9)+.06*pend(t*3.7):0);g.drawImage(A.schein,560,1616);g.globalAlpha=1;g.globalCompositeOperation='source-over';R(g,608,1650,3,5,'#ffe08a');R(g,609,1651,1,3,'#fff6d0')},true,1)}
function laterneMalen(g){linie(g,609,1643,609,1647,'#1d1a17',1);R(g,606,1647,7,2,O);R(g,606,1649,7,8,O);R(g,607,1650,5,6,'#8a7a4a');R(g,608,1650,2,4,'#c9b878');R(g,606,1656,7,2,'#4a3018')}
function klappeMalen(g){for(var i=0;i<6;i++)brett(g,0,i*6.5,72,6,['#5d4028','#6b4a2c','#4f6470','#6b4a2c','#7a5a34','#5d4028'][i],i*9+4);brett(g,6,0,4,39,'#4a3018',3);brett(g,62,0,4,39,'#4a3018',8);zettelM(g,36,13,TX.zu,{rot:2})}
function beutelMalen(g){linie(g,7,0,7,9,'#cdb27a',1);R(g,4,8,7,4,O);R(g,5,9,5,2,'#c98a50');oval(g,7,16,7,6,O);oval(g,7,16,6,5,'#a0653a');oval(g,5,14,2.4,2,'#c4864e');R(g,4,11,7,1,'#e0b040');R(g,9,16,2,2,'#5d3a1e');R(g,3,20,8,1,'#7a4826')}

// ══════ Aufstellen ══════
var REGAL=null,AUSH=null;
function aufstellen(){
 L4.bild({id:'td3-boden',ebene:'boden',x:596,y:1640,w:166,h:96,img:mal(166,96,function(g){g.translate(-596,-1640);bodenMalen(g)})});
 bild('hinten',X0-2,1634,X1-X0+6,72,1686,hintenMalen);REGAL=tafel('regal',FX-2,FYO-2,6*FW+2,2*FH+2,1686.1,regalMalen);
 bild('vorn',576,1594,130,112,FY,vornMalen,{zuschnitt:true,fuss:{x:X0,y:FY-8,w:X1-X0,h:8}});AUSH=tafel('aushang',604,1648,78,34,FY+.1,aushangMalen);
 bild('laterne',604,1642,11,18,FY+.15,laterneMalen);bild('staender',554,1616,44,84,1694,staenderMalen);bild('kiste',552,1680,54,32,1708,kisteMalen);bild('schluessel',676,1612,42,48,1657,schluesselMalen);
 bild('pfahl',716,1610,32,50,MANTEL.y,pfahlMalen);
 bild('fass',990,1964,42,46,2006,fassMalen);bild('schirm',1272,1518,40,42,1556.5,schirmMalen);bild('sockel',878,818,76,40,SOC.b,sockelMalen);bild('sarg',492,313,42,76,384,sargMalen);bild('heu',946,1082,66,20,1103.2,heuMalen);
 A.beutel=mal(15,24,beutelMalen);A.mantel=mal(40,46,mantelMalen);A.kopf=mal(27,30,kopfMalen);A.mantelB=mal(52*MF,140,function(g){for(var k=0;k<MF;k++)for(var j=0;j<2;j++){g.save();g.beginPath();g.rect(k*52,j*70,52,70);g.clip();g.translate(k*52+26,j*70+26);g.rotate(mantelWinkel(k));g.drawImage(A.mantel,-20,-2);if(!j)g.drawImage(A.kopf,-13,-20);g.restore()}});A.auge=mal(27,9,function(g){for(var i=0;i<3;i++){g.save();g.translate(i*9,0);oval(g,4,4,4,4,O);oval(g,4,4,3,3,'#f2ede0');R(g,2+i,3,3,3,'#3f7fa0');R(g,3+i,4,1,1,O);g.restore()}});A.augeZu=mal(9,9,function(g){oval(g,4,4,4,4,O);oval(g,4,4,3,3,'#b98056')});A.muenze=mal(5,4,function(g){R(g,0,0,5,4,O);R(g,1,1,3,2,'#e8b83c')});A.glocke=mal(6,5,function(g){glocke(g,1,0,0);glocke(g,4,0,1)});A.deckel=mal(32,10,deckelMalen);A.klappe=mal(72,39,klappeMalen);A.sargAuf=mal(40,72,sargDeckelMalen(0));A.sargSchild=mal(zettelB(TX.sarg)+2,20,function(g){zettel(g,1,2,TX.sarg,{rot:0})});A.sargZu=mal(40,72,sargDeckelMalen(1));
 A.planeLeer=mal(70,48,function(g){g.translate(6-PL.x0,-1632);planeMalen(g,0)});A.planeVoll=mal(70,48,function(g){g.translate(6-PL.x0,-1632);planeMalen(g,1)});
 A.schein=mal(112,76,function(g){for(var r=13;r>0;r--){g.globalAlpha=.035;g.fillStyle='#ffb84a';g.beginPath();g.ellipse(49,36,r*3.7,r*2.7,0,0,7);g.fill()}});
 lebendig();
 [[X0-2,FY-16,X1-X0+4,16],[556,1688,46,20],[684,1650,24,10]].concat(VER.map(function(v){return v.sperr}).filter(Boolean)).forEach(function(q){L4.gehkarte.setze({x:q[0],y:q[1],w:q[2],h:q[3]},2)});
 L4.figur({id:'td3-tipp',x:643,y:FY,fy:FY+.05,bw:39,bh:100,tw:39,th:100,male:function(){},gleich:function(){return 0},tippen:function(){return sagen(N?'besetzt':'leer',643,1600)}});
 L4.figur({id:'td3-tipp-mantel',x:MANTEL.x,y:MANTEL.y,fy:MANTEL.y+.05,bw:15,bh:62,tw:15,th:62,male:function(){},gleich:function(){return 0},tippen:function(){return sagen('mantel',MANTEL.x,MANTEL.y-68)}});
 L4.figur({id:'td3-tipp-hund',x:614,y:1712,fy:1712,bw:20,bh:26,tw:20,th:26,male:function(){},gleich:function(){return 0},tippen:function(){return sagen('hund',614,1682)}});
 M.bereit=true}
var STAPEL={};function sagen(k,x,y){return L4.zeige?L4.zeige({x:x,y:y},L4MARKT.stapel(STAPEL,k,TX.sprueche[k],Math.random),{ms:3600,breit:138}):false}
// Regal und Aushang haben eine feste Leinwand: sofort neu gemalt, nie eine Lücke
function neuMalen(b){if(!b)return;var g=b.img.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,b.w,b.h);g.translate(-b.x,-b.y);b.neu(g);b._zi=null;b._zq=null;L4.neuStelle({x:b.x,y:b.y,w:b.w,h:b.h})}
// liste: höchstens zwölf Fundstücke, je {img} (8 × 9), {form}, {ding}, {name} oder einfach der Name; null = Fach leer
function regal(liste){LISTE=(liste||[]).slice(0,12);neuMalen(REGAL);return LISTE.filter(Boolean).length}
function besetzt(n){n=Math.max(0,Math.min(2,n|0));if(n!==N){N=n;neuMalen(AUSH);L4.neuZeichnen()}return N}
function vonMeldung(d){if(!d||!Array.isArray(d.P))return;besetzt(d.P.filter(function(p){return p&&p.pid}).length);if(Array.isArray(d.R))regal(d.R)}
if(root.addEventListener)root.addEventListener('at3:diebe',function(e){if(M.bereit)vonMeldung(e.detail);else API._spaeter=e.detail});
VER.forEach(function(v,i){v.nr=i;v.p=null;VMAP[v.id]=v});
// Was Tiere auf dem Markt umgehen müssen (marktleben.js, hindernisse)
var HIND=[{x:643,y:1698,rx:46,ry:9},{x:576,y:1699,rx:26,ry:9},{x:697,y:1655,rx:16,ry:5},{x:MANTEL.x,y:MANTEL.y,rx:15,ry:5}];
var API=root.L4FUND={PLAETZE:PLAETZE,theke:THEKE,mantel:MANTEL,regal:regal,besetzt:besetzt,verstecke:VER.map(function(v){return{id:v.id,x:v.x,y:v.y,fy:v.fy,vor:v.vor,rein:function(p){return rein(v.id,p)},raus:function(p){return raus(v.id,p)},frei:function(){return!v.p}}}),
 leben:function(an){if(an!=null)LEBT=!!an;return LEBT},frei:function(id){return!voll(id)},lage:function(id){var v=vor(id);return v&&{voll:!!v.p,hoehe:v.m&&v.m.h||0,seit:v.p?jetzt()-v.t0:0}},hindernisse:HIND,formVon:formVon,malDing:function(g,ding,x,b){FORM[formVon(ding)](g,x,b)},formen:Object.keys(FORM),mess:M,texte:function(){return TX},
 _zeit:function(t){ZEIT=t;return t},_nacht:function(v){NACHT=v==null?null:!!v;return NACHT}};
API.bereit=root.fetch(BASIS+'../sprache/diebe-en.json'+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw Error('diebe-en.json '+r.status);return r.json()}).then(function(j){TX=j.platz;aufstellen();var K=root.AT3SPIEL&&root.AT3SPIEL.kern&&root.AT3SPIEL.kern();vonMeldung(API._spaeter||K&&K.zustand&&K.zustand.diebe);return true}).catch(function(e){M.fehler=String(e&&e.message||e);if(root.console)console.warn('TD3 Fundbüro:',e);return false});
})(typeof self!=='undefined'?self:this);
