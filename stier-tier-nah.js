'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHMEN „TIER GEGEN STIER“ UND „VORSTELLUNG“ (ST8b): kind 'bullBeast' (Hund abgeschüttelt, Hund hochgeworfen, Bär packt den Kopf, Horn in den Bären) und 'bullIntro' an TIER_SHOTS.
// =====================================================================================================
// · Bühne, Licht, Einblendung und Kopfbild wie ST8a (T.STIER_WUNDE_LIB aus stier-wunde.js): dunkle Arenawand, Fackellicht, Lichtkante, Bild 160 × 104, Texte Englisch.
// · Alle Tiere aus ihren echten Zeichnern im selben Maßstab (Bildpunkte je cm × CM, bei Stier, Hund und Bär gleich 180/81 cm je Einheit): Stier STIER.draw mit Fell,
//   Hörnern, Hornbruch und allen Wunden aus der Arena; Hund DOG.draw mit Griffziel (Maul genau auf der Stelle, wie hund-shots.js); Bär BAER.draw in der Haltung
//   aus ST4b (K.GRIPO: aufgerichtet, über den Nacken gebeugt, Pranken vorn und tief). Jede Figur liegt auf einer eigenen Ebene (Regel 13: wiederverwendbar).
// · Der Kopf des Stiers bewegt sich nur über die Hebel, die er auch in der Arena hat (hl Kopf senken, jerk Kopf hochreißen, thH Drehung des Kopfs um das Genick):
//   dieselbe Bewegung wie in ST4a/ST4b, im Maßstab der Nahaufnahme. Schütteln dreht den Kopf räumlich zum Betrachter und weg (kein Umklappen, Regel 10).
// · Echtes Tier als Maßstab: Bullenbeißer packen das Flotzmaul von vorn unten und hängen mit halb freien Hinterläufen; der Stier schleudert den Kopf
//   seitlich und reißt ihn hoch, der Hund fliegt mit dem Rücken voran. Hochwerfen: Kopf tief, Horn unter den Bauch, Ruck aus dem Nacken. Der Bär richtet sich
//   vor dem Kopf auf, legt die Pranken auf den Nacken und beißt im Takt (0,75 s) in Nase und Hals; der Stier reißt das Horn von unten in den Bauch.
//   Vorstellung: der Stier tritt aus dem dunklen Tor, bleibt stehen, Ohren spielen, scharrt mit dem Vorderhuf (Sand fliegt nach hinten), senkt den Kopf,
//   schnaubt, der Atem dampft aus den Nüstern, der Schwanz schlägt.
// · TIER_SHOTS.play({kind:'bullBeast', bull, attacker:hund|bär, how:'shake'|'toss'|'bgrip'|'bgore', spot:'nase'|'ohr', over, part, kill, pose, grip})
//   TIER_SHOTS.play({kind:'bullIntro', bull}). Solange sie laufen, steht die Kampfzeit. Nur Darstellung, ändert keinen Kampfwert.
// · Auslösen: stier-tiere.js ruft K.tierShot im Bild des Geschehens (Hund fliegt ab, Hund fliegt hoch, Bär packt zu, Horn trifft den Bären); die Vorstellung
//   kommt nach dem ersten Viertel einer Sekunde Kampfzeit (K.postStep). Ob gezeigt wird, entscheidet der Kampf-Editor über K.shot (in Serien ist K.shot leer).
// Notausschalter: ?stierTierNah=0 (TIER_SHOTS.bullBeastOff), ?stierVorstellung=0 (TIER_SHOTS.bullIntroOff), beide auch über ?stierNahaufnahme=0.
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS,C=window.STIER,K=C?.K,L=T?.STIER_WUNDE_LIB;if(!M||!T||!C||!K||!L)return;
T.bullBeastOff=false;T.bullIntroOff=false;
try{const q=new URLSearchParams(location.search);const all=q.get('stierNahaufnahme')==='0';if(all||q.get('stierTierNah')==='0')T.bullBeastOff=true;if(all||q.get('stierVorstellung')==='0')T.bullIntroOff=true;}catch{}
const FW=160,FH=104,TAU=Math.PI*2,CM=C.CM;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,hsh=L.hsh;
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const SOFT={willReadFrequently:true};let gOver=null,gBull=null,gBeast=null;
const cvs=(c,w,h)=>{c??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;};
const once=(e,k,at)=>e.ev[k]||e.t<at?false:(e.ev[k]=1);
const DOGS=()=>window.DOG,BB=()=>window.BAER;

// ---------------------------------------------------------------- Szenen: Maßstab (Bildpunkte je cm), Zeit des Geschehens, Länge
const SC={shake:{pxcm:.5,imp:1.5,len:3.4},toss:{pxcm:.46,imp:1.25,len:3.4},bgrip:{pxcm:.36,imp:1.2,len:4.2},bgore:{pxcm:.36,imp:.8,len:3.4}};
const JK=.22;// Dauer des Rucks nach oben (wie Phase 1 in stier-tiere.js)
T.BULL_BEAST_HOWS=Object.keys(SC);
const PART_EN={kopf:'head',hals:'neck',brust:'chest',bauch:'belly',vl:'foreleg',hl:'hind leg'};

