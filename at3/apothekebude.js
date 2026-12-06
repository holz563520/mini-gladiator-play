// WAS DIE DATEI TUT: Apotheke als Bude im Park (AT3 Schritt N15e3b): der Plantisch bietet die Bude „apothecary-stall“ (1 × 1, Bild apotheke-*, Theke am Weg,
// kein Ein- und Ausgang, Fahrplan Regel 20) als Einzelbau an, sobald die Wirtschaft läuft (Warenmeldung mit apo) und der Park noch keine Apotheke hat.
// „Show me“ nutzt den vorhandenen Einzelbau der Buden (einzelvorschlag.js zeigen → einzelbau.js suchen/ebBauen, Geist, Confirm & build). Eingetragen wie die
// Attraktionen über root.AT3EINZEL_ATTR (einzelvorschlag.js weitere). Rechnet nichts je Bild, nur beim Öffnen des Plantischs. Notausschalter ?n15e3b=0.
(function(root){
'use strict';
var qs=root.location&&root.location.search||'',AUS=/[?&]n15e3b?=0/.test(qs),TX=null,v=(/[?&]v=[^&]*/.exec(qs)||[''])[0];
if(AUS)return;
if(root.fetch)root.fetch('sprache/apotheke-en.json'+v).then(function(r){return r.json()}).then(function(j){TX=j},function(){});
function t(k,f){return TX&&TX[k]||f}
function vorschlag(c){var k=c&&c.k,U=root.AT3APOUI,S=U&&U.stand&&U.stand();if(!k||!(k.stufe>=1)||!S)return null;
 if((k.bauten||[]).some(function(b){return b.id==='apothecary-stall'}))return null;      // gebaut oder im Bau: kein zweiter Vorschlag
 var g=c.KAT&&c.KAT['apothecary-stall'],gs=g&&g.groesse;
 return{id:'apo-bude',art:'bude',bid:'apothecary-stall',name:g?g.name:t('bude.name','Apothecary'),grund:t('bude.grund','Your runners need a counter to sell from.'),kosten:gs?gs.w*gs.h:1,ablehnen:function(){}}}
var A=root.AT3EINZEL_ATTR||(root.AT3EINZEL_ATTR={});
A['apothecary-stall']={vorschlag:vorschlag};
})(typeof window!=='undefined'?window:this);
