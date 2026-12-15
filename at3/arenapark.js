// WAS DIE DATEI TUT: Datenkern der Arena-Parks auf der ganzen Weltkarte (AT3 Schritt AP0, ARENAPARK_FAHRPLAN.md): jede Stadt ab Ortsgröße G4 hat genau eine fertige Arena.
// Klasse, Name, Besitzer, Baustil, Eigenart, Preisgeld und Kampftage entstehen beim Nachfragen aus Seed und Ortsnummer; nichts wird gespeichert, kein Math.random,
// gleicher Seed + gleicher Ort = gleiche Arena auf jedem Gerät und jedem Kern. Die Schnittstelle ist im Fahrplan festgeschrieben (AP2–AP10 bauen darauf).
// w = {seed, A} (A = weltgen.ansicht der Erde, im Weltkern z.wg.ans), k = Ortsnummer (Knotenindex im Ortsnetz, wie fremdarena.js).
//  hat(w,k) wahr ab G4 · von(w,k) → {k, klasse 1–4, gr 4–7, stil 'stein'|'lehm'|'holz', name, besitzer {art 'reich'|'fuerst'|'graf'|'vorsteher', einheit (−1 keine), person},
//  eigenart (0 keine, sonst 1–EIGEN, Text ap.eigen.<n>), preis (Gold je Kämpfer), takt, versatz} oder null · kampftag(w,k,tag) · naechster(w,k,tag) → erster Kampftag ab tag (tag zählt mit), −1 ohne Arena.
// Größe = Grundgröße des Orts (orte.js groesse), nicht die gewachsene (ortswachstum.js): wie Sitze, Straßen und Außenposten bleibt die Arena stehen, wo und wie sie ist.
// Besitzer = vorhandene Personen aus herrscher.js: sitzt im Ort ein Herrscher, gehört sie dem ranghöchsten (Reich, auch Vasallenreich; Fürst = hat Untergebene; Graf = unterste Stufe),
// sonst dem Vorsteher. person trägt zusätzlich k und nr wie stadtleute.js/reichsleute.js (Vorsteher k = Ort, Herrscher k = −(Einheit+1), nr 0), damit die Anzeige sie antippbar machen kann.
// Namen sind Eigennamen (wie ortsnamen.js, in jeder Sprache gleich) und stehen darum hier, alle übrigen Texte in sprache/arenapark-en.json (ap.klasse.*, ap.eigen.*).
// Kerne: reine Rechnung ohne Bildschirm (Weltkern, Bildkern, Node). Kosten: Sitztafel einmal je Welt, danach wenige Mikrosekunden je Arena, unabhängig von der Weltgröße (Regel 14).
// Vorschläge (Regel 11): Preis und Takt je Klasse, Eigenart bei jeder 4. Arena, Baustil je Kultur. Notausschalter ?ap=0 (alles) und ?ap0=0: keine Arena-Parks.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]ap0?=0(&|$)/.test(root.location.search||''));
var AB=4, EIGEN=48;
// Klassen 1–4 (Ortsgröße G4–G7): Preis je Kämpfer, jeden takt-ten Tag Spiele, Namen (der erste ist der Klassenname aus gebaeude.json)
var KLASSEN=[null,
 {preis:50,takt:4,name:['Sand Pit','Mud Ring','Knuckle Yard','Shallow Ditch','Gravel Patch','Bruise Garden','Splinter Pen','Threepenny Pit','Tooth Yard','Limping Ground','Bucket','Rake and Shovel']},
 {preis:100,takt:3,name:['Bone Mill','Rib Cage','Meat Press','Marrow Works','Chopping Floor','Crutch Factory','Limb Market','Threshing Floor','Carving Yard','Widow Works','Gut Foundry','Orphanage Annex']},
 {preis:200,takt:2,name:['Blood Ring','Crimson Bowl','Slaughter Court','Howling Oval','Coffin Court','Grand Abattoir','Weeping Rotunda','Screaming Gallery','Vein Exchange','Iron Theatre','Red Circle','Undertakers\' Rest']},
 {preis:300,takt:1,name:['Great Amphitheatre','Golden Slaughterhouse','Eternal Bowl','Grand Mincer','Palace of Splinters','Crown of Sand','Hall of Final Applause','Colossal Misunderstanding','House of Ten Thousand Widows','Monument to Poor Judgement','Theatre of Regrettable Decisions','Great Red Basin']}];
