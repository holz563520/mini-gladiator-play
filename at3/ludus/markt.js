// WAS DIE DATEI TUT: Der Markt vor dem Tor (MARKT_FAHRPLAN.md, Schritt MV0): self.L4MARKT. Lageplan, Boden und Musterstück des Platzes südlich der Mauer (y 1376 bis 2048).
// · Schnittstelle (fest, MARKT_FAHRPLAN.md): staende [{id, x, y, plaetze:[{x, y}]}] (arms, souvenirs, goods, fenced, stranger; MV13b: heads), karren [{nr, x, y}] × 5, stall {x, y, boxen, pferch},
//   ringe [{nr, x, y}] × 5, ankunft {x, y}, weg(von, nach) → Punktliste. von/nach: Punkt oder Kennung 'arms:3', 'karren:2', 'stall:1', 'ring:4', 'ankunft'. Auch für Node (Tests, kunden.js).
// · Boden: eigener Maler 'mv-boden' über der Wiese aus boden.js: Marktgasse, Standflächen, Karrenplatz mit Radspuren, Stallhof mit Stroh, Pfützen, Fladen, Kreide. Alles gebacken.
// · Musterstück Arms: Rückwand mit Hakenleiste (Klingen pendeln), geflickte Plane im Wind (8 vorgezeichnete Bilder), Schild an Ketten, Laterne, Tisch auf schiefen Böcken. Dahinter der
//   Händler (echte 1.0-Figur; MV12: kommt zum Kunden und feilscht): poliert einen Blutfleck, gibt auf, erhöht den Preis. Ware und Kunden kommen aus kunden.js (WK5) und waffenstand.js (WK1), hier wird nichts gerechnet.
// · Musterstück Karren: Platz 3. Zwei Knechte (echte 1.0-Figuren) schieben denselben Karren, jeder in seine Richtung. Räder drehen sich mit dem Weg, die Ladung schwingt nach, Staub,
//   ab und zu fällt eine Rübe. Eine Speiche ist ein Schwert.
// · Die übrigen Plätze sind abgesteckt (Pflöcke, Schnur, Schild) und werden in MV4, MV5 und MV7b bebaut. Im Hof bleibt vom alten Stand eine Kiste „Returns“ ohne Boden.
// · Leistung: alles vorgezeichnet (höchstens 2 ms je Bild, erst nach Boden und Häusern), Pendel aus einer Tabelle, höchstens 60 lose Teile, außerhalb des Bildausschnitts steht alles still.
// Nichts im Spielstand. Notausschalter ?mv=0 und ?mv0=0: Datei wird nicht geladen, Feld, Stand und Kunden wie vorher (kern.js L4.MV). Werkzeug tools/mv-markt.cjs.
(function(root){
'use strict';
// ══════ Lageplan (auch für Node) ══════
var HOCH=2048,FY=1560,STEH=1574,GANG=1592,LINKS=782,RECHTS=826;      // LINKS: Kunden auf der Straße, RECHTS: Händlerzug (npc.js). So kreuzt sich nie etwas
var ARMS={x0:400,x1:735,tx:418,dx:27,n:10,haendler:{x:694,y:FY-27}};
function reihe(x0,x1,n){var a=[];for(var i=0;i<n;i++)a.push({x:Math.round(x0+(x1-x0)*i/(n-1)),y:STEH});return a}
var GEO={HOCH:HOCH,
 staende:[{id:'arms',x:568,y:FY,b:335,plaetze:reihe(ARMS.tx,ARMS.tx+ARMS.dx*9,10)},{id:'souvenirs',x:300,y:FY,b:130,plaetze:reihe(250,350,4)},{id:'goods',x:130,y:FY,b:150,plaetze:reihe(72,188,4)},
  {id:'fenced',x:1428,y:FY,b:210,plaetze:reihe(1340,1516,6)},{id:'stranger',x:1010,y:FY,b:230,plaetze:reihe(914,1106,6)}],
 karren:[{nr:1,x:150,y:1775},{nr:2,x:365,y:1775},{nr:3,x:580,y:1775},{nr:4,x:255,y:1907},{nr:5,x:470,y:1907}],
 stall:{x:1336,y:1790,boxen:[0,1,2,3,4].map(function(i){return{x:1168+i*84,y:1790}}),pferch:{x:1484,y:1905}},
 ringe:[0,1,2,3,4].map(function(i){return{nr:i+1,x:930+i*100,y:1912}}),
 ankunft:{x:LINKS,y:2034},
 arms:{tx:ARMS.tx,dx:ARMS.dx,gang:GANG,steh:STEH,rein:[[LINKS,2034],[LINKS,1640],[768,1606],[744,GANG]],raus:[[742,1610],[752,1616],[760,1640],[760,2034]],gangRaus:1610,x0:ARMS.x0,x1:ARMS.x1},
 zug:[{x:RECHTS,y:2034},{x:RECHTS,y:1440},{x:800,y:1404}]};
// MV13b: sechster Stand „Headquarters“ (ludus/koepfe.js) zwischen The Stranger und Fenced Goods; mit ?mv13b=0 (auch ?mv13a=0) bleibt der Platz frei
if(!/[?&]mv13[ab]?=0(?![0-9])/.test(root.location&&root.location.search||''))GEO.staende.push({id:'heads',x:1216,y:FY,b:204,plaetze:[0,1,2,3,4,5].map(function(i){return{x:1140+i*31,y:1574}})});
function stelle(p){if(p&&p.x!=null)return{x:p.x,y:p.y};var s=String(p).split(':'),n=+s[1]||0,q=null;if(s[0]==='ankunft')q=GEO.ankunft;else if(s[0]==='karren')q=GEO.karren[n-1];else if(s[0]==='ring')q=GEO.ringe[n-1];
 else if(s[0]==='stall')q=GEO.stall.boxen[n-1];else if(s[0]==='pferch')q=GEO.stall.pferch;else GEO.staende.forEach(function(z){if(z.id===s[0])q=z.plaetze[n]});return q?{x:q.x,y:q.y}:null}
// Jeder Platz hängt an einer Gasse: Marktgasse (Stände), Karrengasse zwischen den beiden Karrenreihen, Stallgasse vor den Boxen, Ringgasse südlich der Anbindestelle
function gasse(p){if(p.x>758&&p.x<850)return null;if(p.y<1660)return GANG+4;if(p.x<804)return 1841;return p.y<1830?1846:1962}
GEO.weg=function(von,nach){var a=stelle(von),b=stelle(nach);if(!a||!b)return null;var ga=gasse(a),gb=gasse(b),sx=(b.x<804&&b.x<=LINKS)||(gb==null&&a.x<804)?LINKS:RECHTS,P=[a],zu=function(x,y){var q=P[P.length-1];if(q.x!==x||q.y!==y)P.push({x:x,y:y})};
 if(ga!=null&&ga===gb&&(a.x<804)===(b.x<804)){zu(a.x,ga);zu(b.x,gb)}else{if(ga!=null){zu(a.x,ga);zu(sx,ga)}else zu(sx,a.y);if(gb!=null){zu(sx,gb);zu(b.x,gb)}else zu(sx,b.y)}zu(b.x,b.y);return P};
// MV11 (ludus/marktleben.js): gemeinsamer Zustand für das Leben auf dem Platz. lehen[wer] = Figur spielt gerade in einer Szene (ihr eigener Ablauf ruht), w(x) = Windstärke 0…1 an der Stelle x,
//   nacht[Stand] = Tuch ist unten, lampe[nr] 0/1, weg[Ding] = Ding ist gerade unterwegs (Gebiss). Ohne marktleben.js bleibt alles leer und jeder Stand läuft wie vorher
GEO.leben={lehen:{},nacht:{},lampe:null,weg:{},w:function(){return 0}};
// Sprüche wie aus einem gemischten Stapel: keiner kommt wieder, bevor alle anderen dran waren. Beim Neumischen kommen die zuletzt gehörten nach unten: dazwischen liegt immer mindestens die Hälfte der anderen
GEO.stapel=function(M,k,A,zf){var b=M[k],n=A.length;if(!b||b.n!==n)b=M[k]={L:[],n:n,war:[]};if(!b.L.length){var neu=[],alt=[],i,misch=function(L){for(var i=L.length-1;i>0;i--){var j=Math.floor(zf()*(i+1)),q=L[i];L[i]=L[j];L[j]=q}return L},letzte=b.war.slice(-Math.floor(n/2));
  for(i=0;i<n;i++)(letzte.indexOf(i)<0?neu:alt).push(i);b.L=misch(alt).concat(misch(neu));b.war=letzte}var x=b.L.pop();b.war.push(x);return A[x]};
if(typeof module!=='undefined'&&module.exports){module.exports=GEO;return}

// ══════ Hauptkern ══════
var L4=root.L4,D=root.document,BO=root.L4BODEN;if(!L4||!L4.MV||!D||!BO||!BO.hilfe)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var MASS=L4.MASS,RAND=L4.RAND,FONT='"AT3 Text",monospace',TAU=Math.PI*2,noise=BO.hilfe.noise,ih=BO.hilfe.ih,shade=BO.hilfe.shade,TX=null;
var MV4=!/[?&]mv4=0(?![0-9])/.test(root.location&&root.location.search||'');      // MV4: Die vier abgesteckten Plätze sind bebaut (ludus/staende.js), Schnur und Schilder entfallen
var jetzt=function(){return root.performance.now()};
function hs(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function al(g,a,f){var o=g.globalAlpha;g.globalAlpha=o*a;f();g.globalAlpha=o}
function oval(g,x,y,rx,ry,c){g.fillStyle=c;for(var dy=-Math.floor(ry);dy<=ry;dy++){var w=Math.round(rx*Math.sqrt(Math.max(0,1-dy*dy/(ry*ry||1))));g.fillRect(Math.round(x)-w,Math.round(y)+dy,2*w+1,1)}}
function linie(g,x0,y0,x1,y1,c,d){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(var i=0;i<=n;i++)R(g,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,d||1,d||1,c)}
function leinwand(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').imageSmoothingEnabled=false;return c}
function text(g,s,x,y,px,c,al2){if(px<9){klein(g,s,x,y,c,al2);return}g.font=px+'px '+FONT;g.textAlign=al2||'center';g.textBaseline='top';g.fillStyle=c;g.fillText(s,Math.round(x),Math.round(y))}
// Kleinschrift 3 × 5 als ganze Bildpunkte (die Schriftdatei verwischt unter 9 Punkten): je Zeichen fünf Zeilen, '1' = Punkt
var ZS={A:'010 101 111 101 101',B:'110 101 110 101 110',C:'011 100 100 100 011',D:'110 101 101 101 110',E:'111 100 110 100 111',F:'111 100 110 100 100',G:'011 100 101 101 011',H:'101 101 111 101 101',I:'1 1 1 1 1',J:'001 001 001 101 010',K:'101 101 110 101 101',L:'100 100 100 100 111',
 M:'10001 11011 10101 10001 10001',N:'1001 1101 1011 1001 1001',O:'010 101 101 101 010',P:'110 101 110 100 100',Q:'010 101 101 111 011',R:'110 101 110 101 101',S:'011 100 010 001 110',T:'111 010 010 010 010',U:'101 101 101 101 111',V:'101 101 101 101 010',W:'10001 10001 10101 11011 10001',X:'101 101 010 101 101',Y:'101 101 010 010 010',Z:'111 001 010 100 111',
 0:'111 101 101 101 111',1:'01 11 01 01 01',2:'110 001 010 100 111',3:'110 001 010 001 110',4:'101 101 111 001 001',5:'111 100 110 001 110',6:'011 100 111 101 111',7:'111 001 010 010 010',8:'111 101 111 101 111',9:'111 101 111 001 110','.':'0 0 0 0 1',',':'0 0 0 1 1',':':'0 1 0 1 0','!':'1 1 1 0 1','?':'110 001 010 000 010','-':'00 00 11 00 00','&':'010 101 010 101 011',"'":'1 1 0 0 0',' ':'00 00 00 00 00'};
for(var zk in ZS)ZS[zk]=ZS[zk].split(' ');
function kleinB(s){var w=0;s=String(s).toUpperCase();for(var i=0;i<s.length;i++)w+=(ZS[s[i]]||ZS[' '])[0].length+1;return w-1}
function klein(g,s,x,y,c,al2){s=String(s).toUpperCase();x=Math.round(al2==='left'?x:x-kleinB(s)/2);y=Math.round(y);g.fillStyle=c;for(var i=0;i<s.length;i++){var Z=ZS[s[i]]||ZS[' '];for(var r=0;r<5;r++)for(var k=0;k<Z[r].length;k++)if(Z[r][k]==='1')g.fillRect(x+k,y+r,1,1);x+=Z[0].length+1}}
function breite(g,s,px){if(px<9)return kleinB(s);g.font=px+'px '+FONT;return Math.ceil(g.measureText(s).width)}
var O='#24170c',HOLZ=['#6b4a2c','#7d5834','#8c6740','#5d4028'];
// Brett oder Balken mit Maserung, hellen abgestoßenen Kanten, Rissen, Ästen und Nägeln; jede Saat anders
function brett(g,x,y,w,h,c,s,o){o=o||{};var i,q=w>=h,L=q?w:h,B=q?h:w;R(g,x-1,y-1,w+2,h+2,O);R(g,x,y,w,h,c);
 for(i=0;i<B;i++){var t=hs(s+i*3.7);if(t>.45){var a=hs(s+i)*L*.5,l=L*(.25+hs(s+i*2)*.6);if(q)R(g,x+a,y+i,Math.min(l,w-a),1,shade(c,t>.8?1.12:.85));else R(g,x+i,y+a,1,Math.min(l,h-a),shade(c,t>.8?1.12:.85))}}
 if(q){R(g,x,y,w,1,shade(c,1.32));R(g,x,y+h-1,w,1,shade(c,.66))}else{R(g,x,y,1,h,shade(c,1.28));R(g,x+w-1,y,1,h,shade(c,.66))}
 for(i=0;i<L/26;i++){var p=hs(s+i*9.1)*(L-6)+2;if(q){if(hs(s+i*5)>.5){R(g,x+p,y,2,1,shade(c,.6));R(g,x+p,y,1,1,O)}else if(B>4)oval(g,x+p,y+B/2,1.5,1,shade(c,.58))}else if(hs(s+i*5)>.5)R(g,x,y+p,1,2,shade(c,.6))}
 if(!o.ohneNagel){if(q&&w>14){R(g,x+2,y+h/2-.5,1,1,'#1d1a17');R(g,x+w-3,y+h/2-.5,1,1,'#1d1a17')}}}
function pfosten(g,x,y0,y1,d,s,schief){for(var y=y0;y<y1;y++){var dx=Math.round((schief||0)*(y1-y)/(y1-y0)+Math.sin(y*.09+s)*.7),c=HOLZ[(hs(s)*4)|0];R(g,x+dx-1,y,d+2,1,O);R(g,x+dx,y,d,1,hs(y*1.7+s)>.82?shade(c,.82):c);R(g,x+dx,y,1,1,shade(c,1.3));R(g,x+dx+d-1,y,1,1,shade(c,.65))}}
function seil(g,x,y,w,n){for(var i=0;i<n;i++){R(g,x-1,y+i*2,w+2,2,'#5d4a2a');for(var j=-1;j<w+1;j+=2)R(g,x+j,y+i*2+(j&2?1:0),1,1,'#cdb27a')}}
function schild(g,cx,y,s,px,o){o=o||{};if(px<9)px=5;var w=o.w||breite(g,s,px)+12,h=px+(o.h||6);g.save();g.translate(Math.round(cx),Math.round(y));if(o.schief)g.rotate(o.schief);brett(g,-Math.round(w/2),0,w,h,o.farbe||'#8a6236',o.s||7);
 if(o.ecke){R(g,Math.round(w/2)-4,-1,6,4,o.ecke)}text(g,s,1,Math.round((h-px)/2)+1,px,'#2a190c');text(g,s,0,Math.round((h-px)/2),px,o.hell||'#f5e3b4');g.restore();return w}
function zettel(g,x,y,Z,px,o){o=o||{};px=5;var w=0;Z.forEach(function(z){w=Math.max(w,breite(g,z,px))});w+=6;var h=Z.length*(px+1)+4;R(g,x-1,y-1,w+2,h+2,'#3a2a18');R(g,x,y,w,h,o.f||'#e9dcb6');R(g,x,y,w,1,'#f8efd2');R(g,x+w-3,y+h-3,3,3,'#b9a878');Z.forEach(function(z,i){text(g,z,x+3,y+2+i*(px+1),px,o.rot===i?'#9a2a1c':'#3a2818','left')});R(g,x+w/2-1,y-1,2,2,'#8a2a1e');return w}
function schatten(g,x,y,rx,ry,a){al(g,a||.28,function(){oval(g,x,y,rx,ry,'#1d160c')})}

// ── Boden ──────────────────────────────────────────────────────────────────
var MS=4,MY0=1368,MW=Math.ceil(L4.W/MS),MH=Math.ceil((HOCH-MY0)/MS),MASK=null;
function kasten(x,y,q){var cx=(q[0]+q[2])/2,cy=(q[1]+q[3])/2,r=q[4]||20,dx=Math.abs(x-cx)-(q[2]-q[0])/2+r,dy=Math.abs(y-cy)-(q[3]-q[1])/2+r;return Math.min(Math.max(dx,dy),0)+Math.sqrt(Math.max(dx,0)*Math.max(dx,0)+Math.max(dy,0)*Math.max(dy,0))-r}
// [x0, y0, x1, y1, Rundung, weicher Rand]
var ERDE=[[46,1556,1562,1642,40,30],[706,1380,902,1660,50,46],[392,1488,746,1580,14,14],[226,1496,376,1580,14,14],[50,1496,214,1580,14,14],[1316,1496,1544,1580,14,14],[886,1496,1134,1580,14,14],
  [52,1716,742,1962,56,40],[680,1786,930,1990,40,36],[876,1692,1560,1984,56,42],[620,1630,700,1730,30,34],[1180,1630,1290,1710,34,34]],
 NASS=[[404,1520,730,1566,10,26],[64,1752,716,1782,16,30],[170,1886,560,1914,16,30],[100,1826,760,1856,14,26],[900,1890,1372,1930,20,34],[1128,1752,1548,1796,14,26],[560,1574,700,1586,8,20]],
 STROH=[[1134,1728,1538,1796,20,34],[905,1916,1370,1946,16,30],[1430,1860,1536,1926,30,30],[84,1524,180,1562,14,30],[528,1780,632,1796,8,20]];
function maske(){if(MASK)return MASK;var M={e:new Uint8Array(MW*MH),n:new Uint8Array(MW*MH),s:new Uint8Array(MW*MH)};
 [['e',ERDE],['n',NASS],['s',STROH]].forEach(function(p){var A=M[p[0]];p[1].forEach(function(q){var so=q[5],X0=Math.max(0,((q[0]-so)/MS)|0),X1=Math.min(MW-1,((q[2]+so)/MS)|0),Y0=Math.max(0,((q[1]-so-MY0)/MS)|0),Y1=Math.min(MH-1,((q[3]+so-MY0)/MS)|0);
  for(var y=Y0;y<=Y1;y++)for(var x=X0;x<=X1;x++){var v=.5-kasten(x*MS+2,MY0+y*MS+2,q)/so;v=v<0?0:v>1?255:(v*255)|0;if(v>A[y*MW+x])A[y*MW+x]=v}})});return MASK=M}
function bil(a,x,y){var fx=x/MS-.5,fy=(y-MY0)/MS-.5,xi=Math.max(0,Math.min(MW-2,Math.floor(fx))),yi=Math.max(0,Math.min(MH-2,Math.floor(fy))),tx=fx-xi,ty=fy-yi,i=yi*MW+xi;tx=tx<0?0:tx>1?1:tx;ty=ty<0?0:ty>1?1:ty;
 return((a[i]*(1-tx)+a[i+1]*tx)*(1-ty)+(a[i+MW]*(1-tx)+a[i+MW+1]*tx)*ty)/255}
var TON=[[196,161,104],[186,150,94],[173,137,84],[204,171,115]],DUNKEL=[[140,108,66],[126,95,57],[112,84,50]],HALM=[[214,185,110],[196,164,88],[228,204,134],[170,138,70]],GRUEN=[[108,121,57],[92,104,50],[122,134,64]];
var tc=null,tg=null,ti=null;
L4.bodenMaler({id:'mv-boden',z:1,male:function*(g,x,y,w,h){if(y+h<=MY0+8)return;var M=maske(),bx,by,dx,dy;if(!tc){tc=leinwand(w,h);tg=tc.getContext('2d');ti=tg.createImageData(w,h)}
 var d=ti.data;d.fill(0);
 for(by=0;by<h;by+=2){var cy=y+by+1;if(cy<MY0+8)continue;for(bx=0;bx<w;bx+=2){var cx=x+bx+1,e0=bil(M.e,cx,cy),ab=Math.abs(cx-804);if(e0<.06&&ab>66)continue;
  var n1=noise(cx*.021+9,cy*.034+5),n2=noise(cx*.11+3,cy*.16+11),n3=noise(cx*.045+40,cy*.07+2),n0=noise(cx*.0085+21,cy*.013+33),e=e0+(n0-.5)*.75+(n1-.5)*.4+(n2-.5)*.3,str=ab<30?(30-ab)/11+(n2-.5)*1.9:-1;if(ab<46+(n1-.5)*34+(n2-.5)*16&&e<.62)e=.62;   // Straße aus boden.js bleibt in der Mitte frei
  if(str>.55)continue;var na=bil(M.n,cx,cy)*(.45+n0*.9),st=bil(M.s,cx,cy),riss=Math.abs(n3-.5)<.012&&na<.4;
  for(dy=0;dy<2;dy++)for(dx=0;dx<2;dx++){var wx=x+bx+dx,wy=y+by+dy,hh=ih(wx,wy),o=((by+dy)*w+bx+dx)*4,c,f;
   if(e+(hh-.5)*.16<.5){if(e>.3&&hh<(e-.3)*3.4){c=hh<(e-.3)*1.6?TON[2]:[158,146,88];f=.9+n2*.14}else continue}
   else{var tr=na+(n2-.5)*.62+(n1-.5)*.35+(hh-.5)*.2;
    {var tt=n1*1.5+n0*1.2+n2*.9+(hh-.5)*.5;c=TON[tt<1.25?2:tt<1.75?1:tt<2.35?0:3];var kn=(tr-.2)/.75;if(kn>0){kn=kn>1?1:kn;kn=kn*kn*(3-2*kn)*.86;var du=DUNKEL[hh<.5?1:2];c=[c[0]+(du[0]-c[0])*kn,c[1]+(du[1]-c[1])*kn,c[2]+(du[2]-c[2])*kn]}}f=.93+n1*.1+(hh<.06?-.1:hh>.965?.11:0);
    if(riss&&hh<.7)f*=.87;
    if(e<.6&&hh<.2)c=GRUEN[(hh*15)|0];}
   if(st>.1&&hh<st*.5+(n2-.5)*.4){c=HALM[3];f=.8+n2*.2}
   d[o]=c[0]*f;d[o+1]=c[1]*f;d[o+2]=c[2]*f;d[o+3]=255}if((bx&126)===126)yield}}
 tg.putImageData(ti,0,0);g.drawImage(tc,x,y);
 for(var i=0;i<DE.length;i++){var q=DE[i];if(q.b[1]>y+h||q.b[3]<y||q.b[0]>x+w||q.b[2]<x)continue;g.save();q.m(g);g.restore();yield}}});

// Flaches auf dem Boden: [Kasten, Maler], Reihenfolge = Reihenfolge des Malens
var DE=[];function de(x0,y0,x1,y1,m){DE.push({b:[x0,y0,x1,y1],m:m})}
function kurve(P){var o=[];for(var i=0;i<P.length-1;i++){var a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],e=P[Math.min(P.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/1.4);
  for(var j=0;j<n;j++){var t=j/n,t2=t*t,t3=t2*t,q=function(k){return .5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-e[k])*t2+(3*b[k]-a[k]-3*c[k]+e[k])*t3)};o.push([q(0),q(1)])}}return o}
// Radspur: zwei Rinnen mit hellem Rand, mit Lücken, außen tiefer
function spur(P,s,a){var K=kurve(P),A=[],i;for(i=1;i<K.length;i++){var dx=K[i][0]-K[i-1][0],dy=K[i][1]-K[i-1][1],l=Math.hypot(dx,dy)||1,nx=-dy/l*8.5,ny=dx/l*6.5;A.push([K[i][0]+nx,K[i][1]+ny,K[i][0]-nx,K[i][1]-ny])}
 var b=[1e9,1e9,-1e9,-1e9];A.forEach(function(q){b[0]=Math.min(b[0],q[0],q[2])-0;b[2]=Math.max(b[2],q[0],q[2]);b[1]=Math.min(b[1],q[1],q[3]);b[3]=Math.max(b[3],q[1],q[3])});
 de(b[0]-4,b[1]-4,b[2]+4,b[3]+4,function(g){var o=g.globalAlpha;A.forEach(function(q,j){[0,2].forEach(function(k){var z=noise((j+s*50)*.06,k*3+s);if(z<.24)return;var r=ih(j*3+k,s*7);g.globalAlpha=a*(.45+z*.6);R(g,q[k]-1.5,q[k+1]-.5,3,2,r>.85?'#5c452a':'#74583a');g.globalAlpha=a*.5;R(g,q[k]-1.5,q[k+1]+1.5,3,1,'#d2b27a')})});g.globalAlpha=o})}
GEO.karren.forEach(function(k){var hin=k.y<1841;spur([[k.x-46,k.y-5],[k.x,k.y-5],[k.x+62,k.y-(hin?3:8)],[k.x+118,hin?k.y+32:k.y-32],[k.x+172,1842],[Math.max(k.x+210,720),1842],[772,1858],[812,1904],[814,2060]],k.nr,.62)});
spur([[812,2060],[806,1900],[804,1700],[804,1480],[804,1376]],9,.42);spur([[1440,1852],[1200,1850],[960,1856],[860,1880],[822,1940],[818,2060]],11,.5);
// Stroh: Büschel aus einzelnen Halmen mit Schatten, jeder in eigener Richtung
function stroh(x,y,s,n){de(x-20,y-9,x+20,y+10,function(g){for(var i=0;i<n;i++){var a=hs(s+i*1.7)*Math.PI,l=4+hs(s+i*2.9)*6,hx=x+(hs(s+i*3.3)-.5)*(34-l),hy=y+(hs(s+i*4.1)-.5)*13,ca=Math.cos(a),sa=Math.sin(a)*.55,c=['#e9d08a','#d3b066','#b9924a','#f3e0a4','#a37d3c'][(hs(s+i*5.3)*5)|0];
  for(var k=0;k<l;k++)R(g,hx+ca*k,hy+sa*k+1,1,1,'rgba(58,38,16,.42)');for(k=0;k<l;k++)R(g,hx+ca*k,hy+sa*k,1,1,c)}})}
STROH.forEach(function(q,qi){var n=[210,90,60,26,26][qi];for(var i=0;i<n;i++){var x=q[0]+hs(i*2.3+qi*50)*(q[2]-q[0]),y=q[1]+4+hs(i*3.7+qi*50)*(q[3]-q[1]);stroh(x,y,i*17+qi*991,9+(hs(i)*7|0))}});
function kreide(x,y,s,px,a,o){o=o||{};de(x-90,y-4,x+90,y+px+6,function(g){g.translate(x,y);if(o.schief)g.rotate(o.schief);g.globalAlpha=a||.62;text(g,s,0,0,px,o.f||'#f3ead0')})}
['I','II','III','IIII','V'].forEach(function(z,i){var k=GEO.karren[i];if(i!==2)de(k.x-62,k.y-42,k.x+62,k.y+10,function(g){al(g,.72,function(){for(var j=0;j<2;j++)for(var x=0;x<100;x++)if(hs(x*1.3+i*40+j*9)>.3)R(g,k.x-52+x,k.y-36+j*40+(hs(x+i)>.8?1:0),1,2,'#e6dcc0');for(var y=0;y<40;y++)if(hs(y*2.3+i*7)>.35)R(g,k.x-53,k.y-36+y,2,1,'#e6dcc0')})});
 if(i!==2)kreide(k.x-34,k.y-28,z,18,.7);else kreide(k.x-76,k.y-30,'III',18,.7)});
kreide(470,1926,'Not my cart. All five.',7,.6);kreide(804,1985,'NO REFUNDS PAST THIS LINE',8,.75);de(756,1994,852,2000,function(g){al(g,.7,function(){for(var x=0;x<92;x++)if(hs(x*3.1)>.18)R(g,758+x,1995+(hs(x)>.7?1:0),1,2,'#efe6cc')})});
// Fußspuren entlang der Gasse und vor den Ständen, barfuß, Sandale, einmal Holzbein
for(var fi=0;fi<46;fi++)(function(i){var x=70+hs(i*3.3)*1470,y=1578+hs(i*5.1)*56;if(Math.abs(x-804)<60)return;var r=hs(i)>.5?1:-1,bein=i===17;de(x-20,y-6,x+20,y+8,function(g){al(g,.34,function(){for(var j=0;j<3;j++){R(g,x+j*9*r,y+(j&1)*4,bein&&(j&1)?2:4,2,'#5d4527');if(!(bein&&(j&1)))R(g,x+j*9*r+r*3,y+(j&1)*4,1,2,'#4d381f')}})})})(fi);
// Halme, Kiesel, Splitter, einzelne Rübe, Zahn, Münze, die keiner findet
for(var hi=0;hi<520;hi++)(function(i){var z=i<330,x,y;if(z){var q=STROH[i%5];x=q[0]-26+hs(i*1.9)*(q[2]-q[0]+52);y=q[1]-16+hs(i*2.7)*(q[3]-q[1]+32)}else{x=60+hs(i*1.9)*1480;y=1566+hs(i*2.7)*400}if(Math.abs(x-804)<44)return;
 de(x-5,y-3,x+7,y+4,function(g){if(z||hs(i)>.6){var s=hs(i*7)>.5?1:-1;for(var j=0;j<5;j++)R(g,x+j,y+Math.round(j*.4*s),1,1,['#e6cd86','#c9a65a','#b08c46'][(hs(i*3)*3)|0]);R(g,x,y+2,5,1,'rgba(60,42,20,.25)')}else{R(g,x,y+1,3,2,'#7a6a50');R(g,x,y,3,2,'#b3a585');R(g,x,y,2,1,'#d4c8a8')}})})(hi);
// Ausgefranster Rand: Grasbüschel, Blüten und kleine Büsche dort, wo die Erde aufhört
(function(){var M=maske(),n=0;for(var i=0;i<5200&&n<520;i++){var x=40+hs(i*1.31)*1520,y=1384+hs(i*2.17)*650;if(Math.abs(x-804)<50)continue;var e=bil(M.e,x,y);if(e<.12||e>.46)continue;n++;(function(x,y,s){de(x-8,y-9,x+9,y+4,function(g){var b=hs(s)>.86;al(g,.25,function(){oval(g,x+2,y+1,5,2,'#1d160c')});
  for(var j=0;j<(b?11:7);j++){var hx=x+(hs(s+j)-.5)*(b?12:9),l=3+hs(s+j*3)*(b?6:5),dx=(hx-x)*.25;for(var k=0;k<l;k++)R(g,hx+dx*k/l,y-k,1,1,k>l-2?'#a3b060':hs(s+j*7)>.5?'#647838':'#4d602b')}if(hs(s*3)>.78)for(j=0;j<3;j++)R(g,x+(hs(s+j*5)-.5)*9,y-4-hs(s+j)*3,2,2,['#e8cf5a','#efe7c8','#c8604c'][(hs(s*7)*3)|0])})})(Math.round(x),Math.round(y),i)}})();
function pfuetze(x,y,rx,ry,s){de(x-rx-5,y-ry-4,x+rx+5,y+ry+5,function(g){for(var yy=-ry-2;yy<=ry+2;yy++){var k=1-yy*yy/((ry+2)*(ry+2));if(k<=0)continue;var w=(rx+3)*Math.sqrt(k)+hs(s+yy)*3;R(g,x-w,y+yy,2*w,1,'#6d5031')}
  for(yy=-ry;yy<=ry;yy++){k=1-yy*yy/(ry*ry+.1);if(k<=0)continue;w=rx*Math.sqrt(k)+(hs(s+yy*3)-.5)*4;R(g,x-w,y+yy,2*w,1,yy<-ry*.3?'#8fa3a2':yy<ry*.3?'#73888a':'#5c6f70');if(yy<0)R(g,x-w*.5,y+yy,w*.5,1,'#b9cbc6')}R(g,x+rx*.3,y+1,5,1,'#cfdcd4')})}
pfuetze(694,1842,17,5,1);pfuetze(318,1850,12,4,2);pfuetze(905,1940,20,6,3);pfuetze(1250,1612,11,3,4);pfuetze(210,1622,9,3,5);pfuetze(846,1746,10,4,6);
// Fladen, in den jemand getreten ist: Abdruck, und die Sandale steckt noch
function fladen(x,y,s,tritt){de(x-12,y-8,x+26,y+8,function(g){schatten(g,x+1,y+2,9,4,.3);oval(g,x,y,8,4,'#4b3519');oval(g,x-1,y-1,6,3,'#63471f');oval(g,x-1,y-2,3,1,'#7f6130');if(tritt){R(g,x-3,y-2,7,3,'#3a2812');R(g,x-2,y-1,5,1,'#2a1c0c');R(g,x+12,y-1,9,3,'#8a5a30');R(g,x+12,y-2,9,1,'#b47c46');R(g,x+15,y-4,1,3,'#6a4020');R(g,x+18,y-4,1,3,'#6a4020');R(g,x+15,y-5,4,1,'#6a4020')}})}
fladen(1010,1932,1,true);fladen(1210,1928,2);fladen(1470,1870,3);fladen(742,1902,4);fladen(1320,1836,5);
de(448,1600,470,1612,function(g){R(g,452,1604,4,3,'#efe8d4');R(g,452,1607,1,2,'#efe8d4');R(g,455,1607,1,2,'#d8c8a0');al(g,.5,function(){oval(g,461,1606,4,2,'#6e1f16')})});   // ein Zahn
de(1218,1596,1228,1602,function(g){R(g,1220,1597,4,3,'#c99a30');R(g,1220,1597,3,1,'#f4d66e')});
// Abgesteckte Standflächen: Schnur am Boden, Pflöcke, Pfostenlöcher; Boxen und Ringe als Marken
GEO.staende.forEach(function(s,n){if(!n||MV4)return;var x0=s.x-s.b/2,x1=s.x+s.b/2,y0=s.y-42,y1=s.y;de(x0-6,y0-10,x1+6,y1+6,function(g){for(var x=x0;x<x1;x++){var b=Math.round(Math.sin((x-x0)/(x1-x0)*Math.PI)*3);R(g,x,y0+b+1,1,1,'rgba(40,26,12,.35)');R(g,x,y0+b,1,1,(x&2)?'#e2cfa0':'#a88c58');R(g,x,y1+b+1-3,1,1,'rgba(40,26,12,.35)');R(g,x,y1+b-3,1,1,(x&2)?'#e2cfa0':'#a88c58')}
  for(var y=y0;y<y1-2;y++){R(g,x0,y,1,1,(y&2)?'#e2cfa0':'#a88c58');R(g,x1,y,1,1,(y&2)?'#e2cfa0':'#a88c58')}
  [[x0,y0],[x1,y0],[x0,y1-3],[x1,y1-3]].forEach(function(p,i){R(g,p[0]-2,p[1]-6+(i&1),5,9,O);R(g,p[0]-1,p[1]-5+(i&1),3,7,'#8c6740');R(g,p[0]-1,p[1]-5+(i&1),3,1,'#d0a870')});
  for(var i=0;i<3;i++){var px=x0+(x1-x0)*(.2+.3*i);oval(g,px,y0+18,4,2,'#4a3319');oval(g,px,y0+18,2,1,'#22150a')}})});
GEO.stall.boxen.forEach(function(b,i){de(b.x-44,1716,b.x+44,1800,function(g){for(var x=-42;x<42;x++)if(hs(x*1.9+i*31)>.2)R(g,b.x+x,1722,1,2,'#8f866c');for(var k=0;k<6;k++){var q=b.x-40+k*14;R(g,q,1718+(hs(k+i*6)*3|0),11,6,'#5f5844');R(g,q,1717+(hs(k+i*6)*3|0),11,5,['#a39a7e','#938a6f','#b3aa8d'][(hs(k*3+i)*3)|0]);R(g,q+1,1717+(hs(k+i*6)*3|0),8,1,'#cfc6a8')}
  [[-42,1792],[42,1792]].forEach(function(p){oval(g,b.x+p[0],p[1],5,2.6,'#4a3319');oval(g,b.x+p[0],p[1],3,1.4,'#1d1208')})});kreide(b.x,1808,['ONE','TWO','THREE','FOUR','SORRY'][i],8,.75)});
GEO.ringe.forEach(function(r,i){de(r.x-12,1872,r.x+12,1896,function(g){oval(g,r.x,1886,5,2.4,'#4a3319');oval(g,r.x,1886,3,1.2,'#1d1208');al(g,.6,function(){for(var a=0;a<16;a++)if(a!==3+i)R(g,r.x+Math.cos(a/16*TAU)*9,1886+Math.sin(a/16*TAU)*5,2,1,'#efe6cc')})})});

// ── Vorzeichnen in kleinen Häppchen, erst wenn Boden und Häuser fertig sind (wie leben.js) ──
var bau=[],offen0=L4._offen,alles0=L4._allesVorzeichnen,E={bereit:false,figuren:false,bytes:0,schrittMax:0,n:0,summe:0,fehler:''};
L4._offen=function(){return(offen0?offen0():0)+bau.length};L4._allesVorzeichnen=function(){if(alles0)alles0();L4.baue(bau,1/0);fertig()};
function fertig(){if(E.bereit||bau.length)return;E.bereit=true;aufbauen()}
function blatt(w,h){E.bytes+=w*h*4;return leinwand(w,h)}

// ══════ Musterstück 1: der Stand „Arms“ ══════
var X0=ARMS.x0,X1=ARMS.x1,W=X1-X0,HI=FY-34,VK=FY-86,TT=FY-27,TB=10;      // hintere Pfosten, Vorderkante der Plane, Tischkante, Tiefe der Tischplatte im Bild
var sperren=[];function sperre(x,y,w,h){L4.gehkarte.setze({x:x,y:y,w:w,h:h},2);sperren.push([x,y,w,h])}
// Waffen am Haken (Griff oben, klein und klar): jede anders, jede mit Macke
function haken(g,x,y,art){R(g,x-1,y-3,3,2,'#22201d');R(g,x,y-1,1,3,'#57524a');y+=2;
 if(art===0){R(g,x-1,y,3,5,'#6b3f22');R(g,x-1,y,1,5,'#93603a');R(g,x-4,y+5,9,2,'#2a2622');R(g,x-4,y+5,8,1,'#b08a3c');R(g,x-2,y+7,5,20,'#2b2f31');R(g,x-1,y+7,3,19,'#a7b1b2');R(g,x-1,y+7,1,19,'#dfe6e2');R(g,x,y+27,1,2,'#a7b1b2');R(g,x+2,y+14,1,2,'#2b2f31');R(g,x,y+18,2,4,'#7a2a1e')}      // Gladius mit Scharte
 else if(art===1){R(g,x,y,2,27,'#5d4028');R(g,x,y,1,27,'#8c6740');R(g,x-7,y+17,9,10,'#262a2c');R(g,x-6,y+18,8,8,'#8d989a');R(g,x-7,y+17,2,10,'#d3dbd8');R(g,x-3,y+20,3,3,'#8a4a28')}      // Axt
 else if(art===2){for(var i=0;i<6;i++){R(g,x-1+(i&1),y+i*2,2,2,i&1?'#8b9092':'#5a5f60')}oval(g,x,y+17,6,6,'#22262a');oval(g,x,y+17,5,5,'#767f82');oval(g,x-1,y+15,2,2,'#b9c2c2');[[-7,0],[6,0],[0,-7],[0,6],[-5,5],[4,5]].forEach(function(p){R(g,x+p[0],y+17+p[1],2,2,'#c9cfcc')});R(g,x+2,y+22,2,3,'#7a2a1e')}      // Morgenstern
 else if(art===3){oval(g,x,y+10,8,8,'#20262a');oval(g,x,y+10,7,7,'#8c979b');oval(g,x-2,y+7,3,3,'#c6d0d0');R(g,x-8,y+14,17,3,'#59646a');R(g,x-6,y+17,4,5,'#7d888c');R(g,x+3,y+17,4,5,'#59646a');linie(g,x-13,y+6,x+13,y+12,'#8a6238',1);R(g,x+12,y+11,3,3,'#c9cfcc');R(g,x-15,y+4,3,3,'#b8402e')}      // Helm, Pfeil steckt noch
 else{R(g,x-1,y,3,4,'#6b3f22');R(g,x-3,y+4,7,2,'#8a8270');for(i=0;i<16;i++)R(g,x-1+Math.round(i*i*.045),y+6+i,3,1,i%5===2?'#7a4a2a':'#9aa4a6')}}      // krumm gehauenes Schwert
// Rückwand: Segeltuch zwischen krummen Pfosten, Regal mit Gerümpel, dunkel unter der Plane
L4.bild({id:'mv-arms-hinten',ort:'market-stall',x:X0-14,y:HI-104,w:W+28,h:108,fy:HI,fuss:{x:X0,y:HI-6,w:W,h:8},male:function*(g){g.translate(-(X0-14),-(HI-104));var x,y,i;
 for(x=X0;x<X1;x++){var u=(x-X0)/W,fa=.5+.5*Math.sin(x*.17+Math.sin(x*.05)*2);for(y=VK-4;y<HI;y+=1){var li=.5+(y-VK)/(HI-VK)*.42+fa*.1+(ih(x,y)-.5)*.07;g.fillStyle='rgb('+((142*li)|0)+','+((118*li)|0)+','+((82*li)|0)+')';g.fillRect(x,y,1,1)}yield}
 yield;[[430,18,30,17,'#5d4a52'],[612,22,24,20,'#4e5a3c'],[520,30,18,12,'#6d3a2a']].forEach(function(f,j){R(g,f[0],VK+f[1],f[2],f[3],f[4]);for(i=0;i<f[2];i+=4){R(g,f[0]+i,VK+f[1]-1,2,1,'#c9b48a');R(g,f[0]+i+1,VK+f[1]+f[3],2,1,'#c9b48a')}});
 al(g,.34,function(){for(i=0;i<7;i++)oval(g,470+hs(i)*13,VK+30+i*3,4-i*.4,2,'#4a130e')});      // alter Spritzer an der Wand
 yield;brett(g,X0+6,VK+11,W-12,4,'#6b4a2c',31);brett(g,X0+4,HI-21,W-60,4,'#6b4a2c',37);      // Hakenleiste, Regal
 [[412,9],[426,6],[441,11],[456,8],[470,10]].forEach(function(f,j){var b=f[1]>8?5:4;R(g,f[0]-b-1,HI-22-f[1],2*b+2,f[1]+1,O);var fc=['#8a4a2c','#4f6a58','#a07a44','#5f4a70','#7a7468'][j];for(i=0;i<2*b;i++)R(g,f[0]-b+i,HI-21-f[1],1,f[1]-1,shade(fc,1.25-.6*i/(2*b)));R(g,f[0]-b+1,HI-20-f[1],1,f[1]-4,'#f0dcb0');R(g,f[0]-b,HI-19-(f[1]>>1),2*b,2,'#e4d4a8');R(g,f[0]-2,HI-24-f[1],4,3,'#c2a878')});
 yield;zettel(g,622,VK+18,['LEFT GLOVES','1 pair'],5);
 pfosten(g,X0-4,HI-100,HI,6,3,3);pfosten(g,X1-2,HI-100,HI,6,8,-2);al(g,.4,function(){R(g,X0,HI-8,W,8,'#120c06')})}});
var LEIST=[[489,0],[513,3],[541,1],[571,2],[597,4]],PEND=[];
// Tisch: drei ungleiche Bohlen auf schiefen Böcken, Kerben, Fleck, darunter Kram
L4.bild({id:'mv-arms-tisch',ort:'market-stall',x:X0-26,y:TT-TB-4,w:W+52,h:FY-TT+TB+10,fy:FY,fuss:{x:X0-10,y:FY-14,w:W+20,h:14},male:function(g){g.translate(-(X0-26),-(TT-TB-4));var i,x;
 schatten(g,X0+W/2+8,FY-2,W/2+8,6,.42);al(g,.36,function(){R(g,X0+6,TT+5,W-10,FY-TT-7,'#140d06')});
 // unter dem Tisch: Kiste „Spare hands“, Sack Zähne, Eimer, lose Speere
 brett(g,438,FY-17,56,16,'#7d5834',41);brett(g,438,FY-9,56,1,'#4d361f',3,{ohneNagel:1});text(g,'SPARE HANDS',466,FY-7,6,'#f0deb0');R(g,446,FY-21,3,5,'#8a5a38');R(g,450,FY-22,3,6,'#a36c44');R(g,454,FY-21,3,5,'#8a5a38');
 oval(g,536,FY-8,12,8,O);oval(g,536,FY-8,11,7,'#a8925f');oval(g,533,FY-10,7,4,'#c9b480');R(g,533,FY-18,6,4,'#8f7a4c');R(g,531,FY-15,10,1,'#4d3a1e');text(g,'TEETH',536,FY-10,5,'#3a2818');[[549,1],[553,2],[551,0]].forEach(function(p){R(g,p[0],FY-2-p[1],2,2,'#f1ead6')});
 R(g,590,FY-14,17,13,O);for(i=0;i<12;i++)R(g,591+(i>7?1:0),FY-13+i,15-(i>7?2:0),1,i%5===0?'#3c3833':'#6f6250');oval(g,598,FY-13,7,2,'#5a1a14');R(g,595,FY-14,4,1,'#8a3a2c');R(g,602,FY-21,2,9,'#8c6740');
 // Böcke
 [[X0+14,-3],[X0+W/2-8,2],[X1-26,3]].forEach(function(b,j){linie(g,b[0],TT+4,b[0]-7+b[1],FY-2,O,5);linie(g,b[0]+1,TT+4,b[0]-6+b[1],FY-3,'#7d5834',3);linie(g,b[0]+8,TT+4,b[0]+15+b[1],FY-2,O,5);linie(g,b[0]+9,TT+4,b[0]+16+b[1],FY-3,'#8c6740',3);brett(g,b[0]-3+b[1],FY-13,18,3,'#6b4a2c',50+j)});
 brett(g,X1-20,FY-3,13,2,'#c0a070',5);R(g,X1-17,FY-5,7,2,'#a08050');      // Keil
 // Platte: Aufsicht, dann Kante
 for(i=0;i<3;i++){var yy=TT-TB+i*3.4,a=X0-6+[3,-2,1][i],b2=X1+6+[-2,3,0][i];brett(g,a,yy,b2-a,3,['#9a7448','#a88152','#8f6b41'][i],60+i*7)}
 brett(g,X0-7,TT,W+14,5,'#84603a',77);for(x=X0+8;x<X1-4;x+=17+hs(x)*21){R(g,x,TT-TB+hs(x*2)*7,4+hs(x)*4,1,'#5a3f24');if(hs(x*3)>.6)R(g,x+2,TT,1,4,'#4d361f')}
 al(g,.62,function(){oval(g,628,TT-5,9,3,'#5a1712');R(g,622,TT-1,2,7,'#5a1712');R(g,631,TT-1,2,4,'#5a1712')});
 // Läufer aus mottenzerfressenem Tuch, hängt ungleich herunter
 for(x=496;x<556;x++){var l=8+Math.round(Math.sin(x*.31)*1.6+hs(x>>2)*4),f=.82+.2*Math.sin(x*.42);if((x>518&&x<523)||(x>541&&x<544))l-=5;R(g,x,TT-TB+1,1,TB+l,shade('#7c2c2a',f));R(g,x,TT,1,1,shade('#a8483e',f));if(x%4<2)R(g,x,TT+l-1,1,2,'#c79a44')}
 // Strichliste an der Kante
 for(i=0;i<9;i++)R(g,X0+12+i*3+(i>4?3:0),TT+1,1,4,'#e9dcb6');R(g,X0+10,TT+3,16,1,'#e9dcb6')}});
// Ladenhüter, solange keine echte Ware da ist (kunden.js nimmt das Bild weg)
L4.bild({id:'sf3-market-stall-deko',ort:'market-stall',x:X0,y:TT-30,w:W,h:40,fy:FY+1,fuss:{x:X0,y:FY-10,w:W,h:8},male:function(g){g.translate(-X0,-(TT-30));
 R(g,414,TT-4,5,3,'#6a4426');linie(g,419,TT-3,441,TT-6,'#aeb7b4',2);R(g,418,TT-6,2,6,'#b08a3c');zettel(g,405,TT-18,['Barely used'],5);R(g,452,TT-6,13,4,'#7a4a28');R(g,467,TT-5,13,4,'#8c5a34');R(g,455,TT-8,2,3,'#4a2a14');R(g,470,TT-7,2,3,'#4a2a14');zettel(g,456,TT-27,['Sandals. One','careful corpse.'],5);
 oval(g,570,TT-8,9,7,O);oval(g,570,TT-8,8,6,'#8a5a3a');oval(g,570,TT-8,4,3,'#c9a640');R(g,575,TT-11,3,4,'#140d06');zettel(g,562,TT-26,['Hole: free'],5);R(g,614,TT-5,26,3,'#3a3430');for(var i=0;i<6;i++)R(g,614+i*4,TT-5,2,1,'#8a847a');zettel(g,610,TT-18,['Chain, warm'],5)}});

// Plane: 8 Bilder Wind. Spalte für Spalte gerechnet: durchhängend zwischen den Pfosten, Falten, verblichene Streifen, Flicken, Flecken, gezackter Saum mit Fehlstellen
var PLW=W+36,PLH=92,PLX=X0-18,PLY=HI-104,PLN=8,PLANE=null;
var FLICK=[[.12,.28,.085,.36,[96,112,122]],[.58,.12,.07,.3,[172,140,84]],[.83,.44,.075,.34,[104,96,58]],[.34,.56,.05,.26,[150,64,48]]];
function planeMalen(id,k,xa,xe){var d=id.data,ph=k/PLN*TAU;for(var x=xa;x<xe;x++){var u=(x-18)/W,sack=Math.abs(Math.sin(u*Math.PI*2)),rand=Math.max(0,-u,u-1)*W,oben=4+sack*2+(rand>0?rand*.6:0);if(rand>12)continue;
  var well=Math.sin(u*8.5-ph)*(.6+.8*sack),unten=52+sack*5+well*1.3+(hs(x>>3)>.86?-1:0),zn=Math.floor((x+3)/15),zl=6+hs(zn*3.1)*6,zx=((x+3)%15)/15,zack=hs(zn*7.7)>.9?0:Math.max(0,Math.sin(zx*Math.PI))*zl,fl=Math.sin(ph+zn*1.9)*1.6;
  var ende=unten+zack+(zack?fl:0);
  for(var y=Math.round(oben);y<ende;y++){var v=(y-oben)/(unten-oben),saum=v>1,px=x+(v-.5)*(u-.5)*-26,st=Math.floor((px+2)/22)&1,c=st?[222,206,170]:[168,62,46],li=1.1-.2*Math.min(1,v)+.1*Math.sin(x*.33+v*2.2)+.1*Math.sin(u*8.5-ph+v*2.4)*(.3+sack)+(ih(x,y)-.5)*.06;
   if(hs(zn*5+st)>.8&&!saum)li*=.96;var vb=noise(x*.06+3,y*.09);if(vb>.6)li*=1-(vb-.6)*.5;      // Wasserflecken
   if(v<.1)li*=.8;if(saum)li*=.84;
   for(var f=0;f<FLICK.length;f++){var q=FLICK[f],a=u-q[0],b=v-q[1];if(a>=0&&a<q[2]&&b>=0&&b<q[3]){c=q[4];var ex=Math.min(a,q[2]-a)*W,ey=Math.min(b,q[3]-b)*50;if(ex<1.4||ey<1.4)c=((x+y)>>1)&1?[228,210,168]:[58,40,24];else if(f===1&&((x>>1)+(y>>1)&3)===0)c=[140,108,60]}}
   var lx=(u-.708)*W,ly=(v-.68)*50,ld=lx*lx+ly*ly*1.5+(ih(x>>1,y>>1)-.5)*14;if(ld<34){c=ld<19?[46,33,22]:[96,70,44];li=ld<19?.9:li}      // Brandloch mit angesengtem Rand
   if(y>=ende-1.2)li*=.62;if(saum&&y<unten+1.2)li*=.75;var o=(y*PLW+x)*4;d[o]=c[0]*li;d[o+1]=c[1]*li;d[o+2]=c[2]*li;d[o+3]=255}
  // Nahtschnur oben
  if(rand<8){o=(Math.round(oben)*PLW+x)*4;d[o]=70;d[o+1]=48;d[o+2]=26;d[o+3]=255}}}
(function(){var c0=null;L4.bild({id:'mv-arms-plane',ort:'market-stall',x:PLX,y:PLY,w:PLW,h:PLH,fy:FY+.2,fuss:{x:X0,y:FY-10,w:W,h:8},male:function*(g){var id=g.createImageData(PLW,PLH);for(var x=0;x<PLW;x+=4){planeMalen(id,0,x,Math.min(PLW,x+4));yield}g.putImageData(id,0,0)}});
 bau.push(function(){PLANE=blatt(PLW*4,PLH*2)});for(var k=0;k<PLN;k++)(function(k){var id=null;for(var t=0;t<6;t++)(function(t){bau.push(function*(){if(!id)id=PLANE.getContext('2d').createImageData(PLW,PLH);for(var x=Math.floor(PLW*t/6),x1=Math.floor(PLW*(t+1)/6);x<x1;x+=4){planeMalen(id,k,x,Math.min(x1,x+4));yield}if(t===5){PLANE.getContext('2d').putImageData(id,(k%4)*PLW,(k>>2)*PLH);id=null}})})(t)})(k)})();
// Vordere Pfosten, Abspannseile, Laterne, Fass mit Speeren und Besen, Preistafel
L4.bild({id:'mv-arms-vorn',ort:'market-stall',x:X0-44,y:VK-6,w:W+90,h:FY-VK+10,fy:FY+.1,fuss:{x:X0-30,y:FY-10,w:22,h:10},male:function(g){g.translate(-(X0-44),-(VK-6));
 linie(g,X0-14,VK+2,X0-39,FY-2,'#5d4a2a',1);linie(g,X0-13,VK+2,X0-38,FY-2,'#c9ae76',1);R(g,X0-41,FY-7,4,8,O);R(g,X0-40,FY-6,2,6,'#8c6740');linie(g,X1+14,VK+2,X1+38,FY-2,'#5d4a2a',1);linie(g,X1+13,VK+2,X1+37,FY-2,'#c9ae76',1);R(g,X1+36,FY-7,4,8,O);R(g,X1+37,FY-6,2,6,'#8c6740');
 R(g,X1+28,VK+46,6,8,'#b8402e');R(g,X1+29,VK+54,3,2,'#8a2a1e');      // Lappen am Seil, damit keiner stolpert
 pfosten(g,X0-14,VK-2,FY,5,5,2);pfosten(g,X1+9,VK-2,FY,5,11,-3);seil(g,X0-13,VK+10,5,4);seil(g,X1+8,VK+16,5,3);seil(g,X0-14,FY-24,5,3);}});
L4.bild({id:'mv-arms-fass',x:X0-44,y:FY-62,w:40,h:68,fy:FY+3,fuss:{x:X0-42,y:FY-6,w:26,h:9},male:function(g){var x=15,b=64;schatten(g,x+4,b-1,14,4,.35);
 linie(g,x-5,b-22,x-9,3,'#8c6740',2);R(g,x-11,0,4,7,'#aeb7b4');linie(g,x+1,b-22,x+3,9,'#7d5834',2);for(var i=0;i<9;i++)R(g,x-1+i,4+hs(i)*3,1,9,['#c9a65a','#a98440','#e2c87e'][i%3]);linie(g,x+6,b-22,x+12,12,'#6b4a2c',2);R(g,x+11,7,3,7,'#8d989a');
 for(i=0;i<24;i++){var w=10+Math.sin(i/24*Math.PI)*2.4;R(g,x-w-1,b-25+i,2*w+2,1,O);for(var j=-w;j<w;j++)R(g,x+j,b-25+i,1,1,shade('#7a5230',(1.2-.5*(j+w)/(2*w))*(((j+30)|0)%5===0?.7:1)))}
 [4,18].forEach(function(y){R(g,x-12,b-25+y,24,2,'#3f3b36');R(g,x-12,b-25+y,7,1,'#8a8478')});zettel(g,x-12,b-17,['BROOM 2','SPEAR 2'],5)}});
sperre(X0-46-RAND+10,FY-50,W+92+2*RAND-20,52);sperre(X0-44-RAND,FY-12,66,20);

// Schild an Ketten über der Plane, schwingt
var SCHILDB=null,LATERNE=null,KLINGEN=[];
bau.push(function(){var c=blatt(150,44),g=c.getContext('2d');schild(g,75,2,'ARMS',16,{farbe:'#8a5c30',s:3,w:78,h:7,ecke:'#3a2a1a'});schild(g,80,27,'Barely Used. Once.',8,{farbe:'#a3763f',s:9,schief:-.03});R(g,40,24,1,5,'#3a3430');R(g,112,24,1,4,'#3a3430');linie(g,42,5,53,16,'#c3cac6',1);linie(g,42,16,53,5,'#c3cac6',1);SCHILDB=c});
bau.push(function(){var c=blatt(30,40),g=c.getContext('2d');R(g,14,0,1,8,'#3a3430');for(var r=11;r>3;r-=2)al(g,.1,function(){oval(g,14,20,r,r,'#ffcf6a')});R(g,9,8,11,3,'#221e19');R(g,8,11,13,16,'#221e19');R(g,10,12,9,14,'#c98a2c');R(g,11,14,7,11,'#f0bf52');R(g,13,17,3,6,'#fff3b8');R(g,14,11,1,16,'#221e19');R(g,9,27,11,2,'#3d372e');R(g,10,7,9,1,'#5d564a');LATERNE=c});
LEIST.forEach(function(l){bau.push(function(){var c=blatt(34,38);haken(c.getContext('2d'),17,4,l[1]);KLINGEN.push(c)})});

// ══════ Musterstück 2: der Karren auf Platz 3 ══════
// MV5 (ludus/karrenplatz.js) setzt KA.weg: Der echte Karren 3 ersetzt das Musterstück, die Knechte schieben dann an ihm (KA.s, KA.rot). KA.still: Karren 3 ist im Dienst, die Knechte führt MV5
var KA={weg:false,still:false,x:GEO.karren[2].x,y:GEO.karren[2].y,s:0,v:0,ziel:0,rot:0,neig:0,fig:null,last:[[0,0],[0,0],[0,0]]},KW=196,KH=104,KAX=80,KAY=96,RADN=48,RR=17,RADB=[],KASTEN=[],LAST=[],RUEBE=null;
function radMalen(g,cx,cy,dreh,fern){var f=fern?.6:1,i,a,c=function(h){return shade(h,f)};for(i=0;i<8;i++){a=dreh+i/8*TAU;var ca=Math.cos(a),sa=Math.sin(a);
  if(i===2&&!fern){linie(g,cx,cy,cx+ca*(RR+3),cy+sa*(RR+3),'#171c1f',4);linie(g,cx+ca*5,cy+sa*5,cx+ca*(RR+2),cy+sa*(RR+2),'#dfe7e3',2);linie(g,cx+ca*7-sa*4,cy+sa*7+ca*4,cx+ca*7+sa*4,cy+sa*7-ca*4,'#e0b040',2);linie(g,cx,cy,cx+ca*4,cy+sa*4,'#6b3a20',2)}      // die fremde Speiche: ein Gladius
  else{linie(g,cx,cy,cx+ca*(RR-3),cy+sa*(RR-3),c(O),4);linie(g,cx,cy,cx+ca*(RR-3),cy+sa*(RR-3),c(i===5?'#c09a62':'#86613a'),2)}}
 for(i=0;i<112;i++){a=i/112*TAU;ca=Math.cos(a);sa=Math.sin(a);var k=((i/112*8-dreh/TAU*8)%8+8)%8,li=.82+.3*Math.max(0,-ca*.5-sa*.8);R(g,cx+ca*RR-.5,cy+sa*RR-.5,2,2,c(k>6.2&&k<6.7?'#9a6a3c':shade('#58534c',li)));R(g,cx+ca*(RR-2)-.5,cy+sa*(RR-2)-.5,2,2,c(shade((k|0)===1?'#a3763f':'#7a5632',li)));R(g,cx+ca*(RR-3.6)-.5,cy+sa*(RR-3.6)-.5,1,1,c(O))}
 oval(g,cx,cy,4,4,c(O));oval(g,cx,cy,3,3,c('#8c6740'));R(g,cx-1,cy-1,2,2,c('#3f3b36'));R(g,cx-2,cy-2,2,1,c('#c9a56e'))}
for(var ri=0;ri<RADN;ri+=4)(function(r0){bau.push(function(){if(KA.weg)return;if(!RADB.length)RADB=[blatt(40*RADN/2,80),blatt(40*RADN/2,80)];for(var r=r0;r<r0+4;r++)RADB.forEach(function(c,f){radMalen(c.getContext('2d'),(r%24)*40+20,(r>=24?40:0)+20,r/RADN*TAU,!!f)})})})(ri);
// Kasten in drei Neigungen (Spalten versetzt): Bretterwände, Eisenwinkel, Rungen, Deichsel mit Querholz auf der Stütze, aufgemalte Firma
function kastenRoh(g){var i,x=KAX,b=KAY;brett(g,x+38,b-24,44,4,'#7d5834',91);brett(g,x+74,b-31,4,18,'#6b4a2c',93);seil(g,x+74,b-25,4,3);linie(g,x+84,b-21,x+88,b-15,'#c9ae76',1);zettel(g,x+80,b-15,['LATE'],5);linie(g,x+56,b-20,x+60,b-1,O,4);linie(g,x+57,b-20,x+61,b-2,'#8c6740',2);
 brett(g,x-44,b-25,88,4,'#5d4028',95);for(i=0;i<3;i++)brett(g,x-43+[0,-1,1][i],b-42+i*6,86+[1,-1,0][i],5,['#8c6740','#7a5632','#946d42'][i],97+i*5);
 [-42,-15,13,39].forEach(function(q,j){brett(g,x+q,b-46+(j&1),4,24,'#6b4a2c',110+j);R(g,x+q,b-38,4,2,'#3f3b36');R(g,x+q,b-27,4,2,'#3f3b36');R(g,x+q+1,b-38,1,1,'#a39d90')});
 brett(g,x-35,b-33,17,5,'#b08a58',121);klein(g,'LUDUS',x-36,b-41,'#f6e6b6','left');klein(g,'& SON',x-9,b-41,'#f6e6b6','left');linie(g,x-3,b-38,x+12,b-40,'#c8402e',1);klein(g,'CARTS',x+18,b-41,'#f6e6b6','left');
 al(g,.4,function(){for(i=0;i<60;i++)R(g,x-43+hs(i)*86,b-28+hs(i*3)*6,2,1,'#4d3820')});al(g,.55,function(){R(g,x+29,b-36,3,9,'#5a1712');R(g,x+30,b-27,1,5,'#5a1712')})}
bau.push(function(){if(KA.weg)return;var r=leinwand(KW,KH);kastenRoh(r.getContext('2d'));for(var n=-1;n<=1;n++){var c=blatt(KW,KH),g=c.getContext('2d');for(var x=0;x<KW;x+=4)g.drawImage(r,x,0,4,KH,x,n*Math.round((x-KAX)/34),4,KH);KASTEN.push(c)}});
// Ladung in drei Gruppen mit eigenem Nachschwingen: [Säcke hinten, Teppich mit Sandalen, Kiste und Fass]
function sack(g,x,y,w,h,c,s,o){oval(g,x,y-h/2,w/2+1,h/2+1,O);for(var yy=-h/2;yy<=h/2;yy++){var ww=w/2*Math.sqrt(Math.max(0,1-Math.pow(yy/(h/2+.1),2)*.82));for(var xx=-ww;xx<=ww;xx++)R(g,x+xx,y-h/2+yy,1,1,shade(c,1.16-.34*(xx+ww)/(2*ww+.1)-.16*(yy+h/2)/h+(ih(x+xx|0,yy*3+s|0)-.5)*.14))}
 R(g,x-3,y-h-3,6,4,O);R(g,x-2,y-h-2,4,3,shade(c,.9));R(g,x-3,y-h+1,6,1,'#8a2f22');if(o)text(g,o,x,y-h/2-3,5,'#3a2818');linie(g,x+w*.2,y-h*.7,x+w*.3,y-h*.3,shade(c,.7),1)}
bau.push(function(){RUEBE=blatt(12,12);ruebe(RUEBE.getContext('2d'),6,9);if(KA.weg)return;var a=blatt(KW,KH),g=a.getContext('2d'),x=KAX,b=KAY-38;sack(g,x-27,b+4,25,22,'#b39a64',1);sack(g,x-8,b+4,22,19,'#9c8a68',2);sack(g,x-19,b-10,31,20,'#c4ab74',3,'FLOUR?');LAST.push(a);
 var c=blatt(KW,KH);g=c.getContext('2d');for(var i=0;i<58;i++){var q=i/58,px=x-14+i,py=b-4-i*.36;R(g,px,py-6,1,13,O);for(var j=-5;j<6;j++){var m=((i>>2)+(j+8>>1))%4;R(g,px,py+j,1,1,shade(m===0?'#c99a44':m===2?'#2f4a5a':'#7a2a2e',1.15-.05*(j+5)))}}
 [[8,-.0],[40,0]].forEach(function(s){for(var j=-6;j<7;j++)R(g,x-14+s[0],b-4-s[0]*.36+j,2,1,j&1?'#d8c08a':'#8f7844')});
 var ex=x+44,ey=b-25;[[0,-4],[1,3]].forEach(function(s){R(g,ex-1,ey+s[1]-3,10,8,O);R(g,ex,ey+s[1]-1,5,4,'#d8c79a');R(g,ex+5,ey+s[1]-2,3,6,'#a8713e');R(g,ex+5,ey+s[1]-2,1,6,'#d09a5c');R(g,ex+1,ey+s[1]-1,1,4,'#6a3c1c');R(g,ex+3,ey+s[1]-1,1,4,'#6a3c1c')});LAST.push(c);      // „Teppich“
 var d=blatt(KW,KH);g=d.getContext('2d');brett(g,x+3,b-9,27,13,'#a88152',131);brett(g,x+3,b-9,27,3,'#8c6740',133);g.save();g.translate(x+16,b+1);g.rotate(Math.PI);text(g,'THIS SIDE UP',0,-1,4,'#7a2418');g.restore();
 for(i=0;i<17;i++){var w=7+Math.sin(i/17*Math.PI)*1.8;R(g,x+37-w-1,b-13+i,2*w+2,1,O);for(j=-w;j<w;j++)R(g,x+37+j,b-13+i,1,1,shade('#84592f',1.2-.5*(j+w)/(2*w)))}[3,12].forEach(function(y){R(g,x+28,b-13+y,18,1,'#3f3b36')});oval(g,x+37,b-13,6,1.6,'#6b4a2c');
 [[-38,4],[-33,2],[27,-9],[21,-9],[24,-13]].forEach(function(r){ruebe(g,x+r[0],b+r[1])});LAST.push(d)});
function ruebe(g,x,y){oval(g,x,y-3,4,3.6,O);oval(g,x,y-3,3,2.6,'#d9c6c0');R(g,x-3,y-5,6,2,'#8e3f6a');R(g,x-2,y-5,2,1,'#c07aa0');R(g,x-1,y-8,1,3,'#4f7a30');R(g,x+1,y-9,1,4,'#6f9b40')}
function karrenMalen(g){var x=KA.x+Math.round(KA.s),y=KA.y,r=((Math.round(KA.rot/TAU*RADN)%RADN)+RADN)%RADN,q=KASTEN[KA.neig+1],i;if(!q||!LAST.length)return;g.drawImage(SCHATTENK,KA.x-70+Math.round(KA.s),y-8);
 g.drawImage(RADB[1],(r%24)*40,r>=24?40:0,40,40,x-17,y-RR-29,40,40);for(i=0;i<2;i++)g.drawImage(LAST[i],x-KAX+KA.last[i][0],y-KAY+KA.last[i][1]+KA.neig*(i?1:-1)*0);g.drawImage(LAST[2],x-KAX+KA.last[2][0],y-KAY+KA.last[2][1]);
 g.drawImage(q,x-KAX,y-KAY);g.drawImage(RADB[0],(r%24)*40,r>=24?40:0,40,40,x-20,y-RR-21,40,40)}
var SCHATTENK=null;bau.push(function(){SCHATTENK=blatt(150,16);var g=SCHATTENK.getContext('2d');schatten(g,74,8,62,6,.34)});

// ══════ Abgesteckte Plätze, Wegweiser, Bretterstapel, Kiste im Hof ══════
function tafelAn(id,x,y,Z,o){if(MV4&&id!=='mv-schild-stall')return;o=o||{};var w=o.w||100,h=o.h||52;L4.bild({id:id,x:x-w/2,y:y-h,w:w,h:h+5,fy:y,fuss:{x:x-8,y:y-5,w:16,h:6},male:function(g){schatten(g,w/2+5,h,13,3,.32);pfosten(g,w/2-2,8,h,4,x*.13,o.lehn||1);Z.forEach(function(z){schild(g,w/2+(z[3]||0),z[2],z[0],z[1],{schief:z[4]||0,s:x+z[2],farbe:z[5]})})}});sperre(x-w/2-RAND,y-12,w+2*RAND,16)}
tafelAn('mv-schild-souvenirs',300,1546,[['SOUVENIRS',10,4,0,-.03],['Authentic. Mostly. Soon.',6,22,3,.02,'#a3763f']],{w:120});
tafelAn('mv-schild-goods',130,1546,[['GOODS',10,4,0,.04],['Still Falling Off a Cart',6,23,-2,-.02,'#a3763f']],{w:124,lehn:-2});
tafelAn('mv-schild-fenced',1428,1546,[['FISH',11,6,0,-.05,'#6f7a72']],{w:80,lehn:3});
tafelAn('mv-schild-stranger',1010,1546,[['RESERVED',9,4,0,.02,'#5a4a6a'],['for a man nobody invited',6,21,0,-.025,'#7a6a84']],{w:130});
tafelAn('mv-schild-stall',1336,1740,[['STABLE',11,2,0,-.02],['Oxen Wanted. No Complainers.',6,21,0,.02,'#a3763f']],{w:150});
L4.bild({id:'mv-wegweiser',x:862,y:1612,w:100,h:82,fy:1690,fuss:{x:900,y:1684,w:14,h:8},male:function(g){schatten(g,50,78,15,4,.34);pfosten(g,43,4,78,5,2.2,-2);
 [['AWAY',10,1,'#8a6236'],['AWAY',27,-1,'#a3763f'],['REGRET',44,1,'#7a4a34']].forEach(function(p,i){var w=breite(g,p[0],9)+14,x=p[2]>0?40:52-w;g.save();g.translate(0,[0,1,0][i]);brett(g,x,p[1],w,12,p[3],i*17+3);var s=p[2]>0?x+w+1:x-2;for(var k=0;k<6;k++){R(g,s+k*p[2],p[1]+k-1,1,14-2*k,O);if(k<5)R(g,s+k*p[2],p[1]+k,1,12-2*k,p[3])}text(g,p[0],x+w/2,p[1]+2,9,'#f5e3b4');g.restore()});
 for(var i=0;i<6;i++)R(g,44+hs(i)*5,70+hs(i*3)*6,1,6,i&1?'#6f8b44':'#4f6a2c');oval(g,40,77,5,2,'#8f866c');oval(g,55,78,4,2,'#a39a7e')}});sperre(862-RAND,1678,100+2*RAND,16);
L4.bild({id:'mv-bretter',x:1496,y:1640,w:74,h:48,fy:1684,fuss:{x:1498,y:1672,w:66,h:12},male:function(g){schatten(g,40,43,34,5,.34);for(var r=0;r<5;r++)for(var k=0;k<2;k++)brett(g,3+hs(r*3+k)*5+k*31,36-r*6+k,31+hs(r+k*7)*4,5,HOLZ[(r+k)%4],r*9+k*5);zettel(g,18,1,['STABLE, SOME','ASSEMBLY REQ.'],5)}});sperre(1490,1668,84,18);
// Alter Standplatz im Hof: Kiste „Returns“ ohne Boden, was man hineinwirft, liegt darunter
L4.bild({id:'mv-returns',x:1070,y:1196,w:96,h:66,fy:1256,fuss:{x:1092,y:1246,w:50,h:12},male:function(g){g.translate(15,0);schatten(g,36,60,28,5,.32);pfosten(g,10,14,60,4,4,1);pfosten(g,52,14,60,4,9,-1);R(g,24,53,9,4,'#8a5a30');R(g,24,52,9,1,'#b47c46');oval(g,42,54,5,4,'#20262a');oval(g,42,54,4,3,'#8c979b');linie(g,19,58,34,55,'#aeb7b4',2);R(g,17,57,4,3,'#6b3a20');
 brett(g,8,18,50,8,'#8c6740',5);brett(g,8,26,50,8,'#7a5632',8);brett(g,9,34,48,5,'#946d42',11);al(g,.5,function(){R(g,12,40,42,2,'#140d06')});text(g,'RETURNS',33,21,10,'#f5e3b4');schild(g,33,4,'Drop Here. Forget It.',5,{s:4,schief:.02})}});sperre(1070-RAND,1244,96+2*RAND,16);

// ══════ Figuren: Händler und zwei Knechte als echte 1.0-Figuren ══════
var KAp=null;function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(A)return KAp=A().then(function(k){return{k:k,b:''}});if(root.AT3Kampf)return KAp=Promise.resolve({k:root.AT3Kampf,b:BASIS+'../'});if(S)return Promise.reject(new Error('not ready'));
 return KAp=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../kampfanschluss.js'+(V?'?v='+V:'');s.onload=function(){ok({k:root.AT3Kampf,b:BASIS+'../'})};s.onerror=function(){KAp=null;no(new Error('kampfanschluss.js'))};D.head.appendChild(s)})}
function frage(art,w){return anschluss().then(function(a){var k=a.k.starteKern(a.b,V);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++a.k.nr;a.k.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:art,nr:nr,wunsch:w})})})})}
function person(id,o){var body={},st={};'head neck chest belly ls rs lua rua lfa rfa lh rh lt rt lsh rsh lf rf'.split(' ').forEach(function(b){body[b]={hp:100,max:100,strength:20,agility:20,robust:20,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[]}});
 'strength stamina condition agility dexterity reflex precision block balance toughness pain will aggression tactics teamwork experience morale'.split(' ').forEach(function(s){st[s]=20});
 return{id:'mv-'+id,name:o.name,age:o.age,height:o.h,weight:o.w,arm:76,leg:93,fat:o.fat||15,muscle:o.mus||24,armStrength:30,potential:40,fatigue:0,blood:100,fame:0,traits:[],skills:{},mastery:{},moves:{},stats:st,body:body,scars:[],equipment:{weapon:null,secondary:null,shield:null,armor:{}},
  enemyGear:{weapon:null,secondary:null,shield:null,armor:{}},appearance:Object.assign({voice:1},o.ap)}}
