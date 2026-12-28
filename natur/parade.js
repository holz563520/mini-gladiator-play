// WAS DIE DATEI TUT: FS30 (NATUERLICH_FAHRPLAN.md): Abwehr mit der Waffe: Klinge an Klinge, abgleiten, wegdrücken, Kräftemessen, durchschlagen, dazu abtauchen, drehen, zurücklehnen, zur Seite und zurück springen und der Konter daraus. Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs30=0.
// Was geschieht, entscheidet allein der Kampf, hier wird es nur gemalt:
//   geblockt   steht fest, sobald der Schlag losfliegt (blockContact.plan). Beide Waffen bekommen denselben Punkt im Feld (punkt), und jeder dreht seine Waffe so, dass sie genau hindurchgeht (kreuz, gerufen aus kern.js). Darum berühren sie sich wirklich
//   danach     (combatResponses.block) fest = stehen aneinander und prallen ab · gleiten = die fremde Klinge rutscht an der eigenen hinunter · druecken = er schiebt sie weg · durch = die Deckung bricht · kraft = Kräftemessen (Kraftprobe aus block-contact.js), dann stößt der Sieger den anderen weg
//   vorbei     steht erst im Treffer fest (combatResponses.evade): er taucht ab, dreht sich weg oder lehnt sich zurück, die Waffe geht dorthin, wo er eben noch war
//   Seitschritt und Rückschritt sind die Ausweichschritte des Kampfs (dodgeTimer, jumpTimer)
// Konter: Beginnt sein eigener Schlag kurz danach, bleibt der Körper unten und kommt erst mit der Waffe hoch (mitten).
// Blockt er mitten im eigenen Schlag, behält er ihn, und die fremde Klinge endet an seiner.
// Mit Schild blockt FS27, mit bloßen Händen FS9. Ausweichen gilt mit und ohne Schild.
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
// FS56 (aus mit ?fs56=0): Die Klingen berühren sich im ersten Bild auch dann, wenn beide zugleich treffen (haften), einer kniet, taumelt oder ausweicht (hebt), heranstürmt oder sich gerade die Waffe abwischt (trotzdem) oder schon fällt (starr: der andere geht an die gemalte Waffe).
//   Wer mit bloßen Händen dasteht, geht in den Schlag hinein und fängt Arm oder Stiel (faust-parade). Dreht sich die Klinge nach unten, schwingt sie zum Betrachter hin durch (kurz) statt auf den Gegner zu zeigen.
(()=>{
const F56=!(document.currentScript&&document.currentScript.dataset.fs56==='0');
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.parade)return;const{kurve,zug,stelle}=N.kern;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},jetzt=()=>M.s.battle?.time||0;
const OHNE={stufe:6,s:5/9,offen:.38,zurueck:.96},regler=l=>N.koennen?N.koennen.regler(l):OHNE,stufe=z=>z.koennen?z.koennen.eigen:6,stufeVon=a=>N.koennen?N.koennen.von(a,null)?.eigen||6:6;
const STANGE={spear:1,trident:1,halberd:1,javelin:1},EIGEN={axe:1,doubleaxe:1,club:1,mace:1,hammer:1,spear:1,trident:1,halberd:N.hellebarde?1:0/* FS26 */}/* prallen nach ihren eigenen Schlüsselbildern ab (FS23, FS24, FS25) */;

// ══════ Grundhaltung ══════ dieselbe wie sonst, je Waffe aus ihrer Datei
const NORM={t:3,l:3,n:0,x:0,r:[10,0,0],f:[-10,0,.05],m:[17,-44],o:[13,-51],k:[0,0,0],w:-.72};
const links=z=>z.w.hand==='l'&&!z.w.twoHand,schild=z=>!z.w.twoHand&&!!z.fs27a,beide=z=>!!((N.speer&&N.speer.SCHLAG[z.w.id]||N.hellebarde&&z.w.id==='halberd'/* FS26 */)&&z.w.hand!=='l'&&z.arm.l&&z.arm.r&&!M.usableShield?.(z.a));
const griff=p=>{p.o=[p.m[0]-9*Math.cos(p.w),p.m[1]-9*Math.sin(p.w)];p.vorn=true;return p};
function wache(z){const w=z.w,l=stufe(z),K=window.AT3LAUF&&AT3LAUF.kampfschritt;let B=null;if(N.schwert&&N.schwert.WAFFEN[w.id]&&!w.twoHand)B=N.schwert.wache(l);else if(N.kurz&&N.kurz.WAFFEN[w.id])B=N.kurz.wacheVon(z)/* FS21 */;else if(N.zweihand&&w.id==='greatsword')B=N.zweihand.wache(l);else if(N.axt&&(w.id==='axe'||w.id==='doubleaxe'))B=N.axt.wache(w.id,l);else if(N.wucht&&N.wucht.SCHLAG[w.id])B=N.wucht.wache(w.id,l);else if(N.speer&&N.speer.SCHLAG[w.id])B=N.speer.wache(w.id,beide(z),l);else if(N.hellebarde&&w.id==='halberd')B=N.hellebarde.griffe(N.hellebarde.wache(l),beide(z));else if(K&&K.form)B=K.form(w,l,schild(z));
 const p=Object.assign({},NORM,B||{});delete p.v;delete p.q;if(w.ammo){delete p.m;delete p.o;delete p.w}return p}
// Zum Schluss: zweite Hand an die Waffe, Schild vor den Körper, Spitze weder im Gegner noch im Sand
function fertig(z,p,frei=1){const L=N.kern.spitze(z.w);p.t=Math.min(p.t,18);p.l=weich(p.l,-5.5,-11);p.n=weich(p.n,-.08,-.14);
 if(p.m&&L){if(frei>0){const v=p.m[0]+(p.x||0)+Math.cos(p.w)*L-(z.abstand-14);if(v>0&&Math.cos(p.w)>0){const zu=Math.min(v,9)*frei,c=(z.abstand-14-(p.x||0)-p.m[0]+zu)/L;p.m=[p.m[0]-zu,p.m[1]];if(Math.cos(p.w)>c){const w=(p.w<0?-1:1)*Math.min(1.5,Math.max(Math.acos(kl(c,.07,1)),Math.abs(p.w)));p.w=zw(p.w,w,frei)}}}
  const u=p.m[1]+(p.t||0)+Math.sin(p.w)*L+2;if(u>0)p.m=[p.m[0],p.m[1]-u]}
 if(p.m){if(beide(z)){if(p.g===undefined)p.g=14;p.o=[p.m[0]+p.g*Math.cos(p.w),p.m[1]+p.g*Math.sin(p.w)];p.vorn=true}else{delete p.g;if(z.w.twoHand)griff(p)}}
 if(schild(z)&&N.schild){const s=p.s;p=N.schild.trage(z,p,0);if(s)p.s=s}else if(M.woundCare?.(z.a)?.holding)delete p.o;return p}

// ══════ Klinge an Klinge: die Deckungen ══════ fd, hy = Ort der Berührung vor ihm und über dem Boden · Haltung im Augenblick der Berührung, w = Lage der eigenen Waffe
const weich=(v,ab,max)=>v>=ab?v:ab+(max-ab)*(1-Math.exp(-(v-ab)/(max-ab)));      // nach hinten nie weiter als max, sonst läge er in der Luft
const D=o=>Object.assign({t:5,l:3,n:.01,x:0,r:[12,0,0],f:[-12,0,.1],k:[0,0,.8],s:0},o);
const FORM={
 aussen:{name:'Klinge steil daneben',fd:32,hy:-58,p:D({m:[25,-41],w:-1.15,o:[12,-52]})},
 dach:  {name:'Dach über dem Kopf',  fd:28,hy:-79,p:D({t:8.5,l:1.5,m:[13,-69],w:-.5,o:[11,-58],k:[.03,-1.4,3.2],r:[13,0,0],f:[-13,0,.05]})},
 haengen:{name:'Klinge hängt vor ihm',fd:31,hy:-54,p:D({t:4.5,l:2,m:[17,-69],w:.95,o:[10,-50],k:[.04,-1,1.6],s:2})},
 tief:  {name:'Klinge nach unten',   fd:30,hy:-32,p:D({t:9,l:6,n:.03,m:[21,-46],w:.95,o:[12,-55],k:[-.03,.8,1.8],r:[14,0,0],f:[-13,0,.2]})},
 stich: {name:'Stich zur Seite',     fd:32,hy:-51,p:D({t:5,l:3,n:.01,m:[23,-39],w:-.92,o:[11,-53],k:[.02,-.8,.8],s:2})}};
// FS56: Mit bloßen Händen fängt er nicht die Schneide, sondern geht hinein: Hand und Unterarm an den Stiel oder dicht vor die Hand des Schlägers. zwei = beide Hände greifen zu
const FG={t:5,l:3,n:.01,x:0,r:[12,0,0],f:[-11,0,.1],m:[25,-55],o:[18,-61],k:[0,-.6,1.4],s:0},FP=o=>Object.assign({},FG,o);
const FAUST={
 aussen:{name:'Waffenarm gestoppt',      fd:32,hy:-60,p:FP({t:7,l:7,n:.025,x:3,m:[31,-60],o:[21,-63],k:[.03,-1.6,3],r:[16,0,0],f:[-13,0,.3],s:3})},
 dach:  {name:'Stiel über dem Kopf gefangen',zwei:1,fd:25,hy:-80,p:FP({t:10,l:4,x:1,m:[23,-77],o:[16,-75],k:[.05,-2,4.2],r:[14,0,0],f:[-14,0,.1]})},
 stich: {name:'Stich weggewischt',       fd:30,hy:-52,p:FP({t:5.5,l:0,n:-.02,x:-2,m:[28,-52],o:[15,-63],k:[.02,-1.6,1.2],r:[11,0,0],f:[-13,0,.05],s:5})},
 tief:  {name:'nach unten gedrückt',     fd:29,hy:-37,p:FP({t:11,l:9,n:.05,m:[28,-40],o:[18,-60],k:[-.05,.8,2.2],r:[15,0,0],f:[-13,0,.3]})}};
