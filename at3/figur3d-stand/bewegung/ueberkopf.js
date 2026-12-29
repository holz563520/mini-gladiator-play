// WAS DIE DATEI TUT: BF17 (BEWEGUNG3D_FAHRPLAN.md), VORABFASSUNG vor dem Muster BF4: der Überkopfschlag (overhead) mit dem Gladius in drei Ausführungen: 0 Scheitelhieb, 1 Stampfer, 2 Kreishieb. Ausholen streckt den ganzen Mann, der Schlag zieht den Rumpf nach vorn, die Füße bleiben dabei stehen (nur der Stampfer setzt den vorderen Fuß). Vorlage: dist/natur/schwert.js (FS20), Könnerstufen dist/koennen-stufen.js (KS3).
// Zum Verstellen: nur den Block SCHRAUBEN. Anfang und Ende kommen aus der Haltung g des Kerns, ändert sich die Grundstellung, passt der Schlag von selbst weiter. Gerufen wird er wie bisher mit KA.greife('overhead',{form:0|1|2,ziel}).
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG,P=node?require('../physik.js'):W.KD3PHYSIK,{qm,qa,qs,cl}=P;W.KD_BEWEGUNG=B;
// ══════ SCHRAUBEN ══════ Alle Zahlen des Schlags. Drei Werte gelten für Stufe 1, 5 und 10 (dazwischen gemischt), eine einzelne Zahl für alle. Zeiten in Millisekunden der Schlaguhr (Treffer = 600, vor dem Treffer wartet die Uhr, bis er nah genug ist), Winkel im Bogenmaß, Maße in Figurenpunkten (42 = ein Meter). Alles Vorschläge
const SCHRAUBEN={
 // ── Tempo ──
 gehoben:[290,262,240],      // Ausholen: dann ist die Hand vor der Stirn
 oben:[405,385,365],         // Ausholen: dann ist er ganz gestreckt
 umkehr:[420,440,420],       // so lange bleibt er oben. Der Anfänger zögert, der Könner lädt nur kurz
 schwung:[510,515,510],     // dann ist der Arm schon vorn, die Klinge liegt noch hinter der Hand: Erst kommt der Unterarm, dann die Klinge
 durch:[680,675,670],        // dann ist die Klinge unter der Hüfte des Gegners
 unten:[830,790,740],        // dann ist sie am tiefsten
 haengt:.45,                 // bleibt die Klinge nach dem Treffer so weit hinter dem Schwung zurück (Bogenmaß), liegt sie auf oder steckt …
 loestNach:.07,              // … dann merkt er es nach so viel Sekunden
 loestTempo:1.7,             // … und zieht sie so viel schneller zurück
 sitzt:{hand:[-6,23,11],klinge:1.4,dauer:[.2,.15,.15],zurueck:[.5,.44,.38]}, // hat der Schlag gesessen oder wurde er aufgefangen, drückt er nicht weiter: In „dauer“ Sekunden zieht er Hand und Klinge (Winkel) dorthin und in „zurueck“ Sekunden in die Deckung. Sonst löst sich die Klinge ruckartig und peitscht durch das eigene Bein
 ende:[1330,1200,1060],      // Rückweg: dann steht er wieder in der Deckung
 rumpfEnde:[1000,980,940], // … und so früh steht der Rumpf schon wieder gerade
 vorhalt:70,                 // so viel eher bekommt der Arm sein Ziel, weil Arm und Klinge Masse haben
 huefteVor:[10,55,85],       // Kraft vom Boden: so viel eher als der Arm kommt die Hüfte (Anfänger schlagen alles auf einmal)
 schulterVor:[5,30,45],      // … und die Schulter
 // ── Ausholen: strecken ──
 streckt:[.7,.5,1],          // so tief ist er oben noch in den Knien (0 = ganz gestreckt)
 lehnt:[-.32,-.27,-.16],     // so weit lehnt der Rumpf oben zurück
 huefteZurueck:[-2.5,-2.5,-2],// so weit geht das Becken dabei nach hinten
 gewichtOben:[.36,.36,.4],   // Gewicht oben: unter .5 liegt es auf dem hinteren Fuß
 rumpfMehr:[1,1,1.35],       // … je Ausführung so viel mehr: Beim Kreishieb geht die Brust weiter mit
 drehtAuf:[-.22,-.3,-.34],   // so weit dreht die Schulter beim Ausholen auf
 // ── Schlag: der Rumpf zieht nach vorn ──
 beugt:[.36,.33,.3],         // so weit ist der Rumpf im Treffer nach vorn gebeugt
 beugtNach:[.5,.44,.32],    // so weit fällt er danach nach. Der Anfänger fällt hinterher, der Könner fängt sich
 beckenBeugt:.4,             // dieser Teil der Beuge kommt aus der Hüfte, der Rest aus dem Rücken
 huefteVorn:[5,6,6.5],       // so weit schiebt sich das Becken über den vorderen Fuß
 gewichtVorn:[.66,.64,.62],  // Gewicht im Treffer
 setztSich:[2.4,2.8,3.4],      // so tief setzt er sich in den Schlag hinein
 setztNach:[4.6,4.4,4],        // … und danach
 drehtZu:[.12,.18,.22],      // so weit dreht die Schulter im Treffer nach vorn
 // ── Kopf und freie Hand ──
 blick:[.75,.9,.97],         // so gut bleibt der Blick beim Gegner (1 = ganz ruhig)
 freiOben:[[12,-9,9],[11,-3,10],[9,2,10]],   // freie Hand beim Ausholen: Der Anfänger reißt sie hoch, der Könner hält sie vor der Brust
 freiUnten:[[15,3,-3],[13,6,-1],[10,7,4]],   // … im Schlag zieht sie gegen
 // ── Füße ──
 ferse:[.62,.6,.6],           // so weit ist die hintere Ferse im Schlag gehoben (Bogenmaß), bevor das Knie nach vorn geht
 ferseGeht:[.63,.5,.4],      // … schon beim Herantreten
 wartet:.45,                 // so lange (s) wartet die Schlaguhr höchstens, bis beide Füße stehen. Die Klinge steht dabei nicht: Er holt so langsam aus, dass sie erst oben ankommt, wenn die Füße stehen
 fliesst:12,                 // so schnell passt er das Tempo des Ausholens an die Füße an (je Sekunde). Größer: genauer, kleiner: weicher
 passt:4,                    // stehen die Füße so genau auf ihrem Platz (Punkte), setzt er sie nicht mehr um
 stelltSich:9,               // so schnell stellt er das Becken über die stehenden Füße, bevor er zuschlägt (je Sekunde). Darum muss er im Schlag nicht mehr treten
 fussHinten:[0,0,0],      // Grad: so viel weniger steht der hintere Fuß dabei auswärts, sonst knickt sein Knöchel
 // ── Zielen ── Die ganze Bahn der Hand rückt zur Seite, damit die Klinge die Stelle trifft
 zielt:[14,14,14,2],       // Punkte: höchstens so weit seitlich, in der Höhe, zurück, nach vorn. Nach vorn wenig: Wer rechtzeitig zurückspringt, dem fährt die Klinge vorbei
 // ── Stampfer ──
 stampft:[15,14,12],          // so hoch hebt der Stampfer den vorderen Fuß
 hebtLang:[.42,.42,.36],     // so lange (s) ist der Fuß dabei in der Luft
 setztAuf:520,               // dann steht er wieder (Schlaguhr): in dem Augenblick, in dem die Klinge trifft
 stampftWeit:[.4,.45,.6],    // so viel vom vollen Ausfallschritt tritt er dabei nach vorn, weiter knickt der hintere Knöchel
 // ── Führung des Arms ── kampf.js löst die Armgelenke für den ganzen Schlag, dann pendelt der Arm beim Ausholen und danach
 bremstAuf:[14,15,16],          // so stark bremsen die Gelenke beim Ausholen (1 = gar nicht extra)
 bremstSchlag:[10,24,24],      // … im Schlag. Mehr: geführter und weniger wuchtig, weniger: der Arm peitscht über seine Grenze
 bremstZurueck:[20,22,24],    // … nach dem Treffer und auf dem Rückweg. 
 bremstFrei:[24,24,24],         // … an der freien Hand, immer
 haeltAuf:[2.2,2.6,3],       // so viel mehr Kraft hält den Arm über dem Kopf
 kraftSchlag:[1,1,.9],       // … im Schlag selbst. Bestimmt die Wucht: so gewählt, dass er nicht viel härter trifft als vorher (siehe Zettel) und ein Block noch hilft
 haeltZurueck:[1,1,1],   // … und führt ihn zurück in die Deckung
 // ── Geführte Arme ── wie beim Hieb (muster-hieb.js): g zieht zurück auf die Bahn, d bremst das Pendeln, hoechst (Bogenmaß): mehr wollen bringt keine Kraft mehr. Erst Waffenarm, dann freier Arm
 arm:[{g:.8,d:.04,hoechst:.5},{g:.6,d:.03,hoechst:.5}],
 fuehrtArm:[.5,0,.25],          // so sehr beim Ausholen, im Schlag, danach (0 = frei, nur die Muskeln)
 schneide:[8,.5,3.5],          // die Hand dreht die Schneide in die Flugrichtung: so schnell (je Sekunde), höchstens so weit (Bogenmaß), voll ab so viel Tempo (m/s)
 // ── Fester Griff (BF17-4) ── Die Klinge bleibt auf der Daumenseite der Faust. Gerechnet am wirklichen Unterarm, denn kern.js und physik.js kennen keine Grenze für das Handgelenk. Alle Werte als Anteil der Klingenlänge
 griff:{ueber:.15,quer:[-.04,.02],ab:.4,knick:-.1,voraus:1}, // so weit darf die Spitze über den gestreckten Arm hinaus (gerade / seitlich abgewinkelt vor und nach dem Treffer, dazwischen gleitend bis ab), so weit darf sie zurückknicken (Kosinus: −.1 = 96 Grad), so viele Bilder schaut die Hand voraus
 // ── Weg der Waffenhand und Klinge je Ausführung ── [Zeit, Hand [links, unten, vorn] von der Brustmitte, Winkel der Klinge (0 vorn, -1.57 oben, -2.5 hinten oben, 1.57 unten), Ellbogen, eigene Schräge der Ebene]
 kippt:[.14,.105,.17],       // so schräg liegt die Schlagebene je Ausführung (0 = senkrecht)
 // Der Oberarm bleibt vorn oben und der Ellbogen zeigt nach vorn, nur so bleibt die Schulter in ihrer Grenze. Hinter den Kopf fällt die Klinge aus dem Handgelenk, nie die Hand
 wege:[
  [['gehoben',[-10,-14,14],-1.6,[-.4,.5,.8]],['oben',[-9,-23,12],[-2.42,-2.3,-2.05],[-.25,.2,.95]],['umkehr',[-8,-24,12],[-2.65,-2.5,-2.25],[-.25,.2,.95]],['schwung',[-8,-15,17.7],[-1.75,-1.85,-1.95],[-.35,.4,.85]],['treffer',[-7,-1,23.7],-.45,[-.4,.9,.1]],['durch',[-6,12,20.7],[.95,.95,.85],[-.9,.5,0]],['unten',[-5,19,17],[1.25,1.2,1.05],[-1,.2,-.2]]],
  [['gehoben',[-10,-12,14],-1.4,[-.4,.5,.8]],['oben',[-9,-23,12],[-2.35,-2.25,-2],[-.25,.2,.95]],['umkehr',[-8,-24,12],[-2.6,-2.45,-2.2],[-.25,.2,.95]],['schwung',[-8,-15,17.7],[-1.75,-1.85,-1.95],[-.35,.4,.85]],['treffer',[-7,-1,23.7],-.45,[-.4,.9,.1]],['durch',[-6,12,20.7],[.95,.95,.85],[-.9,.5,0]],['unten',[-5,19,17],[1.25,1.2,1.05],[-1,.2,-.2]]],
  [[.4,[-14,1,16],.7,[-.6,.7,-.2],-2.1],[.7,[-16,-7,14],1.6,[-.5,.7,.3],-2.1],[1,[-14,-17,12],2.5,[-.3,.5,.8],-2.1],['oben',[-9,-24,11],[3.5,3.6,3.8],[-.25,.35,.9]],['umkehr',[-8,-24,12],[3.6,3.75,4],[-.25,.2,.95]],['schwung',[-8,-15,17.7],[4.53,4.43,4.33],[-.35,.4,.85]],['treffer',[-7,-1,23.7],5.833,[-.4,.9,.1]],['durch',[-6,12,20.7],[7.23,7.23,7.13],[-.9,.5,0]],['unten',[-5,19,17],[7.53,7.48,7.33],[-1,.2,-.2]]]]};
