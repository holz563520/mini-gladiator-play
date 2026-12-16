'use strict';
// =====================================================================================================
// WAS DIE DATEI TUT: KÖNNENSSTUFEN · Schildstoß (KS10 aus KOENNEN_FAHRPLAN.md) · eigene Datei (Regel 6), trägt sich mit
// KS.plug('bash',…) ein. Nur Grafik, aktiv nur mit M.skillMoves.active (Editor; im Spiel seit KS15 über koennen-spiel.js).
//
// Bisher (sim.js shieldBash, arena.js): 0,44 s (T.sbTime), Treffer nach 0,22 s (T.sbWind, also bei der Hälfte). Der Schild
// gleitet waagerecht auf Schulterhöhe vor (x 9 → 34 → 9, y −47), die Waffenhand springt auf die Hüfte (7, −36), Rumpf und
// Beine bleiben stehen; am Anfang und Ende springen beide Hände aus bzw. in die Deckung.
// Jetzt je Stufe (1–10), Richtung und Ausführung:
//  Anfänger laden weit und sichtbar (Schild zurück an die hintere Schulter, Oberkörper zurück), zögern und zittern, reißen
//  dann los; die Waffe sackt nach vorn unten, nach dem Stoß fliegt der Waffenarm zum Ausgleich hoch, sie fallen dem Schild
//  hinterher (Oberkörper vor, Stolperschritt), der Schild sinkt und kommt spät zurück.
//  Könner laden kaum (Schild sinkt nur an den Körper), stoßen glatt aus Hüfte und Schulter, die Waffe liegt an der Hüfte
//  mit der Spitze zum Gegner und setzt nach dem Stoß sofort zum Gegenstoß an; der Schild ist gleich wieder in der Deckung.
//  Richtungen: gerade (Schulterhöhe), von unten (Rand voran, steigt zum Kinn), von oben (Rand voran, fällt).
//  Ausführungen: wuchtig (mit der Schulter, tief geladen, weit durch), kurz (nur der Arm, schnell zurück),
//  nachdrücken (nach dem Treffer weiter schieben und halten).
// Treffer bleibt genau: ±12 ms um den Treffer (0,22 s nach Beginn) Hände, Waffe, Rumpf, Körper und Schild genau bisher,
// ganz eingeblendet 70 ms davor und 90 ms danach. Zeiten, Treffer, Schaden, Kampfzufall unverändert (kein M.rng).
// Haken: arena.js eine Zeile „KS10“ nach dem bisherigen Schildstoß (ruft after()); Rumpf, Körper und Stufe über KS.plug.
// =====================================================================================================
(()=>{const M=window.MG,KS=M?.skillMoves;if(!KS?.plug)return;const {cl,hash,pick,PI,adiff}=KS.lib;
const SB=.44,HIT=.22;          // Dauer und Treffer wie sim.js (T.sbTime, T.sbWind)
const EX=.012,FPRE=.004,FPOST=.05;// genau bisher ±12 ms; der Weg endet und beginnt selbst genau in der Treffer-Haltung (ganz eingeblendet 16 ms davor, 62 ms danach)
const BL=34;                   // Klingenlänge für die Kopfprüfung (Gladius gezeichnet)
const sm=t=>{t=cl(t,0,1);return t*t*(3-2*t);};
const lerp=(a,b,t)=>a+(b-a)*t,lp=(p,q,t)=>({x:lerp(p.x,q.x,t),y:lerp(p.y,q.y,t)});
function strikePhase(t){t=cl(t,0,1);if(t<=0)return 0;if(t>=1)return 1;const u=t**1.7,v=(.93735*(1-t))**1.7;return u/(u+v);}
// bisheriger Schildstoß (arena.js), damit der Treffer genau sitzt
const oldOff=u=>({x:9+Math.sin(strikePhase(u)*PI)*25,y:-47}),OLD_MAIN={x:7,y:-36};
// Gewicht der Abweichung von bisher (0 im Treffer)
const wOf=e=>{const d=e-HIT;return sm((Math.abs(d)-EX)/(d<0?FPRE:FPOST));};
const now=()=>M.s?.battle?.time??0;

// ---------------------------------------------------------------- je Schildstoß: Wahl und Uhr
function state(a){if(a.down||a.g?.dead||a.fallTimer>0||a.stagger>0){if(a._ksBash)a._ksBash.live=false;return null;}const t=a.shieldBashTimer||0;let K=a._ksBash;if(!K)K=a._ksBash={n:a._ksBashN||0,cur:null,last:0,tEnd:null,live:false,hist:[]};
 // neuer Stoß: Beginn aus Kampfzeit und Restzeit (auch wenn die Figur außer Sicht war); Vorführung: drive legt je Takt K neu an
 const t0=t>0?now()-(SB-t):null,fresh=t>0&&(a._ksBashE!=null?(K.last<=0||t>K.last+.02):(K.t0==null||Math.abs(t0-K.t0)>.06));if(t>0)K.t0=t0;
 if(fresh){K.n++;K.cur=pick(a,K.n,'bash');K.cur.dir=a._ksDir!=null?a._ksDir:Math.floor(hash(K.n*7349+((a.seed??0)|0)*13+11)*3);K.tEnd=null;K.hist=[];K.min=null;}
 if(t<=0&&K.last>0)K.tEnd=now();K.last=t;
 let e=null;if(a._ksBashE!=null)e=a._ksBashE;else if(t>0)e=SB-t;else if(K.tEnd!=null)e=SB+(now()-K.tEnd);
 if(!K.cur||e==null||e<0||e>=SB+tailOf(K.cur)){K.live=t>0&&!!K.cur;return K.live?{K,C:K.cur,e:SB-t}:null;}
 K.live=true;return {K,C:K.cur,e};}
const sOf=C=>(C.lv-1)/9;
const tailOf=C=>{const s=sOf(C);return (C.sub===1?.12:.24)+.3*(1-s)-(s>.8?.08:0);};

// ---------------------------------------------------------------- Ablauf (u = Zeit/0,44 s, Treffer bei u = 0,5)
// Liefert alles relativ zur Brust (Schild, Waffenhand) plus Rumpf, Körper und Schildlage. g = Grundhaltung (Deckung).
function curve(C,e,g){const s=sOf(C),b=1-s,d=C.dir|0,sub=C.sub|0,u=e/SB,j=C.ph,
  big=sub===0?1.15:sub===1?.6:1,press=sub===2,
  uL=.20-.08*s-(sub===1?.02:0),uH=uL+.04*b*(sub===1?.5:1),               // Laden fertig, Zögern bis uH
  uF=.5+(press?.2:sub===1?.13:.14)+.08*b,uR=uF+(press?.32:.3)+.3*b-(sub===1?.06*b:0); // Nachschub, zurück in Deckung
 // Schild (relativ zur Brust): Deckung → Laden → Treffer (bisher, absolut) → durch → Deckung
 const amp=(.45+.55*b)*big,jx=Math.sin(j)*1.2,jy=Math.cos(j*1.7)*1.2;
 const L=[{x:-3-13*amp*b,y:7-8*amp*b},{x:-2-9*amp*b,y:15+4*amp*b},{x:-3-10*amp*b,y:-2-10*amp*b}][d];L.x+=jx;L.y+=jy;
 const F=[{x:27+8*b+(press?6:0)+(sub===0?2:0),y:-2+5*b},{x:24+6*b+(press?5:0),y:-4-3*b},{x:25+6*b+(press?5:0),y:6+5*b}][d];
 // Waffenhand und Klingenwinkel
 const mL={x:lerp(13,8,b),y:lerp(16,20,b)},aL=lerp(-.12,.75,b);                    // Laden: Könner Hüfte, Spitze vor; Anfänger sackt
 const mF={x:lerp(11,-2,b),y:lerp(12,13,b)},aF=lerp(-.2,1.35,b);                 // danach: Könner Gegenstoß (Spitze zum Gegner); Anfänger Arm sackt, Spitze fällt nach vorn unten
 const lean=[-3.5*amp,-1.5*amp,-4.5*amp][d]*b+1.2*s,leanF=4.5*b*big+(press?2:0)+1.5*s,head=-1.5*b,headF=2.5*b;
 const r={off:null,main:null,ang:0,lean:0,tilt:0,head:0,lift:0,foot:0,stilt:0,sq:1,abs:false};
 if(u<uL){const t=sm(u/uL);r.off=lp(g.off,L,t);r.main=lp(g.main,mL,t);r.ang=lerp(g.ang,aL,t);r.lean=lean*t;r.head=head*t;}
 else if(u<uH){const k=(u-uL)/Math.max(.001,uH-uL),tr=Math.sin(u*SB*70+j)*1.1*b;r.off={x:L.x-k*1.5*b+tr*.6,y:L.y+tr};r.main={x:mL.x,y:mL.y+tr*.5};r.ang=aL+tr*.04;r.lean=lean;r.head=head;}
 else if(u<.5){let t=(u-uH)/(.5-uH);t=lerp((sm(t)+t)/2,t*t*(1.6-.6*t),b);        // Anfänger reißen (spät, schnell), Könner glatt und mit Wucht ins Ziel
  const L2=u<uH+.001?L:{x:L.x-1.5*b,y:L.y};r.off={x:L2.x,y:L2.y,to:oldOff(.5),t};r.main={x:mL.x,y:mL.y,toAbs:OLD_MAIN,t};r.ang={from:aL,t};r.lean=lean*(1-t);r.head=head*(1-t);}
 else if(u<uF){const t=sm((u-.5)/(uF-.5));r.off={fromAbs:oldOff(.5),x:F.x,y:F.y,t};r.main={fromAbs:OLD_MAIN,x:mF.x,y:mF.y,t};r.ang={to:aF,t};r.lean=leanF*t;r.head=headF*t;r.foot=t;}
 else{const t=sm((u-uF)/Math.max(.001,uR-uF)),sag=press?0:3*b*Math.sin(Math.min(1,t)*PI);r.off=lp({x:F.x,y:F.y+sag},g.off,t);r.main=lp(mF,g.main,t);r.ang=lerp(aF,g.ang,t);r.lean=leanF*(1-t);r.head=headF*(1-t);r.foot=1-t;}
 r.tilt=r.lean*.012;
 // Schildlage: Rand voran (von unten: unterer Rand, von oben: oberer Rand), Anfänger wackeln
 const ld=u<.5?sm(u/.5)*(1-sm((u-.42)/.08)):-(1-sm((u-.5)/Math.max(.001,uR-.5)))*sm((u-.5)/.06);
 r.stilt=[0,-.35,.4][d]*ld*(.6+.4*b)+Math.sin(u*SB*40+j)*.06*b*(u<uR?1:0);
 // Körper: Könner sinken beim Laden etwas in die Knie, nach dem Treffer gehen alle mit dem Gewicht tiefer (wuchtig am meisten); im Treffer wie bisher
 r.lift=1.2*s*sm(u/Math.max(.001,uL))*(1-sm((u-uH)/Math.max(.001,.5-uH)))+(sub===0?2.5:1.2)*sm((u-.5)/.12)*(1-sm((u-uF)/Math.max(.001,uR-uF)));
 return {r,s,u,uR};}

// ---------------------------------------------------------------- Haltung für arena.js
function blend(a,w,mh,oh,ang,o,st){const {C,e,K}=st,g=K.g||{off:{...oh},main:{...mh},ang};const ch=o?.chest||K.chest||{x:0,y:-50};
 const {r}=curve(C,e,{off:{x:g.off.x-ch.x,y:g.off.y-ch.y},main:{x:g.main.x-ch.x,y:g.main.y-ch.y},ang:g.ang});
 const abs=(p,fallback)=>{if(!p)return fallback;if(p.to){return {x:lerp(p.x+ch.x,p.to.x,p.t),y:lerp(p.y+ch.y,p.to.y,p.t)};}if(p.toAbs)return {x:lerp(p.x+ch.x,p.toAbs.x,p.t),y:lerp(p.y+ch.y,p.toAbs.y,p.t)};if(p.fromAbs)return {x:lerp(p.fromAbs.x,p.x+ch.x,p.t),y:lerp(p.fromAbs.y,p.y+ch.y,p.t)};return {x:p.x+ch.x,y:p.y+ch.y};};
 let off=abs(r.off,oh),main=abs(r.main,mh),an=typeof r.ang==='number'?r.ang:r.ang.from!=null?lerp(r.ang.from,g.ang,r.ang.t):lerp(g.ang,r.ang.to,r.ang.t);
 // bisher im Treffer
 const B={off:e<SB?oldOff(e/SB):{...g.off},main:e<SB?OLD_MAIN:{...g.main},ang:e<SB?g.ang:g.ang},wf=wOf(e);
 off={x:lerp(B.off.x,off.x,wf),y:lerp(B.off.y,off.y,wf)};main={x:lerp(B.main.x,main.x,wf),y:lerp(B.main.y,main.y,wf)};an=B.ang+adiff(an,B.ang)*wf;
 // Klinge nie durch den Kopf, Spitze nie in den Boden
 an=headSafe(main,an,ch,B.ang,wf);
 // Waffenarm in Armlänge (Schulter vorn)
 {const R0={x:ch.x+9,y:ch.y+1},dx=main.x-R0.x,dy=main.y-R0.y,dd=Math.hypot(dx,dy),Rm=Math.max(27,Math.hypot(B.main.x-R0.x,B.main.y-R0.y)*(1-wf));if(dd>Rm){main={x:R0.x+dx*Rm/dd,y:R0.y+dy*Rm/dd};}}
 // Schildarm nie länger als bisher im Treffer (Schulter hinten; der bisherige Stoß streckt ihn auf 43,5)
 {const R0={x:ch.x-9,y:ch.y+1},dx=off.x-R0.x,dy=off.y-R0.y,dd=Math.hypot(dx,dy),Rm=Math.max(43.5,Math.hypot(B.off.x-R0.x,B.off.y-R0.y)*(1-wf));if(dd>Rm){off={x:R0.x+dx*Rm/dd,y:R0.y+dy*Rm/dd};}}
 a._ksSh={t:now(),tilt:r.stilt*wf,sq:1};
 const res={main,off,angle:an,level:C.lv};
 if(Math.abs(e-HIT)<.03){const dev=Math.hypot(off.x-B.off.x,off.y-B.off.y)+Math.hypot(main.x-B.main.x,main.y-B.main.y),da=Math.abs(adiff(an,B.ang))+Math.abs(a._ksSh.tilt);if(!K.min||Math.abs(e-HIT)<Math.abs(K.min.dT)){K.min={dT:e-HIT,dev,da,t:now()};}}
 return res;}
function headSafe(main,an,ch,base,wf){const hd={x:ch.x+1,y:-66},rad=9;
 const hits=x=>{const dx=Math.cos(x),dy=Math.sin(x);for(let k=.15;k<=1;k+=.085){const px=main.x+dx*BL*k,py=main.y+dy*BL*k;if(Math.hypot(px-hd.x,py-hd.y)<rad||py>-3)return true;}return false;};
 if(wf<.02||!hits(an))return an;for(let k=1;k<=20;k++)for(const sg of [1,-1]){const x=an+sg*k*.06;if(!hits(x))return x;}return an;}
KS.plug('bash',{name:'Schildstoß',SUB:['wuchtig (Schulter)','kurz (Arm)','nachdrücken'],DIR:['gerade','von unten','von oben'],
 skill:a=>(a.g?.moves?.shieldBash||0)*.5+(a.g?.stats?.block||0)*.5,// Schildstoß-Technik und Blocken, halb und halb
 // vor dem bisherigen Schildstoß in arena.js: Grundhaltung merken; nach dem Ende Auslaufen in die Deckung
 pose:(a,w,o,mh,oh,ang)=>{if(!M.usableShield?.(a))return null;const st=state(a);if(!st){return null;}st.K.chest={...o.chest};
  if((a.shieldBashTimer||0)>0){if(!st.K.g||st.e<.02)st.K.g={off:{...oh},main:{...mh},ang};else st.K.g={off:lp(st.K.g.off,oh,.15),main:lp(st.K.g.main,mh,.15),ang:st.K.g.ang+adiff(ang,st.K.g.ang)*.15};return null;}
  st.K.g={off:{...oh},main:{...mh},ang};return blend(a,w,mh,oh,ang,o,st);},
 after:(a,w,mh,oh,ang)=>{if(a._ksOff||!M.usableShield?.(a))return null;/* KS15: je Kämpfer abgeschaltet */const st=state(a);if(!st||!st.K.g)return null;return blend(a,w,st.K.g.main,st.K.g.off,st.K.g.ang,null,st);},
 motion:(a,w,m)=>{if(!M.usableShield?.(a))return m;const st=state(a);if(!st)return m;const {r}=curve(st.C,st.e,{off:{x:0,y:0},main:{x:0,y:0},ang:0}),wf=wOf(st.e);
  m.lean+=r.lean*wf;m.tilt+=r.tilt*wf;m.head+=r.head*wf;return m;},
 body:(a,w)=>{if(!M.usableShield?.(a))return null;const st=state(a);if(!st)return null;const {r,s}=curve(st.C,st.e,{off:{x:0,y:0},main:{x:0,y:0},ang:0}),wf=wOf(st.e),b=1-s;
  // Stolperschritt der Anfänger nach dem Stoß (vorderer Fuß), Könner bleiben stehen
  const st1=Math.sin(cl(r.foot,0,1)*PI*.5)*(st.C.sub===0?7:5)*b*b,up=Math.sin(cl(r.foot,0,1)*PI)*3*b*b;
  return {lift:r.lift*wf,feet:{l:{x:0,y:0,toe:0},r:{x:st1*wf,y:-up*wf,toe:-.2*up/3*wf}}};},
 editor:{label:'Schildstoß (KS10)',count:'Schildstöße',layout:{dx:72},
  // echter Kampf „Nur diese Bewegung“: fast nur Schildstöße, öfter und härter (Verletzungen, also Nahaufnahmen), nur im Editor
  params:(T,o)=>{if(o.mode==='fight'&&o.only){for(const k of ['wSlash','wThrust','wOverhead','wSpin','wKickNear','wKickVsReload'])T[k]=0;T.wSlash=.25;T.wShieldBash=5;T.shieldChooseRange=60;T.kickEnergyReq=8;T.sbEnergy=8;T.sbCD=.45;T.sbDmgBase*=3;T.sbDmgStr*=2;T.sandRate=0;T.sandMelee=0;}},
  setup:({figs,foes,mode})=>{const $=id=>document.getElementById(id),shv=$('sh')?.value||'roundshield';if($('shL'))$('shL').style.display='';
   for(const a of [...figs,...foes]){const G=a.g.enemyGear;if(!G)continue;G.shield=M.makeItem('shield',shv,2);
    if(M.itemStats(G.secondary)?.twoHand){G.secondary=M.makeItem('weapon','gladius',2);}a._ksBash=null;}
   if(mode!=='fight')figs.forEach((a,i)=>{const f=foes[i];if(f&&f.x>-300)f.x=a.x+56;});
   wrapShots();},
  drive:({clock,mode,figs,foes,freeze,dir,sub,at})=>{if(mode==='fight'){for(const a of [...figs,...foes]){a._ksBashE=null;a._ksDir=null;}return;}
   const per=.5+SB+.5;let tc=clock%per,loop=Math.floor(clock/per);
   if(freeze)tc=.5+({wind:.13,early:.18,hit:HIT,follow:.3}[freeze]??0);if(at!=null){tc=.5+at;loop=0;}
   figs.forEach((a,i)=>{const f=foes[i];a._ksSub=sub==='auto'?null:+sub;a._ksDir=dir==='cycle'?loop%3:+dir;const e=tc-.5;
    if(e>=0&&e<SB){a.shieldBashTimer=Math.max(1e-4,SB-e);a.state='shieldbash';}else{a.shieldBashTimer=0;a.state='idle';}
    a._ksBashE=e>=0?e:null;if(e<0){a._ksBash=null;a._ksBashN=loop;}  // Vorführung: jeder Takt ein neuer Stoß (Bildbogen: immer derselbe)
    a.wind=0;a.swing=0;a.pendingStrike=null;a.hit=0;a.guardTime=0;});},
  current:a=>{const K=a._ksBash;return K?.live?K.cur:null;},
  onImpact:(a,b,o)=>{if(!o||!a)return;const K=a._ksBash;if(!(a.shieldBashTimer>0)||!K?.cur){last.other={v:b?.g,t:o.t};return;}
   last.imp={v:b?.g,t:o.t,used:false,side:a.team?'rechts':'links',C:K.cur,K};last.log=o.log;
   setTimeout(()=>{const m=K.min,inW=m&&Math.abs(m.dT)<=EX,good=inW&&m.dev<.05&&m.da<.01;window.KS10.hits.push({t:o.t,dT:m?.dT,dev:inW?m.dev:null,good:!inW||good});
    o.log(`<b>Schildstoß ${a.team?'rechts':'links'}</b> ${KS.describe(K.cur)} · ${['gerade','von unten','von oben'][K.cur.dir|0]} · Kampfzeit ${o.t.toFixed(2)} s · `+(inW?`Bild im Treffer ${(m.dT*1000).toFixed(0)} ms · Abweichung von bisher <span class="${good?'ok':'bad'}">${m.dev.toFixed(2)} px / ${m.da.toFixed(3)} rad</span>`:`<span class="leise">kein gezeichnetes Bild im Trefferfenster ±12 ms (nächstes ${m?(m.dT*1000).toFixed(0)+' ms':'–'} daneben, dort darf die Stufe schon zu sehen sein)</span>`));},150);}}
});
// Nahaufnahmen (injury-shots.js) beim Schildstoß: Gleichlauf mit dem Treffer prüfen (der Editor kennt nur seine eigenen Schläge)
const last={imp:null,other:null,log:null};
function wrapShots(){const IS=M.injuryShots;if(!IS?.config||IS.config._ks10)return;const orig=IS.config.onShot;
 IS.config.onShot=(on,o)=>{const mvSel=document.getElementById('move')?.value;if(mvSel!=='bash'||!on)return orig?.(on,o);
  const cw=document.getElementById('cuWrap');if(cw)cw.style.display='';const b=M.s.battle,L=last.imp,log=last.log||(()=>{});if(!b)return;const bt=b.time;
  if(o&&o.fresh===false||o?.fall||['collapse','death'].includes(o?.kind)){log(`<span class="leise">Folgebild (Sturz/Tod zeigt die Ursache)</span> · Kampfzeit ${bt.toFixed(2)} s`);return;}
  if(!L||L.v!==o?.g||last.other&&last.other.v===o?.g&&last.other.t>L.t){log(`<span class="leise">Nahaufnahme nach anderer Bewegung</span> (${o?.injury||o?.kind||''}) · Kampfzeit ${bt.toFixed(2)} s`);return;}
  if(L.used){log(`<span class="leise">Folgebild zum selben Treffer</span> · Kampfzeit ${bt.toFixed(2)} s`);return;}L.used=true;const dt=bt-L.t;
  setTimeout(()=>{const stood=M.s.battle&&Math.abs(M.s.battle.time-bt)<.02,m=L.K.min;
   log(`<b>${L.side}</b> Schildstoß ${KS.describe(L.C)} · Treffer ${L.t.toFixed(2)} s · Nahaufnahme ${bt.toFixed(2)} s <span class="${Math.abs(dt)<.05?'ok':'bad'}">(Δ ${dt.toFixed(2)} s)</span> · Abweichung von bisher <span class="${m&&m.dev<.05?'ok':'bad'}">${m?m.dev.toFixed(2)+' px':'–'}</span> · Kampf steht im Treffer <span class="${stood?'ok':'bad'}">${stood?'ja':'nein'}</span> · ${o?.injury||o?.kind||''}`);
   window.KS10?.shots.push({dt,dev:m?.dev,stood});},140);};
 IS.config._ks10=true;}
window.KS10={shots:[],hits:[],curve,oldOff,wOf,SB,HIT};
})();
