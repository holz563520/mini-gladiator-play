'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHMEN „WAND UND BODEN“ (ST7d): an die Wand drücken (Rippen brechen), Horn bricht ab, Nachsetzen am Liegenden; Zeitlupe gleichzeitig mit der Arena, Mann in voller Rüstung des Spiels.
// =====================================================================================================
// · Arten an TIER_SHOTS (über T.stierKind aus stier-shots.js): 'wallPin', 'hornSnap', 'groundGore'. Aufruf aus stier-kampf.js im Bild des Geschehens:
//   K.shot('wallPin',stier,mann,{part}) beim Stoß an die Mauer, K.shot('hornSnap',stier,mann|null,{how:'wall'|'shield'|'spear',side}) beim Hornbruch,
//   K.shot('groundGore',stier,mann,{part}) wenn der Stier am Liegenden den Kopf senkt.
// · Zeitlupe, gleichzeitig mit der Arena (Empfehlung ohne Rückfrage): Solange die Nahaufnahme läuft, steht der Kampf wie bei allen Nahaufnahmen; diese Arten
//   rechnen ihn selbst langsam weiter (K.fixed, Tempo SLOW) und zeigen genau, was dort geschieht: dieselbe Haltung des Manns, dasselbe Senken des Kopfs,
//   dieselben Treffer, derselbe Rippenbruch (Brust ohne Trefferpunkte), dasselbe Bruchstück des Horns, dasselbe Ende (bleibt liegen, steht auf, tot).
//   Kommt eine andere Nahaufnahme dazu (Tod, Zerstampfen …), macht diese sofort Platz, damit jene im Bild ihres Geschehens beginnt.
// · Regel 13 (alle Rüstungsteile): Der Mann ist die echte Figur des Spiels (M.renderLudusActors, wie „Am Boden“ bei Bär und Katze): Helm, Brustpanzer,
//   Schulterpanzer, Armschienen, Beinschienen, Gürtel, Schurz, Schild und Waffe kommen aus seinen Gegenständen, in Material und Farbe. Treffer zeichnen auf der
//   getroffenen Stelle Dellen und Kratzer (Metall), Risse und Schrammen (Leder, Schienen) oder Prellung und Blut (ohne Rüstung); Rippenbruch: Sprünge im Panzer.
//   Der Stier ist der echte Stier der Arena (M.drawRex: Fell, Wunden, Hornbruch, Bruchstücke, Blut). Bühne mit Arenawand und Sand, an der Mauer die Seitenmauer.
// · Ebenen (für spätere Wiederverwendung, Regel 13): Stier und Mann je eigene Leinwand gleicher Größe (T.wandLayers()), Bühne, Mauer, Spuren und Teilchen
//   werden darüber bzw. darunter ins Bild gemalt; Maßstab fest: Arena × Z (Z = 1,6, Mann rund 110 Bildpunkte hoch); Abschnitte des Ablaufs benannt (e.key, T.WAND_KEYS).
// Notausschalter: ?stierWand=0 (TIER_SHOTS.wandOff), auch ?stierNahaufnahme=0. Nur Darstellung, ändert keinen Kampfwert.
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS,C=window.STIER,K=C?.K;if(!M||!T||!C||!K||!T.stierKind||!T.STIER_LIB)return;
const LB=T.STIER_LIB,cl=LB.cl,ease=LB.ease,rnd=LB.rnd,lerp=LB.lerp,hsh=LB.hsh;
T.wandOff=false;try{const q=new URLSearchParams(location.search);if(q.get('stierWand')==='0'||q.get('stierNahaufnahme')==='0')T.wandOff=true;}catch{}
const FW=256,FH=160,Z=1.6,SLOW=.55,TAIL=.5,STEP=1/60;
T.WAND={FW,FH,Z,SLOW};
const SOFT={willReadFrequently:false};
const cvs=(c,w=FW,h=FH)=>{c??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;};
let gBull=null,gMan=null,gOut=null;
const act=id=>M.s.battle?.actors.find(a=>a.id===id);
// Abschnitte (Schlüsselhaltungen) je Art, benannt für spätere Wiederverwendung (First Person in AT3)
T.WAND_KEYS={wallPin:['impact','press','ribs','release','slide','down','rise'],hornSnap:['crack','spin','stagger'],groundGore:['lower','drive','toss','drop','after']};

// ---------------------------------------------------------------- Rüstung an einer Stelle (aus den Gegenständen)
function armorAt(g,part){try{const L=M.armorItems(g)||[],GU=L.some(i=>i.def==='belt')?[...L.filter(i=>i.def!=='belt'),...L.filter(i=>i.def==='belt')]:L;/* GU5: Brustpanzer vor Gürtel */for(const i of GU){const d=M.definition?.(i);if(d?.parts?.includes(part)){const lk=M.itemLook?.(i)||{},mat=['leather','medium'].includes(i.material)?i.material:'metal';
  return {mat,col:mat==='metal'?(lk.metal||'#9aa3a8'):(lk.leather||'#7b5a38'),def:i.def};}}}catch{}return null;}
