'use strict';
// WAS DIE DATEI TUT: NAHAUFNAHMEN DER KATZEN: „Katze verletzt Mensch“ (KA5a/KA5b) mit der Katze in den Bildern von TIER_SHOTS, „Mensch verletzt Katze“ (KA6a), „Tier gegen Katze“ (KA6b) und „Drag“ beim Beinbiss (KA3g2, gleichzeitig mit der Arena).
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
// · KA16b (06.12.2026): Säbelzahnkatzen (Bauart I) zeigen abgebrochene Säbel als Stumpf in allen Nahaufnahmen (b.fig.sabreBroken, beast.brk, catView().brk)
//   und ein eigenes Bild „Säbel bricht an Rüstung“ (kind 'sabre' mit snap, Abschnitt „KA16b“ unten). Notausschalter ?katzeSaebelNah=0 (T.sabreOff: wie vorher).
// · Die Pranke: TIER_SHOTS malt die Bärenpranke über e.paws (ein Bild je Größe); für Katzen liegt dort ein Vorrat, der die Katzenpranke der Sorte liefert.
// Nur Darstellung, ändert keinen Kampfwert. Notausschalter: ?katzeNah=0 (keine Katzen-Nahaufnahmen), ?katzeNahKopf=0 (alter Kopf, Bärenpranke).
// =====================================================================================================
(()=>{
const T=window.TIER_SHOTS,C=window.KATZE;if(!T||!C)return;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
T.catOff=false;try{if(new URLSearchParams(location.search).get('katzeNah')==='0')T.catOff=true;}catch{}
// KA26b: In den Prankenhieben von TIER_SHOTS (Brust, Bauch, Arm, Gesicht) schwingt die Pranke nach dem Treffer aus dem Bild; der Unterarm des Bildes ist nur
// 30 cm lang, sein hinteres Ende erschien dabei als gerade abgeschnittener Stumpf mitten auf der Brust. Der Arm wird hier nach hinten verlängert (Fell gespiegelt
// fortgesetzt, ohne Naht), so reicht er immer bis aus dem Bild zum Körper der Katze; nach dem Strich zieht die Katze die Pranke zurück (armZurueck). Nur Prankenhiebe (kind 'claw')
// der Katzen, tier-shots.js bleibt unverändert. Notausschalter ?katzeNah26b=0.
T.armLang=true;try{if(new URLSearchParams(location.search).get('katzeNah26b')==='0')T.armLang=false;}catch{}
// Ausholen und Zurückziehen (Zeiten wie im Prankenhieb von tier-shots.js: Treffer 0,6 s, Strich 0,16 s, Pranke bis 0,5 s danach gezeichnet): tier-shots.js lässt
// die Pranke nach dem Strich weiter nach links unten aus dem Bild fahren (95 Punkte); die Katze zieht sie stattdessen am Ende der Furchen den Arm entlang
// zurück, nach rechts oben aus dem Bild (zum eigenen Körper). Rückgabe: wie weit das Bild der Pranke gegenüber der Spitze von tier-shots.js nach hinten rückt.
const ez=v=>{v=v<0?0:v>1?1:v;return v*v*(3-2*v);};
function armZurueck(e){const a=(e.t||0)-.6-.16;if(a<=0)return 0;return Math.round(95*ez(a/.4)+175*ez((a-.04)/.3));}
function armLang(S,pc){const E=Math.round(70*pc),R=Math.max(4,Math.round(12*pc)),o=S.cv,cv=document.createElement('canvas');cv.width=o.width+E;cv.height=o.height;
 const q=cv.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(o,E,0);
 for(let x=E,i=0;x>0;x-=R,i++){const w=Math.min(R,x);q.save();if(i%2===0){q.translate(x,0);q.scale(-1,1);q.drawImage(o,0,0,w,o.height,0,0,w,o.height);}else q.drawImage(o,R-w,0,w,o.height,x-w,0,w,o.height);q.restore();}
 return {...S,cv,tip:{...S.tip,x:S.tip.x+E}};}
const NAH=()=>{const N=window.KATZE_NAH;return N&&!N.off?N:null;};
// KA16b: wie viele Säbel der Katze abgebrochen sind (nur Bauart I)
T.sabreOff=false;try{if(new URLSearchParams(location.search).get('katzeSaebelNah')==='0')T.sabreOff=true;}catch{}
T.brkOf=a=>T.sabreOff||C.breed((a?.katze||a?.cat||a)?.breed)?.bauart!=='I'?0:cl((a?.fig?.sabreBroken||0)|0,0,2);

// ---------------------------------------------------------------- Das Tier: Katze
// Muster der Sorte auf dem Körper: einmal je Maßstab als Bild vorgezeichnet (Lage relativ zum Körper), je Bild nur über den Körper gelegt (source-atop)
function bodyPat(N,L,k){const key='b'+k.toFixed(2);L.bpat??=new Map();let cv=L.bpat.get(key);if(cv!==undefined)return cv;if(L.bpat.size>6)L.bpat.clear();
 if(!L.pat||L.pat==='none'){L.bpat.set(key,null);return null;}
 const W=480,H=300,ox=W/2,oy=H-50;cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d'),im=q.createImageData(W,H),d=im.data,pc=[...[1,3,5].map(i=>parseInt(L.patC.slice(i,i+2),16))],
  s=L.pat==='stripe'?2.8:L.bauart==='H'?1.3:L.bauart==='G'?1.7:L.pat==='cloud'?2.2:2.5,a=L.patA??1;// Größe eines Musterkästchens in Welt-Einheiten (Rosette eines Leoparden rund 7 cm, Tigerstreifen rund 12 cm auseinander)
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){const X=(u-ox)/k,Y=(v-oy)/k,f=N.furAt(L,X,Y,s,Math.PI/2);if(!f)continue;const i4=(v*W+u)*4;d[i4]=pc[0];d[i4+1]=pc[1];d[i4+2]=pc[2];
  d[i4+3]=Math.round(255*(L.melan?.42*f:f>=1?.85*Math.min(1,a*1.15):.3));}
 q.putImageData(im,0,0);cv.ox=ox;cv.oy=oy;L.bpat.set(key,cv);return cv;}
T._catBodyPat=bodyPat;// KA6: Muster der Sorte auch für die Nahaufnahmen „Mensch verletzt Katze“ usw.
const noHead=()=>{};
T.cat=function(a){const N=NAH(),D0=a.katze||a.cat||a,L=N?N.look(D0):null,SH0=a.P?.SH||a.fig?.SH||C.shapeOf(D0),built=!!C.breed(D0.breed)?.built;
 // Körper in den Farben der Sorte; noch nicht gebaute Sorten haben die Gestalt des Löwen: ohne eigene Mähne nur so viel Mähne, wie die Sorte hat
 const D=L?{...D0,appearance:{...D0.appearance,colors:{...D0.appearance.colors,...L.col,tuft:D0.appearance.colors.tuft||L.patC}}}:D0,
  SH=L&&!built?{...SH0,mane:Math.min(SH0.mane,(L.ruff||0)*.9),maneBelly:L.ruff>1?SH0.maneBelly:0}:SH0,A=C.actor(D,'stand');A.SH=SH;A.facing=1;A.wounds=(a.wounds||[]).map(w=>({...w}));const brk=A.sabreBroken=T.brkOf(a);
 const sz=C.szOf(D,SH),hs=SH.headS;let bl=0;
 return {name:a.g?.name||D0.name||'The cat',cat:true,col:L?L.paw:D0.appearance?.colors||null,look:null,catLook:L,kg:D0.weight||190,sloth:false,polar:false,keys:null,cm:C.CM,brk,
  // KA16b: Lage eines Punkts (Kopfrahmen) im Bild, wenn draw(c,P,o) die Katze zeichnet, und Bildpunkte je Kopfeinheit
  headPt(P,o,X,Y){const al=N.gape(L,cl(o.mouth||0)),G=N.geo(L);A.over={he:o.he||0,ne:o.ne||0,mouth:0,lip:1,ear:-1,claws:1};const R=C.rig(A,0),q=o.k*sz,hy0=Math.min(R.hcy,-.25-6*hs),mX=G.tip-2.4,mY=G.lipY(mX)+(mX-G.Hx)*Math.sin(al)*.5,co=Math.cos(R.he)*hs,si=Math.sin(R.he)*hs;
   return {x:P.x+q*(co*(mX-X)+si*(mY-Y)),y:P.y-q*(-si*(mX-X)+co*(mY-Y)),pc:q*hs,he:R.he};},
  // Körper: hängt nicht an der Kopfneigung (den Kopf malt KATZE_NAH), darum einmal je Maßstab, Halswinkel und Wundenzahl als Bild vorgezeichnet und je Bild
  // nur hingelegt (Zeichenarbeit klein, Regel 5); Atmen und Schwanzwippen stehen in der kurzen Nahaufnahme still.
  body:null,bodyKey:'',
  draw(c,P,o){const al=L?N.gape(L,cl(o.mouth||0)):0;A.over={he:o.he||0,ne:o.ne||0,mouth:L?0:o.mouth,lip:1,ear:-1,claws:1};const R=C.rig(A,0),k=o.k,hy0=Math.min(R.hcy,-.25-6*hs);
   const G=L?N.geo(L):null,mX=G?G.tip-2.4:9.5,mY=G?G.lipY(mX)+(mX-G.Hx)*Math.sin(al)*.5:2.9,co=Math.cos(R.he)*hs,si=Math.sin(R.he)*hs,mx=R.hcx+co*mX+si*mY,my=hy0-si*mX+co*mY;
   const px=Math.round(P.x+k*sz*mx),py=Math.round(P.y-k*sz*my);
   if(!L){C.draw(c,A,px,py,k,-1,{time:o.t,noShadow:true,px:1/k});return;}
   const key=k.toFixed(2)+'|'+Math.round((o.ne||0)*20)+'|'+A.wounds.length,BW=600,BH=320,ox=240,oy=290;
   if(this.bodyKey!==key){const cv=this.body||(this.body=document.createElement('canvas'));cv.width=BW;cv.height=BH;const q=cv.getContext('2d');q.imageSmoothingEnabled=false;
    const hk=SH.head,h0=C.HEADS[hk];C.HEADS[hk]=noHead;try{C.draw(q,A,ox,oy,k,-1,{time:0,noShadow:true,noHeadMane:true,px:1/k});}finally{C.HEADS[hk]=h0;}
    const pat=bodyPat(N,L,k);if(pat){q.save();q.globalCompositeOperation='source-atop';q.translate(ox,oy);q.scale(-1,1);q.drawImage(pat,-pat.ox,-pat.oy);q.restore();}this.bodyKey=key;}
   c.drawImage(this.body,px-ox,py-oy);
   bl=o.blood||0;c.save();c.translate(px,py);c.scale(-k*sz,k*sz);c.transform(co,-si,si,co,R.hcx,hy0);N.drawHead(c,L,k*sz*hs,{mouth:cl(o.mouth||0),lip:1,t:o.t,strike:o.strike??cl((cl(o.mouth||0)-.25)/.45),die:o.die||0,brk:o.brk??this.brk},bl);c.restore();}};};
// Kopf vormalen (beim Aufbau des Kampfs, in Leerlaufpausen): Größen der Nahaufnahmen (Maßstab 1,84 … 2,05 × cm)
T.prewarmCat=function(a){const N=NAH();if(!N||!a?.katze)return;const D=a.katze,SH=a.P?.SH||C.shapeOf(D),L=N.look(D),f=C.CM*C.szOf(D,SH)*SH.headS;N.prewarm(L,[1.84,1.95,2,2.05].map(k=>k*f),1,T.brkOf(a));
 const id=window.requestIdleCallback||(g=>setTimeout(g,60));for(const k of [2.05,1.95,2])id(()=>bodyPat(N,L,k*C.CM));};

// ---------------------------------------------------------------- Texte (Englisch, schwarzer Humor; ersetzen die Bärentexte)
const SIDE=id=>id[0]==='l'?'left':'right',LIMB_EN={h:'hand',fa:'forearm',ua:'arm',f:'foot',sh:'leg below the knee',t:'leg'};
const BP={head:'head',neck:'throat',ls:'left shoulder',rs:'right shoulder',chest:'chest',belly:'belly',lua:'left arm',rua:'right arm',lfa:'left forearm',rfa:'right forearm',lh:'left hand',rh:'right hand',lt:'left thigh',rt:'right thigh',lsh:'left calf',rsh:'right calf',lf:'left foot',rf:'right foot'};
const Cap=s=>s[0].toUpperCase()+s.slice(1);
function catTexts(e,o){const att=e.beast.name,name=e.g?.name||'Someone',kg=Math.round(e.beast.kg),L=e.beast.catLook||{},brk=e.beast.brk||0,sab=(L.sabre||0)>1&&brk<2,lion=L.bauart==='A',tig=L.bauart==='B',p=e.part;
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
  e.line3=e.kill?'the cat lets go when there is nothing left to hold.':p==='head'?(e.helm?(e.helm.mat==='metal'?'the fangs slide off the bronze. The neck does not.':'the leather cap is chew toy now.'):(sab?(brk?'one dagger left, one skull. The skull still loses.':'two daggers, one skull. The skull loses.'):'four fangs, one head. Cats bite where it counts.')):
   e.armored?'the bronze dents. The fangs find the gap.':e.zone==='leg'?'he will limp. If he walks again.':e.zone==='body'?'the ribs creak between the jaws.':'fangs to the bone, then the shaking.';return;}
 if(e.kind==='tear'){const k=e.limb.slice(1),s=SIDE(e.limb);e.title=Cap(s)+' '+LIMB_EN[k]+' torn off';e.line1=att+' braces its hind legs and wrenches '+name+"'s "+s+' '+LIMB_EN[k]+':';
  e.line3='skin, muscle, sinew, bone. In that order.';if(e.toss)e.line3b='then it bats it about. Cats play with their food.';return;}
 if(e.kind==='flay'){e.title='Face torn off';e.line1=att+' sinks its teeth into '+name+"'s face:";e.line3=e.helm?'the cap stays on. The face does not.':'brow to chin, in one piece. Lions eat the soft parts first.';}}

