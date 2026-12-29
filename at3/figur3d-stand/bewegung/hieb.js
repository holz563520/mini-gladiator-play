// WAS DIE DATEI TUT: BF15 (BEWEGUNG3D_FAHRPLAN.md): der Hieb mit dem Gladius (slash) in drei Ausführungen: Schulterhieb, Rückhand von unten, kurzer Hieb. Treffen, danebenschlagen, abbrechen. Baut auf dem ersten Hieb aus BF4d auf (muster-hieb.js, Rang 20) und geht ihm vor (Rang 20,5). Prüfstand: tools/bf-pruef.cjs BF15.
// Vorabfassung vor BF4: Alle Zahlen stehen im Block SCHRAUBEN, darunter nur noch Rechnung. Anfang und Ende kommen aus der lebenden Deckung, die der Kern übergibt, sie werden nie abgeschrieben.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG,P=node?require('../physik.js'):W.KD3PHYSIK;W.KD_BEWEGUNG=B;
const{T,G,lies,qa,qm,qk,qd,qr,qv,qR,qs,cl,RAD}=P,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
// ══════ SCHRAUBEN ══════ Dreier gelten für [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt.
// Eine Zeile in toelpel und legende: [ms, tief, gewicht, hüfte vor, becken [dreht links, neigt vor, kippt links], brust [ebenso, gegen das Becken], Waffenhand [links, unten, vorn], Klinge w, andere Hand, Ellbogen der Waffenhand]
// Klinge w: Grad über der Waagrechten in der Schlagebene (150 hängt hinter der Schulter, 90 steht, 0 zeigt zum Gegner, −90 hängt, −130 zeigt hinter die linke Hüfte), oder [wohin die Klinge zeigt, wohin die scharfe Seite], beides [links, unten, vorn]
const SCHRAUBEN={
 treffpunkt:400,             // so viele ms zählen die Tafeln bis zum Treffer
 vorhalt:20,                 // ms: so viel eher will der Arm, was er soll
 arm:[{g:1.8,d:.06,hoechst:.55},{g:.5,d:.02,hoechst:.55}],// Waffenarm, anderer Arm: g zieht zurück auf die Bahn, d bremst das Pendeln, hoechst = Bogenmaß, mehr wollen bringt keine Kraft mehr
 schneide:{ab:90,voll:260,hoechst:50,folgt:30,bis:120},// die Hand dreht die scharfe Seite in die wirkliche Flugrichtung: ab diesem Tempo der Klinge (Punkte je s), ganz ab, höchstens so viel Grad, so flink, so viele ms über den Treffer hinaus
 festlegen:[200,225,250],   // ms: danach zielt er nicht mehr nach. Wer jetzt noch ausweicht, dem fährt die Klinge vorbei
 warten:{tempo:.3,bis:235},  // muss er noch einen Schritt warten, holt er langsam weiter aus (Anteil des Tempos), höchstens bis zu diesem Bild (ms)
 folgt:1,                    // Punkte: so viel weiter als am Anfang geplant geht er dem anderen höchstens nach
 geduld:[.12,.12,.05],       // s: so lange wartet er ausgeholt, ob er noch nah genug kommt, dann schlägt er trotzdem zu
 anlauf:[.42,.42,.85],           // so entschlossen tritt er heran (Anteil von kampf.js)
 zurueck:{ab:[90,72,50],tempo:[50,61,74],zieht:[260,331,420]},// so viele ms nach dem Treffer geht das Gewicht wieder über den hinteren Fuß, wie schnell, wie hart
 auslauf:{tempo:[1.4,1.4,1.15],bis:200},// geht er daneben, zieht ihn der Schwung: so viel schneller läuft er gleich nach dem Treffpunkt durch, so viele ms lang
 deckung:[240,260,280],     // ms: mindestens so lange lässt er sich Zeit, bis die Klinge wieder in der Deckung ist
 haelt:180,                  // ms: so lange führt er den Arm in der Deckung noch nach, sonst pendelt die Hand aus
 abbruch:{bremst:[110,95,80],dauer:[560,450,360]},// ms: so lange läuft das Ausholen noch aus, so lange braucht er zurück in die Deckung
 kopf:{haelt:.95,nickt:.6},  // so weit dreht der Kopf gegen Becken und Brust zurück zum Gegner
 arten:[
  {name:'Schulterhieb',ebene:42,treffer:{w:6,gier:.12},// Grad: so schräg läuft er von der rechten Schulter zur linken Hüfte (0 senkrecht, 90 waagrecht), Lage der Klinge im Treffer
   ausholen:[1,1,1],huefte:[1,1,1],schulter:[1,1,1],gewicht:[1,1,1],nachschwingen:[1,1,1],// Regler auf die Tafeln: 1 = wie in der Tafel
   schrittKuerzer:[14.5,12.5,13],// Punkte: so viel kürzer ist der Ausfallschritt als in kampf.js. Kleiner = er trifft auch den, der ausweicht
   zielt:[5,7,12,-1.5],        // Punkte: so weit darf die Hand zum Zielen neben ihre Bahn: seitlich, in der Höhe, zurück, nach vorn
   sitzt:{rumpf:.5,ellbogen:[-.8,.7,-.2],fuehrt:[5,11,1],klinge:-60,dauer:[300,270,230]},// nach dem Treffer: so weit zieht er die Hand durch, dorthin geht die Klinge, so lange, rumpf = so viel vom Durchschwingen lässt der Rumpf weg, bis sie wieder bei ihm ist
   ende:[960,960,930],     // ms: spätestens dann steht er wieder in der Deckung
   legende:[
    [95,5.6,.46,-1.2,[-.13,.04,0],[-.24,.05,0],[-13,-1.6,8.7],78,[10.7,-1.7,13.8],[-.75,.45,-.5]],
    [170,4.2,.34,-1.8,[-.18,.02,0],[-.3,.01,.05],[-17.8,-15.5,-3.5],120,[10,-3.3,17],[-1,.13,-.1]],
    [255,4.6,.44,-1,[0,.05,0],[-.4,.03,.04],[-15,-17,3.2],119,[9,0,17.9],[-1,.38,.17]],
    [327,6,.58,.8,[.12,.1,0],[-.24,.11,0],[-11.4,-11.2,15.1],71,[13,5.8,7.1],[-1,.32,-.06]],
    [400,5.4,.69,1.6,[.26,.14,0],[-.1,.19,0],[-5,-1.8,21.5],'treffer',[11.6,8.4,4],[-.8,.86,-.18]],
    [469,5.4,.67,2.2,[.3,.18,0],[.17,.3,0],[4.2,1.3,21.2],-42,[9.4,11.6,3],[-.6,.69,-.25]],
    [611,5.2,.62,1,[.25,.14,0],[.25,.25,0],[7.9,12.2,14],-70,[11,9.8,4.1],[-.6,.68,-.43]],
    [768,5.2,.56,0,[.12,.08,0],[.16,.13,0],[-1.8,9.5,15.7],-15,[9,4.3,10],[-.75,.43,-.5]]],
   toelpel:[// holt weit aus und verrät sich, Hüfte und Schulter drehen zusammen, der Schlag zieht ihn nach vorn
    [105,1.2,.5,-.6,[0,-.02,0],[-.25,-.06,0],[-14,-5.3,9.1],87,[10,6.6,9],[-.75,.54,-.5]],
    [198,1,.33,-3.6,[-.14,-.1,0],[-.46,-.2,.1],[-17.9,-19.6,-6.1],140,[14,0,11],[-1,.3,-.1]],
    [291,1.2,.42,-2.4,[-.06,-.06,0],[-.47,-.16,.1],[-15,-17,4.4],135,[17,2.2,10.2],[-1,.34,.23]],
    [348,2.1,.62,1.2,[.08,.1,0],[-.19,.16,0],[-11.2,-12.2,15],85,[16,6.2,5.8],[-1,.42,0]],
    [400,3.8,.74,3.2,[.14,.2,0],[.04,.38,0],[-5,-4,19],'treffer',[18.2,6.8,3],[-.8,.65,-.23]],
    [482,4.6,.8,3.8,[.18,.24,0],[.21,.5,0],[7,12.8,18.8],-64,[15,7.5,1.6],[-.6,.77,-.13]],
    [620,4.6,.74,2,[.21,.18,0],[.2,.4,0],[5.9,14.2,14.7],-77,[12.8,5.9,5.1],[-.6,.63,-.19]],
    [765,2.4,.6,.2,[.16,.08,0],[.21,.16,0],[.5,11.5,18],-14,[10,9,5],[-.75,.31,-.4]]]},
  {name:'Rückhand von unten',ebene:58,rueckhand:true,treffer:{w:-4,gier:-.1},// die Hand dreht sich schon beim Ausholen um, die scharfe Seite geht nach oben voran
   ausholen:[1,1,1],huefte:[1,1,1],schulter:[1,1,1],gewicht:[1,1,1],nachschwingen:[1,1,1],
   schrittKuerzer:[8,12.5,12],zielt:[9,14,12,2],sitzt:{rumpf:.9,ellbogen:[-.8,.8,-.2],fuehrt:[-8,-4,-2],klinge:55,dauer:[300,270,230]},ende:[960,960,930],
   legende:[
    [80,4,.48,-.4,[.1,.06,0],[.2,.1,0],[1,4,12],[[.35,-.8,.4],[.1,.4,.9]],[8,1.5,13],[-.8,.5,-.4]],
    [145,3.4,.34,-2,[.28,.1,.04],[.48,.2,.1],[9.5,8.5,8],[[.9,-.15,-.35],[.3,.2,.9]],[7,0,13.5],[-.8,.6,.1]],
    [215,3.6,.44,-1.4,[.14,.12,.03],[.55,.22,.1],[11,11.5,6],-128,[7.5,0,13],[-.8,.6,.1]],
    [327,4.4,.58,.6,[-.04,.1,0],[.34,.15,.04],[3.5,6,18],-72,[11,3,9],[-.8,.7,0]],
    [400,5.2,.68,1.8,[-.16,.08,-.02],[.06,.08,-.04],[-5.5,-1,21.5],'treffer',[15,6,4],[-.8,.8,-.2]],
    [469,4.4,.66,1.8,[-.22,.03,-.03],[-.2,-.02,-.09],[-12.5,-9,18],45,[17,8,1.5],[-1,.5,-.1]],
    [611,4.2,.58,.6,[-.2,.02,-.02],[-.3,-.04,-.08],[-16,-13,12],80,[15,8,4],[-1,.3,-.1]],
    [768,5,.54,0,[-.1,.05,0],[-.16,.05,0],[-13,-5,11],70,[11,6,9],[-.9,.4,-.3]]],
   toelpel:[
    [85,1.4,.52,-.2,[.08,.06,0],[.22,.12,0],[2,4,12],[[.45,-.75,.4],[.1,.4,.9]],[9,2,12],[-.8,.5,-.4]],
    [155,2.6,.36,-2.4,[.24,.14,.05],[.5,.32,.12],[10.5,9,7.5],[[.85,-.3,-.45],[.3,.2,.9]],[8,0,13],[-.8,.6,.1]],
    [232,2.8,.46,-1.8,[.16,.14,.04],[.55,.36,.12],[11.5,12.5,5.5],-135,[9,0,12],[-.8,.6,.1]],
    [348,2.4,.6,1,[.02,.1,0],[.3,.2,.04],[3,6,18],-74,[13,2,8],[-.8,.7,0]],
    [400,1.8,.7,2.6,[-.12,.04,-.02],[.04,.02,-.05],[-5.5,-2,20],'treffer',[17,4,3],[-.8,.7,-.2]],
    [496,1,.68,2.4,[-.22,-.05,-.04],[-.26,-.16,-.12],[-14,-13,16],62,[20,5,0],[-1,.4,-.1]],
    [590,1,.58,.8,[-.22,-.06,-.03],[-.34,-.18,-.1],[-17,-17,9],92,[17,7,3],[-1,.3,-.1]],
    [745,1.8,.54,0,[-.12,0,0],[-.2,0,0],[-11,-.5,14],58,[11,6,9],[-.9,.4,-.3]]]},
  {name:'kurzer Hieb',ebene:30,treffer:{w:8,gier:.08},// aus Hüfte und Handgelenk, vorn abgefangen
   ausholen:[1,1,1],huefte:[1,1,1],schulter:[1,1,1],gewicht:[1,1,1],nachschwingen:[1,1,1],
   schrittKuerzer:[11,11,10],zielt:[6,9,12,0],sitzt:{rumpf:.5,ellbogen:[-.8,.7,-.2],fuehrt:[3,6,-1],klinge:-30,dauer:[290,250,210]},ende:[980,900,820],
   legende:[
    [100,5.2,.46,-.6,[-.1,.05,0],[-.16,.06,0],[-10.5,-3,10.5],72,[10.5,-1,13.5],[-.8,.4,-.4]],
    [180,4.3,.36,-2.4,[-.15,0,0],[-.26,-.03,.04],[-14.5,-11.5,3.5],108,[10,-2,16],[-1,.2,-.1]],
    [262,4.5,.45,-1,[.02,.03,0],[-.32,.01,.03],[-12.5,-12.5,8.5],106,[10,0,15.5],[-1,.35,.1]],
    [335,5.6,.58,.6,[.12,.1,0],[-.18,.11,0],[-9.5,-8,16.5],66,[12,4.5,8],[-1,.4,-.05]],
    [400,6,.67,2,[.22,.14,0],[-.06,.2,0],[-5,-2,21.5],'treffer',[11.6,7,5],[-.8,.8,-.2]],
    [462,6.3,.65,2,[.24,.16,0],[.08,.25,0],[-.5,1.5,21],-14,[10.5,8.5,4.5],[-.7,.7,-.25]],
    [570,5.9,.6,.4,[.18,.1,0],[.08,.15,0],[-.8,3.8,18.5],-12,[10.5,7,6.5],[-.7,.6,-.35]],
    [690,5.4,.55,0,[.08,.07,0],[.04,.1,0],[-4,4,16],12,[9.5,3.5,10],[-.75,.45,-.5]]],
   toelpel:[
    [110,1.2,.48,-.6,[-.03,0,0],[-.18,-.04,0],[-12,-4,10],80,[11,6,9],[-.8,.45,-.4]],
    [200,1.2,.37,-2,[-.12,-.05,0],[-.34,-.14,.06],[-15.5,-14.5,1.5],122,[15,2,10],[-1,.3,-.1]],
    [292,1.6,.47,-.6,[-.03,.02,0],[-.36,-.03,.05],[-13.5,-14,8],118,[16,3,9],[-1,.35,.15]],
    [350,2.2,.62,1.2,[.08,.1,0],[-.14,.15,0],[-10,-9.5,16],78,[16,5.5,6],[-1,.42,0]],
    [400,3.4,.71,2.2,[.13,.16,0],[.02,.28,0],[-5,-3.5,19.5],'treffer',[17,6.5,4],[-.8,.65,-.23]],
    [482,3.8,.75,2.4,[.17,.18,0],[.14,.33,0],[2,5,19.5],-28,[15,7,3],[-.7,.7,-.2]],
    [610,3.6,.69,1,[.17,.13,0],[.13,.24,0],[1.5,7.5,17],-30,[13,6,6],[-.7,.6,-.3]],
    [800,2.2,.58,.1,[.1,.06,0],[.1,.12,0],[-2,7,16],0,[10,7,8],[-.75,.4,-.45]]]}]};