// Was danach kommt: Weg der Berührung [ms, nach vorn, nach unten], beide Waffen lösen sich bei los · V = Bilder des Blockenden, A = des Schlägers, jeweils dazu
const NACH={
 fest:{name:'Klinge an Klinge',los:165,weg:[[0,0,0],[45,-3.5,2],[110,-2,1.5],[165,0,0]],
  V:[[45,{t:3,l:-4.5,n:-.05,x:-4,m:[-4,1],k:[.05,-1.2,1.4],f:[-3,0,-.1]}],[165,{t:2,l:-1,n:-.01,x:-2,m:[0,0],f:[-2,0,0]}],[290,{t:0,l:2,x:1,m:[5,1],w:.35}]],ende:450,
  A:[[50,{t:1,l:-4,x:-3,m:[-4,1]}],[165,{t:1,l:-6,n:-.03,x:-5,m:[-5,-2],w:-.12}],[260,{t:1,l:-10,n:-.09,x:-5,m:[-16,-9],w:-.75,s:-4,r:[-4,0,-.1],f:[-3,0,0],k:[.05,-.8,.4]}],[390,{t:2,l:-7,n:-.05,x:-4,m:[-13,-4],w:-.45,s:-3,r:[-5,0,0],f:[-4,0,0]}]],endeA:640},
 gleiten:{name:'gleitet ab',los:215,weg:[[0,0,0],[40,-3,3],[125,3,13],[215,9,25]],
  V:[[45,{t:2,l:-1,x:-1.5,m:[-1,0],w:.15,s:2}],[125,{t:2,l:0,x:.5,m:[1,-4],w:.95,s:5,k:[.02,-1,.4]}],[215,{t:3,l:1.5,x:1.5,m:[3,-3],w:1.5,s:7,k:[0,-1,.5],f:[0,0,.15]}],[330,{t:2,l:3,x:2,m:[2,1],w:.6,s:3,f:[0,0,.2]}]],ende:500,
  A:[[45,{t:1,l:1.5,m:[0,2],w:.1}],[125,{t:3,l:4,n:.03,x:2.5,m:[-2,9],w:.55,f:[0,0,.1]}],[215,{t:5,l:7,n:.07,x:4.5,m:[-7,18],w:1,r:[5,0,0],f:[0,0,.25],k:[-.06,.5,.6]}],[360,{t:4,l:4,n:.03,x:2.5,m:[-12,15],w:.9,r:[4,0,0],f:[0,0,.1]}]],endeA:640},
 druecken:{name:'weggedrückt',los:240,weg:[[0,0,0],[45,-4,2],[95,-2,0],[170,9,-6],[240,19,-14]],
  V:[[45,{t:4,l:-2.5,n:-.02,x:-3,m:[-3,1],k:[.03,-.6,1.4],f:[-2,0,0]}],[100,{t:4.5,l:0,x:-1,m:[-1,0],f:[-1,0,.15]}],[185,{t:1,l:8,n:.05,x:6,m:[11,-6],w:.18,r:[4,0,0],f:[0,0,.45],k:[-.04,-.3,0],s:4}],[260,{t:1,l:10,n:.07,x:7.5,m:[13,-7],w:.35,r:[5,0,0],f:[0,0,.5],k:[-.05,0,0],s:5}],[390,{t:1,l:4,n:.02,x:3,m:[4,-1],w:.1,r:[3,0,0],f:[0,0,.2]}]],ende:560,
  A:[[50,{t:1,l:-4,x:-3,m:[-4,1]}],[120,{t:2,l:-5,n:-.02,x:-4,m:[-5,-3],w:-.25}],[240,{t:0,l:-12,n:-.12,x:-7,m:[-17,-17],w:-1.05,s:-7,r:[-3,-2,-.25],f:[-4,0,0],k:[.09,-1.2,.2]}],[370,{t:3,l:-10,n:-.09,x:-8,m:[-20,-12],w:-1.1,s:-7,r:[-9,0,0],f:[-8,0,0],k:[.08,-.8,.4]}]],endeA:720},
 durch:{name:'durchgeschlagen',los:85,weg:[[0,0,0],[45,-9,8],[85,-14,18]],
  V:[[45,{t:3,l:-4,n:-.04,x:-4,m:[-8,9],w:.5,k:[.08,-1.5,2],f:[-3,0,-.1]}],[105,{t:4,l:-8,n:-.09,x:-8,m:[-17,19],w:1.35,s:-6,k:[.14,-2,2],r:[-2,-1,-.2],f:[-6,0,-.1]}],[230,{t:3,l:-7,n:-.07,x:-9,m:[-19,15],w:1.3,s:-6,k:[.12,-1.4,1.4],r:[-8,0,0],f:[-9,0,0]}],[400,{t:4,l:-2,n:-.02,x:-4,m:[-9,8],w:.7,r:[-5,0,0],f:[-5,0,0]}]],ende:640,
  // Die Waffe fährt weiter bis nach unten, das Gewicht zieht ihn mit
  A:[[45,{t:1.5,l:2,m:[-2,7],w:.4}],[100,{t:3,l:4,n:.03,x:2,m:[-6,17],w:.95,f:[0,0,.15]}],[210,{t:5,l:6,n:.06,x:4,m:[-12,24],w:1.4,r:[4,0,0],f:[0,0,.25],k:[-.04,.4,.6]}],[400,{t:4,l:4,n:.03,x:3,m:[-13,17],w:1,r:[4,0,0],f:[0,0,.1]}]],endeA:700},
 kraft:{name:'Kräftemessen',los:9e9,weg:[[0,0,0],[60,0,0]],V:[],ende:9e9}};
// ══════ Ausweichen ══════ [ms ab dem Augenblick, in dem es losgeht, dazu]. ma Waffenhand und Winkel, oa andere Hand
const WEG={
 tauchen:{name:'abtauchen',tief:165,K:[[0,{}],
  [40,{t:7,l:-2,n:-.01,x:-1.5,ma:[-3,2,.1],oa:[-2,-4],k:[.03,-1,2],r:[1,0,0],f:[-2,0,0]}],
  [90,{t:14,l:3,n:.02,x:-1,ma:[-4,3,.25],oa:[-1,-8],k:[0,.4,3],r:[4,0,0],f:[-3,0,.1]}],
  [185,{t:15,l:11,n:.075,x:4,ma:[1,2,.2],oa:[3,-6],k:[-.07,2.4,2.6],r:[6,0,0],f:[-2,0,.4]}],
  [300,{t:8,l:9,n:.05,x:5,ma:[4,1,0],oa:[4,-3],k:[-.05,1.6,1.2],r:[5,0,0],f:[-1,0,.34]}],
  [450,{t:2,l:3,n:.012,x:1.5,k:[0,.3,.4],r:[2,0,0],f:[0,0,.1]}],[590,{}]]},
 drehen:{name:'wegdrehen',tief:150,dreh:[25,400],K:[[0,{}],
  [45,{t:4,l:-3,n:-.05,x:-3.5,ma:[-6,-4,-.35],oa:[-3,-2],k:[.05,-1.6,1],s:-6,um:.2}],
  [100,{t:6,l:-5,n:-.07,x:-7,ma:[-11,-3,-.5],oa:[-5,0],k:[.06,-2,1.2],s:-9,um:.42,r:[-3,0,0],f:[-4,0,.05]}],
  [205,{t:7,l:-1,n:-.03,x:-7,ma:[-11,-1,-.55],oa:[-3,0],k:[.02,-.8,1.2],s:-8,um:.36,r:[-4,0,0],f:[-3,0,.12]}],
  [320,{t:5,l:4,n:.02,x:-1,ma:[-3,1,-.2],oa:[0,0],k:[-.02,.4,.8],s:3,um:.08,r:[1,0,0],f:[-1,0,.25]}],
  [440,{t:2,l:3,n:.015,x:2,ma:[2,0,0],k:[-.01,.2,.3],s:2,f:[0,0,.15]}],[580,{}]]},
 lehnen:{name:'zurücklehnen',tief:140,K:[[0,{}],
  [40,{t:1,l:-5.5,n:-.055,x:-1,ma:[-3,-1,-.15],oa:[-4,-1],k:[.04,-1.6,.4],f:[-2,0,-.03]}],
  [90,{t:2.5,l:-11,n:-.13,x:-3.5,ma:[-7,-1,-.4],oa:[-9,-2],k:[.1,-3,.3],r:[1,0,-.2],f:[-5,0,0]}],
  [175,{t:3,l:-12,n:-.145,x:-4,ma:[-7,0,-.4],oa:[-10,-2],k:[.1,-2.8,.5],r:[1,0,-.26],f:[-5,0,0]}],
  [300,{t:2.5,l:-4,n:-.04,x:-1.5,ma:[-2,0,-.1],oa:[-3,0],k:[.02,-.6,.5],f:[-3,0,0]}],[430,{t:1,l:1.5,n:.01,x:.5}],[560,{}]]},
 bauch:{name:'Leib eingezogen',tief:130,K:[[0,{}],
  [40,{t:1.5,l:2,x:-4,ma:[-1,-4,-.2],oa:[-1,-3],k:[0,.8,.6],f:[-1,0,0]}],
  [90,{t:3,l:6,n:.015,x:-10,ma:[1,-10,-.35],oa:[1,-7],k:[.05,2,1.2],r:[1,0,-.08],f:[-5,0,0]}],
  [175,{t:3.5,l:5.5,n:.015,x:-9.5,ma:[1,-9,-.35],oa:[1,-6],k:[.04,2,1.2],r:[1,0,-.08],f:[-5,0,0]}],
  [300,{t:2,l:2,x:-3.5,ma:[0,-3,-.1],k:[0,.6,.5],f:[-2,0,.05]}],[440,{}]]},
 seit:{name:'zur Seite',tief:120,K:[[0,{}],
  [50,{t:7,l:2,n:.01,ma:[-3,1,-.15],oa:[2,-3],k:[0,.4,1.4],r:[2,0,0],f:[-2,0,.1]}],
  [130,{t:2,l:1.5,n:.01,ma:[-3,-2,-.25],oa:[3,-4],k:[-.02,.6,.8],r:[3,-3.5,-.1],f:[-2,0,.3]}],
  [225,{t:9,l:3,n:.02,ma:[-1,2,.05],oa:[2,-2],k:[-.01,.5,1.6],r:[4,0,0],f:[-3,0,.1]}],
  [330,{t:3,l:2,n:.01,k:[0,.2,.5],r:[2,0,0],f:[-1,0,.08]}],[460,{}]]},
 // Erst in die Knie, dann ab vom Boden, beide Füße in der Luft, hart gelandet. Es wird nach unten schneller (Schwerkraft)
 rueck:{name:'zurückspringen',tief:130,K:[[0,{}],
  [35,{t:8,l:2,n:.01,x:0,ma:[-1,2,0],oa:[-3,3],k:[0,.2,1.4],r:[1,0,.1],f:[-1,0,.25]}],
  [95,{t:-4.5,l:-5,n:-.1,x:-1,ma:[-3,-4,-.2],oa:[-8,-6],k:[.05,-1.6,0],r:[2,-7,-.3],f:[-5,-5,.2]}],
  [160,{t:-4,l:-5.5,n:-.1,x:-1,ma:[-3,-5,-.25],oa:[-11,-10],k:[.05,-1.4,0],r:[1,-6.5,-.2],f:[-6,-4,.1]}],
  [215,{t:3,l:-3,n:-.06,x:-1,ma:[-2,-1,-.1],oa:[-8,-5],k:[.03,-1,.6],r:[1,-1.5,-.1],f:[-6,0,.1]}],
  [262,{t:11,l:1,n:0,x:-1,ma:[-1,4,.1],oa:[-3,2],k:[0,.4,2.4],r:[2,0,0],f:[-5,0,0]}],
  [370,{t:4.5,l:2,n:.01,ma:[1,0,0],k:[0,.2,.8],r:[1,0,0],f:[-3,0,.08]}],[520,{}]]}};

