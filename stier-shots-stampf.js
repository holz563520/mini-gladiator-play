'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHME KOPF ZERSTAMPFEN IM WEITEN BILD (ST7e2, Regel 13): der Mann liegt der Länge nach im Sand, mit allen Rüstungsteilen; der Stier steigt über ihm und stampft auf seinen Kopf.
// =====================================================================================================
// · Ersetzt das enge Bild aus ST3d2 (kind:'stamp', nur Gesicht und Hufe). Ablauf, Zeiten, Texte, Schaden am Helm und Zerspringen bleiben die aus ST3d2 (T.STAMPF_LIB).
// · Blick wie in der Arena: Stier von der Seite, der Mann liegt unter ihm auf dem Rücken, Füße links, Kopf rechts. Er ist derselbe Mann wie in den anderen Nahaufnahmen (aufrechte Ebene
//   320 × 378, 2,05 Rasterpunkte je cm: Gesicht und Helm des Spiels, Rumpf, bewegliche Arme), um genau 90° gelegt (jeder Bildpunkt bleibt erhalten), dazu Beine mit Knien, Beinschienen,
//   Sandalen. Die Hufe treffen von oben die Schläfe, der Kopf wird zwischen Huf und Sand flach gedrückt.
// · Schild und Waffe liegen neben ihm im Sand. Hinterhand des Stiers hinter dem Mann, Vorderhand und Kopf davor (eine Zeichnung, an SPLIT geteilt).
// · Kamera: erst der ganze Mann, zum Aufprall fährt sie an den Kopf, am Ende wieder zurück.
// · Haltungen des Manns sind benannte Schlüssel (POSE), weich überblendet: ruhe → abwehr → ducken → aufprall → zucken → schlaff bzw. benommen.
// · Ebenen einzeln über e.nur (siehe stier-shots.js): boden, schild, waffe, hinterhand, mann, arme, spuren, vorderhand, teilchen.
// Nur Darstellung. Notausschalter: ?stierStampfWeit=0 (dann das enge Bild aus ST3d2), auch ?stierNahaufnahme=0 (gar keine).
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS,C=window.STIER,L=T?.STIER_LIB,L2=T?.STIER_LIB2,Z=T?.STAMPF_LIB,NR=window.NAH_RUESTUNG;if(!M||!C||!L||!L2||!Z||!NR||!T.stierKind)return;
try{if(new URLSearchParams(location.search).get('stierStampfWeit')==='0'){T.stampfEng=true;return;}}catch{}
const {FW,FH,RW,MXF,MYF,PXCM,cl,ease,rnd,hsh,lerp,mixHex,blood,once,vign,finish,manBody}=L,{MH,limb,tone,paintArms,relief,uc,mk}=L2,{ST,IMP,FALL,BRAIN,BONE,state,pose,dust,damage,shatter,hoofBox,Bx}=Z;
// Bild (Rasterpunkte): der Mann liegt waagerecht; Punkt (x, y) seiner aufrechten Ebene liegt im Bild bei (X0 − y, Y0 + x)
const WW=470,WH=312,X0=412,Y0=78,MID=MXF+FW/2,SPLIT=318,HY=40/* Zeile des Gesichtsbilds, auf die die Hufe treffen (Schläfe) */,BH=244/* Ebene des Stiers: reicht bis unter die Hufe, mehr kostet nur Zeichenzeit */,VIEW=440,NEAR=250;
// Der Stier steht schräg über ihm (Hinterhand weiter hinten, also im Bild höher): Scherung SH je Rasterpunkt, Drehpunkt ist der Treffpunkt der Vorderhufe
const SHEAR=.17,OX=40/* Platz in der Ebene des Manns neben seinem rechten Arm: weggeschlagen reicht der Ellbogen über den Rand der aufrechten Ebene */,toW=(x,y)=>[X0-y,Y0+x];
let gW=null,gMan=null,gF=null,gB=null,gO=null;
function cvs(){if(gW)return;gW=mk(WW,WH);gMan=mk(RW,MH);gMan.getContext('2d');gF=mk(FW,FH);gB=mk(WW,BH);gO=mk(WW,WH);}

