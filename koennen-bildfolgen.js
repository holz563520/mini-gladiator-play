'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: FERTIGE BILDFOLGEN (koennen-bildfolgen.js) · M.skillFrames · Schritt KS13 aus KOENNEN_FAHRPLAN.md – PRÜFSTAND
// BEFUND (14.12.2026, siehe KOENNEN_FAHRPLAN.md KS13): Ein Schlag derselben Stufe, Ausführung und Phase sieht von Schlag zu Schlag
// deutlich anders aus (Waffenspitze im Mittel 31 Einheiten daneben: Darstellungszufall je Schlag, Gelenk-Glättung, Lebensbewegung
// nach Uhr), wiederverwendete Bilder wären also sichtbar falsch. Darum Grundeinstellung: nur innerhalb desselben Schlags
// (perStrike), Vorbereiten aus. Im echten Kampf trifft das nur wenige Bilder (Fernkampf, Wunden, Block/Treffer-Kontakt, Zielen
// zeichnen direkt), messbar kein Gewinn. Datei bleibt als Prüfstand (Messreihe, F.verify) für den neu geplanten Weg.
// Schläge mit Könnensstufen (Hieb, Stich, Überkopfschlag, Wirbel) werden je Gladiator als kurze Bildfolge abgelegt und
// wiederverwendet, statt die Figur in jedem Bild neu aufzubauen. Je Schlag: 10 Bilder Ausholen + 12 Bilder Schwung
// (Phase aus sim.js, also immer im Tempo des Kampfes). Abgelegt wird nur die eigene Stufe und die Nachbarstufe darüber
// (die häufige Abweichung, 15 %); zwei höher (4 %) und eine tiefer (3 %) werden wie bisher direkt gezeichnet (Ersatz).
// Blickrichtung: ein Bild gilt gespiegelt auch für die andere Seite (arena.js spiegelt die ganze Figur genauso).
//
// Treffer bleibt genau: um den Treffer (Bewegungsphase 0,53–0,70, mit Ziel 0,33–0,89, dort zielt arena.js auf den Gegner) zeichnet immer der bisherige Zeichner, danach auch,
// sobald der Schlag getroffen hat oder ein Block / Treffer-Kontakt / Reichweiten-Schieben ihn verändert (die Waffe endet
// dann am Gegner). Ebenso direkt: Gehen während des Schlags (Füße), getroffen, Sturz, Knien, Wunden und Verbände (KS14),
// Griffe, Tiere, Nahaufnahmen, Kinokamera, Urteil, Abblendung. Werte, die beim Zeichnen entstehen (Waffenspitze,
// Reichweite, Gürtel), werden mit jedem Bild mitgeführt (wie im Figuren-Zwischenspeicher).
//
// Speicher: harte Grenze in Bildpunkten (PC 64 MB, Handy 32 MB reine Pixeldaten), eng zugeschnittene Bilder (Körper plus
// Waffenspitze), Verdrängung der am längsten ungenutzten Folge. Neuanlagen je Bild begrenzt (Handy-Lehre: viele neue Bitmaps
// in einem Bild sind teuer), sonst zeichnet der bisherige Zeichner. Vorbereiten: in Bildern mit Luft füllt die Datei
// Lücken in Folgen der eigenen Stufe (flache Kopie des Kämpfers wie warmFigure, der echte Kämpfer bleibt unberührt).
//
// Nur Grafik, kein Kampfzufall, keine Spielstand-Daten. Im Spiel NICHT geladen (Einschalten erst KS15). Haken: eine Zeile
// „KS13“ in arena.js (drawBattleActor); ohne diese Datei oder mit on=false wirkungslos.
// Schnittstelle: M.skillFrames.on, .P (Stellgrößen), .stats(), .reset(), .mark (Bildfolgen-Figuren markieren, nur Prüfung).
// =====================================================================================================
(()=>{
const M=window.MG;if(!M||M.skillFrames)return;
const S=M.s,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),pn=()=>performance.now();
const OC=typeof OffscreenCanvas!=='undefined';
const PHONE=typeof navigator!=='undefined'&&/Mobi|Android/i.test(navigator.userAgent||'');
// Stellgrößen (Vorschläge, Regel 11)
const P={
 NW:10,NS:12,          // Bilder je Folge: Ausholen, Schwung
 cutLo:.53,cutHi:.70,  // Bewegungsphase: hier immer der bisherige Zeichner (Treffer 0,611 ± 0,05 und Übergang)
 aimLo:.33,aimHi:.89,  // mit Ziel (Kontaktpunkt): hier zielt arena.js die Waffe auf die getroffene Stelle (Glocke um 0,611 ± 0,28)
 ext:.6,               // so lange (s) nach einem erlittenen Treffer direkt zeichnen (Block-Plan: bis Schlagende + ext, Kontakt-Haltung: 0,12 s)
 limitMB:PHONE?32:64,  // harte Speichergrenze (reine Pixeldaten)
 newPerFrame:PHONE?3:5,// Neuanlagen je Bild
 prepMs:0,             // Vorbereiten je Bild mit Luft (ms); aus: flache Kopien zeichnen ohne die Gelenk-Glättung von arena.js (Befund KS13)
 prepIfCost:9,         // nur wenn ein Bild zuletzt weniger als so viele ms kostete
 neighbor:1,           // Nachbarstufe darüber mit ablegen
 reuse:1.5,            // neu ablegen nur, wenn ein Bild voraussichtlich wiederkommt: mindestens so viele Bilder je Platz
                       // in diesem Schlag (Bildtakt) oder die Folge kam schon in einem früheren Schlag vor; sonst direkt
 rescale:.03,
 perStrike:1           // Bilder nur innerhalb desselben Schlags wiederverwenden (Befund KS13: derselbe Schlag sieht von Mal zu Mal anders aus)
};
const KINDS=new Set(['slash','thrust','overhead','spin']);
// Bewegungsphase wie arena.js (strikePhase)
function strikePhase(t){t=cl(t,0,1);if(t<=0)return 0;if(t>=1)return 1;const u=t**1.7,v=(.93735*(1-t))**1.7;return u/(u+v);}

// ---------------------------------------------------------------- Ablage
// actors: id → {sig,s,seqs:Map(key→seq)}; seq = {key,lv,frames:[],tpl,n,used}; LRU über alle Folgen (Map-Reihenfolge)
const actors=new Map(),lru=new Map();
let battle=null,pixels=0,peak=0,frameT=null,frameNew=0,prepDone=false,lastPaintMs=0,frameWall=0,frameGap=1/60;
const st={copies:0,paints:0,direct:0,prepared:0,evicted:0,skipsNew:0,mirrored:0,tCopy:0,tPaint:0,tPrep:0,why:{}};
const why=k=>{st.why[k]=(st.why[k]||0)+1;st.direct++;return false;};
function freeSeq(seq){for(const f of seq.frames)if(f){pixels-=f.w*f.h;f.bmp.close?.();}seq.frames.length=0;lru.delete(seq);}
function freeActor(e){for(const q of e.seqs.values())freeSeq(q);e.seqs.clear();}
function reset(){for(const e of actors.values())freeActor(e);actors.clear();lru.clear();pixels=0;}
const limitPx=()=>P.limitMB*1048576/4;
function room(n){while(pixels+n>limitPx()&&lru.size){const seq=lru.keys().next().value;freeSeq(seq);seq.dead=true;st.evicted++;}return pixels+n<=limitPx();}

// Aussehen, das ein Bild ungültig macht (wie die Zwischenspeicher in arena.js, dazu Erscheinung und Figurenart)
function sigOf(a){const g=a.g,w=M.weapon(a),it=w?.item,ap=g.appearance||{};let s=a.team+'|'+(g.height||180)+'|'+(g.weight||0)+'|'+(g.statureWide||1)+'|'+(w?.id||'')+(it?':'+(it.id||it.def)+':'+(it.q||0)+':'+Math.round((it.blood||0)*4):'')+'|'+(M.usableShield?.(a)?.id||'')+'|'+(a.unarmored?'u':'')+M.armorItems(g).map(i=>(i.id||i.def)+(i.q||0)).join(',')+'|'+(ap.skin||'')+(ap.hair||'')+(ap.style??'')+(ap.cloth||'')+'|'+(g.champion?1:0)+(a.leader?1:0)+'|'+((g.fatigue||0)>=50?1:0);
 for(const id in g.body)if(g.body[id].missing)s+=id+',';
 const b=S.battle;s+='|'+((b?.actors.length||0)>60||S.options?.figures==='simple'?'e':'v');return s;}

// ---------------------------------------------------------------- wann der bisherige Zeichner bleibt
function blocked(a){const g=a.g;
 if(g.dead||a.down||a.fallTimer>0||a.kneeTimer>0)return 'liegt';
 if(a.hit>0||a.hitFlash>0||a.blockFlash>0)return 'getroffen';
 if(a.rex||a.lion||a.hahn||a.dog||a.bodyView||a.lift||a.lieWarp||a.splitPiece||g.bisected)return 'sonder';
 if(a.grabbedBy||a.rearFinish||a.pierceContact||a.sandKick>0||a.wipeTimer>0||a.mercyTimer>0)return 'sonder';
 if(M.fallFx?.busy?.(a))return 'sturz';
 if(a.moveSpeed>1.5)return 'geht';
 if((M.woundCare?.(a)?.count||0)>0||M.legImpairment?.(g,'l')||M.legImpairment?.(g,'r')||a.dressings&&Object.keys(a.dressings).length)return 'wunde';
 if(a._sfExt!=null&&(S.battle?.time??0)<a._sfExt&&a._sfExt-(S.battle?.time??0)<9)return 'kontakt';
 if(M.blockContact?.ownsStrike?.(a))return 'kontakt';
 return '';}
// Platz eines Bildes in der Folge (-1 = bisheriger Zeichner)
function slot(a,n){if(a.wind>0){const u=cl(1-a.wind/(a.windMax||.3),0,.9999);return Math.floor(u*P.NW);}
 const raw=cl(1-a.swing/(a.swingMax||.3),0,.9999),mp=strikePhase(raw);if(mp>=P.cutLo&&mp<=P.cutHi)return -1;
 if(a.contactPoint&&mp>P.aimLo&&mp<P.aimHi)return -1;// Zielen auf den Gegner hängt vom Gegner ab
 if(mp>P.cutHi&&a._sfHit===n)return -1;// getroffen: Waffe endet am Gegner
 return P.NW+Math.floor(raw*P.NS);}

// ---------------------------------------------------------------- Bild anlegen (Zeichnen in eine eigene Fläche, eng zuschneiden)
let scratch=null,crop=null;
function boxOf(a,s){const g=a.g,k=Math.max(1,(g.height||180)/180)*(g.statureWide||1),bx=150*k,top=150*k,bottom=60*k;return {W:Math.ceil(2*bx*s)+4,H:Math.ceil((top+bottom)*s)+4,AX:Math.ceil(bx*s)+2,AY:Math.ceil(top*s)+2,k};}
// Zuschnitt: Körper (Figurenmaß ±58 breit, −112 … +16 hoch) vereinigt mit der Waffenspitze (±14)
function cropOf(c,s,B,tipDx,tipDy){const k=B.k;let x0=-58*k,x1=58*k,y0=-112*k,y1=16*k;
 if(tipDx!=null){x0=Math.min(x0,tipDx-14);x1=Math.max(x1,tipDx+14);y0=Math.min(y0,tipDy-14);y1=Math.max(y1,tipDy+14);}
 const X0=cl(Math.floor(B.AX+x0*s),0,B.W),X1=cl(Math.ceil(B.AX+x1*s),0,B.W),Y0=cl(Math.floor(B.AY+y0*s),0,B.H),Y1=cl(Math.ceil(B.AY+y1*s),0,B.H);
 return {X0,Y0,w:Math.max(1,X1-X0),h:Math.max(1,Y1-Y0)};}
function capture(a,c,s,face,paint){const B=boxOf(c,s);
 if(!scratch)scratch=new OffscreenCanvas(B.W,B.H);if(scratch.width<B.W||scratch.height<B.H){scratch.width=Math.max(scratch.width,B.W);scratch.height=Math.max(scratch.height,B.H);}
 const q=scratch.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,scratch.width,scratch.height);q.imageSmoothingEnabled=false;
 q.setTransform(s,0,0,s,B.AX-s*c.x,B.AY-s*c.y);
 paint(q,c);
 const tip=c.weaponTipX!==undefined&&c.weaponTipY!==undefined&&Number.isFinite(c.weaponTipX)?[c.weaponTipX-c.x,c.weaponTipY-c.y]:null;
 const C=cropOf(c,s,B,tip?.[0],tip?.[1]);if(!room(C.w*C.h))return null;
 if(!crop)crop=new OffscreenCanvas(C.w,C.h);else{crop.width=C.w;crop.height=C.h;}
 const r=crop.getContext('2d');r.imageSmoothingEnabled=false;r.clearRect(0,0,C.w,C.h);r.drawImage(scratch,C.X0,C.Y0,C.w,C.h,0,0,C.w,C.h);
 const bmp=crop.transferToImageBitmap();pixels+=C.w*C.h;peak=Math.max(peak,pixels);
 return {bmp,w:C.w,h:C.h,ax:B.AX-C.X0,ay:B.AY-C.Y0,s,face,tip,contact:c.contactPoint,reach:c.reach,belt:c.belt};}

