// WAS DIE DATEI TUT: BF38a (BEWEGUNG3D_FAHRPLAN.md): Pfeil aus dem Köcher ziehen und auflegen in 3D, Vorabfassung vor dem Muster BF4. Die rechte Hand geht über die Schulter an die Kerbe, zieht den Pfeil heraus, bis die Spitze frei ist, führt ihn am Kopf vorbei nach vorn und drückt die Kerbe auf die Sehne. Immer derselbe Pfeil. Geht von selbst los, sobald kein Pfeil auf der Sehne liegt: am Anfang und nach dem Nachschauen (BF38c).
// Alle Zahlen, die das Aussehen bestimmen, stehen im Block SCHRAUBEN. Darunter wird nur gerechnet. Zustand „in der Hand“ und Malen: oben in anschluss-fern.js. Schusszeit, Flug und Treffer bleiben unverändert.
// Der Kniff: Gerade nach oben reicht der Arm nur 5 Punkte weit. Darum zieht die Hand in einem Bogen über außen nach vorn, der Pfeil schwenkt dabei in der Öffnung mit, und der Köcher kippt am Riemen nur so weit, wie der Pfeil ihn hebelt. Der Pfeil läuft immer durch Hand und Öffnung, der Arm wird nie länger.
// Für BF38d (Bolzen): F.hand={wo(),lage()} setzen genügt, der Rest steht in anschluss-fern.js. API: KD_BOGEN38A = {SCHRAUBEN, GLEICH, werte, MANN, dauer, legeAuf}.
// Vorlage: dist/natur/bogen.js (FS28), in der Tiefe neu entworfen. Achsen und Haltung: oben in kern.js.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;const BO=B.bogen||(B.bogen={});/* .b und .c melden sich dort selbst an: im Browser lädt diese Datei vor ihnen */
// ══════ SCHRAUBEN ══════ je Zeile [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Punkte (42,3 = ein Meter), Grad, Millisekunden
const SCHRAUBEN={
 // Zeiten der fünf Abschnitte
 greift:       [690,610,550],   // Hand geht über die Schulter an die Kerbe
 fasst:        [190,140,120],   // Finger schließen sich, der Pfeil löst sich aus dem Bündel
 zieht:        [670,615,560],   // heraus, bis die Spitze frei ist
 schwenkt:     [570,510,470],   // am Kopf vorbei nach vorn
 legtAuf:      [420,340,290],   // auf den Bogen legen und die Kerbe auf die Sehne drücken
 // Der Anfänger tastet erst daneben
 tastet:       [4.5,1,0],       // so weit neben der Kerbe sucht er zuerst (Punkte)
 schautHin:    [30,9,0],        // so weit dreht er dabei den Kopf zum Köcher (Grad), der Könner bleibt mit den Augen beim Gegner
 schautAuf:    [16,9,4],        // beim Auflegen schaut er so weit hinunter auf die Sehne
 // Körper
 brustHin:     [-14,-13,-12],   // Brust beim Greifen nach rechts gedreht
 brustZieht:   [13,13,12],      // … und beim Ziehen nach links, die Schulter zieht mit
 lehnt:        [8,6,5],         // Oberkörper beim Greifen nach vorn
 neigt:        [6,4,3],         // … und zur linken Seite, damit die rechte Schulter hochkommt
 gewicht:      [.57,.555,.54],  // Gewicht beim Greifen auf dem vorderen Fuß
 tief:         [1.2,.9,.7],     // geht beim Ziehen so viel in die Knie
 // Verschieden je Mal
 anders:       [.09,.06,.04]    // so viel weichen Zeit und Weg jedes Mal ab (Anteil)
};
// Für alle Stufen gleich
const GLEICH={
 zeigtSpitze:8,                 // die Eisenspitze wird erst gemalt, wenn sie nur noch so tief steckt: Der Köcher ist kürzer als ein Pfeil, sonst schaut sie unten heraus
 kerbe:1.5,                     // so weit vor der Kerbe fasst die Hand (wie griff in koecher.js)
 nah:1.9,wartet:420,            // erst so nah an der Griffstelle (Punkte) fasst sie zu, sucht höchstens so lange (ms)
 frei:.6,                       // so weit (Punkte) muss die Spitze aus der Öffnung sein
 // Der Arm beim Greifen und Ziehen in Gelenkwinkeln (Schulter vor, nach außen, um sich selbst, Ellbogen gebeugt). So bleibt jedes Zwischenbild in den Grenzen eines Menschen. Gesucht mit: Abstand zu Kopf und Schulter, möglichst wenig Kippen des Köchers
 armHin:[88,78,8,112],          // Zwischenstellung auf dem Weg nach oben: Ellbogen seitlich vorn, Hand neben dem Ohr
 arm:[[158,27.5,36,88],[151,53.5,37.5,21.7],[99,46,36.5,12.6]],// an der Kerbe, Zug, Spitze frei. Der Ellbogen bleibt oben, der Unterarm klappt über die Schulter nach vorn
 oeffnung:[[.03,.13,.32],[2.07,1.85,2.77],[1.56,2.57,-5.4]],// so weit wandert dabei die Öffnung des Köchers aus ihrer Ruhelage
 schulterNormal:10.4,           // für diese halbe Schulterbreite gilt das, breitere Männer ziehen den Köcher entsprechend weiter hinaus
 luft:2.3,rand:2,                 // so viel Spiel hat der Pfeil im Köcher quer, so weit lehnt er sich an den Rand
 traege:30,                     // so schnell folgt der Köcher (kleiner = schwerer)
 kipptEin:300,kipptAus:420,     // in so vielen ms übernimmt die Hand den Köcher und lässt ihn zurückfallen
 steil:[-.3,-.94,-.12],         // so steht der Pfeil, wenn er neben dem Kopf vorbeikommt (Kerbe zur Spitze, Achsen des Mannes)
 nebenKopf:[-19,1,20],          // … und hier ist dann die Hand
 takt:{hand:[.27,.66,.93],pfeil:[.3,.64,.91],an:.8},// wann (Anteil der Zeit von „Spitze frei“ bis „liegt auf“) Hand und Pfeil neben dem Kopf, hinter der Sehne und am Ziel sind, ab an rastet die Kerbe ein
 dahinter:5.5,                  // so weit hinter der Sehne kommt die Hand an, bevor sie andrückt
 ueberBogen:.42,                // so weit (Anteil) zeigt der Pfeil noch nach oben, wenn die Hand hinter der Sehne ist
 auflege:1.4,                   // so nah (Punkte) an der Sehne rastet die Kerbe ein
 // Haltung mit aufgelegtem Pfeil
 bogenhand:[0.8,9.4,25],ziel:[.62,.34,.7],schraeg:24,// Bogenhand, Schussrichtung und so viel Grad liegt der Bogen beim Auflegen schräg
 traegt:[[0,-1.2,0],[-.9,-2.2,.6]],// so viel höher zielen Zughand und Bogenhand, weil Arm und Bogen schwer sind
 bogenTief:[9.5,11.5,16.5],     // Bogenhand beim Greifen und Ziehen
 pol:{auf:[-.68,.68,.4],bogen:[.82,.68,.1]},// dahin zeigt der Ellbogen beim Auflegen (Achsen der Brust)
 fuehre:{g:2.1,d:.037,i:2.1,hoechst:.7,bis:.5},fuehreVorn:{g:.92,d:.028,i:1.56,hoechst:.7,bis:.5},// Führung des Zugarms wie in bf38b.js, beim Greifen und Ziehen fester als vorn, dazu i: so schnell (je Sekunde) gleicht er aus, dass der Arm schwer ist, bis = höchstens so weit (Bogenmaß)
 erbt:.3,                      // höchstens so viel davon (Bogenmaß) nimmt er am Anfang aus der Haltung davor mit
 wechselt:.05,                   // in so vielen Sekunden geht die eine Führung in die andere über
 zielt:[-.8,3.5,-4.3,-1.5],      // so viel Grad daneben hält er den Arm beim Greifen (Reihenfolge wie arm), weil Schulter und Bündel die Hand wegdrücken. Sonst sucht sie dort eine halbe Sekunde
 eilig:[2.8,.055],              // … in Eile fester (g, d)
 fuehrt:.12,weich:.2,
 schwer:[62,.0022,1.25],        // KD6j: ab so viel Gramm dauert es länger, je Gramm so viel, höchstens das
 bisZug:[330,540],flott:1.7,eilt:3.4,// Schuss befohlen, bevor der Pfeil liegt: Zu dieser Zeit des Schusses (ms) soll er liegen, müsste er dafür mehr als „flott“ mal so schnell sein, spätestens zur zweiten. Schneller als eilt holt er ihn nie
 gleitet:[130,2.6],             // losgelassen, solange die Spitze steckt: so schnell rutscht er zurück (Punkte je s) und richtet sich auf (Grad je Bild)
 leer:[520,700,500]             // leerer Köcher: hingreifen, ins Leere tasten, Hand und Bogen sinken lassen (ms)
};
// ══════ Ende der SCHRAUBEN ══════
const P=node?require('../../physik.js'):W.KD3PHYSIK,KO=node?require('../../waffen/koecher.js'):W.KDKOECHER,{T,G,GELENK,lies,qd,qk,qm,qa,qR,qr,qv,qs,winkel}=P,RAD=Math.PI/180,RANG=23,LANG=44,WF=13;
const cl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*x*(10+x*(6*x-15))},add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},drei=(a,b,u)=>a.map((v,i)=>zw(v,b[i],u)),kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const bogenweg=(a,b,u)=>{const w=Math.acos(cl(dot(a,b),-1,1));return w<1e-5?a:norm(add(a.map(v=>v*Math.sin((1-u)*w)),b,Math.sin(u*w)))},beuge=(a,c,b,u)=>a.map((v,i)=>v*(1-u)**2+2*u*(1-u)*c[i]+b[i]*u*u);
const FERTIG={},werte=s=>FERTIG[s]||(FERTIG[s]=Object.fromEntries(Object.entries(SCHRAUBEN).map(([n,L])=>[n,s<=5?zw(L[0],L[1],(s-1)/4):zw(L[1],L[2],(s-5)/5)])));
const TEILE=['greift','fasst','zieht','schwenkt','legtAuf'],dauer=s=>TEILE.reduce((a,n)=>a+werte(s)[n],0);
// ══════ Köcher ══════ in den Achsen der Brust, ab ihrer Mitte
const stelle=()=>KO.ORTE.arrow;/* Gegriffen wird immer am Platz des normalen Manns: Der Arm reicht nicht weiter. Sitzt der Köcher weiter hinten (Umhang, breiter Rücken), holt er ihn mit dem Mitkippen dorthin (koecherLage) */
const inWelt=(K,v)=>add(lies.bezug(K,T.brust),qd(lies.q(K,T.brust),v)),inBrust=(K,p)=>qd(qk(lies.q(K,T.brust)),sub(p,lies.bezug(K,T.brust))),hand=K=>lies.punkt(K,T.unterarmR,[0,14,0]);
// ── Arm in Gelenkwinkeln ── j = [vor, außen, um sich, Ellbogen] in Grad → Drehung des Oberarms gegen die Brust, Beugung, Ellbogen und Hand (Achsen der Brust)
const ARM=14,schulter=K=>[-K.sw,1,-.4],armVon=j=>({q:qm(qv([j[0]*RAD,0,j[1]*RAD]),qa(0,1,0,-j[2]*RAD)),b:j[3]*RAD}),handVon=(K,a)=>add(add(schulter(K),qd(a.q,[0,ARM,0])),qd(qm(a.q,qa(1,0,0,a.b)),[0,ARM,0])),
 armIst=K=>{const w=lies.winkel(K,G.schulterR);return[w.vor,w.aus,w.dreh,lies.winkel(K,G.ellbogenR).beuge]},
 armZu=(K,H,pol)=>{let p=sub(H,schulter(K));const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(add(pol,e,-dot(pol,e))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(add(z,E,-dot(z,E)));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}};
