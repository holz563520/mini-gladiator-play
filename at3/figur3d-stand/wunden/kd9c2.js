// WAS DIE DATEI TUT: KD9c2 (KAMPF3D_FAHRPLAN.md, „Echte Wunden“ W1 bis W10): Fuß, Unterschenkel oder ganzes Bein sind ab. Das Glied fehlt wirklich, am Rest sitzt ein eigener Beinstumpf: ausgefranste Haut, dicker Fettrand, Muskelbündel, die vorquellen, Schlagader, Nerv oder Achillessehne, Knochen mit Splitter. Rock, Beinschiene und Schuh sind mit durchgeschnitten.
// Ob und wo etwas abgeht, entscheidet allein die Rechnung (schaden.js → innen.js I.trenne, Wunde „sever“). Trennen, Schnittebene und Anschluss macht kd9c1.js, das Stück im Sand kd9c4.js. Hier stehen nur die Maße (KD9STUMPF.TEILE t, sh, f), der Beinstumpf und das Anmelden der Stücke. Kein Schaden, kein Zufall, keine Uhr.
// Läuft von selbst mit W.schritt(dt,L,I). Ohne Innenleben: W.abtrennen(I) vor W.neu(Spur,L).
// Trifft der Hieb den Fuß oder das Knie, meldet die Rechnung den Ort am Nachbarteil: zuGlied rechnet ihn mit der Lage beim Treffer an das Glied um, an dem der Stumpf sitzt.
// Der Sturz: Mit einem Bein steht niemand. Im Augenblick des Hiebs verliert der Fuß dieser Seite den Halt und das Gewicht kippt dorthin, sonst fiele er oft zur falschen Seite. Das gilt für jeden Kampf (KD4DUELL), ob die Wunden gemalt werden oder nicht; ohne abgetrenntes Bein ändert sich nichts.
// ── Für KD9c2-2 ── KD9BEIN.baue(W,s,w) = Beinstumpf wie ART „stumpf“ in kd9c1.js (W.schnitt9 muss gesetzt sein) · KD9BEIN.zuGlied(s,kurz,L)
(function(){'use strict';const{K,TB,BREIT,add,sub,dot,kreuz,len,norm,lerp,mal,cl}=F3,{T,TEIL}=KD3PHYSIK,{hash,Wunden,ROCK,RUMPF}=KD9WUNDEN,P=Wunden.prototype,ST=KD9STUMPF,TE=ST.TEILE,BEIN=/^[lr](t|sh|f)$/;
// ══════ Zahlen ══════ Vorschläge, in Figurenpunkten. Felder wie in kd9c1.js, bei den Knochen zeigt x nach außen. Dazu: ader, nerv [x,z,Halbmesser] · buendel = Muskelköpfe rundum · quillt = so weit wölben sie sich vor
Object.assign(TE,{
 t:{teil:'schenkel',hoehe:[6,12.4],dazu:['wade','fuss'],knochen:[[.1,.45,1.4,3]],ader:[-1.6,.5,.42],nerv:[-.1,-1.5,.4],buendel:6,quillt:.95},
 sh:{teil:'wade',hoehe:[3.4,11],dazu:['fuss'],knochen:[[-.45,.7,1.25,2.9],[1.35,-.5,.8,1.9]],ader:[-.45,-.95,.36],buendel:4,quillt:.7},
 f:{teil:'wade',hoehe:[12.4,13],dazu:['fuss'],knochen:[[-.35,.25,1.12,2.2],[1.15,-.25,.74,1.5]],ader:[-1.15,-.75,.3],nerv:[0,-1.45,.5],buendel:5,quillt:.3}});
const M={zeilen:30,splitter:[2.1,.42]/* Länge, Dicke am Grund */,blutet:[1.4,6]/* so weit ist die Haut gleich voll Blut */,rock:-.4/* so weit unter dem Hautrand reißt der Stoff, darüber: Man sieht den Stumpf */,rockRot:4.5,zaeh:[40,10]/* so schnell bremsen Sprunggelenk und Knie am Stück, je Sekunde */,zappelt:6/* am Boden höchstens so schnell, Bogenmaß je Sekunde */,sturz:{kippt:65/* Punkte je Sekunde zur fehlenden Seite */,in:8/* über so viele Schritte verteilt, kein Ruck */,ohneHalt:90/* so viele Schritte trägt der Fuß dort nichts */}};
// ══════ Der Treffer am Nachbarteil ══════
const zuGlied=(s,kurz,L)=>{const n=TE[kurz.slice(1)].teil+(kurz[0]==='l'?'L':'R'),a=TEIL[s.t];if(a===n||!L)return s;const A=L.R[a],N=L.R[n],d=v=>N.map(x=>dot(x,mal(A,v)));return{...s,t:T[n],p:N.map(x=>dot(x,sub(add(mal(A,s.p),L.O[a]),L.O[n]))),ri:d(s.ri),kante:s.kante&&d(s.kante)}};
const neu0=P.neu;P.neu=function(s,L){const k=this.ab9?.get(s);if(!k||!BEIN.test(k))return neu0.call(this,s,L);const s2=zuGlied(s,k,L);if(s2!==s)this.ab9.set(s2,k);return neu0.call(this,s2,L)};
// Am Ende jedes Glieds laufen die Flächen in einer Spitze zusammen, deren Punkte punkte() nicht kennt: Ohne das schwebten dort Hautkrümel
const trenne0=P.trenne9;P.trenne9=function(S){trenne0.call(this,S);if(!BEIN.test(S.kurz))return;const H=this.haut,V=H.V,tb=this.n.tb,von=(D,ganz)=>{for(let i=0;i<D.length;i+=3){const a=[D[i],D[i+1],D[i+2]].map(k=>k*BREIT);if(!ganz&&a.some(o=>V[o+1]<S.kante([V[o],0,V[o+2]])+.3))continue;const U=a.map(o=>V[o+6]),W=a.map(o=>V[o+7]);for(let y=Math.floor(Math.min(...W));y<Math.ceil(Math.max(...W)+.01);y++)for(let x=Math.floor(Math.min(...U));x<Math.ceil(Math.max(...U)+.01);x++){const q=y*TB+x;if(tb[q*4+3]&&x<TB&&y<TB){tb[q*4+3]=0;this.merk(q)}}}};for(const n of S.q.dazu)von(H.D[T[n+S.seite]]||[],true);von(H.D[S.t]||[],false)};
// ══════ Der Beinstumpf ══════
const winkel=p=>Math.atan2(p[0],p[2]),kreis=w=>Math.abs(((w+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI);
function baue(W,s,w){const S=W.schnitt9,{t,N,C,q}=S,F=W.S,n=W.n,NS=M.zeilen,kn=K[q.teil+S.seite],v=S.seite==='L'?1:-1,nr=(s.nr|0)+t,haut=(r,y)=>W.strahl(t,[0,y,0],r),RD=[];let h0=null;
 // Haut rundum: wie weit ist sie von der Mitte weg, auf welcher Höhe endet sie?
 for(let j=0;j<NS;j++){const a=j/NS*2*Math.PI,r=[Math.sin(a),0,Math.cos(a)];let y=C[1],h=haut(r,y);if(!h)return false;for(let i=0;i<2;i++){y=S.kante([r[0]*h.t,0,r[2]*h.t]);h=haut(r,y)||h}RD.push({a,r,y,h,o:haut(r,y-1.15)||h,m:haut(r,y-.4)||h});if(!h0&&h.kn===kn)h0=h}
 if(!h0)return false;w.h={...h0,w:0};w.O=C.slice();w.stumpf=S.kurz;
 const B=W.m.B['bein'+S.seite],panzer=B.P?B.p:0,fett=.3+.6*cl((W.m.g?.fat??14)/40,0,1);
 // Muskelköpfe: ungleich breit, jeder wölbt sich vor, dazwischen tiefe Fugen
 const NB=q.buendel||5,GR=[...Array(NB)].map((_,i)=>(i+.55*(hash(i,nr)-.5))/NB*2*Math.PI).sort((a,b)=>a-b),kopf=a=>{a=((a*v%(2*Math.PI))+2*Math.PI)%(2*Math.PI);let i=NB-1;for(let k=0;k<NB;k++)if(GR[k]<=a)i=k;const von=GR[i],bis=GR[(i+1)%NB]+(i===NB-1?2*Math.PI:0),x=((a<von?a+2*Math.PI:a)-von)/(bis-von);return{i,x,buckel:Math.sqrt(Math.max(0,1-(2*x-1)**2))}};
 // [Abstand vom Rand in Punkten oder, negativ, Anteil am Halbmesser · über der Schnittebene · Anteil am Wölben · Richtung: Ebene, außen]
 const R0=[null,null,[0,0,0,.7,.8],[.3+panzer,-.1,0,1,.2],[.3+panzer+fett,-.25,0,1,.45],[-.76,.05,.75,.6,.8],[-.56,.15,1,1,.25],[-.34,.1,.85,1,-.2],[-.02,0,.5,1,0]],flach=p=>C[1]-(p[0]*N[0]+p[2]*N[2])/N[1];
 const Zn=R0.map((R,i)=>{const L=RD.map(({a,r,h,o,m,y})=>{if(i<2){const u=i?m:o;return{p:add(u.p,u.n,i?.26:.05),n:i?norm(add(u.n,N,.25)):u.n,f:u.f}}const g=R[0]>=0?Math.max(.72,1-R[0]/h.t):-R[0],b=[r[0]*h.t*g,0,r[2]*h.t*g],zack=(y-flach([r[0]*h.t,0,r[2]*h.t]))*Math.pow(g,9),k=kopf(a);return{p:add([b[0],flach(b)+zack,b[2]],N,R[1]+(q.quillt??.6)*R[2]*(.25+.75*k.buckel)*(.75+.5*hash(k.i,nr+3))),n:norm(add(N.map(x=>x*R[3]),r,R[4])),f:h.f.map(x=>x*g)}});return[...L,L[0]]});
 const nah=(p,o)=>o?Math.hypot(p[0]-o[0]*v,p[2]-o[1]):9;
 W.mulde(w,Zn,(z,a,p)=>{const c=RD[Math.round(a*NS)%NS];if(z<.9)return[F.blut,1];const roh=S.zunge(a*2*Math.PI+2)>.72;if(z<2.15)return roh?panzer?[c.h.stoff[0],2]:[F.rand,1]:[F.blut,z<1.4?1:0];if(z<3.1)return roh?[F.rand,0]:[F.blut,1];if(z<4.3)return[F.fett,hash(Math.round(a*19),3)<.22?1:0];
  let d=nah(p,q.ader);if(q.ader&&d<q.ader[2]*.8)return[F.tief,3];if(q.ader&&d<q.ader[2]*1.75)return[F.blut,0];d=nah(p,q.nerv);if(q.nerv&&d<q.nerv[2]*1.5)return[F.sehne||F.fett,d<q.nerv[2]?0:2];
  if(z>7.4)return[F.tief,0];const k=kopf(a*2*Math.PI),e=Math.min(k.x,1-k.x);if(e<.075)return[F.tief,z<5?0:1];return[F.fleisch,e<.16?2:k.buckel>.93&&z<6.6?0:hash(Math.round(p[0]*2),Math.round(p[2]*2)+7)<.25?2:1]},{fein:[0,2,1.4,1.2,1.6,2,1.8,1.6,1.4]});
 for(const e of w.innen)if(e.z>=3.1)e.tiefe=cl((e.z-2.6)/5.4,.1,1);
 // Knochen: auf der Seite, wo die Klinge eintrat, glatt, gegenüber ist er weggebrochen und ein Splitter steht
 const platz=n.platz;n.platz=(b1,h1)=>{const o=platz.call(n,b1,h1);for(let y=0;y<h1;y++)W.merk((o[1]+y)*TB);return o};const aus=[Math.sin(S.aus),0,Math.cos(S.aus)];try{q.knochen.forEach(([x,z,r,vor],i)=>{const m=[x*v,0,z],ym=flach(m),sch=(a,k)=>add(a,[0,1,0],-dot(a,N)/N[1]+k*dot(a,aus)),ring=(y,f,u,k)=>({c:[m[0],y,m[2]],X:k==null?[1,0,0]:sch([1,0,0],k),Z:k==null?[0,0,1]:sch([0,0,1],k),r:[r*f,r*f,r*f,r*f],u});
   const rinnt=[...Array(r>1.3?3:1)].map((_,j)=>r>1.3?hash(j,nr+i)*360:150+60*hash(j,nr+i)/* am dünnen Knochen läuft es hinten herunter, vorn bleibt er hell */);n.schlauch({kn,gruppe:w.h.gruppe,licht:0,fein:2},[ring(ym-1.6,1.06,0),ring(ym-.1,1.04,.5,0),ring(ym+vor*.55,1,.8,.2),ring(ym+vor,1.02,1,.45),ring(ym+vor+.02,.6,2,.45),ring(ym+vor-.4,.05,3,.3)],k=>k.u>1.75?[F.fleisch,2]:k.u<.6?[F.blut,1]:rinnt.some((g,j)=>Math.abs(((k.w-g)%360+540)%360-180)<(j?16:r>1.3?26:22)&&k.u<(j?.86:1.6))?[F.blut,1]:[F.knochen,k.u>.97&&k.u<1.4?1:0],14);
   if(i===0&&vor>1.2){const L=M.splitter[0]*r/1.3,g=add([m[0],ym+vor*.7,m[2]],aus,r*.62);W.stab(w,g,add(add(g,[0,1,0],L),aus,.35),M.splitter[1]*r*1.3,k=>[F.knochen,k.u>.8?0:1],{spitz:1,S:7,ringe:4})}})}finally{delete n.platz}
 // Hautrand: hier tritt das Blut aus. Der Hieb schmiert es in Zungen über Haut, Schiene und Schuh
 const bl=S.blutig||M.blutet;for(const e of W.haut.punkte(t).L){if(!n.tb[e.q*4+3])continue;const d=S.kante(e.p)-e.p[1];if(d<1.9)w.rand.push(e);const voll=F['voll'+n.tb[e.q*4]];if(voll){if(d<.8+1.6*hash(Math.round(winkel(e.p)*2.4),nr))W.malt(e.q,voll,n.tb[e.q*4+1])}else if(d<bl[0]+(bl[1]-bl[0])*Math.pow(S.zunge(winkel(e.p)),1.7)&&!W.zu(e)){W.malt(e.q,F.blut,d<1.2?0:1);W.nass.set(e.q,W.zeit)}}
 if(q.teil==='schenkel'&&!W.stueck9)rock(W,S,w);
 (W.stuempfe??=[]).push({s,w,kurz:S.kurz,S});return true}
// ══════ Der Rock ══════ Die Klinge ging durch den Stoff: Unter dem Schnitt fehlt er, der Rand ist zerfetzt und saugt sich voll. Das Tuch geht mit dem Schenkel mit, darum gilt die Stelle am Bein (wie rock in grundlage.js)
function rock(W,S,w){const R=W.m.B.rock,v=S.seite==='L'?1:-1,liste=[];for(const e of W.haut.punkte(ROCK).L){const x=e.p[0]*10.3*v,p=[(x-4.9)*v,e.p[1]+29.4,e.p[2]*6.4];if(x<.4)continue;const h=S.kante([cl(p[0],-4,4),0,cl(p[2],-4,4)])+M.rock,w1=winkel(e.p),riss=1.5*(hash(Math.round(w1*5),S.s.nr|0)-.4)+.5*(hash(Math.round(w1*13),3)-.5),d=h+riss-p[1];if(d<0&&x>1.2){W.n.tb[e.q*4+3]=0;W.merk(e.q);continue}liste.push([Math.max(0,d),e])}
 if(liste.some(([d])=>d<3))w.rock={L:liste.filter(([d])=>d<M.rockRot*1.4),R:0};
 // chip.js lässt den Schenkel über dem Saum weg. Was der Riss freigibt, wird wieder gemalt
 const frei=S.C[1]-29.4-2.2,saum=R.bis-(W.m.nackt?.4:.9)-R.schlitz;if(frei<saum)W.netz.saumHoch=Math.max(W.netz.saumHoch||0,saum-frei)}
// kd9c1.js und die Gegenseite in kd9c4.js holen sich den Stumpf über ART „stumpf“: Am Bein ist es dieser
{const A=KD9ART.find(a=>a.n==='stumpf'),arm=A.baue;A.baue=(W,s,w)=>BEIN.test(W.schnitt9.kurz)?baue(W,s,w):arm(W,s,w)}
// ══════ Die Stücke im Sand ══════ kd9c4.js lädt nach dieser Datei
const melde=()=>{const m=KD9STUECK.melde;m('t',{koerper:[['schenkel',[],8],['wade',[],3.5],['fuss',[],1.1]],gelenk:['knie','knoechel']});m('sh',{koerper:[['wade',[],3.5],['fuss',[],1.1]],gelenk:['knoechel']});m('f',{koerper:[['wade',[],.4],['fuss',[],1.1]],gelenk:['knoechel']});
 // Der leichte Fuß flatterte, wenn der Mann auf seinem eigenen Bein lag. Ein totes Sprunggelenk ist zäh, das Knie etwas weniger
 const SP=KD9STUECK.Stueck.prototype,sch0=SP.schritt;SP.schritt=function(dt){const bein=BEIN.test(this.kurz)&&!this.ruht;sch0.call(this,dt);if(!bein||this.ruht)return;for(let j=1;j<this.K.length;j++){const a=this.K[j-1],b=this.K[j],f=Math.exp(-dt*M.zaeh[b.n0==='fuss'?0:1]);const m=a.w.map((x,c)=>(x*b.im+b.w[c]*a.im)/(a.im+b.im));/* das Schwerere führt */for(const q of[a,b])q.w=q.w.map((x,c)=>m[c]+(x-m[c])*f)}
  /* liegt jemand darauf, darf es wegrutschen, aber nicht zappeln */const auf=this.K.some(b=>b.trifft);if(auf)for(const b of this.K){const l=len(b.w),h=M.zappelt;if(l>h)b.w=b.w.map(x=>x*h/l)}}};
if(window.KD9STUECK)melde();else{let q;Object.defineProperty(window,'KD9STUECK',{configurable:true,enumerable:true,get:()=>q,set(x){Object.defineProperty(window,'KD9STUECK',{value:x,writable:true,configurable:true,enumerable:true});q=x;melde()}})}
// P.weg der alten Kampfszene würde sonst auch den Beinstumpf wegschrumpfen
{const weg=ST.weg,BILD={t:['schenkel','wade','fuss'],sh:['wade','fuss'],f:['fuss']};ST.weg=(W,L)=>{const da=new Set();for(const{kurz}of W.stuempfe||[])for(const n of BILD[kurz.slice(1)]||[])da.add(n+(kurz[0]==='l'?'L':'R'));return weg(W,L).filter(([n])=>!da.has(n))}}
// ══════ Der Sturz ══════
const stuerze=(D,Z)=>{for(const q of D.leute){const K=q.M.K;for(const s of[0,1]){const v=s?'l':'r',k=q.nr*2+s;if(Z[k]==null){if(!q.I.ab.length||!['t','sh','f'].some(n=>q.I.ab.includes(v+n)))continue;Z[k]=0;if(!q.I.tot&&!q.M.ohne&&/steht|geht|faengt/.test(q.M.modus))q.M.falle()}
  const n=Z[k]++;if(n>=M.sturz.ohneHalt)continue;K.anker[s]=null;if(n<M.sturz.in&&q.M.modus==='faellt'){const l=KD3PHYSIK.qd(KD3PHYSIK.lies.q(K,0),[s?1:-1,0,0]),w=Math.hypot(l[0],l[2])||1;for(const[t,f]of[[0,.55],[1,1],[2,1.15]])for(const c of[0,2])K.V[3*t+c]+=l[c]/w*f*M.sturz.kippt/M.sturz.in}}}};
const D0=window.KD4DUELL;window.KD4DUELL=Object.assign(function(...a){const D=D0.apply(this,a),s0=D.schritt,Z={};D.schritt=function(...b){const r=s0.apply(D,b);stuerze(D,Z);return r};return D},D0);
window.KD9BEIN={duell0:D0/* ohne den Sturz, für den Vergleich im Test */,baue,zuGlied,WERTE:M};
})();
