// WAS DIE DATEI TUT: Zugtiere (AT3 Schritt T6b, Phase T, Regel 24: nur gefangene Tiere, nie gekauft). Ein gefangenes Rind aus der Tierschau (z.tsc.tiere,
// Käfig 'stier', gefangen über wildfang.js) kann ins Joch eines Ochsenkarrens (karren.js). Ein Karren mit echtem Rind fährt um einen kleinen Zuschlag schneller
// (aus Kraft, Ausdauer und Wildheit des Rinds, Zahlen in daten/zugtier.json, Vorschläge nach Regel 11); ohne Rind fährt er genau wie bisher.
// Spielzustand steht am Tier selbst (im Spielstand des Wildfangs, z.gla.wf.tiere): joch = Karren-Nummer (eingespannt), joch = -1 (der Spieler will es nicht im Joch),
// jh = 1 (von Hand eingespannt, die Automatik tauscht es nicht aus). Fehlen die Felder (alte Stände), ist das Tier frei.
// Automatik (Regel 18, an, solange der Spieler nichts anderes will): alle `pruef` Ticks bekommen Karren ohne Rind das leistungsstärkste freie Rind, der Karren mit
// der meisten Arbeit zuerst; ein stärkeres freies Rind löst ein schwächeres ab, das die Automatik eingespannt hat.
// Zwei Teile in einer Datei (wie wildfang.js):
// 1) Weltkern: schritt(z) (aus kern.js), Befehl zugtier {id, an: 1|0, kid?}, zuschlag(z, kid) für karren.js, abdruck, kurz(z, kid) für die Frage „zugtier“.
// 2) Hauptkern: karte(k, o) hängt an die Karrenkarte die Zeile „Pulled by …“ mit Knöpfen an (nur wenn es Rinder gibt; sonst bleibt die Karte wie bisher).
// Eingespannte Rinder fressen weiter (tierfutter.js zählt sie) und stehen nicht in der Tierschau (tierschau.js gefangene).
// Kerne: Rechnung im Weltkern (Regel 13), Hauptkern nur Frage, Text, Befehl. Kosten (Regel 14): je Prüfung höchstens 64 Gefangene × 64 Karren, je Tick und
// fahrendem Karren ein Blick in höchstens 64 Einträge, nur wenn es Gefangene gibt; nichts wächst mit der Welt. Notausschalter ?t6b=0 (Felder werden übergangen).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]t6b=0/.test(root.location.search||''));
var M31=2147483647, DAT=null, PC=new Map();
function lade(){if(typeof module!=='undefined'&&module.exports)return require('./daten/zugtier.json');
 var x=new XMLHttpRequest();x.open('GET','daten/zugtier.json'+(root.location&&root.location.search||''),false);x.send();return JSON.parse(x.responseText)}
