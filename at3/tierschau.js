// WAS DIE DATEI TUT: Tierschau des Parks (AT3 N12k3: Menagerie und Beastrium). Teil a: Tierarten mit ihrer Käfigansicht aus 1.0, Lage je Drehung (wie lastpark.json
// „dreh“), Plätze aus tierschau-plaetze.js (Käfige, Gehege, Schaupunkte, Besucherweg, Pfleger), Belegung der Käfige nur mit gefangenen Tieren (Regel 24: Tiere nur
// fangen und verkaufen, nie kaufen; es gibt hier keinen Kauf) und die Auswahl der Käfige im Sichtbereich (nur dort bewegen sich die Tiere, Leistung).
// Heute fängt AT3 nur Hunde (hundfang.js, Zwinger z.dwi.zw); Katzen, Bären und Stiere kommen mit dem Beast Catcher's Camp (Phase T) in z.tsc.tiere,
// bis dahin bleiben ihre Käfige leer und zeigen ein Schild.
// Reine Rechnung ohne Bildschirm, läuft auf jedem Kern (Belegung im Weltkern, Sichtbereich auf dem Hauptkern). Kosten: Belegung O(Käfige × Tiere) mit höchstens
// 8 Käfigen je Bau, Sichtbereich O(Käfige); nichts hängt von der Weltgröße ab (Regel 14). Notausschalter ?n12k3=0 (keine Tiere, leere Käfige wie die Bilder).
// Wiederverwendet (Regel 17): Hunde aus dem Zwinger von hundfang.js, Käfigansichten und Zeichner aus 1.0 (hund-zwinger.js, katze-zwinger.js, baer-zwinger.js,
// stier-stall.js, nur gelesen), Käfigreihen des Beastriums aus 2.0 (welt-gebaeude.js), Lagen wie theater-sitze.js.
// N12k3b Bauen und Anschluss: beide Bauten kommen mit dem Masterplan (daten/masterplan.json: Beastrium Stufe 2, Menagerie Stufe 3) samt Warteschleife nach
// parkgrundriss.json (Beastrium 30 Plätze, Menagerie 40), Häuschen und Bild je Drehung (lastpark.json „dreh“) über den Komplettbau. Fehlt einer im Park, obwohl
// seine Stufe gebaut ist, schlägt der Plantisch ihn als Einzelbau vor (vorschlag(), wie kampfgrube.js: einzelvorschlag.js lädt diese Datei, Weltkern
// einzelbau.js suchenAttr/bauenAttr: Tor zur Straße, Schlange vom Eingangshäuschen zum Tor, Weg vom Tor zum Ausgangshäuschen, Regel 20). Vor seiner Stufe nicht,
// sonst stünde er mit der Stufe ein zweites Mal im Park (der Masterplan prüft Erfindungen nicht). Zum Testen ?tierschauFrei=1 (ab Stufe 1). Notausschalter ?n12k3b=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n12k3=0/.test(root.location.search||''));
var BAUTEN=['menagerie','beastrium'];
var DREH=['vorn','vorn-i','hinten','hinten-i'];             // Tor Süd, Ost, Nord, West (wie lastpark.json „dreh“)
// Tierarten: Zeichner und Käfigansicht aus 1.0, kleinste passende Käfigklasse
var ARTEN={
 hund:{zeichner:'DOG',datei:'hund.js',kaefig:'hund-zwinger.js',klasse:'klein',name:'Dog'},
 katze:{zeichner:'KATZE',datei:'katze.js',kaefig:'katze-zwinger.js',klasse:'mittel',name:'Cat'},
 baer:{zeichner:'BAER',datei:'baer.js',kaefig:'baer-zwinger.js',klasse:'gross',name:'Bear'},
 stier:{zeichner:'STIER',datei:'stier.js',kaefig:'stier-stall.js',klasse:'gross',name:'Bull'}};
var KLASSE={klein:0,mittel:1,gross:2};
function P(){return root.AT3TIERSCHAU_PLAETZE||(typeof module!=='undefined'&&module.exports?require('./tierschau-plaetze.js'):null)}
function lage(bau,dreh){var p=P();if(!p||BAUTEN.indexOf(bau)<0)return null;return p[bau+'-'+DREH[(dreh|0)&3]]||null}
function istTier(t){return !!t&&typeof t==='object'&&typeof t.id==='string'&&t.id.length>0&&t.id.length<=40&&ARTEN.hasOwnProperty(t.art)}
// Gefangene Tiere des Spielstands (nur gefangen, Regel 24): Hunde aus dem Zwinger (z.dwi.zw: [Kennung, Name, Seed, Stufe, …]), andere aus z.tsc.tiere.
function gefangene(z){var L=[];if(AUS||!z)return L;
 var zw=z.dwi&&Array.isArray(z.dwi.zw)?z.dwi.zw:[];
 zw.forEach(function(e){if(Array.isArray(e)&&typeof e[0]==='string'&&e[0])L.push({id:e[0],art:'hund',name:String(e[1]||'').slice(0,40),seed:e[2]>>>0,stufe:e[3]|0,quelle:'zwinger'})});
 var ts=z.tsc&&Array.isArray(z.tsc.tiere)?z.tsc.tiere:[];
 ts.forEach(function(t){if(istTier(t)&&t.gefangen===1)L.push({id:t.id,art:t.art,name:String(t.name||'').slice(0,40),seed:t.seed>>>0,stufe:t.stufe|0,quelle:'fang'})});
 return L}
