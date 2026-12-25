// WAS DIE DATEI TUT: Gerüst der Kampfbilder der 28 Betriebe draußen (AT3 Schritt RZ2, RAUBZUG_FAHRPLAN.md; self.AT3BETRIEBPLATZ). Sitzt auf den großen Karten aus KF0 (kampfkarte.js, 2080 × 1440) und stellt überall
// dasselbe hin: Beutehaufen in drei Füllständen, Wachposten je Stufe, Karrenplatz. Fehlt ein Bild, trägt die Geländekarte des Orts alles; so ist jeder Betrieb schon spielbar.
// Beschreibung b = die aus fangplatz.js, dazu betrieb ('iron-mine'), stufe 0–3, fuell {Ware: 0 leer, 1 halb, 2 voll}, fassung ('gruen'|'trocken'|'kalt'). Klein, speicherbar, gleiches b = gleiches Bild und gleiche Hindernisse.
//   mach(b, ziel) → b mit diesen Feldern; ziel aus betriebe.js ziel() (typ, stufe, nacht, waren, tiere mit voll und jetzt) · lesen(p,x,y,uhr[,ziel]) wie fangplatz.js, gleich mit Betrieb
// Nach außen dieselben Namen wie fangplatz.js: lade, maler, hindernisse, start (dazu gegner: zehn Plätze gegenüber), zeichner, schieb, imKampf, groesse, grund. Wer schon mit fangplatz.js arbeitet, muss nichts ändern: es reicht b hier.
//   beute(b) → [{w,x,y,r,fuell,male(g,fuell),geruest}] (Fuß bei 0,0, letzter Eintrag w:'weapons'; geruest: Haufen aus raubladen.js, das ihn selbst in 15 Schritten schrumpfen lässt) · karren(b) → [x,y] · beuteBei(b,x,y) → Eintrag oder null
//   posten(b) → was an Wachposten steht [{art,x,y,r}] · FANGKAMPF und Fernrohr: erst await lade(b)
// Ein Bild ist eine Datei betrieb/<id>.js und meldet sich an wie eine Karte der Phase KF (Kopf von kampfkarte.js: dinge, ferne, boden, male, kram, vorn, licht, leben), dazu freiwillig:
//   beute(b,H) → [{w,x,y,r,male(g,fuell)}]   je Ware ein Haufen, höchstens 108 breit und 74 hoch. Nur Ware, die in b.fuell steht, zählt; fehlt eine, stellt das Gerüst seinen Haufen hin. Ohne male: Haufen des Gerüsts an dieser Stelle
//   posten:{feuer:[[x,y],[x,y]],barrikade:[[x,y],[x,y]],turm:[x,y],glocke:[x,y],huette:[x,y]}, karren:[x,y], spuren:false (keine Radspuren vom Gerüst)
//   Haufen und Karren gehören zusammen: alles in einem Kasten von 560 × 460, sonst wird es am Handy beim Aufladen winzig. Was Startplätze oder den freien Weg in der Mitte versperrt, rückt das Gerüst zur nächsten freien Stelle.
//   Eigene Hindernisse (dinge mit r) höchstens 7; was zu nah an Haufen, Posten (aller Stufen) oder Karren steht, fällt weg. So stehen Bäume und Felsen immer gleich, egal wie der Betrieb gerade bewacht ist.
//   H hat zusätzlich die Holz-, Stein- und Schilderzeichner aus betriebzeichner.js (H.zeichnung, H.brett, H.klumpen, H.seil, H.schild, H.C).
// Kosten: gemalt wird im Hintergrundkern von kampfkarte.js, im Hauptkern nur fertige Bilder. Prüfen: tools/rz-bild.cjs. Notausschalter ?rz2=0, ?rz=0, ?kf=0 (kein Betrieb, nur die Geländekarte), ?rz11=0 bis ?rz38=0 je Bild.
(function(G){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,Q=G.location&&G.location.search||'';
var LISTE=['iron-mine','copper-mine','tin-mine','silver-mine','gold-wash','sulphur-pit','quarry','marble-quarry','woodcutter','resin-tapper','charcoal','fisher','sea-fishery','reed-cutter','peat-cut','salt-pan','hunter','trapper',
 'wheat-farm','barley-farm','oat-farm','sheep-farm','cattle-ranch','pig-farm','goat-pen','olive-grove','vineyard','orchard'];      // Reihenfolge = RZ11 bis RZ38
var TIERE={sheep:1,cattle:1,pigs:1},FASSUNG={2:'trocken',3:'trocken',4:'trocken',14:'trocken',15:'trocken',7:'kalt',8:'kalt',9:'kalt'};
var RAD={haufen:34,feuer:27,barrikade:40,turm:44,glocke:22,huette:32},LUFT=46,EIGEN=7;      // Sperrkreise; LUFT = freie Lücke zwischen zwei Hindernissen (ein Mann ist rund 30 breit)
var KARREN=[1000,1185],PLATZ=[[0,-160],[-150,-160],[-75,-278],[75,-278],[225,-278],[-225,-278]],WAFFEN=[150,-160];      // Haufen zum Karren; ohne eigenes Bild
var POSTEN={feuer:[[1450,1030],[1420,570]],barrikade:[[1150,640],[1330,1130]],turm:[1730,680],glocke:[1565,520],huette:[1620,1110]};
// ab welcher Stufe was steht. Unbewacht: nichts
var AB=[['feuer',0,1],['huette',0,1],['barrikade',0,2],['glocke',0,2],['turm',0,3],['barrikade',1,3],['feuer',1,3]];
var BILD={},an={};
function FP(){return G.AT3FANGPLATZ||(NODE?require('./fangplatz.js'):null)}
function KF(){return G.AT3KAMPFKARTE||(NODE?require('./kampfkarte.js'):null)}
function abgeschaltet(){return/[?&](rz2?|kf)=0(?![0-9])/.test(Q)}
function aus(id){var n=LISTE.indexOf(id);return n<0||new RegExp('[?&]rz'+(n+11)+'=0(?![0-9])').test(Q)}
function melde(A){if(!A||LISTE.indexOf(A.id)<0||typeof A.dinge!=='function'||typeof A.boden!=='function'||typeof A.male!=='function')throw new Error('Betriebsbild unvollständig: '+(A&&A.id));BILD[A.id]=A;MERK=[]}
function gilt(b){return !!(b&&b.betrieb&&b.g>1&&LISTE.indexOf(b.betrieb)>=0&&!abgeschaltet())}
function bild(b){return b.k!==0&&BILD[b.betrieb]&&!aus(b.betrieb)?BILD[b.betrieb]:null}      // k = 0: beim Auftrag war das Bild nicht da, dann bleibt es überall bei der Geländekarte
function kopie(b){var o={};for(var k in b)o[k]=b[k];return o}
function gelaende(b){var o=kopie(b);delete o.betrieb;delete o.stufe;delete o.fuell;delete o.fassung;delete o.ohneLicht;delete o.notbild;return o}

// ── Beschreibung ──
function fuellstand(e){var j=e.jetzt==null?e.voll:e.jetzt;return!(j>0)?0:j*2<=e.voll?1:2}      // wie raubladen.js
function mach(b,z){var o=kopie(b);if(!z||abgeschaltet()||!(o.g>1)||LISTE.indexOf(z.typ)<0)return o;o.betrieb=z.typ;o.stufe=Math.max(0,Math.min(3,z.stufe|0));o.fuell={};
 (z.waren||[]).concat(z.tiere||[]).forEach(function(e){o.fuell[e.w]=fuellstand(e)});o.fassung=o.schnee?'kalt':FASSUNG[o.biom]||'gruen';if(z.nacht)o.zeit='nacht';return o}
function lesen(p,x,y,uhr,z){return mach(FP().lesen(p,x,y,uhr),z)}

// ── Startplätze: Trupp wie überall, Gegner gegenüber mit etwas Abstand ──
function start(b){var S=FP().start(b);S.gegner=S.trupp.slice(1).map(function(p){return{x:2*FP().groesse(b).cx-p.x+90,y:p.y}});S.gegner.unshift({x:2*FP().groesse(b).cx-S.trupp[0].x+140,y:S.trupp[0].y});return S}

// ── Ordnung: wer steht wo. Reine Rechnung, in jedem Kern gleich ──
var MERK=[];
function ordnung(b){var k=JSON.stringify([b,!!bild(b),!!terrain(b)]),i;for(i=0;i<MERK.length;i++)if(MERK[i][0]===k)return MERK[i][1];var O=ordne(b);MERK.unshift([k,O]);MERK.length=Math.min(4,MERK.length);return O}
function terrain(b){var K=KF();return !bild(b)&&b.k!==0&&K&&K.eintrag?K.eintrag(FP().name(b)):null}
// ohne eigenes Bild steht nicht an jedem Ort alles auf den Punkt gleich
function verschoben(b,H){var P={},n=0;function um(p,i){i=typeof i==='number'?++n:0;return[p[0]+Math.round((H.hs(i,1,b.seed)-.5)*90),p[1]+Math.round((H.hs(i,2,b.seed)-.5)*50)]}      // i = 0: Turm, Glocke und Hütte rücken gemeinsam, sonst stünden sie ineinander
 for(var a in POSTEN)P[a]=Array.isArray(POSTEN[a][0])?POSTEN[a].map(um):um(POSTEN[a]);return P}
function ordne(b){var A=bild(b),T=terrain(b),H=KF().rechner(b),S=start(b),SP=S.trupp.concat(S.tiere,S.gegner),F=FP().groesse(b).feld,cy=FP().groesse(b).cy,L=[],alle=[],O={alle:alle,alt:[]};
 function frei(x,y,r){if(x<F[0]+r||x>F[2]-r||y<F[1]+4||y>F[3]-4||y-r<cy+62&&y+r>cy-53)return false;for(var i=0;i<SP.length;i++)if(Math.hypot(SP[i].x-x,SP[i].y-y)<r+48)return false;
  for(i=0;i<L.length;i++)if(Math.hypot(L[i].x-x,L[i].y-y)<r+L[i].r+(L[i].luft==null?LUFT:L[i].luft))return false;return !b.wasser||b.ort||H.nass(x,y)<-r}
 // gewünschte Stelle oder die nächste freie daneben
 function stelle(p,r){var x=Math.round(p[0]),y=Math.round(p[1]);if(frei(x,y,r))return[x,y];for(var d=10;d<700;d+=10)for(var n=Math.max(8,Math.round(d/5)),i=0;i<n;i++){var a=(i%2?-1:1)*Math.ceil(i/2)/n*H.TAU+Math.PI/2,u=Math.round(x+Math.cos(a)*d),v=Math.round(y+Math.sin(a)*d);if(frei(u,v,r))return[u,v]}return null}
 function belege(p,r){L.push({x:p[0],y:p[1],r:r});return p}
 // Karren zuerst: am unteren Rand, bei Wasser von unten oder links dorthin gerückt, wo er trocken steht
 var kp=(A&&A.karren||KARREN).slice(),v;if(b.wasser&&!b.ort)for(v=0;v<40&&[-190,-60,100].some(function(d){return H.nass(kp[0]+d,kp[1]+20)>-20});v++){if(b.wasser===3)kp[1]-=10;else kp[0]+=b.wasser===2?-12:12}
 O.karren=kp;[-140,-40,60].forEach(function(d){L.push({x:kp[0]+d,y:kp[1]-14,r:44,luft:36})});
 // Haufen: erst die des Bilds, dann fehlende vom Gerüst; Platz für die Waffen der Besiegten ist immer reserviert
 var eigen={},W=Object.keys(b.fuell||{});(A&&A.beute?A.beute(b,H)||[]:[]).forEach(function(e){eigen[e.w]=e});
 O.beute=W.concat('weapons').map(function(w,i){var e=eigen[w],q=PLATZ[i%PLATZ.length],r=Math.max(20,Math.min(54,e&&e.r||RAD.haufen)),p=stelle(e?[e.x,e.y]:w==='weapons'?[kp[0]+WAFFEN[0],kp[1]+WAFFEN[1]]:[kp[0]+q[0],kp[1]+q[1]],r)||[kp[0]+q[0],kp[1]+q[1]];belege(p,r);
  return{w:w,x:p[0],y:p[1],r:r,fuell:w==='weapons'?0:b.fuell[w]|0,eigen:e&&e.male||null}});
 // Wachposten aller Stufen belegen ihren Platz, hingestellt werden nur die dieser Stufe
 var PO=Object.assign({},A?POSTEN:verschoben(b,H),A&&A.posten);O.posten=[];AB.forEach(function(a){var q=PO[a[0]],p;if(!q)return;q=Array.isArray(q[0])?q[a[1]]:a[1]?null:q;if(!q||!(p=stelle(q,RAD[a[0]])))return;belege(p,RAD[a[0]]);if((b.stufe|0)>=a[2])O.posten.push({art:a[0],x:p[0],y:p[1],r:RAD[a[0]],nr:a[1]})});
 O.beute.forEach(function(e){if(e.w!=='weapons')alle.push({art:'haufen',geruest:1,w:e.w,x:e.x,y:e.y,r:e.fuell?e.r:0,hp:e.fuell?9999:0,mb:260,mh:200,fuell:e.fuell,eigen:e.eigen,bild:'Kiste',schatten:e.fuell?undefined:false})});
 O.posten.forEach(function(e){alle.push({art:e.art,geruest:1,x:e.x,y:e.y,r:e.r,hp:9999,nr0:e.nr,mb:e.art==='turm'?300:240,mh:e.art==='turm'?420:240,bild:{feuer:'Felsblock',barrikade:'Totholz',turm:'Kiste',glocke:'Baumstumpf',huette:'Kiste'}[e.art]})});
 // Eigenes des Bilds oder der Geländekarte
 var n=0,R=T?FP().hindernisse(gelaende(b)).reduce(function(m,o){m[o.nr]=1;return m},{}):null;
 if(A||T)(A?A.dinge(b,H):T.dinge(gelaende(b),H)).forEach(function(o,i){if(o.hp>0&&o.r){if(n>=EIGEN||R&&!R[i]||!frei(o.x,o.y,o.r))return;n++;belege([o.x,o.y],o.r)}alle.push(Object.assign({},o,{geruest:0,art0:1,bild:'Feldstein'}))});
 else FP().hindernisse(gelaende(b)).forEach(function(o){if(n>=EIGEN||!frei(o.x,o.y,o.r))return;n++;belege([o.x,o.y],o.r);O.alt.push(o)});
 return O}
// nr = Platz in alle (kampfkarte.js), -1 = steht im Bild der alten Machart und wird dort halb durchsichtig gemalt. neu: nur auf der fertigen Karte zu sehen, im Ersatzbild nicht
function hindernisse(b){if(!gilt(b))return FP().hindernisse(b);var O=ordnung(b),L=[];O.alle.forEach(function(o,i){if(o.r&&o.hp>0)L.push({x:o.x,y:o.y,r:o.r,type:'sprite',hp:o.hp,sid:L.length,nr:i,neu:1,bild:o.bild,v:1,haufen:o.art==='haufen'&&o.geruest?1:0})});
 O.alt.forEach(function(o){L.push({x:o.x,y:o.y,r:o.r,type:'sprite',hp:o.hp,sid:L.length,nr:-1,bild:o.bild,v:o.v,haufen:0})});return L}
function posten(b){return gilt(b)?ordnung(b).posten.map(function(e){return{art:e.art,x:e.x,y:e.y,r:e.r}}):[]}
function karren(b){return gilt(b)?ordnung(b).karren.slice():null}
// Bilder der Haufen kommen fertig aus dem Hintergrundkern (Maler dieses Schauplatzes), bis dahin malt niemand etwas
function beute(b){if(!gilt(b))return[];return ordnung(b).beute.map(function(e){return{w:e.w,x:e.x,y:e.y,r:e.r,fuell:e.fuell,geruest:!e.eigen,male:function(g,f){var K=KF(),M=K&&K.stand&&K.stand();return !!(M&&M.haufen&&M.haufen(g,e.w,f==null?e.fuell:f))}}})}
function beuteBei(b,x,y){var g=null,m=1e9;beute(b).forEach(function(e){var dx=Math.abs(x-e.x),dy=y-e.y;if(dx>62||dy<-82||dy>24)return;var d=dx+Math.abs(dy+28);if(d<m){m=d;g=e}});return g}

// ── Laden ──
var hier=G.document&&G.document.currentScript&&G.document.currentScript.src||'',basis=hier.replace(/[^/]*$/,''),version=(hier.match(/\?.*$/)||['?v=f82a2e26'])[0];
function skript(f){return an[f]||(an[f]=new Promise(function(ja){var s=G.document.createElement('script');s.src=basis+f+version;s.onload=ja;s.onerror=function(){an[f]=null;console.warn('Betriebsbild fehlt: '+f);ja()};G.document.head.appendChild(s)}))}
function ladeBild(b){return !G.document||!gilt(b)||aus(b.betrieb)||BILD[b.betrieb]||b.k===0?Promise.resolve():skript('betrieb/'+b.betrieb+'.js')}      // ruft fangplatz.js lade(b)
function lade(b){return(FP()?Promise.resolve():skript('fangplatz.js')).then(function(){return FP().lade(b)})}

// ── Karte für kampfkarte.js (Hintergrundkern): Bild des Betriebs oder Geländekarte, dazu das Gerüst ──
function karte(b){return gilt(b)?{id:b.betrieb,dinge:function(){return ordnung(b).alle}}:null}
function malkarte(b){var A=bild(b),T=terrain(b),X=A||T,O=ordnung(b),Z=G.AT3BETRIEBZEICHNER,g0=T?gelaende(b):b,Y={id:b.betrieb,texte:[A?'betrieb-'+b.betrieb:T?'kampfkarte-'+T.id:null,'betriebplatz'],werkzeug:function(H){Z.werkzeug(H)},dinge:function(){return O.alle},
  boden:function(g,_,H){if(X)X.boden(g,g0,H);else Z.gelaende(g,b,H);if(!A||A.spuren!==false)Z.karrenplatz(g,O.karren,b,H)},
  male:function(g,d,_,H){if(d.geruest)Z.male(g,d,b,H);else X.male(g,d,g0,H)},
  licht:function(){var L=X&&X.licht&&X.licht(g0)||{},q=(L.quellen||[]).slice(),k={tag:0,abend:.34,nacht:.9}[b.zeit]||0;if(k)O.posten.forEach(function(p){if(p.art==='feuer')q.push({x:p.x,y:p.y-14,r:330,farbe:b.zeit==='abend'?[1,.3,.1]:[1,.42,.03],kraft:k});if(p.art==='turm')q.push({x:p.x+34,y:p.y-150,r:150,farbe:b.zeit==='abend'?[1,.3,.1]:[1,.46,.06],kraft:k*.7})});
   // RZ39: Auf dunklem Waldboden blieb die Nacht fast so hell wie der Tag (sechs Bilder). Hier gilt für alle dasselbe Nachtblau, die übrigen bleiben, wie sie sind.
   if(A&&b.zeit==='nacht'&&!L.farbe){var V=FP().lichtVon(g0),m=Math.min(1,.92/Math.max(V[0],V[1],V[2]));L=Object.assign({farbe:[V[0]*m,V[1]*m,V[2]*m]},L)}
   return Object.assign({},L,{quellen:q,himmel:X?0:1})},
  leben:function(_,H){return O.posten.filter(function(p){return p.art==='feuer'}).map(function(p){return Z.feuerteil(p,b,H)}).concat(X&&X.leben?X.leben(g0,H):[])},
  haufen:function(H){return O.beute.filter(function(e){return e.w!=='weapons'}).map(function(e){return{w:e.w,bilder:[0,1,2].map(function(f){return Z.haufenbild(e,f,b,H)})}})}};
 ['ferne','vorn','kram'].forEach(function(n){if(X&&X[n])Y[n]=function(p,q,r){return n==='kram'?X.kram(g0,q):X[n](p,g0,r)}});return Y}

function durch(n){return function(){var F=FP();return F[n].apply(F,arguments)}}
var API={LISTE:LISTE,TIERE:TIERE,HB:112,HH:88,abgeschaltet:abgeschaltet,suche:function(q){Q=q},melde:melde,da:function(id){return !!BILD[id]&&!aus(id)},gilt:gilt,mach:mach,lesen:lesen,fuellstand:fuellstand,start:start,hindernisse:hindernisse,posten:posten,karren:karren,beute:beute,beuteBei:beuteBei,
 lade:lade,ladeBild:ladeBild,karte:karte,malkarte:malkarte};
['zeichner','schieb','imKampf','groesse','grund','name','lichtVon','plan'].forEach(function(n){API[n]=durch(n)});if(!abgeschaltet())API.maler=durch('maler');      // ohne maler nimmt raubladen.js wie bisher fangplatz.js
if(NODE)module.exports=API;G.AT3BETRIEBPLATZ=API;
})(typeof self!=='undefined'?self:globalThis);
