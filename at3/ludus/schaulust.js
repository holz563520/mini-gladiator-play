// WAS DIE DATEI TUT: Schaulustige auf dem Markt (TASCHENDIEB_FAHRPLAN.md, Schritt TD10): self.L4SCHAU. Zeigt die echten Besucher aus marktreise.js (TD9, kern().schaulustige()), die nichts kaufen, und ändert daran nichts.
// · Sie kommen die Straße herauf, begaffen Stände, reden in Gruppen, hören dem Barden zu, schauen Malern zu, zählen Köpfe, füttern Ochsen, picknicken, verlaufen sich, stehen in einer Schlange für nichts und gehen,
//   wenn ihre Zeit um ist. Zugleich im Bild höchstens MAXB (dazu ein Platz für hole), der Rest ist wirklich da, steht aber hinter der Biegung; das Schild an der Straße zählt alle.
// · Jeder ist ein kleiner Ablauf (function*), gewählt wird, was gerade geht und was er am längsten nicht getan hat. Sprüche aus gemischten Stapeln (L4MARKT.stapel), höchstens zwei Blasen zugleich, nur im Bild.
// · Niemand läuft durch andere: Wege über ein eigenes Raster (16 Punkte, Gehkarte und Dinge des Markts), kein Schritt in jemanden hinein. Kunden, Karren, Rinder, Händlerzug und Szenen haben Vorrang:
//   Ihre Lage wird vorausgerechnet, wer im Weg steht, geht beiseite (ausweichen). Vor einem Kunden, der schaut oder zahlt, steht niemand (Regel 5 im MARKT_FAHRPLAN).
// · Schnittstelle: leute() → [{nr, ort, pid, x, y, tut, figur}] · nimm(nr) leiht jemanden für eine Szene und gibt seine L4.figur (x, fy, dir, col selbst setzen, Bilder siehe BILD), gib(nr) gibt ihn zurück ·
//   hole(nr) bringt einen bestimmten Besucher ins Bild · figur(nr) für die Karte (marktgast.js) · hindernisse() für Tiere (marktleben.js) · imWeg(x, y, dx, dy) für Kunden (kunden.js).
// · Bilder: dieselbe Person wie im Porträt (AT3KUNDEN.personVon, Kampfkern), aber nur 17 knappe Einzelbilder nach rechts, nach links gespiegelt. Je Platz drei
//   kleine, immer wieder benutzte Bögen (gehen, stehen, Gesten): Chrome rastert mitten im Bild, sobald ein Bild zu viele Bytes an Quellbildern anfasst; ein großer gemeinsamer Bogen löste das weit weg aus.
// · Leistung: ein drawImage je Person; gemalt wird eine Stelle nur, wenn sich dort etwas ändert (L4.leben ohne eigenen Takt und L4.neuStelle statt L4.figur). Weit weg weniger Schritte je Sekunde, außerhalb
//   des Bilds vier. Alle Plätze werden einmal angelegt und nie entfernt, damit niemandes Kommen das ganze Feld neu malt.
// Nichts im Spielstand. Notausschalter ?td10=0 und ?td=0. Texte: sprache/schaulust-en.json. Werkzeug tools/td-schau.cjs.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,TAG=12000,V=37,MAXB=19,N=MAXB+1,Z=16,Y0=1232,GB=100,GH=51;
// Bilder je Person: gehen 0–7, stehen, sitzen, umschauen, dann Gesten (Kampfkern „feilschen“): Hand auf, reden, abwinken, in die Hand zählen, Hand an den Kopf, nach vorn greifen
var BILD={gehen:0,steht:8,sitzt:9,schaut:10,auf:11,redet:12,winkt:13,zaehlt:14,kopf:15,greift:16},GEST=[0,1,3,4,6,9],W1=41,A1=17,W2=50,A2=20,HB=67,AY=62,BREIT=11*W1+6*W2;
var HOECH=MAXB,REIN=[806,2040],RAUS=[738,2040];

// ══════ Rechnung (auch für Node) ══════
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);h^=h>>>15;return h>>>0}
// Was außer der Gehkarte im Weg steht oder wohinter man verschwände: [x, y, b, h]
var DINGE=[[566,1618,186,42],[566,1660,150,48],[1100,1636,470,70],[60,1706,642,86],[180,1858,390,58],[894,1680,44,24],[876,1492,60,72],[860,1850,24,22],[984,1978,54,20],[640,1980,34,20],[318,2018,54,22],
 [0,1880,72,150],[92,1960,70,80],[100,1928,66,18],[330,1928,66,18],[200,2010,70,30],[480,2014,40,20],[1430,1975,50,60],[1540,1960,60,80],[930,2010,54,36],[1170,2010,60,36],[868,1788,82,26],[930,1690,124,44],[1010,1786,90,30],[0,1232,1600,8],[846,2012,44,14]];
function raster(wert){var d=new Uint8Array(GB*GH),x,y,i;for(y=0;y<GH;y++)for(x=0;x<GB;x++){var X=x*Z,Y=Y0+y*Z,zu=X<40||X>1548||Y>2032&&(X<720||X>830);for(i=0;i<4&&!zu;i++)zu=wert(X+4+(i&1)*8,Y+4+(i>>1)*8)===2;d[y*GB+x]=zu?1:0}
 DINGE.forEach(function(r){for(y=Math.max(0,Math.floor((r[1]-Y0)/Z));y<=Math.min(GH-1,Math.floor((r[1]+r[3]-1-Y0)/Z));y++)for(x=Math.max(0,Math.floor(r[0]/Z));x<=Math.min(GB-1,Math.floor((r[0]+r[2]-1)/Z));x++)d[y*GB+x]=1});
 // Hof: nur ein schmaler Streifen hinter dem Tor, südlich davon der ganze Markt
 for(y=0;y<GH;y++)for(x=0;x<GB;x++)if(Y0+y*Z<1392&&(x*Z<768||x*Z>830))d[y*GB+x]=1;return d}
function zelle(x,y){var a=Math.floor(x/Z),b=Math.floor((y-Y0)/Z);return a<0||b<0||a>=GB||b>=GH?-1:b*GB+a}
function zu(d,x,y){var c=zelle(x,y);return c<0||d[c]===1}
function sicht(d,x0,y0,x1,y1){var n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/6));for(var i=0;i<=n;i++)if(zu(d,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n))return false;return true}
function naheZelle(d,x,y){var c=zelle(x,y);if(c>=0&&!d[c])return c;for(var r=1;r<8;r++)for(var j=-r;j<=r;j++)for(var i=-r;i<=r;i++)if(Math.max(Math.abs(i),Math.abs(j))===r){c=zelle(x+i*Z,y+j*Z);if(c>=0&&!d[c])return c}return -1}
// Kürzester Weg (A*), mehr = Zuschlag je Zelle (stehende Leute), eigen = jeder geht ein wenig anders. → [[x, y] …] ohne den Start, oder null
var gK=new Float32Array(GB*GH),vK=new Int32Array(GB*GH),sK=new Uint32Array(GB*GH),sNr=0,hC=[],hF=[];
function rein(c,f){var i=hC.length;hC.push(c);hF.push(f);while(i>0){var p=(i-1)>>1;if(hF[p]<=f)break;hC[i]=hC[p];hF[i]=hF[p];i=p}hC[i]=c;hF[i]=f}
function raus(){var c=hC[0],lc=hC.pop(),lf=hF.pop(),n=hC.length;if(n){var i=0;for(;;){var k=2*i+1;if(k>=n)break;if(k+1<n&&hF[k+1]<hF[k])k++;if(hF[k]>=lf)break;hC[i]=hC[k];hF[i]=hF[k];i=k}hC[i]=lc;hF[i]=lf}return c}
function weg(d,x0,y0,x1,y1,mehr,eigen){var a=naheZelle(d,x0,y0),b=naheZelle(d,x1,y1);if(a<0||b<0)return null;var bx=b%GB,by=b/GB|0,c,i,j,gut=false;sNr++;hC.length=hF.length=0;gK[a]=0;vK[a]=-1;sK[a]=sNr;rein(a,0);
 while(hC.length){c=raus();if(c===b){gut=true;break}var cx=c%GB,cy=c/GB|0;for(j=-1;j<2;j++)for(i=-1;i<2;i++){if(!i&&!j)continue;var x=cx+i,y=cy+j;if(x<0||y<0||x>=GB||y>=GH)continue;var n=y*GB+x;if(d[n]||i&&j&&(d[cy*GB+x]||d[y*GB+cx]))continue;
   var g=gK[c]+(i&&j?1.414:1)*(1+(((n*7919+(eigen|0))*2654435761>>>0)%100)/250)+(mehr&&mehr[n]||0);if(sK[n]===sNr&&gK[n]<=g)continue;sK[n]=sNr;gK[n]=g;vK[n]=c;rein(n,g+Math.hypot(x-bx,y-by))}}
 if(!gut)return null;var P=[];for(c=b;c>=0;c=vK[c])P.push([(c%GB)*Z+8,Y0+(c/GB|0)*Z+8]);P.reverse();if(!zu(d,x1,y1))P[P.length-1]=[x1,y1];
 var Q=[],p=[x0,y0];i=zu(d,x0,y0)?0:-1;if(i===0){Q.push(P[0]);p=P[0]}for(;i<P.length-1;){var k=i+1;while(k+1<P.length&&k-i<14&&sicht(d,p[0],p[1],P[k+1][0],P[k+1][1]))k++;p=P[k];Q.push(p);i=k}return Q}