// Plan beim Ziehen: u 0 bis 1 → Durchgang des Pfeils in der Öffnung, Arm, Hand
const ziehPlan=(K,St,u)=>{const A=GLEICH.arm,O=GLEICH.oeffnung,a=armVon(beuge(A[0],A[1],A[2],u));return{a,O:add(add(St.oeffnung,beuge(O[0],O[1],O[2],u)),[GLEICH.schulterNormal-K.sw,0,0]),H:handVon(K,a)}};
// Lage des Köchers, wenn der Pfeil (Richtung e zur Kerbe) noch l tief steckt: Er lehnt am Rand und an der Wand, erst danach hebelt er den Köcher mit
const kippt=(St,O,e,l,los=1)=>{const a=norm(St.raus),w=Math.acos(cl(dot(a,e),-1,1)),spiel=los*Math.asin(cl(GLEICH.luft/Math.max(l,GLEICH.luft),0,1)),Y=w>spiel?bogenweg(a,e,(w-spiel)/w):a,q=add(e,Y,-dot(e,Y)),r=len(q);return{T:r>1e-4?add(O,q,-GLEICH.rand*Math.min(1,r/.12)/r):O,Y}};
// ══════ Zustand je Mann ══════ {teil 0 bis 4, t Uhr im Abschnitt (ms), h wo der Pfeil ist: 'koecher' | 'steckt' (Hand hält ihn, Spitze noch drin) | 'frei' | 'gleitet'}
const MANN=new WeakMap(),neu=KA=>({teil:0,t:0,h:'koecher',fein:[0,0,0],feinB:0,kw:0,nr:-1,mal:0});
const wurf=(q,KA,i)=>{const x=Math.sin((KA.nr0||0)*12.9898+q.mal*78.233+i*37.719)*43758.5453;return(x-Math.floor(x))*2-1};
const von=KA=>{let q=MANN.get(KA);if(!q)MANN.set(KA,q=neu(KA));return q};
// Wo ist der Pfeil gerade? {ort Kerbe, ri zur Spitze, flach}, aus Hand und Körper in genau diesem Bild
const pfeilOrt=(KA,q)=>{const K=KA.M.K,St=stelle(K),h=hand(K);let ort,ri;
 if(q.h==='steckt'||q.h==='gleitet'){const O=inWelt(K,q.O);if(q.h==='steckt'){const e=norm(sub(h,O));ort=add(h,e,GLEICH.kerbe);ri=e.map(v=>-v)}else{const e=qd(lies.q(K,T.brust),q.e);ort=add(O,e,q.raus);ri=e.map(v=>-v)}
  if(q.bund<1){/* die Finger ziehen ihn aus seinem Platz im Bündel in die Hand */const p=platz(St,q),u=sanft(q.bund),sp=drei(inWelt(K,add(p.ort,p.ri,LANG)),add(ort,ri,LANG),u);/* Kerbe und Spitze wandern gerade, so bleibt er in der Wand */ort=drei(inWelt(K,p.ort),ort,u);ri=norm(sub(sp,ort))}}
 else{ri=q.haelt?qd(lies.q(K,T.unterarmR),q.haelt):q.ri;ort=add(h,ri,-GLEICH.kerbe*(1-(q.an||0)));if(q.an>0)ort=drei(ort,sehne(KA).ort,q.an*q.an)}
 return{ort,ri,flach:qd(lies.q(K,T.brust),[1,0,0]),stumpf:(q.h==='steckt'||q.h==='gleitet')&&LANG-len(sub(ort,inWelt(K,q.O)))>GLEICH.zeigtSpitze}};