// ══════ Aus „dazu“ wird eine Haltung ══════ koerper und hand = wie sehr
function dazu(W,d,k=1,h=1){const o={},a=(p,q,g)=>p.map((v,i)=>v+((q||0)[i]||0)*g);for(const f of['t','l','n','x'])o[f]=(W[f]||0)+(d[f]||0)*k;o.s=(W.s||0)+(d.s||0)*k;o.um=d.um||0;for(const f of['r','f','k'])o[f]=a(W[f]||[0,0,0],d[f],f==='k'?k:1);
 const m=d.ma||d.m;if(W.m){o.m=a(W.m,m,h);o.w=W.w+(d.ma?d.ma[2]||0:d.w||0)*h}if(W.o)o.o=a(W.o,d.oa,h);if(W.g!==undefined)o.g=W.g;return o}
// Der Tölpel reißt die Waffe spät und verkrampft hoch, sieht weg, die freie Hand rudert, der Schlag wirft ihn weit zurück. Die Legende steht tief, geht dem Schlag eine Handbreit entgegen und bleibt mit dem Blick am Gegner
function deckung(form,s,p0,zwei){const F=FORM[form].p,b=1-s,p=Object.assign({},F);p.t=F.t*zw(.7,1.15,s);p.l=F.l-5*b+1.5*s;p.n=F.n-.05*b;p.x=F.x-3*b+1.5*s;p.k=[F.k[0]+.2*b,F.k[1]-2*b,F.k[2]+1.8*b];p.r=[F.r[0]*zw(.7,1.1,s),0,-.1*b];p.f=[F.f[0]*zw(.8,1.12,s),0,F.f[2]];p.o=[zw(-9,F.o[0],s**.7),zw(-62,F.o[1],s**.7)];p.s=F.s*s;p.m=F.m.slice();p.um=0;if(zwei)p.g=14;return p}
function listeV(e,W,zwei){const r=regler(e.l),s=r.s,b=1-s,F=deckung(e.form,s,W,zwei),N0=NACH[e.wie||'fest'],R=[[-zw(105,155,s),W]];/* dreht sich die Klinge nach unten, geht die Hand dabei zurück, sonst führe sie durch den Gegner */if(F.w>0){const Z=N.kern.mische(W,F,.5);Z.m=[Math.min(W.m[0],F.m[0])-9,zw(W.m[1],F.m[1],.6)];Z.x-=2;Z.vorn=undefined;R.push([-zw(58,96,s),Z])}R.push([-zw(12,45,s),dazu(F,{t:-1,l:.5+s,k:[0,0,-.4]})],[0,F]);const q=e.q*zw(1.35,.72,s);
 if(e.wie==='kraft')return R.concat([[60,F],[9e9,F]]);let n=0;for(const[ms,d]of N0.V){n++;const aktiv=e.wie==='druecken'&&n>2||e.wie==='gleiten'&&n>1,k=aktiv?zw(.7,1.1,s):q;R.push([ms,dazu(F,Object.assign({},d,{oa:[-5*b*(n>1),-3*b*(n>1)]}),k,ms<=N0.los+30?1:.9)])}
 R.push([N0.ende*zw(1.25,.85,s),W]);return R}
// FS56: dasselbe mit bloßen Händen. Der Tölpel reißt die Arme spät hoch, dreht das Gesicht weg und wird weit zurückgeschoben, die Legende geht hinein und bleibt stehen
function listeF(e,W){const s=regler(e.l).s,b=1-s,F0=FAUST[e.form],N0=NACH[e.wie||'fest'],q=e.q*zw(1.3,.65,s),p=F0.p,F=Object.assign({},p,{t:p.t*zw(.75,1.1,s),l:p.l-5*b,n:p.n-.04*b,x:p.x-3*b,k:[p.k[0]+.18*b,p.k[1]-1.8*b,p.k[2]+1.6*b],um:0}),R=[[-zw(100,150,s),W],[-zw(12,42,s),ohneW(dazu(F,{t:-1,l:.5+s}))],[0,F]];let n=0;
 for(const[ms,d]of N0.V){n++;const aktiv=e.wie==='druecken'&&n>2||e.wie==='gleiten'&&n>1,k=aktiv?zw(.7,1.05,s):q;R.push([ms,ohneW(dazu(F,Object.assign({},d,{oa:F0.zwei?d.m:[-4*b,-3*b]}),k,.8))])}R.push([N0.ende*zw(1.2,.85,s),W]);return R}
const ohneW=p=>{delete p.w;delete p.g;delete p.vorn;return p};
function listeA(e,W,P0){const r=regler(e.lA),s=r.s,b=1-s,N0=NACH[e.wie],R=[[0,P0]];for(const[ms,d]of N0.A)R.push([ms,dazu(P0,Object.assign({oa:[-7*b,-5*b]},d),zw(1.25,.75,s),zw(1.12,.85,s))]);R.push([N0.endeA*zw(1.2,.85,s),W]);return R}
function listeW(e,W){const r=regler(e.l),s=r.s,b=1-s,L=WEG[e.wie],R=[],Z=L.K[L.K.length-1][0];for(const[ms,d]of L.K){const T=ms>L.tief?ms+(ms-L.tief)*(r.zurueck-1)*1.1:ms,u=Math.sin(Math.PI*kl(ms/Z,0,1)),p=dazu(W,d,zw(1.16,.92,s),zw(.8,1,s));
  // Der Anfänger vergisst die Waffe, reißt den Kopf herum und stolpert, der Könner macht nur das Nötigste
  p.k=[p.k[0]+.17*b*u*(e.wie==='tauchen'||e.wie==='bauch'?-.5:1),p.k[1]-1.5*b*u,p.k[2]+1.1*b*u];if(p.m){p.m=[p.m[0]+4*b*u,p.m[1]+6*b*u];p.w+=.35*b*u}if(p.o&&!e.schild)p.o=[p.o[0]-10*b*u,p.o[1]-7*b*u];p.f=[p.f[0]-3*b*u,p.f[1],p.f[2]];p.t=Math.min(18,p.t);R.push([T,p])}return R}
// Kräftemessen: u 0 bis 1, siegt er? Beide schieben mit den Beinen, die Körper lehnen aneinander, der Verlierer wird nach hinten gebogen
function ringen(e,l,sieger,u,t){const s=regler(l).s,b=1-s,v=sieger?1:-1,g=sanft(u*1.1-.05),z=(Math.sin(t*41)+.6*Math.sin(t*67+1))*zw(.55,.2,s)*(.6+.6*u);return{t:zw(6.5,9,s)+(sieger?1*g:3.5*g)+z*.4,l:9+v*4.5*g+z*.6,n:.05+v*(sieger?.03:.1)*g+z*.004,x:1+v*(sieger?4:5)*g,r:[sieger?14+3*g:12-3*g,0,sieger?0:-.12*g],f:[-15-2*s,0,sieger?.35+.2*g:.05],k:[(sieger?-.04:.04+.12*g+.1*b),v*g*1.2,2.2+z*.3],s:0,um:0,m:[25+z*.5,-46+z*.4],w:-1.02+(sieger?.12:-.16)*g,o:[14,-50],g:14}}
const LOESEN={sieger:[[80,{t:1,l:9,n:.06,x:7,m:[9,-7],w:.25,r:[4,0,0],f:[0,0,.5],s:3}],[170,{t:2,l:9,n:.06,x:8,m:[9,-4],w:.4,r:[5,0,0],f:[0,0,.45]}],[300,{t:1,l:3,n:.02,x:3,r:[3,0,0],f:[0,0,.15]}]],
 verlierer:[[70,{t:1,l:-10,n:-.12,x:-6,m:[-13,-16],w:-.8,s:-6,k:[.1,-1.4,0],r:[-1,-2,-.25],f:[-4,0,0]}],[190,{t:4,l:-12,n:-.13,x:-9,m:[-18,-13],w:-.95,s:-7,k:[.1,-1,.4],r:[-8,0,0],f:[-9,0,0]}],[350,{t:5,l:-5,n:-.05,x:-5,m:[-9,-3],w:-.4,k:[.04,-.4,1],r:[-6,0,0],f:[-6,0,0]}]]};
