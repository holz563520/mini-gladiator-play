'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHMEN „MENSCH VERLETZT STIER“ UND „TOD DES STIERS“ (ST8a): kind 'bullHurt' (je Waffenart, Stich in den Nacken, Speer biegt sich) und 'bullDeath' an TIER_SHOTS.
// =====================================================================================================
// · Vorlage: baer-shots.js B6a („hurt“) und B6d („death“), katze-tod.js KA6d (nur gelesen, alle drei bleiben unverändert). Eigene Datei statt stier-shots.js, damit
//   die Nahaufnahmen „Stier verletzt Mensch“ (stier-shots.js) und diese Arten sich nicht in die Quere kommen. Bild 160 × 104, ganzzahlig vergrößert, Texte Englisch.
// · Der Stier ist der echte Stier aus dem Zeichner (STIER.draw, Fell und Hörner der Rasse, Hornbruch aus dem Kampf), mit allen Wunden, die er in der Arena schon hat.
//   Die neue Wunde sitzt an der Stelle aus der Arena (gleiche Stelle und gleicher Versatz u, v aus b.wounds, Anker STIER.K.anchor wie beim Zeichnen der Wunden dort).
// · Echtes Tier als Maßstab: kurzes, dichtes Haar auf dicker Haut (rund 1 cm am Nacken), darunter gleich Muskel, kaum Speck. Ein Schnitt teilt Haar und Haut,
//   die Ränder rollen sich weiß-rosa ein (Unterhaut), darunter dunkelrotes Fleisch; Blut läuft im kurzen Haar in geraden glänzenden Bahnen nach unten und tropft
//   vom Bauch und von den Läufen. Ein Stich hinterlässt ein kleines Loch, aus dem es pulsiert. Stumpfe Schläge: die Haut zuckt in einem Ring (Hautzucken des Rinds),
//   eine Beule schwillt. Auf jeden Treffer reagiert der Stier: Ruck weg vom Schlag, Kopf wirft hoch, Augenweiß, Schnauben (Atem aus den Nüstern).
// · Stich in den Nacken (how 'nape'): der Stier hat den Kopf unten (Ansturm, Nachsetzen), die Klinge kommt steil von oben und geht zwischen den Schulterblättern
//   bis ans Heft in den Nackenbuckel. Tödlich: das Heft bleibt stecken und zittert, Blut kommt aus Maul und Nüstern, die Vorderbeine knicken ein. Sonst zieht der Mann
//   die Klinge heraus, das Blut schießt nach.
// · Speer biegt sich (how 'brace'): der Stier rennt in den eingestemmten Speer (wie in der Arena, stier-kampf.js touch): die Spitze dringt in Nacken oder Kopf, der Stier
//   schiebt weiter, der Schaft biegt sich wie eine Angelrute; bricht er (brk), bleibt die Spitze mit einem Stück Schaft stecken und das lose Ende wirbelt weg, sonst
//   federt der Schaft zurück und reißt heraus, der Mann wird mitsamt Speer aus dem Bild geschoben.
// · Tod (kind 'bullDeath'): ein tödlich getroffener Stier steht noch, schwankt, der Kopf sinkt, Blut läuft aus Maul und Nüstern, der Schwanz hängt; dann knicken die
//   Vorderbeine ein (Kniefall wie im Zeichner), die Hinterhand geht nach, er liegt auf der Brust und kippt schwer auf die Seite (Sand stiebt). Die Flanke hebt sich noch
//   einige Male, immer flacher, ein letzter Atemzug mit Blutnebel aus den Nüstern, die Zunge rutscht heraus, das Auge wird stumpf, die Lache unter dem Kopf wächst.
// · TIER_SHOTS.play({kind:'bullHurt', victim:stier, attacker:mensch, part:'kopf'|'hals'|'brust'|'bauch'|'vl'|'hl', cls, wItem, dmg, kill, wound, how, brk, proj})
//   TIER_SHOTS.play({kind:'bullDeath', bull:stier, attacker:töter|null, who, cause}). Solange sie laufen, steht die Kampfzeit. Nur Darstellung, ändert keinen Kampfwert.
// · Auslösen: stier-kampf.js ruft K.hurtShot (Treffer eines Menschen, eingestemmter Speer) und K.deathShot (Tod) aus dieser Datei; der Kampf-Editor entscheidet über K.shot.
// Notausschalter: ?stierWunde=0 (TIER_SHOTS.bullHurtOff), ?stierTod=0 (TIER_SHOTS.bullDeathOff), beide auch über ?stierNahaufnahme=0.
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS,C=window.STIER,K=C?.K;if(!M||!T||!C||!K)return;
T.bullHurtOff=false;T.bullDeathOff=false;
try{const q=new URLSearchParams(location.search);if(q.get('stierWunde')==='0'||q.get('stierNahaufnahme')==='0')T.bullHurtOff=true;if(q.get('stierTod')==='0'||q.get('stierNahaufnahme')==='0')T.bullDeathOff=true;}catch{}
const FW=160,FH=104,TAU=Math.PI*2;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+Math.random()*(b-a),hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);},lerp=(a,b,t)=>a+(b-a)*t;
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const mixC=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*cl(t)).toString(16).padStart(2,'0')).join('');};
const hex=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s)?s:null;
const SOFT={willReadFrequently:true};let gOver=null,gBull=null,gWpn=null,gWnd=null;
const cvs=(c,w,h)=>{c??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;};
const once=(e,k,at)=>e.ev[k]||e.t<at?false:(e.ev[k]=1);

// ---------------------------------------------------------------- Waffenarten (wie baer-shots.js, eigene Abschrift: die Bärendatei wird hier nicht geladen)
const hurtClass=(id='',proj)=>{if(/net/.test(id))return null;if(/crossbow/.test(id))return 'bolt';if(/bow/.test(id))return 'arrow';if(/javelin/.test(id))return proj?'javelin':'spear';
 if(/throwaxe/.test(id))return proj?'throwaxe':'axe';if(/dagger/.test(id))return 'dagger';if(/trident/.test(id))return 'trident';if(/halberd/.test(id))return 'halberd';if(/spear/.test(id))return 'spear';
 if(/axe/.test(id))return 'axe';if(/club|mace|hammer|flail/.test(id))return 'blunt';if(/fist/.test(id)||!id)return 'fist';if(proj)return 'arrow';return 'sword';};
T.bullHurtClass=hurtClass;
// cm Länge der Waffe, len Dauer, wound Wundart (wie b.wounds)
const CLS={sword:{cm:78,len:3.4,wound:'cut'},dagger:{cm:30,len:3.8,wound:'stab'},spear:{cm:210,len:3.6,wound:'stab'},trident:{cm:190,len:3.6,wound:'stab'},
 axe:{cm:72,len:3.7,wound:'cut'},halberd:{cm:200,len:3.7,wound:'cut'},blunt:{cm:70,len:3.2,wound:'blunt'},fist:{cm:0,len:2.9,wound:'blunt'},
 arrow:{cm:78,len:3.4,wound:'stab'},bolt:{cm:38,len:3.4,wound:'stab'},javelin:{cm:150,len:3.5,wound:'stab'},throwaxe:{cm:45,len:3.4,wound:'cut'}};
T.BULL_HURT_CLASSES=Object.keys(CLS);T.BULL_HURT_PARTS=['kopf','hals','brust','bauch','vl','hl'];
const PART_EN={kopf:'head',hals:'neck',brust:'chest',bauch:'flank',vl:'foreleg',hl:'hind leg'};
// Bildpunkte je cm je Stelle (Kopf am nächsten). Der Stier ist größer als der Bär: etwas weiter weg als dort.
const ZOOM={kopf:.8,hals:.7,brust:.66,bauch:.62,vl:.7,hl:.66,nape:.6,brace:.52};

// ---------------------------------------------------------------- Texte (Englisch, schwarzer Humor)
const VERB={sword:'cuts',dagger:'stabs',spear:'drives his spear into',trident:'drives his trident into',axe:'brings his axe down on',halberd:'chops his halberd into',blunt:'smashes',fist:'punches',
 arrow:'puts an arrow into',bolt:'puts a bolt into',javelin:'lands a javelin in',throwaxe:'lands a throwing axe in'};
const TITLE={sword:['Cut to the ','Laid open: '],dagger:['Stabbed in the ','Stabbed deep in the '],spear:['Speared in the ','Run through the '],trident:['Three prongs in the ','Pinned through the '],
 axe:['Axe in the ','Hewn: '],halberd:['Halberd in the ','Hewn: '],blunt:['Clubbed on the ','Bone cracked in the '],fist:['Punched on the ','Punched on the '],arrow:['Arrow in the ','Arrow deep in the '],
 bolt:['Bolt in the ','Bolt deep in the '],javelin:['Javelin in the ','Javelin deep in the '],throwaxe:['Axe in the ','Axe deep in the ']};
const QUIP={sword:'hide, then meat. No fat to hide behind. The bull remembers the face.',dagger:'in, a twist, out. Half a ton of beef takes it personally.',spear:'a hand deep. The bull now wants a word with the other end.',
 trident:'three holes, one very motivated bull.',axe:'through the hide into the muscle. The bull counts it as an invitation.',halberd:'a long reach. Not long enough, the bull thinks.',
 blunt:'the hide twitches. Cattle are built for this. Mostly.',fist:'he punched a bull. The bull is less surprised than the crowd.',arrow:'it sticks and quivers. The bull now has a handle.',
 bolt:'short, heavy, deep. The bull barely notices. Then notices.',javelin:'it stays in and wobbles. The bull wobbles less.',throwaxe:'it sticks. The bull will return it. Personally.'};
