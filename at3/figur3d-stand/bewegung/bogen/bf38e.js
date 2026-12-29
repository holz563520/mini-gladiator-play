// WAS DIE DATEI TUT: BF38e (BEWEGUNG3D_FAHRPLAN.md): Armbrust zielen und schießen in 3D, Vorabfassung vor dem Muster BF4. Er hebt den Kolben an die Schulter, legt die Wange an den Schaft, schaut über den Bolzen zum Ziel, die linke Hand stützt vorn unter dem Schaft. Der Rückstoß läuft durch Schulter und Oberkörper, danach senkt er sie wieder in die Haltung, aus der er kam.
// Alle Zahlen, die das Aussehen bestimmen, stehen im Block SCHRAUBEN. Darunter wird nur gerechnet.
// Auslösen: KA.greife('schuss-armbrust',{ziel}). Lösen, Flug und Treffer gehören bewegung/anschluss-fern.js, hier wird nur die grobe Haltung (Rang 19) ersetzt. Vorlage: dist/natur/bogen.js (FS28), in der Tiefe neu entworfen.
// Der Kolben hängt an der wirklichen Schulter, die linke Hand am wirklichen Schaft: Bewegt sich die Brust, gehen Waffe und Hände von selbst mit.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;
// ══════ SCHRAUBEN ══════ je Zeile [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Punkte (42,3 = ein Meter), Grad, Millisekunden. Der Schuss löst sich bei 700 ms
const SCHRAUBEN={
 // Anlegen
 hebtAb:       [40,40,50], // ms: ab hier hebt er die Waffe. Knie, Becken und Schultern beginnen schon bei 0
 hebtBis:      [520,450,410], // ms: ab hier sitzt der Kolben an der Schulter
 wangeAb:      [60,60,0], // ms: ab hier senkt er den Kopf auf den Schaft
 wangeBis:     [600,520,470], // ms: ab hier liegt die Wange an
 // Stand
 tief:         [2.2,3,4.5], // Knie
 gewichtVor:   [-1.5,1,2], // Becken nach vorn (Punkte). Der Tölpel lehnt sich vor dem Knall schon zurück
 huefte:       [-12,-14,-16], // Becken dreht zur Waffenseite (Grad)
 schulter:     [-24,-28,-30], // … und die Brust noch dazu, so kommt die linke Schulter nach vorn
 lehnt:        [-5,5,5], // Brust zum Ziel geneigt (Grad)
 // Kopf
 wangeKippt:   [14,26,28], // Kopf neigt sich zum Schaft (Grad)
 wangeSenkt:   [2,6,5], // … und nach vorn
 // Rückstoß
 stossBrust:   [13,9,6], // Schulter wird nach hinten gedreht (Grad)
 stossLehnt:   [16,13,8], // Oberkörper geht nach hinten (Grad)
 stossBecken:  [2.2,1.2,.7], // Becken gibt nach (Punkte)
 stossHoch:    [27,15,7], // Spitze der Waffe steigt (Grad)
 stossDrueckt: [2,1.2,.3], // Kolben drückt in die Schulter (Punkte)
 stossBleibt:  [.7,.75,.8], // so viel davon bleibt, bis er die Waffe senkt: Er schaukelt nicht zurück nach vorn
 stossAn:      [90,90,110], // ms bis zum Höhepunkt
 stossAb:      [420,300,240], // ms, bis er ihn aufgefangen hat
 // Nachschauen und senken
 schautNach:   [230,230,250], // ms nach dem Schuss bleibt er im Anschlag
 // Zittern: nur der Anfänger, nur beim Halten
 zittert:      [1.3,0,0]        // Grad
};
// Für alle Stufen gleich
const GLEICH={
 mulde:[4,-3.2,.3],        // Stelle für den Kolben an der Brust: so weit innen neben dem Schultergelenk, so hoch, so weit vor der Haut
 schulterEher:40,            // ms ist die Hüfte den Schultern voraus
 lehntEher:150,              // ms, die er sich eher vorlehnt als dreht
 koerperBis:430,             // ms: ab hier steht der Körper
 stuetze:[.4,9,-3.2],        // linke Hand am Schaft: seitlich, vor dem Abzug, unter dem Schaft
 polR:[-1,.2,-.35],polL:[.55,1,.1],polBereit:[1,0,.2], // Ellbogen: rechts halb abgespreizt, links unter dem Schaft
 haelt:{weich:2e-6,hand:12000,schulter:26000,sek:.3,schluckt:70}, // so fest greift die linke Hand den Schaft, so fest sitzt der Kolben an der Schulter (höchste Kraft, wie griff in werte.js: 43000 = sein Gewicht), sek = in so vielen Sekunden packt er zu, schluckt = so schnell beruhigt sich die Waffe (je Sekunde). Beides sind Kräfte zwischen seinen eigenen Teilen, sie schieben ihn nicht an
 beckenTraege:1.8,           // so viel langsamer als die Schulter gibt das Becken dem Stoß nach
 vorBauch:[1.6,.4],          // breite Männer halten die Waffe in der Bereitschaft weiter zur Mitte (je Punkt breitere Schulter) und weiter vor dem Leib (je Punkt dickerer Rumpf)
 gewicht:.6,                 // Anteil auf dem vorderen Fuß im Anschlag
 blick:.95,                  // so weit dreht der Kopf gegen Becken und Brust zurück zum Ziel
 rang:21,weich:.12};
