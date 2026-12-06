'use strict';
// WAS DIE DATEI TUT: STIER GEGEN TIERE (ST4a: Hunde; ST4b: Bären aus baer-kampf.js; ST4c: Großkatzen aus katze-kampf.js; eigenständige Testversion, wird nur vom Stier-Kampf-Editor dist/stier-kampf.html nach dist/stier-kampf.js geladen)
// =====================================================================================================
// Echtes Tier als Maßstab (Hetzhunde an Rindern, Bullenbeißer): Hunde fassen das Rind vorn an Nase, Ohr und Wamme oder am Vorderlauf, von hinten an
// Hinterlauf und Flanke. Der Stier wehrt sich so, wie es Rinder tun: Hängt ein Hund an Nase oder Ohr, schüttelt er den Kopf, bis der Hund abfliegt
// (je schwerer der Stier gegen den Hund, desto eher); steht ein Hund vor dem Kopf, senkt er ihn und wirft den Hund mit dem Horn hoch; hängt oder steht
// ein Hund hinten, schlägt er mit dem Hinterhuf aus; liegt ein Hund vor ihm, stößt er mit dem Horn hinein. Im Ansturm fliegen Hunde, die nicht zur Seite
// springen, über das Horn, Liegende werden getrampelt. Ein Hund an der Nase kostet viel Mut, jede weitere Meute auch.
// hund.js bleibt unverändert: der Bisspunkt kommt über M.contactAnchor aus dem Skelett des Rinds (STIER), das Umreißen eines Rinds durch Hunde gibt es nicht
// (M.knockdown liefert für Rinder nichts). Anschlüsse in stier-kampf.js: K.stepOther, K.postStep, K.tierStep, K.tierLane, K.hitOther, K.afterBuild, K.logDone.
// Bewegung nur über die Hebel, die das Rind schon hat (Kopf senken hlOver, Kopf hochreißen jerk, Kopf seitlich swH, Ausschlagen kick), keine neue Zeichnung.
// Notausschalter ?stierHunde=0 (K.OPT.hunde). Werte vorläufig (ST19).
(()=>{
const M=window.MG,C=window.STIER,K=C?.K;if(!M||!K)return;
const S=M.s,DG=()=>window.DOG,cl=M.clamp,TAU=Math.PI*2;
const rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,ease=t=>{t=cl(t,0,1);return t*t*(3-2*t);};
const act=id=>S.battle?.actors.find(a=>a.id===id),facing=b=>C.state(b.fig).facing,uOf=b=>b.P.sz*K.SCALE;
const BX=K.BX,BY=[190,605],G=520;
K.OPT.hunde=1;try{if(new URLSearchParams(location.search).get('stierHunde')==='0')K.OPT.hunde=0;}catch{}
const TM=['tshake','ttoss','tkick','tgore'];K.TIER_MODES=TM;
const CNT=['dShakes','dShakeOffs','dTosses','dTossHits','dKicks','dKickHits','dGores','dTramples','dLaneHits','dLaneDodges','dKills','dGripped'];for(const k of CNT)if(!K.CNT.includes(k))K.CNT.push(k);
K.ATTACKS.push(['tshake','Shake the dog off','Hund abschütteln','Hängt ein Hund an Nase oder Ohr, schüttelt der Stier den Kopf hin und her, bis der Hund abfliegt.'],
 ['ttoss','Toss the dog','Hund hochwerfen','Steht ein Hund vor dem Kopf (oder hängt am Vorderlauf), senkt er den Kopf und wirft ihn mit dem Horn hoch.'],
 ['tkick','Kick the dog','Hund ausschlagen','Steht oder hängt ein Hund hinten, schlägt er mit dem Hinterhuf nach ihm aus.'],
 ['tgore','Gore the dog','Hund aufspießen','Liegt ein Hund vor ihm, stößt er das Horn von oben hinein und reißt den Kopf hoch.']);
const DOGF=2.2;// Wucht des Rinds am Hund (Schaden in Hundeeinheiten wie Katze gegen Hund in katze-kampf.js, Vorschlag)

// ---------------------------------------------------------------- Wo der Hund am Rind hängt (Stelle aus dem Skelett des Rinds)
// nach der Höhe: vorn Kopf, Hals und Arme des Menschen (hoch) → Nase oder Ohr, Brust, Schultern und Bauch → Wamme, Beine → Vorderlauf; hinten Arme und Beine → Hinterlauf, sonst Flanke
const LIMB=/^(l|r)(ua|fa|h|t|sh|f)$/,ARM=/^(l|r)(ua|fa|h)$/,SP_PART={nase:'kopf',ohr:'kopf',wamme:'hals',vl:'vl',hl:'hl',flanke:'bauch'};
const SP_EN={nase:'nose',ohr:'ear',wamme:'dewlap',vl:'foreleg',hl:'hind leg',flanke:'flank'};K.SP_EN=SP_EN;
const SP_DE={nase:'Nase',ohr:'Ohr',wamme:'Wamme',vl:'Vorderlauf',hl:'Hinterlauf',flanke:'Flanke'};K.SP_DE=SP_DE;
const idn=d=>{const s=String(d?.id||'');let h=0;for(let i=0;i<s.length;i++)h=h*31+s.charCodeAt(i)|0;return Math.abs(h);};
function spotOf(v,part,d){const k=d?._sp;if(d&&d.victim===v.id&&k&&k.v===v.id&&k.p===part)return k.s;
 const front=d?(d.x-v.x)*facing(v)>-v.ext*.15:true;let s;
 if(front)s=part==='head'||part==='neck'||ARM.test(part)?(((d?.grips||0)+idn(d))%3===2?'ohr':'nase'):LIMB.test(part)?'vl':'wamme';
 else s=LIMB.test(part)?'hl':'flanke';
 if(d&&d.victim===v.id)d._sp={v:v.id,p:part,s};return s;}
K.spotOf=spotOf;
// Bildpunkt der Stelle (Arenakoordinaten mit abgezogener Höhe, wie M.contactAnchor)
function spotWorld(b,s){const u=uOf(b);if(s==='nase'){const w=K.brow(b);return {x:w.x,y:w.y+1.5*u};}
 const w=K.partWorld(b,SP_PART[s]);let y=b.y-w.z;if(s==='ohr')y-=3*u;else if(s==='wamme')y+=5*u;return {x:w.x,y};}
K.spotWorld=spotWorld;
const baseAnchor=M.contactAnchor;M.contactAnchor=function(v,part){if(!v?.stier||!K.OPT.hunde||!S.battle?.hasDogs||!v.fig?._R)return baseAnchor.apply(this,arguments);
 let d=K.asking?.dog?K.asking:null;if(!d){let best=1e9;for(const a of S.battle.actors)if(a.dog&&!a.g.dead&&(a.victim===v.id||a.target===v.id)){const q=Math.hypot(a.x-v.x,a.y-v.y);if(q<best){best=q;d=a;}}}
 return spotWorld(v,spotOf(v,part,d));};
// Hunde reißen kein Rind um (hund.js ruft M.knockdown wie am Menschen)
const baseKnock=M.knockdown;M.knockdown=function(t){if(t?.stier&&K.OPT.hunde)return false;return baseKnock.apply(this,arguments);};
// Biss am Rind (hund.js trifft über M.hit → M.rexReceive): Stelle nach dem Hängepunkt; die Nase ist empfindlich (mehr Schmerz, viel weniger Mut)
const baseRec=M.rexReceive;M.rexReceive=function(a,d,proj,snap){if(!(d?.stier&&a?.dog&&K.OPT.hunde))return baseRec.apply(this,arguments);if(d.g.dead)return;
 const ef=snap||M.effective(a),s=spotOf(d,ef.partId,a),nose=s==='nase';const wd=K.hurt(d,SP_PART[s],(ef.damage||10)*rnd(.85,1.15)*(nose?.45:s==='ohr'?.35:1),'bite',a);// Nase und Ohr: Schmerz und Blut, aber kein Schädelbruch
 if((nose||s==='ohr')&&!d.g.dead)d.tissue.kopf=Math.max(d.tissue.kopf,d.max.kopf*.35);
 if(nose)d.morale-=wd*1.2*(1.2-d.P.mut);if(wd>1&&['approach','threat'].includes(d.mode))d.grudge=a.id;d.hitAt=S.battle?.time||0;};

// ---------------------------------------------------------------- Hilfen
const hangers=b=>S.battle.actors.filter(a=>a.dog&&!a.g.dead&&a.mode==='grip'&&a.victim===b.id);K.hangers=hangers;
const free=d=>d.dog&&!d.g.dead&&!d.down&&!d.tfly&&d.mode!=='grip'&&d.mode!=='leap'&&!DG().out(d);
const log=t=>{const b=S.battle;if(!b)return;b.log.unshift({time:Math.floor(b.time),text:t});b.log.length=Math.min(60,b.log.length);K.onLog?.(t);};
const pick=L=>{let s=0;for(const [,w] of L)s+=w;let r=Math.random()*s;for(const [k,w] of L){if((r-=w)<=0)return k;}return L[0][0];};
function halt(b){C.go(b.fig,null);b.ty=null;}
function setMode(b,mode,V){halt(b);b.mode=mode;b.clock=0;b.duration=0;b.phase=0;b.pc=0;b.tv=V?.id||null;b.tres=null;b.tWait=0;b.hl0=b.fig.hl||0;b.attacks[mode]=(b.attacks[mode]||0)+1;}
function endMode(b,cool){b.tSure=false;b.hlOver=null;b.jerk=0;b.kick=0;b.swH=0;C.head(b.fig,'up');b.mode='approach';b.clock=0;b.phase=0;b.tv=null;b.threatDone=true;b.cool=cool??rnd(.3,.7);b.tCool=S.battle.time+rnd(.25,.5);}
function rel(b,V){const f=facing(b);return {dx:(V.x-b.x)*f,dy:Math.abs(V.y-b.y)};}
const front=(b,V)=>{const r=rel(b,V),u=uOf(b);return r.dx>b.ext*.55&&r.dx<b.ext+32*u&&r.dy<26*u;};
const behind=(b,V)=>{const r=rel(b,V),u=uOf(b),hip=Math.abs(b.NP?.hip||b.P.SH.L*.5)*u;return r.dx<-hip*.6&&r.dx>-(hip+38*u)&&r.dy<24*u;};
// Hund fliegt (hochgeworfen, abgeschüttelt, weggetreten): Ort und Höhe rechnet diese Datei, hund.js ruht so lange; danach liegt er kurz
// Im Flug zeichnet hund.js den Hund in der Haltung des Ansprungs (Läufe angezogen, Nase erst hoch, dann tief); er liegt erst nach dem Aufschlag
function fling(b,d,vx,vy,vz,why){const D=DG();vz=Math.min(vz,235);// höchstens rund 53 Einheiten hoch: der Schatten in hund.js schrumpft bis zur Höhe 60
 D.release(d);d.tfly={vx,vy,vz,why,by:b.id};d.z=Math.max(d.z||0,2);d.down=false;D.state(d,'leap',Math.max(.3,2*vz/G));d.velocity=0;d.moveSpeed=0;}// Blickrichtung bleibt: weggetreten und abgeschüttelt fliegt er mit dem Rücken voran
function stepFly(b,d,dt){const F=d.tfly;d.clock+=dt;F.vz-=G*dt;d.x=cl(d.x+F.vx*dt,BX[0]+8,BX[1]-8);d.y=cl(d.y+F.vy*dt,BY[0],BY[1]);d.z=cl((d.z||0)+F.vz*dt,0,56);
 if(d.x<=BX[0]+8||d.x>=BX[1]-8)F.vx*=-.3;
 if(d.z<=0&&F.vz<0){const vi=Math.abs(F.vz),hit=cl((vi-120)/40,0,9);d.tfly=null;d.z=0;
  if(hit>0&&!d.g.dead)DG().hurt(d,pick([['brust',.4],['bauch',.3],['kopf',.15],['vl',.15]]),hit*DOGF,'blunt',act(F.by)||null);
  try{M.emit?.(d.x,d.y,8,'#bda579',60);}catch{}
  if(!d.g.dead){DG().state(d,'down',rnd(.7,1.3)+hit*.06);d.down=true;}else{const B=act(F.by);if(B&&!B._kd?.has(d.id)){(B._kd||(B._kd=new Set())).add(d.id);B.dKills++;}}}}
function dogHit(b,d,part,dmg,kind){const D=DG(),dead0=d.g.dead;D.hurt(d,part,dmg*DOGF*K.OPT.schaden,kind,b);b.hits++;if(!dead0&&d.g.dead){b.kills++;b.dKills++;(b._kd||(b._kd=new Set())).add(d.id);}return true;}
// strike() aus stier-kampf.js für Tiere (Hunde)
K.hitOther=function(b,t,kind,dmg,at){if(!t?.dog||t.g.dead)return false;return dogHit(b,t,['kopf','hals','brust','bauch','vl','hl'].includes(at)?at:pick([['brust',.4],['bauch',.3],['hals',.15],['kopf',.15]]),dmg,kind==='gore'?'stab':'blunt');};

// ---------------------------------------------------------------- Entscheidung: was tut der Stier gegen Hunde (vor dem gewohnten Ablauf in stepBull)
K.tierStep=function(b,dt,t){const bt=S.battle;if(!K.OPT.hunde||!bt.hasDogs)return false;
 if(TM.includes(b.mode)){run(b,dt,t);return true;}
 if(TM.includes(K.force)&&b.team===0&&!b.g.dead&&b.mode==='approach'&&forced(b,t))return true;
 if(b.g.dead||!['approach','threat','space','blown'].includes(b.mode)||b.fig.turn||b.fig.turnWant||(b.tCool||0)>t)return false;
 b.tCool=t+.2;const H=hangers(b);
 if(H.length){const sp=d=>spotOf(b,d.gripPart,d),hd=H.find(d=>['nase','ohr'].includes(sp(d)));
  if(hd&&(b.energy>2||Math.random()<.5)){start(b,'tshake',hd,t);return true;}
  if(b.mode==='blown')return false;
  const bk=H.find(d=>['hl','flanke'].includes(sp(d)));if(bk&&b.energy>4){start(b,'tkick',bk,t);return true;}
  const fr=H.find(d=>['vl','wamme'].includes(sp(d)));if(fr){start(b,'ttoss',fr,t);return true;}}
 if(b.mode==='blown'||b.energy<6)return false;
 const L=bt.actors.filter(a=>a.dog&&a.team!==b.team&&!a.g.dead&&!a.tfly&&!DG().out(a)||a.dog&&a.team!==b.team&&!a.g.dead&&a.down&&!a.tfly);
 const ly=L.find(d=>d.down&&front(b,d));if(ly&&Math.random()<.5+.4*b.P.wild){start(b,'tgore',ly,t);return true;}
 const fr=L.filter(d=>free(d)&&front(b,d)).sort((p,q)=>rel(b,p).dx-rel(b,q).dx)[0];if(fr&&Math.random()<.45+.4*b.P.wild){start(b,'ttoss',fr,t);return true;}
 const bk=L.find(d=>free(d)&&behind(b,d));if(bk&&Math.random()<.35+.3*b.P.wild){start(b,'tkick',bk,t);return true;}
 return false;};
// Knopf im Kampf-Editor (Angriff auslösen): der nächste Hund wird an die passende Stelle gesetzt (wie die Übungsfigur bei Bär und Katze), dann läuft die Abwehr
function forced(b,t){const k=K.force;K.force=null;const L=S.battle.actors.filter(a=>a.dog&&a.team!==b.team&&!a.g.dead);if(!L.length)return false;
 const V=L.sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0],f=facing(b),u=uOf(b),D=DG(),hip=Math.abs(b.NP?.hip||b.P.SH.L*.5)*u;
 V.tfly=null;V.z=0;D.release(V);for(const a of S.battle.actors)if(a.dog&&a!==V&&a.victim===b.id&&k==='tshake'){D.release(a);D.state(a,'backoff',.6);}
 if(k==='tshake'){V.down=false;V.mode='grip';V.clock=0;V.duration=(V.P.hold||3)*1.5;// wie beginGrip in hund.js
  V.victim=b.id;V.gripPart='head';V.grips=(V.grips||0)+1;V._sp={v:b.id,p:'head',s:K.forceSpot==='ohr'?'ohr':'nase'};K.forceSpot=null;V.gripFace=-f;V.gripT=.5;V.a=V.gripFace>0?0:Math.PI;V.interruptDamage=0;V.shakeT=.25;V.gkT=null;V.gkHit=null;
  const w=spotWorld(b,'nase');V.x=cl(w.x+f*20*V.P.sz,BX[0],BX[1]);V.y=b.y+2;V._px=V.x;V._py=V.y;}
 else{V.down=k==='tgore';D.state(V,k==='tgore'?'down':'stalk',k==='tgore'?6:0);V.x=cl(k==='tkick'?b.x-f*(hip+8*u):b.x+f*(b.ext+(k==='tgore'?4:10)*u),BX[0]+10,BX[1]-10);V.y=b.y+2;V._px=V.x;V._py=V.y;V.a=Math.atan2(0,b.x-V.x);V.cool=Math.max(V.cool||0,1.2);}
 start(b,k,V,t);b.tSure=!!K.tierSure;return true;}// K.tierSure (Tests): der Hund weicht nicht aus, das Abschütteln gelingt nach dem sechsten Schlag
function start(b,mode,V,t){setMode(b,mode,V);b.energy-=mode==='tshake'?2:3;
 if(mode==='tshake'){b.dShakes++;b.duration=rnd(1.3,2.3);b.shN=0;b.shSide=V.y>=b.y?1:-1;
  log(b.g.name+' has '+V.g.name+' hanging off its '+SP_EN[spotOf(b,V.gripPart,V)]+' and starts shaking its head like a dog with a rag, which is ironic.');}
 else if(mode==='ttoss'){b.dTosses++;if(Math.random()<.5)log(b.g.name+' drops its head under '+V.g.name+'.');}
 else if(mode==='tkick'){b.dKicks++;b.kickLeg=facing(b)>0?2:0;}
 else b.dGores++;}

// ---------------------------------------------------------------- Ablauf der Abwehr (Bild für Bild über die Hebel des Rinds)
function run(b,dt,t){const fig=b.fig,V=act(b.tv),c=b.clock+=dt,k=b.mode,f=facing(b),u=uOf(b);halt(b);
 b.energy=Math.max(0,b.energy-dt*2);
 if(b.phase===0&&c<.4&&(b.tWait+=dt)<1.5&&((fig.v||0)>3||C.moving?.(fig))){b.clock=0;return;}// erst ausrollen lassen: die Abwehr beginnt im Stand (Hufe stehen fest)
 if(k==='tshake'){// Kopf tief-halb, hin und her (3 Schläge je Sekunde), dazu ein Ruck nach oben in jedem Schlag
  const on=V&&!V.g.dead&&V.mode==='grip'&&V.victim===b.id,e=ease(c/.2),fade=on?1:Math.max(0,1-(c-(b.offAt??c))/.3);if(!on&&b.offAt==null)b.offAt=c;
  const ph=c*TAU*3,amp=.42*e*fade;b.swH=b.shSide*f*amp*Math.sin(ph);b.jerk=.35*e*fade*Math.abs(Math.sin(ph));b.hlOver=lerp(b.hl0,.45,e)*fade+(b.hl0*(1-fade));
  const n=Math.floor((c+.0833)/(1/6));// Umkehrpunkt des Kopfs: dann reißt es am Hund
  if(on&&n>b.shN&&c>.2){b.shN=n;const D=DG(),q=b.P.mass/Math.max(5,V.dog.weight),p=cl(.04+.009*q,.05,.3)*(b.energy<10?.5:1);
   dogHit(b,V,pick([['kopf',.4],['hals',.4],['brust',.2]]),rnd(.8,1.6),'blunt');
   if(!b.tSure&&Math.random()<p||V.g.dead||b.tSure&&b.shN>=6){const sd=Math.sign(Math.sin(ph))*b.shSide||1;b.dShakeOffs++;const sp0=spotOf(b,V.gripPart,V);fling(b,V,f*rnd(60,110),sd*rnd(50,90),rnd(150,210),'shake');K.tierShot?.('shake',b,V,{spot:sp0,kill:V.g.dead});
    log(V.g.dead?b.g.name+' shakes '+V.g.name+' off. It lands like laundry and does not get up.':b.g.name+' whips its head round and '+V.g.name+' lets go of the '+SP_EN[spotOf(b,V.gripPart,V)]+' somewhere over the crowd.');b.offAt=c;}}
  if(c>b.duration||!on&&c-(b.offAt??c)>.3){if(on)log(V.g.name+' is still attached. The bull stops to breathe, the dog does not.');endMode(b,on?.1:undefined);}
  return;}
 if(k==='ttoss'){// 1 Kopf ganz tief (0,3 s), 2 Horn hochreißen (0,22 s), 3 zurück (0,4 s)
  if(b.phase===0){const e=ease(c/.3);b.hlOver=lerp(b.hl0,1,e);if(c>.05&&!b.sn){b.sn=1;C.expr(fig,'snort',t);}
   if(V&&!V.g.dead&&free(V)&&c>.12&&!b.tres&&!b.tSure&&Math.random()<V.P.evade*1.3*(V.energy>30?1:.4)){b.tres='miss';DG().state(V,'evade',.4);V.escapeAngle=Math.atan2(V.y-b.y,(V.x-b.x))+rnd(-.6,.6);}
   if(c>=.3){b.phase=1;b.pc=c;b.sn=0;C.expr(fig,'toss',t);}}
  else if(b.phase===1){const uu=cl((c-b.pc)/.22,0,1),e=ease(uu);b.hlOver=1-e;b.jerk=e;
   if(!b.tres&&uu>=.45){const tip=K.hornTip(b),grip=V?.mode==='grip'&&V.victim===b.id,near=V&&!V.g.dead&&!V.tfly&&(grip||Math.abs(V.x-tip.x)<22*u+(V.r||12)*.6&&Math.abs(V.y-b.y)<24*u);
    b.tres=near?'hit':'air';if(near){b.dTossHits++;const sf=b.P.mass/Math.max(5,V.dog.weight);dogHit(b,V,pick([['bauch',.45],['brust',.4],['hals',.15]]),b.P.gore*rnd(.35,.6),'stab');
     const over=Math.random()<.55;fling(b,V,over?-f*rnd(30,90):f*rnd(10,50),over?rnd(-20,20):(V.y>=b.y?1:-1)*rnd(60,110),cl(rnd(240,330)*Math.sqrt(cl(sf/12,.5,1.4)),180,420),'toss');K.tierShot?.('toss',b,V,{over,kill:V.g.dead});
     log(V.g.dead?b.g.name+' gets a horn under '+V.g.name+' and throws it over its shoulder. It comes down dead.':over?b.g.name+' hooks '+V.g.name+' up and tosses it clean over its back.':b.g.name+' hooks '+V.g.name+' and flings it aside like a boot.');}}
   if(uu>=1){b.phase=2;b.pc=c;}}
  else{const e=ease((c-b.pc)/.4);b.jerk=1-e;b.hlOver=0;if(e>=1)endMode(b);}
  return;}
 if(k==='tkick'){// 1 Gewicht nach vorn, Bein zieht an (0,3 s), 2 Huf schnellt nach hinten (0,15 s), 3 zurück (0,4 s); wie das Ausschlagen gegen Menschen (ST3c1)
  if(b.phase===0){const e=ease(c/.3);b.kick=-.3*e;b.hlOver=lerp(b.hl0,.35,e);
   if(V&&free(V)&&c>.15&&!b.tres&&!b.tSure&&Math.random()<V.P.evade*.9*(V.energy>30?1:.4)){b.tres='miss';DG().state(V,'evade',.35);V.escapeAngle=Math.atan2(V.y-b.y,V.x-b.x);}
   if(c>=.3){b.phase=1;b.pc=c;}}
  else if(b.phase===1){const uu=cl((c-b.pc)/.15,0,1);b.kick=lerp(-.3,1,ease(uu));
   if(!b.tres&&(b.kick>=.75||uu>=1)){const h=K.hoofW(b),grip=V?.mode==='grip'&&V.victim===b.id,near=V&&!V.g.dead&&!V.tfly&&(grip&&(b.tSure||Math.random()<.8)||Math.abs(V.x-h.x)<18*u+(V.r||12)*.6&&Math.abs(V.y-b.y)<24*u);
    b.tres=near?'hit':'air';if(near){b.dKickHits++;dogHit(b,V,pick([['kopf',.35],['brust',.45],['vl',.2]]),b.P.gore*rnd(.3,.5),'blunt');fling(b,V,-f*rnd(100,170),rnd(-30,30),rnd(70,120),'kick');
     log(V.g.dead?b.g.name+' kicks out behind and '+V.g.name+' stops being a problem.':b.g.name+' lashes out with a hind hoof. '+V.g.name+' leaves backwards, yelping.');}}
   if(uu>=1){b.phase=2;b.pc=c;}}
  else{const e=ease((c-b.pc)/.4);b.kick=1-e;b.hlOver=.35*(1-e);if(e>=1)endMode(b);}
  return;}
 // tgore: Kopf bis an den Boden (0,4 s), Horn hinein und hochreißen (0,22 s), zurück (0,4 s)
 if(b.phase===0){const e=ease(c/.4);b.hlOver=lerp(b.hl0,1.15,e);if(c>=.4){b.phase=1;b.pc=c;}if(V&&!V.down&&!V.g.dead&&c<.3){endMode(b);}}
 else if(b.phase===1){const uu=cl((c-b.pc)/.22,0,1),e=ease(uu);b.hlOver=1.15*(1-e);b.jerk=e*.8;
  if(!b.tres&&uu>=.3){const tip=K.hornTip(b),near=V&&!V.g.dead&&!V.tfly&&V.down&&Math.abs(V.x-tip.x)<24*u+(V.r||12)*.6&&Math.abs(V.y-b.y)<24*u;b.tres=near?'hit':'air';
   if(near){dogHit(b,V,pick([['bauch',.4],['brust',.35],['hals',.25]]),b.P.gore*rnd(.4,.7),'stab');if(!V.g.dead&&Math.random()<.4)fling(b,V,-f*rnd(20,60),rnd(-30,30),rnd(120,180),'gore');
    log(V.g.dead?b.g.name+' drives a horn into '+V.g.name+' where it lies. Nobody calls the dog again.':b.g.name+' puts a horn into '+V.g.name+' while it is down.');}}
  if(uu>=1){b.phase=2;b.pc=c;}}
 else{const e=ease((c-b.pc)/.4);b.jerk=.8*(1-e);b.hlOver=0;if(e>=1)endMode(b);}}

// ---------------------------------------------------------------- Ansturm durch Hunde (aus lane() in stier-kampf.js, je Bild und Hund); Hunde sind wendig, die meisten springen beiseite
K.tierLane=function(b,V){if(!V.dog||!K.OPT.hunde||V.g.dead||V.tfly)return;const f=facing(b),w=K.brow(b),v=b.fig.v||0,u=uOf(b),pre=b.tLane||(b.tLane={}),dx=(V.x-w.x)*f,dy=Math.abs(V.y-b.y),was=pre[V.id];pre[V.id]=dx;
 if(v<90||b.fig.turn||b.hitIds.has(V.id)||V.mode==='grip'&&V.victim===b.id)return;const L=K.laneOf(b,V).graze;if(was==null||!(was>0&&dx<=0)||dy>L)return;b.hitIds.add(V.id);
 const sf=cl(v/(380*b.P.pc),0,1.1);
 if(V.down){if(Math.random()<.6){b.dTramples++;b.tramples++;dogHit(b,V,pick([['brust',.4],['bauch',.4],['kopf',.2]]),b.P.gore*rnd(.3,.5)*(.5+sf),'blunt');log(b.g.name+' gallops straight over '+V.g.name+'.');}return;}
 if(!V.down&&V.mode!=='leap'&&Math.random()<cl(.3+V.P.evade*1.8,.3,.85)*(V.energy>30?1:.5)){b.dLaneDodges++;DG().state(V,'evade',.45);V.escapeAngle=(V.y>=b.y?1:-1)*Math.PI/2;V.y=cl(V.y+(V.y>=b.y?1:-1)*10*u,BY[0],BY[1]);
  if(Math.random()<.4)log(V.g.name+' skips aside. '+b.g.name+' thunders past and finds nothing to hit, which is the story of the afternoon.');return;}
 b.dLaneHits++;const low=b.lowered,sm=cl(b.P.mass/Math.max(5,V.dog.weight)/12,.5,1.4);
 dogHit(b,V,low?pick([['bauch',.4],['brust',.45],['hals',.15]]):pick([['brust',.6],['kopf',.2],['vl',.2]]),b.P.gore*rnd(.45,.75)*(.5+.6*sf),low?'stab':'blunt');
 fling(b,V,f*v*u*rnd(.3,.45),(V.y>=b.y?1:-1)*rnd(10,50),low?rnd(250,360)*Math.sqrt(sm):rnd(90,140),low?'toss':'ram');
 log(V.g.dead?b.g.name+' hits '+V.g.name+' at full gallop. The dog goes up and comes down as something else.':low?b.g.name+' catches '+V.g.name+' on the horns at full gallop and sends it spinning into the air.':b.g.name+' runs '+V.g.name+' down with its chest and keeps going.');};

// ---------------------------------------------------------------- Schritt der Hunde und was danach kommt
K.afterBuild=function(b){b.hasDogs=b.actors.some(a=>a.dog);for(const a of b.actors)if(a.stier)for(const k of CNT)a[k]=0;};
K.stepOther=function(a,dt){if(!a.dog)return false;const b=S.battle;if(a.tfly){if(!a.g.dead)a.blood=Math.max(0,a.blood);stepFly(b,a,dt);a._px=a.x;a._py=a.y;return true;}
 K.asking=a;try{DG().step(a,dt);}finally{K.asking=null;}a._px=a.x;a._py=a.y;return true;};
K.postStep=function(b,dt){if(!b.hasDogs)return;const D=DG();
 // Griffe der Hunde (der Stier wird dabei nicht verschoben: ein Hund zerrt kein halbes Tonnengewicht)
 for(const d of b.actors)if(d.dog&&d.mode==='grip'&&d.victim){const v=b.actors.find(a=>a.id===d.victim);if(!v)continue;const x=v.x,y=v.y;if(v.stier&&!d._gs){d._gs=1;const B=v;B.dGripped++;}
  K.asking=d;try{D.holdOn(d,v,dt);}finally{K.asking=null;}if(v.stier){v.x=x;v.y=y;}}
 for(const d of b.actors)if(d.dog&&d.mode!=='grip')d._gs=0;
 // Mut: jeder hängende Hund kostet Mut, einer an der Nase am meisten
 for(const B of b.actors)if(B.stier&&!B.g.dead&&K.OPT.hunde){const H=hangers(B);if(H.length){const n=H.reduce((s,d)=>s+(['nase','ohr'].includes(spotOf(B,d.gripPart,d))?1.6:.6),0);B.morale=Math.max(0,B.morale-dt*n*(1.25-B.P.mut));}}
 // Hunde stehen nicht im Rind (Rumpf als längliche Form; nicht wer hängt, springt, fliegt oder liegt)
 for(const c of b.actors)if(c.stier&&!c.g.dead)for(const a of b.actors){if(!a.dog||a.g.dead||a.tfly||a.mode==='grip'||a.mode==='leap'||a.down)continue;
  const L=c.P.SH.L*.5*uOf(c)+4,dx0=a.x-c.x,ex=Math.max(0,Math.abs(dx0)-L)*Math.sign(dx0),dy=a.y-c.y,d=Math.hypot(ex,dy*1.6)||1,min=(c.r+(a.r||14))*.8;
  if(d<min){if(ex===0)a.y=cl(a.y+Math.sign(dy||1)*(min-Math.abs(dy*1.6))*.4,BY[0],BY[1]);else{a.x+=ex/d*(min-d)*.6;a.y+=dy/d*(min-d)*.3;}}}
 // keine Sprünge der Hunde von einem Bild zum nächsten (außer im Ansprung und im Flug)
 for(const a of b.actors)if(a.dog&&a._px!=null&&a.mode!=='leap'&&!a.tfly){const jx=a.x-a._px,jy=a.y-a._py,jl=Math.hypot(jx,jy);if(jl>4){a.x=a._px+jx/jl*4;a.y=a._py+jy/jl*4;}}};

// ---------------------------------------------------------------- Kampfbericht: Zeilen aus hund.js (Deutsch) englisch, Unbekanntes fällt weg (Tabelle aus katze-kampf.js, KA4b)
function gripLine(b,m){const L=b.actors,d=L.find(a=>a.dog&&a.g.name===m[1]),v=L.find(a=>a.g.name===m[2]);const part=d&&v?.stier?SP_EN[spotOf(v,d.gripPart,d)]:'leg';
 return m[1]+' sinks its teeth into '+m[2]+"'s "+part+' and hangs on.';}
const EN=[[/^(.+?) verbeißt sich .* von (.+)!$/,gripLine],[/^(.+?) tötet (.+?)\. \(.*\)$/,'$1 kills $2.'],[/^(.+?) verblutet im Sand\.$/,'$1 bleeds out in the sand.'],[/^(.+?) beißt sich in den Liegenden\.$/,'$1 tears into the fallen.'],
 [/^(.+?) klemmt die Rute ein und flieht!$/,'$1 tucks its tail and runs.'],[/^(.+?) nimmt Anlauf\.$/,'$1 takes a run-up.'],[/^(.+?) prallt gegen (.+?), der Mann hält stand\.$/,'$1 bounces off $2, who does not budge.'],
 [/^(.+?) reißt sich von (.+?) los\.$/,'$1 wrenches free of $2.'],[/^(.+?) stürmt los\.$/,'$1 charges.'],[/^(.+?) verliert den Griff\.$/,'$1 loses its grip.'],[/^(.+?) wirft sich winselnd auf den Rücken\.$/,'$1 rolls onto its back, whimpering.'],
 [/^(.+?) zerrt am (?:Arm|Bein) von (.+?)\.$/,'$1 worries at $2\'s leg.'],[/^(.+?) reißt an (.+?)\.$/,'$1 tears at $2.'],[/^(.+?) greift (.+?) von hinten an!$/,'$1 goes for $2 from behind!'],[/^(.+?) nutzt die Lücke und stürmt auf (.+?) zu!$/,'$1 sees an opening and rushes $2!'],
 [/^(.+?) fällt (.+?) in die Flanke!$/,'$1 takes $2 in the flank!'],[/^(.+?) packt (.+?) von hinten!$/,'$1 grabs $2 from behind!'],[/^(.+?) springt (.+?) an und wirft ihn um!$/,'$1 leaps at $2!'],[/^(.+?) springt (.+?) im falschen Moment an und reißt ihn um!$/,'$1 leaps at $2 at the wrong moment!'],
 [/^(.+?) trifft (.+?) (?:am|an der|in die) .*\.$/,'$1 hits $2.']];
function enDog(text,b){for(const [re,to] of EN){const m=text.match(re);if(m)return typeof to==='function'?to(b,m):text.replace(re,to);}let x=text;for(const a of b.actors)x=x.split(a.g.name).join('#');return /[äöüß]| (sich|der|die|den|und|von|im|am|ein|eine) /.test(x)?null:text;}
K.enDog=enDog;
K.logDone=function(b,top){if(!b.hasDogs||b.log[0]===top)return;let i=0;while(i<b.log.length&&b.log[i]!==top){const e=b.log[i],t=enDog(e.text,b);if(t==null)b.log.splice(i,1);else{e.text=t;i++;}}};
// =====================================================================================================
// ST4b: STIER GEGEN BÄR (die klassische Paarung der Römer; Bär aus dist/baer-kampf.js, unverändert, mit seinem eigenen Schritt wie in KA4c)
// Echtes Tier als Maßstab (Bären- und Stierhetzen, Berichte aus Kalifornien): Der Bär richtet sich vor dem Kopf des Stiers auf, legt die Pranken auf Nacken
// und Kopf, beißt in Nase, Kopf und Hals und zieht den Kopf nach unten. Der Stier wehrt sich mit dem, was er hat: Er reißt das Horn hoch in den Bauch
// des aufgerichteten Bären, dreht den Kopf herum, bis der Bär abfliegt, oder schiebt ihn mit dem ganzen Gewicht zurück, bis er umfällt. Im Ansturm rammt
// er den Bären um (nach Gewicht und Tempo) oder der Bär fängt den Kopf und hält ihn fest. Steht der Bär vor ihm, stößt er das Horn von unten in Brust und
// Bauch; steht er hinten, schlägt er aus; liegt er, spießt er ihn. Für den Schritt des Bären gilt der Stier als Löwe (wie die Katze in KA4c): der Bär
// zielt, schlägt und beißt ihn über dessen Empfang. Notausschalter ?stierBaer=0 (K.OPT.baeren). Werte vorläufig (ST19).
const BK=()=>window.BAER?.K,BB=()=>window.BAER;
K.OPT.baeren=1;try{if(new URLSearchParams(location.search).get('stierBaer')==='0')K.OPT.baeren=0;}catch{}
const BMOD=['bgrip','btoss','bkick','bgore','bface'],BFORCE=['bgrip','btoss','bkick','bgore'];K.BEAR_MODES=BMOD;
const CNTB=['bFaces','bGrips','bCatches','bUps','bUpHits','bTwists','bThrows','bPushes','bTopples','bTosses','bTossHits','bKicks','bKickHits','bGores','bLaneHits','bFloors','bKills'];for(const k of CNTB)if(!K.CNT.includes(k))K.CNT.push(k);
K.ATTACKS.push(['bgrip','Bear grabs the head','Bär packt den Kopf','Der Bär richtet sich vor dem Kopf auf, legt die Pranken auf Nacken und Kopf und beißt; der Stier reißt das Horn hoch, dreht den Kopf oder schiebt.'],
 ['btoss','Horn into the bear','Horn in den Bären','Steht der Bär vor dem Kopf, senkt der Stier den Kopf und reißt das Horn von unten in Brust und Bauch.'],
 ['bkick','Kick the bear','Bär ausschlagen','Steht der Bär hinten, schlägt der Stier mit dem Hinterhuf aus.'],
 ['bgore','Gore the bear','Bär aufspießen','Liegt der Bär vor ihm, stößt er das Horn hinein und reißt den Kopf hoch.'],
 ['bface','Turn on the bear','Sich dem Bären stellen','Ist der Bär zu nah für einen Anlauf und folgt ihm, hört der Stier auf, Platz zu schaffen: er tritt im Stand um, bis er ihm die Hörner zeigt.']);
const BEARF=2.2,BEARIN=.8;// Wucht des Rinds am Bären und des Bären am Rind (Vorschlag, eingemessen in ST4b)
const PART_EN_B={kopf:'head',hals:'neck',brust:'chest',bauch:'belly',vl:'foreleg',hl:'hind leg'};
function bstate(x,mode,dur=0){x.mode=mode;x.clock=0;x.duration=dur;x.struck=false;x.ticks=0;x.aimPt=null;x.leap=null;x.rush=false;}// wie state() in baer-kampf.js
function bfree(W){if(!W.victim)return;const V=act(W.victim);if(V){if(V.grabbedBy===W.id)delete V.grabbedBy;if(V.pinnedBy===W.id)delete V.pinnedBy;}W.victim=null;delete W.rearFinish;W.held=false;}
// Für den Schritt des Bären gilt jedes Rind als Löwe (kein Mensch): er zielt, schlägt und beißt es über M.rexReceive (Abschnitt unten)
function lionize(bt,on){for(const a of bt.actors)if(a.stier){if(on){a._ln=a.lion;a._sr=a.surrendered;a.lion=true;if(a.fled)a.surrendered=true;}else{a.lion=a._ln;a.surrendered=a._sr;delete a._ln;delete a._sr;}}}
// Brust des Bären in Arenakoordinaten (Bildpunkt; vor dem ersten Bild die Mitte)
const chestB=W=>{const w=BK().partWorld(W,'brust');return {x:w.x,y:W.y-w.z};};
const relB=(b,W)=>rel(b,W);
const frontB=(b,W)=>{const r=relB(b,W),u=uOf(b),c=chestB(W),dc=(c.x-b.x)*facing(b);return dc>b.ext*.5&&dc<b.ext+46*u&&r.dy<30*u;};
const behindB=(b,W)=>{const r=relB(b,W),u=uOf(b),hip=Math.abs(b.NP?.hip||b.P.SH.L*.5)*u;return r.dx<-hip*.5&&r.dx>-(hip+W.r+50*u)&&r.dy<30*u;};
function floorB(W,b,dur,vx,vy,why){if(W.g.dead)return;bfree(W);if(W.mode==='sgrip')W.sgrip=null;bstate(W,'floored',dur);W.from=b.id;W.shove={vx,vy,left:.35};W.floors=(W.floors||0)+1;W.fig.rate=3.4;
 BB().go(W.fig,null);BB().pose(W.fig,'lie');W.flooredAt=S.battle?.time||0;W.morale-=12*(1-W.P.mut*.5);b.bFloors++;try{M.emit?.(W.x,W.y,12,'#bda579',60);}catch{}if(why)log(why);}
function recoilB(W,b){if(W.g.dead||['floored','recoil'].includes(W.mode))return;bfree(W);if(W.mode==='sgrip')W.sgrip=null;bstate(W,'recoil',.6);W.from=b.id;W.recoils=(W.recoils||0)+1;W.retort=b.id;W.retortUntil=(S.battle?.time||0)+1.8;W.fig.rate=2.6;}
function bearHit(b,W,part,dmg,kind){const dead0=W.g.dead,wd=BK().hurt(W,part,dmg*BEARF*K.OPT.schaden,kind,b);W.lastAttacker=b.id;if(wd>2)W.grudge=b.id;b.hits++;
 if(kind==='stab')b.hornBlood=Math.min(1,(b.hornBlood||0)+.25);if(!dead0&&W.g.dead){b.kills++;b.bKills++;if(W.mode==='sgrip')gripEnd(W,b);}return wd;}
const baseOther=K.hitOther;K.hitOther=function(b,t,kind,dmg,at){if(t?.bear&&K.OPT.baeren){if(t.g.dead)return false;bearHit(b,t,['kopf','hals','brust','bauch','vl','hl'].includes(at)?at:pick([['brust',.4],['bauch',.35],['hals',.1],['vl',.15]]),dmg,kind==='gore'?'stab':'blunt');return true;}return baseOther?.apply(this,arguments)||false;};

// ---------------------------------------------------------------- Der Bär trifft das Rind (über M.rexReceive aus hitLion in baer-kampf.js): Stelle nach Angriff und Lage
const baseRecB=M.rexReceive;M.rexReceive=function(a,d,proj,snap){if(!(d?.stier&&a?.bear&&K.OPT.baeren))return baseRecB.apply(this,arguments);if(d.g.dead)return;
 const ef=snap||M.effective(a),k=String(ef.attackKey||'').replace('baer-',''),bite=k==='bite'||k==='pin',fr=(a.x-d.x)*facing(d)>d.ext*.3;
 const part=bite?(fr?pick([['nase',.25],['kopf',.2],['hals',.45],['brust',.1]]):pick([['hals',.3],['bauch',.35],['hl',.35]])):fr?pick([['kopf',.3],['hals',.35],['brust',.2],['vl',.15]]):pick([['bauch',.4],['hl',.35],['hals',.25]]);
 const nose=part==='nase',wd=K.hurt(d,nose?'kopf':part,(ef.damage||10)*rnd(.85,1.15)*BEARIN*(nose?.5:1),bite?'bite':k==='ram'||k==='slam'?'blunt':'claw',a);
 if(nose&&!d.g.dead){d.tissue.kopf=Math.max(d.tissue.kopf,d.max.kopf*.3);d.morale-=wd*1.1*(1.2-d.P.mut);}// Biss in die Nase: Schmerz und Blut, kein Schädelbruch
 d.trauma=(d.trauma||0)+Math.max(.01,wd);d.hitAt=S.battle?.time||0;if(wd>1&&['approach','threat','space'].includes(d.mode))d.grudge=a.id;};

// ---------------------------------------------------------------- Bär packt den Kopf ('sgrip' am Bären, 'bgrip' am Rind)
K.GRIPX=4;K.GRIPO={p:-.75,hx:4,ne:-.8,he:.6,nx:14,ny:14,fx:20,fy:12,na:.8};// Haltung des Bären im Griff (Vorschlag, im Bild eingestellt)
const GRIP_OK=['approach','back','threat','swipe','bite','slam','recoil','dodge'];
function canGrip(W,b,forced){const t=S.battle.time;return !!(K.OPT.baeren&&W?.bear&&b?.stier&&!W.g.dead&&!b.g.dead&&!W.fled&&!b.fled&&GRIP_OK.includes(W.mode)&&!W.leap&&!W.fig.turn&&(W.fig.v||0)<70&&
 (forced||['approach','threat','space','blown','bface'].includes(b.mode)&&!b.fig.turn&&!b.fig.turnWant&&(b.fig.v||0)<60&&t-(b.gripEndAt??-9)>2.5&&W.energy>20)&&frontB(b,W));}
function startGrip(W,b,how){bfree(W);bstate(W,'sgrip',99);W.sgrip=b.id;W.gT=0;W.upT=0;W.gBite=0;W.fig.rate=2.6;BB().go(W.fig,null);W.energy-=4;
 setMode(b,'bgrip',W);b.duration=rnd(3.5,6);b.next=rnd(.6,1);b.bk=null;b.bGrips++;b.energy-=3;b.gHold=0;W.fig.v=0;if(how==='catch'){b.bCatches++;b.fig.v=0;}// der Aufprall hält beide an
 log(how==='catch'?W.g.name+' meets the charge standing up and gets both paws on the head of '+b.g.name+'. Half a ton stops in a very short distance.':W.g.name+' rises in front of '+b.g.name+' and takes it by the head. It is less of a hug than it looks.');K.tierShot?.('bgrip',b,W,{how});}
function gripEnd(W,b){if(W&&W.mode==='sgrip'){W.sgrip=null;bstate(W,'approach');W.cool=rnd(.6,1.2);if(!W.g.dead&&W.fig.mode!=='stand')BB().pose(W.fig,'stand');}
 if(b&&b.mode==='bgrip'){b.gripEndAt=S.battle.time;endMode(b,rnd(.3,.6));}}
// Der Bär im Griff: richtet sich auf (BAER.pose 'rear'), Gesicht zum Stier, Pranken auf Nacken und Kopf, beißt im Takt (0,75 s) in Nase, Kopf und Hals
function stepGrip(W,dt,t){const b=act(W.sgrip),fig=W.fig,B=BB();if(!b||b.g.dead||b.mode!=='bgrip'||b.tv!==W.id){gripEnd(W,b);return false;}
 W.clock+=dt;W.gT+=dt;W.hit=Math.max(0,(W.hit||0)-dt);W.energy=Math.max(0,W.energy-dt*5);B.go(fig,null);
 const f=facing(b),want=-f;if(want!==B.facing(fig)&&!fig.turn&&!fig.turnWant)B.turn(fig);else if(!fig.turn&&fig.mode!=='rear'&&!fig.want)B.pose(fig,'rear');
 const up=fig.mode==='rear'&&!B.moving(fig);W.upT=up?W.upT+dt:Math.max(0,W.upT-dt*2);
 // Lage: die Stirn des Rinds drückt gegen die Brust des Bären (K.GRIPX Einheiten vor der Stirn), der Bär beugt sich darüber, die Pranken liegen auf dem Nacken;
 // er rückt dafür im Aufrichten heran (höchstens 1,2 Einheiten je Bild)
 if(fig._R&&!fig.turn&&b.bk?.k!=='push'){const w=K.brow(b),ch=chestB(W).x-W.x,tx=w.x+f*K.GRIPX*uOf(b)-ch,dx=cl(tx-W.x,-1.2,1.2),dy=cl(b.y-3-W.y,-1,1);W.x=cl(W.x+dx,BX[0]+10,BX[1]-10);W.y=cl(W.y+dy,BY[0],BY[1]);}// der Bär steht ein wenig hinter dem Rind: Kopf und Hörner bleiben vor seinem Bauch zu sehen
 const cyc=(W.gT+.37)%.75,q0=(W.gT-dt+.37)%.75;
 if(up&&W.gT>.6&&cyc<q0){const part=pick([['nase',.3],['kopf',.2],['hals',.4],['ohr',.1]]),nose=part==='nase';
  const wd=K.hurt(b,part==='hals'?'hals':'kopf',W.P.bite*.5*rnd(.85,1.15)*BEARIN*K.OPT.schaden*(nose||part==='ohr'?.55:1),'bite',W);W.mouthOpen=t;W.fig.mouthBlood=Math.min(1,(W.fig.mouthBlood||0)+.1);W.gBite++;
  if(nose||part==='ohr'){if(!b.g.dead)b.tissue.kopf=Math.max(b.tissue.kopf,b.max.kopf*.3);b.morale-=wd*(nose?1.4:.7)*(1.2-b.P.mut);}
  if(wd>.5)K.hurt(b,'hals',(W.P.swipe||W.P.bite)*.12*rnd(.8,1.2)*BEARIN*K.OPT.schaden,'claw',W);// die Krallen im Nacken
  b.lastAttacker=W.id;b.grudge=W.id;if(Math.random()<.4)log(W.g.name+(nose?' has its teeth in the nose of ':part==='ohr'?' tears at the ear of ':' bites deep into the neck of ')+b.g.name+'.');
  if(b.g.dead){W.kills=(W.kills||0)+1;gripEnd(W,b);return false;}}
 const e=ease(W.upT/.5),mo=t-(W.mouthOpen||-9)<.25?.95:.3+.15*Math.sin(t*9);
 const G=K.GRIPO;fig.over={p:G.p*e,hx:G.hx*e,ne:G.ne*e,he:G.he*e,mouth:mo*e,lip:e,ear:-e,nx:G.nx*e,ny:G.ny*e,fx:G.fx*e,fy:G.fy*e,na:G.na*e};// über den Kopf des Stiers gebeugt, Zähne gezeigt, Pranken vor und tief auf Nacken und Kopf
 B.step(fig,dt,t);fig._R=B.rig(fig,t);return true;}
// Der Stier im Griff: der Kopf wird nach unten gezogen; alle 0,6–1 s wehrt er sich: Horn hoch in den Bauch, Kopf herumreißen oder schieben
function runGrip(b,dt,t){const W=act(b.tv),fig=b.fig,c=b.clock+=dt,f=facing(b),u=uOf(b);
 const on=W&&!W.g.dead&&W.mode==='sgrip'&&W.sgrip===b.id;if(!on){gripEnd(null,b);return;}
 b.energy=Math.max(0,b.energy-dt*2.5);const held=ease((W.upT||0)/.5),base=lerp(b.hl0,.7,held);if((W.upT||0)<.3)b.duration+=dt;// die Zeit des Griffs zählt erst, wenn der Bär steht
 const q=b.bk;if(!q){halt(b);b.hlOver=base;b.jerk=0;b.swH=0;
  if(c>b.duration||b.energy<3&&Math.random()<dt){gripEnd(W,b);log(W.g.name+' and '+b.g.name+' come apart, both breathing hard. Neither will admit who let go.');return;}
  if(c>=b.next&&W.upT>.3){const k=K.gripActs?.length?K.gripActs.shift():pick([['up',.45+.2*b.P.wild],['twist',.35],['push',.2+.15*(b.P.mass>W.P.mass?1:0)]]);b.bk={k,c0:c,res:null,side:Math.random()<.5?-1:1,x0:b.x};b.energy-=2;// K.gripActs (Tests): Reihenfolge vorgeben
   if(k==='up')b.bUps++;else if(k==='twist')b.bTwists++;else{b.bPushes++;C.go(fig,'walk');}}
  return;}
 const s=c-q.c0;
 if(q.k==='up'){// Kopf noch tiefer (0,18 s), Horn reißt hoch in den Bauch (0,22 s), zurück (0,2 s)
  if(s<.18){b.hlOver=lerp(base,.95,ease(s/.18));b.jerk=0;}
  else if(s<.4){const e=ease((s-.18)/.22);b.hlOver=lerp(.95,.15,e);b.jerk=e;
   if(!q.res&&e>=.45){const hit=Math.random()<.75||b.tSure;q.res=hit?'hit':'air';if(hit){b.bUpHits++;const part=pick([['bauch',.5],['brust',.35],['hals',.15]]),wd=bearHit(b,W,part,b.P.gore*rnd(.35,.6),'stab');K.tierShot?.('bgore',b,W,{part,kill:W.g.dead,grip:true});
     log(W.g.dead?b.g.name+' drives a horn up into '+W.g.name+' and the bear stops holding anything.':b.g.name+' rips a horn up into the '+PART_EN_B[part]+' of '+W.g.name+'. Standing up was a tactical choice with a downside.');
     if(!W.g.dead&&!b.tSure&&Math.random()<cl(.15+wd*.04,.15,.5)){gripEnd(W,b);recoilB(W,b);return;}}}}
  else if(s<.6){const e=ease((s-.4)/.2);b.jerk=1-e;b.hlOver=lerp(.15,base,e);}
  else{b.bk=null;b.next=c+rnd(.6,1);}
  return;}
 if(q.k==='twist'){// Kopf herumreißen (0,6 s): der Kopf schwenkt mit dem Bären daran zur Seite; in der Mitte entscheidet das Gewicht
  const uu=cl(s/.6,0,1);b.swH=q.side*f*.5*Math.sin(Math.PI*uu);b.hlOver=lerp(base,.45,Math.sin(Math.PI*uu));b.jerk=.3*Math.sin(Math.PI*uu);
  if(!q.res&&uu>=.5){const r=b.P.mass/Math.max(30,W.P.mass),p=cl(.06+.14*r,.06,.55)*(W.energy<30?1.5:1)*(b.energy>10?1:.4);q.res=Math.random()<p||b.tSure?'off':'held';
   if(q.res==='off'){b.bThrows++;const heavy=r>1.3||b.tSure||Math.random()<.35,vy=q.side*rnd(90,140);gripEnd(W,b);
    if(heavy)floorB(W,b,rnd(1.4,2),f*rnd(30,60),vy,b.g.name+' wrenches its head round and throws '+W.g.name+' off into the sand. The bear lands like furniture.');
    else{recoilB(W,b);log(b.g.name+' twists its head free of '+W.g.name+'. The bear keeps the souvenir in its claws.');}return;}}
  if(uu>=1){b.bk=null;b.next=c+rnd(.6,1);b.swH=0;}
  return;}
 // push: der Stier schiebt im Schritt (Beine laufen, Hufe stehen fest), der aufgerichtete Bär geht mit dem Schub rückwärts; danach kippt er vielleicht
 const dx=b.x-q.x0;q.x0=b.x;W.x=cl(W.x+dx,BX[0]+10,BX[1]-10);b.hlOver=lerp(base,.8,ease(s/.2));
 if(s>.75&&(fig.v||0)>1)C.go(fig,null);
 if(s>.75&&!q.res){q.res='done';const r=b.P.mass/Math.max(30,W.P.mass),p=cl(.12*r,.04,.45)*(W.energy<30?1.5:1);
  if(Math.random()<p||b.tSure){b.bTopples++;gripEnd(W,b);floorB(W,b,rnd(1.6,2.2),f*rnd(70,110),rnd(-20,20),b.g.name+' leans its whole weight forward and walks '+W.g.name+' over backwards. Bears are not built for reverse.');return;}}
 if(s>1.1&&(fig.v||0)<2){b.bk=null;b.next=c+rnd(.5,.9);}}

// ---------------------------------------------------------------- Der Stier gegen den Bären (vor dem gewohnten Ablauf in stepBull)
function bearDecide(b,dt,t){const bt=S.battle;if(!K.OPT.baeren||!bt.hasBears)return false;
 if(b.bCatchId){const W=act(b.bCatchId);b.bCatchId=null;if(W&&canGrip(W,b,true)){startGrip(W,b,'catch');runGrip(b,dt,t);return true;}}
 if(BMOD.includes(b.mode)){if(b.mode==='bgrip')runGrip(b,dt,t);else if(b.mode==='bface')runFace(b,dt,t);else runB(b,dt,t);return true;}
 if(BFORCE.includes(K.force)&&b.team===0&&!b.g.dead&&b.mode==='approach'&&forcedB(b,t))return true;
 if(b.g.dead||!['approach','threat','space','blown'].includes(b.mode)||b.fig.turn||b.fig.turnWant||(b.tbCool||0)>t||b.mode==='blown'||b.energy<6)return false;
 b.tbCool=t+.25;const L=bt.actors.filter(a=>a.bear&&a.team!==b.team&&!a.g.dead&&!a.fled);
 const fl=L.find(W=>W.mode==='floored'&&frontB(b,W));if(fl&&Math.random()<.55+.35*b.P.wild){startB(b,'bgore',fl);return true;}
 const fr=L.filter(W=>!['floored','sgrip'].includes(W.mode)&&!W.leap&&frontB(b,W))[0];if(fr&&Math.random()<.5+.4*b.P.wild){startB(b,'btoss',fr);return true;}
 const bk=L.find(W=>W.mode!=='floored'&&behindB(b,W));if(bk&&Math.random()<.25+.2*b.P.wild){startB(b,'bkick',bk);return true;}
 // Stellen: folgt ihm der Bär auf kurze Entfernung, schafft er keinen Platz mehr für den Anlauf, sondern tritt im Stand um und zeigt die Hörner
 const u=uOf(b),cl0=L.filter(W=>W.mode!=='floored'&&Math.hypot(W.x-b.x,(W.y-b.y)*1.6)<b.ext+95*u).sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0];
 if(cl0&&(b.mode==='space'&&b.clock>1.2&&t-(b.faceAt??-9)>2.5||b.mode==='approach'||b.mode==='threat'&&b.clock>.6)&&Math.random()<.5+.4*b.P.wild){b.faceAt=t;setMode(b,'bface',cl0);b.bFaces++;b.duration=rnd(1.8,2.8);return true;}
 return false;}