var LEUTE=[{id:'haendler',name:'Honest Gaius',sub:'Arms dealer. Never robbed. Twice.',dir:1,ue:'polieren',x:ARMS.haendler.x,fy:ARMS.haendler.y,o:{age:54,h:171,w:102,fat:36,ap:{skin:'#c89468',shade:'#8d6242',hair:'#4a4038',style:2,beard:3,cloth:'#50683f'}}},
 {id:'knecht-l',name:'Lucius Forward',sub:'Cart hand. Pushes.',dir:0,ue:'schieben',x:KA.x-59,fy:KA.y+1,o:{age:27,h:184,w:96,mus:44,ap:{skin:'#b98056',shade:'#7d5237',hair:'#2a211c',style:0,beard:1,cloth:'#7c5a36'}}},
 {id:'knecht-r',name:'Titus Backward',sub:'Cart hand. Also pushes.',dir:1,ue:'schieben',x:KA.x+59,fy:KA.y+1,o:{age:33,h:172,w:88,mus:40,ap:{skin:'#e0b68e',shade:'#a67d5c',hair:'#8a5a2c',style:4,beard:2,cloth:'#5d6b76'}}}];
LEUTE.forEach(function(p){p.x0=p.x;p.grund=p.ueb=null;p.pose='stehen';p.t=0;p.b=0;p.fig=null});
function holen(){if(E.holt)return;E.holt=true;var G=LEUTE.map(function(p,i){return{id:i+1,g:person(p.id,p.o)}});Promise.all([frage('ludusbild',{gs:G}),frage('uebungsbild',{gs:G.map(function(g,i){return{id:i+1,g:g.g,uebung:LEUTE[i].ue,dir:LEUTE[i].dir}}).concat(root.AT3FEILSCHSZENE?[{id:4,g:G[0].g,uebung:'handeln',dir:1}]:[])})]).then(function(r){
  LEUTE[0].ges=r[1].bilder[3]||null;      // MV12: Gesten beim Feilschen
  LEUTE.forEach(function(p,i){p.grund=r[0].bilder[i];p.ueb=r[1].bilder[i];if(!p.grund||!p.ueb)throw new Error('Figur '+p.id+' '+(r[1].fehler||''));
   p.fig=L4.figur({id:'mv-'+p.id,art:'markt',x:p.x,y:p.fy,fy:p.fy,bw:34,bh:74,unten:4,tw:14,th:56,male:function(g){figMalen(g,p)},gleich:p.id==='haendler'?null:function(){return p.pose==='stehen'?p.dir:null},tippen:function(){antippen(p)}})});E.figuren=true;E.holt=false},
  function(e){E.holt=false;E.fehler=String(e&&e.message||e);E.wieder=jetzt()+4000})['catch'](function(e){E.holt=false;E.fehler=String(e&&e.message||e);E.wieder=jetzt()+1e9})}
