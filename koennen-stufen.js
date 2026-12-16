'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN (koennen-stufen.js) · M.skillMoves · Schritte KS1 (Hieb), KS2 (Stich), KS3 (Überkopfschlag), KS4 (Wirbel), KS5 (Blocken mit der Waffe), KS6 (Blocken mit dem Schild), KS7 (Ausweichen) aus KOENNEN_FAHRPLAN.md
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
// Im Spiel seit KS15 geladen und von koennen-spiel.js geschaltet (Einstellung, Notausschalter, große Kämpfe aus). Haken in arena.js (drawGladiatorBody: Hieb-Haltung; figureMotion: Rumpf) prüfen
// M.skillMoves?.active und sind ohne dieses Modul wirkungslos. Könnensstufen-Editor und Messseite setzen active ausdrücklich.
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
 spinFade:.1,
 bExact:.012,bFade:.08,bFadePost:.1, // Blocken (KS5): genau wie bisher ±12 ms um den Kontakt, ganz eingeblendet 80 ms davor, 100 ms danach    // Wirbel: kürzer (vorher läuft der bisherige Bogen mit der Hand durchs Gesicht)
 skillMix:.5     // Stufe aus Hiebtechnik (moves.slash) und Waffenbeherrschung: Anteil Hiebtechnik
};
const P={...DEF};
const SUB=['hoch','flach','tief'],DIR=['Vorhand schräg von oben','Rückhand von unten','von oben nach vorn'];
const NAMES=['','Tölpel','Grünschnabel','Rekrut','Lehrling','Kämpfer','Geübter','Veteran','Klinge','Meister','Legende'];
// Bewegungen mit Stufen (KS1 Hieb, KS2 Stich). spear: auch Speer und Dreizack (beim Stich ihre Hauptbewegung).
const MOVES={slash:{name:'Hieb',SUB,DIR,spear:false},thrust:{name:'Stich',SUB:['gerade','von unten','von oben'],DIR:['mittig','hoch','tief'],spear:true},
 overhead:{name:'Überkopfschlag',SUB:['hoch','knapp','tief durchgezogen'],DIR:['senkrecht','vor der Stirn','aus dem Nacken'],spear:false},
 block:{name:'Blocken mit der Waffe',SUB:['fest','abgleiten','entgegen'],DIR:['hoch','mittig','tief'],spear:true,block:true},
 shield:{name:'Blocken mit dem Schild',SUB:['fest','schräg ablenken','entgegen'],DIR:['hoch','mittig','tief'],spear:true,block:true,shield:true},
 spin:{name:'Wirbel',SUB:['weit','eng','tief'],DIR:['über den Kopf','waagerecht','von unten'],spear:false},
 dodge:{name:'Ausweichen',SUB:['weit','knapp','lauernd'],DIR:['abducken','wegdrehen','Satz zur Seite'],spear:true,evade:true}};
const KS=M.skillMoves={P,DEF,SUB,DIR,NAMES,MOVES,active:false,stats:{swings:0,own:0,up:0,down:0}};

// ---------------------------------------------------------------- Stufe aus dem Können
// Hiebtechnik und Waffenbeherrschung laufen im Spiel etwa 0–100; je 10 Punkte eine Stufe (Vorschlag).
KS.skillOf=(a,kind)=>{const g=a.g,w=M.weapon?M.weapon(a):null;const mv=kind==='block'||kind==='shield'?(g?.stats?.block||0):kind==='dodge'?(g?.moves?.dodge||0):g?.moves?.[kind||'slash']||0,ma=kind==='dodge'?(g?.stats?.agility||0):kind==='shield'?(g?.stats?.balance||0):w&&M.mastery?M.mastery(g,w.id):0;return mv*P.skillMix+ma*(1-P.skillMix);};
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
 const kind=kindOf(a);if(!kind){if(a._ks)a._ks.prev='';const E=evState(a,w);return E?poseEvade(a,w,o,E,mainHand,offHand,weaponAngle):null;}if(!KS.applies(a,w,kind))return null;
 const C=track(a);if(!C)return null;
 if(kind==='thrust')return poseThrust(a,w,o,C,mainHand,offHand,weaponAngle,a.wind>0);
 if(kind==='overhead')return poseOverhead(a,w,o,C,mainHand,offHand,weaponAngle,a.wind>0);
 if(kind==='spin')return poseSpin(a,w,o,C,mainHand,offHand,weaponAngle,a.wind>0);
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


// ---------------------------------------------------------------- Überkopfschlag (KS3)
// Bisheriger Überkopfschlag (arena.js): Ausholen hebt die Hand von (4|−62) auf (−1|−75), Klinge −1,7 → −2,05 (steil
// nach hinten oben); Schwung: Hand (4 + sin(Phase·π)·24 | −75 + Phase·49), Klinge −1,7 + Phase·2,6 (im Treffer Hand
// ≈ (26,6|−45), Klinge waagerecht nach vorn). Richtung (attackVariant) zeichnet der bisherige Schlag nicht; hier
// bekommt jede Richtung ihren eigenen Ladepunkt und Nachschwung, im Treffer (±exact) bleibt alles genau bisher.
// Richtungen: senkrecht (Hand auf dem Scheitel, Klinge schräg nach hinten), vor der Stirn (Hand vor der Stirn, Klinge
// steht steil, kurz gehackt, fängt höher ab), aus dem Nacken (Hand hinter dem Nacken, Klinge hängt den Rücken hinab,
// größter Bogen, Nachschwung am tiefsten). Ausführungen: hoch (höher geladen), knapp (kurz, Klinge weniger weit hinten),
// tief durchgezogen (Nachschwung bis fast zum Boden).
// Anfänger: holen weit und hoch aus, die Klinge fällt tief in den Rücken, zögern oben und reißen dann, schlagen bis
// zum Boden durch, fallen mit dem Oberkörper nach, freie Hand rudert nach oben weg. Könner: kurz über dem Kopf geladen,
// Klinge bleibt im Blick, gerader Schlag aus der Schulter, fangen auf Bauchhöhe ab, sofort zurück in Deckung.
// Winkel ungefaltet (−π…): von vorn oben über „oben“ nach „hinten“ wird der Winkel kleiner, nie über vorn-unten.
const unwrapUp=(x,ref)=>{while(x-ref>PI)x-=2*PI;while(ref-x>PI)x+=2*PI;return x;};
function overheadChamber(a,C,ch){const s=(C.lv-1)/9,b=1-s,v=(a.attackVariant|0)%3,u=C.sub;
 // Könner-Ladepunkt und Zuschlag für Anfänger je Richtung. Der Arm reicht nur 27 Einheiten um die Schulter (arena.js
 // limitArm, Schulter ≈ (9|−49)): die Hand kommt nicht über den Kopf, nur auf den Scheitel bzw. hinter den Nacken.
 const D=[{x:5,y:-75,a:-2.3,bx:0,by:0,ba:-.55},{x:13,y:-73,a:-1.85,bx:-3,by:-1,ba:-.5},{x:-11,y:-61,a:-3.75,bx:-1,by:3,ba:-.3}][v];
 const U=[{x:0,y:-1,a:-.1},[{x:4,y:1,a:.6},{x:3,y:2,a:.3},{x:1,y:1,a:.35}][v],{x:0,y:0,a:0}][u];
 // relativ zur Brust (sie wandert beim Zurücklehnen mit, Kopf und Schulter ebenso)
 const cx=ch?.x||0,cy=(ch?.y??-50)+50;
 return {x:cx+D.x+D.bx*b+U.x,y:cy+D.y+D.by*b+U.y,a:D.a+D.ba*b+U.a,s,b,v,u};}
function reach(h,ch){const rx=(ch?.x||0)+9,ry=(ch?.y??-50)+1,dx=h.x-rx,dy=h.y-ry,d=Math.hypot(dx,dy);if(d>27){h.x=rx+dx/d*27;h.y=ry+dy/d*27;}}
function clearHeadOH(h,ang,ch,torso){const hx=(ch?.x||0)+1,hy=-65,r=11,cx=ch?.x||0,cy=ch?.y??-50;
 // Rumpf (nur Ausholen und Zuschlagen): liegt die Hand vor dem Rücken, darf die Klinge nicht quer durch die Brust zeigen;
 // hängt sie hinter dem Rücken (Hand hinter dem Nacken), ist das gewollt
 const inT=torso&&h.x>cx-6,hits=A=>{for(let t=4;t<=38;t+=3){const x=h.x+Math.cos(A)*t,y=h.y+Math.sin(A)*t,X=x-hx,Y=y-hy;if(X*X+Y*Y<r*r)return true;if(inT&&Math.cos(A)<-.2&&t>=8&&x>cx-9&&x<cx+9&&y>cy-10&&y<cy+18)return true;}return false;};
 // Klinge zum Himmel hin vom Kopf wegdrehen (zeigt sie nach hinten: Winkel größer, nach vorn: kleiner), reicht das
 // nicht, die Hand ein Stück anheben/nach vorn
 const sg=Math.cos(ang)<0?1:-1;let n=0;while(hits(ang)&&n<44&&(sg>0?ang<-1.5:ang>-1.64)){ang+=sg*.05;n++;}n=Math.max(n,44);while(hits(ang)&&n<70){h.y-=.7;h.x+=.4;n++;}return ang;}
