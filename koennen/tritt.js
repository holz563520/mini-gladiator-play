'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN · Tritt (KS9 aus KOENNEN_FAHRPLAN.md) · eigene Datei, damit Bewegungen parallel
// gebaut werden können. NOCH LEER: Schritt KS9 baut hier. Nur diese Datei und den eigenen Test ändern
// (tests/koennen-ks9.cjs, tests/koennen-ks9-browser.cjs); koennen-stufen.js, koennen-editor.*, arena.js
// bleiben unberührt (Ausnahme: fehlt in arena.js eine Stelle, dort genau EINE kleine eigene Zeile mit Kommentar KS9).
// Geladen nur im Könnensstufen-Editor (koennen-editor.html), im Spiel nicht.
//
// Vorlage (Schnittstelle in koennen-stufen.js, Abschnitt „Bewegungs-Dateien“):
//   const M=window.MG,KS=M?.skillMoves;if(!KS?.plug)return;const {cl,hash,pick,PI,adiff}=KS.lib;
//   KS.plug('kick',{
//     name:'Tritt', SUB:['…','…','…'], DIR:['…'],
//     skill:a=>…,                                   // 0–100, je 10 Punkte eine Stufe
//     pose:(a,w,o,mainHand,offHand,angle)=>…,        // Arme/Waffe, null = nicht zuständig
//     motion:(a,w,m)=>m,                             // Rumpf (lean, tilt, head …)
//     body:(a,w)=>null,                              // Körperhöhe und Füße {lift,feet:{l,r}}
//     editor:{label:'Tritt (KS9)',count:'Bewegungen',layout:{dx:60,foe:0},
//       params:(T,o)=>{}, setup:o=>{}, drive:ctx=>{}, current:a=>a._ksTritt?.cur||null, onImpact:(a,b,o)=>{}}
//   });
// Je Ausführung: Stufe/Abweichung/Variante mit pick(a,n,'kick') (eigener Zähler n am Kämpfer, nie Kampfzufall).
// =====================================================================================================
(()=>{})();