T.wandArmorAt=armorAt;
// alle getragenen Teile (für Test und Anzeige): Rüstungsteile, Schild, Waffe
T.wandGear=g=>{const out=[];try{for(const i of M.armorItems(g)||[])out.push(i.def);const sh=M.gear?.(g,'shield'),w=M.gear?.(g,'weapon');if(sh)out.push('shield:'+sh.def);if(w)out.push('weapon:'+w.def);}catch{}return out;};

// ---------------------------------------------------------------- Texte (Englisch, schwarzer Humor)
const PART_EN={chest:'chest',belly:'belly',head:'head',neck:'neck',ls:'shoulder',rs:'shoulder',lua:'arm',rua:'arm',lfa:'arm',rfa:'arm',lh:'hand',rh:'hand',lt:'thigh',rt:'thigh',lsh:'shin',rsh:'shin',lf:'foot',rf:'foot'};
const TXT={
 wallPin:{title:['Against the wall','Brow and brick','Pinned'],l1:(b,v)=>`${b} drives ${v} back into the wall and keeps pushing:`,
  l3:['there is a wall behind him. There was always going to be.','half a ton on one side, the arena on the other.','he holds the skull with both hands. The skull does not care.']},
 hornSnap:{title:['The horn snaps','Snapped off','One horn fewer'],
  l1:{wall:(b,v,h)=>`${b} rams the wall and leaves its ${h} there:`,shield:(b,v,h)=>`${b}'s ${h} breaks on ${v}'s shield:`,spear:(b,v,h)=>`${v}'s spear point catches ${b}'s ${h}:`,pin:(b,v,h)=>`${b}'s ${h} snaps against the wall:`},
  l3:{wall:'stone one, horn nil. The bull blinks at the wall as if it moved.',shield:'the shield maker will hear about this. So will the bull, every morning.',spear:'the point glances, the horn cracks. Both parties look surprised.',pin:'the wall is unimpressed. So, briefly, is the bull.'}},
 groundGore:{title:['Gored on the ground','Horns from above','Down and gored'],l1:(b,v,p)=>`${b} stands over ${v} and drives its horns down into his ${p}:`,
  l3:['lying down is not a way of saying no. Not to cattle.','he is lifted an inch, then dropped. The bull is thorough.','the horn goes in from above. Gravity helps the bull.']}};
const pick=(arr,s)=>arr[Math.abs(s)%arr.length];

// ---------------------------------------------------------------- Aufbau
function make(o){const b=o.bull,V=o.victim||null,kind=o.kind,seed=(Math.random()*1e5)|0,bn=b?.g?.name||b?.stier?.name||'The bull',vn=V?.g?.name||'the man';
 const f=b?K.state?.(b)?.facing??(C.state(b.fig).facing):1,side=o.side==='l'||o.side==='r'?o.side:(f>0?'r':'l'),hn=(side==='l'?'left':'right')+' horn',how=['wall','shield','spear','pin'].includes(o.how)?o.how:'wall';
 const X=TXT[kind]||TXT.wallPin,part=o.part||'chest';
 const e={kind,live:true,bull:b,bid:b?.id,victim:V,vid:V?.id,g:V?.g||b?.g,team:V?.team??1,t:0,len:30,end:null,acc:0,at:0,preview:!!o.preview,onEnd:o.onEnd||null,
  seed,parts:[],marks:[],shake:0,flash:0,ev:{},key:T.WAND_KEYS[kind]?.[0]||'',how,side,part,f:f>=0?1:-1,cam:null,
  title:pick(X.title,seed),line1:kind==='hornSnap'?X.l1[how](bn,vn,hn):kind==='groundGore'?X.l1(bn,vn,PART_EN[part]||'body'):X.l1(bn,vn),
  line3:kind==='hornSnap'?X.l3[how]:pick(X.l3,seed>>3),
  s0:{hb:b?.hornBreaks||0,gores:b?.gores||0,chest:V?.g?.body?.chest?.hp??0,dead:!!V?.g?.dead,pinHit:b?.pinHit||0,mode:b?.mode,phase:b?.phase},
  armor:V?.g?armorAt(V.g,part):null,gear:V?.g?T.wandGear(V.g):[],seen:{gores:0,ribs:false,horn:false,wallHit:false}};
 e.beast={name:bn};
 {const c=document.createElement('canvas');c.width=1;c.height=1;try{if(V?.g){M.renderPortrait(c,V.g);e.portrait=c;}}catch{}}
 if(kind==='hornSnap'||how==='pin')e.seen.horn=true;// der Bruch ist schon geschehen (im Bild des Treffers gerufen)
 if(kind==='hornSnap')snapFx(e);
 if(kind==='groundGore'&&b&&V)e.manOff=goreOff(b,V,part);
 return e;}
