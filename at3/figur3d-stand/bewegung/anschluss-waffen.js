// WAS DIE DATEI TUT: BF2-3c (BEWEGUNG3D_FAHRPLAN.md): Anschluss aller Nah- und Stangenwaffen an das 3D-Duell: Abstand, Tempo und Trefferstellen der wirklichen Waffe, je Waffe ihre Schlagarten, und die zweite Hand am Griff oder am Schaft. Grobe Grundbewegungen, die schönen bauen BF31 bis BF36. Der Gladius bleibt unberührt: Er steht hier nicht drin.
//
// ══════ WAS SCHON DA IST, WENN DU EINE WAFFE SCHÖN BEWEGST (BF31 bis BF36) ══════
//   Namen       wie im Prüfstand: dolch-hieb, dolch-stich, dolch-ueber, dolch-dreh, kurzschwert-…, langschwert-…, zweihaender-…, axt-…, doppelaxt-…, keule-…, streitkolben-…, hammer-…, speer-… (dazu speer-schaft), dreizack-… (dazu dreizack-schaft), hellebarde-…
//   Auslösen    KA.greife('slash') mit einer Axt in der Hand wird von selbst 'axt-hieb' (statt:'slash' beim Anmelden). z.schlag.art und KA.tat.schlag heißen dann 'axt-hieb', KA.tat.wie bleibt 'slash'
//   Bewegung    B.zug('axt-hieb',{rang:21,gilt:z=>z.schlag&&z.schlag.art==='axt-hieb'?z.tat.nr:false,haltung:…}) in deiner eigenen Datei. Heißt der Zug genau wie die Schlagart, hört das Leihen von selbst auf. Hier nichts ändern, nur SCHRAUBEN, wenn der Abstand nicht mehr passt
//   Zweite Hand kommt von selbst: handL aus deiner Haltung gilt nur, solange die Hand frei ist. Greift sie, sitzt sie am Schaft und zieht wirklich mit (begrenzte Kraft). Wohin am Schaft: KA.fasstBei = Punkte ab der Waffenhand (jedes Bild setzen, null = wie in SCHRAUBEN), KA.fasst=false lässt los. Sie wandert mit höchstens SCHRAUBEN.hand.gleitet Punkten je Sekunde und bleibt immer auf dem erlaubten Stück
//               Reicht ein Arm nicht hin, rückt die Waffe dorthin, wo beide Hände sie halten können, und die Schulter dreht mit. Führst du beide Hände schon selbst richtig, ändert sich nichts
//   Ablesen     KA.zweite = {an 0 bis 1, u wo am Schaft, fest sitzt sie, ab so weit daneben, ist = wo sie wirklich liegt}
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG,P=node?require('../physik.js'):W.KD3PHYSIK;W.KD_BEWEGUNG=B;
const{T,G,lies,qd,qk,qm,qa,cl}=P,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},laenge=v=>Math.hypot(v[0],v[1],v[2]),norm=v=>{const l=laenge(v)||1;return[v[0]/l,v[1]/l,v[2]/l]};
// ══════ SCHRAUBEN ══════ Alle Zahlen sind Vorschläge. Maße in Figurenpunkten (42,3 = ein Meter)
// tempo   Uhr der Schläge gegen den Gladius (schwere, kopflastige Waffen langsamer) · lauer so viel weiter weg lauert er · locker, vorhalt wie in kampf-werte.js (schwung): so lose schwingt der Arm, so viele ms eher will er
// leiht   für diese Schlagarten läuft die fertige Bewegung des Gladius (stich.js, ueberkopf.js), bis jemand B.zug('axt-stich',…) anmeldet, mit genau dem Namen der Schlagart. Sie trifft auch mit den anderen Waffen besser als die grobe
// abstand [Hieb, Stich, von oben, Drehschlag] Becken zu Becken, aus dem die Waffe trifft, gemessen mit tools/bf2-3c.cjs
// stelle  dieselbe Reihenfolge: womit er treffen will (Namen aus schaden-werte.js) · wahl wie gern er welchen Schlag nimmt
// quer    so weit steht die Schneide oder Schlagfläche neben dem Stiel: [am Anfang des Kopfes, an der Spitze], ruecken = Rückseite, wenn sie anders ist (sonst zwei gleiche Seiten)
// zweite  die andere Hand: [von, bis] so weit darf sie rutschen, ruhe = in der Wache, aus = ausgeholt, vor = im Treffer
const SCHRAUBEN={
 waffen:{
  dagger:    {name:'dolch',       tempo:1.12,locker:1,vorhalt:45,lauer:-9,leiht:'stich ueber',abstand:[32,47,40,32],stelle:['schneide','spitze','schneide','schneide'],wahl:[1.2,2,.6,.2]},
  short:     {name:'kurzschwert', tempo:1.05,locker:1,vorhalt:70,lauer:-3,leiht:'stich ueber',abstand:[42,54,52,40],stelle:['schneide','spitze','schneide','schneide'],wahl:[1.4,1.6,.8,.3]},
  long:      {name:'langschwert', tempo:.96, locker:1,vorhalt:45,lauer:6,leiht:'stich ueber',abstand:[46,54,62,56],stelle:['schneide','spitze','schneide','schneide'],wahl:[1.7,1.2,1,.4]},
  greatsword:{name:'zweihaender', tempo:.86, locker:0.3,vorhalt:100,lauer:14,leiht:'stich ueber',abstand:[54,84,68,56],stelle:['schneide','spitze','schneide','schneide'],wahl:[1.7,.9,1.2,.6],zweite:{von:-12,bis:-7,ruhe:-9,aus:-9,vor:-9,schraeg:.55}},
  axe:       {name:'axt',         tempo:.94, locker:0.3,vorhalt:70,lauer:-3,leiht:'stich ueber',abstand:[38,43,46,46],stelle:['schneide','ruecken','schneide','schneide'],wahl:[1.8,.3,1.4,.4],quer:[10.5,10],ruecken:['ruecken',-3.5]},
  doubleaxe: {name:'doppelaxt',   tempo:.84, locker:1,vorhalt:70,lauer:2,leiht:'stich ueber',abstand:[36,42,43,42],stelle:['schneide','kopf','schneide','schneide'],wahl:[1.7,.3,1.5,.6],quer:[10.5,10],zweite:{von:-9.4,bis:-7,ruhe:-9,aus:-9,vor:-9,schraeg:.55}},
  club:      {name:'keule',       tempo:.97, locker:1,vorhalt:70,lauer:-5,leiht:'stich ueber',abstand:[46,50,44,38],stelle:['kopf','kopf','kopf','kopf'],wahl:[1.7,.4,1.4,.4]},
  mace:      {name:'streitkolben',tempo:.94, locker:1,vorhalt:100,lauer:-1,leiht:'stich ueber',abstand:[43,52,45,37],stelle:['kopf','kopf','kopf','kopf'],wahl:[1.7,.4,1.4,.4]},
  hammer:    {name:'hammer',      tempo:.8,  locker:1,vorhalt:45,lauer:2,leiht:'stich ueber',abstand:[41,54,52,38],stelle:['kopf','kopf','kopf','kopf'],wahl:[1.5,.3,1.7,.6],quer:[10.5,10.5],ruecken:['kopf',-7],zweite:{von:-9.4,bis:-7,ruhe:-9,aus:-9,vor:-9,schraeg:.55}},
  spear:     {name:'speer',       tempo:.8,locker:1.5,vorhalt:99,lauer:12,abstand:[58,68,54,54],stelle:['schneide','spitze','schneide','schneide'],wahl:[.7,2.8,.5,.2],zweite:{von:9,bis:33,ruhe:23,aus:27,vor:13,halt:17.5}},
  trident:   {name:'dreizack',    tempo:.8,locker:0.5,vorhalt:90,lauer:9,abstand:[62,63,50,60],stelle:['schaft','spitze','schaft','schaft'],wahl:[.5,3,.4,.2],zweite:{von:8.2,bis:30,ruhe:23,aus:26,vor:12,halt:19}},
  halberd:   {name:'hellebarde',  tempo:.8,  locker:1,vorhalt:100,lauer:14,abstand:[62,66,64,64],stelle:['schneide','spitze','schneide','schneide'],wahl:[1.5,1.4,1.3,.6],quer:[11.5,0],zweite:{von:8.5,bis:26,ruhe:19,aus:21,vor:10,halt:19}/* vor der Waffenhand wie in 2D (FS26), nicht 7 dahinter wie auf den Tafeln von KD6f: So wandert sie beim Hieb am Schaft */}},
 // Schaftstoß: quer mit dem Holz, wenn der andere zu nah für die Spitze ist
 schaft:{spear:46,trident:44},
 bremse:{hoch:.6,hoechst:4,gelenk:24/* je Sekunde und je Einheit über 1 */},// so viel fester bremst der Arm bei schweren Waffen: Trägheit um die Hand gegen den Gladius hoch diese Zahl
 hand:{rutscht:.97/* 1 = der Schaft gleitet ganz frei durch die Hand, 0 = er sitzt fest */,gleitet:420/* Punkte je Sekunde */,arme:1.4/* so dick zählen die Unterarme gegeneinander, solange beide Hände die Waffe führen */,greift:[7,14],fasstIn:.12/* s: so schnell wird der Griff fest, damit nichts ruckt *//* so nah muss die Hand am Schaft sein, damit sie zupackt; so weit abgerissen lässt sie los */,kraft:110000,weich:2e-6/* wie die Hand am Knie in werte.js */,reicht:26.6/* so lang ist ein Arm, ohne dass er durchgestreckt klemmt */,packt:7/* so schnell legt er sie an oder nimmt sie weg (je Sekunde) */,leib:[14,12]/* so viel Platz braucht der linke Unterarm vor der Brust: halb breit, nach vorn */,eng:[-11,5,4,-2]/* so weit nach rechts und nach hinten gehen beide Fäuste höchstens; in der Wache so viel weiter nach links und höher */,zurueck:-.35/* so weit nach hinten zeigt die ausgeholte Klinge höchstens (−1 = genau nach hinten) */,mitte:[-5,-2]/* greift die linke Hand vorn: so weit nach rechts und hinten geht die Waffenhand höchstens */,vorn:[[-.5,-.12],[-.25,-.25],[-.6,-.1],[-.75,.2]]/* Bogenmaß: so weit nach rechts und nach links dreht der Oberkörper, wenn die linke Hand vorn am Schaft greift: Wache, Stich, von oben, Hieb und Drehschlag */,dreht:.6/* Bogenmaß: so weit geht die Schulter höchstens mit */,flink:5,einhaendig:.55/* so viel Kraft bleibt im Handgelenk, wenn die zweite Hand an einem Zweihänder fehlt */}};
