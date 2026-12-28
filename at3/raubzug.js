// WAS DIE DATEI TUT: Der Raubzug im Weltkern (AT3 Schritt RZ1, RAUBZUG_FAHRPLAN.md): ein Trupp von 1 bis 10 eigenen Gladiatoren zieht mit ein oder zwei Karren zu einem Betrieb draußen, wartet dort
// auf den Spieler, kämpft, lädt auf, fährt in eine Stadt oder heim. Dazu ein einzelner Späher für bis zu drei Betriebe. Nur Rechnung; Bilder und Bedienung RZ3 bis RZ8.
// Stand st: 0 niemand draußen, 1 Hinweg, 2 am Fernrohr, 3 wartet auf die Nacht, 4 kämpft, 5 lädt, 6 zur Stadt (da 1 = steht am Markt), 7 Heimweg. In 2, 4 und 5 wartet der Trupp ohne Frist.
// Befehle: rzLos {q, ziel, ids, karren:[{nr, zieher:{art:'mensch'} | {art:'ochse', ids}}], art:'raub'|'schau'}, rzWahl {q, wahl:'angriff'|'nacht'|'heim'}, rzErgebnis {q, k, sieger, einheiten, beute, wk},
//   rzLaden {q, l:[[Ware, Menge]], stuecke:[Kennung], tiere:[[Ware, Menge]], nach:'heim'|Ort}, rzMarkt {q, l:[[Ware, Menge, Gold]]} (Antwort des Marktes auf „frage“, raubmarkt.js), rzFehlt {q} (Quittung für „fehlt“).
// RZ7: Beim Aufladen nennt daten() die orte: drei offene in der Nähe mit wirklicher Fahrzeit, dazu höchstens ein gesperrter mit Grund. Wer in den letzten D.hut Tagen beraubt wurde, kauft nichts vom Karren ('robbed'),
//   gesperrte Straßen und Fehden wie bei den Fuhren ('blocked'); schließt das Tor unterwegs, dreht der Trupp dort um. W.mkt = Merkzettel, was dem Markt des beraubten Orts noch wegzunehmen ist, bis er quittiert. Notausschalter ?rz7=0.
// ziel = Datensatz aus betriebe.js ziel() mit vollem Bestand (voll ist Pflicht, die Fassung mit „?“ aus sicht() gilt nicht); beim Späher auch eine Liste von bis zu drei.
// Genau einmal: jeder Befehl gilt nur für seine Kennung q und nur in seinem Stand; danach ist der Stand ein anderer. Der Kampf hat dazu die Nummer k und steht im Buch. Abgelehntes ändert nichts.
// Nie verloren: Ware liegt im Betrieb, auf dem Karren (b.w, b.t), im Vorraum W.voll oder im Lagerhaus. Alles, was heimkommt, geht durch W.voll und liefern(); ist das Lager voll, bleibt der Rest auf dem
//   Karren, der dann belegt ist, die Leute sind frei. Waffen reisen in b.stue und gehen in die Kammer. Gold reist in b.gold. Lebende Tiere kommen nie heim: verkauft, oder sie laufen davon (b.lief).
// Vorrat: beutezug.js (z.fu.bz), dieselbe Rechnung wie MV9: voll minus Geraubtes, das noch nicht nachgewachsen ist; abgezogen erst bei rzLaden. Karren: dieselben fünf wie fuhren.js, das hier nachfragt (karre).
// Zieher sind die Gesunden des Trupps (nicht schwer verletzt), höchstens vier je Karren ohne Ochsen. Sind alle tot, bringen Leute aus der Gegend Karren und Ladung heim (verwaist).
// Spielstand z.gla.rz, erst mit dem ersten rzLos. Ohne ihn ist nichts anders. Unlesbarer Trupp: Leute und Ochsen sind daheim, lesbare Beute auch, das Spiel lädt.
// Wiederverwendet: Aufbau von nachtzug.js (NA2), Reisezeit und Kartenbild aus angriffzug.js, Buchung aus kampfanschluss.js, Waffen aus beute.js (WS3), Ochsen aus ochsenstall.js.
// Kosten: ein Blick alle 20 Ticks auf höchstens zwei Trupps, unabhängig von der Weltgröße. Zahlen in daten/raubzug.json. Notausschalter ?rz=0, ?rz1=0: niemand zieht los, wer draußen wartet, geht heim.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]rz1?=0(?![0-9])/.test(Q),AUS7=/[?&]rz7=0(?![0-9])/.test(Q);
function mod(g,f){if(root[g])return root[g];if(NODE)return require('./'+f);if(!GEH[g]&&typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function PERS(){return mod('AT3PERS','personen.js')}
function KA(){return mod('AT3Kampf','kampfanschluss.js')}
function GLA(){return mod('AT3GLAD','gladiatoren.js')}
function RS(){return mod('AT3REISEN','reisen.js')}
function AZ(){return mod('AT3ANGRIFFZUG','angriffzug.js')}
function TOB(){return mod('AT3TOTENBUCH','totenbuch.js')}
function WAF(){return mod('AT3WAFFEN','waffen.js')}
function BEU(){return mod('AT3BEUTE','beute.js')}
function BAU(){return mod('AT3BAU','bau.js')}
function FU(){return mod('AT3FUHREN','fuhren.js')}
function BZ(){return mod('AT3BEUTEZUG','beutezug.js')}
function OST(){return mod('AT3OCHSENSTALL','ochsenstall.js')}
function MR(){return mod('AT3MARKTREISE','marktreise.js')}
function LAG(){return mod('AT3LAGER','lagerhaus.js')}
function SMI(){return mod('AT3SCHMIED','schmied.js')}
function KER(){return mod('AT3KERKER','kerker.js')}      // BG2: Kerkerbuch
var STAND=1,TAG=12000,WX=614400,A_ARENA=11,A_FORT=14,M31=2147483647,MAXM=1000000,MAXG=10000000,MAXW=8,BUCH=32,MAX_GEF=60,MAX_BER=24,MAX_Q=24,MAX_MKT=8,PLATZ=-101,TRUPPE=5,EIGEN=1<<27;
var HIN=1,SCHAUT=2,NACHT=3,KAMPF=4,LAEDT=5,STADT=6,HEIMWEG=7;
var DAT=null;
function lade(){if(NODE)return require('./daten/raubzug.json');var x=new XMLHttpRequest();x.open('GET','daten/raubzug.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){return DAT||(DAT=lade())}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function name(s,n){return txt(s,n)&&s.length>0}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function streu(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);return h|0}
function um(x){return((x%WX)+WX)%WX}
function dxW(a,b){var d=b-a;return d>WX/2?d-WX:d<-WX/2?d+WX:d}
function tagVon(z){return Math.floor(z.tick/TAG)}
function istNacht(z){var u=z.tick%TAG;return u>=D().nachtAb||u<D().nachtBis?1:0}
function istG(g){return obj(g)&&typeof g.name==='string'&&obj(g.stats)}

// ── Ziel: Datensatz aus RZ0 ──
function okVorrat(L){return Array.isArray(L)&&L.every(function(e){return obj(e)&&name(e.w,40)&&ganz(e.voll,0,MAXM)&&(e.name==null||txt(e.name,60))&&(e.preis==null||typeof e.preis==='number'&&e.preis>=0&&e.preis<=1e6)})}
function okZiel(Z,neu){if(!obj(Z)||!name(Z.id,40)||!name(Z.name,60)||!ganz(Z.k,0,65535)||typeof Z.x!=='number'||!(Z.x>=0&&Z.x<WX)||typeof Z.y!=='number'||!(Z.y>=0&&Z.y<=1e9)||Z.schl!=null&&Z.schl!==schl(Z))return false;
 var W=Z.waren,T=Z.tiere==null?[]:Z.tiere,da={};if(!okVorrat(W)||!okVorrat(T)||W.length+T.length>MAXW||!W.concat(T).every(function(e){if(da[e.w])return false;return da[e.w]=true}))return false;
 return (Z.n==null||ganz(Z.n,0,99))&&(Z.stufe==null||ganz(Z.stufe,0,3))&&(neu!==true||JSON.stringify(Z).length<=6000)}      // Größe nur beim Befehl: was einmal gilt, lädt auch wieder
function schl(Z){return Z.k+'/aussenposten/'+Z.id}
function zielKopie(Z){Z=kopie(Z);Z.schl=schl(Z);Z.x=Math.floor(Z.x);Z.y=Math.floor(Z.y);if(!Z.tiere)Z.tiere=[];return Z}
// Was jetzt wirklich da liegt: {Ware: Menge}
function vorrat(z,Z){var F=BZ().fehlt(z.fu&&z.fu.bz,Z.schl,tagVon(z)),R={};Z.waren.concat(Z.tiere).forEach(function(e){R[e.w]=Math.max(0,e.voll-(F[e.w]|0))});return R}
function mitVorrat(z,Z){var V=vorrat(z,Z),K=kopie(Z);K.waren.concat(K.tiere).forEach(function(e){e.jetzt=V[e.w]});return K}
// Wert der Beute im Lagerhaus wie MV9 (Hehler, gedeckelt über den vollen Bestand)
function wert(Z,e,m){var roh=0,h=D().hehler/100;Z.waren.forEach(function(w){roh+=w.voll*(w.preis||1)*h});return Math.min(MAXG,Math.round(m*(e.preis||1)*h*(roh>D().hehlerMax?D().hehlerMax/roh:1)))}
function vonZiel(L,id){return L.filter(function(e){return e.w===id})[0]||null}

// ── Stand, Meldungen ──
function neu(){return{n:0,k:0,b:null,s:null,ber:{},raub:{},voll:null,mkt:[],qs:[],buch:{erledigt:{}},letzt:null,meld:null}}
function rz(z){return z&&z.gla&&z.gla.rz||null}
function anders(z){z.gla.rz.n++;z.gla.zaehler++}
function melde(z,art,q,grund){z.gla.rz.meld={tick:z.tick,art:art,q:q,ok:grund?0:1,grund:grund||''};anders(z)}
function karrenNeu(z){if(!z.fu)z.fu=FU().neu();z.fu.z++}      // der Karrenplatz sieht nach (fuhren.js meld)

// ── Wer ist fort? (wie nachtzug.js) ──
function weg(z,id){var W=rz(z);id=+id;return !!W&&(!!W.b&&W.b.ids.indexOf(id)>=0||!!W.s&&W.s.ids.indexOf(id)>=0)}
function lebt(z,id){var r=z.gla.per[id];return !!r&&!!r.g&&!r.g.dead&&!(r.zustand&&r.zustand.tot)}
function gesund(z,id){return lebt(z,id)&&!z.gla.per[id].ruht}
function frei(z,id){var a=z.gla,c=z.per&&PERS().finde(z.per,id),T=a.ar&&a.ar.termin;if(!c||!gesund(z,id)||c.auf===A_FORT||c.auf===A_ARENA||T&&T.ids.indexOf(id)>=0||z.smi&&SMI()&&SMI().hilft(z,id))return false;return !weg(z,id)&&!GLA().unterwegs(z,id)}
function haken(){var A=root.AT3ANGRIFFZUG||(NODE?require('./angriffzug.js'):null);if(!A||A._rz)return;var w0=A.weg,v0=A.verkehr;A._rz=1;A.weg=function(z,id){return weg(z,id)||w0(z,id)};A.verkehr=function(z,x0,w,y0,y1,tk){return v0(z,x0,w,y0,y1,tk).concat(verkehr(z,x0,w,y0,y1,tk))}}
// Befehle, die selbst nicht nachsehen (Arena, Angriff): ja = hier abgelehnt
function sperrt(z,art,w){if(art!=='arenaTermin'&&art!=='angriff'||!w.ids.some(function(id){return weg(z,id)}))return false;var a=z.gla,m={tick:z.tick,ok:0,grund:'nobody'};
 if(art==='angriff'){m.ang=1;m.q=w.q}else m.arena=1;if(!a.meld)a.meld=[];a.meld.push(m);if(a.meld.length>8)a.meld.shift();a.zaehler++;return true}
function start(z){return GLA().ludTor(z)||[z.gla.sx,z.gla.sy]}
function fortSchicken(z,ids){var P=PERS(),h=start(z);ids.forEach(function(id){var c=P.finde(z.per,id);P.los(z.per,c);c.auf=A_FORT;P.geh(z,c,h[0],h[1])})}
function freigeben(z,ids){var P=PERS();ids.forEach(function(id){var c=z.per&&P.finde(z.per,id);if(c&&c.auf===A_FORT)P.los(z.per,c);if(z.gla.per[id])z.gla.per[id].fut=tagVon(z)});z.gla.zaehler++}

// ── Wege: gerade Linie von (x0, y0) nach (x, y) zwischen den Ticks ab und an ──
function lage(t,tk){var T=Math.max(1,t.an-t.ab),e=Math.max(0,Math.min(T,tk-t.ab));return tk>=t.an?[t.x,t.y]:[um(t.x0+Math.trunc(dxW(t.x0,t.x)*e/T)),t.y0+Math.trunc((t.y-t.y0)*e/T)]}
function ort(z,k){if(!RS()||!RS().netzWeltkern(z))return null;var P=RS().netz().pkt;return k*2+1<P.length?[um(P[k*2]),P[k*2+1]]:null}
// ── RZ7: Orte, die kaufen ──
// Warum kauft Ort k nichts? '' = er kauft. robbed: in den letzten D.hut Tagen von uns beraubt (irgendein Betrieb des Orts), blocked: Straße gesperrt oder Fehde
function beraubt(z,k){var R=rz(z).raub,t=tagVon(z),r=-1;for(var s in R)if(parseInt(s,10)===k&&t-R[s]<D().hut&&(r<0||t-R[s]<r))r=t-R[s];return r}
function zuTor(z,k){if(!FU().daten()||!MR())return false;var N=MR().nah(z);return !!N&&N.k>=0&&!!MR().haelt(z,N.k,k,tagVon(z))}
function sperre(z,k){return AUS7?'':beraubt(z,k)>=0?'robbed':zuTor(z,k)?'blocked':''}
// Nächste Orte vom Betrieb aus, nächster zuerst: [{k, name, t (Ticks), grund, tage (seit dem Raub, sonst -1)}]. Gerechnet nur auf Nachfrage; ein Gang durch die Ortsliste, sonst nur Nachbarzellen
function orte(z){var b=rz(z)&&rz(z).b;if(AUS||AUS7||!b||b.st!==LAEDT)return[];var L=GLA().orteUm(z,b.x,b.y,D().ortWeite,D().ortSuche),A=z.wg&&z.wg.ans,K={},weit=FU().daten()?FU().daten().weit:24000,auf=[],zu=[];if(!L.length)return[];
 L.forEach(function(o){K[o[0]]=-1});for(var i=0;i<A.kopf[0];i++){var c=A.orte[i]&0xFFFFFF;if(K[c]===-1)K[c]=i}
 L.forEach(function(o){var k=K[o[0]],p=k>=0?ort(z,k):null,T;if(!p||(T=dauer(b,[b.x,b.y],p))>weit)return;var g=sperre(z,k);(g?zu:auf).push({k:k,name:o[4],t:T,grund:g,tage:g==='robbed'?beraubt(z,k):-1})});
 var R=auf.slice(0,D().orte).concat(zu.slice(0,auf.length?1:D().orte));return R.sort(function(a,c){return a.t-c.t||a.k-c.k})}
// zu Fuß wie beim Angriff; ein Ochse, der langsamer ist als Menschen, hält alle auf
function dauer(t,p,q){return Math.ceil(AZ().ticks(AZ().weit(p,q))*1000/(t.tf||1000))}
function ziehe(z,t,st,p,T){var L=lage(t,z.tick);if(t.fahr!=null)t.fahr+=Math.max(0,Math.min(z.tick,t.an)-t.ab);t.st=st;t.x0=L[0];t.y0=L[1];t.x=p[0];t.y=p[1];t.ab=z.tick;t.an=z.tick+(T==null?dauer(t,L,p):T)}
function rueck(z,t){ziehe(z,t,HEIMWEG,start(z),t.st===HIN&&!(t.i>0)?Math.max(20,z.tick-t.ab):null)}      // umgekehrt: so lange zurück wie bisher hin

// ── Karren ──
function ochsen(b){var L=[];b.karren.forEach(function(k){L=L.concat(k.ox)});return L}
// Einheiten je Karren: Gesunde der Reihe nach verteilt, höchstens vier je Karren ohne Ochsen
// BO13: Sir Reginald (faden.karren) zieht den ersten Karren ohne Ochsen mit, so viel wie d.esel Mann
function esel(z){return z.bq&&z.bq.faden&&z.bq.faden.karren&&!/[?&]bo(13)?=0(?![0-9])/.test(root.location&&root.location.search||'')?D().esel|0:0}
function plaetze(z,b){var d=D(),e=esel(z),n=b.ids.filter(function(id){return gesund(z,id)}).length;return b.karren.map(function(k){if(k.ox.length)return last(z,k);var m=Math.min(n,d.zieher);n-=m;if(m&&e){m+=e;e=0}return m*d.jeMann})}
function platz(z,b){return plaetze(z,b).reduce(function(a,p){return a+p},0)}
function last(z,k){var O=OST(),L=O?k.ox.filter(function(i){return O.lebt(z,i)}):[],T=L.length?O.team(z,L):null;return T?T.last:0}
function ochsenHeim(z,b){if(OST())b.karren.forEach(function(k){if(k.ox.length)OST().heim(z,k.ox,b.fahr)})}
// Für fuhren.js: Eintrag des Karrens nr, wenn er hier gebraucht wird, sonst null
function karre(z,nr){var W=rz(z),b=W&&W.b,k=b&&b.karren.filter(function(x){return x.nr===nr})[0],v=W&&W.voll;
 if(k){var ox=k.ox.length>0,ids=ox?k.ox:b.ids,O=OST();return{nr:nr,stand:2,art:'raub',ort:-1,ortName:b.ziel.name,ladung:b.w.map(function(e){return{id:e[0],name:e[3],m:e[1]}}),zieher:{art:ox?'ochse':'mensch',ids:ids.slice(),namen:ids.map(function(id){if(ox)return O?O.name(z,id):'?';var r=z.gla.per[id];return String(r&&r.g&&r.g.name||'?').slice(0,60)})},tempo:1000,
  ab:0,an:b.an,zurueck:b.st===HEIMWEG?b.an:b.an+b.weg,gold:b.gold,grund:'raid',tot:b.tote.length,voll:0,platz:-1,kenn:0,bz:null}}
 if(v&&v.w.length&&v.nr===nr)return{nr:nr,stand:4,art:'raub',ort:-1,ortName:'',ladung:v.w.map(function(e){return{id:e[0],name:e[3],m:e[1]}}),zieher:null,tempo:1000,ab:0,an:0,zurueck:0,gold:0,grund:'',tot:0,voll:1,platz:-1,kenn:0,bz:null};return null}

// ── Ablauf ──
function heim(z,b,grund){if(!b.grund)b.grund=grund;b.kampf=null;b.stk=[];b.da=0;b.frist=0;rueck(z,b);if(!b.ids.length)b.an+=D().verwaist;anders(z)}
function vorraum(W,nr){return W.voll||(W.voll={nr:nr,w:[],stk:[],gold:0})}
// Alles, was heimkommt, genau einmal: Gold in die Kasse, Waffen in die Kammer, Ware ins Lager. Was dort nicht hineinpasst, bleibt im Vorraum (auf dem Karren)
function liefern(z){var W=rz(z),v=W.voll,L=LAG(),n=v.w.length;if(v.gold){if(!z.bau&&BAU())z.bau=BAU().neu();if(z.bau){z.bau.gold+=v.gold;z.bau.zaehler=(z.bau.zaehler|0)+1;v.gold=0}}
 if(v.stk.length&&BEU()&&WAF()){var A=z.gla.ang||(z.gla.ang=AZ().neu());A.beute=(A.beute||[]).concat(BEU().einraeumen(z,v.stk,v.ort||'')).slice(-3);v.stk=[];z.gla.zaehler++}      // Bericht und Verzeichnis der Berüchtigten wie beim Angriff
 if(L)v.w=v.w.filter(function(e){var x=L.zugang(z,e[0],e[3],e[1],e[2],'ein',{art:'r',ort:v.ort||''});if(x){var b=z.lag.b||(z.lag.b={});b[e[0]]=Math.min(z.lag.w[e[0]][0],(b[e[0]]|0)+x)}return !x});
 if(!v.w.length&&!v.stk.length&&!v.gold)W.voll=null;if(!W.voll||v.w.length!==n){karrenNeu(z);anders(z)}}
function ende(z,b){if((b.boss||b.stue.length)&&KER())KER().heim(z,b,b.stue);      // BG2
 var W=rz(z),v=vorraum(W,b.karren[0].nr);if(b.ids.length)freigeben(z,b.ids);ochsenHeim(z,b);v.ort=b.ziel.name;v.w=v.w.concat(b.w);v.stk=v.stk.concat(b.stue);v.gold+=b.gold;
 W.letzt={q:b.q,schl:b.ziel.schl,k:b.ziel.k,name:b.ziel.name,grund:b.grund,sieg:b.sieg,gold:b.gold,waren:b.w.map(function(e){return[e[0],e[1]]}),verkauft:b.vk,lief:b.lief,stuecke:b.stue.length,nach:b.nach,tote:b.tote,heim:b.ids.length,wer:b.ids.map(function(i){var r=z.gla.per[i];return String(r&&r.g&&r.g.name||'?').slice(0,80)}),wert:b.w.reduce(function(n,e){return n+e[2]},0),ort:b.ort||'',tag0:Math.floor(b.los/TAG),tag:tagVon(z)};
 W.b=null;liefern(z);karrenNeu(z);anders(z)}
function berichte(z,L){var W=rz(z),t=tagVon(z),k;L.forEach(function(e){delete W.ber[e.schl];W.ber[e.schl]=e});for(k in W.ber)if(t-W.ber[k].tag>D().bericht)delete W.ber[k];var ks=Object.keys(W.ber);ks.slice(0,Math.max(0,ks.length-MAX_BER)).forEach(function(x){delete W.ber[x]})}
function gesehen(z,Z){var B=mitVorrat(z,Z);B.tag=tagVon(z);B.nacht=istNacht(z);return B}

function schritt(z){var W=rz(z);if(!W||z.tick%20)return;haken();if(W.los)aufraeumen(z,W);if(W.voll)liefern(z);if(W.s)spaeher(z,W,W.s);var b=W.b;if(!b)return;
 var L=b.ids.filter(function(id){return lebt(z,id)}),d=tagVon(z);if(L.length<b.ids.length){b.ids=L;anders(z);if(!L.length){if(b.st<STADT){heim(z,b,'dead');return}if(!b.da)b.an+=D().verwaist}}
 b.ids.forEach(function(id){z.gla.per[id].fut=d});      // wer fort ist, trainiert nicht (training.js, wie fuhren.js)
 if(b.st===HEIMWEG){if(z.tick>=b.an)ende(z,b);return}
 if(b.st===STADT){if(!b.da){if(z.tick>=b.an){if(!AUS7&&zuTor(z,b.nach)){ausStadt(z,b,'blocked');return}b.da=1;b.frist=z.tick+D().warten;anders(z)}}else if(z.tick>=b.frist)ausStadt(z,b,'no_market');return}
 if(AUS){heim(z,b,'off');return}
 if(b.st===HIN){if(z.tick<b.an)return;b.st=SCHAUT;b.nacht=istNacht(z);berichte(z,[gesehen(z,b.ziel)]);anders(z);return}
 if(b.st===SCHAUT||b.st===NACHT){var n=istNacht(z);if(n!==b.nacht){b.nacht=n;if(n)b.st=SCHAUT;anders(z)}}}
function ausStadt(z,b,grund){b.t.forEach(function(e){b.lief+=e[1]});b.t=[];heim(z,b,grund)}
function spaeher(z,W,s){var id=s.ids[0];if(!lebt(z,id)){W.s=null;anders(z);return}z.gla.per[id].fut=tagVon(z);if(AUS&&s.st===HIN){rueck(z,s);anders(z);return}if(z.tick<s.an)return;
 if(s.st===HIN){s.gesehen.push(gesehen(z,s.ziele[s.i]));s.i++;if(s.i<s.ziele.length)ziehe(z,s,HIN,[s.ziele[s.i].x,s.ziele[s.i].y]);else rueck(z,s);anders(z);return}
 freigeben(z,s.ids);berichte(z,s.gesehen);W.s=null;anders(z)}
// Nach einem unlesbaren Trupp: Wer als fort gilt, ohne irgendwo dabei zu sein, ist wieder daheim, Ochsen auch
function aufraeumen(z,W){delete W.los;freigeben(z,z.per?z.per.p.map(function(c){return c.id}).filter(function(id){return !!z.gla.per[id]&&!weg(z,id)&&!GLA().unterwegs(z,id)}):[]);
 var O=OST(),da={};if(!O||!z.ost)return;if(z.fu)z.fu.f.forEach(function(f){if(f.za)f.ids.forEach(function(i){da['w'+i]=1})});if(W.b)ochsen(W.b).forEach(function(i){da['w'+i]=1});
 for(var id in z.ost.t){var o=z.ost.t[id];if(o.k>0&&o.k!==O.SUCHE&&!da[id]){o.k=0;z.ost.q++}}if(z.fu)z.fu.z++}

// ── Befehle ──
function okIds(L,n){return Array.isArray(L)&&L.length>=1&&L.length<=n&&L.every(function(i,j){return ganz(i,1,M31)&&L.indexOf(i)===j})}
function okQ(w){return obj(w)&&name(w.q,40)}
function okKarren(L){var da={},ox={};return Array.isArray(L)&&L.length>=1&&L.length<=D().karren&&L.every(function(k){if(!obj(k)||!ganz(k.nr,1,FU().KARREN)||da[k.nr])return false;da[k.nr]=1;var Z=k.zieher;if(Z==null||obj(Z)&&Z.art==='mensch')return true;
 return obj(Z)&&Z.art==='ochse'&&okIds(Z.ids,2)&&Z.ids.every(function(i){if(ox[i])return false;return ox[i]=1})})}
function okMengen(L,n){var da={};return L==null||Array.isArray(L)&&L.length<=MAXW&&L.every(function(e){if(!Array.isArray(e)||e.length!==n||!name(e[0],40)||!ganz(e[1],0,MAXM)||n===3&&!ganz(e[2],0,MAXG)||da[e[0]])return false;return da[e[0]]=true})}
function kennungen(L){return(L||[]).map(function(s){return obj(s)?s.id:s})}
var ARTEN={
 rzLos:function(w){if(!okQ(w))return false;if(w.art==='schau'){var L=Array.isArray(w.ziel)?w.ziel:[w.ziel],da={};return okIds(w.ids,1)&&(w.karren==null||Array.isArray(w.karren)&&!w.karren.length)&&L.length>=1&&L.length<=D().ziele&&L.every(function(Z){if(!okZiel(Z,true)||da[schl(Z)])return false;return da[schl(Z)]=true})}
  return w.art==='raub'&&okIds(w.ids,D().mann)&&okZiel(w.ziel,true)&&okKarren(w.karren)},
 rzWahl:function(w){return okQ(w)&&['angriff','nacht','heim'].indexOf(w.wahl)>=0},
 rzErgebnis:function(w){return okQ(w)&&ganz(w.k,1,M31)&&ganz(w.sieger,-1,2)&&Array.isArray(w.einheiten)&&w.einheiten.length<=D().mann&&w.einheiten.every(function(e){return obj(e)&&txt(e.key,40)&&(e.g===null||istG(e.g))})&&
  (w.beute==null||!!BEU()&&BEU().ok({beute:w.beute}))&&KA().killsOk(w.wk)},
 rzLaden:function(w){return okQ(w)&&Array.isArray(w.l)&&okMengen(w.l,2)&&okMengen(w.tiere,2)&&(w.stuecke==null||Array.isArray(w.stuecke)&&w.stuecke.length<=64&&kennungen(w.stuecke).every(function(s,i,L){return name(s,60)&&L.indexOf(s)===i}))&&(w.nach==='heim'||ganz(w.nach,0,1048575))},
 rzMarkt:function(w){return okQ(w)&&Array.isArray(w.l)&&okMengen(w.l,3)},
 rzFehlt:function(w){return okQ(w)}};
function befehl(z,art,w){var a=z.gla;if(!a||!a.platz||!ARTEN[art])return;var W=a.rz;if(!W){if(art!=='rzLos')return;W=a.rz=neu()}haken();
 if(art==='rzLos'){melde(z,art,w.q,w.art==='schau'?schauen(z,W,w):losziehen(z,W,w));return}
 if(art==='rzFehlt'){var n0=W.mkt.length;W.mkt=W.mkt.filter(function(e){return e.q!==w.q});if(W.mkt.length!==n0)anders(z);return}
 var s=W.s,b=W.b;if(s&&s.q===w.q){if(art==='rzWahl'){if(w.wahl==='heim'&&s.st===HIN){rueck(z,s);melde(z,art,w.q,'')}else melde(z,art,w.q,'invalid')}return}
 if(!b||b.q!==w.q)return;
 if(art==='rzErgebnis'){if(b.st===KAMPF&&b.kampf.k===w.k)ergebnis(z,W,b,w);return}
 if(art==='rzMarkt'){if(b.st===STADT&&b.da)markt(z,b,w);return}
 melde(z,art,w.q,art==='rzWahl'?waehle(z,b,w.wahl):b.st===LAEDT?aufladen(z,W,b,w):'invalid')}
function merkeQ(W,q){W.qs.push(q);if(W.qs.length>MAX_Q)W.qs.shift()}
// Warum geht es nicht? '' = unterwegs. Erst alles prüfen, dann alles auf einmal
function losziehen(z,W,w){if(AUS)return'off';if(W.b)return'busy';if(W.qs.indexOf(w.q)>=0)return'invalid';if(!z.per||!w.ids.every(function(id){return frei(z,id)}))return'nobody';
 var F=FU().fuhren(z),O=OST(),tf=1000,g='',K=w.karren.map(function(k){return{nr:k.nr,ox:k.zieher&&k.zieher.art==='ochse'?k.zieher.ids.slice():[]}});if(K.some(function(k){return F[k.nr-1].stand!==0}))return'no_cart';
 K.forEach(function(k){if(g||!k.ox.length)return;if(!O){g='off';return}k.ox.forEach(function(i){g=g||O.frei(z,i)});if(g)return;var T=O.team(z,k.ox);if(!T)g='gone';else if(!T.tf)g='too_weak';else tf=Math.min(tf,T.tf)});if(g)return g;
 var Z=zielKopie(w.ziel),h=start(z),b={q:w.q,st:HIN,ids:w.ids.slice(),ziel:Z,karren:K,tf:tf,sd:0,los:z.tick,x0:um(h[0]),y0:h[1],x:Z.x,y:Z.y,ab:z.tick,an:0,weg:0,fahr:0,nacht:0,kampf:null,sieg:0,stk:[],w:[],t:[],stue:[],nach:-1,da:0,frist:0,gold:0,vk:[],lief:0,grund:'',tote:[]};
 b.weg=dauer(b,h,[Z.x,Z.y]);b.an=z.tick+b.weg;W.k++;b.sd=mix((z.wg?z.wg.seed>>>0:0)^mix(streu(Z.schl)^mix(W.k+0x525a)))||1;fortSchicken(z,w.ids);K.forEach(function(k){if(k.ox.length)O.los(z,k.ox,k.nr)});W.b=b;merkeQ(W,w.q);karrenNeu(z);return''}
function schauen(z,W,w){if(AUS)return'off';if(W.s)return'busy';if(W.qs.indexOf(w.q)>=0)return'invalid';if(!z.per||!frei(z,w.ids[0]))return'nobody';
 var L=(Array.isArray(w.ziel)?w.ziel:[w.ziel]).map(zielKopie),h=start(z),s={q:w.q,st:HIN,ids:w.ids.slice(),ziele:L,i:0,gesehen:[],los:z.tick,x0:um(h[0]),y0:h[1],x:L[0].x,y:L[0].y,ab:z.tick,an:z.tick+dauer({},h,[L[0].x,L[0].y])};fortSchicken(z,w.ids);W.s=s;merkeQ(W,w.q);return''}
function waehle(z,b,wahl){if(b.st===KAMPF)return'fight';if(b.st===LAEDT)return'load_first';if(b.st>=STADT)return'going_home';
 if(wahl==='heim'){heim(z,b,b.st===HIN?'recalled':'left');return''}if(b.st===HIN)return'not_there';if(AUS)return'off';
 if(wahl==='nacht'){if(b.nacht)return'night';if(b.st===NACHT)return'invalid';b.st=NACHT;return''}
 b.st=KAMPF;b.kampf={k:rz(z).k,seed:b.sd,nacht:b.nacht};return''}

// ── Ergebnis: genau einmal (Stand 4, Nummer, Buch) ──
function ergebnis(z,W,b,w){var a=z.gla,P=PERS(),k={},id='rz'+b.kampf.k,kampf='Raid on '+b.ziel.name,sieg=w.sieger===0;b.ids.forEach(function(i){var p=a.per[i];if(p&&p.g&&p.g.id!=null)k[String(p.g.id)]=p});
 var E=w.einheiten.filter(function(e){return k[e.key]}).map(function(e){return{key:e.key,g:e.g,tot:!!e.tot,unten:!!e.unten,leben:+e.leben||0,verletzt:!!e.verletzt,schwer:!!e.schwer,verletzungen:Array.isArray(e.verletzungen)?e.verletzungen:[],ursache:txt(e.ursache,120)?e.ursache:'',toeter:e.toeter,waffe:e.waffe}});
 if(!KA().zurueckschreiben(W.buch,{id:id,ch:{z:z,art:'ueberfall',sg:w.sieger,w:w.einheiten,tag:tagVon(z),kampf:kampf,skulls:0,sieg:sieg}},{auftrag:id,sieger:w.sieger,zeit:0,einheiten:E},k))return;
 var ks=Object.keys(W.buch.erledigt);if(ks.length>BUCH)ks.slice(0,ks.length-BUCH).forEach(function(x){delete W.buch.erledigt[x]});
 if(WAF()&&w.wk)WAF().ausErgebnis(z,b.ids,w,{ort:b.ziel.name});      // Kills und Träger je Waffe, vor dem Streichen der Toten
 var da={};E.forEach(function(e){da[e.key]=e});
 b.ids.slice().forEach(function(i){var p=a.per[i],e=p&&p.g&&da[String(p.g.id)];if(!e)return;p.gv=(p.gv|0)+1;
  if(e.tot||p.g.dead){p.g.dead=true;var nm=String(p.g.name||'?').slice(0,80),r=a.ar;if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:i,e:e,ursache:e.ursache,ort:b.ziel.name,kampf:kampf});
   if(P.finde(z.per,i))P.weg(z,i);delete a.per[i];b.tote.push(nm);if(r&&r.gef){r.gef.push({name:nm,ursache:e.ursache,tag:tagVon(z),kampf:kampf,skulls:0});if(r.gef.length>MAX_GEF)r.gef.shift()}return}
  if(!e.g)return;var hp=Math.round(e.leben);p.hp=hp>=0&&hp<=100?hp:100;p.ruht=e.schwer?1:0});
 b.ids=b.ids.filter(function(i){return lebt(z,i)});b.kampf=null;b.sieg=sieg?1:0;
 if(!b.ids.length){heim(z,b,'dead');return}if(!sieg){heim(z,b,'beaten');return}
 if(w.boss&&KER())KER().nimm(z,b,w,b.ziel.name);      // BG2: der besiegte Berüchtigte geht gefesselt mit (b.boss)
 var t=tagVon(z);W.raub[b.ziel.schl]=t;for(var s in W.raub)if(t-W.raub[s]>D().hut)delete W.raub[s];
 b.st=LAEDT;b.stk=w.beute&&WAF()&&!WAF().AUS&&BEU()&&!BEU().AUS?kopie(w.beute):[];anders(z)}

// ── Aufladen: geprüft gegen echten Bestand und Platz, alles oder nichts ──
function aufladen(z,W,b,w){var Z=b.ziel,V=vorrat(z,Z),l=w.l.filter(function(e){return e[1]>0}),t=(w.tiere||[]).filter(function(e){return e[1]>0}),S=kennungen(w.stuecke),g=S.length,ok=true,p=null;
 l.forEach(function(e){if(!vonZiel(Z.waren,e[0])||e[1]>V[e[0]])ok=false;g+=e[1]});t.forEach(function(e){if(!vonZiel(Z.tiere,e[0])||e[1]>V[e[0]])ok=false;g+=e[1]*D().tier});
 if(!ok||!S.every(function(s){return b.stk.some(function(x){return x.id===s})}))return'not_there';if(g>platz(z,b))return'too_heavy';if(t.length&&w.nach==='heim')return'sell_animals';if(w.nach!=='heim'&&!(p=ort(z,w.nach)))return'no_town';
 var zu=p?sperre(z,w.nach):'';if(zu)return zu;
 var N=function(L,e){var x=vonZiel(L,e[0]);return[e[0],e[1],wert(Z,x,e[1]),String(x.name||LAG()&&LAG().huebsch(e[0])||e[0]).slice(0,40)]};b.w=l.map(function(e){return N(Z.waren,e)});b.t=t.map(function(e){return N(Z.tiere,e)});
 b.stue=b.stk.filter(function(x){return S.indexOf(x.id)>=0});b.stk=[];if(l.length||t.length){if(!z.fu)z.fu=FU().neu();BZ().buchen(z.fu,{art:'aussenposten',k:Z.k,id:Z.id,name:Z.name},l.concat(t),z.tick,b.karren[0].nr);
  if(!AUS7){W.mkt.push({q:b.q,ort:Z.k,l:kopie(l.concat(t))});if(W.mkt.length>MAX_MKT)W.mkt.shift()}}
 if(p&&(l.length||t.length)){b.ort=String((orte(z).filter(function(o){return o.k===w.nach})[0]||{}).name||'').slice(0,80);b.nach=w.nach;ziehe(z,b,STADT,p);if(!b.ids.length)b.an+=D().verwaist}else heim(z,b,g?'loaded':'empty');karrenNeu(z);return''}

// ── Am Markt: l = wirklich verkauft (RZ7). Gilt einmal, der Rest fährt mit heim, Tiere laufen davon ──
function markt(z,b,w){w.l.forEach(function(e){[b.w,b.t].forEach(function(L){L.forEach(function(x){if(x[0]!==e[0]||!e[1])return;var m=Math.min(x[1],e[1]),g=m===e[1]?e[2]:Math.floor(e[2]*m/e[1]);x[2]-=m===x[1]?x[2]:Math.round(x[2]*m/x[1]);x[1]-=m;b.gold+=g;b.vk.push([e[0],m,g])})})});
 b.w=b.w.filter(function(x){return x[1]>0});b.t=b.t.filter(function(x){return x[1]>0});ausStadt(z,b,'sold')}

// ── Auf der Karte (angriffzug.js verkehr, Format von verkehr.js): Platz −101 Trupp, −102 Späher ──
function verkehr(z,x0,w,y0,y1,tk){var W=rz(z),R=[];if(W)[W.b,W.s].forEach(function(t,j){if(!t)return;var L=lage(t,tk),dx=L[0]-x0;if(dx<0)dx+=WX;if(dx>w||L[1]<y0||L[1]>y1)return;var T=Math.max(1,t.an-t.ab),geht=tk<t.an;
  R.push(PLATZ-j,AZ().kenn(t.q),L[0],L[1],geht?Math.trunc(dxW(t.x0,t.x)*1000/T):0,geht?Math.trunc((t.y-t.y0)*1000/T):0,geht?t.an-tk:0,4|(Math.max(1,t.ids.length)<<8)|(t.st===HEIMWEG?64:0)|(TRUPPE<<24)|EIGEN,t.an)});return R}

// ── Auskunft ──
// kurz: Meldung bei jeder Änderung (Ereignis at3:raubzug), null = noch nie ein Raubzug. ziel.waren[].jetzt = was jetzt da liegt, platz = Einheiten auf alle Karren, stuecke = Waffen am Boden
function kurz(z){var W=rz(z);if(!W)return null;var b=W.b,t=tagVon(z),R={n:W.n,st:b?b.st:0,ziel:null,ids:[],karren:[],an:0,kampf:null,platz:0,berichte:[],raub:W.raub,spaeher:W.s,voll:W.voll,letzt:W.letzt,meld:W.meld,fehlt:W.mkt};
 for(var k in W.ber)if(t-W.ber[k].tag<=D().bericht)R.berichte.push(W.ber[k]);
 if(b){['q','ids','ab','an','x0','y0','x','y','weg','los','nacht','kampf','nach','da','frist','gold','lief','grund','tote'].forEach(function(f){R[f]=b[f]});R.ziel=mitVorrat(z,b.ziel);R.platz=platz(z,b);R.stuecke=b.stk;R.ladung={waren:b.w,tiere:b.t,stuecke:b.stue};
  var PL=plaetze(z,b);R.karren=b.karren.map(function(x,i){return{nr:x.nr,zieher:x.ox.length?{art:'ochse',ids:x.ox}:{art:'mensch'},platz:PL[i]}});
  R.frage=b.st===STADT&&b.da?{q:b.q,ort:b.nach,l:b.w.concat(b.t).map(function(e){return[e[0],e[1]]})}:null}return kopie(R)}
// Frage „raubzug“: wie oben, vor Ort dazu die 1.0-Daten der Leute
// RZ8: Leute auch am Fernrohr und beim Aufladen; {stueck:1} dazu das Kartenstück des Betriebs (fangplatz.js lesen)
function stueck(z,Z){var w=z.wg,G=mod('AT3WG','weltgen.js'),cx=Z.x>>6,cy=Z.y>>6,p=w&&w.stuecke&&w.stuecke.get(cx*8192+cy);if(!p&&G&&w&&w.ans&&w.ans.E&&w.ans.bio)try{p=G.stueck(w.seed>>>0,w.ans,cx,cy)}catch(e){}return p?new Uint8Array(p.subarray(0,16384)):null}
function daten(z,o){var R=kurz(z);if(R&&R.st===LAEDT)R.orte=orte(z);if(R&&o&&o.stueck&&R.st>=SCHAUT&&R.st<=LAEDT)R.stueck=stueck(z,R.ziel);if(R&&R.st>=SCHAUT&&R.st<=LAEDT)R.kader=R.ids.map(function(id){var p=z.gla.per[id];return p&&p.g?kopie({pid:id,gv:p.gv|0,g:p.g,her:p.her,geb:p.geb,hp:p.hp==null?100:p.hp,ruht:p.ruht?1:0}):null}).filter(Boolean);return R}

// ── Fingerabdruck und Spielstand ──
function nichts(W){return !W||!W.k&&!W.b&&!W.s&&!W.voll&&!W.los&&!W.qs.length}      // nur Absagen: nichts zu speichern, Fingerabdruck wie ohne
function abdruck(W,f){if(nichts(W))return;f(-7871);f(streu(JSON.stringify(stand(W))))}
function stand(W){if(nichts(W))return null;var r=kopie({format:STAND,n:W.n,k:W.k,b:W.b,s:W.s,ber:W.ber,raub:W.raub,voll:W.voll,qs:W.qs,buch:W.buch,letzt:W.letzt});if(W.los)r.los=1;if(W.mkt.length)r.mkt=kopie(W.mkt);return r}
function okW(e){return Array.isArray(e)&&e.length===4&&name(e[0],40)&&ganz(e[1],1,MAXM)&&ganz(e[2],0,MAXG)&&name(e[3],40)}
function okMkt(e){return okQ(e)&&ganz(e.ort,0,65535)&&Array.isArray(e.l)&&e.l.length>0&&okMengen(e.l,2)}
function okStk(s){return !!BEU()&&BEU().ok({beute:[s]})}
function okWeg(t){return ['x','x0'].every(function(k){return ganz(t[k],0,WX-1)})&&['y','y0','ab','an','los'].every(function(k){return ganz(t[k],0,M31)})}
function okTrupp(b){return obj(b)&&okQ(b)&&ganz(b.st,HIN,HEIMWEG)&&okWeg(b)&&okZiel(b.ziel)&&Array.isArray(b.ziel.tiere)&&!!b.ziel.schl&&Array.isArray(b.ids)&&(!b.ids.length&&b.st>=STADT||okIds(b.ids,D().mann))&&
 Array.isArray(b.karren)&&b.karren.length>=1&&b.karren.length<=D().karren&&b.karren.every(function(k){return obj(k)&&ganz(k.nr,1,FU().KARREN)&&Array.isArray(k.ox)&&(!k.ox.length||okIds(k.ox,2))})&&ganz(b.tf,1,1000)&&ganz(b.sd,1,4294967295)&&ganz(b.nach,-1,1048575)&&
 ['weg','fahr','frist','lief','gold'].every(function(k){return ganz(b[k],0,M31)})&&['nacht','sieg','da'].every(function(k){return b[k]===0||b[k]===1})&&(b.st===KAMPF?obj(b.kampf)&&ganz(b.kampf.k,1,M31)&&ganz(b.kampf.seed,1,4294967295)&&ganz(b.kampf.nacht,0,1):b.kampf===null)&&
 [b.w,b.t].every(function(L){return Array.isArray(L)&&L.every(okW)})&&[b.stk,b.stue].every(function(L){return Array.isArray(L)&&L.every(okStk)})&&Array.isArray(b.vk)&&txt(b.grund,20)&&Array.isArray(b.tote)&&b.tote.every(function(s){return txt(s,80)})}
function okSpaeher(s){return obj(s)&&okQ(s)&&(s.st===HIN||s.st===HEIMWEG)&&okWeg(s)&&okIds(s.ids,1)&&Array.isArray(s.ziele)&&s.ziele.length>=1&&s.ziele.length<=D().ziele&&s.ziele.every(function(Z){return okZiel(Z)})&&ganz(s.i,0,s.ziele.length)&&(s.st===HEIMWEG||s.i<s.ziele.length)&&Array.isArray(s.gesehen)&&s.gesehen.every(okBericht)}
function okBericht(e){return okZiel(e)&&!!e.schl&&ganz(e.tag,0,M31)}
// Was von Ware, Waffen und Gold lesbar ist
function rette(W,v,nr){if(!obj(v))return;var w=Array.isArray(v.w)?v.w.filter(okW):[],s=(Array.isArray(v.stk)?v.stk:[]).filter(okStk),g=ganz(v.gold,0,M31)?v.gold:0;if(!w.length&&!s.length&&!g)return;var R=vorraum(W,nr);R.w=R.w.concat(kopie(w));R.stk=R.stk.concat(kopie(s));R.gold+=g;if(txt(v.ort,60))R.ort=v.ort}
// Nie ein Grund, das Spiel nicht zu laden
function ausStand(d){if(d==null)return null;var W=neu(),k;if(!obj(d)){W.los=1;return W}
 var ok=d.format===STAND&&obj(d.buch)&&obj(d.buch.erledigt);W.n=ganz(d.n,0,M31)?d.n:0;W.k=ganz(d.k,0,M31)?d.k:0;if(ok)W.buch.erledigt=kopie(d.buch.erledigt);if(Array.isArray(d.qs))W.qs=d.qs.filter(function(q){return name(q,40)}).slice(-MAX_Q);
 if(obj(d.voll))rette(W,d.voll,ganz(d.voll.nr,1,FU().KARREN)?d.voll.nr:1);
 if(d.b!=null){if(ok&&okTrupp(d.b))W.b=kopie(d.b);else{W.los=1;if(obj(d.b))rette(W,{w:d.b.w,stk:d.b.stue,gold:d.b.gold},1)}}
 if(d.s!=null){if(ok&&okSpaeher(d.s))W.s=kopie(d.s);else W.los=1}if(!ok||d.los)W.los=1;
 if(obj(d.ber))for(k in d.ber)if(okBericht(d.ber[k])&&d.ber[k].schl===k)W.ber[k]=kopie(d.ber[k]);if(obj(d.raub))for(k in d.raub)if(ganz(d.raub[k],0,M31))W.raub[k]=d.raub[k];if(obj(d.letzt)&&txt(d.letzt.q,40))W.letzt=kopie(d.letzt);if(Array.isArray(d.mkt))W.mkt=kopie(d.mkt.filter(okMkt).slice(-MAX_MKT));return W}

haken();
var API={get AUS(){return AUS},schalter:function(v){AUS=!!v},schalter7:function(v){AUS7=!!v},orte:orte,STAND:STAND,ARTEN:ARTEN,D:D,neu:neu,befehl:befehl,schritt:schritt,weg:weg,frei:frei,sperrt:sperrt,karre:karre,platz:platz,lage:lage,verkehr:verkehr,kurz:kurz,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand};
if(NODE)module.exports=API;else root.AT3RAUBZUG=API;
})(typeof self!=='undefined'?self:this);
