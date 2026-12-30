// WAS DIE DATEI TUT: BF2-3e (BEWEGUNG3D_FAHRPLAN.md): Schuss, Wurf und Netz im 3D-Duell. Meldet fünf Schlagarten an, löst das Geschoss im Treffpunkt aus der Hand, lässt es als eigenen Körper fliegen, treffen, abprallen, stecken bleiben, und das Netz fängt. Dazu grobe Haltungen (Rang 19), die schönen bauen BF38 und BF39 mit Rang 20 bis 25. Reine Rechnung ohne Bild, Uhr und fremden Zufall.
// Auslösen: KA.greife('schuss-bogen' | 'schuss-armbrust' | 'wurf-speer' | 'wurf-axt' | 'wurf-netz',{ziel,genau}). Mann mit waffe:'bow', 'crossbow', 'javelin', 'throwaxe', 'net'. Armbrust danach: KA.spanne().
//
// ══════ FÜR BF38 UND BF39 ══════
//   Der Augenblick des Lösens ist der Treffpunkt der Schlagart (hit in ZAHL unten). Eine eigene Bewegung meldet nur B.zug(…,{zielt:false,rang:21,gilt:z=>z.schlag&&z.schlag.art==='wurf-speer'?z.tat.nr:false,…}) an, alles andere bleibt.
//   Bogen und Armbrust schießen dorthin, wohin die Waffe in diesem Augenblick wirklich zeigt. zielt(z) = Richtung in den Achsen des Mannes, die er dafür halten muss (Fallen eingerechnet), bogenLage(E) und armbrustLage(E) = klinge dazu. Die Hand am Bogen ist handL (glied 6), klinge gilt trotzdem.
//   Geworfenes startet in der Hand, wie sie gerade steht. Tempo kommt noch aus schaden-werte.js, die Richtung aus zielt: Der grobe Arm wirft zu langsam. t.vonHand=true an KA.tat nimmt Tempo und Richtung aus der wirklichen Hand.
//   KA.fern = {spann 0..1 Zug der Sehne, liegt Geschoss auf der Sehne, gespannt (Armbrust), koecher}, zum Malen: P.waffe.spann, P.geschoss. Geschoss mit g.stumpf: ohne Eisenspitze malen, sie steckt im Mann (Vorlage: pfeil in bf2-3e-bogen.js).
//   BF38a: Geschoss „in der Hand“: KA.fern.hand={wo:()=>({ort Kerbe, ri zur Spitze, flach, stumpf = Spitze steckt tief im Köcher, nicht malen})} in der Welt, wer es holt, setzt es beim Zufassen und löscht es, wenn die Kerbe auf der Sehne sitzt (dann KA.fern.auf=true, er liegt bis zum Lösen auf). Malen immer mit KD_BEWEGUNG.fern.geschoss(KA) → null | 'sehne' | {ort,ri,flach} und P.koecherLage=KD_BEWEGUNG.fern.koecherLage(KA) (gekippter Köcher). Die Zahl im Köcher sinkt beim Lösen oder wenn es fällt: Stürzt er oder lässt er die Waffe los, fällt das Geschoss aus Hand oder von der Sehne in den Sand.
//   D.geschosse = [{art 'arrow'|'bolt'|'javelin'|'throwaxe'|'net', x Schwerpunkt, q Lage (y = Flugrichtung), hinten = so weit liegt das Ende hinter dem Schwerpunkt, offen (Netz), wer, lage 'fliegt'|'prallt'|'steckt'|'boden'|'faengt'}]
//   KD6l: g.pfeil {spitze, gramm} = so sieht er aus, beim Malen P.pfeil={...g.pfeil,stumpf:g.lage==='steckt'&&g.stumpf}, auf der Sehne P.pfeil=KA.pfeil.
//   KD6j: KA.pfeil = {pfund, gramm, spitze:'duenn'|'normal'|'breit', kraft} (im Mann als pfeil:{…} angeben, jederzeit änderbar). Tempo, Gewicht, Streuung, Zieh- und Spannzeit kommen dann aus ../pfeil.js, die Stelle heißt z. B. 'pfeil-duenn'. Fehlt eine Angabe, gilt die übliche (50 Pfund, 62 g, 175 Pfund, 80 g, normal, Kraft des Mannes). Ohne KA.pfeil bleibt jeder Schuss wie vor KD6j.
//   KA.netz = {bis} solange er im Netz hängt: kein Schlag, kein Block, kein Ausweichen, kleine Schritte.
//   Ereignisse: 'los' {wer, art, tempo, hand = so schnell war die Hand wirklich (m/s)} · 'treffer' wie sonst, dazu geschoss, steckt, imBlech (Spitze durch, der Schaft hängt in der Rüstung, darunter 1 bis 4 cm tief), druck (BF2-14: Wucht geteilt durch das, was die Rüstung dort aushält, null ohne Rüstung), tiefe (cm) · 'prallt' {an} · 'boden' · 'faengt' · 'frei'
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;
const P=node?require('../physik.js'):W.KD3PHYSIK,SD=node?require('../schaden.js'):W.KD4SCHADEN,PF=node?require('../pfeil.js'):W.KDPFEIL;
const{T,G,lies,qd,qk,qm,qa,qn,qs,cl}=P,METER=42.3,CM=2.36,WF=13,RAD=Math.PI/180;
const add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>add(a,b,-1),mal=(a,f)=>a.map(v=>v*f),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=cl(u,0,1);return u*u*(3-2*u)},drei=(a,b,u)=>a.map((v,i)=>zw(v,b[i],u));
// ══════ ZAHLEN ══════ Punkte (42,3 = ein Meter), Millisekunden. Vorschläge
const ZAHL={
 bow:{hit:1050,dauer:1600,auf:300/* bis hier liegt der Pfeil auf */,zug:800/* bis hier ist er gespannt */,koecher:18/* wie im 2D-Kampf und so viele Plätze hat der Köcher. Gemessen: gegen Nackte und Leder 2 bis 11 Schüsse, gegen volles Eisen oft über 30 */},
 crossbow:{hit:700,dauer:1250,spannt:2600,koecher:12},
 javelin:{hit:620,dauer:1150},throwaxe:{hit:560,dauer:1100},net:{hit:640,dauer:1200},
 streut:120/* daneben aus kampf-werte.js gilt auf diese Weite, doppelt so weit streut es doppelt */,
 luft:{arrow:.12,bolt:.12,javelin:.05,throwaxe:.05,net:.9}/* so viel Tempo nimmt die Luft je Sekunde */,
 // Rückmeldung von Thomas (29.12.2026): Man sieht nie die Spitze, sie sitzt immer ganz drin (spitze = ihre Länge samt Rand der Rüstung). BF2-14: darüber hinaus so tief, wie die Wunde ist: [cm, Punkte weiter], dazwischen gerade
 sitzt:{spitze:{arrow:8.2,bolt:7.8},weiter:[[1,0],[4,1.4],[8,3],[15,5],[30,8],[60,12]],
  // Hinten heraus (Wunsch von Thomas, 29.12.2026): Was nach dem Körper an Joule übrig ist, muss noch durch die Haut und die Rüstung hinten. rippe = so viel kostet eine Rippe, knochen = so viel kostet es, genau mittig durch Wirbel, Brustbein oder Schenkelknochen zu gehen: Das schafft nur, wem danach noch etwas übrig bleibt, und auch der nur so oft wie selten (Vorgabe von Thomas), mitte = so lang muss der Weg im Knochen sein, raus = so weit schaut er heraus [knapp, viel] bis joule, wunde = cm tief am Rücken
  hinaus:{echt:.75/* die Figur ist dicker als ein echter Mann, so viel davon zählt */,rippe:14,knochen:{arrow:50,bolt:100},selten:.15,mitte:1,raus:[1,9],joule:60,wunde:3}},
 fahne:{arrow:38,bolt:38,javelin:12}/* so schnell dreht die Spitze in die Flugrichtung */,
 axt:2.1/* Umdrehungen je Sekunde ungefähr */,axtFehl:[34,6]/* Grad, so schlecht passt die Drehung zur Entfernung */,
 netz:{oeffnet:.2,weit:15,ueber:.12/* so offen hängt es über ihm */,dauer:q=>2.25+.63*q/* Sekunden, wie in 1.0 */,guete:3,schritt:.3,kraft:.55},
 prall:.28/* so viel Tempo bleibt beim Abprallen */,
 // BF2-14: Maß ist druck = Wucht geteilt durch das, was die Rüstung dort gegen diese Spitze aushält. Unter prallt: Er prallt ab und beult das Blech. Von dort bis 1: Er hängt in der Rüstung, die Spitze ist haengt[0] bis haengt[1] cm im Fleisch. Darüber geht er durch, wenigstens haengt[1] cm. schraeg = ab diesem Winkel gleitet er ab (0 = genau senkrecht), delle = Fläche der Beule in cm², wipp = der Schaft schwingt nach: Grad, Schwünge je Sekunde, Sekunden bis auf ein Drittel, Ende
 blech:{schraeg:65,prallt:.45,haengt:[1,4],delle:1.5,wipp:[6,7,.16,.9]},hoechstens:80};
