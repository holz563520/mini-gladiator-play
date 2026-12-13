'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN (koennen-stufen.js) · M.skillMoves · Schritte KS1 (Hieb) und KS2 (Stich) aus KOENNEN_FAHRPLAN.md
// Hieb (slash) und Stich (thrust) sehen je nach Können anders aus: 10 Stufen von ungelenk (Stufe 1) bis kontrolliert
// (Stufe 10), je Stufe 3 Ausführungen zu den 3 vorhandenen Richtungen (Hieb: hoch/flach/tief zu Vorhand, Rückhand,
// von oben; Stich: gerade/von unten/von oben zu mittig, hoch, tief).
// Jeder Hieb nimmt meist die eigene Stufe, ab und zu eine darüber, ganz selten eine darunter (eigener Darstellungs-
// zufall aus Kämpfer und Hiebnummer, NIE der Kampfzufall S.rng).
//
// Nur Grafik: Ausholzeit, Schlagzeit, Trefferzeitpunkt, Schaden und Kampfregeln bleiben unverändert (sim.js).
// Im Trefferaugenblick (55 % des Schwungs, Bewegungsphase ≈ 0,611) ist die Haltung genau die bisherige; die
// Abweichung blendet davor und danach weich ein. So sitzen Treffgenauigkeit, Trefferkontakt und die Nahaufnahmen
// (injury-shots.js, Kampf steht im Treffer) weiter im Gleichlauf.
//
// Im Spiel NICHT geladen. Haken in arena.js (drawGladiatorBody: Hieb-Haltung; figureMotion: Rumpf) prüfen
// M.skillMoves?.active und sind ohne dieses Modul wirkungslos. Nur der Könnensstufen-Editor setzt active = true.
// Keine Zufallszahlen aus dem Spiel, kein Speichern, keine Spielstand-Daten (Merker nur am Kämpfer-Objekt a._ks).
// =====================================================================================================
(()=>{
const M=window.MG;if(!M||M.skillMoves)return;
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),PI=Math.PI;
// Darstellungszufall: fest aus Kämpfer und Hiebnummer (gleicher Kampf = gleiche Bilder, unabhängig vom Kampfzufall)
function hash(n){n=(n^61)^(n>>>16);n=Math.imul(n,9);n^=n>>>4;n=Math.imul(n,0x27d4eb2d);n^=n>>>15;return (n>>>0)/4294967296;}
// Stellgrößen (Vorschläge, im Editor verstellbar)
const DEF={
 deviate:1,      // Abweichen von der eigenen Stufe an/aus
 up1:.15,up2:.04,down1:.03, // je Hieb: eine Stufe höher, zwei höher, eine tiefer (Rest = eigene Stufe)
 contact:.611,   // Bewegungsphase des Treffers (strikePhase(.55), wie arena.js)
 exact:.05,      // so weit um den Treffer ist die Haltung genau die bisherige (Rechenschritt des Treffers schwankt)
 fade:.3,        // so weit vor/nach dem Treffer ist die Abweichung ganz eingeblendet
 skillMix:.5     // Stufe aus Hiebtechnik (moves.slash) und Waffenbeherrschung: Anteil Hiebtechnik
};
const P={...DEF};
const SUB=['hoch','flach','tief'],DIR=['Vorhand schräg von oben','Rückhand von unten','von oben nach vorn'];
const NAMES=['','Tölpel','Grünschnabel','Rekrut','Lehrling','Kämpfer','Geübter','Veteran','Klinge','Meister','Legende'];
// Bewegungen mit Stufen (KS1 Hieb, KS2 Stich). spear: auch Speer und Dreizack (beim Stich ihre Hauptbewegung).
const MOVES={slash:{name:'Hieb',SUB,DIR,spear:false},thrust:{name:'Stich',SUB:['gerade','von unten','von oben'],DIR:['mittig','hoch','tief'],spear:true}};
const KS=M.skillMoves={P,DEF,SUB,DIR,NAMES,MOVES,active:false,stats:{swings:0,own:0,up:0,down:0}};

// ---------------------------------------------------------------- Stufe aus dem Können
// Hiebtechnik und Waffenbeherrschung laufen im Spiel etwa 0–100; je 10 Punkte eine Stufe (Vorschlag).
KS.skillOf=(a,kind)=>{const g=a.g,w=M.weapon?M.weapon(a):null;const mv=g?.moves?.[kind||'slash']||0,ma=w&&M.mastery?M.mastery(g,w.id):0;return mv*P.skillMix+ma*(1-P.skillMix);};
KS.levelOf=(a,kind)=>a._ksLevel!=null?cl(Math.round(a._ksLevel),1,10):cl(1+Math.floor(KS.skillOf(a,kind||a._ks?.cur?.kind||'slash')/10),1,10);
KS.applies=(a,w,kind)=>KS.active&&!a._ksOff&&!w.ammo&&(MOVES[kind||'slash']?.spear||![1,5].includes(w.sprite))&&!a.rex&&!a.lion&&!a.hahn&&!a.pierceContact;
// welche Bewegung mit Stufen gerade läuft (Ausholen: a.technique, Schwung: a.swingKind), sonst ''
const kindOf=a=>a.wind>0?(MOVES[a.technique]?a.technique:''):a.swing>0?(MOVES[a.swingKind]?a.swingKind:''):'';
KS.kindOf=kindOf;

// ---------------------------------------------------------------- je Hieb: gezeigte Stufe, Ausführung
// Ein neuer Hieb beginnt, wenn das Ausholen anfängt (oder ein Schwung ohne Ausholen). Die Wahl gilt bis zum Ende.
function track(a){const ph=a.wind>0?'w':a.swing>0?'s':'';const K=a._ks||(a._ks={prev:'',n:0,cur:null});
 if(ph&&(ph==='w'&&K.prev!=='w'||ph==='s'&&K.prev==='')){K.n++;K.cur=pick(a,K.n,a.technique||a.swingKind);}
 K.prev=ph;return ph?K.cur:null;}
function pick(a,n,kind){kind=MOVES[kind]?kind:'slash';const base=KS.levelOf(a,kind),seed=((a.seed??a.index??0)*7919+(a.team||0)*104729+(String(a.id||'').length*31))|0;
 const r=hash(seed*31+n*2654435761),r2=hash(seed*17+n*40503+7),r3=hash(seed*13+n*977+3);
 let lv=base,dev=0;if(P.deviate&&a._ksDev!==false){if(r<P.down1)dev=-1;else if(r<P.down1+P.up2)dev=2;else if(r<P.down1+P.up2+P.up1)dev=1;}
 if(a._ksForceDev!=null)dev=a._ksForceDev;lv=cl(base+dev,1,10);dev=lv-base;
 const sub=a._ksSub!=null?a._ksSub:Math.floor(r2*3);
 KS.stats.swings++;if(dev>0)KS.stats.up++;else if(dev<0)KS.stats.down++;else KS.stats.own++;
 return {lv,base,dev,sub,ph:r3*PI*2,n,kind};}
KS.current=a=>a._ks?.cur||null;

// ---------------------------------------------------------------- Haltung des Hiebs (Figurenmaß, wie arena.js)
// mainHand/offHand/weaponAngle kommen fertig aus arena.js (bisheriger Hieb); hier wird nur abgewichen.
// o = {wind, swing, chest, guard:{main,angle}, shield}
KS.pose=(a,w,o,mainHand,offHand,weaponAngle)=>{
 const kind=kindOf(a);if(!kind){if(a._ks)a._ks.prev='';return null;}if(!KS.applies(a,w,kind))return null;
 const C=track(a);if(!C)return null;
 if(kind==='thrust')return poseThrust(a,w,o,C,mainHand,offHand,weaponAngle,a.wind>0);
 const isWind=a.wind>0&&a.technique==='slash',isSwing=!isWind&&a.swing>0&&a.swingKind==='slash';
 if(!(isWind||isSwing))return null;
 const s=(C.lv-1)/9,b=1-s,lift=[6,0,-5][C.sub],shift=[-.18,0,.16][C.sub],offK=o.shield?.4:1;
 let mh={...mainHand},oh={...offHand},ang=weaponAngle;
 // Bogen des bisherigen Hiebs je Richtung (wie arena.js): Vorhand von hinten oben nach vorn unten, Rückhand von unten
 // nach oben zurück, waagerecht von vorn oben nach unten. sg = Laufrichtung des Bogens.
 const v=a.attackVariant|0,sg=v===1?-1:1,arcOf=q=>v===1?1.2-q*3.2:v===2?-1.2+q*2.4:-2.1+q*3.2;
 const ch=o.chest||{x:0,y:-50},onArc=(t,R)=>({x:ch.x+Math.cos(t)*24*R,y:ch.y+Math.sin(t)*22*R});
 // Anfänger holen weiter gegen die Schlagrichtung aus, Könner nur wenig (Hand bleibt hinter dem Kopf, nicht davor)
 const back=-sg*(.55*b-.08*s)+shift,startR=1+.16*b-.04*s;
 if(isWind){
  // Ausholen: von der Deckung an den Anfang des eigenen Bogens (so geht das Ausholen ohne Sprung in den Schlag über);
  // Anfänger zögern und reißen dann, Könner gleichmäßig und ruhig
  const p=cl(o.wind,0,1),pw=b>s?Math.pow(p,1+.7*b):1-Math.pow(1-p,1+.6*s);
  const g=o.guard,g0=g?{x:g.main.x,y:g.main.y}:{x:14,y:-48},ga=g?g.angle:-1.1;
  const t0=arcOf(0)+back,T=onArc(t0,startR),tA=t0+.2-sg*.3*b;
  // Weg nicht gerade, sondern leicht gewölbt (Hand hebt über die Schulter)
  const bow=Math.sin(pw*PI)*(6+5*b);
  mh.x=g0.x+(T.x-g0.x)*pw;mh.y=g0.y+(T.y-lift-g0.y)*pw-bow+Math.sin(pw*PI*3+C.ph)*2.4*b*pw*(1-pw);
  ang=ga+Math.atan2(Math.sin(tA-ga),Math.cos(tA-ga))*pw;
  // freie Hand: Anfänger rudert zur Gegenseite, Könner hält sie vor der Brust (Gegengewicht beim Ausholen)
  oh.x+=(-9*b*pw)*offK;oh.y+=(-7*b*pw)*offK;
  if(!o.shield){oh.x+=(8-oh.x)*.55*s;oh.y+=(-50-oh.y)*.55*s;}
 }else{
  const q=cl(o.swing,0,1),c=P.contact,f=cl((Math.abs(q-c)-P.exact)/P.fade,0,1),fs=f*f*(3-2*f),pre=q<c;
  const t=arcOf(q);
  // vor dem Treffer: vom weiten Ausholpunkt in den Bogen; danach: Anfänger schlagen durch, Könner bremsen ab
  const off=pre?back*fs:(sg*(.6*b-.25*s)+shift*.5)*fs,R=1+(pre?(startR-1):(.12*b-.06*s))*fs;
  const H=onArc(t+off,R),H0=onArc(t,1);
  mh.x+=H.x-H0.x;mh.y+=H.y-H0.y-lift*.5*fs*(pre?1:.3);
  // Klinge: vor dem Treffer hängt sie bei Anfängern nach, danach schnellt sie über
  ang+=off+(pre?-sg*.32*b:sg*.28*b)*fs;
  if(!pre){mh.y+=8*b*fs;const g=o.guard;if(g){const k=.62*s*fs;mh.x+=(g.main.x-mh.x)*k;mh.y+=(g.main.y-mh.y)*k;ang+=Math.atan2(Math.sin(g.angle-ang),Math.cos(g.angle-ang))*k;}}
  oh.x+=(-10*b*fs)*offK;oh.y+=(pre?-4:7)*b*fs*offK;
  if(!o.shield){oh.x+=(8-oh.x)*.5*s*fs;oh.y+=(-50-oh.y)*.5*s*fs;}
 }
 return {main:mh,off:oh,angle:ang,level:C.lv};
};

// ---------------------------------------------------------------- Stich (KS2)
// Bisheriger Stich (arena.js): Ausholen zieht die Hand von x 7 auf x −4 zurück (Höhe je Richtung: mittig 0, hoch −12,
// tief +8), Schwung stößt sie auf x 9 + sin(Phase·π)·23 vor (im Treffer ≈ 30,7) und zieht sie wieder ein; die Klinge
// zeigt immer auf das Ziel (localAim). Hier nur Abweichungen davon, im Treffer (±exact) genau bisher.
// Anfänger: ziehen weit und hoch zurück (Ellbogen hoch, Spitze kippt nach oben und zittert), stoßen mit dem ganzen
// Körper nach, bleiben lang gestreckt, die Spitze sackt ab, die freie Hand rudert. Könner: kurz an der Hüfte geladen,
// Spitze bleibt auf der Linie, gerader schneller Stoß, sofort wieder eingezogen in Deckung, freie Hand vor der Brust.
// Ausführungen: gerade (Hand auf Höhe der Linie), von unten (Hand an der Hüfte, Spitze steigt), von oben (Hand neben
// der Schulter, Spitze fällt).
// echte Zeit im Schwung (0–1) aus dem Kämpfer; ohne swingMax aus der Phase zurückgerechnet
function rawOf(a,q){if(a.swingMax>0)return cl(1-a.swing/a.swingMax,0,1);let lo=0,hi=1;for(let i=0;i<20;i++){const m=(lo+hi)/2,u=m**1.7,v=(.93735*(1-m))**1.7;if(u/(u+v)<q)lo=m;else hi=m;}return lo;}
const smooth=x=>{x=cl(x,0,1);return x*x*(3-2*x);},adiff=(t,f)=>Math.atan2(Math.sin(t-f),Math.cos(t-f));
function thrustChamber(a,C,aim){const s=(C.lv-1)/9,b=1-s,v=a.attackVariant|0,vy=v===1?-12:v===2?8:0,u=C.sub,vc=v===1?-6:vy;
 // gerade: Hand an der Seite auf Höhe der Linie (beim hohen Stich etwas tiefer, Spitze steigt ins Ziel), Anfänger weit
 // zurück, Spitze gekippt; von unten: Hand an der Hüfte, Spitze steigt; von oben: Hand vor dem Gesicht über der
 // Schulter, Spitze fällt ins Ziel (Anfänger heben höher). Nie hinter dem Kopf, damit die Klinge frei bleibt.
 const K=u===1?{x:1-12*b,y:-35+vc*.5+3*b,a:aim-.32-.2*b}:u===2?{x:12-6*b,y:-61+vc*.5-14*b,a:aim+.45+.15*b}:{x:2-16*b,y:-45+vc+3*b,a:aim+(v===1?-.18:v===2?.12:0)-.2*b};
 return {...K,vy,s,b};}
// Klinge nie durch den Kopf: Hand aus dem Kopfkreis schieben, dann die Spitze nach unten kippen (höchstens 0,6),
// reicht das nicht, die Hand senken
function clearHead(h,ang,ch,long){const hx=(ch?.x||0)+1,hy=-65,r=long?15:12,R=12+3;
 const dx=h.x-hx,dy=h.y-hy,d=Math.hypot(dx,dy);if(d<R){const k=d>.01?R/d:1;h.x=hx+(d>.01?dx*k:R);h.y=hy+(d>.01?dy*k:0);}
 const hits=A=>{for(let t=4;t<=36;t+=3){const x=h.x+Math.cos(A)*t-hx,y=h.y+Math.sin(A)*t-hy;if(x*x+y*y<r*r)return true;}return false;};
 let n=0;while(hits(ang)&&n<12){ang+=.05;n++;}while(hits(ang)&&n<40){h.y+=1;n++;}return ang;}
function poseThrust(a,w,o,C,mainHand,offHand,aim,isWind){
 const K=thrustChamber(a,C,aim),s=K.s,b=K.b,offK=o.shield?.4:1;let mh={...mainHand},oh={...offHand},ang=aim;
 if(isWind){
  // Laden: aus der Deckung an den Ladepunkt; Anfänger zögern und reißen dann zurück, Könner gleichmäßig
  const p=cl(o.wind,0,1),pw=b>s?Math.pow(p,1+.8*b):1-Math.pow(1-p,1+.6*s);
  const g=o.guard,g0=g?{x:g.main.x,y:g.main.y}:{x:14,y:-48},ga=g?g.angle:aim;
  // von oben: Spitze kippt zuerst nach unten, die Hand hebt sich in einem Bogen vor dem Gesicht (nie quer davor)
  const top=C.sub===2,pa=top?Math.sqrt(pw):pw;
  mh.x=g0.x+(K.x-g0.x)*pw+(top?Math.sin(pw*PI)*7:0);mh.y=g0.y+(K.y-g0.y)*pw-Math.sin(pw*PI)*(top?1:2+4*b);
  ang=ga+adiff(K.a,ga)*pa+Math.sin(p*PI*5+C.ph)*.26*b*pw*(1-pw);
  // freie Hand: Anfänger streckt sie unbeholfen nach vorn (zielt mit), Könner hält sie vor der Brust
  oh.x+=(7*b*pw)*offK;oh.y+=(-5*b*pw)*offK;
  if(!o.shield){oh.x+=(8-oh.x)*.55*s;oh.y+=(-50-oh.y)*.55*s;}
 }else{
  const q=cl(o.swing,0,1),c=P.contact,f=cl((Math.abs(q-c)-P.exact)/P.fade,0,1),fs=f*f*(3-2*f),pre=q<c;
  if(pre){
   // Zustoßen: vom Ladepunkt (Ende des Ausholens) in die bisherige Bahn, im Treffer genau bisher
   // Könner stoßen sofort los, Anfänger halten erst und reißen dann (w: 1 beim Start, 0 ab dem Trefferfenster)
   const B0x=9,B0y=-43+Math.sin(aim)*12+K.vy,w=1-Math.pow(cl(q/(c-P.exact),0,1),.8+1.4*b);
   mh.x+=(K.x-B0x)*w;mh.y+=(K.y-B0y)*w;
   ang+=adiff(K.a,aim)*w+Math.sin(q*PI*6)*.06*b*w;
   oh.x+=(7*b)*w*offK;oh.y+=(-5*b)*w*offK;
  }else{
   // Nachstoß nach der echten Zeit (die Bewegungsphase ist nach dem Treffer fast schon am Ende): Anfänger bleiben lang
   // gestreckt und sacken ab, ziehen erst spät zurück; Könner ziehen sofort in die Deckung; zum Schluss gehen alle in
   // die Deckung über (nahtlos in das Stehen danach). Bis Zeit 0,58 (Phase ≈ 0,66) genau bisher.
   const r=rawOf(a,q),fin=smooth((r-.58)/.12),e=fin*(1-smooth((r-.8)/.2)),out=(Math.sin(c*PI)-Math.sin(q*PI))*23,ru=[0,-4,5][C.sub];
   mh.x+=(out*.75*b+6*b)*e;mh.y+=(7*b+ru*(.4+.6*b))*e;
   ang+=(.32*b+[0,-.14,.16][C.sub]*(.5+.5*b))*e;
   const g=o.guard;if(g){const k=Math.max(.9*s*fin*smooth((r-.58)/.2),smooth((r-.84)/.16));mh.x+=(g.main.x-mh.x)*k;mh.y+=(g.main.y-mh.y)*k;ang+=adiff(g.angle,ang)*k;}
   oh.x+=(-12*b*e)*offK;oh.y+=(6*b*e)*offK;
  }
  if(!o.shield){oh.x+=(8-oh.x)*.5*s*fs;oh.y+=(-50-oh.y)*.5*s*fs;}
 }
 ang=clearHead(mh,ang,o.chest,[1,5].includes(w.sprite));
 return {main:mh,off:oh,angle:ang,level:C.lv};
}

// ---------------------------------------------------------------- Rumpf (figureMotion): Anfänger werfen sich hinein
KS.motion=(a,w,m)=>{
 const kind=kindOf(a);if(!m.enabled||!kind||!KS.applies(a,w,kind))return m;const C=track(a);if(!C)return m;
 const s=(C.lv-1)/9,b=1-s;
 if(kind==='thrust'){
  // Stich: Anfänger lehnen sich beim Laden weit zurück und fallen danach mit dem Oberkörper hinterher; Könner bringen
  // die Schulter mit dem Stoß nach vorn und stehen gleich wieder aufrecht
  // im Treffer (±exact) genau bisher, wie die Hände
  let post=0,pre=0,fs=1;if(a.swing>0){const q=m.swing,c=P.contact,f=cl((Math.abs(q-c)-P.exact)/P.fade,0,1),r=rawOf(a,q);fs=f*f*(3-2*f);
   post=q>c?smooth((r-.58)/.12)*(1-smooth((r-.78)/.22)):0;pre=q<c?fs*Math.sin(cl(q/c,0,1)*PI*.5):0;}
  const k=1+((.8+.5*b)-1)*fs;
  m.lean=m.lean*k-(a.wind>0?m.load*3*b:0)+post*7*b+pre*2*s;m.tilt=m.tilt*k+post*.06*b;m.head+=post*2*b-(a.wind>0?m.load*b:0);
  return m;}
 const k=.85+.6*b;
 let post=0;if(a.swing>0){const q=m.swing,c=P.contact;post=q>c?Math.sin(cl((q-c)/(1-c),0,1)*PI):0;}
 m.lean=m.lean*k+post*5*b;m.tilt=m.tilt*k+post*.05*b;m.head+=post*1.6*b-(a.wind>0?m.load*.8*b:0);
 return m;
};

// ---------------------------------------------------------------- für den Editor
KS.reset=()=>{KS.stats={swings:0,own:0,up:0,down:0};};
KS.describe=C=>C?`Stufe ${C.lv}${C.dev?` (eigene ${C.base}, ${C.dev>0?'+':''}${C.dev})`:''} · ${(MOVES[C.kind]||MOVES.slash).SUB[C.sub]}`:'';
})();