function listeL(e,W,rolle){const l=rolle==='sieger'?e.lS:e.lL,s=regler(l).s,k=rolle==='sieger'?1:zw(1.2,.75,s),R=[[0,Object.assign({},ringen(e,l,rolle==='sieger',1,0),{o:W.o||[14,-50]})]],W0=Object.assign({},W);for(const[ms,d]of LOESEN[rolle])R.push([ms,dazu(W0,d,k,k)]);R.push([zw(620,470,s),W]);return R}

// ══════ Was ist geschehen? Nur mitlesen ══════
const DA=new WeakMap(),AN=new WeakMap();let nr=0;
const mensch=a=>a&&a.g&&a.g.body&&!a.lion&&!a.rex&&!a.hahn,wuerfel=(a,n)=>{let h=n*374761393>>>0;const s=String(a.id);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};      // eigener Darstellungszufall
const bewehrt=a=>{const w=M.weapon(a);return!!w&&w.id!=='fist'&&!w.ammo},mitSchild=a=>!!M.usableShield?.(a)&&!M.weapon(a).twoHand,paar=(a,b)=>mensch(a)&&mensch(b)&&a!==b;
const TIEF=/^(belly|[lr](t|sh|f))$/,KOPF=/^(head|neck)$/;
// Holt er unten aus, kommt die Klinge von unten: dann hängt die eigene von oben herab, sonst steht sie steil. So kreuzen sie sich, statt aneinander entlangzulaufen
const vonUnten=a=>{const S=N.kern.von(a)?.nun;if(!S||!S.gut||!/-schlag$/.test(S.zug||''))return null;const w=Math.atan2(Math.sin(S.p[17]),Math.cos(S.p[17]));return w>.35&&w<3?true:false};
function form(b,art,teil,l,w,a){if(TIEF.test(teil||'')&&art!=='overhead')return art==='thrust'&&teil==='belly'?'stich':'tief';if(art==='overhead')return'dach';if(art==='thrust')return'stich';const x=wuerfel(b,nr),s=regler(l).s,u=vonUnten(a);if(u===true)return'haengen';if(KOPF.test(teil||'')&&x<.45)return'dach';if(u===false)return'aussen';return x>1-zw(.08,.42,s)&&!STANGE[w.id]?'haengen':'aussen'}
function wucht(a,b,w,art){try{const c=M.blockContact.classify(w.id,['slash','thrust','overhead','spin'].includes(art)?art:'slash',M.weapon(b).id,null,b.g.stats.block||0,'wood',a.g.stats.strength||50,b.g.stats.strength||50);return kl(c.force/Math.max(.5,c.hold),.6,1.6)}catch(e){return.9}}
const faust=b=>F56&&!!N.faust&&!!N.faust.deckung&&M.weapon(b).id==='fist'&&!M.usableShield?.(b);
function beginn(b,a,art,teil,bis,ef){nr++;const l=stufeVon(b),e={nr,block:true,a,b,art,teil,ef,l,lA:stufeVon(a),wie:null,q:wucht(a,b,M.weapon(a),art),t:jetzt(),bis,tat:null,ab:null,uhr:null,mitten:false};e.faust=faust(b);e.form=N.parade.form||form(b,art,teil,l,M.weapon(b),a);if(e.faust&&!FAUST[e.form])e.form='aussen';e.x=wuerfel(b,nr+7);DA.set(b,e);AN.set(a,e);return e}
// Was folgt auf die Berührung? Abgeglitten, durchschlagen und Kraftprobe sagt der Kampf, sonst entscheidet das Können
function folge(e){const B=M.blockContact,p=B.planVon&&B.planVon(e.b),o=p&&p.done&&p.res?p.res.outcome:'clean',s=regler(e.l).s,x=e.x;if(B.bindVon&&B.bindVon(e.b))return'kraft';if(N.parade.wie)return N.parade.wie;if(o==='broken')return'durch';if(o==='glance'||e.art==='thrust')return'gleiten';if(e.q>1.15&&s<.7)return'fest';return x<zw(.12,.42,s)?'gleiten':x<zw(.22,.85,s)?'druecken':'fest'}
function vorbei(b,a,teil,art,wie){nr++;let p=null;try{p=stelle(b,teil||'head')}catch(e){}const l=stufeVon(b),s=regler(l).s,x=wuerfel(b,nr);if(!wie)wie=N.parade.weg||(art==='thrust'?(x<zw(.2,.62,s)?'drehen':TIEF.test(teil||'')||teil==='chest'&&x>.8?'bauch':'lehnen'):TIEF.test(teil||'')?'bauch':art==='overhead'?(x<zw(.35,.8,s)?'drehen':'lehnen'):x<zw(.4,.7,s)?'tauchen':x<zw(.55,.9,s)?'drehen':'lehnen');
 const e={nr,a,b,art,teil,l,wie,schild:mitSchild(b),t:jetzt(),bis:-.03/* der Kampf sagt es erst im Treffer, darum gleich mit Schwung */,uhr:null,pkt:p&&{x:p.x,y:p.y}};DA.set(b,e);AN.set(a,e);return e}
const schritt=b=>b.dodgeTimer>0?'seit':b.jumpTimer>0?'rueck':null;
{const B=M.blockContact,C=M.combatResponses,still=f=>{try{f()}catch(e){console.error('FS30 mitlesen:',e)}},R=()=>M.combatStepRate||1.12;
 if(B&&B.plan){const o=B.plan,f=B.plan=function(a,b,ef){const r=o.apply(this,arguments);still(()=>{if(paar(a,b)&&B.planned(b)&&B.schlagVon(a)===B.planVon(b)&&!mitSchild(b)&&bewehrt(a)&&(bewehrt(b)||faust(b))&&!['kick','shieldBash','groundFinish'].includes(a.technique))beginn(b,a,a.technique,ef&&ef.partId,(a.pendingStrike?a.pendingStrike.left:.55*(a.swingMax||.3))/R(),ef);else if(AN.has(a))AN.delete(a)});return r};f._sf=o._sf}
 if(C&&C.block){const o=C.block;C.block=function(a,b,fern,w){const r=o.apply(this,arguments);still(()=>{if(fern||!paar(a,b)||mitSchild(b)||!bewehrt(a)||!bewehrt(b)&&!faust(b)||['kick','shieldBash'].includes(a.swingKind))return;let e=DA.get(b);const t=jetzt();if(!(e&&e.block&&e.a===a&&e.tat==null&&t-e.t<e.bis+.3))e=beginn(b,a,a.swingKind,N.kern.von(a)?.nun.schlag?.stelle,0,null);e.tat=t;e.ab=null;e.bis=t-e.t;e.uhr=null;e.wie=folge(e);e.LV=e.LA=null;
   if(e.wie==='kraft'){const q=B.bindVon(b);e.bind=q;e.sieger=q.winner===a.id?a:b;e.lS=e.sieger===a?e.lA:e.l;e.lL=e.sieger===a?e.l:e.lA;DA.set(a,e)}});return r}}
 if(C&&C.evade){const o=C.evade;C.evade=function(a,b,fern){const r=o.apply(this,arguments);still(()=>{if(fern||!paar(a,b)||M.weapon(b).id==='fist')return;const e=DA.get(b),st=a.pendingStrike?.ef?.partId||N.kern.von(a)?.nun.schlag?.stelle;if(e&&e.block&&e.bind&&!e.los)return;const s=schritt(b);if(s&&e&&e.wie===s&&jetzt()-e.t<.4){/* der Ausweichschritt läuft schon: nur merken, wo er stand */try{const p=stelle(b,st||'head');e.pkt=p&&{x:p.x,y:p.y}}catch(q){}e.a=a;AN.set(a,e)}else vorbei(b,a,st,a.swingKind,s)});return r}}}

