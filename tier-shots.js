'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHMEN „TIER VERLETZT MENSCH“ (window.TIER_SHOTS; Bären B5a, Wunsch Thomas 28.11.2026): Kopf zwischen den Kiefern zerdrückt
// und Gliedmaße abreißen, gebaut wie der Kehlbiss der Hunde (hund-shots.js).
// =====================================================================================================
// · Das Opfer ist das echte Bild des Spiels: Gesicht, Helm, Brustpanzer und Schultern aus M.faceShot (face-shots.js), Arm oder Bein mit Schiene aus
//   M.injuryShots (injury-shots.js), jeweils vom echten Gladiator (g.appearance, getragene Ausrüstung). Darüber liegt eine eigene Ebene (160 × 104)
//   mit dem echten Tier aus seinem Zeichner, Rissen, Blut und Splittern.
// · Das Tier ist austauschbar, damit Katzen, Löwen und Hunde dieselben Bilder benutzen können: TIER_SHOTS.play({beast:…}) bekommt ein Objekt mit
//   name, keys (Farben der Mundhöhle, die durchsichtig werden, damit der Kopf des Opfers im Maul zu sehen ist) und draw(c,P,o): zeichnet das Tier so,
//   dass das Maul am Punkt P liegt (o.k Vergrößerung, o.he Kopfneigung, o.mouth Maul auf 0–1, o.blood, o.t). TIER_SHOTS.bear(actor) liefert das für Bären.
//   Größenverhältnis: o.k ist so gewählt, dass Bildpunkte je Zentimeter bei Mensch und Tier gleich sind (Bär: BAER.CM).
// · TIER_SHOTS.play({kind:'crush'|'tear',limb,victim,beast,onEnd}) stellt eine Nahaufnahme in die Warteschlange, step(dt) führt sie weiter,
//   paint(canvas) zeichnet sie, skip() bricht ab. Solange TIER_SHOTS.active gilt, hält der Kampfkern an (baer-kampf.js fragt das ab).
// · Gleichzeitigkeit: Der Aufrufer startet die Nahaufnahme in dem Bild, in dem es in der Arena geschieht; gezeigt werden derselbe Gladiator mit
//   derselben Ausrüstung, dasselbe Glied auf derselben Seite und dasselbe Tier mit seinem Fell.
// · B5b Skalpieren (kind:'flay', limb:'bite'|'claw'): Zähne (oder beim Lippenbären die Sichelkrallen) greifen unter der Braue, die Haut spannt und reißt,
//   Haut und Fleisch gehen von der Stirn bis zum Kinn in einem Lappen ab. Das rohe Gesicht (Muskeln, lidlose Augäpfel, Nasenloch, offene Zähne) wird über den
//   vorhandenen Anschluss des Spiels o.onHead in Kopfkoordinaten gemalt (face-shots.js bleibt unverändert); der Lappen hängt dem Bären im Maul und fällt.
//   Einmal je Nahaufnahme vorgezeichnet (rawFace), je Bild nur Ausschnitt, Lappen und Blut.
// Braucht face-shots.js und injury-shots.js (TIER_SHOTS.ready). Nur Darstellung, ändert keinen Kampfwert. Texte Englisch (Spielinhalt).
// =====================================================================================================
(()=>{
const M=window.MG;if(!M)return;
const FW=160,FH=104,IMP=.6,HIT=.55;
const T={q:[],cur:null,active:false,ms:0};window.TIER_SHOTS=T;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+Math.random()*(b-a),hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
T.ready=()=>!!(M.faceShot&&M.injuryShots);

// ---------------------------------------------------------------- Das Tier: Bär
T.bear=function(a){const B=window.BAER,A=B.actor(a.bear,'stand');A.SH=a.fig?.SH||B.shapeOf(a.bear);const sz=A.P.sz,hs=A.SH.headS;
 return {name:a.g?.name||a.bear.name||'The bear',col:a.bear.appearance?.colors||null,keys:[[0x3a,0x15,0x12],[0x6e,0x2a,0x25],[0xb6,0x5c,0x53]],cm:B.CM,
  draw(c,P,o){A.over={he:o.he||0,ne:o.ne||0,mouth:o.mouth,lip:1,ear:-1};A.mouthBlood=o.blood||0;const R=B.rig(A,o.t),k=o.k,mx=R.hcx+Math.cos(R.he)*11*hs,my=R.hcy-Math.sin(R.he)*11*hs+1.6*hs;
   B.draw(c,A,Math.round(P.x+k*sz*mx),Math.round(P.y-k*sz*my),k,-1,{time:o.t,noShadow:true,px:1/k});}};};

// ---------------------------------------------------------------- Texte (Englisch)
const SIDE=id=>id[0]==='l'?'left':'right',LIMB_EN={h:'hand',fa:'forearm',ua:'arm',f:'foot',sh:'leg below the knee',t:'leg'},JOINT_EN={h:'at the wrist',fa:'at the elbow',ua:'at the shoulder',f:'at the ankle',sh:'at the knee',t:'at the hip'};
T.LIMBS=['lh','rh','lfa','rfa','lua','rua','lf','rf','lsh','rsh','lt','rt'];
const LIMBV={forearm:[71,46],upperarm:[68,40],hand:[74,52],thigh:[67,40],shin:[70,44],foot:[92,62]};
const helmOf=g=>{try{for(const i of M.armorItems(g)||[])if(i.def==='helm'){const lk=M.itemLook(i)||{},mat=['leather','medium'].includes(i.material)?i.material:'metal';return {mat,col:mat==='metal'?(lk.metal||'#9aa3a8'):(lk.leather||'#7b5a38')};}}catch{}return null;};

// ---------------------------------------------------------------- Ablauf
const CR={s1:.7,s2:1.4,s3:2.1,len:5},TE={tear:1.85,len:4.5},FL={grip:.8,det:1.8,drop:3,len:5.2},FC={hook:.45,rip:.85,len:4.2};
T.make=function(o){const v=o.victim,g=v?.g||o.g,e={kind:o.kind==='tear'?'tear':o.kind==='flay'?'flay':'crush',limb:o.limb||'rfa',g,team:v?.team??o.team??1,beast:o.beast,t:0,parts:[],stains:[],shake:0,flash:0,ev:{},seed:(Math.random()*1e5)|0,preview:!!o.preview,onEnd:o.onEnd||null};
 const att=o.beast?.name||'The beast',name=g?.name||'Someone';
 if(e.kind==='flay'){e.how=o.limb==='claw'||o.how==='claw'?'claw':'bite';e.len=e.how==='claw'?FC.len:FL.len;e.helm=helmOf(g);e.title='Face torn off';
  e.line1=e.how==='claw'?att+' hooks its claws under '+name+"'s brow:":att+' sinks its teeth into '+name+"'s face:";
  e.line3=e.helm?'the cap stays on. The face does not.':e.how==='claw'?'five sickle claws, one pull. The face goes with them.':'brow to chin, in one piece. He keeps the eyes. No lids, though.';}
 else if(e.kind==='crush'){e.len=CR.len;e.helm=helmOf(g);e.title='Head crushed';e.line1=att+' closes its jaws around '+name+"'s head:";e.line3=e.helm?(e.helm.mat==='metal'?'the helmet folds first, then the skull':'the leather cap does nothing at all'):'bone gives way in stages';
  e.cracks=[];for(let i=0;i<22;i++)e.cracks.push({o:i%2,an:-2.6+hsh(e.seed+i)*3.4,len:5+hsh(e.seed+i*3)*13,st:i<5?0:i<11?1:i<17?2:3,jit:e.seed+i*7});}
 else{const k=e.limb.slice(1);e.right=e.limb[0]==='r';e.view=M.injuryShots?.viewOf(e.limb)||'forearm';e.A=LIMBV[e.view]||LIMBV.forearm;e.len=TE.len;const s=SIDE(e.limb);e.title=s[0].toUpperCase()+s.slice(1)+' '+LIMB_EN[k]+' torn off';e.line1=att+' tears at '+name+"'s "+s+' '+LIMB_EN[k]+':';e.line3='skin, muscle, sinew, bone. In that order.';}
 return e;};
function brain(e,x,y,n,v,dir,spread=1){for(let i=0;i<n;i++){const an=dir+rnd(-.8,.8)*spread,sp=rnd(.25,.8)*v;e.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:rnd(.9,2.2),s:Math.random()<.5?3:2,c:BRAIN[(Math.random()*BRAIN.length)|0],brain:1});}}
function blood(e,x,y,n,v,dir,spread=1,col=null){for(let i=0;i<n;i++){const an=dir+rnd(-.8,.8)*spread,sp=rnd(.3,1)*v;e.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:rnd(.7,2),s:Math.random()<.4?2:1,c:col});}}
const once=(e,key,at)=>e.ev[key]||e.t<at?false:(e.ev[key]=1);
// Zustand des Kopfbisses: a Zeit seit dem Zubeißen, st Stufe 0–3, m Maul, sink/tilt des Kopfs, env Schütteln
function crushState(e){const a=e.t-IMP,st=a<CR.s1?0:a<CR.s2?1:a<CR.s3?2:3,MM=[.8,.66,.5,.26],AT=[0,CR.s1,CR.s2,CR.s3];let m=1;if(a>=0)for(let i=0;i<=st;i++)m=m+(MM[i]-m)*ease((a-AT[i])/.22);
 const env=a>CR.s3+.45&&a<CR.s3+1.9?Math.sin((a-CR.s3-.45)/1.45*Math.PI):0,fall=a>CR.s3?ease((a-CR.s3)/.5):0;
 return {a,st,m,env,fall,sink:a<0?0:2+st*2.5+fall*7+env*Math.sin(a*25)*1.5,tilt:a<0?0:st*.035+fall*.1+env*Math.sin(a*25)*.03,sx:Math.sin(a*25)*4*env,sy:Math.cos(a*12.5)*2*env,lunge:1-ease(e.t/IMP)};}
