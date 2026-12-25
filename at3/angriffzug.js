// WAS DIE DATEI TUT: Angreifen im Spiel (AT3 Schritt N10b2a, baut auf N10b1 angriff.js auf). Zwei Teile in einer Datei wie dealwithit.js:
// 1) Weltkern (gladiatoren.js, Spielstand z.gla.ang): Befehl „angriff“ zieht den Preis vom Bau ab und schickt den Trupp eigener Gladiatoren los (sie gehen zum Parkausgang
//    und sind fort, Arbeit ruht, personen.js A_FORT). Reisezeit aus der Luftlinie Park → Ort (Straße 1,3 × Luftlinie, zu Fuß wie reisen.js TEMPO[0]); Reisetage für den
//    Preis wie N10b1 (mindestens 1). Bei der Ankunft ist der Kampf fällig; Befehl „angriffErgebnis“ schreibt die eigenen Gladiatoren über kampfanschluss.js
//    KA.zurueckschreiben GENAU EINMAL zurück (Buch), bucht die Folgen der Gegner in den Spielstand von Deal with it (z.dwi: Ruf, Haltung, Stimmung, Tote mit Nachfolger)
//    und schickt die Überlebenden heim (gleiche Reisezeit); daheim arbeiten sie wieder. Tote eigene Gladiatoren landen wie in der Arena in der Halle der Gefallenen.
// 2) Hauptkern: Trupp wählen (Liste aus der Gladiatorenmeldung), Vorschau mit echter Reisezeit, „Do it“ schickt den Befehl mit einem Abzug der kleinen Welt (ohne Rohdaten,
//    gedeckelt), damit der Kampf auch später und ohne offene Stadtansicht dieselben Gegner hat. Bei der Ankunft fragt das Spiel: ansehen (Kampffenster) oder nur Ergebnis
//    (Kampfkern, ohne Fenster). Gerechnet wird im Kampfkern (G9, unverändert); die Folgen rechnen handlungen.js und angriff.js aus dem fertigen Ergebnis.
// Spielerschutz (E15): nur Personen der Stadtansicht sind Ziel, eigene nie; keine Feindschaft gegen den Spieler, niemand schlägt zurück (Prüfer aus handlungen.js).
// N10b2b2: Trupp im Verkehr sichtbar (verkehr.js frage, Bit 27 im Merkmal), Karawane wird bei der Ankunft dort gestellt, wo sie dann ist (abfangen).
// WS3: Beute der Besiegten (beute.js) steht im Ergebnis als wk.beute, reist als t.beute mit dem Trupp und geht bei der Heimkehr in die Waffenkammer; A.beute = letzte Einträge für den Tagesbericht.
// Kosten: höchstens 3 Trupps, Prüfung alle 20 Ticks, Abzug höchstens 100 KB je Trupp und nur bis zum Kampf. Notausschalter ?n10b2=0 (Angreifen bleibt „kommt“).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](n10b2|n10b)=0/.test(root.location.search||''));
var AUS2=AUS||!!(root.location&&/[?&]n10b2b2=0/.test(root.location.search||''));   // N10b2b2: Trupp nicht im Verkehr, kein Abfangen
var STAND=1, TAG=12000, WX=614400, A_FORT=14, MAXZ=3, MAXT=5, MAXSNAP=100000, BUCH=32, UMWEG=13, TEMPO=20, MIN_T=1200, MAX_GEF=60, FANG=6, TRUPPE=5, EIGEN=1<<27;   // Vorschläge (Regel 11): Straße 1,3 × Luftlinie, zu Fuß 20 (reisen.js), mindestens 1.200 Ticks (eine Spielstunde … zwei)
function PERS(){return root.AT3PERS||(typeof module!=='undefined'&&module.exports?require('./personen.js'):null)}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function KA(){if(root.AT3Kampf)return root.AT3Kampf;if(typeof module!=='undefined'&&module.exports)return require('./kampfanschluss.js');if(typeof root.importScripts==='function'){try{root.importScripts('kampfanschluss.js'+(root.location&&root.location.search||''))}catch(x){return null}}return root.AT3Kampf||null}      // WS4: lädt selbst, weil schon die Prüfung eines wartenden Befehls beim Laden ihn braucht
function DWM(){if(root.AT3DWI)return root.AT3DWI;if(typeof module!=='undefined'&&module.exports)return require('./dealwithit.js');if(typeof root.importScripts==='function'){try{root.importScripts('dealwithit.js'+(root.location&&root.location.search||''))}catch(x){return null}return root.AT3DWI}return null}
function TOB(){return root.AT3TOTENBUCH||(typeof module!=='undefined'&&module.exports?require('./totenbuch.js'):null)}      // TH0: Totenbuch, im Weltkern lädt es kern.js mit den Gladiatoren
function WAF(){return root.AT3WAFFEN||(typeof module!=='undefined'&&module.exports?require('./waffen.js'):null)}      // WS4; im Weltkern lädt ihn kern.js mit dem Spielstand
function BEU(){if(root.AT3BEUTE)return root.AT3BEUTE;if(typeof module!=='undefined'&&module.exports)return require('./beute.js');if(typeof root.importScripts==='function'){try{root.importScripts('beute.js'+(root.location&&root.location.search||''))}catch(x){return null}}return root.AT3BEUTE||null}      // WS3, lädt wie KA() schon bei der Prüfung
function KER(){if(root.AT3KERKER)return root.AT3KERKER;if(typeof module!=='undefined'&&module.exports)return require('./kerker.js');if(!KER_V&&typeof root.importScripts==='function'){KER_V=true;try{root.importScripts('kerker.js'+(root.location&&root.location.search||''))}catch(x){}}return root.AT3KERKER||null}var KER_V=false;      // BG2: Kerkerbuch (z.bg), erst mit dem ersten besiegten Berüchtigten
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function istG(g){return !!g&&typeof g==='object'&&!Array.isArray(g)&&typeof g.name==='string'&&!!g.stats&&typeof g.stats==='object'}
function tagVon(t){return Math.floor(t/TAG)}

