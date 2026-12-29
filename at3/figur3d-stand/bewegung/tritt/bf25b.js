// WAS DIE DATEI TUT: BF25b (BEWEGUNG3D_FAHRPLAN.md): Der Kopfstoß in 3D, Vorabfassung vor dem Muster BF4. Kinn an die Brust, die Knie federn, die Beine schieben, die Stirn kommt zuletzt an, danach prallt er ab und geht einen halben Schritt zurück. In 2D gibt es kein Vorbild, die Bewegung ist entworfen.
// Alle Zahlen, die das Aussehen bestimmen, stehen im Block SCHRAUBEN. Darunter wird nur gerechnet. Auslösen: KA.greife('kopfstoss'). Zielen und Treffer: anschluss-koerper.js (Zeile kopfstoss).
// Uhr: bis zum Treffer die des Schlags (z.schlag.ms), danach die eigene (Sekunden seit dem Treffer). Der Rückweg beginnt erst, wenn die Stirn sitzt oder der Höhepunkt vorbei ist.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;
// ══════ SCHRAUBEN ══════ je Zeile [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Punkte (42,3 = ein Meter), Grad, Millisekunden
const SCHRAUBEN={
 // Ausholen
 ausholen:      [270,290,287],     // ms, bis er sich geduckt hat und auf den Abstand wartet (über 300 wartet er schon)
 spannt:        [441,464,492],     // ms, bis er am tiefsten ist: Von hier an schieben die Beine
 tiefAus:       [5.6,6.6,6.9],     // so tief federn die Knie ein (0 bis 9)
 gewichtZurueck:[-3,-2,-2.8],      // Becken beim Ausholen nach hinten (Punkte)
 lehntZurueck:  [-20,-12.2,-7.6],  // Brust beim Ausholen (Grad, minus = nach hinten), der Tölpel zeigt es deutlich
 kinnAus:       [8,28,30],         // Kinn an die Brust beim Ausholen (Grad)
 // Stoß
 tiefVor:       [2,1.1,1.2],     // Knie im Treffer: fast gestreckt, daher kommt die Kraft
 gewichtVor:    [4,6.3,8.9],         // Becken im Treffer nach vorn (Punkte)
 beckenVor:     [6,8.9,9.7],       // Becken neigt sich im Treffer (Grad)
 lehntVor:      [20,18,15.3],      // Brust im Treffer nach vorn (Grad)
 kinnVor:       [2,10,9.6],        // Kinn im Treffer noch an der Brust (Grad): Die Stirn trifft, nicht die Nase
 dreht:         [10,8.3,7],        // Schultern drehen im Stoß ein, beim Ausholen halb so weit dagegen (Grad)
 beineEher:     [30,45,60],        // so viele ms sind Knie und Becken der Stirn voraus (Kraft vom Boden)
 brustEher:     [9.2,7.1,5],       // so viele ms ist die Brust der Stirn voraus
 schritt:       [409,410,430],     // ms, ab hier trägt ihn der Ausfallschritt nach vorn, vorher duckt er sich nur
 abstand:       [24.8,26,27.2],    // Becken zu Becken, auf die der Schritt zielt (Punkte)
 heran:         [.6,0.9,1],         // so schnell rückt er vorher heran (Anteil vom Tempo aus kampf-werte.js)
 platz:         [36,36,36],        // steht er beim Ausholen näher (Becken zu Becken), rückt er so weit ab, sonst fehlt der Anlauf
 durch:         [115,148,140],     // so viele ms hinter dem Treffer läge das Ende des Stoßes: Er stößt durch den Kopf hindurch und bremst nicht davor ab
 // Danach
 haelt:         [58,39,25],        // ms bleibt er in der Haltung des Treffers
 richtet:       [343,298,289],     // ms, bis er wieder aufrecht steht
 deckung:       [425,384,330],     // ms von dort in die Grundstellung
 schwertWartet: [240,240,240],     // so viele ms später als der Körper geht das Schwert in die Deckung, es soll den anderen nicht streifen
 zurueckAb:     [142,100,80],       // ms nach dem Treffer löst er sich
 zurueckDauer:  [560,548,460],     // ms dauert der Schritt zurück
 zurueck:       [15.5,15.6,13.7],  // halber Schritt zurück (Punkte)
 zurueckTempo:  [49,53,52],        // … wie schnell (Punkte je Sekunde)
 zurueckZieht:  [230,243,278]      // … und wie entschlossen
};
// Für alle Stufen gleich. Hände: von der Mitte der Brust aus [nach links, nach unten, nach vorn] in Punkten
const GLEICH={
 gewicht:{aus:.36,vor:.63,auf:.42},          // Anteil auf dem vorderen Fuß: geduckt, im Treffer, beim Aufrichten
 rechts:{aus:[-11.7,3.5,3.9],vor:[-17.3,6,-1.4],auf:[-14.5,6.6,1.8]}, // Schwerthand: neben dem Leib, im Stoß geht sie nach hinten
 links:{aus:[7.9,1,12.9],vor:[13,8.7,.3],auf:[8.7,4.6,10.2]},      // andere Hand: erst vor der Brust, im Stoß reißt sie zurück
 polR:[-.75,.51,-.35],polL:[.75,.44,-.4],     // dorthin zeigen die Ellbogen
 schwert:{seite:-.55,zurueck:1.35},          // Schwert: Spitze nach außen und nach oben (Bogenmaß)
 auf:{tief:2.9,becken:1,brust:1,kinn:2,huefte:-1}, // Haltung beim Aufrichten: Knie, Neigung und Kinn (Grad), Becken (Punkte)
 schaut:.55,                                 // so viel der Vorlage nimmt der Kopf wieder hoch, damit er den Gegner sieht (nur beim Ausholen)
 arm:[{g:.49,d:.045,hoechst:.55},{g:.3,d:.01,hoechst:.55}],// Schwertarm, anderer Arm: g zieht zurück auf die Bahn, d bremst das Pendeln, hoechst = Bogenmaß, mehr wollen bringt keine Kraft mehr
 fuehrt:.1,                                 // so lange (Sekunden) setzt die Führung der Arme ein und klingt am Ende aus
 federt:.25,                                 // beim Warten ist er erst um so viel weniger geduckt, der Rest ist das Federn vor dem Stoß (Anteil)
 weich:.12};                                 // Übergang aus der Grundstellung (Sekunden)
