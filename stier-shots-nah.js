'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHMEN AM STIER, NAHBEREICH (ST7c): Bauch aufschlitzen, Hornstoß von unten, Hornschwenk, Ausschlagen mit dem Hinterhuf (kind:'gut','hook','swing','kick').
// =====================================================================================================
// · Meldet sich über TIER_SHOTS.stierKind (dist/stier-shots.js) an und benutzt dessen Bausteine (TIER_SHOTS.STIER_LIB): Mann aus dem Spiel (Gesicht, Helm, Schultern
//   aus M.faceShot, Rumpf, Gürtel, Schurz, Beine), Stierkopf aus STIER_NAH (ST7a2b) mit Horn aus derselben Kurve wie in der Arena, Blut am Horn und ausgeblendeter Teil
//   im Körper wie beim Aufspießen (ST7b), Einblendung im Stil des Spiels. Raster 320 × 208 im Maßstab des Gesichts (2,05 Rasterpunkte je cm), gerechnet in Einheiten 160 × 104.
// · Neu: die Arme des Manns sind beweglich (zwei Glieder und Faust, rund schattiert wie in ST7a2b, Ellbogen nach außen), damit er die getroffene Stelle mit einer oder
//   beiden Händen hält, die Arme beim Herumwirbeln mitschwingen und die Fäuste Blut abbekommen.
// · Echtes Tier: im Nahbereich nimmt der Stier keinen Anlauf. Hornstoß von unten: Kopf ganz tief, das führende Horn kommt von unten und wird mit einem Ruck des Nackens
//   hochgerissen. Bauch aufschlitzen: dasselbe, aber das Horn hakt unten in den Bauch und reißt beim Hochreißen die Bauchdecke bis unter den Rippenbogen auf. Hornschwenk:
//   der Kopf holt zur Gegenseite aus und schwenkt seitlich, das Horn fährt quer über den Mann (echte Drehung des räumlichen Kopfs in 16 Stellungen, kein Umklappen).
//   Ausschlagen: das Gewicht geht auf die Vorderbeine, ein Hinterbein zieht an und schnellt nach hinten oben (Hinterhand aus dem Arena-Zeichner, dieselbe Stellung kick
//   −0,3 … 1 wie in der Arena, der Huf trifft die Stelle im Bild des Treffers).
// · Gleichzeitigkeit mit der Arena (stier-kampf.js nahHit): dieselbe Stelle, dasselbe Horn (b.lead), dieselbe Rüstung (hält oder nicht), derselbe Ausgang (fällt oder fängt
//   sich, Bauchwunde: steht, kniet, liegt); die Nahaufnahme beginnt mit dem letzten Stück der Bewegung und trifft genau im Augenblick des Treffers, die Kampfzeit steht.
// TIER_SHOTS.play({kind:'hook', victim, bull, part, lead, kill, ok}) · ({kind:'gut', victim, bull, lead, out:'fight'|'drag'|'lie', kill})
// TIER_SHOTS.play({kind:'swing', victim, bull, part, lead, fall, kill, ok}) · ({kind:'kick', victim, bull, part, fall, kill, ok, leg}). Notausschalter: ?stierNahaufnahme=0.
(()=>{
const M=window.MG,T=window.TIER_SHOTS,C=window.STIER,L=T?.STIER_LIB;if(!M||!T||!C||!L||!T.stierKind)return;
const {FW,FH,RS,RW,RH,MXF,MYF,MCX,PXCM,MOUTH,cl,ease,rnd,hsh,lerp,mixHex,BR,blood,once,vign,finish,armorMat,manBody,impLegs,hornLine,hornBack,impSprite,impHead,impOpts}=L;
const IMP=.75,MH=RH+170,PV=[MCX*RS,190];// Drehpunkt des Manns: Hüfte (Rasterpunkte der Ebene des Manns)
// Stellen (Einheiten): x neben der Mitte des Manns (seine linke Seite ist im Bild rechts), y im Bild; Oberschenkel liegen unter dem Bildrand (Kamera tiefer)
const PT={belly:[0,81],chest:[0,66],lt:[8,108],rt:[-8,108],ls:[15,56],rs:[-15,56],lua:[27,66],rua:[-27,66]};
const NAH_EN={belly:'belly',chest:'ribs',lt:'thigh',rt:'thigh',ls:'shoulder',rs:'shoulder',lua:'arm',rua:'arm'};
const CAM={lt:26,rt:26}/* Oberschenkel: Kamera tiefer, damit Kopf und Horn bzw. Huf im Bild sind (das Gesicht des Manns ist dann oben angeschnitten) */;const ARMP=p=>p==='lua'||p==='rua';
// Seite des Stiers im Bild: Stellen auf der linken Seite des Manns liegen im Bild rechts; sonst das führende Horn (rechtes Horn: von rechts, wie beim Aufspießen)
const sideOf=(part,lead)=>/^l/.test(part)?1:/^r/.test(part)?-1:lead==='l'?-1:1;
const N_=()=>window.STIER_NAH;
let gM=null,gR=null,gF=null,gA=null,aIm=null,aU=null;const ev=(e,n)=>!e.nur||e.nur.has(n);/* ST7e2: Ebenen einzeln malen (siehe stier-shots.js, dist/stier-ebenen.js) */const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
function layers(){if(!gM){gM=mk(RW,MH);gR=mk(RW,RH);gF=mk(FW,FH);gA=mk(RW,MH);aIm=gA.getContext('2d').createImageData(RW,MH);aU=new Uint32Array(aIm.data.buffer);}}
const u32=h=>{const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));return (255<<24|v[2]<<16|v[1]<<8|v[0])>>>0;};

// ---------------------------------------------------------------- Grundgerüst je Nahaufnahme
function base(o,kind){const V=o.victim,g=V?.g||o.g,b=o.bull,D=b?.stier||o.D||C.create(C.FIRST,1),lead=o.lead==='l'?'l':'r';
 const part=kind==='gut'?'belly':PT[o.part]?o.part:'belly',s=sideOf(part,lead),hb=b?.fig?.hornBr||b?.hornBr||null;
 const e={kind,g,team:V?.team??1,victim:V,bull:b,D,part,lead,side:s,kill:!!o.kill,ok:o.ok!==false,fall:!!o.fall,out:['fight','drag','lie'].includes(o.out)?o.out:'drag',armor:armorMat(g),
  preview:!!o.preview,onEnd:o.onEnd||null,t:0,parts:[],shake:0,flash:0,ev:{},seed:(Math.random()*1e5)|0,hb,hem:112,noArms:true,hands:[null,null],bloodHands:0,cam:CAM[part]||0,
  beast:{name:b?.g?.name||D.name||'The bull'}};
 // ST7e1: Rüstungsteil an der Stelle aus dem Gegenstand (Schulterpanzer, Armschiene, Beinschiene, Brustpanzer); ohne Teil dort zählt keine Rüstung
 const NR=window.NAH_RUESTUNG;e.kit=NR&&!NR.off?NR.kit(g):null;e.drop=[null,null];
 e.wArm=e.kit?L.markOf(g,part):['belly','chest'].includes(part)?e.armor:null;if(!e.wArm)e.ok=true;
 const p=PT[part];e.A={x:MCX+p[0],y:p[1]};
 {const c=mk(1,1);try{M.renderPortrait(c,g,{unarmored:true});e.portrait=c;}catch{}}
 return e;}
const hornEN=e=>(e.lead==='l'?'left':'right')+' horn';

