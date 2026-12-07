// WAS DIE DATEI TUT: Handel des Parks in die andere Richtung (AT3 Schritt B10 „Handel und Transport“, AT3_GEBAEUDE.md 3.6/10.3, Neuausrichtung 3.1/7.1/9a.1).
// Karren und Träger (G6/G7), Karawanen des Verwalters (N12b), Märkte mit Preisen aus den Ortsbilanzen (N15), Herbergen am Weg (N7e) und das eigene Lager für Spekulation (N16a)
// gibt es schon. Es fehlten der Verkauf von Überschuss („Überschuss geht automatisch auf den Markt“) und der Handelsvertrag des Kontors. Beides hängt am Verwalter (einkauf.js):
//  · Überschuss: einmal je Spieltag, nach dem Einkauf. Liegt von einer Parkware mehr im Lager als GRENZE (dazu der Bedarf des Bauherrn und das Tierfutter), fährt eine Karawane
//    das, was über REST % der Grenze liegt, zum besten Markt der nächsten Orte (Preis minus Fracht). Die Ware verlässt sofort die Lager (nur Freies, nichts Reserviertes), das Gold
//    kommt mit der Ankunft am Markt. Erlös = Grundpreis × Marktpreis × ANTEIL % − Fracht; der Vorrat des Orts steigt, der Preis dort fällt. Ohne frische Preise kein Verkauf.
//    Wasser wird nie verkauft. Schalter in Goods (Befehl einkauf {vk:0|1}), am Anfang an.
//  · Handelsvertrag (Kontor, ein Ort zur Zeit): kostet KOSTEN Gold für TAGE Spieltage (Befehl einkauf {vt: Erdzelle}). Solange er gilt, zahlt der Verwalter dort höchstens den
//    Grundpreis (auch für die Buden, budenbetrieb.js), bekommt für Überschuss mindestens den Grundpreis × ANTEIL und zahlt halbe Fracht. Er läuft aus, ohne sich zu verlängern.
// Zustand z.ek.hk (einkauf.js stand/ausStand/abdruck, fehlt in alten Ständen). Kerne: nur Weltkern, je Tick ein Blick auf höchstens MAX_V Fahrten, je Spieltag einmal die Lager
// (Regeln 13, 14). zeile/binden im Hauptkern für Goods (Texte sprache/handelskontor-en.json). Alle Zahlen Vorschläge (Regel 11). Notausschalter ?b10=0.
(function(root){
'use strict';
var NW=6, M31=2147483647;
// Vorschläge (Regel 11)
var GRENZE=[300,300,0,120,60,60];      // Bretter, Stein, Wasser (nie), Mahlzeiten, Stämme, Fleisch
var REST=80, MIND=20, LADUNG=240, ANTEIL=70, MAX_V=4, KOSTEN=60, TAGE=10;
var AUS=!!(root.location&&/[?&]b10=0/.test(root.location.search||''));
function WAR(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
function EK(){return root.AT3EINKAUF||(typeof module!=='undefined'&&module.exports?require('./einkauf.js'):null)}
function neu(){return{vk:1,vt:-1,bis:0,v:[],n:0,m:0,gold:0}}      // vt Vertragsort (Erdzelle), bis letzter Spieltag; v Fahrten; n, m, gold Summen
function T(e){return e.hk||(e.hk=neu())}
function tagVon(z){return Math.floor(z.tick/12000)}
function vertrag(z,zelle){var h=z&&z.ek&&z.ek.hk;return !AUS&&!!h&&h.vt===zelle&&tagVon(z)<h.bis}
// Preisliste des Orts mit Vertrag: nie über dem Grundpreis (Kopie, der Spiegel des Markts bleibt echt)
function preise(z,zelle,pr){if(!pr||!vertrag(z,zelle))return pr;return{tag:pr.tag,b:pr.b,v:pr.v,g:pr.g,p:pr.p.map(function(p){return Math.min(1,p)})}}
function fracht(z,zelle,f){return vertrag(z,zelle)?Math.max(1,Math.ceil(f/2)):f}
// Einmal je Spieltag: H = Bedarf des Bauherrn oder null, FS = Futter-Soll, L = fertige Lager, P = Orte mit frischen Preisen [{o,pr}]
function verkaufen(z,H,FS,L,P){if(AUS)return 0;var e=z.ek,h=T(e),W=WAR(),E=EK(),M=[0,0,0,0,0,0],n=0,w;if(!h.vk||h.v.length>=MAX_V||!P.length||!L.length)return 0;
 for(w=0;w<NW;w++){if(!GRENZE[w])continue;var s=0,g=GRENZE[w]+(H?H[w]:0)+(w===5?FS:0);L.forEach(function(i){s+=i.p[w]-i.r[w]});if(s<=g)continue;var m=Math.min(LADUNG-n,s-(g-Math.floor(GRENZE[w]*(100-REST)/100)));if(m>0){M[w]=m;n+=m}}
 if(n<MIND)return 0;
 var best=null;P.forEach(function(x){var d=E.weit(z.war.sx,z.war.sy,x.o[2],x.o[3]),r=0,vt=vertrag(z,x.o[0]);for(var q=0;q<NW;q++)if(M[q]&&x.pr.g[q]>=0)r+=M[q]*x.pr.b[q]*(vt?Math.max(1,x.pr.p[q]):x.pr.p[q])*ANTEIL/100;
  r=Math.floor(r)-fracht(z,x.o[0],E.fracht(n,d));if(r>0&&(!best||r>best.r))best={r:r,x:x,d:d}});
 if(!best)return 0;
 for(w=0;w<NW;w++){var rest=M[w];L.forEach(function(i){if(rest<=0)return;var t=Math.min(rest,i.p[w]-i.r[w]);if(t>0&&W.verbrauchen(z,i,w,t))rest-=t});M[w]-=rest}
 var sum=M.reduce(function(a,b){return a+b},0);h.v.push({o:best.x.o[0],an:z.tick+E.fahrzeit(best.d),g:best.r,m:M});e.zaehler++;return sum}
// Je Tick: Ankunft am Markt → Gold in die Kasse, Ware in den Vorrat des Orts (über die Käufe an den Marktkern, Menge negativ)
function ankommen(z){var h=z.ek&&z.ek.hk;if(!h||!h.v.length)return;for(var i=h.v.length-1;i>=0;i--){var f=h.v[i];if(f.an>z.tick)continue;h.v.splice(i,1);z.bau.gold=Math.min(100000000,z.bau.gold+f.g);z.bau.zaehler++;
  h.n++;h.gold=Math.min(M31,h.gold+f.g);f.m.forEach(function(m,w){if(m){h.m=Math.min(M31,h.m+m);EK().kaufMelden(z,f.o,w,-m)}});z.ek.zaehler++}}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function ok(w){return w.vk!=null?G(w.vk,0,1):G(w.vt,0,M31)}
// Befehl einkauf {vk} oder {vt}: Vertrag nur mit einem der nächsten Orte, nur ohne laufenden Vertrag und mit genug Gold
function befehl(z,w,orte){if(AUS||!z.ek||!z.bau)return;var h=T(z.ek);if(w.vk!=null){h.vk=w.vk;z.ek.zaehler++;return}
 if(tagVon(z)<h.bis||z.bau.gold<KOSTEN||!orte.some(function(o){return o[0]===w.vt}))return;z.bau.gold-=KOSTEN;z.bau.zaehler++;h.vt=w.vt;h.bis=tagVon(z)+TAGE;z.ek.zaehler++}
function meld(z,orte){if(AUS)return null;var h=z.ek.hk||neu(),t=tagVon(z),nm=function(k){for(var i=0;i<orte.length;i++)if(orte[i][0]===k)return orte[i][4];return''};
 return{vk:h.vk,vt:t<h.bis?h.vt:-1,name:nm(h.vt),rest:Math.max(0,h.bis-t),kosten:KOSTEN,tage:TAGE,kann:z.bau&&z.bau.gold>=KOSTEN?1:0,orte:orte.map(function(o){return[o[0],o[4]]}),v:h.v.map(function(f){return{name:nm(f.o),an:f.an,g:f.g,m:f.m.slice()}}),n:h.n,m:h.m,gold:h.gold}}
function stand(h){return h?[h.vk,h.vt,h.bis,h.n,h.m,h.gold].concat([h.v.map(function(f){return[f.o,f.an,f.g].concat(f.m)})]):undefined}
function ausStand(d){if(!Array.isArray(d)||d.length!==7||!G(d[0],0,1)||!G(d[1],-1,M31)||!d.slice(2,6).every(function(v){return G(v,0,M31)})||!Array.isArray(d[6])||d[6].length>MAX_V||
  !d[6].every(function(f){return Array.isArray(f)&&f.length===3+NW&&f.every(function(v){return G(v,0,M31)})}))return null;
 return{vk:d[0],vt:d[1],bis:d[2],n:d[3],m:d[4],gold:d[5],v:d[6].map(function(f){return{o:f[0],an:f[1],g:f[2],m:f.slice(3)}})}}
function abdruck(h,f){f(-1010);f(h.vk);f(h.vt);f(h.bis);f(h.n);f(h.m);f(h.gold);h.v.forEach(function(x){f(x.o);f(x.an);f(x.g);x.m.forEach(f)})}
// ── Hauptkern: Abschnitt in Goods ── t/wann/ware kommen aus dem Spiel (Texte des Verwalters)
var TX=null,LAD=null;
function hole(json){if(!TX&&!LAD)LAD=json('sprache/handelskontor-en.json').then(function(j){TX=j},function(){LAD=null})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function x_(k,o){return String(TX&&TX[k]!=null?TX[k]:k).replace(/\{(\w+)\}/g,function(m,n){return o&&o[n]!=null?o[n]:m})}
function zeile(H,ware,wann,T0){if(T0)TX=T0;if(!H||!TX)return'';var h='<p class="leise"><b>'+esc(x_('titel'))+'</b> '+esc(x_('vk.'+H.vk))+' <button class="knopf klein" data-hk="vk" data-v="'+(H.vk?0:1)+'">'+esc(x_('vkKnopf.'+H.vk))+'</button></p>';
 H.v.forEach(function(f){var L=[];f.m.forEach(function(m,w){if(m)L.push(ware(w)+' '+m)});h+='<p class="leise">'+esc(x_('fahrt',{ort:f.name||'?',liste:L.join(' · '),g:f.g,wann:wann(f.an)}))+'</p>'});
 if(H.n)h+='<p class="leise">'+esc(x_('summe',{n:H.n,m:H.m,g:H.gold}))+'</p>';
 if(H.vt>=0)h+='<p class="leise">'+esc(x_('vertrag',{ort:H.name||'?',t:H.rest}))+'</p>';
 else if(H.orte.length)h+='<p class="leise">'+esc(x_(H.kann?'angebot':'arm',{k:H.kosten,t:H.tage}))+(H.kann?H.orte.map(function(o){return' <button class="knopf klein" data-hk="vt" data-v="'+o[0]+'">'+esc(o[1]||'?')+'</button>'}).join(''):'')+'</p>';
 return h}
function binden(el,kern){if(el)[].forEach.call(el.querySelectorAll('[data-hk]'),function(b){b.onclick=function(){var w={};w[b.dataset.hk]=+b.dataset.v;b.disabled=true;kern.befehl('einkauf',w)}})}
var HK={GRENZE:GRENZE,REST:REST,MIND:MIND,ANTEIL:ANTEIL,KOSTEN:KOSTEN,TAGE:TAGE,neu:neu,vertrag:vertrag,preise:preise,fracht:fracht,verkaufen:verkaufen,ankommen:ankommen,ok:ok,befehl:befehl,meld:meld,stand:stand,ausStand:ausStand,abdruck:abdruck,
 hole:hole,zeile:zeile,binden:binden,aus:function(a){if(a!=null)AUS=!!a;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=HK;else root.AT3KONTOR=HK;
})(typeof self!=='undefined'?self:this);
