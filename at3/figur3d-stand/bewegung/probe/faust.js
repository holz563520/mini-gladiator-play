// WAS DIE DATEI TUT: BF2-3a (BEWEGUNG3D_FAHRPLAN.md): grobe Probe für den Anschluss, Schlag mit dem Körper. 'probe-faust' ist dieselbe Gerade wie KA.faust aus KD4e1, aber nur angemeldet, 'probe-bahn' eine Faust mit eigenen Schlüsselbildern. Kein Vorbild für schöne Bewegung, die richtigen Fäuste bauen BF2-3b und BF22 bis BF24. Anleitung: oben in kampf.js.
(function(W){'use strict';const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;
const FAUST={teil:'unterarm',ort:[0,15.5,0],waffe:'faust',stelle:'faust',radius:3,hoechst:8.5},ZIELE={kopf:3,brust:1,bauch:1};
B.schlagart('probe-faust',{wie:'faust',trifft:FAUST,abstand:(klinge,seite)=>seite?19:24/* mit links muss er näher heran */,ausfall:15,ziele:ZIELE});
// Rechte Gerade in vier Haltungen: Deckung, zurück, Treffer, Deckung. Das Zielen besorgt kampf.js
const deckung={handR:[-6.5,-5,13],handL:[6.5,-4,15],brust:[.1,.08,0],becken:[.05,.03,0]},K=[[0,deckung],[170,{handR:[-6,-9,8],handL:[6,-5,16],brust:[-.4,.02,0],becken:[-.15,0,0]}],[340,{handR:[-1,-21,25],handL:[7,-4,11],brust:[.35,.12,0],becken:[.25,.05,0]}],[640,deckung]];
B.schlagart('probe-bahn',{wie:'faust',trifft:{...FAUST,teil:'unterarmR'},abstand:26,ausfall:15,ziele:ZIELE,bahn:[{name:'Probe mit eigener Bahn',hit:340,dauer:660,K,voran:{becken:50,brust:25}}]});
})(typeof self!=='undefined'?self:globalThis);