function figMalen(g,p){var b,c,z,k;if(p.pose==='tun'&&p.ueb){b=p.ueb;c=p.b;z=0;k=b.k||1}else if(p.pose==='geste'&&p.ges){b=p.ges;c=p.gc;z=0;k=b.k||1}else{b=p.grund;c=p.pose==='gehen'?Math.floor((p.weg||0)/4.2)&7:p.pose==='sitzen'?9:p.pose==='umschauen'?(p.t%2<1?10:11):8;z=p.dir;k=1}if(!b)return;g.drawImage(b.bild,c*b.cw,z*b.ch,b.cw,b.ch,p.fig.x-b.ax*k,p.fig.fy-b.ay*k,b.cw*k,b.ch*k);
 if(p.id==='haendler'&&E.klinge&&Math.abs(p.x-p.x0)<2&&p.pose!=='geste')klinge(g,p);      // MV12: unterwegs zum Kunden legt er sie weg
 if(p.pose==='geste'&&p.ges&&(c===6||c===9)&&p.ges.hand){var hd=p.ges.hand[c];g.fillStyle='#5a3a10';g.fillRect(Math.round(p.fig.x+hd[0])-2,Math.round(p.fig.fy+hd[1])-3,4,4);g.fillStyle='#ffe07a';g.fillRect(Math.round(p.fig.x+hd[0])-1,Math.round(p.fig.fy+hd[1])-2,2,2)}}
