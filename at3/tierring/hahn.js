// WAS DIE DATEI TUT: Hahn gegen Hahn im Turnierring (Schritt TK6, TIERTURNIER_FAHRPLAN.md; self.AT3RINGHAHN, meldet sich als AT3TIERRING.art.hahn an). Nur Rechnung, keine Oberfläche.
// Gekämpft wird mit dem Hahn aus der Arena (hahn-arena.js, unverändert), also Schritt für Schritt wie in der Übung. Neu ist nur, wann Schluss ist und wer sterben kann.
//
// Ende: Es geht immer bis zum K. o. Das Handtuch trennt hier nicht, denn ein Hahn fällt in einem Augenblick (gemessen: gleich viele Tote mit Trennen unter 25, 35, 45 %).
//  Es schützt stattdessen wie in bosstier.js: Mit jedem Handtuch (45 bis 15) fallen Kopf, Hals und Brust nie auf 0 (es bleibt 1) und das Blut nie unter 9. Der Treffer, der tödlich wäre, ist das K. o.
//  Nur eine Seite mit tuch 0 (No towel) kann sterben. Der Kampf ist mit und ohne Handtuch bis zu diesem Treffer derselbe, darum kostet das Handtuch keinen Sieg.
//  ende: 'ko' | 'tot' | 'zeit' (120 s, der gesündere gewinnt) | 'tuch' nur, wenn der Spieler selbst wirft (halt, Towel now). stand().tuch ist immer [0, 0], eine Grenze gibt es nicht.
// Auftrag: wie tierring.js, a und b bringen den Hahn mit wie in tieruebung.js: {key, klasse:'hahn', sorte, seed, stufe, hp, hahn: schlanke Form aus hahn/rassen.js} (eigener aus dem Hof, fremder aus
//  AT3TIERFELD.hahn). Seine Wunden bringt er mit. hp darf ihn nur schwächer machen, nie heilen, sonst käme er gesünder vom Turnier heim. Dazu wahlweise tag = Tag der Welt für Wunden und Verlauf.
// Ergebnis: wie tierring.js, bei a dazu lern {'moves:peck':0.2, …} (gelernt wie in der Arena aus 1.0), hahn (schlank, nach dem Kampf, alles vermerkt) und kills.
// Buchung im Weltkern: hahnhof.js befehl(z, 'huErgebnis', AT3RINGHAHN.befehl(auftrag, ergebnis, {q, k, tag, id})), je k genau einmal, Preis 0 (das Preisgeld zahlt das Turnier).
//  Das Gelernte steckt schon in hahn: danach NICHT noch einmal lerne() aufrufen. befehl() braucht weder tierring.js noch Kampfdateien.
// Kosten: nichts, bis ein Hahn in den Ring geht. Notausschalter ?tk6=0, ?tk=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]tk6?=0(?![0-9])/.test(root.location.search||''));
var REST=1,BLUT=9,SEK=120,LEBEN=['head','neck','chest'];      // REST, BLUT wie milde() in bosstier.js; LEBEN: die Teile, deren Ende in hahn-arena.js den Tod bedeutet
function kopie(x){return JSON.parse(JSON.stringify(x))}
// Fängt nur das Tödliche ab: Was auf unter alarm fiele, bleibt auf min stehen und meldet sich. Alles darüber bleibt genau, wie es kam
function boden(o,k,min,alarm,meld){var v=+o[k];Object.defineProperty(o,k,{configurable:true,enumerable:true,get:function(){return v},set:function(x){if(x>alarm)v=x;else{v=min;meld()}}})}
function gesund(a){return root.CF.health(a.hahn)}
function hahn(w,t){if(!t||t.klasse!=='hahn'||!t.hahn)throw new Error('tierring: '+(t&&t.klasse)+' passt nicht zur Sorte, ein Hahn bringt sich selbst mit (Feld hahn)');
 var R=root.AT3HAHN.voll(root.CF,kopie(t.hahn)),h=root.CF.health(R),hp=t.hp==null?100:Math.max(1,Math.min(100,+t.hp||0));
 if(hp<Math.round(h))for(var p in R.body)R.body[p].hp*=hp/h;return R}
