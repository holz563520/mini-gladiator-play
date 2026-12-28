// WAS DIE DATEI TUT: Lagerhaus des Ludus aus Überfällen (LUDUSBAU_FAHRPLAN.md, Schritt LB3). Beute aus Karawanen- und Außenposten-Überfällen kommt mit
// „Haul it home“ als echte Waren ins Lager (Spielstand z.lag), statt sofort beim Hehler zu Gold zu werden („Fence it“ bleibt wie bisher). Der Marktstand
// verkauft daraus zum Hehlerwert, den der Überfall für genau diese Ware gezahlt hätte (Empfehlung ohne Rückfrage: Einlagern bringt keinen Gewinn und umgeht
// den Hehlerdeckel nicht, Thomas kann es ändern). Einkauf auf Märkten gibt es für den Ludus nicht (einkauf.js beliefert nur den alten Park).
// Weltkern (über kern.js, Befehle lagerEin und lagerVerkauf, in Reihenfolge mit dwi): lagerEin bucht nur, wenn im Protokoll von Deal with it ein gelungener
// Überfall mit derselben Kennung q ohne Hehlergold steht und q noch nicht eingelagert wurde. Hauptkern: Ansicht im Ludus (Lagerhaus zeigt, Marktstand verkauft),
// Knöpfe im Überfall (handlungen-n10d2b.js, dealwithit.js). Texte englisch in sprache/lagerhaus-en.json.
// Kosten: nichts je Bild, nichts je Tick; Rechnung nur bei einem Befehl, Ansicht nur beim Antippen. Notausschalter ?lb3=0 (oder ?lb=0): kein Knopf, kein Lager.
// MV4 (MARKT_FAHRPLAN.md): Wie viel je Ware Beute ist, steht in z.lag.b (optional, {Ware: Menge}); der Rest ist ehrlich eingekauft (fuhren.js). Beute liegt am Stand Fenced Goods, der Rest bei Goods.
// Alter Stand ohne b: alles Beute außer dem, was laut Protokoll eingekauft wurde. Auf den Karren geht zuerst ehrliche Ware; was unverkauft heimkommt, gilt als ehrlich. Preise unverändert.
// LH1 (LAGERHALLE_FAHRPLAN.md): bis 256 Sorten statt 64. Dazu nur Notizen, nie ein zweites Lager: z.lag.h = Herkunft {Ware:[[art, Ort, Tag, Menge]]} (höchstens 4 je Ware, 300 zusammen,
// art r Raub · w Wegelagerer · n Nachtarbeit · k gekauft; was fehlt, ist „Somewhere“), z.lag.t = Tageswerte [[Tag, ein, einWert, aus, ausWert, Lagerwert]] (höchstens 60).
// Mengen und Werte stehen nur in z.lag.w; ergibt die Herkunft mehr, wird sie still gekürzt. frei(z, id) = Menge ohne Sperre (z.lh.s, lagerhalle.js): das fragen Stand, Karren, Grom und Ochsen.
// Notausschalter ?lh=0 (oder ?lh1=0): nichts Neues wird notiert, keine Sperre; die 256 Sorten und vorhandene Notizen bleiben erhalten.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](lb|lb3)=0\b/.test(root.location.search||''));
var LH_AUS=!!(root.location&&/[?&](lh|lh1)=0\b/.test(root.location.search||'')),GEN=1,MAXH=4,MAXHG=300,MAXT=60,MAXO=24,HART={r:1,w:1,n:1,k:1};
var TAG=12000,MAXW=256,MAXL=24,MAXM=1000000,MAXG=10000000,MAXLOG=60,MAXQ=40;
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length>0&&s.length<=n}
function tagVon(z){return Math.floor((z&&z.tick|0)/TAG)}

