// WAS DIE DATEI TUT: FI5 (FINANZEN_FAHRPLAN.md, „Der Rundgang“): Silvius Greasepalm geht am späten Nachmittag über das Spielfeld und sammelt das Gold ein (self.L4SILVIUS).
// Er hält an jeder Station, an der es seit gestern 16 Uhr Gold gab, und immer beim schlechtesten Verdiener. Der Sack wächst in fünf Größen, um 19:00 Uhr zählt er am Stand (dort kommt dazu, was keine Station hat),
// um 19:12 Uhr ist er an der Ludustür, trägt den Sack hinunter, es poltert, um 19:30 Uhr ist er ohne Sack zurück.
// · REINE RECHNUNG: plan(sack, schlecht) macht aus den eingefrorenen Zahlen (AT3KASSENBUCH.sack, ab 16 Uhr fest) einen Ablauf in Uhr-Ticks, lage(plan, tick) liest daraus Ort, Haltung und Sack. Kein Zustand, kein Zufall:
//   wer mitten hinein kommt, sieht genau das Richtige. HIER WIRD NICHTS GEBUCHT, das Gold ist längst in der Kasse. Beide Funktionen laufen auch in Node (tests/at3-fi5.cjs).
// · Nur im Bild, nie in der Rechnung: Leute, Karren und Rinder gehen vor. Er weicht seitlich aus (versatz) oder wartet kurz (verzug) und holt das wieder auf, spätestens um 19 Uhr ist beides null.
// · Zeichnung ganz aus FI2: L4FINANZSTAND.gang/leg/sack (finanzen/stand.js, silvius.png, sack.png). Neu gemalt sind nur Rille, verlorene Münze, offene Tür und Schrift.
// · Schnittstelle (Teil 4): lage() → {an, x, y, station, sack, …} oder null, halt(station, f) → abmelden(). f({station, plus, sack, tag, x, y, links, trauer}) kommt, wenn ein Halt im Bild beginnt; gibt f true zurück, schweigt sein fester Satz.
// · Kein Ton, keine Karte ungefragt, keine Blase, wenn niemand hinsieht. Über Tempo 4 entfallen die Halte: er steht nur am Stand. Stillstand des Felds (Kampf, offene Fenster) hält auch ihn an.
// Notausschalter: ?fi=0, ?fi5=0 (Datei wird nicht geladen, Silvius bleibt am Stand). Bilder und Video tools/fi5-bilder.cjs.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;
// ══════ Rechnung (auch Node) ══════
var TAG=12000,AB=8000,ZURUECK=9500,LOS=9546,TUER=9600,HEIM=9750,V0=4.5,GEH0=1.1,GEH4=.9;      // Ticks des Tags: 16:00, 19:00, 19:05, 19:12, 19:30 Uhr. V0: Weltpunkte je Tick (90 je Sekunde bei 1×)
var HINTER=[1410,1006],VORN=[1446,1054],ABLAGE=[1470,1030],TOR=[1385,838];      // hinter dem Stand (dort sieht man ihn nicht), davor, wo der Sack beim Zählen steht, vor der Ludustür
// Halte: Fußpunkt, li = Blick zur Station (1 = nach links)
var HALT={1:{p:[1140,1128],li:1},2:{p:[754,1414],li:0},3:{p:[600,1602],li:1},4:{p:[716,1732],li:1},5:{p:[860,1788],li:0},6:{p:[838,1540],li:0},7:{p:[314,432],li:0},8:{p:[1152,646],li:1}};
// Wege als Ketten von Punkten; gleiche Punkte verbinden sich zum Netz. Geprüft gegen die Gehkarte (tests/at3-fi5.cjs)
var KETTEN=[
 [VORN,[1444,1136],[1395,1139],[1276,1138],HALT[1].p,[1000,1118],[925,1128],[905,1165],[880,1199],[825,1216],[800,1234]],
 [[800,1234],[800,1390],HALT[2].p],[[800,1390],[802,1520],HALT[6].p],[[802,1520],[802,1592],[770,1594],HALT[3].p],[HALT[2].p,[792,1450],[792,1594],[770,1594]],[HALT[3].p,[746,1600],[770,1650],[766,1716],HALT[4].p],[[770,1594],[770,1650]],
 [HALT[4].p,[770,1746],HALT[5].p],[[802,1592],[812,1730],HALT[5].p],[HALT[5].p,[828,1740],[824,1600],HALT[6].p],
 [[800,1234],[760,1212],[700,1196],[606,1166],[600,1095],[582,1014],[561,938],[540,817],[508,766],[517,663],[508,568],[500,520],[474,476],[408,446],HALT[7].p],
 [[474,476],[536,477],[638,491],[745,505],[740,545],[766,593],[850,660],[970,646],[1006,692],[1118,694],HALT[8].p],[[540,817],[660,800],[791,791],[766,593]],
 [HALT[8].p,[1118,694],[1100,760],[1123,817],[1150,864],[1194,876],[1289,880],[1390,872],[1450,888],[1488,926],[1476,970],[1458,994],ABLAGE],[ABLAGE,VORN],[[791,791],[1000,812],[1123,817]],[[561,938],[791,791]],[[791,791],[908,982],[914,1046],[905,1165]]];
var NETZ=(function(){var P=[],ix={};function nr(p){var k=p[0]+','+p[1];if(ix[k]===undefined){ix[k]=P.length;P.push({p:p,n:[]})}return ix[k]}
 KETTEN.forEach(function(K){for(var i=1;i<K.length;i++){var a=nr(K[i-1]),b=nr(K[i]),d=Math.hypot(K[i][0]-K[i-1][0],K[i][1]-K[i-1][1]);P[a].n.push([b,d]);P[b].n.push([a,d])}});return{P:P,nr:nr}})();
var WEGE={};function weg(a,b){var k=a+'>'+b;if(WEGE[k])return WEGE[k];var i=NETZ.nr(a),z=NETZ.nr(b),D=NETZ.P.map(function(){return 1e9}),V=[],fertig=[],u,j;D[i]=0;
 for(;;){u=-1;for(j=0;j<D.length;j++)if(!fertig[j]&&D[j]<1e9&&(u<0||D[j]<D[u]))u=j;if(u<0||u===z)break;fertig[u]=1;NETZ.P[u].n.forEach(function(e){if(D[u]+e[1]<D[e[0]]){D[e[0]]=D[u]+e[1];V[e[0]]=u}})}
 var L=[];for(u=z;u!==undefined;u=V[u])L.unshift(NETZ.P[u].p);return WEGE[k]=L}