// ---------------------------------------------------------------- Haltungen (Ebene des Manns, Rasterpunkte; Mitte 120, Schultern Zeile 107, Hüfte 196, Sohlen 360)
// hr/hl rechte und linke Hand, fr/fl rechter und linker Knöchel, yaw Drehung des Kopfs (im Bild: − zum Stier, + in den Sand)
const POSE={ruhe:{hr:[26,198],hl:[214,200],fr:[92,352],fl:[150,356],yaw:-.1},
 abwehr:{hr:[70,58],hl:[148,74],fr:[86,334],fl:[152,350],yaw:-.45},
 ducken:{hr:[84,46],hl:[138,66],fr:[82,320],fl:[158,338],yaw:.05},
 aufprall:{hr:[-18,168],hl:[232,180],fr:[92,361],fl:[148,361],yaw:.35},
 zucken:{hr:[-6,180],hl:[226,188],fr:[86,344],fl:[154,354],yaw:.4},
 schlaff:{hr:[2,192],hl:[222,196],fr:[88,356],fl:[160,354],yaw:.45},
 benommen:{hr:[14,192],hl:[216,190],fr:[84,342],fl:[154,356],yaw:.25}};
T.STAMPF_POSE=POSE;
// Ablauf der Haltungen: [Zeit nach dem Aufprall, Name]; dazwischen weich
const seq=e=>e.kill?[[-1,'ruhe'],[-.62,'abwehr'],[-.22,'abwehr'],[-.04,'ducken'],[0,'ducken'],[.28,'aufprall'],[.45,'aufprall'],[.8,'zucken'],[ST.s2,'zucken'],[ST.s2+.14,'aufprall'],[ST.s2+.9,'schlaff'],[9,'schlaff']]
 :[[-1,e.pre?'benommen':'ruhe'],[-.62,'abwehr'],[-.22,'abwehr'],[-.04,'ducken'],[0,'ducken'],[.28,'aufprall'],[.5,'aufprall'],[1.3,'zucken'],[2.3,'benommen'],[9,'benommen']];
function poseAt(e){const a=e.t-IMP,Q=seq(e);let i=1;while(i<Q.length-1&&a>Q[i][0])i++;const A=POSE[Q[i-1][1]],B=POSE[Q[i][1]],k=ease(cl((a-Q[i-1][0])/Math.max(.01,Q[i][0]-Q[i-1][0]))),R={};
 for(const n of ['hr','hl','fr','fl'])R[n]=[lerp(A[n][0],B[n][0],k),lerp(A[n][1],B[n][1],k)];R.yaw=lerp(A.yaw,B.yaw,k);
 // Zittern vor Angst; Zucken der Beine und Hände nach dem Treffer, klingt ab
 const tr=a<0?.8*cl(e.t/.3):0,zu=a>.2?Math.exp(-(a-.2)*1.3)*(e.kill?6:2.5)*(a<ST.s2+1.2?1:0):0;
 R.hr[0]+=Math.sin(e.t*41)*tr;R.hl[1]+=Math.sin(e.t*37+1)*tr;R.fr[1]-=Math.abs(Math.sin(a*11))*zu*2.2;R.fl[1]-=Math.abs(Math.sin(a*9+1))*zu*1.4;R.hr[0]+=Math.sin(a*13)*zu*.6;R.hl[0]+=Math.sin(a*12+2)*zu*.6;
 R.key=k<.5?Q[i-1][1]:Q[i][1];return R;}

// ---------------------------------------------------------------- Aufbau
function make(o){const e=Z.baseMakeStamp(o);e.weit=true;e.kit=NR.off?null:NR.kit(e.g);e.armor=L.armorMat(e.g);e.hem=112;e.noArms=true;e.part='head';e.bloodHands=0;
 e.drop=[{t:-99,H:[0,0],ang:0,vx:0},{t:-99,H:[0,0],ang:0,vx:0,sh:true}];/* Waffe und Schild liegen im Sand, nicht in der Hand */e.P={x:X0-MYF-HY,y:Y0+MXF+50};e.view={x:WW/2,y:WH/2,w:VIEW};return e;}