// ---------------------------------------------------------------- Arme des Manns (beweglich)
// Schulter und Ruhestellung wie die hängenden Arme aus ST7a2b; Hand an einem Ziel (Rasterpunkte der Ebene des Manns), Ellbogen nach außen (zwei Glieder, feste Längen)
const UA=56,FA=50;
function shoulders(e){const ext=e.ext,cx=MXF+FW/2,L0=ext?ext[0]:cx-70,R0=ext?ext[1]:cx+70,half=(R0-L0)/2,hw=Math.max(9,half*.17),y=MYF+FH-2+9;
 return {mid:(L0+R0)/2,hw,S:[[L0+hw+.5,y],[R0-hw-.5,y]],rest:[[L0+hw+.5+5,y+UA+FA-3],[R0-hw-.5-5,y+UA+FA-3]]};}
function ik(S,H,sd,mid){let dx=H[0]-S[0],dy=H[1]-S[1];const d=Math.hypot(dx,dy)||1,dd=cl(d,Math.abs(UA-FA)+4,UA+FA-1.5),ux=dx/d,uy=dy/d,x=(UA*UA-FA*FA+dd*dd)/(2*dd),h=Math.sqrt(Math.max(0,UA*UA-x*x));
 const c1=[S[0]+ux*x-uy*h,S[1]+uy*x+ux*h],c2=[S[0]+ux*x+uy*h,S[1]+uy*x-ux*h],E=(c1[0]-mid)*sd>=(c2[0]-mid)*sd?c1:c2;return [E,[S[0]+ux*dd,S[1]+uy*dd]];}
const BY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function tone(e){if(e.ton)return e.ton;const A=e.g?.appearance||{},hx=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null,skin=hx(A.skin)||'#c19169',shd=hx(A.shade)||'#875e43',lit=mixHex(skin,'#fff2dc',.2),line=mixHex(shd,'#1a0f0a',.55);
 return e.ton={T:[line,shd,mixHex(skin,shd,.5),skin,mixHex(lit,skin,.5),lit].map(u32),B:['#3d0806','#5a0e0a','#7d150e','#8d2219','#a3231d','#b8352a'].map(u32)};}
// ein Glied: Kapsel von A nach B (Radius r0 … r1), Licht von links oben wie ein Zylinder, Stufen mit Raster, Kante dunkel
const U32=new Map(),uc=h=>{let v=U32.get(h);if(v===undefined){v=u32(h);U32.set(h,v);}return v;};
// ST7e1: pc Rüstungsteil über dem Glied (Armschiene als Manica), s0 Rasterpunkte vom Ansatz der Schulter (Schienen laufen über den Ellbogen weiter), cuff Manschette am Ende
function limb(e,A,B,r0,r1,bl,pc=null,s0=0,cuff=false){const TN=tone(e),NR=window.NAH_RUESTUNG,vx=B[0]-A[0],vy=B[1]-A[1],L2=vx*vx+vy*vy||1,Ln=Math.sqrt(L2),nx=-vy/Ln,ny=vx/Ln,R=Math.max(r0,r1)+1;
 const x0=Math.max(0,Math.floor(Math.min(A[0],B[0])-R)),x1=Math.min(RW-1,Math.ceil(Math.max(A[0],B[0])+R)),y0=Math.max(0,Math.floor(Math.min(A[1],B[1])-R)),y1=Math.min(MH-1,Math.ceil(Math.max(A[1],B[1])+R));
 for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const t0=((x-A[0])*vx+(y-A[1])*vy)/L2,t=cl(t0),cx=A[0]+vx*t,cy=A[1]+vy*t,r=r0+(r1-r0)*t,du=(x-cx)*nx+(y-cy)*ny,dd=Math.hypot(x-cx,y-cy);if(dd>r)continue;
  const u=du/r,nz=Math.sqrt(Math.max(0,1-u*u)),lv=.5+.5*(-.6*u*nx-.32*u*ny+.74*nz),di=(BY[(y&3)*4+(x&3)]+.5)/16-.5;let ti=Math.round(lv*5.2-.4+di*.9);if(Math.abs(u)>.88||dd>r-.6&&t0>=0&&t0<=1)ti=0;/* runde Enden ohne eigene Kante, sonst steht am Gelenk ein dunkler Ring */
  if(pc){aU[y*RW+x]=bl&&t>.7&&hsh(e.seed+x*7.1+y*3.3)<bl*(t-.6)*1.4?TN.B[cl(ti,0,5)]:uc(cuff&&t>.9?(ti===0?NR.ramp(pc)[0]:pc.trim):NR.px(pc,ti,u,s0+t0*Ln/* über die runden Enden weiter, sonst wird die Kappe am Ellbogen eine einzige dunkle Fuge */,x,y));continue;}
  aU[y*RW+x]=(bl&&t>.55&&hsh(e.seed+x*7.1+y*3.3)<bl*(t-.45)*1.6?TN.B:TN.T)[cl(ti,0,5)];}}
function fist(e,H,r,dir,bl){const TN=tone(e);for(let y=Math.max(0,Math.floor(H[1]-r-1));y<=Math.min(MH-1,H[1]+r+1);y++)for(let x=Math.max(0,Math.floor(H[0]-r-1));x<=Math.min(RW-1,H[0]+r+1);x++){
  const dx=(x-H[0])/r,dy=(y-H[1])/r,q=dx*dx+dy*dy;if(q>1)continue;const nz=Math.sqrt(1-q),lv=.5+.5*(-.6*dx-.32*dy+.74*nz),di=(BY[(y&3)*4+(x&3)]+.5)/16-.5;let ti=Math.round(lv*5.2-.4+di*.9);
  if(q>.8)ti=0;const rill=Math.abs(((x-H[0])*dir[1]-(y-H[1])*dir[0])%3)<.6&&((x-H[0])*dir[0]+(y-H[1])*dir[1])>r*.15;if(rill)ti=Math.min(ti,1);// Fingerrillen quer zur Hand
  aU[y*RW+x]=(bl&&hsh(e.seed+x*5.3+y*9.7)<bl*.8?TN.B:TN.T)[cl(ti,0,5)];}}
// ST7e1: Waffe in der rechten Faust (i 0, Klinge in Richtung des Unterarms), Schild an der linken (i 1, malt paintArms nach den Schulterpanzern). Geht die Hand an die
// Wunde (Mischung über 0,5), lässt er los: Waffe bzw. Schild fallen aus dem Bild (Fall mit Schwere, Waffe dreht sich).
function gear(e,i,F,ang,hold){const NR=window.NAH_RUESTUNG,put=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<RW&&y<MH)aU[y*RW+x]=uc(c);};
 if(hold>.5&&!e.drop[i])e.drop[i]={t:e.t,H:[...F],ang,vx:(i?1:-1)*20,sh:i===1};
 const D=e.drop[i];if(i===1){e.fist1=D?null:F;return;}
 if(!D){NR.weapon(put,F,-Math.PI/2-.5+hold*.4,e.kit);return;}/* Spitze schräg nach oben außen (bereit), nicht längs des Unterarms */const dt=e.t-D.t,y=D.H[1]+1000*dt*dt;if(y<MH+120)NR.weapon(put,[D.H[0]+D.vx*dt,y],D.ang+dt*4*(D.vx>0?1:-1),e.kit);}
