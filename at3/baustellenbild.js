// WAS DIE DATEI TUT: Baustellenbild für Gebäude des Komplettbaus im Bau (Schritt N12e2c). Statt einer Lücke steht auf jedem noch nicht fertigen Gebäude
// ein vorgezeichnetes Baustellenbild (Kartei baustelle-<g>x<g>-<stufe>, Grafik tools/at3-baustelle.py): Größe 2, 4 oder 6 Felder nach der kleineren Seite
// des Gebäudes (Bude 3–4 → 2, ab 5 → 4, ab 8 → 6, wie die Bilder der fertigen Gebäude), Stufe aus dem Fortschritt in Achteln (komplettbau.js fort):
// 0–2 abgesteckt, 3–5 Fundament, 6–7 Rohbau. Wartende Gebäude zeigen die abgesteckte Baustelle. Fertige Gebäude bekommen ihr eigenes Bild (komplettbau fest).
// Kerne: reine Rechnung auf der Meldung des Weltkerns (höchstens 32 Gebäude), läuft auf dem Hauptkern nur bei einer neuen Meldung; je Gebäude ein
// Bild wie die fertigen Gebäude, keine neue Zeichenart (Regel 20). Notausschalter ?n12e2c=0 (in spiel.js).
(function(root){
'use strict';
var WX=614400;
function um(x){return((x%WX)+WX)%WX}
function groesse(b){var m=Math.min(b.w,b.h);return m>=8?6:m>=5?4:2}
function stufe(fp){fp=fp|0;return fp>=6?3:fp>=3?2:1}
function art(b){var g=groesse(b);return'baustelle-'+g+'x'+g+'-'+stufe(b.fp)}
// Liste wie komplettbau.fest: {art, x, y, anl, info}; nur Gebäude, die noch nicht fertig sind
function liste(m){var L=[];if(!m||!m.bauten||!(m.stufe>=1))return L;
 m.bauten.forEach(function(b){if(b.fertig)return;L.push({art:art(b),x:um(m.x0+b.x+(b.w>>1)),y:m.y0+b.y+(b.h>>1),anl:1,info:{kb:1,id:b.id,baustelle:stufe(b.fp)}})});return L}
var BSB={groesse:groesse,stufe:stufe,art:art,liste:liste};
if(typeof module!=='undefined'&&module.exports)module.exports=BSB;else root.AT3BAUSTBILD=BSB;
})(typeof self!=='undefined'?self:this);