// Am Liegenden: In der Arena liegen Höhe und Tiefe auf derselben Bildachse; der Kopf geht bis an den Boden, die Hornspitze bleibt aber über dem Liegenden.
// Von der Seite gesehen rückt die Nahaufnahme den Mann darum einmal (für die ganze Aufnahme gleich, kein Sprung) unter die Hornspitze, wie sie im Bild des Stoßes steht (Kopf zu 0,8 gesenkt: dort stößt die Arena zu).
function goreOff(b,V,part){try{const GB=window.GLADI_BODEN,P=V.bgP&&GB?GB.point(V,part):{x:V.x,y:V.y-6},f2={...b.fig,hg:.8,head:'graze'},R=C.rig(f2,M.s.battle.time),h=K.hornTip({...b,fig:{...f2,_R:R}});
 return {x:cl(h.x-P.x,-60,60),y:cl(h.y-P.y+2,-60,10)};}catch{return {x:0,y:0};}}

// ---------------------------------------------------------------- Ereignisse aus der Arena
function wallX(e){const b=act(e.bid)||e.bull,f=e.f,V=act(e.vid);return (f>0?K.BX[1]:K.BX[0])+f*((V?.r||12)*.55+2);}
// Spuren sitzen an der Stelle des Körpers: stehend am Ort zum Fußpunkt, liegend (Haltung der Gladiator-Datei „Am Boden“) an derselben Stelle des Liegenden;
// liegt er ohne diese Haltung (Sturz des Spiels), sind sie bis zum Aufstehen nicht zu sehen (dort kennt die Nahaufnahme die Lage der Stelle nicht)
const lying=V=>!!(V.down||V.fallTimer>0||V.state==='fallen');
function partPt(V,part){const GB=window.GLADI_BODEN;if(V.bgP&&GB)return GB.point(V,part);return lying(V)?null:{x:V.x,y:V.y};}
function addMark(e,V,x,y,kind,part){if(!V)return;const ar=armorAt(V.g,part)||null,P=partPt(V,part)||{x:V.x,y:V.y};e.marks.push({dx:x-P.x,dy:y-P.y,lie:!!V.bgP,kind,mat:ar?.mat||'skin',col:ar?.col||null,seed:e.seed+e.marks.length*17,t:e.t,part});}
function dust(e,x,y,n,dir,col){for(let i=0;i<n;i++)e.parts.push({x:x+rnd(-3,3),y:y+rnd(-2,1),vx:dir*rnd(10,45)+rnd(-12,12),vy:rnd(-40,-8),g:60,life:rnd(.5,1.1),s:Math.random()<.3?2:1,c:col||(i%2?'#c9ab78':'#a88a5c')});}
function blood(e,x,y,n,v,dir){for(let i=0;i<n;i++){const an=dir+rnd(-.7,.7);e.parts.push({x,y,vx:Math.cos(an)*v*rnd(.3,1),vy:Math.sin(an)*v*rnd(.3,1),g:140,life:rnd(.4,1),s:Math.random()<.35?2:1,c:i%3?'#8d1c13':'#b0281c'});}}
function chips(e,x,y,n,dir){for(let i=0;i<n;i++)e.parts.push({x,y:y+rnd(-4,4),vx:dir*rnd(15,60),vy:rnd(-60,-10),g:220,life:rnd(.6,1.2),s:Math.random()<.4?2:1,c:i%3?'#8a8170':'#5f584c'});}
function snapFx(e){const b=e.bull;if(!b)return;e.flash=1;e.shake=1.4;e.key='crack';let tip;try{tip=K.hornTip(b);}catch{tip={x:b.x,y:b.y-30};}
 if(e.how==='wall')chips(e,tip.x,tip.y,10,-e.f);else if(e.how==='shield')for(let i=0;i<6;i++)e.parts.push({x:tip.x,y:tip.y,vx:rnd(-40,40),vy:rnd(-70,-20),g:200,life:rnd(.3,.6),s:1,c:'#ffe7a3'});
 blood(e,tip.x,tip.y,6,40,-Math.PI/2);e.snapT=e.t;}