// beide Arme malen: hands[i] = Ziel der Hand (Rasterpunkte) oder null (hängt); k[i] Mischung zur Ruhestellung
function paintArms(mq,e,hands,k){const Sh=shoulders(e),hw=Sh.hw;aU.fill(0);let any=0;
 for(let i=0;i<2;i++){const sd=i?1:-1,S=Sh.S[i],R=i===0&&(e.waffeHaltung??e.kit?.weapon)?[Sh.rest[0][0]-4,Sh.rest[0][1]-34]:Sh.rest[i]/* ST7e1: mit Waffe hält er die rechte Faust bereit vor der Hüfte */,H0=hands[i]||R,kk=hands[i]?k[i]:0,Ht=[lerp(R[0],H0[0],kk),lerp(R[1],H0[1],kk)],[E,H]=ik(S,Ht,sd,Sh.mid),bl=e.bloodHands*(hands[i]?kk:0);
  const AP=e.kit?.arm[i]||null;limb(e,S,E,hw*.98,hw*.78,0,AP,0);limb(e,E,H,hw*.8,hw*.58,bl,AP,UA,true);const dx=H[0]-E[0],dy=H[1]-E[1],dl=Math.hypot(dx,dy)||1,F=[H[0]+dx/dl*hw*.45,H[1]+dy/dl*hw*.45];
  if(e.kit)gear(e,i,F,Math.atan2(dy,dx),kk*(hands[i]?1:0));fist(e,F,hw*.72,[dx/dl,dy/dl],bl);any=1;}
 if(e.kit){const put=(x,y,c)=>{x|=0;y|=0;if(x>=0&&y>=0&&x<RW&&y<MH)aU[y*RW+x]=uc(c);},NR=window.NAH_RUESTUNG;
  for(let i=0;i<2;i++){NR.pauldron(put,Sh.S[i][0],Sh.S[i][1]-14,hw*1.28,i?1:-1,e.kit.sh[i]);const D=e.drop[i];if(D&&D.sh){const dt=e.t-D.t,y=D.H[1]+1000*dt*dt;if(y<MH+80)NR.shield(put,[D.H[0]+D.vx*dt,y],e.kit,.34);}}
  if(!e.drop[1]&&!e.noShield){const F=e.fist1;if(F)NR.shield(put,[F[0]+4,F[1]+8],e.kit,.34);}any=1;}
 if(!any)return;const ac=gA.getContext('2d');ac.putImageData(aIm,0,0);mq.drawImage(gA,0,0);}

// ---------------------------------------------------------------- Malen (gemeinsam): Mann auf eigener Ebene, Kopf oder Hinterhand des Stiers davor und dahinter
function manOf(e,S){return S.man||{x:0,y:0,rot:0,sx:1,sy:1};}
// Punkt der Ebene des Manns (Rasterpunkte) → Bild (Rasterpunkte, ohne Kamera)
function toScr(m,P){const dx=(P[0]-PV[0])*m.sx,dy=(P[1]-PV[1])*m.sy,c=Math.cos(m.rot),s=Math.sin(m.rot);return [PV[0]+m.x*RS+dx*c-dy*s,PV[1]+m.y*RS+dx*s+dy*c];}
function paintNah(cv,e){layers();const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,tt=e.t,S=e.state(e),s=e.side,a=tt-IMP,m=manOf(e,S);
 const mq=gM.getContext('2d'),fq=gF.getContext('2d');mq.setTransform(1,0,0,1,0,0);mq.clearRect(0,0,RW,MH);mq.imageSmoothingEnabled=false;fq.setTransform(1,0,0,1,0,0);fq.clearRect(0,0,FW,FH);
 M.faceShot.paint(fq,FW,FH,{g:e.g,team:e.team,mood:S.mood,yaw:S.fyaw??(a<0?.2*s+.3*s*ease(cl(tt/.5)):.5*s),pale:cl((a-.3)/1.4)*(e.kill?.8:.5),blood:e.kill?cl(a/.8):0,hurt:cl(a/.5),sink:S.sink||0,tilt:S.tilt||0,
  zoom:1/(1.12*(1+.07*ease(tt/5))),shake:0,black:true,clear:true},tt);
 try{M.faceShot.records?.().delete(gF);}catch{}
 if(!e.bodyCv){const c=mk(RW,MH),q=c.getContext('2d'),dd=fq.getImageData(0,FH-1,FW,1).data;let l=-1,r=-1;for(let x=0;x<FW;x++)if(dd[x*4+3]>200){if(l<0)l=x;r=x;}
  e.ext=l>=0?[MXF+l,MXF+r]:null;impLegs(q,e,e.ext);manBody(q,e,e.ext,MH);e.bodyCv=c;}
 // GU5: beim Aufschlitzen reißt das Horn den getragenen Gürtel durch (zweites Rumpfbild, einmal gemalt)
 const auf=e.kind==='gut'&&e.kit?.belt?.stueck&&S.rip>.45;if(auf&&!e.bodyAuf){const c=mk(RW,MH),q=c.getContext('2d');e.gurtSchnitt={x:e.A.x*RS};impLegs(q,e,e.ext);manBody(q,e,e.ext,MH);e.gurtSchnitt=null;e.bodyAuf=c;}
 if(ev(e,'mann')){mq.drawImage(auf?e.bodyAuf:e.bodyCv,0,0);mq.drawImage(gF,MXF,MYF);}
 const mark=ev(e,'spuren');if(mark&&!ARMP(e.part))e.marks(mq,e,S);if(ev(e,'arme'))paintArms(mq,e,S.hands||[null,null],S.hk||[0,0]);if(mark&&ARMP(e.part))e.marks(mq,e,S);
 const rq=gR.getContext('2d');rq.setTransform(1,0,0,1,0,0);rq.imageSmoothingEnabled=false;if(e.roh)rq.clearRect(0,0,RW,RH);else{rq.fillStyle='#000';rq.fillRect(0,0,RW,RH);}
 const cam=Math.round(((e.cam||0)-(S.camUp||0)+(e.kind==='swing'?0:.7*cl(m.y,0,70)))*RS)/* die Kamera geht mit, wenn er in die Knie geht oder sich hinsetzt (die Wunde bleibt im Bild) */,shx=e.roh?0:Math.round(rnd(-1,1)*e.shake*.6),shy=e.roh?0:Math.round(rnd(-1,1)*e.shake*.6);rq.translate(shx,shy-cam);e.camR=cam;
 e.behind?.(rq,e,S);
 rq.save();rq.translate(PV[0]+m.x*RS,PV[1]+m.y*RS);rq.rotate(m.rot);rq.scale(m.sx,m.sy);rq.drawImage(gM,-PV[0],-PV[1]);rq.restore();
 e.front?.(rq,e,S);
 const B=BR(rq);if(ev(e,'teilchen'))for(const p of e.parts)B(p.x,p.y,p.s,p.s,p.c||(p.s>1?'#7d150e':'#b8352a'));
 rq.setTransform(1,0,0,1,0,0);if(e.roh){e.raster=gR;return;}
 const sc=Math.max(W/RW,H/RH),dx=Math.round((W-RW*sc)/2),dy=Math.round((H-RH*sc)/2);ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
 ctx.drawImage(gR,0,0,RW,RH,dx,dy,Math.round(RW*sc),Math.round(RH*sc));if(a>0)vign(ctx,W,H,e.kill?.45:.3);finish(ctx,W,H,e,a-.3);}
// Teilchen (Einheiten), wie in stier-shots.js
function parts(e,dt){for(let i=e.parts.length-1;i>=0;i--){const p=e.parts[i];p.vy+=(p.dust?20:170)*dt;if(p.dust)p.vx*=1-2*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0||p.y>FH+40||p.x<-4||p.x>FW+4)e.parts.splice(i,1);}
 e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);}