// ── Reise (in beiden Kernen gleich): Luftlinie in Feldern (Welt läuft ringsum), Ticks, Reisetage für den Preis
function ab(a,b){var d=Math.abs(a-b);return d>WX/2?WX-d:d}
function weit(h,p){return h&&p?Math.max(ab(h[0],p[0]),Math.abs(h[1]-p[1])):0}
function ticks(d){return Math.max(MIN_T,Math.ceil(d*UMWEG/TEMPO))}
function tage(t){return Math.max(1,Math.ceil(t/TAG))}
function reise(h,p){var t=ticks(weit(h,p));return{ticks:t,tage:tage(t)}}

// ── 1) Weltkern ──
var ZIELE=['person','gruppe','gebaeude','karawane','aussenposten'];   // N10b2b1: Karawane und Außenposten von der Weltkarte (angriffziel.js)
var ARTEN={
 angriff:function(w){return !AUS&&!!w&&ganz(w.k,0,1048575)&&txt(w.q,40)&&!!w.q&&!!w.ziel&&ZIELE.indexOf(w.ziel.art)>=0&&txt(w.ziel.id,60)&&txt(w.ziel.name||'',80)&&txt(w.ort,80)&&
  ganz(w.x,0,WX-1)&&ganz(w.y,0,1e9)&&Array.isArray(w.ids)&&w.ids.length>=1&&w.ids.length<=MAXT&&w.ids.every(function(i){return ganz(i,1,2147483647)})&&
  ganz(w.preis,0,1000000)&&ganz(w.tage,1,3650)&&ganz(w.seed,0,4294967295)&&txt(w.snap,MAXSNAP)},
 angriffErgebnis:function(w){return !AUS&&!!w&&txt(w.q,40)&&ganz(w.sieger,-1,2)&&Array.isArray(w.einheiten)&&w.einheiten.length<=MAXT&&KA().killsOk(w.wk)&&(!w.wk||w.wk.beute==null||!!BEU()&&BEU().ok(w.wk))&&
  w.einheiten.every(function(e){return !!e&&txt(e.key,40)&&(e.g===null||istG(e.g))})&&(w.dwi===null||(DWM()&&DWM().ARTEN.dwi(w.dwi)))&&
  Array.isArray(w.tot)&&w.tot.length<=12&&w.tot.every(function(e){return Array.isArray(e)&&e.length===2&&ganz(e[0],0,4194303)&&ganz(e[1],-1,4194303)})&&ganz(w.gtot,0,64)}};
