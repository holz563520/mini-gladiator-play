'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHMEN „KATZE GEGEN STIER“ UND „STIER GEGEN STIER“ (ST8c): kind 'bullCat' (Katze auf Rücken und Nacken, Bocken und Abwerfen, gegen die Mauer) und 'bullBull' (Stirn an Stirn, Hörner drehen, Flankenstoß) an TIER_SHOTS.
// =====================================================================================================
// · Grundlage ST8b (stier-tier-nah.js): Bühne, Licht, Einblendung und Kopfbild aus ST8a über T.STIER_WUNDE_LIB; Bild 160 × 104, Texte Englisch, schwarzer Humor.
// · Alle Tiere aus ihren echten Zeichnern: Stier STIER.draw (Fell, Hörner, Hornbruch, alle Wunden aus der Arena), Katze KATZE.draw im Maßstab des Stiers
//   (dasselbe Verhältnis wie in der Arena: Katze K.SCALE, Rind STIER.K.SCALE). Bewegt wird nur über die Hebel, die die Tiere in der Arena haben:
//   Rind hl (Kopf senken), jerk (Ruck), thH (Drehung des Kopfs um das Genick), rear (vorn hoch, ST3d), kick (Hinterhuf), go/back/turn (Beine, Wenden über die Vorderansicht);
//   Katze a.over (Lage auf dem Rücken wie ST4c: Bauch auf der Rückenlinie, Maul auf der Stelle, Pranken, Maul, Krallen), pose 'side' im Flug und am Boden.
// · Echtes Tier als Maßstab: Löwen an Büffeln und Tiger an Gaur springen von hinten auf, krallen sich in die Haut und arbeiten sich zum Nacken vor; das Rind bockt
//   (vorn hoch, hinten aus), reißt den Kopf mit dem Horn nach hinten und rennt mit dem Reiter gegen die Mauer. Stiere (Togyu, Korida): kurzer Anlauf im Trab,
//   Stirn an Stirn, Hörner verhakt, Schieben aus der Hinterhand, Hörner drehen, der Verlierer wirft sich herum und zeigt die Flanke, das Horn fährt hinein.
// · Regel 13: jede Figur auf eigener Ebene (boden, rivale, stier, katze, teilchen; alle 160 × 104, durchsichtig), feste Maße (Bildpunkte je cm je Szene),
//   benannte Schlüsselhaltungen (T.bullRivalKeys), Bildfolgen als ZIP (T.bullRivalFolge, im Editor „Ebenen als ZIP“). Kein Mann im Bild: darum keine Rüstung
//   (dist/nah-ruestung.js malt nur Menschen; die Ebenen folgen derselben Ordnung wie dist/stier-ebenen.js).
// · TIER_SHOTS.play({kind:'bullCat', bull, cat, how:'ride'|'buck'|'wall', spot:'kruppe'|'ruecken'|'nacken', out:'front'|'back'|'hook' (buck) | 'crush'|'fly'|'hold' (wall), kill})
//   TIER_SHOTS.play({kind:'bullBull', bull, rival, how:'clash'|'twist'|'flank', part, kill, push:+1|-1}). Solange sie laufen, steht die Kampfzeit. Nur Darstellung.
// · Auslösen: stier-stiere.js ruft K.xShot im Bild des Geschehens (Aufprall, Horn im Hals, Horn in der Flanke); Katzen über K.postStep im Bild, in dem der
//   Zähler in stier-tiere.js springt (aufgesprungen, abgeworfen, Mauer). Ob gezeigt wird, entscheidet der Kampf-Editor über K.shot (in Serien leer).
// Notausschalter: ?stierRivaleNah=0 (TIER_SHOTS.bullRivalOff), auch über ?stierNahaufnahme=0.
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS,C=window.STIER,K=C?.K,L=T?.STIER_WUNDE_LIB;if(!M||!T||!C||!K||!L)return;
T.bullRivalOff=false;try{const q=new URLSearchParams(location.search);if(q.get('stierNahaufnahme')==='0'||q.get('stierRivaleNah')==='0')T.bullRivalOff=true;}catch{}
const FW=160,FH=104,TAU=Math.PI*2,CM=C.CM,JK=.22;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,hsh=L.hsh;
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const SOFT={willReadFrequently:true};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
const once=(e,k,at)=>e.ev[k]||e.t<at?false:(e.ev[k]=1);
const KZ=()=>window.KATZE,KK=()=>window.KATZE?.K;
let gOver=null;const LAY={};
const lay=n=>{let c=LAY[n];if(!c)c=LAY[n]=mk(FW,FH);const q=c.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;return q;};
// Ebenen je Art, von hinten nach vorn (Regel 13)
const EBN={bullCat:['boden','stier','katze','teilchen'],bullBull:['boden','rivale','stier','teilchen']};T.BULL_RIVAL_LAYERS=EBN;

// ---------------------------------------------------------------- Punkte am Rind (System des Zeichners, Seitenansicht; wie stier-tier-nah.js und stier-tiere.js)
function headSet(A,hl,jerk,sw){A.hl=hl;A.jerk=jerk;A.thH=A.th+(sw||0);}
const HC=Math.cos(-.8),HS=Math.sin(-.8);
function hornTipL(Rg,A){const SH=A.SH,D=A.cat,P0=C.hornCurve(SH,D.appearance.horn||1),fr=A.hornBr?.r??1,P=fr<1?C.hornCut(P0,fr):P0,q=P[P.length-1],a=q[0]+.62*q[2],b=-q[1]+.24*q[2];
 const x=-1.2+HC*a-HS*b,y=-5.6+HS*a+HC*b,co=Math.cos(Rg.he)*SH.headS,si=Math.sin(Rg.he)*SH.headS;return [Rg.hcx+co*x+si*y,Rg.hcy-si*x+co*y];}
// Stirn (wie frontOf in stier-kampf.js) und Hals unter dem Ohr; der Kopf dreht sich um das Genick (thH): x verkürzt sich, y wandert mit DK
function swing(Rg,x,y){const d=Rg.thH-Rg.th,nl=x-Rg.nbx;return [Rg.nbx+nl*Math.cos(d),y+C.DK*nl*Math.sin(d)];}
const browL=(Rg,SH)=>swing(Rg,Rg.hcx+Math.cos(Rg.he)*5*SH.headS,Rg.hcy-Math.sin(Rg.he)*5*SH.headS);
const neckL=Rg=>[lerp(Rg.nbx,Rg.sx,.32),lerp(Rg.nby,Rg.sy,.32)+1.5];
const tipL=(Rg,A)=>{const [x,y]=hornTipL(Rg,A);return swing(Rg,x,y);};
// Rückenlinie (wie backLocal in stier-tiere.js): u 0 Hüfte … 1 Schulter
function backL(Rg,SH,u){const bk=SH.bulk,su=u*u*(3-2*u);
 const rt=(9.8+2.2*su*SH.chest)*bk+SH.wither*Math.exp(-Math.pow((u-.88)/.14,2))+5.5*SH.hump*Math.exp(-Math.pow((u-.92)/.13,2))-.7*Math.sin(Math.PI*cl((u-.2)/.5,0,1));
 return [Rg.hx+Rg.L*Rg.Tx*u+Rg.Nx*rt,Rg.hy+Rg.L*Rg.Ty*u+Rg.Ny*rt];}