// Wunde je Stelle auf der Ebene des Manns (Einheiten): Loch mit Blutbahn; Leder reißt; Metall: Delle und Kratzer (hält)
function punct(o,e,A,k,run,ok){const B=BR(o),ar=e.wArm;
 if(ar&&!ok){if(ar.mat==='metal'){B(A.x-6,A.y-2,12*k,3,'#3c4144');B(A.x-5,A.y-2,10*k,.5,'#e8eef0');}else B(A.x-5,A.y-2,10*k,3,'#2c1d12');return;}
 if(ar){const lip=ar.mat==='metal'?'#d5dde0':'#c9a878';B(A.x-4,A.y-3,8*k,6,ar.mat==='metal'?'#2a2e30':'#1c120b');for(let i=0;i<6;i++){const an=i/6*6.28,r=4+hsh(e.seed+i)*2;B(A.x+Math.cos(an)*r,A.y+Math.sin(an)*r*.8,1,1,lip);}}
 B(A.x-2.5,A.y-2.5,5*k,5,'#5a0e0a');B(A.x-1.5,A.y-1.5,3*k,3,'#2a0605');
 for(let i=0;i<3;i++){const x=A.x-2+i*2+hsh(e.seed+i)*1.5,l=(5+hsh(e.seed+i*3)*14)*run;B(x,A.y+2,1,l,i%2?'#7d150e':'#a3231d');}}
// Hände an die Stelle (Rasterpunkte der Ebene des Manns): beide (je eine links und rechts der Wunde) oder nur die Hand der Gegenseite
function holdAt(e,A,both,spread=9){const x=A.x*RS,y=A.y*RS,s=e.side;
 if(ARMP(e.part)){const other=e.part==='lua'?0:1,h=[null,null];h[other]=[x+(other?-1:1)*4,y+6];return h;}
 if(both)return [[x-spread,y+5],[x+spread,y+5]];const h=[null,null],i=s>0?1:0;h[i]=[x+(i?3:-3),y+4];return h;}

// ---------------------------------------------------------------- Kopf vor und hinter dem Mann (Hornstoß, Bauch aufschlitzen): wie beim Aufspießen
function headInit(e){const N=N_();if(!N||N.off)return;try{e.opts=impOpts(e.D,e.lead,false,e.hb);e.H=hornLine(e.D,e.lead,e.hb);N.prewarm(e.D,e.opts);e.spr=[];e.spr[0]=N.sprite(e.D,e.opts[0]);}catch{e.opts=null;}}
// Punkt des Horns in Tiefe d sitzt auf P (Einheiten, Bild ohne Kamera)
function headPlace(e,S){const Sp=impSprite(e,S.pi);if(!Sp)return null;const anc=Sp.at(...hornBack(e.H,S.d)),hX=Math.round(S.P[0]*RS-anc[0]),hY=Math.round(S.P[1]*RS-anc[1]);
 const tp=Sp.at(...e.H.pts[e.H.pts.length-1]);e.tipU=[(hX+tp[0])/RS,(hY+tp[1])/RS];e.anchorU=[(hX+anc[0])/RS,(hY+anc[1])/RS];const ns=Sp.nos;if(ns)e.nosU=[(hX+ns[0])/RS,(hY+ns[1])/RS];
 const bw=Sp.at(4,-5.6,0);e.browU=[(hX+bw[0])/RS,(hY+bw[1])/RS];return {Sp,hX,hY,hc:impHead(e,Sp,S.d,e.t>IMP+.05)};}
function headBehind(rq,e,S){const h=e._h=headPlace(e,S);if(h&&ev(e,'stierkopf-fern'))rq.drawImage(h.Sp.far,h.hX,h.hY);}
function headFront(rq,e,S){const h=e._h;if(h&&ev(e,'stierkopf'))rq.drawImage(h.hc,h.hX,h.hY);}
// Wunde (Einheiten der Ebene des Manns) → Bild (Einheiten)
const woundScr=(e,m,P)=>{const q=toScr(m,[P[0]*RS,P[1]*RS]);return [q[0]/RS,q[1]/RS];};

// ---------------------------------------------------------------- Hornstoß von unten (kind:'hook')
// Ablauf (Sekunden): bis 0,75 kommt das Horn von unten (Kopf ganz tief, Bildneigung 1,05), Treffer, 0,1 s dringt die Spitze ein und der Nacken reißt hoch (der Mann
// wird auf die Zehen gehoben), 0,14 s oben, 0,12 s heraus, dann sinkt der Kopf weg; der Mann klappt zusammen, hält die Stelle und taumelt zurück (tödlich: sackt weg).
const HK={in:.55,pen:.1,up:.14,out:.12,len:2.9};T.HOOK=HK;
function hookMake(o){const e=base(o,'hook');e.dep=0;headInit(e);if(e.H)e.dep=Math.min(e.H.L*.3,4.5)*(e.ok?1:.25);e.A.x+=e.side*4;e.len=HK.len;
 const name=e.g?.name||'Someone',nm=NAH_EN[e.part];
 e.title=e.kill?'Hooked and finished':!e.ok?'The armour turns it':'Hooked from below';
 e.line1=e.beast.name+' drives its '+hornEN(e)+' up into '+name+"'s "+nm+':';
 e.line3=e.kill?'one short stab upward. He folds round it and stays folded.':!e.ok?'the point skids off the plate. The bruise will be magnificent.':
  nm==='belly'?'up and in, the short way. He holds the place, which is all he can hold.':nm==='thigh'?'the horn finds the thigh. The thigh finds out about the horn.':'up under the ribs and out again before he has noticed.';
 Object.assign(e,{state:hookState,marks:hookMarks,behind:headBehind,front:headFront});return e;}
function hookState(e){const t=e.t,a=t-IMP,A=e.A,s=e.side,t2=IMP+HK.pen,t3=t2+HK.up,t4=t3+HK.out;
 const m={x:0,y:0,rot:0,sx:1,sy:1};let mood='terror',sink=0,tilt=0,d=0,pi=0,P,hands=[null,null],hk=[0,0];
 if(a<0)sink=-2*ease(cl((t-.2)/.4))+3*ease(cl((t-.5)/.25));
 else{const up=ease(cl(a/(HK.pen+HK.up))),down=ease(cl((t-t4)/.5));m.y=-10*up*(1-down);m.rot=-s*.06*up;mood='shock';sink=4*up;
  const back=ease(cl((t-t4-.1)/.9));m.x=-s*12*back;m.sx=m.sy=1-.05*back;m.sy*=1-.05*down;m.y+=3*down;sink+=3*down;tilt=-s*.08*down;if(t>t4+.3)mood=e.kill?'out':'pain';
  if(e.kill){const sl=ease(cl((t-t4-.5)/.9));m.y+=60*sl*sl;m.rot+=-s*.25*sl;}
  const hh=holdAt(e,A,e.part==='belly'||e.part==='chest'),kk=ease(cl((t-t4)/.3))*(e.kill?1-ease(cl((t-t4-.9)/.4)):1);hands=hh;hk=[hh[0]?kk:0,hh[1]?kk:0];}
 // Bahn: von unten zur Seite des Stiers, leicht gebogen; im Körper sitzt der Punkt des Horns in Tiefe d auf der Wunde; heraus nach oben, dann sinkt der Kopf weg
 if(t<IMP){const k=cl((t-(IMP-HK.in))/HK.in),kx=ease(k);P=[A.x+s*(1-kx)*16,A.y+(1-k)*(1-k)*44];}
 else{const W=woundScr(e,m,[A.x,A.y]);
  if(t<t2){const k=ease(cl(a/HK.pen));d=e.dep*k;pi=1.2*k;P=W;}
  else if(t<t3){d=e.dep;pi=1.2+1.6*ease(cl((t-t2)/HK.up));P=W;}
  else if(t<t4){const k=ease(cl((t-t3)/HK.out));d=e.dep*(1-k);pi=2.8;P=W;}// heraus: das Horn gleitet längs seiner Achse aus der Wunde
  else{const k=ease(cl((t-t4)/.9)),W4=woundScr(e,hookState({...e,t:t4-1e-4}).man,[A.x,A.y]);pi=2.8-2*k;P=[W4[0]+s*22*k,W4[1]+30*k];}}
 return {a,man:m,mood,sink,tilt,d,pi,P,hands,hk};}