// Millisekunden seit der Berührung, nach der Bilduhr des Blockenden. Beide lesen dieselbe Uhr, darum stimmt der Punkt für beide
const uhr=a=>a.animationClock??jetzt();
function zeit(e){const u=uhr(e.b),d=jetzt()-e.t;if(e.uhr==null||e.uhr>u+.5||Math.abs(u-e.uhr-d)>.25)e.uhr=u-d;return(u-e.uhr-e.bis)*1000}
// Millisekunden seit dem Treffer des eigenen Schlags (davor negativ). Die Bilduhren der Kämpfer gehen verschieden, darum werden nur Abstände verglichen, nie Zeitpunkte
const seit=s=>s.traf?s.nach*1000:-s.bis*1000;
const gilt=e=>{const d=jetzt()-e.t;return d>-.001&&d<4};
// Der Kampf darf es sich bis zum Treffer noch anders überlegen (die Blockchance ändert sich). Dann löst sich die Deckung schon vorher
// FS33: Die Frage nach der Blockchance rechnet nebenbei die Hilfe der Kameraden neu aus und merkt sie am Kämpfer (supportFor in sim.js). Beim Zeichnen gefragt, verschob das den Takt dieser Rechnung und konnte einen Kampf ändern. Darum danach alles wie vorher
function ohneSpur(L,f){const A=L.map(a=>[a,'support'in a,a.support,'supportUntil'in a,a.supportUntil]);try{return f()}finally{for(const[a,d,s,u,t]of A){if(d)a.support=s;else delete a.support;if(u)a.supportUntil=t;else delete a.supportUntil}}}
function bricht(e,ms){if(e.tat!=null||!e.block)return false;if(e.ab!=null)return true;if(ms>35){e.ab=uhr(e.b);return true}const t=jetzt();if(e.ef&&e.ef.blockRoll!=null&&e.gefragt!==t){e.gefragt=t;let c=1;try{c=ohneSpur([e.a,e.b],()=>M.blockChanceNow(e.a,e.b,e.ef.w)||0)}catch(q){}if(N.parade.immer)c=1;if(e.ef.blockRoll>=c){e.ab=uhr(e.b);return true}}return false}
const ablauf=(e,ms)=>bricht(e,ms)?1-sanft((uhr(e.b)-e.ab)/.055):1;
const losVon=e=>e.wie?Math.min(NACH[e.wie].los,EIGEN[M.weapon(e.a).id]&&e.wie!=='kraft'?95:9e9,e.mitten?70:9e9):9e9;
// 0 bis 1: wie sehr die Waffe durch den Punkt geht. rein = so früh (ms) beginnt es
function halt(e,ms,rein){if(e.los!=null)return 1-sanft((uhr(e.b)-e.los)/.09);const L=losVon(e);return(ms<0?sanft(1-(-ms-12)/rein):1-sanft((ms-L)/95))*ablauf(e,ms)}
// Punkt auf der gemalten Waffe. Ist der Mann in diesem Bild noch nicht gemalt, wird sein Schwung ein Bild weiter gerechnet
// FS56: Die Bilduhr des Kerns und uhr() können verschieden gehen. Darum merkt vor(), wann der Mann zuletzt gemalt wurde
const GEMALT=new WeakMap();
function klinge(K,t,u){const S=K.nun,c=K.c,i=c.links?15:13,d=F56?kl(S.da?t-(GEMALT.get(K)??t):S.t-K.vor.t,0,.04):kl(t-S.t,0,.04),g=j=>S.p[j]+kl(S.v[j]*d,-9,9),w=g(17),q=K.zuBoden(g(i)+Math.cos(w)*c.spitze*u,g(i+1)+Math.sin(w)*c.spitze*u);return{x:c.X+q[0]*c.sx,y:c.Y+q[1]*c.sy}}
// ══════ Der Punkt im Feld, an dem sich die Klingen berühren ══════
// FS56: Wer fällt, kriecht, zutritt oder gepackt ist, dessen Waffe führt das heutige Bild. Dann geht der andere an die Waffe, wie sie gemalt ist
const STARR={fallen:1,crawl:1,rising:1,grabbed:1,reargrab:1,finishpush:1,piercing:1,bandage:1,mercy:1};
const starr=a=>F56&&!!(a.down||a.fallTimer>0||a.kickTimer>0||a.grabbedBy||STARR[a.state]||M.weapon(a).id!=='fist'&&armKrank(a));
function gemalt(a,u,e){const m=a._aK,h=a._handLocal,q=a._tipLocal;if(!m||!h||!q||M.weapon(a).id==='fist')return null;const x=h.x+(q.x-h.x)*u,y=h.y+(q.y-h.y)*u,K=N.kern.von(a),o=K&&K.c?[K.c.X-a.x,K.c.Y-a.y]:[0,0]/* Rückstoß und Schritt nur im Bild */,P={x:a.x+o[0]+m.a*x+m.c*y+m.e,y:a.y+o[1]+m.b*x+m.d*y+m.f},t=uhr(a);const V=e.G;if(!V||V.t!==t){const d=V&&V.a===a&&t-V.t<.05&&t>V.t;e.G={a,t,x:P.x,y:P.y,vx:d?kl(P.x-V.x,-8,8):0,vy:d?kl(P.y-V.y,-8,8):0}}return{x:e.G.x+e.G.vx,y:e.G.y+e.G.vy}}
// Ist der Waffenarm gebrochen oder ab, malt ihn ebenfalls das heutige Bild
const armKrank=a=>{const L=M.weapon(a).hand==='l'?['ls','lua','lfa','lh']:['rs','rua','rfa','rh'];return L.some(k=>{const p=a.g.body[k];return p&&(p.missing||p.fracture)})};
// Wie weit fehlt ihm der Punkt? Schulter, Arm und so viel Waffe, wie er dort haben will. gibt [Schulter x, y, Rest]
function fehlt(a,P,rolle,e){const K=N.kern.von(a),c=K&&K.c;if(!c)return null;const w=M.weapon(a),T=N.kern.spitze(w);let sx=c.X+9*c.sx,sy=c.Y-47*c.sy;if(K.nun.gut&&K.A){const q=K.zuBoden((K.l||0)+8,-49);sx=c.X+q[0]*c.sx;sy=c.Y+q[1]*c.sy}const m=T?(e.faust?massF(w.id,e.art):mass(w.id,rolle)):{hi:0},weit=24+m.hi*T,f=Math.hypot((P.x-sx)/c.sx,(P.y-sy)/c.sy)-weit;/* die andere Schulter sitzt weiter hinten: hinter der Waffenhand greift sie 9 dahinter, am Speer davor */const zwei=T&&(w.twoHand?9:STANGE[w.id]&&w.hand!=='l'&&!M.usableShield?.(a)?-12:0);if(!zwei)return[sx,sy,f];const h=Math.hypot((P.x-sx)/c.sx+17,(P.y-sy)/c.sy)-weit-(STANGE[w.id]?-12:9);return[sx,sy,Math.max(f,h)]}
// FS56: Der Punkt liegt so, dass ihn beide erreichen, zuerst der Schläger
function erreicht(e,P){const o={x:P.x,y:P.y};for(let i=0;i<4;i++){let gut=true;for(const[a,rolle]of[[e.b,'v'],[e.a,'a']]){if(starr(a))continue;const f=fehlt(a,o,rolle,e);if(!f||f[2]<=0)continue;gut=false;const c=N.kern.von(a).c,dx=o.x-f[0],dy=o.y-f[1],d=Math.hypot(dx/c.sx,dy/c.sy)||1,u=Math.min(f[2],22)/d;o.x-=dx*u;o.y-=dy*u}if(gut)break}return o}
/* FS45: Der andere ist weit weg eine einfache Figur und hat keine gemalte Haltung: dann gibt es keinen gemeinsamen Punkt */const punktOk=e=>{const p=punkt0(e);return p&&p.x===p.x&&p.y===p.y?p:null};
function punkt(e){if(!F56||e.wie==='kraft')return punktOk(e);const t=uhr(e.b),ms=zeit(e);if(e.Q&&e.Q.t===t&&e.Q.wie===e.wie&&e.Q.tat===e.tat)return e.Q.p;let p=punktOk(e);if(p&&ms>-140)p=erreicht(e,p);if(p)e.Q={t,wie:e.wie,tat:e.tat,p};return p}
function punkt0(e){const A=e.a,B=e.b,KA=N.kern.von(A),KB=N.kern.von(B),c=KB&&KB.c||KA&&KA.c;if(!c)return null;
 // Schlagen beide zugleich aufeinander und blocken beide, gilt für beide derselbe Punkt (der des früheren Schlags), sonst jagte jede Klinge der anderen hinterher
 if(F56&&!e.bind){const sB=!e.faust&&starr(B),q=sB?gemalt(B,.55,e):starr(A)?gemalt(A,e.faust?.4:.75,e):null;/* nur, wenn der andere überhaupt dorthin reicht */if(q){const o=sB?A:B,w=Math.hypot((q.x-o.x)/c.sx,(q.y-o.y)/c.sy+50);if(w<30+(N.kern.spitze(M.weapon(o))||4))return q}}
 const g=AN.get(B),zugleich=!!(g&&g.block&&g.b===A&&gilt(g)&&g.ab==null&&zeit(g)<losVon(g)+100);if(zugleich&&g.nr<e.nr)return F56?punkt(g):punkt0(g);
 const ms=zeit(e),sx=Math.abs(c.sx),sy=c.sy,dx=A.x-B.x,dy=A.y-B.y,ab=Math.hypot(dx/sx,dy/sy*1.4)||1;
 const S=KB&&KB.nun,schlaegt=!!(S&&/-schlag$/.test(S.zug||'')&&S.schlag&&(!S.schlag.traf||B.swing>0));
 if(e.tat==null||e.wieder!==1){if(e.tat!=null)e.wieder=1;e.mitten=schlaegt&&!zugleich;if(e.mitten&&e.biegt===undefined)e.biegt=Math.abs(ms-seit(S.schlag))>120}
 // Blockt er mitten im eigenen Schlag, bricht er ihn kurz ab und wehrt damit (biegt). Trifft er selbst gerade, bleibt seine Klinge, wo sie ist, und die fremde endet dort
 if(e.mitten&&!e.biegt&&!zugleich&&S&&KB.c.spitze){const t=uhr(B);/* FS56: beide sehen im selben Bild denselben Punkt, auch wenn einer schon gemalt ist */if(!e.P||(F56?e.Pt!==t&&ms<8:ms<losVon(e)+5)){e.P=klinge(KB,t,.62);if(F56&&!starr(A)){let b=1e9;for(const u of[.62,.5,.75,.38,.88,.26]){const q=klinge(KB,t,u),f=fehlt(A,q,'a',e);if(!f)break;if(f[2]<=0){e.P=q;break}if(f[2]<b-3){b=f[2];e.P=q}}}e.Pt=t}return e.P}
 const F=e.faust?FAUST[e.form]:FORM[e.form];let fd=F.fd,hy=F.hy;if(F56&&KB&&KB.nun.gut)hy+=kl(KB.nun.p[0]-11,0,14)*.8;/* FS56: kniet er, liegt die Berührung tiefer */if(e.form==='dach')hy+=Math.min(16,Math.abs(dy)/sy*.42);/* steht einer deutlich weiter vorn, müssen trotzdem beide hinaufreichen */
 if(e.wie==='kraft'){const u=bindZeit(e),g=sanft(ms/110),v=(e.sieger===B?1:-1)*sanft(u*1.1-.05),t=uhr(B);fd=zw(fd,ab*.5+9*v,g)+Math.sin(t*46)*.45*g;hy=zw(hy,-60,g)+Math.sin(t*31)*.5*g}
 else if(ms>0&&e.wie){const W=NACH[e.wie].weg;let i=0;while(i<W.length-2&&ms>W[i+1][0])i++;const u=sanft((ms-W[i][0])/(W[i+1][0]-W[i][0])),s=regler(e.l).s,q=e.wie==='fest'||i===0?e.q*zw(1.35,.75,s):1;fd+=zw(W[i][1],W[i+1][1],u)*q;hy+=zw(W[i][2],W[i+1][2],u)*(e.form==='dach'&&i===0?1.8:1)}
 // Stehen sie näher oder weiter, teilen sie sich den Weg
 const f=kl(fd/ab,e.wie==='kraft'?.3:.27,.66);const P={x:B.x+dx*f,y:B.y+dy*f+hy*sy};
 // Kam der Block unangekündigt, beginnt die Berührung dort, wo die Klinge des Schlägers gerade ist
 if(!e.ef&&e.tat!=null&&ms<80&&KA&&KA.c&&KA.c.spitze&&KA.nun.gut){if(e.ab0===undefined){const q=klinge(KA,uhr(A),mass(M.weapon(A).id,'a').am),x=q.x-P.x,y=q.y-P.y,l=Math.hypot(x/sx,y/sy);e.ab0=l<34?[x,y]:null}if(e.ab0){const u=1-sanft(ms/75);P.x+=e.ab0[0]*u;P.y+=e.ab0[1]*u}}return P}
