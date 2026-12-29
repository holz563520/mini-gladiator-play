// WAS DIE DATEI TUT: Die besonderen Stücke der Schatzkammer, „Things Money Did“ (AT3 Schritt SC9, SCHATZKAMMER_FAHRPLAN.md). self.AT3SCHATZSTUECKE, nur Hauptkern (die Rechnung läuft auch in Node). Wird von ludus/unten/schatzkammer.js geladen und meldet sich an der Stelle „stuecke“ von L4SCHATZ an.
// Fünf Stücke in fünf Nischen: The First Coin, The Dearest Mistake, The Golden Tooth, The Best Day, Low Tide. Nische 6 bleibt der Vorhang, bis ein großes Ziel gewählt ist (GROSSES_ZIEL_FAHRPLAN.md). Mehr als sechs Nischen gibt es nie: Wer etwas dazulegen will, ersetzt ein Stück.
// · NUR ANZEIGE UND ERINNERUNG: kein Bonus, kein Verkauf, keine Aufgabe, nichts im Spielstand. Alles kommt aus bild.stuecke (AT3SCHATZ, SC2). Trophäen, Waffen, Köpfe, Bilder und Titel gehören nie hierher.
// · Ein Stück sieht aus wie sein Rekord: form(stück) → {id, g: Größe 1 …, v: Spielart 0|1 aus Tag und Zahl}. Tooth wächst mit Stufe 7 bis 10, der Münzturm mit dem Gewinn, die Quittung mit dem Betrag, der Kerzenstummel wird kürzer.
// · NEUER REKORD: Das alte Stück versinkt im Brett, das neue kommt herauf (1,1 s). Auch wer erst später hinuntergeht, sieht den Wechsel einmal: gemerkt nur bis zum Neuladen (GESEHEN), ein geladener Spielstand (andere Welt oder früherer Tag) beginnt ohne Wechsel.
// · Karte beim Antippen: das Stück groß, Name, Tag, Zahl, Satz. Leere Nische: worauf sie wartet und wo die Trophäen sind. Am Todestag (trauertag) nur die ruhigen Sätze „still“.
// · Leistung: jedes Stück einmal vorgezeichnet (42 × 52 Weltpunkte), beim Verlassen frei. Bewegt sind drei Teile: ein Funke, der reihum geht, Rauch am Docht, der Vorhang. Bei „Bewegung reduzieren“ steht alles still.
// Notausschalter ?sc9=0 (leere Nischen wie bisher), ?sc=0. Texte sprache/schatz-stuecke-en.json, Namen der Quellen aus sprache/finanzen-en.json. Test tests/at3-sc9.cjs, Bilder und Video tools/sc9-bilder.cjs.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,IDS=['coin','mistake','tooth','best','low'];
// ══════ Rechnung (auch Node) ══════
var GR={mistake:[500,2500],best:[100,300,700,1500,3000,6000,12000],low:[1,100,500],tooth:[22000,35000,70000]};
function groesse(id,gold){var L=GR[id]||[],n=1,i;for(i=0;i<L.length;i++)if(gold>=L[i])n=i+2;return n}
function form(s){return s?{id:s.id,g:groesse(s.id,s.gold),v:s.id==='coin'||s.id==='tooth'?0:Math.abs(Math.round((s.tag||0)+s.gold))%2}:null}
function schluessel(s){return s?[s.id,s.tag,s.gold,s.quelle||''].join('|'):''}
function zahl(n){return(n<0?'−':'')+String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+$)/g,',')}
function satz(t,o){return String(t).replace(/\{(\w)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
// Karte als Daten: {name, wann, zahl, satz, klein}. Tage zählen im Buch ab 0, gezeigt wird ab 1 wie im Tagesbericht
function karte(i,b,T,Q){var s=b.stuecke[i],tr=b.trauertag,X;
 if(i===5){X=T.vorhang;return{name:X.name,wann:'',zahl:'',satz:tr?X.still:X.satz,klein:tr?'':X.klein}}
 if(!s){X=T.leer;return{name:X.name,wann:'',zahl:tr?'':X.wartet[IDS[i]],satz:tr?X.still:X.satz,klein:tr?'':X.klein}}
 X=T.stueck[s.id];var d=s.tag==null?b.tag:s.tag,w=satz(T.tag,{d:zahl(d+1)}),q=s.quelle&&Q&&Q[s.quelle],k=X.klein;if(Array.isArray(k))k=k[groesse(s.id,s.gold)-1];
 if(d===b.tag)w+=', '+T.heute;else if(d===b.tag-1)w+=', '+T.gestern;
 return{name:X.name,wann:w+(q?' · '+q[0]:''),zahl:satz(s.gold<0&&X.minus||X.zahl,{g:zahl(s.gold)}),satz:tr?X.still:X.satz,klein:tr?'':k}}
// Welche Nischen sollen den Wechsel zeigen? alt = zuletzt Gesehenes {welt, tag, s: Stücke}. Andere Welt, früherer Tag oder ein Rekord, der schlechter wurde: anderer Spielstand, also keiner
function zurueck(a,s){return!!a&&(!s||s.tag<a.tag||s.tag===a.tag&&(s.id==='low'?s.gold>a.gold:s.gold<a.gold))}
function neue(alt,welt,b){if(!alt||alt.welt!==welt||b.tag<alt.tag||IDS.some(function(x,i){return zurueck(alt.s[i],b.stuecke[i])}))return[];return IDS.map(function(x,i){return i}).filter(function(i){return b.stuecke[i]&&schluessel(b.stuecke[i])!==schluessel(alt.s[i])})}
var R={IDS:IDS,groesse:groesse,form:form,schluessel:schluessel,karte:karte,neue:neue,zahl:zahl};
if(NODE){module.exports=R;return}
var S4=root.L4SCHATZ,U=root.L4U,A=root.AT3HAUFEN,Z=root.AT3ZAHLEN,D=root.document,SUCHE=root.location.search;root.AT3SCHATZSTUECKE=R;
if(!S4||!U||!A||!Z||/[?&]sc9=0(?![0-9])/.test(SUCHE))return;
var P=A.Pinsel,RM=A.RAMPE,O=A.O,W=84,H=104,BRETT=86,DAUER=1.1,RUHE=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches);
var SK=D.currentScript&&D.currentScript.src||'',BASIS=SK.replace(/[^/?#]*([?#].*)?$/,'')+'../sprache/',V=(SK.match(/[?&]v=([^&#]+)/)||[])[1],VQ=V?'?v='+V:'';

// ══════ Zeichnen ══════ 84 × 104 Bildpunkte wie die Nische, ein Punkt = ein Weltpunkt; alles steht auf dem Brett (Zeile 86)
var MALE={
 // auf Samt unter der Glasglocke, mit Bissprobe
 coin:function(q){q.viel([[18,87],[21,77],[30,73],[54,73],[63,77],[66,87]],RM.rot,function(x,y){return .95-(y-72)/20+Math.sin(x*.5)*.12});q.r(18,85,48,2,'#c88e29');[18,64].forEach(function(x){q.r(x-1,80,4,4,'#e6b642');q.r(x-1,84,4,5,'#a06a18')});
  var rund=function(b){return function(u){return b*Math.sqrt(1-Math.pow((u*2-1)*.92,2))}};q.dreh(42,42,32,rund(16.5),RM.gold);q.dreh(42,46,24,rund(12),['#a06a18','#c88e29','#e6b642'],{licht:.4});
  // Kopf mit Lorbeer, dazu der Abdruck der Zähne
  q.r(39,51,7,8,'#6f4410');q.r(37,54,2,3,'#6f4410');q.r(40,59,5,3,'#6f4410');q.r(37,62,11,3,'#6f4410');q.r(40,50,6,2,'#f8da76');q.r(46,52,2,4,'#f8da76');q.r(30,51,2,8,'#fff4bc');
  [[54,44,8],[52,46,10],[54,48,8],[52,50,10],[54,52,8]].forEach(function(a){q.r(a[0],a[1],a[2],2,'#00000000')});[[52,44],[50,46],[52,48],[50,50],[52,52]].forEach(function(a){q.r(a[0],a[1],2,2,'#6f4410')});q.rand();
  var g='#a9dbe0',i;for(i=0;i<=60;i++){var w=Math.PI*i/60;q.p(42.9-Math.cos(w)*24,46-Math.sin(w)*22,i<24?'#e4f6f4':g)}for(i=46;i<84;i+=2){q.p(18,i,i<62?'#e4f6f4':g);q.p(66,i,'#6fa6ac')}
  q.r(25,38,2,20,'#e4f6f4b0');q.r(29,34,2,8,'#e4f6f480');q.r(60,62,2,12,'#a9dbe070');q.r(40,18,4,4,'#e6b642');q.p(40,18,'#fff4bc');q.r(38,22,8,2,'#a06a18')},
 // Quittung im Rahmen: g 1 Zettel, 2 länger, 3 passt nicht mehr hinein und läuft über das Brett
 mistake:function(q,g,v){q.li(42,17,28,27,'#8f7c58');q.li(42,17,56,27,'#8f7c58');q.r(40,14,4,5,'#d8dadb');
  q.stoff(17,25,50,60,RM.gold,'metall',4);q.stoff(20,28,44,54,RM.holz,'holz',3);q.r(24,32,36,46,'#2a1a10');[[17,25],[61,25],[17,79],[61,79]].forEach(function(a){q.r(a[0],a[1],6,6,'#f8da76');q.r(a[0]+2,a[1]+2,2,2,'#6f4410')});
  var x=28,w=28,b=g===1?70:g===2?78:100,k,n;q.viel([[x,34],[x+w,33],[x+w,b-3],[x+w-5,b],[x+w-10,b-3],[x+w-15,b],[x+w-20,b-3],[x,b]],RM.papier,function(a,c){return .95-(a-x)/60-(c>84?.35:0)-(c>78&&c<84?.2:0)});
  for(k=0,n=36;n<b-(g===3?14:18);k++,n+=4){q.r(x+3,n,[12,9,13,7,11,10][k%6],2,'#8f7c58');q.r(x+20,n,k%3?5:3,2,'#6b5f47')}
  q.r(x+3,b-(g===3?12:16),22,2,'#5a3018');q.r(x+13,b-(g===3?9:12),12,3,'#b93a40');q.r(x+15,b-(g===3?6:9),10,2,'#b93a40');
  var sx=v?34:50,sy=g===3?74:g===2?70:62;q.kugel(sx,sy,6,6,RM.rot);q.r(sx-2,sy-3,4,2,'#d65f5c');q.r(sx-1,sy,2,3,'#4c0d16');
  // Sprung im Glas, da wo jemand dagegengeschlagen hat
  q.li(58,32,50,42,'#e4f6f4b0');q.li(50,42,54,50,'#e4f6f490');q.li(50,42,42,44,'#e4f6f470');q.rand()},
 // g 1 bis 4 = Stufe 7 bis 10: klein, mit Schleife, mit Krone, zu groß für das Brett
 tooth:function(q,g){var s=[.66,.84,1,1.16][g-1],b=22*s,h=52*s,y0=(g===4?90:84)-h,L=[[-.8,.14],[-.55,0],[-.25,.08],[0,.16],[.25,.08],[.55,0],[.82,.14],[.97,.36],[.84,.56],[.76,.8],[.62,1],[.36,.98],[.2,.74],[0,.63],[-.2,.74],[-.36,.98],[-.62,1],[-.76,.8],[-.84,.56],[-.97,.36]];
  if(g<4){q.viel([[20,87],[24,80],[60,80],[64,87]],RM.lila,function(x,y){return .9-(y-80)/12-(x-20)/90});q.r(20,85,44,2,'#c88e29')}
  q.viel(L.map(function(p){return[42+p[0]*b,y0+p[1]*h]}),RM.gold,function(x,y){var u=(x-42)/b,w=(y-y0)/h;return .98-(u+1)*.27-w*.34+(w>.62&&Math.abs(u)>.62?-.1:0)});
  q.li(42,y0+h*.17,42,y0+h*.3,'#6f4410');q.li(42,y0+h*.3,42-b*.3,y0+h*.36,'#a06a18');q.li(42,y0+h*.3,42+b*.3,y0+h*.36,'#a06a18');
  q.r(42-b*.68,y0+h*.16,Math.max(4,b*.24),4,'#fff');q.r(42-b*.78,y0+h*.26,3,h*.2,'#fff4bc');q.r(42-b*.5,y0+h*.56,2,h*.2,'#f8da76');
  // unten hängt noch ein wenig Vorbesitzer
  q.r(42-b*.6,y0+h-6,5,4,'#96222d');q.r(42+b*.38,y0+h-5,5,3,'#96222d');q.r(42-b*.6,y0+h-2,2,g===4?2:3,'#d65f5c');
  if(g===2){var y=y0+h*.52;q.r(42-b*.84,y,b*1.68,5,'#b93a40');q.r(42-b*.84,y,b*1.68,2,'#d65f5c');q.viel([[42,y+2],[30,y-5],[29,y+9]],RM.rot,function(){return .7});q.viel([[42,y+2],[54,y-5],[55,y+9]],RM.rot,function(){return .5});q.r(40,y,5,5,'#4c0d16')}
  if(g>=3){var k,c=y0+4,bw=g===4?17:15;for(k=0;k<3;k++)q.viel([[42-bw+k*bw*.7,c],[42-bw+k*bw*.7+bw*.3,c-11],[42-bw+k*bw*.7+bw*.6,c]],RM.silber,function(x,yy){return 1-(yy-c+11)/22});q.r(42-bw,c-1,bw*2,6,'#b7bdc8');q.r(42-bw,c-1,bw*2,2,'#f3f2ea');q.r(42-bw,c+3,bw*2,2,'#6b717c');[-.6,0,.6].forEach(function(u,i){q.r(41+u*bw,c+1,3,3,['#b93a40','#4b9cac','#4ea56a'][i])})}
  q.rand();
  if(g===4){q.li(36,90,30,96,O);q.li(30,96,34,102,O);q.li(50,91,56,97,O);q.li(56,97,64,95,O);q.r(24,99,4,3,'#8f7f69');q.r(66,100,5,3,'#aa9a82')}},
 // Münzturm, höher mit dem Gewinn; ab g 6 ein zweiter, dazu ein Fähnchen, damit ihn niemand übersieht
 best:function(q,g,v){function turm(cx,n,s){for(var k=0;k<n;k++){var j=cx-13+(Math.round(A.hs(k*5+s)*3)-1)*2,y=81-k*6;q.r(j,y,26,7,'#6f4410');q.r(j,y,26,5,k%3===2?'#a06a18':'#c88e29');q.r(j+2,y,22,2,k===n-1?'#fff4bc':'#e6b642');q.r(j+4,y+3,2,2,'#6f4410');q.r(j+10,y+3,2,2,'#6f4410');q.r(j+16,y+3,2,2,'#6f4410');q.r(j+2,y+2,4,1,'#f8da76')}return 81-n*6}
  var n=g+2,two=g>=6;if(two)turm(57,g-2,9);var t=turm(two?33:42,n,v+1),cx=two?33:42;
  q.r(cx,t-14,2,20,'#86592f');q.viel([[cx+2,t-14],[cx+19,t-11],[cx+13,t-8],[cx+19,t-4],[cx+2,t-3]],v?RM.gruen:RM.blau,function(x,y){return .9-(x-cx)/30});q.p(cx,t-16,'#f8da76');
  if(!two){q.kugel(63,83,7,4,RM.gold);q.r(59,82,6,2,'#fff4bc')}q.r(18,84,8,3,'#c88e29');q.r(18,84,8,1,'#f8da76');q.rand()},
 // Kerzenstummel auf dem Teller, mit Bissen und Gabel: g 1 nur noch eine Pfütze, 4 noch ein Stück
 low:function(q,g,v){q.kugel(40,83,24,5,RM.silber,{unten:.1});q.r(22,82,36,2,'#6b717c');q.r(20,80,14,1,'#f3f2ea');
  q.kugel(40,80,g===1?14:11,4,RM.papier);var h=[4,14,22,32][g-1],y=81-h;
  if(g>1){q.zyl(32,y,17,h,RM.papier);q.r(32,y,17,2,'#fbf5de');[[42,8],[40,10],[42,8],[40,10],[44,6]].slice(0,g+1).forEach(function(a,k){q.r(a[0],y+k*2,a[1],2,'#00000000');q.r(a[0]-2,y+k*2,2,2,'#a8966c')});q.r(v?32:36,y+2,2,Math.min(h-4,12),'#fff');q.r(v?32:36,y+Math.min(h-4,12),4,4,'#fbf5de')}
  q.r(36,y-6,2,7,'#5a4636');q.r(36,y-8,2,2,'#f0884a');
  // Gabel: jemand hat Manieren
  q.li(56,84,61,64,'#9197a1');q.r(57,56,10,2,'#b7bdc8');[57,61,65].forEach(function(x){q.r(x,48,2,8,'#d8dadb')});q.r(60,58,4,6,'#9197a1');
  q.r(20,86,5,2,'#e8dfc2');q.r(60,87,3,2,'#c8b88e');q.rand()}};
function docht(f){return[37,81-[4,14,22,32][f.g-1]-8]}
var BILDER={};function stueckBild(s){var f=form(s),k=f.id+f.g+f.v;if(!BILDER[k]){var q=new P(W,H);MALE[f.id](q,f.g,f.v);BILDER[k]=q.bild()}return BILDER[k]}
function leereNische(i,s){return Z.nische(i,s?{id:'frei'}:null)}      // SC1: ohne Stück mit Spinnweb und Staubrand, mit unbekanntem Stück ganz leer
function maleGanz(g,i,s){g.clearRect(0,0,W+2,H+2);g.drawImage(leereNische(i,s),0,0);if(s)g.drawImage(stueckBild(s),0,0)}
// Vorhang in vier Lagen (Farben und Schild wie SC1), dahinter lehnt manchmal etwas
var TUCH=[];function* tuecher(){for(var n=0;n<4;n++){var q=new P(W,H),x,y;for(x=14;x<70;x+=2){var f=Math.sin(x*.55+n*.8)*.3+.5,u=86-((x+n*2)%14<4?4:0);for(y=16+Math.abs(x-42)*.16;y<u;y+=2){var d=n?Math.hypot((x-30-n*8)/12,(y-28)/9):9;q.ton(x,y|0,['#2c0a10','#4c1019','#701a25','#943040','#b85060'],f+(y<24?-.2:0)+(d<1?(1-d)*.45:0))}}
  q.r(12,16,60,3,'#c88e29');q.r(12,19,60,1,'#6f4410');[18,30,42,54,64].forEach(function(a){q.r(a,13,3,5,'#f7d777')});var j=n===2?2:0;q.r(14,34+j,56,52,O);q.r(16,36+j,52,48,'#e0d3ac');q.text('NOT',42,56+j,'#5a3018');q.text('YET',42,80+j,'#96222d');TUCH.push(q.bild());yield}}

// ══════ In der Kammer ══════
var T=null,Q=null,K=null,B=null,C=[],DA=[],WE=[],GESEHEN=null,SEIT=0,UHR=0,TEILE=null,M={wechsel:0,max:0};
var BEREIT=Promise.all([hole('schatz-stuecke-en.json').then(function(j){T=j}),hole('finanzen-en.json').then(function(j){Q=j.quellen},function(){Q=null})]).then(function(){if(K&&B)alles();return true}).catch(function(e){if(root.console)console.warn('SC9:',e);return false});
function hole(f){return root.fetch(BASIS+f+VQ).then(function(r){if(!r.ok)throw new Error(f+' '+r.status);return r.json()})}
function welt(){var X=root.AT3SPIEL;return X&&X.kern&&X.kern()||null}
function lage(i){var N=Z.NISCHEN[i];return{x:N[0]/2-21,y:N[1]/2-26,w:42,h:52}}
function eintrag(i){var L=K.bilder(),n;for(n=0;n<L.length;n++)if(L[n].id==='sc-nische'+i)return L[n];return null}
function frisch(i){var q=lage(i);K.neuStelle({x:q.x-1,y:q.y-1,w:q.w+2,h:q.h+2})}
// Name und Satz am Ort der Nische; die Karte darunter baut zeige()
function schild(i){if(!T)return;var q=lage(i),k=karte(i,B,T,Q);K.ort({id:'sc-nische'+i,name:k.name,sub:k.satz,platzhalter:false,flach:true,rect:{x:Math.max(0,q.x-1),y:q.y,w:44,h:52},tuer:{x:q.x+21,y:q.y+58},anker:{x:q.x+21,y:q.y}})}
function stelle(i,s){var e=eintrag(i);if(!e)return;if(!C[i])C[i]=A.leinwand(Z.nische(i,null).width,Z.nische(i,null).height);maleGanz(C[i].getContext('2d'),i,s);e.img=C[i];DA[i]=s;frisch(i)}
function alles(){for(var i=0;i<6;i++)schild(i);karteNeu()}
function merke(){GESEHEN={welt:welt(),tag:B.tag,s:B.stuecke.slice()}}
function setze(b,erst){var L=neue(GESEHEN,welt(),b);B=b;for(var i=0;i<5;i++){var s=b.stuecke[i],anders=schluessel(s)!==schluessel(DA[i]);if(WE[i]){WE[i].neu=s;continue}if(!erst&&!anders)continue;
  if(!RUHE&&L.indexOf(i)>=0)WE[i]={t:erst?-.9-i*.25:0,alt:erst?GESEHEN.s[i]:DA[i],neu:s};if(WE[i]){if(erst)stelle(i,WE[i].alt)}else stelle(i,s)}
 merke();alles()}
// Altes versinkt im Brett, Neues kommt herauf, dazu ein wenig Staub
function wechselBild(i,w){var g=C[i].getContext('2d'),u=Math.max(0,Math.min(1,w.t/DAUER)),s=u<.45?w.alt:w.neu,k=u<.45?u/.45:1-Math.min(1,(u-.5)/.4),y=Math.round(k*k*39)*2,n;
 g.clearRect(0,0,C[i].width,C[i].height);g.drawImage(leereNische(i,s||w.neu),0,0);if(s&&!(u>=.45&&u<.5)){var b=stueckBild(s),h=y?Math.max(0,BRETT+2-y):H;if(h>0)g.drawImage(b,0,0,W,h,0,y,W,h)}
 if(u>.3&&u<.95)for(n=0;n<9;n++){var a=A.hs(n*7+i),r=(u-.3)/.65;g.fillStyle=n%3?'#a39380':'#e0d3ac';g.fillRect(Math.round((16+a*50+(a-.5)*24*r)/2)*2,Math.round((84-Math.sin(r*3)*(8+A.hs(n)*20))/2)*2,2,2)}frisch(i)}
function takt(dt){UHR+=dt;for(var i=0;i<5;i++){var w=WE[i];if(!w)continue;var v=w.t;w.t+=dt;if(w.t<0)continue;if(w.t>=DAUER){WE[i]=null;stelle(i,w.neu);M.wechsel++;if(schluessel(w.neu)!==schluessel(B.stuecke[i]))stelle(i,B.stuecke[i]);continue}wechselBild(i,w)}leben()}
// Funke reihum über alles, was glänzt · Rauch am Docht · Vorhang alle neun Sekunden
var ORTE={coin:function(){return[33,48]},tooth:function(f){return[42-22*[.66,.84,1,1.16][f.g-1]*.55,(f.g===4?90:84)-52*[.66,.84,1,1.16][f.g-1]*.82]},best:function(f){return[f.g>=6?25:34,83-(f.g+2)*6]},mistake:function(){return[20,28]},low:function(){return[24,80]}};
function leben(){if(!TEILE)return;var L=[],i,r=TEILE.funke.rect,q,e,p=UHR%1.9;for(i=0;i<5;i++)if(DA[i]&&!WE[i])L.push(i);
 if(L.length&&p<.5){i=L[Math.floor(UHR/1.9)%L.length];e=ORTE[DA[i].id](form(DA[i]));q=lage(i);TEILE.funke.bild=[0,1,2,1,0][Math.floor(p*10)];r.x=Math.round(q.x+e[0]/2)-7;r.y=Math.round(q.y+e[1]/2)-7}else r.x=r.y=-99;
 r=TEILE.rauch.rect;if(DA[4]&&!WE[4]){e=docht(form(DA[4]));q=lage(4);r.x=Math.round(q.x+e[0]/2)-5;r.y=Math.round(q.y+e[1]/2)-22}else r.x=r.y=-99}
function an(k,b){K=k;C=[];DA=[];WE=[];TEILE=null;B=b;var nr=++SEIT,rest=0,steht=0;
 S4.arbeit((function*(){for(var i=0;i<5;i++){leereNische(i,b.stuecke[i]);if(b.stuecke[i])stueckBild(b.stuecke[i]);yield}if(!TUCH.length&&!RUHE)yield* tuecher();if(nr!==SEIT)return;steht=1;setze(B,true);if(RUHE)return;
  var q=lage(5);TEILE={funke:K.leben({id:'sc-stueck-funke',rect:{x:-99,y:-99,w:14,h:14},ebene:'oben',fps:10,male:function(g){var r=this.rect;g.drawImage(root.AT3LICHT.funke(TEILE&&TEILE.funke.bild||0),r.x,r.y,14,14)}}),
   rauch:K.leben({id:'sc-stueck-rauch',rect:{x:-99,y:-99,w:10,h:22},ebene:'oben',fps:6,male:function(g){var r=this.rect,n,y;for(n=0;n<7;n++){y=(n*3+Math.floor(UHR*6))%21;g.fillStyle=y>14?'#b8ae9c40':y>7?'#b8ae9c80':'#cfc6b4b0';g.fillRect(r.x+5+Math.round(Math.sin(y*.5+UHR)*(y/8)),r.y+21-y,1,2)}}}),
   tuch:K.leben({id:'sc-stueck-tuch',rect:{x:q.x,y:q.y,w:42,h:52},ebene:'hinten',fps:5,male:function(g){var p=UHR%9,n=p<2?[0,1,2,3,3,2,1,0,1,0][Math.floor(p*5)]:0,c=TUCH[n];if(c)g.drawImage(c,q.x,q.y,42,52)}})}})());
 U.takt(function(dt){if(nr!==SEIT||!K||!steht||RUHE)return;rest+=dt;if(rest<.08)return;var t=root.performance.now();takt(Math.min(rest,.3));rest=0;t=root.performance.now()-t;if(t>M.max)M.max=t});
 return{neu:function(b){B=b;if(steht)setze(b,false)},ende:ab,tipp:tipp}}
function ab(){SEIT++;if(K){['funke','rauch','tuch'].forEach(function(n){K.entferne('sc-stueck-'+n)});for(var i=0;i<5;i++){var e=eintrag(i);if(e)e.img=Z.nische(i,null)}}C.forEach(function(c){if(c)c.width=c.height=0});for(var k in BILDER)BILDER[k].width=BILDER[k].height=0;BILDER={};TUCH.forEach(function(c){c.width=c.height=0});TUCH=[];C=[];DA=[];WE=[];TEILE=null;K=B=null}

// ══════ Karte mit Datum und Satz ══════
function karteEl(){var u=K&&K._cv()&&K._cv().closest('.l4u');return u&&u.querySelector('.l4karte')}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function zeige(i){var e=karteEl();if(!e||!T||!B)return false;var k=karte(i,B,T,Q);stil();
 e.innerHTML='<button class="l4zu" aria-label="'+esc(T.zu)+'">×</button><div class="sc9"><canvas class="pixel" width="'+W+'" height="'+H+'" aria-hidden="true"></canvas><div><span class="leise">'+esc(T.reihe)+'</span><b>'+esc(k.name)+'</b>'+(k.wann?'<span class="sc9w">'+esc(k.wann)+'</span>':'')+(k.zahl?'<span class="sc9z">'+esc(k.zahl)+'</span>':'')+'<p class="sc9s">“'+esc(k.satz)+'”</p></div></div>'+(k.klein?'<p class="leise sc9k">'+esc(k.klein)+'</p>':'');
 var g=e.querySelector('canvas').getContext('2d');if(i===5)g.drawImage(Z.nische(5,null),0,0);else maleGanz(g,i,B.stuecke[i]);e.hidden=false;e.dataset.id='sc-nische'+i;return true}
// SC8 (tippen.js) fragt zuerst hier (n = wievielter Tipp auf dieselbe Nische): der 1. und 3. öffnen die Karte, der 2. und 4. und alles ab dem 5. gehören SC8 (Sprüche, Schimpfen). Ohne SC8 kommt der Tipp als Ereignis der Karte
function tipp(id,o){var m=/^nische([0-4])$/.exec(id),i=m?+m[1]:id==='vorhang'?5:-1,n=o&&o.n||1;return i>=0&&(n===1||n===3)&&zeige(i)}
function karteNeu(){var e=karteEl(),m=e&&!e.hidden&&/^sc-nische(\d)$/.exec(e.dataset.id||'');if(m&&e.querySelector('.sc9'))zeige(+m[1])}
function stil(){if(D.getElementById('sc9Css'))return;var s=D.createElement('style');s.id='sc9Css';s.textContent='.sc9{display:flex;gap:12px;align-items:flex-start}.sc9>div>.leise,.sc9 b{padding-right:40px}.sc9 canvas{flex:none;width:126px;height:156px;image-rendering:pixelated;background:#17110d}.sc9>div>*{display:block}.sc9 b{font-size:1.25em;line-height:1.1;margin:2px 0 4px}.sc9w{color:var(--blut)}.sc9z{margin-top:2px}.sc9 .sc9s{margin:8px 0 0;font-size:1.1em;line-height:1.15}.l4karte p.sc9k{margin:8px 0 0}';D.head.appendChild(s)}
root.addEventListener('ludus4u:tap',function(ev){var d=ev.detail||{},m=K&&d.karte==='schatzkammer'&&/^sc-nische(\d)$/.exec(d.id||'');if(m&&zeige(+m[1])&&ev.preventDefault)ev.preventDefault()});
Object.assign(R,{zeige:zeige,bereit:BEREIT,mess:M,bild:stueckBild,vergiss:function(){GESEHEN=null},stand:function(){return{da:DA.map(schluessel),wechselt:WE.map(function(w){return w?1:0}),gesehen:GESEHEN}}});
S4.platz('stuecke',an);
})(typeof self!=='undefined'?self:globalThis);