// ---------------------------------------------------------------- Punkte am Kopf des Stiers (System des Zeichners, Seitenansicht; ausgemessen am Spanischen Kampfstier)
// Flotzmaul vorn (Biss an der Nase), Ohr, Nüstern (Dampf). Drehung des Kopfs um das Genick (thH) wie in drawBull: x verkürzt sich mit cos, y wandert mit DK·sin.
const HEADP={nase:[12.8,-.6],ohr:[1.2,-6.2],nuester:[13.2,-2.4]};
function headPoint(Rg,SH,key){const [x,y]=L.headPt(Rg,SH,...HEADP[key]),d=Rg.thH-Rg.th,nl=x-Rg.nbx;return [Rg.nbx+nl*Math.cos(d),y+C.DK*nl*Math.sin(d)];}
// Spitze des nahen Horns (dieselbe räumliche Kurve wie der Zeichner und K.hornTip in stier-kampf.js), Hornbruch berücksichtigt
const HC=Math.cos(-.8),HS=Math.sin(-.8);
function hornTipL(Rg,A,D){const SH=A.SH,P0=C.hornCurve(SH,D.appearance.horn||1),fr=A.hornBr?.r??1,P=fr<1?C.hornCut(P0,fr):P0,q=P[P.length-1],a=q[0]+.62*q[2],b=-q[1]+.24*q[2];
 const x=-1.2+HC*a-HS*b,y=-5.6+HS*a+HC*b,co=Math.cos(Rg.he)*SH.headS,si=Math.sin(Rg.he)*SH.headS;return [Rg.hcx+co*x+si*y,Rg.hcy-si*x+co*y];}
// Kopfhaltung setzen (nach C.step, wie animate() in stier-kampf.js): hl senken, jerk hochreißen, sw Drehung des Kopfs
function tipAtU(e,uu,base){const q=ease(uu),Rg=rigAt(e.A,lerp(base,.15,q),q),[tx,ty]=hornTipL(Rg,e.A,e.D);return {x:e.bx+tx*e.u,y:e.by+ty*e.u};}
function headSet(A,hl,jerk,sw){A.hl=hl;A.jerk=jerk;A.thH=A.th+(sw||0);}
function rigAt(A,hl,jerk,sw=0){const o={hl:A.hl,jerk:A.jerk,thH:A.thH};headSet(A,hl,jerk,sw);const Rg=C.rig(A,0);A.hl=o.hl;A.jerk=o.jerk;A.thH=o.thH;return Rg;}

// ---------------------------------------------------------------- Gegner: Abbilder der echten Tiere
function dogClone(a){const D=a?.dog?.appearance?a.dog:DOGS().create(DOGS().BREEDS.some(b=>b.id==='baerenbeisser')?'baerenbeisser':'mastiff');return {dog:D,P:a?.P||DOGS().params(D),id:'st8b-'+(a?.id??'d'),g:{dead:false,name:a?.g?.name||'Brutus'},mode:'grip',down:false,clock:1,duration:1,
 cyc:a?.cyc||0,moveSpeed:0,wounds:(a?.wounds||[]).map(w=>({...w,t:-99})),gore:{...(a?.gore||{})},bleed:{...(a?.bleed||{})},mouthBlood:a?.mouthBlood||.2,energy:a?.energy??100,hit:0,z:0,spray:[],a:Math.PI};}
function bearActor(a,mode){const B=BB(),D=a?.bear?.appearance?a.bear:B.create(),A=B.actor(D,'stand');A.SH=a?.fig?.SH||B.shapeOf(D);A.wounds=(a?.wounds||[]).map(w=>({...w}));A.rate=2.6;
 try{B.step(A,0,0);}catch{}if(mode==='rear'){B.pose(A,'rear');for(let i=0;i<360&&(A.mode!=='rear'||B.moving(A));i++)try{B.step(A,1/60,-6+i/60);}catch{}}return A;}
const GRIPO=()=>K.GRIPO||{p:-.75,hx:4,ne:-.8,he:.6,nx:14,ny:14,fx:20,fy:12,na:.8};
function bearOver(A,e,mo){const G=GRIPO();A.over={p:G.p*e,hx:G.hx*e,ne:G.ne*e,he:G.he*e,mouth:mo,lip:Math.max(e,mo>.5?1:0),ear:-Math.max(e,.3),nx:G.nx*e,ny:G.ny*e,fx:G.fx*e,fy:G.fy*e,na:G.na*e};}

// ---------------------------------------------------------------- Texte (Englisch, schwarzer Humor)
function beastTexts(e){const b=e.beast.name,h=e.hname,sp=e.spot==='ohr'?'ear':'nose';
 if(e.how==='shake'){e.title=e.spot==='ohr'?'Shaken off the ear':'Shaken off the nose';e.line1=h+' hangs off '+b+"'s "+sp+':';
  e.line3=e.kill?'it lands like laundry and does not get up.':'half a ton of head, swung like a rag. The dog learns to fly, briefly.';}
 else if(e.how==='toss'){e.title=e.over?'Over the back':'Tossed aside';e.line1=b+' gets a horn under '+h+':';
  e.line3=e.kill?'it goes up a dog and comes down as something else.':e.over?'one flick of the neck. The dog sees the whole arena, upside down.':'flung aside like an old boot. The boot was luckier.';}
 else if(e.how==='bgrip'){e.title=e.catchIt?'Caught in the charge':'The bear takes the head';e.line1=e.catchIt?h+' meets '+b+' standing up:':h+' rises and takes '+b+' by the head:';
  e.line3='paws on the neck, teeth in the nose. The Romans paid good money for this.';}
 else{e.title=e.kill?'Horn through the bear':'Horn in the '+PART_EN[e.part];e.line1=b+' rips a horn up into '+h+"'s "+PART_EN[e.part]+':';
  e.line3=e.kill?'the bear stops holding anything. Standing up was the mistake.':'standing up was a tactical choice with a downside.';}}