// ---------------------------------------------------------------- Zeichnen (aus drawBattleActor, Zeile KS13 in arena.js)
function draw(a,ctx,time,paint){
 F.paint=paint;const KS=M.skillMoves,b=S.battle;if(!F.on||!KS?.active||!b||!OC||typeof document==='undefined')return false;
 if(b!==battle){reset();battle=b;}
 if(frameT!==time){frameT=time;frameNew=0;prepDone=false;const now=pn();const g=(now-frameWall)/1000;if(g>0&&g<.5)frameGap+=(g-frameGap)*.2;frameWall=now;}
 const kind=KS.kindOf(a);
 // eigener Schlagzähler (wie track in koennen-stufen.js); zwischen zwei Schlägen auch den Merker von KS.pose zurücksetzen
 // (sonst bliebe ein Schlag ohne Ausholen unerkannt, wenn ruhige Bilder nur kopiert werden)
 const T=a._sfT||(a._sfT={prev:'',n:0});
 if(!(a.wind>0)&&!(a.swing>0)){T.prev='';if(a._ks)a._ks.prev='';return false;}
 const ph=a.wind>0?'w':'s',fresh=ph==='w'&&T.prev!=='w'||ph==='s'&&T.prev==='';if(fresh)T.n++;T.prev=ph;
 if(!KINDS.has(kind))return false;
 if(b.cinematic||b.verdictCamera||ctx.globalAlpha!==1)return why('kamera');
 const m=ctx.getTransform?.(),s=m?.a;if(!m||m.b||m.c||!(s>0)||Math.abs(m.d-s)>1e-9)return why('kamera');
 const w=M.weapon(a);if(!w||w.ammo)return why('Fernwaffe');
 // erstes Bild eines Schlags zeichnet der bisherige Weg (der wählt dort Stufe und Ausführung)
 if(fresh)return why('neuer Schlag');
 const x=blocked(a);if(x)return why(x);
 // ohne Stufen (z. B. Speer beim Hieb, KS.applies): der bisherige Schlag als Folge „Stufe 0“
 const staged=KS.applies(a,w,kind),K=a._ks;let C={lv:0,sub:0};
 if(staged){if(!K||!K.cur||K.cur.kind!==kind||K.prev!==ph&&!(K.prev==='w'&&ph==='s'))return why('neuer Schlag');C=K.cur;const own=C.base??KS.levelOf(a,kind);
  if(!(C.lv===own||P.neighbor&&C.lv===own+1))return why('fremde Stufe');}
 const i=slot(a,T.n);if(i<0)return why('Treffer');
 const t0=pn();
 let e=actors.get(a.id);const sg=sigOf(a);
 if(!e){e={sig:sg,s,seqs:new Map()};actors.set(a.id,e);}else if(e.sig!==sg||Math.abs(s/e.s-1)>P.rescale){freeActor(e);e.sig=sg;e.s=s;}
 const back=Math.sin(a.a||0)<-.42,face=Math.cos(a.a||0)>=0?1:-1;
 const key=kind+'|'+C.lv+'|'+C.sub+'|'+(a.attackVariant??'')+'|'+(a._ksDir??'')+'|'+(back?'b':'f')+'|'+(KS.P.deviate?1:0)+(P.perStrike?'|n'+T.n:'');
 let seq=e.seqs.get(key);if(!seq||seq.dead){seq={key,lv:C.lv,frames:[],tpl:null,n:0,actor:a.id};e.seqs.set(key,seq);}
 lru.delete(seq);lru.set(seq,1);
 let f=seq.frames[i];
 if(!f){if(frameNew>=P.newPerFrame){st.skipsNew++;return why('Neuanlagen voll');}
  // lohnt es sich? Bilder je Platz in diesem Schlag (Dauer des Platzes in Kampfzeit, Kampftempo, Bildtakt) oder schon früher benutzt
  if(seq.n!==T.n){seq.strikes=(seq.strikes||0)+1;seq.n=T.n;}
  if(!seq.tpl&&staged)seq.tpl=tplOf(a,C);
  const dur=(a.wind>0?(a.windMax||.3)/P.NW:(a.swingMax||.3)/P.NS)/Math.max(.05,(M.battleTempo||1)*(S.options?.speed||1)),per=dur/Math.max(1/240,frameGap);
  if(per<P.reuse&&seq.strikes<2)return why('lohnt nicht');
  f=capture(a,a,s,face,paint);if(!f)return why('Speicher voll');
  seq.frames[i]=f;frameNew++;st.paints++;
  const t1=pn();st.tPaint+=t1-t0;lastPaintMs=t1-t0;
  if(F.verifySelf)check(a,f,s,face,paint,key,i);
  put(a,ctx,f,s,face);return true;}// das gerade gezeichnete Bild zeigen
 if(seq.n!==T.n){seq.strikes=(seq.strikes||0)+1;seq.n=T.n;}
 // vorhandenes Bild: Werte vom Zeichnen mitführen, Merker wie KS.pose
 if(K)K.prev=ph;
 const mir=f.face!==face;if(f.tip){a.weaponTipX=a.x+(mir?-f.tip[0]:f.tip[0]);a.weaponTipY=a.y+f.tip[1];}a.reach=f.reach;a.belt=f.belt;
 if(F.verify)check(a,f,s,face,paint,key,i);
 put(a,ctx,f,s,face);st.copies++;if(mir)st.mirrored++;st.tCopy+=pn()-t0;
 if(!prepDone){prepDone=true;prep(paint);}
 return true;}
