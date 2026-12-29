// WAS DIE DATEI TUT: BF3 (BEWEGUNG3D_FAHRPLAN.md): Nachgeben und Zurückfinden (KD_NACHGEBEN). Treffer, Stoß und Hindernis machen genau die Muskeln weich, die es trifft, der Körper gibt in Schlagrichtung nach, krümmt sich, und findet weich in die Bewegung zurück, die gerade läuft. Reine Rechnung ohne Bild, Uhr und Zufall. Zahlen: kampf-werte.js (nachgeben).
// DIESE DATEI ÄNDERT NUR BF3 ODER EINE NACHBESSERUNG DAVON. kern.js legt je Mann eine an: F.nach. Drei Dinge laufen nebeneinander:
//   1 WEICH    Je Körpergegend eine Festigkeit (becken, brust, kopf, armR, armL, beinR, beinL, 1 = fest). Fällt sie, zieht der Plan dort schwächer, und der wirkliche Schwung der Klinge bewegt den Körper. Ein Treffer am Arm macht nur den Arm weich, nie die Beine
//   2 ZUCK     schnell (rund 0,07 s): die Stelle weicht in Schlagrichtung aus, gerechnet aus Richtung und Hebel im Raum, darum stimmt es von allen Seiten
//   3 KRUMM    langsamer (rund 0,3 s): er schließt sich um die Wunde, geht in die Knie, richtet sich wieder auf. Könner weniger und kürzer
// BF3-2: Er sackt immer auch zu einer Seite weg (q.k), Hüfte und Rumpf zur selben. Die Fersen heben sich mit den Knien. Vor einer Wand bremst er und fängt sich ab (wand). Leib an Leib beugt er sich weniger vor (eng). Schlägt er selbst zu, richtet er sich dafür auf (e.auf)
// Jeder Treffer ist ein Eintrag mit weicher Hüllkurve, die Einträge zählen zusammen (gedeckelt). Darum springt nichts, auch nicht beim zweiten Treffer mitten im ersten. OHNE EINTRAG IST ALLES GENAU 0 UND FEST: Ohne äußeren Anlass übernimmt die Physik nie.
//
// F.nach.treffer({ri, w, wo, teil, p})  Klinge: ri Richtung (Welt), w Wucht (0 bis rund 2), wo Körperstelle wie in schaden.js (head, chest, lfa …), teil Nummer in physik.js, p Ort (Welt)
// F.stoss(ri, w, hoch)                 Stoß am ganzen Mann (hoch: 1 Brust, 1,3 Kopf, 0,35 Beine)
// F.nach.streift(teil, ri, tempo)      Zusammenprall mit einem anderen Leib, tempo in Punkten je Sekunde. Bei jeder Berührung rufen: nur der Aufprall zählt, Drängeln nicht
// F.nach.fest.brust …                  0 bis 1 · F.nach.los = 0, solange nichts ist, sonst bis 1
// FÜR BF10 BIS BF14, BF27, BF28: Eine angemeldete Bewegung mit Rang ab 30 („Getroffen“) malt Zuck und Krumm selbst, dann schweigen 2 und 3 hier weich, 1 bleibt. Anders gewünscht: Feld antwort (0 bis 1) in der Anmeldung. Was ihn zuletzt traf: F.nach.letzt = {wo, art, a nach vorn, b nach links, dreh, g Stärke, t Sekunden seither}
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,P=node?require('../physik.js'):W.KD3PHYSIK,{G,lies,cl}=P,zw=(a,b,u)=>a+(b-a)*u,quint=x=>{x=cl(x,0,1);return x*x*x*(10+x*(-15+6*x))};
// Hülle: steigt in an, bleibt halt, klingt in ab aus. Anfang und Ende ohne Knick
const huelle=(t,an,halt,ab)=>t<=0?0:t<an?quint(t/an):t<an+halt?1:1-quint((t-an-halt)/ab);
// Deckel: bis ab unverändert, darüber immer zäher, nie über max
const deckel=(x,ab,max)=>{const v=Math.abs(x);return v<=ab?x:Math.sign(x)*(ab+(max-ab)*(1-Math.exp(-(v-ab)/(max-ab))))};
const TEILE=['becken','brust','kopf','armR','armL','beinR','beinL'];
const ART=wo=>/^(head|neck)$/.test(wo)?'kopf':wo==='chest'?'brust':wo==='belly'?'bauch':/^[lr]s$/.test(wo)?'schulter':/^[lr](t|sh|f)$/.test(wo)?'bein':/^[lr](ua|fa|h)$/.test(wo)?'arm':'brust';
// So weich wird es je Gegend bei voller Wucht. arm und bein meinen die getroffene Seite
const WEICH={kopf:{kopf:.65,brust:.4,becken:.15,armR:.12,armL:.12},brust:{brust:.6,kopf:.45,becken:.3,armR:.15,armL:.15},bauch:{becken:.4,brust:.4,kopf:.3,armR:.2,armL:.3},schulter:{brust:.4,kopf:.25,arm:.75},arm:{arm:.9,brust:.12},bein:{bein:.5,becken:.3,brust:.15},wand:{brust:.2,kopf:.2,armR:.25,armL:.3},stoss:{becken:.4,brust:.5,kopf:.4,armR:.3,armL:.4}};
// ══════ Zuck und Krumm je Stelle ══════ q: a = nach vorn (unter 0: der Schlag kam von vorn), b = nach links, h = von oben, d = Drehung nach links aus dem Hebel, s = −1 rechts, 1 links, k = zu dieser Seite sackt er weg, wenn der Schlag selbst keine Seite vorgibt (−1 bis 1), damit man es auch von vorn und hinten sieht. Felder wie eine Haltung in kern.js, als Abweichung
const FORM={
 kopf:(q,z=q.a<0?.74:1/* nach hinten reichen Hals und Rücken nicht so weit wie nach vorn */)=>[{kopf:[q.d*.45,q.a*.44*z+q.h*.16,q.b*.42],brust:[q.d*.2,q.a*.33*z,q.b*.3+q.k*.05],becken:[0,q.a*.1,q.b*.07],huefte:[q.b*5+q.k*1.5,q.a*7],handL:[4,-5,-2],handR:[-2,2,-1],tief:1+2*q.h},
  {kopf:[0,.44,q.b*.2+q.k*.26],brust:[q.d*.08,.5,q.b*.14+q.k*.42],becken:[0,.08,q.k*.12],huefte:[q.b*1.5+q.k*2.5,-6],tief:8,handR:[0,-1,2],handL:[-2,-3,1]}],
 brust:q=>[{brust:[q.d*.3,q.a*.24,q.b*.2+q.k*.08],kopf:[-q.d*.15,-q.a*.18,-q.b*.12],becken:[q.d*.08,q.a*.05,0],huefte:[q.b*4+q.k*1.5,q.a*6],handL:[3,-4,1],handR:[-1,-1,1],tief:1.5},
  {brust:[q.d*.12,.58,q.b*.1+q.k*.36],kopf:[0,.22,q.k*.04],becken:[0,.13,q.k*.1],huefte:[q.k*2.5,-4],tief:8,handR:[-1,-3,3],handL:[-4,2,1]}],
 bauch:q=>[{huefte:[q.b*6+q.k*1.5,q.a*7],brust:[q.d*.12,-q.a*.3,-q.b*.2],kopf:[0,-q.a*.12,-q.b*.1],becken:[q.d*.1,-q.a*.06,0],handL:[0,2,2],handR:[0,1,1],tief:2.5},
  {brust:[0,.74,q.k*.32],becken:[0,.36,q.k*.11],kopf:[0,.5,q.k*.18],huefte:[q.k*3,-5],tief:12,handR:[0,-4,3],handL:[-5,2,3]}],
 schulter:q=>[{brust:[q.d*.42,q.a*.12+q.h*.1,q.b*.16+q.s*.14*q.h],kopf:[-q.d*.2,.06,q.s*.1],becken:[q.d*.12,0,0],huefte:[q.b*2,q.a*3],['hand'+(q.s<0?'R':'L')]:[q.b*6,3+4*q.h,q.a*6],tief:1.5+3*q.h},
  {brust:[q.d*.14,.22,q.s*.26],kopf:[q.s*.14,.12,q.s*.16],becken:[0,.03,q.s*.05],huefte:[0,-2],tief:4.5,['hand'+(q.s<0?'R':'L')]:[-q.s*2,8,-4]}],
 /* e = so sehr ist es mehr als ein leichter Treffer: Erst dann nimmt der Arm Schulter, Rumpf und zuletzt die Knie mit */
 arm:q=>[{['hand'+(q.s<0?'R':'L')]:[q.b*9,q.y*7,q.a*9],brust:[q.d*(.2+.25*q.e)+q.s*.14,q.a*(.14+.18*q.e),q.b*(.18+.16*q.e)],kopf:[-q.d*.08,-q.a*.08*q.e,-q.b*.12*q.e],huefte:[q.b*3.5*q.e,q.a*4*q.e]},
  {['hand'+(q.s<0?'R':'L')]:[-q.s*2,9,-4],brust:[q.s*-.14,.34+.08*q.e,q.s*(.26+.06*q.e)],kopf:[q.s*.2,.3,q.s*(.2+.04*q.e)],huefte:[0,-3*q.e],tief:3.4*q.e}],
 bein:q=>[{tief:5,huefte:[q.b*2+q.s*1.5,q.a*2],brust:[0,.08,-q.s*.06],handL:[4,-3,0]},
  {tief:13,brust:[0,.38,q.s*.3],becken:[0,.12,q.s*.13],kopf:[0,.08,q.s*.04],huefte:[q.s*2,-3],handL:[3,-2,0],handR:[-1,2,0]}],
 stoss:q=>[{huefte:[q.b*5,q.a*6],brust:[0,-q.a*.16*q.hoch,-q.b*.14*q.hoch],kopf:[0,-q.a*.22,-q.b*.18],handL:[4,-4,1],handR:[-3,-2,1],tief:1.5},
  {brust:[0,.14,0],huefte:[0,-2.5],tief:4,handL:[3,0,0]}],
 // Wand vor ihm: Er fängt sich mit Händen und Unterarmen, die Knie nehmen den Schwung, dann drückt er sich ab. a, b = wohin er läuft
 wand:q=>{const v=Math.max(0,q.a);return[{handL:[0,-7*v,10*v],handR:[-2*v,-5*v,5*v],brust:[0,.12*q.a,.16*q.b],kopf:[0,-.2*q.a,-.16*q.b],tief:2},{brust:[0,.1,-.06*q.b],kopf:[0,-.04,0],huefte:[-q.b,-q.a*1.5],tief:4.5,handL:[0,-3*v,4*v],handR:[0,-2*v,2*v]}]},
 // von hinten: Hohlkreuz, die Hüfte schießt vor, dann stolpert er nach vorn
 ruecken:q=>[{huefte:[q.b*3,q.a*7],brust:[q.d*.2,-.26*q.a,q.b*.08],kopf:[0,-.34*q.a,0],handL:[6,-4,-6],handR:[-6,-2,-6],tief:.5},
  {brust:[0,.28,q.k*.14],kopf:[0,-.04,0],huefte:[q.k*1.5,-2],tief:7,handL:[3,2,3],handR:[-2,2,2]}]};
