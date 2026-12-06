// WAS DIE DATEI TUT: Mehrere Arena-Parks im Weltkern von Arena Theory 3.0 (Schritt N18a „Zweiter Park“, AT3_NEUAUSRICHTUNG.md 3.1). z.prk = Liste der Parks
// ({akt, n:[…]}), entsteht erst mit dem ersten Befehl parkGruenden; vorher ist alles wie bisher (Spielstand, Fingerabdruck, Kosten). Park 0 ist der erste Park.
// Jeder Park hat eigene Kasse, Pacht an den Herrscher des nächsten Orts, Verwalter mit Lohn, Startbudget beim Gründen. Der angesehene (aktive) Park liegt wie bisher
// in z.kb (Komplettbau), z.pbt (Parkbetrieb), z.pb (Parkbericht) und z.bau.gold (Kasse); alle anderen ruhen in ihrem Eintrag. Umschalten (parkWechsel) tauscht nur
// diese vier Werte aus (feste Kosten, unabhängig von der Zahl der Parks); bauen, Gäste, Einnahmen und Ausgaben laufen damit ohne Änderung im aktiven Park weiter.
// Ruhende Parks rechnen bis N18b nichts (dann Besucher als Zahl); ihre Pacht und der Lohn laufen trotzdem weiter und werden faul beim Aufwachen abgerechnet
// (Spieltage seit dem letzten Abrechnen), der aktive Park einmal je Spieltag. Was die Kasse nicht deckt, steht als Rückstand beim Park.
// Freigabe (erster Park voll ausgebaut, Ruhm, Kontrollstufe 2) prüft der Hauptkern (parks-ui.js), hier nur Platz, Abstand, Gold und Höchstzahl.
// Kerne: nur Weltkern (Regel 13). Kosten: Befehle und Fragen höchstens MAX Einträge, je Tick eine Abfrage (nur am Tagesanfang Rechnung für einen Park).
// Zahlen sind Vorschläge (Regel 11): HANDGELD, PACHT_BILLIG/PACHT_TEUER, LOHN, ABSTAND, MAX, BUDGETS. Notausschalter ?n18a=0 (Befehle abgelehnt, Frage meldet aus).
(function(root){
'use strict';
var ST=64, WX=ST*9600, WY=ST*4800, TAG=12000, STAND=1, MAX=8, MAX_GOLD=1e9, M31=2147483647;
var HANDGELD=20000, PACHT_BILLIG=50, PACHT_TEUER=200, LOHN=20, ABSTAND=320, VERWALTER=24, BUDGETS=[0,1000,5000,20000];
var AUS=!!(root.location&&/[?&]n18a=0/.test(root.location.search||''));
var TESTGOLD=!!(root.location&&/[?&]nosave/.test(root.location.search||'')&&/[?&]n18gold=1/.test(root.location.search||''));      // nur Tests ohne Spielstand: einmal 1.000.000 Gold in die Kasse
function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]}return null}
function BAU(){return lade('AT3BAU','bau.js')}
function KB(){return lade('AT3KOMPLETT','komplettbau.js')}
function PBT(){return lade('AT3PARKBETRIEB','parkbetrieb.js')}
function PBR(){return lade('AT3PARKBERICHT','parkbericht.js')}
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function um(X){X%=WX;return X<0?X+WX:X}
function dxW(a,b){var d=Math.abs(um(a)-um(b));return Math.min(d,WX-d)}
function h32(s){var h=0x811c9dc5;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)}return h>>>0}
function tag(z){return Math.floor(z.tick/TAG)}
function name(s){return String(s==null?'':s).replace(/[\u0000-\u001f<>]/g,'').slice(0,40)}
// Handgeld an den Herrscher: jeder weitere Park mehr (Plan 3.1 „Jeder weitere Park verlangt noch mehr Gold“)
function handgeld(z){var n=z.prk?z.prk.n.length:1;return HANDGELD*n}
function pacht(kon){return kon?PACHT_BILLIG:PACHT_TEUER}

// ── Park 0 aus dem bestehenden Spiel (erster Park), erst beim ersten Gründen ──
function erster(z,w){var m=z.kb&&KB()?KB().mitte(z.kb):null,x=m?m[0]:w.x0,y=m?m[1]:w.y0;
 return{id:0,name:'',x:um(x|0),y:y|0,ort:'',kon:1,pacht:0,lohn:0,vn:-1,tag:tag(z),gold:0,rueck:0,gegr:0,kb:null,pbt:null,pb:null}}