function stepEntry(e,dt){e.t+=dt;const t=e.t;
 if(e.kind==='crush'){const S=crushState(e),x=84,y=33+S.sink;
  if(once(e,'b',IMP)){e.shake=2;blood(e,x-4,y+4,8,60,-2.2);}
  if(once(e,'s1',IMP+CR.s1)){e.shake=3;e.flash=.25;blood(e,x-4,y+4,16,80,-2,1.2);blood(e,x+12,y+22,8,60,-.6);}
  if(once(e,'s2',IMP+CR.s2)){e.shake=4;e.flash=.45;blood(e,x,y+8,30,110,-1.8,1.4);for(let i=0;i<5;i++)blood(e,x,y+10,1,100,-2,1.2,'#efe6d0');}
  if(once(e,'s3',IMP+CR.s3)){e.shake=6;e.flash=.4;blood(e,x+2,y+10,70,150,-1.6,2.2);for(let i=0;i<22;i++)blood(e,x+2,y+10,1,140,-1.7,2,BONE[i%3]);for(let i=0;i<26;i++)brain(e,x+rnd(-6,8),y+rnd(4,16),120,-1.6,2);if(e.helm)for(let i=0;i<5;i++)blood(e,x+2,y+8,1,110,-1.6,1.6,e.helm.col);}
  if(e.shards)stepShards(e,dt);
  if(S.a>CR.s3&&S.a<CR.s3+1.2){e.acc2=(e.acc2||0)+dt;if(e.acc2>.07){e.acc2=0;brain(e,80+rnd(-3,3),84,1,70+rnd(0,50),-1.57,.5);if(Math.random()<.4)blood(e,80,84,1,90,-1.57,.4,BONE[(Math.random()*3)|0]);}}// Hirnmasse und Splitter quellen aus dem Halsstumpf
  if(S.a>CR.s1){e.acc=(e.acc||0)+dt;if(e.acc>(S.st>2?.03:.09)){e.acc=0;blood(e,x+rnd(-8,12),y+rnd(4,20),S.st>2?2:1,S.st>2?70:40,rnd(-2.6,-.5));}}}
 else if(e.kind==='flay'){const S=flayState(e),x=82,y=24+S.p*44,claw=e.how==='claw';
  if(once(e,'b',IMP)){e.shake=2;blood(e,x,24,claw?14:8,claw?90:60,-2.1);}
  if(!claw&&once(e,'r1',IMP+FL.grip)){e.shake=3;e.flash=.2;blood(e,x,y,14,80,-1.9,1.3);}
  if(!claw&&once(e,'r2',IMP+FL.grip+.45)){e.shake=4;blood(e,x,y,20,100,-1.7,1.5);}
  if(once(e,'off',IMP+(claw?FC.rip:FL.det))){e.shake=claw?6:5;e.flash=.5;blood(e,x,68,50,130,-1.6,2);}
  if(S.a>0){e.acc=(e.acc||0)+dt;if(e.acc>(S.p>.5?.04:.09)){e.acc=0;blood(e,x+rnd(-14,14),y,S.p>.5?2:1,40+40*S.p,rnd(-2.4,-.7));}}}
 else{const [ax,ay]=e.A,a=t-IMP;
  if(once(e,'b',IMP)){e.shake=2;blood(e,ax,ay,10,60,-1.6);}
  if(once(e,'p1',IMP+.5)){e.shake=2;blood(e,ax,ay,8,60,-1.5,1.3);}
  if(once(e,'p2',IMP+.95)){e.shake=3;e.flash=.2;blood(e,ax,ay,12,80,-1.5,1.4);}
  if(once(e,'tear',IMP+TE.tear)){e.shake=6;e.flash=.75;blood(e,ax,ay,60,140,-1.3,2);for(let i=0;i<6;i++)blood(e,ax,ay,1,110,-1.5,1.6,'#efe6d0');}
  if(a>0){e.acc=(e.acc||0)+dt;const pump=.5+.5*Math.sin(t*9);if(e.acc>.05){e.acc=0;if(a>TE.tear)blood(e,ax+rnd(-2,2),ay,pump>.6?3:1,40+90*pump,-1.1,.5);else blood(e,ax+rnd(-8,8),ay+rnd(-4,4),1,40,-1.4,1.2);}}}
 for(let i=e.parts.length-1;i>=0;i--){const p=e.parts[i];p.vy+=170*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0||p.y>FH+4||p.x<-4||p.x>FW+4){if(p.y<FH&&p.x>0&&p.x<FW&&!p.c&&e.stains.length<260)e.stains.push({x:p.x|0,y:p.y|0,w:p.s+1});e.parts.splice(i,1);}}
 e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);
 return t<e.len;}
