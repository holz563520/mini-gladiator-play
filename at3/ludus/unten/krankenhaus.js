// WAS DIE DATEI TUT: Krankenhaus unter dem Medicus (MEDICUS_FAHRPLAN.md, Schritt KH1): self.L4KRANKENHAUS. Karte 'krankenhaus' am Ort medicus mit vier Etagen, geladen ist immer nur eine:
// 0 The Shop (das Haus aus ludus/medicushaus.js ohne Vorderwand, nichts neu gezeichnet), −1 The Assessment Center, −2 The Operating Hall, −3 The Wards (24 Betten) und darunter weitere Bettenetagen (glad.kh.n).
// · Etage 0: Boden, Nachbarhäuser und Dinge vor dem Haus sind die fertigen Bilder des Spielfelds (geteilt, nicht kopiert), Raum und Dach die Zeichenschritte von L4MEDHAUS, bewegt mit L4MEDHAUS.leben.
//   Bis alles steht, zeigt das Haus sein fertiges Bild vom Spielfeld, dann verschwindet die Vorderwand. Die Treppe ist die aus dem Haus (MASSE.treppe).
// · Darunter: Boden, Gewölbe und Fackeln aus L4UBAU, jede Etage mit eigenem Licht (LICHT), Schilder und Flecken in die Wandbilder gebacken. Fertig sind Eingang, Stuhl und je ein Bett aller vier Stufen
//   (bettMalen, MUSTER), der Rest ist leer und beschriftet: KH4 bis KH10 hängen sich mit anmelden(id, fn(K, n)) an, n = laufende Nummer der Bettenetage (sonst 0).
// · Wechsel wie in der Halle der Toten: Treppe antippen oder Etagenschild am Rand, kurze Abblende, die alte Etage wird freigegeben, bevor die neue entsteht. Ereignis kh:etage {id}.
// · Schnittstelle: ETAGEN, etage(), gehe(id), anmelden(id, fn), PLAETZE (je Etage; Bett: x = linke Kante, y = Fußlinie, liege = Stelle für den Schläfer aus unten/kaserne.js), weg(von, nach), zahl(id, fn),
//   bettMalen(g, guete, x, y, seed), betten = true: KH4 (kh-betten.js) stellt alle 24 Betten selbst, hier keine Musterbetten und kein Kreiderahmen, probe({patienten, rekruten}) für Werkzeuge.
// Nichts im Spielstand. Texte sprache/unten-krankenhaus-en.json. Notausschalter ?kh1=0, ?kh=0, ?khh=0 (kein Abgang am Medicus, Karte wie KH0). Werkzeug tools/kh-haus.cjs.
(function(root){
'use strict';
var L4=root.L4,U=root.L4U,B=root.L4UBAU,H=root.L4MEDHAUS,D=root.document;if(!L4||!U||!B||!H||!D)return;
if(/[?&]kh1?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var ID='krankenhaus',ORT='medicus',F=32,MASS=L4.MASS,hs=B.hs,TX=null,SCHR='"AT3 Text",monospace',M=H.MASSE,JE=24,MB=1048576;
var HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],EISEN=['#3a3a3e','#6a6b71','#a3a5ac'],KREIDE='#d8d2c4',BLUT=['#5a1712','#7a2018','#3c0f0c'],O='#1a110b',STROH=['#a08c52','#8a7a4a','#b59f60','#6f6138'],SCHIMMEL=['#3c4a30','#4a5a38','#33402b'];
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:a})}

// ══════ Etagen ══════
var ETAGEN=['shop','assess','hall','wards','wards2'],JETZT='shop',K=null,PROBE=null,AN={},ZAHL={},LEBEN=null,LAUF=0,NAMEN=[],FERN=false,GR={};
function nr(id){return id==='shop'?0:id==='assess'?1:id==='hall'?2:id==='wards'?3:2+(+String(id).slice(5)||1)}
function idVon(n){return n<3?['shop','assess','hall'][n]:n===3?'wards':'wards'+(n-2)}
function station(id){return Math.max(0,nr(id)-3)}                                   // laufende Nummer der Bettenetage ab 0
function glad(){return root.AT3SPIEL&&root.AT3SPIEL.glad||null}
function bettEtagen(){if(PROBE)return Math.max(1,Math.ceil((PROBE.patienten|0)/JE));var G=glad();return Math.max(1,G&&G.kh&&G.kh.n|0||1)}
function etagenNeu(){ETAGEN.length=0;for(var i=0;i<3+bettEtagen();i++)ETAGEN.push(idVon(i));return ETAGEN}
function text(id){if(!TX)return{name:id,kurz:id,sign:''};return/^wards/.test(id)?TX.wards[Math.min(TX.wards.length-1,station(id))]:TX[id]}
function schildname(id){var n=nr(id);return(n?'−'+n+' ':'')+text(id).name}
// Wie viele dort sind: Betten und Rekruten aus der Übersicht (KH0, KH2), Stuhl und Tische melden sich über zahl(id, fn)
function zaehle(id){var n=0,k,p,e=station(id),w=/^wards/.test(id);if(ZAHL[id])return ZAHL[id]()|0;if(PROBE)return w?Math.max(0,Math.min(JE,(PROBE.patienten|0)-e*JE)):id==='assess'?PROBE.rekruten|0:0;
 var G=glad(),per=G&&G.per;if(!per||!w&&id!=='assess')return 0;for(k in per){p=per[k];if(p&&(w?p.bett&&Math.floor(p.bett.nr/JE)===e:p.u))n++}return n}

// ══════ Lage der Etagen (Weltpunkte) ══════
var TXU=608,TW=64,MX=640,RX=0,RY=532;      // Treppe hinauf immer in der Mitte; Etage 0 = Ausschnitt des Spielfelds ab RX, RY
var LOCH={w:156,h:58};
function sx(i){return[180,432,848,1090][i]}
var LAGE={
 shop:{w:640,h:512,zoom:.76,fokus:{x:M.x+M.w/2-RX,y:M.y+M.h/2-RY+10},farben:['#0c0a08','#6f8142']},
 assess:{w:1280,h:704,zoom:.8,fokus:{x:MX,y:236},farben:['#0c0a08','#2b251e'],seed:211,fy:[144,480],loch:{x:MX-78,y:504},hallen:[{x:40,y:144,w:1200,h:192},{x:40,y:480,w:1200,h:192}],bogen:{x:1172,w:52},
  gaenge:[{p:[[MX,150],[MX,250]],b:60},{p:[[90,296],[440,290],[MX,298],[860,290],[1198,296]],b:58},{p:[[1198,296],[1198,632]],b:52},{p:[[1198,632],[860,626],[MX,634],[430,626],[90,632]],b:58}]},
 hall:{w:1280,h:512,zoom:.8,fokus:{x:MX,y:236},farben:['#090c0f','#232a2e'],seed:223,fy:[150],loch:{x:MX-78,y:398},hallen:[{x:40,y:150,w:1200,h:330}],
  gaenge:[{p:[[MX,156],[MX,340]],b:60},{p:[[100,342],[430,336],[MX,344],[870,336],[1190,342]],b:60}]},
 wards:{w:1280,h:640,zoom:.8,fokus:{x:470,y:236},farben:['#0a0907','#241f18'],seed:239,fy:[144],loch:{x:MX-78,y:474},hallen:[{x:40,y:144,w:1200,h:464}],
  gaenge:[{p:[[MX,150],[MX,560]],b:62},{p:[[80,264],[560,260],[MX,264],[730,260],[1200,264]],b:40},{p:[[80,386],[560,382],[MX,386],[730,382],[1200,386]],b:40},{p:[[80,520],[420,526],[MX,560],[860,526],[1200,520]],b:46}]}
};
function lage(id){return LAGE[id]||LAGE.wards}
function art(id){return LAGE[id]?id:'wards'}
function grund(id){var a=art(id),L=LAGE[a];return GR[a]||(GR[a]=B.grundriss({w:L.w,h:L.h,seed:L.seed,hallen:L.hallen,gaenge:L.gaenge}))}
// Plätze: Betten 1 bis 24 wie auf der Medicus-Karte (KH0), links Ward I (1–12), rechts Ward II (13–24), je drei Reihen zu vier. Musterbetten auf 3, 4, 13, 14
var MUSTER={2:0,3:1,12:2,13:3},LIEGE=[[0,-6],[0,0],[0,-2],[0,-3]];
var PLAETZE=(function(){var P={},b=[],i;for(i=0;i<JE;i++){var w=i<12?0:1,q=i%12;b.push({nr:i,x:(w?742:72)+(q%4)*124,y:[232,354,476][q>>2],guete:MUSTER[i]!=null?MUSTER[i]:w?(q%4<2?2:3):(q%4<2?0:1),muster:MUSTER[i]!=null})}
 function r(q){return{x:q.x-RX,y:q.y-RY,w:q.w,h:q.h}}
 P.shop={stuhl:{x:M.stuhl.x-RX,y:M.stuhl.y-RY},empfang:r(M.empfang),buecher:r(M.buecher),bank:r(M.bank),tuer:r(M.tuer),treppe:r(M.treppe)};
 P.assess={stationen:[0,1,2,3,3,2,1,0].map(function(s,i){return{nr:i+1,x:i===4?1064:sx(s),y:i<4?232:568}}),treppe:{auf:{x:MX,y:166},ab:{x:MX,y:586}}};
 P.hall={saal:[['table',62],['other',302],['frei1',740],['frei2',968]].map(function(q){return{id:q[0],x:q[1],y:186,w:196,h:104}}),koerbe:{x:512,y:318},abfluss:{x:MX,y:300},zutuer:{x:1178,y:150},treppe:{auf:{x:MX,y:172},ab:{x:MX,y:480}}};
 P.wards={betten:b,kammer:{x:1190,y:144},triage:{x:MX,y:262},treppe:{auf:{x:MX,y:166},ab:{x:MX,y:556}}};return P})();
// Wegnetz: Mitte jeder Halle, von dort zu jedem Platz
function netz(a){var N={knoten:[],kanten:[]},L=LAGE[a],P=PLAETZE[a];function k(id,x,y,von){N.knoten.push({id:id,x:x,y:y});[].concat(von||[]).forEach(function(v){N.kanten.push([v,id])});return id}
 if(a==='shop'){k('tuer',P.tuer.x+P.tuer.w/2,M.fy-RY+8);k('treppab',P.treppe.x+P.treppe.w/2,M.fy-RY+6,'tuer');k('stuhl',P.stuhl.x,M.fy-RY+6,['tuer','treppab']);k('empfang',P.empfang.x+P.empfang.w/2,M.fy-RY+6,'treppab');return N}
 k('treppauf',MX,L.fy[0]+22);
 if(a==='assess'){k('m1',MX,298,'treppauf');k('l1',300,293,'m1');k('r1',980,293,'m1');k('ecke',1198,296,'r1');k('unten',1198,632,'ecke');k('r2',970,627,'unten');k('m2',MX,634,'r2');k('t1',528,628,'m2');k('l2',300,628,'t1');k('treppab',538,536,'t1');P.stationen.forEach(function(s,i){k('station-'+s.nr,s.x,i<4?292:627,i<4?(s.x<MX?'l1':'r1'):(s.x<MX?'l2':'r2'))})}
 if(a==='hall'){k('m',MX,342,'treppauf');k('t1',528,338,'m');k('l',300,338,'t1');k('r',980,338,'m');k('treppab',538,428,'t1');P.saal.forEach(function(s){k(s.id,s.x+s.w/2,316,s.x<MX?'l':'r')})}
 if(a==='wards'){k('s1',MX,226,'treppauf');k('sl',566,242,'s1');k('sr',714,242,'s1');k('l0',540,264,'sl');k('r0',728,264,'sr');k('l1',540,386,'l0');k('r1',728,386,'r0');k('m1',MX,386,['l1','r1']);k('l2',538,510,'l1');k('treppab',538,502,'l2');k('rq',838,386,'r1');k('r2',838,510,'rq');      // am Schacht vorbei: links zur Treppe, rechts zwischen den Betten
  [264,386,510].forEach(function(y,z){for(var w=0;w<2;w++)for(var q=0,letzt=(w?'r':'l')+z;q<4;q++){var b=P.betten[w*12+z*4+(w?q:3-q)];letzt=k('bett-'+b.nr,b.x+28,y,letzt)}});k('kq',1220,256,'bett-15');k('kr',1220,188,'kq');k('kammer',1190,174,'kr')}
 return N}