// Bildpunkt eines Rindpunkts (fc +1 Blick nach rechts, −1 nach links: der Zeichner spiegelt die Seitenansicht wie in der Arena)
const scr=(e,X,p)=>({x:X.bx+X.fc*p[0]*X.u,y:X.by+p[1]*X.u});

// ---------------------------------------------------------------- Rinder der Aufnahme
function bullOf(b,face){const A=L.actorOf(b,'stand');A.wounds=(b.wounds||[]).map(w=>({...w}));if(face<0){A.th=A.thH=A.thT=Math.PI;}try{C.step(A,0,0);}catch{}
 return {b,A,D:b.stier||b.D,SH:A.SH,sz:L.sizeOf(b),fc:face,bx:0,by:0,u:1,ox:A.ox||0,R:null,hl:0,jerk:0,sw:0,wounds:[]};}
// Beine laufen lassen und den Körper so weit verschieben, wie sie laufen (wie stier-kampf.js: b.x += Δox · u), Kopfhaltung danach
function moveBull(X,dt,t){const A=X.A;try{C.step(A,dt,t);}catch{}const d=(A.ox||0)-X.ox;X.ox=A.ox||0;X.bx+=d*X.u;A.oz=0;headSet(A,X.hl,X.jerk,X.sw);}
function paintBull(q,e,X){let Rg=null;q.save();try{Rg=C.draw(q,X.A,Math.round(X.bx),Math.round(X.by),e.k,1,{time:e.t,noShadow:true,px:1/e.k});}finally{q.restore();}Rg=Rg||C.rig(X.A,e.t);X.R=Rg;
 try{L.oldWounds(q,{A:X.A},Rg,Math.round(X.bx),Math.round(X.by),X.u,X.fc);}catch{}
 // neue Wunden dieser Aufnahme: an einem Punkt des Skeletts (folgt der Bewegung), dunkler Kern, Blut läuft nach unten
 for(const w of X.wounds){const P=w.at(e,X);if(!P)continue;const age=e.t-w.t0,n=Math.max(2,Math.round(w.n||3));R(q,P.x-n/2,P.y-n/2,n,Math.max(1,n-1),'#3f0806');R(q,P.x-n/2,P.y-n/2-1,n,1,'#a01d14');
  const run=Math.min(w.run||14,Math.round(age*16));for(let j=0;j<run;j++)R(q,P.x+(j>4?1:0),P.y+n/2+j,1,1,j>run-2?'#5a0c08':'#7f130d');}
 return Rg;}
function light(q,cv){L.torch(q);L.rimFast(cv,.8);}

// ---------------------------------------------------------------- Teilchen (wie ST8b)
function blood(e,x,y,n,v,dir,spread=1,life=1.4){for(let i=0;i<n;i++){const an=dir+rnd(-.8,.8)*spread,sp=rnd(.3,1)*v;e.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:rnd(.5,life),s:Math.random()<.4?2:1});}}
function dust(e,x,y,n,up=1,vx0=0,col){for(let i=0;i<n;i++)e.parts.push({x:x+rnd(-5,5),y:y-rnd(0,2),vx:vx0+rnd(-.6,.6)*26,vy:-rnd(.2,1)*14*up,life:rnd(.5,1.1),s:Math.random()<.3?2:1,c:col||(Math.random()<.5?'#8a7150':'#5a4630'),dust:1});}
function stepParts(e,dt){const fl=e.floor||FH;for(let i=e.parts.length-1;i>=0;i--){const p=e.parts[i];p.vy+=(p.dust?34:170)*dt;p.vx*=p.dust?.96:1;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
 if(p.life<=0||p.y>FH+4||p.x<-4||p.x>FW+4||(!p.dust&&p.y>=fl&&p.vy>0)){if(!p.dust&&p.y<FH+2&&p.x>0&&p.x<FW&&e.stains.length<160)e.stains.push({x:p.x|0,y:Math.min(FH-1,Math.max(p.y|0,fl)),w:p.s+1});e.parts.splice(i,1);}}}
function paintParts(q,e){for(const p of e.parts)R(q,p.x,p.y,p.s,p.s,p.c||(p.s>1?'#7d150e':'#b8352a'));}
// Sand hinter den Hinterhufen beim Stemmen und Schieben
function hindSand(e,X,n){const lg=X.R?.legs;if(!lg)return;for(const l of lg){if(l.front)continue;const p=scr(e,X,[l.fx,l.fy]);dust(e,p.x,p.y,n,.6,-X.fc*rnd(20,45),Math.random()<.5?'#a8905f':'#7d6646');}}

// ---------------------------------------------------------------- Katze auf dem Rind (Lage wie stepRide in stier-tiere.js)
const BELLY=()=>K.RIDEO?.belly??7.5,SPOT_U={kruppe:.16,ruecken:.52,nacken:.9};
function catOf(c,o){const F=KZ(),D=c?.katze?.appearance?c.katze:F.create(o.catBreed||(F.BREEDS.some(b=>b.id==='lion')?'lion':F.BREEDS[0].id)),fig=F.actor(D,'crouch');fig.SH=c?.fig?.SH||F.shapeOf(D);fig.facing=1;
 try{F.snap(fig,'crouch');F.step(fig,0,0);}catch{}return {c,D,fig,name:c?.g?.name||D.name||'The cat',sz:F.szOf(D,fig.SH)};}
// Maßstab: Katze und Rind im selben Verhältnis wie in der Arena
function catScale(e){const kc=e.pxcm*(KZ().CM||CM);e.kc=kc;e.cs=e.Cat.sz*kc;}// echte Größe: Bildpunkte je cm wie beim Stier (Löwe rund 1,2 m Schulterhöhe gegen 1,4–1,5 m beim Kampfstier)
function uAt(e,X,x){const a=scr(e,X,backL(X.R,X.SH,0)),b=scr(e,X,backL(X.R,X.SH,1)),d=b.x-a.x;return Math.abs(d)<1?.5:(x-a.x)/d;}
// Lage auf dem Rücken: Maul auf der Stelle u, Bauch auf der Rückenlinie unter der Mitte der Katze, geneigt wie der Rücken
function rideAt(e,u,O){const X=e.Xa,F=KZ(),fig=e.Cat.fig;const Rg=X.R||C.rig(X.A,e.t);X.R=Rg;
 const a=backL(Rg,X.SH,0),b=backL(Rg,X.SH,1),tilt=Math.atan2(-(b[1]-a[1]),Math.abs(b[0]-a[0]));fig.over={...O,z:0,p:(O.p||0)+tilt*.8};try{fig._R=F.rig(fig,e.t);}catch{}
 const r=fig._R,cs=e.cs,mo=r?(r.hcx+2)*cs:20*cs,M0=scr(e,X,backL(Rg,X.SH,u)),cx=M0.x-mo,uc=cl(uAt(e,X,cx),0,1),W=scr(e,X,backL(Rg,X.SH,uc)),bl=r?(r.hy+r.sy)/2+BELLY():0;
 return {x:cx,y:W.y-bl*cs,mouth:{x:M0.x,y:M0.y},uc};}