T.stepEntry=stepEntry;
T.play=function(o){const e=T.make(o);T.q.push(e);T.active=true;return e;};
T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur;if(!e){T.active=false;return false;}
 if(stepEntry(e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
T.skip=function(){const e=T.cur;T.cur=null;T.q.length=0;T.active=false;try{e?.onEnd?.(e);}catch{}};

// ---------------------------------------------------------------- Zeichnen
let gBase=null,gOver=null,gTier=null;
function layers(W,H){gBase??=document.createElement('canvas');if(gBase.width!==W||gBase.height!==H){gBase.width=W;gBase.height=H;}gOver??=document.createElement('canvas');gOver.width=FW;gOver.height=FH;gTier??=document.createElement('canvas');gTier.width=FW;gTier.height=FH;
 const o=gOver.getContext('2d');o.imageSmoothingEnabled=false;return o;}
// Tier auf eigener Ebene; die Mundhöhle wird durchsichtig, damit das Opfer im Maul zu sehen ist (Zähne und Kiefer bleiben davor)
function beast(o,e,P,opt,see){const q=gTier.getContext('2d',{willReadFrequently:true});q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.save();try{e.beast.draw(q,P,opt);}finally{q.restore();}
 if(see&&e.beast.keys){const im=q.getImageData(0,0,FW,FH),d=im.data,K=e.beast.keys;for(let i=0;i<d.length;i+=4){if(!d[i+3])continue;for(const k of K)if(d[i]===k[0]&&d[i+1]===k[1]&&d[i+2]===k[2]){d[i+3]=0;break;}}q.putImageData(im,0,0);}
 o.drawImage(gTier,0,0);}
const Bx=c=>(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
function drops(o,e){const B=Bx(o);for(const p of e.parts)B(p.x,p.y,p.s,p.s,p.c||(p.s>1?'#7d150e':'#b8352a'));}

// Kopf zwischen den Kiefern: Gesicht des Spiels auf Schwarz (keine Arena dahinter), Risse, der Bär von rechts oben. Beim letzten Biss (Stufe 3) zerspringt
// der Kopf (Rückmeldung Thomas 28.11.2026): das echte Kopfbild wird einmal in Bruchstücke zerlegt (Voronoi über die Kopfpunkte), jede Bruchkante bekommt
// Knochen und Blut, die Stücke fliegen mit Knochensplittern, Hirnmasse und Blut auseinander; am Rumpf bleibt der Halsstumpf des Spiels (fx.stump).
const BRAIN=['#e3b3ab','#cf8f88','#b86c68','#f0cbc0','#9e5552'],BONE=['#efe6d0','#dccfae','#c4b48e'];
function shatter(e,tt,S){const fw=M.faceShot.FW||FW,fh=M.faceShot.FH||FH,cv=document.createElement('canvas');cv.width=fw;cv.height=fh;const g=cv.getContext('2d',{willReadFrequently:true});
 const o={g:e.g,team:e.team,mood:'out',yaw:-.16,pale:.85,blood:1,hurt:1,noseCrack:1,sink:S.sink,tilt:S.tilt,zoom:1/(1.12*(1+.07*ease(tt/5))),shake:0,clear:true};
 M.faceShot.paint(g,fw,fh,o,tt);const A=g.getImageData(0,0,fw,fh).data;g.clearRect(0,0,fw,fh);M.faceShot.paint(g,fw,fh,{...o,noHead:true},tt);const N=g.getImageData(0,0,fw,fh).data;
 const own=new Int16Array(fw*fh).fill(-1);let x0=fw,y0=fh,x1=0,y1=0;
 for(let i=0,j=0;j<fw*fh;j++,i+=4){if(A[i+3]<128)continue;if(N[i+3]>=128&&Math.abs(A[i]-N[i])+Math.abs(A[i+1]-N[i+1])+Math.abs(A[i+2]-N[i+2])<6)continue;own[j]=0;const x=j%fw,y=(j/fw)|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}
 if(x1<=x0)return [];const cx=(x0+x1)/2,cy=(y0+y1)/2,seeds=[];
 for(let i=0;i<11;i++){const an=(i<3?i/3:(i-3)/8)*Math.PI*2+hsh(e.seed+i*1.7)*.7,r=i<3?.2:.6;seeds.push({x:cx+Math.cos(an)*(x1-x0)*r*(.6+.5*hsh(e.seed+i*4.1)),y:cy+Math.sin(an)*(y1-y0)*r*(.6+.5*hsh(e.seed+i*2.9))});}
 for(let j=0;j<own.length;j++){if(own[j]<0)continue;const x=j%fw,y=(j/fw)|0,sd=e.seed%97,nx=x+2.2*Math.sin(y*.55+sd)+1*Math.sin(y*1.7+sd*2),ny=y+2.2*Math.sin(x*.6+sd*3)+1*Math.sin(x*1.9+sd);let k=0,d=1e9;for(let i=0;i<seeds.length;i++){const dx=nx-seeds[i].x,dy=ny-seeds[i].y,q=dx*dx+dy*dy;if(q<d){d=q;k=i;}}own[j]=k;}
 const hc=e.helm,parts=[];
 for(let k=0;k<seeds.length;k++){let a0=fw,b0=fh,a1=-1,b1=-1;for(let j=0;j<own.length;j++)if(own[j]===k){const x=j%fw,y=(j/fw)|0;if(x<a0)a0=x;if(x>a1)a1=x;if(y<b0)b0=y;if(y>b1)b1=y;}if(a1<0)continue;
  const w=a1-a0+1,h=b1-b0+1,pc=document.createElement('canvas');pc.width=w;pc.height=h;const q=pc.getContext('2d'),im=q.createImageData(w,h),d=im.data;let n=0;
  for(let y=b0;y<=b1;y++)for(let x=a0;x<=a1;x++){const j=y*fw+x;if(own[j]!==k)continue;n++;const o4=((y-b0)*w+x-a0)*4,s4=j*4;let r=A[s4],gg=A[s4+1],bb=A[s4+2];
   // Bruchkante zu einem anderen Stück: Knochen (Schädel im Querschnitt), dahinter Blut; Außenrand bleibt wie er war
   let brk=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=fw||yy>=fh)continue;const o2=own[yy*fw+xx];if(o2>=0&&o2!==k){brk=dy<0||dx<0?1:2;break;}}
   if(brk){const c=hc&&hc.mat==='metal'&&brk===2?'#3c3a38':brk===1&&hsh(x*3.1+y*7.7)<.22?BONE[2]:brk===1?'#8d2219':'#5a0e0a';r=parseInt(c.slice(1,3),16);gg=parseInt(c.slice(3,5),16);bb=parseInt(c.slice(5,7),16);}
   else{let inner=0;for(const [dx,dy] of [[2,0],[-2,0],[0,2],[0,-2]]){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=fw||yy>=fh)continue;const o2=own[yy*fw+xx];if(o2>=0&&o2!==k){inner=1;break;}}
    if(inner){r=0x7a;gg=0x18;bb=0x10;}}// Blut und Mark hinter der Knochenkante
   d[o4]=r;d[o4+1]=gg;d[o4+2]=bb;d[o4+3]=255;}
  if(n<4)continue;q.putImageData(im,0,0);
  const mx=a0+w/2,my=b0+h/2,dx=mx-cx,dy=my-cy,L=Math.hypot(dx,dy)||1,sp=35+hsh(e.seed+k*9.1)*65;
  parts.push({cv:pc,w,h,x:mx,y:my,vx:dx/L*sp+(hsh(e.seed+k*3.3)-.5)*30-25,vy:dy/L*sp*.6-45-hsh(e.seed+k*5.5)*55,r:0,vr:(hsh(e.seed+k*6.6)-.5)*9});}
 return parts;}
