// WAS DIE DATEI TUT: TS7 (TALENTSCOUT_FAHRPLAN.md): Fabians Seite „Who We Need“ im Spiel. self.AT3SCOUTMARKT. Zeichnen tut scout/bedarf.js, gerechnet wird im Weltkern (talentscout.js blick(z).markt); hier nur holen, zeigen, kaufen.
//  auf({heim}) öffnet (heim = wohin Back führt, sonst schließt Back nur) · zu() · offen(). Eingang: Knopf „Ask Fabian“ auf der Karte des Sklavenmarkts (npc.js marktKarte), der lädt diese Datei erst beim Antippen. TS5 ruft für seinen Knopf „Who we need“ dasselbe auf.
// Gekauft wird mit dem vorhandenen Befehl glaKauf {i, tag}: tag ist der Tag, den man gerade sieht. Kippt der Tag dazwischen, lehnt der Weltkern ab, und die Seite sagt es. Zweimal tippen kauft nie zweimal: Bis zur Antwort (glad.meld) ist der Knopf aus.
// Aus dem Weltkern kommt über die Kandidaten nur Fabians Wort. Name, Alter, Größe und Gewicht stehen wie immer in AT3SPIEL.glad.lot, das Gesicht malt der Kampfkern über den vorhandenen Weg (glaDaten({i}), wie die Karte des Sklavenmarkts).
// Offen: zweimal je Sekunde ein Blick, ob sich etwas geändert hat (Tag, Kandidaten, Gold, Leute, Trefferliste); gefragt und gemalt wird nur dann. Geschlossen läuft nichts. Nichts im Spielstand. Notausschalter ?ts7=0, ?ts=0.
(function(root){
'use strict';
var D=root.document;if(!D||/[?&]ts[27]?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/ludus\/[^/]*$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VS=V?'?v='+V:'';
var P=null,SEITE=null,HEIM=null,OFFEN=false,UHR=0,LADE=null,TX=null,SP=null,GESAGT={},KEY='',BILD='',NR=0,GS={},GTAG=-1,NACH=0,MELD=null,KAUF=null,mess={auf:0,aufMs:0,neu:0};
function spiel(){return root.AT3SPIEL||null}
function kern(){var s=spiel();return s&&s.kern?s.kern():null}
function glad(){var s=spiel();return s&&s.glad||null}
function warne(x){if(root.console)console.warn('TS7:',x)}
function datei(n,da){return da()?Promise.resolve():new Promise(function(ok,nein){var s=D.createElement('script');s.src=BASIS+n+VS;s.onload=function(){ok()};s.onerror=function(){nein(new Error(n))};D.head.appendChild(s)})}
function stil(){if(!D.getElementById('tsmStil')){var s=D.createElement('style');s.id='tsmStil';s.textContent='html.gmvoll #ludus4{z-index:45}html.gmvoll :is(#vbMenuKnopf,#vbLudusKnopf){visibility:hidden}';D.head.appendChild(s)}      // wie men.js: am Handy liegt die Seite über Menüknopf und Leiste
 return D.querySelector('link[data-ts]')?Promise.resolve():new Promise(function(ok){var l=D.createElement('link');l.rel='stylesheet';l.dataset.ts='1';l.href=BASIS+'scout/scout.css'+VS;l.onload=l.onerror=function(){ok()};D.head.appendChild(l)})}
function json(n){return root.fetch(BASIS+'sprache/'+n+VS).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})}
function laden(){return LADE||(LADE=Promise.all([stil(),datei('gesicht.js',function(){return root.AT3GESICHT}),datei('scout/kader.js',function(){return root.AT3SCOUTUI&&root.AT3SCOUTUI._}).then(function(){return datei('scout/bedarf.js',function(){return root.AT3SCOUTUI.bedarf})}),
  json('scout-en.json'),json('scout-sprueche-en.json'),json('scout-markt-en.json')]).then(function(r){TX=Object.assign({},r[3].texte,r[5].texte);SP=Object.assign({},r[4].texte,r[5].sprueche)}).catch(function(e){LADE=null;throw e}))}

// ── Was gerade gilt: Fabians Wort aus dem Weltkern, Name und Maße aus der Übersicht, das Gesicht je Kandidat einmal ──
function holen(){var K=kern(),nr=++NR;if(!K)return Promise.resolve(null);if(glad())gesichter(glad().heute);return K.scoutDaten().then(function(B){var m=B&&B.markt,G=glad();if(nr!==NR||!m||!G)return null;var lot=G.heute===m.heute&&G.lot||[],L=[];
  m.kand.forEach(function(k,i){var c=lot[i];if(k&&c)L.push({i:i,wort:k.wort,name:c.name,alter:c.alter,cm:c.groesse,kg:c.gewicht,preis:G.preis||100})});
  var d={tag:m.heute+1,heute:m.heute,b:m.b,linie:m.linie,still:m.still,treffer:m.treffer,gold:G.gold,markt:L,lage:L.length?'':!m.platz?'zu':m.kand.length?'weg':'unterwegs',meld:MELD,kauft:KAUF?1:0};
  gesichter(m.heute);L.forEach(function(c){c.g=GS[c.i+'|'+c.name]||null});return d})}
// Die Seite wartet nicht auf die Gesichter: gefragt wird gleichzeitig mit Fabians Wort, je Kandidat einmal am Tag; wer nachkommt, wird nachgetragen
function gesichter(tag){var K=kern(),G=glad();if(!K||!G||G.heute!==tag)return;if(GTAG!==tag){GTAG=tag;GS={}}var S=GS;(G.lot||[]).slice(0,5).forEach(function(c,i){var k=c&&i+'|'+c.name;if(!c||k in S)return;S[k]=null;K.glaDaten({i:i}).then(function(r){if(r&&r.g&&r.g.name===c.name){S[k]=r.g;nach()}else delete S[k]},function(){delete S[k]})})}
function nach(){if(NACH||!OFFEN||!DATEN)return;NACH=1;Promise.resolve().then(function(){NACH=0;if(!OFFEN||!DATEN||DATEN.heute!==GTAG)return;male(Object.assign({},DATEN,{markt:DATEN.markt.map(function(c){return c.g?c:Object.assign({},c,{g:GS[c.i+'|'+c.name]||null})})}))})}
function option(d){return{T:TX,S:SP,basis:BASIS,v:V,tag:d.tag,still:d.still,gesagt:GESAGT,sammler:function(lebt){return root.AT3GESICHT.sammler({ka:function(){return spiel().lf.anschluss()},basis:'',v:V||spiel().lf.V,still:lebt})},los:los}}
function bildVon(d){return JSON.stringify([d.tag,d.b,d.treffer,d.lage,d.meld,d.kauft,d.markt.map(function(c){return[c.i,c.name,c.wort,c.g?1:0]}),d.gold<100?0:1])}
function male(d){if(!d||!OFFEN)return;DATEN=d;if(!SEITE){BILD=bildVon(d);SEITE=root.AT3SCOUTUI.bedarf(P,d,OPT=option(d));return}var b=bildVon(d);if(b===BILD)return;BILD=b;OPT.still=d.still;mess.neu++;SEITE.neu(d)}
var DATEN=null,OPT=null;
function schluessel(){var G=glad(),K=kern(),z=K&&K.zustand&&K.zustand.scout;return G?[G.tag,G.heute,(G.lot||[]).map(function(c){return c?c.name:''}).join(),G.gold<100?0:1,Object.keys(G.per||{}).map(function(i){var p=G.per[i];return i+(p.u?'?':'')+(p.ruht?'r':'')}).join(),z&&z.bedarf,z&&z.markt].join('/'):''}
function frisch(){return holen().then(male).catch(warne)}
// Ein neuer Tag räumt die Antwort vom Vortag weg. Die Trefferliste meldet der Weltkern von selbst (zustand.scout.markt)
function blick(){if(!OFFEN)return;var G=glad();antwort();if(MELD&&G&&G.heute!==MELD.heute)MELD=null,KEY='';var k=schluessel();if(k===KEY)return;KEY=k;frisch()}

// ── Kaufen ──
function meldungen(){var G=glad();return(G&&G.meld||[]).filter(function(m){return m&&m.q==null&&!m.rk&&!m.bm&&!m.med&&!m.arena})}
function kaufe(i){var c=DATEN&&DATEN.markt[i],K=kern();if(!c||!K||KAUF)return;var L=meldungen();KAUF={c:c,vor:L.length?JSON.stringify(L[L.length-1]):'',bis:Date.now()+8000};MELD=null;male(Object.assign({},DATEN,{meld:null,kauft:1}));K.befehl('glaKauf',{i:c.i,tag:DATEN.heute})}
function antwort(){if(!KAUF)return;var L=meldungen(),m=L[L.length-1],da=m&&JSON.stringify(m)!==KAUF.vor;if(!da&&Date.now()<KAUF.bis)return;var G=glad();MELD={art:!da?'still':m.ok===1?'ok':TX['kauf.'+m.grund]?m.grund:'gone',name:KAUF.c.name,heute:G?G.heute:0};KAUF=null;KEY=''}

// ── Rahmen ──
function bauen(){if(P)return true;var L=D.getElementById('ludus4');if(!L)return false;P=D.createElement('div');P.id='tsm';P.hidden=true;P.tabIndex=-1;P.setAttribute('role','dialog');P.setAttribute('aria-label',TX['bedarf.titel']);P.style.cssText='position:fixed;inset:0;z-index:9;background:#15100d;outline:0';L.appendChild(P);
 D.addEventListener('keydown',function(e){if(e.key==='Escape'&&OFFEN&&!e.defaultPrevented){e.preventDefault();zurueck()}});
 var K=root.AT3VB&&root.AT3VB.karten;if(K&&K.dazu){K.dazu('#tsm',function(){if(OFFEN)zu()});if(K.beobachte)K.beobachte(P)}
 root.addEventListener('ludus4:unten',function(){if(OFFEN)zu()});return true}
function ruhe(an){var M=root.AT3MANN;if(M&&M.ruhe)M.ruhe(an)}
function auf(o){var t0=root.performance.now();if(!kern()||!kern().scoutDaten)return Promise.resolve(false);return laden().then(function(){if(!bauen())return false;HEIM=o&&o.heim||null;MELD=null;KAUF=null;return holen().then(function(d){if(!d)return false;
  var K=root.AT3VB&&root.AT3VB.karten;if(K&&K.zu)K.zu();[].forEach.call(D.querySelectorAll('#ludus4 .l4rahmen>.l4karte'),function(e){e.hidden=true});if(SEITE){SEITE.weg();SEITE=null}OFFEN=true;P.hidden=false;ruhe(true);KEY=schluessel();male(d);clearInterval(UHR);UHR=setInterval(blick,500);P.focus({preventScroll:true});mess.auf++;mess.aufMs=root.performance.now()-t0;return true})}).catch(function(e){warne(e);return false})}
function zu(){if(!OFFEN)return;OFFEN=false;NR++;clearInterval(UHR);if(SEITE){SEITE.weg();SEITE=null}P.hidden=true;DATEN=null;HEIM=null;KAUF=null;ruhe(false)}
function zurueck(){var h=HEIM;zu();if(h)h()}
function zumMarkt(){zu();var L=root.L4,N=root.L4NPC;if(L&&L.fokus)L.fokus('slave-market');if(N&&N.tippe&&N.haendler)N.tippe(N.haendler)}
function los(was,w){if(was==='zurueck')zurueck();else if(was==='zu')zu();else if(was==='markt')zumMarkt();else if(was==='kauf')kaufe(w)}
root.AT3SCOUTMARKT={auf:auf,zu:zu,offen:function(){return OFFEN},laden:laden,mitGesicht:function(){return !!DATEN&&DATEN.markt.every(function(c){return !!c.g})},mess:mess};
})(typeof self!=='undefined'?self:this);
