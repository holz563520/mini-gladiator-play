'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN · Abstechen am Boden (KS11 aus KOENNEN_FAHRPLAN.md) · eigene Datei (Regel 6), trägt sich mit
// KS.plug('groundFinish',…) ein. Nur Grafik, aktiv nur mit M.skillMoves.active (Editor; im Spiel seit KS15 über koennen-spiel.js).
//
// Bisher (sim.js attack/groundFinish, gangarten.js finPose, arena.js): Ausholen (wind, im Spiel mit Gang zur Stelle verlängert),
// Hände gerade hoch über den Kopf (2, −86, Arm überstreckt), die Klinge zeigt dabei senkrecht nach unten quer durchs Gesicht
// (Axt/Keule: nach hinten über den Kopf); dann Stoß (swing) gebeugt genau auf die Stelle, Treffer bei 55 % des Stoßes, dort
// stehen lassen bis 72 %, danach nur halb hoch und am Ende Sprung in die Deckung. Beide Hände am Griff (mit Schild: Schildhand
// vor dem Bauch), Rumpf und Füße stehen.
// Jetzt je Stufe (1–10), Richtung und Ausführung:
//  Anfänger holen hoch und weit aus (Arm gestreckt, Oberkörper zurück), zittern und zögern, holen oben noch einmal nach und
//  stoßen dann hastig hinein; danach kippen sie über (Oberkörper vor, Stolperschritt), die freie Hand lässt los und stützt sich
//  aufs Knie, die Klinge sitzt fest und kommt erst mit zwei Rucken heraus, sie richten sich spät und schwankend auf.
//  Könner holen kurz aus (Hände vor der Stirn, Spitze schon auf der Stelle, leicht in den Knien), stoßen glatt und gerade
//  hinein, ziehen mit einer kleinen Drehung sauber heraus, Kopf sofort hoch, gleich wieder in der Deckung.
//  Richtungen: über den Kopf, von der Schulter (kurz), tief angesetzt (Gewicht drauf). Ausführungen: wuchtig (tief nach,
//  bleibt drauf), knapp (sofort heraus), nachdrücken (nachschieben und die Klinge drehen).
// Treffer bleibt genau: Stoß 0,50–0,60 (Treffer bei 0,55, ±0,05) Hände, Waffe, Rumpf, Senkung genau bisher; davor und danach
// blendet die Stufe weich ein. Zeiten, Treffer, Schaden, Kampfzufall unverändert (kein M.rng).
// Haken: keine Zeile in arena.js. Ausholen und Stoß über M.gait.finPose (gangarten.js, im Spiel geladen) – die Datei legt sich
// darum, wirkt aber nur, wenn das Könnensstufen-Modul aktiv ist; Auslaufen in die Deckung über KS.plug (Arme, Rumpf, Füße).
// =====================================================================================================
(()=>{const M=window.MG,KS=M?.skillMoves;if(!KS?.plug)return;const {cl,hash,pick,PI,adiff}=KS.lib;
const HIT=.55,EX0=.5,EX1=.6;      // Treffer bei 55 % des Stoßes, genau bisher von 0,50 bis 0,60
const sm=t=>{t=cl(t,0,1);return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t,lp=(p,q,t)=>({x:lerp(p.x,q.x,t),y:lerp(p.y,q.y,t)});
const CHOP=new Set(['axe','doubleaxe','halberd','greatsword','long']);
const TIPL={dagger:17,short:36,gladius:40,long:48,greatsword:56,spear:55,javelin:45,trident:55,halberd:41,axe:37,doubleaxe:29,throwaxe:22,club:30,mace:27,hammer:30,fist:4};
const isChop=w=>CHOP.has(w.id)||!w.bladed;
const tipOf=w=>(TIPL[w.id]||30)*.7;
const LONG=new Set(['spear','trident','javelin','halberd']),backOf=w=>LONG.has(w.id)?24:isChop(w)?10:3;// Schaft bzw. Griffende hinter der Hand
const now=()=>M.s?.battle?.time??0;
const sOf=C=>(C.lv-1)/9;
const tailOf=C=>{const s=sOf(C);return .22+.36*(1-s)-(C.sub===1?.05:0);};
// Gewicht der Stufe im Stoß (0 = genau bisher)
const wOf=s=>s<EX0?sm((EX0-s)/.07):s<=EX1?0:sm((s-EX1)/.06);

// ---------------------------------------------------------------- je Abstechen: Wahl und Uhr
function kOf(a){return a._ksAbst||(a._ksAbst={n:a._ksAbstN||0,cur:null,act:false,tEnd:null,g:null,min:null,end:null});}
function state(a){const K=kOf(a);
 const w=M.weapon(a),inW=a.wind>0&&a.technique==='groundFinish',inS=a.swing>0&&a.swingKind==='groundFinish';
 if(a.g?.dead||a.down||a.fallTimer>0||a.stagger>0||a.stun>0){K.act=false;K.tEnd=null;K.end=null;return null;}
 if(inW||inS){// neuer Abstich: am Zähler der Gangarten (finCount, Editor: Takt) – Nahaufnahmen spielen den Abstich nach, das ist kein neuer
  const key=a._ksGfKey??a.finCount,fresh=key!=null&&K.key!=null?K.key!==key:(!K.act||inW&&K.ph==='s');if(key!=null)K.key=key;
  if(fresh||!K.cur){K.n++;K.cur=pickOnce(a,K.n,inW);K.cur.dir=a._ksDir!=null?a._ksDir:Math.floor(hash(K.n*7349+((a.seed??0)|0)*13+11)*3);K.min=null;K.end=null;K.pr=null;}
  K.act=true;K.tEnd=null;K.ph=inW?'w':'s';return {K,C:K.cur,ph:K.ph,u:inW?cl(1-a.wind/Math.max(.01,a.windMax||.5),0,1):cl(1-a.swing/Math.max(.01,a.swingMax||.4),0,1),w};}
 // nach dem Stoß: Auslaufen in die Deckung (Editor gibt die Zeit vor, sonst Kampfzeit)
 if(K.act){K.act=false;K.tEnd=now();}
 if(!K.cur||!K.end)return null;const ed=a._ksGfE!=null&&a._ksGfT!=null?a._ksGfE-a._ksGfT:K.tEnd!=null?now()-K.tEnd:null;
 if(ed==null||ed<0||a.wind>0||a.swing>0)return null;if(ed>=tailOf(K.cur)){if(a._ksGfE==null)K.end=null;return null;}
 return {K,C:K.cur,ph:'t',u:ed,w};}

// Wahl einmal je Abstich: koennen-stufen.js (track) wählt sonst zusätzlich (doppelt gezählt). Ist track schon dran, dessen Wahl
// übernehmen; sonst selbst wählen und track mitteilen (finPose läuft im Bild vor KS.pose).
function pickOnce(a,n,inW){const T=a._ks||(a._ks={prev:'',n:0,cur:null}),ph=inW?'w':'s';
 if(T.prev===ph&&T.cur?.kind==='groundFinish')return {...T.cur};
 const c=pick(a,n,'groundFinish');T.n++;T.cur=c;T.prev=ph;return {...c};}
// Rumpf: koennen-stufen.js behandelt unbekannte Bewegungen wie den Hieb (Rumpf ×0,85–1,45, Nachkippen) – beim Abstechen
// ist der Rumpf aber genau bisher bzw. kommt aus dieser Datei. Darum hier nur die Bewegungs-Dateien.
{const motB=KS.motion;KS.motion=(a,w,m)=>{const gf=a.wind>0&&a.technique==='groundFinish'||a.swing>0&&a.swingKind==='groundFinish';
 if(!m?.enabled||!gf||!KS.applies(a,w,'groundFinish'))return motB(a,w,m);
 for(const p of Object.values(KS.plugins)){if(!p.motion||!KS.applies(a,w,p.id))continue;try{m=p.motion(a,w,m)||m;}catch(e){KS.lastError=e;}}return m;};}

// ---------------------------------------------------------------- Ladepunkte je Richtung (Hand relativ zur vorderen Schulter, Klingenwinkel)
// b = Anfänger-Anteil (1 bei Stufe 1, 0 bei Stufe 10); chop = hauend (Axt, Keule, Langschwert)
function loadOf(d,b,chop,sub){const big=sub===0?1.1:sub===1?.75:1;
 if(!chop)return [
   {x:lerp(10,2,b),y:lerp(-21,-33,b)*big,an:lerp(1.25,1.72,b),lean:lerp(1,-9,b)*big,drop:lerp(4,0,b)},        // über den Kopf: Hände vor der Stirn
   {x:lerp(11,5,b),y:lerp(-10,-19,b)*big,an:lerp(1.2,1.6,b),lean:lerp(2,-5,b)*big,drop:lerp(4.5,.5,b)},              // von der Schulter: neben dem Ohr
   {x:lerp(13,8,b),y:lerp(2,-6,b),an:lerp(1.35,1.5,b),lean:lerp(8,3,b),drop:lerp(8,3,b)}][d];                       // tief angesetzt: über dem Ziel, Gewicht drauf
 return [
  {x:lerp(-3,-6,b),y:lerp(-25,-30,b)*big,an:lerp(-2.2,-2.75,b),lean:lerp(-1.5,-8,b)*big,drop:lerp(2,0,b)},             // über den Kopf: Klinge hinter dem Kopf
  {x:lerp(7,4,b),y:lerp(-19,-22,b)*big,an:lerp(-1.55,-1.95,b),lean:lerp(-.5,-5,b)*big,drop:lerp(2.5,.5,b)},              // von der Schulter: Klinge steht
  {x:lerp(10,7,b),y:lerp(-6,-10,b),an:lerp(-.85,-1.25,b),lean:lerp(5,1.5,b),drop:lerp(5,2.5,b)}][d];}                 // tief angesetzt: kurz gehackt

// ---------------------------------------------------------------- Ablauf
// D = bisherige Haltung im Treffer, g = Deckung vor dem Abstechen. Liefert {main, angle, lean, drop, head, grip} in Figurenmaß.
function curve(C,ph,u,D,g,chop,swm){const s=sOf(C),b=1-s,d=C.dir|0,sub=C.sub|0,j=C.ph||0;
 const L0=loadOf(d,b,chop,sub),LH={x:L0.x+9+L0.lean,y:L0.y-49},r={main:null,angle:0,lean:0,drop:0,head:0,grip:1};
 const tr=k=>Math.sin(u*90+j*3+k)*b*1.5;                                                       // Zittern der Anfänger
 if(ph==='w'){
  // Könner sind bei 55 % oben und stehen still; Anfänger heben zu hoch, zögern (zittern), sacken dann auf den Ladepunkt
  const tU=lerp(.55,.75,b),k=sm(u/tU),over=b*Math.sin(cl((u-.35)/.5,0,1)*PI)*4;
  r.main={x:lerp(g.main.x,LH.x,k)+tr(0)*.8*sm(u/.5),y:lerp(g.main.y,LH.y,k)-over+tr(1)*1.1*sm(u/.5)};
  r.angle=g.ang+(chop?L0.an-g.ang:adiff(L0.an,g.ang))*k+tr(2)*.09;r.lean=L0.lean*k;r.drop=L0.drop*k;r.head=lerp(-.5,1.5,b)*k;r.grip=sm((u-.1)/.4);
  return r;}
 if(ph==='s'){const t=cl(u/EX0,0,1);
  // Anfänger: holen oben noch einmal nach (bis 22 %), dann hastig (spät, schnell); Könner: glatt, früh am Ziel
  const hitch=b*Math.sin(cl(t/.16,0,1)*PI)*3;let q=t<.16*b?0:(t-.16*b)/(1-.16*b);q=lerp(1-(1-q)**2.2,q*q*(1.5-.5*q),b);
  const mid={x:lerp(LH.x,D.main.x,.5)+(chop?13:3)*(1-b*.4),y:lerp(LH.y,D.main.y,.5)+(chop?4:0)};// leicht vorn herum gewölbt
  r.main={x:lerp(lerp(LH.x,mid.x,q),lerp(mid.x,D.main.x,q),q)+tr(0)*.6*(1-q),y:lerp(lerp(LH.y,mid.y,q),lerp(mid.y,D.main.y,q),q)-hitch+tr(1)*.8*(1-q)};
  // Hauend: Klinge dreht über oben nach vorn; stechend: Spitze bleibt unten
  r.angle=L0.an+(chop?(D.angle-L0.an):adiff(D.angle,L0.an))*sm(Math.min(1,q*1.08));
  const qb=sm(lerp(q,t,.65));r.lean=lerp(L0.lean,D.lean,qb);r.drop=lerp(L0.drop,D.drop,qb);// Rumpf geht gleichmäßiger mit als die Hand
  r.head=lerp(lerp(-.5,1.5,b),0,q);r.grip=1;
  if(u<=EX1)return r;}
 // nach dem Treffer: eine Zeitachse vom Stoß ab 0,60 bis zum Ende des Auslaufens (tn 0 → 1)
 const TA=(1-EX1)*swm+tailOf(C),tn=ph==='s'?(u-EX1)*swm/TA:((1-EX1)*swm+u)/TA;
 return afterPose(C,D,g,chop)(cl(tn,0,1));}

// Nach dem Treffer (tn 0 → 1 über restlichen Stoß und Auslaufen): drin halten (wuchtig/nachdrücken tiefer nach), herausziehen
// (Könner in einem Zug, Anfänger mit zwei Rucken), in die Deckung (Anfänger schwanken nach)
function afterPose(C,D,g,chop){const s=sOf(C),b=1-s,sub=C.sub|0;
 const dn=sub===0?2+2*b:sub===2?2.5+1.5*b:.5,dl=sub===0?2+3*b:sub===2?3+2*b:.5+2*b;// tiefer nach, Oberkörper vor (Anfänger kippen)
 const hE=sub===1?lerp(.08,.2,b):sub===0?lerp(.24,.34,b):lerp(.3,.4,b),pE=hE+lerp(.3,.4,b),gS=pE-lerp(.12,.04,b);// halten bis hE, ziehen bis pE, Deckung ab gS
 const pull=chop?{x:-3-2*b,y:-18-3*s}:{x:-1-2*b,y:-20-4*s};                       // herausgezogen: Hand hoch (Könner gerade, Anfänger nach hinten)
 return tn=>{const r={main:null,angle:0,lean:0,drop:0,head:0,grip:1,foot:0};
  const inP=sm(tn/Math.max(.04,hE))*(1-sm((tn-hE)/(pE-hE))),twist=sub===2?Math.sin(cl((tn-.03)/Math.max(.05,hE-.03),0,1)*PI*2)*(.22+.1*s):0;
  let k=cl((tn-hE)/(pE-hE),0,1);k=lerp(sm(k),cl(sm(k/.5)*.42+sm((k-.55)/.45)*.58,0,1),b);
  const P0={x:D.main.x+.5*dn*inP,y:D.main.y+dn*inP};
  let m={x:lerp(P0.x,D.main.x+pull.x,k),y:lerp(P0.y,D.main.y+pull.y,k)};
  let an=D.angle+twist+(chop?-.5*k:(-.25*b)*k);
  let lean=lerp(D.lean+dl*inP,D.lean*lerp(.35,.6,b)-2.5*b*Math.sin(k*PI),k),drop=lerp(D.drop+(sub===0?2:1)*inP,D.drop*lerp(.3,.75,b),k);
  r.head=lerp(lerp(-1.5,1.5,b),lerp(-2.5,1,b),k);r.grip=b>.45?1-sm(tn/.08)*(1-sm((k-.6)/.4)):1;// Anfänger lassen mit der freien Hand los und stützen sich
  const e=sm((tn-gS)/(1-gS));
  m=lp(m,g.main,e);an=an+adiff(g.ang,an)*e;lean=lerp(lean,0,e)-1.6*b*Math.sin(e*PI)*(1-e);drop=lerp(drop,0,e);r.head=lerp(r.head,0,e);r.grip=lerp(r.grip,0,e);
  m.y-=Math.sin(e*PI)*2*b;                                                          // Anfänger heben die Waffe müde nach
  r.foot=b*b*Math.sin(cl(tn/.35,0,1)*PI*.5)*(1-e);
  r.main=m;r.angle=an;r.lean=lean;r.drop=drop;return r;};}

// ---------------------------------------------------------------- Prüfungen: Klinge nie durch den Kopf, Arm, Spitze nie in den Boden
function headHit(main,an,lean,tipL){const hx=lean+BASE.v+1,hy=-66,R=13.5,dx=Math.cos(an),dy=Math.sin(an);for(let k=-BACK.v;k<=tipL;k+=2){if(k>-3&&k<4)continue;const px=main.x+dx*k,py=main.y+dy*k;if((px-hx)**2+(py-hy)**2<R*R)return true;}return false;}
function handIn(m,lean){return (m.x-lean-BASE.v-1)**2+(m.y+66)**2<15*15;}// Hand nicht im Gesicht (Kopf 13 + Hand 2)
function headSafe(main,an,lean,tipL){if(handIn(main,lean)){main={...main};for(let i=0;i<24&&handIn(main,lean);i++)main.x+=.7;}if(!headHit(main,an,lean,tipL))return {main,an};
 const m={...main};for(let i=0;i<40&&headHit(m,an,lean,tipL);i++)m.x+=.7;if(!headHit(m,an,lean,tipL))return {main:m,an};// zuerst Hand vor (Klinge vor dem Gesicht)
 for(let k=1;k<=24;k++)for(const sg of [1,-1]){const x=an+sg*k*.05;if(!headHit(main,x,lean,tipL))return {main,an:x};}return {main,an};}
// Arm kürzen, aber nicht zurück ins Gesicht (dann lieber etwas gestreckt)
function armFit(hs,lean,tipL){const m=armLen(hs.main,lean,ARM+1.5);for(let t=1;t>0;t-=.1){const q=lp(hs.main,m,t);if(!headHit(q,hs.an,lean,tipL)&&!handIn(q,lean))return q;}return hs.main;}
function armLen(main,lean,max){const S={x:lean+BASE.v+9,y:-49},dx=main.x-S.x,dy=main.y-S.y,dd=Math.hypot(dx,dy);return dd>max?{x:S.x+dx*max/dd,y:S.y+dy*max/dd}:main;}
const ARM=31,BASE={v:0},BACK={v:3};// BACK: Griffende hinter der Hand (Axt/Keule länger)
// BASE: übrige Rumpfneigung der Figur (Brust x minus eigene Neigung, aus dem letzten Bild)                     // Hand höchstens 31 von der vorderen Schulter (Arm 2 × 14 leicht gestreckt; bisher oben 37,7)

// Ausweichen vor dem Kopf vorausberechnet: wie weit die Hand je Zeitpunkt vor muss (Klinge, Schaft, Hand frei vom Kopf), über die
// Nachbarzeiten gestreckt (weiches Vor- und Zurücknehmen statt Springen); je Abstich einmal gerechnet
function prof(K,key,f,tipL,n=40){K.pr=K.pr||{};if(K.pr[key])return K.pr[key];const req=[];
 for(let i=0;i<=n;i++){const P=f(i/n);let d=0;while(d<30&&(headHit({x:P.main.x+d,y:P.main.y},P.angle,P.lean,tipL)||handIn({x:P.main.x+d,y:P.main.y},P.lean)))d+=.7;req.push(d);}
 const out=req.map((_,i)=>Math.max(...req.map((r,j)=>r*Math.max(0,1-Math.abs(i-j)/6))));return K.pr[key]=out;}
const at=(arr,p)=>{const n=arr.length-1,x=cl(p,0,1)*n,i=Math.min(n-1,Math.floor(x));return lerp(arr[i],arr[i+1],x-i);};

// ---------------------------------------------------------------- Haken in gangarten.js (finPose): Ausholen und Stoß
let wrapped=false;
function install(){const G=M.gait;if(wrapped||!G?.finPose)return;wrapped=true;const orig=G.finPose;
 G.finPose=(a,sc,scY)=>{const O=orig(a,sc,scY);if(!O||!KS.active||a.pierceContact?.grab)return O;const w=M.weapon(a);if(!w||!KS.applies(a,w,'groundFinish'))return O;
  const st=state(a);if(!st||st.ph==='t')return O;BASE.v=st.K.base||0;
  // bisherige Haltung im Treffer: gleiche Rechnung mit dem Stoß bei 50 %
  const sv={wind:a.wind,swing:a.swing,swingMax:a.swingMax,finHold:a.finHold};let D;
  try{a.wind=0;a.swingMax=a.swingMax||.4;a.swing=a.swingMax*.5;a.finHold=0;D=orig(a,sc,scY);}finally{Object.assign(a,sv);}
  if(!D)return O;
  const K=st.K;if(!K.g)K.g={main:{x:16,y:-40},off:{x:-14,y:-40},ang:-.9};
  const chop=isChop(w),shield=!!M.usableShield?.(a)&&!w.twoHand,tipL=tipOf(w),b=1-sOf(st.C);BACK.v=backOf(w);
  const r=curve(st.C,st.ph,st.u,D,K.g,chop,a.swingMax||.4);K.D=D;K.swm=a.swingMax||.4;
  const wf=st.ph==='w'?1:wOf(st.u);
  let main=lp(O.main,r.main,wf),angle=O.angle+(chop&&st.ph!=='t'?r.angle-O.angle:adiff(r.angle,O.angle))*wf,lean=lerp(O.lean,r.lean,wf),drop=lerp(O.drop,r.drop,wf);
  if(wf>0){const key=w.id+(st.ph==='w'||st.u<=EX1?'v':'n'),swm=a.swingMax||.4;
   const pr=st.ph==='w'||st.u<=EX1?prof(K,key,p=>p<=.5?curve(st.C,'w',p*2,D,K.g,chop,swm):curve(st.C,'s',(p-.5)*2*EX0,D,K.g,chop,swm),tipL):prof(K,key,v=>afterPose(st.C,D,K.g,chop)(v),tipL);
   const TA=(1-EX1)*swm+tailOf(st.C),pp=st.ph==='w'?st.u/2:st.u<=EX1?.5+st.u/EX0/2:(st.u-EX1)*swm/TA;main={x:main.x+at(pr,pp)*wf,y:main.y};
   main=armLen(main,lean,Math.max(ARM,Math.hypot(O.main.x-lean-BASE.v-9,O.main.y+49)*(1-wf)));const hs=headSafe(main,angle,lean,tipL);main=armFit(hs,lean,tipL);angle=hs.an;}
  // freie Hand: am Griff (wie bisher) oder (Anfänger nach dem Treffer) auf dem Knie; mit Schild die Schildhand
  let off;if(shield){const S2={x:lerp(-3,-13,b)+lean*.6,y:lerp(-47,-37,b)};off=st.ph==='w'?lp(K.g.off,S2,sm(st.u/.5)):lp(O.off,{x:S2.x+3,y:S2.y+4},wf);}
  else{const gp={x:main.x-3,y:main.y+5},knee={x:lean*.5+9,y:-30+drop*.2};off=st.ph==='w'?lp(K.g.off,gp,sm((st.u-.05)/.45)):lp(O.off,lp(knee,gp,r.grip),wf);}
  K.end={main:{...main},angle,lean,drop,off:{...off}};K.lastLean=lean;
  if(st.ph==='s'){const dT=st.u-HIT;if(Math.abs(dT)<.06){const dev=Math.hypot(main.x-O.main.x,main.y-O.main.y)+Math.hypot(off.x-O.off.x,off.y-O.off.y)+Math.abs(lean-O.lean)+Math.abs(drop-O.drop),da=Math.abs(adiff(angle,O.angle));
   if(!K.min||Math.abs(dT)<Math.abs(K.min.dT))K.min={dT,dev,da,t:now()};}}
  return {lean,drop,main,off,angle};};}

function tailPose(a,w,st,g){return curve(st.C,'t',st.u,st.K.D,g,isChop(w),st.K.swm||.4);}
// ---------------------------------------------------------------- Eintrag
KS.plug('groundFinish',{name:'Abstechen am Boden',SUB:['wuchtig','knapp','nachdrücken'],DIR:['über den Kopf','von der Schulter','tief angesetzt'],spear:true,
 // Stufe aus Abstech-Technik (moves.groundFinish) und Waffenbeherrschung, halb und halb (Standard wie beim Hieb, KS.skillOf)
 pose:(a,w,o,mh,oh,ang)=>{install();const K=kOf(a);
  const busy=a.wind>0&&a.technique==='groundFinish'||a.swing>0&&a.swingKind==='groundFinish';
  const st=busy?null:state(a);
  // Deckung merken, solange nicht abgestochen und nicht ausgelaufen wird
  if(!busy&&!st){if(!(a.wind>0||a.swing>0))K.g=K.g?{main:lp(K.g.main,mh,.35),off:lp(K.g.off,oh,.35),ang:K.g.ang+adiff(ang,K.g.ang)*.35}:{main:{...mh},off:{...oh},ang};return null;}
  if(busy){if(o?.chest&&K.lastLean!=null)K.base=cl(o.chest.x-K.lastLean,-20,20);return null;}if(!K.end||!K.D)return null;
  // Auslaufen in die Deckung (bisher: Sprung): dieselbe Zeitachse wie nach dem Treffer im Stoß
  const r=tailPose(a,w,st,{main:mh,ang});BACK.v=backOf(w);BASE.v=(o?.chest?.x??r.lean)-r.lean;const b=1-sOf(st.C),tipL=tipOf(w),tl=tailOf(st.C);
  const pr=K.D?prof(K,w.id+'n',v=>afterPose(st.C,K.D,K.g||{main:mh,ang},isChop(w))(v),tipL):null,swm=K.swm||.4,TA=(1-EX1)*swm+tl;
  let main=armLen({x:r.main.x+(pr?at(pr,((1-EX1)*swm+st.u)/TA):0),y:r.main.y},r.lean,ARM+(pr?at(pr,((1-EX1)*swm+st.u)/TA):0)),angle=r.angle;
  // Spitze nie in den Boden (Boden bei y ≈ −3 im Figurenmaß), vor der Kopfprüfung
  if(main.y+Math.sin(angle)*tipL>-3&&Math.cos(angle)>=0){const lim=Math.asin(cl((-3-main.y)/tipL,-1,1));angle=Math.min(angle,lim);}
  const hs=headSafe(main,angle,r.lean,tipL);main=armFit(hs,r.lean,tipL);angle=hs.an;
  const gp={x:main.x-3,y:main.y+5},knee={x:r.lean*.5+9,y:-30+r.drop*.2},E=K.end;
  const off=M.usableShield?.(a)&&!w.twoHand?lp(E.off,oh,sm(st.u/(tl*(.6+.4*b)))):lp(lp(E.off,lp(knee,gp,r.grip),sm(st.u/.06)),oh,sm((st.u/tl-.35)/.65));
  return {main,off,angle,level:st.C.lv,front:st.u<tl*.65&&!M.usableShield?.(a)/* ARM1: Hand noch am Griff */};},
 motion:(a,w,m)=>{const st=state(a);if(!st||st.ph!=='t'||!st.K.D)return m;const r=tailPose(a,w,st,st.K.g||{main:{x:16,y:-40},ang:-.9});m.lean+=r.lean;m.head+=r.head;return m;},
 body:(a,w)=>{const st=state(a);if(!st)return null;const moving=(a.moveSpeed||0)>5;
  // Stolperschritt der Anfänger nach dem Treffer (vorderer Fuß), Könner bleiben stehen; im Auslaufen Senkung bis 0
  let foot=0,lift=0;if(st.ph==='s'&&st.u>EX1&&st.K.D)foot=curve(st.C,'s',st.u,st.K.D,st.K.g,isChop(w),st.K.swm||.4).foot;else if(st.ph==='t'&&st.K.D){const r=tailPose(a,w,st,st.K.g||{main:{x:16,y:-40},ang:-.9});foot=r.foot;lift=r.drop;}
  const b=1-sOf(st.C);if(moving||!foot&&!lift)return lift?{lift,feet:{l:{x:0,y:0,toe:0},r:{x:0,y:0,toe:0}}}:null;
  const up=Math.sin(cl(foot,0,1)*PI)*2.5*b;
  return {lift,feet:{l:{x:-foot*1.5,y:0,toe:0},r:{x:foot*6,y:-up,toe:-.1*up}}};},
 editor:{label:'Abstechen am Boden (KS11)',count:'Abstiche',layout:{dx:78,keepFoe:true},
  params:(T,o)=>{only=!!(o.mode==='fight'&&o.only);if(only){T.gfDmg*=.35;T.gfDeathBase=0;T.gfDeathMax=0;T.gfEnergy=6;T.gfDownAcc=.99;T.gfAcc=.9;T.gfAccMax=.99;}},
  setup:({figs,foes,mode})=>{install();tk.last=-1e9;wrapShots();if(mode==='fight')return;figs.forEach((a,i)=>{const f=foes[i];lie(f);f.x=a.x+30;f.y=a.y-(M.gait?.FIN_DY??14);const sp=M.gait?.finSpot?.(a,f,'chest');if(sp)f.x+=a.x-sp.x;a._ksAbst=null;});
   const w=M.weapon(figs[0]);SW=M.meleeTiming?.(figs[0].g,w,'groundFinish')?.swing||.4;},
  drive:({clock,mode,figs,foes,freeze,dir,sub,at,battle})=>{install();
   if(mode==='fight'){if(!only||!battle)return;// nur diese Bewegung: wer steht und nicht kämpft, wird ab und zu umgeworfen (nur im Editor)
    const t=battle.time;if(t-tk.last<2.6)return;const st=battle.actors.filter(a=>!a.g.dead&&!a.down&&!(a.fallTimer>0)&&!(a.wind>0)&&!(a.swing>0));if(st.length<2)return;
    const v=st[Math.floor(t/2.6)%st.length];if(M.knockdown?.(v,'Aus dem Gleichgewicht (Editor)',4.2))tk.last=t;return;}
   const per=REST+WIND+SW+TAIL;let tc=clock%per,loop=Math.floor(clock/per);
   if(freeze)tc=REST+({wind:WIND*.85,early:WIND+SW*.3,hit:WIND+SW*HIT,follow:WIND+SW*.86}[freeze]??0);if(at!=null){tc=REST+at;loop=0;}
   const e=tc-REST;
   figs.forEach((a,i)=>{const f=foes[i];lie(f);a._ksSub=sub==='auto'?null:+sub;a._ksDir=dir==='cycle'?loop%3:+dir;a.energy=0;a.pendingStrike=null;a.cool=9;a.hit=0;a.moveSpeed=0;a.finHold=0;
    if(e<0){a._ksAbst=a._ksAbst?{...a._ksAbst,cur:null,act:false,end:null,key:null,n:loop}:null;a._ksAbstN=loop;}a._ksGfKey=loop;// Vorführung: jeder Takt ein neuer Abstich (Bildbogen: immer derselbe)
    a._ksGfE=e;a._ksGfT=WIND+SW;
    if(e>=0&&e<WIND){a.state='attack';a.technique='groundFinish';a.windMax=WIND;a.wind=Math.max(1e-4,WIND-e);a.swing=0;a.target=f.id;a.finisher={target:f.id,part:'chest',started:true};}
    else if(e>=WIND&&e<WIND+SW){a.state='attack';a.technique='groundFinish';a.wind=0;a.swingKind='groundFinish';a.swingMax=SW;a.swing=Math.max(1e-4,SW-(e-WIND));a.target=f.id;a.finisher={target:f.id,part:'chest',started:true};}
    else{a.wind=0;a.swing=0;a.state=e>0&&e<WIND+SW+TAIL?'attack':'idle';a.finisher=null;a.technique=null;}});},// Auslaufen: „attack“, sonst zeichnet der Figuren-Zwischenspeicher die ruhige Figur verzögert
  current:a=>{const K=a._ksAbst;return K&&(K.act||K.end)?K.cur:null;}}
});
const WIND=.55,REST=.5,TAIL=.7;let SW=.4,only=false;const tk={last:-1e9};
function lie(f){Object.assign(f,{state:'fallen',fallTimer:9,fallDuration:10,riseDuration:1.25,fallSide:-1,down:false,a:Math.PI,wind:0,swing:0,cool:9,hit:0,facePain:0,pendingStrike:null});}

// ---------------------------------------------------------------- echter Kampf: Treffer und Nahaufnahmen prüfen
const last={imp:null,other:null};
const put=msg=>{window.KS11.log.push(msg);const el=document.getElementById('log');if(el){const d=document.createElement('div');d.innerHTML=msg;el.prepend(d);}};
{const R=M.combatResponses;if(R?.groundImpact&&!R.__ks11){const orig=R.groundImpact;R.groundImpact=(a,b,d,w,id)=>{const out=orig.call(R,a,b,d,w,id);window.KS11.calls++;try{onGround(a,b,id);}catch(e){console.error(e);}return out;};R.__ks11=true;}
 if(R?.impact&&!R.__ks11i){const oi=R.impact;R.impact=(a,b,...r)=>{const out=oi.call(R,a,b,...r);if(b?.g&&M.s.battle)last.other={v:b.g,t:M.s.battle.time};return out;};R.__ks11i=true;}}// andere Treffer (Hieb, Stich …) auf dasselbe Opfer: Nahaufnahme gehört dann nicht zum Abstich
function onGround(a,b,id){if(!KS.active||typeof document==='undefined'||document.getElementById('move')?.value!=='groundFinish')return;const K=a?._ksAbst,bt=M.s.battle;if(!bt||!K?.cur)return;const t=bt.time;
 const C=K.cur;last.imp={v:b?.g,t,used:false,side:a.team?'rechts':'links',C,K};
 setTimeout(()=>{const m=K.min,inW=m&&Math.abs(m.dT)<=.0501,good=!inW||m.dev<.05&&m.da<.01;window.KS11.hits.push({t,dT:m?.dT,dev:inW?m.dev:null,good});
  put(`<b>Abstich ${a.team?'rechts':'links'}</b> ${KS.describe(C)} · ${['über den Kopf','von der Schulter','tief angesetzt'][C.dir|0]} · ${M.partName?.(id)||id} · Kampfzeit ${t.toFixed(2)} s · `+(inW?`Bild im Treffer bei ${Math.round((m.dT+HIT)*100)} % des Stoßes (Treffer 55 %) · Abweichung von bisher <span class="${good?'ok':'bad'}">${m.dev.toFixed(2)} px / ${m.da.toFixed(3)} rad</span>`:`<span class="leise">kein gezeichnetes Bild im Trefferfenster ±5 %</span>`));},150);}
function wrapShots(){const IS=M.injuryShots;if(!IS?.config||IS.config._ks11)return;const orig=IS.config.onShot;
 IS.config.onShot=(on,o)=>{if(document.getElementById('move')?.value!=='groundFinish'||!on)return orig?.(on,o);
  const cw=document.getElementById('cuWrap');if(cw)cw.style.display='';const b=M.s.battle,L=last.imp;if(!b)return;const bt=b.time;
  if(o&&o.fresh===false||o?.fall||['collapse','death'].includes(o?.kind)){put(`<span class="leise">Folgebild (Sturz/Tod zeigt die Ursache)</span> · Kampfzeit ${bt.toFixed(2)} s`);return;}
  if(!L||L.v!==o?.g||last.other&&last.other.v===o?.g&&last.other.t>L.t||bt-L.t>.5){put(`<span class="leise">Nahaufnahme nach anderer Bewegung</span> (${o?.injury||o?.kind||''}) · Kampfzeit ${bt.toFixed(2)} s`);return;}
  if(L.used){put(`<span class="leise">Folgebild zum selben Treffer</span> · Kampfzeit ${bt.toFixed(2)} s`);return;}L.used=true;const dt=bt-L.t;
  setTimeout(()=>{const stood=M.s.battle&&Math.abs(M.s.battle.time-bt)<.02,m=L.K.min;
   put(`<b>${L.side}</b> Abstich ${KS.describe(L.C)} · Treffer ${L.t.toFixed(2)} s · Nahaufnahme ${bt.toFixed(2)} s <span class="${Math.abs(dt)<.05?'ok':'bad'}">(Δ ${dt.toFixed(2)} s)</span> · Abweichung von bisher ${m&&Math.abs(m.dT)<=.0501?`<span class="${m.dev<.05?'ok':'bad'}">${m.dev.toFixed(2)} px</span>`:'<span class="leise">kein Bild im Trefferfenster (Kampf steht für die Nahaufnahme)</span>'} · Kampf steht im Treffer <span class="${stood?'ok':'bad'}">${stood?'ja':'nein'}</span> · ${o?.injury||o?.kind||''}`);
   window.KS11.shots.push({dt,dev:m&&Math.abs(m.dT)<=.0501?m.dev:null,stood});},140);};
 IS.config._ks11=true;}
window.KS11={setBack:v=>{BACK.v=v;},setBase:v=>{BASE.v=v;},calls:0,shots:[],hits:[],log:[],curve,afterPose,loadOf,wOf,tailOf,headHit,HIT,EX0,EX1,WIND,REST,TAIL,get SW(){return SW;},install};
})();