const HIT=SCHRAUBEN.treffpunkt,MITTE=4/9,drei=(L,u)=>u<MITTE?zw(L[0],L[1],u/MITTE):zw(L[1],L[2],(u-MITTE)/(1-MITTE));
// Klinge in der Ebene einer Ausführung. Die scharfe Seite ist +x der Klinge: bei der Vorhand unten, bei der Rückhand umgedreht
const klinge=(A,w,gier=0)=>{const q=qm(qa(0,1,0,gier),qm(qa(0,0,1,-A.ebene*RAD),qm(qa(1,0,0,Math.PI/2+w*RAD),qa(0,1,0,Math.PI/2))));return A.rueckhand?qm(q,qa(0,1,0,Math.PI)):q};
// Klinge frei im Raum: wohin sie zeigt und wohin die scharfe Seite, beides [links, unten, vorn]
const eins=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},lage=(r,s)=>{const Y=eins(r),k=s[0]*Y[0]+s[1]*Y[1]+s[2]*Y[2],X=eins(s.map((v,i)=>v-k*Y[i]));return qR([X,Y,[X[1]*Y[2]-X[2]*Y[1],X[2]*Y[0]-X[0]*Y[2],X[0]*Y[1]-X[1]*Y[0]]])};
for(const A of SCHRAUBEN.arten)A.lage=klinge(A,A.treffer.w,A.treffer.gier);
const H=(A,[ms,tief,gewicht,hv,becken,brust,handR,w,handL,polR])=>[ms,{tief,gewicht,huefte:[0,hv],becken,brust,handR,handL,polR,polL:[.75,.3,-.6],klinge:w==='treffer'?A.lage:Array.isArray(w)?lage(...w):klinge(A,w)}];
const kopf=h=>{const K=SCHRAUBEN.kopf;h.kopf=[-(h.becken[0]+h.brust[0])*K.haelt,-.05-h.brust[1]*K.nickt,-(h.becken[2]+h.brust[2])*.8];return h};
// Tafel für ein Können: Tölpel und Legende mischen, dann die Regler
const FERTIG=new Map();
function tafel(i,u){const k=i+'|'+u;let R=FERTIG.get(k);if(R)return R;const A=SCHRAUBEN.arten[i],TO=A.toelpel.map(z=>H(A,z)),LE=A.legende.map(z=>H(A,z)),n=TO.findIndex(z=>z[0]===HIT),r=x=>drei(A[x],u),mal=(a,f)=>[a[0]*f,a[1],a[2]];
 R=LE.map(([t,h],j)=>[zw(TO[j][0],t,u),B.mische(TO[j][1],h,u)]);const M=R[n][1].handR;R=R.map(([t,h],j)=>{const f=j<n?r('ausholen'):j>n?r('nachschwingen'):1;return[t,kopf({...h,handR:h.handR.map((v,c)=>M[c]+(v-M[c])*f),becken:mal(h.becken,r('huefte')),brust:mal(h.brust,r('schulter')),gewicht:.5+(h.gewicht-.5)*r('gewicht')})]});FERTIG.set(k,R);return R}