function observe(e){const b=act(e.bid),V=act(e.vid),s0=e.s0;if(!b)return;
 if((b.hornBreaks||0)>s0.hb&&!e.seen.horn){e.seen.horn=true;e.snapT=e.t;e.flash=Math.max(e.flash,.8);e.shake=Math.max(e.shake,1.2);try{const tp=K.hornTip(b);chips(e,tp.x,tp.y,8,-e.f);blood(e,tp.x,tp.y,5,35,-Math.PI/2);}catch{}
  e.line3=TXT.hornSnap.l3.pin;}
 if(!V)return;
 if(e.kind==='wallPin'){const w=V.bw;
  if(!e.seen.wallHit&&b.mode==='pin'&&b.phase>=1){e.seen.wallHit=true;e.key='press';e.flash=.5;e.shake=1.5;const bw=K.brow(b);addMark(e,V,bw.x,bw.y,'dent',bw.y>V.y-40*(V.g.height||180)/180?'belly':'chest');
   const wx=wallX(e);chips(e,wx,V.y-46,9,-e.f);dust(e,wx,V.y-40,8,-e.f,'#9b9282');e.wallCrack={x:wx,y:V.y-44,seed:e.seed};}
  if(b.mode==='pin'&&b.phase===1&&(b.pinHit||0)>(e.ph||0)){e.ph=b.pinHit;e.shake=Math.max(e.shake,.7);const bw=K.brow(b);dust(e,bw.x,V.y+2,4,-e.f);}
  const ch=V.g.body.chest?.hp??1;if(!e.seen.ribs&&s0.chest>0&&ch<=0){e.seen.ribs=true;e.key='ribs';e.flash=Math.max(e.flash,.7);e.shake=2;const m=e.marks[0];if(m)m.crack=e.t;
   blood(e,V.x+(e.f>0?-4:4),V.y-58*(V.g.height||180)/180,7,30,-Math.PI/2-e.f*.6);e.line3='something under the armour gives. It was not the armour.';}
  if(w?.kind==='pinned'&&w.release){e.key='slide';if(e.relT==null)e.relT=e.t;}
  if(e.seen.wallHit&&(!w||w.kind!=='pinned')&&b.mode!=='pin'&&e.outT==null){e.outT=e.t;e.key=V.down||V.fallTimer>0?'down':'rise';e.line3=V.g.dead?'he slides down the wall and stays there. The wall keeps him company.':e.key==='down'?'he sits for a moment, then tips over sideways.':'he pushes himself back up the wall. He has learned something about walls.';}
  if(b.mode==='pin'&&b.phase===2)e.key=e.key==='ribs'?'release':e.key==='press'?'release':e.key;}
 if(e.kind==='groundGore'&&!e.seen.gores&&b.mode==='gore'&&e.manOff){// bis zum Stoß: der Mann rückt langsam (höchstens 0,6 Arena-Bildpunkte je Schritt) dorthin, wo die Hornspitze im Bild des Stoßes steht (er zittert, die Arme bewegen sich, der Stier dreht nach)
  const g=goreOff(b,V,b.gorePart||e.part),mo=e.manOff;mo.x+=cl(g.x-mo.x,-.6,.6);mo.y+=cl(g.y-mo.y,-.6,.6);}
 if(e.kind==='groundGore'){if((b.gores||0)>s0.gores+e.seen.gores){e.seen.gores++;e.key='drive';e.shake=Math.max(e.shake,1.3);e.flash=Math.max(e.flash,.35);const part=b.gorePart||e.part,ar=armorAt(V.g,part),GB=window.GLADI_BODEN,tp=V.bgP&&GB?GB.point(V,part):{x:V.x,y:V.y-6};
   try{const R0=b.fig._R;b.fig._R=C.rig(b.fig,M.s.battle.time);const h=K.hornTip(b);b.fig._R=R0;const o2=e.manOff||{x:0,y:0};if(e.hornGap==null)e.hornGap=Math.hypot(h.x-tp.x-o2.x,h.y-tp.y-o2.y);}catch{}
   addMark(e,V,tp.x,tp.y,ar?.mat==='metal'?'puncture':'gash',part);
   if(ar?.mat==='metal')for(let i=0;i<7;i++)e.parts.push({x:tp.x,y:tp.y,vx:rnd(-50,50),vy:rnd(-70,-15),g:180,life:rnd(.25,.5),s:1,c:'#ffe7a3'});blood(e,tp.x,tp.y,ar?.mat==='metal'?4:10,45,-Math.PI/2);dust(e,tp.x,V.y+1,5,e.f);e.tossT=e.t;}
  if(b.mode==='gore'&&b.phase===2&&e.key==='drive'&&e.t-e.tossT>.25)e.key='toss';
  if(b.mode==='gore'&&b.phase===2&&e.key==='toss'&&e.t-e.tossT>.9){e.key='drop';dust(e,V.x,V.y+1,6,0);}}
 if(V.g.dead&&!e.seen.dead){e.seen.dead=true;e.line3=e.kind==='groundGore'?'he stops guarding. There is nothing left to guard.':e.line3;}}