function stepShards(e,dt){for(const p of e.shards){p.vy+=140*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.vx*=1-.4*dt;
  if(p.y>FH+30)continue;p.trail=(p.trail||0)+dt;if(p.trail>.05){p.trail=0;e.parts.push({x:p.x,y:p.y,vx:p.vx*.2,vy:p.vy*.2,life:.4,s:1,c:'#a8372f'});}}}
// Matsche dort, wo der Kopf war (Rückmeldung Thomas 28.11.2026): ein Haufen Kopfinneres auf dem Halsstumpf (Hirn, Fleisch, Schädelbasis) und Fäden aus Hirn,
// Fleisch und Kopfhaut mit Haaren, die von den Zähnen des Bären herabhängen, pendeln, länger werden und nachtropfen. Einmal festgelegt, wenige Kästchen je Bild.
function mushOf(e){const A=e.g?.appearance||{},hx=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null,hair=hx(A.hair)||'#443025',skin=hx(A.skin)||'#c19169',sd=e.seed,m={heap:[],str:[]};
 for(let i=0;i<110;i++){const u=hsh(sd+i*1.31)*2-1,v=Math.sqrt(hsh(sd+i*2.77)),x=80+u*(15-v*6)+Math.sin(v*5+sd)*2,y=84-v*(26-Math.abs(u)*10),k=hsh(sd+i*4.9);
  m.heap.push({x,y,w:k<.5?2:3,h:2,c:i<24?'#4a0a08':k<.45?BRAIN[i%BRAIN.length]:k<.75?'#8d2219':k<.85?'#6e110b':k<.93?BONE[2]:skin});}
 for(let i=0;i<9;i++){const k=hsh(sd+i*6.1);m.str.push({dx:-10+i*3.5+(hsh(sd+i*3.3)-.5)*3,dy:6+i*2.4+(hsh(sd+i*8.2)-.5)*3,L:14+hsh(sd+i*5.4)*22,ph:hsh(sd+i)*6,w:k<.6?2:1,
  c:i===2?hair:k<.5?BRAIN[(i*2)%BRAIN.length]:'#8d2219',tip:i===2?skin:k<.5?BRAIN[0]:'#6e110b',hair:i===2});}
 m.jaw={x:66+hsh(sd+.5)*3,y:72,skin};
 return m;}
function paintMush(o,e,B,P,a){const m=e.mush??=mushOf(e),k=a-CR.s3,jig=Math.sin(k*18)*Math.max(0,1-k*1.4);
 for(const q of m.heap)B(q.x+jig*(q.y<78?1:0),q.y+Math.max(0,(80-q.y)*.08*Math.min(1,k)),q.w,q.h,q.c);// sackt langsam in sich zusammen
 {const J=m.jaw,sw=Math.round(Math.sin(k*2.6)*1.5),jx=J.x+sw,jy=J.y+Math.round(Math.min(1,k)*3);B(jx+5,J.y-4,1,jy-J.y+4,'#8d2219');B(jx,jy,9,4,J.skin);B(jx,jy+3,9,1,'#6e110b');for(let t=0;t<3;t++)B(jx+1+t*3,jy+4,2,2,'#f2ead6');B(jx+7,jy,2,2,'#4a0a08');}// Rest vom Unterkiefer mit Zähnen
 for(let i=0;i<m.heap.length;i+=6){const q=m.heap[i],L=Math.min(9,k*(4+i%5));if(i%12===0)B(q.x,q.y+2,1,L,'#8d2219');}// läuft über den Stumpfrand
 for(const s of m.str){const L=s.L*ease(cl(k/.7))+Math.min(6,k*1.5),x0=P.x+s.dx,y0=P.y+s.dy;let x=x0,y=y0;
  for(let j=0;j<L;j++){const sw=Math.sin(k*3.2+s.ph)*j*.12+Math.sin(k*7+s.ph+j*.3)*.4;x=x0+sw;y=y0+j;B(x,y,s.w,1,j%5===4&&!s.hair?'#6e110b':s.c);if(s.hair&&j%2)B(x+1,y,1,1,'#2a1a12');}
  B(x-1,y,s.w+2,2,s.tip);if(s.hair)B(x-1,y-1,3,1,'#8d2219');
  if(!s.hair&&((k*3+s.ph)%1.6)<.05&&e.parts.length<500)e.parts.push({x,y:y+2,vx:0,vy:20,life:1,s:Math.random()<.5?2:1,c:s.c});}}
function paintCrush(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,tt=e.t,S=crushState(e),a=S.a,o=layers(W,H),bg=gBase.getContext('2d');bg.imageSmoothingEnabled=false;
 const TZ=Math.max(.6,(W/160)/(Math.max(W/160,H/104)*1.12)),mood=a<0?'terror':S.st<2?'pain':S.st<3?'shock':'out',burst=a>=CR.s3;
 if(burst&&!e.shards){try{e.shards=shatter(e,tt,S);}catch{e.shards=[];}}
 M.faceShot.paint(bg,W,H,{g:e.g,team:e.team,mood,yaw:-.16,pale:cl((a-1)/1.6)*.85,blood:cl((a-.4)/1.4),hurt:cl(a/1.8),noseCrack:S.st>=2?1:0,sink:S.sink,tilt:S.tilt,zoom:TZ,shake:0,black:true,
  noHead:burst,fx:burst?{stump:Math.max(.01,a-CR.s3)}:undefined,dark:cl((a-3.3)/1)*.55},tt);
 const z=TZ*1.12*(1+.07*ease(tt/5)),s=Math.max(W/160,H/104)*z,x0=Math.round(W/2-160*s/2),y0=Math.round(Math.min(0,(H-104*s)*.42));
 const B=Bx(o),P={x:84+S.sx,y:33+S.sink+S.sy},C=[{x:P.x-5,y:P.y+5},{x:P.x+15,y:P.y+24}],hc=e.helm,dark=hc?'#14100e':'#3d0a0c',lite=hc?(hc.mat==='metal'?'#c9d2d6':'#8d7250'):'#8d2219';
 if(a>0&&!burst){ // Zahnlöcher, Risse, die mit jeder Stufe weiterlaufen; nur feine Rinnsale, kein Blutfleck über dem Kopf
  for(const c0 of C){B(c0.x-1,c0.y-1,3,3,'#2d0705');B(c0.x-2,c0.y+1,5,1,'#8d2219');}
  for(const k of e.cracks){if(k.st>S.st)continue;const c0=C[k.o],grow=cl((a-[0,CR.s1,CR.s2,CR.s3][k.st])/.2);let x=c0.x,y=c0.y,an=k.an;for(let i=0;i<k.len*grow;i++){an+=(hsh(k.jit+i)-.5)*.7;x+=Math.cos(an);y+=Math.sin(an);B(x,y,1,1,dark);if(hc&&i%4===1)B(x,y-1,1,1,lite);else if(!hc&&S.st>=2&&i%5===2)B(x+1,y,1,1,'#efe6d0');}}
  for(const [dx,f] of [[-12,.8],[-6,1],[1,.6],[9,.9],[16,.7]]){const L=Math.min(30,Math.max(0,a-.25)*(6+S.st*4)*f);B(P.x+dx,P.y+7,1,L,'#8d2219');B(P.x+dx,P.y+7+L,1,1,'#6b2420');}}
 for(const st of e.stains)B(st.x,st.y,st.w,1,st.c||'#8a2a22');
 beast(o,e,{x:P.x+Math.round(34*S.lunge),y:P.y-Math.round(26*S.lunge)},{k:2.05*(e.beast.cm||2.2),he:-.3-.04*S.st,mouth:S.m,blood:cl(a*.1,0,.12),t:tt},true);
 if(burst)paintMush(o,e,B,P,a);
 if(e.shards)for(const p of e.shards){if(p.y>FH+30)continue;o.save();o.translate(Math.round(p.x),Math.round(p.y));o.rotate(Math.round(p.r*4)/4);o.drawImage(p.cv,-p.w/2|0,-p.h/2|0);o.restore();}
 drops(o,e);
 const shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gBase,shx,shy);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));
 if(a>CR.s1){const v=Math.min(.6,.1+.14*S.st),g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.32,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(120,0,0,0)');g.addColorStop(1,`rgba(130,6,4,${v})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
 finish(ctx,W,H,e,a);}