function hookMarks(o,e,S){if(e.t<IMP)return;punct(o,e,e.A,ease(cl((e.t-IMP)/.1)),cl((e.t-IMP)/1.6),e.ok);}
function hookStep(e,dt){e.t+=dt;const S=e.state(e),A=e.A,s=e.side;
 if(once(e,'imp',IMP)){e.shake=5;e.flash=.25;if(e.wArm&&!e.ok){for(let i=0;i<8;i++)blood(e,A.x,A.y,1,80,rnd(-3,-.2),1,i%2?'#fff4c0':'#ffd36a',.35);}else blood(e,A.x,A.y,e.wArm?5:8,60,-Math.PI/2+s*.5,1);blood(e,MOUTH.x,MOUTH.y,5,50,-2.2,1.2,'#d9d2c4',.5);}
 if(once(e,'out',IMP+HK.pen+HK.up+HK.out)&&e.tipU&&e.ok)blood(e,e.tipU[0],e.tipU[1],8,70,-1.6,1.2);
 if(e.t>IMP+.3&&e.ok&&Math.random()<dt*6){const W=woundScr(e,S.man,[A.x,A.y]);e.parts.push({x:W[0]+rnd(-1.5,1.5),y:W[1]+2,vx:rnd(-4,4),vy:rnd(5,20),life:rnd(.4,.9),s:1});}
 e.bloodHands=e.ok?cl((e.t-IMP-.4)/.8)*.7:0;parts(e,dt);return e.t<e.len;}

// ---------------------------------------------------------------- Bauch aufschlitzen (kind:'gut')
// Echtes Tier: das Horn hakt unten in den Bauch und der Nacken reißt es hoch, bis unter den Rippenbogen; die Bauchdecke klafft, der Mann greift mit beiden Händen danach.
// Enden wie in der Arena (gutOutcome): fight hält sie mit einer Hand zu und bleibt stehen, drag geht in die Knie und hält sie zu, lie (oder tödlich) sackt nach vorn weg.
const GT={in:.55,pen:.09,rip:.24,out:.1,len:3.6,lo:7,hi:-12};T.GUT=GT;
function gutMake(o){const e=base(o,'gut');e.dep=0;headInit(e);if(e.H)e.dep=Math.min(e.H.L*.28,4);e.A.x+=e.side*3;e.len=GT.len;e.ok=true;
 const name=e.g?.name||'Someone',lie=e.kill||e.out==='lie';
 e.title=e.kill?'Opened up':'Belly torn open';e.line1=e.beast.name+' hooks its '+hornEN(e)+' under '+name+"'s ribs and rips upward:";
 e.line3=lie?'he tries to hold it all in. There is more of it than he has hands.':e.out==='fight'?'he holds himself together. Literally. With one hand.':'he holds it shut with both hands and goes down on his knees to think about it.';
 Object.assign(e,{state:gutState,marks:gutMarks,behind:headBehind,front:headFront});return e;}
function gutState(e){const t=e.t,a=t-IMP,A=e.A,s=e.side,t2=IMP+GT.pen,t3=t2+GT.rip,t4=t3+GT.out,lie=e.kill||e.out==='lie';
 const m={x:0,y:0,rot:0,sx:1,sy:1};let mood='terror',sink=0,tilt=0,d=0,pi=0,P,hands=[null,null],hk=[0,0];
 const E0=[A.x,A.y+GT.lo],E1=[A.x+s*1,A.y+GT.hi];
 if(a<0)sink=-2*ease(cl((t-.2)/.4))+3*ease(cl((t-.5)/.25));
 else{const up=ease(cl((t-t2)/GT.rip)),rel=ease(cl((t-t4)/.4));m.y=-8*up*(1-rel);m.rot=-s*.05*up*(1-rel);mood='shock';sink=4*up;
  // zusammenklappen: Kopf sinkt, Oberkörper kürzer; Enden
  const fold=ease(cl((t-t4)/.45));m.sy=1-.08*fold;sink+=8*fold;tilt=-s*.06*fold;if(t>t4+.4)mood=e.kill?'out':'pain';
  const kn=ease(cl((t-t4-.8)/.6));
  if(e.out==='drag'&&!e.kill){m.y+=30*kn;m.sx=m.sy=m.sy*(1-.02*kn);}
  else if(lie){m.y+=30*kn;const fw=ease(cl((t-t4-1.5)/.8));m.y+=70*fw*fw;m.sy*=1-.25*fw;m.rot+=-s*.1*fw;}
  else{const st=ease(cl((t-t4-1.2)/.6));m.sy=1-.08*fold+.04*st;sink-=3*st;}
  const hh=holdAt(e,{x:A.x,y:A.y+(GT.lo+GT.hi)/2},true,17),kk=ease(cl((t-t4+.05)/.3)),one=e.out==='fight'&&!e.kill?ease(cl((t-t4-1.3)/.4)):0;
  hands=hh;hk=[kk,kk];if(one){hk[s>0?0:1]=kk*(1-one);}}
 if(t<IMP){const k=cl((t-(IMP-GT.in))/GT.in),kx=ease(k);P=[E0[0]+s*(1-kx)*16,E0[1]+(1-k)*(1-k)*44];}
 else{const mm={...m};
  if(t<t2){const k=ease(cl(a/GT.pen));d=e.dep*k;pi=.4*k;P=woundScr(e,mm,E0);}
  else if(t<t3){const k=ease(cl((t-t2)/GT.rip));d=e.dep;pi=.4+1.8*k;P=woundScr(e,mm,[lerp(E0[0],E1[0],k),lerp(E0[1],E1[1],k)]);}
  else if(t<t4){const k=ease(cl((t-t3)/GT.out));d=e.dep*(1-k);pi=2.2+.3*k;P=woundScr(e,mm,E1);}
  else{const k=ease(cl((t-t4)/.55)),W4=woundScr(e,gutState({...e,t:t4-1e-4}).man,E1);pi=2.5-1.6*k;P=[W4[0]+s*40*k,W4[1]+40*k];}}
 return {a,man:m,mood,sink,tilt,d,pi,P,hands,hk,rip:t<t2?0:ease(cl((t-t2)/GT.rip)),gape:ease(cl((t-t4)/.7))};}
function gutMarks(o,e,S){if(e.t<IMP)return;const B=BR(o),A=e.A,s=e.side,k=S.rip,g=S.gape,x0=A.x,y0=A.y+GT.lo,x1=A.x+s*1,y1=A.y+GT.hi,ar=e.armor,run=cl((e.t-IMP)/2);
 const n=Math.max(1,Math.round((y0-y1)*k));
 // Rüstung reißt um den Schnitt
 if(ar){const lip=ar.mat==='metal'?'#d5dde0':'#c9a878';for(let i=0;i<=n;i++){const y=y0-i,x=lerp(x0,x1,i/(y0-y1));B(x-4-g,y,1,1,lip);B(x+3+g,y,1,1,lip);}}
 for(let i=0;i<=n;i++){const y=y0-i,u=i/(y0-y1),x=lerp(x0,x1,u),w=1+(2.2+hsh(e.seed+i)*.8)*g*Math.sin(Math.PI*cl(u*1.05+.02));
  B(x-w-1,y,1,1,'#8d2219');B(x+w,y,1,1,'#8d2219');B(x-w,y,2*w,1,'#2a0605');
  if(g>.5&&w>2&&e.out!=='fight'&&(e.kill||e.out==='lie'||u>.3&&u<.7))B(x-w*.55,y,w*1.1*(.6+.4*hsh(e.seed+i*2)),1,(i>>1)%2?'#c98a80':'#a5605a');}
 for(let i=0;i<4;i++){const x=x0-3+i*2+hsh(e.seed+i)*1.5,l=(6+hsh(e.seed+i*3)*20)*run;B(x,y0+1,1,l,i%2?'#7d150e':'#a3231d');}}
