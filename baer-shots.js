'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHMEN AM BÄREN: „Mensch verletzt Bär“ (B6a, je Waffenart eine eigene Bewegung) „Tier gegen Bär“ (B6b: Hund, Löwe, Bär beißt Bär), Wunde an der echten Stelle, Vorstellung beim Einzug in die Arena (B6c), Tod des Bären (B6d), Drag beim Beinbiss (B3d2, läuft gleichzeitig mit der Arena).
// =====================================================================================================
// · Hängt sich an TIER_SHOTS (tier-shots.js) als eigene Art kind:'hurt' an (make, step, stepEntry, paint werden nur für diese Art umgeleitet);
//   tier-shots.js selbst bleibt unverändert. Bild 160 × 104 wie dort, ganzzahlig vergrößert, Einblendung im Stil des Spiels, Texte Englisch.
// · Der Bär ist der echte Bär aus dem Bären-Zeichner (BAER.draw, Kopf aus BAER_NAH wie in den Bären-Nahaufnahmen), mit seinem Fell und allen Wunden,
//   die er schon hat. Die neue Wunde sitzt genau dort, wo sie in der Arena sitzt (gleiche Stelle und gleicher Versatz u, v aus b.wounds).
// · Maßstab: Bildpunkte je Zentimeter je Stelle (Kopf näher als Flanke); Waffe, Hand und Arm im selben Maßstab. Die Waffe ist das echte Bild des
//   Spiels (M.weaponArt) mit Güte und Blut, Pfeil, Bolzen und Kiesel sind gezeichnet.
// · Echtes Tier als Maßstab: dickes Fell und bis zu 10 cm Speck. Ein Schnitt teilt zuerst das Fell, dann klafft die Haut, gelbweißes Fett quillt,
//   erst darunter rotes Fleisch; Blut läuft im Fell nach unten und tropft von den Haarspitzen. Ein Stich hinterlässt ein kleines Loch, aus dem es pulsiert.
//   Stumpfe Schläge: das Fell wellt sich in einem Ring, kein Blut, der Bär zuckt. Auf jeden Treffer reagiert er: Ruck weg vom Schlag, Kopf zum
//   Angreifer, Maul auf, Brüllen; beim tödlichen Treffer sackt er zusammen.
// · Bewegungen (Ausholen, Treffer, Nachschwingen): Schwert Hieb im Bogen, Dolch Stich, Drehen, Herausziehen, Speer und Dreizack Stoß und Zurückziehen,
//   Axt und Hellebarde Hieb von oben, bleibt kurz stecken, wird herausgerissen, Keule, Streitkolben und Hammer stumpfer Schlag mit Rückprall, Faust,
//   Pfeil und Bolzen bleiben zitternd stecken, Wurfspeer und Wurfaxt fliegen und bleiben stecken. Das Netz zeigt keine Nahaufnahme (der Bär zerreißt es).
// · dmg in Gewebepunkten des Bären (wie b.wounds: ein Treffer eines Gladiators der Stufe 3 bringt meist 1–3).
// · TIER_SHOTS.play({kind:'hurt', victim:bär, attacker:mensch, part:'kopf'|'hals'|'brust'|'bauch'|'vl'|'hl', cls, wItem, dmg, kill, wound, front}).
//   Solange sie läuft, steht die Kampfzeit (TIER_SHOTS.active, wie bei B5). Nur Darstellung, ändert keinen Kampfwert.
// Notausschalter: ?baerWunde=0 (TIER_SHOTS.hurtOff).
// B6b (29.11.2026): Tier gegen Bär (kind:'fang'), Abschnitt „B6b“ unten; Notausschalter ?baerTierNah=0 (TIER_SHOTS.fangOff).
// B6c (29.11.2026): Vorstellung, wenn der Bär in die Arena kommt (kind:'intro'), Abschnitt „B6c“ unten; Notausschalter ?baerVorstellung=0 (TIER_SHOTS.introOff).
// B6d (29.11.2026): Tod des Bären (kind:'death'), Abschnitt „B6d“ unten; Notausschalter ?baerTod=0 (TIER_SHOTS.deathOff).
// B3d2 (01.12.2026): Nahaufnahme „Drag“ zum Beinbiss (kind:'drag'), läuft gleichzeitig mit der Arena, Abschnitt „B3d2“ unten; Notausschalter ?baerDrag=0 (TIER_SHOTS.dragOff).
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS,B=window.BAER;if(!M||!T||!B)return;
const FW=160,FH=104,IMP=.6;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+Math.random()*(b-a),hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
T.hurtOff=false;try{if(new URLSearchParams(location.search).get('baerWunde')==='0')T.hurtOff=true;}catch{}

// ---------------------------------------------------------------- Waffenarten
// id der Waffe (data.js) → Art der Bewegung. proj: geworfen bzw. geschossen.
T.hurtClass=function(id='',proj){if(/net/.test(id))return null;if(/crossbow/.test(id))return 'bolt';if(/bow/.test(id))return 'arrow';if(/javelin/.test(id))return proj?'javelin':'spear';
 if(/throwaxe/.test(id))return proj?'throwaxe':'axe';if(/dagger/.test(id))return 'dagger';if(/trident/.test(id))return 'trident';if(/halberd/.test(id))return 'halberd';if(/spear/.test(id))return 'spear';
 if(/axe/.test(id))return 'axe';if(/club|mace|hammer|flail/.test(id))return 'blunt';if(/fist/.test(id)||!id)return 'fist';if(proj)return 'arrow';return 'sword';};
// cm: Länge der Waffe, len: Dauer, wound: Wundart (wie b.wounds)
const CLS={sword:{cm:78,len:3.4,wound:'cut'},dagger:{cm:30,len:3.8,wound:'stab'},spear:{cm:210,len:3.6,wound:'stab'},trident:{cm:190,len:3.6,wound:'stab'},
 axe:{cm:72,len:3.7,wound:'cut'},halberd:{cm:200,len:3.7,wound:'cut'},blunt:{cm:70,len:3.2,wound:'blunt'},fist:{cm:0,len:2.9,wound:'blunt'},
 arrow:{cm:78,len:3.4,wound:'stab'},bolt:{cm:38,len:3.4,wound:'stab'},javelin:{cm:150,len:3.5,wound:'stab'},throwaxe:{cm:45,len:3.4,wound:'cut'}};
T.HURT_CLASSES=Object.keys(CLS);
const PART_EN={kopf:'head',hals:'neck',brust:'chest',bauch:'flank',vl:'foreleg',hl:'hind leg'},PART_HUMAN={kopf:'head',hals:'neck',brust:'chest',bauch:'belly',vl:'rfa',hl:'rt'};
// Bildpunkte je cm je Stelle (Kopf am nächsten), Lage der Wunde im Bild
const ZOOM={kopf:1.55,hals:1.4,brust:1.15,bauch:1.0,vl:1.25,hl:1.1};

// ---------------------------------------------------------------- Texte (Englisch, schwarzer Humor)
const VERB={sword:'cuts',dagger:'stabs',spear:'drives his spear into',trident:'drives his trident into',axe:'brings his axe down on',halberd:'chops his halberd into',blunt:'smashes',fist:'punches',
 arrow:'puts an arrow into',bolt:'puts a bolt into',javelin:'lands a javelin in',throwaxe:'lands a throwing axe in'};
const TITLE={sword:['Cut to the ','Deep gash in the '],dagger:['Stabbed in the ','Stabbed deep in the '],spear:['Speared in the ','Run through the '],trident:['Three prongs in the ','Pinned through the '],
 axe:['Axe in the ','Cleaved '],halberd:['Halberd in the ','Cleaved '],blunt:['Clubbed on the ','Bone cracked in the '],fist:['Punched on the ','Punched on the '],arrow:['Arrow in the ','Arrow deep in the '],
 bolt:['Bolt in the ','Bolt deep in the '],javelin:['Javelin in the ','Javelin deep in the '],throwaxe:['Axe in the ','Axe deep in the ']};
const QUIP={sword:'the fur parts, then the fat. Bears are mostly fat. Mostly.',dagger:'in, a twist, out. The bear takes it personally.',spear:"a hand's breadth deep. The bear now wants the other end.",
 trident:'three holes, one very annoyed bear.',axe:'through fur and fat into meat. The bear counts it as an introduction.',halberd:'a long reach. Not long enough.',
 blunt:'the fur ripples. Four inches of fat take most of it. Most.',fist:'a punch. On a bear. History will be brief about him.',arrow:'it sticks and quivers. The bear now has a handle.',
 bolt:'short, heavy, deep. The bear barely notices. Then notices.',javelin:'it stays in and wobbles. The bear wobbles less.',throwaxe:'it sticks. The bear will return it. Personally.'};
const QUIP_KILL={sword:'one cut too many. The bear lies down to think about it. For good.',dagger:'small blade, right place. The big animal folds.',spear:'the spear goes in, the bear goes down. The crowd checks twice.',
 trident:'three prongs, and the bear stops arguing.',axe:'the axe finds bone. The bear stops.',halberd:'from a safe distance. The bear disagrees, then stops.',blunt:'the skull gives. The bear sits down and does not get up.',
 fist:'a punch kills a bear. Nobody will believe it, least of all the bear.',arrow:'one arrow, the right spot. The bear walks two steps and lies down.',bolt:'the bolt goes deep. The bear goes down.',
 javelin:'it pins the heart. The bear sinks onto it.',throwaxe:'it sticks. So does the bear, to the sand.'};

// ---------------------------------------------------------------- Aufbau
function bearLook(b){const N=window.BAER_NAH,NL=N&&!N.off?N.look(b.bear):null;const D=NL?{...b.bear,appearance:{...b.bear.appearance,colors:NL.col}}:b.bear;return {N,NL,D};}
function armOf(g){const A=g?.appearance||{};let cuff=null;try{const it=(M.armorItems?.(g)||[]).find(i=>i.def==='rightarm');if(it){const lk=M.itemLook?.(it)||{};cuff=it.material==='leather'||it.material==='medium'?(lk.leather||'#7b5a38'):(lk.metal||'#9aa3a8');}}catch{}
 return {skin:A.skin||'#c99a72',shade:A.shade||'#9c7353',cloth:A.cloth||'#7a4b3a',cuff};}
// Kopfbild des Bären für die Einblendung (wie BAER.mini 'head', mit dem Nahkopf und Fell dieses Bären), einmal je Bär
const PORT=new WeakMap();
function portrait(b,A,N,NL){let cv=PORT.get(b);if(cv)return cv;const w=96;cv=document.createElement('canvas');cv.width=w;cv.height=w;const c=cv.getContext('2d'),sz=A.P.sz,R0=B.rig(A,0),k=w/(30*sz);
 c.fillStyle='#2a2119';c.fillRect(0,0,w,w);c.save();c.beginPath();c.rect(0,0,w,w);c.clip();A.over=null;B.draw(c,A,w*.4-R0.hcx*sz*k,w*.55-R0.hcy*sz*k,k,1,{time:0,noShadow:true,headArt:NL?(q,pc,f)=>N.drawHead(q,NL,pc,f,0):null});c.restore();PORT.set(b,cv);return cv;}
const baseMake=T.make;
T.make=function(o){if(o.kind!=='hurt')return baseMake.apply(this,arguments);
 const b=o.victim,h=o.attacker,part=PART_EN[o.part]?o.part:'brust',cls=CLS[o.cls]?o.cls:'sword',C=CLS[cls],{N,NL,D}=bearLook(b),A=B.actor(D,'stand');
 A.SH=b.fig?.SH||B.shapeOf(b.bear);A.facing=1;
 // vorhandene Wunden mitnehmen, die neue erst im Augenblick des Treffers
 const w0=o.wound||{part,u:rnd(-2,2),v:rnd(-2,2),size:cl((o.dmg||2)*1.2,1,6),kind:C.wound,seed:Math.random()*1e4};A.wounds=(b.wounds||[]).filter(w=>w!==o.wound).map(w=>({...w}));
 const front=o.front??!['bauch','hl'].includes(part);
 const e={kind:'hurt',cls,part,limb:PART_HUMAN[part],g:b.g,team:b.team,beast:{name:b.g?.name||'The bear'},bear:b,A,NL,N,col:D.appearance.colors,face:front?1:-1,w0,
  wItem:o.wItem&&M.weaponArt?.supports?.(o.wItem.def)?o.wItem:null,arm:armOf(h?.g),hname:h?.g?.name||'The gladiator',dmg:o.dmg||0,kill:!!o.kill,preview:!!o.preview,onEnd:o.onEnd||null,
  t:0,len:C.len+(o.kill?1.2:0),parts:[],drips:[],stains:[],shake:0,flash:0,ev:{},seed:(Math.random()*1e5)|0,pxcm:ZOOM[part],heavy:(o.dmg||0)>=2.5};
 const T0=TITLE[cls];e.title=o.kill?(cls==='fist'?'Punched to death':'Bear down'):(e.heavy?T0[1]:T0[0])+(T0[1]==='Cleaved '&&e.heavy?'to the bone':PART_EN[part]);
 e.line1=e.hname+' '+VERB[cls]+' '+(cls==='blunt'||cls==='fist'||cls==='sword'||cls==='dagger'?'':'')+e.beast.name+"'s "+PART_EN[part]+':';
 e.line3=o.kill?QUIP_KILL[cls]:QUIP[cls];
 try{e.portrait=portrait(b,A,N,NL);}catch{e.portrait=null;}
 return e;};

// ---------------------------------------------------------------- Ablauf
function blood(e,x,y,n,v,dir,spread=1,col=null,fur=0){for(let i=0;i<n;i++){const an=dir+rnd(-.8,.8)*spread,sp=rnd(.3,1)*v;e.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:rnd(.6,1.8),s:Math.random()<.4?2:1,c:col,fur});}}
const once=(e,k,at)=>e.ev[k]||e.t<at?false:(e.ev[k]=1);
// Zustand: a Zeit seit dem Treffer; jolt Ruck des Bären (Bildpunkte), roar Maul, he Kopf, sink beim tödlichen Treffer
function state(e){const a=e.t-IMP,p=e.pxcm,blunt=e.cls==='blunt'||e.cls==='fist';
 const J=a<0?0:Math.exp(-a*7)*Math.sin(Math.min(a*18,Math.PI*.9))*cl(e.dmg/1.6,.6,2.2)*(blunt?1.6:1)*p*2.2;
 const roar=a<.12?0:cl((a-.12)/.18)*(1-cl((a-1.5)/.4)),fall=e.kill?ease((a-.9)/1.1):0;
 return {a,J,roar,fall,he:.28*roar-.55*fall+(a>0&&a<.4?.08*Math.sin(a*30):0),mouth:.12+.78*roar*(1-fall*.7)+(e.kill?.2*fall:0)};}
function hurtStep(e,dt){e.t+=dt;const a=e.t-IMP,P=e.P||{x:66,y:54},cls=e.cls,p=e.pxcm,dir=e.dirIn??Math.PI;
 if(once(e,'hit',IMP)){e.shake=cls==='fist'?1.5:cls==='blunt'?4:3;e.flash=cls==='blunt'?.35:.2;e.A.wounds.push({...e.w0});
  if(cls==='blunt'||cls==='fist'){blood(e,P.x,P.y,cls==='fist'?6:14,70,dir+Math.PI,1.4,null,1);if(e.heavy&&cls==='blunt')blood(e,P.x,P.y,6,60,dir+Math.PI,1);}
  else{blood(e,P.x,P.y,cls==='arrow'||cls==='bolt'?6:14+e.dmg*4,cls==='sword'||cls==='axe'||cls==='halberd'?110:70,dir+Math.PI*.9,1.2);blood(e,P.x,P.y,6,60,dir+Math.PI,1.6,null,1);}
  addDrips(e,P);}
 if(cls==='dagger'){if(once(e,'tw',IMP+.25)){e.shake=2;blood(e,P.x,P.y,8,50,dir+Math.PI,1.3);}if(once(e,'out',IMP+.75)){e.shake=2;blood(e,P.x,P.y,14,90,dir+Math.PI,.7);addDrips(e,P);}}
 if(cls==='spear'||cls==='trident'){if(once(e,'out',IMP+.7)){e.shake=2;blood(e,P.x,P.y,16,100,dir+Math.PI,.6);addDrips(e,P);}}
 if(cls==='axe'||cls==='halberd'){if(once(e,'out',IMP+.55)){e.shake=3;blood(e,P.x,P.y,20,110,-1.2,1.1);addDrips(e,P);}}
 if(e.kill&&once(e,'down',IMP+1.4)){e.shake=4;}
 // Blut pulsiert aus offenen Wunden (nicht bei stumpfen Schlägen)
 if(a>0&&!(cls==='blunt'&&!e.heavy)&&cls!=='fist'){e.acc=(e.acc||0)+dt;const pump=.5+.5*Math.sin(e.t*8);if(e.acc>.09){e.acc=0;if(pump>.55||Math.random()<.3)blood(e,P.x+rnd(-1,1)*p*2,P.y+rnd(-1,1)*p*2,1,20+30*pump,1.4,1);}}
 for(const d of e.drips){if(a>d.at)d.l=Math.min(d.max,d.l+dt*d.sp);}
 for(let i=e.parts.length-1;i>=0;i--){const q=e.parts[i];q.vy+=(q.fur?60:170)*dt;q.vx*=q.fur?.96:1;q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;
  if(q.life<=0||q.y>FH+4||q.x<-4||q.x>FW+4||(!q.fur&&e.floor&&q.y>=e.floor&&q.vy>0)){if(!q.fur&&q.y<FH&&q.x>0&&q.x<FW&&e.stains.length<200)e.stains.push({x:q.x|0,y:Math.max(q.y|0,e.floor||0),w:q.s+1});e.parts.splice(i,1);}}
 e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);
 return e.t<e.len;}