// Wer kommt ins Bild? L = Besucher (TD9), da = {nr: 1} schon im Bild, wunsch = Liste aus hole(). Wer da ist, bleibt; dann Gewünschte, dann nach Ankunft
function auswahl(L,da,wunsch,max){var A=L.filter(function(e){return e.stand===1&&!da[e.nr]}),W=A.filter(function(e){return wunsch.indexOf(e.nr)>=0}),R=A.filter(function(e){return wunsch.indexOf(e.nr)<0}).sort(function(a,b){return a.an-b.an||a.nr-b.nr}),n=0;for(var k in da)n++;return W.concat(R.slice(0,Math.max(0,max-n-W.length)))}
function reihe2(x,z){return x>1090?1620+Math.floor(z*3)*4:1632+Math.floor(z*3)*6}      // zweite Reihe vor den Ständen; rechts beginnt früher das Stalldach
var GEO={BILD:BILD,V:V,MAXB:MAXB,N:N,raster:raster,weg:weg,zu:zu,sicht:sicht,auswahl:auswahl,hash:hash,REIN:REIN,RAUS:RAUS,DINGE:DINGE,
 REDE:[[250,1640],[420,1640],[520,1636],[862,1628],[958,1640],[1070,1622],[1180,1620],[1330,1620],[1470,1622],[664,1952],[884,1962],[330,1636],[640,1590],[150,1640]],
 BARDE:[[846,1500],[842,1534],[848,1570],[872,1586],[902,1590],[852,1602],[888,1614],[916,1618]],MALER:[[1112,1834],[1130,1826],[934,1846],[904,1838]],KOEPFE:[[1196,1628],[1224,1622],[1252,1628],[1280,1622]],
 WEISER:[[914,1716],[884,1714]],WIESE:[[92,1684],[150,1682],[214,1684],[300,1682],[470,1682],[560,1996],[430,1996]],SCHLANGE:[1000,1630],FASS:[1050,1996],STEIN:[392,2026],PFUETZE:[[892,1950],[212,1636]],STALL:[[1074,1722]],FUND:[[530,1692],[528,1666]],
 HOF:[[800,1296],[800,1320]]};
if(NODE){module.exports=GEO;return}

