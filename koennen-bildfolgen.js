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
// Nur Grafik, kein Kampfzufall, keine Spielstand-Daten. Im Spiel NICHT geladen (KS15: bleibt aus, kein Gewinn, Befund KS13c). Haken: eine Zeile
// „KS13“ in arena.js (drawBattleActor); ohne diese Datei oder mit on=false wirkungslos.
// Schnittstelle: M.skillFrames.on, .P (Stellgrößen), .stats(), .reset(), .mark (Bildfolgen-Figuren markieren, nur Prüfung).
//
// KS13b (14.12.2026): RUHIGE HALTUNGEN ALS SCHLEIFEN. Stehen (kampfbereit), Gehen, Kampfschritt, Seitschritt, Rückwärts (KS12,
// koennen/kampfschritt.js) je Gladiator als kurze Bildfolge seiner Stufe, die immer wieder abgespielt wird. Voraussetzung (geprüft,
// tools/ks13b-gleich.cjs): dieselbe Haltung sieht nur dann zweimal gleich aus, wenn keine Uhr mitspielt; darum schaltet diese Datei
// in kampfschritt.js die Schleifenuhr ein (KS.step.P.loop): im Gehen bestimmt die Schritt-Phase (aus dem gelaufenen Weg) das Bild,
// eine Schleife = zwei Doppelschritte (P.NC Bilder je Doppelschritt); im Stehen eine Schleife von ganzen Atemzügen (rund 3 s,
// P.standFps Bilder je s). Füße rutschen nicht: im Gehen wird ein Bild an der Stelle gezeigt, an der der Körper in der Mitte seines
// Bildes stand (Weg je Phase wird je Kämpfer gemessen), so bleibt der stehende Fuß genau am Boden; der Körper rückt dafür in kleinen
// Schritten (Doppelschritt / P.NC) vor. Bilder werden aus einer flachen Kopie in der Mitte ihres Platzes gezeichnet (wie warmFigure).
// Schlüssel: Gangart, Stufe, Ausführung, Zustand, Vorder-/Rückansicht, Erschöpfung (Viertel), Tempo (6-%-Stufen), dazu das Aussehen
// (sigOf). Bisheriger Zeichner bleibt bei: Übergängen (Einblenden, Stufenwechsel, Gelenk-Glättung), gemischten Gangarten, Laufen,
// Nachtrippeln, allem aus blocked() außer Gehen (Wunden erst KS14). Gilt auch über 60 Kämpfer (dort zeichnet arena.js sonst alles
// direkt). Ersetzt für diese Figuren den Figuren-Zwischenspeicher (15–60 Hz) von arena.js. Grundeinstellung: Schleifen an, Schläge aus.
//
// KS14 (15.12.2026): WUNDEN, BLUT, HUMPELN. Verletzte bleiben in den Schleifen (bisher immer direkt). Das Schleifenbild ist die Figur
// OHNE Male (Grundbild, arena.js figureSurface mit a._sfNoMarks); Schnitte, Stiche, Prellungen, Brüche, Blutspuren, Blutstropfen,
// Verbände, Narben und Pfeile liegen als WUNDEN-EBENE darüber: je Schleifenplatz ein kleines Bild aus genau den Bildpunkten, die der
// bisherige Zeichner mit Malen anders zeichnet als ohne. Darum liegt jede Wunde genau so drunter und drüber wie bisher (auf dem Rumpf,
// unter Schild, zugewandtem Arm, Waffe und Faust; wo etwas davor liegt, fehlt sie in der Ebene). Neue Wunde: nur die Ebene wird neu
// gemacht, die Grundbilder bleiben. Humpeln, Wundgriff (Hand auf der Wunde), Brüche an Armen/Beinen, innere Verletzung verändern die
// Haltung selbst: sie stehen im Schlüssel des Grundbilds (eigene Schleifen, keine Ebene). Bisheriger Zeichner bleibt bei Blutverlust
// unter 45 (Schwanken nach der Uhr) und wenn die Neuanlagen je Bild voll sind. Schalter P.wounds (aus = wie KS13c: Verletzte direkt).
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
 perStrike:1,          // Bilder nur innerhalb desselben Schlags wiederverwenden (Befund KS13: derselbe Schlag sieht von Mal zu Mal anders aus)
 strikes:0,            // Schlag-Bildfolgen (KS13); aus (Befund KS13: kein Gewinn)
 // KS13b Schleifen
 loops:1,              // ruhige Haltungen als Schleifen
 NC:16,                // Bilder je Doppelschritt (eine Schleife im Gehen = 2 Doppelschritte)
 standFps:12,          // Bilder je Sekunde im Stehen
 vStep:.06,            // Tempo-Stufen für den Schlüssel (6 %)
 pure:.98,             // Gangart muss so rein sein (sonst gemischt: bisheriger Zeichner)
 loopNew:PHONE?3:6,    // Neuanlagen von Schleifenbildern je Bild (alle Kämpfer zusammen)
 // KS13c Laufen, Sprinten, gemischte Gangarten
 runs:1,               // Laufen/Sprinten und gemischte Gangarten als Schleifen (aus: wie KS13b, nur reine Gangarten ohne Laufen)
 wq:8,                 // Gangart-Anteile in Stufen von 1/8 (gemischte Gangarten)
 rq:8,                 // Kampfnähe (gaitC, Armhaltung im Gehen) in Achteln; Anlauf (gaitRush) nur ganz (0 oder 1), dazwischen direkt
 hy:.8,                // Rückhalt: Stufe wechselt erst bei 0,8 Stufen Abstand (statt 0,5), gegen Flackern am Rand
 hold:.15,             // eine Stufe (Mischung, Tempo, Anlauf) muss so lange (s Kampfzeit) halten, sonst bisheriger Zeichner (lohnt nicht)
 // KS14 Wunden, Blut, Humpeln
 wounds:1,             // Verletzte in Schleifen: Grundbild ohne Male + Wunden-Ebene (aus: Verletzte direkt, wie KS13c)
 ovPad:26              // Rand (Figurenmaß) um das Grundbild, in dem die Wunden-Ebene gesucht wird (Pfeile bis 19, Tropfen bis 15 unter der Wunde)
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
function freeSeq(seq){for(const f of seq.frames)if(f){pixels-=f.w*f.h;f.bmp.close?.();}seq.frames.length=0;freeOv(seq);lru.delete(seq);}
function freeOv(seq){const O=seq.ov;if(!O)return;for(const f of O.frames)if(f&&f.bmp){pixels-=f.w*f.h;f.bmp.close?.();}seq.ov=null;}
function freeActor(e){for(const q of e.seqs.values())freeSeq(q);e.seqs.clear();}
function reset(){for(const e of actors.values())freeActor(e);actors.clear();lru.clear();pixels=0;}
const limitPx=()=>P.limitMB*1048576/4;
function room(n){while(pixels+n>limitPx()&&lru.size){const seq=lru.keys().next().value;freeSeq(seq);seq.dead=true;st.evicted++;}return pixels+n<=limitPx();}

