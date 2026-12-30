// WAS DIE DATEI TUT: BF38c (BEWEGUNG3D_FAHRPLAN.md): Bogen lösen und nachschauen in 3D, Vorabfassung vor dem Muster BF4. Beginnt im Augenblick des Lösens genau in der Haltung, die BF38b (ziehen, halten) hinterlässt: Die Zughand schnellt am Ohr vorbei nach hinten, der Bogenarm bleibt stehen, die Sehne schwingt nach, er schaut dem Pfeil hinterher und senkt erst dann den Bogen in die Bereitschaft.
// Alle Zahlen, die das Aussehen bestimmen, stehen im Block SCHRAUBEN. Darunter wird nur gerechnet. Lösen, Flug und Treffer bleiben in anschluss-fern.js, Ziehen und Bereitschaft in bf38b.js.
// Für die Nachbarn: BF38a (nächsten Pfeil greifen) darf ab SCHRAUBEN.schaut beginnen. API: KD_BOGEN38C = {SCHRAUBEN, GLEICH, werte, MANN}.
// Vorlage: dist/natur/bogen.js (FS28), in der Tiefe neu entworfen. Achsen und Haltung: oben in kern.js.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;const B8=node?require('./bf38b.js'):W.KD_BOGEN38B;
// ══════ SCHRAUBEN ══════ je Zeile [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Punkte (42,3 = ein Meter), Grad, Millisekunden ab dem Lösen
const SCHRAUBEN={
 // Zughand: vom Ohr nach hinten
 schnellt:     [150,140,130],   // so lange (ms) fliegt sie
 zurueck:      [8,10,11.5],     // so weit nach hinten, vom Ziel weg
 zurSeite:     [5,2,.6],        // so weit nach außen: Der Tölpel reißt sie vom Gesicht weg, der Könner streift am Hals entlang
 runter:       [6,8,9],         // … und sinkt danach so weit, bis sie locker neben der Schulter hängt
 sinktIn:      [300,380,460],   // so lange (ms) sinkt sie
 // Bogenarm und Bogen
 armSinkt:     [2.2,.8,0],      // so weit sinkt die Bogenhand (Punkte): Der Könner hält sie, als wäre der Pfeil noch da
 stoesst:      [1.6,1.3,1],     // so weit springt sie nach vorn, wenn der Zug weg ist
 kippt:        [13,8,5],        // so weit kippt der Bogen oben nach vorn (Grad), die Hand hält ihn nur locker
 // Körper
 brustAuf:     [-1,-4,-6],      // die Brust öffnet sich weiter, weil der Rücken noch zieht (Grad)
 lehntVor:     [6,1.5,0],       // Oberkörper folgt dem Pfeil (Grad)
 kopfHebt:     [7,5,4],         // Kopf hebt sich von der Sehne (Grad)
 kopfVorbei:   [9,3,0],         // … und neigt sich, um am Bogen vorbeizuschauen (Grad)
 kopfSpaet:    [60,90,120],     // so viel später (ms) als die Hand
 tiefer:       [1.4,.7,.4],     // er atmet aus und sinkt etwas in die Knie
 // Nachschauen und Senken
 schaut:       [430,600,760],   // so lange (ms) bleibt er stehen und schaut nach
 senkt:        [820,800,800]    // so lange (ms) senkt er danach Bogen und Hand
};
// Für alle Stufen gleich
const GLEICH={
 sehne:{weit:.2,takt:13,ab:.1},// Sehne schwingt nach: Anteil des vollen Zugs, Schwünge je Sekunde, Sekunden bis auf ein Drittel
 stossAb:.07,                   // so schnell (s) ist der Sprung der Bogenhand vorbei
 kipptIn:200,                   // in so vielen ms kippt der Bogen
 koerperIn:320,                 // in so vielen ms geben Brust, Kopf und Knie nach
 ellbogen:[-.5,2.2,-.5],        // dahin zeigt der Ellbogen der Zughand danach, in den Achsen der Brust
 ellbogenIn:260,
 ansatz:1.5,                    // über 1: Die Hand kommt weicher ins Schnellen, sonst schlägt der Unterarm erst einmal aus
 handBis:1.25,                  // so viel später (Anteil) als der Bogen ist die Zughand unten
 kopfZurueck:.55,               // so früh im Senken (Anteil) schaut der Kopf wieder wie in der Bereitschaft
 weg:[-18,5,3],                 // über diesen Punkt kommt die Zughand neben dem Körper nach vorn, unter dem Gesicht (von der Brust aus)
 wegEllbogen:[-.8,1,-.5],       // dabei zeigt der Ellbogen nach unten außen, nicht über die Schulter
 handSpaet:.12,                 // so viel später (Anteil) als der Bogen geht die Zughand los
 arm:[{g:.8,d:.03,hoechst:.55},{g:.7,d:.02,hoechst:.55}],// Führung von Zugarm und Bogenarm wie in bf38b.js
 gehtLos:25,                    // muss er weg (schneller als so viele Punkte je Sekunde), schaut er nicht länger nach und senkt gleich
 weich:.05,                     // Übergang vom Halten (Sekunden), kurz: Es geht dort weiter, wo er steht
 ruhe:[-.3,4.5,20],             // hier liegt die Zughand in der Bereitschaft wirklich (von der Brust aus), wird vor jedem Schuss neu gemessen
 klingtAus:.9                  // so lange (s) gibt er den Arm nach dem Senken weich an die Bereitschaft ab
};
// ══════ Ende der SCHRAUBEN ══════
const P=node?require('../../physik.js'):W.KD3PHYSIK,{T,G,lies,qd,qk,qm,qa,qr,qv,qR}=P,RAD=Math.PI/180,RANG=22;
const cl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*x*(10+x*(6*x-15))},ausl=x=>1-(1-cl(x,0,1))**3,add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},drei=(a,b,u)=>a.map((v,i)=>zw(v,b[i],u));
const FERTIG={},werte=s=>FERTIG[s]||(FERTIG[s]=Object.fromEntries(Object.entries(SCHRAUBEN).map(([n,L])=>[n,s<=5?zw(L[0],L[1],(s-1)/4):zw(L[1],L[2],(s-5)/5)])));
// ── Geführter Arm ── wie in bf38b.js (dort nicht herausgegeben)
const kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v},ARM=14;
const gelenke=(p,pol)=>{const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(add(pol,e,-dot(pol,e))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(add(z,E,-dot(z,E)));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>({p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])});
const fuehre=(z,S,s,o,e)=>{const n=s?'L':'R',fu=GLEICH.arm[s],M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const Wi=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(Wi(T['oberarm'+n]),Wi(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(Wi(T['unterarm'+n]),Wi(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fu.g),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fu.g+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst),v=ort(qm(qv(zq),qi),cl(bi+zb,.06,2.5)),
  f=1-Math.exp(-(z.tat?60:30)*z.dt),Z=M.Z,p=add(Z.hand[s],sub(v.p,Z.hand[s]),1/f),pol=add(Z.pol[s],sub(v.pol,Z.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=drei(o['hand'+n],h,e);o['pol'+n]=drei(o['pol'+n],pol,e)};
// ══════ Bewegung ══════ MANN: je Mann {nr, ab Zeitpunkt des Lösens, war Haltung in diesem Augenblick, E Schussrichtung}
const MANN=new WeakMap(),RUHE=new WeakMap(),istVon=(z,p)=>qd(qk(qa(0,1,0,z.M.blick)),sub(p,lies.bezug(z.M.K,T.brust))),dauer=(S,m)=>(m.schaut??S.schaut)+S.senkt+GLEICH.klingtAus*1000;
const gilt=z=>{const{KA,tat:t}=z;if(KA.waffe!=='bow'||!z.M.K.waffe.greift)return false;const m=MANN.get(KA);
 if(!t&&!m&&z.KA.zugId==='bogen-bereit|bereit'){const h=istVon(z,lies.punkt(z.M.K,T.unterarmR,[0,14,0]));let u=RUHE.get(KA);RUHE.set(KA,u?drei(u,h,.05):h)}
 if(t){if(t.art!=='schlag'||t.schlag!=='schuss-bogen'||!t.los3){MANN.delete(KA);return false}if(!m||m.nr!==t.nr){const q=B8.MANN.get(KA);if(!q||q.nr!==t.nr||!q.war)return false;MANN.set(KA,{nr:t.nr,ab:z.M.zeit,war:q.war,E:t.E,q});q.war=null/* den Rückweg macht jetzt diese Bewegung, nicht mehr bogen-bereit */}return'los'+t.nr}
 return m&&(z.M.zeit-m.ab)*1000<dauer(werte(z.M.stufe),m)?'los'+m.nr:false};
const steht=(S,m,n)=>{/* Haltung n Millisekunden nach dem Lösen, solange er nachschaut */const w=m.war,E=m.E,h=ausl(cl(n/S.schnellt,0,1)**GLEICH.ansatz),k=sanft(n/GLEICH.koerperIn),ko=sanft((n-S.kopfSpaet)/GLEICH.koerperIn),s=n/1000,quer=norm([E[2],0,-E[0]]);
 const a=S.kippt*RAD*sanft(n/GLEICH.kipptIn);
 return{...w,tief:w.tief+S.tiefer*k,brust:add(w.brust,[S.brustAuf*RAD*k,S.lehntVor*RAD*k,0]),kopf:add(w.kopf,[-S.brustAuf*RAD*k,-(S.lehntVor*k+S.kopfHebt*ko)*RAD,S.kopfVorbei*RAD*ko]),
  handR:add(add(add(w.handR,E,-S.zurueck*h),quer,-S.zurSeite*h),[0,1,0],S.runter*sanft((n-S.schnellt*.4)/S.sinktIn)),polR:norm(drei(w.polR,GLEICH.ellbogen,sanft(n/GLEICH.ellbogenIn))),
  handL:add(add(w.handL,E,S.stoesst*Math.exp(-s/GLEICH.stossAb)*Math.min(1,n/16)),[0,1,0],S.armSinkt*k),klinge:qm(qa(...quer,-a),w.klinge)}};
B.zug('bogen-loesen',{rang:RANG,weich:GLEICH.weich,zielt:false,gilt,haltung:(z,g)=>{const m=MANN.get(z.KA),S=werte(z.M.stufe),n=(z.M.zeit-m.ab)*1000,F=B.fern.stand(z.KA),D=GLEICH.sehne,s=n/1000;
 if(z.tat){F.liegt=false;F.spann=Math.max(0,D.weit*Math.exp(-s/D.ab)*Math.cos(s*D.takt*2*Math.PI))}
 if(!z.tat&&m.schaut==null&&n<S.schaut&&z.F&&z.F.lauf>GLEICH.gehtLos)m.schaut=n;const ab=m.schaut??S.schaut,o=steht(S,m,n);let R=o;const x=(n-ab)/S.senkt;
 if(x>0){const b=B.zuege.get('bogen-bereit').haltung(z,g),u=sanft(x),v=sanft((x-GLEICH.handSpaet)/(GLEICH.handBis-GLEICH.handSpaet));R=B.mische({...b,...o},b,u);R.kopf=drei(o.kopf,b.kopf,sanft(x/GLEICH.kopfZurueck));
  const c1=sanft((n-ab-S.senkt)/(GLEICH.klingtAus*1000)),r=drei(RUHE.get(z.KA)||GLEICH.ruhe,b.handR,c1);R.handR=o.handR.map((h,c)=>h*(1-v)**2+2*v*(1-v)*GLEICH.weg[c]+r[c]*v*v);R.polR=norm(o.polR.map((h,c)=>h*(1-v)**2+2*v*(1-v)*GLEICH.wegEllbogen[c]*2+b.polR[c]*v*v))}
 R={...R};const e=sanft((dauer(S,m)-n)/(GLEICH.klingtAus*1000)),q=m.q;R.handR=add(R.handR,q.fein,e*(1-sanft(x)));R.handL=add(R.handL,q.feinL,e*(1-sanft(x)));m.soll=[R.handR.slice(),R.handL.slice()];fuehre(z,q,0,R,e);fuehre(z,q,1,R,e);return R}});
W.KD_BOGEN38C={SCHRAUBEN,GLEICH,werte,MANN};(B.bogen||(B.bogen={})).c=W.KD_BOGEN38C;
// ══════ Prüfstand ══════ derselbe Schuss wie in bf38b.js, aber früher gelöst, damit das ganze Senken im Bild ist
const LOS=1.6,EIN=40,PRUEF={'bogen-loesen':{schritt:'BF38c',titel:'Bogen: lösen und nachschauen',art:'schuss',dauer:3.8,zwei:{d:300,waffe:'bow',tut:[{was:'schuss',los:LOS}]},drei:(Q,o)=>{const LE=node?require('../../leute.json'):W.BFLEUTE,D=node?require('../../kampf.js').Duell:W.KD4DUELL,wand=(node?require('../../arena/welt.js'):W.ARENA).kontakt,d=o.d||150,a=Q.ort(o,-d/2),b=Q.ort(o,d/2),saat=o.saat||3,q=D([{mann:LE[o.statur||'normal'],stufe:o.stufe,saat,...a,waffe:'bow'},{mann:LE.normal,stufe:5,saat:saat+40,x:b.x,z:b.z,blick:b.blick+Math.PI}],{saat,wand,hirn:false}),A=q.leute[0];A.traegt={waffe:'bow'};for(const l of q.leute)l.KA.steh=1;/* BF38a: nur diese Bewegung allein: Der Pfeil liegt schon auf, und nach dem Schuss holt er keinen neuen */B.fern.stand(A.KA).auf=true;A.KA.holtNicht=true;q.schlag=()=>A.KA.tat;let i=-EIN,da=0;const s0=q.schritt;q.schritt=()=>{if(!da&&i/60>=LOS-B.fern.ZAHL.bow.hit/1000){da=1;A.KA.greife('schuss-bogen',{ziel:'brust',genau:1})}i++;s0()};return q}}};
W.KD_BOGEN38C.pruef=PRUEF;
if(node)module.exports=W.KD_BOGEN38C;else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
