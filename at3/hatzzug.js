// WAS DIE DATEI TUT: Hunde laufen hin (AT3 Schritt N10c2b1, baut auf N10c2a auf). Die Meute einer Hatz läuft echt vom Ludus zum Ziel, kämpft dort und läuft heim.
// Zwei Teile in einer Datei wie angriffzug.js:
// 1) Weltkern (gladiatoren.js, Spielstand z.gla.hz): Befehl „hatz“ zieht den Preis vom Bau ab und schickt die Meute los (Start = Ludus, a.sx/a.sy). Laufzeit aus der
//    Luftlinie Ludus → Ort, querfeldein (Hunde nehmen keine Straße): nah an Ludus und Ziel in Figurentempo VNAH (sichtbar), dazwischen HTEMPO. Bei der Ankunft ist der Kampf fällig; Befehl „hatzErgebnis“ bucht die Folgen
//    (dwi-Befehl mit Preis 0, schon bezahlt; Zwinger mit Hatzen und Bissen) und schickt die Meute heim (gleiche Laufzeit). Höchstens eine Hatz zugleich (eine Meute).
// 2) Hauptkern: „Do it“ schickt den Befehl mit einem Abzug der kleinen Welt (ohne Rohdaten, gedeckelt), damit der Kampf bei der Ankunft dieselben Gegner hat.
//    Bei der Ankunft kämpft die Meute ohne Frage im Kampfkern (wie N10c2a, 1.0 unverändert), die Folgen rechnet die Handlungsrechnung (AT3HANDLUNG) aus dem fertigen Ergebnis.
//    Für die Karte (weltkarte.js meute): Lage jedes Hunds aus Start, Ziel und Weltuhr; Hundekarte beim Antippen mit Kampfwerten aus der 1.0-Erzeugung (Kampfkern).
// Spielerschutz (E15): wie N10c2a (nur Leute der Stadtansicht, eigene nie, Hunde sterben nie, kein Gegenschlag). Echte Tiere mit Kampfwerten (Regel 22).
// Kosten: eine Meute (höchstens 6 Hunde), Prüfung alle 20 Ticks, Abzug höchstens 100 KB und nur bis zum Kampf; die Karte rechnet nur die Hunde im Bild.
// Notausschalter ?n10c2b=0 (Hatz wie N10c2a sofort, keine Hunde auf der Karte); ?n10c2=0 oder ?hundeHetzen=0 schalten alles ab.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](n10c2b|n10c2|hundeHetzen)=0/.test(root.location.search||''));
var STAND=1, TAG=12000, WX=614400, MAXZ=1, MAXH=6, MAXSNAP=100000, HTEMPO=3, NAH=48, VNAH=0.25, MAXTXT=10, VERSUCHE=3;   // Vorschläge (Regel 11): querfeldein 3 Felder je Tick, die letzten 48 Felder an Ludus und Ziel 0,25 Felder je Tick (sichtbar laufen)
function DWM(){if(root.AT3DWI)return root.AT3DWI;if(typeof module!=='undefined'&&module.exports)return require('./dealwithit.js');if(typeof root.importScripts==='function'){try{root.importScripts('dealwithit.js'+(root.location&&root.location.search||''))}catch(e){}return root.AT3DWI}return null}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function tagVon(t){return Math.floor(t/TAG)}

// ── Laufweg (in beiden Kernen gleich): Luftlinie in Feldern (Welt läuft ringsum), Ticks
// Nah am Ludus und am Ziel laufen die Hunde in Figurentempo (sichtbar), dazwischen querfeldein schnell (wie alle Reisen der Weltkarte verdichtet).
function dx(a,b){var d=b-a;if(d>WX/2)d-=WX;else if(d<-WX/2)d+=WX;return d}
function weit(h,p){return h&&p?Math.sqrt(Math.pow(dx(h[0],p[0]),2)+Math.pow(p[1]-h[1],2)):0}
function teile(d){var n=Math.min(d/2,NAH);return{n:n,m:d-2*n,tn:n/VNAH,tm:(d-2*n)/HTEMPO}}
function ticks(d){var T=teile(d);return Math.max(1,Math.ceil(2*T.tn+T.tm))}
function strecke(d,e){var T=teile(d);if(e<=T.tn)return e*VNAH;if(e<=T.tn+T.tm)return T.n+(e-T.tn)*HTEMPO;return Math.min(d,T.n+T.m+(e-T.tn-T.tm)*VNAH)}
// Lage einer Meute zur Weltuhr tk: [x, y, läuft 0/1, Richtung −1 heim / 1 hin / 0 steht]
function lage(t,tk){var x0=t.x0+.5,y0=t.y0+.5,ddx=dx(x0,t.x+.5),ddy=t.y-t.y0,d=Math.sqrt(ddx*ddx+ddy*ddy),e,f,r;
 if(t.zu===0){e=tk-t.ab;r=1}else if(t.zu===1){e=1e15;r=0}else{e=tk-(t.heim-t.t);r=-1}
 e=Math.max(0,Math.min(t.t,e));f=d>0?strecke(d,e)/d:1;if(r<0)f=1-f;f=Math.max(0,Math.min(1,f));
 var x=x0+ddx*f;x=((x%WX)+WX)%WX;return[x,y0+ddy*f,r!==0&&e>0&&e<t.t?1:0,r]}

