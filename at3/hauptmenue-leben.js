// WAS DIE DATEI TUT: HM6b1 (HAUPTMENUE_FAHRPLAN.md): Leben und Kamera im Hauptmenü. self.AT3MENUELEBEN. Geladen nur von hauptmenue.js, sobald das Spielfeld steht.
// · Leute: Vor dem Pfahl stehen immer mindestens drei (publikum), dazu Durchgang (laeufer), auf dem ganzen Platz die Schaulustigen aus TD10, bei Arms Kunden mit echtem Handel (MV12), und im Wechsel die neun Szenen aus HM3 (ludus/platzleben/).
//   Alles vorhandene Figuren, fertig gebacken in hauptmenue/leute.json (tools/hm6-leute.cjs). Hinter jedem Menüblatt stehen eigene Leute (BLATT).
// · Kein Weltkern, kein Spielstand: KERN tut nur so. Die Teile des Markts bekommen ihn über ihr probe(…) geliehen. Nichts wird gebucht.
// · Programm: PLAN = je Lied Szenen [Sekunde im Lied, Name] und Fahrten der Kamera; negative Sekunden liegen in der Pause davor. Vorbild tools/hm-schnitt.cjs. Zu den Refrains steht die Kamera am Pfahl.
//   Eine Fahrt gilt nur, wenn ihre Szene wirklich läuft, sonst bleibt die Kamera bei den Sängern.
// · ende() räumt alles restlos weg: Leute, Bilder, Fuhre, Rinder, Köpfe, Waren, Diebe, Maler. Danach gehört das Feld dem Spiel.
// · Leistung: höchstens zwei große Szenen zugleich, Bilder je Szene erst kurz vorher geladen und danach freigegeben; sparen() halbiert die Leute und lässt die Kamera stehen.
(function(root){'use strict';
var PAUSE=7,VORLAUF=16;
// Orte in Weltpunkten, Zoom für ein 720 Punkte breites Bild. ab/da = Sekunde, in der die Kamera am Pfahl losfährt und wieder da ist
var PLAN={
 salutem:{len:57.018,S:[[8,'meckerer'],[17.4,'diebe']],F:[{s:'diebe',ab:20.8,da:48,P:[[24.2,1006,1585,3.1],[26,'dieb',0,3.1],[44.6,'dieb',0,3.1]]}]},
 canis:{len:112.129,S:[[13,'pruegelei'],[54,'kampf']],F:[{s:'pruegelei',ab:18.6,da:39,P:[[22,1120,1582,3.4],[35.4,1112,1582,3.4]]},{s:'kampf',ab:59.8,da:78,P:[[63.4,400,1588,3.2],[74,400,1588,3.2]]}]},
 famous:{len:59.162,S:[[-6,'feilschen'],[33.4,'spucken'],[48,'ochsen']],F:[{s:'feilschen',ab:-4,da:16.8,P:[[-.5,215,1535,3],[5.6,215,1535,3],[9.4,590,1535,2.8],[12.8,590,1535,2.8]]}]},
 panis:{len:48.792,S:[[33,'maler']],F:[{s:'ochsen',ab:-6.4,da:5.6,P:[[-3,385,1752,2.9],[2.4,385,1752,2.9]]},/* nur wenn die Fahrt unter die Erde (HM6c) ausfällt */{s:'ochsen',ab:23.4,da:36.2,P:[[26.4,430,1752,2.7],[27.4,'fuhre',0,2.7],[32.4,'fuhre',0,2.7]]}]},
 master:{len:56.692,S:[[8,'kopf']],F:[{s:'maler',ab:-6.6,da:5.2,P:[[-3.4,975,1744,3.4],[2,975,1744,3.4]]},{s:'kopf',ab:29.6,da:43.4,P:[[33,1225,1515,3.2],[39.8,1225,1515,3.2]]}]}};
var FOLGE=['salutem','canis','famous','panis','master'],GROSS=['spucken','meckerer','pruegelei','kampf','diebe','ochsen','feilschen','maler','kopf'];
// Plätze vor dem Pfahl: Köpfe unter den Gesichtern der Sänger (Füße ab y 1546), frei für Spucker und Meckerer (834 und 822 bei 1506 bis 1541) und den Weg des Hundes (y 1512)
var STEHT=[[806,1572],[846,1592],[962,1600],[882,1600],[780,1550],[924,1604]];
// Durchgang: hier geht man durchs Bild; je Blatt ein eigener Weg
var WEGE={pfahl:[[[700,1600],[868,1594],[1040,1602]],[[1040,1598],[900,1606],[700,1594]],[[790,1720],[796,1560],[800,1400]],[[804,1400],[812,1560],[806,1720]]],
 neu:[[[806,1580],[800,1420],[800,1318]],[[800,1318],[806,1430],[806,1580]]],load:[[[1040,1600],[1235,1604],[1420,1600]],[[1420,1610],[1235,1612],[1040,1606]]],opt:[[[420,1600],[600,1604],[770,1600]],[[770,1610],[600,1614],[420,1610]]],
 kampf:[[[700,1604],[600,1618],[470,1650]],[[720,1580],[640,1606],[560,1622]]], feilschen:[[[420,1612],[215,1624],[90,1616]],[[90,1628],[250,1632],[440,1626]],[[700,1600],[590,1612],[440,1616]]],ochsen:[[[700,1600],[420,1606],[200,1612]],[[720,1830],[420,1840],[230,1836]]],kopf:[[[1040,1626],[1235,1634],[1420,1630]],[[1420,1610],[1235,1628],[1040,1606]]],
 quit:[[[806,1560],[850,1668],[830,1800]],[[1040,1602],[930,1660],[806,1700]]]};
// Leute, die hinter dem offenen Menüblatt stehen: x, y, schaut nach x
var BLATT={neu:[[762,1414,800],[846,1410,800],[828,1440,800]],load:[[1176,1590,1225],[1284,1594,1225],[1310,1588,1225]],opt:[[560,1590,600],[650,1592,600],[688,1594,600]],cred:[[372,440,398],[404,446,398],[440,438,398]],quit:[[912,1712,890],[858,1700,890],[936,1694,890]],
 // dieselben drei an den Zielen der Fahrten, wo sonst nur die Szene selbst wäre
 feilschen:[[232,1618,290],[112,1614,150],[334,1612,290],[552,1604,600],[650,1610,600]],ochsen:[[300,1806,385],[352,1822,385],[486,1810,385]],kopf:[[1184,1616,1225],[1262,1622,1225],[1296,1612,1225]]};
if(typeof module!=='undefined'&&module.exports){module.exports={PLAN:PLAN,FOLGE:FOLGE,GROSS:GROSS,STEHT:STEHT,BLATT:BLATT,PAUSE:PAUSE};return}

var D=root.document,V='69765929',L4=null,L=null,H=null,DAT=null,ENDE=false,AN=false,SPAR=false,PF='pfahl',ALT={},KERN=null,M={bereit:false,fehler:'',szenen:{},da:0,ms:0,max:0,n:0,fahrten:0,ausgelassen:[]};
function fehl(e){M.fehler=String(e&&e.stack||e).slice(0,300);if(root.console)console.warn('HM6b1:',e)}
function skript(n,g){if(root[g])return Promise.resolve();return new Promise(function(ok,no){var s=D.createElement('script');s.src=n+'?v='+V;s.onload=function(){root[g]?ok():no(Error(n))};s.onerror=function(){no(Error(n))};D.head.appendChild(s)})}
function klon(x){return JSON.parse(JSON.stringify(x))}
function sicher(f){try{return f()}catch(e){fehl(e)}}

// ══════ Geliehener Weltkern ══════ Uhr, Fuhre, Köpfe, Waren, Besucher. Die Uhr läuft nur, solange eine Fuhre unterwegs ist, und bleibt am hellen Tag
var TAG0=20*12000+8*500,LEER=function(nr){return{nr:nr,stand:0,art:'',ort:-1,ortName:'',ladung:[],zieher:null,ab:0,an:0,zurueck:0,gold:0,grund:'',tot:0,voll:0}},FU=[1,2,3,4,5].map(LEER),TICK=0,OX=[],KL=[],KN=0,KKUNDEN=[],KNR=0,KAUF=null;
function kernBauen(){var z={tick:TAG0,tempo:1,fuhren:{f:FU,q:{n:0}},waffenstand:null,koepfe:{log:[]},maler:null,diebe:null},nix=function(){return 0},W=[['wine','Wine',14,9,420],['wheat','Wheat',38,0,190],['cheese','Cheese',6,0,96],['logs','Logs',22,0,60],['helmets','Helmets',8,8,320],['furs','Furs',6,6,180]].map(function(w){return{id:w[0],name:w[1],m:w[2],b:w[3],g:w[4],stueck:w[4]/w[2]}});
 OX=['maremmana','highland','chianina'].map(function(r,i){return{id:'w'+(i+1),nr:i+1,name:['Brutus','Cornelius','Patience'][i],rasse:r,rasseName:r,form:i===1?'bull':'ox',formName:i===1?'Bull':'Ox',wohnt:'stall',zug:1,karre:0,muede:12,liegt:0,last:110,kmAllein:19.5,kmTag:21.6,frei:''}});
 KL=klon(DAT.koepfe.liste);
 KERN={zustand:z,befehl:nix,schaulustige:function(){return Promise.resolve(SPAR?[]:DAT.schau.map(function(s,i){return Object.assign({stand:1,an:z.tick-9000+i,ab:z.tick+90000,beutel:9},s.e)}))},leute:function(){return Promise.resolve({fehler:'menu'})},glaDaten:function(){return Promise.resolve(null)},
  waffenstandDaten:function(){return Promise.resolve({n:DAT.stand.n,gold:0,ware:DAT.stand.ware,kunden:KKUNDEN})},lagerDaten:function(){return Promise.resolve({an:true,gold:0,waren:W,log:[]})},ochsen:function(){return Promise.resolve({tiere:klon(OX),stall:{boxen:[],pferch:[],max:[5,2]}})},
  koepfe:function(){return Promise.resolve(klon(KL))},kopf:function(id){return Promise.resolve(DAT.koepfe.einzel[id%1000]||null)},marktBesucher:function(){return Promise.resolve(KAUF?[Object.assign({stand:1,an:z.tick-900,um:z.tick-600,ab:z.tick+90000,beutel:99},KAUF.e)]:[])},fuhrZiele:function(){return Promise.resolve({ziele:[],grenzen:{}})}}}
function fuhreLos(){var z=KERN.zustand,t=z.tick,f=FU[1];if(t%12000>15*500)z.tick=t=t-t%12000+12000+8*500;Object.assign(f,LEER(2),{stand:1,art:'bringen',ort:3,ortName:'Mudford',zieher:{art:'ochse',ids:[1],namen:[OX[0].name]},ab:t+600,an:t+900,zurueck:t+1500,ladung:[{id:'wheat',m:20,name:'Wheat'},{id:'wine',m:20,name:'Wine'},{id:'cloth',m:10,name:'Cloth'}]});OX[0].wohnt='road';OX[0].karre=2;OX[0].frei='away';return 2}
function kernUhr(dt){var f=FU[1],z=KERN.zustand;if(!f.stand)return;TICK+=dt*20;var n=Math.floor(TICK);TICK-=n;z.tick+=n;if(f.stand===1&&z.tick>=f.ab)f.stand=2;if(f.stand===2&&z.tick>=f.an)f.stand=3;if(f.stand===3&&z.tick>=f.an+200){f.stand=4;f.ladung=[]}if(f.stand===4&&z.tick>=f.zurueck){FU[1]=KERN.zustand.fuhren.f[1]=LEER(2);OX[0].wohnt='stall';OX[0].karre=0;OX[0].frei=''}}
// Ein Kopf wechselt den Besitzer: das Protokoll meldet einen Verkauf, koepfe.js spielt ihn. Nach vier Verkäufen hängt die Leine wieder voll (neue Kennungen, gleiche Köpfe)
function kopfKauf(){var i=KN++%DAT.koepfe.kauf.length,r=Math.floor((KN-1)/DAT.koepfe.kauf.length)*1000,q=DAT.koepfe.kauf[i];if(!i&&r)KL=klon(DAT.koepfe.liste).map(function(k){k.id+=r;return k});KAUF=q;var e=klon(q.log);e.id+=r;if(!root.L4KOEPFE.leine().some(function(k){return k&&k.id===e.id}))return false;KL=KL.filter(function(k){return k.id!==e.id});root.L4KOEPFE.melde({log:[e]});return true}
// Nächster Kunde bei Arms
var KUNDEAB=6;function kundeLos(){var q=klon(DAT.kunden[KNR%DAT.kunden.length]);KNR++;q.nr=900+KNR;q.um=KERN.zustand.tick-600+KNR;delete q._g;KKUNDEN=[q]}

// ══════ Eigene Abläufe ══════ angehängt an die Regie aus HM3
function imBild(x,y,r){var c=L4.kamera(),w=c.cw/2/c.z+(r||0),h=c.ch/2/c.z+(r||0);return Math.abs(x-c.x)<w&&y>c.y-h&&y-64<c.y+h}
var RAND=[[700,1598],[1040,1600],[806,1690],[640,1592],[1150,1598],[806,1800],[500,1598],[1330,1602]];
// Vor den Sängern bleibt es frei: Wer hier nur schaut oder vorbeigeht, betritt diese Fläche nie
function meid(x,y){return x>826&&x<950&&y>1425&&y<1546}
function imTor(x,y){return y<1336&&Math.abs(x-800)<34}      // unter dem Torbogen sieht ihn niemand mehr
function hundDa(){var h=root.L4HUNDELIED;return !!(h&&h.lage().da)}
function draussen(x){var A=RAND.filter(function(p){return!imBild(p[0],p[1],24)});if(!A.length)return null;A.sort(function(a,b){return Math.abs(a[0]-x)-Math.abs(b[0]-x)});return A[Math.floor(H.zf()*Math.min(3,A.length))]}
function weg(a){var p=draussen(a.x);if(p){a.da=H.geh(a,p[0],p[1]);a.aus=null;a.raus=true}else H.heim(a)}
function fortWenn(S,a){if(!a.raus||a.W||a.fort)return;if(imBild(a.x,a.y,10)&&!imTor(a.x,a.y)){a.raus=false;weg(a);return}a.fort=true;L4.entferne(a.fig.id);var A=L.leute(),i=A.indexOf(a);if(i>=0)A.splice(i,1)}
var MIENE=['kopf','stehen','kopf','eigen','stehen'];
function miene(a,eigen){if(a.W)return;a.mt-=.25;if(a.mt>0)return;var h=MIENE[Math.floor(H.zf()*MIENE.length)];if(h==='eigen')h=eigen;if(!a.r.halt[h])h='stehen';H.tut(a,h);a.mt=h==='stehen'?1.6+H.zf()*3:1.4+H.zf()*1.6}
var EIGEN={l32:'lachen',l33:'meckern',l34:'jubeln',l35:'lachen',l36:'meckern',l27:'meckern',l28:'lachen',l29:'jubeln'},G=['gehen','stehen'];
function rollen(L){var o={};L.forEach(function(i){o[i]=EIGEN[i]?G.concat('kopf',EIGEN[i]):G});return o}
var EXTRA={
 // Immer vier bis fünf vor dem Pfahl; einer geht erst, wenn noch vier andere stehen
 publikum:{buehne:[868,1530,60,66],rollen:rollen(['l32','l33','l34','l35','l36']),ab:function*(S){var ids=['l32','l33','l34','l35','l36'],DA=[],frei=[];
  ids.forEach(function(id,i){var p=STEHT[i],a=H.akteur(S,id,p[0],p[1]);a.id=id;a.meid=meid;a.p=i;a.mt=.6+i*.5;a.bis=14+i*9;H.schau(a,882);DA.push(a)});yield .25;
  for(;;){var steht=DA.filter(function(a){return!a.W&&!a.raus}).length;M.da=steht;
   DA.forEach(function(a){if(a.raus||a.W)return;H.schau(a,882);miene(a,EIGEN[a.id]);a.bis-=.25;if(a.bis<0&&steht>4&&(!imBild(a.x,a.y,-8)||DA.filter(function(b){return!b.W&&!b.raus&&imBild(b.x,b.y,-8)}).length>3)){steht--;weg(a)}});
   DA=DA.filter(function(a){fortWenn(S,a);if(!a.fort)return true;frei.push(a.id);return false});
   if(frei.length){var q=draussen(880),pl=STEHT.map(function(p,i){return i}).filter(function(i){return!DA.some(function(a){return a.p===i&&!a.raus})});/* zuerst die Plätze in der Bildmitte */pl.sort(function(a,b){return Math.abs(STEHT[a][0]-884)-Math.abs(STEHT[b][0]-884)});if(q&&pl.length){var i=pl[0],b=H.akteur(S,frei.shift(),q[0],q[1]);b.id=b.r.id;b.meid=meid;b.p=i;b.mt=.5;b.bis=22+H.zf()*30;b.da=H.geh(b,STEHT[i][0],STEHT[i][1]);DA.push(b)}}
   yield .25}}},
 // Wer nur vorbeigeht
 laeufer:{rollen:rollen(['l37','l38','l39']),ab:function*(S){var ids=['l37','l38','l39'],DA=[],n=0,w=0;for(;;){w-=.25;
   DA.forEach(function(a){if(a.W){if(Math.abs(a.x-a.ox)+Math.abs(a.y-a.oy)>5){a.ox=a.x;a.oy=a.y;a.st=0}else if((a.st+=.25)>5){a.st=0;a.wn=9;weg(a)}return}if(a.wn<a.weg_.length-1){var p=a.weg_[++a.wn];a.da=H.geh(a,p[0]+H.zf()*12-6,p[1]+H.zf()*6-3,{nahe:5,bald:true})}else if(!a.raus){if(imBild(a.x,a.y,10)&&!imTor(a.x,a.y))weg(a);else a.raus=true}});
   DA=DA.filter(function(a){fortWenn(S,a);if(!a.fort)return true;ids.push(a.r.id);return false});
   var W=WEGE[FAHRT&&PF==='pfahl'&&WEGE[FAHRT.s]?FAHRT.s:PF];if(W&&W===WEGE.pfahl&&hundDa())W=W.slice(0,2);if(W&&ids.length&&w<=0){var p=W[n++%W.length],q=imBild(p[0][0],p[0][1],20)&&!imTor(p[0][0],p[0][1])?draussen(p[0][0]):p[0];if(q){var a=H.akteur(S,ids.shift(),q[0],q[1]);a.weg_=p;a.wn=0;a.meid=meid;a.ox=a.oy=a.st=0;DA.push(a);w=2.6+H.zf()*2}}yield .25}}},
 // Hinter dem offenen Menüblatt: drei stehen schon da, wenn die Kamera ankommt
 blatt:{rollen:rollen(['l27','l28','l29']),ab:function*(S){var P=BLATT[S.o.ort],DA=P.map(function(p,i){var a=H.akteur(S,'l'+(27+i%3),p[0],p[1]);a.id='l'+(27+i%3);/* ab dem vierten dieselben Leute, so weit weg, dass man sie nie zusammen sieht */a.mt=i*.7;a.nach=p[2];H.schau(a,p[2]);return a}),t=0,Z=null,i=0,X=L.texte();
  if(S.o.ort==='opt')Z=X&&X.feilschen.fenced[S.lauf%2];
  for(;;){DA.forEach(function(a,k){if(Z&&!k)return;H.schau(a,a.nach);miene(a,EIGEN[a.id])});t-=.25;if(Z&&t<=0){if(i<Z.length){var ku=i%2===0;H.tut(DA[0],ku?'meckern':'kopf');if(ku)H.blase(S,DA[0],Z[i],2.7,{bei:.5});else H.blase(S,{x:612,y:1462},Z[i],2.7,{bei:.4});i++;t=2.9}else{H.tut(DA[0],'stehen');i=0;t=7;Z=X.feilschen.fenced[(++S.lauf)%2]}}yield .25}}}};

// ══════ Programm ══════ alle Lieder hintereinander auf einer Zeitleiste
var AB={},RUND=0,SZ=[],KP=null;FOLGE.forEach(function(id){AB[id]=RUND+PAUSE;RUND+=PLAN[id].len+PAUSE});FOLGE.forEach(function(id){PLAN[id].S.forEach(function(s){SZ.push({n:s[1],a:(AB[id]+s[0]+RUND)%RUND,st:'',id:id})})});
function seit(a,b){return((a-b)%RUND+RUND)%RUND}      // Sekunden von b bis a
function grosse(){return L.laeuft().filter(function(n){return GROSS.indexOf(n)>=0})}
function starte(n,o){if(grosse().length>=2||L._.szene(n))return false;
 if(n==='kopf'&&!root.L4KOEPFE||n==='diebe'&&!(root.L4DIEBE&&L4DIEBE._.P[0]))return false;
 if(n==='diebe'){var P=L4DIEBE._.P[0];if(P.jagd)return false}
 L.start(n,Object.assign({singen:false,wischen:false,nah:true},o));if(!EXTRA[n]){L.fertig(n);M.szenen[n]=(M.szenen[n]||0)+1}return true}
// Der Taschendieb ist nur für seine Szene da: Bis sie beginnt, wartet er weit draußen; danach geht er, sobald ihn niemand mehr sieht
var DIEB='';function diebHolen(){if(DIEB||!ALT.L4DIEBE)return;DIEB='wartet';L4DIEBE.probe([{pid:9001,g:DAT.diebe[0],stufe:1,sofort:1}])}
function diebTakt(){if(!DIEB)return;var P=L4DIEBE._.P[0];if(L._.szene('diebe')){DIEB='da';return}if(!P)return;if(DIEB==='wartet'){L4DIEBE.nimm(0);P.x=-900;P.y=1700;P.W=null}else if(!imBild(P.x,P.y,30)){DIEB='';L4DIEBE.probe([])}}
function hole(s){if(s.st)return;s.st='laedt';if(s.n==='diebe')diebHolen();L.bereite(s.n,true).then(function(){if(s.st==='laedt')s.st='da'},function(e){if(!ENDE)fehl(e);s.st=''})}
function programm(A,ruht){SZ.forEach(function(s){var bis=seit(s.a,A),nach=seit(A,s.a),spaet=s.n==='meckerer'?12:5;/* die erste Szene darf warten: das Feld steht je nach Gerät erst nach einigen Sekunden */if((bis<VORLAUF||spaet>5&&nach<9)&&!s.st&&!ruht)hole(s);if(nach<spaet&&s.st==='da'&&!ruht){if(starte(s.n))s.st='lief'}if(nach>30&&bis>VORLAUF&&(s.st==='lief'||s.st==='da')){if(s.st==='da'){L.fertig(s.n);M.ausgelassen.push(s.n)}s.st=''}})}

// ══════ Kamera ══════ weich durch alle Punkte, Zoom im gleichen Verhältnis (wie kamera() in tools/hm-schnitt.cjs)
var ZIEL={dieb:null,fuhre:null},FAHRT=null,NEIN=null;
function verfolge(dt){var k=Math.min(1,dt*4.5),P=root.L4DIEBE&&L4DIEBE._.P[0],Z=root.L4KARREN&&L4KARREN.zug()[1];[['dieb',P&&P.sicht?[P.x,P.y-22]:null],['fuhre',Z?[Z.x+55,Z.y-22]:null]].forEach(function(q){var z=ZIEL[q[0]];if(!q[1])return;if(!z||!FAHRT)ZIEL[q[0]]=q[1];else{z[0]+=(q[1][0]-z[0])*k;z[1]+=(q[1][1]-z[1])*k}})}
function punkt(p,k){if(typeof p[1]==='string'){var z=ZIEL[p[1]]||[880,1590];return k===3?Math.log(p[3]):z[k-1]}return k===3?Math.log(p[3]):p[k]}
// Wo soll die Kamera sein? null = am Pfahl. P0 = Pfahl als [x, y, Zoom]
function kam(id,t,P0){if(!AN)return null;var F=PLAN[id]&&PLAN[id].F||[],f=null,i;for(i=0;i<F.length;i++)if(t>=F[i].ab&&t<F[i].da)f=F[i];if(f!==NEIN)NEIN=null;if(!f||f===NEIN||SPAR){FAHRT=null;return null}
 if(FAHRT!==f){if(!L._.szene(f.s)){NEIN=f;M.ausgelassen.push('Fahrt '+f.s);return null}FAHRT=f;M.fahrten++;if(BLATT[f.s])gruppe(f.s)}
 var P=[[f.ab].concat(P0)].concat(f.P,[[f.da].concat(P0)]);i=0;while(i<P.length-2&&t>=P[i+1][0])i++;
 var h=P[i+1][0]-P[i][0],u=(t-P[i][0])/h,u2=u*u,u3=u2*u,st=function(j,k){if(j<=0||j>=P.length-1)return 0;var l=(punkt(P[j],k)-punkt(P[j-1],k))/(P[j][0]-P[j-1][0]),r=(punkt(P[j+1],k)-punkt(P[j],k))/(P[j+1][0]-P[j][0]);return l*r<=0?0:2*l*r/(l+r)},w=function(k){return(2*u3-3*u2+1)*punkt(P[i],k)+(u3-2*u2+u)*h*st(i,k)+(3*u2-2*u3)*punkt(P[i+1],k)+(u3-u2)*h*st(i+1,k)};
 return[w(1),w(2),Math.exp(w(3))]}

// ══════ Anfang, Takt, Ende ══════
function lade(){L4=root.L4;if(!L4||!root.L4MARKT||!root.L4DIEBE||!root.L4DIEBFIGUR||!root.AT3KUNDEN)return Promise.reject(Error('market files'));
 return Promise.all([root.fetch('hauptmenue/leute.json?v='+V).then(function(r){if(!r.ok)throw Error('leute.json '+r.status);return r.json()}),skript('ludus/platzleben/figur.js','L4PLATZFIGUR').then(function(){return skript('ludus/platzleben/leben.js','L4PLATZLEBEN')}),L4DIEBE.bereit]).then(function(a){if(ENDE)return false;DAT=a[0];L=root.L4PLATZLEBEN;H=L._.hilf;kernBauen();
  Object.keys(EXTRA).forEach(function(n){L._.DEF[n]=EXTRA[n]});L.dauer(true);L.rollen({leute:DAT.rollen.map(function(q){return{g:q.g,leute:true,name:q.name}}),gladiatoren:DAT.gladiatoren.map(function(g){return{g:g,name:g.name}}),maler:DAT.maler,fuhre:fuhreLos,kopf:kopfKauf,gemaelde:gemaelde});
  return L.bereite('publikum',true)}).then(function(){if(ENDE)return false;AN=true;L.start('publikum');M.bereit=true;leihen();return L.bereite('laeufer',true).then(function(){if(ENDE)return;L.start('laeufer',{});return L.bereite('blatt',true)})}).then(function(){return true})}
function gemaelde(k,r){var g=r.g,v=g.appearance;return{nr:900+k,maler:{pid:9,name:'Pumilio',k:k?900:120},wen:{id:3+k,name:r.name,tot:0,look:{v:v,h:g.height,w:g.weight,mu:g.muscle||24,fa:g.fat||15,i:g.id,g:{},f:[]}},wunsch:'as he is',guete:k?88:9,seed:7+k,klein:0,schild:0,preis:0,kunde:null,tag:3}}
// Die Teile des Markts bekommen den Ersatzkern, die Reisenden ihr gebackenes Aussehen
function leihen(){var MG=root.AT3MARKTGAST,G={};DAT.schau.concat(DAT.koepfe.kauf).forEach(function(s){G[s.e.ort+':'+s.e.pid]=s.g});DAT.kunden.forEach(function(k){G[k.heim+':'+k.pid]=k._g});
 if(MG){ALT.figur=MG.figur;ALT.an=MG.an;MG.an=function(){return true};MG.figur=function(k){var g=G[k.heim+':'+k.pid];return g?Promise.resolve(klon(g)):ALT.figur.call(MG,k)}}
 [['L4SCHAU',function(q){q._hoechstens(14);q.probe({kern:KERN})}],['L4STAENDE',function(q){q.probe(KERN)}],['L4KARREN',function(q){q.probe(KERN)}],['L4OCHSEN',function(q){q.probe(KERN)}],['L4KOEPFE',function(q){q.probe(KERN);q.wach(true)}],['AT3KUNDEN',function(q){if(MG)q.probe(KERN)}],
  ['L4DIEBE',function(q){ALT.dTakt=q.regie.takt;q.regie.takt=null}]].forEach(function(p){if(root[p[0]]){ALT[p[0]]=1;sicher(function(){p[1](root[p[0]])})}})}
function zurueck(){var MG=root.AT3MARKTGAST;[['L4SCHAU',function(q){q._hoechstens(99);q.probe(null)}],['L4KARREN',function(q){q.probe(null)}],['L4OCHSEN',function(q){q.probe(null)}],['L4KOEPFE',function(q){q.wach(false);q.probe(null)}],['L4STAENDE',function(q){q.probe(null)}],['AT3KUNDEN',function(q){q.probe(null)}],['L4DIEBE',function(q){q.probe([]);q.probe(null);q.regie.takt=ALT.dTakt}]].forEach(function(p){if(ALT[p[0]])sicher(function(){p[1](root[p[0]])})});
 if(MG&&ALT.an){MG.an=ALT.an;MG.figur=ALT.figur}ALT={}}
// dt Sekunden, id und t = Lied und Sekunde darin (negativ: Pause davor), ruht = sie singen nicht mehr
function takt(dt,id,t,ruht){if(!AN)return;var a=root.performance.now();dt=Math.min(.12,dt);sicher(function(){var A=(AB[id]+t+RUND)%RUND;kernUhr(dt);programm(A,ruht);if(ALT.L4DIEBE)diebTakt();verfolge(dt);L.schritt(dt);
  KUNDEAB-=dt;if(KUNDEAB<=0&&root.AT3KUNDEN&&ALT.AT3KUNDEN){KUNDEAB=46;kundeLos();AT3KUNDEN.hole()}});
 a=root.performance.now()-a;M.n++;M.ms+=(a-M.ms)/Math.min(M.n,300);if(a>M.max)M.max=a}
function gruppe(m){L.beende('blatt');if(BLATT[m]&&L._.LAGER.l27)L.start('blatt',{ort:m})}
function blatt(m){PF=m;if(!AN)return;sicher(function(){gruppe(m);
  if(m==='load'&&root.L4KOEPFE&&!L._.szene('kopf')){grosse().slice(0,Math.max(0,grosse().length-1)).forEach(function(n){L.beende(n)});var s=SZ.filter(function(s){return s.n==='kopf'})[0];(s.st==='da'?Promise.resolve():L.bereite('kopf',true)).then(function(){if(PF==='load'&&AN&&starte('kopf'))s.st='lief'},fehl)}})}
function ende(){if(ENDE)return;ENDE=true;AN=false;if(L)sicher(function(){L.leeren();Object.keys(EXTRA).forEach(function(n){delete L._.DEF[n]})});zurueck();if(L4&&L4.neuZeichnen)L4.neuZeichnen();DAT=KERN=null;KL=KKUNDEN=[]}
root.AT3MENUELEBEN={lade:lade,takt:takt,kam:kam,blatt:blatt,ende:ende,schnell:function(){return!SPAR},sparen:function(){if(SPAR)return false;SPAR=true;if(root.L4SCHAU&&ALT.L4SCHAU)L4SCHAU._hoechstens(6);return true},anhalten:function(an){if(!L||ENDE)return;AN=!an},mess:M,PLAN:PLAN,FOLGE:FOLGE,RUND:RUND,imBild:function(r){var F=L4.figuren(),n=0,i;for(i=0;i<F.length;i++)if(/^hm3-\d|^td10-\d|^wk5-|^td4-|^mv13b-kaeufer/.test(F[i].id)&&F[i].x>0&&imBild(F[i].x,F[i].fy,r||-8))n++;return n},_:{SZ:SZ,starte:starte,hole:hole,kern:function(){return KERN},grosse:function(){return L?grosse():[]}}};
})(typeof self!=='undefined'?self:this);
