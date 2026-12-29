// WAS DIE DATEI TUT: BF4d (BEWEGUNG3D_FAHRPLAN.md): ein Hieb mit dem Gladius (slash, erste Ausführung) mit dem ganzen Körper, in echtem 3D entworfen, nicht aus den flachen Daten von FS20. Beginnt und endet in der Grundstellung (Deckung). Meldet sich über kern.js an, Prüfstand: tools/bf-pruef.cjs BF4d.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG,P=node?require('../physik.js'):W.KD3PHYSIK;W.KD_BEWEGUNG=B;
const{T,G,lies,qa,qm,qk,qd,qr,qv,qR,qs,cl,RAD}=P,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
// ══════ SCHRAUBEN ══════ alles, was das Aussehen bestimmt, steht hier und in den zwei Tafeln darunter. Paare gelten für [Stufe 1, Stufe 10], dazwischen wird gemischt
const SCHRAUBEN={
 treffpunkt:400,          // so viele ms zählen die Tafeln bis zum Treffer
 ebene:42,                // Grad: so schräg läuft der Hieb von der rechten Schulter zur linken Hüfte (0 senkrecht, 90 waagrecht)
 anlauf:[.5,1],           // so entschlossen tritt er heran (Anteil von kampf.js). Der Anfänger zögert, bis Stufe 5 gleich
 schrittKuerzer:[8,6.5],  // Punkte: um so viel ist der Ausfallschritt kürzer als in kampf.js. Kleiner = er trifft auch den, der ausweicht
 zielt:[9,14,12,2],       // Punkte: so weit darf die Hand zum Zielen neben ihre Bahn: seitlich, in der Höhe, zurück, nach vorn
 vorhalt:20,              // ms: so viel eher will der Arm, was er soll
 arm:[{g:1.8,d:.06,hoechst:.55},{g:.8,d:.03,hoechst:.55}],// Waffenarm, anderer Arm: g zieht zurück auf die Bahn, d bremst das Pendeln, hoechst = Bogenmaß, mehr wollen bringt keine Kraft mehr
 sitzt:{fuehrt:[5,11,1],senkt:60,dauer:[300,230]},// nach dem Treffer: so weit zieht er die Hand nach links, unten, vorn durch, so tief senkt sich die Klinge (Grad), so lange (ms), bis sie wieder bei ihm ist
 zurueck:{ab:[90,50],tempo:[50,74],zieht:[260,420]},// so viele ms nach dem Treffpunkt geht das Gewicht wieder über den hinteren Fuß, wie schnell
 ende:[1100,960]};        // ms: spätestens dann steht er wieder in der Deckung