const QUIP_KILL={sword:'one cut too many. The bull kneels as if it had always meant to.',dagger:'small blade, right place. Half a ton folds.',spear:'the spear goes in, the bull goes down. The butcher stops yawning.',
 trident:'three prongs, and the argument is over.',axe:'the axe finds the spine. The bull stops.',halberd:'from a safe distance. The bull disagrees, then stops.',blunt:'the skull gives. The bull sits down and does not get up.',
 fist:'a punch kills a bull. Nobody will believe it, least of all the bull.',arrow:'one arrow, the right spot. The bull walks three steps and kneels.',bolt:'the bolt goes deep. The bull goes down.',
 javelin:'it finds the heart. The bull sinks onto it.',throwaxe:'it sticks. So does the bull, to the sand.'};

// ---------------------------------------------------------------- Aufbau
function actorOf(b,mode){const D=b.stier||b.D,A=C.actor(D,mode||'stand');A.SH=b.fig?.SH||b.P?.SH||C.shapeOf?.(D);A.hornBr=b.fig?.hornBr||null;try{C.step(A,0,0);}catch{}A.th=A.thH=A.thT=0;return A;}
// Kopfbild des Stiers für die Einblendung, einmal je Stier
const PORT=new WeakMap();
function portrait(b,A){let cv=PORT.get(b);if(cv)return cv;const w=96;cv=document.createElement('canvas');cv.width=w;cv.height=w;const c=cv.getContext('2d'),sz=b.P?.sz||1,R0=C.rig(A,0),k=w/(30*sz);
 c.fillStyle='#2a2119';c.fillRect(0,0,w,w);c.save();c.beginPath();c.rect(0,0,w,w);c.clip();C.draw(c,A,w*.42-R0.hcx*sz*k,w*.6-R0.hcy*sz*k,k,1,{time:0,noShadow:true,px:1/k});c.restore();
 rimLight(c,w,w,.5);PORT.set(b,cv);return cv;}
const armOf=g=>{const A=g?.appearance||{};let cuff=null;try{const it=(M.armorItems?.(g)||[]).find(i=>i.def==='rightarm');if(it){const lk=M.itemLook?.(it)||{};cuff=it.material==='leather'||it.material==='medium'?(lk.leather||'#7b5a38'):(lk.metal||'#9aa3a8');}}catch{}
 return {skin:A.skin||'#c99a72',shade:A.shade||'#9c7353',cloth:A.cloth||'#7a4b3a',cuff};};
const sizeOf=b=>b.P?.sz||b.fig?.sz||1;
function hurtMake(o){const b=o.victim,h=o.attacker,how=o.how==='nape'||o.how==='brace'?o.how:null,part=how==='nape'?'hals':PART_EN[o.part]?o.part:'brust';
 const cls=how==='brace'?(o.cls==='trident'?'trident':'spear'):CLS[o.cls]?o.cls:'sword',CC=CLS[cls],A=actorOf(b,'stand'),D=b.stier||b.D;
 if(how==='nape'){A.head='low';A.hl=1;}
 if(how==='brace'){// im Galopp mit gesenktem Kopf (Zeichner STIER.step, vorher eingelaufen, damit er schon im vollen Galopp ist)
  A.head='low';try{C.go(A,'gallop');for(let i=0;i<90;i++)C.step(A,1/60,-1.5+i/60);}catch{}}
 const w0=o.wound?{...o.wound,part}:{part,u:rnd(-2,2),v:rnd(-2,2),size:cl((o.dmg||2)*1.2,1,6),kind:CC.wound,seed:Math.random()*1e4};
 A.wounds=(b.wounds||[]).filter(w=>w!==o.wound).map(w=>({...w}));
 // Kopf, Hals, Brust und Vorderlauf: der Stier schaut nach rechts, der Mann steht vor ihm (rechts); Flanke und Hinterlauf: die Hinterhand zeigt nach rechts.
 // Speer: der Stier rennt von rechts nach links in den Speer (Mann links).
 const face=how==='brace'?-1:o.front??!['bauch','hl'].includes(part)?1:-1;
 const e={kind:'bullHurt',cls,how,brk:!!o.brk,part,g:b.g,team:b.team,bullF:b,A,D,col:D.appearance.colors,face,w0,beast:{name:b.g?.name||D.name||'The bull'},
  wItem:o.wItem&&M.weaponArt?.supports?.(o.wItem.def)?o.wItem:null,arm:armOf(h?.g),hname:h?.g?.name||'The gladiator',dmg:o.dmg||0,kill:!!o.kill,preview:!!o.preview,onEnd:o.onEnd||null,
  t:0,parts:[],drips:[],stains:[],shake:0,flash:0,ev:{},seed:(Math.random()*1e5)|0,pxcm:ZOOM[how||part],sz:sizeOf(b),heavy:(o.dmg||0)>=2.5,
  imp:how==='nape'?.95:how==='brace'?.75:.6};
 e.len=(how==='nape'?3.9:how==='brace'?3.5:CC.len)+(e.kill?1.9:0);
 const T0=TITLE[cls],bn=e.beast.name;
 if(how==='nape'){e.title=e.kill?'Through the withers':'Sword in the neck';e.line1=e.hname+' leans in over the horns and drives his blade into '+bn+"'s neck:";
  e.line3=e.kill?'down to the hilt, between the shoulder blades. The old way. The bull agrees, eventually.':'a hand deep in the hump. He pulls it out again. That was the mistake.';}
 else if(how==='brace'){e.title=e.brk?'The shaft snaps':'The shaft bends';e.line1=bn+' runs onto '+e.hname+"'s "+(cls==='trident'?'trident':'spear')+' at full gallop:';
  e.line3=e.brk?'the point stays in. So does the bull, on top of him.':'it bends like a fishing rod. Fishing rods are not built for half a ton.';if(e.kill)e.line3='the point finds the heart. The bull keeps running for three more steps, out of habit.';}
 else{e.title=e.kill?(cls==='fist'?'Punched to death':'The bull goes down'):(e.heavy?T0[1]:T0[0])+(T0[1].endsWith(': ')&&e.heavy?'the '+PART_EN[part]:PART_EN[part]);
  e.line1=e.hname+' '+VERB[cls]+' '+bn+"'s "+PART_EN[part]+':';e.line3=e.kill?QUIP_KILL[cls]:QUIP[cls];}
 try{e.portrait=portrait(b,actorOf(b,'stand'));}catch{e.portrait=null;}
 return e;}

// ---------------------------------------------------------------- Ablauf
function blood(e,x,y,n,v,dir,spread=1,col=null,life=1.6){for(let i=0;i<n;i++){const an=dir+rnd(-.8,.8)*spread,sp=rnd(.3,1)*v;e.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:rnd(.6,life),s:Math.random()<.4?2:1,c:col});}}
function dust(e,x,y,n,up=1){for(let i=0;i<n;i++)e.parts.push({x:x+rnd(-8,8),y:y-rnd(0,2),vx:rnd(-.6,.6)*26,vy:-rnd(.2,1)*12*up,life:rnd(.5,1.2),s:Math.random()<.3?2:1,c:Math.random()<.5?'#7d6646':'#5a4630',dust:1});}
// Zustand: a Zeit seit dem Treffer; J Ruck weg vom Schlag (Bildpunkte, nach links); bx Weg beim Ansturm in den Speer; fall Einsinken beim tödlichen Treffer
function hstate(e){const a=e.t-e.imp,p=e.pxcm,blunt=e.cls==='blunt'||e.cls==='fist';
 let J=a<0?0:Math.exp(-a*6)*Math.sin(Math.min(a*16,Math.PI*.9))*cl(e.dmg/1.6,.6,2.2)*(blunt?1.5:1)*p*2;let run=0;
 if(e.how==='nape')J=a<0?0:Math.exp(-a*5)*Math.sin(Math.min(a*14,Math.PI*.9))*p*2.5;
 if(e.how==='brace'){// er kommt von rechts im Galopp herein, wird an der Spitze gebremst und schiebt nach (bricht der Schaft, rutscht er noch ein Stück weiter)
  run=a<0?-a*120:-(e.brk?(a<.32?ease(a/.32)*7:7+ease((a-.32)/.4)*10):ease(cl(a/.38))*9-(a>.55?ease((a-.55)/.5)*4:0))*p;J=0;}
 return {a,J,run,fall:e.kill?ease((a-.9)/1.2):0,bend:e.how!=='brace'||a<0?0:e.brk?ease(cl(a/.3))*(a<.32?1:0):ease(cl(a/.38))*(1-ease(cl((a-.55)/.25))),snap:e.how==='brace'&&e.brk&&a>=.32};}