// Blutspuren im Fell: laufen von der Wunde nach unten (Lage relativ zur Wunde, wandern mit dem Bären)
function addDrips(e,P){const n=e.cls==='arrow'||e.cls==='bolt'?2:e.cls==='blunt'?(e.heavy?1:0):3+Math.min(3,e.dmg/1.2|0),p=e.pxcm,L=e.gash;
 for(let i=0;i<n&&e.drips.length<14;i++){const q=L?(i+.5)/n-.5:0,dx=L?L.tx*L.len*q*.8:rnd(-1.5,1.5)*p,dy=L?L.ty*L.len*q*.8:rnd(0,1)*p;
  e.drips.push({dx:Math.round(dx),dy:Math.round(dy+1),l:0,max:rnd(8,22)*p*(e.heavy?1.3:1),sp:rnd(6,16)*p,at:e.t-IMP+rnd(0,.3),w:Math.random()<.4?2:1});}}

// ---------------------------------------------------------------- Zeichnen
// Die kleinen Ebenen liegen im Hauptspeicher (willReadFrequently): tausende Einzelkästchen je Bild werden dort sofort gemalt; auf der Grafikkarte
// sammelten sie sich im Testbrowser und wurden in einzelnen Bildern über Sekunden abgearbeitet.
const SOFT={willReadFrequently:true};let gOver=null,gBear=null,gWpn=null,gWnd=null;
function cvs(c,w,h){c??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;}
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const mixC=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),Bc=p(b);return '#'+A.map((v,i)=>Math.round(v+(Bc[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const hex=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s)?s:null;
// Lage des Bären: Wundpunkt (Kästchen der Ebene) liegt bei P; k Vergrößerung des Zeichners (Bildpunkte je cm × CM)
function place(e,S){const A=e.A,sz=A.P.sz,k=e.pxcm*B.CM;A.over={he:S.he,ne:0,mouth:S.mouth,lip:1,ear:S.roar>.3?-1:0};A.mouthBlood=0;
 const Rg=B.rig(A,e.t),[ax,ay]=B.anchor(Rg,e.w0.part),wx=ax+e.w0.u,wy=Math.min(ay+e.w0.v,-1.25),P0=e.P0||(e.P0={x:e.face>0?62:70,y:e.w0.part==='kopf'||e.w0.part==='hals'?50:54});
 const bx=P0.x-e.face*wx*sz*k+(-e.face)*0,by=P0.y-wy*sz*k;return {k,sz,bx,by,wx,wy};}
function paintBear(e,S,L){const q=gBear.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 const jx=-S.J,sink=S.fall*10*e.pxcm,tilt=S.fall;let bl=0;const headArt=e.NL?(c,pc,f)=>e.N.drawHead(c,e.NL,pc,f,bl):null;
 q.save();try{B.draw(q,e.A,Math.round(L.bx+jx),Math.round(L.by+sink),L.k,e.face,{time:e.t,noShadow:true,px:1/L.k,headArt});}finally{q.restore();}
 q.globalCompositeOperation='source-atop';q.drawImage(furTex(e),Math.round(L.bx-S.J)-FW,Math.round(L.by+sink)-FH*2);
 if(tilt>0){q.fillStyle=`rgba(0,0,0,${tilt*.35})`;q.fillRect(0,0,FW,FH);}q.globalCompositeOperation='source-over';}
// Fell: der Zeichner malt den Rumpf in großen Flächen; in der Nahaufnahme bekommt er Haarsträhnen (kurze schräge Striche, dunkel und hell, halb
// durchsichtig), fest am Körper (Lage relativ zum Bären). Die Strähnen sind einmal je Nahaufnahme vorgezeichnet und werden je Bild nur auf den Bären
// gelegt (source-atop), ohne Bildpunkte zurückzulesen (das Zurücklesen je Bild löste im Testbrowser lange Speicherbereinigungen aus).
function furTex(e){if(e.fur)return e.fur;const W=FW*2,H=FH*3,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),sd=e.seed%89,im=g.createImageData(W,H),d=im.data;
 for(let y=0;y<H;y++){const ry=y-FH*2;for(let x=0;x<W;x++){const rx=x-FW,n=hsh(((rx*e.face+Math.floor(ry/3))|0)*13.7+Math.floor(ry/3)*7.3+sd),i=(y*W+x)*4;
  if(n>.8)d[i+3]=61;else if(n<.1){d[i]=255;d[i+1]=236;d[i+2]=210;d[i+3]=36;}}}
 g.putImageData(im,0,0);return e.fur=c;}
// Wunde in der Ebene (nur wo der Bär ist): Schnitt, Loch, Prellung; dazu Blutspuren im Fell
function woundArt(o,e,P,S){const a=S.a;if(a<0)return;const col=e.col,p=e.pxcm,cls=e.cls;
 const dot=(x,y,c,w=1,h=1)=>R(o,x,y,w,h,c),dark=hex(col.dark)||'#2a1a10',base=hex(col.base)||'#6b4a2e';
 const fat='#ecd9a8',fat2='#d8b97c',meat='#a3261b',deep='#5d140f',core='#2c0907';
 if(cls==='blunt'||cls==='fist'){// Fell wellt sich in einem Ring, flachgedrückte Stelle, beim schweren Schlag platzt die Haut
  const r=a*90*p*(cls==='fist'?.6:1),al=1-cl(a/.45);if(al>0){const c1=mixC(base,'#ffffff',.25*al),c2=mixC(base,'#000000',.35*al);for(let i=0;i<48;i++){const an=i/48*Math.PI*2;dot(P.x+Math.cos(an)*r,P.y+Math.sin(an)*r*.7,c1);dot(P.x+Math.cos(an)*(r-2),P.y+Math.sin(an)*(r-2)*.7,c2);}}
  const n=Math.round((cls==='fist'?3:5+e.dmg*1.2)*p*.8),bru=e.bru||(e.bru=mixC(base,dark,.45));for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){if(x*x+y*y*1.6>n*n||hsh(e.seed+x*7+y*13)<.45)continue;dot(P.x+x,P.y+y,bru);}
  if(e.heavy&&cls==='blunt'){for(let i=-2;i<=2;i++){dot(P.x+i,P.y+(i&1),deep);dot(P.x+i,P.y+1+(i&1),meat);}}}
 else if(e.gash){const G=e.gash,op=cl(a/.25)*(cls==='axe'||cls==='halberd'||cls==='throwaxe'?1.5:1);
  // ausgefranst: Mittellinie wellt sich, die Ränder sind ungleich (oben weiter offen, das Gewicht zieht die untere Lippe), Fett nur in Flecken
  for(let j=0;j<=G.len;j++){const q=j/G.len,sd=e.seed+j*3.7,wig=(hsh(sd)-.5)*1.2+Math.sin(q*5+e.seed)*.6,cx=P.x+G.tx*(j-G.len/2)-G.ty*wig,cy=P.y+G.ty*(j-G.len/2)+G.tx*wig,
    hw=(Math.pow(Math.sin(q*Math.PI),.7)*G.w*(.6+.8*hsh(sd+1))+.3)*op,up=hw*(1.1+.3*hsh(sd+2)),dn=hw*(.75+.3*hsh(sd+3));
   for(let s=-Math.ceil(up)-1;s<=Math.ceil(dn)+1;s++){const x=cx-G.ty*s,y=cy+G.tx*s,f=s<0?-s/(up+.01):s/(dn+.01);
    dot(x,y,f>1.12?(hsh(sd+s*5)<.5?dark:mixC(dark,'#000000',.3)):f>.78?(hsh(sd+s*1.3)<.45?fat:'#c9483a'):f>.5?meat:f>.22?deep:hw>1.4?core:deep);}}}
 else{// Löcher (Dolch, Speer, Dreizack, Pfeil, Bolzen, Wurfspeer)
  const holes=cls==='trident'?[-1,0,1]:[0],gap=6*p,rr=cls==='spear'||cls==='javelin'?2.2*p:cls==='trident'?1.3*p:cls==='dagger'?1.6*p*(a>.25?1.35:1):1.1*p,nx=-Math.sin(e.dirIn),ny=Math.cos(e.dirIn);
  for(const h of holes){const hx=P.x+nx*gap*h,hy=P.y+ny*gap*h;for(let y=-Math.ceil(rr)-1;y<=Math.ceil(rr)+1;y++)for(let x=-Math.ceil(rr)-1;x<=Math.ceil(rr)+1;x++){const d=Math.hypot(x,y*1.2)/rr;if(d>1.35)continue;dot(hx+x,hy+y,d>1.05?dark:d>.7?meat:d>.4?deep:core);}}}
 // Blutspuren im Fell nach unten, oben dünn, unten ein Tropfen
 for(const d of e.drips){if(d.l<1)continue;const x=P.x+d.dx,y0=P.y+d.dy;for(let j=0;j<d.l;j++){const wob=Math.round(Math.sin((j+d.dx)*.35)*.6);dot(x+wob,y0+j,j>d.l-3?'#7d150e':j<3?meat:'#8d1c13',d.w);}if(d.l>4)dot(x,y0+d.l,'#6b1611',d.w+1,2);}}
// Hand und Arm des Gladiators (im Maßstab), Faust mit oder ohne Waffe
function armArt(o,e,hx,hy,ang){const p=e.pxcm,A=e.arm,sk=hex(A.skin)||'#c99a72',sd=hex(A.shade)||mixC(sk,'#000000',.25),L=38*p,w=Math.max(3,7*p),ex=hx+Math.cos(ang)*L,ey=hy+Math.sin(ang)*L,n=Math.ceil(L);
 for(let i=0;i<=n;i++){const q=i/n,x=hx+(ex-hx)*q,y=hy+(ey-hy)*q,ww=w*(.85+.25*q),cuff=A.cuff&&q>.15&&q<.6;for(let s=-ww/2;s<=ww/2;s++){const X=x-Math.sin(ang)*s,Y=y+Math.cos(ang)*s;R(o,X,Y,1,1,cuff?(s<-ww/4?mixC(hex(A.cuff)||'#7b5a38','#ffffff',.18):hex(A.cuff)||'#7b5a38'):s>ww/4?sd:sk);}}
 const f=Math.max(3,Math.round(8*p*.75));R(o,hx-f/2,hy-f/2,f,f,sk);R(o,hx-f/2,hy+f/4,f,Math.max(1,f/4),sd);R(o,hx-f/2,hy-f/2,Math.max(1,f/5),f,mixC(sk,'#000000',.2));}
// Echte Waffe: Griff bei (gx,gy), zeigt in Richtung phi, Länge Lpx; Bildpunkte jenseits der Eintrittsstelle (im Bären) werden später weggenommen
// Breite der Waffe in cm (Klinge mit Parierstange, Kopf von Axt und Keule): die Pixelbilder des Spiels sind für die kleine Arena dicker gezeichnet,
// darum wird das echte Bild in der Länge und in der Breite getrennt auf echte Maße gebracht.
const WIDE={sword:13,dagger:9,spear:6,trident:13,axe:24,halberd:30,blunt:15,javelin:5,throwaxe:17};
function weapon(o,e,gx,gy,phi,Lpx,bloody){const it=e.wItem;if(it){const spr=M.weaponArt.sprite(it,Math.max(it.blood||0,bloody?.7:0),0),cv=spr.canvas,len=Math.max(8,cv.width-spr.ox),sl=Lpx/len,sc=Math.min(sl,(WIDE[e.cls]||12)*e.pxcm/Math.max(4,cv.height));
  o.save();o.translate(Math.round(gx),Math.round(gy));o.rotate(phi);o.scale(sl,sc);o.drawImage(cv,-spr.ox,-spr.oy);o.restore();return;}
 const cls=e.cls,st='#c9ced2',ed='#f2f4f2',wood='#6d4a2c',cs=Math.cos(phi),sn=Math.sin(phi),pt=(l,s)=>[gx+cs*l-sn*s,gy+sn*l+cs*s];
 const line=(l0,l1,w,c)=>{for(let l=l0;l<=l1;l+=.7){for(let s=-w/2;s<w/2;s++){const [x,y]=pt(l,s);R(o,x,y,1,1,c);}}};
 if(cls==='sword'){line(0,Lpx*.18,2,'#6b4a2a');line(Lpx*.18,Lpx*.21,5,'#b08a4a');line(Lpx*.21,Lpx,3,st);line(Lpx*.21,Lpx,1,ed);if(bloody)line(Lpx*.6,Lpx,3,'#9b2a1f');}
 else if(cls==='dagger'){line(0,Lpx*.35,3,'#5a3b22');line(Lpx*.35,Lpx*.4,5,'#b08a4a');line(Lpx*.4,Lpx,2,st);if(bloody)line(Lpx*.6,Lpx,2,'#9b2a1f');}
 else if(cls==='axe'||cls==='halberd'||cls==='throwaxe'){line(0,Lpx,2,wood);for(let s=0;s<9*e.pxcm;s++)line(Lpx*.86,Lpx,2,st);const [x,y]=pt(Lpx*.93,0);R(o,x-1,y-1,3,3,bloody?'#9b2a1f':ed);}
 else if(cls==='blunt'){line(0,Lpx*.8,3,wood);line(Lpx*.8,Lpx,8,'#5b4a3a');}
 else{line(0,Lpx*.92,2,wood);line(Lpx*.92,Lpx,4,st);}}
// Pfeil, Bolzen (Schaft, Federn), Kiesel
function arrowArt(o,e,tx,ty,phi,Lpx,vib){const cs=Math.cos(phi),sn=Math.sin(phi),bolt=e.cls==='bolt';
 for(let l=0;l<Lpx;l+=.7){const s=Math.sin(l/Lpx*Math.PI)*vib,x=tx-cs*l-sn*s,y=ty-sn*l+cs*s;R(o,x,y,1,1,l<3?'#7d8388':bolt?'#5a3b22':'#8a6440');if(l>Lpx-6*e.pxcm){R(o,x-sn*1.5,y+cs*1.5,1,1,bolt?'#3a2a1f':'#d8d2c0');R(o,x+sn*1.5,y-cs*1.5,1,1,bolt?'#3a2a1f':'#d8d2c0');}}}
// Bildpunkte der Waffe im Bären wegnehmen: alles jenseits der Eintrittsstelle (in Stoßrichtung), soweit der Bär dort ist
// (ohne Zurücklesen: Halbebene jenseits der Eintrittsstelle als Ausschnitt, darin wird der Bär aus der Waffenebene ausgestanzt)
function bury(wc,P,dx,dy,depth){if(depth<=0)return;const q=wc.getContext('2d',SOFT),nx=-dy,ny=dx,F=400;q.save();q.beginPath();
 q.moveTo(P.x-dx*.5+nx*F,P.y-dy*.5+ny*F);q.lineTo(P.x-dx*.5-nx*F,P.y-dy*.5-ny*F);q.lineTo(P.x+dx*F-nx*F,P.y+dy*F-ny*F);q.lineTo(P.x+dx*F+nx*F,P.y+dy*F+ny*F);q.closePath();q.clip();
 q.globalCompositeOperation='destination-out';q.drawImage(gBear,0,0);q.restore();}
// Waffe nach Art: liefert {dx,dy,depth} für bury
function weaponPass(w,e,P,S){const a=S.a,t=e.t,cls=e.cls,p=e.pxcm,Lw=CLS[cls].cm*p,bl=a>0;let res=null;
 const sw=(phiW,from,over,rh)=>{// Bogen um einen Drehpunkt (Schulter): Spitze geht bei phiW durch P
  const phi=a<0?phiW-from*(1-ease(t/IMP)):phiW+over*ease(a/.18),D=rh+Lw,px=P.x-Math.cos(phiW)*D,py=P.y-Math.sin(phiW)*D,hx=px+Math.cos(phi)*rh,hy=py+Math.sin(phi)*rh;
  if(a<.45){weapon(w,e,hx,hy,phi,Lw,bl);armArt(w,e,hx,hy,phi+Math.PI);}if(a>-.06&&a<.12){w.globalAlpha=.35;w.strokeStyle='#fff';w.lineWidth=1;w.beginPath();w.arc(px,py,D,phi-.5,phi);w.stroke();w.globalAlpha=1;}};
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
 else{// geworfen oder geschossen: fliegt von rechts herein und bleibt zitternd stecken
  const dirA=cls==='javelin'?2.95:cls==='throwaxe'?2.9:3.06;e.dirIn=dirA;const dx=Math.cos(dirA),dy=Math.sin(dirA),deep=(cls==='bolt'?9:cls==='javelin'?12:cls==='throwaxe'?4:7)*p,
   dep=a<0?-180*(1-ease(t/IMP*.9+.1)):deep,vib=a>0?Math.sin(a*55)*Math.exp(-a*3.5)*2.2:0,phi=dirA+(a>0?vib*.02:0),tx=P.x+Math.cos(phi)*dep,ty=P.y+Math.sin(phi)*dep,Lp=CLS[cls].cm*p;
  if(cls==='arrow'||cls==='bolt')arrowArt(w,e,tx,ty,phi,Lp,vib);
  else if(cls==='throwaxe'){const spin=a<0?(t/IMP)*Math.PI*4:0,ph=phi-Math.PI/2+spin;weapon(w,e,tx-Math.cos(ph)*Lp,ty-Math.sin(ph)*Lp,ph,Lp,bl);}
  else weapon(w,e,tx-Math.cos(phi)*Lp,ty-Math.sin(phi)*Lp,phi,Lp,bl);
  res={dx,dy,depth:dep};}
 return res;}
// Kopf der Einblendung: Kopfbild des Bären, Name, Satz; unten Titel und Spruch (wie TIER_SHOTS)
function finish(g,w,h,e,k){if(e.flash>0){g.fillStyle=`rgba(255,246,220,${e.flash*.5})`;g.fillRect(0,0,w,h);}
 const fi=1-ease(e.t/.3),fo=ease((e.t-(e.len-.35))/.35),fd=Math.max(fi,fo);if(fd>0){g.fillStyle=`rgba(0,0,0,${fd})`;g.fillRect(0,0,w,h);}
 const u=Math.min(w/660,h/420);g.save();const pw=Math.round(72*u),ph=Math.round(90*u),px=Math.round(10*u),py=px;g.fillStyle='#17201c';g.fillRect(px-3,py-3,pw+6,ph+6);g.fillStyle='#e0b565';g.fillRect(px-2,py-2,pw+4,ph+4);
 g.fillStyle='#2a2119';g.fillRect(px,py,pw,ph);if(e.portrait?.width){g.imageSmoothingEnabled=false;g.drawImage(e.portrait,0,0,e.portrait.width,e.portrait.height,px-Math.round(pw*.1),py+Math.round((ph-pw*1.2)/2),Math.round(pw*1.2),Math.round(pw*1.2));}
 g.textAlign='left';g.textBaseline='top';g.font=`bold ${Math.round(25*u)}px 'Courier Prime',monospace`;const name=String(e.beast.name).toUpperCase();g.fillStyle='#17201c';g.fillText(name,px+pw+12*u+2,py+2);g.fillStyle='#efe0b3';g.fillText(name,px+pw+12*u,py);
 {let zz=Math.round(15*u);do{g.font=`${zz}px 'Courier Prime',monospace`;}while(g.measureText(e.line1).width>w-pw-34*u&&--zz>8);g.fillStyle='#17201c';g.fillText(e.line1,px+pw+12*u+1,py+31*u+1);g.fillStyle='#e0b565';g.fillText(e.line1,px+pw+12*u,py+31*u);}
 if(e.line2){let zz=Math.round(13*u);do{g.font=`${zz}px 'Courier Prime',monospace`;}while(g.measureText(e.line2).width>w-pw-34*u&&--zz>8);g.fillStyle='#17201c';g.fillText(e.line2,px+pw+12*u+1,py+52*u+1);g.fillStyle='#c5bba8';g.fillText(e.line2,px+pw+12*u,py+52*u);}// B6c: Werte bei der Vorstellung
 if(k>=0){const al=cl(k/.18),bh=Math.round(66*u),by=h-bh;g.globalAlpha=al*.86;g.fillStyle='#0d0a08';g.fillRect(0,by,w,bh);g.globalAlpha=al;g.fillStyle='#a3231d';g.fillRect(0,by,w,Math.max(2,Math.round(3*u)));g.textAlign='center';
  const fit=(txt,p2,bold)=>{let zz=Math.round(p2*u);do{g.font=`${bold?'bold ':''}${zz}px 'Courier Prime',monospace`;}while(g.measureText(txt).width>w-40*u&&--zz>8);};
  const big=e.title.toUpperCase();fit(big,32,true);g.fillStyle='#17201c';g.fillText(big,w/2+2,by+8*u+2);g.fillStyle='#f29b83';g.fillText(big,w/2,by+8*u);
  const l3=e.line3+(e.preview?'':'   ·   tap to skip');fit(l3,16);g.fillStyle='#efe0b3';g.fillText(l3,w/2,by+43*u);}
 g.restore();}
// roter Rand nach dem Treffer: einmal je Stärke vorgezeichnet, in der kleinen Ebene
const VIG=new Map();
function vign(W,H,v){const key=W+'x'+H+':'+v;let c=VIG.get(key);if(c)return c;c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),G=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.32,W/2,H/2,Math.max(W,H)*.7);
 G.addColorStop(0,'rgba(120,0,0,0)');G.addColorStop(1,`rgba(130,6,4,${v})`);g.fillStyle=G;g.fillRect(0,0,W,H);if(VIG.size>8)VIG.clear();VIG.set(key,c);return c;}
