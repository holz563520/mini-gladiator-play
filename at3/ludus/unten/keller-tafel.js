// WAS DIE DATEI TUT: Untergrund-Trainingsgelände, Schritt UG7 (UNTERGRUND_FAHRPLAN.md): Tafel und Drillglocke an der Treppe. self.L4KTAFEL, hängt als Bereich 'stairs' an L4KELLER.
// · Tafel: steht links neben der Treppe und zeigt mit Kreide, wie viele unten, oben und krank sind und wer sich diese Woche am meisten blamiert. Antippen öffnet ein Blatt mit drei Seiten:
//   wer gerade wo übt (L4KELLER.schicht, dieselbe Verteilung wie im Bild), was jeder zuletzt gelernt hat, Hall of Shame der Woche. Name antippen = Einzelheiten, „Show him“ fährt zu ihm.
//   UG8: Wer aus Platzgründen nicht gezeichnet wird, steht trotzdem in der Liste („at the back“); „Show him“ holt ihn nach vorn.
//   Gelerntes und Schande kommen nur aus den letzten sieben Tagesberichten (ludus/bericht.js, kern().berichtDaten()); hier wird nichts gespeichert und nichts am Spiel geändert.
// · Drillglocke: antippen, „Ring the bell“. Alle, die nicht krank sind (Gesundheit ab 50), kommen für einen Abschnitt (45 Spielminuten, mindestens 90 echte Sekunden) herunter und bekommen einen
//   Platz aus L4KPLAN; danach gilt wieder der Tagesplan. Den Ruf hält L4LEUTE.glocke (leute.js), keller.js verteilt danach. Nur fürs Auge: der Weltkern rechnet das Lernen weiter nach dem Tagesplan.
//   Wer im Bild ankommt, kommt einzeln hintereinander die Treppe herab (strom), nicht alle auf einmal.
// · Kosten: Tafel = eine kleine Leinwand, neu nur bei Schichtwechsel; Glocke = 17 fertige Drehbilder, bewegt sich nur nach dem Läuten, sonst ein Bild je fünf Sekunden. Blatt: HTML, nur solange offen.
// Texte sprache/unten-keller-tafel-en.json. Notausschalter ?ug7=0 (auch ?ug=0, ?ug3a=0): Treppe wie vorher, keine Glocke.
(function(root){
'use strict';
var KE=root.L4KELLER,U=root.L4U,L4=root.L4,D=root.document;if(!KE||!U||!KE.malen)return;
if(/[?&](ug|ug1|ug3|ug3a|ug7)=0\b/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var Z=KE.malen,R=Z.R,hs=Z.hs,KREIDE=Z.KREIDE,O='#2a1a0e',TX=null,KK=null,wurf=1;
var HALLEN=['pit','dummies','range','strength','wall','fists','course','beam','benches'];
var TAFEL={x:33,y:114,w:62,h:78,fy:198},GLOCKE={x:244,fy:196,hoch:70},RUHE=50;
function T(k){var o=TX;k.split('/').forEach(function(x){o=o&&o[x]});return o==null?k:o}
function fuelle(s,w){for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}
function t(k,w,i){var s=T(k);if(Array.isArray(s))s=s[(i==null?wurf++:i)%s.length];return fuelle(String(s),w)}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function vor(n){return String(n||'?').split(' ')[0]}
function LU(){return root.L4LEUTE||null}
function ruf(){var L=LU();return L&&L.glocke||null}
function quelle(){var L=LU();return L&&L.quelle?L.quelle():null}
function leute(){var q=quelle();return q&&q.per||{}}
function krank(p){return !!(p.ruht||p.hp!=null&&p.hp<RUHE)}

// ══════ Rechnung aus den Tagesberichten (rein, für Tests) ══════
// Zuletzt Gelerntes je Gladiator: der jüngste Bericht, in dem er geübt hat → {id: {t, orte, befehl, werte, blau}}
function zuletzt(L){var A={};(L||[]).forEach(function(b){var da={};function e(id){return da[id]||(da[id]={t:b.t,orte:[],befehl:false,werte:[],blau:0})}
 (b.o||[]).forEach(function(x){var q=e(x[0]);q.befehl=!!x[1];q.orte=x.slice(2)});(b.l||[]).forEach(function(x){e(x[0]).werte=x[1]});
 (b.v||[]).forEach(function(x){if(da[x[0]])da[x[0]].blau=x[1]});for(var id in da)A[id]=da[id]});return A}
// Übungskämpfe der Woche eines Gladiators. Zusatzkampf (nur) zählt nur für den ersten, wie beim Lernen
function bilanz(L,id){var r={s:0,v:0,r:0};(L||[]).forEach(function(b){(b.k||[]).forEach(function(k){if(k[0]!==id&&(k[1]!==id||k[2]))return;if(!k[3])r.r++;else if(k[3]===id)r.s++;else r.v++})});return r}
// Hall of Shame → [{art, id, name, n, m, gegner}], peinlichstes zuerst; gleiche Werte: kleinere Kennung. Jeder Titel nur, wenn es wirklich etwas zu schämen gibt
var MIN={verlierer:2,opfer:2,blau:5,bank:1,remis:2,medicus:1};
function schande(L){var N={},Z={verlierer:{},opfer:{},blau:{},bank:{},remis:{},medicus:{}},S={},G={},aus=[],k;
 function plus(a,id,n){Z[a][id]=(Z[a][id]||0)+n}
 (L||[]).forEach(function(b){for(k in b.N||{})N[k]=b.N[k];
  (b.k||[]).forEach(function(x){var a=x[0],g=x[1],beide=x[2]?[a]:[a,g];if(!x[3]){beide.forEach(function(i){plus('remis',i,1)});return}var v=x[3]===a?g:a;if(beide.indexOf(v)<0)return;plus('verlierer',v,1);plus('opfer',v+'/'+x[3],1)});
  (b.v||[]).forEach(function(x){plus('blau',x[0],x[1])});(b.m||[]).forEach(function(x){plus('medicus',x[0],x[2])});
  (b.s||[]).forEach(function(x){var s=S[x[0]]||(S[x[0]]=[0,0]);s[0]+=x[1];s[1]+=x[2]});
  var W={};(b.l||[]).forEach(function(x){W[x[0]]=x[1].reduce(function(s,w){return s+(w[0].indexOf('stats:')===0?w[2]-w[1]:0)},0)});
  (b.o||[]).forEach(function(x){if(x[2]==='benches')plus('bank',x[0],1);else{var g=G[x[0]]||(G[x[0]]=[0,0]);g[0]++;g[1]+=W[x[0]]||0}})});
 function bester(M,wert,min){var b=null;for(var i in M){var w=wert(M[i]);if(w==null||w<min)continue;if(!b||w>b.w||w===b.w&&parseInt(i,10)<parseInt(b.i,10))b={i:i,w:w}}return b}
 function rein(a,id,x){aus.push(Object.assign({art:a,id:+id,name:N[id]||'?'},x))}
 ['verlierer','opfer','blau'].forEach(function(a){var b=bester(Z[a],Number,MIN[a]);if(!b)return;var p=b.i.split('/');rein(a,p[0],{n:b.w,gegner:p[1]?N[p[1]]||'?':null})});
 var s=bester(S,function(x){return x[0]>=10&&x[1]<x[0]?1-x[1]/x[0]:null},0);if(s)rein('schuss',s.i,{n:S[s.i][1],m:S[s.i][0]});
 ['bank'].concat(Object.keys(G).length>2?['dumm']:[],['remis','medicus']).forEach(function(a){if(a==='dumm'){var d=bester(G,function(x){return -x[1]/x[0]},-1e9);if(d)rein(a,d.i,{n:(G[d.i][1]/G[d.i][0]/10).toFixed(1).replace(/\.0$/,'')});return}
  var b=bester(Z[a],Number,MIN[a]);if(b)rein(a,b.i,{n:b.w})});
 return aus}
// Wer ist wo: zählt aus der Verteilung des Augenblicks
function zaehle(W,per){var n=0,k=0,b,id,da={};for(b in W||{})if(b!=='rest')(W[b]||[]).forEach(function(e){if(!da[e.id]){da[e.id]=1;n++}});(W&&W.rest||[]).forEach(function(e){da[e.id]=1;n++});
 var alle=0;for(id in per){alle++;if(!da[id]&&krank(per[id]))k++}return{unten:n,krank:k,oben:Math.max(0,alle-n-k),alle:alle}}

// ══════ Berichte holen ══════
var BERICHTE=[],PROBE=null,holt=0;
function holen(dann){var nr=++holt,S=root.AT3SPIEL,K=S&&S.kern?S.kern():null,P=PROBE?Promise.resolve({L:PROBE}):K&&K.berichtDaten?K.berichtDaten():Promise.resolve(null);
 return P.then(function(d){BERICHTE=d&&d.L||[]},function(){}).then(function(){if(nr===holt){schreibe();if(dann)dann()}})}

// ══════ Tafel im Bild ══════
var BR=null;
function tafelAn(K){var q=TAFEL,c=U.leinwand(q.w,q.h+6);BR={c:c,key:''};
 K.bild({id:'ug7-tafel',x:q.x,y:q.y,w:q.w,h:q.h+6,fy:q.fy,fuss:{x:q.x+2,y:q.fy-5,w:q.w-4,h:5},img:c});K.gehkarte.setze({x:q.x-L4.RAND,y:q.fy-10,w:q.w+2*L4.RAND,h:14},2);
 K.ort({id:'ug7-tafel',name:T('ort.tafel').name,sub:T('ort.tafel').sub,sign:T('ort.tafel').sign,platzhalter:false,rect:{x:q.x,y:q.y,w:q.w,h:q.h+6},tuer:{x:q.x+q.w/2,y:q.fy+12},anker:{x:q.x+q.w/2,y:q.y-4}})}
function schreibe(){if(!BR||!KK)return;var n=zaehle(KE.schicht(),leute()),S=schande(BERICHTE),G=ruf(),an=!!(G&&G.nr()),s=S.length?vor(S[0].name):T('brett/niemand'),key=[n.unten,n.oben,n.krank,s,an].join('|');if(key===BR.key)return;BR.key=key;
 var g=BR.c.getContext('2d'),w=TAFEL.w,i;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,BR.c.height);
 var u=14;R(g,4,66+u,w-8,4,'rgba(0,0,0,.35)');[[6,0],[w-11,1]].forEach(function(p){R(g,p[0],44+u,5,25,O);R(g,p[0]+1,44+u,3,24,p[1]?'#6e4c2a':'#8a6338');R(g,p[0]+1,44+u,1,24,'#a98048')});R(g,11,61+u,w-22,3,O);R(g,11,61+u,w-22,1,'#8a6338');   // Beine mit Querholz
 R(g,0,1,w,57+u,O);R(g,1,2,w-2,55+u,'#7a5a34');R(g,1,2,w-2,1,'#a98048');R(g,1,55+u,w-2,2,'#5e4426');for(i=0;i<7;i++)R(g,4+(hs(i,1,701)*(w-14)|0),i&1?2:56+u,5+(i&3),1,'rgba(40,22,10,.45)');
 [[2,3],[w-4,3],[2,54+u],[w-4,54+u]].forEach(function(p){R(g,p[0],p[1],2,2,'#b9b2a0')});
 R(g,4,5,w-8,49+u,'#0f100e');R(g,5,6,w-10,47+u,'#20211f');for(i=0;i<20;i++)R(g,7+(hs(i,2,702)*(w-24)|0),8+(hs(i,3,702)*(43+u)|0),4+(hs(i,4,702)*9|0),1,'rgba(207,201,186,.07)');      // verwischte Kreide
 g.font='9px "AT3 Text",monospace';g.textBaseline='top';g.textAlign='center';g.fillStyle='#f3dfa8';g.fillText(T('brett/titel'),w/2,7,w-12);R(g,8,17,w-16,1,'#77736a');
 [['unten',n.unten],['oben',n.oben],['krank',n.krank]].forEach(function(z,j){var y=19+j*9;g.textAlign='left';g.fillStyle=KREIDE;g.fillText(T('brett/'+z[0]),8,y);g.textAlign='right';g.fillStyle=z[0]==='unten'&&an?'#f0a080':KREIDE;g.fillText(String(z[1]),w-8,y)});
 R(g,8,47,w-16,1,'#77736a');g.textAlign='center';g.fillStyle='#9d988b';g.fillText(T(an?'brett/mittag':'brett/schande'),w/2,48,w-12);g.fillStyle='#e0806a';g.fillText(an?T('brett/aus'):s,w/2,57,w-12);
 R(g,32,57+u,16,2,'#4a331c');R(g,34,56+u,6,2,'#e8e2d2');R(g,33,55+u,2,2,'#e8e2d2');R(g,39,55+u,2,2,'#e8e2d2');R(g,42,56+u,4,1,'#d9705a');                             // Ablage: die Kreide ist ein Fingerknochen
 KK.neuStelle('ug7-tafel')}

// ══════ Glocke im Bild ══════
var GL=null,GW=44,GH=46,DREH=17,ACHSE=5;      // Drehbilder −56° … 56°
function glockeMalen(g){var B=['#fbe7a0','#e0b23c','#b08428','#7c5a14','#4d3609'],y,o='#2b1d08';      // Achse bei 0,0
 R(g,-3,-3,6,7,o);R(g,-2,-2,4,5,'#55565c');R(g,-2,-2,1,5,'#8f9096');
 var P=[4,6,7,8,8,9,9,9,9,10,10,10,11,11,12,13,14,14];for(y=0;y<P.length;y++){var b=P[y],yy=4+y;R(g,-b-1,yy,2*b+2,1,o);R(g,-b,yy,2*b,1,B[2]);R(g,-b+1,yy,3,1,B[1]);R(g,-b+2,yy,1,1,B[0]);R(g,b-4,yy,3,1,B[3]);R(g,b-1,yy,1,1,B[4])}
 R(g,-4,3,8,1,o);R(g,-13,22,26,1,o);R(g,-11,8,22,1,'rgba(0,0,0,0)');R(g,-9,11,18,1,B[3]);R(g,-9,12,18,1,B[1]);R(g,-11,18,22,1,B[3]);
 [[3,5],[4,6],[3,7],[4,8],[5,9],[4,10]].forEach(function(p){R(g,p[0],p[1],1,1,o)});[[-6,14],[-5,15],[-7,16],[5,15],[6,16],[-8,20],[8,19]].forEach(function(p,i){R(g,p[0],p[1],2+(i&1),1,'#4f8a6a')});      // Sprung und Grünspan
 R(g,1,13,6,5,'#3d2413');R(g,2,14,4,3,'#74482a');[1,3,5].forEach(function(x){R(g,x,12,1,1,'#d9c9a0');R(g,x,18,1,1,'#d9c9a0')})}      // mit Leder geflickt. Eine Glocke.
function kloeppel(g,x,y){R(g,x-1,y-6,3,9,O);R(g,x,y-6,1,9,'#efe6cf');R(g,x-3,y+2,7,5,O);R(g,x-2,y+3,2,3,'#efe6cf');R(g,x+1,y+3,2,3,'#d8ccac');R(g,x,y+3,1,2,'#efe6cf')}      // Oberschenkelknochen
function gestellMalen(g){var i,w=76,h=GLOCKE.hoch+8;      // Fußpunkt bei 38, hoch
 R(g,5,h-8,66,5,'rgba(0,0,0,.35)');
 [[10,0],[61,1]].forEach(function(p){var x=p[0];R(g,x-6,h-9,17,6,O);R(g,x-5,h-8,15,4,'#5c3e21');R(g,x-5,h-8,15,1,'#94693b');R(g,x-1,10,7,h-16,O);R(g,x,10,5,h-17,p[1]?'#5f4326':'#6e4c2a');R(g,x,10,2,h-17,p[1]?'#7a5630':'#94693b');R(g,x+4,10,1,h-17,'#3f2a15');
  for(i=0;i<6;i++)R(g,x+1+(hs(i,x,703)*3|0),16+i*9,1,4,'rgba(30,18,8,.5)')});
 for(i=0;i<9;i++){R(g,15+i,20-i,3,3,O);R(g,15+i,19-i,3,2,'#7a5630');R(g,58-i,20-i,3,3,O);R(g,58-i,19-i,3,2,'#6a4726')}      // Streben
 R(g,3,5,70,9,O);R(g,5,6,66,7,'#7a5630');R(g,5,6,66,2,'#a07844');R(g,5,12,66,1,'#4c3219');R(g,3,7,2,4,'#5c3e21');R(g,71,6,2,5,'#5c3e21');for(i=0;i<8;i++)R(g,8+i*8+(hs(i,1,704)*4|0),8+(i&1)*2,5,1,'rgba(40,22,10,.4)');
 R(g,34,4,8,11,O);R(g,35,5,6,9,'#55565c');R(g,35,5,6,1,'#8f9096');                                                                             // Eisenband mit Achse
 for(i=0;i<11;i++)R(g,11,27+i*3+(i/5|0)*2,i%5===4?4:3,1,'#d9c08c');                                                                 // Strichliste verdorbener Mittagessen
 // Schild am rechten Pfosten, das mittlere Wort ist durchgestrichen
 var s=T('schild'),sx=50,sy=37;R(g,sx+12,sy-3,2,4,'#8f9096');R(g,sx,sy,26,32,O);R(g,sx+1,sy+1,24,30,'#94703f');R(g,sx+1,sy+1,24,1,'#b98f55');R(g,sx+1,sy+10,24,1,'#6b4d2c');R(g,sx+1,sy+21,24,1,'#6b4d2c');
 g.font='9px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='top';g.fillStyle='#1a0d05';s.forEach(function(q,j){g.fillText(q,sx+13,sy+1+j*10,23)});for(i=0;i<21;i++)R(g,sx+3+i,sy+18-(i/4|0),1,1,'#c0301c')}
function suppeMalen(g){R(g,2,9,30,4,'#6b5a2c');R(g,6,7,24,8,'#7d6a34');R(g,9,8,14,5,'#94803f');[[12,9,'#b5562e'],[18,11,'#5f7a35'],[24,10,'#b5562e'],[9,12,'#e8e2d2']].forEach(function(p){R(g,p[0],p[1],2,2,p[2])});      // umgekippte Suppe, sie war gerade serviert
 [[3,3],[2,5],[1,6],[1,6],[1,6],[1,6],[1,6],[2,5],[3,3]].forEach(function(p,y){R(g,28-(y>1&&y<7?1:0),1+y,11-p[0]+1,1,O);R(g,28,1+y,10-p[0],1,y<2?'#a8704a':y>6?'#5a341c':'#7a4a2a')});[2,4,4,4,4,4,2].forEach(function(b,y){R(g,27,2+y,b,1,'#3a2212')});      // die Schüssel liegt auf der Seite
 R(g,12,15,14,2,O);R(g,12,15,13,1,'#a07844');R(g,8,14,5,4,O);R(g,9,15,3,2,'#8a6338')}
function glockeAn(K){var q=GLOCKE,x0=q.x-38,y0=q.fy-q.hoch-4,c=U.leinwand(GW*DREH,GH),g=c.getContext('2d'),roh=D.createElement('canvas'),i;roh.width=roh.height=64;var rg=roh.getContext('2d');rg.translate(32,32);glockeMalen(rg);g.imageSmoothingEnabled=false;
 for(i=0;i<DREH;i++){g.save();g.beginPath();g.rect(i*GW,0,GW,GH);g.clip();g.translate(i*GW+GW/2,ACHSE);g.rotate((i-(DREH-1)/2)*7*Math.PI/180);g.drawImage(roh,-32,-32);g.restore()}
 K.bild({id:'ug7-gestell',x:x0,y:y0,w:76,h:q.hoch+8,fy:q.fy,fuss:{x:x0+4,y:q.fy-6,w:68,h:6},male:gestellMalen});K.gehkarte.setze({x:x0-12,y:q.fy-12,w:95,h:16},2);
 K.bild({id:'ug7-suppe',x:q.x-30,y:q.fy+10,w:42,h:20,ebene:'hinten',flach:true,male:suppeMalen});
 var ax=q.x,ay=y0+10;GL={t:-1,w:0,kw:0,zug:0,schlag:0,seite:0};
 GL.l=K.leben({id:'ug7-glocke-schwingt',rect:{x:ax-34,y:ay-6,w:68,h:56},fps:.2,ebene:'sortiert',fy:q.fy+.2,male:function(g){var w=GL.w*Math.PI/180,kw=GL.kw*Math.PI/180,i=Math.max(0,Math.min(DREH-1,Math.round(GL.w/7)+(DREH-1)/2));
  kloeppel(g,Math.round(ax-Math.sin(kw)*24),Math.round(ay+Math.cos(kw)*24));g.drawImage(c,i*GW,0,GW,GH,ax-GW/2,ay-ACHSE,GW,GH);
  if(GL.schlag>0){var s=GL.seite,a=GL.schlag/.22,e=Math.round((1-a)*7),bx=Math.round(ax-Math.sin(w)*20+s*(15+e)),by=Math.round(ay+Math.cos(w)*18);g.fillStyle='rgba(251,231,160,'+(.25+a*.6).toFixed(2)+')';for(var k=0;k<2;k++){var d=k*5;g.fillRect(bx+s*d,by-5-k*2,2,10+k*4);g.fillRect(bx+s*(d-2),by-8-k*2,2,3);g.fillRect(bx+s*(d-2),by+5+k*2,2,3)}}}});
 // Seil am linken Pfosten, unten hängt eine Sandale als Griff
 GL.s=K.leben({id:'ug7-seil',rect:{x:ax-27,y:ay-4,w:16,h:58},fps:.2,ebene:'sortiert',fy:q.fy+.4,male:function(g){var z=Math.round(GL.zug*7),x=ax-20,u;for(u=0;u<34+z;u++)R(g,x+Math.round(Math.sin(u/9)*GL.zug*1.5),ay+u-2,2,1,u%3?'#b59a62':'#8a7446');var y=ay+31+z;[2,3,3,3,3,2,2,2,2,3,3,3,2].forEach(function(b,k){R(g,x-b,y+k,2*b+2,1,O);R(g,x-b+1,y+k,2*b,1,'#8a5a30');R(g,x-b+1,y+k,1,1,'#b98250')});R(g,x-2,y,5,1,O);R(g,x-3,y+3,8,1,'#3a1f10');R(g,x-1,y+4,2,2,'#3a1f10');R(g,x-2,y+9,6,1,'#3a1f10');R(g,x,y+13,2,1,O)}});
 K.ort({id:'ug7-glocke',name:T('ort.glocke').name,sub:T('ort.glocke').sub,sign:T('ort.glocke').sign,platzhalter:false,rect:{x:x0,y:y0,w:76,h:q.hoch+8},tuer:{x:q.x,y:q.fy+14},anker:{x:q.x,y:y0-4}})}
// Schwingen: in 0,7 s voll da, 4,5 s läuten, dann ausklingen. Der Klöppel hinkt hinterher und schlägt an jeder Umkehr an
var TAKTZEIT=1.15,LANG=4.6;
function ausschlag(s){if(s<0||s>LANG+5)return 0;var a=s<.7?s/.7:s<LANG?1:Math.exp(-(s-LANG)*.95);return 52*a*Math.sin(s/TAKTZEIT*6.2832)}
function schwinge(dt){if(GL.t<0)return;var vorher=GL.t;GL.t+=dt;GL.w=ausschlag(GL.t);GL.kw=ausschlag(GL.t-.1)*1.18;GL.zug=GL.t<LANG?Math.max(0,Math.sin(GL.t/TAKTZEIT*6.2832)):Math.max(0,GL.zug-dt*3);if(GL.schlag>0)GL.schlag-=dt;
 var h=TAKTZEIT/2,a=Math.floor((vorher-h/2)/h),b=Math.floor((GL.t-h/2)/h);if(b!==a&&GL.t>.3&&GL.t<LANG+.8){GL.schlag=.22;GL.seite=GL.w>0?-1:1;GL.zahl=(GL.zahl|0)+1;
  KE.teile.wirf({bereich:'stairs',art:'staub',x:GLOCKE.x+(hs(b,1,705)-.5)*110,y:KE.rect('stairs').y-40,boden:GLOCKE.fy,n:2});if(b&1)KE.teile.wirf({bereich:'stairs',art:'splitter',x:GLOCKE.x+(hs(b,2,705)-.5)*50,y:GLOCKE.fy-64,boden:GLOCKE.fy+8,n:1,staerke:.4})}
 var an=GL.t<LANG+5;GL.l.fps=GL.s.fps=an?30:.2;if(!an){GL.t=-1;GL.w=GL.kw=GL.zug=GL.schlag=0;KK.neuZeichnen()}}

// ══════ Läuten ══════
var STROM=0,REDE=[];
function nacht(){var q=quelle(),m=q?q.uhr%1440:720;return m<360||m>=1290}
function laeuten(){var G=ruf();if(!G)return 0;var n=G.laeuten(),s;if(!n)return 0;if(GL){GL.t=0;GL.w=0}STROM=2;s=nacht()?'ruf.nacht':'ruf';KE.sage(GLOCKE.x-18,GLOCKE.fy-GLOCKE.hoch-10,t(s),2.4);REDE=[3.4,6.6,10.4];KE.neuVerteilen();schreibe();return n}
function entlassen(){var G=ruf();if(!G||!G.nr())return;G.aus();KE.neuVerteilen();schreibe()}
// Alle, die gerade oben an der Treppe losgehen wollen, nacheinander (rund fünf je Sekunde) statt im Pulk
function strom(){var A=[];[root.L4KGRUBE,root.L4KKRAFT,root.L4KBAHN].forEach(function(H){var M=H&&H.leute();for(var k in M||{}){var m=M[k];if(m.weg&&m.spaet>0&&m.spaet<60&&Math.abs(m.x-128)<3&&m.y<102)A.push(m)}});
 A.sort(function(a,b){return a.spaet-b.spaet||a.id-b.id});A.forEach(function(m,i){m.spaet=.9+i*.2});return A.length}
// Niemand doppelt: Wer die Halle wechselt, wird in der neuen dort übernommen, wo er in der alten gerade geht (Grube, Puppen, Schießbahn ↔ Kraftkammer, Schildreihe, Faustkeller; UG4b macht das für seine
// Hallen selbst). Wo der Weg nicht passt, bleibt der Neue unsichtbar, bis der Alte oben an der Treppe ist (HALT, je Bild geprüft).
var HALT=[];
function weg(a){a.weg=null;a.dann=null;a.f.aus=true;a.sicht=false;a.z='fort';a.x=a.y=a.f.x=a.f.y=a.f.fy=a.f.yy=-9999;if('halle' in a)a.halle=null}
function geht(a){return !!(a&&a.sicht&&a.weg&&a.z==='raus'&&!a.f.aus)}
function kommt(a){return !!(a&&a.weg&&a.z!=='raus'&&a.z!=='fort')}
function uebernehmen(){var G=root.L4KGRUBE,F=root.L4KKRAFT,S=root.L4KSCHUSS&&root.L4KSCHUSS.stand(),g=G?G.leute():{},f=F?F.leute():{},id,z;if(!KK)return;HALT.forEach(function(h){h.los()});HALT=[];
 function zuF(m,x,y){z=m.weg[m.weg.length-1];m.x=x;m.y=y;m.wo=null;m.spaet=0;m.weg=F.pfad(null,x,y,m.halle,z[0],z[1]);m.wi=0}
 function zuG(m,x,y){z=m.weg[m.weg.length-1];m.x=x;m.y=y;m.spaet=0;m.weg=G.pfad(x,y,z[0],z[1]);m.wi=0}
 function warte(a,los){HALT.push({bis:function(){return !geht(a)},los:los})}
 for(id in f)if(kommt(f[id])&&geht(g[id])){z=[g[id].x,g[id].y];weg(g[id]);zuF(f[id],z[0],z[1])}
 for(id in g)if(kommt(g[id])&&geht(f[id])){if(f[id].y<700){var p=[f[id].x,f[id].y];weg(f[id]);zuG(g[id],p[0],p[1])}else(function(m){m.spaet=1e6;warte(f[id],function(){m.spaet=0})})(g[id])}
 (S?S.leute:[]).forEach(function(s){id=s.w.id;if(s.geht&&!s.fort){if(kommt(f[id])){s.fort=true;zuF(f[id],s.f.x,s.f.fy)}else if(kommt(g[id])){s.fort=true;zuG(g[id],s.f.x,s.f.fy)}}
  else if(s.kommt===true&&!s.f.aus_){var a=geht(g[id])?g[id]:geht(f[id])?f[id]:null;if(a){s.spaet=1e6;s.f.aus=true;warte(a,function(){s.spaet=0;s.f.aus=false})}}})}
function halten(){for(var i=0;i<HALT.length;i++)if(HALT[i].bis()){HALT.splice(i--,1)[0].los()}}
function geher(){var b=null;[root.L4KGRUBE,root.L4KKRAFT,root.L4KBAHN].forEach(function(H){var M=H&&H.leute();for(var k in M||{}){var m=M[k];if(m.weg&&!(m.spaet>0)&&m.f&&!m.f.aus&&m.x<290&&m.y>120&&m.y<300&&(!b||hs(m.id,wurf,706)>hs(b.id,wurf,706)))b=m}});return b}
var warRuf=0;
function takt(dt){if(!GL)return;schwinge(dt);if(STROM>0&&--STROM===0)strom();
 if(REDE.length){for(var i=0;i<REDE.length;i++)REDE[i]-=dt;if(REDE[0]<=0){REDE.shift();var m=geher();if(m)KE.sage(m.f.x,m.f.fy-L4.MASS-12,t('murren'),2.4,KE.kopfVon(m))}}}
function wechsel(K,l,o){if(!o||!o.sofort||o.vorher)root.setTimeout(uebernehmen,0);var G=ruf(),an=G?G.nr():0;if(warRuf&&!an)KE.sage(GLOCKE.x-18,GLOCKE.fy-GLOCKE.hoch-10,t('ende'),3.2);warRuf=an;schreibe();if(BL.an==='wo')blattNeu()}

// ══════ Blatt ══════
var BL={an:null,id:0,nr:0,auf:0};      // auf: seit wann offen; das Blatt erscheint beim Loslassen des Fingers, der nachfolgende Klick desselben Tippens darf nichts darauf auslösen
function css(){if(D.getElementById('ug7Css'))return;var e=D.createElement('style');e.id='ug7Css';
 e.textContent='#ludus4 .ktf{position:absolute;z-index:5;left:8px;right:8px;bottom:8px;max-width:460px;max-height:calc(100% - 16px);box-sizing:border-box;display:flex;flex-direction:column;background:var(--papier);color:var(--tinte);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 3px 0 var(--nacht);padding:8px 10px;line-height:1.2}'+
  '#ludus4 .ktf>b{padding-right:44px;color:var(--blut)}#ludus4 .ktf .l4zu{position:absolute;right:0;top:0;font:inherit;font-size:24px;line-height:1;background:none;border:0;color:var(--tinte);min-width:44px;min-height:44px;cursor:pointer}'+
  '#ludus4 .ktf p{margin:4px 0}#ludus4 .ktr{display:flex;gap:4px;margin:6px 0 2px}#ludus4 .ktr .knopf{flex:1;min-height:44px;padding:4px;font-size:18px;line-height:1.05}#ludus4 .ktr .knopf[aria-selected=true]{background:var(--knopf-an);box-shadow:inset 3px 3px 0 var(--tinte2)}'+
  '#ludus4 .ktt{flex:1 1 auto;min-height:0;overflow:auto;padding-right:4px}#ludus4 .ktt h4{margin:8px 0 0;font:inherit;color:var(--blut);border-bottom:1px dotted var(--rand);display:flex;justify-content:space-between;gap:8px}#ludus4 .ktt h4 span{color:var(--tinte2)}'+
  '#ludus4 .ktn{font:inherit;background:none;border:0;padding:0 2px;margin:2px 12px 2px 0;min-height:40px;color:var(--tinte);cursor:pointer;text-align:left;touch-action:manipulation}#ludus4 .ktn u{text-decoration:none;border-bottom:1px solid var(--rand)}'+
  '#ludus4 .ktz{border-bottom:1px dotted var(--papier2);padding:2px 0 4px}#ludus4 .ktw{display:inline-block;margin-right:10px}#ludus4 .ktk{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}';D.head.appendChild(e)}
function blatt(){return D.querySelector('#ludus4 .l4u .ktf')}
function zu(){BL.an=null;var e=blatt();if(e)e.remove()}
function nm(id,name,klein){return'<button class="ktn" data-pid="'+(id|0)+'"><u>'+esc(name)+'</u>'+(klein?' <span class="leise">'+esc(klein)+'</span>':'')+'</button>'}
function ortName(b){return T('ort/'+b)}
function wertName(p){var B=root.AT3BERICHT;return B&&B.wertName?B.wertName(p):p.slice(p.indexOf(':')+1)}
function z10(v){return(v/10).toFixed(1).replace(/\.0$/,'')}
function bekannt(id,pf){var A=root.AT3ASSESS,p=leute()[id];return A?A.bekannt(id,pf):!(p&&p.u)}      // KH2: noch nicht geprüft = Fragezeichen
function werte(L,n,id){return L.slice(0,n).map(function(x){var an=bekannt(id,x[0]);return'<span class="ktw">'+esc(wertName(x[0]))+' '+(an?z10(x[1]):'?')+' → <b>'+(an?z10(x[2]):'?')+'</b></span>'}).join(' ')}
function wo(){var W=KE.schicht(),P=leute(),n=zaehle(W,P),m=n.oben+n.krank,G=ruf(),h='<p class="leise">'+esc(!n.unten?t('wo.leer',null,n.alle):m?t('wo.kopf',{n:n.unten,m:m},n.unten):t('wo.alle',{n:n.unten},n.unten))+(G&&G.nr()?' '+esc(t('wo.glocke')):'')+'</p>',K=root.L4KPLAN,H=KE.hinten||function(){return false},hn=0;
 for(var hb in W)(W[hb]||[]).forEach(function(e){if(H(e.id))hn++});if(hn)h+='<p>'+esc(t('wo.hinten',{n:hn},hn))+'</p>';
 HALLEN.forEach(function(b){var l=W[b]||[];h+='<h4>'+esc(ortName(b))+'<span>'+l.length+' / '+K.BEREICHE[b].plaetze+'</span></h4>'+(l.length?l.slice().sort(function(x,y){return x.name<y.name?-1:x.name>y.name?1:x.id-y.id}).map(function(e){return nm(e.id,e.name,[e.zuschauer?T('wo.gast'):e.befehl===true?T('befehl'):'',H(e.id)?T('wo.verdeckt'):''].filter(Boolean).join(' '))}).join(''):'<p class="leise">'+esc(T('wo.frei'))+'</p>')});
 if((W.rest||[]).length)h+='<p>'+esc(t('wo.warten',{n:W.rest.map(function(e){return e.name}).join(', ')}))+'</p>';if(n.krank)h+='<p class="leise">'+esc(t('wo.krank',{n:n.krank}))+'</p>';return h}
function gelernt(e,id){return e.werte.length?werte(e.werte,3,id):'<span class="leise">'+esc(T(e.orte[0]==='benches'?'lern.bank':'lern.nichts'))+'</span>'}
function lern(){var A=zuletzt(BERICHTE),P=leute(),ids=Object.keys(P),mit=ids.filter(function(i){return A[i]}),ohne=ids.length-mit.length;if(!mit.length)return'<p class="leise">'+esc(T('lern.leer'))+'</p>';
 function summe(e){return e.werte.reduce(function(s,x){return s+x[2]-x[1]},0)}mit.sort(function(a,b){return A[b].t-A[a].t||summe(A[b])-summe(A[a])||a-b});
 return'<p class="leise">'+esc(T('lern.kopf'))+'</p>'+mit.map(function(i){var e=A[i];return'<div class="ktz">'+nm(i,P[i].name)+'<span class="leise">'+esc(t('lern.tag',{n:e.t+1})+(e.orte.length?' · '+e.orte.slice(0,3).map(ortName).join(', '):''))+'</span><br>'+gelernt(e,i)+'</div>'}).join('')+(ohne?'<p class="leise">'+esc(t('lern.nie',{n:ohne}))+'</p>':'')}
function schandeHtml(){var S=schande(BERICHTE),P=leute(),tag=BERICHTE.length?BERICHTE[BERICHTE.length-1].t:0;if(!S.length)return'<p class="leise">'+esc(t('schande.leer',null,tag))+'</p>';
 return'<p class="leise">'+esc(T('schande.kopf'))+'</p>'+S.map(function(e){var X=T('schande/'+e.art),i=1+(tag+e.id)%(X.length-1),tot=!P[e.id],name=(tot?'':e.name)||e.name;return'<h4>'+esc(X[0])+'</h4><div class="ktz">'+(tot?'<span>'+esc(name+' '+T('schande.tot'))+'</span>':nm(e.id,name))+'<br>'+esc(fuelle(X[i],{name:vor(e.name),n:e.n,m:e.m,gegner:vor(e.gegner)}))+'</div>'}).join('')}
function wer(id){var W=KE.schicht();for(var b in W)for(var i=0;i<(W[b]||[]).length;i++)if(W[b][i].id===id)return W[b][i];return null}
function figur(id){var f=KK&&KK.figuren().filter(function(f){return f.pid===id&&!f.aus&&f.x>0})[0];return f||null}
// Wohin „Show him“ fährt: zu ihm, oder zu seiner Halle, wenn er gerade im Matsch oder in der Falltür steckt
function ziel(id){var f=figur(id),e=f?null:wer(id),r=e&&e.bereich?KE.rect(e.bereich):null;return f?{x:f.x,y:f.fy-24}:r?{x:r.x+r.w/2,y:r.y+r.h/2-20}:null}
function personHtml(id){var p=leute()[id];if(!p)return'<p class="leise">'+esc(T('person/ohne'))+'</p>';var e=wer(id),A=zuletzt(BERICHTE)[id],B=bilanz(BERICHTE,id),h='<p class="leise">'+esc(t('person/kopf',{klasse:T('klassen/'+(p.klasse||'Soldat')),hp:Math.round(p.hp==null?100:p.hp)}))+'</p>';
 h+='<p>'+esc(e&&e.bereich?t(e.zuschauer?'person/gast':'person/jetzt',{ort:ortName(e.bereich)+(e.befehl===true?' '+T('befehl'):'')}):T(krank(p)?'person/krank':'person/oben'))+(e&&KE.hinten&&KE.hinten(id)?' '+esc(T('person/hinten')):'')+'</p>';
 h+=A?'<h4>'+esc(t('person/lern',{n:A.t+1,orte:A.orte.map(ortName).join(', ')+(A.befehl?' '+T('befehl'):'')}))+'</h4><div class="ktz">'+(A.werte.length?werte(A.werte,12,id):gelernt(A,id))+'</div>'+(A.blau?'<p>'+esc(t('person/blau',{n:A.blau}))+'</p>':''):'<p class="leise">'+esc(T('person/ohne'))+'</p>';
 if(B.s+B.v+B.r)h+='<p>'+esc(t('person/bilanz',B))+'</p>';return h+'<div class="ktk"><button class="knopf klein" data-kt="zurueck">'+esc(T('zurueck'))+'</button>'+(ziel(id)?'<button class="knopf klein" data-kt="zeigen">'+esc(T('zeigen'))+'</button>':'')+'</div>'}
function glockeHtml(){var G=ruf(),an=!!(G&&G.nr()),P=leute(),k=0,g=0,id;for(id in P)if(krank(P[id]))k++;else g++;
 return'<p><i>“'+esc(T('ort.glocke').sign)+'”</i></p><p class="leise">'+esc(T('ort.glocke').sub)+'</p><p role="status">'+esc(an?T('glocke/schon'):!g?T('glocke/keiner'):nacht()?T('glocke/nacht'):t('glocke/frage'))+(k?' '+esc(t('glocke/krank',{n:k})):'')+'</p><div class="ktk">'+
  (an?'<button class="knopf klein" data-kt="gehen">'+esc(T('glocke/gehen'))+'</button>':'<button class="knopf klein" data-kt="laeuten"'+(g?'':' disabled')+'>'+esc(T('glocke/laeuten'))+'</button>')+'<button class="knopf klein" data-kt="zu">'+esc(T('schliessen'))+'</button></div>'}
// art: wo, lern, schande, person, glocke
function zeige(art,id){if(!TX||!D)return false;var f=D.querySelector('#ludus4 .l4u .l4u-feld');if(!f)return false;css();if(KK&&KK.karteZu)KK.karteZu();var e=blatt(),neu=!e,reiter=art==='wo'||art==='lern'||art==='schande';if(reiter)BL.seite=art;BL.an=art;BL.id=id|0;
 if(!e){BL.auf=root.performance.now();e=D.createElement('div');e.className='ktf';e.setAttribute('role','dialog');f.appendChild(e);e.addEventListener('click',klick)}
 BL.nr++;var titel=art==='glocke'?T('ort.glocke').name:art==='person'?(leute()[id]||{}).name||'?':T('ort.tafel').name;e.setAttribute('aria-label',titel);
 e.innerHTML='<button class="l4zu" data-kt="zu" aria-label="Close">×</button><b>'+esc(titel)+'</b>'+(reiter?'<div class="ktr" role="tablist">'+['wo','lern','schande'].map(function(k){return'<button class="knopf klein" role="tab" aria-selected="'+(k===art)+'" data-kt="'+k+'">'+esc(T('reiter/'+k))+'</button>'}).join('')+'</div>':'')+
  '<div class="ktt">'+(art==='wo'?wo():art==='lern'?lern():art==='schande'?schandeHtml():art==='person'?personHtml(id):glockeHtml())+'</div>';
 if(neu&&art==='wo')holen(function(){if(BL.an&&BL.an!=='glocke'&&BL.an!=='wo')blattNeu()});return true}
function blattNeu(){var e=blatt();if(!e||!BL.an)return;var s=e.querySelector('.ktt').scrollTop;zeige(BL.an,BL.id);e=blatt();if(e)e.querySelector('.ktt').scrollTop=s}
function klick(ev){if(root.performance.now()-BL.auf<350)return;var b=ev.target&&ev.target.closest?ev.target.closest('[data-kt],[data-pid]'):null;if(!b)return;if(b.dataset.pid){zeige('person',+b.dataset.pid);return}var k=b.dataset.kt;
 if(k==='zu')zu();else if(k==='zurueck')zeige(BL.seite||'wo');else if(k==='zeigen'){if(KE.vorziehen)KE.vorziehen(BL.id);var f=ziel(BL.id);zu();if(f)KK.fokus(f,Math.max(1.6,KK.kamera().z))}
 else if(k==='laeuten'){if(laeuten())zu();else zeige('glocke')}else if(k==='gehen'){entlassen();zu()}else zeige(k)}
if(root.addEventListener){
 root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='keller'||!GL||d.id!=='ug7-tafel'&&d.id!=='ug7-glocke'){if(BL.an)zu();return}if(e.preventDefault)e.preventDefault();zeige(d.id==='ug7-tafel'?'wo':'glocke')});
 root.addEventListener('at3:tagesbericht',function(){if(GL)holen(function(){if(BL.an&&BL.an!=='glocke')blattNeu()})});
 root.addEventListener('ludus4u:zu',function(){GL=null;BR=null;KK=null;BL.an=null;REDE=[];HALT=[];STROM=0})}

