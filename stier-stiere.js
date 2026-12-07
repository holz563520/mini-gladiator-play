'use strict';
// WAS DIE DATEI TUT: STIER GEGEN STIER (ST4d): Drohen, kurzer Anlauf, Stirn an Stirn mit verhakten Hörnern, Schieben nach Gewicht, Hörner drehen, Flankenstoß, der Verlierer flieht (eigenständige Testversion, nur im Stier-Kampf-Editor nach stier-tiere.js geladen)
// =====================================================================================================
// Echtes Tier als Maßstab (Stierkämpfe Stier gegen Stier: Togyu in Japan, Korida in Bosnien, Mascate in Oman; Bullen auf der Weide):
// · Drohen: die Rivalen stellen sich gegenüber, senken den Kopf, scharren und schnauben.
// · Anlauf: nur ein kurzes Stück im Trab (selten im Galopp), dann prallen die Stirnen aufeinander, die Hörner verhaken sich.
// · Schieben: Stirn an Stirn, beide Köpfe tief, die Hinterhand stemmt und schiebt. Wer schwerer und kräftiger ist (und noch Kraft und Mut hat), schiebt den
//   anderen Schritt für Schritt zurück; der Unterlegene geht rückwärts, an der Mauer kann er nicht mehr weichen. Dazwischen Rucke (Stoß nach vorn),
//   Hörner drehen (der Kopf wird zur Seite gehebelt, das Horn kann in Hals oder Genick fahren) und Kopf herunterdrücken.
// · Ende: Der Unterlegene gibt auf, wirft sich herum und zeigt dabei die Flanke; der Sieger stößt mit dem Horn in Flanke oder Hinterteil (Flankenstoß),
//   der Verlierer flieht zum Tor (Flucht aus ST3c3b), der Sieger setzt ein paar Sprünge nach und bleibt dann mit erhobenem Kopf stehen. Sind beide
//   erschöpft, lassen sie voneinander ab, gehen ein paar Schritte rückwärts und beginnen von vorn. Tod ist selten (Blut aus Hals und Flanke).
// Bewegung nur über die Hebel, die das Rind schon hat (Kopf senken hlOver, Ruck jerk, Kopf seitlich swH, Rückwärtsgang STIER.back, Tempo über pace):
// beide Rinder kommen nur so weit voran, wie ihre Beine laufen; der Abstand Stirn–Stirn wird über das Schritttempo gehalten, kein Huf rutscht.
// Anschlüsse in stier-kampf.js: K.tierStep, K.afterBuild, K.postStep (wie ST4a–ST4c), dazu die Freigabe K.startFlee. Nahaufnahmen folgen mit ST8c
// (Aufrufe K.xShot im Bild des Geschehens, solange leer ohne Wirkung). Notausschalter ?stierStier=0 (K.OPT.stiere). Werte vorläufig (ST19).
(()=>{
const M=window.MG,C=window.STIER,K=C?.K;if(!M||!K)return;
const S=M.s,cl=M.clamp,TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>{t=cl(t,0,1);return t*t*(3-2*t);};
const act=id=>S.battle?.actors.find(a=>a.id===id),facing=b=>C.state(b.fig).facing,uOf=b=>b.P.sz*K.SCALE;
const pick=L=>{let s=0;for(const [,w] of L)s+=w;let r=Math.random()*s;for(const [k,w] of L){if((r-=w)<=0)return k;}return L[0][0];};
K.OPT.stiere=1;try{if(new URLSearchParams(location.search).get('stierStier')==='0')K.OPT.stiere=0;}catch{}
const XM=['xface','xrun','xlock','xflank','xyield','xchase','xwin','xpart'];K.BULL_MODES=XM;
const XFORCE=['xclash','xpush','xtwist','xflank','xyield'];
const CNTX=['xFaces','xClashes','xLocks','xShoves','xTwists','xTwistHits','xPresses','xWallPins','xYields','xFlanks','xFlankHits','xRumpHits','xChases','xParts','xWins'];for(const k of CNTX)if(!K.CNT.includes(k))K.CNT.push(k);
K.ATTACKS.push(['xclash','Head to head','Stirn an Stirn','Beide Stiere laufen kurz an und prallen Stirn an Stirn aufeinander, die Hörner verhaken sich.'],
 ['xpush','Push','Schieben','Stirn an Stirn: der Stier der Seite A stemmt sich mit einem Ruck vor und schiebt den Gegner zurück.'],
 ['xtwist','Twist the horns','Hörner drehen','Stirn an Stirn: der Stier der Seite A hebelt den Kopf des Gegners zur Seite, das Horn fährt in den Hals.'],
 ['xflank','Flank hook','Flankenstoß','Der Gegner gibt auf und wirft sich herum; der Stier der Seite A stößt ihm das Horn in die Flanke.'],
 ['xyield','Loser flees','Verlierer flieht','Stirn an Stirn, bis der Gegner aufgibt, sich herumwirft und zum Tor flieht; der Sieger setzt nach.']);
const PART_EN={kopf:'head',hals:'neck',brust:'shoulder',bauch:'flank',vl:'foreleg',hl:'hindquarters'};
const log=t=>{const b=S.battle;if(!b)return;b.log.unshift({time:Math.floor(b.time),text:t});b.log.length=Math.min(60,b.log.length);K.onLog?.(t);};
const once=(k,t)=>{const b=S.battle;b._xs=b._xs||{};if(b._xs[k])return;b._xs[k]=1;log(t);};

// ---------------------------------------------------------------- kleine Hilfen
function restore(b){const f=b.fig;if(b.xPace!=null){f.pace=b.xPace;b.xPace=null;}if(b.xRate!=null){f.rate=b.xRate;b.xRate=null;}C.back(f,0);}
function halt(b){C.go(b.fig,null);C.back(b.fig,0);b.ty=null;}
function setX(b,mode,R,dur=0){halt(b);b.mode=mode;b.clock=0;b.phase=0;b.duration=dur;b.pawed=false;if(R)b.xr=R.id;b.attacks[mode]=(b.attacks[mode]||0)+1;}
function endX(b){if(b.xl?.on)unlock(b.xl);restore(b);b.hlOver=null;b.jerk=0;b.swH=0;C.head(b.fig,'up');b.mode='approach';b.clock=0;b.phase=0;b.xl=null;}
function headTo(b,v,dt,r=3){const h=b.hlOver??(b.fig.hl||0);b.hlOver=h+cl(v-h,-r*dt,r*dt);}
function rivals(b){return S.battle.actors.filter(a=>a.stier&&a!==b&&a.team!==b.team&&!a.g.dead&&!a.fled&&!a.gone);}
function rival(b){const L=rivals(b);if(!L.length)return null;const R=act(b.xr);if(R&&L.includes(R)&&!(R.fleeing&&L.some(a=>!a.fleeing)))return R;
 return L.slice().sort((p,q)=>(p.fleeing-q.fleeing)||Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0];}
// zum Gegner drehen (Wenden im Stand über die Vorderansicht, Regel 10)
function faceTo(b,R){const fig=b.fig,want=R.x>=b.x?1:-1;if(want!==facing(b)&&!fig.turn&&!fig.turnWant){C.go(fig,null);C.back(fig,0);C.turn(fig,'stand');return false;}return !fig.turn&&!fig.turnWant&&facing(b)===want;}
// Abstand der Stirnen in Blickrichtung von A (größer 0: noch auseinander)
const gapOf=(A,B)=>(K.brow(B).x-K.brow(A).x)*facing(A);
const opposed=(A,B)=>facing(A)!==facing(B)&&(B.x-A.x)*facing(A)>0&&!A.fig.turn&&!B.fig.turn&&!A.fig.turnWant&&!B.fig.turnWant;
// Schub eines Rinds: Gewicht und Kraft, Kampfgeist (der Ochse schiebt ohne Feuer), dazu was an Kraft und Mut noch übrig ist (Vorschlag, eingemessen in ST19)
function force(b,t){const s=b.stier.stats;return Math.pow(b.P.mass,.85)*(.6+.4*s.kraft/50)*(.5+.5*b.P.wild)*(.45+.55*cl(b.energy/100,0,1))*(.55+.45*cl(b.morale/100,0,1))*(1+.12*Math.sin(t*1.9+(b.xSeed??=Math.random()*9)));}
// Sand hinter den Hinterhufen (stemmen, schieben)
function hindSand(b,n){const fig=b.fig,u=uOf(b),f=facing(b);if(!fig.feet)return;for(const i of [0,2]){const F=fig.feet[i];if(!F||Math.random()>.6)continue;const x=b.x+(F.x-fig.ox)*u,y=b.y+(F.z-fig.oz)*u*C.DK;
 for(let k=0;k<n;k++)b.dust.push({x:x+rnd(-2,2),y:y+rnd(-1,1),z:rnd(0,2),vx:-f*rnd(25,60),vy:rnd(-8,8),vz:rnd(25,60),c:Math.random()<.5?'#c9b17f':'#a8905f'});}if(b.dust.length>90)b.dust.splice(0,b.dust.length-90);}
// Schritttempo eines Rinds im Griff: über pace (STIER.step), die Beine laufen, nichts rutscht
// unter 5 Einheiten je Sekunde steht er (aus winzigem Schritttempo setzt das Beinmodell beim Anhalten die Hufe nach); Anlaufen erst ab 8 (kein Flattern)
function walk(b,v,back){const fig=b.fig;if(b.xPace==null)b.xPace=b.P.pc;const on=fig.go==='walk';if(v<(on?5:8)){C.go(fig,null);return;}if(on&&!!fig.back!==!!back&&(fig.v||0)>2){C.go(fig,null);return;}fig.pace=Math.max(v,5)/45;C.back(fig,back?1:0);C.go(fig,'walk');}

// ---------------------------------------------------------------- Drohen und Anlauf
function startFace(b,R,short){setX(b,'xface',R,short?rnd(.3,.6):rnd(1.2,2.6)*(1.25-.5*b.P.wild));}
function face(b,R,dt,t){const fig=b.fig;if(R.fleeing){startChase(b,R);return;}
 const ok=faceTo(b,R);if(!ok){headTo(b,.2,dt);return;}
 const tired=b.energy<30;headTo(b,tired?.15:.55,dt,2);
 if(!b.pawed&&b.clock>.45&&!tired){b.pawed=true;b.xFaces++;C.act(fig,'paw');C.expr(fig,'snort',t);
  once('face',b.g.name+' and '+R.g.name+' square up, heads low, pawing sand over their own backs. Somewhere a farmer is glad the fence held.');}
 if(tired){b.duration=Math.max(b.duration,b.clock+.2);if(b.clock>1&&!fig.expr)C.expr(fig,'snort',t);}
 const go=!tired&&!fig.act&&(b.pawed||b.duration<.7)&&(b.clock>b.duration||R.mode==='xrun'&&b.clock>.5);
 if(go)setX(b,'xrun',R);}
function run(b,R,dt,t){const fig=b.fig,f=facing(b),want=R.x>=b.x?1:-1;
 if(R.fleeing){startChase(b,R);return;}
 if(want!==f){startFace(b,R,true);return;}
 b.energy=Math.max(0,b.energy-dt*(fig.v>60?6:2));
 const oppo=opposed(b,R),g=gapOf(b,R),dy=Math.abs(R.y-b.y),u=uOf(b);
 b.ty=Math.abs(R.y-b.y)>5?(b.y+R.y)/2+(b.team?2:-2):null;// beide in eine Linie (Versatz bis 5 Bildpunkte bleibt: fester Vorder- und Hintergrund, kein Nachlenken)
 if(oppo){const gait=g>240&&b.energy>55?'gallop':g>60?'trot':'walk';C.back(fig,0);C.go(fig,gait);headTo(b,g<90?1:.35,dt,g<90?3:2);
  if(g<=2.5&&dy<14&&R.mode!=='xlock'){lock(b,R,t);return;}
  if(g<-25){startFace(b,R,true);return;}}
 else{// der Gegner zeigt Flanke oder Hinterteil (dreht sich, steht verkehrt, hängt am anderen Rind): Horn hinein
  const h=bodyNear(b,R);C.back(fig,0);C.go(fig,h.d>90?'trot':'walk');headTo(b,h.d<80?1:.4,dt,3);
  if(h.d<=3&&dy<h.dz){startFlank(b,R,t,true);return;}
  if(h.d<-30){startFace(b,R,true);return;}}
 if(b.clock>7)startFace(b,R);}
// Nächste Stelle am Körper des Gegners in Blickrichtung von b: Rumpf als Strecke von der Stirn bis hinter die Kruppe in seiner Drehung, Breite dazu
function bodyNear(b,R){const f=facing(b),w=K.brow(b),u=uOf(R),th=R.fig.th||0,c=Math.cos(th),s=Math.abs(Math.sin(th)),hw=8*u,ef=R.ext/u,er=Math.abs(R.NP?.hip??R.P.SH.L*.5)+7;
 const xf=R.x+c*ef*u,xr=R.x-c*er*u,front=(xf-xr)*f<0,near=(front?xf:xr)-f*s*hw,part=s>.55?'bauch':front?'brust':'hl';
 return {d:(near-w.x)*f,dz:12+14*s,part};}

// ---------------------------------------------------------------- Stirn an Stirn
function lock(A,B,t){const vi=(A.fig.v||0)+(B.fig.v||0),k=cl(vi/160,.2,1.4);
 for(const x of [A,B]){if(x.xl?.on)unlock(x.xl);halt(x);x.fig.v=0;x.mode='xlock';x.clock=0;x.phase=0;x.xr=(x===A?B:A).id;x.xLocks++;x.xClashes++;x.attacks.xlock=(x.attacks.xlock||0)+1;}
 const L={on:true,a:A.id,b:B.id,t0:t,next:t+(K.xActs?.length?.45:rnd(.6,1)),tw:null,press:0,pressT:0,boost:null,jolt:1,dir:0,pin:0,yieldAt:K.xYield!=null?t+(K.xYieldAt??1.6):null};A.xl=B.xl=L;
 for(const [x,y] of [[A,B],[B,A]]){K.hurt(x,'kopf',y.P.ram*.05*k*rnd(.8,1.2),'blunt',y);x.morale-=2*k;}
 log(vi>150?A.g.name+' and '+B.g.name+' meet head-on at a trot. The crack carries to the cheap seats; the horns lock.':A.g.name+' and '+B.g.name+' put their foreheads together and the horns lock. Neither has a reverse gear it wants to use.');
 K.xShot?.('clash',A,B,{v:vi});}
function unlock(L){L.on=false;for(const id of [L.a,L.b]){const x=act(id);if(!x)continue;restore(x);halt(x);x.jerk=0;x.swH=0;if(x.xl===L)x.xl=null;}}
function runLock(A,dt,t){const L=A.xl,B=act(L.b);
 if(!B||B.g.dead||A.g.dead||B.fled||B.mode!=='xlock'||B.xl!==L){unlock(L);if(!A.g.dead)startFace(A,B&&!B.g.dead?B:A,true);if(B&&!B.g.dead&&!B.fleeing)startFace(B,A,true);return;}
 const both=[A,B];
 // Kraft: Stemmen kostet viel (ein Rind kämpft in kurzen, heftigen Runden), die Erholung im Stand aus stepBull wird aufgehoben
 for(const x of both){const v=x.fig.v||0;x.energy=Math.max(0,x.energy-dt*((v<5?5:2)*x.P.stam+2.6));}
 // Schub: Gewicht und Kraft gegeneinander; Rucke geben kurz mehr
 let FA=force(A,t),FB=force(B,t);if(L.boost){L.boost.left-=dt;if(L.boost.id===A.id)FA*=1.5;else FB*=1.5;if(L.boost.left<=0)L.boost=null;}
 let net=(FA-FB)/(FA+FB);if(K.xWin!=null)net=K.xWin===A.team?.3:-.3;
 const P=net>=0?A:B,Y=P===A?B:A,fP=facing(P),an=Math.abs(net),dir=P===A?1:-1;
 const free=K.room(Y,fP)-4,pinned=free<2;
 let v=an<.04?0:cl((an-.04)*110,0,22);if(pinned){v=0;L.pin+=dt;if(L.pin>.5&&!L.pinSaid){L.pinSaid=1;Y.xWallPins++;log(P.g.name+' pins '+Y.g.name+' against the wall. There is nowhere left to go but sideways, and sideways is where the other horn is.');}}else L.pin=Math.max(0,L.pin-dt);
 // die Schubrichtung wechselt nur, wenn beide stehen (sonst würde der Körper ohne Bremsen umkehren)
 if(dir!==L.dir&&(A.fig.v>2||B.fig.v>2)){walk(A,0);walk(B,0);}
 else{L.dir=dir;const g=gapOf(A,B);// Abstand der Stirnen über das Schritttempo halten; an der Mauer geht der Unterlegene nicht weiter zurück (sonst rutschten seine Hufe)
  if(pinned&&g<-1){walk(Y,0);walk(P,cl(-10*g,0,20),true);}
  else{const vY=pinned?0:Math.min(cl(v-10*g,0,40),free*8),vP=pinned?cl(10*g,0,20):cl(v+10*g,0,40);walk(P,vP,false);walk(Y,vY,true);}}
 // Mut: wer zurückweicht oder an der Mauer steht, verliert ihn; wer vorangeht, gewinnt ihn
 if((Y.fig.v||0)>1||pinned){Y.morale-=dt*(1.5+(Y.fig.v||0)/7+(pinned?6:0))*(1.25-.6*Y.P.mut);P.morale=Math.min(100,P.morale+dt*1.2);}
 if(Math.random()<dt*(4+v*.4))hindSand(P,1);if(v<1&&Math.random()<dt*3)for(const x of both)hindSand(x,1);
 // Köpfe tief, Stirn an Stirn; Kopf herunterdrücken verschiebt die Höhe; Ruck; Hörner drehen
 if(L.pressT>0){L.pressT-=dt;if(L.pressT<=0)L.press=0;}
 for(const x of both)headTo(x,cl(.92+(x===A?L.press:-L.press),.55,1),dt,1.6);
 L.jolt=Math.max(0,L.jolt-dt*4);for(const x of both)x.jerk=.35*L.jolt;
 if(L.tw){const q=L.tw;q.u+=dt/q.dur;const s=Math.sin(Math.PI*cl(q.u,0,1));for(const x of both)x.swH=q.side*.26*s;
  if(!q.res&&q.u>=.5){const W=act(q.who),V=W===A?B:A,r=force(W,t)/force(V,t),p=cl(.2+.25*(r-1)+.2*W.P.wild,.1,.6);q.res=K.tierSure||Math.random()<p?'hit':'held';
   if(q.res==='hit'){W.xTwistHits++;const part=Math.random()<.7?'hals':'kopf',wd=K.hurt(V,part,W.P.gore*rnd(.12,.24),'stab',W);W.hornBlood=Math.max(W.hornBlood||0,.6);V.morale-=6+wd;
    log(V.g.dead?W.g.name+' levers the head of '+V.g.name+' aside and the horn goes in to the root. That was the neck.':W.g.name+' twists '+V.g.name+"'s head aside and a horn opens the "+PART_EN[part]+'. The crowd approves of geometry.');K.xShot?.('twist',W,V,{part,kill:V.g.dead});}}
  if(q.u>=1){L.tw=null;for(const x of both)x.swH=0;}}
 // nächster Ruck: wer gerade mehr Schub hat, handelt öfter
 if(t>=L.next&&!L.tw){const k=K.xActs?.length?K.xActs.shift():pick([['shove',.42],['twist',.33],['press',.25]]),who=K.xWho?act(K.xWho)||A:Math.random()<FA/(FA+FB)?A:B,other=who===A?B:A;K.xWho=null;
  if(k==='shove'){who.xShoves++;L.boost={id:who.id,left:.5};L.jolt=1;for(const x of both){K.hurt(x,'kopf',x===who?who.P.ram*.015:who.P.ram*.03,'blunt',x===who?other:who);}hindSand(who,4);other.morale-=3;
   if(Math.random()<.5)log(who.g.name+' drops its hindquarters and drives forward. '+other.g.name+' gives a step it did not plan to give.');}
  else if(k==='twist'){who.xTwists++;L.tw={who:who.id,side:Math.random()<.5?-1:1,u:0,dur:.75,res:null};}
  else{who.xPresses++;L.press=(who===A?1:-1)*.12;L.pressT=1;other.morale-=2;}
  L.next=t+rnd(.7,1.3);}
 // Ende: wer keinen Mut oder keine Kraft mehr hat, gibt auf; sind beide erschöpft, lassen sie ab
 if(t-L.t0>.8){const gives=x=>x.morale<(54-30*x.P.mut+22*(1-x.P.wild))||x.energy<5||K.health(x)<32;
  let Q=null;if(L.yieldAt!=null){if(t>=L.yieldAt){Q=both.find(x=>x.team===K.xYield)||B;K.xYield=null;}}
  else{const g=both.filter(gives);if(g.length)Q=g.sort((p,q)=>p.morale-q.morale)[0];}
  if(Q){unlock(L);startYield(Q,Q===A?B:A,t);return;}
  if(A.energy<12&&B.energy<12||t-L.t0>16){unlock(L);for(const x of both){x.xParts++;setX(x,'xpart',x===A?B:A,rnd(.8,1.3));}
   log(A.g.name+' and '+B.g.name+' unhook their horns and step back, both blowing like bellows. Round two is a matter of breath.');}}}

// ---------------------------------------------------------------- Aufgeben, Flankenstoß, Nachsetzen
function startYield(Y,W,t){Y.xYields++;W.xWins++;setX(Y,'xyield',W);Y.xRate=Y.fig.rate;Y.fig.rate=2.3;C.head(Y.fig,'up');Y.hlOver=null;C.expr(Y.fig,'white',t);
 log(Y.g.name+' breaks off and wheels away from '+W.g.name+'. For one long second the whole flank is on offer.');
 const sure=K.xFlankSure||K.tierSure;K.xFlankSure=false;
 if(sure||Math.random()<cl(.45+.45*W.P.wild,.4,.9)){startFlank(W,Y,t,false,sure);}else{setX(W,'xwin',Y);W.xWait=rnd(.2,.6);}}
function yieldStep(Y,W,dt,t){const fig=Y.fig;halt(Y);
 if(Y.phase===0){if(!fig.turn&&!fig.turnWant&&(fig.v||0)<1)C.turn(fig,'stand');if(fig.turn)Y.phase=1;if(Y.clock>2)Y.phase=1;return;}
 if(fig.turn||fig.turnWant)return;restore(Y);K.startFlee?.(Y);}
function startFlank(W,Y,t,direct,sure){setX(W,'xflank',Y);W.xFlanks++;W.xSure=!!sure;W.xDirect=!!direct;if(direct){W.phase=1;W.pc=0;hook(W,Y,t);}}
function hook(W,Y,t){const h=bodyNear(W,Y),part=h.part==='brust'?'bauch':h.part,wd=K.hurt(Y,part,W.P.gore*rnd(.3,.55)*(part==='hl'?.75:1),'stab',W);
 if(part==='hl')W.xRumpHits++;else W.xFlankHits++;W.hornBlood=Math.max(W.hornBlood||0,.8);Y.morale-=18+wd*2;W.xHit=true;
 log(Y.g.dead?W.g.name+' buries a horn in the '+PART_EN[part]+' of '+Y.g.name+' and the rival goes down for good.':part==='hl'?W.g.name+' helps '+Y.g.name+' on its way with a horn in the hindquarters.':W.g.name+' hooks a horn deep into the flank of '+Y.g.name+'. Retreat has a price, and that was it.');
 K.xShot?.('flank',W,Y,{part,kill:Y.g.dead});}
function flank(W,Y,dt,t){const fig=W.fig,f=facing(W);
 if(W.phase===0){// stößt nach, sobald der andere sich herumwirft
  const h=bodyNear(W,Y),want=Y.x>=W.x?1:-1;if(want!==f){startChase(W,Y);return;}
  // erst wenn die Flanke wirklich frei ist (Rumpf quer, oder schon das Hinterteil zugewandt), dann sofort im Trab: sie ist nur einen Augenblick frei
  const thY=Y.fig.th||0,open=Math.abs(Math.sin(thY))>.4||facing(Y)===f&&!Y.fig.turn;headTo(W,1,dt,4);
  if(open||Y.fleeing){C.back(fig,0);C.go(fig,h.d>12?'trot':'walk');}else halt(W);
  if((open||Y.fleeing)&&h.d<=3&&Math.abs(Y.y-W.y)<h.dz&&(W.xSure||Math.random()<.85)){W.phase=1;W.pc=W.clock;halt(W);W.fig.v=Math.min(W.fig.v||0,20);hook(W,Y,t);return;}
  if(h.d<-25||W.clock>3.2){startChase(W,Y);return;}return;}
 // Haken: Kopf tief, Ruck nach oben (0,22 s), zurück
 halt(W);const s=W.clock-(W.pc||0);if(s<.22){const e=ease(s/.22);W.hlOver=lerp(1,.2,e);W.jerk=e;}else if(s<.5){const e=ease((s-.22)/.28);W.jerk=1-e;W.hlOver=lerp(.2,.5,e);}else{W.jerk=0;startChase(W,Y);}}
function startChase(W,Y){if(!Y||Y.g.dead){setX(W,'xwin',Y);return;}W.xChases++;setX(W,'xchase',Y,rnd(1.4,2.6));}
function chase(W,Y,dt,t){const fig=W.fig,want=Y.x>=W.x?1:-1;headTo(W,.5,dt,2);
 if(want!==facing(W)&&!fig.turn&&!fig.turnWant){C.turn(fig,(fig.v||0)>25?'run':'stand');}
 if(!fig.turn){C.go(fig,Math.abs(Y.x-W.x)>120?'trot':'walk');}
 if(W.clock>W.duration||Y.fled||Y.g.dead||!Y.fleeing&&W.clock>.8||Math.abs(Y.y-W.y)<20&&bodyNear(W,Y).d<34){setX(W,'xwin',Y);W.xWait=0;}}
function win(W,Y,dt,t){const fig=W.fig;halt(W);headTo(W,0,dt,1.5);
 if(!W.phase&&W.clock>(W.xWait||0)){W.phase=1;C.expr(fig,'toss',t);log(W.g.name+' stands in the middle of the sand with its head up and bellows at the gate. Nobody in the stands argues.');}
 if(W.phase===1&&W.clock>2.2){W.phase=2;C.expr(fig,'snort',t);}
 // kommt der Verlierer nicht fort (Flucht aus), beginnt es von vorn
 if(Y&&!Y.fleeing&&!Y.g.dead&&W.clock>4)startFace(W,Y);}
function part(b,R,dt,t){const fig=b.fig;headTo(b,.25,dt,2);if(b.clock<b.duration){if(b.xPace==null)b.xPace=b.P.pc;fig.pace=b.P.pc*.7;C.back(fig,1);C.go(fig,'walk');return;}
 restore(b);halt(b);startFace(b,R);b.duration=rnd(1.8,3.2);}

// ---------------------------------------------------------------- Knöpfe im Kampf-Editor (erstes Rind der Seite A)
function forcedX(b,t){const k=K.force;K.force=null;const R=rival(b);if(!R)return;b.xr=R.id;R.xr=b.id;for(const x of [b,R])x.energy=Math.max(x.energy,85);
 const L=b.xl?.on?b.xl:null;
 if(k==='xclash'){if(L)unlock(L);for(const x of [b,R]){restore(x);setX(x,'xrun',x===b?R:b);}return;}
 if(k==='xpush'||k==='xtwist'){K.xActs=[k==='xpush'?'shove':'twist'];K.xWho=b.id;if(L){L.next=t;b.mode='xlock';}else for(const x of [b,R]){restore(x);setX(x,'xrun',x===b?R:b);}return;}
 if(k==='xyield'||k==='xflank'){K.xYield=R.team;K.xYieldAt=k==='xflank'?.9:2.2;K.xFlankSure=k==='xflank';if(L){L.yieldAt=t+.2;b.mode='xlock';}else for(const x of [b,R]){restore(x);setX(x,'xrun',x===b?R:b);}}}

// ---------------------------------------------------------------- Entscheidung je Bild (vor dem gewohnten Ablauf in stepBull)
function bullDecide(b,dt,t){const bt=S.battle;if(!K.OPT.stiere||!bt.hasRivals)return false;
 if(b.g.dead||b.fleeing||b.fled||b.mode==='flee')return false;
 if(K.force&&b.team===0&&XFORCE.includes(K.force))forcedX(b,t);
 const L=b.xl;if(L?.on&&b.mode!=='xlock')b.mode='xlock';// ein Knopf im Editor setzt den Modus zurück
 if(b.mode==='xlock'){if(!L?.on){startFace(b,act(b.xr)||b,true);}
  else if(L.a!==b.id){const A=act(L.a);if(!A||A.g.dead||A.mode!=='xlock'||A.xl!==L){unlock(L);startFace(b,A&&!A.g.dead?A:b,true);}else return true;}// der Partner rechnet beide
  else{runLock(b,dt,t);return true;}}
 const R=rival(b);
 if(!R){if(XM.includes(b.mode))endX(b);return false;}
 if(!XM.includes(b.mode)){if(['recoil','wall','charge','impale','gore'].includes(b.mode)&&b.clock<4)return false;startFace(b,R);}
 if(b.mode!=='xyield'&&b.mode!=='xflank'&&b.mode!=='xchase'&&b.mode!=='xwin')b.xr=R.id;
 const T=act(b.xr)||R;
 switch(b.mode){
  case 'xface':face(b,T,dt,t);break;
  case 'xrun':run(b,T,dt,t);break;
  case 'xyield':yieldStep(b,T,dt,t);break;
  case 'xflank':flank(b,T,dt,t);break;
  case 'xchase':chase(b,T,dt,t);break;
  case 'xwin':win(b,T,dt,t);break;
  case 'xpart':part(b,T,dt,t);break;}
 return true;}
const prevDecide=K.tierStep;K.tierStep=function(b,dt,t){return bullDecide(b,dt,t)||!!prevDecide?.(b,dt,t);};

// ---------------------------------------------------------------- Bauen und Platz
const prevAfter=K.afterBuild;K.afterBuild=function(b,spec){prevAfter?.(b,spec);
 b.hasRivals=[0,1].every(tm=>b.actors.some(a=>a.stier&&a.team===tm));for(const a of b.actors)if(a.stier)for(const k of CNTX)a[k]=0;};
// Rinder stehen nicht ineinander (außer Stirn an Stirn und beim Stoß): der langsamere weicht in der Tiefe, höchstens 1 Bildpunkt je Bild
const prevPost=K.postStep;K.postStep=function(bt,dt){prevPost?.(bt,dt);if(!bt.hasRivals||!K.OPT.stiere)return;
 const L=bt.actors.filter(a=>a.stier&&!a.g.dead&&!a.gone);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j];
  if(p.xl?.on&&p.xl===q.xl||p.mode==='xflank'||q.mode==='xflank')continue;
  const ext=(p.P.SH.L*uOf(p)+q.P.SH.L*uOf(q))*.42,dx=Math.abs(q.x-p.x),dy=q.y-p.y;if(dx>ext||Math.abs(dy)>14)continue;
  const s=(p.fig.v||0)<(q.fig.v||0)?p:q,sg=(s===p?-1:1)*(Math.sign(dy)||1);s.y=cl(s.y+sg*Math.min(1,14-Math.abs(dy)),K.BY?.[0]??190,K.BY?.[1]??605);}};
})();