function gutStep(e,dt){e.t+=dt;const S=e.state(e),A=e.A,s=e.side;
 if(once(e,'imp',IMP)){e.shake=5;e.flash=.25;blood(e,A.x,A.y+GT.lo,9,60,-Math.PI/2+s*.5,1);blood(e,MOUTH.x,MOUTH.y,5,50,-2.2,1.2,'#d9d2c4',.5);}
 if(once(e,'rip',IMP+GT.pen+GT.rip*.5)){e.shake=7;blood(e,A.x+s*2,A.y-2,14,95,-Math.PI/2+s*.6,1.1);}
 if(once(e,'out',IMP+GT.pen+GT.rip+GT.out)&&e.tipU)blood(e,e.tipU[0],e.tipU[1],10,80,-1.6,1.2);
 if(e.t>IMP+.3&&Math.random()<dt*14){const W=woundScr(e,S.man,[A.x+rnd(-2,2),A.y+GT.lo]);e.parts.push({x:W[0],y:W[1]+1,vx:rnd(-4,4),vy:rnd(5,22),life:rnd(.4,.9),s:Math.random()<.3?2:1});}
 e.bloodHands=cl((e.t-IMP-.35)/.6);parts(e,dt);return e.t<e.len;}

// ---------------------------------------------------------------- Hornschwenk (kind:'swing')
// Der Stier steht neben dem Mann. Kopf halb tief (Neigung 0,75); er holt zur Gegenseite aus (dreht den Kopf zum Betrachter, Drehung 1,3) und schwenkt ihn seitlich gegen
// den Mann (Drehung 0,2 im Augenblick des Treffers, Nachschwingen bis 0,08): echte Ansichten des räumlichen Kopfs in 16 Stellungen, gedreht um das Genick. Das nahe Horn fährt über die Stelle.
// Der Mann wird herumgewirbelt (Gesicht dreht weg, Körper wird schmal und kippt), fängt sich und hält die Stelle, oder fällt aus dem Bild.
const SW={yaw:[1.3,1.18,1.07,.97,.88,.79,.71,.63,.55,.47,.4,.33,.26,.2,.14,.08],hit:13,pitch:.75,pv:[-2.5,-3.5,0],len:2.7,len2:1.8};T.SWING=SW;
const swOpts=(D,s,hb)=>{const N=N_();return SW.yaw.map(y=>({pc:N.pcOf(D,PXCM),pitch:SW.pitch,yaw:s>0?y:Math.PI-y,white:1,hornBr:hb||null}));};
T.swingHeadOpts=(b,s=1)=>swOpts(b.stier,s,b.fig?.hornBr||b.hornBr||null);
// Stellung (Nummer, Zwischenwerte) über die Zeit: hinsehen, ausholen, schwenken, nachschwingen, zurück
function swFi(t){const H=SW.hit;if(t<.2)return 9;if(t<.46)return lerp(9,0,ease((t-.2)/.26));if(t<IMP)return H*((t-.46)/.29)**1.1;if(t<.88)return lerp(H,SW.yaw.length-1,ease((t-IMP)/.13));return lerp(SW.yaw.length-1,8,ease((t-.88)/.6));}
function swingMake(o){const e=base(o,'swing'),s=e.side;e.lead=s>0?'r':'l';e.len=e.fall||e.kill?SW.len2:SW.len;e.trail=[];
 // Kamera tiefer, damit der halb gesenkte Kopf des Stiers neben der Stelle im Bild ist (beim Oberschenkel ist das Gesicht des Manns dann oben angeschnitten)
 e.cam=/t$/.test(e.part)?30:e.part==='belly'?8:0;
 const N=N_();if(N&&!N.off){try{e.opts=swOpts(e.D,s,e.hb);e.H=hornLine(e.D,e.lead,e.hb);e.spr=[];// alle Stellungen nötig, sonst springt der Schwenk: im Kampf sind sie vorgemalt (kostet dann nichts), in der Galerie werden fehlende hier gemalt
  e.opts.forEach((q,i)=>{e.spr[i]=N.sprite(e.D,q);});
  // Genick so stellen, dass die Spitze des nahen Horns in der Stellung des Treffers auf der Stelle sitzt
  const Sp=e.spr[SW.hit],tp=Sp.at(...e.H.pts[e.H.pts.length-1]),pv=Sp.at(...SW.pv);e.Q=[e.A.x*RS-(tp[0]-pv[0]),e.A.y*RS-(tp[1]-pv[1])];e.dep=1.2;}catch{e.opts=null;}}
 const name=e.g?.name||'Someone',nm=NAH_EN[e.part];
 e.title=e.kill?'Swept away':e.fall?'Swept off his feet':'Spun round';e.line1=e.beast.name+' swings its head round and rakes '+name+' across the '+nm+' with its '+hornEN(e)+':';
 e.line3=e.kill?'one flick of the head. That was the last thing he turned round for.':!e.ok?'the horn rings off the armour. He spins anyway; physics is not impressed.':e.fall?'one sideways flick of the head. He goes round once and down once.':'he turns half a circle and finds his feet again. Mostly the same ones.';
 Object.assign(e,{state:swingState,marks:swingMarks,behind:swBehind,front:swFront});return e;}
function swingState(e){const t=e.t,a=t-IMP,s=e.side,m={x:0,y:0,rot:0,sx:1,sy:1};let mood='terror',sink=0,fyaw=null,hands=[null,null],hk=[0,0];
 if(a<0){sink=-2*ease(cl((t-.3)/.3))+2*ease(cl((t-.55)/.2));fyaw=s*.35*ease(cl(t/.4));}
 else{const tw=ease(cl(a/.22));mood='shock';fyaw=s*.35-s*1.25*tw;m.sx=1-.38*tw;m.x=-s*16*tw;m.rot=-s*.12*tw;sink=3*tw;
  if(e.fall||e.kill){const f=cl((a-.15)/.75),ff=ease(f);m.x-=s*35*ff;m.y+=95*f*f;m.rot-=s*.8*ff;if(a>.6)mood=e.kill?'out':'pain';}
  else{const back=ease(cl((a-.45)/.8));fyaw=lerp(fyaw,s*.4,back);m.sx=lerp(m.sx,.97,back);m.x=lerp(m.x,-s*20,back);m.rot=lerp(m.rot,-s*.05,back);sink=lerp(sink,6,back);if(a>.4)mood='pain';
   const hh=holdAt(e,e.A,false),kk=ease(cl((a-.9)/.35));hands=hh;hk=[hh[0]?kk:0,hh[1]?kk:0];}
  // die Arme fliegen beim Herumwirbeln mit
  const fl=Math.sin(Math.PI*cl(a/.6));if(fl>0&&!hk[0]&&!hk[1]){const Sh=shoulders(e);hands=[[Sh.S[0][0]-s*40,Sh.S[0][1]+60],[Sh.S[1][0]-s*40,Sh.S[1][1]+60]];hk=[fl*.8,fl*.8];}}
 // Genick: geht beim Ausholen etwas zurück, beim Schwenken vor, danach zurück
 const q=t<.2?[s*10,6]:t<.5?[lerp(s*10,s*16,ease((t-.2)/.3)),lerp(6,3,ease((t-.2)/.3))]:t<IMP?[lerp(s*16,0,ease((t-.5)/.25)),lerp(3,0,ease((t-.5)/.25))]:[lerp(0,s*12,ease(cl(a/1))),lerp(0,10,ease(cl(a/1)))];
 return {a,man:m,mood,sink,fyaw,hands,hk,fi:swFi(t),q,d:0};}