// ══════ Ende der SCHRAUBEN ══════
const RAD=Math.PI/180,cl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*x*(10+x*(-15+6*x))},P=()=>node?require('../../physik.js'):W.KD3PHYSIK;
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),misch=(a,b,u)=>a.map((v,i)=>zw(v,b[i],u));
const wert=(n,s)=>{const L=SCHRAUBEN[n];return s<=5?zw(L[0],L[1],(s-1)/4):zw(L[1],L[2],(s-5)/5)};
const MANN=new WeakMap();
// Stoß: schnell hinein, weich heraus, ohne Nachwippen
const stoss=(ms,S)=>ms<=0?0:ms<S.stossAn?sanft(ms/S.stossAn):1-(1-S.stossBleibt)*sanft((ms-S.stossAn)/S.stossAb);
const gilt=z=>{const t=z.tat;if(!t||t.schlag!=='schuss-armbrust'||!z.M.K.waffe.greift){MANN.delete(z.KA);return false}let q=MANN.get(z.KA);if(!q||q.nr!==t.nr){const S={};for(const n in SCHRAUBEN)S[n]=wert(n,z.stufe);q={nr:t.nr,S};MANN.set(z.KA,q);t.los=true;/* Er schießt aus dem Stand: Sonst schickt kampf.js ihn in einen Ausfallschritt auf der Stelle, der rechte Fuß tritt sinnlos auf *//* Bewegungen mit niedrigerem Rang erfahren sonst nicht, dass sie unterbrochen sind (Lehre aus BF4d) */for(const d of B.zuege.values())if((d.rang||0)<GLEICH.rang)d.gilt(z)}return t.nr};
function haltung(z,g){const{qa,qd,qk,qm,qs,lies,T}=P(),F=B.fern,G=GLEICH,q=MANN.get(z.KA),S=q.S,t=z.tat,ms=t.ms,K=z.M.K,hit=t.hit,FR=qa(0,1,0,z.M.blick),inM=v=>qd(qk(FR),v),st=F.stand(z.KA);
 // Woher er kommt und wohin er zurückgeht: die Haltung, die ohne den Schuss gälte. Nie abgeschrieben
 const R=bereit(z,g);st.spann=t.los3?0:1;
 if(!t.los3)t.E=q.E=F.zielt(z);const E=q.E||t.E;
 const ab=1-sanft((ms-hit-S.schautNach)/(t.dauer-hit-S.schautNach)),koerper=v=>sanft((ms+v)/G.koerperBis)*ab,hebt=sanft((ms-S.hebtAb)/(S.hebtBis-S.hebtAb))*ab,wange=sanft((ms-S.wangeAb)/(S.wangeBis-S.wangeAb))*(1-sanft((ms-hit-S.schautNach+60)/(t.dauer-hit-S.schautNach-60))),k=stoss(ms-hit,S),kb=stoss((ms-hit)/G.beckenTraege,S);
 const hu=S.huefte,sch=S.schulter-S.stossBrust*k,vo=S.lehnt-S.stossLehnt*k,gi=(hu+sch)*RAD;
 // Er lehnt sich zum Ziel, nicht dorthin, wohin die Schultern zeigen: Die Vorlage teilt sich in Neigen und Kippen (BF16)
 const V={tief:S.tief,gewicht:G.gewicht,huefte:[0,S.gewichtVor-S.stossBecken*kb],becken:[hu*RAD,.03,0],brust:[sch*RAD,vo*RAD*Math.cos(gi),-vo*RAD*Math.sin(gi)]};
 V.kopf=[-gi*G.blick,-vo*RAD*.6+S.wangeSenkt*RAD,-S.wangeKippt*RAD];
 const o={},x1=koerper(G.schulterEher),x2=koerper(0);for(const f of['tief','gewicht'])o[f]=zw(R[f],V[f],x1);for(const f of['huefte','becken'])o[f]=misch(R[f],V[f],x1);o.brust=misch(R.brust,V.brust,x2);const x3=koerper(G.lehntEher);for(const c of[1,2])o.brust[c]=zw(R.brust[c],V.brust[c],x3);
 // Kopf: erst bleibt der Blick beim Gegner, während die Schultern drehen, dann senkt sich die Wange auf den Schaft
 const frei=[-(o.becken[0]+o.brust[0])*G.blick,R.kopf[1],R.kopf[2]];o.kopf=misch(frei,[frei[0],V.kopf[1],V.kopf[2]],wange);
 // Waffe: Richtung zum Ziel, der Stoß hebt die Spitze, der Anfänger zittert beim Halten
 const zi=S.zittert*hebt*(t.los3?0:1),s=z.M.zeit,zp=zi*(Math.sin(s*47)*.6+Math.sin(s*31+1)*.6)*RAD,zg=zi*(Math.sin(s*39+2)*.7+Math.sin(s*53)*.4)*RAD,kl=qm(qa(0,1,0,zg),F.armbrustLage(E));
 const Ek=qd(qm(qa(1,0,0,S.stossHoch*k*RAD+zp),kl),[0,1,0]),zielKl=F.armbrustLage(Ek);o.klinge=qs(R.klinge,zielKl,hebt);
 // Kolben an die Schulter: Stelle an der wirklichen Brust, von dort die Länge des Kolbens nach vorn
 const qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),ko=z.KA.klinge.fern.kolben,ru=K.mann.rumpf||{t:6.5},mu=inM(qd(qb,[-(K.sw-G.mulde[0]),G.mulde[1],ru.t*.72+G.mulde[2]]));
 const hR=add(sub(mu,qd(zielKl,ko)),Ek,-S.stossDrueckt*k);o.handR=misch(R.handR,hR,hebt);
 // Linke Hand unter dem Schaft
 o.handL=misch(R.handL,add(o.handR,qd(o.klinge,G.stuetze)),sanft(hebt*2));
 o.polR=misch(R.polR,G.polR,hebt);o.polL=misch(R.polL,G.polL,hebt);return o}
