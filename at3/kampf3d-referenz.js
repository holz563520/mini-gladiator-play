// WAS DIE DATEI TUT: Kampfeditor 3D: die drei festen Referenzkämpfe für die lebendigen Köpfe (KF01, KOPF3D_FAHRPLAN.md): Duell, 3 gegen 3, 10 gegen 10. Aufstellung, Kampfnummer, Platz und Zahl der Rechenkerne liegen fest: Derselbe Browser zeigt immer denselben Kampf. Zwei Browserfassungen rechnen sin, exp usw. in der letzten Stelle verschieden, dort läuft er anders. Verglichen wird darum immer im selben Browser.
// Ansehen: kampf3d-feld.html?referenz=duell|drei|zehn · Messen: dazu &messen=1 (Zahl der Läufe, kampf3d-messen.js). Werkzeug: tools/kopf3d-referenz.cjs, Test: tests/kopf3d-referenz.cjs.
// ⚠ Nicht ändern: Spätere Schritte (KF02 bis KF32) vergleichen gegen genau diese Kämpfe. Braucht ein Schritt eine andere Szene, eine neue dazustellen.
(function(W){'use strict';
const t=(t,n,k,r,h,s,a,w)=>({t,n,k,r,g:3,h,b:'keiner',u:'keiner',w,a:a||'gladius',s:s||'keiner'});
const szenen={
 duell:{name:'Duell',kerne:1,a:{p:'grube',nr:5,s:[[t('titus',1,6,'metal','keiner','','','Zäh')],[t('felix',1,6,'metal','keiner','','','Zäh')]]}},
 drei:{name:'3 gegen 3',kerne:1,a:{p:'grube',nr:2,s:[[t('titus',2,6,'metal','keiner','','','Zäh'),t('brutus',1,6,'metal','wie','scutum','','Zäh')],[t('rufus',2,6,'metal','keiner','','','Zäh'),t('varro',1,6,'metal','wie','scutum','','Zäh')]]}},
 zehn:{name:'10 gegen 10',kerne:4,a:{p:'feld',nr:1,s:[[t('titus',4,6,'metal','keiner','','','Zäh'),t('cassia',3,6,'metal','wie','scutum','','Zäh'),t('brutus',3,6,'medium','wie','','axe','Zäh')],[t('felix',4,6,'metal','keiner','','','Zäh'),t('varro',3,6,'metal','wie','scutum','','Zäh'),t('rufus',3,6,'medium','wie','','axe','Zäh')]]}}};
// Messfenster in Kampfschritten, nicht in Sekunden: So haben beide Seiten eines Vergleichs immer genau dieselbe Arbeit, auch auf einem langsamen Gerät
const FENSTER={warm:900,mess:3600};
// Fingerabdruck: Lage aller Männer auf das letzte Bit, fortlaufend. men = [[nr,Float32Array,Anfang],…]
const abdruck=(h,men,zahlen)=>{men.sort((a,b)=>a[0]-b[0]);for(const[nr,w,o]of men){h=Math.imul(h^nr,16777619);const u=new Uint32Array(w.buffer,w.byteOffset,w.length);for(let i=o;i<o+zahlen;i++)h=Math.imul(h^u[i],16777619)}return h>>>0};
const API={szenen,FENSTER,abdruck,JE:60};
if(typeof module==='object'&&module.exports)module.exports=API;else W.K3DREF=API;
})(typeof self!=='undefined'?self:globalThis);
