// WAS DIE DATEI TUT: Die Band steht und spielt im Trainingskeller (KM4, KELLERMUSIK_FAHRPLAN.md): self.L4KELLERBAND. Stammplatz „The Loud Corner“ zwischen Treppe und Drillglocke: Podest, die Musiker, Musik, Untertitel, Karte.
// · Platz: PLATZ = vier feste Stellen, je Stelle die Musiker, die dort stehen können. FERTIG = wer schon einen Bildbogen hat: Gravius, Ruptura, Thud mit Gerald (KM11 trägt hier die anderen vier ein, dann wechselt die Besetzung je Übungsabschnitt,
//   nie während eines Stücks). Fehlt ein Bogen, bleibt die Stelle leer. Vor Rupturas Schwertspitze (48 Weltpunkte) steht niemand: Podest, Brett und SPITZE sind auf der Gehkarte gesperrt, die Wartenden aus UG1 stehen weiter unten.
// · Decke: Die Pfeifen von Gravius sind 97 hoch, der Bogen an der Wand hinter ihm 91 bis 96, im Scheitel 101. Er steht 86 vor der Wand, seine Spitze bleibt im Bild 72 unter dem Bogen; der Rauch zieht durch ein Loch im Gewölbe ab (kamin).
// · Bilder: Die Bögen wären entpackt über 60 MB und bremsten jedes Bild. Darum schneidet ein kleiner Hintergrundkern (SCHERE) nur die Folge aus, die gerade gebraucht wird: Stehen und Spielen bleiben (8 MB), Singen kommt mit dem ersten Gesang, Marotten nur solange sie laufen.
// · Stück: AT3KELLERTEXT wählt (nur aus GEBAUT), gerechnet wird in einem eigenen Hintergrundkern (barde/gesang-worker.js), der nach jedem Stück endet. Gespielt wird erst, wenn alles fertig ist, also ohne Aussetzer.
//   Das nächste Stück entsteht, während ein Instrumentalstück läuft. Im Speicher höchstens zwei. Ohne Ton (Knopf „Voice“ aus) spielen sie sichtbar weiter, dann wird nichts gerechnet.
// · Bild folgt dem Ton: spielen nach dem Schlag (vier Bilder je Schlag), wer länger schweigt, steht; wer singt, bekommt die Mundform aus dem Stück.
// · Wird ein Mann besungen, bleibt er bis zum Ende des Lieds an seinem Platz: keller.js fragt haelt() vor jedem Umverteilen, die Szenen aus UG6 leihen ihn nicht aus. Die Drillglocke beendet das Lied am Taktende, dann erst wird verteilt.
// · Nie zusammen mit dem Barden: Der schweigt unten schon, auftritt.js wartet zusätzlich auf klingt(). Beim Hinausgehen 1,2 s ausblenden, der Hintergrundkern endet sofort. Ein fertiges Stück bleibt drei Minuten liegen.
// · Unterwegs (KM5): keller-band-weg.js sagt, wann sie wohin marschiert; hier stehen nur die Haken (HAKEN). m.p = Ort des Musikers, m.platz = seine Stelle in PLATZ, m.links = gespiegelt. Stück, Rauch und Besetzungswechsel fragen WEG.
// Schnittstelle: lage() platz|marsch|halt|pause|essen|schlaf · ort() · besetzung() · lied() {name, art, zeile, takt, mann} oder null · schlag() 1 beim Trommelschlag, fällt auf 0 · weg() Somewhere Else · still() Silence · lauter() · haelt(glocke) · klingt() · podest(g).
// Texte sprache/keller-band-en.json. Notausschalter ?km=0 (alles), ?km4=0, ?km5=0 (sie bleibt auf dem Stammplatz).
(function(root){
'use strict';
var KE=root.L4KELLER,U=root.L4U,L4=root.L4,D=root.document;if(!KE||!U||!KE.malen||!D)return;
if(/[?&](ug|ug1|km|km4)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',WEG=null,WTX=null,OHNEWEG=/[?&]km5=0(?![0-9])/.test(root.location&&root.location.search||''),BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var Z=KE.malen,R=Z.R,hs=Z.hs,O='#191512',GEBAUT=['iterum','three','ashiron','ninthbell','shakestone','undersand','beneath','norest','vigil','ironbell','current','fjord','deep','giants','siren','hangar','oath','rift','abyss','arc','empire'];      // „onemore“ kommt dazu, sobald Thomas KM13 dafür freigibt
var PLATZ=[{id:'hinten',x:186,y:214,wer:['gravius','quietus']},{id:'rechts',x:232,y:250,wer:['ruptura','cordula']},{id:'vorn',x:178,y:251,wer:['ossian']},{id:'links',x:78,y:255,wer:['thud','tintina']}];
var FERTIG={gravius:1,ruptura:1,thud:1};
// stimme und spiel = Kürzel im Lied (Thud bewegt sich zu Trommel, Stiefel und Gerald, dem Dudelsack F), kopf = Scheitel für Sprechblasen, tw/th = Antippfläche, marotten = was ohne Mitspieler und ohne Möbel geht
var WER={gravius:{stimme:'G',spiel:'O',kopf:74,tw:20,th:88,schatten:62,marotten:['tuer','brot','lob','nachlegen','funken','nicken','weinen','socken']},
 ruptura:{stimme:'R',spiel:'R',kopf:64,tw:24,th:50,schatten:42,marotten:['finger','schleifen','funken','zahn','pflaster']},
 thud:{stimme:'T',spiel:'TSF',kopf:62,tw:32,th:56,schatten:54,marotten:['topf','puppe','nacht','freunde','weiter']},
 cordula:{stimme:'H',spiel:'H'},tintina:{stimme:'B',spiel:'B'},ossian:{stimme:'K',spiel:'K'},quietus:{stimme:null,spiel:'Q'}};
var PODEST={x:149,y:199,w:139,h:58},BRETT={x:44,y:244,w:60,h:14},SPITZE={x:232,y:238,w:56,h:16},MITTE={x:200,y:215};
var RUHE=75,VORLAUF=4,AUSKLANG=1.2,LANGSAM=240,LIEGT=180;
var TX=null,K=null,LEUTE=[],uhr=0,NR=0,DA=0,M={fehler:'',aussetzer:0,stuecke:0,rechenMs:0,kerne:0,szenen:0};
function T(k){var o=TX;k.split('/').forEach(function(x){o=o&&o[x]});return o}
function zf(){return Math.random()}      // nur Bild und Sprüche, kein Spielzufall
function wahl(l){return l[Math.floor(zf()*l.length)]}
function spiel(){return root.AT3SPIEL||null}
function quelle(){var L=root.L4LEUTE;return L&&L.quelle?L.quelle():null}
function tag(){var q=quelle();return q?Math.floor(q.uhr/1440):0}
function minute(){var q=quelle();return q?((q.uhr%1440)+1440)%1440:720}
function seed(){var q=quelle();return q&&q.seed!=null?q.seed>>>0:1}
function zeit(){return root.AT3KELLERTEXT?root.AT3KELLERTEXT.zeit(minute()):'tag'}
function ctxDa(){var S=spiel(),x=S&&S.stimme&&S.stimme(),c=x&&x.istAn()&&S.ton&&S.ton();return c||null}
function gesperrt(){return D.hidden||D.documentElement.classList.contains('hm')||!K||U.offen()!=='keller'||!K.laeuft()||!!(root.AT3Kampf&&root.AT3Kampf.offen)}

// ══════ Besetzung ══════
function besetzungFuer(slot,da){return PLATZ.map(function(p){var l=p.wer.filter(da);return l.length?l[((slot|0)%l.length+l.length)%l.length]:null})}
function kann(n){return !!FERTIG[n]&&root.L4KELLERBANDFIG&&!!root.L4KELLERBANDFIG.folge(n,'stehen')}
function abschnitt(){var q=quelle();return q?Math.floor(q.uhr/45):0}

// ══════ Podest und Kram ══════
// In den Boden gebacken (keller.js ruft podest in GRUND.stairs): zwei alte Türen quer, an jeder noch Bänder, Griff und Schlüsselloch
function podest(g){var P=PODEST,x0=P.x+1,b=P.w-2,i,j,F=[['#5a3f22','#6e4e2b','#3f2a14','#7d5a33'],['#6a4a28','#7d5a33','#4a3118','#8f693c'],['#523819','#664723','#38240f','#755330'],['#614424','#75532d','#432c15','#866138'],['#5a3f22','#6e4e2b','#3f2a14','#7d5a33']];
 R(g,P.x+3,P.y+P.h-1,P.w-2,4,'rgba(0,0,0,.35)');R(g,P.x,P.y,P.w,P.h,O);
 for(i=0;i<5;i++){var y=P.y+1+i*10,f=F[i];R(g,x0,y,b,9,f[0]);R(g,x0,y,b,1,f[1]);R(g,x0,y+8,b,1,f[2]);
  for(j=0;j<17;j++){var x=x0+2+Math.floor(hs(j,i,811)*(b-14));R(g,x,y+2+Math.floor(hs(i,j,812)*5),4+Math.floor(hs(j,9,813)*8),1,j%4?f[2]:f[3])}
  for(j=0;j<2;j++){var ax=x0+10+Math.floor(hs(j,i,814)*(b-24));R(g,ax,y+3,4,3,f[2]);R(g,ax+1,y+4,2,1,O)}      // Astlöcher
  for(j=0;j<9;j++)R(g,x0+Math.floor(hs(j,i,815)*(b-6)),y+3+(j&3),3,1,'rgba(200,170,120,.16)')}      // abgetretene Stellen
 var m=P.x+(P.w>>1);R(g,m,P.y+1,2,50,O);R(g,m+2,P.y+1,1,50,'#8f693c');
 [[P.x+9,0],[m-13,0],[m+10,1],[P.x+P.w-15,1]].forEach(function(q,k){var x=q[0];R(g,x,P.y+1,6,50,'#26272b');R(g,x+1,P.y+1,4,50,k&1?'#4b4d54':'#55565c');R(g,x+1,P.y+1,1,50,'#777a82');for(j=0;j<5;j++){R(g,x+2,P.y+4+j*10,2,2,'#9a9da5');R(g,x+2,P.y+6+j*10,2,1,'#26272b')}      // Eisenbänder
  for(j=0;j<7;j++)R(g,x+1+(hs(j,k,816)*3|0),P.y+3+(hs(j,k,817)*46|0),2,1,j&1?'#7a4526':'#5c3119')});
 var kx=m-28,ky=P.y+29;R(g,kx,ky,7,9,'#26272b');R(g,kx+1,ky+1,5,7,'#6b5a2c');R(g,kx+3,ky+2,2,3,'#050505');R(g,kx+3,ky+4,1,3,'#050505');      // Schlüsselloch
 var gx=m+24,gy=P.y+4;R(g,gx,gy,17,13,O);R(g,gx+1,gy+1,15,11,'#0a0706');for(j=0;j<3;j++){R(g,gx+3+j*5,gy,2,13,'#55565c');R(g,gx+3+j*5,gy,1,13,'#777a82')}R(g,gx+6,gy+6,1,1,'#f0c060');R(g,gx+10,gy+6,1,1,'#f0c060');      // vergittertes Fenster, unten wohnt schon jemand
 var hx=m+45;[[0,1],[-1,2],[-1,3],[0,4],[1,5],[2,5],[3,4],[4,3],[4,2],[3,1],[1,0],[2,0]].forEach(function(p){R(g,hx+p[0]*2,ky-4+p[1]*2,2,2,'#26272b');R(g,hx+p[0]*2,ky-4+p[1]*2,1,1,'#8b8e96')});      // Ring
 g.font='9px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='top';g.fillStyle='rgba(30,16,6,.8)';if(TX)g.fillText(TX.tuer,P.x+39,P.y+11);
 R(g,P.x+1,P.y+51,P.w-2,6,'#3a2614');R(g,P.x+1,P.y+51,P.w-2,1,'#7d5a33');for(j=0;j<14;j++)R(g,P.x+4+j*10,P.y+53+(j&1),5,1,'#2a1a0c');[8,68,128].forEach(function(x){R(g,P.x+x,P.y+53,2,2,'#9a9da5')});      // Vorderkante
 // Brett links unter der Tafel, davor und daneben Geralds Heu
 var B=BRETT;R(g,B.x+2,B.y+B.h-1,B.w,3,'rgba(0,0,0,.35)');R(g,B.x,B.y,B.w,B.h,O);for(i=0;i<2;i++){R(g,B.x+1,B.y+1+i*5,B.w-2,4,i?'#5a3f22':'#6a4a28');R(g,B.x+1,B.y+1+i*5,B.w-2,1,'#8f693c');for(j=0;j<7;j++)R(g,B.x+3+(hs(j,i,818)*48|0),B.y+3+i*5,5,1,'#3f2a14')}R(g,B.x+1,B.y+11,B.w-2,2,'#3a2614');
 for(i=0;i<46;i++){var a=hs(i,1,819),c=hs(i,2,819);R(g,Math.round(33+a*36),Math.round(249+c*11),3+(i&3),1,Z.STROH[i&3])}
 // Ruß vor der Esse, Steine aus dem Loch darüber, eine Pfütze Suppe
 for(i=0;i<26;i++)R(g,Math.round(192+hs(i,3,820)*34),Math.round(209+hs(i,4,820)*12),2+(i&1),1,'rgba(12,8,6,.4)');
 [[152,196,6,4],[159,197,4,3],[215,197,5,3]].forEach(function(s){R(g,s[0],s[1],s[2],s[3],O);R(g,s[0]+1,s[1],s[2]-2,s[3]-1,'#7a6a5a');R(g,s[0]+1,s[1],s[2]-3,1,'#9b8a76')})}
// Loch im Gewölbe zwischen dem Spruch und der Hausordnung, wo der Bogen am höchsten ist: Steine fehlen, darunter Ruß, der Rauch zieht hinaus
function kaminMalen(g){var i,y;for(i=0;i<34;i++){y=17+hs(i,1,821)*26;var b=3+(44-y)/5;R(g,Math.round(11-b+hs(i,2,821)*b),Math.round(y),Math.round(b),2,'rgba(8,6,5,.2)')}
 [[5,5,12,11],[3,7,16,7],[7,3,8,15]].forEach(function(q){R(g,q[0],q[1],q[2],q[3],'#040303')});
 [[0,5,4,4],[1,13,4,4],[17,6,4,5],[15,15,5,3],[5,1,4,3],[12,1,5,3]].forEach(function(q,k){R(g,q[0],q[1],q[2],q[3],O);R(g,q[0]+1,q[1]+1,q[2]-2,q[3]-2,k&1?'#4b423a':'#6a5d51')});R(g,10,7,1,1,'#c9d3e6');R(g,13,10,1,1,'#7f8aa6')}      // zwei Sterne, oder zwei Augen aus dem Stockwerk darüber
function schildMalen(g){var i;[6,40].forEach(function(x){for(i=0;i<6;i+=2)R(g,x+(i>>1&1),i,2,2,'#6a6b71')});R(g,2,46,45,2,'rgba(0,0,0,.35)');Z.brett(g,0,6,49,40,17,[21]);g.font='9px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='top';
 TX.schild.forEach(function(s,j){var y=[7,16,28,37][j]-1;if(j<2){g.fillStyle='#3a1f0e';g.fillText(s,25.5,y+.5);g.fillStyle='#fbe9bd'}else g.fillStyle='#1a0d05';g.fillText(s,24.5,y,46)});R(g,3,9,2,2,'#b9b2a0');R(g,43,9,2,2,'#b9b2a0')}
function fassMalen(g){var i;R(g,3,31,18,3,'rgba(0,0,0,.35)');      // Fass mit zerbrochenen Übungsschwertern für die Esse
 [[4,2,16],[8,0,18],[12,5,14],[15,1,17]].forEach(function(s,k){var x=s[0],y=s[1];R(g,x,y,4,s[2],O);R(g,x+1,y+1,2,s[2],['#a07844','#b98f55','#8a6338','#a98048'][k]);R(g,x+1,y+1,1,s[2],'#c79a5c');R(g,x+(k&1),y,2,2,O);R(g,x-2,y+8,8,2,O);R(g,x-1,y+8,6,1,'#6e4c2a')});
 R(g,2,15,17,17,O);[3,6,10,14].forEach(function(x,k){R(g,x,16,k<3?3:4,15,['#7a5630','#8a6338','#6e4c2a','#5e4426'][k]);R(g,x,16,1,15,'#a07844')});[18,27].forEach(function(y){R(g,2,y,17,3,'#26272b');R(g,3,y,15,1,'#777a82')});for(i=0;i<5;i++)R(g,4+i*3,22+(i&1)*2,2,1,'#4c3219')}
function wachsMalen(g){R(g,1,17,20,3,'rgba(0,0,0,.35)');R(g,0,7,20,12,O);R(g,1,8,18,10,'#7a5630');R(g,1,8,18,1,'#a07844');R(g,1,12,18,1,'#4c3219');      // Kiste mit gebrauchten Ohrstöpseln
 [[2,5,'#d9b75a'],[6,4,'#c99f42'],[10,5,'#e6cb7c'],[14,4,'#b98a34'],[16,6,'#d9b75a']].forEach(function(p){R(g,p[0],p[1],3,3,O);R(g,p[0]+1,p[1]+1,2,2,p[2]);R(g,p[0]+1,p[1]+1,1,1,'#f3e2a8')});
 R(g,3,9,14,9,O);R(g,4,10,12,7,'#e3d3a6');g.font='9px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='top';g.fillStyle='#6d1f15';g.fillText(TX.wachs,10.5,8)}
function pultMalen(g){var i;R(g,2,37,14,3,'rgba(0,0,0,.35)');R(g,7,16,3,20,O);R(g,8,16,1,20,'#94693b');[[2,34],[12,34]].forEach(function(p){R(g,p[0],p[1],4,3,O);R(g,p[0]+1,p[1]+1,2,1,'#6e4c2a')});R(g,4,33,10,2,O);      // Notenständer aus einem halben Schild
 var B=[10,14,16,17,18,18,18,18,17,17,16,16,15,14];B.forEach(function(b,y){R(g,0,2+y,b,1,O);R(g,1,2+y,b-2,1,y<5?'#7d3a2a':'#6a2f22');R(g,1,2+y,2,1,'#9a4c37')});for(i=0;i<6;i++)R(g,10+(i&1)*2-(i>>1),3+i*2,2,2,i&1?'#33220f':'#a07844');R(g,6,8,4,4,O);R(g,7,9,2,2,'#9a9da5');
 R(g,3,0,11,13,O);R(g,4,1,9,11,'#e3d3a6');R(g,4,1,9,1,'#f3e6c0');for(i=0;i<4;i++)R(g,5,3+i*2,7,1,'#8d7f5e');[[5,3],[7,5],[9,4],[10,8],[6,9]].forEach(function(p){R(g,p[0],p[1],1,2,'#1a0d05')});R(g,11,9,2,2,'#8e2a1c')}
function schaleMalen(g){R(g,1,8,14,2,'rgba(0,0,0,.35)');R(g,0,2,14,7,O);R(g,1,3,12,5,'#8a5a2e');R(g,1,3,12,1,'#b98250');R(g,2,4,10,2,'#3d2413');R(g,2,7,10,1,'#5c3a1c');R(g,6,3,4,3,O);R(g,6,3,3,2,'#cfc9ba');R(g,7,4,1,1,O)}
function kruegeMalen(g){[[0,3],[8,0],[15,4]].forEach(function(p,k){var x=p[0],y=p[1];R(g,x,y+8,7,2,'rgba(0,0,0,.35)');R(g,x,y,6,9,O);R(g,x+1,y+1,4,7,['#8f7a5c','#6d7f6a','#a0603c'][k]);R(g,x+1,y+1,1,7,'#c9b48c');R(g,x+1,y,4,1,k===1?'#efe8d6':'#3d2413');R(g,x+5,y+3,3,1,O);R(g,x+7,y+4,1,2,O);R(g,x+5,y+6,3,1,O)})}
function kram(k){
 k.bild({id:'km4-kamin',x:194,y:20,w:21,h:44,fy:128.1,ebene:'sortiert',flach:true,fuss:{x:176,y:124,w:2,h:2},male:kaminMalen});
 k.bild({id:'km4-schild',x:162,y:70,w:49,h:48,fy:128.2,ebene:'sortiert',flach:true,fuss:{x:186,y:124,w:2,h:2},male:schildMalen});
 k.bild({id:'km4-fass',x:267,y:197,w:21,h:35,fy:229,fuss:{x:269,y:225,w:17,h:4},male:fassMalen});
 k.bild({id:'km4-wachs',x:266,y:240,w:22,h:20,fy:256.5,fuss:{x:266,y:252,w:20,h:5},male:wachsMalen});
 k.bild({id:'km4-schale',x:206,y:246,w:16,h:11,fy:256,fuss:{x:206,y:252,w:14,h:4},male:schaleMalen});
 k.bild({id:'km4-kruege',x:178,y:237,w:24,h:15,fy:250,fuss:{x:178,y:246,w:22,h:4},male:kruegeMalen});
 k.bild({id:'km4-pult',x:154,y:209,w:19,h:41,fy:248,fuss:{x:156,y:244,w:14,h:4},male:pultMalen});
 // Socke am Schild: trocknet im Dampf der Pfeifen und schwingt
 k.leben({id:'km4-socke',rect:{x:165,y:113,w:44,h:18},fps:4,ebene:'sortiert',fy:128.4,male:function(g,t){[[169,0,'#8c8a7e','#b5b2a2'],[200,1.7,'#7d4a3a','#a5664f']].forEach(function(q){var s=Math.round(Math.sin(t*1.9+q[1])*1.6),x=q[0],y=114;R(g,x+1,y,3,2,'#b98f55');for(var i=0;i<9;i++)R(g,x+Math.round(s*i/9),y+1+i,6,1,O);for(i=0;i<8;i++){R(g,x+1+Math.round(s*i/9),y+1+i,4,1,q[2]);R(g,x+1+Math.round(s*i/9),y+1+i,1,1,q[3])}R(g,x+s,y+9,9,4,O);R(g,x+1+s,y+9,7,3,q[2]);R(g,x+1+s,y+9,3,1,q[3]);R(g,x+6+s,y+11,1,1,O)})}});
 // Rauch zieht aus der längsten Pfeife ins Loch
 k.leben({id:'km4-rauch',rect:{x:164,y:28,w:48,h:92},fps:6,ebene:'sortiert',fy:214.5,male:function(g,t){if(!da('gravius')||WEG&&!/stairs|bett/.test(WEG.stand().ort)||WEG&&WEG.lage()==='marsch')return;for(var i=0;i<4;i++){var u=(t*.23+i/4)%1,y=Math.round(116-u*82),r=Math.round(2+u*3),x=Math.round(176+u*u*28+Math.sin(u*7+i*2)*3*u);R(g,x-r,y-1,2*r,2,'rgba(150,142,134,'+(u<.8?.26:.12)+')');R(g,x-r+1,y-2,2*r-2,4,'rgba(150,142,134,.14)')}}});
 // Zwei Fliegen um Gerald
 k.leben({id:'km4-fliegen',rect:{x:26,y:190,w:44,h:26},fps:8,ebene:'sortiert',fy:251,male:function(g,t){for(var i=0;i<2;i++){var x=Math.round(47+Math.sin(t*2.3+i*2.6)*14+Math.sin(t*7+i)*3),y=Math.round(203+Math.cos(t*3.1+i)*6+Math.sin(t*9)*2);R(g,x,y,2,1,'#0d0a08');R(g,x+((t*8|0)&1),y-1,1,1,'rgba(200,205,215,.6)')}}});
 [['schild',{x:162,y:76,w:49,h:40}],['schale',{x:204,y:244,w:18,h:13}],['wachs',{x:265,y:241,w:23,h:17}]].forEach(function(o){var q=T('ort/'+o[0]),r=o[1];k.ort({id:'km4-'+o[0],name:q.name,sub:q.sub,platzhalter:false,rect:r,tuer:{x:200,y:262},anker:{x:r.x+r.w/2,y:r.y-2}})});
 k.ort({id:'km4-band',name:TX.name,sub:TX.sub,flach:true,platzhalter:false,rect:{x:PODEST.x,y:PODEST.y,w:PODEST.w,h:PODEST.h},tuer:{x:200,y:262},anker:{x:200,y:112}});
 [PODEST,BRETT,SPITZE].forEach(function(r){k.gehkarte.setze({x:r.x,y:r.y,w:r.w-1,h:Math.min(r.h,253-r.y)},2)})}
// Die Wartenden aus UG1 standen dort, wo jetzt das Podest ist
[[232,290],[262,300],[206,296],[46,284],[176,288],[150,302]].forEach(function(p,i){var w=KE.WARTE[i];if(w){w[0]=p[0];w[1]=p[1]}});

// ══════ Bildstreifen ══════
var SCHERE=null,STREIF={},FRAGT={},FEST={stehen:1,spielen:1,singen:1};
function schere(){if(SCHERE!==null)return SCHERE;SCHERE=false;if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||!root.createImageBitmap||!root.URL)return false;
 var c='self.onmessage=function(e){var d=e.data;fetch(d.url).then(function(r){return r.blob()}).then(createImageBitmap).then(function(b){var c=new OffscreenCanvas(d.w,d.h),g=c.getContext("2d");d.b.forEach(function(q){g.drawImage(b,q[0],q[1],q[2],q[3],q[4],q[5],q[2],q[3])});b.close();var m=c.transferToImageBitmap();self.postMessage({id:d.id,m:m},[m])}).catch(function(x){self.postMessage({id:d.id,fehler:String(x)})})}';
 try{SCHERE=new Worker(URL.createObjectURL(new Blob([c],{type:'text/javascript'})));SCHERE.onmessage=function(e){var d=e.data,f=FRAGT[d.id];delete FRAGT[d.id];if(!f)return;if(d.fehler){M.fehler=d.fehler;delete STREIF[f.k];f.nein()}else if(!STREIF[f.k]||STREIF[f.k]!==f){d.m.close()}else{f.m=d.m;f.ja()}};SCHERE.onerror=function(e){if(e.preventDefault)e.preventDefault();SCHERE=false;Object.keys(FRAGT).forEach(function(i){FRAGT[i].nein()});FRAGT={}}}catch(e){SCHERE=false}return SCHERE}
// Folge f von n bereitlegen → Versprechen. Ohne Hintergrundkern malt L4KELLERBANDFIG aus dem ganzen Bogen
function streif(n,f){var k=n+'/'+f,s=STREIF[k],B=root.L4KELLERBANDFIG,F=B.folge(n,f);if(s)return s.da;if(!F||!schere())return Promise.resolve();var x=0,y=0,h=0,w=0,l=F.b.map(function(_,i){var b=B.kasten(n,f,i);if(x+b[2]>2000){x=0;y+=h;h=0}var q=[b[0],b[1],b[2],b[3],x,y];x+=b[2];h=Math.max(h,b[3]);w=Math.max(w,x);return q});
 s=STREIF[k]={k:k,p:l,m:null};s.da=new Promise(function(ja,nein){s.ja=ja;s.nein=nein});s.da.catch(function(){});var id=++NR;FRAGT[id]=s;SCHERE.postMessage({id:id,url:new URL(BASIS+'keller-band-'+n+'.webp'+VQ,root.location.href).href,b:l,w:w,h:y+h});return s.da}
function streifWeg(k){var s=STREIF[k];if(!s)return;delete STREIF[k];if(s.m)s.m.close();s.m=null}
function streifenFrei(){Object.keys(STREIF).forEach(streifWeg);if(SCHERE){SCHERE.terminate();SCHERE=null}FRAGT={}}
function malen(g,n,f,k,x,y,links){var B=root.L4KELLERBANDFIG,s=STREIF[n+'/'+f],q,b;if(!s||!s.m){if(schere())return;B.male(g,n,f,k,x,y,links);return}q=s.p[k];b=B.kasten(n,f,k);if(!q||!b)return;if(links){g.translate(x,0);g.scale(-1,1);g.drawImage(s.m,q[4],q[5],q[2],q[3],-b[4],y-b[5],q[2],q[3]);g.scale(-1,1);g.translate(-x,0)}else g.drawImage(s.m,q[4],q[5],q[2],q[3],x-b[4],y-b[5],q[2],q[3])}
function streifMB(){var b=0;for(var k in STREIF)if(STREIF[k].m)b+=STREIF[k].m.width*STREIF[k].m.height*4;return b/1048576}

// ══════ Figuren ══════
function da(n){return LEUTE.some(function(m){return m.n===n})}
function finde(n){for(var i=0;i<LEUTE.length;i++)if(LEUTE[i].n===n)return LEUTE[i];return null}
function hin(platz,n){var B=root.L4KELLERBANDFIG,W=WER[n],p={x:platz.x,y:platz.y},m={n:n,p:p,platz:platz,links:false,g:null,f:'stehen',k:0,t:zf()*3,marotte:null};
 m.fig={id:'km4-'+n,x:p.x,y:p.y,fy:p.y,bw:58,bh:107,unten:6,tw:W.tw||24,th:W.th||54,art:'musiker',name:n,gleich:function(){return m.f+m.k+(m.links?'l':'')},
  male:function(g){g.scale(.5,.5);B.schatten(g,p.x*2,p.y*2-2,m.f==='kleingehen'?46:W.schatten||50);malen(g,n,m.f,m.k,p.x*2,p.y*2,m.links)},tippen:function(){angetippt(m)}};
 m.scheitel=function(){return LEUTE.indexOf(m)<0||!K?null:{x:p.x+(n==='gravius'?6:4)*(m.links?-1:1),y:p.y-(W.kopf||60)}};
 K.figur(m.fig);LEUTE.push(m);streif(n,'stehen').then(function(){return streif(n,'spielen')}).then(function(){if(K)K.neuZeichnen()},function(){});return m}
var SLOT=-1;
function besetze(){var B=besetzungFuer(SLOT=abschnitt(),kann);PLATZ.forEach(function(p,i){var alt=LEUTE.filter(function(m){return m.platz===p})[0];if(alt&&alt.n===B[i])return;if(alt){K.entferne(alt.fig.id);LEUTE.splice(LEUTE.indexOf(alt),1)}if(B[i])hin(p,B[i])})}
// Solange ein Streifen noch fehlt, bleibt das alte Bild stehen, nie eine Lücke
function zeig(m,f,k){if(f!==m.f&&schere()){var s=STREIF[m.n+'/'+f];if(!s||!s.m){if(!s)streif(m.n,f).catch(function(){});return}}m.f=f;m.k=k}
function marotte(m,f){var F=root.L4KELLERBANDFIG.folge(m.n,f),k=K,nr;if(!F||f==='stehen')return;nr=m.nr=(m.nr|0)+1;streif(m.n,f).then(function(){if(K!==k||LEUTE.indexOf(m)<0||m.nr!==nr||m.spaet&&uhr>m.spaet){aufraeumen(m,f);return}if(m.marotte&&m.marotte!==f)aufraeumen(m,m.marotte,true);m.marotte=f;m.t=0},function(){})}
// Streifen einer Marotte wieder hergeben, sobald sie vorbei ist
function aufraeumen(m,f,sofort){if(FEST[f])return;if(m.marotte===f&&!sofort)return;streifWeg(m.n+'/'+f)}
function marotteAus(m){var f=m.marotte;m.nr=(m.nr|0)+1;m.marotte=null;m.t=0;if(f){zeig(m,'stehen',0);aufraeumen(m,f)}}
function bisher(h,z){var a=0,b=h.length;while(a<b){var c=a+b>>1;if(h[c][0]<=z)a=c+1;else b=c}return a}
function schlagZeit(P,z){var T=P.tempo,b=0,i;for(i=0;i<T.length;i++){var a=T[i][0]+P.vor,e=i+1<T.length?T[i+1][0]+P.vor:1e9;if(z<=a&&i)break;b+=(Math.min(z,e)-a)*T[i][1]/60}return b}
var MITRUHE={weiter:1,tuer:1,kiefer:1};      // nicht mitten im Lied: das liest sich wie Reden oder Weitertrommeln
// Mund 0 bis 255 aus dem Lied → Mundform 0 bis 4 des Bogens
function mundform(v,t){return v<26?0:v<80?1:v<140?2:v<205?3:(t*3|0)&1?4:3}
// Alle Schläge eines Musikers, auch wenn er mehreres zugleich spielt (einmal je Stück zusammengelegt)
function schlaege(P,s){if(!P.keller)return null;var A=P.alle||(P.alle={});return A[s]||(A[s]=s.length<2?P.keller[s]||[]:s.split('').reduce(function(a,c){return a.concat(P.keller[c]||[])},[]).sort(function(a,b){return a[0]-b[0]}))}
function imLied(m,z){var P=S.P,W=WER[m.n],B=root.L4KELLERBANDFIG,F,k,v,h,i,s=P.kopf&&stueckBei(z),a=s&&W.stimme&&s.stimmen&&s.stimmen[W.stimme],vier=Math.floor(schlagZeit(P,z)*4+1e-3);
 if(a){i=Math.floor((z-s.mund0)/.02);var singt=false;for(k=Math.max(0,i-15);k<Math.min(a.length,i+16);k++)if(a[k]>25){singt=true;break}
  if(singt&&(!schere()||STREIF[m.n+'/singen']&&STREIF[m.n+'/singen'].m)){v=i>=0&&i<a.length?a[i]:0;F=mundform(v,z);if(m.f!=='singen'||m.mund!==F){m.mund=F;k=B.mundbild(m.n,'singen',F,m.f==='singen'?m.k+1:0);zeig(m,'singen',k)}return}}
 m.mund=-1;h=schlaege(P,W.spiel);F=B.folge(m.n,'spielen');
 if(!h||(i=bisher(h,z),i<h.length&&h[i][0]-z<.3||i&&z-h[i-1][0]<1.3)){zeig(m,'spielen',((vier%F.b.length)+F.b.length)%F.b.length);return}
 // Lange nicht dran (Solo eines anderen): eine Marotte, die sicher vor dem nächsten Einsatz fertig ist
 if(S.bis==null&&uhr>(m.wann||0)){m.wann=uhr+2+zf()*5;var L=WER[m.n].marotten.filter(function(f){var e=B.dauer(m.n,f)+.7;return !MITRUHE[f]&&(i<h.length?h[i][0]-z:S.P.dauer-z)>e});if(m.warte&&L.length){m.warte=false;m.spaet=uhr+.3;marotte(m,wahl(L))}else m.warte=true}
 F=B.folge(m.n,'stehen');zeig(m,'stehen',Math.floor(uhr*F.fps)%F.b.length)}
function figurenTakt(dt){var B=root.L4KELLERBANDFIG,z=S&&!S.halt&&!S.warte?liedzeit():null;LEUTE.forEach(function(m){m.t+=dt;if(z==null&&WEG&&WEG.bild(m))return;
  if(m.marotte){var F=B.folge(m.n,m.marotte),n=F.b.length,k=Math.floor(m.t*F.fps);if(k<n){zeig(m,m.marotte,k);return}marotteAus(m)}
  if(z!=null){imLied(m,z);return}
  if(m.n==='thud'&&NACHSCHLAG&&uhr<NACHSCHLAG.bis){var S8=B.folge('thud','spielen');zeig(m,'spielen',Math.floor((uhr-NACHSCHLAG.ab)/NACHSCHLAG.je*4)%Math.min(8,S8.b.length));return}
  F=B.folge(m.n,'stehen');zeig(m,'stehen',Math.floor(m.t*F.fps)%F.b.length)})}

// ══════ Rechnen im Hintergrund ══════
var KERN=null,N=null,S=null,TON=true;      // N = nächstes Stück {e, kopf, st, fertig}, S = laufendes, TON = false: dieses Gerät schafft es nicht, weiter nur im Bild
function kernAus(){if(KERN){clearTimeout(KERN.uhr);try{KERN.w.terminate()}catch(e){}KERN=null}}
function kaputt(L,t){M.fehler=t;kernAus();if(N===L){N.stumm=true;N.fertig=true}TON=false;if(root.console)console.warn('KM4 music:',t)}
function rechne(L){kernAus();if(!ctxDa()||!TON||typeof Worker==='undefined'){L.stumm=true;return}
 var w,id=++NR,t0=Date.now(),e=L.e;try{w=new Worker(BASIS+'../../barde/gesang-worker.js'+VQ)}catch(x){kaputt(L,String(x));return}
 KERN={w:w,uhr:setTimeout(function(){kaputt(L,'too slow')},LANGSAM*1000)};M.kerne++;L.st=[];
 w.onerror=function(x){if(x.preventDefault)x.preventDefault();kaputt(L,'core: '+(x.message||'failed'))};
 w.onmessage=function(x){var d=x.data||{};if(d.id!==id||N!==L)return;if(d.fehler)kaputt(L,d.fehler);else if(d.kopf)L.kopf=d.kopf;else if(d.stueck)L.st[d.stueck.k]=d.stueck;else if(d.fertig){L.fertig=true;L.seit=Date.now();M.rechenMs=Date.now()-t0;kernAus()}};
 w.postMessage({id:id,lied:{melodie:'keller-'+e.lied,namen:e.namen,strophe:e.strophe||undefined},seed:seed()})}

// ══════ Was kommt als Nächstes? ══════
var GESAGT=null,ZULETZT=null,GEFALLEN={tag:-1,ja:false},naechst=0,WUNSCH=false;
function gedaechtnis(){var X=root.AT3KELLERTEXT,t=tag();if(!GESAGT||GESAGT.tag!==t)GESAGT=X.neu(t,GESAGT);GESAGT.uhr=minute();GESAGT.da=GEBAUT;GESAGT.gefallen=GEFALLEN.tag===t&&GEFALLEN.ja;return GESAGT}
var MELD=[];
function melden(){if(!root.AT3KELLERTEXT)return Promise.resolve();if(GEFALLEN.tag!==tag())GEFALLEN={tag:tag(),ja:false};var s=spiel(),k=s&&s.kern&&s.kern();if(!k||!k.leute)return Promise.resolve();return k.leute({frage:'barde'}).then(function(r){MELD=r&&r.barde&&(r.barde.alt||[]).concat(r.barde.L||[])||[];GEFALLEN={tag:tag(),ja:root.AT3KELLERTEXT.gefallen(MELD,tag())}},function(){})}
function uebende(){var X=root.AT3KELLERTEXT,q=quelle(),W=KE.zuSehen(),A={},b;if(!q)return[];for(b in W)if(b!=='rest')(W[b]||[]).forEach(function(e){A[e.id]=e});return X.leute(q.per,A,tag(),MELD,[])}
function waehle(){var X=root.AT3KELLERTEXT,L=uebende(),e=X.waehle(L,null,seed(),gedaechtnis(),ZULETZT);
 if(!e&&WUNSCH&&zeit()!=='nacht'){var l=GEBAUT.filter(function(k){return X.LIEDER[k]&&X.LIEDER[k].art==='spiel'&&!(ZULETZT&&ZULETZT.lied===k)});if(l.length)e={lied:wahl(l),art:'spiel',mann:null,strophe:null,zugabe:true}}      // auf Zuruf auch ein zweites Mal am Tag
 if(!e)return null;e.namen=e.mann?[e.mann.ruf]:L.map(function(p){return X.rufname(p,L)}).filter(Boolean).slice(0,6);return e}
function passt(e){if(e.zugabe||WUNSCH)return zeit()!=='nacht';var X=root.AT3KELLERTEXT,z=zeit();return z==='vormittag'||z==='nachmittag'||z==='abend'&&!!X.LIEDER[e.lied].ruhig}
function stillHeute(){try{return root.localStorage.getItem('at3-km4-still')===seed()+':'+tag()}catch(e){return STILL===tag()}}
var STILL=-1;
function vorbereiten(){if(N||!root.AT3KELLERTEXT||!KE.zuSehen)return;if(GEFALLEN.tag!==tag()){melden();return}melden();var e=waehle();if(!e)return;N={e:e,kopf:null,st:[],fertig:false,seit:Date.now()};rechne(N);if(N.stumm)N.fertig=true}
function regie(){if(!TX||DA<2||S)return;if(stillHeute()){if(N){kernAus();N=null}return}
 if(N&&N.fertig&&!passt(N.e))N=null;
 if(N&&N.stumm&&TON&&ctxDa())N=null;      // Ton wurde inzwischen eingeschaltet
 if(N&&N.e.mann&&!uebende().some(function(p){return p.id===N.e.mann.id&&p.bereich===N.e.mann.bereich})){kernAus();N=null}      // er ist fort, das Lied passt nicht mehr
 if(!N&&uhr>1.5){if(uhr>=PRUEF){PRUEF=uhr+3;vorbereiten()}}
 if(N&&N.fertig&&uhr>=naechst&&!szeneLaeuft()&&(!WEG||WEG.darf(N.e,WUNSCH||N.e.zugabe)))beginne()}
var PRUEF=0;

// ══════ Abspielen ══════
var REGLER=null,AN=null,AUSGANG=null,takt=0,LAUTER=1,VOLL=1;      // REGLER = Entfernung und Lautstärke, S.g = dieses Stück
function mitte(){if(!WEG||!LEUTE.length)return MITTE;var x=0,y=0;LEUTE.forEach(function(m){x+=m.p.x;y+=m.p.y});return{x:x/LEUTE.length,y:y/LEUTE.length-20}}
function entfernung(){var c=K&&K.kamera(),MITTE=mitte();if(!c)return 0;var h=260/Math.max(.05,c.z),dx=c.x-MITTE.x,dy=c.y-MITTE.y;return 1/(1+(dx*dx+dy*dy+h*h)/(430*430))}
function pegel(){if(!REGLER)return;var v=(ctxDa()?1:0)*Math.min(1,entfernung()*1.25)*(LAUTER>1?1:.72);if(Math.abs(v-VOLL)>.015){VOLL=v;REGLER.gain.setTargetAtTime(v,AN.currentTime,.15)}}
function anschluss(c){if(AN===c&&REGLER)return;AN=c;REGLER=c.createGain();REGLER.gain.value=0;VOLL=0;REGLER.connect(c.destination)}
function stumm8(L){var j=NOTEN&&NOTEN.lieder[L.e.lied]||{tempo:[[0,110],[1,110]],takte:32,ausklang:2,teile:[]},b=j.tempo[1][1],d=j.takte*240/b+(j.ausklang||2);return{tempo:[[0,b]],vor:0,dauer:d,taktS:240/b,keller:null,kopf:null}}
var NOTEN=null;
function beginne(){var L=N,c=ctxDa(),e=L.e;N=null;WUNSCH=false;ZULETZT=e;if(!e.zugabe)GESAGT=root.AT3KELLERTEXT.merke(gedaechtnis(),e);M.stuecke++;LEUTE.forEach(marotteAus);szeneWeg();if(WEG){WEG.begonnen();LEUTE.forEach(function(m){streif(m.n,'spielen').catch(function(){})})}
 var h=L.kopf;S={L:L,e:e,ton:false,z:0,k:0,q:[],at0:0,g:null,halt:false,zeile:-1,P:h?{tempo:h.tempo,vor:h.vor,dauer:h.dauer,taktS:h.taktS,keller:h.keller,kopf:h}:stumm8(L)};
 if(!L.stumm&&c&&c.state!=='running'&&c.resume)c.resume();
 if(!L.stumm&&c&&c.state==='running'){anschluss(c);S.ton=true;abZeit(0)}
 if(h&&h.zeilen.length)LEUTE.forEach(function(m){if(new RegExp(WER[m.n].stimme||'-').test(h.wer.join('')))streif(m.n,'singen').catch(function(){})});
 clearInterval(takt);takt=setInterval(wache,250);
 if(e.art==='spiel'&&!stillHeute())setTimeout(function(){if(S&&S.L===L&&K)vorbereiten()},1500);
 untertitel(titel(e.lied),5)}
function titel(l){var k=root.AT3KELLERTEXT&&KTX&&KTX.titel[l]||l;return S&&S.e.art==='spiel'?T('lied/ohne').replace('{lied}',k):'“'+k+'”'}
function abZeit(z){var c=AN,k=S.P.kopf.start.length-1;while(k>0&&S.P.kopf.start[k]>z)k--;S.g=c.createGain();S.g.connect(REGLER);S.k=k;S.ab=z;S.at0=c.currentTime+.12-z;pegel();lege()}
function lege(){var c=AN,H=S.P.kopf,n=H.start.length;while(S.k<n&&S.at0+H.start[S.k]-VORLAUF<c.currentTime){var s=S.L.st[S.k],von=Math.max(0,S.ab-H.start[S.k]),at=S.at0+H.start[S.k]+von;
  if(at<c.currentTime+.005){M.aussetzer++;S.at0+=c.currentTime+.05-at;at=c.currentTime+.05}
  var b=c.createBuffer(1,s.pcm.length,H.sr),x=b.getChannelData(0),q=c.createBufferSource(),i;for(i=0;i<x.length;i++)x[i]=s.pcm[i]/32768;q.buffer=b;q.connect(S.g);q.start(at,von);S.q.push(q);
  q.onended=(function(q,l){return function(){try{q.disconnect()}catch(e){}var j=l.indexOf(q);if(j>=0)l.splice(j,1)}})(q,S.q);S.k++}}
function quellenAus(A){A.q.slice().forEach(function(q){q.onended=null;try{q.stop()}catch(e){}try{q.disconnect()}catch(e){}});A.q.length=0;if(A.g)try{A.g.disconnect()}catch(e){}A.g=null}
function liedzeit(){if(!S)return 0;return S.ton&&!S.halt?Math.max(0,AN.currentTime-Math.min(.3,AN.outputLatency||0)-S.at0):S.z}
// Läuft auch, wenn die Bildschleife steht: Nachschub, Anhalten bei verdecktem Bild, Ende
function wache(){if(!S)return;if(!K||U.offen()!=='keller'){verlassen();return}
 if(gesperrt()){if(!S.halt){S.z=liedzeit();S.halt=true;if(S.ton)quellenAus(S)}return}
 if(S.halt){S.halt=false;if(S.ton)abZeit(S.z)}
 if(S.ton){pegel();lege()}
 if(S.bis!=null?(S.ton?AN.currentTime>=S.bis:uhr>=S.bisUhr):liedzeit()>=S.P.dauer)ende()}
function ende(){var A=S,f=A&&A.nachher;if(!A)return;S=null;clearInterval(takt);if(A.ton)quellenAus(A);A.L.st=null;naechst=uhr+(f?20:RUHE)*(f&&f.lang?3:1);untertitel('');SZ_NAECHST=uhr+1.2;if(f&&f.dann)f.dann();else if(!f)NACH=true}
// Am Taktende aufhören, wie der Barde. nachher = {dann, lang}
function abbrechen(nachher){if(!S||S.bis!=null)return;var z=liedzeit(),P=S.P,r=P.taktS-((z-P.vor)%P.taktS+P.taktS)%P.taktS;if(r<.4)r+=P.taktS;S.nachher=nachher||{};S.bis=S.ton?AN.currentTime+r:1;S.bisUhr=uhr+r;
 if(S.ton){S.g.gain.setValueAtTime(1,S.bis-.3);S.g.gain.linearRampToValueAtTime(0,S.bis)}}
// Thud hört es immer zuletzt: vier Schläge allein, gerechnet, keine Aufnahme
var NACHSCHLAG=null;
function vierSchlaege(){var je=.55;NACHSCHLAG={ab:uhr+.3,bis:uhr+.3+4*je,je:je};var c=ctxDa();if(!c||c.state!=='running')return;anschluss(c);pegel();for(var i=0;i<4;i++){var t=c.currentTime+.3+i*je,o=c.createOscillator(),g=c.createGain(),p=c.createOscillator(),h=c.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(48,t+.12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i===3?.75:.6,t+.004);g.gain.exponentialRampToValueAtTime(.001,t+.32);p.type='triangle';p.frequency.value=i===3?1240:820;h.gain.setValueAtTime(0,t);h.gain.linearRampToValueAtTime(i===3?.12:.05,t+.002);h.gain.exponentialRampToValueAtTime(.0008,t+(i===3?.4:.05));o.connect(g);g.connect(REGLER);p.connect(h);h.connect(REGLER);o.start(t);p.start(t);o.stop(t+.45);p.stop(t+.45)}}
// Hinaus: 1,2 s ausblenden, sofort nichts mehr rechnen. Ein fertiges Stück bleibt liegen (LIEGT Sekunden), dann spielt sie beim nächsten Besuch gleich los
var BLENDET=0,liegt=0;
function verlassen(){var A=S;S=null;clearInterval(takt);clearTimeout(liegt);kernAus();if(N&&!N.fertig)N=null;
 if(A&&!N&&A.ton&&A.bis==null&&liedAnteil(A)<.5&&!A.e.mann){N=A.L;N.fertig=true;if(!A.e.zugabe&&GESAGT)GESAGT.lieder=GESAGT.lieder.filter(function(x){return x!==A.e.lied})}
 if(N&&!N.stumm)liegt=setTimeout(function(){if(!K)N=null},LIEGT*1000);else N=null;
 if(REGLER&&AN){var t=AN.currentTime,r=REGLER;try{r.gain.cancelScheduledValues(t);r.gain.setValueAtTime(r.gain.value,t);r.gain.linearRampToValueAtTime(0,t+AUSKLANG)}catch(e){}BLENDET=A&&A.ton&&A.q.length||WEG&&WEG.lage()==='marsch'&&VOLL>0?Date.now()+AUSKLANG*1000:0;REGLER=null;setTimeout(function(){if(A&&A.ton)quellenAus(A);try{r.disconnect()}catch(e){}},AUSKLANG*1000+80)}
 K=null;LEUTE=[];AKT=null;UT=null;NACHSCHLAG=null;WEG=null;streifenFrei()}
function liedAnteil(A){return A.ton&&!A.halt?(AN.currentTime-A.at0)/A.P.dauer:A.z/A.P.dauer}

// ══════ Stück, Zeile, Untertitel ══════
function stueckBei(z){var H=S.P.kopf,k=H.start.length-1;while(k>0&&H.start[k]>z)k--;return S.L.st&&S.L.st[k]||null}
var UT=null,utBis=0,utText='';
function untertitel(t,s){utText=t||'';utBis=uhr+(s||0);if(!K)return;if(!UT||!UT.isConnected){var f=D.querySelector('#ludus4 .l4u .l4u-feld');if(!f)return;css();UT=D.createElement('div');UT.className='km4ut';UT.setAttribute('aria-live','polite');f.appendChild(UT)}if(UT.textContent!==utText)UT.textContent=utText;UT.hidden=!utText}
function untertitelTakt(){if(!S){if(utText&&uhr>utBis)untertitel('');return}var z=liedzeit(),H=S.P.kopf,i;
 if(H&&H.zeilen.length){for(i=0;i<H.zeilen.length;i++){var q=H.zeilen[i];if(z>=q.von-.05&&z<q.bis+.35){if(S.zeile!==i){S.zeile=i;untertitel('“'+q.text+'”'+(q.sinn?' '+q.sinn:''),q.bis-z+.35)}return}}S.zeile=-1}
 var E=T('lied/'+S.e.lied),b=schlagZeit(S.P,z);if(E)for(var k in E)if(b>=+k&&b<+k+1&&S.wort!==k){S.wort=k;untertitel(E[k],4.5)}
 if(utText&&uhr>utBis)untertitel('')}
function css(){if(D.getElementById('km4Css'))return;var e=D.createElement('style');e.id='km4Css';
 e.textContent='#ludus4 .km4ut{position:absolute;left:8px;right:8px;bottom:10px;width:fit-content;max-width:min(520px,calc(100% - 16px));margin:0 auto;padding:4px 12px;box-sizing:border-box;background:rgba(14,10,8,.86);color:#f2dfae;font-family:inherit;font-size:20px;line-height:1.1;text-align:center;pointer-events:none;z-index:2}#ludus4 .km4ut[hidden],#ludus4 .l4rahmen:has(>.l4karte:not([hidden]))+.km4ut{display:none}'+
  '#ludus4 .km4k{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#ludus4 .km4k .knopf{flex:1 1 30%;min-height:44px;padding:4px 6px;font-size:18px;line-height:1.05}';D.head.appendChild(e)}

// ══════ Pause: kleine Szenen und Sprüche ══════
var AKT=null,SZ_NAECHST=4,SZ_LETZT={},NACH=false,GEREDET=0,LETZTER=-1;
function szeneLaeuft(){return !!AKT}
function szeneWeg(){if(AKT&&AKT.h)AKT.h.zu();AKT=null}
function neuer(t){var X=root.L4KSZENEN;return !X||!X.gesagt(t)}
function sagt(m,t,s){if(!t||!m)return null;if(root.L4KSZENEN)root.L4KSZENEN.merke(t);GEREDET=uhr;return U.ruf(m.scheitel,t,{ms:(s||Math.min(4,1.5+t.length*.05))*1000,stumm:true})}
function sichtbar(){if(!K)return false;var c=K.kamera(),b=c.cw/c.z/2,h=c.ch/c.z/2;if(WEG&&!WEG.daheim())return c.z>=.5&&LEUTE.some(function(m){return m.p.x>c.x-b&&m.p.x<c.x+b&&m.p.y-40>c.y-h&&m.p.y-40<c.y+h});return c.z>=.5&&c.x-b<288&&c.x+b>32&&c.y-h<258&&c.y+h>110}
function schritt(){var A=AKT,s=A&&A.l[A.i];if(!A)return;if(!s){AKT=null;return}var m=finde(s[0]);A.i++;if(!m){schritt();return}
 var d=s[1]!=='stehen'?root.L4KELLERBANDFIG.dauer(m.n,s[1]):0,r=s[2]?Math.min(4,1.5+s[2].length*.05):0,w=s[1]!=='stehen'?.42*d:0;
 m.spaet=0;if(d)marotte(m,s[1]);A.rede=s[2]?{m:m,t:s[2],um:uhr+w,s:r}:null;A.bis=uhr+Math.max(d*.95,w+r*.85)}
function szenenTakt(){if(AKT){if(AKT.rede&&uhr>=AKT.rede.um){AKT.h=sagt(AKT.rede.m,AKT.rede.t,AKT.rede.s);AKT.rede=null}if(uhr>=AKT.bis)schritt();return}
 if(S||uhr<SZ_NAECHST||WEG&&!WEG.daheim()||!sichtbar()||karteOffen())return;var X=root.L4KSZENEN;if(X&&X.laeuft&&X.laeuft().length>1){SZ_NAECHST=uhr+2;return}
 var nur=N&&N.fertig&&uhr+6>naechst&&!NACH,l=NACH?TX.nach:nur?TX.vor:null;
 if(l){NACH=false;l=l.filter(function(s){return da(s[0])&&neuer(s[1])});if(l.length){var q=wahl(l);AKT={l:[[q[0],q[0]==='gravius'&&l!==TX.vor&&zf()<.4?'nicken':'stehen',q[1]]],i:0};schritt()}SZ_NAECHST=uhr+(nur?20:3);return}
 var C=TX.szene.map(function(s,i){return i}).filter(function(i){var s=TX.szene[i];return !(uhr-(SZ_LETZT[i]==null?-1e9:SZ_LETZT[i])<240)&&s.every(function(b){return da(b[0])&&(!b[2]||neuer(b[2]))})});
 if(C.length&&zf()<.72){var i=wahl(C);SZ_LETZT[i]=uhr;AKT={l:TX.szene[i],i:0};M.szenen++;schritt()}
 else{var f=LEUTE.filter(function(m){return !m.marotte}),m;if(f.length){m=f[LETZTER=(LETZTER+1)%f.length];m.spaet=0;marotte(m,wahl(WER[m.n].marotten))}}
 SZ_NAECHST=uhr+2.2+zf()*2.5}

// ══════ Antippen und Karte ══════
function karteEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function karteOffen(){var k=karteEl();return !!k&&!k.hidden}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lageText(){if(stillHeute())return T('karte/ruhe');var l=WEG&&!S&&WTX&&WTX.karte[WEG.lage()];if(l)return l;if(S)return T('karte/spielt').replace('{lied}',KTX&&KTX.titel[S.e.lied]||S.e.lied)+(ctxDa()?'':' '+T('karte/stumm'));
 if(N&&!N.fertig)return T('karte/stimmt');if(N)return T('karte/pause');return T(zeit()==='abend'||zeit()==='nacht'?'karte/spaet':'karte/pause')}
function karte(kopf,sub,text){var k=karteEl();if(!k)return;css();var ruhe=stillHeute();
 k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+esc(kopf)+'</b><br><span class="leise">'+esc(sub)+'</span><p>'+esc(text||lageText())+'</p><div class="km4k">'+(ruhe?'<button class="knopf klein" data-km4="doch">'+esc(T('karte/doch'))+'</button>':['lauter','weg','still'].map(function(a){return'<button class="knopf klein" data-km4="'+a+'">'+esc(T('karte/'+a))+'</button>'}).join(''))+'</div>';
 k.hidden=false;k.dataset.id='km4-band';[].forEach.call(k.querySelectorAll('[data-km4]'),function(b){b.onclick=function(){var a=b.getAttribute('data-km4');karte(kopf,sub,API[a]())}})}
function angetippt(m){var q=T('wer/'+m.n)||{name:TX.name,sub:TX.sub};karte(q.name,q.sub);if(S&&S.ton)return;var l=(T('tipp/'+m.n)||[]).filter(neuer);if(!l.length)l=T('tipp/'+m.n);szeneWeg();var s=l&&l.length?wahl(l):'';
 m.spaet=0;if(!S&&(!WEG||/platz|halt/.test(WEG.lage())))marotte(m,wahl(WER[m.n].marotten));if(s)sagt(m,s)}
function lauter(){if(zeit()==='nacht')return wahl(T('antwort/lauter.nacht'));var voll=LAUTER>1&&S;LAUTER=2;pegel();if(!S){WUNSCH=true;PRUEF=0;naechst=Math.min(naechst,uhr+2)}return wahl(T(voll?'antwort/lauter.max':'antwort/lauter'))}
function weg(){var s=wahl(T('antwort/weg'));LAUTER=1;WUNSCH=false;if(WEG)WEG.fort();if(S)abbrechen({lang:true});else naechst=uhr+60;return s}
function still(){STILL=tag();try{root.localStorage.setItem('at3-km4-still',seed()+':'+tag())}catch(e){}WUNSCH=false;kernAus();N=null;if(S)abbrechen({dann:vierSchlaege});else vierSchlaege();return wahl(T('antwort/still'))}
function doch(){STILL=-1;try{root.localStorage.removeItem('at3-km4-still')}catch(e){}WUNSCH=true;PRUEF=0;naechst=uhr+2;return wahl(T('antwort/doch'))}
if(root.addEventListener){
 root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='keller'||d.id!=='km4-band'||!TX)return;e.preventDefault();karte(TX.name,TX.sub)});
 root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id==='keller')an();else if(K)verlassen()});
 root.addEventListener('ludus4u:zu',function(){if(K)verlassen()})}