const INTRO_Q=['Half a ton of bad mood, and all of it has noticed you.','He has never lost a fight. He has also never had one. Details.','The crowd cheers. The bull takes it personally.',
 'Somewhere a butcher sharpens a knife and waits. Patiently.'];

// ---------------------------------------------------------------- Aufbau: Tier gegen Stier
function beastMake(o){const b=o.bull||o.victim,h=o.attacker,how=SC[o.how]?o.how:h?.bear?'bgrip':'shake',F=SC[how],D=b.stier||b.D,A=L.actorOf(b,'stand');
 A.wounds=(b.wounds||[]).map(w=>({...w}));
 const e={kind:'bullBeast',how,spot:o.spot==='ohr'?'ohr':'nase',over:o.over!==false,catchIt:o.how2==='catch'||o.catchIt,part:PART_EN[o.part]?o.part:'bauch',grip:o.grip!==false,
  g:b.g,team:b.team,bullF:b,A,D,col:D.appearance.colors,face:1,beast:{name:b.g?.name||D.name||'The bull'},hname:h?.g?.name||(how[0]==='b'?'The bear':'The dog'),
  kill:!!o.kill,preview:!!o.preview,onEnd:o.onEnd||null,t:0,imp:F.imp,len:F.len+(o.kill?.6:0),pxcm:F.pxcm,sz:L.sizeOf(b),parts:[],stains:[],shake:0,flash:0,ev:{},
  seed:(Math.random()*1e5)|0,side:o.side||(Math.random()<.5?1:-1)};
 const k=e.pxcm*CM,u=k*e.sz;e.k=k;e.u=u;
 if(how==='shake'||how==='toss'){const d=dogClone(h);e.dogA=d;e.sa=d.P.sz||1;}
 else{e.bearA=bearActor(h,how==='bgore'?'rear':'stand');e.bk=k;e.bsz=e.bearA.P?.sz||1;}
 // Kamera einmal je Aufnahme fest (Bezug: Haltung im Augenblick des Geschehens); danach bewegt sich nur das Tier
 try{C.step(A,0,0);}catch{}
 if(how==='shake'){const Rg=rigAt(A,.45,0),[nx,ny]=headPoint(Rg,A.SH,e.spot);e.bx=88-nx*u;e.by=Math.min(FH-5,52-ny*u);}
 else if(how==='toss'){const Rg=rigAt(A,0,0),[nx]=headPoint(Rg,A.SH,'nase');e.bx=86-nx*u;e.by=FH-8;
  e.uC=.08;e.uR=.85;e.s1=e.imp-e.uR*JK;e.tC=e.s1+e.uC*JK;e.tipI=tipAtU(e,e.uC,1);}
 else{const Rg=rigAt(A,0,0),[nx]=headPoint(Rg,A.SH,'nase');e.bx=70-nx*u;e.by=FH-6;const B=BB();
  // Bär im Griff: seine Brust liegt K.GRIPX Einheiten vor der Stirn (wie in der Arena); Horn in den Bauch: der Bauch sitzt im Augenblick des Treffers auf der Hornspitze
  const T0=bearActor(h,'rear');bearOver(T0,1,.3);try{B.step(T0,0,0);}catch{}const BR=B.rig(T0,0),kb=e.bk*e.bsz;
  if(how==='bgrip'){const Rh=rigAt(A,.6,0),[fx]=headPoint(Rh,A.SH,'nase'),[cx]=B.anchor(BR,'brust');e.bearX=e.bx+fx*u+(K.GRIPX||4)*u+cx*kb;}
  else{// Bauch des Bären (er steht auf dem Boden): der Augenblick im Ruck, in dem die Hornspitze auf seiner Höhe ist, wird der Treffer; der Bär steht so, dass sie dort trifft
   const rear=true,T1=e.bearA;// immer aufgerichtet: auf allen vieren reicht das Horn nicht an den Bauch (Kopf tief höchstens rund 80 cm)
   if(rear)bearOver(T1,1,.3);const [ax,ay]=B.anchor(rear?BR:B.rig(T1,0),'bauch'),by=e.by+ay*kb;let best=null;
   for(let i=0;i<=20;i++){const uu=i/20,p=tipAtU(e,uu,.95),d=Math.abs(p.y-by);if(!best||d<best.d)best={uu,d,p};}
   e.uC=Math.max(.15,best.uu);e.s1=e.imp-e.uC*JK;e.tipI=tipAtU(e,e.uC,.95);e.bearX=e.tipI.x+ax*kb+1;e.bellyL=[(e.bearX-e.tipI.x)/kb,(e.tipI.y-(Math.round(e.by)+1))/kb];e.bellyD=Math.round(by-e.tipI.y);}}// Wunde dort, wo das Horn eintritt (bellyD: so viele Bildpunkte über dem Bauchpunkt des Skeletts)
 beastTexts(e);try{e.portrait=L.portrait(b,L.actorOf(b,'stand'));}catch{e.portrait=null;}return e;}