// Haltung auf dem Rücken (K.RIDEO aus ST4c): geduckt, flach, Krallen in der Haut, Kopf tief; Biss: Kopf hinunter, Maul auf; Kriechen: Pranken im Wechsel
function rideO(e,bd,crawl,hold){const t=e.t,O=K.RIDEO||{p:0,ne:-.22,he:-.12};return {p:O.p||0,ne:(O.ne??-.22)-.18*bd,he:(O.he??-.12)-.15*bd,mouth:bd>0?.95:.3,lip:1,ear:-1,claws:1,lash:.5+.5*hold,
 nx:3+2*hold+(crawl?2.4*Math.sin(t*8):0),ny:3,fx:2+2*hold+(crawl?2.4*Math.sin(t*8+Math.PI):0),fy:3};}
function paintCat(q,e){const C0=e.Cat,F=KZ(),fig=C0.fig;let x,y,rot=0;
 if(e.cfly){const f=e.cfly;x=f.x;y=f.y;rot=f.down?0:f.r;fig.over=f.down?(e.kill?{mouth:.6,ear:-1,lip:.6}:{mouth:.5,ear:-1,lip:1,lash:1}):{z:0,ear:-1,mouth:.8,lip:1,lash:1,claws:1,nx:8,ny:-5,fx:6,fy:-4,p:-.1};}
 else if(e.leap){const L0=e.leap;x=L0.x;y=L0.y;rot=L0.r||0;fig.over=L0.O;}
 else{const P=e.ride;x=P.x;y=P.y;}
 if(e.squash>0){q.save();const wx=e.wallX;q.translate(wx,0);q.scale(1-.22*e.squash,1);q.translate(-wx,0);}
 q.save();if(rot){const r=fig._R,cx=r?x+(r.hx+r.sx)/2*e.cs:x,cy=r?y+(r.hy+r.sy)/2*e.cs:y-10*e.cs;q.translate(cx,cy);q.rotate(rot);q.translate(-cx,-cy);}// Drehung um die Körpermitte
 try{fig._R=F.draw(q,fig,Math.round(x),Math.round(y),e.kc,1,{time:e.t,noShadow:true,px:1/e.kc})||fig._R;}catch{}q.restore();if(e.squash>0)q.restore();
 e.catPos={x:Math.round(x),y:Math.round(y)};}

// ---------------------------------------------------------------- Aufbau: Katze gegen Stier
const SCC={ride:{pxcm:.34,len:4.4},buck:{pxcm:.34,len:3.9},wall:{pxcm:.3,len:3.6}};
function catTexts(e){const b=e.beast.name,c=e.Cat.name;
 if(e.how==='ride'){e.title=e.spot0==='hop'?'A passenger with claws':'Cat on the back';e.line1=c+' lands on '+b+"'s back:";e.line3='claws in the hide, teeth working up to the neck. The bull did not order a rider.';}
 else if(e.how==='buck'){e.line1=b+' bucks '+c+' off:';
  if(e.out==='hook'){e.title='Horn over the shoulder';e.line3=e.kill?'the head snaps back and the horn goes in deep. The ride is over for good.':'the head snaps back and a horn finds the rider. Riding on the neck has a downside.';}
  else if(e.out==='front'){e.title='Bucked over the head';e.line3=e.kill?'over the horns and into the sand. The cat does not get up.':'the hind end goes up, the cat goes over the horns. Gravity takes it from there.';}
  else{e.title='Off the back end';e.line3=e.kill?'off the back and onto its neck. That was the last ride.':'it slides off like a sack off a cart. The sack is furious.';}}
 else{e.line1=b+' runs for the wall with '+c+' aboard:';
  if(e.out==='crush'){e.title='Crushed against the wall';e.line3=e.kill?'neck, cat, stone. In that order. The cat stays where it fell.':'neck, cat, stone. In that order.';}
  else if(e.out==='fly'){e.title='Into the wall';e.line3=e.kill?'the bull stops at the wall. The cat does not, and then stops for good.':'the bull stops at the wall. The cat does not.';}
  else{e.title='Still aboard';e.line3='claws to the knuckle. The wall loses, the cat stays.';}}}
function catMake(o){const b=o.bull||o.victim,how=SCC[o.how]?o.how:'ride',F=SCC[how],Xa=bullOf(b,1),c=o.cat||o.attacker||null;
 const spot=o.spot||c?.kride?.spot||(how==='wall'?'nacken':how==='buck'?'nacken':'ruecken');
 let out=o.out;if(how==='buck'&&!['front','back','hook'].includes(out))out=spot==='kruppe'?'back':spot==='nacken'&&Math.random()<.4?'hook':Math.random()<.5?'front':'back';
 if(how==='wall'&&!['crush','fly','hold'].includes(out))out=spot==='nacken'?'crush':'fly';
 const e={kind:'bullCat',how,out,spot:SPOT_U[spot]?spot:'ruecken',g:b.g,team:b.team,bullF:b,Xa,A:Xa.A,D:Xa.D,beast:{name:b.g?.name||Xa.D.name||'The bull'},Cat:catOf(c,o),
  kill:!!o.kill,preview:!!o.preview,onEnd:o.onEnd||null,t:0,len:F.len+(o.kill?.4:0),pxcm:F.pxcm,parts:[],stains:[],shake:0,flash:0,ev:{},seed:(Math.random()*1e5)|0,squash:0};
 e.k=e.pxcm*CM;Xa.u=e.k*Xa.sz;e.spot0=o.how2||'leap';
 // Kamera fest: der Stier steht mittig, Boden unten; an der Mauer läuft er von links ins Bild bis an die Mauer rechts
 try{C.step(Xa.A,0,0);}catch{}const R0=C.rig(Xa.A,0),mid=(R0.hx+R0.sx)/2;Xa.R=R0;
 if(how==='wall'){e.wallX=146;e.by=FH-16;const br=browL(R0,Xa.SH);Xa.bx=e.wallX-br[0]*Xa.u-92;}else{e.by=FH-16;Xa.bx=Math.round(84-mid*Xa.u);}
 // Boden über der Titelleiste: was dort liegt, bleibt sichtbar
 Xa.by=e.by;e.floor=e.by+1;
 catScale(e);
 if(how==='ride'){e.imp=.78;e.u0=SPOT_U.ruecken*.75;}
 else if(how==='buck'){e.b0=.5;e.imp=e.b0+.8+(out==='front'?.6:.2);if(out==='hook')e.imp=e.b0+.8+.2;}
 else{// im Galopp anlaufen lassen (Beine laufen schon), Zeitlupe bis zum Aufprall
  try{C.go(Xa.A,'gallop');C.head(Xa.A,'low');for(let i=0;i<150;i++)C.step(Xa.A,1/60,-3+i/60);}catch{}Xa.ox=Xa.A.ox||0;e.slow=.32;e.imp=null;}
 e.uR=SPOT_U[e.spot];catTexts(e);try{e.portrait=L.portrait(b,L.actorOf(b,'stand'));}catch{e.portrait=null;}return e;}

