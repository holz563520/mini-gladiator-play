// WAS DIE DATEI TUT: BF38b (BEWEGUNG3D_FAHRPLAN.md): Bogen ziehen und halten in 3D, Vorabfassung vor dem Muster BF4. Er stellt sich seitlich (linker Fuß und linke Schulter vorn), hebt den Bogen, zieht mit dem Rücken bis ans rechte Ohr und hält. Ersetzt die grobe Haltung „fern-schuss“ aus anschluss-fern.js nur für den Bogen, Lösen, Flug und Treffer bleiben dort.
// Alle Zahlen, die das Aussehen bestimmen, stehen im Block SCHRAUBEN. Darunter wird nur gerechnet.
// Für die Nachbarn: BF38a (greifen, auflegen) gehört die Zeit bis SCHRAUBEN.ziehtAb, BF38c (lösen, nachschauen) alles nach dem Treffpunkt. Beides ist hier nur ein einfacher Übergang. API: KD_BOGEN38B = {SCHRAUBEN, GLEICH, plan, stand}.
// Vorlage: dist/natur/bogen.js (FS28), in der Tiefe neu entworfen. Achsen und Haltung: oben in kern.js.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;if(node)require('../anschluss-fern.js');
// ══════ SCHRAUBEN ══════ je Zeile [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Punkte (42,3 = ein Meter), Grad, Millisekunden ab Beginn des Schusses (gelöst wird bei 1050)
const SCHRAUBEN={
 // Heben
 hebtAb:       [20,10,0],      // ab hier hebt er den Bogen
 hebtBis:      [640,600,570],   // … bis hier steht er in der Schusslinie
 dreht:        [720,680,650],   // so lange (ms) dreht sich der Körper in die Seitstellung, beginnt mit dem Heben
 // Ziehen
 ziehtAb:      [320,300,290],   // ab hier zieht er
 ziehtBis:     [920,870,830],   // … bis hier liegt die Hand am Ohr, danach hält er bis zum Lösen
 rueckenVor:   [0,50,90],       // so viele ms ziehen Rücken und Schulter vor der Hand: Der Anfänger zieht nur aus dem Arm
 // Körper im vollen Auszug, gegen die Richtung zum Gegner, minus = nach rechts gedreht
 huefte:       [-32,-36,-38],   // Becken
 brustVorher:  [-36,-34,-32],   // Brust, bevor er zieht
 brust:        [-59,-64,-68],   // Brust im vollen Auszug: Der Rücken zieht die rechte Schulter nach hinten auf
 kopf:         [-8,-8,-8],   // Kopf: Er schaut am Pfeil entlang
 kopfNeigt:    [6,3,2],         // Kopf zur Zughand geneigt
 lehnt:        [-7,-2,0],       // Oberkörper zum Gegner (minus = der Tölpel lehnt sich nach hinten)
 gewicht:      [.56,.52,.5],    // Anteil auf dem rechten (hinteren) Fuß
 tief:         [1.2,1.6,2],     // Knie
 // Arme
 ellbogenTief: [2,1.5,1.2],    // Ellbogen der Zughand: so weit zeigt er nach unten statt nach hinten (1 = Schulterhöhe im vollen Auszug)
 ellbogenAus:  [.7,.45,.3],     // … und so weit zur Seite
 bogenarm:     [27,27.2,27.3],  // so weit streckt er den Bogenarm (28 = ganz gerade)
 // Halten
 zittert:      [.55,.12,0],     // Zittern der Hände im vollen Auszug (Punkte), nur beim Halten
 zittertKopf:  [.5,.1,0],       // … und des Kopfs (Grad)
 // Stand
 fussVorn:     [6,8,9.5],       // so weit stehen die Füße vor und hinter dem Becken, links vorn
 fussQuer:     [3.4,3.2,3],     // … und daneben
 fussDrehtR:   [-62,-68,-72],   // rechter (hinterer) Fuß, Grad
 fussDrehtL:   [-18,-24,-28],   // linker (vorderer) Fuß
 // Danach (vorläufig, BF38c)
 senkt:        [820,780,740]    // so lange (ms) senkt er nach dem Schuss Bogen und Hand in die Bereitschaft
};
// Für alle Stufen gleich
const GLEICH={
 ohr:[-7.6,2.5,-.9],            // Mitte des rechten Ohrs, von der Mitte des Kopfs (aussehen.js)
 anOhr:[-.8,.2,-1],           // so liegt die Faust daran: außen, einen Hauch darunter und dahinter
 schulter:[10.6,5],              // breitere Schultern als das (Punkte): je Punkt so viel Grad weniger gedreht, sonst bliebe der Bogenarm krumm
 leer:10,zug:26,ueber:3.5,      // Sehne in Ruhe hinter dem Griff, Weg bis voll, Pfeil über der Faust (kampf-werte.js, fern.bow)
 tremor:[6.1,8.3],              // Zittern: zwei Takte je Sekunde
 vonHand:[1,2,16],               // hier vor der Brust fasst sie die Sehne
 fasstAb:200,fasstNah:2.8,fasstHinten:5,fasstIn:60,fasstSpaetestens:540, // ab wann (ms) und wie nah (Punkte) sie die Sehne fasst, erst dann liegt der Pfeil auf; so weit darf sie schon hinter der ruhenden Sehne sein, in so vielen ms ist die Sehne bei ihr
 wegHand:[-9,-11,15],             // über diesen Punkt vor dem Gesicht führt die Zughand vom Köcherplatz zum Ohr (von der Brust aus)
 anteil:.4,                     // so viel dieses Wegs gehört zum Heben, der Rest zum Ziehen
 arm:[{g:.8,d:.03,hoechst:.55},{g:.7,d:.02,hoechst:.55}],// Führung von Zugarm und Bogenarm wie in BF4d: g zieht zurück auf die Bahn, d bremst das Pendeln, hoechst = Bogenmaß
 auf:{pol:[144,396],von:[173,319],eher:26,hoeher:.8},// liegt der Pfeil schon auf (BF38a): ab wann und wie lange (ms) Ellbogen und Hand aus der gehaltenen Lage in den Zug übergehen, so viele ms früher zieht er, so viel höher (Punkte) kommt die Hand dabei an
 greift:290,                    // so lange (ms) greift die Zughand nach der Sehne, danach bleibt sie daran
 folgt:.7,                      // so genau folgt die Zughand der wirklichen Sehne
 traegt:[[0,-2.2,0],[0,-4.3,0]],  // so viel höher zielen Zughand und Bogenhand, weil Arm und Bogen schwer sind (Punkte)
 spannt:1.2,spanntBis:7,          // so schnell (je Sekunde) und so weit (Punkte) spannt er gegen das Gewicht nach
 wache:{becken:-26,brust:14,kopf:10},// Bereitschaft: so weit bleibt er seitlich stehen (Grad), damit die Hüfte zu den Füßen passt
 fuehrt:.12,                    // so lange (Sekunden) setzt sie ein
 losTempo:230,los:12,                        // so weit schnellt die Zughand nach dem Lösen zurück (Punkte)
 weich:.14                      // Übergang aus der Grundstellung (Sekunden)
};
// ══════ Ende der SCHRAUBEN ══════
const P=node?require('../../physik.js'):W.KD3PHYSIK,{T,lies,qd,qk,qm,qa,qs}=P,RAD=Math.PI/180,RANG=21;
const cl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*x*(10+x*(6*x-15))},add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},drei=(a,b,u)=>a.map((v,i)=>zw(v,b[i],u));
const FERTIG={},werte=s=>FERTIG[s]||(FERTIG[s]=Object.fromEntries(Object.entries(SCHRAUBEN).map(([n,L])=>[n,s<=5?zw(L[0],L[1],(s-1)/4):zw(L[1],L[2],(s-5)/5)])));
// Winkel [Drehung, Neigung, Kippen] → Drehung und zurück, wie dq in kampf.js
const dreh=w=>qm(qm(qa(0,1,0,w[0]),qa(1,0,0,-w[1])),qa(0,0,1,w[2]));
const winkel=q=>{const z=qd(q,[0,0,1]),g=Math.atan2(z[0],z[2]),n=Math.asin(cl(z[1],-1,1)),r=qm(qk(dreh([g,n,0])),q);return[g,n,2*Math.atan2(r[2],r[3])]};
// Brust um g gedreht und um l in Richtung des Gegners gelehnt, in den Achsen des Mannes
const gelehnt=(g,l,k=0)=>qm(qm(qa(1,0,0,-l),qa(0,1,0,g)),qa(0,0,1,k));
// Haltung im Anschlag. x = gehoben 0 bis 1, y = Körper gedreht, r = Rücken aufgezogen, zug = Hand am Weg zum Ohr, zi = Zittern
function plan(S,E,y,r,zug,zi=[0,0,0,0],breit=0){
 const be=[S.huefte*RAD*y,0,0],qb=gelehnt((zw(S.brustVorher,S.brust,r)+breit*r)*RAD*y,S.lehnt*RAD*r),qkopf=gelehnt((S.kopf*y+zi[3])*RAD,-.02,S.kopfNeigt*RAD*r*-1);
 return{qb,qkopf,becken:be,brust:winkel(qm(qk(dreh(be)),qb)),kopf:winkel(qm(qk(qb),qkopf))}}