// ══════ Anmelden ══════
function anlegen(K){KK=K;var cv=K._cv&&K._cv(),p=null;      // daneben tippen schließt das Blatt (außer das Antippen hat es gerade neu geöffnet)
 if(cv&&cv.addEventListener){cv.addEventListener('pointerdown',function(e){p=BL.an?[e.clientX,e.clientY,BL.nr]:null});cv.addEventListener('pointerup',function(e){if(p&&BL.an&&BL.nr===p[2]&&Math.abs(e.clientX-p[0])+Math.abs(e.clientY-p[1])<10)zu();p=null})}
 warRuf=ruf()?ruf().nr():0;REDE=[];STROM=0;HALT=[];U.takt(halten);tafelAn(K);glockeAn(K);holen();
 var c=K.kamera(),b=c.cw/c.z;if(b<700&&c.x>20+b/2)K.kamera({x:20+b/2})}      // Handy: wer die Treppe herabkommt, sieht zuerst Tafel und Glocke
root.L4KTAFEL={TAFEL:TAFEL,GLOCKE:GLOCKE,zuletzt:zuletzt,bilanz:bilanz,schande:schande,zaehle:zaehle,zeige:zeige,zu:zu,laeuten:laeuten,entlassen:entlassen,ausschlag:ausschlag,
 berichte:function(L){PROBE=L;return holen()},stand:function(){return{glocke:GL,blatt:BL.an,tafel:BR&&BR.key}},texte:function(){return TX},
 bereit:(root.fetch?root.fetch(BASIS+'../../sprache/unten-keller-tafel-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;
  KE.bereich({id:'stairs',plaetze:[],uebung:null,geraete:[],male:anlegen,leute:wechsel,wechsel:wechsel,takt:takt})}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('UG7 texts:',e)})};
})(typeof self!=='undefined'?self:this);
