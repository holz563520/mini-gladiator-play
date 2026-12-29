// WAS DIE DATEI TUT: Crapulus Gutrot zieht über den Markt (BETTLER_FAHRPLAN.md, Schritt CG2): self.L4CRAPULUS. Reine Darstellung: bucht nichts, kein Befehl an den Weltkern, nichts im Spielstand.
// · Tag: 7 Uhr aus dem Heu am Stall, bis 19 Uhr Markt, Straße und Karrenplatz (ein Stück gehen, dann eine Marotte), mittags hockt er vor einem Stand, 19 bis 20 Uhr pöbelt er am Straßenrand, nachts schläft er im Heu.
//   Am Tor wird er abgewiesen, in den Hof kommt er nie. Jeder fünfte Tag (Seed und Tag) bleibt ohne ihn, dann steht „Fresh Air“ auf dem Schild am Karrenplatz.
// · Alle weichen ihm aus: kreis() ist sein Dunstkreis (RX × RY Weltpunkte). schaulust.js liest ihn und schickt die Schaulustigen beiseite. Käufer, Karren, Rinder, Händler und Gladiatoren wissen nichts von ihm, darum
//   gibt immer er nach: Ihre Lage wird vorausgerechnet (sammle), aus Richtungen und zwei Geschwindigkeiten wählt er die beste (lenke). Vor einem Käufer am Stand bleibt er nie stehen (verdeckt).
// · Wege: Raster und Suche der Schaulustigen (L4SCHAU.geo), ohne das Tor. Bilder: crapulus-figur.js (CG1a). Dunst und Fliegen sind hier noch Ersatz: Die Bilder aus CG1b (L4CRAPULUSFIG.dunst, fliegen) kommen mit CG4, sobald Thomas sie freigegeben hat.
// · Schnittstelle: lage() → {x, y, tut} oder null · kreis() → {x, y, rx, ry, vx, vy} oder null · flecken() → [] (CG4) · verlauf() → was er zuletzt tat · starte(name) (Folge, Ort oder Szene) · beende() ·
//   szene(name, {wann, ende, ruhe}, ablauf): ablauf(W) ist ein function*, W = {geh, tue, warte, sag, ich}; frühestens alle 40 s eine, nie zweimal dieselbe hintereinander, dieselbe erst nach ruhe Sekunden, ende() läuft auch bei Abbruch (CG3 bis CG6).
// · Leistung: eine Figur, höchstens 8 lose Teile, außerhalb des Bilds vier Schritte je Sekunde und keine Zeichnung. „Bewegung reduzieren“: keine Fliegen, der Dunst steht.
// Notausschalter ?cg=0 und ?cg2=0 (Datei wird nicht geladen). Texte sprache/crapulus-en.json. Werkzeug tools/cg2-markt.cjs, Test tests/at3-cg2.cjs.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,TAG=12000,V=28,EILE=1.75,RX=45,RY=24,SZENE=40;
// ══════ Rechnung (auch Node) ══════
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
// Sein Tag beginnt um 7 Uhr: die Nacht davor gehört noch zum alten
function seinTag(tick){return Math.floor((tick-3500)/TAG)}
function frei(seed,tag){if(tag<1)return false;var b=Math.floor(tag/5);return mix((seed>>>0)+Math.imul(b+1,0x9e3779b9))%5===tag-b*5}
function phase(h){return h<7||h>=20?'schlaf':h>=19?'strasse':h>=12&&h<13?'mittag':'zieht'}
// Orte zum Stehen: [x, y, Blick nach links, Gegend m Markt, s Straße, k Karrenplatz und Stall]
var ORTE=[[122,1656,1,'m'],[300,1660,0,'m'],[446,1664,0,'m'],[524,1652,1,'m'],[212,1654,0,'m'],[968,1650,0,'m'],[1040,1646,1,'m'],[1180,1620,0,'m'],[1400,1622,0,'m'],[1290,1622,1,'m'],
 [868,1660,1,'s'],[722,1706,0,'s'],[852,1822,1,'s'],[704,1824,0,'s'],[856,1950,1,'s'],[700,1950,0,'s'],
 [118,1816,0,'k'],[430,1812,1,'k'],[610,1816,0,'k'],[300,1962,0,'k'],[566,1956,1,'k'],[1104,1828,0,'k'],[1290,1836,1,'k'],[1450,1836,0,'k'],[1010,1968,0,'k'],[1200,1972,1,'k']];
var MITTAG=[[122,1652,1],[300,1656,0],[520,1650,1]],HEU=[1462,1804,1],TOR=[852,1434,1],STRASSE=[[868,1660,1],[722,1706,0],[852,1822,1],[704,1824,0]],REIN=[806,2040],RAUS=[738,2040];
var GEO={V:V,RX:RX,RY:RY,frei:frei,seinTag:seinTag,phase:phase,ORTE:ORTE,MITTAG:MITTAG,HEU:HEU,TOR:TOR,STRASSE:STRASSE};
if(NODE){module.exports=GEO;return}