// Druck auf den Kopf: sq Breite des Kopfs quer zum Huf (1 = heil), dy Weg der Oberkante nach unten
function squash(e,S){const a=S.a;if(a<0)return e.pre?.95:1;const in1=ease(a/.1);if(!e.kill){const p=lerp(e.pre?.95:1,.86,in1);return lerp(p,.94,S.lift);}
 return lerp(lerp(1,.85,in1),.68,ease((a-ST.s1)/.12));}
const drop=(e,S)=>S.burst?lerp(e.hw*(1-.68),e.hw-9,ease((S.a-ST.s2)/.3)):e.hw*(1-squash(e,S));

// ---------------------------------------------------------------- Teilchen und Ablauf
function step(e,dt){e.t+=dt;const S=state(e),x=e.P.x,y=e.P.y+(e.hw?drop(e,S):0),gy=e.P.y+(e.hw||50)-4;
 if(once(e,'imp',IMP)){e.shake=e.pre?5:6;e.flash=.3;for(const sd of [-1,1])dust(e,x+sd*30,gy,16,sd);if(!e.hasHelm)blood(e,x,y+4,e.kill?18:10,80,-1.6,1.4);else if(e.kill)blood(e,x,y+8,5,60,-1.4,1.2);}
 if(e.kill&&once(e,'s1',IMP+ST.s1)){e.shake=5;e.flash=.3;blood(e,x,y+6,26,100,-1.6,1.5);for(let i=0;i<5;i++)blood(e,x,y+6,1,90,-1.8,1.2,BONE[i%3]);if(e.helmLook)for(let i=0;i<4;i++)blood(e,x,y+6,1,90,-1.5,1.4,e.helmLook.col);}
 if(e.kill&&once(e,'s2',IMP+ST.s2)){e.shake=8;e.flash=.4;for(const sd of [-1,1]){dust(e,x+sd*18,gy,14,sd);const d=sd>0?-.25:Math.PI+.25;
   blood(e,x+sd*12,gy-8,50,170,d,.6);for(let i=0;i<12;i++)blood(e,x+sd*10,gy-8,1,140,d,.7,BONE[i%3]);for(let i=0;i<16;i++)blood(e,x+sd*10,gy-6,1,120,d,.8,BRAIN[i%BRAIN.length]);}
  if(e.helmLook)for(let i=0;i<8;i++)blood(e,x,gy-12,1,130,i%2?-.3:Math.PI+.3,.6,e.helmLook.col);}
 if(e.shards)for(const p of e.shards){p.vy+=160*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;const f=1-2.4*dt;p.vx*=f;if(p.x<e.P.x-30)p.x=e.P.x-30;if(p.y>p.gy){p.y=p.gy;p.vy=0;p.vx*=1-7*dt;p.vr*=1-8*dt;}}/* die Stücke bleiben im Sand liegen */
 if(S.a>0&&S.grind&&Math.random()<dt*14)dust(e,x+rnd(-22,22),gy,1,Math.random()<.5?-1:1);
 if(S.a>0){e.acc=(e.acc||0)+dt;if(e.acc>(S.burst?.05:.12)&&S.a<2.2){e.acc=0;if(S.burst)blood(e,x+rnd(-14,14),gy-6,1,45,rnd(-2.8,-.3));else if(!e.hasHelm||e.kill)blood(e,x+rnd(-8,8),y+rnd(2,8),1,25,rnd(-2.4,-.7));}}
 for(let i=e.parts.length-1;i>=0;i--){const p=e.parts[i];p.gy??=gy+rnd(-8,26);p.vy+=(p.dust?50:210)*dt;if(p.dust)p.vx*=1-2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;const boden=!p.dust&&p.vy>0&&p.y>=p.gy;
  if(p.life<=0&&p.dust||boden||p.x<-4||p.x>WW+4||p.y>WH+4){if(boden&&p.x>0&&p.x<WW&&e.stains.length<420)e.stains.push({x:p.x|0,y:p.y|0,w:p.s+1,c:p.c||null});e.parts.splice(i,1);}}
 e.shake=Math.max(0,e.shake-dt*13);e.flash=Math.max(0,e.flash-dt*4);return e.t<e.len;}