// ---------------------------------------------------------------- Ablauf: Katze gegen Stier
function throwCat(e,vx,vy,vr){const P=e.ride||{x:e.catPos?.x||80,y:e.catPos?.y||50};e.cfly={x:P.x,y:P.y,vx,vy,g:330,r:0,vr};e.ride=null;e.thrownAt=e.t;}// im Flug gespreizt (Pranken vorn, Krallen aus), erst bei der Landung auf die Seite
function catStep(e,dt){e.t+=dt;const t=e.t,X=e.Xa,A=X.A;let sdt=dt;
 if(e.how==='wall'){if(e.imp==null||t<e.imp+.15)sdt=dt*e.slow;else sdt=dt*lerp(e.slow,1,ease((t-e.imp-.15)/.4));}
 // Hebel des Rinds je Szene
 let hl=0,jerk=0;A.rear=0;A.kick=0;A.kickLeg=2;
 if(e.how==='ride'){const a=t-e.imp;hl=a>0?.15+.12*Math.max(0,Math.sin(a*5)):0;jerk=a>0&&a<.4?.4*Math.sin(Math.PI*a/.4):0;
  // ein Bocken nach dem dritten Biss: der Reiter hält
  const bq=t-2.7;if(bq>0&&bq<.8){const q=bq%.8;if(q<.4)A.rear=.3*Math.sin(Math.PI*q/.4);else A.kick=Math.sin(Math.PI*(q-.4)/.4);jerk=q<.4?.35*Math.sin(Math.PI*q/.4):0;}}
 else if(e.how==='buck'){const s=t-e.b0;if(s>0&&(!e.thrownAt||t-e.thrownAt<.5)){const q=s%.8;if(q<.4){A.rear=.36*Math.sin(Math.PI*q/.4);jerk=.4*Math.sin(Math.PI*q/.4);hl=lerp(.25,-.05,Math.sin(Math.PI*q/.4));}
   else{A.kick=Math.sin(Math.PI*(q-.4)/.4);hl=lerp(.25,.6,Math.sin(Math.PI*(q-.4)/.4));}}
  if(e.out==='hook'&&s>.8){const q=s-.8;if(q<.4)jerk=Math.max(jerk,.75*Math.sin(Math.PI*cl(q/.3)));}}
 else{if(e.imp==null){hl=.35;}else{const k=t-e.imp;hl=lerp(.35,.8,ease(k/.25))*(1-ease((k-.6)/.6));}}
 X.hl=hl;X.jerk=jerk;X.sw=0;
 if(e.how==='wall'&&e.imp==null){moveBull(X,sdt,t);const Rg=C.rig(A,t),fx=Math.max(scr(e,X,browL(Rg,X.SH)).x,scr(e,X,tipL(Rg,A)).x);// vorderster Punkt: Stirn oder Hornspitze
  if(fx>=e.wallX-1){X.bx-=fx-(e.wallX-1);e.imp=t;try{C.go(A,null);A.v=0;C.expr(A,'toss',t);}catch{}}}
 else{if(e.how==='wall'){try{C.go(A,null);}catch{}A.v=0;}moveBull(X,sdt,t);}
 X.R=C.rig(A,t);
 // Katze: Sprung auf den Rücken, Lage, Bisse, Abwurf, Flug
 const Cat=e.Cat,F=KZ(),fig=Cat.fig;let bd=0,crawl=false,hold=A.rear>.02||A.kick>.02?1:0;
 if(!e.cfly){
  if(e.how==='ride'&&t<e.imp){// Sprung aus dem Sand hinter der Kruppe: weiter Bogen, Pranken vorn, Krallen aus
   const t0=.18,q=cl((t-t0)/(e.imp-t0)),land=rideAt(e,e.u0,rideO(e,0,false,0)),gx=6,gy=e.by-1,arc=Math.sin(Math.PI*q)*30*e.pxcm/.34;
   e.leap={x:lerp(gx,land.x,ease(q)),y:lerp(gy,land.y,q)-arc,r:q<=0?0:lerp(-.45,.1,q),O:q<=0?{mouth:.3,ear:-1,lash:.6}:{p:0,mouth:.9,lip:1,ear:-1,claws:1,nx:9,ny:-6,fx:7,fy:-5,lash:1}};e.ride=null;}
  else{e.leap=null;let u=e.uR;
   if(e.how==='ride'){const a=t-e.imp;u=lerp(e.u0,SPOT_U.nacken,ease((a-.25)/1.3));crawl=a>.25&&a<1.55;e.uR=u;}
   const s=e.how==='ride'?t-e.imp-.4:t,cyc=(s%.8)/.8;bd=s>0&&cyc<.25?Math.sin(Math.PI*cyc/.25):0;
   if(e.how==='ride'&&s>0){const n=Math.floor(s/.8);if(n!==e.bn){e.bn=n;const P=e.ride?.mouth;if(P){blood(e,P.x,P.y,6,55,-1.4,1.2);X.wounds.push(woundOnBack(e,u));try{C.expr(A,n%2?'snort':'white',t);}catch{}e.shake=Math.max(e.shake,1);}}}
   e.ride=rideAt(e,u,rideO(e,bd,crawl,hold));}}
 if(e.how==='ride'&&once(e,'land',e.imp)){e.shake=3;e.flash=.15;const P=e.ride;if(P)dust(e,P.x,P.y,6,.4);try{C.expr(A,'white',t);}catch{}X.wounds.push(woundOnBack(e,e.u0-.04));}
 if(e.how==='buck'){if(e.out==='hook'&&once(e,'hook',e.imp-.05)){const tp=scr(e,X,tipL(X.R,A)),m=e.ride?.mouth||tp,hp={x:Math.round(lerp(m.x-6*e.cs,tp.x,.35)),y:Math.round(lerp(m.y-4*e.cs,tp.y,.25))};// Treffer an der Vorderhand der Katze am Nacken
   blood(e,hp.x,hp.y,14,90,-1.6,1.1);e.hookAt=hp;e.shake=3;try{C.expr(A,'toss',t);}catch{}}
  if(once(e,'throw',e.imp)){e.shake=Math.max(e.shake,3);e.flash=.12;const k=e.pxcm/.34;
   if(e.out==='front')throwCat(e,(38+rnd(0,10))*k,-(140+rnd(0,20))*k,1.3);else throwCat(e,-(40+rnd(0,12))*k,-(70+rnd(0,20))*k,-1.1);}}
 if(e.how==='wall'&&e.imp!=null&&once(e,'crash',e.imp)){e.shake=4.5;e.flash=.2;const br=scr(e,X,browL(X.R,X.SH));dust(e,e.wallX,br.y,12,.8,-20,'#7a6a58');dust(e,e.wallX,e.by-3,10,.7,-30);
  const P=e.ride;if(e.out==='crush'){e.squashT=t;if(P)blood(e,P.mouth.x+2,P.mouth.y,16,80,-2.2,1.2);}
  else if(e.out==='fly'){const k=e.pxcm/.3;throwCat(e,(120+rnd(0,30))*k,-(40+rnd(0,20))*k,1.2);e.cfly.wall=1;}
  else if(P)dust(e,P.x,P.y,4,.4);}
 if(e.squashT!=null){const a=t-e.squashT;e.squash=a<.12?ease(a/.12):a<.45?1:1-ease((a-.45)/.2);if(a>.5&&!e.cfly&&e.ride){throwCat(e,-(18+rnd(0,10))*e.pxcm/.3,10,-1.5);}}
 if(e.cfly){const f=e.cfly;f.vy+=f.g*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.r=cl(f.r+f.vr*dt,-.85,.85);
  const fr=fig._R?(fig._R.hcx+9)*e.cs:30*e.cs;// Schnauze vorn: sie trifft die Mauer, nicht die Mitte
  if(f.wall&&f.x+fr>=e.wallX-1&&f.vx>0){f.x=e.wallX-1-fr;f.vx*=-.2;f.vr=-2;blood(e,e.wallX-2,f.y-6,12,70,-2.6,1.4);e.shake=Math.max(e.shake,2.5);}
  if(f.y>=e.floor-1&&f.vy>0){f.y=e.floor-1;if(!f.down){f.down=1;f.vx*=.15;f.vy=0;f.vr=0;f.r=0;e.shake=Math.max(e.shake,2);dust(e,f.x,e.floor,10,.7);e.catDown=t;try{F.snap(fig,'side');}catch{}}else f.vx*=Math.exp(-dt*8);}}
 try{F.step(fig,e.cfly?dt:0,t);}catch{}
 stepParts(e,dt);e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);return t<e.len;}