// ── Rechenteil (Weltkern und Node) ──
function neu(){return{w:{},log:[],q:[]}}
var ARTEN={
 lagerEin:function(w){return !AUS&&!!w&&txt(w.q,40)&&Array.isArray(w.waren)&&w.waren.length>0&&w.waren.length<=MAXL&&w.waren.every(function(e){
  return Array.isArray(e)&&e.length===4&&txt(e[0],40)&&txt(e[1],40)&&ganz(e[2],1,MAXM)&&ganz(e[3],0,MAXG)})},
 lagerVerkauf:function(w){return !AUS&&!!w&&txt(w.id,40)&&ganz(w.n,1,MAXM)&&(w.s===undefined||w.s==='beute'||w.s==='ware')}};
// MV4: Beuteanteil je Ware. beuteAn legt ihn vor der ersten Änderung an, beuteVon liest nur
function beuteVon(L,id){var x=L.w[id];if(!x)return 0;if(L.b)return Math.max(0,Math.min(x[0],L.b[id]|0));var h=0;L.log.forEach(function(e){if(e[1]==='her'&&e[2]===id)h+=e[3]});return Math.max(0,x[0]-h)}
function beuteAn(L){if(!L.b){var b={};for(var k in L.w){var n=beuteVon(L,k);if(n)b[k]=n}L.b=b}return L.b}
function beuteSetzen(L,id,n){var x=L.w[id];n=x?Math.max(0,Math.min(x[0],n)):0;if(n)L.b[id]=n;else delete L.b[id]}
// gelungener Überfall mit Kennung q ohne Hehlergold im Protokoll von Deal with it?
function raubDa(z,q){var L=z&&z.dwi&&z.dwi.log||[];for(var i=L.length-1;i>=0;i--){var e=L[i];if(e&&e.q===q)return e.h==='ueberfall'&&e.ok===1&&!(e.bt>0)}return false}
function logDazu(L,e){L.log.push(e);if(L.log.length>MAXLOG)L.log.splice(0,L.log.length-MAXLOG)}
// ── LH1: Notizen zum Lager (Herkunft, Tageswerte, Sperre) ──
function wertSumme(L){var s=0;for(var k in L.w)s+=L.w[k][1];return s}
function tagBuch(z,L,ein,einW,aus,ausW){GEN++;if(LH_AUS)return;var T=L.t||(L.t=[]),d=tagVon(z);while(T.length&&T[T.length-1][0]>d)T.pop();var e=T[T.length-1];
 if(!e||e[0]!==d){e=[d,0,0,0,0,0];T.push(e);if(T.length>MAXT)T.splice(0,T.length-MAXT)}e[1]=Math.min(1e9,e[1]+ein);e[2]=Math.min(1e9,e[2]+einW);e[3]=Math.min(1e9,e[3]+aus);e[4]=Math.min(1e9,e[4]+ausW);e[5]=wertSumme(L)}
// nie mehr Herkunft als Bestand: die ältesten Zeilen schrumpfen zuerst
function hKuerzen(L,id){var A=L.h&&L.h[id];if(!A)return;var x=L.w[id],m=x?x[0]:0,s=0,i;for(i=0;i<A.length;i++)s+=A[i][3];for(i=0;s>m&&i<A.length;i++){var c=Math.min(A[i][3],s-m);A[i][3]-=c;s-=c}
 A=A.filter(function(e){return e[3]>0});if(A.length)L.h[id]=A;else delete L.h[id]}
function hGesamt(L){var n=0,k,alt=null;for(k in L.h)n+=L.h[k].length;while(n>MAXHG){alt=null;for(k in L.h)if(alt===null||L.h[k][0][2]<L.h[alt][0][2])alt=k;L.h[alt].shift();if(!L.h[alt].length)delete L.h[alt];n--}}
function hDazu(z,L,id,n,her){if(LH_AUS||!her||!HART[her.art]||n<1)return;var H=L.h||(L.h={}),A=H[id]||(H[id]=[]),d=tagVon(z),o=typeof her.ort==='string'?her.ort.slice(0,MAXO):'',e=A[A.length-1];
 if(e&&e[0]===her.art&&e[1]===o&&e[2]===d)e[3]+=n;else{A.push([her.art,o,d,n]);if(A.length>MAXH)A.shift();hGesamt(L)}hKuerzen(L,id)}