function paintHurt(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,S=state(e);gOver=cvs(gOver,FW,FH);gBear=cvs(gBear,FW,FH);gWpn=cvs(gWpn,FW,FH);
 const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;
 // Grund: dunkle Arena, Sand unter den Pranken
 const L=place(e,S),floor=Math.round(L.by+S.fall*10*e.pxcm);e.floor=Math.min(FH,floor+2);
 o.fillStyle='#0b0806';o.fillRect(0,0,FW,FH);if(floor<FH){for(let y=Math.max(0,floor-1);y<FH;y++){const q=(y-floor)/Math.max(1,FH-floor);o.fillStyle=mixC('#3d2c1c','#6e5638',cl(q*1.4));o.fillRect(0,y,FW,1);}for(let i=0;i<70;i++){const x=hsh(i*3.1)*FW|0,y=floor+(hsh(i*7.7)*(FH-floor))|0;R(o,x,y,1,1,i&1?'#7d6646':'#2f2216');}}
 for(const st of e.stains)if(st.y>=floor-1)R(o,st.x,st.y,st.w,1,'#5d1a12');
 paintBear(e,S,L);o.drawImage(gBear,0,0);
 const P={x:Math.round(L.bx-S.J+e.face*L.wx*L.sz*L.k),y:Math.round(L.by+S.fall*10*e.pxcm+L.wy*L.sz*L.k)};e.P=P;
 if(e.gash===undefined){const cls=e.cls,p=e.pxcm,ang=cls==='sword'?2.25+Math.PI/2:cls==='axe'||cls==='halberd'||cls==='throwaxe'?1.7+Math.PI/2-.25:null;/* Axt: die Schneide liegt quer zum Hieb */
  e.gash=ang==null?null:{tx:Math.cos(ang),ty:Math.sin(ang),len:Math.round((cls==='sword'?14+e.dmg*3:12+e.dmg*2)*p),w:(cls==='sword'?1.4:1.9)*p*(e.heavy?1.2:1)};}
 // Wunde auf eigener Ebene, nur wo der Bär ist (destination-in mit dem Bärenbild)
 gWnd=cvs(gWnd,FW,FH);const wn=gWnd.getContext('2d',SOFT);wn.setTransform(1,0,0,1,0,0);wn.globalCompositeOperation='source-over';wn.clearRect(0,0,FW,FH);woundArt(wn,e,P,S);
 wn.globalCompositeOperation='destination-in';wn.drawImage(gBear,0,0);wn.globalCompositeOperation='source-over';o.drawImage(gWnd,0,0);
 // Waffe (eigene Ebene, der Teil im Bären wird weggenommen), Teilchen
 const w=gWpn.getContext('2d',SOFT);w.setTransform(1,0,0,1,0,0);w.clearRect(0,0,FW,FH);w.imageSmoothingEnabled=false;
 const res=weaponPass(w,e,P,S);if(res&&res.depth>0)bury(gWpn,P,res.dx,res.dy,res.depth);o.drawImage(gWpn,0,0);
 for(const q of e.parts)R(o,q.x,q.y,q.s,q.s,q.fur?(q.s>1?hex(e.col.base)||'#6b4a2e':hex(e.col.light)||'#8a6a48'):q.c||(q.s>1?'#7d150e':'#b8352a'));
 if(S.a>0&&e.cls!=='fist')o.drawImage(vign(FW,FH,e.kill?.3:.18),0,0);// roter Rand in der kleinen Ebene (im großen Bild kostete er im Testbrowser einzelne Bilder Sekunden)
 // auf die Zeichenfläche: ganzzahlig vergrößert, leichte Fahrt, Erschütterung
 const zoom=1+.05*ease(e.t/3),s=Math.max(W/FW,H/FH)*zoom,x0=Math.round(W/2-FW*s/2),y0=Math.round(H/2-FH*s/2),shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));

 finish(ctx,W,H,e,S.a);}

// =====================================================================================================
// B6b TIER GEGEN BÄR (29.11.2026): kind:'fang' (Hund hängt am Bären und wird weggeschlagen, Löwe am Bären, Bär beißt Bär)
// · TIER_SHOTS.play({kind:'fang', victim:bär, attacker:hund|löwe|bär, how:'swat'|'maul'|'floor'|'clinch'|'nape', part, dmg, kill, wound}).
// · Echte Tiere als Maßstab: Hunde hängen am Hinterlauf oder im Nacken und schütteln, der Bär dreht sich und fegt sie mit der Pranke weg (der Hund
//   reißt dabei ein Stück Fell und Haut mit). Ein Löwe springt an, Krallen und Zähne in Nacken und Schulter, ein schwerer Bär schüttelt ihn ab,
//   einen leichten wirft der Anprall um. Bärenmännchen beißen sich aufgerichtet in Hals und Kopf, der Sieger beißt dem Liegenden von oben ins Genick.
// · Alle Tiere aus ihren echten Zeichnern (Bär BAER.draw mit Nahkopf, Hund DOG.draw mit Griffziel wie in hund-shots.js, Löwe M.drawRex aus lion.js)
//   im selben Maßstab (Bildpunkte je cm × CM); der Biss sitzt an der Stelle der Wunde in der Arena. Notausschalter ?baerTierNah=0 (TIER_SHOTS.fangOff).
// =====================================================================================================
T.fangOff=false;try{if(new URLSearchParams(location.search).get('baerTierNah')==='0')T.fangOff=true;}catch{}
const CMU=B.CM,LCM=1.75,DOGS=()=>window.DOG;// LCM: Zentimeter je Einheit des Löwen aus 1.0 (gemessen: 69 Einheiten hoch)
// je Szene: Maßstab (Bildpunkte je cm), Haltung des Bären, Lage der Wunde im Bild, Zeit des Treffers, Länge
const FANG={swat:{pxcm:.9,pose:'stand',imp:1.45,len:3.5},maul:{pxcm:.72,pose:'stand',imp:.6,len:3.4},floor:{pxcm:.5,pose:'stand',imp:.6,len:3.4},
 clinch:{pxcm:.78,pose:'rear',imp:.6,len:3.1},nape:{pxcm:.72,pose:'lie',imp:.6,len:3.3}};
T.FANG_HOWS=Object.keys(FANG);
const WHO_OF=a=>a?.dog?'dog':a?.bear?'bear':a?.lion||a?.rex?'lion':null;
const NAME=a=>a?.g?.name||(a?.dog?'The dog':a?.bear?'The other bear':'The lion');
function fangTexts(e){const P=PART_EN[e.part],v=e.beast.name,h=e.hname;
 const T0={swat:['Swatted off','Hamstrung'],maul:['Lion on the bear','Lion kill'],floor:['Bowled over','Bowled over'],clinch:['Teeth in the '+P,'Throat torn'],nape:['Nape bite','Neck broken']}[e.how];
 const L1={swat:h+' hangs on '+v+"'s "+P+':',maul:h+' sinks claws and teeth into '+v+"'s "+P+':',floor:h+' hits '+v+' at full stretch:',clinch:h+' bites '+v+"'s "+P+':',nape:h+' bites down on '+v+"'s neck from above:"}[e.how];
 const Q={swat:'the dog held on. The bear disagreed. The dog is now airborne.',maul:'two hundred kilos of cat. The bear weighs in with an opinion.',floor:'the bear goes over, briefly and furiously.',
  clinch:'chest to chest, jaws at the throat. Bear diplomacy.',nape:'by the scruff, from above. The oldest argument bears have.'}[e.how];
 const QK={swat:'a dog killed a bear. The bear will never live it down. Literally.',maul:'the lion holds on until the bear stops arguing.',floor:'the bear goes over and stays there.',
  clinch:'the throat gives. The other bear keeps hugging, for form\'s sake.',nape:'shaken until it stops. Then a little longer, to be sure.'}[e.how];
 e.title=T0[e.kill?1:0];e.line1=L1;e.line3=e.kill?QK:Q;}
// Hund: Abbild des Hundes aus der Arena (wie cloneDog in hund-shots.js)
function dogClone(a){return {dog:a.dog,P:a.P,id:'b6b-'+(a.id??'d'),g:{dead:false,name:a.g?.name||'Dog'},mode:'grip',down:false,clock:1,duration:1,cyc:a.cyc||0,moveSpeed:0,
 wounds:(a.wounds||[]).map(w=>({...w,t:-99})),gore:{...(a.gore||{})},bleed:{...(a.bleed||{})},mouthBlood:a.mouthBlood||.3,energy:a.energy??100,hit:0,z:0,spray:[],a:0};}
// Löwe: Abbild für M.drawRex (lion.js), Ursprung auf den Pfoten
function lionClone(a){const t=a?.tissue||{head:160,chest:290,belly:140,front:120,rear:100};return {lion:true,rex:true,id:'b6b-lion',g:{dead:false,name:a?.g?.name||'Rex'},tissue:t,max:a?.max||t,
 blood:a?.blood??100,trauma:a?.trauma||0,wounds:[],x:0,y:0,z:0,a:Math.PI,mode:'maul',phase:0,clock:0,hit:0,moveSpeed:0,velocity:0,cute:a?.cute||1,noShadow:true,team:1};}
