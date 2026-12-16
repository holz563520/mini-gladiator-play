'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN · Kampfschritt und Gehen nach Stufe (KS12 aus KOENNEN_FAHRPLAN.md) · eigene Datei
// (Regel 6), trägt sich mit KS.plug('step',…) ein. Nur Grafik: Tempo, Weg, Schrittlänge, Gangart, Kampfzufall bleiben.
// Geladen im Könnensstufen-Editor und seit KS15 im Spiel (koennen-spiel.js). Kein Haken in arena.js nötig (Rumpf über
// KS.motion, Höhe und Füße über KS.evade/body, Arme über KS.pose).
//
// Bisher: alle gehen, schreiten, umkreisen und stehen gleich (gangarten.js bzw. arena.js stepPose, Kampfstellung mit
// festen Füßen 14/−13, ruhiges Atmen aus Erschöpfung). Jetzt je Stufe:
// Richtungen (Gangart, im Spiel aus a.gaitW bzw. dem Zustand gemischt, nie umgeschaltet): Stehen (kampfbereit), Gehen,
// Kampfschritt vor, Seitschritt / Umkreisen, Rückwärts. Ausführungen: geduckt, aufrecht, federnd (auf den Ballen).
// Anfänger: stehen schmal und steif, Gewicht auf den Fersen, Oberkörper zurück, Waffe hängt und zittert, schweres
// schnelles Atmen, trippeln im Stehen nervös nach; schreiten mit hohen, stampfenden Schritten, wippen auf und ab, Kopf
// nickt mit; im Seitschritt hüpfen sie und die Füße kommen zusammen, rückwärts lehnen sie sich zurück und stolpern ab und
// zu. Könner: breiter, tiefer Stand, Knie gebeugt, leicht vor, Waffe ruhig auf der Linie, langsames Atmen; gleiten flach
// und ohne Wippen, rückwärts bleiben sie vorgelehnt.
// Füße rutschen nie: Schrittlänge und Takt kommen weiter aus dem gelaufenen Weg (sim.js), die Datei verändert nur die
// Höhe des schwingenden Fußes, feste Versätze der Füße, die Fußneigung (Ferse hebt sich, Spitze bleibt) und den Körper.
// Treffer bleibt genau: im Ausholen blendet alles bis 40 % aus, im Schlag, Block, Ausweichen, Tritt, Schildstoß, Sturz,
// Taumeln usw. ist nichts aktiv; danach weich wieder ein (0,35 s).
// KS13b (Schleifenuhr, nur mit P.loop, gesetzt von koennen-bildfolgen.js): damit dieselbe ruhige Haltung immer gleich aussieht
// und als kurze Bildfolgen-Schleife wiederverwendet werden kann, ersetzt die Schritt-Phase die Uhr: im Gehen läuft alles, was
// sonst nach der Uhr schwingt (Atmen, Zittern, Stolpern), im Takt von zwei Doppelschritten (Frequenzen auf ganze Vielfache
// gerundet), im Stehen in einer festen Schleife von rund 3 s (ganze Atemzüge). Dasselbe gilt für das Atmen, Wiegen und Zittern
// aus arena.js (figureMotion nach Uhr): es wird hier gegen die Schleifenuhr getauscht (Erschöpfung in Vierteln). Das nervöse
// Nachtrippeln bleibt nach der echten Uhr (nicht wiederholt) und wird nie in eine Schleife gelegt. Ohne P.loop wie bisher.
// KS13c: Laufen, Sprinten und gemischte Gangarten: Schleifenlänge aus dem Takt der gemischten Gangart (cadW, wie gangarten.js),
// damit Atmen und Zittern beim Laufen im richtigen Tempo bleiben (bisher Takt der vorherrschenden Gangart mit Stufen).
// =====================================================================================================
(()=>{const M=window.MG,KS=M?.skillMoves;if(!KS?.plug)return;const {cl,hash,pick,PI,adiff}=KS.lib;
const TAU=PI*2,sm=x=>{x=cl(x,0,1);return x*x*(3-2*x);},mix=(x,y,k)=>x+(y-x)*k;
// Vorschläge (Regel 11): weiches Einblenden nach anderen Bewegungen (s), Ausblenden im Ausholen (Anteil), Stufenwechsel (s)
const P={fadeIn:.35,windOut:.4,blend:.35,loop:0,standT:3.2};
const DIRN=['Stehen (kampfbereit)','Gehen','Kampfschritt vor','Seitschritt / Umkreisen','Rückwärts'],SUBN=['geduckt','aufrecht','federnd'];
const MODES=['stand','walk','guard','side','back'];
const OK=new Set(['idle','guard','move','circle','flank','retreat']);
const nowOf=a=>a._ksClock??M.s?.battle?.time??0;
// wie arena.js stepPose (Fuß fest am Boden oder in der Luft)
function stepPose(phase,pace=0,run=0){const cycle=((phase%TAU)+TAU)%TAU/TAU,support=.72-cl(pace,0,1)*.08-cl(run,0,1)*.24,planted=cycle<support;
 const u=planted?cycle/support:(cycle-support)/(1-support);return {lift:planted?0:4*u*(1-u),planted,u,landing:planted&&u<.16?4*(u/.16)*(1-u/.16):0};}
// andere Bewegung läuft (dann nichts tun; Ausholen gesondert: blendet aus)
function busy(a){return a.swing>0||a.kickTimer>0||a.postKickPose>0||a.shieldBashTimer>0||a.dodgeTimer>0||a.jumpTimer>0||a.fallTimer>0||a.down||a.kneeTimer>0||a.stagger>0||a.block||a.guardTime>0||a.netTimer>0||a.warCry>0||a.sandKick>0||a.riseHold>0||a.wipeTimer>0||a.mercyTimer>0||a.grabbedBy||a.rearFinish||a.finishPush||a.stowed||a.lift||a.lieWarp||a.draggedBy||!(a.wind>0)&&!OK.has(a.state)&&!(P.loop&&a.state==='charge');}/* KS13c: Ansturm (wie Sprinten gezeichnet) nur mit Schleifenuhr; die Datei trägt dort nichts bei (reines Laufen), nur die Schleifenuhr */
// Anteile der Gangarten (im Spiel gemischt wie gangarten.js; ohne Modul aus dem Zustand)
function weights(a){const W={stand:0,walk:0,guard:0,side:0,back:0};const mv=a.moveSpeed>1.5;
 if(!mv){W.stand=1;return {W,mv,run:0};}
 const G=a.state==='charge'?{sprint:1}:a.gaitW;let run=0;
 if(G&&!a.gaitOff&&M.gait?.active){run=cl((G.jog||0)+(G.sprint||0),0,1);W.walk=(G.walk||0)+(G.stand||0);W.guard=G.guard||0;W.side=G.side||0;W.back=G.back||0;}
 else{const st=a.state;if(st==='retreat'||(a.gaitForward??1)<-.3)W.back=1;else if(st==='circle'||st==='flank')W.side=1;else W.walk=1;}
 const s=W.walk+W.guard+W.side+W.back||1;for(const k of MODES)W[k]=W[k]/s*(1-run);return {W,mv,run};}

// ---------------------------------------------------------------- je Bewegung: Wahl und Zustand im Bild
function sState(a,w){
 const K=a._ksSchritt||(a._ksSchritt={n:0,cur:null,prev:null,tSw:-1e9,dom:-1,busyT:-1e9,key:null,st:null});
 const now=nowOf(a);
 if(!KS.applies(a,w,'step')||a.g?.dead||busy(a)){K.busyT=now;K.key=null;return K.st=null;}
 const key=now+'|'+(a.moveSpeed||0)+'|'+(a.phase||0)+'|'+(a.wind||0)+'|'+a._ksSub+'|'+a._ksLevel+'|'+a.state+'|'+P.loop+'|'+(a._sfNow??'');
 if(K.key===key)return K.st;K.key=key;
 const {W,mv,run}=weights(a);let dom=0,best=-1;MODES.forEach((m,i)=>{if(W[m]>best+.1){best=W[m];dom=i;}});
 if(K.dom!==dom&&(best>.55||!K.cur)||!K.cur||a._ksSub!=null&&K.cur&&a._ksSub!==K.cur.sub||a._ksLevel!=null&&K.cur&&KS.levelOf(a,'step')!==K.cur.base){
  K.n++;const C=pick(a,K.n+500000,'step');C.dir=dom;if(K.cur&&now-K.tSw<P.blend*4){K.prev=K.cur;K.tSw=now;}else{K.prev=K.cur;K.tSw=K.cur?now:-1e9;}K.cur=C;K.dom=dom;}
 let k=sm((now-K.busyT)/P.fadeIn);
 if(a.wind>0){const wm=a.windMax||.3,el=cl(wm-a.wind,0,wm);k=sm((now-el-K.busyT)/P.fadeIn)*(1-sm(el/(wm*P.windOut)));}
 if(a._ksFade!=null)k*=1-sm((now-a._ksFade)/P.fadeIn);/* KS15 (koennen-spiel.js): Abschalten mitten im Kampf blendet aus */
 const u=K.prev?sm((now-K.tSw)/P.blend):1;
 const St={C:K.cur,Cp:K.prev,u,W,mv,run,k,now,ph:a.phase||0,dom:K.dom,best};St.L=loopOf(a,St);return K.st=St;}
// ---------------------------------------------------------------- KS13b Schleifenuhr (nur P.loop)
// th: Winkel in der Schleife (0 … 2π), Tl: Länge der Schleife in s (zum Runden der Frequenzen), ph: fester Versatz je Kämpfer
// (statt des Zufalls je Wahl), shuf: Nachtrippeln läuft gerade (dann keine Schleife)
const fatOf=a=>cl(Math.max((a.g?.fatigue||0)/100,1-(a.energy??100)/55),0,1);
// Atemtakt von arena.js (breathing: 2,5 + Anstrengung · 6,5 rad/s), Anstrengung in 1/32; Schleife = ganze Atemzüge, damit die
// Schleifenbilder im Stehen genau zur Figurenuhr passen (die Figurenuhr läuft dort weiter, Bild = Uhr modulo Schleifenlänge)
function strainOf(a){const g=a.g;if(!g)return 0;const hurt=cl((100-(M.health?.(g)??100))/65,0,1),tired=cl(Math.max((g.fatigue||0)/100,1-(a.energy??100)/(65+(g.stats?.stamina||0)*1.15)),0,1);return Math.max(hurt,tired,(100-(g.blood??100))/85);}
function loopOf(a,St){if(!P.loop)return null;const s=(St.C.lv-1)/9,ph=hash(((a.seed??a.index??0)*2654435761+977)|0)*TAU,sq=Math.round(cl(strainOf(a),0,1)*32),Tb=TAU/(2.5+sq/32*6.5);
 if(St.mv){// eine Schleife = zwei Doppelschritte; die Figurenuhr der Schleifenbilder läuft in ganzen Atemzügen mit (leicht schneller oder langsamer atmen beim Gehen)
  const m=MODES[St.dom]||'walk',Tn=2/cadW(a,m==='stand'?'walk':m),Tl=Math.max(1,Math.round(Tn/Tb))*Tb,q=4*PI,th=(((St.ph%q)+q)%q)/2;return {th,Tl,ph,sq,mv:true,mode:m};}
 const Tl=Math.max(1,Math.round(Math.max(P.standT,TAU/mix(5.8,2.4,s))/Tb))*Tb,clk=a._sfNow??St.now,th=TAU*((((clk/Tl)%1)+1)%1);return {th,Tl,ph,sq,mv:false,mode:'stand'};}
// Winkel einer Schwingung mit Kreisfrequenz w (rad/s): mit Schleifenuhr ganzzahlig viele Schwingungen je Schleife
const angL=(St,w)=>{const L=St.L;return L?Math.max(1,Math.round(w*L.Tl/TAU))*L.th:w*St.now;};

// ---------------------------------------------------------------- Verlauf je Stufe, Gangart, Ausführung
// Rückgabe je Einheit (wird mit k gewichtet): Körper (lift, lean, tilt, head, breath), Füße {x,y,toe}, Arme als Ziel
// relativ zur Brust (mT/oT, mit Zugkraft mk/ok, unabhängig von der bisherigen Armhaltung) und Waffenwinkel an/ak.
function lookOne(C,St,a,w){
 const s=(C.lv-1)/9,b=1-s,u=C.sub,lo=u===0?1:0,up=u===1?1+1.2*s:0,spr=u===2?1:0,now=St.now,L=St.L,ph=L?L.ph:C.ph,W=St.W;
 const R={lift:0,lean:0,tilt:0,head:0,breath:0,fl:{x:0,y:0,toe:0},fr:{x:0,y:0,toe:0},mT:{x:0,y:0},mk:0,oT:{x:0,y:0},ok:0,an:0,ak:0,jit:0};
 const add=(o,k)=>{for(const q of ['lift','lean','tilt','head','breath','mk','ok','ak','jit'])R[q]+=(o[q]||0)*k;
  for(const f of ['fl','fr'])for(const q of ['x','y','toe'])R[f][q]+=(o[f]?.[q]||0)*k;
  for(const f of ['mT','oT'])for(const q of ['x','y'])R[f][q]+=(o[f]?.[q]||0)*k;R.an+=(o.an||0)*k;};
 const shield=!w.twoHand&&!!M.usableShield?.(a),two=!!w.twoHand,poke=[1,5].includes(w.sprite);
 // Waffe: Anfänger lassen die Spitze sinken, Könner halten sie auf der Linie zum Gegner (Brust/Kehle)
 const anB=poke?.38:two?.25:.45,anS=poke?-.12:two?-.7:-.45,AN=mix(anB,anS,s);
 // Hände (relativ zur Brust): Könner Waffenhand vor dem Bauch, freie Faust/Schild vorn; Anfänger Hand an der Hüfte, Schild sackt
 const MH={x:mix(7,14,s),y:mix(19,8,s)},OH=shield?(M.shieldNearOff?{x:mix(5,15,s),y:mix(15,4,s)}:{x:mix(3,7,s)+(M.shieldFrontOn?0:5)/* KS-Schild 2: liegt hinter dem Rumpf, darum 5 weiter vor */,y:mix(14,8,s)})/* KS-Schild (14.12.2026): Schild nah vor dem Körper, Könner Unterarm angewinkelt statt auf Armlänge (bisher 15/4), Anfänger sackt weiter */:{x:mix(-5,10,s),y:mix(22,3,s)};
 // Atmen: Anfänger schnell und schwer (Schultern heben sich mit), Könner ruhig und tief
 const brR=mix(5.8,2.4,s),br=Math.sin(angL(St,brR)+ph);
 const arms=(dx,dy,ox,oy,mk=.8,ok=.75)=>({mT:{x:MH.x+dx,y:MH.y+dy},mk,oT:{x:OH.x+ox,y:OH.y+oy},ok,an:AN,ak:mix(.95,.8,s)});
 if(W.stand>0){// ---------- Stehen, kampfbereit
  const sway=Math.sin(angL(St,1.15)+ph)*b,bz=Math.sin(angL(St,TAU*mix(2.1,1.5,s))+ph*1.3);
  // nervöses Nachtrippeln der Anfänger: alle paar Sekunden hebt sich der vordere oder hintere Fuß kurz und setzt neu auf
  const cyc=now*mix(.45,.18,s)+ph*.37,tc=((cyc%1)+1)%1,side=((Math.floor(cyc)%2)+2)%2,shuf=tc<.16&&b>.25&&!a._sfLoopFrame?Math.sin(PI*tc/.16)*b:0;if(L&&shuf>0)L.shuf=1;
  const lift=mix(-1.6,3.8,s)+2.4*lo-1.4*up*(.4+.6*s)+spr*((.9+.6*s)*(.5+.5*bz)+1.2*b*Math.max(0,Math.sin(angL(St,9.3)+ph)))-.8*shuf;
  add({lift,lean:mix(-3.6,3,s)+1.8*lo-1.4*up+1.6*sway,tilt:.035*sway,head:1.5*b+.8*b*br,breath:1.3*b*br,
   fr:{x:-4*b+2*s+1.4*lo-.8*up+(side===0?1.8*shuf:0),y:side===0?-3*shuf:0,toe:spr*(.2*s+.05)+(side===0?-.18*shuf:0)},
   fl:{x:3.6*b-2*s-1.4*lo+.8*up+(side===1?-1.8*shuf:0),y:side===1?-2.6*shuf:0,toe:spr*(.2*s+.05)},
   ...arms(0,.9*b*br,1.2*sway,0),jit:.12*b},W.stand);}
 if(!St.mv)return R;
 // ---------- Bewegung: Schrittinfo wie arena.js (Phase aus dem Weg, nie neu erfunden)
 const GS=M.gait?.style?.(a)||null,stride=cl((a.gaitSpeed??a.moveSpeed??0)/80,.2,1.25),runK=GS?GS.run:0;
 const pr=stepPose(St.ph,stride/1.25,runK),pl=stepPose(St.ph+(GS?GS.offset:PI),stride/1.25,runK),swH=(2.5+stride*2.5+runK*6);
 const sinP=Math.abs(Math.sin(St.ph)),sw=Math.sin(St.ph)*(a.gaitForward??1),load=pr.landing+pl.landing,step=Math.floor(St.ph/PI);
 // Fußhöhe in der Schwungphase: Anfänger heben hoch und stampfen (flach aufsetzen), Könner gleiten flach (Ferse zuerst bzw. Ballen)
 const foot=(p,hB,hS)=>({y:-p.lift*swH*(hB*b-hS*s),toe:p.planted?(spr*.14*s+(p.landing>0?.16*b*p.landing:0)):spr*.14*s*(1-p.lift)-.14*b*p.lift+.08*s*p.lift});
 const mode=(name,o)=>{if(W[name]>0)add(o,W[name]);};
 // Wippen: Anfänger fallen in jeden Schritt (tief beim Aufsetzen, hoch in der Mitte), Könner bleiben auf einer Höhe
 const c2=Math.cos(2*St.ph),bob=(A)=>A*b*.5*c2;
 if(W.walk>0)// Gehen: Anfänger schlurfen gebeugt, Kopf unten, Waffe hängt; Könner aufrecht, Waffe bereit
  mode('walk',{lift:mix(-.4,1.2,s)+1.6*lo-1*up+bob(1.6)+spr*.8*sinP,lean:mix(2.2,-.6,s)+1.2*lo-.8*up,head:mix(2.2,0,s)+.6*b*(1+c2),breath:.8*b*br,
   fr:foot(pr,.45,.2),fl:foot(pl,.45,.2),...arms(-1+1.5*b*sw,2*b*sinP,-3*b*sw,1.5*b*sinP,.7,.6),jit:.05*b});
 if(W.guard>0)// Kampfschritt: Anfänger aufrecht, stampfen hoch, wippen; Könner tief, vor, gleiten
  mode('guard',{lift:mix(-1,4.5,s)+2*lo-1.2*up+bob(2.6)+spr*(.8+.4*s)*sinP,lean:mix(-2.6,3.6,s)+1.6*lo-1*up,head:.8*b*(1+c2)+.8*b,breath:1*b*br,
   fr:foot(pr,1.2,.55),fl:foot(pl,1.2,.55),...arms(0,2.4*b*sinP,1.5*b*sw,1.5*b*sinP),jit:.1*b});
 if(W.side>0){// Seitschritt: Anfänger hüpfen, Füße kommen zusammen; Könner tief und breit
  const fr=foot(pr,1.2,.5),fl=foot(pl,1.2,.5);fr.x=-4*b+2*s;fl.x=4*b-2*s;
  mode('side',{lift:mix(-1,4.5,s)+2*lo-1.2*up+bob(3)+spr*.8*sinP,lean:mix(-1.6,2.6,s)+1.4*lo-1*up,tilt:.04*b*Math.sin(St.ph),head:.7*b*(1+c2),breath:1*b*br,
   fr,fl,...arms(0,2.2*b*sinP,0,2*b*sinP),jit:.1*b});}
 if(W.back>0){// Rückwärts: Anfänger lehnen zurück und stolpern ab und zu (Schritt setzt zu spät auf, Arme fliegen); Könner bleiben vorgelehnt
  const fr01=(((St.ph%PI)+PI)%PI)/PI,trip=(L?((step%4)+4)%4===Math.floor(hash(((a.seed|0)*131+17)|0)*4)&&hash(((a.seed|0)*977+5)|0)<.9*b:hash(((a.seed|0)*131+step*7919+C.n*31)|0)<.45*b)?Math.sin(PI*fr01)*b:0;/* Schleife (KS13b): höchstens ein Stolpern je Schleife (zwei Doppelschritte) */
  mode('back',{lift:mix(-.8,3.8,s)+2*lo-1.2*up+bob(2.2)+2*trip+spr*.7*sinP,lean:mix(-4,2.6,s)+1.4*lo-1*up-3*trip,tilt:-.05*trip,head:.6*b*(1+c2)-1*trip,breath:1*b*br,
   fr:foot(pr,1,.5),fl:foot(pl,1,.5),...arms(-3*trip,2*b*sinP-6*trip,-5*trip,-9*trip),jit:.1*b});}
 return R;}
// Beine nie überstrecken: der Körper darf nur wenig höher (im Gehen stehen die Füße schon weit auseinander), weich begrenzt
function soft(R,mv){const m=mv?-.3:-1.7,x=R.lift-m;R.lift=x>=1?R.lift:x<=-1?m:m+(x+1)*(x+1)/4;return R;}
// Stufenwechsel weich: altes und neues Aussehen mischen
function look(St,a,w){const R=soft(lookOne(St.C,St,a,w),St.mv);if(!St.Cp||St.u>=1)return R;const Q=soft(lookOne(St.Cp,St,a,w),St.mv),u=St.u,m=(x,y)=>x+(y-x)*u,O={fl:{},fr:{},mT:{},oT:{}};
 for(const q of ['lift','lean','tilt','head','breath','mk','ok','an','ak','jit'])O[q]=m(Q[q],R[q]);
 for(const f of ['fl','fr'])for(const q of ['x','y','toe'])O[f][q]=m(Q[f][q],R[f][q]);for(const f of ['mT','oT'])for(const q of ['x','y'])O[f][q]=m(Q[f][q],R[f][q]);return O;}

// ---------------------------------------------------------------- KS13b: Uhr-Anteile aus arena.js (figureMotion) gegen die Schleifenuhr tauschen
// Gleiche Formeln wie figureMotion in arena.js (Wiegen im Stehen, Kopf und Atmen nach Erschöpfung, Zittern der Hand); die Uhr
// dort ist a.animationClock ?? Figurenuhr (a._sfNow, gesetzt von koennen-bildfolgen.js je Bild). Erschöpfung in Vierteln.
// Mit k gewichtet: blendet mit dem Kampfschritt aus (Ausholen) und ein, also ohne Sprung.
function swapClock(a,m,St,k){const clock=a.animationClock??a._sfNow;if(clock==null)return;const f=fatOf(a),q=Math.round(f*4)/4,sd=a.seed??a.index??0;
 if(!(a.moveSpeed>5))m.lean+=k*(Math.sin(angL(St,3.2)+sd)*.55*(1-q)-Math.sin(clock*3.2+sd)*.55*(1-f));
 m.head+=k*(Math.sin(angL(St,4+q*3)+sd)*q*.6-Math.sin(clock*(4+f*3)+sd)*f*.6);
 m.breath+=k*(Math.sin(angL(St,3+q*4)+sd)*(.25+q*.7)-Math.sin(clock*(3+f*4)+sd)*(.25+f*.7));
 m.hand+=k*(Math.sin(angL(St,37)+sd*1.7)*q*.55-Math.sin(clock*37+sd*1.7)*f*.55);}

// ---------------------------------------------------------------- Arme
function poseStep(a,w,o,St,mainHand,offHand,weaponAngle){const L=look(St,a,w),k=St.k;if(k<1e-4)return null;
 const ch=o.chest||{x:0,y:-50},lh=w.hand==='l',mk=cl(L.mk,0,1)*k,ok=cl(L.ok,0,1)*k;
 const mh={x:mix(mainHand.x,ch.x+L.mT.x,mk),y:mix(mainHand.y,ch.y+L.mT.y,mk)},oh={x:mix(offHand.x,ch.x+L.oT.x,ok),y:mix(offHand.y,ch.y+L.oT.y,ok)};
 let ang=weaponAngle+adiff(L.an,weaponAngle)*cl(L.ak,0,1)*k+(Math.sin(angL(St,8.3)+(St.L?St.L.ph:St.C.ph))*.7+Math.sin(angL(St,13.1)+(St.L?St.L.ph:St.C.ph)*2)*.3)*L.jit*k;
 // Armlänge (Schultern wie arena.js), Spitze nie in den Boden, Klinge nie durch den Kopf
 const arm=(h,rx,ry)=>{const dx=h.x-rx,dy=h.y-ry,dd=Math.hypot(dx,dy);if(dd>27){h.x=rx+dx/dd*27;h.y=ry+dy/dd*27;}};
 arm(mh,ch.x+(lh?-9:9),ch.y+1);arm(oh,ch.x+(lh?9:-9),ch.y+1);
 {const gy=-(Math.max(0,L.lift*k)+1)-3,BL=w.twoHand?40:34;if(mh.y+Math.sin(ang)*BL>gy){const m=cl((gy-mh.y)/BL,-1,1),lim=Math.asin(m),c=Math.cos(ang);ang=Math.atan2(Math.sin(ang),c);if(c>=0)ang=Math.min(ang,lim);else ang=ang>0?Math.max(ang,PI-lim):ang;}}
 const hx=ch.x+1,hy=ch.y-16+L.head*k,hit=A=>{for(let q=4;q<=38;q+=2){const X=mh.x+Math.cos(A)*q-hx,Y=mh.y+Math.sin(A)*q-hy;if(X*X+Y*Y<121)return true;}return false;};
 if(hit(ang)){const D=adiff(weaponAngle,ang),n=Math.ceil(Math.abs(D)/.05);for(let i=1;i<=n&&hit(ang);i++)ang+=Math.sign(D)*Math.min(.05,Math.abs(D)-(i-1)*.05);}
 return {main:mh,off:oh,angle:ang,level:St.C.lv,step:true};}

// ---------------------------------------------------------------- Vorführung im Könnensstufen-Editor
// Die Figuren schreiten auf der Stelle (Laufband): Takt, Schrittlänge und Tempo wie im Spiel (gangarten.js), der Kampf
// ist dafür angehalten, damit die Kampfrechnung Tempo und Phase nicht überschreibt.
const SPEED={stand:0,walk:'walk',guard:'guard',side:'side',back:'back'},CAD={walk:'cWalk',guard:'cGuard',side:'cSide',back:'cBack'},PER=5;
// KS13c: Takt der gemischten Gangart wie gangarten.js (G.stride: Anteile mal Takt, Stehen zählt wie Gehen); mit Laufen und Sprinten.
// Ohne Gangarten-Anteile der Takt der vorherrschenden Gangart (wie KS13b). Bei reinen Gangarten genau wie bisher.
function cadW(a,m){const W=a.state==='charge'?{sprint:1}:a.gaitW;if(!W||a.gaitOff||!M.gait?.active)return cadOf(m);const G=M.gait.P||{},C={stand:G.cWalk,walk:G.cWalk,guard:G.cGuard,jog:G.cJog,sprint:G.cSprint,side:G.cSide,back:G.cBack};
 let c=0,s=0;for(const k in C){const w=W[k]||0;if(w>0&&C[k]){c+=w*C[k];s+=w;}}return s>.01?c/s:cadOf(m);}
function cadOf(m){const G=M.gait?.P||{};return G[CAD[m]]||{walk:.95,guard:1.1,side:1.25,back:1.15}[m];}
function speedOf(a,m){const G=M.gait?.P||{},base=a.gaitBase||80;return base*(G[SPEED[m]]||{walk:.42,guard:.58,side:.5,back:.62}[m]);}
function walkAt(a,dir,t){const m=MODES[dir],W={stand:0,walk:0,guard:0,jog:0,sprint:0,side:0,back:0};W[m]=1;
 a.gaitOff=false;a.gaitW=W;a.wind=0;a.swing=0;a.cool=9;a.block=false;a.guardTime=0;a.pendingStrike=null;a.hit=0;a.contactPoint=null;a.kickTimer=0;a._ksClock=t;
 if(m==='stand'){a.state='guard';a.moveSpeed=0;a.gaitSpeed=0;a.phase=0;return;}
 const v=speedOf(a,m),cad=cadOf(m);a.state=m==='side'?'circle':m==='back'?'retreat':'move';a.moveSpeed=a.gaitSpeed=v;a.gaitStride=v/cad;a.phase=(t*cad*TAU)%TAU;
 a.gaitForward=m==='back'?-1:m==='side'?0:1;a.gaitDepth=m==='side'?1:0;}
let shotHooked=false,hits=[];
function hookShots(log){const IS=M.injuryShots;if(shotHooked||!IS?.config)return;shotHooked=true;const prev=IS.config.onShot;
 IS.config.onShot=(on,o)=>{prev?.(on,o);const b=M.s?.battle;if(!on||!b||document.getElementById('move')?.value!=='step')return;
  if(o?.fresh===false||o?.fall||['collapse','death'].includes(o?.kind))return;
  // jüngster noch nicht gezeigter Treffer auf dieses Opfer (auch wenn danach der andere getroffen wurde)
  const L=hits.filter(h=>h.v===o?.g&&!h.used&&b.time-h.t>=-.01&&b.time-h.t<1.5).pop();if(!L)return;L.used=true;
  const box=document.getElementById('log');for(const r of [...(box?.children||[])].slice(0,3))if(/ohne eigenen Hieb|nach anderer Bewegung/.test(r.textContent))r.remove();
  const bt=b.time,dt=bt-L.t;setTimeout(()=>{const B=M.s?.battle,stood=B&&Math.abs(B.time-bt)<.02;
   L.log(`<b>Nahaufnahme ${L.side}</b> ${L.txt} · Treffer ${L.t.toFixed(2)} s · Nahaufnahme ${bt.toFixed(2)} s <span class="${Math.abs(dt)<.05?'ok':'bad'}">(Δ ${dt.toFixed(2)} s)</span> · Schritt-Anteil im Treffer <span class="${L.k<1e-6?'ok':'bad'}">${Math.round(L.k*100)} %</span> · Kampf steht im Treffer <span class="${stood?'ok':'bad'}">${stood?'ja':'nein'}</span> · ${o.injury||o.kind||''}`);},140);};}
KS.plug('step',{
 name:'Kampfschritt und Gehen',SUB:SUBN,DIR:DIRN,spear:true,
 // Stufe aus Gleichgewicht und Kampferfahrung, halb und halb (Empfehlung ohne Rückfrage; Fußarbeit hat keine eigene Technik)
 skill:a=>(a.g?.stats?.balance||0)*.5+(a.g?.stats?.experience||0)*.5,
 pose:(a,w,o,mh,oh,ang)=>{const St=sState(a,w);return St?poseStep(a,w,o,St,mh,oh,ang):null;},
 motion:(a,w,m)=>{const St=sState(a,w);if(!St||St.k<1e-4)return m;const k=St.k;if(St.L&&m.enabled)swapClock(a,m,St,k);const L=look(St,a,w);m.lean+=L.lean*k;m.tilt+=L.tilt*k;m.head+=L.head*k;
  // Atmen: Könner beruhigen das bisherige Atmen, Anfänger atmen schwer dazu
  m.breath=m.breath*(1-.5*((St.C.lv-1)/9)*k)+L.breath*k;return m;},
 body:(a,w)=>{const St=sState(a,w);if(!St||St.k<1e-4)return null;const L=look(St,a,w),k=St.k,f=o=>({x:o.x*k,y:o.y*k,toe:o.toe*k});return {lift:L.lift*k,feet:{l:f(L.fl),r:f(L.fr)},level:St.C.lv,step:true};},
 editor:{label:'Kampfschritt und Gehen (KS12)',count:'Bewegungen',layout:{dx:95,foe:0},
  setup:o=>{o.figs.forEach((a,i)=>{a._ksSchritt=null;if(o.mode!=='fight'){a.gaitBase=80;}});},
  drive:c=>{const b=c.battle;if(!b||c.mode==='fight')return;b.paused=true;
   const t=c.at!=null?c.at:c.clock,loop=Math.floor(c.clock/PER),dir=c.dir==='cycle'?loop%5:+c.dir,sub=c.sub==='auto'?null:+c.sub;
   // Standbilder: Fuß setzt auf, Mitte Standbein, Abdruck, Mitte Schwung (rechter Fuß); im Stehen je 0,6 s weiter
   let tt=t;if(c.freeze&&c.at==null){const m=MODES[dir],fz={wind:0,early:.25,hit:.5,follow:.8}[c.freeze];if(fz!=null)tt=m==='stand'?fz*2.4:(Math.floor(c.clock*cadOf(m))+fz)/cadOf(m);}
   c.figs.forEach((a,i)=>{a._ksSub=sub;walkAt(a,dir,tt);});
   c.foes.forEach(f=>{f.wind=0;f.swing=0;f.state='idle';f.cool=9;f.moveSpeed=0;});},
  current:a=>a._ksSchritt?.st?a._ksSchritt.cur:null,
  onImpact:(a,b,o)=>{hookShots(o.log);if(!a)return;const w=M.weapon(a),St=sState(a,w),k=St?St.k:0;
   const H={v:b?.g,t:o.t,k,used:false,log:o.log,side:a.team?'rechts':'links',txt:`${a.swingKind||a.technique||'?'} · Schrittstufe ${KS.levelOf(a,'step')}`};hits.push(H);if(hits.length>20)hits.shift();
   o.log(`<span class="leise">Treffer ${a.team?'rechts':'links'}</span> ${H.txt} · Kampfzeit ${o.t.toFixed(2)} s · Schritt-Anteil beim Schlagenden <span class="${k<1e-6?'ok':'bad'}">${Math.round(k*100)} %</span>`);}}
});
// für Tests
KS.step={sState,look,lookOne,weights,stepPose,walkAt,cadOf,cadW,speedOf,busy,P,DIRN,SUBN,MODES,loopOf,fatOf,strainOf,angL};
})();