// Abgang: nh ehrliche Einheiten gehen von gekaufter Herkunft ab, nb Beute von r, w und n; der Rest kam von „Somewhere“
function hWeg(L,id,nh,nb){var A=L.h&&L.h[id];if(!A)return;for(var i=0;i<A.length;i++){var e=A[i],c;if(e[0]==='k'){c=Math.min(e[3],nh);nh-=c}else{c=Math.min(e[3],nb);nb-=c}e[3]-=c}hKuerzen(L,id)}
// unverkauft zurück vom Karren: zur ältesten gekauften Herkunft, die es noch gibt, sonst „Somewhere“
function hZurueck(L,id,n){var A=!LH_AUS&&L.h&&L.h[id];if(A)for(var i=0;i<A.length;i++)if(A[i][0]==='k'){A[i][3]+=n;break}hKuerzen(L,id)}
function gesperrt(z,id){var S=!LH_AUS&&z&&z.lh&&z.lh.s,n=0;if(S)for(var k in S){var e=S[k];if(Array.isArray(e)&&e[0]===id&&e[1]>0)n+=e[1]}return n}
function frei(z,id){var x=z&&z.lag&&z.lag.w[id];return x?Math.max(0,x[0]-gesperrt(z,id)):0}
function meld(z){var L=z&&z.lag,n=0,s=0,g=0;if(L)for(var k in L.w){s++;n+=L.w[k][0];g+=L.w[k][1]}return{n:n,sorten:s,wert:g}}
function befehl(z,art,w){if(AUS||!z||!ARTEN[art]||!ARTEN[art](w))return 'bad';var t=tagVon(z);
 if(art==='lagerEin'){var L=z.lag||neu();if(L.q.indexOf(w.q)>=0)return 'twice';if(!raubDa(z,w.q))return 'no_raid';
  var neuArten=0;w.waren.forEach(function(e){if(!L.w[e[0]])neuArten++});if(Object.keys(L.w).length+neuArten>MAXW)return 'full';
  z.lag=L;beuteAn(L);L.q.push(w.q);if(L.q.length>MAXQ)L.q.splice(0,L.q.length-MAXQ);
  w.waren.forEach(function(e){var x=L.w[e[0]]||(L.w[e[0]]=[0,0,e[1]]);x[0]=Math.min(MAXM,x[0]+e[2]);x[1]=Math.min(MAXG,x[1]+e[3]);beuteSetzen(L,e[0],(L.b[e[0]]|0)+e[2]);logDazu(L,[t,'ein',e[0],e[2],e[3],e[1]]);hDazu(z,L,e[0],e[2],{art:'r',ort:''});tagBuch(z,L,e[2],e[3],0,0)});
  return ''}
 if(art==='lagerVerkauf'){var L2=z.lag,x2=L2&&L2.w[w.id];if(!x2)return 'none';if(!z.bau)return 'no_purse';var be=beuteAn(L2)[w.id]|0,eh=x2[0]-be,n=Math.min(w.n,w.s==='beute'?be:w.s==='ware'?eh:x2[0],frei(z,w.id));if(n<1)return 'none';var g=x2[0]>0?Math.round(x2[1]*n/x2[0]):0;
  z.bau.gold=(z.bau.gold|0)+g;if(z.bau.zaehler!=null)z.bau.zaehler++;x2[0]-=n;x2[1]=Math.max(0,x2[1]-g);if(x2[0]<=0)delete L2.w[w.id];var nb=w.s==='beute'?n:w.s==='ware'?0:Math.max(0,n-eh);beuteSetzen(L2,w.id,be-nb);logDazu(L2,[t,'vk',w.id,n,g,x2[2]]);hWeg(L2,w.id,n-nb,nb);tagBuch(z,L2,0,0,n,g);
  return ''}
 return 'bad'}
