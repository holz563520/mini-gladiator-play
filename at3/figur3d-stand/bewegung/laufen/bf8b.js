// WAS DIE DATEI TUT: BF8b (BEWEGUNG3D_FAHRPLAN.md): der gleichmäßige Lauf geradeaus mit dem Gladius. Der Fuß setzt fast unter dem Körper auf, das Knie federt, Becken und Schultern drehen gegeneinander, der freie Arm schwingt, der Waffenarm trägt die Klinge ruhig mit. Vorlage: dist/at3/kampflauf.js und kampflauf/waffen.js (Phase RN), gleiches Tempo. Vorabfassung vor BF4.
// Aufruf: KA.laufe={ziel:[x,z] weit voraus, tempo? Punkte je Sekunde}, null = auslaufen. Von selbst passiert nichts, im normalen Kampf ruft das niemand (das macht erst BF8). Schlag, Block, Treffer und Sturz unterbrechen ihn jederzeit.
// Die Füße, die Flugphase und die Höhe führt der Kern (F.rennt, BF2-13). Hier stehen die Haltung und die Zahlen dafür. Die Arme stehen als Winkel da und hängen an der Brust (BF8b-3, Regel N12), nicht als Ort der Hand: Ein Ort dicht vor der Schulter drückt den Ellbogen nach außen. Anfang und Ende kommen aus der Haltung g, die der Kern übergibt. Anlaufen, Kurve und Abbremsen sind eigene Schritte (BF8a, BF8d, BF8e).
// Takt: phase 0 = der rechte Fuß setzt auf, .5 = der linke. c = 1, wenn das rechte Bein vorn ist: dann ist die rechte Hüfte vorn, die rechte Schulter und der Waffenarm hinten, der freie linke Arm vorn.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG,P=node?require('../../physik.js'):W.KD3PHYSIK,{qm,qa,qd,qk,qr,qv,qR,cl,lies,T,G,RAD}=P;W.KD_BEWEGUNG=B;
// ══════ SCHRAUBEN ══════ Dreier gelten für [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Winkel im Bogenmaß, Maße in Figurenpunkten. Achsen: links, unten, vorn. Alles Vorschläge
const SCHRAUBEN={
 tempo:107,                      // Punkte je Sekunde, wenn der Aufruf keines nennt: der 2D-Lauf (122) im Maßstab von 3D
 gleicht:1.055,                  // beim Aufsetzen und im Flug verliert er ein paar Prozent Tempo, so viel mehr will er. Dann stimmt das wirkliche Tempo
 // Beine, gehen als F.rennt an den Kern
 fliegt:[.874,.885,.821],        // so lange ist er in der Luft (Teil der Flugzeit aus 2D)
 vorn:[.45,.45,.45],             // so weit vor dem Becken setzt der Fuß auf (Anteil des Bodenwegs): kleiner = mehr unter dem Körper
 federt:[.574,.65,.5],           // so tief sackt er beim Aufsetzen ins Knie
 frueh:[.479,.44,.453],          // wann er am tiefsten ist (Anteil der Standzeit)
 steigt:[.425,.398,.47],         // Anteil der Flugzeit nach oben: mehr = er hüpft
 tiefer:[-.3,-.3,.015],          // Becken insgesamt tiefer
 ferse:[11.184,11.886,12.053],   // so hoch schwingt die Ferse hinten
 reicht:[12.503,14.199,15],      // so weit greift das Bein
 breit:[4.677,4.97,5],           // Füße neben der Mittellinie: der Tölpel läuft breitbeinig
 rollt:[1.425,1.395,1.661],      // so weit rollt er über den Ballen ab
 fussHaelt:[60,30],              // so viel fester bremsen Knöchel und Knie, sonst flattert der Fuß am losen Knöchel
 // Rumpf
 vorlage:{becken:[.09,.18,.22],brust:[.05,.38,.4]}, // so weit lehnt er sich vor, die Brust zählt gegen das Becken
 huefte:[.15,.143,.147],         // so weit dreht das Becken mit dem vorderen Bein
 schulter:[.34,.354,.252],       // so weit drehen die Schultern gegen das Becken
 wiegt:[.111,.03,.002],          // so weit kippt der Oberkörper bei jedem Schritt über das Standbein
 huefteSinkt:[.05,.034,.027],    // so weit sinkt die Hüfte auf der freien Seite
 nickt:[.09,.09,.069],           // so weit nickt der Oberkörper beim Aufkommen nach vorn (Gewicht)
 nicktSpaet:.09,                 // … so viel später als der Fuß (Anteil eines Doppelschritts)
 kopfRuhig:[.45,.88,.95],        // so viel der Drehung und Vorlage gleicht der Kopf aus
 // Arme (BF8b-3, Regel N12): Der Arm schwingt aus der Schulter vor und zurück am Rumpf vorbei. Je [Oberarm vor dem Lot (minus = Ellbogen hinten), Ellbogen gebeugt, Oberarm seitlich vom Rumpf weg, Faust nach innen], alles in Grad, ganz vorn und ganz hinten
 frei:{vorn:[[16.3,82.8,19.8,26.6],[24.4,104.3,10.9,36.9],[20.9,110,13.6,30.9]],hinten:[[-35.2,87.9,23.7,5],[-46.2,89.2,11.2,3],[-62.5,83.3,10.8,8.6]]},
 waffe:{vorn:[[11.8,100,21.5,14.2],[9.6,98,11.1,11.7],[13,111,8.3,11.1]],hinten:[[-18.4,93.4,23.2,9.6],[-19.4,105.2,16.2,4.8],[-21.9,95.8,11.7,11.7]]}, // dasselbe kleiner, die Klinge bleibt ruhig und weg vom Körper
 rudert:{frei:[42,0,0],waffe:[12,0,0],oft:.3}, // der Tölpel reißt den Arm ab und zu so viel Grad zur Seite, in so vielen von allen Doppelschritten
 bauch:{ab:8,innen:32,tief:[6.5,11]}, // ein dicker Bauch drückt den Unterarm samt Ellbogen nach außen. Darum schwingt der Dicke um so viel Grad gerader daran vorbei (tief = halbe Tiefe des Bauchs: ab hier, ganz)
 anders:{weite:[.22,.13,.08],beuge:[9,5,3],eigen:[.12,.1,.08]}, // N13: so verschieden sind Weite und Ellbogen von Schritt zu Schritt und (eigen) von Mann zu Mann
 klingeHoch:[.34,.2,.16],        // so viel steiler als in der Wache steht die Klinge
 klingeWippt:[.12,.05,.03],      // so weit wippt sie im Takt
 last:{waffe:[-1.8,4.7,0.4],frei:[2.6,5.7,4.5]}, // so viel Grad geben die Ellbogen beim Aufkommen nach
 lastSpaet:{waffe:[0.21,0.142,0.144],frei:[0.326,0.247,0.269]}, // … so viel später als der Fuß (Anteil eines Doppelschritts)
 spaet:{waffe:[0.013,0.012,-0.039],frei:[0.066,-0.036,-0.006]}, // so viel hinkt der Arm den Beinen nach
 // Übergang und Führung
 weich:.3,                       // Sekunden zum Überblenden am Anfang und Ende
 folgt:7,                        // so schnell wächst die Laufhaltung mit dem Tempo (je s)
 arm:[{g:.2,d:.012,hoechst:.55},{g:.2,d:.012,hoechst:.55}], // Waffenarm, freier Arm: g zieht zurück auf die Bahn, d bremst das Pendeln, mehr als hoechst (Bogenmaß) bringt keine Kraft mehr
 fuehrt:.2};                     // Sekunden, bis die Führung der Arme ganz greift