function over(e){const b=act(e.bid),V=act(e.vid),bt=M.s.battle;if(!bt||!b)return true;
 if(e.kind==='hornSnap')return e.at>1.35;
 if(e.kind==='wallPin'){if(e.at>9)return true;if(e.outT!=null)return e.t-e.outT>(e.key==='rise'?1:.9);if(V?.g.dead&&e.seen.dead)return e.at>4;return !V||b.mode!=='pin'&&!V.bw&&e.at>.4;}
 if(e.kind==='groundGore'){if(e.at>7)return true;if(!V||b.mode!=='gore')return e.at>.3;if(b.phase===0&&e.seen.gores)return true;
  if(e.seen.gores>=1&&b.phase!==2)return true;// ein Stoß je Aufnahme: setzt er neu an (andere Stelle), endet sie (der Mann ist nur für diese Stelle unter das Horn gerückt)
  return false;}
 return true;}
function step(e,dt){e.t+=dt;
 if(T.q.length&&e.end==null){e.end=e.t;e.len=e.t;return false;}// eine andere Nahaufnahme wartet: sofort Platz machen
 const bt=M.s.battle;
 if(e.end==null){e.acc+=dt*SLOW;let n=0;while(e.acc>=STEP&&n<6){e.acc-=STEP;n++;if(bt&&!bt.paused){try{K.fixed(STEP);}catch(err){e.err=String(err);}e.at+=STEP;}observe(e);if(T.q.length)break;}
  if(e.preview&&(!bt||bt.paused))e.at+=dt*SLOW;// ohne laufenden Kampf (Galerie): Zeit läuft nur zum Ende
  if(over(e)){e.end=e.t;e.len=e.t+TAIL;}else e.len=e.t+30;}
 if(e.end!=null&&e.t>=e.len)return false;
 for(const q of e.parts){q.x+=q.vx*dt*SLOW;q.y+=q.vy*dt*SLOW;q.vy+=(q.g||100)*dt*SLOW;q.life-=dt*SLOW;}e.parts=e.parts.filter(q=>q.life>0);
 e.shake*=Math.exp(-dt*6);e.flash=Math.max(0,e.flash-dt*2.2);
 camStep(e,dt);return true;}

// ---------------------------------------------------------------- Kamera (Weltkoordinaten der Arena, Höhe in y wie im Bild)
function target(e){const b=act(e.bid)||e.bull,V=act(e.vid);if(!b)return {x:0,y:0};if(e.kind==='hornSnap'&&e.cam0){let w;try{w=K.brow(b);}catch{w=e.cam0;}return {x:lerp(e.cam0.x,w.x,.6),y:lerp(e.cam0.y,w.y+8,.5)};}
 let bw;try{bw=e.kind==='hornSnap'?K.hornTip(b):K.brow(b);}catch{bw={x:b.x,y:b.y-30};}// Hornbruch: Kamera bleibt beim Ort des Bruchs und folgt dem Kopf nur halb
 if(e.kind==='wallPin'&&V){const wx=wallX(e);return {x:lerp(V.x,bw.x,.45),y:V.y-42};}
 if(e.kind==='groundGore'&&V){const P=V.bgP&&window.GLADI_BODEN?window.GLADI_BODEN.point(V,b.gorePart||e.part):{x:V.x,y:V.y};const mo=e.manOff||{x:0,y:0};return {x:lerp(P.x+mo.x,bw.x,.4),y:lerp(P.y+mo.y,bw.y,.5)-4};}
 if(V&&e.how!=='wall')return {x:lerp(bw.x,V.x,.4),y:Math.min(bw.y,V.y-50)+10};
 return {x:bw.x-e.f*14,y:bw.y+4};}
function camStep(e,dt){const tg=target(e);if(!e.cam){e.cam={...tg};if(e.kind==='hornSnap')e.cam0={...tg};return;}const k=cl(dt*SLOW*5);e.cam.x+=(tg.x-e.cam.x)*k;e.cam.y+=(tg.y-e.cam.y)*k;}