function runFace(b,dt,t){const fig=b.fig,W=act(b.tv),c=b.clock+=dt;halt(b);if(!W||W.g.dead||W.fled){endMode(b);return;}
 const want=W.x>=b.x?1:-1;if(want!==facing(b)){if(!fig.turn&&!fig.turnWant&&(fig.v||0)<5)C.turn(fig,'auto');b.hlOver=null;}
 else if(!fig.turn&&!fig.turnWant){b.hlOver=lerp(fig.hl||0,.55,Math.min(1,dt*6));// Kopf halb gesenkt, Hörner zum Bären
  if(W.mode==='floored'&&frontB(b,W)){startB(b,'bgore',W);return;}if(frontB(b,W)&&!W.leap&&W.mode!=='sgrip'&&c>.25){startB(b,'btoss',W);return;}}
 // er bleibt gestellt, solange der Bär nah bleibt (höchstens 7 s); ist der Bär weg, geht es mit Abstand und Anlauf weiter
 const far=Math.hypot(W.x-b.x,(W.y-b.y)*1.6)>b.ext+150*uOf(b);if((far&&c>.6||c>7)&&!fig.turn&&!fig.turnWant){endMode(b,.2);}}
const dogDecide=K.tierStep;K.tierStep=function(b,dt,t){return bearDecide(b,dt,t)||dogDecide(b,dt,t);};
// Knopf im Kampf-Editor: der nächste Bär stellt sich an die passende Stelle (wie die Übungsfigur), dann läuft der Angriff
function forcedB(b,t){const k=K.force;K.force=null;const L=S.battle.actors.filter(a=>a.bear&&a.team!==b.team&&!a.g.dead);if(!L.length)return false;
 const W=L.sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0],f=facing(b),u=uOf(b),hip=Math.abs(b.NP?.hip||b.P.SH.L*.5)*u,B=BB();
 bfree(W);if(W.mode==='sgrip')W.sgrip=null;W.leap=null;BB().go(W.fig,null);
 const face=k==='bkick'?f:-f;if(B.facing(W.fig)!==face){W.fig.facing=face;W.fig.turn=null;W.fig.turnWant=false;}// Übungsstellung: einmal hingestellt, nicht im Kampf gedreht
 const off=W.fig._R?Math.abs(chestB(W).x-W.x):W.r*1.2;
 if(k==='bgore'){W.x=cl(b.x+f*(b.ext+W.r*.6),BX[0]+10,BX[1]-10);W.y=b.y+2;bstate(W,'floored',6);W.shove=null;W.fig.rate=3.4;B.pose(W.fig,'lie');}
 else{W.x=cl(k==='bkick'?b.x-f*(hip+W.r+6*u):b.x+f*(b.ext+(k==='bgrip'?14:22)*u+Math.max(off,W.r*.8)),BX[0]+10,BX[1]-10);W.y=b.y+2;bstate(W,'approach');W.cool=3;if(W.fig.mode!=='stand')B.pose(W.fig,'stand');}
 W._px=W.x;W._py=W.y;if(k==='bgrip'){startGrip(W,b,'close');}else startB(b,k,W);b.tSure=!!K.tierSure;return true;}