// Bereitschaft: die grobe Haltung aus anschluss-fern.js, nur die linke Hand liegt dort, wo sie den Schaft wirklich hält. Sonst zerren Arm und Griff gegeneinander und die Hand bebt
const bereit=(z,g)=>{const{qd}=P(),ru=z.M.K.mann.rumpf||{t:6.5},h={...g,...B.zuege.get('fern-wache').haltung({...z,tat:null},g)};h.handR=add(h.handR,[Math.max(0,z.M.K.sw-10.3)*GLEICH.vorBauch[0],0,Math.max(0,ru.t-6.7)*GLEICH.vorBauch[1]]);h.handL=add(h.handR,qd(h.klinge,GLEICH.stuetze));h.polL=GLEICH.polBereit;return h};
B.zug('armbrust-bereit',{rang:20,weich:.2,zielt:false,gilt:z=>z.KA.waffe==='crossbow'&&!z.tat&&z.M.K.waffe.greift&&!z.KA.netz&&'b',haltung:bereit});
B.zug('armbrust-schuss',{rang:GLEICH.rang,weich:GLEICH.weich,zielt:false,gilt,haltung});
// ══════ Beide Hände und die Schulter tragen ══════ (K.griff in physik.js, KD4b) Allein am rechten Arm sinkt und pendelt die schwere Waffe bis 20 Punkte. Das gilt auch in der Bereitschaft davor und danach, sonst fiele sie ihm im Übergang herunter. Beim Spannen (BF38d) nicht
const TRAEGT=new WeakMap();
(B.dazu||(B.dazu=[])).push(D=>({vor(){const{T,MITTE,qa,qd,qk,qm,qr,lies}=P(),G=GLEICH,A=G.haelt;for(const l of D.leute){const KA=l.KA,K=l.M.K;if(KA.waffe!=='crossbow')continue;const t=KA.tat,h=KA.haltung,an=l.M.modus==='steht'&&K.waffe.greift&&h&&!KA.netz&&(!t||t.schlag==='schuss-armbrust')&&KA.I.arm[0]>.3;
 let e=TRAEGT.get(KA);if(!an){if(e)TRAEGT.delete(KA);continue}if(!e)TRAEGT.set(KA,e={an:0});e.an=Math.min(1,e.an+1/60/A.sek);const f=sanft(e.an)*Math.min(1,KA.I.arm[0]),weich=A.weich/(f*f+1e-3);
 /* so schnell soll sich die Waffe gerade drehen (Welt, Bogenmaß je Sekunde) */const FR=qa(0,1,0,l.M.blick),kq=qm(FR,h.klinge);e.w=e.q?qr(qm(kq,qk(e.q))).map(v=>v*60):[0,0,0];e.q=kq;e.f=f;
 K.griff[0]={teil:T.brust,p:sub(qd(qk(lies.q(K,T.brust)),qd(qa(0,1,0,l.M.blick),h.handR)),MITTE[T.brust]),weich,hoechst:A.schulter*f};
 if(KA.I.arm[1]>.3)K.griff[1]={teil:13,p:[G.stuetze[0],G.stuetze[1]-KA.klinge.sp,G.stuetze[2]],weich,hoechst:A.hand*f}}},
 // Zwei Hände und die Schulter schlucken das Nachschwingen: Die Waffe dreht sich so schnell, wie er will, der Rest geht als Drehschwung in die Brust. Ohne das wippt sie zwölfmal je Sekunde weiter, die linke Hand mit
 klein(h){const{T}=P(),d=1-Math.exp(-GLEICH.haelt.schluckt*h);for(const l of D.leute){const e=TRAEGT.get(l.KA);if(!e||!e.w)continue;const K=l.M.K,I=K.I[13],J=K.I[T.brust],v=(I[0]+I[2])/2/((J[0]+J[1]+J[2])/3);for(let c=0;c<3;c++){const x=(K.O[39+c]-e.w[c])*d*e.f;K.O[39+c]-=x;K.O[3*T.brust+c]+=x*v}}},nach(){}}));