function poseOverhead(a,w,o,C,mainHand,offHand,baseAng,isWind){
 const K=overheadChamber(a,C,o.chest),s=K.s,b=K.b,offK=o.shield?.4:1;let mh={...mainHand},oh={...offHand},ang=baseAng;
 const g=o.guard,g0=g?{x:g.main.x,y:g.main.y}:{x:14,y:-48},ga=g?g.angle:-.8;
 if(isWind){
  // Laden: aus der Deckung im Bogen über die Schulter an den Ladepunkt; Anfänger zögern und reißen hoch, Könner ruhig
  const p=cl(o.wind,0,1),pw=b>s?Math.pow(p,1+.7*b):1-Math.pow(1-p,1+.25*s);
  // Weg als Bogen: vor der Stirn hoch, über den Kopf nach hinten (nie durchs Gesicht); die Armlänge rundet ihn
  // aus dem Nacken: erst auf den Scheitel, dann hinter den Nacken hinab
  const ch=o.chest||{x:0,y:-50},nk=K.v===2,Cx=ch.x+(nk?15:22)+4*b,Cy=ch.y-(nk?30:34)-4*b,T=nk?{x:ch.x+3,y:ch.y-25}:K,u=nk?cl(pw/.55,0,1):pw,u1=1-u;
  mh.x=u1*u1*g0.x+2*u1*u*Cx+u*u*T.x;mh.y=u1*u1*g0.y+2*u1*u*Cy+u*u*T.y;
  const v2=nk?smooth((pw-.55)/.45):0;
  // hinter den Nacken: im Bogen über den Hinterkopf (Kontrollpunkt hinten oben), die Klinge kippt dabei mit
  if(nk){const Q={x:ch.x-9,y:ch.y-27},z=v2,z1=1-z;mh.x=z1*z1*mh.x+2*z1*z*Q.x+z*z*K.x;mh.y=z1*z1*mh.y+2*z1*z*Q.y+z*z*K.y;}
  mh.y+=Math.sin(pw*PI*3+C.ph)*2*b*pw*(1-pw);
  // Klinge erst steil nach oben (Hand steigt vor dem Gesicht), erst über dem Kopf kippt sie nach hinten
  const A0=unwrapUp(ga,-1),A1=K.a,Up=-1.62,pu=smooth(pw/.55),pb=nk?smooth((pw-.4)/.6)*.35+v2*.65:smooth((pw-.45)/.55);
  ang=A0+(Math.min(Up,A0)-A0)*pu+(A1-Math.min(Up,A0))*pb+Math.sin(p*PI*4+C.ph)*.18*b*pw*(1-pw);
  // freie Hand: Anfänger reißt sie nach oben vorn weg (Gegengewicht), Könner hält sie vor der Brust
  oh.x+=(6*b*pw)*offK;oh.y+=(-14*b*pw)*offK;
  if(!o.shield){oh.x+=(8-oh.x)*.55*s;oh.y+=(-50-oh.y)*.55*s;}
 }else{
  const q=cl(o.swing,0,1),c=P.contact,f=cl((Math.abs(q-c)-P.exact)/P.fade,0,1),fs=f*f*(3-2*f),pre=q<c;
  if(pre){
   // Zuschlagen: vom Ladepunkt in die bisherige Bahn, im Treffer genau bisher; Anfänger hängen erst oben, dann reißen
   // sie; Könner führen Hand und Klinge gleichmäßig
   const xq=Math.pow(cl(q/(c-P.exact),0,1),.8+(K.v===2?.25:.6)*b),w2=(1-xq)*(1-xq);
   // Hand und Klinge gemeinsam vom Ladepunkt in die bisherige Bahn (hängt die Hand noch oben, bleibt auch die Klinge
   // hinten); bei Anfängern hängt die Klinge etwas nach (lockeres Handgelenk)
   if(K.v===2){
    // aus dem Nacken: hinten am Kopf hoch, über den Scheitel nach vorn, die Klinge dreht von „hängt den Rücken hinab“
    // über „waagerecht nach hinten“ in die bisherige Bahn (Bogen, nie quer durchs Gesicht)
    const ch=o.chest||{x:0,y:-50},t=1-w2,t1=w2,B=(p0,p1,p2,p3)=>t1*t1*t1*p0+3*t1*t1*t*p1+3*t1*t*t*p2+t*t*t*p3;
    mh.x=B(K.x,ch.x-10,ch.x+4,mh.x);mh.y=B(K.y,ch.y-30,ch.y-34,mh.y);ang=B(K.a,-3.55,-2.6,ang)-.3*b*Math.sin(w2*PI);
   }else{
    mh.x=K.x*w2+mh.x*(1-w2)-Math.sin(w2*PI)*3*b;mh.y=K.y*w2+mh.y*(1-w2)-Math.sin(w2*PI)*3;
    ang=K.a*w2+ang*(1-w2)-.3*b*Math.sin(w2*PI);}
   oh.x+=(6*b)*w2*offK;oh.y+=(-14*b)*w2*offK;
  }else{
   // Nachschwung nach echter Zeit: Anfänger schlagen tief durch (Klinge Richtung Boden) und bleiben unten, Könner fangen
   // auf Bauchhöhe ab und ziehen sofort in die Deckung; schräg zieht quer vor den Körper; zum Schluss alle in Deckung
   const r=rawOf(a,q),fin=smooth((r-.57)/.17),e=fin*(1-smooth((r-.8)/.2));
   const deep=(K.u===2?1:K.u===1?-.6:0)+(K.v===2?.5:K.v===1?-.5:0);
   mh.x+=(5*b+3*deep)*e;mh.y+=(13*b-8*s+10*deep*(.6+.4*b))*e;
   ang+=(.55*b-.45*s+.4*deep)*e;
   if(g){const k=Math.max(.9*s*fin*smooth((r-.6)/.2),smooth((r-.84)/.16));mh.x+=(g.main.x-mh.x)*k;mh.y+=(g.main.y-mh.y)*k;ang+=adiff(g.angle,ang)*k;}
   oh.x+=(-10*b*e)*offK;oh.y+=(8*b*e)*offK;
  }
  if(!o.shield){oh.x+=(8-oh.x)*.5*s*fs;oh.y+=(-50-oh.y)*.5*s*fs;}
 }
 // Armlänge wie arena.js (im Treffer ohnehin innerhalb), dann Klinge am Kopf vorbei (im Treffer weit vor dem Kopf)
 reach(mh,o.chest);ang=clearHeadOH(mh,ang,o.chest,isWind||o.swing<P.contact-P.exact);
 return {main:mh,off:oh,angle:ang,level:C.lv};
}

// ---------------------------------------------------------------- Wirbel / Drehschlag (KS4)
// Bisheriger Wirbel (arena.js): Ausholen zieht die Hand quer vor dem Körper von (14|−45) nach (−11|−45), Klinge −1,8 →
// −3,1 (nach hinten); Schwung: der Körper dreht sich bis zum Treffer einmal ganz (hitContact.spin, in der hinteren Hälfte
// gespiegelt: o.flip), die Hand läuft auf einer Ellipse um die Brust (26 breit, 12 hoch) von hinten (Winkel π) über oben
// (3π/2) nach vorn (2π, im Treffer), danach schwingt sie nach vorn unten aus (bis 2π + 1,05). Die Richtung zeichnet der
// bisherige Wirbel nicht; hier bekommt jede Richtung ihren eigenen Bogen, im Treffer (±exact) bleibt alles genau bisher.
// Gerechnet wird im Bild (ungespiegelt): in der gespiegelten Hälfte ist x = −x und Winkel = π − Winkel (wie arena.js).
// Richtungen: über den Kopf (Klinge beginnt hinten oben, Hand läuft über den Scheitel), waagerecht (Hand auf Brusthöhe,
// die Klinge läuft vorn herum: wie ein flacher Kreis von schräg oben, sie taucht dabei unten durch), von unten (Klinge
// hängt hinten unten, steigt hinten auf und kommt über den Kopf ins Ziel; größtes Rad).
// Ausführungen: weit (Arm gestreckt, Klinge weit außen), eng (dicht am Körper, Klinge am Unterarm), tief (ganzer Bogen
// tiefer, Nachschwung bis zum Boden).
// Anfänger: holen weit und zögernd aus, die Klinge schleift hinter der Hand her, der Arm fliegt nach außen, die freie
// Hand rudert, nach dem Treffer drehen sie über (die Klinge reißt bis hinter den Rücken) und fangen sich spät. Könner:
// kurz geladen, Klinge eng und vorauseilend (Peitsche), freie Hand an der Brust, halten im Ziel an, sofort in Deckung.
const TAU=PI*2;
function spinArc(a,C){const s=(C.lv-1)/9,b=1-s,v=(a.attackVariant|0)%3,u=C.sub;
 // th0: Anfang des Bogens im Bild (π hinten, 3π/2 oben, 2π vorn); end: Ziel im Treffer (2π über oben, 0 vorn herum unten)
 // Über oben läuft die Hand über den Kopf (Scheitel ≈ −74, die Armlänge reicht genau), sonst stünde die Klinge im Gesicht.
 const th0=[PI+.35+.15*b,PI+.05,PI-.85-.15*b][v],end=v===1?0:TAU,sg=v===1?-1:1;
 const R=[1.1,.84,1][u]*(1+.1*b-.05*s),ry=v===1?6+2*b:25;
 const yo=(v===1?0:-5)+(u===2?(v===1?7:3):0)+(v===1?3:1.5)*b,lag=(.8*b-.3*s+(u===0?.1:u===1?-.15:0))*sg;
 return {th0,end,sg,R,ry,yo,lag,s,b,v,u};}