// ---------------------------------------------------------------- Boden (einmal gemalt): Sandfläche im Licht, zum Rand in Stufen dunkel bis schwarz, Hufabdrücke, Steinchen
let sandCv=null;
function sand(){if(sandCv)return sandCv;const c=sandCv=mk(WW,WH),q=c.getContext('2d'),im=q.createImageData(WW,WH),d=new Uint32Array(im.data.buffer),BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],P=['#000000','#0e0a06','#1b140c','#2a1f12','#3a2b19','#4a3820','#5a4528'].map(uc);
 for(let y=0;y<WH;y++)for(let x=0;x<WW;x++){const u=(x-WW*.52)/(WW*.56),v=(y-205)/(y<205?96:120),r=Math.hypot(u,v),wel=Math.sin(x*.045+Math.sin(y*.09)*2.2)*.25+Math.sin(y*.5+x*.06)*.18,di=(BY[(y&3)*4+(x&3)]+.5)/16-.5;
  let k=(1-Math.pow(r,2.2))*5.4+wel+di*.9+(hsh(x*.71+y*13.7)-.5)*.5;if(r>=1.02)k=0;d[y*WW+x]=P[cl(Math.round(k),0,6)];}
 q.putImageData(im,0,0);for(let i=0;i<70;i++){const x=40+hsh(i*3.1)*(WW-80),y=135+hsh(i*7.7)*150;q.fillStyle=i%3?'#2a1f12':'#6e5532';q.fillRect(x|0,y|0,1+(i%2),1);if(i%5===0){q.fillStyle='#1b140c';q.fillRect(x|0,(y|0)+1,3,1);}}
 return c;}
// Waffe und Schild im Sand (einmal je Nahaufnahme gemalt): die Waffe vor ihm, der Schild hinter ihm unter dem Leib des Stiers
function gear(e){if(e.gearCv)return e.gearCv;const a=mk(WW,WH),b=mk(WW,WH),k=e.kit;if(k?.weapon){const f=NR.WF[k.weapon.def]||NR.WF.gladius,len=f[1]*PXCM,q=b.getContext('2d'),ang=Math.PI-(len>300?.012:.07),x=Math.min(WW-40,228+len/2),y=Y0+MID+88;
   for(const s of [1,0]){NR.weapon((px,py,c)=>{q.fillStyle=s?'#171008':c;q.fillRect(px+(s?2:0),py+(s?3:0),1,1);},[x,y],ang,k);}}
 if(k?.shield){const q=a.getContext('2d');for(const s of [1,0])NR.shieldFlat((px,py,c)=>{q.fillStyle=s?'#120c06':c;q.fillRect(px+(s?2:0),py+(s?4:0),1,1);},[212,Y0+MID-62],k,.5);}
 return e.gearCv={schild:a,waffe:b};}

// ---------------------------------------------------------------- Mann: aufrechte Ebene, dann gelegt
const THIGH=82,SHIN=84;
function leg(e,H,F,sd,w,t,TN){const dx=F[0]-H[0],dy=F[1]-H[1],d=Math.min(Math.hypot(dx,dy),THIGH+SHIN-1),ux=dx/Math.hypot(dx,dy),uy=dy/Math.hypot(dx,dy),x=(THIGH*THIGH-SHIN*SHIN+d*d)/(2*d),h=Math.sqrt(Math.max(0,THIGH*THIGH-x*x))*.6;/* das Knie steht auch zum Betrachter hoch, darum im Bild kürzer */
 const K=[H[0]+ux*x+(sd<0?-1:1)*Math.abs(uy)*h,H[1]+uy*x-(sd<0?-1:1)*ux*h],A=[H[0]+ux*d,H[1]+uy*d];return {K,A};}
function legs(e,p){const {aU,aIm,gA}=L2.buf(),ext=e.ext,half=ext?(ext[1]-ext[0])/2:70,TN=tone(e),hexT=tonesHex(e);aU.fill(0);const put=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<RW&&y<MH)aU[y*RW+x]=uc(c);};
 for(const i of [1,0]){const sd=i?1:-1,H=[MID+sd*half*.3,198],{K,A}=leg(e,H,i?p.fl:p.fr,sd),t=e.kit?.leg[i]||null,w=half*.25;
  NR.foot(put,A,Math.atan2(A[1]-K[1],A[0]-K[0])+sd*-.35,15,7.5,hexT);
  limb(e,H,K,w*1.06,w*.74,0,null);if(t){const S=[lerp(H[0],K[0],.3),lerp(H[1],K[1],.3)];limb(e,S,K,w*1.04,w*.8,0,t,24);}
  // Wade: wölbt sich unter dem Knie, wird zum Knöchel schmal
  const W=[lerp(K[0],A[0],.36),lerp(K[1],A[1],.36)];limb(e,W,A,w*.76,w*.42,0,t,THIGH+30,!!t);limb(e,K,W,w*.66,w*.76,0,t,THIGH);
  NR.knee(put,K,Math.round(w*.66),t);}
 gA.getContext('2d').putImageData(aIm,0,0);return gA;}