function D(){if(!DAT)DAT=lade();return DAT}
function setzeDaten(j){DAT=j;PC.clear();return DAT}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function TI(){if(root.AT3TIERE)return root.AT3TIERE;if(typeof module!=='undefined'&&module.exports)return require('./tiere.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('tiere.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3TIERE||null}

// ── 1) Weltkern ──
// Gefangene: die Liste des Wildfangs (gespeichert, z.gla.wf.tiere); z.tsc.tiere zeigt im Lauf auf dieselbe Liste
function liste(z){if(!z)return null;var w=z.gla&&z.gla.wf;if(w&&Array.isArray(w.tiere))return w.tiere;return z.tsc&&Array.isArray(z.tsc.tiere)?z.tsc.tiere:null}
function rind(t){return !!t&&t.art==='stier'&&t.gefangen===1}
// MV7a: Rinder im Stall (ochsenstall.js, z.ost) ziehen die Fuhren am Markt; wer dort wohnt oder unterwegs ist, kommt nicht ins Park-Joch
function weg(z,t){var o=z&&z.ost&&z.ost.t[t.id];return !!o&&(o.o===1||o.k>0)}
function art(t){var T=TI(),A=T?T.D().arten:null;return A&&A[t.wa]||null}
// Werte fest aus Seed und Art (der Wildfang merkt sich nur Seed und Stufe)
var WI={kraft:0,tempo:1,ausdauer:2,wild:3};      // Reihenfolge der Werte in tiere.js (D().arten[i].werte)
function wert(t,s,k,salz){var r=s&&s.werte&&s.werte[WI[k]];if(!r)return 50;return r[0]+mix((t.seed>>>0)^salz)%(r[1]-r[0]+1)}
function werte(t){var s=art(t);return{kraft:wert(t,s,'kraft',0x6b72),tempo:wert(t,s,'tempo',0x7465),ausdauer:wert(t,s,'ausdauer',0x6175),wild:wert(t,s,'wild',0x7769)}}
function prozent(t){var key=(t.seed>>>0)+':'+t.wa;if(PC.has(key))return PC.get(key);var d=D(),w=werte(t),
  p=d.basis+Math.floor((w.kraft-d.kraftAb)/d.kraftTeiler)+Math.floor((w.ausdauer-d.ausdauerAb)/d.ausdauerTeiler)-Math.floor((w.wild-d.wildAb)/d.wildTeiler);
 p=p<d.min?d.min:p>d.max?d.max:p;if(PC.size>256)PC.clear();PC.set(key,p);return p}
// Zuschlag in % für den Karren kid (0 = kein Rind im Joch); karren.js fragt je fahrendem Karren
function zuschlag(z,kid){if(AUS)return 0;var L=liste(z);if(!L||!L.length)return 0;
 for(var i=0;i<L.length;i++){var t=L[i];if(t.joch===kid&&rind(t))return prozent(t)}return 0}
function arbeit(c){return(c.pf?c.pf.length>>1:0)+(c.fracht?D().fracht:0)}
function besser(a,b){return prozent(b)-prozent(a)||(a.id<b.id?-1:a.id>b.id?1:0)}
// Einteilen: ungültige Joche lösen, Karren ohne Rind bekommen das stärkste freie, stärkere freie lösen schwächere der Automatik ab
function einteilen(z){var L=liste(z);if(!L||!L.length)return false;var g=z.kar,K={},beleg={},ch=false,i;
 if(g)for(i=0;i<g.k.length;i++)K[g.k[i].id]=g.k[i];
 L.forEach(function(t){if(t.joch==null)return;
  if(!(t.joch===-1||ganz(t.joch,1,M31))||(t.joch>0&&(!rind(t)||weg(z,t)||!K[t.joch]||beleg[t.joch]))){delete t.joch;delete t.jh;ch=true;return}
  if(t.joch>0)beleg[t.joch]=t});
 if(g&&g.k.length){var frei=L.filter(function(t){return rind(t)&&!weg(z,t)&&t.joch==null}).sort(besser),
   leer=g.k.filter(function(c){return !beleg[c.id]}).sort(function(a,b){return arbeit(b)-arbeit(a)||a.id-b.id});
  for(i=0;i<frei.length&&i<leer.length;i++){frei[i].joch=leer[i].id;delete frei[i].jh;beleg[leer[i].id]=frei[i];ch=true}
  for(;i<frei.length;i++){var t=frei[i],schw=null;
   for(var k in beleg){var u=beleg[k];if(!u.jh&&(!schw||besser(u,schw)>0))schw=u}
   if(!schw||besser(t,schw)>=0)break;t.joch=schw.joch;beleg[t.joch]=t;delete schw.joch;ch=true}}
 if(ch&&z.gla)z.gla.zaehler=(z.gla.zaehler|0)+1;return ch}
function schritt(z){if(AUS||!z||z.tick%D().pruef!==0)return;einteilen(z)}
var ARTEN={zugtier:function(w){return !AUS&&!!w&&txt(w.id,40)&&!!w.id&&(w.an===0||w.an===1)&&(w.kid==null||ganz(w.kid,1,M31))}};
function befehl(z,art,w){if(AUS||art!=='zugtier')return;var L=liste(z);if(!L)return;var t=null,i;for(i=0;i<L.length;i++)if(L[i].id===w.id)t=L[i];if(!rind(t))return;
 if(w.an===0){t.joch=-1;delete t.jh;if(z.gla)z.gla.zaehler=(z.gla.zaehler|0)+1;return}
 if(weg(z,t))return;      // MV7a: im Stall oder unterwegs
 var g=z.kar,ziel=null;if(t.joch===-1)delete t.joch;
 if(g&&g.k.length){var beleg={};L.forEach(function(u){if(u!==t&&u.joch>0)beleg[u.joch]=u});
  if(w.kid!=null){for(i=0;i<g.k.length;i++)if(g.k[i].id===w.kid)ziel=g.k[i]}
  else if(!(t.joch>0)){var leer=g.k.filter(function(c){return !beleg[c.id]}).sort(function(a,b){return arbeit(b)-arbeit(a)||a.id-b.id});
   if(leer.length)ziel=leer[0];else{var schw=null;for(var k in beleg){var u=beleg[k];if(!u.jh&&(!schw||besser(u,schw)>0))schw=u}if(schw)ziel=g.k.filter(function(c){return c.id===schw.joch})[0]||null}}
  else ziel=g.k.filter(function(c){return c.id===t.joch})[0]||null;
  if(ziel){var alt=beleg[ziel.id];if(alt){delete alt.joch;delete alt.jh}t.joch=ziel.id;t.jh=1}}
 if(z.gla)z.gla.zaehler=(z.gla.zaehler|0)+1}
// Fingerabdruck: nur wenn ein Tier ein Joch-Feld hat (sonst wie bisher)
function abdruck(z,f){var L=liste(z);if(AUS||!L)return;var da=false;for(var i=0;i<L.length;i++)if(L[i].joch!=null){da=true;break}if(!da)return;
 f(-6202);L.forEach(function(t){if(t.joch!=null){f(t.seed|0);f(t.joch|0);f(t.jh|0)}})}
// Frage „zugtier“: Rind am Karren kid und freie Rinder (für die Karrenkarte)
function kurz(z,kid){if(AUS)return null;var L=liste(z)||[],R=L.filter(rind);if(!R.length)return null;
 function e(t){var s=art(t);return{id:t.id,name:t.name,art:s?s.name:'Cattle',p:prozent(t),jh:t.jh|0,nein:t.joch===-1?1:0}}
 var im=null;R.forEach(function(t){if(t.joch===kid)im=e(t)});
 return{kid:kid,tier:im,frei:R.filter(function(t){return !(t.joch>0)}).sort(besser).slice(0,4).map(e),n:R.length}}

// ── 2) Hauptkern: Zeile an der Karrenkarte ──
var UI={T:null,L:null};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;return UI.L=json('sprache/zugtier-en.json').then(function(d){UI.T=d.texte;return true},function(x){UI.L=null;throw x})}
// o = {el(), kern (leute, befehl), esc, json, angetippt()}; k = Karren aus der Karte (id)
function karte(k,o){if(AUS||!k||!o||!o.kern||!o.kern.leute)return Promise.resolve(false);var mein='karren:'+k.id;
 return laden(o.json).then(function(){return o.kern.leute({frage:'zugtier',kid:k.id})}).then(function(d){var Z=d&&d.zug;if(!Z||o.angetippt()!==mein)return false;
  var el=o.el(),esc=o.esc,h='<div id="ztZeile">';if(!el)return false;var alt=el.querySelector('#ztZeile');if(alt)alt.parentNode.removeChild(alt);
  if(Z.tier)h+=esc(tx('zt.zieht',{name:Z.tier.name,art:Z.tier.art,p:Z.tier.p}))+' <button class="knopf klein" data-zt-ab="'+esc(Z.tier.id)+'">'+esc(tx('zt.ab'))+'</button><br><span class="leise">'+esc(tx(Z.tier.jh?'zt.hand':'zt.auto'))+'</span>';
  else h+='<span class="leise">'+esc(tx('zt.leer'))+'</span>';
  Z.frei.forEach(function(t){h+='<br><button class="knopf klein" data-zt-an="'+esc(t.id)+'">'+esc(tx('zt.an',{name:t.name,art:t.art,p:t.p}))+'</button>'+(t.nein?' <span class="leise">'+esc(tx('zt.nein',{name:t.name}))+'</span>':'')});
  h+='<br><span class="leise">'+esc(tx('zt.regel'))+'</span></div>';el.insertAdjacentHTML('beforeend',h);
  var neu=function(){setTimeout(function(){if(o.angetippt()===mein)karte(k,o)},300)};
  Array.prototype.forEach.call(el.querySelectorAll('[data-zt-ab]'),function(b){b.onclick=function(){o.kern.befehl('zugtier',{id:b.getAttribute('data-zt-ab'),an:0});neu()}});
  Array.prototype.forEach.call(el.querySelectorAll('[data-zt-an]'),function(b){b.onclick=function(){o.kern.befehl('zugtier',{id:b.getAttribute('data-zt-an'),an:1,kid:k.id});neu()}});
  return true})}

var ZT={AUS:AUS,ARTEN:ARTEN,D:D,setzeDaten:setzeDaten,werte:werte,prozent:prozent,zuschlag:zuschlag,einteilen:einteilen,schritt:schritt,befehl:befehl,abdruck:abdruck,kurz:kurz,
 laden:laden,tx:tx,karte:karte,an:function(x){AUS=!x}};
if(typeof module!=='undefined'&&module.exports)module.exports=ZT;else root.AT3ZUGTIER=ZT;
})(typeof self!=='undefined'?self:this);
