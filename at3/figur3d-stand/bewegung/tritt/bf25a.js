// WAS DIE DATEI TUT: BF25a (BEWEGUNG3D_FAHRPLAN.md): Der Tritt in 3D, Vorabfassung vor dem Muster BF4. Stoßtritt mit der Sohle, rechts mit dem vorderen, links mit dem hinteren Bein: Gewicht aufs Standbein, Knie hoch, Hüfte vor, Sohle gerade hinein, wieder anwinkeln, abstellen.
// Alle Zahlen, die das Aussehen bestimmen, stehen im Block SCHRAUBEN. Darunter wird nur gerechnet.
// Auslösen: KA.greife('tritt',{ziel:'bauch',seite}) (seite 0 rechts, 1 links). Zielen, Abstand und Treffer macht bewegung/anschluss-koerper.js, der Weg des Fußes holt sich hier seine Zahlen (KD_TRITT.fuss). Vorlage: dist/koennen/tritt.js (KS9), neu in der Tiefe entworfen.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;
// ══════ SCHRAUBEN ══════ je Zeile [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Punkte (42,3 = ein Meter), Grad, Millisekunden. Zeiten als Anteil gelten bis zum Treffer (1 = Treffer)
const SCHRAUBEN={
 // Tempo
 tempo:        [.96,1.02,1.06],  // wie schnell alles läuft, dazu kommt das Tempo aus kampf-werte.js
 abstand:      [40,41,41],       // so weit steht der Gegner vom Standfuß weg, wenn er zutritt (Punkte, Becken). Näher: das Knie bleibt krumm
 // Gewicht
 verlagert:    [190,170,150],    // so viele ms braucht das Gewicht, bis es auf dem Standbein liegt
 stehtSeite:   [.7,.78,.85],     // so weit geht das Becken zur Seite über den Standfuß (1 = genau darüber)
 stehtVor:     [1,.5,0],        // so weit vor der Mitte des Standfußes steht das Becken (Punkte), der Tölpel fällt hinein
 huefteStoss:  [2,3,4],        // so weit schiebt er die Hüfte beim Zustoßen hinterher (Punkte)
 stoesst:      [1.4,1.35,1.25],    // so sehr wird der Fuß zum Treffer hin schneller (1 = gleichmäßig)
 knieWeich:    [2.2,2.4,2.8],    // so tief bleibt das Standbein gebeugt
 // Fuß
 hebtAb:       [.54,.54,.54],       // ab diesem Anteil hebt er den Fuß
 knieHoch:     [-13,-14.5,-16],    // so hoch ist der Knöchel beim Anziehen (minus = hoch)
 knieVor:      [11,11,10.5],          // … und so weit vor der Hüfte
 zieheAn:      [.44,.43,.42],     // Anteil der Zeit in der Luft, bis das Knie oben ist
 // Rumpf
 lehntAn:      [-6,-4,-2],       // Brust beim Anziehen (Grad, minus = nach hinten)
 lehntStoss:   [-14,-7,-3],    // Brust im Treffer
 beckenKippt:  [-16,-20,-22],      // Becken im Treffer nach hinten gekippt: So kommt die Hüfte unter den Tritt
 huefteAuf:    [-4,-7,-10],      // Hüfte der Trittseite geht beim Ausholen zurück (Grad)
 huefteVor:    [10,17,24],       // … und im Treffer nach vorn
 kinn:         [.55,.75,.9],     // so weit hält der Kopf den Blick auf dem Gegner, wenn der Rumpf sich legt
 // Nachschwingen und zurück
 haelt:        [70,50,35],       // ms bleibt er gestreckt
 zieht:        [230,190,160],    // ms, bis das Knie wieder angezogen ist
 stelltAb:     [360,330,300],    // ms nach dem Treffer kommt der Fuß herunter
 faellt:       [7,2,0],          // so weit kippt der Rumpf beim Abstellen nach vorn (Grad)
 // Arme: Der Tölpel rudert, der Könner behält die Deckung
 rudert:       [1,.45,.12]
};
// Für alle Stufen gleich
const GLEICH={
 armeWeg:{R:[-7,3,-7],L:[9,2,-9]},          // dorthin gehen die Hände beim Rudern (von der Deckung aus)
 deckung:{R:[0,-2,-1],L:[-1,-3,-1]},        // so viel hebt sie der Könner
 last:.5,knie:.8,                           // Anteil, bei dem das Gewicht drüben ist und das Knie oben
 los:.3,nah:[5.2,6.8,6.8],                             // ab diesem Anteil legt er los, wenn beide Füße stehen und höchstens so viele Punkte fehlen
 streckt:[35,6],                            // liegt das Ziel weiter als so viele Punkte vor dem Standfuß, schiebt er die Hüfte um den Rest mit, höchstens so weit
 fussMitte:2.3,                             // so weit liegt die Mitte des Fußes vor dem Knöchel
 huefteEher:35,                             // so viele ms ist die Hüfte dem Fuß voraus
 platz:{unter:20,mind:36,sek:.35,tempo:95,zieht:900},  // näher als „unter“ (Punkte vom Standfuß) tritt er nicht und macht Platz bis „mind“, höchstens so lange (Sekunden) und so schnell geht er dafür zurück
 durch:7,                                   // so weit hinter die Haut stößt er (Punkte): Der Fuß kommt schnell an und bremst erst im Leib
 steigt:.8,zehen:0,                      // der Knöchel ist nach diesem Teil des Anziehens schon oben; so weit zieht er die Zehen an (Bogenmaß)
 arm:[{g:.2,d:.03,hoechst:.55},{g:.2,d:.03,hoechst:.55}],fuehrt:.12, // Waffenarm, anderer Arm: g zieht zurück auf die Bahn, d bremst das Pendeln, hoechst = Bogenmaß; so lange (Sekunden) setzt die Führung ein und aus
 weich:.14};