// Biss: Wunde oben auf dem Rücken (wie placeWound in stier-tiere.js), folgt der Rückenlinie
function woundOnBack(e,u){const X=e.Xa;return {t0:e.t,n:3,run:12,at:(e2,X2)=>{if(!X2.R)return null;const p=backL(X2.R,X2.SH,cl(u,0,1.02));return scr(e2,X2,[p[0],p[1]+1.6]);}};}
function paintWall(q,e){const x0=e.wallX;for(let y=0;y<FH;y++){const n=hsh(y*.7+3.1);R(q,x0,y,FW-x0,1,L.mixC('#2a221b','#3a3027',n*.6));}
 for(let y=-((e.seed%7)|0);y<FH;y+=8){const off=(y/8&1)*5;for(let x=x0-off;x<FW;x+=10)R(q,Math.max(x0,x),y,1,8,'#16110d');R(q,x0,y,FW-x0,1,'#16110d');}
 R(q,x0,0,1,FH,'#5d4d3c');R(q,x0+1,0,1,FH,'#46392d');}
function catPaint(cv,e){gOver=gOver||mk(FW,FH);const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;const X=e.Xa;
 const qb=lay('boden');qb.drawImage(L.backdrop(e,e.by),0,0);for(const st of e.stains)if(st.y>=e.by-1)R(qb,st.x,st.y,st.w,1,'#5d1a12');if(e.how==='wall')paintWall(qb,e);
 qb.fillStyle='rgba(0,0,0,.35)';qb.fillRect(Math.round(X.bx-30*X.u),e.by-1,Math.round(70*X.u),2);
 const qs=lay('stier');paintBull(qs,e,X);light(qs,LAY.stier);
 const qc=lay('katze');paintCat(qc,e);L.torch(qc,.8);
 const qt=lay('teilchen');paintParts(qt,e);
 e.tip=scr(e,X,tipL(X.R,X.A));e.browA=scr(e,X,browL(X.R,X.SH));e.front=Math.max(e.tip.x,e.browA.x);
 for(const n of EBN.bullCat)o.drawImage(LAY[n],0,0);if(e.imp!=null&&e.t>e.imp)o.drawImage(L.vign(.16,true),0,0);
 const ctx=blit(cv,e,1+.04*ease(e.t/3));L.finish(ctx,cv.width,cv.height,e,e.t-(e.imp??e.len));}
function blit(cv,e,zoom){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,s=Math.max(W/FW,H/FH)*zoom,x0=Math.round(W/2-FW*s/2),y0=Math.round(H/2-FH*s/2),shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));return ctx;}

// ---------------------------------------------------------------- Aufbau: Stier gegen Stier
const TW=.42;// Ausschlag des Kopfs beim Hörnerdrehen in der Nahaufnahme (Arena 0,26; im Nahbild sonst kaum zu sehen; Empfehlung ohne Rückfrage)
const SCB={clash:{pxcm:.4,len:4.4},twist:{pxcm:.42,len:3.6},flank:{pxcm:.34,len:4.4}};
const PART_EN={kopf:'head',hals:'neck',bauch:'flank',hl:'hindquarters',brust:'chest'};
function bbTexts(e){const a=e.Xa.name,b=e.Xb.name;
 if(e.how==='clash'){e.title='Head to head';e.line1=a+' and '+b+' meet at a trot:';e.line3='the crack carries to the cheap seats. The horns lock, and now it is arithmetic.';}
 else if(e.how==='twist'){const W=e.win>0?a:b,V=e.win>0?b:a;e.title='Horns twisted';e.line1=W+' levers '+V+"'s head aside:";
  e.line3=e.kill?'the horn goes in to the root. That was the neck.':'a horn opens the '+(PART_EN[e.part]||'neck')+'. The crowd approves of geometry.';}
 else{e.title=e.part==='hl'?'Horn in the hindquarters':'Horn in the flank';e.line1=b+' wheels away from '+a+':';
  e.line3=e.kill?'for one long second the flank was on offer. It was taken, all of it.':'for one long second the whole flank is on offer. It was taken.';}}