const ART={bow:'arrow',crossbow:'bolt',javelin:'javelin',throwaxe:'throwaxe',net:'net'},STELLE={bow:'pfeil',crossbow:'bolzen'},NAME={'schuss-bogen':'bow','schuss-armbrust':'crossbow','wurf-speer':'javelin','wurf-axt':'throwaxe','wurf-netz':'net'},SEHNE=k=>k==='bow'||k==='crossbow';
const fernArt=t=>t&&t.art==='schlag'&&NAME[t.schlag]||null;
// Bogen und Armbrust als „Klinge“ für Physik und Nahkampf, Zahlen aus kampf-werte.js (fern)
const KL=new WeakMap();B.fernKlinge=(WE,w)=>{let m=KL.get(WE);if(!m)KL.set(WE,m={});if(m[w])return m[w];const F=WE.fern&&WE.fern[w];if(!F)throw Error('Waffe '+w+' steht nicht in kampf-werte.js');const bo=w==='bow';return m[w]={kilo:F.kilo,sp:F.sp,traeg:F.traeg,laenge:bo?10:F.laenge,knauf:bo?2:-F.kolben[1],breite:bo?F.laenge:4,kraft:bo?90:120,weich:7,ab:bo?2:9,schlag:bo?8:19,stellen:bo?{holz:8}:{schaft:19},glied:F.hand==='l'?6:4,fern:F}};
// ══════ Zielen ══════
const imMann=(M,v)=>qd(qk(qa(0,1,0,M.blick)),v);
// Richtung (Welt), in der etwas mit Tempo v (Punkte je s) von o aus z trifft: so viel höher, wie es unterwegs fällt
const wurfbahn=(o,z,v,g,luft=0)=>{const d=sub(z,o),x=Math.hypot(d[0],d[2])||1e-6,y=-d[1];let t=x/v,w=0;for(let i=0;i<4;i++){const e=v*Math.max(.5,1-luft*t/2),q=e**4-g*(g*x*x+2*y*e*e);w=q<0?Math.PI/4/* zu weit: so weit er kann */:Math.atan((e*e-Math.sqrt(q))/(g*x));t=x/(e*Math.cos(w))}return[d[0]/x*Math.cos(w),-Math.sin(w),d[2]/x*Math.cos(w)]};
// KD6j: der Schuss aus Zuggewicht, Pfeil, Spitze und Kraft, null ohne Angabe
const schussVon=(KA,k)=>KA.pfeil&&SEHNE(k)?PF.schuss({kraft:KA.M.K.mann.kraft??50,...KA.pfeil,waffe:k,stufe:KA.M.stufe}):null;
const tempoVon=(KA,k)=>{const p=schussVon(KA,k);if(p)return p.tempo*METER;const s=STELLE[k]||'wurf',w=SD.schwung(k,s,{kraft:cl((KA.M.K.stark-.6)/.008,0,100),stufe:KA.M.stufe,schnell:1});return w.tempo*METER};
const zielPunkt=(KA,t,o)=>{const z=KA.ziel(t.ziel),p=schussVon(KA,fernArt(t));return add(z,t.daneben,Math.max(.4,len(sub(z,o))/ZAHL.streut)*(p?p.streuung:1))};
const griffOrt=KA=>KA.stelle(0);
// Hier geht die Bahn los: Mitte des Geschosses auf der Waffe
const start=(KA,k)=>{const K=KA.M.K,q=lies.q(K,WF),h=griffOrt(KA);return k==='bow'?add(h,qd(q,[-3.5,-11,0])):k==='crossbow'?add(h,qd(q,[0,9.5,5.2])):lies.ort(K,WF)};
const zielt=z=>{const KA=z.KA,t=z.tat,k=fernArt(t);if(!z.M||!KA.gegner)return[0,0,1];const o=start(KA,k);return imMann(z.M,wurfbahn(o,zielPunkt(KA,t,o),tempoVon(KA,k),z.M.K.WE.welt.schwere,ZAHL.luft[ART[k]]))};
const achsen=(X,E)=>{const Y=norm(E),x=norm(add(X,Y,-dot(X,Y)));return P.qR([x,Y,kr(x,Y)])};
const bogenLage=E=>achsen([0,1,0],E),armbrustLage=E=>achsen([1,0,0],E);
// Waffe in der Ebene des Wurfs, w wie in FS20: 0 zeigt nach vorn, −90 Grad nach oben, die Schneide geht voran
const lage=w=>qm(qa(1,0,0,Math.PI/2-w*RAD),qa(0,1,0,Math.PI/2));
// ══════ Schlagarten ══════ stehen, wo er ist, darum abstand weit
const weit=()=>1e5,OBEN={kopf:.7,brust:2.4,bauch:1.6,bein:.5};
const beide=KA=>KA.I.arm[1]>.3&&!KA.I.ab.some(x=>/^l(h|fa|ua)$/.test(x));
// So weit fliegt es höchstens (Punkte). Das Netz ist langsam und schwer, es reicht nur rund drei bis vier Meter
// Ist der Zug „bogen-holen“ (BF38a) geladen? Ohne ihn legt niemand auf, dann gilt die Regel nicht
const holtSelbst=()=>B.zuege.has('bogen-holen');
const reichweite=KA=>{const v=tempoVon(KA,KA.waffe)*(KA.waffe==='net'?.86:1);return v*v/KA.M.K.WE.welt.schwere+20};
B.schlagart('schuss-bogen',{wie:'thrust',waffen:['bow'],trifft:{stelle:'holz'},abstand:weit,ausfall:2,ziele:OBEN,bahn:[{name:'Schuss mit dem Bogen',hit:ZAHL.bow.hit,dauer:ZAHL.bow.dauer}],kann:KA=>beide(KA)&&fern(KA).koecher>0&&(fern(KA).auf||KA.holtNicht||!holtSelbst())/* BF38a, Thomas 30.12.2026: erst schießen, wenn der Pfeil aufliegt */});
B.schlagart('schuss-armbrust',{wie:'thrust',waffen:['crossbow'],trifft:{stelle:'schaft'},abstand:weit,ausfall:2,ziele:OBEN,bahn:[{name:'Schuss mit der Armbrust',hit:ZAHL.crossbow.hit,dauer:ZAHL.crossbow.dauer}],kann:KA=>beide(KA)&&fern(KA).gespannt});
B.schlagart('wurf-speer',{wie:'thrust',waffen:['javelin'],trifft:{stelle:'wurf'},abstand:weit,ausfall:2,ziele:OBEN,bahn:[{name:'Speerwurf',hit:ZAHL.javelin.hit,dauer:ZAHL.javelin.dauer}]});
B.schlagart('wurf-axt',{wie:'thrust',waffen:['throwaxe'],trifft:{stelle:'wurf'},abstand:weit,ausfall:2,ziele:OBEN,bahn:[{name:'Axtwurf',hit:ZAHL.throwaxe.hit,dauer:ZAHL.throwaxe.dauer}]});
B.schlagart('wurf-netz',{wie:'thrust',waffen:['net'],trifft:{stelle:'wurf'},abstand:weit,ausfall:2,ziele:{brust:1},kann:KA=>KA.weite()<=reichweite(KA),bahn:[{name:'Netzwurf',hit:ZAHL.net.hit,dauer:ZAHL.net.dauer}]});
const fern=KA=>KA.fern||(KA.fern={spann:0,liegt:false,gespannt:true,koecher:(ZAHL[KA.waffe]||{}).koecher||0});
// ══════ Grobe Haltungen ══════
const E0=norm([-.05,.55,1]),leib=(be,br,vo=.04)=>({becken:[be,vo*.4,0],brust:[br,vo,0],kopf:[-(be+br)*.92,-.04,0]});
const BO={ruhe:{handL:[11,9,17],...leib(-.12,-.1)},anker:[-1,-8,-3.5]/* hier endet der Zug, am Kinn */,voll:leib(-.4,-.75,.02)};
const bogen=(E,x,zug)=>{/* x 0 in Ruhe, 1 im Anschlag; zug 0..1 */const e=norm(drei(E0,E,x)),kl=bogenLage(e),hL=drei(BO.ruhe.handL,add(add(BO.anker,qd(kl,[3.5,0,0])),e,36),x),hR=add(hL,qd(kl,[-3.5,-10-26*zug,0])),o={handL:hL,handR:hR,klinge:kl,polL:[.3,1,-.3],polR:[-1,.1,-.2]};for(const f of['becken','brust','kopf'])o[f]=drei(BO.ruhe[f],BO.voll[f],x);return o};
const AR={ruhe:{handR:[-9,12,10],...leib(-.12,-.15)},voll:{handR:[-8,-3,9.5],...leib(-.2,-.36,.06)}};
const armbrust=(E,x)=>{const e=norm(drei(norm([.45,.35,.8]),E,x)),kl=armbrustLage(e),hR=drei(AR.ruhe.handR,AR.voll.handR,x),o={handR:hR,handL:add(hR,qd(kl,[0,9,-1])),klinge:kl,polR:[-1,.5,-.5],polL:[.6,1,-.1]};for(const f of['becken','brust','kopf'])o[f]=drei(AR.ruhe[f],AR.voll[f],x);return o};
B.zug('fern-wache',{rang:19,weich:.2,zielt:false,gilt:z=>!!z.KA.klinge.fern&&z.M.K.waffe.greift&&(!z.tat||z.tat.art==='pose'&&z.tat.pose==='spannt')&&(z.tat?'spannt':'wache'),haltung:z=>{const F=fern(z.KA);if(z.KA.waffe==='bow')return bogen(E0,0,0);if(!z.tat)return armbrust([0,0,1],0);
 /* spannen: Armbrust mit dem Bügel nach unten, beide Hände ziehen die Sehne hoch */const x=z.tat.ms/z.tat.dauer,r=sanft(x*5)*(1-sanft((x-.85)/.15)),y=sanft((x-.25)/.45);F.spann=F.gespannt?1:y;const o=armbrust([0,0,1],0),kl=qs(o.klinge,armbrustLage([0,1,.25]),r);o.klinge=kl;o.handL=drei(o.handL,add([-3,24,15],[0,-14*y,0]),r);o.handR=drei(o.handR,[-6,14,13],r);o.brust=[-.1,.05+.35*r,0];o.tief=2+4*r;return o}});
