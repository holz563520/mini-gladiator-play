// WAS DIE DATEI TUT: Kampfeditor 3D: Maße eines offenen Sandfelds für große Kämpfe. Ersetzt arena/welt.js (gleiche Namen, gleicher Blick 30 Grad von oben), gebaut wird es von AR_FELD in bau.js.
// Vorher W.FELD={x halbe Breite, z halbe Tiefe} setzen. z höchstens 540, mehr Tiefe kennt der Grafikchip nicht (arena/chip.js, Nähe von -500 bis 500).
(function(W){'use strict';
const F=W.FELD||{x:960,z:540},SH=.5,CH=Math.sqrt(3)/2,BODEN=3,HOCH=92,OBEN=BODEN-HOCH,XB=F.x,ZV=Math.min(540,F.z),X0=-XB-90,Y0=-Math.round(ZV*SH)-90,B=-2*X0,H=2*Math.round(ZV*SH)+150;
const bild=(x,y,z)=>[x-X0,y*CH+z*SH-Y0],tiefe=(x,y,z)=>z*CH-y*SH;
const h=(a,b=0)=>{let n=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const kontakt=(x,y,z,r)=>{const dx=Math.abs(x)+r>XB?(x>0?XB-r-x:r-XB-x):0,dz=Math.abs(z)+r>ZV?(z>0?ZV-r-z:r-ZV-z):0;return dx||dz?[dx,dz]:null};
const weg=-9999;W.ARENA={SH,CH,BODEN,HOCH,OBEN,ZB:-ZV,ZV,XB,XV:XB,halb:()=>XB,B,H,X0,Y0,bild,tiefe,TOR:{x:0,b:0,h:0},LEITER:{x:0,b:0},FACKEL:[0,1,2,3].map(()=>[weg,0,20]),FAHNE:[],EIMER:{x:weg,z:weg,r:0},PLATZ:[],WAENDE:[],RUNDE:[],kontakt,h,feld:true};
if(typeof module==='object'&&module.exports)module.exports=W.ARENA;
})(typeof self!=='undefined'?self:globalThis);