function neu(){return{n:1,zug:[],buch:{erledigt:{}},letzt:null}}
function melde(a,m){if(!a.meld)a.meld=[];m.ang=1;a.meld.push(m);if(a.meld.length>8)a.meld.shift();a.zaehler++}
function imZug(a,id){var A=a.ang;return !!A&&A.zug.some(function(t){return t.ids.indexOf(id)>=0})}
function FAZ(){return root.AT3FREMDARENA||(typeof module!=='undefined'&&module.exports?require('./fremdarena.js'):null)}      // N18c5a: auch wer zur fremden Arena reist, ist fort
function FUZ(){return root.AT3FUHREN||(typeof module!=='undefined'&&module.exports?require('./fuhren.js'):null)}      // MV2: auch wer einen Karren zieht, ist fort
function BQF(z){var B=root.AT3BOSSQUEST||(typeof module!=='undefined'&&module.exports?require('./bossquest.js'):null);return B&&B.fort?B.fort(z):0}      // BO14: auch wer Wims Pfeifen gefolgt ist, ist fort
function weg(z,id){var a=z.gla;return !!a&&(imZug(a,id)||!!(z.bq&&z.bq.fort&&BQF(z)===+id)||!!(a.fa&&FAZ()&&FAZ().weg(z,id))||!!(z.fu&&FUZ()&&FUZ().weg(z,id)))}
function imTermin(a,id){var t=a.ar&&a.ar.termin;return !!t&&t.ids.indexOf(id)>=0}
function los(z,ids){var P=PERS(),g=z.per;if(!g)return;ids.forEach(function(id){var c=P.finde(g,id);if(c&&c.auf===A_FORT)P.los(g,c)})}
function befehl(z,art,w){var a=z.gla;if(AUS||!a||!a.platz)return;var A=a.ang||(a.ang=neu()),P=PERS();
 if(art==='angriff'){
  if(A.zug.length>=MAXZ){melde(a,{tick:z.tick,ok:0,grund:'busy',q:w.q});return}
  var ids=[];w.ids.forEach(function(id){var r=a.per[id],c=z.per&&P.finde(z.per,id);if(r&&c&&!(r.zustand&&r.zustand.tot)&&!r.ruht&&ids.indexOf(id)<0&&!weg(z,id)&&!imTermin(a,id))ids.push(id)});
  if(ids.length!==w.ids.length){melde(a,{tick:z.tick,ok:0,grund:'nobody',q:w.q});return}
  var R=reise([a.sx,a.sy],[w.x,w.y]);if(R.tage!==w.tage){melde(a,{tick:z.tick,ok:0,grund:'weg',q:w.q});return}       // Hauptkern hat mit derselben Rechnung den Preis gemacht
  if(!z.bau&&BAU())z.bau=BAU().neu();      // wie Befehl dwi: Kasse mit Startgold
  if(!z.bau||(z.bau.gold|0)<w.preis){melde(a,{tick:z.tick,ok:0,grund:'gold',q:w.q});return}
  z.bau.gold-=w.preis;z.bau.zaehler=(z.bau.zaehler|0)+1;
  ids.forEach(function(id){var c=P.finde(z.per,id);P.los(z.per,c);c.auf=A_FORT;P.geh(z,c,a.sx,a.sy)});           // zum Parkausgang, dann fort
  var X=w.x,Y=w.y,T=R.ticks,F=!AUS2&&w.ziel.art==='karawane'?abfangen(z,w.ziel.id,a.sx,a.sy,w.x,w.y):null;if(F){X=F.x;Y=F.y;T=F.t}   // N10b2b2: Karawane dort stellen, wo sie bei der Ankunft ist (Preis bleibt wie in der Vorschau)
  A.zug.push({q:w.q,k:w.k,ort:w.ort,ziel:{art:w.ziel.art,id:w.ziel.id,name:w.ziel.name||''},x0:a.sx|0,y0:a.sy|0,x:X,y:Y,ids:ids,ab:z.tick,an:z.tick+T,t:T,tage:R.tage,preis:w.preis,seed:w.seed>>>0,snap:w.snap,zu:0,heim:0,erg:null,fang:F?1:0});
  melde(a,{tick:z.tick,ok:1,q:w.q,an:z.tick+T});return}
 if(art==='angriffErgebnis'){var t=null;A.zug.forEach(function(x){if(x.q===w.q&&x.zu===1)t=x});if(!t)return;
  var k={};t.ids.forEach(function(id){var p=a.per[id];if(p&&p.g&&p.g.id!=null)k[String(p.g.id)]=p});
  var erg={auftrag:t.q,sieger:w.sieger,zeit:0,einheiten:w.einheiten.filter(function(e){return k[e.key]}).map(function(e){return{key:e.key,g:e.g,tot:!!e.tot,unten:!!e.unten,leben:+e.leben||0,
   verletzt:!!e.verletzt,schwer:!!e.schwer,verletzungen:Array.isArray(e.verletzungen)?e.verletzungen:[],ursache:txt(e.ursache,120)?e.ursache:''}})};
  if(!KA().zurueckschreiben(A.buch,{id:t.q,ch:{z:z,art:'ueberfall',sg:w.sieger,w:w.einheiten,tag:tagVon(z.tick),kampf:'Raid on '+t.ort,skulls:0,sieg:w.sieger===0}},erg,k))return;
  var ks=Object.keys(A.buch.erledigt);if(ks.length>BUCH)ks.slice(0,ks.length-BUCH).forEach(function(x){delete A.buch.erledigt[x]});
  var wb=WAF()?WAF().ausErgebnis(z,t.ids,w,{ort:t.ort}):null;      // WS4: Kills, Träger und Kämpfe je Stück, vor dem Streichen der Toten
  var tote=[],r=a.ar;t.ids.slice().forEach(function(id){var p=a.per[id];if(!p||!p.g)return;var zs=p.zustand||{};p.gv=(p.gv|0)+1;
   if(zs.tot||p.g.dead){var name=String(p.g.name||'?').slice(0,80);if(z.per&&P.finde(z.per,id))P.weg(z,id);delete a.per[id];tote.push(name);
    if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:id,e:w.einheiten.filter(function(e){return e.key===String(p.g.id)})[0],ursache:zs.ursache,ort:t.ort,kampf:'Raid on '+t.ort});
    if(r&&r.gef){r.gef.push({name:name,ursache:String(zs.ursache||'').slice(0,120),tag:tagVon(z.tick),kampf:'Raid on '+t.ort,skulls:0});if(r.gef.length>MAX_GEF)r.gef.shift()}return}
   var hp=Math.round(+zs.leben);p.hp=hp>=0&&hp<=100?hp:100;p.ruht=zs.schwer?1:0});
  t.ids=t.ids.filter(function(id){return !!a.per[id]});
  var D=DWM();if(D){if(w.dwi){var dw=JSON.parse(JSON.stringify(w.dwi));dw.k=t.k;dw.preis=0;D.befehl(z,'dwi',dw,null)}}   // Tote bucht der dwi-Befehl (N10c2: tot = Personennummern, Tote bleiben tot)
  t.zu=2;t.heim=z.tick+t.t;t.snap='';t.erg={sieger:w.sieger,tote:tote,gtot:w.gtot|0};if(wb)t.erg.wk=wb;
  var bl=w.wk&&w.wk.beute,BT=bl&&bl.length&&w.sieger===0&&t.ids.length&&z.wk&&WAF()&&!WAF().AUS?BEU():null;if(BT&&!BT.AUS)t.beute=JSON.parse(JSON.stringify(bl));      // WS3: nur nach einem Sieg und nur, wenn jemand sie tragen kann
  if(w.boss&&KER())KER().nimm(z,t,w,t.ort);      // BG2: der besiegte Berüchtigte geht gefesselt mit
  melde(a,{tick:z.tick,ok:1,q:t.q,ende:1});return}}
