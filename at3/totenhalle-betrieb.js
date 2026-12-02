// WAS DIE DATEI TUT: Betrieb der Hall of the Fallen im Park (AT3 Schritt N12k5c, Fahrplan N12k5): Besuche, Kerzen gegen Kupfer, Ruhm, Gräber zum Antippen.
// Weltkern: einlass(z,a,ids) zählt die Gäste, die parkbetrieb.js zur Halle lässt. Jeder Gast ist fest aus Seed und Kennung Trauernder oder Neugieriger
// (rolle(); Trauernde nur, wenn schon jemand gefallen ist) und kauft fest aus dem Zufall eine Kerze am Altar (KERZE_TR / KERZE_NEU %). Eine Kerze kostet
// KERZE_KUPFER Kupfer (wie die Beschreibung aus N12k5a: „a copper each“); die Halle sammelt das Kupfer und gibt je KUPFER_GOLD Kupfer 1 Gold in die Parkkasse (die AT3-Kasse kennt nur Gold, der Rest bleibt liegen).
// Jeder Besuch bringt RUHM_BESUCH Ruhm, jede Kerze RUHM_KERZE dazu (gezählt je Halle und gesamt; noch nicht an den Plantisch angeschlossen, siehe Fahrplan).
// kurz(z) (Frage „halle“, weltkern.js eine Zeile) liefert je fertiger Halle Lage, Zahlen und die Gräber mit den echten Gefallenen aus dem Arena-Stand
// (z.gla.ar.gef über totenhalle.js belegen: Name, Titel, Inschrift, Ursache, Tag, Kampf). Hauptkern: zeile() (Objektkarte), grab()/grabBei() (Antippen eines Grabs).
// Spielstand im Parkbetrieb (z.pbt.tf), Fingerabdruck. Kerne: Rechnung nur im Weltkern, beim Einlass; Hauptkern nur Text. Kosten (Regel 14): je eingelassenem Gast
// fest, kurz() je Halle höchstens 60 Gefallene; nichts wächst mit der Welt. Zahlen sind Vorschläge (Regel 11). Notausschalter ?n12k5c=0 (Halle wie vorher:
// Gäste verschwinden im Gebäude, keine Kerzen, kein Ruhm). Wiederverwendet: Aufbau, Kasse und Spielstand wie kampfgrube-betrieb.js, Gräber aus totenhalle.js (N12k5a).
(function(root){
'use strict';
var STAND=1, M31=2147483647, MAX_GOLD=100000000, ID='hall-of-dead';
// Vorschläge (Regel 11)
var KERZE_KUPFER=1, KUPFER_GOLD=10, KERZE_TR=80, KERZE_NEU=25, TRAUER=45, RUHM_BESUCH=1, RUHM_KERZE=1;
var AUS=!!(root.location&&/[?&]n12k5c=0/.test(root.location.search||''));
var DAT=null;
function q(){return(root.location&&root.location.search)||''}
function TH(){if(root.AT3_TOTENHALLE)return root.AT3_TOTENHALLE;if(typeof module!=='undefined'&&module.exports)return require('./totenhalle.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('totenhalle.js'+q())}catch(e){return null}}return root.AT3_TOTENHALLE||null}
// Daten der Halle (daten/totenhalle.json): Node über require, im Weltkern synchron wie tiere.js (gleicher Zustand, egal wie schnell das Netz ist), sonst gesetzt
function daten(){if(DAT)return DAT;if(root.AT3_TOTENHALLE_D)return DAT=root.AT3_TOTENHALLE_D;
 if(typeof module!=='undefined'&&module.exports)return DAT=require('./daten/totenhalle.json');
 if(typeof XMLHttpRequest!=='undefined'&&typeof root.importScripts==='function'){try{var x=new XMLHttpRequest();x.open('GET','daten/totenhalle.json'+q(),false);x.send();if(x.status===200||x.status===0)DAT=JSON.parse(x.responseText)}catch(e){}}
 return DAT}
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function ist(z,a){var k=z&&z.kb,b=k&&k.bauten[a];return !AUS&&!!b&&b.id===ID}
function gefallen(z){var r=z&&z.gla&&z.gla.ar;return r&&Array.isArray(r.gef)?r.gef:[]}
// Rolle eines Gasts: 1 = Trauernder, 2 = Neugieriger (fest aus Seed und Kennung); ohne Gefallene nur Neugierige
function rolle(z,id){return gefallen(z).length&&h32(z.seed>>>0,id,'tr')%100<TRAUER?1:2}
function kerze(z,id){return h32(z.seed>>>0,id,'kz')%100<(rolle(z,id)===1?KERZE_TR:KERZE_NEU)}
function neu(){return{format:STAND,v:{},ges:{besuche:0,trauer:0,kerzen:0,kupfer:0,gold:0,ruhm:0}}}
// je Halle: b Besuche, tr Trauernde, k Kerzen, ku Kupfer (noch nicht in Gold getauscht), r Ruhm
function T(z){var t=z.pbt;if(!t)return null;return t.tf||(t.tf=neu())}
function eintrag(t,a){return t.v[a]||(t.v[a]={b:0,tr:0,k:0,ku:0,r:0})}
// Einlass (parkbetrieb.js nach jeder Vorstellung): ids = eingelassene Gäste
function einlass(z,a,ids){if(!ids||!ids.length||!ist(z,a))return;var t=T(z);if(!t)return;var e=eintrag(t,a),g=t.ges,P=z.pbt;
 for(var i=0;i<ids.length;i++){var id=ids[i],tr=rolle(z,id)===1,kz=kerze(z,id),r=RUHM_BESUCH+(kz?RUHM_KERZE:0);
  e.b=Math.min(M31,e.b+1);g.besuche=Math.min(M31,g.besuche+1);if(tr){e.tr=Math.min(M31,e.tr+1);g.trauer=Math.min(M31,g.trauer+1)}
  e.r=Math.min(M31,e.r+r);g.ruhm=Math.min(M31,g.ruhm+r);
  if(kz){e.k=Math.min(M31,e.k+1);g.kerzen=Math.min(M31,g.kerzen+1);g.kupfer=Math.min(M31,g.kupfer+KERZE_KUPFER);e.ku+=KERZE_KUPFER;
   while(e.ku>=KUPFER_GOLD){e.ku-=KUPFER_GOLD;g.gold=Math.min(M31,g.gold+1);P.heute.gold+=1;P.ges.gold+=1;P.offen=Math.min(MAX_GOLD,P.offen+1)}}}}
// ── Meldung (Frage „halle“): höchstens 4 Hallen ──
function kurz(z){var t=z.pbt&&z.pbt.tf,D=daten(),H=TH();if(AUS||!z.kb||!D||!H)return null;var L=[],gef=gefallen(z);
 z.kb.bauten.forEach(function(b,a){if(L.length>=4||!b.fertig||!ist(z,a))return;var e=t&&t.v[a]||{b:0,tr:0,k:0,ku:0,r:0},B=H.belegen(D,gef,b.dreh);if(!B)return;
  var G=root.AT3TOTENHALLEGAESTE,dr=G&&G.zaehlen?G.zaehlen(a):null;
  L.push({a:a,dreh:b.dreh&3,ox:z.kb.x0+b.x,oy:z.kb.y0+b.y,w:B.w,h:B.h,b:e.b,tr:e.tr,k:e.k,ku:e.ku,r:e.r,drin:dr?dr.drin:0,amGrab:dr?dr.grab:0,
   graeber:B.graeber.map(function(g){return{i:g.i,x:g.x,y:g.y,stein:g.stein,offen:g.offen,titel:g.titel,text:g.text,e:g.e}}),wand:B.wand.slice(0,40).map(function(x){return x.name}),alle:B.alle})});
 return{L:L,ges:t?Object.assign({},t.ges):null,kerze:KERZE_KUPFER,kupferGold:KUPFER_GOLD}}
// ── Spielstand (im Parkbetrieb; kaputt = verworfen, Zahlen beginnen neu) ──
var GF=['besuche','trauer','kerzen','kupfer','gold','ruhm'];
function G(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}
function stand(tf){if(!tf)return null;var v=[];Object.keys(tf.v).forEach(function(a){var e=tf.v[a];v.push([+a,e.b,e.tr,e.k,e.ku,e.r])});return{format:STAND,v:v,ges:GF.map(function(f){return tf.ges[f]})}}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.v)||d.v.length>255||!Array.isArray(d.ges)||d.ges.length!==GF.length||!d.ges.every(function(x){return G(x,0,M31)}))return null;
 if(!d.v.every(function(e){return Array.isArray(e)&&e.length===6&&G(e[0],0,255)&&G(e[1],0,M31)&&G(e[2],0,M31)&&G(e[3],0,M31)&&G(e[4],0,KUPFER_GOLD-1)&&G(e[5],0,M31)}))return null;
 var tf=neu();d.v.forEach(function(e){tf.v[e[0]]={b:e[1],tr:e[2],k:e[3],ku:e[4],r:e[5]}});GF.forEach(function(f,i){tf.ges[f]=d.ges[i]});return tf}
function abdruck(tf,f){if(!tf)return;f(-2151);GF.forEach(function(k){f(tf.ges[k])});Object.keys(tf.v).forEach(function(a){var e=tf.v[a];f(+a);f(e.b);f(e.tr);f(e.k);f(e.ku);f(e.r)})}
// ── Hauptkern: Objektkarte, Grab antippen (T = Texte aus sprache/totenhalle-en.json) ──
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function urs(T,u,f){u=String(u||'');var x=f?f(u):'';return x&&x!==u?x:T&&T['ursache.'+u]||u.replace(/[_-]+/g,' ')}
// Karte eines Grabs: {html, text}; uf = Übersetzer der Todesursache aus dem Spiel (spiel.js urs, wie die Leichenkarte)
function grab(g,T,uf){if(!g||!T)return null;var e=g.e,H,S;
 if(!e){H='<b>'+esc(g.titel)+'</b><br><span class="leise">'+esc(g.text)+'</span>';S=g.titel+'. '+g.text}
 else{var z2=fuell(T['grab.stufe'],{titel:e.titel,stufe:e.stufeName}),z3=e.ursache?fuell(T['grab.ursache'],{u:urs(T,e.ursache,uf)}):T['grab.ohne'],
   z4=e.kampf?fuell(T['grab.kampf'],{k:e.kampf,tag:e.tag+1}):fuell(T['grab.tag'],{tag:e.tag+1});
  H='<b>'+esc(fuell(T['grab.name'],{n:e.name}))+'</b><br>'+esc(z2)+'<br><i>“'+esc(e.inschrift)+'”</i><br><span class="leise">'+esc(z3)+' · '+esc(z4)+'</span>';
  S=e.name+'. '+z2+'. '+e.inschrift+' '+z3+'.'}
 return{html:H,text:S}}
// Grab unter einem Punkt der Welt (Felder, Kommazahl); h = Halle aus kurz(). Gibt das Grab oder null (weiter als R/16 Feld von jedem Stein)
function grabBei(h,px,py,R){if(!h)return null;var lx=(px-h.ox)*16,ly=(py-h.oy)*16,best=null,bd=(R||12)*(R||12);
 h.graeber.forEach(function(g){var d=(g.x-lx)*(g.x-lx)+(g.y-ly)*(g.y-ly);if(d<bd){bd=d;best=g}});return best}
function hier(d,px,py){if(!d||!d.L)return null;for(var i=0;i<d.L.length;i++){var h=d.L[i];if(px>=h.ox-.5&&py>=h.oy-.5&&px<h.ox+h.w/16+.5&&py<h.oy+h.h/16+.5)return h}return d.L[0]||null}
function zeile(d,T){if(!d||!d.L||!d.L.length||!T)return null;var H=[],S=[];
 d.L.forEach(function(h,i){var pre=d.L.length>1?fuell(T.nr,{n:i+1})+' ':'',bel=h.graeber.filter(function(g){return g.e}).length;
  var z1=pre+fuell(T['jetzt.'+(h.drin?1:0)],{n:h.drin,g:h.amGrab}),z2=fuell(T.zahlen,{b:h.b,tr:h.tr,k:h.k,ku:h.k*d.kerze,r:h.r}),
   z3=h.alle?fuell(T['graeber.'+(h.wand.length?2:1)],{n:bel,g:h.graeber.length,w:h.wand.length}):T['graeber.0'];
  H.push('<b>'+esc(z1)+'</b><br><span class="leise">'+esc(z2)+'</span><br><span class="leise">'+esc(z3)+'</span>');S.push(z1+' '+z3);
  var K=h.graeber.filter(function(g){return g.e});if(K.length)H.push('<span class="leise">'+esc(T.liste)+'</span> '+K.map(function(g){return '<button type="button" class="knopf klein" data-grab="'+h.a+':'+g.i+'">'+esc(g.e.name)+'</button>'}).join(' '));
  if(h.wand.length)H.push('<span class="leise">'+esc(fuell(T.wand,{n:h.wand.slice(0,12).join(', ')+(h.wand.length>12?' …':'')}))+'</span>')});
 H.push('<span class="leise">'+esc(fuell(T.preis,{k:d.kerze,g:d.kupferGold}))+'</span>');
 return{html:H.join('<br>'),text:S.join(' ')}}
var TFB={ID:ID,STAND:STAND,KERZE_KUPFER:KERZE_KUPFER,KUPFER_GOLD:KUPFER_GOLD,KERZE_TR:KERZE_TR,KERZE_NEU:KERZE_NEU,TRAUER:TRAUER,RUHM_BESUCH:RUHM_BESUCH,RUHM_KERZE:RUHM_KERZE,
 daten:daten,setze:function(d){DAT=d},rolle:rolle,kerze:kerze,gefallen:gefallen,einlass:einlass,kurz:kurz,stand:stand,ausStand:ausStand,abdruck:abdruck,
 grab:grab,grabBei:grabBei,hier:hier,zeile:zeile,an:function(x){AUS=!x},aus:function(){return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=TFB;else root.AT3TOTENHALLEBETRIEB=TFB;
})(typeof self!=='undefined'?self:this);