function bindZeit(e){const q=e.bind;if(!q)return 1;const u=uhr(e.b);if(e.b0==null)e.b0=u;return kl((u-e.b0)*(M.combatStepRate||1.12)/Math.max(.05,q.dur),0,1)}

// ══════ Hand und Winkel, mit denen die Waffe genau durch p geht ══════ gerufen aus kern.js. So nah wie möglich an der gezeichneten Haltung, nie durch das eigene Gesicht, nie in den Sand
// lo, hi, am = Anteil der Waffenlänge, an dem die Berührung liegen darf und am liebsten liegt · sup = Schulter der zweiten Hand, vorn = sie greift vor der Waffenhand
// FS56: Fängt einer den Schlag mit den Händen ab, ragt der Rest der Waffe hinter dem Punkt nicht über seinen Kopf und Körper, sondern steht steil davor oder geht oben vorbei. oben = so hoch über dem Punkt endet er
function quert(p,x,y,c,s,L,T,oben){let e=0;for(let i=1;i<=3;i++){const l=(L+(1-L)*i/3)*T,dx=x+c*l-p[0]-7,dy=y+s*l-(p[1]-oben);if(dx>0&&dy>0)e+=Math.min(dx,dy+3)**2*4}return e}
function kreuz(p,root,H,w0,T,Z,sup,kopf){const{lo,hi,am,steif}=Z,w=Z.w==null?w0:w0+Math.atan2(Math.sin(Z.w-w0),Math.cos(Z.w-w0));const alt=Z.spur&&Z.spur.w;if(Z.H)H={x:Z.H[0],y:Z.H[1]};let b=null,W=1e9;const probe=(L,d)=>{if(L<lo||L>hi||Math.abs(d)>1.7)return;const c=Math.cos(w+d),s=Math.sin(w+d),x=p[0]-c*L*T,y=p[1]-s*L*T,r=Math.hypot(x-root.x,y-root.y),zu=r>26?r-26:r<8?8-r:0,q=Z.vorn?-12:9,z2=sup?Math.max(0,Math.hypot(x-q*c-sup.x,y-q*s-sup.y)-26.2):0;
  const kx=kopf[0]-x,ky=kopf[1]-y,v=kl(kx*c+ky*s,-4,T),ke=Math.max(0,11-Math.hypot(kx-c*v,ky-s*v)),bo=Math.max(0,y+s*T+2),vo=sup&&Z.vorn?Math.max(0,sup.x+5-x-12*c):0/* die führende Hand bleibt vor der Schulter, sonst ginge ihr Arm durch den Körper */;
  const hi2=Math.max(0,root.x+1-x),e=((x-H.x)**2+(y-H.y)**2)*Z.hand+hi2*hi2*1.6+d*d*steif+zu*zu*160+z2*z2*90+vo*vo*9+ke*ke*14+bo*bo*30+(L-am)**2*420+Math.max(0,(1-L)*T*Math.abs(c)-9)**2*(Z.ueber||0)/* die Spitze ragt nicht ins Gesicht des anderen */+(alt==null?0:(1-Math.cos(w+d-alt))*(Z.vorbei==null?900:3200))/* nicht zwischen zwei Lösungen springen */+(Z.quer==null?0:Math.max(0,1-Math.abs(Math.sin(w+d-Z.quer))/.65)**2*2600)/* die Klingen kreuzen sich, statt aufeinander zu liegen */+(Z.vorbei==null?0:quert(p,x,y,c,s,L,T,Z.vorbei))/* FS56 */;if(e<W){W=e;b=[L,d,x,y]}};
 for(let i=0;i<=6;i++)for(let j=-8;j<=8;j++)probe(lo+(hi-lo)*i/6,j*.2);if(!b)return[H.x,H.y,w0];/* FS45: kein brauchbarer Punkt, dann bleibt die gezeichnete Haltung */for(const f of[.4,.15,.05,.016]){const[l,d]=b;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)probe(l+i*.08*f,d+j*.2*f)}if(Z.spur)Z.spur.w=w+b[1];return[b[2],b[3],w+b[1]]}
const mass=(id,rolle,kraft)=>kraft?{lo:.24,hi:.7,am:.42,steif:330,hand:.7}:rolle==='v'?STANGE[id]?{lo:.22,hi:.68,am:.42,steif:300,hand:.8}:EIGEN[id]?{lo:.28,hi:.8,am:.5,steif:300,hand:.8}:{lo:.3,hi:.86,am:.52,steif:300,hand:.8}:EIGEN[id]&&!STANGE[id]?{lo:.52,hi:.94,am:.76,steif:560,hand:.3}:STANGE[id]?{lo:.5,hi:.93,am:.78,steif:560,hand:.3}:{lo:.42,hi:.95,am:.82,steif:420,hand:.25,ueber:3};
// Führt diese Bewegung gerade ihre Waffe an den Punkt? null oder das Ziel für kern.js
function ereignis(z,D){const a=z.a,s=z.schlag,x=AN.get(a),v=DA.get(a);const xa=x&&x.block&&x.a===a&&gilt(x)&&(x.los!=null||x.wie==='kraft'||s&&Math.abs(seit(s)-zeit(x))<(x.tat==null?300:120)),vb=v&&v.block&&v.b===a&&gilt(v);
 // FS56: Wehrt er ab, während sein eigener voriger Schlag noch nachklingt, oder schlagen beide zugleich, gilt die Berührung, die näher am Augenblick liegt. Vorher gewann immer der eigene Schlag, und die abwehrende Klinge zielte auf gar nichts
 if(F56&&xa&&vb&&x!==v&&v.ab==null&&(x.wie==='kraft'||x.los!=null)&&v.nr>x.nr)return{e:v,rolle:'v'};/* ein längst gelöstes Kräftemessen */
 if(F56&&xa&&vb&&x!==v&&x.wie!=='kraft'&&x.los==null&&v.ab==null&&(D&&MEIN[D.id]||Math.abs(zeit(v))<=Math.abs(zeit(x))&&!(D&&D.id==='waffen-prall')))return{e:v,rolle:'v'};
 if(xa)return{e:x,rolle:'a'};if(vb)return{e:v,rolle:'v'};return null}
const MEIN={'waffen-block':1,'waffen-kraft':1,'faust-parade':1};
// FS56: Gegen bloße Hände endet der Schlag am Stiel oder dicht vor dem Griff, nicht mit der Schneide auf dem Arm
const massF=(id,art)=>Object.assign({steif:330,hand:.25,vorbei:26},art==='thrust'?{lo:.72,hi:.98,am:.93}/* der Stich geht nah an der Spitze zur Seite */:STANGE[id]?{lo:.25,hi:.95,am:.6}:EIGEN[id]?{lo:.15,hi:.9,am:.42}:{lo:.1,hi:.9,am:.26});
// Seine Hand am Stiel. Schlägt er selbst gerade, behält die Schlaghand ihr Ziel, und die freie geht hin (hand2)
function greift(z,D,e,ms){if(FSCHLAG.test(D.id))return null;/* auch kniend, taumelnd oder mitten im Tritt */const k=halt(e,ms,zw(75,105,regler(e.l).s)),P=k>0&&punkt(e),li=!z.arm.r&&z.arm.l;return P?{x:P.x,y:P.y,k,links:li,dick:0,tief:0,fs56:true}:null}
const FSCHLAG=/^faust-(gerade|haken|tief|mitten)$/;
function hand2(z,D){const e=F56&&DA.get(z.a);if(!e||!e.faust||!e.block||e.b!==z.a||!gilt(e)||!z.arm.l||!z.arm.r)return null;const eig=D.id==='faust-parade',schlag=FSCHLAG.test(D.id);if(!eig&&!schlag||eig&&!FAUST[e.form].zwei)return null;const ms=zeit(e),k=halt(e,ms,70)*(schlag&&ms>40?1-sanft((ms-40)/90):1),P=k>0&&punkt(e);if(!P)return null;
 if(eig){/* die zweite Hand greift eine Handbreit näher an seiner Faust zu */const K=N.kern.von(e.a);if(K&&K.nun.gut&&K.c){const w=K.nun.p[17]+(K.N||0);return{x:P.x-Math.cos(w)*8*K.c.sx,y:P.y-Math.sin(w)*8*K.c.sy,k,links:true}}}
 return{x:P.x,y:P.y,k,links:z.a.fsHand!=='l'}}
// FS56: Er wehrt ab, während etwas anderes läuft. Im eigenen Schlag, der gleich auch trifft, haftet die Klinge nur einen Augenblick am Punkt, sonst (Knien, Taumeln, Ausweichen, weit ausgeholt) hebt er die Waffe in die Deckung
function nebenbei(z,D,e,ms){const P=punkt(e);if(!P)return null;const s=z.schlag,schlag=/-schlag$/.test(D.id)&&!!s,haften=schlag&&Math.abs(ms-seit(s))<=120,k=haften?(ms<0?sanft(1-(-ms-6)/64):1-sanft((ms-20)/70))*ablauf(e,ms):halt(e,ms,zw(75,110,regler(e.l).s));if(!(k>0))return null;
 const f=Math.cos((z.a.a||0)-(N.kern.von(z.a).wende||0))>=0?1:-1,q=!e.sn||e.sn.f!==f||ms<-60?(e.sn={f,w:null}):e.sn,O=N.kern.von(e.a),quer=O&&O.c&&O.nun.gut&&O.c.facing!==f?Math.PI-O.nun.p[17]:null,F=FORM[e.form].p,sinkt=kl((N.kern.von(z.a).nun.p[0]||0)-9,0,14);
 return Object.assign({x:P.x,y:P.y,k,spur:q,quer,links:links(z),kreuz:true,dick:0,tief:0,zweiH:z.w.twoHand&&z.arm.l&&z.arm.r||beide(z),vorn:beide(z)},haften?{}:{H:F.m,w:F.w},mass(z.w.id,haften?'a':'v'),haften?{lo:.3,am:.62}:{lo:.24})}