function groesse(g){return g<=0?0:g<100?1:g<500?2:g<1500?3:4}
var STATION={hehler:1,karren:1,arena:2,turnier:2,raub:2,strasse:2,nacht:2,stand:3,kram:3,koepfe:3,diebe:4,maler:5,musik:6,tote:7,tiere:8};      // wie QUELLEN in kassenbuch.js (läuft nur im Weltkern); der Test vergleicht beide
// Freie Stücke, auf denen man ihn ganz sieht, wenn er für eine verlorene Münze umkehrt (Anfangs- und Endpunkt, beide Richtungen)
var UMKEHR=[[[638,491],[745,505]],[[1194,876],[1390,872]],[[540,817],[660,800]]];
function umkehrStueck(P){for(var j=1;j<P.length;j++)for(var i=0;i<UMKEHR.length;i++){var u=UMKEHR[i],g=function(a,b){return a[0]===b[0]&&a[1]===b[1]};if(g(P[j-1],u[0])&&g(P[j],u[1])||g(P[j-1],u[1])&&g(P[j],u[0]))return j}return 0}
function lang(P){for(var s=0,i=1;i<P.length;i++)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return s}
// K = {tag, summe, q} (sack), schlecht = Quelle des schlechtesten Verdieners oder null → P = {tag, ab, summe, rest, halte, S: Abschnitte, len}
// Abschnitt: {a: Art, t0, t1, n: Sackgröße, g: Gold im Sack} · geh: {P: Punkte, d0: Weg bisher, len} · halt: {nr, plus, x, y} · umkehr: {x, y, dx, dy}
function plan(K,schlecht){var je={},rest=0,k,i,H=[],st=STATION[schlecht]||6;for(k in K.q){if(STATION[k])je[STATION[k]]=(je[STATION[k]]||0)+K.q[k];else rest+=K.q[k]}if(!je[st])je[st]=0;
 for(i=1;i<=8;i++)if(je[i]!==undefined)H.push({nr:i,plus:je[i]});
 var S=[],g=0,wo=VORN,d=0;function geh(P,n){var l=lang(P);S.push({a:'geh',P:P,n:n,g:g,len:l,w:l/(n===4?GEH4:GEH0)})}
 geh([HINTER,[1450,1014],VORN],0);S.push({a:'start',n:0,g:0,x:VORN[0],y:VORN[1],f:26});
 H.forEach(function(h){geh(weg(wo,HALT[h.nr].p),groesse(g));wo=HALT[h.nr].p;h.vor=g;g+=h.plus;h.nach=g;S.push({a:'halt',nr:h.nr,plus:h.plus,n:groesse(g),vor:groesse(h.vor),g:g,x:wo[0],y:wo[1],f:0})});
 geh(weg(wo,ABLAGE),groesse(g));var n=groesse(g);S.push({a:'ablegen',n:n,g:g,x:ABLAGE[0],y:ABLAGE[1],f:8});geh([ABLAGE,[1450,1014],HINTER],0);S[S.length-1].sackda=n;
 // Der schwerste Sack verliert Münzen: er kehrt um und holt sie. Einmal, bei genug Zeit zweimal, je auf einem freien, waagrechten Stück (UMKEHR)
 var W=0,F=0,Z=[];S.forEach(function(s){if(s.a==='geh'){W+=s.w;if(s.n===4&&umkehrStueck(s.P))Z.push(s)}else F+=s.f});Z.sort(function(a,b){return b.len-a.len});
 var hf=60,um=Math.min(2,Z.length),frei=ZURUECK-AB,noetig=function(){return W/V0+F+H.length*hf+um*34};while(um>1&&noetig()>frei)um--;while(hf>48&&noetig()>frei)hf--;
 Z.slice(0,um).forEach(function(s){var b=umkehrStueck(s.P)
  var A=s.P[b-1],B=s.P[b],m=[Math.round(A[0]*.4+B[0]*.6),Math.round(A[1]*.4+B[1]*.6)],l=Math.hypot(B[0]-A[0],B[1]-A[1]),at=S.indexOf(s),P1=s.P.slice(0,b).concat([m]),P2=[m].concat(s.P.slice(b)),l1=lang(P1),l2=lang(P2);
  S.splice(at,1,{a:'geh',P:P1,n:4,g:s.g,len:l1,w:l1/GEH4},{a:'umkehr',n:4,g:s.g,x:m[0],y:m[1],dx:(B[0]-A[0])/l,dy:(B[1]-A[1])/l,f:34},{a:'geh',P:P2,n:4,g:s.g,len:l2,w:l2/GEH4})});
 var fest=F+H.length*hf+um*34,v=Math.max(V0,W/(frei-fest)),t=ZURUECK-(W/v+fest),ab=t;
 function lege(s,f){s.t0=t;t+=f;s.t1=t;if(s.a==='geh'){s.d0=d;d+=s.len}}
 S.forEach(function(s){if(s.a==='halt')s.f=hf;lege(s,s.a==='geh'?s.w/v:s.f)});t=ZURUECK;S[S.length-1].t1=t;
 // Zählen, zur Tür, hinunter, wieder heraus. Ab hier ist alles im Sack, auch was keine Station hat
 var alles=K.summe,m=groesse(alles);function dazu(s,bis){s.g=s.g===undefined?alles:s.g;S.push(s);lege(s,bis-t)}
 dazu({a:'zaehlen',n:0,sackda:m,vor:n,vorg:g,x:HINTER[0],y:HINTER[1]},LOS);var R=[HINTER,[1450,1014],ABLAGE];dazu({a:'geh',P:R,len:lang(R),n:0,sackda:m},9558);
 R=[ABLAGE,[1458,994],[1476,960],[1476,926],[1450,888],[1398,866],TOR];dazu({a:'geh',P:R,len:lang(R),n:m},TUER);dazu({a:'tuer',n:m,x:TOR[0],y:TOR[1]},9612);dazu({a:'treppe',n:m,x:TOR[0],y:TOR[1]},9640);
 dazu({a:'drin',n:0,g:0,x:TOR[0],y:TOR[1]},9688);dazu({a:'herauf',n:0,g:0,x:TOR[0],y:TOR[1]},9700);R=[TOR,[1398,866],[1450,888],[1476,926],[1476,960],[1458,994],[1450,1014],HINTER];dazu({a:'geh',P:R,len:lang(R),n:0,g:0},HEIM);
 // Blickrichtung je Wegstück: senkrechte Stücke behalten die letzte. dreh = Weg, bei dem er sich zuletzt umgedreht hat
 var li=0;S.forEach(function(s){s.li0=li;if(s.a!=='geh')return;s.b=[];s.c=[0];var e=0;for(var j=1;j<s.P.length;j++){var x=s.P[j][0]-s.P[j-1][0],y=s.P[j][1]-s.P[j-1][1];if(Math.abs(x)>.45*Math.abs(y))li=x<0?1:0;s.b.push(li);e+=Math.hypot(x,y);s.c.push(e)}});
 for(i=0;i<S.length;i++)S[i].li1=S[i+1]&&S[i+1].a==='geh'?S[i+1].b[0]:S[i].a==='geh'?S[i].b[S[i].b.length-1]:S[i].li0;
 return{tag:K.tag,ab:ab,summe:alles,rest:rest,halte:H,S:S,v:v,len:d,schlecht:st}}
function auf(s,d){var j=1;while(j<s.c.length-1&&d>s.c[j])j++;var l=s.c[j]-s.c[j-1]||1,u=Math.max(0,Math.min(1,(d-s.c[j-1])/l)),A=s.P[j-1],B=s.P[j];
 return{x:A[0]+(B[0]-A[0])*u,y:A[1]+(B[1]-A[1])*u,li:s.b[j-1],j:j,dx:(B[0]-A[0])/l,dy:(B[1]-A[1])/l,seit:j>1&&s.b[j-2]!==s.b[j-1]?d-s.c[j-1]:1e9}}
