// WAS DIE DATEI TUT: BF8b (BEWEGUNG3D_FAHRPLAN.md): der gleichmäßige Lauf geradeaus mit dem Gladius. Der Fuß setzt fast unter dem Körper auf, das Knie federt, Becken und Schultern drehen gegeneinander, der freie Arm schwingt, der Waffenarm trägt die Klinge ruhig mit. Vorlage: dist/at3/kampflauf.js und kampflauf/waffen.js (Phase RN), gleiches Tempo. Vorabfassung vor BF4.
// Aufruf: KA.laufe={ziel:[x,z] weit voraus, tempo? Punkte je Sekunde}, null = auslaufen. Von selbst passiert nichts, im normalen Kampf ruft das niemand (das macht erst BF8). Schlag, Block, Treffer und Sturz unterbrechen ihn jederzeit.
// Die Füße, die Flugphase und die Höhe führt der Kern (F.rennt, BF2-13). Hier stehen die Haltung und die Zahlen dafür. Anfang und Ende kommen aus der Haltung g, die der Kern übergibt. Anlaufen, Kurve und Abbremsen sind eigene Schritte (BF8a, BF8d, BF8e).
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
 // Freier (linker) Arm: Hand von der Mitte der Brust aus, ganz vorn, in der Mitte, ganz hinten
 frei:{vorn:[[13.2,-6.1,16.2],[4.8,2.5,16.5],[4.4,4.3,14.8]],mitte:[[21,4,5],[11,13,6],[10,14,8.5]],hinten:[[22.1,-0.4,-6],[12.7,10.3,-5.4],[11.6,11.5,-4.4]]},
 freiPol:[[1,.2,-.5],[.6,.3,-.85],[.5,.3,-.9]], // dorthin zeigt sein Ellbogen
 freiSpaet:0,                    // so viel hinkt die Hand der Schulter nach (Anteil eines Doppelschritts)
 // Waffenarm: trägt die Klinge ruhig
 waffe:[[-15,5,13],[-9,8,13],[-8.5,9,12.5]], // Platz der Hand
 waffeSchwingt:[[2.75,2.75,3.45],[0.47,0.95,2.49],[0.59,1.17,3.21]], // so weit geht sie im Takt mit
 waffePol:[[-1,.2,-.4],[-.75,.35,-.7],[-.7,.4,-.75]],
 klingeHoch:[.34,.2,.16],        // so viel steiler als in der Wache steht die Klinge
 klingeWippt:[.12,.05,.03],      // so weit wippt sie im Takt
 last:[1.095,1.292,1.078],       // so tief sacken beide Hände beim Aufkommen nach
 lastSpaet:.13,                  // … so viel später als der Fuß
 // Übergang und Führung
 weich:.3,                       // Sekunden zum Überblenden am Anfang und Ende
 folgt:7,                        // so schnell wächst die Laufhaltung mit dem Tempo (je s)
 arm:[{g:.2,d:.012,hoechst:.55},{g:.2,d:.012,hoechst:.55}], // Waffenarm, freier Arm: g zieht zurück auf die Bahn, d bremst das Pendeln, mehr als hoechst (Bogenmaß) bringt keine Kraft mehr
 fuehrt:.2};                     // Sekunden, bis die Führung der Arme ganz greift
const MITTE=4/9,zw=(a,b,u)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*u):a+(b-a)*u,st=(L,u)=>u<MITTE?zw(L[0],L[1],u/MITTE):zw(L[1],L[2],(u-MITTE)/(1-MITTE)),sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},P2=Math.PI*2;
// ══════ Geführter Arm ══════ aus muster-kreis.js (BF4c-2, BF4d)
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=Math.hypot(...v);return l>m?v.map(x=>x*m/l):v};
const ARM=14,gelenke=(p,pol)=>{const d=cl(Math.hypot(...p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>({p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])});
function fuehre(z,S,s,o,e){const n=s?'L':'R',fu=SCHRAUBEN.arm[s],M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const O=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(O(T['oberarm'+n]),O(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(O(T['unterarm'+n]),O(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fu.g),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fu.g+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst),v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4));
 const f=1-Math.exp(-30*z.dt),H=M.Z,p=add(H.hand[s],sub(v.p,H.hand[s]),1/f),pol=add(H.pol[s],sub(v.pol,H.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=zw(o['hand'+n],h,e);o['pol'+n]=zw(o['pol'+n],pol,e)}
// ══════ Haltung ══════
// Weicher Stoß beim Aufkommen, zweimal je Doppelschritt: 1 am tiefsten, Mitte 0
const stoss=(ph,spaet)=>Math.cos(2*P2*(ph-spaet));
// Freie Hand: s 1 vorn, 0 Mitte, −1 hinten, durch alle drei Punkte ohne Knick
const pendel=(F,u,s)=>{const v=st(F.vorn,u),m=st(F.mitte,u),h=st(F.hinten,u);return m.map((x,i)=>x+(v[i]-h[i])/2*s+((v[i]+h[i])/2-x)*s*s)};
function haltung(z,g){const Z=SCHRAUBEN,{KA,F,u,dt}=z,r=F.renntGerade;let S=KA.bf8b;if(!S||z.M.zeit-S.zeit>.05)S=KA.bf8b={k:0,ph:0,e:0,armR:null,armL:null};S.zeit=z.M.zeit;haelt(z,true);if(r)S.ph=r.phase;
 S.k+=((r?cl((r.tempo-15)/70,0,1):0)-S.k)*(1-Math.exp(-Z.folgt*dt));const k=S.k,ph=S.ph,c=Math.cos(P2*(ph-.03)),w=n=>st(Z[n],u);
 const no=w('nickt')*stoss(ph,Z.nicktSpaet),la=w('last')*stoss(ph,Z.lastSpaet),quer=Math.sin(P2*ph);/* 1 = mitten im Stand rechts … der Oberkörper kippt über dieses Bein */
 const bk=[c*w('huefte'),st(Z.vorlage.becken,u),quer*w('huefteSinkt')],br=[-c*w('schulter'),st(Z.vorlage.brust,u)+no,-quer*(w('wiegt')+w('huefteSinkt'))],ru=w('kopfRuhig'),ko=[-(bk[0]+br[0])*ru,-(bk[1]+br[1]-.04)*ru,-(bk[2]+br[2])*ru];
 const fs=Math.cos(P2*(ph-.03-Z.freiSpaet)),L=pendel(Z.frei,u,fs),R=st(Z.waffe,u).slice(),sw=st(Z.waffeSchwingt,u);R[0]+=c*sw[0]*.5;R[1]+=c*sw[1]*.5+la;R[2]-=c*sw[2];L[1]+=la*.7;
 const h={becken:zw(g.becken,bk,k),brust:zw(g.brust,br,k),kopf:zw(g.kopf,ko,k),handR:zw(g.handR,R,k),handL:zw(g.handL,L,k),polR:zw(g.polR,st(Z.waffePol,u),k),polL:zw(g.polL,st(Z.freiPol,u),k),klinge:qm(qa(1,0,0,k*(w('klingeHoch')+c*w('klingeWippt'))),g.klinge)};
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