// MV2 (fuhren.js): Ware auf einen Karren (abgang → [Wert, Name], vorher geprüft) und wieder herein (zugang: alles oder nichts, 0 = kein Platz). Wert wandert anteilig mit.
// Protokoll: 'los' auf den Karren, 'zur' unverkauft zurück, 'her' unterwegs eingekauft. Gilt auch bei ?lb3=0, damit nichts verloren geht
function abgang(z,id,n){var x=z.lag.w[id],g=n===x[0]?x[1]:Math.floor(x[1]*n/x[0]),R=[g,x[2]],be=beuteAn(z.lag)[id]|0,eh=x[0]-be;x[0]-=n;x[1]-=g;if(x[0]<=0)delete z.lag.w[id];var nb=Math.max(0,n-eh);beuteSetzen(z.lag,id,be-nb);logDazu(z.lag,[tagVon(z),'los',id,n,g,x[2]]);hWeg(z.lag,id,n-nb,nb);tagBuch(z,z.lag,0,0,n,g);return R}
function zugang(z,id,name,n,g,art,her){var L=z.lag||(z.lag=neu()),x=L.w[id];if(!x&&Object.keys(L.w).length>=MAXW||x&&(x[0]+n>MAXM||x[1]+g>MAXG))return 0;beuteAn(L);if(!x)x=L.w[id]=[0,0,name];x[0]+=n;x[1]+=g;logDazu(L,[tagVon(z),art,id,n,g,x[2]]);if(her)hDazu(z,L,id,n,her);else if(art==='zur')hZurueck(L,id,n);tagBuch(z,L,n,g,0,0);return n}
// WL9 (wegheim.js): Beute der Wegelagerer, ganz oder gar nicht (0 = kein Platz), liegt bei Fenced Goods. Gilt auch bei ?lb3=0, damit nichts verloren geht
function beuteRein(z,id,name,n,g,her){if(!zugang(z,id,name,n,g,'ein',her))return 0;var L=z.lag;beuteSetzen(L,id,(L.b[id]|0)+n);return n}
function stand(L){var s={w:JSON.parse(JSON.stringify(L.w)),log:L.log.map(function(e){return e.slice()}),q:L.q.slice()};if(L.b)s.b=JSON.parse(JSON.stringify(L.b));var hk;if(L.h){for(hk in L.h){s.h=JSON.parse(JSON.stringify(L.h));break}}if(L.t&&L.t.length)s.t=L.t.map(function(e){return e.slice()});return s}
// alter oder kaputter Teil fällt allein weg, der Rest bleibt (Spielstände schützen)
function ausStand(d){if(!d||typeof d!=='object')return null;var L=neu(),k;
 if(d.w&&typeof d.w==='object')for(k in d.w){var x=d.w[k];if(Object.keys(L.w).length<MAXW&&txt(k,40)&&Array.isArray(x)&&ganz(x[0],1,MAXM)&&ganz(x[1],0,MAXG))L.w[k]=[x[0],x[1],txt(x[2],40)?x[2]:k]}
 if(Array.isArray(d.log))d.log.slice(-MAXLOG).forEach(function(e){if(Array.isArray(e)&&e.length===6&&ganz(e[0],0,1e9)&&(e[1]==='ein'||e[1]==='vk'||e[1]==='los'||e[1]==='zur'||e[1]==='her')&&txt(e[2],40)&&ganz(e[3],0,MAXM)&&ganz(e[4],0,MAXG))L.log.push([e[0],e[1],e[2],e[3],e[4],txt(e[5],40)?e[5]:e[2]])});
 if(d.b&&typeof d.b==='object'&&!Array.isArray(d.b)){L.b={};for(k in d.b)if(L.w[k]&&ganz(d.b[k],1,MAXM))beuteSetzen(L,k,d.b[k])}
 if(Array.isArray(d.q))d.q.slice(-MAXQ).forEach(function(q){if(txt(q,40))L.q.push(q)});
 // LH1: Notizen, jede Zeile für sich; was nicht zum Bestand passt, fällt weg
 if(d.h&&typeof d.h==='object'&&!Array.isArray(d.h)){L.h={};for(k in d.h)if(L.w[k]&&Array.isArray(d.h[k])){var A=[];d.h[k].forEach(function(e){if(Array.isArray(e)&&e.length===4&&HART[e[0]]===1&&typeof e[1]==='string'&&e[1].length<=MAXO&&ganz(e[2],0,1e9)&&ganz(e[3],1,MAXM))A.push([e[0],e[1],e[2],e[3]])});
   A.sort(function(a,b){return a[2]-b[2]});if(A.length>MAXH)A=A.slice(-MAXH);if(A.length){L.h[k]=A;hKuerzen(L,k)}}hGesamt(L);var leer=true;for(k in L.h){leer=false;break}if(leer)delete L.h}
 if(Array.isArray(d.t)){var T=[];d.t.forEach(function(e){if(Array.isArray(e)&&e.length===6&&e.every(function(v){return ganz(v,0,1e9)})&&(!T.length||e[0]>T[T.length-1][0]))T.push(e.slice())});if(T.length)L.t=T.slice(-MAXT)}
 GEN++;return L}