function swPlace(e,S){if(!e.opts)return null;const Sp=impSprite(e,S.fi);if(!Sp)return null;const pv=Sp.at(...SW.pv),hX=Math.round(e.Q[0]+S.q[0]-pv[0]),hY=Math.round(e.Q[1]+S.q[1]-pv[1]),tp=Sp.at(...e.H.pts[e.H.pts.length-1]);
 e.tipU=[(hX+tp[0])/RS,(hY+tp[1])/RS];const ns=Sp.nos;if(ns)e.nosU=[(hX+ns[0])/RS,(hY+ns[1])/RS];return {Sp,hX,hY,hc:e.t>IMP&&e.ok?impHead(e,Sp,0,true):Sp.cv};}
function swBehind(rq,e,S){const h=e._h=swPlace(e,S);if(h&&ev(e,'stierkopf-fern'))rq.drawImage(h.Sp.far,h.hX,h.hY);}
function swFront(rq,e,S){const h=e._h;if(!h)return;
 // Wischspur der Spitze beim Schwenken (helle Punkte, verblassen)
 const p=rq;if(ev(e,'teilchen'))for(let i=1;i<e.trail.length;i++){const A=e.trail[i-1],B2=e.trail[i],n=Math.ceil(Math.hypot(B2[0]-A[0],B2[1]-A[1])*RS/2),al=.15+.35*i/e.trail.length;p.fillStyle=`rgba(236,226,200,${al.toFixed(2)})`;
  for(let k=0;k<n;k++){const u=k/n;p.fillRect(Math.round((A[0]+(B2[0]-A[0])*u)*RS),Math.round((A[1]+(B2[1]-A[1])*u)*RS),2,2);}}
 if(ev(e,'stierkopf'))rq.drawImage(h.hc,h.hX,h.hY);}
function swingMarks(o,e,S){if(e.t<IMP)return;const B=BR(o),A=e.A,s=e.side,k=ease(cl((e.t-IMP)/.06)),run=cl((e.t-IMP)/1.6),len=13;
 if(!e.ok){const c=e.wArm?.mat==='metal'?'#e8eef0':'#2c1d12';for(let i=0;i<len*k;i++)B(A.x+s*(len/2)-s*i,A.y-1+i*.12,1,.5+(i%3?0:.5),c);return;}
 for(let i=0;i<len*k;i++){const x=A.x+s*(len/2)-s*i,y=A.y-1+i*.15,w=Math.sin(Math.PI*i/len);B(x,y-.5*w,1,1+w,'#5a0e0a');B(x,y-1-.5*w,1,.5,'#a3231d');if(i%3===1)B(x,y+1,1,(3+hsh(e.seed+i)*9)*run,i%2?'#7d150e':'#a3231d');}}
function swingStep(e,dt){e.t+=dt;const S=e.state(e),A=e.A,s=e.side;
 if(e.t>.5&&e.t<.86&&e.tipU){e.trail.push([...e.tipU]);if(e.trail.length>5)e.trail.shift();}else if(e.trail.length)e.trail.shift();
 if(once(e,'imp',IMP)){e.shake=5;e.flash=.22;if(e.ok)blood(e,A.x,A.y,8,75,s>0?Math.PI+.3:-.3,1);else for(let i=0;i<8;i++)blood(e,A.x,A.y,1,90,rnd(-3,-.2),1,i%2?'#fff4c0':'#ffd36a',.35);blood(e,MOUTH.x,MOUTH.y,4,45,-2.2,1.2,'#d9d2c4',.5);}
 if(S.a>.4&&Math.random()<dt*4&&e.nosU)for(let i=0;i<2;i++)e.parts.push({x:e.nosU[0],y:e.nosU[1],vx:-s*rnd(8,30),vy:rnd(5,25),life:rnd(.3,.6),s:1,c:'#cfc6b4',dust:1});
 e.bloodHands=e.ok?cl((e.t-IMP-1)/.6)*.6:0;parts(e,dt);return e.t<e.len;}

// ---------------------------------------------------------------- Ausschlagen (kind:'kick')
// Der Mann steht hinter dem Stier. Die Hinterhand aus dem Arena-Zeichner (STIER.draw im Maßstab des Bilds, 2,05 Rasterpunkte je cm), Hinterteil zum Mann: das Gewicht geht
// nach vorn, das Bein zieht an (kick −0,3), dann schnellt der Huf nach hinten (kick 1 im Augenblick des Treffers, wie in der Arena), danach zieht er es zurück.
// Getroffen: zurückgeworfen und hingesetzt (kickFall) oder zusammengeklappt, hält die Stelle (kickHold); Abdruck der zwei Klauen an der Stelle.
const KK={len:2.7,len2:2.4,hoof:[-6.5,2],sc:.72};// sc: Hinterhand etwas weiter hinten (kleiner), damit Kruppe, Schwanz und Bein lesbar sindT.KICK=KK;
function kickVal(t){if(t<.3)return 0;if(t<.6)return -.3*ease((t-.3)/.3);if(t<IMP)return lerp(-.3,1,((t-.6)/.15)**1.4);if(t<.85)return 1;return 1-ease(cl((t-.85)/.45));}
function kickMake(o){const e=base(o,'kick'),s=e.side;e.len=e.fall?KK.len2:KK.len;e.A.x+=s*14;// der Huf trifft die Seite des Manns
 try{const f=C.actor(e.D,'stand');f.SH=e.bull?.fig?.SH;C.step(f,0,0);f.kickLeg=o.leg??e.bull?.kickLeg??2;f.kick=1;const R=C.rig(f,0),l=R.legs[f.kickLeg];e.fig=f;e.k=PXCM*C.CM*KK.sc;
  e.O=[e.A.x*RS-s*(l.fx+KK.hoof[0])*e.k,e.A.y*RS-(l.fy+KK.hoof[1])*e.k];}catch{e.fig=null;}
 const name=e.g?.name||'Someone',nm=NAH_EN[e.part];
 e.title=e.kill?'Kicked to death':e.fall?'Kicked flat':'Kicked';e.line1=e.beast.name+' lashes out backwards and plants a hind hoof in '+name+"'s "+nm+':';
 e.line3=e.kill?'half a ton, one hoof, no second opinion.':!e.ok?'the hoof rings on the armour. It is a very loud way of being lucky.':e.fall?'he sits down three paces away and wonders who moved the arena.':'half a ton behind one hoof. He folds round the place and holds it.';
 Object.assign(e,{state:kickState,marks:kickMarks,front:kickFront});return e;}
function kickState(e){const t=e.t,a=t-IMP,s=e.side,m={x:0,y:0,rot:0,sx:1,sy:1};let mood='terror',sink=0,tilt=0,hands=[null,null],hk=[0,0],fyaw=null;
 if(a<0){sink=-1.5*ease(cl((t-.5)/.2));fyaw=s*.3*ease(cl(t/.5));}
 else{mood='shock';const hit=ease(cl(a/.12));sink=6*hit;m.sy=1-.06*hit;
  if(e.fall||e.kill){const f=cl(a/.7),ff=ease(f);m.x=-s*42*ff;m.y=-6*Math.sin(Math.PI*Math.min(1,f*1.3))+44*ff*ff;m.rot=-s*.18*ff;m.sx=m.sy=m.sy*(1-.14*ff);if(a>.6)mood=e.kill?'out':'pain';}
  else{const back=ease(cl(a/.6));m.x=-s*14*back;m.sx=m.sy=1-.04*back;m.sy*=1-.05*hit;tilt=-s*.06*back;if(a>.35)mood='pain';}
  if(!e.kill){const hh=holdAt(e,e.A,e.part==='belly'||e.part==='chest'),kk=ease(cl((a-(e.fall?.8:.25))/.35));hands=hh;hk=[hh[0]?kk:0,hh[1]?kk:0];}}
 return {a,man:m,mood,sink,tilt,fyaw,hands,hk,kick:kickVal(t)};}