// ---------------------------------------------------------------- Aufbau: nur für Katzen umgeleitet
const baseMake=T.make;
T.make=function(o){const e=baseMake.apply(this,arguments);if(!o?.beast?.cat)return e;
 try{catTexts(e,o);}catch{}
 // Pranke: die Bilder von TIER_SHOTS holen ihre Pranke aus e.paws (Schlüssel Bildpunkte je cm und blutig); hier liefert jeder Schlüssel die Katzenpranke
 const N=NAH(),L=o.beast.catLook;if(N&&L){const kg=o.beast.kg,sd=e.seed;e.paws=new Proxy({},{get(tg,k){if(typeof k!=='string')return tg[k];if(T.armLang&&e.kind==='claw'){const pc=parseFloat(k);if(!(pc>0))return undefined;const kk=k+'|lang';if(!(kk in tg))tg[kk]=armLang(N.paw(L,kg,pc,k.endsWith('b'),sd),pc);const S=tg[kk],D=armZurueck(e);return D?{...S,tip:{x:S.tip.x+D,y:S.tip.y}}:S;}if(!(k in tg)){const pc=parseFloat(k);if(!(pc>0))return undefined;tg[k]=N.paw(L,kg,pc,k.endsWith('b'),sd);}return tg[k];}});}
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
function ownTexts(e){const att=e.beast.name,name=e.g?.name||'Someone',L=e.beast.catLook||{},sab=(L.sabre||0)>1,lion=L.bauart==='A',kg=Math.round(e.beast.kg||190),one=e.kind==='sabre'&&e.brk===1;
 if(e.snap){snapTexts(e,att,name,kg);return;}
 const X={grip:['Claws in the shoulders',att+' sinks both forepaws into '+name+"'s shoulders:",e.armored?'the shoulder plates squeal. The claws find the straps.':'and pulls him in. Close enough to smell its breath. Much too close.'],
  rake:[e.kill?'Opened up':'Hind-leg rake',att+' hugs '+name+' close and kicks with both hind feet:',e.kill?'the front paws hold him. The back paws empty him.':e.armored?'the armour takes the first kick. Not the second.':'the belly opens in strips. House cats do this to cushions.'],
  sabre:[sab?(e.kill?'Sabre to the throat':'Sabre stab'):(e.kill?'Fangs to the throat':'Throat stab'),att+(one?' stabs its one remaining sabre into ':sab?' gapes wide and stabs both sabres into ':' drives its canines into ')+name+"'s neck:",one?(e.kill?'one blade, one throat. The other was never really needed.':'one hole instead of two. It pumps just as well.'):e.kill?'two blades, one throat. He empties in seconds.':'two holes, both pumping. Time is now short.'],
  legclaw:[e.kill?'Hamstrung':'Leg raked',att+' swipes low at '+name+"'s "+(PARTN[e.part]||'leg')+':',e.armored?'the greave turns two claws. Two is not four.':e.kill?'he goes down and stays down. The cat prefers them that way.':'four furrows to the bone. He will dance differently now.'],
  combo:['Left, right',att+' boxes '+name+' with both paws, right then left:',e.kill?'the second paw was unnecessary. Cats do not care.':e.armored?'the bronze rings twice. Like a dinner bell.':'eight furrows, criss-crossed. The cat calls it grooming.'],
  napehold:['Nape bite',att+' pins '+name+' down and bites into the back of his neck:',e.helm?'the helmet saves the spine. Not the neck around it.':'the fangs miss the gap between the vertebrae. This time.'],
  choke:[e.kill?'Strangled':'Choked',att+' clamps its jaws on '+name+"'s throat and waits:",e.kill?(lion?'the kicking slows, then stops. The lion holds on a little longer. Lions are thorough.':'the kicking slows, then stops. The eyes stay open. Nobody is home.'):'he goes limp. The cat lets go. '+kg+' kilos of patience, briefly exhausted.']}[e.kind];
 [e.title,e.line1,e.line3]=X;}
function ownMake(o){const v=o.victim,g=v?.g||o.g,e={kind:o.kind,own:true,part:o.limb||'chest',g,team:v?.team??o.team??1,beast:o.beast,t:0,parts:[],stains:[],drips:[],shake:0,flash:0,ev:{},seed:(Math.random()*1e5)|0,preview:!!o.preview,onEnd:o.onEnd||null,
  kill:!!o.kill,armored:!!o.armored,imp:IMP,len:OWN[o.kind],brk:o.beast.brk||0};
 if(o.kind==='sabre'&&o.snap)snapInit(e,o);
 e.helm=helmOf(g);if(e.kind==='legclaw'){if(!/^[lr](t|sh|f)$/.test(e.part))e.part='lt';if(e.part[1]==='f')e.part=e.part[0]+'sh';e.right=e.part[0]==='r';}
 if(e.kind==='combo')e.part=['chest','belly'].includes(e.part)?e.part:'chest';if(e.kind==='rake')e.part='belly';
 if(e.kind==='choke'&&!e.kill)e.len=5.2;if(e.kind==='sabre'&&e.kill&&!e.snap)e.len=5.0;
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

// ================================================================ KA16b: Säbel bricht an Rüstung (06.12.2026)
// Echtes Tier (Regel 7): Die Säbel waren lang, flach und quer kaum belastbar; auf etwas Hartem rutscht die Spitze nicht ein, der Druck des Nackens biegt die
// Klinge, sie bricht quer im oberen Drittel. Ablauf: Maul über 90° offen, der Säbel kommt von oben auf Helm oder Schulterplatte, sitzt kurz auf und biegt sich
// (Kratzer, Funken bei Metall), bricht; das Stück wirbelt weg, springt einmal auf und bleibt liegen, Zahnsplitter fliegen; die Katze sackt mit dem Schwung
// nach, reißt den Kopf zurück und faucht mit dem Stumpf. Er hat eine Beule, einen Kratzer und lebt meistens noch.
// part 'neck' = der Helm (schützt Kopf und Hals), 'ls'/'rs' = Schulterplatte; seine rechte Schulter ist im Bild links: dort liegt das ganze Bild gespiegelt.
const SNAP=.16,PRESS=2.2,HOLDK=1.75;// Bruch nach dem Aufsetzen (s), Druck nach unten (Bildpunkte), Vergrößerung der Katze
const matOf=(g,part)=>{try{const A=window.DOG?.armorMat?.({g},part);return A?A.m:null;}catch{return null;}};T.snapMat=matOf;
function snapInit(e,o){const p=['ls','rs','neck'].includes(o.limb)?o.limb:'neck';e.mat=o.mat||matOf(e.g,p);if(!e.beast.catLook||!e.beast.headPt||!e.mat)return;// ohne Rüstung an der Stelle (Vorschau) bleibt es beim Säbelzahnstich
 e.snap=true;e.part=p;e.right=p==='rs';e.len=5.2;e.n1=cl(e.brk||1,1,2);e.n0=e.n1-1;e.hp=p==='neck'?{x:101,y:66}:{x:116,y:82};
 const N=window.KATZE_NAH,h=e.beast.headPt({x:0,y:0},{k:HOLDK*(e.beast.cm||2.2),he:0,mouth:1},0,0);N.prewarm(e.beast.catLook,[h.pc],1,e.n0);N.prewarm(e.beast.catLook,[h.pc],1,e.n1);}
function snapTexts(e,att,name,kg){const helm=e.part==='neck',last=e.n1===2,soft=e.mat==='leather',what=helm?'helmet':BP[e.part].split(' ')[0]+' shoulder '+(soft?'guard':'plate');
 e.title=last?'Last sabre snapped':'Sabre snapped';e.line1=att+' aims for the throat and stabs '+(helm?'the helmet':'the '+what)+':';
 e.line3=e.kill?'the sabre breaks. So does he. The judges call it a draw.':last?'both gone. What is left is '+kg+' kilos of bad mood.':soft?'beaten by a piece of cow. The cat will not mention this at home.':'metal one, tooth nil. Somewhere a blacksmith smiles.';}
// Lage der Katze je Zeitpunkt: so, dass die Säbelspitze auf dem Zielpunkt sitzt (vor dem Bruch), danach Nachsacken, Zurückreißen, Fauchen
function snapPose(e){const a=e.t-e.imp,k=HOLDK*(e.beast.cm||2.2),L=e.beast.catLook,N=window.KATZE_NAH,come=a<0?ease(e.t/e.imp):1,b=a-SNAP,drop=b<0?0:ease(b/.1)*(1-ease((b-.14)/.35)),back=b<.14?0:ease((b-.14)/.5),
  wut=back>=1?Math.sin(a*17)*.5*Math.exp(-(b-.64)*1.1):0,he=(e.part==='neck'?.82:.34)+.12*(1-come)+(a>0&&b<0?-.05*a/SNAP:0)-.12*drop+.06*back+wut*.03,mouth=a<0?.6+.4*come:1-.3*ease(b/.12)*(1-back)-.12*back,o={k,he,mouth},tp=N.sabrePt(L,1,e.n0===1),q=e.beast.headPt({x:0,y:0},o,tp.x,tp.y),pr=a<0?0:b<0?PRESS*a/SNAP:PRESS;
 const X=e.hp.x-q.x+34*(1-come)+(e.part==='neck'?10:15)*back+wut;let Y=e.hp.y-q.y-40*(1-come)+pr+7*drop+(e.part==='neck'?10:2)*back,ey=N.geo(L).eye,eyY=Y+e.beast.headPt({x:0,y:0},o,ey[0],ey[1]).y;if(back>0)Y+=cl(15-eyY,0,26)*back;/* das Auge bleibt beim Fauchen im Bild, auch bei den größten Katzen */return {a,b,P:{x:X,y:Y},o,pc:q.pc,he:q.he};}
T._snapPose=snapPose;// für den Test (Sprung je Bild, Spitze auf der Rüstung)
function snapStep(e,dt){const a=e.t-e.imp,H=e.hp,metal=e.mat!=='leather';
 if(once(e,'hit',e.imp)){e.shake=3;e.flash=metal?.18:.08;if(metal)for(let i=0;i<9;i++)spark(e,H.x,H.y,rnd(50,130),-1.57+rnd(-1.3,1.3));}
 if(a>0&&a<SNAP&&metal){e.acc=(e.acc||0)+dt;if(e.acc>.03){e.acc=0;spark(e,H.x,H.y,rnd(40,90),-1.57+rnd(-1.4,1.4));}}
 if(once(e,'snap',e.imp+SNAP)){e.shake=6;e.flash=.45;const S=snapPose(e),N=window.KATZE_NAH,L=e.beast.catLook,t1=N.sabrePt(L,1),m=N.sabrePt(L,.6,e.n0===1),c=e.beast.headPt(S.P,S.o,m.x,m.y),r=N.sabrePt(L,N.STUMP),c2=e.beast.headPt(S.P,S.o,r.x,r.y);
  e.frag={x:c.x,y:c.y,vx:-46,vy:-74,an:S.he,w:-11,pc:S.pc,n:0,flat:-Math.atan2(t1.y-r.y,r.x-t1.x)};
  for(let i=0;i<14;i++){const an=rnd(-Math.PI,0),v=rnd(30,120);e.parts.push({x:c2.x,y:c2.y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:rnd(.5,1.3),s:Math.random()<.3?2:1,c:Math.random()<.6?'#f2ecdc':'#c6b898'});}}
 if(once(e,'cut',e.imp+SNAP+.12)){const x=H.x-(e.part==='neck'?4:12),y=H.y+(e.part==='neck'?9:3);e.cut={x,y};blood(e,x,y,e.kill?14:5,50,-1.8,1.1);drip(e,x,y+1,e.kill?26:12,e.kill?18:8);if(e.kill){drip(e,x-2,y+2,24,16);drip(e,x+2,y+2,20,14);}}
 const f=e.frag;if(f?.rest)f.an+=(lieAn(f)-f.an)*Math.min(1,dt*13);else if(f){f.vy+=210*dt;f.x+=f.vx*dt;f.y+=f.vy*dt;if(f.n)f.an+=(lieAn(f)-f.an)*Math.min(1,dt*13);else f.an+=f.w*dt;const fl=87;if(f.y>fl&&f.vy>0){f.y=fl;f.n++;if(f.n>=3)f.rest=true;else{f.vy*=-.34;f.vx*=.45;if(metal)e.shake=Math.max(e.shake,.8);}}}}
// liegt flach: nächste Lage, in der das Stück waagerecht ist
const lieAn=f=>f.lie??=f.flat+Math.round((f.an-f.flat)/Math.PI)*Math.PI;
const spark=(e,x,y,v,an)=>e.parts.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:rnd(.12,.4),s:1,c:['#fff6d0','#ffd56a','#ff9a3c'][Math.random()*3|0]});
function snapPaint(ctx,W,H,e,o,B){const S=snapPose(e),{a,b}=S,out=e.kill&&a>2.6,soft=e.mat==='leather',P=e.hp,jolt=b<0?0:Math.exp(-b*5)*Math.sin(b*22),
  V=faceView(e,W,H,e.t,{mood:a<0?'terror':b<.5?'shock':out?'out':e.kill?'pain':a<2?'pain':'nervous',pale:e.kill?cl(a/2.4)*.8:0,blood:e.kill?cl(a/1.5)*.4:0,hurt:cl(a/1)*(e.kill?1:.3),sink:a<0?0:1.5*cl(a/SNAP)+jolt*1.5+(out?ease(a-2.6)*8:0),tilt:(e.right?1:-1)*(a<0?0:.035*cl(a/SNAP)*(1-.6*ease((b-.4)/.8))+jolt*.02)+(out?ease(a-2.6)*.1:0)});
 const M0=mask(W,H,V.x0,V.y0,V.s,e.right),Bd=Bm(B,M0);
 if(a>=0){// Beule und Kratzer: die Spitze rutscht ein Stück, dann bricht der Säbel
  const n=Math.round(3+6*cl(a/SNAP));for(let j=0;j<n;j++){const x=P.x-j*.9,y=P.y+j*.45;Bd(x,y,1,1,soft?'#1f130b':'#2b2f33');Bd(x,y-1,1,1,soft?'#b98d5c':'#f3f6f4');}
  for(let y=-2;y<=2;y++)for(let x=-3;x<=3;x++){const d=Math.hypot(x/1.5,y);if(d<2.1)Bd(P.x+x,P.y+y,1,1,d<1?(soft?'#150c07':'#1d2023'):y>0?(soft?'#a87b4c':'#e4eae8'):(soft?'#38230f':'#4c5358'));}}
 if(e.cut){Bd(e.cut.x-1,e.cut.y,3,1,'#5d140f');Bd(e.cut.x,e.cut.y+1,2,1,'#a3261b');}
 const q=gTier.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;q.save();try{e.beast.draw(q,{x:S.P.x,y:S.P.y},{...S.o,blood:e.kill&&b>.14?.1:0,t:e.t,strike:1,brk:b<0?e.n0:e.n1});}finally{q.restore();}o.drawImage(gTier,0,0);
 const f=e.frag;if(f&&b>=0){const h=window.KATZE_NAH.shard(e.beast.catLook,f.pc);if(f.rest)B(f.x-h.oy*.7,f.y+2,h.oy*1.4,1,'rgba(0,0,0,.35)');o.save();o.imageSmoothingEnabled=false;o.translate(Math.round(f.x),Math.round(f.y));o.rotate(f.an);o.scale(-1,1);o.drawImage(h.cv,-Math.round(h.ox),-Math.round(h.oy));o.restore();}
 drops(o,e);compose(ctx,W,H,V,e,o,0,0);vign(ctx,W,H,a>0?(e.kill?.35:.16):0);finish(ctx,W,H,e,b);}