const tonesHex=e=>{if(e.tonH)return e.tonH;const A=e.g?.appearance||{},hx=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null,s=hx(A.skin)||'#c19169',h=hx(A.shade)||'#875e43';return e.tonH=[mixHex(h,'#1a0f0a',.55),h,mixHex(s,h,.5),s,mixHex(s,'#fff2dc',.1),mixHex(s,'#fff2dc',.2)];};
const ev=(e,n)=>!e.nur||e.nur.has(n);
// Kopf (Zeilen 0–74 des Gesichtsbilds) quer zusammengedrückt: die untere Seite (im Sand) bleibt liegen, die obere gibt nach; zum Hals hin weich auslaufend
function faceIn(mq,e,sq){if(sq>.995){mq.drawImage(gF,MXF,MYF);return;}const xB=e.xB;for(let y=0;y<FH;y++){const k=y<56?1:y<76?(76-y)/20:0,f=1-(1-sq)*k;if(k===0){mq.drawImage(gF,0,y,FW,FH-y,MXF,MYF+y,FW,FH-y);break;}mq.drawImage(gF,0,y,FW,1,MXF+xB*(1-f),MYF+y,FW*f,1);}}
function man(e,S){const a=S.a,p=e.pose=poseAt(e);
 // Leistung: in ruhigen Augenblicken (Zittern vorher, Liegen danach) reichen 20 Bilder des Manns je Sekunde; rund um Aufprall und Zerspringen jedes Bild
 const ruhig=a<-.3||a>.45&&Math.abs(a-ST.s1)>.2&&(a<ST.s2-.05||a>ST.s2+.5);if(!e.roh&&ruhig&&gMan.wer===e&&e.t>=gMan.t&&e.t-gMan.t<.049)return;gMan.wer=e.roh?null:e;gMan.t=e.t;const mq=gMan.getContext('2d'),fq=gF.getContext('2d',{willReadFrequently:true}),burst=S.burst;mq.setTransform(1,0,0,1,0,0);mq.clearRect(0,0,RW,MH);mq.setTransform(1,0,0,1,OX,0);mq.imageSmoothingEnabled=false;
 const mood=a<0?'terror':e.kill?(S.st<1?'pain':'shock'):a<.35?'pain':a<.9?'shock':'out';fq.setTransform(1,0,0,1,0,0);fq.clearRect(0,0,FW,FH);
 M.faceShot.paint(fq,FW,FH,{g:e.g,team:e.team,mood,yaw:p.yaw,pale:cl((a-.3)/1.6)*.85,blood:cl((a+(e.pre?.8:0))/1.2),hurt:cl((a+(e.pre?1:0))/1.2),noseCrack:e.kill&&S.st>=1?1:0,sink:0,tilt:a<0?0:.05*S.press,
  zoom:1/(1.12*(1+.07*ease(e.t/5))),shake:0,black:true,clear:true,noHead:burst,fx:burst?{stump:Math.max(.01,a-ST.s2)}:undefined},e.t);try{M.faceShot.records?.().delete(gF);}catch{}
 if(!e.ext){const d=fq.getImageData(0,0,FW,FH).data,al=(x,y)=>d[(y*FW+x)*4+3]>150;let l=-1,r=-1;for(let x=0;x<FW;x++)if(al(x,FH-1)){if(l<0)l=x;r=x;}e.ext=l>=0?[MXF+l,MXF+r]:[MID-70,MID+70];
  // Oberkante des Kopfs (im Bild oben) und Unterkante (im Sand) auf der Höhe der Schläfe messen
  let lo=99,hi=0;for(let y=HY-12;y<=HY+12;y++)for(let x=0;x<FW;x++)if(al(x,y)){lo=Math.min(lo,x);break;}for(let y=HY-12;y<=HY+12;y++)for(let x=FW-1;x>0;x--)if(al(x,y)){hi=Math.max(hi,x);break;}
  e.xB=hi;e.hw=hi-lo;e.P.y=Y0+MXF+lo;}
 if(!e.bodyCv){const c=mk(RW,MH);manBody(c.getContext('2d'),e,e.ext,MH);e.bodyCv=c;}
 const nahDran=!e.roh&&a>.05&&a<(e.kill?2:1.35);/* Kamera am Kopf: die Beine sind außerhalb des Bilds */if(ev(e,'mann')){const lk=[...p.fr,...p.fl].map(v=>Math.round(v*2)).join();if(!nahDran&&e.legKey!==lk||!e.legCv){e.legCv=e.legCv||mk(RW,MH);const lq=e.legCv.getContext('2d');lq.clearRect(0,0,RW,MH);lq.drawImage(legs(e,p),0,0);e.legKey=lk;}mq.drawImage(e.legCv,0,0);mq.drawImage(e.bodyCv,0,0);faceIn(mq,e,squash(e,S));}
 if(ev(e,'arme')){const ak=[...p.hr,...p.hl].map(Math.round).join();if(e.armKey!==ak||!e.armCv){e.armCv=e.armCv||mk(RW,MH);const aq=e.armCv.getContext('2d');aq.clearRect(0,0,RW,MH);tone(e);const z=Object.create(e);z.ext=e.ext.map(v=>v+OX);paintArms(aq,z,[p.hr,p.hl].map(h=>[h[0]+OX,h[1]]),[1,1]);e.armKey=ak;}mq.drawImage(e.armCv,-OX,0);}}

