// WAS DIE DATEI TUT: FS14 (NATUERLICH_FAHRPLAN.md): Aufstehen aus jeder Liegehaltung (M.natur.aufstehen). Nur Bild, nur im Kampffenster von AT3, seit FS19 eingeschaltet, aus mit ?fs14=0. Baut auf liegen.js (FS13) auf, löst die Schlüsselbilder zum Aufstehen aus sturz-fx.js ab.
// Neun Wege (WEGE): Rücken, Bauch und Seite, je für Anfänger, Geübte und Veteranen; vom Rücken gehen Geübte je nach Liegehaltung und Wunde durchs Sitzen oder über die Seite auf Hände und Knie.
//  · Anfänger: der erste Versuch misslingt, er rappelt sich hoch, tastet nach seiner Waffe, stützt sich schwer aufs Knie und schwankt oben noch einmal.
//  · Geübte: aufstützen, ein Knie, Hand aufs Knie, das Gewicht geht über den vorderen Fuß, dann drückt er sich hoch und zieht den hinteren Fuß nach.
//  · Veteranen: greifen die Waffe, ohne hinzusehen, rollen über den runden Rücken ab oder springen aus dem Stütz in die Hocke, der Blick bleibt am Gegner.
// So geht es: Beim ersten Bild wird aus der zuletzt gemalten Lage und dem Weg eine Folge von Schlüsselbildern gebaut (im Maß der Figur, x nach vorn, y nach unten, Boden 0), danach nur noch abgespielt. Darum kein Sprung am Anfang; am Ende geht jedes Glied in das über, was sonst gemalt würde.
//  · Hält er sich im Kampf auf dem Knie (a.riseHold), versucht er es einmal, sackt zurück und kommt danach hoch. Geben die Beine am Ende nach (Kampf), fällt er aus genau dieser Haltung.
//  · Waffe und Schild liegen, wo das Spiel sie liegen lässt, bis die Hand sie greift (gemalt von fallen.js, FS12).
//  · FS50 (aus mit ?fs50=0): Er greift, solange er tief genug ist, und beugt sich so weit hin (beuge), bis die Hand das Stück erreicht. Es liegt still, bis sie zupackt. Danach zieht er die Klinge flach
//    über den Sand auf der Seite des Betrachters nach vorn (schwenk), nie am eigenen Körper vorbei; erst wenn sie nach vorn zeigt, hebt er sie.
//  · Wird das Aufstehen unterbrochen (kampfunfähig, tot, wieder am Boden), geht die Lage in NACH Sekunden in die neue über.
// Vom Kampf vorgegeben und unverändert: wann, wie lange, wo. Kein Kampfzufall, kein Spielstand, nichts am Kämpfer. Mit nur einem Bein geht es wie in FS13 ins Kriechen über. Wirft etwas einen Fehler, malt wieder, was vorher malte.
(()=>{
const NEU=!(typeof document!=='undefined'&&document.currentScript?.dataset.fs50==='0')/* FS50: zugreifen und schwenken, aus mit ?fs50=0 */,M=window.MG,F0=M&&M.fallFx,N=M&&M.natur,Q=N&&N.schwerkraft,L=N&&N.liegen;if(!Q||!L||N.aufstehen||!F0.evalClip)return;
const{lage,raus,rein,streu,LIEGT}=Q,{knie}=L,kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},zw=(a,b,u)=>a+(b-a)*u,dreh=w=>Math.atan2(Math.sin(w),Math.cos(w));
const ARM=26.6,KNIE=.54/* hier hält der Kampf ihn auf dem Knie fest (sim.js, riseHold) */,AUS=.14,NACH=.3,ZUG=.07,KAN=17;
// Kanäle wie in sturz-fx.js (F0.evalClip): 0,1 Hüfte · 2 Neigung · 3 Vorlage · 4,5 Kopf · 6,7 hinterer Fuß · 8,9 vorderer Fuß · 10,11 vordere Hand · 12,13 hintere Hand · 14,15 Winkel hinterer, vorderer Fuß · 16 Waffe
const HUEFT={r:[6,-30],f:[-6,-30]};
// Fuß: Sohle flach (steht = 1) oder rechtwinklig am Schienbein, so stehen beim Knien die Zehen im Sand
function fuss(X,n,p){const q=knie(HUEFT[n],rein(X,p[0],p[1])),a=raus(X,...q.k),b=raus(X,...q.f);return zw(kl(dreh(-Math.atan2(b[0]-a[0],b[1]-a[1])+.25),-.6,1.9),0,p[2]||0)}
// Taste: [Zeit, Hüfte, Neigung, Vorlage, Kopf, vorderer Fuß, hinterer Fuß, vordere Hand, hintere Hand, Waffe]. Fuß [x, y, steht], Hand [x, y] im Feld oder [x, y, 1] am Körper
function taste([p,h,t,l,k,r,f,m,o,w]){const X=lage(h[0],h[1],t),pt=q=>q[2]?raus(X,q[0],q[1]):q,a=pt(m),b=pt(o);return{p,v:[h[0],h[1],t,l,k[0],k[1],f[0],f[1],r[0],r[1],a[0],a[1],b[0],b[1],fuss(X,'f',f),fuss(X,'r',r),w??.4]}}
// Weicher Verlauf ohne Überschwingen: Bleibt ein Wert in zwei Tasten gleich, steht er dazwischen still (ein Fuß, der steht, steht)
function glatt(K){const n=K.length;for(let i=0;i<n;i++){const k=K[i];k.m=new Array(KAN).fill(0);if(!i||i===n-1)continue;const a=K[i-1],b=K[i+1];for(let c=0;c<KAN;c++){const d0=(k.v[c]-a.v[c])/(k.p-a.p),d1=(b.v[c]-k.v[c])/(b.p-k.p);if(d0*d1<=0)continue;const s=(b.v[c]-a.v[c])/(b.p-a.p);k.m[c]=Math.sign(s)*Math.min(Math.abs(s),3*Math.min(Math.abs(d0),Math.abs(d1)))}}return K}

// ══════ Das letzte Stück: vom Knie oder aus der Hocke in den Stand ══════
const STEHT=[1,[0,-30],0,0,[0,0],[14,0,1],[-13,0,1],[16,-42,1],[-9,-40,1],-.6];
const HOCH={
 // Hand aufs Knie, das Gewicht geht über den vorderen Fuß, erst dann hebt sich die Hüfte, der hintere Fuß kommt nach
 knie:[[KNIE,[-3,-16.5],.16,3,[1,1.5],[14,0,1],[-21,-4],[19,-19],[-9,-15],.75],[.64,[4,-17.5],.46,3,[1,1],[14,0,1],[-19,-4],[20,-18.5],[-2,-17],.7],[.76,[5,-23.5],.4,3,[1,.5],[14,0,1],[-15,-4],[21,-23],[-3,-24],.4],[.87,[1.5,-28.4],.14,1,[0,0],[14,0,1],[-13,0,1],[18,-38,1],[-8,-37,1],-.2],STEHT],
 // Anfänger: tiefer Kopf, drückt mit beiden Händen, kommt mit zu viel Schwung hoch und fängt sich
 schwer:[[KNIE,[-3,-16],.36,4,[1,3.5],[14,0,1],[-21,-4],[19,-18],[3,-15],.9],[.65,[4,-17],.66,4,[1,3],[14,0,1],[-20,-4],[21,-17],[15,-17],.9],[.76,[7,-22.5],.62,4,[1,2],[14,0,1],[-13,-5],[23,-20],[14,-21],.8],[.86,[5,-27.5],.3,3,[1,1],[14,0,1],[-10,-2.5,1],[27,-30],[-12,-32],.2],[.94,[-2,-29],-.1,-2,[-1,0],[14,0,1],[-13,0,1],[20,-39,1],[-17,-38,1],-.3],STEHT],
 // Veteran: aus der tiefen Hocke über beiden Füßen, Waffe und Schild gleich oben
 hocke:[[KNIE,[-1,-12.5],.42,4,[.5,-.5],[14,0,1],[-13,0,1],[25,-23],[14,-27],-.1],[.68,[2.5,-19],.42,4,[.5,-.5],[14,0,1],[-13,0,1],[27,-34],[14,-36],-.35],[.83,[1.5,-27.5],.17,2,[0,0],[14,0,1],[-13,0,1],[19,-43,1],[1,-42,1],-.6],STEHT],
 // Vorderes Bein verletzt: das gesunde hintere trägt, das kranke wird zuletzt vorgesetzt
 lahm:[[KNIE,[-6,-16.5],.34,3,[1,2],[-20,-4],[3,0,1],[8,-15],[0,-19],.9],[.66,[-1,-18],.6,4,[1,1.5],[-18,-4],[3,0,1],[12,-15],[5,-18],.9],[.78,[-1,-24.5],.42,3,[1,1],[-8,-5],[3,0,1],[16,-24],[2,-24],.5],[.88,[0,-28.4],.16,1,[0,0],[14,0,1],[-6,-3,1],[18,-38,1],[-8,-37,1],-.1],[.95,[0,-29.7],.04,.3,[0,0],[14,0,1],[-13,0,1],[17,-41,1],[-9,-39,1],-.45],STEHT]};

// ══════ Neun Wege bis dorthin ══════ S = Beginn: {h, t, l, k, r, f, m, o, w} · W Waffe greifen, S Schild greifen (Anteil des Aufstehens) · tast: tastet er vorher danach
const WEGE={
 rueckenSitz:{hoch:'knie',W:.33,S:.37,T:S=>[
  [.12,S.h,S.t+.14,1,[3,1],[13,0,1],S.f,[12,-37,1],[-45,3]],
  [.26,[-16,-5.5],-.82,1,[3,1.5],[14,0,1],[3,0],[-9,-20],[-38,1]],
  [.36,[-13.5,-6.5],-.5,2,[3,1.5],[14,0,1],[-9,-1],[-6,-8],[-33,1]],
  [.45,[-10,-10],-.02,3,[2,2],[14,0,1],[-20,-3],[6,-14],[-24,-2]]]},
 rueckenSeite:{hoch:'knie',W:.35,S:.39,T:S=>[
  [.13,S.h,S.t+.1,4,[3,2],[9,-2],[6,3],[10,-40,1],[-44,3]],
  [.26,[-14,-5.5],-.72,4,[3,2],[7,1],[-1,0],[-9,2],[-36,1]],
  [.34,[-8,-11],.35,4,[1,3],[-7,-2],[-17,-4],[15,1],[-2,-6]],
  [.4,[-6,-12.5],.92,3,[-1,1],[-8,-3],[-21,-4],[24,1],[13,-3]],
  [.47,[-5,-15.5],.55,3,[0,2],[4,-6],[-21,-4],[20,-6],[4,-12]]]},
 rueckenRappeln:{hoch:'schwer',W:.42,S:.45,tast:true,T:S=>[
  [.1,[S.h[0],S.h[1]-.5],S.t+.44,2,[4,1.5],[18,-8],[8,-3],[13,-52,1],[4,-53,1]],
  [.18,S.h,S.t+.03,-1,[-2,0],[15,0],[9,7],[-24,2],[-50,4]],
  [.25,[S.h[0]+1,S.h[1]-1],S.t+.2,3,[3,1.5],[12,0,1],[8,3],[-16,3],[-44,3]],
  [.35,[-14.5,-5.5],-.72,4,[3,2.5],[13,0,1],[2,1],[-12,2],[-36,1]],
  [.45,[-11,-9],.05,5,[2,4],[14,0,1],[-18,-3],[-1,-3],[-17,-4]]]},
 rueckenRolle:{hoch:'hocke',W:.09,S:.12,T:S=>[
  [.08,[S.h[0],S.h[1]-.5],S.t-.1,3,[4,2],[2,-13],[-3,-10],[-15,1],[-41,2]],
  [.19,[-19,-7],-1.82,5,[4,2.5],[-19,-33],[-24,-30],[-22,-19],[-38,-14]],
  [.31,[-14,-5.5],-1.12,6,[4,2.5],[6,-17],[1,-14],[-6,-24],[-14,-26]],
  [.4,[-10,-7],-.42,6,[3,2],[14,0,1],[-3,-3],[8,-24],[2,-25]],
  [.47,[-6,-10],.12,5,[1.5,.5],[14,0,1],[-13,0,1],[19,-23],[10,-26]]]},
 bauchStuetz:{hoch:'knie',W:.35,S:.39,T:S=>[
  [.12,[S.h[0],S.h[1]-.4],S.t-.05,0,[-2,-1],[13,6],[10,4],[63,7],[59,-2]],
  [.25,[38,-9],1.12,1,[-2.5,-1],[13,4],[9,1],[64,4],[58,-3]],
  [.36,[23,-18],1.12,2,[-2,0],[14,-2],[7,-4],[52,3],[47,-5]],
  [.45,[10,-18.5],.72,3,[0,1],[14,0,1],[-10,-4],[36,-3],[25,-12]]]},
 bauchRappeln:{hoch:'schwer',W:.42,S:.45,tast:true,T:S=>[
  [.09,[S.h[0],S.h[1]-.4],S.t-.12,0,[-3,-1],[14,6],[10,4],[66,8],[60,-1]],
  [.16,S.h,S.t,0,[1,2],[14,8],[11,6],[66,8],[61,0]],
  [.24,[40,-5],1.2,1,[-2,0],[14,5],[10,2],[67,5],[61,-3]],
  [.33,[29,-19.5],1.5,1,[0,1],[14,3],[11,0],[61,5],[55,-4]],
  [.42,[18,-18],1.08,3,[0,3],[13,-2],[2,-4],[44,4],[40,-5]],
  [.48,[7,-17],.66,4,[1,4],[14,-3],[-13,-4],[32,-2],[24,-9]]]},
 bauchSprung:{hoch:'hocke',W:.1,S:.13,T:S=>[
  [.1,[S.h[0],S.h[1]-.5],S.t-.05,1,[-3,-1.5],[14,6],[10,4],[59,7],[56,-2]],
  [.2,[36,-15],1.33,1,[-3,-1.5],[13,3],[8,0],[60,5],[56,-3]],
  [.31,[21,-18],1.2,3,[-2.5,-1],[14,-8],[-1,-9],[52,3],[48,-4]],
  [.38,[12,-15.5],.95,4,[-1.5,-.5],[14,0,1],[-13,0,1],[42,-3],[37,-7]],
  [.46,[3,-13],.62,4,[0,-.5],[14,0,1],[-13,0,1],[31,-15],[21,-19]]]},
 seiteStuetz:{hoch:'knie',W:.34,S:.38,T:S=>[
  [.13,[S.h[0]-1,S.h[1]-.5],S.t-.12,3,[0,0],[23,7],[19,1],[62,8],[56,-2]],
  [.26,[33,-8],.72,2,[0,1],[20,4],[15,-1],[55,5],[48,-5]],
  [.37,[20,-16.5],.98,3,[0,2],[8,-3],[3,-4],[43,3],[37,-6]],
  [.46,[8,-17],.55,3,[0,2],[11,-5],[-13,-4],[30,-8],[17,-13]]]},
 seiteRolle:{hoch:'hocke',W:.11,S:.14,T:S=>[
  [.11,[S.h[0]-1,S.h[1]-.5],S.t-.05,4,[-1,-1],[25,4],[21,-1],[56,8],[55,-3]],
  [.22,[33,-10],.92,3,[-1.5,-1],[17,-2],[13,-4],[57,4],[51,-4]],
  [.32,[20,-14],.8,4,[-1,-1],[14,0,1],[0,-7],[45,0],[39,-7]],
  [.39,[11,-14],.72,4,[-.5,-.5],[14,0,1],[-13,0,1],[37,-7],[29,-13]],
  [.47,[3,-12.5],.52,4,[.5,-.5],[14,0,1],[-13,0,1],[29,-19],[18,-23]]]}};

// ══════ Welcher Weg? ══════ stufe 1 bis 10 · w = {rumpf: Wunde an Bauch oder Brust, schwach 0 bis 1, lahm: vorderes Bein}
function waehle(halt,stufe,z,w={}){const s=(L.HALTUNG[halt]||{}).s||-1,seite=/^(seite|gekruemmt)$/.test(halt);let art=stufe<3.5?0:stufe<7.5?1:2;if(w.schwach>.55||w.lahm&&art===2)art=Math.min(art,1);if(w.schwach>.75)art=0;
 if(s<0)return art===0?'rueckenRappeln':art===2?'rueckenRolle':w.rumpf||/^(armUnter|weggedreht)$/.test(halt)||z<.25?'rueckenSeite':'rueckenSitz';
 if(seite)return art===2?'seiteRolle':art===0?'bauchRappeln':'seiteStuetz';return['bauchRappeln','bauchStuetz','bauchSprung'][art]}
// ══════ FS50: zugreifen und schwenken ══════ W Waffe, S Schild [Hand ist dort, sie hebt an], von der ersten bis zur letzten Zahl bleibt er hingebeugt. E: die Klinge zeigt nach vorn, x: dorthin zieht sie der Griff (ohne x liegt sie schon vorn)
const GRIFF={rueckenSitz:{W:[.15,.19],S:[.19,.23],E:.44,x:11},rueckenSeite:{W:[.13,.16],S:[.16,.19],E:.42,x:20},rueckenRappeln:{W:[.22,.26],S:[.17,.2],E:.48,x:12},rueckenRolle:{W:[.08,.1],S:[.1,.12],E:.38,x:9},
 bauchStuetz:{W:[.18,.22],S:[.14,.18],E:.34},bauchRappeln:{W:[.2,.24],S:[.16,.19],E:.36},bauchSprung:{W:[.11,.13],S:[.09,.11],E:.24},seiteStuetz:{W:[.18,.22],S:[.14,.18],E:.34},seiteRolle:{W:[.12,.14],S:[.1,.12],E:.25}};
const VORN=.14,WAELZ=3.5,HEBT=.1,NIMMT=.07,GREIFT=25.4/* so weit reicht der Arm bequem */;
// Wie weit fehlt es und was wäre unmöglich (Hüfte, Brust, Kopf im Boden, Bein zu kurz)? Wer liegt, darf sich ein Stück zum Betrachter wälzen (tiefer im Bild)
function not(v,Z){const X=lage(v[0],v[1],v[2]),b=raus(X,v[3],-50),k=raus(X,v[3],-66),zu=x=>x>0?x*x:0,t=WAELZ*sanft((Math.abs(v[2])-.8)/.4);let s=zu(v[1]-.6-t)+zu(b[1]-3-t)+zu(k[1]-3.5-t);for(const[z,sx]of Z){const c=raus(X,v[3]+sx,-49);s+=zu(Math.hypot(z[0]-c[0],z[1]-c[1])-GREIFT)}for(const[n,i]of[['f',6],['r',8]]){const h=raus(X,...HUEFT[n]);s+=zu(Math.hypot(v[i]-h[0],v[i+1]-h[1])-31.2)}return s*9}
// Die kleinste Änderung von Hüfte, Neigung und Vorlage, mit der die Hände hinkommen. Z = [[Stelle, Schulter] …]
function beuge(v,Z){const G=[7,4,.3,3.5],d=[0,0,0,0],w=v.slice(),wert=()=>{let s=0;for(let i=0;i<4;i++){w[i]=v[i]+d[i];s+=(d[i]/G[i])**2}return s+not(w,Z)};let best=wert();
 for(let st=1;st>.03;st*=.6)for(let r=0;r<8;r++){let b=false;for(let i=0;i<4;i++)for(const z of[1,-1]){const a=d[i];d[i]=a+z*st*G[i];const x=wert();if(x<best-1e-6){best=x;b=true}else d[i]=a}if(!b)break}wert();return w}
function hinbeugen(K,a,b,Z){glatt(K);const v=beuge(F0.evalClip(K,(a+b)/2,new Array(KAN)),Z);for(let i=K.length-1;i>0;i--)if(K[i].p>a-.05&&K[i].p<b+.05)K.splice(i,1);for(const p of[a,b])K.push({p,v:v.slice()});return K.sort((x,y)=>x.p-y.p)}
// Die Klinge auf dem Weg nach vorn: u 0 bis 1 → Winkel im Bild und Länge (zeigt sie zum Betrachter, sieht man sie verkürzt)
function schwenk(w0,u){const w=zw(w0,VORN,u);return{w,lang:1-.45*Math.sin(w)**2*sanft(Math.min(u,1-u)*4)}}
// S Beginn (Feld), weg, o = {lahm, waffe Winkel am Boden, griffe FS50 [von, bis, Z]} → Schlüsselbilder
function baue(S,weg,o={}){const W=WEGE[weg],hoch=HOCH[o.lahm&&W.hoch!=='hocke'?'lahm':W.hoch],K=[{p:0,v:[S.h[0],S.h[1],S.t,S.l,S.k[0],S.k[1],S.f[0],S.f[1],S.r[0],S.r[1],S.m[0],S.m[1],S.o[0],S.o[1],S.wf,S.wr,S.w??.4]}];
 // Hat er sich im Liegen vom Fleck gezogen, holen Füße und Hände das erst nach und nach auf
 const d=S.h[0]-Q.liegeHuefte(S.t<0?-LIEGT:LIEGT)[0];for(const t of W.T(S)){const g=d*(1-sanft((t[0]-.18)/.2));K.push(taste(t.map((q,i)=>i>=5&&i<=8&&!(i>6&&q[2])?[q[0]+g,...q.slice(1)]:q)))}for(const t of hoch)K.push(taste(t));
 if(o.waffe!=null)for(const k of K)if(k.p<=W.W)k.v[16]=o.waffe;else if(k.p<KNIE)k.v[16]=zw(o.waffe,hoch[0][9],sanft((k.p-W.W)/(KNIE+.02-W.W)));
 if(o.griffe)hinbeugen(K,...o.griffe);return glatt(K)}
// Auf dem Knie festgehalten: durchatmen, einmal versuchen, zurücksacken, durchatmen. u 0 bis 1 → Zeitpunkt auf der Bahn
const versuch=(u,lang)=>lang<.8?KNIE:KNIE+.135*sanft((u-.12)/.3)*(1-Math.pow(kl((u-.46)/.14,0,1),2));

// ══════ Gedächtnis je Mann ══════
const VON=new WeakMap(),aus={fehler:null},rufe=F0.pose,ab=e=>{aus.fehler=e;console.error('FS14 abgeschaltet:',e)};
const einBein=b=>['lt','rt','lsh','rsh'].some(p=>b[p]&&b[p].missing),fremd=a=>a.fallFxOff||a.rex||a.hahn||a.lion||a.draggedBy||a.grabbedBy||a.splitPiece||a.g.bisected||a.rearFinish||a.lift||a.lieWarp;
function neu(a,time,p){const R=L.von(a),alt=VON.get(a),jetzt=alt&&alt.jetzt&&Math.abs(time-alt.jetztZeit)<.06&&alt.jetzt.o?alt.jetzt:null/* noch im Übergang: von dort weiter */,b=jetzt||R&&R.bild,b0=a.g.body,n=(alt?alt.n:0)+1,z=i=>streu(a,n*41+i+5200);let S;const s=(a.fallSide||-1)>0?1:-1;
 const halt=R&&Object.keys(L.HALTUNG).find(k=>L.HALTUNG[k]===R.P)||(s>0?'bauch':'gestreckt');
 if(b&&b.ty!=null&&b.r&&b.l&&b.m&&p<.3&&(jetzt||time-R.zeit<1.5)){const X={tx:b.tx,ty:b.ty,c:Math.cos(b.t),s:Math.sin(b.t)};S={h:raus(X,0,-30),t:b.t,l:b.vor||0,k:b.k||[0,0],r:raus(X,...b.r.f),f:raus(X,...b.l.f),m:raus(X,...b.m),o:raus(X,...b.o),wr:dreh(b.r.w+b.t),wf:dreh(b.l.w+b.t)}}
 else{const V=L.stellung(L.HALTUNG[halt],{s,lie:a.agony?.lie||LIEGT});S={h:V.H,t:V.t,l:V.l,k:V.k,r:raus(V.X,...V.r.f),f:raus(V.X,...V.f.f),m:raus(V.X,...V.m),o:raus(V.X,...V.o),wr:dreh(V.r.w+V.t),wf:dreh(V.f.w+V.t)}}
 let stufe=6;if(N.koennen)try{stufe=N.koennen.eigen(a)}catch(e){}stufe+=(z(1)-.5)*.9;const g=a.g,hp=M.health(g),bein=q=>M.limb(g,[q+'t',q+'sh',q+'f']),hin=q=>{const x=b0[q];return!!x&&((x.hp??100)<55||x.bleed>.6||x.internal)};
 const lahm=bein('r')<.6&&bein('l')>bein('r')+.15,schwach=kl((70-hp)/60,0,1)*.7+kl((60-(g.blood??100))/60,0,1)*.5,weg=(N.aufstehen.wunsch&&N.aufstehen.wunsch(a,halt))||waehle(halt,stufe,z(2),{rumpf:hin('belly')||hin('chest'),schwach,lahm}),W=WEGE[weg];
 // Was liegt neben ihm? Dieselben Bedingungen wie beim Fallen (FS12)
 const w=M.weapon(a),links=w.hand==='l',U={},F=N.fallen;if(F&&F.ruht){const R0=F.ruht(a,1,F.masse(a)[1]);U.R=R0;if(w.id!=='fist'&&(!b0.rh.missing||!b0.lh.missing))U.W=true;if(!w.twoHand&&M.usableShield(a)&&!b0.lh.missing)U.S=true}
 let wi=U.W?dreh(U.R.W.w):null;const GR=NEU&&GRIFF[weg],bruch=q=>!!(b0[q+'ua'].fracture||b0[q+'fa'].fracture),fs50=GR?{W:U.W&&!bruch(links?'l':'r'),S:U.S&&!bruch('l')}:null,ZG=[],da=[];if(fs50){if(fs50.W){ZG.push([[U.R.W.x,U.R.W.y],links?-9:9]);da.push(...GR.W)}if(fs50.S){ZG.push([[U.R.S.x,U.R.S.y],-9]);da.push(...GR.S)}
  if(fs50.W){if(wi<-1.6)wi+=2*Math.PI;fs50.w0=wi/* flach über den Sand, zum Betrachter hin */;fs50.x=GR.x??U.R.W.x-2}}if(wi!=null&&wi>1.6&&!(fs50&&fs50.W))wi-=2*Math.PI;/* sie schwenkt über oben nach vorn, nie durch den Sand */
 const q={n,p,zeit:time,s,halt,weg,W,z,U,fs50,GR,links,lahm,blick:/Rolle|Sprung/.test(weg)?.78:/Rappeln/.test(weg)?-.12:.35,K:baue(S,weg,{lahm,waffe:fs50&&fs50.W?VORN:wi,griffe:ZG.length?[Math.min(...da),Math.max(...da),ZG]:null}),atem:(a.seed||0),halte:0,lang:0};VON.set(a,q);return q}

// ══════ Eine Haltung malen ══════
const buf=new Array(KAN),TASTEN=[[8,1],[-8,-3],[5,3]];
const spitze=(p,bei,vor,nach)=>sanft((p-bei+vor)/vor)*(1-sanft((p-bei)/nach));
function haltung(a,q,p,time){const hs=a.riseHold>0;if(hs){if(!q.halte||a.riseHold>q.halte)q.lang=a.riseHold;q.halte=a.riseHold}else q.halte=0;
 const e=hs?versuch(1-a.riseHold/q.lang,q.lang):p,v=F0.evalClip(q.K,kl(e,0,1),buf).slice(),b=a.g.body,W=q.W,U=q.U,w=sanft((p-(1-AUS))/AUS);
 q.ruhe=zw(q.ruhe||0,hs?1:0,.12);if(q.ruhe>.01){const s=Math.sin(time*3.6+q.atem);v[1]+=s*.5*q.ruhe;v[3]+=s*.8*q.ruhe;v[5]+=Math.sin(time*3.6+q.atem-.6)*.7*q.ruhe}
 const X=lage(v[0],v[1],v[2]),l=v[3],T=v[2],hand={m:[v[10],v[11]],o:[v[12],v[13]]},hw=q.links?'o':'m';
 // Die Hand geht zum Stück am Boden, der Anfänger tastet erst daneben
 const greif=(h,ziel,bei,tast)=>{let g=spitze(p,bei,.1,.13),x=ziel.x,y=ziel.y-1;if(tast){const u=kl((p-bei+.2)/.2,0,1)*3,i=Math.min(2,u|0),f=sanft(u-i),A=TASTEN[i],B=TASTEN[i+1]||[0,0];x+=zw(A[0],B[0],f);y+=zw(A[1],B[1],f);g=Math.max(g,sanft((p-bei+.28)/.14)*(p<bei?1:0))}hand[h]=[zw(hand[h][0],x,g),zw(hand[h][1],y,g)]};
 const N5=q.fs50,GR=q.GR,nW=N5&&N5.W,nS=N5&&N5.S,zug=nW?sanft((p-GR.W[1])/(GR.E-GR.W[1])):0,klinge=nW?schwenk(N5.w0,zug):null;
 // FS50: die Hand ist am Stück, bis es ihr folgt; vorher tastet der Anfänger daneben
 const fass=(h,x,y,[von],bis,tast)=>{const s0=Math.max(0,von-.1);let g=sanft((p-s0)/(von-s0))*(1-sanft((p-bis)/HEBT));if(tast){const u=kl((p-von+.17)/.17,0,1)*3,i=Math.min(2,u|0),f=sanft(u-i),A=TASTEN[i],B=TASTEN[i+1]||[0,0];x+=zw(A[0],B[0],f);y+=zw(A[1],B[1],f);g=Math.max(g,p<von?sanft((p-Math.max(0,von-.24))/.1):0)}hand[h]=[zw(hand[h][0],x,g),zw(hand[h][1],y,g)]};
 if(nS)fass('o',U.R.S.x,U.R.S.y,GR.S,GR.S[1]);if(nW){fass(hw,zw(U.R.W.x,N5.x,zug),zw(U.R.W.y,7,zug),GR.W,GR.E,W.tast);v[16]=p<GR.E?klinge.w:zw(VORN,v[16],sanft((p-GR.E)/.1))}
 if(U.S&&!nS&&!b.lua.fracture&&!b.lfa.fracture)greif('o',U.R.S,W.S);if(U.W&&!nW&&!(q.links?b.lua.fracture||b.lfa.fracture:b.rua.fracture||b.rfa.fracture))greif(hw,U.R.W,W.W,W.tast);
 // Ein gebrochener Arm bleibt am Leib
 for(const[s,h,x]of[['r','m',9],['l','o',-3]])if(b[s+'ua'].fracture||b[s+'fa'].fracture){const c=raus(X,x+l,-35),u=sanft(p/.15);hand[h]=[zw(hand[h][0],c[0],u),zw(hand[h][1],c[1],u)]}
 const amArm=(h,sx,sy)=>{const c=rein(X,...hand[h]);const dx=c[0]-sx,dy=c[1]-sy,d=Math.hypot(dx,dy);return d>ARM?[sx+dx/d*ARM,sy+dy/d*ARM]:c};
 // Die Spitze steckt nie tief im Sand
 {const h=a._handLocal,s=a._tipLocal,len=h&&s?kl(Math.hypot(s.x-h.x,s.y-h.y),20,75):38,g=Math.asin(kl((7-hand[hw][1])/len,-1,1));if(U.W&&Math.cos(v[16])>0&&v[16]>g)v[16]=zw(v[16],g,nW?sanft((p-GR.E)/.06):sanft((p-W.W)/.12))}
 const da=1-sanft(p/.5),B={},blick=kl(-T*q.blick+(W.tast?.22*spitze(p,q.fs50&&q.fs50.W?q.GR.W[0]:W.W,.2,.08):0),-.75,.75)*sanft(p/.22)*(1-w);q.bild=B;B.dreh=blick;
 const losW=!!U.W&&p<(nW?GR.E:W.W),losS=!!U.S&&p<(nS?GR.S[1]+NIMMT:W.S);
 const Y={fs14:q.weg,fs13:1-sanft((p-.6)/.3),T:X,S:false,C:false,w,dreh:blick,hx:v[4]*(1-w),hy:v[5]*(1-w),sh:-1.5*da,hold:U.R?!!(U.W&&!losW||U.S&&!losS):p>=.5,losW,losS,
  lift:x=>B.ty=zw(X.ty,x,w),tx:x=>B.tx=zw(X.tx,x,w),tilt:x=>B.t=zw(T,x,w),lean:x=>B.vor=zw(l,x,w),
  leg(side,hip,foot,k,ft){/* Der Fuß steht im Feld, wo ihn der Weg hingesetzt hat, bis zum Schluss; den nächsten Schritt macht, was danach kommt */const r=side==='r',XW=w>0&&B.t!=null?{tx:B.tx,ty:B.ty,c:Math.cos(B.t),s:Math.sin(B.t)}:X,j=knie([hip.x,hip.y],rein(XW,v[r?8:6],v[r?9:7])),f=dreh(v[r?15:14]-(w>0&&B.t!=null?B.t:T));foot.x=j.f[0];foot.y=j.f[1];k.x=j.k[0];k.y=j.k[1];B[side]={f:[foot.x,foot.y],k:[k.x,k.y],w:f};return f},
  hands(m,o,wa,sh){const x=amArm('m',sh.r.x,sh.r.y),y=amArm('o',sh.l.x,sh.l.y),will=v[16]-T,R={m:{x:zw(x[0],m.x,w),y:zw(x[1],m.y,w)},o:{x:zw(y[0],o.x,w),y:zw(y[1],o.y,w)},a:will+dreh(wa-will)*w};B.m=[R.m.x,R.m.y];B.o=[R.o.x,R.o.y];B.a=R.a;return R}};
 B.k=[Y.hx,Y.hy];
 // Waffe und Schild: am Boden, dann in ZUG in die Hand gezogen, danach malt sie arena.js in der Hand
 if(U.R&&(losW||losS))Y.frei=C=>{try{const zu=(R,bei,h,sx)=>{const c=raus(X,...amArm(h,l+sx,-49)),u=sanft((p-bei+ZUG)/ZUG);return{bei:()=>({x:zw(R.x,c[0],u),y:zw(R.y,c[1],u)-6*u*(1-u),w:R.w,flach:1-u,dreh:1-u,fertig:u<=0}),ab:-1,u}},O={R:U.R};const an=(h,sx)=>raus(X,...amArm(h,l+sx,-49));
  if(losW&&nW){/* FS50: liegt still, bis die Hand zupackt, dann folgt sie ihr flach über den Sand */const c=p<GR.W[1]?[U.R.W.x,U.R.W.y]:an(hw,q.links?-9:9),um=sanft((p-GR.W[0])/(GR.W[1]-GR.W[0]));O.W={bei:()=>({x:c[0],y:c[1],w:klinge.w,lang:klinge.lang,flach:1,dreh:1-um,fertig:true}),ab:-1};O.wechsel=-9}
  else if(losW){O.W=zu(U.R.W,W.W,hw,q.links?-9:9);O.wechsel=O.W.u>0&&!q.links?99:-9}
  if(losS&&nS){const c=p<GR.S[1]?[U.R.S.x,U.R.S.y]:an('o',-9),u=sanft((p-GR.S[1])/NIMMT);O.S={bei:()=>({x:c[0],y:c[1],w:U.R.S.w*(1-u),flach:1-u,dreh:1-u,fertig:u<=0}),ab:-1}}else if(losS)O.S=zu(U.R.S,W.S,'o',-9);N.fallen.male(a,{stuecke:O},0,C)}catch(e){ab(e)}};
 // Schatten am Boden (FS13) wandert mit und verschwindet
 const R=L.von(a);if(R){R.bild=B;R.zeit=time;R.g=da}return Y}

// ══════ Unterbrochen: aus der letzten Lage weich in das, was jetzt gemalt wird (H oder null = arena.js selbst) ══════
function uebergang(q,H,time,sackt){if(!q.fest&&q.bild&&q.bild.r&&q.bild.l&&q.bild.k){const c=q.bild,b=v=>({f:v.f.slice(),k:v.k.slice(),w:v.w});q.fest=Object.assign({},c,{r:b(c.r),l:b(c.l),k:c.k.slice()});q.hoch=kl((raus({tx:c.tx,ty:c.ty,c:Math.cos(c.t),s:Math.sin(c.t)},0,-30)[1]+3)/-26,0,1)}/* eigene Kopie: liegen.js schreibt in dieselbe Lage weiter */
 const u=(time-q.zeit)/(sackt?.26+.3*q.hoch:NACH),b=q.fest;if(!(u<1)||u<0||!b||b.ty==null||!b.r||!b.l||!b.m||H&&!H.T)return H;const g=sackt?1-u*u:1-sanft(u)/* sackt er zusammen, wird es immer schneller */,Y=H?Object.create(H):{S:false,C:false,sh:0,hold:true,T:{tx:b.tx,ty:b.ty}},J=q.jetzt={},auf=(n,z,s)=>x=>J[s]=zw(H?H[n](x):x,z,g);q.jetztZeit=time;
 Y.lift=auf('lift',b.ty,'ty');Y.tx=auf('tx',b.tx,'tx');Y.tilt=auf('tilt',b.t,'t');Y.lean=auf('lean',b.vor,'vor');Y.hx=zw(H?H.hx:0,b.k[0],g);Y.hy=zw(H?H.hy:0,b.k[1],g);Y.dreh=zw(H&&H.dreh||0,b.dreh,g);J.k=[Y.hx,Y.hy];
 Y.leg=(s,hip,foot,k,ft)=>{const w=H?H.leg(s,hip,foot,k,ft):ft,c=b[s];foot.x=zw(foot.x,c.f[0],g);foot.y=zw(foot.y,c.f[1],g);k.x=zw(k.x,c.k[0],g);k.y=zw(k.y,c.k[1],g);const W=w+dreh(c.w-w)*g;J[s]={f:[foot.x,foot.y],k:[k.x,k.y],w:W};return W};
 Y.hands=(m,o,wa,sh)=>{const A=H&&H.hands(m,o,wa,sh)||{m,o,a:wa};const B=Object.assign({},A,{m:{x:zw(A.m.x,b.m[0],g),y:zw(A.m.y,b.m[1],g)},o:{x:zw(A.o.x,b.o[0],g),y:zw(A.o.y,b.o[1],g)},a:A.a+dreh(b.a-A.a)*g});J.m=[B.m.x,B.m.y];J.o=[B.o.x,B.o.y];return B};return Y}

F0.pose=function(a,time){/* FS19: Lage des Einbeinigen, bevor liegen.js die neue rechnet */let vor=null;if(!aus.fehler&&a&&a.g&&(a.down||a.g.dead)){const R=L.von(a),b=R&&!R.sack&&(R.kriecht||R.kr)&&R.bild;if(b&&b.r&&b.l&&b.m&&b.o&&b.ty!=null&&time-R.zeit<.1&&time>=R.zeit)vor=Object.assign({dreh:0},b,{r:{f:b.r.f.slice(),k:b.r.k.slice(),w:b.r.w},l:{f:b.l.f.slice(),k:b.l.k.slice(),w:b.l.w},a:b.a||0,zeit:R.zeit})}
 const H=rufe.call(this,a,time);if(aus.fehler||!F0.active||!a||!a.g||!a.g.body)return H;
 try{const st=F0.state(a);let q=VON.get(a);if(vor&&(L.von(a)||{}).sack)VON.set(a,q={p:0,zeit:vor.zeit,bild:vor,sackt:true});
  if(st&&st.kind==='rise'){if(fremd(a)||einBein(a.g.body)||!H)return H;if(!q||q.ende||st.p<q.p-.05||time<q.zeit||time-q.zeit>.5)q=neu(a,time,st.p);/* Beim Festhalten auf dem Knie springt die Uhr des Kampfs ein Stück vor: das Bild holt es in ein paar Bildern auf */const v=q.p+Math.max(.001,(time-q.zeit)*1.5/(a.riseDuration||1.25));q.sicht=time-q.zeit>.12||!q.sicht?st.p:Math.min(st.p,Math.max(q.sicht,q.sicht+v-q.p));q.p=st.p;q.zeit=time;return haltung(a,q,q.sicht,time)}
  if(!q||q.ende)return H;if(q.p>.97&&!a.down&&!a.g.dead||time<q.zeit||fremd(a)||a.state==='crawl'){q.ende=true;return H}
  if(!q.fest&&(a.down||a.g.dead||a.state==='fallen'))L.zuletzt(a);const sackt=q.sackt||!(st&&st.kind==='fall')&&(a.g.dead||a.down||a.state==='fallen'),Y=uebergang(q,H,time,sackt);if(Y===H&&time-q.zeit>=.56)q.ende=true;return Y
 }catch(e){ab(e);return H}};
N.aufstehen={GRIFF,GREIFT,VORN,schwenk,beuge,fs50:NEU,WEGE,HOCH,KNIE,baue,waehle,versuch,aus,wunsch:null/* nur für tools/fs-aufstehen.cjs */,von:a=>VON.get(a)};
})();