if(D.addEventListener)D.addEventListener('visibilitychange',wache);

// ══════ Laden und Takt ══════
function skript(src,glob){return new Promise(function(ok,no){if(root[glob])return ok();var s=D.createElement('script');s.src=BASIS+src+VQ;s.onload=function(){ok()};s.onerror=function(){no(new Error(src))};D.head.appendChild(s)})}
function json(p){return root.fetch(BASIS+p+VQ).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}
var KTX=null;
// Erst beim ersten Besuch im Keller: Maler, Bildbögen, Auswahl. Ein fehlender Bogen lässt nur seine Stelle leer
function laden(){if(DA)return;DA=1;Promise.all([skript('keller-band-figuren.js','L4KELLERBANDFIG').then(function(){return Promise.all(Object.keys(FERTIG).map(function(n){return root.L4KELLERBANDFIG.laden(n).catch(function(e){M.fehler=String(e&&e.message||e);if(root.console)console.warn('KM4:',e)})}))}),
  skript('../../barde/kellertext.js','AT3KELLERTEXT').then(function(){return json('../../sprache/kellerband-en.json')}).then(function(j){KTX=root.AT3KELLERTEXT.texte(j)}),json('../../barde/kellerband.json').then(function(j){NOTEN=j}).catch(function(){}),
  OHNEWEG?null:Promise.all([skript('keller-band-weg.js','L4KELLERWEG'),json('../../sprache/keller-band-weg-en.json').then(function(j){WTX=j})]).catch(function(e){WTX=null;M.fehler=String(e&&e.message||e);if(root.console)console.warn('KM5:',e)})]).then(function(){return melden()}).then(function(){DA=2;if(K&&U.offen()==='keller'){besetze();losWeg()}},function(e){DA=0;M.fehler=String(e&&e.message||e);if(root.console)console.warn('KM4:',e)})}