// ══════ Ab hier keine Zahl, die das Aussehen bestimmt ══════
const S=SCHRAUBEN,TREFFER=600,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},misch=(a,b,u)=>Array.isArray(a)?a.map((v,i)=>v+(b[i]-v)*u):a+(b-a)*u;
const je=(w,st)=>Array.isArray(w)?st<=5?misch(w[0],w[1],(st-1)/4):misch(w[1],w[2],(st-5)/5):w;
const lage=(w,tau)=>qm(qa(0,0,1,-tau),qm(qa(1,0,0,Math.PI/2-w),qa(0,1,0,Math.PI/2)));/* wie KD4KAMPF.lageKlinge */
// Baut einmal je Schlag die Schlüsselbilder: erst der Körper, dann der Arm. G0 = Grundstellung, aus der er kommt
function plane(i,st,G0){const v=k=>je(S[k],st),t={gehoben:v('gehoben'),oben:v('oben'),umkehr:v('umkehr'),schwung:v('schwung'),treffer:TREFFER,durch:v('durch'),unten:v('unten'),ende:v('ende')};t.halt=TREFFER*.54/* so lange er ausholt, steht die Schlaguhr hier: erst danach zählt er für kampf.js und die Messung als im Schlag */;t.start=t.umkehr-S.vorhalt/* der Arm bekommt sein Ziel so viel eher: Hier beginnt der Schlag wirklich */;const n0=G0.becken[1]+G0.brust[1],auf=v('drehtAuf')*S.rumpfMehr[i],zu=v('drehtZu')*S.rumpfMehr[i],bb=S.beckenBeugt;
 const koerper=(n,dreh,tief,gewicht,z,frei)=>{const be=[dreh*.45,n*bb,0],br=[dreh*.55,n*(1-bb),0],k=v('blick');return{tief,gewicht,huefte:[0,z],becken:be,brust:br,kopf:[-dreh*k,-n*k,0],handL:frei}};
 const oben=koerper(v('lehnt'),auf,v('streckt'),v('gewichtOben'),v('huefteZurueck'),v('freiOben')),treff=koerper(v('beugt'),zu,v('setztSich'),v('gewichtVorn'),v('huefteVorn'),v('freiUnten')),nach=koerper(v('beugtNach'),zu,v('setztNach'),v('gewichtVorn'),v('huefteVorn'),v('freiUnten')),nur=h=>Object.fromEntries(['tief','gewicht','huefte','becken','brust','kopf','handL'].map(k=>[k,h[k]]));
 const L=[[0,nur(G0)],[t.oben,oben],[t.umkehr,oben],[TREFFER,treff],[t.unten,nach],[v('rumpfEnde'),nur(G0)]];
 const A=[[0,{handR:G0.handR,polR:G0.polR,klinge:G0.klinge}],...S.wege[i].map(([z,h,w,p,q])=>[typeof z==='number'?z*t.gehoben:t[z],{handR:h,polR:p,klinge:lage(je(w,st),q??S.kippt[i])}]),[t.ende,{handR:G0.handR,polR:G0.polR,klinge:G0.klinge}]];
 return{L,A,t,hand:B.kurve(A,TREFFER).handR}}