// ---------------------------------------------------------------- Ablauf
function blood(e,x,y,n,v,dir,spread=1,col=null,life=1.4){for(let i=0;i<n;i++){const an=dir+rnd(-.8,.8)*spread,sp=rnd(.3,1)*v;e.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:rnd(.5,life),s:Math.random()<.4?2:1,c:col});}}
function dust(e,x,y,n,up=1,vx0=0){for(let i=0;i<n;i++)e.parts.push({x:x+rnd(-6,6),y:y-rnd(0,2),vx:vx0+rnd(-.6,.6)*26,vy:-rnd(.2,1)*14*up,life:rnd(.5,1.1),s:Math.random()<.3?2:1,c:Math.random()<.5?'#8a7150':'#5a4630',dust:1});}
function stepParts(e,dt){const fl=e.floor||FH;for(let i=e.parts.length-1;i>=0;i--){const q=e.parts[i];
 if(q.steam){q.life-=dt;q.r+=dt*q.gr;q.vx*=Math.exp(-dt*1.6);q.vy=q.vy*Math.exp(-dt*1.6)-dt*5;q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.life<=0)e.parts.splice(i,1);continue;}
 q.vy+=(q.dust?34:170)*dt;q.vx*=q.dust?.96:1;q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;
 if(q.life<=0||q.y>FH+4||q.x<-4||q.x>FW+4||(!q.dust&&q.y>=fl&&q.vy>0)){if(!q.dust&&!q.c&&q.y<FH+2&&q.x>0&&q.x<FW&&e.stains.length<160)e.stains.push({x:q.x|0,y:Math.min(FH-1,Math.max(q.y|0,fl)),w:q.s+1});e.parts.splice(i,1);}}}
// Zustand des Stierkopfs je Szene: hl, jerk, sw (Drehung um das Genick)
function headState(e){const t=e.t,a=t-e.imp;
 if(e.how==='shake'){const in0=ease(t/.25),fade=a<0?1:1-ease(a/.35),ph=t*TAU*3,amp=.42*in0*fade;
  return {hl:.45*in0*fade,jerk:.35*in0*fade*Math.abs(Math.sin(ph))+(a>0?.5*Math.exp(-a*5)*Math.sin(Math.min(a*12,Math.PI)):0),sw:e.side*amp*Math.sin(ph)};}
 if(e.how==='toss'||e.how==='bgore'){const s1=e.s1,low=e.how==='toss'?ease(t/(s1-.2)):1,base=e.how==='bgore'?.95:1;
  if(t<s1)return {hl:base*low,jerk:0,sw:0};const uu=cl((t-s1)/JK),q=ease(uu),back=ease((t-s1-JK-.15)/.6);return {hl:lerp(base,.15,q)*(1-back),jerk:q*(1-back),sw:0};}
 // bgrip: der Kopf wird vom Bären heruntergezogen; der Stier ruckt im Takt dagegen
 const pull=ease((t-e.imp+.1)/.6);return {hl:lerp(.15,.62,pull),jerk:a>0?.18*Math.max(0,Math.sin(a*TAU*1.3)):0,sw:a>0?.16*Math.sin(a*TAU*.9):0};}
function beastStep(e,dt){e.t+=dt;const t=e.t,a=t-e.imp,A=e.A;
 try{C.step(A,dt,t);}catch{}A.ox=A.oz=0;const H=headState(e);headSet(A,H.hl,H.jerk,H.sw);
 if(once(e,'imp',e.imp)){e.shake=e.how==='bgrip'?3:e.how==='bgore'?4:2.5;e.flash=.18;const P=e.P||{x:90,y:50};
  if(e.how==='shake'){blood(e,P.x,P.y,10,70,-.6,1.3);try{C.expr(A,'snort',t);}catch{}}
  else if(e.how==='toss'){const q=e.tip||e.tipI;blood(e,q.x,q.y,8,60,-1.3,1);try{C.expr(A,'snort',t);}catch{}}
  else if(e.how==='bgrip'){dust(e,e.bearX-10,e.by,8,.6);try{C.expr(A,'white',t);}catch{}}
  else{blood(e,e.tipI.x,e.tipI.y,18,110,-1.2,1.1);e.bWound=1;try{C.expr(A,'toss',t);}catch{}}}
 if(e.how==='toss'&&once(e,'catch',e.tC)){const q=e.tip||e.tipI;blood(e,q.x,q.y,10,70,-1.4,1.1);e.shake=Math.max(e.shake,2);try{C.expr(A,'toss',t);}catch{}}
 // Bär richtet sich auf: der Griff beginnt, wenn er oben ist (Zeit gemessen, nicht vorgegeben)
 if(e.how==='bgrip'&&e.bearA){const B=BB(),up=e.bearA.mode==='rear'&&!B.moving(e.bearA);if(up&&e.upAt==null){e.upAt=t;const ni=t+.45;e.len+=ni-e.imp;e.imp=ni;}e.ee=e.upAt==null?0:ease((t-e.upAt)/.5);}
 // Hund an der Nase: Fetzen und Blut bei jedem Umkehrpunkt des Kopfs
 if(e.how==='shake'&&a<0&&t>.3){const n=Math.floor(t*6);if(n!==e.sn){e.sn=n;const P=e.P;if(P&&Math.random()<.6)blood(e,P.x,P.y,2,40,Math.random()*TAU,1,null,.8);}}
 // Bär: Bisse im Takt (0,75 s), Maul auf, Blut an Nase oder Hals; Stier schnaubt und zeigt das Weiße im Auge
 if(e.how==='bgrip'&&a>0){const n=Math.floor((a+.2)/.75);if(n!==e.bn){e.bn=n;e.bite=t;e.shake=Math.max(e.shake,1.5);const P=n%3===2&&e.neck?e.neck:e.P;if(P)blood(e,P.x,P.y,7,60,-1.3,1.4);if(n%2)try{C.expr(A,'snort',t);}catch{}}}
 if(e.how==='bgore'&&a>0&&e.bellyS&&e.bearA.mode!=='lie'){e.acc=(e.acc||0)+dt;if(e.acc>.08){e.acc=0;const P=e.bellyS;blood(e,P.x+rnd(-1,1),P.y,1,25,1.4,1);}}
 // Hund im Flug (nach dem Abschütteln bzw. Hochwerfen): Wurfbahn im Bild, Aufschlag mit Staub
 if(e.fly){const f=e.fly;f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt;if(f.y>=e.floor-1&&f.vy>0){f.y=e.floor-1;if(!f.down){f.down=1;f.vx*=.15;f.vy=0;f.vr=0;e.shake=Math.max(e.shake,2);dust(e,f.x,e.floor,10,.7);}else{f.vx*=Math.exp(-dt*8);}}}
 // Bär: richtet sich auf (bgrip), weicht nach dem Horn zurück und brüllt (bgore), tödlich bricht er zusammen
 if(e.bearA){const B=BB(),W=e.bearA;if(e.how==='bgrip'&&once(e,'rise',0)){B.pose(W,'rear');}
  if(e.how==='bgore'&&e.kill&&once(e,'fall',e.imp+.9)){W.over=null;W.rate=3.4;B.pose(W,'lie');e.shake=3;}
  try{B.step(W,dt,t);}catch{}}
 stepParts(e,dt);e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);return e.t<e.len;}

