// WAS DIE DATEI TUT: BF22b (BEWEGUNG3D_FAHRPLAN.md): Die Gerade mit der linken, hinteren Faust in 3D, Vorabfassung vor dem Muster BF4. Hinterer Fuß drückt, Hüfte, Schulter, zuletzt streckt sich der Arm. Die Faust fährt gerade hinein und auf demselben Weg gerade zurück in die Deckung, die der Kern übergibt.
// Alle Zahlen, die das Aussehen bestimmen, stehen im Block SCHRAUBEN. Darunter wird nur gerechnet.
// Auslösen: KA.greife('faust-links',{ziel}), angemeldet in ../anschluss-koerper.js (Abstand, Ausfall, Treffpunkt). Uhr: bis zum Treffer die des Schlags, danach die eigene (Sekunden seit dem Treffer). Vorlage: dist/natur/faust-gerade.js (FS5), neu in der Tiefe entworfen.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;
// ══════ SCHRAUBEN ══════ je Zeile [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Punkte (42,3 = ein Meter), Grad, Millisekunden
const SCHRAUBEN={
 // Ausholen
 ausholen:      [1.25,1,.8],     // wie weit die Faust zur Schulter zurückgeht (1 = wie in HAND.aus)
 ausholenTempo: [110,110,110],   // ms bis er ausgeholt hat. Kurz, sonst sieht der andere es kommen und springt zurück
 stehtBis:      [152,152,152],   // bis hierhin (ms) bleibt er ausgeholt. Ab der Hälfte des Schlags wartet er auf den Abstand, vorher darf die Hüfte nicht los
 gewichtZurueck:[-2,-1,-.5],      // Becken beim Ausholen über das hintere Bein (Punkte)
 lehntZurueck:  [-4,-2,0],       // Brust beim Ausholen (Grad, minus = nach hinten)
 huefteAuf:     [2,2,2],          // Becken dreht beim Ausholen auf (Grad)
 schulterAuf:   [4,4,3.5],        // Brust gegen das Becken beim Ausholen, zusammen nie über 15 Grad
 // Zuschlagen
 huefteVor:     [-15,-16,-15],    // Becken im Treffer: die linke Hüfte kommt nach vorn
 schulterVor:   [-15,-14,-16.5],  // Brust gegen das Becken im Treffer
 schulterZuerst:[.55,.52,.55],    // so viel der Drehung ist fertig, wenn der Arm anfängt, sich zu strecken
 losAb:         [.75,.75,.75],    // ab diesem Teil des Schlags streckt sich der Arm
 huefteEher:    [14,22,13],       // so viele ms ist die Hüfte voraus (Kraft vom Boden in die Hand)
 gewichtVor:    [3.4,3,3],        // Becken im Treffer über das vordere Knie (Punkte)
 lehntVor:      [15,11.5,8.7],    // Brust im Treffer nach vorn (Grad), der Tölpel fällt der Faust hinterher
 tiefAus:       [2.6,3,3.7],   // Knie beim Ausholen
 tiefVor:       [2.2,3,3.6],     // Knie im Treffer
 durch:         [5.9,5.9,5.9],    // so weit zielt die Faust hinter die Haut, damit sie im Treffer noch schnell ist (Punkte)
 streckt:       [1.8,1.8,1.8],    // so spät streckt sich der Arm: 1 = gleichmäßig, mehr = erst langsam, dann reißt er
 schrittTiefer: [6,2,2],         // so viel tiefer nimmt er sich den Schritt vor, weil der Körper seinem Plan nachhinkt (Punkte)
 schrittWeit:   [20,20,20],      // so weit trägt ihn der Ausfallschritt höchstens (Punkte)
 // Nachschwingen und zurück
 haelt:         [50,50,50],       // ms bleibt der Arm nach dem Treffer gestreckt
 schwingt:      [25,25,25],      // so lange (ms) schwingt die Faust nach dem Treffer in ihrer Richtung weich aus
 zieht:         [270,340,280],    // ms, bis die Faust wieder in der Deckung ist
 deckung:       [260,260,260],    // ms, bis auch der Körper wieder in der Grundstellung ist
 sackt:         [4,1.5,0],       // so weit hängt die Faust auf dem Rückweg durch (Punkte)
 zurueckWeit:   [9,10,11],       // so weit geht er danach zurück (Punkte)
 zurueckTempo:  [46,50,54],      // Schritt zurück (Punkte je Sekunde)
 zurueckZieht:  [200,220,240],   // … und wie entschlossen er losgeht
 // Führung des Arms
 vorhalt:       [16,17,17],       // so viele ms eher will der Arm, was er soll, weil er seinem Ziel nachhinkt
 reisst:        [2,2,2],    // so viel kräftiger zieht der Arm im Schlag, wie der Waffenarm in kampf-werte.js (schwung.reisst)
 locker:        [.42,.42,.42],    // so locker sind Schulter und Ellbogen dabei (1 = wie sonst, kleiner = lockerer)
 bremst:        [9.4,9.4,9.4]     // so fest halten sie auf dem Rückweg, damit die Faust nicht nachschwingt
};
// Hand von der Mitte der Brust aus [nach links, nach unten, nach vorn], Ellbogen in den Achsen der Brust
const HAND={aus:[5.4,-7,12.8],                 // zur Schulter gezogen
 rechts:[-4.5,-8,11]};                      // die andere Faust deckt das Kinn (nur ohne Waffe)
