'use strict';
// WAS DIE DATEI TUT: STIERKOPF FÜR DIE NAHAUFNAHMEN je Rasse (window.STIER_NAH; ST7a, Fahrplan Stiere: „Kopf mit Hörnern je Rasse, Stirnlocke, Nüstern“).
// Gehört zu dist/stier-shots.js, nur im Stier-Kampf-Editor geladen. Vorlage: dist/baer-nahkopf.js (nur gelesen, bleibt unverändert).
// · Echtes Tier als Maßstab: kurzer breiter Schädel, breite Stirn mit krausen Locken zwischen den Hörnern, vorstehende Augenbogen, kleines Ohr waagerecht unter dem
//   Horn, breites feuchtes Flotzmaul mit großen Nüstern, beim Stier der mächtige Nackenmuskel. Beim Ansturm geht der Kopf tief, die Stirn zeigt nach vorn.
// · Räumlich gebaut (Regel 10, kein 2D-Umdrehen): der Kopf besteht aus Körpern im Raum (Schädel, Hinterhaupt, Nasenrücken, Flotzmaul, Backen, Kiefer, Augenbogen,
//   Augen, Ohren, Hals, Nackenkamm, Kehle) und den beiden Hörnern als Röhre entlang derselben räumlichen Kurve wie in der Arena (STIER.hornCurve; abgebrochen wie
//   dort: STIER.hornCut). Jeder Bildpunkt wird von vorn abgetastet (gerade Sichtlinie), getroffen wird der nächste Körper; Licht nach seiner Wölbung in Stufen
//   (Pixelgrafik), kurzer Fellstrich mit Glanz, Locken als Kringel auf der Stirn, Nüstern und Maulspalte auf dem Flotzmaul, Ringe am Hornansatz, dunkle Spitze, Umriss.
//   So gibt es jede Ansicht: von der Seite, schräg von vorn, von vorn, mit gesenktem Kopf.
// · STIER_NAH.sprite(D,{pc,pitch,yaw,blood,hornBr,white}): pc Bildpunkte je Kopfeinheit (Einheiten der Kopfzeichner in dist/stier-koepfe.js), pitch senkt das Maul
//   (0 waagerecht … 1,5 senkrecht nach unten), yaw dreht es zum Betrachter (0 Seite, das Rind schaut nach links; 1,57 von vorn). Ergebnis {cv,W,H,at(x,y,z)}:
//   at rechnet einen Punkt des Kopfs (x nach vorn, y nach unten, z zur Seite, Kopfeinheiten) in Bildpunkte des Bilds um (z. B. die Stirn für den Aufprall).
// · Je Rasse: Form aus der Gestalt (STIER.shapeOf: Gesichtslänge, Ohr, Hörner, Nackenkamm, Halsdicke, Wamme; Ochse schmal), Farben aus dem Fell des einzelnen Tiers
//   (D.appearance.colors), je Bauart Locken, Zottel (Hochlandrind, Yak), Hornschild (Kaffernbüffel), Breite des Mauls.
// · Leistung: ein Bild je Tier, Größe, Neigung, Drehung, Blut und Hornbruch, einmal gemalt und gemerkt; prewarm malt in Leerlaufpausen vor. Danach nur drawImage.
// Notausschalter: ?stierNahKopf=0 (dann zeichnet stier-shots.js den Stier aus dem Spiel-Zeichner STIER.draw).
(()=>{
const C=window.STIER;if(!C)return;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const rgb=h=>/^#[0-9a-f]{6}$/i.test(h||'')?[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)):[60,50,40],mixA=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
const OFF=/[?&]stierNahKopf=0/.test(location.search);
// Bauart: curl Locken, shag Zottel über der Stirn, boss Hornschild, muz Breite des Mauls
const BAU={A:{curl:1.15,shag:0,boss:0,muz:1},B:{curl:.8,shag:0,boss:0,muz:1.1},C:{curl:.6,shag:0,boss:0,muz:.95},D:{curl:.4,shag:0,boss:0,muz:.9},
 E:{curl:1.3,shag:3,boss:0,muz:1},F:{curl:.3,shag:0,boss:1,muz:1.15},G:{curl:1.6,shag:1.6,boss:0,muz:1.05},H:{curl:1.2,shag:.6,boss:0,muz:1.05}};
const SORT={highland:{shag:4},yak:{shag:3.4}};
function look(D){const B=C.breed(D.breed),SH=C.shapeOf(D),L={...BAU[B.bauart]||BAU.A,...(SORT[B.id]||{}),id:B.id,bauart:B.bauart,SH,col:D.appearance.colors,ox:D.form==='ox',seed:(D.seed>>>0)%9973};
 L.P=C.hornCurve(SH,D.appearance.horn||1);return L;}

// ---------------------------------------------------------------- Körper des Kopfs (x nach vorn zum Maul, y nach unten, z zur Seite; Mitte des Schädels 0,0,0)
// Ellipsoide {c,r,k}: k 1 Fell, 2 Flotzmaul, 3 Auge, 4 Ohr, 5 Hals, 6 Horn
function bodies(L,HB){const SH=L.SH,t=7+9*SH.face,e=SH.ear,mw=L.muz,cr=(L.ox?.35:1)*(.55+.5*SH.crest),nw=SH.neckW*(L.ox?.86:1),B=[];
 const E=(c,r,k,tag)=>B.push({c,r,k,tag});
 E([-.5,-1,0],[6.2,5.6,5.6],1,'skull');E([-1.6,-4.4,0],[3,2.2,5.2],1,'poll');
 E([(t-4)/2+2.5,-2.4,0],[(t-4)/2+.5,3.1,3.7*mw],1,'face');E([t-2.6,.2,0],[3.2,3.4,3.9*mw],2,'muzzle');
 E([2.6,2.6,0],[5.4,3.6,4.8],1,'cheek');E([t*.62,3.6,0],[t*.42,1.7,2.8*mw],1,'jaw');
 for(const s of [-1,1]){E([4.6,-4.1,s*4.5],[1.9,1.1,1.3],1,'brow');E([4.7,-3.1,s*4.95],[1,.85,.75],3,'eye');E([-3.4,-2.6,s*(5.6+2.6*e)],[1.7,.7,2.9*e],4,'ear');}
 // Hals vom Hinterhaupt nach hinten, beim Stier mit dickem Nackenkamm, darunter Kehle und Wamme
 E([-13,0,0],[11,7.4*nw,6.6*nw],5,'neck');E([-9.5,-6,0],[8,3.4*cr+1,4.6*nw],5,'crest');E([-6,5.4,0],[6,2.6+1.4*SH.dewlap,3.2],5,'throat');
 // Hörner: Kugeln entlang der Kurve (f nach vorn, u nach oben, l zur Seite), Ansatz am Hinterhaupt
 const th=3.7*SH.hornThick*.5;for(const s of [-1,1]){const side=s>0?'l':'r',fr=HB?.[side],P=fr!=null&&fr<1?C.hornCut(L.P,fr):L.P;
  for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];for(let j=0;j<4;j++){const k=j/4,f2=lerp(a[0],b[0],k),u=lerp(a[1],b[1],k),l=lerp(a[2],b[2],k),sv=lerp(a[3],b[3],k),r=th*lerp(1,.3,Math.pow(sv,1.3));
   B.push({c:[-1.4+f2,-4.8-u,s*(4.4+l)],r:[r,r,r],k:6,s:sv,tag:'horn'});}}
  const q=P[P.length-1],r=th*lerp(1,.3,Math.pow(q[3],1.3));B.push({c:[-1.4+q[0],-4.8-q[1],s*(4.4+q[2])],r:[r,r,r],k:6,s:q[3],tag:'horn',end:!!P.broken});}
 return B;}