function hurtStep(e,dt){const was=e.t;e.t+=dt;const a=e.t-e.imp,P=e.P||{x:66,y:54},cls=e.cls,p=e.pxcm,dir=e.dirIn??Math.PI,A=e.A;
 if(e.how==='brace'){if(once(e,'brake',e.imp))try{C.go(A,null);}catch{}try{C.step(A,dt*(a<0?.4:.6),e.t);}catch{}}// Zeitlupe: der Galopp läuft langsamer; im Treffer bremst er mit gestemmten Vorderbeinen
 if(once(e,'hit',e.imp)){e.shake=cls==='fist'?1.5:cls==='blunt'?4:e.how==='brace'?5:3;e.flash=cls==='blunt'?.35:.2;e.newW={...e.w0};if(!e.how)A.wounds.push(e.newW);try{C.expr(A,'toss',e.imp);}catch{}
  if(cls==='blunt'||cls==='fist'){blood(e,P.x,P.y,cls==='fist'?4:9,60,dir+Math.PI,1.4,'#3a2a20',.8);if(e.heavy&&cls==='blunt')blood(e,P.x,P.y,6,60,dir+Math.PI,1);}
  else{blood(e,P.x,P.y,cls==='arrow'||cls==='bolt'?6:14+e.dmg*4,cls==='sword'||cls==='axe'||cls==='halberd'?110:70,dir+Math.PI*.9,1.2);addDrips(e,P);}
  if(e.how==='brace')dust(e,P.x+20,e.floor||FH-6,10);}
 if(once(e,'snort',e.imp+.5))try{C.expr(A,'white',e.t);}catch{}
 if(once(e,'snort2',e.imp+2))try{C.expr(A,'snort',e.t);}catch{}
 if(cls==='dagger'&&!e.how){if(once(e,'tw',e.imp+.25)){e.shake=2;blood(e,P.x,P.y,8,50,dir+Math.PI,1.3);}if(once(e,'out',e.imp+.75)){e.shake=2;blood(e,P.x,P.y,14,90,dir+Math.PI,.7);addDrips(e,P);}}
 if((cls==='spear'||cls==='trident')&&!e.how){if(once(e,'out',e.imp+.7)){e.shake=2;blood(e,P.x,P.y,16,100,dir+Math.PI,.6);addDrips(e,P);}}
 if((cls==='axe'||cls==='halberd')&&!e.how){if(once(e,'out',e.imp+.55)){e.shake=3;blood(e,P.x,P.y,20,110,-1.2,1.1);addDrips(e,P);}}
 if(e.how==='nape'){if(!e.kill&&once(e,'out',e.imp+.9)){e.shake=3;blood(e,P.x,P.y,26,120,-1.5,.45);addDrips(e,P);}// das Blut schießt nach, wenn die Klinge herauskommt
  if(e.kill&&once(e,'cough',e.imp+.8)){e.cough=1;}}
 if(e.how==='brace'){if(e.brk&&once(e,'snap',e.imp+.32)){e.shake=4;e.flash=.25;e.piece={x:e.snapAt?.x??P.x-30,y:e.snapAt?.y??P.y+10,vx:-70,vy:-90,r:0,vr:-14};for(let i=0;i<8;i++)blood(e,e.piece.x,e.piece.y,1,80,rnd(-3,0),1,i%2?'#d8c39a':'#6d4a2c',.7);}
  if(!e.brk&&once(e,'out',e.imp+.7)){e.shake=2;blood(e,P.x,P.y,14,90,Math.PI*.95,.5);addDrips(e,P);}}
 if(e.kill&&once(e,'down',e.imp+.9)){try{C.setMode(A,'lie',e.t);}catch{}e.shake=1;}
 if(e.kill&&once(e,'chest',e.imp+2.1)){e.shake=3;dust(e,P.x-e.face*20,e.floor||FH-4,12,.7);}
 // Blut pulsiert aus offenen Wunden (nicht bei stumpfen Schlägen)
 if(a>0&&!(cls==='blunt'&&!e.heavy)&&cls!=='fist'){e.acc=(e.acc||0)+dt;const pump=.5+.5*Math.sin(e.t*7);if(e.acc>.09){e.acc=0;if(pump>.55||Math.random()<.3)blood(e,P.x+rnd(-1,1)*p*2,P.y+rnd(-1,1)*p*2,1,18+28*pump,1.4,1);}}
 if(e.cough&&a>.8&&Math.random()<dt*5&&e.mz)blood(e,e.mz.x,e.mz.y,2,30,e.face>0?.3:Math.PI-.3,.8);// tödlich im Nacken: Blut aus Maul und Nüstern
 for(const d of e.drips){if(a>d.at)d.l=Math.min(d.max,d.l+dt*d.sp);}
 if(e.piece){const q=e.piece;q.vy+=200*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt;}
 stepParts(e,dt);e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);
 return e.t<e.len;}
function stepParts(e,dt){for(let i=e.parts.length-1;i>=0;i--){const q=e.parts[i];q.vy+=(q.dust?30:170)*dt;q.vx*=q.dust?.96:1;q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;
 const fl=e.floor||FH;if(q.life<=0||q.y>FH+4||q.x<-4||q.x>FW+4||(!q.dust&&q.y>=fl&&q.vy>0)){if(!q.dust&&!q.c&&q.y<FH+2&&q.x>0&&q.x<FW&&e.stains.length<200)e.stains.push({x:q.x|0,y:Math.min(FH-1,Math.max(q.y|0,fl)),w:q.s+1});e.parts.splice(i,1);}}}
// Blutbahnen im kurzen Haar: laufen gerade nach unten (Lage relativ zur Wunde, wandern mit dem Stier)
function addDrips(e,P){const n=e.cls==='arrow'||e.cls==='bolt'?2:e.cls==='blunt'?(e.heavy?1:0):3+Math.min(3,e.dmg/1.2|0)+(e.how==='nape'?2:0),p=e.pxcm,L=e.gash;
 for(let i=0;i<n&&e.drips.length<16;i++){const q=L?(i+.5)/n-.5:0,dx=L?L.tx*L.len*q*.8:rnd(-1.5,1.5)*p,dy=L?L.ty*L.len*q*.8:rnd(0,1)*p;
  e.drips.push({dx:Math.round(dx),dy:Math.round(dy+1),l:0,max:rnd(10,26)*p*(e.heavy?1.3:1),sp:rnd(8,18)*p,at:e.t-e.imp+rnd(0,.3),w:Math.random()<.4?2:1});}}

// ---------------------------------------------------------------- Zeichnen: gemeinsame Teile
// Hintergrund: dunkle Arenawand aus Stein und Sand, Boden bei by (einmal je Aufnahme)
function backdrop(e,by){if(e.bg&&e.bgY===by)return e.bg;const c=e.bg||document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;e.bgY=by;
 g.fillStyle='#0b0806';g.fillRect(0,0,FW,FH);const top=Math.min(by,FH);
 for(let y=4;y<top-14;y+=7){const off=(y/7&1)*9;for(let x=-off;x<FW;x+=18){const n=hsh(x*.37+y*1.91+e.seed%17);R(g,x+1,y+1,16,5,mixC('#1a1511','#28201a',n));R(g,x+1,y+5,16,1,'#0f0b08');}}
 for(let y=Math.max(0,top-14);y<top;y++){g.fillStyle=mixC('#0b0806','#2e2216',(y-top+14)/14);g.fillRect(0,y,FW,1);}
 for(let y=Math.max(0,by-1);y<FH;y++){const q=(y-by)/Math.max(1,FH-by);g.fillStyle=mixC('#3d2c1c','#6e5638',cl(q*1.4));g.fillRect(0,y,FW,1);}
 if(by<FH)for(let i=0;i<70;i++)R(g,hsh(i*3.1)*FW|0,by+(hsh(i*7.7)*(FH-by))|0,1,1,i&1?'#7d6646':'#2f2216');
 return e.bg=c;}
// Fackellicht von oben rechts und Lichtkante oben und links: ein schwarzer Stier auf dunklem Grund bliebe sonst unsichtbar (wie ST3d2), wird mit dem Tod schwächer
function rimLight(q,W,H,k=1){const im=q.getImageData(0,0,W,H),d=im.data,A=i=>d[i*4+3]>100;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!A(i))continue;const u=y>0&&A(i-W),l=x>0&&A(i-1),r=x<W-1&&A(i+1),u2=y>1&&A(i-2*W);
  const f=!u?.5:!u2?.25:!l||!r?.2:0;if(!f)continue;const j=i*4,kk=f*k;d[j]=d[j]+(214-d[j])*kk|0;d[j+1]=d[j+1]+(178-d[j+1])*kk|0;d[j+2]=d[j+2]+(132-d[j+2])*kk|0;}
 q.putImageData(im,0,0);}
// Dasselbe je Bild ohne Zurücklesen (keine neuen Speicherblöcke je Bild, sonst Speicherbereinigung mitten in der Nahaufnahme): Kanten als Maske über Verschieben
// (Bild minus um einen Bildpunkt nach unten bzw. rechts verschobenes Bild = obere bzw. linke Kante), in Lichtfarbe getönt und über das Rind gelegt
let gRim=null;
function rimFast(cv,k=1){if(k<=0)return;gRim=cvs(gRim,FW,FH);const m=gRim.getContext('2d'),q=cv.getContext('2d',SOFT);
 for(const [dx,dy,al] of [[0,1,.5],[0,2,.22],[1,0,.2],[-1,0,.12]]){m.globalCompositeOperation='source-over';m.clearRect(0,0,FW,FH);m.drawImage(cv,0,0);m.globalCompositeOperation='destination-out';m.drawImage(cv,dx,dy);
  m.globalCompositeOperation='source-in';m.fillStyle='rgb(214,178,132)';m.fillRect(0,0,FW,FH);q.globalAlpha=al*k;q.drawImage(gRim,0,0);}
 q.globalAlpha=1;m.globalCompositeOperation='source-over';}
let LIGHT=null;
function torch(q,k=1){if(!LIGHT){LIGHT=q.createRadialGradient(150,6,4,110,40,130);LIGHT.addColorStop(0,'rgba(255,176,96,.22)');LIGHT.addColorStop(1,'rgba(255,140,60,0)');}
 q.globalCompositeOperation='source-atop';q.globalAlpha=k;q.fillStyle=LIGHT;q.fillRect(0,0,FW,FH);q.globalAlpha=1;q.globalCompositeOperation='source-over';}