function bau(w){var U=[w.a,w.b].map(function(t,i){return{kind:'rooster',key:i?'b':'a',row:'front',R:hahn(w,t)}});
 root.HahnArena.resetScene();var b=root.AN.build({blue:[U[0]],red:[U[1]],title:'The Ring',small:true});b.id='tk6-'+(w.seed>>>0);b.obstacles=[];b.actors.forEach(function(a){a.x=520+(a.team?70:-70);a.y=390});return b}
function sicher(w,i){var t=w.tuch&&w.tuch[i];return t==null||+t>0}
function start(b){var R=b.ring;R.tuch=[0,0];R.faellt=[0,0];
 [R.a,R.b].forEach(function(a,i){if(!sicher(R.w,i))return;var um=function(){R.faellt[i]=1};LEBEN.forEach(function(p){boden(a.g.body[p],'hp',REST,0,um)});boden(a.g,'blood',BLUT,BLUT,um)})}
// Der Treffer, der ohne Handtuch getötet hätte, legt ihn hin
function schritt(b){var R=b.ring;[R.a,R.b].forEach(function(a,i){if(R.faellt[i]&&!a.down){a.down=true;a.state='fallen';a.reason='kampfunfähig'}})}
function besser(b){var x=gesund(b.ring.a),y=gesund(b.ring.b);return x===y?-1:x>y?0:1}
function ende(b){var A=b.ring.a,B=b.ring.b,t0=!!A.g.dead,t1=!!B.g.dead,o0=t0||!!A.down,o1=t1||!!B.down;
 if(o0||o1)return{ende:t0||t1?'tot':'ko',sieger:o0!==o1?(o0?1:0):t0!==t1?(t0?1:0):t0?-1:besser(b)};
 return b.ring.n>=SEK*60||b.ende?{ende:'zeit',sieger:besser(b)}:null}
// Einmal nach dem Schluss: was 1.0 nach einem Kampf am Hahn vermerkt (Wunden, Verlauf, Erschöpfung, Erste Hilfe), mit der vorhandenen Regel aus hahn/anschluss.js
function buche(b){var R=b.ring,A=R.a,tag=R.w.tag,AN=root.AT3HAHNAN,zurueck;if(R.buch)return R.buch;
 if(tag!=null)[A,R.b].forEach(function(a){for(var p in a.hahn.body)a.hahn.body[p].marks.forEach(function(m){if(m.time!=null)m.day=tag})});      // im Kampf gesetzte Wundmale: Tag der Welt
 var lern=kopie(A.hs.learning),hp=A.g.dead?0:Math.max(1,Math.min(100,Math.round(gesund(A)))),kills=R.b.g.dead?1:0;A.kills=kills;R.b.kills=A.g.dead?1:0;
 zurueck=AN.tag(tag);try{AN.buchen(root.MG,b,{winner:R.sieger,units:[]},{ohneBild:true})}finally{zurueck()}
 return R.buch={hp:hp,lern:lern,hahn:kopie(root.AT3HAHN.schlank(A.hahn,root.CF)),kills:kills}}
function ergebnis(b,e){if(!b.ring.ende)return e;var x=buche(b);e.a={hp:x.hp,tot:e.a.tot,lern:kopie(x.lern),hahn:kopie(x.hahn),kills:x.kills};return e}
var DATEI=[['AT3HAHN','at3/hahn/rassen'],['AT3HAHNAN','at3/hahn/anschluss']];
var ART={kann:function(){return !AUS},get dateien(){return DATEI.filter(function(d){return !root[d[0]]}).map(function(d){return d[1]})},bau:bau,start:start,schritt:schritt,ende:ende,gesund:gesund,ergebnis:ergebnis,sek:SEK};
// Daten für huErgebnis (hahnhof.js). o.id: Kennung im Hof, auch als 't:hahn:<id>'; fehlt sie, gilt key des eigenen Hahns
function befehl(w,e,o){var id=String(o.id==null?w.a.key:o.id).replace(/^t:hahn:/,''),B={q:o.q,k:o.k,sieg:e.sieger===0?1:0,preis:0,haehne:[{id:id,hahn:e.a.hahn,kills:e.a.kills}]},t=o.tag==null?w.tag:o.tag;if(t!=null)B.tag=t;return B}

if(root.AT3TIERRING)root.AT3TIERRING.art.hahn=ART;
var T={AUS:AUS,befehl:befehl,ART:ART};root.AT3RINGHAHN=T;if(typeof module!=='undefined'&&module.exports)module.exports=T;
})(typeof self!=='undefined'?self:globalThis);
