// WAS DIE DATEI TUT: BF4b (BEWEGUNG3D_FAHRPLAN.md): der Kampfschritt mit dem Gladius: vorrücken, zurückweichen, anhalten, Richtung wechseln, alles in Deckung. Nachstellschritt wie in 2D (FS17): Ein Fuß gleitet weit voraus, der andere schließt auf, der Körper fährt gleichmäßig dazwischen mit. Meldet sich in kern.js an (Rang 8), ändert dort nichts.
// So geht ein Weg: (1) verlagern: Das Becken geht über den Fuß, der stehen bleibt. (2) Der freie Fuß gleitet. (3) Beide stehen, das Gewicht geht auf den nächsten Standfuß. (4) Der andere schließt auf. Halten = noch ein Schritt in die Grundstellung, nie mitten im Schritt stehen bleiben.
// Hier steht nur, WOHIN der nächste Fuß soll (F.ziel) und wo das Becken dabei ist (huefte). Die Füße führt der Schrittplan in kern.js. Alle Zahlen in ZAHL sind Vorschläge, Paare gelten für [Stufe 1, Stufe 10], Dreier für [Stufe 1, Stufe 5, Stufe 10], {vor, zurueck} je Richtung, Maße in Figurenpunkten.
// Aufruf: KA.kampfschritt=true. Dann geht er jeden Weg, den kampf.js will (KA.geht={ziel,tempo}, Abstand halten, ein Schritt beim Lauern), im Kampfschritt, wenn der Weg gerade vor oder zurück führt. Ohne Aufruf bleibt jeder Kampf, wie er ist; einschalten soll es BF4. Schlag, Block, Ausweichen, Treffer und Sturz unterbrechen ihn jederzeit.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,PH=node?require('../physik.js'):W.KD3PHYSIK,B=node?require('./kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;
const ZAHL={weit:{vor:[24.519,24.673,23.596],zurueck:[23.715,24.328,27.623]}, // so weit stehen die Füße nach dem Gleiten auseinander
 eng:{vor:[3.138,3.617,6.123],zurueck:[5.388,6.293,5.939]},erst:31, // … und nach dem Aufschließen
 verlagert:{vor:[.263,.286,.33],zurueck:[.219,.247,.282]},ueber:{vor:[.056,.063,.144],zurueck:[.041,.058,.128]},    // Sekunden, bevor der erste Fuß sich hebt; um so viel vom Abstand der Füße geht das Becken dabei zum Standfuß
 wendet:[.341,.397,.273],ueberWende:[.373,.35,.168],nachWende:[.685,.899,.991], // dasselbe beim Umkehren; so viel kürzer sind danach die Schritte, bis er wieder steht (BF4b-3)
 haelt:[{vor:[.01,.045,.056],zurueck:[.005,.038,.051]},{vor:[.023,.03,.027],zurueck:[.029,.029,.029]}],eher:.05,stemmt:[.003,.003],stemmtVor:[.001,.001],               // Hände: so stark bremst der Arm sein eigenes Nachpendeln (s, rechts höchstens .058, links .031, sonst schaukelt er sich auf), so stark stemmt er sich gegen die Beschleunigung des Körpers (s²)
 tief:{vor:[5.596,5.403,6.263],zurueck:[4.455,4.17,5.215]},    // so tief in den Knien, solange er unterwegs ist
 dreht:[.04,.13],sackt:{vor:[.999,.15,-.243],zurueck:[1.131,.144,-.02]},nickt:.09,lehnt:{vor:[.02,.075],zurueck:[-.07,.03]},hebt:[1.2,.75],             // so weit dreht die Hüfte mit den Beinen (Bogenmaß), so tief sackt der Tölpel in den Schritt (die anderen gleichen damit nur ihre Höhe aus), so weit nickt er; so weit legt sich der Oberkörper vor (der Tölpel weicht mit dem Oberkörper zurück, die Legende bleibt vorn); so viel höher oder flacher hebt er den Fuß
 gleitet:{vor:[.32,.306,.245],zurueck:[.237,.299,.286]},hinten:{vor:[.34,.33,.306],zurueck:[.347,.337,.331]},beide:{vor:[.128,.117,.078],zurueck:[.098,.088,.118]}, // so lange ist der vordere, der hintere Fuß unterwegs, so lange stehen dazwischen beide (s)
 steht:22,laeuftAus:.35,gibtAb:.27,                           // so lange läuft das Becken nach dem letzten Schritt noch aus (s)
 seite:{vor:[2.269,2.271,1.861],zurueck:[1.373,1.443,1.185]},seitAb:{vor:[.179,.111,.282],zurueck:[.287,.091,.19]},   // so weit geht das Becken zur Seite über den Standfuß, bevor der andere sich hebt; nach diesem Teil des Schritts beginnt es damit. Nicht später als .3: Ein kurzer, später Stoß zur Seite lässt die Hände nachschwingen (BF4b-3)
 tempo:{vor:[45.97,43.011,46.883],zurueck:[54.565,54.369,43.794]},hoechst:{vor:[38.145,38.367,43.831],zurueck:[36,48.484,48.547]},zieht:260,                    // so schnell rückt der Plan der Füße nach
 ab:3,schraeg:.9,fern:95,               // kürzer ist es kein Schritt, schräger ist es Umkreisen (BF4c), weiter ist es Gehen (BF6)
 kehrt:8,schub:{vor:[[1.737,1.316,1.578],[.596,.364,.212]],zurueck:[[.652,1.378,.942],[.692,.614,.562]]},                           // Tempo des Beckens, wenn der hintere und wenn der vordere Fuß sich hebt (1 = gleichmäßig). Beim Zurückgehen langsam, wenn die Füße beisammen sind: Sonst trägt der Schwung das Gewicht schon auf den Fuß, der sich hebt
 vor:{weit:[.416,.424,.406],eng:[-.5,.125,.336]},zurueck:{weit:[.216,.371,.304],eng:[-.232,.4,.097]}};// wo das Becken zwischen hinterem (0) und vorderem Fuß (1) ist, wenn der nächste Fuß sich hebt: Füße weit auseinander, Füße beisammen