// Bär als Angreifer: wie TIER_SHOTS.bear, aber in der Haltung der Szene (aufgerichtet zum Ringen, stehend für den Nackenbiss)
function bearAtt(a,mode){const {N,NL,D}=bearLook(a),A=B.actor(D,mode);A.SH=a.fig?.SH||B.shapeOf(a.bear);let bl=0;const headArt=NL?(c,pc,f)=>N.drawHead(c,NL,pc,f,bl):null;
 return {A,col:D.appearance.colors,draw(c,P,o){A.over={he:o.he||0,ne:o.ne||0,mouth:o.mouth,lip:1,ear:-1};A.mouthBlood=bl=o.blood||0;const R=B.rig(A,o.t),k=o.k,sz=A.P.sz,hs=A.SH.headS,
  mx=R.hcx+Math.cos(R.he)*11*hs,my=R.hcy-Math.sin(R.he)*11*hs+1.6*hs;B.draw(c,A,Math.round(P.x+k*sz*mx),Math.round(P.y-k*sz*my),k,-1,{time:o.t,noShadow:true,px:1/k,headArt});}};}
const baseMake2=T.make;
T.make=function(o){if(o.kind!=='fang')return baseMake2.apply(this,arguments);
 const b=o.victim,h=o.attacker,who=o.who||WHO_OF(h)||'dog',how=FANG[o.how]?o.how:who==='dog'?'swat':who==='lion'?'maul':'clinch',F=FANG[how];
 const part=PART_EN[o.part]?o.part:how==='swat'?'hl':how==='nape'?'hals':how==='floor'?'brust':'hals',{N,NL,D}=bearLook(b),A=B.actor(D,F.pose);A.SH=b.fig?.SH||B.shapeOf(b.bear);
 const old=(b.wounds||[]).filter(w=>w!==o.wound).map(w=>({...w}));A.wounds=old;
 const w0=o.wound||{part,u:rnd(-1.5,1.5),v:rnd(-1.5,1.5),size:cl((o.dmg||2)*1.1,1.5,5),kind:'bite',seed:Math.random()*1e4};
 // Hund am Hinterlauf oder an der Flanke: der Bär zeigt dem Bild das Hinterteil; sonst sieht er den Angreifer an (der kommt immer von rechts)
 const face=how==='nape'?-1:['hl','bauch'].includes(part)?-1:1;
 const e={kind:'fang',who,how,part,cls:'bite',limb:PART_HUMAN[part],g:b.g,team:b.team,beast:{name:b.g?.name||'The bear'},bear:b,A,NL,N,col:D.appearance.colors,face,w0,
  hname:NAME(h),dmg:o.dmg||0,kill:!!o.kill,preview:!!o.preview,onEnd:o.onEnd||null,t:0,imp:F.imp,len:F.len+(o.kill?1:0),parts:[],drips:[],stains:[],shake:0,flash:0,ev:{},
  seed:(Math.random()*1e5)|0,pxcm:F.pxcm,heavy:(o.dmg||0)>=2.5||!!o.kill,old:!!o.wound&&how==='swat',dirIn:Math.PI*.95,gash:null};
 e.P0={x:who==='bear'?(how==='nape'?64:70):how==='floor'?84:who==='lion'?68:66,y:how==='clinch'?40:how==='nape'?52:who==='dog'&&part==='hl'?52:46};
 if(who==='dog')e.dogA=dogClone(h?.dog?h:{dog:DOGS().create?.(),P:null});if(e.dogA&&!e.dogA.P)e.dogA.P=DOGS().params(e.dogA.dog);
 if(who==='lion')e.lionA=lionClone(h);
 if(who==='bear')e.attB=bearAtt(h?.bear?h:b,how==='clinch'?'rear':'stand');
 if(who==='dog'){const pe={beast:window.TIER_SHOTS.bear(b),seed:e.seed};e.pawE=pe;}
 fangTexts(e);try{e.portrait=portrait(b,A,N,NL);}catch{e.portrait=null;}return e;};
// Zustand: Ruck, Brüllen, Umfallen (floor: kippt weg vom Löwen und liegt), tödlich: sackt zusammen
function fstate(e){const a=e.t-e.imp,p=e.pxcm,big=e.how==='swat'?1.2:e.who==='lion'?1.6:1.3;
 const J=a<0?(e.how==='swat'?Math.sin(e.t*9)*.6*p:0):Math.exp(-a*6)*Math.sin(Math.min(a*16,Math.PI*.9))*big*p*3;
 const roar=e.how==='swat'?cl(e.t/.3)*(1-cl((a-1.4)/.4))*(.55+.45*cl(a/.15+1)):a<.1?0:cl((a-.1)/.2)*(1-cl((a-1.6)/.4));
 const fall=e.kill?ease((a-1.1)/1.1):0,rot=0,shove=e.how==='floor'?ease(a/.35)*16*p:0;
 return {a,J:J+shove,roar,fall,rot,he:(e.how==='nape'?-.15:.3)*roar-.5*fall+(a>0&&a<.4?.08*Math.sin(a*30):0)+(e.how==='swat'?.15*Math.sin(e.t*3):0),mouth:.15+.75*roar*(1-fall*.7)};}
function fangStep(e,dt){e.t+=dt;const a=e.t-e.imp,P=e.P||{x:66,y:50},p=e.pxcm,how=e.how;
 if(once(e,'hit',e.imp)){e.shake=how==='swat'?3:how==='floor'?4:3;e.flash=.2;
  if(!e.old)e.A.wounds.push({...e.w0});
  if(how==='swat'){e.tear=1;blood(e,P.x,P.y,22,110,-.6,1.3);blood(e,P.x,P.y,10,80,-.4,1,null,1);}// der Hund reißt Fell und Haut mit
  else if(how!=='floor'){blood(e,P.x,P.y,12+e.dmg*3,80,e.dirIn+Math.PI*.9,1.2);blood(e,P.x,P.y,8,60,-1.2,1.4,null,1);}
  else{blood(e,P.x,P.y,10,70,-1.4,1.6,null,1);e.A.rate=5;B.go(e.A,null);B.pose(e.A,'lie');}// umgeworfen: der Bär geht in die Liegehaltung des Zeichners (wie in der Arena, B4a)
  if(how!=='floor')addDrips(e,P);}
 // Schütteln: Biss reißt weiter, Blut und Fellbüschel fliegen
 const sh=e.how==='swat'?(e.t<e.imp-.15?Math.max(0,Math.sin(e.t*13)):0):a>0&&a<1.3&&how!=='floor'?Math.max(0,Math.sin(a*14)):0;
 if(sh>.95&&Math.random()<.5){blood(e,P.x,P.y,3,50,-1.4,1.4,null,Math.random()<.5?1:0);if(how!=='swat')e.shake=Math.max(e.shake,1.5);}
 if(how==='swat'&&e.t>.2&&e.t<e.imp&&Math.random()<dt*6)blood(e,P.x,P.y+2,1,15,1.5,.5);
 if(e.kill&&once(e,'down',e.imp+1.5))e.shake=4;
 if(how==='floor'){if(once(e,'up',e.imp+1.9)){e.A.rate=2.2;B.pose(e.A,'stand');}try{B.step(e.A,dt,e.t);}catch{}}
 if(a>0&&how!=='floor'){e.acc=(e.acc||0)+dt;const pump=.5+.5*Math.sin(e.t*8);if(e.acc>.1){e.acc=0;if(pump>.6||Math.random()<.25)blood(e,P.x+rnd(-1,1)*p*3,P.y+rnd(-1,1)*p*3,1,20+30*pump,1.4,1);}}
 for(const d of e.drips){if(a>d.at)d.l=Math.min(d.max,d.l+dt*d.sp);}
 for(let i=e.parts.length-1;i>=0;i--){const q=e.parts[i];q.vy+=(q.fur?60:170)*dt;q.vx*=q.fur?.96:1;q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;
  if(q.life<=0||q.y>FH+4||q.x<-4||q.x>FW+4||(!q.fur&&e.floor&&q.y>=e.floor&&q.vy>0)){if(!q.fur&&q.y<FH&&q.x>0&&q.x<FW&&e.stains.length<200)e.stains.push({x:q.x|0,y:Math.max(q.y|0,e.floor||0),w:q.s+1});e.parts.splice(i,1);}}
 e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);return e.t<e.len;}
// Biss: obere und untere Zahnreihe (Abstand nach Tier), beim Schütteln reißen die Löcher zu einer Furche zusammen; Krallen des Löwen dazu
function biteArt(o,e,P,S){const a=S.a;if(a<0&&!e.old||e.how==='floor')return;const p=e.pxcm,col=e.col,dark=hex(col.dark)||'#2a1a10',meat='#a3261b',deep='#5d140f',core='#2c0907',fat='#ecd9a8';
 const dot=(x,y,c,w=1,h=1)=>R(o,x,y,w,h,c);const gap=(e.who==='dog'?5:e.who==='lion'?8:10)*p,n=e.who==='dog'?3:4,sp=(e.who==='dog'?2.2:3)*p,rr=Math.max(1,(e.who==='dog'?.9:1.3)*p),ang=e.how==='nape'?.25:-.35,
  tx=Math.cos(ang),ty=Math.sin(ang),rip=e.old?1:cl(a/1.1)*(e.how==='floor'?0:1);
 for(const row of [-1,1])for(let i=0;i<n;i++){const q=i-(n-1)/2,hx=P.x+tx*q*sp-ty*row*gap/2,hy=P.y+ty*q*sp+tx*row*gap/2,R2=rr*(1+.6*rip);
  for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const d=Math.hypot(x,y*1.15)/R2;if(d>1.35)continue;dot(hx+x,hy+y,d>1.05?dark:d>.7?meat:d>.4?deep:core);}}
 if(rip>.3||e.tear){const L=(n-1)*sp+2*p,wid=gap*.55*(e.tear?1.3:rip);for(let j=-L/2;j<=L/2;j++){const sd=e.seed+j*2.3,wg=(hsh(sd)-.5)*1.6;for(let s2=-Math.ceil(wid/2);s2<=Math.ceil(wid/2);s2++){const f=Math.abs(s2)/(wid/2+.01);if(hsh(sd+s2*3.1)<.25&&f>.6)continue;
   dot(P.x+tx*j-ty*(s2+wg),P.y+ty*j+tx*(s2+wg),f>.85?(hsh(sd+s2)<.5?fat:'#c9483a'):f>.5?meat:f>.25?deep:core);}}}
 if(e.who==='lion'&&e.how!=='floor'&&a>0){// Krallenrisse an der Schulter (vier, schräg nach unten)
  for(let c=0;c<4;c++){const x0=P.x+(-9+c*3)*p,y0=P.y-(8-c)*p,len=cl(a/.3)*12*p;for(let j=0;j<len;j++)dot(x0-j*.35,y0+j,j<len-2?meat:deep,1,1);}}
 for(const d of e.drips){if(d.l<1)continue;const x=P.x+d.dx,y0=P.y+d.dy;for(let j=0;j<d.l;j++){const wob=Math.round(Math.sin((j+d.dx)*.35)*.6);dot(x+wob,y0+j,j>d.l-3?'#7d150e':j<3?meat:'#8d1c13',d.w);}if(d.l>4)dot(x,y0+d.l,'#6b1611',d.w+1,2);}}
// Opfer zeichnen (mit Kippen beim Umwerfen um den Fuß auf der Seite des Löwen)
function paintVictim(e,S,L){const q=gBear.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 const jx=-S.J,sink=S.fall*10*e.pxcm,headArt=e.NL?(c,pc,f)=>e.N.drawHead(c,e.NL,pc,f,0):null,px=Math.round(L.bx+jx),py=Math.round(L.by+sink);
 q.save();try{if(S.rot){const pv=px-e.face*30*e.pxcm;q.translate(pv,py);q.rotate(-S.rot*e.face);q.translate(-pv,-py);}B.draw(q,e.A,px,py,L.k,e.face,{time:e.t,noShadow:true,px:1/L.k,headArt});}finally{q.restore();}
 q.globalCompositeOperation='source-atop';q.drawImage(furTex(e),px-FW,py-FH*2);if(S.fall>0){q.fillStyle=`rgba(0,0,0,${S.fall*.35})`;q.fillRect(0,0,FW,FH);}q.globalCompositeOperation='source-over';}
function rotP(e,S,L,P){if(!S.rot)return P;const px=Math.round(L.bx-S.J),py=Math.round(L.by),pv=px-e.face*30*e.pxcm,an=-S.rot*e.face,c=Math.cos(an),s=Math.sin(an),dx=P.x-pv,dy=P.y-py;return {x:Math.round(pv+dx*c-dy*s),y:Math.round(py+dx*s+dy*c)};}
// Angreifer (eigene Ebene, vor dem Bären)
let gAtt=null;
function paintAttacker(o,e,P0,S){let P=P0;const a=S.a,t=e.t,p=e.pxcm,k=p*CMU;gAtt=cvs(gAtt,FW,FH);const q=gAtt.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 if(e.who==='dog'){const D=e.dogA,sa=D.P.sz,fly=a>0?a:0,on=a<=0;
  // hängt und schüttelt, bis die Pranke kommt; dann fliegt er rückwärts aus dem Bild und überschlägt sich
  D.mode=on?'grip':'leap';D.clock=t;D.duration=.5;D.shaking=on?Math.max(0,.32-(t%.5)*.6):0;D.mouthBlood=Math.min(1,.4+t*.2);
  const ground=e.floor-1,ax0=P.x+Math.round(30*k*sa),ay0=Math.min(ground,P.y+Math.round(26*k*sa)),ax=ax0+fly*fly*120+fly*60,ay=ay0-fly*70+fly*fly*90,rot=fly*7;
  const tgt=on?{x:(P.x-ax0)*-1/(k*sa),y:(P.y-ay0)/(k*sa)}:null;D.gripTarget=tgt;
  q.save();if(rot){q.translate(ax,ay-12*k*sa);q.rotate(rot);q.translate(-ax,-(ay-12*k*sa));}try{DOGS().draw(q,D,Math.round(ax),Math.round(ay),k,-1,{time:t,target:tgt,key:'b6bDog',noShadow:true});}catch{}q.restore();
  // Pranke des Bären: kommt von oben links, fegt durch den Hund
  const sw=(t-(e.imp-.3))/.45;if(sw>0&&sw<1.2&&e.pawE){const Sp=T._paw(e.pawE,p,false),an=-2.3+sw*2.4,cx=P.x-10*p+Math.cos(an)*60*p+sw*30*p,cy=P.y-8*p+Math.sin(an)*36*p+sw*20*p;
   q.save();q.translate(Math.round(cx),Math.round(cy));q.rotate(an+Math.PI*.55);q.drawImage(Sp.cv,-Math.round(Sp.tip.x),-Math.round(Sp.tip.y));q.restore();
   if(sw>.4&&sw<.75){q.globalAlpha=.35;q.strokeStyle='#fff';q.beginPath();q.arc(P.x-10*p+sw*30*p,P.y-8*p,60*p,an-.6,an);q.stroke();q.globalAlpha=1;}}}
 else if(e.who==='lion'){const L=e.lionA,fl=e.how==='floor',lunge=a<0?1-ease(t/e.imp):0,off=a>(fl?.2:1.9)?ease((a-(fl?.2:1.9))/(fl?.7:.6)):0;
  // Sprung von rechts, Krallen und Zähne in Nacken und Schulter, Schütteln; dann schüttelt ihn der Bär ab (beim Umwerfen steht er über ihm)
  L.mode=a<0?'leap':off>0?'recover':fl?'threaten':'maul';L.phase=t*6;L.clock=t;L.hit=off>0&&off<.3?.2:0;L.moveSpeed=off>0?60:0;M.rexClock=t;
  // Maßstab: der Löwe aus 1.0 ist 69 Einheiten hoch (Kopf oben, rund 120 cm), Maul im Packen bei (70, −25)
  if(fl&&a>=0)P=e.Pimp??=({...P});// beim Umwerfen bleibt der Löwe, wo er aufprallt; der Bär kippt von ihm weg
  const s=p*LCM*(L.cute||1),mx=70,my=L.mode==='maul'?25:46,gy0=P.y+my*s,gy=Math.min(e.floor-1,gy0),gx=P.x+mx*s+lunge*80+off*(fl?48*s:60);
  L.z=Math.max(0,(gy-gy0)/s)+lunge*24;const sh=a>0&&a<1.3&&!fl?Math.sin(a*14)*1.2:0;q.save();q.translate(Math.round(gx+sh),Math.round(gy));q.scale(s,s);L.x=0;L.y=0;try{M.drawRex(q,L);}catch{}q.restore();}
 else{const att=e.attB,he=e.how==='nape'?-.75:.1,bt=a<0?ease(t/e.imp):1,rel=a>1.5?ease((a-1.5)/.5):0,sh=a>0&&a<1.4?Math.sin(a*14)*2*p*(e.how==='nape'?1.5:1):0;
  // Kopf holt aus (weg vom Ziel), schlägt die Zähne ein, schüttelt, lässt los
  const back=(1-bt)*18*p+rel*16*p,Pm={x:P.x+back+sh,y:P.y-(e.how==='nape'?back*.8:back*.2)+Math.abs(sh)*.5};
  att.draw(q,Pm,{k,he:he+(1-bt)*.25-rel*.1,mouth:a<0?.25+.6*bt:rel>0?.4+.4*rel:.3,blood:Math.min(1,.2+a*.4),t});
  q.globalCompositeOperation='source-atop';q.drawImage(furTex(e),Math.round(Pm.x)-FW,Math.round(Pm.y)-FH*2);q.globalCompositeOperation='source-over';}
 o.drawImage(gAtt,0,0);}