function put(a,ctx,f,s,face){const X=Math.round(a.x*s)/s,Y=Math.round(a.y*s)/s;
 if(f.face===face)ctx.drawImage(f.bmp,X-f.ax/s,Y-f.ay/s,f.w/s,f.h/s);
 else{ctx.save();ctx.translate(X,0);ctx.scale(-1,1);ctx.drawImage(f.bmp,-f.ax/s,Y-f.ay/s,f.w/s,f.h/s);ctx.restore();}
 if(F.mark){ctx.save();ctx.fillStyle=f.face===face?'#2fd46a':'#2fa7d4';ctx.fillRect(X-2/s,Y+4/s,4/s,4/s);ctx.restore();}}

// ---------------------------------------------------------------- Prüfung (nur Werkzeuge/Tests, F.verify): Bild aus der Folge gegen den bisherigen
// Zeichner im selben Augenblick (gleicher Zustand des Kämpfers). Zählt abweichende Bildpunkte, merkt die stärksten Fälle als Bild.
const V={n:0,sum:0,max:0,worst:[],hist:[0,0,0,0,0],tip:[]};
// Gezeichnet wird der echte Kämpfer (wie ohne Bildfolgen in diesem Bild; nur so stimmt auch die Glättung der Gelenke in arena.js, die
// nur für den echten Kämpfer läuft), das Bild aus der Folge wird trotzdem gezeigt.
function check(a,f,s,face,paint,key,i){const c=a,B=boxOf(a,s);const W=B.W,H=B.H;
 const A=new OffscreenCanvas(W,H),qa=A.getContext('2d');qa.imageSmoothingEnabled=false;qa.setTransform(s,0,0,s,B.AX-s*a.x,B.AY-s*a.y);paint(qa,c);
 const Bc=new OffscreenCanvas(W,H),qb=Bc.getContext('2d');qb.imageSmoothingEnabled=false;
 if(f.face===face)qb.drawImage(f.bmp,B.AX-f.ax,B.AY-f.ay);else{qb.translate(B.AX,0);qb.scale(-1,1);qb.drawImage(f.bmp,-f.ax,B.AY-f.ay);qb.setTransform(1,0,0,1,0,0);}
 const da=qa.getImageData(0,0,W,H).data,db=qb.getImageData(0,0,W,H).data;let n=0,cov=0;
 for(let k=3;k<da.length;k+=4){const x=da[k]>40,y=db[k]>40;if(x||y)cov++;if(x!==y||x&&Math.abs(da[k-3]-db[k-3])+Math.abs(da[k-2]-db[k-2])+Math.abs(da[k-1]-db[k-1])>60)n++;}
 const r=cov?n/cov:0;let td=0;if(f.tip&&a.weaponTipX!==undefined){const mir=f.face!==face;td=Math.hypot(a.weaponTipX-a.x-(mir?-f.tip[0]:f.tip[0]),a.weaponTipY-a.y-f.tip[1]);}V.tip.push(td);V.n++;V.sum+=r;V.max=Math.max(V.max,r);V.hist[r<.05?0:r<.1?1:r<.2?2:r<.35?3:4]++;
 if(V.worst.length<8||r>V.worst[V.worst.length-1].r){const D=new OffscreenCanvas(W*2+4,H),qd=D.getContext('2d');qd.drawImage(Bc,0,0);qd.drawImage(A,W+4,0);
  V.worst.push({r,td,key,i,face:f.face===face?'gleich':'gespiegelt',lv:key.split('|')[1],D});V.worst.sort((x,y)=>y.r-x.r);if(V.worst.length>8)V.worst.length=8;}}