const FELD=[['tief',0,[11,15]],['huefte',0,[8,12]],['huefte',1,[10,15]],...[0,1,2].flatMap(c=>[['becken',c,[.26,.42]],['brust',c,c===1?[.6,.88]:[.5,.72]],['kopf',c,c===1?[.45,.64]:[.25,.66]],['handR',c,[12,17]],['handL',c,[13,18]]])];

function Nachgeben(M,KA,F){const K=M.K,A=KA.werte.nachgeben,u=KA.u,st=L=>zw(L[0],L[1],u);let L=[],zeit=0,grund=1,war=-1,laut=1,beruehrt=-9,seite=-1,prallt=0,federt=0;
 const N={fest:Object.fromEntries(TEILE.map(k=>[k,1])),los:0,wirkt:0,letzt:null};
 /* Steht der andere Leib an Leib vor ihm (Fäuste), ist zum Vorklappen kein Platz: Dann weicht die Hüfte nach hinten, und er beugt sich weniger */
 const eng=([Z,R])=>{const g=KA.gegner;if(!g||!R.brust)return[Z,R];const a=lies.bezug(K,0),b=lies.bezug(g.K,0),x=b[0]-a[0],z=b[2]-a[2],d=Math.hypot(x,z)||1,f=cl((x*Math.sin(M.blick)+z*Math.cos(M.blick))/d,0,1)*cl((A.eng[0]-d)/A.eng[1],0,1);if(f<=0)return[Z,R];const w=k=>R[k]?[R[k][0],R[k][1]*(1-A.eng[2]*f),R[k][2]]:R[k],h=R.huefte||[0,0];return[Z,{...R,brust:w('brust'),becken:w('becken')||[0,0,0],kopf:w('kopf')||[0,0,0],huefte:[h[0],h[1]-A.eng[3]*f]}]};
 const eintrag=(art,form,q,g,s,weg)=>{const d=st(A.dauer)*zw(.72,1.12,cl((g-.3)/.9,0,1)),[Z,R]=art==='stoss'||art==='wand'?FORM[form](q):eng(FORM[form](q)),w={},W0=WEICH[art];for(const k in W0)w[k==='arm'||k==='bein'?k+(s<0?'R':'L'):k]=W0[k]*Math.min(1,g);
  /* schlägt er selbst gerade zu und bricht nicht ab, bleiben Hand und Ziel beim Schlag, nur der Körper zuckt */const hand=KA.tat&&KA.tat.art==='schlag'&&art!=='arm'?.35:1;
  L.push({t:0,g:g*st(A.stark)*st(A.je[art]||[1,1]),d,Z,R,w,hand,weit:g});if(L.length>8)L.shift();N.letzt={wo:q.wo,art,a:q.a,b:q.b,dreh:q.d,g,t:0};
  if(weg>0){F.v[0]+=q.r[0]*weg*st(A.versetzt);F.v[1]+=q.r[1]*weg*st(A.versetzt);F.sackt(weg*14);if(weg>.3){F.taumelt=Math.max(F.taumelt,.16+.34*weg*(1.25-.6*u));F.bricht()}}};
 /* Kommt die Klinge von oben oder unten, zeigt sie waagrecht nirgends hin. Dahinter steht aber ein ganzer Mann, der ihn von sich wegdrückt */
 const richtung=(ri,mann)=>{let x=ri[0],z=ri[2];if(mann&&KA.gegner){const a=lies.bezug(K,0),b=lies.bezug(KA.gegner.K,0),c=Math.hypot(a[0]-b[0],a[2]-b[2])||1,f=(1-Math.min(1,Math.hypot(x,z)))*.95;x+=(a[0]-b[0])/c*f;z+=(a[2]-b[2])/c*f}const n=Math.hypot(x,z),r=n>1e-6?[x/n,z/n]:[-Math.sin(M.blick),-Math.cos(M.blick)],m=.45+.55*Math.min(1,n),v=[Math.sin(M.blick),Math.cos(M.blick)];return{r:r.map(x=>x*m),a:(r[0]*v[0]+r[1]*v[1])*m,b:(r[0]*v[1]-r[1]*v[0])*m,h:cl(ri[1],0,1),y:cl(ri[1],-1,1)}};
 N.treffer=({ri,w,wo,teil,p})=>{const art=ART(wo),q=richtung(ri,true),s=/^r/.test(wo)?-1:1,g=A.voll*(1-Math.exp(-w*A.steigt));q.s=s;q.wo=wo;q.hoch=1;
  // Hebel: Wo sitzt der Schlag neben der Achse des Rumpfs? Daraus kommt die Drehung
  {const o=lies.ort(K,teil===2?2:1),x=p?p[0]-o[0]:0,z=p?p[2]-o[2]:0;q.d=cl((z*ri[0]-x*ri[2])/(teil===2?6:9),-1,1)}
  /* Seite: wohin der Schlag ihn drückt, sonst weg von der Drehung */{const x=q.b/(.45+.55*Math.min(1,Math.hypot(q.a,q.b))),c=L.length?seite/* sackt er schon, bleibt er auf dieser Seite */:Math.abs(x)>.12?Math.sign(x):Math.abs(q.d)>.08?-Math.sign(q.d):-1;seite=c;q.k=c*(1-Math.min(1,Math.abs(q.b)))}
  const hinten=q.a>.5&&/brust|bauch/.test(art)/* am Hinterkopf getroffen nickt er nach vorn, das rechnet kopf von selbst */;
  /* Arm: der Körper bleibt stehen, erst ein wirklich schwerer Hieb schiebt ihn */const weg=art==='arm'?Math.max(0,g-1)*.8:art==='bein'?g*.35:art==='schulter'?g*.6:g*.85;
  q.e=cl((g-.72)/.42,0,1)*(/ua$/.test(wo)?1:.45);
  eintrag(art,hinten?'ruecken':art,q,g,s,weg);return g};
 N.stoss=(ri,w,hoch=1)=>{const q=richtung(ri);q.d=0;q.s=1;q.k=0;q.wo='';q.hoch=hoch;const g=A.voll*(1-Math.exp(-w*A.steigt));eintrag('stoss',q.a>.5?'ruecken':'stoss',q,g*.8,1,Math.min(1.5,w))};
 N.streift=(teil,ri,tempo)=>{const w=(tempo-A.prall[0])/A.prall[1],frisch=zeit-beruehrt>.35;beruehrt=zeit;/* nur der Aufprall zählt, wer sich danach anlehnt, stößt nicht dauernd neu an */if(w<=0||!frisch)return;N.stoss(ri,Math.min(1.2,w),teil===2?1.3:teil?1:.6)};
 // Wand, Säule, Brunnen: Er sieht sie kommen. Wer schnell darauf zuläuft, bremst auf den letzten Punkten, fängt sich ab und federt einmal zurück. Wer langsam herangeht, merkt nichts davon
 const wand=()=>{if(!K.wand)return;const W0=A.wand;if(!prallt&&Math.hypot(F.v[0],F.v[1])<W0.ab)return;const c=K.wand(F.r[0],-30,F.r[1],W0.fern),l=c?Math.hypot(c[0],c[1]):0,frei=W0.fern-W0.halt-l;/* erst wenn er wieder ein Stück weg war, fängt er sich neu ab: Wer an der Wand weiterdrängt, lehnt nur */if(l<1e-6||frei>W0.fern-W0.halt-4){prallt=0;return}const n=[c[0]/l,c[1]/l],v=-(F.v[0]*n[0]+F.v[1]*n[1]),schiebt=x=>{F.v[0]+=n[0]*x;F.v[1]+=n[1]*x};
  if(!prallt&&v>W0.ab&&frei<v*W0.sieht){const q=richtung([-n[0],0,-n[1]]);q.d=0;q.s=1;q.k=0;q.wo='';prallt=1;federt=v;eintrag('wand','wand',q,Math.min(1.1,v/W0.voll),1,0)}
  if(!prallt)return;if(federt&&frei<1.5){schiebt(Math.max(0,v)+federt*W0.federt);federt=0}else{const h=Math.sqrt(2*W0.bremst*Math.max(0,frei))*(federt?1:.35);if(v>h)schiebt(v-h);/* drängt er weiter, drückt er sich weich ab, statt mit dem Kopf an die Wand zu kommen */if(frei<0)schiebt(-6*frei)}};
 // Stoß als Kraft (M.stoss, schub): Trägt ihn die Führung noch? Dann rückt der Plan mit, sonst fängt er sich oder fällt wie in KD3
 N.haelt=S=>{if(S.nach!==undefined)return S.nach;const f=Math.hypot(S.f[0],S.f[2]),dv=f*S.t0/K.gesamt;if(dv>st(A.wirftUm))return S.nach=false;N.stoss([S.f[0]/f,0,S.f[2]/f],dv/A.schub,1);return S.nach=true};
 N.schritt=dt=>{zeit+=dt;wand();/* Nach dem Aufstehen oder Fangen setzt kern.js F.halt niedrig: von dort wächst der Halt */if(F.halt!==war)grund=F.halt;grund=Math.min(1,grund+dt/st(A.findet));let los=0;const f=N.fest;for(const k of TEILE)f[k]=1;
  if(N.letzt)N.letzt.t+=dt;/* Schlägt er wieder zu, richtet er sich dafür auf: Das Krümmen weicht, die Wunde zuckt weiter */const los1=KA.tat&&KA.tat.art==='schlag'&&!KA.tat.aus;for(const e of L){e.t+=dt;if(los1)e.auf=Math.min(1,(e.auf||0)+dt/.3);const h=huelle(e.t,.035,.05,st(A.findet)*(.55+.45*Math.min(1,e.weit)));los=Math.max(los,h);for(const k in e.w)f[k]=Math.min(f[k],1-e.w[k]*h)}
  L=L.filter(e=>e.t<1.2*e.d+.4);N.los=L.length?Math.max(los,.01):0;N.wirkt+=cl((L.length?1:0)-N.wirkt,-dt/.3,dt/.08);F.halt=war=grund*f.becken;
  /* Wer einsackt, geht auf die Ballen: Die Ferse hebt sich mit dem Knie, sonst knickt der Knöchel weiter, als er kann. kern.js zieht rz je Bild um 1−e^(−16·dt) zurück, darum hier derselbe Anteil */if(N.wirkt>.01&&F.hoehe){const z=cl((29.4+F.hoehe-A.ferse[0])/A.ferse[1],0,1)*N.wirkt;for(const s of[0,1]){const a=K.anker[s];if(a&&!(a.sinkt>0))a.rz=a.rz==null?A.ferse[2+s]*z:a.rz+A.ferse[2+s]*z*(1-Math.exp(-16*dt))}}};
 // Zuck und Krumm auf die Haltung legen, die gerade gilt
 N.haltung=(R,dt)=>{const z=KA.zug,soll=z?z.antwort??((z.rang||0)>=30?0:1):1;laut+=cl(soll-laut,-9*dt,9*dt);if(!L.length||laut<=0)return R;const o={...R};
  const S={};for(const e of L){const d=e.d,x=e.g*huelle(e.t,st(A.zuck[0]),A.zuck[1],A.zuck[2]*d),y=e.g*(1-.75*quint(e.auf||0))*huelle(e.t-A.krumm[0],A.krumm[1],A.krumm[2]*d,A.krumm[3]*d);for(const[q,h]of[[e.Z,x],[e.R,y]])if(h)for(const k in q){const v=q[k],f=h*(k[0]==='h'&&k[1]==='a'?e.hand:1),s=S[k]||(S[k]=Array.isArray(v)?v.map(()=>0):[0]);if(Array.isArray(v))for(let c=0;c<v.length;c++)s[c]+=v[c]*f;else s[0]+=v*f}}
  for(const k in S)if(Array.isArray(o[k]))o[k]=o[k].slice();for(const[k,c,D]of FELD){if(!S[k])continue;const v=deckel(S[k][c],D[0],D[1])*laut;if(k==='tief')o.tief=Math.max(R.tief,deckel(o.tief+v*st(A.sinkt),A.tief[0],A.tief[1]))/* tiefer lässt kern.js ihn nicht, dann bliebe er unten kleben und käme ruckartig hoch */;else o[k][c]+=v}/* nie weiter vor und zur Seite, als er sich halten kann: beides zusammen gezählt, und der ganze Ausschlag wird kleiner, nichts wird abgeschnitten */{const w=(H,c)=>H.becken[c]+H.brust[c],a=w(o,1),b=w(o,2),n=Math.hypot(a,b),n0=Math.hypot(w(R,1),w(R,2)),m=Math.max(A.beugt,n0+.04);if(n>.7&&n>n0){const f=Math.max(n0,deckel(n,.7,m))/n;o.brust[1]=a*f-o.becken[1];o.brust[2]=b*f-o.becken[2]}}return o};
 // Die Muskeln selbst: ein getroffener Arm hängt kurz, ein getroffenes Bein knickt ein. Alles andere behält seine volle Kraft
 N.muskeln=()=>{if(!L.length&&N.wirkt<=0)return;const f=N.fest,W0=K.waffe;for(const[s,a,b,h,k]of[['R',G.schulterR,G.ellbogenR,G.huefteR,G.knieR],['L',G.schulterL,G.ellbogenL,G.huefteL,G.knieL]]){const m=f['arm'+s],n=f['bein'+s];if(m<1){for(const j of[a,b]){K.kraft[j]*=zw(A.arm,1,m);if(K.locker)K.locker[j]=Math.min(K.locker[j],zw(4,K.locker[j],m))}if(s==='R'&&W0)W0.kraft*=zw(A.hand,1,m)}if(n<1)for(const j of[h,k])K.kraft[j]*=zw(A.bein,1,n)}K.kraft[G.hals]*=zw(.35,1,f.kopf);
  // Ein Arm, der mitgerissen wurde, pendelt sonst noch eine Sekunde um sein Ziel: Die Gelenkbremse kennt den Hebel zur Schulter nicht. Hier schlucken die Muskeln den Schwung gegen die Brust, aber erst, wenn sie wieder fest sind
  {const V=K.V,O=K.O,o=[O[3],O[4],O[5]],c=lies.ort(K,1);for(const[s,T0]of[['R',[3,4,13]],['L',[5,6]]]){if(s==='R'&&KA.tat&&KA.tat.art!=='weg')continue;const e=(1-Math.exp(-A.schluckt*N.wirkt*f['arm'+s]**2/60));for(const i of T0){if(i===13&&!(W0&&W0.greift))continue;const j=3*i,x=K.X[j]-c[0],y=K.X[j+1]-c[1],z=K.X[j+2]-c[2],v=[V[3]+o[1]*z-o[2]*y,V[4]+o[2]*x-o[0]*z,V[5]+o[0]*y-o[1]*x];for(let a=0;a<3;a++){V[j+a]+=(v[a]-V[j+a])*e;O[j+a]+=(o[a]-O[j+a])*e}}}}};
 N.leer=()=>{L=[];prallt=federt=0;N.los=0;for(const k of TEILE)N.fest[k]=1;grund=0};return N}
const API={Nachgeben,huelle,deckel,ART};W.KD_NACHGEBEN=API;if(node)module.exports=API;
})(typeof self!=='undefined'?self:globalThis);