// für die Ansicht und den Tagesbericht (LB2): alle Waren, Wert je Stück, Buchungen
function daten(z){var L=z&&z.lag,W=[];if(L)for(var k in L.w){var x=L.w[k];W.push({id:k,name:x[2],m:x[0],b:beuteVon(L,k),g:x[1],stueck:x[0]>0?x[1]/x[0]:0,frei:frei(z,k)})}
 W.sort(function(a,b){return b.g-a.g||(a.name<b.name?-1:1)});
 return{an:!AUS,tag:tagVon(z),gold:z&&z.bau?z.bau.gold|0:0,waren:W,log:L?L.log.map(function(e){return{tag:e[0],art:e[1],id:e[2],m:e[3],g:e[4],name:e[5]}}):[]}}
function neueWaren(z,tag){return daten(z).log.filter(function(e){return e.art==='ein'&&e.tag===tag})}
// Beute auf die Waren verteilen: Wert je Ware anteilig, Summe genau bt (größter Rest bekommt den Rundungsrest)
function verteilen(L,bt){var s=0,R=[],r=bt|0;L.forEach(function(l){s+=Math.max(0,l.w||0)});
 L.forEach(function(l,i){var m=Math.max(1,Math.round(l.m||0)),g=s>0?Math.floor(bt*Math.max(0,l.w||0)/s):(i===0?bt:0);r-=g;R.push([String(l.id).slice(0,40),String(l.name||l.id).slice(0,40),Math.min(MAXM,m),g])});
 if(R.length&&r>0){var b=0;for(var i=1;i<R.length;i++)if(R[i][3]>R[b][3])b=i;R[b][3]+=r}
 var M={},A=[];R.forEach(function(e){if(M[e[0]]){M[e[0]][2]+=e[2];M[e[0]][3]+=e[3]}else{M[e[0]]=e;A.push(e)}});return A.slice(0,MAXL)}
function huebsch(id){var s=String(id||'').replace(/[_-]+/g,' ');return s.charAt(0).toUpperCase()+s.slice(1)}

// ── Hauptkern: Texte, Knöpfe im Überfall, Einlagern, Ansicht im Ludus ──
var D=root.document,TX=null,stat={ein:0,verkauf:0,ansicht:0};
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'';
function textLaden(){if(!SKRIPT||!root.fetch||TX)return;var basis=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),v=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
 root.fetch(basis+'sprache/lagerhaus-en.json'+(v?'?v='+v:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j}).catch(function(e){if(root.console)console.warn('LB3 texts:',e)})}
function t(k,w){if(k==='knopf.verkauf'&&root.L4STAENDE)k='knopf.staende';var s=TX&&TX[k]!=null?TX[k]:k;if(Array.isArray(s))s=s[Math.floor(Math.random()*s.length)];if(w)for(var n in w)s=String(s).split('{'+n+'}').join(w[n]);return s}
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function kern(){var s=root.AT3SPIEL;return s&&s.kern?s.kern():null}
function bereit(){return !AUS&&!!kern()}
// Knöpfe für die Vorschau eines Überfalls: a = Attribute für Haul it home, b = für Fence it (das alte „Do it“, bleibt an erster Stelle wie bisher)
function zweiKnoepfe(a,b,esc){esc=esc||ESC;if(!bereit())return '';
 return '<button class="knopf reihe" '+b+'>'+esc(t('knopf.fence'))+'<br><small>'+esc(t('knopf.fenceKlein'))+'</small></button>'+
  '<button class="knopf reihe" '+a+'>'+esc(t('knopf.haul'))+'<br><small>'+esc(t('knopf.haulKlein'))+'</small></button>'}