// Aussehen, das ein Bild ungültig macht (wie die Zwischenspeicher in arena.js, dazu Erscheinung und Figurenart)
function sigOf(a){const g=a.g,w=M.weapon(a),it=w?.item,ap=g.appearance||{};let s=a.team+'|'+(g.height||180)+'|'+(g.weight||0)+'|'+(g.statureWide||1)+'|'+(w?.id||'')+(it?':'+(it.id||it.def)+':'+(it.q||0)+':'+Math.round((it.blood||0)*4):'')+'|'+(M.usableShield?.(a)?.id||'')+'|'+(a.unarmored?'u':'')+M.armorItems(g).map(i=>(i.id||i.def)+(i.q||0)).join(',')+(M.beltArt?.sig?.(g)||'')+'|'+(ap.skin||'')+(ap.hair||'')+(ap.style??'')+(ap.cloth||'')+'|'+(g.champion?1:0)+(a.leader?1:0)+'|'+((g.fatigue||0)>=50?1:0);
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
function capture(a,c,s,face,paint,tight){const B=boxOf(c,s);
 if(!scratch)scratch=new OffscreenCanvas(B.W,B.H);if(scratch.width<B.W||scratch.height<B.H){scratch.width=Math.max(scratch.width,B.W);scratch.height=Math.max(scratch.height,B.H);}
 const q=scratch.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,scratch.width,scratch.height);q.imageSmoothingEnabled=false;
 q.setTransform(s,0,0,s,B.AX-s*c.x,B.AY-s*c.y);
 paint(q,c);
 const tip=c.weaponTipX!==undefined&&c.weaponTipY!==undefined&&Number.isFinite(c.weaponTipX)?[c.weaponTipX-c.x,c.weaponTipY-c.y]:null;
 const C=cropOf(c,s,B,tip?.[0],tip?.[1]);if(tight)shrink(q,C);if(!room(C.w*C.h))return null;
 if(!crop)crop=new OffscreenCanvas(C.w,C.h);else{crop.width=C.w;crop.height=C.h;}
 const r=crop.getContext('2d');r.imageSmoothingEnabled=false;r.clearRect(0,0,C.w,C.h);r.drawImage(scratch,C.X0,C.Y0,C.w,C.h,0,0,C.w,C.h);
 const bmp=crop.transferToImageBitmap();pixels+=C.w*C.h;peak=Math.max(peak,pixels);
 // Füße (Prüfung Fußrutschen): wo der Zeichner sie in diesem Bild hingesetzt hat, relativ zum Körper
 let feet=null;if(tight&&M.gait?.anchor){const l=M.gait.anchor(c,'lf'),r=M.gait.anchor(c,'rf');if(l&&r)feet={l:[l.x-c.x,l.y-c.y],r:[r.x-c.x,r.y-c.y]};}
 return {bmp,w:C.w,h:C.h,ax:B.AX-C.X0,ay:B.AY-C.Y0,s,face,tip,contact:c.contactPoint,reach:c.reach,belt:c.belt,feet};}

// enger Zuschnitt auf die gezeichneten Bildpunkte (Schleifenbilder bleiben lange liegen)
function shrink(q,C){if(C.w<2||C.h<2)return;const d=q.getImageData(C.X0,C.Y0,C.w,C.h).data,W=C.w;let x0=W,x1=-1,y0=C.h,y1=-1;
 for(let y=0;y<C.h;y++){let r=y*W*4+3;for(let x=0;x<W;x++,r+=4)if(d[r]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y;}}
 if(x1<0){C.w=C.h=1;return;}C.X0+=x0;C.Y0+=y0;C.w=x1-x0+1;C.h=y1-y0+1;}