// Ellipsenpunkt im Bild (relativ zur Brust)
const spinAt=(K,th)=>({x:Math.cos(th)*26*K.R,y:Math.sin(th)*K.ry+K.yo});
// Klinge nie durch den Kopf (Ortslage): kleinste Drehung weg vom Kopf (die Bögen sind so gelegt, dass es kaum nötig ist)
function clearHeadSpin(h,ang,ch){const hx=(ch?.x||0)+1,hy=-65,r=11.5;
 const hits=A=>{for(let t=4;t<=38;t+=3){const x=h.x+Math.cos(A)*t-hx,y=h.y+Math.sin(A)*t-hy;if(x*x+y*y<r*r)return true;}return false;};
 if(!hits(ang))return ang;for(let k=1;k<=16;k++){if(!hits(ang+k*.05))return ang+k*.05;if(!hits(ang-k*.05))return ang-k*.05;}return ang;}
function poseSpin(a,w,o,C,mainHand,offHand,baseAng,isWind){
 const K=spinArc(a,C),s=K.s,b=K.b,offK=o.shield?.4:1,ch=o.chest||{x:0,y:-50},f=o.flip?-1:1;
 let mh={...mainHand},oh={...offHand},ang=baseAng;
 const g=o.guard,g0=g?{x:g.main.x,y:g.main.y}:{x:14,y:-48},ga=g?g.angle:-.8;
 const P0=spinAt(K,K.th0),A0=K.th0-K.lag;
 if(isWind){
  // Laden: quer vor dem Bauch an den Anfang des eigenen Bogens; die Klinge senkt sich vorn und zieht unten herum nach
  // hinten (über oben streifte sie den Kopf), Anfänger zögern und reißen dann, Könner gleichmäßig
  const p=cl(o.wind,0,1),pw=b>s?Math.pow(p,1+.7*b):1-Math.pow(1-p,1+.4*s);
  const T={x:ch.x+P0.x,y:ch.y+P0.y};reach(T,ch);
  // Weg: vorn etwas herab, dann quer über den Bauch nach hinten
  const P1={x:ch.x+16,y:ch.y+[6,6,12][K.v]},P2={x:ch.x+2,y:ch.y+[4,2,12][K.v]},z=pw,z1=1-z,B=(a0,a1,a2,a3)=>z1*z1*z1*a0+3*z1*z1*z*a1+3*z1*z*z*a2+z*z*z*a3;
  mh.x=B(g0.x,P1.x,P2.x,T.x);mh.y=B(g0.y,P1.y,P2.y,T.y)+Math.sin(pw*PI*3+C.ph)*2.2*b*pw*(1-pw);
  let At=A0;while(At<ga)At+=TAU;while(At>ga+TAU)At-=TAU;
  const pa=smooth(pw);ang=ga+(At-ga)*pa+Math.sin(p*PI*4+C.ph)*.2*b*pw*(1-pw);
  // freie Hand: Anfänger streckt sie nach vorn (Gegengewicht), Könner hält sie vor der Brust
  oh.x+=(16*b*pw)*offK;oh.y+=(-8*b*pw)*offK;
  if(!o.shield){oh.x+=(8-oh.x)*.55*s;oh.y+=(-50-oh.y)*.55*s;}
 }else{
  // Überblenden erst, wenn die Hand schon vorn ist (Phase > 0,46): der bisherige Bogen führt die Hand oben durchs Gesicht
  const q=cl(o.swing,0,1),c=P.contact,fd=cl((Math.abs(q-c)-P.exact)/P.spinFade,0,1),fs=fd*fd*(3-2*fd),pre=q<c;
  // bisherige Lage im Bild (ungespiegelt)
  const bx=f*(mainHand.x-ch.x),by=mainHand.y-ch.y,bA=f>0?baseAng:PI-baseAng;
  let vx,vy,vA;
  if(pre){
   // Drehung: Anfänger hängen am Anfang, dann reißt es; Könner ziehen gleichmäßig durch (Klinge eilt voraus); kurz vor
   // dem Treffer (90 % der Drehung) ist der eigene Bogen am Ziel, dann wird in die bisherige Lage übergeblendet
   const u=cl(q/c,0,1),E=Math.pow(cl(u/(K.v===1?.76:.9),0,1),1+.3*b-.1*s),th=K.th0+(K.end-K.th0)*E,M2=spinAt(K,th);
   // waagerecht: die Klinge bleibt länger hinten und taucht erst vorn durch (nicht senkrecht zwischen den Beinen)
   const thA=K.v===1?K.th0+(K.end-K.th0)*Math.pow(E,1.5):th;
   const my=M2.y+Math.sin(u*PI*4+C.ph)*2*b*Math.sin(PI*u),mA=thA-K.lag*(1-E*E)+Math.sin(u*PI*5+C.ph)*.12*b*Math.sin(PI*u);
   // waagerecht kommt von unten ins Ziel, bisher von oben: über „vorn“ überblenden (bisher als −π…0, nicht über hinten)
   let bAn=bA;if(K.v===1){while(bAn>.5)bAn-=TAU;while(bAn<-PI-1)bAn+=TAU;}
   vx=bx+(M2.x-bx)*fs;vy=by+(my-by)*fs;vA=K.v===1?bAn+(mA-bAn)*fs:bA+adiff(mA,bA)*fs;
   // freie Hand: Anfänger reißt den Arm nach außen hoch, Könner zieht ihn an die Brust
   oh.x+=(oh.x-ch.x)*.6*b*fs*offK;oh.y+=(-10*b*Math.sin(PI*u))*fs*offK;
  }else{
   // Nachschwung nach echter Zeit: Anfänger drehen über (Klinge reißt bis hinter den Rücken, Hand tief), Könner halten
   // die Klinge auf der Linie an und ziehen sofort in die Deckung; tief: bis zum Boden; zum Schluss alle in Deckung
   const r=rawOf(a,q),fin=smooth((r-.57)/.22),e=fin*(1-smooth((r-.8)/.2));
   const over=1.3*b-.5*s+[.3,-.35,.15][K.u],th=bA+over*e;
   vx=bx+(Math.cos(th)-Math.cos(bA))*26*.7;vy=by+(Math.sin(th)-Math.sin(bA))*12+(5*b+(K.u===2?7:0))*e;
   vA=th+.35*b*e;
   oh.x+=(10*b*e)*offK;oh.y+=(-6*b*e)*offK;
  }
  // zurück in Ortslage (gespiegelt wie arena.js)
  mh.x=ch.x+f*vx;mh.y=ch.y+vy;ang=f>0?vA:PI-vA;
  // zurück in die Deckung, die Klinge unten herum (über oben stünde sie im Gesicht)
  if(!pre){const r=rawOf(a,q);if(g){const k=Math.max(.9*s*smooth((r-.6)/.2),smooth((r-.8)/.2));let tg=g.angle;while(tg>ang)tg-=TAU;while(ang-tg>TAU)tg+=TAU;if(ang-tg>PI+1.2)tg+=TAU;
   mh.x+=(g.main.x-mh.x)*k;mh.y+=(g.main.y-mh.y)*k;ang+=(tg-ang)*k;}}
  if(!o.shield){oh.x+=(8-oh.x)*.5*s*fs;oh.y+=(-50-oh.y)*.5*s*fs;}
 }
 reach(mh,o.chest);ang=clearHeadSpin(mh,ang,o.chest);
 return {main:mh,off:oh,angle:ang,level:C.lv};
}
function motionSpin(a,m,C){
 // Wirbel: Anfänger drehen sich beim Laden weit weg und kippen beim Drehen nach außen, nach dem Treffer stolpern sie
 // der Klinge hinterher; Könner bleiben aufrecht über den Füßen; im Treffer (±exact) genau bisher
 const s=(C.lv-1)/9,b=1-s;let post=0,pre=0,fs=1;
 if(a.swing>0){const q=m.swing,c=P.contact,f=cl((Math.abs(q-c)-P.exact)/P.fade,0,1),r=rawOf(a,q);fs=f*f*(3-2*f);
  post=q>c?smooth((r-.58)/.12)*(1-smooth((r-.8)/.2)):0;pre=q<c?fs*Math.sin(cl(q/c,0,1)*PI):0;}
 const k=1+((.85+.5*b)-1)*fs;
 m.lean=m.lean*k-(a.wind>0?m.load*(6*b+1):0)+pre*3*b+post*(8*b-1);m.tilt=m.tilt*k-(a.wind>0?m.load*.06*b:0)+pre*.08*b+post*.07*b;
 m.head+=post*2*b-(a.wind>0?m.load*1.5*b:0);
 return m;}