// ---------------------------------------------------------------- Vorbereiten (Lücken der eigenen Stufe, nur mit Luft)
// Vorlage = Zustand beim ersten Bild der Folge; gezeichnet wird eine flache Kopie (wie warmFigure in arena.js).
function tplOf(a,C){return {technique:a.technique,swingKind:a.swingKind,attackVariant:a.attackVariant,_ksDir:a._ksDir,windMax:a.windMax||.3,swingMax:a.swingMax||.3,state:a.state,a:a.a,C:{...C},n:a._ks.n};}
function copyFor(a,T,i){const c={...a};for(const k in a){const v=a[k];if(k.charCodeAt(0)===95&&v&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype)c[k]={...v};}
 delete c._sm;c.weaponTipX=undefined;c.weaponTipY=undefined;c.contactPoint=null;
 Object.assign(c,{technique:T.technique,swingKind:T.swingKind,attackVariant:T.attackVariant,_ksDir:T._ksDir,windMax:T.windMax,swingMax:T.swingMax,state:T.state,a:T.a,moveSpeed:0,hit:0,hitFlash:0,blockFlash:0});
 if(i<P.NW){c.wind=T.windMax*(1-(i+.5)/P.NW);c.swing=0;}else{c.wind=0;c.swing=T.swingMax*(1-(i-P.NW+.5)/P.NS);}
 c._ks={prev:i<P.NW?'w':'s',n:T.n,cur:{...T.C}};return c;}
