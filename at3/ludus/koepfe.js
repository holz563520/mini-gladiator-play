// WAS DIE DATEI TUT: Der Stand „Headquarters“ am Markt (MARKT_FAHRPLAN.md, Schritt MV13b): self.L4KOEPFE. Die Leine mit den Schrumpfköpfen derer, die in der Arena wirklich geköpft wurden.
// · Köpfe: nur aus koepfe.js (MV13a, Fragen koepfe und kopf). Gesicht aus dem Kampfkern (KK.schrumpfkopf: der abgeschlagene Kopf aus 1.0, getrocknet), je Kopf sieben Drehungen. Höchstens zwölf an der Leine,
//   die wertvollsten, getrocknete links, frische tropfend am rechten Rand; der Rest liegt im Korb „Assorted“. Leer: Wäscheklammern und ein Schild.
// · Stand: Barbierbude mit Dach aus Haar, daneben eine Wäscheleine in zwei Reihen. Calvus (echte 1.0-Figur) geht hinter der Leine entlang, kämmt einen Kopf und fragt ihn nach seiner Meinung.
// · Die Köpfe pendeln im Wind, drehen sich langsam und schauen immer weg von dem, der gerade davorsteht.
// · Verkauf: gerechnet wird allein im Weltkern. Steht ein Verkauf neu im Protokoll und ist der Käufer noch am Markt, kommt er zu Fuß, feilscht (Worte aus feilschszene.js plan) und trägt den Kopf heim.
// · Antippen: ein Kopf öffnet die Karte des Kriegers (Wert und woraus, Kopf neben dem Lebenden, wer er war, seine Geschichte), sonst die Liste. geschichte(k, X) baut jede Zeile nur aus gespeicherten Daten.
// · Leistung: alles vorgezeichnet, je Kopf ein drawImage, Bilder einmal je Kopf aus dem Kampfkern, außerhalb des Bildausschnitts steht alles still.
// Nichts im Spielstand. Notausschalter ?mv13b=0 (auch ?mv13a=0, ?mv4=0, ?mv=0, ?mv0=0): Datei wird nicht geladen, der Platz bleibt frei. Werkzeug tools/mv13b-koepfe.cjs.
(function(root){
'use strict';
// ══════ Rechnung (auch für Node) ══════
var TAG=12000,MAX=12,REIHE=6;
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);h^=h>>>15;h=Math.imul(h,0x85ebca6b);return(h^h>>>13)>>>0}
function fuell(s,w){return String(s==null?'':s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
// Wer hängt wo? L = Antwort von koepfe (wertvollste zuerst). Getrocknete von links, frische von rechts; was schon hängt, behält seinen Platz, solange er passt. → {leine:[Kopf|null × 12], korb:[…]}
function verteile(L,alt){var da=L.slice(0,MAX),leine=[],i,frei;for(i=0;i<MAX;i++)leine.push(null);var platz={};(alt||[]).forEach(function(k,j){if(k)platz[k.id]={j:j,t:k.trocken}});
 da.forEach(function(k){var p=platz[k.id];if(p&&p.t===k.trocken&&!leine[p.j])leine[p.j]=k;else p&&delete platz[k.id]});
 var reihen=[[7,8,9,10,6,11,0,1,2,3,4,5],[11,10,9,8,7,6,5,4,3,2,1,0]];      // zuerst die untere Reihe, dann die obere; Platz 6 hängt dicht am Budenpfosten, dort kommt Calvus mit dem Kamm nicht hin
 da.forEach(function(k){if(leine.indexOf(k)>=0)return;frei=reihen[k.trocken?0:1].filter(function(j){return !leine[j]});if(frei.length)leine[frei[0]]=k});return{leine:leine,korb:L.slice(MAX)}}
function zettelText(k,verkauft){return verkauft?'SOLD':!k.trocken?'WET':k.eigen&&!k.frei?'KIN':k.wert<1000?String(k.wert):k.wert<99500?(k.wert/1000).toFixed(k.wert<9950?1:0)+'K':'LOTS'}
function ersetze(X,s){var W=X.wunde,b='';for(var k in W)if(s.indexOf(k)>=0&&k.length>b.length)b=k;return b?W[b]:''}
function waffe(X,d){var n=X.waffe[d];return n?/hands$|^$/.test(n)?'his bare hands':(/^[aeiou]/.test(n)?'an ':'a ')+n:''}
// Die Geschichte des Kriegers: drei bis sechs Zeilen [{art, text, quelle}], nur aus k (Antwort von kopf). Was es nicht gibt oder nicht übersetzt werden kann, fehlt. geruecht = erfunden und so gekennzeichnet
function geschichte(k,X){var Z=[],t=function(a,w){return fuell(X['geschichte.'+a],w)},h=hash(k.id+k.name),i,tod=k.tod||{};
 function zu(art,text,quelle){if(text&&!/\{\w+\}/.test(text))Z.push({art:art,text:text,quelle:quelle})}
 var b=k.best;if(b&&b.kampf)zu('best',t(b.skulls===1?'best1':'best',{kampf:b.kampf,skulls:b.skulls,tag:b.tag+1}),b);
 var GEW={geteilt:9,kopf:8,kehle:7,schaedel:6,kill:5,verblutet:4,glied:3,umgehauen:1},T=(k.taten||[]).filter(function(x){return x.opfer&&GEW[x.art]}).sort(function(a,c){return(c.tot|0)-(a.tot|0)||(c.skulls|0)-(a.skulls|0)||GEW[c.art]-GEW[a.art]||a.tag-c.tag});
 T.slice(0,2).forEach(function(x){var mit=waffe(X,x.waffe),wen=x.wer&&x.wer!=='human'?X.tier[x.wer]||x.opfer:x.opfer;if(mit)zu('tat',t('tat.'+(x.tot||x.art==='glied'||x.art==='umgehauen'||x.art==='schaedel'?x.art:'umgehauen'),{opfer:wen,waffe:mit,waffeOhne:X.waffe[x.waffe]||'',tag:x.tag+1}),x)});
 var N=(k.narben||[]).map(function(n){return{n:n,teil:X.teil[n.teil],w:ersetze(X,n.grund||'')}}).filter(function(x){return x.teil&&x.w&&!(x.n.tag===tod.tag)});if(N.length&&Z.length<4){i=N[0];zu('narbe',t('narbe',{tag:i.n.tag+1,teil:i.teil,wunde:i.w}),i.n)}
 var V=(k.verletzungen||[]).map(function(s){var m=/^([^:]+): *(.+)$/.exec(s),te=m&&X.teilDe[m[1]],w=m&&ersetze(X,m[2]);return te&&w?te+', '+w:''}).filter(Boolean);if(V.length&&Z.length<4)zu('wunden',t('wunden',{liste:V.slice(0,3).join('; ')}),k.verletzungen);
 if(tod.kampf){var w2=waffe(X,tod.waffe||'');zu('ende',t(!tod.durch?'endeOhne':tod.waffe&&w2?'ende':'endeWer',{kampf:tod.kampf,tag:tod.tag+1,ort:tod.ort||'somewhere',durch:tod.durch,waffe:w2}),tod)}
 if(k.nurDieser||Z.length<2)zu('geruecht',X.geruechte[h%X.geruechte.length],null);
 var B=k.bilanz||[0,0,0],S=X.schluss,G=(k.eigen?S.eigen:[]).concat(B[1]>=3?S.sieger:[],B[2]>=2?S.kills:[],!k.nurDieser&&B[0]===1?S.neu:[],k.alter>=38?S.alt:[]);if(!G.length)G=S.immer;
 zu('schluss',fuell(G[(h>>>5)%G.length],{s:B[1],t:B[2],a:k.alter,tag:tod.tag+1}),B);return Z.slice(-6)}
var RE={MAX:MAX,verteile:verteile,zettelText:zettelText,geschichte:geschichte,waffe:waffe,fuell:fuell};
if(typeof module!=='undefined'&&module.exports){module.exports=RE;return}

// ══════ Hauptkern ══════
var G0=root.L4MARKT,WZ=G0&&G0.werk,L4=root.L4,D=root.document,ST=root.L4STAENDE;if(!L4||!WZ||!WZ.MV4||!ST||!ST.dazu||!D)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var R=WZ.R,al=WZ.al,oval=WZ.oval,linie=WZ.linie,leinwand=WZ.leinwand,text=WZ.text,brett=WZ.brett,pfosten=WZ.pfosten,seil=WZ.seil,schild=WZ.schild,zettel=WZ.zettel,schatten=WZ.schatten,hs=WZ.hs,ih=WZ.ih,noise=WZ.noise,shade=WZ.shade,
 O=WZ.O,RAND=WZ.RAND,sperre=WZ.sperre,pend=WZ.pend,klein=G0.klein,kleinB=G0.kleinB,MASS=L4.MASS,TAU=Math.PI*2,FY=WZ.FY,HI=FY-34,TT=FY-27,TX=null;
var HX0=1130,HX1=1190,LX0=1196,LX1=1306,ORT='stall-heads',KOPF=.8,SLOT=[],YO=FY-113,YU=FY-63,E={bereit:false,figuren:false,fehler:'',bytes:0,schrittMax:0,n:0,summe:0,koepfe:0};
function sack(x,y0,tief){var u=(x-LX0)/(LX1-LX0);return Math.round(y0+tief*4*u*(1-u))}      // Durchhang der Leine
for(var si=0;si<MAX;si++){var sx=1212+(si%REIHE)*17.6;SLOT.push({x:sx,y:sack(sx,si<REIHE?YO:YU,4)})}
var jetzt=function(){return root.performance.now()},ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function t(k,w){return TX&&TX[k]!=null?fuell(TX[k],w):''}
function bild(id,x,y,w,h,fy,m){return L4.bild({id:id,ort:ORT,x:x,y:y,w:w,h:h,fy:fy,fuss:{x:x+8,y:FY-10,w:w-16,h:8},male:function(g){g.translate(-x,-y);return m(g)}})}
var bau=[],offen0=L4._offen,alles0=L4._allesVorzeichnen;L4._offen=function(){return(offen0?offen0():0)+bau.length};L4._allesVorzeichnen=function(){if(alles0)alles0();L4.baue(bau,1/0);fertig()};
function blatt(w,h){E.bytes+=w*h*4;return leinwand(w,h)}
function fertig(){if(E.bereit||bau.length)return;E.bereit=true;aufbauen()}
if(!G0.staende.some(function(s){return s.id==='heads'}))G0.staende.push({id:'heads',x:1216,y:FY,b:204,plaetze:[0,1,2,3,4,5].map(function(i){return{x:1140+i*31,y:1574}})});      // steht seit dem Zusammenführen auch in markt.js

// ══════ Boden: ausgetreten, voller abgeschnittener Haare, ein Fleck, der nicht trocknet ══════
var HAARE=['#6d4930','#2a211c','#c9a85c','#8f8a86','#a8623a','#d8d0bc'];
L4.bodenMaler({id:'mv13b-boden',z:2,male:function(g,x,y,w,h){if(y>1640||y+h<1490||x>1330||x+w<1100)return;var i,xx,yy;
 for(yy=1514;yy<1592;yy++)for(xx=1112;xx<1324;xx++){var a=(xx-1219)/98,b=(yy-1556)/31,d=a*a+b*b;if(d>1.15)continue;var n=noise(xx*.08+51,yy*.12);if(ih(xx,yy)<(1.15-d)*(.3+n*.8)*.8)R(g,xx,yy,1,1,n>.55?'rgba(96,68,38,.62)':'rgba(150,114,66,.6)')}
 for(i=0;i<150;i++){var hx=1136+hs(i)*172,hy=1546+hs(i*3)*34,hc=HAARE[(hs(i*7)*6)|0],l=2+hs(i*5)*4,r=hs(i*11)*3;for(var k=0;k<l;k++)R(g,hx+k,hy+Math.sin(k*.9+r)*1.2,1,1,hc)}
 for(i=0;i<90;i++){a=hs(i*2+3)*TAU;r=Math.sqrt(hs(i*5+1));R(g,1301+Math.cos(a)*r*11,1563+Math.sin(a)*r*4,2,1,i%4?'rgba(92,24,18,.6)':'rgba(140,40,30,.55)')}
 [[1268,1584],[1276,1587],[1284,1584]].forEach(function(p,j){al(g,.4,function(){R(g,p[0],p[1],4,2,'#5a1712');R(g,p[0]+3,p[1],1,2,'#5a1712')})})}});

// ══════ Bude ══════ Rückwand mit Regal, halb blindem Spiegel, Glas „Last Looks“ und der Perücke, die Calvus nie trägt
bild('mv13b-hinten',HX0-6,FY-104,HX1-HX0+14,74,HI,function*(g){var x,y,i;for(i=0;i<6;i++){var bx=HX0+i*10.2,c=['#6a5138','#5c4530','#725a3e','#634c36'][(hs(i*3+2)*4)|0];for(x=0;x<10;x++){for(y=FY-102;y<HI;y++)R(g,bx+x,y,1,1,shade(c,(x<1?.5:x<2?1.14:.8)+(y-FY+102)/230+(ih(bx+x|0,y)-.5)*.12));yield}}
 brett(g,HX0+3,FY-66,54,3,'#7d5834',301);
 R(g,HX0+5,FY-91,15,21,O);R(g,HX0+6,FY-90,13,19,'#b08a3c');R(g,HX0+8,FY-88,9,15,'#8fa6a4');R(g,HX0+8,FY-88,3,15,'#c4d4ce');linie(g,HX0+10,FY-86,HX0+15,FY-76,'#5f7270',1);linie(g,HX0+12,FY-81,HX0+16,FY-84,'#5f7270',1);      // Spiegel mit Sprung
 R(g,HX0+25,FY-79,11,14,O);R(g,HX0+26,FY-78,9,12,'#8fb4ac');R(g,HX0+26,FY-78,2,12,'#d8ece4');R(g,HX0+25,FY-81,11,3,'#b08a58');[[28,-74,'#3b2618'],[32,-73,'#4a6a8a'],[29,-70,'#4f6a3a'],[33,-69,'#5a3a22']].forEach(function(a){R(g,HX0+a[0],FY+a[1],3,3,'#f4ecd8');R(g,HX0+a[0]+1,FY+a[1]+1,1,1,a[2])});
 zettel(g,HX0+4,FY-62,['TRIM 2','SHAVE 3','SHRINK 40'],5,{rot:2});al(g,.42,function(){R(g,HX0,FY-104,HX1-HX0,9,'#120c06')})});
// Theke: Hackklotzbretter, Kämme nach Größe, Nadel und Garn
bild('mv13b-theke',HX0-12,FY-46,HX1-HX0+22,52,FY,function(g){var i;schatten(g,1162,FY-1,36,6,.42);R(g,HX0-4,TT+2,HX1-HX0+6,24,'#1c130a');for(i=0;i<4;i++)brett(g,HX0-4+[0,1,-1,0][i],TT+2+i*6,HX1-HX0+6+[1,-1,2,0][i],5,['#8a3a30','#d8caa4','#8a3a30','#d8caa4'][i],311+i*7);
 [HX0-5,HX1-2].forEach(function(x,j){brett(g,x,TT-1,5,27,'#6b4a2c',331+j)});brett(g,HX0-8,TT-4,HX1-HX0+14,5,'#a88152',341);
 klein(g,'LIPS SEALED.',1161,TT+8,'#4a1a14');klein(g,'SO ARE OURS.',1161,TT+20,'#4a1a14');al(g,.6,function(){oval(g,1178,TT-2,5,1.4,'#5a1712');R(g,1181,TT,1,7,'#5a1712')});
 [[HX0,9],[HX0+12,7],[HX0+22,5]].forEach(function(k,j){R(g,k[0],TT-7,k[1],2,['#c9a85c','#8a5a34','#d8d0bc'][j]);for(i=0;i<k[1];i+=2)R(g,k[0]+i,TT-5,1,2,['#a88438','#6b4226','#b8ae98'][j])});
 R(g,HX0+34,TT-12,7,9,O);R(g,HX0+35,TT-11,5,7,'#c8b48c');for(i=0;i<3;i++)R(g,HX0+35,TT-10+i*2,5,1,'#8f2f26');R(g,HX0+34,TT-12,7,2,'#7d5834');linie(g,HX0+41,TT-6,HX0+50,TT-11,'#dfe6e2',1);linie(g,HX0+40,TT-7,HX0+49,TT-12,'#8f2f26',1)});      // Garnrolle, Nadel
bild('mv13b-vorn',HX0-14,FY-104,HX1-HX0+28,110,FY+.1,function(g){pfosten(g,HX0-7,FY-100,FY,5,71,2);pfosten(g,HX1+1,FY-102,FY+1,5,77,-2);seil(g,HX0-7,FY-92,5,3);seil(g,HX1,FY-92,5,4);
 for(var y=0;y<46;y++)for(var x=0;x<5;x++)R(g,HX0-13+x,FY-66+y,1,1,shade(((y+x*2)/6|0)%3===0?'#a8322a':((y+x*2)/6|0)%3===1?'#e6dcc0':'#7a2a24',1.12-x*.11));R(g,HX0-14,FY-68,7,3,'#b08a3c');R(g,HX0-14,FY-20,7,3,'#b08a3c')});      // der Barbierstab. Das Rote war einmal weiß
// Dach aus Haar: lauter Strähnen in vielen Farben, mit Scheitel; die Traufe weht (aufbauen)
bild('mv13b-dach',HX0-22,FY-152,HX1-HX0+46,62,FY+.2,function*(g){var i,k,cx=1158;for(var x=HX0-13;x<HX1+14;x++){var u=(x-HX0+13)/(HX1-HX0+27),o=FY-140+26*Math.pow(Math.abs(u-.5)*2,2.2);R(g,x,o,1,FY-101-o,shade('#3a2a20',.8+ih(x,1)*.3))}
 g.save();g.beginPath();g.rect(HX0-22,FY-152,HX1-HX0+33,62);g.clip();for(var l=0;l<6;l++)for(i=0;i<70;i++){var sd=i*1.37+l*41,u2=hs(sd),sx=HX0-13+u2*(HX1-HX0+26),sei=sx<cx-4?-1:1,y0=FY-141+l*6+26*Math.pow(Math.abs(u2-.5)*2,2.2)*(1-l*.1),c=HAARE[(noise(sx*.07+3,l*.6)*6.5|0)%6],le=13+hs(sd*3)*10;for(k=0;k<le;k++)R(g,sx+sei*k*(.1+Math.abs(u2-.5)*.8),y0+k*.8,1,1,shade(c,1.22-k/le*.5-(u2>.6?.12:0)));if(!(i&7))yield}
 g.restore();for(k=0;k<28;k++)R(g,cx-4+Math.sin(k*.3)*.8,FY-141+k*.55,1,1,'#e0b890');      // Scheitel
 R(g,cx+17,FY-143,3,9,O);oval(g,cx+18,FY-144,3,2.6,'#c0404a');oval(g,cx+14,FY-145,3,2,'#d8606a');oval(g,cx+22,FY-145,3,2,'#d8606a')});      // eine Schleife

// ══════ Leine ══════ ein einziges Seil: von der Bude hinauf zur Rolle am krummen Pfahl und unten zurück
bild('mv13b-pfahl',1188,FY-146,132,152,FY-3,function(g){var x,y;linie(g,1190,FY-128,1311,FY-131,O,5);linie(g,1190,FY-127,1311,FY-130,'#7d5834',3);linie(g,1190,FY-127,1311,FY-130,'#a27a4a',1);
 pfosten(g,1307,FY-134,FY-2,5,91,-3);seil(g,1305,FY-129,7,4);linie(g,1300,FY-129,1308,FY-118,O,3);linie(g,1301,FY-129,1308,FY-119,'#8c6740',1);schatten(g,1311,FY-2,9,3,.35);
 [YO,YU].forEach(function(q){for(x=LX0-4;x<LX1+2;x++){y=sack(Math.max(LX0,Math.min(LX1,x)),q,4);R(g,x,y-1,1,3,'#4a3820');R(g,x,y,1,1,(x>>1)&1?'#e2cfa0':'#b89a62')}});for(y=YO;y<YU;y++)R(g,1307+(y&2?1:0),y,1,1,'#c9ae76');[YO,YU].forEach(function(q){oval(g,1307,q,3,3,O);oval(g,1307,q,2,2,'#8a8478');R(g,1307,q,1,1,'#1d1a17')})});
// Waschzuber, Hackklotz, Eimer unter den Frischen
bild('mv13b-kram',1236,FY-24,78,32,FY+.3,function(g){var i;schatten(g,1250,FY+1,14,3,.35);R(g,1239,FY-12,23,15,O);for(i=0;i<13;i++)for(var x=0;x<21-(i>7?2:0);x++)R(g,1240+x+(i>7?1:0),FY-10+i,1,1,shade(i===0||i===7?'#4a4540':'#946d42',1.2-.5*x/21-(x%5===0?.25:0)));oval(g,1250,FY-11,10,2.4,'#8fa8a6');[[1244,-13],[1249,-15],[1254,-13],[1258,-12]].forEach(function(b){oval(g,b[0],FY+b[1],2.4,2,'#e8eee6')});klein(g,'HEADS',1251,FY-9,'#f8eac0');klein(g,'ONLY',1251,FY-3,'#f8eac0');
 schatten(g,1278,FY+1,9,3,.35);R(g,1270,FY-9,17,10,O);for(x=0;x<15;x++)R(g,1271+x,FY-8,1,8,shade('#7d5834',1.2-.04*x-(hs(x)>.7?.2:0)));oval(g,1278,FY-9,8,2.4,'#b89262');oval(g,1278,FY-9,5,1.4,'#9a7448');R(g,1275,FY-10,5,1,'#5a1712');klein(g,'NEXT',1279,FY-5,'#e8d6a2');
 R(g,1294,FY-9,14,10,O);for(i=0;i<8;i++)R(g,1295+(i>4?1:0),FY-8+i,12-(i>4?2:0),1,i===2?'#3c3833':'#6f6250');oval(g,1301,FY-8,5.4,1.6,'#6a1a14');R(g,1298,FY-9,3,1,'#a8403a')});
sperre(HX0-12-RAND,FY-40,LX1-HX0+26+2*RAND,40);

// Das Firmenschild ist ein Kamm: Zinken nach unten, einer fehlt
bild('mv13b-schild',1192,FY-162,116,40,FY-2.9,function(g){var i,x=1196,y=FY-158,w=106;[1208,1288].forEach(function(q,j){pfosten(g,q,FY-146,FY-127,4,95+j*4,j?1:-1);seil(g,q,FY-131,4,2)});for(i=0;i<21;i++){if(i===13)continue;var l=8+(hs(i*5)>.85?-3:0);R(g,x+2+i*5,y+15,4,l+1,O);R(g,x+3+i*5,y+15,2,l,i&1?'#b98a4a':'#c99a58');R(g,x+3+i*5,y+15,1,l,'#e4bc7c')}brett(g,x,y,w,17,'#b5854a',351,{ohneNagel:1});R(g,x-1,y-1,3,3,'#24170c');R(g,x+w-2,y-1,3,3,'#24170c');text(g,'HEADQUARTERS',x+w/2+1,y+4,11,'#3a2010');text(g,'HEADQUARTERS',x+w/2,y+3,11,'#fbeec4')});
// Tafel Head Count an der Rückwand (Idee aus der zweiten MV13b-Fassung): echte Zahl, neu gemalt nur, wenn sie sich ändert
var ZAEHL='';function zaehlMalen(){var n=STAND.length,key=String(n);if(key===ZAEHL||!E.bereit)return;ZAEHL=key;var c=leinwand(24,26),g=c.getContext('2d');R(g,0,0,24,24,'#5a4128');R(g,1,1,22,22,'#26302c');for(var i=0;i<30;i++)R(g,2+hs(i)*20,2+hs(i*5)*19,1,1,'#3a4640');klein(g,'HEAD',12,2,'#e8e4d4');klein(g,'COUNT',12,8,'#e8e4d4');klein(g,String(n),12,15,'#f4d070');
 L4.bild({id:'mv13b-zaehler',ort:ORT,x:HX0+36,y:FY-92,w:24,h:26,fy:HI+.1,img:c})}
var UNTER=null,LEERB=null,HAARB=null,KLAMMER=null,SACKK=null;
bau.push(function(){UNTER=blatt(112,14);schild(UNTER.getContext('2d'),56,2,'Slightly Smaller Than Life',5,{farbe:'#8a6236',s:361,w:108,h:5})});
bau.push(function(){LEERB=blatt(84,34);var g=LEERB.getContext('2d');R(g,14,0,1,6,'#c9ae76');R(g,68,0,1,6,'#c9ae76');R(g,4,5,76,25,'#3a2a18');R(g,5,6,74,23,'#d8c490');for(var i=0;i<60;i++)R(g,5+hs(i)*72,6+hs(i*3)*22,2,1,'#c4ad78');text(g,'COMING SOON.',42,8,9,'#7a2418');klein(g,'ASK YOUR GLADIATORS.',42,21,'#33221a')});
bau.push(function(){KLAMMER=blatt(5,9);var g=KLAMMER.getContext('2d');R(g,0,0,5,9,O);R(g,1,1,1,7,'#d0a870');R(g,3,1,1,7,'#a87c48');R(g,1,4,3,1,'#57524a')});
// Haartraufe, vier Windbilder
bau.push(function*(){HAARB=blatt(92*4,22);var g=HAARB.getContext('2d');for(var k=0;k<4;k++)for(var i=0;i<78;i++){var x=2+i*1.14,c=HAARE[(noise(i*.12+9,2)*6.5|0)%6],l=7+hs(i*3+1)*11,w=Math.sin(k/4*TAU+i*.22)*2.2;for(var y=0;y<l;y++)R(g,k*92+x+w*Math.pow(y/l,1.5),y,1,1,shade(c,1.08-y/l*.45));if(!(i&7))yield}});
// Kopf ohne Gesicht (alte Stände, MV13a kennt ihn nur dem Namen nach): ein Säckchen mit Fragezeichen
bau.push(function(){SACKK=blatt(20,26);var g=SACKK.getContext('2d');WZ.sack(g,10,24,14,17,'#b39a64',3);klein(g,'?',10,14,'#3a2818')});

// ══════ Köpfe ══════
var STAND=[],LEINE=[],KORB=[],BILD={},HOLT=false,SOLD=null,MELD=null,N_KORB='';for(si=0;si<MAX;si++)LEINE.push(null);
function kern(){if(PROBE)return PROBE;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
var PROBE=null,FRAGT=false,NOCH=false,FRISCH=true,WLAD=null;
function skriptLaden(n,g){if(root[g])return Promise.resolve();return new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../'+n+VQ;s.onload=ok;s.onerror=function(){no(new Error(n))};D.head.appendChild(s)})}
function werkzeug(){return WLAD||(WLAD=skriptLaden('totenbuch.js','AT3TOTENBUCH').then(function(){return skriptLaden('koepfe.js','AT3KOEPFE')}).then(null,function(e){WLAD=null;throw e}))}
function hole(){var K=kern();if(!K||!K.koepfe)return Promise.resolve();if(FRAGT){NOCH=true;return Promise.resolve()}FRAGT=true;return K.koepfe().then(function(L){FRAGT=false;FRISCH=false;setze(L||[]);if(NOCH){NOCH=false;return hole()}},function(){FRAGT=false})}
// Ein verkaufter Kopf bleibt hängen, bis ihn der Käufer abholt (SOLD)
function setze(L){if(SOLD&&!SOLD.weg&&!L.some(function(k){return k.id===SOLD.kopf.id}))L=L.concat(SOLD.kopf).sort(function(a,b){return b.wert-a.wert||a.id-b.id});STAND=L;var q=verteile(L,LEINE);if(SOLD&&!SOLD.weg&&q.leine.indexOf(SOLD.kopf)<0){var j=SOLD.platz;if(q.leine[j])q.korb.unshift(q.leine[j]);q.leine[j]=SOLD.kopf;q.korb=q.korb.filter(function(k){return k!==SOLD.kopf})}
 LEINE=q.leine;KORB=q.korb;zaehlMalen();for(var id in BILD)if(!(SOLD&&bKey(SOLD.kopf)===id)&&!L.some(function(k){return bKey(k)===id}))delete BILD[id];holeBilder();korbMalen();E.koepfe=L.length;L4.neuZeichnen()}
function bKey(k){return k.id+(k.trocken?'':'f')}
function figur(k,narben){var g=root.AT3KOEPFE.figur(k);if(g&&narben)g.scars=narben.map(function(n){return{part:n.teil,reason:n.grund,day:n.tag}});return g}
function holeBilder(){if(HOLT)return;var L=LEINE.filter(Boolean).concat(KORB.slice(0,3)).filter(function(k){return BILD[bKey(k)]===undefined}).slice(0,12);if(!L.length)return;HOLT=true;var K=kern();
 werkzeug().then(function(){return Promise.all(L.map(function(k){return k.look&&K.kopf?K.kopf(k.id).then(function(d){return d||k},function(){return k}):k}))}).then(function(A){var gs=[];A.forEach(function(d,i){var g=figur(d,(d.narben||[]).filter(function(n){return n.teil==='head'}));if(g)gs.push({id:bKey(L[i]),g:g,frisch:!L[i].trocken});else BILD[bKey(L[i])]=null});return gs.length?WZ.frage('schrumpfkopf',{gs:gs}):{bilder:[]}}).then(function(r){if(r.fehler)E.fehler=r.fehler;
  r.bilder.forEach(function(b){if(b){BILD[b.id]=b;E.bytes+=b.cw*b.n*b.ch*4}});L.forEach(function(k){if(BILD[bKey(k)]===undefined)BILD[bKey(k)]=null})},function(e){E.fehler=String(e&&e.message||e);L.forEach(function(k){if(BILD[bKey(k)]===undefined)BILD[bKey(k)]=null})}).then(function(){HOLT=false;korbMalen();L4.neuZeichnen();holeBilder()})}
function kopfMalen(g,k,x,y,m,f){var b=BILD[bKey(k)];if(b){var s=m/b.s,al0=g.imageSmoothingEnabled;g.imageSmoothingEnabled=true;g.drawImage(b.bild,f*b.cw,0,b.cw,b.ch,x-b.ax*s,y-b.ay*s,b.cw*s,b.ch*s);g.imageSmoothingEnabled=al0}else if(b===null&&SACKK)g.drawImage(SACKK,x-10,y-4)}
// Korb „Assorted“: die nächsten drei schauen heraus
function korbMalen(){var key=KORB.slice(0,3).map(function(k){return bKey(k)+!!BILD[bKey(k)]}).join()+KORB.length;if(key===N_KORB)return;N_KORB=key;var c=leinwand(48,50),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.translate(-1190,-(FY-42));schatten(g,1214,FY+3,14,3,.35);R(g,1202,FY-12,24,4,'#33230f');
 KORB.slice(0,3).forEach(function(k,i){g.save();g.beginPath();g.rect(1190,FY-42,48,34);g.clip();g.translate([1207,1221,1214][i],FY-[19,20,16][i]);g.rotate([-.3,.32,.06][i]);kopfMalen(g,k,0,0,KOPF,[1,5,3][i]);g.restore()});
 for(var i=0;i<12;i++){var w=12.5-i*.3;R(g,1214-w-1,FY-9+i,2*w+2,1,O);for(var j=-w;j<w;j++)R(g,1214+j,FY-9+i,1,1,((j+20>>1)+i)&1?shade('#b08c4a',1.12-.4*(j+w)/(2*w)):shade('#7d5f2e',1.12-.4*(j+w)/(2*w)))}R(g,1201,FY-10,26,2,'#d8b870');
 R(g,1196,FY-5,36,7,'#33241a');R(g,1197,FY-4,34,5,'#e9dcb6');klein(g,KORB.length?'ASSORTED':'VACANCY',1214,FY-4,'#33221a');if(KORB.length){var s='+'+KORB.length;s='x '+KORB.length;R(g,1225,FY-14,kleinB(s)+4,7,'#33241a');R(g,1226,FY-13,kleinB(s)+2,5,'#e6b8a0');klein(g,s,1227,FY-13,'#7a2418','left')}
 L4.bild({id:'mv13b-korb',ort:ORT,x:1190,y:FY-42,w:48,h:50,fy:FY+2,img:c})}

// ══════ Bewegung ══════
var UHR=0,ZN=20261217;function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}      // nur Darstellung, kein Spielzufall
var H=[];for(si=0;si<MAX;si++)H.push({a:0,v:0,gier:0,ziel:0,t:hs(si)*5,f:2+hs(si*3)*.9,w:1.9+hs(si*7)*.7,tr:-1,tt:hs(si)*2});
var TEIL=[],TN=0;for(si=0;si<14;si++)TEIL.push({an:false,x:0,y:0,vx:0,vy:0,t:0,l:0,c:'',b:0,r:1});
function wirf(x,y,c,art){var q=TEIL[TN=(TN+1)%14];q.an=true;q.t=0;q.x=x;q.y=y;q.c=c;q.b=art==='tropf'?FY-9:FY+2;q.r=art==='tropf'?1:0;q.vx=art==='tropf'?0:(zf()-.5)*14;q.vy=art==='tropf'?10:-4;q.l=art==='tropf'?1.2:2.6}
// Wer steht davor? Alle Figuren am Platz, der nächste zählt. Die Köpfe schauen von ihm weg
function davor(){var b=null,bd=150,F=L4.figuren();for(var i=0;i<F.length;i++){var f=F[i];if(f.id==='mv13b-calvus'||!/^(wk5|mv13b|mv4-fremder|mv5|npc)/.test(f.id)||f.fy<FY||f.fy>FY+60)continue;var d=Math.abs(f.x-1250)+Math.abs(f.fy-1574)*.6;if(d<bd){bd=d;b=f}}return b}
function leineSchritt(dt){var w=davor(),i;for(i=0;i<MAX;i++){var h=H[i],k=LEINE[i];if(!k){h.tr=-1;continue}var s=SLOT[i],boe=Math.max(0,pend(UHR*.55-s.x*.02+(i<REIHE?0:.5)))+G0.leben.w(s.x)*5,b=BILD[bKey(k)];
  h.v+=((pend(UHR*h.w+i*1.9)*(.02+.05*boe)+boe*.035-h.a)*26-h.v*2.2)*dt;h.a+=h.v*dt;if(h.a>.34){h.a=.34;h.v*=-.3}if(h.a<-.34){h.a=-.34;h.v*=-.3}
  h.t-=dt;if(w)h.ziel=w.x<s.x?1:-1;else if(h.t<=0){h.t=3+zf()*7;h.ziel=(zf()-.5)*2.2}if(CA.slot===i&&CA.z==='kaemmt')h.ziel=.9;h.gier+=(Math.max(-1,Math.min(1,h.ziel))-h.gier)*Math.min(1,dt*1.1);      // mit Trägheit, einer nach dem anderen
  if(!k.trocken&&b){h.tt-=dt;if(h.tt<=0){h.tt=.9+zf()*1.8;wirf(s.x+Math.sin(-h.a)*18,s.y+26,'#a8281e','tropf')}}}
 for(i=0;i<14;i++){var q=TEIL[i];if(!q.an)continue;q.t+=dt;if(q.t>q.l){q.an=false;continue}q.vy+=(q.r?190:9)*dt;q.x+=(q.vx+(q.r?0:pend(q.t*5+i)*9))*dt;q.y+=q.vy*dt;if(q.y>q.b){if(q.r)q.an=false;q.y=q.b;q.vx=q.vy=0}}}
function bildNr(i){var n=BILD[bKey(LEINE[i])];return n?Math.max(0,Math.min(n.n-1,Math.round((n.n-1)/2*(1+H[i].gier)))):3}
var TAGF={SOLD:'#e6b8a0',WET:'#b9d0d0',KIN:'#d8c8e0'};
function leineMalen(g){for(var i=0;i<MAX;i++){var k=LEINE[i],s=SLOT[i];if(!k){if((i%2===0||!STAND.length)&&KLAMMER)g.drawImage(KLAMMER,Math.round(s.x)-2,s.y-3);continue}if(KF.hat&&SOLD&&k===SOLD.kopf)continue;
  var h=H[i];g.save();g.translate(s.x,s.y);g.rotate(h.a);R(g,0,1,1,11,'#8f7a4c');kopfMalen(g,k,0,11,KOPF,bildNr(i));g.restore();
  g.drawImage(KLAMMER,Math.round(s.x)-2,s.y-4);var z=zettelText(k,SOLD&&k===SOLD.kopf),w=kleinB(z)+3,x=Math.round(s.x-w/2);R(g,x-1,s.y+2,w+2,8,'#33241a');R(g,x,s.y+3,w,6,TAGF[z]||'#e9dcb6');klein(g,z,x+2,s.y+4,TAGF[z]?'#5a1a14':'#33221a','left')}
 for(i=0;i<14;i++){var q=TEIL[i];if(!q.an||q.x<1196||q.x>1310||q.y<FY-116)continue;if(q.r)R(g,q.x,q.y,1,2,q.c);else{R(g,q.x,q.y,2,1,q.c);R(g,q.x+2,q.y+(q.t*4&1),2,1,q.c)}}}

// ── Calvus ── echte 1.0-Figur
var CALVUS={name:'Tonsor Calvus',age:51,h:173,w:71,fat:18,ap:{skin:'#d9ac82',shade:'#9c7353',hair:'#5a4a3c',style:7,beard:4,cloth:'#7a8f94'}};
var CA={id:'calvus',fig:null,x:1160,x0:1160,dir:0,pose:'stehen',z:'laden',t:3,b:0,uh:0,weg:0,slot:-1,gc:0,grund:null,ueb:null,ges:null,n:0};
function holen(){if(E.holt||E.figuren)return;E.holt=true;var g=WZ.person('mv13b-calvus',CALVUS);
 Promise.all([WZ.frage('ludusbild',{gs:[{id:1,g:g}]}),WZ.frage('uebungsbild',{gs:[{id:1,g:g,uebung:'kaemmen',dir:0},{id:2,g:g,uebung:'handeln',dir:1}]})]).then(function(r){CA.grund=r[0].bilder[0];CA.ueb=r[1].bilder[0];CA.ges=r[1].bilder[1];if(!CA.grund||!CA.ueb)throw new Error('Figur Calvus '+(r[1].fehler||''));
  CA.fig=L4.figur({id:'mv13b-calvus',art:'markt',x:CA.x,y:FY-20,fy:FY-20,bw:40,bh:80,unten:8,tw:12,th:56,male:caMalen,gleich:function(){return CA.pose==='gehen'||CA.pose==='geste'?null:CA.pose+(CA.pose==='kaemmt'?CA.b:CA.pose==='umschauen'?CA.uh%2<1:CA.dir)},tippen:function(){ansicht();sage(CA.fig,spruch('tipp'),3200,true)}});E.figuren=true;E.holt=false},function(e){E.holt=false;E.fehler=String(e&&e.message||e);E.wieder=jetzt()+4000})['catch'](function(e){E.holt=false;E.fehler=String(e&&e.message||e);E.wieder=jetzt()+1e9})}
// In der Bude steht er hinter der Theke, an der Leine davor: Auge in Auge mit dem Kopf, den er kämmt
function caFy(x){return FY-20+Math.max(0,Math.min(1,(x-1178)/24))*18.5}
function caStelle(){var f=CA.fig;f.x=Math.round(CA.x);f.fy=f.y=caFy(CA.x)}
function caMalen(g){var MY=Math.round(CA.fig.fy);var b=CA.grund,c=CA.pose==='gehen'?Math.floor(CA.weg/4.2)&7:CA.pose==='umschauen'?(CA.uh%2<1?10:11):8,z=CA.dir,k=1;if(CA.pose==='kaemmt'){b=CA.ueb;c=CA.b;z=0;k=b.k||1}else if(CA.pose==='geste'&&CA.ges){b=CA.ges;c=CA.gc;z=0;k=b.k||1}if(!b)return;g.drawImage(b.bild,c*b.cw,z*b.ch,b.cw,b.ch,CA.fig.x-b.ax*k,MY-b.ay*k,b.cw*k,b.ch*k);
 if(CA.pose==='kaemmt'&&b.hand&&b.hand[c]){var X=Math.round(CA.fig.x+b.hand[c][0]),Y=Math.round(MY+b.hand[c][1]);R(g,X+1,Y-7,4,13,O);R(g,X+2,Y-6,2,11,'#e0c07a');for(var j=0;j<6;j++)R(g,X+4,Y-6+j*2,3,1,'#b08c4a');R(g,X,Y-2,4,4,CALVUS.ap.skin);R(g,X,Y+1,4,1,CALVUS.ap.shade)}}
var zuletzt={},REDE=0,BLASE=null;function spruch(k){var A=TX&&TX['calvus.'+k]||TX&&TX[k];return Array.isArray(A)?G0.stapel(zuletzt,k,A,zf):''}
var WACH=false;function sichtbar(x){var c=L4.kamera();return WACH||c.z>.5&&Math.abs(x-c.x)<c.cw/2/c.z+40}
function sage(f,s,ms,vor,bei){if(!s||!L4.zeige||!f||UHR<REDE&&!vor||!sichtbar(f.x))return;if(BLASE)L4.zeige(BLASE,null);BLASE={x:Math.round(f.x),y:Math.round(f.fy-MASS-9)};var mund=L4.sprecher&&L4.sprecher(f,function(){return{x:f.x,y:f.fy-MASS-9}});L4.zeige(BLASE,s,bei!=null?{ms:ms,breit:134,bei:bei,wer:mund}:{ms:ms,wer:mund});REDE=UHR+ms/1000+.4}
function geheZu(ziel,dt){var dx=ziel-CA.x;if(Math.abs(dx)<.6){CA.x=ziel;return true}var v=Math.min(Math.abs(dx),44*dt);CA.pose='gehen';CA.dir=dx<0?1:0;CA.x+=dx<0?-v:v;CA.weg+=v;return false}
function calvusSchritt(dt){CA.t-=dt;CA.uh+=dt;if(!CA.fig)return;if(G0.leben.lehen.calvus){CA.z='laden';CA.t=Math.max(CA.t,2);CA.slot=-1;caStelle();return}if(KF.st==='kommt'||KF.st==='zahlt'){CA.z='kunde';CA.slot=-1;
   if(geheZu(Math.min(LX1-8,KF.platz+47),dt)){CA.dir=1;CA.da=true;var c=KF.st==='zahlt'?handelGeste():null;CA.pose=c==null?'stehen':'geste';CA.gc=c||0}else CA.da=false;caStelle();return}
 if(CA.z==='kunde'){CA.z='laden';CA.t=2;CA.da=false}
 if(CA.z==='laden'){if(geheZu(CA.x0,dt)){CA.pose=CA.t>1.4?'stehen':'umschauen';CA.dir=0;if(CA.t<=0){var W=[];LEINE.forEach(function(k,i){if(k&&i>REIHE&&k!==(SOLD&&SOLD.kopf))W.push(i)});if(!W.length){sage(CA.fig,spruch('leer'),3000);CA.t=14+zf()*10}else{CA.slot=W[Math.floor(zf()*W.length)];CA.z=LEINE[CA.slot].trocken?'hin':'frisch';CA.n=0}}}}
 else if(CA.z==='hin'||CA.z==='frisch'){var k=LEINE[CA.slot];if(!k){CA.z='laden';CA.t=1}else if(geheZu(SLOT[CA.slot].x-18,dt)){if(CA.z==='frisch'){CA.z='hoert';CA.t=3;CA.pose='stehen';CA.dir=0;sage(CA.fig,spruch('frisch'),2700)}else{CA.z='kaemmt';CA.t=4.6;CA.uh=0;CA.dir=0}}}
 else if(CA.z==='kaemmt'){CA.pose='kaemmt';var d=CA.ueb.dauer,s=CA.uh*1000,su=0,i;for(i=0;i<d.length;i++)su+=d[i];s%=su;for(i=0;i<d.length-1&&s>=d[i];i++)s-=d[i];if(i!==CA.b&&(i===5||i===8)){H[CA.slot].v+=.5;var kk=LEINE[CA.slot];if(kk&&zf()>.35)wirf(SLOT[CA.slot].x+4,SLOT[CA.slot].y+30,kk.look&&kk.look.v&&kk.look.v.hair||'#6d4930','haar')}CA.b=i;
  if(CA.t<=0||!LEINE[CA.slot]){CA.z='fragt';CA.t=2.9;CA.pose='stehen';sage(CA.fig,spruch('frage'),2400)}}
 else if(CA.z==='fragt'){CA.pose='stehen';CA.dir=0;if(LEINE[CA.slot])H[CA.slot].ziel=1;if(CA.t<=0){CA.z='hoert';CA.t=3.4;sage(CA.fig,spruch('antwort'),2800,true)}}
 else if(CA.z==='hoert'){CA.pose=CA.t>1.2?'umschauen':'stehen';if(CA.t<=0){if(++CA.n<2&&zf()>.4){var a=CA.slot+1;while(a<MAX&&(!LEINE[a]||!LEINE[a].trocken))a++;if(a<MAX){CA.slot=a;CA.z='hin';return}}CA.z='laden';CA.t=4+zf()*5;CA.slot=-1}}
 caStelle()}

// ── Käufer ── ein echter Besucher (MV1), der den Kopf laut Protokoll gerade gekauft hat
var KF={st:'weg',hat:false,platz:1200,x:0,fy:0,fig:null},GES=null,WARTE=[];
var HIN=[[844,2034],[844,1600],[868,1588]];
function pfadVon(P){var p={pt:P,l:[0],len:0};for(var i=1;i<P.length;i++){p.len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);p.l.push(p.len)}return p}
function uhr(){var K=kern(),Z=K&&K.zustand;return{tick:Z?Z.tick|0:0,tempo:Z&&Z.tempo!=null?Z.tempo||1:1}}
function melde(m){if(!m)return;var log=m.log||[];if(!GES){GES={};log.forEach(function(e){GES[e.id]=1})}else log.slice().reverse().forEach(function(e){if(GES[e.id])return;GES[e.id]=1;var i=LEINE.map(function(k){return k&&k.id}).indexOf(e.id);if(i>=0&&e.handel&&WARTE.length<3&&L4.laeuft()&&sichtbar(1220))WARTE.push({e:e,kopf:LEINE[i],platz:i,ab:UHR})});
 MELD=m;if(WARTE.length&&!SOLD)SOLD=WARTE.shift();hole();if(KARTE&&kartEl()&&!kartEl().hidden&&KARTE.id==null)ansicht(true)}
function verkaufFertig(){SOLD=null;KF.st='weg';KF.hat=false;if(KF.fig)L4.entferne(KF.fig.id);KF.fig=null;KF.sucht=false;if(WARTE.length)SOLD=WARTE.shift();hole()}
function andereStelle(nr){var K=root.AT3KUNDEN;return ST.istDaFremd&&ST.istDaFremd(nr)||!!K&&K.leute().some(function(q){return q.k.mr===nr&&q.fig})}
function kaeuferSuchen(){var K=kern(),KU=root.AT3KUNDEN,s=SOLD;if(KF.sucht||!s)return;if(!K||!K.marktBesucher||!KU||!KU.streifen||UHR-s.ab>50){s.weg=true;sage(CA.fig,spruch('verkauft'),2600);verkaufFertig();return}KF.sucht=true;
 K.marktBesucher().then(function(L){if(SOLD!==s)return;var b=(L||[]).filter(function(x){return x.ort===s.e.heim&&x.pid===s.e.pid})[0],u=uhr(),pl=Math.max(1140,Math.min(LX1-56,SLOT[s.platz].x-20)),pf=pfadVon(HIN.concat([[pl,1588],[pl,1574]]));
  if(!b||b.stand!==1||(b.ab-u.tick)/20/u.tempo<pf.len/46+6){s.ab=-1e9;KF.sucht=false;return}if(andereStelle(b.nr)){setTimeout(function(){KF.sucht=false},1500);return}
  var k={nr:b.nr,mr:b.nr,heim:b.ort,pid:b.pid,art:b.art,name:b.name,ort:b.ortName,um:s.e.tag*TAG+s.e.id,kam:1,kauft:[],gold:s.e.gold,handel:s.e.handel,sk:''};
  return KU.streifen(k,null).then(function(st){if(SOLD!==s)return;Object.assign(KF,{k:k,leer:st,platz:pl,pf:pf,d:0,t:0,hat:false,b:b,fda:false,ges:null,gfragt:0,fz:null,key:'k'+s.e.id});if(root.AT3FEILSCHSZENE&&KU.personVon)AT3FEILSCHSZENE.gesten(KF,KU.personVon,KU.kleiden);KF.st='bereit'})}).then(null,function(e){E.fehler=String(e&&e.message||e);s.ab=-1e9;KF.sucht=false})}
function frei(pf){var K=root.AT3KUNDEN,N=root.L4NPC,m=N&&N.modus?N.modus():'';return m!=='einzug'&&m!=='auszug'&&K.wegFrei(pf,0,K.andere(null))}
function feilschTexte(){var F=root.AT3FEILSCHSZENE,A=F&&F.texte&&F.texte();return A&&TX?feilschTexte.c||(feilschTexte.c=Object.assign({},A,TX.feilsch)):null}
function handelGeste(){var F=root.AT3FEILSCHSZENE,P=F&&F.plan(KF.k);if(!P||!KF.fda||KF.t>P.ende)return null;var z=F.zeileBei(P,KF.t),g=z.gh&&F.GH[z.gh];return g&&!(z.gh==='hand'&&KF.t>z.von+1.3)?g[Math.floor((KF.t-z.von)*2.6)&1]:null}
function kaeuferSchritt(dt){var F=root.AT3FEILSCHSZENE,q=KF;if(!SOLD)return;if(q.st==='weg'){kaeuferSuchen();return}
 if(q.st==='bereit'){if(!frei(q.pf)){q.w=(q.w||0)+dt;if(q.w<12)return}q.w=0;q.st='kommt';q.x=HIN[0][0];q.fy=HIN[0][1];q.dir=0;q.col=0;q.fig=L4.figur({id:'mv13b-kaeufer',art:'kunde',x:q.x,y:q.fy,fy:q.fy,bw:36,bh:96,tw:14,th:60,male:kfMalen,tippen:function(){var M=root.AT3MARKTGAST;if(M&&M.an&&M.an()&&!PROBE)M.karte({nr:q.k.mr,k:q.k.heim,pid:q.k.pid,name:q.k.name,kunde:null});else ansicht()}});return}
 if(q.st==='kommt'||q.st==='geht'){if(root.L4KARREN&&q.fy>1780&&(q.halt||0)<20&&L4KARREN.imWeg(q.fy,root.AT3KUNDEN.auf(q.pf,q.d+1).y-q.fy)){q.halt=(q.halt||0)+dt;q.col=8;return}q.d+=46*dt;var a=root.AT3KUNDEN.auf(q.pf,q.d);if(Math.abs(a.dx)>.5)q.dir=a.dx<0?1:0;q.x=a.x;q.fy=a.y;q.col=Math.floor(q.d/4.2)&7;
  if(q.d>=q.pf.len){q.col=8;q.dir=0;if(q.st==='geht'){verkaufFertig();return}q.st='zahlt';q.t=0;sage(CA.fig,spruch('kunde'),2200)}stelle();return}
 if(q.st==='zahlt'){var P=F?F.plan(q.k):null;if(!q.fda){if(CA.da&&(q.w=(q.w||0)+dt)>1.6){q.fda=true;q.t=0;q.w=0}return}q.t+=dt*(F?F.eile(uhr().tempo):1);if(!P){q.hat=true;weg();return}
  var z=F.zeileBei(P,q.t),X=feilschTexte();if(q.t<P.ende&&q.fz!==z.i&&X){q.fz=z.i;var s=F.text(q.k,z,X);REDE=0;if(s)sage(z.wer==='kunde'?q:CA.fig,s,(z.dauer-(q.t-z.von))*1000+250,true,z.wer==='kunde'?.82:.2)}
  if(!q.hat&&P.greif!=null&&q.t>=P.greif){q.hat=true;goldFlug();H[SOLD.platz].v=0}if(q.t>=P.ende){if(P.danach&&X&&X[P.danach]){var A=X[P.danach];q.nach={t:UHR+1.6,s:A[P.nr%A.length]}}weg()}}}
function weg(){var q=KF;q.pf=pfadVon([[q.platz,1574],[q.platz,1604],[868,1604],[762,1640],[760,2034]]);q.d=0;q.st='geht';SOLD.weg=true;var s=SOLD;STAND=STAND.filter(function(k){return k!==s.kopf});LEINE[s.platz]=null;setze(STAND)}
function stelle(){var f=KF.fig;if(f){f.x=Math.round(KF.x);f.y=f.fy=Math.round(KF.fy)}if(KF.nach&&UHR>KF.nach.t){sage(CA.fig,KF.nach.s,2800,true);KF.nach=null}}
function kfMalen(g){var q=KF,b=q.leer,f=q.fig;if(!b||!f)return;var F=root.AT3FEILSCHSZENE,z=function(c,d,ox,oy){g.drawImage(b.bild,c*b.cw,d*b.ch,b.cw,b.ch,f.x-b.ax+ox,f.fy-b.ay+oy,b.cw,b.ch)};
 if(!(F&&F.male&&F.male(g,q,q.ges,z)))z(q.col,q.dir,0,0);if(q.hat&&SOLD){g.save();g.translate(f.x+(q.dir?-12:12),f.fy-39);g.rotate(pend(UHR*5)*.16);R(g,0,0,1,5,'#8f7a4c');kopfMalen(g,SOLD.kopf,0,5,KOPF,q.dir?6:0);g.restore()}}
function goldFlug(){var s=t('gold',{g:SOLD.e.gold}),c=leinwand(160,24),g=c.getContext('2d');g.font='20px "AT3 Text",monospace';g.textBaseline='top';g.fillStyle='#241608';[[0,2],[4,2],[2,0],[2,4]].forEach(function(o){g.fillText(s,o[0],o[1])});g.fillStyle='#f0c94a';g.fillText(s,2,2);var x=Math.round(KF.x+14),y=FY-40,t0=UHR;L4.leben({id:'mv13b-gold',ebene:'oben',fps:15,rect:{x:x,y:y-16,w:80,h:30},male:function(gg){var u=Math.min(1,(UHR-t0)/1.6);gg.globalAlpha=u>.7?(1-u)/.3:1;gg.drawImage(c,x,y-Math.round(u*10),80,12);gg.globalAlpha=1}});goldFlug.bis=UHR+1.8}

// ══════ Aufbauen ══════
var LEB=[];
function aufbauen(){if(!L4.leben)return;var L=function(id,fy,fps,x,y,w,h,m){var l=L4.leben({id:'mv13b-'+id,ebene:'sortiert',fy:fy,fps:fps,rect:{x:x,y:y,w:w,h:h},male:m});l.fps0=fps;LEB.push(l)};
 L('leine',FY-2,15,1190,FY-122,126,122,function(g){g.save();g.beginPath();g.rect(1190,FY-122,126,122);g.clip();leineMalen(g);g.restore()});
 L('haare',FY+.22,6,HX0-18,FY-103,94,24,function(g,u){g.drawImage(HAARB,(Math.floor(u*(pend(u*.31)>.3?6:3))%4)*92,0,92,22,HX0-16,FY-103,92,22)});
 L('unterschild',FY+.24,12,1190,FY-132,124,24,function(g,u){g.save();g.translate(1250,FY-126);g.rotate(pend(u*1.15+2)*.014);R(g,-44,-3,1,5,'#3a3430');R(g,44,-3,1,5,'#3a3430');g.drawImage(UNTER,-56,-1);g.restore()});
 L('leer',FY-1.8,8,1204,FY-66,96,44,function(g,u){if(STAND.length||FRISCH)return;g.save();g.translate(1252,FY-60);g.rotate(pend(u*1.2)*.05);g.drawImage(LEERB,-42,0);g.restore()});
 L4.ort({id:ORT,name:'Headquarters',sub:'Tonsor Calvus, barber, bald',sign:'Slightly Smaller Than Life',platzhalter:false,beweglich:true,rect:{x:HX0-16,y:FY-156,w:LX1-HX0+28,h:156},tuer:{x:1220,y:FY+32}});korbMalen();zaehlMalen();FRISCH=true}
function schritt(dt){UHR+=dt;if(!E.bereit)return;leineSchritt(dt);if(goldFlug.bis&&UHR>goldFlug.bis){goldFlug.bis=0;L4.entferne('mv13b-gold')}if(!E.figuren)return;calvusSchritt(dt);kaeuferSchritt(dt)}
var FERN=false;function takten(){var z=L4.kamera().z,f=FERN?z<.44:z<.4;if(f===FERN)return;FERN=f;LEB.forEach(function(l){l.fps=f?Math.min(l.fps0,l.id==='mv13b-leine'?5:2):l.fps0})}
function imBild(){var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return WACH||c.y+h>1390&&c.y-h<1640&&c.x+w>1060&&c.z>.2||KF.fig}
var RAF=0,LETZT=0,PAUSE=false;function planen(ms){if(RAF||PAUSE)return;RAF=1;if(ms)setTimeout(function(){root.requestAnimationFrame(takt)},ms);else root.requestAnimationFrame(takt)}
function takt(ts){RAF=0;if(PAUSE)return;if(!L4.laeuft||!L4.laeuft()){LETZT=0;planen(500);return}var t0=jetzt(),K=root.AT3KUNDEN;if(bau.length){if(!offen0||offen0()===0)L4.baue(bau,2);planen();return}fertig();
 if(!imBild()){LETZT=0;planen(400);return}if(!E.figuren&&!E.holt&&t0>(E.wieder||0))holen();if(FRISCH&&t0>(takt.n||0)){takt.n=t0+1500;hole()}if(!GES&&kern()&&kern().zustand){var m=kern().zustand.koepfe;GES={};(m&&m.log||[]).forEach(function(e){GES[e.id]=1});MELD=m||null}
 var dt=LETZT?Math.min(.06,(ts-LETZT)/1000):0;LETZT=ts;takten();if(!(K&&K.angehalten&&K.angehalten()))schritt(dt);var ms=jetzt()-t0;E.n++;E.summe+=ms;E.schrittMax=Math.max(E.schrittMax,ms);planen()}
planen(450);
root.addEventListener('at3:koepfe',function(e){melde(e.detail)});
// Trocken werden Köpfe ohne Meldung: einmal je Minute nachsehen
setInterval(function(){if(!PAUSE&&L4.laeuft&&L4.laeuft()&&imBild()&&STAND.some(function(k){return !k.trocken}))hole()},20000);
if(root.fetch)root.fetch(BASIS+'../sprache/koepfe-en.json'+VQ).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j},function(e){E.fehler='texts '+e;if(root.console)console.warn('MV13b texts:',e)});