// ---------------------------------------------------------------- Zeichnen
function paintBullLayer(e,bx,by,k,A){const q=gBull.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;let Rg=null;
 q.save();try{Rg=C.draw(q,A,Math.round(bx),Math.round(by),k,1,{time:e.t,noShadow:true,px:1/k});}finally{q.restore();}Rg=Rg||C.rig(A,e.t);
 L.oldWounds(q,e,Rg,Math.round(bx),Math.round(by),k*e.sz,1);L.torch(q);L.rimFast(gBull,.8);return Rg;}
function blit(cv,e,zoom){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,s=Math.max(W/FW,H/FH)*zoom,x0=Math.round(W/2-FW*s/2),y0=Math.round(H/2-FH*s/2),shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));return ctx;}
function parts(o,e){for(const p of e.parts){if(p.steam)continue;R(o,p.x,p.y,p.s,p.s,p.c||(p.s>1?'#7d150e':'#b8352a'));}}
// Hund (eigene Ebene): hängt am Maul (Griffziel), pendelt mit dem Kopf, fliegt nach dem Loslassen bzw. Hochwerfen, liegt nach dem Aufschlag
function paintDog(q,e,P,tip){const D=e.dogA,k=e.k,sa=e.sa,t=e.t,a=t-e.imp,G=e.floor-1;let ax,ay,tgt=null,rot=0,piv=null;
 if(e.how==='shake'){if(a<0){D.mode='grip';D.shaking=Math.max(0,.32-(t%.5)*.6);ax=P.x+30*k*sa;ay=Math.min(G,P.y+26*k*sa);tgt={x:(P.x-ax)*-1/(k*sa),y:(P.y-ay)/(k*sa)};rot=-.55*(e.Hs||0)*e.side;piv=P;
   e.dogAt={x:ax,y:ay,jaw:{x:P.x,y:P.y}};}
  else{if(!e.fly){const s=e.dogAt||{x:P.x+30*k*sa,y:P.y+20*k*sa};e.fly={x:s.x,y:s.y,vx:(22+16*Math.random())*k,vy:-(150+50*Math.random())*k,g:520*k,r:0,vr:6+3*Math.random()};}}}
 else{const ox=7*k*sa,oy=15*k*sa,lj=.42,x0=e.tipI.x+40*k*sa,tc=e.tC;
  if(t<tc-lj){D.mode='stalk';ax=x0;ay=G;e.dogAt={x:ax,y:ay};}
  else if(t<tc){const q=(t-(tc-lj))/lj,qq=ease(q),cx=e.tipI.x+ox,cy=Math.min(G,e.tipI.y+oy);D.mode='leap';ax=lerp(x0,cx,qq);ay=lerp(G,cy,qq)-Math.sin(q*Math.PI)*6*k*sa;rot=-.25*Math.sin(q*Math.PI);piv={x:ax,y:ay-12*k*sa};e.dogAt={x:ax,y:ay};}
  else if(a<0&&tip){D.mode='leap';ax=tip.x+ox;ay=Math.min(G,tip.y+oy);rot=.35*ease((t-tc)/(e.imp-tc));piv={x:tip.x,y:tip.y};e.dogAt={x:ax,y:ay};}
  else if(!e.fly){const s=e.dogAt;e.fly={x:s.x,y:s.y,vx:(e.over?-(45+25*Math.random()):26+16*Math.random())*k,vy:-(e.over?300:220)*k,g:520*k,r:0,vr:e.over?-7:6};}}
 if(e.fly){const f=e.fly;ax=f.x;ay=f.y;rot=f.down?0:f.r;piv={x:ax,y:ay-12*k*sa};D.mode=f.down?'down':'leap';D.clock=f.down?t:.2;D.duration=f.down?9:.5;if(f.down&&!e.dogDown){e.dogDown=t;}
  if(f.down)D.down=true;}
 D.clock=D.mode==='grip'?t:D.clock;D.gripTarget=tgt;D.mouthBlood=Math.min(1,.3+t*.2);
 q.save();if(rot&&piv){q.translate(piv.x,piv.y);q.rotate(rot);q.translate(-piv.x,-piv.y);}try{DOGS().draw(q,D,Math.round(ax),Math.round(ay),k,-1,{time:t,target:tgt,key:'st8bDog',noShadow:true});}catch{}q.restore();
 e.dogPos={x:ax,y:ay,mode:D.mode};}