// ---------------------------------------------------------------- Ablauf je Bild
function ownStep(e,dt){e.t+=dt;const a=e.t-e.imp,k=e.kind,cm=e.beast.cm||2.2;
 if(e.snap)snapStep(e,dt);
 else if(k==='grip'){for(const sd of ['ls','rs']){const P=SPOT[sd];if(once(e,'h'+sd,e.imp+(sd==='rs'?.06:0))){e.shake=4;e.flash=.22;blood(e,P.x,P.y,e.armored?3:9,70,-1.9,1.2);if(!e.armored)for(let i=0;i<3;i++)drip(e,P.x-5+i*4,P.y+1,18,10);}}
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
 if(e.snap){snapPaint(ctx,W,H,e,o,B);return;}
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
  holes(Bm(B,M0),sab?[{x:P.x-4,y:P.y-5,dx:.15,dy:1,l:7},{x:P.x+4,y:P.y-3,dx:.15,dy:1,l:6}].slice(0,e.brk?1:2):[{x:P.x-3,y:P.y-2,dx:0,dy:1,l:3},...(e.brk?[]:[{x:P.x+3,y:P.y-1,dx:0,dy:1,l:3}]),{x:P.x-2,y:P.y+5,dx:0,dy:1,l:2},{x:P.x+3,y:P.y+6,dx:0,dy:1,l:2}],a,sab);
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
const make5a=T.make;T.make=function(o){if(o?.beast?.cat&&OWN[o.kind]){if(T.ownOff){const [k,l,x]=FALL[o.kind];return make5a.call(this,{...o,kind:k,limb:o.kind==='legclaw'||o.kind==='combo'?o.limb||l:l,...x});}return ownMake(o.kind==='sabre'&&!o.snap&&o.beast.brk>=2?{...o,kind:'choke'}:o);}/* KA16b: ohne Säbel würgt sie wie jede Katze */return make5a.apply(this,arguments);};
const se=T.stepEntry;T.stepEntry=function(e,dt){return e?.own?ownStep(e,dt):se.apply(this,arguments);};
const st=T.step;T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur;if(!e?.own)return st.apply(this,arguments);
 if(ownStep(e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
const pt=T.paint;T.paint=function(cv,e=T.cur){if(!e?.own)return pt.apply(this,arguments);if(!cv||!T.ready()||!e.beast)return false;const t0=performance.now();paintOwn(cv,e);T.ms=T.ms*.9+(performance.now()-t0)*.1;return true;};
T.CAT_KINDS.push(...T.CAT_OWN);

// ---------------------------------------------------------------- KA16b: Auslösung im Kampf und Vorschau im Editor
// Der Bruch selbst steht in dist/katze-saebel.js (unverändert): bricht beim Stich ein Säbel, zeigt der sichtbare Kampf dieses Bild statt des Säbelzahnstichs,
// immer (höchstens zweimal je Katze). Gerechnete Serien zeigen nichts. Kampfwerte unverändert.
const K=C.K;if(K?.SB&&K.I&&!T.sabreOff){let serie=0;const s0=K.series;if(s0)K.series=function(){serie++;try{return s0.apply(this,arguments);}finally{serie--;}};
 const $=id=>document.getElementById(id),wahl=()=>$('nahSaebel')?.value||'',sb0=K.SB.bite;
 K.SB.bite=function(b,V){const show=K.shot,n0=b.fig?.sabreBroken||0;if(!show||!K.OPT.nah||serie||T.catOff||T.ownOff||!NAH()||!T.ready()||!M.s.battle?.actors.includes(b))return sb0.apply(this,arguments);
  const strike=K.I.strike,dead0=V?.g?.dead,broke=()=>(b.fig.sabreBroken||0)>n0,W=K.SB_WERTE,force=/^snap/.test(wahl())&&$('nahKampf')?.checked&&!n0,old=force?{BREAK:W.BREAK,GLANCE:W.GLANCE}:null;let at='neck',r;
  if(force)W.BREAK={leather:1,medium:1,metal:1};// nur Editor: „im Kampf“ mit „bricht“ gewählt, der erste Stich auf Rüstung bricht sicher
  K.I.strike=function(a1,a2,a3,a4,where){if(a1===b&&broke())at=where||'neck';return strike.apply(this,arguments);};K.shot=function(kind){return kind==='sabre'&&broke()?true:show.apply(this,arguments);};
  try{r=sb0.apply(this,arguments);}finally{K.I.strike=strike;K.shot=show;if(old)Object.assign(W,old);}
  if(broke())try{T.play({kind:'sabre',snap:true,limb:at,victim:V,beast:T.cat(b),armored:true,kill:!dead0&&!!V.g.dead});}catch{}
  return r;};
 // Vorschau: Auswahl „Säbel“ im Reiter Nahaufnahmen (nur bei Säbelzahnkatzen sichtbar), gilt für alle Bilder der Katze ohne Kampf
 const nach=$('nahTod')?.closest('label');if(nach){nach.insertAdjacentHTML('afterend','<label id="nahSaebelFeld" hidden>Säbel (Säbelzahnkatzen)<select id="nahSaebel"><option value="">beide ganz</option><option value="1">einer abgebrochen</option><option value="2">beide abgebrochen</option><option value="snap">bricht am Helm (Säbelzahnstich, Gegner mit Rüstung)</option><option value="snapls">bricht an der linken Schulter</option><option value="snaprs">bricht an der rechten Schulter</option></select></label>');
  const feld=()=>{$('nahSaebelFeld').hidden=C.breed($('sorteA')?.value)?.bauart!=='I';};document.addEventListener('input',feld);document.addEventListener('change',feld);document.addEventListener('click',()=>setTimeout(feld));setTimeout(feld,500);
  const play0=T.play;T.play=function(o){const w=wahl(),c=o?.preview&&w?M.s.battle?.actors.find(x=>x.katze&&x.team===0):null;if(!c||C.breed(c.katze.breed)?.bauart!=='I')return play0.apply(this,arguments);
   const sn=/^snap/.test(w);if(!sn||o.kind==='sabre'){c.fig.sabreBroken=sn?1:+w;if(o.beast?.cat)o={...o,beast:T.cat(c)};if(sn)o={...o,snap:true,limb:w.slice(4)||'neck'};}
   return play0.call(this,o);};}}
})();

// =====================================================================================================
// KA6a MENSCH VERLETZT KATZE (30.11.2026): kind:'catHurt', nach dem Muster von „Mensch verletzt Bär“ (baer-shots.js B6a), eigener Abschnitt mit eigenem
// Gültigkeitsbereich; tier-shots.js und baer-shots.js bleiben unverändert.
// · TIER_SHOTS.play({kind:'catHurt', victim:katze, attacker:mensch, part:'kopf'|'hals'|'brust'|'bauch'|'vl'|'hl'|'schwanz', cls, wItem, dmg, kill, wound, front}).
//   dmg in Gewebepunkten der Katze (wie b.wounds in katze-kampf.js). Der Schwanz ist nur in der Galerie wählbar (im Kampf trifft niemand den Schwanz).
// · Die Katze ist die echte Katze aus KATZE.draw in den Farben und mit dem Muster ihrer Sorte, Kopf aus KATZE_NAH (wie TIER_SHOTS.cat), mit allen Wunden
//   aus der Arena; die neue Wunde sitzt an derselben Stelle (Stelle und Versatz u, v aus b.wounds). Kleine Katzen werden näher gezeigt (Maßstab je Gewicht).
// · Echtes Tier als Maßstab: kurzes dichtes Fell, dünne lose Haut, kaum Fett (anders als der Bär): ein Schnitt öffnet sofort rotes Muskelfleisch, die lose
//   Haut klafft und verrutscht, das Fellmuster läuft über die Wundränder; Blut färbt helles Fell schnell. Die Mähne fängt Hiebe an Kopf und Hals: die Klinge
//   verfängt sich, Haarbüschel fliegen, der Schnitt bleibt kürzer. Reaktion: Ruck weg vom Schlag, Kopf zum Angreifer, Maul auf (Fauchen); tödlich: sie sackt weg.
// · Waffenarten wie beim Bären (je eigene Bewegung): Schwert, Dolch, Speer, Dreizack, Axt, Hellebarde, Keule/Hammer, Faust, Pfeil, Bolzen, Wurfspeer, Wurfaxt;
//   das Netz zeigt keine Nahaufnahme (die Katze zerreißt es). Notausschalter ?katzeWunde=0 (TIER_SHOTS.catHurtOff).
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS,C=window.KATZE;if(!M||!T||!C||T.catOff)return;

const FW=160,FH=104,IMP=.6;
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+Math.random()*(b-a),hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
T.catHurtOff=false;try{if(new URLSearchParams(location.search).get('katzeWunde')==='0')T.catHurtOff=true;}catch{}
const NAH=()=>{const N=window.KATZE_NAH;return N&&!N.off?N:null;};

// ---------------------------------------------------------------- Waffenarten
// id der Waffe (data.js) → Art der Bewegung. proj: geworfen bzw. geschossen.
const hurtClass=T.catHurtClass=function(id='',proj){if(/net/.test(id))return null;if(/crossbow/.test(id))return 'bolt';if(/bow/.test(id))return 'arrow';if(/javelin/.test(id))return proj?'javelin':'spear';
 if(/throwaxe/.test(id))return proj?'throwaxe':'axe';if(/dagger/.test(id))return 'dagger';if(/trident/.test(id))return 'trident';if(/halberd/.test(id))return 'halberd';if(/spear/.test(id))return 'spear';
 if(/axe/.test(id))return 'axe';if(/club|mace|hammer|flail/.test(id))return 'blunt';if(/fist/.test(id)||!id)return 'fist';if(proj)return 'arrow';return 'sword';};
// cm: Länge der Waffe, len: Dauer, wound: Wundart (wie b.wounds)
const CLS={sword:{cm:78,len:3.4,wound:'cut'},dagger:{cm:30,len:3.8,wound:'stab'},spear:{cm:210,len:3.6,wound:'stab'},trident:{cm:190,len:3.6,wound:'stab'},
 axe:{cm:72,len:3.7,wound:'cut'},halberd:{cm:200,len:3.7,wound:'cut'},blunt:{cm:70,len:3.2,wound:'blunt'},fist:{cm:0,len:2.9,wound:'blunt'},
 arrow:{cm:78,len:3.4,wound:'stab'},bolt:{cm:38,len:3.4,wound:'stab'},javelin:{cm:150,len:3.5,wound:'stab'},throwaxe:{cm:45,len:3.4,wound:'cut'}};
T.CAT_HURT_CLASSES=Object.keys(CLS);
const PART_EN={kopf:'head',hals:'neck',brust:'chest',bauch:'flank',vl:'forepaw',hl:'hind leg',schwanz:'tail'};T.CAT_PART_EN=PART_EN;
// Bildpunkte je cm je Stelle (Kopf am nächsten), Lage der Wunde im Bild
const ZOOM={kopf:1.55,hals:1.4,brust:1.15,bauch:1.0,vl:1.25,hl:1.1,schwanz:1.2};

// ---------------------------------------------------------------- Texte (Englisch, schwarzer Humor)
const VERB={sword:'cuts',dagger:'stabs',spear:'drives his spear into',trident:'drives his trident into',axe:'brings his axe down on',halberd:'chops his halberd into',blunt:'smashes',fist:'punches',
 arrow:'puts an arrow into',bolt:'puts a bolt into',javelin:'lands a javelin in',throwaxe:'lands a throwing axe in'};
const TITLE={sword:['Cut to the ','Deep gash in the '],dagger:['Stabbed in the ','Stabbed deep in the '],spear:['Speared in the ','Run through the '],trident:['Three prongs in the ','Pinned through the '],
 axe:['Axe in the ','Cleaved '],halberd:['Halberd in the ','Cleaved '],blunt:['Clubbed on the ','Bone cracked in the '],fist:['Punched on the ','Punched on the '],arrow:['Arrow in the ','Arrow deep in the '],
 bolt:['Bolt in the ','Bolt deep in the '],javelin:['Javelin in the ','Javelin deep in the '],throwaxe:['Axe in the ','Axe deep in the ']};
const QUIP={sword:'fur, a thin skin, then meat. Cats carry no padding.',dagger:'in, a twist, out. The cat files its complaint with all four paws.',spear:"a hand's breadth deep. The cat now wants the man on the other end.",
 trident:'three holes. Cats already hated fishing gear.',axe:'through hide into muscle. The cat counts it as an introduction.',halberd:'a long reach. Cats jump further.',
 blunt:'the ribs ring. Nine lives, one fewer rib.',fist:'he punched a big cat. The crowd stands up to watch the reply.',arrow:'it sticks and quivers. The cat now has a handle.',
 bolt:'short, heavy, deep. The cat looks for whoever sent it.',javelin:'it stays in and wobbles. The cat wobbles less.',throwaxe:'it sticks. The cat will return it. Personally.'};
const QUIP_KILL={sword:'one cut too many. The cat lies down and stops counting lives.',dagger:'small blade, right place. The big cat folds like a small one.',spear:'the spear goes in, the cat goes down. The crowd checks twice.',
 trident:'three prongs, and the cat stops arguing.',axe:'the axe finds bone. Nine lives, spent at once.',halberd:'from a safe distance. The only safe distance.',blunt:'the skull gives. The cat lies down for a very long nap.',
 fist:'a punch kills a big cat. Nobody will believe it, least of all the cat.',arrow:'one arrow, the right spot. The cat walks two steps and lies down.',bolt:'the bolt goes deep. The cat goes down.',
 javelin:'it pins the heart. The cat sinks onto it.',throwaxe:'it sticks. So does the cat, to the sand.'};
const QUIP_MANE='the blade tangles in the mane. Half of it never arrives.',QUIP_MANE_BLUNT='the mane soaks up half the blow. The other half still rings.',QUIP_TAIL='the tail. The cat takes that very personally.';

// ---------------------------------------------------------------- Aufbau
// Die Katze wie in TIER_SHOTS.cat: Körper in den Farben der Sorte; noch nicht gebaute Sorten haben die Gestalt des Löwen mit der Mähne ihrer Sorte
function catView(b){const N=NAH(),D0=b.katze||b.cat||b,L=N?N.look(D0):null,SH0=b.P?.SH||b.fig?.SH||C.shapeOf(D0),built=!!C.breed?.(D0.breed)?.built;
 const D=L?{...D0,appearance:{...D0.appearance,colors:{...D0.appearance.colors,...L.col,tuft:D0.appearance.colors.tuft||L.patC}}}:D0,
  SH=L&&!built?{...SH0,mane:Math.min(SH0.mane,(L.ruff||0)*.9),maneBelly:L.ruff>1?SH0.maneBelly:0}:SH0,A=C.actor(D,'stand');A.SH=SH;A.facing=1;const brk=A.sabreBroken=T.brkOf(b);
 return {brk,N,L,D,SH,A,sz:C.szOf(D,SH),kg:D0.weight||190,col:D.appearance.colors,maneCol:L?.mane||D.appearance.colors.dark};}
T.catView=catView;T._catPortrait=(b,V)=>portrait(b,V);T._catFinish=(g,w,h,e,k)=>finish(g,w,h,e,k);// KA6c: Kopfbild und Einblendung auch für die Vorstellung (dist/katze-vorstellung.js)
function armOf(g){const A=g?.appearance||{};let cuff=null;try{const it=(M.armorItems?.(g)||[]).find(i=>i.def==='rightarm');if(it){const lk=M.itemLook?.(it)||{};cuff=it.material==='leather'||it.material==='medium'?(lk.leather||'#7b5a38'):(lk.metal||'#9aa3a8');}}catch{}
 return {skin:A.skin||'#c99a72',shade:A.shade||'#9c7353',cloth:A.cloth||'#7a4b3a',cuff};}
// Kopfbild der Katze für die Einblendung (Nahkopf der Sorte, Maul leicht offen), einmal je Katze
const PORT=new WeakMap();
function portrait(b,V){let cv=PORT.get(b);if(cv&&cv.brk===(V.brk||0))return cv;const w=96;cv=document.createElement('canvas');cv.brk=V.brk||0;/* KA16b: nach einem Säbelbruch neu */cv.width=w;cv.height=w;const c=cv.getContext('2d');c.fillStyle='#2a2119';c.fillRect(0,0,w,w);
 if(V.N&&V.L){const H=V.N.head(V.L,3.2,{mouth:.3,lip:1,brk:V.brk},0),s=Math.min(1.4,84/Math.max(H.cv.width,H.cv.height));c.imageSmoothingEnabled=false;c.drawImage(H.cv,Math.round(w*.42-H.ox*s),Math.round(w*.5-H.oy*s),Math.round(H.cv.width*s),Math.round(H.cv.height*s));}
 PORT.set(b,cv);return cv;}
// Bildpunkte je cm: kleine Katzen näher (ein Luchs füllt das Bild wie ein Löwe, nur feiner)
const zoomOf=(part,kg)=>ZOOM[part]*cl(Math.pow(200/Math.max(8,kg),.33),.95,2.1);
const MANE_CUT=['sword','axe','halberd','throwaxe','dagger','blunt'];
// KA26b: stumpfe Waffe an Kopf oder Hals eines Löwen mit Mähne hieß „Blade in the mane“ (Klinge); jetzt eigener Titel und Satz für den Schlag. Notausschalter ?katzeNah26b=0.
let NAH26B=true;try{if(new URLSearchParams(location.search).get('katzeNah26b')==='0')NAH26B=false;}catch{}
const baseMake=T.make;
T.make=function(o){if(o.kind!=='catHurt')return baseMake.apply(this,arguments);
 const b=o.victim,h=o.attacker,part=PART_EN[o.part]?o.part:'brust',cls=CLS[o.cls]?o.cls:'sword',Cw=CLS[cls],V=catView(b),A=V.A,raw=o.dmg||2,dm=cl(raw,.5,4.5);// Gewebepunkte der Katze (ein Treffer eines Gladiators der Stufe 3 bringt meist 1,5–2,5)
 // vorhandene Wunden mitnehmen, die neue erst im Augenblick des Treffers (Schwanz: nur in der Nahaufnahme gemalt, der Zeichner kennt keine Schwanzwunde)
 const w0=o.wound?{...o.wound}:{part,u:rnd(-1.5,1.5),v:rnd(-1.5,1.5),size:cl(dm/3.5,1,6),kind:Cw.wound,seed:Math.random()*1e4};A.wounds=(b.wounds||[]).filter(w=>w!==o.wound).map(w=>({...w}));
 const front=o.front??!['bauch','hl','schwanz'].includes(part),mane=(part==='kopf'||part==='hals')&&(V.SH.mane||0)>.35&&MANE_CUT.includes(cls);
 const e={kind:'catHurt',cls,part,g:b.g,team:b.team,beast:{name:b.g?.name||V.D.name||'The cat',kg:V.kg,cat:true},cat:b,V,A,col:V.col,face:front?1:-1,w0,mane,
  wItem:o.wItem&&M.weaponArt?.supports?.(o.wItem.def)?o.wItem:null,arm:armOf(h?.g),hname:h?.g?.name||'The gladiator',dmg:dm,raw,kill:!!o.kill,preview:!!o.preview,onEnd:o.onEnd||null,
  t:0,len:Cw.len+(o.kill?1.2:0),parts:[],drips:[],stains:[],shake:0,flash:0,ev:{},seed:(Math.random()*1e5)|0,pxcm:zoomOf(part,V.kg),heavy:dm>=2.5};
 const T0=TITLE[cls];e.title=o.kill?(cls==='fist'?'Punched to death':'Cat down'):mane?(cls==='blunt'&&NAH26B?'Blow lost in the mane':'Blade in the mane'):(e.heavy?T0[1]:T0[0])+(T0[1]==='Cleaved '&&e.heavy?'to the bone':PART_EN[part]);
 e.line1=e.hname+' '+VERB[cls]+' '+e.beast.name+"'s "+PART_EN[part]+':';
 e.line3=o.kill?QUIP_KILL[cls]:mane?(cls==='blunt'&&NAH26B?QUIP_MANE_BLUNT:QUIP_MANE):part==='schwanz'?QUIP_TAIL:part==='kopf'&&(cls==='blunt'||cls==='fist')?'the skull rings. Cats keep a list. He is on it now.':QUIP[cls];
 try{e.portrait=portrait(b,V);}catch{e.portrait=null;}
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
 if(once(e,'hit',IMP)){e.shake=cls==='fist'?1.5:cls==='blunt'?4:3;e.flash=cls==='blunt'?.35:.2;if(e.w0.part!=='schwanz')e.A.wounds.push({...e.w0});
  if(cls==='blunt'||cls==='fist'){blood(e,P.x,P.y,cls==='fist'?6:14,70,dir+Math.PI,1.4,null,1);if(e.heavy&&cls==='blunt')blood(e,P.x,P.y,6,60,dir+Math.PI,1);}
  else{blood(e,P.x,P.y,cls==='arrow'||cls==='bolt'?6:14+e.dmg*4,cls==='sword'||cls==='axe'||cls==='halberd'?110:70,dir+Math.PI*.9,1.2);blood(e,P.x,P.y,6,60,dir+Math.PI,1.6,null,1);}
  if(e.mane){blood(e,P.x,P.y,18,90,dir+Math.PI*.9,1.6,hex(e.V.maneCol)||'#8a6a3c',1);blood(e,P.x,P.y,8,60,-1.4,1.2,hex(e.V.L?.maneDark)||'#3a2a1b',1);}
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
// Lage der Katze: Wundpunkt liegt bei P; k Vergrößerung des Zeichners (Bildpunkte je cm × CM). Rig ohne Zeit (wie der vorgezeichnete Körper).
function anchorOf(Rg,part,SH){if(part==='hals')return [Rg.nbx*.6+Rg.hcx*.4,Rg.nby*.6+Rg.hcy*.4+1];// Hals: näher am Rumpf (der Nahkopf ist größer als der Kopf des Zeichners)
 if(part==='schwanz'){// drittes Glied des Schwanzes, gerechnet wie im Zeichner (KATZE.draw), ohne Wippen
  let x=Rg.hx-Rg.Tx*7+Rg.Nx*2.2,y=Rg.hy-Rg.Ty*7+Rg.Ny*2.2;const len=4.1*(SH?.tail||1);for(let i=1;i<=3;i++){const u=i/10,an=Rg.ta+Rg.tc*Math.pow(u,1.4)+(Rg.twA||0)*Math.sin((Rg.twP||0)-u*(Rg.twK||0))*u+(Rg.q||0)*.05*u*u;x+=Math.cos(an)*len;y=Math.min(y+Math.sin(an)*len,-1);}return [x,y];}
 return C.anchor(Rg,part);}
function place(e,S){const A=e.A,sz=e.V.sz,k=e.pxcm*C.CM;A.over={he:S.he,ne:0,mouth:0,lip:1,ear:-1,claws:S.a>0?1:0};
 const Rg=C.rig(A,0),[ax,ay]=anchorOf(Rg,e.w0.part,e.V.SH),wx=ax+e.w0.u,wy=Math.min(ay+e.w0.v,-1.25),P0=e.P0||(e.P0={x:e.face>0?62:70,y:e.w0.part==='kopf'||e.w0.part==='hals'?50:54});
 return {k,sz,bx:P0.x-e.face*wx*sz*k,by:P0.y-wy*sz*k,wx,wy};}
// Katze zeichnen: Körper (ohne Kopf, mit Muster der Sorte) einmal je Maßstab, Wundenzahl und Seite vorgezeichnet, je Bild nur hingelegt; der Kopf aus
// KATZE_NAH je Bild (Maul, Neigung), wie TIER_SHOTS.cat. Ohne KATZE_NAH zeichnet KATZE.draw alles.
const noHead=()=>{};
function drawCat(q,e,x,y,k,S){const V=e.V,A=V.A,L=V.L,N=V.N,f=e.face,sz=V.sz,hs=V.SH.headS;A.over={he:S.he,ne:0,mouth:L?0:S.mouth,lip:1,ear:-1,claws:S.a>0?1:0};
 if(!L){C.draw(q,A,x,y,k,f,{time:0,noShadow:true,px:1/k});return;}
 const key=k.toFixed(3)+'|'+A.wounds.length+'|'+f,BW=760,BH=440,ox=380,oy=400;
 if(e.bodyKey!==key){const cv=e.body||(e.body=document.createElement('canvas'));cv.width=BW;cv.height=BH;const b=cv.getContext('2d');b.imageSmoothingEnabled=false;
  const hk=V.SH.head,h0=C.HEADS[hk];C.HEADS[hk]=noHead;try{C.draw(b,A,ox,oy,k,f,{time:0,noShadow:true,px:1/k});}finally{C.HEADS[hk]=h0;}
  const pat=T._catBodyPat?.(N,L,k);if(pat){b.save();b.globalCompositeOperation='source-atop';b.translate(ox,oy);b.scale(f,1);b.drawImage(pat,-pat.ox,-pat.oy);b.restore();}e.bodyKey=key;e.pat=pat;}
 q.drawImage(e.body,x-ox,y-oy);
 const R=C.rig(A,0),hy0=Math.min(R.hcy,-.25-6*hs),co=Math.cos(R.he)*hs,si=Math.sin(R.he)*hs;
 q.save();q.translate(x,y);q.scale(f*k*sz,k*sz);q.transform(co,-si,si,co,R.hcx,hy0);N.drawHead(q,L,k*sz*hs,{mouth:cl(S.mouth),lip:1,t:e.t,strike:S.a<0?ease(cl((S.a+.7)/.7)):.9*(1-cl(S.a/1.4)),die:S.fall||0,brk:V.brk},S.bl||0);q.restore();}
function paintBear(e,S,L){const q=gBear.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 const sink=S.fall*10*e.pxcm,tilt=S.fall;q.save();try{drawCat(q,e,Math.round(L.bx-S.J),Math.round(L.by+sink),L.k,S);}finally{q.restore();}
 q.globalCompositeOperation='source-atop';q.drawImage(furTex(e),Math.round(L.bx-S.J)-FW,Math.round(L.by+sink)-FH*2);
 if(tilt>0){q.fillStyle=`rgba(0,0,0,${tilt*.35})`;q.fillRect(0,0,FW,FH);}q.globalCompositeOperation='source-over';}
// Fell: kurz und dicht, feine Strähnen (seltener und blasser als beim Bären), einmal je Nahaufnahme vorgezeichnet, je Bild nur aufgelegt (source-atop)
function furTex(e){if(e.fur)return e.fur;const W=FW*2,H=FH*3,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),sd=e.seed%89,im=g.createImageData(W,H),d=im.data;
 for(let y=0;y<H;y++){const ry=y-FH*2;for(let x=0;x<W;x++){const rx=x-FW,n=hsh(((rx*e.face+Math.floor(ry/2))|0)*13.7+Math.floor(ry/2)*7.3+sd),i=(y*W+x)*4;
  if(n>.88)d[i+3]=44;else if(n<.06){d[i]=255;d[i+1]=240;d[i+2]=220;d[i+3]=30;}}}
 g.putImageData(im,0,0);return e.fur=c;}

// Wunde in der Ebene (nur wo der Bär ist): Schnitt, Loch, Prellung; dazu Blutspuren im Fell
function woundArt(o,e,P,S){const a=S.a;if(a<0)return;const col=e.col,p=e.pxcm,cls=e.cls;
 const dot=(x,y,c,w=1,h=1)=>R(o,x,y,w,h,c),dark=hex(col.dark)||'#2a1a10',base=hex(col.base)||'#6b4a2e';
 const fat='#c98a78',fat2='#a86a5a',meat='#a3261b',deep='#5d140f',core='#2c0907';
 if(cls==='blunt'||cls==='fist'){// Fell wellt sich in einem Ring, flachgedrückte Stelle, beim schweren Schlag platzt die Haut
  const r=a*90*p*(cls==='fist'?.6:1),al=1-cl(a/.45);if(al>0){const c1=mixC(base,'#ffffff',.25*al),c2=mixC(base,'#000000',.35*al);for(let i=0;i<48;i++){const an=i/48*Math.PI*2;dot(P.x+Math.cos(an)*r,P.y+Math.sin(an)*r*.7,c1);dot(P.x+Math.cos(an)*(r-2),P.y+Math.sin(an)*(r-2)*.7,c2);}}
  const n=Math.round((cls==='fist'?3:5+e.dmg*1.2)*p*.8),bru=e.bru||(e.bru=mixC(base,dark,.45));for(let y=-n;y<=n;y++)for(let x=-n;x<=n;x++){if(x*x+y*y*1.6>n*n||hsh(e.seed+x*7+y*13)<.45)continue;dot(P.x+x,P.y+y,bru);}
  if(e.heavy&&cls==='blunt'){for(let i=-2;i<=2;i++){dot(P.x+i,P.y+(i&1),deep);dot(P.x+i,P.y+1+(i&1),meat);}}}
 else if(e.gash){const G=e.gash,op=cl(a/.25)*(cls==='axe'||cls==='halberd'||cls==='throwaxe'?1.5:1);
  // ausgefranst: Mittellinie wellt sich, die Ränder sind ungleich (oben weiter offen, das Gewicht zieht die untere Lippe), Fett nur in Flecken
  for(let j=0;j<=G.len;j++){const q=j/G.len,sd=e.seed+j*3.7,wig=(hsh(sd)-.5)*1.2+Math.sin(q*5+e.seed)*.6,cx=P.x+G.tx*(j-G.len/2)-G.ty*wig,cy=P.y+G.ty*(j-G.len/2)+G.tx*wig,
    hw=(Math.pow(Math.sin(q*Math.PI),.7)*G.w*(.6+.8*hsh(sd+1))+.3)*op,up=hw*(1.1+.3*hsh(sd+2)),dn=hw*(.75+.3*hsh(sd+3));
   for(let s=-Math.ceil(up)-1;s<=Math.ceil(dn)+1;s++){const x=cx-G.ty*s,y=cy+G.tx*s,f=s<0?-s/(up+.01):s/(dn+.01);
    dot(x,y,f>1.12?(hsh(sd+s*5)<.5?dark:mixC(dark,'#000000',.3)):f>.78?(hsh(sd+s*1.3)<.14?fat:'#c9483a'):f>.5?meat:f>.22?deep:hw>1.4?core:deep);}}}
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
 if(cls==='sword'){e.dirIn=2.25;sw(2.25,1.25,e.mane?.35:.9,26*p);}// Mähne: die Klinge verfängt sich, kaum Nachschwingen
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
  else if(cls==='throwaxe'){if(a<0){const ph=phi-Math.PI/2+(t/IMP)*Math.PI*4;weapon(w,e,tx-Math.cos(ph)*Lp,ty-Math.sin(ph)*Lp,ph,Lp,bl);}else{const ph=phi-.45+vib*.03;weapon(w,e,tx-Math.cos(ph)*Lp,ty-Math.sin(ph)*Lp,ph,Lp,bl);}}// steckt: Kopf in der Katze, Stiel zum Werfer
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
  e.gash=ang==null?null:{tx:Math.cos(ang),ty:Math.sin(ang),len:Math.round((cls==='sword'?14+e.dmg*3:12+e.dmg*2)*p*(e.mane?.55:1)),w:(cls==='sword'?1.4:1.9)*p*(e.heavy?1.2:1)*(e.mane?.7:1)};}
 // Wunde auf eigener Ebene, nur wo der Bär ist (destination-in mit dem Bärenbild)
 gWnd=cvs(gWnd,FW,FH);const wn=gWnd.getContext('2d',SOFT);wn.setTransform(1,0,0,1,0,0);wn.globalCompositeOperation='source-over';wn.clearRect(0,0,FW,FH);woundArt(wn,e,P,S);
 if(e.pat){wn.save();wn.globalCompositeOperation='source-atop';wn.globalAlpha=.4;wn.translate(Math.round(L.bx-S.J),Math.round(L.by+S.fall*10*e.pxcm));wn.scale(e.face,1);wn.drawImage(e.pat,-e.pat.ox,-e.pat.oy);wn.restore();}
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
// KA6b TIER GEGEN KATZE (30.11.2026): kind:'catFang', nach dem Muster von „Tier gegen Bär“ (baer-shots.js B6b).
// · TIER_SHOTS.play({kind:'catFang', victim:katze, attacker:hund|katze|bär, how:'hang'|'swat'|'clinch'|'rake'|'bear', part, dmg, kill, wound}).
// · Echte Tiere als Maßstab: Hetzhunde springen eine Großkatze an und hängen am Hinterlauf oder in der Flanke, schütteln und lassen nicht los ('hang');
//   die Katze dreht sich und schlägt den Hund mit der Pranke weg, er reißt Fell und Haut mit ('swat'). Rivalen beißen sich in Kehle und Hals und schütteln
//   ('clinch') oder schlagen sich mit schnellen Pranken links und rechts ins Gesicht ('rake', die Furchen kreuzen sich). Ein Bär beißt wie ein Schraubstock
//   in Hals, Schulter oder Brust und schüttelt die leichtere Katze ('bear').
// · Alle Tiere aus ihren echten Zeichnern im selben Maßstab: Katze wie in KA6a, die andere Katze aus TIER_SHOTS.cat, der Bär aus TIER_SHOTS.bear, der Hund aus
//   DOG.draw mit Griffziel; Pranken aus KATZE_NAH.paw. Der Biss sitzt an der Stelle der Wunde in der Arena. Notausschalter ?katzeTierNah=0 (TIER_SHOTS.catFangOff).
// =====================================================================================================
T.catFangOff=false;try{if(new URLSearchParams(location.search).get('katzeTierNah')==='0')T.catFangOff=true;}catch{}
const DOGS=()=>window.DOG;
const FANG={hang:{pxcm:.95,imp:.55,len:3.2},swat:{pxcm:.95,imp:1.45,len:3.5},clinch:{pxcm:.8,imp:.6,len:3.2},rake:{pxcm:1.0,imp:.55,len:3.0},bear:{pxcm:.62,imp:.6,len:3.3}};
T.CAT_FANG_HOWS=Object.keys(FANG);
const FNAME=(a,who)=>a?.g?.name||(who==='dog'?'The dog':who==='bear'?'The bear':'The other cat');
function fangTexts(e){const P=PART_EN[e.part],v=e.beast.name,h=e.hname;
 const T0={hang:['Dog on the '+P,'Pulled down'],swat:['Swatted off','Pulled down'],clinch:['Teeth in the '+P,'Throat torn'],rake:['Left, right','Clawed to death'],bear:['Bear bite','Crushed']}[e.how];
 const L1={hang:h+' hangs on '+v+"'s "+P+' and shakes:',swat:h+' hangs on '+v+"'s "+P+':',clinch:h+' gets its jaws on '+v+"'s "+P+':',rake:h+' rakes '+v+"'s "+P+', left and right:',bear:h+' bites into '+v+"'s "+P+':'}[e.how];
 const Q={hang:'the dog has a plan: hold on. The cat has claws. Plans differ.',swat:'the dog held on. The cat disagreed. The dog is now airborne.',clinch:'two cats, one throat. Family matters.',
  rake:'eight claws, one face. Cats settle arguments quickly.',bear:'the bear bites like a door closing. The cat was the doorframe.'}[e.how];
 const QK={hang:'the pack wins by weight. The cat would like that on the record.',swat:'the dog held on long enough. The cat lies down for good.',clinch:'the throat gives. The winner washes its face.',
  rake:'it tried to keep its face. It failed.',bear:'four hundred kilos of argument. The cat concedes.'}[e.how];
 e.title=T0[e.kill?1:0];e.line1=L1;e.line3=e.kill?QK:Q;}
// Hund: Abbild des Hundes aus der Arena (wie cloneDog in hund-shots.js)
function dogClone(a){return {dog:a.dog,P:a.P,id:'ka6b-'+(a.id??'d'),g:{dead:false,name:a.g?.name||'Dog'},mode:'grip',down:false,clock:1,duration:1,cyc:a.cyc||0,moveSpeed:0,
 wounds:(a.wounds||[]).map(w=>({...w,t:-99})),gore:{...(a.gore||{})},bleed:{...(a.bleed||{})},mouthBlood:a.mouthBlood||.3,energy:a.energy??100,hit:0,z:0,spray:[],a:0};}
const baseMake2=T.make;
T.make=function(o){if(o.kind!=='catFang')return baseMake2.apply(this,arguments);
 const b=o.victim,h=o.attacker,who=h?.dog?'dog':h?.bear?'bear':h?.katze?'cat':(o.who||'dog'),how=FANG[o.how]?o.how:who==='dog'?'hang':who==='bear'?'bear':'clinch',F=FANG[how];
 const part=PART_EN[o.part]&&o.part!=='schwanz'?o.part:how==='hang'||how==='swat'?'hl':how==='rake'?'kopf':'hals',V=catView(b),A=V.A,old=how==='swat';
 A.wounds=(b.wounds||[]).filter(w=>w!==o.wound).map(w=>({...w}));
 const w0=o.wound?{...o.wound}:{part,u:rnd(-1.5,1.5),v:rnd(-1.5,1.5),size:cl((o.dmg||2)/3.5,1,5),kind:how==='rake'?'claw':'bite',seed:Math.random()*1e4};if(old)A.wounds.push({...w0});
 const face=['hl','bauch'].includes(part)?-1:1;// Hund am Hinterlauf oder an der Flanke: die Katze zeigt das Hinterteil; sonst sieht sie den Angreifer an (er kommt von rechts)
 const e={kind:'catFang',who,how,part,cls:'bite',g:b.g,team:b.team,beast:{name:b.g?.name||V.D.name||'The cat',kg:V.kg,cat:true},cat:b,V,A,col:V.col,face,w0,mane:false,old,
  hname:FNAME(h,who),dmg:cl(o.dmg||2,.5,4.5),kill:!!o.kill,preview:!!o.preview,onEnd:o.onEnd||null,t:0,imp:F.imp,len:F.len+(o.kill?1:0),parts:[],drips:[],stains:[],shake:0,flash:0,ev:{},
  seed:(Math.random()*1e5)|0,pxcm:F.pxcm*cl(Math.pow(200/Math.max(8,V.kg),.33),.95,2.1),heavy:(o.dmg||0)>=2.5||!!o.kill,dirIn:Math.PI*.95,gash:null};
 e.P0={x:face>0?60:66,y:how==='bear'?48:part==='hl'?52:46};
 if(who==='dog'){const D=DOGS();e.dogA=dogClone(h?.dog?h:{dog:D?.create?.(),P:null});if(!e.dogA.P)e.dogA.P=D?.params?.(e.dogA.dog);}
 if(who==='cat'||how==='rake'||how==='clinch'){const src=h?.katze?h:b;e.attC=T.cat(src);e.attV=catView(src);}
 if(who==='bear'&&h?.bear&&window.BAER){try{e.attB=T.bear(h);}catch{e.attB=null;}}
 if(who==='bear'&&!e.attB){e.attC=T.cat(b);e.attV=V;}
 e.pawV=how==='rake'?e.attV:V;
 fangTexts(e);try{e.portrait=portrait(b,V);}catch{e.portrait=null;}return e;};
// Zustand: Ruck, Fauchen, tödlich: sackt zusammen
function fstate(e){const a=e.t-e.imp,p=e.pxcm,hang=e.how==='hang'||e.how==='swat',big=hang?1.2:e.who==='bear'?1.8:1.3;
 const J=a<0?(e.how==='swat'?Math.sin(e.t*9)*.6*p:0):Math.exp(-a*6)*Math.sin(Math.min(a*16,Math.PI*.9))*big*p*3;
 const roar=e.how==='swat'?cl(e.t/.3)*(1-cl((a-1.4)/.4))*(.55+.45*cl(a/.15+1)):a<.1?0:cl((a-.1)/.2)*(1-cl((a-1.6)/.4)),fall=e.kill?ease((a-1.1)/1.1):0;
 return {a,J,roar,fall,he:.3*roar-.5*fall+(a>0&&a<.4?.08*Math.sin(a*30):0)+(e.how==='swat'?.15*Math.sin(e.t*3):0),mouth:.15+.75*roar*(1-fall*.7)};}
function fangStep(e,dt){e.t+=dt;const a=e.t-e.imp,P=e.P||{x:66,y:50},p=e.pxcm,how=e.how;
 if(once(e,'hit',e.imp)){e.shake=how==='bear'?4:3;e.flash=.2;if(!e.old)e.A.wounds.push({...e.w0});
  if(how==='swat'){e.tear=1;blood(e,P.x,P.y,22,110,-.6,1.3);blood(e,P.x,P.y,10,80,-.4,1,null,1);}// der Hund reißt Fell und Haut mit
  else{blood(e,P.x,P.y,12+e.dmg*3,80,how==='rake'?-.6:e.dirIn+Math.PI*.9,1.2);blood(e,P.x,P.y,8,60,-1.2,1.4,null,1);}addDrips(e,P);}
 if(how==='rake'&&once(e,'hit2',e.imp+.4)){e.shake=3;e.flash=.15;blood(e,P.x,P.y,12,90,-2.5,1.1);addDrips(e,P);}// zweite Pranke von links
 // Schütteln: Biss reißt weiter, Blut und Fellbüschel fliegen
 const sh=how==='swat'?(e.t<e.imp-.15?Math.max(0,Math.sin(e.t*13)):0):a>0&&a<1.3&&how!=='rake'?Math.max(0,Math.sin(a*14)):0;
 if(sh>.95&&Math.random()<.5){blood(e,P.x,P.y,3,50,-1.4,1.4,null,Math.random()<.5?1:0);if(how!=='swat')e.shake=Math.max(e.shake,1.5);}
 if(how==='swat'&&e.t>.2&&e.t<e.imp&&Math.random()<dt*6)blood(e,P.x,P.y+2,1,15,1.5,.5);
 if(e.kill&&once(e,'down',e.imp+1.5))e.shake=4;
 if(a>0){e.acc=(e.acc||0)+dt;const pump=.5+.5*Math.sin(e.t*8);if(e.acc>.1){e.acc=0;if(pump>.6||Math.random()<.25)blood(e,P.x+rnd(-1,1)*p*3,P.y+rnd(-1,1)*p*3,1,20+30*pump,1.4,1);}}
 for(const d of e.drips){if(a>d.at)d.l=Math.min(d.max,d.l+dt*d.sp);}
 for(let i=e.parts.length-1;i>=0;i--){const q=e.parts[i];q.vy+=(q.fur?60:170)*dt;q.vx*=q.fur?.96:1;q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;
  if(q.life<=0||q.y>FH+4||q.x<-4||q.x>FW+4||(!q.fur&&e.floor&&q.y>=e.floor&&q.vy>0)){if(!q.fur&&q.y<FH&&q.x>0&&q.x<FW&&e.stains.length<200)e.stains.push({x:q.x|0,y:Math.max(q.y|0,e.floor||0),w:q.s+1});e.parts.splice(i,1);}}
 e.shake=Math.max(0,e.shake-dt*12);e.flash=Math.max(0,e.flash-dt*4);return e.t<e.len;}
// Biss: obere und untere Zahnreihe (Abstand nach Tier), beim Schütteln reißen die Löcher zu einer Furche zusammen; Prankenfolge: zweimal vier Krallenfurchen, gekreuzt
function biteArt(o,e,P,S){const a=S.a;if(a<0&&!e.old)return;const p=e.pxcm,col=e.col,dark=hex(col.dark)||'#2a1a10',meat='#a3261b',deep='#5d140f',core='#2c0907',skin='#c98a78';
 const dot=(x,y,c,w=1,h=1)=>R(o,x,y,w,h,c);
 if(e.how==='rake'){for(const [i,at,an] of [[0,0,2.2],[1,.4,.95]]){if(a<at)continue;const u=cl((a-at)/.14),tx=Math.cos(an),ty=Math.sin(an),L=16*p*u;
   for(let c=0;c<4;c++){const off=(c-1.5)*2.6*p;for(let j=-L/2;j<=L/2;j++){const x=P.x+tx*j-ty*off,y=P.y+ty*j+tx*off,w=hsh(e.seed+c*7+j*.7);dot(x,y,w<.15?skin:j>L/2-2?deep:meat);if(p>1.3&&w>.5)dot(x+ty,y-tx,deep);}}}
  }else{const gap=(e.who==='dog'?5:e.who==='bear'?10:8)*p,n=e.who==='dog'?3:4,sp=(e.who==='dog'?2.2:e.who==='bear'?3:2.6)*p,rr=Math.max(1,(e.who==='dog'?.9:1.2)*p),ang=-.35,
   tx=Math.cos(ang),ty=Math.sin(ang),rip=e.old?1:cl(a/1.1);
  for(const row of [-1,1])for(let i=0;i<n;i++){const q=i-(n-1)/2,hx=P.x+tx*q*sp-ty*row*gap/2,hy=P.y+ty*q*sp+tx*row*gap/2,R2=rr*(1+.6*rip);
   for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const d=Math.hypot(x,y*1.15)/R2;if(d>1.35)continue;dot(hx+x,hy+y,d>1.05?dark:d>.7?meat:d>.4?deep:core);}}
  if(rip>.3||e.tear){const L=(n-1)*sp+2*p,wid=gap*.55*(e.tear?1.3:rip);for(let j=-L/2;j<=L/2;j++){const sd=e.seed+j*2.3,wg=(hsh(sd)-.5)*1.6;for(let s2=-Math.ceil(wid/2);s2<=Math.ceil(wid/2);s2++){const f=Math.abs(s2)/(wid/2+.01);if(hsh(sd+s2*3.1)<.25&&f>.6)continue;
    dot(P.x+tx*j-ty*(s2+wg),P.y+ty*j+tx*(s2+wg),f>.85?(hsh(sd+s2)<.3?skin:'#c9483a'):f>.5?meat:f>.25?deep:core);}}}}
 for(const d of e.drips){if(d.l<1)continue;const x=P.x+d.dx,y0=P.y+d.dy;for(let j=0;j<d.l;j++){const wob=Math.round(Math.sin((j+d.dx)*.35)*.6);dot(x+wob,y0+j,j>d.l-3?'#7d150e':j<3?meat:'#8d1c13',d.w);}if(d.l>4)dot(x,y0+d.l,'#6b1611',d.w+1,2);}}
// Pranke (KATZE_NAH.paw) an (x,y), Krallenspitze vorn, Richtung an
function pawAt(q,V,p,x,y,an,seed,bloody){const N=V.N,L=V.L;if(!N||!L)return;const S=N.paw(L,V.kg,p,bloody,seed);q.save();q.translate(Math.round(x),Math.round(y));q.rotate(an);q.drawImage(S.cv,-Math.round(S.tip.x),-Math.round(S.tip.y));q.restore();}
let gAtt=null;
function paintAttacker(o,e,P,S){const a=S.a,t=e.t,p=e.pxcm,k=p*C.CM;gAtt=cvs(gAtt,FW,FH);const q=gAtt.getContext('2d',SOFT);q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,FW,FH);q.imageSmoothingEnabled=false;
 if(e.who==='dog'&&e.dogA?.P){const D=e.dogA,sa=D.P.sz,sw=e.how==='swat',fly=sw&&a>0?a:0,on=sw?a<=0:a>=0,come=!sw&&a<0?1-ease(t/e.imp):0;
  // hang: springt von rechts an, beißt, hängt und schüttelt; swat: hängt und schüttelt, bis die Pranke kommt, dann fliegt er rückwärts aus dem Bild
  D.mode=on?'grip':'leap';D.clock=t;D.duration=.5;D.shaking=on?Math.max(0,.32-(t%.5)*.6):0;D.mouthBlood=Math.min(1,.4+t*.2);
  const ground=e.floor-1,ax0=P.x+Math.round(30*k*sa),ay0=Math.min(ground,P.y+Math.round(26*k*sa)),ax=ax0+fly*fly*120+fly*60+come*90,ay=ay0-fly*70+fly*fly*90-come*30,rot=fly*7;
  const tgt=on?{x:(P.x-ax0)*-1/(k*sa),y:(P.y-ay0)/(k*sa)}:null;D.gripTarget=tgt;
  q.save();if(rot){q.translate(ax,ay-12*k*sa);q.rotate(rot);q.translate(-ax,-(ay-12*k*sa));}try{DOGS().draw(q,D,Math.round(ax),Math.round(ay),k,-1,{time:t,target:tgt,key:'ka6bDog',noShadow:true});}catch{}q.restore();
  if(sw){const u=(t-(e.imp-.3))/.45;if(u>0&&u<1.2){const an=-2.3+u*2.4,cx=P.x-10*p+Math.cos(an)*60*p+u*30*p,cy=P.y-8*p+Math.sin(an)*36*p+u*20*p;pawAt(q,e.pawV,p,cx,cy,an+Math.PI*.55,e.seed,u>.5);
   if(u>.4&&u<.75){q.globalAlpha=.35;q.strokeStyle='#fff';q.beginPath();q.arc(P.x-10*p+u*30*p,P.y-8*p,60*p,an-.6,an);q.stroke();q.globalAlpha=1;}}}}
 else if(e.how==='rake'&&e.attC){// Prankenfolge: der Kopf der anderen Katze rechts oben, die rechte Pranke von oben rechts, dann die linke von unten rechts
  const sn=a<0?.4+.3*ease(t/e.imp):.75;e.attC.draw(q,{x:P.x+34*p,y:P.y-14*p},{k,he:.15,mouth:sn,blood:0,t});
  for(const [i,at,an] of [[0,0,2.2],[1,.4,.95]]){const u=(a-at+.25)/.45;if(u<0||u>1.2)continue;const tx=Math.cos(an),ty=Math.sin(an),d=(u-.55)*34*p;pawAt(q,e.pawV,p*.9,P.x+tx*d+(i?6:4)*p,P.y+ty*d-(i?-6:6)*p,an+Math.PI,e.seed+i,u>.6);}}
 else{const att=e.attB||e.attC,bear=!!e.attB,he=.1,bt=a<0?ease(t/e.imp):1,rel=a>1.5?ease((a-1.5)/.5):0,sh=a>0&&a<1.4?Math.sin(a*14)*2*p*(bear?1.6:1):0;
  // Kopf holt aus (weg vom Ziel), schlägt die Zähne ein, schüttelt, lässt los
  const back=(1-bt)*18*p+rel*16*p,Pm={x:P.x+back+sh,y:P.y-back*.2+Math.abs(sh)*.5};
  if(att)att.draw(q,Pm,{k:p*(bear?(window.BAER?.CM||C.CM):C.CM),he:he+(1-bt)*.25-rel*.1,mouth:a<0?.25+.6*bt:rel>0?.4+.4*rel:.3,blood:Math.min(1,.2+a*.4),t});}
 if(e.attC&&!e.attB&&e.who!=='dog'){q.globalCompositeOperation='source-atop';q.fillStyle='rgba(12,6,2,.22)';q.fillRect(0,0,FW,FH);q.globalCompositeOperation='source-over';}// die andere Katze etwas dunkler (näher am Licht steht das Opfer)
 o.drawImage(gAtt,0,0);}
function paintFang(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,S=fstate(e);gOver=cvs(gOver,FW,FH);gBear=cvs(gBear,FW,FH);
 const o=gOver.getContext('2d',SOFT);o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;
 const L=place(e,S),floor=Math.round(L.by+S.fall*10*e.pxcm);e.floor=Math.min(FH,floor+2);
 o.fillStyle='#0b0806';o.fillRect(0,0,FW,FH);if(floor<FH){for(let y=Math.max(0,floor-1);y<FH;y++){const q=(y-floor)/Math.max(1,FH-floor);o.fillStyle=mixC('#3d2c1c','#6e5638',cl(q*1.4));o.fillRect(0,y,FW,1);}for(let i=0;i<70;i++){const x=hsh(i*3.1)*FW|0,y=floor+(hsh(i*7.7)*(FH-floor))|0;R(o,x,y,1,1,i&1?'#7d6646':'#2f2216');}}
 for(const st of e.stains)if(st.y>=floor-1)R(o,st.x,st.y,st.w,1,'#5d1a12');
 paintBear(e,S,L);o.drawImage(gBear,0,0);
 const P={x:Math.round(L.bx-S.J+e.face*L.wx*L.sz*L.k),y:Math.round(L.by+S.fall*10*e.pxcm+L.wy*L.sz*L.k)};e.P=P;
 gWnd=cvs(gWnd,FW,FH);const wn=gWnd.getContext('2d',SOFT);wn.setTransform(1,0,0,1,0,0);wn.globalCompositeOperation='source-over';wn.clearRect(0,0,FW,FH);biteArt(wn,e,P,S);
 wn.globalCompositeOperation='destination-in';wn.drawImage(gBear,0,0);wn.globalCompositeOperation='source-over';o.drawImage(gWnd,0,0);
 paintAttacker(o,e,P,S);
 for(const q of e.parts)R(o,q.x,q.y,q.s,q.s,q.fur?(q.s>1?hex(e.col.base)||'#6b4a2e':hex(e.col.light)||'#8a6a48'):q.c||(q.s>1?'#7d150e':'#b8352a'));
 if(S.a>0)o.drawImage(vign(FW,FH,e.kill?.3:.16),0,0);
 const zoom=1+.05*ease(e.t/3),s=Math.max(W/FW,H/FH)*zoom,x0=Math.round(W/2-FW*s/2),y0=Math.round(H/2-FH*s/2),shx=Math.round(rnd(-1,1)*e.shake*s*.3),shy=Math.round(rnd(-1,1)*e.shake*s*.2);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*s),Math.round(FH*s));
 finish(ctx,W,H,e,S.a);}