// S = der laufende Hieb dieses Mannes: eigene Uhr, damit er auch dann ruhig zu Ende läuft, wenn kampf.js den Schlag schon abgehakt hat
const RANG=20.5/* über muster-hieb.js (20), unter der Probe in tests/bf2.cjs (21) */,LAUF=new WeakMap(),RUHE=new WeakMap()/* seine Grundstellung, zuletzt gesehen */;
const meins=z=>z.schlag&&z.schlag.art==='slash'&&z.KA.klinge===z.KA.werte.klinge.gladius;
function gilt(z){let S=LAUF.get(z.KA);if(S&&S.zeit!==z.M.zeit){/* lag er dazwischen am Boden, ist der alte Hieb vorbei */if(z.M.zeit-S.zeit>.1){LAUF.delete(z.KA);S=null}else S.zeit=z.M.zeit}
 if(meins(z)){if(!S||S.nr!==z.tat.nr){S={nr:z.tat.nr,i:z.schlag.i,zeit:z.M.zeit,ms:0,tms:0,K:null,ab:z.KA.haltung||null,tempo:z.schlag.tempo};LAUF.set(z.KA,S);/* kern.js sagt einer unterbrochenen Bewegung mit niedrigerem Rang nicht Bescheid (siehe BF4d) */for(const d of B.zuege.values())if((d.rang||0)<RANG&&d.id!=='musterHieb')d.gilt(z)}return S}
 if(S&&!z.tat){if(S.ms<HIT&&S.stopp==null&&!S.traf&&z.M.modus==='steht')S.stopp=0;/* abgebrochen: Er hat ausgeholt und zieht nicht durch */if(S.stopp!=null?S.stopp<drei(SCHRAUBEN.abbruch.dauer,z.u):S.ms<(S.ende||1e9)+(S.ende?SCHRAUBEN.haelt:0))return S}
 if(S)LAUF.delete(z.KA);if(!z.tat&&z.KA.haltung)RUHE.set(z.KA,z.KA.haltung);return false}