// Bär (eigene Ebene): aufgerichtet, über den Nacken gebeugt, Maul im Takt der Bisse; nach dem Horn weicht er zurück und brüllt
function paintBear(q,e){const W=e.bearA,B=BB(),t=e.t,a=t-e.imp,kb=e.bk;let x=e.bearX,y=e.bearY??e.floor;
 if(e.how==='bgrip'){const ee=e.ee||0,mo=t-(e.bite??-9)<.25?.95:.3+.15*Math.sin(t*9);bearOver(W,ee,mo*Math.max(ee,.3));x+=(1-ee)*10*e.u;}
 else{const rec=a>0?ease(a/.3)*(e.kill?6:12)*e.pxcm-(a>.5&&!e.kill?ease((a-.5)/.8)*5*e.pxcm:0):0,roar=a>0?cl(a/.15)*(1-cl((a-1.4)/.4)):0;x+=rec;
  if(W.over&&W.mode!=='lie')bearOver(W,1,.3+.65*roar);else if(W.mode!=='lie')W.over={he:.35*roar,ne:.1*roar,mouth:.2+.75*roar,lip:roar,ear:-1};}
 let BR=null;try{BR=B.rig(W,t);B.draw(q,W,Math.round(x),Math.round(y),kb,-1,{time:t,noShadow:true,px:1/kb});}catch{}
 if(BR&&e.bellyL){const [ax,ay]=e.bellyL,bs=e.bsz*kb;e.bellyS={x:Math.round(x-ax*bs),y:Math.round(y+ay*bs)};}
 // Wunde im Bauch: dunkles Loch mit rotem Rand, Blutbahnen im Fell nach unten (nur wo der Bär ist)
 if(e.bWound&&e.bellyS&&W.mode!=='lie'){q.globalCompositeOperation='source-atop';const P=e.bellyS,n=Math.max(2,Math.round(3*e.pxcm*2));R(q,P.x-n/2,P.y-n/2,n,n,'#3a0806');R(q,P.x-n/2,P.y-n/2-1,n,1,'#9a1a12');const run=Math.min(18,Math.round(a*14));for(let j=0;j<run;j++){R(q,P.x-1,P.y+n/2+j,1,1,'#7a120c');if(j<run-3)R(q,P.x+1,P.y+n/2+j+2,1,1,'#8d1c13');}q.globalCompositeOperation='source-over';}
 e.bearPos={x,y};}
// oberster Bildpunkt des Stiers je Spalte (einmal je Bild, 160 × 104 Bildpunkte)
const TOP=new Int16Array(FW);
function topLine(cv){const d=cv.getContext('2d',SOFT).getImageData(0,0,FW,FH).data;for(let x=0;x<FW;x++){let y=0;while(y<FH&&d[(y*FW+x)*4+3]<100)y++;TOP[x]=y;}return TOP;}
function paintBeast(cv,e){gOver=cvs(gOver,FW,FH);gBull=cvs(gBull,FW,FH);gBeast=cvs(gBeast,FW,FH);const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;
 const A=e.A,k=e.k,u=e.u,pan=e.how==='shake'?ease((e.t-e.imp)/.7)*26:0,bx=e.bx-pan,by=e.by;e.floor=Math.round(by)+1;if(e.bearX!=null&&e.bearX0==null){e.bearX0=e.bearX;}
 o.drawImage(L.backdrop(e,Math.round(by)),0,0);for(const st of e.stains)if(st.y>=by-1)R(o,st.x,st.y,st.w,1,'#5d1a12');
 o.fillStyle='rgba(0,0,0,.35)';o.fillRect(Math.round(bx-30*u),Math.round(by)-1,Math.round(70*u),2);
 const Rg=paintBullLayer(e,bx,by,k,A),[nx,ny]=headPoint(Rg,A.SH,e.how==='shake'?e.spot:'nase'),P={x:Math.round(bx+nx*u),y:Math.round(by+ny*u)};e.P=P;e.Hs=Rg.thH-Rg.th;
 {const [hx,hy]=[lerp(Rg.nbx,Rg.sx,.3),lerp(Rg.nby,Rg.sy,.3)];e.neck={x:Math.round(bx+hx*u),y:Math.round(by+hy*u)};}
 const [tx,ty]=hornTipL(Rg,A,e.D),tip={x:bx+tx*u,y:by+ty*u};e.tip=tip;
 // Ebenen: Hund (über die Schulter geworfen und hinter dem Rücken gelandet: hinter dem Stier), Stier, Bär davor
 const q=gBeast.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 if(e.dogA){if(e.how==='shake'&&e.fly)e.fly.x-=0;paintDog(q,e,P,tip);}else if(e.bearA){if(e.how==='bgrip')e.bearX=e.bearX0-pan;paintBear(q,e);}
 const behind=e.dogA&&e.fly&&e.over&&e.how==='toss'&&e.fly.vy>0&&e.fly.x<bx+20*u;
 if(e.bearA){L.torch(q,.8);o.drawImage(gBeast,0,0);o.drawImage(gBull,0,0);o.save();o.beginPath();const top=topLine(gBull);for(let x=0;x<FW;x++)o.rect(x,0,1,top[x]+3);o.clip();o.drawImage(gBeast,0,0);o.restore();}
 else{if(behind)o.drawImage(gBeast,0,0);o.drawImage(gBull,0,0);if(!behind){L.torch(q,.8);o.drawImage(gBeast,0,0);}}
 parts(o,e);if(e.t>e.imp&&(e.how!=='bgrip'))o.drawImage(L.vign(.16,true),0,0);
 const ctx=blit(cv,e,1+.04*ease(e.t/3));L.finish(ctx,cv.width,cv.height,e,e.t-e.imp);}

