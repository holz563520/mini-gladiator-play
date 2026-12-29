// WAS DIE DATEI TUT: KD4a: „Publikum aus einem Guss“ (ID6) und alles, was sich von selbst bewegt: 127 Zuschauer mit Laune, Fackeln, Fahnen, Eimer, Buchstaben, Tor. Rechnet je Bild nur aus, welche Kachel wo steht; der Grafikchip malt alle in einem Zug. Hängt nur an der Zeit und den Ereignissen, darum ist gleicher Kampf gleiches Bild. Läuft auf einem eigenen Kern.
// const V=AR_VOLK(nummer) · V.ruf({t,x,z,stark,art}) (art: jubel, schreck) · V.bild(t,tor 0..1,aus) → Anzahl. Je Eintrag 6 Zahlen: x, y im Arenabild, Nähe, Kachel, Stofffarbe, steht (1 = aufrecht)
(function(W){'use strict';const A=W.ARENA,{PLATZ,h,OBEN,BODEN}=A,LEUTE=24,POSE=8,STOFFE=12;
// Gesichter je Seite: hinten 8, links 4, rechts 4, vorn 8
const VON=[0,8,12,16],ZAHL=[8,4,4,8],LISTE=PLATZ.map((p,i)=>{let l=VON[p.s]+(h(p.n,11)*ZAHL[p.s]|0);const q=A.bild(p.x,p.y,p.z);return{...p,i,wer:l,stoff:h(p.n,12)*STOFFE|0,mut:.6+h(p.n,13)*.8,takt:3.4+h(p.n,14)*2.4,ph:h(p.n,15)*10,x0:Math.round(q[0]),y0:Math.round(q[1]),t0:A.tiefe(p.x,p.y,p.z),schlaf:h(p.n,16)<.025,fan:h(p.n,17)<.045&&p.s!==3}});
W.AR_VOLK=function(NR){let R=[];const NIE=[];
 return{LISTE,ruf(e){R.push(e);if(R.length>12)R.shift()},leer(){R=[]},
 bild(t,tor,aus){let n=0;const setz=(x,y,z,k,s=0,st=1)=>{aus.set([Math.round(x),Math.round(y),z,k,s,st],n*6);n++};
  // Tor: steigt hinter dem Sturz hoch
  if(tor<1){const q=A.bild(A.TOR.x,BODEN,0);setz(q[0],q[1]-tor*(A.TOR.h*A.CH+6)+(tor>0&&tor<1?Math.round(Math.sin(t*50)*.6):0),A.tiefe(0,BODEN,-3),NR.tor)}
  for(const p of LISTE){let j=.12+.1*Math.sin(t*.37+p.ph*3),schreck=0;for(const e of R){const d=Math.hypot(p.x-e.x,p.z-e.z)/520+h(p.i,20)*.22,u=t-e.t-d;if(u<0)continue;const w=e.stark*Math.exp(-u/(1.3+p.mut));if(e.art==='schreck'&&u<1.1&&h(p.i,e.t*10|0)<.42)schreck=1;j+=w*p.mut}
   // La-Ola, alle 13 Sekunden, und nie machen alle mit
   {const u=(t+4)%13-(p.x+392)/330;if(u>0&&u<.5&&h(p.i,(t+4)/13|0)<.62)j=Math.max(j,.95)}
   const q=Math.floor(t*p.takt+p.ph),lang=Math.floor(t/(1.6+h(p.i,21)*2.4)+p.ph);let k=0,dy=0;
   if(p.schlaf){k=1;dy=Math.sin(t*1.1+p.ph)>.3?1:0}
   else if(schreck){k=7;dy=0}
   else if(j>.72){k=q%3===2?4:5;dy=-Math.round(Math.abs(Math.sin(t*p.takt*1.4+p.ph))*5)}
   else if(j>.36){const a=h(p.i,lang);k=a<.55?(q&1?2:3):a<.78?4:6;dy=k===4?-(q&1):0}
   else{const a=h(p.i,lang+50);k=a<.42?0:a<.78?1:a<.9?6:a<.96?3:4;dy=Math.sin(t*1.7+p.ph*2)>.4?1:0}
   setz(p.x0,p.y0+dy,p.t0,p.wer*POSE+k,p.stoff);
   if(p.fan)setz(p.x0+(p.s===2?-11:11),p.y0-(j>.36?46+(q&1)*3:34),p.t0+3,NR['wimpel'+((t*9+p.ph|0)&3)])}
  // Fahnen: der Wind frischt auf und schläft ein
  for(const[i,[x,y,z,l,f]]of A.FAHNE.entries()){const q=A.bild(x,y-l,z),ph=t*7+Math.sin(t*.5+i)*3+i*3;setz(q[0]+1,q[1]+2,A.tiefe(x,y-l,z)+2,NR['fahne'+f+((ph|0)&7)])}
  for(const[i,[x,y,z]]of A.FACKEL.entries()){const q=A.bild(x,y,z+(z<20?4:0)),t1=A.tiefe(x,y,z);setz(q[0],q[1]+1,t1+5,NR['flamme'+((t*12+i*3|0)&7)]);for(let k=0;k<3;k++){const u=(t*.55+k/3+i*.37)%1;setz(q[0]+Math.sin(u*4+i+k)*3+u*5,q[1]-20-u*26,t1+4,NR['rauch'+Math.min(3,u*4|0)],0,0)}
   const u=(t*1.3+i*.4)%1;if(u<.6)setz(q[0]+Math.sin(i*5+Math.floor(t*1.3+i*.4)*7)*6*u,q[1]-14-u*30,t1+6,NR.funke,0,0)}
  {const{x,z}=A.EIMER,w=Math.sin(t*1.25)*.085,l=66,X=x+Math.sin(w)*l,Y=OBEN-46+Math.cos(w)*l,a=A.bild(x,OBEN-46,z+2),b=A.bild(X,Y,z),T=A.tiefe(X,Y,z);const m=Math.floor(b[1]-a[1]);for(let i=0;i<m;i+=1)setz(a[0]+(b[0]-a[0])*i/m,a[1]+i,T+(m-i)*.577,(i>>1)&1?NR.korn0:NR.korn1,0,0);setz(b[0],b[1],T,NR.eimer)}
  'TIP'.split('').forEach((b,i)=>{const q=A.bild(236+i*18,OBEN-101,-64);setz(q[0]+Math.sin(t*1.6+i*1.1)*1.6,q[1],A.tiefe(0,OBEN-101,-64)+4,NR['tip'+b])});
  return n}}};
W.AR_VOLK.LEUTE=LEUTE;W.AR_VOLK.POSE=POSE;W.AR_VOLK.STOFFE=STOFFE;
})(typeof self!=='undefined'?self:globalThis);