const MITTE=4/9;
const zw=(a,b,u)=>a+(b-a)*u,cl=(v,a,b)=>v<a?a:v>b?b:v,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
// Weg des Beckens von (Ort, Tempo, Beschleunigung) nach (Ort, Tempo) in T Sekunden, ohne Knick und ohne Stoß. Danach fährt es mit seinem Tempo weiter
const bogen=(S,b,vb,T)=>{const h=Math.max(.06,T),a=S.b,va=S.bv*h,aa=(S.ba||0)*h*h,vz=vb*h,d=b-a;return S.weg={h,t:0,vb,b,k:[a,va,aa/2,10*d-6*va-4*vz-1.5*aa,-15*d+8*va+7*vz+1.5*aa,6*d-3*va-3*vz-.5*aa]}};
const fahre=(S,dt)=>{const w=S.weg;w.t+=dt;if(w.t>=w.h){S.b=w.b+w.vb*(w.t-w.h);S.bv=w.vb;S.ba=0;return}const x=w.t/w.h,k=w.k;S.b=k[0]+x*(k[1]+x*(k[2]+x*(k[3]+x*(k[4]+x*k[5]))));S.bv=(k[1]+x*(2*k[2]+x*(3*k[3]+x*(4*k[4]+x*5*k[5]))))/w.h;S.ba=(2*k[2]+x*(6*k[3]+x*(12*k[4]+x*20*k[5])))/w.h/w.h};
// Alles hier rechnet auf EINER Linie: entlang der Blickrichtung, gemessen ab S.o. Dreht er sich dabei, wandert S.o mit (versetze), sonst spränge das Becken
const achse=(M,S)=>[Math.sin(M.blick),Math.cos(M.blick),S?S.o[0]:0,S?S.o[1]:0],laengs=(p,v)=>(p[0]-v[2])*v[0]+(p[p.length-1]-v[3])*v[1],tempoL=(q,v)=>q[0]*v[0]+q[1]*v[1];
function versetze(S,F,v){const d=laengs(F.r,v),A=S.aus1;S.o=F.r.slice();for(const k of['b','zu','f','m'])if(S[k]!=null)S[k]-=d;if(S.weg){S.weg.k[0]-=d;S.weg.b-=d}if(S.g)S.g=S.g.map(x=>x-d);if(A){A.a-=d;A.b-=d;A.p-=d}v[2]=S.o[0];v[3]=S.o[1]}
const fuss=(z,s,v)=>{const a=z.M.K.anker[s];return laengs(a?a.ort:z.M.werk.knoechel(s),v)};

