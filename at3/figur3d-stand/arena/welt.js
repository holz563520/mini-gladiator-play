// WAS DIE DATEI TUT: KD4a (KAMPF3D_FAHRPLAN.md): Maße der 3D-Fighting-Pit an einer Stelle: Grundriss, Blick, Plätze des Publikums, Fackeln, Fahnen und die Hindernisse für die Physik. Reine Zahlen, läuft in der Seite, in Node und auf jedem Kern.
// Achsen wie in form.js und physik.js: x nach rechts, y nach unten (Boden = 3, die Sohle), z zum Betrachter. Ein Schritt = ein Figurenpunkt. Fester Blick 30 Grad von oben: ein Bodenpunkt nach hinten ist genau ein halber Bildpunkt.
(function(W){'use strict';
const SH=.5,CH=Math.sqrt(3)/2,BODEN=3,HOCH=92,OBEN=BODEN-HOCH,ZB=0,ZV=440,XB=205,XV=292;
const halb=z=>XB+(XV-XB)*(z-ZB)/(ZV-ZB);                       // halbe Breite der Grube in der Tiefe z
const B=784,H=590,X0=-392,Y0=-242;                              // Bild der ganzen Arena und sein linker oberer Punkt
const bild=(x,y,z)=>[x-X0,y*CH+z*SH-Y0],tiefe=(x,y,z)=>z*CH-y*SH;// Weltpunkt → Bildpunkt und Nähe (größer = näher)
const TOR={x:-40,b:27,h:86},LEITER={x:42,b:11};
const FACKEL=[[-82,-64,9],[2,-64,9],[-halb(300)+7,-104,300],[halb(300)-7,-104,300]];
const FAHNE=[[-246,OBEN,-128,108,0],[196,OBEN,-88,134,1],[322,OBEN,-6,140,0]]; // x, Fuß, z, Höhe, Farbe
const EIMER={x:155,z:78,r:33};
const h=(a,b=0)=>{let n=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
// ── Plätze ── s: 0 hinten, 1 links, 2 rechts, 3 vorn. Wo Schilder stehen, bleibt frei
const PLATZ=[];{let n=0;const setz=(x,y,z,s,voll)=>{n++;if(h(n,7)<voll)PLATZ.push({x:Math.round(x+(h(n,1)-.5)*7),y,z:Math.round(z+(h(n,2)-.5)*9),s,n})};
 const frei=(x,a)=>a.some(([l,r])=>x>l&&x<r);
 for(let x=-196;x<=206;x+=24)if(!frei(x,[[27,57]]))setz(x,OBEN,-19,0,.9);
 for(let x=-228;x<=236;x+=25)if(!frei(x,[[180,212]]))setz(x,OBEN,-52,0,.72);
 for(let x=-214;x<=150;x+=29)if(!frei(x,[[-190,-92],[62,188]]))setz(x,OBEN,-92,0,.5);
 for(const v of[-1,1])for(let r=0;r<2;r++)for(let z=8+r*11;z<=415;z+=27)setz(v*(halb(z)+31+r*27),OBEN,z,v<0?1:2,r?.6:.88);
 for(let r=0;r<2;r++)for(let x=-372+r*12;x<=376;x+=25)setz(x,BODEN,626+r*36,3,r?.78:.9);
}
PLATZ.sort((a,b)=>tiefe(0,a.y,a.z)-tiefe(0,b.y,b.z));
// ── Hindernisse ── Wände als Ebenen (n·p ≥ d heißt drinnen), dazu Runde (Brunnenrand, Säcke, Kiste). Die Physik darf sie nach KD4d fest einbauen
const nw=(()=>{const a=(XV-XB)/(ZV-ZB),l=Math.hypot(1,a);return{x:1/l,z:a/l,d:XB/l}})();
const WAENDE=[{n:[0,0,1],d:ZB+4},{n:[0,0,-1],d:-(ZV-4)},{n:[nw.x,0,nw.z],d:-nw.d+4},{n:[-nw.x,0,nw.z],d:-nw.d+4}];
const RUNDE=[{x:EIMER.x,z:EIMER.z,r:EIMER.r+5,h:15},{x:-172,z:52,r:23,h:22},{x:222,z:404,r:34,h:30},{x:-238,z:392,r:10,h:46}];
// Schiebt einen Punkt (Mitte einer Kugel mit Radius r) aus Wand und Hindernis: [dx,dz] oder null
const kontakt=(x,y,z,r)=>{let dx=0,dz=0;if(!(z<8&&Math.abs(x-TOR.x)<TOR.b-3))for(const w of WAENDE){if(y<OBEN&&w.n[2]!==-1)continue;const t=w.d+r-(w.n[0]*(x+dx)+w.n[2]*(z+dz));if(t>0){dx+=w.n[0]*t;dz+=w.n[2]*t}}for(const q of RUNDE){if(y+r<BODEN-q.h)continue;const a=x+dx-q.x,c=z+dz-q.z,l=Math.hypot(a,c)||1,t=q.r+r-l;if(t>0){dx+=a/l*t;dz+=c/l*t}}return dx||dz?[dx,dz]:null};
W.ARENA={SH,CH,BODEN,HOCH,OBEN,ZB,ZV,XB,XV,halb,B,H,X0,Y0,bild,tiefe,TOR,LEITER,FACKEL,FAHNE,EIMER,PLATZ,WAENDE,RUNDE,kontakt,h};
if(typeof module==='object'&&module.exports)module.exports=W.ARENA;
})(typeof self!=='undefined'?self:globalThis);