function bbMake(o){const W=o.bull||o.victim,V=o.rival||o.attacker,how=SCB[o.how]?o.how:'clash',F=SCB[how];
 // links steht der Stier, der die Aufnahme auslöst (Sieger beim Drehen und Flankenstoß), rechts der Gegner mit Blick nach links
 const Xa=bullOf(W,1),Xb=bullOf(V,-1);Xa.name=W.g?.name||Xa.D.name||'The bull';Xb.name=V.g?.name||Xb.D.name||'The rival';
 const e={kind:'bullBull',how,Xa,Xb,A:Xa.A,D:Xa.D,g:W.g,team:W.team,bullF:W,beast:{name:Xa.name},part:o.part||(how==='flank'?'bauch':'hals'),kill:!!o.kill,preview:!!o.preview,onEnd:o.onEnd||null,
  t:0,len:F.len+(o.kill?.6:0),pxcm:F.pxcm,parts:[],stains:[],shake:0,flash:0,ev:{},seed:(Math.random()*1e5)|0,cam:0,side:o.side||(Math.random()<.5?1:-1)};
 e.k=e.pxcm*CM;for(const X of [Xa,Xb]){X.u=e.k*X.sz;}e.by=FH-15;Xa.by=e.by;Xb.by=e.by-2;e.floor=e.by+1;
 // Schub: wer schwerer und kräftiger ist, schiebt (wie force in stier-stiere.js, ohne Zufall); twist: der Auslöser dreht
 const fo=X=>Math.pow(X.b.P?.mass||X.D.weight||600,.85)*(.6+.4*((X.D.stats?.kraft)||50)/50)*(.5+.5*(X.b.P?.wild??.5));e.push=o.push||(fo(Xa)>=fo(Xb)?1:-1);e.win=how==='clash'?e.push:1;
 const Ra=C.rig(Xa.A,0),Rb=C.rig(Xb.A,0);Xa.R=Ra;Xb.R=Rb;
 if(how==='clash'){// beide im Trab: Beine laufen schon, Zeitlupe bis zum Aufprall
  for(const X of [Xa,Xb]){try{C.go(X.A,'trot');for(let i=0;i<90;i++)C.step(X.A,1/60,-2+i/60);}catch{}X.ox=X.A.ox||0;}
  e.slow=.42;e.imp=null;Xa.bx=80-40-browL(Ra,Xa.SH)[0]*Xa.u;Xb.bx=80+40+browL(Rb,Xb.SH)[0]*Xb.u;}
 else{// Stirn an Stirn, Köpfe tief (wie runLock)
  Xa.hl=Xb.hl=.92;for(const X of [Xa,Xb]){headSet(X.A,.92,0,0);}const ba=browL(C.rig(Xa.A,0),Xa.SH),bb=browL(C.rig(Xb.A,0),Xb.SH);
  const mid=how==='flank'?62:80;Xa.bx=mid-ba[0]*Xa.u;Xb.bx=mid+bb[0]*Xb.u;e.locked=true;e.imp=how==='twist'?1.02:null;}
 e.cam0=0;bbTexts(e);try{e.portrait=L.portrait(W,L.actorOf(W,'stand'));}catch{e.portrait=null;}return e;}
const gap=e=>scr(e,e.Xb,browL(e.Xb.R,e.Xb.SH)).x-scr(e,e.Xa,browL(e.Xa.R,e.Xa.SH)).x;
// Schritttempo im Griff (wie walk in stier-stiere.js): Beine laufen, kein Huf rutscht
function walk(X,v,back){const A=X.A,on=A.go==='walk';if(v<(on?5:8)){try{C.go(A,null);}catch{}return;}A.pace=Math.max(v,5)/45;try{C.back(A,back?1:0);C.go(A,'walk');}catch{}}

// ---------------------------------------------------------------- Ablauf: Stier gegen Stier
function bbStep(e,dt){e.t+=dt;const t=e.t,Xa=e.Xa,Xb=e.Xb,both=[Xa,Xb];let sdt=dt;
 if(e.how==='clash'){
  if(e.imp==null){sdt=dt*e.slow;const g=gap(e);for(const X of both){X.hl=lerp(.35,1,ease(1-(g-6)/50));X.jerk=0;X.sw=0;}
   if(g<=1.5){e.imp=t;e.locked=true;for(const X of both){try{C.go(X.A,null);}catch{}X.A.v=0;}e.shake=5;e.flash=.25;const ba=scr(e,Xa,browL(Xa.R,Xa.SH));dust(e,ba.x,ba.y,10,.8,0,'#9c8462');
    for(const X of both)try{C.expr(X.A,'white',t);}catch{}}}
  else{const a=t-e.imp;sdt=dt*lerp(e.slow,1,ease(a/.5));const jolt=Math.max(0,1-a*4);for(const X of both){X.hl=.92;X.jerk=.35*jolt;X.sw=0;}
   // Schieben: der Stärkere geht vor, der andere rückwärts; Abstand der Stirnen über das Schritttempo gehalten
   if(a>.45){const P=e.push>0?Xa:Xb,Y=P===Xa?Xb:Xa,g=gap(e),v=16,gs=e.push>0?g:g;walk(P,cl(v+10*gs,0,40),false);walk(Y,cl(v-10*gs,0,40),true);
    if(Math.random()<dt*7)hindSand(e,P,1);if(Math.random()<dt*2)hindSand(e,Y,1);
    // Ruck: Hinterhand tief, kurz mehr Schub
    const r=a-1.9;if(r>0&&r<.5){P.jerk=.35*Math.sin(Math.PI*r/.5);if(once(e,'shove',1.9+e.imp)){hindSand(e,P,4);e.shake=2;}}}}}
 else if(e.how==='twist'){const q=cl((t-(e.imp-.375))/.75),s=Math.sin(Math.PI*q);const V0=e.win>0?Xb:Xa,ah=t-e.imp;for(const X of both){X.hl=.92;X.sw=e.side*TW*s;X.jerk=X===V0&&ah>0?.45*Math.sin(Math.PI*cl(ah/.35)):0;}
  if(once(e,'hit',e.imp)){const V=e.win>0?Xb:Xa,P=scr(e,V,neckL(V.R));blood(e,P.x,P.y,16,90,-1.5,1.2);e.shake=3.5;e.flash=.15;V.wounds.push({t0:t,n:3,run:16,at:(e2,X2)=>X2.R?scr(e2,X2,neckL(X2.R)):null});
   try{C.expr(V.A,'white',t);C.expr((V===Xa?Xb:Xa).A,'snort',t);}catch{}e.hitP=P;}
  if(t>e.imp&&!e.kill){const a=t-e.imp;if(Math.floor(a*5)!==e.dr&&a<1.4){e.dr=Math.floor(a*5);const V=e.win>0?Xb:Xa,P=scr(e,V,neckL(V.R));blood(e,P.x,P.y,2,30,1.2,1,.8);}}
  if(e.kill&&once(e,'sink',e.imp+.9)){const V=e.win>0?Xb:Xa;e.locked=false;e.sunk=V;try{C.pose(V.A,'lie');}catch{}e.shake=3;}
  if(e.sunk){const V=e.sunk,W=V===Xa?Xb:Xa;V.hl=.3;V.sw=0;W.sw=0;W.hl=lerp(.92,0,ease((t-e.imp-.9)/.6));}}
 else{// Flankenstoß: kurz verhakt, dann wirft sich der Verlierer (rechts) herum, der Sieger stößt nach, sobald die Flanke frei ist
  const B=Xb.A,A=Xa.A;
  if(t<.55){for(const X of both){X.hl=.92;X.jerk=0;X.sw=0;}}
  if(once(e,'yield',.55)){e.locked=false;Xb.hl=.1;try{C.head(B,'up');C.expr(B,'white',t);B.rate=2.3;C.turn(B,'stand');}catch{}}
  if(t>=.55){Xb.jerk=0;Xb.sw=0;if(!e.hookT){const open=(B.th||0)<Math.PI/2-.15;// erst nach der Vorderansicht: dann schwenkt die Hinterhand zum Sieger und die Flanke liegt frei (vorher träfe das Horn den Kopf)Xa.hl=1;Xa.jerk=0;
    if(open&&!e.go1){e.go1=1;Xa.A.pace=1;try{C.go(A,'walk');}catch{}}
    // Treffer, sobald die Hornspitze die Flanke erreicht (Rand des Gegners in Höhe der Spitze, im letzten Bild gemessen)
    if(open&&e.edge!=null&&e.tip&&e.tip.x>=e.edge-1){e.hookT=t;e.imp=t;try{C.go(A,null);}catch{}A.v=0;const P={x:e.edge+1,y:e.tip.y};e.hitP=P;
     blood(e,P.x,P.y,18,95,-1.3,1.2);e.shake=3.5;e.flash=.15;const off=P.x-Xb.bx,offY=P.y-Xb.by;Xb.wounds.push({t0:t,n:4,run:16,at:(e2,X2)=>({x:X2.bx+off,y:X2.by+offY})});try{C.expr(A,'toss',t);}catch{}}}
   else{const a=t-e.hookT,q=ease(a/JK),back=ease((a-JK-.15)/.6);Xa.hl=lerp(1,.15,q)*(1-back);Xa.jerk=q*(1-back);
    if(a>.25&&!e.kill&&!e.run1){e.run1=1;B.rate=1;try{C.go(B,'gallop');}catch{}}
    if(e.kill&&once(e,'down',e.hookT+.5)){try{C.pose(B,'lie');}catch{}e.shake=3;}
    if(a>1.2&&once(e,'roar',e.hookT+1.2)){Xa.hl=0;try{C.head(A,'up');C.expr(A,'toss',t);}catch{}}}}}
 for(const X of both)moveBull(X,sdt,t);
 for(const X of both)X.R=C.rig(X.A,t);
 // verhakt: der Unterlegene hängt an der Stirn des anderen (nur in der Haltezeit, wenn keiner geht: Lage aus der Stirn, Beine stehen)
 if(e.locked&&e.how!=='clash'){const g=gap(e);if(Math.abs(g)>.5){Xb.bx-=g;}}
 // Kamera: folgt beim Schieben weich der Stelle, an der die Stirnen aneinander sind
 if(e.how==='clash'&&e.imp!=null){const m=(scr(e,Xa,browL(Xa.R,Xa.SH)).x+scr(e,Xb,browL(Xb.R,Xb.SH)).x)/2;e.cam+=cl((80-m)-e.cam,-30*dt,30*dt);}
 stepParts(e,dt);e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);return t<e.len;}