// ══════ Antippen ══════ Ein Kopf geht vor dem Stand: der nächste in Reichweite
function kopfBei(x,y){var b=null,bd=15;LEINE.forEach(function(k,i){if(!k||KF.hat&&SOLD&&k===SOLD.kopf)return;var d=Math.hypot(x-SLOT[i].x,(y-SLOT[i].y-25)*.6);if(d<bd){bd=d;b=k}});return b}
var treffer0=L4.treffer;L4.treffer=function(x,y){var r=treffer0(x,y);if(x<1194||x>1314||y<FY-118||y>FY-8||r&&r.figur&&r.figur.fy>=FY)return r;var k=kopfBei(x,y);return k?{figur:{id:'mv13b-kopf-'+k.id,tippen:function(){kopfKarte(k.id)}}}:r};
var KARTE=null,NR=0,KLICK=false;
function kartEl(){return D.querySelector('#ludus4 .l4rahmen > .l4karte')||D.querySelector('#ludus4 .l4karte')}
function kopfHtml(){return '<button class="l4zu" aria-label="Close">×</button><b>'+ESC(t('titel'))+'</b><br><span class="leise">'+ESC(t('sub'))+'</span><p class="l4schild">“'+ESC(t('schild'))+'”</p>'}
function lage(k){if(SOLD&&SOLD.kopf.id===k.id)return t('verkauft');if(!k.trocken){var h=Math.ceil(k.rest/500);return t(h>1?'trocknet':'trocknet1',{h:h})}return k.eigen&&!k.frei?t('familie'):t('preis',{g:k.wert})}
function zeile(k){return '<button type="button" class="mvkZ" data-kopf="'+k.id+'"><canvas width="44" height="60" data-mini="'+ESC(bKey(k))+'"></canvas><span>'+ESC(k.name)+'<br><span class="leise">'+ESC(lage(k))+'</span></span></button>'}
function ansicht(still){var e=kartEl();if(!e||!TX)return false;klickAn(e);KARTE={id:null};e.dataset.id=ORT;var an=LEINE.filter(Boolean).sort(function(a,b){return b.wert-a.wert}),sum=STAND.reduce(function(s,k){return s+k.wert},0),roll=still?e.scrollTop:0;
 e.innerHTML=kopfHtml()+(STAND.length?'<p class="leise">'+ESC(t(STAND.length===1?'kopfzahl1':'kopfzahl',{n:STAND.length,g:sum}))+'</p><h4>'+ESC(t('leine'))+'</h4><div class="mvkL">'+an.map(zeile).join('')+'</div>'+(KORB.length?'<details class="mvkK"><summary>'+ESC(t('korb'))+' ('+KORB.length+')</summary><p class="leise">'+ESC(t('korb.sub'))+'</p><div class="mvkL">'+KORB.slice(0,60).map(zeile).join('')+'</div></details>':''):'<p>'+ESC(t('leer'))+'</p>')+buch()+ST.leiste('heads');
 e.hidden=false;e.scrollTop=roll;[].forEach.call(e.querySelectorAll('[data-mini]'),function(c){var b=BILD[c.dataset.mini],g=c.getContext('2d');if(b){g.imageSmoothingEnabled=true;g.drawImage(b.bild,3*b.cw,0,b.cw,b.ch,22-b.ax*.62,3-b.ay*.62,b.cw*.62,b.ch*.62)}else if(SACKK)g.drawImage(SACKK,12,12)});return true}