// ── 1) Weltkern ──
var ZIELE=['person','gruppe'];
function hund(e){return Array.isArray(e)&&e.length===4&&txt(e[0],24)&&!!e[0]&&txt(e[1],40)&&ganz(e[2],0,6)&&ganz(e[3],1,4294967295)}
var ARTEN={
 hatz:function(w){return !AUS&&!!w&&ganz(w.k,0,1048575)&&txt(w.q,40)&&!!w.q&&!!w.ziel&&ZIELE.indexOf(w.ziel.art)>=0&&txt(w.ziel.id,60)&&txt(w.ziel.name||'',80)&&txt(w.ort,80)&&
  ganz(w.x,0,WX-1)&&ganz(w.y,0,1e9)&&Array.isArray(w.hunde)&&w.hunde.length>=1&&w.hunde.length<=MAXH&&w.hunde.every(hund)&&ganz(w.preis,0,1000000)&&txt(w.snap,MAXSNAP)&&!!w.snap},
 hatzErgebnis:function(w){return !AUS&&!!w&&txt(w.q,40)&&ganz(w.sieger,-1,2)&&(w.dwi===null||(DWM()&&DWM().ARTEN.dwi(w.dwi)))&&
  Array.isArray(w.text)&&w.text.length<=MAXTXT&&w.text.every(function(s){return txt(s,200)})}};
function neu(){return{n:1,zug:[],letzt:null}}
function melde(a,m){if(!a.meld)a.meld=[];m.hz=1;a.meld.push(m);if(a.meld.length>8)a.meld.shift();a.zaehler++}
// TK8: Hunde mit Turnierplan bleiben daheim (tierstall.js hatz), ohne Plan nie gefragt
function TST(z){return z.tks||z.tkt||root.AT3EINSATZ?root.AT3TIERSTALL||(typeof module!=='undefined'&&module.exports?require('./tierstall.js'):null):null}
function befehl(z,art,w){var a=z.gla;if(AUS||!a||!a.platz)return;var A=a.hz||(a.hz=neu());
 if(art==='hatz'){
  if(A.zug.length>=MAXZ){melde(a,{tick:z.tick,ok:0,grund:'busy',q:w.q});return}
  if(!z.bau&&BAU())z.bau=BAU().neu();      // wie Befehl dwi: Kasse mit Startgold
  var w0,S0=tor(a),T=ticks(weit(S0,[w.x,w.y])),TS=TST(z),bis=tagVon(z.tick+2*T+40);if(TS&&!(w=TS.hatz(z,w0=w,bis))){melde(a,{tick:z.tick,ok:0,grund:'busy',q:w0.q});return}
  var RS=z.hr||z.hrt||root.AT3EINSATZ?root.AT3RENNSTALL||(typeof module!=='undefined'&&module.exports?require('./rennstall.js'):null):null;if(RS&&RS.hatz&&!(w=RS.hatz(z,w0=w,bis))){melde(a,{tick:z.tick,ok:0,grund:'busy',q:w0.q});return}      // HR3: Hunde mit Laufplan bleiben daheim (rennstall.js hatz), ohne Rennstall nie gefragt
  if(!z.bau||(z.bau.gold|0)<w.preis){melde(a,{tick:z.tick,ok:0,grund:'gold',q:w.q});return}
  z.bau.gold-=w.preis;z.bau.zaehler=(z.bau.zaehler|0)+1;if(TS)TS.mit(z,w.hunde,bis);
  A.zug.push({q:w.q,k:w.k,ort:w.ort,ziel:{art:w.ziel.art,id:w.ziel.id,name:w.ziel.name||''},x0:S0[0],y0:S0[1],x:w.x,y:w.y,hunde:w.hunde.map(function(e){return e.slice()}),
   ab:z.tick,an:z.tick+T,t:T,preis:w.preis,snap:w.snap,zu:0,heim:0,erg:null});A.n++;
  melde(a,{tick:z.tick,ok:1,q:w.q,an:z.tick+T});return}
 if(art==='hatzErgebnis'){var t=null;A.zug.forEach(function(x){if(x.q===w.q&&x.zu===1)t=x});if(!t)return;      // genau einmal: nur ein fälliger Zug nimmt ein Ergebnis an
  var D=DWM();if(D&&w.dwi){var dw=JSON.parse(JSON.stringify(w.dwi));dw.k=t.k;dw.preis=0;D.befehl(z,'dwi',dw,null)}
  t.zu=2;t.heim=z.tick+t.t;t.snap='';t.erg={sieger:w.sieger,text:w.text.slice(0,MAXTXT)};
  melde(a,{tick:z.tick,ok:1,q:t.q,ende:1});return}}
