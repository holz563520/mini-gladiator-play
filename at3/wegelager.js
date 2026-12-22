// WAS DIE DATEI TUT: Die Bande an der Straße im Weltkern (AT3 Schritt WL3, WEGELAGERER_FAHRPLAN.md): 1 bis 10 eigene Gladiatoren gehen an eine Straße, liegen auf der Lauer, melden
// jeden, der vorbeikommt, buchen den Kampf genau einmal, legen die Beute ins Versteck, ziehen um oder gehen heim. Nur Rechnung; Karte WL6, Kampf WL7, Fenster WL8, Lagerhaus WL9.
// Wer vorbeikommt, sagt wegposten.js (WL0), wer das genau ist wegbeute.js (WL2), den Alarm rechnet wegalarm.js (WL4, Stand in al). Fehlt eine davon, geht es ohne sie ehrlich nicht
// weiter (Absage not_ready) oder ohne Alarm. Niemand wird erfunden: Jeder Fund ist eine echte Reise aus reisen.js.
// Stand der Bande st: 1 Hinweg, 2 lauert, 3 jemand kommt (wartet auf wlWahl), 4 kämpft, 5 zieht um, 6 Heimweg. Mit dem Angriff ist die Reise von der Karte weg (samt Begleitschutz),
// die Gruppe steht solange in kampf.gruppe. So kann sie nicht zugleich ankommen und überfallen sein, und der Kampf überlebt das Laden. Kampfnummer k läuft über alle Banden durch.
// Beute liegt immer an genau einer Stelle: b.v (Versteck, zieht mit um), tr[].v (Träger) oder depot (daheim am Tor). Von dort räumt wegheim.js (WL9) sie im selben Tick ein; was keinen Platz hat, bleibt liegen.
// Spielstand z.gla.wl, erst mit dem ersten wlLos. Ohne ihn ist nichts anders. Kaputter Stand: Die Bande fällt weg, ihre Leute sind wieder daheim, das Spiel lädt.
// Wer dabei ist, ist fort (personen.js A_FORT) wie beim Angriff; alle Stellen, die angriffzug.js weg() fragen, erfahren es über den Haken (wie suchtrupp.js).
// Kosten: ein Blick alle 20 Ticks, Vorbeikommende alle 200 Ticks nur für die eine Straße. Zahlen in daten/wegelager.json (Vorschläge, Regel 11).
// Notausschalter ?wl=0 oder ?wl3=0: niemand zieht los, eine Bande draußen geht mit ihrer Beute heim.
(function(root){
'use strict';
function SMH(z,id){var S=z.smi&&(root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null));return !!S&&S.hilft(z,id)}      // WS9b: wer Grom in der Schmiede hilft, ist nicht frei
var NODE=typeof module!=='undefined'&&module.exports,Q=root.location&&root.location.search||'',GEH={};
var AUS=/[?&]wl3?=0(?![0-9])/.test(Q);
function mod(g,f){if(root[g])return root[g];if(GEH[g])return null;if(NODE){try{return require('./'+f)}catch(e){if(e.code!=='MODULE_NOT_FOUND')throw e;GEH[g]=1;return null}}
 if(typeof root.importScripts==='function'){GEH[g]=1;try{root.importScripts(f+Q)}catch(e){}}return root[g]||null}
function PERS(){return mod('AT3PERS','personen.js')}
function KA(){return mod('AT3Kampf','kampfanschluss.js')}
function GLA(){return mod('AT3GLAD','gladiatoren.js')}
function RS(){return mod('AT3REISEN','reisen.js')}
function TOB(){return mod('AT3TOTENBUCH','totenbuch.js')}
function WAF(){return mod('AT3WAFFEN','waffen.js')}
function BEU(){return mod('AT3BEUTE','beute.js')}
function DWM(){return mod('AT3DWI','dealwithit.js')}
function BAU(){return mod('AT3BAU','bau.js')}
function WPO(){var m=mod('AT3WEGPOSTEN','wegposten.js');return m&&m.finde&&m.passanten?m:null}      // WL0
function WBE(){var m=mod('AT3WEGBEUTE','wegbeute.js');return m&&m.gruppe?m:null}      // WL2
function WHE(){return mod('AT3WEGHEIM','wegheim.js')}      // WL9
function WAL(){var m=mod('AT3WEGALARM','wegalarm.js');return m&&m.schritt?m:null}      // WL4
var STAND=1,TAG=12000,WX=614400,A_ARENA=11,A_FORT=14,M31=2147483647,GRUND_BIT=32,SOLD_BIT=64,BUCH=32,MAX_GEF=60,MAX_LOG=12,MAX_KOMMT=64,MAX_GRUPPE=60000;
var HIN=1,LAUERT=2,FUND=3,KAMPF=4,ZIEHT=5,HEIMWEG=6;
var BIT={wanderer:1,reiter:2,karren:4,karawane:4,soldaten:8};
var DAT=null;
function lade(){if(NODE)return require('./daten/wegelager.json');var x=new XMLHttpRequest();x.open('GET','daten/wegelager.json'+Q,false);x.send();return JSON.parse(x.responseText)}
function D(){return DAT||(DAT=lade())}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function zahl(v,a,b){return typeof v==='number'&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function obj(o){return !!o&&typeof o==='object'&&!Array.isArray(o)}
function kopie(x){return JSON.parse(JSON.stringify(x))}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function um(x){return((x%WX)+WX)%WX}
function dxW(a,b){var d=b-a;return d>WX/2?d-WX:d<-WX/2?d+WX:d}
function weit(x,y,u,v){return Math.max(Math.abs(dxW(x,u)),Math.abs(v-y))}
function tagVon(z){return Math.floor(z.tick/TAG)}
function istG(g){return obj(g)&&typeof g.name==='string'&&obj(g.stats)}

// ── Beute: waren [[Ware, Name, Menge, Wert der Menge]], gold, stuecke (beute.js), ochsen, karren ──
function leer(){return{waren:[],gold:0,stuecke:[],ochsen:[],karren:0}}
function fuenf(v){return[last(v)-v.stuecke.length,v.gold,v.stuecke.length,v.ochsen.length,v.karren]}      // WL11 fürs log: Waren, Gold, Stücke, Ochsen, Karren
function istLeer(v){return !v.waren.length&&!v.gold&&!v.stuecke.length&&!v.ochsen.length&&!v.karren}
function rein(v,u){u.waren.forEach(function(e){for(var i=0;i<v.waren.length;i++)if(v.waren[i][0]===e[0]){v.waren[i][2]+=e[2];v.waren[i][3]+=e[3];return}v.waren.push(e.slice())});
 v.gold+=u.gold;v.karren+=u.karren;v.stuecke=v.stuecke.concat(u.stuecke);v.ochsen=v.ochsen.concat(u.ochsen);return v}
function last(v){return v.waren.reduce(function(s,e){return s+e[2]},0)+v.stuecke.length}
function traglast(n,v){return n*D().jeMann+Math.min(v.karren,v.ochsen.length)*D().jeKarren}
function kurzV(v){return{waren:v.waren.map(function(e){return e.slice(0,3)}),gold:v.gold,stuecke:v.stuecke.length,ochsen:v.ochsen.length,karren:v.karren}}
function okOchse(o){return obj(o)&&Object.keys(o).length<=16&&JSON.stringify(o).length<=600}
function okWare(e){return Array.isArray(e)&&e.length===4&&txt(e[0],40)&&!!e[0]&&txt(e[1],80)&&zahl(e[2],0,1e7)&&zahl(e[3],0,1e9)}
function okBeute(u){return u==null||obj(u)&&(u.waren==null||Array.isArray(u.waren)&&u.waren.length<=64&&u.waren.every(okWare))&&(u.gold==null||zahl(u.gold,0,1e7))&&
 (u.stuecke==null||Array.isArray(u.stuecke)&&(!u.stuecke.length||!!BEU()&&BEU().ok({beute:u.stuecke})))&&(u.ochsen==null||Array.isArray(u.ochsen)&&u.ochsen.length<=16&&u.ochsen.every(okOchse))&&(u.karren==null||ganz(u.karren,0,16))}
// ganze Mengen, nichts Leeres
function sauber(u){u=u||{};return{waren:(u.waren||[]).map(function(e){return[e[0],e[1],Math.round(e[2]),e[3]]}).filter(function(e){return e[2]>0}),gold:Math.round(u.gold||0),stuecke:kopie(u.stuecke||[]),ochsen:kopie(u.ochsen||[]),karren:u.karren|0}}
// Gespeichertes Versteck: Kaputtes fällt einzeln weg; ganz unlesbar = null
function ausV(u){if(!obj(u)||!Array.isArray(u.waren)||!Array.isArray(u.stuecke)||!Array.isArray(u.ochsen))return null;var B=BEU();
 return{waren:u.waren.filter(function(e){return okWare(e)&&ganz(e[2],1,1e9)}).map(function(e){return e.slice()}),gold:ganz(u.gold,0,1e12)?u.gold:0,stuecke:B?kopie(u.stuecke.filter(function(s){return B.ok({beute:[s]})})):kopie(u.stuecke),
  ochsen:kopie(u.ochsen.filter(okOchse)),karren:ganz(u.karren,0,1e6)?u.karren:0}}
// Was ein Träger mitnimmt, wird hier aus v herausgenommen. Rückgabe {u} oder {grund}; bei einem Grund ist v unverändert. 'alles' = so viel, wie sie tragen, Wertvolles zuerst
function nehmen(v,n,was){var u=leer(),r;
 if(was==='alles'){var k=Math.min(v.karren,v.ochsen.length),platz=n*D().jeMann+k*D().jeKarren;u.gold=v.gold;u.ochsen=v.ochsen.slice();u.karren=k;u.stuecke=v.stuecke.slice(0,platz);platz-=u.stuecke.length;
  v.waren.slice().sort(function(a,b){return b[3]/b[2]-a[3]/a[2]||(a[0]<b[0]?-1:1)}).forEach(function(e){var m=Math.min(platz,e[2]);if(m>0){u.waren.push([e[0],e[1],m,0]);platz-=m}})}
 else{was=was||{};var W={};v.waren.forEach(function(e){W[e[0]]=e});
  if((was.waren||[]).some(function(e){return !W[e[0]]||W[e[0]][2]<e[1]})||(was.gold|0)>v.gold||(was.stuecke|0)>v.stuecke.length||(was.ochsen|0)>v.ochsen.length||(was.karren|0)>v.karren)return{grund:'missing'};
  if((was.karren|0)>(was.ochsen|0))return{grund:'no_ox'};
  u.waren=(was.waren||[]).map(function(e){return[e[0],W[e[0]][1],e[1],0]});u.gold=was.gold|0;u.stuecke=v.stuecke.slice(0,was.stuecke|0);u.ochsen=v.ochsen.slice(0,was.ochsen|0);u.karren=was.karren|0;
  if(last(u)>traglast(n,u))return{grund:'heavy'}}
 u.waren.forEach(function(e){v.waren.forEach(function(f){if(f[0]!==e[0])return;var w=e[2]===f[2]?f[3]:f[3]*e[2]/f[2];e[3]=w;f[3]-=w;f[2]-=e[2]})});v.waren=v.waren.filter(function(e){return e[2]>0});
 v.gold-=u.gold;v.karren-=u.karren;v.stuecke=v.stuecke.slice(u.stuecke.length);v.ochsen=v.ochsen.slice(u.ochsen.length);return{u:u}}

// ── Stand, Meldungen ──
function neu(){return{n:0,k:0,b:null,tr:[],depot:null,al:null,buch:{erledigt:{}},letzt:null,log:[],meld:null}}
function wl(z){return z&&z.gla&&z.gla.wl||null}
function anders(z){z.gla.wl.n++;z.gla.zaehler++}
function melde(z,art,q,grund){z.gla.wl.meld={tick:z.tick,art:art,q:q,ok:grund?0:1,grund:grund||''};anders(z)}
function notiz(z,m){var W=z.gla.wl;m.tick=z.tick;W.log.push(m);while(W.log.length>MAX_LOG)W.log.shift();anders(z)}

// ── Wer ist fort? ──
function weg(z,id){var W=wl(z);id=+id;return !!W&&(!!W.b&&W.b.ids.indexOf(id)>=0||W.tr.some(function(t){return t.ids.indexOf(id)>=0}))}
function gesund(z,id){var r=z.gla.per[id];return !!r&&!!r.g&&!r.g.dead&&!(r.zustand&&r.zustand.tot)&&!r.ruht}
function frei(z,id){var a=z.gla,c=z.per&&PERS().finde(z.per,id),T=a.ar&&a.ar.termin;if(SMH(z,id)||!c||!gesund(z,id)||c.auf===A_FORT||c.auf===A_ARENA||T&&T.ids.indexOf(id)>=0)return false;return !weg(z,id)&&!GLA().unterwegs(z,id)}
function haken(){var A=root.AT3ANGRIFFZUG||(NODE?require('./angriffzug.js'):null);if(!A||A._wl)return;var alt=A.weg;A._wl=1;A.weg=function(z,id){return weg(z,id)||alt(z,id)}}
// Befehle, die selbst nicht nachsehen (Arena, Angriff): ja = hier abgelehnt
function sperrt(z,art,w){if(art!=='arenaTermin'&&art!=='angriff'||!w.ids.some(function(id){return weg(z,id)}))return false;var a=z.gla,m={tick:z.tick,ok:0,grund:'nobody'};
 if(art==='angriff'){m.ang=1;m.q=w.q}else m.arena=1;if(!a.meld)a.meld=[];a.meld.push(m);if(a.meld.length>8)a.meld.shift();a.zaehler++;return true}
function start(z){return GLA().ludTor(z)||[z.gla.sx,z.gla.sy]}
function fortSchicken(z,ids){var P=PERS(),h=start(z);ids.forEach(function(id){var c=P.finde(z.per,id);P.los(z.per,c);c.auf=A_FORT;P.geh(z,c,h[0],h[1])})}      // zum Tor des Ludus, dann fort
function freigeben(z,ids){var P=PERS();ids.forEach(function(id){var c=z.per&&P.finde(z.per,id);if(c&&c.auf===A_FORT)P.los(z.per,c)});z.gla.zaehler++}

// ── Wege: gerade Linie von (x0, y0) nach (x, y) zwischen den Ticks ab und an ──
function ticks(d){return Math.ceil(d*D().umweg/D().tempo)}
function lage(t,tk){var T=Math.max(1,t.an-t.ab),e=Math.max(0,Math.min(T,tk-t.ab));return tk>=t.an?[t.x,t.y]:[um(t.x0+Math.trunc(dxW(t.x0,t.x)*e/T)),t.y0+Math.trunc((t.y-t.y0)*e/T)]}
function gehe(z,t,x,y,min){var L=lage(t,z.tick);t.x0=L[0];t.y0=L[1];t.x=um(x);t.y=y;t.ab=z.tick;t.an=z.tick+Math.max(min||1,ticks(weit(L[0],L[1],x,y)))}

// ── Reisen ──
function reise(z,f){var g=z.rei,S=RS();if(!g||!S||f.platz>=g.hoch||g.kenn[f.platz]!==f.kenn||!g.info[f.platz])return false;var s=S._stand(g,f.platz);return(s===S.WARTET||s===S.UNTERWEGS)&&g.an[f.platz]>z.tick}
function eigene(z,f){return !!(z.rei.info[f.platz]&RS().EK_BIT)}      // Fuhren und Einkauf des Spielers sind nie ein Ziel
// Begleitschutz (soldaten.js begleit) hat dieselbe Strecke, Art und Abfahrt wie seine Karawane: Wer eins angreift, bekommt beide. Einmal je Angriff ein Durchgang
function partner(z,i){var g=z.rei,S=RS(),sold=function(j){return(g.info[j]&SOLD_BIT)&&((g.wer[j]>>>15)&3)===2&&!(g.wer[j]&1<<18)},haendler=function(j){return(g.info[j]&GRUND_BIT)&&!(g.info[j]&S.EK_BIT)&&!(g.wer[j]&1<<18)&&[0,2].indexOf((g.wer[j]>>>15)&7)>=0};
 var f=sold(i)?haendler:haendler(i)?sold:null;if(!f)return -1;for(var j=0;j<g.hoch;j++)if(j!==i&&g.info[j]&&g.ro[j]===g.ro[i]&&g.ab[j]===g.ab[i]&&(g.info[j]&3)===(g.info[i]&3)&&S._stand(g,j)>=S.WARTET&&f(j))return j;return -1}
// Reise sauber beenden: von der Karte, aus dem Verkehr, Zahl der Einheiten stimmt weiter (reisen.js abbrechen kennt sie nicht)
function beenden(z,i){var g=z.rei,s=g.info[i]&SOLD_BIT;if(RS().abbrechen(z,i)&&s&&g.so)g.so.n=Math.max(0,g.so.n-1)}

// ── Ablauf ──
function zurLauer(z,b){b.st=LAUERT;b.fund=null;b.kampf=null;b.frist=0;b.kommt=[];b.blick=z.tick;if(b.sold)soldatenDa(z,b)}
function soldatenDa(z,b){var s=b.sold;b.sold=null;b.st=FUND;b.kommt=[];b.fund={platz:-1,kenn:s.nr,t:z.tick,klasse:'soldaten',art:'',n:s.n,rueck:0,soldaten:1};b.frist=z.tick+D().warten;notiz(z,{was:'soldiers',n:s.n})}
function blicken(z,b){var P=WPO(),L=[];if(!P||!z.rei)return[];try{L=P.passanten(z,b.e,b.f,z.tick,z.tick+D().blick)||[]}catch(e){if(root.console)console.warn('Ambush:',e)}
 return L.filter(function(p){return !!BIT[p.klasse]&&ganz(p.platz,0,M31)&&ganz(p.t,z.tick,M31)}).slice(0,MAX_KOMMT).map(function(p){return{platz:p.platz,kenn:p.kenn|0,t:p.t,klasse:p.klasse,art:String(p.art==null?'':p.art).slice(0,30),n:p.n|0,rueck:p.rueck?1:0,ri:p.ri===-1?-1:1,soldaten:0}})}
function verlust(z,b,grund){offen(z.gla.wl).forEach(function(o){if(o.q===b.q&&o.sieg)o.sieg=0});b.verloren=kurzV(b.v);b.v=leer();b.grund=grund}
function heim(z,b,grund){var h=start(z);if(grund)b.grund=grund;b.st=HEIMWEG;b.fund=null;b.kampf=null;b.kommt=[];b.sold=null;b.frist=0;gehe(z,b,h[0],h[1]);notiz(z,{was:'home',grund:b.grund})}
function fliehen(z,b){var w=fuenf(b.v);verlust(z,b,'ran');heim(z,b,'ran');z.gla.wl.log[z.gla.wl.log.length-1].weg=w}
function ende(z,b){var W=z.gla.wl;W.letzt={q:b.q,grund:b.grund,heim:b.ids.length,tote:b.tote,kaempfe:b.kaempfe,siege:b.siege,verloren:b.verloren,tag0:Math.floor(b.los/TAG),tag:tagVon(z)};W.b=null;notiz(z,{was:'end',grund:b.grund})}
function insDepot(z,W,v){if(istLeer(v))return;W.depot=rein(W.depot||leer(),v);einraeumen(z,W)}
// WL9: vom Tor an ihren Platz, gleich bei der Ankunft und für den Rest jede Spielstunde
function einraeumen(z,W){var H=W.depot&&WHE(),R=H?H.raeume(z,W):null;if(R){R.was='stored';notiz(z,R)}}
function lebende(z,ids){return ids.filter(function(id){return !!z.gla.per[id]})}

var VOR=false;
function schritt(z){var W=wl(z);if(!W)return;var b=W.b;if(z.tick%20&&!(b&&b.st===LAUERT&&b.kommt.length&&b.kommt[0].t<=z.tick))return;haken();
 if(W.los){freigeben(z,z.per?z.per.p.map(function(c){return c.id}).filter(function(id){return !weg(z,id)&&!GLA().unterwegs(z,id)}):[]);delete W.los}
 if(z.tick%20===0){
  if(b){var L=lebende(z,b.ids);if(L.length<b.ids.length){b.ids=L;anders(z)}if(!L.length&&b.st!==KAMPF){aufloesen(z,b);b=null}}
  var d=tagVon(z);(b?b.ids:[]).concat.apply(b?b.ids:[],W.tr.map(function(t){return t.ids})).forEach(function(id){var r=z.gla.per[id];if(r&&r.fut!==d)r.fut=d});      // wer fort ist, trainiert nicht (training.js, wie fuhren.js)
  if(W.depot&&z.tick%500===0)einraeumen(z,W);
  if(W.offen&&W.offen.length&&z.tick-W.offen[0].tick>OFFEN_TAGE*TAG&&W.offen[0].sieg>=0){W.offen.shift();anders(z)}
  traeger(z,W);alarm(z,W)}
 b=W.b;if(!b)return;
 if(!VOR){VOR=true;var G=AUS?null:WBE();if(G&&G.laden&&!G.AUS)G.laden().then(null,function(){})}      // WL2: Leute und Zahlen laden, solange die Bande noch läuft; der erste Fund braucht sie sofort
 if(AUS&&b.st<HEIMWEG){heim(z,b,'recalled');return}
 if(b.st===HIN||b.st===ZIEHT){if(z.tick>=b.an){notiz(z,{was:b.st===HIN?'there':'moved'});zurLauer(z,b)}else return}
 if(b.st===HEIMWEG){if(z.tick>=b.an){freigeben(z,b.ids);insDepot(z,W,b.v);ende(z,b)}return}
 if(b.st===FUND){if(b.fund.soldaten){if(z.tick>=b.frist)fliehen(z,b)}else if(!reise(z,b.fund)){notiz(z,{was:'gone',klasse:b.fund.klasse});zurLauer(z,b)}else if(z.tick>=b.frist){notiz(z,{was:'passed',klasse:b.fund.klasse});b.ruhe=z.tick+D().ruhe;zurLauer(z,b)}return}
 if(b.st===KAMPF){if(z.tick>=b.frist){var s=b.kampf.soldaten;notiz(z,{was:'scattered',klasse:b.kampf.klasse,sold:b.kampf.soldaten?1:0});kistenSieg(z.gla.wl,b.kampf.k,0);if(s)fliehen(z,b);else zurLauer(z,b)}return}
 if(b.sold){soldatenDa(z,b);return}
 if(z.tick>=b.blick&&z.tick%20===0){b.kommt=blicken(z,b);b.blick=z.tick+D().blick}
 while(b.kommt.length&&b.kommt[0].t<=z.tick){var p=b.kommt.shift();if(p.t<b.ruhe||!(BIT[p.klasse]&b.fuer)||!reise(z,p)||eigene(z,p)||!b.ids.some(function(id){return gesund(z,id)})||keinZiel(z,p))continue;
  b.st=FUND;b.fund=p;b.kommt=[];b.frist=z.tick+D().warten;notiz(z,{was:'find',klasse:p.klasse,n:p.n});return}}
// niemand mehr da: das Versteck ist verloren
function aufloesen(z,b){var w=fuenf(b.v);verlust(z,b,'dead');b.ids=[];ende(z,b);z.gla.wl.log[z.gla.wl.log.length-1].weg=w}
// Alarm (WL4): bande = null, solange niemand am Versteck ist (unterwegs, daheim); Soldaten am Versteck warten, bis ein laufender Kampf vorbei ist
function alarm(z,W){var A=WAL(),b=W.b,E;if(!W.al||!A)return;var da=!!b&&b.st>=LAUERT&&b.st<=KAMPF;
 try{E=A.schritt(z,W.al,da?{q:b.q,st:b.st,e:b.e,f:b.f,x:b.x,y:b.y,ids:b.ids.slice()}:null)||[]}catch(e){if(root.console)console.warn('Alarm:',e);return}
 E.forEach(function(e){if(!e||typeof e.was!=='string')return;if(e.was==='da'){if(da&&!b.sold&&!(b.st===FUND&&b.fund.soldaten))b.sold={nr:ganz(e.nr,0,M31)?e.nr:0,n:ganz(e.n,0,999)?e.n:0};if(da&&b.st===FUND&&!b.fund.soldaten)zurLauer(z,b)}else notiz(z,{was:'alarm',stufe:e.was.slice(0,20)})})}
// Träger: heim mit der Last, abliefern, zurück zur Bande (auch an ihren neuen Ort). Gibt es sie nicht mehr, bleiben sie daheim
function traeger(z,W){W.tr.slice().forEach(function(t){var L=lebende(z,t.ids),b=W.b,h=start(z),raus=function(){W.tr.splice(W.tr.indexOf(t),1);anders(z)};if(L.length<t.ids.length){t.ids=L;anders(z)}
 var dabei=!!b&&b.q===t.q&&b.st<HEIMWEG&&!AUS;if(!L.length){insDepot(z,W,t.v);raus();return}
 if(t.st===2&&!dabei){t.st=1;gehe(z,t,h[0],h[1]);anders(z)}
 if(z.tick<t.an)return;
 if(t.st===1){var u=t.v;t.v=leer();insDepot(z,W,u);var krank=L.filter(function(id){return !gesund(z,id)});if(!dabei)krank=L;if(krank.length)freigeben(z,krank);t.ids=L.filter(function(id){return krank.indexOf(id)<0});      // schwer Verletzte bleiben daheim
  if(!t.ids.length){raus();return}t.st=2;gehe(z,t,b.x,b.y);anders(z);return}
 if(t.x!==b.x||t.y!==b.y){gehe(z,t,b.x,b.y);anders(z);return}
 if(b.st===HIN||b.st===ZIEHT||b.st===KAMPF){t.x0=t.x;t.y0=t.y;t.an=z.tick+20;return}      // wartet am Treffpunkt
 b.ids=b.ids.concat(t.ids);raus()})}

// ── WL10: Ladung überfallener Wagen, die der Marktkern noch wegnehmen muss ──
// Der Marktkern legt die Ladung einer Reise erst am Ende ihres Abfahrtstags fest; bis dahin sind die Kisten „zugenagelt“. Je Überfall ein Eintrag {k, q, schl, da, sieg, tick}: da 0 = Ladung noch unbekannt, 1 = entschieden
// (steht in kampf.ladung oder ist schon im Versteck), im Marktkern aber vielleicht noch nicht weggenommen; sieg −1 = Kampf läuft, 0 = nichts für die Bande, 1 = gehört der Bande. weglauf.js fragt den Marktkern und schickt
// wlKisten {k, waren} (genau einmal, dann da 1), nimmt sie dort weg und meldet {k, ab:1}: Eintrag erledigt. Neu geladen geht es an genau dieser Stelle weiter
var MAX_OFFEN=40,OFFEN_TAGE=5;
function offen(W){return W.offen||(W.offen=[])}
function kistenSieg(W,k,s){offen(W).forEach(function(o){if(o.k===k)o.sieg=s})}
function kisten(z,W,w){var L=offen(W),o=L.filter(function(o){return o.k===w.k})[0];if(!o)return;if(w.ab){if(o.da){L.splice(L.indexOf(o),1);anders(z)}return}
 if(o.da||o.sieg<0||!w.waren)return;o.da=1;if(!o.sieg){anders(z);return}var v=sauber({waren:w.waren.map(function(e){return[e[0],e[1],Math.max(1,e[2]),e[3]]})}),b=W.b,n=last(v);if(b&&b.q===o.q)rein(b.v,v);else insDepot(z,W,v);
 notiz(z,{was:'crates',n:n,name:v.waren.length?v.waren.slice().sort(function(a,c){return c[3]-a[3]})[0][1]:'',daheim:b&&b.q===o.q?0:1})}
function okOffen(o){return obj(o)&&ganz(o.k,1,M31)&&txt(o.q,40)&&Array.isArray(o.schl)&&o.schl.length===7&&o.schl.every(function(v){return ganz(v,-M31,M31)})&&(o.da===0||o.da===1)&&ganz(o.sieg,-1,1)&&ganz(o.tick,0,M31)}

// ── Befehle ──
function okIds(L){return Array.isArray(L)&&L.length>=1&&L.length<=D().mann&&L.every(function(i,j){return ganz(i,1,M31)&&L.indexOf(i)===j})}
// WL10: Ladung der Karren, wie sie beim Angriff war (Marktkern „ladung“), als [[Ware, Name, Menge, Wert]]. Sie steht im selben Befehl wie der Angriff: Kein Stand kennt den Angriff ohne seine Ladung
function okLadung(L){return L==null||Array.isArray(L)&&L.length<=64&&L.every(okWare)}
function okQ(w){return obj(w)&&txt(w.q,40)&&!!w.q}
function okXY(w){return ganz(w.x,0,WX-1)&&ganz(w.y,0,M31)}
function okWas(u){return u==null||u==='alles'||obj(u)&&(u.waren==null||Array.isArray(u.waren)&&u.waren.length<=64&&u.waren.every(function(e,i){return Array.isArray(e)&&e.length===2&&txt(e[0],40)&&ganz(e[1],1,1e9)&&!u.waren.some(function(f,j){return j<i&&f[0]===e[0]})}))&&
 ['gold','stuecke','ochsen','karren'].every(function(k){return u[k]==null||ganz(u[k],0,1e9)})}
function okZeugen(s){var N=function(v){return v==null||ganz(v,0,1000)||Array.isArray(v)&&v.length<=1000};return s==null||obj(s)&&N(s.sofort)&&N(s.spaeter)&&(s.tote==null||Array.isArray(s.tote)&&s.tote.length<=64&&s.tote.every(function(e){return Array.isArray(e)&&e.length===2&&ganz(e[0],0,1048575)&&ganz(e[1],0,4194303)}))&&(s.schule==null||Array.isArray(s.schule)&&s.schule.length<=12&&s.schule.every(function(e){return Array.isArray(e)&&e.length===2&&ganz(e[0],0,1048575)&&ganz(e[1],0,4194303)}))}
var ARTEN={
 wlLos:function(w){return okQ(w)&&okXY(w)&&okIds(w.ids)&&ganz(w.fuer,1,15)},
 wlFuer:function(w){return okQ(w)&&ganz(w.fuer,1,15)},
 wlWahl:function(w){return okQ(w)&&['angriff','weiter','flucht'].indexOf(w.wahl)>=0&&okLadung(w.ladung)},
 wlErgebnis:function(w){return okQ(w)&&ganz(w.k,1,M31)&&ganz(w.sieger,-1,2)&&Array.isArray(w.einheiten)&&w.einheiten.length<=D().mann&&w.einheiten.every(function(e){return obj(e)&&txt(e.key,40)&&(e.g===null||istG(e.g))})&&okBeute(w.beute)&&okZeugen(w.zeugen)&&KA().killsOk(w.wk)},
 wlUmzug:function(w){return okQ(w)&&okXY(w)},
 wlSchicken:function(w){return okQ(w)&&okIds(w.ids)&&okWas(w.was)},
 wlHeim:function(w){return okQ(w)},
 wlKisten:function(w){return obj(w)&&ganz(w.k,1,M31)&&(w.ab===1||Array.isArray(w.waren)&&okLadung(w.waren))}};
function befehl(z,art,w){var a=z.gla;if(!a||!a.platz||!ARTEN[art])return;var W=a.wl;if(!W){if(art!=='wlLos')return;W=a.wl=neu()}haken();
 if(art==='wlLos'){melde(z,art,w.q,losziehen(z,W,w));return}
 if(art==='wlKisten'){kisten(z,W,w);return}
 var b=W.b;if(!b||b.q!==w.q)return;
 if(art==='wlErgebnis'){if(b.st===KAMPF&&b.kampf.k===w.k)ergebnis(z,W,b,w);return}
 if(art==='wlFuer'){b.fuer=w.fuer;if(b.st===FUND&&!b.fund.soldaten&&!(BIT[b.fund.klasse]&w.fuer))zurLauer(z,b);melde(z,art,w.q);return}
 if(art==='wlWahl'){if(b.st===FUND)melde(z,art,w.q,wahl(z,W,b,w.wahl,w.ladung));return}
 melde(z,art,w.q,art==='wlUmzug'?umzug(z,W,b,w):art==='wlSchicken'?schicken(z,W,b,w):heimgehen(z,b))}
// Straße unter dem Finger und ob dort gerade Soldaten wachen: {p} oder {grund}
function posten(z,W,w){var P=WPO(),A=WAL();if(!P||!RS()||!z.rei||!z.wg||!RS().netzWeltkern(z))return{grund:'not_ready'};var p=P.finde(z,w.x,w.y);if(!p||p.grund||!ganz(p.e,0,M31))return{grund:p&&p.grund||'no_road'};
 var g=W.al&&A&&A.gesperrt?A.gesperrt(z,W.al,p.e,p.x,p.y):'';return g?{grund:String(g).slice(0,40)}:{p:p}}
function losziehen(z,W,w){if(AUS)return'off';if(W.b||W.tr.length)return'busy';if(W.letzt&&W.letzt.q===w.q)return'invalid';if(!z.per||!w.ids.every(function(id){return frei(z,id)}))return'nobody';
 var o=posten(z,W,w);if(o.grund)return o.grund;var h=start(z),p=o.p;fortSchicken(z,w.ids);
 var b=W.b={q:w.q,st:HIN,e:p.e,f:p.f|0,x:h[0],y:h[1],x0:h[0],y0:h[1],ab:z.tick,an:z.tick,los:z.tick,ids:w.ids.slice(),fuer:w.fuer,ruhe:0,blick:0,frist:0,kommt:[],fund:null,kampf:null,sold:null,v:leer(),grund:'',tote:[],kaempfe:0,siege:0,verloren:null};
 gehe(z,b,p.x|0,p.y|0,D().mindestens);notiz(z,{was:'out',n:b.ids.length});return''}
// WL10: Wen wegbeute.js grundsätzlich nicht hergibt (nur Kinder, eigene Leute, schon weg), meldet die Bande gar nicht erst. 'loading' heißt nur „gleich“
function keinZiel(z,f){var B=f.soldaten?null:WBE();if(!B||!B.grund)return'';try{var g=B.grund(z,f.platz,f.kenn);return g&&g!=='loading'&&g!=='off'?g:''}catch(e){return''}}
function gruppeVon(z,W,f){try{var G=f.soldaten?WAL()&&WAL().soldaten?WAL().soldaten(z,W.al,f.kenn):null:WBE()?WBE().gruppe(z,f.platz,f.kenn):null;if(G)G=kopie(G);if(G&&f.soldaten&&WBE()&&WBE().fuelle)WBE().fuelle(z,G)/* WL10: Alter, Statur, Heimat der Soldaten */;return G}catch(e){if(root.console)console.warn('Ambush group:',e);return null}}
function wahl(z,W,b,w,ladung){var f=b.fund;
 if(w!=='angriff'){if(f.soldaten)fliehen(z,b);else{b.ruhe=z.tick+D().ruhe;zurLauer(z,b)}return''}
 if(!f.soldaten&&!reise(z,f)){zurLauer(z,b);return'gone'}
 var ids=b.ids.filter(function(id){return gesund(z,id)});if(!ids.length)return'nobody';
 var G=gruppeVon(z,W,f);if(!G||JSON.stringify(G).length>MAX_GRUPPE)return'not_ready';
 if(!f.soldaten){var j=partner(z,f.platz);beenden(z,f.platz);if(j>=0)beenden(z,j)}
 var k=++W.k;b.st=KAMPF;b.fund=null;b.frist=z.tick+D().kampf;b.kampf={k:k,platz:f.platz,kenn:f.kenn,klasse:f.klasse,soldaten:f.soldaten,seed:mix((z.wg.seed>>>0)^Math.imul(f.kenn+1,0x9e3779b1)^f.soldaten)||1,ids:ids,gruppe:G,ri:f.ri===-1?-1:1,ladung:f.soldaten||!ladung?null:kopie(ladung)};
 if(!f.soldaten&&G.wagen&&Array.isArray(G.schl)){var N={k:k,q:b.q,schl:G.schl.slice(0,7),da:ladung?1:0,sieg:-1,tick:z.tick},OF=offen(W);if(okOffen(N)){OF.push(N);while(OF.length>MAX_OFFEN)OF.shift()}}return''}
function stoert(b){return b.st===KAMPF?'fight':b.st===HEIMWEG?'going_home':b.st===FUND&&b.fund.soldaten||b.sold?'soldiers':''}
function umzug(z,W,b,w){if(AUS)return'off';var g=stoert(b);if(g)return g;if(b.st===HIN||b.st===ZIEHT)return'moving';var o=posten(z,W,w);if(o.grund)return o.grund;var p=o.p;if(p.e===b.e&&weit(b.x,b.y,p.x,p.y)<1)return'same';
 b.st=ZIEHT;b.fund=null;b.kommt=[];b.frist=0;b.ruhe=0;b.e=p.e;b.f=p.f|0;gehe(z,b,p.x|0,p.y|0,D().mindestens);return''}
function heimgehen(z,b){var g=stoert(b);if(g)return g;heim(z,b,'recalled');return''}
function schicken(z,W,b,w){if(AUS)return'off';var g=stoert(b);if(g)return g;if(b.st===HIN||b.st===ZIEHT)return'moving';if(!w.ids.every(function(id){return b.ids.indexOf(id)>=0}))return'nobody';if(w.ids.length>=b.ids.length)return'last_man';
 var r=nehmen(b.v,w.ids.length,w.was);if(r.grund)return r.grund;var h=start(z),t={q:b.q,st:1,ids:w.ids.slice(),x:b.x,y:b.y,x0:b.x,y0:b.y,ab:z.tick,an:z.tick,v:r.u};gehe(z,t,h[0],h[1]);b.ids=b.ids.filter(function(id){return w.ids.indexOf(id)<0});W.tr.push(t);return''}

// ── Ergebnis: genau einmal (Stand 4, Kampfnummer, Buch) ──
function ergebnis(z,W,b,w){var a=z.gla,P=PERS(),K=b.kampf,k={},id='wl'+K.k,name=K.soldaten?'Hideout fight':'Ambush',ort='the road',skulls=K.gruppe&&ganz(K.gruppe.skulls,0,9)?K.gruppe.skulls:0;
 K.ids.forEach(function(i){var p=a.per[i];if(p&&p.g&&p.g.id!=null)k[String(p.g.id)]=p});
 var E=w.einheiten.filter(function(e){return k[e.key]}),erg={auftrag:id,sieger:w.sieger,zeit:0,einheiten:E.map(function(e){return{key:e.key,g:e.g,tot:!!e.tot,unten:!!e.unten,leben:+e.leben||0,
  verletzt:!!e.verletzt,schwer:!!e.schwer,verletzungen:Array.isArray(e.verletzungen)?e.verletzungen:[],ursache:txt(e.ursache,120)?e.ursache:''}})};
 if(!KA().zurueckschreiben(W.buch,{id:id,ch:{z:z,art:'strasse',sg:w.sieger,gg:K.gruppe&&K.gruppe.leute,w:w.einheiten,tag:tagVon(z),kampf:name,skulls:skulls,sieg:w.sieger===0}},erg,k))return;
 var ks=Object.keys(W.buch.erledigt);if(ks.length>BUCH)ks.slice(0,ks.length-BUCH).forEach(function(x){delete W.buch.erledigt[x]});
 if(WAF()&&w.wk)WAF().ausErgebnis(z,K.ids,w,{ort:ort});      // Kills und Träger je Waffe, vor dem Streichen der Toten
 var da={},tot0=b.tote.length,BT=w.sieger===0&&w.beute?sauber(w.beute):leer(),ZT=w.zeugen||{};E.forEach(function(e){da[e.key]=e});
 K.ids.forEach(function(i){var p=a.per[i],e=p&&p.g&&da[String(p.g.id)];if(!e)return;var zs=p.zustand||{};p.gv=(p.gv|0)+1;
  if(zs.tot||p.g.dead){var nm=String(p.g.name||'?').slice(0,80),r=a.ar;if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:i,e:e,ursache:zs.ursache,ort:ort,kampf:name,skulls:skulls});
   if(P.finde(z.per,i))P.weg(z,i);delete a.per[i];b.tote.push(nm);if(r&&r.gef){r.gef.push({name:nm,ursache:String(zs.ursache||'').slice(0,120),tag:tagVon(z),kampf:name,skulls:skulls});if(r.gef.length>MAX_GEF)r.gef.shift()}return}
  var hp=Math.round(+zs.leben);p.hp=hp>=0&&hp<=100?hp:100;p.ruht=zs.schwer?1:0});
 b.ids=lebende(z,b.ids);b.kaempfe++;var sieg=w.sieger===0&&b.ids.length>0;if(sieg)b.siege++;kistenSieg(W,K.k,sieg?1:0);
 totBuchen(z,id,w.zeugen);if(sieg&&w.beute)rein(b.v,sauber(w.beute));
 var s=w.zeugen||{},A=WAL(),N=function(v){return Array.isArray(v)?v.length:v|0};if(A&&A.melde&&(N(s.sofort)+N(s.spaeter)>0||K.soldaten&&sieg)){if(!W.al)W.al=A.neu();try{A.melde(z,W.al,{e:b.e,x:b.x,y:b.y,sofort:s.sofort||0,spaeter:s.spaeter||0,gruppe:K.gruppe,sieger:sieg?0:1})}catch(e){if(root.console)console.warn('Alarm:',e)}}
 notiz(z,{was:sieg?'won':'lost',klasse:K.klasse,k:K.k,sold:K.soldaten?1:0,tote:b.tote.slice(tot0),gt:N(ZT.tote)+N(ZT.schule),beute:fuenf(sieg?BT:leer()),zu:sieg&&offen(W).some(function(o){return o.k===K.k&&!o.da})?1:0});      // WL11: für den Tagesbericht
 if(!b.ids.length){aufloesen(z,b);return}
 if(K.soldaten&&!sieg){fliehen(z,b);return}
 b.ruhe=z.tick+D().ruhe;zurLauer(z,b)}