// ══════ Hauptkern ══════
var L4=root.L4,D=root.document,G0=root.L4MARKT,WZ=G0&&G0.werk,ORTQ=root.location&&root.location.search||'';
if(!L4||!D||!WZ||!root.AT3KUNDEN||/[?&]td(10)?=0(?![0-9])/.test(ORTQ))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',MASS=L4.MASS,O='#22150c';
var TX=null,PROBE=null,PAUSE=false,UHR=0,M={bereit:false,fehler:'',bytes:0,n:0,schritt:0,schrittMax:0,bild:0,bildMax:0,blasen:0,ausweichen:0,stau:0,gezeigt:0,wege:0,wegMs:0},GITTER=null,GT=0,LEUTE=[],FREIE=[],BOGEN=[],WUNSCH=[],DA=[],GRUPPE=[],SCHL=[],SM={},LETZT={};
var jetzt=function(){return root.performance.now()},zn=(Math.random()*1e6)|1;function zf(){zn=(zn*16807)%2147483647;return zn/2147483647}      // nur Darstellung, kein Spielzufall
function zw(a,b){return a+(b-a)*zf()}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function kern(){if(PROBE)return PROBE.kern;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function uhr(){var K=kern(),z=K&&K.zustand;return z?z.tick|0:0}
function fehler(wo){return function(e){M.fehler=wo+' '+(e&&e.message||e);if(root.console)console.warn('TD10:',wo,e)}}
var KAM={x0:0,x1:1600,y0:0,y1:2048,z:1};function kamera(){var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;KAM.x0=c.x-w;KAM.x1=c.x+w;KAM.y0=c.y-h;KAM.y1=c.y+h;KAM.z=c.z}
function imBild(x,y,r){return x>KAM.x0-r&&x<KAM.x1+r&&y>KAM.y0-r&&y-60<KAM.y1+r}

// ── Plätze: Bild (L4.leben, sortiert) und Antippfläche (L4.figur) ── einmal angelegt, leer liegen sie weit außerhalb
// Die schlafende Figur hat eine Höhe, mit der sie nie im Bild liegt: sie kostet nichts, wird nicht gemalt, nimmt aber Tipper an. Geliehen (nimm) malt sie selbst, das Leben ruht
var WEIT=-1e6;
function platzNeu(i){var s={i:i,v:null,l:null,f:null};s.f=L4.figur({id:'td10-'+i,art:'schaulustig',x:-900,y:-900,fy:-900,bw:.01,bh:WEIT,tw:15,th:58,dir:0,col:8,male:function(g){var v=s.v;if(v&&v.leih){v.x=s.f.x;v.y=s.f.fy;v.dir=s.f.dir|0;v.col=s.f.col|0;malen(g,v)}},tippen:function(){return s.v?karte(s.v):null}});
 s.l=L4.leben({id:'td10-bild-'+i,ebene:'sortiert',fy:-900,fps:1e-6,rect:{x:-900,y:-900,w:8,h:8},male:function(g){if(s.v&&!s.v.leih)malen(g,s.v)}});FREIE.push(s);return s}
function weglegen(s){var r=s.l.rect;r.x=r.y=-900;r.w=r.h=8;s.l.fy=-900;s.f.x=s.f.y=s.f.fy=-900;s.f.bw=.01;s.f.bh=WEIT;s.f.unten=0}
// Lage und Bild ins Feld übertragen; geänderte Stelle nur vormerken, wenn sich wirklich etwas ändert
function setze(v){var s=v.s,X=Math.round(v.x),Y=Math.round(v.y),r=s.l.rect;if(v.leih)return;s.f.x=X;s.f.y=s.f.fy=Y;s.f.dir=v.dir;s.f.col=v.col;
 var gest=v.col>10,a=gest?A2:A1,w=gest?W2:W1,x=v.dir?X-(w-a):X-a,y=Y-AY,h=HB,b=v.b;if(b){x=Math.min(x,X+b[0]);y=Math.min(y,Y+b[1]);w=Math.max(v.dir?X+a:X-a+w,X+b[0]+b[2])-x;h=Math.max(Y-AY+HB,Y+b[1]+b[3])-y}
 var k=v.col+(v.dir?100:0)+(v.ding?1000*(1+(v.dk|0)):0)+(v.da?1e6:0),neu=k!==v.kk;v.kk=k;s.l.fy=Y+s.i*.01;if(r.x!==x||r.y!==y||r.w!==w||r.h!==h){r.x=x;r.y=y;r.w=w;r.h=h}else if(neu&&(KAM.z>=.6||v.da!==v.dv)&&imBild(X,Y,40))L4.neuStelle(r);v.dv=v.da}
function malen(g,v){var t0=jetzt(),X=Math.round(v.x),Y=Math.round(v.y),c=v.col,B=BOGEN[v.s.i];if(!v.da){R(g,X-9,Y-2,18,3,'rgba(20,16,10,.25)');return}
 if(v.ding&&v.ding.unten)v.ding.unten(g,X,Y,v);
 if(c>10)male1(g,B[2],(c-11)*W2,0,W2,A2,X,Y,v.dir);else if(c>7)male1(g,B[1],(c-8)*W1,0,W1,A1,X,Y,v.dir);else male1(g,B[0],c*W1,0,W1,A1,X,Y,v.dir);
 if(v.ding&&v.ding.oben)v.ding.oben(g,X,Y,v);M.bild+=jetzt()-t0}
function male1(g,B,sx,sy,w,a,X,Y,li){if(li){g.save();g.translate(X,0);g.scale(-1,1);g.drawImage(B,sx,sy,w,HB,-a,Y-AY,w,HB);g.restore()}else g.drawImage(B,sx,sy,w,HB,X-a,Y-AY,w,HB)}

// ── Bilder ── eine Person nach der anderen, je ein Arbeitsschritt je Bildschirmbild
var LADE=[],LAEDT=false;
function kunde(e){return{nr:e.nr,mr:e.nr,heim:e.ort,pid:e.pid,name:e.name,art:e.art||'bauer',ort:e.ortName||'',kauft:[],um:0}}
function laden(){if(LAEDT||!LADE.length)return;var v=LADE.shift();if(v.weg)return laden();LAEDT=true;var K=root.AT3KUNDEN,k=v.k,fertig=function(){LAEDT=false;laden()};
 K.personVon(k).then(function(p){return Promise.all([WZ.frage('uebungsbild',{gs:[{id:1,g:p.g,leute:p.leute,uebung:'feilschen',dir:0}]}),WZ.frage('ludusbild',{gs:[{id:'td10',g:p.g,leute:p.leute}],schmal:1})])}).then(function(r){var a=r[1].bilder[0],b=r[0].bilder[0];if(!a)throw new Error('figure');if(b&&b.kleid)a.kleid=b.kleid;
  return naechst(function(){if(!v.weg){var c=K.kleiden(k,a,a,false,{n:12,z:1}),G=BOGEN[v.s.i].map(function(b){var g=b.getContext('2d');g.clearRect(0,0,b.width,HB);return g});for(var i=0;i<11;i++)stueck(G[i>7?1:0],c,i,(i>7?i-8:i)*W1,0,W1,A1)}if(a.bild.close)a.bild.close()}).then(function(){return naechst(function(){if(!v.weg){
    if(b){var c=K.kleiden(k,b,b,false,{n:12,z:1}),g=BOGEN[v.s.i][2].getContext('2d');for(var i=0;i<6;i++)stueck(g,c,GEST[i],i*W2,0,W2,A2);v.hand=GEST.map(function(i){return b.hand&&b.hand[i]||[14,-30]})}
    v.gest=!!b;v.da=true;if(v.leih)L4.neuZeichnen()}if(b&&b.bild.close)b.bild.close()})})})
  .catch(function(e){v.ohne=true;fehler('figure')(e)}).then(fertig)}
function stueck(g,c,i,x,y,w,a){var l=Math.max(0,c.ax-a),dx=Math.max(0,a-c.ax),b=Math.min(c.cw-l,w-dx),o=Math.max(0,c.ay-AY),dy=Math.max(0,AY-c.ay),h=Math.min(c.ch-o,HB-dy);g.drawImage(c.bild,i*c.cw+l,o,b,h,x+dx,y+dy,b,h)}
function naechst(f){return new Promise(function(ok,no){(PROBE&&PAUSE?function(q){setTimeout(q,0)}:root.requestAnimationFrame.bind(root))(function(){try{ok(f())}catch(e){no(e)}})})}

// ══════ Wer ist da? ══════
var FRAGT=0,ERST=true,GESAMT=0;
function hole_(){var K=kern();if(!K||!K.schaulustige){M.stumm=true;return}if(FRAGT)return;FRAGT=1;K.schaulustige().then(function(L){FRAGT=0;melden(L||[])},function(e){FRAGT=0;fehler('visitors')(e)})}
function melden(L){DA=L;var da={},hier={};L.forEach(function(e){da[e.nr]=e});LEUTE.forEach(function(v){hier[v.nr]=1;var e=da[v.nr];if(e)v.e=e;v.soll=!!e&&e.stand===1&&!v.macht});
 GESAMT=L.filter(function(e){return e.stand===1}).length;schildNeu();var t=uhr(),A=auswahl(L,hier,WUNSCH,HOECH);A.forEach(function(e,i){if(!FREIE.length)return;neuer(e,ERST&&t-e.an>240,i)});if(L.length||M.bereit)ERST=false;WUNSCH=WUNSCH.filter(function(n){return da[n]&&da[n].stand<2&&!hier[n]})}
function neuer(e,mitten,i){var s=FREIE.shift(),v={nr:e.nr,e:e,k:kunde(e),s:s,x:REIN[0],y:REIN[1],dir:0,col:8,weg:false,soll:true,da:false,ohne:false,leih:false,tut:'kommt',zeit:{},ab:0,h:hash(e.nr+e.name),spur:0,acht:zw(0,.2),ding:null,b:null,ziel:null,bl:null,t:i*1.1,rest:0};s.v=v;v.tempo=V*(.86+(v.h%29)/100);v.v=v.tempo;
 if(mitten){var p=null;for(var j=0;j<24&&!p;j++){var q=irgendwo();if(platzFrei(v,q[0],q[1]))p=q}if(p){v.x=p[0];v.y=p[1];v.dir=v.h&1;v.mitten=true}}
 if(!v.mitten){v.x=-900;v.y=-900}v.lauf=dasein(v);LEUTE.push(v);LADE.push(v);laden();M.gezeigt++;return v}
function gehtFort(v){v.weg=true;still(v);var s=v.s;s.v=null;weglegen(s);FREIE.push(s);LEUTE.splice(LEUTE.indexOf(v),1);austragen(v)}
function austragen(v){var i=SCHL.indexOf(v);if(i>=0)SCHL.splice(i,1);if(v.gr){i=v.gr.L.indexOf(v);if(i>=0)v.gr.L.splice(i,1);v.gr=null}v.ruf=null;v.ding=v.b=null}
// Wohin man gerade schaut, dort ist etwas mehr los: die meisten suchen sich zuerst einen Platz im Bild (nur Darstellung, wer da ist, ändert sich nicht)
function blickP(p){return KAM.z<.45||KAM.y1<1500||p[0]>KAM.x0+14&&p[0]<KAM.x1-14&&p[1]>KAM.y0+50&&p[1]<KAM.y1-6}
function irgendwo(){var p=irgend1();if(zf()<.85)for(var i=0;i<18&&!blickP(p);i++)p=irgend1();return p}
function irgend1(){var w=zf(),q;if(w<.45){var S=G0.staende[Math.floor(zf()*G0.staende.length)];q=S.plaetze[Math.floor(zf()*S.plaetze.length)];return zf()<.55?[q.x,q.y]:[q.x,reihe2(q.x,zf())]}q=GEO.REDE[Math.floor(zf()*GEO.REDE.length)];return[q[0]+zw(-18,18),q[1]+zw(-6,6)]}

// ══════ Wer steht wo? ══════
// Fremde: alle, die Vorrang haben. pos(t) = Lage in t Sekunden
var FREMD=[],FT=0,ALT=new Map(),SEHEN=[];
function fremde(dt){var A=[],K=root.AT3KUNDEN,i,o,N=new Map(),F=L4.figuren();try{A=(K.andere?K.andere(null):[]).map(sicher)}catch(e){}
 for(i=0;i<F.length;i++){var f=F[i];if(f.s_===undefined)f.s_=/^cg-|^td10-|^td3-|^wk5-|^ml5-|^sf8-|licht|schein|tuch|teile/.test(f.id);if(f.s_||f.fy<1240||f.x<30||f.x>1570)continue;var a=ALT.get(f.id),vx=0,vy=0;if(a&&dt>0){vx=(f.x-a[0])/dt;vy=(f.fy-a[1])/dt;if(Math.abs(vx)+Math.abs(vy)>220)vx=vy=0}N.set(f.id,[f.x,f.fy]);
  if(!vx&&!vy&&zu(GITTER,f.x,f.fy))continue;A.push(gerade(f,vx,vy))}
 var cg=root.L4CRAPULUS&&L4CRAPULUS.kreis();if(cg)A.push({cg:cg,rx:cg.rx,ry:cg.ry,pos:function(t){return{x:cg.x+cg.vx*t,y:cg.y+cg.vy*t}}});      // CG2: Dunstkreis des Bettlers
 ALT=N;FREMD=A;SEHEN.length=0;(K.leute?K.leute():[]).forEach(function(q){if(q.fig&&(q.st==='schaut'||q.st==='zahlt'))SEHEN.push([q.x,q.fy])});var P=root.L4MALERKUNDEN;if(P&&P.andere)P.andere().map(sicher).forEach(function(o){var p=o.pos(0);if(p&&!zu(GITTER,p.x,p.y+40))SEHEN.push([p.x,p.y])})
 var kf=root.L4KOEPFE&&L4KOEPFE.kaeufer&&L4KOEPFE.kaeufer();if(kf&&kf.fig&&kf.st!=='kommt'&&kf.st!=='geht')SEHEN.push([kf.x,kf.fy])}
// Die Auskunft gilt 0,2 s; ist eine Karre inzwischen angekommen, gibt es sie nicht mehr
function sicher(o){return{rx:o.rx,ry:o.ry,pos:function(t){try{return o.pos(t)}catch(e){return null}}}}
function gerade(f,vx,vy){var br=f.bw>48?Math.min(60,f.bw*.75):16;return{f:f,ruhig:br===16&&(Math.abs(vx)+Math.abs(vy)<6||/^hm3-\d/.test(f.id)),rx:br,ry:br>16?12:7,pos:function(t){return{x:f.x+vx*t,y:f.fy+vy*t}}}}
function gefahr(x,y,T,von,flucht){for(var i=0;i<FREMD.length;i++){var o=FREMD[i];if(flucht&&o.ruhig)continue;for(var t=von||0;t<=T;t+=.3){var p=o.pos(t);if(!p)continue;var a=(x-p.x)/(o.rx+3),b=(y-p.y)/(o.ry+3);if(a*a+b*b<1)return o;if(!t&&Math.abs(x-p.x)+Math.abs(y-p.y)>420)break}}return null}
function verdeckt(x,y){for(var i=0;i<SEHEN.length;i++){var q=SEHEN[i];if(Math.abs(x-q[0])<34&&y>q[1]-1&&y<q[1]+58)return true}return false}
// Platz frei zum Stehen? Auch Ziele anderer zählen. eng = Leute, die zusammengehören
function platzFrei(v,x,y,eng){if(zu(GITTER,x,y)||verdeckt(x,y)||gefahr(x,y,2.4))return false;for(var i=0;i<LEUTE.length;i++){var q=LEUTE[i];if(q===v||eng&&q.gr===eng)continue;if(eng_(x,y,q.x,q.y)||q.ziel&&eng_(x,y,q.ziel[0],q.ziel[1]))return false}return true}
function eng_(x,y,a,b){var p=(x-a)/25,q=(y-b)/11;return p*p+q*q<1}
// Stößt der Schritt nach (x, y) an jemanden? Auseinandergehen ist immer erlaubt
function anstoss(v,x,y){var i,q,a,b,c,d;for(i=0;i<LEUTE.length;i++){q=LEUTE[i];if(q===v)continue;a=(x-q.x)/15;b=(y-q.y)/6.5;if(a*a+b*b<1){c=(v.x-q.x)/15;d=(v.y-q.y)/6.5;if(a*a+b*b<c*c+d*d)return q}}
 for(i=0;i<FREMD.length;i++){q=FREMD[i].pos(0);if(!q)continue;a=(x-q.x)/(FREMD[i].rx-1);b=(y-q.y)/(FREMD[i].ry-.5);if(a*a+b*b<1){c=(v.x-q.x)/(FREMD[i].rx-1);d=(v.y-q.y)/(FREMD[i].ry-.5);if(a*a+b*b<c*c+d*d)return FREMD[i]}}return null}
var MEHR=new Float32Array(GB*GH);
function wegFuer(v,x,y){var t0=jetzt();MEHR.fill(0);LEUTE.forEach(function(q){if(q===v||q.geht&&q.col!==8)return;for(var j=-1;j<2;j++)for(var i=-1;i<2;i++){var c=zelle(q.x+i*14,q.y+j*9);if(c>=0)MEHR[c]+=i||j?3:9}});FREMD.forEach(function(o){var p=o.pos(0);if(!p)return;if(o.cg){for(var i=-3;i<4;i++)for(var j=-2;j<3;j++){var c=zelle(p.x+i*16,p.y+j*12);if(c>=0)MEHR[c]+=6}return}for(var i=-1;i<2;i++){var c=zelle(p.x+i*o.rx,p.y);if(c>=0)MEHR[c]+=8}});
 SEHEN.forEach(function(q){for(var i=-1;i<2;i++)for(var j=0;j<3;j++){var c=zelle(q[0]+i*16,q[1]+8+j*16);if(c>=0)MEHR[c]+=5}});var P=weg(GITTER,v.x,v.y,x,y,MEHR,v.h%997);M.wege++;M.wegMs+=jetzt()-t0;return P}

// ══════ Abläufe ══════
// Umdrehen erst, wenn er wirklich ein Stück in die andere Richtung geht
function wende(v,dx,s){var d=dx<0?1:0;if(Math.abs(dx)<=1.5||d===v.dir)v.um=0;else if((v.um=(v.um||0)+s)>4){v.dir=d;v.um=0}}
var SEITE=[.8,1.4,-.8,-1.4,1.9,-1.9,2.6,-2.6];
function* warte(v,s){var t=0;while(t<s){t+=yield;if(v.gestoert||!v.soll||v.ruf)return false}return true}
// Gehen. Wer nicht weiterkommt, wartet kurz und sucht einen anderen Weg; nach einigen Versuchen gibt er auf
function* geh(v,x,y,tempo,ende){var P=wegFuer(v,x,y),i=0,steht=0,vers=0,dt;if(!P)return false;v.ziel=[x,y];v.geht=true;v.gestoert=false;v.ding=v.b=null;
 while(i<P.length){dt=yield;if(v.gestoert){v.gestoert=false;P=wegFuer(v,x,y);i=0;if(!P)break;continue}var p=P[i],dx=p[0]-v.x,dy=p[1]-v.y,l=Math.hypot(dx,dy),s=(tempo||v.tempo)*dt;if(l<1.2){i++;continue}if(s>l)s=l;var nx=v.x+dx/l*s,ny=v.y+dy/l*s;
  // Nach dem Ausweichen: Führt der alte Weg von hier aus durch eine Sperrfläche, einen neuen suchen
  if(v.kT&&v.kT<=UHR){v.kT=0;if(!sicht(GITTER,v.x,v.y,p[0],p[1])){P=wegFuer(v,x,y);i=0;if(!P)break;continue}}
  var an=v.kT>UHR||anstoss(v,nx,ny);
  // Begegnen sich zwei, geht jeder rechts vorbei; klappt das nicht gleich, auch links; zurück erst, wenn gar nichts mehr geht, sonst pendelt er. Die gewählte Richtung gilt eine halbe Sekunde, die Seite zwei
  if(an&&!(v.halt>0))for(var k=v.kT>UHR?-1:0;k<(vers>2?8:vers?4:2);k++){var w=k<0?v.kW:SEITE[k];if(k>=0&&v.sT>UHR&&w*v.kW<0)continue;var ca=Math.cos(w),sa=Math.sin(w),ex=v.x+(dx*ca-dy*sa)/l*s,ey=v.y+(dx*sa+dy*ca)/l*s;if(!zu(GITTER,ex,ey)&&!anstoss(v,ex,ey)){nx=ex;ny=ey;an=null;steht+=dt*.5;if(k>=0){v.kW=w;v.kT=UHR+.5;v.sT=UHR+2}break}}
  if(an===true){v.kT=UHR;an=anstoss(v,nx,ny)}
  if(v.halt>0||an){v.halt-=dt;v.col=8;steht+=dt;if(steht>.7+(v.h%7)*.12){steht=0;M.stau++;if(++vers>(ende?14:6)){v.geht=false;v.ziel=null;return false}
    if(vers>2&&eng_(v.x,v.y,x,y)){v.geht=false;return true}P=wegFuer(v,x,y);i=0;if(!P)break}continue}
  v.x=nx;v.y=ny;v.spur+=s;wende(v,dx,s);v.col=Math.floor(v.spur/4.2)&7}
 v.geht=false;v.col=8;return !!P}
// Zur Seite: vor Kunden, Karren, Rindern und Szenen. Läuft vor dem eigenen Ablauf, danach geht der weiter
var PLATZDA=-99;function* weiche(v,o){M.ausweichen++;still(v);v.ding=v.b=null;var best=null,bw=1e9,i,r;for(r=22;r<130&&!best;r+=18)for(i=0;i<16;i++){var w=i/16*Math.PI*2+.2,x=v.x+Math.cos(w)*r,y=v.y+Math.sin(w)*r*.8;if(zu(GITTER,x,y)||gefahr(x,y,2.7)||!sicht(GITTER,v.x,v.y,x,y)||LEUTE.some(function(q){return q!==v&&eng_(x,y,q.x,q.y)}))continue;
   // nicht quer durch den hindurch, dem man ausweicht
   var p=o.pos(.3),k=p?((x-v.x)*(p.x-v.x)+(y-v.y)*(p.y-v.y))/r/(Math.hypot(p.x-v.x,p.y-v.y)||1):0,g=r+k*24+(verdeckt(x,y)?20:0);if(g<bw){bw=g;best=[x,y]}}
 if(!best){yield;return}var t=0;while(t<3){var dt=yield,dx=best[0]-v.x,dy=best[1]-v.y,l=Math.hypot(dx,dy),s=66*dt;t+=dt;if(l<1.5)break;if(s>l)s=l;var nx=v.x+dx/l*s,ny=v.y+dy/l*s,a=anstoss(v,nx,ny);if(a&&a.nr)break;v.x=nx;v.y=ny;v.spur+=s;wende(v,dx,s);v.col=Math.floor(v.spur/4.2)&7}
 v.col=8;if(o.cg){yield* naseZu(v);return}if(UHR-PLATZDA>25&&sag(v,'platzda',2200))PLATZDA=UHR;yield}
// CG2: in Sicherheit dreht er sich zum Bettler um und hält sich die Nase zu; ab und zu ruft einer etwas
var DUNST=-99;function* naseZu(v){var c=root.L4CRAPULUS&&L4CRAPULUS.kreis(),t=0,e=zw(.9,2.2);if(!c)return;if(UHR-DUNST>9&&darf(v)&&sagText(v,L4CRAPULUS.zuruf(),2600))DUNST=UHR;while(t<e){c=L4CRAPULUS.kreis();if(!c||gefahr(v.x,v.y,.6,0,true))break;v.dir=c.x<v.x?1:0;v.col=v.gest?BILD.kopf:8;t+=yield}v.col=8}
// Herumstehen: schauen, sich umsehen, mit den Händen reden. art = Bilder, die dabei vorkommen
function* tun(v,sek,L){if(!imBild(v.x,v.y,60))sek*=.5;var t=0,u=0,b=BILD.steht;while(t<sek){if(u<=0){b=L[Math.floor(zf()*L.length)];u=zw(.5,1.7);if(b===BILD.schaut&&zf()<.4)u=zw(.4,.8)}v.col=v.gest||b<11?b:8;var dt=yield;t+=dt;u-=dt;if(v.gestoert||!v.soll||v.ruf)return false}v.col=8;return true}
var STEHT=[8,8,10],GAFFT=[8,10,8,BILD.auf],ZEIGT=[8,BILD.greift,10,BILD.auf],REDET=[BILD.auf,BILD.redet,BILD.winkt,BILD.redet,BILD.auf,BILD.kopf];

var AKT={},NAMEN=[];
// n Name, gew Gewicht, ruhe Sekunden, bis er es wieder tut; wo(v) → Platz oder null, f(v, Platz) = Ablauf dort
function akt(n,gew,ruhe,wo,f){AKT[n]={n:n,g:gew,r:ruhe,wo:wo,f:f};NAMEN.push(n)}
function frei1(v,L,j){if(!L.some(blickP)&&KAM.y1>1500&&zf()<.7)return null;var a=Math.floor(zf()*L.length);for(var i=0;i<L.length;i++){var p=L[(a+i)%L.length],x=p[0]+(j?zw(-j,j):0),y=p[1]+(j?zw(-j/3,j/3):0);if(platzFrei(v,x,y))return[x,y,p]}return null}
function STAND(id){return G0.staende.filter(function(s){return s.id===id})[0]}
function zuBarde(){var b=root.L4BARDE;return !!(b&&b.mess&&b.mess.bereit)&&!b.lage().nacht}
// Stände begaffen, den Preis laut vorlesen
akt('gafft',30,0,function(v){var bl=zf()<.85;for(var i=0;i<(bl?22:8);i++){var S=G0.staende[Math.floor(zf()*G0.staende.length)],q=S.plaetze[Math.floor(zf()*S.plaetze.length)],vorn=zf()<.6,x=q.x,y=vorn?q.y:reihe2(q.x,zf());if(!vorn&&x>556&&x<760||bl&&i<16&&!blickP([x,y]))continue;if(platzFrei(v,x,y))return[x,y,S.id]}return null},
 function*(v,p){v.dir=zf()<.5?0:1;if(!(yield* tun(v,zw(1.2,3),GAFFT)))return;var W=root.AT3KUNDEN.stand&&root.AT3KUNDEN.stand(),w=W&&W.ware||[],s;if(p[2]==='arms'&&w.length&&zf()<.7){s=w[Math.floor(zf()*Math.min(10,w.length))];sagText(v,fuell(ziehe('preis'),{g:s.preis,was:root.AT3KUNDEN.stueckName(s)}),3600)}else sag(v,'gafft.'+p[2],3400);
  if(!(yield* tun(v,zw(3,5),ZEIGT)))return;v.dir^=1;yield* tun(v,zw(2,6),GAFFT)});
// Reden in kleinen Gruppen: einer beginnt, wer frei ist, kommt dazu (zuerst Leute aus demselben Ort)
akt('redet',34,8,function(v){var L=LEUTE.filter(function(q){return q!==v&&!q.gr&&!q.ruf&&!q.leih&&q.soll&&!q.muss&&q.y<2010&&q.y>1400});if(!L.length)return null;for(var i=0;i<9;i++){var C=GEO.REDE[Math.floor(zf()*GEO.REDE.length)];if(GRUPPE.some(function(g){return g.C===C})||i<7&&!blickP(C))continue;if(KREIS.every(function(k){return platzFrei(null,C[0]+k[0],C[1]+k[1])}))return[C[0]+KREIS[0][0],C[1]+KREIS[0][1],C]}return null},
 function*(v,p){var C=p[2],g={C:C,L:[v],soll:1+Math.floor(zw(1,3.99)),n:0};if(GRUPPE.some(function(q){return q.C===C}))return;GRUPPE.push(g);v.gr=g;v.platz=0;
  LEUTE.filter(function(q){return q!==v&&!q.gr&&!q.ruf&&!q.leih&&q.soll&&!q.muss&&SCHL.indexOf(q)<0&&q.y>1400}).map(function(q){return{q:q,w:Math.hypot(q.x-C[0],q.y-C[1])-(q.e.ort===v.e.ort?260:0)}}).sort(function(a,b){return a.w-b.w}).slice(0,g.soll-1).forEach(function(o,i){o.q.ruf=g;o.q.rufP=i+1});
  try{v.dir=0;var t=0;while(g.L.length<2&&t<16){v.col=t%4>2.6?10:8;t+=yield;if(v.gestoert||!v.soll)return}if(g.L.length<2){sag(v,'allein',2800);yield* tun(v,3,STEHT);return}
   yield* tun(v,zw(1,2.4),STEHT);var runden=1+Math.floor(zf()*2.6);while(runden-->0&&g.L.length>1){var Z=TX.dialog?G0.stapel(SM,'dialog',TX.dialog,zf):[];for(var i=0;i<Z.length&&g.L.length>1;i++){var w=g.L[i%Math.min(g.L.length,Math.max(2,Z.length>2?g.L.length:2))];g.wer=w;sagText(w,Z[i],3000);t=0;while(t<3.1){w.redet=t<2.5;if(w===v)v.col=t<2.5&&v.gest?REDET[(i+Math.floor(t*2.4))%REDET.length]:8;else v.col=t>1.6&&t<2.3?10:8;t+=yield;if(v.gestoert||!v.soll){w.redet=false;return}}w.redet=false}
    g.wer=null;if(!(yield* tun(v,zw(1.5,4),STEHT)))return}}finally{g.aus=true;GRUPPE.splice(GRUPPE.indexOf(g),1);g.L.forEach(function(q){q.gr=null;q.redet=false})}});
var KREIS=[[-25,0],[25,1],[-1,-14],[13,15]];
function* mitreden(v){var g=v.ruf,k=KREIS[v.rufP];v.ruf=null;if(g.aus)return;v.gr=g;v.tut='redet';if(!(yield* geh(v,g.C[0]+k[0],g.C[1]+k[1]))||g.aus){v.gr=null;return}g.L.push(v);v.dir=k[0]>0?1:0;var u=0;
 while(!g.aus&&v.gr===g){if(v.redet)v.col=v.gest?REDET[(v.h+Math.floor(UHR*2.4))%REDET.length]:8;else{v.col=u%5>4?10:u%7>6.2&&v.gest?BILD.kopf:8;v.dir=k[0]>0?1:0}u+=yield;if(v.gestoert||!v.soll)break}var i=g.L.indexOf(v);if(i>=0)g.L.splice(i,1);v.gr=null;v.redet=false}
akt('barde',15,50,function(v){return zuBarde()?frei1(v,GEO.BARDE):null},function*(v){v.dir=v.x>870?1:0;var n=1+Math.floor(zf()*3);while(n-->0){if(!(yield* tun(v,zw(2,6),STEHT)))return;sag(v,'barde',3200);if(!(yield* tun(v,zw(2.5,4),[BILD.kopf,8,BILD.zaehlt,BILD.kopf])))return}});
akt('maler',9,70,function(v){var A=root.L4MALER;if(!A||!A.mess.bereit)return null;return frei1(v,GEO.MALER)},function*(v){v.dir=v.x>1000?1:0;var da=[0,1].some(function(i){return L4MALER.lage(i).bereit});if(!(yield* tun(v,zw(2,4),STEHT)))return;sag(v,da?'maler':'zaun',3400);yield* tun(v,zw(4,9),ZEIGT)});
akt('koepfe',10,60,function(v){return STAND('heads')?frei1(v,GEO.KOEPFE):null},function*(v){v.dir=0;for(var i=0;i<2;i++){if(!(yield* tun(v,zw(1,2.6),STEHT)))return;sag(v,'koepfe',3400);if(!(yield* tun(v,zw(3,5),[BILD.zaehlt,BILD.greift,8])))return}});
// Den Ochsen am Ring füttern: nur, wenn dort wirklich einer steht
akt('ochse',14,60,function(v){var X=root.L4OCHSEN;if(!X||!X.ochsen)return null;var L=X.ochsen().filter(function(o){return o&&o.st==='ring'&&!o.weidet}).map(function(o){var r=G0.ringe[(o.ring==null?o.nr:o.ring)-1]||G0.ringe[0];return[Math.round(o.x!=null&&Math.abs(o.x-r.x)<60?o.x:r.x)-24,1878]});return L.length?frei1(v,L):null},
 function*(v){v.dir=0;sag(v,'ochse',3000);if(!(yield* tun(v,1.6,STEHT)))return;v.ding=DING.moehre;v.col=v.gest?BILD.greift:8;var t=0;while(t<2.6){t+=yield;if(v.gestoert||!v.soll)return}v.ding=null;v.col=v.gest?BILD.winkt:8;sag(v,'ochse.hand',3200);t=0;while(t<1.4){t+=yield;if(v.gestoert||!v.soll)return}yield* tun(v,3,[BILD.kopf,8,BILD.zaehlt])});
akt('weiser',9,80,function(v){return frei1(v,GEO.WEISER)},function*(v){v.dir=v.x>900?1:0;v.ding=DING.karte;v.col=8;var t=0;while(t<2.4){v.dir=t%1.6>.8?1:0;t+=yield;if(v.gestoert||!v.soll)return}sag(v,'weiser',3400);v.ding=null;yield* tun(v,zw(4,8),[BILD.kopf,BILD.greift,8,10])});
// Picknick auf dem Gras: sitzt, kaut, Krümel
akt('picknick',11,140,function(v){return frei1(v,GEO.WIESE)},function*(v){v.dir=0;v.muss=true;try{v.col=9;v.ding=DING.decke;v.b=[-24,-20,70,29];v.dk=0;var t=0,ende=zw(16,34),s=zw(2,6);while(t<ende){var a=Math.floor(t/1.3)%4;v.dk=a;var dt=yield;t+=dt;s-=dt;if(s<0){sag(v,'picknick',3200);s=zw(10,18)}if(v.gestoert||!v.soll)return}}finally{v.muss=false;v.ding=v.b=null;v.col=8}});
// Durchs Tor in den Hof und wieder heraus
akt('hof',5,400,function(v){if(LEUTE.some(function(q){return q!==v&&q.tut==='hof'}))return null;var N=root.L4NPC,m=N&&N.modus?N.modus():'';return m==='einzug'||m==='auszug'?null:frei1(v,GEO.HOF)},function*(v){v.dir=0;if(!(yield* tun(v,2,STEHT)))return;sag(v,'hof',3400);yield* tun(v,4,[BILD.kopf,10,BILD.auf])});
// Einem Gladiator nachlaufen
function kaempfer(v){var L=root.L4LEUTE&&L4LEUTE.liste?L4LEUTE.liste():[];L=L.filter(function(f){return f.sicht&&f.fyf>1420&&f.fyf<2000});return L.length?L[v.h%L.length]:null}
akt('fan',10,120,function(v){var k=kaempfer(v);if(!k)return null;var x=k.xf-40,y=k.fyf+4;return platzFrei(v,x,y)?[x,y,k.id]:null},function*(v,p){sagText(v,fuell(ziehe('fan'),{n:((kaempfer(v)||{}).name||'champion').split(' ')[0]}),3200);var t=0;while(t<14){var k=(L4LEUTE.liste().filter(function(f){return f.id===p[2]})[0]);if(!k||!k.sicht||k.fyf<1420)return;if(Math.hypot(k.xf-v.x,k.fyf-v.y)>54){if(!(yield* geh(v,k.xf+(k.xf>v.x?-34:34),k.fyf+3,48)))return}v.dir=k.xf<v.x?1:0;var s=t;if(!(yield* tun(v,1.4,[BILD.auf,8,BILD.kopf])))return;t+=1.6}});
// Die Schlange für nichts: Der Erste merkt es irgendwann
akt('schlange',14,60,function(v){var i=SCHL.length;if(i>4)return null;var x=GEO.SCHLANGE[0]+i*26,y=GEO.SCHLANGE[1]+(i&1)*2;return platzFrei(v,x,y)?[x,y]:null},function*(v){SCHL.push(v);v.muss=true;try{var t=0,s=zw(1,4),ende=zw(26,44);v.dir=1;while(t<ende||SCHL[0]!==v){var i=SCHL.indexOf(v);if(i<0||t>120)return;var x=GEO.SCHLANGE[0]+i*26;if(v.x-x>14){if(!(yield* geh(v,x,GEO.SCHLANGE[1]+(i&1)*2)))return;v.dir=1}v.col=(t+v.h%5)%6>5?10:8;var dt=yield;t+=dt;s-=dt;if(s<0){sag(v,SCHL.length>1?'schlange':'schlange1',3200);s=zw(8,15)}if(v.gestoert||!v.soll)return}sag(v,'schlange.vorn',3000);yield* tun(v,2.8,[BILD.winkt,BILD.kopf])}finally{v.muss=false;var j=SCHL.indexOf(v);if(j>=0)SCHL.splice(j,1)}});
akt('fass',6,200,function(v){return frei1(v,[GEO.FASS])},function*(v){v.dir=1;for(var i=0;i<4;i++){v.col=i&1?8:v.gest?BILD.greift:8;var t=0;while(t<.35){t+=yield;if(v.gestoert||!v.soll)return}}sag(v,'fass',3200);yield* tun(v,5,[8,10,BILD.auf])});
akt('stein',5,240,function(v){return frei1(v,[GEO.STEIN])},function*(v){v.dir=1;if(!(yield* tun(v,2,STEHT)))return;sag(v,'stein',3200);yield* tun(v,zw(4,8),ZEIGT)});
akt('pfuetze',8,120,function(v){return frei1(v,GEO.PFUETZE)},function*(v){v.dir=v.x>800?0:1;if(!(yield* tun(v,1.4,STEHT)))return;v.ding=DING.muenze;v.b=[-44,-66,88,72];v.dk=0;v.col=v.gest?BILD.greift:8;var t=0;while(t<1.3){v.dk=Math.floor(t*14);t+=yield;if(v.gestoert||!v.soll)return}v.ding=v.b=null;sag(v,'pfuetze',3200);yield* tun(v,4,[8,BILD.kopf,10])});
akt('stall',6,150,function(v){return frei1(v,GEO.STALL)},function*(v){v.dir=0;if(!(yield* tun(v,2,STEHT)))return;sag(v,'stall',3400);yield* tun(v,zw(3,6),ZEIGT)});
akt('fund',9,100,function(v){return root.L4FUND&&L4FUND.mess.bereit?frei1(v,GEO.FUND):null},function*(v){v.dir=0;if(!(yield* tun(v,zw(1.5,3),GAFFT)))return;sag(v,'fund',3400);yield* tun(v,zw(4,7),ZEIGT)});
akt('isst',12,90,function(v){for(var i=0;i<6;i++){var p=irgendwo();if(p[1]>1600&&platzFrei(v,p[0],p[1]))return p}return null},function*(v){v.ding=DING.pastete;v.col=v.gest?BILD.auf:8;v.dk=0;var t=0,s=zw(2,5),ende=zw(9,15);while(t<ende){v.dk=Math.min(3,Math.floor(t/ende*4));v.col=v.gest?Math.floor(t*1.3)%3?BILD.auf:BILD.redet:8;var dt=yield;t+=dt;s-=dt;if(s<0){sag(v,'isst',3000);s=99}if(v.gestoert||!v.soll)return}v.ding=null;yield* tun(v,1.5,STEHT)});
akt('bummelt',12,0,function(v){for(var i=0;i<6;i++){var p=irgendwo();if(p[1]>1600&&platzFrei(v,p[0],p[1]))return p}return null},function*(v){sag(v,'bummelt',3000);yield* tun(v,zw(2,5),[8,10,BILD.zaehlt])});

// ── Ein Besuch von Anfang bis Ende ──
function* dasein(v){while(!v.da&&!v.ohne)yield;while(v.t>0)v.t-=yield;
 if(!v.mitten){while(!torFrei(v))yield;v.x=REIN[0]+v.h%9-4;v.y=REIN[1];setze(v);v.tut='kommt'}
 while(v.soll){if(v.ruf){yield* mitreden(v);v.gestoert=false;continue}var a=waehle(v);if(!a){v.tut='bummelt';yield* tun(v,zw(.6,1.6),STEHT);v.gestoert=false;continue}
  v.tut=a[0].n;v.zeit[a[0].n]=UHR;v.gestoert=false;if(yield* geh(v,a[1][0],a[1][1])){v.ziel=[v.x,v.y];v.gestoert=false;yield* a[0].f(v,a[1])}v.ding=v.b=null;v.ziel=null;v.gestoert=false;v.col=8;yield}
 v.tut='geht';v.ruf=null;austragen(v);if(zf()<.35)sag(v,'geht',2600);for(var i=0;i<30;i++){v.gestoert=false;if(yield* geh(v,RAUS[0]+v.h%17-8,RAUS[1],0,true))break;yield* pauseHeim(1)}v.ende=true}
function* pauseHeim(s){while(s>0)s-=yield}
function torFrei(v){return !gefahr(REIN[0],REIN[1],1.2)&&!LEUTE.some(function(q){return q!==v&&Math.abs(q.x-REIN[0])<30&&q.y>2010})}
// Was als Nächstes? Gewicht, wie lange her, wie voll es dort ist
function waehle(v){var L=[],s=0,i;for(i=0;i<NAMEN.length;i++){var a=AKT[NAMEN[i]],z=v.zeit[a.n];if(z!=null&&UHR-z<a.r)continue;var g=a.g*(z==null?1.6:1);if(a.n!=='gafft'&&a.n!=='redet'&&a.n!=='bummelt'&&LETZT[a.n]!=null&&UHR-LETZT[a.n]<6)g*=.25;L.push([a,g]);s+=g}
 for(var k=0;k<5&&L.length;k++){var w=zf()*s;for(i=0;i<L.length-1;i++){w-=L[i][1];if(w<0)break}var p=L[i][0].wo(v);if(p){LETZT[L[i][0].n]=UHR;return[L[i][0],p]}s-=L[i][1];L.splice(i,1)}return null}

// ── Kleine Dinge in der Hand ── immer im Kasten der Figur (setze) oder in v.b
function handVon(v,c){var h=v.hand&&v.hand[c-11]||[13,-28];return v.dir?[-h[0],h[1]]:h}
var DING={
 moehre:{oben:function(g,X,Y,v){var h=handVon(v,BILD.greift),x=X+Math.round(h[0]),y=Y+Math.round(h[1]),r=v.dir?-1:1;R(g,x-1,y-2,3,3,O);R(g,x+(r>0?0:-4),y-1,5,2,'#d9762a');R(g,x-(r>0?3:-1),y-3,3,2,'#5f8a3a')}},
 karte:{oben:function(g,X,Y,v){var x=X+(v.dir?-17:3),y=Y-36;R(g,x-1,y-1,16,12,O);R(g,x,y,14,10,'#e6dcbc');R(g,x+2,y+2,6,1,'#7a3a22');R(g,x+7,y+4,4,1,'#7a3a22');R(g,x+3,y+7,8,1,'#8a7a58');R(g,x+10,y+1,2,2,'#a8322a')}},
 pastete:{oben:function(g,X,Y,v){var h=handVon(v,v.col>10?v.col:11),x=X+Math.round(h[0])-3,y=Y+Math.round(h[1])-5,n=v.dk|0;if(n>2)return;R(g,x-1,y,9-n*2,6,O);R(g,x,y+1,7-n*2,2,'#e0b060');R(g,x,y+3,7-n*2,2,'#a8702a');R(g,x+1,y+1,1,1,'#7a2a1a')}},
 // Decke mit Krug, Wurst und Brot; dk = was gerade gekaut wird
 decke:{unten:function(g,X,Y){R(g,X-22,Y-3,66,9,O);R(g,X-21,Y-2,64,7,'#b8453a');for(var i=0;i<8;i++){R(g,X-21+i*8,Y-2,4,3,'#e6dcbc');R(g,X-17+i*8,Y+1,4,4,'#e6dcbc')}},
  oben:function(g,X,Y,v){R(g,X+33,Y-11,7,11,O);R(g,X+34,Y-10,5,9,'#a5673a');R(g,X+34,Y-10,1,9,'#c98a58');R(g,X+20,Y-4,11,5,O);R(g,X+21,Y-3,9,3,'#d8a860');R(g,X+22,Y-3,1,1,'#8a5a2a');R(g,X+25,Y-3,1,1,'#8a5a2a');var k=(v.dk|0)&1;R(g,X+9,Y-(k?28:21),7,3,O);R(g,X+10,Y-(k?28:21),5,2,'#8f3a2a');if(k){R(g,X+11,Y-17,1,1,'#d8a860');R(g,X+14,Y-14,1,1,'#d8a860')}}},
 muenze:{oben:function(g,X,Y,v){var u=Math.min(1,(v.dk|0)/14),r=v.dir?-1:1,x=X+r*Math.round(14+u*22),y=Y-Math.round(30+Math.sin(u*Math.PI)*24-u*28);if(u<.95){R(g,x-1,y-1,4,4,O);R(g,x,y,2,2,(v.dk&1)?'#ffe27a':'#d8a83c')}else{R(g,x-5,Y+1,3,1,'#dfe9ec');R(g,x+3,Y+1,3,1,'#dfe9ec');R(g,x-2,Y-4,1,4,'#dfe9ec');R(g,x+2,Y-6,1,5,'#dfe9ec')}}}};

// ══════ Worte ══════
function fuell(s,w){return String(s||'').replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
var GESAGT={};      // derselbe Satz frühestens nach 110 s
function ziehe(k){var A=TX&&TX.spruch[k],s;for(var i=0;A&&i<A.length;i++){s=G0.stapel(SM,k,A,zf);if(GESAGT[s]==null||UHR-GESAGT[s]>110){GESAGT[s]=UHR;return s}}return''}
function still(v){if(v.bl){if(L4.zeige)L4.zeige(v.bl,null);v.bl=null}}
// Höchstens zwei Blasen zugleich, nie über eine andere, nur im Bild. Der Stapel wird erst angefasst, wenn wirklich Platz ist
function darf(v){if(!L4.zeige||KAM.z<.5||v.x<KAM.x0+10||v.x>KAM.x1-10||v.y-70<KAM.y0||v.y>KAM.y1||v.leih||stoert(v))return false;return blasen()<2}
// CG3: Solange Crapulus dicht dabei jemanden piesackt, reden die anderen nicht dazwischen
function stoert(v){var c=root.L4CRAPULUS,l=c&&c.spielt&&c.spielt()&&c.lage();return !!l&&Math.abs(v.x-l.x)<230}
function blasen(){var n=root.L4CRAPULUS&&L4CRAPULUS.redet()?1:0;LEUTE.forEach(function(q){if(q.bl&&UHR<q.blBis)n++;else if(q.bl)q.bl=null});return n}      // CG2: der Bettler zählt mit
function sag(v,k,ms){return darf(v)&&passt(v,TX.spruch[k]?96:0)?sagText(v,ziehe(k),ms):false}
function passt(v,w){var L=root.L4TIPPEN&&L4TIPPEN.blasen?L4TIPPEN.blasen():[],x=v.x,y=v.y-MASS-8;for(var i=0;i<L.length;i++){var r=L[i].rect;if(x+w>r.x&&x-w<r.x+r.w&&y>r.y-3&&y-48<r.y+r.h)return false}return true}
function sagText(v,s,ms,vor){if(!s||!vor&&!darf(v))return false;var w=Math.min(176,s.length*6.4+16)/2+3;if(!vor&&!passt(v,w))return false;still(v);v.bl={x:Math.round(v.x),y:Math.round(v.y-(v.col===9?40:MASS+8))};v.blBis=UHR+ms/1000;v.wort=s;v.wortT=UHR;L4.zeige(v.bl,s,{ms:ms,breit:162,wer:L4.sprecher&&L4.sprecher(v,function(){return{x:v.x,y:v.y-(v.col===9?40:MASS+8)}})});M.blasen++;if(M.log)M.log.push([UHR,s]);return true}

// ══════ Schild an der Straße ══════
var SB=null,SN=-1;function schildNeu(){if(!SB||!TX||SN===GESAMT)return;SN=GESAMT;var g=SB.img.getContext('2d');g.clearRect(0,0,SB.w,SB.h);R(g,8,22,4,26,O);R(g,9,22,2,25,'#6b4a2c');R(g,60,22,4,26,O);R(g,61,22,2,25,'#5a3e24');R(g,0,2,72,25,O);R(g,1,3,70,23,'#7a5632');R(g,1,3,70,1,'#a07a4c');R(g,1,14,70,1,'#5a3e24');R(g,3,5,1,1,'#22150c');R(g,68,23,1,1,'#22150c');
 G0.klein(g,fuell(TX.schild[0],{n:SN}),36,7,'#f0e2b8');G0.klein(g,TX.schild[1],36,18,'#d8a88a');SB._zi=null;SB._zq=null;L4.neuStelle({x:SB.x,y:SB.y,w:SB.w,h:SB.h})}

// ══════ Uhr ══════
function einer(v,dt){var g=null;v.acht-=dt;if(v.acht<=0&&!v.leih&&v.x>0){v.acht=.2;if(!v.flucht){
   if(v.geht){var p=v.ziel,l=p?Math.hypot(p[0]-v.x,p[1]-v.y)||1:1;for(var t=.3;t<1.3&&!g;t+=.3){var vx=(v.x-(v.xa==null?v.x:v.xa))/.2,vy=(v.y-(v.ya==null?v.y:v.ya))/.2,x=v.x+vx*t,y=v.y+vy*t;for(var i=0;i<FREMD.length;i++){var o=FREMD[i],q=o.ruhig?null:o.pos(t);if(!q)continue;var a=(x-q.x)/(o.rx+2),b=(y-q.y)/(o.ry+2);if(a*a+b*b<1){g=o;break}}}
    if(g){if(!gefahr(v.x,v.y,2,0,true)){v.halt=.45;g=null}else v.halt=0}else if((g=gefahr(v.x,v.y,.9,0,true)))v.halt=0}
   else if(v.y<2030){g=gefahr(v.x,v.y,1.8,0,true);if(!g&&verdeckt(v.x,v.y)&&!v.leih)v.gestoert=true}
   // Gerade erst ausgewichen: stehen bleiben statt hin und her, außer es wird wirklich eng
   if(g&&v.ruhT>UHR&&!gefahr(v.x,v.y,.3,0,true)){g=null;if(v.geht)v.halt=.45}
   if(g){v.flucht=weiche(v,g);v.flucht.next()}}v.xa=v.x;v.ya=v.y}
 if(v.flucht){if(v.flucht.next(dt).done){v.flucht=null;v.gestoert=true;v.halt=.7;v.ruhT=UHR+2}}else if(v.lauf.next(dt).done)v.ende=true}
function schritt(dt){if(!M.bereit||!GITTER)return;var t0=jetzt(),i;kamera();UHR+=dt;GT-=dt;if(GT<=0){GT=12;GITTER=raster(L4.gehkarte.wert)}FT-=dt;if(FT<=0){fremde(.2-FT);FT=.2}
 for(i=LEUTE.length-1;i>=0;i--){var v=LEUTE[i];if(v.leih)continue;v.rest+=dt;if(!imBild(v.x,v.y,80)&&v.rest<.22&&v.x>0)continue;var d=v.rest;v.rest=0;while(d>0&&!v.ende){einer(v,Math.min(.1,d));d-=.1}
  if(v.ende){gehtFort(v);continue}if(v.x>0)setze(v)}
 var ms=jetzt()-t0;M.n++;M.schritt+=ms;if(ms>M.schrittMax)M.schrittMax=ms}
var RAF=0,TO=0,LETZTE=0,FRAGE=0;
function planen(ms){if(RAF||TO||PAUSE)return;if(ms==null)RAF=root.requestAnimationFrame(takt);else TO=setTimeout(takt,ms)}
function alleWeg(){LEUTE.slice().forEach(function(v){if(!v.leih)gehtFort(v)});ERST=true;GRUPPE.length=SCHL.length=0;LADE.length=0}
function takt(){RAF=TO=0;if(PAUSE)return;var n=jetzt();if(!L4.laeuft()||!M.bereit){if(LETZTE&&n-LETZTE>4000&&LEUTE.length)alleWeg();return planen(500)}
 if(root.AT3KUNDEN.angehalten&&root.AT3KUNDEN.angehalten()){LETZTE=n;return planen(300)}      // MV3: man ist bei jemandem zu Hause, der Platz steht still
 if(LETZTE&&n-LETZTE>4000)alleWeg();if(n-FRAGE>1000){FRAGE=n;hole_()}
 if(!LEUTE.length){LETZTE=n;return planen(400)}
 // Nah jedes gezeichnete Bild (30 in der Sekunde), weiter weg weniger; steht der Markt nicht im Bild, nur viermal
 kamera();var ab=KAM.y1<1400?250:KAM.z>=1?30:KAM.z>=.6?60:KAM.z>=.45?180:300;if(LETZTE&&n-LETZTE<ab)return ab>200?planen(ab):planen();var dt=LETZTE?Math.min(.4,(n-LETZTE)/1000):0;LETZTE=n;schritt(dt);planen()}

// ══════ Schnittstelle ══════
function von(nr){for(var i=0;i<LEUTE.length;i++)if(LEUTE[i].nr===nr)return LEUTE[i];return null}
function nimm(nr){var v=von(nr);if(v&&v.leih&&v.hergeben)v.hergeben();if(!v||v.leih||!v.da||v.x<0)return null;if(v.lauf['return'])v.lauf['return']();austragen(v);still(v);v.flucht=null;v.geht=false;v.ziel=null;v.leih=true;var f=v.s.f,r=v.s.l.rect;f.bw=34;f.bh=66;f.unten=8;f.x=Math.round(v.x);f.y=f.fy=Math.round(v.y);f.dir=v.dir;f.col=v.col=8;r.x=r.y=-900;r.w=r.h=8;L4.neuZeichnen();return f}
function gib(nr){var v=von(nr);if(!v||!v.leih)return false;var f=v.s.f;v.x=f.x;v.y=f.fy;v.dir=f.dir|0;v.col=8;v.leih=false;v.kk=-1;f.bw=.01;f.bh=WEIT;f.unten=0;v.mitten=true;v.t=0;v.gestoert=false;v.lauf=dasein(v);setze(v);L4.neuZeichnen();return true}
// true = er ist im Bild oder kommt gleich; false = er ist gerade nicht am Markt
function hole(nr){if(von(nr))return true;var e=DA.filter(function(e){return e.nr===nr})[0];if(!e||e.stand!==1)return false;if(WUNSCH.indexOf(nr)<0)WUNSCH.push(nr);if(!FREIE.length){var L=LEUTE.filter(function(v){return !v.leih&&v.soll}).sort(function(a,b){return a.e.an-b.e.an});if(!L.length)return false;L[0].macht=true;L[0].soll=false}FRAGE=0;return true}
function tutText(v){return TX?ziehLage(TX.tut[v.tut],v.nr):''}
function ziehLage(L,n){return L?L[n%L.length]:''}
function karte(v){var G=root.AT3MARKTGAST;if(G&&G.an&&G.an())return G.karte({sw:1,nr:v.nr,k:v.e.ort,pid:v.e.pid,name:v.e.name});return sag(v,'bummelt',3000)}
var HI=[];
var API=root.L4SCHAU={BILD:BILD,leute:function(){return LEUTE.filter(function(v){return v.x>0}).map(function(v){return{nr:v.nr,ort:v.e.ort,pid:v.e.pid,x:v.x,y:v.y,tut:v.leih?'leih':v.tut,figur:v.s.f}})},nimm:nimm,gib:gib,hole:hole,
 // Für die Karte (marktgast.js): wo er steht, was er tut, was er zuletzt sagte
 figur:function(nr){var v=von(nr);return v&&v.x>0?{x:v.x,fy:v.y,st:'schau',ml5:1,sw:1,satz:tutText(v),rede:v.wort&&UHR-v.wortT<20?v.wort:TX?ziehLage(TX.spruch.bummelt,v.nr):''}:null},
 hindernisse:function(){HI.length=0;LEUTE.forEach(function(v){if(v.x>0&&v.y>1400)HI.push({x:v.x,y:v.y,rx:14,ry:6,sw:1})});var c=root.L4CRAPULUS&&L4CRAPULUS.kreis();if(c)HI.push({x:c.x,y:c.y,rx:28,ry:9,sw:1});return HI},
 imWeg:function(x,y,dx,dy){var l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;for(var i=0;i<LEUTE.length;i++){var v=LEUTE[i],a=v.x-x,b=v.y-y;if(a*dx+b*dy<=0)continue;var p=(x+dx*9-v.x)/16,q=(y+dy*6-v.y)/7;if(p*p+q*q<1)return true}return false},
 // CG3: ein Ausgeliehener sagt etwas. Wer v.hergeben setzt (Crapulus), gibt ihn sofort zurück, sobald eine andere Szene denselben braucht
 ruf:function(nr,s,ms){var v=von(nr);return !!v&&KAM.z>=.5&&v.x>KAM.x0+10&&v.x<KAM.x1-10&&v.y-70>KAM.y0&&v.y<KAM.y1&&blasen()<2&&sagText(v,s,ms,true)},
 geo:GEO,blasen:blasen,gesamt:function(){return GESAMT},      // geo und blasen: CG2
 mess:M,texte:function(){return TX},bereit:function(){return M.bereit&&!LAEDT&&!LADE.length&&!FRAGT},
 // Werkzeuge und Tests
 probe:function(k){PROBE=k;alleWeg();FRAGE=0;if(k&&k.kern&&M.bereit)hole_()},pause:function(an){PAUSE=!!an;if(!an){LETZTE=0;planen(0)}},schritt:function(dt){API.frage+=dt;if(API.frage>1){API.frage=0;hole_()}schritt(dt)},frage:1,_leute:LEUTE,_bogen:BOGEN,_gitter:function(){return GITTER},akte:NAMEN,_hoechstens:function(n){HOECH=Math.min(MAXB,n)},_setze:setze};
API.start=root.fetch(BASIS+'../sprache/schaulust-en.json'+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw Error('schaulust-en.json '+r.status);return r.json()}).then(function(j){TX=j;for(var i=0;i<N;i++)BOGEN.push([L4._leinwand(8*W1,HB),L4._leinwand(3*W1,HB),L4._leinwand(6*W2,HB)]);M.bytes=BREIT*HB*4*N;for(i=0;i<N;i++)platzNeu(i);GITTER=raster(L4.gehkarte.wert);
 var c=L4._leinwand(72,48);SB=L4.bild({id:'td10-schild',x:846,y:1976,w:72,h:48,fy:2024,img:c})||L4.bilder().filter(function(b){return b.id==='td10-schild'})[0];L4.gehkarte.setze({x:848,y:2012,w:68,h:12},2);schildNeu();M.bereit=true;planen(300);return true}).catch(function(e){fehler('start')(e);return false});
})(typeof self!=='undefined'?self:this);