// ══════ Ende der SCHRAUBEN ══════
const RAD=Math.PI/180,cl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},P=()=>node?require('../../physik.js'):W.KD3PHYSIK;
const wert=(n,s)=>{const L=SCHRAUBEN[n];return s<=5?zw(L[0],L[1],(s-1)/4):zw(L[1],L[2],(s-5)/5)};
const schwert=()=>{const{qm,qa}=P(),{seite,zurueck}=GLEICH.schwert;return qm(qa(0,0,1,seite),qm(qa(1,0,0,Math.PI/2+zurueck),qa(0,1,0,Math.PI/2)))};
function baue(z,g){const S={};for(const n in SCHRAUBEN)S[n]=wert(n,z.stufe);const G=GLEICH,hit=z.schlag.hit,kl=z.M.K.waffe.greift?schwert():g.klinge,arme=n=>({handR:G.rechts[n],handL:G.links[n],polR:G.polR,polL:G.polL,klinge:kl});
 const kopf=(dr,ni)=>[-dr*RAD,ni*RAD,0],aus={tief:S.tiefAus,gewicht:G.gewicht.aus,huefte:[0,S.gewichtZurueck],becken:[0,0,0],brust:[-S.dreht*.5*RAD,S.lehntZurueck*RAD,0],kopf:kopf(-S.dreht*.5,S.kinnAus-S.lehntZurueck*G.schaut),...arme('aus')},
 vor={tief:S.tiefVor,gewicht:G.gewicht.vor,huefte:[0,S.gewichtVor],becken:[0,S.beckenVor*RAD,0],brust:[S.dreht*RAD,S.lehntVor*RAD,0],kopf:kopf(S.dreht,S.kinnVor),...arme('vor')},
 A=G.auf,auf={tief:A.tief,gewicht:G.gewicht.auf,huefte:[0,A.huefte],becken:[0,A.becken*RAD,0],brust:[0,A.brust*RAD,0],kopf:kopf(0,A.kinn),...arme('auf')};
 return{S,hit,vor,auf,K:[[0,g],[S.ausholen,{...B.mische(aus,g,GLEICH.federt),handR:g.handR,polR:g.polR,klinge:g.klinge}/* zur Seite nimmt das Schwert schon anschluss-koerper.js, noch schneller streift es den anderen */],[S.spannt,aus],[hit+S.durch,vor],[hit+S.durch+200,{...vor}]]}}
// ── Geführter Arm ── übernommen aus stich.js und muster-hieb.js (BF4d), dort nicht herausgegeben: Er schaut, wie Schulter und Ellbogen wirklich stehen, und spannt mehr oder weniger an. Die Höchstkraft der Muskeln bleibt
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
const RANG=21,MANN=new WeakMap();
// Haltung zu diesem Augenblick, noch ohne die Führung der Arme
const rechne=(q,z,g)=>{const t=z.schlag;if(!q.D){q.D=baue(z,g);const S=q.D.S;q.dauer=(S.haelt+S.richtet+S.deckung+S.schwertWartet)/1000}
  const D=q.D,S=D.S,vb={tief:S.beineEher,huefte:S.beineEher,becken:S.beineEher,gewicht:S.beineEher,brust:S.brustEher,handL:S.brustEher,handR:S.brustEher};
  if(q.nach<0&&(!t||t.ms>=D.hit||z.tat.traf||z.tat.aus)){q.nach=0;const v=q.war||D.vor;q.N=[[0,v],[S.haelt,{...v}],[S.haelt+S.richtet,D.auf]]}
  if(q.nach<0){const eher=sanft((t.ms-S.ausholen)/80),V={};for(const k in vb)V[k]=vb[k]*eher;return q.war=B.kurve(D.K,t.ms,V)}
  q.nach+=z.dt;const n=q.nach*1000,h=B.kurve(q.N,n,{}),ab=S.haelt+S.richtet;if(n<=ab)return h;const f={};for(const k in B.FELD)f[k]=g[k];f.klinge=g.klinge;const o=B.mische(h,f,sanft((n-ab)/S.deckung)),w=B.mische(h,f,sanft((n-ab-S.schwertWartet)/S.deckung));for(const k of['handR','polR','klinge'])o[k]=w[k];return o};