// ---------------------------------------------------------------- Bühne: Arenawand oben, Sand, an der Mauer die Seitenmauer
function stage(e,o){o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;const cx=e.cam.x,WY=cl(SY(e,(e.groundY??(e.cam.y+60))-30),12,FH-20);
 o.fillStyle='#120d09';o.fillRect(0,0,FW,FH);
 // Arenawand (Quader, Fugen, Fackelschein), verschiebt sich halb so schnell wie der Sand
 const off=Math.round(cx*Z*.5);for(let r=0;r*12<WY+12;r++){const y=WY-12*(r+1),sh=r%2?9:0;for(let i=-1;i<FW/22+2;i++){const x=i*22-((off+sh)%22+22)%22,n=hsh(i*31+r*7+Math.floor((off+sh)/22)*31);
  o.fillStyle=n<.33?'#3b2e22':n<.66?'#43352a':'#4a3b2d';o.fillRect(x+1,y+1,21,11);o.fillStyle='#55463a';o.fillRect(x+1,y+1,21,1);}}
 const gr=o.createRadialGradient(FW*.35,WY*.4,8,FW*.35,WY*.4,FW*.7);gr.addColorStop(0,'rgba(255,170,80,.22)');gr.addColorStop(1,'rgba(0,0,0,.45)');o.fillStyle=gr;o.fillRect(0,0,FW,WY);
 o.fillStyle='#2a2018';o.fillRect(0,WY,FW,3);
 // Sand in Streifen, weiter unten heller und gröber
 for(let y=WY+3;y<FH;y++){const k=(y-WY)/(FH-WY);o.fillStyle=k<.25?'#8e7550':k<.55?'#a2865b':'#b39566';o.fillRect(0,y,FW,1);}
 const so=Math.round(cx*Z);for(let i=0;i<140;i++){const y=WY+4+Math.floor(hsh(i*3.1)*(FH-WY-4)),x=((Math.floor(hsh(i*7.7)*FW*2)-so)%FW+FW)%FW;o.fillStyle=hsh(i*1.3)<.5?'#c7a874':'#86704c';o.fillRect(x,y,1+(i%3===0),1);}
 return WY;}
function sideWall(e,o){if(e.kind!=='wallPin'&&!(e.kind==='hornSnap'&&e.how==='wall'))return false;const wx=wallX(e),f=e.f,x0=SX(e,wx);
 o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;
 const xa=f>0?x0:0,xb=f>0?FW:x0;if(xb<=xa)return true;
 // Seitenmauer von der Seite: Quaderlagen, die Kante zum Mann hell (Fackel), dahinter dunkler; unten der Sockel im Sand
 for(let r=0;r<FH/10+1;r++){const y=r*10,sh=r%2?7:0;for(let i=0;i<(xb-xa)/16+2;i++){const x=f>0?xa+i*16-sh:xb-(i+1)*16+sh,n=hsh(r*13+i*5+3);o.fillStyle=n<.4?'#5b5146':n<.75?'#655a4d':'#6e6253';o.fillRect(Math.max(xa,x+1),y+1,Math.min(15,xb-x-1),9);}}
 o.fillStyle='#8a7d69';o.fillRect(f>0?xa:xb-2,0,2,FH);o.fillStyle='rgba(0,0,0,.35)';o.fillRect(f>0?xa+2:xb-5,0,3,FH);
 const g=o.createLinearGradient(xa,0,xb,0);g.addColorStop(f>0?0:1,'rgba(0,0,0,0)');g.addColorStop(f>0?1:0,'rgba(0,0,0,.55)');o.fillStyle=g;o.fillRect(xa,0,xb-xa,FH);
 // Risse, wo der Mann (oder das Horn) gegen die Mauer kracht
 const wc=e.wallCrack;if(wc){const Y=SY(e,wc.y);
  o.fillStyle='#2b241d';for(let k=0;k<5;k++){let x=f>0?xa+1:xb-2,y=Y-6+k*3;for(let j=0;j<9;j++){o.fillRect(x,y,1,1);x+=f*(1+(hsh(wc.seed+k*9+j)>.5));y+=hsh(wc.seed+k*5+j*3)<.5?-1:1;}}}
 return true;}

