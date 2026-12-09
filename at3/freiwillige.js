// WAS DIE DATEI TUT: Zuschauer als Teilnehmer und Freiwillige (AT3 Schritt B19 Teil A, AT3_GEBAEUDE.md 10.9). Angetrunkene Parkgäste treten selbst an: Amateur Boxing Night,
// Hero for a Day, William Tell Special, Run from the Lions (Kampfgrube fighting-pit) und Volunteer Execution (Theater park-theatre). Rechnung im Weltkern (Regel 13):
//  · Pegel: trinkt(z,gid,bude) aus parkbetrieb.js, sobald ein Gast an Beer Tent (stall-beer) oder Wine Stall (stall-wine) ein Getränk bekommt (+PEGEL_JE, sinkt 1 je SINK Ticks).
//  · Anwerber: Personal an einer dieser Buden (keine neue Bude, keine neue Grafik; das Beer Tent heißt mit Anwerber „Liquid Courage Tent“), Name aus herrscher.js NAMEN,
//    Fähigkeit Überreden (persuade 0–100). Automatik (Regel 18): ist ein Angebot an und steht seine Anlage, bekommt das erste Beer Tent (sonst der erste Wine Stall) einen
//    Anwerber; je Bude auto/aus/an. Je Sekunde spricht jeder Anwerber einen angetrunkenen Gast seiner Bude an; Chance aus Pegel, Mut, Prahlsucht, Geldgier (fest aus Seed
//    und Gast, nicht gespeichert) und Überreden, Zufall FNV-1a (wiederholbar). Ja = Warteliste des passendsten Angebots (je Angebot höchstens WART, nach WART_T Ticks nüchtern).
//  · naechster(z,a,liste) gibt der Anlage den nächsten Freiwilligen (Teil B: kampfgrube-betrieb.js, theatershow.js), ausgang(z,rec,info) rechnet ab: Todesquote (letzte
//    FENSTER Auftritte unter QUOTEN[q] %, sonst „schwer verletzt, the doctor was quick“), Lohn (Freibier + Münzen aus der Parkkasse), Ruf im Herkunftsort (crowdledger.js
//    herkunftGast), Brief vom Bürgermeister unter BRIEF_SCHWELLE, Logbuch. Guter Ruf = bis +10 % Zulauf aus dem Ort (budenbetrieb.js zulauf), schlechter bis −10 %.
//  · Spielstand z.pbt.fw (Format STAND, streng geprüft, alte Stände ohne fw laden), Fingerabdruck. Befehl fw (kern.js). Meldung kurz(z) im Feld fw der Parkmeldung.
// Kosten (Regel 14): je Sekunde fest (höchstens ANW_MAX Anwerber, MAX_PG Pegel, 5 × WART Wartende, je Anwerber ein Blick in die höchstens 1024 Gäste), nichts wächst mit der Welt.
// Gladiatorentraining aus 10.9 (Gladiator trainiert Boxen, Zielen …) ist NICHT gebaut: die Kampfgrube nutzt Wanderkämpfer, Training kommt mit B18.
// Texte nur als Schlüssel (sprache/freiwillige-en.json, Teil C). Alle Zahlen Vorschläge (Regel 11). Notausschalter ?b19=0 (aktiv() false, alles wie vorher).
(function(root){
'use strict';
var STAND=1, SEK=20, TAG=12000, M31=2147483647, MAX_GOLD=100000000;
var ANGEBOTE=['boxing','hero','tell','lions','execution'];
var ANLAGE={boxing:'fighting-pit',hero:'fighting-pit',tell:'fighting-pit',lions:'fighting-pit',execution:'park-theatre'};
var BUDEN={'stall-beer':1,'stall-wine':2};
// Vorschläge (Regel 11)
var QUOTEN=[2,8,25], FENSTER=50;                       // Todesquote in % der letzten FENSTER Auftritte: 0 mostly harmless, 1 sporting, 2 bloodbath
var PEGEL_JE=35, PEGEL_MAX=100, PEGEL_MIN=20, SINK=200; // je Getränk, höchstens, ab dann ansprechbar, Ticks je Punkt weniger (10 s)
var MAX_PG=128, PV=5;                                   // gemerkte Trinker (gid, pegel, tick, st, bude)
var WART=6, WART_T=6000;                                // Wartende je Angebot, nach 300 s nüchtern und weg
var ANW_MAX=4, PERS_MIN=30, PERS_SPANNE=61;             // Anwerber höchstens, Überreden 30–90
var CH_AB=40, CH_MIN=2, CH_MAX=85;                      // Chance % = Pegel/2 + Mut/5 + Prahl·15/100 + Gier·15/100 + Überreden·3/10 − CH_AB, begrenzt
var LOHN={boxing:2,hero:3,tell:3,lions:4,execution:5}, FREIBIER=1;      // Münzen je Angebot + Freibier (Gold aus der Parkkasse)
var RUF_ERG=[3,1,-6,-15], RUF_MIN=-100, RUF_MAX=100, RUF_RUECK=1, MAX_RUF=16;   // Ruf je Ausgang (heil, verletzt, schwer, tot), je Spieltag 1 zurück zu 0
var ZUL_TEILER=10, ZUL_MIN=90, ZUL_MAX=110;            // Zulauf % = 100 + Ruf/10
var BRIEF_SCHWELLE=-30, BRIEF_PAUSE=TAG, MAX_LOG=12, MAX_BRIEF=4, ORTE=8;
var AUS=!!(root.location&&/[?&]b19=0/.test(root.location.search||''));
var ERG_TXT=['aus.heil','aus.verletzt','aus.schwer','aus.tot'];
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function lade(glob,datei){if(root[glob])return root[glob];if(typeof module!=='undefined'&&module.exports){try{return require('./'+datei)}catch(e){return null}}
 if(typeof root.importScripts==='function'){try{root.importScripts(datei+(root.location&&root.location.search||''))}catch(e){return null}}return root[glob]||null}
function LG(){return lade('AT3LEDGER','crowdledger.js')}
function HR(){return lade('AT3HERRSCHER','herrscher.js')}
function aktiv(z){return !AUS&&!!z&&!!z.pbt&&!!z.kb}
function nulG(){return{auftritte:0,tote:0,schwer:0,lohn:0,einnahmen:0}}
function neu(){return{format:STAND,q:0,an:[1,1,1,1,1],md:{},pg:[],w:[[],[],[],[],[]],ring:[],log:[],ruf:[],brief:[],ges:nulG(),nr:1,tag:-1,hz:{}}}
function T(z){return z.pbt.fw||(z.pbt.fw=neu())}
function plus(a,b){return Math.max(0,Math.min(M31,a+b))}

// ── Eigenschaften der Gäste (fest aus Seed und Gast, nicht gespeichert) ──
function mut(z,gid){return h32(z.seed>>>0,gid,'fwM')%101}
function gier(z,gid){return h32(z.seed>>>0,gid,'fwG')%101}
function prahl(z,gid){return h32(z.seed>>>0,gid,'fwP')%101}
function pegelJetzt(t,i,tick){return Math.max(0,t.pg[i+1]-Math.floor(Math.max(0,tick-t.pg[i+2])/SINK))}
function findePg(t,gid){for(var i=0;i<t.pg.length;i+=PV)if(t.pg[i]===gid)return i;return -1}
function chance(pe,m,p,g,pers){return Math.max(CH_MIN,Math.min(CH_MAX,Math.floor(pe/2+m/5+p*15/100+g*15/100+pers*3/10)-CH_AB))}
// Name und Herkunft wie crowdledger.js herkunftGast (ohne Datei: die nächsten Orte, näher = häufiger)
function herkunft(z,gid){var O=z.gla&&z.gla.orte||[],L=LG(),r=null;if(!O.length)return null;try{r=L&&L.herkunftGast?L.herkunftGast(z,gid):null}catch(e){r=null}
 if(!r){var n=O.length,s=n*(n+1)/2,x=(h32(z.seed>>>0,gid,'her')>>>8)%s,k=0;while(x>=n-k){x-=n-k;k++}r={o:O[k],fern:0}}return r}
function name(z,n,salz,kultur){var H=HR(),N=H&&H.NAMEN;if(!N)return salz==='anw'?'Barker '+n:'Guest '+n;var K=N[(kultur>>>0)%N.length],h=h32(z.seed>>>0,n,'fwN'+salz);return K[0][h%K[0].length]+' '+K[1][(h>>>8)%K[1].length]}

// ── Pegel: ein Getränk an Beer Tent oder Wine Stall (parkbetrieb.js) ──
function trinkt(z,gid,bude){if(!aktiv(z)||!z.pbt.fw||!(gid===(gid|0)&&gid>0))return;var a=typeof bude==='number'?bude:-1,b=a>=0?z.kb.bauten[a]:null,id=b?b.id:bude;if(!BUDEN[id])return;
 var t=z.pbt.fw,i=findePg(t,gid);if(i>=0){t.pg[i+1]=Math.min(PEGEL_MAX,pegelJetzt(t,i,z.tick)+PEGEL_JE);t.pg[i+2]=z.tick;if(t.pg[i+3]===1)t.pg[i+3]=0;if(a>=0)t.pg[i+4]=a;return}
 if(t.pg.length>=MAX_PG*PV){var weg=-1;for(var j=0;j<t.pg.length;j+=PV)if(t.pg[j+3]!==2){weg=j;break}if(weg<0)return;t.pg.splice(weg,PV)}
 t.pg.push(gid,Math.min(PEGEL_MAX,PEGEL_JE),z.tick,0,a)}

// ── Anwerber: welche Buden haben einen ──
function steht(z,P,id){var B=z.kb.bauten;return P.attr.some(function(a){return B[a]&&B[a].id===id})}
function moeglich(z,P,t){for(var i=0;i<ANGEBOTE.length;i++)if(t.an[i]&&steht(z,P,ANLAGE[ANGEBOTE[i]]))return true;return false}
function buden(z,P){var B=z.kb.bauten;return(P.bud&&P.bud.trinken||[]).filter(function(a){return B[a]&&BUDEN[B[a].id]})}
function anwerber(z,P,t){var L=buden(z,P),R=[];if(!L.length||!moeglich(z,P,t))return R;var B=z.kb.bauten,auto=-1;
 for(var i=0;i<L.length;i++)if(B[L[i]].id==='stall-beer'){auto=L[i];break}if(auto<0)auto=L[0];
 L.forEach(function(a){var m=t.md[a]==null?-1:t.md[a];if(R.length<ANW_MAX&&(m===1||(m===-1&&a===auto)))R.push(a)});return R}
function anwPers(z,a){return PERS_MIN+h32(z.seed>>>0,a,'fwU')%PERS_SPANNE}
function anwName(z,a){return name(z,a,'anw',h32(z.seed>>>0,a,'fwK'))}
// Für jedes Angebot, das an ist, seine Anlage steht und Platz hat: Gewicht aus den Eigenschaften + fester Zufall
function angebotFuer(z,P,t,gid){var m=mut(z,gid),p=prahl(z,gid),g=gier(z,gid),W=[p+g/2,m+p,g+m/2,m*3/2,g*3/2],best=-1,bw=-1;
 for(var i=0;i<ANGEBOTE.length;i++){if(!t.an[i]||t.w[i].length>=WART*2||!steht(z,P,ANLAGE[ANGEBOTE[i]]))continue;var w=W[i]+h32(z.seed>>>0,gid,'fwA'+i)%30;if(w>bw){bw=w;best=i}}return best}
function imPark(z,gid){var v=z.pbt.v;for(var i=0;i<v.length;i+=7)if(v[i]===gid)return true;return false}

// ── Eine Sekunde (aus parkbetrieb.js, P = park(z)) ──
function bereit(z,P){var B=z.kb.bauten;return(P.attr.some(function(a){return B[a]&&(B[a].id==='fighting-pit'||B[a].id==='park-theatre')}))&&buden(z,P).length>0}
function schritt(z,P){if(!aktiv(z)||!P)return;var t=z.pbt.fw;if(!t){if(!bereit(z,P))return;t=T(z)}
 var d=Math.floor(z.tick/TAG),i,j;if(d!==t.tag){if(t.tag>=0)t.ruf.forEach(function(r){r[2]=r[2]>0?Math.max(0,r[2]-RUF_RUECK):Math.min(0,r[2]+RUF_RUECK)});t.tag=d;t.hz={}}
 for(i=0;i<t.w.length;i++){var W=t.w[i];while(W.length&&z.tick-W[1]>=WART_T){var k=findePg(t,W[0]);if(k>=0)t.pg[k+3]=1;W.splice(0,2)}}      // nüchtern geworden, heim
 var A=anwerber(z,P,t),seed=z.seed>>>0;
 for(j=0;j<A.length;j++){var a=A[j];for(i=0;i<t.pg.length;i+=PV){if(t.pg[i+3]!==0||t.pg[i+4]!==a)continue;var gid=t.pg[i],pe=pegelJetzt(t,i,z.tick);if(pe<PEGEL_MIN)continue;
   if(!imPark(z,gid)){t.pg[i+3]=3;continue}
   var c=chance(pe,mut(z,gid),prahl(z,gid),gier(z,gid),anwPers(z,a)),ja=h32(seed,gid,'fwJ'+a+':'+t.pg[i+2])%100<c,an=ja?angebotFuer(z,P,t,gid):-1;
   if(an>=0){t.w[an].push(gid,z.tick);t.pg[i+3]=2;t.hz[a]=(t.hz[a]|0)+1}else t.pg[i+3]=1;break}}}      // je Anwerber und Sekunde ein Gast

// ── Anlage holt den nächsten Freiwilligen ──
function naechster(z,a,liste){if(!aktiv(z)||!z.pbt.fw||!Array.isArray(liste))return null;var t=z.pbt.fw,b=z.kb.bauten[a];if(!b)return null;
 for(var n=0;n<liste.length;n++){var i=ANGEBOTE.indexOf(liste[n]);if(i<0||!t.an[i]||ANLAGE[liste[n]]!==b.id||!t.w[i].length)continue;
  var gid=t.w[i][0],k=findePg(t,gid),pe=k>=0?pegelJetzt(t,k,z.tick):0;t.w[i].splice(0,2);if(k>=0)t.pg[k+3]=3;
  var h=herkunft(z,gid),ort=h?h.o[0]|0:-1,on=h?String(h.o[4]||''):'';
  return{nr:t.nr++,gid:gid,ang:liste[n],name:name(z,gid,'g',h32(z.seed>>>0,ort,'fwK')),ort:ort,ortName:on,mut:mut(z,gid),pegel:pe,prahl:prahl(z,gid)}}return null}

// ── Quote: läßt sie gerade noch einen Tod zu? ──
function todErlaubt(z){if(!aktiv(z))return false;var t=z.pbt.fw||neu(),n=0,s=t.ring.length-(FENSTER-1);for(var i=Math.max(0,s);i<t.ring.length;i++)n+=t.ring[i];return(n+1)*100<=QUOTEN[t.q]*FENSTER}

// ── Ruf im Herkunftsort ──
function rufEintrag(t,ort,on){for(var i=0;i<t.ruf.length;i++)if(t.ruf[i][0]===ort){var r=t.ruf.splice(i,1)[0];if(on)r[1]=on;t.ruf.unshift(r);return r}
 var e=[ort,on||'',0,-1];t.ruf.unshift(e);if(t.ruf.length>MAX_RUF)t.ruf.pop();return e}
function txt(s){return typeof s==='string'&&s.length<=80&&!/[<>]/.test(s)}
function G(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}
function recOk(r){return !!r&&G(r.gid,1,M31)&&ANGEBOTE.indexOf(r.ang)>=0&&G(r.ort,-1,M31)&&txt(r.name||'')&&txt(r.ortName||'')}
// Abrechnung eines Auftritts. info = {ueberlebt, verletzt 0|1|2, geld (Zusatz: Einnahmen des Auftritts, freiwillig)}
function ausgang(z,rec,info){if(!aktiv(z)||!recOk(rec)||!info||typeof info.ueberlebt!=='boolean'||!G(info.verletzt,0,2))return null;var t=T(z),erg,text;
 if(!info.ueberlebt){if(todErlaubt(z)){erg=3;text='aus.tot'}else{erg=2;text='aus.doktor'}}else{erg=info.verletzt;text=ERG_TXT[erg]}
 // Lohn netto aus den Tageseinnahmen des Parks (erst noch nicht gutgeschriebenes Gold z.pbt.offen, dann die Kasse), so geht die Kasse im Parkbericht auf
 var lohn=LOHN[rec.ang]+FREIBIER,bau=z.bau,pb=z.pbt,of=G(pb.offen,0,M31)?pb.offen:0;lohn=Math.max(0,Math.min(lohn,of+(bau?bau.gold|0:0)));
 if(lohn){var x=Math.min(of,lohn);pb.offen=of-x;if(lohn>x){bau.gold-=lohn-x;bau.zaehler++}if(pb.heute)pb.heute.gold=Math.max(0,pb.heute.gold-lohn);if(pb.ges)pb.ges.gold=Math.max(0,pb.ges.gold-lohn)}
 t.ring.push(erg===3?1:0);if(t.ring.length>FENSTER)t.ring.shift();
 var g=t.ges;g.auftritte=plus(g.auftritte,1);if(erg===3)g.tote=plus(g.tote,1);if(erg===2)g.schwer=plus(g.schwer,1);g.lohn=plus(g.lohn,lohn);if(G(info.geld,0,1000000))g.einnahmen=plus(g.einnahmen,info.geld);
 if(rec.ort>=0){var r=rufEintrag(t,rec.ort,rec.ortName),alt=r[2];r[2]=Math.max(RUF_MIN,Math.min(RUF_MAX,r[2]+RUF_ERG[erg]));
  if(erg>=2&&r[2]<BRIEF_SCHWELLE&&(r[3]<0||z.tick-r[3]>=BRIEF_PAUSE)){r[3]=z.tick;t.brief.unshift([z.tick,r[1],erg===3?'brief.tod':'brief.schwer']);if(t.brief.length>MAX_BRIEF)t.brief.pop()}}
 t.log.unshift([z.tick,rec.ang,String(rec.name||''),String(rec.ortName||''),text==='aus.doktor'?4:erg,lohn]);      // 4 = schwer, aber vom Doktor gerettet (nur Logbuch)
if(t.log.length>MAX_LOG)t.log.pop();
 return{erg:erg,lohn:lohn,text:text}}

// ── Zulauf aus dem Herkunftsort (budenbetrieb.js) ──
function zulauf(z,ort){var t=z&&z.pbt&&z.pbt.fw;if(AUS||!t)return 100;for(var i=0;i<t.ruf.length;i++)if(t.ruf[i][0]===ort)return Math.max(ZUL_MIN,Math.min(ZUL_MAX,100+Math.trunc(t.ruf[i][2]/ZUL_TEILER)));return 100}
// Für den ganzen Park: gewichtet wie die Herkunft der Gäste (näher = häufiger), ganze Prozent
function zulaufPark(z){var t=z&&z.pbt&&z.pbt.fw,O=z&&z.gla&&z.gla.orte;if(AUS||!t||!t.ruf.length||!O||!O.length)return 100;var n=Math.min(ORTE,O.length),s=0,w=0;
 for(var i=0;i<n;i++){var g=n-i;s+=g*zulauf(z,O[i][0]);w+=g}return Math.round(s/w)}

// ── Befehl fw (kern.js): {fw:1,q} · {fw:1,ang,an} · {fw:1,bude,anw} ──
function schl(w,L){var k=Object.keys(w);return k.length===L.length&&L.every(function(x){return k.indexOf(x)>=0})}
function ok(w){if(!w||typeof w!=='object'||Array.isArray(w)||w.fw!==1)return false;
 if(schl(w,['fw','q']))return G(w.q,0,QUOTEN.length-1);
 if(schl(w,['fw','ang','an']))return ANGEBOTE.indexOf(w.ang)>=0&&G(w.an,0,1);
 if(schl(w,['fw','bude','anw']))return G(w.bude,0,4095)&&G(w.anw,-1,1);return false}
function befehl(z,w){if(!aktiv(z)||!ok(w))return false;var t=T(z);
 if(w.q!=null)t.q=w.q;else if(w.ang!=null)t.an[ANGEBOTE.indexOf(w.ang)]=w.an;else{var b=z.kb.bauten[w.bude];if(!b||!BUDEN[b.id])return false;if(w.anw===-1)delete t.md[w.bude];else t.md[w.bude]=w.anw}return true}

// ── Meldung an den Hauptkern ──
function kurz(z){var t=z&&z.pbt&&z.pbt.fw;if(!aktiv(z)||!t)return null;var P=root.AT3PARKBETRIEB||(typeof module!=='undefined'&&module.exports?require('./parkbetrieb.js'):null),Pk=P?P.park(z):null;
 var an={},wart={},i;ANGEBOTE.forEach(function(a,k){an[a]=t.an[k];wart[a]=t.w[k].length/2});
 var A=Pk?anwerber(z,Pk,t):[],bd=Pk?buden(z,Pk).map(function(a){return[a,z.kb.bauten[a].id,t.md[a]==null?-1:t.md[a],A.indexOf(a)>=0?1:0]}):[];
 var st={};ANGEBOTE.forEach(function(a){st[a]=Pk?(steht(z,Pk,ANLAGE[a])?1:0):0});
 return{q:t.q,an:an,wart:wart,steht:st,bd:bd,quote:QUOTEN[t.q],tod:todErlaubt(z)?1:0,
  anw:A.map(function(a){return[a,anwName(z,a),anwPers(z,a),t.hz[a]|0]}),
  log:t.log.slice(0,MAX_LOG).map(function(l){return l.slice()}),ruf:t.ruf.slice(0,8).map(function(r){return[r[0],r[1],r[2]]}),
  brief:t.brief.slice(0,MAX_BRIEF).map(function(b){return b.slice()}),ges:Object.assign({},t.ges)}}
function gast(z,gid){var t=z&&z.pbt&&z.pbt.fw;if(!aktiv(z)||!t)return null;var i=findePg(t,gid);if(i<0)return null;var ang=null;
 if(t.pg[i+3]===2)for(var k=0;k<t.w.length&&!ang;k++)for(var j=0;j<t.w[k].length;j+=2)if(t.w[k][j]===gid){ang=ANGEBOTE[k];break}
 return{ang:ang,pegel:pegelJetzt(t,i,z.tick),wartet:!!ang}}

// ── Spielstand (im Parkbetrieb z.pbt.fw; kaputt = verworfen, beginnt neu) ──
var GF=['auftritte','tote','schwer','lohn','einnahmen'];
function stand(t){if(!t)return null;var md=[];Object.keys(t.md).forEach(function(k){md.push(+k,t.md[k])});var hz=[];Object.keys(t.hz).forEach(function(k){hz.push(+k,t.hz[k])});
 return{format:STAND,q:t.q,an:t.an.slice(),md:md,pg:t.pg.slice(),w:t.w.map(function(x){return x.slice()}),ring:t.ring.slice(),log:t.log.map(function(l){return l.slice()}),
  ruf:t.ruf.map(function(r){return r.slice()}),brief:t.brief.map(function(b){return b.slice()}),ges:GF.map(function(f){return t.ges[f]}),nr:t.nr,tag:t.tag,hz:hz}}
function Lz(a,n,lo,hi){return Array.isArray(a)&&(n<0||a.length===n)&&a.every(function(v){return G(v,lo,hi)})}
function ausStand(d){if(!d||d.format!==STAND||!G(d.q,0,QUOTEN.length-1)||!Lz(d.an,ANGEBOTE.length,0,1)||!G(d.nr,1,M31)||!G(d.tag,-1,M31)||!Lz(d.ges,GF.length,0,M31))return null;
 if(!Lz(d.md,-1,-1,4095)||d.md.length%2||d.md.length>64||!Lz(d.hz,-1,0,M31)||d.hz.length%2||d.hz.length>64)return null;
 if(!Array.isArray(d.pg)||d.pg.length%PV||d.pg.length>MAX_PG*PV||!d.pg.every(function(v,i){var k=i%PV;return k===3?G(v,0,3):k===4?G(v,-1,4095):k===0?G(v,1,M31):G(v,0,M31)}))return null;
 if(!Array.isArray(d.w)||d.w.length!==ANGEBOTE.length||!d.w.every(function(x){return Lz(x,-1,0,M31)&&x.length%2===0&&x.length<=WART*2}))return null;
 if(!Lz(d.ring,-1,0,1)||d.ring.length>FENSTER)return null;
 if(!Array.isArray(d.log)||d.log.length>MAX_LOG||!d.log.every(function(l){return Array.isArray(l)&&l.length===6&&G(l[0],0,M31)&&ANGEBOTE.indexOf(l[1])>=0&&txt(l[2])&&txt(l[3])&&G(l[4],0,4)&&G(l[5],0,M31)}))return null;
 if(!Array.isArray(d.ruf)||d.ruf.length>MAX_RUF||!d.ruf.every(function(r){return Array.isArray(r)&&r.length===4&&G(r[0],0,M31)&&txt(r[1])&&G(r[2],RUF_MIN,RUF_MAX)&&G(r[3],-1,M31)}))return null;
 if(!Array.isArray(d.brief)||d.brief.length>MAX_BRIEF||!d.brief.every(function(b){return Array.isArray(b)&&b.length===3&&G(b[0],0,M31)&&txt(b[1])&&(b[2]==='brief.tod'||b[2]==='brief.schwer')}))return null;
 var t=neu(),i;t.q=d.q;t.an=d.an.slice();for(i=0;i<d.md.length;i+=2){if(!G(d.md[i],0,4095)||!G(d.md[i+1],0,1))return null;t.md[d.md[i]]=d.md[i+1]}for(i=0;i<d.hz.length;i+=2)t.hz[d.hz[i]]=d.hz[i+1];
 t.pg=d.pg.slice();t.w=d.w.map(function(x){return x.slice()});t.ring=d.ring.slice();t.log=d.log.map(function(l){return l.slice()});t.ruf=d.ruf.map(function(r){return r.slice()});
 t.brief=d.brief.map(function(b){return b.slice()});GF.forEach(function(f,k){t.ges[f]=d.ges[k]});t.nr=d.nr;t.tag=d.tag;return t}
function abdruck(t,f){if(!t)return;f(-3101);f(t.q);f(t.an.join('')|0);f(t.nr);f(t.tag);GF.forEach(function(k){f(t.ges[k])});var s=0;t.ring.forEach(function(v){s+=v});f(t.ring.length);f(s);
 f(t.pg.length);for(var i=0;i<t.pg.length;i++)f(t.pg[i]);t.w.forEach(function(x){f(x.length);x.forEach(f)});t.ruf.forEach(function(r){f(r[0]);f(r[2])});
 Object.keys(t.md).forEach(function(k){f(+k);f(t.md[k])})}

var FW={STAND:STAND,ANGEBOTE:ANGEBOTE,ANLAGE:ANLAGE,QUOTEN:QUOTEN,FENSTER:FENSTER,BUDEN:BUDEN,PEGEL_JE:PEGEL_JE,PEGEL_MAX:PEGEL_MAX,PEGEL_MIN:PEGEL_MIN,SINK:SINK,MAX_PG:MAX_PG,WART:WART,WART_T:WART_T,
 ANW_MAX:ANW_MAX,LOHN:LOHN,FREIBIER:FREIBIER,RUF_ERG:RUF_ERG,ZUL_MIN:ZUL_MIN,ZUL_MAX:ZUL_MAX,BRIEF_SCHWELLE:BRIEF_SCHWELLE,MAX_LOG:MAX_LOG,MAX_BRIEF:MAX_BRIEF,ERG_TXT:ERG_TXT,
 aktiv:aktiv,neu:neu,bereit:bereit,schritt:schritt,trinkt:trinkt,naechster:naechster,ausgang:ausgang,todErlaubt:todErlaubt,ok:ok,befehl:befehl,BEFEHLE:{fw:ok,freiwillige:ok},kurz:kurz,gast:gast,
 zulauf:zulauf,zulaufPark:zulaufPark,chance:chance,mut:mut,gier:gier,prahl:prahl,anwerber:anwerber,anwName:anwName,anwPers:anwPers,stand:stand,ausStand:ausStand,abdruck:abdruck,
 aus:function(a){if(a!=null)AUS=!!a;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=FW;else root.AT3FREIWILLIGE=FW;
})(typeof self!=='undefined'?self:this);