function bbPaint(cv,e){gOver=gOver||mk(FW,FH);const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;const Xa=e.Xa,Xb=e.Xb,cam=Math.round(e.cam);
 for(const X of [Xa,Xb])X.bx+=cam;
 const qb=lay('boden');qb.drawImage(L.backdrop(e,e.by),0,0);for(const st of e.stains)if(st.y>=e.by-1)R(qb,st.x+cam,st.y,st.w,1,'#5d1a12');
 qb.fillStyle='rgba(0,0,0,.35)';for(const X of [Xa,Xb])qb.fillRect(Math.round(X.bx-30*X.u),X.by-1,Math.round(60*X.u),2);
 const qr=lay('rivale');paintBull(qr,e,Xb);light(qr,LAY.rivale);
 const qs=lay('stier');paintBull(qs,e,Xa);light(qs,LAY.stier);
 const qt=lay('teilchen');qt.save();qt.translate(cam,0);paintParts(qt,e);qt.restore();
 e.tip=scr(e,Xa,tipL(Xa.R,Xa.A));e.tipB=scr(e,Xb,tipL(Xb.R,Xb.A));e.browA=scr(e,Xa,browL(Xa.R,Xa.SH));e.browB=scr(e,Xb,browL(Xb.R,Xb.SH));
 // Rand des Gegners in Höhe der Hornspitze (für den Flankenstoß: Treffer im Bild, in dem die Spitze ihn erreicht)
 if(e.how==='flank'){const y=Math.round(e.tip.y);e.edge=null;if(y>=0&&y<FH){const d=LAY.rivale.getContext('2d',SOFT).getImageData(0,y,FW,1).data;for(let x=Math.max(0,Math.round(e.tip.x)-12);x<FW;x++)if(d[x*4+3]>100){e.edge=x;break;}}}
 for(const X of [Xa,Xb])X.bx-=cam;
 for(const n of EBN.bullBull)o.drawImage(LAY[n],0,0);if(e.imp!=null&&e.t>e.imp)o.drawImage(L.vign(.16,e.how!=='clash'),0,0);
 const ctx=blit(cv,e,1+.04*ease(e.t/3));L.finish(ctx,cv.width,cv.height,e,e.t-(e.imp??e.len));}

// ---------------------------------------------------------------- Schlüsselhaltungen (Regel 13; Sekunden seit Beginn, je Aufnahme aus ihren Zeiten)
function keys(e){const L0=[];const i=e.imp;
 if(e.kind==='bullCat'){
  if(e.how==='ride')L0.push(['steht',.05],['sprung',.4],['landet',.78],['kriecht',1.4],['biss-nacken',2.0],['bockt',3.0],['haelt',e.len-.3]);
  else if(e.how==='buck')L0.push(['reitet',.2],['steigt',e.b0+.2],['schlaegt-aus',e.b0+.6],...(e.out==='hook'?[['horn-nach-hinten',i-.05]]:[]),['wirft-ab',i],['fliegt',i+.25],['liegt',e.len-.3]);
  else L0.push(['galopp',.2],['aufprall',i??1],[e.out==='hold'?'haelt':e.out==='crush'?'gequetscht':'fliegt',(i??1)+.25],['kopf-tief',(i??1)+.6],['ende',e.len-.3]);}
 else{if(e.how==='clash')L0.push(['anlauf',.2],['aufprall',i??1],['verhakt',(i??1)+.25],['schieben',(i??1)+1.2],['ruck',(i??1)+2.15],['ende',e.len-.3]);
  else if(e.how==='twist')L0.push(['verhakt',.1],['drehen',i-.3],['horn-im-hals',i],['zurueck',i+.5],['ende',e.len-.3]);
  else L0.push(['verhakt',.1],['herumwerfen',.7],['flanke-frei',(i??1.5)-.2],['horn-in-der-flanke',i??1.5],['flucht',(i??1.5)+.6],['ende',e.len-.3]);}
 return L0.map(([n,t])=>[n,+cl(t,0,e.len-.02).toFixed(3)]);}