B.zug('fern-schuss',{rang:19,weich:.16,zielt:false,gilt:z=>SEHNE(fernArt(z.tat))&&z.M.K.waffe.greift?z.tat.nr:false,haltung:z=>{const t=z.tat,k=fernArt(t),F=fern(z.KA),Z=ZAHL[k],ms=t.ms,weg=1-sanft((ms-Z.hit-220)/(Z.dauer-Z.hit-220));if(!t.los3)t.E=zielt(z);
 if(k==='bow'){const x=sanft((ms-Z.auf*.5)/(Z.zug-Z.auf*.8)),zug=t.los3?0:sanft((ms-Z.auf)/(Z.zug-Z.auf));F.spann=zug;F.liegt=!t.los3&&ms>Z.auf*.6;return bogen(t.E,x*weg,t.los3?1.12*weg:zug)}
 return armbrust(t.E,sanft(ms/(Z.hit*.6))*weg)}});
// Würfe: Hand und Waffe [ms im Verhältnis zum Lösen, Ort, Winkel]. Nach dem Lösen ist die Hand leer und schwingt aus
const WU={'wurf-speer':[[0,[-8,-4,10],-20],[.35,[-14,-14,-4],-8],[.62,[-13,-17,-11],-4],[1,[-7,-21,19],0],[1.35,[1,-2,21],30],[1.8,[-6,-3,13],-20]],'wurf-axt':[[0,[-8,-4,12],-40],[.35,[-11,-18,0],-110],[.65,[-9,-20,-9],-170],[1,[-6,-21,19],-78],[1.35,[2,0,20],10],[1.95,[-6,-3,13],-40]],'wurf-netz':[[0,[-9,3,14],90],[.35,[-16,-8,2],110],[.68,[-15,-19,-8],150],[1,[-5,-15,21],20],[1.35,[3,-6,24],10],[1.85,[-6,-3,13],60]]};
const RU=[[0,-.1,-.1,.04],[.35,-.35,-.5,-.04],[.62,-.4,-.62,-.1],[1,.12,.3,.2],[1.35,.2,.42,.32],[1.9,-.1,-.1,.04]];
const KU={};for(const n in WU){const hit=ZAHL[NAME[n]].hit;KU[n]=WU[n].map(([f,h,w],i)=>{const[,be,br,vo]=RU[i];return[f*hit,{handR:h,handL:f>.2&&f<.8?[8,-9,20]:f<1.1&&f>.8?[12,2,6]:[8,2,13],klinge:lage(w),polR:[-.6,.6,.6]/* Ellbogen nach vorn unten: nach hinten gerichtet brach der Arm im Schwung seitlich aus (Hand 33 statt 14 Punkte daneben) */,polL:[.75,.4,-.5],tief:f===1?3.4:2.4,...leib(be,br,vo)}]})}
B.zug('fern-wurf',{rang:19,weich:.14,zielt:false,gilt:z=>KU[z.tat&&z.tat.schlag]?z.tat.nr:false,haltung:z=>{const t=z.tat,n=t.schlag,o=B.kurve(KU[n],t.ms,{becken:80,brust:40});if(!t.los3){t.E=zielt(z);if(n==='wurf-speer'){/* die Spitze schaut schon beim Ausholen zum Ziel */const X=qd(o.klinge,[1,0,0]);o.klinge=qs(o.klinge,achsen(X,t.E),sanft(t.ms/(ZAHL.javelin.hit*.5)))}}return o}});
// Das Netz hängt aus der Faust
B.zug('fern-netz-wache',{rang:6,weich:.25,zielt:false,gilt:z=>z.KA.waffe==='net'&&!z.tat&&z.M.K.waffe.greift,haltung:(z,g)=>({...g,handR:[-12,1,15],klinge:lage(84)})});
// Im Netz: Arme am Leib, er zerrt abwechselnd
B.zug('fern-im-netz',{rang:26,weich:.22,zielt:false,gilt:z=>!!z.KA.netz,haltung:(z,g)=>{const s=z.M.zeit*7.3+z.KA.nr0,a=Math.max(0,Math.sin(s*.85)),b=Math.max(0,-Math.sin(s*.85));return{...g,tief:4.5,handR:[-8,-3-7*a,11+4*a],handL:[8,-3-7*b,11+4*b],brust:[.14*Math.sin(s*.85),.22,0],becken:[-.06*Math.sin(s*.85),.08,0],kopf:[0,-.1,0]}}});
// ══════ Geschosse ══════
const mass=(KA,k)=>{const F=KA.werte.fern[k];if(F){const g=F.geschoss,p=schussVon(KA,k);return{kilo:p?p.kilo:g.kilo,vorn:g.lang-g.sp,hinten:g.sp}}const c=KA.werte.klinge[k];return{kilo:c.kilo,vorn:c.laenge-c.sp,hinten:c.knauf+c.sp}};
function Geschosse(D,H){const L=D.geschosse=[],{WE,melde,schlage,tempo,strecken,haut,grad,abgetrennt,o}=H;let nr=0,aktiv=0;
 const ri=g=>qd(g.q,[0,1,0]),dreh=(q,w,h)=>{const l=len(w);if(l<1e-9)return q;return qn(qm(qa(w[0]/l,w[1]/l,w[2]/l,l*h),q))},richte=(q,von,nach)=>{const a=kr(von,nach),l=len(a),w=Math.atan2(l,dot(von,nach));return l<1e-7?q:qn(qm(qa(a[0]/l,a[1]/l,a[2]/l,w),q))};
 // Geworfenes ist Teil 13 im Körper des Werfers: Solange es fliegt oder steckt, schreibt diese Datei seinen Ort, danach übernimmt wieder die Physik (Boden, Aufheben)
 const schreibe=g=>{if(!g.K)return;const K=g.K;for(let c=0;c<3;c++){K.X[39+c]=g.x[c];K.V[39+c]=g.v[c];K.O[39+c]=g.o[c]}for(let c=0;c<4;c++)K.Q[52+c]=g.q[c]};
 const gibZurueck=g=>{schreibe(g);g.wer.KA.fliegt=null;g.weg=true};
 const imNetz=(C,g)=>{const KA=C.KA;if(!KA.netzBereit){/* einmal je Mann: im Netz geht nichts davon */KA.netzBereit=true;for(const n of['kann','kannFaust','greife','wehre','weiche','stichRunter','faust']){const f=KA[n];KA[n]=(...a)=>KA.netz?false:f(...a)}const s=KA.fu.schritt;KA.fu.schritt=(dt,I)=>{if(KA.netz)KA.fu.tempo*=ZAHL.netz.schritt;return s(dt,I)}}
  KA.tat=null;KA.netz={g,bis:D.zeit+ZAHL.netz.dauer(ZAHL.netz.guete)};KA.stat.netze=(KA.stat.netze||0)+1};
 const befreie=(C,g)=>{C.KA.netz=null;melde({was:'frei',auf:C.nr,p:g.x.slice()});g.v=[0,20,0];g.o=[0,0,0];gibZurueck(g)};
 // ── Lösen ──
 function los(q){const KA=q.KA,t=KA.tat,k=fernArt(t),K=q.M.K,g0=K.WE.welt.schwere;t.los3=true;t.aus=!SEHNE(k);if(!K.waffe.greift)return;const F=fern(KA),m=mass(KA,k),x=start(KA,k),v=tempoVon(KA,k),kq=lies.q(K,WF),hand=k==='bow'?T.unterarmL:T.unterarmR,hv=tempo(K,hand,sub(griffOrt(KA),lies.ort(K,hand)));
  let r=SEHNE(k)?qd(kq,[0,1,0]):wurfbahn(x,KA.gegner?zielPunkt(KA,t,x):add(x,[Math.sin(q.M.blick),0,Math.cos(q.M.blick)],200),v,g0,ZAHL.luft[ART[k]]),vv=mal(r,v);if(t.vonHand&&len(hv)>40)vv=hv.slice();
  const pf=schussVon(KA,k);if(t.zugZeit){t.tempo*=t.zugZeit;t.zugZeit=0}
  const g={nr:nr++,art:ART[k],waffe:k,stelle:pf?pf.stelle:STELLE[k]||'wurf',schlag:t.schlag,wer:q,x,q:kq,v:vv,o:[0,0,0],...m,lage:'fliegt',alter:0,offen:0,K:null,weite:0};
  if(pf)g.pfeil={spitze:KA.pfeil.spitze,gramm:KA.pfeil.gramm};/* KD6l: fürs Bild */
  if(SEHNE(k)){F.koecher--;F.liegt=false;F.auf=false;F.hand=null;F.gespannt=k==='bow';F.spann=0;g.q=richte(kq,qd(kq,[0,1,0]),r)}
  else{K.waffe.greift=false;g.K=K;KA.fliegt=g;
   if(k==='throwaxe'){/* Er wirft so, dass die Schneide vorn ankommt: ganze Drehungen, je nach Entfernung ein wenig schneller oder langsamer */const z=KA.gegner?len(sub(KA.ziel(t.ziel),x))/v:.4,s=norm(kr([0,1,0],r)),steht=Math.atan2(dot(qd(kq,[1,0,0]),r),-qd(kq,[1,0,0])[1]),fehlt=Math.PI/2-steht/* Winkel, bis die Schneide in Flugrichtung zeigt */,n=Math.max(0,Math.round((ZAHL.axt*2*Math.PI*z-fehlt)/(2*Math.PI))),fe=(KA.wurf()+KA.wurf()-1)*zw(ZAHL.axtFehl[0],ZAHL.axtFehl[1],KA.u)*RAD;
    /* in die Ebene des Wurfs stellen, sonst käme sie verkantet an */const ax=qd(kq,[0,0,1]),wunsch=dot(ax,s)<0?mal(s,-1):s;g.q=richte(kq,ax,wunsch);g.o=mal(s,(fehlt+n*2*Math.PI+fe)/Math.max(.05,z))}
   schreibe(g)}
  L.push(g);while(L.length>ZAHL.hoechstens){const i=L.findIndex(q=>!q.K&&q.lage!=='fliegt');if(i<0)break;L.splice(i,1)}melde({was:'los',wer:q.nr,art:g.art,schlag:t.schlag,p:x.slice(),ri:norm(g.v),tempo:len(g.v)/METER,hand:len(hv)/METER})}
 // BF38a: Das Geschoss fällt aus der Hand oder von der Sehne. Steckt die Spitze noch im Köcher, rutscht es nur zurück
 function faellt(q){const KA=q.KA,F=fern(KA),k=KA.waffe,K=q.M.K,o=F.hand?F.hand.wo():{ort:add(griffOrt(KA),qd(lies.q(K,WF),[-3.5,-10,0])),ri:qd(lies.q(K,WF),[0,1,0])},drin=F.hand&&F.hand.steckt&&F.hand.steckt();F.auf=false;F.hand=null;F.liegt=false;if(drin||F.koecher<1)return;F.koecher--;const m=mass(KA,k),pf=schussVon(KA,k),y=norm(o.ri),g={nr:nr++,art:ART[k],waffe:k,stelle:pf?pf.stelle:STELLE[k],schlag:null,wer:q,x:add(o.ort,y,m.hinten),q:richte([0,0,0,1],[0,1,0],y),v:[K.V[3],K.V[4],K.V[5]],o:[0,0,0],...m,lage:'prallt',alter:0,offen:0,K:null,weite:0};if(pf)g.pfeil={spitze:KA.pfeil.spitze,gramm:KA.pfeil.gramm};L.push(g);aktiv++;melde({was:'faelltPfeil',art:g.art,wer:q.nr,p:g.x.slice()})}
 // ── Abprallen ── n zeigt weg vom Hindernis
 const pralle=(g,n,rest,an)=>{const vn=dot(g.v,n);if(vn<0)g.v=add(g.v,n,-vn*1.35);g.v=mal(g.v,rest);const a=norm(kr(n,ri(g)));g.o=add(mal(a,7+6*g.wer.KA.wurf()),n,3*(g.wer.KA.wurf()-.5));g.lage='prallt';melde({was:'prallt',art:g.art,wer:g.wer.nr,an,p:g.x.slice()});if(g.K&&g.art!=='net')gibZurueck(g)};
 // Trefferstellen am Geschoss, in seinen Achsen vom Schwerpunkt aus: [Ort, Stelle, ist es die gute?]
 const PUNKTE={arrow:g=>[[[0,g.vorn,0],g.stelle,1]],bolt:g=>[[[0,g.vorn,0],g.stelle,1]],javelin:g=>[[[0,g.vorn,0],'wurf',1],[[0,8,0],'schaft',0],[[0,-g.hinten,0],'schaft',0]],throwaxe:()=>[[[9.9,5.2,0],'wurf',1],[[8.5,9.5,0],'wurf',1],[[8.5,1,0],'wurf',1],[[0,11.4,0],'wurf',0],[[-1.5,5,0],'wurf',0],[[0,-20,0],'wurf',0]]};
 /* BF2-3f: Ein Schild im Weg. l = Stelle am Schild. Eine Spitze oder Schneide bleibt im Holz stecken und geht mit dem Schild mit, alles andere prallt ab. Kommt sie durch, trifft sie auch den Mann dahinter, das Geschoss hängt trotzdem im Schild */
 function schild(g,C,p,l,ob,st,gut){const S=C.KA.schild,A=g.wer,n=B.schild.lot(S,l),r0=norm(g.v),v=len(g.v),ms=v/METER,flach=-dot(r0,n),axt=g.art==='throwaxe',netz=g.art==='net',W0=SD.WERTE.WAFFEN[g.waffe].st[st],gut1=gut&&flach>.3&&!netz,r=C.I.tot||flach<=.05?null:SD.treffer(C.I,C.ziel,{waffe:g.waffe,stelle:st,tempo:ms*flach,masse:g.kilo,nach:0,welt:true,p:add(p,r0,-1),ri:r0,...(axt?{quer:ri(g)}:{}),kipp:axt&&!gut?90:0,schild:B.schild.amSchild(S)}),durch=!!r&&r.wie!=='aufgehalten',fest=gut1&&!!W0.steckt;
  D.halt.wirkt(A,C,r,{p,l,n,ri:r0,joule:.5*g.kilo*ms*ms*flach*flach,tempo:ms,masse:g.kilo,kipp:axt&&!gut?90:0,stelle:st,waffe:g.waffe,schlag:g.schlag,stoff:netz||st==='schaft'?'holz':'metall',womit:'geschoss',geschoss:g.art,streif:1-flach,wie:durch?'durch':fest?'steckt':flach<.3?'streift':'aufgehalten'});
  const c=C.M.K;schlage(c,T.unterarmL,[0,0,0],mal(r0,g.kilo*v*(fest?1:1.2)));
  if(fest){const D0=SD.WERTE.SCHILDE[S.def],sp=ZAHL.sitzt.spitze[g.art],tief=durch?Math.min((D0.abstand+(r.tiefe||0))/CM,(g.vorn+g.hinten)*.6):axt?2.2:sp?sp+.4/* die Eisenspitze sitzt ganz drin und ist nicht zu sehen (BF2-12) */:1.6+Math.min(3,ms/14),x=add(add(g.x,sub(p,add(g.x,qd(g.q,ob)))),r0,tief);g.stumpf=!!sp&&!durch;g.lage='steckt';g.in={C,schild:S,p:B.schild.imSchild(C.KA,x),q:qm(qk(S.Q),g.q)};g.v=[0,0,0];g.o=[0,0,0];folge(g)}
  else{g.x=add(g.x,n,1);pralle(g,n,netz?.15:ZAHL.prall,'schild')}}
 function trifft(g,C,p,ob,i,lp,hb,st,gut){const c=C.M.K,A=g.wer,rc=sub(p,lies.ort(c,i)),vp=add(g.v,kr(g.o,sub(p,g.x))),vr=sub(vp,tempo(c,i,rc)),v=len(vr);if(v<1)return false;const r0=mal(vr,1/v),ms=v/METER,axt=g.art==='throwaxe',n=norm(qd(lies.q(c,i),grad(lp,hb)));if(dot(r0,n)>.35)return false;/* geht schon wieder hinaus */
  let kipp=0,quer=null;if(axt){const kante=qd(g.q,[1,0,0]),lang=ri(g),qu=sub(r0,mal(lang,dot(r0,lang)));kipp=gut?Math.acos(cl(dot(norm(qu),kante),-1,1))/RAD:90;quer=lang}else if(st==='schaft')quer=null;
  const tot=C.I.tot,r=SD.treffer(C.I,C.ziel,{waffe:g.waffe,stelle:st,tempo:ms,masse:g.kilo,nach:0,welt:true,p:add(p,r0,-3),ri:r0,...(quer?{quer}:{}),kipp,...(ZAHL.sitzt.spitze[g.art]?{mindest:ZAHL.blech.haengt[1]}:{})});if(!r)return false;
  if(ZAHL.sitzt.spitze[g.art]&&gut)r.druck=druck(r);
  const fleisch=gut&&!!r.fleisch&&!!SD.WERTE.WAFFEN[g.waffe].st[st].steckt&&!r.ab,hin=fleisch&&ZAHL.sitzt.spitze[g.art]?hinaus(g,C,i,p,r0,r):0,imBlech=!fleisch&&gut&&!!ZAHL.sitzt.spitze[g.art]&&haelt(g,C,r,p,r0),drin=fleisch||imBlech;
  if(!tot){A.KA.stat.treffer++;const e={was:'treffer',wer:A.nr,auf:C.nr,p,ri:r0,joule:r.joule,tempo:ms,winkel:r.winkel||0,kipp,stelle:st,waffe:g.waffe,wie:r.wie,teil:r.teil,ab:r.ab,wunden:r.wunden.map(w=>[w.kind,w.teil]),durchstich:r.durchstich,tiefe:r.tiefe||0,masse:g.kilo,schlag:g.schlag,geschoss:g.art,steckt:drin,imBlech,druck:r.druck??null,tot:C.I.tot,r};melde(e);D.wunden.push(e);A.KA.traf=e;C.KA.bekam=e;
   const w=r.joule*(r.wunden.length?1:.4)/60;C.KA.benommen=Math.max(C.KA.benommen,cl(.12+.45*w*(1.3-.7*C.KA.u),0,.8));if(C.KA.tat&&C.KA.tat.art==='schlag'&&C.KA.tat.ms<C.KA.tat.hit*.9&&w*(1.25-.8*C.KA.u)>.45)C.KA.tat=null;C.KA.pause=Math.max(C.KA.pause,300);/* gestoßen wird er mit dem Schwung, den das Geschoss wirklich hat: Ein Pfeil sticht tief, schiebt aber kaum */C.KA.getroffen(r0,Math.min(w,g.kilo*ms/12),i,r.joule,r.teil,p)}
  schlage(c,i,rc,mal(r0,g.kilo*v*(drin?1:1.25)));
  if(drin){const tief=g.art==='arrow'||g.art==='bolt'?sitzt(g,C,i,p,r0,r,hin):cl((r.tiefe||2)/CM,1,axt?6:(g.vorn+g.hinten)*.55),qi=lies.q(c,i),x=add(add(g.x,sub(p,add(g.x,qd(g.q,ob)))),r0,tief);g.lage='steckt';g.in={C,i,p:qd(qk(qi),sub(x,lies.ort(c,i))),q:qm(qk(qi),g.q)};if(imBlech){/* er wippt um die Stelle, an der er steckt, auf und ab */const y=ri(g),a=kr(y,[0,1,0]);g.in.wipp={t:0,um:qd(qk(qi),sub(p,lies.ort(c,i))),achse:qd(qk(qi),len(a)>.1?norm(a):[1,0,0])}}g.v=[0,0,0];g.o=[0,0,0];folge(g)}
  else{g.x=add(g.x,n,1);pralle(g,n,ZAHL.prall,'leib')}return true}
 // Wie tief steckt er (Punkte, Spitze ab der Haut)? Ist er nicht durch, endet der Schaft im Körperteil und g.stumpf sagt dem Bild: keine Spitze malen. Ist er durch, schaut sie hinten heraus
 const weiter=cm=>{const L=ZAHL.sitzt.weiter;for(let i=1;i<L.length;i++)if(cm<=L[i][0])return zw(L[i-1][1],L[i][1],cl((cm-L[i-1][0])/(L[i][0]-L[i-1][0]),0,1));return L[L.length-1][1]};
 const dicke=(C,i,p,r0)=>{let d1=0;for(let d=.5;d<30;d+=.5){const l=C.I.ort(i,add(p,r0,d));if(C.I.B.H[i].some(z=>haut(l,z)<0))d1=d}return d1};
 const sitzt=(g,C,i,p,r0,r,hin)=>{const S=ZAHL.sitzt,sp=S.spitze[g.art],dick=dicke(C,i,p,r0),t=sp+weiter(r.tiefe||0);g.stumpf=!r.durchstich;return Math.min(r.durchstich?Math.max(t,dick+sp+zw(...S.hinaus.raus,cl(hin/S.hinaus.joule,0,1))):Math.min(t,Math.max(sp,dick+sp-3)),(g.vorn+g.hinten)*.8)};
 // Kommt er hinten wieder heraus? Gibt die Joule, die dann noch übrig sind, und macht dort die zweite Wunde. Den Kopf entscheidet weiter innen.js allein (BF2-20)
 const hinaus=(g,C,i,p,r0,r)=>{const Z=ZAHL.sitzt.hinaus,s=SD.WERTE.WAFFEN[g.waffe].st[g.stelle],KO=SD.WERTE.KOERPER,dick=dicke(C,i,p,r0),cm=dick*KO.punkt*Z.echt,x=add(p,r0,dick),gross=r.teil==='chest'||r.teil==='belly'?r.teil:/^.(h|f)$/.test(r.teil)?'hand':/^.s$/.test(r.teil)?'schulter':/a$/.test(r.teil)?'arm':'bein',mu=Math.min(cm,2*(KO.muskel.dick[gross]||1)),f=Math.pow(s.flaeche/.1,.6);
  let E=r.fleisch-(mu*KO.muskel.stich+(cm-mu)*KO.innen.stich)*s.breite-KO.haut.stich*f;if(!r.durchstich){if(r.teil==='head'||cm>s.tief)return 0;const K=C.I.knochenAuf(add(p,r0,-3),r0);if(K.some(([n])=>n==='rippen'))E-=Z.rippe;if(K.some(([n,l])=>n!=='rippen'&&l>=Z.mitte)){E-=Z.knochen[g.art];if(E<=0||g.wer.KA.wurf()>Z.selten)return 0}
   for(const q of SD.ruestungHier(C.I,C.ziel,i,C.I.ort(i,x),x,r.teil).L)E-=q.s.stich*f*q.f;if(E<=0)return 0;
   const w=C.I.treffer({art:'stich',welt:true,p:add(x,r0,3),ri:mal(r0,-1),tiefe:Z.wunde/KO.punkt,breite:s.breite/KO.punkt*1.6,wucht:KO.muskel.stich*s.breite*Z.wunde});if(w)r.wunden=r.wunden.concat(w.wunden);r.durchstich=true}
  return Math.max(0,E)};
 // BF2-14: Wucht geteilt durch das, was die Rüstung dort aushält, bei mehreren Schichten durch das, was er für alle zusammen bräuchte. null = keine Rüstung an dieser Stelle
 const druck=r=>{const L=r.blech||[];if(!L.length||!(L[0].haelt>0))return null;let n=0;for(let k=L.length-1;k>=0;k--)n=Math.max(L[k].haelt,n+(n?SD.WERTE.WINKEL.dreh*L[k].haelt:0));return L[0].joule/n};
 // Hält ihn die Rüstung auf, entscheidet druck. Hängt er, kommt die flache Stichwunde darunter dazu, sonst beult er das Blech
 const haelt=(g,C,r,p,r0)=>{const Z=ZAHL.blech,L=r.blech||[],d=r.druck;if(d==null)return false;
  if(r.winkel>Z.schraeg||d<Z.prallt){if(r.winkel<=Z.schraeg)for(const b of L)if(b.wie==='haelt'&&b.delle)Object.assign(b,{wie:'wucht',flaeche:Z.delle});return false}
  const s=SD.WERTE.WAFFEN[g.waffe].st[g.stelle],KO=SD.WERTE.KOERPER,cm=zw(...Z.haengt,cl((d-Z.prallt)/(1-Z.prallt),0,1)),w=C.I.treffer({art:'stich',welt:true,p:add(p,r0,-3),ri:r0,tiefe:cm/KO.punkt,breite:s.breite/KO.punkt*1.6,wucht:KO.muskel.stich*s.breite*cm});
  if(w){r.wunden=r.wunden.concat(w.wunden);r.spur=w.spur}r.tiefe=cm;for(const b of L)b.wie='durch';return true};
 // Steckt: geht mit dem Körperteil mit
 const folge=(g,h=0)=>{if(g.in.schild){const S=g.in.schild;if(g.in.C.KA.schild!==S){/* der Schild ist weg: es fällt */g.in=null;g.stumpf=false;g.lage='prallt';if(g.K)gibZurueck(g);return}g.x=B.schild.ausSchild(g.in.C.KA,g.in.p);g.q=qn(qm(S.Q,g.in.q));return}const n=g.in,c=n.C.M.K,qi=lies.q(c,n.i),w=n.wipp;let p=n.p,q=n.q;
  if(w){const[grad0,takt,ab,ende]=ZAHL.blech.wipp;w.t+=h;if(w.t>=ende)n.wipp=null;else{const d=qa(...w.achse,grad0*RAD*Math.exp(-w.t/ab)*Math.sin(w.t*takt*2*Math.PI));p=add(w.um,qd(d,sub(p,w.um)));q=qm(d,q)}}
  g.x=add(lies.ort(c,n.i),qd(qi,p));g.q=qn(qm(qi,q))};
 const ueber=g=>{/* Netz über dem Gefangenen: oben am Kopf, hängt nach unten */const c=g.in.C.M.K,k=lies.punkt(c,T.kopf,[0,-15,0]),u=norm(sub(lies.bezug(c,T.becken),k)),sp=WE.klinge.net.sp;g.x=add(k,u,sp);g.q=qs(g.q,richte(g.q,ri(g),u),.12)};
 // ── ein kleiner Schritt ──
 function fliege(g,h){const w0=g.wer.M.K.WE.welt,vorher=g.x,qv=g.q;g.alter+=h;g.v[1]+=w0.schwere*h;const l=1-ZAHL.luft[g.art]*h;g.v=mal(g.v,l);
  if(g.lage==='fliegt'){const f=ZAHL.fahne[g.art];if(f){const a=kr(ri(g),norm(g.v));g.o=add(g.o,add(mal(a,f*f),g.o,-1.6*f),h)}if(g.art==='net'){g.offen=sanft(g.alter/ZAHL.netz.oeffnet);const a=kr(ri(g),norm(g.v));g.o=mal(a,9)}}
  const x1=add(g.x,g.v,h),q1=dreh(g.q,g.o,h),weg=len(g.v)*h,N=Math.max(1,Math.ceil(weg));
  if(g.lage==='fliegt')for(const C of D.leute){if(C===g.wer||C.team!=null&&C.team===g.wer.team)continue;const c=C.M.K,bx=c.X[3]-g.x[0],by=c.X[4]-g.x[1],bz=c.X[5]-g.x[2];if(bx*bx+by*by+bz*bz>95*95)continue;
   if(g.art==='net'){if(C.KA.netz)continue;if(C.KA.schild){const l=B.schild.quert(C.KA,vorher,x1);if(l){g.x=x1;schild(g,C,x1,l,[0,0,0],'wurf',0);if(g.weg)return;break}}for(const i of[T.kopf,T.brust,T.becken]){const d=sub(lies.ort(c,i),x1),s=dot(d,norm(g.v)),e=len(sub(d,mal(norm(g.v),s)));if(s<8&&s>-12&&e<ZAHL.netz.weit*Math.max(.35,g.offen)){g.x=x1;g.lage='faengt';g.in={C,i};const r0=norm(g.v),v=len(g.v),r=C.I.tot?null:SD.treffer(C.I,C.ziel,{waffe:'net',stelle:'wurf',tempo:v/METER,masse:g.kilo,nach:0,welt:true,p:add(lies.ort(c,i),r0,-14),ri:r0});schlage(c,i,[0,0,0],mal(r0,g.kilo*v*.8));if(!C.I.tot){imNetz(C,g);g.wer.KA.stat.treffer++;if(r){C.KA.getroffen(r0,g.kilo*v/METER/40,i,r.joule,r.teil,g.x)}}melde({was:'faengt',wer:g.wer.nr,auf:C.nr,p:g.x.slice(),dauer:C.KA.netz?C.KA.netz.bis-D.zeit:0});g.v=[0,0,0];return}}continue}
   for(let k=1;k<=N;k++){const f=k/N,x=add(vorher,sub(x1,vorher),f),q=k===N?q1:qs(qv,q1,f);
    if(C.KA.schild){const f0=(k-1)/N,xa=add(vorher,sub(x1,vorher),f0),qa0=k===1?qv:qs(qv,q1,f0);for(const[ob,st,gut0]of PUNKTE[g.art](g)){const p=add(x,qd(q,ob)),l=B.schild.quert(C.KA,add(xa,qd(qa0,ob)),p);if(!l)continue;g.x=x;g.q=q;schild(g,C,p,l,ob,st,gut0&&(g.art!=='throwaxe'||dot(qd(q,[1,0,0]),norm(g.v))>.5));return}}
    if(c.waffe.greift&&!C.KA.netz){/* eine Klinge im Weg */const kl=C.KA.klinge,a=add(x,qd(q,[0,-g.hinten,0])),u=qd(q,[0,g.vorn+g.hinten,0]),b=C.KA.stelle(3),e=sub(C.KA.stelle(kl.laenge),b),[s,t]=strecken(a,u,b,e),pa=add(a,u,s),pb=add(b,e,t),d=sub(pa,pb),bl=C.KA.tat&&C.KA.tat.art==='block';if(!kl.fern&&s>.35&&len(d)<(bl?WE.beruehrt.deckt:WE.beruehrt.klinge)){const nn=dot(d,g.v)<0?norm(d):mal(norm(d),-1),v=len(g.v)/METER;g.x=x;g.q=q;schlage(c,WF,sub(pb,lies.ort(c,WF)),mal(g.v,g.kilo*.7));melde({was:'klinge',p:pb,joule:.5*g.kilo*v*v,wer:[g.wer.nr,C.nr],geschoss:g.art});pralle(g,nn,.4,'klinge');return}}
    for(const[ob,st,gut0]of PUNKTE[g.art](g)){const gut=gut0&&(g.art!=='throwaxe'||dot(qd(q,[1,0,0]),norm(g.v))>.5)/* die Schneide muss vorn sein, sonst schlägt sie flach auf */;const p=add(x,qd(q,ob));for(let i=0;i<13;i++){const dx=c.X[3*i]-p[0],dy=c.X[3*i+1]-p[1],dz=c.X[3*i+2]-p[2];if(dx*dx+dy*dy+dz*dz>400||C.I.ab.length&&abgetrennt(C.I,i))continue;const lp=C.I.ort(i,p),hb=C.I.B.H[i].find(z=>haut(lp,z)<0);if(!hb)continue;g.x=x;g.q=q;if(trifft(g,C,p,ob,i,lp,hb,st,gut))return}}}}
  g.weite+=weg;g.x=x1;g.q=q1;
  // Wand und Boden
  const sp=add(x1,ri(g),g.lage==='fliegt'?g.vorn:0);if(o.wand&&g.lage!=='boden'){const c=o.wand(sp[0],sp[1],sp[2],1);if(c){if(g.lage==='fliegt'&&(g.art==='arrow'||g.art==='bolt'||g.art==='javelin')&&len(g.v)>6*METER){g.lage='steckt';g.v=[0,0,0];g.o=[0,0,0];melde({was:'boden',art:g.art,wer:g.wer.nr,p:sp,wand:true});return}const n=norm([c[0],0,c[1]]);g.x=add(g.x,[c[0],0,c[1]]);if(dot(g.v,n)<0){pralle(g,n,.3,'wand');if(g.weg)return}}}
  if(g.art==='net'){if(x1[1]>w0.boden-4){g.x[1]=w0.boden-4;g.q=richte(g.q,ri(g),[0,1,0]);g.v=[0,0,0];g.o=[0,0,0];g.lage='boden';melde({was:'boden',art:'net',wer:g.wer.nr,p:g.x.slice()})}return}
  if(g.lage==='fliegt'&&sp[1]>w0.boden){const r=ri(g);if(g.art==='throwaxe'){g.v=[g.v[0]*.35,-Math.abs(g.v[1])*.3,g.v[2]*.35];g.o=mal(g.o,.5);melde({was:'boden',art:g.art,wer:g.wer.nr,p:sp});gibZurueck(g);return}
   /* fliegt es sehr flach, rutscht es über den Sand, sonst steckt die Spitze darin */if(r[1]<.1){g.v=[g.v[0]*.3,-30,g.v[2]*.3];g.o=[0,0,0];g.lage='prallt';if(g.K)gibZurueck(g)}else{g.x=add(g.x,r,2.5);g.v=[0,0,0];g.o=[0,0,0];g.lage='steckt'}melde({was:'boden',art:g.art,wer:g.wer.nr,p:sp});return}
  if(g.lage==='prallt'&&!g.K){/* Pfeil und Bolzen fallen und bleiben liegen */const r=ri(g),tiefst=Math.max(r[1]*g.vorn,-r[1]*g.hinten);if(g.x[1]+tiefst>w0.boden-.8){const flach=norm([r[0],0,r[2]]);g.x[1]=w0.boden-.8-Math.max(0,tiefst*.8);g.q=qs(g.q,richte(g.q,r,flach),Math.min(1,14*h));g.v=[g.v[0]*(1-7*h),Math.min(0,-g.v[1]*.25),g.v[2]*(1-7*h)];g.o=[0,g.o[1]*(1-7*h),0];if(Math.abs(r[1])<.03&&Math.hypot(g.v[0],g.v[2])<8){g.lage='boden';g.x[1]=w0.boden-.8;g.v=[0,0,0]}}}}
 return{
  vor(){aktiv=L.length;for(const q of D.leute){const KA=q.KA,t=KA.tat,k=fernArt(t);if(k||KA.netz||KA.klinge.fern){/* Er führt den Arm, er schwingt keine Klinge: die Gelenke halten ruhig */const K=q.M.K;if(q.M.modus==='steht')for(const j of[G.schulterR,G.ellbogenR,G.schulterL,G.ellbogenL])K.locker[j]=Math.max(K.locker[j],WE.fuehrung.armHaelt);if(KA.netz)for(const j of[G.schulterR,G.ellbogenR,G.schulterL,G.ellbogenL])K.kraft[j]*=ZAHL.netz.kraft}
    if(k==='bow'&&KA.pfeil&&!t.los3&&t.zugZeit==null){/* schwerer Bogen, schwacher Mann: Er zieht langsamer, nach dem Lösen geht es normal weiter */t.zugZeit=schussVon(KA,k).zug;t.tempo/=t.zugZeit}
    if(k&&!t.los3&&!t.finte&&t.ms>=t.hit&&q.M.modus==='steht'&&KA.lebt()){los(q);aktiv++}if(KA.klinge.fern){const F=fern(KA);if((F.auf||F.hand)&&(q.M.modus!=='steht'||!KA.lebt()||!q.M.K.waffe.greift))faellt(q);if(KA.waffe==='bow'){if(!k)F.spann=0,F.liegt=!!F.auf}else{if(t&&t.spannt&&t.ms>t.dauer*.85)F.gespannt=true;F.liegt=F.gespannt;if(F.gespannt)F.spann=1;else if(!(t&&t.spannt))F.spann=0}}
    
    if(KA.netz&&(D.zeit>KA.netz.bis||q.I.tot||KA.netz.g.K.waffe.greift))befreie(q,KA.netz.g);if(KA.fliegt&&q.M.K.waffe.greift){/* er hat es wieder in der Hand */const g=KA.fliegt;KA.fliegt=null;g.weg=true}}
   for(let i=L.length-1;i>=0;i--)if(L[i].weg)L.splice(i,1)},
  klein(h){if(!aktiv)return;for(const g of L){if(g.weg)continue;if(g.lage==='fliegt'||g.lage==='prallt')fliege(g,h);else if(g.lage==='steckt'&&g.in)folge(g,h);else if(g.lage==='faengt'){ueber(g);g.offen+=(ZAHL.netz.ueber-g.offen)*Math.min(1,9*h)}if(!g.weg)schreibe(g)}},
  nach(){}}}
(B.dazu||(B.dazu=[])).push(Geschosse);
// Armbrust spannen und neuen Bolzen auflegen: BF38d macht die Bewegung schön
const spanne=KA=>{const F=fern(KA);if(KA.waffe!=='crossbow'||F.gespannt||F.koecher<1||!KA.kann()||!beide(KA)||KA.tat)return false;if(!KA.pose('spannt',KA.pfeil?schussVon(KA,'crossbow').spannMs:ZAHL.crossbow.spannt))return false;KA.tat.spannt=F;F.nr=KA.tat.nr;return true};
B.fern={ZAHL,ART,NAME,reichweite,zielt,wurfbahn,bogenLage,armbrustLage,spanne,stand:fern,geschoss:KA=>{const F=KA.fern;return!F?null:F.hand?F.hand.wo():F.liegt?'sehne':null},pfeil:(KA,g)=>g&&g.stumpf?{...KA.pfeil,stumpf:true}:KA.pfeil/* so kommt er nach P.pfeil */,koecherLage:KA=>KA.fern&&KA.fern.lage?KA.fern.lage():null};
})(typeof self!=='undefined'?self:globalThis);