// ── Geführter Arm (aus BF4d) ── Der Arm hängt an weichen Muskeln: Ohne Führung kommt er ein Zehntel zu spät und pendelt danach aus. Darum schaut er in jedem Bild, wie Schulter und Ellbogen wirklich stehen und wie schnell sie sich drehen, und spannt entsprechend mehr oder weniger an. Die Höchstkraft der Muskeln bleibt, wie sie ist
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v};
const ARM=14,gelenke=(p,pol)=>{const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>({p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])});
const fuehre=(z,S,s,o,e)=>{const n=s?'L':'R',fu=SCHRAUBEN.arm[s],M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const Wi=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(Wi(T['oberarm'+n]),Wi(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(Wi(T['unterarm'+n]),Wi(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fu.g),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fu.g+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst);
 const v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4));/* muskeln.js zieht die Hand nur ein Stück je Bild nach, das wird hier vorweggenommen */
 const f=1-Math.exp(-(z.tat?60:30)*z.dt),Z=M.Z,p=add(Z.hand[s],sub(v.p,Z.hand[s]),1/f),pol=add(Z.pol[s],sub(v.pol,Z.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=o['hand'+n].map((x,i)=>zw(x,h[i],e));o['pol'+n]=o['pol'+n].map((x,i)=>zw(x,pol[i],e))};
// ── Schneide voran (N11) ── Wohin fliegt die Klinge wirklich? Dorthin dreht die Hand die scharfe Seite, nur um die Längsachse der Klinge, Hand und Spitze bleiben auf ihrer Bahn
function schneide(z,S,o){const X=SCHRAUBEN.schneide,KA=z.KA,FR=qa(0,1,0,z.M.blick),sp=KA.stelle(KA.klinge.schlag),alt=S.sp;S.sp=sp;let will=0;const fliegt=z.tat&&!z.tat.aus&&S.stopp==null&&S.ms<HIT+X.bis;
 if(alt&&fliegt){const Y=qd(o.klinge,[0,1,0]),v=qd(qk(FR),sub(sp,alt)).map(c=>c/z.dt),q=sub(v,Y.map(c=>c*dot(v,Y))),n=len(q),e=qd(o.klinge,[1,0,0]);if(n>X.ab){const w=Math.atan2(dot(kreuz(e,q),Y),dot(e,q));/* beim Ausholen fliegt die Klinge rückwärts, da bleibt die Hand, wie sie ist */if(Math.abs(w)<1.75)will=cl(w,-X.hoechst*RAD,X.hoechst*RAD)*sanft((n-X.ab)/(X.voll-X.ab))}}
 S.roll=(S.roll||0)+(will-(S.roll||0))*(1-Math.exp(-X.folgt*z.dt*(fliegt?1:.3)));if(Math.abs(S.roll)>1e-4)o.klinge=qm(o.klinge,qa(0,1,0,S.roll))}
const FELDER=['tief','gewicht','huefte','becken','brust','kopf','handR','handL','polR','polL','klinge'],nur=h=>Object.fromEntries(FELDER.map(k=>[k,h[k]]));
function haltung(z,g){const S=LAUF.get(z.KA),u=z.u,A=SCHRAUBEN.arten[S.i],ENDE=drei(A.ende,u);if(!S.K){const a=S.ab||g;S.fest=drei(SCHRAUBEN.festlegen,u);S.K=[[0,nur(a)],...tafel(S.i,u),[ENDE,nur(RUHE.get(z.KA)||a)]]}
 const t=z.schlag,dt=z.dt*1000;
 // Uhr: läuft mit kampf.js auf den Treffer zu. Hält kampf.js an, weil noch ein Schritt fehlt, holt er langsam weiter aus, statt einzufrieren, und kommt trotzdem pünktlich an
 if(S.stopp!=null){const b=drei(SCHRAUBEN.abbruch.bremst,u);S.ms+=dt*(S.lauf||0)*Math.max(0,1-S.stopp/b)**2;S.stopp+=dt}
 else if(t&&t.ms<=t.hit&&S.ms<HIT){const d=t.ms-S.tms,m=d>0?d*(HIT-S.ms)/Math.max(d,t.hit-S.tms):0,X=SCHRAUBEN.warten,vor=S.ms;S.tms=t.ms;S.ms=Math.min(HIT,S.ms+Math.max(m,S.ms<X.bis?dt*S.tempo*X.tempo*cl((X.bis-S.ms)/40,0,1):0));S.lauf=(S.ms-vor)/dt;/* kampf.js wartet sonst bei jedem Können gleich lang */if(!z.tat.los&&(z.tat.wartet||S.fern&&S.ms>=X.bis-40)){S.wart=(S.wart||0)+z.dt;if(S.wart>drei(SCHRAUBEN.geduld,u)){const w=z.KA.werte.schritt;z.tat.wartet=Math.max(z.tat.wartet||0,S.fern?9:w.geduld+.01);z.tat.ms=Math.max(z.tat.ms,t.hit*w.lauert)}}}
 else S.ms+=dt*S.tempo*(S.sitzt==null?zw(drei(SCHRAUBEN.auslauf.tempo,u),1,sanft((S.ms-HIT)/SCHRAUBEN.auslauf.bis)):1);
 const vor=SCHRAUBEN.vorhalt,LENKT=A.zielt,NACH=A.sitzt;let o=B.kurve(S.K,S.ms,{handR:vor,klinge:vor,polR:vor,handL:vor});
 if(z.zielt&&S.stopp==null&&S.ms<HIT+190){/* Zielen: Die ganze Bahn rückt so zur Seite, dass die Klinge im Treffpunkt die Stelle erreicht. Nach vorn reckt er sich kaum nach: Wer rechtzeitig zurückweicht, dem fährt die Klinge vorbei */const k=B.kurve(S.K,HIT).handR;if(!S.off||S.ms<S.fest)S.off=z.zielt.hand.map((v,i)=>cl(v-k[i],-LENKT[i],i===2?LENKT[3]:LENKT[i]));o.handR=add(o.handR,S.off,z.zielt.e)}
 /* Der Schlag sitzt oder wurde aufgefangen: nicht weiter durch den anderen hindurchdrücken. Er zieht die Klinge an sich, der Rumpf schwingt noch aus */
 if(z.tat&&z.tat.aus&&S.sitzt==null){S.sitzt=S.ms;S.traf=1;const K=z.M.K,q=qk(qa(0,1,0,z.M.blick)),h=qd(q,sub(lies.punkt(K,T.unterarmR,[0,14,0]),lies.bezug(K,T.brust)));S.hand=h.map((v,i)=>zw(v,o.handR[i],.6));S.kl=qm(q,lies.q(K,13))}
 if(S.sitzt!=null){const E=S.K[S.K.length-1][1],x=sanft((S.ms-S.sitzt)/drei(NACH.dauer,u)),f=sanft((S.ms-S.sitzt)/60),r=B.mische({handR:S.hand,klinge:S.kl,polR:NACH.ellbogen},{handR:add(E.handR,[-4,-1,-4]),klinge:E.klinge,polR:E.polR},x),b=Math.sin(Math.PI*Math.sqrt(x));r.handR=add(r.handR,NACH.fuehrt,b);r.klinge=qs(r.klinge,klinge(A,NACH.klinge),b*.7);const h=B.kurve(S.K,HIT),k=NACH.rumpf*f;r.becken=o.becken.map((v,c)=>zw(v,h.becken[c],c?0:k));r.brust=o.brust.map((v,c)=>zw(v,h.brust[c],c?0:k));o=B.mische(o,r,f);kopf(o)}
 schneide(z,S,o);
 let r=o,e=sanft(S.ms/80);
 if(S.stopp!=null){/* Abbruch: Das Ausholen läuft weich aus, dann sinkt alles gemeinsam zurück in die lebende Deckung */const x=S.stopp/drei(SCHRAUBEN.abbruch.dauer,u);r=B.mische(o,nur(g),sanft(x));e*=1-sanft((x-.6)/.4)}
 else if(!z.tat){/* kampf.js hat den Schlag abgehakt, g ist wieder die lebende Deckung: weich dorthin, gerechnet ab diesem Augenblick */if(S.frei==null){S.frei=S.ms;S.ende=Math.max(ENDE,S.ms+drei(SCHRAUBEN.deckung,u))}r=B.mische(o,nur(g),sanft((S.ms-S.frei)/(S.ende-S.frei)));e*=1-sanft((S.ms-S.ende)/SCHRAUBEN.haelt)}
 fuehre(z,S,0,r,e);fuehre(z,S,1,r,e);return r}
// Ausfallschritt und zurück (aus BF4d): Der hintere Fuß bleibt stehen. Gleich nach dem Schlag drückt er sich vom vorderen ab und kommt wieder über den hinteren
function weg(z,F){const S=LAUF.get(z.KA),X=SCHRAUBEN,u=z.u;if(!S||S.stopp!=null)return;const A=X.arten[S.i];
 if(S.ms<HIT){const t=z.tat;if(t&&t.hin&&F.imAusfall()&&!S.kurz){S.kurz=1;const x=t.hin[0]-F.r[0],y=t.hin[1]-F.r[1],n=Math.hypot(x,y)||1,m=Math.max(0,Math.min(n,z.KA.werte.fuehrung.ausfall.slash*1.25)-drei(A.schrittKuerzer,u));F.ausfall([F.r[0]+x/n*m,F.r[1]+y/n*m],(t.hit-t.ms)/1000/t.tempo*.96)}
  if(!F.imAusfall()){F.zieht*=drei(X.anlauf,u);/* Mit dem Ausholen steht fest, wie weit er herantritt: Weicht der andere zurück, läuft er ihm nicht nach */if(!S.r0){S.r0=F.r.slice();S.weit=Math.hypot(F.ziel[0]-F.r[0],F.ziel[1]-F.r[1])+X.folgt}const x=F.ziel[0]-S.r0[0],y=F.ziel[1]-S.r0[1],n=Math.hypot(x,y);if(n>S.weit){S.fern=n>S.weit+X.folgt*4;F.ziel=[S.r0[0]+x/n*S.weit,S.r0[1]+y/n*S.weit]}}if(S.wart>drei(X.geduld,u)&&!F.imAusfall())F.ziel=F.r.slice();/* er läuft keinem nach */if(F.luft[1])S.nach=1;else if(S.nach===1)S.nach=2;F.eile=F.imAusfall()||u<.7&&S.nach!==2;return}
 if(F.imAusfall())return;if(!S.hin){const a=z.M.K.anker[1],q=F.platz(1,F.r);S.hin=a?[F.r[0]+a.ort[0]-q[0],F.r[1]+a.ort[2]-q[2]]:F.r.slice()}F.ziel=S.hin;const R=X.zurueck,los=sanft((S.ms-HIT-drei(R.ab,u))/160);F.tempo=drei(R.tempo,u);F.zieht=zw(25,drei(R.zieht,u),los)}
// Je Ausführung eine Anmeldung, weil der Kern zum Zielen die Lage der Klinge im Treffer braucht
SCHRAUBEN.arten.forEach((A,i)=>W.KD_BEWEGUNG.zug('hieb'+(i+1),{weg,rang:RANG,weich:.1,trefferKlinge:A.lage,zielt:false,gilt:z=>{const S=LAUF.get(z.KA);if(meins(z)?z.schlag.i!==i:S?S.i!==i:i>0)return false;const s=gilt(z);return s&&s.i===i?s.nr:false},haltung}));
const API={SCHRAUBEN,klinge,tafel,vergiss:()=>FERTIG.clear()};
// ══════ Prüfstand ══════ hieb1 bis hieb3 treffen (stehen in pruefstand.js), hiebDaneben steht in muster-hieb.js. Hier dazu: Rückhand und kurzer Hieb gehen daneben, alle drei werden abgebrochen
const DANEBEN2D=`function(R,A,B,t,dt){const p=R.plan[0];if(!p||!(p.H>0))return 0;const u=t-p.H+.12,T=.214,w=(R.o.w||0)*Math.PI/180;if(u>=0){const v=Math.min(1,u/T);B.x+=26*v*Math.cos(w);B.y+=26*v*Math.sin(w);if(u<T){B.jumpTimer=(T-u)*1.12;B.jumpAngle=B.a+Math.PI}}if(t>=p.H-.04)p.da=1;if(t>=p.H&&!p.vorbei){p.vorbei=1;return 1}return 0}`;
const ABBRUCH2D=`function(R,A,B,t,dt){const p=R.plan[0];if(p&&p.H>0&&t>p.ab+(p.H-p.ab)*.62)R.plan.length=0;return 0}`;
const WEIT=44,daneben=form=>(Q,o)=>{const q=Q.duell(o,{d:80}),[A,C]=q.leute,s0=q.schritt;A.KA.steh=C.KA.steh=1;q.schlag=()=>A.KA.tat;let i=-40,da=0;q.schritt=()=>{if(!da&&i>=36){da=1;A.KA.greife('slash',{form,ziel:'brust',genau:o.stufe>7})}const t=A.KA.tat;if(da===1&&t){da=2;const w=A.M.blick,b=C.KA.fu.r;C.KA.geht={ziel:[b[0]+Math.sin(w)*WEIT,b[1]+Math.cos(w)*WEIT],tempo:130,zieht:1400}}i++;s0()};return q},
 bricht=form=>(Q,o)=>{const q=Q.duell(o,{d:80}),[A,C]=q.leute,s0=q.schritt;A.KA.steh=C.KA.steh=1;q.schlag=()=>A.KA.tat;let i=-40,da=0;q.schritt=()=>{if(!da&&i>=36){da=1;A.KA.finte('slash',{form,ziel:'brust'})}i++;s0()};return q},zwei=(nur,skript)=>({d:62,tut:[{was:'schlag',ab:.6,art:'slash',nur,stelle:'chest'}],skript});
const PRUEF={hiebDaneben2:{schritt:'BF15',titel:'Rückhand geht daneben',art:'schlag',dauer:2.8,zwei:zwei(1,DANEBEN2D),drei:daneben(1)},hiebDaneben3:{schritt:'BF15',titel:'Kurzer Hieb geht daneben',art:'schlag',dauer:2.8,zwei:zwei(2,DANEBEN2D),drei:daneben(2)},
 hiebAbbruch1:{schritt:'BF15',titel:'Hieb abgebrochen',art:'schlag',dauer:2.4,zwei:zwei(0,ABBRUCH2D),drei:bricht(0)},hiebAbbruch2:{schritt:'BF15',titel:'Rückhand abgebrochen',art:'schlag',dauer:2.4,zwei:zwei(1,ABBRUCH2D),drei:bricht(1)},hiebAbbruch3:{schritt:'BF15',titel:'Kurzer Hieb abgebrochen',art:'schlag',dauer:2.4,zwei:zwei(2,ABBRUCH2D),drei:bricht(2)}};
API.pruef=PRUEF;if(node)module.exports=API;else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
