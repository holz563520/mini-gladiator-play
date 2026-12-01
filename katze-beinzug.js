// WAS DIE DATEI TUT: Katzen KA3g1, Beinbiss und Rückwärtszerren in der Arena (Katzen-Kampf-Editor): die Katze beißt ins Bein, krallt sich an der Hüfte fest,
// stemmt sich ein und reißt mit Kopf und Nacken ruckartig zurück; der Gladiator kippt nach hinten und wird mit dem Bein voran über den Sand gezogen
// (Rucke, Schleifspur, Staub), kleine Katzen schütteln statt zu ziehen; der Gladiator wehrt sich (Tritt, Stich, in den Sand krallen).
// Nur im Katzen-Kampf-Editor geladen (nach katze-kampf.js). Schalter KATZE.K.OPT.beinzug, Adresse ?katzeBeinzug=0. Werte sind Vorschläge (Regel 11, KA25).
// Echte Merkmale (Regel 7): Löwen packen Beute an Bein oder Hüfte, stemmen die Vorderbeine, senken den Kopf und ziehen mit Rucken aus Hals und Nacken
// rückwärts, der Körper dreht dabei mit; Löwe und Tiger ziehen einen Mann mühelos, Leoparden und kleinere Katzen schaffen das bei einem schweren Mann
// kaum und schütteln stattdessen den Kopf mit dem Bein im Maul.
(()=>{
const C=window.KATZE,K=C?.K,M=window.MG;if(!K||!K.I||!M)return;const I=K.I,S=M.s,cl=M.clamp;
const rnd=(a,b)=>a+Math.random()*(b-a),sm=u=>{u=u<0?0:u>1?1:u;return u*u*(3-2*u);},lerp=(a,b,t)=>a+(b-a)*t;
K.OPT.beinzug=1;try{if(new URLSearchParams(location.search).get('katzeBeinzug')==='0')K.OPT.beinzug=0;}catch{}
// Startwerte (Vorschläge, eingemessen am Berberlöwen gegen talentierte Gladiatoren in Leder):
const LD={
 W:.2,          // Gewicht in der Angriffswahl neben Hieb .32, Folge .42, Biss .2 (nur gegen stehende Menschen)
 ARMOR:.5,      // Stiefel oder Beinschiene am Bein: Chance halbiert
 Q_SHAKE:.55,   // Masse Katze / Masse Mensch darunter: schütteln statt ziehen
 Q_FULL:2,      // ab hier zieht sie mit voller Kraft
 LEN:170,       // längster Zug in Bildpunkten (rund 4 m)
 V:85,          // Zuggeschwindigkeit im Ruck bei voller Kraft, Bildpunkte je Sekunde (rund 2 m/s)
 RUCK:.6,       // Dauer eines Rucks (ziehen und nachfassen), Sekunden
 DROP:.35,      // Waffe fällt beim Umkippen aus der Hand
 DEF:[.55,.9],  // Abstand der Gegenwehr in Sekunden
 TICK:.75,      // Biss am Bein beim Zerren, je so viele Sekunden
};K.LD_WERTE=LD;
const UP={lt:'belly',rt:'belly',lsh:'lt',rsh:'rt'};// Pranke krallt sich eine Stelle höher fest (Oberschenkel: Hüfte; Unterschenkel: Oberschenkel)
const LEG_EN={lt:'left thigh',rt:'right thigh',lsh:'left shin',rsh:'right shin'};
const legArmored=(T,p)=>(M.armorProtection?.(T.g,p)||0)>0;
const ratio=(b,T)=>b.P.mass/Math.max(40,(T.g.weight||80)+(M.armorWeight?.(T.g)||0));
const pull=q=>cl((q-LD.Q_SHAKE)/(LD.Q_FULL-LD.Q_SHAKE),0,1);
const R0=b=>{const R=b.fig._R;return R;};
function legOf(T){const L=['lt','rt','lsh','rsh'].filter(p=>!T.g.body[p]?.missing);if(!L.length)return null;const w=L.map(p=>(p.length===2?.3:.7)*(legArmored(T,p)?LD.ARMOR:1));
 let x=Math.random()*w.reduce((a,c)=>a+c,0);for(let i=0;i<L.length;i++){x-=w[i];if(x<=0)return L[i];}return L[0];}
const X={
 chance(b,T){if(!K.OPT.beinzug||!I.human(T)||I.fallen(T)||T.g.dead)return 0;const L=['lt','rt','lsh','rsh'].filter(p=>!T.g.body[p]?.missing);if(!L.length)return 0;
  const arm=L.filter(p=>legArmored(T,p)).length/L.length;return LD.W*(1-arm*(1-LD.ARMOR));},
 start(b,T){const part=legOf(T);if(!part)return false;I.state(b,'legdrag',0);b.part=part;b.targetId=T.id;b.victim=T.id;b.phase=0;b.ldQ=ratio(b,T);b.legdrags=(b.legdrags||0)+1;b.energy-=8;
  b.ldDef=rnd(...LD.DEF);b.ldTick=0;b.ldPx=0;b.ldBrake=0;b.ldYank=-9;b.ldPulse=0;b.ldTrail=null;b.ldA=b.ldB=null;b.ldT=0;aim(b,T);return true;},
 step,over};
K.LD=X;if(!K.HOLD.includes('legdrag'))K.HOLD.push('legdrag');// Helfer können sie vom Opfer vertreiben (K.afterHit)
K.ATTACKS.splice(K.ATTACKS.findIndex(a=>a[0]==='drag')+1,0,['legdrag','Leg bite and drag','Beinbiss und Rückwärtszerren','Beißt ins Bein, krallt sich an der Hüfte fest, reißt mit Kopf und Nacken zurück: der Gladiator kippt nach hinten und wird mit dem Bein voran über den Sand gezogen. Kleine Katzen schütteln statt zu ziehen.']);
// Zielpunkte: Maul am Bein, nahe Pranke eine Stelle höher (Hüfte)
function aim(b,T,dt){const A=I.aimPoint(b,T,b.part),B=I.aimPoint(b,T,UP[b.part]);
 // geglättet: beim Umkippen springt die Stelle am Körper (stehend → liegend); Maul und Pranke folgen weich (höchstens 1,2 Einheiten je Bild)
 const go=(o,n)=>{if(!o||dt==null)return n;const dx=n.x-o.x,dy=n.y-o.y,d=Math.hypot(dx,dy),m=Math.min(d,Math.max(1.2,d*dt*10));return d>1e-6?{x:o.x+dx/d*m,y:o.y+dy/d*m}:n;};
 b.aimPt=go(b.ldA,A);b.aimPts=[go(b.ldB,B)];b.ldA=b.aimPt;b.ldB=b.aimPts[0];}
// Lage des gepackten Beins am Liegenden, entlang der Zugrichtung (x), relativ zum Körper der Katze
function legX(b,T){return (I.groundPoint(T,b.part).x-b.x)*C.facing(b.fig);}
function release(b,T,why){I.releaseVictim(b);I.state(b,'approach');b.cool=rnd(.3,.6);if(why)I.log(why);}
function endPull(b,T){// Zug vorbei: an die Kehle (wie nach dem Wegzerren) oder loslassen
 if(T&&!T.g.dead&&I.fallen(T)){I.state(b,'pin');b.victim=T.id;T.pinnedBy=b.id;b.wantHold=Math.random()<b.P.napeP*.3?'nape':'pin';}else release(b,T);}
function fall(b,T,t){const f=C.facing(b.fig);M.knockdown(T,'Pulled off his feet by '+b.g.name,3.2);T.kx=T.ky=0;I.bestSide(b,T);// Kopf von der Katze weg: er kippt nach hinten, das Bein zeigt zur Katze
 T.pinnedBy=b.id;b.victim=T.id;b.ldFell=t;I.staub(b,T.x-f*20,T.y+2,10,-f*50);
 const w=M.gear?.(T.g,'weapon');if(w&&!T.disarmed&&Math.random()<LD.DROP){try{M.dropGear(T,'weapon');I.log(T.g.name+"'s "+(M.itemName?.(w)||'weapon')+' flies out of his hand as he goes over.');}catch{}}}
function step(b,dt,t){const T=I.act(b.victim),P=b.P,fig=b.fig,f=C.facing(fig);
 if(!T||T.g.dead&&b.phase<2){release(b,T);return;}
 if(T.pinnedBy&&T.pinnedBy!==b.id){release(b,T);return;}
 b.ldT=(b.ldT||0)+dt;aim(b,T,dt);
 if(b.phase===0){// packen: Maul ans Bein, Pranke an die Hüfte; Biss bei 0,22 s
  I.halt(b);if(!b.struck&&b.clock>=.22){b.struck=true;const ok=I.strike(b,T,'bite',P.bite*.6*rnd(.85,1.15),b.part);
   if(!ok||T.g.dead){if(!T.g.dead)I.log(T.g.name+' jerks his leg out of '+b.g.name+"'s jaws just in time.");release(b,T);return;}
   b.ldReach=Math.max(8,(I.mouthWorld(b).x-b.x)*f);b.ldDy=T.y-b.y;
   I.log(b.g.name+' sinks its teeth into '+T.g.name+"'s "+LEG_EN[b.part]+' and hooks a paw into his hip.');}
  if(b.clock>=.5){b.phase=b.ldQ<LD.Q_SHAKE?3:1;b.clock=0;b.Oprev=null;b.ldYank=0;if(b.phase===3){b.ldShakes=(b.ldShakes||0)+1;I.log(b.g.name+' cannot shift him. It hangs on and shakes its head, tearing.');}}
  return;}
 if(b.phase===3){// kleine Katze: schüttelt und reißt; ein leichter Mann kann dabei stolpern
  I.halt(b);T.kx=(T.kx||0)*.5;if(b.ticks<2&&b.clock>=[.35,.8][b.ticks]){b.ticks++;I.strike(b,T,'bite',P.bite*.3*rnd(.85,1.15),b.part);
   if(!T.g.dead&&!I.fallen(T)&&Math.random()<cl(b.ldQ*.35,0,.3)){fall(b,T,t);I.log(T.g.name+' stumbles and goes down with '+b.g.name+' still on his leg.');}}
  if(b.clock>=1.2||T.g.dead){if(I.fallen(T)&&!T.g.dead)endPull(b,T);else release(b,T);}return;}
 if(b.phase===1){// einstemmen und zurückreißen: beim Ruck kippt er nach hinten
  I.halt(b);if(b.ticks<1&&b.clock>=.22){b.ticks=1;b.ldYank=b.clock;if(!T.g.dead){fall(b,T,t);I.log(b.g.name+' plants its forelegs and wrenches back. '+T.g.name+' goes over backwards.');}}
  if(b.ticks>=1)follow(b,T,dt,1);
  if(b.clock>=.6){const q=pull(b.ldQ),room=room0(b);b.ldLen=Math.min(room,lerp(28,LD.LEN,q)*rnd(.8,1.15));b.ldV=lerp(.35,1,q)*LD.V;b.ldTo={x:cl(b.x-f*b.ldLen,I.BX[0],I.BX[1]),y:cl(b.y+rnd(-20,20),I.BY[0],I.BY[1])};
   b.ldStart={x:T.x,y:T.y};b.phase=b.ldLen>12?2:9;b.clock=0;b.Oprev=null;if(b.phase===2&&K.OPT.nah&&K.shot)try{K.shot('catDrag',b,T,b.part,{});}catch{}/* KA3g2: Nahaufnahme „Drag“ gleichzeitig mit dem Zug (katze-shots.js) */if(b.phase===9)I.log(b.g.name+' has its back to the wall and cannot pull. It goes for the throat instead.');}
  if(b.phase===9){endPull(b,T);}return;}
 // phase 2: rückwärts zerren in Rucken. Die Katze geht rückwärts (Füße rutschen nicht), das Bein bleibt am Maul; der Ruck kommt aus Hals und Nacken.
 T.pinnedBy=b.id;const ph=(b.clock%LD.RUCK)/LD.RUCK,pulse=Math.pow(Math.max(0,Math.sin(Math.PI*cl(ph/.55,0,1))),1.5);b.ldPulse=pulse;
 if(ph<.04&&b.clock-(b.ldYank||-9)>LD.RUCK*.5){b.ldYank=b.clock;const gp=I.groundPoint(T,'chest');I.staub(b,gp.x,T.y+3,7,-f*70);}
 b.ldBrake=Math.max(0,b.ldBrake-dt);const v=b.ldV*(b.ldBrake>0?.35:1)*(1-.5*K.lame(b))*(b.energy<15?.6:1);
 // Gangtempo: Schritt rückwärts, schneller im Ruck (KATZE walk: GAITS.walk.v Einheiten je Sekunde bei pace 1; backTo setzt pace = 1,4·P.pace·pf)
 const pf=cl(v*(.35+1.3*pulse)/(1.4*b.P.pace*C.GAITS.walk.v*I.scaleOf(b)),.15,3.5),dd=I.backTo(b,b.ldTo.x,b.ldTo.y,pf);
 const moved=follow(b,T,dt,pulse);b.ldPx+=moved;trail(b,T);
 b.ldTick+=dt;if(b.ldTick>=LD.TICK){b.ldTick=0;I.strike(b,T,'bite',P.bite*.12*rnd(.85,1.15),b.part);}
 defend(b,T,dt,t);if(b.mode!=='legdrag')return;
 const blocked=wallBehind(b)||someoneBehind(b,T);
 if(T.g.dead||dd<8||b.ldPx>=b.ldLen||blocked||b.clock>7){I.halt(b);if(blocked&&!T.g.dead)I.log(b.g.name+' backs into '+(wallBehind(b)?'the wall':'someone')+' and stops pulling.');else if(!T.g.dead)I.log(b.g.name+' lets the leg drop, '+Math.round(b.ldPx*2.5/100*10)/10+' m from where he fell, and goes for the throat.');endPull(b,T);}}
// Bein am Maul halten: das gepackte Bein liegt dort, wo das Maul im Stand am Bein war, minus dem Ruck des Kopfes; der Körper schleift nach
function follow(b,T,dt,pulse){const f=C.facing(b.fig),yk=pulse*4*I.scaleOf(b),want=(b.ldReach||30)-yk,cur=legX(b,T),dx=-(cur-want)*f,lim=(260+(b.fig.v||0)*1.5)*dt,mx=cl(dx,-lim,lim),ox=T.x;
 T.x=cl(T.x+mx,I.BX[0],I.BX[1]);T.y=lerp(T.y,cl(b.y+(b.ldDy||0),I.BY[0],I.BY[1]),cl(dt*3,0,1));T.kx=T.ky=0;if(!T.g.dead&&I.fallen(T))T.fallTimer=Math.max(T.fallTimer||0,(T.riseDuration||1)+.45);return Math.abs(T.x-ox);}
const room0=b=>{const f=C.facing(b.fig);return Math.max(0,f>0?b.x-I.BX[0]-30:I.BX[1]-30-b.x);};
const wallBehind=b=>room0(b)<6;
function someoneBehind(b,T){const f=C.facing(b.fig);return (S.battle?.actors||[]).some(a=>a!==b&&a!==T&&!a.g.dead&&!(a.katze&&a.fled)&&(b.x-a.x)*f>0&&(b.x-a.x)*f<(b.r+(a.r||14))*1.1&&Math.abs(a.y-b.y)<20);}
// Schleifspur: Furche unter dem Rücken und zwei Rinnen von Ferse und Hand, wenige Punkte je Zug
function trail(b,T){const bt=S.battle,gp=I.groundPoint(T,'chest');let tr=b.ldTrail;if(!tr||tr.v!==T.id){tr=b.ldTrail={v:T.id,pts:[]};(bt.ldTrails=bt.ldTrails||[]).push(tr);if(bt.ldTrails.length>6)bt.ldTrails.shift();}
 const L=tr.pts[tr.pts.length-1];if(!L||Math.hypot(gp.x-L[0],T.y-L[1])>=3){tr.pts.push([gp.x,T.y+2]);if(tr.pts.length>70)tr.pts.shift();}}
{const ul=M.battleUnderlay;M.battleUnderlay=function(ctx,b){ul?.apply(this,arguments);if(!b?.katze||!b.ldTrails)return;
  // je Punkt ein Abdruck (Punkte liegen 4 Bildpunkte auseinander): Furche unter dem Rücken, dunkle Mitte, zwei Rinnen von Ferse und Hand; drei Farben je Bild
  for(const [col,dx,dy,w,h] of [['#9a8152',-2,-1,5,2],['#7d673f',-1,0,3,1],['#8b7348',0,-4,2,1],['#8b7348',0,3,2,1]]){ctx.fillStyle=col;for(const tr of b.ldTrails)for(const [x,y] of tr.pts)ctx.fillRect(Math.round(x)+dx,Math.round(y)+dy,w,h);}};}
// Gegenwehr am Boden: Tritt mit dem freien Bein nach dem Kopf, Stich nach dem Kopf (mit Waffe), in den Sand krallen (bremst den Zug)
function defend(b,T,dt,t){if(T.g.dead||T.g.unconscious||T.puppe)return;b.ldDef-=dt;if(b.ldDef>0)return;b.ldDef=rnd(...LD.DEF);
 const st=T.g.stats||{},w=!T.disarmed&&M.gear?.(T.g,'weapon'),ef=w?(()=>{try{return M.effective(T);}catch{return null;}})():null,k=Math.random()<(w&&ef?.45:0)?'stab':Math.random()<.6?'kick':'claw';
 if(k==='claw'){b.ldBrake=.5;I.staub(b,T.x,T.y+2,5,0);if(Math.random()<.5)I.log(T.g.name+' claws at the sand with both hands. The sand is not on his side.');return;}
 const acc=cl(.35+(st.dexterity||48)*.006-(b.ldPulse>.5?.1:0),.2,.8);if(Math.random()>acc){if(k==='kick')I.log(T.g.name+' kicks with his free leg and finds only air.');return;}
 let dmg,kind,part;if(k==='kick'){dmg=(4+(st.strength||48)*.08)*rnd(.8,1.2);kind='blunt';part=Math.random()<.7?'kopf':'hals';b.ldKicks=(b.ldKicks||0)+1;}
 else{dmg=(ef.damage||12)*rnd(.5,.9);const ww=ef.w||{};kind=!ww.bladed?'blunt':ww.attack==='thrust'||/spear|trident|dagger|javelin/.test(ww.id||'')?'stab':'cut';part=Math.random()<.6?'kopf':Math.random()<.5?'hals':'vl';b.ldStabs=(b.ldStabs||0)+1;}
 const wd=I.hurt(b,part,dmg,kind,T);I.log(k==='kick'?T.g.name+' slams his free heel into '+b.g.name+"'s "+(part==='kopf'?'face':'throat')+'.':T.g.name+' twists round and stabs at '+b.g.name+"'s "+(part==='kopf'?'head':part==='hals'?'neck':'paw')+'.');
 // ein guter Treffer lässt sie loslassen (wie Helfer beim Halten, K.afterHit zählt mit)
 if(!b.g.dead&&Math.random()<cl(wd/(b.P.interrupt*.45),0,.85)){b.ldFree=(b.ldFree||0)+1;I.releaseVictim(b);I.state(b,'recoil',.55);b.from=T.id;b.retort=T.id;b.retortUntil=t+1.8;I.log(b.g.name+' lets go of the leg and springs back, shaking its head.');return;}
 I.afterHit(b,T,wd);}
// ---- Haltung der Katze (fig.over): Maul am Bein, Pranke an der Hüfte; Ruck aus Hals und Nacken, Vorderbeine gestemmt, Körper dreht mit
function over(b,O,t){const fig=b.fig,SH=b.P.SH,Cc=I.curOf(fig),T=b.aimPt,Tc=b.aimPts?.[0]||T;if(!T)return;
 const w=sm((b.ldT||0)/.2),ph=b.phase;let yk=0,br=0,sh=0;// w über alle Abschnitte durchgehend, sonst springt der Kopf beim Wechsel
 if(ph===0){const lunge=sm((b.clock-.05)/.12)*(1-sm((b.clock-.3)/.2));br=0;O.mouth=b.clock<.22?.9*sm(b.clock/.18):.2;O.hx=3*lunge;}
 else if(ph===1){const q=(b.clock-.22)/.22;yk=q>-.3&&q<1?Math.sin(Math.PI*cl(q+.3,0,1.3)/1.3):0;br=sm(b.clock/.2);}
 else if(ph===2){yk=b.ldPulse||0;br=1;}
 else if(ph===3){br=.5;sh=Math.sin(t*24)*sm(b.clock/.15)*(1-sm((b.clock-1)/.2));}
 const W=w,Tp={x:T.x-5*yk,y:T.y-2*yk},LN=I.lean(Cc,SH,Tp,SH.neck+10);LN.p-=.2*cl((Tp.y+15)/12,0,1)*W;// Bein am Boden: Vorderkörper tief
 O.p=LN.p*W;O.hx=(O.hx||0)+LN.hx*W;I.mouthTo(O,Cc,SH,Tp,LN,W);I.refine(b,O,t,W,Tp,null);
 // Pranke an der Hüfte (beim Ruck reißt sie mit)
 const MC=I.MC;O.nx=(Tc.x-1-Cc.wx-4*yk)*W;O.ny=(Tc.y-MC-Cc.wy)*W;O.na=.3*W;O.claws=W;
 // Ruck: Kopf und Nacken reißen zurück und hoch, Vorderbeine gestemmt (Schultern zurück, Kruppe tief), Körper dreht mit
 O.hx-=5*yk;O.ne=(O.ne||0)+.16*yk;O.he=(O.he||0)+.18*yk+.28*sh;O.hy=(O.hy||0)+2.2*br+1.2*yk;O.p+=.05*br;O.bend=(O.bend||0)+1.4*yk;O.tdx=(O.tdx||0)+2*br;
 O.mouth=ph===0?O.mouth:.22+.1*yk;O.lip=Math.max(O.lip||0,.6*W+.4*yk);O.ear=-.8*W-.2*yk;O.lash=.6+.4*br;O.mus=Math.max(O.mus||0,.6*br+.4*yk);}
})();