// Tote fehlen in ihrem Ort und werden ersetzt wie nach einem Angriff (dealwithit.js, Preis 0), je Ort höchstens 12 auf einmal
function totBuchen(z,q,s){var FAR=s&&s.schule&&s.schule.length?mod('AT3FREMDARENA','fremdarena.js'):null;if(FAR&&FAR.gefallen)FAR.gefallen(z,s.schule);      // WL10: tote Gladiatoren einer Gastschule treten nie wieder an
 var X=DWM(),O={};if(!X||!s||!s.tote||!s.tote.length)return;s.tote.forEach(function(e){(O[e[0]]=O[e[0]]||[]).push(e[1])});if(!z.bau&&BAU())z.bau=BAU().neu();
 Object.keys(O).forEach(function(k){for(var i=0;i<O[k].length;i+=12){var T=O[k].slice(i,i+12);X.befehl(z,'dwi',{k:+k,h:'angreifen',a:'',q:q,ziel:{art:'gruppe',id:q},preis:0,per:[],gef:[],ein:[],ger:[],bez:[],kon:[],pat:[],tot:T,nf:T.map(function(n){return[n,-1]})},null)}})}

// ── Auskunft ──
// kurz: Meldung bei jeder Änderung. st 0 = keine Bande draußen. x0, y0, ab, x, y, an = laufende Strecke (Lage zu jeder Zeit: lage(). Nur beim Heimweg ist x, y der Ludus)
function versteck(v,n){return{waren:v.waren,gold:v.gold,stuecke:v.stuecke,ochsen:v.ochsen,karren:v.karren,last:last(v),platz:traglast(n,v)}}
function kurz(z){var W=wl(z);if(!W)return null;var b=W.b,A=WAL(),al=[];if(W.al&&A&&A.lage)try{al=A.lage(z,W.al)||[]}catch(e){}
 var R={n:W.n,st:b?b.st:0,traeger:W.tr.map(function(t){return{ids:t.ids,an:t.an,st:t.st,ab:t.ab,x0:t.x0,y0:t.y0,x:t.x,y:t.y,last:last(t.v),karren:t.v.karren,ochsen:t.v.ochsen.length}}),alarm:al,depot:W.depot,letzt:W.letzt,log:W.log,meld:W.meld,offen:W.offen||[]};
 if(b){['q','x','y','e','f','an','ab','x0','y0','ids','fuer','frist','grund','tote','kaempfe','siege'].forEach(function(k){R[k]=b[k]});R.fund=b.fund;R.kampf=b.kampf?{k:b.kampf.k,klasse:b.kampf.klasse,soldaten:b.kampf.soldaten,seed:b.kampf.seed,ids:b.kampf.ids}:null;R.versteck=versteck(b.v,b.ids.length)}
 return kopie(R)}