const POL={aus:[.75,.3,-.25],vor:[.93,.22,.37]};// nach außen, nie nach hinten (BF2-3b)
// Für alle Stufen gleich
const GLEICH={
 gewicht:{aus:.4,vor:.66},                  // Anteil auf dem vorderen Fuß
 beckenNeigt:4,kopf:{gegen:.95,vor:.6},     // Becken im Treffer nach vorn (Grad) · so weit dreht der Kopf gegen Becken und Brust zurück, so viel der Vorlage hebt er wieder auf
 genauAb:.8,                                // ab diesem Teil des Schlags rechnet er mit der Brust, wo sie ist, statt wo sie sein wird
 zieltWeit:[14,16,9],                       // so weit darf das Zielen die Faust von der Bahn wegführen (Punkte)
 vor:[5,-12,30],                            // Faust im Treffer, wenn er kein Ziel hat
 nachMs:45,                                 // so lange nach dem Treffpunkt schiebt die Faust noch weiter hinein, wenn nichts im Weg ist
 arm:[{g:1.2,d:.045,hoechst:.55},{g:1.7,d:.03,hoechst:.77}],// anderer Arm, schlagender Arm (Werte nach BF4d): g zieht zurück auf die Bahn, d bremst das Pendeln, hoechst = Bogenmaß
 fest:10,                                   // so fest halten der ausholende und der deckende Arm (1 = locker)
 fuehrtVor:.6,fuehrtRechts:.7,                 // so viel dieser Führung bekommt der Arm schon beim Ausholen, und so viel der andere Arm (Anteil). Mehr zittert
 polVor:0,                                  // so viel davon gilt auch für die Richtung des Ellbogens (Anteil)
 fuehrt:.08,klingt:.14,                     // so lange (Sekunden) setzt die Führung des Arms ein und klingt am Ende aus
 wechselt:.2,                              // so weich (Sekunden) geht es danach in die lebende Deckung über
 ruhe:.25,                                  // so lange (Sekunden) führt er den Arm in der Deckung noch weiter
 landet:.96,                                // der Ausfallschritt ist da, wenn so viel der Zeit bis zum Treffer um ist (Anteil)
 weich:.1};                                 // Übergang aus der Grundstellung (Sekunden)