// Kopfpunkte im System des Zeichners (Seitenansicht): Maul vorn, Nüstern, Auge (ausgemessen am Spanischen Kampfstier)
function headPt(Rg,SH,lx,ly){const hs=SH?.headS||1,co=Math.cos(Rg.he)*hs,si=Math.sin(Rg.he)*hs;return [Rg.hcx+co*lx+si*ly,Rg.hcy-si*lx+co*ly];}
// Alte Wunden aus der Arena (wie drawWounds in stier-kampf.js, hier größer): dunkler Kern, roter Rand, Blutbahn nach unten
function oldWounds(o,e,Rg,bx,by,u,face){for(const w of e.A.wounds){if(w===e.newW)continue;let ax,ay;try{[ax,ay]=K.anchor(Rg,w.part);}catch{continue;}const X=Math.round(bx+face*(ax+w.u)*u),Y=Math.round(by+(ay+w.v)*u);
 const n=Math.max(2,Math.round(w.size*u*.45)),h=Math.max(1,Math.round(n*(w.kind==='cut'?.35:.6)));R(o,X-n/2,Y-h/2,n,h,'#4a0a07');R(o,X-n/2,Y-h/2-1,n,1,'#9a1a12');
 const run=Math.round(4+w.size*2.2*u*.4),q=(w.seed%3)-1;for(let j=0;j<run;j++)R(o,X+q,Y+Math.ceil(h/2)+j,1,1,j>run-2?'#5a0c08':'#7a120c');}}
// Einblendung (wie TIER_SHOTS und baer-shots.js): Kopfbild des Stiers, Name, Satz; unten Titel und Spruch
function finish(g,w,h,e,k){if(e.flash>0){g.fillStyle=`rgba(255,246,220,${e.flash*.5})`;g.fillRect(0,0,w,h);}
 const fi=1-ease(e.t/.3),fo=ease((e.t-(e.len-.35))/.35),fd=Math.max(fi,fo);if(fd>0){g.fillStyle=`rgba(0,0,0,${fd})`;g.fillRect(0,0,w,h);}
 const u=Math.min(w/660,h/420);g.save();const pw=Math.round(72*u),ph=Math.round(90*u),px=Math.round(10*u),py=px;g.fillStyle='#17201c';g.fillRect(px-3,py-3,pw+6,ph+6);g.fillStyle='#e0b565';g.fillRect(px-2,py-2,pw+4,ph+4);
 g.fillStyle='#2a2119';g.fillRect(px,py,pw,ph);if(e.portrait?.width){g.imageSmoothingEnabled=false;g.drawImage(e.portrait,0,0,e.portrait.width,e.portrait.height,px-Math.round(pw*.1),py+Math.round((ph-pw*1.2)/2),Math.round(pw*1.2),Math.round(pw*1.2));}
 g.textAlign='left';g.textBaseline='top';g.font=`bold ${Math.round(25*u)}px 'Courier Prime',monospace`;const name=String(e.beast.name).toUpperCase();g.fillStyle='#17201c';g.fillText(name,px+pw+12*u+2,py+2);g.fillStyle='#efe0b3';g.fillText(name,px+pw+12*u,py);
 for(const [txt,yy,sz,col] of [[e.line1,31,15,'#e0b565'],[e.line2,52,13,'#c5bba8']]){if(!txt)continue;let zz=Math.round(sz*u);do{g.font=`${zz}px 'Courier Prime',monospace`;}while(g.measureText(txt).width>w-pw-34*u&&--zz>8);g.fillStyle='#17201c';g.fillText(txt,px+pw+12*u+1,py+yy*u+1);g.fillStyle=col;g.fillText(txt,px+pw+12*u,py+yy*u);}
 if(k>=0){const al=cl(k/.18),bh=Math.round(66*u),by=h-bh;g.globalAlpha=al*.86;g.fillStyle='#0d0a08';g.fillRect(0,by,w,bh);g.globalAlpha=al;g.fillStyle='#a3231d';g.fillRect(0,by,w,Math.max(2,Math.round(3*u)));g.textAlign='center';
  const fit=(txt,p2,bold)=>{let zz=Math.round(p2*u);do{g.font=`${bold?'bold ':''}${zz}px 'Courier Prime',monospace`;}while(g.measureText(txt).width>w-40*u&&--zz>8);};
  const big=e.title.toUpperCase();fit(big,32,true);g.fillStyle='#17201c';g.fillText(big,w/2+2,by+8*u+2);g.fillStyle='#f29b83';g.fillText(big,w/2,by+8*u);
  const l3=e.line3+(e.preview?'':'   ·   tap to skip');fit(l3,16);g.fillStyle='#efe0b3';g.fillText(l3,w/2,by+43*u);}
 g.restore();}
const VIG=new Map();
function vign(v,red){const key=v.toFixed(2)+(red?'r':'');let c=VIG.get(key);if(c)return c;c=document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d'),G=g.createRadialGradient(FW/2,FH/2,Math.min(FW,FH)*.32,FW/2,FH/2,Math.max(FW,FH)*.7);
 G.addColorStop(0,red?'rgba(120,0,0,0)':'rgba(0,0,0,0)');G.addColorStop(1,red?`rgba(130,6,4,${v})`:`rgba(0,0,0,${v})`);g.fillStyle=G;g.fillRect(0,0,FW,FH);if(VIG.size>16)VIG.clear();VIG.set(key,c);return c;}
function blit(cv,e,zoom){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,s=Math.max(W/FW,H/FH)*zoom,x0=Math.round(W/2-FW*s/2),y0=Math.round(H/2-FH*s/2),shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));return ctx;}

// ---------------------------------------------------------------- Zeichnen: Mensch verletzt Stier
// Lage des Stiers: Wundpunkt liegt bei P0; k Vergrößerung des Zeichners
// Kamera je Aufnahme fest (einmal aus dem Stand ausgemessen): der Wundpunkt liegt dort bei P0; danach bewegt sich nur der Stier (Ruck, Ansturm, Zusammensinken).
// Wundpunkt im System des Zeichners: Arena-Anker mit Versatz u, v; Nackenstich oben auf dem Buckel; Speer an der Vorderseite (Stelle, an der die Spitze zuerst trifft).
function local(e,Rg){if(e.how==='nape')return [lerp(Rg.nbx,Rg.sx,.45),Rg.sy+e.napeD];if(e.how==='brace')return [Rg.hcx+e.brX,Rg.hcy+e.brY];
 const [ax,ay]=K.anchor(Rg,e.w0.part);return [ax+e.w0.u,Math.min(ay+e.w0.v,-1.25)];}
function measure(e,k,u){const A=e.A,Rg=C.rig(A,0),c=document.createElement('canvas');c.width=520;c.height=360;const q=c.getContext('2d',SOFT),x0=200,y0=330;
 try{C.draw(q,A,x0,y0,k,1,{time:0,noShadow:true,px:1/k});}catch{}const d=q.getImageData(0,0,520,360).data,op=(x,y)=>x>=0&&y>=0&&x<520&&y<360&&d[(y*520+x)*4+3]>100;
 if(e.how==='nape'){const X=Math.round(x0+lerp(Rg.nbx,Rg.sx,.45)*u);let yy=360;for(let y=0;y<360;y++)if(op(X,y)){yy=y;break;}e.napeD=(yy+1.5-y0)/u-Rg.sy;}
 if(e.how==='brace'){// Zeile etwas unter der Kopfmitte: vorderster Bildpunkt (Stirn bzw. Kehle bei gesenktem Kopf), 1,5 Einheiten tief im Fell
  const Y=Math.round(y0+(Rg.hcy+3)*u);let xx=x0;for(let x=519;x>=0;x--)if(op(x,Y)){xx=x;break;}e.brX=(xx-x0)/u-Rg.hcx-1.5;e.brY=3;}}
function camOf(e){if(e.cam)return e.cam;const k=e.pxcm*C.CM,u=k*e.sz;if(e.how)measure(e,k,u);const Rg=C.rig(e.A,0),[lx,ly]=local(e,Rg);
 const P0=e.how==='brace'?{x:84,y:50}:e.how==='nape'?{x:76,y:40}:{x:e.face>0?64:72,y:e.w0.part==='kopf'||e.w0.part==='hals'?46:50};
 return e.cam={k,u,bx:P0.x-e.face*lx*u,by:P0.y-ly*u};}
function paintBull(e,S,L){const q=gBull.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 const x=Math.round(L.bx-S.J+S.run),y=Math.round(L.by);let Rg=null;
 q.save();try{Rg=C.draw(q,e.A,x,y,L.k,e.face,{time:e.t,noShadow:true,px:1/L.k});}finally{q.restore();}
 torch(q);rimFast(gBull,.8);return {Rg:Rg||C.rig(e.A,e.t),x,y};}