function prep(paint){if(!P.prepMs)return;const lc=M.liveCache?.stats?.().liveCost;if(lc==null||lc>P.prepIfCost||frameNew>=P.newPerFrame)return;
 const b=S.battle,t0=pn(),end=t0+P.prepMs;
 for(const seq of lru.keys()){if(pn()>end||frameNew>=P.newPerFrame)break;if(!seq.tpl)continue;const e=actors.get(seq.actor);const a=b.actors.find(x=>x.id===seq.actor);if(!a||!e||blocked(a))continue;
  if(sigOf(a)!==e.sig)continue;
  for(let i=0;i<P.NW+P.NS&&pn()<end&&frameNew<P.newPerFrame;i++){if(seq.frames[i])continue;
   if(i>=P.NW){const mp=strikePhase((i-P.NW+.5)/P.NS);if(mp>=P.aimLo)continue;}// ab dem Zielen nur echt gezeichnete Bilder
   const c=copyFor(a,seq.tpl,i);let f=null;try{f=capture(a,c,e.s,Math.cos(c.a||0)>=0?1:-1,paint);}catch(err){F.lastError=err;}
   if(!f)return;seq.frames[i]=f;frameNew++;st.prepared++;}}
 st.tPrep+=pn()-t0;}

// ---------------------------------------------------------------- Merker: Schlag hat getroffen, Block-Plan, Kontakt (Waffe endet am Gegner)
const extSrc={};const markExt=(src,span,...xs)=>{const x0=xs[0];if(x0){const k=src+(x0.wind>0?'-w':x0.swing>0?'-s':'-0');extSrc[k]=(extSrc[k]||0)+1;}x0&&(x0._sfSrc=src);const t=(S.battle?.time??0)+span;for(const x of xs)if(x&&typeof x==='object'&&!(x._sfExt>t))x._sfExt=t;};
function hook(){const R=M.combatResponses;
 if(R?.impact&&!R.impact._sf){const o=R.impact;R.impact=function(a,b,...r){const v=o.call(this,a,b,...r);try{if(a&&a._sfT)a._sfHit=a._sfT.n;markExt('treffer',P.ext,b);}catch(e){}return v;};R.impact._sf=1;}
 const BC=M.blockContact;if(BC?.plan&&!BC.plan._sf){const o=BC.plan;BC.plan=function(a,b,...r){const v=o.call(this,a,b,...r);try{const ef=r[0];if(ef&&ef.blockRoll!=null&&ef.blockRoll<(M.blockChanceNow?.(a,b,ef.w)||0))markExt('block',(a.windMax||.3)+(a.swingMax||.3)+P.ext,a,b);}catch(e){}return v;};BC.plan._sf=1;}
 for(const [nm,mod] of [['blockPose',M.blockContact],['hitPose',M.hitContact],['reachPose',M.reachAI]]){if(mod?.pose&&!mod.pose._sf){const o=mod.pose;mod.pose=function(a,...r){const v=o.call(this,a,...r);if(v)markExt(nm,.12,a);return v;};mod.pose._sf=1;}}}