// ── Will er vor oder zurück? ── kampf.js hat F.ziel schon gesetzt: ein Schritt beim Lauern, ein Befehl (KA.geht) oder der Abstand
function will(z){const F=z.F,v=achse(z.M),d=[F.ziel[0]-F.r[0],F.ziel[1]-F.r[1]],n=Math.hypot(d[0],d[1]),a=d[0]*v[0]+d[1]*v[1];return{n,a,gerade:n>.01&&Math.abs(a)/n>ZAHL.schraeg}}
// Steht in dieser Richtung eine Wand, ein Brunnen oder ein Fremder? Sein Plan eilt dem Körper im Schritt voraus, das hielte nachgeben.js für einen Aufprall
const wandNah=(z,x,s)=>{const K=z.M.K,F=z.F;if(!K.wand)return false;const v=achse(z.M);return[0,s*x].some(q=>K.wand(F.r[0]+v[0]*q,-30,F.r[1]+v[1]*q,20))};
const frei=z=>!z.tat&&z.F.da&&z.M.modus==='steht'&&z.F.halt>.85&&!(z.F.taumelt>0)&&!z.KA.wirbel&&!z.F.eile&&z.F.geht<.2;
function gilt(z){const KA=z.KA;let S=KA.schrittvor;if(S&&S.lief!=null&&z.M.zeit-S.lief>z.dt*1.5)S=KA.schrittvor=null;/* eine wichtigere Bewegung war dazwischen: der alte Plan gilt nicht mehr, sonst springt das Becken an den alten Ort */if(!KA.kampfschritt||!frei(z)||z.F.imAusfall()&&!(S&&S.aus1)/* kampf.js wirft ihn gerade selbst woandershin */){KA.schrittvor=null;return false}const w=will(z);
 if(S){S.w=w;if(S.wand||(S.wand=wandNah(z,8,S.s)))w.n=0;/* ausrollen und stehen bleiben, nah an der Wand geht er wie bisher */if(w.n>ZAHL.ab&&!w.gerade&&!z.F.luft[0]&&!z.F.luft[1]||w.n>ZAHL.fern*1.3||S.aus){KA.schrittvor=null;return false}return S.nr}
 if(w.n<ZAHL.ab||!w.gerade||w.n>ZAHL.fern||z.F.luft[0]||z.F.luft[1])return false;
 if(Math.abs(PH.ein(z.F.blick-z.M.blick))>.3)return false;/* erst drehen */if(wandNah(z,34,Math.sign(w.a)))return false;KA.schrittvor={o:z.F.r.slice(),nr:(KA.schrittnr=(KA.schrittnr||0)+1),w,s:Math.sign(w.a),ph:'neu',t:0};return KA.schrittnr}

// ── Der Plan ──
const weit=s=>s>0?ZAHL.weit.vor:ZAHL.weit.zurueck,eng=s=>s>0?ZAHL.eng.vor:ZAHL.eng.zurueck,tief=(z,S)=>zw(st(z,ZAHL.tief.zurueck),st(z,ZAHL.tief.vor),cl((S.neigt||0)*.5+.5,0,1));/* Umschalten läuft weich mit der Neigung */
const st=(z,L,s)=>!Array.isArray(L)?st(z,s<0?L.zurueck:L.vor):L.length<3?zw(L[0],L[1],z.u):z.u<MITTE?zw(L[0],L[1],z.u/MITTE):zw(L[1],L[2],(z.u-MITTE)/(1-MITTE)),/* drei Zahlen: Stufe 1, Stufe 5, Stufe 10 */halb=z=>st(z,z.KA.werte.fuehrung.breit);/* Zahlen mit {vor, zurueck}: s sagt, wohin er geht */
const mitte=(z,s,o)=>o+1.2-(s?-1:1)*halb(z);/* dort muss die Mitte der Grundstellung sein, damit Fuß s bei o steht (platz in kern.js) */
const zwischen=(f,x)=>f[1]+(f[0]-f[1])*x;
// Welcher Fuß als nächster und wohin? f = wo die Füße stehen [vorn, hinten], letzt = welcher zuletzt dran war (−1 keiner). null = er steht, wo er stehen soll
function naechster(z,s,f,letzt,rest,r){const N=z.KA.schrittvor.gewendet?st(z,ZAHL.nachWende):1,H=halb(z),lang=Math.min(2*H,ZAHL.steht)/* zwei Punkte schmaler als der tiefe Stand der Legende: Sonst rollt beim Anhalten die Ferse zu weit */,ziel=r+rest,soll=[ziel+H-1.2,ziel-H-1.2],vorn=s>0?0:1/* geht voraus */,hin=1-vorn;let k=letzt<0?vorn:1-letzt;
 for(let i=0;i<2;i++,k=1-k){let zu;if(k===vorn){zu=f[hin]+s*(rest?letzt<0&&s>0&&f[0]-f[1]>lang*.8?ZAHL.erst:st(z,weit(s))*N:lang);if(rest&&(zu-soll[k])*s>0)zu=soll[k];if((zu-f[hin])*s<lang*.8)zu=f[hin]+s*lang*.8}
  else{zu=f[vorn]-s*(rest?st(z,eng(s)):lang);if(rest&&(zu-soll[k])*s>0)zu=soll[k]}
  const w=(zu-f[k])*s;if(w>(k===vorn?4.2:rest?6.2:7.5))return{k,zu};/* der andere darf nur einspringen, wenn er nicht gerade erst dran war */if(letzt>=0)return null}return null}