const MITTE=4/9,zw=(a,b,u)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*u):a+(b-a)*u,st=(L,u)=>u<MITTE?zw(L[0],L[1],u/MITTE):zw(L[1],L[2],(u-MITTE)/(1-MITTE)),sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},P2=Math.PI*2;
// ══════ Geführter Arm ══════ aus muster-kreis.js (BF4c-2, BF4d)
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=Math.hypot(...v);return l>m?v.map(x=>x*m/l):v};
const ARM=14,gelenke=(p,pol)=>{const d=cl(Math.hypot(...p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 // Winkel in Grad (s. SCHRAUBEN.frei) → Hand von der Schulter aus und Richtung des Ellbogens, beides in den Achsen der Brust. lehnt = so weit ist die Brust vorgeneigt
 arm=(s,[vor,beuge,ab,innen],lehnt)=>{const x=s?1:-1,o=vor*RAD+lehnt,u=o+beuge*RAD,a=ab*RAD,i=innen*RAD,E=[x*Math.sin(a),Math.cos(a)*Math.cos(o),Math.cos(a)*Math.sin(o)],f=[-x*Math.sin(i),Math.cos(i)*Math.cos(u),Math.cos(i)*Math.sin(u)];return{p:add(E,f).map(v=>v*ARM),pol:norm(sub(E,f))}},
 ort=(q,b)=>({p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])});
function fuehre(z,S,s,o,e){const n=s?'L':'R',fu=SCHRAUBEN.arm[s],M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const O=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(O(T['oberarm'+n]),O(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(O(T['unterarm'+n]),O(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fu.g),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fu.g+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst),v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4));
 const f=1-Math.exp(-30*z.dt),H=M.Z,p=add(H.hand[s],sub(v.p,H.hand[s]),1/f),pol=add(H.pol[s],sub(v.pol,H.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=zw(o['hand'+n],h,e);o['pol'+n]=zw(o['pol'+n],pol,e)}
// ══════ Haltung ══════
// Weicher Stoß beim Aufkommen, zweimal je Doppelschritt: 1 am tiefsten, Mitte 0
const stoss=(ph,spaet)=>Math.cos(2*P2*(ph-spaet));
// N13: ruhiger Zufall über die Doppelschritte, aus dem Startwert des Kampfs. n = Nummer der Reihe, t = Doppelschritte seit Beginn, −1 bis 1
const wuerfel=(S,n,i)=>{let t=Math.imul((S.saat^Math.imul(i+1,0x9E3779B1)^Math.imul(n+1,0x85EBCA6B))|0,0x6D2B79F5);t^=t>>>15;t=Math.imul(t,0x2C1B3C6D);t^=t>>>12;return((t^t>>>14)>>>0)/2147483648-1},welle=(S,n,t)=>{const i=Math.floor(t);return zw(wuerfel(S,n,i),wuerfel(S,n,i+1),sanft(t-i))};
// Winkel eines Arms: c 1 vorn, −1 hinten
function schwung(S,s,u,ph,dick){const Z=SCHRAUBEN,n=s?'frei':'waffe',A=Z[n],c=(s?1:-1)*Math.cos(P2*(ph-.03-st(Z.spaet[n],u))),N=Z.anders,t=S.runde+ph+(s?.5:0)/* gewechselt wird, wenn der Arm hinten ist */,v=st(A.vorn,u),h=st(A.hinten,u),w=c*(1+st(N.weite,u)*welle(S,s,t)+st(N.eigen,u)*wuerfel(S,2+s,-9)),W=v.map((x,i)=>(x+h[i])/2+(x-h[i])/2*w);
 W[1]+=st(N.beuge,u)*(.6*welle(S,4+s,t)+.4*wuerfel(S,6+s,-9))-st(Z.last[n],u)*stoss(ph,st(Z.lastSpaet[n],u));
 W[2]-=Z.bauch.ab*dick;W[3]-=Z.bauch.innen*dick*(1+c)/2;/* hinten ist kein Bauch im Weg, dort spreizt sonst der Unterarm ab */
 const r=st(Z.rudert[n],u),i=Math.floor(t);if(r>0&&(wuerfel(S,8+s,i)+1)/2<Z.rudert.oft){const e=Math.sin(Math.PI*(t-i))**2*(.8+.2*wuerfel(S,10+s,i));W[2]+=r*e;W[1]-=r*.5*e;W[3]*=1-e}return W}
function haltung(z,g){const Z=SCHRAUBEN,{KA,F,u,dt}=z,r=F.renntGerade;let S=KA.bf8b;if(!S||z.M.zeit-S.zeit>.05)S=KA.bf8b={k:0,ph:0,runde:0,saat:Math.floor(z.wurf()*2**31),e:0,armR:null,armL:null};S.zeit=z.M.zeit;haelt(z,true);if(r){if(r.phase<S.ph-.5)S.runde++;S.ph=r.phase}
 S.k+=((r?cl((r.tempo-15)/70,0,1):0)-S.k)*(1-Math.exp(-Z.folgt*dt));const k=S.k,ph=S.ph,c=Math.cos(P2*(ph-.03)),w=n=>st(Z[n],u);
 const no=w('nickt')*stoss(ph,Z.nicktSpaet),quer=Math.sin(P2*ph);/* 1 = mitten im Stand rechts … der Oberkörper kippt über dieses Bein */
 const bk=[c*w('huefte'),st(Z.vorlage.becken,u),quer*w('huefteSinkt')],br=[-c*w('schulter'),st(Z.vorlage.brust,u)+no,-quer*(w('wiegt')+w('huefteSinkt'))],ru=w('kopfRuhig'),ko=[-(bk[0]+br[0])*ru,-(bk[1]+br[1]-.04)*ru,-(bk[2]+br[2])*ru];
 const K=z.M.K,rf=K.mann.rumpf,dick=rf?cl((rf.bt-Z.bauch.tief[0])/(Z.bauch.tief[1]-Z.bauch.tief[0]),0,1):0,qb=lies.q(K,T.brust),mb=lies.bezug(K,T.brust),FR=qa(0,1,0,z.M.blick),lehnt=st(Z.vorlage.becken,u)+st(Z.vorlage.brust,u),A=[0,1].map(s=>{const a=arm(s,schwung(S,s,u,ph,dick),lehnt);return{hand:qd(qk(FR),sub(add(lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),qd(qb,a.p)),mb)),pol:a.pol}});
 const h={becken:zw(g.becken,bk,k),brust:zw(g.brust,br,k),kopf:zw(g.kopf,ko,k),handR:zw(g.handR,A[0].hand,k),handL:zw(g.handL,A[1].hand,k),polR:zw(g.polR,A[0].pol,k),polL:zw(g.polL,A[1].pol,k),klinge:qm(qa(1,0,0,k*(w('klingeHoch')+c*w('klingeWippt'))),g.klinge)};
 S.e=Math.min(1,S.e+dt/Z.fuehrt);const e=sanft(S.e);fuehre(z,S,0,h,e);fuehre(z,S,1,h,e);return h}
// Gelöst wird am Ende, bei jeder Unterbrechung und, wenn er fällt, über kanal.leer, das kampf.js dann in jedem Bild ruft (wie muster-kreis.js)
function haelt(z,an){const L=z.M.K.locker,n=z.KA.kanal,f=SCHRAUBEN.fussHaelt;if(an&&!n.bf8b){const leer=n.leer;n.bf8b=true;n.leer=()=>{if(z.KA.bf8b)haelt(z,false);leer()}}if(L)for(const s of['R','L']){L[G['knoechel'+s]]=an?f[0]:1;L[G['knie'+s]]=an?f[1]:1}if(!an)z.KA.bf8b=null}
const beine=u=>{const o={};for(const n of['vorn','federt','frueh','steigt','tiefer','ferse','reicht','breit','rollt'])o[n]=st(SCHRAUBEN[n],u);return o};
function weg(z,F){const q=z.KA.laufe;if(!q)return;F.ziel=q.ziel;const r=B.rennwerte(q.tempo||SCHRAUBEN.tempo);F.rennt={...r,weite:r.weite*SCHRAUBEN.gleicht,flug:r.flug*st(SCHRAUBEN.fliegt,z.u),...beine(z.u)}}
const gilt=z=>{const S=z.KA.bf8b;if(!z.tat&&(z.KA.laufe||z.F.renntGerade&&S&&z.M.zeit-S.zeit<.05))return 1;if(S)haelt(z,false);return false};
B.zug('laufen',{rang:9.2,weich:SCHRAUBEN.weich,gilt,haltung,weg});
// ══════ Prüfstand ══════ nur der gleichmäßige Lauf: Beide Seiten laufen sich ungesehen ein, gemessen wird in voller Fahrt. Der Gegner steht weit weg und tut nichts
const PRUEF={laufGerade:{schritt:'BF8b',titel:'Laufen, gleichmäßig geradeaus',art:'geht',dauer:2.4,
 zwei:{bahn:'lauf8b',fern:1,skript:"(()=>{const V=122,EIN=48;BF2D.BAHN.lauf8b=t=>[(t<.4?V*t*t/.8:V*(t-.2))-150,0,'move',1,0,'lauf'];let da=0;return R=>{if(!da){da=1;for(let i=0;i<EIN;i++)R.takt()}}})()"},
 drei:(Q,o)=>{const q=Q.duell(o,{d:900,vor:285}),[A,H]=q.leute,w=(o.w||0)*RAD,s0=q.schritt;H.M.K.wand=null;A.KA.steh=H.KA.steh=1;return{leute:[A],schritt:()=>{const b=A.M.K.X;A.KA.laufe={ziel:[b[0]+Math.cos(w)*500,b[2]+Math.sin(w)*500],tempo:o.tempo};s0()}}}}};
const API={SCHRAUBEN,pruef:PRUEF};if(node)module.exports=API;else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