hook();

// ---------------------------------------------------------------- Könnensstufen-Editor: eigenes kleines Feld (nur wenn die Seite es hat)
function panel(){if(typeof document==='undefined')return;const live=document.getElementById('live');if(!live||document.getElementById('sfPanel'))return;
 const box=document.createElement('div');box.className='panel';box.id='sfPanel';
 box.innerHTML='<h3>Fertige Bildfolgen (KS13)</h3><label>Bildfolgen benutzen <input type="checkbox" id="sfOn"></label><label>aus Bildfolgen markieren <input type="checkbox" id="sfMark"></label><div class="live" id="sfLive"></div><div class="note">Grün = Bild aus der Folge, blau = gespiegelt. Schläge mit Stufen (Hieb, Stich, Überkopf, Wirbel); um den Treffer, nach Treffern und Blocks, beim Gehen, mit Wunden zeichnet der bisherige Zeichner.</div>';
 const host=live.closest('.panel');host.parentNode.insertBefore(box,host.nextSibling);
 const on=document.getElementById('sfOn'),mk=document.getElementById('sfMark');on.checked=F.on;mk.checked=F.mark;
 on.onchange=()=>{F.on=on.checked;reset();F.resetStats();};mk.onchange=()=>{F.mark=mk.checked;};
 setInterval(()=>{const x=F.stats();document.getElementById('sfLive').textContent=F.on?`${x.frames} Bilder in ${x.seqs} Folgen (${x.actors} Kämpfer) · ${x.mb} von ${x.limitMb} MB · aus Folgen ${x.copies}, neu ${x.paints}, vorbereitet ${x.prepared} · Anteil ${Math.round(x.hitRate*100)} %`:'aus (bisheriger Zeichner)';},500);}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',panel);else panel();}