// Glied abreißen: Arm oder Bein des Spiels mit Schiene, der Bär von rechts unten; im Augenblick des Abrisses das Stumpfbild des Spiels
function paintTear(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,tt=e.t,a=tt-IMP,off=a>=TE.tear,k2=a-TE.tear,o=layers(W,H),bg=gBase.getContext('2d');bg.imageSmoothingEnabled=false;
 if(off)M.injuryShots.paint(bg,W,H,{g:e.g,part:e.limb,kind:'sever',cls:'none',mute:true,noFace:true,textScale:.001},HIT+k2);
 else M.injuryShots.paint(bg,W,H,{g:e.g,part:e.limb,kind:'cut',cls:'none',mute:true,noFace:true,textScale:.001},Math.min(.5,tt*.12));
 const zoom=1+.04*ease(tt/3),s=Math.max(W/160,H/100)*zoom,dw=160*s,dh=100*s,x0=Math.max(W-dw,Math.min(0,Math.round(W/2-80*s))),y0=Math.max(H-dh,Math.min(0,Math.round(H/2-50*s)));
 const B=Bx(o),[ax,ay]=e.A,pull=a<0?0:off?0:cl(a/TE.tear),tug=a>0&&!off?Math.sin(a*21)*(1+2.5*pull):0,lunge=1-ease(tt/IMP),away=off?ease(k2/.5):0;
 if(a>0&&!off){const n=Math.min(1,a*2.5);for(let i=0;i<6;i++){const u=(i-2.5)/2.5;B(ax+u*13,ay-10+u*u*3,2,2,'#2d0705');B(ax+u*12,ay+9-u*u*3,2,2,'#2d0705');}
  o.globalAlpha=.85;B(ax-13,ay-4,26,9*n,'#a8372f');o.globalAlpha=1;
  for(const [dx,f] of [[-10,.7],[-4,1],[3,.6],[9,.85]]){const len=Math.min(34,a*14*f);B(ax+dx,ay+5,1,len,'#8d2219');B(ax+dx,ay+5+len,2,1.5,'#6b2420');}
  if(pull>.3){const g=(pull-.3)/.7,w=2+Math.round(g*7);B(ax-16,ay-13,w,26,'#240302');B(ax-16+1,ay-11,Math.max(1,w-2),22,'#6e110b');// Haut reißt auf: Spalt, Muskel, Sehnen
   for(let i=0;i<5;i++)B(ax-16,ay-9+i*4+((a*20+i)%2),w+1,1,i%2?'#b5503f':'#e2d6b8');if(g>.7)B(ax-16,ay-1,w,3,'#efe6d0');}}
 for(const st of e.stains)B(st.x,st.y,st.w,1,'#8a2a22');
 beast(o,e,{x:ax+2+tug+Math.round(30*lunge)+Math.round(46*away)+(off?Math.sin(k2*24)*3*(1-cl(k2/1.6)):0),y:ay+1+tug*.5+Math.round(26*lunge)+Math.round(34*away)},{k:1.95*(e.beast.cm||2.2),he:.42,mouth:a<0?.75:off?.2+.2*away:.3,blood:cl(a*.1,0,.12),t:tt},false);
 drops(o,e);
 const shx=Math.round(rnd(-1,1)*e.shake*s*.3+tug*s*.25),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#120c09';ctx.fillRect(0,0,W,H);ctx.drawImage(gBase,shx,shy);
 ctx.save();if(e.right){ctx.translate(W,0);ctx.scale(-1,1);}ctx.drawImage(gOver,0,0,FW,FH,x0+(e.right?-shx:shx),y0+shy,Math.round(FW*s),Math.round(FH*s));ctx.restore();
 finish(ctx,W,H,e,a);}

// ---------------------------------------------------------------- Skalpieren (B5b): Gesicht abziehen
// Kopfkoordinaten wie head() in face-shots.js: x quer (0 = Mitte), y von der Stirn (0) bis unters Kinn (65). sx, sy und die Augenlage stammen aus
// denselben Werten wie dort (Gesichtssamen, Statur, M.faceTraits), damit Augäpfel, Nasenloch und Zähne genau dort sitzen, wo das Spiel Augen, Nase und Mund malt.
const SKULL=[[-19,1],[-7,-3],[11,-3],[22,4],[26,16],[25,37],[21,49],[13,58],[4,62],[-7,61],[-18,55],[-24,44],[-26,29],[-25,14]],FTOP=11,FBOT=62,FYAW=-.16;
function geoOf(g){const A=g?.appearance||{};let seed=2166136261;for(const c of String(A.faceSeed??g?.id??'portrait'))seed=Math.imul(seed^c.charCodeAt(0),16777619);seed>>>=0;
 const STW={sumo:[1.55,.95],giant:[1.18,1.2],dwarf:[1.28,.84]}[g?.stature]||[1,1],F=(g&&M.faceTraits?.(g))||{};return {sx:(.96+(seed%9)*.01)*STW[0],sy:(.98+((seed>>>5)%5)*.01)*STW[1],gap:F.gap||0,iris:F.iris||'#6d7960'};}