// Die Klinge, die nicht sauber wird: liegt vor ihm, der Lappen folgt der Hand
function klinge(g,p){var x=p.fig.x-15,y=TT-TB+1;g.fillStyle='#20262a';g.fillRect(x-17,y-2,28,4);g.fillStyle='#b4bebc';g.fillRect(x-16,y-1,26,2);g.fillStyle='#e6ece6';g.fillRect(x-16,y-1,26,1);g.fillStyle='#7a1f16';g.fillRect(x-7,y-1,6,2);g.fillStyle='#4d120d';g.fillRect(x-5,y,3,1);g.fillStyle='#b08a3c';g.fillRect(x+11,y-4,2,7);g.fillStyle='#6b3a20';g.fillRect(x+13,y-1,6,2);
 if(p.pose==='tun'){var r=LAPPEN[p.b];g.fillStyle='#8d8466';g.fillRect(x-4+r,y-5,9,5);g.fillStyle='#d8cfae';g.fillRect(x-3+r,y-5,7,3);g.fillStyle='#9a3a2c';g.fillRect(x-1+r,y-3,3,1)}}
var LAPPEN=[-6,-3,0,3,5,3,0,-3,-6,-3,1,-2];

// ── Antippen und Sprüche ──
if(root.fetch)root.fetch(BASIS+'../sprache/markt-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j},function(e){E.fehler='texts '+e});
var zuletzt={},ZN=1;function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}ZN=20261216;      // nur Darstellung, kein Spielzufall
function spruch(k){var A=TX&&TX[k];return A?GEO.stapel(zuletzt,k,A,zf):''}
var REDE=0,BLASE=null;function sage(p,s,ms){if(!s||!L4.zeige||!p.fig||UHR<REDE)return;if(BLASE)L4.zeige(BLASE,null);BLASE={x:Math.round(p.fig.x),y:Math.round(p.fig.fy-MASS-9)};L4.zeige(BLASE,s,{ms:ms||2600,wer:L4.sprecher&&L4.sprecher(p.fig,function(){return p.fig&&{x:p.fig.x,y:p.fig.fy-MASS-9}})});REDE=UHR+(ms||2600)/1000}
var ESC=function(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
function antippen(p){var e=D.querySelector('#ludus4 .l4karte');if(!e)return;var s=spruch('tipp.'+p.id);e.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(p.name)+'</b><br><span class="leise">'+ESC(p.sub)+'</span>'+(s?'<p class="l4schild">“'+ESC(s)+'”</p>':'');e.hidden=false;e.dataset.id='mv-'+p.id}

// ══════ Bewegung ══════
var UHR=0,PT=[],TEIL=[],TN=0;for(var pi=0;pi<128;pi++)PT.push(Math.sin(pi/128*TAU));
function pend(a){return PT[((a*128/TAU|0)%128+128)%128]}
for(var ti2=0;ti2<60;ti2++)TEIL.push({an:false,x:0,y:0,vx:0,vy:0,b:0,t:0,l:0,c:'',g:1});
function wirf(x,y,b,n,art,ri){for(var i=0;i<n;i++){var q=TEIL[TN=(TN+1)%60];q.an=true;q.x=x+(zf()-.5)*8;q.y=y;q.b=b+zf()*4;q.t=0;if(art==='staub'){q.vx=(ri||0)*(6+zf()*14)+(zf()-.5)*8;q.vy=-5-zf()*9;q.l=.7+zf()*.7;q.c=zf()>.5?'#cdb182':'#b99a6a';q.g=0;q.r=2+(zf()*2|0)}else{q.vx=(zf()-.5)*34;q.vy=-18-zf()*26;q.l=3+zf()*3;q.c=zf()>.4?'#d9bc72':'#b08c46';q.g=90;q.r=1}}}
var RUEBEN=[],STR={z:'ruhe',t:1.2,n:0,sieger:1,wer:0},HA={z:'polieren',t:0,preis:40,n:0};
function bildVon(p,dt,tempo){p.t+=dt*tempo;var d=p.ueb.dauer,s=p.t*1000;var g=0,i;for(i=0;i<d.length;i++)g+=d[i];s%=g;for(i=0;i<d.length-1&&s>=d[i];i++)s-=d[i];p.b=i}
function karrenSchritt(dt){var A=LEUTE[1],B=LEUTE[2],S=STR;if(GEO.leben.lehen.knechte){S.z='ruhe';S.t=1.2;KA.s+=((S.lage||0)-KA.s)*Math.min(1,dt*4);KA.v=0;KA.neig=0;A.t+=dt;B.t+=dt;A.x=A.x0+KA.s;B.x=B.x0+KA.s;return}      // MV11: Szene oder Feierabend
 S.t-=dt;var drueckt=S.z==='druecken'||S.z==='ruck';
 if(S.z==='ruhe'){KA.ziel=S.lage||0;if(S.t<=0){S.z='druecken';S.t=4.2+zf()*2.2;A.pose=B.pose='tun';A.t=0;B.t=.45;sage(S.n&1?B:A,spruch('karren.los'),1700)}}
 else if(S.z==='druecken'){S.ph=(S.ph||0)+dt*(3.1+.6*pend(UHR*.9));KA.ziel=(S.lage||0)+pend(S.ph)*2.4+pend(S.ph*2.3)*.9;if(S.t<=0){S.z='ruck';S.t=1.1;S.sieger=S.lage>0?-1:S.lage<0?1:(S.n&2?-1:1);S.lage=(S.lage||0)+S.sieger*11;KA.ziel=S.lage;wirf(KA.x+KA.s-S.sieger*4,KA.y-2,KA.y,9,'staub',-S.sieger);if(!KA.weg){wirf(KA.x+KA.s,KA.y-50,KA.y,5,'halm');rueber(S.sieger)}}}
 else if(S.z==='ruck'){if(S.t<=0){S.z='streit';S.t=5.4;S.n++;A.pose=B.pose='umschauen';A.t=B.t=0;S.wer=S.n&1;S.gesagt=0}}
 else{var k=5.4-S.t;A.pose=k>1.6?'stehen':'umschauen';B.pose=k>1.1?'stehen':'umschauen';if(!S.gesagt&&k>.7){S.gesagt=1;sage(S.wer?A:B,spruch('karren.a'),2100)}if(S.gesagt===1&&k>3){S.gesagt=2;sage(S.wer?B:A,spruch('karren.b'),2200)}if(S.t<=0){S.z='ruhe';S.t=2.5+zf()*8}}
 // Feder und Dämpfung: Der Karren antwortet mit Gewicht, die Ladung schwingt nach
 var alt=KA.s,f=S.z==='ruck'?120:46;KA.v+=((KA.ziel-KA.s)*f-KA.v*9)*dt;KA.s+=KA.v*dt;KA.rot+=(KA.s-alt)/RR;KA.neig=KA.v>7?-1:KA.v<-7?1:0;
 for(var i=0;i<3;i++){var L=KA.last[i];L.p=L.p||0;L.w=L.w||0;var ac=-(KA.v-(L.va||0))/Math.max(dt,.001)*[.016,.022,.011][i];L.va=KA.v;L.w+=(ac*9-L.p*[90,60,130][i]-L.w*[5,3.4,7][i])*dt;L.p+=L.w*dt;L.p=Math.max(-3,Math.min(3,L.p));L[0]=Math.round(L.p);L[1]=Math.abs(L.p)>1.6?-1:0}
 if(drueckt){bildVon(A,dt,1);bildVon(B,dt,.93);S.st=(S.st||0)-dt;if(S.st<=0){S.st=.22+zf()*.3;var w=zf()>.5;wirf((w?A:B).x+(w?-7:7),KA.y,KA.y,1,'staub',w?-1:1);if(Math.abs(KA.v)>5)wirf(KA.x+KA.s,KA.y-1,KA.y,1,'staub',KA.v>0?-1:1)}}else{A.t+=dt;B.t+=dt}
 A.x=A.x0+KA.s;B.x=B.x0+KA.s}
function rueber(ri){var d=RUEBEN.length>2?RUEBEN.shift():{};d.x=KA.x+KA.s+ri*-38;d.y=KA.y-42;d.b=KA.y+9+zf()*9;d.vx=-ri*(26+zf()*22);d.vy=-32;d.rollt=true;d.t=0;RUEBEN.push(d)}
function haendlerSchritt(dt){var p=LEUTE[0],H=HA,K=root.AT3KUNDEN,zahlt=null;if(GEO.leben.lehen.gaius){p.t+=dt;H.z='polieren';H.t=0;return}H.t+=dt;
 // MV12: Er kommt hinter dem Tisch zum Kunden, feilscht und geht danach zurück (ludus/feilschszene.js sagt, wohin und welche Geste)
 var FZ=root.AT3FEILSCHSZENE,Z=FZ&&FZ.haendler?FZ.haendler():null;if(Z||Math.abs(p.x-p.x0)>.5){var ziel=Z?Math.min(X1-22,Z.x):p.x0,dx=ziel-p.x;H.z='polieren';H.t=0;if(Z&&Z.sofort){p.x=ziel;dx=0}
  if(Math.abs(dx)>.5){var v=Math.min(Math.abs(dx),62*dt);p.pose='gehen';p.dir=dx<0?1:0;p.x+=dx<0?-v:v;p.weg=(p.weg||0)+v;return}p.x=ziel;p.dir=1;if(Z){p.pose=Z.col!=null&&p.ges?'geste':'stehen';p.gc=Z.col;return}}
 if(K&&K.leute)K.leute().forEach(function(q){if(q.fig&&q.st==='zahlt')zahlt=q});
 if(zahlt){p.pose='stehen';p.dir=zahlt.x>p.x?0:1;if(H.kunde!==zahlt.key){H.kunde=zahlt.key;H.z='polieren';H.t=3}return}      // wer zahlt, hat seine ganze Aufmerksamkeit
 p.dir=1;if(H.z==='polieren'){p.pose='tun';bildVon(p,dt,H.t>5?1.7:1.1);if(H.t>8.5){H.z='schauen';H.t=0;p.t=0}}
 else if(H.z==='schauen'){p.pose='umschauen';p.t+=dt*.8;if(H.t>2.4){H.z='aufgeben';H.t=0;H.preis=H.preis>=95?40:H.preis+5;H.n++;H.neu=UHR;if(PREISL)PREISL._fi=-1;sage(p,spruch('haendler'),2800)}}
 else{p.pose='stehen';if(H.t>4.2+(H.n%3)){H.z='polieren';H.t=0;p.t=0}}}
var PREISL=null;
// MV11: gelöschte Laterne (tagsüber): kaltes Glas, Docht ohne Flamme
function lampeAus(g,nr,x,y,w,h){var L=GEO.leben.lampe;if(!L||L[nr]!==0)return;g.globalAlpha=1;g.fillStyle='#4a5250';g.fillRect(x,y,w,h);g.fillStyle='#6d7874';g.fillRect(x+1,y+1,2,h-3);g.fillStyle='#1d1a16';g.fillRect(x+(w>>1),y+h-5,1,4)}
GEO.lampeAus=lampeAus;
function aufbauen(){if(!L4.leben)return;L4.entferne('mv-arms-plane');
 L4.leben({id:'mv-arms-plane',ebene:'sortiert',fy:FY+.2,fps:7,rect:{x:PLX,y:PLY,w:PLW,h:PLH},male:function(g,t){var bo=pend(t*.37)+pend(t*.23+1),k=Math.floor(bo>.5||GEO.leben.w(568)>.25?t*7:t*3.5)%PLN;g.drawImage(PLANE,(k%4)*PLW,(k>>2)*PLH,PLW,PLH,PLX,PLY,PLW,PLH)}});
 L4.leben({id:'mv-arms-schild',ebene:'sortiert',fy:FY+.3,fps:12,rect:{x:494,y:PLY-9,w:152,h:50},male:function(g,t){var wi=GEO.leben.w(570),a=(pend(t*1.1)*.016+pend(t*.31)*.012)*(1+wi*4)+wi*.04;g.save();g.translate(570,PLY-8);g.rotate(a);g.drawImage(SCHILDB,-75,2);g.restore()}});
 L4.leben({id:'mv-arms-laterne',ebene:'sortiert',fy:FY+.4,fps:12,rect:{x:X0-30,y:VK+4,w:38,h:46},male:function(g,t){g.save();g.translate(X0-11,VK+5);g.rotate(pend(t*1.7+2)*.07);g.globalAlpha=.93+.07*pend(t*9);g.drawImage(LATERNE,-14,0);lampeAus(g,0,-4,12,9,14);g.restore();g.globalAlpha=1}});
 LEIST.forEach(function(l,i){L4.leben({id:'mv-arms-haken-'+i,ebene:'sortiert',fy:HI+.1+i*.01,fps:15,rect:{x:l[0]-18,y:VK+11,w:36,h:42},male:function(g,t){var b=.5+.5*pend(t*.37+i*.4),wi=GEO.leben.w(l[0]),a=pend(t*(2.1+i*.23)+i*1.7)*(.03+.075*b+.16*wi)+wi*.12;g.save();g.translate(l[0],VK+14);g.rotate(a);g.drawImage(KLINGEN[i],-17,-3);g.restore()}})});
 // Preiszettel an der Klinge: wird teurer, wenn er aufgibt (klappt um)
 PREISL=L4.leben({id:'mv-arms-preis',ebene:'sortiert',fy:FY+1.2,fps:12,rect:{x:668,y:TT-1,w:34,h:22},male:function(g){var u=HA.neu!=null?Math.min(1,(UHR-HA.neu)/.5):1,h=Math.max(1,Math.round(15*Math.abs(1-2*u))),pr=u<.5?HA.preis-5:HA.preis;if(u<.5&&HA.preis===40)pr=95;g.fillStyle='#3a2a18';g.fillRect(670,TT+1,28,h+2);g.fillStyle=u<1?'#f8efd2':'#e9dcb6';g.fillRect(671,TT+2,26,h);if(h>11)text(g,pr+' g',684,TT+5,9,'#8a2418');g.fillStyle='#8a2a1e';g.fillRect(683,TT,2,2)}});
 if(!KA.weg)KA.fig=L4.figur({id:'mv-karren',art:'karren',x:KA.x,y:KA.y,fy:KA.y,bw:118,bh:102,unten:8,tw:52,th:58,male:karrenMalen,tippen:function(){antippen({id:'karren',name:'Cart No. 3',sub:'Both ends are the front.'})}});if(!KA.weg)sperre(KA.x-84-6,KA.y-18,180,24);
 L4.leben({id:'mv-teile',ebene:'sortiert',fy:KA.y+1.5,fps:30,rect:{x:KA.x-130,y:KA.y-74,w:260,h:104},male:function(g){for(var i=0;i<60;i++){var q=TEIL[i];if(!q.an)continue;g.globalAlpha=q.g?1:.6*(1-q.t/q.l);g.fillStyle=q.c;g.fillRect(Math.round(q.x),Math.round(q.y),q.g?3:q.r,q.g?1:q.r)}g.globalAlpha=1;
  RUEBEN.forEach(function(r){g.fillStyle='rgba(30,20,8,.3)';g.fillRect(Math.round(r.x)-3,Math.round(r.b),7,1);g.drawImage(RUEBE,Math.round(r.x)-6,Math.round(r.y)-9)})}});
 E.klinge=true}
function schritt(dt){UHR+=dt;if(!E.figuren)return;if(!KA.still)karrenSchritt(dt);haendlerSchritt(dt);LEUTE.forEach(function(p){if(p.fig)p.fig.x=Math.round(p.x)});
 for(var i=0;i<60;i++){var q=TEIL[i];if(!q.an)continue;q.t+=dt;if(q.t>q.l){q.an=false;continue}q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.g){q.vy+=q.g*dt;if(q.y>=q.b){q.y=q.b;q.vy=0;q.vx=0}}else{q.vx*=1-2*dt;q.vy*=1-1.4*dt}}
 RUEBEN.forEach(function(r){if(!r.rollt)return;r.t+=dt;r.vy+=220*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;if(r.y>=r.b){r.y=r.b;r.vy=r.vy>30?-r.vy*.34:0;r.vx*=r.vy?.8:1-2.2*dt;if(Math.abs(r.vx)<1.5)r.rollt=false}})}
