// WAS DIE DATEI TUT: KD4d (KAMPF3D_FAHRPLAN.md): die Kamera als Zuschauer (ID12) und spürbare Wucht (ID11). Reine Rechnung ohne Uhr und Zufall, ändert nie den Kampf: Stockt das Bild, wartet nur das Zeigen. Zahlen: kampf-werte.js (kamera, wucht).
// const R=KD4REGIE({b,h Anzeige in Bildpunkten, ruhig: „Bewegung reduzieren“}) · R.schritt(dt, leute [[x,y,z],…] Brust oder Becken, ereignisse aus KD4DUELL) → {kx,ky linker oberer Punkt im Arenabild, b,h Ausschnitt in Figurenpunkten, zoom} · R.stockt() → true, solange der Kampf ein Bild warten soll
// Von Hand: R.hand({x,y (Mitte im Arenabild), zoom}) gilt, solange jemand schiebt, und danach noch ein paar Sekunden; R.frei() gibt sie sofort zurück.
(function(W){'use strict';const node=typeof module==='object'&&module.exports,A=node?require('./welt.js'):W.ARENA,ST=node?require('../kampf-werte.js'):W.KD4KAMPFWERTE,cl=(v,a,b)=>v<a?a:v>b?b:v,sanft=u=>{u=cl(u,0,1);return u*u*(3-2*u)};
W.KD4REGIE=function({b:BB,h:HB,ruhig=false,WERTE=ST}){const K=WERTE.kamera,U=WERTE.wucht;let z0=0,z1=0,gl=1,ruht=0,x=null,y=0,halt=0,ruck=0,rx=1,ry=0,hand=null,handT=0,t=0;
 const R={ruhig,zoom:()=>z0+(z1-z0)*sanft(gl),stockt(){if(halt<=0)return false;halt--;return true},hand(q){hand={...q};handT=K.frei},frei(){hand=null},
 schritt(dt,leute,ereignis=[]){t+=dt;ruht-=dt;
  // Was sieht er? Alle, um die es geht, und ein wenig Rand
  let l=1e9,r=-1e9,o=1e9,u=-1e9;for(const p of leute){const q=A.bild(p[0],p[1],p[2]),f=A.bild(p[0],A.BODEN,p[2]);l=Math.min(l,q[0]);r=Math.max(r,q[0]);o=Math.min(o,q[1]-26);u=Math.max(u,f[1]+4)}
  const breit=r-l+2*K.rand[0],hoch=u-o+2*K.rand[1],max=leute.length>=K.viele?3:K.stufen.at(-1),pass=(s,g=1)=>s<=max&&breit*s*g<=BB&&hoch*s*g<=HB,L=K.stufen.filter(s=>pass(s)),will=L.length?L.at(-1):K.stufen[0];let zx=(l+r)/2,zy=(o+u)/2+4,zz=will;
  if(hand){zx=hand.x??zx;zy=hand.y??zy;zz=hand.zoom??zz;if((handT-=dt)<0)hand=null}
  if(x===null){x=zx;y=zy;z0=z1=zz;gl=1}
  gl=Math.min(1,gl+dt/K.gleitet);/* zurückweichen sofort, wenn sonst einer aus dem Bild läuft; näher heran erst nach einer Weile */
  if(!hand&&zz>z1)zz=K.stufen.filter(s=>pass(s,1.06)&&s>=z1).at(-1)??z1;
  if(gl>=1&&zz!==z1&&(hand||zz<z1&&!pass(z1,.86)||ruht<=0)){z0=z1;z1=zz;gl=0;ruht=K.ruht}
  const f=1-Math.exp(-(hand?9:K.folgt)*dt);x+=(zx-x)*f;y+=(zy-y)*f;
  // Wucht
  for(const e of ereignis){let s=0;if(e.was==='treffer'&&(e.wunden.length||e.joule>U.ab))s=cl((e.joule-U.ab)/(U.voll-U.ab),0,1)*(e.wie==='durch'||e.wie==='stumpf'?1:.6)+(e.ab||e.wunden.some(w=>/fracture|shatter|skull/.test(w[0]))?.45:0);else if(e.was==='klinge'&&e.joule>U.ab*.5)s=U.klingt*cl(e.joule/U.voll,0,1.5);if(s>.05&&!R.ruhig){s=Math.min(1,s);if(e.was==='treffer')halt=Math.max(halt,Math.round(U.halt[0]+(U.halt[1]-U.halt[0])*s));ruck=Math.max(ruck,U.ruck[0]+(U.ruck[1]-U.ruck[0])*s);const q=e.ri||[1,0,0],n=Math.hypot(q[0],q[1]*.87+q[2]*.5)||1;rx=q[0]/n;ry=(q[1]*.87+q[2]*.5)/n}}
  ruck*=Math.exp(-13*dt);const w=ruck>.4?ruck*Math.cos(t*62):0,z=R.zoom(),b=Math.round(BB/z),h=Math.round(HB/z);return{zoom:z,b,h,kx:cl(Math.round(x-b/2+rx*w),0,A.B-b),ky:cl(Math.round(y-h/2+ry*w),0,A.H-h)}}};return R};
if(node)module.exports=W.KD4REGIE;
})(typeof self!=='undefined'?self:globalThis);
