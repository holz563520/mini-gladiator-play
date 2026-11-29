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
// · Offen für KA5b: eigene Bilder für Festkrallen, Aufschlitzen mit den Hinterläufen, Säbelzahnstich, Prankenhieb ans Bein, Nackenbiss ohne Tod,
//   Würgebiss bis zum Ersticken (Fahrplan).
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
})();