// ══════ Licht und Schmutz je Etage ══════ ton = Farbe über Wand und Boden, tief = Dunkel, das mit jeder Bettenetage wächst
function ton(id){var n=station(id);return id==='assess'?['rgba(255,206,130,.07)']:id==='hall'?['rgba(60,110,140,.20)']:['rgba(70,58,20,.16)','rgba(5,6,10,'+Math.min(.5,.05+n*.13).toFixed(2)+')']}
function toenen(g,id,x,y,w,h){ton(id).forEach(function(c){R(g,x,y,w,h,c)})}
function fleck(g,x,y,r,s,c){for(var d=-r;d<=r;d+=2){var w=Math.round(r*1.6*Math.sqrt(Math.max(0,1-d*d/(r*r)))*(.7+hs(d,s,5)*.5));if(w>0)R(g,Math.round(x-w+hs(d,s,6)*3),Math.round(y+d*.6),2*w,2,c)}}
function sprenkel(g,x,y,rx,ry,n,s,farben,w){for(var i=0;i<n;i++){var a=hs(i,1,s)*6.283,q=Math.sqrt(hs(i,2,s));R(g,Math.round(x+Math.cos(a)*q*rx),Math.round(y+Math.sin(a)*q*ry),1+(hs(i,3,s)*(w||3)|0),1,farben[hs(i,4,s)*farben.length|0])}}
function schein(g,x,y,r,fl,c){for(var s=4;s>=1;s--){var rr=r*s/4;for(var dy=-Math.round(rr*fl);dy<=rr*fl;dy+=2){var hw=Math.round(rr*Math.sqrt(Math.max(0,1-Math.pow(dy/(rr*fl),2))));if(hw>0)R(g,x-hw,y+dy,hw*2,2,c)}}}
function spur(g,x0,y0,x1,y1,s,c){var n=Math.ceil(Math.hypot(x1-x0,y1-y0)/7);for(var i=0;i<n;i++){if(hs(i,s,31)<.25)continue;var u=i/n;R(g,Math.round(x0+(x1-x0)*u+(hs(i,s,32)-.5)*5),Math.round(y0+(y1-y0)*u+(hs(i,s,33)-.5)*4),3+(hs(i,s,34)*6|0),2,c)}}
function kreideLinie(g,x0,y0,x1,y1,s){var n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/3);for(var i=0;i<=n;i++){if(hs(i,s,41)<.13)continue;var u=i/n;R(g,Math.round(x0+(x1-x0)*u),Math.round(y0+(y1-y0)*u+(hs(i>>2,s,42)>.6?1:0)),3,2,'rgba(226,220,204,'+(.42+hs(i,s,43)*.3).toFixed(2)+')')}}
function kreideKasten(g,x,y,w,h,s){kreideLinie(g,x,y,x+w,y,s);kreideLinie(g,x+w,y,x+w,y+h,s+1);kreideLinie(g,x,y+h,x+w,y+h,s+2);kreideLinie(g,x,y,x,y+h,s+3)}
function kreidePfeil(g,x,y,l,s){var d=l<0?-1:1;kreideLinie(g,Math.min(x,x+l),y,Math.max(x,x+l),y,s);for(var i=0;i<7;i++){R(g,x+l-d*i*2,y-i,3,2,'rgba(226,220,204,.6)');R(g,x+l-d*i*2,y+i,3,2,'rgba(226,220,204,.6)')}}
function zahlAmBoden(g,t,x,y,px){g.font=px+'px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(226,220,204,.55)';g.fillText(t,x,y)}
function bodenAuf(g,id,x0,y0,w,h){var a=art(id),P=PLAETZE[a],n=station(id),L=LAGE[a],i;
 function nah(y,r){return y+r>=y0&&y-r<=y0+h}
 if(a==='assess'){P.stationen.forEach(function(s,i){if(!nah(s.y,80))return;kreideKasten(g,s.x-76,s.y-38,152,62,s.nr*7);zahlAmBoden(g,String(s.nr),s.x,s.y-6,38);
   if(i<3)kreidePfeil(g,[266,520,944][i],[262,252,262][i],i===1?230:62,60+i);if(i>3&&i<7)kreidePfeil(g,[976,760,336][i-4],[598,618,598][i-4],i===5?-228:-58,60+i)});
  kreideLinie(g,1194,262,1194,318,70);for(i=0;i<7;i++){R(g,1194-i,318-i*2,2,3,'rgba(226,220,204,.6)');R(g,1194+i,318-i*2,2,3,'rgba(226,220,204,.6)')}
  if(nah(660,60))for(i=0;i<9;i++)sprenkel(g,100+i*130,646,40,10,12,300+i,['rgba(226,220,204,.35)'],3);spur(g,200,586,560,560,5,'rgba(90,23,18,.5)')}
 if(a==='hall'){P.saal.forEach(function(s,i){if(!nah(s.y+50,100))return;schein(g,s.x+s.w/2,s.y+56,118,.52,'rgba(176,218,236,.06)');if(i<2){kreideKasten(g,s.x,s.y,s.w,s.h,90+i*9);zahlAmBoden(g,i?'SAW HERE':'SEW HERE',s.x+s.w/2,s.y+s.h/2,18);kreideLinie(g,s.x+22,s.y+80,s.x+s.w-22,s.y+80,97+i)}
    fleck(g,s.x+60+i*20,s.y+66,11,i+3,'rgba(90,23,18,.34)');sprenkel(g,s.x+90,s.y+70,70,22,40,i+20,BLUT,4)});
  if(nah(300,60)){var q=P.abfluss;for(i=0;i<5;i++){spur(g,q.x-(i-2)*170,q.y-40+Math.abs(i-2)*10,q.x,q.y,50+i,'rgba(90,23,18,.55)')}fleck(g,q.x,q.y,17,8,'rgba(70,16,13,.7)');for(var d=-8;d<=8;d+=1){var b=Math.round(15*Math.sqrt(1-d*d/66));if(b>0)R(g,q.x-b,q.y+d,2*b,1,Math.abs(d)>6?'#0c0a0a':'#171515')}for(i=-3;i<4;i++)R(g,q.x+i*4-1,q.y-6,2,12,'#6d7276');R(g,q.x-13,q.y-1,26,2,'#8b9196');R(g,q.x+5,q.y-3,3,2,'#e9dfc0')}}
 if(a==='wards'){P.betten.forEach(function(b){if(!nah(b.y,70))return;var c=b.x+28;if(!b.muster&&!root.L4KRANKENHAUS.betten){kreideKasten(g,b.x-4,b.y-34,66,34,b.nr*5+n);zahlAmBoden(g,String(b.nr+1),c,b.y-15,17);sprenkel(g,c,b.y-10,34,14,16,b.nr+n*30,STROH,5)}
    if(hs(b.nr,n,71)<.35+n*.12)fleck(g,c+20,b.y+8,5+hs(b.nr,n,72)*6,b.nr,'rgba(80,60,18,.35)');if(hs(b.nr,n,73)<.3)sprenkel(g,c-8,b.y-4,26,12,22,b.nr+9,BLUT,3)});
  for(i=0;i<8;i++){var fx=70+hs(i,n,75)*1140,fy=190+hs(i,n,76)*400;fleck(g,fx,fy,6+hs(i,n,77)*8,i,'rgba(52,66,38,.32)');sprenkel(g,fx,fy,18,8,14,i+n*9,SCHIMMEL,3)}
  for(i=0;i<Math.min(7,n*2);i++)pfuetze(g,110+hs(i,n,81)*1060,250+hs(i,n,82)*320,18+n*7+hs(i,n,83)*14,i+n);      // je tiefer, desto mehr Wasser
  spur(g,MX-6,170,MX-60,260,4,'rgba(90,23,18,.45)');spur(g,MX-60,260,330,250,6,'rgba(90,23,18,.4)')}
 // Rand der Hallen dunkler, Treppe von Etage zu Etage schmutziger
 L.hallen.forEach(function(r){for(var i=0;i<5;i++){var q=10+i*13;R(g,r.x,r.y,q,r.h,'rgba(6,6,4,.08)');R(g,r.x+r.w-q,r.y,q,r.h,'rgba(6,6,4,.08)');R(g,r.x,r.y+r.h-q*.7,r.w,q*.7,'rgba(6,6,4,.07)')}});
 if(nah(L.fy[0]+10,30)){spur(g,MX-14,L.fy[0]+3,MX+10,L.fy[0]+22,nr(id),'rgba(74,26,18,.6)');sprenkel(g,MX,L.fy[0]+10,30,10,nr(id)*10,nr(id),BLUT,4)}
 if(L.bogen){var by=314;for(i=0;i<6;i++){var u=1-i/6;R(g,L.bogen.x+i,by+i*6,L.bogen.w-2*i,6,'#15100d');R(g,L.bogen.x+i+1,by+i*6,L.bogen.w-2*i-2,4,'rgb('+Math.round(24+74*u)+','+Math.round(20+64*u)+','+Math.round(17+52*u)+')')}}}
function pfuetze(g,x,y,b,s){var h=Math.round(b*.28);for(var d=-h;d<=h;d+=2){var w=Math.round(b*Math.sqrt(Math.max(0,1-d*d/(h*h)))+hs(d,s,642)*5);R(g,x-w|0,y+d|0,2*w,2,d<-h+4?'#161d1c':'#232f2c')}for(var i=0;i<4;i++)R(g,Math.round(x-b*.6+hs(i,s,643)*b*1.1),Math.round(y-h*.5+hs(i,s,644)*h),4+(hs(i,s,645)*8|0),1,'#56685c')}
function bodenMaler(id){var L=lage(id),G=grund(id),n=nr(id),kn=[[452,L.h-60],[1110,L.h-52],[210,L.fy[0]+170]],li=id==='assess'?[[330,156,40],[960,156,40],[330,492,40],[960,492,40]]:art(id)==='wards'?[[340,160,50],[560,160,46],[726,160,46],[1128,160,50]]:[];
 var platten=B.bodenMaler(G,{pfuetzen:id==='assess'?[]:[[300,L.h-46,7+n],[1160,L.h-60,6+n]],licht:li,stufen:{x:TXU,w:TW,y:L.fy[0],n:3},knochen:id==='assess'?kn.slice(0,1):kn});
 return function(g,x0,y0,w,h){platten(g,x0,y0,w,h);bodenAuf(g,id,x0,y0,w,h);toenen(g,id,x0,y0,w,h)}}

