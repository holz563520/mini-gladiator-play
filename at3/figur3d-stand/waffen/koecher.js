// WAS DIE DATEI TUT: KD6k (KAMPF3D_FAHRPLAN.md): Köcher in 3D. Pfeilköcher auf dem Rücken für den Bogen, kurzer breiter Bolzenköcher an der rechten Hüfte für die Armbrust, je drei Güten (0 schäbig, 1 ordentlich, 2 edel). Pfeile und Bolzen stecken einzeln darin und werden weniger.
// Nach waffen/bogen.js laden. Wer bow oder crossbow trägt, bekommt seinen Köcher von selbst. m.koecher={q:0..2} wählt die Güte, m.koecher=false = ohne (kd2Mann({w:'bow',koecher:{q:2}})).
//
// ══════ FÜR BF38a (Pfeil greifen) UND BF38d (Bolzen holen) ══════
//   Zwei Orte, in den Achsen des Körperteils (x zu seiner Linken, y nach unten, z nach vorn, Figurenpunkte):
//     griff = hier schließt sich die Hand um das Ende der Pfeile (Kerbe und Federn), oeffnung = Mitte des Rands, raus = Richtung, in die der Pfeil herauskommt (Länge 1).
//   Ohne Bild (Node, eigener Kern): KDKOECHER.ORTE.arrow / .bolt = {teil:'brust'|'becken', griff, oeffnung, raus, frei}. Gemessen ab dem Gelenk des Teils: Brust = Halsansatz (A.brust), Becken = Beckenmitte (A.becken). Das sind die Werte des normalen Mannes.
//     Ort im Raum = A[teil] + R[teil]·griff, Richtung = R[teil]·raus. frei = so weit muss der Pfeil in Richtung raus, bis die Spitze aus dem Köcher ist.
//   Genau für einen Mann: F3.koecherStelle(m) (dieselben Felder). KD3MASSE(m) gibt sie als masse.koecher weiter, so kommen sie in den Kern: M.K.mann.koecher.
//   Wo er in diesem Bild wirklich sitzt (gewippt, vom Arm verschoben): F3.knochen(m,P,sicht).koecher.stelle, in denselben Achsen.
//   In der Hand malen: P.geschoss={ort,ri,flach} wie bisher (waffen/bogen.js). Sobald P.geschoss gesetzt ist, fehlt im Köcher einer.
//
// ══════ BENUTZEN ══════
//   P.koecher = Zahl aus KD_BEWEGUNG.fern.stand(KA).koecher. Fehlt sie, ist er voll. P.leben.koecher = Schwung aus leben.js.
//   Der Köcher ist ein eigenes kleines Netz, das sich alle Schützen teilen, chip.js malt es nach dem Mann. Nur der Riemen gehört zum Netz des Mannes, weil er sich um Brust und Rüstung legt. Die Physik weiß nichts davon (masse.js lässt den Riemen aus).
//   P.koecherLage={T,Y,w} (BF38a) = beim Ziehen kippt er am Riemen mit, siehe unten in lage(). KDKOECHER.platz(art,i) = wo genau Pfeil i steckt.
//   EINE NEUE GÜTE ODER FORM (KQ20): Funktion in FORM.arrow oder FORM.bolt anhängen. Achsen: y = 0 Boden bis L Öffnung, x quer, z vom Körper weg. Halbe Breite b und Tiefe d aus MASS einhalten, dann stimmt der Sitz.
(function(W){'use strict';
const ORTE={arrow:{teil:'brust',griff:[-14.96,-17.72,-12.18],oeffnung:[-8.4,-4.8,-11.62],raus:[-.45,-.89,-.04],frei:32},bolt:{teil:'becken',griff:[-13.04,-6.55,1.42],oeffnung:[-13.11,-.4,-3.7],raus:[.01,-.77,.64],frei:19}};
// ══════ Zahlen ══════ L Länge, b/d halbe Breite und Tiefe, voll = Plätze, ragt = so weit schaut das Ende heraus, r = Abstand der Mitte vom Körper
const MASS={arrow:{def:'bow',teil:'brust',L:29,b:4.9,d:3.3,voll:18,lang:44},bolt:{def:'crossbow',teil:'becken',L:17.5,b:5.5,d:3.7,voll:12,lang:26}},HOCH={arrow:-3,bolt:-1.5};
// Plätze: drei Reihen versetzt, gemischt, damit auch ein halb leerer Köcher überall Pfeile hat. Der letzte wird zuerst gezogen
const AUSSEN={arrow:1,bolt:-1};const PLATZ={};const plaetze=art=>PLATZ[art]??=(()=>{const M=MASS[art],je=M.voll/3,L=[];for(let r=0;r<3;r++)for(let i=0;i<je;i++)L.push([(i-(je-1)/2+(r-1)*.3)*(M.b-(art==='arrow'?1.15:1.75))*2/(je-.4),(r-1)*(M.d-1.8),r===1?2:i%2,((i+r)%2)*.7+((i*3+r)%4)*.1]);/* BF38a: Gezogen wird immer der letzte der Liste, bei Pfeilen der nächste am Kopf, bei Bolzen der äußerste: So wird das Bündel mit jedem Schuss schmaler, statt nur in der Mitte lichter */const O=L.map((p,i)=>[p,i]).sort((a,b)=>AUSSEN[art]*(a[0][0]-b[0][0])||a[1]-b[1]).map(q=>q[0]);return O.map(([x,z,f,h],i)=>({x,z,f,h:h*(art==='arrow'?5:3),w:((i*47)%120)-60}))})();
// BF38a: genau dort steckt Pfeil Nummer i (0 bis voll−1), Kerbe und Richtung zur Spitze in den Achsen des Köchers (y = 0 Boden bis L Öffnung)
const platz=(art,i)=>{const M=MASS[art],p=plaetze(art)[Math.max(0,Math.min(M.voll-1,i))],f=art==='arrow'?.052:.045,o=y=>{const a=1+(y-M.L)*f;return[p.x*a,y,p.z*a]},k=o(M.lang+HOCH[art]+p.h),s=o(HOCH[art]+p.h),d=k.map((v,c)=>s[c]-v),l=Math.hypot(...d);return{kerbe:k,ri:d.map(v=>v/l)}};
const PUR=W.KDKOECHER={ORTE,MASS,platz};if(typeof module==='object'&&module.exports)module.exports=PUR;/* Bild nur einmal und erst nach waffen/bogen.js. Der Kampf lädt diese Datei schon vorher, nur wegen der Zahlen */if(!W.F3||!F3.fernArt||F3.KOECHERMASS)return;
const{K,CY,add,sub,mal,dot,norm,kreuz,cl,glatt,weich,fest,sieben,mix,RAD,BREIT}=F3,EX=2/2.25,RIEM=89/* Gruppe des Riemens, masse.js kennt sie */,GK=90,TEIL=226;
F3.KOECHERMASS=MASS;
const LUFT=.5,TUCH=2.7/* Platz für den Umhang darunter */,BEHANG=1.7,RUTSCH=1.8/* höchstens so weit je Bild */;
const T=(name,o={})=>({name,gruppe:GK,licht:4,kn:K.schild,...o});
// ══════ Farben ══════ Leder wie Gürtel und Bogen, je Stoff vier und mehr Töne
const F=n=>({alt:n.stoff('ko-alt',['#a37a4d','#83603b','#66492d','#4b3521','#352517']),braun:n.stoff('ko-braun',['#9a6437','#7a4b29','#5e381f','#442817','#2f1b10']),rot:n.stoff('ko-rot',['#a8503a','#84392b','#612a20','#431d17']),wein:n.stoff('ko-wein',['#8a3040','#6b2233','#4f1827','#38101b','#260b13']),schwarz:n.stoff('ko-lack',['#5a4a55','#3d323c','#2c242d','#1f1920']),holz:n.stoff('ko-holz',['#c39a62','#a17a48','#7d5c36','#5b4227','#412e1b']),
 naht:n.stoff('ko-naht',['#e8d3a2','#c9ae78','#9c8354','#6f5c3a']),seil:n.stoff('ko-seil',['#d8b981','#b5935c','#8b6d41','#60492b']),bein:n.stoff('ko-bein',['#fbf0d0','#e6d5a8','#bfa878','#8b7653']),eisen:n.stoff('ko-eisen',['#b9c8cc','#84979f','#586b75','#3c4d55','#27333a']),gold:n.stoff('ko-gold',sieben('#d9a63f')),fell:n.stoff('ko-fell',['#f6eeda','#ddd0b2','#b5a582','#857758']),haut:n.stoff('ko-ohr',['#d49a7c','#b5775c','#8c5744','#643c30']),nacht:n.stoff('ko-innen',['#2b1d14','#1f150e'])});
// Schlauch die Länge entlang: [y, halbe Breite, halbe Tiefe, Mitte x, Mitte z]
const rohr=(n,t,R,farbe,S=14,e=2.5)=>n.schlauch(t,R.map(([y,b,d,x=0,z=0])=>({c:[x,y,z],r:[b,b,d,d],u:y,e})),farbe,S);
// Offener Köcher: außen hoch, über den Rand, innen wieder hinunter
const huelle=(n,f,R,farbe,{S=14,e=2.5,rand=.5}={})=>{const[y,b,d,x=0,z=0]=R.at(-1);return rohr(n,T('koecher'),[[R[0][0]-.05,.05,.05,R[0][3]||0,R[0][4]||0],...R,[y+.35,b-.35,d-.35,x,z],[y+.2,b-1.05,d-.95,x,z],[y-3.4,b-1.3,d-1.2,x,z],[y-3.5,.05,.05,x,z]],q=>q.z,S,e)};
// Ein Zug um den Köcher (Rand, Band)
const band=(n,y0,y1,b,d,farbe,{S=14,e=2.5,x=0,z=0,name='koecherband',dick=.55}={})=>rohr(n,T(name),[[y0-.05,b-.4,d-.4,x,z],[y0,b+dick,d+dick,x,z],[y1,b+dick,d+dick,x,z],[y1+.05,b-.4,d-.4,x,z]],farbe,S,e);
const stab=(n,name,V,r,farbe,S=6)=>n.schlauch(T(name),V.map((c,i)=>{const t=norm(sub(V[Math.min(V.length-1,i+1)],V[Math.max(0,i-1)])),q=Math.abs(t[2])>.8?[1,0,0]:[0,0,1],X=norm(kreuz(t,q)),w=Array.isArray(r)?r[i]:r;return{c,X,Z:kreuz(X,t),r:Array(4).fill(w),u:i}}),farbe,S);
// Aufgemaltes Muster auf der Außenseite: Textzeilen, ein Zeichen = ein Figurenpunkt. Der Köcher hängt schräg (w Grad), das Bild steht am stehenden Mann gerade, so liegen seine Punkte auf dem Bildraster
const bild=(Z,{x=0,y,b,F:G,w:gr=26})=>q=>{if(q.v<.05)return null;const h=Z.length,w=Z[0].length,c=Math.cos(gr*RAD),s=Math.sin(gr*RAD),X=q.s*b,Y=q.u-y,i=Math.floor(Y*s-X*c-x+w/2),j=Math.floor(h/2-Y*c-X*s);if(j<0||j>=h||i<0||i>=w)return null;return G[Z[j][i]]||null};
const maser=(q,a=5)=>(Math.floor(q.u*1.4)*7+Math.floor((q.s+2)*4)*a)%19===0;
// ══════ Die sechs Köcher ══════
const FORM=F3.KOECHERFORM={arrow:[
 // 0 · Schäbig: der Schaft eines alten Stiefels. Der Vorbesitzer braucht ihn nicht mehr, ein Zeh ist noch drin
 (n,f,M)=>{const L=M.L,fl=bild(['nLnLn','LaaaL','naaan','LaaaL','nLnLn'],{y:18,b:4.2,F:{n:[f.naht,fest(0)],L:[f.rot,fest(1)],a:[f.rot,fest(0)]}});
  rohr(n,T('koecher'),[[1,.05,.05],[1.1,3,2.7],[4,2.9,2.6],[8,3.4,2.8],[15,4.1,3.1],[23,4.4,3.2],[L-2.4,4.6,3.2],[L-.3,4.9,3.3],[L,4.4,2.9],[L-3.4,3.5,2.1],[L-3.5,.05,.05]],q=>q.u>L-.1||q.innen?[f.nacht,fest(0)]:fl(q)||(Math.abs(q.u-6.2)<.5||Math.abs(q.u-7.8)<.4?[f.alt,2]:Math.abs(q.s-.02)<.12&&q.v>0&&q.u<13&&q.u>8?((q.u*1.1|0)%2?[f.naht,fest(1)]:[f.alt,2]):q.u>22&&q.u<24.6&&q.s>.35&&q.v>0?[f.nacht,fest(0)]:maser(q)?[f.alt,1]:[f.alt,q.v<-.6?1:0]),14);
  // Umgeschlagener, ausgefranster Rand
  rohr(n,T('koecherrand'),[[L-4.6,4.3,3],[L-4.4,5.1,3.7],[L-1,5.3,3.9],[L+.1,5,3.5],[L+.2,4.2,2.8]],q=>{const z=Math.floor((q.w+180)/24);return q.u<L-3.6+((z*5)%3)*.75?null:[f.alt,q.u<L-2.6?2:3]},14);
  // Fuß mit Sohle, vorn aufgeplatzt
  n.schlauch(T('stiefel'),[[-3.4,1.6,1.2],[-3.3,2.6,2.3],[0,2.7,2.5],[3.4,2.1,2.6],[6.4,1.7,2.5],[7.6,1.3,2],[7.7,.05,.05]].map(([x,h,d])=>({c:[x,1.2+h-2.6,0],X:[0,1,0],Z:[0,0,1],r:[h,h,d,d],u:x,e:2.8})),q=>q.s<-.45?[f.nacht,fest(0)]:q.u>5.4&&q.s<.35?[f.nacht,fest(0)]:q.u>3&&q.u<4?[f.alt,2]:[f.alt,0],12);
  stab(n,'zeh',[[6.6,.1,.7],[8,-.1,.7],[9.2,-.1,.7],[10,.1,.7]],[.8,.75,.95,.5],()=>[f.bein,0]);stab(n,'zeh',[[6.6,.2,-1.1],[7.8,0,-1.1],[8.7,0,-1.1]],[.7,.75,.4],()=>[f.bein,1])},
 // 1 · Ordentlich: Lederrohr mit Naht, zwei rote Bänder, Strichliste. Am Rand hängt ein Ohr, das nicht hören wollte
 (n,f,M)=>{const L=M.L,li=bild(['n..n..n','n..n..n','n..n..n','n..n..n'],{y:17,b:4.3,F:{n:[f.naht,fest(0)]}}),l2=bild(['n..n','n..n','n..n'],{x:-.5,y:10.4,b:4,F:{n:[f.naht,fest(1)]}});
  rohr(n,T('koecher'),[[-.3,.05,.05],[-.2,3,2.4],[.6,3.6,2.8],[6,3.8,2.9],[14,4.2,3.1],[L-2,4.6,3.2],[L,4.6,3.2],[L+.1,3.7,2.4],[L-3.4,3.5,2.1],[L-3.5,.05,.05]],q=>q.u>L+.02?[f.nacht,fest(0)]:li(q)||l2(q)||(q.s>.62&&q.v>0&&q.s<.78?((q.u|0)%2?[f.naht,fest(1)]:[f.braun,2]):maser(q,3)?[f.braun,2]:[f.braun,q.v<-.6?1:0]),14);
  band(n,L-2.6,L,4.6,3.2,q=>q.u>L-1?[f.rot,3]:[f.rot,(Math.floor((q.w+180)/20)&1)?0:2]);band(n,L-8.4,L-6.6,4.35,3.1,()=>[f.rot,0]);band(n,3.8,5.6,3.7,2.85,()=>[f.rot,0]);
  rohr(n,T('koecherboden'),[[-.6,.05,.05],[-.5,3.4,2.7],[1.6,3.9,3.1],[1.7,3.3,2.5]],q=>[f.eisen,q.u<.2?1:0],14);
  stab(n,'schnur',[[3.4,L-1.6,3.4],[4.3,L-3.6,4],[4.5,L-6,4]],.55,()=>[f.naht,1]);n.kugel(T('ohr'),[4.5,L-7.8,4.1],[1.5,2.3,.9],q=>q.v>.2&&Math.abs(q.s)<.4&&q.u>-.5?[f.haut,2]:[f.haut,0],10);n.kugel(T('ohrring'),[4.7,L-10,4.2],[.8,.8,.7],()=>[f.gold,0],8)},
 // 2 · Edel: weinrotes Leder, Goldbeschläge, Hermelin. Der Totenkopf im Lorbeer lacht als Letzter
 (n,f,M)=>{const L=M.L,sk=bild(['.ggggg.','ggggggg','gnngnng','gnngnng','ggggggg','.ggngg.','.gngng.','.g.g.g.'],{y:14.5,b:4.3,F:{g:[f.gold,fest(1)],l:[f.gold,fest(3)],n:[f.nacht,fest(0)]}});
  rohr(n,T('koecher'),[[0,.05,.05],[.1,3,2.4],[2,3.5,2.8],[7,3.8,2.9],[14,4.2,3.1],[L-2,4.5,3.2],[L,4.5,3.2],[L+.1,3.6,2.4],[L-3.4,3.5,2.1],[L-3.5,.05,.05]],q=>q.u>L+.02?[f.nacht,fest(0)]:sk(q)||(Math.abs(Math.abs(q.s)-.8)<.09&&q.u>4&&q.u<L-5?[f.gold,3]:(Math.floor(q.u*.7+q.s*3)+Math.floor(q.u*.7-q.s*3))%4===0&&Math.abs(q.s)<.7&&(q.u<9||q.u>20)?[f.wein,2]:[f.wein,q.v<-.6?1:0]),14);
  rohr(n,T('hermelin'),[[L-3,4.2,2.9],[L-2.8,5.1,3.8],[L-1,5.5,4.1],[L+.6,5.1,3.8],[L+.7,3.8,2.5]],q=>(Math.floor((q.w+180)/30)*3+Math.floor(q.u))%4===0&&q.u<L?[f.nacht,fest(0)]:[f.fell,0],16);
  band(n,L-5.2,L-3.9,4.45,3.2,()=>[f.gold,0]);band(n,5.4,6.8,3.75,2.9,()=>[f.gold,0]);
  rohr(n,T('koecherboden'),[[-3,.05,.05],[-2.9,.7,.7],[-1.6,1.1,1.1],[-1,2.4,2],[.2,3.6,2.9],[2.2,3.9,3.2],[2.3,3.3,2.6]],q=>[f.gold,q.u<-1?1:0],14)}],
 bolt:[
 // 0 · Schäbig: Kiste aus Zaunbrettern, mit Strick zusammengehalten, eine Ratte wohnt darin
 (n,f,M)=>{const L=M.L,ra=bild(['.nnn.','nenen','nnnnn'],{x:-1,y:6.4,b:5.2,w:40,F:{n:[f.nacht,fest(0)],e:[f.rot,fest(0)]}}),sch=(q,b)=>Math.floor((q.s*b+20)/2.6);
  rohr(n,T('koecher'),[[0,.05,.05],[.1,5,3.3],[L*.5,5.2,3.4],[L-.4,5.3,3.5],[L-.3,4.4,2.7],[L-3.4,4.2,2.4],[L-3.5,.05,.05]],q=>{if(q.u>L-.38)return[f.nacht,fest(0)];const i=sch(q,5.2),r=(q.s*5.2+20)/2.6-i;return ra(q)||(r<.2?[f.holz,fest(4)]:q.u>L-2.6&&i%2&&q.v>0?[f.holz,2]:[f.holz,i%2?1:0])},16,4.5);
  // Bretter verschieden lang
  for(const[x,h]of[[-3.7,1.5],[-1.2,.4],[1.4,2.1],[4,.9]])rohr(n,T('brett'),[[L-3,.9,.4,x,3.3],[L+h-.1,1.15,.5,x,3.3],[L+h,.05,.05,x,3.3]],q=>[f.holz,q.u>L+h-.8?3:Math.abs(q.s)<.3?1:0],8,4);
  for(const y of[3,L-5.4])band(n,y,y+1.7,5.25,3.45,q=>[f.seil,(q.u*1.4+q.w/16+90)%2<.9?2:0],{S:16,e:4.5,dick:.7});
  n.kugel(T('knoten'),[-2.6,L-4.6,4.5],[1.5,1.3,1],()=>[f.seil,0],8);stab(n,'knoten',[[-2.6,L-5,4.6],[-3.4,L-7,4.9],[-3,L-8.6,4.8]],[.7,.65,.6],()=>[f.seil,1]);
  stab(n,'schwanz',[[2.4,.6,3],[3.2,-1.2,3.6],[2.6,-3.2,4],[1.2,-4.2,4],[.4,-5.6,3.8]],[.85,.75,.7,.6,.5],()=>[f.haut,0])},
 // 1 · Ordentlich: harte Ledertasche mit Eisenkanten. Um den Rand Zähne, keine zwei vom selben Mund
 (n,f,M)=>{const L=M.L,li=bild(['n..n..n','n..n..n','n..n..n','n..n..n'],{y:8.8,b:5,w:40,F:{n:[f.naht,fest(0)]}});
  rohr(n,T('koecher'),[[0,.05,.05],[.1,4.3,3],[1,4.9,3.4],[L*.5,5.1,3.5],[L-.4,5.1,3.5],[L-.3,4.2,2.7],[L-3.4,4.1,2.4],[L-3.5,.05,.05]],q=>q.u>L-.38?[f.nacht,fest(0)]:li(q)||(Math.abs(q.s)>.78&&Math.abs(q.s)<.88&&q.v>0?((q.u|0)%2?[f.naht,fest(1)]:[f.braun,2]):maser(q,3)?[f.braun,2]:[f.braun,q.v<-.6?1:0]),16,3.6);
  band(n,L-2,L-.3,5.05,3.45,()=>[f.rot,0],{S:16,e:3.6});band(n,-.2,1.6,4.75,3.3,()=>[f.eisen,0],{S:16,e:3.6});band(n,4.2,5.6,5,3.45,()=>[f.rot,0],{S:16,e:3.6});
  for(const[i,x]of[-3.9,-2,0,2.1,4].entries())rohr(n,T('zahn'),[[L-3.9-(i%2)*.5,.3,.3,x,3.9],[L-2.6,.75,.6,x,4],[L-1.9,.8,.65,x,4]],()=>[f.bein,0],6,2);
  n.kugel(T('niet'),[-3.9,4.9,3.9],[.8,.8,.6],()=>[f.eisen,0],8);n.kugel(T('niet'),[3.9,4.9,3.9],[.8,.8,.6],()=>[f.eisen,0],8)},
 // 2 · Edel: schwarzer Lack, Gold, eine lachende Theatermaske. Das Lustspiel endet für den anderen
 (n,f,M)=>{const L=M.L,ma=bild(['.ggggg.','ggggggg','gnggngg','ggggggg','gngggng','ggnnngg','.ggggg.','..ggg..'],{y:8.4,b:5,w:40,F:{g:[f.gold,fest(1)],n:[f.nacht,fest(1)]}});
  rohr(n,T('koecher'),[[0,.05,.05],[.1,4.2,3],[1,4.9,3.4],[L*.5,5.1,3.5],[L-.4,5.1,3.5],[L-.3,4.2,2.7],[L-3.4,4.1,2.4],[L-3.5,.05,.05]],q=>q.u>L-.38?[f.nacht,fest(0)]:ma(q)||(Math.abs(q.s)>.76&&Math.abs(q.s)<.9?[f.gold,3]:[f.schwarz,q.s*5+q.u*.6>7.4&&q.s*5+q.u*.6<8.6?3:0]),16,3.6);
  band(n,L-2.2,L-.2,5.05,3.45,q=>[f.gold,Math.floor((q.w+180)/22)&1?1:0],{S:16,e:3.6});band(n,L-3.6,L-2.7,5.05,3.45,()=>[f.wein,0],{S:16,e:3.6,dick:.35});band(n,-.3,2,4.75,3.3,()=>[f.gold,0],{S:16,e:3.6});
  stab(n,'schnur',[[-4.6,L-2,2.6],[-5.2,L-4.4,3.2],[-5.2,L-6,3.2]],.6,()=>[f.gold,1]);rohr(n,T('quaste'),[[L-10,1,.9,-5.2,3.2],[L-7,.95,.85,-5.2,3.2],[L-6,.5,.5,-5.2,3.2]],q=>[f.wein,(q.w+180)%60<20?2:0],8)}]};
// Laschen, mit denen der Bolzenköcher am Gürtel hängt: vom Köcher innen hinauf zum Gurt
const laschen=(n,f,q,M)=>{const s=[f.seil,f.braun,f.wein][q];for(const y of[M.L-3.4,M.L-9])stab(n,'lasche',[[0,y-1.5,-3],[-.6,y+.4,-3.9],[-1.4,y+2.8,-4.5]].map(([a,b,c],i)=>[a+(y>10?-1.4:1.2),b,c]),[1.15,1.1,1.05],()=>[s,q?0:1])};
// ══════ Netze ══════ je Art und Güte einmal, je Art ein Bündel, alle Schützen teilen sie
const fertig=(n,I=n.I)=>({netz:{V:new Float32Array(n.V),I:new Uint16Array(I),tb:n.tb,farben:n.farben,teile:n.teil,namen:n.namen}}),NETZ={};
const koerper=(art,q)=>NETZ[art+q]??=(()=>{const n=new F3.Netz(),f=F(n);n.teil=TEIL-28;FORM[art][q](n,f,MASS[art]);if(art==='bolt')laschen(n,f,q,MASS[art]);return fertig(n)})();
const FREI={arrow:ORTE.arrow.frei,bolt:ORTE.bolt.frei}/* der tiefste steckt 32 und 19 Punkte tief */,RAGT={arrow:44+1-MASS.arrow.L,bolt:26+1-MASS.bolt.L};
const buendel=art=>NETZ['b'+art]??=(()=>{const n=new F3.Netz(),M=MASS[art],I=[],hoch=HOCH[art];let je=0;
 // Im Köcher ruhige Töne: je Pfeil eine Federfarbe aus drei Gänsen, wenig Schatten, die Kante dazwischen zieht chip.js. Kein Rot: neben dem Kopf sähe es aus wie eine Wunde (Lehre KD6h-2)
 n.stoff('pfeilholz',['#b88a50','#99703d','#75542d','#513a20']);/* der helle Schaft im Schatten der anderen, sonst wird das Bündel weiß */n.stoff('bindung',['#6f5236','#5a4129','#46321f','#332417']);const FE=[['#f7efd8','#ece2c6','#d2c5a2','#a99b7a'],['#c9b48e','#b8a27c','#9b8764','#77664a'],['#9a8468','#86715a','#6c5a47','#4e4133']].map((c,i)=>n.stoff('kofeder'+i,c));
 plaetze(art).forEach((p,i)=>{const v0=n.V.length;n.I=[];n.teil=0;n.namen.feder=n.namen.fluegel=n.namen.leitfeder=n.namen.gansfeder=FE[p.f];const[a,b]=F3.geschoss(n,art,{spitze:'normal'}),c=Math.cos(p.w*RAD),s=Math.sin(p.w*RAD);
  for(let o=v0;o<n.V.length;o+=BREIT){{const x=n.V[o],z=n.V[o+2],w=Math.hypot(x,z),h=M.lang+hoch+p.h-n.V[o+1]-M.L,e=w>1?(1+(w-1)*.72*glatt((h+.2)/1.6))/w:1;/* im Köcher liegen die Federn aneinander, unter dem Rand drückt er sie an den Schaft */n.V[o]=x*e;n.V[o+2]=z*e}for(const k of[0,3]){const x=n.V[o+k],y=n.V[o+k+1],z=-n.V[o+k+2];n.V[o+k]=x*c+z*s;n.V[o+k+1]=-y;n.V[o+k+2]=z*c-x*s}const y=n.V[o+1]+=M.lang+hoch+p.h/* so tief steckt er */,auf=1+(y-M.L)*(art==='arrow'?.052:.045);/* gerade Fächer: unten laufen die Schäfte zusammen, so bleiben sie in der Wand */n.V[o]+=p.x*auf;n.V[o+2]+=p.z*auf;n.V[o+14]=TEIL+4+i;n.V[o+15]=GK+5+i}
  // Spitze und Bindung stecken unten im Köcher: was ganz unter dem Rand liegt, wird nicht gemalt
  const P=[...n.I.slice(0,a),...n.I.slice(b)],oben=k=>n.V[k*BREIT+1]>M.L-3,L=[];for(let k=0;k<P.length;k+=3)if(oben(P[k])||oben(P[k+1])||oben(P[k+2]))L.push(P[k],P[k+1],P[k+2]);je=Math.max(je,L.length);I.push(L)});
 const A=I.flatMap(L=>{while(L.length<je)L.push(L[0],L[0],L[0]);return L});return Object.assign(fertig(n,A),{je})})();
// chip.js: was ist für diesen Mann zu malen? → [{m, von, bis}, …], alles mit der Lage k.koecher.D
F3.koecherNetze=(m,P,k)=>{const S=m.B.koecher,art=S.art,n=cl(Math.round(P.koecher??MASS[art].voll)-(P.geschoss?1:0),0,MASS[art].voll),A=koerper(art,S.q),L=[{m:A,von:0,bis:A.netz.I.length}];if(n){const b=buendel(art);L.push({m:b,von:0,bis:n*b.je})}return L};
// ══════ Sitz ══════ am ruhenden Mann: B Boden, T Öffnung (Mitte), Z vom Körper weg, in Achsen der ruhenden Figur
const eck=w=>{const x=Math.sin(w),z=Math.cos(w);return[Math.sign(x)*Math.abs(x)**EX,Math.sign(z)*Math.abs(z)**EX]};
const leib=B=>{const pz=B.stoffe?.satz?.brust,gu=B.guertelZeug?1.9:B.m.nackt?0:.9;return y=>B.mass(y,B.dick*(y>-53?1:.4)+Math.max(0,pz?.(y)||0)+(y>-33.5&&y<-25.5?gu:0))};
const armDick=B=>{const A=B.armR,p=Math.max(A.p,A.PS?(A.PS.dick?.7:.35)+.9:.95);return{oben:Math.max(A.F.k0+.4,A.F.V[0],A.F.R[0])+p,ell:Math.max(A.F.V[4],A.F.R[4])+Math.max(A.p,.3),hand:Math.max(2.9,A.F.v[4]+A.p)}};
function sitz(B,art){const M=MASS[art],m=B.m,le=leib(B),mr=[];/* Leib als Tafel je Punkt Höhe, −57 bis −16 */for(let y=-57;y<=-16;y++)mr.push(le(cl(y,-56,-24)));
 const mass=y=>{const f=cl(y+57,0,40.999),i=f|0,h=f-i,a=mr[i],b=mr[i+1];return[0,1,2].map(c=>a[c]+(b[c]-a[c])*h)},ab=M.d+LUFT+(art==='arrow'?(B.umhang?TUCH:0)+(m.panzer?.2:0):B.behang?BEHANG:0),arm=armDick(B),S={art,q:0,mass,ab,arm};
 let T0,B0,Z;if(art==='arrow'){const tief=(y,x)=>{const[w,,H]=mass(y),u=Math.min(.98,Math.abs(x)/w);return H*(1-u**2.25)**(1/2.25)};T0=[-Math.min(8.4,m.sw-2),-54.4,0];B0=[4.8,-28.4,0];const need=t=>-tief(B0[1]+(T0[1]-B0[1])*t,B0[0]+(T0[0]-B0[0])*t)-ab;let zb=Math.min(need(.05),need(.25)),zt=Math.min(need(.75),need(.9),-arm.oben-M.d-.6);for(const t of[.1,.3,.45,.6,.8]){const e=need(t)-(zb+(zt-zb)*t);if(e<0){zb+=e;zt+=e}}B0[2]=zb;T0[2]=zt;Z=[0,0,-1]}
 else{const w=-107*RAD,[ex,ez]=eck(w),[b,,H]=mass(-29),o=ab+.4,nx=Math.sin(w),nz=Math.cos(w);T0=[ex*b+nx*o,-30.4,ez*H+nz*o];const Y=norm([-.06,-.77,.64]);B0=add(T0,Y,-M.L);B0[0]-=1.2;Z=[-1,0,-.18]}
 const Y=norm(sub(T0,B0));B0=add(T0,Y,-M.L);Z=norm(add(Z,Y,-dot(Z,Y)));Object.assign(S,{T0,B0,Y,Z,null0:art==='arrow'?[0,CY,0]:[0,-30,0]});return S}
const stelle=(S,T1,Y)=>{const M=MASS[S.art],o=sub(T1,S.null0),r=v=>v.map(c=>Math.round(c*100)/100);return{teil:M.teil,art:S.art,griff:r(add(o,Y,RAGT[S.art]-1.5)),oeffnung:r(o),raus:r(Y),frei:FREI[S.art]}};
F3.koecherStelle=m=>m.B?.koecher?stelle(m.B.koecher,m.B.koecher.T0,m.B.koecher.Y):null;
// ══════ Lage je Bild ══════ reine Rechnung aus der Haltung. Er wird aus Leib, Arm, Rock und Boden geschoben und behält seine Länge. Gerechnet wird in Achsen des Körperteils
const RAUM=['oberarmR','unterarmR','handR','schenkelR','wadeR'];
function lage(m,P,k,S){const M=MASS[S.art],g=m.gross||1,g2=g*g,R=k.VR[M.teil],O=k.VO[M.teil],hin=p=>{const d=sub(p,O);return R.map(a=>dot(a,d)/g2)},hinR=v=>R.map(a=>dot(a,v)/g2);
 const an=M.teil==='brust'?'becken':'brust',Oa=hin(k.VO[an]),Ra=k.VR[an].map(hinR),A={};for(const n of RAUM)A[n]=hin(k.VO[n]);
 // Boden: Höhe in der Welt eines Punkts in unseren Achsen
 const W0=F3.lage(...(P.ganz?.dreh||[])),wo=P.ganz?.p||[0,0,0],n0=k.ort([0,0,0]),gw=hinR([0,1,2].reduce((s,i)=>add(s,sub(k.ort([+(i===0),+(i===1),+(i===2)]),n0),W0[i][1]),[0,0,0])),n1=hin(n0),grund=2.6-wo[1]+dot(gw,n1);
 const p=P.weg||[],weg=n=>p.some(w=>w[0]===n),H=[];if(!weg('oberarmR'))H.push([A.oberarmR,A.unterarmR,S.arm.oben,S.arm.ell]);if(!weg('unterarmR'))H.push([A.unterarmR,A.handR,S.arm.ell,S.arm.hand]);if(S.art==='bolt'&&!weg('schenkelR')){const f=m.B.beinR;H.push([A.schenkelR,A.wadeR,f.F.V[1]+f.p+.6,f.F.V[4]+f.p+.6])}
 const Bv=P.leben?.koecher,T1=S.T0.slice(),B1=S.B0.slice();if(Bv)for(let i=0;i<3;i++){B1[i]+=Bv[i];T1[i]+=Bv[i]*-.12}
 const sch=S.art==='arrow'?[0,.25,.5,.75,1,1.3]:[0,.35,.7,1,1.35],rA=S.art==='arrow'?M.d+.9:M.d+.5;
 const schieb=(t,x,y,z)=>{const a=cl(t,0,1),n=a*a+(1-a)*(1-a);for(const[Q,f]of[[T1,a/n],[B1,(1-a)/n]]){Q[0]+=x*f;Q[1]+=y*f;Q[2]+=z*f}},lang=()=>{const Y=norm(sub(T1,B1)),e=(M.L-F3.len(sub(T1,B1)))/2;for(let i=0;i<3;i++){T1[i]+=Y[i]*e;B1[i]-=Y[i]*e}};
 const brust=M.teil==='brust';
 for(let l=0;l<5;l++){for(const t of sch){let x=B1[0]+(T1[0]-B1[0])*t,y=B1[1]+(T1[1]-B1[1])*t,z=B1[2]+(T1[2]-B1[2])*t;
   for(const[a,b,ra,rb]of H){const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],u=cl(((x-a[0])*ex+(y-a[1])*ey+(z-a[2])*ez)/(ex*ex+ey*ey+ez*ez||1),0,1),dx=x-a[0]-ex*u,dy=y-a[1]-ey*u,dz=z-a[2]-ez*u,w=Math.sqrt(dx*dx+dy*dy+dz*dz)||1,r=ra+(rb-ra)*u+(t>1?2.4:rA);if(w<r){const f=(r-w)/w*.7;schieb(t,dx*f,dy*f*.5,dz*f)}}}
  // Leib zuletzt, er gewinnt gegen den Arm
  for(const t of sch){if(t>1)continue;const x=B1[0]+(T1[0]-B1[0])*t,y=B1[1]+(T1[1]-B1[1])*t,z=B1[2]+(T1[2]-B1[2])*t,d=[x-Oa[0],y-Oa[1],z-Oa[2]],q=Ra.map(a=>dot(a,d)),ya=q[1],h=glatt((-31-(ya+y)/2)/11),w=brust?h:1-h,X=x*w+q[0]*(1-w),Y=y*w+ya*(1-w),Z=z*w+q[2]*(1-w);if(Y<-57||Y>-17)continue;const[bw,bV,bH]=S.mass(Y),sw=bw+S.ab,sz=(Z>0?bV:bH)+S.ab,kk=(Math.abs(X/sw)**2.3+Math.abs(Z/sz)**2.3)**(1/2.3);if(kk<1&&kk>.05){const f=1/kk-1,px=brust?X*f*.35:X*f,pz=brust?-(sz*Math.max(.02,1-Math.min(1,Math.abs(X/sw))**2.3)**(1/2.3)+Z):Z*f;schieb(t,w*px+(1-w)*(px*Ra[0][0]+pz*Ra[2][0]),(1-w)*(px*Ra[0][1]+pz*Ra[2][1]),w*pz+(1-w)*(px*Ra[0][2]+pz*Ra[2][2]))}}
  // Rock: der Bolzenköcher liegt außen auf dem Stoff
  if(!brust)for(const t of[0,.25,.5,.75]){const x=B1[0]+(T1[0]-B1[0])*t,y=B1[1]+(T1[1]-B1[1])*t,z=B1[2]+(T1[2]-B1[2])*t;if(y<m.B.rock.oben)continue;const[bw,,bH]=S.mass(-26),q=F3.vorTuch(k.rock,F3.rockSpalte(m.B.rock.UM,x/bw,z/bH),x,y,z),d=S.ab-q[0];if(d>0&&d<16){const f=d*.8*(1-glatt(q[4]/6));schieb(t,q[1]*f,q[2]*f*.3,q[3]*f)}}
  lang()}
 let boden=0;// Boden: liegt er darauf, wird der Köcher flach. Was unter ihm steckt, verdeckt der Mann selbst
 for(let l=0;l<3;l++){for(const t of[0,1,(M.L+RAGT[S.art])/M.L]){const Q=add(B1,sub(T1,B1),t),h=dot(gw,Q)+(t>1?1.2:M.d)-grund;if(h>0)boden=Math.max(boden,h),schieb(t,-gw[0]*h,-gw[1]*h,-gw[2]*h)}lang()}
 // Klemmt ihn der Arm oder der Boden plötzlich ein, rutscht er in ein paar Bildern hin, statt zu springen (Gedächtnis aus leben.js, gestellte Haltungen haben keins)
 const tr=P.leben?.koecherTraege;if(tr){const G=tr.S,n=tr.nr-G.nr;if(G.T&&n===0){for(let i=0;i<3;i++){T1[i]=G.T[i];B1[i]=G.B[i]}}else{if(G.T&&n>0&&n<12){for(const[a,b]of[[T1,G.T],[B1,G.B]]){const d=sub(a,b),l=F3.len(d),f=l>RUTSCH*n?RUTSCH*n/l:1;for(let i=0;i<3;i++)a[i]=b[i]+d[i]*f}lang()}G.nr=tr.nr;G.T=T1.slice();G.B=B1.slice()}}
 // BF38a: Die Hand führt den Köcher. P.koecherLage={T Öffnung ab der Mitte des Teils, Y Richtung, w 0..1 wie sehr}
 const KL=P.koecherLage;if(KL&&KL.w>0){const U=add(KL.T,S.null0),V=add(U,KL.Y,-M.L);for(let i=0;i<3;i++){T1[i]+=(U[i]-T1[i])*KL.w;B1[i]+=(V[i]-B1[i])*KL.w}lang()}
 const Y=norm(sub(T1,B1));let Z=S.Z.slice();{/* kleinste Drehung von der Ruhelage */const a=S.Y,c=dot(a,Y),v=kreuz(a,Y),d=dot(v,Z),e=kreuz(v,Z);if(c>-.99)Z=[0,1,2].map(i=>Z[i]*c+e[i]+v[i]*d/(1+c));Z=norm(add(Z,Y,-dot(Z,Y)))}
 const X=kreuz(Y,Z),D=new Float32Array(16),im=v=>[0,1,2].map(i=>R[0][i]*v[0]+R[1][i]*v[1]+R[2][i]*v[2]),o=add(O,im(B1));[X,Y,Z].forEach((v,i)=>D.set(im(v),i*4));D.set([...o,1],12);
 return{D,X,Y,Z,B1,T1,hin,im,boden,stelle:stelle(S,T1,Y)}}
// Umhang: Der Köcher hängt darüber und drückt das Tuch an den Rücken
const druecke=(U,q,M)=>{for(let i=0;i<U.length;i+=3){const p=sub(q.hin([U[i],U[i+1],U[i+2]]),q.B1),x=dot(p,q.X),y=dot(p,q.Y),z=dot(p,q.Z),f=(1-glatt((Math.abs(x)-M.b-1.5)/6))*(1-glatt(-y/7))*(1-glatt((y-M.L)/4)),e=(z+M.d+1.2)*f;if(e>0){const v=q.im(q.Z);U[i]-=v[0]*e;U[i+1]-=v[1]*e;U[i+2]-=v[2]*e}}};
const kn=F3.knochen;F3.knochen=(m,P,sicht)=>{const k=kn(m,P,sicht),S=m.B?.koecher;if(!S||m.allein||P.nurHelm||m.netz.I.length<S.netz*.5/* nur ein Pfeil dieses Mannes im Flug */)return k;k.koecher=lage(m,P,k,S);if(k.umhang&&S.art==='arrow')druecke(k.umhang,k.koecher,MASS.arrow);return k};
const baue0=F3.baue;F3.baue=m=>{const r=baue0(m);if(m.B.koecher)m.B.koecher.netz=m.netz.I.length;return r};
// ══════ Riemen ══════ gehört zum Mann: über die rechte Schulter, quer über die Brust, unter dem linken Arm durch
function riemen(B,S){const{n,m}=B,f=F(n),q=S.q,um=B.umhang?1.5:0,dick=q?.95:1.15,breit=q?1.45:1.15;
 const ort=(x,y,z,nx,ny,nz,atem)=>({p:[x,y,z],n:norm([nx,ny,nz]),atem}),aufLeib=(w,y,h)=>{const r=S.mass(y),[ex,ez]=eck(w),p=[ex*(r[0]+h),y,ez*((ez>0?r[1]:r[2])+h)],a1=Math.exp(-(((y+46.5)/5.5)**2)),a2=Math.exp(-(((y+36)/5)**2))*(.45+(m.frau?0:Math.min(1,m.S.bel*.28))),t=.02,[ax,az]=eck(w-t),[bx,bz]=eck(w+t),c=ez>0?r[1]:r[2];return{p,n:norm([-(bz-az)*c,0,(bx-ax)*r[0]]),atem:[ex*(a1*.62+a2*.25),0,ez*(ez>0?a1*1.15+a2:a1*.4)]}};
 const P=[],xs=-Math.min(6.4,m.sw-4),h0=um+.35;{const[w,V,H]=S.mass(-53.4);/* über die Schulter: von der Öffnung hinten nach vorn */const zv=V*.75,zh=-H*.8;P.push(ort(xs-1.2,-50.6,Math.min(zh,-S.ab+M0)-h0,0,-.1,-1),ort(xs-.6,-53.6,zh-h0-.4,0,-.6,-1),ort(xs,-55.4-h0,zh*.4,0,-1,-.2),ort(xs+.2,-55.5-h0,zv*.35,0,-1,.3),ort(xs+.4,-54-h0*.5,zv+h0,0,-.6,1))}
 const N=20,w0=-Math.asin(cl(Math.abs(xs+.8)/S.mass(-51.5)[0],0,.95));for(let i=0;i<=N;i++){const u=i/N,w=(w0/RAD*.86)*(1-u)+152*u;P.push(aufLeib(w*RAD,-51.6+20.6*u,.35+(u>.75?um*(u-.75)*4:0)))}
 let l=0;const W1=[0];for(let i=1;i<P.length;i++)W1.push(l+=F3.len(sub(P[i].p,P[i-1].p)));
 const E=[[-1,.05],[-.92,.8],[-.4,1],[.4,1],[.92,.8],[1,.05],[0,-.1]],TT={name:'koecherriemen',gruppe:RIEM,licht:1,kn:K.becken,heb:1};
 const quer=P.map((q,i)=>{const t=norm(sub(P[Math.min(P.length-1,i+1)].p,P[Math.max(0,i-1)].p));return norm(kreuz(t,q.n))});
 n.flaeche(TT,P.length,7,(i,j)=>{const o=P[i],[a,h]=E[j],y=o.p[1];return{p:add(add(o.p,quer[i],a*breit),o.n,h*dick),n:norm(add(o.n.map(v=>v*Math.max(.1,h)),quer[i],a*.7)),f:o.atem,k2:K.brust,w:glatt((-31-y)/11)}},W1.map(v=>v*2),28,(z,a)=>{const i=Math.min(P.length-2,z|0),u=W1[i]+(W1[i+1]-W1[i])*(z-i),j=Math.min(6,a*7|0),s=E[j][0]+(E[(j+1)%7][0]-E[j][0])*(a*7-j);if(!q)return[f.seil,(u*.9+s*1.1+20)%2<.8?2:0];if(q===1)return Math.abs(s)>.62?[f.braun,2]:u%5<.8?[f.naht,1]:[f.braun,0];return Math.abs(s)>.6?[f.gold,3]:u%4<1.3?[f.gold,1]:[f.wein,0]});
 // Kleinigkeiten vorn auf der Brust
 const an=(i,ab,o)=>{const c=P[i],p=add(add(c.p,c.n,dick+.2),[0,1,0],ab);return[p,c]},ding=(name,i,ab,r,farbe,S1=8)=>{const[p,c]=an(i,ab),y=p[1],a=n.V.length;n.kugel({...TT,name,licht:4,heb:2},p,r,farbe,S1);for(let o=a;o<n.V.length;o+=BREIT){n.V[o+8]=c.atem?.[0]||0;n.V[o+10]=c.atem?.[2]||0;n.V[o+12]=K.brust;n.V[o+13]=glatt((-31-y)/11)}};
 if(!q)ding('riemenknoten',9,.2,[1.7,1.5,1.1],()=>[f.seil,0]);
 if(q===1){for(const[i,h]of[[9,2.5],[11,2.7],[13,2.4]])ding('riemenzahn',i,h,[.8,1.5,.6],()=>[f.bein,0],6);ding('riemenschnalle',6,0,[1.8,1.7,.7],q1=>Math.abs(q1.s)<.45&&Math.abs(q1.u)<.5?[f.braun,fest(3)]:[f.gold,0],10)}
 if(q===2)ding('riemenscheibe',9,.3,[2.5,2.5,.9],q1=>q1.v>0&&Math.abs(Math.abs(q1.s)-.38)<.2&&q1.u<.25&&q1.u>-.35?[f.nacht,fest(0)]:[f.gold,q1.u>.6?1:0],12)}
const M0=MASS.arrow.d;
// Bolzenköcher ohne Gürtel (freier Oberkörper): schmaler eigener Gurt
const gurt=(B,S)=>{const f=F(B.n),s=[f.seil,f.braun,f.wein][S.q],q0=S.q;B.n.schlauch({name:'koechergurt',gruppe:RIEM,licht:1,kn:K.becken,heb:1},[-31.4,-31.2,-28.9,-28.7].map((y,i)=>{const[w,V,H]=S.mass(-30),d=i%3?1.1:-.3;return{c:[0,y,0],r:[w+d,w+d,V+d,H+d],u:y,e:2.5}}),q=>[s,q0?0:(q.w/9+q.u+90)%2<.8?2:0],28)};
(F3.ZUSATZ??=[]).push(B=>{const{m}=B,def=F3.fernArt?.(m);if(!def||m.koecher===false||m.allein)return;const art=def==='bow'?'arrow':'bolt',wq=m.g?.enemyGear?.weapon?.q??2,S=B.koecher=sitz(B,art);S.q=cl(m.koecher?.q??(wq<=1?0:wq<=5?1:2),0,2);if(art==='arrow')riemen(B,S);else if(m.nackt&&!B.guertelZeug)gurt(B,S);
 // Schwung aus leben.js: reine Zahlen, sie gehen auch an einen eigenen Kern
 (B.haengt??=[]).push({koecher:1,teil:MASS[art].teil,an:S.T0,d:S.Y.map(v=>-v),l:MASS[art].L,art:'koecher'})});
})(typeof window==='object'?window:globalThis);