function startB(b,mode,W){setMode(b,mode,W);b.energy-=3;b.tbCool=S.battle.time+(mode==='bkick'?rnd(1.8,3):rnd(1.1,2))*(1.15-.3*b.P.wild);// Pause nach jeder Abwehr: ein Rind kämpft in kurzen Stößen
 if(mode==='btoss'){b.bTosses++;if(Math.random()<.5)log(b.g.name+' drops its head at '+W.g.name+'.');}else if(mode==='bkick'){b.bKicks++;b.kickLeg=facing(b)>0?2:0;}else b.bGores++;}
// Ablauf wie gegen Hunde (gleiche Zeiten, Bild für Bild über die Hebel des Rinds); getroffen wird die Brust des Bären, nicht seine Mitte
function runB(b,dt,t){const fig=b.fig,W=act(b.tv),c=b.clock+=dt,k=b.mode,f=facing(b),u=uOf(b);halt(b);b.energy=Math.max(0,b.energy-dt*2);
 if(b.phase===0&&c<.4&&(b.tWait+=dt)<1.5&&((fig.v||0)>3||C.moving?.(fig))){b.clock=0;return;}// erst ausrollen lassen (Hufe stehen fest)
 const ok=W&&!W.g.dead;
 if(k==='btoss'){// Kopf ganz tief (0,3 s), Horn hochreißen (0,22 s), zurück (0,4 s)
  if(b.phase===0){b.hlOver=lerp(b.hl0,1,ease(c/.3));if(c>.05&&!b.sn){b.sn=1;C.expr(fig,'snort',t);}
   if(ok&&c>.12&&!b.tres&&!b.tSure&&W.mode==='approach'&&Math.random()<W.P.evade*.6){b.tres='miss';bstate(W,'dodge',.45);W.from=b.id;}
   if(c>=.3){b.phase=1;b.pc=c;b.sn=0;C.expr(fig,'toss',t);}}
  else if(b.phase===1){const uu=cl((c-b.pc)/.22,0,1),e=ease(uu);b.hlOver=1-e;b.jerk=e;
   if(!b.tres&&uu>=.45){const tip=K.hornTip(b),ch=ok?chestB(W):null,rh=ok?(ch.x-tip.x)*f:0,near=ok&&W.mode!=='sgrip'&&rh<26*u&&rh>-((tip.x-K.brow(b).x)*f+40*u)&&Math.abs(W.y-b.y)<30*u;b.tres=near?'hit':'air';// Brust des Bären irgendwo am Horn, von der Stirn bis kurz vor die Spitze: steht er Brust an Stirn, hakt das Horn trotzdem ein
    if(near){b.bTossHits++;const part=pick([['bauch',.45],['brust',.4],['hals',.15]]),wd=bearHit(b,W,part,b.P.gore*rnd(.4,.65),'stab'),r=b.P.mass/Math.max(30,W.P.mass);K.tierShot?.('bgore',b,W,{part,kill:W.g.dead,grip:false});
     if(W.g.dead)log(b.g.name+' hooks a horn into '+W.g.name+' and lifts. The bear comes off the horn finished.');
     else if(r>2.8){floorB(W,b,rnd(1.4,1.9),f*rnd(40,80),(W.y>=b.y?1:-1)*rnd(100,150),b.g.name+' gets a horn under '+W.g.name+' and throws the whole bear aside.');}
     else{recoilB(W,b);log(b.g.name+' rips a horn into the '+PART_EN_B[part]+' of '+W.g.name+'. The bear rocks back a step and roars about it.');}}}
   if(uu>=1){b.phase=2;b.pc=c;}}
  else{const e=ease((c-b.pc)/.4);b.jerk=1-e;b.hlOver=0;if(e>=1)endMode(b);}
  return;}
 if(k==='bkick'){// Gewicht nach vorn (0,3 s), Huf schnellt nach hinten (0,15 s), zurück (0,4 s)
  if(b.phase===0){const e=ease(c/.3);b.kick=-.3*e;b.hlOver=lerp(b.hl0,.35,e);if(c>=.3){b.phase=1;b.pc=c;}}
  else if(b.phase===1){const uu=cl((c-b.pc)/.15,0,1);b.kick=lerp(-.3,1,ease(uu));
   if(!b.tres&&(b.kick>=.75||uu>=1)){const h=K.hoofW(b),ch=ok?chestB(W):null,near=ok&&Math.abs(ch.x-h.x)<30*u&&Math.abs(W.y-b.y)<30*u;b.tres=near?'hit':'air';
    if(near){b.bKickHits++;const part=pick([['kopf',.35],['brust',.45],['vl',.2]]);bearHit(b,W,part,b.P.gore*rnd(.3,.5),'blunt');if(!W.g.dead)recoilB(W,b);
     log(W.g.dead?b.g.name+' kicks out behind and '+W.g.name+' goes down for good.':b.g.name+' lashes out behind and catches '+W.g.name+' in the '+PART_EN_B[part]+'.');}}
   if(uu>=1){b.phase=2;b.pc=c;}}
  else{const e=ease((c-b.pc)/.4);b.kick=1-e;b.hlOver=.35*(1-e);if(e>=1)endMode(b);}
  return;}
 // bgore: Kopf bis an den Boden (0,4 s), Horn hinein und hochreißen (0,22 s), zurück (0,4 s)
 if(b.phase===0){b.hlOver=lerp(b.hl0,1.15,ease(c/.4));if(c>=.4){b.phase=1;b.pc=c;}if(ok&&W.mode!=='floored'&&c<.3)endMode(b);}
 else if(b.phase===1){const uu=cl((c-b.pc)/.22,0,1),e=ease(uu);b.hlOver=1.15*(1-e);b.jerk=e*.8;
  if(!b.tres&&uu>=.3){const tip=K.hornTip(b),near=ok&&W.mode==='floored'&&Math.abs(W.x-tip.x)<W.r+26*u&&Math.abs(W.y-b.y)<30*u;b.tres=near?'hit':'air';
   if(near){const part=pick([['bauch',.5],['brust',.35],['hals',.15]]);bearHit(b,W,part,b.P.gore*rnd(.5,.8),'stab');if(!W.g.dead)W.clock=Math.min(W.clock,W.duration*.4);
    log(W.g.dead?b.g.name+' puts a horn into '+W.g.name+' where it lies. The bear does not get up.':b.g.name+' drives a horn into the '+PART_EN_B[part]+' of '+W.g.name+' while it is down.');}}
  if(uu>=1){b.phase=2;b.pc=c;}}
 else{const e=ease((c-b.pc)/.4);b.jerk=.8*(1-e);b.hlOver=0;if(e>=1)endMode(b);}}