const F=M.skillFrames={P,on:false,mark:false,draw,reset,hook,strikePhase,
 stats:()=>({on:F.on,actors:actors.size,seqs:lru.size,frames:[...lru.keys()].reduce((n,q)=>n+q.frames.filter(Boolean).length,0),pixels,mb:+(pixels*4/1048576).toFixed(1),peakMb:+(peak*4/1048576).toFixed(1),limitMb:P.limitMB,
  copies:st.copies,paints:st.paints,prepared:st.prepared,direct:st.direct,mirrored:st.mirrored,evicted:st.evicted,skipsNew:st.skipsNew,
  hitRate:st.copies+st.paints?+(st.copies/(st.copies+st.paints)).toFixed(3):0,msCopy:+st.tCopy.toFixed(1),msPaint:+st.tPaint.toFixed(1),msPrep:+st.tPrep.toFixed(1),why:{...st.why},ext:{...extSrc}}),
 verify:false,verifyStats:()=>({tipMean:V.tip.length?+(V.tip.reduce((x,y)=>x+y,0)/V.tip.length).toFixed(2):0,tip95:V.tip.length?+[...V.tip].sort((x,y)=>x-y)[Math.floor(V.tip.length*.95)].toFixed(2):0,tipMax:V.tip.length?+Math.max(...V.tip).toFixed(2):0,n:V.n,mean:V.n?+(V.sum/V.n).toFixed(4):0,max:+V.max.toFixed(4),hist:[...V.hist],worst:V.worst.map(w=>({r:+w.r.toFixed(3),td:+(w.td||0).toFixed(1),key:w.key,i:w.i,face:w.face}))}),
 verifyImages:async()=>{const out=[];for(const w of V.worst){const b=await w.D.convertToBlob();out.push({r:w.r,key:w.key,i:w.i,face:w.face,url:await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b);})});}return out;},
 verifyReset(){V.n=V.sum=V.max=0;V.worst=[];V.tip=[];V.hist=[0,0,0,0,0];},
 resetStats(){for(const k of ['copies','paints','direct','prepared','evicted','skipsNew','mirrored','tCopy','tPaint','tPrep'])st[k]=0;st.why={};peak=pixels;},
 // nur für Tests: Folgen eines Kämpfers
 seqsOf:id=>{const e=actors.get(id);return e?[...e.seqs.values()].map(q=>({key:q.key,lv:q.lv,frames:q.frames.map(f=>f?{w:f.w,h:f.h,face:f.face}:null)})):[];},
 frameOf:(id,key,i)=>actors.get(id)?.seqs.get(key)?.frames[i]||null};
})();