// Frage „wegelager“: wie oben, bei einem Fund oder Kampf dazu die Gruppe (WL2, WL4) und die 1.0-Daten der Kämpfer
// WL10: bei Kampf dazu ladung und tick (Angriff, für die Tageszeit), richtung = Laufrichtung der Opfer; o.stueck = auch das Kartenstück unter dem Versteck (fangplatz.js ueberfall)
function stueck(z,x,y){var w=z.wg,G=mod('AT3WG','weltgen.js'),cx=x>>6,cy=y>>6,p=w&&w.stuecke&&w.stuecke.get(cx*8192+cy);if(!p&&G&&w&&w.ans&&w.ans.E&&w.ans.bio)try{p=G.stueck(w.seed>>>0,w.ans,cx,cy)}catch(e){}return p?new Uint8Array(p.subarray(0,16384)):null}
function daten(z,o){var R=kurz(z);if(!R||!R.st||!R.fund&&!R.kampf)return R;var W=wl(z),b=W.b,P=WPO(),ri=(b.kampf||b.fund).ri===-1?-1:1,O=null;try{O=P&&P.ort?P.ort(z,b.e,b.f):null}catch(e){}R.richtung=O?[O.rx*ri,O.ry*ri]:null;
 if(b.kampf){R.kampf.ladung=b.kampf.ladung?kopie(b.kampf.ladung):null;R.kampf.tick=b.frist-D().kampf}if(o&&o.stueck)R.stueck=stueck(z,b.x,b.y);R.gruppe=b.kampf?kopie(b.kampf.gruppe):gruppeVon(z,W,b.fund);if(!R.gruppe&&b.fund)R.keinZiel=keinZiel(z,b.fund);
 R.kader=(b.kampf?b.kampf.ids:b.ids.filter(function(id){return gesund(z,id)})).map(function(id){var p=z.gla.per[id];return p&&p.g?kopie({pid:id,gv:p.gv|0,g:p.g,her:p.her,geb:p.geb,hp:p.hp==null?100:p.hp}):null}).filter(Boolean);return R}