// ---------------------------------------------------------------- Rumpf (figureMotion): Anfänger werfen sich hinein
KS.motion=(a,w,m)=>{
 const kind=kindOf(a);if(m.enabled){const E=evState(a,w);if(E&&!kind)return motionEvade(a,m,E);if(E&&E.tau>0)m=motionEvade(a,m,E);}/* Ausweichen (KS7); Nachlauf auch unter einem neuen Schlag */if(m.enabled&&!kind&&a._ksB?.live)return motionBlock(a,w,m);if(!m.enabled||!kind||!KS.applies(a,w,kind))return m;const C=track(a);if(!C)return m;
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
 if(kind==='spin')return motionSpin(a,m,C);
 if(kind==='overhead'){
  // Überkopf: Anfänger biegen sich beim Ausholen weit zurück und fallen nach dem Schlag mit dem Oberkörper nach vorn;
  // Könner laden aus aufrechtem Stand und bringen die Schulter mit; im Treffer (±exact) genau bisher
  let post=0,pre=0,fs=1;if(a.swing>0){const q=m.swing,c=P.contact,f=cl((Math.abs(q-c)-P.exact)/P.fade,0,1),r=rawOf(a,q);fs=f*f*(3-2*f);
   post=q>c?smooth((r-.58)/.12)*(1-smooth((r-.8)/.2)):0;pre=q<c?fs*(1-cl(q/c,0,1)):0;}
  const k=1+((.85+.5*b)-1)*fs;
  m.lean=m.lean*k-(a.wind>0?m.load*(6*b+1.2):0)-pre*5*b+post*(9*b+1.5);m.tilt=m.tilt*k-(a.wind>0?m.load*.05*b:0)+post*.07*b;m.head+=post*2.5*b-(a.wind>0?m.load*2*b:0);
  return m;}
 const k=.85+.6*b;
 let post=0;if(a.swing>0){const q=m.swing,c=P.contact;post=q>c?Math.sin(cl((q-c)/(1-c),0,1)*PI):0;}
 m.lean=m.lean*k+post*5*b;m.tilt=m.tilt*k+post*.05*b;m.head+=post*1.6*b-(a.wind>0?m.load*.8*b:0);
 return m;
};

// ---------------------------------------------------------------- Blocken mit der Waffe (KS5)
// Bisher (block-contact.js): Die Hand gleitet in gerader Linie von der Deckung zum Blockpunkt H (Klinge quer zur
// Schlagbahn), hält dort 0,3 s mit kleinem Rückstoß und kehrt in 0,22 s zurück. Hier: Weg dorthin und Lösen danach
// je Stufe; im Kontakt (±bExact) genau bisher, damit die Angriffswaffe weiter genau an der Deckung endet.
// Anfänger: reagieren spät, zucken zuerst zum Körper, reißen die Klinge in letzter Not hoch (Spitze hängt nach,
// zittert), werden vom Schlag weit zurückgedrückt, die freie Hand fliegt hoch, lösen spät. Könner: früh und knapp,
// Klinge gleich quer, kleiner Gegendruck, danach sofort Spitze zum Gegner (Ansatz zum Gegenstoß), schnell zurück.
// Richtungen (aus der Höhe der Deckung): hoch (Kopf), mittig (Rumpf), tief (Beine). Ausführungen: fest (gegenhalten),
// abgleiten (Spitze hängt, der Schlag rutscht ab), entgegen (der Schlag wird vorn abgefangen, danach weggedrückt).
function blockCur(a,o,kind='block'){const K=a._ksB||(a._ksB={pl:null,n:0,cur:null,live:null});
 if(K.pl!==o.pl){K.pl=o.pl;K.n++;K.c={dT:9,dev:0,da:0,pl:o.pl,first:o.t};K.hist=(K.hist||[]).slice(-5);K.hist.push(K.c);K.cur=pick(a,K.n+100000,kind);K.cur.n=K.n;}
 const y=(o.GL||o.H).y,dir=y<-55?0:y>-36?2:1;K.cur.dir=dir;return K.cur;}
const unit=v=>{const l=Math.hypot(v.x,v.y)||1;return {x:v.x/l,y:v.y/l};};
// Klinge drehen (Anteil k); low: nie über oben (sonst streicht die Klinge vor dem Gesicht vorbei), sondern unten herum
function rotTo(ang,to,k,low){let d=adiff(to,ang);if(low){const u=adiff(-PI/2,ang);if(Math.sign(u)===Math.sign(d)&&Math.abs(u)<Math.abs(d))d-=Math.sign(d)*2*PI;}return ang+d*k;}
// Klinge nie durch den Kopf (Kreis um (1, −65), wie oben): Spitze nach vorn wegdrehen, reicht das nicht, Hand nach vorn
function headHit(h,A,r2=156){for(let d=4;d<=38;d+=2){const x=h.x+Math.cos(A)*d-1,y=h.y+Math.sin(A)*d+65;if(x*x+y*y<r2)return true;}return false;}
function headDist(h,A){let m=1e9;for(let d=4;d<=38;d+=2){const x=h.x+Math.cos(A)*d-1,y=h.y+Math.sin(A)*d+65;m=Math.min(m,x*x+y*y);}return Math.sqrt(m);}
function blockHeadFree(h,ang,to){const hit=A=>headHit(h,A);
 // zur bisherigen Lage hin drehen (die ist frei), so bleibt es zwischen beiden und springt nicht
 const D=adiff(to,ang),sg=Math.sign(D)||1,N=Math.ceil(Math.abs(D)/.05);let n=0;while(hit(ang)&&n<N){ang+=sg*Math.min(.05,Math.abs(D)-n*.05);n++;}let m=0;while(hit(ang)&&m<24){h.x+=.6;m++;}return ang;}
const HANG=1.0,RIPOSTE=-.3;// Ziellagen der Klinge im Bild der Figur (nach vorn = +x): hängend vorn unten, Spitze zum Gegner
// Werte des Blocks zur Zeit t (Hand, Klinge, freie Hand als Abweichung, Rumpf), ohne Überblenden
function blockCurve(C,o,t){const s=(C.lv-1)/9,b=1-s,u=C.sub,dT=t-o.tc,dA=unit(o.dL),toA={x:-dA.x,y:-dA.y};
 // Drehsinn, in dem der Schlag die Klinge mitnimmt
 // steht die Klinge aufrecht, kippt sie nicht nach hinten (Spitze käme ins Gesicht): dann nur Hand zurück
 const rs=(Math.sign((-Math.sin(o.ga))*dA.x+Math.cos(o.ga)*dA.y)||1)*cl(1-(-Math.sin(o.ga)-.45)*2.2,0,1);
 const r={G:1,Ga:1,dx:0,dy:0,da:0,ox:0,oy:0,lean:0,head:0,R:0};
 if(dT<=0){
  // große Drehung der Klinge (tiefe Deckung): Anfänger kaum später, sonst müsste die Klinge am Ende in einem Bild herumspringen
  const sw=cl((Math.abs(adiff(o.ga,o.angle))-1)/1.4,0,1),bl=b*(1-.75*sw);
  const span=Math.max(.05,o.tc-o.t0),p=cl((t-o.t0)/span,0,1),st=.22*bl,ar=.7+.3*bl,x=cl((p-st)/Math.max(.05,ar-st),0,1);
  // Anfänger spät und ruckartig, Könner früh und weich ankommend
  const G=b>=s?1-Math.pow(1-Math.pow(x,1+1.2*bl),1+.4*s):1-Math.pow(1-smooth(x),1+.8*s);r.G=G;
  r.Ga=b>=s?Math.pow(G,1+.6*bl):1-Math.pow(1-G,1.5+s);// Klinge: Anfänger hängt nach, Könner gleich quer
  // große Drehung über oben (tiefe Deckung, Klinge endet nach hinten): die Klinge folgt der bisherigen Drehung (in der
  // Zeit bis zum Kontakt geht sie nicht anders herum, ohne zu springen), die Stufe zeigt sich an Hand, Arm und Rumpf
  r.sweep=sw;
  const bow=Math.sin(G*PI);
  // Anfänger zuckt zuerst zum Körper (Hand nah an die Brust), Könner holt nach vorn dem Schlag entgegen
  // hohe Deckung: Klinge steht vor dem Gesicht, die Hand weicht dort nicht zum Körper aus (Spitze käme in den Kopf)
  const hi=cl((-(o.GL?o.GL.y:-47)-50)/8,0,1);
  r.dx=(-7*bl*bow*(1-.8*hi)+3*s*bow*toA.x+4*sw*bow);r.dy=(4*b*bow+3*s*bow*toA.y);// große Drehung: Hand vor dem Körper lassen, damit die Spitze vor dem Gesicht vorbeigeht
  const late=G*(1-G)*4;r.da=Math.sin(t*41+C.ph)*.14*b*late;r.dx+=Math.sin(t*47+C.ph)*1.2*b*late;
  if(u===1){r.hang=.26*G*(1-.75*sw);r.dy-=2*G;}// abgleiten: Spitze hängt schon vorher nach vorn unten, Hand etwas höher
  if(u===2){r.dx-=toA.x*(5+3*b)*G*(1-hi);r.dy-=toA.y*(5+3*b)*G*(1-hi)-5*hi*G;}// entgegen: Hand etwas zurückgenommen (hoch: tiefer), stößt im Kontakt nach vorn
  // freie Hand: Anfänger reißt sie hoch und zur Seite (Schreck), Könner hält sie ruhig vor der Brust
  r.ox=-10*b*G;r.oy=-9*b*G;r.cx=s*G;
  r.lean=(-3.5*b+1*s)*G;r.head=-1.6*b*G;
  return r;}
 const tau=dT,relS=.32-.16*s,relD=.24-.08*s,R=smooth((tau-relS)/relD);r.R=R;r.G=1;r.Ga=1;
 // Schlag drückt: Anfänger weit zurück und bleibt dort, Könner gibt kaum nach und federt zurück
 const Pk=smooth(tau/.08)*(b+s*.35*(1-smooth((tau-.08)/.1)));
 // aufrechte Klinge: Hand eher nach unten als zum Körper gedrückt (sonst steht die Klinge vor dem Gesicht)
 const upr=cl((-Math.sin(o.ga)-.5)/.4,0,1);
 r.dx=-toA.x*(1.5+5.5*b)*Pk*(1-.9*upr);r.dy=-toA.y*(1.5+5.5*b)*Pk+(3+3*upr)*b*Pk;r.da=rs*(.12+.4*b)*Pk;
 r.dx+=Math.sin(t*39+C.ph)*1.4*b*Pk;r.da+=Math.sin(t*33+C.ph)*.08*b*Pk;
 if(u===1){const Sl=smooth(tau/.16);r.hang=(.3+.12*b)*Sl;r.dx+=toA.x*2*Sl;r.dy-=4*Sl;}// abgleiten: Spitze kippt nach vorn unten, Hand hebt, der Schlag rutscht an der Klinge ab
 if(u===2){const E=Math.sin(cl(tau/.22,0,1)*PI);r.dx+=toA.x*(3+4*s)*E;r.dy+=toA.y*(3+4*s)*E-2*E;}// entgegen: nach dem Kontakt weggedrückt
 // Könner: Spitze sofort zum Gegner (Ansatz zum Gegenstoß)
 const Rk=s*Math.sin(cl((tau-.05)/.26,0,1)*PI)*(u===2?1:.6);r.rk=Rk;r.dx+=toA.x*4*Rk;r.dy+=toA.y*2*Rk;
 r.ox=-12*b*Pk;r.oy=-11*b*Pk;r.cx=s;
 r.lean=(-(2.5+4*b)*Pk*b+1.8*Rk)*(1-R);r.head=-1.8*b*Pk*(1-R);
 return r;}
