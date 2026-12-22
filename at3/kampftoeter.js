// WAS DIE DATEI TUT: Wer tötete wen mit welcher Waffe (AT3 Schritt WS4, WAFFEN_FAHRPLAN.md). Läuft im Kampfkern (kampfkern.js) und im Kampffenster (kampffenster.js) gleich,
// damit „ansehen“ und „nur Ergebnis“ nach derselben Regel zählen. 1.0 nennt im Ergebnis nur den Namen des Töters; das reicht bei Namensgleichen nicht und sagt nichts über die Waffe.
// Warum 1.0 in AT3 nichts zählt: world.js onDeath sucht die Waffe des letzten Treffers mit resolveWeapon in Inventar, Schulen und Archiv. AT3 trägt sie in g.enemyGear, also findet es
// nichts. Nur beim Urteil am Ende (b.finale) nimmt 1.0 den Gegenstand in der Hand; diese Zählung bleibt in der Kopie und verfällt (waffen.js übernimmt nie Geschichte aus einem Kampf).
// an(M): umhüllt M.worldDeath (1.0 ruft es bei jedem toten Menschen, vor dem Umfallen) und merkt am Toten {key, waffe}. Regel wie world.js onDeath: kam der letzte Treffer vom Töter,
// zählt die Waffe dieses Treffers (Bogen und Dolch werden unterschieden), sonst die in seiner Hand. Nennt 1.0 keinen Täter, sondern nur den letzten Angreifer (Urteil der Menge ohne
// Bildschirm), gilt dieser mit der Waffe seines letzten Treffers, nach einem Tritt oder Fausthieb mit der in seiner Hand. Das Urteilsschwert des Kampffensters ist kein eigenes Stück: es zählt die Waffe, die der Vollstrecker trägt. Tiere haben kein worldDeath: letzter Angreifer.
// eintragen(b, einheiten): schreibt toeterKey (Kennung der Einheit) und toeterWaffe (Kennung des Gegenstands) zu jedem Toten ins Ergebnis; '' = niemand oder Fäuste.
// BG2: Liegt ein Berüchtigter (g.notorious) lebend am Boden, stehen bei ihm bezwinger und bezwingerWaffe: der Letzte, der ihn traf (danach trifft ihn niemand mehr). Alle anderen Einheiten bleiben unverändert.
// Kosten: ein Aufruf je Tod, nichts je Bild. Verbraucht keinen Zufall, ändert keinen Kampf.
(function(root){
'use strict';
function wer(b,id){return id&&b.actors.find(function(x){return x.id===id})||null}
function mensch(a){return !!a&&!!a.g&&!a.lion&&!a.dog&&!a.hahn}
function hand(M,k){if(!mensch(k))return '';var i=M.weapon(k).item;if(!i&&k.ceremonialBlade)i=M.gear(k.g,'secondary')||M.gear(k.g,'weapon');return i&&i.id||''}
function merken(M,b,v,k){if(!b||v.at3Toeter)return;var letzter=wer(b,v.lastAttackerId),w=Object.prototype.hasOwnProperty.call(v,'lastDamageWeaponId')?v.lastDamageWeaponId||'':null;
 if(!k){k=letzter;if(!k||k===v)return;v.at3Toeter={key:k.unitKey,waffe:w||hand(M,k)};return}
 v.at3Toeter={key:k.unitKey,waffe:letzter===k&&w!=null&&!b.finale?w:hand(M,k)}}
function an(M){if(!M||M.at3Toeter)return;M.at3Toeter=true;var alt=M.worldDeath;
 M.worldDeath=function(v,k){try{merken(M,M.s.battle,v,k)}catch(e){console.warn('WS4',e)}return alt&&alt.apply(this,arguments)}}
function eintragen(M,b,einheiten){var T={};b.actors.forEach(function(a){if(!(a.g&&a.g.dead)&&!(a.hahn&&a.hahn.dead))return;var t=a.at3Toeter;
  if(!t&&!mensch(a)){var k=wer(b,a.lastAttackerId)||wer(b,a.lastAttacker);if(k&&k!==a)t={key:k.unitKey,waffe:hand(M,k)}}
  if(t)T[a.unitKey]=t});
 einheiten.forEach(function(u){var t=u.tot&&T[u.key];u.toeterKey=t?String(t.key):'';u.toeterWaffe=t?String(t.waffe):''});
 b.actors.forEach(function(a){if(!mensch(a)||!a.g.notorious||a.g.dead)return;var u=einheiten.find(function(x){return x.key===a.unitKey}),k=wer(b,a.lastAttackerId);if(u&&u.unten&&k&&k!==a){u.bezwinger=String(k.unitKey);u.bezwingerWaffe=String(a.lastDamageWeaponId||hand(M,k))}});return einheiten}
var P={an:an,eintragen:eintragen};
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3TOETER=P;
})(typeof self!=='undefined'?self:this);