// UG6 leiht sich Darsteller aus: den Besungenen nie
function szenenSchutz(){var X=root.L4KSZENEN;if(!X||!X.szenen)return;X.szenen.forEach(function(d){if(d.km4||!d.besetze)return;d.km4=true;var alt=d.besetze;d.besetze=function(){var w=alt.apply(this,arguments),h=besungen();if(!w||h==null)return w;return(w.l||w).some(function(c){return c&&c.id===h})?null:w}})}
function besungen(){return S&&S.e.mann?S.e.mann.id:null}
function an(){if(!TX)return;K=U.instanz();clearTimeout(liegt);uhr=0;LEUTE=[];AKT=null;UT=null;utText='';SZ_NAECHST=N?9:3+zf()*2;SZ_LETZT={};naechst=N?4:3;PRUEF=0;NACH=false;NACHSCHLAG=null;WUNSCH=false;REGLER=null;BLENDET=0;kram(K);laden();if(DA===2){besetze();losWeg()}szenenSchutz();melden();
 var ich=K;U.takt(function(dt){if(K!==ich)return;uhr+=dt;if(S&&!S.ton&&!S.halt)S.z+=dt;if(DA<2||!LEUTE.length)return;if(D.documentElement.classList.contains('hm')){figurenTakt(dt);return}
  if(!S&&!AKT&&SLOT!==abschnitt()&&(!WEG||WEG.daheim()))besetze();if(WEG)WEG.takt(dt);regie();szenenTakt();figurenTakt(dt);untertitelTakt()})}