// ---------------------------------------------------------------- Stier: im Augenblick des Aufpralls stehen die Vorderhufe auf der Schläfe; die Hinterhufe stehen fest
function bull(e,S){const f=e.fig,k=PXCM*C.CM;if(!e.anchor){f.rearDy=(e.hw-5)/k;/* Vorderhufe auf dem Kopf: so hoch über dem Sand, wie der Kopf breit ist */const keep=[f.rear,f.rearReach,f.rearLunge,f.rearLook];f.rear=0;f.rearReach=1;f.rearLunge=3;f.rearLook=1;const c=mk(700,560),q=c.getContext('2d',{willReadFrequently:true});
  try{C.draw(q,f,350,400,k,1,{time:0,noShadow:true,px:1/k});}catch{}const h=hoofBox(q,700,560,360);e.anchor=h?{x:e.P.x-(h.x-350),y:e.P.y+2-(h.y-400)}:{x:e.P.x,y:e.P.y};[f.rear,f.rearReach,f.rearLunge,f.rearLook]=keep;}
 pose(e);const sink=drop(e,S);e.mahl=Math.round(S.grind*.8);
 // Leistung: steht die Haltung (Hufe oben, Hufe drücken), reicht ein neues Bild alle 0,1 s (Atmen, Schwanz); das Mahlen verschiebt nur das fertige Bild
 const key=[f.rear*60,f.rearReach*60,(f.rearLunge||0)*4,(f.rearLook||0)*10,sink*2].map(v=>Math.round(v)).join();if(gB.wer===e&&gB.key===key&&e.t-gB.t<.1&&e.t>=gB.t)return;gB.wer=e;gB.key=key;gB.t=e.t;
 const q=gB.getContext('2d',{willReadFrequently:true});q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,WW,BH);q.imageSmoothingEnabled=false;
 // die Hufe folgen dem Kopf nach unten: Reichweite nach unten über rearDy (der Rumpf und die Hinterhufe bleiben stehen)
 const dy0=f.rearDy;f.rearDy=Math.max(0,dy0-sink/k);try{C.draw(q,f,Math.round(e.anchor.x),Math.round(e.anchor.y),k,1,{time:e.t,noShadow:true,px:1/k});}catch{}f.rearDy=dy0;relief(q,WW,BH);}