function knoepfe(esc){return zweiKnoepfe('data-ue="haul"','data-ue="los"',esc)}      // Karawane (handlungen-n10d2b.js)
// lagerEin erst nach dem Befehl dwi schicken (Laufnummer danach, Weltkern wendet in Reihenfolge an)
function einlagern(q,waren){var K=kern();if(AUS||!K||!waren||!waren.length)return null;stat.ein++;return K.befehl('lagerEin',{q:String(q).slice(0,40),waren:waren})}
function lotsText(L){return L.map(function(e){return e[2]+' '+e[1]}).join(', ')}
// Haken für dealwithit.js (Überfall am Außenposten): Wahl „haul“ → Hehlergold aus dem Befehl, Vorrat des Postens als Waren ins Lager
function losKnopf(h,auf,esc){if(h!=='ueberfall'||!auf||!auf.ziel||auf.ziel.art!=='aussenposten')return '';return zweiKnoepfe('data-d="los" data-v="haul"','data-d="los" data-v=""',esc)}
function vorBefehl(v,R,W,auf,w){if(AUS||!auf||auf.wahl!=='haul'||auf.handlung!=='ueberfall'||!auf.ziel||auf.ziel.art!=='aussenposten'||!(w.bt>0))return;
 var o=(W.aussenposten||[]).filter(function(x){return x.id===auf.ziel.id})[0],P=W.preise||{};if(!o||!o.vorrat||!o.vorrat.length)return;
 var L=verteilen(o.vorrat.map(function(l){return{id:l.ware,name:huebsch(l.ware),m:l.menge,w:(l.menge|0)*(P[l.ware]||1)}}),w.bt|0);
 delete w.bt;var SB=root.AT3SPIEL&&root.AT3SPIEL.sabotage;if(SB&&SB.h==='ueberfall')SB.bt=0;if(typeof R.satz==='string')R.satz=R.satz.replace(/ A fence pays \d+ gold[^.]*\./,' '+t('lager.satz'));(R.folgen||[]).forEach(function(f){if(f.art==='gold'&&f.beute){f.art='lager';f.text=t('lager.folge',{ladung:lotsText(L)})}});
 var q=w.q;Promise.resolve().then(function(){einlagern(q,L)})}

// Ansicht im Ludus: Lagerhaus (nur ansehen) oder Marktstand (verkaufen), in der Karte von tippen.js
function kartEl(){return D&&D.querySelector('#ludus4 .l4karte')}
var MODUS='lager',WARTE=null,KLICK=false,MELD='';
function zeige(modus){if(modus==='stand'&&!AUS&&root.L4STAENDE&&L4STAENDE.ansicht('arms'))return true;      // MV4: jeder Stand hat seine eigene Ansicht (ludus/staende.js)
 var e=kartEl(),K=kern();if(!e||!K||!K.lagerDaten||AUS)return false;MODUS=modus==='stand'?'stand':'lager';MELD='';stat.ansicht++;klickAn(e);
 e.innerHTML='<button class="l4zu" aria-label="Close">×</button><p class="leise">'+ESC(t('laedt'))+'</p>';e.hidden=false;
 K.lagerDaten().then(function(d){malen(d)},function(){malen(null)});return true}