// N10c2b2a: Start und Heimkehr am Tor des Zwingers (gladiatoren.js zgTor, 5 × 4, Tor Mitte Süd), ohne Zwinger am Ludus-Platz wie N10c2b1
function GLM(){return root.AT3GLAD||(typeof module!=='undefined'&&module.exports?require('./gladiatoren.js'):null)}
function tor(a){var G=GLM();return G&&G.zgTor?G.zgTor(a):[a.sx,a.sy]}
// alle 20 Ticks: Ankunft (Kampf fällig), Heimkehr (zurück im Zwinger)
function schritt(z){var a=z.gla,A=a&&a.hz;if(AUS||!A||!A.zug.length||z.tick%20)return;
 A.zug.slice().forEach(function(t){
  if(t.zu===0&&z.tick>=t.an){t.zu=1;a.zaehler++}
  else if(t.zu===2&&z.tick>=t.heim){A.zug.splice(A.zug.indexOf(t),1);
   A.letzt={q:t.q,ort:t.ort,ziel:t.ziel.name,sieger:t.erg?t.erg.sieger:-1,text:t.erg?t.erg.text:[],n:t.hunde.length,tag:tagVon(z.tick)};a.zaehler++}})}
// Kurzbild für die Gladiatorenmeldung (ohne Abzug): reicht für Karte, Stadtansicht und Sperre im Menü
function kurz(z){var A=z.gla&&z.gla.hz;if(!A)return null;
 return{zug:A.zug.map(function(t){return{q:t.q,k:t.k,ort:t.ort,ziel:t.ziel,x0:t.x0,y0:t.y0,x:t.x,y:t.y,ab:t.ab,an:t.an,t:t.t,heim:t.heim,zu:t.zu,hunde:t.hunde.map(function(e){return e.slice()}),erg:t.erg}}),letzt:A.letzt}}
// volle Daten für den Kampf (nur auf Nachfrage, nur der fällige Zug)
function daten(z,q){var A=z.gla&&z.gla.hz;if(!A)return null;var t=null;A.zug.forEach(function(x){if(x.q===q&&x.zu===1)t=x});if(!t)return null;
 return JSON.parse(JSON.stringify({q:t.q,k:t.k,ort:t.ort,ziel:t.ziel,snap:t.snap,hunde:t.hunde}))}
function abdruck(A,f){f(A.n);f(A.zug.length);A.zug.forEach(function(t){f(t.k);f(t.an);f(t.zu);f(t.heim);f(t.hunde.length)})}
function stand(A){return A?JSON.parse(JSON.stringify({format:STAND,n:A.n,zug:A.zug,letzt:A.letzt})):null}
function ausStand(d){if(d==null)return null;if(!d||d.format!==STAND||!Array.isArray(d.zug)||d.zug.length>MAXZ)return false;
 var ok=d.zug.every(function(t){return !!t&&txt(t.q,40)&&ganz(t.k,0,1048575)&&Array.isArray(t.hunde)&&t.hunde.every(hund)&&ganz(t.an,0,4e15)&&ganz(t.t,0,4e15)&&ganz(t.ab,0,4e15)&&
  ganz(t.zu,0,2)&&ganz(t.heim,0,4e15)&&ganz(t.x0,0,WX-1)&&ganz(t.x,0,WX-1)&&txt(t.snap,MAXSNAP)&&!!t.ziel});if(!ok)return false;
 return{n:d.n|0||1,zug:JSON.parse(JSON.stringify(d.zug)),letzt:d.letzt||null}}

