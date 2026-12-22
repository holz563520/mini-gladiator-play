// WAS DIE DATEI TUT: Liegende Gladiatoren fürs Krankenhaus (AT3 Schritt KH6a, MEDICUS_FAHRPLAN.md): self.AT3LIEGE, läuft im Kampfkern (KK.liegebild, erst beim ersten Auftrag geladen).
// Zeichnet die echte 1.0-Figur (renderLudusActors, Faktor 0,6, unverändert) auf dem Rücken, Kopf links, ohne Waffen und Rüstung, mit genau den Gliedern, Verbänden und Stümpfen, die sie hat.
// Haltung wie im OP-Film aus 1.0 (annaehen.js lier): 0–1 schläft (Atmen), 2–4 schreit und windet sich.
// wunsch {id, g, glied} → {bild, cw, ch, ax, ay, n, k (Körpermaß), ms, glied:{bild, w, h, ax, ay}}; glied = Wurzel (lfa …): dazu das abgetrennte Stück aus 1.0 (renderForgeEffects), Schnittstelle bei ax, ay.
// Verbraucht keinen Spielzufall. Auch für Betten und Operationstisch gedacht (KH4, KH6b).
(function(G){
'use strict';
var W=150,H=110,AX=96,AY=72,N=5;
function kopie(g){var c=JSON.parse(JSON.stringify(g));c.equipment={weapon:null,secondary:null,shield:null,armor:{}};c.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};return c}
function kasten(c,n){var d=c.getContext('2d').getImageData(0,0,W*n,H).data,x0=W,y0=H,x1=-1,y1=-1;for(var y=0,o=3;y<H;y++)for(var x=0;x<W*n;x++,o+=4)if(d[o]){var q=x%W;if(q<x0)x0=q;if(q>x1)x1=q;if(y<y0)y0=y;if(y>y1)y1=y}return x1<0?{x:AX-1,y:AY-1,w:2,h:2}:{x:x0,y:y0,w:x1-x0+1,h:y1-y0+1}}
function schnitt(c,n){var b=kasten(c,n),t=new G.OffscreenCanvas(b.w*n,b.h),g=t.getContext('2d');for(var i=0;i<n;i++)g.drawImage(c,i*W+b.x,b.y,b.w,b.h,i*b.w,0,b.w,b.h);return{bild:t.transferToImageBitmap(),cw:b.w,ch:b.h,ax:AX-b.x,ay:AY-b.y,n:n}}
// drawDetached aus 1.0 malt für Hand und Fuß das ganze Glied (part.length < 3): davon nur das Ende, mit der roten Schnittkante obenauf
function kurz(b){var n=9,k=4,c=new G.OffscreenCanvas(b.cw,k+n),g=c.getContext('2d');g.drawImage(b.bild,0,b.ch-n,b.cw,n,0,k,b.cw,n);g.drawImage(b.bild,0,0,b.cw,k+1,0,0,b.cw,k+1);b.bild.close();return{bild:c.transferToImageBitmap(),cw:b.cw,ch:k+n,ax:b.ax,ay:2}}
function male(M,w){var t0=(G.performance||Date).now(),rng=M.s.rng,mr=Math.random,s=7;
 try{Math.random=function(){s=(s*16807)%2147483647;return s/2147483647};
  var g=kopie(w.g),c=new G.OffscreenCanvas(W*N,H),k=c.getContext('2d',{willReadFrequently:true});
  for(var i=0;i<N;i++){k.save();k.beginPath();k.rect(i*W,0,W,H);k.clip();k.translate(i*W+AX,AY);var weh=i>1;
   M.renderLudusActors(k,[{id:'kh-lieg-'+w.id+'-'+i,g:g,team:0,x:0,y:0,a:0,phase:0,state:'idle',energy:100,ammo:0,index:0,baseX:0,baseY:0,moveSpeed:0,cool:0,unarmored:true,noNav:true,seed:weh?(i-2)*2.09:i*2.4,down:true,fallSide:-1,
    agony:weh?{pose:1,part:w.glied&&/^[lr](t|sh|f)$/.test(w.glied)?'leg':'arm',rate:7,live:1,lie:1.35}:null,shoutTimer:weh?1:0,facePain:weh?1:0,kneeDuration:99,kneeTimer:0,dressings:{},bloodMarks:{},embedded:[],hit:0,stagger:0,fallTimer:0}]);k.restore()}
  var r=schnitt(c,N);r.k=(g.height||180)/180;
  if(w.glied){c=new G.OffscreenCanvas(W,H);k=c.getContext('2d',{willReadFrequently:true});k.translate(AX,AY);k.ellipse=function(){};      // ohne Schatten: das Stück wird getragen
   M.renderForgeEffects(k,[{x:0,y:0,z:0,angle:0,part:w.glied,seed:1,skin:g.appearance&&g.appearance.skin||'#c19169',g:g}],[]);var b=schnitt(c,1);if(/^[lr][hf]$/.test(w.glied))b=kurz(b);r.glied={bild:b.bild,w:b.cw,h:b.ch,ax:b.ax,ay:b.ay}}
  r.ms=(G.performance||Date).now()-t0;return r}
 finally{Math.random=mr;M.s.rng=rng}}
G.AT3LIEGE={male:male,N:N};
})(typeof self!=='undefined'?self:globalThis);