// ══════ Ende der SCHRAUBEN ══════
const RAD=Math.PI/180,cl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},quint=x=>{x=cl(x,0,1);return x*x*x*(10+x*(-15+6*x))},P=()=>node?require('../../physik.js'):W.KD3PHYSIK,KO=()=>W.KD_KOERPER;
const wert=(n,s)=>{const L=SCHRAUBEN[n];return s<=5?zw(L[0],L[1],(s-1)/4):zw(L[1],L[2],(s-5)/5)};
const ART='faust-links',RANG=21,MANN=new WeakMap();
// Er lehnt sich zum Gegner, nicht dorthin, wohin seine Schultern gerade zeigen (Lehre aus BF16)
const lehnt=(be,br,vo)=>[br*RAD,vo*RAD*Math.cos((be+br)*RAD),-vo*RAD*Math.sin((be+br)*RAD)];
function baue(z,g){const S={},hit=z.schlag.hit,k=GLEICH.kopf;for(const n in SCHRAUBEN)S[n]=wert(n,z.stufe);
 const blick=(be,br,ni)=>[-(be+br)*RAD*k.gegen,ni*RAD,0],leer=!z.M.K.waffe.greift,re=u=>leer?g.handR.map((v,c)=>zw(v,HAND.rechts[c],u)):g.handR,
  aus={tief:S.tiefAus,gewicht:GLEICH.gewicht.aus,huefte:[0,S.gewichtZurueck],becken:[S.huefteAuf*RAD,0,0],brust:lehnt(S.huefteAuf,S.schulterAuf,S.lehntZurueck),kopf:blick(S.huefteAuf,S.schulterAuf,-S.lehntZurueck*.6),handL:g.handL.map((v,c)=>v+(HAND.aus[c]-v)*S.ausholen),handR:re(1),polL:POL.aus,polR:g.polR,klinge:g.klinge},
  vor={tief:S.tiefVor,gewicht:GLEICH.gewicht.vor,huefte:[0,S.gewichtVor],becken:[S.huefteVor*RAD,GLEICH.beckenNeigt*RAD,0],brust:lehnt(S.huefteVor,S.schulterVor,S.lehntVor),kopf:blick(S.huefteVor,S.schulterVor,-S.lehntVor*k.vor),handL:GLEICH.vor,handR:re(1),polL:POL.vor,polR:g.polR,klinge:g.klinge},
  los=B.mische(aus,vor,S.schulterZuerst);
 return{S,hit,g0:B.mische(g,{},0),aus,vor,K:[[0,B.mische(g,{},0)],[S.ausholenTempo,aus],[S.stehtBis,{...aus}],[hit*S.losAb,los],[hit,vor],[hit+GLEICH.nachMs,vor]]}}
const vorn=M=>[Math.sin(M.blick),Math.cos(M.blick)],insMann=(M,d)=>{const c=Math.cos(M.blick),n=Math.sin(M.blick);return[d[0]*c-d[2]*n,d[1],d[0]*n+d[2]*c]};
const istHand=z=>{const p=P(),K=z.M.K,br=p.lies.bezug(K,p.T.brust);return insMann(z.M,p.lies.punkt(K,p.T.unterarmL,[0,14,0]).map((v,c)=>v-br[c]))};
// Wo die Faust im Treffer steht, von der Brust aus: schon beim Losgehen vorausgerechnet, mit dem Platz, an dem die Brust am Ende des Ausfallschritts ist (Lehre aus BF16). Kurz vor dem Treffer gilt, wo sie wirklich ist
function voraus(q,z){const p=P(),D=q.D,KA=z.KA,K=z.M.K,t=z.tat,v=vorn(z.M),le=D.S.lehntVor*RAD+.05,be=p.lies.bezug(K,p.T.becken),br=p.lies.bezug(K,p.T.brust),R=Math.hypot(be[0]-br[0],be[1]-br[1],be[2]-br[2]),vo=D.S.gewichtVor+R*Math.sin(le),o=q.landet||(t.hin&&t.rest!=null?t.hin:[z.F.r[0],z.F.r[1]]),c=[o[0]+v[0]*vo,be[1]+(D.vor.tief-KA.tief)*.7-R*Math.cos(le),o[1]+v[1]*vo],WZ=KA.werte.zielt,jetzt=KA.ziel(t.ziel),li=WZ.lenkt*z.dt,zi=q.zp=!q.zp||t.ms<t.hit*WZ.fest?jetzt:q.zp.map((x,i)=>x+cl(jetzt[i]-x,-li,li)),nah=sanft((t.ms/t.hit-GLEICH.genauAb)/(1-GLEICH.genauAb));
 const y=insMann(z.M,[0,1,2].map(i=>zi[i]+t.daneben[i]-zw(c[i],br[i],nah)));
 // Die Knöchel sitzen 1,5 Punkte vor der Hand: von der Schulter aus gerechnet geht es in gerader Linie durch das Ziel
 const w=(D.S.huefteVor+D.S.schulterVor)*RAD,sc=[Math.cos(w)*K.sw,1,-Math.sin(w)*K.sw],d=y.map((x,i)=>x-sc[i]),n=Math.hypot(...d)||1;return y.map((x,i)=>x+d[i]/n*(D.S.durch-1.5))}