function paintFang(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,S=fstate(e);gOver=cvs(gOver,FW,FH);gBear=cvs(gBear,FW,FH);
 const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;
 const L=place(e,S);if(e.how==='floor'){e.by0??=L.by;L.by=e.by0;}/* der Boden bleibt, wenn er sich hinlegt */const floor=Math.round(L.by+S.fall*10*e.pxcm);e.floor=Math.min(FH,floor+2);
 o.fillStyle='#0b0806';o.fillRect(0,0,FW,FH);if(floor<FH){for(let y=Math.max(0,floor-1);y<FH;y++){const q=(y-floor)/Math.max(1,FH-floor);o.fillStyle=mixC('#3d2c1c','#6e5638',cl(q*1.4));o.fillRect(0,y,FW,1);}for(let i=0;i<70;i++){const x=hsh(i*3.1)*FW|0,y=floor+(hsh(i*7.7)*(FH-floor))|0;R(o,x,y,1,1,i&1?'#7d6646':'#2f2216');}}
 for(const st of e.stains)if(st.y>=floor-1)R(o,st.x,st.y,st.w,1,'#5d1a12');
 paintVictim(e,S,L);o.drawImage(gBear,0,0);
 const P=rotP(e,S,L,{x:Math.round(L.bx-S.J+e.face*L.wx*L.sz*L.k),y:Math.round(L.by+S.fall*10*e.pxcm+L.wy*L.sz*L.k)});e.P=P;
 gWnd=cvs(gWnd,FW,FH);const wn=gWnd.getContext('2d',SOFT);wn.setTransform(1,0,0,1,0,0);wn.globalCompositeOperation='source-over';wn.clearRect(0,0,FW,FH);biteArt(wn,e,P,S);
 wn.globalCompositeOperation='destination-in';wn.drawImage(gBear,0,0);wn.globalCompositeOperation='source-over';o.drawImage(gWnd,0,0);
 paintAttacker(o,e,P,S);
 for(const q of e.parts)R(o,q.x,q.y,q.s,q.s,q.fur?(q.s>1?hex(e.col.base)||'#6b4a2e':hex(e.col.light)||'#8a6a48'):q.c||(q.s>1?'#7d150e':'#b8352a'));
 if(S.a>0&&e.how!=='floor')o.drawImage(vign(FW,FH,e.kill?.3:.16),0,0);
 const zoom=1+.05*ease(e.t/3),s=Math.max(W/FW,H/FH)*zoom,x0=Math.round(W/2-FW*s/2),y0=Math.round(H/2-FH*s/2),shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));
 finish(ctx,W,H,e,S.a);}

// =====================================================================================================
// B6c VORSTELLUNG (29.11.2026): kind:'intro', wenn der Bär in die Arena kommt (Kampfbeginn im Kampf-Editor, Knopf im Reiter Nahaufnahmen)
// · TIER_SHOTS.play({kind:'intro', bear:bär}) (bear = der Kämpfer aus BAER.K, wie victim bei 'hurt'). Solange sie läuft, steht die Kampfzeit.
// · Echtes Tier als Maßstab: ein Bär, der aus dem dunklen Gang ins Licht tritt, hält zuerst den Kopf tief und pendelt ihn, wittert und schnaubt;
//   dann richtet er sich schwer auf (schwere Bären langsamer, der Rumpf federt nach), schaut auf den Gegner herab, brüllt mit weit offenem Maul,
//   die Vorderpranken schlagen kurz in die Luft; zum Schluss der böse Blick: Ohren angelegt, Lefzen hoch, Zähne zu sehen, Augen glänzen im Fackellicht.
// · Bild: der echte Bär aus dem Bären-Zeichner (BAER.draw mit Nahkopf BAER_NAH, Fell, vorhandene Wunden, Fellsträhnen wie B6a), Haltungswechsel über
//   BAER.setMode (Stand → aufgerichtet, kein Sprung), Maßstab so, dass der aufgerichtete Kopf oben im Bild steht; jede Sorte (A–I, auch die Malaienbären
//   aus B9) bekommt ihren eigenen Maßstab, ihr Fell und ihren Satz. Hintergrund (Gang, Steine, Sand) einmal je Aufnahme vorgezeichnet.
// · Laute über BAER.playSound (B8): Schnauben, dann Brüllen; ohne baer-sound.js still.
// Notausschalter: ?baerVorstellung=0 (TIER_SHOTS.introOff). Nur Darstellung, ändert keinen Kampfwert.
T.introOff=false;try{if(new URLSearchParams(location.search).get('baerVorstellung')==='0')T.introOff=true;}catch{}
const INTRO_LEN=4.6,INTRO_TITLE=['Enter the bear','The gate opens','Something big is coming out','Here comes the main course','Mind the claws'];
const BAU_QUIP={A:'Smallest bear in the world. The claws did not get the memo.',B:'Eats termites by the thousand. Will make an exception.',C:'Wears spectacles. Sees you perfectly well.',
 D:'Bamboo for breakfast. Something else for lunch.',E:'Stands up to look you in the eye. Polite, for a bear.',F:'The small one, they said. Small is a matter of opinion.',
 G:'A quarter ton of bad mood, walking upright.',H:'It has never once seen a man as anything but food.',I:'Extinct, says the scholar. Nobody told the bear.'};
const introQuip=D=>D.weight>=450&&BAU_QUIP.G&&B.breed(D.breed)?.bauart==='G'?'Half a ton of bad mood. Somebody fed it yesterday. Not enough.':BAU_QUIP[B.breed(D.breed)?.bauart]||BAU_QUIP.G;
const baseMake3=T.make;
T.make=function(o){if(o.kind!=='intro')return baseMake3.apply(this,arguments);
 const b=o.bear||o.victim,D0=b.bear,{N,NL,D}=bearLook(b),A=B.actor(D,'stand');A.SH=b.fig?.SH||B.shapeOf(D0);A.facing=1;A.wounds=(b.wounds||[]).map(w=>({...w}));
 // schwere Bären richten sich langsamer auf, aber höchstens so lang, dass Brüllen und Blick noch Platz haben
 const heavy=cl(D0.weight/400,.3,2);A.rate=Math.max(1,(1.5+.45*heavy)/1.35);
 // Maßstab (Bildpunkte je Einheit): aufgerichtet steht die Kopfmitte rund 70 Bildpunkte über dem Sand
 const up=B.actor(D,'rear');up.SH=A.SH;const Ru=B.rig(up,0),Rs=B.rig(A,0),big=cl(((D0.upright||200)/230)**.45,.62,1.1),su=46*big/Math.max(6,-Ru.hcy),sz=A.P.sz;// kleine Sorten bleiben kleiner als das Tor
 const st=D0.stats||{},S=B.STATS.filter(([k])=>['kraft','pranke','biss','wild','mut'].includes(k)).map(([k,,en])=>en+' '+(st[k]??'?')).join(' · ');
 const seed=Math.abs((D0.seed||Math.random()*1e5)|0),e={kind:'intro',g:b.g,team:b.team,beast:{name:b.g?.name||D0.name||'The bear'},bear:b,A,NL,N,col:D.appearance.colors,face:1,
  t:0,len:INTRO_LEN,su,k:su/sz,sz,bx:Math.round(90-(Rs.hcx+Ru.hcx)*.5*su*.55),by:86,seed,ev:{},parts:[],stains:[],shake:0,flash:0,preview:!!o.preview,onEnd:o.onEnd||null,
  title:INTRO_TITLE[seed%INTRO_TITLE.length],line1:`${D0.breedName||B.breed(D0.breed)?.name||'Bear'} · ${D0.sex||''} · ${D0.upright||'?'} cm upright · ${D0.weight||'?'} kg`,line2:S,line3:introQuip(D0)};
 try{e.portrait=portrait(b,A,N,NL);}catch{e.portrait=null;}
 return e;};
const isnd=(e,k)=>{try{B.playSound?.(k,e.bear.bear,true);}catch{}};
function dust(e,x,y,n,up=1){for(let i=0;i<n;i++)e.parts.push({x:x+rnd(-6,6),y:y-rnd(0,2),vx:rnd(-.5,.5)*18,vy:-rnd(.2,1)*10*up,life:rnd(.6,1.4),s:Math.random()<.3?2:1,c:Math.random()<.5?'#7d6646':'#5a4630'});}
function introStep(e,dt){e.t+=dt;const t=e.t;
 if(once(e,'huff',.5))isnd(e,'huff');if(once(e,'huff2',.95)){dust(e,e.bx+18,e.by,4,.4);}
 if(once(e,'up',1.15)){B.setMode(e.A,'rear',1.15);dust(e,e.bx-4,e.by,6);}// die Hinterpranken drücken ab, Sand stiebt
 if(once(e,'roar',e.roarAt??=1.15+(1.5+.45*cl(e.bear.bear.weight/400,.3,2))/e.A.rate+.1)){isnd(e,'roar');e.shake=1.3;}
 e.shake*=Math.exp(-dt*4.5);
 for(const q of e.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=14*dt;q.vx*=Math.exp(-dt*2);q.life-=dt;}e.parts=e.parts.filter(q=>q.life>0&&q.y<FH);
 return t<e.len;}
// Hintergrund: Gang aus Stein (dunkel), Sand, einmal je Aufnahme
function introBg(e){if(e.bg)return e.bg;const c=document.createElement('canvas');c.width=FW;c.height=FH;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#120d0a';g.fillRect(0,0,FW,FH);
 for(let y=0;y<e.by;y+=7){const off=(y/7&1)*9;for(let x=-off;x<FW;x+=18){const n=hsh(x*.37+y*1.91+e.seed%17);R(g,x+1,y+1,16,5,mixC('#2b211a','#3a2d22',n));R(g,x+1,y+5,16,1,'#1a130e');}}
 // Torbogen: schwarzer Gang hinter dem Bären
 g.fillStyle='#050302';g.beginPath();g.moveTo(14,e.by);g.lineTo(14,30);for(let i=0;i<=12;i++){const a=Math.PI+i/12*Math.PI;g.lineTo(Math.round(62+Math.cos(a)*48),Math.round(30+Math.sin(a)*24));}g.lineTo(110,e.by);g.closePath();g.fill();
 for(let i=0;i<=12;i++){const a=Math.PI+i/12*Math.PI,x=Math.round(62+Math.cos(a)*52),y=Math.round(30+Math.sin(a)*27);R(g,x-2,y-2,5,4,i&1?'#4a3a2c':'#3d3024');}
 for(let y=30;y<e.by;y+=5){R(g,10,y,4,4,'#3d3024');R(g,110,y,4,4,'#4a3a2c');}
 // Gitter des hochgezogenen Tors, nur die Spitzen ragen oben in den Bogen
 for(let x=22;x<104;x+=8)R(g,x,6+Math.round(Math.abs(x-62)*.18),2,6,'#1e1713');
 // Fackel rechts an der Wand
 R(g,142,34,3,12,'#3b2a1b');R(g,140,32,7,3,'#5a4632');
 for(let y=e.by;y<FH;y++){const q=(y-e.by)/Math.max(1,FH-e.by);g.fillStyle=mixC('#4a3824','#7a6040',cl(q*1.3));g.fillRect(0,y,FW,1);}
 for(let i=0;i<40;i++)R(g,hsh(i*3.3)*FW|0,e.by+(hsh(i*5.9)*(FH-e.by))|0,1,1,i&1?'#8a7050':'#3a2a1a');
 return e.bg=c;}
function introFace(e){const t=e.t,ra=e.roarAt??99,roar=ease((t-ra+.15)/.25)*(1-ease((t-ra-.95)/.35)),glare=ease((t-ra-.85)/.45),sniff=1-ease((t-1)/.3);
 const mouth=Math.max(.06+.06*Math.sin(t*3.1)*sniff,roar*(.86+.14*Math.sin(t*23)),glare*.22),lip=cl(.35+.65*Math.max(roar,glare)+.25*ease((t-.6)/.5));
 const he=sniff*(-.14+.06*Math.sin(t*2.6))+roar*.14-glare*.08,ear=-cl(.35+Math.max(roar,glare)+.2*ease((t-.6)/.5));
 return {he,ne:sniff*-.05,mouth,lip,ear,nx:3*Math.sin(t*5.5)*roar,ny:-1.5*roar,roar,glare};}
// Kamera: erst die ganze Gestalt im Tor, zum Brüllen fährt sie an den Kopf heran (der Bär wird dafür größer neu gezeichnet, nicht das Bild vergrößert)
function introCam(e,hx,hy){const ra=e.roarAt??9,z=1+1.15*ease((e.t-ra+.4)/.6),w=(z-1)/1.15;return {z,ox:w*(84-hx*z),oy:w*(50-hy*z)};}
function paintIntro(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,t=e.t,F=introFace(e);gOver=cvs(gOver,FW,FH);gBear=cvs(gBear,FW,FH);
 const A=e.A;A.over={he:F.he,ne:F.ne,mouth:F.mouth,lip:F.lip,ear:F.ear,nx:F.nx,ny:F.ny};A.mouthBlood=0;
 const R0=B.rig(A,t),C=introCam(e,e.bx+e.face*R0.hcx*e.su,e.by+R0.hcy*e.su),z=C.z,X=x=>x*z+C.ox,Y=y=>y*z+C.oy;
 const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;o.fillStyle='#120d0a';o.fillRect(0,0,FW,FH);
 o.drawImage(introBg(e),Math.round(C.ox),Math.round(C.oy),Math.round(FW*z),Math.round(FH*z));
 // Bär (eigene Ebene): aus dem Dunkel ins Fackellicht
 const q=gBear.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;const bx=Math.round(X(e.bx)),by=Math.round(Y(e.by)),k=e.k*z,su=e.su*z;let Rg=null;
 const headArt=e.NL?(c,pc,f)=>e.N.drawHead(c,e.NL,pc,f,0):null;q.save();try{Rg=B.draw(q,A,bx,by,k,e.face,{time:t,noShadow:true,px:1/k,headArt});}finally{q.restore();}
 q.globalCompositeOperation='source-atop';q.drawImage(furTex(e),bx-FW,by-FH*2);const dark=.78*(1-ease((t-.15)/1.3));if(dark>0){q.fillStyle=`rgba(5,3,2,${dark})`;q.fillRect(0,0,FW,FH);}
 // Fackellicht von rechts auf Schnauze, Brust und Pranken
 const fl=.75+.25*Math.sin(t*13)+.12*Math.sin(t*31),tx=X(143),ty=Y(30);const G=q.createRadialGradient(tx,ty,4,tx-30,ty+16,110*z);G.addColorStop(0,`rgba(255,150,60,${.32*fl})`);G.addColorStop(1,'rgba(255,120,40,0)');q.fillStyle=G;q.fillRect(0,0,FW,FH);
 q.globalCompositeOperation='source-over';
 o.fillStyle='rgba(0,0,0,.35)';o.fillRect(Math.round(bx-3*su),by-1,Math.round(6*su),Math.max(2,Math.round(2*z)));o.drawImage(gBear,0,0);
 // Augen glänzen im Fackellicht (böser Blick)
 if(Rg&&t>.8){const hs=A.SH.headS||1,ex=Math.round(bx+e.face*(Rg.hcx+2.6*hs)*su),ey=Math.round(by+(Rg.hcy-1.9*hs)*su),gl=cl(.35+.65*Math.max(F.glare,F.roar*.5))*(1-dark),d=Math.max(1,Math.round(z));
  if(gl>.05){o.fillStyle=`rgba(255,120,40,${.22*gl})`;o.fillRect(ex-2*d,ey-2*d,4*d,4*d);o.fillStyle=`rgba(255,214,120,${.85*gl})`;o.fillRect(ex,ey,d,d);}}
 // Flamme der Fackel, Staub
 R(o,tx-1,ty-1-fl*2*z,3*z,4*z,'#ffb347');R(o,tx,ty-3*z-fl*3*z,z,3*z,'#fff0b0');
 for(const p of e.parts)R(o,X(p.x),Y(p.y),p.s*z,p.s*z,p.c);
 const fade=1-ease(t/.5);if(fade>0){o.fillStyle=`rgba(0,0,0,${fade})`;o.fillRect(0,0,FW,FH);}
 if(F.roar>.6){o.fillStyle='rgba(255,230,200,.06)';o.fillRect(0,0,FW,FH);}
 // auf die Zeichenfläche: ganzzahlig vergrößert, Erschütterung beim Brüllen
 const s=Math.max(W/FW,H/FH),x0=Math.round(W/2-FW*s/2),y0=Math.round(H/2-FH*s/2),shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));
 finish(ctx,W,H,e,t-1.3);}