// Eingriffe nur für diesen Mann und nur, solange er wirklich diesen Schlag führt. Fällt er oder tut er etwas anderes, gilt sofort wieder alles wie sonst. Gehört eigentlich in den Kern (Zettel pruef/bf17.json)
function richteEin(M,KA,F){if(KA.ueberkopfDa)return;KA.ueberkopfDa=true;const K=M.K,an=()=>{const s=KA.ueberkopf;return s&&!s.fertig&&M.modus==='steht'&&M.zeit-s.zeit<.02?s:null};
 // Muskeln: läuft nach kampf.js in jedem Bild. Halten und bremsen, solange der Arm geführt wird
 const muskeln=KA.muskeln;KA.muskeln=()=>{muskeln();const s=an();if(!s)return;for(const n of['schulterR','ellbogenR']){const k=P.G[n];K.locker[k]=Math.max(K.locker[k],s.arm);K.kraft[k]*=s.haelt}for(const n of['schulterL','ellbogenL'])K.locker[P.G[n]]=s.frei};
 // Richtung des hinteren Fußes
 let werte=KA.werte,eigen=null,von=null;Object.defineProperty(KA,'werte',{enumerable:true,configurable:true,set(v){werte=v},get(){if(!an())return werte;if(von!==werte){von=werte;eigen={...werte,stand:{...werte.stand,dreh:[werte.stand.dreh[0],werte.stand.dreh[1]+je(S.fussHinten,M.stufe)]}}}return eigen}});
 // Die Füße stehen im Schlag: kein Ausfallschritt, nur der Stampfer tritt. Der Weg nach vorn kommt aus Hüfte und Rumpf
 const ausfall=F.ausfall;F.ausfall=(z,t)=>{const s=an();if(!s)ausfall(z,t);else if(s.i===1){const w=je(S.stampftWeit,M.stufe),q=F.luft[1],d=je(S.hebtLang,M.stufe)+(q?Math.max(0,q.d-q.t):0);s.tritt=M.zeit+d;ausfall(z.map((v,c)=>F.r[c]+(v-F.r[c])*w),d)}}}