function span(y){const xs=[];for(let i=0,j=SKULL.length-1;i<SKULL.length;j=i++){const a=SKULL[j],b=SKULL[i];if((a[1]<=y&&b[1]>y)||(b[1]<=y&&a[1]>y))xs.push(a[0]+(y-a[1])*(b[0]-a[0])/(b[1]-a[1]));}xs.sort((a,b)=>a-b);return xs.length>1?[xs[0],xs[xs.length-1]]:null;}
const hexRGB=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
// Das rohe Gesicht einmal vorzeichnen (Bild 80 × 90 in Kopfkoordinaten, links oben = cx−40, cy−10): Muskeln mit Faserrichtung (Stirn senkrecht, Augen- und
// Mundring rund, Wangen schräg zum Mund), Fett an Schläfen und Wangen, Stirnknochen schimmert durch, zwei lidlose Augäpfel, Nasenloch mit Scheidewand, Zahnreihen.
function rawFace(e){if(e.raw)return e.raw;const G=e.geo??=geoOf(e.g),cv=document.createElement('canvas');cv.width=80;cv.height=90;const q=cv.getContext('2d'),im=q.createImageData(80,90),d=im.data,sd=e.seed;
 const fs=FYAW*5,EY=[{x:-16-G.gap,rx:6.2,ry:4.6},{x:14+G.gap,rx:5.4,ry:4.4}],put=(u,v,c)=>{if(u<0||v<0||u>=80||v>=90)return;const [r,gg,b]=hexRGB(c),i=(v*80+u)*4;d[i]=r;d[i+1]=gg;d[i+2]=b;d[i+3]=255;};
 const C={m:'#a3302a',dk:'#7a1a14',lt:'#c9584a',dp:'#5a0e0a',fat:'#dcb67c',fat2:'#c9a066',bone:'#e2d6b8',bone2:'#c8b894'};
 for(let v=0;v<90;v++){const y=(v-10)/G.sy;if(y<FTOP-.5||y>FBOT)continue;const sp=span(y);if(!sp)continue;const ins=1+(hsh(sd+Math.round(y)*7.3)>.6?1:0)+(y<24?1:0);
  for(let u=0;u<80;u++){const x=(u-40)/G.sx;if(x<sp[0]+ins||x>sp[1]-ins)continue;const n=hsh(sd+u*12.9+v*78.2),ax=Math.abs(x);let c=C.m;
   const ex=EY.map(E=>Math.hypot((x-E.x-fs/G.sx)/(E.rx+2.6),(y-28)/(E.ry+2.4))).reduce((a,b)=>Math.min(a,b)),mo=Math.hypot(x/14,(y-51)/8.5);
   if(y<20){c=(u%3===0)?C.dk:n<.3?C.bone2:n<.42?C.bone:C.m;}// Stirnmuskel senkrecht, Stirnknochen schimmert durch
   else if(ex<1){c=Math.floor(ex*5)%2?C.dk:C.m;if(ex>.86)c=C.dp;}// Augenringmuskel
   else if(mo<1&&y>44){c=Math.floor(mo*5)%2?C.dk:C.lt;}// Mundringmuskel
   else if(ax>18&&y<36){c=n<.55?C.fat2:n<.8?C.fat:C.dk;}// Schläfe: Fett und Faszie
   else if(ax>11&&ax<21&&y>32&&y<41){c=n<.6?C.fat:C.fat2;}// Wangenfett
   else{c=((x>0?Math.round(x+y):Math.round(-x+y))%4===0)?C.dk:C.m;}// Wangenmuskeln schräg zum Mund
   if(n>.95)c=C.lt;else if(n<.03)c=C.dp;put(u,v,c);}}
 // Augäpfel ohne Lider: ganz frei, etwas vorgewölbt
 for(const E of EY){const cx=40+E.x*G.sx+fs,cy=10+28*G.sy;for(let v=Math.floor(cy-E.ry-1);v<=cy+E.ry+1;v++)for(let u=Math.floor(cx-E.rx-1);u<=cx+E.rx+1;u++){const k=Math.hypot((u+.5-cx)/E.rx,(v+.5-cy)/E.ry);if(k>1.12)continue;
   put(u,v,k>.96?'#5a0e0a':v>cy+E.ry*.45?'#d6ccb8':hsh(sd+u*3.1+v*5.7)<.07?'#c9584a':'#efe9dc');}
  const ix=Math.round(cx-1),iy=Math.round(cy-1);for(let v=0;v<3;v++)for(let u=0;u<3;u++)put(ix+u,iy+v,G.iris);put(ix+1,iy,'#141210');put(ix+1,iy+1,'#141210');put(ix,iy,'#ffffff');}
 // Nasenloch mit Scheidewand, darüber das Nasenbein
 const L=(x,y)=>[Math.round(40+x*G.sx+fs),Math.round(10+y*G.sy)];
 for(let y=31;y<=44;y++){const w=y<33?1:y<41?2+(y-33)*.45:5-(y-41)*.6;for(let x=-Math.round(w);x<=Math.round(w);x++){const [u,v]=L(x,y);put(u,v,y<33?C.bone:Math.abs(x)===Math.round(w)?'#4a0a08':'#2a0806');}if(y>35&&y<43){const [u,v]=L(0,y);put(u,v,'#d8c8a8');}}
 // Zähne ohne Lippen: Zahnfleisch, obere Reihe, Spalt, untere Reihe
 for(let x=-11;x<=11;x++){const t=x%3===0,edge=Math.abs(x)>9;let [u,v]=L(x,47);put(u,v,'#b84a44');[u,v]=L(x,46);put(u,v,'#9e3a34');
  for(const y of [48,49,50]){[u,v]=L(x,y);put(u,v,edge?'#c9b48c':t?'#b8a682':y===50?'#d8ccac':'#efe6d0');}[u,v]=L(x,51);put(u,v,'#32191a');
  for(const y of [52,53]){[u,v]=L(x,y);put(u,v,edge?'#c4ae86':t?'#b8a682':'#e6dcbc');}[u,v]=L(x,54);put(u,v,'#b84a44');[u,v]=L(x,55);put(u,v,'#9e3a34');}
 q.putImageData(im,0,0);return e.raw=cv;}
// Kopfkoordinaten → Ebene der Nahaufnahme (gleiche Lage wie das Gesichtsbild des Spiels: ohne Helm Kopf um 20 verschoben, mit Helm ×0,78)
function l2o(e,x,y,sink){const G=e.geo,ya=Math.round(FYAW*4);return e.helm?{x:80+.78*(ya+x*G.sx),y:30.8+.78*y*G.sy+sink}:{x:80+ya+x*G.sx,y:10+y*G.sy+sink};}
// Zustand: p wie weit abgezogen (0 Stirn … 1 Kinn), off: Lappen ist ab, m Maul, P Lage des Mauls (Bär) bzw. der Krallen (Pranke)
function flayState(e){const a=e.t-IMP;if(e.how==='claw'){const hook=a>=0,rip=cl((a-FC.hook)/(FC.rip-FC.hook)),p=a<FC.hook?.03*cl(a/FC.hook):ease(rip);return {a,p:hook?Math.max(.03,p):0,off:a>=FC.rip,rip};}
 const strain=cl(a/FL.grip),r=cl((a-FL.grip)/(FL.det-FL.grip)),jerk=r>0&&r<1?.05*Math.sin(a*26)*(1-r):0,p=a<0?0:a<FL.grip?.05*strain:cl(ease(r)+jerk,.05,1);
 return {a,p,off:a>=FL.det,drop:a>=FL.drop,r,strain};}
// Rohes Gesicht bis zur Risskante, dazu die Kante (Fett, Hautrand) und Blut, das über Kinn und Hals läuft. Läuft im Anschluss onHead des Spiels.
function flayHead(e,S){return (hq,T,t,yaw)=>{if(S.p<=0)return;const G=e.geo,cut=FTOP+S.p*(FBOT-FTOP),rows=Math.min(90,Math.round(10+cut*G.sy)),cx=80+Math.round(yaw*4),cy=10,R=T.r;
 hq.drawImage(rawFace(e),0,0,80,rows,cx-40,cy-10,80,rows);
 if(S.p<1){const sp=span(cut);if(sp)for(let x=Math.ceil(sp[0]+1);x<=sp[1]-1;x++){const j=Math.round((hsh(e.seed+x*3.7)-.5)*2),X=cx+x*G.sx,Y=cy+cut*G.sy+j;R(X,Y-1,1,1,'#e9d3a8');R(X,Y,1,1,hsh(e.seed+x)<.5?'#b0443a':'#f0c9a8');}}
 // Blut läuft aus dem rohen Fleisch über Kinn und Hals: unregelmäßig verteilt, verschieden dick und schnell, mit Tropfen am Ende
 const k=S.a-(e.how==='claw'?FC.hook:FL.grip*.6);if(k>0)for(let i=0;i<7;i++){const h1=hsh(e.seed+i*2.3),h2=hsh(e.seed+i*9.1),x=-19+h1*38,ys=FTOP+4+hsh(e.seed+i*4.4)*(FBOT-FTOP-8);if(ys>cut)continue;
  const sp2=span(ys);if(!sp2||x<sp2[0]+2||x>sp2[1]-2)continue;const w=h2<.35?2:1,L=Math.min(70-ys*.4,Math.max(0,k-.15*i)*(8+h2*22)),X=cx+x*G.sx,Y=cy+ys*G.sy;
  for(let j=0;j<L;j++)R(X+Math.round(Math.sin(j*.35+i)*.6),Y+j,w,1,j%9===4?'#6b2420':w>1?'#7d150e':'#a3261b');R(X-1+Math.round(Math.sin(L*.35+i)*.6),Y+L,w+1,2,'#6b2420');}};}