// ── N10b2b2: Karawane abfangen. id = 'k'+Platz+'.'+Kennung (angriffziel.js); Ziel ist die Lage der Reise zum Tick der Ankunft (reisen.js lage, nach der Ankunft
// am Zielort stehend), einige Runden nachgerechnet, weil die Reisezeit von der Lage abhängt. Ohne Reise (schon fort, neu geladen) bleibt die angetippte Stelle.
function RSM(){return root.AT3REISEN||(typeof module!=='undefined'&&module.exports?require('./reisen.js'):null)}
function abfangen(z,id,sx,sy,x,y){var m=/^k(\d+)\.(\d+)$/.exec(String(id)),RS=RSM(),g=z.rei;if(!m||!RS||!g||!RS.netz())return null;var i=+m[1],kn=+m[2];
 if(i>=g.hoch||g.kenn[i]!==kn)return null;var px=x,py=y,T=ticks(weit([sx,sy],[px,py]));
 for(var r=0;r<FANG;r++){var L=RS.lage(z,i,z.tick+T);if(!L)return null;var T2=ticks(weit([sx,sy],[L.x,L.y]));px=L.x;py=L.y;if(T2===T)break;T=T2}
 return{x:px|0,y:py|0,t:ticks(weit([sx,sy],[px,py]))}}
// ── N10b2b2: Trupp im Verkehr (verkehr.js frage hängt ihn an): gerade Linie Park → Ziel mit der Reisezeit des Trupps, am Ziel stehend bis zum Kampf, dann heim.
// Liefert [x, y, vx, vy (tausendstel Feld je Tick), Rest bis zum Ziel] in ganzen Zahlen; null, wenn der Trupp (noch) nicht unterwegs ist.
function dxW(a,b){var d=b-a;return d>WX/2?d-WX:d<-WX/2?d+WX:d}
function lage(t,tk,sx,sy){var x0=t.x0!=null?t.x0:sx,y0=t.y0!=null?t.y0:sy;if(x0==null)return null;var ddx=dxW(x0,t.x),ddy=t.y-y0,a,b,ax,ay,bx,by;
 if(t.zu===1)return[t.x,t.y,0,0,0];
 if(t.zu===0){a=t.ab;b=t.an;ax=x0;ay=y0;bx=ddx;by=ddy}else{a=t.heim-t.t;b=t.heim;ax=t.x;ay=t.y;bx=-ddx;by=-ddy}
 var T=Math.max(1,b-a),e=Math.max(0,Math.min(T,tk-a)),x=ax+Math.trunc(bx*e/T);x=((x%WX)+WX)%WX;
 return[x,ay+Math.trunc(by*e/T),Math.trunc(bx*1000/T),Math.trunc(by*1000/T),T-e]}