// ── Geführter Arm ── übernommen aus muster-hieb.js (BF4d) wie in stich.js: Er schaut, wie Schulter und Ellbogen wirklich stehen, und spannt mehr oder weniger an. Die Höchstkraft der Muskeln bleibt
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v};
const ARM=14,gelenke=(p,pol)=>{const{qR}=P();const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>{const{qm,qa,qd}=P();return{p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])}};
const fuehre=(z,S,s,o,e)=>{const{lies,T,G,qk,qd,qa,qm,qr,qv}=P();const n=s?'L':'R',fu=GLEICH.arm[s],M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const W=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(W(T['oberarm'+n]),W(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(W(T['unterarm'+n]),W(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fu.g),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fu.g+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst);
 const v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4));/* muskeln.js zieht die Hand nur ein Stück je Bild nach, das wird hier vorweggenommen */
 const f=1-Math.exp(-(z.tat?60:30)*z.dt),Z=M.Z,p=add(Z.hand[s],sub(v.p,Z.hand[s]),1/f),pol=add(Z.pol[s],sub(v.pol,Z.pol[s]),zw(1,1/f,GLEICH.polVor))/* den Ellbogen weniger, sonst schlägt er von Bild zu Bild hin und her */,h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=o['hand'+n].map((x,i)=>zw(x,h[i],e));o['pol'+n]=o['pol'+n].map((x,i)=>zw(x,pol[i],e))};
// Haltung bis zum Treffer. Die Hüfte läuft voraus, die Faust wird auf dem Weg ins Ziel gelenkt
function hin(q,ms){const D=q.D,e=D.S.huefteEher,h=B.kurve(D.K,ms,{becken:e,huefte:e,tief:e,gewicht:e,brust:e/2,kopf:e/2}),S=D.S,ab=S.stehtBis,x=(ms-ab)/(D.hit-ab);if(q.hand&&x>0){/* gerade Linie von der Schulter ins Ziel, die Hüfte und die Schulter sind schon unterwegs */const f=Math.pow(x,S.streckt);h.handL=D.aus.handL.map((v,c)=>v+(q.hand[c]-v)*f)}return h}
// Haltung danach: von dort, wo die Faust wirklich steht, auf gerader Linie zurück in die lebende Deckung g
function her(q,n,g1){const n0=q.los||0;const g=q.frei==null?q.D.g0:B.mische(q.D.g0,Object.fromEntries(Object.keys(B.FELD).concat('klinge').map(k=>[k,g1[k]])),sanft((n-q.frei)/GLEICH.wechselt));/* solange der Schlag noch läuft, ist g1 die grobe Faust aus kampf.js, darum so lange die Deckung vom Anfang */const S=q.D.S,x=quint((n*1000-S.haelt)/S.zieht),y=sanft((n*1000-S.haelt)/(S.haelt+S.zieht+S.deckung)),h=B.mische(q.war,Object.fromEntries(Object.keys(B.FELD).map(k=>[k,g[k]]).concat([['klinge',g.klinge]])),y);
 const w=S.schwingt/1000,aus=w*(1-Math.exp(-Math.max(0,n-n0)/w))*(1-x);h.handL=q.ab.map((v,c)=>zw(v,g.handL[c],x)+q.v0[c]*aus);h.handL[1]+=S.sackt*Math.sin(Math.PI*x);h.polL=q.war.polL.map((v,c)=>zw(v,g.polL[c],x));return h}