// Hautlappen: hängt zwischen Risskante und Maul (Innenseite nach vorn: rohes Rosa, Fett, Hautrand, oben der Haaransatz der Stirn)
function flapSheet(o,e,B,S,P,sink){const G=e.geo,A=e.g?.appearance||{},hx=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null,skin=hx(A.skin)||'#c19169',hair=hx(A.hair)||'#443025',cut=FTOP+S.p*(FBOT-FTOP),sp=span(cut);if(!sp)return;
 const L0=l2o(e,sp[0]+1,cut,sink),R0=l2o(e,sp[1]-1,cut,sink),top=P.y+3,bot=L0.y,n=Math.max(2,Math.round(bot-top));
 for(let j=0;j<=n;j++){const u=j/n,yy=Math.round(top+(bot-top)*u),xl=P.x-5+(L0.x-(P.x-5))*u,xr=P.x+5+(R0.x-(P.x+5))*u,w=Math.max(2,Math.round(xr-xl));
  for(let i=0;i<w;i++){const v=i/(w-1||1),nn=hsh(e.seed+j*17.1+i*3.3);let c=u>.85?(nn<.5?'#c9584a':'#a3302a'):nn<.18?'#e2c48e':nn<.3?'#c9584a':u<.12?(nn<.6?hair:skin):'#d98a7a';if(i===0||i===w-1)c=skin;B(xl+i,yy,1,1,c);}}
 for(let i=0;i<4;i++){const x=L0.x+(R0.x-L0.x)*(.2+.2*i);B(x,bot-3,1,4,'#8d2219');}}
// abgerissener Lappen: Außenseite nach vorn, Stirn oben (im Maul), Kinn unten; Brauen, Augen- und Nasenloch, Mundspalt, ragged Rand, pendelt und tropft
function flapMask(o,e,B,x0,y0,t,sw){const A=e.g?.appearance||{},hx=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:null,skin=hx(A.skin)||'#c19169',hair=hx(A.hair)||'#443025',beard=(A.beard??0)%8,Lm=38;
 for(let j=0;j<Lm;j++){const y=FTOP+j/Lm*(FBOT-FTOP),sp=span(y);if(!sp)continue;const hw=(sp[1]-sp[0])*.36,off=Math.sin(t*4+j*.08)*j*.06*sw,cx=x0+off,yy=y0+j;
  const jl=hsh(e.seed+j*5.3)<.3?1:0,jr=hsh(e.seed+j*7.9)<.3?1:0;B(cx-hw+jl,yy,hw*2-jl-jr,1,j%7===3?'#b98d6c':skin);B(cx-hw+jl,yy,1,1,'#8d2219');B(cx+hw-jr-1,yy,1,1,'#8d2219');
  if(y>20&&y<23){B(cx-hw*.8,yy,hw*.6,1,hair);B(cx+hw*.2,yy,hw*.6,1,hair);}// Brauen
  if(y>25&&y<31){B(cx-hw*.7,yy,hw*.45,1,'#5a0e0a');B(cx+hw*.25,yy,hw*.45,1,'#5a0e0a');}// Augenlöcher
  if(y>33&&y<43)B(cx-1,yy,2+(y>38?1:0),1,'#3d0a0c');// Nasenloch
  if(y>49&&y<52)B(cx-hw*.5,yy,hw,1,'#3d0a0c');// Mundspalt
  if(beard&&beard!==4&&y>46)B(cx-hw*.8+((j*3)%5),yy,hw*.5,1,hair);}
 if(((t*2.3)%1)<.06&&e.parts.length<500)e.parts.push({x:x0+Math.sin(t*4)*2,y:y0+Lm,vx:0,vy:25,life:1,s:2,c:null});}
// Pranke des Lippenbären (Krallen-Fassung): vom oberen rechten Rand, Fell in den Farben des Bären, fünf lange Sichelkrallen; C = Krallenspitzen
function paw(o,e,B,C,ang){const K=e.beast.col||{base:'#3a2a20',light:'#5a4430',shade:'#22180f',dark:'#120c08',claw:'#d8c8a2'},dx=Math.cos(ang),dy=Math.sin(ang),pc={x:C.x+11,y:C.y-12};
 // Unterarm vom Pfotenballen schräg nach rechts oben aus dem Bild (dickes Fell, ausgefranster Rand)
 for(let i=0;i<60;i++){const x=pc.x+dx*i*1.3,y=pc.y+dy*i*1.3,w=19+Math.min(8,i*.3);for(let k=-w/2;k<w/2;k+=1.5){const px=x+dy*k,py=y-dx*k,n=hsh(e.seed+i*3.1+k*7.7),edge=Math.abs(k)>w/2-2;if(edge&&n<.4)continue;B(px,py,2,2,k<-w/2+3?K.light:k>w/2-3?K.dark:n<.25?K.shade:n>.86?K.light:K.base);}}
 // Pfote: runder Ballen mit fünf Zehen am unteren linken Rand
 for(let v=-11;v<=11;v++)for(let u=-12;u<=12;u++){const k=Math.hypot(u/12,v/11);if(k>1)continue;const n=hsh(e.seed+u*5.1+v*9.3);B(pc.x+u,pc.y+v,1,1,k>.86?K.dark:v<-5?K.light:n<.2?K.shade:K.base);}
 for(let i=0;i<5;i++){const an=1.75+i*.33,tx=pc.x+Math.cos(an)*11,ty=pc.y+Math.sin(an)*10;for(let v=-3;v<=3;v++)for(let u=-3;u<=3;u++)if(u*u+v*v<=9)B(tx+u,ty+v,1,1,u*u+v*v>5?K.dark:K.shade);
  // lange Sichelkralle aus jeder Zehe, im Bogen nach unten zum Gesicht
  for(let j=0;j<18;j++){const q=j/17,x=tx+Math.cos(an)*(2+q*9)-q*q*5,y=ty+Math.sin(an)*(2+q*9)+q*8,w=j<6?3:j<13?2:1;B(x,y,w,w,j<2?K.dark:j>14?'#9e8c72':j%5===2?'#b8a682':K.claw);if(e.t-IMP>FC.hook&&j>11)B(x+1,y+1,1,1,'#8d2219');}}}
