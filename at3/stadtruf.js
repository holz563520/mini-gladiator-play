// WAS DIE DATEI TUT: Ruf je Stadt, sichtbar (AT3 Schritt D1, AT3_FAHRPLAN.md): self.AT3STADTRUF. Fasst zusammen, was das Spiel schon weiß, zu einem Wort je Stadt (Cursed bis Beloved) und ein bis zwei echten Gründen.
// 1) Weltkern (weltkern.js, Frage „stadtruf“): liest nur, speichert nichts. Quellen: z.gla.fa (fremdarena.js: Siege, Niederlagen, Tote ihrer Arena), z.dwi.o (dealwithit.js: Haltung, Gefälligkeiten,
//    Angeworbene, Tote, Entführte, Angefixte), z.dwi.bu (buecher.js: laufende Lügenbücher), z.leu (stadtleute.js, Kontakt-Bit 2: bestochen).
//    antwort(z, {liste, orte: [Ortsnummern, höchstens MAX], namen}) → { bekannt: [Orte mit Spuren des Spielers], orte: { k: { s Stufe 0–4, p Punkte, g: [{ id, n, nr, t, wer }] } } }. Fehlt ein Ort in orte, kennt dort niemand den Spieler.
// 2) Hauptkern: karte(el, k, o) hängt Wort und Gründe an die Stadtkarte (spiel.js), wort · gruende · frage auch für die Kartenbrille „Your name“ (gk/linsen.js). Texte: sprache/stadtruf-en.json.
// Reine Anzeige: Das Wort ändert keinen Preis, keinen Kampf und keine Haltung, niemand greift deswegen an (Spielerschutz, E15).
// Kosten: nur auf Nachfrage und nur für die gefragten Orte, nichts je Tick und nichts je Weltgröße; „liste“ geht einmal über die Orte, in denen der Spieler etwas getan hat. Notausschalter ?d1=0.
(function(root){
'use strict';
var AUS=/[?&]d1=0(?![0-9])/.test(root.location&&root.location.search||''),TAG=12000,MAX=48;
// Vorschläge (Regel 11): Punkte je Spur (je = pro Stück, max = Deckel). Niederlagen allein machen niemanden unbeliebt.
var PUNKTE={sieg:{erster:10,je:5,max:45},niederlage:{je:-3,max:9},gegner:{je:-4,max:24},bestochen:{je:8,max:20},gezwungen:{je:-6,max:18},diener:{je:4,max:12},haltung:{ab:8,max:40},
 tote:{je:-12,max:60},entfuehrt:{je:-15,max:45},sucht:{je:-4,max:16},buch:{lob:6,glaube:8,hetze:-4,stadt:3,opfer:-14}};
var STUFEN=[-40,-10,10,40];      // unter −40 Cursed, unter −10 Disliked, bis unter 10 Tolerated, ab 10 Welcome, ab 40 Beloved
function stufe(p){return p<=STUFEN[0]?0:p<=STUFEN[1]?1:p<STUFEN[2]?2:p<STUFEN[3]?3:4}

// ── 1) Weltkern ──
function je(r,n){return Math.max(-r.max,Math.min(r.max,r.je*n))}
function anzahl(o){return o?Object.keys(o).length:0}
// PM5: Tote und Entführte unter falscher Flagge (glied-wort.js, Vermerk bez [Nr, Nr, −100]) zählen dem Sündenbock, nicht uns
function unsere(O,o){var n=0;for(var nr in o||{})if(!(O.bez&&O.bez[nr+'>'+nr]===-100))n++;return n}
function arena(z){var F=root.AT3FREMDARENA;return F&&F.AUS?null:z.gla&&z.gla.fa||null}
function taten(z){var D=root.AT3DWI;return D&&D.AUS?null:z.dwi||null}
function buecher(D,tag){var B=root.AT3BUECHER;return B&&B.AUS||!D||!D.bu?[]:D.bu.filter(function(b){return b.bis>tag})}
function bestochen(z,k,nr){var e=z.leu&&z.leu.m&&z.leu.m.get(k*4194304+nr);return !!e&&!!(e.was&2)}
// Alle Spuren einer Stadt als [{id, p Punkte, n Zahl, nr Person, t Thema}], ungekürzt
function spuren(z,k,tag){var L=[],s=String(k),F=arena(z),D=taten(z),O=D&&D.o&&D.o[s],R=F&&F.ruf&&F.ruf[s],T=F&&F.tot&&F.tot[s],P=PUNKTE,nr;
 function dazu(id,p,n,mehr){var e={id:id,p:p,n:n};if(mehr)for(var x in mehr)e[x]=mehr[x];L.push(e)}
 if(R&&R[0]>0)dazu('sieg',Math.min(P.sieg.max,P.sieg.erster+P.sieg.je*(R[0]-1)),R[0]);
 if(R&&R[1]>0)dazu('niederlage',je(P.niederlage,R[1]),R[1]);
 if(T&&T.length)dazu('gegner',je(P.gegner,T.length),T.length);
 if(O){var weg=function(q){return O.tot&&O.tot[q]!=null||O.weg&&O.weg[q]!=null},b=[],g=[],d=[];
  for(nr in O.gef||{})if(O.gef[nr][1]>tag&&!weg(nr))(bestochen(z,k,+nr)?b:g).push(+nr);
  for(nr in O.pat||{})if(O.pat[nr][1]>tag&&!weg(nr))d.push(+nr);
  if(b.length)dazu('bestochen',je(P.bestochen,b.length),b.length,{nr:b[0]});
  if(g.length)dazu('gezwungen',je(P.gezwungen,g.length),g.length,{nr:g[0]});
  if(d.length)dazu('diener',je(P.diener,d.length),d.length,{nr:d[0]});
  var n=0,sum=0,gern=0,un=0,schon=b.concat(g,d);      // wer schon als Grund dasteht, zählt nur bei den Punkten mit
  for(nr in O.per||{})if(!weg(nr)){var h=O.per[nr][1]|0;n++;sum+=h;if(schon.indexOf(+nr)>=0)continue;if(h>0)gern++;else if(h<0)un++}
  if(n){var p=Math.round(sum/n*Math.min(1,n/P.haltung.ab));p=Math.max(-P.haltung.max,Math.min(P.haltung.max,p));var m=p>0?gern:p<0?un:n-schon.length;dazu(p>0?'gern':p<0?'ungern':'gemischt',p,m,m>0?null:{still:1})}
  if(n=unsere(O,O.tot))dazu('tote',je(P.tote,n),n);
  if(n=unsere(O,O.weg))dazu('entfuehrt',je(P.entfuehrt,n),n);
  if(n=anzahl(O.su))dazu('sucht',je(P.sucht,n),n)}
 buecher(D,tag).forEach(function(b){if(b.k===k&&P.buch[b.t]!=null)dazu('buch',P.buch[b.t],1,{t:b.t});if(b.t==='stadt'&&b.zk===k)dazu('buch',P.buch.opfer,1,{t:'opfer'})});
 return L}
// Eine Stadt: Stufe, Punkte und die ein bis zwei stärksten Gründe, zuerst die, die das Wort erklären. null = dort kennt ihn niemand
function ort(z,k,tag){var L=spuren(z,k,tag);if(!L.length)return null;var p=0;L.forEach(function(e){p+=e.p});p=Math.max(-100,Math.min(100,p));var s=stufe(p),v=s>2?1:s<2?-1:0;
 L.sort(function(a,b){return (v?(b.p*v>0)-(a.p*v>0):0)||Math.abs(b.p)-Math.abs(a.p)});
 return{s:s,p:p,g:L.filter(function(e){return !e.still}).slice(0,2)}}
// Orte, in denen der Spieler etwas getan hat (nicht die ganze Welt)
function bekannt(z,tag){var M={},F=arena(z),D=taten(z),k;function voll(o){for(var x in o||{})return true;return false}
 for(k in F&&F.ruf||{})if(F.ruf[k][0]+F.ruf[k][1]>0||F.tot[k]&&F.tot[k].length)M[k]=1;
 for(k in D&&D.o||{}){var O=D.o[k];if(voll(O.per)||voll(O.tot)||voll(O.weg)||voll(O.su)||voll(O.gef)||voll(O.pat))M[k]=1}
 buecher(D,tag).forEach(function(b){M[b.k]=1;if(b.t==='stadt')M[b.zk]=1});
 return Object.keys(M).map(Number).filter(function(k){return spuren(z,k,tag).length>0})}
function antwort(z,d){var a={orte:{}};if(AUS||!z)return a;var tag=Math.floor((z.tick|0)/TAG);
 (Array.isArray(d.orte)?d.orte:[]).slice(0,MAX).forEach(function(k){k=k|0;var r=ort(z,k,tag);if(r)a.orte[k]=r});if(d.liste)a.bekannt=bekannt(z,tag);return a}
// Mit Namen der Bestochenen (nur für eine Stadt): Promise. hol() lädt stadtleute.js erst, wenn wirklich ein Name gebraucht wird. Fehlt ein Name, gilt der Satz ohne Namen
function mitNamen(z,d,hol){var a=antwort(z,d),W=[],k=Object.keys(a.orte)[0],N=d.namen&&k!=null?a.orte[k].g.filter(function(e){return e.nr!=null}):[];if(!N.length)return Promise.resolve(a);var P;try{P=hol()}catch(x){P=null}if(!P)return Promise.resolve(a);
 N.forEach(function(e){W.push(P.anfrage(z,{frage:'person',k:+k,nr:e.nr,dwi:1}).then(function(r){var n=r&&r.person&&P.name(r.person);if(n)e.wer=String(n).slice(0,60)}).catch(function(){}))});
 return Promise.all(W).then(function(){return a})}

// ── 2) Hauptkern ──
var TX=null,LD=null,NR=0;
function setze(d){TX=d}
function laden(json){if(TX)return Promise.resolve(TX);return LD||(LD=json('sprache/stadtruf-en.json').then(function(d){return TX=d},function(x){LD=null;throw x}))}
function wort(r){return r?TX.stufen[r.s]:TX.unbekannt}
function grund(e){var s=e.id==='buch'?TX.buch[e.t]:TX.gruende[e.id];if(Array.isArray(s))s=e.wer&&s[2]?s[e.n>1&&s[3]?3:2]:s[e.n===1?0:1];return String(s||'').split('{wer}').join(e.wer||'').split('{n}').join(e.n).split('{m}').join(e.n-1)}
function gruende(r){return r?r.g.map(grund):[TX.niemand]}
function frage(kern,d){var m={frage:'stadtruf'};for(var x in d)m[x]=d[x];return kern&&kern.leute?kern.leute(m).then(function(a){return a&&!a.fehler?a:null}):Promise.resolve(null)}
// Stadtkarte: el = Kasten #karte, o = {kern, json, esc}. Wechselt der Spieler inzwischen die Karte, passiert nichts. Mehrfach gerufen wird ersetzt, nicht angehängt
function karte(el,k,o){if(AUS||!el||!o.kern)return Promise.resolve(false);var nr=++NR,kopf=el.firstElementChild;
 return Promise.all([laden(o.json),frage(o.kern,{orte:[k],namen:1})]).then(function(x){if(nr!==NR||el.firstElementChild!==kopf||!x[1])return false;var r=x[1].orte[k]||null,e=o.esc,alt=el.querySelector('#d1Ruf'),b=alt||document.createElement('div');
  b.id='d1Ruf';b.dataset.k=k;b.style.cssText='margin:6px 0;padding:4px 8px;border-left:6px solid '+(r?FARBEN[r.s]:'#8d8676')+';background:#0000000f';b.innerHTML=e(TX.zeile)+' <b>'+e(wort(r))+'</b>'+gruende(r).map(function(s){return '<br>'+e(s)}).join('');
  if(!alt){var vor=el.querySelector('#gkHin,#leuteKnopf');if(vor&&vor.parentNode===el){if(vor.previousElementSibling&&vor.previousElementSibling.tagName==='BR')vor.previousElementSibling.remove();el.insertBefore(b,vor)}else el.appendChild(b)}
  if(root.AT3SPIEL)root.AT3SPIEL.stadtruf={k:k,s:r?r.s:-1,wort:wort(r),g:gruende(r)};return true})}
var FARBEN=['#4a1030','#a3402f','#cdb98c','#e8a52e','#fff0a0'];      // von dunkel nach hell, auch ohne Farbsehen lesbar; das Wort steht immer dabei

var A={AUS:AUS,MAX:MAX,PUNKTE:PUNKTE,STUFEN:STUFEN,FARBEN:FARBEN,stufe:stufe,spuren:spuren,ort:ort,bekannt:bekannt,antwort:antwort,mitNamen:mitNamen,setze:setze,laden:laden,texte:function(){return TX},wort:wort,gruende:gruende,frage:frage,karte:karte};
root.AT3STADTRUF=A;if(typeof module!=='undefined'&&module.exports)module.exports=A;
})(typeof self!=='undefined'?self:this);