// ---------------------------------------------------------------- Zerspringen: Stücke aus ST3d2 (aufrecht) gelegt, dazu Brei auf dem Sand
function shards(e,S){let A=[];try{A=shatter(e,e.t,{...S,sink:0,tilt:0});}catch{}const cx=e.P.x,gy=e.P.y+e.hw;
 return A.map((p,i)=>{const c=mk(p.h,p.w),q=c.getContext('2d');q.setTransform(0,1,-1,0,p.h,0);q.drawImage(p.cv,0,0);const [x,y0]=toW(MXF+p.x,MYF+p.y),y=gy-(gy-y0)*.68,sd=x<cx?-1:1;
  return {cv:c,w:p.h,h:p.w,x,y,vx:sd*(60+hsh(e.seed+i*9.1)*120)*(sd<0?.3:1),vy:-20-hsh(e.seed+i*5.5)*50,r:0,vr:sd*(1+hsh(e.seed+i*6.6)*3),gy:gy-4+hsh(e.seed+i*2.2)*16};});}
function pulp(o,e,S){const B=Bx(o),gy=e.P.y+e.hw-3,cx=e.P.x-2,k=ease((S.a-ST.s2)/.35),hc=e.helmLook,A=e.g?.appearance||{},hair=A.hair||'#443025';
 o.fillStyle='#3a0906';o.beginPath();o.ellipse(cx,gy+5,(26+16*ease((S.a-ST.s2)/1.8))*k+2,(7+5*ease((S.a-ST.s2)/1.8))*k+1,0,0,7);o.fill();
 for(let i=0;i<190;i++){const u=hsh(e.seed+i*1.31)*2-1,v=Math.sqrt(hsh(e.seed+i*2.77)),q=hsh(e.seed+i*4.9),x=cx+u*(34-v*6)*(.5+.5*k),y=gy+7-v*(15-Math.abs(u)*9);
  B(x,y,q<.5?2:3,2,i<30?'#4a0a08':q<.4?BRAIN[i%5]:q<.7?'#8d2219':q<.8?'#6e110b':q<.89?BONE[i%3]:q<.95&&hc?hc.col:hair);}}

// ---------------------------------------------------------------- Kamera: ganzer Mann → Kopf → zurück
function cam(e){const a=e.t-IMP,hin=ease((a+.5)/.5),weg=ease((a-(e.kill?2:1.35))/1.1),k=hin*(1-weg*.92),w=lerp(VIEW,NEAR,k),h=w*.7;return {x:cl(lerp(WW/2,e.P.x-34,k),w/2,WW-w/2),y:cl(lerp(WH/2,e.P.y+18,k),h/2,WH-h/2),w};}

