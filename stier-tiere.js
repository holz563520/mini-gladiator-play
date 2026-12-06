'use strict';
// WAS DIE DATEI TUT: STIER GEGEN TIERE (ST4a: Hunde; eigenständige Testversion, wird nur vom Stier-Kampf-Editor dist/stier-kampf.html nach dist/stier-kampf.js geladen)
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
  V.victim=b.id;V.gripPart='head';V.grips=(V.grips||0)+1;V._sp={v:b.id,p:'head',s:'nase'};V.gripFace=-f;V.gripT=.5;V.a=V.gripFace>0?0:Math.PI;V.interruptDamage=0;V.shakeT=.25;V.gkT=null;V.gkHit=null;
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
   if(Math.random()<p||V.g.dead||b.tSure&&b.shN>=6){const sd=Math.sign(Math.sin(ph))*b.shSide||1;b.dShakeOffs++;fling(b,V,f*rnd(60,110),sd*rnd(50,90),rnd(150,210),'shake');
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
     const over=Math.random()<.55;fling(b,V,over?-f*rnd(30,90):f*rnd(10,50),over?rnd(-20,20):(V.y>=b.y?1:-1)*rnd(60,110),cl(rnd(240,330)*Math.sqrt(cl(sf/12,.5,1.4)),180,420),'toss');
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
})();