let gB=null,gBi=null;
// Licht auf einem flach gemalten Rind (eigene Ebene q, Wd × HB): Streiflicht oben und links, Schatten unten und rechts, in Stufen mit Raster
function relief(q,Wd,HB){const im=q.getImageData(0,0,Wd,HB),D=im.data,N=Wd*HB,A=new Uint8Array(N),d2=2*Wd+2,d4=2*d2,d6=3*d2;let y0=HB,y1=0;
 for(let i=0,j=3;i<N;i++,j+=4)if(D[j]>100){A[i]=1;const y=(i/Wd)|0;if(y<y0)y0=y;y1=y;}
 for(let y=Math.max(1,y0);y<=Math.min(HB-2,y1);y++)for(let x=1,i=y*Wd+1;x<Wd-1;x++,i++){if(!A[i])continue;let k;
  if(!A[i-1]||!A[i-Wd])k=1.75;else if(!A[i+1]||!A[i+Wd])k=.5;// Kante: oben und links Streiflicht, unten und rechts dunkel
  else{const lit=(A[i-d2]?0:1)+(A[i-d4]?0:1)+(A[i-d6]?0:1);let dk=0;if(x+2<Wd&&y+2<HB&&!A[i+d2])dk++;if(x+4<Wd&&y+4<HB&&!A[i+d4])dk++;if(x+6<Wd&&y+6<HB&&!A[i+d6])dk++;k=1+(lit*.13-dk*.11)+((BY[(y&3)*4+(x&3)]+.5)/16-.5)*.08;}
  const j=i*4;D[j]*=k;D[j+1]*=k;D[j+2]*=k;}/* Uint8Clamped begrenzt selbst auf 255 */
 q.putImageData(im,0,0);}
function kickFront(rq,e){if(!e.fig||!ev(e,'hinterhand'))return;const f=e.fig,s=e.side,t=e.t;f.kick=kickVal(t);
 // nach dem Treffer setzt das Rind das Bein ab und geht einen Schritt weg
 const away=t>.95?s*18*ease(cl((t-.95)/1.2)):0;
 // eigene Ebene: der Arena-Zeichner malt flach; im Maßstab der Nahaufnahme bekommt die Hinterhand Licht von links oben in Stufen mit Raster und eine dunkle Kante
 if(!gB){gB=mk(RW,RH+200);}const q=gB.getContext('2d'),HB=gB.height;q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,RW,HB);const cam=Math.round((e.cam||0)*RS);
 try{C.draw(q,f,Math.round(e.O[0]+away),Math.round(e.O[1]-cam+60),e.k,s,{time:t,noShadow:true,px:1/e.k});}catch{}
 relief(q,RW,HB);rq.drawImage(gB,0,cam-60);}
function kickMarks(o,e,S){if(e.t<IMP)return;const B=BR(o),A=e.A,s=e.side,k=ease(cl((e.t-IMP)/.08)),ar=e.wArm;
 if(ar||!e.ok){const c=ar?.mat==='metal'?'#2a2e30':'#1c120b';B(A.x-4,A.y-3,8*k,6,c);if(ar?.mat==='metal'){B(A.x-3,A.y-3,6*k,1,'#e8eef0');}return;}
 // zwei Klauen: zwei Halbmonde nebeneinander, rot, später blau
 const bl=cl((e.t-IMP-.6)/1.5),c1=bl>.5?'#5b2a4a':'#a3231d',c2=bl>.5?'#3c1830':'#7d150e';
 for(const dx of [-2.2,1.2])for(let i=0;i<7;i++){const an=-1.2+i*.4,x=A.x+dx+Math.cos(an)*2*s*.6,y=A.y+Math.sin(an)*3;B(x,y,1*k,1,i%2?c1:c2);}
 B(A.x-5,A.y-4,10,8,'rgba(150,40,40,'+(.25*k).toFixed(2)+')');}
function kickStep(e,dt){e.t+=dt;const A=e.A,s=e.side;
 if(once(e,'imp',IMP)){e.shake=8;e.flash=.3;blood(e,MOUTH.x,MOUTH.y,7,60,-2.2,1.2,'#d9d2c4',.6);if(!e.ok||e.wArm)for(let i=0;i<8;i++)blood(e,A.x,A.y,1,90,rnd(-3,-.2),1,i%2?'#fff4c0':'#ffd36a',.35);
  for(let i=0;i<6;i++)e.parts.push({x:A.x+s*4,y:A.y+rnd(-3,3),vx:s*rnd(10,40),vy:rnd(-20,10),life:rnd(.3,.7),s:1,c:'#b38c54',dust:1});if(e.kill)blood(e,MOUTH.x,MOUTH.y,10,70,-1.9,1.1);}
 e.bloodHands=0;parts(e,dt);return e.t<e.len;}

// ST7e2: bewegliche Arme, Glieder und Licht für das Zerstampfen (dist/stier-shots-stampf.js); buf() ist der gemeinsame Malpuffer RW × MH in der Ebene des Manns
T.STIER_LIB2={MH,limb,fist,ik,shoulders,tone,paintArms,relief,uc,mk,buf:()=>{layers();return {aU,aIm,gA};}};
// ---------------------------------------------------------------- Anmelden
const STEP={hook:hookStep,gut:gutStep,swing:swingStep,kick:kickStep},MAKE={hook:hookMake,gut:gutMake,swing:swingMake,kick:kickMake};
for(const k of Object.keys(MAKE))T.stierKind(k,{make:MAKE[k],step:STEP[k],paint:paintNah});
// Für Tests: Stelle (Einheiten, Bild ohne Kamera), Spitze des Horns bzw. Huf, Mann, Zustand
T.nahProbe=function(e){const S=e.state(e),m=S.man||{x:0,y:0,rot:0,sx:1,sy:1},W=woundScr(e,m,[e.A.x,e.A.y+(e.kind==='gut'?GT.lo:0)]);let tip=e.tipU?{x:e.tipU[0],y:e.tipU[1]}:null,anchor=e.anchorU?{x:e.anchorU[0],y:e.anchorU[1]}:null;
 if(e.kind==='kick'&&e.fig){try{const f=e.fig;f.kick=kickVal(e.t);const R=C.rig(f,e.t),l=R.legs[f.kickLeg],away=e.t>.95?e.side*18*ease(cl((e.t-.95)/1.2)):0;tip={x:(e.O[0]+away+e.side*(l.fx+KK.hoof[0])*e.k)/RS,y:(e.O[1]+(l.fy+KK.hoof[1])*e.k)/RS};}catch{}}
 return {a:S.a,at:{...e.A},W:{x:W[0],y:W[1]},tip,anchor,d:S.d||0,man:{...m},len:e.len,side:e.side,hk:S.hk};};
// Köpfe für den Hornschwenk in Leerlaufpausen vormalen (der Hornstoß und das Aufschlitzen benutzen die vorgemalten Köpfe des Aufspießens)
setInterval(()=>{const N=N_();if(!N||N.off||T.stampOff)return;const bt=M.s?.battle;if(!bt?.actors)return;for(const a of bt.actors)if(a.stier){const L2=T.impHeadOpts?.(a)||[];if(L2.some(o=>!N.ready(a.stier,o)))continue;
 for(const s of [1,-1]){const L3=T.swingHeadOpts(a,s);if(L3.some(o=>!N.ready(a.stier,o))){N.prewarm(a.stier,L3);break;}}}},400);
})();