// ---------------------------------------------------------------- Spuren auf Rüstung und Haut (Dellen, Kratzer, Risse, Löcher, Prellung)
function drawMarks(e,o,V){if(!V)return;const mo=e.manOff||{x:0,y:0};for(const m of e.marks){const Q=partPt(V,m.part);if(!Q||!!V.bgP!==m.lie&&!V.bgP)continue;const x=SX(e,Q.x+(V.bgP&&!m.lie?0:m.dx)+mo.x),y=SY(e,Q.y+(V.bgP&&!m.lie?0:m.dy)+mo.y),s=m.seed,age=e.t-m.t,gr=cl(age/.25);
  const P=(dx,dy,c,w=1,h=1)=>{o.fillStyle=c;o.fillRect(x+dx,y+dy,w,h);};
  if(m.mat==='metal'){// Delle: dunkle Mulde, helle Kante oben (Licht), Kratzer quer
   for(let yy=-4;yy<=4;yy++)for(let xx=-6;xx<=6;xx++){const d=xx*xx/36+yy*yy/16;if(d>1)continue;P(xx,yy,d>.7?'rgba(255,255,255,.35)':d>.35?'rgba(30,30,34,.45)':'rgba(15,15,18,.6)');}
   for(let k=0;k<3;k++){const a=hsh(s+k)*.8-.4;for(let j=-5;j<=5;j++)P(Math.round(j),Math.round(j*a+k*2-2),'rgba(235,240,240,.55)');}}
  else if(m.mat==='leather'||m.mat==='medium'){// Schramme und Riss im Leder, darunter dunkel
   for(let j=-6;j<=6;j++){const yy=Math.round(Math.sin(j*.7+s)*1.2);P(j,yy,'rgba(25,14,8,.75)');P(j,yy-1,'rgba(220,190,150,.4)');}
   if(m.kind!=='dent')for(let j=-3;j<=3;j++)P(j,1,'#7d150e');}
  else{// ohne Rüstung: Prellung (rot, später blau)
   const c=age>2?'rgba(70,40,110,.45)':'rgba(150,20,20,.45)';for(let yy=-4;yy<=4;yy++)for(let xx=-5;xx<=5;xx++)if(xx*xx/25+yy*yy/16<=1)P(xx,yy,c);}
  if(m.kind==='puncture'||m.kind==='gash'){// Horn von oben: Loch mit nach innen gebogenen Rändern, Blut läuft heraus
   for(let yy=-2;yy<=2;yy++)for(let xx=-2;xx<=2;xx++)if(xx*xx+yy*yy<=5)P(xx,yy,xx*xx+yy*yy<2?'#2c0907':'#6e120c');const run=Math.min(10,Math.round(age*6));for(let j=0;j<run;j++)P((j%3)-1,3+j,'#8d1c13');}
  if(m.crack!=null){// Rippen brechen: Sprünge vom Treffpunkt aus, Blut tritt an den Rändern aus
   const k=cl((e.t-m.crack)/.2);for(let r=0;r<6;r++){const a=r/6*Math.PI*2+hsh(s+r)*.6;let px=0,py=0;for(let j=0;j<Math.round(9*k);j++){px+=Math.cos(a)+(hsh(s+r*7+j)-.5);py+=Math.sin(a)*.8+(hsh(s+r*3+j*5)-.5);P(Math.round(px),Math.round(py),m.mat==='metal'?'#1b1b1f':'#3a0b07');}}
   if(e.t-m.crack>.3)for(let j=0;j<Math.min(8,Math.round((e.t-m.crack)*5));j++)P(-1+(j%2),5+j,'#8d1c13');}
  if(gr<1){o.globalAlpha=1-gr;for(const [dx,dy] of [[0,0],[-2,0],[2,0],[0,-2],[0,2],[-3,-3],[3,3],[3,-3],[-3,3]])P(dx,dy,'#fff2c8');o.globalAlpha=1;}}}// Funke im Augenblick des Treffers

// ---------------------------------------------------------------- Malen
const CY=.55;// Blickpunkt der Kamera im Bild (Höhe)
function wtx(e){return [Math.round(FW/2-e.cam.x*Z),Math.round(FH*CY-e.cam.y*Z)];}
const SX=(e,x)=>Math.round((x-e.cam.x)*Z+FW/2),SY=(e,y)=>Math.round((y-e.cam.y)*Z+FH*CY);
function drawBull(e,o,b){const [tx,ty]=wtx(e);o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,FW,FH);o.imageSmoothingEnabled=false;o.setTransform(Z,0,0,Z,tx,ty);
 try{M.drawRex(o,b);}catch(err){e.err=String(err);}o.setTransform(1,0,0,1,0,0);}
const RESP0=()=>M.combatResponses;
function drawMan(e,o,V){const [tx,ty]=wtx(e);o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,FW,FH);if(!V)return;o.imageSmoothingEnabled=false;
 window.GLADI_BODEN?.hook();const stand=!!V.practiceResponse&&!V.down&&!(V.fallTimer>0);
 const c0={...V,id:'st7d-'+V.id,moveSpeed:0,gaitSpeed:0,practice:stand,practiceSpectator:false};
 const R=RESP0();if(stand)M.combatResponses={...R,pose:a=>a&&a.id===c0.id?V.practiceResponse:R.pose(a)};
 const mo=e.manOff||{x:0,y:0};o.setTransform(Z,0,0,Z,tx,ty);try{o.translate(V.x+mo.x,V.y+mo.y);o.scale(1/.6,1/.6);M.renderLudusActors(o,[{...c0,x:0,y:0}]);}catch(err){e.err=String(err);}finally{o.setTransform(1,0,0,1,0,0);if(stand)M.combatResponses=R;}}