var ST={halt:1,start:1,ablegen:1,umkehr:1};
// tick = Tick des Tags (0 bis 12000) → null, wenn er nicht unterwegs ist, sonst {a, x, y, li, n, sack, station, u: Anteil des Abschnitts, …}
function lage(P,tick){if(!P||!(tick>=P.ab)||tick>=HEIM)return null;var S=P.S,i=0,j=S.length-1;while(i<j){var m=(i+j)>>1;if(S[m].t1<=tick)i=m+1;else j=m}
 var s=S[i],u=Math.max(0,Math.min(1,(tick-s.t0)/(s.t1-s.t0||1))),o={i:i,s:s,a:s.a,u:u,n:s.n,sack:s.g,station:null,x:s.x,y:s.y,li:s.li0,d:0,dx:0,dy:0,seit:1e9};
 if(s.a==='geh'){var w=auf(s,u*s.len);o.x=w.x;o.y=w.y;o.li=w.li;o.d=s.d0+u*s.len;o.dx=w.dx;o.dy=w.dy;o.seit=w.seit;for(var k=i+1;k<S.length;k++)if(S[k].nr){o.ziel=S[k].nr;break}if(!o.ziel)o.ziel=s.t0<ZURUECK?9:s.t0<TUER?10:9}
 else{o.d=i&&S[i-1].a==='geh'?S[i-1].d0+S[i-1].len:0;if(s.a==='halt'){o.station=s.nr;if(u<.5){o.sack=s.g-s.plus;o.n=s.vor}}else if(s.a==='zaehlen'){o.station=9;if(u<.45)o.sack=s.vorg}else if(s.a==='ablegen')o.station=9;else if(s.a==='start')o.station=0;else if(s.a!=='umkehr')o.station=10}
 return o}
var KERN={plan:plan,lage:lage,weg:weg,groesse:groesse,HALT:HALT,KETTEN:KETTEN,STATION:STATION,ZEIT:{AB:AB,ZURUECK:ZURUECK,LOS:LOS,TUER:TUER,HEIM:HEIM},auf:auf};
if(NODE){module.exports=KERN;return}