// ── Fingerabdruck und Spielstand ──
// Nur eine Absage, nie eine Bande: nichts zu speichern, Fingerabdruck wie ohne
function nichts(W){return !W||!W.b&&!W.tr.length&&!W.depot&&!(W.al&&alStand(W.al))&&!W.letzt&&!W.los&&!W.k}
function abdruck(W,f){if(nichts(W))return;f(-7403);f(W.n);f(W.k);f(Object.keys(W.buch.erledigt).length);
 var T=function(s){s=String(s);var h=0x811c9dc5;for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);f(h|0)},V=function(v){if(!v){f(-1);return}v.waren.forEach(function(e){T(e[0]);f(e[2]);f(Math.round(e[3]))});f(v.gold);f(v.karren);f(v.ochsen.length);v.stuecke.forEach(function(s){T(s.id)})},
  X=function(t){f(t.st);[t.x,t.y,t.x0,t.y0,t.ab,t.an].forEach(f);t.ids.forEach(f);V(t.v)},b=W.b;f(b?1:0);
 if(b){T(b.q);X(b);[b.e,b.f,b.los,b.fuer,b.ruhe,b.blick,b.frist,b.kommt.length,b.tote.length,b.kaempfe,b.siege,b.sold?b.sold.nr+1:0].forEach(f);b.kommt.concat(b.fund||[]).forEach(function(p){f(p.platz);f(p.kenn);f(p.t);f(p.soldaten)});if(b.kampf){f(b.kampf.k);f(b.kampf.kenn);f(b.kampf.seed);b.kampf.ids.forEach(f);if(b.kampf.ladung)b.kampf.ladung.forEach(function(e){T(e[0]);f(e[2])})}}
 f(W.tr.length);W.tr.forEach(X);V(W.depot);if(W.offen&&W.offen.length)T(JSON.stringify(W.offen));var s=W.al&&alStand(W.al);if(s)T(JSON.stringify(s))}