function drawParts(e,o){const [tx,ty]=wtx(e);o.setTransform(1,0,0,1,0,0);
 const B0=act(e.bid);if(B0?.hornBits?.length&&e.seen.horn)for(const h of B0.hornBits){if(h.t>4)continue;const c=Math.cos(h.ang),s=Math.sin(h.ang),n=Math.max(4,Math.round(h.len*Z));// Bruchstück des Horns (dasselbe wie in der Arena), im Maßstab mit Bruchkante
  for(let i=0;i<n;i++){const k=i/(n-1),w=k<.3?3:k<.7?2:1,x=Math.round((h.x+c*(i/Z-h.len*.3))*Z+tx),y=Math.round((h.y-h.z+s*(i/Z-h.len*.3))*Z+ty);o.fillStyle=k>.7?h.tip:h.col;o.fillRect(x,y,w,w);if(i%3===0){o.fillStyle='rgba(255,255,255,.35)';o.fillRect(x,y,1,1);}}
  o.fillStyle='#e6d6b0';o.fillRect(Math.round((h.x-c*h.len*.3)*Z+tx)-1,Math.round((h.y-h.z-s*h.len*.3)*Z+ty)-1,3,3);o.fillStyle='#8d1c13';o.fillRect(Math.round((h.x-c*h.len*.3)*Z+tx),Math.round((h.y-h.z-s*h.len*.3)*Z+ty),1,1);}for(const q of e.parts){o.globalAlpha=cl(q.life/.3);o.fillStyle=q.c;o.fillRect(Math.round(q.x*Z+tx),Math.round(q.y*Z+ty),q.s,q.s);}o.globalAlpha=1;}
function paint(cv,e){if(!e.cam)camStep(e,0);gBull=cvs(gBull);gMan=cvs(gMan);gOut=cvs(gOut);
 const b=act(e.bid)||e.bull,V=act(e.vid)||null;e.groundY=V?.y??b?.y;
 const o=gOut.getContext('2d');o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;
 // Bühne und Seitenmauer direkt ins Bild (Ebenen Stier und Mann getrennt, für die Reihenfolge und spätere Wiederverwendung)
 stage(e,o);sideWall(e,o);drawBull(e,gBull.getContext('2d'),b);drawMan(e,gMan.getContext('2d'),V);
 const manFront=e.kind==='wallPin'?!(b?.mode==='pin'&&b.phase<2):e.kind==='groundGore'?true:!b||!V||V.y>=b.y-1;// an der Mauer: die Stirn liegt vor seiner Brust
 // Reihenfolge wie in der Arena: wer weiter vorn steht, zuletzt; die Spuren gehören zum Mann
 if(manFront){o.drawImage(gBull,0,0);o.drawImage(gMan,0,0);drawMarks(e,o,V);}else{o.drawImage(gMan,0,0);drawMarks(e,o,V);o.drawImage(gBull,0,0);}
 // am Liegenden: Körper des Stiers hinter dem Mann, Kopf und Hörner vor ihm (sie stoßen von oben in ihn hinein)
 if(e.kind==='groundGore'&&b?.mode==='gore'){let hw=null;try{hw=K.brow(b);}catch{}if(hw){const hx=SX(e,hw.x),hy=SY(e,hw.y),r=Math.round(17*Z*(b.P?.sz||1));o.save();o.beginPath();o.rect(hx-r*1.3*(e.f>0?1:.4),hy-r*1.2,r*1.7,r*1.9);o.clip();o.drawImage(gBull,0,0);o.restore();}}
 drawParts(e,o);
 // ausgeben, das ganze Bild füllend
 const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,sc=Math.max(W/FW,H/FH),dw=Math.round(FW*sc),dh=Math.round(FH*sc),sx=Math.round(rnd(-1,1)*e.shake*sc*.8),sy=Math.round(rnd(-1,1)*e.shake*sc*.5);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOut,Math.round((W-dw)/2)+sx,Math.round((H-dh)/2)+sy,dw,dh);
 const dead=V?.g?.dead;LB.vign(ctx,W,H,dead?.45:e.seen.ribs?.35:.22);LB.finish(ctx,W,H,e,e.t-.5);}
T.wandLayers=()=>({bull:gBull,man:gMan,out:gOut});// Stier und Mann je eigene Ebene (Maßstab Arena × Z), Bühne, Mauer, Spuren und Teilchen werden ins fertige Bild gemalt
// Für Tests: Abstände im Bild des Geschehens, Zustand
T.wandProbe=e=>{const b=act(e.bid),V=act(e.vid);let bw=null,tip=null;try{bw=b&&K.brow(b);tip=b&&K.hornTip(b);}catch{}
 return {key:e.key,at:e.at,t:e.t,mode:b?.mode,phase:b?.phase,brow:bw,tip,man:V?{x:V.x,y:V.y,down:!!(V.down||V.fallTimer>0),dead:!!V.g.dead,bw:V.bw?.kind||null}:null,
  seen:{...e.seen},marks:e.marks.length,hornGap:e.hornGap??null,cam:e.cam?{...e.cam}:null,err:e.err||null,gear:e.gear};};

for(const k of ['wallPin','hornSnap','groundGore'])T.stierKind(k,{make,step,paint});
})();