T.INTRO_LEN=INTRO_LEN;

// =====================================================================================================
// B6d TOD DES BÄREN (29.11.2026): kind:'death', eigene Sterbe-Nahaufnahme, wenn der Bär in der Arena stirbt.
// · TIER_SHOTS.play({kind:'death', bear:bär, attacker:töter|null, cause}) (bear = der Kämpfer aus BAER.K). Solange sie läuft, steht die Kampfzeit.
// · Echtes Tier als Maßstab: ein tödlich getroffener Bär läuft nicht weg und fällt nicht wie ein Brett. Er steht noch, schwankt, der Kopf sinkt, er hechelt
//   mit offenem Maul, Blut kommt aus dem Maul; dann knicken die Vorderläufe ein, er geht schwer auf die Brust (Sand stiebt), sackt flach auf die Seite,
//   der Kopf liegt im Sand. Die Flanken heben sich noch einige Male, immer flacher, ein letzter tiefer Atemzug mit Blutnebel, ein Zucken, Stille.
//   Das Auge wird stumpf, die Blutlache wächst unter dem Kopf.
// · Bild: der echte Bär aus dem Bären-Zeichner (BAER.draw mit Nahkopf BAER_NAH, Fell, alle Wunden aus der Arena, Fellsträhnen wie B6a), Haltungswechsel
//   über BAER.setMode (Stand → Liegen, kein Sprung, schwere Bären langsamer); das Flachsacken ist ein leichtes Stauchen und Neigen des Bärenbilds in der
//   kleinen Ebene (ganze Rasterkästchen bleiben). Maßstab einmal je Aufnahme ausgemessen: der ganze Bär passt ins Bild, große Sorten werden kleiner,
//   kleine etwas näher. Texte Englisch mit schwarzem Humor, je nach Töter (Mensch, Hund, Löwe, Bär, verblutet).
// Notausschalter: ?baerTod=0 (TIER_SHOTS.deathOff). Nur Darstellung, ändert keinen Kampfwert.
T.deathOff=false;try{if(new URLSearchParams(location.search).get('baerTod')==='0')T.deathOff=true;}catch{}
const killerOf=a=>!a?'none':a.bear?'bear':a.lion?'lion':a.dog?'dog':'man';
const DEATH_TITLE={man:['The bear is dead','Bear down for good'],dog:['Pulled down','The dogs win'],lion:['The lion keeps the crown','Cat over bear'],bear:['Bear eats bear','The bigger bear wins'],none:['Bled out','Bled dry']};
const DEATH_QUIP={man:['It took everything he had. The bear had more, just not enough.',"The crowd cheers. The bear's opinion is no longer requested."],
 dog:['A dozen small bites make one big funeral.','The dogs are very proud. Nobody will ask them to carry it.'],
 lion:['The king of beasts keeps the crown. Barely, and bleeding.','Two predators walked in. One leaves with a limp.'],
 bear:['Two bears enter. One bear eats.','Family matters, settled the old way.'],
 none:['No single blow did it. All of them did.','It walked on its own blood until there was not enough left to walk on.']};
T.deathText=function(o){const b=o.bear||o.victim,who=killerOf(o.attacker),sd=Math.abs((b?.bear?.seed||0)|0)+(o.attacker?.id?.length||0),name=b?.g?.name||b?.bear?.name||'The bear';
 const kn=o.attacker?.g?.name||(who==='dog'?'the dogs':who==='lion'?'the lion':who==='bear'?'the other bear':'');
 return {title:DEATH_TITLE[who][sd%2],line1:name+' dies'+(kn?'. Killed by '+kn:' in the sand')+':',line2:o.cause||b?.g?.cause||'',line3:DEATH_QUIP[who][(sd>>1)%2]};};
// Maßstab einmal ausmessen: Bär stehend zeichnen und die Umrisse lesen (nur beim Aufbau, nie je Bild)
function deathFit(A,headArt){const W=420,H=240,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',SOFT),k0=.5*B.CM;g.imageSmoothingEnabled=false;
 B.draw(g,A,W/2,H-30,k0,1,{time:0,noShadow:true,px:1/k0,headArt});const d=g.getImageData(0,0,W,H).data;let x0=W,x1=0,y0=H;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(d[(y*W+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;}
 const w=Math.max(10,x1-x0),h=Math.max(10,H-30-y0),f=cl(Math.min(118/w,60/h),.4,1.3);return {k:k0*f,cx:((x0+x1)/2-W/2)*f,f,w:w*f};}
const baseMake4=T.make;
T.make=function(o){if(o.kind!=='death')return baseMake4.apply(this,arguments);
 const b=o.bear||o.victim,D0=b.bear,{N,NL,D}=bearLook(b),A=B.actor(D,'stand');A.SH=b.fig?.SH||B.shapeOf(D0);A.facing=1;A.wounds=(b.wounds||[]).map(w=>({...w}));A.rate=1.1;
 const headArt=NL?(c,pc,f)=>N.drawHead(c,NL,pc,f,.2):null;let F;try{F=deathFit(A,headArt);}catch{F={k:.5*B.CM,cx:0,f:1,w:100};}
 const heavy=cl(D0.weight/400,.3,2),dLie=(1+.45*heavy)/A.rate,tb=1.0,tr=tb+dLie+.1,tl=tr+1.5,TX=T.deathText(o);
 const e={kind:'death',g:b.g,team:b.team,beast:{name:b.g?.name||D0.name||'The bear'},bear:b,A,NL,N,col:D.appearance.colors,face:1,att:o.attacker||null,who:killerOf(o.attacker),
  t:0,tb,dLie,tr,tl,len:tl+2.1,k:F.k,sz:A.P.sz,fit:F,bx:Math.round(84-F.cx),by:82,seed:(Math.random()*1e5)|0,ev:{},parts:[],shake:0,flash:0,pool:0,twitch:0,
  preview:!!o.preview,onEnd:o.onEnd||null,...TX};
 try{e.portrait=portrait(b,A,N,NL);}catch{e.portrait=null;}
 return e;};
const dsnd=(e,k)=>{try{B.playSound?.(k,e.bear.bear,true);}catch{}};
// Zustand: st Schwanken, roll Flachsacken, br Atmen (Stauchung), glaze Auge stumpf
function dstate(e){const t=e.t,roll=ease((t-e.tr)/.6),last=t-e.tl,glaze=ease((last-.15)/.8);
 const amp=t<e.tl?.022*(1-.5*ease((t-e.tr)/1.5)):0,br=amp*Math.sin((t-e.tr)*Math.PI*2*.75)+(last>-.45&&last<.9?.045*Math.sin(cl((last+.45)/1.35)*Math.PI):0);
 const st=1-ease((t-e.tb)/.4),lie=ease((t-e.tb)/e.dLie);
 const he=st*(-.14+.06*Math.sin(t*2.3))-lie*.3-roll*.25,mouth=t<e.tl?.3+.15*Math.sin(t*6.5)*(1-roll*.6)+.1*roll:.22+.25*Math.sin(cl((last+.45)/1.35)*Math.PI)*(last<.9?1:0);
 return {roll,br,glaze,st,lie,he,mouth,last,sway:st*Math.sin(t*3.6)*1.4,blood:cl(.12+t*.06,0,.4)};}
function deathStep(e,dt){e.t+=dt;const t=e.t,S=dstate(e),gx=e.bx+e.face*e.fit.w*.32;
 if(once(e,'pain',.3))dsnd(e,'pain');
 if(once(e,'buckle',e.tb)){B.setMode(e.A,'lie',e.tb);e.shake=.8;}
 if(once(e,'chest',e.tb+e.dLie*.75)){e.shake=2.5;dust(e,gx,e.by,8,.6);}
 if(once(e,'roll',e.tr+.5)){e.shake=2;dust(e,e.bx,e.by,10,.5);}
 if(once(e,'death',e.tr+.25))dsnd(e,'death');
 if(once(e,'mist',e.tl+.3)){const mx=e.mx??gx+8,my=e.my??e.by-4;for(let i=0;i<10;i++)e.parts.push({x:mx,y:my,vx:e.face*rnd(4,22),vy:-rnd(2,12),life:rnd(.4,.9),s:1,c:Math.random()<.5?'#8d1c13':'#b8352a'});}
 if(once(e,'twitch',e.tl+1.0))e.twitch=1;
 e.twitch=Math.max(0,e.twitch-dt*3);e.pool=cl((t-e.tr)/2.6);e.shake*=Math.exp(-dt*5);
 for(const q of e.parts){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=40*dt;q.vx*=Math.exp(-dt*2);q.life-=dt;if(q.y>e.by+1){q.y=e.by+1;q.vy=0;q.vx=0;}}e.parts=e.parts.filter(q=>q.life>0);
 return t<e.len;}
// Bildpunkt der Bärenebene durch Stauchen und Neigen (Drehpunkt an der Hüfte am Boden)
function dmap(e,S,x,y){const px=e.bx-e.face*e.fit.w*.3,py=e.by,sq=1-.17*S.roll+S.br,an=.05*S.roll*e.face,dx=x-px,dy=(y-py)*sq,c=Math.cos(an),s=Math.sin(an);return [px+dx*c-dy*s,py+dx*s+dy*c];}
function paintDeath(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,t=e.t,S=dstate(e),A=e.A;gOver=cvs(gOver,FW,FH);gBear=cvs(gBear,FW,FH);
 A.over={he:S.he,ne:-.1*S.lie,mouth:S.mouth,lip:.4+.3*S.st,ear:-.7};A.mouthBlood=0;
 const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;
 // Grund: dunkle Arena, Sand
 o.fillStyle='#0b0806';o.fillRect(0,0,FW,FH);for(let y=e.by-1;y<FH;y++){const q=(y-e.by)/Math.max(1,FH-e.by);o.fillStyle=mixC('#3d2c1c','#6e5638',cl(q*1.4));o.fillRect(0,y,FW,1);}
 for(let i=0;i<70;i++)R(o,hsh(i*3.1)*FW|0,e.by+(hsh(i*7.7)*(FH-e.by))|0,1,1,i&1?'#7d6646':'#2f2216');
 // Bär in eigener Ebene
 const q=gBear.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 const bx=Math.round(e.bx+S.sway+(e.twitch>0?Math.sin(t*60)*e.twitch:0)),by=e.by,k=e.k,su=k*e.sz,bl=S.blood;let Rg=null;
 const headArt=e.NL?(c,pc,f)=>e.N.drawHead(c,e.NL,pc,f,bl):null;q.save();try{Rg=B.draw(q,A,bx,by,k,e.face,{time:t,noShadow:true,px:1/k,headArt});}finally{q.restore();}
 q.globalCompositeOperation='source-atop';q.drawImage(furTex(e),bx-FW,by-FH*2);const dim=.12+.3*S.glaze;q.fillStyle=`rgba(8,6,10,${dim})`;q.fillRect(0,0,FW,FH);q.globalCompositeOperation='source-over';
 // Kopf (Maul) und Auge, durch dieselbe Stauchung
 const hs=A.SH.headS||1;let M0=[bx,by-6],E0=null;if(Rg){M0=dmap(e,S,bx+e.face*(Rg.hcx+9*hs)*su,by+(Rg.hcy+2*hs)*su);E0=dmap(e,S,bx+e.face*(Rg.hcx+2.6*hs)*su,by+(Rg.hcy-1.9*hs)*su);}e.mx=M0[0];e.my=M0[1];
 // Blutlache unter dem Kopf (wächst), Schatten, dann der Bär
 if(e.pool>0){const cx=Math.round(M0[0]-e.face*4),rx=2+e.pool*16*e.fit.f,ry=Math.max(1,rx*.28);for(let y=-Math.ceil(ry);y<=Math.ceil(ry);y++)for(let x=-Math.ceil(rx);x<=Math.ceil(rx);x++){const d=(x*x)/(rx*rx)+(y*y)/(ry*ry);if(d>1||d>.75&&hsh(e.seed+x*5+y*11)<.5)continue;R(o,cx+x,e.by+1+y,1,1,d<.35?'#4a120d':'#5d1a12');}}
 o.fillStyle='rgba(0,0,0,.35)';o.fillRect(Math.round(e.bx-e.fit.w*.45),by-1,Math.round(e.fit.w*.9),2);
 const px=e.bx-e.face*e.fit.w*.3,sq=1-.17*S.roll+S.br,an=.05*S.roll*e.face;o.save();o.translate(px,by);o.rotate(an);o.scale(1,sq);o.translate(-px,-by);o.drawImage(gBear,0,0);o.restore();
 // Auge: im Leben ein Glanzpunkt, dann stumpf und grau
 if(E0){const ex=Math.round(E0[0]),ey=Math.round(E0[1]);if(S.glaze<.95)R(o,ex,ey,1,1,`rgba(255,226,170,${.7*(1-S.glaze)})`);if(S.glaze>0){o.globalAlpha=S.glaze;R(o,ex-1,ey,2,1,'#7f8486');R(o,ex,ey-1,1,1,'#9aa0a2');o.globalAlpha=1;}}
 // Blut aus dem Maul tropft in den Sand
 if(t>.4){const n=Math.min(10,Math.round((e.by-M0[1])));for(let i=0;i<n;i++)if((i+((t*6)|0))%3===0)R(o,M0[0],M0[1]+i,1,1,'#8d1c13');}
 for(const p of e.parts)R(o,p.x,p.y,p.s,p.s,p.c);
 if(S.glaze>0)o.drawImage(vign(FW,FH,.22*S.glaze),0,0);
 const zoom=1+.06*ease(t/e.len),s=Math.max(W/FW,H/FH)*zoom,x0=Math.round(W/2-FW*s/2),y0=Math.round(H/2-FH*s/2),shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));
 finish(ctx,W,H,e,t-1.2);}
