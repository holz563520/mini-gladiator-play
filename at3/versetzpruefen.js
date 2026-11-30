// WAS DIE DATEI TUT: Prüft im Weltkern von Arena Theory 3.0, ob die aufgehobene Arena bzw. ein Häuschen an einer Stelle Platz hätte (Schritt N12gbba, Geist beim Versetzen).
// Anfrage „versetzPruefen“ {was: 'anl'|'ein'|'aus', x, y} (Arena: neue Mitte, Häuschen: Feld) → {ok, grund, warte, r, X0, Y0, w, h}. Ändert nichts.
// Gleiche Regeln wie das echte Versetzen: Arena wie gestaltung.js warum()/attraktion.js pruefen (Leute auf der Fläche = ok mit warte 'people', der Umzug wartet dann),
// Häuschen wie attraktion.js hausPruefen (Tormodus: an der Straße, nicht vor dem Tor). r = Bildrichtung des Häuschens (Seite & 1 wie anlageFest in spiel.js).
// Kerne: nur Weltkern (und Node-Tests). Kosten: eine Anfrage je neuem Feld unter Maus oder Finger, höchstens eine offen (versetzgeist.js), Prüfung nur der Fläche
// der Anlage (Sandgrube 25 × 17 Felder), nie abhängig von der Weltgröße (Regel 14). Notausschalter ?n12gbb=0 (Antwort aus).
// Wiederverwendet: attraktion.js pruefen/hausPruefen (AR1b, N12cb), Sperrfelder wie gestaltung.js versuch (N12ga).
// N12gbbb: was 'kb' mit b = Kennung einer Bude bzw. eines Betriebsgebäudes des Komplettbaus (x, y = neue Mitte) → kbversetzen.js pruefen (gleiche Regeln wie der
// Befehl kbUmzug), Antwort dazu r = gewählte Drehung und hin = counter_not_on_path / door_blocked (passt, aber Theke bzw. Tür noch ohne Weg). Notausschalter ?n12gbbb=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n12gbb=0/.test(root.location.search||''));
function ATT(){return root.AT3ATT||(typeof module!=='undefined'&&module.exports?require('./attraktion.js'):null)}
var WX=64*9600;
function um(X){X%=WX;return X<0?X+WX:X}
function KV(){if(root.AT3KBVERSETZ)return root.AT3KBVERSETZ;if(typeof module!=='undefined'&&module.exports)return require('./kbversetzen.js');if(typeof root.importScripts==='function'){root.importScripts('kbversetzen.js'+(root.location&&root.location.search||''));return root.AT3KBVERSETZ}return null}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function pruefen(z,d){if(AUS)return{aus:true};
 if(d&&d.was==='kb'){if(typeof d.b!=='string'||!G(d.x,-WX,2*WX)||!G(d.y,0,1e9))return{ok:0,grund:'invalid'};var e=KV().pruefen(z,d.b,d.x,d.y);if(e.grund==='off')return{aus:true};return e}      // N12gbbb
 var T=ATT(),a=z.gla,r=a&&a.ar,rec=r&&r.anl;
 if(!d||['anl','ein','aus'].indexOf(d.was)<0||!G(d.x,-WX,2*WX)||!G(d.y,0,1e9))return{ok:0,grund:'invalid'};
 if(!T||!rec||rec.x<0)return{ok:0,grund:'unplaced'};var X=um(d.x),Y=d.y,A=T.ANLAGEN[rec.typ];
 if(d.was==='anl'){var X0=um(X-(A.w>>1)),Y0=Y-(A.h>>1),p=T.pruefen(z,rec,X0,Y0,[[a.mx,a.my],a.md||null]),m={X0:X0,Y0:Y0,w:A.w,h:A.h,r:0};
  if(p.ok||p.grund==='people'){m.ok=1;m.grund='';if(p.grund==='people')m.warte='people';else if(r.termin)m.warte='show';else if(r.bes)m.warte='visitors'}
  else{m.ok=0;m.grund=p.grund}return m}
 var h=T.hausPruefen(z,rec,d.was,X,Y),alt=rec[d.was];
 if(h.ok)return{ok:1,grund:'',X0:h.x,Y0:h.y,w:1,h:1,r:h.seite&1};
 return{ok:0,grund:h.grund,X0:X,Y0:Y,w:1,h:1,r:alt?alt[2]&1:0}}
function anfrage(z,d){var m;try{m=pruefen(z,d)}catch(e){m={ok:0,grund:'error'}}m.art='versetzPruefen';m.id=d.id;m.was=d.was;m.x=d.x;m.y=d.y;if(d.b)m.b=d.b;self.postMessage(m)}
var VP={pruefen:pruefen,anfrage:anfrage,an:function(v){AUS=!v}};
if(typeof module!=='undefined'&&module.exports)module.exports=VP;else root.AT3VERSETZP=VP;
})(typeof self!=='undefined'?self:this);