function imBild(){var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return c.y+h>1390&&c.x-w<800&&c.x+w>330&&c.z>.2}
var RAF=0,LETZT=0,PAUSE=false;function planen(ms){if(RAF||PAUSE)return;RAF=1;if(ms)setTimeout(function(){root.requestAnimationFrame(takt)},ms);else root.requestAnimationFrame(takt)}
function takt(ts){RAF=0;if(PAUSE)return;if(!L4.laeuft||!L4.laeuft()){LETZT=0;planen(500);return}var t0=jetzt();
 if(bau.length){if(!offen0||offen0()===0)L4.baue(bau,2);planen();return}fertig();
 if(!imBild()){LETZT=0;planen(400);return}if(!E.figuren&&!E.holt&&t0>(E.wieder||0))holen();
 var dt=LETZT?Math.min(.06,(ts-LETZT)/1000):0;LETZT=ts;schritt(dt);var ms=jetzt()-t0;E.n++;E.summe+=ms;E.schrittMax=Math.max(E.schrittMax,ms);planen()}
planen(300);

root.L4MARKT=Object.assign(GEO,{muster:KA,musterAnfang:function(){STR.z='ruhe';STR.t=1.5;STR.lage=0;KA.s=KA.v=KA.ziel=0},wirf:wirf,sage:sage,
 werk:{R:R,al:al,oval:oval,linie:linie,leinwand:leinwand,text:text,klein:klein,kleinB:kleinB,brett:brett,pfosten:pfosten,seil:seil,schild:schild,zettel:zettel,schatten:schatten,shade:shade,ih:ih,noise:noise,hs:hs,sack:sack,ruebe:ruebe,pend:pend,frage:frage,person:person,O:O},mess:E,klein:klein,kleinB:kleinB,leute:function(){return LEUTE},karrenStand:function(){return{x:KA.x+KA.s,y:KA.y,z:STR.z,rueben:RUEBEN.length,s:KA.s}},haendlerStand:function(){return{z:HA.z,preis:HA.preis,n:HA.n}},sperren:sperren,holen:holen,schritt:schritt,uhr:function(){return UHR},pause:function(an){PAUSE=!!an;if(!an)planen()},
 teile:function(){return TEIL.filter(function(q){return q.an}).length},texte:function(){return TX}});
// Dasselbe Werkzeug (werk) für die übrigen Stände, um Maße, Hölzer, Sperren und Vorzeichnen ergänzt (MV4, ludus/staende.js)
Object.assign(GEO.werk,{MV4:MV4,FY:FY,HOLZ:HOLZ,RAND:RAND,breite:breite,sperre:sperre,blatt:blatt});
})(typeof self!=='undefined'?self:this);