// ── Abrechnen: Pacht und Lohn für volle Spieltage seit rec.tag, aus der Kasse (aktiv: z.bau.gold) ──
function abrechnen(z,rec,aktiv){var t=tag(z),d=t-rec.tag;if(d<=0)return;rec.tag=t;var f=(rec.pacht+rec.lohn)*d;if(!f)return;
 var g=aktiv?z.bau.gold:rec.gold,b=Math.min(g,f);g-=b;rec.rueck=Math.min(MAX_GOLD,rec.rueck+f-b);
 if(rec.rueck&&g>0){var r=Math.min(g,rec.rueck);g-=r;rec.rueck-=r}      // Rückstand zuerst begleichen, sobald wieder Gold da ist
 if(aktiv)z.bau.gold=g;else rec.gold=g}
// Vorschau ohne Änderung (für die Liste)
function vorschau(z,rec,aktiv){var d=Math.max(0,tag(z)-rec.tag),f=(rec.pacht+rec.lohn)*d,g=aktiv?z.bau.gold:rec.gold,b=Math.min(g,f);return{gold:g-b,rueck:rec.rueck+f-b}}

// ── Prüfen eines Bauplatzes (auch für die Frage, ändert nichts) ──
function pruefen(z,x,y){if(AUS)return{ok:false,grund:'aus'};if(!z.bau)return{ok:false,grund:'no_world'};
 if(!G(x,0,WX-1)||!G(y,0,WY-1))return{ok:false,grund:'invalid'};
 var n=z.prk?z.prk.n.length:1;if(n>=MAX)return{ok:false,grund:'max'};
 var B=BAU(),r=B.anlageBoden(z,x,y,new Map(),0,true,true);      // N17b: ohne Einflussprüfung, die Pacht bringt den Einfluss
 if(typeof r==='string')return{ok:false,grund:r==='too_far'?'too_far':'water'};
 var L=z.prk?z.prk.n:[{x:z.kb&&KB()?KB().mitte(z.kb)[0]:-1e9,y:z.kb&&KB()?KB().mitte(z.kb)[1]:-1e9}];
 for(var i=0;i<L.length;i++)if(dxW(L[i].x,x)<ABSTAND&&Math.abs(L[i].y-y)<ABSTAND)return{ok:false,grund:'near'};
 return{ok:true,handgeld:handgeld(z)}}

// ── Befehle ──
var ARTEN={
 parkGruenden:function(w){return!!w&&typeof w==='object'&&G(w.x,0,WX-1)&&G(w.y,0,WY-1)&&G(w.budget,0,MAX_GOLD)&&BUDGETS.indexOf(w.budget)>=0&&(w.kon===0||w.kon===1)&&
  typeof w.ort==='string'&&w.ort.length<=60&&(w.name==null||typeof w.name==='string'&&w.name.length<=60)&&(w.x0==null||G(w.x0,0,WX-1))&&(w.y0==null||G(w.y0,0,WY-1))},
 parkWechsel:function(w){return!!w&&typeof w==='object'&&G(w.id,0,MAX-1)}};
function melden(z,text){(z.prk||{}).meld=text}
function befehl(z,art,w){if(AUS)return;
 if(art==='parkGruenden'){var p=pruefen(z,w.x,w.y);if(!p.ok){if(z.prk)melden(z,p.grund);return}
  var kosten=p.handgeld+w.budget;if(z.bau.gold<kosten){if(z.prk)melden(z,'no_gold');return}
  if(!z.prk)z.prk={akt:0,n:[erster(z,w)],meld:''};
  var P=z.prk,akt=P.n[P.akt];abrechnen(z,akt,true);z.bau.gold-=kosten;
  var id=P.n.length,rec={id:id,name:name(w.name),x:w.x,y:w.y,ort:name(w.ort),kon:w.kon,pacht:pacht(w.kon),lohn:LOHN,vn:h32(z.seed+':'+id+':'+w.x+':'+w.y)%VERWALTER,
   tag:tag(z),gold:w.budget,rueck:0,gegr:z.tick,kb:null,pbt:null,pb:null};
  P.n.push(rec);P.meld='founded';wechseln(z,id);return}
 if(art==='parkWechsel'){if(!z.prk||w.id>=z.prk.n.length||w.id===z.prk.akt)return;wechseln(z,w.id);z.prk.meld='switched'}}
// Tauschen: aktiver Park in seinen Eintrag, Ziel nach z (vier Werte, feste Kosten)
function wechseln(z,id){var P=z.prk,a=P.n[P.akt],b=P.n[id];abrechnen(z,a,true);
 a.kb=z.kb;a.pbt=z.pbt;a.pb=z.pb;a.gold=z.bau.gold;
 z.kb=b.kb;z.pbt=b.pbt;z.pb=b.pb;z.bau.gold=b.gold;b.kb=b.pbt=b.pb=null;b.gold=0;P.akt=id;abrechnen(z,b,true)}
// Je Tick: am Anfang jedes Spieltags den aktiven Park abrechnen (ein Park, nie alle)
function schritt(z){if(AUS||!z.prk||z.tick%TAG||!z.bau)return;abrechnen(z,z.prk.n[z.prk.akt],true)}