// ---------------------------------------------------------------- Umleitungen (nur für die Katzenarten dieses Abschnitts)
const OWN={catHurt:[hurtStep,paintHurt],catFang:[fangStep,paintFang]};T._catOwn6=OWN;
const baseStepEntry=T.stepEntry;T.stepEntry=function(e,dt){const F=OWN[e?.kind];return F?F[0](e,dt):baseStepEntry.apply(this,arguments);};
const baseStep=T.step;T.step=function(dt){if(!T.cur&&T.q.length)T.cur=T.q.shift();const e=T.cur,F=OWN[e?.kind];if(!F)return baseStep.apply(this,arguments);
 if(F[0](e,dt))return true;T.cur=null;T.active=T.q.length>0;try{e.onEnd?.(e);}catch{}return T.active;};
const basePaint=T.paint;T.paint=function(cv,e=T.cur){const F=OWN[e?.kind];if(!F)return basePaint.apply(this,arguments);if(!cv)return false;const t0=performance.now();F[1](cv,e);T.ms=T.ms*.9+(performance.now()-t0)*.1;return true;};
T.CAT_KINDS?.push('catHurt','catFang');
})();

// =====================================================================================================
// KA3g2 (01.12.2026): NAHAUFNAHME „DRAG“ zum Beinbiss aus KA3g1 (dist/katze-beinzug.js), kind 'catDrag', Muster KA6 (eigene make/step/paint über T._catOwn6).
// · Gleichzeitig mit der Arena: Die Nahaufnahme hält den Kampf nicht an (e.live; katze-kampf.js lässt die Kampfzeit laufen). Sie liest in jedem Bild den echten
//   Zustand der Katze und des Gezogenen (Lage, Zugrichtung, Ruck b.ldPulse, neuer Ruck b.ldYank, Bremsen b.ldBrake, Tritte b.ldKicks, Stiche b.ldStabs) und endet,
//   wenn der Zug in der Arena endet (dann 0,4 s Ausblenden). Gleiche Richtung: gezeichnet wird in Weltrichtung, nichts wird gespiegelt.
// · Bild 208 × 135, Seitenansicht in Augenhöhe des Sands, ein Bildpunkt je Arena-Bildpunkt, ganzzahlig vergrößert (Katze und Mann im selben Maßstab wie in der Arena).
//   Die Kamera folgt dem Paar; Sand (in vier Tiefen), Arenawand (langsamer, weiter weg) und Schleifspur laufen dadurch in Zugrichtung durchs Bild,
//   jeder Ruck ist als Sprung des Hintergrunds, Ruck des Katzenkopfs, Wackeln und Staubwolke zu sehen.
// · Die Katze: der echte Körper aus KATZE.draw in genau der Haltung der Arena (fig.over aus katze-beinzug.js: Maul am Bein, Ruck aus Hals und Nacken),
//   die nahe Pranke an seiner Hüfte (auf seine Haltung in diesem Bild umgerechnet), dazu das bedrohliche Gesicht (Lefze hoch, Ohren flach, Brauen tief, Augen glänzen).
// · Der Mann: die echte Figur des Spiels (Rüstung, Haut, Helm; M.renderLudusActors) flach auf dem Rücken über den Liegen-Anschluss M.fallFx.pose (wie der Stier
//   ST3c3b): das gepackte Bein gestreckt und zum Maul hochgezogen, das freie Knie angezogen (tritt, wenn er in der Arena tritt), die Hände über dem Kopf greifen
//   in den Sand und ziehen Rinnen (beim Bremsen graben sie sich ein), beim Stich krümmt er sich hoch. Der Kopf schlägt beim Ruck nach.
// Notausschalter ?katzeDrag=0 (TIER_SHOTS.catDragOff), alle Katzenbilder ?katzeNah=0. Nur Darstellung, ändert keinen Kampfwert.
// =====================================================================================================
(()=>{
const M=window.MG,T=window.TIER_SHOTS,C=window.KATZE,K=C?.K;if(!M||!T||!C||!K||!K.I||!T._catOwn6||T.catOff)return;const I=K.I;
T.catDragOff=false;try{if(new URLSearchParams(location.search).get('katzeDrag')==='0')T.catDragOff=true;}catch{}
const FW=208,FH=135,Z=1,GY=92,TAIL=.4,TW=480,WALL=50;
// eigener Zufall: die Nahaufnahme darf den Ablauf des Kampfs nicht verändern
let rs=0x9e3779b9;const rr=()=>{rs=(rs+0x6D2B79F5)>>>0;let x=Math.imul(rs^rs>>>15,rs|1);x^=x+Math.imul(x^x>>>7,x|61);return((x^x>>>14)>>>0)/4294967296;};
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},rnd=(a,b)=>a+rr()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const R=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));};
const mixC=(a,b,t)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*cl(t)).toString(16).padStart(2,'0')).join('');};
const cvs=(c,w,h)=>{c??=document.createElement('canvas');if(c.width!==w||c.height!==h){c.width=w;c.height=h;}return c;};
const SOFT={willReadFrequently:true};let gOver=null;
const act=id=>M.s.battle?.actors?.find(a=>a.id===id)||null;
const LEG_EN={lt:'left thigh',rt:'right thigh',lsh:'left calf',rsh:'right calf'};
const TITLE=['Dragged by the leg','Feet first','Reverse gear','Taken for a walk'];
const QUIP={A:'lions drag a buffalo half a mile. He weighs less than a buffalo.',B:'tigers drag a cow into the long grass. The arena has no grass.',C:'leopards haul antelopes up trees. Luckily there is no tree.',
 D:'jaguars drag caimans out of rivers. He is drier, and easier.',J:'last done in the Ice Age. The technique has not changed.',K:'half lion, half tiger. Both halves pull.'};