// ── 2) Hauptkern ──
var UI={T:null,L:null,fertig:{},laeuft:false,fehl:{}};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;return UI.L=json('sprache/hatz-en.json').then(function(d){UI.T=d.texte;return true},function(x){UI.L=null;throw x})}
function unterwegs(G){return !AUS&&!!G&&!!G.hz&&G.hz.zug.length>0}
// Abzug der kleinen Welt (ohne Rohdaten der Stadtleute), gedeckelt
function abzug(W){var s=JSON.stringify(W,function(k,x){return k==='p'?undefined:x});return s.length<=MAXSNAP?s:''}
// „Do it“: Befehl hatz (Hauptkern hat Preis und Meute wie N10c1 gerechnet, Weltkern prüft Gold und Sperre selbst)
function befehlFuer(W,auf,v,preis,q,meute){var r=root.AT3HANDLUNG.ziel(W,auf.ziel),s=abzug(W);if(!s||!v.punkt||!meute.length)return null;
 return{k:v.k|0,q:q,ziel:{art:auf.ziel.art,id:String(auf.ziel.id),name:String(r.name||'').slice(0,80)},ort:String(v.ortName||'').slice(0,80),x:v.punkt[0]|0,y:v.punkt[1]|0,preis:preis|0,snap:s,
  hunde:meute.slice(0,MAXH).map(function(d){return[String(d.id).slice(0,24),String(d.name).slice(0,40),Math.max(0,Math.min(6,d.stufe|0)),d.seed>>>0||1]})}}
// Laufzeit für den Beratersatz (gleiche Rechnung wie der Weltkern)
function dauer(heim,punkt){return heim&&punkt?ticks(weit(heim,punkt)):0}
function stunden(t){return Math.max(1,Math.round(t/500))}      // 500 Ticks = eine Spielstunde (wie der Verkehr)
function hilfe(){var PO=root.AT3POLITIK;return{ziel:root.AT3HANDLUNG.ziel,lebt:function(p,t){return !(p.tot>0&&p.tot<=t)},
 rangVon:function(k,w,c,id){var r=0;(w.aemter||[]).forEach(function(a){if(a.inhaber===id&&PO)r=Math.max(r,PO.rang(k,c,{amt:a}))});return r}}}
// Kampf eines angekommenen Zugs im Kampfkern, Folgen aus dem fertigen Ergebnis → Befehl hatzErgebnis. o = {kern, json, quelle(), info(text), sprich(text)}
function kampf(o,q){if(UI.laeuft||UI.fertig[q])return Promise.resolve(null);UI.laeuft=true;var DW=root.AT3DWI,HD=root.AT3HANDLUNG,HH=root.AT3HUNDEHATZ,D=null,W=null;
 return laden(o.json).then(function(){return Promise.all([o.kern.glaDaten({hatz:q}),o.quelle()])}).then(function(r){D=r[0];var x=r[1],KA=x.KA;if(!D||!D.snap)throw new Error('no data');
  W=JSON.parse(D.snap);var auf={handlung:'hunde',ziel:D.ziel,id:q};D.auf=auf;
  return HH.kaempfe(DW._ui.H,DW._ui.K,W,DW.CTX,auf,hilfe(),KA,{erzeuge:function(w){return KA.erzeuge(w,'',x.v)},rechne:function(a){return KA.rechne(a,'',x.v)}})})
 .then(function(k){var H=DW._ui.H,auf=D.auf;auf.kampf=k;var R=HD.ausfuehren(H,DW._ui.N||{},DW._ui.K,W,DW.CTX,auf),w=null,text=HH.bericht(H,k);
  if(R.ok){w=DW.befehlAus(W,R.welt,auf,D.k,0,q);w.zw=DW.zwNach(W,k);text=text.concat(DW.folgenText(R.folgen,W,W.tag))}
  var B={q:q,sieger:k.sieger==null?-1:k.sieger|0,dwi:w,text:text.slice(0,MAXTXT).map(function(s){return String(s).slice(0,200)})};
  UI.laeuft=false;UI.fertig[q]=1;o.kern.befehl('hatzErgebnis',B);var s=tx('hz.kampf',{ort:D.ort,name:D.ziel.name})+' '+B.text.slice(0,2).join(' ');o.info(s);if(o.sprich)o.sprich(s);return B},
  function(e){UI.laeuft=false;var n=UI.fehl[q]=(UI.fehl[q]|0)+1;console.warn('Hatz:',e);
   if(n>=VERSUCHE){UI.fertig[q]=1;o.kern.befehl('hatzErgebnis',{q:q,sieger:-1,dwi:null,text:[tx('hz.verlaufen')]});o.info(tx('hz.verlaufen'))}return null})}