// Belegung: je Käfig höchstens ein Tier; jedes Tier in den kleinsten freien Käfig, der seine Art nimmt (gleiche Klasse zuerst), in fester Reihenfolge
// (Tiere nach Kennung). Ein Tier steht in höchstens einem Bau: vergeben = Kennungen, die schon woanders stehen. Ergebnis {käfig: tier}, Rest in „ohne“.
function belegung(L,tiere,vergeben){var R={plaetze:{},ohne:[]};if(AUS||!L)return R;var weg=vergeben||{};
 var T=(tiere||[]).filter(istTier).filter(function(t){return !weg[t.id]}).sort(function(a,b){return a.id<b.id?-1:a.id>b.id?1:0});
 var K=L.kaefige.slice().sort(function(a,b){return KLASSE[a.klasse]-KLASSE[b.klasse]||(a.id<b.id?-1:1)});
 T.forEach(function(t){var min=KLASSE[ARTEN[t.art].klasse],k=null,i;
  for(i=0;i<K.length;i++){var c=K[i];if(R.plaetze[c.id]||c.arten.indexOf(t.art)<0||KLASSE[c.klasse]<min)continue;k=c;break}
  if(k){R.plaetze[k.id]=t;weg[t.id]=1}else R.ohne.push(t)});
 return R}
// Sichtbereich: Käfige, deren Lauffläche das Rechteck sicht (Welt in 1/16 Feld: x0, y0, x1, y1) schneidet; ox, oy = linke obere Ecke der Fläche in Feldern.
// Nur diese Tiere bewegen sich (Verhalten aus der Käfigansicht), alle anderen ruhen ohne Rechnung.
function sichtbar(L,ox,oy,sicht){var R=[];if(!L||!sicht)return R;var dx=ox*16,dy=oy*16;
 L.kaefige.forEach(function(c){var r=c.r;if(r[2]+dx<sicht[0]||r[0]+dx>sicht[2]||r[3]+dy<sicht[1]||r[1]+dy>sicht[3])return;R.push(c.id)});return R}
// ── N12k3b: Bauvorschlag am Plantisch (o = {k: Komplettbau des Parks, KAT: Katalog nach id, t: Texte, name: Name}; Eintrag oder null) ──
var loc=root.location&&root.location.search||'',AUS_B=/[?&]n12k3b=0/.test(loc),FREI=/[?&]tierschauFrei=1/.test(loc);
var STUFE={beastrium:2,menagerie:3};                        // wie daten/masterplan.json (Test at3-n12k3b prüft das)
var GROESSE={menagerie:{w:12,h:10},beastrium:{w:10,h:10}};
function vorschlag(id,o){var k=o&&o.k;if(AUS||AUS_B||!k||!(k.stufe>=1)||!STUFE[id])return null;
 if((k.bauten||[]).some(function(b){return b.id===id}))return null;                                     // steht schon oder ist im Bau
 if(!FREI&&!(k.stufe>=STUFE[id]))return null;                                                           // vor seiner Stufe bringt ihn der Masterplan
 var g=o.KAT&&o.KAT[id],G=g&&g.groesse&&g.groesse.w?g.groesse:GROESSE[id];
 return{id:'ts-'+id,art:'attraktion',bid:id,tk:id,name:o.name?o.name(id):(id==='menagerie'?'Menagerie':'Beastrium'),grund:o.t?o.t(id+'.grund'):'',kosten:G.w*G.h+26,ablehnen:function(){}}}
var BAU_API={};BAUTEN.forEach(function(id){BAU_API[id]={id:id,vorschlag:function(o){return vorschlag(id,o)}}});
if(typeof module==='undefined'||!module.exports){root.AT3EINZEL_ATTR=root.AT3EINZEL_ATTR||{};BAUTEN.forEach(function(id){root.AT3EINZEL_ATTR[id]=BAU_API[id]})}
var API={AUS:AUS,STUFE:STUFE,vorschlag:vorschlag,bAus:function(v){if(v!=null)AUS_B=!!v;return AUS_B},frei:function(v){if(v!=null)FREI=!!v;return FREI},BAUTEN:BAUTEN,DREH:DREH,ARTEN:ARTEN,KLASSE:KLASSE,lage:lage,gefangene:gefangene,belegung:belegung,sichtbar:sichtbar,istTier:istTier};
if(typeof module!=='undefined'&&module.exports)module.exports=API;else root.AT3TIERSCHAU=API;
})(typeof self!=='undefined'?self:this);