// ---------------------------------------------------------------- Ansturm gegen den Bären (aus lane() in stier-kampf.js): umrammen, fangen lassen oder trampeln
function laneBear(b,W){const f=facing(b),w=K.brow(b),v=b.fig.v||0,u=uOf(b),pre=b.tLane||(b.tLane={}),fx=W.mode==='floored'?W.x:W.x-f*W.r*.8,dx=(fx-w.x)*f,dy=Math.abs(W.y-b.y),was=pre[W.id];pre[W.id]=dx;
 if(v<90||b.fig.turn||b.hitIds.has(W.id)||W.mode==='sgrip')return;const L=K.laneOf(b,W).graze;if(was==null||!(was>0&&dx<=0)||dy>L)return;b.hitIds.add(W.id);
 const sf=cl(v/(380*b.P.pc),0,1.1),r=b.P.mass/Math.max(30,W.P.mass);
 if(W.mode==='floored'){if(Math.random()<.6){b.tramples++;bearHit(b,W,pick([['brust',.4],['bauch',.4],['kopf',.2]]),b.P.hoof*cl(v/300,.6,1.3)*rnd(.8,1.2)*2,'blunt');log(b.g.name+' gallops straight over '+W.g.name+'.');}return;}
 // fangen: der Bär steht, schaut dem Stier entgegen und ist schwer genug
 const sees=BB().facing(W.fig)===-f&&['approach','back','threat','recoil'].includes(W.mode)&&!W.leap,lf=K.laneForce;
 if(lf!=='ram'&&sees&&(lf==='catch'||Math.random()<cl(.12+.5/r,.08,.6)*(W.energy>25?1:.3)*(W.P.bauart==='D'?.4:1))){// K.laneForce (Tests, Editor): 'catch' oder 'ram'
 bearHit(b,W,pick([['brust',.6],['hals',.2],['vl',.2]]),b.P.gore*rnd(.2,.4),'stab');if(!W.g.dead)b.bCatchId=W.id;return;}
 b.bLaneHits++;const low=b.lowered;
 bearHit(b,W,low?pick([['bauch',.4],['brust',.45],['hals',.15]]):pick([['brust',.6],['kopf',.2],['vl',.2]]),b.P.gore*rnd(.45,.75)*(.5+.6*sf)+(low?0:b.P.ram*.15*sf),low?'stab':'blunt');
 b.fig.v=v*cl(1-.8/r,.15,.85);// ein Bär ist kein Hund: der Aufprall frisst viel Tempo
 if(W.g.dead){log(b.g.name+' hits '+W.g.name+' at full gallop. The bear does not get up.');return;}
 if(lf==='ram'||Math.random()<cl(r*sf*.45-.1,.05,.9))floorB(W,b,rnd(1.5,2.1),f*cl(140*sf/Math.sqrt(1/r),60,220),(W.y>=b.y?1:-1)*rnd(80,120),low?b.g.name+' takes '+W.g.name+' on the horns at full gallop and bowls it over.':b.g.name+' runs into '+W.g.name+' chest first and the bear goes over backwards.');
 else{recoilB(W,b);log(b.g.name+' slams into '+W.g.name+'. The bear rocks back and stays up, which nobody in the stands expected.');}}