const anteil=(z,S,f)=>{const P=S.s>0?ZAHL.vor:ZAHL.zurueck,g=Math.abs(f[0]-f[1]);return zw(st(z,P.eng),st(z,P.weit),cl((g-8)/16,0,1))};
// Seitlich: erst über den Standfuß, dann hebt sich der andere. kern.js schiebt das Becken im selben Augenblick zur Seite, in dem der Fuß abhebt (F.luft → quer). Das wird hier mitgerechnet und abgezogen, sonst bekommt der ganze Mann bei jedem Schritt einen Stoß
const seitwaerts=(z,S,s,T)=>bogen(S.quer,s<0?0:(s?1:-1)*st(z,ZAHL.seite,S.s),0,T);
// Hebt sich in diesem Bild der Fuß S.k? Beide stehen eine Weile, dann ruft weg() mit F.eile genau in diesem Bild ab. Ohne den Ruf wartete kern.js länger (fuehrung.beide)
const hebtGleich=(z,S)=>S.ph==='wartet'&&!S.irrt&&S.auf+z.dt>=st(z,ZAHL.beide,S.s)-1e-9&&S.ab+z.dt>=(S.frueh||0);
// … oder setzt er in diesem Bild auf?
const setztAuf=(z,s)=>{const q=z.F.luft[s];return q.t+z.dt>=q.d&&(z.M.werk.abdruck(s).p[1]>-1.6||q.t+z.dt>q.d+.12)};
function quer(z,S){const A=z.KA.werte.fuehrung,F=z.F,Q=S.quer||(S.quer={b:0,bv:0,ba:0,q:0,v:0,weg:null}),dt=z.dt,w=st(z,A.wiegt),fs=F.luft[0]&&!setztAuf(z,0)?1:F.luft[1]&&!setztAuf(z,1)?0:!F.luft[0]&&!F.luft[1]&&hebtGleich(z,S)?1-S.k:-1,ruh=.55*Math.sin(z.M.zeit*zw(1.15,.8,z.u)+(z.KA.nr0||0))*w*.55;if(!Q.an){Q.an=1;Q.q=Q.b=ruh}
 if(S.dann&&S.luft>=0&&(S.dann.t-=dt)<=0){seitwaerts(z,S,S.dann.s,S.dann.T);S.dann=null}if(Q.weg)fahre(Q,dt);if(S.ph==='ende')Q.ende=Math.min(1,(Q.ende||0)+dt/.5);else Q.ende=0;
 /* dieselbe Rechnung wie „Gewicht“ in kern.js */const soll=fs>=0?(fs?1:-1)*w*(1-.4*F.geht):ruh;Q.v+=((soll-Q.q)*A.wiegtFeder[0]-Q.v*A.wiegtFeder[1])*dt;Q.q+=Q.v*dt;return(Q.b-Q.q)*(1-sanft(Q.ende))}