// Wunde in der Ebene (nur wo der Stier ist): Schnitt, Loch, Beule
function woundArt(o,e,P,S){const a=S.a;if(a<0)return;const col=e.col,p=e.pxcm,cls=e.cls;
 const dot=(x,y,c,w=1,h=1)=>R(o,x,y,w,h,c),dark=hex(col?.dark)||'#1d140e',base=hex(col?.base)||'#3a2a20';
 const fas='#e9d2c4',fas2='#cf9f92',meat='#a3261b',deep='#5d140f',core='#2c0907';
 if(cls==='blunt'||cls==='fist'){// die Haut zuckt in einem Ring, Beule schwillt, beim schweren Schlag platzt die Haut
  const r=a*80*p*(cls==='fist'?.6:1),al=1-cl(a/.4);if(al>0){const c1=mixC(base,'#ffffff',.3*al),c2=mixC(base,'#000000',.4*al);for(let i=0;i<48;i++){const an=i/48*TAU;dot(P.x+Math.cos(an)*r,P.y+Math.sin(an)*r*.7,c1);dot(P.x+Math.cos(an)*(r-2),P.y+Math.sin(an)*(r-2)*.7,c2);}}
  const n=Math.round((cls==='fist'?3:4+e.dmg)*p*.8*ease(a/.5)),hi=mixC(base,'#ffffff',.22);for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){if(x*x+y*y*1.6>n*n)continue;if(y<-n*.3&&x<0&&hsh(e.seed+x*7+y*13)<.5)dot(P.x+x,P.y+y,hi);}
  if(e.heavy&&cls==='blunt'){for(let i=-2;i<=2;i++){dot(P.x+i,P.y+(i&1),deep);dot(P.x+i,P.y+1+(i&1),meat);}}}
 else if(e.gash){const G=e.gash,op=cl(a/.22)*(cls==='axe'||cls==='halberd'||cls==='throwaxe'?1.5:1);
  // ausgefranst: Mittellinie wellt sich, Ränder ungleich (das Gewicht zieht die untere Lippe), Unterhaut als heller Saum, darunter Muskel
  for(let j=0;j<=G.len;j++){const q=j/G.len,sd=e.seed+j*3.7,wig=(hsh(sd)-.5)*1.1+Math.sin(q*5+e.seed)*.5,cx=P.x+G.tx*(j-G.len/2)-G.ty*wig,cy=P.y+G.ty*(j-G.len/2)+G.tx*wig,
    hw=(Math.pow(Math.sin(q*Math.PI),.7)*G.w*(.6+.8*hsh(sd+1))+.3)*op,up=hw*(1.1+.3*hsh(sd+2)),dn=hw*(.75+.3*hsh(sd+3));
   for(let s=-Math.ceil(up)-1;s<=Math.ceil(dn)+1;s++){const x=cx-G.ty*s,y=cy+G.tx*s,f=s<0?-s/(up+.01):s/(dn+.01);
    dot(x,y,f>1.12?(hsh(sd+s*5)<.5?dark:mixC(dark,'#000000',.3)):f>.82?(hsh(sd+s*1.3)<.55?fas:fas2):f>.5?meat:f>.22?deep:hw>1.4?core:deep);}}}
 else{// Löcher (Dolch, Speer, Dreizack, Pfeil, Bolzen, Wurfspeer, Nackenstich)
  const holes=cls==='trident'?[-1,0,1]:[0],gap=6*p,rr=cls==='spear'||cls==='javelin'?2.2*p:cls==='trident'?1.3*p:cls==='dagger'?1.6*p*(a>.25?1.35:1):e.how==='nape'?1.5*p:1.1*p,nx=-Math.sin(e.dirIn||0),ny=Math.cos(e.dirIn||0);
  for(const h of holes){const hx=P.x+nx*gap*h,hy=P.y+ny*gap*h;for(let y=-Math.ceil(rr)-1;y<=Math.ceil(rr)+1;y++)for(let x=-Math.ceil(rr)-1;x<=Math.ceil(rr)+1;x++){const d=Math.hypot(x,y*1.2)/rr;if(d>1.35)continue;dot(hx+x,hy+y,d>1.05?dark:d>.8?fas2:d>.55?meat:d>.3?deep:core);}}}
 // Blutbahnen im kurzen Haar: gerade, mit Glanzpunkt, unten ein Tropfen
 for(const d of e.drips){if(d.l<1)continue;const x=P.x+d.dx,y0=P.y+d.dy;for(let j=0;j<d.l;j++){dot(x,y0+j,j>d.l-3?'#6e120c':j<3?meat:(j+d.dx)%7===0?'#c4382b':'#8d1c13',d.w);}if(d.l>4)dot(x,y0+d.l,'#5d1410',d.w+1,2);}}
// Hand und Arm des Gladiators (im Maßstab), Faust
function armArt(o,e,hx,hy,ang,len=38){const p=e.pxcm,A=e.arm,sk=hex(A.skin)||'#c99a72',sd=hex(A.shade)||mixC(sk,'#000000',.25),L=len*p,w=Math.max(3,7*p),ex=hx+Math.cos(ang)*L,ey=hy+Math.sin(ang)*L,n=Math.ceil(L);
 for(let i=0;i<=n;i++){const q=i/n,x=hx+(ex-hx)*q,y=hy+(ey-hy)*q,ww=w*(.85+.25*q),cuff=A.cuff&&q>.15&&q<.6;for(let s=-ww/2;s<=ww/2;s++){const X=x-Math.sin(ang)*s,Y=y+Math.cos(ang)*s;R(o,X,Y,1,1,cuff?(s<-ww/4?mixC(hex(A.cuff)||'#7b5a38','#ffffff',.18):hex(A.cuff)||'#7b5a38'):s>ww/4?sd:sk);}}
 const f=Math.max(3,Math.round(8*p*.75));R(o,hx-f/2,hy-f/2,f,f,sk);R(o,hx-f/2,hy+f/4,f,Math.max(1,f/4),sd);R(o,hx-f/2,hy-f/2,Math.max(1,f/5),f,mixC(sk,'#000000',.2));}
// Echte Waffe: Griff bei (gx,gy), zeigt in Richtung phi, Länge Lpx (Pixelbild des Spiels in Länge und Breite getrennt auf echte Maße gebracht)
const WIDE={sword:13,dagger:9,spear:6,trident:13,axe:24,halberd:30,blunt:15,javelin:5,throwaxe:17};
function weapon(o,e,gx,gy,phi,Lpx,bloody){const it=e.wItem;if(it){const spr=M.weaponArt.sprite(it,Math.max(it.blood||0,bloody?.7:0),0),cv=spr.canvas,len=Math.max(8,cv.width-spr.ox),sl=Lpx/len,sc=Math.min(sl,(WIDE[e.cls]||12)*e.pxcm/Math.max(4,cv.height));
  o.save();o.translate(Math.round(gx),Math.round(gy));o.rotate(phi);o.scale(sl,sc);o.drawImage(cv,-spr.ox,-spr.oy);o.restore();return;}
 const cls=e.cls,st='#c9ced2',ed='#f2f4f2',wood='#6d4a2c',cs=Math.cos(phi),sn=Math.sin(phi),pt=(l,s)=>[gx+cs*l-sn*s,gy+sn*l+cs*s];
 const line=(l0,l1,w,c)=>{for(let l=l0;l<=l1;l+=.7){for(let s=-w/2;s<w/2;s++){const [x,y]=pt(l,s);R(o,x,y,1,1,c);}}};
 if(cls==='sword'){line(0,Lpx*.18,2,'#6b4a2a');line(Lpx*.18,Lpx*.21,5,'#b08a4a');line(Lpx*.21,Lpx,3,st);line(Lpx*.21,Lpx,1,ed);if(bloody)line(Lpx*.6,Lpx,3,'#9b2a1f');}
 else if(cls==='dagger'){line(0,Lpx*.35,3,'#5a3b22');line(Lpx*.35,Lpx*.4,5,'#b08a4a');line(Lpx*.4,Lpx,2,st);if(bloody)line(Lpx*.6,Lpx,2,'#9b2a1f');}
 else if(cls==='axe'||cls==='halberd'||cls==='throwaxe'){line(0,Lpx,2,wood);line(Lpx*.86,Lpx,6,st);const [x,y]=pt(Lpx*.93,0);R(o,x-1,y-1,3,3,bloody?'#9b2a1f':ed);}
 else if(cls==='blunt'){line(0,Lpx*.8,3,wood);line(Lpx*.8,Lpx,8,'#5b4a3a');}
 else{line(0,Lpx*.92,2,wood);line(Lpx*.92,Lpx,4,st);}}
function arrowArt(o,e,tx,ty,phi,Lpx,vib){const cs=Math.cos(phi),sn=Math.sin(phi),bolt=e.cls==='bolt';
 for(let l=0;l<Lpx;l+=.7){const s=Math.sin(l/Lpx*Math.PI)*vib,x=tx-cs*l-sn*s,y=ty-sn*l+cs*s;R(o,x,y,1,1,l<3?'#7d8388':bolt?'#5a3b22':'#8a6440');if(l>Lpx-6*e.pxcm){R(o,x-sn*1.5,y+cs*1.5,1,1,bolt?'#3a2a1f':'#d8d2c0');R(o,x+sn*1.5,y-cs*1.5,1,1,bolt?'#3a2a1f':'#d8d2c0');}}}
// Bildpunkte der Waffe im Stier wegnehmen: alles jenseits der Eintrittsstelle (in Stoßrichtung), soweit der Stier dort ist
function bury(wc,P,dx,dy,depth){if(depth<=0)return;const q=wc.getContext('2d',SOFT),nx=-dy,ny=dx,F=400;q.save();q.beginPath();
 q.moveTo(P.x-dx*.5+nx*F,P.y-dy*.5+ny*F);q.lineTo(P.x-dx*.5-nx*F,P.y-dy*.5-ny*F);q.lineTo(P.x+dx*F-nx*F,P.y+dy*F-ny*F);q.lineTo(P.x+dx*F+nx*F,P.y+dy*F+ny*F);q.closePath();q.clip();
 q.globalCompositeOperation='destination-out';q.drawImage(gBull,0,0);q.restore();}