W.KD_BEWEGUNG.zug('kopfstoss',{rang:RANG,weich:GLEICH.weich,zielt:false,
 gilt:z=>{let q=MANN.get(z.KA);if(z.schlag&&z.schlag.art==='kopfstoss'){if(!q||q.nr!==z.tat.nr){q={nr:z.tat.nr,nach:-1};MANN.set(z.KA,q);/* Bewegungen mit niedrigerem Rang erfahren so, dass sie unterbrochen sind (Lehre aus BF4d) */for(const d of B.zuege.values())if((d.rang||0)<RANG)d.gilt(z)}return q.nr}
  if(q&&q.D&&!z.tat&&q.nach>=0&&q.nach<q.dauer&&z.F.halt>.55)return q.nr;if(q)MANN.delete(z.KA);return false},
 haltung:(z,g)=>{const q=MANN.get(z.KA),h=B.mische(g,rechne(q,z,g),1);q.seit=(q.seit||0)+z.dt;const e=sanft(q.seit/GLEICH.fuehrt)*(q.nach<0?1:sanft((q.dauer-q.nach)/GLEICH.fuehrt));if(z.richte)z.richte(h);/* Zielen und Schwert zur Seite aus anschluss-koerper.js: hier statt im Kern, sonst höbe es die Führung der Arme danach wieder auf (darum zielt:false) */fuehre(z,q,0,h,e);fuehre(z,q,1,h,e);return h},
 weg:(z,F)=>{const q=MANN.get(z.KA);if(!q||!q.D)return;const S=q.D.S,t=z.tat;
  if(q.nach<0){if(!t||!t.hin)return;if(!t.los){const G=z.KA.gegner&&z.KA.gegner.kampf;if(!G)return;const r=q.start||(q.start=F.r.slice()),X=G.M.K.X,x=r[0]-X[0],y=r[1]-X[2],n=Math.hypot(x,y)||1,m=S.platz-n;if(m>1){F.ziel=[r[0]+x/n*m,r[1]+y/n*m];F.tempo=S.zurueckTempo;F.zieht=S.zurueckZieht}else F.tempo*=S.heran;return}/* Erst ducken, dann schieben: Der Schritt aus kampf.js beginnt schon beim Loslaufen und käme zu früh an */
   if(!q.los){q.los=1;F.ausfall(F.r.slice(),.1)}if(q.los===1&&t.ms>=S.schritt){q.los=2;const r=F.r,x=t.hin[0]-r[0],y=t.hin[1]-r[1],n=Math.hypot(x,y)||1,m=Math.max(0,Math.min(n+t.abstand-S.abstand,t.ausfall*1.25));F.ausfall([r[0]+x/n*m,r[1]+y/n*m],(t.hit+S.durch-t.ms)/1000/t.tempo)}return}
  /* Danach EIN Schritt zurück mit festem Ziel. Als Weg (F.ziel) wartete er mit beiden Füßen am Boden und kam nur 3 bis 9 Punkte weit */
  if(q.nach*1000<S.zurueckAb)return;if(!q.hin){const r=F.r,v=[Math.sin(z.M.blick),Math.cos(z.M.blick)];q.hin=[r[0]-v[0]*S.zurueck,r[1]-v[1]*S.zurueck];F.bricht();F.ausfall(q.hin,S.zurueckDauer/1000)}F.ziel=q.hin;F.tempo=S.zurueckTempo;F.zieht=S.zurueckZieht}});
// ══════ Prüfstand ══════ In 2D gibt es keinen Kopfstoß. Links läuft zum Vergleich der Tritt aus der 2D: auch ein Schlag mit dem Körper, die Arme bleiben in der Wache, und von allen Schlägen ohne Waffe hat er die strengste Messlatte
const VOR=.6,PRUEF={kopfstoss:{schritt:'BF25b',titel:'Kopfstoß (2D zum Vergleich: Tritt)',art:'schuss',dauer:2.6,zwei:{d:64,waffe:null,gegen:null,tut:[{was:'schlag',ab:VOR,art:'kick',hand:'r',nur:0,stelle:'belly'}]},
 drei:(Q,o)=>{const q=Q.duell(o,{d:52}),A=q.leute[0];for(const l of q.leute)l.KA.steh=1;q.schlag=()=>A.KA.tat;let i=-40,da=0;const s0=q.schritt;q.schritt=()=>{if(!da&&i/60>=VOR){da=1;A.KA.greife('kopfstoss',{ziel:'kopf',genau:o.stufe>7})}i++;s0()};return q}}};
if(node)module.exports={SCHRAUBEN,GLEICH,pruef:PRUEF};else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