function alStand(al){var A=WAL();return A&&A.stand?A.stand(al):al}
function stand(W){if(nichts(W))return null;var r=kopie({format:STAND,n:W.n,k:W.k,b:W.b,tr:W.tr,depot:W.depot,buch:W.buch,letzt:W.letzt,log:W.log});var s=W.al&&alStand(W.al);if(s)r.al=kopie(s);if(W.los)r.los=1;if(W.offen&&W.offen.length)r.offen=kopie(W.offen);return r}
function okStrecke(t){return ganz(t.x,0,WX-1)&&ganz(t.x0,0,WX-1)&&['y','y0','ab','an'].every(function(k){return ganz(t[k],0,M31)})}
function okLeute(L,min){return Array.isArray(L)&&L.length>=min&&L.length<=D().mann&&L.every(function(i,j){return ganz(i,1,M31)&&L.indexOf(i)===j})}
function okPass(p){return obj(p)&&ganz(p.platz,-1,M31)&&ganz(p.kenn,-M31-1,M31)&&ganz(p.t,0,M31)&&!!BIT[p.klasse]&&txt(p.art,30)&&ganz(p.n,-M31,M31)&&(p.soldaten===0||p.soldaten===1)}
function okBande(b){return obj(b)&&okQ(b)&&ganz(b.st,HIN,HEIMWEG)&&okStrecke(b)&&okLeute(b.ids,0)&&ganz(b.e,0,M31)&&['f','los','ruhe','blick','frist','kaempfe','siege'].every(function(k){return ganz(b[k],0,M31)})&&ganz(b.fuer,1,15)&&
 Array.isArray(b.kommt)&&b.kommt.length<=MAX_KOMMT&&b.kommt.every(okPass)&&(b.st===FUND?okPass(b.fund):b.fund===null)&&(b.st===KAMPF?obj(b.kampf)&&ganz(b.kampf.k,1,M31)&&okLeute(b.kampf.ids,1)&&!!BIT[b.kampf.klasse]&&obj(b.kampf.gruppe)&&ganz(b.kampf.seed,1,4294967295):b.kampf===null)&&
 (b.sold===null||obj(b.sold)&&ganz(b.sold.nr,0,M31)&&ganz(b.sold.n,0,999))&&Array.isArray(b.tote)&&b.tote.every(function(s){return txt(s,80)})&&txt(b.grund,20)&&!!ausV(b.v)}