// Einträge im Format von verkehr.js (Platz, Kennung, x, y, vx, vy, Rest, Merkmal, Ankunft): Platz −1−Nummer des Trupps, Merkmal Soldaten (Bit 2) mit Stärke, Rückweg (Bit 6),
// Truppenart TRUPPE (Bits 24–26, Figurenblatt), Bit 27 = eigener Trupp. Kein Banner (kein Reich).
function verkehr(z,x0,w,y0,y1,tk){var a=z.gla,A=a&&a.ang,R=[];if(AUS2||!A||!A.zug.length)return R;
 A.zug.forEach(function(t,j){var L=lage(t,tk,a.sx,a.sy);if(!L)return;var dx=L[0]-x0;if(dx<0)dx+=WX;if(dx>w||L[1]<y0||L[1]>y1)return;
  var m=4|(Math.min(127,t.ids.length)<<8)|(t.zu===2?64:0)|(TRUPPE<<24)|EIGEN;R.push(-1-j,kenn(t.q),L[0],L[1],L[2],L[3],L[4],m,t.zu===2?t.heim:t.an)});return R}
function kenn(q){var h=0x811c9dc5;q=String(q);for(var i=0;i<q.length;i++){h^=q.charCodeAt(i);h=Math.imul(h,0x01000193)}return(h>>>1)|0}
// RZ1: Trupp (Platz −101) oder Späher (−102) des Raubzugs, aus der Meldung zustand.raubzug
function raubKarte(v,tick){var S=root.AT3SPIEL,K=S&&S.kern&&S.kern(),R=K&&K.zustand&&K.zustand.raubzug,sp=v.platz===-102,t=R&&(sp?R.spaeher:R.st?R:null);if(!t||kenn(t.q)!==v.kenn||!UI.T)return null;
 var h=Math.max(0,Math.round((t.an-tick)/500)),wann=tx(h<1?'ang.v.an0':'ang.v.an',{h:h}),st=t.st===6&&t.da?'6da':t.st,Z=sp?t.ziele[Math.min(t.i,t.ziele.length-1)]:t.ziel,s=tx('rz.v.'+st,{name:Z.name});if(tick<t.an)s+=' '+wann;
 return{q:t.q,zu:t.st,n:t.ids.length,ort:Z.name,ziel:Z.name,fang:0,zeilen:[tx(sp?'rz.v.schau':t.ids.length?'rz.v.titel':'rz.v.waise',{n:t.ids.length}),s,tx(sp?'rz.v.witzs':'rz.v.witz')]}}
// Antippen im Verkehr (Hauptkern): Trupp aus der Gladiatorenmeldung, Zeilen für die Infoleiste
function karte(G,v,tick){if(v.platz<=-101)return raubKarte(v,tick);var Z=G&&G.ang&&G.ang.zug||[],j=-1-(v.platz|0),t=Z[j];if(!t||kenn(t.q)!==v.kenn||!UI.T)return null;
 var h=Math.max(0,Math.round(((t.zu===2?t.heim:t.an)-tick)/500)),wann=tx(h<1?'ang.v.an0':'ang.v.an',{h:h}),L=[tx('ang.v.titel',{n:t.ids.length})];
 L.push(t.zu===0?tx(t.ziel.art==='karawane'?'ang.v.fang':t.ziel.name===t.ort?'ang.v.hin1':'ang.v.hin',{ort:t.ort,name:t.ziel.name})+' '+wann:t.zu===1?tx('ang.v.da',{ort:t.ort}):tx('ang.v.heim')+' '+wann);
 L.push(tx('ang.v.witz'));return{q:t.q,zu:t.zu,n:t.ids.length,ort:t.ort,ziel:t.ziel.name,fang:t.fang|0,zeilen:L}}
// alle 20 Ticks: Ankunft (Kampf fällig), Heimkehr (wieder an die Arbeit)
function schritt(z){var a=z.gla,A=a&&a.ang;if(AUS||!A||!A.zug.length||z.tick%20)return;
 A.zug.slice().forEach(function(t){
  if(t.zu===0&&z.tick>=t.an){t.zu=1;a.zaehler++}
  else if(t.zu===2&&z.tick>=t.heim){los(z,t.ids);A.zug.splice(A.zug.indexOf(t),1);
   if((t.boss||t.beute&&t.beute.length)&&KER())KER().heim(z,t,t.beute);      // BG2
   if(t.beute&&t.beute.length&&z.wk&&BEU()){A.beute=(A.beute||[]).concat(BEU().einraeumen(z,t.beute,t.ort)).slice(-MAXZ)}
   A.letzt={q:t.q,ort:t.ort,ziel:t.ziel.name,sieger:t.erg?t.erg.sieger:-1,tote:t.erg?t.erg.tote:[],gtot:t.erg?t.erg.gtot:0,heim:t.ids.length,tag:tagVon(z.tick)};a.zaehler++}})}
// Kurzbild für die Gladiatorenmeldung (ohne Abzug)
function kurz(z){var A=z.gla&&z.gla.ang;if(!A)return null;
 return{zug:A.zug.map(function(t){return{q:t.q,k:t.k,ort:t.ort,ziel:t.ziel,ids:t.ids.slice(),an:t.an,heim:t.heim,zu:t.zu,tage:t.tage,erg:t.erg,fang:t.fang|0,x0:t.x0,y0:t.y0,x:t.x,y:t.y,ab:t.ab,t:t.t}}),letzt:A.letzt}}