function paint(cv,e){cvs();const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,S=state(e),a=S.a,q=gW.getContext('2d');man(e,S);
 if(S.burst&&!e.shards)e.shards=shards(e,S);const wantB=ev(e,'hinterhand')||ev(e,'vorderhand');if(wantB)bull(e,S);
 q.setTransform(1,0,0,1,0,0);q.imageSmoothingEnabled=false;q.clearRect(0,0,WW,WH);const B=Bx(q),G=gear(e);
 if(ev(e,'boden')){q.drawImage(sand(),0,0);
  // Schatten des Manns auf dem Sand
  q.fillStyle='rgba(8,5,2,.55)';q.beginPath();for(const [x,y,rx,ry] of [[262,Y0+MID+12,90,62],[120,Y0+MID+10,96,40],[e.P.x,Y0+MID+12,40,26]]){if(S.burst&&x===e.P.x)continue;q.moveTo(x+rx,y);q.ellipse(x,y,rx,ry,0,0,Math.PI*2);}q.fill();
  const dk=.5*(a<0?ease(e.t/IMP):1-S.lift*.6);q.fillStyle=`rgba(6,4,2,${dk.toFixed(3)})`;q.beginPath();q.ellipse(260,Y0+MID-50,190,34,0,0,7);q.fill();}
 if(ev(e,'spuren'))for(const s of e.stains)B(s.x,s.y,s.w,1,s.c||'#6a1a14');
 if(ev(e,'schild')&&e.kit?.shield)q.drawImage(G.schild,60,40,300,160,60,40,300,160);
 if(ev(e,'hinterhand')){q.setTransform(1,SHEAR,0,1,0,-SHEAR*e.P.x);q.drawImage(gB,0,0,SPLIT,BH,0,0,SPLIT,BH);q.setTransform(1,0,0,1,0,0);}
 if(ev(e,'mann')||ev(e,'arme')){q.setTransform(0,1,-1,0,X0,Y0-OX);q.drawImage(gMan,0,0,240+OX,MH,0,0,240+OX,MH);q.setTransform(1,0,0,1,0,0);}
 if(ev(e,'spuren')){if(S.burst)pulp(q,e,S);const d=drop(e,S),hit={...e,P:{x:e.P.x,y:e.P.y+d}};if(a>=0||e.pre)damage(q,hit,{...S,sink:1},B);
  if(e.shards)for(const p of e.shards){q.save();q.translate(Math.round(p.x),Math.round(p.y));q.rotate(p.r);q.scale(1.1,.72);q.drawImage(p.cv,-p.w/2|0,-p.h/2|0);q.restore();}}
 if(ev(e,'waffe')&&e.kit?.weapon&&(e.roh||a<0||a>1.2))q.drawImage(G.waffe,0,250,WW,WH-250,0,250,WW,WH-250);/* während die Kamera am Kopf ist, liegt sie außerhalb des Bilds */
 // Schatten der Hufe fällt auf den Kopf, je näher, desto dunkler
 if(!e.roh&&a<.1){const v=.38*ease(cl((a+FALL)/FALL));if(v>0){q.globalCompositeOperation='source-atop';const g=q.createRadialGradient(e.P.x+4,e.P.y+12,10,e.P.x+4,e.P.y+12,82);g.addColorStop(0,`rgba(0,0,0,${(v*1.4).toFixed(3)})`);g.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=g;q.fillRect(e.P.x-80,e.P.y-72,168,168);q.globalCompositeOperation='source-over';}}
 if(ev(e,'vorderhand')){q.setTransform(1,SHEAR,0,1,e.mahl||0,-SHEAR*e.P.x);q.drawImage(gB,SPLIT,0,WW-SPLIT,BH,SPLIT,0,WW-SPLIT,BH);q.setTransform(1,0,0,1,0,0);}
 if(ev(e,'teilchen'))for(const p of e.parts)B(p.x,p.y,p.s,p.s,p.c||(p.s>1?'#7d150e':'#b8352a'));
 if(e.roh){e.raster=gW;return;}
 const v=e.view=cam(e),s=Math.max(W/v.w,H/(v.w*.7)),shx=rnd(-1,1)*e.shake*.5,shy=rnd(-1,1)*e.shake*.6,vw=W/s,vh=H/s;ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 ctx.drawImage(gW,Math.round((vw/2-v.x+shx)*s),Math.round((vh/2-v.y+shy)*s),Math.round(WW*s),Math.round(WH*s));
 if(a>0)vign(ctx,W,H,Math.min(.5,e.kill?.14+.12*S.st:.14));finish(ctx,W,H,e,a);}

T.stierKind('stamp',{make,step,paint});
// Für Tests und Editor (Einheiten wie bisher: halbe Rasterpunkte): Unterkante der Vorderhufe, Treffpunkt auf dem Kopf, Unterkante der Hinterhufe, Haltung
T.stampProbe=function(e){const S=state(e),q=gB?.getContext('2d',{willReadFrequently:true}),h=q?hoofBox2(q,SPLIT,WW,e):null,b=q?hoofBox(q,WW,BH,0,SPLIT-60):null/* ohne Scherung: nur die Höhe zählt */;
 return {hoof:h?{x:h.x/2,y:h.y/2}:null,hind:b?{x:b.x/2,y:b.y/2}:null,head:{x:e.P.x/2,y:(e.P.y+(e.hw?drop(e,S):0))/2-1},ground:(e.P.y+(e.hw||0))/2,a:S.a,st:S.st,anchor:e.anchor,key:e.pose?.key,view:{...e.view}};};
function hoofBox2(q,x0,x1,e){const h=hoofBox(q,WW,BH,x0,x1);return h&&{x:h.x,y:h.y+SHEAR*(h.x-e.P.x)};}
T.STAMPF={WW,WH,X0,Y0,SPLIT,seq};
})();