var BEIWORT=['Honest','Leaking','Unpaid','Second-Best','Sticky','Reluctant','Condemned','Cheerful','Crooked','Hungry','Respectable','Unlicensed','Rebuilt','Infamous','Merciful','Overpriced',
 'Haunted','Draughty','Freshly Raked','Temporary','Forgiving','Uninsured','Tilted','Celebrated'];
// Baustil je Kultur 1–24 nach ihrem Ortsbild (kulturen.json baustil: Marmor, Kuppeln, Stufen, Feldstein, Erdbau auf Bruchstein → Stein; Lehmziegel, Rotlehm → Lehm;
// Palisaden, Langhäuser, Pfahlbauten, Zelte, Pagoden → Holz; Zelte der Wüste → Lehm). Klima geht vor: ohne Bäume kein Holz, in Nässe und Frost kein Lehm.
var ST=['stein','lehm','holz'];
var STIL=[0,0,0,1,1,0,2,2,0,2,2,2,2,2,2,2,1,1,0,2,2,2,0,2];
var LEHMZONE={9:1,10:1}, HOLZZONE={2:1,3:1,4:1,11:1,12:1,13:1};     // Hauptzone um den Ort: Wüste, Savanne | Schnee, Tundra, Nadelwald, Regenwald, Sumpf, Mangroven

function lade(g,f){if(root[g])return root[g];if(typeof module!=='undefined'&&module.exports)return require('./'+f);
 if(typeof root.importScripts==='function'){try{root.importScripts(f+((root.location&&root.location.search)||''))}catch(e){return null}return root[g]||null}return null}
function OR(){return lade('AT3ORTE','orte.js')}
function ON(){return lade('AT3ORTSNAMEN','ortsnamen.js')}
function HS(){return lade('AT3HERRSCHAFT','herrschaften.js')}
function HR(){return lade('AT3HERRSCHER','herrscher.js')}
// 32-Bit-Mischung wie überall in AT3, eigenes Salz je Angabe
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function zz(seed,zelle,salz){return mix(mix((seed>>>0)^Math.imul(zelle+1,0x9e3779b1)^0xa9e4a0)^Math.imul(salz+1,0xc2b2ae35))}

// Ranghöchste Einheit je Sitz (Einheit + 1, 0 = kein Sitz) und „hat Untergebene“ je Einheit, einmal je Welt (gleiche Regel wie orte.js sitze)
var SZ=new WeakMap();
function sitze(A){var hs=A.hs,s=SZ.get(hs);if(s)return s;var T=hs.tab,n=hs.zahl[0],nO=A.kopf[0],S=new Uint16Array(nO),kind=new Uint8Array(n),u;
 for(u=0;u<n;u++){var ob=T[u*4];if(ob)kind[ob-1]=1}
 for(u=0;u<n;u++){var o=T[u*4+1];if(o>=nO)continue;if(!S[o]||(T[u*4+2]&3)<(T[(S[o]-1)*4+2]&3))S[o]=u+1}
 s={S:S,kind:kind};SZ.set(hs,s);return s}