KS.blockCurve=blockCurve;
KS.blockPose=(a,w,o)=>{
 if(!KS.applies(a,w,'block'))return null;const C=blockCur(a,o),K=a._ksB,t=o.t,dT=t-o.tc;
 K.live={t0:o.t0,tc:o.tc,done:o.done,broken:o.res?.outcome==='broken',o};
 if(dT>0&&(!o.done||o.res?.outcome==='broken'))return null;// kein Kontakt oder Deckung durchschlagen: wie bisher
 // erst spät gezeichnet (Verteidiger war mitten im eigenen Schlag): weich einblenden statt springen
 const f=cl((Math.abs(dT)-P.bExact)/(dT>0?P.bFadePost:P.bFade),0,1),wf=f*f*(3-2*f)*(K.c.first>o.t0+.02?smooth((t-K.c.first)/.1):1);K.wf=wf;
 const near=o.done&&Math.abs(dT)<Math.abs(K.c.dT);if(wf<=0){if(near)Object.assign(K.c,{dT,dev:0,da:0,tc:o.tc});return null;}
 const r=blockCurve(C,o,t),g0=o.main,a0=o.angle;
 // Haltung in der Deckung (H, Klinge quer) plus Abweichung, Weg aus der Deckung dorthin
 let H={x:o.H.x+r.dx,y:o.H.y+r.dy},A=o.ga+r.da;
 const low=o.H.y>-30&&Math.cos(o.ga)<-.3;/* tiefe Deckung mit Klinge nach hinten: unten herum statt am Gesicht vorbei */
 if(r.R>0){H={x:H.x+(g0.x-H.x)*r.R,y:H.y+(g0.y-H.y)*r.R};const D=rotTo(o.ga,a0,1,low)-o.ga;let d=adiff(a0,A);if(Math.abs(D)>PI/2&&Math.sign(d)!==Math.sign(D))d+=2*PI*Math.sign(D);A=A+d*r.R;}
 let mh={x:g0.x+(H.x-g0.x)*r.G,y:g0.y+(H.y-g0.y)*r.G},ang=a0+adiff(A,a0)*r.Ga;
 if(r.sweep){ang+=adiff(o.base.angle,ang)*r.sweep;/* solange die Klinge am Kopf vorbeidreht, auch die Hand wie bisher */const z=r.sweep*smooth(1-Math.abs(adiff(ang,-1.95))/.9);mh.x+=(o.base.main.x-mh.x)*z;mh.y+=(o.base.main.y-mh.y)*z;}
 // Drehweg fest aus der Blocklage (nicht aus der laufenden Lage, sonst springt der kürzere Weg um)
 if(r.hang)ang+=(rotTo(o.ga,HANG,1,low)-o.ga)*r.hang*(1-r.R);
 if(r.rk)ang+=(rotTo(o.ga,RIPOSTE,1,low)-o.ga)*r.rk*(low?.35:.55)*(1-r.R);// tief: Spitze nur halb herum (vorn unten)
 // zeigt die Spitze nach unten, hebt die Hand (Spitze bleibt über dem Boden)
 {const sd=Math.sin(ang);if(sd>.15)mh.y-=7*smooth((sd-.15)/.85);}
 let oh={x:o.off.x+r.ox,y:o.off.y+r.oy};if(r.cx){oh.x+=(8-oh.x)*.5*r.cx;oh.y+=(-50-oh.y)*.5*r.cx;}
 const B=o.base,res={main:{x:B.main.x+(mh.x-B.main.x)*wf,y:B.main.y+(mh.y-B.main.y)*wf},off:{x:B.off.x+(oh.x-B.off.x)*wf,y:B.off.y+(oh.y-B.off.y)*wf},angle:B.angle+adiff(ang,B.angle)*wf,level:C.lv};
 headAway(res,B,wf);
 if(o.root){const R0=o.root,dx=res.main.x-R0.x,dy=res.main.y-R0.y,d=Math.hypot(dx,dy),Rm=Math.max(26.5,Math.hypot(B.main.x-R0.x,B.main.y-R0.y));if(d>Rm){res.main.x=R0.x+dx*Rm/d;res.main.y=R0.y+dy*Rm/d;}}// Armlänge
 if(near)Object.assign(K.c,{dT,dev:Math.hypot(res.main.x-B.main.x,res.main.y-B.main.y),da:Math.abs(adiff(res.angle,B.angle)),tc:o.tc});return res;
};
// Klinge nie durch den Kopf: je näher am Kopf, desto mehr wird die Klinge vom Kopf weggeschoben (stetig, ohne Sprung); streift schon die bisherige Lage den Kopf, nicht dagegen arbeiten
function headAway(res,B,wf){
 const kb=cl((headDist(B.main,B.angle)-8.5)/1.5,0,1);for(let i=0;i<6;i++){const q=kb*cl(wf*3,0,1)*cl((13-headDist(res.main,res.angle))/3,0,1);if(q<=0)break;
 // vom Kopf weg: nächster Punkt der Klinge zum Kopf, Hand und Drehung schieben ihn nach außen
 let bd=1e9,bx=0,by=0,bt=0;for(let d=4;d<=38;d+=2){const x=res.main.x+Math.cos(res.angle)*d-1,y=res.main.y+Math.sin(res.angle)*d+65,q2=x*x+y*y;if(q2<bd){bd=q2;bx=x;by=y;bt=d;}}
 const L=Math.sqrt(bd)||1,nx=bx/L,ny=by/L,sg=Math.sign(-Math.sin(res.angle)*nx+Math.cos(res.angle)*ny)||1;
 res.main.x+=nx*1.5*q;res.main.y+=ny*1.5*q;res.angle+=sg*Math.min(.12,1.5/bt)*q;}}
function motionBlock(a,w,m){const K=a._ksB,L=K.live,t=M.s?.battle?.time;if(!L||t==null||!KS.applies(a,w,L.sh?'shield':'block'))return m;
 const dT=t-L.tc;if(t<L.t0||dT>.6){K.live=null;return m;}if(dT>0&&(!L.done||L.broken))return m;
 const f=cl((Math.abs(dT)-P.bExact)/(dT>0?P.bFadePost:P.bFade),0,1),wf=f*f*(3-2*f);if(wf<=0)return m;
 const r=(L.sh?shieldCurve:blockCurve)(K.cur,L.o,t);m.lean+=r.lean*wf;m.head+=r.head*wf;m.tilt+=r.lean*.012*wf;return m;}

