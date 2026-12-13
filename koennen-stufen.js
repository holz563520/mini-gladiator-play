'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN (koennen-stufen.js) · M.skillMoves · Schritt KS1 aus KOENNEN_FAHRPLAN.md
// Der Hieb (slash) sieht je nach Können anders aus: 10 Stufen von ungelenk (Stufe 1) bis kontrolliert (Stufe 10),
// je Stufe 3 Ausführungen (hoch, flach, tief) zu den 3 vorhandenen Richtungen (Vorhand, Rückhand, waagerecht).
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
const KS=M.skillMoves={P,DEF,SUB,DIR,NAMES,active:false,stats:{swings:0,own:0,up:0,down:0}};

// ---------------------------------------------------------------- Stufe aus dem Können
// Hiebtechnik und Waffenbeherrschung laufen im Spiel etwa 0–100; je 10 Punkte eine Stufe (Vorschlag).
KS.skillOf=a=>{const g=a.g,w=M.weapon?M.weapon(a):null;const mv=g?.moves?.slash||0,ma=w&&M.mastery?M.mastery(g,w.id):0;return mv*P.skillMix+ma*(1-P.skillMix);};
KS.levelOf=a=>a._ksLevel!=null?cl(Math.round(a._ksLevel),1,10):cl(1+Math.floor(KS.skillOf(a)/10),1,10);
KS.applies=(a,w)=>KS.active&&!a._ksOff&&!w.ammo&&![1,5].includes(w.sprite)&&!a.rex&&!a.lion&&!a.hahn;

// ---------------------------------------------------------------- je Hieb: gezeigte Stufe, Ausführung
// Ein neuer Hieb beginnt, wenn das Ausholen anfängt (oder ein Schwung ohne Ausholen). Die Wahl gilt bis zum Ende.
function track(a){const ph=a.wind>0?'w':a.swing>0?'s':'';const K=a._ks||(a._ks={prev:'',n:0,cur:null});
 if(ph&&(ph==='w'&&K.prev!=='w'||ph==='s'&&K.prev==='')){K.n++;K.cur=pick(a,K.n);}
 K.prev=ph;return ph?K.cur:null;}
function pick(a,n){const base=KS.levelOf(a),seed=((a.seed??a.index??0)*7919+(a.team||0)*104729+(String(a.id||'').length*31))|0;
 const r=hash(seed*31+n*2654435761),r2=hash(seed*17+n*40503+7),r3=hash(seed*13+n*977+3);
 let lv=base,dev=0;if(P.deviate&&a._ksDev!==false){if(r<P.down1)dev=-1;else if(r<P.down1+P.up2)dev=2;else if(r<P.down1+P.up2+P.up1)dev=1;}
 if(a._ksForceDev!=null)dev=a._ksForceDev;lv=cl(base+dev,1,10);dev=lv-base;
 const sub=a._ksSub!=null?a._ksSub:Math.floor(r2*3);
 KS.stats.swings++;if(dev>0)KS.stats.up++;else if(dev<0)KS.stats.down++;else KS.stats.own++;
 return {lv,base,dev,sub,ph:r3*PI*2,n};}
KS.current=a=>a._ks?.cur||null;

// ---------------------------------------------------------------- Haltung des Hiebs (Figurenmaß, wie arena.js)
// mainHand/offHand/weaponAngle kommen fertig aus arena.js (bisheriger Hieb); hier wird nur abgewichen.
// o = {wind, swing, chest, guard:{main,angle}, shield}
KS.pose=(a,w,o,mainHand,offHand,weaponAngle)=>{
 if(!KS.applies(a,w))return null;
 const isWind=a.wind>0&&a.technique==='slash',isSwing=!isWind&&a.swing>0&&a.swingKind==='slash';
 const C=track(a);if(!C||!(isWind||isSwing))return null;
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

// ---------------------------------------------------------------- Rumpf (figureMotion): Anfänger werfen sich hinein
KS.motion=(a,w,m)=>{
 if(!m.enabled||!KS.applies(a,w))return m;const C=track(a);if(!C||!((a.wind>0&&a.technique==='slash')||(a.swing>0&&a.swingKind==='slash')))return m;
 const s=(C.lv-1)/9,b=1-s,k=.85+.6*b;
 let post=0;if(a.swing>0){const q=m.swing,c=P.contact;post=q>c?Math.sin(cl((q-c)/(1-c),0,1)*PI):0;}
 m.lean=m.lean*k+post*5*b;m.tilt=m.tilt*k+post*.05*b;m.head+=post*1.6*b-(a.wind>0?m.load*.8*b:0);
 return m;
};

// ---------------------------------------------------------------- für den Editor
KS.reset=()=>{KS.stats={swings:0,own:0,up:0,down:0};};
KS.describe=C=>C?`Stufe ${C.lv}${C.dev?` (eigene ${C.base}, ${C.dev>0?'+':''}${C.dev})`:''} · ${SUB[C.sub]}`:'';
})();
