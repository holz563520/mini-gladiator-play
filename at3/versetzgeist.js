// WAS DIE DATEI TUT: Geist beim Versetzen in Arena Theory 3.0 (Schritt N12gbba). Nach dem Aufheben mit dem Werkzeug „Move“ (spiel.js gesTipp, N12ga) zeigt die Karte
// die Arena bzw. das Häuschen als Geist im AT3-64-Punktmuster (weltkarte.js geist, N12fa): grün = passt, rot = passt nicht, mit Grund in der Bauzeile.
// Maus: der Geist folgt dem Zeiger, ein Klick setzt ab wie bisher (Klick auf das Aufhebefeld legt zurück). Finger: ein Tipp setzt den Geist an die Stelle, mit einem
// Finger lässt er sich ziehen (zwei Finger schieben und zoomen die Karte wie immer), ein Tipp auf den Geist setzt ab, ein Tipp aufs Aufhebefeld legt zurück.
// Ob es passt, fragt die Datei den Weltkern (Anfrage versetzPruefen, versetzpruefen.js): je neuem Feld eine Anfrage, höchstens eine offen, die letzte Stelle gewinnt.
// Kerne: Hauptkern zeigt nur, gerechnet wird im Weltkern. Kosten: nichts je Bild außer dem Geist selbst (N12fa: Punktbild einmal je Zoomstufe). Notausschalter ?n12gbb=0.
// N12gbbb: auch Buden und Betriebsgebäude des Komplettbaus (v.art 'kb', A = {kb:1, id, w, h, dreh, arten: Bild je Drehung}); der Weltkern wählt die Drehung
// (Theke bzw. Tür zum Weg) und nennt sie in der Antwort (r), der Geist dreht mit. Hinweis, wenn Theke bzw. Tür noch keinen Weg haben.
// Wiederverwendet: Geist der Karte (N12fa), Aufheben/Absetzen und Meldungen von Move (N12ga), Prüfregeln der Anlage (AR1b, N12cb).
(function(root){
'use strict';
var AUS=/[?&]n12gbb=0/.test(root.location&&root.location.search||'');
var O=null,T=null,L=null,S=null,API;
function t(k,v){var s=T&&T[k]!=null?T[k]:k;if(v)for(var n in v)s=s.split('{'+n+'}').join(v[n]);return s}
function laden(o){O=o;if(AUS)return Promise.resolve(null);return L||(L=o.json('sprache/versetzen-en.json').then(function(x){T=x;return API},function(e){L=null;throw e}))}
function aktiv(s){return !!S&&S===s&&O.ist(s.v)}
function eintrag(s){var p=s.pos,A=s.A,m=s.ant&&s.ant.x===p.x&&s.ant.y===p.y?s.ant:null;
 if(s.v.art==='kb'){var d=m&&m.r!=null?m.r:A.dreh,q=(d^A.dreh)&1,w=q?A.h:A.w,h=q?A.w:A.h;return{art:A.arten[d&3],x:p.x,y:p.y,r:0,X0:p.x-(w>>1),Y0:p.y-(h>>1),w:w,h:h}}      // N12gbbb
 if(s.v.art==='anl'){var X0=p.x-(A.w>>1),Y0=p.y-(A.h>>1);return{art:A.id,x:p.x,y:p.y,r:0,X0:X0,Y0:Y0,w:A.w,h:A.h}}
 var alt=A[s.v.art],r=m&&m.r!=null?m.r:alt?alt[2]&1:0;return{art:s.v.art==='ein'?'arena-eingang':'arena-ausgang',x:p.x,y:p.y,r:r,X0:p.x,Y0:p.y,w:1,h:1}}
function zeichnen(s){var K=O.karte();if(!K||!K.geist||!aktiv(s))return;var m=s.pos&&s.ant&&s.ant.x===s.pos.x&&s.ant.y===s.pos.y?s.ant:null;if(m)s.ok=!!m.ok;
 K.geist({wege:[],bauten:s.pos?[eintrag(s)]:[],ok:s.ok,hand:true,an:function(){return aktiv(s)},tipp:function(X,Y,maus){tipp(s,X,Y,maus)},folge:function(X,Y,zug){s.maus=!zug;setzen(s,X,Y)},innen:function(X,Y){return innen(s,X,Y)}})}
function innen(s,X,Y){if(!s.pos)return false;var e=eintrag(s),dx=X-e.X0,dy=Y-e.Y0;if(e.w===1)return Math.abs(dx)<=1&&Math.abs(dy)<=1;      // Häuschen: ein Feld drumherum für den Finger
 return dx>=0&&dx<e.w&&dy>=0&&dy<e.h}
function text(s){var m=s.ant;if(!m||!s.pos||m.x!==s.pos.x||m.y!==s.pos.y)return;var v=s.v;
 if(s.pos.x===v.x&&s.pos.y===v.y&&!s.maus){O.info(t('zurueck'));return}
 if(m.ok)O.info(m.warte?t('warte.'+m.warte):t(s.maus?'passt.maus':'passt.finger'));else O.info(m.grund==='nothing'?t('nichts'):t('nein',{g:O.grund(m.grund)}));
 if(m.ok&&m.hin&&!m.warte)O.info(t('hin.'+m.hin)+' '+t(s.maus?'passt.maus':'passt.finger'))}      // N12gbbb
function fragen(s){var K=O.kern();if(!K||!K.versetzPruefen||!s.pos||s.frage)return;s.frage=true;var q={was:s.v.art,x:s.pos.x,y:s.pos.y};if(s.v.art==='kb')q.b=s.A.id;
 K.versetzPruefen(q).then(function(m){s.frage=false;if(!aktiv(s))return;if(s.pos.x!==q.x||s.pos.y!==q.y){fragen(s);return}      // inzwischen weiter: nur die letzte Stelle zählt
  if(m&&!m.aus){s.ant=m;s.n=(s.n|0)+1}zeichnen(s);text(s)})}
function setzen(s,X,Y){if(!aktiv(s))return;if(s.pos&&s.pos.x===X&&s.pos.y===Y)return;s.pos={x:X,y:Y};zeichnen(s);fragen(s)}
function tipp(s,X,Y,maus){if(!aktiv(s))return;s.maus=!!maus;var v=s.v;
 if(maus){ablegen(s,{x:X,y:Y});return}                                                    // Maus: Klick setzt ab wie bisher (N12ga)
 if(s.pos&&innen(s,X,Y)){ablegen(s,{x:s.pos.x,y:s.pos.y});return}                       // Finger: Tipp auf den Geist setzt ab
 if(X===v.x&&Y===v.y&&!s.pos){ablegen(s,{x:X,y:Y});return}                              // noch kein Geist: Tipp aufs Aufhebefeld legt zurück
 setzen(s,X,Y)}
function ablegen(s,f){stop();O.ablegen(f)}
function start(v,A){stop();if(AUS||!O||!v||!A)return;S={v:v,A:A,pos:null,ok:true,ant:null,frage:false,maus:false};zeichnen(S)}
function stop(){var s=S;S=null;if(s&&O){var K=O.karte();if(K&&K.geist)K.geist(null)}}
API={laden:laden,start:start,stop:stop,zustand:function(){return S?{art:S.v.art,pos:S.pos,ok:S.ok,ant:S.ant,n:S.n|0}:null}};
root.AT3VERSETZGEIST=API;
})(typeof self!=='undefined'?self:this);