// Wie lange dauert es noch, bis er zuschlagen kann? Weg, Füße in der Luft und Füße, die noch nachkommen müssen
const paar=(L,u)=>L[0]+(L[1]-L[0])*u,sek=(ms,t)=>ms/1000/t.tempo;
function restzeit(z,s,t){const{KA,F,M}=z,A=KA.werte.fuehrung,u=KA.u,U=s.p.t.start,D=paar(A.dauer,u),nah=A.ausfall.overhead*.85,w=t.los?0:Math.max(0,(t.rest??0)-nah),r=F.r,e=w&&t.hin?[0,1].map(c=>r[c]+(t.hin[c]-r[c])/Math.max(1e-6,t.rest)*w):r;
 if(t.los&&s.i===1&&s.tritt)return Math.max(sek(s.p.t.halt-t.ms,t),s.tritt-sek(S.setztAuf-U,t)-M.zeit);
 let n=0;for(const f of[0,1]){const q=F.luft[f],a=M.K.anker[f];const o=q?q.zu:a&&a.ort;if(q)n+=Math.max(0,q.d-q.t);if(o){const p=F.platz(f,e);if(Math.hypot(p[0]-o[0],p[2]-o[2])>paar(A.duldet,u)+(q?2:0))n+=t.los||q?D*.72/* der letzte Schritt ist eilig */:D+paar(A.beide,u)}}
 if(t.los)return Math.max(sek(s.p.t.halt-t.ms,t),n);
 const halt=TREFFER*KA.werte.schritt.lauert,ta=w/(paar(A.tempo.kommt,u)*(.35+.65*KA.I.tempo)*A.anlauf);
 return Math.max(ta,n-.4*D,sek(halt-t.ms,t))+(s.i===1?je(S.hebtLang,M.stufe)-sek(S.setztAuf-U,t):sek(s.p.t.halt-halt,t))}