// ---------------------------------------------------------------- Blocken mit dem Schild (KS6)
// Bisher (block-contact.js): Die Schildhand gleitet in gerader Linie von der Deckung vor die Schlagbahn (Punkt C, je nach
// Trefferstelle Buckel, Holz oder Rand), hält dort 0,3 s mit kleinem Rückstoß (3 nach hinten) und kehrt in 0,22 s zurück;
// der Schild steht dabei immer gerade, die Waffenhand bleibt, wo sie ist. Hier je Stufe Weg, Schildlage (Kippen, schräg
// gedreht), Waffenhand und Rumpf; im Kontakt (±bExact) genau bisher (Schild gerade, Hand am bisherigen Punkt), damit die
// Angriffswaffe weiter genau am Schild endet.
// Anfänger: spät, ducken sich hinter den Schild (Kopf runter, Oberkörper zurück), Schild zuerst zu hoch zum Gesicht, oberer
// Rand kippt nach hinten; der Schlag drückt den Schild in den Körper, er wackelt, die Waffenhand fliegt nach hinten oben
// (Gleichgewicht), lösen spät. Könner: früh und knapp, kommen dem Schlag entgegen, kaum Nachgeben, danach Schild leicht
// vor und Waffe sofort zum Gegenstoß (Hand an der Hüfte, Spitze zum Gegner), schnell zurück.
// Richtungen (aus der Höhe der Deckung): hoch, mittig, tief. Ausführungen: fest (gegenhalten), schräg ablenken (Schild
// gedreht, die Klinge rutscht seitlich ab), entgegen (Schild stößt dem Schlag entgegen und drückt nach).
// Schildlage: KS.shieldLook(a) gibt Kippen (rad, + = oberer Rand zum Gegner) und Stauchung (schräg gedreht, 1 = flach)
// für arena.js (paintShield) zurück, nur im selben Kampfaugenblick.
const SHR={buckler:7,smallshield:9,roundshield:11,scutum:13,tower:15};
function shieldCurve(C,o,t){const s=(C.lv-1)/9,b=1-s,u=C.sub,dT=t-o.tc,dA=unit(o.dL),toA={x:-dA.x,y:-dA.y},dir=C.dir|0;
 const r={G:1,dx:0,dy:0,tilt:0,sq:1,mx:0,my:0,ma:0,rk:0,lean:0,head:0,R:0};
 // Schlag von oben (dA.y>0): ablenken kippt den oberen Rand zum Gegner, die Klinge rutscht nach unten ab; von unten umgekehrt
 const sg=dA.y>.15?1:dA.y<-.15?-1:(dir===2?-1:1);
 if(dT<=0){
  // ab dem Augenblick, in dem die bisherige Deckung losgeht (Reaktionszeit aus block-contact.js), sonst springt der Anfang
  const t1=o.t0+(o.delay||0),span=Math.max(.05,o.tc-t1),p=cl((t-t1)/span,0,1),st=.16*b,ar=.9+.1*b,x=cl((p-st)/Math.max(.05,ar-st),0,1);
  // Anfänger spät, dann hastig (langsamer Anfang), Könner früh und weich ankommend; beide ohne Ruck am Ende (die Zeit bis zum Kontakt ist kurz)
  const G=b>=s?Math.pow(smooth(x),1+.9*b):1-Math.pow(1-smooth(x),1+.25*s);r.G=G;
  const bow=Math.sin(G*PI),late=G*(1-G)*4;
  // Anfänger: Schild zuerst zum Körper und zu hoch vors Gesicht (bei „tief“ besonders falsch), Könner kommt von vorn
  r.dx=-5*b*bow+3*s*bow;r.dy=-(dir===2?7:dir===1?5:2)*b*bow+toA.y*2*s*bow;
  r.dx+=Math.sin(t*43+C.ph)*1.1*b*late;r.dy+=Math.sin(t*37+C.ph)*.8*b*late;
  // oberer Rand kippt beim Anfänger nach hinten (er schaut über den Rand), Könner stellt ihn dem Schlag schon entgegen
  r.tilt=-.3*b*bow+sg*.12*s*bow+Math.sin(t*39+C.ph)*.07*b*late;
  if(u===1){const k1=smooth(G/.6);r.tilt+=sg*.2*k1;r.sq=1-.26*k1;}// schräg ablenken: Schild schon im Anlauf gedreht (zum Kontakt hin blendet die Stufe ohnehin aus)
  if(u===2){r.dx-=(4-1.5*b)*bow;r.dy+=1.5*s*bow;}// entgegen: Schild erst zurückgenommen, stößt dann vor
  // Waffenhand: Anfänger lässt die Waffe sinken und nimmt sie zurück, Könner hält sie bereit
  r.mx=-3*b*G;r.my=4*b*G;r.ma=.5*b*G;
  r.lean=(-3*b+1.2*s)*G;r.head=(2.6*b-.4*s)*G;
  return r;}
 const tau=dT,relS=.3-.11*s,relD=.22-.04*s,R=smooth((tau-relS)/relD);r.R=R;
 // Schlag drückt: Anfänger weit zurück und hinunter, Schild wackelt; Könner gibt kaum nach und federt zurück
 const Pk=smooth(tau/.07)*(b+s*.3*(1-smooth((tau-.08)/.1))),wob=Math.sin(t*38+C.ph)*b*Pk;
 r.dx=-(1+6*b)*Pk+toA.x*0;r.dy=(1+3*b)*Pk;r.tilt=-(.08+.26*b)*Pk+wob*.07;r.dx+=wob*1.2;
 if(u===1){const Sl=smooth(tau/.18)*(1-.5*b);r.tilt+=sg*(.3+.12*s)*Sl;r.sq=1-.3*Sl;r.dx+=dA.x*2.5*Sl;r.dy+=dA.y*2.5*Sl;}// schräg ablenken: Schild dreht, die Klinge rutscht in Schlagrichtung weiter
 if(u===2){const E=Math.sin(cl(tau/.24,0,1)*PI);r.dx+=(2.5+5*s)*E;r.dy+=toA.y*2*E-1.5*s*E;r.tilt+=.14*s*E;}// entgegen: Schild drückt nach (oberer Rand voran)
 // Könner: danach sofort zum Gegenstoß (Schild leicht vor, Waffe an der Hüfte, Spitze zum Gegner)
 const Rk=s*Math.sin(cl((tau-.04)/.3,0,1)*PI);r.rk=Rk;r.dx+=2*Rk;
 // Anfänger: die Deckung der Waffenhand bricht zusammen (Hand sackt zurück und hinunter, Spitze fällt nach vorn unten)
 r.mx=-3*b-3*b*Pk;r.my=4*b+3*b*Pk;r.ma=.5*b+.5*b*Pk;
 r.lean=(-(2+4*b)*b*Pk+2*Rk)*(1-R);r.head=(2.8*b*Pk-.4*s)*(1-R);r.tilt*=1-R;r.sq=1+(r.sq-1)*(1-R);// beim Lösen wieder gerade
 return r;}
KS.shieldCurve=shieldCurve;
const RIP={x:4,y:-38,a:-.12};// Gegenstoß-Lage der Waffenhand: an der Hüfte, Klinge fast waagerecht zum Gegner
// o: {pl,GL,Ct (Schildpunkt im Kontakt, ohne Rückstoß),base,main,off,angle,t,t0,tc,delay (Reaktion bisher),tip (Länge bis zur Spitze),done,res,dL,root (Schildschulter),mroot,busy,sid}
KS.shieldPose=(a,w,o)=>{
 if(!KS.applies(a,w,'shield'))return null;const C=blockCur(a,o,'shield'),K=a._ksB,t=o.t,dT=t-o.tc;
 K.live={t0:o.t0,tc:o.tc,done:o.done,broken:o.res?.outcome==='broken',o,sh:true};a._ksSh=null;
 if(dT>0&&(!o.done||o.res?.outcome==='broken'))return null;// kein Kontakt oder Deckung durchschlagen: wie bisher
 // erst spät gezeichnet (Verteidiger war mitten im eigenen Schlag): weich einblenden; in der Vorführung (Editor springt im Takt) nicht
 const f=cl((Math.abs(dT)-P.bExact)/(dT>0?P.bFadePost:P.bFade),0,1),wf=f*f*(3-2*f)*(K.c.first>o.t0+(o.delay||0)+.02&&!o.pl?.demo?smooth((t-K.c.first)/.1):1);K.wf=wf;
 const near=o.done&&Math.abs(dT)<Math.abs(K.c.dT);if(wf<=0){if(near)Object.assign(K.c,{dT,dev:0,da:0,tc:o.tc});return null;}
 const r=shieldCurve(C,o,t),o0=o.off,Ct=o.Ct,B=o.base;
 // Schildhand: Weg aus der Deckung zum Schildpunkt plus Abweichung, nach dem Halten zurück in die Deckung
 let oh={x:o0.x+(Ct.x-o0.x)*r.G+r.dx,y:o0.y+(Ct.y-o0.y)*r.G+r.dy};
 if(r.R>0){oh.x+=(o0.x-oh.x)*r.R;oh.y+=(o0.y-oh.y)*r.R;}
 // Schild nie in den Boden (unterer Rand über den Füßen)
 const rad=(SHR[o.sid]||10)*(o.sid==='tower'?1.35:1.05),floor=Math.max(B.off.y,-rad-3);if(oh.y>floor)oh.y=floor;
 // Waffenhand (nur wenn der Verteidiger nicht selbst schlägt)
 let mh={x:o.main.x,y:o.main.y},ang=o.angle;
 if(!o.busy){const k=1-r.R;mh.x+=r.mx*k;mh.y+=r.my*k;ang+=r.ma*k;
  if(r.rk>0){const q=r.rk*k;mh.x+=(RIP.x-mh.x)*q;mh.y+=(RIP.y-mh.y)*q;ang+=adiff(RIP.a,ang)*q;}
  // Spitze nie in den Boden: Klinge zur Waagerechten drehen
  {const BL=Math.max(34,o.tip||0),gy=-4;if(mh.y+Math.sin(ang)*BL>gy){const lim=Math.asin(cl((gy-mh.y)/BL,-1,1)),c=Math.cos(ang);ang=Math.atan2(Math.sin(ang),c);ang=c>=0?Math.min(ang,lim):Math.max(ang,PI-lim);}}}
 const res={main:{x:B.main.x+(mh.x-B.main.x)*wf,y:B.main.y+(mh.y-B.main.y)*wf},off:{x:B.off.x+(oh.x-B.off.x)*wf,y:B.off.y+(oh.y-B.off.y)*wf},angle:B.angle+adiff(ang,B.angle)*wf,level:C.lv};
 headAway(res,B,wf);
 if(o.mroot){const R0=o.mroot,dx=res.main.x-R0.x,dy=res.main.y-R0.y,d=Math.hypot(dx,dy),Rm=Math.max(26.5,Math.hypot(B.main.x-R0.x,B.main.y-R0.y));if(d>Rm){res.main.x=R0.x+dx*Rm/d;res.main.y=R0.y+dy*Rm/d;}}
 if(o.root){const R0=o.root,dx=res.off.x-R0.x,dy=res.off.y-R0.y,d=Math.hypot(dx,dy),Rm=Math.max(26.5,Math.hypot(B.off.x-R0.x,B.off.y-R0.y));if(d>Rm){res.off.x=R0.x+dx*Rm/d;res.off.y=R0.y+dy*Rm/d;}}
 // Schildlage: vor dem Kontakt länger ausblenden (Kippen und Drehen sollen nicht in wenigen Bildern zurückspringen)
 {const fl=cl((Math.abs(dT)-P.bExact)/(dT>0?P.bFadePost:.15),0,1),wl=Math.min(wf,fl*fl*(3-2*fl));a._ksSh={t,tilt:r.tilt*wl,sq:1+(r.sq-1)*wl};}
 if(near)Object.assign(K.c,{dT,dev:Math.hypot(res.off.x-B.off.x,res.off.y-B.off.y)+Math.hypot(res.main.x-B.main.x,res.main.y-B.main.y),da:Math.abs(adiff(res.angle,B.angle))+Math.abs(a._ksSh.tilt)+Math.abs(1-a._ksSh.sq),tc:o.tc});return res;
};
// Schildlage für arena.js (paintShield): nur im selben Augenblick, sonst gerade
KS.shieldLook=a=>{const L=a._ksSh,t=M.s?.battle?.time;return L&&t!=null&&L.t===t?L:null;};