function haelt(glocke){if(!S||!S.e.mann)return false;if(glocke&&S.bis==null){var m=finde('gravius');abbrechen({dann:function(){if(m&&K)sagt(m,wahl(T('glocke')))}})}return true}

// ══════ Haken für keller-band-weg.js (KM5) ══════
var WEGE=null;
function losWeg(){if(OHNEWEG||!WTX||!root.L4KELLERWEG||!LEUTE.length)return;if(!WEGE)WEGE=root.L4KELLERWEG.neu(HAKEN);WEG=WEGE;WEG.auf()}
var HAKEN={texte:function(){return WTX},karte:function(){return K},leute:function(){return LEUTE},finde:finde,uhr:function(){return uhr},uhrzeit:function(){var q=quelle();return q?q.uhr:0},minute:minute,tag:tag,zf:zf,wahl:wahl,neuer:neuer,
 rect:function(h){return KE.rect(h)},leuteJeHalle:function(){return KE.zuSehen()},folge:function(n,f){return root.L4KELLERBANDFIG.folge(n,f)},zeig:zeig,streif:streif,streifWeg:function(m,f){if(m.f!==f)streifWeg(m.n+'/'+f)},
 marotte:function(m){marotte(m,wahl(WER[m.n].marotten))},marotteAus:marotteAus,sagt:sagt,zuSehen:sichtbar,akt:szeneLaeuft,spielt:function(){return !!S},mann:function(){return N&&N.e.mann&&!stillHeute()?N.e.mann.bereich:null},
 stueckKommt:function(){return !!N&&!stillHeute()&&uhr>=naechst-8},
 klang:function(nr){var c=ctxDa();if(!c||c.state!=='running'||S||stillHeute())return;anschluss(c);pegel();if(VOLL>.02)root.L4KELLERWEG.klang(c,REGLER,c.currentTime+.03,nr,da('ruptura'))}};

