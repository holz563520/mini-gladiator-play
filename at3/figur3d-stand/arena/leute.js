// WAS DIE DATEI TUT: KD4a: malt die 24 Zuschauer in 8 Haltungen EINMAL mit der fertigen 3D-Figur (KD2) in Kacheln. Darum sehen sie aus wie die Kämpfer. Stoff wird als Ton gespeichert und bekommt je Platz eine von 12 Farben.
// AR_LEUTE() → {b,h,ax,ay,bilder:[RGBA],stoffe}. Braucht kd2Mann aus bogen.js (Musterleute). Fertig im Spiel wäre das ein mitgeliefertes Bild.
(function(){'use strict';const b=48,h=88,ax=24,ay=83,N=24,POSE=8;
const STOFF=['#c4b48c','#86583a','#66703f','#7d3d33','#4b677c','#6f5276','#ab8740','#98917f','#48695e','#a3694a','#5d544b','#cfc3a0'];
const HAAR=['#3d2a1e','#201c1b','#7a3b28','#8a8378','#b08a48','#5b4029'],DREH=i=>i<8?[-22,14,0,28,-10,20,-30,6][i]:i<12?[64,52,76,58][i-8]:i<16?[-60,-74,-50,-66][i-12]:[172,196,180,160,206,186,168,192][i-16];
window.AR_POSE=(i,p)=>{const s=i%2?1:-1;return[
 {miene:'ruhig',kopf:[8*s,8,0]},
 {miene:i%3?'ruhig':'froh',kopf:[-18*s,6,2*s],becken:{p:[1.6*s,-29.7,0],dreh:[6*s,0,3*s]},brust:{dreh:[8*s,0,-3*s]},armR:{p:[-4,22,6]}},
 {miene:'schrei',kopf:[0,-4,0],armR:{p:[7,9,16],pol:[-.8,.6,-.3]},armL:{p:[-7,9,16],pol:[.8,.6,-.3]}},
 {miene:'schrei',kopf:[4*s,-6,0],armR:{p:[-3,6,18],pol:[-.8,.6,-.3]},armL:{p:[3,6,18],pol:[.8,.6,-.3]}},
 {miene:'schrei',kopf:[6*s,-10,4*s],brust:{dreh:[10*s,-3,0]},[s>0?'armR':'armL']:{p:[-5*s,-23,5],heb:1},[s>0?'armL':'armR']:{p:[3*s,18,11]}},
 {miene:'schrei',kopf:[0,-14,0],armR:{p:[-8,-23,3],heb:1},armL:{p:[8,-23,3],heb:1}},
 {miene:'schrei',kopf:[0,10,0],becken:{p:[0,-29,-2],dreh:[0,10,0]},brust:{dreh:[0,20,0]},armR:{p:[5,-7,15],pol:[-.9,.3,-.2]},armL:{p:[-5,-7,15],pol:[.9,.3,-.2]}},
 {miene:'angst',kopf:[-16*s,14,0],brust:{dreh:[-10*s,-6,0]},armR:{p:[7,-9,10],pol:[-.8,.5,-.2]},armL:{p:[-7,-9,10],pol:[.8,.5,-.2]}}][p]};
window.AR_LEUTE=function(){const C=F3CHIP(document.createElement('canvas')),MI=new Set(F3.MIENE.map(q=>q[0])),mi={ruhig:'focused',froh:'happy',schrei:'shout',angst:'fear'},KEY=['#ff00ff','#00ff00'],reihe=c=>F3.reihe(c,F3.dunkel(c,.27),.13);
 const L=[...Array(N)].map((_,i)=>{const frau=i%4===3,o={st:frau?[25,45,70][i%3]:['normal','dick','schwach','normal','stark'][i%5],haut:[0,1,2,0,3,1,0,2][(i*3)%8],style:i%12,bart:frau?0:[0,3,0,1,5,2,0,7][i%8],hair:HAAR[(i*5+2)%6],frau};const m=kd2Mann(o);return KEY.map(cloth=>F3.baue({...m,cloth,shade:m.shade}))});
 const bilder=[],T=KEY.map(k=>new Map(reihe(k).map((c,j)=>[parseInt(c.slice(1),16),Math.min(j,5)])));
 for(let p=0;p<POSE;p++){const zwei=KEY.map((_,k)=>C.male({b:b*12,h:h*2,leute:L.map((m,i)=>({m:m[k],P:(P=>({...P,miene:MI.has(mi[P.miene])?mi[P.miene]:undefined}))(AR_POSE(i,p)),dreh:DREH(i),hoch:30,x:(i%12)*b+ax,y:(i/12|0)*h+ay-3}))}));
  for(let i=0;i<N;i++){const d=new Uint8Array(b*h*4);for(let y=0;y<h;y++)for(let x=0;x<b;x++){const q=(((i/12|0)*h+y)*b*12+(i%12)*b+x)*4,z=(y*b+x)*4,a=zwei[0],e=zwei[1];if(!a[q+3])continue;if(a[q]!==e[q]||a[q+1]!==e[q+1]||a[q+2]!==e[q+2]){d[z+3]=1+(T[0].get(a[q]<<16|a[q+1]<<8|a[q+2])??5)}else{d[z]=a[q];d[z+1]=a[q+1];d[z+2]=a[q+2];d[z+3]=255}}bilder[i*POSE+p]=d}}
 C.g.getExtension('WEBGL_lose_context')?.loseContext();
 return{b,h,ax,ay,bilder,stoffe:STOFF.map(c=>{const r=reihe(c);return[...r,r[5],r[5]]})}};
})();