const quip=b=>QUIP[b.P?.bauart]||'the sand is not on his side.';

// ---------------------------------------------------------------- Haltung des Gezogenen (Liegen-Anschluss des Spiels, Körpermaß wie stier-kampf.js)
// Körperrahmen: p[0] quer (auf dem Rücken: nach oben), p[1] längs (Füße 0, Hüfte −26, Kopf −62); Drehpunkt (12 | 5 − py), t < 0: auf dem Rücken
const figS=V=>(V.g.height||180)/180*1.14,wideOf=V=>cl(.85+(V.g.weight||80)/420,.98,1.18)*(V.g.statureWide||1);
const bgX=(t,py)=>({tx:12,ty:5-py,c:Math.cos(t),s:Math.sin(t),t});
const bgW=(X,p)=>[X.tx+X.c*p[0]-X.s*p[1],X.ty+X.s*p[0]+X.c*p[1]];
function knee(h,x,y){const dx=x-h.x,dy=y-h.y,d=cl(Math.hypot(dx,dy),.01,31.95),a=Math.atan2(dy,dx),th=Math.acos(cl(d/32,-1,1));return {x:h.x+Math.cos(a-th)*16,y:h.y+Math.sin(a-th)*16};}
function fxOf(e){const F=e.fx||(e.fx={S:false,C:false,hold:false,sh:1,T:null,P:null,hx:0,hy:0,
  lift(){return F.T.ty;},tilt(){return F.T.t;},tx(){return F.T.tx;},lean(){return F.P.l;},
  leg(side,hip,foot,kn){const p=side==='l'?F.P.fL:F.P.fR;let fx=p[0],fy=p[1];const dx=fx-hip.x,dy=fy-hip.y,dd=Math.hypot(dx,dy);if(dd>31.4){fx=hip.x+dx*31.4/dd;fy=hip.y+dy*31.4/dd;}
   const k=knee(hip,fx,fy);foot.x=fx;foot.y=fy;kn.x=k.x;kn.y=k.y;return 0;},
  hands(m,o,wa,sh){const out={m,o,a:.1-F.T.t};for(const [k,sd,p] of [['m','r',F.P.hM],['o','l',F.P.hO]]){const r=sh[sd];let x=p[0],y=p[1];const dx=x-r.x,dy=y-r.y,dd=Math.hypot(dx,dy);if(dd>27){x=r.x+dx/dd*27;y=r.y+dy/dd*27;}out[k]={x,y};}return out;}});
 F.P=e.P;F.T=bgX(e.P.t,e.P.py);F.hx=e.P.h[0];F.hy=e.P.h[1];F.sh=cl(Math.abs(F.P.t)/1.1,0,1);return F;}
