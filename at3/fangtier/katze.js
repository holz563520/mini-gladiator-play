// WAS DIE DATEI TUT: Raubkatzen der Wildnis im Kampf (Schritt TF2d, TIERFANG_FAHRPLAN.md; Anmeldung bei fangtier.js als katze). Alle 18 Katzen der Weltkarte mit dem fertigen Katzenkampf
// (dist/katze-kampf.js, unverändert), samt Beine wegschlagen (Geparde), Sprung ins Gesicht (Luchs und Kleinkatzen) und Halsstich (Säbelzahn). Stufe 0 = frisch gewürfelt (so ist die Sorte
// eingemessen, KA25), 6 = volle Anlage. Zwei andere Regeln: 1. In der Wildnis gibt es einen Ausweg, darum gilt die Aufgabeschwelle nach Mut (giveUp, im Katzenkampf nur gegen andere Katzen)
// immer; will sie fliehen, gibt sie auf (Vorschlag: mit Netz 50 %, ohne 15 % gefangen). Ohne das kämpften 14 der 18 Arten bis zum Tod. 2. Versperrt ihr der Rand des
// eckigen Felds oder ein Baum den Platz an der Kehle, zieht sie ihr Opfer davon weg; sonst stand sie bis zum Ablauf der Zeit über ihm.
// Der Löwe der Arena (loewe-katze.js) nutzt denselben Katzenkampf ohne die drei Zusatzangriffe und ohne Abwehr am Boden: Sie hängen nur in Kämpfen der Wildnis daran (um), davor und danach nicht.
(function(root){
'use strict';
var F=function(){return root.AT3FANGTIER},KK=function(){return root.KATZE&&root.KATZE.K},ZUSATZ=['TR','FJ','SB','bodenStep'];
var ZUG={ab:.8,tempo:45,rand:20};      // nach so vielen Sekunden ohne Biss zieht sie, Bildpunkte je Sekunde, so nah am Rand steht sie an
var schon=!!(KK()&&KK().bodenStep);      // Abwehr am Boden gehört schon dem Löwen (Kampffenster, Probekern)
function da(){var K=KK();return !!(K&&K.LD&&(K._wild||K.TR&&K.FJ&&K.SB&&K.bodenStep))}
// einmal, sobald alles geladen ist: Zusätze vom Katzenkampf abhängen und merken
function zusatz(){var K=KK();if(K._wild)return K._wild;var T=K._wild={};ZUSATZ.forEach(function(n){T[n]=K[n];if(n!=='bodenStep'||!schon)K[n]=null});return T}
// Kommt sie nicht an die Kehle: Opfer vom Feldrand zur Mitte, sonst vom Baum oder Fels weg, der ihr im Weg steht (nie in ein anderes Hindernis hinein)
function ziehe(b,a){var X=KK().I.BX,V=b.actors.find(function(v){return v.id===a.victim&&v.pinnedBy===a.id});if(!V)return;
 var s=a.x<X[0]+ZUG.rand?1:a.x>X[1]-ZUG.rand?-1:0,o=s?null:b.obstacles.find(function(o){return o.hp>0&&Math.hypot(a.x-o.x,a.y-o.y)<o.r+a.r+12});
 if(o)s=V.x<o.x?-1:1;var x=V.x+s*ZUG.tempo/60;
 if(s&&!b.obstacles.some(function(q){return q.hp>0&&Math.hypot(x-q.x,V.y-q.y)<Math.min(q.r+(V.r||14),Math.hypot(V.x-q.x,V.y-q.y))}))V.x=x}
var A=(root.AT3FANGART=root.AT3FANGART||{}).katze={art:'cat',
 dateien:{kern:['gladiator-boden','katze','katze-koepfe','katze-kampf','katze-beinzug','katze-beinschlag','katze-gesicht','katze-saebel','katze-boden'],
  bild:['tier-shots','tier-kino','katze-sound','katze-nahkopf','katze-shots','katze-tod','loewe-shots','katze-mini']},      // bild: nur Kampffenster (fangkampf.js); loewe-shots zeigt die Nahaufnahmen im Kinobild
 sorten:{loewe:'masai',weissloewe:'whitelion',luchs:'lynx',rotluchs:'bobcat',karakal:'caracal',serval:'serval',puma:'patagonian',gepard:'cheetah',koenigsgepard:'kingcheetah',leopard:'leopard',schwarzpanther:'blackpanther',
  schneeleopard:'snow',nebelparder:'clouded',jaguar:'pantanal',urwaldjaguar:'jaguar',tiger:'bengal',schneetiger:'siberian',saebelzahn:'smilodon'},
 fang:{netz:.5,ohne:.15},
 fertig:function(){if(!da())return false;zusatz();return true},
 um:function(f,b){var K=KK(),T=zusatz(),tear=K.OPT.tear,alt=ZUSATZ.map(function(n){return K[n]});ZUSATZ.forEach(function(n){K[n]=T[n]});K.OPT.tear=1;      // loewe-katze.js stellt das Abreißen für die Arena höher
  try{return F()._grenzen(K.I.BX,K.I.BY,b,f)}finally{ZUSATZ.forEach(function(n,i){K[n]=alt[i]});K.OPT.tear=tear}},
 erzeuge:function(w){if(da())zusatz();return F()._reife(F()._wuerfle(root.KATZE,w.sorte,w.seed),w.stufe)},
 bau:function(spec){var b=KK().build(spec);b.actors.forEach(function(a){if(a.katze)a.catHitAt=1e9});return b},      // zuletzt von einer Katze getroffen = immer: die Aufgabeschwelle gilt
 schritt:function(b){b.actors.forEach(function(a){if(!a.katze||a.g.dead)return;
  if(a.mode==='pin'&&a.phase===0&&a.clock>ZUG.ab)ziehe(b,a);
  if(!a.aufgabe){if(a.mode!=='flee'&&!a.fled)return;a.aufgabe=a.fled=a.surrendered=true;var z=b.log.find(function(l){return l.text.indexOf(a.g.name+' has had enough')===0});if(z)z.text=a.g.name+' has had enough. It sits down, looks past everybody and pretends this was its own idea.'}
  if(a.mode==='flee')a.clock=a.duration+1})},      // Fluchtzeit abgelaufen: sie bleibt, wo sie ist
 ergebnis:function(b){var T={};b.actors.forEach(function(a){if(a.katze)T[a.unitKey]=F()._tier(b,a,KK(),a.katze,function(x){return x.katze});else if(a.g)delete a.g.flayed});return T}};      // abgezogenes Gesicht nicht in den Spielstand (L4b)
if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:globalThis);
