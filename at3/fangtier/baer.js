// WAS DIE DATEI TUT: Bären der Wildnis im Kampf (Schritt TF2b, TIERFANG_FAHRPLAN.md; Anmeldung bei fangtier.js als baer). Alle 11 Bären des Tierkatalogs mit dem fertigen Bärenkampf
// (dist/baer-kampf.js, unverändert). Einzige andere Regel: Sobald der Bär fliehen würde, gibt er auf und bleibt sitzen (Vorschlag: mit Netz 60 %, ohne 20 % gefangen).
// Stufe 0 = frisch gewürfelt (so ist seine ☠ eingemessen, B28), 6 = volle Anlage. gladiator-boden.js gehört dazu: der Kampf rechnet mit der Haltung der Liegenden.
(function(root){
'use strict';
var F=function(){return root.AT3FANGTIER};
var A=(root.AT3FANGART=root.AT3FANGART||{}).baer={art:'bear',
 dateien:{kern:['gladiator-boden','baer','baer-koepfe','baer-kampf'],bild:['tier-shots','tier-kino','loewe-shots','baer-nahkopf','baer-mini','baer-shots','baer-sound']},      // bild: nur Kampffenster (fangkampf.js); loewe-shots zeigt die Nahaufnahmen im Kinobild
 sorten:{baer:'brown',schwarzbaer:'black',grizzly:'grizzly',kuestenbaer:'kamchatka',gobibaer:'gobi',tundrabaer:'siberian',kragenbaer:'moon',eisbaer:'polar',malaienbaer:'sun',lippenbaer:'sloth',geisterbaer:'kermode'},
 fang:{netz:.6,ohne:.2},
 fertig:function(){return !!(root.BAER&&root.BAER.K)},
 erzeuge:function(w){return F()._reife(F()._wuerfle(root.BAER,w.sorte,w.seed),w.stufe)},
 bau:function(spec){return root.BAER.K.build(spec)},
 schritt:function(b){b.actors.forEach(function(a){if(!a.bear||a.g.dead)return;
  if(!a.aufgabe){if(a.mode!=='flee')return;a.aufgabe=a.fled=a.surrendered=true;var z=b.log.find(function(l){return l.text.indexOf(a.g.name+' has had enough')===0});if(z)z.text=a.g.name+' has had enough. It sits down in the mud and waits for somebody to be in charge.'}
  a.clock=a.duration+1})},      // Fluchtzeit abgelaufen: er bleibt, wo er ist
 ergebnis:function(b){var T={};b.actors.forEach(function(a){if(a.bear)T[a.unitKey]=F()._tier(b,a,root.BAER.K,a.bear,function(x){return x.bear})});return T}};
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