T.DEATH_KINDS=['man','dog','lion','bear','none'];
let OWN_DRAG=null,OWN_BODEN=null;
// ---------------------------------------------------------------- B3d2 DRAG (01.12.2026): Nahaufnahme zum Beinbiss und Rückwärtszerren aus B3d1
// Gebaut wie „Drag“ der Katzen (KA3g2, katze-shots.js, Wunsch Thomas 01.12.2026: keine neu gemalten Figuren, wie die Löwen-Version): echte Figuren im Maßstab der Arena.
// · TIER_SHOTS.play({kind:'drag', bear:bär, victim:gladiator, part:'lsh'|'rsh'|'lt'|'rt', shake}) (bear = der Kämpfer aus BAER.K). Startet in dem Bild, in dem der
//   Gladiator in der Arena nach hinten kippt (stepBein, Wechsel in Phase 2 bzw. 3), und läuft GLEICHZEITIG mit der Arena: die Kampfzeit steht dabei NICHT
//   (e.live, baer-kampf.js lässt M.fixedStep weiterlaufen). Jedes Bild liest den Zustand der Arena (Lage, Zugrichtung, Ruck, Gegenwehr b.wehr, Krallen
//   b.clawUntil) und endet, wenn der Zug in der Arena endet (dann 0,6 s Ausblenden). Gleiche Richtung: gezeichnet in Weltrichtung, nichts gespiegelt.
// · Bild 208 × 135, Seitenansicht in Augenhöhe des Sands, ein Bildpunkt je Arena-Bildpunkt, ganzzahlig vergrößert (Bär und Mann im Maßstab der Arena).
//   Die Kamera folgt dem Paar; Sand (vier Tiefen), Arenawand (langsamer, weiter weg) und Schleifspur laufen dadurch in Zugrichtung durchs Bild, jeder Ruck
//   ist als Sprung des Hintergrunds, Ruck des Bärenkopfs, Wackeln und Staubwolke zu sehen.
// · Der Bär: die echte Figur der Arena (b.fig, BAER.draw) in genau ihrer Haltung (beinOver: Vorderpranken gestemmt, Kopf tief, Ruck aus Hals und Nacken).
// · Der Mann: die echte Figur des Spiels (Rüstung, Haut, Helm; M.renderLudusActors) flach auf dem Rücken über den Liegen-Anschluss M.fallFx.pose (wie Katze und
//   Stier): das gepackte Bein gestreckt zum Maul hochgezogen, das freie Bein tritt, wenn er in der Arena tritt, die Hände über dem Kopf greifen in den Sand und
//   ziehen Rinnen (beim Krallen graben sie sich ein), beim Stich krümmt er sich hoch. Eigener Zufall: die Nahaufnahme verändert den Kampf nicht.
// Notausschalter ?baerDrag=0 (TIER_SHOTS.dragOff), alle ?baerNah=0. Nur Darstellung, ändert keinen Kampfwert.
T.dragOff=false;try{if(new URLSearchParams(location.search).get('baerDrag')==='0')T.dragOff=true;}catch{}
{
const DFW=208,DFH=135,DZ=1,DGY=92,DTAIL=.6,DTW=480,DWALL=50;
let rs=0x7f4a7c15;const rr=()=>{rs=(rs+0x6D2B79F5)>>>0;let x=Math.imul(rs^rs>>>15,rs|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296;},rn=(a,b)=>a+rr()*(b-a),lerp=(a,b,t)=>a+(b-a)*t;
const act=id=>M.s.battle?.actors?.find(a=>a.id===id)||null;
const LEGN={lsh:'left calf',rsh:'right calf',lt:'left thigh',rt:'right thigh'},DTITLE=['Dragged by the leg','Feet first','Reverse gear','Taken for a walk'];
const DQUIP=['bears drag elk calves into the bushes. He is about the same size.','one jerk at a time. Bears are patient with food.','the sand is not on his side.','he claws at the sand. The sand does not care.'];
let gDrag=null;
// Haltung des Gezogenen (Liegen-Anschluss des Spiels, Körpermaß wie stier-kampf.js und katze-shots.js): p[0] quer (auf dem Rücken: nach oben), p[1] längs (Füße 0, Hüfte −26, Kopf −62)
const figS=V=>(V.g.height||180)/180*1.14,wideOf=V=>cl(.85+(V.g.weight||80)/420,.98,1.18)*(V.g.statureWide||1);
const bgX=(t,py)=>({tx:12,ty:5-py,c:Math.cos(t),s:Math.sin(t),t}),bgW=(X,p)=>[X.tx+X.c*p[0]-X.s*p[1],X.ty+X.s*p[0]+X.c*p[1]];
function knee(h,x,y){const dx=x-h.x,dy=y-h.y,d=cl(Math.hypot(dx,dy),.01,31.95),a=Math.atan2(dy,dx),th=Math.acos(cl(d/32,-1,1));return {x:h.x+Math.cos(a-th)*16,y:h.y+Math.sin(a-th)*16};}
function fxOf(e){const F=e.fx||(e.fx={S:false,C:false,hold:false,sh:1,T:null,P:null,hx:0,hy:0,
  lift(){return F.T.ty;},tilt(){return F.T.t;},tx(){return F.T.tx;},lean(){return F.P.l;},
  leg(side,hip,foot,kn){const p=side==='l'?F.P.fL:F.P.fR;let fx=p[0],fy=p[1];const dx=fx-hip.x,dy=fy-hip.y,dd=Math.hypot(dx,dy);if(dd>31.4){fx=hip.x+dx*31.4/dd;fy=hip.y+dy*31.4/dd;}
   const k=knee(hip,fx,fy);foot.x=fx;foot.y=fy;kn.x=k.x;kn.y=k.y;return 0;},
  hands(m,o,wa,sh){const out={m,o,a:.1-F.T.t};for(const [k,sd,p] of [['m','r',F.P.hM],['o','l',F.P.hO]]){const r=sh[sd];let x=p[0],y=p[1];const dx=x-r.x,dy=y-r.y,dd=Math.hypot(dx,dy);if(dd>27){x=r.x+dx/dd*27;y=r.y+dy/dd*27;}out[k]={x,y};}return out;}});
 F.P=e.P;F.T=bgX(e.P.t,e.P.py);F.hx=e.P.h[0];F.hy=e.P.h[1];F.sh=cl(Math.abs(F.P.t)/1.1,0,1);return F;}
// Anschluss nur für die Figur dieser Nahaufnahme (a._ldFx, dieselbe Kennung wie bei den Katzen); alles andere geht an den bisherigen Anschluss
let drawing=false;
function hookFall(){const F0=M.fallFx;if(F0?.ldDrag)return;const W=Object.create(F0||null);
 Object.defineProperties(W,{ldDrag:{value:1},on:{get(){return drawing||!!F0?.on;}},active:{get(){return F0?F0.active:true;}}});
 W.pose=function(a,t){if(a?._ldFx)return a._ldFx;return F0?.on?F0.pose(a,t):null;};W.busy=function(a){return !!a?._ldFx||!!F0?.busy?.(a);};W.onDown=function(a){F0?.onDown?.(a);};M.fallFx=W;}
function bodyW(e,p){const X=bgX(e.P.t,e.P.py),q=bgW(X,p),V=e.Vc;return {x:e.ax+e.mf*figS(V)*wideOf(V)*q[0],y:e.ay+figS(V)*q[1]};}
const legPt=(P,side,k)=>{const f=side==='l'?P.fL:P.fR;return [f[0]*k,lerp(-26,f[1],k)];};
// Maul des Bären in der Arena (wie mawWorld in baer-kampf.js, aus dem Gerüst dieses Bilds): x und Höhe über dem Sand
function maw(b,t){const fig=b.fig,SH=fig.SH||B.shapeOf(fig.bear),hs=SH.headS||1,f=B.facing(fig),s=(b.P?.sz||1)*B.K.SCALE,R=B.rig(fig,t),he=R.he||0;
 return {x:b.x+f*(R.hcx+Math.cos(he)*11*hs)*s,y:b.y,z:-(R.hcy-Math.sin(he)*11*hs+1.6*hs)*s};}
const baseMake5=T.make;
T.make=function(o){if(o.kind!=='drag')return baseMake5.apply(this,arguments);
 const b=o.bear,V=o.victim,part=LEGN[o.part]?o.part:'lsh',{N,NL,D}=bearLook(b),A=B.actor(D,'stand');A.SH=b.fig?.SH||B.shapeOf(b.bear);
 const seed=((M.s.battle?.time||0)*977+String(b.id).length*131+(b.bear?.seed||7))%1e5|0,bn=b.g?.name||'The bear',vn=V.g?.name||'him',shake=!!o.shake;
 const e={kind:'drag',live:true,bear:b,bid:b.id,vid:V.id,victim:V,g:V.g,team:V.team,part,limb:part,side:part[0],k:part.length===3?.35:.7,seed,t:0,len:9,end:null,preview:!!o.preview,onEnd:o.onEnd||null,
  beast:{name:bn},parts:[],shake:0,flash:0,ev:{},yk:b.cyc,wehrT:b.wehr?.t,kick:-9,stab:-9,brake:0,brk:false,
  title:shake?'Shaken by the leg':DTITLE[seed%DTITLE.length],line1:shake?`${bn} has ${vn} by the ${LEGN[part]} and shakes:`:`${bn} drags ${vn} backwards by the ${LEGN[part]}:`,
  line3:shake?'too light to haul him. Not too light to chew.':DQUIP[seed%DQUIP.length],
  P:{t:-1.36,py:0,l:0,h:[0,0],fL:[0,0],fR:[9,-13],hM:[-1,-71],hO:[-1,-68]},cx:null,cy:null,vx:0};
 try{e.portrait=portrait(b,A,N,NL);}catch{e.portrait=null;}
 dupdate(e,0);e.h0=e.hands.map(h=>({...h}));e.p0={...e.pel};return e;};
// Ruck wie beinOver in baer-kampf.js: Kopf und Nacken reißen schnell hoch und zurück (0 … 1)
const pulseOf=b=>{if(b.mode!=='bein'||b.phase!==2)return 0;const c=((b.clock||0)%.5)/.5;return c<.22?ease(c/.22):1-ease((c-.22)/.78);};
function dupdate(e,dt){const b=e.bear,V=act(e.vid)||e.Vc,bt=M.s.battle,tt=bt?.time||0,fc=B.facing(b.fig),pulse=pulseOf(b),t=e.t;e.Vc=V;e.fc=fc;e.f=fc;e.mf=-fc;// sein Kopf zeigt vom Bären weg
 // Gegenwehr der Arena: Tritt, Stich, in den Sand krallen
 const W=b.wehr;if(W&&W.t!==e.wehrT){e.wehrT=W.t;if(W.k==='kick')e.kick=t;else if(W.k==='stab')e.stab=t;}
 const brk=tt<(b.clawUntil||0);if(brk&&!e.brk)e.brake=t;e.brk=brk;
 const P=e.P,ki=t-e.kick,si=t-e.stab,ss=si>=0&&si<.5?Math.sin(Math.PI*si/.5):0;
 P.t=-1.36-.04*pulse+.34*ss;P.py=0;P.l=0;P.h=[.6*Math.sin(t*7.3),-1.8*pulse+.8*ss];
 const free=e.side==='l'?'fR':'fL',ku=ki>=0&&ki<.55?ki/.55:1,pull=ku<.45?ease(ku/.45):1-ease((ku-.45)/.55);
 P[free]=ku<.45?[lerp(-1.5,9,pull),lerp(1,-13,pull)]:[lerp(-1.5,lerp(5,9,pull),Math.min(1,pull*1.6)),lerp(1,lerp(4,-13,pull),Math.min(1,pull*1.6))];
 const cyc=(h,ph)=>{const u=((t*1.9+ph)%1+1)%1,re=u<.35,k=ease(re?u/.35:(u-.35)/.65);return re?[lerp(-2,3,Math.sin(k*Math.PI)),lerp(-66,-77,k)]:[-2.5,lerp(-77,-66,k)];};
 const dig=brk?ease((t-e.brake)/.15):0;let hM=cyc(0,0),hO=cyc(1,.5);hM=[lerp(hM[0],-3.5,dig),lerp(hM[1],-74,dig)];hO=[lerp(hO[0],-3.5,dig),lerp(hO[1],-71,dig)];
 P.hM=[lerp(hM[0],13,ss),lerp(hM[1],-28,ss)];P.hO=hO;
 // Maul des Bären (Arena): dort liegt das gepackte Bein; daraus Hubhöhe des Beins und Lage des Körpers
 const mw=maw(b,tt),my=b.y-mw.z,gs=e.side==='l'?'fL':'fR',S=figS(V),X=bgX(P.t,P.py);
 P[gs]=[0,0];const p1=legPt(P,e.side,e.k)[1],need=((my-V.y)/S-X.ty-X.c*p1)/X.s;
 P[gs]=[cl(need/e.k,0,24),.5];e.ay=V.y;const q=bgW(X,legPt(P,e.side,e.k));e.ax=mw.x-e.mf*S*wideOf(V)*q[0];
 e.pel=bodyW(e,[0,-30]);e.head=bodyW(e,[0,-64]);e.hands=[bodyW(e,[0,P.hM[1]]),bodyW(e,[0,P.hO[1]])].map((w,i)=>({x:w.x,y:V.y+(i?-1.5:1.5)}));e.hipW=e.pel.x;
 // Kamera: Mitte zwischen Bär und Kopf des Gezogenen, etwas weich (so ruckt das Paar sichtbar gegen den Hintergrund)
 const tx=(b.x+e.head.x)/2+fc*12,ty=(b.y+V.y)/2;if(e.cx==null){e.cx=tx;e.cy=ty;e.px=V.x;}const k=cl(dt*9);e.cx+=(tx-e.cx)*k;e.cy+=(ty-e.cy)*k;e.camW=e.cx;
 e.vx=dt>0?lerp(e.vx,(e.pel.x-(e.lp??e.pel.x))/dt,cl(dt*10)):0;e.lp=e.pel.x;}
function ddust(e,x,y,n,dir,up=1,big=0){for(let i=0;i<n;i++)e.parts.push({x:x+rn(-4,4),y:y+rn(-2,2),z:rn(0,2),vx:dir*rn(10,38)+rn(-8,8),vz:rn(8,26)*up,life:rn(.45,1.1)+big*.5,s:rr()<.3+big*.3?2:1,c:['#c9a46c','#a8834f','#e0c48e','#8a6a40'][i%4]});}
function dragStep(e,dt){e.t+=dt;const b=e.bear,V=act(e.vid);
 if(e.end==null){if(!b||b.g.dead||b.mode!=='bein'||b.phase<2||!V||b.victim!==V.id||V.g.dead||M.s.battle?.actors?.indexOf(b)<0){e.end=e.t;e.len=e.t+DTAIL;
   const why=b?.beinEnd,m=Math.round((b?.beinLen||0)/42*10)/10;e.line3=V?.g?.dead?'he stops kicking. The bear does not stop pulling.':why==='free'?'a kick to the snout. The bear lets go. For now.':why==='wall'?'the wall ends the trip. Not the bear.':why==='shake'?'it lets the leg drop and looks for a better handle.':m>0?'dropped '+m+' m from where he fell. Feet first.':e.line3;}
  else e.len=e.t+9;}
 if(e.end!=null&&e.t>=e.len)return false;
 if(e.end==null)dupdate(e,dt);
 const fc=e.fc,back=fc;// Staub fliegt nach hinten (zum Kopfende, weg vom Bären)
 if(e.end==null&&b.phase===2&&b.cyc!==e.yk){e.yk=b.cyc;e.shake=1;e.rucks=(e.rucks||0)+1;ddust(e,e.pel.x,e.Vc.y,9,back,1.2,1);for(const h of e.hands)ddust(e,h.x,h.y,4,back,.8);ddust(e,b.x-fc*14,b.y,3,-fc,.6);}
 if(e.end==null&&Math.abs(e.vx)>12&&rr()<dt*Math.abs(e.vx)*.25){ddust(e,e.pel.x+back*rn(0,12),e.Vc.y,1,back,.5);if(rr()<.5)ddust(e,e.hands[rr()<.5?0:1].x,e.Vc.y,1,back,.4);}
 if(e.end==null&&e.brk&&rr()<dt*14)for(const h of e.hands)ddust(e,h.x,h.y,1,back,1.1);
 e.shake*=Math.exp(-dt*6);
 for(const q of e.parts){q.x+=q.vx*dt;q.z+=q.vz*dt;q.vz-=40*dt;q.vx*=Math.exp(-dt*2.5);if(q.z<0){q.z=0;q.vz=0;q.vx*=.5;}q.life-=dt;}e.parts=e.parts.filter(q=>q.life>0);
 return true;}
// Hintergrund: Arenawand und Sand, je Schicht ein Streifen von 480 Bildpunkten, der sich wiederholt (einmal je Nahaufnahme)
const BANDS=[[DWALL,66,.72],[66,82,.86],[82,100,1],[100,DFH,1.18]];
function dlayers(e){if(e.L)return e.L;const sd=e.seed%53,wall=document.createElement('canvas');wall.width=DTW;wall.height=DWALL;const g=wall.getContext('2d');
 R(g,0,0,DTW,DWALL,'#1a120d');for(let x=0;x<DTW;x+=6)R(g,x,9,2,9,'#2c2119');R(g,0,8,DTW,2,'#3a2c20');R(g,0,18,DTW,2,'#4a3a2a');
 for(let y=20,r=0;y<DWALL-2;y+=7,r++){let x=-(r&1)*9;while(x<DTW){const w=13+Math.round(hsh(sd+x*.31+r*7.7)*9),n=hsh(x*.73+r*3.1+sd);R(g,x+1,y+1,w-1,6,mixC('#6b5a45','#86735a',n));R(g,x+1,y+6,w-1,1,'#4a3b2c');R(g,x+1,y+1,w-1,1,mixC('#8f7c61','#a08c70',n));x+=w;}}
 R(g,0,20,DTW,1,'#2a2018');R(g,0,DWALL-3,DTW,3,'#3e3124');
 for(const gx of [70,330]){R(g,gx,26,40,DWALL-26,'#0b0806');for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI;R(g,Math.round(gx+20+Math.cos(a)*22),Math.round(34+Math.sin(a)*10),4,3,i&1?'#5a4a38':'#4d3f2f');}for(let x=gx+4;x<gx+38;x+=6)R(g,x,30,2,DWALL-31,'#231a13');}
 for(const fx of [200,450]){R(g,fx,30,3,8,'#2e2117');R(g,fx-2,28,7,3,'#5a4632');}
 const sand=document.createElement('canvas');sand.width=DTW;sand.height=DFH;const q=sand.getContext('2d');
 for(let y=DWALL;y<DFH;y++){const u=(y-DWALL)/(DFH-DWALL);R(q,0,y,DTW,1,mixC('#9c7a4c','#c49d64',cl(u*1.15)));}
 R(q,0,DWALL,DTW,2,'#6d5536');R(q,0,DWALL+2,DTW,1,'#86683f');
 for(let i=0;i<900;i++){const y=DWALL+3+Math.floor(Math.pow(hsh(i*1.7+sd),.8)*(DFH-DWALL-3)),u=(y-DWALL)/(DFH-DWALL),x=Math.floor(hsh(i*3.13+sd*.7)*DTW),n=hsh(i*9.1);
  if(n<.55)R(q,x,y,1,1,mixC('#8a6a40','#b89060',hsh(i)));else if(n<.8)R(q,x,y,1,1,'#e2c890');else if(n<.95){const w=1+Math.round(u*2);R(q,x,y,w+1,w,'#7a6040');R(q,x,y,w,1,'#cdb07a');}else R(q,x,y,2+Math.round(u*3),1,'#a07c4c');}
 return e.L={wall,sand};}
function dstrip(o,src,sy,h,off){let x=-(((off%DTW)+DTW)%DTW);while(x<DFW){o.drawImage(src,0,sy,DTW,h,Math.round(x),sy,DTW,h);x+=DTW;}}
const SX=(e,x)=>DFW/2+(x-e.cx)*DZ,SY=(e,y)=>DGY+(y-e.cy)*DZ;
// Schleifspur: die echte aus der Arena (b.spur, liegt fest im Sand und läuft mit), dazu die Rinnen der Finger vom Anfang des Zugs bis zu den Händen
function dtrail(o,e){const tt=M.s.battle?.time||0,y=Math.round(SY(e,e.Vc?.y??e.cy));for(const p of e.bear.spur||[]){const age=tt-p.t;if(age>30)continue;const x=Math.round(SX(e,p.x));if(x<-4||x>DFW+4)continue;o.globalAlpha=cl(1-age/30);
  R(o,x-2,y+1,4,3,'#7d673f');R(o,x-2,y+2,4,1,'#5e4b2c');R(o,x-2,y,4,1,'#d8bc84');R(o,x-2,y+4,4,1,'#b09060');}o.globalAlpha=1;
 e.hands.forEach((h,i)=>{const hx=SX(e,h.x),h0=SX(e,e.h0[i].x),hy=Math.round(SY(e,h.y))+2,l=Math.min(hx,h0),r=Math.max(hx,h0);if(r-l<1)return;for(const d of [-1,1])R(o,l,hy+d,r-l,1,'#6d5634');R(o,l,hy-2,r-l,1,'#dcc28c');});}
function dragPaint(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,b=e.bear,V=e.Vc,t=e.t,fc=e.fc;gDrag=cvs(gDrag,DFW,DFH);const o=gDrag.getContext('2d',SOFT),L=dlayers(e);
 o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;
 dstrip(o,L.wall,0,DWALL,e.cx*DZ*.55);for(const [y0,y1,f] of BANDS)dstrip(o,L.sand,y0,y1-y0,e.cx*DZ*f);
 dtrail(o,e);
 // Mann: echte Figur des Spiels in der Haltung dieses Bilds (eigene Kennung, damit kein fertiges Liegebild der Arena genommen wird)
 hookFall();const cl0={...V,id:'b3d2-'+V.id,a:fc>0?Math.PI:0,fallSide:-1,_ldFx:fxOf(e),x:0,y:0,moveSpeed:0,gaitSpeed:0,draggedBy:null,grabbedBy:null,lift:null,pinnedBy:null};
 drawing=true;o.save();try{o.translate(Math.round(SX(e,e.ax)),Math.round(SY(e,e.ay)));o.scale(DZ/.6,DZ/.6);M.renderLudusActors(o,[cl0]);}catch(err){e.err=String(err);}finally{o.restore();drawing=false;}
 for(const h of e.hands){const x=Math.round(SX(e,h.x)),y=Math.round(SY(e,h.y)),w=e.brk?4:2;R(o,x+(fc>0?2:-2-w),y,w,1,'#d9bd86');R(o,x+(fc>0?2:-2-w),y+1,w+1,1,'#8f7146');}
 // Bär: die Figur der Arena in genau ihrer Haltung
 o.save();try{B.draw(o,b.fig,Math.round(SX(e,b.x)),Math.round(SY(e,b.y)),B.K.SCALE*DZ,1,{time:M.s.battle?.time||t});}catch(err){e.err=String(err);}finally{o.restore();}
 for(const p of e.parts){const a=cl(p.life/.5);o.globalAlpha=.55+.45*a;R(o,SX(e,p.x),SY(e,p.y)-p.z*DZ,p.s,p.s,p.c);}o.globalAlpha=1;
 const pl=pulseOf(b);if(pl>.5&&e.end==null){o.fillStyle=`rgba(230,200,150,${.12*(pl-.5)})`;for(let i=0;i<6;i++)o.fillRect(0,DGY+8+i*7+Math.round(hsh(i+Math.floor(t*12))*5),DFW,1);}
 const sc=Math.max(W/DFW,H/DFH),x0=Math.round(W/2-DFW*sc/2),y0=Math.round(H/2-DFH*sc/2),shx=Math.round(rn(-1,1)*e.shake*sc*.9),shy=Math.round(rn(-1,1)*e.shake*sc*.5);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gDrag,0,0,DFW,DFH,x0+shx,y0+shy,Math.round(DFW*sc),Math.round(DFH*sc));
 finish(ctx,W,H,e,t-.3);}