// Verkaufsbuch (Idee aus der zweiten MV13b-Fassung): wer welchen Kopf wofür gekauft hat, der Name des Käufers öffnet seine Karte (MV3)
function buch(){var L=MELD&&MELD.log||[];return '<h4>'+ESC(t('buch'))+'</h4>'+(L.length?'<table class="mvkW">'+L.slice(0,12).map(function(e,i){return '<tr><td>'+ESC(t('buch.zeile',{kopf:e.n,tag:e.tag+1}))+'<br><button type="button" class="mvkKauf" data-kaeufer="'+i+'">'+ESC(e.wer)+'</button></td><td>'+ESC(t('preis',{g:e.gold}))+'</td></tr>'}).join('')+'</table>'+(MELD.erl?'<p class="leise">'+ESC(t('erloes',{g:MELD.erl}))+'</p>':''):'<p class="leise">'+ESC(t('buch.leer'))+'</p>')}
function zeigeKopf(id){var i=LEINE.map(function(k){return k&&k.id}).indexOf(id);if(i>=0){var c=L4.kamera(),cv=L4._cv&&L4._cv(),e=kartEl();if(!cv||!e)return;var r=cv.getBoundingClientRect(),q=e.getBoundingClientRect(),frei=Math.max(90,q.top-r.top),z=Math.max(1.6,Math.min(c.z,3));L4.fokus({x:SLOT[i].x,y:SLOT[i].y+20+(c.ch/2-frei/2)/z},z)}}
function reihenfolge(){return STAND.map(function(k){return k.id})}
function tab(a,b){return b?'<tr><th>'+ESC(a)+'</th><td>'+ESC(b)+'</td></tr>':''}
function kopfKarte(id,still){var e=kartEl(),K=kern();if(!e||!TX||!K)return Promise.resolve(false);klickAn(e);var nr=++NR,alt=STAND.filter(function(k){return k.id===id})[0];KARTE={id:id};e.dataset.id='stall-head';if(!still){e.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(alt?alt.name:'')+'</b><p class="leise">'+ESC(t('laedt'))+'</p>';e.hidden=false;e.scrollTop=0}
 return Promise.all([K.kopf(id),werkzeug()]).then(function(r){var k=r[0];if(nr!==NR||!KARTE||KARTE.id!==id)return false;if(!k){if(SOLD&&SOLD.kopf.id===id)k=null;e.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(alt?alt.name:'')+'</b><p>'+ESC(SOLD&&SOLD.kopf.id===id?t('verkauft'):t('weg'))+'</p>'+knoepfe(id);e.hidden=false;return false}
  var g=figur(k,k.narben),X=TX,w=function(x){return x.grund==='kampfwert'?t('wert.kampfwert',{n:k.kampfwert}):x.grund==='titel'?t('wert.titel',{titel:X.titelName[x.titel]||x.titel}):x.grund==='gegner'?t('wert.gegner',{wer:x.wer}):t('wert.'+x.grund+(x.n===1?'1':''),{n:x.n})},b=k.bilanz,N=(k.narben||[]).map(function(n){var te=X.teil[n.teil],wu=ersetze(X,n.grund||'');return te&&wu?te+' ('+wu+')':''}).filter(Boolean);
  var roll=e.scrollTop;e.innerHTML='<button class="l4zu" aria-label="Close">×</button><b class="mvkN">'+ESC(k.name)+'</b>'+(k.titel?' <span class="mvkT">'+ESC(X.titelName[k.titel])+'</span>':'')+'<br><span class="leise">'+ESC(lage(k))+'</span>'+
   (g?'<div class="mvkB"><figure><canvas class="mvkLeib" width="80" height="100" role="img" aria-label="'+ESC(t('bild.leib',{n:k.name}))+'"></canvas><figcaption>'+ESC(t('lebte'))+'</figcaption></figure><figure><canvas class="mvkMann" width="80" height="100" role="img" aria-label="'+ESC(t('bild.mann',{n:k.name}))+'"></canvas><figcaption>'+ESC(t('damals'))+'</figcaption></figure><figure><canvas class="mvkKopf" width="420" height="525" role="img" aria-label="'+ESC(t('bild.kopf',{n:k.name}))+'"></canvas><figcaption>'+ESC(t('heute'))+'</figcaption></figure></div>':'<p>'+ESC(t('ohneGesicht'))+'</p>')+
   '<p class="mvkP">'+ESC(t('wert'))+' <b>'+ESC(t('preis',{g:k.wert}))+'</b></p><table class="mvkW">'+k.wertAus.map(function(x){return '<tr><td>'+ESC(w(x))+'</td><td>'+(x.grund==='kampfwert'?'':'+')+x.gold+'</td></tr>'}).join('')+'</table>'+
   '<h4>'+ESC(t('wer'))+'</h4><table class="mvkD">'+tab(t('wer.alter'),k.alter?t('wer.jahre',{n:k.alter}):'')+tab(t('wer.herkunft'),k.herkunft&&k.herkunft.name)+(k.geburtsort&&k.geburtsort.name&&(!k.herkunft||k.geburtsort.name!==k.herkunft.name)?tab(t('wer.geboren'),k.geburtsort.name):'')+tab(t('wer.klasse'),X.klasse[k.klasse])+tab(t('wer.waffe'),k.waffe&&X.waffe[k.waffe])+tab(t('wer.bilanz'),b?t('wer.bilanzText',{k:b[0],s:b[1],t:b[2]}):'')+tab(t('wer.narben'),N.slice(0,6).join(', '))+(k.tod&&k.tod.kampf?tab(t('wer.tod'),t('wer.todText',{tag:k.tod.tag+1,kampf:k.tod.kampf}))+tab(t('wer.durch'),k.tod.durch||t('wer.niemand')):'')+'</table>'+
   '<h4>'+ESC(t('geschichte'))+'</h4>'+geschichte(k,X).map(function(z){return '<p class="mvkG'+(z.art==='schluss'?' satz':'')+'">'+(z.art==='geruecht'?'<span class="leise">'+ESC(t('geruecht'))+'</span> ':'')+ESC(z.text)+'</p>'}).join('')+
   (k.eigen?'<p>'+(k.frei?'<span class="leise">'+ESC(t('freigegeben'))+'</span><br>':'')+'<button type="button" class="knopf" data-frei="'+(k.frei?0:1)+'">'+ESC(t(k.frei?'behalten':'freigeben'))+'</button></p>':'')+knoepfe(id);e.hidden=false;e.scrollTop=still?roll:0;if(!still)zeigeKopf(id);
  if(!g)return true;return grossBild(k,g).then(function(q){if(nr===NR&&q)malSchleife(e,q);return true})},function(err){if(root.console)console.warn('MV13b:',err);return false})}