// ---------------------------------------------------------------- Zeichnen (aus drawBattleActor, Zeile KS13 in arena.js)
function draw(a,ctx,time,paint){
 F.paint=paint;const KS=M.skillMoves,b=S.battle;a._sfNow=time;if(KS?.step)KS.step.P.loop=F.on&&P.loops&&KS.active?1:0;
 if(!F.on||!KS?.active||!b||!OC||typeof document==='undefined')return false;
 LS.calls++;// KS13c: alle Figurenbilder im Kampf (Anteil aus Schleifen)
 if(b!==battle){reset();battle=b;}
 if(frameT!==time){frameT=time;frameNew=0;loopNew=0;prepDone=false;const now=pn();const g=(now-frameWall)/1000;if(g>0&&g<.5)frameGap+=(g-frameGap)*.2;frameWall=now;}
 track(a);
 const kind=KS.kindOf(a);
 // eigener Schlagzähler (wie track in koennen-stufen.js); zwischen zwei Schlägen auch den Merker von KS.pose zurücksetzen
 // (sonst bliebe ein Schlag ohne Ausholen unerkannt, wenn ruhige Bilder nur kopiert werden)
 const T=a._sfT||(a._sfT={prev:'',n:0});
 if(!(a.wind>0)&&!(a.swing>0)){T.prev='';if(a._ks)a._ks.prev='';return P.loops?loopDraw(a,ctx,time,paint):false;}
 const ph=a.wind>0?'w':'s',fresh=ph==='w'&&T.prev!=='w'||ph==='s'&&T.prev==='';if(fresh)T.n++;T.prev=ph;
 if(!P.strikes||!KINDS.has(kind))return false;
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

// ---------------------------------------------------------------- KS13b Schleifen der ruhigen Haltungen
let loopNew=0;
const LS={calls:0,copies:0,paints:0,near:0,direct:0,tCopy:0,tPaint:0,ovPaints:0,ovCopies:0,tOv:0,why:{}};const lwhy=k=>{LS.why[k]=(LS.why[k]||0)+1;return false;};
// Weg je Schritt-Phase messen (im Spiel 0,16 je Einheit, mit gangarten.js je Gangart anders): dφ/dWeg und Richtung, geglättet
function track(a){const m=a._sfMv||(a._sfMv={x:a.x,y:a.y,p:a.phase||0,r:0,ux:0,uy:0});const dx=a.x-m.x,dy=a.y-m.y,d=Math.hypot(dx,dy),dp=(a.phase||0)-m.p;
 if(d>.02&&dp>1e-4&&dp<2){const r=dp/d;m.r=m.r?m.r+(r-m.r)*.3:r;m.ux=dx/d;m.uy=dy/d;}else if(d>8||dp<0||dp>=2)m.r=0;m.x=a.x;m.y=a.y;m.p=a.phase||0;}
// ruhig genug? (wie blocked(), Gehen erlaubt)
function calm(a){const g=a.g;if(g.dead||a.down||a.fallTimer>0||a.kneeTimer>0)return 'liegt';if(a.hit>0||a.hitFlash>0||a.blockFlash>0)return 'getroffen';
 if(a.rex||a.lion||a.hahn||a.dog||a.bodyView||a.lift||a.lieWarp||a.splitPiece||g.bisected||a.grabbedBy||a.rearFinish||a.pierceContact||a.draggedBy)return 'sonder';
 if(M.fallFx?.busy?.(a))return 'sturz';
 if(P.wounds){/* KS14: Verletzte bleiben in Schleifen; Blutverlust unter 45 lässt arena.js nach der Uhr schwanken */if(!g.dead&&(g.blood??100)<45)return 'blutleer';}
 else if((M.woundCare?.(a)?.count||0)>0||M.legImpairment?.(g,'l')||M.legImpairment?.(g,'r')||a.dressings&&Object.keys(a.dressings).length)return 'wunde';
 if(a.stagger>0||a.daze>.05)return 'taumelt';return '';}
// KS14: was an Verletzungen die HALTUNG ändert (Schlüssel des Grundbilds): Wundgriff, Humpeln, Beinkraft, Brüche an Armen und Beinen,
// innere Verletzung am Bauch, verkohlt, Kehle durchtrennt (arena.js drawGladiatorBody, gangarten.js)
const LEGS=['lt','lsh','lf','rt','rsh','rf'],FRAC=['lt','lsh','rt','rsh','lua','lfa','ls','rua','rfa','rs'];
function poseSig(a){const g=a.g,b=g.body,c=M.woundCare?.(a)||{};let s=(c.count>0?1:0)+''+(c.critical?1:0)+(c.holding?(c.hand||'')+(c.part||''):'')+'|'+(M.legImpairment?.(g,'l')||0)+','+(M.legImpairment?.(g,'r')||0)+'|'+(M.limb?M.limb(g,['lt','lsh','lf'])+','+M.limb(g,['rt','rsh','rf']):'')+'|';
 for(const id of FRAC)if(b[id]?.fracture)s+=id;if(b.belly?.internal)s+='i';if(a.charred)s+='c';if(a.throatCut)s+='t';if((a.flayed||g.flayed)&&M.krRoh?.(a))s+='g';/* KR4 */return s;}
// KS14: Kennung der Male (Wunden-Ebene), genau aus den Werten, mit denen arena.js figureSurface (und die einfache Figur) sie zeichnet
function markSig(a){const g=a.g,HC=M.hitContact,scars=g.scars,emb=a.embedded;let s='';
 for(const id in g.body){const p=g.body[id];if(p.missing)continue;const bl=p.bleed||0,dr=a.dressings?.[id],st=a.bloodMarks?.[id],wd=p.hp<90&&p.wounds?.length,hc=HC?.markSig?HC.markSig(a,id):'',sc=scars?.length&&scars.some(x=>x.part===id),ar=emb?.length&&emb.some(v=>v.part===id),r=p.hp/(p.max||100),lv=bl>0?(r<.5?3:2):r<.6?2:r<.85?1:0;
  if(!dr&&!st&&!wd&&!p.fracture&&!bl&&!p.internal&&!sc&&!ar&&!hc&&!lv)continue;
  s+=id+':'+(dr?1:0)+'.'+(st||0)+'.'+(wd?String(p.wounds[0]?.type||p.injury||'')+(p.hp<40?'!':''):'')+'.'+(p.fracture?(p.fracture.crushed?'c':'')+(p.fracture.severe?'s':'')+(p.hp<35?'l':'')+'f':'')+'.'+(bl>0?Math.min(6,2+Math.ceil(bl*.3))+'d'+(p.deepStabs||0):'')+'.'+(p.internal?'i':'')+'.'+(sc?'n':'')+'.'+hc+'.'+lv;
  if(ar)for(const v of emb)if(v.part===id)s+='>'+(v.offset||0)+'/'+(v.angle||0);s+=';';}
 if(s){const c=M.woundCare?.(a);if(c?.holding)s+='h'+c.part;/* gehaltene Wunde blutet langsamer (Tropfen) */}return s;}
// Gelenk-Glättung von arena.js (a._sm) holt gerade einen Sprung auf: dann bisheriger Zeichner
function smoothing(a){const S2=a._sm;if(!S2||!S2.c)return false;const now=S2.now;for(const k in S2.c){const c=S2.c[k];if((c.o||c.ox||c.oy)&&(now-c.t0)/.034<=7)return true;}return false;}
const wrapD=(x,p)=>((x%p)+p*1.5)%p-p/2;
function loopDraw(a,ctx,time,paint){const KS=M.skillMoves,SP=KS.step,b=S.battle;if(!SP)return false;
 // billige Prüfungen zuerst (die meisten Kämpfer schlagen, laufen, blocken: dann sofort der bisherige Weg)
 if(!SP.P.loop||!P.runs&&a.moveSpeed>1.5&&a.gaitW&&!a.gaitOff&&((a.gaitW.jog||0)+(a.gaitW.sprint||0))>.02)return lwhy('läuft');
 const w=M.weapon(a);if(!w)return lwhy('ohne Waffe');
 const St=SP.sState(a,w);if(!St)return lwhy('andere Bewegung');
 // KS13c: reines Laufen/Sprinten (Stufe ohne Gangarten mit Könnensstufen): Einblenden und Stufenwechsel von kampfschritt.js wirken dort nur auf
 // die Schleifenuhr (alle Anteile null), das Bild zeigt sie fertig eingeblendet (Abweichung höchstens ein Atemzug-Bruchteil)
 const pureRun=P.runs&&St.mv&&St.run>=.999;
 if(!pureRun&&(St.k<.999||St.Cp&&St.u<1))return lwhy('Übergang');
 if(!P.runs&&(St.run>.02||St.mv&&St.best<P.pure))return lwhy('gemischt');
 if(b.cinematic||b.verdictCamera||ctx.globalAlpha!==1)return lwhy('kamera');
 const m=ctx.getTransform?.(),s=m?.a;if(!m||m.b||m.c||!(s>0)||Math.abs(m.d-s)>1e-9)return lwhy('kamera');
 const x=calm(a);if(x)return lwhy(x);if(b.leaders?.includes(a.id))return lwhy('Anführer');
 if(smoothing(a))return lwhy('Glättung');
 const L=St.L;if(!L)return false;SP.look(St,a,w);if(L.shuf)return lwhy('Nachtrippeln');
 const C=St.C,f=SP.fatOf(a),fq=Math.round(f*4),v=St.mv?(a.gaitSpeed??a.moveSpeed??0):0;let vb=St.mv?Math.round(Math.log(Math.max(1,v))/Math.log(1+P.vStep)):0;
 // KS13c: Stufen mit Rückhalt (Hysterese): eine Stufe wechselt erst, wenn der echte Wert P.hy Stufen weit weg ist (am Rand flackerte sie sonst je Bild)
 if(St.mv&&P.runs){const Q=a._sfQ||(a._sfQ={});vb=Q.vb=hy(Q.vb,Math.log(Math.max(1,v))/Math.log(1+P.vStep),1);}
 // KS13c: Gangart-Mischung, Anlauf und Kampfnähe in Stufen; die Stufe muss kurz halten (sonst entstehen Bilder, die nie wiederkommen)
 // Anlauf auf den Gegner (Waffe geht hoch, gaitRush) dauert nur Bruchteile einer Sekunde: dazwischen bisheriger Zeichner (Viertelstufen sprangen sichtbar)
 if(St.mv&&P.runs){const ru=a.state==='charge'||a.gaitRush?cl(a.gaitRush||0,0,1):0;if(ru>.04&&ru<.96)return lwhy('Anlauf');}
 const G=St.mv&&P.runs?stageOf(a,a._sfQ):null,gk=(G?G.key:'-')+'|'+vb+'|'+(M.expression?.(a)||''),T=a._sfStage||(a._sfStage={k:'',t:0}),now=time;
 if(T.k!==gk){T.k=gk;T.t=now;}if(now-T.t<P.hold)return lwhy('Stufenwechsel');
 const N=L.mv?2*P.NC:Math.max(8,Math.round(L.Tl*P.standFps)),i=Math.min(N-1,Math.floor(L.th/(Math.PI*2)*N));
 const t0=pn();let e=actors.get(a.id);const sg=sigOf(a);
 if(!e){e={sig:sg,s,seqs:new Map()};actors.set(a.id,e);}else if(e.sig!==sg||Math.abs(s/e.s-1)>P.rescale){freeActor(e);e.sig=sg;e.s=s;}
 const back=Math.sin(a.a||0)<-.42,face=Math.cos(a.a||0)>=0?1:-1;
 const key='L|'+(G?'':L.mode)+'|'+C.lv+'|'+C.sub+'|'+a.state+'|'+(back?'b':'f')+'|'+fq+'.'+L.sq+'|'+gk+(G?'':'|'+(a.gaitForward??'')+'|'+(a.gaitDepth??''))+(P.wounds?'|'+poseSig(a):'');
 let seq=e.seqs.get(key);if(!seq||seq.dead){seq={key,lv:C.lv,frames:[],n:0,actor:a.id,loop:true,N};e.seqs.set(key,seq);}
 lru.delete(seq);lru.set(seq,1);
 // Mitte des Platzes: Winkel in der Schleife, daraus Phase bzw. Uhr der Kopie
 let thi=(i+.5)/N*Math.PI*2,dth=wrapD(L.th-thi,Math.PI*2);
 let f0=seq.frames[i];
 if(!f0&&loopNew>=P.loopNew){// Neuanlagen voll: nächstes vorhandenes Bild (höchstens 2 Plätze daneben), sonst direkt mit der Schleifenuhr
  for(const d of [1,-1,2,-2]){const j=(i+d+N)%N;if(seq.frames[j]){f0=seq.frames[j];LS.near++;i=j;thi=(j+.5)/N*Math.PI*2;dth=wrapD(L.th-thi,Math.PI*2);break;}}
  if(!f0){const tau=(L.th/(Math.PI*2))*L.Tl,n0=a._sfNow;a._sfTime=tau;a._sfNow=tau;try{paint(ctx,a);}finally{a._sfTime=undefined;a._sfNow=n0;}LS.direct++;lwhy('Neuanlagen voll');return true;}}
 if(!f0){
  const c=loopCopy(a,St,L,dth,v,vb,G);let fr=null;try{fr=capture(a,c,s,face,paint,true);}catch(err){F.lastError=err;}
  if(!fr)return lwhy('Speicher voll');seq.frames[i]=fr;loopNew++;LS.paints++;LS.tPaint+=pn()-t0;f0=fr;}
 else LS.copies++;
 // KS14 Wunden-Ebene: je Platz ein kleines Bild der Male (nur die Bildpunkte, die der Zeichner mit Malen anders zeichnet); neue Wunde = neue Ebene
 let ov=null;if(P.wounds){const ms=markSig(a);if(ms){if(seq.ov&&seq.ov.ms!==ms)freeOv(seq);const O=seq.ov||(seq.ov={ms,frames:[]});ov=O.frames[i];
  if(!ov){if(loopNew>=P.loopNew){const tau=(L.th/(Math.PI*2))*L.Tl,n0=a._sfNow;a._sfTime=tau;a._sfNow=tau;try{paint(ctx,a);}finally{a._sfTime=undefined;a._sfNow=n0;}LS.direct++;lwhy('Ebene: Neuanlagen voll');return true;}
   const t1=pn();try{ov=overlay(a,St,L,dth,v,vb,G,f0,s,paint);}catch(err){F.lastError=err;ov=null;}if(!ov)return lwhy('Speicher voll');O.frames[i]=ov;loopNew++;LS.ovPaints++;LS.tOv+=pn()-t1;}
  else LS.ovCopies++;if(ov.empty)ov=null;}}
 // Lage: im Gehen dort, wo der Körper in der Mitte des Bildes stand (stehender Fuß bleibt am Boden)
 let ox=0,oy=0;const mv=a._sfMv;if(L.mv&&mv?.r>0){const dph=dth*2,dd=dph/mv.r;if(Math.abs(dd)<12){ox=-mv.ux*dd;oy=-mv.uy*dd;}}
 const mir=f0.face!==face;if(f0.tip){a.weaponTipX=a.x+ox+(mir?-f0.tip[0]:f0.tip[0]);a.weaponTipY=a.y+oy+f0.tip[1];}a.reach=f0.reach;a.belt=f0.belt;a.contactPoint=null;
 if(F.verify){curOv=ov;try{checkLoop(a,St,L,dth,v,vb,f0,s,face,paint,key,i,ox,oy,G);}finally{curOv=null;}}
 putAt(ctx,f0,s,face,a.x+ox,a.y+oy);if(ov)putAt(ctx,ov,s,face,a.x+ox,a.y+oy,true);LS.tCopy+=pn()-t0;a._sfLoopAt={x:a.x+ox,y:a.y+oy,key,i,feet:f0.feet&&{l:[a.x+ox+(mir?-f0.feet.l[0]:f0.feet.l[0]),a.y+oy+f0.feet.l[1]],r:[a.x+ox+(mir?-f0.feet.r[0]:f0.feet.r[0]),a.y+oy+f0.feet.r[1]]}};return true;}
// flache Kopie in der Mitte des Platzes (Tempo der Tempo-Stufe, ohne Glättung, ohne Nachtrippeln)
// KS13c: Gangart-Mischung in Stufen (Anteile auf 1/P.wq, Summe genau 1), Anlauf und Kampfnähe in Vierteln
const GM=['stand','walk','guard','jog','sprint','side','back'];
const hy=(prev,x,step)=>prev!=null&&Math.abs(x-prev)<=step*P.hy?prev:Math.round(x/step)*step;
function stageOf(a,H){const W=a.state==='charge'?{sprint:1}:a.gaitW;/* Ansturm: wie Sprinten gezeichnet (gangarten.js) */if(!W||a.gaitOff)return {key:'r',W:null};H=H||{};const n=P.wq;let s=0;for(const m of GM)s+=Math.max(0,W[m]||0);s=s||1;
 const raw=GM.map(m=>Math.max(0,W[m]||0)/s*n);let q;
 if(H.q&&raw.every((x,i)=>Math.abs(x-H.q[i])<=P.hy))q=H.q;
 else{q=raw.map(Math.floor);let rest=n-q.reduce((x,y)=>x+y,0);const ord=raw.map((x,i)=>[x-q[i],i]).sort((x,y)=>y[0]-x[0]||x[1]-y[1]);for(let j=0;rest>0;j++,rest--)q[ord[j][1]]++;H.q=q;}
 const Q={};GM.forEach((m,i)=>Q[m]=q[i]/n);const rq=P.rq,ru=H.ru=Math.round(cl(a.gaitRush||0,0,1)),cq=H.cq=hy(H.cq,cl(a.gaitC??1,0,1),1/rq);
 // Richtung des Laufens zur Blickrichtung (vor/zurück, quer) wie die Anteile in Achteln (im Spiel stetig, KS13b nahm sie ungestuft in den Schlüssel)
 const fw=a.gaitForward==null?null:H.fw=hy(H.fw,cl(a.gaitForward,-1,1),1/n),dp=a.gaitDepth==null?null:H.dp=hy(H.dp,cl(a.gaitDepth,-1,1),1/n);
 return {key:q.join('')+'.'+Math.round(ru*rq)+'.'+Math.round(cq*rq)+'.'+(fw==null?'':Math.round(fw*n))+'.'+(dp==null?'':Math.round(dp*n)),W:Q,rush:ru,C:cq,fw,dp};}
function loopCopy(a,St,L,dth,v,vb,G){const c={...a};for(const k in a){const x=a[k];if(k.charCodeAt(0)===95&&x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype)c[k]={...x};}
 delete c._sm;c.weaponTipX=undefined;c.weaponTipY=undefined;c.contactPoint=null;c._sfLoopFrame=1;c._sfNoMarks=P.wounds?1:0;/* KS14: Grundbild ohne Male */
 // feste Figurenuhr des Bildes (arena.js zeichnet damit Atmen, Blinzeln usw.; Zeile KS13 in arena.js): Stelle in der Schleife
 let Tl=L.Tl;c.animationClock=undefined;
 if(L.mv){c.phase=(a.phase||0)-dth*2;if(v>0){const vq=Math.pow(1+P.vStep,vb),k=vq/v;if(a.gaitSpeed!=null)c.gaitSpeed=a.gaitSpeed*k;c.moveSpeed=(a.moveSpeed||0)*k;if(a.gaitStride!=null)c.gaitStride=a.gaitStride*k;}
  // KS13c: Gangart-Mischung, Anlauf, Kampfnähe der Stufe; Schleifenlänge aus der Mischung der Stufe (nicht aus der echten, die sich laufend ändert)
  if(G?.W){c.gaitW={...G.W};c.gaitRush=G.rush;c.gaitC=G.C;if(G.fw!=null)c.gaitForward=G.fw;if(G.dp!=null)c.gaitDepth=G.dp;const SP=M.skillMoves.step,Lc=SP.loopOf?.(c,{...St,ph:c.phase});if(Lc)Tl=Lc.Tl;}}
 const tau=((L.th-dth)/(Math.PI*2))*Tl;c._sfNow=c._sfTime=tau;/* innerhalb einer Schleife (0 … Tl): arena.js atmet mit der genauen Anstrengung, ein großer Versatz machte kleine Unterschiede zu zufälligen Atemlagen */
 if(c._ksSchritt){c._ksSchritt.key=null;if(G?.W&&(G.W.jog||0)+(G.W.sprint||0)>=.999){c._ksSchritt.busyT=-1e9;c._ksSchritt.prev=null;}}return c;}
function putAt(ctx,f,s,face,x,y,layer){const X=Math.round(x*s)/s,Y=Math.round(y*s)/s;
 if(f.face===face)ctx.drawImage(f.bmp,X-f.ax/s,Y-f.ay/s,f.w/s,f.h/s);
 else{ctx.save();ctx.translate(X,0);ctx.scale(-1,1);ctx.drawImage(f.bmp,-f.ax/s,Y-f.ay/s,f.w/s,f.h/s);ctx.restore();}
 if(F.mark&&!layer){ctx.save();ctx.fillStyle=f.face===face?'#e0c23a':'#d47a2f';ctx.fillRect(X-2/s,Y+4/s,4/s,4/s);ctx.restore();}
 if(F.mark&&layer){ctx.save();ctx.fillStyle='#d42f2f';ctx.fillRect(X+3/s,Y+4/s,4/s,4/s);ctx.restore();}}
// Prüfung: Bild aus der Schleife gegen den bisherigen Zeichner, mit dem jetzigen Zustand des Kämpfers in die Mitte des Platzes gesetzt
function checkLoop(a,St,L,dth,v,vb,f,s,face,paint,key,i,ox,oy,G){const c=loopCopy(a,St,L,dth,v,vb,G);c._sfNoMarks=0;/* KS14: gegen den Zeichner MIT Malen */c.x=a.x+ox;c.y=a.y+oy;check(c,f,s,face,paint,key,i);}
// KS14 Wunden-Ebene eines Platzes: Kopie mit Malen zeichnen (Blickrichtung wie das Grundbild), mit dem Grundbild vergleichen, nur abweichende
// Bildpunkte behalten (so liegt jede Wunde genau so drunter und drüber wie beim bisherigen Zeichner), eng zuschneiden
let scratch2=null,curOv=null;
function overlay(a,St,L,dth,v,vb,G,f0,s,paint){const c=loopCopy(a,St,L,dth,v,vb,G);c._sfNoMarks=0;if((Math.cos(c.a||0)>=0?1:-1)!==f0.face)c.a=Math.PI-(c.a||0);/* gespiegelt wie das Grundbild */
 const B=boxOf(c,s);if(!scratch)scratch=new OffscreenCanvas(B.W,B.H);if(scratch.width<B.W||scratch.height<B.H){scratch.width=Math.max(scratch.width,B.W);scratch.height=Math.max(scratch.height,B.H);}
 const q=scratch.getContext('2d',{willReadFrequently:true});q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,scratch.width,scratch.height);q.imageSmoothingEnabled=false;q.setTransform(s,0,0,s,B.AX-s*c.x,B.AY-s*c.y);paint(q,c);q.setTransform(1,0,0,1,0,0);
 const m=Math.ceil(P.ovPad*s*Math.max(1,(c.g.height||180)/180)),bx=B.AX-f0.ax,by=B.AY-f0.ay,X0=Math.max(0,bx-m),Y0=Math.max(0,by-m),X1=Math.min(B.W,bx+f0.w+m),Y1=Math.min(B.H,by+f0.h+m),W=X1-X0,H=Y1-Y0;if(W<1||H<1)return {empty:true};
 if(!scratch2)scratch2=new OffscreenCanvas(W,H);if(scratch2.width<W||scratch2.height<H){scratch2.width=Math.max(scratch2.width,W);scratch2.height=Math.max(scratch2.height,H);}
 const r=scratch2.getContext('2d',{willReadFrequently:true});r.setTransform(1,0,0,1,0,0);r.clearRect(0,0,W,H);r.imageSmoothingEnabled=false;r.drawImage(f0.bmp,bx-X0,by-Y0);
 const A=q.getImageData(X0,Y0,W,H),d=A.data,e=r.getImageData(0,0,W,H).data;let x0=W,x1=-1,y0=H,y1=-1;
 for(let y=0,k=0;y<H;y++)for(let x=0;x<W;x++,k+=4){if(d[k]===e[k]&&d[k+1]===e[k+1]&&d[k+2]===e[k+2]&&d[k+3]===e[k+3]){d[k+3]=0;continue;}if(!d[k+3]&&!e[k+3])continue;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y;}
 if(x1<0)return {empty:true,w:0,h:0};const w=x1-x0+1,h=y1-y0+1;if(!room(w*h))return null;
 r.clearRect(0,0,scratch2.width,scratch2.height);r.putImageData(A,-x0,-y0,x0,y0,w,h);if(!crop)crop=new OffscreenCanvas(w,h);else{crop.width=w;crop.height=h;}
 const cc=crop.getContext('2d');cc.clearRect(0,0,w,h);cc.drawImage(scratch2,0,0,w,h,0,0,w,h);const bmp=crop.transferToImageBitmap();pixels+=w*h;peak=Math.max(peak,pixels);
 return {bmp,w,h,ax:B.AX-(X0+x0),ay:B.AY-(Y0+y0),s,face:f0.face,layer:true};}