// Gebogener Speer (eingestemmt): Ende im Sand links unten, Spitze in der Wunde; Biegung quer zum Schaft (nach oben), bricht bei 40 % der Länge
function bentSpear(o,e,P,S,butt){const p=e.pxcm,tri=e.cls==='trident',wood='#6d4a2c',wood2='#8a6440',st='#c9ced2',dx=P.x-butt.x,dy=P.y-butt.y,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=uy,ny=-ux,bend=S.bend*L*.16;
 const at=q=>{const b=Math.sin(q*Math.PI)*bend;return [butt.x+dx*q+nx*b,butt.y+dy*q+ny*b];};
 const tipCm=tri?28:22,tq=1-tipCm*p/L,broke=S.snap,depth=e.depth||8*p;
 if(!broke){for(let i=0;i<=L;i+=.6){const q=i/L;if(q>tq+depth/L*.0)break;const [x,y]=at(q);R(o,x,y,2,2,q<.08?'#4a3220':i%5<2?wood2:wood);}
  for(let i=0;i<tipCm*p;i+=.6){const q=tq+i/L;const [x,y]=at(q);R(o,x,y,2,2,i>tipCm*p*.6&&S.a>0?'#9b2a1f':st);if(tri){R(o,x+nx*3,y+ny*3,1,1,st);R(o,x-nx*3,y-ny*3,1,1,st);}}
  e.snapAt={x:at(.6)[0],y:at(.6)[1]};}
 else{// Stumpf mit Spitze bleibt im Stier (geht mit ihm), das lose Ende liegt bzw. wirbelt
  const sx=P.x-ux*26*p,sy=P.y-uy*26*p;for(let i=0;i<26*p;i+=.6){const x=sx+ux*i,y=sy+uy*i;R(o,x,y,2,2,i<2?'#e3cfa2':wood);}
  const q=e.piece;if(q){const Lp=L*.55,cs=Math.cos(q.r),sn=Math.sin(q.r);for(let i=-Lp/2;i<Lp/2;i+=.6)R(o,q.x+cs*i,q.y+sn*i,2,2,Math.abs(i-Lp/2)<2?'#e3cfa2':wood);}}
 return {x:butt.x,y:butt.y,at};}
// Waffe nach Art: liefert {dx,dy,depth} für bury
function weaponPass(w,e,P,S){const a=S.a,t=e.t,cls=e.cls,p=e.pxcm,Lw=CLS[cls].cm*p,bl=a>0,IMP=e.imp;let res=null;
 const sw=(phiW,from,over,rh)=>{const phi=a<0?phiW-from*(1-ease(t/IMP)):phiW+over*ease(a/.18),D=rh+Lw,px=P.x-Math.cos(phiW)*D,py=P.y-Math.sin(phiW)*D,hx=px+Math.cos(phi)*rh,hy=py+Math.sin(phi)*rh;
  if(a<.45){weapon(w,e,hx,hy,phi,Lw,bl);armArt(w,e,hx,hy,phi+Math.PI);}if(a>-.06&&a<.12){w.globalAlpha=.35;w.strokeStyle='#fff';w.lineWidth=1;w.beginPath();w.arc(px,py,D,phi-.5,phi);w.stroke();w.globalAlpha=1;}};
 if(e.how==='nape'){// steil von oben rechts zwischen die Schulterblätter, bis ans Heft; tödlich bleibt das Heft stecken und zittert, sonst zieht er die Klinge heraus
  // Ausholen: die Klinge steht hoch über dem Buckel (gezielt, ruhig), im letzten Drittel der Stoß steil nach unten
  const phi0=2.05;e.dirIn=phi0;const dx=Math.cos(phi0),dy=Math.sin(phi0),deep=Lw*.7,out=!e.kill&&a>.9?ease((a-.9)/.3):0,th=ease(cl((t-IMP*.62)/(IMP*.38))),aim=ease(cl(t/(IMP*.5)));
  const dep=a<0?-(14+22*aim)*p*(1-th)-2*p:deep*(1-out)-out*36*p,vib=e.kill&&a>.15?Math.sin(a*48)*Math.exp(-(a-.15)*2.2)*.05:0,phi=phi0+vib+(a<0?-.18*(1-th):0),
   tx=P.x+Math.cos(phi)*dep,ty=P.y+Math.sin(phi)*dep,gx=tx-Math.cos(phi)*Lw,gy=ty-Math.sin(phi)*Lw;
  if(a<1.4||e.kill){weapon(w,e,gx,gy,phi,Lw,bl&&(e.kill||a>.9));if(!e.kill||a<.35){armArt(w,e,gx+Math.cos(phi)*3*p,gy+Math.sin(phi)*3*p,phi+Math.PI-.15,44);}}
  return {dx,dy,depth:dep};}
 if(e.how==='brace'){// Ende im Sand links unten, die Hände halten den Schaft; der Speer biegt sich, bricht oder federt zurück und reißt heraus
  // vor dem Treffer steht der Speer fest (die Spitze zeigt auf die Stelle, an der der Stier ankommt), danach geht die Spitze mit dem Stier
  e.dirIn=Math.PI*.98;const T0=a<0?{x:P.x-S.run,y:P.y}:P,butt={x:(e.buttX??=T0.x-150*p),y:(e.floor||FH)+2},out=!e.brk&&a>.55?ease((a-.55)/.2):0,push=!e.brk&&a>.75?ease((a-.75)/.35)*190:0;
  const P2={x:T0.x-out*10*p-push,y:T0.y+out*2+push*.35},b2={x:butt.x-push,y:butt.y+push*.2};e.depth=(a<0?0:8*p*(1-out));
  const sp=bentSpear(w,e,P2,S,b2);if(!S.snap){for(const q of [.24,.42]){const [x,y]=sp.at(q);armArt(w,e,x,y,Math.PI*.88,42);}}
  return null;}
 if(cls==='sword'){e.dirIn=2.25;sw(2.25,1.25,.9,26*p);}
 else if(cls==='blunt'){e.dirIn=2.0;const phiW=2.0,D=24*p+Lw,px=P.x-Math.cos(phiW)*D,py=P.y-Math.sin(phiW)*D,phi=a<0?phiW-1.2*(1-ease(t/IMP)):phiW-.45*ease(a/.25)+.2*ease((a-.25)/.4),hx=px+Math.cos(phi)*24*p,hy=py+Math.sin(phi)*24*p;
  if(a<1){weapon(w,e,hx,hy,phi,Lw,false);armArt(w,e,hx,hy,phi+Math.PI);}}
 else if(cls==='axe'||cls==='halberd'){e.dirIn=1.7;const phiW=1.7,rh=(cls==='halberd'?60:20)*p,D=rh+Lw,px=P.x-Math.cos(phiW)*D,py=P.y-Math.sin(phiW)*D,stuck=a>=0&&a<.5,
   phi=a<0?phiW-1.5*(1-ease(t/IMP)):stuck?phiW+.04+.03*Math.sin(a*40)*(1-a*2):phiW-.9*ease((a-.5)/.3),hx=px+Math.cos(phi)*rh,hy=py+Math.sin(phi)*rh;
  if(a<1){weapon(w,e,hx,hy,phi,Lw,bl);armArt(w,e,hx,hy,phi+Math.PI);if(cls==='halberd')armArt(w,e,hx-Math.cos(phi)*30*p,hy-Math.sin(phi)*30*p,phi+Math.PI*.9);}
  if(stuck)res={dx:Math.cos(phi),dy:Math.sin(phi),depth:1};}
 else if(cls==='dagger'||cls==='spear'||cls==='trident'){const dirA=cls==='dagger'?2.8:3.02;e.dirIn=dirA;const dx=Math.cos(dirA),dy=Math.sin(dirA),deep=(cls==='dagger'?11:cls==='trident'?13:16)*p,
   outAt=cls==='dagger'?.75:.7,out=a>outAt?ease((a-outAt)/.3):0,dep=a<0?-38*p*(1-ease(t/IMP))*1.2:deep*(1-out)-out*30*p,tw=cls==='dagger'&&a>0&&a<outAt?Math.sin(a*22)*.22:0,phi=dirA+tw,
   tx=P.x+Math.cos(phi)*dep,ty=P.y+Math.sin(phi)*dep,gx=tx-Math.cos(phi)*Lw,gy=ty-Math.sin(phi)*Lw;
  if(a<1.3){weapon(w,e,gx,gy,phi,Lw,bl&&a>outAt);const hx=cls==='dagger'?gx+Math.cos(phi)*3*p:tx-Math.cos(phi)*(Lw*.42),hy=cls==='dagger'?gy+Math.sin(phi)*3*p:ty-Math.sin(phi)*(Lw*.42);armArt(w,e,hx,hy,phi+Math.PI+.35);if(cls!=='dagger')armArt(w,e,tx-Math.cos(phi)*Lw*.68,ty-Math.sin(phi)*Lw*.68,phi+Math.PI-.3);}
  res={dx,dy,depth:dep};}
 else if(cls==='fist'){e.dirIn=3.0;const dx=Math.cos(3.0),dy=Math.sin(3.0),reach=a<0?-50*p*(1-ease(t/IMP)):-6*p*ease(a/.3),hx=P.x+dx*(reach-2*p),hy=P.y+dy*(reach-2*p);if(a<1)armArt(w,e,hx,hy,3.0+Math.PI);}
 else{const dirA=cls==='javelin'?2.95:cls==='throwaxe'?2.9:3.06;e.dirIn=dirA;const dx=Math.cos(dirA),dy=Math.sin(dirA),deep=(cls==='bolt'?9:cls==='javelin'?12:cls==='throwaxe'?4:7)*p,
   dep=a<0?-180*(1-ease(t/IMP*.9+.1)):deep,vib=a>0?Math.sin(a*55)*Math.exp(-a*3.5)*2.2:0,phi=dirA+(a>0?vib*.02:0),tx=P.x+Math.cos(phi)*dep,ty=P.y+Math.sin(phi)*dep,Lp=CLS[cls].cm*p;
  if(cls==='arrow'||cls==='bolt')arrowArt(w,e,tx,ty,phi,Lp,vib);
  else if(cls==='throwaxe'){const spin=a<0?(t/IMP)*Math.PI*4:0,ph=phi-Math.PI/2+spin;weapon(w,e,tx-Math.cos(ph)*Lp,ty-Math.sin(ph)*Lp,ph,Lp,bl);}
  else weapon(w,e,tx-Math.cos(phi)*Lp,ty-Math.sin(phi)*Lp,phi,Lp,bl);
  res={dx,dy,depth:dep};}
 return res;}