// Anschluss nur für die Figur dieser Nahaufnahme (a._ldFx); alles andere geht an den bisherigen Anschluss (sturz-fx.js, Stier) bzw. bleibt wie ohne
let drawing=false;
function hookFall(){const F0=M.fallFx;if(F0?.ldDrag)return;const W=Object.create(F0||null);
 Object.defineProperties(W,{ldDrag:{value:1},on:{get(){return drawing||!!F0?.on;}},active:{get(){return F0?F0.active:true;}}});
 W.pose=function(a,t){if(a?._ldFx)return a._ldFx;return F0?.on?F0.pose(a,t):null;};W.busy=function(a){return !!a?._ldFx||!!F0?.busy?.(a);};W.onDown=function(a){F0?.onDown?.(a);};M.fallFx=W;}
// Punkt am Körper des Gezogenen in Weltkoordinaten (Arena), aus der Haltung dieses Bilds
function bodyW(e,p){const X=bgX(e.P.t,e.P.py),q=bgW(X,p),V=e.Vc;return {x:e.ax+e.mf*figS(V)*wideOf(V)*q[0],y:e.ay+figS(V)*q[1]};}
const legPt=(P,side,k)=>{const f=side==='l'?P.fL:P.fR;return [f[0]*k,lerp(-26,f[1],k)];};