// ── Frage aus dem Hauptkern: Liste (und Prüfung eines Platzes) ──
function kurz(z,d){if(AUS)return{aus:true};if(TESTGOLD&&z.bau&&!z.prkTest){z.prkTest=1;z.bau.gold+=1e6}var R={akt:0,max:MAX,handgeld:handgeld(z),budgets:BUDGETS.slice(),pacht:[PACHT_TEUER,PACHT_BILLIG],lohn:LOHN,tag:tag(z),n:[],meld:z.prk?z.prk.meld||'':'',gold:z.bau?z.bau.gold:0};
 if(z.prk){R.akt=z.prk.akt;z.prk.n.forEach(function(p){var a=p.id===z.prk.akt,v=vorschau(z,p,a),k=a?z.kb:p.kb;
  R.n.push({id:p.id,name:p.name,x:p.x,y:p.y,ort:p.ort,kon:p.kon,pacht:p.pacht,lohn:p.lohn,vn:p.vn,gold:v.gold,rueck:v.rueck,stufe:k?k.stufe|0:0,akt:a})})}
 if(d&&d.x!=null)R.pruef=pruefen(z,d.x|0,d.y|0);return R}

// ── Fingerabdruck (nur wenn es mehrere Parks gibt; sonst wie bisher) ──
function abdruck(z,f){var P=z.prk;f(P.akt);f(P.n.length);P.n.forEach(function(p){f(p.id);f(p.x);f(p.y);f(p.pacht);f(p.lohn);f(p.tag);f(p.gold|0);f(p.rueck|0);
 if(p.kb&&KB())KB().abdruck(p.kb,f);if(p.pbt&&PBT())PBT().abdruck(p.pbt,f)})}

// ── Spielstand ──
function stand(z){var P=z.prk;return{format:STAND,akt:P.akt,n:P.n.map(function(p){return{id:p.id,name:p.name,x:p.x,y:p.y,ort:p.ort,kon:p.kon,pacht:p.pacht,lohn:p.lohn,vn:p.vn,
 tag:p.tag,gold:p.gold,rueck:p.rueck,gegr:p.gegr,kb:p.kb&&KB()?KB().stand(p.kb):null,pbt:p.pbt&&PBT()?PBT().stand(p.pbt):null,pb:p.pb&&PBR()?PBR().stand(p.pb):null}})}}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.n)||d.n.length<2||d.n.length>MAX||!G(d.akt,0,d.n.length-1))return null;
 var n=[];for(var i=0;i<d.n.length;i++){var p=d.n[i];
  if(!p||p.id!==i||!G(p.x,0,WX-1)||!G(p.y,0,WY-1)||!G(p.pacht,0,1e6)||!G(p.lohn,0,1e6)||!G(p.vn,-1,VERWALTER-1)||!G(p.tag,0,M31)||!G(p.gold,0,MAX_GOLD)||!G(p.rueck,0,MAX_GOLD)||
   !G(p.gegr,0,M31)||(p.kon!==0&&p.kon!==1)||typeof p.name!=='string'||typeof p.ort!=='string')return null;
  var r={id:i,name:name(p.name),x:p.x,y:p.y,ort:name(p.ort),kon:p.kon,pacht:p.pacht,lohn:p.lohn,vn:p.vn,tag:p.tag,gold:p.gold,rueck:p.rueck,gegr:p.gegr,kb:null,pbt:null,pb:null};
  if(i!==d.akt){if(p.kb){r.kb=KB()?KB().ausStand(p.kb):null;if(!r.kb)return null}
   if(p.pbt&&PBT())r.pbt=PBT().ausStand(p.pbt)||null;if(p.pb&&PBR())r.pb=PBR().ausStand(p.pb)||null}      // wie der Kern: kaputter Betrieb/Bericht beginnt neu
  else if(p.kb||p.pbt||p.pb||p.gold)return null;      // der aktive Park liegt in z, sein Eintrag ist leer
  n.push(r)}
 return{akt:d.akt,n:n,meld:''}}

var PRK={ARTEN:ARTEN,befehl:befehl,schritt:schritt,kurz:kurz,pruefen:pruefen,abdruck:abdruck,stand:stand,ausStand:ausStand,
 MAX:MAX,TAG:TAG,HANDGELD:HANDGELD,PACHT_BILLIG:PACHT_BILLIG,PACHT_TEUER:PACHT_TEUER,LOHN:LOHN,ABSTAND:ABSTAND,BUDGETS:BUDGETS,VERWALTER:VERWALTER,
 aus:function(v){if(v!=null)AUS=!!v;return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=PRK;else root.AT3PARKS=PRK;
})(typeof self!=='undefined'?self:this);