const platz=(St,q)=>{const p=KO.platz('arrow',q.i),Y=q.KY||norm(St.raus),Z=norm(add([0,0,-1],Y,Y[2])),X=kreuz(Y,Z),a=v=>[0,1,2].map(c=>X[c]*v[0]+Y[c]*v[1]+Z[c]*v[2]);return{ort:add(q.KT||St.oeffnung,a([p.kerbe[0],p.kerbe[1]-KO.MASS.arrow.L,p.kerbe[2]])),ri:a(p.ri)}};
const sehne=KA=>{const w=lies.q(KA.M.K,WF);return{ort:add(KA.stelle(0),qd(w,[-3.5,-10,0])),ri:norm(qd(w,[0,10,2.8])),w}};
const HAND=KA=>{const q=von(KA);return{wo:()=>pfeilOrt(KA,q),steckt:()=>q.h==='steckt'||q.h==='gleitet'}};
const lage=KA=>{const q=von(KA);if(!(q.kw>0))return null;return{T:q.KT,Y:q.KY,w:sanft(q.kw)}};
const istVon=(z,p)=>qd(qk(qa(0,1,0,z.M.blick)),sub(p,lies.bezug(z.M.K,T.brust)));
// ══════ Haltung mit aufgelegtem Pfeil ══════ Bogenhand, Richtung, schräg gelegt
const bogenLage=(E,schraeg)=>{const e=norm(E),k=B.fern.bogenLage(e);return qm(k,qa(0,1,0,schraeg*RAD))};
const legeAuf=(z,o,schraeg=GLEICH.schraeg)=>{const kl=bogenLage(GLEICH.ziel,schraeg),hL=GLEICH.bogenhand.slice();const R=add(hL,qd(kl,[-3.5,-10,0])),n=istVon(z,sehne(z.KA).ort),t=GLEICH.traegt;return{...o,polL:norm(GLEICH.pol.bogen),klinge:kl,handL:add(hL,t[1]),/* die Hand bleibt an der wirklichen Sehne, auch wenn der Bogen ein wenig neben seinem Platz ist */handR:add(drei(R,len(sub(n,R))<9?n:R,.35),t[0]),polR:norm(GLEICH.pol.auf)}};
// ══════ Bewegung ══════
const schuss=t=>t&&t.art==='schlag'&&t.schlag==='schuss-bogen';
const gilt=z=>{const{KA,tat:t}=z,F=B.fern.stand(KA);if(KA.waffe!=='bow'||!z.M.K.waffe.greift||z.M.modus!=='steht'||KA.netz||F.auf||KA.holtNicht||!KA.lebt()||KA.I.arm[0]<=.3||KA.I.arm[1]<=.3)return false;if(t&&!schuss(t))return false;
 BO.b.stand(z);const m=BO.c&&BO.c.MANN.get(KA),q=von(KA);if(t&&t.los3&&!m)return false;if(m){const n=(z.M.zeit-m.ab)*1000;if(n<(m.schaut??BO.c.werte(z.M.stufe).schaut))return false}
 if(F.koecher<1){if(!q.geschossen||q.leer)return false;return'leer'}return'holt'+q.mal};