// ══════ Ende der SCHRAUBEN ══════
const RAD=Math.PI/180,cl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},quint=x=>{x=cl(x,0,1);return x*x*x*(10+x*(6*x-15))};
const wert=(n,s)=>{const L=SCHRAUBEN[n];return s<=5?zw(L[0],L[1],(s-1)/4):zw(L[1],L[2],(s-5)/5)},alle=s=>{const S={};for(const n in SCHRAUBEN)S[n]=wert(n,s);return S};
// ── Geführter Arm ── übernommen aus muster-hieb.js (BF4d) wie in stich.js, dort nicht herausgegeben: Er schaut, wie Schulter und Ellbogen wirklich stehen, und spannt mehr oder weniger an
const P=()=>node?require('../../physik.js'):W.KD3PHYSIK;
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v};
// Hand p von der Schulter aus und Ellbogenrichtung → Drehung des Oberarms und Beugung (wie glied in muskeln.js), und zurück
const ARM=14,gelenke=(p,pol)=>{const{qR}=P();const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>{const{qm,qa,qd}=P();return{p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])}};
const fuehre=(z,S,s,o,e)=>{const{lies,T,G,qk,qd,qa,qm,qr,qv}=P();const n=s?'L':'R',fu=GLEICH.arm[s],M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const W=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(W(T['oberarm'+n]),W(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(W(T['unterarm'+n]),W(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fu.g),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fu.g+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst);
 const v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4));/* muskeln.js zieht die Hand nur ein Stück je Bild nach, das wird hier vorweggenommen */
 const f=1-Math.exp(-(z.tat?60:30)*z.dt),Z=M.Z,p=add(Z.hand[s],sub(v.p,Z.hand[s]),1/f),pol=add(Z.pol[s],sub(v.pol,Z.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=o['hand'+n].map((x,i)=>zw(x,h[i],e));o['pol'+n]=o['pol'+n].map((x,i)=>zw(x,pol[i],e))};
const RANG=22,MANN=new WeakMap();
function baue(z,g){const S=alle(z.stufe),s=z.tat.seite,q=s?-1:1/* rechts vor heißt: Becken dreht nach links */,hit=z.schlag.hit,G=GLEICH,
 rumpf=(gier,nei,vo)=>({becken:[g.becken[0]+gier*q*RAD,nei*RAD,0],brust:[g.brust[0]-gier*q*.6*RAD,vo*RAD,0],kopf:[-(g.becken[0]+g.brust[0]+gier*q*.4*RAD)*.9,-(nei+vo)*S.kinn*RAD,0]}),
 arm=(k,r)=>g['hand'+k].map((v,i)=>v+G.armeWeg[k][i]*S.rudert*r+G.deckung[k][i]*(1-S.rudert)*Math.min(1,r)),
 p=(x,r)=>({...x,handR:arm('R',r),handL:arm('L',r)}),ende=z.tat.dauer||1120;
 const last=p({tief:S.knieWeich+.6,...rumpf(S.huefteAuf,3,2)},.3),knie=p({tief:S.knieWeich,...rumpf(S.huefteAuf*.4,S.beckenKippt*.4,S.lehntAn)},.8),stoss=p({tief:Math.max(.5,S.knieWeich-1),...rumpf(S.huefteVor,S.beckenKippt,S.lehntStoss)},1),zurueck=p({tief:S.knieWeich,...rumpf(S.huefteVor*.2,S.beckenKippt*.3,S.lehntAn*.6)},.6),
  ab=p({tief:S.knieWeich+.6,...rumpf(0,1,S.faellt+3)},.3),G0={};for(const k of Object.keys(last))G0[k]=g[k];
 return{S,s,hit,K:[[0,G0],[hit*G.last,last],[hit*G.knie,knie],[hit,stoss],[hit+S.haelt,stoss],[hit+S.haelt+S.zieht,zurueck],[Math.max(hit+S.haelt+S.zieht+40,hit+S.stelltAb),ab],[Math.max(ende,hit+S.stelltAb+120),G0]]}}
W.KD_BEWEGUNG.zug('tritt',{rang:RANG,weich:GLEICH.weich,
 gilt:z=>{if(!(z.schlag&&z.schlag.art==='tritt'))return false;let q=MANN.get(z.KA);if(!q||q.nr!==z.tat.nr){q={nr:z.tat.nr,last:0};MANN.set(z.KA,q);for(const d of B.zuege.values())if((d.rang||0)<RANG)d.gilt(z)}return q.nr},
 haltung:(z,g)=>{const q=MANN.get(z.KA),t=z.tat;if(!q.D)q.D=baue(z,g);const D=q.D,S=D.S,E=GLEICH.huefteEher,h=B.kurve(D.K,t.ms,{becken:E,huefte:E,tief:E});
  // Gewicht: erst wenn er nah genug steht, und bevor der Fuß sich hebt. Zurück, sobald der Fuß herunterkommt
  const ms=z.dt*1000;if(t.los&&t.ms<t.hit+S.stelltAb-60||z.F.luft[D.s]&&z.F.luft[D.s].tritt&&t.ms<t.hit+S.stelltAb-60)q.last=Math.min(1,q.last+ms/S.verlagert);else q.last=Math.max(0,q.last-ms/(S.verlagert*1.5));
  const a=z.M.K.anker[1-D.s];if(a){const v=[Math.sin(z.M.blick),Math.cos(z.M.blick)],d=[a.ort[0]-z.F.r[0],a.ort[2]-z.F.r[1]];q.fuss=[d[0]*v[1]-d[1]*v[0],d[0]*v[0]+d[1]*v[1]]}
  const e=quint(q.last),z0=t.zielFuss,weit=z0&&a?(z0[0]-a.ort[0])*Math.sin(z.M.blick)+(z0[2]-a.ort[2])*Math.cos(z.M.blick):GLEICH.streckt[0],vor=(S.huefteStoss+cl(weit-GLEICH.streckt[0],-2,GLEICH.streckt[1]))*(t.ms<D.hit?sanft((t.ms/D.hit-GLEICH.knie+.06)/(1.03-GLEICH.knie)):1-sanft((t.ms-D.hit-S.haelt)/S.zieht)),f=q.fuss||[0,0];h.huefte=[zw(g.huefte[0],f[0]*S.stehtSeite,e),zw(g.huefte[1],f[1]+GLEICH.fussMitte+S.stehtVor+vor,e)];h.gewicht=.5;
  q.seit=(q.seit||0)+z.dt;const o={...g,...h},e2=sanft(q.seit/GLEICH.fuehrt)*sanft(((t.dauer||1120)-t.ms)/1000/GLEICH.fuehrt);fuehre(z,q,0,o,e2);fuehre(z,q,1,o,e2);return o},
 // Kein Ausfallschritt: Er steht schon nah genug, sonst setzte der vordere Fuß noch einmal um, statt zu treten
 // Steht der andere zu nah, macht er sich erst mit einem kurzen Schritt zurück Platz, sonst klemmt das Knie zwischen beiden
 weg:(z,F)=>{const t=z.tat,G=GLEICH.platz;if(t&&!t.los){const g=z.KA.gegner,a=z.M.K.anker[1-t.seite],v=[Math.sin(z.M.blick),Math.cos(z.M.blick)];if(g){const b=g.K.X,o=a?a.ort:null,r=F.r,da=o?(b[0]-o[0])*v[0]+(b[2]-o[2])*v[1]:99,fehlt=G.mind-da,nah=da<G.unter||t.raus&&fehlt>2;
    if((nah||t.raus&&(F.luft[0]||F.luft[1]))&&(t.raus=(t.raus||0)+z.dt)<G.sek){t.ms=Math.min(t.ms,t.hit*GLEICH.los);if(nah)t.raum=[r[0]-v[0]*(fehlt+4),r[1]-v[1]*(fehlt+4)];F.ziel=t.raum;F.tempo=G.tempo;F.zieht=G.zieht;return}if(t.raus&&!F.luft[0]&&!F.luft[1]&&t.ms>=t.hit*GLEICH.los)t.los=true/* der Platz reicht, nicht wieder heranlaufen */}}
  if(t&&!t.los&&t.rest!=null&&t.ms>=t.hit*GLEICH.los&&t.rest<=(z.stufe<=5?zw(GLEICH.nah[0],GLEICH.nah[1],(z.stufe-1)/4):zw(GLEICH.nah[1],GLEICH.nah[2],(z.stufe-5)/5))&&!F.luft[0]&&!F.luft[1])t.los=true;if(t&&t.los&&t.ms<t.hit+SCHRAUBEN.stelltAb[0]){if(F.imAusfall())F.bricht();F.ziel=F.r.slice()}}});
// Der Weg des Fußes (gelesen von fuss({…}) in anschluss-koerper.js) und das Tempo je Stufe
W.KD_TRITT={fuss:(stufe,s)=>{const S=alle(stufe);return{reicht:S.abstand,ab:GLEICH.los,wartet:S.hebtAb,knie:[S.knieVor,S.knieHoch],stoss:S.zieheAn,zurueck:S.haelt+S.zieht,ende:S.stelltAb,steil:S.stoesst,durch:GLEICH.durch,steigt:GLEICH.steigt,zehen:GLEICH.zehen}},tempo:stufe=>wert('tempo',stufe)};
// ══════ Prüfstand ══════ in 2D gibt es nur den Tritt mit einem Bein, der linke misst sich an denselben Bildern
const VOR=.6,EIN=40,tritt=seite=>(Q,o)=>{const q=Q.duell(o,{d:66,waffe:null}),A=q.leute[0];for(const l of q.leute)l.KA.steh=1;q.schlag=()=>A.KA.tat;let i=-EIN,da=0;const s0=q.schritt;q.schritt=()=>{if(!da&&i/60>=VOR){da=1;A.KA.greife('tritt',{ziel:'bauch',seite,genau:o.stufe>7})}i++;s0()};return q},
 zwei={d:64,waffe:null,gegen:null,tut:[{was:'schlag',ab:VOR,art:'kick',hand:'r',nur:0,stelle:'belly'}]};
const PRUEF={'faust-tritt':{schritt:'BF25a',titel:'Tritt rechts',art:'schlag',dauer:2.6,zwei,drei:tritt(0)},'faust-tritt-l':{schritt:'BF25a',titel:'Tritt links',art:'schlag',dauer:2.6,zwei,drei:tritt(1)}};
if(node)module.exports={SCHRAUBEN,GLEICH,pruef:PRUEF};else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