function paintHurt(cv,e){const S=hstate(e);gOver=cvs(gOver,FW,FH);gBull=cvs(gBull,FW,FH);gWpn=cvs(gWpn,FW,FH);gWnd=cvs(gWnd,FW,FH);
 const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;const A=e.A,L0=camOf(e);
 // tödlich: die Kamera geht beim Zusammensinken mit nach unten, bis der Boden im Bild ist (über dem Balken der Einblendung)
 const pan=e.kill?ease((S.a-.9)/1.7)*Math.max(0,L0.by-78):0,L={...L0,by:L0.by-pan},floor=Math.round(L.by);e.floor=Math.min(FH,floor+1);
 o.drawImage(backdrop(e,floor),0,0);for(const st of e.stains)if(st.y>=floor-1)R(o,st.x,st.y,st.w,1,'#5d1a12');
 if(floor<FH){o.fillStyle='rgba(0,0,0,.35)';o.fillRect(Math.round(L.bx+S.run-36*L.u),floor-1,Math.round(72*L.u),2);}
 const B=paintBull(e,S,L),[wx,wy]=local(e,B.Rg),P={x:Math.round(B.x+e.face*wx*L.u),y:Math.round(B.y+wy*L.u)};e.P=P;
 {const [mx,my]=headPt(B.Rg,A.SH,13.6,-1.4);e.mz={x:B.x+e.face*mx*L.u,y:B.y+my*L.u};}
 const q=gBull.getContext('2d',SOFT);oldWounds(q,e,B.Rg,B.x,B.y,L.u,e.face);
 if(e.gash===undefined){const cls=e.cls,p=e.pxcm,ang=cls==='sword'?2.25+Math.PI/2:cls==='axe'||cls==='halberd'||cls==='throwaxe'?1.7+Math.PI/2-.25:null;
  e.gash=ang==null||e.how?null:{tx:Math.cos(ang),ty:Math.sin(ang),len:Math.round((cls==='sword'?14+e.dmg*3:12+e.dmg*2)*p*1.4),w:(cls==='sword'?1.3:1.8)*p*1.4*(e.heavy?1.2:1)};}
 o.drawImage(gBull,0,0);
 // Wunde auf eigener Ebene, nur wo der Stier ist
 const wn=gWnd.getContext('2d',SOFT);wn.setTransform(1,0,0,1,0,0);wn.globalCompositeOperation='source-over';wn.clearRect(0,0,FW,FH);woundArt(wn,e,P,S);
 wn.globalCompositeOperation='destination-in';wn.drawImage(gBull,0,0);wn.globalCompositeOperation='source-over';o.drawImage(gWnd,0,0);
 // Waffe (eigene Ebene, der Teil im Stier wird weggenommen), Teilchen
 const w=gWpn.getContext('2d',SOFT);w.setTransform(1,0,0,1,0,0);w.clearRect(0,0,FW,FH);w.imageSmoothingEnabled=false;
 const res=weaponPass(w,e,P,S);if(res&&res.depth>0)bury(gWpn,P,res.dx,res.dy,res.depth);o.drawImage(gWpn,0,0);
 for(const p of e.parts)R(o,p.x,p.y,p.s,p.s,p.c||(p.s>1?'#7d150e':'#b8352a'));
 if(S.a>0&&e.cls!=='fist')o.drawImage(vign(e.kill?.3:.18,true),0,0);
 const ctx=blit(cv,e,1+.05*ease(e.t/3));finish(ctx,cv.width,cv.height,e,S.a);}

// ---------------------------------------------------------------- Tod des Stiers (kind 'bullDeath')
const whoOf=a=>!a?'none':a.stier?'bull':a.bear?'bear':a.katze||a.cat||a.lion||a.rex?'cat':a.dog?'dog':'man';
const DTITLE={man:['The bull is dead','Bull down for good'],dog:['Pulled down','The pack wins'],bear:['The old pairing','Bear over bull'],cat:['The cat feeds','Claws over horns'],bull:['Two bulls, one left','Head to head, then one head'],none:['Bled out','Bled dry']};
const DQUIP={man:['It took everything he had. The bull had more, just not enough.',"The crowd cheers. The bull's opinion is no longer requested."],
 dog:['A dozen small bites make one large dinner.','The dogs are very proud. Nobody will ask them to carry it.'],
 bear:['The Romans loved this pairing. The bull never got a vote.','Bear and bull, the oldest show in town. The bull always plays the second act.'],
 cat:['A big cat brings a big appetite. The bull was the menu.','Horns are a good argument. Claws are a better one, today.'],
 bull:['Two bulls walked in. One walks out, the other goes to the butcher.','Family matters, settled with the forehead.'],
 none:['No single blow did it. All of them did.','It walked on its own blood until there was not enough left to walk on.']};
const KNAME={dog:'the dogs',cat:'the cat',bear:'the bear',bull:'the other bull',man:''};
T.bullDeathText=function(o){const b=o.bull||o.victim,who=o.who||whoOf(o.attacker),D0=b?.stier||{},sd=Math.abs((D0.seed||0)|0)+(o.attacker?.g?.name?.length||0),name=b?.g?.name||D0.name||'The bull';
 const kn=o.attacker?.g?.name||KNAME[who]||'';return {who,title:DTITLE[who][sd%2],line1:name+' dies'+(kn?'. Killed by '+kn:' in the sand')+':',line2:o.cause||b?.g?.cause||'',line3:DQUIP[who][(sd>>1)%2]};};
T.BULL_DEATH_KINDS=Object.keys(DTITLE);
// Maßstab einmal ausmessen: Stier stehend zeichnen und die Umrisse lesen (nur beim Aufbau, nie je Bild)
function fitOf(b,A){const W=560,H=320,k0=.5*C.CM,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',SOFT);g.imageSmoothingEnabled=false;
 C.draw(g,A,W/2,H-30,k0,1,{time:0,noShadow:true,px:1/k0});const d=g.getImageData(0,0,W,H).data;let x0=W,x1=0,y0=H;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;}
 const w=Math.max(10,x1-x0),h=Math.max(10,H-30-y0),f=cl(Math.min(124/w,52/h),.2,4);return {k:k0*f,cx:((x0+x1)/2-W/2)*f,f,w:w*f,h:h*f};}
function deathMake(o){const b=o.bull||o.victim,D0=b.stier||b.D,A=actorOf(b,'stand');A.wounds=(b.wounds||[]).map(w=>({...w}));let F;try{F=fitOf(b,A);}catch{F={k:.5*C.CM,cx:0,f:1,w:110,h:60};}
 const heavy=cl((D0.weight||550)/600,.3,2.5),tb=1.25,tr=tb+.62*(1+.45*heavy)*2+.35,dur=.7+.25*heavy,tl=tr+dur+1.8,TX=T.bullDeathText(o);
 const e={kind:'bullDeath',g:b.g,team:b.team,bullF:b,A,D:D0,col:D0.appearance.colors,face:1,att:o.attacker||null,beast:{name:b.g?.name||D0.name||'The bull'},
  t:0,tb,tr,dur,tl,len:tl+2.4,k:F.k,fit:F,sz:sizeOf(b),bx:Math.round(84-F.cx),by:70,seed:Math.abs((D0.seed||Math.random()*1e5)|0),ev:{},parts:[],stains:[],shake:0,flash:0,pool:0,twitch:0,
  preview:!!o.preview,onEnd:o.onEnd||null,...TX};
 try{e.portrait=portrait(b,actorOf(b,'stand'));}catch{e.portrait=null;}
 return e;}
// Zustand: st Stehen (schwankt), sink Kopf sinkt, roll auf die Seite, br Atmen, glaze Auge stumpf, frz Zeit des Zeichners (steht nach dem Tod still)
function dstate(e){const t=e.t,last=t-e.tl,st=1-ease((t-e.tb)/.4),roll=ease((t-e.tr)/e.dur),glaze=ease((last-.2)/1.0);
 const amp=t<e.tl?.026*(1-.6*ease((t-e.tr-e.dur)/1.6)):0,br=roll*amp*Math.sin((t-e.tr)*Math.PI*2*.7)+(last>-.45&&last<.9?.05*Math.sin(cl((last+.45)/1.35)*Math.PI):0);
 return {st,roll,br,glaze,last,sink:ease(t/1.1)*.7,sway:st*Math.sin(t*3.1)*1.4,frz:Math.min(t,e.tl+.6),tongue:ease((last-.3)/.8)};}