function okTraeger(t){return okQ(t)&&(t.st===1||t.st===2)&&okStrecke(t)&&okLeute(t.ids,1)&&!!ausV(t.v)}
// Nie ein Grund, das Spiel nicht zu laden: Was unlesbar ist, fällt weg. los = beim nächsten Blick ist jeder wieder daheim, der als fort gilt, ohne irgendwo dabei zu sein
function ausStand(d){if(d==null)return null;var W=neu(),los=!obj(d)||!!d.los;if(!obj(d)){W.los=1;return W}
 var ok=d.format===STAND&&obj(d.buch)&&obj(d.buch.erledigt);W.n=ganz(d.n,0,M31)?d.n:0;W.k=ganz(d.k,0,M31)?d.k:0;if(ok)W.buch.erledigt=kopie(d.buch.erledigt);
 if(ok&&d.b!=null&&okBande(d.b)&&(!d.b.kampf||d.b.kampf.k<=W.k)){W.b=kopie(d.b);W.b.v=ausV(d.b.v);if(W.b.kampf&&!okLadung(W.b.kampf.ladung))W.b.kampf.ladung=null}else if(d.b!=null)los=true;
 (Array.isArray(d.tr)?d.tr:[]).forEach(function(t){if(ok&&W.tr.length<D().mann&&okTraeger(t)){t=kopie(t);t.v=ausV(t.v);W.tr.push(t)}else los=true});
 if(Array.isArray(d.offen))W.offen=kopie(d.offen.filter(okOffen).slice(-MAX_OFFEN));
 if(d.depot)W.depot=ausV(d.depot);if(obj(d.letzt)&&txt(d.letzt.q,40))W.letzt=kopie(d.letzt);if(Array.isArray(d.log))W.log=kopie(d.log.slice(-MAX_LOG));
 if(d.al!=null){var A=WAL(),al=null;try{al=A&&A.ausStand?A.ausStand(d.al):kopie(d.al)}catch(e){}W.al=al||null}
 if(los||!ok)W.los=1;return W}

haken();
var WLG={get AUS(){return AUS},schalter:function(v){AUS=!!v},STAND:STAND,ARTEN:ARTEN,BIT:BIT,D:D,neu:neu,befehl:befehl,schritt:schritt,weg:weg,frei:frei,sperrt:sperrt,lage:lage,kurz:kurz,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand,ticks:ticks,leer:leer,rein:rein,last:last,traglast:traglast};
if(NODE)module.exports=WLG;else root.AT3WEGELAGER=WLG;
})(typeof self!=='undefined'?self:this);