// ---------------------------------------------------------------- Ausweichen (KS7)
// Bisher (sim.js, arena.js): Satz quer zum Angreifer in 0,22 s (T.dodgeTime), der Rumpf springt um 5 zurück, die Füße
// heben ab (vorderer 6, hinterer 2,5) und setzen wieder auf, die Arme bleiben in der Deckung. Ort, Dauer, Erfolg und
// Kampfzufall bleiben (nur Grafik); hier je Stufe Körper, Beine und Arme. Richtungen (nach dem Schlag, der kommt):
// abducken (Hieb, Wirbel: unter dem Schlag weg), wegdrehen (Stich: Oberkörper aus der Stoßlinie), Satz zur Seite
// (Überkopfschlag: aus der Bahn springen). Ausführungen: weit, knapp, lauernd (Spitze bleibt auf dem Gegner).
// Anfänger: reagieren spät und reißen dann, zu tief und zu weit, Kopf weg, freier Arm über den Kopf oder rudernd,
// Waffe weg vom Gegner, landen schwer und fangen sich erst danach (Nachlauf nach echter Kampfzeit). Könner: sofort,
// gerade so weit wie nötig, Kopf und Spitze bleiben beim Gegner, landen in der Deckung.
// Treffer bleibt genau: trifft der Schlag doch (a.taken ändert sich während des Ausweichens), gilt ab diesem Bild genau
// die bisherige Haltung (so sitzt der Treffpunkt wie bisher, die Nahaufnahme zeigt dasselbe), ohne Nachlauf.
const EVTECH={slash:0,spin:0,thrust:1,overhead:2};
const evNow=a=>a._ksClock??M.s?.battle?.time??0;
const evTail=C=>{const b=1-(C.lv-1)/9;return .07+.3*b+(C.sub===0?.06:0);};
function evDir(a,C){if(a._ksDir!=null)return a._ksDir|0;const B=M.s?.battle;let best=null,bd=1e9;
 for(const t of B?.actors||[]){if(t===a||t.team===a.team||t.target!==a.id||!(t.wind>0||t.swing>0))continue;const d=Math.hypot(t.x-a.x,t.y-a.y);if(d<bd){bd=d;best=t;}}
 const k=best?EVTECH[best.wind>0?best.technique:best.swingKind]:undefined;return k!=null?k:Math.floor(hash(C.n*131+7)*3);}
// Zustand je Bild (Haltung, Rumpf und Beine fragen im selben Bild; einmal gerechnet)
function evState(a,w){if(!KS.applies(a,w,'dodge')||a.g?.dead||a.down||a.fallTimer>0||a.kneeTimer>0||a.jumpTimer>0){if(a._ksE){a._ksE.tEnd=null;a._ksE.st=null;a._ksE.key=null;}return null;}
 if(!a._ksE&&!(a.dodgeTimer>0))return null;// Merker erst beim ersten Ausweichen
 const t=evNow(a),dT=a.dodgeTimer>0?a.dodgeTimer:0,K=a._ksE||(a._ksE={n:0,dn:null,pd:0,cur:null,tEnd:null,taken:0,hit:false,key:null,st:null});
 const key=t+'|'+dT;if(K.key===key)return K.st;K.key=key;
 const DT=a._ksDodgeTime||M.T?.dodgeTime||.22;
 if(dT>0){
  if(!K.cur||a.dodges!==K.dn||dT>K.pd+1e-6){K.dn=a.dodges;K.n++;K.cur=pick(a,K.n+200000,'dodge');K.cur.dir=evDir(a,K.cur);K.taken=a.taken||0;K.hit=false;K.tEnd=null;}
  if((a.taken||0)!==K.taken)K.hit=true;K.pd=dT;
  return K.st=K.hit?null:{C:K.cur,p:cl(1-dT/DT,0,1),tau:0,t,dT};}
 if(K.pd>0){K.pd=0;if(!K.hit&&K.cur)K.tEnd=t;}
 if(K.tEnd!=null&&K.cur){const tau=t-K.tEnd;if(tau>=0&&tau<evTail(K.cur))return K.st={C:K.cur,p:1,tau,t,dT:0};K.tEnd=null;}
 return K.st=null;}
KS.evState=evState;
// Werte je Stufe, Richtung, Ausführung zur Zeit (p: Anteil des Ausweichens, tau: Zeit danach)
function evCurve(C,p,tau,t){const s=(C.lv-1)/9,b=1-s,u=C.sub,d=C.dir|0,A=[1.25,.7,.95][u];
 const lag=.12*b,pk=(u===1?.36:.48)+.14*b,rest=(u===1?.36:.58)*b;
 const x=cl((p-lag)/Math.max(.05,(pk-lag)),0,1),rise=b>s?1-Math.pow(1-x,1.4+.6*b):smooth(x),fall=smooth((p-pk)/(1-pk));
 const TL=evTail(C),fade=tau>0?1-smooth(tau/TL):1;
 let E=tau>0?rest*fade:rise*(1-(1-rest)*fall);
 // Satz zur Seite: Flug (F) und Landen (L); Anfänger springen hoch und landen schwer, Könner flach und weich
 const F=tau>0?0:Math.sin(PI*smooth((p-lag)/(.9-lag))),L0=smooth((p-.58)/.34),L=tau>0?(1-s)*fade:L0*(1-s*smooth((p-.86)/.14));
 const wb=Math.sin(t*21+C.ph)*b,r={E,F,L,lift:0,lean:0,tilt:0,head:0,feet:{l:{x:0,y:0,toe:0},r:{x:0,y:0,toe:0}}},fl=r.feet.r,rl=r.feet.l;
 const step=tau>0?0:Math.sin(PI*x);// Fuß hebt beim Setzen kurz ab
 if(d===0){const Al=Math.min(A,1.1);r.lift=(14-3*b)*Al*E;r.lean=(3+5*b)*Al*E;r.tilt=(.02+.07*b)*Al*E;r.head=(1.5+3*b)*E;// Könner: in die Knie, Rücken gerade, Blick vorn; Anfänger: knickt in der Hüfte ein, Kopf weg
  fl.x=(1+2*b)*A*E;fl.y=-(1.5+2.5*b)*step;fl.toe=-.2*step;rl.x=-(1+2.5*b)*A*E;rl.toe=.15*b*E;}
 else if(d===1){r.lift=(2+2*b)*E;r.lean=-(4+8*b)*A*E;r.tilt=-(.16-.05*b)*A*E;r.head=-1.5*b*E;// Könner: ganzer Körper gerade nach hinten aus der Stoßlinie; Anfänger: biegt sich im Kreuz zurück
  rl.x=-(3+5*b)*A*E;rl.y=-(1+3*b)*step;rl.toe=-.15*step;fl.x=-(1+2*b)*A*E;fl.toe=-.28*b*E;}
 else{const lf=-(2.5+2*b)*A*F;/* Flugzeit nur 0,22 s: flacher Satz, Höhe vor allem aus dem Anziehen der Beine */r.lift=lf+(3+5*b)*Math.min(A,1.1)*L;r.lean=-(1+2*b)*A*F+(1+5*b)*A*L;r.tilt=-.03*b*F+.07*b*L;r.head=2*b*L;
  fl.y=lf-(3+1.5*b)*F;rl.y=lf-(2.5+2*b)*F;fl.x=(1+4*b)*F+3*b*L;rl.x=-(1+5*b)*F-3*b*L;fl.toe=-.3*F;rl.toe=-.2*F;
  r.E=Math.max(E,F*.9,L);}
 r.lean+=wb*2*r.E;r.wb=wb;return r;}