B.zug('faust-gerade-links',{rang:RANG,weich:GLEICH.weich,zielt:false,
 gilt:z=>{let q=MANN.get(z.KA);if(z.schlag&&z.schlag.art===ART){if(!q||q.nr!==z.tat.nr){q={nr:z.tat.nr,nach:-1};MANN.set(z.KA,q);for(const d of B.zuege.values())if((d.rang||0)<RANG)d.gilt(z)/* sonst erfahren sie nicht, dass sie unterbrochen sind (BF4d) */}return q.nr}
  if(q&&q.D&&!z.tat&&q.nach>=0&&q.nach<q.dauer&&z.F.halt>.55)return q.nr;if(q)MANN.delete(z.KA);return false},
 haltung:(z,g)=>{const q=MANN.get(z.KA),t=z.schlag;if(!q.D){/* Die Deckung ist, wie er eben noch stand. g ist hier schon die grobe Faust aus kampf.js, die sich 30 Grad aufdreht */const R=z.KA.haltung,ruhe=R&&R.handL?{...B.mische(g,{},0),...Object.fromEntries(['tief','gewicht','huefte','becken','brust','kopf'].map(k=>[k,Array.isArray(R[k])?R[k].slice():R[k]]))}:g;q.D=baue(z,ruhe);const S=q.D.S;q.dauer=(S.haelt+S.zieht+S.deckung)/1000+GLEICH.ruhe;q.ms=0;q.eil=0;q.seit=0}
  const D=q.D,S=D.S;q.seit+=z.dt;
  if(q.nach<0&&(!t||t.ms>=D.hit+GLEICH.nachMs||z.tat.traf||z.tat.aus)){q.nach=0;q.ab=istHand(z);q.v0=q.ist?q.ab.map((v,c)=>cl((v-q.ist[c])/z.dt,-300,300)):[0,0,0];q.war=q.war||hin(q,D.hit)}
  let h,plan;
  if(q.nach<0){q.eil+=((t.ms-q.ms)/z.dt/1000-q.eil)*.35;q.ms=t.ms;q.hand=voraus(q,z).map((x,c)=>D.vor.handL[c]+cl(x-D.vor.handL[c],-GLEICH.zieltWeit[c],GLEICH.zieltWeit[c]));q.war=hin(q,t.ms);plan=q.war.handL;h={...q.war};const w=hin(q,t.ms+S.vorhalt*q.eil);for(const k of['handL','handR','polL','polR'])h[k]=w[k];}
  else{q.nach+=z.dt;if(q.nach*1000<S.haelt){/* Solange er im Treffer steht, bestimmt der Aufprall, wohin die Faust rutscht. Von dort geht es zurück, nicht vom geplanten Ort */const w=istHand(z);q.v0=w.map((v,c)=>cl((v-q.ist[c])/z.dt,-300,300)*.7);q.ab=w;q.los=q.nach}if(!z.tat&&q.frei==null)q.frei=q.nach;h=her(q,q.nach,g);plan=h.handL;h={...h};h.handL=her(q,q.nach+S.vorhalt/1000,g).handL}
  q.plan=plan;q.ist=istHand(z);if(z.tat&&KO())KO().beiseite(z,h);/* das Schwert steht nicht im Weg */
  const e=sanft(q.seit/GLEICH.fuehrt)*(q.nach<0?1:sanft((q.dauer-q.nach)/GLEICH.klingt));fuehre(z,q,1,h,e*(q.nach>=0?1:zw(GLEICH.fuehrtVor,1,sanft((t.ms-S.stehtBis+30)/40))));if(!z.M.K.waffe.greift&&GLEICH.fuehrtRechts)fuehre(z,q,0,h,e*GLEICH.fuehrtRechts);return h},
 weg:(z,F)=>{const q=MANN.get(z.KA);if(!q||!q.D)return;const S=q.D.S,t=z.tat;
  if(q.nach<0){if(t&&t.los&&!q.landet&&t.hin&&F.imAusfall()){const x=t.hin[0]-F.r[0],y=t.hin[1]-F.r[1],n=Math.hypot(x,y)||1,m=Math.min(n+S.schrittTiefer*sanft(n/8)/* steht er schon richtig, bleibt er stehen */,S.schrittWeit);q.landet=[F.r[0]+x/n*m,F.r[1]+y/n*m];F.ausfall(q.landet,Math.max(.1,(t.hit-t.ms)/1000/t.tempo*GLEICH.landet))}}
  else if(q.nach*1000>S.haelt&&!F.imAusfall()){if(!q.hinten){const v=vorn(z.M);q.hinten=[F.r[0]-v[0]*S.zurueckWeit,F.r[1]-v[1]*S.zurueckWeit]}F.ziel=q.hinten;F.tempo=S.zurueckTempo;F.zieht=S.zurueckZieht}}});
