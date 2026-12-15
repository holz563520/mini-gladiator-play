// WAS DIE DATEI TUT: Ludus-Gebäude im Park (AT3 Schritt B4, Phase B; Neuausrichtung E26: nur Arena-Gelände): Training Yard, Infirmary, Armoury, Cells als Betriebsgebäude
// mit einer Tür am Weg (Regel 20). Kampfgrube und Sklavenmarkt gibt es schon als Attraktionen (N12k1, N12k6). Zwei Teile in einer Datei:
// (1) Weltkern: stufen(z) zählt die fertigen Gebäude aller eigenen Parks (z.kb, ruhende Parks in z.prk) und gibt die passenden Gebäudestufen von 1.0 (data.js buildings):
//     Infirmary → hospital 1 (Krankenstation: +1 natürliche Heilung je Tag, gladiatoren.js heil → KK.heile), Training Yard → training, strength, endurance 1 und
//     Armoury → weapons, archery 1 (je +3 % Lerntempo im Arenakampf, arena.js daten → Kampffenster und KK.arena). Mehrere gleiche zählen nicht mehr (höchstens 1).
//     Cells: was am Ende des Tages am Sklavenmarkt unverkauft bleibt, wandert von selbst in bis zu ZELLEN Zellen und bleibt HALT Spieltage (nachschub, gladiatoren.js glaLot);
//     gekauft wird im vorhandenen Marktfenster (Reiter nach I–V) zum selben Preis wie sonst. Ohne Cells gehen die Unverkauften wie bisher (1.0).
// (2) Hauptkern: Vorschläge am Plantisch (root.AT3EINZEL_ATTR wie apothekebude.js, je Gebäude ab Parkstufe AB, höchstens eins je Park), „Show me“ nutzt den Einzelbau
//     (einzelbau.js LUDUS). Antippen zeigt eine kleine Karte mit Wirkung; Cells öffnen das Marktfenster, wenn jemand einsitzt.
// Alles läuft ohne Handgriff (Regel 18). Kerne: Weltkern nur je Spieltag bzw. Nachfrage, nichts je Tick, nichts wächst mit der Welt (Regel 14).
// Notausschalter ?b4=0 (keine Vorschläge, keine Wirkung). ?ludusFrei=1 bietet alle ab Parkstufe 1 an (Test). Zahlen sind Vorschläge (Regel 11).
// LB0 (LUDUSBAU_FAHRPLAN.md, Thomas 15.12.2026): Ludus wie 1.0, keine Gebäudeboni. Wirkungen (Heilung, Lerntempo) und Zellen sind aus, auch in alten Ständen
// (Einsitzende werden beim Laden nicht übernommen, Unverkaufte gehen wie in 1.0), keine Vorschläge am Plantisch, Karte ohne Wirkungszeile. ?lb=0 zeigt alles wie vorher.
(function(root){
'use strict';
var qs=root.location&&root.location.search||'',AUS=/[?&]b4=0/.test(qs),FREI=/[?&]ludusFrei=1/.test(qs),LB0=!/[?&]lb=0/.test(qs)&&!(typeof process!=='undefined'&&process.env&&process.env.LB==='0');      // LB0; in Node LB=0 wie ?lb=0 (alte Tests at3-b4)
var YARD='training-yard',INF='infirmary',ARM='waffenkammer',CEL='cells',IDS=[YARD,INF,ARM,CEL];
var AB={},ZELLEN=3,HALT=3;AB[YARD]=1;AB[INF]=2;AB[ARM]=2;AB[CEL]=3;      // ab dieser Parkstufe vorgeschlagen; Zellen wie im Bild; Spieltage in der Zelle (Vorschläge)
// ── Weltkern ──
function steht(z,id){function in_(k){return !!k&&!!k.bauten&&k.bauten.some(function(b){return b.id===id&&!!b.fertig})}
 if(AUS||LB0||!z)return false;return in_(z.kb)||!!(z.prk&&z.prk.n.some(function(p){return in_(p.kb)}))}
function stufen(z){var y=steht(z,YARD)?1:0,w=steht(z,ARM)?1:0;return{hospital:steht(z,INF)?1:0,training:y,strength:y,endurance:y,weapons:w,archery:w}}
function heilung(z){return steht(z,INF)?1:0}
function lernen(z){var s=stufen(z);return{training:s.training,strength:s.strength,endurance:s.endurance,weapons:s.weapons,archery:s.archery}}
// Neuer Markttag d: abgelaufene Zellen leeren, dann Unverkaufte (lot = Angebot von gestern) in freie Zellen. Gibt die neue Liste [{r:Kandidat, bis:Spieltag}|null …] zurück
function nachschub(z,alt,lot,d){if(!steht(z,CEL))return[];var L=(alt||[]).filter(function(e){return e&&e.bis>=d});
 (lot||[]).forEach(function(r){if(r&&L.length<ZELLEN)L.push({r:r,bis:d+HALT-1})});return L}
// Spielstand: fehlt in alten Ständen
function ausStand(L,okR){if(LB0||!Array.isArray(L))return[];      // LB0: Zellen aus
 return L.filter(function(e){return e===null||(e&&e.r&&okR(e.r)&&typeof e.bis==='number'&&e.bis===Math.floor(e.bis)&&e.bis>=0)}).slice(0,ZELLEN)}
// ── Hauptkern: Vorschläge am Plantisch ──
var TX=null;
function t(k,w){var s=TX&&TX[k]||'';for(var n in w||{})s=s.split('{'+n+'}').join(w[n]);return s}
function vorschlag(id){return function(c){var k=c&&c.k;if(AUS||LB0||!TX||!k||!(k.stufe>=(FREI?1:AB[id])))return null;
 if((k.bauten||[]).some(function(b){return b.id===id}))return null;      // steht schon oder ist im Bau
 var g=c.KAT&&c.KAT[id];if(!g)return null;var m=TX['flaeche.'+id]||[6,6];
 return{id:'lb-'+id,art:'tuer',bid:id,name:g.name,grund:t('grund.'+id),info:t('info'),inhalt:function(b,w){return t('inhalt',{b:b,w:w.w,h:w.h})+(w.wege&&w.wege.length?' '+t('zuweg',{n:w.wege.length/3}):'')},kosten:m[0]*m[1],ablehnen:function(){}}}}
// Karte beim Antippen eines fertigen Gebäudes. b = {id}, o = {el, esc, glad, markt(i), medicus(), titel}; gibt true, wenn das Gebäude hierher gehört
function karte(b,o){if(AUS||!b||IDS.indexOf(b.id)<0||!TX)return false;var G=o.glad||{},h='<b>'+o.esc(o.name)+'</b><br><span class="leise">'+o.esc(t('text.'+b.id))+'</span><br>',kn='',P=G.per||{},n=0,r=0,i;
 if(LB0){if(b.id===INF){for(i in P){if(P[i].hp<100)n++;if(P[i].ruht)r++}h+=o.esc(t(n?'inf.da':'inf.leer',{n:n,r:r}));if(n&&G.medicus)kn='<button class="knopf klein" id="lbMed">'+o.esc(t('inf.knopf'))+'</button>'}}      // LB0: keine Wirkung, keine Zellen
 else if(b.id===CEL){var Z=G.zellen||[],da=Z.filter(Boolean);if(da.length){h+=o.esc(t('cells.da',{n:da.length,m:ZELLEN}))+Z.map(function(e){return e?'<br>· '+o.esc(t('cells.zeile',{n:e.name,a:e.alter,o:e.ort||'?',t:Math.max(1,e.bis-G.heute+1)})):''}).join('');
   kn='<button class="knopf klein" id="lbMarkt">'+o.esc(t('cells.knopf'))+'</button>'}else h+=o.esc(t('cells.leer',{m:ZELLEN,t:HALT}))}
 else if(b.id===INF){for(i in P){if(P[i].hp<100)n++;if(P[i].ruht)r++}h+=o.esc(t('wirkung.'+b.id))+'<br>'+o.esc(t(n?'inf.da':'inf.leer',{n:n,r:r}));if(n&&G.medicus)kn='<button class="knopf klein" id="lbMed">'+o.esc(t('inf.knopf'))+'</button>'}
 else h+=o.esc(t('wirkung.'+b.id));
 o.el.innerHTML=h+(kn?'<br>'+kn:'');var q=o.el.querySelector('#lbMarkt');if(q)q.onclick=function(){var j=(G.zellen||[]).findIndex(Boolean);o.markt(G.lot&&G.lot.length?G.lot.length-(G.zellen||[]).length+j:0)};
 q=o.el.querySelector('#lbMed');if(q)q.onclick=o.medicus;return true}
var API={IDS:IDS,AB:AB,ZELLEN:ZELLEN,HALT:HALT,steht:steht,stufen:stufen,heilung:heilung,lernen:lernen,nachschub:nachschub,ausStand:ausStand,vorschlag:vorschlag,karte:karte,
 texte:function(x){if(x)TX=x;return TX},aus:function(v){if(v!=null)AUS=!!v;return AUS},lb0:function(v){if(v!=null)LB0=!!v;return LB0}};
if(typeof module!=='undefined'&&module.exports){module.exports=API;return}
root.AT3LUDUSB=API;
if(root.document&&!AUS){var A=root.AT3EINZEL_ATTR||(root.AT3EINZEL_ATTR={});IDS.forEach(function(id){A[id]={vorschlag:vorschlag(id)}});
 root.fetch('sprache/ludusbauten-en.json'+(/[?&]v=[^&]*/.exec(qs)||[''])[0].replace(/^&/,'?')).then(function(r){return r.json()}).then(function(j){TX=j},function(e){console.warn('Ludus buildings:',e)})}
})(typeof self!=='undefined'?self:this);