T.DRAG_LEGS=Object.keys(LEGN);T.BAER_DRAG={DFW,DFH,DZ,DTAIL};
OWN_DRAG=[dragStep,dragPaint];

// ---------------------------------------------------------------- B3d3: Nahaufnahmen der Abwehr am Boden („Arms over the face“, „Kicking at the bear“)
// · TIER_SHOTS.play({kind:'boden', bear:bär, victim:mensch, how:'cover'|'kick'}) aus baer-kampf.js, wenn der Liegende unter dem Bären die Arme vor das Gesicht
//   nimmt bzw. nach ihm tritt (einmal je Liegen). Läuft wie „Drag“ GLEICHZEITIG mit der Arena (e.live): jedes Bild liest die Haltung der Arena (V.bgP aus der
//   gemeinsamen Gladiator-Datei dist/gladiator-boden.js), Bär und Mann sind die echten Figuren, nur näher (gleiche Richtung, gleicher Augenblick).
// · Bühne wie „Drag“ (Arenawand, Sand), Kamera fest zwischen Kopf des Bären und Kopf bzw. Füßen des Mannes, beim Biss in die Unterarme Wackeln und Blut,
//   beim Tritt Sand von den Fersen. Endet, wenn er die Haltung in der Arena aufgibt (dann 0,6 s Ausblenden). Notausschalter ?baerBoden=0 (Arena) bzw.
//   TIER_SHOTS.bodenOff (nur die Nahaufnahme). Nur Darstellung, ändert keinen Kampfwert.
T.bodenOff=false;try{if(new URLSearchParams(location.search).get('baerBodenNah')==='0')T.bodenOff=true;}catch{}
const BTITLE={cover:['Arms over the face','Curled up','Forearms first'],kick:['Kicking at the bear','Both feet','Get off me']};
const BQUIP={cover:['forearms are cheaper than faces. Slightly.','he makes himself small. The bear is not fooled by size.','the arms hold. The arms are also on the menu.'],
 kick:['the bear takes it as an invitation.','both heels, full force. The bear blinks.','he kicks like a mule. The bear eats mules.']};
const baseMake6=T.make;
T.make=function(o){if(o.kind!=='boden')return baseMake6.apply(this,arguments);
 const b=o.bear,V=o.victim,how=o.how==='kick'?'kick':'cover',{N,NL,D}=bearLook(b),A=B.actor(D,'stand');A.SH=b.fig?.SH||B.shapeOf(b.bear);
 const seed=((M.s.battle?.time||0)*977+String(b.id).length*131+(b.bear?.seed||7))%1e5|0,bn=b.g?.name||'The bear',vn=V.g?.name||'He';
 const e={kind:'boden',live:true,how,bear:b,bid:b.id,vid:V.id,victim:V,g:V.g,team:V.team,seed,t:0,len:9,end:null,preview:!!o.preview,onEnd:o.onEnd||null,beast:{name:bn},parts:[],shake:0,flash:0,ev:{},
  title:BTITLE[how][seed%3],line1:how==='kick'?`${vn} kicks out at ${bn} with both feet:`:`${vn} curls up under ${bn}, arms locked over his face:`,line3:BQUIP[how][seed%3],
  z:how==='kick'?1.35:1.6,cx:null,cy:null,off:0,bt:b.ticks,kh:-1};
 try{e.portrait=portrait(b,A,N,NL);}catch{e.portrait=null;}bupdate(e,0);return e;};
function bupdate(e,dt){const b=e.bear,V=act(e.vid)||e.Vc;e.Vc=V;const GBd=window.GLADI_BODEN,w=V?.bgP&&GBd?GBd.world(V):null;if(w)e.w=w;if(!e.w)return;
 // Kamera: Mitte zwischen Kopf des Bären und dem Kopf (Arme) bzw. den Füßen (Tritt) des Mannes, weich nachgeführt
 const mw=maw(b,M.s.battle?.time||0),tgt=e.how==='kick'?{x:(e.w.fL.x+e.w.fR.x)/2,y:(e.w.fL.y+e.w.fR.y)/2}:e.w.head,tx=(mw.x+tgt.x)/2,ty=(b.y-mw.z+tgt.y)/2+6;
 if(e.cx==null){e.cx=tx;e.cy=ty;}const k=cl(dt*6);e.cx+=(tx-e.cx)*k;e.cy+=(ty-e.cy)*k;}
function bodenStep2(e,dt){e.t+=dt;const b=e.bear,V=act(e.vid),g=V?.bg;
 if(e.end==null){const keep=b&&!b.g.dead&&V&&V._bgOn&&g&&(g.kind===e.how||g.kind==='cover'||g.kind==='kick')&&M.s.battle?.actors?.indexOf(b)>=0;
  if(!keep||e.t>8){e.end=e.t;e.len=e.t+DTAIL;e.line3=V?.g?.dead?'and then the arms stop moving.':!V?._bgOn?'he gets his feet back under him. For now.':e.line3;}else e.len=e.t+9;}
 if(e.end!=null&&e.t>=e.len)return false;
 if(e.end==null){bupdate(e,dt);
  if(b.ticks!==e.bt&&b.mode==='pin'){e.bt=b.ticks;e.shake=1;const h=e.w.head;for(let i=0;i<5;i++)e.parts.push({x:h.x+rn(-4,4),y:h.y+rn(-2,2),z:rn(2,8),vx:rn(-20,20),vz:rn(5,25),life:rn(.5,1),s:rr()<.4?2:1,c:i%2?'#8d1c13':'#b0281c'});}
  if(g?.kind==='kick'&&g.kh!=null&&g.kh!==e.kh){e.kh=g.kh;e.shake=.6;e.kicks=(e.kicks||0)+1;const f={x:(e.w.fL.x+e.w.fR.x)/2,y:V.y};ddust(e,f.x,f.y,7,Math.sign(b.x-f.x)||1,1,1);}}
 e.shake*=Math.exp(-dt*7);
 for(const q of e.parts){q.x+=q.vx*dt;q.z+=q.vz*dt;q.vz-=40*dt;q.vx*=Math.exp(-dt*2.5);if(q.z<0){q.z=0;q.vz=0;q.vx*=.5;}q.life-=dt;}e.parts=e.parts.filter(q=>q.life>0);
 return true;}
let gBoden=null;
function bodenPaint(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,b=e.bear,V=e.Vc,t=e.t,Z=e.z;gBoden=cvs(gBoden,DFW,DFH);const o=gBoden.getContext('2d',SOFT),L=dlayers(e);
 o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;o.clearRect(0,0,DFW,DFH);
 const X=x=>DFW/2+(x-e.cx)*Z,Y=y=>DGY-10+(y-e.cy)*Z;
 dstrip(o,L.wall,0,DWALL,e.cx*Z*.55);for(const [y0,y1,f] of BANDS)dstrip(o,L.sand,y0,y1-y0,e.cx*Z*f);
 // Mann: echte Figur des Spiels in der Haltung der Arena (Anschluss der gemeinsamen Gladiator-Datei), Bär: echte Figur der Arena; wer weiter vorn steht, zuletzt
 const man=()=>{if(!V)return;window.GLADI_BODEN?.hook();const c0={...V,id:'b3d3-'+V.id,x:0,y:0,moveSpeed:0,gaitSpeed:0,draggedBy:null,grabbedBy:null,lift:null,pinnedBy:null};
  drawing=true;o.save();try{o.translate(Math.round(X(V.x)),Math.round(Y(V.y)));o.scale(Z/.6,Z/.6);M.renderLudusActors(o,[c0]);}catch(err){e.err=String(err);}finally{o.restore();drawing=false;}};
 const bear=()=>{o.save();try{B.draw(o,b.fig,Math.round(X(b.x)),Math.round(Y(b.y)),B.K.SCALE*Z,1,{time:M.s.battle?.time||t});}catch(err){e.err=String(err);}finally{o.restore();}};
 if(V&&V.y>b.y){bear();man();}else{man();bear();}
 for(const p of e.parts){const a=cl(p.life/.5);o.globalAlpha=.55+.45*a;R(o,X(p.x),Y(p.y)-p.z*Z,p.s,p.s,p.c);}o.globalAlpha=1;
 const sc=Math.max(W/DFW,H/DFH),x0=Math.round(W/2-DFW*sc/2),y0=Math.round(H/2-DFH*sc/2),shx=Math.round(rn(-1,1)*e.shake*sc*.9),shy=Math.round(rn(-1,1)*e.shake*sc*.5);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gBoden,0,0,DFW,DFH,x0+shx,y0+shy,Math.round(DFW*sc),Math.round(DFH*sc));
 finish(ctx,W,H,e,t-.3);}
OWN_BODEN=[bodenStep2,bodenPaint];
}
// ---------------------------------------------------------------- Umleitungen (nur für kind:'hurt', 'fang', 'intro', 'death', 'drag' und 'boden')
const OWN={hurt:[hurtStep,paintHurt],fang:[fangStep,paintFang],intro:[introStep,paintIntro],death:[deathStep,paintDeath],drag:OWN_DRAG,boden:OWN_BODEN};
const baseStepEntry=T.stepEntry;T.stepEntry=function(e,dt){const F=OWN[e?.kind];return F?F[0](e,dt):baseStepEntry.apply(this,arguments);};
const baseStep=T.step;T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur,F=OWN[e?.kind];if(!F)return baseStep.apply(this,arguments);
 if(F[0](e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
const basePaint=T.paint;T.paint=function(cv,e=T.cur){const F=OWN[e?.kind];if(!F)return basePaint.apply(this,arguments);if(!cv)return false;const t0=performance.now();F[1](cv,e);T.ms=T.ms*.9+(performance.now()-t0)*.1;return true;};
})();