// volle Daten für den Kampf (nur auf Nachfrage, nur ein fälliger Trupp): Abzug, Seed, Kämpfer mit 1.0-Daten und Herkunft
function daten(z,q){var a=z.gla,A=a&&a.ang;if(!A)return null;var t=null;A.zug.forEach(function(x){if(x.q===q&&x.zu===1)t=x});if(!t)return null;
 return JSON.parse(JSON.stringify({zug:{q:t.q,k:t.k,ort:t.ort,ziel:t.ziel,seed:t.seed,snap:t.snap,tage:t.tage,tag:tagVon(z.tick),ids:t.ids},
  kader:t.ids.map(function(id){var p=a.per[id];return p&&p.g?{pid:id,g:p.g,her:p.her,geb:p.geb}:null}).filter(Boolean)}))}
function abdruck(A,f){f(A.n);f(A.zug.length);A.zug.forEach(function(t){f(t.k);f(t.an);f(t.zu);f(t.heim);f(t.ids.length);t.ids.forEach(f);if(t.beute)f(t.beute.length);if(t.boss)f(-7873)});f(Object.keys(A.buch.erledigt).length)}
function stand(A){return A?JSON.parse(JSON.stringify({format:STAND,n:A.n,zug:A.zug,buch:A.buch,letzt:A.letzt,beute:A.beute})):null}
function ausStand(d){if(d==null)return null;if(!d||d.format!==STAND||!Array.isArray(d.zug)||d.zug.length>MAXZ||!d.buch||typeof d.buch.erledigt!=='object')return false;
 var ok=d.zug.every(function(t){return !!t&&txt(t.q,40)&&ganz(t.k,0,1048575)&&Array.isArray(t.ids)&&t.ids.every(function(i){return ganz(i,1,2147483647)})&&ganz(t.an,0,4e15)&&ganz(t.t,0,4e15)&&
  ganz(t.zu,0,2)&&ganz(t.heim,0,4e15)&&txt(t.snap,MAXSNAP)&&!!t.ziel});if(!ok)return false;
 var A={n:d.n|0||1,zug:JSON.parse(JSON.stringify(d.zug)),buch:{erledigt:Object.assign({},d.buch.erledigt)},letzt:d.letzt||null},BT=d.beute||A.zug.some(function(t){return t.beute})?BEU():null;
 if(BT){A.zug.forEach(function(t){if(t.beute)t.beute=BT.ausStand(t.beute)});var bl=Array.isArray(d.beute)?d.beute.filter(BT.okEintrag).slice(-MAXZ):[];if(bl.length)A.beute=JSON.parse(JSON.stringify(bl))}return A}

// ── 2) Hauptkern ──
var UI={T:null,L:null,frage:'',laeuft:false,fertig:{}};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;return UI.L=Promise.all([json('sprache/angriff-en.json'),json('daten/nachfolge.json')]).then(function(d){UI.T=d[0].texte;UI.N=d[1];return true},function(x){UI.L=null;throw x})}
// eigene Gladiatoren für die Auswahl: frei, ruhend (verletzt), in der Arena eingeplant, schon unterwegs
function kader(G){if(!G||!G.per)return[];var A=G.arena&&G.arena.termin,Z=(G.ang&&G.ang.zug)||[],L=[];
 Object.keys(G.per).map(Number).sort(function(a,b){return a-b}).forEach(function(id){var p=G.per[id],g='';
  if(Z.some(function(t){return t.ids.indexOf(id)>=0}))g=tx('ang.g.weg');else if(A&&A.ids.indexOf(id)>=0)g=tx('ang.g.arena');else if(p.ruht)g=tx('ang.g.ruht');else if(p.hilft)g=tx('ang.g.schmied');else if(p.malt)g=tx('ang.g.malt');else if(p.stiehlt)g=tx('ang.g.stiehlt');
  L.push({id:id,name:p.name,grund:g,kurz:tx('ang.g.frei',{hp:p.hp==null?100:p.hp})})});return L}
// Abzug der kleinen Welt mit den Profilwerten der Stadtleute (Gegner aus dem Profil, N10b1) und der echten Reisezeit
function welt(DW,v){var W=DW.welt(v),G=(v.ORT&&v.ORT.geb)||[];W.personen.forEach(function(q){var p=q.p;if(!p)return;
  ['k','alter','stand','kultur','vor','fam','zug','laster'].forEach(function(f){if(p[f]!=null)q[f]=p[f]});var g=G[p.geb];if(g&&g.zweig&&p.rolle!=='chef')q.zweig=g.zweig});
 var D=v.ORT&&v.ORT.dwi,R=reise(D&&D.heim,v.punkt);W.reiseTage=D&&D.heim&&v.punkt?R.tage:0;W.reiseTicks=R.ticks;return W}