const X=SCHRAUBEN.hand,Y0=SCHRAUBEN.bremse,ARTEN=['slash','thrust','overhead','spin'],NAMEN=['hieb','stich','ueber','dreh'];

// ══════ Zahlen je Waffe ══════ kampf.js holt sich hier am Anfang jedes Kämpfers seine Werte. Gladius und alles, was nicht hier steht, bekommt genau die alten zurück
let FERTIG=new WeakMap();
function werte(WE,id){const S=SCHRAUBEN.waffen[id];if(!S)return WE;let m=FERTIG.get(WE);if(!m)FERTIG.set(WE,m=new Map());let r=m.get(id);if(!r){const je=L=>Object.fromEntries(ARTEN.map((a,i)=>[a,L[i]]));m.set(id,r={...WE,abstand:{...WE.abstand,...je(S.abstand),lauer:WE.abstand.lauer+S.lauer,nah:Math.min(WE.abstand.nah,...S.abstand),boden:WE.abstand.boden+(WE.klinge[id].laenge-41)*.5},schwung:{...WE.schwung,tempo:WE.schwung.tempo.map(v=>v*S.tempo),locker:S.locker??WE.schwung.locker,vorhalt:S.vorhalt??WE.schwung.vorhalt},wahl:je(S.wahl)})}return r}
// Hängt an den Kämpfer, was er für die zweite Hand und den Kopf der Waffe braucht
function an(KA){const S=SCHRAUBEN.waffen[KA.waffe];if(!S)return;{/* wie gern er welchen Schlag nimmt, gegen den Gladius, für den Kampfverstand */const G0=[1.5,1.4,.9,.35],L=S.wahl.map((v,i)=>cl(Math.sqrt(v/G0[i]),.45,1.5));KA.vorliebe=Object.fromEntries(ARTEN.map((a,i)=>[a,L[i]]))}KA.quer=S.quer?{q:S.quer,r:S.ruecken||null}:null;
 {/* Eine schwere, lange Waffe schwingt am Arm nach. Ihre Trägheit um die Hand sagt, wie viel fester Handgelenk, Ellbogen und Schulter bremsen müssen */const K=KA.M.K,w=KA.klinge,f=cl(Math.pow((w.traeg+w.kilo*w.sp*w.sp)/164,Y0.hoch),1,Y0.hoechst);KA.schwer=f;for(const k of[G.schulterR,G.ellbogenR].concat(S.zweite?[G.schulterL,G.ellbogenL]:[]))K.LG[k]={...K.LG[k],daempf:K.LG[k].daempf*f};K.waffe.brems=Y0.gelenk*(f-1)}
 if(!S.zweite)return;KA.zweite={an:0,u:S.zweite.ruhe,seit:0,fest:false,ab:99,ist:S.zweite.ruhe,lo:-.3,hi:-.1,dreh:0,S:S.zweite};KA.fasstBei=null;KA.fasst=true;
 /* Die Hand liegt auf dem Schaft: Unterarm und Schaft dürfen einander dort nicht wegdrücken */const K=KA.M.K;if(S.zweite.bis>0)K.paare=K.paare.filter(([a,b])=>!(a[0]===13&&b[0]===T.unterarmL));/* Zwei Fäuste an einem Griff: Die Unterarme kommen einander näher als sonst */K.paare=K.paare.map(q=>q[0][0]===T.unterarmR&&q[1][0]===T.unterarmL?q.map(g=>[g[0],g[1],g[2],X.arme]):q)}