// FS56: Diese Lagen sperren den Bewegungskern (Sturmangriff, Sandwurf, Waffe abwischen). Für den Augenblick der Berührung gehört ihm die Figur trotzdem. Gerufen aus kern.js
const LAGE={charge:1,execute:1,sandKick:1,wipeTimer:1,postKickPose:1,dodgeTimer:1,jumpTimer:1,stagger:1};
function trotzdem(z,q,sperre){if(!F56||!LAGE[sperre])return false;const a=z.a,x=AN.get(a),v=DA.get(a),s=z.schlag;if(x&&x.block&&x.a===a&&x.ab==null&&gilt(x)){const ms=zeit(x);if(ms>-190&&ms<(x.tat==null?35:480)&&s&&Math.abs(seit(s)-ms)<(x.tat==null?300:120)&&/-schlag$|^waffen-(prall|kraft)$/.test(q.id))return true}
 if(v&&v.block&&v.b===a&&v.ab==null&&gilt(v)){const ms=zeit(v);if(ms>-150&&ms<(v.tat==null?35:480)&&(MEIN[q.id]||s&&/-schlag$/.test(q.id)&&imSchlag(z,v)))return true}return false}
// FS56: Zeigt die Klinge beim Umdrehen nach unten (oder zurück) nach vorn, schwingt sie zum Betrachter hin durch und wird im Bild kurz. Berührt sie die andere, ist sie so lang wie immer. w = gemalter Winkel, k = wie sehr sie am Punkt liegt
function kurz(B,w,k){if(!F56||B.nun.zug!=='waffen-block'||!B.c.spitze)return 1;const e=DA.get(B.a);if(!e||!e.block||e.faust||!(FORM[e.form].p.w>0))return 1;const c=Math.cos(w+(B.N||0)),u=sanft((c-.72)/.24)*(1-sanft((k-.8)/.18));return 1-(STANGE[M.weapon(B.a).id]?.45:.7)*u}
function kreuzung(z,D){const q=z.fs30k!==undefined?z.fs30k:(z.fs30k=ereignis(z,D));if(!q||!N.kern.spitze(z.w)&&!(q.e.faust&&q.rolle==='v'))return null;const{e,rolle}=q,ms=zeit(e);if(e.faust&&rolle==='v')return greift(z,D,e,ms);if(F56&&rolle==='v'&&!MEIN[D.id])return nebenbei(z,D,e,ms);const biegt=rolle==='v'&&!MEIN[D.id];if(biegt){if(!/-schlag$/.test(D.id))return null;punkt(e);if(!e.mitten||!e.biegt)return null}if(rolle==='a'&&!/-schlag$|^waffen-(prall|kraft)$/.test(D.id)&&!(F56&&D.id==='waffen-weichen'))return null;
  const s=z.schlag,k=rolle==='a'&&ms<0&&s&&!s.traf?sanft(1-(s.bis-.012)/Math.min(D.zielt||.13,s.gesamt*.5))*ablauf(e,ms):halt(e,ms,rolle==='v'?zw(75,110,regler(e.l).s):110);if(!(k>0))return null;const P=punkt(e);if(!P)return null;
 if(rolle==='a'&&D.ende&&D.ende(z))return{x:P.x,y:P.y,k,links:links(z),ende:D.ende(z),stich:true,gl:beide(z),dick:0,tief:0};/* Schaftstoß: das hintere Ende zielt wie sonst (FS25), nur auf diesen Punkt */
 // Spur: Winkel der Waffe im vorigen Bild, gilt nur, solange er in dieselbe Richtung schaut
 const f=Math.cos((z.a.a||0)-(N.kern.von(z.a).wende||0))>=0?1:-1,n='s'+rolle;if(!e[n]||e[n].f!==f||ms<(e.faust?-70:-25))e[n]={f,w:null};const O=N.kern.von(rolle==='a'?e.b:e.a),quer=rolle==='a'&&O&&O.c&&O.nun.gut&&O.c.facing!==f&&e.wie!=='kraft'&&!e.faust?Math.PI-O.nun.p[17]:null;
 const zwei=z.w.twoHand&&z.arm.l&&z.arm.r||beide(z);
 return Object.assign({x:P.x,y:P.y,k,spur:e[n],quer,links:links(z),kreuz:true,dick:0,tief:0,zweiH:zwei,vorn:beide(z)},biegt?{H:FORM[e.form].p.m,w:FORM[e.form].p.w}:{},e.faust?Object.assign(massF(z.w.id,e.art),{vorbei:Math.max(6,88+FAUST[e.form].hy)}):mass(z.w.id,rolle,e.wie==='kraft'))}
// Der heutige Zeichner von block-contact.js bekommt denselben Punkt: Waffen ohne neue Schläge (FS21, FS22, FS26) enden dann auch dort, die Funken fliegen dort
function melde(e,P){const p=M.blockContact.planVon&&M.blockContact.planVon(e.b);if(p&&p.att===e.a.id&&P){p.G={x:P.x,y:P.y};if(!p.K&&e.wie!=='kraft')p.S=F56&&!p.shield?{x:P.x,y:P.y}:p.S||null/* FS56: die Funken fliegen dort, wo sich die Waffen im Bild berühren */}if(e.bind&&P&&e.los==null){const B=e.bind,k=kl(B.t/B.dur,0,1),d=(B.winner===e.a.id?Math.sign(e.b.x-e.a.x):Math.sign(e.a.x-e.b.x))||1;B.X={x:P.x-d*k*k*(3-2*k)*6.3,y:P.y};B.Xnow={x:P.x,y:P.y}}}

// ══════ Was gilt für diesen Augenblick? ══════ gerufen aus kern.js, bevor die Bewegungen gefragt werden
function vor(z){z.fs30k=undefined;z.fs30=null;const a=z.a;if(F56){const K=N.kern.von(a);if(K)GEMALT.set(K,uhr(a))}for(const e of[DA.get(a),AN.get(a)])if(e&&e.block&&gilt(e)){if(e.bind&&e.los==null&&(M.blockContact.bindVon(e.b)!==e.bind))e.los=uhr(e.b);if(e.tat==null||zeit(e)<300||e.wie==='kraft'&&e.los==null)melde(e,punkt(e))}}
const imSchlag=(z,e)=>{const s=z.schlag;return!!s&&!(e.bind)&&(!s.traf||s.tT>(e.uhr==null?-9:e.uhr+e.bis)+.02||z.a.swing>0&&s.nach<.3)};
const fuehrt=z=>z.w.id!=='fist'&&!z.w.ammo&&!z.a.surrendered&&N.kern.spitze(z.w)>0;
const zweiG=z=>!!z.w.twoHand;
zug('faust-parade',{rang:26.5,weich:.045,lauf:true,ellbogen:true,ziel:false,ausdruck:false,trotz:['stagger','dodgeTimer','jumpTimer'],
 gilt:z=>{const e=F56&&DA.get(z.a);if(!e||!e.faust||!e.block||e.b!==z.a||!gilt(e)||!faust(z.a)||z.a.surrendered||!z.arm.r&&!z.arm.l)return false;const ms=zeit(e),s=z.schlag;/* trifft er selbst gleich, schlägt er weiter, und die freie Hand wehrt ab (hand2) */if(s&&Math.abs(seit(s)-ms)<=(z.arm.l&&z.arm.r?130:60)||s&&!s.traf&&ms>120)return false;if(bricht(e,ms)&&uhr(e.b)-e.ab>.05)return false;const L=e.LV||(e.LV=listeF(e,ohneW(Object.assign({s:0,um:0},N.faust.deckung(e.l)))));return ms>=L[L.length-1][0]||ms<L[0][0]?false:{key:'f'+e.nr}},
 haltung:z=>{const e=DA.get(z.a),p=kurve(e.LV,zeit(e));p.t=Math.min(p.t,18);p.l=weich(p.l,-5.5,-11);p.n=weich(p.n,-.08,-.14);return N.faust.fussfrei?N.faust.fussfrei(p,z.abstand):p}});
zug('waffen-block',{rang:26,weich:.05,lauf:true,ellbogen:true,griff:zweiG,ziel:false,ausdruck:false,trotz:['stagger','dodgeTimer','jumpTimer'],
 gilt:z=>{const e=DA.get(z.a);if(!e||!e.block||e.b!==z.a||e.wie==='kraft'||!gilt(e)||!fuehrt(z)||imSchlag(z,e))return false;const ms=zeit(e);if(bricht(e,ms)&&uhr(e.b)-e.ab>.05)return false;const L=e.LV||(e.LV=listeV(e,wache(z),beide(z)));if(ms>=L[L.length-1][0]||ms<L[0][0])return false;return{key:'p'+e.nr,links:links(z)}},
 haltung:z=>{const e=DA.get(z.a),p=kurve(e.LV,zeit(e));return fertig(z,p,zeit(e)<0?.5:1)}});