const dogLane=K.tierLane;K.tierLane=function(b,V){if(V?.bear){if(K.OPT.baeren&&!V.g.dead)laneBear(b,V);return;}return dogLane(b,V);};

// ---------------------------------------------------------------- Bären bauen, Schritt, Platz und Kampfbericht
const baseAfter=K.afterBuild;K.afterBuild=function(b,spec){baseAfter(b,spec);
 if(spec&&BK())[spec.blue,spec.red].forEach((list,team)=>{const L=list.filter(u=>u.kind==='bear');L.forEach((u,i)=>{
  const a=BK().makeFighter(u.D,team,team?800:240,cl(395+(i-(L.length-1)/2)*130,220,580));a.unit={kind:'bear',key:u.key,L:{name:u.D.name},row:'front'};a.unitKey=u.key;a.row='front';a._px=a.x;a._py=a.y;b.actors.push(a);});});
 b.hasBears=b.actors.some(a=>a.bear);for(const a of b.actors)if(a.stier)for(const k of CNTB)a[k]=0;};
function stepBearIn(W,dt){const bt=S.battle;if(!BK())return;
 if(W.mode==='sgrip'&&!W.g.dead&&K.OPT.baeren&&stepGrip(W,dt,bt.time))return;
 // Übungsbär (W.puppe, Tests und Editor wie die Übungsfigur): steht still und greift nicht an; Griff, Sturz und Zurückweichen laufen wie sonst
 if(W.puppe&&!W.g.dead&&!['floored','recoil','sgrip'].includes(W.mode)){const B=BB();bstate(W,'approach');W.cool=1;B.go(W.fig,null);if(W.fig.mode!=='stand'&&!B.moving(W.fig))B.pose(W.fig,'stand');W.fig.over=null;B.step(W.fig,dt,bt.time);W.fig._R=B.rig(W.fig,bt.time);return;}
 const m0=W.mode;lionize(bt,true);try{BK().stepBear(W,dt);}finally{lionize(bt,false);}
 // greift der Bär den Kopf des Stiers aus der Nähe an, richtet er sich oft lieber auf und packt (Lippenbär seltener, er schlägt lieber)
 if(K.OPT.baeren&&W.mode!==m0&&['swipe','bite','slam'].includes(W.mode)){const b=act(W.aim);if(b?.stier&&canGrip(W,b)&&Math.random()<(W.P.bauart==='D'?.25:.7))startGrip(W,b,'close');}
 // steht der Bär vor dem Kopf des Stiers, der ihm die Hörner zeigt, richtet er sich auch ohne eigenen Schlag auf und packt zu (Vorschlag 2 je Sekunde)
 else if(K.OPT.baeren&&!W.puppe&&['approach','threat','back'].includes(W.mode)&&W.cool<=.3){const b=act(W.aim)||S.battle.actors.find(a=>a.stier&&a.team!==W.team&&!a.g.dead);if(b?.stier&&canGrip(W,b)&&Math.random()<dt*2*(W.P.bauart==='D'?.3:1))startGrip(W,b,'close');}}
const baseOtherStep=K.stepOther;K.stepOther=function(a,dt){if(a.bear){stepBearIn(a,dt);return true;}return baseOtherStep(a,dt);};
const basePost=K.postStep;K.postStep=function(b,dt){basePost(b,dt);if(!b.hasBears)return;
 // Bären stehen nicht im Rind (Rumpf als längliche Form); der Bär weicht, das Rind bleibt stehen (seine Hufe rutschen nie)
 for(const c of b.actors)if(c.stier&&!c.g.dead)for(const a of b.actors){if(!a.bear||a.g.dead||a.mode==='sgrip'||a.leap)continue;
  const L=c.P.SH.L*.5*uOf(c)+4,dx0=a.x-c.x,ex=Math.max(0,Math.abs(dx0)-L)*Math.sign(dx0),dy=a.y-c.y,d=Math.hypot(ex,dy*1.6)||1,min=(c.r+a.r)*.8;
  if(d<min){if(ex===0)a.y=cl(a.y+Math.sign(dy||1)*Math.min(3,(min-Math.abs(dy*1.6))*.4),BY[0],BY[1]);else{a.x=cl(a.x+ex/d*Math.min(3,(min-d)*.6),BX[0]+10,BX[1]-10);a.y=cl(a.y+dy/d*Math.min(2,(min-d)*.3),BY[0],BY[1]);}}}
 // Bären stehen nicht ineinander
 const L=b.actors.filter(a=>a.bear&&!a.g.dead&&a.mode!=='sgrip'&&!a.leap);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy*1.6)||1,min=(p.r+q.r)*.8;if(d<min){const k=(min-d)/d*.25;p.x-=dx*k;p.y-=dy*k*.6;q.x+=dx*k;q.y+=dy*k*.6;}}
 for(const a of b.actors)if(a.bear){a._px=a.x;a._py=a.y;}};
const baseDone=K.logDone;K.logDone=function(b,top){baseDone(b,top);if(!b.hasBears||b.log[0]===top)return;let i=0;
 while(i<b.log.length&&b.log[i]!==top){const e=b.log[i];if(/The king of beasts was/.test(e.text))b.log.splice(i,1);else i++;}};// die Tötung beschreibt das Rind selbst (die() in stier-kampf.js)
// =====================================================================================================
// ST4c: STIER GEGEN KATZE (Löwe, Tiger und alle Großkatzen aus dist/katze-kampf.js, unverändert, mit ihrem eigenen Schritt KATZE.K.stepCat)
// Echtes Tier als Maßstab (Löwen an Büffeln und Rindern, Tiger an Gaur und Wasserbüffel, römische Tierhetzen): Die Katze springt das Rind von hinten
// oder von der Seite an und landet auf Kruppe, Rücken oder Nacken; sie hält sich mit den Krallen der Vorderpranken in der Haut und beißt in Nacken und
// Wirbelsäule. Das Rind wehrt sich so, wie es Rinder tun: Es bockt (steigt vorn hoch, schlägt hinten aus), reißt den Kopf zurück und hakt mit dem Horn
// nach der Katze auf den Schultern, und es rennt mit der Katze auf dem Rücken gegen die Mauer. Am Boden wirft es Katzen vor dem Kopf mit dem Horn hoch,
// schlägt nach hinten aus, spießt Liegende, und im Ansturm springen die meisten Katzen beiseite, die übrigen fliegen.
// Für den Schritt der Katze gilt das Rind als Gegner wie der Löwe aus 1.0 (kein Hund, keine Katze, kein Bär): sie schleicht, droht, schlägt und springt
// über ihre gewohnten Wege; ihre Treffer kommen über M.hit → M.rexReceive (Abschnitt unten). Die Landung auf dem Rind (statt im Sand), das Reiten, das
// Aufspringen aus dem Stand und der Flug nach dem Abwerfen führt diese Datei; gezeichnet wird die Katze von katze-kampf.js (Höhe über KATZE a.over.z).
// Notausschalter ?stierKatze=0 (K.OPT.katzen). Werte vorläufig (ST19).
const KC=()=>window.KATZE,CK=()=>window.KATZE?.K;
K.OPT.katzen=1;try{if(new URLSearchParams(location.search).get('stierKatze')==='0')K.OPT.katzen=0;}catch{}
const CMOD=['cbuck','cwall','ctoss','ckick','cgore'];K.CAT_MODES=CMOD;
const CNTC=['cRides','cLeaps','cHops','cBites','cBucks','cThrows','cHooks','cHookHits','cWalls','cWallHits','cTosses','cTossHits','cKicks','cKickHits','cGores','cLaneHits','cLaneDodges','cKills'];for(const k of CNTC)if(!K.CNT.includes(k))K.CNT.push(k);
K.ATTACKS.push(['cride','Cat on the back','Katze springt auf','Die Katze springt auf Kruppe, Rücken oder Nacken, krallt sich fest und beißt in Nacken und Wirbelsäule.'],
 ['cbuck','Buck the cat off','Bocken und abwerfen','Sitzt eine Katze auf dem Rücken, bockt der Stier: steigt vorn hoch, schlägt hinten aus und hakt mit dem Horn nach hinten, bis sie abfliegt.'],
 ['cwall','Ram the wall','Gegen die Mauer rammen','Mit der Katze auf dem Rücken rennt der Stier gegen die Mauer; wer auf dem Nacken sitzt, wird gequetscht, wer weiter hinten sitzt, fliegt nach vorn ab.'],
 ['ctoss','Toss the cat','Katze hochwerfen','Steht eine Katze vor dem Kopf, senkt er den Kopf und wirft sie mit dem Horn hoch.'],
 ['ckick','Kick the cat','Katze ausschlagen','Steht eine Katze hinten, schlägt er mit dem Hinterhuf aus.'],
 ['cgore','Gore the cat','Katze aufspießen','Liegt eine Katze vor ihm, stößt er das Horn hinein und reißt den Kopf hoch.']);
const CATF=1.6,CATIN=.85;// Wucht des Rinds an der Katze und der Katze am Rind (Vorschlag, eingemessen in ST4c)
const SPOT_U={kruppe:.16,ruecken:.52,nacken:.9},SPOT_EN={kruppe:'rump',ruecken:'back',nacken:'neck'},SPOT_DE={kruppe:'Kruppe',ruecken:'Rücken',nacken:'Nacken'};K.CSPOT_DE=SPOT_DE;
const spotU=u=>u>.72?'nacken':u>.34?'ruecken':'kruppe';
const sOf=c=>c.P.sz*CK().SCALE;
const ridersOf=b=>S.battle.actors.filter(c=>c.katze&&c.kride&&c.kride.b===b.id&&!c.g.dead);K.riders=ridersOf;
const catDown=c=>c.mode==='downed'&&!c.fig.jump;
const catFree=c=>c.katze&&!c.g.dead&&!c.fled&&!c.kride&&!c.cfly&&!c.fig.jump&&c.mode!=='downed'&&c.mode!=='gone'&&c.mode!=='flee';
// Rückenlinie des Rinds (wie der Zeichner in stier.js: gerade Linie vom Hüftgelenk zur Schulter, darüber Rumpfdicke, Widerrist und Buckel); u 0 Hüfte … 1 Schulter
function backLocal(b,u){const R=b.fig._R,SH=b.P.SH,bk=SH.bulk,su=u*u*(3-2*u);
 const rt=(9.8+2.2*su*SH.chest)*bk+SH.wither*Math.exp(-Math.pow((u-.88)/.14,2))+5.5*SH.hump*Math.exp(-Math.pow((u-.92)/.13,2))-.7*Math.sin(Math.PI*cl((u-.2)/.5,0,1));
 return [R.hx+R.L*R.Tx*u+R.Nx*rt,R.hy+R.L*R.Ty*u+R.Ny*rt];}
// Bildpunkt auf dem Rücken: Ort am Boden (x, y mit Tiefe wie toWorld in stier-kampf.js) und Höhe z
function backW(b,u){const R=b.fig._R,U=uOf(b);if(!R)return {x:b.x,y:b.y,z:40*U};const [lx,ly]=backLocal(b,u),th=R.th||0;return {x:b.x+Math.cos(th)*lx*U,y:b.y+C.DK*Math.sin(th)*lx*U,z:-ly*U,lx,ly};}
K.backW=backW;
// Lage auf der Rückenlinie zu einer Stelle x im Bild (0 Hüfte … 1 Schulter)
function uAt(b,x){const a=backW(b,0),c=backW(b,1),d=c.x-a.x;return Math.abs(d)<1?.5:(x-a.x)/d;}
// Wunde vom Biss auf dem Rücken: sitzt oben auf dem Rücken, nicht in der Mitte des Teils (Versatz u, v wie WOUND_AT in stier-kampf.js)
function placeWound(b,n0,u){if(b.wounds.length<=n0||!b.fig._R)return;const w=b.wounds[b.wounds.length-1],[ax,ay]=K.anchor(b.fig._R,w.part),[lx,ly]=backLocal(b,cl(u,0,1.02));w.u=lx-ax+rnd(-1.5,1.5);w.v=ly-ay+rnd(1,2.5);}
function catHit(b,c,part,dmg,kind){if(!c||c.g.dead)return 0;const dead0=c.g.dead,wd=CK().hurt(c,part,dmg*CATF*K.OPT.schaden,kind,b);b.hits++;c.lastAttacker=b.id;
 if(!dead0&&c.g.dead){b.kills++;b.cKills++;if(c.kride)dropRider(c,b,0);}return wd;}