// ══════ Zweite Hand ══════ nach jeder Haltung: Wo am Schaft sitzt sie, und reichen beide Arme hin?
const wunsch=(H,KA,t)=>{if(KA.fasstBei!=null)return KA.fasstBei;const S=H.S;if(!t||t.art!=='schlag')return S.ruhe;const x=t.ms/t.hit;return x<.5?zw(S.ruhe,S.aus,sanft(x*2)):x<1?zw(S.aus,S.vor,sanft(x*2-1)):zw(S.vor,S.ruhe,sanft((t.ms-t.hit-140)/260))};
function haltung(KA,R,z){const H=KA.zweite;if(!H)return;const{M,I}=KA,K=M.K,t=z.tat,TL=t&&t.A&&t.A.trifft.teil,dt=z.dt,
  links=!!TL&&(/L$/.test(TL)||t.seite===1&&/arm$/.test(TL))||!!t&&t.art==='schlag'&&t.wie==='faust'&&t.seite===1,
  darf=K.waffe.greift&&I.arm[1]>.3&&!I.ab.some(x=>x==='lh'||x==='lfa'||x==='lua')&&!KA.schild&&KA.fasst!==false&&!links&&!(t&&t.art==='pose');
 if(darf&&I.halt&&I.halt.s===1)I.halt=null;/* Im Kampf bleibt die Hand an der Waffe, statt auf die Wunde zu drücken */
 H.an+=cl((darf?1:0)-H.an,-X.packt*dt,X.packt*dt);H.darf=darf;if(H.an<=0){H.dreh*=.9;return}
 let Y=qd(R.klinge,[0,1,0]);const S=H.S,FR=qk(qa(0,1,0,M.blick)),sch=s=>qd(qm(qa(0,1,0,H.dreh),q0),[(s?1:-1)*K.sw,1,-.4]),am=(p,u)=>[p[0]+Y[0]*u,p[1]+Y[1]*u,p[2]+Y[2]*u],weg=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
 const xq=!t||t.art!=='schlag'?1:1-sanft(t.ms/(t.hit*.35))*(1-sanft((t.ms-t.hit-200)/250));if(S.schraeg&&t?.art!=='block'){/* Der Knauf zeigt zur linken Hüfte, sonst läge die linke Faust im rechten Unterarm */R.klinge=qm(qa(0,1,0,-S.schraeg*xq*H.an),R.klinge);K.waffe.q=qm(qk(FR),R.klinge);Y=qd(R.klinge,[0,1,0])}
 if(S.von<0&&t&&t.art==='schlag'&&(t.wie==='slash'||t.wie==='spin')&&Y[2]<X.zurueck){/* Ausgeholt steht die Klinge neben und über der rechten Schulter. Fiele sie hinter den Rücken, zöge der Schwung beide Fäuste hinter den Leib */const k=X.zurueck-Y[2],l=norm([Y[0]-k*.7,Y[1]-k*.7,X.zurueck]),a=[Y[1]*l[2]-Y[2]*l[1],Y[2]*l[0]-Y[0]*l[2],Y[0]*l[1]-Y[1]*l[0]],n=laenge(a);if(n>1e-4){R.klinge=qm(qa(a[0]/n,a[1]/n,a[2]/n,Math.atan2(n,Y[0]*l[0]+Y[1]*l[1]+Y[2]*l[2])*H.an),R.klinge);K.waffe.q=qm(qk(FR),R.klinge);Y=qd(R.klinge,[0,1,0])}}
 if(S.von>0){/* Greift die linke Hand vorn, bleibt auch die linke Schulter vorn */const L=X.vorn[t&&t.art==='schlag'?t.wie==='thrust'?1:t.wie==='overhead'?2:3:0],f=1-Math.exp(-9*dt),y=R.becken[0]+R.brust[0];H.lo+=(L[0]-H.lo)*f;H.hi+=(L[1]-H.hi)*f;const v=(cl(y,H.lo,H.hi)-y)*H.an;KA.q.ta=qm(qa(0,1,0,v),KA.q.ta);KA.q.ha=qm(qa(0,1,0,-v*.9),KA.q.ha)}
 const q0=qm(FR,qm(KA.q.be,KA.q.ta));
 let p=R.handR.slice(),SL=sch(1),SR=sch(0),qo=q0;
 if(H.u<0){/* Beide Fäuste am Ende: Sie bleiben vor dem Leib, ausgeholt wird aus der Schulter */const E=X.eng;p[0]=Math.max(p[0],E[0]);p[2]=Math.max(p[2],E[1]);if(!t){p[0]+=E[2];p[1]+=E[3]}}else if(S.von>0){p[0]=Math.max(p[0],X.mitte[0]);p[2]=Math.max(p[2],X.mitte[1])}
 {/* die Stelle am Schaft: möglichst die gewünschte, aber nur so weit, wie der Arm reicht */let w=wunsch(H,KA,t);if(KA.fasstBei==null&&S.halt&&t&&t.wie==='thrust'&&Y[2]>.4)/* Beim Stich bleibt die vordere Hand, wo sie ist, der Schaft gleitet durch sie hindurch */w=(S.halt-p[2])/Y[2];w=cl(w,S.von,S.bis);let b=w,bw=1e9;for(let i=0;i<=16;i++){const u=i?S.von+(S.bis-S.von)*(i-1)/15:w,f=Math.max(0,laenge(weg(am(p,u),SL))-X.reicht)+Math.abs(u-w)*.18;if(f<bw){bw=f;b=u}}H.u+=cl(b-H.u,-X.gleitet*dt,X.gleitet*dt)}
 const fehl=laenge(weg(am(p,H.u),SL))-X.reicht;
 {/* Die Schulter geht mit: So reicht der linke Arm nach rechts hinüber */const d=weg(am(p,H.u),SL),z1=(fehl>0?cl(fehl*.09,0,X.dreht)*(SL[2]*d[0]-SL[0]*d[2]>0?1:-1)*H.an:0);H.dreh+=(z1-H.dreh)*(1-Math.exp(-X.flink*2*dt));if(Math.abs(H.dreh)>1e-3){KA.q.ta=qm(qa(0,1,0,H.dreh),KA.q.ta);KA.q.ha=qm(qa(0,1,0,-H.dreh*.9),KA.q.ha);SL=sch(1);SR=sch(0);qo=qm(qa(0,1,0,H.dreh),q0)}}
 // Beide Fäuste sitzen an einer starren Stange: Reicht ein Arm nicht, rückt die ganze Waffe
 for(let i=0;i<10;i++){let g=0;for(const[Q,u]of[[SL,H.u],[SR,0]]){const d=weg(am(p,u),Q),l=laenge(d);if(l>X.reicht){const f=(l-X.reicht)/l*(i<9&&u?.8:1);g=1;for(let c=0;c<3;c++)p[c]-=d[c]*f}}
  /* nie durch den eigenen Leib, gerechnet in den Achsen der Brust */const l=qd(qk(qo),am(p,H.u)),bx=X.leib[0],bz=X.leib[1];if(l[1]>-9&&l[2]<bz&&Math.abs(l[0])<bx){const n=bz*Math.sqrt(1-(l[0]/bx)**2)-l[2];if(n>0){const v=qd(qo,[0,0,n]);for(let c=0;c<3;c++)p[c]+=v[c];g=1}}if(!g)break}
 let hl=am(p,H.u);if(!H.fest&&S.von>0){/* noch nicht am Schaft: dorthin greifen, wo er wirklich ist */const g=KA.stelle(H.u),o=lies.bezug(K,T.brust);hl=qd(FR,weg(g,o))}R.handR=R.handR.map((v,c)=>zw(v,p[c],H.an));R.handL=R.handL.map((v,c)=>zw(v,hl[c],H.an))}