T.bullRivalKeys=keys;
// Bildfolge: je Ebene ein Bogen (cols Bilder je Zeile), dazu die Beschreibung (gleiches Format wie dist/stier-ebenen.js)
const pc=mk(FW,FH);
async function folge(o,{fps=15,cols=8,fort=null}={}){const e=T.make({...o,preview:true}),N=EBN[e.kind],DT=1/60,n=Math.max(1,Math.floor((e.len-.02)*fps)),bg={};
 for(const x of N)bg[x]=mk(FW*Math.min(cols,n),FH*Math.ceil(n/cols));const fr=[];let i=0;
 while(i<n){if(e.t>=i/fps-DT/2){T.paint(pc,e);for(const x of N)bg[x].getContext('2d').drawImage(LAY[x],(i%cols)*FW,((i/cols)|0)*FH);fr.push({t:+e.t.toFixed(3),haltung:keyAtT(e)});i++;fort?.(i,n);await new Promise(r=>setTimeout(r,0));continue;}
  if(!T.stepEntry(e,DT))break;}
 const K0=keys(e),near=t=>{let b=0;for(let j=0;j<fr.length;j++)if(Math.abs(fr[j].t-t)<Math.abs(fr[b].t-t))b=j;return b;};
 return {boegen:bg,json:{art:e.kind,wie:e.how,ausgang:e.out||null,stier:e.D?.breedName||null,gegner:e.Cat?e.Cat.D.name:e.Xb?.D?.breedName||null,bildpunkteJeCm:+(e.pxcm).toFixed(3),breite:FW,hoehe:FH,bilder:fr.length,
  bilderJeZeile:cols,bilderJeSekunde:fps,ebenenVonHintenNachVorn:N,schluesselhaltungen:K0.map(([name,t])=>({name,t,bild:near(t)})),hinweis:'Alle Ebenen gleich gross und deckungsgleich, durchsichtig; ohne Beben, Einblendung und Vergroesserung.',folge:fr}};}
function keyAtT(e){let n='';for(const [k,t] of keys(e))if(e.t>=t-1e-6)n=k;return n;}
const png=c=>new Promise(ok=>c.toBlob(async b=>ok(new Uint8Array(await b.arrayBuffer())),'image/png'));
async function packe(R){const Z=T.EBENEN?.zip;if(!Z)return null;const F=[['bildfolge.json',new TextEncoder().encode(JSON.stringify(R.json,null,1))]];let i=1;for(const n of R.json.ebenenVonHintenNachVorn)F.push([String(i++).padStart(2,'0')+'-'+n+'.png',await png(R.boegen[n])]);return Z(F);}
T.bullRivalFolge=folge;T.bullRivalPacke=packe;T.bullRivalKeyAt=keyAtT;
// Ebenen des zuletzt gemalten Bilds (Kopien) und ihr Stapel
T.bullRivalLayers=e=>{const O={};for(const n of EBN[e.kind]){const c=mk(FW,FH);c.getContext('2d').drawImage(LAY[n],0,0);O[n]=c;}return O;};

// ---------------------------------------------------------------- Auslösen im Kampf
// Stier gegen Stier: stier-stiere.js ruft K.xShot('clash'|'twist'|'flank', Sieger bzw. Auslöser, Gegner, {part, kill, v}) im Bild des Geschehens
K.xShot=function(how,W,V,o={}){if(T.bullRivalOff||!K.shot||!W?.stier||!V?.stier)return false;try{return K.shot('bullBull',W,V,{how,...o});}catch{return false;}};
// Katzen: im Bild, in dem ein Zähler in stier-tiere.js springt (aufgesprungen, abgeworfen, Horn nach hinten, Mauer)
const prevPost=K.postStep;K.postStep=function(bt,dt){prevPost?.apply(this,arguments);if(T.bullRivalOff||!K.shot||!bt?.hasCats)return;
 for(const b of bt.actors){if(!b.stier||b.g.dead)continue;const z=b._st8c||(b._st8c={r:0,th:0,w:0,h:0});// die Zähler beginnen je Kampf bei 0 (afterBuild in stier-tiere.js): so zählt auch ein Ereignis im allerersten Schritt
  const cats=bt.actors.filter(a=>a.katze);
  if((b.cWallHits||0)>z.w){const rider=cats.find(c=>c.kride?.b===b.id),fl=cats.find(c=>c.cfly?.by===b.id&&c.cfly.how==='wall'),c=fl||rider;
   if(c){const out=rider&&!fl?'hold':(c.cfly&&c.cfly.vx*Math.sign(Math.cos(b.fig.th||0))>0?'fly':'crush');try{K.shot('bullCat',b,c,{how:'wall',out,spot:c.kride?.spot||'nacken',kill:c.g.dead});}catch{}}}
  else if((b.cThrows||0)>z.th){const c=cats.filter(c=>c.cfly?.by===b.id&&c.cfly.how==='buck').sort((p,q)=>q.clock-p.clock)[0]||cats.find(c=>c.cfly?.by===b.id);
   if(c){const fwd=c.cfly.vx*Math.sign(Math.cos(b.fig.th||0))>0,hook=(b.cHookHits||0)>z.h;try{K.shot('bullCat',b,c,{how:'buck',out:hook?'hook':fwd?'front':'back',spot:hook?'nacken':fwd?'nacken':'ruecken',kill:c.g.dead});}catch{}}}
  else if((b.cRides||0)>z.r){const c=cats.find(c=>c.kride?.b===b.id);if(c)try{K.shot('bullCat',b,c,{how:'ride',spot:c.kride.spot,how2:c.kride.how});}catch{}}
  z.r=b.cRides||0;z.th=b.cThrows||0;z.w=b.cWallHits||0;z.h=b.cHookHits||0;}};

// ---------------------------------------------------------------- Umleitungen (nur für 'bullCat' und 'bullBull')
const OWN={bullCat:[catStep,catPaint,catMake],bullBull:[bbStep,bbPaint,bbMake]};T.BULL_RIVAL_KINDS=Object.keys(OWN);
const baseMake=T.make;T.make=function(o){const F=OWN[o?.kind];return F?F[2](o):baseMake.apply(this,arguments);};
const baseStepEntry=T.stepEntry;T.stepEntry=function(e,dt){const F=OWN[e?.kind];return F?F[0](e,dt):baseStepEntry.apply(this,arguments);};
const baseStep=T.step;T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur,F=OWN[e?.kind];if(!F)return baseStep.apply(this,arguments);
 if(F[0](e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
const basePaint=T.paint;T.paint=function(cv,e=T.cur){const F=OWN[e?.kind];if(!F)return basePaint.apply(this,arguments);if(!cv)return false;const t0=performance.now();F[1](cv,e);T.ms=(T.ms||0)*.9+(performance.now()-t0)*.1;return true;};
// Für Tests: Lage der Tiere und Stellen
T.bullRivalProbe=e=>({t:e.t,imp:e.imp,a:e.imp==null?null:e.t-e.imp,cat:e.catPos||null,ride:e.ride?{x:+e.ride.x.toFixed(1),y:+e.ride.y.toFixed(1),m:e.ride.mouth,uc:e.ride.uc}:null,fly:e.cfly?{...e.cfly}:null,
 tip:e.tip?{x:+e.tip.x.toFixed(1),y:+e.tip.y.toFixed(1)}:null,browA:e.browA||null,browB:e.browB||null,edge:e.edge??null,hit:e.hitP||null,front:e.front??null,bxA:e.Xa?.bx,bxB:e.Xb?.bx,
 hoofA:feet(e.Xa),hoofB:e.Xb?feet(e.Xb):null,squash:e.squash||0,key:keyAtT(e)});
function feet(X){if(!X?.R?.legs)return null;return X.R.legs.map(l=>{const p=scr(null,X,[l.fx,l.fy]);return [+p.x.toFixed(2),+p.y.toFixed(2),l.fy>-.5?1:0];});}
T.bullRivalLayer=n=>LAY[n];
})();