// ---------------------------------------------------------------- Aufbau
const baseMake=T.make;
T.make=function(o){if(o.kind!=='catDrag')return baseMake.apply(this,arguments);
 const b=o.cat,V=o.victim,part=o.part||b.part||'lsh',seed=((M.s.battle?.time||0)*977+String(b.id).length*131+(b.katze?.seed||7))%1e5|0,D0=b.katze||{};
 const e={kind:'catDrag',live:true,cat:b,cid:b.id,vid:V.id,g:V.g,team:V.team,part,side:part[0],k:part.length===2?.35:.7,seed,t:0,len:9,end:null,preview:!!o.preview,onEnd:o.onEnd||null,
  beast:{name:b.g?.name||D0.name||'The cat',kg:D0.weight||190,cat:true},parts:[],shake:0,flash:0,ev:{},yk:b.ldYank,kicks:b.ldKicks||0,stabs:b.ldStabs||0,kick:-9,stab:-9,brake:0,
  title:TITLE[seed%TITLE.length],line1:`${b.g?.name||'The cat'} drags ${V.g?.name||'him'} backwards by the ${LEG_EN[part]||'leg'}:`,line3:quip(b),
  P:{t:-1.36,py:0,l:0,h:[0,0],fL:[0,0],fR:[9,-13],hM:[-1,-71],hO:[-1,-68]},cx:null,cy:null,vx:0};
 try{e.portrait=T._catPortrait?.(b,T.catView(b))||null;}catch{e.portrait=null;}
 update(e,0);e.h0=e.hands.map(h=>({...h}));e.p0={...e.pel};return e;};

// Haltung und Lage in diesem Bild aus dem Zustand der Arena
function update(e,dt){const b=e.cat,V=act(e.vid)||e.Vc,fc=C.facing(b.fig),pulse=b.ldPulse||0,t=e.t;e.Vc=V;e.fc=fc;e.mf=-fc;// sein Kopf zeigt von der Katze weg
 // Ereignisse der Arena: Tritt, Stich, Bremsen (in den Sand krallen)
 if((b.ldKicks||0)>e.kicks){e.kicks=b.ldKicks;e.kick=t;}if((b.ldStabs||0)>e.stabs){e.stabs=b.ldStabs;e.stab=t;}const brk=(b.ldBrake||0)>0;if(brk&&!e.brk)e.brake=t;e.brk=brk;
 const P=e.P,ki=t-e.kick,kk=ki>=0&&ki<.42?Math.sin(Math.PI*ki/.42):0,si=t-e.stab,ss=si>=0&&si<.5?Math.sin(Math.PI*si/.5):0;
 // Rumpf flach auf dem Rücken; beim Ruck streckt er sich, der Kopf schlägt nach; beim Stich krümmt er sich hoch
 P.t=-1.36-.04*pulse+.34*ss;P.py=0;P.l=0;P.h=[.6*Math.sin(t*7.3),-1.8*pulse+.8*ss];
 // freies Bein: liegt flach, zum Tritt zieht er das Knie an und stößt die Ferse zur Katze; gepacktes Bein gestreckt (Lage unten nach dem Maul)
 const free=e.side==='l'?'fR':'fL';const ku=ki>=0&&ki<.55?ki/.55:1,pull=ku<.45?ease(ku/.45):1-ease((ku-.45)/.55);P[free]=ku<.45?[lerp(-1.5,9,pull),lerp(1,-13,pull)]:[lerp(-1.5,lerp(5,9,pull),Math.min(1,pull*1.6)),lerp(1,lerp(4,-13,pull),Math.min(1,pull*1.6))];
 // Hände über dem Kopf: greifen abwechselnd in den Sand (vor, hinein, ziehen), beim Bremsen graben sie sich ein; beim Stich geht die Waffenhand zur Katze
 const cyc=(h,ph)=>{const u=((t*1.9+ph)%1+1)%1,re=u<.35,k=ease(re?u/.35:(u-.35)/.65);return re?[lerp(-2,3,Math.sin(k*Math.PI)),lerp(-66,-77,k)]:[-2.5,lerp(-77,-66,k)];};
 const dig=brk?ease((t-e.brake)/.15):0;let hM=cyc(0,0),hO=cyc(1,.5);hM=[lerp(hM[0],-3.5,dig),lerp(hM[1],-74,dig)];hO=[lerp(hO[0],-3.5,dig),lerp(hO[1],-71,dig)];
 P.hM=[lerp(hM[0],13,ss),lerp(hM[1],-28,ss)];P.hO=hO;
 // Mund der Katze (Arena): dort liegt das gepackte Bein; daraus Hubhöhe des Beins und Lage des Körpers
 const mw=I.mouthWorld(b),my=b.y-mw.z,gs=e.side==='l'?'fL':'fR',S=figS(V),X=bgX(P.t,P.py);
 P[gs]=[0,0];const p1=legPt(P,e.side,e.k)[1],need=((my-V.y)/S-X.ty-X.c*p1)/X.s;// Höhe quer zum Körper, die den Punkt auf Maulhöhe bringt
 P[gs]=[cl(need/e.k,0,24),.5];e.ay=V.y;const q=bgW(X,legPt(P,e.side,e.k));e.ax=mw.x-e.mf*S*wideOf(V)*q[0];
 e.pel=bodyW(e,[0,-30]);e.head=bodyW(e,[0,-64]);e.hands=[bodyW(e,[0,P.hM[1]]),bodyW(e,[0,P.hO[1]])].map((w,i)=>({x:w.x,y:V.y+(i?-1.5:1.5),dig:i?P.hO[0]<0:P.hM[0]<0}));
 e.hip=bodyW(e,e.k>.5?legPt(P,e.side,.35):[4,-33]);// Pranke: am Oberschenkel, wenn das Maul an der Wade ist, sonst an der Hüfte
 // Kamera: folgt der Mitte zwischen Katze und Kopf des Gezogenen, etwas weich (so ruckt das Paar sichtbar gegen den Hintergrund)
 const tx=(b.x+e.head.x)/2+fc*12,ty=(b.y+V.y)/2;if(e.cx==null){e.cx=tx;e.cy=ty;e.px=V.x;}const k=cl(dt*9);e.cx+=(tx-e.cx)*k;e.cy+=(ty-e.cy)*k;
 e.vx=dt>0?lerp(e.vx,(V.x-e.px)/dt,cl(dt*10)):0;e.px=V.x;}

// ---------------------------------------------------------------- Ablauf
function dust(e,x,y,n,dir,up=1,big=0){for(let i=0;i<n;i++)e.parts.push({x:x+rnd(-4,4),y:y+rnd(-2,2),z:rnd(0,2),vx:dir*rnd(10,38)+rnd(-8,8),vz:rnd(8,26)*up,life:rnd(.45,1.1)+big*.5,s:rr()<.3+big*.3?2:1,c:['#c9a46c','#a8834f','#e0c48e','#8a6a40'][i%4]});}
function dragStep(e,dt){e.t+=dt;const b=e.cat,V=act(e.vid);
 if(e.end==null){if(T.q.length||!b||b.g.dead||b.mode!=='legdrag'||b.phase!==2||!V||b.victim!==V.id||V.g.dead){e.end=e.t;e.len=e.t+TAIL;}else e.len=e.t+9;}
 if(e.end!=null&&e.t>=e.len)return false;
 if(e.end==null)update(e,dt);
 const fc=e.fc,back=fc;// Staub fliegt nach hinten (zum Kopfende, weg von der Katze)
 if(e.end==null&&b.ldYank!==e.yk){e.yk=b.ldYank;e.shake=1;e.rucks=(e.rucks||0)+1;dust(e,e.pel.x,e.Vc.y,9,back,1.2,1);for(const h of e.hands)dust(e,h.x,h.y,4,back,.8);dust(e,e.cat.x-fc*10,e.cat.y,3,-fc,.6);}
 if(e.end==null&&Math.abs(e.vx)>12&&rr()<dt*Math.abs(e.vx)*.25){dust(e,e.pel.x+back*rnd(0,12),e.Vc.y,1,back,.5);if(rr()<.5)dust(e,e.hands[rr()<.5?0:1].x,e.Vc.y,1,back,.4);}
 if(e.end==null&&e.brk&&rr()<dt*14)for(const h of e.hands)dust(e,h.x,h.y,1,back,1.1);
 e.shake*=Math.exp(-dt*6);
 for(const q of e.parts){q.x+=q.vx*dt;q.z+=q.vz*dt;q.vz-=40*dt;q.vx*=Math.exp(-dt*2.5);if(q.z<0){q.z=0;q.vz=0;q.vx*=.5;}q.life-=dt;}e.parts=e.parts.filter(q=>q.life>0);
 return true;}

// ---------------------------------------------------------------- Hintergrund: Arenawand und Sand, je Schicht ein Streifen von 480 Bildpunkten, der sich wiederholt (einmal je Nahaufnahme)
const BANDS=[[WALL,66,.72],[66,82,.86],[82,100,1],[100,FH,1.18]];// Sandstreifen: oben, unten, Lauf (Bildpunkte im Bild je Bildpunkt Kamera)
function layers(e){if(e.L)return e.L;const sd=e.seed%53,wall=document.createElement('canvas');wall.width=TW;wall.height=WALL;const g=wall.getContext('2d');
 // Ränge oben (dunkel, Geländer), darunter die Wand aus Steinblöcken mit Deckplatte, ein Tor und Fackelhalter (keine gemalten Menschen)
 R(g,0,0,TW,WALL,'#1a120d');for(let x=0;x<TW;x+=6)R(g,x,9,2,9,'#2c2119');R(g,0,8,TW,2,'#3a2c20');R(g,0,18,TW,2,'#4a3a2a');
 for(let y=20,r=0;y<WALL-2;y+=7,r++){let x=-(r&1)*9;while(x<TW){const w=13+Math.round(hsh(sd+x*.31+r*7.7)*9),n=hsh(x*.73+r*3.1+sd);R(g,x+1,y+1,w-1,6,mixC('#6b5a45','#86735a',n));R(g,x+1,y+6,w-1,1,'#4a3b2c');R(g,x+1,y+1,w-1,1,mixC('#8f7c61','#a08c70',n));x+=w;}}
 R(g,0,20,TW,1,'#2a2018');R(g,0,WALL-3,TW,3,'#3e3124');
 for(const gx of [70,330]){R(g,gx,26,40,WALL-26,'#0b0806');for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI;R(g,Math.round(gx+20+Math.cos(a)*22),Math.round(34+Math.sin(a)*10),4,3,i&1?'#5a4a38':'#4d3f2f');}for(let x=gx+4;x<gx+38;x+=6)R(g,x,30,2,WALL-31,'#231a13');}
 for(const fx of [200,450]){R(g,fx,30,3,8,'#2e2117');R(g,fx-2,28,7,3,'#5a4632');}
 for(let i=0;i<10;i++){const x=hsh(i*5.3+sd)*TW|0,y=24+hsh(i*2.9)*30|0;R(g,x,y,2,1,'#4a3b2c');}
 const sand=document.createElement('canvas');sand.width=TW;sand.height=FH;const q=sand.getContext('2d');
 for(let y=WALL;y<FH;y++){const u=(y-WALL)/(FH-WALL);R(q,0,y,TW,1,mixC('#9c7a4c','#c49d64',u*1.15));}
 R(q,0,WALL,TW,2,'#6d5536');R(q,0,WALL+2,TW,1,'#86683f');// Schatten am Fuß der Wand
 for(let i=0;i<900;i++){const y=WALL+3+Math.floor(Math.pow(hsh(i*1.7+sd),.8)*(FH-WALL-3)),u=(y-WALL)/(FH-WALL),x=Math.floor(hsh(i*3.13+sd*.7)*TW),n=hsh(i*9.1);
  if(n<.55)R(q,x,y,1,1,mixC('#8a6a40','#b89060',hsh(i)));else if(n<.8)R(q,x,y,1,1,'#e2c890');else if(n<.95){const w=1+Math.round(u*2);R(q,x,y,w+1,w,'#7a6040');R(q,x,y,w,1,'#cdb07a');}else R(q,x,y,2+Math.round(u*3),1,'#a07c4c');}
 for(let i=0;i<5;i++){const x=hsh(i*4.4+sd)*TW,y=WALL+10+hsh(i*6.1)*(FH-WALL-14),w=10+hsh(i)*18;q.fillStyle='rgba(110,30,22,.35)';q.beginPath();q.ellipse(x,y,w,w*.22,0,0,Math.PI*2);q.fill();}// alte Blutflecken
 return e.L={wall,sand};}
// Streifen mit Versatz: Kamera × Faktor, wiederholt
function strip(o,src,sy,h,off,dy=sy){let x=-(((off%TW)+TW)%TW);while(x<FW){o.drawImage(src,0,sy,TW,h,Math.round(x),dy,TW,h);x+=TW;}}
const SX=(e,x)=>FW/2+(x-e.cx)*Z,SY=(e,y)=>GY+(y-e.cy)*Z;
// Schleifspur: Furche unter dem Rücken und Rinnen der Finger, vom Anfang des Zugs bis zum Körper (liegt fest im Sand, läuft also mit)
function trail(o,e){const y=Math.round(SY(e,e.Vc?.y??e.cy)),x0=SX(e,e.pel.x),x1=SX(e,e.p0.x+(e.pel.x-e.p0.x>0?0:0)),a=Math.min(x0,x1),b=Math.max(x0,x1);
 if(b-a>1){R(o,a,y+1,b-a,3,'#7d673f');R(o,a,y+2,b-a,1,'#5e4b2c');R(o,a,y,b-a,1,'#d8bc84');R(o,a,y+4,b-a,1,'#b09060');}
 e.hands.forEach((h,i)=>{const hx=SX(e,h.x),h0=SX(e,e.h0[i].x),hy=Math.round(SY(e,h.y))+2,l=Math.min(hx,h0),r=Math.max(hx,h0);if(r-l<1)return;for(const d of [-1,1])R(o,l,hy+d,r-l,1,'#6d5634');R(o,l,hy-2,r-l,1,'#dcc28c');});}