function malen(d){var e=kartEl();if(!e)return;var st=MODUS==='stand',h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(t(st?'stand.titel':'lager.titel'))+'</b>';
 if(!d||!d.an)h+='<p class="leise">'+ESC(t('aus'))+'</p>';
 else{h+='<p class="leise">'+ESC(t('gold',{n:d.gold}))+'</p>';if(MELD)h+='<p class="satz">'+ESC(MELD)+'</p>';
  var KD=st?root.AT3KUNDEN:null;      // WK5: zweiter Abschnitt Arms (ludus/kunden.js)
  if(!d.waren.length){if(!KD||!KD.hatWare())h+='<p class="leise">'+ESC(t(st?'stand.leer':'lager.leer'))+'</p>'}
  else{h+='<div class="lb3liste">';d.waren.forEach(function(w){var p=Math.round(w.stueck*10)/10;
    h+='<div class="lb3w"><span>'+ESC(w.m+' × '+w.name)+'</span><span class="leise">'+ESC(t('preis',{p:p,g:w.g}))+'</span>';
    if(st){var eins=Math.round(w.stueck),alle=w.g;h+='<span>';if(w.m>1&&eins>=1)h+='<button class="knopf klein" data-lag="'+ESC(w.id)+'" data-n="1"'+(WARTE?' disabled':'')+'>'+ESC(t('stand.eins',{g:eins}))+'</button> ';
     h+='<button class="knopf klein" data-lag="'+ESC(w.id)+'" data-n="'+w.m+'"'+(WARTE?' disabled':'')+'>'+ESC(t('stand.alle',{g:alle}))+'</button></span>'}
    h+='</div>'});h+='</div>'}
  if(KD)h+=KD.platz();
  if(!st)h+='<p class="leise">'+ESC(t('lager.fuss'))+'</p>'}
 if(!st&&d&&d.an&&root.L4STOCK)h=h.replace('</b>','</b><p><button class="knopf klein" data-lh8 style="min-height:44px">'+ESC(t('knopf.stockpile'))+'</button></p>');      // LH8: Gesamtübersicht der Lagerhalle
 e.innerHTML=h;e.hidden=false;e.dataset.id=st?'market-stall':'warehouse';if(KD)KD.gezeichnet();if(root.AT3SPIEL)root.AT3SPIEL.lager={modus:MODUS,waren:d&&d.waren?d.waren.length:0,gold:d?d.gold:0}}
function klickAn(e){if(KLICK)return;KLICK=true;e.addEventListener('click',function(ev){if(ev.target&&ev.target.closest&&ev.target.closest('[data-lh8]')&&root.L4STOCK){root.L4STOCK.auf({});return}var b=ev.target&&ev.target.closest?ev.target.closest('[data-lag]'):null;if(!b||b.disabled||WARTE)return;
 var K=kern();if(!K)return;var id=b.dataset.lag,n=+b.dataset.n|0;WARTE=K.befehl('lagerVerkauf',{id:id,n:n});stat.verkauf++;MELD=t('stand.verkauft');
 setTimeout(function(){WARTE=null;if(kartEl()&&kartEl().dataset.id==='market-stall')K.lagerDaten().then(malen,function(){malen(null)})},400)})}
if(D&&D.head&&!D.getElementById('lb3Css')){var cs=D.createElement('style');cs.id='lb3Css';
 cs.textContent='#ludus4 .lb3liste{max-height:34vh;overflow:auto;margin:4px 0}#ludus4 .lb3w{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;border-bottom:1px dotted var(--rand);padding:5px 2px;min-height:36px}';
 D.head.appendChild(cs)}
if(D)textLaden();

var N={MAXW:MAXW,frei:frei,gesperrt:gesperrt,meld:meld,gen:function(){return GEN},lhAus:function(v){if(v!==undefined){LH_AUS=!!v;GEN++}return LH_AUS},AUS:AUS,TAG:TAG,ARTEN:ARTEN,neu:neu,befehl:befehl,stand:stand,ausStand:ausStand,daten:daten,neueWaren:neueWaren,raubDa:raubDa,abgang:abgang,zugang:zugang,beuteRein:beuteRein,verteilen:verteilen,huebsch:huebsch,
 t:t,texte:function(j){if(j)TX=j;return TX},bereit:bereit,knoepfe:knoepfe,zweiKnoepfe:zweiKnoepfe,einlagern:einlagern,beuteVon:beuteVon,lotsText:lotsText,losKnopf:losKnopf,vorBefehl:vorBefehl,zeige:zeige,stat:stat};
if(typeof module!=='undefined'&&module.exports)module.exports=N;else root.AT3LAGER=N;
})(typeof window!=='undefined'?window:typeof self!=='undefined'?self:this);