var API=root.L4KELLERBAND={GEBAUT:GEBAUT,PLATZ:PLATZ,FERTIG:FERTIG,WER:WER,PODEST:PODEST,SPITZE:SPITZE,besetzungFuer:besetzungFuer,mundform:mundform,podest:function(g){if(TX)podest(g)},
 lage:function(){var l=WEG?WEG.lage():'platz';return l==='platz'?(S&&!S.halt?'platz':'pause'):l},ort:function(){return WEG?WEG.ort():'stairs'},_weg:function(){return WEG},besetzung:function(){return LEUTE.map(function(m){return m.n})},
 lied:function(){if(!S)return null;var z=liedzeit();return{name:S.e.lied,art:S.e.art,zeile:S.zeile,takt:Math.max(0,Math.floor(schlagZeit(S.P,z)/4)),mann:S.e.mann}},
 schlag:function(){if(!S||S.halt)return 0;var z=liedzeit(),h=S.P.keller&&S.P.keller.T,i;if(!h){var b=schlagZeit(S.P,z);return Math.exp(-(b-Math.floor(b))*60/S.P.tempo[0][1]/.12)}i=bisher(h,z);return i?Math.min(1,h[i-1][1])*Math.exp(-(z-h[i-1][0])/.12):0},
 weg:weg,still:still,lauter:lauter,doch:doch,haelt:haelt,klingt:function(){return !!S||Date.now()<BLENDET},mess:M,
 stand:function(){return{da:DA,uhr:uhr,z:S?liedzeit():null,dauer:S?S.P.dauer:null,ton:!!(S&&S.ton),halt:!!(S&&S.halt),kern:!!KERN,naechstes:N?{lied:N.e.lied,fertig:N.fertig,stumm:!!N.stumm,mann:N.e.mann}:null,um:naechst,laut:VOLL,akt:!!AKT,streifen:+streifMB().toFixed(2),leute:LEUTE.map(function(m){return{n:m.n,f:m.f,k:m.k,x:m.p.x,y:m.p.y,links:m.links}}),still:stillHeute()}},
 _probe:function(e){kernAus();N={e:Object.assign({art:'spiel',mann:null,strophe:null,namen:[]},e),kopf:null,st:[],fertig:false,seit:Date.now()};rechne(N);if(N.stumm)N.fertig=true;WUNSCH=true;naechst=uhr},
 _ausgang:function(){return REGLER},_stueck:function(){return S&&{kopf:S.P.kopf,st:S.L.st}},
 bereit:json('../../sprache/keller-band-en.json').then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('KM4 texts:',e)})};
})(typeof self!=='undefined'?self:this);