// ---------------------------------------------------------------- Vorstellung (kind 'bullIntro')
function introMake(o){const b=o.bull||o.victim,D=b.stier||b.D,A=L.actorOf(b,'stand');A.wounds=(b.wounds||[]).map(w=>({...w}));let F;try{F=L.fitOf(b,A);}catch{F={k:.5*CM,cx:0,f:1,w:110,h:60};}
 const sd=Math.abs((D.seed||0)|0)+(b.g?.name?.length||0),name=b.g?.name||D.name||'The bull',kg=Math.round(D.weight||b.P?.mass||550);
 const e={kind:'bullIntro',g:b.g,team:b.team,bullF:b,A,D,col:D.appearance.colors,face:1,beast:{name},t:0,len:7.4,k:F.k*.92,fit:F,sz:L.sizeOf(b),bx:Math.round(92-F.cx*.92),by:84,
  seed:sd,ev:{},parts:[],stains:[],shake:0,flash:0,preview:!!o.preview,onEnd:o.onEnd||null,title:'Enter the bull',line1:name+', '+(D.breedName||'bull')+', '+kg+' kg:',line3:INTRO_Q[sd%INTRO_Q.length]};
 try{e.portrait=L.portrait(b,L.actorOf(b,'stand'));}catch{e.portrait=null;}return e;}
const WALK=1.6;
function puff(e,x,y,big){const n=big?4:2;for(let i=0;i<n;i++)e.parts.push({steam:1,x:x+rnd(-1,1),y:y+rnd(-1,1),vx:(big?rnd(18,32):rnd(8,16))*(Math.random()<.25?.5:1),vy:rnd(3,big?12:6),r:big?rnd(.8,1.6):rnd(.6,1.1),gr:big?rnd(3,5.5):rnd(2,3.5),life:big?rnd(1,1.6):rnd(.7,1.1),max:big?1.6:1.1});}
function introStep(e,dt){e.t+=dt;const t=e.t,A=e.A;
 if(once(e,'walk',0))try{C.go(A,'walk');}catch{}
 if(once(e,'stop',WALK-.25))try{C.go(A,null);}catch{}
 if(once(e,'ears',WALK+.3))try{C.expr(A,'ears',t);}catch{}
 if(once(e,'paw',WALK+.9))try{C.act(A,'paw');}catch{}
 if(once(e,'low',5.2))try{C.head(A,'low');}catch{}
 if(once(e,'snort',5.55)){try{C.expr(A,'snort',t);}catch{}e.burst=[5.65,6.25];}
 if(once(e,'tail',6.0))try{C.expr(A,'tail',t);}catch{}
 try{C.step(A,dt,t);}catch{}A.ox=A.oz=0;
 // Atem dampft: ruhiges Ausatmen alle 1,6 s, beim Schnauben zwei große Stöße aus beiden Nüstern
 if(e.nos){const br=Math.floor((t-.4)/1.6);if(t>WALK&&br!==e.br){e.br=br;puff(e,e.nos.x,e.nos.y,false);}
  for(const bt of e.burst||[])if(once(e,'b'+bt,bt)){puff(e,e.nos.x,e.nos.y,true);puff(e,e.nos.x-1,e.nos.y+1,true);e.shake=Math.max(e.shake,.8);}}
 // Scharren: zieht der Vorderhuf nah am Boden schnell nach hinten, fliegt Sand nach hinten unter den Bauch
 if(e.hoof){const h=e.hoof,v=(h.x-(e.hoofX??h.x))/dt;e.hoofX=h.x;if(v<-25&&h.y>e.by-4){for(let i=0;i<5;i++)e.parts.push({x:h.x+rnd(-2,2),y:e.by-rnd(0,2),vx:rnd(-90,-40),vy:-rnd(20,55),life:rnd(.5,1),s:Math.random()<.3?2:1,c:Math.random()<.5?'#a8905f':'#7d6646',dust:1});if(!e.ev['pawS'+Math.floor(t*2)]){e.ev['pawS'+Math.floor(t*2)]=1;e.shake=Math.max(e.shake,.6);}}}
 stepParts(e,dt);e.shake=Math.max(0,e.shake-dt*10);return t<e.len;}
// Tor links: dunkle Öffnung mit Steinrahmen und hochgezogenem Fallgitter (einmal je Aufnahme ins Hintergrundbild)
function gate(e){if(e.gateBg)return e.gateBg;const c=document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d');g.drawImage(L.backdrop(e,e.by),0,0);
 const x0=2,x1=46,top=14,by=e.by;g.fillStyle='#030202';g.fillRect(x0,top+8,x1-x0,by-top-8);for(let x=x0;x<x1;x++){const d=Math.abs(x-(x0+x1)/2)/((x1-x0)/2),yy=top+8-Math.round(Math.sqrt(Math.max(0,1-d*d))*8);g.fillRect(x,yy,1,top+8-yy);}
 for(let i=0;i<9;i++){const an=Math.PI+i/8*Math.PI,cx=(x0+x1)/2,cy=top+8,rx=(x1-x0)/2+3,ry=11;R(g,cx+Math.cos(an)*rx-2,cy+Math.sin(an)*ry-2,5,4,L.mixC('#3a3026','#4c3f32',hsh(i*3.7)));}
 for(let y=top+10;y<by;y+=6){R(g,x0-3,y,4,5,L.mixC('#2c241c','#3d3228',hsh(y)));R(g,x1-1,y,4,5,L.mixC('#2c241c','#3d3228',hsh(y+9)));}
 for(let x=x0+4;x<x1-2;x+=6)R(g,x,top+6,1,7,'#3b342c');R(g,x0+1,top+12,x1-x0-2,1,'#3b342c');for(let x=x0+4;x<x1-2;x+=6)R(g,x,top+13,1,2,'#6a5d4c');
 return e.gateBg=c;}