// ══════ Prüfstand ══════ allein mit der richtigen Waffe aus BF2-3e, der Schuss fällt wie in 2D bei rund 1,4 Sekunden
const AB=.7,PRUEF={'armbrust-schuss':{schritt:'BF38e',titel:'Armbrust: zielen und schießen',art:'schuss',dauer:3.2,drei:(Q,o)=>{const D=node?require('../../kampf.js').Duell:W.KD4DUELL,wand=(node?require('../../arena/welt.js'):W.ARENA).kontakt,d=o.weit||150,a=Q.ort(o,-40),b=Q.ort(o,d-40),mann=s=>Q.mann({...o,statur:s}).leute[0].M.mann,q=D([{mann:mann(o.statur||'normal'),stufe:o.stufe,saat:o.saat||3,...a,waffe:'crossbow'},{mann:mann('normal'),stufe:5,saat:(o.saat||3)+40,x:b.x,z:b.z,blick:b.blick+Math.PI}],{saat:o.saat||3,wand,hirn:false}),A=q.leute[0],s0=q.schritt;A.traegt={waffe:'crossbow'};for(const l of q.leute)l.KA.steh=1;q.schlag=()=>A.KA.tat;let i=-40,da=0;q.schritt=()=>{if(!da&&i/60>=AB){da=1;A.KA.greife('schuss-armbrust',{ziel:'brust',genau:o.stufe>7})}i++;s0()};return q}}};
if(node)module.exports={SCHRAUBEN,GLEICH,pruef:PRUEF};else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
