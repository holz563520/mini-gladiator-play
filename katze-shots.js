'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHMEN „KATZE VERLETZT MENSCH“ (Katzen KA5a, 29.11.2026): die Katze in den Bildern von TIER_SHOTS (dist/tier-shots.js).
// =====================================================================================================
// · Aufbau nach dem Muster von dist/baer-shots.js: hängt sich an TIER_SHOTS an (make wird nur für Katzen umgeleitet), tier-shots.js bleibt unverändert.
//   Das Opfer ist wie bei den Bären das echte Bild des Spiels (Gesicht, Helm, Rüstung, Arm oder Bein des echten Gladiators).
// · TIER_SHOTS.cat(katze) liefert das Tier für die Bilder: der echte Katzenkörper aus KATZE.draw in den Farben der Sorte, mit seinen Wunden und dem Muster
//   der Sorte auf dem Fell, dazu Kopf und Pranke aus dist/katze-nahkopf.js (KATZE_NAH, Punkt für Punkt gemalt, zwischen den Zähnen durchsichtig).
//   Maßstab: Bildpunkte je Zentimeter wie beim Opfer (KATZE.CM).
// · KA5a (gebaut): Prankenhieb ins Gesicht, über Brust, Bauch und Rücken, an Schulter und Arm (kind 'claw'); Biss in Schulter, Arm, Bein, Kopf, Rumpf, auch
//   gepackt (kind 'bite'); Niederhalten mit Würgebiss in die Kehle und Biss am Liegenden (kind 'pin'); Wegzerren (kind 'pin', drag); tödlicher
//   Nackenbiss (kind 'nape'); Gliedmaße abreißen (kind 'tear', synchron mit M.sever in der Arena); Gesicht abziehen (kind 'flay'). Texte Englisch, für Katzen.
// · KA5b (gebaut, 29.11.2026): eigene Katzenbilder als eigene Arten (Abschnitt „KA5b“ unten): Festkrallen ('grip'), Aufschlitzen mit den Hinterläufen
//   ('rake'), Säbelzahnstich in den Hals ('sabre'), Prankenhieb ans Bein ('legclaw'), Prankenfolge links-rechts ('combo'), Nackenbiss ohne Tod von oben am
//   Liegenden ('napehold'), Würgebiss bis zum Ersticken ('choke', der Blick erlischt). Notausschalter ?katzeNahEigen=0 (dann wie KA5a).
// · Die Pranke: TIER_SHOTS malt die Bärenpranke über e.paws (ein Bild je Größe); für Katzen liegt dort ein Vorrat, der die Katzenpranke der Sorte liefert.
// Nur Darstellung, ändert keinen Kampfwert. Notausschalter: ?katzeNah=0 (keine Katzen-Nahaufnahmen), ?katzeNahKopf=0 (alter Kopf, Bärenpranke).
// =====================================================================================================
(()=>{
const T=window.TIER_SHOTS,C=window.KATZE;if(!T||!C)return;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
T.catOff=false;try{if(new URLSearchParams(location.search).get('katzeNah')==='0')T.catOff=true;}catch{}
const NAH=()=>{const N=window.KATZE_NAH;return N&&!N.off?N:null;};

// ---------------------------------------------------------------- Das Tier: Katze
// Muster der Sorte auf dem Körper: einmal je Maßstab als Bild vorgezeichnet (Lage relativ zum Körper), je Bild nur über den Körper gelegt (source-atop)
function bodyPat(N,L,k){const key='b'+k.toFixed(2);L.bpat??=new Map();let cv=L.bpat.get(key);if(cv!==undefined)return cv;if(L.bpat.size>6)L.bpat.clear();
 if(!L.pat||L.pat==='none'){L.bpat.set(key,null);return null;}
 const W=480,H=300,ox=W/2,oy=H-50;cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d'),im=q.createImageData(W,H),d=im.data,pc=[...[1,3,5].map(i=>parseInt(L.patC.slice(i,i+2),16))],
  s=L.pat==='stripe'?2.8:L.bauart==='H'?1.3:L.bauart==='G'?1.7:L.pat==='cloud'?2.2:2.5,a=L.patA??1;// Größe eines Musterkästchens in Welt-Einheiten (Rosette eines Leoparden rund 7 cm, Tigerstreifen rund 12 cm auseinander)
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){const X=(u-ox)/k,Y=(v-oy)/k,f=N.furAt(L,X,Y,s,Math.PI/2);if(!f)continue;const i4=(v*W+u)*4;d[i4]=pc[0];d[i4+1]=pc[1];d[i4+2]=pc[2];
  d[i4+3]=Math.round(255*(L.melan?.42*f:f>=1?.85*Math.min(1,a*1.15):.3));}
 q.putImageData(im,0,0);cv.ox=ox;cv.oy=oy;L.bpat.set(key,cv);return cv;}
const noHead=()=>{};
T.cat=function(a){const N=NAH(),D0=a.katze||a.cat||a,L=N?N.look(D0):null,SH0=a.P?.SH||a.fig?.SH||C.shapeOf(D0),built=!!C.breed(D0.breed)?.built;
 // Körper in den Farben der Sorte; noch nicht gebaute Sorten haben die Gestalt des Löwen: ohne eigene Mähne nur so viel Mähne, wie die Sorte hat
 const D=L?{...D0,appearance:{...D0.appearance,colors:{...D0.appearance.colors,...L.col,tuft:D0.appearance.colors.tuft||L.patC}}}:D0,
  SH=L&&!built?{...SH0,mane:Math.min(SH0.mane,(L.ruff||0)*.9),maneBelly:L.ruff>1?SH0.maneBelly:0}:SH0,A=C.actor(D,'stand');A.SH=SH;A.facing=1;A.wounds=(a.wounds||[]).map(w=>({...w}));
 const sz=C.szOf(D,SH),hs=SH.headS;let bl=0;
 return {name:a.g?.name||D0.name||'The cat',cat:true,col:L?L.paw:D0.appearance?.colors||null,look:null,catLook:L,kg:D0.weight||190,sloth:false,polar:false,keys:null,cm:C.CM,
  // Körper: hängt nicht an der Kopfneigung (den Kopf malt KATZE_NAH), darum einmal je Maßstab, Halswinkel und Wundenzahl als Bild vorgezeichnet und je Bild
  // nur hingelegt (Zeichenarbeit klein, Regel 5); Atmen und Schwanzwippen stehen in der kurzen Nahaufnahme still.
  body:null,bodyKey:'',
  draw(c,P,o){const al=L?N.gape(L,cl(o.mouth||0)):0;A.over={he:o.he||0,ne:o.ne||0,mouth:L?0:o.mouth,lip:1,ear:-1,claws:1};const R=C.rig(A,0),k=o.k,hy0=Math.min(R.hcy,-.25-6*hs);
   const G=L?N.geo(L):null,mX=G?G.tip-2.4:9.5,mY=G?G.lipY(mX)+(mX-G.Hx)*Math.sin(al)*.5:2.9,co=Math.cos(R.he)*hs,si=Math.sin(R.he)*hs,mx=R.hcx+co*mX+si*mY,my=hy0-si*mX+co*mY;
   const px=Math.round(P.x+k*sz*mx),py=Math.round(P.y-k*sz*my);
   if(!L){C.draw(c,A,px,py,k,-1,{time:o.t,noShadow:true,px:1/k});return;}
   const key=k.toFixed(2)+'|'+Math.round((o.ne||0)*20)+'|'+A.wounds.length,BW=600,BH=320,ox=240,oy=290;
   if(this.bodyKey!==key){const cv=this.body||(this.body=document.createElement('canvas'));cv.width=BW;cv.height=BH;const q=cv.getContext('2d');q.imageSmoothingEnabled=false;
    const hk=SH.head,h0=C.HEADS[hk];C.HEADS[hk]=noHead;try{C.draw(q,A,ox,oy,k,-1,{time:0,noShadow:true,px:1/k});}finally{C.HEADS[hk]=h0;}
    const pat=bodyPat(N,L,k);if(pat){q.save();q.globalCompositeOperation='source-atop';q.translate(ox,oy);q.scale(-1,1);q.drawImage(pat,-pat.ox,-pat.oy);q.restore();}this.bodyKey=key;}
   c.drawImage(this.body,px-ox,py-oy);
   bl=o.blood||0;c.save();c.translate(px,py);c.scale(-k*sz,k*sz);c.transform(co,-si,si,co,R.hcx,hy0);N.drawHead(c,L,k*sz*hs,{mouth:cl(o.mouth||0),lip:1},bl);c.restore();}};};
// Kopf vormalen (beim Aufbau des Kampfs, in Leerlaufpausen): Größen der Nahaufnahmen (Maßstab 1,84 … 2,05 × cm)
T.prewarmCat=function(a){const N=NAH();if(!N||!a?.katze)return;const D=a.katze,SH=a.P?.SH||C.shapeOf(D),L=N.look(D),f=C.CM*C.szOf(D,SH)*SH.headS;N.prewarm(L,[1.84,1.95,2,2.05].map(k=>k*f));
 const id=window.requestIdleCallback||(g=>setTimeout(g,60));for(const k of [2.05,1.95,2])id(()=>bodyPat(N,L,k*C.CM));};

// ---------------------------------------------------------------- Texte (Englisch, schwarzer Humor; ersetzen die Bärentexte)
const SIDE=id=>id[0]==='l'?'left':'right',LIMB_EN={h:'hand',fa:'forearm',ua:'arm',f:'foot',sh:'leg below the knee',t:'leg'};
const BP={head:'head',neck:'throat',ls:'left shoulder',rs:'right shoulder',chest:'chest',belly:'belly',lua:'left arm',rua:'right arm',lfa:'left forearm',rfa:'right forearm',lh:'left hand',rh:'right hand',lt:'left thigh',rt:'right thigh',lsh:'left calf',rsh:'right calf',lf:'left foot',rf:'right foot'};
const Cap=s=>s[0].toUpperCase()+s.slice(1);
function catTexts(e,o){const att=e.beast.name,name=e.g?.name||'Someone',kg=Math.round(e.beast.kg),L=e.beast.catLook||{},sab=(L.sabre||0)>1,lion=L.bauart==='A',tig=L.bauart==='B',p=e.part;
 if(e.kind==='claw'){if(e.zone==='face'){e.title='Clawed across the face';e.line1=att+' rakes '+name+"'s face:";
   e.line3=e.kill?'four hooks, brow to jaw. The face was the last thing he had left.':e.helm?'the helmet covers the brow. The claws found the cheek.':'four furrows, brow to jaw. Cats play with their food. This is the playing.';}
  else if(e.zone==='back'){e.title='Back raked';e.line1=att+' catches '+name+' from behind:';e.line3=e.kill?'cats wait for the back. He showed it once.':'he turned round. Cats have been waiting for that since Rome.';}
  else{const nm=BP[p]||'chest';e.title=(e.zone==='arm'?Cap(nm):nm==='chest'?'Chest':'Belly')+' raked';e.line1=att+' rakes '+name+"'s "+nm+':';
   e.line3=e.kill?'the claws go in hooked and come out full.':e.armored?'the armour holds the claws. For a moment.':e.zone==='arm'?'hooked claws, one arm. The arm is now mostly ribbons.':tig?'the tiger hits harder than anything else in the arena. It proved it.':'skin, fat, muscle, four times over.';}
  return;}
 if(e.kind==='nape'){e.title='Nape bite';e.line1=att+' drives its canines into '+name+"'s neck:";e.line3=e.helm?'the helmet covers the head. The fangs go just below it.':'between two vertebrae. Cats know exactly where. They always have.';return;}
 if(e.drag){e.title='Dragged away';e.line1=att+' drags '+name+' off by the '+(BP[p]||'neck')+':';e.line3='away from the others. Dinner is not shared.';return;}
 if(e.kind==='pin'){const thr=p==='neck';e.title=e.kill?(thr?'Throttled':'Mauled to death'):thr?'Throat hold':'Pinned and mauled';
  e.line1=thr?att+' pins '+name+' and clamps its jaws on his throat:':att+' pins '+name+' down and bites into the '+(BP[p]||'chest')+':';
  e.line3=e.kill?(thr?'he stops kicking. The cat holds on a little longer, to be sure.':'he stops struggling. The cat does not.'):thr?(lion?'the lion holds the throat closed. No hurry. It has all afternoon.':'one paw on the chest, the jaws on the windpipe. Breathing is a privilege.'):
   kg+' kilos of cat on his chest. Breathing is optional.';return;}
 if(e.kind==='bite'){const nm=BP[p]||'arm';e.title=e.kill?(p==='head'?'Skull bitten through':p==='neck'?'Throat torn out':'Bitten to death'):(p==='head'?'Bitten in the head':Cap(nm)+' bitten');
  e.line1=e.held?att+' holds '+name+' with both paws and bites the '+nm+':':att+' bites '+name+"'s "+nm+':';
  e.line3=e.kill?'the cat lets go when there is nothing left to hold.':p==='head'?(e.helm?(e.helm.mat==='metal'?'the fangs slide off the bronze. The neck does not.':'the leather cap is chew toy now.'):(sab?'two daggers, one skull. The skull loses.':'four fangs, one head. Cats bite where it counts.')):
   e.armored?'the bronze dents. The fangs find the gap.':e.zone==='leg'?'he will limp. If he walks again.':e.zone==='body'?'the ribs creak between the jaws.':'fangs to the bone, then the shaking.';return;}
 if(e.kind==='tear'){const k=e.limb.slice(1),s=SIDE(e.limb);e.title=Cap(s)+' '+LIMB_EN[k]+' torn off';e.line1=att+' braces its hind legs and wrenches '+name+"'s "+s+' '+LIMB_EN[k]+':';
  e.line3='skin, muscle, sinew, bone. In that order.';if(e.toss)e.line3b='then it bats it about. Cats play with their food.';return;}
 if(e.kind==='flay'){e.title='Face torn off';e.line1=att+' sinks its teeth into '+name+"'s face:";e.line3=e.helm?'the cap stays on. The face does not.':'brow to chin, in one piece. Lions eat the soft parts first.';}}

// ---------------------------------------------------------------- Aufbau: nur für Katzen umgeleitet
const baseMake=T.make;
T.make=function(o){const e=baseMake.apply(this,arguments);if(!o?.beast?.cat)return e;
 try{catTexts(e,o);}catch{}
 // Pranke: die Bilder von TIER_SHOTS holen ihre Pranke aus e.paws (Schlüssel Bildpunkte je cm und blutig); hier liefert jeder Schlüssel die Katzenpranke
 const N=NAH(),L=o.beast.catLook;if(N&&L){const kg=o.beast.kg,sd=e.seed;e.paws=new Proxy({},{get(tg,k){if(typeof k!=='string')return tg[k];if(!(k in tg)){const pc=parseFloat(k);if(!(pc>0))return undefined;tg[k]=N.paw(L,kg,pc,k.endsWith('b'),sd);}return tg[k];}});}
 return e;};
T.CAT_KINDS=['claw','bite','pin','nape','tear','flay'];

// ================================================================ KA5b: eigene Katzenbilder (29.11.2026)
// Eigene Arten mit eigenem make, step und paint (Muster baer-shots.js: T.make, T.stepEntry, T.step, T.paint werden nur für diese Arten umgeleitet).
// Opfer: echtes Bild des Spiels (M.faceShot stehend oder liegend, M.injuryShots für Bauch, Brust und Bein), Tier: Kopf und Körper aus T.cat, Pranke aus
// KATZE_NAH.paw (Hinterpfote: dieselbe Pfote, etwas größer, Ballen nach oben). Alles in der Ebene 160 × 104 wie in tier-shots.js, ganzzahlig vergrößert.
// Echtes Tier als Maßstab (Rule 7): Festkrallen = beide Vorderpranken greifen von oben in die Schultern, die Krallen haken ein, die Katze zieht den Mann heran
// (das Bild rückt näher, er kippt nach vorn), das Maul kommt; Aufschlitzen = die Katze liegt auf ihm, hält mit den Vorderpranken und tritt mit beiden
// Hinterpfoten zweimal von oben nach unten über den Bauch; Säbelzahnstich = Maul weit über 90° offen, beide Säbel fahren von oben in die Halsseite, die
// Katze zieht sie heraus, das Blut pulsiert in Stößen (schnelles Verbluten), er wird bleich; Prankenhieb ans Bein = Hieb von oben außen über Oberschenkel
// oder Wade, das Bein knickt kurz ein; Prankenfolge = rechts, dann links, die Furchen kreuzen sich; Nackenbiss ohne Tod = der Mann liegt, beide Pranken
// drücken die Schultern, die Eckzähne sitzen seitlich im Nacken, kurzes Schütteln, das Genick hält; Würgebiss = die Kiefer schließen die Kehle,
// er wehrt sich, wird schwächer, das Gesicht läuft dunkel an, der Blick erlischt, die Katze hält noch eine Weile, um sicher zu sein.
// Nur Darstellung, ändert keinen Kampfwert. Notausschalter ?katzeNahEigen=0 (T.ownOff: diese Arten fallen auf die KA5a-Bilder zurück).
const M=window.MG;
T.ownOff=false;try{if(new URLSearchParams(location.search).get('katzeNahEigen')==='0')T.ownOff=true;}catch{}
const FW=160,FH=104,IMP=.55,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+Math.random()*(b-a);
const OWN={grip:3.9,rake:4.3,sabre:4.6,legclaw:3.5,combo:3.9,napehold:4.3,choke:6.2};T.CAT_OWN=Object.keys(OWN);
// Rückfall ohne eigene Bilder: auf die KA5a-Arten
const FALL={grip:['bite','ls',{held:true}],rake:['pin','belly',{}],sabre:['pin','neck',{}],legclaw:['bite','lt',{}],combo:['claw','chest',{}],napehold:['pin','neck',{}],choke:['pin','neck',{}]};
const helmOf=g=>{try{for(const i of M.armorItems(g)||[])if(i.def==='helm'){const mat=['leather','medium'].includes(i.material)?i.material:'metal';return {mat};}}catch{}return null;};
const once=(e,k,at)=>e.ev[k]||e.t<at?false:(e.ev[k]=1);
const PARTN={lt:'left thigh',rt:'right thigh',lsh:'left calf',rsh:'right calf',lf:'left calf',rf:'right calf'};
function ownTexts(e){const att=e.beast.name,name=e.g?.name||'Someone',L=e.beast.catLook||{},sab=(L.sabre||0)>1,lion=L.bauart==='A',kg=Math.round(e.beast.kg||190);
 const X={grip:['Claws in the shoulders',att+' sinks both forepaws into '+name+"'s shoulders:",e.armored?'the shoulder plates squeal. The claws find the straps.':'and pulls him in. Close enough to smell its breath. Much too close.'],
  rake:[e.kill?'Opened up':'Hind-leg rake',att+' hugs '+name+' close and kicks with both hind feet:',e.kill?'the front paws hold him. The back paws empty him.':e.armored?'the armour takes the first kick. Not the second.':'the belly opens in strips. House cats do this to cushions.'],
  sabre:[sab?(e.kill?'Sabre to the throat':'Sabre stab'):(e.kill?'Fangs to the throat':'Throat stab'),att+(sab?' gapes wide and stabs both sabres into ':' drives its canines into ')+name+"'s neck:",e.kill?'two blades, one throat. He empties in seconds.':'two holes, both pumping. Time is now short.'],
  legclaw:[e.kill?'Hamstrung':'Leg raked',att+' swipes low at '+name+"'s "+(PARTN[e.part]||'leg')+':',e.armored?'the greave turns two claws. Two is not four.':e.kill?'he goes down and stays down. The cat prefers them that way.':'four furrows to the bone. He will dance differently now.'],
  combo:['Left, right',att+' boxes '+name+' with both paws, right then left:',e.kill?'the second paw was unnecessary. Cats do not care.':e.armored?'the bronze rings twice. Like a dinner bell.':'eight furrows, criss-crossed. The cat calls it grooming.'],
  napehold:['Nape bite',att+' pins '+name+' down and bites into the back of his neck:',e.helm?'the helmet saves the spine. Not the neck around it.':'the fangs miss the gap between the vertebrae. This time.'],
  choke:[e.kill?'Strangled':'Choked',att+' clamps its jaws on '+name+"'s throat and waits:",e.kill?(lion?'the kicking slows, then stops. The lion holds on a little longer. Lions are thorough.':'the kicking slows, then stops. The eyes stay open. Nobody is home.'):'he goes limp. The cat lets go. '+kg+' kilos of patience, briefly exhausted.']}[e.kind];
 [e.title,e.line1,e.line3]=X;}
function ownMake(o){const v=o.victim,g=v?.g||o.g,e={kind:o.kind,own:true,part:o.limb||'chest',g,team:v?.team??o.team??1,beast:o.beast,t:0,parts:[],stains:[],drips:[],shake:0,flash:0,ev:{},seed:(Math.random()*1e5)|0,preview:!!o.preview,onEnd:o.onEnd||null,
  kill:!!o.kill,armored:!!o.armored,imp:IMP,len:OWN[o.kind]};
 e.helm=helmOf(g);if(e.kind==='legclaw'){if(!/^[lr](t|sh|f)$/.test(e.part))e.part='lt';if(e.part[1]==='f')e.part=e.part[0]+'sh';e.right=e.part[0]==='r';}
 if(e.kind==='combo')e.part=['chest','belly'].includes(e.part)?e.part:'chest';if(e.kind==='rake')e.part='belly';
 if(e.kind==='choke'&&!e.kill)e.len=5.2;if(e.kind==='sabre'&&e.kill)e.len=5.0;
 if(e.kind==='legclaw'||e.kind==='combo'){const leg=e.kind==='legclaw',view=e.view=M.injuryShots?.viewOf(e.part)||'chest',A0={thigh:[67,44],shin:[70,46],chest:[88,52],belly:[86,52]}[view]||[80,50];
  e.C=leg?[{x:A0[0],y:A0[1]}]:[{x:A0[0]+6,y:A0[1]-4},{x:A0[0]-6,y:A0[1]-2}];e.dir=leg?[2.0]:[2.16,Math.PI-2.16];}
 ownTexts(e);
 // Pranken der Nahaufnahme in Leerlaufpausen vormalen (nicht im Bild des Treffers)
 const N=window.KATZE_NAH,L=e.beast?.catLook;if(N&&L){const id=window.requestIdleCallback||(g=>setTimeout(g,30)),sz={grip:[[3.04,0]],rake:[[3,1]],legclaw:[[3.2,0]],combo:[[3,0]],napehold:[[2.75,0]],choke:[[2.75,0]]}[e.kind]||[];
  for(const [pc,h] of sz)for(const bl of [false,true])id(()=>{try{N.paw(L,e.beast.kg||190,pawPc(pc,h),bl,e.seed%97);}catch{}});id(()=>{if(e.kind==='rake')furBand(e,1,20);else if(e.kind==='napehold')furBand(e,1,9);});}
 return e;}

// ---------------------------------------------------------------- Teilchen, Blutfäden, Furchen
function blood(e,x,y,n,v,dir,spread=1,col=null){for(let i=0;i<n;i++){const an=dir+rnd(-.8,.8)*spread,sp=rnd(.3,1)*v;e.parts.push({x,y,vx:Math.cos(an)*sp,vy:Math.sin(an)*sp,life:rnd(.6,1.8),s:Math.random()<.3?2:1,c:col});}}
// Blut läuft aus einer Wunde nach unten (am Stehenden) bzw. sammelt sich (am Liegenden): wächst mit der Zeit, je Wunde einmal angelegt
function drip(e,x,y,max,sp=14){if(e.drips.length<40)e.drips.push({x:Math.round(x),y:Math.round(y),l:0,max,sp:sp*rnd(.7,1.3),w:Math.random()<.35?2:1,wob:hsh(e.seed+x*3.1+y)});}
const Bx=c=>(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
// Krallenfurchen: n Krallen im Abstand gap, Richtung ang, Länge L; u Anteil schon gezogen, a Zeit seit dem Treffer (Furche klafft, füllt sich, läuft aus)
function furSet(cx,cy,L,gap,n,ang,sd){const d={x:Math.cos(ang),y:Math.sin(ang)},p={x:-d.y,y:d.x},F=[];for(let i=0;i<n;i++){const off=(i-(n-1)/2)*gap+(hsh(sd+i)-.5)*1.2,l=L*(.8+.25*hsh(sd+i*3.3)),bow=(hsh(sd+i*7.1)-.5)*.08;
  F.push({x0:cx+p.x*off-d.x*l/2,y0:cy+p.y*off-d.y*l/2,dx:d.x,dy:d.y,px:p.x,py:p.y,l,bow,sd:sd+i});}return F;}
function paintFur(B,F,u,a,wk){if(a<0)return;const open=cl(a/.35);for(const f of F){const n=Math.round(f.l*u);for(let j=0;j<n;j++){const q=j/f.l,bend=Math.sin(q*Math.PI)*f.bow*f.l,x=f.x0+f.dx*j+f.px*bend,y=f.y0+f.dy*j+f.py*bend,
  hw=Math.sin(Math.PI*cl(q*1.08))*wk*(.6+1.1*open);B(x,y,1,1,'#7d150e');if(hw>.8){B(x+f.px,y+f.py,1,1,j%3?'#a3261b':'#c7463a');}if(hw>1.4){B(x-f.px,y-f.py,1,1,'#5d140f');B(x+2*f.px,y+2*f.py,1,1,'#e8a49a');}if(hw>1.9)B(x-2*f.px,y-2*f.py,1,1,'#2c0907');}}}
// Zahnlöcher (Säbel: zwei lange Schlitze, Eckzähne: vier Löcher)
function holes(B,pts,a,big){if(a<0)return;for(const h of pts){const w=big?2:1,l=h.l;for(let j=0;j<l;j++){B(h.x+h.dx*j,h.y+h.dy*j,w,1,j<1||j>=l-1?'#5d140f':'#2c0907');B(h.x+h.dx*j+1,h.y+h.dy*j,1,1,'#a3261b');}}}
function drawDrips(B,e){for(const d of e.drips){const n=Math.round(d.l);for(let j=0;j<n;j++)B(d.x+Math.round(Math.sin(j*.35+d.wob*6)*.6),d.y+j,d.w,1,j>n-2?'#8d2219':'#7d150e');}}
function drops(o,e){const B=Bx(o);for(const st of e.stains)B(st.x,st.y,st.w,1,'#8a2a22');drawDrips(B,e);for(const p of e.parts)B(p.x,p.y,p.s,p.s,p.c||(p.s>1?'#7d150e':'#b8352a'));}

// ---------------------------------------------------------------- Ebenen, Maske, Einblendung
let gBase=null,gOver=null,gTier=null,gMask=null;const MK=new Uint8Array(FW*FH);
function cvs(c,w,h){c??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;}
function layers(W,H){gBase=cvs(gBase,W,H);gOver=cvs(gOver,FW,FH);gTier=cvs(gTier,FW,FH);const o=gOver.getContext('2d');o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,FW,FH);o.imageSmoothingEnabled=false;return o;}
// Körper des Opfers in der Ebene (deckend, nicht schwarz, nicht Sand): Furchen und Löcher nur dort
function mask(W,H,x0,y0,s,flip){gMask=cvs(gMask,FW,FH);const q=gMask.getContext('2d',{willReadFrequently:true});q.imageSmoothingEnabled=false;q.clearRect(0,0,FW,FH);q.save();
 if(flip){q.translate(FW,0);q.scale(-1,1);q.drawImage(gBase,-(W-x0-FW*s)/s,-y0/s,W/s,H/s);}else q.drawImage(gBase,-x0/s,-y0/s,W/s,H/s);q.restore();
 const d=q.getImageData(0,0,FW,FH).data;for(let k=0;k<FW*FH;k++){const i=k*4,r=d[i],g=d[i+1],b=d[i+2];MK[k]=d[i+3]>200&&r+g+b>70&&!(r>150&&g>110&&b<110&&r-b>60&&g-b>35&&Math.abs(r-g)<60&&r<215&&b>40)?1:0;}return MK;}
const Bm=(B,m)=>(x,y,w,h,c)=>{const X=Math.round(x),Y=Math.round(y);if(X<0||Y<0||X>=FW||Y>=FH||!m[Y*FW+X])return;B(X,Y,w,h,c);};
function vign(ctx,W,H,v,col='130,6,4'){if(v<=0)return;const g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.32,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(1,`rgba(${col},${v})`);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
const faces=new WeakMap();
function finish(g,w,h,e,k){if(e.flash>0){g.fillStyle=`rgba(255,246,220,${e.flash*.55})`;g.fillRect(0,0,w,h);}
 const fi=1-ease(e.t/.3),fo=ease((e.t-(e.len-.35))/.35),fd=Math.max(fi,fo);if(fd>0){g.fillStyle=`rgba(0,0,0,${fd})`;g.fillRect(0,0,w,h);}
 const u=Math.min(w/660,h/420);g.save();let f=e.g?faces.get(e.g):null;if(e.g&&!f){f=document.createElement('canvas');try{M.renderPortrait(f,e.g,{unarmored:true});}catch{}faces.set(e.g,f);}
 const pw=Math.round(72*u),ph=Math.round(90*u),px=Math.round(10*u),py=px;g.fillStyle='#17201c';g.fillRect(px-3,py-3,pw+6,ph+6);g.fillStyle='#e0b565';g.fillRect(px-2,py-2,pw+4,ph+4);if(f?.width)g.drawImage(f,px,py,pw,ph);
 g.textAlign='left';g.textBaseline='top';g.font=`bold ${Math.round(25*u)}px 'Courier Prime',monospace`;const name=String(e.g?.name||'').toUpperCase();g.fillStyle='#17201c';g.fillText(name,px+pw+12*u+2,py+2);g.fillStyle='#efe0b3';g.fillText(name,px+pw+12*u,py);
 {let zz=Math.round(15*u);do{g.font=`${zz}px 'Courier Prime',monospace`;}while(g.measureText(e.line1).width>w-pw-34*u&&--zz>8);g.fillStyle='#17201c';g.fillText(e.line1,px+pw+12*u+1,py+31*u+1);g.fillStyle='#e0b565';g.fillText(e.line1,px+pw+12*u,py+31*u);}
 if(k>=0){const al=cl(k/.18),bh=Math.round(66*u),by=h-bh;g.globalAlpha=al*.86;g.fillStyle='#0d0a08';g.fillRect(0,by,w,bh);g.globalAlpha=al;g.fillStyle='#a3231d';g.fillRect(0,by,w,Math.max(2,Math.round(3*u)));g.textAlign='center';
  const fit=(txt,p2,bold)=>{let zz=Math.round(p2*u);do{g.font=`${bold?'bold ':''}${zz}px 'Courier Prime',monospace`;}while(g.measureText(txt).width>w-40*u&&--zz>8);};
  const big=e.title.toUpperCase();fit(big,32,true);g.fillStyle='#17201c';g.fillText(big,w/2+2,by+8*u+2);g.fillStyle='#f29b83';g.fillText(big,w/2,by+8*u);
  fit(e.line3,16);g.fillStyle='#efe0b3';g.fillText(e.line3+(e.preview?'':'   ·   tap to skip'),w/2,by+43*u);}
 g.restore();}
// Tier (Kopf mit Körper) auf eigener Ebene, Maul am Punkt P
function catHead(o,e,P,k,he,mouth,bl){const q=gTier.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;q.save();try{e.beast.draw(q,P,{k,he,mouth,blood:bl,t:e.t});}finally{q.restore();}o.drawImage(gTier,0,0);}
// Pranke: Spitze der mittleren Kralle bei C, Krallen in Richtung fwd; hind: Hinterpfote (etwas größer, dunkler Ballen oben)
// Prankenbild nur in festen Größen (pawPc), Zwischengrößen beim Zeichnen skaliert: beim Heranziehen entsteht kein neues Bild je Zoomstufe
const pawPc=(pc,hind)=>Math.round(pc*(hind?1.1:1)*4)/4;
function pawAt(o,e,C,fwd,pc,bloody,flip,hind,sc=1){const N=window.KATZE_NAH,L=e.beast.catLook;if(!N||!L)return;const S=N.paw(L,e.beast.kg||190,pawPc(pc,hind),bloody,e.seed%97);
 o.save();o.imageSmoothingEnabled=false;o.translate(Math.round(C.x),Math.round(C.y));o.rotate(fwd);if(flip)o.scale(1,-1);if(sc!==1)o.scale(sc,sc);o.drawImage(S.cv,-Math.round(S.tip.x),-Math.round(S.tip.y));o.restore();}
// Fell der Katze als Band am Bildrand (ihr Körper über dem Mann), mit Muster-Tupfen; einmal je Nahaufnahme vorgezeichnet
function furBand(e,side,h0){const key='band'+side+h0;if(e[key])return e[key];const c=document.createElement('canvas');c.width=FW;c.height=FH;const q=c.getContext('2d'),B=Bx(q),K=e.beast.col||{base:'#b98a4e',shade:'#8a6234',dark:'#4a3218',light:'#e0c08a'},L=e.beast.catLook||{},pc=L.patC||K.dark;
 for(let x=0;x<FW;x++){const h=h0+Math.round(3*Math.sin(x*.07+e.seed)+2*hsh(e.seed+x*.9));for(let y=0;y<h;y++){const n=hsh(e.seed+x*1.3+y*7.9),Y=side>0?y:FH-1-y;if(y>=h-2&&n<.5)continue;
  const spot=L.pat&&L.pat!=='none'&&hsh(Math.floor(x/(L.pat==='stripe'?3:5))*9.1+Math.floor(y/(L.pat==='stripe'?14:5))*3.7+e.seed)<(L.pat==='stripe'?.45:.22);
  B(x,Y,1,1,y>h-3?K.dark:spot?pc:y>h-6?K.light||K.base:n<.3?K.shade:K.base);}}e[key]=c;return c;}

// ---------------------------------------------------------------- Ansichten des Opfers
// Gesicht, Schultern, Brust (stehend, schwarzer Hintergrund) oder liegend auf dem Sand (von schräg oben). Rückgabe: Lage der Ebene im Bild.
function faceView(e,W,H,tt,f){const lie=f.lie?-.22:0,TZ=(f.lie?.9:.84)*Math.max(.6,(W/160)/(Math.max(W/160,H/104)*1.12))*(f.zoom||1);
 M.faceShot.paint(gBase.getContext('2d'),W,H,{g:e.g,team:e.team,mood:f.mood,yaw:f.lie?-.1:-.16,pale:f.pale||0,blood:f.blood||0,hurt:f.hurt||0,sink:f.sink||0,tilt:f.tilt||0,zoom:TZ,shake:0,black:!f.lie,ground:!!f.lie,lie:f.lie?lie:undefined,dark:f.dark||0},tt);
 const z=TZ*1.12*(1+.07*ease(tt/5)),s=Math.max(W/160,H/104)*z;return {s,x0:Math.round(W/2-160*s/2),y0:Math.round(Math.min(0,(H-104*s)*.42)),
  P:p=>{if(!f.lie)return p;const c=Math.cos(lie),s2=Math.sin(lie),x=p.x-80,y=p.y-50;return {x:80+.86*(c*x-s2*y),y:56+.86*(s2*x+c*y)};}};}
function limbView(e,W,H,tt,part){M.injuryShots.paint(gBase.getContext('2d'),W,H,{g:e.g,part,kind:'scrape',cls:'none',mute:true,noFace:true,textScale:.001},Math.min(.5,tt*.12));
 const zoom=1+.04*ease(tt/3),s=Math.max(W/160,H/100)*zoom;return {s,x0:Math.max(W-160*s,Math.min(0,Math.round(W/2-80*s))),y0:Math.max(H-100*s,Math.min(0,Math.round(H/2-50*s)))};}
function compose(ctx,W,H,V,e,o,dx=0,dy=0,bg='#000'){const shx=Math.round(dx*V.s+rnd(-1,1)*e.shake*V.s*.3),shy=Math.round(dy*V.s+rnd(-1,1)*e.shake*V.s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.drawImage(gBase,shx,shy);
 ctx.save();if(e.right){ctx.translate(W,0);ctx.scale(-1,1);}ctx.drawImage(gOver,0,0,FW,FH,V.x0+(e.right?-shx:shx),V.y0+shy,Math.round(FW*V.s),Math.round(FH*V.s));ctx.restore();}
// Stellen im Gesichtsbild (Ebene 160 × 104, stehend; Kopf Mitte x 80, Kinn y ≈ 72)
const SPOT={ls:{x:31,y:85},rs:{x:129,y:85},neckR:{x:95,y:90},throat:{x:84,y:93}};

// ---------------------------------------------------------------- Ablauf je Bild
function ownStep(e,dt){e.t+=dt;const a=e.t-e.imp,k=e.kind,cm=e.beast.cm||2.2;
 if(k==='grip'){for(const sd of ['ls','rs']){const P=SPOT[sd];if(once(e,'h'+sd,e.imp+(sd==='rs'?.06:0))){e.shake=4;e.flash=.22;blood(e,P.x,P.y,e.armored?3:9,70,-1.9,1.2);if(!e.armored)for(let i=0;i<3;i++)drip(e,P.x-5+i*4,P.y+1,18,10);}}
  if(once(e,'pull',e.imp+.45))e.shake=3;}
 else if(k==='rake'){for(const [i,at] of [[0,.0],[1,.75]].map(v=>v)){if(once(e,'k'+i,e.imp+at)){e.shake=5;e.flash=.2;for(const sx of [-1,1])blood(e,80+sx*22,62,e.armored?4:12,100,1.4+sx*.3,.9);}}
  if(e.kill&&once(e,'gut',e.imp+1.6)){e.shake=3;blood(e,80,70,20,60,1.57,1.4,'#c2496a');}}
 else if(k==='sabre'){const P=e.hp||SPOT.neckR;if(once(e,'stab',e.imp)){e.shake=6;e.flash=.5;blood(e,P.x,P.y,16,90,-1.6,1.2);}
  if(a>.6){e.acc=(e.acc||0)+dt;const pump=Math.max(0,Math.sin(a*7.5));if(e.acc>.04){e.acc=0;if(pump>.4)blood(e,P.x+rnd(-1,1),P.y,pump>.8?3:2,60+120*pump*(e.kill?1:.7),-.25,.35);}}
  if(once(e,'d1',e.imp+.7)){drip(e,P.x-1,P.y+2,30,20);drip(e,P.x+3,P.y+3,26,16);}}
 else if(k==='legclaw'||k==='combo'){const hits=k==='combo'?[0,.42]:[0];hits.forEach((at,i)=>{const C=e.C[i];if(once(e,'h'+i,e.imp+at)){e.shake=4;e.flash=.25;blood(e,C.x,C.y,e.armored?5:12,90,e.dir[i]+.3,.9);}
   if(once(e,'f'+i,e.imp+at+.25))blood(e,C.x-20*Math.cos(e.dir[i]),C.y+30,8,110,e.dir[i],.5);if(!e.armored&&once(e,'dr'+i,e.imp+at+.4))for(let j=0;j<4;j++)drip(e,C.x-6+j*4+rnd(-2,2),C.y+rnd(-6,6),22,12);});}
 else if(k==='napehold'){const P=e.hp||{x:96,y:66};if(once(e,'b',e.imp)){e.shake=5;e.flash=.3;blood(e,P.x,P.y,e.helm?5:12,70,-1.8,1.2);}
  const env=a>.25&&a<1.6?Math.sin((a-.25)/1.35*Math.PI):0;if(env>.3){e.acc=(e.acc||0)+dt;if(e.acc>.08){e.acc=0;e.shake=Math.max(e.shake,2*env);blood(e,P.x+rnd(-3,3),P.y,2,50,-1.6+rnd(-.6,.6),.6);}}
  if(once(e,'d',e.imp+.8)){drip(e,P.x,P.y+2,14,8);drip(e,P.x+4,P.y+1,10,6);}}
 else if(k==='choke'){const P=e.hp||{x:88,y:72};if(once(e,'b',e.imp)){e.shake=4;e.flash=.22;blood(e,P.x,P.y,8,60,-1.8,1.2);}if(once(e,'d',e.imp+.6)){drip(e,P.x-2,P.y+2,12,5);drip(e,P.x+3,P.y+2,9,4);}
  const S=chokeState(e);if(S.kick>.5&&S.kick0<=.5)e.shake=Math.max(e.shake,1+3*S.str);}
 for(const d of e.drips)d.l=Math.min(d.max,d.l+d.sp*dt);
 for(let i=e.parts.length-1;i>=0;i--){const p=e.parts[i];p.vy+=170*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;if(p.life<=0||p.y>FH+4||p.x<-4||p.x>FW+4){if(p.y<FH&&p.x>0&&p.x<FW&&!p.c&&e.stains.length<260)e.stains.push({x:p.x|0,y:p.y|0,w:p.s+1});e.parts.splice(i,1);}}
 e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);return e.t<e.len;}
// Würgebiss: Gegenwehr (Tritte, Zucken) wird schwächer, das Gesicht läuft an, dann erlischt der Blick (out), die Katze hält noch
function chokeState(e){const a=e.t-e.imp,dead=e.kill?3.4:3.0,str=a<0?1:cl(1-a/dead),kk=a<0?0:Math.sin(a*(9-4*(1-str))),kick=Math.abs(kk)*str,kick0=e._k0??0;e._k0=kick;
 return {a,str,kick,kick0,blue:cl((a-.6)/(dead-.6))*(e.kill?1:.7),out:a>dead,rel:e.kill?(a>dead+1.6?ease((a-dead-1.6)/.6):0):(a>dead+.5?ease((a-dead-.5)/.6):0),sx:kk*2.2*str,sy:Math.cos(a*7)*.8*str};}

// ---------------------------------------------------------------- Zeichnen je Bild
function paintOwn(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,tt=e.t,a=tt-e.imp,o=layers(W,H),B=Bx(o),k=e.kind,cm=e.beast.cm||2.2;gBase.getContext('2d').imageSmoothingEnabled=false;
 if(k==='grip'){// beide Pranken kommen von oben, haken in die Schultern, ziehen ihn heran (näher, kippt nach vorn); das Maul kommt von rechts oben
  const pull=a<.45?0:ease((a-.45)/1.1),z=1+.32*pull,V=faceView(e,W,H,tt,{mood:a<0?'scared':a<.5?'shock':'terror',blood:cl(a/1.4)*.4,hurt:cl(a/1)*.6,sink:-4*pull,tilt:-.05*pull+Math.sin(a*20)*.01*(1-pull),zoom:z});
  const M0=mask(W,H,V.x0,V.y0,V.s,false),pc=3.2*z,slide=a<0?0:Math.min(6,a*3)*(1-.6*pull);
  for(const [i,sd] of ['ls','rs'].entries()){const P0=SPOT[sd],P={x:80+(P0.x-80)*z,y:P0.y+(-4*pull)+(P0.y-50)*(z-1)},lag=i?.06:0,come=a<lag?ease(tt/(e.imp+lag)):1,dir=sd==='ls'?.8:Math.PI-.8;
   if(a>=lag)holes(Bm(B,M0),[0,1,2,3].map(j=>({x:P.x-6*z+j*4*z,y:P.y-1+slide*.4,dx:0,dy:1,l:Math.round((2+slide)*(e.armored?.5:1))})),a,false);
   pawAt(o,e,{x:P.x+(sd==='ls'?-1:1)*40*(1-come),y:P.y+slide-50*(1-come)},dir,3.2*.95,a>.2,sd==='rs',false,z);}
  const mo=a<.4?0:ease((a-.4)/1.6);if(mo>0)catHead(o,e,{x:Math.round(104+60*(1-mo)),y:Math.round(88+16*z-40*(1-mo))},2.0*cm*(1+.15*pull),.15,.55+.4*mo,.08);
  drops(o,e);compose(ctx,W,H,V,e,o,0,0);vign(ctx,W,H,a>0?.22+.15*pull:0);finish(ctx,W,H,e,a);return;}
 if(k==='rake'){// Bauch des Liegenden; oben der Bauch der Katze (sie liegt auf ihm), beide Hinterpfoten treten zweimal von oben nach unten durch
  const V=limbView(e,W,H,tt,'belly'),M0=mask(W,H,V.x0,V.y0,V.s,false),press=a<0?ease(tt/e.imp):1,jig=Math.sin(tt*14)*(a>0&&a<1.6?1.2:.3);
  for(const [i,at] of [[0,0],[1,.75]]){const ka=a-at,u=ka<0?0:ease(ka/.18);if(ka<0)continue;for(const sx of [-1,1]){const F=e['F'+i+sx]??=furSet(80+sx*(16+i*6),56+i*4,46,4.2,4,Math.PI/2+sx*.12,e.seed+i*11+sx*5);paintFur(Bm(B,M0),F,u,ka,(e.armored?.55:1)*(e.kill?1.4:1.1));}}
  if(e.kill&&a>1.6){const g=ease((a-1.6)/.8);for(let y=0;y<Math.round(10*g);y++)for(let x=-6;x<=6;x++)if(hsh(x*3.3+y*7.1)<.8-Math.abs(x)/10)Bm(B,M0)(80+x+Math.round(Math.sin(y*.6)*2),66+y,1,1,(x+y)%3?'#c2496a':'#e7a1ad');}
  o.drawImage(furBand(e,1,Math.round(20)),0,Math.round(-6*(1-press)+jig));
  for(const [i,at] of [[0,0],[1,.75]]){const ka=a-at;if(ka<-.35||ka>.6)continue;const u=ka<0?0:ease(ka/.18),wind=ka<0?ease((ka+.35)/.35):1;for(const sx of [-1,1]){const x=80+sx*(16+i*6),y0=24,y=ka<0?y0-14*wind:y0+50*u+20*ease((ka-.18)/.4);pawAt(o,e,{x:x+sx*2,y},Math.PI/2+sx*.12,3.0,ka>.05,sx>0,true);}}
  drops(o,e);compose(ctx,W,H,V,e,o,0,jig*.3,'#120c09');const gr=ctx.createLinearGradient(0,0,0,H*.6);gr.addColorStop(0,'rgba(20,10,4,.5)');gr.addColorStop(1,'rgba(20,10,4,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
  vign(ctx,W,H,a>0?.25:0);finish(ctx,W,H,e,a);return;}
 if(k==='sabre'){// Maul weit offen (Säbel über 90°), von rechts oben in die Halsseite, herausziehen, das Blut pulsiert
  const out=e.kill&&a>2.8,pale=cl((a-.4)/(e.kill?2.4:3.6))*(e.kill?.95:.6),V=faceView(e,W,H,tt,{mood:a<0?'terror':a<.25?'shock':out?'out':'pain',pale,blood:cl(a/1.5)*.65,hurt:cl(a/.8),sink:a<0?0:2+(out?ease((a-2.8)/1)*9:0),tilt:a<0?0:.04+(out?ease((a-2.8)/1)*.12:0)});
  const M0=mask(W,H,V.x0,V.y0,V.s,false),P=e.hp=SPOT.neckR,L=e.beast.catLook||{},sab=(L.sabre||0)>1,dep=a<0?0:a<.35?ease(a/.12):1-ease((a-.35)/.35),back=a<.35?0:ease((a-.35)/.5);
  holes(Bm(B,M0),sab?[{x:P.x-4,y:P.y-5,dx:.15,dy:1,l:7},{x:P.x+4,y:P.y-3,dx:.15,dy:1,l:6}]:[{x:P.x-3,y:P.y-2,dx:0,dy:1,l:3},{x:P.x+3,y:P.y-1,dx:0,dy:1,l:3},{x:P.x-2,y:P.y+5,dx:0,dy:1,l:2},{x:P.x+3,y:P.y+6,dx:0,dy:1,l:2}],a,sab);
  if(a>.5){const pump=Math.max(0,Math.sin(a*7.5));if(pump>.3)for(let j=0;j<Math.round(4*pump);j++)B(P.x+1+j*2,P.y-1-Math.round(pump*j*.6),2,1,j%2?'#c4231a':'#8d150d');}// Stoß aus der Schlagader
  const come=a<0?ease(tt/e.imp):1,X=P.x+10+30*(1-come)+26*back,Y=P.y-8-34*(1-come)-18*back+4*dep;
  catHead(o,e,{x:Math.round(X),y:Math.round(Y)},2.0*cm,-.75+.35*back,a<0?.6+.4*come:a<.35?1:1-.5*back,.15+.15*back);
  drops(o,e);compose(ctx,W,H,V,e,o,0,0);vign(ctx,W,H,a>0?.25+.2*cl(a/2):0);finish(ctx,W,H,e,a);return;}
 if(k==='legclaw'||k==='combo'){// Bein oder Brust des Spiels; Hieb von oben außen (Bein) bzw. rechts, dann links (Prankenfolge), Furchen kreuzen sich
  const leg=k==='legclaw',V=limbView(e,W,H,tt,e.part),view=e.view;
  const sag=leg&&a>0?ease(a/.15)*(1-ease((a-.3)/.5))*3:0,M0=mask(W,H,V.x0,V.y0,V.s,e.right),pc=leg?3.2:3,LL=(leg?(view==='thigh'?13:11):20)*pc;
  for(let i=0;i<e.C.length;i++){const at=i?.42:0,ka=a-at,C=e.C[i],d=e.dir[i],dx=Math.cos(d),dy=Math.sin(d),u=ka<0?0:ease(ka/.16);if(ka>=0){const F=e['F'+i]??=furSet(C.x,C.y+sag,LL,pawCm(e)*.2*pc,4,d,e.seed+i*13);paintFur(Bm(B,M0),F,u,ka,(e.armored?.55:1)*(leg?.85:1));}
   if(ka<.6){const tt0=ka<0?ease((tt-at)/(e.imp))*0:0,pos=ka<0?{x:C.x-dx*(LL/2+8)-dx*55*(1-ease((tt-at)/e.imp)),y:C.y-dy*(LL/2+8)-dy*55*(1-ease((tt-at)/e.imp))}:ka<.16?{x:C.x+dx*(-LL/2-8+(LL+16)*u),y:C.y+dy*(-LL/2-8+(LL+16)*u)}:{x:C.x+dx*(LL/2+8+95*ease((ka-.16)/.4)),y:C.y+dy*(LL/2+8+95*ease((ka-.16)/.4))};
    if(!(i&&ka<-.5))pawAt(o,e,pos,d,pc,ka>0,i===1,false);}}
  drops(o,e);compose(ctx,W,H,V,e,o,0,sag,'#120c09');vign(ctx,W,H,a>0?.22:0);finish(ctx,W,H,e,a);return;}
 if(k==='napehold'){// liegend, die Katze von oben: beide Pranken auf den Schultern, Eckzähne seitlich im Nacken, kurzes Schütteln, das Genick hält
  const env=a>.25&&a<1.6?Math.sin((a-.25)/1.35*Math.PI):0,sx=Math.sin(a*20)*3*env,rel=a>2.6?ease((a-2.6)/.6):0,V=faceView(e,W,H,tt,{lie:1,mood:a<0?'terror':a<.6?'shock':'pain',blood:cl(a/1.6)*.5,hurt:cl(a/.8),sink:a<0?0:2+sx*.15,tilt:a<0?0:sx*.012});
  const M0=mask(W,H,V.x0,V.y0,V.s,false),P=e.hp=V.P({x:104,y:86}),pc=.86*3.2;
  holes(Bm(B,M0),[{x:P.x-4,y:P.y-2,dx:.3,dy:1,l:3},{x:P.x+3,y:P.y-1,dx:.3,dy:1,l:3},{x:P.x-3,y:P.y+5,dx:.3,dy:1,l:2},{x:P.x+4,y:P.y+5,dx:.3,dy:1,l:2}],a,false);
  const press=a<0?ease(tt/e.imp):1;for(const [i,sp] of [V.P({x:50,y:96}),V.P({x:122,y:100})].entries())pawAt(o,e,{x:sp.x+18*(1-press)+sx*.2,y:sp.y-12*(1-press)},Math.PI-(i?.55:.3),pc,a>.6,false,false);// beide Pranken drücken die Schultern, die Arme kommen von rechts (dort steht die Katze)
  o.drawImage(furBand(e,1,9),0,Math.round(-2+2*env));
  catHead(o,e,{x:Math.round(P.x+sx+18*rel),y:Math.round(P.y-2+Math.cos(a*10)*env-22*rel)},2.0*.86*.9/.84*cm,.55+Math.sin(a*20+.7)*.08*env,a<0?.8:rel>0?.4+.4*rel:.42,.12);
  drops(o,e);compose(ctx,W,H,V,e,o,sx*.25,0);const gr=ctx.createLinearGradient(0,0,0,H*.7);gr.addColorStop(0,'rgba(20,10,4,.6)');gr.addColorStop(1,'rgba(20,10,4,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
  vign(ctx,W,H,a>0?.2+.2*env:0);finish(ctx,W,H,e,a);return;}
 if(k==='choke'){// liegend, Kiefer um die Kehle, Pranke auf der Brust; Gegenwehr wird schwächer, Gesicht läuft dunkel an, der Blick erlischt
  const S=chokeState(e),V=faceView(e,W,H,tt,{lie:1,mood:a<0?'terror':S.out?'out':S.str>.55?'pain':'shock',pale:S.out?.5:0,blood:cl(a/2)*.35,hurt:cl(a/1),sink:a<0?0:2+S.sy,tilt:a<0?0:S.sx*.015+(S.out?.06:0)});
  const M0=mask(W,H,V.x0,V.y0,V.s,false),P=e.hp=V.P({x:92,y:90}),pc=.86*3.2;
  holes(Bm(B,M0),[{x:P.x-5,y:P.y-3,dx:0,dy:1,l:2},{x:P.x+4,y:P.y-3,dx:0,dy:1,l:2},{x:P.x-4,y:P.y+4,dx:0,dy:1,l:2},{x:P.x+5,y:P.y+4,dx:0,dy:1,l:2}],a,false);
  const ch=V.P({x:56,y:92});pawAt(o,e,{x:ch.x+S.sx*.3,y:ch.y-8*(a<0?1-ease(tt/e.imp):0)},Math.PI-.35,pc,a>1,false,false);
  catHead(o,e,{x:Math.round(P.x+S.sx*.5+20*S.rel),y:Math.round(P.y+S.sy*.4-18*S.rel)},2.0*.86*.9/.84*cm,.25,a<0?.8:.42+.38*S.rel,.1);
  drops(o,e);compose(ctx,W,H,V,e,o,S.sx*.2,0);
  if(S.blue>0){// das Gesicht läuft blaurot an (nur über dem Kopf, nicht über der Katze): leichter Schleier über die obere Bildhälfte links
   const hc=V.P({x:76,y:40}),cx=V.x0+hc.x*V.s,cy=V.y0+hc.y*V.s,r=34*V.s,g=ctx.createRadialGradient(cx,cy,r*.2,cx,cy,r);g.addColorStop(0,`rgba(70,30,90,${.32*S.blue})`);g.addColorStop(1,'rgba(70,30,90,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
  const gr=ctx.createLinearGradient(W,0,W*.35,H*.7);gr.addColorStop(0,'rgba(20,10,4,.55)');gr.addColorStop(1,'rgba(20,10,4,0)');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
  vign(ctx,W,H,a>0?.15+.35*S.blue:0,S.out?'10,8,12':'130,6,4');finish(ctx,W,H,e,a);}}
const pawCm=e=>12*Math.cbrt((e.beast?.kg||190)/250);// Breite der Vorderpfote in cm (Katze schmaler als Bär)

// ---------------------------------------------------------------- Einhängen: nur diese Arten umgeleitet
const make5a=T.make;T.make=function(o){if(o?.beast?.cat&&OWN[o.kind]){if(T.ownOff){const [k,l,x]=FALL[o.kind];return make5a.call(this,{...o,kind:k,limb:o.kind==='legclaw'||o.kind==='combo'?o.limb||l:l,...x});}return ownMake(o);}return make5a.apply(this,arguments);};
const se=T.stepEntry;T.stepEntry=function(e,dt){return e?.own?ownStep(e,dt):se.apply(this,arguments);};
const st=T.step;T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur;if(!e?.own)return st.apply(this,arguments);
 if(ownStep(e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
const pt=T.paint;T.paint=function(cv,e=T.cur){if(!e?.own)return pt.apply(this,arguments);if(!cv||!T.ready()||!e.beast)return false;const t0=performance.now();paintOwn(cv,e);T.ms=T.ms*.9+(performance.now()-t0)*.1;return true;};
T.CAT_KINDS.push(...T.CAT_OWN);
})();
