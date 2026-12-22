// WAS DIE DATEI TUT: Rinder der Wildnis im Kampf (Schritt TF2c, TIERFANG_FAHRPLAN.md; Anmeldung bei fangtier.js als rind). Alle 20 Rassen des Tierkatalogs als Stier mit dem fertigen
// Stierkampf (dist/stier-kampf.js, unverändert). In der Wildnis gibt es keine Arenamauer (wand und quetsch aus, nur für die Dauer des Schritts) und kein Tor: Sobald das Rind fliehen würde,
// gibt es auf und bleibt stehen (Vorschlag: mit Netz 70 %, ohne 25 % gefangen). Stufe 0 = frisch gewürfelt (so ist seine ☠ eingemessen, ST19), 6 = volle Anlage.
(function(root){
'use strict';
var F=function(){return root.AT3FANGTIER};
// stier-kampf.js zeigt nur BX nach außen; BY gibt es beim Zeichnen eines Zertrampelten an gladiator-boden.js weiter, dort wird es einmal abgeholt
function tiefe(){var K=root.STIER.K,B=root.GLADI_BODEN,alt;if(K._by)return K._by;alt=B.blow;B.blow=function(V,dt,E){K._by=E.BY};try{K.stampPose({},0)}finally{B.blow=alt}return K._by}
var A=(root.AT3FANGART=root.AT3FANGART||{}).rind={art:'bull',
 dateien:{kern:['gladiator-boden','stier','stier-koepfe','stier-kampf'],bild:['tier-shots','tier-kino','loewe-shots','stier-nahkopf','nah-ruestung','stier-shots','stier-shots-nah','stier-shots-stampf','stier-wunde','stier-mini']},      // bild: nur Kampffenster (fangkampf.js); loewe-shots zeigt die Nahaufnahmen im Kinobild
 sorten:{ungarnrind:'hungrey',maremmana:'maremmana',wisent:'wisent',bison:'bison',wasserbueffel:'waterbuffalo',camargue:'camargue',yak:'yak',kaffernbueffel:'cape',kangayam:'kangayam',kampfstier:'lidia',
  chianina:'chianina',watussi:'watusi',langhorn:'longhorn',zwergzebu:'minizebu',brahman:'brahman',hochlandrind:'highland',gaur:'gaur',auerochse:'aurochs',riesenbison:'latifrons',pelorovis:'pelorovis'},
 fang:{netz:.7,ohne:.25},
 fertig:function(){return !!(root.STIER&&root.STIER.K)},
 um:function(f,b){var o=root.STIER.K.OPT,w=o.wand,q=o.quetsch;o.wand=o.quetsch=0;try{return F()._grenzen(root.STIER.K.BX,tiefe(),b,f)}finally{o.wand=w;o.quetsch=q}},
 erzeuge:function(w){return F()._reife(F()._wuerfle(root.STIER,w.sorte,w.seed),w.stufe)},
 bau:function(spec){return root.STIER.K.build(spec)},
 schritt:function(b){b.actors.forEach(function(a){if(!a.stier||a.g.dead)return;
  if(!a.aufgabe){if(!a.fleeing)return;a.aufgabe=a.fled=a.surrendered=true;var z=b.log.find(function(l){return l.text.indexOf(a.g.name+' has had enough')===0});if(z)z.text=a.g.name+' has had enough. It stops, breathes, and looks for the farmer it never had.'}
  a.phase=1;a.pc=a.clock})},      // wartet mit erhobenem Kopf wie sonst vor dem Tor
 ergebnis:function(b){var T={};b.actors.forEach(function(a){if(a.stier)T[a.unitKey]=F()._tier(b,a,root.STIER.K,a.stier,function(x){return x.stier})});return T}};
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