// Umkehren: am liebsten mit dem anderen Fuß, der ist frei. Geht das nicht (Füße beisammen), noch einmal mit demselben, den hinteren lässt kern.js aber erst .7 s nach dem Abheben wieder los
const umkehr=(z,S,f,luft,rest,r)=>naechster(z,S.s,f,luft,rest,r)||naechster(z,S.s,f,-1,rest,r),wieLange=(z,S,n,letzt,noch)=>Math.max(st(z,ZAHL.beide,S.s)+.02,n.k&&letzt?.72-S.ab-noch:0);
function plane(z,S,v){S.ab=(S.ab||0)+z.dt;if(S.irrt&&S.ph==='wartet'){/* kern.js hat den Fuß nicht gehoben: nicht weiterfahren, sondern hier stehen bleiben und neu planen */S.ph='wahl';S.irrt=false;S.weg.vb=0;S.zuletzt=-1;S.fehl=(S.fehl||0)+1}const F=z.F,f=[fuss(z,0,v),fuss(z,1,v)],r=laengs(F.r,v),rest=S.w.n<ZAHL.ab?0:S.w.a,luft=F.luft[0]?0:F.luft[1]?1:-1,beide=st(z,ZAHL.beide,S.s)+.02;
 if(S.ph==='neu'){S.b=r+S.hz0;S.bv=tempoL(F.v,v);S.ba=0;S.luft=-1;S.zuletzt=-1;S.ph='wahl';S.t=0}
 if(luft>=0&&S.luft!==luft){const ab=st(z,ZAHL.seitAb,S.s);S.dann={t:F.luft[luft].d*ab,s:luft,T:F.luft[luft].d*(1-ab)+beide};/* abgehoben: Das Becken fährt in einem Zug bis dorthin, wo der nächste Fuß sich hebt */S.luft=luft;S.ph='flug';if(luft&&S.rief)F.luft[1].d=st(z,ZAHL.hinten,S.s)*(F.luft[1].hakt?1.35:1);if(!F.luft[luft].hakt)F.luft[luft].hub*=st(z,ZAHL.hebt);const g=f.slice(),q=F.luft[luft];if(S.k!==luft||S.zu==null){/* kern.js hat selbst einen Fuß versetzt: mitgehen */S.k=luft;S.zu=laengs(q.zu,v);S.f=mitte(z,luft,S.zu)}g[luft]=S.zu;const n=rest&&Math.sign(rest)===S.s?naechster(z,S.s,g,luft,rest,r):null;S.g=g;S.V=S.s*Math.min(st(z,ZAHL.hoechst,S.s),(st(z,weit(S.s))-st(z,eng(S.s)))/2/(q.d+beide));
  if(!n)S.dann.s=-1;if(n)bogen(S,zwischen(g,anteil(z,S,g)),S.V*st(z,(S.s>0?ZAHL.schub.vor:ZAHL.schub.zurueck)[Math.abs(g[0]-g[1])>14?0:1]),q.d+beide);else bogen(S,(g[0]+g[1])/2+1.2+S.hz0,0,q.d+ZAHL.laeuftAus);S.ab=0;S.kehrt=false}
 /* Er will schon zurück, während der Fuß noch fliegt: Das Becken bremst sofort und kehrt um. Bisher wartete es bis zum Aufsetzen, dann hing er eine Drittelsekunde */
 else if(luft>=0&&S.g&&rest&&Math.sign(rest)!==S.s){S.s=Math.sign(rest);S.kehrt=S.gewendet=true;const q=F.luft[luft],n=umkehr(z,S,S.g,luft,rest,r);S.dann=null;if(n){const T=q.d-q.t+wieLange(z,S,n,luft,q.d-q.t);seitwaerts(z,S,1-n.k,T);bogen(S,zwischen(S.g,.5+(n.k?1:-1)*st(z,ZAHL.ueberWende)),S.s*ZAHL.kehrt,T)}}
 else if(luft<0&&S.luft>=0){S.zuletzt=S.luft;S.luft=-1;S.ph='wahl';S.t=0}
 if(luft>=0||S.ph==='wartet'&&(S.t<.35||S.ab<S.frueh)||S.ph==='verlagern'&&S.t<S.warte||S.ph==='ende'&&!rest)return;
 if(S.ph==='verlagern'){S.ph='wartet';S.t=0;return}
 let neu=S.zuletzt<0;const dreht=rest&&Math.sign(rest)!==S.s;if(S.ph==='ende'){S.s=Math.sign(rest);S.zuletzt=-1;neu=true}else if(dreht){/* andere Richtung: erst abfangen */S.s=Math.sign(rest);S.zuletzt=-1;neu=S.gewendet=true}
 const kehrt=S.kehrt&&S.zuletzt>=0;S.kehrt=false;const n=S.fehl>2?null:kehrt?umkehr(z,S,f,S.zuletzt,rest,r):naechster(z,S.s,f,S.zuletzt,rest,r);if(S.fehl>2)S.fehl=0;
 if(!n){S.ph='ende';S.t=0;S.m=(f[0]+f[1])/2+1.2;if(Math.abs(S.weg?S.weg.b-S.m-S.hz0:9)>.5||S.weg.vb)bogen(S,S.m+S.hz0,0,ZAHL.laeuftAus);seitwaerts(z,S,-1,.36);return}
 S.k=n.k;S.zu=n.zu;S.f=mitte(z,n.k,n.zu);S.t=0;S.ph='wartet';
 S.frueh=kehrt&&n.k&&S.zuletzt?.7:0;
 if(neu){/* erst das Gewicht auf den Fuß, der stehen bleibt. Stehen die Füße beisammen, ist es schon fast dort, und kern.js würde sonst selbst einen Schritt einschieben */const nah=Math.abs(Math.abs(f[0]-f[1])-2*halb(z))/2>st(z,z.KA.werte.fuehrung.duldet)-.6;S.warte=nah?(dreht?.32:beide):st(z,dreht?ZAHL.wendet:ZAHL.verlagert,S.s);if(!nah)S.ph='verlagern';seitwaerts(z,S,1-n.k,S.warte+.03);bogen(S,zwischen(f,.5+(n.k?1:-1)*(dreht?st(z,ZAHL.ueberWende):st(z,ZAHL.ueber,S.s)))+(S.hz0||0),0,S.warte+.03)}}