// Er holt genau so schnell aus, wie die Füße brauchen: Die Klinge kommt oben an, wenn er steht, und läuft ohne Halt in den Schlag
function holtAus(z,s,t){const U=s.p.t.start,dt=z.dt,R=restzeit(z,s,t),will=cl((U-s.ms)/1000/Math.max(R,dt),0,2.4);s.v=(s.v||0)+(will-(s.v||0))*(1-Math.exp(-S.fliesst*dt));s.ms=Math.min(U,s.ms+s.v*dt*1000);
 if(t.ms>=s.p.t.halt){const bereit=R<=dt*1.01;s.wart=(s.wart||0)+dt;if(bereit&&s.ms>=U-4||s.wart>S.wartet){s.los=true;t.ms=s.ms=U}else t.ms=s.p.t.halt}}
// Geführter Arm, dieselbe Rechnung wie in muster-hieb.js (BF4d): schaut, wie Schulter und Ellbogen wirklich stehen, und spannt mehr oder weniger an. Die Höchstkraft bleibt
const{T:TE,G:GE,lies,qd,qk,qr,qv,qR,RAD}=P,add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v};
const ARM=14,gelenke=(p,pol)=>{const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},ort=(q,b)=>({p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])});
const fuehre=(z,S1,s,o,e)=>{const n=s?'L':'R',fu=S.arm[s],M=z.M,K=M.K,qb=lies.q(K,TE.brust),br=lies.bezug(K,TE.brust),sc=lies.punkt(K,TE.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S1['arm'+n],qo=lies.q(K,TE['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,GE['ellbogen'+n]).beuge*RAD;S1['arm'+n]=soll;if(!a||e<=0)return;
 const W=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(W(TE['oberarm'+n]),W(TE.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(W(TE['unterarm'+n]),W(TE['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fu.g),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fu.g+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst),v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4)),f=1-Math.exp(-(z.tat?60:30)*z.dt),Z=M.Z,p=add(Z.hand[s],sub(v.p,Z.hand[s]),1/f),pol=add(Z.pol[s],sub(v.pol,Z.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=o['hand'+n].map((x,i)=>misch(x,h[i],e));o['pol'+n]=o['pol'+n].map((x,i)=>misch(x,pol[i],e))};
// Die Hand dreht die Schneide dorthin, wohin die Klinge wirklich fliegt (N11)
const richteSchneide=(z,s,h)=>{const K=z.M.K,q=lies.q(K,13),Y=qd(q,[0,1,0]),X=qd(q,[1,0,0]),r=Y.map(v=>v*(z.KA.klinge.schlag-z.KA.klinge.sp)),v=add([0,1,2].map(c=>K.V[39+c]),kreuz([0,1,2].map(c=>K.O[39+c]),r)),w=sub(v,Y.map(c=>c*dot(v,Y))),n=len(w),[ra,hoch,voll]=S.schneide,a=Math.atan2(dot(kreuz(X,w),Y),dot(X,w)),da=(s.los||s.i===2&&s.ms>s.p.t.gehoben*.5)&&s.ms<TREFFER&&Math.abs(a)<2.2?sanft(n/42.3/voll-.4):0;
 s.roll=cl((s.roll||0)*(da?1:Math.exp(-14*z.dt))+cl(a,-1,1)*da*ra*z.dt,-hoch,hoch);if(s.roll)h.klinge=qm(h.klinge,qa(0,1,0,s.roll))};
// Fester Griff: begrenzt das Ziel der Klinge auf das, was die Hand am wirklichen Unterarm kann. Der Ellbogen beugt nach +z des Unterarms, dort ist der Daumen
const festerGriff=(z,k,nach=1)=>{const G=S.griff,K=z.M.K,U=TE.unterarmR,w=[0,1,2].map(c=>K.O[3*U+c]*z.dt*G.voraus),u=qm(qv(w),lies.q(K,U)),b=qm(qk(u),qm(qa(0,1,0,z.M.blick),k)),r=qd(b,[0,1,0]);let[x,y,t]=r;
 const quer=misch(G.quer[0],G.quer[1],nach),tief=-(quer+(G.ueber-quer)*cl(1-Math.abs(x)/G.ab,0,1));if(t<tief){/* knapp daneben: zur Seite. Nach dem Treffer weit daneben: Die Klinge streckt sich in den Arm, sonst klappt sie quer weg */const f=nach*sanft((-t/Math.hypot(x,t)-.3)/.5),q=1-tief*tief,seit=cl(x,-Math.sqrt(q),Math.sqrt(q)),grad=x*Math.min(0,tief)/t,m=(a,b)=>a+(b-a)*f;y=m((y<0?-1:1)*Math.sqrt(Math.max(0,q-seit*seit)),Math.sqrt(Math.max(0,q-grad*grad)));x=m(seit,grad);t=tief;const n=Math.hypot(x,y,t);x/=n;y/=n;t/=n}
 if(y<G.knick){const n=Math.hypot(x,t)||1,f=Math.sqrt(1-G.knick*G.knick)/n;x*=f;t*=f;y=G.knick}
 const n=[x,y,t],a=kreuz(r,n),l=len(a);return l<1e-6?k:qm(qk(qa(0,1,0,z.M.blick)),qm(u,qm(qa(a[0]/l,a[1]/l,a[2]/l,Math.atan2(l,dot(r,n))),b)))};
const gilt=z=>{const KA=z.KA,s=KA.ueberkopf;if(z.schlag)return z.schlag.art==='overhead'?z.tat.nr:false;/* Der Rückweg gehört noch dazu, wenn kampf.js den Schlag schon abgehakt hat */return!z.tat&&s&&!s.fertig&&s.ms>=TREFFER/* wer den Schlag abbricht (Finte), schlägt nicht in die Luft */&&z.M.zeit-s.zeit<.05?s.nr:false};
function haltung(z,g){const{M,KA,F,dt}=z,t=z.schlag;let s=KA.ueberkopf;if(t&&(!s||s.nr!==z.tat.nr)){richteEin(M,KA,F);s=KA.ueberkopf={nr:z.tat.nr,i:t.i,p:plane(t.i,M.stufe,g),ms:0,ab:M.zeit,tempo:t.tempo,arm:1,frei:1,haelt:1,fertig:false}}s.zeit=M.zeit;
 if(t&&t.ms<=TREFFER){if(!s.los)holtAus(z,s,z.tat);if(s.los)s.ms=z.tat.ms}else s.ms=Math.max(TREFFER,s.ms+dt*1000*s.tempo);
 if(s.ms>TREFFER&&!s.loest&&!s.sitzt&&s.soll){/* Er drückt nicht weiter, wenn die Klinge aufliegt, sondern zieht sie zurück */const a=P.lies.q(M.K,13),b=qm(qa(0,1,0,M.blick),s.soll),x=P.qd(a,[0,1,0]),y=P.qd(b,[0,1,0]),w=Math.acos(cl(x[0]*y[0]+x[1]*y[1]+x[2]*y[2],-1,1));s.hing=w>S.haengt?(s.hing||0)+dt:0;if(s.hing>S.loestNach)s.loest=true}
 if(s.loest){s.eil=Math.min(1,(s.eil||0)+dt/.08);s.ms+=dt*1000*s.tempo*(S.loestTempo-1)*s.eil}
 const T=s.p.t,ms=s.ms,x=1-sanft((ms-TREFFER)/300),vh=S.vorhalt*sanft(ms/200)*x,hv=je(S.huefteVor,M.stufe)*x,sv=je(S.schulterVor,M.stufe)*x;
 {const los=sanft((ms+vh-T.umkehr)/40),aus=sanft((ms-T.durch)/60),geht=(auf,schlag,zu)=>misch(misch(je(auf,M.stufe),je(schlag,M.stufe),los),je(zu,M.stufe),aus);s.arm=geht(S.bremstAuf,S.bremstSchlag,S.bremstZurueck);s.haelt=geht(S.haeltAuf,S.kraftSchlag,S.haeltZurueck);s.frei=je(S.bremstFrei,M.stufe);const F3=S.fuehrtArm;s.fuehrt=misch(misch(F3[0],F3[1],los),F3[2],aus)*sanft(ms/80)}
 const h={...B.kurve(s.p.L,ms+vh*.6,{becken:hv,huefte:hv,gewicht:hv,tief:hv,brust:sv}),...B.kurve(s.p.A,ms+vh)};
 if(t&&z.tat.aus&&!s.sitzt){const K=M.K,q=qk(qa(0,1,0,M.blick));s.sitzt={zeit:0,handR:qd(q,sub(lies.punkt(K,TE.unterarmR,[0,14,0]),lies.bezug(K,TE.brust))),klinge:qm(q,lies.q(K,13))}}
 if(s.sitzt){const Z=S.sitzt,a=s.sitzt,d=je(Z.dauer,M.stufe),G=s.p.A.at(-1)[1];a.zeit+=dt;const r=B.mische(B.mische({handR:a.handR,klinge:a.klinge},{handR:Z.hand,klinge:lage(Z.klinge,S.kippt[t?t.i:s.i])},sanft(a.zeit/d)),{handR:G.handR,klinge:G.klinge},sanft((a.zeit-d*.8)/je(Z.zurueck,M.stufe))),f=sanft(a.zeit/.05);h.handR=misch(h.handR,r.handR,f);h.klinge=P.qs(h.klinge,r.klinge,f)}
 else if(z.zielt){const L=S.zielt,k=s.p.hand;h.handR=h.handR.map((v,i)=>v+cl(z.zielt.hand[i]-k[i],-L[i],i===2?L[3]:L[i])*z.zielt.e)}
 h.klinge=festerGriff(z,h.klinge,sanft((ms-TREFFER+40)/40));richteSchneide(z,s,h);s.soll=h.klinge;
 /* Erst wenn kampf.js den Schlag abgehakt hat, ist g die echte Deckung */if(!t){s.m=Math.min(1,(s.m||0)+dt/.2);const m=B.mische(h,g,sanft(Math.min(s.m,(ms-T.unten)/(T.ende-T.unten))));if(ms>=T.ende&&s.m>=1)s.fertig=true;const e=s.fuehrt*(1-s.m);fuehre(z,s,0,m,e);fuehre(z,s,1,m,1-s.m);m.klinge=festerGriff(z,m.klinge);return m}
 h.polL=g.polL;fuehre(z,s,0,h,s.fuehrt);fuehre(z,s,1,h,sanft(ms/80));return h}
// Fuß weich vom Boden weg und weich auf, sonst ruckt er im ersten Bild (dasselbe macht pruef/bf4c-kern.patch im Kern für alle Schritte)
const weich=(q,hoch,z)=>{q.hub=hoch*Math.sin(Math.PI*Math.pow(cl((q.t+z.dt)/q.d,0,1),paar([1.25,.85],z.KA.u)))};
// Die Füße stehen im Schlag. Nur der Stampfer tritt
const weg=(z,F)=>{const s=z.KA.ueberkopf,K=z.M.K,dt=z.dt;if(!s)return;const a=K.anker[1],T=s.p.t,st=z.M.stufe,ms=s.ms,t=z.schlag?z.tat:null;
 if(a){const f=sanft((ms-T.oben)/120);a.rz=Math.max(a.rz||0,misch(je(S.ferseGeht,st)*sanft((z.M.zeit-s.ab)/.13),je(S.ferse,st),f)*(1-sanft((ms-T.unten)/250)))}
 if(s.i===1){const q=F.luft[0];if(F.imAusfall())F.eile=1;if(q&&F.imAusfall())weich(q,je(S.stampft,st)/cl(Math.hypot(q.zu[0]-q.von[0],q.zu[2]-q.von[2])/12,.25,1),z)}
 else if((!t||t.los)&&ms<T.ende){if(t&&!s.los&&!s.fest)F.eile=1;const steht=!F.luft[0]&&!F.luft[1]&&K.anker[0]&&a,m=steht?[0,1].map(f=>{const p=F.platz(f,F.r);return[K.anker[f].ort[0]-p[0],K.anker[f].ort[2]-p[2]]}):null;
  if(m&&(ms>=T.start-1||Math.hypot(m[0][0]-m[1][0],m[0][1]-m[1][1])<2*S.passt)){const u=Math.min(1,S.stelltSich*dt);for(const c of[0,1]){F.r[c]+=(m[0][c]+m[1][c])/2*u;F.v[c]=0}F.ziel=F.r.slice();s.fest=true}}};
W.KD_BEWEGUNG.zug('ueberkopf',{rang:21,weich:.1,zielt:false/* zielt selbst, siehe SCHRAUBEN */,gilt,haltung,weg});
if(node)module.exports={SCHRAUBEN,plane};
})(typeof self!=='undefined'?self:globalThis);