// Wo ist das Ohr und wo sind die Schultern, von der Mitte der Brust aus, wenn er genau so steht?
const ohrVon=(qb,qh)=>add(add(qd(qb,[0,-7,0]),qd(qh,[0,-9.1,0])),qd(qh,add(GLEICH.ohr,GLEICH.anOhr)));
const MANN=new WeakMap();
// Beide Hände zusammen: Die Zughand wandert von der Brust über das Gesicht zum Ohr, die Bogenhand drückt den Bogen gleichzeitig nach vorn. So bleibt die Hand vom ersten Augenblick an der Sehne, und der Arm muss nie weiter greifen, als er kann
const haende=(z,S,E,EZ,q,x,zug,von)=>{const kl=B.fern.bogenLage(E),hoch=qd(kl,[1,0,0]),sL=qd(q.qb,[z.M.K.sw,1,-.4]),A=ohrVon(q.qb,q.qkopf),w=x*GLEICH.anteil+zug*(1-GLEICH.anteil),R=add(add(von.map(v=>v*(1-w)*(1-w)),GLEICH.wegHand,2*w*(1-w)),A,w*w),g=add(R,hoch,GLEICH.ueber),d=sub(g,sL),b=dot(d,E),c=dot(d,d)-S.bogenarm*S.bogenarm,D=Math.min(GLEICH.leer+GLEICH.zug*zug,Math.max(GLEICH.leer,-b+Math.sqrt(Math.max(0,b*b-c))));
 return{kl,handL:add(g,E,D),handR:R,D}};
