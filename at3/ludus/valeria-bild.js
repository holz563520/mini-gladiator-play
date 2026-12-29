// WAS DIE DATEI TUT: Schwester Valeria im Raster der Gladiatoren überall in AT3 (MEDICUS_FAHRPLAN.md, KH6d3): self.L4VALBILD. Ein Bild valeria-neu.png (tools/kh6d-bilder.cjs, gemalt aus kh-posse-valeria.js und kh-posse-figuren.js), Zelle 64 × 96, Fuß bei 32, 92, ein Punkt = MASS 0,6 Weltpunkte.
// · malt(g, spalte, dir, x, y, o) → true, wenn sie gemalt ist; false = noch nicht geladen oder ?kh6d=0, dann malt der Aufrufer wie bisher aus medicus-leute.png. Spalten wie dort: 0–7 gehen, 8–11 stehen, 12–13 umschauen, 14–17 winken, 18 blinzeln.
//   o: {sitzt: 1 (Beine kurz), trag: Ding in der Hand (ARTEN), ding: fn(dx, dy) malt das Ding zwischen Arm und Fingern}. dir < 0 = gespiegelt.
// · Was sie trägt: Der vordere Arm kommt mit eigener Zelle, das Ding rückt um DY tiefer (kleinere Figur, tiefere Schulter), die Finger liegen darüber. tee(g, spalte, x, y, zeile) = im Sitzen mit Tasse (KH7).
// Benutzer: npc.js (Spielfeld), kh-tisch.js, kh-op.js, kh-valeria.js, kh-stationen.js, tut/medicus.js. KOPF = Scheitel über der Fußlinie.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var D=root.document;if(!D||/[?&]kh6[cd]=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var S=D.currentScript&&D.currentScript.src||'',BASIS=S.replace(/[^/?#]*([?#].*)?$/,''),VQ=(S.match(/\?v=[^&#]+/)||[''])[0],M=.6,W=64,H=96,FX=32,FY=92,HUEFTE=64,KURZ=6,DY=5;
var ARTEN=['lack','spiegel','glocke','suppe','brief','kissen','muenzen','kreide','nagel'],BILD=null,laedt=0,FROH=[];
function laden(){if(laedt)return;laedt=1;var i=new root.Image();i.onload=function(){BILD=i;FROH.splice(0).forEach(function(f){f()})};i.onerror=function(){laedt=0;if(root.console)console.warn('KH6d: valeria-neu.png')};i.src=pk7(BASIS+'valeria-neu.png'+VQ)}
function zelle(g,c,r,x,y,sitzt){var X=x-FX*M,Y=y-FY*M,sx=c*W,sy=r*H;if(!sitzt){g.drawImage(BILD,sx,sy,W,H,X,Y,W*M,H*M);return}
 g.drawImage(BILD,sx,sy+HUEFTE+KURZ,W,H-HUEFTE-KURZ,X,Y+(HUEFTE+KURZ)*M,W*M,(H-HUEFTE-KURZ)*M);g.drawImage(BILD,sx,sy,W,HUEFTE,X,Y+KURZ*M,W*M,HUEFTE*M)}
function malt(g,c,dir,x,y,o){if(!BILD){laden();return false}o=o||{};var a=o.trag?ARTEN.indexOf(o.trag==='essen'?'suppe':o.trag):-1,s=g.imageSmoothingEnabled;x=Math.round(x);y=Math.round(y);g.save();g.imageSmoothingEnabled=false;if(dir<0){g.translate(x,0);g.scale(-1,1);g.translate(-x,0)}
 if(a>=0&&c>8&&c<12)c=8;zelle(g,a===0?19:c,a>0?1:0,x,y,o.sitzt);if(a>=0)zelle(g,a,2,x,y+(o.sitzt?KURZ*M:0));g.restore();
 if(o.ding)o.ding(x,y+DY+(o.sitzt?Math.round(KURZ*M):0));
 if(a>=0){g.save();g.imageSmoothingEnabled=false;if(dir<0){g.translate(x,0);g.scale(-1,1);g.translate(-x,0)}zelle(g,a+ARTEN.length,2,x,y+(o.sitzt?KURZ*M:0));g.restore()}
 g.imageSmoothingEnabled=s;return true}
function tee(g,c,x,y,r){if(!BILD){laden();return false}g.save();g.imageSmoothingEnabled=false;zelle(g,c,r||0,x,y,1);g.restore();return true}
laden();
root.L4VALBILD={malt:malt,tee:tee,da:function(){return !!BILD},wenn:function(f){if(BILD)f();else FROH.push(f)},ARTEN:ARTEN,W:W,H:H,FX:FX,FY:FY,MASS:M,DY:DY,KOPF:{steht:51,sitzt:47}};
})(typeof self!=='undefined'?self:this);