KS.evCurve=evCurve;
// Beine und Höhe des Körpers (Haken in arena.js): Abweichung zu den bisherigen Füßen, Körper tiefer/höher
KS.evade=(a,w)=>{const S=evState(a,w);if(!S)return null;const r=evCurve(S.C,S.p,S.tau,S.t),f={l:{...r.feet.l},r:{...r.feet.r}};
 if(S.dT>0){// bisherige Füße (arena.js) herausrechnen
  const pb=cl(1-S.dT/.24,0,1),air=Math.sin(pb*PI),lead=(a.side||1)>0?'r':'l';
  for(const k of ['l','r']){const mine=k===lead;f[k].x-=mine?-air*7:air*5;f[k].y-=-air*(mine?6:2.5);f[k].toe-=-.3*air*(mine?1:.5);}}
 return {lift:r.lift,feet:f,level:S.C.lv};};
// Rumpf: bisheriger Sprung des Rumpfs (−5) wird durch den eigenen Verlauf ersetzt
function motionEvade(a,m,S){const r=evCurve(S.C,S.p,S.tau,S.t);m.lean+=(S.dT>0?5:0)+r.lean;m.tilt+=r.tilt;m.head+=r.head;return m;}
// Arme: Ziellagen für Anfänger (b) und Könner (s) je Richtung, gewichtet mit dem Verlauf
function poseEvade(a,w,o,S,mainHand,offHand,weaponAngle){const C=S.C,s=(C.lv-1)/9,b=1-s,u=C.sub,d=C.dir|0,r=evCurve(C,S.p,S.tau,S.t);
 const ch=o.chest||{x:0,y:-50},g0=mainHand,ga=weaponAngle,o0=offHand,AIM=-.3,W=Math.min(1,r.E),sh=o.shield;
 let Tb,Tm,aB,aM,Ob,Om;
 if(d===0){Tb={x:ch.x+3,y:ch.y+12};aB=.9;Tm={x:g0.x,y:g0.y};aM=ga+adiff(AIM,ga)*.4;Ob={x:ch.x+4,y:ch.y-21};Om={x:ch.x+8,y:ch.y};}
 else if(d===1){Tb={x:g0.x+7,y:g0.y-9};aB=-1.3;Tm={x:g0.x-3,y:g0.y+1};aM=AIM;Ob={x:ch.x+13,y:ch.y-3};Om={x:ch.x-11,y:ch.y+12};}
 else{Tb={x:g0.x+4,y:g0.y-10};aB=-.95;Tm={x:g0.x,y:g0.y+2};aM=ga+adiff(AIM,ga)*.5;Ob={x:ch.x-13,y:ch.y-15};Om={x:ch.x+7,y:ch.y+1};}
 if(u===2){aM=AIM;Om={x:ch.x+8,y:ch.y-2};}// lauernd: Spitze auf dem Gegner, freie Hand in der Deckung
 const T={x:Tb.x+(Tm.x-Tb.x)*s,y:Tb.y+(Tm.y-Tb.y)*s},aT=aB+adiff(aM,aB)*s,O={x:Ob.x+(Om.x-Ob.x)*s,y:Ob.y+(Om.y-Ob.y)*s};
 const mh={x:g0.x+(T.x-g0.x)*W,y:g0.y+(T.y-g0.y)*W};let ang=ga+adiff(aT,ga)*W+Math.sin(S.t*37+C.ph)*.2*b*W;
 if(u===2)ang+=adiff(AIM,ang)*.5*W*b;// auch Anfänger versuchen es (halb)
 const ok=sh?.7:1,oh={x:o0.x+(O.x-o0.x)*W*ok,y:o0.y+(O.y-o0.y)*W*ok+r.wb*2*W};
 reach(mh,ch);{const rx=ch.x-9,ry=ch.y+1,dx=oh.x-rx,dy=oh.y-ry,dd=Math.hypot(dx,dy);if(dd>27){oh.x=rx+dx/dd*27;oh.y=ry+dy/dd*27;}}
 // Spitze nie in den Boden (Boden im Bild der Figur bei −Senkung): Klinge zur Waagerechten drehen, sonst Hand heben
 {const gy=-(Math.max(0,r.lift)+1)-3,BL=34;if(mh.y+Math.sin(ang)*BL>gy){const m=cl((gy-mh.y)/BL,-1,1),lim=Math.asin(m),c=Math.cos(ang);ang=Math.atan2(Math.sin(ang),c);if(c>=0)ang=Math.min(ang,lim);else ang=ang>0?Math.max(ang,PI-lim):ang;if(mh.y+Math.sin(ang)*BL>gy+.01)mh.y=gy-Math.sin(ang)*BL;}}
 // Klinge nie durch den Kopf (Kopf um Brust + (1, −16), mit dem eigenen Nicken): zur Deckung hin drehen, sonst Hand vor
 const hx=ch.x+1,hy=ch.y-16+r.head,hit=A=>{for(let q=4;q<=38;q+=2){const X=mh.x+Math.cos(A)*q-hx,Y=mh.y+Math.sin(A)*q-hy;if(X*X+Y*Y<121)return true;}return false;};
 if(hit(ang)){const D=adiff(ga,ang),n=Math.ceil(Math.abs(D)/.05);for(let i=1;i<=n&&hit(ang);i++)ang+=Math.sign(D)*Math.min(.05,Math.abs(D)-(i-1)*.05);for(let i=0;i<24&&hit(ang);i++)mh.x+=.6;}
 return {main:mh,off:oh,angle:ang,level:C.lv,evade:true};}

// ---------------------------------------------------------------- Bewegungs-Dateien (Wunsch Thomas 14.12.2026: parallel bauen)
// Ab KS8 bekommt jede Bewegung eine EIGENE Datei in dist/koennen/ (aufstehen.js, tritt.js, schildstoss.js, abstechen.js,
// kampfschritt.js …), die sich hier mit KS.plug('<id>',{…}) einträgt. Dann ändert ein Bewegungs-Chat nur seine eigene
// Datei und seinen eigenen Test; diese Datei, arena.js und der Editor bleiben unberührt. Alle Haken gehen über die
// vorhandenen Stellen in arena.js (Arme: KS.pose, Rumpf: KS.motion, Höhe und Füße: KS.evade) und den Editor (def.editor).
// Eintrag (alles außer name freiwillig):
//  name, SUB:[3 Ausführungen], DIR:[Richtungen], spear:true (auch Speer/Dreizack),
//  skill(a) → 0–100 (Können dieser Bewegung; ohne: Mittel aus Kraft/Gewandtheit… siehe skillOf),
//  pose(a,w,o,mainHand,offHand,angle) → {main,off,angle}|null   (Arme, o wie bei KS.pose)
//  motion(a,w,m) → m                                            (Rumpf: lean, tilt, head, …)
//  body(a,w) → {lift,feet:{l,r}}|null                           (Körperhöhe und Füße)
//  editor:{label, count, layout:{dx,foe}, params(T), drive(ctx), current(a)}  (Könnensstufen-Editor, siehe koennen-editor.js)
// Hilfen für die Dateien: KS.lib = {cl, hash, pick, PI, adiff}. pick(a,n,kind) wählt je Ausführung Stufe/Abweichung/Variante
// wie beim Hieb (eigener Darstellungszufall, nie Kampfzufall); jede Datei führt ihren eigenen Zähler n am Kämpfer (a._ks<Name>).
KS.plugins={};
KS.lib={cl,hash,pick,PI,adiff:(x,y)=>Math.atan2(Math.sin(x-y),Math.cos(x-y))};
KS.plug=(id,def)=>{if(!id||!def)return;KS.plugins[id]={id,...def};MOVES[id]={name:def.name||id,SUB:def.SUB||SUB,DIR:def.DIR||['—'],spear:!!def.spear,plugin:true};};
const plugList=()=>Object.values(KS.plugins);
{const poseB=KS.pose;KS.pose=(a,w,o,mh,oh,ang)=>{const r=poseB(a,w,o,mh,oh,ang);if(r)return r;
  for(const p of plugList()){if(!p.pose||!KS.applies(a,w,p.id))continue;try{const q=p.pose(a,w,o,mh,oh,ang);if(q)return q;}catch(e){KS.lastError=e;}}return null;};}
{const motB=KS.motion;KS.motion=(a,w,m)=>{m=motB(a,w,m);if(!m.enabled)return m;
  for(const p of plugList()){if(!p.motion||!KS.applies(a,w,p.id))continue;try{m=p.motion(a,w,m)||m;}catch(e){KS.lastError=e;}}return m;};}
{const evB=KS.evade;KS.evade=(a,w)=>{const r=evB?evB(a,w):null;if(r)return r;
  for(const p of plugList()){if(!p.body||!KS.applies(a,w,p.id))continue;try{const q=p.body(a,w);if(q)return q;}catch(e){KS.lastError=e;}}return null;};}
{const skB=KS.skillOf;KS.skillOf=(a,kind)=>{const p=KS.plugins[kind];if(p?.skill){try{return +p.skill(a)||0;}catch{return 0;}}return skB(a,kind);};}

// ---------------------------------------------------------------- für den Editor
KS.reset=()=>{KS.stats={swings:0,own:0,up:0,down:0};};
KS.currentEvade=a=>{const K=a._ksE;return K&&K.st?K.cur:null;};
KS.describe=C=>C?`Stufe ${C.lv}${C.dev?` (eigene ${C.base}, ${C.dev>0?'+':''}${C.dev})`:''} · ${(MOVES[C.kind]||MOVES.slash).SUB[C.sub]}`:'';
})();