function paintFlay(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,tt=e.t,S=flayState(e),a=S.a,o=layers(W,H),bg=gBase.getContext('2d');bg.imageSmoothingEnabled=false;e.geo??=geoOf(e.g);
 const TZ=.84*Math.max(.6,(W/160)/(Math.max(W/160,H/104)*1.12)),claw=e.how==='claw',mood=a<0?'terror':S.p<.6?'pain':'shock',sink=12+(a<0?0:Math.min(5,1+S.p*4)),tilt=claw?-.05*S.p:.04*S.p;
 M.faceShot.paint(bg,W,H,{g:e.g,team:e.team,mood,yaw:FYAW,pale:cl((a-.8)/1.6)*.8,blood:cl((a-.2)/1.2),hurt:cl(a/1.4),sink,tilt,zoom:TZ,shake:0,black:true,onHead:flayHead(e,S),dark:cl((a-(claw?3:3.9))/1)*.5},tt);
 const z=TZ*1.12*(1+.07*ease(tt/5)),s=Math.max(W/160,H/104)*z,x0=Math.round(W/2-160*s/2),y0=Math.round(Math.min(0,(H-104*s)*.42)),B=Bx(o);
 const G0=l2o(e,2,FTOP+2,sink);// Griff: Stirn unter dem Haaransatz
 for(const st of e.stains)B(st.x,st.y,st.w,1,st.c||'#8a2a22');
 if(!claw){let P={x:G0.x,y:G0.y},sw=0;if(a>=0){const tug=a<FL.grip?Math.sin(a*30)*1.2*S.strain:0;P={x:G0.x+tug+3*S.strain+35*S.p,y:G0.y-2*S.strain-10*S.p};}
  if(S.off){const k=a-FL.det;sw=a<FL.drop?Math.sin(k*13)*Math.max(0,1-k*.6):0;P={x:G0.x+38+sw*4+(S.drop?ease((a-FL.drop)/.8)*30:0),y:G0.y-12-(S.drop?ease((a-FL.drop)/.8)*6:0)};}
  if(a>0&&a<FL.grip){for(const dxy of [[-4,3],[5,3],[0,4]])B(P.x+dxy[0],P.y+dxy[1],2,2,'#2d0705');for(let i=0;i<7;i++){const an=-2.6+i*.55,L=4+S.strain*6;for(let j=2;j<L;j++)B(P.x+Math.cos(an)*j*1.6,P.y+4+Math.sin(an)*j*.9+j*.6,1,1,j%2?'#f3d8bf':'#b0443a');}}// Haut spannt unter den Zähnen
  if(a>0&&!S.off)flapSheet(o,e,B,S,P,sink);
  if(S.off){if(!S.drop)flapMask(o,e,B,P.x-2,P.y+3,tt,1);else{const k=a-FL.drop,fy=G0.y-9+80*k*k+20*k;if(fy<FH+10)flapMask(o,e,B,G0.x+36+k*10,fy,tt,.3);}}
  const lunge=1-ease(tt/IMP);beast(o,e,{x:P.x+Math.round(44*lunge),y:P.y-Math.round(8*lunge)},{k:2.05*(e.beast.cm||2.2),he:-.06+.1*S.p-(S.off?.1*sw:0),mouth:a<0?.85:S.drop?.6:.32,blood:cl(a*.2,0,.25),t:tt},true);}
 else{const k=S.rip,C=a<0?{x:G0.x+12+40*(1-ease(tt/IMP)),y:G0.y-14-30*(1-ease(tt/IMP))}:a<FC.hook?{x:G0.x+12,y:G0.y-14}:a<FC.rip?{x:G0.x+12-14*ease(k),y:G0.y-14+(FBOT-FTOP)*e.geo.sy*ease(k)}:{x:G0.x-2-60*ease((a-FC.rip)/.6),y:G0.y+38+50*ease((a-FC.rip)/.6)};
  if(a>=FC.rip&&a<FC.rip+1.6){const q=a-FC.rip,fy=G0.y+30+70*q*q;if(fy<FH+10)flapMask(o,e,B,G0.x-8-q*12,fy,tt,.5);}
  if(a>=FC.hook&&a<FC.rip){const top=l2o(e,0,FTOP,sink).y,tip=C.y+10;for(let i=0;i<5;i++){const x=C.x-6-i*3.6;B(x,top,2,Math.max(1,tip-top),i%2?'#5a0e0a':'#8d2219');}}// Furchen hinter den Krallen
  if(a<FC.rip+.6)paw(o,e,B,C,-.75);}
 drops(o,e);
 const shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gBase,shx,shy);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));
 if(S.p>.2){const v=Math.min(.5,.1+.35*S.p),g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.32,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(120,0,0,0)');g.addColorStop(1,`rgba(130,6,4,${v})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
 finish(ctx,W,H,e,a);}

// Einblendung wie in den Nahaufnahmen des Spiels: Porträt und Name oben links, Balken unten
const faces=new WeakMap();
function finish(g,w,h,e,k){if(e.flash>0){g.fillStyle=`rgba(255,246,220,${e.flash*.55})`;g.fillRect(0,0,w,h);}
 const fi=1-ease(e.t/.3),fo=ease((e.t-(e.len-.35))/.35),fd=Math.max(fi,fo);if(fd>0){g.fillStyle=`rgba(0,0,0,${fd})`;g.fillRect(0,0,w,h);}
 const u=Math.min(w/660,h/420);g.save();let f=e.g?faces.get(e.g):null;if(e.g&&!f){f=document.createElement('canvas');try{M.renderPortrait(f,e.g,{unarmored:true});}catch{}faces.set(e.g,f);}
 const pw=Math.round(72*u),ph=Math.round(90*u),px=Math.round(10*u),py=px;g.fillStyle='#17201c';g.fillRect(px-3,py-3,pw+6,ph+6);g.fillStyle='#e0b565';g.fillRect(px-2,py-2,pw+4,ph+4);if(f?.width)g.drawImage(f,px,py,pw,ph);
 g.textAlign='left';g.textBaseline='top';g.font=`bold ${Math.round(25*u)}px 'Courier Prime',monospace`;const name=String(e.g?.name||'').toUpperCase();g.fillStyle='#17201c';g.fillText(name,px+pw+12*u+2,py+2);g.fillStyle='#efe0b3';g.fillText(name,px+pw+12*u,py);
 {let zz=Math.round(15*u);do{g.font=`${zz}px 'Courier Prime',monospace`;}while(g.measureText(e.line1).width>w-pw-34*u&&--zz>8);g.fillStyle='#17201c';g.fillText(e.line1,px+pw+12*u+1,py+31*u+1);g.fillStyle='#e0b565';g.fillText(e.line1,px+pw+12*u,py+31*u);}
 if(k>=0){const al=cl(k/.18),bh=Math.round(66*u),by=h-bh;g.globalAlpha=al*.86;g.fillStyle='#0d0a08';g.fillRect(0,by,w,bh);g.globalAlpha=al;g.fillStyle='#a3231d';g.fillRect(0,by,w,Math.max(2,Math.round(3*u)));g.textAlign='center';
  const fit=(txt,p2,bold)=>{let zz=Math.round(p2*u);do{g.font=`${bold?'bold ':''}${zz}px 'Courier Prime',monospace`;}while(g.measureText(txt).width>w-40*u&&--zz>8);};
  const big=e.title.toUpperCase();fit(big,32,true);g.fillStyle='#17201c';g.fillText(big,w/2+2,by+8*u+2);g.fillStyle='#f29b83';g.fillText(big,w/2,by+8*u);
  fit(e.line3,16);g.fillStyle='#efe0b3';g.fillText(e.line3+(e.preview?'':'   ·   tap to skip'),w/2,by+43*u);}
 g.restore();}
T.paint=function(cv,e=T.cur){if(!e||!cv||!T.ready()||!e.beast)return false;const t0=performance.now();(e.kind==='crush'?paintCrush:e.kind==='flay'?paintFlay:paintTear)(cv,e);T.ms=T.ms*.9+(performance.now()-t0)*.1;return true;};
})();