// ══════ Hauptkern ══════
var L4=root.L4,D=root.document;if(!L4||!D||/[?&]cg2?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VQ=(SKRIPT.match(/\?[^#]*/)||[''])[0];
var KF=null,N=null,TX=null,FIG=null,PROBE=null,SEED=function(){return 0},PAUSE=false,UHR=0,GITTER=null,GT=0,SM={},SZ={},PROT=[],BEREIT=false,GEHOLT=null;
var M={fehler:'',n:0,ms:0,max:0,bild:0,bildMax:0,bilder:0,weicht:0,wartet:0,blasen:0,wege:0,aufgegeben:0,szenen:0};
// Er selbst: f/ft/r = Folge, Sekunde darin, Runden · weg = gelaufene Weltpunkte · vx, vy = Tempo für kreis()
var C={an:false,x:-9000,y:-9000,li:0,f:'stehen',ft:0,r:1,weg:0,vx:0,vy:0,um:0,tut:'',ziel:null,k:-1,eng:-1},LAUF=null,WUNSCH=null,ZEIT={},LMAR='',LSZ=-99,LSZN='',LTOR=-1;
var STILL=root.matchMedia?root.matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
var jetzt=function(){return root.performance.now()},zn=(Math.random()*1e6)|1;function zf(){zn=(zn*16807)%2147483647;return zn/2147483647}      // nur Darstellung, kein Spielzufall
function zw(a,b){return a+(b-a)*zf()}
function kern(){if(PROBE)return PROBE.zustand?PROBE:null;var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.zustand?k:null}
function tick(){var k=kern();return k?k.zustand.tick|0:0}
function stunde(){return tick()%TAG/500}
function heuteFrei(){return frei(SEED()>>>0,seinTag(tick()))}
function fehler(e){M.fehler=String(e&&e.stack||e).slice(0,300);if(root.console)console.warn('CG2:',e)}
var KAM={x0:0,x1:0,y0:0,y1:0,z:1};function kamera(){var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;KAM.x0=c.x-w;KAM.x1=c.x+w;KAM.y0=c.y-h;KAM.y1=c.y+h;KAM.z=c.z}
function imBild(x,y){return x>KAM.x0-60&&x<KAM.x1+60&&y>KAM.y0-10&&y-110<KAM.y1}
function merke(t){C.tut=t;PROT.push({t:+UHR.toFixed(1),h:+stunde().toFixed(2),tut:t,x:Math.round(C.x),y:Math.round(C.y)});if(PROT.length>400)PROT.shift()}

// ── Wer hat Vorrang? ── zehn Lagen voraus, wie in schaulust.js aus denselben Quellen
var OPFER={};      // CG3: wen er gerade selbst ausgeliehen hat, vor dem weicht er nicht zurück
var HIN=[],STAND={},HT=0,ALT=new Map(),VOR=[0,.35,.8,1.3,1.9,2.6,3.4],WERT=[14,12,9,6,4,2.5,1.5];
function dazu(rx,ry,pos,g){var h={rx:rx,ry:ry,g:g||1,x:[],y:[]};for(var i=0;i<VOR.length;i++){var p=null;try{p=pos(VOR[i])}catch(e){}h.x.push(p?p.x:-9999);h.y.push(p?p.y:-9999)}if(Math.min.apply(null,h.x.map(function(x,i){return Math.abs(x-C.x)+Math.abs(h.y[i]-C.y)}))<330)HIN.push(h)}
function sammle(dt){HIN.length=0;var K=root.AT3KUNDEN,A=[],nah=new Map(),F=L4.figuren(),i;try{A=K&&K.andere?K.andere(null):root.L4KARREN?L4KARREN.andere():[]}catch(e){}
 // CG3: Wer für einen Karren hält, sagt weiter „ich gehe“. Stand er schon beim letzten Mal genau hier, gilt er als stehend
 var hier={};A.forEach(function(o){var p=null;try{p=o.pos(0)}catch(e){}var k=p&&p.x.toFixed(1)+','+p.y.toFixed(1);if(k)hier[k]=1;dazu(o.rx||17,o.ry||8,k&&STAND[k]?function(){return p}:o.pos)});if(dt>0)STAND=hier;
 for(i=0;i<F.length;i++){var f=F[i];if(f.cg_===undefined)f.cg_=/^cg-|^td10-|^td3-|^wk5-|^ml5-|^sf8-|^mv11-|licht|schein|tuch|teile|tipp/.test(f.id);if(f.cg_||f.fy<1240||f.x<20||f.x>1580)continue;
  var a=ALT.get(f.id),vx=0,vy=0;if(a&&dt>0){vx=(f.x-a[0])/dt;vy=(f.fy-a[1])/dt;if(Math.abs(vx)+Math.abs(vy)>240)vx=vy=0}nah.set(f.id,[f.x,f.fy]);if(!vx&&!vy&&zu(f.x,f.fy))continue;
  (function(f,vx,vy){var br=f.bw>48?Math.min(60,f.bw*.75):16;dazu(br,br>16?12:7,function(t){return{x:f.x+vx*t,y:f.fy+vy*t}})})(f,vx,vy)}
 ALT=nah;
 // Käufer am Stand (und die, die gleich dort stehen): der Platz vor ihnen bleibt frei
 (K&&K.leute?K.leute():[]).forEach(function(q){if(q.fig&&(q.st==='schaut'||q.st==='zahlt'))dazu(26,22,function(){return{x:q.x,y:q.fy+28}},.8)});
 // Wer gerade in einer Szene steckt (ausgeliehen), wird nicht gestört
 N._leute.forEach(function(v){if(OPFER[v.nr])return;if(v.leih)dazu(40,18,function(){return{x:v.s.f.x,y:v.s.f.fy}},.8);else if(UHR<C.eng&&v.x>0&&Math.abs(v.x-C.x)<70&&Math.abs(v.y-C.y)<30)dazu(10,5,function(){return{x:v.x,y:v.y}},.9)})}      // kommt jemand nicht weg, geht er um ihn herum
function eng(x,y,j){for(var i=0,m=0;i<HIN.length;i++){var h=HIN[i],a=(x-h.x[j])/(h.rx+23),b=(y-h.y[j])/(h.ry+8),r=a*a+b*b;if(r<1)m=Math.max(m,(1-r*.8)*h.g)}return m}
// Wie schlecht ist es, von hier mit (vx, vy) loszugehen? Nach bis Sekunden (nächste Ecke des Wegs, sonst 1,6 s) darf er stehen bleiben
function last(vx,vy,bis){for(var j=0,s=0;j<VOR.length;j++){var t=Math.min(VOR[j],bis||1.6),x=C.x+vx*t,y=C.y+vy*t;if((vx||vy)&&j&&!bis&&t<1&&zu(x,y))return 90;s+=eng(x,y,j)*WERT[j]}return s}
// Schaulustige gehen ihm selbst aus dem Weg. Solange noch jemand direkt vor ihm steht, wartet er
function koerper(x,y){for(var L=N._leute,i=0;i<L.length;i++){var v=L[i];if(v.x<0)continue;var e=OPFER[v.nr]?.8:1,a=(x-v.x)/23/e,b=(y-v.y)/8/e;if(a*a+b*b<1){var c=(C.x-v.x)/23/e,d=(C.y-v.y)/8/e;if(a*a+b*b<c*c+d*d)return true}}return false}
var WAHL={t:-1,a:0,v:0,w:null,ab:false};
// Richtung w (Bogenmaß) oder null = stehen bleiben. → {a, v}, v = 0: stehen
function lenke(w,l){if(UHR<WAHL.t&&(WAHL.w===null)===(w===null))return WAHL;var steh=last(0,0),b={a:w||0,v:0,ab:false},g=steh+(w===null?0:.7),i,k;
 if(w!==null){k=last(Math.cos(w)*V,Math.sin(w)*V,Math.max(.1,Math.min(1.6,l/V)));if(k<.4){WAHL={t:UHR+.1,a:w,v:V,w:w,ab:false};return WAHL}if(k+.2<g){g=k+.2;b={a:w,v:V,ab:false}}}
 if(g>.4)for(i=0;i<16;i++){var a=i/16*Math.PI*2,um=w===null?0:Math.abs(Math.atan2(Math.sin(a-w),Math.cos(a-w)))*.35,hin=WAHL.ab&&Math.cos(a-WAHL.a)>.9?-.5:0;for(var e=0;e<2;e++){var v=e?V*EILE:V;k=last(Math.cos(a)*v,Math.sin(a)*v)+um+.8+e*.4+hin;if(k<g){g=k;b={a:a,v:v,ab:true}}}}
 WAHL={t:UHR+(b.v?.25:.15),a:b.a,v:b.v,w:w,ab:b.ab,last:steh};if(b.ab)M.weicht++;return WAHL}

// ── Laufen ──
function zu(x,y){return !GITTER||N.geo.zu(GITTER,x,y)}
function gitter(){var d=N.geo.raster(L4.gehkarte.wert);for(var y=1232;y<1408;y+=16)for(var x=8;x<1600;x+=16)d[(y-1232)/16*100+(x>>4)]=1;for(y=1888;y<1952;y+=16)for(x=872;x<1352;x+=16)d[(y-1232)/16*100+(x>>4)]=1;return d}      // Kein Hof, kein Tor, nicht zwischen die angebundenen Rinder
// Kundenspuren kosten mehr: lieber hinter der Menge herum
var MEHR=null;function weg(x,y){if(!MEHR){MEHR=new Float32Array(5100);for(var j=0;j<51;j++)for(var i=0;i<100;i++){var X=i*16+8,Y=1240+j*16;MEHR[j*100+i]=Y<1628&&Y>1500&&(X<760||X>860)?3:X>736&&X<832&&Y>1600?1.2:0}}M.wege++;
 // Wer steht (angebundene Rinder, wartende Kunden, Knechte mit ihrem Karren), um den führt der Weg gleich herum
 var d=new Uint8Array(GITTER),was=false,c=(Math.floor(C.y/16)-77)*100+Math.floor(C.x/16);HIN.forEach(function(h){if(Math.abs(h.x[0]-h.x[6])+Math.abs(h.y[0]-h.y[6])>3)return;var a=h.rx+22,b=h.ry+9;for(var j=Math.floor((h.y[0]-b-1232)/16);j<=(h.y[0]+b-1232)/16;j++)for(var i=Math.floor((h.x[0]-a)/16);i<=(h.x[0]+a)/16;i++){if(j<0||j>50||i<0||i>99)continue;var u=(i*16+8-h.x[0])/a,v=(j*16+1240-h.y[0])/b;if(u*u+v*v<1&&j*100+i!==c){d[j*100+i]=1;was=true}}});
 return was&&N.geo.weg(d,C.x,C.y,x,y,MEHR,7)||N.geo.weg(GITTER,C.x,C.y,x,y,MEHR,7)}
function schritt1(a,v,dt){var s=v*dt,nx=C.x+Math.cos(a)*s,ny=C.y+Math.sin(a)*s;
 // An einer Ecke entlangrutschen statt davor zu stehen
 if(zu(nx,ny)&&!zu(C.x,C.y)){var sx=C.x+(Math.cos(a)<0?-s:s),sy=C.y+(Math.sin(a)<0?-s:s);if(Math.abs(Math.cos(a))>.08&&!zu(sx,C.y)){nx=sx;ny=C.y}else if(Math.abs(Math.sin(a))>.08&&!zu(C.x,sy)){nx=C.x;ny=sy}else return false}
 if(koerper(nx,ny))return false;C.vx=Math.cos(a)*v;C.vy=Math.sin(a)*v;C.x=nx;C.y=ny;C.weg+=s;
 var l=Math.cos(a)<0?1:0;if(Math.abs(Math.cos(a))<.25||l===C.li)C.um=0;else if((C.um+=s)>5){C.li=l;C.um=0}if(C.f!=='gehen'){C.f='gehen';C.ft=0}return true}
function halt(){C.vx=C.vy=0;if(C.f==='gehen'){C.f='stehen';C.ft=0}}
function* geh(X,Y){var P=weg(X,Y),i=0,steht=0,vers=0,ab=false;if(!P)return false;C.ziel=[X,Y];
 while(i<P.length){var dt=yield,p=P[i],dx=p[0]-C.x,dy=p[1]-C.y,l=Math.hypot(dx,dy);if(l<2){i++;continue}
  if(ab&&!WAHL.ab){ab=false;if(i<P.length&&!N.geo.sicht(GITTER,C.x,C.y,p[0],p[1])){P=weg(X,Y);i=0;if(!P)break;continue}}
  var w=lenke(Math.atan2(dy,dx),l);if(w.ab)ab=true;
  if(!w.v||!schritt1(w.v&&!w.ab?Math.atan2(dy,dx):w.a,w.ab?w.v:Math.min(w.v,l/dt),dt)){halt();WAHL.t=Math.min(WAHL.t,UHR);steht+=dt;M.wartet+=dt;if(steht>1.6){steht=0;C.eng=UHR+4;sammle(0);if(++vers>7){M.aufgegeben++;C.ziel=null;return false}P=weg(X,Y);i=0;if(!P)break}}else steht=Math.max(0,steht-dt*.3)}
 C.ziel=null;halt();return !!P}
// Er steht im Weg: beiseite, bis es ein paar Sekunden frei bleibt
function* weiche(){var t=0,ruhe=0;still();while(t<9&&ruhe<.5){var dt=yield,w=lenke(null);t+=dt;if(w.v){ruhe=0;if(!schritt1(w.a,w.v,dt)){halt();WAHL.t=0}}else{ruhe+=dt;halt()}}halt()}
var BT=0,BL=0;function bedroht(){if(UHR>=BT){BT=UHR+.2;BL=last(0,0)}return BL>1.2}
// Eine Folge spielen. false = unterbrochen (dann ist er schon beiseite gegangen)
function* tue(f,runden,k,ms){var q=KF.folge(f),t=0,e;if(!q)return true;C.f=f;C.ft=0;C.r=runden||1;C.vx=C.vy=0;e=KF.dauer(f,C.r);var sagt=k?Math.min(1.2,e*.3):1e9;
 while(t<e){var dt=yield;t+=dt;C.ft=t;if(t>=sagt){sagt=1e9;sag(k,ms)}if(bedroht()){yield* weiche();return false}}C.f='stehen';C.ft=0;return true}
function* warte(s){while(s>0){s-=yield;if(bedroht()){yield* weiche();return false}}return true}

// ── Worte ── zwei Blasen zugleich ist die Grenze der Schaulustigen, er zählt mit
var BLA=null,BLBIS=0,LBL=-99,GESAGT={},ICH={};
function still(){if(BLA&&L4.zeige)L4.zeige(BLA,null);BLA=null;BLBIS=0}
function kopf(){return{x:C.x+(C.li?-6:6),y:C.y-(C.f==='schlafen'?62:82)}}
function ziehe(k){var A=TX.spruch[k];for(var i=0;A&&i<A.length;i++){var s=root.L4MARKT.stapel(SM,k,A,zf);if(GESAGT[s]==null||UHR-GESAGT[s]>110){GESAGT[s]=UHR;return s}}return''}
function sag(k,ms,gleich){if(!L4.zeige||KAM.z<.5||C.x<KAM.x0+10||C.x>KAM.x1-10||C.y-90<KAM.y0||C.y>KAM.y1||!gleich&&(UHR-LBL<7||N.blasen()>1))return false;var s=ziehe(k);if(!s)return false;still();var p=kopf();BLA={x:Math.round(p.x),y:Math.round(p.y)};LBL=UHR;BLBIS=UHR+(ms||3200)/1000;M.blasen++;
 L4.zeige(BLA,s,{ms:ms||3200,breit:162,wer:L4.sprecher&&L4.sprecher(ICH,kopf)});return s}
function torStimme(){if(imBild(800,1340)&&KAM.z>=.5&&N.blasen()<2&&L4.zeige)L4.zeige({x:800,y:1312},ziehe('tor.wache'),{ms:3400,breit:162})}

// ══════ Sein Tag ══════
function platzFrei(x,y){return !zu(x,y)&&Math.hypot(x-C.x,y-C.y)>=60&&ruhig(x,y)}
function ruhig(x,y){var ax=C.x,ay=C.y,H=HIN,g;C.x=x;C.y=y;HIN=[];sammle(0);g=last(0,0);C.x=ax;C.y=ay;HIN=H;return g<.3}
function waehle(L,gegend){var A=L.filter(function(p){return !gegend||p[3]===gegend}).map(function(p){var k=p[0]+','+p[1];return[p,(ZEIT[k]==null?-500:ZEIT[k])+zf()*90+Math.hypot(p[0]-C.x,p[1]-C.y)*.16]}).sort(function(a,b){return a[1]-b[1]});
 for(var i=0;i<A.length;i++)if(platzFrei(A[i][0][0],A[i][0][1])){ZEIT[A[i][0][0]+','+A[i][0][1]]=UHR;return A[i][0]}return null}
function marotte(){var A=KF.marotten().filter(function(m){return m!==LMAR}).map(function(m){return[m,(ZEIT[m]==null?-900:ZEIT[m])+zf()*60]}).sort(function(a,b){return a[1]-b[1]});LMAR=A[0][0];ZEIT[LMAR]=UHR;return LMAR}
function stehen(){return tue('stehen',1+Math.floor(zf()*1.6))}
var NEU=false;      // ganz neu im Bild (geladen, zurück von unter Tage): er ist einfach schon da
function setzHin(p){C.x=p[0];C.y=p[1];C.li=p[2]|0;C.an=true;C.f='stehen';C.ft=0}
function* schlafe(){if(Math.hypot(C.x-HEU[0],C.y-HEU[1])>3){merke('heim');var ok=false;for(var i=0;i<6&&!ok;i++){ok=yield* geh(HEU[0],HEU[1]);if(phase(stunde())!=='schlaf')return}
   if(!ok&&!imBild(C.x,C.y)&&!imBild(HEU[0],HEU[1]))setzHin(HEU);else if(!ok){yield* warte(2);return}}
 C.li=HEU[2];merke('schlaf');if(!NEU)yield* tue('stehen',1,'gutnacht');NEU=false;var q=KF.folge('schlafen'),a=4,t=0,h=q.halt,n;C.f='schlafen';
 // Schläft, bis der Tag kommt: hinsetzen, dann wiederholt sich der ruhige Teil. Muss er Platz machen, geht er beiseite und legt sich danach wieder hin
 try{while(phase(stunde())==='schlaf'&&!heuteFrei()){n=Math.floor(t*q.fps);C.k=n<h[0]?n:h[0]+(n-h[0])%(h[1]-h[0]+1);var dt=yield;t+=dt;if((a-=dt)<0){a=zw(14,24);sag('schlaf',2800)}if(bedroht()){C.k=-1;yield* weiche();return}}
  for(t=h[0]/q.fps;t>0;t-=yield)C.k=Math.max(0,Math.ceil(t*q.fps)-1)}finally{C.k=-1}C.f='stehen';C.ft=0;
 if(phase(stunde())==='zieht'){merke('wach');kraehenAuf();yield* tue('riechen',1,'wach');yield* tue('kratzen',1)}}
// Um sieben fliegen die Krähen auf: ausleihen und gleich zurückgeben, dann suchen sie sich einen neuen Platz
function kraehenAuf(){var ML=root.L4MARKTLEBEN;if(!ML||!ML.leih||!imBild(C.x,C.y))return;try{ML.leih({n:'cg-kraehen',braucht:['kraehe'],f:function*(S,h){h.kraehe();h.kraehe();yield .1}})}catch(e){fehler(e)}}
function* mittag(){var p=waehle(MITTAG);if(!p){yield* zieht();return}merke('mittag');if(!(yield* geh(p[0],p[1])))return;C.li=p[2];
 yield* tue('schnuppern',2,'mittag',3600);while(phase(stunde())==='mittag'){merke('mittag');if(!(yield* tue('bart',1,zf()<.4?'bart':null)))return;if(!(yield* tue('stehen',1)))return;if(!(yield* tue(zf()<.5?'betteln':'schnuppern',2,zf()<.6?'mittag':null)))return;if(!(yield* tue('zaehlen',1)))return}}
function* tor(){LTOR=seinTag(tick());merke('tor');if(!(yield* geh(TOR[0],TOR[1])))return;yield* tue('stehen',1);if(!(yield* tue('betteln',2,'tor')))return;torStimme();if(!(yield* tue('stehen',2)))return;yield* tue('drohen',1,'tor.danach')}
function* strasse(){var p=waehle(STRASSE);if(!p){yield* warte(1);return}merke('strasse');if(!(yield* geh(p[0],p[1])))return;C.li=p[2];for(var i=0;i<2;i++){if(!(yield* tue(['betteln','drohen','lachen'][Math.floor(zf()*3)],i?1:2,'strasse')))return;if(!(yield* tue('stehen',1)))return}}
var GEGEND=['m','s','m','k'],GI=0;
function* zieht(){var p=waehle(ORTE,GEGEND[GI++%4])||waehle(ORTE);if(!p){merke('wartet');yield* warte(1.5);return}merke('zieht');if(zf()<.35)sag('gehen',2800);if(!(yield* geh(p[0],p[1])))return;C.li=p[2];
 if(!(yield* stehen()))return;var m=marotte();merke(m);if(!(yield* tue(m,1,zf()<.75?m:null)))return;if(!(yield* stehen()))return;
 if(zf()<.5){var g=['schnuppern','lachen','betteln'][Math.floor(zf()*3)];merke(g);if(!(yield* tue(g,2,zf()<.6?g:null)))return}
 if(zf()<.45){m=marotte();merke(m);if(yield* tue(m,1,zf()<.5?m:null))yield* stehen()}}
// Frei: er trollt sich die Straße hinunter und ist fort. Zurück kommt er denselben Weg herauf
function* fort(){merke('fort');sag('fort',3000);for(var i=0;i<20;i++){if(yield* geh(RAUS[0],RAUS[1]))break;if(!imBild(C.x,C.y))break}still();parke()}
function parke(){C.an=false;C.x=C.y=-9000;C.vx=C.vy=0;zeige()}
function* herein(){for(;;){C.x=REIN[0];C.y=REIN[1];sammle(0);if(last(0,0)<.3&&!koerper(REIN[0],REIN[1]-1))break;C.x=C.y=-9000;yield}C.an=true;C.li=1;C.f='stehen';merke('kommt')}
function einstieg(){var h=phase(stunde());if(heuteFrei())return;if(h==='schlaf'){NEU=true;return setzHin(HEU)}C.x=-9000;C.y=-9000;var p=waehle(h==='mittag'?MITTAG:h==='strasse'?STRASSE:ORTE);if(p)setzHin(p)}
var ERST=true;
function* tag(){for(;;){yield;if(ERST){ERST=false;einstieg()}
  if(heuteFrei()){if(C.an)yield* fort();else yield;continue}
  if(!C.an){yield* herein();continue}
  if(WUNSCH){var w=WUNSCH;WUNSCH=null;yield* wunsch(w);continue}
  var s=naechsteSzene();if(s){yield* spiele(s);continue}
  var p=phase(stunde());if(p==='schlaf')yield* schlafe();else if(p==='mittag')yield* mittag();else if(p==='strasse')yield* strasse();
  else if(LTOR!==seinTag(tick())&&stunde()>14)yield* tor();else yield* zieht()}}
// ── Szenen (CG3 bis CG6 hängen sich ein) ──
function naechsteSzene(){if(UHR-LSZ<SZENE||phase(stunde())==='schlaf')return null;var A=Object.keys(SZ).filter(function(n){if(n===LSZN||SZ[n].t!=null&&UHR-SZ[n].t<(SZ[n].ruhe||0))return false;try{return !SZ[n].wann||SZ[n].wann(ICHW)}catch(e){fehler(e);return false}});if(!A.length)return null;A.sort(function(a,b){return(SZ[a].t==null?-1e6+zf():SZ[a].t)-(SZ[b].t==null?-1e6+zf():SZ[b].t)});return A[Math.floor(zf()*Math.min(3,A.length))]}
var SPIELT='',ABGEB=false;function* spiele(n){var s=SZ[n];SPIELT=n;ABGEB=false;LSZ=UHR;LSZN=n;s.t=UHR;M.szenen++;merke('szene:'+n);try{yield* s.f(ICHW)}catch(e){fehler(e)}finally{if(s.ende)try{s.ende()}catch(e){fehler(e)}LSZ=UHR-(ABGEB?SZENE-14:0);SPIELT=''}}
var ICHW={geh:geh,tue:tue,warte:warte,sag:sag,ich:C,bedroht:bedroht,zufall:zf,
 // CG3: Ausgeliehene (nr → 1), Sperrfläche, Platz zum Stehen für ihn, Gefahr für jemand anderen an (x, y) in den nächsten 1,3 s, Uhr, Ausschnitt, sofort still
 opfer:OPFER,zu:zu,frei:platzFrei,ruhig:ruhig,gefahr:function(x,y){for(var i=0;i<HIN.length;i++)for(var j=0;j<4;j++){var h=HIN[i],a=(x-h.x[j])/(h.rx+6),b=(y-h.y[j])/(h.ry+4);if(a*a+b*b<1)return true}return false},uhr:function(){return UHR},imBild:imBild,still:still,sammle:function(){sammle(0)},gitter:function(){return GITTER}};
function* wunsch(n){if(SZ[n])return yield* spiele(n);if(n==='tor')return yield* tor();if(n==='mittag'||n==='strasse')return yield* (n==='mittag'?mittag:strasse)();merke(n);yield* tue(n,2,TX.spruch[n]?n:null)}

// ══════ Zeichnen ══════ Bildpunkte: 2 je Weltpunkt
function bildNr(){if(C.k>=0)return C.k;if(C.f==='gehen'){var q=KF.folge('gehen');return Math.floor(C.weg*2/KF.schritt())%q.b.length}return KF.nummer(C.f,C.ft,C.r)}
// Drei Schwaden in vier Tönen, je Punkt 2 × 2 wie die Figur, am Rand ausgefranst
var WOLKE=null;function wolken(){var F=['#a9bf4c','#8fa63a','#768c30','#c3d272'],hs=function(a,b){var x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};WOLKE=[[23,13],[18,11],[14,9]].map(function(m,n){var c=L4._leinwand(m[0]*2,m[1]*2),g=c.getContext('2d');
  for(var y=0;y<m[1];y++)for(var x=0;x<m[0];x++){var a=(x+.5)/m[0]*2-1,b=(y+.5)/m[1]*2-1,q=Math.hypot(a*(1+.25*Math.sin(b*4+n)),b*(1+.2*Math.sin(a*5+n*2)));if(q>.62+hs(x+n*31,y)*.38)continue;g.fillStyle=b<-.3&&hs(x,y+n)>.35?F[3]:b>.4?F[2]:F[hs(x>>1,(y>>1)+n*7)>.5?0:1];g.fillRect(x*2,y*2,2,2)}return c})}
function schwade(g,t,i){var u=(t*.17+i*.27)%1,q=WOLKE[(i*2+(u>.6?1:0))%3],h=C.f==='schlafen'?150:190,x=((i*41)%64)-32-(C.li?-10:10)+Math.sin(t*.9+i*2.1)*(6+u*10),y=-26-u*h;g.globalAlpha=Math.ceil(Math.min(1,u*5,(1-u)*2.2)*4)/4*.62;g.drawImage(q,Math.round(x/2)*2-(q.width>>1),Math.round(y/2)*2)}
// vorn = über der Figur (die Fliegen), sonst dahinter (vier Schwaden in einer kleinen Fläche, zehnmal je Sekunde neu)
var DU=null;
function dunst(g,t,vorn){if(!WOLKE)wolken();var ruht=STILL.matches,i;if(ruht)t=1.3;if(!vorn){var k=Math.floor(t*10);if(!DU){DU=L4._leinwand(150,236);DU.g=DU.getContext('2d')}if(k!==DU.k){DU.k=k;DU.g.setTransform(1,0,0,1,0,0);DU.g.clearRect(0,0,150,236);DU.g.translate(74,234);for(i=0;i<4;i++)schwade(DU.g,k/10,i);DU.g.globalAlpha=1}g.drawImage(DU,-74,-234)}
 if(vorn&&!ruht)for(i=0;i<3;i++){var a=t*(2.6+i*.7)+i*2,o=C.f==='schlafen'?-100:-140,fx=Math.round(((C.li?-1:1)*8+Math.sin(a)*(26+i*8)+Math.sin(t*7+i)*5)/2)*2,fy=Math.round((o*(i===1?.45:1.08)+Math.cos(a*1.3)*13+Math.cos(t*9+i)*4)/2)*2;g.fillStyle='#17120e';g.fillRect(fx,fy,4,2);g.fillStyle=Math.floor(t*22+i)%2?'#cfd6c8':'#7d8478';g.fillRect(fx,fy-2,2,2)}}
var SCH={};function schatten(g,w){var c=SCH[w];if(!c){c=SCH[w]=L4._leinwand(2*w+8,20);KF.schatten(c.getContext('2d'),w+4,8,w)}g.drawImage(c,-w-4,-8)}      // einmal vorgezeichnet
// Der Gang liegt fertig in acht kleinen Bildern (knapp 1 MB), sonst schriebe crapulus-figur.js achtmal je Sekunde ein neues Bild
var GANG=[];function gangbild(g,k){var b=KF.kasten('gehen',k),c=GANG[k];if(!c){c=GANG[k]=L4._leinwand(b[2],b[3]);KF.male(c.getContext('2d'),'gehen',k,b[4],b[5])}if(C.li){g.save();g.scale(-1,1);g.drawImage(c,-b[4],-b[5]);g.restore()}else g.drawImage(c,-b[4],-b[5])}
function male(g){if(!C.an)return;var a=jetzt();g.save();g.imageSmoothingEnabled=false;g.translate(Math.round(C.x*2)/2,Math.round(C.y*2)/2);g.scale(.5,.5);
 try{schatten(g,C.f==='schlafen'?60:44);dunst(g,UHR);if(C.f==='gehen')gangbild(g,bildNr());else KF.male(g,C.f,bildNr(),0,0,C.li);dunst(g,UHR,true)}catch(e){fehler(e)}g.restore();var ms=jetzt()-a;M.bild+=ms;M.bilder++;if(ms>M.bildMax)M.bildMax=ms}
function zeige(){if(!FIG)return;FIG.x=Math.round(C.x*2)/2;FIG.y=FIG.fy=Math.round(C.y*2)/2}

// ══════ Antippen: Tafel und Antwort ══════
var KARTE=0;function el(){return D.querySelector('#ludus4 .l4karte')}
function tutText(){var t=TX.tut[C.tut]||TX.tut.zieht;return t}
function tippen(){if(!C.an)return;var s=C.f==='schlafen'?sag('schlaf',3000,true):sag('antippen',3400,true),e=el();if(!e)return;e.innerHTML='<button class="l4zu" aria-label="Close">×</button><b></b><br><span class="leise"></span><p class="cg2t"></p>';e.querySelector('b').textContent=TX.tafel[0];e.querySelector('.leise').textContent=TX.tafel[1];e.querySelector('.cg2t').textContent=tutText();
 if(!s){var p=D.createElement('p');p.textContent=ziehe('antippen')||TX.spruch.antippen[0];e.appendChild(p)}e.hidden=false;e.dataset.id='cg2';KARTE=1;e.querySelector('.l4zu').onclick=karteZu}
function karteZu(){var e=el();KARTE=0;if(e&&e.dataset.id==='cg2'){e.hidden=true;e.dataset.id=''}}
function karteNeu(){if(!KARTE)return;var e=el();if(!e||e.hidden||e.dataset.id!=='cg2'){KARTE=0;return}var p=e.querySelector('.cg2t'),t=tutText();if(p.textContent!==t)p.textContent=t}

// ══════ Schild am Karrenplatz ══════
var SB=null,SN='';function schild(){if(!SB)return;var f=heuteFrei(),s=f?'frei':'da';if(s===SN)return;SN=s;var L=TX.schild[s],K=root.L4MARKT.klein,g=SB.img.getContext('2d'),R=function(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)},O='#22150c';g.clearRect(0,0,SB.w,SB.h);
 R(6,24,4,24,O);R(7,24,2,23,'#6b4a2c');R(48,24,4,24,O);R(49,24,2,23,'#5a3e24');R(0,1,58,24,O);R(1,2,56,22,'#7a5632');R(1,2,56,1,'#a07a4c');R(1,12,56,1,'#5a3e24');R(9,16,9,1,'#8c6740');R(36,20,14,1,'#684626');R(2,3,1,1,O);R(55,3,1,1,O);R(2,22,1,1,O);R(55,22,1,1,O);
 K(g,L[0],29,5,'#f0e2b8');K(g,L[1],29,16,f?'#c4dc8a':'#e8a08a');R(12,27,34,11,O);R(13,28,32,9,'#e8dcb8');R(13,36,32,1,'#b8a880');K(g,L[2],29,30,'#7a2a1a');R(13,40,2,6,'#7c9434');R(15,43,1,3,'#5a7024');
 SB._zi=null;SB._zq=null;L4.neuStelle({x:SB.x,y:SB.y,w:SB.w,h:SB.h})}

// ══════ Uhr ══════
function schritt(dt){if(!BEREIT||!N.mess.bereit||!kern())return;var t0=jetzt();kamera();while(dt>1e-6){var d=Math.min(.1,dt);dt-=d;UHR+=d;GT-=d;if(GT<=0||!GITTER){GT=12;GITTER=gitter();schild()}HT-=d;if(HT<=0){if(C.an)sammle(.2-HT);HT=.2}
  if(C.f!=='schlafen'&&C.f==='stehen')C.ft+=d;if(!LAUF){LAUF=tag();LAUF.next()}try{LAUF.next(d)}catch(e){fehler(e);LAUF=null;C.f='stehen'}}
 if(BLA&&UHR>BLBIS)BLA=null;zeige();karteNeu();var ms=jetzt()-t0;M.n++;M.ms+=ms;if(ms>M.max)M.max=ms}
var LETZTE=0,RAF=0,TO=0;function planen(ms){if(RAF||TO||PAUSE)return;if(ms==null)RAF=root.requestAnimationFrame(takt);else TO=root.setTimeout(takt,ms)}
function neuAnfang(){if(LAUF&&LAUF['return'])LAUF['return']();LAUF=null;still();ERST=true;C.an=false;C.x=C.y=-9000;C.f='stehen';SN='';GT=0}
function takt(){RAF=TO=0;if(PAUSE)return;var n=jetzt();if(!L4.laeuft()||!BEREIT||!kern()||!N.mess.bereit)return planen(500);if(root.AT3KUNDEN&&AT3KUNDEN.angehalten&&AT3KUNDEN.angehalten()){LETZTE=n;return planen(300)}
 if(LETZTE&&n-LETZTE>4000){neuAnfang();LETZTE=n}kamera();if(!C.an&&LAUF){schritt(Math.min(.5,LETZTE?(n-LETZTE)/1000:.1));LETZTE=n;return planen(500)}
 var ab=!imBild(C.x,C.y)?250:KAM.z>=1?30:KAM.z>=.6?60:180;if(LETZTE&&n-LETZTE<ab)return ab>200?planen(ab):planen();var dt=LETZTE?Math.min(.5,(n-LETZTE)/1000):.03;LETZTE=n;schritt(dt);planen()}

root.L4CRAPULUS={geo:GEO,mess:M,lage:function(){return C.an?{x:C.x,y:C.y,tut:C.tut,folge:C.f,li:C.li}:null},kreis:function(){return C.an?{x:C.x,y:C.y,rx:RX,ry:RY,vx:C.vx,vy:C.vy}:null},flecken:function(){return[]},spielt:function(){return SPIELT},abgebrochen:function(){ABGEB=true},      // CG3: Name der laufenden Szene oder '' · nach einem Abbruch kommt die nächste schon nach 14 s
 verlauf:function(){return PROT},redet:function(){return !!BLA&&UHR<BLBIS},
 // Spruch für jemanden, der ihm gerade ausweicht (schaulust.js); selten
 zuruf:function(){return TX?ziehe('dunst'):''},
 starte:function(n){if(!KF||!(SZ[n]||KF.folge(n)||/^(tor|mittag|strasse)$/.test(n)))return false;if(LAUF&&LAUF['return'])LAUF['return']();LAUF=null;ERST=false;WUNSCH=n;if(!C.an)einstieg();return true},
 beende:function(){if(LAUF&&LAUF['return'])LAUF['return']();LAUF=null;WUNSCH=null;still();halt();C.f='stehen';C.ft=0;C.r=1},
 szene:function(n,o,f){SZ[n]=Object.assign({},o,{f:f,t:null})},saat:function(f){SEED=f;return true},texte:function(){return TX},bereit:function(){return BEREIT},werk:function(){return ICHW},frei:heuteFrei,
 // Werkzeuge und Tests
 probe:function(k){PROBE=k;neuAnfang()},pause:function(an){PAUSE=!!an;if(!an){LETZTE=0;planen(0)}},schritt:schritt,_setz:function(x,y,li){setzHin([x,y,li]);ERST=false;zeige()},_ich:C,_hin:function(){return HIN},_gitter:function(){return GITTER},_tippen:tippen};
function holen(){if(GEHOLT)return GEHOLT;return GEHOLT=Promise.all([root.L4CRAPULUSFIG?1:new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'crapulus-figur.js'+VQ;s.onload=ok;s.onerror=function(){no(Error('crapulus-figur.js'))};D.head.appendChild(s)}),root.fetch(BASIS+'../sprache/crapulus-en.json'+VQ).then(function(r){if(!r.ok)throw Error('crapulus-en.json '+r.status);return r.json()})]).then(function(r){TX=r[1];return root.L4CRAPULUSFIG.laden()})}
// Erst wenn die Schaulustigen bereit sind und die Welt läuft; ohne sie (?td10=0) gibt es weder Wege noch Dunstkreis, dann bleibt er weg
var VERS=0;(function warten(){N=root.L4SCHAU;if(!N||!N.geo||!N.mess.bereit||!root.L4MARKT||!kern())return root.setTimeout(warten,500);
 holen().then(function(J){KF=root.L4CRAPULUSFIG;if(!KF.marotten)KF.marotten=function(){return J.marotten};FIG=L4.figur({id:'cg-crapulus',art:'npc',x:-9000,y:-9000,fy:-9000,bw:60,bh:118,unten:10,tw:26,th:84,male:male,tippen:tippen});
  SB=L4.bild({id:'cg-schild',x:674,y:1946,w:58,h:48,fy:1992,img:L4._leinwand(58,48)})||L4.bilder().filter(function(b){return b.id==='cg-schild'})[0];L4.gehkarte.setze({x:676,y:1984,w:54,h:10},2);BEREIT=true;planen(0)}).catch(function(e){fehler(e);GEHOLT=null;if(++VERS<3)root.setTimeout(warten,4000)})})();
})(typeof self!=='undefined'?self:this);