const baseOtherC=K.hitOther;K.hitOther=function(b,t,kind,dmg,at){if(t?.katze&&K.OPT.katzen){if(t.g.dead)return false;catHit(b,t,['kopf','hals','brust','bauch','vl','hl'].includes(at)?at:pick([['brust',.35],['bauch',.35],['hals',.15],['vl',.15]]),dmg,kind==='gore'?'stab':'blunt');return true;}return baseOtherC?.apply(this,arguments)||false;};

// ---------------------------------------------------------------- Die Katze trifft das Rind (hurtHuman in katze-kampf.js → M.hit → M.rexReceive): Stelle nach Lage und Angriff
const HP_C={head:'kopf',neck:'hals',chest:'brust',belly:'bauch',ls:'brust',rs:'brust',lua:'vl',rua:'vl',lfa:'vl',rfa:'vl',lh:'vl',rh:'vl',lt:'hl',rt:'hl',lsh:'hl',rsh:'hl',lf:'hl',rf:'hl'};
const baseRecC=M.rexReceive;M.rexReceive=function(a,d,proj,snap){if(!(d?.stier&&a?.katze&&K.OPT.katzen))return baseRecC.apply(this,arguments);if(d.g.dead)return;
 const ef=snap||M.effective(a),k=String(ef.attackKey||'').replace('cat-',''),bite=k==='bite'||k==='choke'||k==='nape'||k==='pin',ram=k==='ram',rx=(a.x-d.x)*facing(d);
 let part,u=null;
 if(a.kride){u=a.kride.u;part=a.kride.spot==='nacken'?'hals':a.kride.spot==='kruppe'?'hl':'bauch';}
 else if(rx>d.ext*.35)part=bite?pick([['hals',.35],['nase',.2],['kopf',.2],['vl',.25]]):pick([['kopf',.35],['hals',.25],['brust',.2],['vl',.2]]);
 else if(rx<-d.ext*.45)part=pick([['hl',.65],['bauch',.35]]);
 else part=HP_C[ef.partId]&&!['kopf'].includes(HP_C[ef.partId])?HP_C[ef.partId]:pick([['bauch',.35],['brust',.25],['vl',.15],['hl',.25]]);
 const nose=part==='nase',n0=d.wounds.length,wd=K.hurt(d,nose?'kopf':part,(ef.damage||10)*rnd(.85,1.15)*CATIN,bite?'bite':ram?'blunt':'claw',a);if(u!=null)placeWound(d,n0,u);
 if(nose&&!d.g.dead){d.tissue.kopf=Math.max(d.tissue.kopf,d.max.kopf*.3);d.morale-=wd*1.1*(1.2-d.P.mut);}// Biss in die Nase: Schmerz und Blut, kein Schädelbruch
 d.hitAt=S.battle?.time||0;if(wd>1&&['approach','threat','space'].includes(d.mode))d.grudge=a.id;};
// Wohin die Katze zielt (M.contactAnchor für ihre Pranke und ihr Maul): Stellen am Menschen auf Stellen am Rind
const baseAnchorC=M.contactAnchor;M.contactAnchor=function(v,part){if(!v?.stier||!K.OPT.katzen||!S.battle?.hasCats||!v.fig?._R||K.asking?.dog)return baseAnchorC.apply(this,arguments);
 const p=HP_C[part]||'brust',w=K.partWorld(v,p);return {x:w.x,y:v.y-w.z};};

// ---------------------------------------------------------------- Auf dem Rind: Landung aus dem Sprung, Aufspringen aus dem Stand, Reiten
// Haltung der Katze auf dem Rücken (KATZE a.over): geduckt, flach, Krallen der Vorderpranken in der Haut, Kopf tief am Nacken; z hebt die ganze Katze
K.RIDEO={belly:7.5,ne:-.22,he:-.12,p:0};// Bauch über dem Rückgrat der Katze (Einheiten) und Kopfhaltung (Vorschlag, im Bild eingestellt)
function rideZ(c,R){const r=c.fig._R;if(!r)return 0;const s=sOf(c),O=K.RIDEO;// Bauchhöhe der Katze ohne Anheben (Einheiten, aus dem letzten Bild)
 const spineY=(r.hy+r.sy)/2+(r.z||0),belly=-(spineY+O.belly);return Math.max(0,R.bz/s-belly);}
function startRide(c,b,u,how){// das Maul sitzt höchstens so weit hinten, dass die Mitte der Katze noch über der Hüfte liegt (eine große Katze liegt der Länge nach auf dem Rücken)
 {const r=c.fig._R,s=sOf(c),mo=r?(r.hcx+2)*s:(c.P.SH.L*.5+18)*s,Lb=Math.abs(backW(b,1).x-backW(b,0).x)||40;u=Math.max(u,Math.min(SPOT_U.nacken,.06+mo/Lb));}
 const R={b:b.id,u:cl(u,.08,.98),spot:spotU(u),t0:S.battle.time,how,hop:how==='hop'?0:1,biteN:0,clawN:0,z:null,x0:c.x,y0:c.y,z0:how==='hop'?0:null,bz:0};R.spot0=R.spot;
 if(how==='leap'&&c.fig.jump){const J=c.fig.jump,t=S.battle.time,f=cl((t-J.t0-J.t1)/J.Tf,0,1);R.z0=4*J.h*f*(1-f);}// Höhe aus dem Sprung (Einheiten der Katze): weich weiter
 c.fig.jump=null;c.fig.pose=null;c.fig.mode='crouch';c.fig.go=null;c.fig.want=null;c.fig.leapWant=false;c.fig.v=0;
 c.kride=R;c.mode='kride';c.clock=0;c.duration=99;c.struck=true;c.victim=null;c.targetId=b.id;c.wantLeap=false;b.cRides++;if(how==='leap')b.cLeaps++;else b.cHops++;
 b.morale-=6*(1.2-b.P.mut);b.grudge=c.id;
 log(how==='hop'?c.g.name+' gets its claws into '+b.g.name+' and hauls itself up onto the '+SPOT_EN[R.spot]+'. The bull disapproves of passengers.':
  c.g.name+' lands on the '+SPOT_EN[R.spot]+' of '+b.g.name+' and sinks its claws in. Half a ton of beef discovers it has a rider.');}
// Abspringen oder abgeworfen werden: weiter mit dem Flug (vx, vy, vz in Bildpunkten je Sekunde); feet: landet auf den Pfoten
function dropRider(c,b,how,vx=0,vy=0,vz=0,feet){const R=c.kride;if(!R)return;c.kride=null;c.over=null;const z=(c.fig.over?.z||0)*sOf(c);c.fig.over=null;
 if(c.g.dead){c.cfly={vx:vx*.5,vy,vz:0,z,feet:false,by:b?.id};return;}
 c.cfly={vx,vy,vz,z,feet:!!feet,by:b?.id,how};c.mode='cfly';c.clock=0;if(!feet)KC().pose(c.fig,'side');}
function stepRide(c,dt,t){const R=c.kride,b=act(R.b),fig=c.fig,s=sOf(c);c.clock+=dt;
 // Blutung wie in stepCat (sonst steht sie im Reiten still); bei wenig Blut lässt sie los
 let bl=0;for(const p of CK().PARTS){const v=c.bleed[p]||0;if(v>0){bl+=v;c.bleed[p]=v*Math.exp(-dt*.1);}}c.blood=Math.max(0,c.blood-bl*dt);
 if(!b||b.g.dead||b.fled||b.fade){dropRider(c,b,'off',rnd(-40,40),(c.y>=(b?.y??c.y)?1:-1)*rnd(40,80),rnd(110,150),true);if(b?.g.dead)log(c.g.name+' steps down off '+b.g.name+'. The ride is over; dinner is not.');return;}
 if(c.blood<=18||c.energy<=2){dropRider(c,b,'weak',-facing(b)*rnd(20,50),rnd(-30,30),rnd(40,80),false);log(c.g.name+' loses its grip and slides off '+b.g.name+'.');return;}
 const f=facing(b),hopping=R.hop<1;c.energy=Math.max(0,c.energy-dt*(hopping?6:2.4));b.energy=Math.max(0,b.energy-dt*1.6);// die Last auf dem Rücken
 // Sie arbeitet sich Pranke um Pranke nach vorn zum Nacken (wie Löwen an Büffeln), solange das Rind nicht bockt; nur wer nach vorn schaut
 const fc0=KC().facing(fig),crawl=!hopping&&t-R.t0>.6&&b.mode!=='cbuck'&&b.mode!=='cwall'&&fc0===facing(b)&&R.u<SPOT_U.nacken&&!fig.turn;if(crawl){R.u=Math.min(SPOT_U.nacken,R.u+dt*.12);const sp=spotU(R.u);if(sp!==R.spot){R.spot=sp;if(sp==='nacken')log(c.g.name+' has worked its way up to the neck of '+b.g.name+'. This is where it wanted to be.');}}
 // Lage: Vorderpranken auf der Stelle, die Katze liegt der Länge nach auf der Rückenlinie (in ihrer Blickrichtung)
 // Lage: das Maul der Katze sitzt auf der Stelle (Nacken: am Widerrist), der Körper liegt der Länge nach auf dem Rücken dahinter; die Höhe kommt vom Rücken
 // unter ihrer Mitte (eine große Katze ist so lang wie das Rind: die Hinterbeine hängen über die Kruppe). Sie schaut immer nach vorn wie das Rind:
 // landet sie verkehrt herum oder dreht sich das Rind, dreht sie sich auf dem Rücken mit (Drehung von katze.js, nie umgeklappt)
 const fc=KC().facing(fig),r0=fig._R,mo0=r0?(r0.hcx+2)*s:(c.P.SH.L*.5+18)*s,P0=backW(b,R.u);
 if(!fig.turn&&!fig.turnWant&&fc!==f&&!b.fig.turn&&!hopping){const hs=Math.sqrt(cl(c.katze.weight/200,.3,2));fig.turn={t0:t,dur:(.8+.3*hs)/(fig.rate||1),from:fc};}// Drehung wie KATZE.turn, aber geduckt (KATZE.turn stellt sie erst auf)
 // nach dem Umdrehen dreht sie sich um ihre Mitte: das Maul liegt jetzt dort, wohin sie schaut (von da arbeitet sie sich wieder vor)
 if(R.turning&&!fig.turn){R.u=cl(uAt(b,c.x+fc*mo0),.08,SPOT_U.nacken);R.spot=spotU(R.u);R.ox=c.x-b.x;}R.turning=!!fig.turn;
 // dreht sich das Rind, dreht sie sich mit ihm im selben Takt (gleiche Dauer, gleicher Stand der Drehung) und bleibt an derselben Stelle seines Körpers
 const bT=b.fig.turn;if(bT){if(R.ucHold==null)R.ucHold=uAt(b,c.x);const to=bT.to===0?1:-1;if(!fig.turn&&fc!==to)fig.turn={t0:t-bT.u*bT.dur,dur:bT.dur,from:fc};}else if(R.ucHold!=null){R.ucHold=null;R.ox=c.x-b.x;}
 const cx=R.ucHold!=null?backW(b,R.ucHold).x:fig.turn?c.x:backW(b,R.u).x-fc*mo0,uc=cl(uAt(b,cx),0,1),W=backW(b,uc);R.bz=W.z;
 let tx=cx,ty=W.y+1,z=rideZ(c,R);
 if(hopping){R.hop=Math.min(1,R.hop+dt/.42);const e=ease(R.hop),arc=Math.sin(Math.PI*R.hop)*14;tx=lerp(R.x0,tx,e);ty=lerp(R.y0,ty,e);z=lerp(R.z0||0,z,e)+arc;}
 else if(R.z0!=null){const k=ease(cl((t-R.t0)/.25,0,1));z=lerp(R.z0,z,k);tx=lerp(R.x0,tx,k);ty=lerp(R.y0,ty,k);if(k>=1)R.z0=null;}// aus dem Sprung: Ort, Tiefe und Höhe weich auf den Rücken
 // auf dem Rücken rückt sie höchstens 40 Bildpunkte je Sekunde nach (nach dem Umdrehen, beim Vorarbeiten); in der Drehung bleibt sie, wo sie ist
 if(hopping||R.z0!=null||R.ox==null||R.ucHold!=null)R.ox=tx-b.x;else if(!fig.turn&&!fig.turnWant)R.ox+=cl(tx-b.x-R.ox,-40*dt,40*dt);tx=b.x+R.ox;
 c.x=tx;c.y=ty;c._px=c.x;c._py=c.y;
 // Bisse in Nacken und Rücken (0,8 s), Krallen (1,1 s); nach dem Ankommen erst festkrallen
 const set=hopping?0:t-R.t0,O=K.RIDEO,cyc=(set-.35)/.8,cyc0=(set-.35-dt)/.8;let mo=.25,bd=0;
 if(set>.35&&Math.floor(cyc)>Math.floor(cyc0)){R.biteN++;b.cBites++;const n0=b.wounds.length,part=R.spot==='nacken'?'hals':R.spot==='kruppe'?'hl':'bauch';
  const wd=K.hurt(b,part,c.P.bite*(R.spot==='nacken'?.9:R.spot==='ruecken'?.6:.45)*rnd(.85,1.15)*CATIN*CK().OPT.schaden*(CK().fury?.(c)?1.15:1),'bite',c);placeWound(b,n0,R.u);c.fig.mouthBlood=Math.min(1,(c.fig.mouthBlood||0)+.12);c.hits++;
  b.morale-=wd*(R.spot==='nacken'?1:.6)*(1.2-b.P.mut);b.hitAt=t;if(R.biteN===2||Math.random()<.15)log(c.g.name+(R.spot==='nacken'?' has its teeth in the neck of ':R.spot==='kruppe'?' tears at the rump of ':' bites down on the spine of ')+b.g.name+'.');
  if(b.g.dead){c.kills=(c.kills||0)+1;return;}}
 if(set>.35){const q=((set-.35)%.8)/.8;mo=q<.25?.95:.3;bd=q<.25?Math.sin(Math.PI*q/.25):0;}
 const cq=(set-.6)/1.1,cq0=(set-.6-dt)/1.1;if(set>.6&&Math.floor(cq)>Math.floor(cq0)){R.clawN++;const n0=b.wounds.length;K.hurt(b,R.spot==='nacken'?'brust':R.spot==='kruppe'?'hl':'bauch',c.P.swipe*.1*rnd(.8,1.2)*CATIN*CK().OPT.schaden,'claw',c);placeWound(b,n0,R.u+fc*f*rnd(.02,.08));}
 // Haltung: geduckt, Kopf tief am Rücken; im Biss geht der Kopf hinunter und das Maul auf; beim Bocken des Rinds hält sie dagegen (Pranken weit, Ohren flach)
 const bk=b.mode==='cbuck'||b.mode==='cwall'?1:0,R0=b.fig._R,tilt=R0?Math.atan2(-(R0.Ty||0),Math.abs(R0.Tx||1))*fc*f:0;
 fig.over={z,p:O.p+tilt*.8,ne:O.ne-.18*bd,he:O.he-.15*bd,mouth:mo,lip:1,ear:-1,claws:1,lash:.5+.5*bk,nx:3+2*bk+(crawl?2*Math.sin(t*7):0),ny:3,fx:2+2*bk+(crawl?2*Math.sin(t*7+Math.PI):0),fy:3};
 KC().step(fig,dt,t);fig._R=KC().rig(fig,t);
 // Bauch genau auf den Rücken: einmal nachmessen und nachstellen (der Rücken kippt beim Bocken schnell, die Katze kippt mit)
 {const r=fig._R,gap=r?-((r.hy+r.sy)/2+O.belly)*s-W.z:0;if(r&&!hopping&&R.z0==null&&Math.abs(gap)>.3){fig.over.z=Math.max(0,fig.over.z-gap/s);fig._R=KC().rig(fig,t);}const r2=fig._R;R.gap=r2&&!hopping?-((r2.hy+r2.sy)/2+O.belly)*s-W.z:null;}}// R.gap: Bauch der Katze über dem Rücken (Bildpunkte, Prüfwert)