// Auge der Katze (Kopfrahmen wie in katze.js: Auge bei rund 4,6 | −3,3), mit Blickrichtung
function eyeAt(Rg,SH,x,y,s,f){const hs=SH.headS||1,co=Math.cos(Rg.he)*hs,si=Math.sin(Rg.he)*hs,hy0=Math.min(Rg.hcy,-.25-6*hs),ex=4.6,ey=-3.3;return [x+f*s*(co*ex+si*ey+Rg.hcx),y+s*(-si*ex+co*ey+hy0)];}
function paintDrag(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,b=e.cat,V=e.Vc,t=e.t,fc=e.fc;gOver=cvs(gOver,FW,FH);const o=gOver.getContext('2d',SOFT),L=layers(e);
 o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;
 // Hintergrund: Wand weiter weg (läuft langsamer), Sand in vier Tiefen; alles läuft gegen die Bewegung der Kamera, also mit dem Zug
 strip(o,L.wall,0,WALL,e.cx*Z*.55);for(const [y0,y1,f] of BANDS)strip(o,L.sand,y0,y1-y0,e.cx*Z*f);
 trail(o,e);
 // Mann: echte Figur des Spiels in der Haltung dieses Bilds (eigene Kennung, damit kein fertiges Liegebild der Arena genommen wird)
 hookFall();const cl0={...V,id:'ka3g2-'+V.id,a:fc>0?Math.PI:0,fallSide:-1,_ldFx:fxOf(e),x:0,y:0,moveSpeed:0,gaitSpeed:0,draggedBy:null,grabbedBy:null,lift:null};
 drawing=true;o.save();try{o.translate(Math.round(SX(e,e.ax)),Math.round(SY(e,e.ay)));o.scale(Z/.6,Z/.6);M.renderLudusActors(o,[cl0]);}catch(err){e.err=String(err);}finally{o.restore();drawing=false;}
 // Hände greifen in den Sand: kleine aufgeworfene Häufchen vor den Fingern (beim Bremsen größer)
 for(const h of e.hands){const x=Math.round(SX(e,h.x)),y=Math.round(SY(e,h.y)),w=e.brk?4:2;R(o,x+(fc>0?2:-2-w),y,w,1,'#d9bd86');R(o,x+(fc>0?2:-2-w),y+1,w+1,1,'#8f7146');}
 // Katze: Haltung der Arena, nahe Pranke an seiner Hüfte (in dieser Haltung), bedrohliches Gesicht
 const fig=b.fig,O0=fig.over,s=I.scaleOf(b),tc=b.aimPts?.[0];let Rg=null;
 if(O0){const O={...O0};if(tc&&O0.nx!=null){const tw={x:b.x+fc*tc.x*s,y:b.y+tc.y*s};O.nx+=(e.hip.x-tw.x)*fc/s;O.ny+=(e.hip.y-tw.y)/s;}O.lip=Math.max(O.lip||0,.9);O.ear=Math.min(O.ear||0,-1);O.claws=1;fig.over=O;}
 o.save();try{Rg=C.draw(o,fig,Math.round(SX(e,b.x)),Math.round(SY(e,b.y)),K.SCALE*Z,1,{time:M.s.battle?.time||t,noShadow:false});}catch(err){e.err=String(err);}finally{o.restore();fig.over=O0;}
 // Augen glänzen (starrer, böser Blick)
 if(Rg){const [ex,ey]=eyeAt(Rg,b.P.SH,SX(e,b.x),SY(e,b.y),s*Z,fc);e.eye={x:Math.round(ex),y:Math.round(ey)};o.fillStyle='rgba(255,170,60,.28)';o.fillRect(e.eye.x-1,e.eye.y-1,3,3);o.fillStyle='rgba(255,236,150,.95)';o.fillRect(e.eye.x,e.eye.y,1,1);}
 // Staub (fliegt nach hinten, bleibt im Sand liegen und läuft mit)
 for(const p of e.parts){const a=cl(p.life/.5);o.globalAlpha=.55+.45*a;R(o,SX(e,p.x),SY(e,p.y)-p.z*Z,p.s,p.s,p.c);}o.globalAlpha=1;
 // Bewegungsunschärfe am Bildrand beim Ruck (wenige Sandstreifen)
 const pl=b.ldPulse||0;if(pl>.5&&e.end==null){o.fillStyle=`rgba(230,200,150,${.12*(pl-.5)})`;for(let i=0;i<6;i++)o.fillRect(0,GY+8+i*7+Math.round(hsh(i+Math.floor(t*12))*5),FW,1);}
 // auf die Zeichenfläche: vergrößert, Wackeln beim Ruck
 const sc=Math.max(W/FW,H/FH),x0=Math.round(W/2-FW*sc/2),y0=Math.round(H/2-FH*sc/2),shx=Math.round(rnd(-1,1)*e.shake*sc*.9),shy=Math.round(rnd(-1,1)*e.shake*sc*.5);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gOver,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*sc),Math.round(FH*sc));
 T._catFinish?.(ctx,W,H,e,t-.3);}

// ---------------------------------------------------------------- KA3g3: Nahaufnahmen der Abwehr am Boden („Arms over the face“, „Kicking at the cat“), wie Bär B3d3
// · TIER_SHOTS.play({kind:'catBoden', cat, victim, how:'cover'|'kick'}) aus katze-boden.js, wenn der Liegende unter der Katze die Arme vor das Gesicht nimmt
//   bzw. nach ihr tritt (einmal je Liegen). Läuft wie „Drag“ GLEICHZEITIG mit der Arena (e.live): jedes Bild liest die Haltung der Arena (V.bgP aus der
//   gemeinsamen Gladiator-Datei dist/gladiator-boden.js), Katze und Mann sind die echten Figuren, nur näher (gleiche Richtung, gleicher Augenblick).
// · Bühne wie „Drag“ (Arenawand, Sand), Kamera zwischen Maul der Katze und Kopf bzw. Füßen des Mannes; bei jedem Biss Wackeln und Blut an den Unterarmen,
//   beim Tritt Sand von den Fersen. Endet, wenn er die Haltung in der Arena aufgibt (dann 0,6 s Ausblenden). Notausschalter ?katzeBoden=0 (Arena) bzw.
//   ?katzeBodenNah=0 (TIER_SHOTS.catBodenOff, nur die Nahaufnahme). Nur Darstellung, ändert keinen Kampfwert.
T.catBodenOff=false;try{if(new URLSearchParams(location.search).get('katzeBodenNah')==='0')T.catBodenOff=true;}catch{}
const BTAIL=.6,BT={cover:['Arms over the face','Curled up','Forearms first'],kick:['Kicking at the cat','Both feet','Get off me']};
const BQ={cover:['forearms are cheaper than faces. Slightly.','he makes himself small. Cats like small things.','the arms hold. The arms are also on the menu.'],
 kick:['the cat takes it as play. It plays rough.','both heels, full force. The cat blinks once.','he kicks like a mule. Lions eat zebras, which are mules with stripes.']};
let gBod=null;
const baseMakeB=T.make;
T.make=function(o){if(o.kind!=='catBoden')return baseMakeB.apply(this,arguments);
 const b=o.cat,V=o.victim,how=o.how==='kick'?'kick':'cover',seed=((M.s.battle?.time||0)*977+String(b.id).length*131+(b.katze?.seed||7))%1e5|0,D0=b.katze||{},bn=b.g?.name||D0.name||'The cat',vn=V.g?.name||'He';
 const e={kind:'catBoden',live:true,how,cat:b,cid:b.id,vid:V.id,g:V.g,team:V.team,seed,t:0,len:9,end:null,preview:!!o.preview,onEnd:o.onEnd||null,
  beast:{name:bn,kg:D0.weight||190,cat:true},parts:[],shake:0,flash:0,ev:{},tk:b.tickAt,kh:null,bites:0,kicks:0,
  title:BT[how][seed%3],line1:how==='kick'?`${vn} kicks out at ${bn} with both feet:`:`${vn} curls up under ${bn}, arms locked over his face:`,line3:BQ[how][seed%3],
  z:how==='kick'?1.35:1.6,cx:null,cy:null};
 try{e.portrait=T._catPortrait?.(b,T.catView(b))||null;}catch{e.portrait=null;}bUpdate(e,0);return e;};
function bUpdate(e,dt){const b=e.cat,V=act(e.vid)||e.Vc;e.Vc=V;const G0=window.GLADI_BODEN,w=V?.bgP&&G0?G0.world(V):null;if(w)e.w=w;if(!e.w)return;
 const mw=I.mouthWorld(b),tg=e.how==='kick'?{x:(e.w.fL.x+e.w.fR.x)/2,y:(e.w.fL.y+e.w.fR.y)/2}:e.w.head,tx=(mw.x+tg.x)/2,ty=(b.y-mw.z+tg.y)/2+6;e.mw={x:mw.x,y:b.y-mw.z};
 if(e.cx==null){e.cx=tx;e.cy=ty;}const k=cl(dt*6);e.cx+=(tx-e.cx)*k;e.cy+=(ty-e.cy)*k;}
function bodenStep3(e,dt){e.t+=dt;const b=e.cat,V=act(e.vid),g=V?.bg;
 if(T.q.length){if(V&&e.t<1.5&&(V.bodenRe||0)<2){V.bodenRe=(V.bodenRe||0)+1;V.bodenShot=null;}return false;}// eine andere Nahaufnahme wartet (Würgebiss, Abriss, tödlich …): sofort Platz machen, damit sie im Bild ihres Geschehens beginnt; früh verdrängt, darf „Am Boden“ danach noch einmal (höchstens zweimal)
 if(e.how==='kick'&&g&&g.kind!=='kick')e.off=(e.off||0)+dt;else e.off=0;// „Tritt“: endet gut eine Sekunde, nachdem er aufhört zu treten (sie ist dann an seinem Hals)
 if(e.end==null){const keep=!T.q.length&&b&&!b.g.dead&&V&&V._bgOn&&g&&(g.kind==='cover'||g.kind==='kick')&&e.off<1.2&&M.s.battle?.actors?.indexOf(b)>=0;
  if(!keep||e.t>8){e.end=e.t;e.len=e.t+BTAIL;e.line3=V?.g?.dead?'and then the arms stop moving.':!V?._bgOn?'he gets his feet back under him. For now.':e.line3;}else e.len=e.t+9;}
 if(e.end!=null&&e.t>=e.len)return false;
 if(e.end==null){bUpdate(e,dt);
  // Biss (Würgebiss, Nackenbiss): Kopf und Unterarme wackeln, Blut spritzt an Hals und Armen
  if(b.tickAt!==e.tk&&['pin','nape','join'].includes(b.mode)){e.tk=b.tickAt;e.shake=1;e.bites++;const h=e.w.head;for(let i=0;i<5;i++)e.parts.push({x:h.x+rnd(-4,4),y:h.y+rnd(-2,2),z:rnd(2,8),vx:rnd(-20,20),vz:rnd(5,25),life:rnd(.5,1),s:rr()<.4?2:1,c:i%2?'#8d1c13':'#b0281c'});}
  // Tritt: Sand fliegt von den Fersen zur Katze
  if(g?.kind==='kick'&&g.kh!=null&&g.kh!==e.kh){e.kh=g.kh;e.shake=.6;e.kicks++;const fx=(e.w.fL.x+e.w.fR.x)/2;dust(e,fx,V.y,7,Math.sign(b.x-fx)||1,1,1);}}
 e.shake*=Math.exp(-dt*7);
 for(const q of e.parts){q.x+=q.vx*dt;q.z+=q.vz*dt;q.vz-=40*dt;q.vx*=Math.exp(-dt*2.5);if(q.z<0){q.z=0;q.vz=0;q.vx*=.5;}q.life-=dt;}e.parts=e.parts.filter(q=>q.life>0);
 return true;}
function paintBoden(cv,e){const ctx=cv.getContext('2d'),W=cv.width,H=cv.height,b=e.cat,V=e.Vc,t=e.t,Zb=e.z,fc=C.facing(b.fig);gBod=cvs(gBod,FW,FH);const o=gBod.getContext('2d',SOFT),L=layers(e);
 o.setTransform(1,0,0,1,0,0);o.imageSmoothingEnabled=false;o.clearRect(0,0,FW,FH);
 const X=x=>FW/2+(x-e.cx)*Zb,Y=y=>GY-6+(y-e.cy)*Zb;
 strip(o,L.wall,0,WALL,e.cx*Zb*.55);for(const [y0,y1,f] of BANDS)strip(o,L.sand,y0,y1-y0,e.cx*Zb*f);
 // Mann: echte Figur des Spiels in der Haltung der Arena (Anschluss der gemeinsamen Gladiator-Datei), Katze: echte Figur der Arena; wer weiter vorn liegt, zuletzt
 const man=()=>{if(!V)return;window.GLADI_BODEN?.hook();const c0={...V,id:'ka3g3-'+V.id,x:0,y:0,moveSpeed:0,gaitSpeed:0,draggedBy:null,grabbedBy:null,lift:null,pinnedBy:null};
  o.save();try{o.translate(Math.round(X(V.x)),Math.round(Y(V.y)));o.scale(Zb/.6,Zb/.6);M.renderLudusActors(o,[c0]);}catch(err){e.err=String(err);}finally{o.restore();}};
 let Rg=null;const cat=()=>{o.save();try{Rg=C.draw(o,b.fig,Math.round(X(b.x)),Math.round(Y(b.y)),K.SCALE*Zb,1,{time:M.s.battle?.time||t,noShadow:false});}catch(err){e.err=String(err);}finally{o.restore();}};
 cat();man();// der Mann immer vorn: er liegt der Kamera zugewandt am Boden, Arme bzw. Beine zwischen sich und der Katze (sonst verdeckt ihn ihr Körper)
 // Augen glänzen (starrer, böser Blick, wie bei „Drag“)
 if(Rg){const [ex,ey]=eyeAt(Rg,b.P.SH,X(b.x),Y(b.y),I.scaleOf(b)*Zb,fc);e.eye={x:Math.round(ex),y:Math.round(ey)};o.fillStyle='rgba(255,170,60,.28)';o.fillRect(e.eye.x-1,e.eye.y-1,3,3);o.fillStyle='rgba(255,236,150,.95)';o.fillRect(e.eye.x,e.eye.y,1,1);}
 for(const p of e.parts){const a=cl(p.life/.5);o.globalAlpha=.55+.45*a;R(o,X(p.x),Y(p.y)-p.z*Zb,p.s,p.s,p.c);}o.globalAlpha=1;
 const sc=Math.max(W/FW,H/FH),x0=Math.round(W/2-FW*sc/2),y0=Math.round(H/2-FH*sc/2),shx=Math.round(rnd(-1,1)*e.shake*sc*.9),shy=Math.round(rnd(-1,1)*e.shake*sc*.5);
 ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.drawImage(gBod,0,0,FW,FH,x0+shx,y0+shy,Math.round(FW*sc),Math.round(FH*sc));
 T._catFinish?.(ctx,W,H,e,t-.3);}
// Eine Nahaufnahme, die im Bild ihres Geschehens beginnen muss (Abriss, tödlich …), verdrängt eine noch nicht begonnene „Am Boden“-Nahaufnahme aus der Reihe
{const bp=T.play;T.play=function(o){if(o&&!['catBoden','catDrag'].includes(o.kind))for(let i=T.q.length-1;i>=0;i--)if(T.q[i]?.kind==='catBoden')T.q.splice(i,1);return bp.apply(this,arguments);};}
T._catOwn6.catBoden=[bodenStep3,paintBoden];T.CAT_KINDS?.push('catBoden');
T.CAT_DRAG={FW,FH,Z,TAIL};
T._catOwn6.catDrag=[dragStep,paintDrag];T.CAT_KINDS?.push('catDrag');
})();