// In kampf.js, wenn die Ziele der linken Hand gesetzt werden: Ist sie am Schaft, packt sie zu und zieht mit begrenzter Kraft mit
function griff(KA){const H=KA.zweite,K=KA.M.K,S=H.S;const o=lies.punkt(K,T.unterarmL,[0,14,0]),Y=KA.richtung(),g=KA.stelle(0),d=[o[0]-g[0],o[1]-g[1],o[2]-g[2]],u=cl(d[0]*Y[0]+d[1]*Y[1]+d[2]*Y[2],S.von,S.bis);H.ab=Math.hypot(d[0]-Y[0]*u,d[1]-Y[1]*u,d[2]-Y[2]*u);H.ist=u;H.fest=H.darf&&H.an>.5&&H.ab<X.greift[H.fest?1:0];H.seit=H.fest?H.seit+1/60:0;
 K.griff[1]=H.fest?{teil:13,p:[0,u-KA.klinge.sp,0],weich:X.weich,hoechst:X.kraft*KA.I.arm[1]*(.05+.95*sanft(H.seit/X.fasstIn)),nr:13,gleitet:u>S.von+.3&&u<S.bis-.3?X.rutscht:0}:null}
// Ein Zweihänder in einer Hand: Das Handgelenk allein hält ihn nur schlecht
const kraft=KA=>KA.zweite&&KA.klinge.griff.haende===2&&!KA.zweite.darf?X.einhaendig:1;
// Seite des Kopfes, mit der er fliegt: +1 Schneide, −1 Rückseite. Zwei gleiche Seiten zählen beide als Schneide. → so weit daneben am Anfang des Kopfes und an der Spitze, und die Stelle, falls es die Rückseite ist
const seite=(Q,vorn)=>vorn||!Q.r?{q:Q.q.map(v=>vorn?v:-v),st:null}:{q:[Q.r[1],Q.r[1]],st:Q.r[0]};
B.waffen={SCHRAUBEN,vergiss:()=>{FERTIG=new WeakMap()},werte,an,haltung,griff,kraft,seite};

// ══════ Anmelden ══════
for(const id in SCHRAUBEN.waffen){const S=SCHRAUBEN.waffen[id];ARTEN.forEach((wie,i)=>B.schlagart(S.name+'-'+NAMEN[i],{wie,statt:wie,leiht:(S.leiht||'').includes(NAMEN[i]),waffen:[id],trifft:{stelle:S.stelle[i]}}))}
B.schlagart('speer-schaft',{wie:'slash',waffen:['spear'],trifft:{stelle:'schaft'},abstand:SCHRAUBEN.schaft.spear,ziele:{brust:2,bauch:1,arm:1}});
B.schlagart('dreizack-schaft',{wie:'slash',waffen:['trident'],trifft:{stelle:'schaft'},abstand:SCHRAUBEN.schaft.trident,ziele:{brust:2,bauch:1,arm:1}});
if(node)module.exports=B.waffen;
})(typeof self!=='undefined'?self:globalThis);
