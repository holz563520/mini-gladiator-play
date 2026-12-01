'use strict';
// WAS DIE DATEI TUT: VORSTELLUNG DER KATZE, wenn sie in die Arena kommt (Katzen KA6c, 01.12.2026; kind 'catIntro' an TIER_SHOTS, Muster Bär B6c in baer-shots.js)
// =====================================================================================================
// · TIER_SHOTS.play({kind:'catIntro', cat:katze}) (cat = die Kämpferin aus KATZE_KAMPF, wie victim bei 'catHurt'). Solange sie läuft, steht die Kampfzeit.
// · Echtes Tier als Maßstab: eine Großkatze, die aus dem dunklen Gang ins Licht tritt, geht ruhig und tief, die Schulterblätter rollen; sie bleibt stehen,
//   senkt den Kopf und fixiert den Gegner (starrer Blick, kein Blinzeln, Ohren erst gespitzt, dann angelegt, nur die Schwanzspitze zuckt) und knurrt;
//   dann brüllt sie mit weit aufgerissenem Maul (Löwe, Tiger, Leopard, Jaguar, Urzeitlöwen, Mischlinge) oder faucht mit angelegten Ohren und Krallen
//   (alle, die nicht brüllen können: Schnee- und Nebelparder, Puma, Gepard, Luchs und Kleinkatzen, Säbelzahnkatzen). Zum Schluss der böse Blick: Lefze hoch,
//   Zähne, Brauen tief, Augen schmal und glänzend im Fackellicht, der Schwanz peitscht.
// · Bild: die echte Katze aus KATZE.draw mit Gang (KATZE.step, die Pfoten rutschen nicht: der Körper kommt nur so weit voran, wie die Beine laufen) und dem
//   bedrohlichen Kopf ihrer Bauart aus katze-koepfe.js (finstere Braue, lange Eckzähne, Maul beim Brüllen rund 55° auf; Thomas 01.12.2026). Zum Brüllen fährt
//   die Kamera an den Kopf, die Katze wird dafür größer neu gezeichnet (nicht das Bild vergrößert). Gang, Steine, Tor, Fackel, Sand einmal je Aufnahme vorgezeichnet.
// · Einblendung wie KA6a: Kopfbild, Name, Sorte · Geschlecht · Schulterhöhe · Gewicht, Werte, Titel und ein Satz je Bauart A–K (Englisch, schwarzer Humor).
// Notausschalter: ?katzeVorstellung=0 (TIER_SHOTS.catIntroOff; auch ?katzeNah=0). Nur Darstellung, ändert keinen Kampfwert.
// =====================================================================================================
(()=>{
const T=window.TIER_SHOTS,C=window.KATZE;if(!T||!C||!T.catView)return;
T.catIntroOff=false;try{const q=new URLSearchParams(location.search);if(q.get('katzeVorstellung')==='0'||q.get('katzeNah')==='0')T.catIntroOff=true;}catch{}
const FW=160,FH=104,DT=1/60,GY=88;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+Math.random()*(b-a),hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const mixC=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const SOFT={willReadFrequently:true};let gOver=null,gCat=null;
const cvs=(c,w,h)=>{c??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;};
const once=(e,k,at)=>e.ev[k]||e.t<at?false:(e.ev[k]=1);

// ---------------------------------------------------------------- Ablauf (Sekunden)
// Gehen aus dem Tor 0,15–1,5 · Stehen, Kopf tief, fixieren, knurren 1,9 · Brüllen bzw. Fauchen 2,45 · böser Blick ab rund 4 · Ende 5,4
const WALK=.15,STOP=1.5,STARE=1.85,ROAR=2.45,LEN=5.4,ZOOM=2.1;
const TITLE=['Enter the cat','The gate rises','Dinner has arrived. Not yours.','Here, kitty kitty','Mind the claws'];
const QUIP={A:'King of the arena. Has never once paid for a meal.',B:'Every stripe is a warning. Nobody reads it twice.',C:'Drags its dinner up a tree. The arena has no trees. Bad news for you.',
 D:'Bites through turtle shells. Your helmet is a turtle shell.',E:'Cannot roar. Has never needed to.',F:'Screams like a widow. Kills like a professional.',G:'Fastest thing in the arena. Running is not a plan.',
 H:'Small cat, big opinion about you.',I:'Extinct, says the scholar. The teeth disagree.',J:'Last seen in the Ice Age. Hungry ever since.',K:'Half lion, half tiger, all appetite.'};
const QUIP_ID={blackpanther:'You will see the teeth first. You will see nothing else.',whitelion:'White as a shroud. Dresses for the occasion.',siberian:'Came a long way through the snow. Expects a warm meal.',
 pantanal:'Fishes caimans out of rivers. You are drier, and slower.',barbary:"Rome's favourite. It has eaten better men than you. Several."};
const quip=D=>QUIP_ID[D.breed]||QUIP[C.breed(D.breed)?.bauart]||QUIP.A;
// brüllen kann nur, wessen Lautpaket ein Brüllen hat (katze-sound.js, KA8); ohne Laute nach Bauart
const roars=D=>{try{const P=C.audio?.packOf?.(D);if(P)return !!P.roar;}catch{}return ['A','B','C','D','J','K'].includes(C.breed(D.breed)?.bauart);};

// ---------------------------------------------------------------- Aufbau
function actorOf(V,wounds){const A=C.actor(V.D,'stand');A.SH=V.SH;A.facing=1;A.wounds=(wounds||[]).map(w=>({...w}));A.rate=1;return A;}
// Gang vorausrechnen (feste Schritte, wie später beim Abspielen): so steht vorher fest, wie weit sie geht, und sie hält genau an ihrem Platz
function walk(e,A,until){while(e.sim<until-1e-9){const s=e.sim;if(s>=WALK&&!e.went){e.went=1;C.go(A,'walk');}if(s>=STOP&&e.went===1){e.went=2;C.go(A,null);}C.step(A,DT,s);e.sim+=DT;}}
const baseMake=T.make;
T.make=function(o){if(o.kind!=='catIntro')return baseMake.apply(this,arguments);
 const b=o.cat||o.victim,D0=b.katze||b.cat||b,V=T.catView(b),A=actorOf(V,b.wounds),Rs=C.rig(A,0),SH=V.SH;
 // Maßstab (Bildpunkte je Einheit): im Stand liegt die Kopfmitte rund 36 Bildpunkte über dem Sand × (Schulterhöhe / 115 cm)^0,45; kleine Katzen bleiben kleiner als das Tor
 const big=cl(((D0.height||110)/115)**.45,.62,1.1),su=36*big/Math.max(6,-Rs.hcy),sz=V.sz;
 const pre={sim:0,went:0},P=actorOf(V,[]);walk(pre,P,LEN);const dEnd=P.dist||0;
 const st=D0.stats||{},S=C.STATS.filter(([k])=>['kraft','pranke','biss','tempo','wild','mut'].includes(k)).map(([k,,en])=>en+' '+(st[k]??'?')).join(' · ');
 const seed=Math.abs((D0.seed||Math.random()*1e5)|0),roar=roars(D0);
 const e={kind:'catIntro',g:b.g,team:b.team,beast:{name:b.g?.name||D0.name||'The cat',kg:D0.weight||190,cat:true},cat:b,V,A,su,k:su/sz,sz,dEnd,roar,
  bxEnd:Math.round(100-Rs.hcx*su),by:GY,seed,sim:0,went:0,ev:{},parts:[],shake:0,flash:0,t:0,len:LEN,preview:!!o.preview,onEnd:o.onEnd||null,
  title:TITLE[seed%TITLE.length],line1:`${D0.breedName||C.breed(D0.breed)?.name||'Cat'} · ${D0.sex||''} · ${D0.height||'?'} cm at the shoulder · ${D0.weight||'?'} kg`,line2:S,line3:quip(D0)};
 try{e.portrait=T._catPortrait?.(b,V)||null;}catch{e.portrait=null;}
 return e;};
const snd=(e,k)=>{try{C.playSound?.(k,e.V.D);}catch{}};
function dust(e,x,y,n,up=1){for(let i=0;i<n;i++)e.parts.push({x:x+rnd(-5,5),y:y-rnd(0,2),vx:rnd(-.5,.5)*16,vy:-rnd(.2,1)*8*up,life:rnd(.5,1.2),s:Math.random()<.3?2:1,c:Math.random()<.5?'#7d6646':'#5a4630'});}
const bxOf=e=>e.bxEnd-(e.dEnd-(e.A.dist||0))*e.su;
function introStep(e,dt){e.t+=dt;const t=e.t,A=e.A;walk(e,A,t);
 if(once(e,'halt',STOP+.25))dust(e,bxOf(e)+e.su*6,e.by,4,.4);
 if(once(e,'growl',STARE+.1))snd(e,'growl');
 if(once(e,'roar',ROAR)){snd(e,e.roar?'roar':'hiss');e.shake=e.roar?1.3:.55;A.expr=e.roar?{kind:'roar',t0:t,dur:1.7}:{kind:'snarl',t0:t,dur:1.6};dust(e,bxOf(e)+e.su*14,e.by,e.roar?6:3);}
 if(once(e,'glare',ROAR+1.45))A.expr={kind:'snarl',t0:t,dur:LEN-t+1};
 e.shake*=Math.exp(-dt*4.5);
 for(const q of e.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=14*dt;q.vx*=Math.exp(-dt*2);q.life-=dt;}e.parts=e.parts.filter(q=>q.life>0&&q.y<FH);
 return t<e.len;}

// ---------------------------------------------------------------- Zeichnen
// Hintergrund: Gang aus Stein, dunkler Torbogen links (aus ihm kommt die Katze), Fackel rechts, Sand; einmal je Aufnahme
function introBg(e){if(e.bg)return e.bg;const c=document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;const by=e.by;
 g.fillStyle='#120d0a';g.fillRect(0,0,FW,FH);
 for(let y=0;y<by;y+=7){const off=(y/7&1)*9;for(let x=-off;x<FW;x+=18){const n=hsh(x*.37+y*1.91+e.seed%17);R(g,x+1,y+1,16,5,mixC('#2b211a','#3a2d22',n));R(g,x+1,y+5,16,1,'#1a130e');}}
 // Torbogen: der schwarze Gang, aus dem die Katze kommt (unregelmäßige Steine an der Kante)
 const cx=40,hw=40,top=24;g.fillStyle='#050302';g.beginPath();g.moveTo(cx-hw,by);g.lineTo(cx-hw,top+6);for(let i=0;i<=12;i++){const a=Math.PI+i/12*Math.PI;g.lineTo(Math.round(cx+Math.cos(a)*hw),Math.round(top+6+Math.sin(a)*20));}g.lineTo(cx+hw,by);g.closePath();g.fill();
 for(let i=0;i<=12;i++){const a=Math.PI+i/12*Math.PI,x=Math.round(cx+Math.cos(a)*(hw+4)),y=Math.round(top+6+Math.sin(a)*23);R(g,x-2,y-2,5+(hsh(i)>.6?1:0),4,i&1?'#4a3a2c':'#3d3024');}
 for(let y=top+6;y<by;y+=5)R(g,cx+hw,y,4,4,(y/5&1)?'#4a3a2c':'#3d3024');
 // Spitzen des hochgezogenen Gitters oben im Bogen
 for(let x=cx-hw+8;x<cx+hw-4;x+=8)R(g,x,top-1+Math.round(Math.abs(x-cx)*.22),2,7,'#1e1713');
 // Fackel rechts an der Wand
 R(g,140,34,3,12,'#3b2a1b');R(g,138,32,7,3,'#5a4632');
 for(let y=by;y<FH;y++){const q=(y-by)/Math.max(1,FH-by);g.fillStyle=mixC('#4a3824','#7a6040',cl(q*1.3));g.fillRect(0,y,FW,1);}
 for(let i=0;i<46;i++)R(g,hsh(i*3.3)*FW|0,by+(hsh(i*5.9)*(FH-by))|0,1,1,i&1?'#8a7050':'#3a2a1a');
 return e.bg=c;}
// Mimik und Haltung: gehen mit tiefem Kopf, fixieren (Kopf tief, Ohren gespitzt, dann angelegt, kein Blinzeln, Schwanzspitze zuckt), brüllen/fauchen, böser Blick
function face(e){const t=e.t,fix=ease((t-STOP)/.45)*(1-ease((t-ROAR+.1)/.25)),glare=ease((t-ROAR-1.35)/.4),loud=ease((t-ROAR)/.15)*(1-ease((t-ROAR-1.3)/.3)),hiss=e.roar?0:loud;
 const ear=t<STARE+.3?.55*fix:-(.45*fix+.4*glare),lash=Math.max(.25*fix+.35*Math.max(0,Math.sin(t*9)),glare);
 return {he:-.2*fix-.1*glare-.06*(1-ease((t-STOP)/.4))*ease(t/.6),ne:-.1*fix-.06*glare,ear,blink:t>STOP?-1:0,lash:cl(lash),claws:Math.max(hiss,glare*.6),mouth:hiss*.8,lip:hiss,fix,glare,loud};}
// Kamera: erst die ganze Katze vor dem Tor, beim Fixieren ein wenig näher, zum Brüllen fährt sie dicht an den Kopf (rund dreifach)
function cam(e,hx,hy){const w=ease((e.t-ROAR+.2)/.5),z=1+.3*ease((e.t-STOP)/.8)+(ZOOM-.3)*w,sx=hx+(86-hx)*w,sy=hy+(50-hy)*w;return {z,ox:sx-hx*z,oy:sy-hy*z};}// der Kopf bleibt beim Fixieren an seiner Stelle, beim Brüllen wandert er in die Bildmitte
// Lage des Auges im Bild (Kopfrahmen wie in katze.js: Auge bei rund 4,6 | −3,4)
function eyeAt(Rg,SH,x,y,s){const hs=SH.headS||1,co=Math.cos(Rg.he)*hs,si=Math.sin(Rg.he)*hs,hy0=Math.min(Rg.hcy,-.25-6*hs),ex=4.6,ey=-3.3;return [x+s*(co*ex+si*ey+Rg.hcx),y+s*(-si*ex+co*ey+hy0)];}
function paintIntro(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,t=e.t,A=e.A,F=face(e);gOver=cvs(gOver,FW,FH);gCat=cvs(gCat,FW,FH);
 A.over={he:F.he,ne:F.ne,ear:F.ear,blink:F.blink,lash:F.lash,claws:F.claws,mouth:F.mouth,lip:F.lip};
 const bx0=bxOf(e),R0=C.rig(A,t),C0=cam(e,bx0+R0.hcx*e.su,e.by+R0.hcy*e.su),z=C0.z,X=x=>x*z+C0.ox,Y=y=>y*z+C0.oy;
 const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;o.fillStyle='#120d0a';o.fillRect(0,0,FW,FH);
 o.drawImage(introBg(e),Math.round(C0.ox),Math.round(C0.oy),Math.round(FW*z),Math.round(FH*z));
 // Katze (eigene Ebene): aus dem Dunkel des Gangs ins Fackellicht
 const q=gCat.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;const bx=Math.round(X(bx0)),by=Math.round(Y(e.by)),k=e.k*z,su=e.su*z;let Rg=null;
 q.save();try{Rg=C.draw(q,A,bx,by,k,1,{time:t,noShadow:true,px:1/k})||C.rig(A,t);}finally{q.restore();}
 q.globalCompositeOperation='source-atop';
 const lit=ease((bx0-30)/45)*ease((t-.1)/.8),dark=.82*(1-lit);if(dark>.01){q.fillStyle=`rgba(5,3,2,${dark})`;q.fillRect(0,0,FW,FH);}
 const fl=.75+.25*Math.sin(t*13)+.12*Math.sin(t*31),tx=X(141),ty=Y(30),G=q.createRadialGradient(tx,ty,4,tx-30,ty+16,110*z);G.addColorStop(0,`rgba(255,150,60,${.3*fl})`);G.addColorStop(1,'rgba(255,120,40,0)');q.fillStyle=G;q.fillRect(0,0,FW,FH);
 q.globalCompositeOperation='source-over';
 o.fillStyle='rgba(0,0,0,.35)';o.fillRect(Math.round(bx-14*su),by-1,Math.round(30*su),Math.max(2,Math.round(2*z)));o.drawImage(gCat,0,0);
 // Augen glänzen im Fackellicht (starrer, böser Blick)
 const gl=cl(.3+.7*Math.max(F.fix,F.glare,F.loud*.6))*lit;if(gl>.05&&Rg){const [ex,ey]=eyeAt(Rg,e.V.SH,bx,by,e.sz*k),d=Math.max(1,Math.round(z*.9));e.eye={x:Math.round(ex),y:Math.round(ey)};
  o.fillStyle=`rgba(255,140,50,${.25*gl})`;o.fillRect(Math.round(ex)-d,Math.round(ey)-d,3*d,3*d);o.fillStyle=`rgba(255,226,140,${.9*gl})`;o.fillRect(Math.round(ex),Math.round(ey),d,d);}
 // Flamme der Fackel, Staub
 R(o,tx-1,ty-1-fl*2*z,3*z,4*z,'#ffb347');R(o,tx,ty-3*z-fl*3*z,z,3*z,'#fff0b0');
 for(const p of e.parts)R(o,X(p.x),Y(p.y),p.s*z,p.s*z,p.c);
 if(F.loud>.6&&e.roar){o.fillStyle='rgba(255,230,200,.06)';o.fillRect(0,0,FW,FH);}
 const fade=1-ease(t/.45);if(fade>0){o.fillStyle=`rgba(0,0,0,${fade})`;o.fillRect(0,0,FW,FH);}
 // auf die Zeichenfläche: ganzzahlig vergrößert, Erschütterung beim Brüllen
 const s=Math.max(W/FW,H/FH),x0=Math.round(W/2-FW*s/2),y0=Math.round(H/2-FH*s/2),shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));
 T._catFinish?.(ctx,W,H,e,t-STARE);}
T.CAT_INTRO_LEN=LEN;

// ---------------------------------------------------------------- Umleitungen (nur für kind 'catIntro')
const baseStepEntry=T.stepEntry;T.stepEntry=function(e,dt){return e?.kind==='catIntro'?introStep(e,dt):baseStepEntry.apply(this,arguments);};
const baseStep=T.step;T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur;if(e?.kind!=='catIntro')return baseStep.apply(this,arguments);
 if(introStep(e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
const basePaint=T.paint;T.paint=function(cv,e=T.cur){if(e?.kind!=='catIntro')return basePaint.apply(this,arguments);if(!cv)return false;const t0=performance.now();paintIntro(cv,e);T.ms=T.ms*.9+(performance.now()-t0)*.1;return true;};
T.CAT_KINDS?.push('catIntro');
})();