// Wo steht F.r nach diesem Bild? Das Becken ist F.r + huefte, darum muss die Rechnung aus kern.js (ausfall) hier genau gleich laufen
const quint=x=>{x=cl(x,0,1);return x*x*x*(10+x*(-15+6*x))};
function gleich(z,S,r,vr){const A=S.aus1;S.tritt=false;if(!A&&S.ph==='wartet'&&!S.k&&hebtGleich(z,S)&&!z.F.imAusfall()){S.tritt=true;S.aus1={a:r,b:S.f,v0:vr,d:st(z,ZAHL.gleitet,S.s),t:z.dt};S.aus1.p=bahn(S.aus1);return r}
 if(A){A.t+=z.dt;const p=bahn(A),n=r+p-A.p;A.p=p;if(A.t>=A.d-1e-9)S.aus1=null;return n}
 /* sonst: wie „Weg des Beckens“ in kern.js auf F.ziel zu */const F=z.F,A1=z.KA.werte.fuehrung,be=PH.lies.bezug(z.M.K,PH.T.becken),d=plan(z,S,r)-r,w=Math.abs(d);let vm=w<.6?0:Math.min(st(z,ZAHL.tempo,S.s),Math.sqrt(1.3*ZAHL.zieht*w),w*7),fe=0;for(const s of[0,1])if(!F.luft[s]){const a=z.M.K.anker[s],o=a?a.ort:z.M.werk.knoechel(s);fe=Math.max(fe,Math.hypot(o[0]-be[0],o[2]-be[2]))}
 vm*=1-.92*sanft((fe-A1.haengt[0]*(hebtGleich(z,S)?1.3:1))/(A1.haengt[1]-A1.haengt[0]));const q=Math.sign(d)*vm-vr,m=ZAHL.zieht*z.dt;return r+(vr+cl(q,-m,m))*z.dt}