// Flug nach dem Abwerfen (oder Sprung beiseite): Ort und Höhe rechnet diese Datei; danach liegt sie auf der Seite (katze-kampf.js lässt sie aufstehen)
function stepCatFly(c,dt,t){const F=c.cfly,fig=c.fig,s=sOf(c);c.clock+=dt;F.vz-=G*dt;c.x=cl(c.x+F.vx*dt,BX[0]+8,BX[1]-8);c.y=cl(c.y+F.vy*dt,BY[0],BY[1]);F.z=Math.max(0,F.z+F.vz*dt);
 if(c.x<=BX[0]+8||c.x>=BX[1]-8){if(Math.abs(F.vx)>60&&!c.g.dead&&!F.wall){F.wall=1;catHit(act(F.by),c,pick([['kopf',.4],['brust',.4],['bauch',.2]]),Math.abs(F.vx)/60,'blunt');}F.vx*=-.25;}
 c._px=c.x;c._py=c.y;
 if(F.z<=0&&F.vz<0){const vi=Math.abs(F.vz),hit=F.feet?0:cl((vi-110)/35,0,9);c.cfly=null;fig.over=null;
  if(hit>0&&!c.g.dead)catHit(act(F.by),c,pick([['brust',.35],['bauch',.3],['kopf',.15],['vl',.2]]),hit,'blunt');
  try{M.emit?.(c.x,c.y,F.feet?6:12,'#bda579',60);}catch{}
  if(c.g.dead){fig.over=null;KC().step(fig,dt,t);fig._R=KC().rig(fig,t);return;}
  if(F.feet){c.mode='approach';c.clock=0;c.duration=0;c.struck=false;c.phase=0;c.cool=rnd(.2,.5);c.leapCool=Math.max(c.leapCool||0,rnd(1,2));KC().pose(fig,'stand');}
  else{c.mode='downed';c.clock=0;c.duration=rnd(.8,1.5)+hit*.08;c.struck=false;c.phase=0;delete c.heldBy;c.downs=(c.downs||0)+1;KC().pose(fig,'side');}
  KC().step(fig,dt,t);fig._R=KC().rig(fig,t);return;}
 fig.over={z:F.z/s,ear:-1,mouth:F.feet?.4:.8,lip:1,lash:1,claws:F.feet?0:1};KC().go(fig,null);KC().step(fig,dt,t);fig._R=KC().rig(fig,t);}
// Sprung der Katze auf das Rind: im Fallen, wenn die Vorderpranken über dem Rücken sind und sie tief genug ist, landet sie dort (sonst im Sand daneben)
function leapCheck(c,b,t){const J=c.fig.jump,u=t-J.t0;if(!b.fig._R||u<=J.t1||b.g.dead)return false;const f=(u-J.t1)/J.Tf,s=sOf(c),fc=KC().facing(c.fig);
 const z=(f<1?4*J.h*f*(1-f):0)*s,px=c.x+fc*(c.P.SH.L*.5+1.2)*s,ub=uAt(b,px),W=backW(b,cl(ub,0,1));
 if(f>.4&&ub>-.06&&ub<1.08&&Math.abs(c.y-b.y)<26*uOf(b)&&z<=W.z+6*s&&z>=W.z-22*s){startRide(c,b,ub,'leap');return true;}
 if(t-J.t0>=J.t2&&!c.struck){c.struck=true;c.victim=null;c.afterLand=false;// im Sand gelandet: nur ein Riss im Vorbeispringen, wenn sie das Rind noch erreicht
  const near=Math.abs(c.y-b.y)<26*uOf(b)&&ub>-.15&&ub<1.2;if(near){K.hurt(b,'bauch',c.P.swipe*.3*CATIN*CK().OPT.schaden*rnd(.85,1.15),'claw',c);
   log(c.g.name+' comes down beside '+b.g.name+' instead of on it and rakes the flank on the way past.');}
  else log(c.g.name+' leaps and finds only sand where '+b.g.name+' was a moment ago. Half a ton should be easier to hit.');return false;}
 return false;}
// Sprung auf ein Rind: höher als gegen einen Menschen (der Rücken liegt rund anderthalb Meter hoch); Flugzeit und Weg nach derselben Rechnung wie startJump
// in katze.js (Erdbeschleunigung 441 Einheiten/s²), gleich im ersten Bild des Sprungs, noch im Ducken (nichts springt im Bild)
function raiseLeap(c,b){const J=c.fig.jump,s=sOf(c),sz=c.P.sz,need=(backW(b,.5).z+9*uOf(b))/s;J.bull=1;if(J.h>=need||!b.fig._R)return;
 const D=c.katze,hs=Math.sqrt(cl(D.weight/200,.3,2)),Tf=2*Math.sqrt(2*need*sz/441),t2=J.t1+Tf,ta=t2+.14,t3=ta+.36*hs,vx=(J.range-2)/(Tf+.3*(J.t1-J.tw)+.3*(ta-t2)),F=J.frames;
 Object.assign(J,{h:need,Tf,t2,ta,t3,vx,dA:.3*vx*(J.t1-J.tw),dB:.3*vx*(ta-t2)});F[3].t=J.t1+.38*Tf;F[4].t=J.t1+.78*Tf;F[5].t=t2;F[6].t=ta;F[7].t=t3;
 for(const k of Object.keys(F[0].P))for(let i=0;i<F.length;i++){if(i===0||i===F.length-1){F[i].m[k]=0;continue;}const d0=(F[i].P[k]-F[i-1].P[k])/(F[i].t-F[i-1].t),d1=(F[i+1].P[k]-F[i].P[k])/(F[i+1].t-F[i].t);F[i].m[k]=d0*d1<=0?0:2*d0*d1/(d0+d1);}}
// Aufspringen aus dem Stand: steht sie neben oder hinter dem langsamen Rind, schlägt sie die Krallen in Flanke oder Kruppe und zieht sich hinauf
function hopWant(c,b,dt){if(!K.OPT.katzen||!b||b.g.dead||c.energy<30||(b.fig.v||0)>70||b.fig.turn||(c.leapCool||0)>0)return false;const s=sOf(c);
 const rx=(c.x-b.x)*facing(b),ry=Math.abs(c.y-b.y),hip=Math.abs(b.NP?.hip||b.P.SH.L*.5)*uOf(b);if(ry>34*uOf(b)||rx>b.ext*.4||rx<-(hip+40*s))return false;
 return !!K.hopSure||Math.random()<dt*(.5+.9*c.P.wild)*(ridersOf(b).length?.5:1);}// K.hopSure (Tests): springt auf, sobald sie richtig steht
function startHop(c,b){const u=cl(uAt(b,c.x),.08,.6);c.fig.jump=null;KC().go(c.fig,null);if(KC().facing(c.fig)!==facing(b)&&!c.fig.turn&&(c.x-b.x)*facing(b)<0)KC().turn(c.fig);startRide(c,b,u,'hop');}
// Der Schritt der Katze im Stier-Kampf
function stepCatIn(c,dt){const bt=S.battle,t=bt.time,CKK=CK();if(!CKK)return;
 if(c.kride&&K.OPT.katzen){if(c.g.dead){dropRider(c,act(c.kride.b),'dead');}else{stepRide(c,dt,t);return;}}
 if(c.cfly){stepCatFly(c,dt,t);return;}
 // Übungskatze (c.puppe, Tests und Editor wie die Übungsfigur): steht still und greift nicht an; Abwerfen, Flug und Liegen laufen wie sonst
 if(c.puppe&&!c.g.dead&&c.mode!=='downed'){const F=KC();F.go(c.fig,null);if(c.fig.mode!=='stand'&&!F.moving(c.fig))F.pose(c.fig,'stand');c.fig.over=null;c.mode='approach';c.cool=1;F.step(c.fig,dt,t);c.fig._R=F.rig(c.fig,t);c._px=c.x;c._py=c.y;return;}
 const T=act(c.targetId);
 if(K.OPT.katzen&&c.mode==='pounce'&&c.phase===2&&c.fig.jump&&!c.struck&&T?.stier&&leapCheck(c,T,t)){stepRide(c,dt,t);return;}
 const m0=c.mode;CKK.stepCat(c,dt);
 if(!K.OPT.katzen||c.g.dead)return;const V=act(c.targetId)||act(c.victim);
 // Was gegen einen Menschen passt, aber nicht gegen ein Rind: Festkrallen und Heranziehen wird zum Aufspringen, Halten am Boden fällt weg (das Rind liegt nicht)
 if(V?.stier&&['grab','pin','nape','rake','drag','tear','scalp','legdrag','trip'].includes(c.mode)){if(c.mode==='grab'&&hopWant(c,V,1)){startHop(c,V);return;}c.mode='approach';c.clock=0;c.victim=null;c.cool=.3;}
 else if(V?.stier&&c.mode==='approach'&&c.fig.mode==='stand'&&!c.fig.jump&&hopWant(c,V,dt))startHop(c,V);
 const J=c.fig.jump,Tj=act(c.targetId);if(J&&!J.bull&&c.mode==='pounce'&&Tj?.stier&&S.battle.time-J.t0<J.tw)raiseLeap(c,Tj);}

// ---------------------------------------------------------------- Der Stier gegen Katzen (vor dem gewohnten Ablauf in stepBull)
const roomC=(b,f=facing(b))=>f>0?BX[1]-b.ext-b.x:b.x-(BX[0]+b.ext);
function catDecide(b,dt,t){const bt=S.battle;if(!K.OPT.katzen||!bt.hasCats)return false;
 if(CMOD.includes(b.mode)){if(b.mode==='cbuck')runBuck(b,dt,t);else if(b.mode==='cwall')runWall(b,dt,t);else runC(b,dt,t);return true;}
 if(['cride',...CMOD].includes(K.force)&&b.team===0&&!b.g.dead&&b.mode==='approach'&&forcedC(b,t))return true;
 if(K.tierHold&&b.team===0&&!b.g.dead){halt(b);b.hlOver=null;return true;}// K.tierHold (Tests, Editor): das Rind steht still (Übungsstier), Abwehr nur auf Knopfdruck
 if(b.g.dead||!['approach','threat','space','blown'].includes(b.mode)||b.fig.turn||b.fig.turnWant||(b.tcCool||0)>t)return false;
 b.tcCool=t+.25;const Rd=ridersOf(b);
 if(Rd.length&&b.energy>3){// Reiter: meist bocken, manchmal (wild, mit Platz zum Anlauf) gegen die Mauer
  if(b.energy>25&&Math.random()<.22+.25*b.P.wild){startC(b,'cwall',Rd[0]);return true;}startC(b,'cbuck',Rd[0]);return true;}
 if(b.mode==='blown'||b.energy<6)return false;
 const L=bt.actors.filter(a=>a.katze&&a.team!==b.team&&!a.g.dead&&!a.fled&&!a.kride&&!a.cfly);
 const ly=L.find(c=>catDown(c)&&front(b,c));if(ly&&Math.random()<.55+.35*b.P.wild){startC(b,'cgore',ly);return true;}
 const fr=L.filter(c=>!catDown(c)&&!c.fig.jump&&front(b,c)).sort((p,q)=>rel(b,p).dx-rel(b,q).dx)[0];if(fr&&Math.random()<.45+.4*b.P.wild){startC(b,'ctoss',fr);return true;}
 const bk=L.find(c=>!c.fig.jump&&behind(b,c));if(bk&&Math.random()<.3+.25*b.P.wild){startC(b,'ckick',bk);return true;}
 return false;}
function startC(b,mode,c){setMode(b,mode,c);b.energy-=mode==='cwall'?5:3;b.tcCool=S.battle.time+rnd(.6,1.4)*(1.15-.3*b.P.wild);
 if(mode==='cbuck'){b.cBucks++;b.duration=rnd(1.8,3);b.bN=-1;log(b.g.name+' feels claws in its back and starts to buck like a cart on a bad road.');}
 else if(mode==='cwall'){b.cWalls++;b.duration=4.5;b.wallSide=null;log(b.g.name+' wheels and runs for the wall with '+c.g.name+' still aboard. It has had an idea.');}
 else if(mode==='ctoss'){b.cTosses++;if(Math.random()<.5)log(b.g.name+' drops its head at '+c.g.name+'.');}
 else if(mode==='ckick'){b.cKicks++;b.kickLeg=facing(b)>0?2:0;}else b.cGores++;}
// Abwerfen vom Rücken: wie leicht, hängt am Gewicht beider, an der Kraft der Katze und an der Stelle (vorn fliegt sie beim Ausschlagen, hinten beim Steigen)
function throwP(b,c,peak){const q=b.P.mass/Math.max(30,c.P.mass),sp=c.kride.spot,fit=peak==='rear'?(sp==='kruppe'?1.5:sp==='ruecken'?1:.5):(sp==='nacken'?1.5:sp==='ruecken'?1:.6);
 return cl((.05+.05*q)*fit*(c.energy<30?1.6:1)*(b.energy>10?1:.4),.04,.6);}
// Bocken: je Schlag 0,8 s; 0–0,4 s steigt er vorn hoch (Kopf hoch, hakt nach hinten), 0,4–0,8 s schlägt er hinten aus
function runBuck(b,dt,t){const fig=b.fig,c=b.clock+=dt,f=facing(b),R=ridersOf(b);halt(b);b.energy=Math.max(0,b.energy-dt*3);
 if(b.phase===0&&c<.4&&(b.tWait+=dt)<1.5&&((fig.v||0)>3||C.moving?.(fig))){b.clock=0;return;}// erst ausrollen (Hufe stehen fest)
 if(b.phase===0){b.phase=1;b.pc=c;}
 const s=c-b.pc,n=Math.floor(s/.8),q=s-n*.8,on=R.length>0,hi=ease(s/.25);
 if(n!==b.bN){b.bN=n;b.bRes=null;if(!on||s>b.duration||b.energy<2){if(b.rear<.02&&Math.abs(b.kick)<.02){b.rear=0;endMode(b,.2);return;}}}
 const fade=on&&s<=b.duration&&b.energy>=2?1:0;
 if(q<.4){const k=Math.sin(Math.PI*q/.4);b.rear=.36*k*(fade||b.rear>.02?1:0);b.kick=0;b.hlOver=lerp(b.hl0,lerp(.25,-.05,k),hi);b.jerk=.4*k;
  // Steigen: Reiter hinten rutschen ab; Kopf hakt nach hinten zum Reiter auf dem Nacken
  if(fade&&!b.bRes&&q>=.2){b.bRes='rear';for(const r of R){if(r.kride.spot==='nacken'&&Math.random()<.35+.3*b.P.wild){b.cHooks++;if(Math.random()<.5||b.tSure){b.cHookHits++;catHit(b,r,pick([['bauch',.45],['brust',.35],['vl',.2]]),b.P.gore*rnd(.25,.45),'stab');
     log(b.g.name+' throws its head back and hooks a horn into '+r.g.name+'. Riding on the neck has a downside.');if(r.g.dead)continue;}}
   if(!b.tSure&&Math.random()<throwP(b,r,'rear')||b.tSure&&n>=1&&r.kride.spot!=='nacken'){b.cThrows++;dropRider(r,b,'buck',-f*rnd(60,120),(r.y>=b.y?1:-1)*rnd(20,60),rnd(120,180),false);
     log(b.g.name+' rears and '+r.g.name+' slides off the back end like a sack off a cart.');}}}}
 else{const k=Math.sin(Math.PI*(q-.4)/.4);b.rear=0;b.kick=k*(fade||b.kick>.02?1:0);b.hlOver=lerp(b.hl0,lerp(.25,.6,k),hi);b.jerk=0;
  // Ausschlagen: die Hinterhand fliegt hoch, Reiter vorn werden über die Schultern geworfen
  if(fade&&b.bRes!=='kick'&&q>=.6){b.bRes='kick';for(const r of R){if(!r.kride)continue;if(!b.tSure&&Math.random()<throwP(b,r,'kick')||b.tSure&&n>=1){b.cThrows++;dropRider(r,b,'buck',f*rnd(90,150),(r.y>=b.y?1:-1)*rnd(20,60),rnd(150,220),false);
     log(b.g.name+' kicks up its hind end and '+r.g.name+' goes over its head. The bull did not ask for this either.');}}}}}