// nach jeder Gladiatorenmeldung: fälliger Zug → kämpfen (ohne Frage, wie N10c2a)
function melden(G,o){if(AUS||!G||!G.hz)return;G.hz.zug.forEach(function(t){if(t.zu===1&&!UI.fertig[t.q])kampf(o,t.q)})}
// Zeilen im Kopf der Stadtansicht: die Meute zu diesem Ort
function zeilen(G,k,tick){var R=[];if(!unterwegs(G)||!UI.T)return R;G.hz.zug.forEach(function(t){if(t.k!==k)return;var n=t.hunde.length;
 R.push(t.zu===0?tx('hz.z.hin',{n:n,h:stunden(Math.max(0,t.an-tick))}):t.zu===1?tx('hz.z.da',{n:n}):tx('hz.z.heim',{n:n,name:t.ziel.name}))});return R}
// Liste für die Karte: je Zug Start, Ziel, Zeiten, Hunde
function karte(G){if(!unterwegs(G))return[];return G.hz.zug.map(function(t){return{q:t.q,x0:t.x0,y0:t.y0,x:t.x,y:t.y,ab:t.ab,an:t.an,t:t.t,heim:t.heim,zu:t.zu,ort:t.ort,ziel:t.ziel.name,
 hunde:t.hunde.map(function(e){return{id:e[0],name:e[1],stufe:e[2],seed:e[3]}})}})}
// Hundekarte beim Antippen (HTML). h = {hund, zug, zu}, k = Kämpfer aus der 1.0-Erzeugung (oder null, solange er rechnet), zw = Zwinger-Eintrag (Hatzen, Bisse)
var WERTE=[['biss','hz.w.biss'],['kraft','hz.w.kraft'],['tempo','hz.w.tempo'],['ausdauer','hz.w.ausdauer'],['zaeh','hz.w.zaeh'],['wild','hz.w.wild'],['mut','hz.w.mut']];
function hundKarte(h,k,zw,esc){var d=h.hund,s='<b>'+esc(d.name)+'</b><br><span class="leise">'+esc(tx('hz.k.kurz',{stufe:d.stufe|0}))+'</span><br>';
 s+=esc(h.zu===3?tx('hz.k.daheim'):h.zu===0?tx('hz.k.hin',{name:h.ziel,ort:h.ort}):h.zu===1?tx('hz.k.da',{name:h.ziel}):tx('hz.k.heim',{ort:h.ort}))+'<br>';
 if(zw)s+=esc(tx('hz.k.buch',{hatz:zw[4]|0,biss:zw[5]|0}))+'<br>';
 if(k&&k.g){var g=k.g,st=g.stats||{};s+=esc(tx('hz.k.art',{rasse:g.breedName||g.breed||'?',alter:g.ageYears!=null?g.ageYears:'?',sex:g.sex==='f'||g.sex==='Hündin'?tx('hz.k.f'):tx('hz.k.m'),kg:g.weight!=null?Math.round(g.weight):'?'}))+'<br>';
  s+=esc(WERTE.filter(function(w){return st[w[0]]!=null}).map(function(w){return tx(w[1])+' '+Math.round(st[w[0]])}).join(' · '))}
 else s+='<span class="leise">'+esc(tx('hz.k.rechnet'))+'</span>';
 return s+'<br><span class="leise">'+esc(tx('hz.k.witz'))+'</span>'}
// Wunsch für die 1.0-Erzeugung eines Hunds (gleich wie hundehatz.js kaempfe: gleicher Seed = gleiche Werte)
function erzeugeWunsch(d){return{seed:d.seed>>>0,teams:{blau:{art:'dog',n:1,stufe:Math.max(0,Math.min(6,d.stufe|0))},rot:{art:'human',n:1,stufe:0}}}}

var HZ={AUS:AUS,STAND:STAND,MAXH:MAXH,MAXSNAP:MAXSNAP,TAG:TAG,HTEMPO:HTEMPO,NAH:NAH,VNAH:VNAH,strecke:strecke,ARTEN:ARTEN,ticks:ticks,weit:weit,lage:lage,dauer:dauer,stunden:stunden,neu:neu,befehl:befehl,schritt:schritt,
 kurz:kurz,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand,laden:laden,tx:tx,unterwegs:unterwegs,abzug:abzug,befehlFuer:befehlFuer,kampf:kampf,melden:melden,zeilen:zeilen,
 karte:karte,hundKarte:hundKarte,erzeugeWunsch:erzeugeWunsch,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=HZ;else root.AT3HATZZUG=HZ;
})(typeof self!=='undefined'?self:this);