function abzug(W){var s=JSON.stringify(W,function(k,x){return k==='p'?undefined:x});return s.length<=MAXSNAP?s:''}
// „Do it“: Befehl angriff (Hauptkern rechnet Preis und Vorschau wie N10b1, Weltkern prüft Reise, Gold und Gladiatoren selbst)
function befehlFuer(W,auf,v,preis,q){var r=root.AT3HANDLUNG.ziel(W,auf.ziel),s=abzug(W);if(!s||!v.punkt)return null;
 return{k:v.k|0,q:q,ziel:{art:auf.ziel.art,id:String(auf.ziel.id),name:String(r.name||'').slice(0,80)},ort:String(v.ortName||'').slice(0,80),x:v.punkt[0]|0,y:v.punkt[1]|0,
  ids:auf.trupp.slice(),preis:preis|0,tage:W.reiseTage|0,seed:(Math.random()*4294967296)>>>0,snap:s}}
// Kämpfer des Trupps für KA.auftrag (Herkunft ist Pflicht; ohne bekannte Herkunft der eigene Ludus)
function trupp(kd){return kd.map(function(k){var h=k.her&&k.her.name&&k.her.ortId!=null?k.her:{art:'schule',ortId:0,name:'The Ludus'},b=k.geb&&k.geb.name&&k.geb.ortId!=null?k.geb:{ortId:h.ortId,name:h.name};
 return{id:String(k.g.id),name:k.g.name,art:'human',herkunft:{art:h.art||'stadt',ortId:h.ortId,name:h.name},geburtsort:b,g:k.g}})}
// Ergebnis → Befehl angriffErgebnis: eigene Einheiten (Team 0) mit 1.0-Daten, Folgen als dwi-Befehl (Preis 0, schon bezahlt), Tote mit Nachfolger
function ergebnisBefehl(H,K,W,D,erg,CTX){var HD=root.AT3HANDLUNG,DW=root.AT3DWI,Z=D.zug,auf={handlung:'angreifen',ziel:Z.ziel,trupp:Z.ids.slice(),id:Z.q,ergebnis:erg};
 var ctx=Object.assign({},CTX,{kampf:true}),R=HD.ausfuehren(H,UI.N||{},K,W,ctx,auf),w=null,tot=[],nach={},gtot=0;
 erg.einheiten.forEach(function(u){if(u.team===1&&u.tot)gtot++});
 if(R.ok){w=DW.befehlAus(W,R.welt,auf,Z.k,0,Z.q);w.h='angreifen';var P={};W.personen.forEach(function(p){P[p.id]=p});
  R.folgen.forEach(function(f){if(f.art==='nachfolger'&&f.alt&&f.wert&&P[f.wert])nach[f.alt]=P[f.wert].nr});
  R.folgen.forEach(function(f){if(f.art==='tod'&&P[f.ziel])tot.push([P[f.ziel].nr,nach[f.ziel]!=null?nach[f.ziel]:-1])})}
 var rot=root.AT3BEUTE?root.AT3ANGRIFF.kampfTeams(H,W,{ziel:Z.ziel},[]).rot.map(function(x){return x.kaempfer}):[],BT=root.AT3BEUTE,bl=BT?BT.aus(erg,{sieger:erg.sieger,seed:Z.seed,q:Z.q,ort:Z.ort,tag:Z.tag,gegner:rot}):[],wk={kills:KA().kills(erg)};if(bl.length)wk.beute=bl;      // WS3
 var bo=BT&&BT.bossAus?BT.bossAus(erg,rot):null;      // BG2
 var meine={};Z.ids.forEach(function(id){meine[id]=1});
 return{w:{q:Z.q,sieger:erg.sieger==null?-1:erg.sieger|0,gtot:Math.min(64,gtot),dwi:w,tot:tot.slice(0,12),wk:wk,boss:bo||undefined,
  einheiten:erg.einheiten.filter(function(u){return u.team===0||!/^r:/.test(u.key)}).slice(0,MAXT).map(function(u){return{key:String(u.key),g:u.g||null,tot:u.tot,unten:u.unten,leben:u.leben,verletzt:u.verletzt,schwer:u.schwer,verletzungen:u.verletzungen,ursache:u.ursache,toeter:String(u.toeter||'').slice(0,80),waffe:KA().tod(erg,u).waffe,taten:u.taten}})},
  satz:R.ok?R.satz:'',ok:R.ok}}