const HIT=SCHRAUBEN.treffpunkt,NEIGT=SCHRAUBEN.ebene*RAD,paar=(L,u)=>zw(L[0],L[1],u);
// Klinge: w Grad über der Waagrechten in der Schlagebene (150 = hängt über der Schulter nach hinten, 90 = steht, 0 = zeigt zum Gegner, −70 = unten links), Ebene um tau nach rechts geneigt, gier dreht alles nach links. Die Schneide geht immer voran
const klinge=(w,tau=NEIGT,gier=0)=>qm(qa(0,1,0,gier),qm(qa(0,0,1,-tau),qm(qa(1,0,0,Math.PI/2+w*RAD),qa(0,1,0,Math.PI/2))));
const TREFFER=klinge(6,NEIGT,.12);
const H=(tief,gewicht,hv,becken,brust,handR,w,handL,x={})=>({tief,gewicht,huefte:[0,hv],becken,brust,kopf:[-(becken[0]+brust[0])*.95,-.05-brust[1]*.6,-(becken[2]+brust[2])*.8],handR,klinge:Array.isArray(w)?w:klinge(w),handL,polR:[-.75,.45,-.5],polL:[.75,.3,-.6],...x});
// Legende: kleiner Auftakt, das Becken geht zuerst, die Schulter hängt zurück, die Klinge kommt zuletzt
const LEGENDE=[
 [95,H(6.3,0.46,-0.8,[-0.13,0.05,0],[-0.24,0.07,0],[-13,-1.6,8.7],78,[10.7,-1.7,13.8],{polR:[-0.75,0.45,-0.5]})],
 [170,H(4.4,0.3,-1.8,[-0.2,0.03,0],[-0.32,0.02,0.05],[-17.8,-15.5,-3.5],120,[10,-3.3,17],{polR:[-1,0.13,-0.1]})],
 [255,H(4.8,0.42,-0.4,[0,0.07,0],[-0.43,0.06,0.04],[-15,-17,3.2],119,[9,0,17.9],{polR:[-1,0.38,0.17]})],
 [327,H(6.2,0.58,0.6,[0.12,0.1,0],[-0.24,0.12,0],[-11.4,-11.2,15.1],71,[13,5.8,7.1],{polR:[-1,0.32,-0.06]})],
 [HIT,H(6,0.69,1,[0.26,0.12,0],[-0.1,0.16,0],[-5,-1.8,21.5],TREFFER,[11.6,8.4,4],{polR:[-0.8,0.86,-0.18]})],
 [469,H(6.7,0.67,1,[0.3,0.14,0],[0.2,0.22,0],[4.2,1.3,21.2],-42,[9.4,11.6,3],{polR:[-0.6,0.69,-0.25]})],
 [611,H(6.2,0.62,0.4,[0.25,0.12,0],[0.29,0.2,0],[7.9,12.2,14],-70,[11,9.8,4.1],{polR:[-0.6,0.68,-0.43]})],
 [768,H(5.2,0.56,0,[0.12,0.08,0],[0.16,0.13,0],[-1.8,9.5,15.7],-15,[9,4.3,10],{polR:[-0.75,0.43,-0.5]})]];
// Tölpel: holt weit aus und verrät sich, Hüfte und Schulter drehen zusammen, der Schlag zieht ihn nach vorn
const TOELPEL=[
 [105,H(1.2,0.5,-0.6,[0,-0.02,0],[-0.25,-0.02,0],[-14,-5.3,9.1],87,[10,6.6,9],{polR:[-0.75,0.54,-0.5]})],
 [198,H(1,0.37,-3,[-0.14,-0.1,0],[-0.46,-0.13,0.06],[-17.9,-19.6,-6.1],140,[14,0,11],{polR:[-1,0.3,-0.1]})],
 [291,H(1.3,0.47,-1.2,[-0.06,0,0],[-0.47,-0.02,0.05],[-15,-17,4.4],135,[17,2.2,10.2],{polR:[-1,0.34,0.23]})],
 [348,H(2.1,0.62,1.2,[0.08,0.1,0],[-0.19,0.16,0],[-11.2,-12.2,15],85,[16,6.2,5.8],{polR:[-1,0.42,0]})],
 [HIT,H(3.8,0.71,2.6,[0.14,0.18,0],[0.04,0.3,0],[-5,-4,19],TREFFER,[18.2,6.8,3],{polR:[-0.8,0.65,-0.23]})],
 [496,H(4.2,0.78,3,[0.18,0.2,0],[0.23,0.38,0],[7,12.8,18.8],-64,[15,7.5,1.6],{polR:[-0.6,0.77,-0.13]})],
 [639,H(4.4,0.74,1.4,[0.21,0.16,0],[0.21,0.32,0],[5.9,14.2,14.7],-77,[12.8,5.9,5.1],{polR:[-0.6,0.63,-0.19]})],
 [860,H(2.4,0.6,0.2,[0.16,0.08,0],[0.21,0.16,0],[3,13,17.2],-31,[10,9,5],{polR:[-0.75,0.31,-0.4]})]];