const plan=(z,S,r)=>(S.ph==='wartet'||S.ph==='flug')&&S.f!=null?S.f:S.ph==='ende'?S.m:r;
const bahn=A=>{const x=cl(A.t/A.d,0,1),f=quint(x*.5+.5*sanft(x));return zw(A.a,A.b,f)+A.v0*A.t*(1-x)*(1-x)};
function haltung(z,g){const KA=z.KA,S=KA.schrittvor,F=z.F,v=achse(z.M,S),dt=z.dt;versetze(S,F,v);S.lief=z.M.zeit;if(S.hz0==null)S.hz0=g.huefte[1];S.t+=dt;S.auf=F.luft[0]||F.luft[1]?-dt:(S.auf??9)+dt;S.quer||quer(z,S);/* Hob er sich doch nicht (kern.js lässt denselben Fuß nicht gleich noch einmal los), wird nicht weiter geraten */if(F.luft[0]||F.luft[1])S.irrt=S.erwartet=false;else if(S.erwartet)S.irrt=true;plane(z,S,v);S.erwartet=hebtGleich(z,S);if(S.weg)fahre(S,dt);const qu=quer(z,S);
 const r=gleich(z,S,laengs(F.r,v),tempoL(F.v,v));return{gewicht:.5,huefte:[qu,S.b-r],...deckung(z,g,S)}}
// Deckung im Schritt: dieselbe Haltung wie im Stand, aber ohne das, was kampf.js je Schritt neu an Hüfte, Schultern und Händen anstößt. Klinge und Blick bleiben ruhig auf dem Gegner.
// Dazu der Mann selbst: Er legt sich in den Weg, Hüfte und Schultern drehen mit den Beinen gegeneinander. Der Tölpel steht steif, sackt in jeden Schritt und nickt, die Legende gleitet auf einer Höhe
function deckung(z,g,S){const F=z.F,b=1-z.u,H=S.H0||(S.H0={tief:g.tief,becken:g.becken.slice(),brust:g.brust.slice(),handR:g.handR.slice(),handL:g.handL.slice(),klinge:g.klinge.slice()});
 S.e=cl((S.e||0)+(S.ph==='ende'?-z.dt/.45:z.dt/.35),0,1);const e=sanft(S.e);
 /* spreiz: 0 = Füße beisammen, 1 = weit auseinander, läuft weich mit dem Fuß in der Luft */if(S.spreiz==null)S.spreiz=S.sp0=.5;const s=F.luft[0]?0:F.luft[1]?1:-1;if(s>=0){if(S.spFuss!==s){S.spFuss=s;S.sp0=S.spreiz;S.spZu=cl((Math.abs(S.g[0]-S.g[1])-8)/17,0,1)}S.spreiz=zw(S.sp0,S.spZu,sanft((F.luft[s].t+z.dt)/F.luft[s].d))}else if(S.spFuss!=null&&S.spFuss>=0){S.spreiz=S.spZu;S.spFuss=-1}
 S.neigt=S.neigt||0;S.nv=S.nv||0;S.nv+=(((S.ph==='ende'?0:S.s)-S.neigt)*60-S.nv*15.5)*z.dt;S.neigt+=S.nv*z.dt;
 const w=(S.spreiz-.5)*2*e,n=S.neigt,vor=zw(st(z,ZAHL.lehnt.zurueck),st(z,ZAHL.lehnt.vor),n*.5+.5)*e,dr=st(z,ZAHL.dreht)*w;
 const becken=[H.becken[0]+dr,H.becken[1]+vor*.35,H.becken[2]],brust=[H.brust[0]-dr*1.7,H.brust[1]+vor*.65+.02*b*w,H.brust[2]];
 return{tief:zw(H.tief,tief(z,S)-st(z,ZAHL.sackt,S.s)*w,e),becken,brust,kopf:[-(becken[0]+brust[0])*.92,g.kopf[1]-vor*.7+ZAHL.nickt*b*w,0],handR:hand(z,S,0,H.handR),handL:hand(z,S,1,H.handL),klinge:H.klinge}}