// Kampf eines fälligen Trupps: o = {kern, anschluss(), json, V, pause, weiter, info(text), sprich(text), CTX}
function kampf(o,q,modus){if(UI.laeuft)return Promise.resolve(null);UI.laeuft=true;var D=null,H=null,K=null;
 return laden(o.json).then(function(){return Promise.all([o.anschluss(),o.kern.glaDaten({angriff:q}),o.json('daten/handlungen.json'),o.json('daten/politik.json')])}).then(function(r){var KA=r[0];D=r[1];H=r[2];K=r[3];
  if(!D||!D.zug||!D.kader.length)throw new Error('no data');var W=JSON.parse(D.zug.snap),AG=root.AT3ANGRIFF,T=AG.kampfTeams(H,W,{ziel:D.zug.ziel},trupp(D.kader));
  if(!T.rot.length)throw new Error('nobody');D.W=W;var A=KA.auftrag(q,D.zug.seed,T,tx('ang.titel',{ort:D.zug.ort}));
  return modus==='kampf'?KA.fenster(A,{basis:'',v:o.V,pause:o.pause,weiter:o.weiter}):KA.rechne(A,'',o.V)}).then(function(erg){UI.laeuft=false;
  var B=ergebnisBefehl(H,K,D.W,D,erg,o.CTX);UI.fertig[q]=1;o.kern.befehl('angriffErgebnis',B.w);
  var s=tx(erg.sieger===0?'ang.sieg':erg.sieger===1?'ang.niederlage':'ang.offen',{ort:D.zug.ort,name:D.zug.ziel.name,n:B.w.gtot});o.info(s);if(o.sprich)o.sprich(s);return B},
  function(e){UI.laeuft=false;var x=e&&e.message||'';if(x!=='abgebrochen'&&x!=='closed'){console.warn('Angriff:',e);o.info(tx('ang.fehler',{e:(typeof AT3KLAR==='function'?AT3KLAR(x):x)}))}return null})}
// Frage bei der Ankunft (wie die Arena: ansehen oder nur Ergebnis); einmal je Trupp, solange sie offen ist, steht die Weltuhr
function melden(G,o){var Z=G&&G.ang&&G.ang.zug||[],t=null;Z.forEach(function(x){if(x.zu===1&&!t&&!UI.fertig[x.q])t=x});if(!t||UI.laeuft||document.getElementById('angriffFrage')||document.getElementById('arenaFrage')||document.getElementById('fremdFrage'))return;   // nie zwei Fragen (Weltuhr)
 laden(o.json).then(function(){if(UI.laeuft||document.getElementById('angriffFrage')||document.getElementById('arenaFrage')||document.getElementById('fremdFrage'))return;o.pause();var d=document.createElement('div');d.id='angriffFrage';d.className='arena-frage';UI.frage=t.q;
  d.innerHTML='<div class="arena-frage-box"><b>'+o.esc(tx('ang.frage',{ort:t.ort}))+'</b><br><span class="leise">'+o.esc(tx('ang.frage.leise',{name:t.ziel.name,n:t.ids.length}))+'</span><br>'+
   '<button class="knopf" data-wahl="kampf">'+o.esc(tx('ang.ansehen'))+'</button> <button class="knopf" data-wahl="ergebnis">'+o.esc(tx('ang.nurerg'))+'</button></div>';
  document.body.appendChild(d);if(o.sprich)o.sprich(tx('ang.frage',{ort:t.ort}));
  [].forEach.call(d.querySelectorAll('[data-wahl]'),function(b){b.onclick=function(){d.remove();o.weiter();kampf(o,t.q,b.dataset.wahl)}})},function(e){console.warn('Angriff:',e)})}
// Zeile im Kopf der Stadtansicht: eigene Trupps zu diesem Ort und der letzte Ausgang
function zeilen(G,k){var R=[],A=G&&G.ang,tick=(G&&G.heute|0)*TAG;if(!A||!UI.T)return R;A.zug.forEach(function(t){if(t.k!==k)return;
 R.push(t.zu===0?tx('ang.z.hin',{n:t.ids.length,tage:Math.max(0,Math.ceil((t.an-tick)/TAG))}):t.zu===1?tx('ang.z.da',{n:t.ids.length}):tx('ang.z.heim',{n:t.ids.length}))});return R}

var AZ={AUS:AUS,AUS2:AUS2,STAND:STAND,A_FORT:A_FORT,MAXT:MAXT,MAXSNAP:MAXSNAP,TAG:TAG,ARTEN:ARTEN,reise:reise,ticks:ticks,tage:tage,weit:weit,neu:neu,befehl:befehl,schritt:schritt,kurz:kurz,daten:daten,
 abdruck:abdruck,stand:stand,ausStand:ausStand,weg:weg,abfangen:abfangen,lage:lage,verkehr:verkehr,karte:karte,kenn:kenn,EIGEN:EIGEN,laden:laden,tx:tx,kader:kader,welt:welt,abzug:abzug,befehlFuer:befehlFuer,trupp:trupp,ergebnisBefehl:ergebnisBefehl,kampf:kampf,melden:melden,zeilen:zeilen,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=AZ;else root.AT3ANGRIFFZUG=AZ;
})(typeof self!=='undefined'?self:this);