// ── Geführter Arm ── übernommen aus muster-hieb.js (BF4d), dort nicht herausgegeben: Er schaut, wie Schulter und Ellbogen wirklich stehen, und spannt mehr oder weniger an. Die Höchstkraft der Muskeln bleibt
const kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v},ARM=14,{G,qR,qr,qv}=P;
const gelenke=(p,pol)=>{const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(add(pol,e,-dot(pol,e))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(add(z,E,-dot(z,E)));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>({p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])});
const fuehre=(z,S,s,o,e)=>{const n=s?'L':'R',fu=GLEICH.arm[s],M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const Wi=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(Wi(T['oberarm'+n]),Wi(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(Wi(T['unterarm'+n]),Wi(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fu.g),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fu.g+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst),v=ort(qm(qv(zq),qi),cl(bi+zb,.06,2.5)),
  f=1-Math.exp(-(z.tat?60:30)*z.dt),Z=M.Z,p=add(Z.hand[s],sub(v.p,Z.hand[s]),1/f),pol=add(Z.pol[s],sub(v.pol,Z.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=drei(o['hand'+n],h,e);o['pol'+n]=drei(o['pol'+n],pol,e)};
const istVon=(z,p)=>qd(qk(qa(0,1,0,z.M.blick)),sub(p,lies.bezug(z.M.K,T.brust)));
const ohrIst=K=>lies.punkt(K,T.kopf,GLEICH.ohr);
// ══════ Stand ══════ linker Fuß vorn, solange er einen Bogen hält. kern.js kennt Standbreite und Fußrichtung nur für alle gemeinsam, darum gelten eigene Werte nur, während der Schrittplan dieses Mannes rechnet (wie haengFuss in muster-stand.js)
function stand(z){const{KA}=z,F=KA.fu;if(KA.bogenStand)return;KA.bogenStand=true;const vor=F.schritt;let von=null,eigen=null;F.schritt=(dt,I)=>{const WE=KA.werte,A=WE.fuehrung,S=werte(z.M.stufe);if(KA.waffe!=='bow'||!z.M.K.waffe.greift)return vor(dt,I);if(von!==WE){von=WE;eigen={...WE,stand:{...WE.stand,dreh:[S.fussDrehtR,S.fussDrehtL]}}}const{breit,quer}=A;A.breit=[-S.fussVorn,-S.fussVorn];A.quer=[S.fussQuer,S.fussQuer];KA.werte=eigen;try{return vor(dt,I)}finally{KA.werte=WE;A.breit=breit;A.quer=quer}}}
const grund=(z,g)=>{const o={...g,...B.zuege.get('fern-wache').haltung(z,g)},G1=GLEICH.wache;for(const k in G1)o[k]=[G1[k]*RAD,o[k][1],o[k][2]];return o},/* BF38a: liegt schon ein Pfeil auf, bleibt die Hand an der Sehne */bereit=(z,g)=>{const o=grund(z,g);return B.fern.stand(z.KA).auf&&B.bogen.a?B.bogen.a.legeAuf(z,o):o};
W.KD_BEWEGUNG.zug('bogen-ziehen',{rang:RANG,weich:GLEICH.weich,zielt:false,
 gilt:z=>{if(z.KA.waffe!=='bow')return false;stand(z);return z.tat&&z.tat.art==='schlag'&&z.tat.schlag==='schuss-bogen'&&z.M.K.waffe.greift?z.tat.nr:false},
 haltung:(z,g)=>{g=bereit(z,g);const t=z.tat,S=werte(z.stufe),F=B.fern.stand(z.KA),Z=B.fern.ZAHL.bow,ms=t.ms,K=z.M.K;let q=MANN.get(z.KA);if(!q||q.nr!==t.nr){q={nr:t.nr,fein:[0,0,0],feinL:[0,0,0]};MANN.set(z.KA,q);for(const d of B.zuege.values())if((d.rang||0)<RANG)d.gilt(z)}
  if(!t.los3)t.E=B.fern.zielt(z);const E=t.E;
  const wq=lies.q(K,13),hl=lies.punkt(K,T.unterarmL,[0,14,0]),hr=lies.punkt(K,T.unterarmR,[0,14,0]);if(F.auf&&!q.fasst)q.fasst=Math.max(1,ms);if(!q.fasst&&!t.los3){/* Breite Männer brauchen einen Augenblick länger um die eigene Brust herum: Der Pfeil liegt erst auf, wenn die Hand wirklich an der Sehne ist */const n=qd(qk(wq),sub(hr,hl));if(ms>GLEICH.fasstAb&&Math.hypot(n[0]+GLEICH.ueber,n[2],Math.min(0,n[1]+GLEICH.leer+GLEICH.fasstHinten),Math.max(0,n[1]+GLEICH.leer))<GLEICH.fasstNah||ms>GLEICH.fasstSpaetestens)q.fasst=ms}
  const A9=GLEICH.auf,eh=q.von&&q.hielt?A9.eher:0,los=t.los3?ms-Z.hit:-1,x=sanft((ms-S.hebtAb)/(S.hebtBis-S.hebtAb)),y=sanft((ms-S.hebtAb)/S.dreht),zug=sanft((ms+eh-S.ziehtAb)/(S.ziehtBis-S.ziehtAb)),r=sanft((ms+eh-S.ziehtAb+S.rueckenVor)/(S.ziehtBis-S.ziehtAb));
  const h=los<0?sanft((ms-S.ziehtBis+80)/160):0,w=z.M.zeit*Math.PI*2,zi=[0,1,2].map(i=>h*S.zittert*(Math.sin(w*GLEICH.tremor[0]+i*2.1)*.6+Math.sin(w*GLEICH.tremor[1]+i*1.3)*.4));zi.push(h*S.zittertKopf*Math.sin(w*GLEICH.tremor[0]+1));
  const p=plan(S,E,y,r,zug,zi,Math.max(0,K.sw-GLEICH.schulter[0])*GLEICH.schulter[1]),EZ=norm(drei(q.E0||(q.E0=qd(g.klinge,[0,1,0])),E,x)),von=q.von?drei(q.von,GLEICH.vonHand,sanft((ms-GLEICH.auf.von[0])/GLEICH.auf.von[1])):(q.hielt=F.auf,q.von=F.auf?istVon(z,hr)/* BF38a: von dort, wo er sie hält */:GLEICH.vonHand),H=haende(z,S,EZ,E,p,x,zug,von);
  // Sehne: genau so weit gezogen, wie die Hände wirklich auseinander sind
    F.liegt=!t.los3&&!!q.fasst;F.spann=t.los3?0:cl((dot(sub(hl,hr),qd(wq,[0,1,0]))-GLEICH.leer)/GLEICH.zug,0,1)*(q.fasst?sanft((ms-q.fasst)/GLEICH.fasstIn):0);
  const o={...g,becken:p.becken,brust:p.brust,kopf:p.kopf,tief:S.tief,gewicht:zw(.5,S.gewicht,r),huefte:[0,0],klinge:H.kl,handL:add(H.handL,zi),handR:add(H.handR,zi,-.8),polL:norm([.3,.9,-.5]),polR:norm(drei([-.75,.8,-.2],qd(qk(p.qb),[-S.ellbogenAus,S.ellbogenTief,-1]),zug))};
  if(los>=0)o.handR=add(o.handR,E,-GLEICH.los*sanft(los/GLEICH.losTempo));
  let R=o;if(y<1){R={...o};for(const k of['becken','brust','kopf'])R[k]=drei(g[k],o[k],y)}
  if(q.hielt){const a=zug*(1-sanft((ms-S.ziehtBis+80)/200));R.handR=add(R.handR,[0,-A9.hoeher,0],a);R.handL=add(R.handL,[0,-A9.hoeher,0],a)}
  R.handR=add(R.handR,GLEICH.traegt[0],x);R.handL=add(R.handL,GLEICH.traegt[1],x);
  /* Die ersten Augenblicke greift die Hand nach der Sehne (Auflegen: BF38a) */const a=sanft(ms/GLEICH.greift);if(los<0&&a<1){R.handR=drei(g.handR,R.handR,a);R.handL=drei(g.handL,R.handL,a)}
  if(q.von&&F.auf&&ms<A9.pol[0]+A9.pol[1]){const p=sanft((ms-A9.pol[0])/A9.pol[1]);R.polR=norm(drei(g.polR,R.polR,p));R.polL=norm(drei(g.polL,R.polL,p))}
  /* Die Hand bleibt an der wirklichen Sehne, auch wenn der Bogen gerade ein wenig neben seinem Platz ist */if(los<0){const n=istVon(z,add(hl,qd(wq,[-GLEICH.ueber,-H.D,0])));R.handR=drei(R.handR,n,GLEICH.folgt*(F.auf?1/* BF38a: er hält sie schon */:sanft((ms-150)/250)))}
  q.war={...R};q.seit=(q.seit||0)+z.dt;const e=sanft(q.seit/GLEICH.fuehrt);R={...R};q.soll=[R.handR.slice(),R.handL.slice()];
  /* Das Gewicht von Arm und Bogen zieht die Hände ein paar Punkte unter ihren Platz. Er spannt langsam nach, bis sie dort sind */[['handR','fein',T.unterarmR],['handL','feinL',T.unterarmL]].forEach(([n,f,i])=>{const d=sub(R[n],istVon(z,lies.punkt(K,i,[0,14,0])));q[f]=q[f].map((v,c)=>cl(v+d[c]*GLEICH.spannt*z.dt*(los<0?sanft((zug-.9)/.1):0),-GLEICH.spanntBis,GLEICH.spanntBis));R[n]=add(R[n],q[f])});fuehre(z,q,0,R,e);fuehre(z,q,1,R,e);return R}});
// Bereitschaft mit dem Bogen: die Haltung aus anschluss-fern.js, aber seitlich, wie die Füße stehen
W.KD_BEWEGUNG.zug('bogen-bereit',{rang:RANG-1,weich:.3,zielt:false,gilt:z=>z.KA.waffe==='bow'&&!z.tat&&z.M.K.waffe.greift&&'bereit',haltung:(z,g)=>{const o=bereit(z,g),q=MANN.get(z.KA),d=werte(z.stufe).senkt/1000;if(!q||!q.war||z.seit>d+GLEICH.fuehrt)return o;
 /* nach dem Schuss: weich zurück, die Zughand geht im Bogen am Gesicht vorbei nach vorn, nicht hinter dem Rücken herum */const w=sanft(z.seit/d),R={...B.mische({...o,...q.war},o,w)};R.handR=q.war.handR.map((v,c)=>v*(1-w)**2+2*w*(1-w)*GLEICH.wegHand[c]+o.handR[c]*w*w);const e=sanft((d+GLEICH.fuehrt-z.seit)/GLEICH.fuehrt);fuehre(z,q,0,R,e);fuehre(z,q,1,R,e);return R}});
W.KD_BOGEN38B={MANN,SCHRAUBEN,GLEICH,ohrIst,werte,grund,stand,fuehre};(B.bogen||(B.bogen={})).b=W.KD_BOGEN38B;if(node)require('./bf38a.js');
// ══════ Prüfstand ══════ wie Q.duell, aber der Bogen ist die wirkliche Waffe aus BF2-3e, nicht nur ein Gewicht am Arm
const LOS=2.3,EIN=40,PRUEF={'bogen-schuss':{schritt:'BF38b BF38c',titel:'Bogen: ziehen und halten',art:'schuss',dauer:4,zwei:{d:300,waffe:'bow',tut:[{was:'schuss',los:LOS}]},drei:(Q,o)=>{const LE=node?require('../../leute.json'):W.BFLEUTE,D=node?require('../../kampf.js').Duell:W.KD4DUELL,wand=(node?require('../../arena/welt.js'):W.ARENA).kontakt,d=o.d||150,a=Q.ort(o,-d/2),b=Q.ort(o,d/2),saat=o.saat||3,q=D([{mann:LE[o.statur||'normal'],stufe:o.stufe,saat,...a,waffe:'bow'},{mann:LE.normal,stufe:5,saat:saat+40,x:b.x,z:b.z,blick:b.blick+Math.PI}],{saat,wand,hirn:false}),A=q.leute[0];A.traegt={waffe:'bow'};for(const l of q.leute)l.KA.steh=1;/* BF38a: nur diese Bewegung allein: Der Pfeil liegt schon auf, und nach dem Schuss holt er keinen neuen */B.fern.stand(A.KA).auf=true;A.KA.holtNicht=true;q.schlag=()=>A.KA.tat;let i=-EIN,da=0;const s0=q.schritt;q.schritt=()=>{if(!da&&i/60>=LOS-B.fern.ZAHL.bow.hit/1000){da=1;A.KA.greife('schuss-bogen',{ziel:'brust',genau:1})}i++;s0()};return q}}};
W.KD_BOGEN38B.pruef=PRUEF;
if(node)module.exports=W.KD_BOGEN38B;else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