// ══════ Spielfeld ══════
var L4=root.L4,D=root.document,SUCH=root.location&&root.location.search||'';if(!L4||!D||/[?&]fi5?=0(?![0-9])/.test(SUCH)||!root.L4FINANZEN)return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VQ=(SKRIPT.match(/\?[^#]*/)||[''])[0];
// Je Station ein fester Satz (höchstens 80 Zeichen). FI6 hängt Wortwechsel über halt() ein
var TX={start:'“Out, little moths. Daddy needs the room.”',1:'“The Fence says we are family. I counted the spoons.”',2:'“Hold me. No, not the sack. Me.”',3:'“Blood washes off, partner. A price never does.”',4:'“You were going to hand it in. You just did.”',5:'“Art takes time. So does prison. Sign here.”',
 6:'“Who ate the rest, my darlings?”',7:'“The dead tip better than the living. They never haggle.”',8:'“The bear paid in full. He kept my sleeve.”',null0:'“Nothing. Not even a button. I checked twice.”',trauer:'“I closed his account. Myself.”',
 umkehr:'“Come back to Daddy!”',zaehlen:'“There, there. Daddy counts you twice.”',leer:'“Even my moths left.”',tuer:'“Mind your head, sweetheart.”',tuerleer:'“Do not follow me. There is nothing to follow.”',heim:'“Sleep well, my darlings.”'};
var NAME={0:'his chair',1:'the warehouse',2:'the gate',3:'the market stalls',4:'Lost & Found',5:'the painters',6:'the musicians',7:'the Hall of the Dead',8:'the Beastrium',9:'The Counting Chair',10:'the ludus door'};
var F=null,P=null,PT=-1,FEST=null,TRAUER=0,HOLT=0,WARTET=0,ROLLE=null,FIG=null,SPUR=null,HAKEN={},AKT=-1,WEG=false,TG=-1,UHR=0,VS={x:0,y:0},ZIEL={x:0,y:0},VERZUG=0,HTAKT=0,HIN=[],SICHT=false,KARTE=0,LETZT=null,BLWO=null;
var M={bereit:false,fehler:'',n:0,ms:0,max:0,takt:0,taktMax:0,mal:0,malMax:0,spur:0,ausweichen:0,warten:0,verzugMax:0,beruehrt:0,geprueft:0,plaene:0};
var jetzt=function(){return root.performance.now()},rund=Math.round,zahl=function(n){return rund(n).toLocaleString('en-US')};
function kern(){var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.kassenbuch&&k.zustand?k:null}
function skript(u,glob){return new Promise(function(ok,no){if(root[glob])return ok();var s=D.createElement('script');s.src=u+VQ;s.onload=function(){ok()};s.onerror=function(){no(new Error('Missing file '+u))};D.head.appendChild(s)})}

// Der schlechteste Verdiener: wie The Books (AT3FINANZRAT), aber nur aus fertigen Tagen, damit er den ganzen Abend derselbe bleibt
function schlechtester(B){var T=B.tage.slice(0,-1),R=root.AT3FINANZRAT;if(!T.length||!R)return null;try{return R.bild(T,{gold:T[T.length-1].kasse,reserve:0,seit:B.kasse.seit},{tage:7}).schlecht||null}catch(e){return null}}
function holen(tag){var k=kern();if(!k||WARTET>jetzt())return;WARTET=jetzt()+700;var nr=++HOLT;
 Promise.all([k.kassenbuch({was:'bild',tage:8}),k.schatz?k.schatz().catch(function(){return null}):null,skript(BASIS+'../finanzrat.js','AT3FINANZRAT')]).then(function(r){var B=r[0];if(nr!==HOLT||!B||!B.sack||!B.sack.fest||B.sack.tag!==tag)return;
  FEST=B.sack;TRAUER=r[1]&&r[1].trauertag?1:0;P=plan(B.sack,schlechtester(B));PT=tag;M.plaene++;vorSchreiben(P)},function(e){M.fehler=String(e&&e.message||e)})}

// ── Uhr: der Weltkern meldet ganze Ticks, dazwischen läuft sie glatt weiter ──
function uhr(dt){var k=kern(),G=root.L4GEB,Z=k&&k.zustand;if(!Z)return-1;var st=G&&G.stunde?G.stunde()*500:(Z.tick|0)%TAG,tempo=Z.tempo||0,rate=20*tempo;TG+=dt*rate;var f=st-TG;if(TG<0||Math.abs(f)>Math.max(8,rate*.6))TG=st;else TG+=f*Math.min(1,dt*4);return TG}

// ── Leute, Karren, Rinder: wer in der Nähe ist und wo er gleich sein wird ──
var VOR=[0,.3,.6,.9,1.2,1.5],WERT=[9,8,6,4,2,1],LM={};      // Blicke voraus in Sekunden bei 1×, bei höherem Tempo enger (er legt je Blick dieselbe Strecke zurück)
function sammle(x,y,tempo){tempo=Math.max(1,tempo||1);HIN.length=0;var A=[],K=root.AT3KUNDEN,i,o;function dazu(p,rx,ry,wer,id){if(!p)return;var py=p.fy===undefined?p.y:p.fy;if(Math.abs(p.x-x)>230||Math.abs(py-y)>190)return;
  // wer seinen Weg nicht verrät (Gladiatoren, Leute der Nachbarn): Tempo aus den letzten beiden Blicken
  var h={rx:rx,ry:ry,wer:wer,x:[],y:[]},q=id===undefined?null:LM[id],d=q?UHR-q.t:0,vx=d>.02&&d<.6?(p.x-q.x)/d:0,vy=d>.02&&d<.6?(py-q.y)/d:0;if(Math.abs(vx)+Math.abs(vy)>260)vx=vy=0;if(id!==undefined&&(d>.02||!q))LM[id]={x:p.x,y:py,t:UHR};for(var j=0;j<6;j++){h.x.push(p.x+vx*VOR[j]/tempo);h.y.push(py+vy*VOR[j]/tempo)}HIN.push(h)}
 try{A=K&&K.andere?K.andere(null):root.L4KARREN?root.L4KARREN.andere():[]}catch(e){}
 for(i=0;i<A.length;i++){o=A[i].pos(0);if(!o||Math.abs(o.x-x)>230||Math.abs(o.y-y)>190)continue;var h={rx:A[i].rx||16,ry:A[i].ry||7,wer:A[i].wer||'kunde',x:[],y:[]};for(var j=0;j<6;j++){var q=A[i].pos(VOR[j]/tempo)||o;h.x.push(q.x);h.y.push(q.y)}HIN.push(h)}
 if(root.L4SCHAU&&y>1300)root.L4SCHAU.hindernisse().forEach(function(h){dazu(h,h.rx,h.ry,'schau')});
 var Q=root.L4KOEPFE&&root.L4KOEPFE.kaeufer&&root.L4KOEPFE.kaeufer();if(Q&&Q.fig)dazu({x:Q.x,y:Q.fy},16,7,'kaeufer');
 if(root.L4LEUTE&&y<1420)root.L4LEUTE.liste().forEach(function(f){if(f.sicht)dazu({x:f.xf,y:f.fyf},14,7,'mann','m'+f.id)});
 if(root.L4NPC)root.L4NPC.personen().forEach(function(p){if(p.an)dazu({x:p.x,y:p.fy},14,7,'npc','n'+p.id)});
 if(root.L4DIEBE&&y>1300)for(i=0;i<6;i++)dazu(root.L4DIEBE.lage(i),13,6,'dieb','d'+i)}
// Überdeckung an der Stelle x, y (er und sein Sack) mit jemandem im Vorausbild j; 0 = frei
function eng(x,y,j,n,li,e){for(var i=0,m=0;i<HIN.length;i++){var h=HIN[i],a=(x-h.x[j])/(h.rx+13+e),b=(y-h.y[j])/(h.ry+6+e*.5),r=a*a+b*b;if(r<1)m=Math.max(m,1-r);if(n>1){a=(x+(li?1:-1)*(n===4?28:16)-h.x[j])/(h.rx+(n===4?16:8)+e);r=a*a+b*b;if(r<1)m=Math.max(m,(1-r)*.7)}}return m}
var ABST=[0,12,-12,22,-22,34,-34,46,-46,60,-60,76,-76,92,-92],RING=[];(function(){[16,28,42,58].forEach(function(r){for(var i=0;i<8;i++)RING.push([Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r*.7])})})();
function frei(x,y){return L4.gehkarte.wert(x,y)!==2}
function weiche(T,o,tempo){var steht=o.a!=='geh',C=[],i,j,best=null,bw=1e9,later=[];for(j=0;j<6;j++)later.push(steht?o:lage(P,Math.min(T+VOR[j]*20,ZURUECK-1))||o);
 if(steht)for(C.push([0,0]),i=0;i<RING.length;i++)C.push(RING[i]);else for(i=0;i<ABST.length;i++)C.push([-o.dy*ABST[i],o.dx*ABST[i]]);
 for(i=0;i<C.length;i++){var c=C[i],w=Math.hypot(c[0],c[1])*.012+Math.hypot(c[0]-VS.x,c[1]-VS.y)*.02;if(c[0]||c[1]){if(!frei(o.x+c[0],o.y+c[1])||!frei(later[2].x+c[0],later[2].y+c[1]))continue}for(j=0;j<6&&w<bw;j++)w+=eng(later[j].x+c[0],later[j].y+c[1],j,o.n,o.li,3)*WERT[j];if(w<bw){bw=w;best=c}if(!i&&!w)break}      // Weg frei: fertig
 best=best||[0,0];ZIEL.x=best[0];ZIEL.y=best[1];return bw}

// ── Takt: einmal je Bild, solange das Feld läuft ──
function sichtbar(x,y){var c=L4.kamera(),w=c.cw/2/c.z+80,h=c.ch/2/c.z+110;return x>c.x-w&&x<c.x+w&&y>c.y-h+60&&y<c.y+h}
function stand(){return root.L4FINANZEN.stand()}
function standWeg(an){var S=stand();if(!S)return;if(an&&!S.weg){if(S.szene)S.abbruch();S.blase=null}if(!!S.weg!==an){S.weg=an?1:0;L4.neuStelle(root.L4FINANZEN.rect)}}
function sage(x,y,s,ms){if(!SICHT||!s||!L4.zeige)return;if(BLWO)L4.zeige(BLWO,null);BLWO={x:rund(x),y:rund(y-86)};L4.zeige(BLWO,s,{ms:ms||3000})}
function ruf(o,n){var L=HAKEN[n],i,still=false,e={station:n,plus:o.s.plus||0,sack:o.s.g,tag:P.tag,x:o.x,y:o.y,links:!!HALT[n]&&!!HALT[n].li,trauer:!!TRAUER};if(L)for(i=0;i<L.length;i++)try{if(L[i](e)===true)still=true}catch(x){M.fehler=String(x&&x.message||x)}return still}
function beginn(o,frisch){var a=o.a,s=o.s;if(!SICHT||o.u>.5&&frisch)return;      // wer mitten hinein kommt, hört nicht den halben Satz von eben
 if(a==='halt'){if(!ruf(o,s.nr))sage(o.x,o.y,s.nr===7&&TRAUER?TX.trauer:s.plus?TX[s.nr]:TX.null0,3300)}
 else if(a==='start'){if(!ruf(o,0))sage(o.x,o.y,TX.start,2400)}else if(a==='umkehr')sage(o.x,o.y,TX.umkehr,1700);else if(a==='zaehlen'){if(!ruf(o,9))sage(1398,1026,P.summe?TX.zaehlen:TX.leer,2600)}
 else if(a==='tuer'){if(!ruf(o,10))sage(o.x,o.y,P.summe?TX.tuer:TX.tuerleer,1700)}else if(a==='herauf'&&P.summe)sage(o.x,o.y,TX.heim,2200)}
function takt(dt){var t0=jetzt();if(!F){if(!M.bereit||!root.L4FINANZSTAND)return;F=root.L4FINANZSTAND}var T=uhr(dt),k=kern();UHR+=dt;if(T<0){aus();return}
 var W=root.L4SCHATZWEG;if(W&&(T=W.oben(T))<0){if(FIG)aus();standWeg(true);return}      // FI13: der Rest des Wegs ist unter dem Ludus (finanzen/schatzweg.js)
 var tag=Math.floor((k.zustand.tick|0)/TAG);if(T<AB||T>=HEIM){aus();return}if(PT!==tag||!P){aus();holen(tag);return}
 var tempo=k.zustand.tempo||0;ROLLE=tempo>4;if(ROLLE){aus();return}
 // Aufholen: der Verzug schrumpft, sobald frei ist, und ist um 19 Uhr sicher weg
 var o=lage(P,T-VERZUG);if(!o){VERZUG=0;o=lage(P,T);if(!o){aus();return}}
 SICHT=sichtbar(o.x,o.y);var ausw=SICHT&&T<ZURUECK&&(o.a==='geh'||o.a==='halt'||o.a==='start'||o.a==='umkehr');
 if(ausw){HTAKT-=dt;if(HTAKT<=0){HTAKT=(o.a==='geh'?.1:.2)/Math.max(1,tempo);var tz=jetzt();sammle(o.x,o.y,tempo);if(HIN.length)M.schlecht=weiche(T-VERZUG,o,Math.max(1,tempo));else{ZIEL.x=ZIEL.y=0;M.schlecht=0}M.such=(M.such||0)+jetzt()-tz}
  var grenze=Math.max(0,Math.min(110,(ZURUECK-40-T)*.35)),eng0=HIN.length&&o.a==='geh'?eng(o.x+VS.x+o.dx*14,o.y+VS.y+o.dy*9,1,o.n,o.li,0):0;
  if(eng0>.12&&VERZUG<grenze&&tempo){VERZUG=Math.min(grenze,VERZUG+dt*20*tempo);M.warten+=dt}else VERZUG=Math.min(grenze,Math.max(0,VERZUG-dt*20*tempo*.6));if(VERZUG>M.verzugMax)M.verzugMax=VERZUG}
 else{ZIEL.x=ZIEL.y=0;VERZUG=SICHT&&T<ZURUECK?Math.max(0,VERZUG-dt*20*tempo):0;HIN.length=0}
 var ex=ZIEL.x-VS.x,ey=ZIEL.y-VS.y,el=Math.hypot(ex,ey),ev=(SICHT?90*Math.max(1,tempo):1e4)*dt;if(el>ev){VS.x+=ex/el*ev;VS.y+=ey/el*ev}else{VS.x=ZIEL.x;VS.y=ZIEL.y}
 if(T>=ZURUECK)VS.x=VS.y=0;if(ZIEL.x||ZIEL.y)M.ausweichen+=dt;
 LETZT=o;o.fx=o.x+VS.x;o.fy=o.y+VS.y;o.T=T;
 var innen=o.a==='zaehlen';standWeg(!innen);if(innen){var S=stand();if(S){if(S.szene)S.abbruch();S.pause=1;var p=o.u<.25?'daumen':'zaehlen';if(S.p.n!==p)S.pose(p)}}
 if(!FIG)an();var frisch=AKT<0;if(o.i!==AKT){AKT=o.i;beginn(o,frisch)}
 // Kasten: Figur, Sack zu beiden Seiten, Zahl darüber. An der Tür liegt er vor den Stützen des Vordachs
 var th=o.a==='tuer'||o.a==='treppe'||o.a==='drin'||o.a==='herauf'||o.s.t0>=9558&&o.y<866;sackTakt(o);if(innen){FIG.x=HINTER[0];FIG.fy=FIG.y=HINTER[1];FIG.bh=FIG.bw=2}else{FIG.x=rund(o.fx*2)/2;FIG.y=rund(o.fy*2)/2;FIG.fy=th?868:FIG.y;FIG.bh=th?130:96;FIG.bw=o.a==='umkehr'?104:80}
 spurTakt(o);karteNeu();var e=jetzt()-t0;M.n++;M.takt+=e;if(e>M.taktMax)M.taktMax=e}
function an(){FIG=L4.figur({id:'fi5-silvius',art:'npc',x:0,y:0,fy:0,bw:80,bh:96,unten:14,tw:24,th:62,male:male,tippen:tippen});SPUR=null}
function aus(){if(FIG){L4.entferne('fi5-silvius');FIG=null}if(SF){L4.entferne('fi5-sack');SF=null}if(SPUR){L4.entferne('fi5-spur');SPUR=null}if(WEG!==null)standWeg(false);AKT=-1;LETZT=null;VERZUG=0;VS.x=VS.y=0;SICHT=false;if(KARTE)karteZu()}

// ══════ Zeichnen (Bildpunkte: 2 je Weltpunkt, Ursprung = seine Füße) ══════
var TEXT={};      // fertige Schriftbilder in der einen Schrift, dunkler Rand
function schrift(s,px,farbe){var k=s+'|'+px+farbe,c=TEXT[k];if(c)return c;var n=Object.keys(TEXT);if(n.length>24)TEXT={};c=L4._leinwand(8,8);var g=c.getContext('2d',{willReadFrequently:true}),f=px+'px "AT3 Text",monospace';g.font=f;var w=Math.ceil(g.measureText(s).width)+8,h=px+6;c.width=w;c.height=h;g.font=f;g.textBaseline='top';g.fillStyle='#1a100a';
 for(var i=-3;i<=3;i+=3)for(var j=-3;j<=3;j+=3)if(i||j){g.fillText(s,4+i,3+j);g.fillText(s,4+i/2,3+j/2)};g.fillStyle=farbe;g.fillText(s,4,3);
 var I=g.getImageData(0,0,w,h),A=I.data;for(i=3;i<A.length;i+=4)A[i]=A[i]>110?255:0;g.putImageData(I,0,0);return TEXT[k]=c}
// Alle Zahlen des Abends und die Bilder von Gang und Halt gleich nach dem Plan vorbereiten, je Bildpause eins: unterwegs wird nur noch gezeigt
function vorSchreiben(p){var L=p.halte.map(function(h){return['+'+zahl(h.plus),h.plus?'#ffd860':'#d8cbb0']}).concat([['+'+zahl(p.rest),'#ffd860'],[zahl(p.summe),'#fff0b0'],['CLATTER','#f4ead0'],['CLINK','#f4ead0'],['OW','#ff9a70']]).map(function(e){return function(){schrift(e[0],32,e[1])}}),O=F.folgen(),W={},i,G={};
 function dazu(n){O[n].b.forEach(function(b){[0,1].forEach(function(li){if(!W[b+'|'+li]){W[b+'|'+li]=1;L.push(function(){leg(LEER,b,0,0,li)})}})})}
 function halte(n){O[n].b.forEach(function(b,k){[0,1].forEach(function(li){L.push(function(){steht(LEER,n,(k+.5)/O[n].fps,li)})})})}
 p.S.forEach(function(s){G[s.n||0]=1});['aufhalten','stopfen','zwinkern'].forEach(halte);for(i in G){dazu(F.GANG[i]);if(+i)(function(n){[0,1,2].forEach(function(v){[0,1].forEach(function(li){L.push(function(){sack(LEER,n,v,0,0,li)})})});L.push(function(){sack(LEER,n,3,0,0,0)})})(+i)}
 M.offen=L.length;(function weiter(){if(P!==p||!L.length)return;for(var t0=jetzt();L.length&&jetzt()-t0<1;)L.shift()();M.offen=L.length;root.setTimeout(weiter,30)})()}
var LEER=L4._leinwand(16,16).getContext('2d');      // hierhin wird jedes Bild einmal gezeigt: das erste Zeigen einer Leinwand kostet am meisten
function wort(g,s,px,farbe,x,y){var c=schrift(s,px,farbe);g.drawImage(c,rund(x-c.width/2),rund(y-c.height))}
var SCH={};function schatten(g,x,y,rx,ry){var k=rx+','+ry,c=SCH[k];if(!c){c=SCH[k]=L4._leinwand(rx*2+2,ry*2+2);F.schatten(c.getContext('2d'),rx+1,ry+1,rx,ry)}g.drawImage(c,rund(x)-rx-1,rund(y)-ry-1)}      // einmal vorgezeichnet
// Figur und Sack aus den großen Bogen (silvius.png hat 1,8 Millionen Punkte, die der Browser sonst je Bild festhält) einmal in kleine eigene Bilder kopiert, Blick nach links gleich gespiegelt; höchstens 160 (rund 7 MB), gleich nach dem Plan in Bildpausen angelegt.
// gang() setzt sie genau wie L4FINANZSTAND.gang zusammen (Punkt für Punkt verglichen in tests/at3-fi5.cjs)
var ZE={},ZN=0;function zelle(k,b,li,f){var c=ZE[k];if(c)return c;if(ZN>=160){ZE={};ZN=0}ZN++;c=ZE[k]=L4._leinwand(b[2]+2,b[3]);var g=c.getContext('2d');g.imageSmoothingEnabled=false;c.ox=li?b[2]-b[4]+1:b[4]+1;c.oy=b[5];f(g,c.ox,c.oy);return c}
function leg(g,i,x,y,li){var c=zelle('f'+i+(li?'l':''),F.bild(i),li,function(q,a,b){F.leg(q,i,a,b,li)});g.drawImage(c,rund(x)-c.ox,rund(y)-c.oy)}
// steht(): dasselbe mit dem Schatten unter den Füßen im selben Bild, spart im Halt einen Auftrag je Bild
function steht(g,n,t,li){var f=F.folgen()[n],i=f.b[Math.floor(t*f.fps)%f.b.length],c=ZE['t'+i+(li?'l':'')];if(!c){var b=F.bild(i);c=zelle('t'+i+(li?'l':''),[0,0,Math.max(b[2],100)+20,b[3]+10,(Math.max(b[2],100)+20)>>1,b[5]],0,function(q,x,y){F.schatten(q,x,y,34,6);F.leg(q,i,x,y,li)})}g.drawImage(c,-c.ox,-c.oy)}
function figur(g,n,t,x,y,li,einmal){var f=F.folgen()[n],k=Math.floor(t*f.fps);leg(g,f.b[einmal?Math.min(k,f.b.length-1):k%f.b.length],x,y,li)}
function sack(g,n,v,x,y,li){var k='s'+n+v+(li?'l':''),c=ZE[k];if(!c){c=zelle(k,v===3?[0,0,96,98,48,86]:[0,0,200,106,100,37],0,function(q,a,b){if(v===3&&n>1)F.schatten(q,a,b,[0,16,20,28,38][n],[0,3,4,5,7][n]);F.sack(q,n,v,a,b,li)})}g.drawImage(c,rund(x)-c.ox,rund(y)-c.oy)}
function gang(g,n,t,x,y,li){var f=F.folgen()[F.GANG[n]],k=Math.floor(t*f.fps)%f.b.length,b=F.bild(f.b[k]),d=li?-1:1,h=b[6];schatten(g,x,y,34,6);
 if(n>0&&n<4){var sw=Math.sin(k/f.b.length*Math.PI*4);sack(g,n,sw>.4?2:sw<-.4?0:1,x+(h[0]-9)*d,y+h[1]-1,li)}
 if(n===4){schatten(g,x+(h[0]-88+93*.42)*d,y+1,40,7);sack(g,4,k%3,x+(h[0]-1)*d,y+h[1]+1,li)}
 leg(g,f.b[k],x,y,li)}
var RUHT=[0,54,58,60,64];      // Abstand Füße zu Sackmitte, wenn er neben ihm steht
function sackSteht(g,n,x,y){sack(g,n,3,x,y,0)}
function phase(o,n){var r=P.v*20*(o.tempo||1)/F.TEMPO[n];return(o.d/F.TEMPO[n])/Math.max(1,r/2)}
var MZ=null;function muenze(g,x,y,t){if(!MZ)MZ=[0,1,2,3].map(function(k){var c=L4._leinwand(12,10),g=c.getContext('2d');g.fillStyle='#2a1808';g.fillRect(0,1,12,8);g.fillRect(1,0,10,10);g.fillStyle='#c8881c';g.fillRect(2,2,9,7);g.fillStyle='#f0c040';g.fillRect(2,1,8,6);g.fillStyle='#8a5a10';g.fillRect(5,3,2,3);g.fillStyle='#fff0a0';g.fillRect(2+k*2,1,1,4);return c});g.drawImage(MZ[Math.floor(t*6)%4],rund(x)-6,rund(y)-8)}
// Seitenwechsel: der Sack schwingt hinter ihm auf die andere Seite, statt zu springen. u 0 → 1, von = alte Seite (-1 links, 1 rechts)
function wechsel(g,o,n,von,u,t){var q=u*u*(3-2*u),x=von*RUHT[n]*(1-2*q);sackSteht(g,n,x,2-Math.sin(u*Math.PI)*(n===4?2:8));schatten(g,0,0,34,6);figur(g,o.a==='geh'?'gehen':'schwitzen',phase(o,0),0,0,o.li)}
function male(g,t){var o=LETZT;if(!o)return;var a=jetzt(),k=kern();o.tempo=k&&k.zustand.tempo||1;g.save();g.imageSmoothingEnabled=false;g.translate(rund(o.fx*2)/2,rund(o.fy*2)/2);g.scale(.5,.5);
 try{MAL[o.a](g,o,UHR)}catch(e){M.fehler=String(e&&e.stack||e).slice(0,300)}g.restore();var e=jetzt()-a;M.mal+=e;M.maln=(M.maln|0)+1;if(e>M.malMax)M.malMax=e}
function plus(g,s,u,y,farbe){if(u<0||u>1)return;wort(g,s,32,farbe,0,y-Math.min(1,u*3)*10)}
// Der abgestellte Sack neben dem Stand ist eine eigene Figur mit eigener Fußlinie: er liegt vor dem Stand, auch während Silvius dahinter verschwindet. Beim Zählen kommt dazu, was keine Station hat; darüber die Summe
var ABL=[ABLAGE[0]-14,ABLAGE[1]+8],SF=null;
function sackTakt(o){var da=o.a==='ablegen'||o.a==='zaehlen'||o.s.sackda!==undefined&&o.s.sackda>0;if(da&&!SF)SF=L4.figur({id:'fi5-sack',art:'npc',x:ABL[0],y:ABL[1],fy:ABL[1],bw:46,bh:84,unten:8,tw:22,th:40,male:sackMale,tippen:tippen});else if(!da&&SF){L4.entferne('fi5-sack');SF=null}}
function sackMale(g){var o=LETZT;if(!o)return;var s=o.s,z=o.a==='zaehlen',n=z&&o.u<.45||o.a==='ablegen'?(z?s.vor:s.n):s.sackda;g.save();g.imageSmoothingEnabled=false;g.translate(ABL[0],ABL[1]);g.scale(.5,.5);if(n||z&&P.summe)sackSteht(g,n,0,0);
 if(z){var h=[24,56,62,76,92][n];if(o.u<.45){if(P.rest)wort(g,'+'+zahl(P.rest),32,'#ffd860',0,-h-Math.min(1,o.u*5)*16)}else wort(g,zahl(P.summe),32,'#fff0b0',0,-h-6)}g.restore()}
var MAL={
 geh:function(g,o){var n=o.n,s=o.s;if(s.sackda!==undefined)n=0; if(n&&o.seit<34)return wechsel(g,o,n,o.li?-1:1,o.seit/34,0);gang(g,n,phase(o,n),0,0,o.li)},
 start:function(g,o,t){schatten(g,0,0,34,6);figur(g,'ausschuetteln',o.u*(o.s.t1-o.s.t0)/20/Math.max(1,o.tempo*.6),0,0,o.li);for(var i=0;i<3;i++){var q=(o.u*1.6+i*.3)%1;g.fillStyle='#b8a888';g.fillRect(rund((o.li?-1:1)*(40+q*34+Math.sin(q*9+i)*8)),rund(-46-q*50+Math.cos(q*11+i)*6),4,Math.floor(t*12+i)%2?2:4)}},
 // Halt: erst die Hand zur Station, dann dreht er sich zum Sack und stopft. Zahl über dem Kopf, der Sack wird größer
 halt:function(g,o,t){var s=o.s,u=o.u,seite=s.li0?1:-1,n=u<.5?s.vor:s.n,x=seite*RUHT[Math.max(1,n)],ende=s.li1!==s.li0&&s.n>0;
  if(u>.86&&ende)return wechsel(g,o,s.n,seite,(u-.86)/.14,t);
  if(n||u<.5)sackSteht(g,n,x,2);var zeit=u*(s.t1-s.t0)/20;
  if(u<.36)steht(g,s.nr===7&&TRAUER?'umsehen':'aufhalten',zeit,HALT[s.nr].li);else if(u<.86&&s.plus){steht(g,'stopfen',zeit,seite<0?1:0);for(var i=0;i<1;i++){var q=(zeit*3.4)%1;if(u<.74)muenze(g,x*(.45+q*.5),-44-Math.sin(q*3.1)*16+q*(n>2?-6:14),t+i)}}
  else steht(g,s.plus?'zwinkern':'weinen',zeit,s.plus?s.li1:HALT[s.nr].li);
  plus(g,'+'+zahl(s.plus),(u-.36)/.5,-106,s.plus?'#ffd860':'#d8cbb0')},
 // Er kehrt um, holt die verlorene Münze und geht zum Sack zurück
 umkehr:function(g,o,t){var s=o.s,u=o.u,li=s.li0,seite=li?1:-1,weit=seite*(RUHT[4]+92),f=u<.12?0:u<.42?(u-.12)/.3:u<.62?1:u<.94?1-(u-.62)/.32:0,x=weit*f;if(u<.52)muenze(g,weit+seite*22,4,t);
  var fig=function(){schatten(g,x,8*Math.min(1,f*4),34,6);var y=8*Math.min(1,f*4);if(u<.12)figur(g,'lauschen',u*8,x,y,li,1);else if(f===1)figur(g,'riechen',(u-.42)*7,x,y,li?0:1);else figur(g,'gehen',Math.abs(x)/2/45*.8+f,x,y,u<.5?(li?0:1):li)};
  sackSteht(g,4,seite*RUHT[4],2);fig()},
 ablegen:function(g,o){schatten(g,0,0,34,6);figur(g,o.n?'stirn':'umsehen',o.u*1.2,0,0,1)},
 zaehlen:function(){},
 tuer:function(g,o){tuerbild(g,o);if(o.n)sackSteht(g,o.n,46,4);schatten(g,0,0,34,6);figur(g,'umsehen',o.u*2.4,0,0,Math.floor(o.u*3)%2)},
 // Treppe: er zuerst, dann der Sack, Stufe für Stufe. Alles nur in der Türöffnung zu sehen
 treppe:function(g,o){tuerbild(g,o);var u=o.u,a=Math.min(1,u/.42),st=Math.floor(a*5)/5,b=Math.max(0,(u-.36)/.64),bz=Math.min(1,b*3),bs=Math.floor(Math.max(0,b-.3)/.7*5.99)/5,n=o.n;
  if(n&&bz<1)sackSteht(g,n,46-46*bz,4-10*bz);klemme(g);if(st<1)figur(g,'gehen',u*3,0,-10+st*116,0);if(n&&bz>=1)sack(g,n,3,0,-6+bs*96+(Math.floor(UHR*14)%2&&b<.95?2:0),0);g.restore()},
 drin:function(g,o,t){tuerbild(g,o);if(!P.summe)return;var w=[['CLATTER',-30,-66],['CLINK',26,-84],['OW',-6,-72]],i=Math.floor(o.u*3.6),e=w[i],q=o.u*3.6-i;if(e&&q<.8)wort(g,e[0],32,i===2?'#ff9a70':'#f4ead0',e[1]+(q<.3?Math.sin(t*50)*3:0),e[2]-q*10);
  for(i=0;i<5;i++){q=(o.u*2.2+i/5)%1;g.fillStyle=q<.5?'#b8a07a':'#8a7656';var r=q<.6?6:4;g.fillRect(rund(-30+i*14+Math.sin(i*7+q*5)*8),rund(-8-q*46),r,r)}},
 herauf:function(g,o){tuerbild(g,o);klemme(g);figur(g,'gehen',o.u*2,0,-10+(1-Math.min(1,Math.floor(o.u*6)/5))*116,0);g.restore()}};
// Türöffnung: 1366 bis 1404, 778 bis 829 (geb-ludus.js, halbe Stalltür mit Leiter)
function klemme(g){g.save();g.beginPath();g.rect((1366-TOR[0])*2,(779-TOR[1])*2,76,100);g.clip()}
var TB=null;function tuerbild(g,o){if(!TB){TB=L4._leinwand(92,52);var c=TB.getContext('2d'),i,x,F4=['#5e4028','#4a3120','#38241a','#281812','#1c100c','#140b08'];c.fillStyle='#120a08';c.fillRect(6,0,76,50);
  for(i=0;i<6;i++){c.fillStyle=F4[i];c.fillRect(8+i*3,44-i*8,72-i*6,5);c.fillStyle='#120a08';c.fillRect(8+i*3,49-i*8,72-i*6,1);c.fillStyle=F4[Math.min(5,i+2)];for(x=0;x<4;x++)c.fillRect(14+i*3+x*17-(i%2)*5,46-i*8,7,1)}
  // der Türflügel steht offen, von der Kante gesehen: Bretter, Band, Rand des Schilds
  c.fillStyle='#1c100a';c.fillRect(80,0,12,52);c.fillStyle='#8a5c34';c.fillRect(82,2,4,48);c.fillStyle='#6c4426';c.fillRect(86,2,4,48);c.fillStyle='#a87444';c.fillRect(82,2,1,48);c.fillStyle='#4a2e1a';c.fillRect(84,14,2,9);c.fillRect(87,30,2,12);c.fillStyle='#8c8c90';c.fillRect(82,8,8,3);c.fillRect(82,40,8,3);c.fillStyle='#5a5a60';c.fillRect(82,10,8,1);c.fillStyle='#e8dcb8';c.fillRect(90,6,2,38)}
 g.drawImage(TB,(1363-TOR[0])*2,(805-TOR[1])*2)}
// Rille im Gras hinter dem schwersten Sack: Spur der Sackmitte auf den letzten 240 Weltpunkten, feste Orte, zum Ende hin schwächer
var RI=null,SPT=0,SPL=[];function rillen(){if(RI)return;RI=[0,1,2,3].map(function(k){var c=L4._leinwand(9,6),g=c.getContext('2d');if(k<2){g.fillStyle='#6e5230';g.fillRect(0,1,9,4);g.fillStyle='#5a4224';g.fillRect(1,2,7,2);g.fillStyle='#8a6a3e';g.fillRect(2+k*3,2,3,1);g.fillStyle='#b8925a';g.fillRect(k*2,0,6,1);g.fillRect(5-k*4,5,3,1)}else{g.fillStyle='#6e5230';g.fillRect(k-1,2,6,2);if(k===2){g.fillStyle='#8a6a3e';g.fillRect(2,1,4,1)}}return c})}
function ortBei(d,ab){for(var i=ab;i>=0;i--){var s=P.S[i];if(s.a==='geh'&&d>=s.d0)return d>s.d0+s.len||s.n!==4?null:{s:s,w:auf(s,d-s.d0)}}return null}
function spurTakt(o){SPT-=1;var d=o.d;if(o.T>TUER+100||!SICHT){if(SPUR){L4.entferne('fi5-spur');SPUR=null}SPT=0;return}if(SPT>0)return;SPT=12;if(o.n!==4&&!SPUR)return;SPL.length=0;var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
 for(var q=Math.floor((d-8)/9)*9;q>d-240&&q>0;q-=9){var w=ortBei(q,o.i);if(!w)continue;var x=w.w.x+(w.w.li?28:-28),y=w.w.y+1;SPL.push(x,y,d-q>170?3:d-q>110?2:q/9%2);x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
 if(!SPL.length){if(SPUR){L4.entferne('fi5-spur');SPUR=null}return}rillen();var r={x:Math.floor(x0)-6,y:Math.floor(y0)-4,w:Math.ceil(x1-x0)+14,h:Math.ceil(y1-y0)+10};if(!SPUR)SPUR=L4.leben({id:'fi5-spur',ebene:'sortiert',fy:1,fps:2,rect:r,male:spurMale});else SPUR.rect=r}
function spurMale(g){var a=jetzt();for(var i=0;i<SPL.length;i+=3)g.drawImage(RI[SPL[i+2]],rund(SPL[i]*2)/2-4,rund(SPL[i+1]*2)/2-3);M.spur=Math.max(M.spur,jetzt()-a)}

// ══════ Antippen: eine kleine Karte wie bei den Gladiatoren, von dort ein Tipp zu The Books ══════
function el(){return D.querySelector('#ludus4 .l4karte')}
function kartenText(){var o=LETZT;if(!o||!P)return null;var n=P.halte.length,h=P.halte.map(function(e){return e.nr}).indexOf(o.station||o.ziel),kopf=o.a==='drin'?'Downstairs, being careful':o.station===9?'Sundown: he counts':o.station===10?'At the ludus door':o.station===0?'He shakes out the sack':h>=0?(o.station?'Stop ':'On his way to stop ')+(h+1)+' of '+n+': '+NAME[P.halte[h].nr]:o.a==='umkehr'?'One coin has escaped':'On his way to '+NAME[o.ziel];
 return[kopf,zahl(o.sack)+' in the sack']}
function tippen(){var e=el(),k=kartenText();if(!e||!k)return;e.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>Silvius Greasepalm</b><br><span class="leise fi5a"></span><p class="fi5b"></p><p><button class="knopf klein fi5buch" style="min-height:44px">Open The Books</button></p>';e.hidden=false;e.dataset.id='fi5';KARTE=1;
 e.querySelector('.fi5buch').onclick=function(ev){ev.stopPropagation();karteZu();root.L4FINANZEN.auf()};e.querySelector('.l4zu').onclick=karteZu;karteNeu()}
function karteZu(){var e=el();KARTE=0;if(e&&e.dataset.id==='fi5'){e.hidden=true;e.dataset.id=''}}
function karteNeu(){if(!KARTE)return;var e=el(),k;if(!e||e.hidden||e.dataset.id!=='fi5'){KARTE=0;return}k=kartenText();if(!k)return;var a=e.querySelector('.fi5a'),b=e.querySelector('.fi5b');if(a.textContent!==k[0])a.textContent=k[0];if(b.textContent!==k[1])b.textContent=k[1]}

// ══════ Schleife: nur zwischen 16:00 und 19:30 Uhr je Bild, sonst zweimal je Sekunde ein Blick auf die Uhr ══════
var ALT=0,HAND=false;function schleife(ts){if(HAND)return;if(!L4.laeuft||!L4.laeuft()){ALT=0;return root.setTimeout(wach,400)}if(ALT&&ts-ALT<26)return root.requestAnimationFrame(schleife);      // das Feld malt höchstens 30 Bilder je Sekunde
 var dt=ALT?Math.min(.1,(ts-ALT)/1000):0;ALT=ts;try{takt(dt)}catch(e){M.fehler=String(e&&e.stack||e).slice(0,400);aus()}
 if(P&&PT>=0&&LETZT)root.requestAnimationFrame(schleife);else{ALT=0;TG=-1;root.setTimeout(wach,300)}}
function wach(){root.requestAnimationFrame(schleife)}
root.L4FINANZEN.bereit.then(function(ok){M.bereit=!!ok;if(ok)wach()});
// neue Welt oder anderer Spielstand: der Plan gehört zum Tag und zur Summe, bei anderer Summe neu fragen
root.addEventListener('at3:kassenbuch',function(e){var s=e.detail&&e.detail.sack;if(P&&s&&s.fest&&(s.tag!==PT||s.summe!==P.summe)){P=null;PT=-1;WARTET=0}});

root.L4SILVIUS={lage:function(){var o=LETZT;if(!o)return null;var r=lage(P,o.T);return r?{an:1,x:r.x,y:r.y,station:r.station,sack:r.sack,groesse:r.n,ziel:r.ziel||null,was:r.a,links:!!r.li,feld:{x:o.fx,y:o.fy},summe:P.summe,tag:P.tag,tick:o.T}:null},
 halt:function(n,f){(HAKEN[n]=HAKEN[n]||[]).push(f);return function(){var i=HAKEN[n].indexOf(f);if(i>=0)HAKEN[n].splice(i,1)}},
 mess:M,rechnung:KERN,texte:TX,plan:function(){return P},trauer:function(){return!!TRAUER},_hindernisse:function(){return HIN},_eng:function(){var o=LETZT;if(!o)return 0;sammle(o.fx,o.fy);return eng(o.fx,o.fy,0,0,o.li,-9)},
 _gang:gang,_hand:function(an){HAND=!!an;if(!an)wach()},_takt:takt,_neu:function(){P=null;PT=-1;WARTET=0;HOLT++;aus()}};      // nur Prüfwerkzeuge
skript(BASIS+'../finanzen/schatzweg.js','L4SCHATZWEG').catch(function(e){M.fehler=String(e.message)});      // FI13
})(typeof self!=='undefined'?self:this);