// ---------------------------------------------------------------- Prüfung (nur Werkzeuge/Tests, F.verify): Bild aus der Folge gegen den bisherigen
// Zeichner im selben Augenblick (gleicher Zustand des Kämpfers). Zählt abweichende Bildpunkte, merkt die stärksten Fälle als Bild.
const V={n:0,sum:0,max:0,worst:[],hist:[0,0,0,0,0],tip:[]};
// Gezeichnet wird der echte Kämpfer (wie ohne Bildfolgen in diesem Bild; nur so stimmt auch die Glättung der Gelenke in arena.js, die
// nur für den echten Kämpfer läuft), das Bild aus der Folge wird trotzdem gezeigt.
function check(a,f,s,face,paint,key,i){const c=a,B=boxOf(a,s);const W=B.W,H=B.H;
 const A=new OffscreenCanvas(W,H),qa=A.getContext('2d');qa.imageSmoothingEnabled=false;qa.setTransform(s,0,0,s,B.AX-s*a.x,B.AY-s*a.y);paint(qa,c);
 const Bc=new OffscreenCanvas(W,H),qb=Bc.getContext('2d');qb.imageSmoothingEnabled=false;
 for(const g of curOv?[f,curOv]:[f]){if(g.face===face)qb.drawImage(g.bmp,B.AX-g.ax,B.AY-g.ay);else{qb.translate(B.AX,0);qb.scale(-1,1);qb.drawImage(g.bmp,-g.ax,B.AY-g.ay);qb.setTransform(1,0,0,1,0,0);}}/* KS14: Grundbild + Wunden-Ebene */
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
 box.innerHTML='<h3>Fertige Bildfolgen (KS13, KS13b, KS14)</h3><label>Bildfolgen benutzen <input type="checkbox" id="sfOn"></label><label>ruhige Haltungen als Schleifen (KS13b) <input type="checkbox" id="sfLoops"></label><label>Schläge (KS13, Prüfstand) <input type="checkbox" id="sfStrikes"></label><label>aus Bildfolgen markieren <input type="checkbox" id="sfMark"></label><div class="live" id="sfLive"></div><div class="note">Gelb = Bild aus einer Schleife (orange gespiegelt), rot daneben = mit Wunden-Ebene (KS14), grün/blau = Schlag-Bildfolge. Schleifen: Stehen, Gehen, Kampfschritt, Seitschritt, Rückwärts (KS12) je Stufe, Takt aus der Schritt-Phase; bei Übergängen, Treffern, Nachtrippeln, Blutverlust unter 45 zeichnet der bisherige Zeichner; Wunden und Blut liegen als Ebene über dem Grundbild, Humpeln hat eigene Schleifen (KS14).</div>';
 const host=live.closest('.panel');host.parentNode.insertBefore(box,host.nextSibling);
 const on=document.getElementById('sfOn'),lp=document.getElementById('sfLoops'),sk=document.getElementById('sfStrikes'),mk=document.getElementById('sfMark');on.checked=F.on;lp.checked=!!P.loops;sk.checked=!!P.strikes;mk.checked=F.mark;
 on.onchange=()=>{F.on=on.checked;reset();F.resetStats();};mk.onchange=()=>{F.mark=mk.checked;};
 lp.onchange=()=>{P.loops=lp.checked?1:0;F.on=F.on;reset();F.resetStats();};sk.onchange=()=>{P.strikes=sk.checked?1:0;reset();F.resetStats();};
 setInterval(()=>{const x=F.stats(),l=x.loops;document.getElementById('sfLive').textContent=F.on?`${x.frames} Bilder in ${x.seqs} Folgen (${x.actors} Kämpfer) · ${x.mb} von ${x.limitMb} MB · Schleifen: aus Schleifen ${l.copies}, neu ${l.paints}, Nachbarbild ${l.near}, direkt ${l.direct} · Anteil ${Math.round(l.hitRate*100)} %`+(l.ovPaints||l.ovCopies?` · Wunden-Ebene (KS14): neu ${l.ovPaints}, kopiert ${l.ovCopies}`:'')+(P.strikes?` · Schläge: aus Folgen ${x.copies}, neu ${x.paints}`:''):'aus (bisheriger Zeichner)';},500);}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',panel);else panel();}