// Der linke Arm schlägt so kräftig und locker wie sonst nur der Waffenarm. kampf.js kennt das bisher nur für die rechte Seite, die linke blieb achtmal so stark gebremst
(B.dazu||(B.dazu=[])).push(D=>({vor(){const{G}=P();for(const l of D.leute){const q=MANN.get(l.KA),K=l.M.K;if(!q||!q.D||l.M.modus!=='steht'||l.KA.schild)continue;const S=q.D.S,t=l.KA.tat,an=q.nach<0&&t?sanft((t.ms-S.stehtBis+30)/40):0;for(const k of[G.schulterL,G.ellbogenL]){K.kraft[k]*=zw(1,S.reisst,an);if(q.nach>=0)K.locker[k]=S.bremst;else K.locker[k]=zw(GLEICH.fest,S.locker,an)}/* Der andere Arm deckt nur. kampf.js macht ihn bei jedem Schlag locker, dann schlackert er mit */if(t||q.nach>=0)for(const k of[G.schulterR,G.ellbogenR])K.locker[k]=GLEICH.fest;}},klein(){},nach(){}}));
// ══════ Prüfstand ══════
const VOR=.6,PRUEF={'faust-gerade-l':{schritt:'BF22b',drei:(Q,o)=>{const q=Q.duell(o,{d:66,waffe:null}),A=q.leute[0];for(const l of q.leute)l.KA.steh=1;const C=q.leute[1].M.K;q.leute[1].traegt={waffe:null};C.waffe.greift=false;C.waffe.leer=true;C.X[39]=C.X[41]=5000;C.X[40]=-1;C.V[39]=C.V[40]=C.V[41]=0;/* beide mit leeren Fäusten wie in 2D, seine Klinge liegt weit weg */q.schlag=()=>A.KA.tat;let i=-40,da=0;const s0=q.schritt;q.schritt=()=>{if(!da&&i/60>=VOR){da=1;A.KA.greife(ART,{ziel:'kopf',genau:o.stufe>7})}i++;s0()};return q}}};
const API={SCHRAUBEN,HAND,POL,GLEICH,plan:KA=>{const q=MANN.get(KA);return q&&q.plan?{hand:q.plan,nach:q.nach}:null},istHand,pruef:PRUEF};
W.KD_FAUST_LINKS=API;if(node)module.exports=API;else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