// ══════ Wände ══════ Flaches an der Wand wird in die Wandbilder gebacken (wie in der Halle der Toten)
var WD=[];
function anWand(b){WD.push(b);return b}
function wandDeko(g,w){WD.forEach(function(b){if(b.x>=w.x+w.w||b.x+b.w<=w.x||b.y>=w.y+w.h||b.y+b.h<=w.y)return;if(!b.c){b.c=D.createElement('canvas');b.c.width=b.w;b.c.height=b.h;var k=b.c.getContext('2d');k.imageSmoothingEnabled=false;b.male(k)}g.drawImage(b.c,b.x-w.x,b.y-w.y)})}
function wandWeg(){WD.forEach(function(b){if(b.c)b.c.width=0});WD=[]}
var MG=null;function messG(px){if(!MG)MG=D.createElement('canvas').getContext('2d');MG.font=px+'px '+SCHR;return MG}
function umbruch(t,px,mx){var g=messG(px),z=[''];String(t).split(' ').forEach(function(x){var v=z[z.length-1]?z[z.length-1]+' '+x:x;if(g.measureText(v).width>mx&&z[z.length-1])z.push(x);else z[z.length-1]=v});return z}
function breite(zl,px){var g=messG(px),w=0;zl.forEach(function(z){w=Math.max(w,g.measureText(z).width)});return Math.ceil(w)}
function zeilen(g,zl,x,y,zh,px,c){g.font=px+'px '+SCHR;g.textAlign='center';g.textBaseline='top';g.fillStyle=c;zl.forEach(function(z,i){g.fillText(z,x,y+i*zh)})}
var Z=root.L4MARKT&&root.L4MARKT.werk;function mini(g,zl,x,y,c){zl.forEach(function(z,i){Z.klein(g,z.toUpperCase(),x,y+i*7,c)})}      // Kleinschrift 3 × 5 der Marktstände: bleibt scharf
function miniB(zl){return Math.max.apply(null,zl.map(function(z){return Z.kleinB(z.toUpperCase())}))}
function brett(g,x,y,w,h,s,c){R(g,x,y,w,h,'#1f140b');R(g,x+1,y+1,w-2,h-2,c||['#735532','#6a4d2c','#7c5d38'][s%3]);R(g,x+1,y+1,w-2,1,'rgba(255,225,170,.2)');R(g,x+1,y+h-2,w-2,1,'rgba(30,16,8,.35)');for(var k=0;k<w/22;k++)R(g,x+4+(hs(k,s,145)*Math.max(1,w-16)|0),y+3+(hs(k,s,146)*(h-6)|0),7,1,'rgba(30,16,8,.3)');R(g,x+2,y+2,2,2,EISEN[0]);R(g,x+w-4,y+3,2,2,EISEN[0])}
function schild(cx,y,zl,s,o){o=o||{};var px=o.px||9,zh=px+2,w=breite(zl,px)+16,h=zl.length*zh+7;return anWand({x:Math.round(cx-w/2),y:y,w:w,h:h+3,male:function(g){R(g,2,h,w-4,2,'rgba(0,0,0,.35)');brett(g,0,0,w,h,s,o.farbe);zeilen(g,zl,w/2,4,zh,px,o.tinte||'#170c05')}})}
// schlecht gemalter Wandspruch: jeder Buchstabe sitzt anders, Farbe läuft
function gemalt(cx,y,zl,o){o=o||{};var px=o.px||12,zh=px+4,w=0,g0=messG(px),s=o.seed||7;zl.forEach(function(z){w=Math.max(w,g0.measureText(z).width+z.length*.6)});w=Math.ceil(w)+10;var h=zl.length*zh+12;
 return anWand({x:Math.round(cx-w/2),y:y,w:w,h:h,male:function(g){g.textBaseline='top';g.textAlign='left';g.font=px+'px '+SCHR;var f=o.farbe||'#c9bfa4';
  zl.forEach(function(z,i){var zw=g.measureText(z).width+z.length*.6,xx=Math.round((w-zw)/2),yy=3+i*zh;for(var k=0;k<z.length;k++){var c=z[k],q=hs(k,i,s),dy=Math.round((q-.5)*1.9);if(c!==' '){if(!o.hell){g.fillStyle='rgba(10,7,5,.75)';g.fillText(c,xx+1,yy+dy+1)}g.fillStyle=f;g.fillText(c,xx,yy+dy);if(q>.9&&/[a-z]/i.test(c)){var l=3+(q*97%5|0);R(g,xx+3,yy+dy+px-2,1,l,f)}}xx+=g.measureText(c).width+.6}});
  g.globalCompositeOperation='destination-out';for(var j=0;j<w*h/260;j++)R(g,hs(j,1,s+9)*w|0,hs(j,2,s+9)*h|0,1,1,'#000')}})}
// Kreidezahl groß an der Wand
function kreideZahl(t,x,y,px,s){return anWand({x:x,y:y,w:px,h:px+2,male:function(g){g.font=px+'px '+SCHR;g.textAlign='center';g.textBaseline='top';g.fillStyle='rgba(232,226,210,.9)';g.fillText(t,px/2,0);g.globalCompositeOperation='destination-out';for(var j=0;j<px*px/14;j++)R(g,hs(j,1,s)*px|0,hs(j,2,s)*px|0,2,1,'#000')}})}
// Wandverkleidung: Kalk (−1), Metzgerfliesen (−2), Nässe und Schimmel (Betten). Lässt Nische und Bogen frei
function verkleidung(g,b,id,fy,loecher){var a=art(id),x,y,i,x0=b.x,x1=b.x+b.w;function frei(x,w){return !loecher.some(function(l){return x+w>l[0]&&x<l[1]})}
 if(a==='assess')for(y=0;y<78;y+=2)for(x=Math.floor(x0/16)*16;x<x1;x+=16){var k=hs(x>>4,y>>3,81);if(y>58&&k<.35||k<.05||!frei(x,16)||x<44||x>1230)continue;R(g,x-x0,fy-6-y-b.y,16,2,'rgba(222,212,184,'+(.30+hs(x>>4,y>>1,82)*.10).toFixed(2)+')')}
 if(a==='hall')for(y=0;y<9;y++)for(x=Math.floor(x0/9)*9-(y&1?4:0);x<x1;x+=9){var z=hs(x,y,83);if(z<.07+(y>6?.3:0)||!frei(x,9)||x<44||x>1228)continue;var c=z>.972?'#8e3a32':['#aab6b2','#b9c3bd','#9ba9a6','#c3cbc3'][(z*40|0)&3],yy=fy-8-y*7-b.y;R(g,x-x0,yy,8,6,c);R(g,x-x0,yy,8,1,'rgba(255,255,255,.35)');R(g,x-x0+7,yy,1,6,'rgba(0,0,0,.2)');if(z>.8&&z<.84)for(i=0;i<5;i++)R(g,x-x0+i,yy+i,1,1,'#4c5654')}
 if(a==='hall')for(i=0;i<16;i++){x=60+hs(i,1,84)*1150;if(x<x0-6||x>x1||!frei(x,6))continue;y=20+hs(i,2,84)*40;R(g,x-x0|0,fy-y-b.y|0,4,3,BLUT[0]);R(g,(x-x0|0)+1,fy-y-b.y|0,1,8+(hs(i,3,84)*14|0),BLUT[1])}
 if(a==='wards'){var n=station(id);for(i=0;i<90+n*60;i++){x=48+hs(i,1,85+n)*1180;if(x<x0||x>x1-4||!frei(x,5))continue;y=hs(i,2,85)*hs(i,3,85)*96;R(g,x-x0|0,fy-4-y-b.y|0,2+(i&3),1,SCHIMMEL[i%3])}for(i=0;i<14;i++){x=60+hs(i,4,86+n)*1150;if(x<x0||x>x1-14||!frei(x,14))continue;for(var d=0;d<26+n*6;d+=2)R(g,(x-x0|0)+(d>>3),fy-70+d-b.y,10-(d>>2>4?5:d>>3),2,'rgba(48,52,22,.28)')}}}
function wand(id,o){var P=Object.create(K),n=nr(id),lo=(o.treppe?[[o.treppe.x-14,o.treppe.x+o.treppe.w+14]]:[]);
 P.bild=function(b){var m=b.male,nische=/-nische$/.test(b.id);b.male=function(g){m(g);g.setTransform(1,0,0,1,0,0);if(!nische){verkleidung(g,b,id,o.fy,lo);if(o.treppe&&!o.bogen)stufenDreck(g,o.treppe.x-b.x,b.h,n)}
   g.globalCompositeOperation='source-atop';toenen(g,id,0,0,b.w,b.h);g.globalCompositeOperation='source-over';if(!nische)wandDeko(g,b)};return K.bild(b)};
 return B.gewoelbe(P,o)}
// Stufen der Nische: oben gefegt, mit jeder Etage schmutziger
function stufenDreck(g,x,h,n){for(var k=0;k<9;k++)for(var i=0;i<n*3;i++){if(hs(i,k,91)>.35+n*.12)continue;R(g,Math.round(x+k/2+4+hs(i,k,92+n)*48),h-(k+1)*7+(hs(i,k,93)*4|0),2+(hs(i,k,94)*5|0),1,i%3?BLUT[i&1]:SCHIMMEL[k%3])}}

