// WAS DIE DATEI TUT: FI8 (FINANZEN_FAHRPLAN.md, „What We Could Do“): die Einfälle von Silvius Greasepalm als kleine Szenen auf dem Rundgang (self.L4FINANZSZENEN) und die Leitung der Karten in The Books zum Weltkern.
// · Szenen: Staubwedel mit neun Federn (peitsche), Trommelwirbel (anfeuern), Lohntüte mit Münze am Faden (bezahlen), Schild ummalen (teurer, billiger, schneller, rahmen), Schrank mit Vorhängeschloss (schrank).
//   taschen und schale haben nur einen Satz an ihrer Station. Jede Szene läuft einmal, beim nächsten Halt, den man sieht, und dauert höchstens vier Sekunden (bei höherem Tempo kürzer). Niemand blutet.
// · Einhängen nur über L4SILVIUS.halt(station, f). Solange er hält, malt diese Datei seine Figur (gleicher Ort, gleicher Sack, gleiche Zahl darüber), danach übernimmt wieder ludus/silvius.js. Sein Weg, sein Sack und die Zeiten ändern sich nie.
// · Nur zu sehen: Hier wird kein Gold gebucht und nichts entschieden. Sieht niemand hin, passiert nichts, der Einfall läuft trotzdem. Welche Szene schon lief, merkt sich der Browser (localStorage at3-fi8), nicht der Spielstand.
// · Jedes Bild ist eine reine Funktion der Szenenzeit s (0 bis 3,6): bild(art, s). „Bewegung reduzieren“: ein Standbild (STILL), keine Teilchen.
// · Ebenen: Ding (Schild, Schrank) hinter ihm, dann Sack, dann Silvius, davor Staub, Federn, Münzen und Wörter.
// · Karten: frage() → {liste, laufend, akte, ruhe, texte}, los(befehl, id) → Promise(true|false). Gezeigt werden sie in finanzen/buch.js. Texte sprache/finanzen-ideen-en.json, Figur szenen.png/.json aus tools/fi8-figur.cjs.
// · Zugaben: Solange „Cheer them on“ läuft, singt Tullius zwischen den Auftritten weiter, bis es dunkel wird (L4BARDE.haltung, nur wenn er im Bild steht und nichts anderes tut).
// Geladen von finanzen/buch.js, nur im Spiel. Notausschalter ?fi8=0, ?fi=0 (Karten bleiben grau). Test tests/at3-fi8.cjs, Bilder und Videos tools/fi8-bilder.cjs.
(function(root){
'use strict';
var D=root.document,L4=root.L4,SUCH=root.location&&root.location.search||'';if(!D||!L4||/[?&]fi8?=0(?![0-9])/.test(SUCH))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VQ=(SKRIPT.match(/\?[^#]*/)||[''])[0];
var ORTE={musik:6,stand:3,maler:5,diebe:4,tote:7,grom:0},ART={peitsche:'wedel',anfeuern:'trommel',bezahlen:'lohn',teurer:'schild',billiger:'schild',schneller:'schild',rahmen:'schild',schrank:'schrank'};
var DAUER=2.4,NACH=1.2,STILL={wedel:.98,trommel:1.9,lohn:1,schild:2.3,schrank:2.2},ENDE=.86;      // DAUER: Szenenzeit, solange er hält (bis ENDE seines Halts); NACH: Nachspiel in echten Sekunden
var TX=null,BI=null,BD=null,LAUF=[],SZ=null,M={bereit:false,fehler:'',szenen:0,n:0,ms:0,max:0,teile:0,bau:0};
var ruhig=function(){return!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)},jetzt=function(){return root.performance.now()},r=Math.round,zahl=function(n){return r(n).toLocaleString('en-US')};
function kern(){var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.kassenbuch&&k.zustand?k:null}
function F(){return root.L4FINANZSTAND}

// ══════ Leitung zum Weltkern ══════
function frage(){var k=kern();if(!k)return Promise.resolve(null);return k.kassenbuch({was:'einfaelle'}).then(function(E){if(!E||!Array.isArray(E.liste))return null;nimm(E.laufend);E.texte=TX;return E},function(){return null})}
function bild60(){var k=kern();return k?k.kassenbuch({was:'bild',tage:60}).catch(function(){return null}):Promise.resolve(null)}
var NR=0;function los(art,id){var k=kern();if(!k||art!=='fiMassnahme'&&art!=='fiStopp')return Promise.resolve(false);var q=(art==='fiStopp'?'x':'m')+Date.now().toString(36)+(++NR);
 k.befehl(art,{q:q,id:id});var n=0;
 return new Promise(function(ok){(function sieh(){frage().then(function(E){var an=E&&(E.laufend||[]).some(function(l){return l.id===id&&l.phase==='laeuft'});if(E&&an===(art==='fiMassnahme'))return ok(true);if(++n>15)return ok(false);root.setTimeout(sieh,n<5?60:200)})})()})}

// ══════ Was noch zu spielen ist ══════
var GESEHEN=[];try{GESEHEN=JSON.parse(root.localStorage.getItem('at3-fi8')||'[]');if(!Array.isArray(GESEHEN))GESEHEN=[]}catch(e){GESEHEN=[]}
function merke(q){GESEHEN.push(q);if(GESEHEN.length>30)GESEHEN.splice(0,GESEHEN.length-30);try{root.localStorage.setItem('at3-fi8',JSON.stringify(GESEHEN))}catch(e){}}
function nimm(L){LAUF=Array.isArray(L)?L:[];if(offen().length)vorzeichnen()}
function offen(){return LAUF.filter(function(l){return l.phase==='laeuft'&&GESEHEN.indexOf(l.q)<0})}
root.addEventListener('at3:kassenbuch',function(e){var d=e.detail;if(d&&Array.isArray(d.laufend))nimm(d.laufend)});

// ══════ Halt: passt etwas? ══════
function haltet(e){if(!TX||!BD||SZ&&SZ.da)return false;var S=root.L4SILVIUS,P=S.plan(),L=offen(),n=e.station,i,l=null;if(!P||!L.length||n===7&&e.trauer)return false;
 var dabei=function(nr){return P.halte.some(function(h){return h.nr===nr})};
 for(i=0;i<L.length&&!l;i++)if(ORTE[L[i].quelle]===n)l=L[i];
 // Der Schrank kommt beim nächsten Halt, gleich welchem; Schilder auch, wenn ihre Station heute nicht auf dem Weg liegt
 for(i=0;i<L.length&&!l;i++)if(ART[L[i].id]&&L[i].quelle!=='musik'&&!dabei(ORTE[L[i].quelle]))l=L[i];
 if(!l)return false;var T=TX.szenen[l.id]||{};
 if(!ART[l.id]){merke(l.q);sage(e.x,e.y-86,T.satz);return true}
 return beginne(l,e,P)}
function sage(x,y,s,ms){if(s&&L4.zeige)L4.zeige({x:r(x),y:r(y)},s,{ms:ms||3000})}
function beginne(l,e,P){var S=root.L4SILVIUS,o=S.lage(),fi=L4.figuren(),f=fi.filter(function(q){return q.id==='fi5-silvius'})[0],s=P.S.filter(function(q){return q.a==='halt'&&q.nr===e.station})[0];if(!o||!f||!s)return false;
 // Er kann im Gedränge verspätet ankommen (verzug in silvius.js): v holt genauso auf wie dort. Eben erst angelegt (letzte Figur der Liste) heißt: mitten hinein geschaut, dann ohne Verspätung
 var spaet=o.tick-s.t0,v=fi[fi.length-1]===f?0:Math.max(0,spaet);if((o.tick-v-s.t0)/(s.t1-s.t0)>.25)return false;      // zu spät für die ganze Szene: beim nächsten Halt
 // Schild und Schrank brauchen die Seite, auf der kein Sack steht
 var li=!!S.rechnung.HALT[e.station].li;if(ART[l.id]==='schild'||ART[l.id]==='schrank')if(s.vor||s.n)li=!!s.li0;var T=TX.szenen[l.id];
 SZ={da:true,l:l,art:ART[l.id],id:l.id,nr:e.station,s:s,v:v,T:o.tick,x:o.feld.x,y:o.feld.y,li:li,d:li?-1:1,seite:s.li0?1:-1,f:f,alt:f.male,a:0,ab:0,weg:0,still:ruhig()};merke(l.q);M.szenen++;
 f.male=function(g,t){if(SZ&&SZ.da&&SZ.f===f&&haeltNoch())figur(g);else{freigeben();SZ_ALT(f,g,t)}};f._fi8=SZ.alt;
 var x=SZ.x,y=SZ.y;L4.leben({id:'fi8-ding',ebene:'sortiert',fy:y-.6,fps:30,rect:{x:x-92,y:y-100,w:184,h:110},male:function(g){ding(g)}});
 L4.leben({id:'fi8-teile',ebene:'sortiert',fy:y+.6,fps:30,rect:{x:x-116,y:y-140,w:232,h:156},male:function(g){teile(g)}});
 reagiere(T);SZ.uhr=root.setTimeout(schluss,8000);return true}
function SZ_ALT(f,g,t){var m=f._fi8;if(m){f.male=m;f._fi8=null;m(g,t)}}
function freigeben(){if(SZ&&SZ.da&&!SZ.weg)SZ.weg=jetzt()}
// Szenenzeit: 0 bis DAUER, solange er hält, danach echte Sekunden. Gleiche Rechnung wie der Halt in silvius.js
function haeltNoch(){var z=SZ;if(z.weg)return false;var o=root.L4SILVIUS.lage();if(!o||o.was!=='halt'&&o.was!=='geh')return false;var dT=Math.max(0,o.tick-z.T);z.T=o.tick;z.v=Math.max(0,z.v-dT*.6);z.x=o.feld.x;z.y=o.feld.y;z.u=(o.tick-z.v-z.s.t0)/(z.s.t1-z.s.t0);z.a=Math.max(z.a,z.u/ENDE);return z.u<ENDE}
function zeit(){var z=SZ;if(!z)return 0;if(z.still)return STILL[z.art];return z.weg?DAUER+(jetzt()-z.weg)/1000:Math.min(1,z.a)*DAUER}
function schluss(){if(!SZ)return;root.clearTimeout(SZ.uhr);if(!SZ.weg&&SZ.f._fi8){SZ.f.male=SZ.f._fi8;SZ.f._fi8=null}SZ.da=false;SZ=null;L4.entferne('fi8-ding');L4.entferne('fi8-teile')}
// Die Musiker spielen mit, über ihre feste Schnittstelle. Läuft gerade ein Lied, bleibt ihm die Haltung, mit Ton stört ihn gar nichts
function reagiere(T){var B=root.L4BARDE,z=SZ;// Bei den Musikern redet nur Tullius: zwei Blasen auf engem Platz lagen über Silvius und dem Wedel
 if(z.nr!==6)sage(z.x-z.d*18,z.y-84,T.satz,2300);if(!B||z.nr!==6||!B.lage)return;try{if(B.lage().nacht)return;if(z.still){B.blase(T.echo,2600);return}var A=root.AT3AUFTRITT,l=A&&A.lage&&A.lage();if(l&&l.ton)return;if(!(l&&l.lied))B.haltung(T.haltung||'stehen',2600);root.setTimeout(function(){if(SZ===z)B.blase(T.echo,2600)},700)}catch(x){M.fehler=String(x&&x.message||x)}}

// ══════ Zeichnen: Bildpunkte, 2 je Weltpunkt, Ursprung = seine Füße ══════
function leg(g,n,k,x,y,li){var f=BD.folgen[n],b=BD.b[f.b[Math.max(0,Math.min(f.b.length-1,k))]];if(li){g.save();g.translate(r(x),0);g.scale(-1,1);g.drawImage(BI,b[0],b[1],b[2],b[3],-b[4],r(y)-b[5],b[2],b[3]);g.restore()}else g.drawImage(BI,b[0],b[1],b[2],b[3],r(x)-b[4],r(y)-b[5],b[2],b[3])}
// Welche Haltung zu welcher Zeit: [Folge, Bild] aus szenen.json, 'F:' = vorhandene Folge aus silvius.json
function haltung(art,s,id){var k;
 if(art==='wedel'){if(s<2.04){k=Math.floor(s/2.04*24)%8;return['wedel',k]}return['pusten',1+Math.floor((s-2.04)*8)%2]}
 if(art==='trommel')return s<1.5?['trommel',Math.floor(s*14)%4]:['jubel',Math.floor((s-1.5)*7)%4];
 if(art==='lohn')return['lohn',s<.35?0:s<.65?1:s<1.1?2:s<1.5?3:s<1.75?4:5];
 if(art==='schild')return s<1.75?['malen',Math.floor(s*9)%6]:['fertig',Math.floor((s-1.75)*4)%3];
 return s<1.25?['druecken',Math.floor(s*10)%4]:s<2?['schluessel',Math.min(3,Math.floor((s-1.25)*6))]:['F:zwinkern',Math.min(4,1+Math.floor((s-2)*6))]}
var RUHT=[0,54,58,60,64];
function figur(g){var a=jetzt(),z=SZ,s=zeit(),A=F(),n=z.u<.5?z.s.vor:z.s.n,h=haltung(z.art,s,z.id);g.save();g.imageSmoothingEnabled=false;g.translate(r(z.x*2)/2,r(z.y*2)/2);g.scale(.5,.5);
 if(n){if(n>1)A.schatten(g,z.seite*RUHT[n],2,[0,16,20,28,38][n],[0,3,4,5,7][n]);A.sack(g,n,3,z.seite*RUHT[n],2,0)}
 A.schatten(g,0,0,34,6);if(h[0].slice(0,2)==='F:')A.leg(g,A.folgen()[h[0].slice(2)].b[h[1]],0,0,z.li);else leg(g,h[0],h[1],0,0,z.li);
 if(z.u>.36){var q=Math.min(1,(z.u-.36)/.17);wort(g,'+'+zahl(z.s.plus),0,-122-q*10,z.s.plus?'#ffd860':'#d8cbb0',32)}
 g.restore();mess(a)}
function mess(a){var e=jetzt()-a;M.n++;M.ms+=e;if(e>M.max)M.max=e}
function rahmenZu(g,f){var z=SZ;if(!z)return;var a=jetzt(),s=zeit();if(z.weg&&s>DAUER+NACH){root.setTimeout(schluss,0);return}g.save();g.imageSmoothingEnabled=false;g.translate(r(z.x0*2)/2,r(z.y0*2)/2);g.scale(.5,.5);f(g,s,z);g.restore();mess(a)}
function ding(g){var z=SZ;if(!z)return;if(z.x0===undefined){z.x0=z.x;z.y0=z.y}rahmenZu(g,function(g,s){var f=DING[z.art];if(f)f(g,s,z.d,z.id)})}
function teile(g){var z=SZ;if(!z)return;if(z.x0===undefined){z.x0=z.x;z.y0=z.y}rahmenZu(g,function(g,s){M.teile=0;TEILE[z.art](g,s,z.d,z.id,z)})}

// ── Schrift: die eine Schrift, harte Kanten, dunkler Rand ──
var WO={},WON=0;function schrift(s,px,f,rand){var k=s+px+f+rand,c=WO[k];if(c)return c;if(WON>60){WO={};WON=0}WON++;c=L4._leinwand(8,8);var g=c.getContext('2d',{willReadFrequently:true}),fo=px+'px "AT3 Text",monospace',m=rand?3:0;g.font=fo;var w=Math.ceil(g.measureText(s).width)+2*m+2,h=px+2*m;c.width=w;c.height=h;g.font=fo;g.textBaseline='top';
 if(rand){g.fillStyle=rand;for(var i=-2;i<=2;i+=2)for(var j=-2;j<=2;j+=2)if(i||j)g.fillText(s,m+i,m+j)}g.fillStyle=f;g.fillText(s,m,m);var I=g.getImageData(0,0,w,h),A=I.data;for(i=3;i<A.length;i+=4)A[i]=A[i]>110?255:0;g.putImageData(I,0,0);return WO[k]=c}
function wort(g,s,x,y,f,px){var c=schrift(s,px||32,f||'#fff0b0','#1a100a');g.drawImage(c,r(x-c.width/2),r(y));M.teile++}
// ── Vorgezeichnete Dinge ──
var T=null,O='#22150c',BAU=null;
function hs(n){return F().werk.hs(n)}
// Vorgezeichnet in Schritten (BAUER), je Leerlauf einer; bauen() holt nach, was noch fehlt
var NEU={},W=null,B=null,b,i,BAUER=[
 // Staubwolken: vier Größen, vier Töne
 function(){NEU.staub=[5,8,11,14].map(function(q,n){b=B(q*2+6,q*2+6,q+3,q+3);b.ell(0,0,q,q*.8,'#8a7558');b.ell(-q*.15,-q*.15,q*.8,q*.62,'#b8a27c');b.ell(-q*.28,-q*.28,q*.5,q*.4,'#dccba4');b.ell(-q*.35,-q*.38,q*.22,q*.18,'#f4e8c8');for(i=0;i<q*3;i++){var w=hs(i*3+n)*6.28;b.p(Math.cos(w)*q*.95,Math.sin(w)*q*.75,hs(i)>.5?0:'#6d5a40')}return b.bild()})},
 // Lose Federn: neun Farben, zwei Lagen
 function(){NEU.feder=[['#d8485a','#8e2436','#f29aa0'],['#f2cf5a','#b8871f','#fff0a8'],['#4fae9a','#2d6f62','#9be0cc'],['#f0e4c8','#b8a57c','#fffbe8'],['#a04a86','#642048','#cf86b8'],['#e08a3a','#96501a','#f8bd7a'],['#6f9fd0','#3f638e','#b4d4f2'],['#e9a3b8','#b0607c','#fbd6de'],['#a9c25a','#6b8030','#d8e69a']].map(function(c){return[0,1].map(function(k){b=B(34,18,17,9);var j=k?-1:1,y,h;for(i=-14;i<=11;i++){y=j*(i*i*.02-2);h=i<-8?0:2.6*Math.sqrt(Math.max(0,1-Math.pow((i-1.5)/10.5,2)))+.6;b.R(i,y-h-1,1,h*2+3,O)}for(i=-13;i<=10;i++){y=j*(i*i*.02-2);h=i<-8?0:2.6*Math.sqrt(Math.max(0,1-Math.pow((i-1.5)/10.5,2)));if(h){b.R(i,y-h,1,h+1,i%3?c[0]:c[2]);b.R(i,y+1,1,h,i%3?c[1]:c[0])}b.p(i,y,i<-8?'#e8dcb4':c[2])}return b.bild()})})},
 function(){NEU.muenze=[0,1,2,3].map(function(k){b=B(14,14,7,7);var q=[5,4,1.6,4][k];b.ell(0,0,q+1.4,6,O);b.ell(0,0,q,4.8,'#c8881c');b.ell(-.4,-.6,q*.8,3.6,'#e8b93e');b.R(-q*.5,-3,Math.max(1,q*.4),2,'#fff0a0');if(q>2){b.R(0,-1,1,3,'#8e6118')}return b.bild()})},
 function(){NEU.note=[0,1].map(function(k){b=B(16,20,6,15);b.ell(0,0,4.4,3.4,O);b.R(2,-14,4,14,O);b.R(k?2:4,-14,k?9:7,5,O);b.ell(0,0,3,2.2,k?'#f2cf5a':'#f4ead0');b.R(3,-12,2,12,k?'#f2cf5a':'#f4ead0');b.R(4,-13,k?6:4,3,k?'#f2cf5a':'#f4ead0');return b.bild()})},
 function(){NEU.motte=[0,1].map(function(k){b=B(18,14,9,7);var h=k?5:2;b.ell(-4,-h*.4,4,h,O);b.ell(4,-h*.4,4,h,O);b.ell(-4,-h*.4,3,h-1,'#c9bb98');b.ell(4,-h*.4,3,h-1,'#ded2b0');b.R(-1,-3,3,7,'#6b5a44');b.R(-3,-5,1,2,O);b.R(3,-5,1,2,O);b.p(-4,-1,'#8a7755');b.p(4,-1,'#8a7755');return b.bild()})},
 function(){NEU.zettel=['#f6ecd0','#d8485a','#f2cf5a','#4fae9a'].map(function(c,n){return[0,1,2].map(function(k){b=B(12,12,6,6);var w=[4,2,3][k],h=[2,4,3][k];b.R(-w-1,-h-1,w*2+2,h*2+2,O);b.R(-w,-h,w*2,h*2,c);b.R(-w,-h,w*2,1,'#fffbe8');if(!n&&!k)b.R(-2,0,5,1,'#8a7a5a');return b.bild()})})},
 function(){NEU.stern=[0,1].map(function(k){b=B(16,16,8,8);var q=k?6:3;b.R(-q,-.5,q*2+1,2,'#fff0a0');b.R(-.5,-q,2,q*2+1,'#fff0a0');b.R(-1,-1,3,3,'#ffffff');return b.bild()})},
 function(){NEU.tropfen=(function(){b=B(8,10,4,5);b.ell(0,1,2.6,3,O);b.ell(0,1,1.6,2,'#8fc8e4');b.p(-1,0,'#ffffff');b.R(0,-3,1,2,'#8fc8e4');return b.bild()})()},
 function(){NEU.klecks=[0,1,2].map(function(k){b=B(24,16,12,8);b.ell(0,0,7-k,3.4,'#8e1a20');b.ell(-1,-.6,5.6-k,2.4,'#c0282c');b.R(-3,-2,2,1,'#f07a6a');for(i=0;i<5;i++)b.R(-9+i*4+hs(i+k*7)*3,-3+hs(i*5+k)*7,1+i%2,1,'#c0282c');return b.bild()})},
 // Schild auf der Staffelei: krumme Beine, gemasertes Brett, Nägel, Farbreste. Drei Fassungen: Preisbrett, Preisbrett für die Maler, Leinwand
 function(){NEU.brett=function(leinen){b=B(124,116,62,104);
  [[-30,-26,-38,4],[30,-26,38,2],[2,-94,6,-2]].forEach(function(l,n){b.lin(l[0],l[1],l[2],l[3],O,8);b.lin(l[0],l[1],l[2],l[3],'#83603a',4);b.lin(l[0]-1,l[1],l[2]-1,l[3],'#a57a48',1)});b.R(-49,-36,98,8,O);b.R(-47,-34,94,4,'#83603a');b.R(-47,-34,94,1,'#c49a62');for(i=0;i<10;i++)b.R(-45+i*9,-32,4,1,'#5d3f23');
  if(leinen){b.R(-38,-98,76,62,O);b.R(-36,-96,72,58,function(x,y,i,j){var k=hs(x*3.1+y*7.7);return j<2||i<2?'#fff8e0':j>55||i>69?'#c8b98a':(x+y)%2&&k>.55?'#e4d8b4':k>.93?'#d8caa0':'#f0e6c6'});for(i=0;i<7;i++){b.R(-34+i*11,-98,2,2,'#c9c9bb')}b.ell(24,-46,3,2,'#d8caa0')}
  else{W.holz(b,-44,-96,88,58,['#dcc896','#ecdcae','#b8a070','#f6ecca','#c9b482'],7);[-77,-57].forEach(function(y){b.R(-44,y,88,1,'#8e764c');b.R(-44,y+1,88,1,'#f6ecca')});[[-40,-92],[38,-92],[-40,-44],[38,-44]].forEach(function(p){b.R(p[0]-1,p[1]-1,4,4,O);b.R(p[0],p[1],2,2,'#a9aca8')});b.R(18,-50,7,1,'#a08a5c');b.R(-28,-62,5,1,'#a08a5c')}return b.bild()}},
 function(){NEU.tafel=[NEU.brett(0),NEU.brett(1)]},
 function(){NEU.prunk=(function(){b=B(132,96,66,48);var G=['#c8922c','#e8bd4e','#8e6118','#ffe48a','#a87a1c'];b.R(-60,-42,120,84,O);b.R(-58,-40,116,80,function(x,y,i,j){var e=Math.min(i,j,115-i,79-j),k=hs(x*2.3+y*5.1);return e<1?G[3]:e<3?G[1]:e<4?G[2]:e<8?(k>.8?G[3]:k<.2?G[4]:G[0]):e<9?G[4]:G[1]});b.R(-48,-30,96,60,O);for(var y=-28;y<28;y++)for(var x=-46;x<46;x++)b.p(x,y,0);
  [[-59,-40],[59,-40],[-59,40],[59,40]].forEach(function(p,n){b.ell(p[0]*.94,p[1]*.94,8,7,O);b.ell(p[0]*.94,p[1]*.94,6,5,G[1]);b.ell(p[0]*.94-1,p[1]*.94-1,3,2.4,G[3]);b.R(p[0]*.94,p[1]*.94+1,2,2,G[2])});for(i=0;i<10;i++){b.ell(-41+i*9,-36,2.4,2,G[3]);b.ell(-41+i*9,36,2.4,2,G[4])}return b.bild()})()},
 // Groms Schrank: eisenbeschlagene Eiche, Tür in vier Stellungen
 schrankTeil,schrankTeil,schrankTeil,schrankTeil,
 function(){NEU.schloss=(function(){b=B(26,32,13,12);b.ell(0,-3,8,9,O);b.ell(0,-3,6,7,'#a9aca8');b.ell(0,-3,3.4,4.6,0);b.R(-10,0,20,17,O);b.R(-8,2,16,13,function(x,y,i,j){return j<1?'#ffe48a':i<2?'#e8bd4e':i>13||j>11?'#8e6118':hs(x*3+y*7)>.9?'#a87a1c':'#c8922c'});b.R(-1,6,3,3,O);b.R(0,8,1,4,O);return b.bild()})()},
 // Groms Pranke: haarig, ein Barren zwischen den Fingern
 function(){NEU.pranke=(function(){b=B(60,34,50,16);b.R(-24,-8,34,15,O);b.R(-22,-6,32,11,function(x,y,i,j){return j<2?'#d49a70':j>8?'#7a4c32':hs(x*3+y*5)>.9?'#7a4c32':'#b57a54'});for(i=0;i<16;i++)b.R(-20+hs(i)*28,-6+hs(i*7)*10,1,2,'#4e331b');b.R(-36,-10,16,19,O);b.R(-34,-8,13,15,function(x,y,i,j){return j<2?'#e0ac84':j>12?'#8a5a3a':'#c48a60'});for(i=0;i<4;i++){b.R(-42,-9+i*5,11,5,O);b.R(-41,-8+i*5,10,3,i%2?'#c48a60':'#d49a70');b.R(-41,-8+i*5,2,2,'#efd2b4')}b.R(-48,-6,12,12,O);b.R(-46,-4,9,8,'#77797a');b.R(-46,-4,9,2,'#d4d4c8');b.R(-46,2,9,2,'#55585a');return b.bild()})()},
 function(){NEU.fuss=[0,1].map(function(k){b=B(22,14,8,10);b.R(-4,-9,7,8,O);b.R(-3,-9,5,8,k?'#a86d50':'#c48a60');b.R(-5,-4,16,7,O);b.R(-4,-3,14,4,k?'#a86d50':'#c48a60');for(i=0;i<3;i++)b.R(5+i*2,-4,1,3,'#7a4c32');b.R(-2,-7,1,2,'#4e331b');return b.bild()})}];
// Eine Tür von vieren je Aufruf
function schrankTeil(){var eine=function(k){b=B(130,128,56,116);var A=['#6d4a2a','#83603a','#4e331b','#a07c4c','#5d3f23'],E=['#55585a','#77797a','#a9aca8','#33363a'];
  b.R(-32,-6,8,10,O);b.R(-30,-6,4,8,'#5d3f23');b.R(24,-6,8,10,O);b.R(26,-6,4,8,'#5d3f23');W.holz(b,-34,-98,68,94,A,3);b.R(-40,-104,80,9,O);b.R(-38,-102,76,5,function(x,y,i,j){return j<1?'#c49a62':hs(x*1.7+y)>.8?'#a07c4c':'#83603a'});
  // Innenraum mit allem, was er nicht mehr bekommt: Barren, Kohle, ein Stiefel, ein halbes Brot
  b.R(-28,-90,56,80,O);b.R(-26,-88,52,76,function(x,y,i,j){return hs(x*2+y*9)>.9?'#3a2616':'#2a1a10'});b.R(-26,-52,52,3,'#83603a');for(i=0;i<4;i++){b.R(-23+i*11,-59+(i%2),9,6,O);b.R(-22+i*11,-58+(i%2),7,4,E[1]);b.R(-22+i*11,-58+(i%2),7,1,E[2])}for(i=0;i<3;i++){b.R(-18+i*11,-66,9,6,O);b.R(-17+i*11,-65,7,4,E[0]);b.R(-17+i*11,-65,7,1,E[2])}
  for(i=0;i<9;i++)b.ell(-20+i*5,-16-hs(i*3)*5,4,3.4,i%3?'#1c1a1c':'#3a363a');b.ell(12,-28,9,5,O);b.ell(12,-28,7.4,3.8,'#b98046');b.R(8,-31,2,2,'#e0bd84');b.R(12,-31,2,2,'#e0bd84');b.R(-20,-40,8,14,O);b.R(-19,-39,6,11,'#6a4826');b.R(-19,-31,12,5,O);b.R(-18,-30,10,3,'#8a6238');
  // Tür: schmal gesehen, wenn sie offen steht (Scharnier an der abgewandten Seite)
  var w=[20,34,48,58][k],x0=30-w;b.R(x0-2,-92,w+4,84,O);b.R(x0,-90,w,80,function(x,y,i,j){var n=Math.floor(i/w*4),u=i/w*4-n,q=hs(n*31+Math.floor((j+hs(n)*30)/13)*7+i%3);return u<1.2*4/w?A[2]:j<1?A[3]:q>.86?A[1]:q<.14?A[4]:hs(x*3.3+y*.7)>.93?A[2]:A[0]});
  [-82,-24].forEach(function(y){b.R(x0,y-1,w,9,O);b.R(x0,y,w,7,function(X,Y,i,j){return j<1?E[2]:hs(X*3+Y)>.9?'#8a4a26':j>5?E[3]:E[1]});for(i=0;i<Math.max(2,w/12);i++){b.R(x0+3+i*w/Math.max(2,w/12),y+2,3,3,E[3]);b.p(x0+3+i*w/Math.max(2,w/12),y+2,'#d4d4c8')}});
  b.R(x0+2,-54,6,12,O);b.R(x0+3,-53,4,10,E[1]);b.R(x0+4,-49,2,4,O);
  if(k===3){b.R(-20,-72,42,26,O);b.R(-18,-70,38,22,function(x,y,i,j){return j<1?'#fff8e0':hs(x*2+y*5)>.94?'#c8b98a':'#efe4c2'})}return b.bild()};NEU.schrank=NEU.schrank||[];NEU.schrank[NEU.schrank.length]=eine(NEU.schrank.length)}
function bauTeil(){var a=jetzt();if(!W){W=F().werk;B=W.Blatt}BAUER.shift()();var e=jetzt()-a;M.bau+=e;M.bauMax=Math.max(M.bauMax||0,e);if(!BAUER.length)T=NEU;return!BAUER.length}
function bauen(){if(!T)while(!bauTeil());}
function vorzeichnen(){if(T||BAU||!F()||!F().folgen||!BD)return;BAU=1;(function weiter(){var f=function(){try{if(!T&&!bauTeil())return weiter()}catch(e){M.fehler=String(e&&e.stack||e).slice(0,300)}BAU=null};if(root.requestIdleCallback)root.requestIdleCallback(f,{timeout:400});else root.setTimeout(f,40)})()}
function tl(g,c,x,y,li){if(li){g.save();g.translate(r(x),0);g.scale(-1,1);g.drawImage(c,-c.ox,r(y)-c.oy);g.restore()}else g.drawImage(c,r(x)-c.ox,r(y)-c.oy);M.teile++}
// Handvoll Bewegungen: Wurf mit Schwerkraft, Sinken mit Schaukeln
function wurf(a,b,h,u){return[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-Math.sin(u*Math.PI)*h]}
var ruht=function(){return SZ&&SZ.still};
var SCHLAG=[.4,1.08,1.76];      // Augenblick, in dem der Wedel vorn ankommt

// ══════ Dinge hinter ihm ══════
var DING={
 schild:function(g,s,d,id){bauen();var x=d*(id==='schneller'?82:90),leinen=id==='schneller',ein=Math.min(1,s/.18),y=ein<1?-(1-ein)*26:s>.18&&s<.28?2:0,S=TX.szenen[id];
  F().schatten(g,x,3,40,5);tl(g,T.tafel[leinen?1:0],x,y);
  if(!leinen)wortAuf(g,S.oben,x,y-94,'#3a2616',16);
  var u=Math.max(0,Math.min(1,(s-.35)/1.3));
  if(leinen)strich(g,x,y-66,u);else{var c=schrift(S.preis,48,'#b3242a','');g.drawImage(c,0,0,r(c.width*u),c.height,r(x-c.width/2),r(y-80),r(c.width*u),c.height);
   // Nasen: frische Farbe läuft
   if(u>=1)for(var i=0;i<3;i++){var h=Math.min(12,(s-1.65)*[14,9,18][i]);g.fillStyle='#b3242a';g.fillRect(r(x-24+i*21),r(y-46),2,Math.max(0,r(h)))}}
  if(id==='rahmen'&&s>1.2){var q=Math.min(1,(s-1.2)/.3),b=q<1?-(1-q*q)*110:s<1.6?-Math.abs(Math.sin((s-1.5)*31))*5:0;tl(g,T.prunk,x,y-67+b);if(s>1.6)tl(g,T.stern[Math.floor(s*6)%2],x+[-54,52,-50][Math.floor(s*2)%3],y-67+[-34,30,28][Math.floor(s*2)%3])}
  if(leinen&&u>=1)wortAuf(g,S.preis,x,y-54,'#b3242a',16);
  if(s>.3&&!leinen)tl(g,T.klecks[0],x-d*30,7);if(s>.9)tl(g,T.klecks[1],x+d*12,9)},
 schrank:function(g,s,d){bauen();var x=d*92,n=Math.max(0,s-DAUER),geht=!ruht()&&n>.15,zu=s>1.05,k=s<.35?0:s<.6?1:s<.7?0:s<.85?2:s<.95?1:s<1.05?2:3,w=!zu?Math.sin(s*46)*2:s>1.95&&s<2.6&&!ruht()?Math.sin(s*60)*2:0,y=0;
  // Er bekommt Füße und schleicht davon
  if(geht){var t=n-.15;x+=d*t*46;y=-6-Math.abs(Math.sin(t*15))*4;F().schatten(g,x,3,34,5);if(n<NACH-.22){tl(g,T.fuss[1],x-12+Math.sin(t*15)*8,2-Math.max(0,Math.cos(t*15))*5,d<0);tl(g,T.fuss[0],x+12-Math.sin(t*15)*8,3-Math.max(0,-Math.cos(t*15))*5,d<0)}}else F().schatten(g,x,3,40,6);
  if(n<NACH-.22){tl(g,T.schrank[k],x+w,y,d<0);if(zu){wortAuf(g,TX.szenen.schrank.oben,x+w-d*1,y-70,'#8e1f2a',16);if(s>1.5)tl(g,T.schloss,x+w-d*22,y-46+(s<1.62?-10:0))}}
  if(!zu){var a=s<.5?0:Math.min(1,(s-.5)/.55);tl(g,T.pranke,x+w+d*(-8+a*30)+(s<.5?-d*Math.abs(Math.sin(s*14))*6:0),y-60+Math.sin(s*30)*2,d<0)}}
};
function wortAuf(g,s,x,y,f,px){var c=schrift(s,px,f,'');g.drawImage(c,r(x-c.width/2),r(y));M.teile++}
// Das schnellste Porträt der Welt: Kreis, zwei Punkte, ein Strich
function strich(g,x,y,u){var i,n=Math.floor(u*60);g.fillStyle='#22150c';for(i=0;i<n;i++){var a=i/28*6.28;if(i<28)g.fillRect(r((x+Math.cos(a-1.5)*17)/2)*2,r((y-6+Math.sin(a-1.5)*17)/2)*2,4,4);else if(i<34)g.fillRect(r(x-8),r(y-12),4,i-27);else if(i<40)g.fillRect(r(x+5),r(y-12),4,i-33);else if(i<52){g.fillStyle='#b3242a';g.fillRect(r(x-10+(i-40)*1.8),r(y+Math.sin((i-40)/12*3.14)*4),3,3)}else{g.fillStyle='#8a6a35';g.fillRect(r(x-14+(i-52)*4),r(y-27-(i%2)*4),3,8)}}}

// ══════ Teilchen davor ══════
var TEILE={
 wedel:function(g,s,d,id,z){bauen();var i,k,B=root.L4BARDE,L=[d*70,-140],still=ruht();if(B&&z.nr===6)L=[(B.ort.x-z.x0)*2-14,(B.ort.y-z.y0)*2-44];
  SCHLAG.forEach(function(t,n){var u=(s-t)/.75;if(still&&n)return;if(u<0||u>1)return;for(i=0;i<7;i++){var w=i*.9+n,q=T.staub[Math.max(0,3-Math.floor(u*3.2)-(i%2))];g.globalAlpha=1;if(u>.6&&(i+n)%2)continue;tl(g,q,d*(78+Math.cos(w)*(10+u*30)),-56+Math.sin(w)*(8+u*16)-u*26)}
   if(u<.55)wort(g,TX.szenen.peitsche.laut[n],d*(94+n*8),-106-u*20-n*6,['#ffe48a','#ffd0dc','#c8f0e4'][n],32)});
  if(still)return;
  // Federn lösen sich und schaukeln zu Boden, Münzen springen aus der Laute in seinen Sack
  for(i=0;i<6;i++){var t0=SCHLAG[i%3]+.05+i*.03,u=(s-t0);if(u<0)continue;var y=Math.min(4+i%3*3,-74+u*34),lieg=y>=4;tl(g,T.feder[(i*2+1)%9][lieg?0:Math.floor(u*3+i)%2],d*(60+i*13)+(lieg?0:Math.sin(u*4+i)*12),y)}
  for(i=0;i<9;i++){t0=SCHLAG[i%3]+.08+Math.floor(i/3)*.07;u=(s-t0)/.62;if(u<0||u>1)continue;var p=wurf(L,[z.seite*56,-52],40+i%3*14,u);tl(g,T.muenze[Math.floor(u*14+i)%4],p[0]+(i%3-1)*10*(1-u),p[1])}
  for(i=0;i<5;i++){u=(s-.5-i*.42)/1.1;if(u<0||u>1)continue;tl(g,T.note[i%2],L[0]+20+Math.sin(u*7+i)*8+i*7,L[1]-24-u*50)}
  if(s>2.75)wort(g,TX.szenen.peitsche.laut[3],L[0]+72,L[1]-6-(s-2.75)*10,'#f4ead0',32)},
 trommel:function(g,s,d,id,z){bauen();var i,u,still=ruht();if(s<1.5){var X=TX.szenen.anfeuern.laut[0],n=Math.min(X.length,1+Math.floor(s*8));wort(g,X.slice(0,n),d*8,-150-Math.floor(s*14)%2*2,'#ffe48a',32);for(i=0;i<4;i++){u=(s*7+i/4)%1;g.fillStyle='#fff0b0';g.fillRect(r(d*(20+(i-1.5)*18*(1+u*.5))),r(-58-u*20),2,6);M.teile++}}
  else{if(s<2.7)wort(g,TX.szenen.anfeuern.laut[1],d*8,-154-Math.abs(Math.sin((s-1.5)*9))*8,'#ffd0dc',32);for(i=0;i<34;i++){u=still?.5:(s-1.5-hs(i)*.25);if(u<0)continue;var y=Math.min(6+i%4*2,-120-Math.sin(Math.min(1,u*2.4)*1.57)*(24+hs(i*3)*40)+Math.max(0,u-.4)*(92+hs(i*7)*40)),x=(hs(i*5)-.5)*230*Math.min(1,u*2.2);if(!still&&y<4)x+=Math.sin(u*6+i)*7;tl(g,T.zettel[i%4][y>=4?0:Math.floor(u*8+i)%3],x+d*8,y)}}},
 lohn:function(g,s,d,id,z){bauen();var B=root.L4BARDE,i,u,still=ruht(),Z=[d*70,-40];if(B&&z.nr===6&&B.topf)Z=[(B.topf.x-z.x0)*2,(B.topf.y-z.y0)*2-30];
  // Die Motte wohnt in der Lohntüte
  var a=still?1:s*2.2;if(s>.15){var mx=-d*(34+Math.sin(a*2.1)*16+(s>2?(s-2)*30:0)),my=-86-Math.min(1,s)*26+Math.cos(a*3.3)*8-(s>2?(s-2)*18:0);tl(g,T.motte[Math.floor(s*14)%2],mx,my)}
  if(s>1.1&&s<1.5)wort(g,TX.szenen.bezahlen.laut[0],d*44,-128,'#f4ead0',32);
  if(still)return;for(i=0;i<2;i++){u=(s-1.75-i*.22)/.4;if(u>=0&&u<1){var p=wurf([d*52,-34],Z,34,u);tl(g,T.muenze[Math.floor(u*12)%4],p[0],p[1])}}
  if(s>2.12&&s<2.9)wort(g,TX.szenen.bezahlen.laut[1],Z[0],Z[1]-38-(s-2.12)*16,'#ffe48a',32);
  for(i=0;i<8;i++){u=((s-.9)-i*.24)/.5;if(u<0||u>1||s>2.5)continue;tl(g,T.tropfen,d*(14+(i%2?10:-4)+u*8*(i%2?1:-1)),-82+u*u*80)}},
 schild:function(g,s,d,id){bauen();var i,u;if(ruht())return;
  // Spritzer vom Pinsel, solange er malt
  if(s>.35&&s<1.8)for(i=0;i<8;i++){u=((s*2.4+i/8)%1);var p=wurf([d*66,-62],[d*(40+hs(i*3)*90),6],18+hs(i)*20,u);g.fillStyle=i%3?'#c0282c':'#8e1a20';g.fillRect(r(p[0]),r(p[1]),i%2?4:2,i%2?2:4);M.teile++}
  if(s>1.8&&s<3){wort(g,TX.szenen[id].laut[0],d*82,-134-(s-1.8)*8,id==='billiger'?'#c8f0e4':'#ffe48a',32)}},
 schrank:function(g,s,d){bauen();var i,u,n=Math.max(0,s-DAUER),x=d*92;
  if(s>1.05&&s<1.4){for(i=0;i<8;i++)tl(g,T.staub[Math.max(0,2-Math.floor((s-1.05)*8))],x+(i-3.5)*13,2-i%2*4);wort(g,TX.szenen.schrank.laut[0],x,-142,'#ffe48a',32)}
  if(s>=1.55&&s<2.05)wort(g,TX.szenen.schrank.laut[1],x,-140,'#f4ead0',32);
  if(ruht())return;if(s>.1&&s<1.05)for(i=0;i<3;i++){u=(s*2.6+i/3)%1;g.fillStyle='#d4d4c8';g.fillRect(r(x-d*(46+i*6+u*16)),r(-90-i*12-u*8),6,2);M.teile++}
  if(n>NACH-.42)for(i=0;i<9;i++){u=(n-(NACH-.42))/.42;tl(g,T.staub[Math.max(0,3-Math.floor(u*3.4))],x+d*46+Math.cos(i*.7)*(8+u*34),-46+Math.sin(i*.7)*(12+u*42))}}
};

// ══════ Zugaben: Sie glauben ihm (nur zu sehen) ══════
var ZUG=0;function zugabe(){root.setTimeout(zugabe,5000);if(!TX||ruhig()||SZ||D.hidden||!L4.laeuft||!L4.laeuft())return;var B=root.L4BARDE,l=LAUF.filter(function(q){return q.id==='anfeuern'&&q.phase==='laeuft'})[0];if(!l||!B||!B.lage||GESEHEN.indexOf(l.q)<0)return;
 var k=kern(),st=k?(k.zustand.tick%12000)/500:12,A=root.AT3AUFTRITT,a=A&&A.lage&&A.lage(),c=L4.kamera(),t=jetzt();if(st<16||B.lage().nacht||B.lage().haltung!=='stehen'||a&&(a.lied||a.ton)||t<ZUG||Math.abs(B.ort.x-c.x)>c.cw/2/c.z||Math.abs(B.ort.y-c.y)>c.ch/2/c.z)return;
 ZUG=t+14000;B.haltung('singen',3600);var L=TX.zugaben;B.blase(L[Math.floor(t/14000)%L.length],3200);root.setTimeout(function(){if(B.lage().haltung==='singen')B.haltung('stehen')},3700)}

// ══════ Laden ══════
function bildLaden(u){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){var c=L4._leinwand(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=function(){no(new Error('Missing picture '+u))};i.src=u+VQ})}
function json(u){return root.fetch(u+VQ).then(function(q){if(!q.ok)throw new Error('Missing file '+u);return q.json()})}
var BEREIT=json(BASIS+'../sprache/finanzen-ideen-en.json').then(function(t){TX=t;return true})['catch'](function(e){M.fehler=String(e&&e.message||e);if(root.console)root.console.warn('FI8:',e);return false});
// Figur und Einhängen erst, wenn der Rundgang da ist (?fi5=0: nur die Karten)
var BOGEN=null;function bogen(){if(BOGEN)return BOGEN;return BOGEN=Promise.all([bildLaden(BASIS+'szenen.png'),json(BASIS+'szenen.json')]).then(function(q){BI=q[0];BD=q[1];M.bereit=true;if(offen().length)vorzeichnen();return true})['catch'](function(e){BOGEN=null;M.fehler=String(e&&e.message||e);return false})}
(function warte(n){var S=root.L4SILVIUS;if(S&&S.halt){for(var i=1;i<=8;i++)S.halt(i,haltet);bogen();frage();root.setTimeout(zugabe,8000)}else if(n<120)root.setTimeout(function(){warte(n+1)},500)})(0);

root.L4FINANZSZENEN={bereit:BEREIT,bogen:bogen,frage:frage,bild:bild60,los:los,mess:M,ORTE:ORTE,ART:ART,DAUER:DAUER,NACH:NACH,STILL:STILL,texte:function(){return TX},offen:function(){return offen().map(function(l){return l.id})},
 lage:function(){return SZ?{id:SZ.id,art:SZ.art,s:zeit(),haelt:!SZ.weg,station:SZ.nr,still:SZ.still}:null},
 // nur für Prüfwerkzeuge: Laufende stellen, alles als ungesehen merken
 _lauf:function(L){GESEHEN=[];nimm(L)},_schluss:schluss};
})(typeof self!=='undefined'?self:this);