const ENDE=u=>paar(SCHRAUBEN.ende,u),schluessel=u=>LEGENDE.map(([t,h],i)=>[zw(TOELPEL[i][0],t,u),B.mische(TOELPEL[i][1],h,u)]);
const FERTIG=new Map(),fuer=u=>FERTIG.get(u)||(FERTIG.set(u,schluessel(u)),FERTIG.get(u));

// S = der laufende Hieb dieses Mannes: eigene Uhr, damit er auch dann ruhig zu Ende läuft, wenn kampf.js den Schlag schon abgehakt hat
const RANG=20,LAUF=new WeakMap(),RUHE=new WeakMap()/* seine Grundstellung, zuletzt gesehen: nie abgeschrieben, damit der Hieb zu jeder Deckung passt (BF4a) */;
const meins=z=>z.schlag&&z.schlag.art==='slash'&&z.schlag.i===0&&z.KA.klinge===z.KA.werte.klinge.gladius;
const gilt=z=>{let S=LAUF.get(z.KA);if(S){/* lag er dazwischen am Boden, ist der alte Hieb vorbei */if(z.M.zeit-S.zeit>.1){LAUF.delete(z.KA);S=null}else S.zeit=z.M.zeit}if(meins(z)){if(!S||S.nr!==z.tat.nr){const v=z.KA.haltung;S={nr:z.tat.nr,zeit:z.M.zeit,ms:0,K:null,ab:v||null,tempo:z.schlag.tempo};LAUF.set(z.KA,S);/* kern.js fragt nach dem ersten Treffer nicht weiter: Bewegungen mit niedrigerem Rang (Umkreisen, BF4c) erfahren sonst nie, dass sie unterbrochen sind, und räumen ihre eigenen Werte nicht auf */for(const d of B.zuege.values())if((d.rang||0)<RANG)d.gilt(z)}return S.nr}
 if(S&&!z.tat&&S.ms>HIT&&S.ms<(S.ende||1e9))return S.nr;if(S)LAUF.delete(z.KA);if(!z.tat&&z.KA.haltung)RUHE.set(z.KA,z.KA.haltung);return false};