function knoepfe(id){var L=reihenfolge(),i=L.indexOf(id),n=L.length;return '<p class="mvkR"><button type="button" class="knopf klein" data-kopf="'+(i>0?L[i-1]:'')+'"'+(i>0?'':' disabled')+'>'+ESC(t('vor'))+'</button><button type="button" class="knopf klein" data-liste="1">'+ESC(t('zurueck'))+'</button><button type="button" class="knopf klein" data-kopf="'+(i>=0&&i<n-1?L[i+1]:'')+'"'+(i>=0&&i<n-1?'':' disabled')+'>'+ESC(t('nach'))+'</button></p>'}
var GROSS=[];function grossBild(k,g){var key=bKey(k),a=GROSS.filter(function(x){return x.key===key})[0];if(a)return Promise.resolve(a.b);return Promise.all([WZ.frage('schrumpfkopf',{gs:[{id:key,g:g,frisch:!k.trocken}],gross:true,gs4:!/[?&]gs[34]=0(?![0-9])/.test(root.location.search||'')}),WZ.frage('ludusbild',{gs:[{id:1,g:g}]}).then(null,function(){return{bilder:[]}})]).then(function(rr){var r=rr[0],b=r.bilder[0];if(!b){E.fehler=r.fehler;return null}b.leib=rr[1].bilder[0]||null;GROSS.push({key:key,b:b});while(GROSS.length>3){var x=GROSS.shift().b;if(x.gross.bild.close)x.gross.bild.close()}return b})}
// Der Kopf auf der Karte pendelt und dreht sich weg, wenn man ihn anfasst
function malSchleife(e,b){var c=e.querySelector('.mvkKopf'),m=e.querySelector('.mvkMann');if(!c||!m)return;m.width=b.portraet.width;m.height=b.portraet.height;m.getContext('2d').drawImage(b.portraet,0,0);var lb=e.querySelector('.mvkLeib'),L=b.leib;if(lb&&L){var lg=lb.getContext('2d'),s=2;lg.imageSmoothingEnabled=false;lg.drawImage(L.bild,8*L.cw,0,L.cw,L.ch,40-L.ax*s,97-L.ay*s,L.cw*s,L.ch*s)}var g=c.getContext('2d'),q=b.gross,gier=0,ziel=-.5,wann=1.5,a=0,v=.9,vor=0,fass=0;
 function fasse(ev){var r=c.getBoundingClientRect(),x=(ev.clientX-r.left)/r.width;ziel=x<.5?1:-1;fass=1.4;v+=x<.5?1.1:-1.1}c.addEventListener('pointerdown',fasse);c.addEventListener('pointermove',function(ev){if(ev.pointerType==='mouse'&&fass<=0){var r=c.getBoundingClientRect();ziel=(ev.clientX-r.left)/r.width<.5?1:-1;fass=.5}});
 (function lauf(n){if(!c.isConnected||e.hidden)return;var dt=vor?Math.min(.05,(n-vor)/1000):0;vor=n;fass-=dt;wann-=dt;if(fass<=0&&wann<=0){wann=2.4+Math.random()*3;ziel=(Math.random()-.5)*2.2}gier+=(Math.max(-1,Math.min(1,ziel))-gier)*Math.min(1,dt*3);v+=((Math.sin(n/1000*1.3)*.035-a)*18-v*1.5)*dt;a+=v*dt;a=Math.max(-.3,Math.min(.3,a));
  g.clearRect(0,0,420,525);g.save();g.translate(210,4);g.rotate(a*.8);g.fillStyle='#5d4a2a';g.fillRect(-5,-8,10,50);g.fillStyle='#c9ae76';g.fillRect(-3,-8,5,50);g.imageSmoothingEnabled=false;g.drawImage(q.bild,Math.round((q.n-1)/2*(1+gier))*q.cw,0,q.cw,q.ch,-q.ax*2,38-q.ay*2,q.cw*2,q.ch*2);g.restore();root.requestAnimationFrame(lauf)})(0)}