const kopfZu=(o,g,n=0,k=0)=>{o.kopf=[-(o.becken[0]+o.brust[0])+g,-(o.becken[1]+o.brust[1])*.9+n,-(o.brust[2])*.8+k];return o};
// ── Geführter Arm ── wie in bf38b.js, aber der Plan kommt als Gelenkwinkel, und die Schulter bleibt immer diesseits ihrer Grenze (über 172 Grad schlüge der Arm sonst andersherum)
const kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v};
const fuehre=(z,S,soll,o,e)=>{const ei=cl(((S.tempo||1)-1)/.6,0,1),vo=S.vorn=cl((S.vorn||0)+(S.teil>2?1:-1)*z.dt/GLEICH.wechselt,0,1),F1=GLEICH.fuehre,F2=GLEICH.fuehreVorn,f0={...F1,g:zw(F1.g,F2.g,vo),d:zw(F1.d,F2.d,vo),i:zw(F1.i,F2.i,vo)},fu=ei?{...f0,g:zw(f0.g,GLEICH.eilig[0],ei),d:zw(f0.d,GLEICH.eilig[1],ei)}:f0,M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),FR=qa(0,1,0,M.blick),a=S.armR,qo=lies.q(K,T.oberarmR),qi=qm(qk(qb),qo),bi=lies.winkel(K,G.ellbogenR).beuge*RAD;S.armR=soll;let q=soll.q,b=soll.b;
 if(!a){/* Er übernimmt die Anspannung, mit der der Arm eben noch gehalten wurde, sonst sackt er im ersten Augenblick ab */const v0=kurz(qr(qm(K.ziel[G.schulterR],qk(qi))),fu.bis),b0=cl(qr(K.ziel[G.ellbogenR])[0]-bi,-fu.bis,fu.bis);q=qm(qv(v0),qi);b=cl(bi+b0,.06,2.5);S.fein=kurz(v0,GLEICH.erbt);S.feinB=cl(b0,-GLEICH.erbt,GLEICH.erbt)}
 if(a){const Wi=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(Wi(T.oberarmR),Wi(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(Wi(T.unterarmR),Wi(T.oberarmR))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,f=qr(qm(soll.q,qk(qi))),fb=soll.b-bi,ki=fu.i*z.dt;
  S.fein=kurz(add(S.fein,f,ki),fu.bis);S.feinB=cl(S.feinB+fb*ki,-fu.bis,fu.bis);let zq=kurz(add(add(f.map(v=>v*fu.g),sub(ws,wi),fu.d),S.fein),fu.hoechst).map(v=>v*e);b=cl(bi+(soll.b-bi)*(1-e)+cl(fb*fu.g+(wbs-wb)*fu.d+S.feinB,-fu.hoechst,fu.hoechst)*e,.06,2.5);
  const basis=qs(soll.q,qi,e);for(let i=0;i<5;i++){q=qm(qv(zq),basis);const w=winkel(GELENK[G.schulterR],q,K.LG[G.schulterR]);if(Math.hypot(w.vor,w.aus)<167&&dot(qd(q,[0,1,0]),qd(soll.q,[0,1,0]))>.3)break;zq=zq.map(v=>v*.5);if(i===4)q=soll.q}}
 const p=add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol=qd(q,[0,0,-1]),f=1-Math.exp(-(z.tat?60:30)*z.dt),Z=M.Z,p1=add(Z.hand[0],sub(p,Z.hand[0]),1/f);
 o.handR=qd(qk(FR),sub(add(lies.punkt(K,T.brust,schulter(K)),qd(qb,p1)),br));o.polR=add(Z.pol[0],sub(pol,Z.pol[0]),1/f)};
const holt=(z,g)=>{const{KA,M}=z,K=M.K,S=werte(z.stufe),F=B.fern.stand(KA),q=von(KA),St=stelle(K),G=GLEICH,FR=qa(0,1,0,M.blick),brM=lies.bezug(K,T.brust),qb=lies.q(K,T.brust),r=S.anders,h=hand(K);
 // Uhr: schwerer Pfeil langsamer, ist der Schuss schon befohlen, beeilt er sich. Die Zeit des Schusses bleibt
 if(M.zeit-(q.zeit??-9)>z.dt*2.5){q.start=armIst(K);q.seit=0;q.fein=[0,0,0];q.feinB=0;q.armR=q.armL=null;if(q.h==='frei'){q.teil=3;q.t=0;q.ri0=pfeilOrt(KA,q).ri;q.ab0=h;q.haelt=null}else{q.teil=0;q.t=0}}q.zeit=M.zeit;q.seit+=z.dt;
 const D=TEILE.map((n,i)=>S[n]*(1+r*wurf(q,KA,i))*(KA.pfeil?cl(1+((KA.pfeil.gramm??G.schwer[0])-G.schwer[0])*G.schwer[1],.95,G.schwer[2]):1));
 let tempo=1;if(schuss(z.tat)&&!z.tat.los3){const rest=D.slice(q.teil).reduce((a,v)=>a+v,0)-q.t,bis=ms=>Math.max(30,(ms-z.tat.ms)/(z.tat.tempo||1)),da=Math.min(Math.max(bis(G.bisZug[0]),rest/G.flott),bis(G.bisZug[1]));tempo=cl(rest/da,1,G.eilt)}q.tempo=tempo;q.t+=z.dt*1000*tempo;
 const weiter=()=>{q.t=Math.max(0,q.t-D[q.teil]);q.teil++},u=()=>cl(q.t/D[q.teil],0,1);
 // Griffstelle in der Welt, der Anfänger tastet erst daneben
 const P0=ziehPlan(K,St,0),griff=inWelt(K,P0.H);q.P0=P0;
 if(q.teil===0&&q.t>=D[0])weiter();
 if(q.teil===1&&q.h==='koecher'){const nah=len(sub(h,griff));if(nah<=G.nah||q.t>D[1]*.4+G.wartet/tempo**1.5){q.h='steckt';q.i=F.koecher-1;q.bund=0;q.O=P0.O;q.t=0;F.hand=HAND(KA);q.nah=nah}else if(q.t>D[1]*.4)q.t=Math.min(q.t,D[1]*.4+G.wartet+1)}
 if(q.teil===1&&q.h==='steckt'){q.bund=u();if(q.t>=D[1]){weiter();q.bund=1}}
 if(q.teil===2){const p=pfeilOrt(KA,q),O=inWelt(K,q.O),raus=len(sub(p.ort,O));if(raus>=LANG+G.frei){q.h='frei';q.ri=q.ri0=p.ri;q.ab0B=handVon(K,q.armR);/* weiter von dort, wohin sie gerade geführt wird, nicht wo sie ist, sonst stockt sie */q.t=0;q.teil=3}else if(q.t>D[2]*.96){/* der Arm kommt nicht ganz hin: das letzte Stück geht der Köcher zurück */q.nach=(q.nach||0)+z.dt*20}}
 if(q.teil===3&&q.t>=D[3])weiter();
 // ── Ziele der Hand ── erst in den Achsen der Brust, dann zur Sehne
 const s=weich3(u());let H,ell,arm=null,wr=0,wz=0,wa=0,schr=0,bo=0,fertig=false;
 if(q.teil===0){const f=1+.12*wurf(q,KA,5),c=G.armHin.map((v,i)=>v*(i===1?f:1)),t=S.tastet*(1-sanft((u()-.72)/.28));arm=armVon(add4(beuge(q.start,c,add4(G.arm[0],G.zielt),s),[0,1.6*t,0,-2.4*t]));wr=s}
 else if(q.teil===1){arm=armVon(add4(G.arm[0],G.zielt));wr=1}
 else if(q.teil===2){const p=ziehPlan(K,St,s);q.O=add(p.O,norm(sub(p.H,p.O)),-(q.nach||0));arm=armVon(add4(beuge(G.arm[0],G.arm[1],G.arm[2],s),G.zielt.map(v=>v*(1-s))));q.los=sanft(u()*3);wr=1-s;wz=s}
 else{const w=lies.q(K,WF),sn=sehne(KA),ax=v=>qd(FR,v),hinter=add(sn.ort,qd(w,[0,1,0]),-G.dahinter),oben=norm(add(sn.ri,ax([0,-1,0]),G.ueberBogen*2.2)),steil=norm(ax(G.steil));
  /* Schwenken und Auflegen sind eine Bewegung, sonst bleibt die Hand vor der Sehne stehen. v läuft über beide */const D34=D[3]+D[4],v=cl(((q.teil===4?D[3]:0)+q.t)/D34,0,1),k=G.takt;if(!q.ab0B)q.ab0B=inBrust(K,q.ab0);
  H=durch([[0,inWelt(K,q.ab0B)],[k.hand[0],add(brM,ax(G.nebenKopf))],[k.hand[1],hinter],[k.hand[2],sn.ort],[1,sn.ort]],v);q.ri=norm(durch([[0,q.ri0],[k.pfeil[0],steil],[k.pfeil[1],oben],[k.pfeil[2],sn.ri],[1,sn.ri]],v));
  const x=sanft(v/k.hand[1]);ell=drei(q.polAb||(q.polAb=qd(armVon(G.arm[2]).q,[0,0,-1])),G.pol.auf,x);wz=1-x;wa=x;schr=1;bo=x;q.an=sanft((v-k.an)/(.98-k.an));
  {if(v>=1||q.an>=1){const d=len(sub(pfeilOrt(KA,q).ort,sn.ort));if(d<=G.auflege||q.t>D[4]+200)fertig=true}}}
 if(q.teil>=3&&q.kw>0)q.kw=Math.max(0,q.kw-z.dt*1000*tempo/G.kipptAus);if(q.teil<=2&&(q.teil||D[0]-q.t<G.kipptEin))q.kw=Math.min(1,q.kw+z.dt*1000*tempo/G.kipptEin);
 // ── Körper ──
 const o={...g},f=RAD;o.becken=[g.becken[0]+3*f*wz-2*f*wr,g.becken[1],g.becken[2]];o.brust=[g.brust[0]+(S.brustHin*wr+S.brustZieht*wz)*f,g.brust[1]+S.lehnt*f*wr-.02*wz,(g.brust[2]||0)+S.neigt*f*wr];
 kopfZu(o,-S.schautHin*f*wr+6*f*wa,S.schautAuf*f*wa,0);o.gewicht=zw(zw(g.gewicht??.5,S.gewicht,wr),.47,wz);o.tief=(g.tief||2)+S.tief*wz;
 const a=legeAuf(z,g,G.schraeg*schr);o.handL=drei(drei(g.handL,G.bogenTief,Math.max(wr,wz)),a.handL,bo);o.klinge=B.mische({klinge:g.klinge},{klinge:a.klinge},bo).klinge;o.polL=norm(drei(g.polL,a.polL,bo));
 if(!arm)arm=armZu(K,inBrust(K,H),norm(ell));
 BO.b.fuehre(z,q,1,o,sanft(q.seit/.3));fuehre(z,q,arm,o,1);
 if(fertig){F.auf=true;F.liegt=true;F.hand=null;Object.assign(q,{h:'koecher',mal:q.mal+1,teil:0,t:0,an:0,ab0B:null,polAb:null,nach:0,zeit:-9})}return o};
// Weiche Linie durch Punkte [[wann, Ort], …], Anfang und Ende in Ruhe
const durch=(K,x)=>{const n=K.length-1;let i=0;while(i<n-1&&x>K[i+1][0])i++;const m=j=>j<=0||j>=n||K[j+1][1]===K[j][1]||K[j-1][1]===K[j][1]?[0,0,0]:K[j][1].map((_,c)=>(K[j+1][1][c]-K[j-1][1][c])/(K[j+1][0]-K[j-1][0])),h=K[i+1][0]-K[i][0],u=cl((x-K[i][0])/h,0,1),u2=u*u,u3=u2*u,a=m(i),b=m(i+1);return K[i][1].map((v,c)=>v*(2*u3-3*u2+1)+a[c]*h*(u3-2*u2+u)+K[i+1][1][c]*(3*u2-2*u3)+b[c]*h*(u3-u2))};
const weich3=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
const add4=(a,b)=>a.map((v,i)=>v+b[i]);
const sanftLin=x=>{x=cl(x,0,1);return .5*x+.5*x*x*(3-2*x)};
// Leerer Köcher: Er greift hin, tastet zweimal ins Leere, lässt Hand und Bogen sinken
const leer=(z,g)=>{const{KA,M}=z,K=M.K,q=von(KA),St=stelle(K),S=werte(z.stufe),[a,b,c]=GLEICH.leer;if(M.zeit-(q.zeit??-9)>z.dt*2.5){q.t=0;q.seit=0;q.armR=null;q.start=armIst(K)}q.zeit=M.zeit;q.seit+=z.dt;q.t+=z.dt*1000;
 let arm;const x=sanft(q.t/a),y=sanft((q.t-a-b)/c),ta=Math.sin(cl((q.t-a)/b,0,1)*Math.PI*4)*1.8,wr=x*(1-y),o={...g};arm=armVon(add4(beuge(q.start,GLEICH.armHin,GLEICH.arm[0],x),[0,ta*3,0,Math.abs(ta)*4]));
 o.brust=[g.brust[0]+S.brustHin*RAD*wr,g.brust[1]+(S.lehnt*wr+6*y)*RAD,S.neigt*RAD*wr];kopfZu(o,-22*RAD*wr,12*RAD*y);o.handL=drei(g.handL,[12,17,12],y);if(q.t>=a+b+c)q.leer=true;if(y>0){const zu=armZu(K,inBrust(K,add(lies.bezug(K,T.brust),qd(qa(0,1,0,M.blick),g.handR))),norm(g.polR)),w=winkel(GELENK[G.schulterR],zu.q,K.LG[G.schulterR]);arm=armVon(beuge(GLEICH.arm[0],GLEICH.armHin,[w.vor,w.aus,w.dreh,zu.b/RAD],y))}fuehre(z,q,arm,o,sanft(q.seit/GLEICH.fuehrt));return o};
B.zug('bogen-holen',{rang:RANG,weich:GLEICH.weich,zielt:false,gilt,haltung:(z,g)=>{const b=BO.b.grund(z,g);return B.fern.stand(z.KA).koecher<1?leer(z,b):holt(z,b)}});
// ══════ Jedes Bild ══════ Köcherlage rechnen, unterbrochen: Steckt die Spitze noch, rutscht der Pfeil zurück, sonst hält ihn die Faust fest. Stürzt er oder lässt er den Bogen los, fällt der Pfeil (anschluss-fern.js)
(B.dazu||(B.dazu=[])).push(D=>({vor(){for(const l of D.leute){const KA=l.KA;if(KA.waffe!=='bow')continue;const F=B.fern.stand(KA),q=von(KA),K=l.M.K,St=stelle(K);if(!F.lage)F.lage=()=>lage(KA);if(KA.tat&&KA.tat.los3)q.geschossen=true;
  const aktiv=l.M.zeit-(q.zeit??-9)<.03;if(!F.hand&&q.h!=='koecher'){q.h='koecher';q.teil=0;q.t=0;q.haelt=null;q.an=0;q.ab0B=null}
  if(!aktiv){if(q.h==='steckt'){const O=inWelt(K,q.O),h=hand(K);q.h='gleitet';q.e=inBrust(K,add(lies.bezug(K,T.brust),norm(sub(h,O))));q.raus=len(sub(h,O))+GLEICH.kerbe;q.bund=1}
   if(q.h==='gleitet'){const r0=norm(St.raus),w=Math.acos(cl(dot(q.e,r0),-1,1)),gl=GLEICH.gleitet;/* er richtet sich auf und sinkt dabei, nie beides in einem Bild */q.e=bogenweg(q.e,r0,Math.min(1,gl[1]*RAD/Math.max(w,1e-3)));q.raus=Math.max(16,q.raus-gl[0]/60);q.O=drei(q.O,St.oeffnung,.12);if(q.raus<=16&&w<.02){q.h='koecher';F.hand=null}}
   if(q.h==='frei'&&!q.haelt){q.haelt=qd(qk(lies.q(K,T.unterarmR)),q.ri);q.an=0;q.ab0B=null}if(q.h!=='gleitet'&&q.kw>0)q.kw=Math.max(0,q.kw-1000/60/GLEICH.kipptAus)}}},
  klein(){},nach(){for(const l of D.leute){const KA=l.KA;if(KA.waffe!=='bow')continue;const q=von(KA),St=stelle(l.M.K),r0=norm(St.raus);if(!(q.kw>0)){q.KT=q.KY=null;continue}let T0=St.oeffnung,Y0=r0;
   if(q.h==='steckt'||q.h==='gleitet'){const K=l.M.K,d=sub(inBrust(K,hand(K)),q.O),e=q.h==='steckt'?norm(d):q.e,p=q.h==='steckt'?len(d)+GLEICH.kerbe:q.raus,k=kippt(St,q.O,e,LANG-p,q.teil<2?0:q.los||0);T0=k.T;Y0=k.Y}
   else if(!(q.h==='frei'||KA.fern.auf||l.M.zeit-(q.zeit??-9)>.03)&&q.P0){T0=q.P0.O;Y0=norm(sub(q.P0.H,q.P0.O))}
   /* Er ist schwer und hängt am Riemen: folgt weich, ohne Überschwingen */if(!q.KT){q.KT=T0.slice();q.KY=Y0.slice();q.KV=[0,0,0,0,0,0]}else{const w=GLEICH.traege,h=1/60,f=Math.exp(-w*h),z=[...T0,...Y0],x=[...q.KT,...q.KY].map((v,c)=>{const o=v-z[c],a=(q.KV[c]+w*o)*h;q.KV[c]=(q.KV[c]-w*a)*f;return z[c]+(o+a)*f});q.KT=x.slice(0,3);q.KY=norm(x.slice(3))}}}}));

W.KD_BOGEN38A=BO.a={SCHRAUBEN,GLEICH,werte,MANN,dauer,legeAuf,stelle,sehne,hand,inBrust};
// ══════ Prüfstand ══════ zwei Schüsse, dazwischen holt er den nächsten Pfeil
const LOS=2.5,EIN=40,PRUEF={'bogen-holen':{schritt:'BF38a',titel:'Bogen: Pfeil aus dem Köcher, auflegen',art:'schuss',dauer:4.4,zwei:{d:300,waffe:'bow',tut:[{was:'schuss',los:LOS+1.3}]},drei:(Q,o)=>{const LE=node?require('../../leute.json'):W.BFLEUTE,D=node?require('../../kampf.js').Duell:W.KD4DUELL,wand=(node?require('../../arena/welt.js'):W.ARENA).kontakt,d=o.d||150,a=Q.ort(o,-d/2),b=Q.ort(o,d/2),saat=o.saat||3,q=D([{mann:LE[o.statur||'normal'],stufe:o.stufe,saat,...a,waffe:'bow',...(o.pfeil?{pfeil:o.pfeil}:{})},{mann:LE.normal,stufe:5,saat:saat+40,x:b.x,z:b.z,blick:b.blick+Math.PI}],{saat,wand,hirn:false}),A=q.leute[0];A.traegt={waffe:'bow',...(o.kleid?{kleid:o.kleid}:{})};for(const l of q.leute)l.KA.steh=1;q.schlag=()=>A.KA.tat;let i=-EIN,da=0;const s0=q.schritt,erst=o.befehl??LOS+1.3-1.05;q.schritt=()=>{A.KA.holtNicht=i<0&&!o.sofort;/* fürs Bild: das Greifen beginnt mit dem ersten Bild */if(!da&&i/60>=erst){da=1;A.KA.greife('schuss-bogen',{ziel:'brust',genau:1})}i++;s0()};return q}}};
W.KD_BOGEN38A.pruef=PRUEF;
if(node){module.exports=W.KD_BOGEN38A;require('./bf38b.js');require('./bf38c.js')}else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