// ---------------------------------------------------------------- Malen
const SPR=new Map();
function sprite(D,o={}){const pc=Math.max(1,Math.round((o.pc||6)*4)/4),pitch=Math.round((o.pitch??1)*20)/20,yaw=Math.round((o.yaw??0)*20)/20,bq=Math.round(cl(o.blood||0)*4)/4,HB=o.hornBr||null,wh=o.white?1:0;
 const key=[D.id||D.seed,D.breed,D.form,D.appearance.coat||'',pc,pitch,yaw,bq,HB?(HB.l??1)+','+(HB.r??1):'',wh].join('|');
 let S=SPR.get(key);if(S)return S;if(SPR.size>64)SPR.clear();S=paint(look(D),pc,pitch,yaw,bq,HB,wh);SPR.set(key,S);return S;}
function paint(L,pc,pitch,yaw,bq,HB,wh){const B=bodies(L,HB),cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw);
 // Kopf → Bild: senken (Maul nach unten), zum Betrachter drehen, Maul nach links. Bild: X rechts, Y unten, Z in das Bild hinein (Betrachter bei −Z)
 const toW=([x,y,z])=>{const x1=x*cp-y*sp,y1=x*sp+y*cp,x2=x1*cy+z*sy,z2=-x1*sy+z*cy;return [-x2,y1,z2];};
 const toH=([X,Y,Z])=>{const x2=-X,z2=Z,x1=x2*cy-z2*sy,z=x2*sy+z2*cy;return [x1*cp+Y*sp,-x1*sp+Y*cp,z];};
 const dirH=toH([0,0,1]);
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const BB=B.map(b=>{const w=toW(b.c),m=Math.max(...b.r);x0=Math.min(x0,w[0]-m);x1=Math.max(x1,w[0]+m);y0=Math.min(y0,w[1]-m);y1=Math.max(y1,w[1]+m);return {...b,w,m};});
 x0=Math.floor((x0-1)*pc)/pc;y0=Math.floor((y0-1)*pc)/pc;const W=Math.ceil((x1+1-x0)*pc),H=Math.ceil((y1+1-y0)*pc);
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d'),im=q.createImageData(W,H),d=im.data,PT=new Uint8Array(W*H);
 const c=L.col,base=rgb(c.base),light=rgb(c.light),shade=rgb(c.shade),dark=rgb(c.dark),tuft=rgb(c.tuft||c.dark),hornC=rgb(c.horn),hornT=rgb(c.hornTip),eye=rgb(c.eye),nose=rgb(c.nose),muz=rgb(c.muzzle);
 const FUR=[mixA(dark,[0,0,0],.35),dark,mixA(shade,dark,.5),shade,mixA(base,shade,.5),base,mixA(base,light,.5),light,mixA(light,[255,255,255],.2)];
 const LW=(()=>{const v=[-.55,-.75,-.45],n=Math.hypot(...v);return v.map(a=>a/n);})();// Licht von oben vorn links (zum Mann und zum Betrachter)
 const sd=L.seed,set=(k,cc)=>{const i=k*4;d[i]=cc[0];d[i+1]=cc[1];d[i+2]=cc[2];d[i+3]=255;};
 const lvOf=nh=>{const w=toW(nh);return w[0]*LW[0]+w[1]*LW[1]+w[2]*LW[2];};
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){const X=x0+(u+.5)/pc,Y=y0+(v+.5)/pc,o=toH([X,Y,-60]);let best=null,bt=1e9;
  for(const b of BB){const dx=X-b.w[0],dy=Y-b.w[1];if(dx*dx+dy*dy>b.m*b.m)continue;
   const r=b.r,ox=(o[0]-b.c[0])/r[0],oy=(o[1]-b.c[1])/r[1],oz=(o[2]-b.c[2])/r[2],ex=dirH[0]/r[0],ey=dirH[1]/r[1],ez=dirH[2]/r[2];
   const A=ex*ex+ey*ey+ez*ez,Bq=2*(ox*ex+oy*ey+oz*ez),Cq=ox*ox+oy*oy+oz*oz-1,D2=Bq*Bq-4*A*Cq;if(D2<0)continue;const t=(-Bq-Math.sqrt(D2))/(2*A);if(t<bt){bt=t;best=b;}}
  if(!best)continue;const k=v*W+u,p=[o[0]+dirH[0]*bt,o[1]+dirH[1]*bt,o[2]+dirH[2]*bt],r=best.r,nh=[(p[0]-best.c[0])/(r[0]*r[0]),(p[1]-best.c[1])/(r[1]*r[1]),(p[2]-best.c[2])/(r[2]*r[2])],nn=Math.hypot(...nh);for(let i=0;i<3;i++)nh[i]/=nn;
  const lv=lvOf(nh),tag=best.tag;let cc;PT[k]=best.k;
  if(best.k===6){// Horn: Stufen, Spitze dunkel, Ringe am Ansatz, Bruchstelle hell, Blut an der Spitze
   const s=best.s;cc=mixA(hornC,hornT,Math.round(cl((s-.6)/.3)*4)/4);const li=Math.round(lv*3)/3;cc=mixA(cc,li>0?[255,255,255]:[0,0,0],Math.abs(li)*(li>0?.25:.4));
   if(s<.25&&hsh(Math.round(s*60))<.35)cc=mixA(cc,[0,0,0],.12);if(best.end)cc=[0xe6,0xd6,0xb0];if(bq>0&&s>1-.35*bq&&hsh(u*1.3+v*2.1)<.75)cc=mixA(cc,[0x8d,0x22,0x19],.85);}
  else if(best.k===3){cc=wh&&nh[0]<-.1?[0xe9,0xe1,0xcc]:eye;if(lv>.55)cc=[0xd6,0xc9,0xaa];}
  else if(best.k===4){const inner=Math.abs(nh[1])<.5;cc=inner?mixA(FUR[3],[0x7a,0x55,0x48],.4):FUR[cl(Math.round(4.5+lv*3.4),0,8)];}
  else if(best.k===2){// Flotzmaul: feucht, Nüstern vorn seitlich, Maulspalte unten
   const az=Math.abs(p[2]),nostril=p[0]>best.c[0]+1.6&&az>.7*L.muz&&az<2.7*L.muz&&p[1]>-1.6&&p[1]<.6;cc=mixA(muz,lv>0?[255,255,255]:[0,0,0],Math.min(.4,Math.abs(lv)*.35));
   if(nostril||p[1]>2.2&&p[1]<2.8)cc=nose;else if(hsh(u*3.7+v*5.1)<.05&&lv>0)cc=mixA(cc,[255,255,255],.35);}
  else{// Fell: Licht in Stufen, kurzer Strich mit Glanz; Locken auf der Stirn; Zottel; Hornschild; Falten am Hals
   const h=hsh(sd+Math.floor(v/1.6)*7.7+Math.floor(u/4)*3.1);let i=Math.round(4.6+lv*3.4+(h-.5)*.8);if(lv>.5&&h>.75)i++;cc=FUR[cl(i,0,8)];
   if(L.curl>0&&(tag==='skull'||tag==='poll'||tag==='face')&&p[1]<-3.2&&p[0]>-3.5&&p[0]<4+1.2*L.curl&&Math.abs(p[2])<4.2){
    const g=Math.hypot((p[0]%1.9+1.9)%1.9-.95,(p[2]%1.9+1.9)%1.9-.95),ring=(g*3.2+hsh(sd+Math.floor(p[0]/1.9)*5+Math.floor(p[2]/1.9)))%1;cc=mixA(tuft,light,cl(.05+.4*(lv+.3)*(ring<.5?1:.2),0,.55));if(ring>.85)cc=mixA(tuft,[0,0,0],.4);}
   if(L.shag>0&&p[1]<-1.5&&p[0]>-3&&p[0]<5+L.shag&&tag!=='neck'){const hs=hsh(sd+Math.round(p[2]*3));if(hs<.7)cc=mixA(tuft,light,cl(.1+.3*hs+.2*lv,0,.5));}
   if(L.boss&&(tag==='poll'||tag==='skull')&&p[1]<-3.6&&Math.abs(p[2])<5)cc=mixA(hornC,[0,0,0],.3+.2*cl(-lv));
   if((tag==='neck'||tag==='throat')&&p[1]>1&&Math.sin(p[0]*1.4+p[1]*.8)>.9)cc=mixA(cc,[0,0,0],.25);}
  set(k,cc);}
 // Umriss zum Hintergrund dunkler (nicht an den Hörnern)
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){const k=v*W+u,pt=PT[k];if(!pt||pt===6)continue;if(u===0||v===0||u===W-1||v===H-1||!PT[k-1]||!PT[k+1]||!PT[k-W]||!PT[k+W]){const i=k*4;d[i]=d[i]*.55|0;d[i+1]=d[i+1]*.55|0;d[i+2]=d[i+2]*.55|0;}}
 // Blut auf der Stirn (für das Aufspießen, ST7b)
 if(bq>0){const s0=toW([2,-5.5,0]);for(let i=0;i<40*bq;i++){const u=Math.round((s0[0]-x0)*pc+(hsh(sd+i)-.5)*7*pc),v=Math.round((s0[1]-y0)*pc+(hsh(sd+i*3)-.5)*4*pc);if(u>=0&&v>=0&&u<W&&v<H&&PT[v*W+u]&&PT[v*W+u]!==6)set(v*W+u,i%2?[0x8d,0x22,0x19]:[0x5a,0x0e,0x0a]);}}
 q.putImageData(im,0,0);
 const at=(x,y,z=0)=>{const w=toW([x,y,z]);return [(w[0]-x0)*pc,(w[1]-y0)*pc];};
 return {cv,W,H,at,pc,pitch,yaw,P:PT};}
// Vormalen in Leerlaufpausen
const QUEUE=[];let busy=false;const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:1200}):f=>setTimeout(f,40);
function pump(){if(!QUEUE.length){busy=false;return;}busy=true;idle(()=>{const t0=performance.now();while(QUEUE.length&&performance.now()-t0<14)QUEUE.shift()();pump();});}
function prewarm(D,list){if(OFF)return;for(const o of list)QUEUE.push(()=>sprite(D,o));if(!busy)pump();}
// Bildpunkte je Kopfeinheit für einen Maßstab in Bildpunkten je Zentimeter (Größe des Tiers und Kopfgröße der Gestalt wie in der Arena)
const pcOf=(D,pxcm)=>{const SH=C.shapeOf(D);return pxcm*C.CM*C.szOf(D,SH)*SH.headS;};
window.STIER_NAH={look,sprite,prewarm,pcOf,off:OFF,BAU};
})();