// Der Schläger nach der Berührung: abgeprallt, vornüber gezogen, zurückgeworfen
zug('waffen-prall',{rang:22,weich:.06,lauf:true,ellbogen:true,griff:zweiG,ziel:false,ausdruck:false,
 gilt:z=>{const e=AN.get(z.a),s=z.schlag;if(!e||!e.block||e.a!==z.a||e.tat==null||!NACH[e.wie].A||!gilt(e)||!fuehrt(z)||EIGEN[z.w.id]&&e.wie!=='durch'||s&&(!s.traf||seit(s)<zeit(e)-200))return false;const ms=zeit(e);if(!e.LA){const W=wache(z);let P0=null;
   // Von der Haltung aus, in der sein eigener Schlag getroffen hat
   for(const q of[...N.kern.zuege.values()].sort((a,b)=>(b.rang||0)-(a.rang||0))){if(!/-schlag$/.test(q.id)||!s)continue;const y=Object.create(z);y.schlag=Object.assign({},s,{bis:0,nach:0,traf:false});try{const g=q.gilt(y);if(g!==false&&g!=null){P0=q.haltung(y);break}}catch(x){}}
   P0=Object.assign({},W,P0||{t:5,l:8,n:.05,x:4,r:[16,0,0],f:[-12,0,.45],m:[30,-52],o:W.o||[4,-50],w:e.art==='thrust'?0:-.3});const w=P0.w;W.w+=Math.PI*2*Math.round((w-W.w)/(Math.PI*2));e.LA=listeA(e,W,P0)}
  return ms<e.LA[e.LA.length-1][0]?{key:'r'+e.nr,links:links(z)}:false},
 haltung:z=>{const e=AN.get(z.a),ms=Math.max(0,zeit(e));return fertig(z,kurve(e.LA,ms),sanft((ms-losVon(e))/90))}});
zug('waffen-kraft',{rang:27,weich:.1,lauf:true,ellbogen:true,griff:zweiG,ziel:false,ausdruck:false,trotz:['stagger'],
 gilt:z=>{const e=DA.get(z.a);if(!e||e.wie!=='kraft'||!gilt(e)||!fuehrt(z))return false;const s=z.schlag;if(e.los!=null){const v=(uhr(e.b)-e.los)*1000;if(s&&(!s.traf||s.nach*1000<v)||v>620)return false;const r=e.sieger===z.a?'sieger':'verlierer',L=e['L'+r]||(e['L'+r]=listeL(e,wache(z),r));if(v>=L[L.length-1][0])return false}return{key:'k'+e.nr,links:links(z)}},
 haltung:z=>{const e=DA.get(z.a),sieg=e.sieger===z.a;if(e.los!=null)return fertig(z,kurve(e['L'+(sieg?'sieger':'verlierer')],(uhr(e.b)-e.los)*1000),sanft((uhr(e.b)-e.los)/.15));
  const p=ringen(e,sieg?e.lS:e.lL,sieg,bindZeit(e),z.t+(sieg?0:2)),nah=kl((70-z.abstand)/30,0,1);p.l-=5*nah;p.x-=3*nah;/* stehen sie weiter auseinander, lehnen sich beide mehr hinein */const weit=kl((z.abstand-66)/24,0,1);p.x+=6*weit;p.r=[p.r[0]+5*weit,0,p.r[2]];if(!schild(z)&&!beide(z)&&z.arm.l&&z.arm.r&&!links(z))griff(p);return fertig(z,p,0)}});

// ══════ Ausweichen ══════
const lageW=z=>{const a=z.a,s=schritt(a);let e=DA.get(a);if(s&&!(e&&e.wie===s&&gilt(e)&&zeit(e)<420)){nr++;e={nr,a:null,b:a,l:stufe(z),wie:s,schild:schild(z),t:jetzt(),bis:0,uhr:null,pkt:null,richtung:s==='seit'?a.dodgeAngle:a.jumpAngle};DA.set(a,e)}if(!e||e.block||!gilt(e))return null;const T=z.treffer;if(T&&!T.geblockt&&!T.fern&&T.seit<jetzt()-e.t-.02&&!s)return null;/* danach getroffen */const L=e.LW||(e.LW=listeW(e,wache(z))),ms=zeit(e);return ms<L[L.length-1][0]?{e,ms}:null};
zug('waffen-weichen',{rang:26,weich:.045,lauf:true,beine:true,ellbogen:true,griff:zweiG,ziel:false,ausdruck:false,trotz:['dodgeTimer','jumpTimer'],
 gilt:z=>{if(z.w.id==='fist'||z.a.surrendered||z.a.stagger>0)return false;const L=lageW(z);if(!L)return false;const s=z.schlag;if(s&&!schritt(z.a)&&(!s.traf||s.tT>L.e.uhr+L.e.bis+.01))return false;/* sein eigener Schlag löst es ab */return{key:'w'+L.e.nr,links:links(z)}},
 haltung:z=>{const e=DA.get(z.a),ms=zeit(e),p=kurve(e.LW,ms);if(e.richtung!=null&&e.wie==='seit'){/* der Körper legt sich in die Richtung, in die er geht */const g=Math.sin(Math.PI*kl(ms/300,0,1)),v=Math.cos(e.richtung)*(Math.cos(z.a.a||0)<0?-1:1);p.n+=.11*v*g;p.l+=3*v*g}if(e.voll)p.um=0;return e.wie==='lehnen'&&N.gleich?N.gleich.lehne(z,fertig(z,p),ms)/* FS15 */:fertig(z,p)}});
// Könner drehen sich ganz um sich selbst, man sieht kurz den Rücken. Gerufen aus kern.js: 0 bis 1
function wende(a,t){const e=DA.get(a);if(!e||e.wie!=='drehen'||!gilt(e)||schritt(a)||a.stagger>0||a.fallTimer>0||a.down)return 0;if(e.voll==null)e.voll=e.l>=6;if(!e.voll)return 0;const B=N.kern.von(a);if(!B||B.nun.zug!=='waffen-weichen')return 0;const[v,b]=WEG.drehen.dreh,u=kl((zeit(e)-v)/(b-v),0,1);return u>0&&u<1?u*u*(3-2*u):0}

// ══════ Konter ══════ gerufen aus kern.js für jeden eigenen Schlag: Beginnt er kurz nach der Abwehr, bleibt der Körper dort und kommt erst mit der Waffe hoch. Der Könner wartet länger, der Anfänger steht schon wieder halb
const KONTER=.42;
function mitten(z,P,rang){if(!(rang>=10&&rang<=24)||P.t===undefined||!z.schlag||z.w.id==='fist')return P;const e=DA.get(z.a),s=z.schlag;if(!e||e.b!==z.a||e.uhr==null||s.nach>.25||e.wie==='durch'||e.wie==='kraft'||!e.wie)return P;const vor=s.t0-e.uhr-e.bis;if(!(vor>0&&vor<KONTER))return P;const L=e.block?e.LV:e.LW;if(!L)return P;
 const r=regler(e.l),u=s.traf?1:1-kl(s.bis/s.gesamt,0,1),g=1-sanft((u-zw(.28,.5,r.s))/.45);if(!(g>0))return P;const tief=e.block?190:WEG[e.wie].tief,E=kurve(L,Math.min(zeit(e),Math.max(tief,vor*1000))),W=L[L.length-1][1],o=Object.assign({},P);
 o.t=kl(P.t+(E.t-W.t)*g,-2,18);for(const k of['l','n','x'])o[k]=(P[k]||0)+((E[k]||0)-(W[k]||0))*g*.8;o.k=(P.k||[0,0,0]).map((v,i)=>v+(E.k[i]-W.k[i])*g);const d=((E.l||0)-(W.l||0))*g*.5;for(const k of['m','o'])if(P[k])o[k]=[P[k][0]+d,P[k][1]];return o}

// ══════ Wohin geht die Waffe des Schlägers? ══════ gerufen aus kern.js beim Zielen. g = gemalte Trefferstelle an v
function ziel(v,a,s,g){const e=AN.get(a);if(!e||e.b!==v||!gilt(e))return g;if(!e.block)return e.pkt&&s.traf&&jetzt()-e.t<.7?{x:e.pkt.x,y:e.pkt.y}:g;const P=punkt(e);if(!P)return g;const u=ablauf(e,zeit(e));return u>=1?{x:P.x,y:P.y,dick:0}:{x:zw(g.x,P.x,u),y:zw(g.y,P.y,u)}}
// Sagt ebenen.js, dass die Klinge auf dem Waffenarm des anderen liegt
function teil(a,s){const e=AN.get(a);return e&&e.block&&e.b.id===s.wen&&gilt(e)&&e.ab==null&&e.wie!=='durch'?(M.weapon(e.b).hand==='l'?'lfa':'rfa'):null}
// Gehören die Arme gerade dieser Datei oder dem eigenen Schlag, nicht block-contact.js?
const q0=(z,D)=>{const q=z.fs30k!==undefined?z.fs30k:(z.fs30k=ereignis(z,D));return!!q&&!(q.e.faust&&FSCHLAG.test(D.id))&&q.rolle==='v'&&q.e.ab==null&&zeit(q.e)>-115&&zeit(q.e)<420};
function eigen(z,D){if(MEIN[D.id]||D.id==='waffen-weichen')return true;if(F56&&q0(z,D))return true;const q=z.fs30k!==undefined?z.fs30k:(z.fs30k=ereignis(z,D));if(!q)return false;return q.rolle==='a'||/-schlag$/.test(D.id)||D.id==='waffen-prall'}
// Ein stehengebliebener Stoß am Boden (a.finisher, siehe kern.js) sperrt Klinge an Klinge nicht
const offen=a=>{for(const e of[DA.get(a),AN.get(a)])if(e&&gilt(e)&&(e.block?e.ab==null&&(e.wie==='kraft'||zeit(e)<420):e.b===a&&zeit(e)<420))return true;return false};
// Führt er gerade die Waffe in die Bahn? Dann gibt die Antwort auf den vorigen Treffer (treffer.js) den Körper frei
const deckt=z=>{const e=DA.get(z.a);if(!e||!e.block||e.b!==z.a||!gilt(e)||e.ab!=null)return false;const ms=zeit(e);return ms>-110&&ms<260&&!imSchlag(z,e)&&(fuehrt(z)||e.faust)};
N.parade={an56:F56,fehlt,FAUST,listeF,hand2,trotzdem,kurz,offen,deckt,FORM,NACH,WEG,LOESEN,vor,mitten,ziel,teil,eigen,kreuz,kreuzung,punkt,wende,listeV,listeA,listeW,beginn,vorbei,zeit,von:a=>DA.get(a)||null,schlaeger:a=>AN.get(a)||null,vergiss:a=>{DA.delete(a);AN.delete(a)},form:null,wie:null,weg:null,immer:false};
})();