// ══════ Dinge ══════
function ding(id,o){K.gehkarte.setze({x:o.x-L4.RAND-2,y:o.fy-(o.tief||10)-2,w:o.w+2*L4.RAND+4,h:(o.tief||10)+4},2);return K.bild({id:'kh-'+id,x:o.x,y:o.fy-o.h,w:o.w,h:o.h+(o.u==null?3:o.u),fy:o.fy,fuss:{x:o.x,y:o.fy-(o.tief||10),w:o.w,h:o.tief||10},male:o.male})}
function ort(id,t,rect,o){o=o||{};var name=o.name||t.name;K.ort({id:'kh-'+id,name:name,sub:o.sub||t.sub,sign:t.sign,rect:rect,flach:o.flach,platzhalter:false,tuer:{x:rect.x+rect.w/2,y:rect.y+rect.h+6},anker:{x:rect.x+rect.w/2,y:rect.y-4}})}
function pfosten(id,x,fy,zl,s){var w=breite(zl,9)+14,h=zl.length*11+7,Hh=h+20;x=Math.round(x-w/2);return ding(id,{x:x,fy:fy,w:w,h:Hh,tief:6,male:function(g){R(g,w/2-9,Hh-2,18,3,'rgba(0,0,0,.4)');R(g,w/2-2,h-2,5,22,'#1f140b');R(g,w/2-1,h-2,3,21,HOLZ[1]);brett(g,0,0,w,h,s);zeilen(g,zl,w/2,4,11,9,'#170c05')}})}
// Treppe hinunter: Schacht im Boden, Stufen nach rechts in die Tiefe, vorn ein Seil. zu = mit Brettern vernagelt (tiefste Bettenetage)
function treppab(id,zu){var L=lage(id),x=L.loch.x,y=L.loch.y,w=LOCH.w,h=LOCH.h,n=nr(id),ziel=idVon(n+1),e=text(ziel),rot=art(id)==='assess'?0:1;
 K.bild({id:'kh-treppab',x:x-8,y:y-8,w:w+16,h:h+18,ebene:'hinten',flach:true,male:function(g){var i,j,N=9,sw=w/N;g.translate(8,8);for(i=-8;i<w+8;){var l=Math.min(12+(hs(i,1,81)*9|0),w+8-i);R(g,i,-8,l,9,'#17110d');R(g,i+1,-7,l-2,7,['#6e604f','#7a6a5a','#665849'][hs(i,2,81)*3|0]);R(g,i+1,-7,l-2,1,'rgba(255,235,200,.2)');R(g,i,h,l,10,'#17110d');R(g,i+1,h+1,l-2,7,'#6e604f');R(g,i+1,h+1,l-2,2,'rgba(255,235,200,.24)');i+=l}
  R(g,-8,0,8,h,'#17110d');R(g,-7,0,7,h,'#6e604f');R(g,w,0,8,h,'#17110d');R(g,w+1,0,6,h,'#4a4037');R(g,0,0,w,h,'#050407');
  for(i=0;i<N;i++){var a=Math.round(i*sw),b=Math.round((i+1)*sw)-a,ti=i*5,u=Math.max(0,1-i/(N-1.2)),c=function(q){return'rgb('+Math.round(9+rot*(1-u)*34+(q[0]-9)*u)+','+Math.round(5+(q[1]-5)*u)+','+Math.round(6+(q[2]-6)*u)+')'};
   for(j=0;j<ti;j+=8)R(g,a,j,b,Math.min(7,ti-j),c([74,64,54]));R(g,a,ti,b,h-ti,c([112,98,82]));R(g,a,ti,b,2,c([60,50,42]));R(g,a,ti,2,h-ti,c([44,36,30]));R(g,a+2,ti+2,1,h-ti-2,c([150,134,112]));
   for(j=0;j<2+n*2;j++)R(g,a+4+(hs(i,j,84)*9|0),ti+5+(hs(j,i,85)*(h-ti-9)|0),2+(hs(i,j,86)*4|0),1,j&1?c([110,40,30]):c([70,60,50]))}
  if(art(id)!=='assess'){R(g,Math.round(sw*3.4),40,7,3,'#cfc3a8');R(g,Math.round(sw*3.4)+7,38,2,2,'#cfc3a8');R(g,Math.round(sw*3.4)+9,41,2,2,'#cfc3a8');R(g,Math.round(sw*3.4)+7,43,3,2,'#b8ab90')}      // and the Hand
  if(zu)for(i=-6,j=0;i<w+6;j++){var bw=Math.min(15+(hs(j,1,95)*9|0),w+6-i),o=Math.round(hs(j,2,95)*5)-5,q=hs(j,3,95);if(q<.1){i+=bw;continue}R(g,i,o,bw-(q>.6?3:1),h+8-o-(q*5|0),'#150d07');R(g,i+1,o+1,bw-(q>.6?5:3),h+5-o-(q*5|0),['#5c4428','#664b2c','#523b22','#6e5232'][j&3]);R(g,i+1,o+1,1,h-o,'rgba(255,225,170,.16)');R(g,i+4,o+6,2,2,EISEN[1]);R(g,i+4,h-4,2,2,EISEN[1]);for(var k=0;k<3;k++)R(g,i+3+(hs(j,k,96)*Math.max(1,bw-8)|0),8+(hs(k,j,97)*(h-24)|0),1,9,'rgba(20,10,5,.45)');i+=bw}
  if(zu){R(g,-6,18,w+12,9,'#150d07');R(g,-5,19,w+10,7,'#7c5d38');R(g,-5,19,w+10,1,'rgba(255,225,170,.25)');R(g,20,21,2,2,EISEN[2]);R(g,w-24,21,2,2,EISEN[2])}
  g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';toenen(g,id,0,0,w+16,h+18)}});
 if(!zu)K.bild({id:'kh-treppab-seil',x:x-10,y:y+h-20,w:w+20,h:30,fy:y+h+8,fuss:{x:x-8,y:y+h+2,w:w+16,h:6},male:function(g){[4,58,112,w+8].forEach(function(a,i,A){R(g,a,4,5,25,'#1f140b');R(g,a+1,4,3,24,HOLZ[0]);R(g,a-1,2,7,4,'#1f140b');R(g,a,3,5,2,HOLZ[3]);if(i<3)for(var q=a+5;q<A[i+1];q+=2){var v=(q-a)/(A[i+1]-a);R(g,q,8+Math.round(Math.sin(v*3.14)*(i===1?11:6)),2,2,q&2?'#e8e0cc':'#b9ae92')}});R(g,82,15,7,3,'#7a2018')}});      // Absperrung aus Verbandstoff
 if(zu){var zl=umbruch(TX.treppzu.sign,9,96);pfosten('zu',x+w/2,y+h+14,[e.name].concat(zl),4)}else pfosten('hinab',x+w+48,y+h+4,['−'+(n+1)].concat(umbruch(e.name,9,84)),8);
 K.gehkarte.setze({x:x-14,y:y-10,w:w+(zu?28:44),h:h+20},2);
 var t=zu?TX.treppzu:TX.treppab;ort(zu?'treppzu':'treppab',t,{x:x-8,y:y-8,w:w+16,h:h+18},{name:fuell(t.name,{e:e.name})})}
function treppauf(id){var L=lage(id),e=text(idVon(nr(id)-1));ort('treppauf',TX.treppauf,{x:TXU,y:L.fy[0]-82,w:TW,h:94},{name:fuell(TX.treppauf.name,{e:e.name})})}

// ══════ Betten ══════ bettMalen(g, guete, x, y, seed): x = linke Kante der Liegefläche (57 lang, Kopf links), y = Fußlinie. Kasten x − 14 … x + 84, y − 66 … y + 4
var BK={l:14,o:66,w:98,h:70};
function eimer(g,x,y,c){R(g,x-1,y-1,13,2,'rgba(0,0,0,.4)');R(g,x,y-12,11,12,O);R(g,x+1,y-11,9,10,HOLZ[0]);R(g,x+1,y-9,9,1,EISEN[1]);R(g,x+1,y-4,9,1,EISEN[1]);R(g,x+1,y-12,9,3,c||'#4f5a22');R(g,x+3,y-11,3,1,'#8a9a3a');R(g,x+2,y-8,1,5,'#5b6a26')}
function pflock(g,x,y,zl,s){var w=miniB(zl)+6,h=zl.length*7+3;R(g,x+(w>>1)-1,y-14,3,14,O);R(g,x+(w>>1),y-14,1,13,HOLZ[0]);R(g,x,y-14-h,w,h,O);R(g,x+1,y-13-h,w-2,h-2,'#cbb583');R(g,x+1,y-13-h,w-2,1,'#efe0b4');mini(g,zl,x+(w>>1),y-12-h,'#2a170c')}
var BETT=[
 function(g,s){var i,x,y;      // The Floor: nasses Stroh, Jutesack, Pfütze
  for(y=-22;y<3;y++){var b=Math.round(37*Math.sqrt(Math.max(0,1-Math.pow((y+10)/13,2)))+hs(y,s,1)*4);R(g,29-b,y,2*b,1,'rgba(24,22,8,.62)')}pfuetzeKlein(g,58,-1,17);
  for(i=0;i<230;i++){var a=hs(i,1,s)*6.283,q=Math.sqrt(hs(i,2,s));x=29+Math.cos(a)*q*33;y=-12+Math.sin(a)*q*10;R(g,Math.round(x)-2,Math.round(y),3+(i&3),1,i%9===0?'#5c5a22':STROH[i&3])}
  for(i=0;i<16;i++){x=-4+hs(i,5,s)*66;y=-24+hs(i,6,s)*22;for(var k=0;k<5;k++)R(g,Math.round(x+k),Math.round(y-(i&1?k:k>>1)),1,1,STROH[(i&1)*2])}
  R(g,0,-25,18,13,O);R(g,1,-24,16,11,'#8a7450');R(g,1,-24,16,2,'#b09a70');R(g,3,-19,5,4,'#4e3c20');R(g,16,-27,5,4,O);R(g,17,-26,3,2,'#a08a60');for(i=0;i<5;i++)R(g,3+i*3,-14,1,1,'#5b4a2e');      // Sack, zugebunden
  fleckEng(g,36,-11,9,'#3f2f12');fleckEng(g,42,-13,5,'#5a1712');pflock(g,54,-14,['PRE-','WARMED'],s)},
 function(g,s){var i;      // The Plank: nackte Bretter, Umriss des Vorgängers, Kerben, Eimer für drei
  R(g,-1,-1,60,3,'rgba(0,0,0,.4)');[0,53].forEach(function(x){R(g,x,-13,5,13,O);R(g,x+1,-13,3,12,HOLZ[1])});R(g,-1,-30,59,18,O);for(i=0;i<3;i++){R(g,0,-29+i*5,57,5,['#8a6236','#7a5530','#83603a'][i]);R(g,0,-29+i*5,57,1,'#a87c48');R(g,0,-25+i*5,57,1,'#3a2414')}
  var u='#3a2010';R(g,4,-26,8,8,u);R(g,3,-24,10,5,u);R(g,13,-25,22,9,u);R(g,18,-29,15,3,u);R(g,18,-16,17,2,u);R(g,35,-25,18,3,u);R(g,35,-20,19,3,u);R(g,14,-24,20,1,'#5a3018');for(i=0;i<4;i++)R(g,20+i*8,-22+(i&1)*3,4,1,'#6a1c14');      // Umriss
  R(g,-1,-13,59,9,O);R(g,0,-12,57,7,'#5e4426');R(g,0,-12,57,1,'#8a6236');for(i=0;i<13;i++)R(g,6+i*3+(i/5|0)*2,-10,1,4,'#e0c890');R(g,5,-8,16,1,'#e0c890');      // Kerben je Toter
  R(g,40,-31,17,14,O);R(g,41,-30,15,12,'#5d5a4c');R(g,41,-30,15,2,'#7d7966');fleckEng(g,49,-23,4,'#5a1712');for(i=0;i<5;i++)R(g,41+i*3,-18,2,3+(i&1)*2,'#5d5a4c');      // zusammengelegte Decke
  eimer(g,66,0);pflock(g,59,-16,['1 FOR','3'],s)},
 function(g,s){var i,x;      // The Mattress: gestreiftes Drillich, Haare quellen heraus, Ohr auf dem Kissen, eigener Eimer
  R(g,-3,-1,65,3,'rgba(0,0,0,.4)');R(g,-5,-46,6,46,O);R(g,-4,-45,4,44,HOLZ[0]);R(g,-4,-45,1,44,HOLZ[3]);R(g,57,-30,6,30,O);R(g,58,-29,4,28,HOLZ[0]);R(g,-6,-48,8,4,O);R(g,-5,-47,6,2,HOLZ[3]);R(g,0,-13,58,7,O);R(g,0,-12,58,5,HOLZ[1]);R(g,0,-12,58,1,HOLZ[3]);
  R(g,-1,-31,59,20,O);R(g,0,-30,57,18,'#c9bd97');for(x=2;x<57;x+=6){R(g,x,-30,2,18,'#4a6480');R(g,x+3,-30,1,18,'#8a9aa4')}R(g,0,-30,57,1,'#e8dfbd');R(g,0,-14,57,2,'rgba(0,0,0,.28)');R(g,0,-19,57,1,'rgba(0,0,0,.18)');
  fleckEng(g,33,-24,8,'rgba(120,96,30,.75)');fleckEng(g,45,-17,5,'rgba(90,23,18,.8)');for(i=0;i<3;i++){x=[26,42,53][i];R(g,x,-13,5,3,'#1c120a');for(var k=0;k<7;k++)R(g,x-1+k,-11+(hs(k,i,s)*4|0),1,3+(hs(i,k,s)*5|0),['#3a2414','#7a4a20','#b08a4a'][i])}      // Haar
  R(g,1,-34,17,15,O);R(g,2,-33,15,13,'#d8cdaa');R(g,2,-33,15,2,'#f3ead0');R(g,2,-22,15,2,'#a89a74');R(g,8,-30,6,7,O);R(g,9,-29,4,5,'#e0a888');R(g,10,-28,2,3,'#a86450');R(g,9,-24,2,2,'#e0a888');R(g,11,-23,3,1,'#7a2018');eimer(g,67,0,'#6a5a20')},
 function(g,s){var i,x,c;      // The Clean One: Laken (von einer Seite sauber), Vorhang, Kerze, Glocke ohne Klöppel
  R(g,-9,-62,74,3,O);R(g,-8,-61,72,1,'#c9a640');for(x=-7;x<13;x++){c=Math.sin(x*.9)*.5+.5;var u=-8+Math.round(Math.sin(x*.7)*2);R(g,x,-59,1,59+u,c>.5?'#4f7a5e':'#3d6450')}R(g,-8,-59,1,49,O);R(g,13,-59,1,50,O);for(i=0;i<4;i++)R(g,-6+i*6,-61,2,3,'#e8cf6a');R(g,-7,-34,21,3,'#c9a640');      // Vorhang gerafft am Kopfende
  R(g,63,-62,3,62,O);R(g,64,-61,1,60,EISEN[1]);
  R(g,-3,-1,66,3,'rgba(0,0,0,.4)');[0,54].forEach(function(x){R(g,x,-12,4,12,O);R(g,x+1,-12,2,11,EISEN[1])});R(g,56,-38,5,38,O);R(g,57,-37,3,36,EISEN[2]);R(g,55,-40,7,4,O);R(g,56,-39,5,2,'#e8cf6a');
  R(g,-1,-32,60,23,O);R(g,0,-31,58,21,'#f1ecdc');R(g,0,-31,58,2,'#fffdf2');for(i=0;i<8;i++)R(g,20+i*5,-28+(i&1)*2,1,13,'#d3ccb6');R(g,0,-15,58,5,'#e2dac4');for(x=0;x<58;x+=4)R(g,x,-10,3,2,'#f1ecdc');      // Laken mit Saum
  fleckEng(g,50,-12,6,'rgba(120,96,30,.75)');fleckEng(g,41,-11,3,'rgba(122,32,24,.85)');R(g,53,-10,4,6,'rgba(120,96,30,.6)');      // die andere Seite
  R(g,1,-38,18,13,O);R(g,2,-37,16,11,'#fffdf2');R(g,2,-28,16,2,'#d3ccb6');
  R(g,66,-22,16,22,O);R(g,67,-21,14,20,HOLZ[0]);R(g,67,-21,14,2,HOLZ[3]);R(g,69,-14,10,1,HOLZ[2]);R(g,69,-8,10,1,HOLZ[2]);R(g,73,-12,2,2,'#e8cf6a');      // Tischchen
  R(g,68,-24,5,2,'#8d8468');R(g,69,-29,3,6,'#efe6cc');R(g,75,-28,6,5,O);R(g,76,-28,4,4,'#d9a93a');R(g,76,-28,1,4,'#fbe490');R(g,77,-30,2,2,'#d9a93a');R(g,75,-24,6,1,'#8a6a1e')}
];
function fleckEng(g,x,y,r,c){for(var d=-r;d<=r;d++){var w=Math.round(r*1.3*Math.sqrt(Math.max(0,1-d*d/(r*r)))-(d&1));if(w>0)R(g,x-w,y+Math.round(d*.6),2*w,1,c)}}
function pfuetzeKlein(g,x,y,b){for(var d=-4;d<=4;d++){var w=Math.round(b*Math.sqrt(Math.max(0,1-d*d/18)));R(g,x-w,y+d,2*w,1,d<-2?'#1c2412':'#39451e')}R(g,x-8,y-1,6,1,'#7d8c42');R(g,x+3,y+1,4,1,'#7d8c42')}
function bettMalen(g,q,x,y,s){g.save();g.translate(x,y);BETT[Math.max(0,Math.min(3,q|0))](g,s||q*7+3);g.restore()}
function bett(b,id){var q=b.guete,x=b.x,y=b.y;ding('bett-'+b.nr,{x:x-BK.l,fy:y,w:BK.w,h:BK.o,u:4,tief:26,male:function(g){bettMalen(g,q,BK.l,BK.o,b.nr*13+5);g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';if(station(id))toenen(g,id,0,0,BK.w,BK.h)}});
 var e=.02;
 if(q===0)K.leben({id:'kh-stroh-'+b.nr,rect:{x:x+18,y:y-19,w:32,h:12},fps:6,ebene:'sortiert',fy:y+e,male:function(g,t){var u=(t%7)/7,v=u<.5?u*2:2-u*2,h=(u>.12&&u<.42)||(u>.62&&u<.9)?1:0,px=Math.round(x+21+v*18),d=Math.floor(t*6)&1;if(!h)return;R(g,px,y-14-d,8,3,'#6f6138');R(g,px+1,y-15-d,6,2,STROH[2]);R(g,px+2,y-16-d,3,1,STROH[0]);R(g,px-2,y-12,3,1,STROH[d?0:2]);R(g,px+8,y-13+d,2,1,STROH[1])}});      // das Stroh bewegt sich
 if(q===1)K.leben({id:'kh-tropf-'+b.nr,rect:{x:x+69,y:y-60,w:5,h:50},fps:10,ebene:'sortiert',fy:y+e,male:function(g,t){var u=t%2.3;if(u<.55)R(g,x+71,Math.round(y-60+u*u*155),1,3,'#8a9a3a');else if(u<.75){R(g,x+69,y-13,2,1,'#b8c860');R(g,x+72,y-14,2,1,'#b8c860')}}});
 if(q===2)K.leben({id:'kh-fliegen-'+b.nr,rect:{x:x-2,y:y-50,w:28,h:26},fps:12,ebene:'sortiert',fy:y+e,male:function(g,t){for(var i=0;i<3;i++){var p=t*(2.4+i*.7)+i*2;R(g,Math.round(x+11+Math.sin(p)*10),Math.round(y-36+Math.cos(p*1.4)*9),1,1,'#120d09')}}});
 if(q===3)K.leben({id:'kh-kerze-'+b.nr,rect:{x:x+64,y:y-40,w:14,h:14},fps:7,ebene:'sortiert',fy:y+e,male:function(g,t){flamme(g,x+70,y-29,t,b.nr)}})}
function flamme(g,x,y,t,s){var f=hs(Math.floor(t*7),s,71),h=4+(f*3|0);R(g,x-3,y-h-1,7,h+2,'rgba(255,190,90,.14)');R(g,x-1+(f>.75?1:0),y-h,2,h,'#f09a2c');R(g,x-(f>.5?1:0),y-h+2,1,h-2,'#fbe7a0')}

// ══════ Etagen aufbauen ══════
var HAUS=null;      // Bild des aufgeschnittenen Hauses, zählt einmal zum Speicher
function shopAn(){var W=LAGE.shop,hx=M.x-RX,hy=M.y-RY,fy=M.fy-RY,P=PLAETZE.shop,T=TX.orte,lauf=LAUF;
 K.gehkarte.setze({x:0,y:0,w:W.w,h:W.h},2);K.gehkarte.setze({x:16,y:fy+4,w:W.w-32,h:20},1);
 // Nachbarschaft und alles vor dem Haus: dieselben fertigen Bilder wie oben, geteilt statt kopiert
 L4.bilder().forEach(function(b){if(!b.img||b.ebene==='boden'||b.id==='khh-haus'||b.id==='khh-nacht'||b.x-RX>=W.w||b.x+b.w<=RX||b.y-RY>=W.h||b.y+b.h<=RY)return;
  K.bild({id:'feld-'+b.id,x:b.x-RX,y:b.y-RY,w:b.w,h:b.h,fy:b.fy-RY,ebene:b.ebene,flach:b.flach,img:b.img})});
 // was über den Ausschnitt hinausragt, verschwindet hinter einem dunklen Rand
 [[-600,-500,1840,500],[-600,W.h,1840,500],[-600,0,600,W.h],[W.w,0,600,W.h]].forEach(function(q,i){var c=U.leinwand(1,1);R(c.getContext('2d'),0,0,1,1,W.farben[0]);K.bild({id:'kh-rand-'+i,x:q[0],y:q[1],w:q[2],h:q[3],ebene:'vorn',img:c})});
 var alt=null;L4.bilder().forEach(function(b){if(b.id==='khh-haus')alt=b.img});
 var haus=K.bild({id:'kh-haus',x:hx,y:hy,w:M.w,h:M.h,fy:fy,img:alt||U.leinwand(M.w,M.h)});
 // Raum in Häppchen vorzeichnen, dann Vorderwand weg
 var SR=U.leinwand(M.w,M.h),C=HAUS=L4._leinwand(M.w,M.h),S=H.schritte,q=[];function auf(c,f){q.push(function(){var g=c.getContext('2d');g.save();g.imageSmoothingEnabled=false;g.translate(-M.x,-M.y);f(g);g.restore()})}
 S.dach.forEach(function(f){auf(C,f)});S.raum.forEach(function(f){auf(SR,f)});q.push(function(){C.getContext('2d').drawImage(SR,0,0)});S.ruhe.forEach(function(f){auf(C,f)});
 q.push(function(){haus.img=C;haus._eigen=1;K.neuZeichnen();LEBEN=H.leben(K,hx,hy,{vorn:false,kenn:'kh-innen',S:{R:SR,F:null},fertig:function(){SR.width=SR.height=0;MS.fertig=true;K.neuZeichnen()}})});
 MS.fertig=false;MS.schritt=0;(function weiter(){if(lauf!==LAUF||!K)return;var t0=performance.now(),n=0;while(q.length&&(MS.sofort||!n||performance.now()-t0<1.5)){q.shift()();n++}MS.schritt=Math.max(MS.schritt,performance.now()-t0);if(q.length)root.requestAnimationFrame(weiter)})();
 function o(id,x,y,w,h){ort(id,T[id],{x:x-RX,y:y-RY,w:w,h:h})}
 o('buecher',107,868,56,66);o('diplome',164,872,19,22);o('skizzen',154,896,13,12);o('haken',184,870,9,16);o('tafel',194,875,35,22);o('glaeser',168,893,28,16);o('tresen',194,898,38,44);o('skelett',308,872,13,62);o('patienten',372,879,32,21);o('meissel',386,903,19,14);o('stuhl',350,879,36,68);o('uhr',409,875,14,14);o('wartebank',404,934,22,17);o('schaedeltafel',482,898,18,24);o('tuer',M.tuer.x,M.tuer.y,M.tuer.w,M.tuer.h);
 ort('treppab',{sub:T.treppe.sub,sign:T.treppe.sign},P.treppe,{name:fuell(T.treppe.name,{e:TX.assess.name})});
 var X=H.texte&&H.texte();if(X)H.schilder.forEach(function(s){if(X[s[0]]&&/^(hammer|schaedel|schild|beil|dachtafel|sarg|rohre|beet|kiste|karre|bank|fass|weiser)$/.test(s[0]))ort('khh-'+s[0],{name:X[s[0]].name,sub:X[s[0]].zeilen[0]},{x:s[1]-RX,y:s[2]-RY,w:s[3],h:s[4]})})}      // Texte aus KHH
function feldBoden(g,x0,y0,w,h){var c=D.createElement('canvas');c.width=w;c.height=h;L4._render(c.getContext('2d'),{cam:{x:x0+RX+w/2,y:y0+RY+h/2,z:1},bw:w,bh:h,dpr:1,nur:['-']});g.drawImage(c,x0,y0);c.width=0}
function kerzen(id,x,y,fy,s){K.leben({id:'kh-kerzen-'+id,rect:{x:x-12,y:y-15,w:25,h:17},fps:7,ebene:'sortiert',fy:fy+.4,male:function(g,t){[-7,0,7].forEach(function(d,i){var h=[6,8,4][(i+s)%3];if(i===2&&hs(t/6|0,s,72)<.3)return;flamme(g,x+d,y-h,t+i*.37,s+i)})}});
 anWand({x:x-26,y:y-34,w:52,h:44,male:function(g){schein(g,26,20,24,.8,'rgba(255,200,120,.06)');R(g,13,34,27,4,'#1f140b');R(g,14,34,25,2,HOLZ[0]);[-7,0,7].forEach(function(d,i){var h=[6,8,4][(i+s)%3];R(g,25+d,34-h,3,h,'#e6dcc0');R(g,27+d,34-h,1,h,'#b9ad8c');R(g,24+d,33,5,1,'#cfc4a4')});for(var i=0;i<9;i++)R(g,23-(i>>2),24-i*2,6+(i>>1),2,'rgba(0,0,0,.08)')}})}
function assessAn(){var L=LAGE.assess,S=TX.stationen,P=PLAETZE.assess.stationen;
 P.forEach(function(p,i){var t=S[i],y=(i<4?L.fy[0]:L.fy[1]),zl=umbruch(t.name,10,150),w=breite(zl,10)+16,c=p.x+16;kreideZahl(String(p.nr),c-w/2-44,y-92,38,p.nr);schild(c,y-92,zl,i,{px:10});gemalt(c,y-(zl.length>1?58:68),umbruch(t.sign,11,176),{px:11,seed:i+5,farbe:'#33180f',hell:1});
  ort('station-'+p.nr,t,{x:p.x-104,y:y-100,w:i===4?200:216,h:236-60},{flach:true,name:p.nr+'. '+t.name,sub:t.sub+' '+TX['station.leer']})});
 kerzen('a',560,L.fy[0]-52,L.fy[0],1);kerzen('b',720,L.fy[0]-52,L.fy[0],2);kerzen('c',306,L.fy[0]-44,L.fy[0],3);kerzen('d',970,L.fy[0]-44,L.fy[0],4);kerzen('e',306,L.fy[1]-44,L.fy[1],5);kerzen('f',960,L.fy[1]-44,L.fy[1],6);
 schild(MX,L.fy[1]-98,['Everyone Is Special.','We Checked. No.'],1,{px:10,farbe:'#dfe0cf',tinte:'#8e1f18'});
 anWand({x:MX-62,y:L.fy[1]-62,w:124,h:44,male:function(g){R(g,0,0,124,44,O);R(g,1,1,122,42,HOLZ[0]);R(g,3,3,118,38,'#27332d');R(g,61,5,1,34,'rgba(216,210,196,.6)');zeilen(g,[TX.strichliste[0]],31,5,9,8,KREIDE);zeilen(g,[TX.strichliste[1]],92,5,9,8,KREIDE);R(g,22,19,1,7,KREIDE);R(g,25,19,1,7,KREIDE);for(var i=0;i<23;i++){var z=i/12|0,k=i%12;R(g,67+k*4+(k/4|0),17+z*11,1,8,KREIDE)}for(z=0;z<2;z++)for(i=0;i<3;i++)R(g,66+i*17,20+z*11,15,1,KREIDE)}});
 ort('strichliste',TX['strichliste.ort'],{x:MX-62,y:L.fy[1]-62,w:124,h:44});
 schild(MX-72,L.fy[0]-104,TX['schild.stufe'],3,{px:8});
 wand('assess',{id:'kh-wand-a',x:40,w:1200,fy:L.fy[0],seed:71,treppe:{x:TXU,w:TW,hoehe:Math.round(MASS*1.55),stufen:9},fackeln:[],loecher:[70,1222]});
 wand('assess',{id:'kh-wand-b',x:40,w:1200,fy:L.fy[1],seed:77,bogen:true,treppe:{x:L.bogen.x,w:L.bogen.w,hoehe:Math.round(MASS*1.5),stufen:6},fackeln:[],loecher:[66]});
 K.gehkarte.setze({x:L.bogen.x-8,y:320,w:20,h:166},2);K.gehkarte.setze({x:L.bogen.x+L.bogen.w-14,y:320,w:26,h:168},2)}
function lampe(id,x,fy,y){K.bild({id:'kh-lampe-'+id,x:x-22,y:y-60,w:44,h:78,fy:fy,fuss:{x:x-22,y:fy-6,w:44,h:6},male:function(g){for(var i=0;i<46;i+=3)R(g,21+(i%2),i,2,2,i%2?EISEN[1]:EISEN[0]);for(i=0;i<13;i++){R(g,20-i*1.4,46+i,5+i*2.8,1,i<2?'#8d9aa0':i<11?'#5b686e':'#c9dbe0')}R(g,3,59,38,2,O);R(g,12,60,20,3,'#eafaff');R(g,8,60,28,1,'#bfe4f0');R(g,14,50,3,6,'#a8b8be')}})}      // Metzgerlampe über jedem Tisch
function tuchMalen(g,w,h,art){var x,i;R(g,4,h-3,w-6,5,'rgba(0,0,0,.4)');for(x=2;x<w-2;x++){var u=x/w,t=art?(u<.25?.62-u*.3:u<.6?.3+Math.abs(u-.42)*.5:.5+Math.sin(u*9)*.08):(.42+Math.sin(u*6.2+.4)*.16+(u>.62&&u<.74?-.24:0)),o=Math.round(h*t),un=h-4+Math.round(Math.sin(x*.21+art)*2+hs(x>>2,art,51)*3),f=Math.sin(x*.33+Math.sin(x*.07)*3);
   R(g,x,o-1,1,un-o+2,O);R(g,x,o,1,un-o,f>.55?'#d3cab0':f<-.55?'#9c937a':'#bbb298');R(g,x,o,1,2,'#e8e0c8');if(f<-.8)R(g,x,o+10,1,un-o-12,'#7d755f');if(x===2||x>=w-3)R(g,x,o,1,un-o,O)}
  g.globalCompositeOperation='source-atop';fleck(g,w*.34,h*.72,15,3+art,'rgba(110,28,20,.62)');fleck(g,w*.36,h*.74,9,5+art,'rgba(74,16,12,.6)');fleck(g,w*.7,h*.8,9,7+art,'rgba(116,92,30,.5)');for(i=0;i<5;i++)R(g,w*.28+i*7,h*.74,2,8+hs(i,art,52)*12,'rgba(110,28,20,.55)');g.globalCompositeOperation='source-over'}
function saalAn(){var L=LAGE.hall,fy=L.fy[0],P=PLAETZE.hall,S=TX.saal,D2=TX['saal.ding'];
 P.saal.forEach(function(p,i){var t=S[i],c=p.x+p.w/2;schild(c,fy-104,[t.name],i,{px:11});if(i<2)gemalt(c,fy-82,[t.sign],{px:10,seed:i+11,farbe:'#cfd8d6'});lampe(p.id,c,p.y+p.h/2,fy+18);K.gehkarte.setze({x:p.x-14,y:fy,w:p.w+28,h:p.y+p.h-fy+4},2);
  if(i>1){var w=p.w-14,h=i===2?78:70;ding('tuch-'+p.id,{x:p.x+7,fy:p.y+p.h,w:w,h:h,tief:40,male:function(g){if(i===2){R(g,w*.64,2,4,26,O);R(g,w*.64+1,3,2,24,HOLZ[0]);R(g,w*.58,0,22,6,O);R(g,w*.58+1,1,20,4,HOLZ[3])}else{R(g,w-34,8,20,4,O);R(g,w-33,9,18,2,EISEN[2]);R(g,w-18,2,5,10,O);R(g,w-17,3,3,8,'#8a5832');R(g,w-36,8,4,h-20,O);R(g,w-35,9,2,h-22,EISEN[1])}tuchMalen(g,w,h,i-2);
     var zl=umbruch(t.sign,8,86),sw=breite(zl,8)+12,sh=zl.length*10+7,x=Math.round(w/2-sw/2+(i===2?-6:8));R(g,x,h-sh-14,sw,sh,O);R(g,x+1,h-sh-13,sw-2,sh-2,'#cbb583');R(g,x+1,h-sh-13,sw-2,1,'#efe0b4');zeilen(g,zl,x+sw/2,h-sh-10,10,8,'#2a170c')}})}
  ort('saal-'+p.id,t,{x:p.x-6,y:i>1?fy-104:fy-104,w:p.w+12,h:p.y+p.h-fy+108},{flach:true,sub:t.sub+(t.leer?' '+t.leer:'')})});
 schild(MX-88,fy-60,TX['schild.lift'],2,{px:8});schild(MX+90,fy-62,['Nothing Goes','to Waste'],0,{px:9,farbe:'#dfe5e2',tinte:'#8e1f18'});
 [['LEFT',0],['ALSO LEFT',1]].forEach(function(k,i){var w=46,h=34,x=P.koerbe.x-8+i*50;ding('korb-'+i,{x:x,fy:P.koerbe.y-4+i*6,w:w,h:h,tief:10,male:function(g){var j,a;for(j=0;j<(i?5:4);j++){a=8+j*7;R(g,a,3+(j&1)*3,6,14,O);R(g,a+1,4+(j&1)*3,4,12,['#7a4a30','#c9a27a','#e6dcc0','#5d6a78','#8a5a3a'][j]);R(g,a+1,4+(j&1)*3,4,2,'#d8cdb0')}      // Stiefel, Holzbeine, Handschuhe
    for(j=0;j<20;j++){a=Math.round(j*.18);R(g,3+a,13+j,w-6-2*a,1,O);R(g,4+a,13+j,w-8-2*a,1,(j%4<2)?'#a88450':'#8a6a3c');for(var q=0;q<w-10;q+=6)R(g,5+a+q+(j%4<2?0:3),13+j,1,1,'#5a4224')}R(g,2,12,w-4,3,O);R(g,3,12,w-6,2,'#c39e62');var bw=miniB([k[0]])+5,bx=w-bw>>1;R(g,bx,19,bw,9,O);R(g,bx+1,20,bw-2,7,'#d8caa0');mini(g,[k[0]],w>>1,21,'#2a170c')}})});
 ort('koerbe',D2.koerbe,{x:P.koerbe.x-10,y:P.koerbe.y-36,w:100,h:40});ort('abfluss',D2.abfluss,{x:P.abfluss.x-18,y:P.abfluss.y-12,w:36,h:24});
 anWand({x:1150,y:fy-88,w:66,h:88,male:function(g){var x,y;for(y=0;y<88;y++){var h=y<26?Math.round(28*Math.sqrt(1-Math.pow((26-y)/26,2))):28;R(g,33-h-4,y,2*h+8,1,'#1b1512')}for(y=4;y<88;y+=8)for(x=-1;x<8;x++){var X=x*9-((y>>3)&1?4:0)+2,h2=y<26?Math.round(28*Math.sqrt(1-Math.pow((26-y)/26,2))):28;if(X<33-h2||X+8>33+h2)continue;R(g,X,y,8,7,['#7a4436','#6a3a2e','#854c3c'][hs(x,y,61)*3|0]);R(g,X,y,8,1,'rgba(255,220,180,.18)')}
   R(g,20,50,9,10,'#0a0707');R(g,18,54,4,4,'#4a2a20');R(g,23,53,2,2,'#c9b26a');R(g,27,53,1,2,'#c9b26a')}});      // zugemauert, ein Stein fehlt
 schild(1183,fy-106,[D2.zutuer.name],1,{px:8});ort('zutuer',D2.zutuer,{x:1150,y:fy-92,w:66,h:92});
 wand('hall',{id:'kh-wand-c',x:40,w:1200,fy:fy,seed:83,treppe:{x:TXU,w:TW,hoehe:Math.round(MASS*1.55),stufen:9},fackeln:[],loecher:[64]});
 K.leben({id:'kh-tropf-saal',rect:{x:P.abfluss.x-2,y:L.fy[0]+30,w:5,h:122},fps:10,ebene:'sortiert',fy:P.abfluss.y+2,male:function(g,t){var u=t%3.1,x=P.abfluss.x;if(u<.8)R(g,x,Math.round(L.fy[0]+30+u*u*182),1,3,'#9a2a1e');else if(u<1)R(g,x-2,P.abfluss.y,5,1,'#c04a38')}})}
function stationAn(id){var L=LAGE.wards,fy=L.fy[0],P=PLAETZE.wards,n=station(id),a=TX.station1,b=TX.station2,i;
 schild(200,fy-104,[a.name],0,{px:12});gemalt(420,fy-100,[a.sign],{px:13,seed:3+n,farbe:'#c9bfa4'});schild(870,fy-104,[b.name],1,{px:12,farbe:'#8a6d3a'});gemalt(985,fy-80,[b.sign],{px:12,seed:8+n,farbe:'#b9c0a4'});
 ort('ward-1',a,{x:44,y:fy-106,w:510,h:98},{flach:true});ort('ward-2',b,{x:726,y:fy-106,w:420,h:98},{flach:true});
 schild(MX-82,fy-52,n?umbruch(text(id).sign,8,66):TX['schild.lift'],2,{px:8});
 // Wäschekammer: Tür, die nie ganz zu ist
 anWand({x:1158,y:fy-86,w:64,h:86,male:function(g){R(g,4,6,56,80,O);R(g,6,8,52,78,'#8d8776');R(g,10,12,44,74,'#0a0605');R(g,46,14,8,72,'#1c120c');for(var i=0;i<5;i++){R(g,11+i*7,13,7,73,['#7a5a34','#6a4d2c','#83633b'][i%3]);R(g,11+i*7,13,1,73,HOLZ[3])}R(g,11,24,35,3,EISEN[0]);R(g,11,66,35,3,EISEN[0]);R(g,40,46,4,5,O);R(g,41,47,2,3,'#d9a93a');
   R(g,18,34,18,13,'#e9dcb6');mini(g,['STAFF'],27,38,'#7a2018');R(g,48,40,5,7,'#a8322c');R(g,49,38,3,3,'#a8322c');for(i=0;i<3;i++)R(g,49,60+i*7,4,2,'#3a2818')}});      // im Spalt hängt etwas Rotes
 ort('kammer',TX.kammer,{x:1158,y:fy-86,w:64,h:88});
 if(n)[0,1].forEach(function(j){var c=j?1080:340;anWand({x:c-20,y:fy-74,w:40,h:40,male:function(g){for(var i=0;i<4+n;i++){R(g,2+hs(i,j,n)*30,hs(i,j+3,n)*30,1,8,'rgba(216,210,196,.5)')}}})});
 wand(id,{id:'kh-wand-d',x:40,w:1200,fy:fy,seed:91+n*3,treppe:{x:TXU,w:TW,hoehe:Math.round(MASS*1.55),stufen:9},fackeln:n?[560,726].slice(0,n>2?1:2):[340,560,726,1128],loecher:[60,602,1140]});
 [[592,322],[688,322]].forEach(function(s,i){B.saeule(K,{id:'kh-saeule-'+i,x:s[0],fy:s[1]})});
 ding('triage',{x:MX-32,fy:P.triage.y+4,w:64,h:42,tief:12,male:function(g){R(g,3,40,58,4,'rgba(0,0,0,.4)');[5,54].forEach(function(x){R(g,x,20,5,22,O);R(g,x+1,20,3,21,HOLZ[1])});R(g,0,14,64,9,O);R(g,1,15,62,6,HOLZ[0]);R(g,1,15,62,1,HOLZ[3]);R(g,6,22,52,14,O);R(g,7,23,50,12,'#cbb583');mini(g,['TRIAGE'],32,26,'#7a2018');R(g,8,8,12,7,'#e9dcb6');R(g,9,10,9,1,'#7a6a4a');R(g,9,12,7,1,'#7a6a4a');R(g,40,6,9,9,O);R(g,41,7,7,7,'#6d7276');R(g,42,2,1,7,'#e8e0cc');R(g,45,3,1,6,'#e8e0cc');R(g,26,12,9,2,'#a9b4b6');R(g,34,11,5,3,'#6b3a24')}});
 ort('triage',TX.triage,{x:MX-32,y:P.triage.y-38,w:64,h:46});
 if(!root.L4KRANKENHAUS.betten)P.betten.forEach(function(b){var r={x:b.x-12,y:b.y-44,w:94,h:48};if(b.muster){bett(b,id);ort('bett-'+b.nr,TX.betten[b.guete],{x:b.x-14,y:b.y-62,w:96,h:66})}else ort('bett-'+b.nr,TX['bett.leer'],r,{name:fuell(TX['bett.leer'].name,{n:b.nr+1}),flach:true})});
 B.ratte(K,{id:'kh-ratte',x0:70,x1:540,fy:fy+2,seed:3+n,periode:Math.max(5,13-n*3)})}

// ══════ Übersicht: von weitem groß beschriftet, Kleines ruht (wie in der Halle der Toten) ══════
function name(t,x,y,px,mx){var zl=umbruch(t,px,mx),w=breite(zl,px)+10,h=zl.length*(px+2)+4,c=U.leinwand(w,h),g=c.getContext('2d');g.font=px+'px '+SCHR;g.textAlign='center';g.textBaseline='top';zl.forEach(function(q,i){g.fillStyle='#0b0a08';for(var a=0;a<8;a++)g.fillText(q,w/2+Math.round(Math.cos(a*.785)*2),2+i*(px+2)+Math.round(Math.sin(a*.785)*2));g.fillStyle='#eadfc0';g.fillText(q,w/2,2+i*(px+2))});
 NAMEN.push(K.leben({id:'kh-name-'+NAMEN.length,rect:{x:Math.round(x-w/2),y:Math.round(y-h/2),w:w,h:h},fps:.2,ebene:'oben',male:function(g){if(FERN)g.drawImage(c,this.rect.x,this.rect.y)}}))}
function namenAn(id){NAMEN=[];FERN=false;var a=art(id),P=PLAETZE[a];if(a==='assess')P.stationen.forEach(function(s,i){name(s.nr+' '+TX.stationen[i].name,s.x,s.y+4,26,220)});if(a==='hall')P.saal.forEach(function(s,i){name(TX.saal[i].name,s.x+s.w/2,s.y+(i>1?-52:74),26,220)});if(a==='wards'){name('Ward I',300,420,40,400);name('Ward II',980,420,40,400);name(TX.kammer.name,1150,180,20,120)}}
function fern(){if(!K||JETZT==='shop')return;var f=K.kamera().z<.5;if(f===FERN)return;FERN=f;K.lebendes().forEach(function(l){if(!/^kh-(stroh|tropf|fliegen|kerze|ratte)/.test(l.id))return;if(l.nah==null)l.nah=l.fps;l.fps=f?(/kerze/.test(l.id)?2:.5):l.nah});K.neuZeichnen()}

// ══════ Etagenschild am Rand ══════
function stil(){if(D.getElementById('khStil'))return;var s=D.createElement('style');s.id='khStil';s.textContent='#ludus4 .khEtagen{position:absolute;right:4px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:4px;max-height:96%;overflow-y:auto;z-index:1;overscroll-behavior:contain;scrollbar-width:none}'+
 '#ludus4 .khEtagen button{position:relative;flex:none;width:52px;min-height:48px;margin:0;padding:3px 2px;border:3px solid var(--rand);background:var(--papier);color:var(--tinte);font:inherit;line-height:1.05;cursor:pointer}#ludus4 .khEtagen b{display:block;font-size:17px}#ludus4 .khEtagen span{font-size:12px}#ludus4 .khEtagen button.an{background:var(--rand);color:var(--papier)}'+
 '#ludus4 .khEtagen i{position:absolute;top:-1px;right:-1px;min-width:17px;padding:1px 3px;background:#8e2a1c;color:#fff4dc;font-style:normal;font-size:12px;text-align:center}#ludus4 .khEtagen i:empty{display:none}'+
 '@media (max-width:700px){#ludus4 .khEtagen{right:0;left:0;top:auto;bottom:6px;transform:none;flex-direction:row;justify-content:safe center;max-height:none;overflow-x:auto;overflow-y:hidden;padding:0 4px}}'+
 '#ludus4 .l4u .l4karte{z-index:2}#ludus4 .l4karte.khKarte{max-height:62%;overflow:auto;overscroll-behavior:contain}#ludus4 .khRegal{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px}#ludus4 .khRegal button{min-height:48px;margin:0;padding:6px 6px 6px 14px;border:2px solid #1a110b;color:#f6e9c0;font:inherit;text-align:left;cursor:pointer;box-shadow:inset 5px 0 0 rgba(0,0,0,.28),inset 8px 0 0 #c9a650}#ludus4 .khKnoepfe{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#ludus4 .khKnoepfe button{min-height:44px}#ludus4 .khBlatt{display:block;width:176px;height:88px;margin:8px auto 0;image-rendering:pixelated}';D.head.appendChild(s)}
var ES=null;
function schildAn(){var f=D.querySelector('#ludus4 .l4u .l4u-feld'),h=D.querySelector('#ludus4 .l4u .l4u-hoch');if(h){h.textContent=TX.raus;h.setAttribute('aria-label','Leave the hospital')}if(!f)return;stil();ES=D.createElement('div');ES.className='khEtagen';ES.setAttribute('role','group');ES.setAttribute('aria-label',TX['etagen.titel']);
 ETAGEN.forEach(function(id){var b=D.createElement('button');b.type='button';b.dataset.etage=id;b.innerHTML='<b>'+(nr(id)?'−'+nr(id):'0')+'</b><span>'+ESC(text(id).kurz)+'</span><i></i>';if(id===JETZT){b.className='an';b.setAttribute('aria-current','true')}b.onclick=function(){gehe(id)};ES.appendChild(b)});f.appendChild(ES);zahlen();var a=ES.querySelector('.an');if(a&&ETAGEN.length>5){ES.scrollTop=a.offsetTop-80;ES.scrollLeft=a.offsetLeft-120}}
function zahlen(){if(!ES)return;[].forEach.call(ES.children,function(b){var id=b.dataset.etage,n=zaehle(id),i=b.querySelector('i'),t=n?String(n):'';if(i.textContent!==t)i.textContent=t;var l=schildname(id)+(n?', '+fuell(TX['zahl.titel'][art(id)],{n:n}):'');if(b.getAttribute('aria-label')!==l)b.setAttribute('aria-label',l)})}

// ══════ Wechsel ══════
var MS={wechsel:0,aufbau:0,fertig:false,schritt:0,sofort:false};
function kopf(){var d=U.karteVon(ORT);if(!d||d.id!==ID)return;var L=lage(JETZT),t=text(JETZT);d.name=schildname(JETZT);d.sign=t.sign;d.w=L.w;d.h=L.h;d.zoom=L.zoom;d.fokus=L.fokus;d.farben=L.farben;d.boden=JETZT==='shop'?feldBoden:bodenMaler(JETZT);d.treppe=null}
function gehe(id,o){etagenNeu();if(ETAGEN.indexOf(id)<0)return false;o=o||{};if(id===JETZT&&U.offen()===ID&&!o.neu)return true;var offen=U.offen()===ID;JETZT=id;kopf();if(offen){if(K&&K.karteZu)K.karteZu();U.oeffne(ID,{sofort:!!o.sofort})}return true}
function wegRaeumen(){LAUF++;REDE.still();if(LEBEN)LEBEN.ende();LEBEN=null;if(HAUS)HAUS.width=HAUS.height=0;HAUS=null;K=null;ES=null;NAMEN=[];wandWeg()}
function anmeldenKarte(k){wegRaeumen();K=k;etagenNeu();var id=JETZT,a=art(id),n=station(id),t0=performance.now();
 // Kleines auf Etage 0 und alle Dinge: der Finger trifft im Umkreis von 22 Bildschirmpunkten das Nächste (Regel 8)
 var tr=K.treffer;K.treffer=function(x,y){var t=tr(x,y);if(t&&t.figur)return t;if(t&&!t.ort.flach&&t.ort.box.w*K.kamera().z>=44&&t.ort.box.h*K.kamera().z>=44&&!/^kh-khh-schild/.test(t.ort.id)){var enger=naechster(x,y,0);return enger?{ort:enger}:t}var o=naechster(x,y,22/K.kamera().z);return o?{ort:o}:t};
 if(id==='shop')shopAn();else{B.gehkarte(K,grund(id),[{x:TXU+18,y:lage(id).fy[0]-58,w:28,h:66}]);if(a==='assess')assessAn();else if(a==='hall')saalAn();else stationAn(id);treppab(id,a==='wards'&&ETAGEN.indexOf(idVon(nr(id)+1))<0);treppauf(id);namenAn(id)}
 K.wegnetz(netz(a));schildAn();
 [].concat(AN[id]||[],a!==id?AN[a]||[]:[]).forEach(function(f){try{f(K,n)}catch(e){if(root.console)console.warn('KH '+id+':',e)}});
 var seit=1,ne=bettEtagen();U.takt(function(dt){seit+=dt;if(seit<.5)return;seit=0;fern();zahlen();var e=bettEtagen();if(e!==ne){ne=e;gehe(JETZT,{neu:true})}});
 MS.wechsel++;MS.aufbau=performance.now()-t0;melde(id)}
function naechster(x,y,r){var best=null,bd=1e9;K.orte().forEach(function(o){if(o.flach)return;var b=o.box,dx=Math.max(b.x-x,0,x-b.x-b.w),dy=Math.max(b.y-y,0,y-b.y-b.h),d=Math.hypot(dx,dy);if(d>r)return;d=d*1000+b.w*b.h*.01;if(d<bd){bd=d;best=o}});return best}
function melde(id){var e;try{e=new root.CustomEvent('kh:etage',{detail:{id:id}})}catch(x){return}root.dispatchEvent(e)}
function weg(von,nach){return K?K.weg(von,nach):null}
function anmelden(id,fn){(AN[id]=AN[id]||[]).push(fn);if(K&&(id===JETZT||id==='wards'&&art(JETZT)==='wards'))fn(K,station(JETZT));return true}

// ══════ Karten zum Antippen ══════
function karteEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function zeige(id,h,knoepfe){var k=karteEl();if(!k)return null;stil();k.className='l4karte karte khKarte';k.innerHTML='<button class="l4zu" aria-label="Close">×</button>'+h+(knoepfe&&knoepfe.length?'<div class="khKnoepfe"></div>':'');k.hidden=false;k.dataset.id=id;k.scrollTop=0;
 (knoepfe||[]).forEach(function(b){var x=D.createElement('button');x.type='button';x.className='knopf klein';x.textContent=b[0];x.onclick=function(e){e.stopPropagation();b[1]()};k.querySelector('.khKnoepfe').appendChild(x)});return k}
var RUECKEN=['#7c2f2a','#2f5561','#6d5a2a','#4a3560','#3d5a34','#8a5a2c','#23344e','#6b4024','#4a4a42'];
function regal(){var k=zeige('kh-buecher','<b>'+ESC(TX['buch.titel'])+'</b><br><span class="leise">'+ESC(TX['buch.unter'])+'</span><div class="khRegal"></div>');if(!k)return;var r=k.querySelector('.khRegal');TX.buecher.forEach(function(b,i){var x=D.createElement('button');x.type='button';x.style.background=RUECKEN[i%RUECKEN.length];x.textContent=b.t;x.onclick=function(e){e.stopPropagation();buch(i)};r.appendChild(x)})}
function buch(i){var b=TX.buecher[i];if(!b)return false;var k=zeige('kh-buch-'+i,'<b>'+ESC(b.t)+'</b><p class="l4schild">'+ESC(b.z)+'</p>'+(b.hammer?'<canvas class="khBlatt" width="88" height="44" aria-label="An open book. Both pages show a hammer."></canvas>':''),[[TX['knopf.zurueck'],regal]]);
 if(k&&b.hammer){var g=k.querySelector('canvas').getContext('2d');R(g,0,3,88,41,'#4a2a18');[2,45].forEach(function(x){R(g,x,1,41,40,'#e9dcb6');R(g,x,1,41,1,'#fff6d8');R(g,x+19,13,3,21,'#7a4c2a');R(g,x+10,8,21,9,'#5b646a');R(g,x+10,8,21,2,'#8b979b');R(g,x+8,36,25,1,'#a8976c')});R(g,43,1,2,40,'#a8976c')}return true}
function tipp(ev){var d=ev.detail||{};if(d.karte!==ID||!TX||!K)return;var id=d.id,k=karteEl();if(k)k.classList.remove('khKarte');function nimm(){if(ev.preventDefault)ev.preventDefault()}
 if(id==='kh-treppab'){nimm();gehe(idVon(nr(JETZT)+1))}else if(id==='kh-treppauf'){nimm();gehe(idVon(nr(JETZT)-1))}else if(id==='kh-buecher'){nimm();regal()}
 else if(id==='kh-tuer'){nimm();var t=TX.orte.tuer;zeige(id,'<b>'+ESC(t.name)+'</b><p class="leise">'+ESC(t.sub)+'</p>',[[TX['knopf.raus'],function(){U.zu()}]])}}
root.addEventListener('ludus4u:tap',tipp);

// ══════ Sprechblasen ══════ SPR4b (SPRECHBLASEN_FAHRPLAN.md): Doktor, Valeria, Grom und die Patienten reden mit L4BLASE (../sprechblase.js). kh-op, kh-tisch, kh-leben, kh-valeria und kh-stationen melden ihre Sätze hier,
// damit jede Datei die Blasen der anderen zählen kann. Notausschalter ?spr4b=0 (nur das Krankenhaus) und ?spr=0: dann malen sie ihre alten Blasen selbst.
var SPR4B=!/[?&]spr4b=0(?![0-9])/.test(root.location&&root.location.search||''),RED=[],LH=[-14,-23,-24,-25];      // LH: Körpermitte des Liegenden über der Fußlinie je Bettstufe (LAGEY in kh-betten.js)
var REDE={an:function(){return SPR4B&&!!root.L4BLASE},STEHT:61,SITZT:44,GROM:55,      // Scheitel über der Fußlinie
 // wer → Kopf (Funktion → {x,y} oder null), o: ms, weit, unten, meiden wie in L4BLASE.sag
 sag:function(quelle,wer,text,o){if(!K||!text)return null;var h=root.L4BLASE.sag(function(){return wer()},text,Object.assign({ruf:true,wo:K},o));if(h)RED.push({q:quelle,h:h});return h},
 fremde:function(quelle){RED=RED.filter(function(r){return r.h.lebt});return RED.filter(function(r){return r.q!==quelle}).length},
 still:function(){RED.forEach(function(r){r.h.zu()});RED=[]},
 bett:function(i,guete){var b=PLAETZE.wards.betten[i];return{x:b.x+9,y:b.y+LH[guete|0]-7,rx:9,ry:7,welt:true}}};      // der Kopf liegt links im Bett
root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id===ID){wegRaeumen();JETZT='shop';kopf()}});

function probe(o){PROBE=o||null;etagenNeu();return ETAGEN.length}
function lade(p){return root.fetch(BASIS+'../../'+p+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}
root.L4KRANKENHAUS={ETAGEN:ETAGEN,PLAETZE:PLAETZE,JE_ETAGE:JE,LIEGE:LIEGE,etage:function(){return JETZT},gehe:gehe,anmelden:anmelden,weg:weg,zahl:function(id,fn){ZAHL[id]=fn;zahlen()},zaehle:zaehle,bettMalen:bettMalen,bettKasten:BK,rede:REDE,buch:buch,karte:zeige,nr:nr,idVon:idVon,texte:function(){return TX},
 plaetze:function(id){return PLAETZE[art(id||JETZT)]},offen:function(){return U.offen()===ID},instanz:function(){return U.offen()===ID?K:null},probe:probe,mess:MS,
 speicher:function(){if(U.offen()!==ID)return 0;var b=U.speicher();if(LEBEN)b+=LEBEN.bytes();return b},
 bereit:lade('sprache/unten-krankenhaus-en.json').then(function(t){TX=t;var o=L4.ortVon(ORT);if(!o)return;U.karte({id:ID,ort:ORT,name:'',w:640,h:512,anmelden:anmeldenKarte});kopf();o.unten=true}).catch(function(e){if(root.console)console.warn('KH1:',e)})};      // der Abgang kommt erst mit der Karte: ohne sie bleibt der Medicus wie in KH0
})(typeof self!=='undefined'?self:this);