const F=M.skillFrames={P,on:false,mark:false,draw,reset,hook,strikePhase,
 stats:()=>({on:F.on,actors:actors.size,seqs:lru.size,frames:[...lru.keys()].reduce((n,q)=>n+q.frames.filter(Boolean).length,0),pixels,mb:+(pixels*4/1048576).toFixed(1),peakMb:+(peak*4/1048576).toFixed(1),limitMb:P.limitMB,
  loops:{calls:LS.calls,share:LS.calls?+((LS.copies+LS.paints)/LS.calls).toFixed(3):0,copies:LS.copies,paints:LS.paints,near:LS.near,direct:LS.direct,ovPaints:LS.ovPaints,ovCopies:LS.ovCopies,msOv:+LS.tOv.toFixed(1),msCopy:+LS.tCopy.toFixed(1),msPaint:+LS.tPaint.toFixed(1),hitRate:LS.copies+LS.paints?+(LS.copies/(LS.copies+LS.paints)).toFixed(3):0,why:{...LS.why},seqs:[...lru.keys()].filter(q=>q.loop).length},
  copies:st.copies,paints:st.paints,prepared:st.prepared,direct:st.direct,mirrored:st.mirrored,evicted:st.evicted,skipsNew:st.skipsNew,
  hitRate:st.copies+st.paints?+(st.copies/(st.copies+st.paints)).toFixed(3):0,msCopy:+st.tCopy.toFixed(1),msPaint:+st.tPaint.toFixed(1),msPrep:+st.tPrep.toFixed(1),why:{...st.why},ext:{...extSrc}}),
 verify:false,verifyStats:()=>({tipMean:V.tip.length?+(V.tip.reduce((x,y)=>x+y,0)/V.tip.length).toFixed(2):0,tip95:V.tip.length?+[...V.tip].sort((x,y)=>x-y)[Math.floor(V.tip.length*.95)].toFixed(2):0,tipMax:V.tip.length?+Math.max(...V.tip).toFixed(2):0,n:V.n,mean:V.n?+(V.sum/V.n).toFixed(4):0,max:+V.max.toFixed(4),hist:[...V.hist],worst:V.worst.map(w=>({r:+w.r.toFixed(3),td:+(w.td||0).toFixed(1),key:w.key,i:w.i,face:w.face}))}),
 verifyImages:async()=>{const out=[];for(const w of V.worst){const b=await w.D.convertToBlob();out.push({r:w.r,key:w.key,i:w.i,face:w.face,url:await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b);})});}return out;},
 verifyReset(){V.n=V.sum=V.max=0;V.worst=[];V.tip=[];V.hist=[0,0,0,0,0];},
 resetStats(){for(const k of ['copies','paints','direct','prepared','evicted','skipsNew','mirrored','tCopy','tPaint','tPrep'])st[k]=0;st.why={};LS.calls=LS.copies=LS.paints=LS.near=LS.direct=LS.tCopy=LS.tPaint=LS.ovPaints=LS.ovCopies=LS.tOv=0;LS.why={};peak=pixels;},
 // nur für Tests: Folgen eines Kämpfers
 seqsOf:id=>{const e=actors.get(id);return e?[...e.seqs.values()].map(q=>({key:q.key,lv:q.lv,frames:q.frames.map(f=>f?{w:f.w,h:f.h,face:f.face}:null)})):[];},
 frameOf:(id,key,i)=>actors.get(id)?.seqs.get(key)?.frames[i]||null,ovOf:(id,key,i)=>actors.get(id)?.seqs.get(key)?.ov?.frames[i]||null,_markSig:a=>markSig(a),_poseSig:a=>poseSig(a),loopStats:()=>({...LS,why:{...LS.why}}),_loopCopy:loopCopy,_stageOf:stageOf};
// an/aus schaltet auch die Schleifenuhr in kampfschritt.js (sonst bliebe sie nach dem Ausschalten an)
{let on=false;Object.defineProperty(F,'on',{get:()=>on,set:v=>{on=!!v;const SP=M.skillMoves?.step;if(SP)SP.P.loop=on&&P.loops&&M.skillMoves.active?1:0;},enumerable:true});}
})();