function paintIntro(cv,e){gOver=cvs(gOver,FW,FH);gBull=cvs(gBull,FW,FH);const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;
 const t=e.t,A=e.A,k=e.k,u=k*e.sz,walk=1-ease(t/WALK),bx=e.bx-walk*74,by=e.by;e.floor=by+1;
 o.drawImage(gate(e),0,0);o.fillStyle='rgba(0,0,0,.35)';o.fillRect(Math.round(bx-e.fit.w*.45),by-1,Math.round(e.fit.w*.9),2);
 const Rg=paintBullLayer(e,bx,by,k,A);
 // aus dem Dunkel des Tors: solange er im Tor steht, liegt sein hinterer Teil im Schatten
 if(walk>0){const q=gBull.getContext('2d',SOFT);q.globalCompositeOperation='source-atop';const G=q.createLinearGradient(30,0,62,0);G.addColorStop(0,'rgba(0,0,0,.85)');G.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=G;q.fillRect(0,0,FW,FH);q.globalCompositeOperation='source-over';}
 o.drawImage(gBull,0,0);
 {const [nx,ny]=headPoint(Rg,A.SH,'nuester');e.nos={x:bx+nx*u,y:by+ny*u};const lg=Rg.legs?.find(l=>l.front&&l.near)||Rg.legs?.[3];if(lg)e.hoof={x:bx+lg.fx*u,y:by+lg.fy*u};}
 parts(o,e);
 // Dampf: weiche Wolken im Raster (Punktmuster statt Durchsichtigkeit, je dünner desto lichter)
 for(const p of e.parts){if(!p.steam)continue;const al=cl(p.life/p.max)*.62,r=p.r,n=Math.ceil(r);for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){const d=(x*x+y*y)/(r*r);if(d>1)continue;const dens=al*(1-d*.7);
  if(hsh((p.x+x|0)*7.1+(p.y+y|0)*3.3+((t*12)|0))>dens)continue;R(o,p.x+x,p.y+y,1,1,d<.3?'#f2efe6':'#d9d4c8');}}
 o.drawImage(L.vign(.2),0,0);const ctx=blit(cv,e,1+.05*ease(t/e.len));L.finish(ctx,cv.width,cv.height,e,t-WALK-.4);}

// ---------------------------------------------------------------- Auslösen im Kampf
K.tierShot=function(how,b,V,o={}){if(T.bullBeastOff||!K.shot||!b?.stier||!V)return false;const pose=V.bear?(V.fig?.mode==='rear'?'rear':'stand'):undefined;
 try{return K.shot('bullBeast',b,V,{how,pose,...o,how2:o.how});}catch{return false;}};
// Vorstellung: nach einer Viertelsekunde Kampfzeit das erste Rind der Seite A (nur wenn der Editor es zulässt; in Serien ist K.shot leer)
const basePost=K.postStep;K.postStep=function(bt,dt){basePost?.apply(this,arguments);if(T.bullIntroOff||!K.shot||!bt||bt._intro)return;if((bt.time-(bt.startTime||0))<.25)return;bt._intro=1;
 const B=bt.actors.find(a=>a.stier&&a.team===0&&!a.g.dead);if(B)try{K.shot('bullIntro',B,null,{});}catch{}};

// ---------------------------------------------------------------- Umleitungen (nur für 'bullBeast' und 'bullIntro')
const OWN={bullBeast:[beastStep,paintBeast,beastMake],bullIntro:[introStep,paintIntro,introMake]};T.BULL_TIER_KINDS=Object.keys(OWN);
const baseMake=T.make;T.make=function(o){const F=OWN[o?.kind];return F?F[2](o):baseMake.apply(this,arguments);};
const baseStepEntry=T.stepEntry;T.stepEntry=function(e,dt){const F=OWN[e?.kind];return F?F[0](e,dt):baseStepEntry.apply(this,arguments);};
const baseStep=T.step;T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur,F=OWN[e?.kind];if(!F)return baseStep.apply(this,arguments);
 if(F[0](e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
const basePaint=T.paint;T.paint=function(cv,e=T.cur){const F=OWN[e?.kind];if(!F)return basePaint.apply(this,arguments);if(!cv)return false;const t0=performance.now();F[1](cv,e);T.ms=(T.ms||0)*.9+(performance.now()-t0)*.1;return true;};
// Für Tests: Stelle am Stier, Hund, Bär, Hornspitze, Ebene des Stiers
T.bullBeastProbe=e=>({a:e.t-(e.imp??0),P:e.P?{...e.P}:null,tip:e.tip?{x:+e.tip.x.toFixed(1),y:+e.tip.y.toFixed(1)}:null,tipI:e.tipI||null,dog:e.dogPos||null,jaw:e.dogAt?.jaw||null,bear:e.bearPos||null,belly:e.bellyS||null,
 nos:e.nos?{x:+e.nos.x.toFixed(1),y:+e.nos.y.toFixed(1)}:null,hoof:e.hoof||null,fly:e.fly?{...e.fly}:null,steam:e.parts.filter(p=>p.steam).length,sand:e.parts.filter(p=>p.dust).length});
T.bullBeastLayer=()=>gBull;
})();
