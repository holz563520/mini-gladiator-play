// WAS DIE DATEI TUT: Ruf der Schule und Briefe bei Neuem (Schritt B5, AT3_GEBAEUDE.md Abschnitt 2 nach AT3_NEUAUSRICHTUNG.md). Die alten Gebäudestufen S0–S4 sind
// heute fünf Ränge nach dem Ruhm wie am Plantisch (SB17): Camp in the Dirt, Small Ludus, Known Ludus, Feared Ludus, City Power (daten/briefe.json). Freigeschaltet
// wird weiter über Parkstufe, Bauhütte und Ruhm der Erfindungen (erfindungen.js), der Rang gibt nur Namen und Brief. Ein Brief kommt, wenn der Rang steigt
// (mit den Erfindungen, die der neue Ruhm in Reichweite bringt) und wenn am Plantisch ein Vorschlag zum ersten Mal auftaucht (Erfindung, Parkstufe, Einzelbau,
// Parkbericht). Beim ersten Laden (alter Spielstand) wird alles Vorhandene still als bekannt vermerkt, damit keine Briefflut kommt.
// Reine Rechnung ohne Bildschirm (pruefen, rang, stand, ausStand), dazu html() für Plantisch und Briefzeile. Kerne: nur Hauptkern, höchstens alle 3 s eine kurze
// Prüfung der Vorschlagsliste (wenige Einträge), nichts je Bild, nichts wächst mit der Welt. Notausschalter ?b5=0 (in plantisch.js/spiel.js). Test tests/at3-b5.cjs.
(function(root){
'use strict';
function fmt(s,w){s=String(s==null?'':s);if(w)for(var k in w)s=s.split('{'+k+'}').join(w[k]);return s}
function raenge(D){return (D&&D.raenge||[]).slice().sort(function(a,b){return a.ab-b.ab})}
// Rang zum Ruhm: höchster Rang, dessen Schwelle erreicht ist (unter 0 zählt 0)
function rang(ruhm,D){var R=raenge(D),r=Math.max(0,+ruhm||0),best=R[0]||null;R.forEach(function(x){if(r>=x.ab)best=x});return best}
function naechster(ruhm,D){var R=raenge(D),r=Math.max(0,+ruhm||0);for(var i=0;i<R.length;i++)if(R[i].ab>r)return R[i];return null}
// Art eines Vorschlags am Plantisch
function art(v){if(v.art==='erfindung')return'erfindung';var id=String(v.id||'');if(id==='kb-first-loop'||/^mp-stufe-/.test(id))return'stufe';if(/^pb-/.test(id))return'bericht';return'bau'}
function leer(){return{r:-1,k:{},l:[],u:0}}
// Zustand aus dem Spielstand, geprüft; fehlt er, r = -1 (erste Prüfung vermerkt still)
function ausStand(s,D){var o=leer(),max=D&&D.grenzen&&D.grenzen.briefe_max||12;if(!s||typeof s!=='object')return o;
 if(typeof s.r==='number'&&isFinite(s.r))o.r=Math.max(-1,Math.min(10,s.r|0));
 if(s.k&&typeof s.k==='object')Object.keys(s.k).slice(0,400).forEach(function(id){if(/^[a-z0-9-]{1,80}$/.test(id))o.k[id]=1});
 if(Array.isArray(s.l))s.l.slice(-max).forEach(function(b){if(b&&typeof b.ti==='string'&&typeof b.tx==='string')o.l.push({d:b.d|0,a:String(b.a||'').slice(0,12),ti:b.ti.slice(0,120),tx:b.tx.slice(0,400)})});
 o.u=Math.max(0,Math.min(o.l.length,s.u|0));return o}
function stand(Z){return{r:Z.r,k:Object.assign({},Z.k),l:Z.l.map(function(b){return{d:b.d,a:b.a,ti:b.ti,tx:b.tx}}),u:Z.u}}
// Erfindungen, die der Ruhm zwischen alt (ausschließlich) und neu (einschließlich) in Reichweite bringt
function reich(E,alt,neu){return ((E&&E.erfindungen)||[]).filter(function(e){var r=e.voraussetzung&&e.voraussetzung.ruhm|0;return r>alt&&r<=neu}).map(function(e){return e.name})}
// Prüfung: J = {ruhm, liste:[{id,art,name}], tag}; E = erfindungen.json (darf fehlen). Gibt die neuen Briefe zurück und hängt sie an Z.l.
function pruefen(Z,J,D,E){var neu=[],R=raenge(D),G=D&&D.grenzen||{},max=G.briefe_max||12,je=G.je_pruefung||3,T=D&&D.texte||{},A=D&&D.arten||{};
 var rg=rang(J.ruhm,D),st=rg?rg.stufe|0:0,L=(J.liste||[]).filter(function(v){return v&&v.id});
 if(Z.r<0){Z.r=st;L.forEach(function(v){Z.k[v.id]=1});return neu}      // erstes Mal: still
 if(st>Z.r){var alt=R.filter(function(x){return x.stufe===Z.r})[0],ab0=alt?alt.ab:0,
   n=reich(E,ab0,rg.ab),tx=fmt(T['rang.neu'],{rang:rg.name})+(rg.satz?' '+rg.satz:'')+(n.length?' '+fmt(T['rang.reich'],{n:n.join(', ')}):'');
  neu.push({d:J.tag|0,a:'rang',ti:fmt(T['rang.titel'],{von:rg.von||''}),tx:tx});Z.r=st}
 else if(st<Z.r)Z.r=st;      // Ruhm gesunken: Rang still zurück, beim Wiederaufstieg wieder ein Brief
 L.forEach(function(v){if(Z.k[v.id])return;Z.k[v.id]=1;if(neu.length>=je)return;var a=art(v),x=A[a]||{};
  neu.push({d:J.tag|0,a:a,ti:fmt(T['brief.titel'],{von:x.von||''}),tx:(x.von?x.von+' ':'')+fmt(x.satz,{n:v.name})})});
 if(neu.length){Z.l=Z.l.concat(neu).slice(-max);Z.u=Math.min(Z.l.length,Z.u+neu.length)}
 return neu}
// Briefzeile über der Karte (ungelesene) als Text
function zeile(Z,D){if(!Z.u||!Z.l.length)return'';var T=D.texte,b=Z.l[Z.l.length-1];
 if(Z.u===1)return fmt(T.zeile,{titel:b.ti,text:b.tx});return fmt(T['zeile.mehr'],{n:Z.u,von:b.ti.replace(/^Letter from /,'')})}
// Abschnitt am Plantisch: Ruf und die letzten Briefe (neueste oben); esc = HTML-Schutz
function html(Z,D,ruhm,esc){var T=D.texte,rg=rang(ruhm,D),nx=naechster(ruhm,D),h='<p><b>'+esc(T.briefe)+'</b></p>';
 if(rg)h+='<p class="leise">'+esc(fmt(T.ruf,{rang:rg.name,r:Math.max(0,Math.round(+ruhm||0))}))+(nx?' '+esc(fmt(T['ruf.naechst'],{rang:nx.name,ab:nx.ab})):'')+'</p>';
 if(!Z.l.length)return h+'<p class="leise">'+esc(T['briefe.keine'])+'</p>';
 Z.l.slice(-5).reverse().forEach(function(b){h+='<p class="karte"><b>'+esc(b.ti)+'</b> <span class="leise">'+esc(fmt(T.tag,{d:b.d}))+'</span><br>'+esc(b.tx)+'</p>'});return h}
var API={rang:rang,naechster:naechster,art:art,leer:leer,ausStand:ausStand,stand:stand,reich:reich,pruefen:pruefen,zeile:zeile,html:html};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3BRIEFE=API;
})(typeof self!=='undefined'?self:this);