// ── Geführter Arm ── Der Arm hängt an weichen Muskeln: Ohne Führung kommt er ein Zehntel zu spät und pendelt danach aus. Darum schaut er in jedem Bild, wie Schulter und Ellbogen wirklich stehen und wie schnell sie sich drehen, und spannt entsprechend mehr oder weniger an. Die Höchstkraft der Muskeln bleibt, wie sie ist: Was die Kraft nicht hergibt, geht auch hier nicht
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v};
// Hand p von der Schulter aus und Ellbogenrichtung → Drehung des Oberarms und Beugung (wie glied in muskeln.js), und zurück
const ARM=14,gelenke=(p,pol)=>{const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>({p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])});
const fuehre=(z,S,s,o,e)=>{const n=s?'L':'R',fu=SCHRAUBEN.arm[s],M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const W=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(W(T['oberarm'+n]),W(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(W(T['unterarm'+n]),W(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fu.g),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fu.g+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst);
 const v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4));/* muskeln.js zieht die Hand nur ein Stück je Bild nach, das wird hier vorweggenommen */
 const f=1-Math.exp(-(z.tat?60:30)*z.dt),Z=M.Z,p=add(Z.hand[s],sub(v.p,Z.hand[s]),1/f),pol=add(Z.pol[s],sub(v.pol,Z.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=o['hand'+n].map((x,i)=>zw(x,h[i],e));o['pol'+n]=o['pol'+n].map((x,i)=>zw(x,pol[i],e))};
const FELDER=['tief','gewicht','huefte','becken','brust','kopf','handR','handL','polR','polL','klinge'];
function haltung(z,g){const S=LAUF.get(z.KA),u=z.u;if(!S.K){const a=S.ab||g;const nur=h=>Object.fromEntries(FELDER.map(k=>[k,h[k]]));S.K=[[0,nur(a)],...fuer(u),[ENDE(u),nur(RUHE.get(z.KA)||a)]]}
 const t=z.schlag;if(t&&t.ms<=t.hit&&S.ms<HIT)S.ms=t.ms/t.hit*HIT;else S.ms+=z.dt*1000*S.tempo;
 const vor=SCHRAUBEN.vorhalt,A0={handR:vor,klinge:vor,polR:vor,handL:vor},LENKT=SCHRAUBEN.zielt,NACH=SCHRAUBEN.sitzt;let o=B.kurve(S.K,S.ms,A0);
 if(z.zielt&&S.ms<HIT+190){/* Zielen: Die ganze Bahn rückt so zur Seite, dass die Klinge im Treffpunkt die Stelle erreicht. Der Durchzug bleibt erhalten */const k=B.kurve(S.K,HIT).handR;/* Nach vorn reckt er sich kaum nach: Wer rechtzeitig zurückweicht, dem fährt die Klinge vorbei */S.off=z.zielt.hand.map((v,i)=>cl(v-k[i],-LENKT[i],i===2?LENKT[3]:LENKT[i]));const e=z.zielt.e;o.handR=o.handR.map((v,i)=>v+S.off[i]*e)}
 /* Der Schlag sitzt oder wurde aufgefangen: nicht weiter durch den anderen hindurchdrücken. Die Hand zieht die Klinge an sich, der Rumpf schwingt noch aus */
 if(z.tat&&z.tat.aus&&S.sitzt==null){S.sitzt=S.ms;const K=z.M.K,q=qk(qa(0,1,0,z.M.blick));const h=qd(q,sub(lies.punkt(K,T.unterarmR,[0,14,0]),lies.bezug(K,T.brust)));S.hand=h.map((v,i)=>zw(v,o.handR[i],.6));S.kl=qm(q,lies.q(K,13))}
 if(S.sitzt!=null){const W=S.K[S.K.length-1][1],x=sanft((S.ms-S.sitzt)/paar(NACH.dauer,u)),f=sanft((S.ms-S.sitzt)/60);/* von dort, wo die Klinge steckt, zieht er sie nach unten heraus und dann zurück */const r=B.mische({handR:S.hand,klinge:S.kl,polR:o.polR},{handR:[W.handR[0]-4,W.handR[1]-1,W.handR[2]-4],klinge:W.klinge,polR:W.polR},x),b=Math.sin(Math.PI*Math.sqrt(x));r.handR=add(r.handR,NACH.fuehrt,b);r.klinge=qs(r.klinge,klinge(-NACH.senkt),b*.7);o=B.mische(o,r,f)}
 let r=o;if(!z.tat){/* Hat kampf.js den Schlag abgehakt, ist g wieder die lebende Deckung: weich dorthin, gerechnet ab diesem Augenblick */if(S.frei==null){S.frei=S.ms;S.ende=Math.max(ENDE(u),S.ms+300)}r=B.mische(o,Object.fromEntries(FELDER.map(k=>[k,g[k]])),sanft((S.ms-S.frei)/(S.ende-S.frei)))}
 const e=sanft(S.ms/80)*(1-sanft((S.ms-(S.ende||1e9)+160)/160));fuehre(z,S,0,r,e);fuehre(z,S,1,r,e);
 return r}
// Ausfallschritt und zurück: Der hintere Fuß bleibt stehen. Gleich nach dem Schlag drückt er sich vom vorderen ab und kommt wieder über den hinteren, sonst steckte die Klinge in der Deckung im Gegner
const RUECK=SCHRAUBEN.zurueck,weg=(z,F)=>{const S=LAUF.get(z.KA);if(!S)return;if(S.ms<HIT){/* er setzt den hinteren Fuß nach und tritt ohne Pause mit dem vorderen hinein, sonst käme der Fuß erst nach dem Schlag */const t=z.tat;if(t&&t.hin&&F.imAusfall()&&!S.kurz){/* etwas kürzer als kampf.js: Der gestreckte Arm reicht jetzt weiter als mit den flachen Daten, wer ausweicht, muss davonkommen. Und mit zu weitem Schritt müsste der hintere Fuß nachrücken, und er käme nicht auf einen Tritt zurück */S.kurz=1;const x=t.hin[0]-F.r[0],y=t.hin[1]-F.r[1],n=Math.hypot(x,y)||1,m=Math.max(0,Math.min(n,z.KA.werte.fuehrung.ausfall.slash*1.25)-paar(SCHRAUBEN.schrittKuerzer,z.u));F.ausfall([F.r[0]+x/n*m,F.r[1]+y/n*m],(t.hit-t.ms)/1000/t.tempo*.96)}
 if(!F.imAusfall())F.zieht*=paar(SCHRAUBEN.anlauf,sanft((z.u-.5)*2));if(F.luft[1])S.nach=1;else if(S.nach===1)S.nach=2;F.eile=F.imAusfall()||z.u<.7&&S.nach!==2;return}if(F.imAusfall())return;if(!S.hin){const a=z.M.K.anker[1],q=F.platz(1,F.r);S.hin=a?[F.r[0]+a.ort[0]-q[0],F.r[1]+a.ort[2]-q[2]]:F.r.slice()}F.ziel=S.hin;/* erst schwingt der Schlag aus, dann geht das Gewicht zurück */const los=sanft((S.ms-HIT-paar(RUECK.ab,z.u))/160);F.tempo=paar(RUECK.tempo,z.u);F.zieht=zw(25,paar(RUECK.zieht,z.u),los)};
W.KD_BEWEGUNG.zug('musterHieb',{weg,rang:RANG/* unter 21: BF15 und die Probe in tests/bf2.cjs gehen vor */,weich:.1,trefferKlinge:TREFFER,zielt:false,gilt,haltung});
const API={SCHRAUBEN,LEGENDE,TOELPEL,klinge};
// ══════ Prüfstand ══════ hieb1 trifft (steht schon in pruefstand.js), hiebDaneben: Der andere geht zurück, sobald der Schlag beginnt
const DANEBEN2D=`function(R,A,B,t,dt){const p=R.plan[0];if(!p||!(p.H>0))return 0;const u=t-p.H+.12,T=.214,w=(R.o.w||0)*Math.PI/180;if(u>=0){const v=Math.min(1,u/T);B.x+=26*v*Math.cos(w);B.y+=26*v*Math.sin(w);if(u<T){B.jumpTimer=(T-u)*1.12;B.jumpAngle=B.a+Math.PI}}if(t>=p.H-.04)p.da=1;if(t>=p.H&&!p.vorbei){p.vorbei=1;return 1}return 0}`;
const WEIT=44,PRUEF={hiebDaneben:{schritt:'BF4d BF15',titel:'Hieb geht daneben',art:'schlag',dauer:2.8,zwei:{d:62,tut:[{was:'schlag',ab:.6,art:'slash',nur:0,stelle:'chest'}],skript:DANEBEN2D},drei:(Q,o)=>{const q=Q.duell(o,{d:80}),[A,C]=q.leute,s0=q.schritt;A.KA.steh=C.KA.steh=1;q.schlag=()=>A.KA.tat;let i=-40,da=0;q.schritt=()=>{if(!da&&i>=36){da=1;A.KA.greife('slash',{form:0,ziel:'brust',genau:o.stufe>7})}const t=A.KA.tat;if(da===1&&t){da=2;const w=A.M.blick,b=C.KA.fu.r;C.KA.geht={ziel:[b[0]+Math.sin(w)*WEIT,b[1]+Math.cos(w)*WEIT],tempo:130,zieht:1400}}i++;s0()};return q}}};
API.pruef=PRUEF;if(node)module.exports=API;else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