function besitzer(seed,A,k,kultur){var P=HR(),H=HS(),art=A.orte[k]>>>24,p,u;if(!P)return null;
 if(A.hs&&A.hs.zahl[0]&&H){var s=sitze(A);u=s.S[k]-1;
  if(u>=0){var e=H.einheit(A.hs,A.vk,u);p=P.herrscher(seed,e);if(p){p.k=-(u+1);p.nr=0;return{art:e.stufe===0?'reich':s.kind[u]?'fuerst':'graf',einheit:u,person:p}}}
  u=A.hs.ort[k]-1;if(u>=0){p=P.vorsteher(seed,k,art,H.einheit(A.hs,A.vk,u));if(p){p.k=k;p.nr=0;return{art:'vorsteher',einheit:u,person:p}}}}
 // Niemandsland oder ältere Erde ohne Herrschaften (kommt in den Testwelten nicht vor): derselbe Vorsteher ohne Einheit
 p=P.person(seed,2,k,kultur||1+zz(seed,A.orte[k]&0xffffff,9)%24,3);p.sys=0;p.art=art;p.amt='v';p.k=k;p.nr=0;return{art:'vorsteher',einheit:-1,person:p}}
function stil(kultur,zone){var s=kultur>=1&&kultur<=24?STIL[kultur-1]:0;if(s===2&&LEHMZONE[zone])s=1;else if(s===1&&HOLZZONE[zone])s=2;return ST[s]}
function name(h,klasse,ort){var N=KLASSEN[klasse].name,n=N[(h>>>4)%N.length],f=h%10,in_=/ (of|to) /.test(n)?' in ':' of ';
 if(f>7)return'The '+ort+' '+n;return'The '+(f>4?BEIWORT[(h>>>12)%BEIWORT.length]+' ':'')+n+in_+ort}

// Ortsgröße ab G4, sonst 0
function gr(w,k){var A=w&&w.A,O;if(AUS||!A||!A.orte||!A.kopf||typeof k!=='number'||k!==Math.floor(k)||k<0||k>=A.kopf[0]||!(O=OR()))return 0;var g=O.groesse(w.seed>>>0,A,k);return g>=AB?g:0}
function hat(w,k){return gr(w,k)>0}
function versatz(w,k,takt){return zz(w.seed>>>0,w.A.orte[k]&0xffffff,1)%takt}
function von(w,k){var g=gr(w,k);if(!g)return null;var seed=w.seed>>>0,A=w.A,z=A.orte[k]&0xffffff,c=g-AB+1,K=KLASSEN[c],r=OR().roh(seed,A,k,ON()),e=zz(seed,z,2);
 return{k:k,klasse:c,gr:g,stil:stil(r.kultur,r.zonen.length?r.zonen[0][0]:-1),name:name(zz(seed,z,3),c,r.name),besitzer:besitzer(seed,A,k,r.kultur),
  eigenart:e%4?0:1+(e>>>8)%EIGEN,preis:K.preis,takt:K.takt,versatz:versatz(w,k,K.takt)}}
// Tage bis zum nächsten Kampftag ab tag (0 = heute), −1 ohne Arena. Nur Größe und eine Mischung, kein Besitzer, kein Name
function warten(w,k,tag){var g=gr(w,k);if(!g)return -1;var t=KLASSEN[g-AB+1].takt,m=(Math.floor(tag)+versatz(w,k,t))%t;if(m<0)m+=t;return m?t-m:0}
function kampftag(w,k,tag){return warten(w,k,tag)===0}
function naechster(w,k,tag){var n=warten(w,k,tag);return n<0?-1:Math.floor(tag)+n}

var P={AB:AB,EIGEN:EIGEN,KLASSEN:KLASSEN,BEIWORT:BEIWORT,STIL:STIL,LEHMZONE:LEHMZONE,HOLZZONE:HOLZZONE,hat:hat,von:von,kampftag:kampftag,naechster:naechster,stil:stil,
 aus:function(v){if(v!=null)AUS=!!v;P.AUS=AUS;return AUS}};
P.AUS=AUS;
if(typeof module!=='undefined'&&module.exports)module.exports=P;else root.AT3ARENAPARK=P;
})(typeof self!=='undefined'?self:this);