function klickAn(e){if(KLICK)return;KLICK=true;e.addEventListener('click',function(ev){var b=ev.target&&ev.target.closest?ev.target.closest('[data-kopf],[data-liste],[data-frei],[data-kaeufer]'):null,K=kern();if(!b||b.disabled)return;if(b.dataset.liste){ansicht();return}if(b.dataset.kaeufer!=null){var q=MELD&&MELD.log&&MELD.log[+b.dataset.kaeufer],M=root.AT3MARKTGAST;if(q&&M&&M.an&&M.an())M.karte({nr:0,k:q.heim,pid:q.pid,name:q.wer,kunde:null});return}if(b.dataset.kopf){kopfKarte(+b.dataset.kopf);return}
 if(b.dataset.frei&&K&&KARTE&&KARTE.id!=null){b.disabled=true;var id=KARTE.id;K.befehl('kopfVerkauf',{id:id,frei:+b.dataset.frei});setTimeout(function(){hole().then(function(){if(KARTE&&KARTE.id===id&&!e.hidden&&e.dataset.id==='stall-head')kopfKarte(id,true)})},450)}})}
root.addEventListener('ludus4:tap',function(e){if(e.detail&&e.detail.id===ORT&&ansicht()&&e.preventDefault)e.preventDefault()});
ST.dazu('heads',function(){return ansicht()});
if(D.head&&!D.getElementById('mv13bCss')){var cs=D.createElement('style');cs.id='mv13bCss';cs.textContent='#ludus4 .l4karte[data-id="stall-head"],#ludus4 .l4karte[data-id="stall-heads"]{max-height:calc(100% - 130px);overflow:auto;box-sizing:border-box}[data-id^="stall-head"] h4{margin:8px 0 2px;font:inherit;color:var(--blut);border-bottom:1px dotted var(--rand)}[data-id^="stall-head"] p{margin:4px 0}.mvkL{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:2px 8px}'+
 '.mvkZ{display:flex;align-items:center;gap:6px;min-height:60px;width:100%;font:inherit;text-align:left;background:none;border:0;border-bottom:1px dotted var(--rand);color:var(--tinte);padding:2px;cursor:pointer}.mvkZ canvas{flex:none;width:44px;height:60px}.mvkZ:hover{background:var(--papier2)}.mvkK summary{min-height:44px;line-height:44px;cursor:pointer}.mvkT{background:var(--blut);color:var(--papier);padding:0 6px}'+
 '.mvkB{display:flex;gap:6px;justify-content:center;margin:6px 0}.mvkB figure{margin:0;text-align:center;flex:1 1 0;min-width:0;max-width:150px}.mvkB canvas{display:block;width:100%;height:auto;box-sizing:border-box;border:2px solid #3b2a1e}.mvkKopf{background:linear-gradient(#b9a67c,#8f7a52);touch-action:pan-y;cursor:grab}.mvkMann,.mvkLeib{image-rendering:pixelated;background:#202d2f}.mvkLeib{background:linear-gradient(#3a4a48,#202d2f)}.mvkKauf{font:inherit;background:none;border:0;padding:6px 0;min-height:44px;color:var(--blut);text-decoration:underline dotted;cursor:pointer;text-align:left}.mvkB figcaption{font-size:14px;color:var(--tinte2)}'+
 '.mvkP b{color:var(--blut);font-weight:normal;font-size:1.25em}.mvkW,.mvkD{border-collapse:collapse;width:100%}.mvkW td{padding:1px 2px;border-top:1px dotted var(--rand)}.mvkW td:last-child{text-align:right}.mvkD th{text-align:left;font-weight:normal;color:var(--tinte2);padding:1px 10px 1px 0;width:38%;vertical-align:top}.mvkR{display:flex;justify-content:space-between;gap:4px}#ludus4 .mvkR button{min-height:44px;white-space:nowrap;padding-left:8px;padding-right:8px}#ludus4 [data-frei]{min-height:44px}';D.head.appendChild(cs)}

root.L4KOEPFE=Object.assign({mess:E,ansicht:ansicht,kopfKarte:kopfKarte,kopfBei:kopfBei,hole:hole,melde:melde,holen:holen,schritt:schritt,leine:function(){return LEINE},korb:function(){return KORB},bilder:function(){return BILD},slot:SLOT,calvus:function(){return CA},kaeufer:function(){return KF},verkauf:function(){return SOLD},texte:function(){return TX},uhr:function(){return UHR},
 istDa:function(nr){return !!nr&&KF.st!=='weg'&&!!KF.k&&KF.k.mr===nr},steht:function(nr){return KF.fig&&KF.k&&KF.k.mr===nr?{x:KF.x,fy:KF.fy}:null},bereit:function(){return !!TX&&!HOLT&&!FRAGT&&E.bereit},haltung:H,pause:function(an){PAUSE=!!an;if(!an)planen()},wach:function(an){WACH=!!an},probe:function(k){PROBE=k;if(!k){WARTE=[];if(SOLD)SOLD.weg=true;verkaufFertig();setze([])}FRISCH=true;GES=null},teile:function(){return TEIL.filter(function(q){return q.an}).length}},RE);
})(typeof self!=='undefined'?self:this);