// Die Hand soll am Ort bleiben, während der Körper anfährt, bremst und das Gewicht wechselt. Der Arm ist weich, darum hält er vorausschauend dagegen und bremst sein Pendeln
function hand(z,S,s,h){const K=z.M.K,T=PH.T,q=PH.qk(PH.qa(0,1,0,z.M.blick)),b=PH.lies.bezug(K,T.brust),p=PH.qd(q,PH.lies.punkt(K,s?T.unterarmL:T.unterarmR,[0,14,0]).map((v,c)=>v-b[c])),alt=S.hand||(S.hand=[]),v=alt[s]?p.map((c,i)=>(c-alt[s][i])/z.dt):[0,0,0];const va=S.handv||(S.handv=[]),dv=va[s]?v.map((c,i)=>(c-va[s][i])/z.dt):[0,0,0];va[s]=v;alt[s]=p;const a=[S.quer.ba||0,0,S.ba||0],e=sanft(S.e||0);return h.map((c,i)=>c+e*(cl(a[i]*(i?ZAHL.stemmtVor:ZAHL.stemmt)[s],-1.5,1.5)-cl((v[i]+dv[i]*ZAHL.eher)*st(z,ZAHL.haelt[s],S.s),-2,2)))}
function weg(z,F){const S=z.KA.schrittvor;if(!S)return;const v=achse(z.M,S),r=laengs(F.r,v);const q=plan(z,S,r);S.rief=hebtGleich(z,S);if(S.rief)F.eile=1;if(S.tritt){/* der vordere Fuß bekommt seine eigene Dauer, so gleitet er ruhiger */F.ausfall([F.r[0]+v[0]*(S.f-r),F.r[1]+v[1]*(S.f-r)],st(z,ZAHL.gleitet,S.s))}
 if(S.ph==='ende'&&Math.abs(q-r)<.8&&S.t>ZAHL.gibtAb)S.aus=true;
 F.ziel=[F.r[0]+v[0]*(q-r),F.r[1]+v[1]*(q-r)];F.tempo=st(z,ZAHL.tempo,S.s);F.zieht=ZAHL.zieht}
W.KD_BEWEGUNG.zug('kampfschritt',{rang:8,weich:.2,gilt,haltung,weg});

// ══════ Prüfstand ══════ (Anleitung oben in pruefstand.js)
const RUHT=50,geht=(o,vor,L)=>(Q)=>{const q=Q.duell(o,{d:vor[0],vor:vor[1]}),A=q.leute[0];q.leute[1].KA.steh=1;let i=-40;const s0=q.schritt;for(const l of q.leute){l.KA.steh=1;l.KA.kampfschritt=true}for(let k=0;k<RUHT;k++)s0();/* Beim Hinstellen schwingt der Schwertarm noch eine gute halbe Sekunde nach. Das gehört nicht zum Schritt, darum steht er hier länger, bevor gemessen wird */const r0=[A.M.K.X[0],A.M.K.X[2]],b=A.M.blick;q.schritt=()=>{const t=i/60;i++;let w=null;for(const[ab,x]of L)if(t>=ab)w=x;for(const A of q.leute){/* der Gegner hält wie in 2D den Abstand und geht mit */const F=A.KA.fu;if(w==null||!F.da){A.KA.geht=null;A.KA.steh=1}else{A.KA.steh=0;const r=F.r;A.KA.geht=w?{ziel:[r[0]+Math.sin(b)*w*60,r[1]+Math.cos(b)*w*60],tempo:34}:{ziel:r.slice(),tempo:34}}}s0()};return q};
const PRUEF={vor:{schritt:'BF4b',drei:(Q,o)=>geht(o,[90,-26],[[.4,1],[2.4,0]])(Q)},rueck:{schritt:'BF4b BF7a',drei:(Q,o)=>geht(o,[90,26],[[.4,-1],[2.4,0]])(Q)},
 /* vor, mitten im Schritt zurück, anhalten, noch einmal kurz vor. Die 2D-Bahn dazu steht als Text hier, weil pruefstand-2d.js sie nicht kennt */wechsel:{schritt:'BF4b',titel:'Vor, zurück, halt, vor',art:'geht',dauer:5.4,zwei:{bahn:'wechsel',d:78,skript:"(()=>{const L=[[0,0],[.4,0],[.6,34],[1.5,34],[1.9,-34],[2.8,-34],[3,0],[3.6,0],[3.8,34],[4.5,34],[4.7,0]];BF2D.BAHN.wechsel=t=>{let s=0;for(let i=1;i<L.length;i++){const[a,v]=L[i-1],[e,w]=L[i],h=e-a,x=Math.max(0,Math.min(h,t-a));s+=v*x+(w-v)*x*x/2/h}return[s,0,t>.4&&t<1.7||t>3.6&&t<4.65?'move':t>=1.7&&t<2.95?'retreat':'guard',1]};return()=>0})()"},drei:(Q,o)=>geht(o,[90,-10],[[.4,1],[1.7,-1],[2.8,0],[3.6,1],[4.5,0]])(Q)}};
if(node)module.exports={ZAHL,pruef:PRUEF};else W.BFPRUEF&&W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
