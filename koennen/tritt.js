'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN · Tritt (KS9 aus KOENNEN_FAHRPLAN.md) · eigene Datei (Regel 6), trägt sich mit
// KS.plug('kick',…) ein. Nur Grafik: Zeit (T.kickTime 0,48 s), Treffer (T.kickWind 0,24 s), Schaden, Kampfzufall bleiben.
// Geladen im Könnensstufen-Editor und seit KS15 im Spiel (koennen-spiel.js). Haken: eine Zeile „KS9“ in arena.js (Bein).
//
// Bisher (arena.js): das rechte Bein springt beim Antreten unter die Hüfte (Knie fest auf −22), der Fuß fährt auf einer
// geraden Linie bis 34 vor die Hüfte auf Bauchhöhe (−28) und zurück; Rumpf und Arme bleiben in der Deckung.
// Im Treffer (Hälfte der Trittzeit) zeigt das Knie dabei nach unten durch (überstreckt).
// Jetzt je Stufe: Richtungen (Art des Tritts) Stoßtritt (Knie anziehen, Fuß gerade nach vorn stoßen), Schnapptritt
// (Unterschenkel schnellt im Bogen von unten nach vorn), Seittritt (Knie hoch und eng, Oberkörper weit zurück, gerade
// hinaus); Ausführungen hoch angezogen, flach (kurz und schnell), mit Nachsetzen (Standfuß rutscht vor, danach zurück).
// Anfänger: zögern, ziehen das Knie kaum an, Fuß hängt und zittert, lehnen sich weit zurück, Arme fliegen auseinander,
// nach dem Treffer fällt das Bein schwer herunter, landen zu weit vorn, stolpern nach und treten zurück (Nachlauf nach
// echter Zeit). Könner: sofort, Knie hoch und eng, Fuß auf gerader Linie, Deckung bleibt, Bein wird zurückgezogen
// (wieder angewinkelt) und landet in der Kampfstellung.
// Treffer bleibt genau: im Treffaugenblick (±P.exact der Trittzeit) Fuß, Rumpf, Arme und Standbein genau bisher; nur
// das Knie wird dort gerade gerichtet (Gelenk biegt richtig statt nach unten durch, Fuß an derselben Stelle).
// =====================================================================================================
(()=>{const M=window.MG,KS=M?.skillMoves;if(!KS?.plug)return;const {cl,hash,pick,PI,adiff}=KS.lib;
const sm=x=>{x=cl(x,0,1);return x*x*(3-2*x);},mix=(x,y,k)=>x+(y-x)*k,R=PI/180;
// Vorschläge (Regel 11): Fenster im Treffer (Anteil der Trittzeit), weiches Einblenden, Nachlauf der Anfänger (s)
const P={exact:.05,fade:.12,tail:.32,L1:16};
const KT=()=>M.T?.kickTime||.48,TC=()=>cl((M.T?.kickWind||.24)/KT(),.2,.8);
function strikePhase(t){t=cl(t,0,1);if(t<=0)return 0;if(t>=1)return 1;const u=t**1.7,v=(.93735*(1-t))**1.7;return u/(u+v);}
// bisheriger Fuß (relativ zur Hüfte x, y wie arena.js), t = Anteil der Trittzeit
const oldFoot=t=>{const k=Math.sin(strikePhase(t)*PI);return {x:34*k,y:-28*k};};
// Gelenk: Knie zwischen Hüfte (0,−30) und Fuß, Beugung nach vorn (wie arena.js limbJoint mit −1)
function knee(F,L2){const H={x:0,y:-30},dx=F.x-H.x,dy=F.y-H.y,d=Math.max(1e-6,Math.hypot(dx,dy)),L1=P.L1;
 if(d>=L1+L2-1e-6)return {x:H.x+dx/d*L1,y:H.y+dy/d*L1};const A=(L1*L1-L2*L2+d*d)/(2*d),h=Math.sqrt(Math.max(0,L1*L1-A*A)),ux=dx/d,uy=dy/d;
 const px=H.x+ux*A,py=H.y+uy*A,k1={x:px-uy*h,y:py+ux*h},k2={x:px+uy*h,y:py-ux*h};
 const fl=k=>(k.x-H.x)*(F.y-k.y)-(k.y-H.y)*(F.x-k.x);return fl(k1)>=fl(k2)?k1:k2;}
const shin=F=>Math.max(16,Math.hypot(F.x,F.y+30)-15.6);
// Fuß aus Oberschenkelwinkel φ (0 = waagerecht vorn, 90 = senkrecht hinunter) und Kniebeugung q (Grad)
const fk=(f,q,L2=16)=>({x:P.L1*Math.cos(f*R)+L2*Math.cos((f+q)*R),y:-30+P.L1*Math.sin(f*R)+L2*Math.sin((f+q)*R)});
// Winkel aus einem Fuß (für Bögen in Gelenkwinkeln)
function ik(F){const L2=shin(F),K=knee(F,L2),f=Math.atan2(K.y+30,K.x)/R;let q=Math.atan2(F.y-K.y,F.x-K.x)/R-f;q=((q%360)+540)%360-180;return {f,q,L2};}
// Boden im Bild der Figur bei eigener Senkung und Neigung (wie arena.js plantFoot)
const ground=(x,lift,tilt)=>{const c=Math.cos(tilt),s=Math.sin(tilt);return {x:c*x+s*(-lift),y:-s*x+c*(-lift)};};

// ---------------------------------------------------------------- je Tritt: Wahl und Zustand im Bild
const DIRN=['Stoßtritt','Schnapptritt','Seittritt'],SUBN=['hoch angezogen','flach','mit Nachsetzen'];
const tailOf=C=>.06+P.tail*(1-(C.lv-1)/9);
const nowOf=a=>a._ksClock??M.s?.battle?.time??0;
function kState(a,w){
 if(!KS.applies(a,w,'kick')||a.g?.dead||a.down||a.fallTimer>0||a.kneeTimer>0){if(a._ksTritt){a._ksTritt.st=null;a._ksTritt.tEnd=null;a._ksTritt.key=null;}return null;}
 if(!a._ksTritt&&!(a.kickTimer>0))return null;
 const K=a._ksTritt||(a._ksTritt={n:0,pk:0,cur:null,tEnd:null,key:null,st:null,kn:null}),now=nowOf(a),kt=a.kickTimer>0?a.kickTimer:0,key=now+'|'+kt+'|'+a._ksSub+'|'+a._ksDir;
 if(K.key===key)return K.st;K.key=key;
 if(kt>0){
  const fresh=!K.cur||K.pk<=0||kt>K.pk+1e-6||a._ksKick!=null&&a._ksKick!==K.kn||a._ksSub!=null&&a._ksSub!==K.cur.sub||a._ksDir!=null&&a._ksDir!==K.cur.dir;
  if(fresh){K.n++;K.kn=a._ksKick;K.cur=pick(a,K.n+300000,'kick');K.cur.dir=a._ksDir!=null?a._ksDir|0:Math.floor(hash(K.cur.n*977+(a.seed|0)*13+5)*3);K.tEnd=null;}
  K.pk=kt;return K.st={C:K.cur,t:cl(1-kt/KT(),0,1),tau:0,now};}
 if(K.pk>0){K.pk=0;if(K.cur)K.tEnd=now;}
 if(K.tEnd!=null&&K.cur&&!(a.wind>0||a.swing>0||a.dodgeTimer>0||a.jumpTimer>0)){const tau=now-K.tEnd;if(tau>=0&&tau<tailOf(K.cur))return K.st={C:K.cur,t:1,tau:Math.max(tau,1e-6),now};}
 K.tEnd=null;return K.st=null;}

// ---------------------------------------------------------------- Verlauf je Stufe, Richtung, Ausführung
// Rückgabe: Fuß und Knie des Trittbeins (relativ zur Hüfte x), Fußneigung, Körper (Senkung, Rumpf), Standfuß, Hüllen
// pre (Anziehen/Stoßen) und post (Zurückziehen, Landen, Nachlauf) für die Arme, fs (0 = genau bisher).
function curve(C,t,tau,now,two){
 const s=(C.lv-1)/9,b=1-s,u=C.sub,d=C.dir|0,tc=TC(),TL=tailOf(C);
 const fs=tau>0?1:sm((Math.abs(t-tc)-P.exact*tc/.5)/(P.fade*tc/.5)),wb=Math.sin(now*23+C.ph)*b,wb2=Math.sin(now*31+C.ph*1.7)*b;
 // Zeiten (Anteil der Trittzeit): Zögern, Knie oben, Treffer, zurückgezogen, Fuß am Boden
 const ex=P.exact*tc/.5,te1=tc-ex,te2=tc+ex,tLag=(.04+(u===1?0:.02))*b,tCh=Math.min(tc-.12,(u===1?.25:.3)*tc/.5-.03*b-(d===1?.05:0)),tRe=tc+(.36+.12*b+(u===1?.06:u===2?.03:0))*(1-tc),tLand=tc+(.8-.08*b-(u===1?.06:0))*(1-tc);
 // Kampfstellung (Fuß am Boden) und Landepunkt (Anfänger zu weit vorn)
 const sx=(14+(two?1:0))-6,ov=(7+(u===2?3:0))*b+(u===2?2:0)*s;
 // Knie oben (Oberschenkelwinkel f, Beugung q) je Richtung, Ausführung: Könner [f,q], Anfänger [f,q]
 const CH=[[[-14,125],[26,72]],[[4,145],[38,74]],[[-24,142],[18,86]]][d],dfl=[0,20,4][u];
 const fc=mix(CH[1][0],CH[0][0],s)+dfl*(.6+.4*s),qc=mix(CH[1][1],CH[0][1],s)-(u===1?12*s:0);
 const Fc=fk(fc,qc),Fr=oldFoot(t),Fi=oldFoot(tc),Ri=ik(Fi);
 // Körper zuerst (Senkung und Neigung bestimmen den Boden)
 const pre=tau>0||t>=tc?0:sm((t-tLag*.5)/Math.max(.05,tCh-tLag*.5))*(t<tCh?1:1-sm((t-tCh)/(te1-tCh))),post=tau>0?1-sm(tau/TL):t<tc?0:sm((t-tc)/((tLand-tc)*.6));
 const land=tau>0?1-sm(tau/TL):sm((t-tLand+.08)/.15);// Aufsetzen (Anfänger schwer)
 const side=d===2?1:0;
 let lean=(-(1.5+3.2*b)-side*(1+1.5*b))*pre+((-.6)*s+4*b)*post,tilt=(-(.025+.06*b)-side*(.04+.05*b))*pre+(.055*b-.01*s)*post,head=(1.2*b)*pre+1.6*b*land;
 let lift=(1.6*s+.4)*(tau>0?0:sm(t/.2)*(1-sm((t-tLand)/(1-tLand))))+(3*b+.6)*land*(tau>0?1:Math.min(1,post));
 lean+=.8*wb*pre;lean*=fs;tilt*=fs;head*=fs;lift*=fs;
 // Standfuß: mit Nachsetzen rutscht er vor (kleiner Satz) und tritt nach dem Treffer zurück; Anfänger wackeln auf der Ferse
 const fl={x:0,y:0,toe:0},fr={x:0,y:0,toe:0};
 if(u===2&&tau===0){const g1=cl((t-.02)/(.22*tc/.5),0,1),g2=cl((t-tRe)/((tLand-tRe)*1.1),0,1),sk=(4.5+2*s)*(sm(g1)*(1-sm(g2)));fl.x=sk;fl.y=-(2.5+1.5*s)*Math.sin(PI*g1)*(g1<1?1:0)-1.8*Math.sin(PI*g2)*(g2>0&&g2<1?1:0);fl.toe=-.2*Math.sin(PI*g1)*(g1<1?1:0);}
 fl.toe+=(.12*wb2*pre+.1*b*land);fl.x*=fs;fl.y*=fs;fl.toe*=fs;
 // Trittbein
 let F,toe=0,L2;
 if(tau>0){// Nachlauf: Kampfstellung, Fuß tritt vom zu weiten Landepunkt zurück (Haken: Füße vor dem Aufsetzen)
  const g=sm(tau/(TL*.8));fr.x=ov*(1-g);fr.y=-2.2*Math.sin(PI*g)*(ov>.5?1:0);fr.toe=-.15*Math.sin(PI*g);return {kick:null,lift,lean,tilt,head,fl,fr,pre:0,post,land,fs,wb};}
 const G=x=>ground(x,lift,tilt),S0={x:G(sx+6).x-6,y:G(sx+6).y},Ld={x:G(sx+6+ov).x-6,y:G(sx+6+ov).y};
 if(t<=tCh){// Anheben bis Knie oben (in Gelenkwinkeln aus der Kampfstellung; Anfänger zögern)
  const S=ik(S0),k=t<tLag?0:(t-tLag)/Math.max(.02,tCh-tLag),e=s>.5?sm(k):1-Math.pow(1-cl(k,0,1),1.6+.8*b)*(1-.0);
  const A={f:mix(S.f,fc,e),q:mix(S.q,qc,e)};F=fk(A.f,A.q,mix(S.L2,16,e));toe=(d===0?-.32:d===1?.3:-.18)*sm(k)*(.4+.6*s)+.25*b*sm(k);
  F.y+=1.4*wb*sm(k);}
 else if(t<=tc){// Stoßen: Stoß- und Seittritt gerade (Anfänger mit Bogen nach oben), Schnapptritt im Bogen in Gelenkwinkeln
  const k=cl((t-tCh)/(te1-tCh),0,1),e=sm(k);
  if(d===1){const A={f:mix(fc,Ri.f,e),q:mix(qc,Ri.q,e)};F=fk(A.f,A.q,mix(16,Ri.L2,e));}
  else F={x:mix(Fc.x,Fi.x,e),y:mix(Fc.y,Fi.y,e)-(5*b+(u===1?0:1))*Math.sin(PI*e)+1.2*wb*(1-e)};
  toe=(d===0?-.32:d===1?.3:-.18)*(.4+.6*s)*(1-e)+.25*b*(1-e);}
 else if(t<=tRe){// Zurückziehen: Könner winkeln wieder an, Anfänger lassen das Bein absacken
  const k=cl((t-te2)/(tRe-te2),0,1),e=sm(k),Rc=fk(fc+6+14*b,mix(qc-30,15,b)),A0=Ri;
  F={x:mix(Fi.x,Rc.x,e),y:mix(Fi.y,Rc.y,e)};
  toe=(.3*b-.1*s)*e;}
 else{// Absetzen: zum Landepunkt (Anfänger schwer und zu weit vorn), danach steht der Fuß
  const Rc=fk(fc+6+14*b,mix(qc-30,15,b)),k=cl((t-tRe)/Math.max(.02,tLand-tRe),0,1),e=b>.5?k*k:sm(k);
  F={x:mix(Rc.x,Ld.x,e),y:mix(Rc.y,Ld.y,e)-(2.5*s)*Math.sin(PI*k)};toe=(.3*b-.1*s)*(1-e);}
 // genau bisher im Treffer (Fuß), sonst eigener Weg; Fuß nie unter den Boden
 if(Math.abs(t-tc)<=ex)F={x:Fr.x,y:Fr.y};{const g=G(F.x+6).y;if(F.y>g)F.y=g;}
 L2=shin(F);const K=knee(F,L2);toe*=fs;
 return {kick:{fx:F.x,fy:F.y,kx:K.x,ky:K.y,toe},lift,lean,tilt,head,fl,fr,pre,post,land,fs,wb};}

// ---------------------------------------------------------------- Arme: Anfänger rudern, Könner bleiben in der Deckung
function poseKick(a,w,o,St,mainHand,offHand,weaponAngle){const C=St.C,s=(C.lv-1)/9,b=1-s,d=C.dir|0,r=curve(C,St.t,St.tau,St.now,w.twoHand);
 const ch=o.chest||{x:0,y:-50},g0=mainHand,ga=weaponAngle,o0=offHand,AIM=-.3,sh=o.shield,side=d===2?1:0;
 const Wp=r.pre*r.fs,Wq=r.post*r.fs,W=Math.min(1,Wp+Wq);if(W<1e-4)return null;
 // Ziellagen (vor dem Treffer: Gleichgewicht; danach: Nachstolpern) für Anfänger (b) und Könner (s)
 const mb={x:g0.x-5-3*side,y:g0.y+8-4*side},ab=ga+adiff(.75,ga)*.8,ms={x:g0.x-2,y:g0.y-3},as=ga+adiff(AIM,ga)*.5;
 const mbq={x:g0.x+5,y:g0.y+7},abq=ga+adiff(.55,ga)*.7,msq={x:g0.x+1,y:g0.y-1},asq=ga+adiff(AIM,ga)*.3;
 const ob=sh?{x:o0.x-3,y:o0.y+7}:{x:ch.x-16,y:ch.y-1*side},os={x:o0.x+2,y:o0.y-3},obq=sh?{x:o0.x+3,y:o0.y+5}:{x:ch.x+11,y:ch.y+7},osq={x:o0.x+1,y:o0.y-1};
 const L=(p,q)=>({x:mix(p.x,q.x,s),y:mix(p.y,q.y,s)}),Tm1=L(mb,ms),Tm2=L(mbq,msq),To1=L(ob,os),To2=L(obq,osq);
 const k=Wp+Wq>0?Wq/(Wp+Wq):0,Tm={x:mix(Tm1.x,Tm2.x,k),y:mix(Tm1.y,Tm2.y,k)},To={x:mix(To1.x,To2.x,k),y:mix(To1.y,To2.y,k)};
 const aT=mix(ab+adiff(as,ab)*s,abq+adiff(asq,abq)*s,k);
 const mh={x:g0.x+(Tm.x-g0.x)*W+1.2*r.wb*W,y:g0.y+(Tm.y-g0.y)*W},oh={x:o0.x+(To.x-o0.x)*W,y:o0.y+(To.y-o0.y)*W-1.5*r.wb*W};
 let ang=ga+adiff(aT,ga)*W+Math.sin(St.now*29+C.ph)*.16*b*W;
 // Armlänge (Schultern wie koennen-stufen.js), Spitze nie in den Boden, Klinge nie durch den Kopf
 const arm=(h,rx,ry)=>{const dx=h.x-rx,dy=h.y-ry,dd=Math.hypot(dx,dy);if(dd>27){h.x=rx+dx/dd*27;h.y=ry+dy/dd*27;}};arm(mh,ch.x+9,ch.y+1);arm(oh,ch.x-9,ch.y+1);
 {const gy=-(Math.max(0,r.lift)+1)-3,BL=34;if(mh.y+Math.sin(ang)*BL>gy){const m=cl((gy-mh.y)/BL,-1,1),lim=Math.asin(m),c=Math.cos(ang);ang=Math.atan2(Math.sin(ang),c);if(c>=0)ang=Math.min(ang,lim);else ang=ang>0?Math.max(ang,PI-lim):ang;if(mh.y+Math.sin(ang)*BL>gy+.01)mh.y=gy-Math.sin(ang)*BL;}}
 const hx=ch.x+1,hy=ch.y-16+r.head,hit=A=>{for(let q=4;q<=38;q+=2){const X=mh.x+Math.cos(A)*q-hx,Y=mh.y+Math.sin(A)*q-hy;if(X*X+Y*Y<121)return true;}return false;};
 if(hit(ang)){const D=adiff(ga,ang),n=Math.ceil(Math.abs(D)/.05);for(let i=1;i<=n&&hit(ang);i++)ang+=Math.sign(D)*Math.min(.05,Math.abs(D)-(i-1)*.05);for(let i=0;i<24&&hit(ang);i++)mh.x+=.6;}
 return {main:mh,off:oh,angle:ang,level:C.lv,kick:true};}

// ---------------------------------------------------------------- Vorführung im Könnensstufen-Editor
const REST0=.45,TAILV=.4;
let shotHooked=false,lastKick=null;
function hookShots(log){const IS=M.injuryShots;if(shotHooked||!IS?.config)return;shotHooked=true;const prev=IS.config.onShot;
 IS.config.onShot=(on,o)=>{prev?.(on,o);const L=lastKick,b=M.s?.battle;if(!on||!L||!b||!KS.plugins.kick||document.getElementById('move')?.value!=='kick')return;
  if(L.v!==o?.g||L.used||o?.fresh===false||o?.fall||['collapse','death'].includes(o?.kind)||Math.abs(b.time-L.t)>.3)return;L.used=true;// nur die Nahaufnahme gleich nach dem Tritt (spätere gehören zu anderen Schlägen)
 
  // Zeile des Editors („ohne eigenen Hieb“) durch die Prüfung des Tritts ersetzen
  const box=document.getElementById('log'),top=box?.firstElementChild;if(top&&/ohne eigenen Hieb/.test(top.textContent))top.remove();
  const bt=b.time,dt=bt-L.t;setTimeout(()=>{const B=M.s?.battle,stood=B&&Math.abs(B.time-bt)<.02;
   L.log(`<b>Tritt ${L.side}</b> ${L.lvTxt} · Treffer ${L.t.toFixed(2)} s · Nahaufnahme ${bt.toFixed(2)} s <span class="${Math.abs(dt)<.05?'ok':'bad'}">(Δ ${dt.toFixed(2)} s)</span> · Trittzeit im Treffer ${Math.round(L.tt*100)} % · Abweichung von bisher <span class="${L.dev<.05?'ok':'bad'}">${L.dev.toFixed(2)} px · ${Math.round(L.wt*100)} %</span> · Kampf steht im Treffer <span class="${stood?'ok':'bad'}">${stood?'ja':'nein'}</span> · ${o.injury||o.kind||''}`);},140);};}
KS.plug('kick',{
 name:'Tritt',SUB:SUBN,DIR:DIRN,spear:true,
 // Stufe aus Trittechnik und Gleichgewicht, halb und halb (Empfehlung ohne Rückfrage; ein Tritt braucht keine Waffe)
 skill:a=>(a.g?.moves?.kick||0)*.5+(a.g?.stats?.balance||0)*.5,
 pose:(a,w,o,mh,oh,ang)=>{const St=kState(a,w);return St?poseKick(a,w,o,St,mh,oh,ang):null;},
 motion:(a,w,m)=>{const St=kState(a,w);if(!St)return m;const r=curve(St.C,St.t,St.tau,St.now,w.twoHand);m.lean+=r.lean;m.tilt+=r.tilt;m.head+=r.head;return m;},
 body:(a,w)=>{const St=kState(a,w);if(!St)return null;const r=curve(St.C,St.t,St.tau,St.now,w.twoHand);return {lift:r.lift,feet:{l:r.fl,r:r.fr},kick:a.kickTimer>0?r.kick:null,level:St.C.lv};},
 editor:{label:'Tritt (KS9)',count:'Tritte',layout:{dx:95,foe:0,keepFoe:true},
  params:(T,o)=>{if(o.mode==='fight'&&o.only){/* nur im Editor: öfter treten (Wahl ×10, andere Schläge seltener, näher wählen, kürzere Pause), sonst gleiche Regeln */T.wKickNear=10;T.wSlash=.3;T.wThrust=.3;T.wOverhead=.3;T.wSpin=0;T.kickChooseRange=58;T.kickCD=.7;T.kickEnergyReq=8;T.shieldChooseRange=0;T.sandRate=0;T.sandMelee=0;T.dodgeRate=0;}},
  setup:o=>{const fo=document.getElementById('foe')?.checked;o.figs.forEach((a,i)=>{const f=o.foes[i];if(!f)return;if(o.mode==='fight'){a._ksKick=null;return;}
   if(fo){f.x=a.x+52;f.y=a.y;}else{f.x=-400-i*40;f.y=-400;}a._ksTritt=null;});},
  drive:c=>{const b=c.battle;if(!b||c.mode==='fight')return;const kt=KT(),per=REST0+kt+TAILV+c.REC*.5;
   let tc=c.clock%per,loop=Math.floor(c.clock/per);const fz={wind:.3,early:.42,hit:TC(),follow:.75}[c.freeze];if(c.freeze&&fz!=null)tc=REST0+fz*kt;
   if(c.at!=null){tc=REST0+c.at;loop=0;}
   const dir=c.dir==='cycle'?loop%3:+c.dir,sub=c.sub==='auto'?null:+c.sub;
   c.figs.forEach((a,i)=>{a._ksSub=sub;a._ksDir=dir;a._ksKick=loop;a._ksClock=loop*per+tc;a.wind=0;a.swing=0;a.technique='kick';a.pendingStrike=null;a.hit=0;a.contactPoint=null;a.guardTime=0;a.cool=9;
    if(tc>=REST0&&tc<REST0+kt){a.kickTimer=Math.max(1e-4,kt-(tc-REST0));a.state='kick';}else{a.kickTimer=0;a.postKickPose=0;a.state='idle';}
    const f=c.foes[i];if(f){f.wind=0;f.swing=0;f.state='idle';f.cool=9;f.pendingStrike=null;}});},
  current:a=>a._ksTritt?.st?a._ksTritt.cur:null,
  onImpact:(a,b,o)=>{hookShots(o.log);if(!a||!(a.kickTimer>0)||a.state!=='kick')return;
   const w=M.weapon(a),St=kState(a,w),tt=cl(1-a.kickTimer/KT(),0,1);let dev=0,wt=0;
   if(St){const r=curve(St.C,St.t,0,St.now,w.twoHand),F0=oldFoot(tt);dev=r.kick?Math.hypot(r.kick.fx-F0.x,r.kick.fy-F0.y)+Math.abs(r.lean)+Math.abs(r.lift):0;wt=r.fs;}
   lastKick={v:b?.g,t:o.t,tt,dev,wt,used:false,log:o.log,side:a.team?'rechts':'links',lvTxt:St?KS.describe(St.C)+' · '+DIRN[St.C.dir|0]:'bisher'};
   o.log(`<span class="leise">Tritt trifft ${a.team?'rechts':'links'}</span> ${lastKick.lvTxt} · Kampfzeit ${o.t.toFixed(2)} s · Trittzeit ${Math.round(tt*100)} % · Abweichung von bisher <span class="${dev<.05&&wt<.02?'ok':'bad'}">${dev.toFixed(2)} px · ${Math.round(wt*100)} %</span>`);}}
});
// für Tests
KS.kick={curve,kState,oldFoot,knee,P,TC,KT,DIRN,SUBN};
})();