function deathStep(e,dt){e.t+=dt;const t=e.t,A=e.A,mx=e.mz?.x??e.bx+e.fit.w*.45,my=e.mz?.y??e.by-20;
 if(once(e,'groan',.3))try{C.expr(A,'snort',e.t);}catch{}
 if(once(e,'buckle',e.tb)){try{C.setMode(A,'lie',e.t);}catch{}e.shake=.8;}
 if(once(e,'knees',e.tb+.55)){e.shake=2.2;dust(e,mx-8,e.by,8,.6);}
 if(once(e,'chest',e.tr-.35)){e.shake=2.5;dust(e,e.bx,e.by,10,.6);}
 if(once(e,'flop',e.tr+e.dur*.8)){e.shake=3;dust(e,e.bx-10,e.by,14,.8);dust(e,e.bx+20,e.by,8,.5);}
 if(once(e,'mist',e.tl+.3)){for(let i=0;i<12;i++)e.parts.push({x:mx,y:my,vx:rnd(6,26),vy:-rnd(2,12),life:rnd(.4,.9),s:1,c:Math.random()<.5?'#8d1c13':'#b8352a',air:1});}
 if(once(e,'twitch',e.tl+1.1))e.twitch=1;
 // Blut aus Maul und Nüstern, im Stehen tropft es, im Liegen läuft es in den Sand
 if(t>.5&&t<e.tl+.8&&Math.random()<dt*(t<e.tb?4:2))e.parts.push({x:mx+rnd(-1,1),y:my,vx:rnd(-3,3),vy:rnd(0,8),life:1.5,s:1,c:'#8d1c13',drop:1});
 e.twitch=Math.max(0,e.twitch-dt*3);e.pool=cl((t-e.tr)/3);e.shake*=Math.exp(-dt*5);
 for(const q of e.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=(q.air?40:q.dust?30:150)*dt;q.vx*=Math.exp(-dt*2);q.life-=dt;if(!q.dust&&q.y>e.by+1){q.y=e.by+1;q.vy=0;q.vx=0;if(q.drop)q.life=0;}}e.parts=e.parts.filter(q=>q.life>0&&q.y<FH);
 return t<e.len;}
function paintDeath(cv,e){const t=e.t,S=dstate(e),A=e.A;gOver=cvs(gOver,FW,FH);gBull=cvs(gBull,FW,FH);
 A.head=S.st>.5?'low':'up';A.hl=S.st>0?S.sink*S.st:0;// der Kopf sinkt im Stehen; im Liegen legt der Zeichner ihn ab
 const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;o.drawImage(backdrop(e,e.by),0,0);
 const q=gBull.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 const bx=Math.round(e.bx+S.sway+(e.twitch>0?Math.sin(t*60)*e.twitch:0)),by=e.by,k=e.k,u=k*e.sz;let Rg=null;
 q.save();try{Rg=C.draw(q,A,bx,by,k,1,{time:S.frz,noShadow:true,px:1/k})||C.rig(A,S.frz);}finally{q.restore();}
 if(Rg)oldWounds(q,e,Rg,bx,by,u,1);
 torch(q,1-.5*S.glaze);rimFast(gBull,.8*(1-.6*S.glaze));
 if(S.glaze>0){q.globalCompositeOperation='source-atop';q.fillStyle=`rgba(8,6,10,${.25*S.glaze})`;q.fillRect(0,0,FW,FH);q.globalCompositeOperation='source-over';}
 // Auf die Seite: Bild der Liegehaltung wird um die Hüfte am Boden gestaucht und geneigt (ganze Rasterkästchen bleiben)
 const px=bx-e.fit.w*.25,sq=1-.24*S.roll+S.br,an=-.07*S.roll,map=(x,y)=>{const dx=x-px,dy=(y-by)*sq,c=Math.cos(an),s=Math.sin(an);return [px+dx*c-dy*s,by+dx*s+dy*c];};
 const M0=Rg?headPt(Rg,A.SH,13.6,-1.4):[e.fit.w*.45/u,-20/u],E0=Rg?headPt(Rg,A.SH,4.7,-3.6):null,mz=map(bx+M0[0]*u,by+M0[1]*u);e.mz={x:mz[0],y:mz[1]};
 // Blutlache unter dem Kopf (wächst), Schatten, dann der Stier
 if(e.pool>0){const cx=Math.round(mz[0]-2),rx=2+e.pool*17*cl(e.fit.w/120,.7,1.2),ry=Math.max(1,rx*.26);for(let y=-Math.ceil(ry);y<=Math.ceil(ry);y++)for(let x=-Math.ceil(rx);x<=Math.ceil(rx);x++){const d=(x*x)/(rx*rx)+(y*y)/(ry*ry);if(d>1||d>.75&&hsh(e.seed+x*5+y*11)<.5)continue;R(o,cx+x,by+1+y,1,1,d<.35?'#4a120d':'#5d1a12');}}
 o.fillStyle='rgba(0,0,0,.35)';o.fillRect(Math.round(e.bx-e.fit.w*.45),by-1,Math.round(e.fit.w*.9),2);
 o.save();o.translate(px,by);o.rotate(an);o.scale(1,sq);o.translate(-px,-by);o.drawImage(gBull,0,0);o.restore();
 // Auge: im Leben ein Glanzpunkt, dann stumpf und grau (bleibt offen); Zunge rutscht nach dem letzten Atemzug heraus
 if(E0){const [ex,ey]=map(bx+E0[0]*u,by+E0[1]*u);e.eye={x:Math.round(ex),y:Math.round(ey)};if(S.glaze<.95)R(o,ex,ey,1,1,`rgba(255,226,170,${.75*(1-S.glaze)})`);if(S.glaze>0){o.globalAlpha=S.glaze;R(o,ex-1,ey,2,1,'#7f8486');R(o,ex,ey-1,1,1,'#9aa0a2');o.globalAlpha=1;}}
 if(S.tongue>0){const n=Math.round(1+S.tongue*3);for(let i=0;i<n;i++)R(o,mz[0]-1+i*.3,mz[1]+1+i,2,1,i<n-1?'#b56a6a':'#8f4f50');}
 R(o,mz[0]-1,mz[1],2,1,'#7d150e');
 for(const p of e.parts)R(o,p.x,p.y,p.s,p.s,p.c);
 o.drawImage(vign(.25+.35*S.glaze),0,0);
 const ctx=blit(cv,e,1+.06*ease(t/e.len));finish(ctx,cv.width,cv.height,e,t-1.2);}

// ---------------------------------------------------------------- Auslösen im Kampf (stier-kampf.js ruft K.hurtShot und K.deathShot)
const human=a=>a&&!a.stier&&!a.katze&&!a.bear&&!a.dog&&!a.rex&&!a.lion;
// Treffer eines Menschen am Stier: Nackenstich, wenn Schwert oder Dolch den Hals treffen, während der Stier den Kopf unten hat (Ansturm, Nachsetzen, Wand, verschnaufen)
K.hurtShot=function(b,a,part,wd,w,proj,wound,kill,extra={}){if(!K.shot||!(wd>0)||!human(a)||T.bullHurtOff)return false;
 const how=extra.how||null,cls=how==='brace'?(w?.id==='trident'?'trident':'spear'):hurtClass(w?.id||'fist',proj);if(!cls)return false;
 const low=(b.fig?.hl||0)>.4||['gore','charge','wall','blown'].includes(b.mode);
 const nape=!how&&part==='hals'&&(cls==='sword'||cls==='dagger')&&(K.forceNape||low||Math.random()<.35);K.forceNape=false;
 return K.shot('bullHurt',b,a,{part,dmg:wd,kill,cls,wItem:w?.item||null,wound,proj,how:nape?'nape':how,brk:!!extra.brk});};
// Tod: nach dem Trefferweg (queueMicrotask); läuft oder wartet schon eine tödliche Nahaufnahme dieses Stiers, zeigt sie das Sterben schon
const killShot=b=>[T.cur,...(T.q||[])].some(x=>x&&x.kill&&x.bullF===b);T.bullKillShot=killShot;
K.deathShot=function(b,a,cause){if(T.bullDeathOff||!K.shot)return;const S=M.s,bt=S?.battle;queueMicrotask(()=>{if(!bt||S.battle!==bt||killShot(b)||!K.shot)return;try{K.shot('bullDeath',b,a||null,{cause:cause||b.g?.cause||'',who:whoOf(a)});}catch{}});};

// ---------------------------------------------------------------- Umleitungen (nur für 'bullHurt' und 'bullDeath')
const OWN={bullHurt:[hurtStep,paintHurt,hurtMake],bullDeath:[deathStep,paintDeath,deathMake]};T.BULL_WUNDE_KINDS=Object.keys(OWN);
const baseMake=T.make;T.make=function(o){const F=OWN[o?.kind];return F?F[2](o):baseMake.apply(this,arguments);};
const baseStepEntry=T.stepEntry;T.stepEntry=function(e,dt){const F=OWN[e?.kind];return F?F[0](e,dt):baseStepEntry.apply(this,arguments);};
const baseStep=T.step;T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur,F=OWN[e?.kind];if(!F)return baseStep.apply(this,arguments);
 if(F[0](e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
const basePaint=T.paint;T.paint=function(cv,e=T.cur){const F=OWN[e?.kind];if(!F)return basePaint.apply(this,arguments);if(!cv)return false;const t0=performance.now();F[1](cv,e);T.ms=(T.ms||0)*.9+(performance.now()-t0)*.1;return true;};
// Für Tests: Wundpunkt, Maul, Zustand
// Bausteine für ST8b (stier-tier-nah.js: Tier gegen Stier, Vorstellung): gleiche Bühne, gleiches Licht, gleiche Einblendung
T.STIER_WUNDE_LIB={backdrop,rimFast,torch,finish,vign,portrait,actorOf,oldWounds,headPt,fitOf,sizeOf,mixC,hsh};
T.bullHurtProbe=e=>({P:e.P?{...e.P}:null,mz:e.mz?{...e.mz}:null,a:e.t-e.imp,how:e.how,napeD:e.napeD});
})();