// Gegen die Mauer: (falls nötig) herumdrehen, im Galopp auf die Mauer zu, Schulter voran hinein; Reiter auf dem Nacken werden gequetscht, weiter hinten fliegen sie ab
function runWall(b,dt,t){const fig=b.fig,c=b.clock+=dt,R=ridersOf(b),st=C.state(fig);
 if(b.phase===0){// Richtung: zur Mauer, vor der er am meisten Anlauf hat (höchstens 2 s überlegen)
  if(b.wallSide==null){b.wallSide=roomC(b,1)>roomC(b,-1)?1:-1;}
  if(b.wallSide!==facing(b)){C.go(fig,null);if(!fig.turn&&!fig.turnWant&&(fig.v||0)<5&&!C.moving?.(fig))C.turn(fig,'stand');if(c>4.5)endMode(b);return;}
  if(fig.turn||fig.turnWant)return;b.phase=1;b.pc=c;C.head(fig,'low');}
 if(b.phase===1){const r=roomC(b),v=fig.v||0;C.go(fig,b.energy<8?'trot':'gallop');b.ty=b.y;b.hlOver=lerp(b.hlOver??b.hl0,.35,Math.min(1,dt*4));
  if(!R.length&&c-b.pc>.4){C.go(fig,null);b.phase=3;b.pc=c;return;}// Reiter schon weg: auslaufen
  if(r<=v*uOf(b)*dt+1){if(v>100){b.x+=facing(b)*Math.max(0,r);/* der Rest dieses Bilds: Stirn und Schulter an der Mauer */fig.v=0;C.go(fig,null);b.ty=null;const sf=cl(v/(380*b.P.pc),.3,1.1),w=K.brow(b);b.cWallHits++;b.phase=2;b.pc=c;
    K.hurt(b,'brust',(4+8*sf)*rnd(.8,1.2),'blunt',null);try{M.emit?.(w.x,b.y,14,'#bda579',80);}catch{}C.expr(fig,'toss',t);
    for(const q of R){const sp=q.kride.spot,f=facing(b);if(sp==='nacken'){catHit(b,q,pick([['brust',.4],['kopf',.3],['bauch',.3]]),b.P.ram*.35*sf*rnd(.8,1.2),'blunt');if(!q.g.dead)dropRider(q,b,'wall',-f*rnd(30,60),(q.y>=b.y?1:-1)*rnd(30,60),rnd(60,100),false);
      log(b.g.name+' slams shoulder-first into the wall and crushes '+q.g.name+' between neck and stone.');}
     else if(Math.random()<(sp==='ruecken'?.65:.4)*(q.energy<30?1.3:1)||b.tSure){catHit(b,q,pick([['kopf',.35],['brust',.4],['vl',.25]]),b.P.ram*.2*sf*rnd(.8,1.2),'blunt');dropRider(q,b,'wall',f*rnd(40,80),(q.y>=b.y?1:-1)*rnd(40,70),rnd(120,170),false);
      log(b.g.name+' stops dead at the wall. '+q.g.name+' does not, and meets the wall a moment later.');}
     else log(q.g.name+' stays on '+b.g.name+' through the crash, claws to the knuckle.');}}
   else{C.go(fig,null);b.phase=3;b.pc=c;}}
  if(c-b.pc>6){C.go(fig,null);b.phase=3;b.pc=c;}return;}
 if(b.phase===2){halt(b);const k=c-b.pc;b.hlOver=lerp(.35,.8,ease(k/.25))*(1-ease((k-.5)/.5));if(k>1){C.head(fig,'up');endMode(b,.3);}return;}
 halt(b);if((fig.v||0)<3&&!C.moving?.(fig)||c-b.pc>2)endMode(b,.2);}
// Ablauf wie gegen Hunde (gleiche Zeiten, Bild für Bild über die Hebel des Rinds): Katze hochwerfen, ausschlagen, aufspießen
function runC(b,dt,t){const fig=b.fig,V=act(b.tv),c=b.clock+=dt,k=b.mode,f=facing(b),u=uOf(b);halt(b);b.energy=Math.max(0,b.energy-dt*2);
 if(b.phase===0&&c<.4&&(b.tWait+=dt)<1.5&&((fig.v||0)>3||C.moving?.(fig))){b.clock=0;return;}
 const ok=V&&!V.g.dead&&!V.kride&&!V.cfly;
 const dodge=(sc)=>{if(!ok||b.tres||b.tSure||catDown(V)||V.fig.jump)return false;if(Math.random()<V.P.evade*sc*(V.energy>30?1:.4)){b.tres='miss';b.tcCool=t+rnd(1.2,2.4);const sd=V.y>=b.y?1:-1;V.cfly={vx:-f*rnd(30,60),vy:sd*rnd(110,150),vz:rnd(150,190),z:0,feet:true,by:b.id};V.mode='cfly';V.clock=0;return true;}return false;};
 if(k==='ctoss'){// Kopf ganz tief (0,3 s), Horn hochreißen (0,22 s), zurück (0,4 s)
  if(b.phase===0){b.hlOver=lerp(b.hl0,1,ease(c/.3));if(c>.05&&!b.sn){b.sn=1;C.expr(fig,'snort',t);}if(c>.12)dodge(.9);if(c>=.3){b.phase=1;b.pc=c;b.sn=0;C.expr(fig,'toss',t);}}
  else if(b.phase===1){const uu=cl((c-b.pc)/.22,0,1),e=ease(uu);b.hlOver=1-e;b.jerk=e;
   if(!b.tres&&uu>=.45){const tip=K.hornTip(b),near=ok&&!catDown(V)&&Math.abs(V.x-tip.x)<28*u+V.r*.6&&Math.abs(V.y-b.y)<28*u;b.tres=near?'hit':'air';if(!near)b.tcCool=t+rnd(1.2,2.4);// verfehlt: er braucht einen Moment
    if(near){b.cTossHits++;const sf=b.P.mass/Math.max(30,V.P.mass);catHit(b,V,pick([['bauch',.45],['brust',.4],['hals',.15]]),b.P.gore*rnd(.35,.6),'stab');
     if(!V.g.dead){const over=sf>3&&Math.random()<.5;V.cfly={vx:over?-f*rnd(40,90):f*rnd(10,50),vy:(V.y>=b.y?1:-1)*rnd(over?10:60,over?30:110),vz:cl(rnd(200,300)*Math.sqrt(cl(sf/4,.4,1.3)),130,360),z:0,feet:false,by:b.id};V.mode='cfly';V.clock=0;KC().pose(V.fig,'side');}
     log(V.g.dead?b.g.name+' gets a horn under '+V.g.name+' and lifts. The cat comes off the horn finished.':b.g.name+' hooks '+V.g.name+' on the horn and flings it into the air. Cats land on their feet; this one does not.');}}
   if(uu>=1){b.phase=2;b.pc=c;}}
  else{const e=ease((c-b.pc)/.4);b.jerk=1-e;b.hlOver=0;if(e>=1)endMode(b);}
  return;}
 if(k==='ckick'){// Gewicht nach vorn (0,3 s), Huf schnellt nach hinten (0,15 s), zurück (0,4 s)
  if(b.phase===0){const e=ease(c/.3);b.kick=-.3*e;b.hlOver=lerp(b.hl0,.35,e);if(c>.15)dodge(.8);if(c>=.3){b.phase=1;b.pc=c;}}
  else if(b.phase===1){const uu=cl((c-b.pc)/.15,0,1);b.kick=lerp(-.3,1,ease(uu));
   if(!b.tres&&(b.kick>=.75||uu>=1)){const h=K.hoofW(b),near=ok&&Math.abs(V.x-h.x)<20*u+V.r*.6&&Math.abs(V.y-b.y)<26*u;b.tres=near?'hit':'air';
    if(near){b.cKickHits++;const part=pick([['kopf',.35],['brust',.45],['vl',.2]]);catHit(b,V,part,b.P.gore*rnd(.3,.5),'blunt');
     if(!V.g.dead){V.cfly={vx:-f*rnd(110,170),vy:rnd(-30,30),vz:rnd(80,130),z:0,feet:false,by:b.id};V.mode='cfly';V.clock=0;KC().pose(V.fig,'side');}
     log(V.g.dead?b.g.name+' kicks out behind and '+V.g.name+' does not get up.':b.g.name+' lashes out behind and catches '+V.g.name+' square. The cat leaves backwards.');}}
   if(uu>=1){b.phase=2;b.pc=c;}}
  else{const e=ease((c-b.pc)/.4);b.kick=1-e;b.hlOver=.35*(1-e);if(e>=1)endMode(b);}
  return;}
 // cgore: Kopf bis an den Boden (0,4 s), Horn hinein und hochreißen (0,22 s), zurück (0,4 s)
 if(b.phase===0){b.hlOver=lerp(b.hl0,1.15,ease(c/.4));if(c>=.4){b.phase=1;b.pc=c;}if(ok&&!catDown(V)&&c<.3)endMode(b);}
 else if(b.phase===1){const uu=cl((c-b.pc)/.22,0,1),e=ease(uu);b.hlOver=1.15*(1-e);b.jerk=e*.8;
  if(!b.tres&&uu>=.3){const tip=K.hornTip(b),near=ok&&catDown(V)&&Math.abs(V.x-tip.x)<V.r+26*u&&Math.abs(V.y-b.y)<28*u;b.tres=near?'hit':'air';
   if(near){const part=pick([['bauch',.5],['brust',.35],['hals',.15]]);catHit(b,V,part,b.P.gore*rnd(.5,.8),'stab');if(!V.g.dead)V.duration=Math.max(V.duration,V.clock+.8);
    log(V.g.dead?b.g.name+' puts a horn into '+V.g.name+' where it lies. The cat does not get up.':b.g.name+' drives a horn into '+V.g.name+' while it is down.');}}
  if(uu>=1){b.phase=2;b.pc=c;}}
 else{const e=ease((c-b.pc)/.4);b.jerk=.8*(1-e);b.hlOver=0;if(e>=1)endMode(b);}}
const prevDecideC=K.tierStep;K.tierStep=function(b,dt,t){return catDecide(b,dt,t)||prevDecideC(b,dt,t);};
// Knopf im Kampf-Editor: die nächste Katze kommt an die passende Stelle (auf den Rücken, vor den Kopf, hinter das Rind, liegend vor den Kopf), dann läuft die Abwehr
function forcedC(b,t){const k=K.force;K.force=null;const L=S.battle.actors.filter(a=>a.katze&&a.team!==b.team&&!a.g.dead);if(!L.length)return false;
 const c=L.sort((p,q)=>Math.hypot(p.x-b.x,p.y-b.y)-Math.hypot(q.x-b.x,q.y-b.y))[0],f=facing(b),u=uOf(b),hip=Math.abs(b.NP?.hip||b.P.SH.L*.5)*u,fig=c.fig,F=KC();
 if(c.kride)dropRider(c,b,'off');c.cfly=null;fig.jump=null;fig.over=null;F.go(fig,null);c.victim=null;c.inClinch=false;
 if(k==='cride'||k==='cbuck'||k==='cwall'){const sp=K.cSpot||(k==='cwall'?'nacken':'ruecken');if(F.facing(fig)!==f){fig.facing=f;fig.turn=null;fig.turnWant=false;}F.snap?.(fig,'crouch');c.x=backW(b,SPOT_U[sp]).x;c.y=b.y+1;
  startRide(c,b,SPOT_U[sp],'leap');c.kride.z0=null;if(k!=='cride')startC(b,k,c);b.tSure=!!K.tierSure;return true;}
 const face=k==='ckick'?f:-f;if(F.facing(fig)!==face){fig.facing=face;fig.turn=null;fig.turnWant=false;}// Übungsstellung: einmal hingestellt, nicht im Kampf gedreht
 if(k==='cgore'){c.x=cl(b.x+f*(b.ext+c.r*.5),BX[0]+10,BX[1]-10);c.y=b.y+2;c.mode='downed';c.clock=0;c.duration=6;F.snap?.(fig,'side');}
 else{c.x=cl(k==='ckick'?b.x-f*(hip+c.r*.6+6*u):b.x+f*(b.ext+10*u+c.r*.6),BX[0]+10,BX[1]-10);c.y=b.y+2;c.mode='approach';c.clock=0;c.cool=3;c.leapCool=3;F.snap?.(fig,'stand');}
 c._px=c.x;c._py=c.y;startC(b,k,c);b.tSure=!!K.tierSure;return true;}

// ---------------------------------------------------------------- Ansturm durch Katzen (aus lane() in stier-kampf.js): fast alle springen beiseite, die übrigen fliegen
function laneCat(b,V){if(V.kride||V.cfly||V.fig.jump||V.g.dead)return;const f=facing(b),w=K.brow(b),v=b.fig.v||0,u=uOf(b),pre=b.tLane||(b.tLane={}),dx=(V.x-w.x)*f,dy=Math.abs(V.y-b.y),was=pre[V.id];pre[V.id]=dx;
 if(v<90||b.fig.turn||b.hitIds.has(V.id))return;const L=K.laneOf(b,V).graze;if(was==null||!(was>0&&dx<=0)||dy>L)return;b.hitIds.add(V.id);
 const sf=cl(v/(380*b.P.pc),0,1.1);
 if(catDown(V)){if(Math.random()<.6){b.tramples++;catHit(b,V,pick([['brust',.4],['bauch',.4],['kopf',.2]]),b.P.hoof*cl(v/300,.6,1.3)*rnd(.8,1.2),'blunt');log(b.g.name+' gallops straight over '+V.g.name+'.');}return;}
 const lf=K.laneForce;if(lf!=='ram'&&(lf==='dodge'||Math.random()<cl(.45+V.P.evade*1.4,.45,.9)*(V.energy>30?1:.5))){b.cLaneDodges++;const sd=V.y>=b.y?1:-1;V.cfly={vx:f*rnd(10,40),vy:sd*rnd(120,160),vz:rnd(170,210),z:0,feet:true,by:b.id};V.mode='cfly';V.clock=0;
  if(Math.random()<.4)log(V.g.name+' bounds aside and lets '+b.g.name+' thunder past. Cats do not do head-on.');return;}
 b.cLaneHits++;const low=b.lowered,sm=cl(b.P.mass/Math.max(30,V.P.mass)/4,.4,1.3);
 catHit(b,V,low?pick([['bauch',.4],['brust',.45],['hals',.15]]):pick([['brust',.6],['kopf',.2],['vl',.2]]),b.P.gore*rnd(.45,.75)*(.5+.6*sf),low?'stab':'blunt');b.fig.v=v*cl(1-.25/sm,.5,.9);
 if(!V.g.dead){V.cfly={vx:f*v*u*rnd(.25,.4),vy:(V.y>=b.y?1:-1)*rnd(10,50),vz:low?rnd(220,320)*Math.sqrt(sm):rnd(90,140),z:0,feet:false,by:b.id};V.mode='cfly';V.clock=0;KC().pose(V.fig,'side');}
 log(V.g.dead?b.g.name+' hits '+V.g.name+' at full gallop. The cat does not get up.':low?b.g.name+' catches '+V.g.name+' on the horns at full gallop and throws it high.':b.g.name+' runs '+V.g.name+' down chest first and keeps going.');}
const prevLaneC=K.tierLane;K.tierLane=function(b,V){if(V?.katze){if(K.OPT.katzen&&!V.g.dead)laneCat(b,V);return;}return prevLaneC(b,V);};

// ---------------------------------------------------------------- Katzen bauen, Schritt, Platz und Kampfbericht
const prevAfterC=K.afterBuild;K.afterBuild=function(b,spec){prevAfterC(b,spec);
 if(spec&&CK())[spec.blue,spec.red].forEach((list,team)=>{const L=list.filter(u=>u.kind==='cat');L.forEach((u,i)=>{
  const a=CK().makeFighter(u.D,team,team?800:240,cl(395+(i-(L.length-1)/2)*120,220,580));a.unit={kind:'cat',key:u.key,L:{name:u.D.name},row:'front'};a.unitKey=u.key;a.row='front';a._px=a.x;a._py=a.y;b.actors.push(a);});});
 b.hasCats=b.actors.some(a=>a.katze);for(const a of b.actors)if(a.stier)for(const k of CNTC)a[k]=0;};
const prevStepC=K.stepOther;K.stepOther=function(a,dt){if(a.katze){stepCatIn(a,dt);return true;}return prevStepC(a,dt);};
const prevPostC=K.postStep;K.postStep=function(b,dt){prevPostC(b,dt);if(!b.hasCats)return;
 // Katzen stehen nicht im Rind (Rumpf als längliche Form; nicht wer reitet, fliegt, springt oder liegt); die Katze weicht, das Rind bleibt stehen
 for(const c of b.actors)if(c.stier&&!c.g.dead)for(const a of b.actors){if(!a.katze||a.g.dead||a.kride||a.cfly||a.fig.jump||a.mode==='downed')continue;
  const L=c.P.SH.L*.5*uOf(c)+4,dx0=a.x-c.x,ex=Math.max(0,Math.abs(dx0)-L)*Math.sign(dx0),dy=a.y-c.y,d=Math.hypot(ex,dy*1.6)||1,min=(c.r+a.r)*.8;
  if(d<min){if(ex===0)a.y=cl(a.y+Math.sign(dy||1)*Math.min(3,(min-Math.abs(dy*1.6))*.4),BY[0],BY[1]);else{a.x=cl(a.x+ex/d*Math.min(3,(min-d)*.6),BX[0]+10,BX[1]-10);a.y=cl(a.y+dy/d*Math.min(2,(min-d)*.3),BY[0],BY[1]);}}}
 // Katzen stehen nicht ineinander
 const L=b.actors.filter(a=>a.katze&&!a.g.dead&&!a.kride&&!a.cfly&&!a.fig.jump);for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const p=L[i],q=L[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy*1.6)||1,min=(p.r+q.r)*.7;if(d<min){const k=(min-d)/d*.25;p.x-=dx*k;p.y-=dy*k*.6;q.x+=dx*k;q.y+=dy*k*.6;}}
 for(const a of b.actors)if(a.katze){a._px=a.x;a._py=a.y;}};
})();
