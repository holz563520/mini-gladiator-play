// WAS DIE DATEI TUT: KD9c3 (KAMPF3D_FAHRPLAN.md, „Echte Wunden“ W1 bis W10): Der Kopf ist ab. Am Mann bleibt ein echter Halsstumpf: ausgefranste Haut, Fett, Muskelstränge, hinten der Wirbel, vorn die Luftröhre, an beiden Seiten die Halsadern. Der Kopf fällt als echtes Stück (KD9c4) mit Gesicht, Haar, Bart und Helm in den Sand, unten sitzt die passende Gegenfläche.
// Ob der Kopf abgeht, entscheidet allein die Rechnung (schaden.js → innen.js I.trenne('hals'), „Enthauptung“). Schnittebene = Bahn der Klinge aus der Spur. Der Körper sackt erst danach zusammen, das macht muskeln.js. Kein Schaden, kein Zufall, keine Uhr.
// Läuft von selbst: W.schritt(dt,L,I) erkennt I.ab „head“. Ohne Innenleben: W.koepfen(I) vor W.neu(Spur), oder W.kopf9=Spur.
// ── Für KD9c3-2 (Kopf hängt noch) ── KD9HALS.schnitt(W,s) = {yc Höhe am Rumpf, N Ebene (x, nach oben, z), kante(x,z) Höhe des Hautrands über yc} · KD9HALS.bau(W,w,S,o) baut eine Schnittfläche, KD9HALS.MANN(S) und KOPFSEITE(S) sind die beiden Seiten
// ── Mit KD9d2 (Spritzen) ── w.strahlOrt = dort steigt der Strahl aus der Halsader · w.adern = beide offenen Adern
// Achsen hier: x = zu seiner Linken, u = aus dem Stumpf heraus, z = nach vorn. Die Halshaut liegt im Netz um die Hochachse gedreht (x umgekehrt), das rechnet MANN um
(function(){'use strict';const{K,BREIT,TB,CY,GR,KN,add,sub,dot,kreuz,len,norm,mal,malM,lage,cl,RAD}=F3,{T,TEIL}=KD3PHYSIK,{hash,Wunden,RUMPF,KOPF}=KD9WUNDEN,P=Wunden.prototype,Z=KD9WERTE;
// ══════ Zahlen ══════ Vorschläge, in Figurenpunkten
const M={hoehe:[-60.2,-58.4]/* so weit oben oder unten darf der Schnitt am Hals sitzen: tiefer läge er in den Schultern, dann sähe man keinen Stumpf */,schraeg:.84/* Kosinus: schräger als rund 33 Grad läge er in der Schulter */,zack:.6,zipfel:1.3,spalten:30,blutig:[1.6,10]/* so weit läuft das Blut des Hiebs sofort über Hals und Schultern */,
 wirbel:{z:-1.35,r:1.45,vor:[2,.6]/* steht heraus: am Mann, am Kopf */},roehre:{z:1.45,r:1.12,vor:[.75,.5]},ader:{x:2.05,z:.25,r:.62},
 kopf:{unten:10.2,achse:-.8,lang:1.5/* so weit steht der Halsrest unter dem Kinn heraus */},blick:[2.2,26,[0,-.62,.78]]/* Der Hinterkopf ist schwerer: So weit liegt der Schwerpunkt hinten, so stark dreht es das Gesicht im Rollen nach oben und zum Betrachter */,vor:52/* so schnell fliegt er mindestens zum Betrachter, sonst liegt er hinter den Männern */,schreck:.55/* so lange sieht der Kopf noch erschrocken aus, Sekunden */};
const rund=(w,n,nr)=>{const u=((w/(2*Math.PI)%1)+1)%1*n,i=Math.floor(u),v=u-i,k=v*v*(3-2*v);return hash(i%n,nr)*(1-k)+hash((i+1)%n,nr)*k};
// ══════ Wo geht der Schnitt durch? ══════
function schnitt(W,s){const o=W.ort(s),nr=(s.nr|0)+T.kopf*13;let N=[o.B[0],-o.B[1],o.B[2]];if(N[1]<0)N=N.map(v=>-v);if(N[1]<M.schraeg){const l=Math.hypot(N[0],N[2])||1,k=Math.sqrt(1-M.schraeg*M.schraeg)/l;N=[N[0]*k,M.schraeg,N[2]*k]}
 const O=o.ra===RUMPF?o.O:[0,CY-7.6,-.6],yc=cl(O[1]-(N[0]*O[0]+N[2]*(O[2]+.6))/N[1],...M.hoehe),aus=Math.atan2(o.r[0],o.r[2]);
 // Zacken in zwei Größen, dazu der Hautzipfel, wo die Klinge zuletzt austrat
 const zack=w=>{const d=Math.abs(((w-aus)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);return M.zack*(rund(w,6,nr+1)-.5+.6*(rund(w,13,nr+2)-.5))+M.zipfel*Math.pow(Math.max(0,1-d/.6),1.4)},eben=(x,z)=>-(x*N[0]+z*N[2])/N[1];
 return{s,yc,N,zack,eben,nr,kante:(x,z)=>eben(x,z)+zack(Math.atan2(x,z)),zunge:w=>rund(w,9,nr+5)}}
// Die beiden Seiten: ort (x,u,z) → Netz, ri = Richtung dorthin, haut → [x,u,z] eines Hautpunkts
const MANN=S=>({h:{kn:K.hals,k2:K.hals,w:0,gruppe:GR.rumpf},ort:p=>[-p[0],CY-3-S.yc+p[1],p[2]],ri:n=>[-n[0],n[1],n[2]],heim:p=>[p[0],CY-3-p[1],p[2]-.6],seite:0,lang:1.15,eben:S.eben,zack:S.zack,N:S.N});
const KOPFSEITE=S=>{const Q=M.kopf;return{h:{kn:K.kopf,k2:K.kopf,w:0,gruppe:GR.kopf},ort:p=>[p[0],Q.unten+Q.lang+p[1],p[2]+Q.achse],ri:n=>n,heim:p=>p,seite:1,lang:3.4,eben:(x,z)=>-S.eben(x,z),zack:w=>-S.zack(w)*.7,N:[-S.N[0],S.N[1],-S.N[2]]}};
// ══════ Die Schnittfläche ══════
function bau(W,w,S,o){const F=W.S,n=W.n,NS=M.spalten,fr=!!W.m.frau,R=a=>{const c=Math.cos(a);return fr?c>0?2.8:2.95:c>0?3.3:3.5},fett=.28+.4*cl((W.m.g?.fat??14)/40,0,1),haut=n.namen.haut;w.h=o.h;
 const REIHE=[[1.015,-o.lang],[1.03,-.4],[1.045,0],[.92,-.12],[.92-fett/3.4,-.34],[.62,.16],[.4,.3],[.18,.1],[0,0]],RI=[[0,1],[.2,1],[.8,.7],[1,.2],[1,.45],[1,.35],[1,.1],[1,-.2],[1,0]];
 const Zn=REIHE.map(([g,u],i)=>{const L=[];for(let j=0;j<=NS;j++){const a=(j%NS)/NS*2*Math.PI,r=[Math.sin(a),0,Math.cos(a)],q=R(a)*g,x=r[0]*q,z=r[2]*q,e=o.eben(x,z)+o.zack(a)*(i<3?1:Math.pow(g,9));L.push({p:o.ort([x,e+u*(i>4&&i<8?1+.8*(hash(Math.round(a*1.6),S.nr)-.5):1),z]),n:o.ri(norm(add([o.N[0]*RI[i][0],o.N[1]*RI[i][0],o.N[2]*RI[i][0]],r,RI[i][1]))),f:[0,0,0]})}return L});
 const A=M.ader,v0=n.V.length;
 W.mulde(w,Zn,(z,a,p0)=>{const w1=a*2*Math.PI,zu=S.zunge(w1+2);if(z<1)return o.seite&&z<.75&&zu>.3?[haut,2]:[F.blut,1];const roh=zu>.76;if(z<2.15)return roh?[F.rand,1]:[F.blut,z<1.4?1:0];if(z<3.1)return roh?[F.rand,0]:[F.blut,1];if(z<4.2)return[F.fett,hash(Math.round(a*17),3)<.2?1:0];
  const q=o.seite?[p0[0],p0[2]-M.kopf.achse]:[-p0[0],p0[2]],d=Math.hypot(Math.abs(q[0])-A.x,q[1]-A.z);if(d<A.r*.5)return[F.tief,3];if(d<A.r*1.25)return[F.blut,0];
  // Muskelstränge: rundum Bündel, dazwischen dunkle Fugen. Um Wirbel und Luftröhre herum ist es tief
  if(Math.hypot(q[0],q[1]-M.wirbel.z)<M.wirbel.r+.3||Math.hypot(q[0],q[1]-M.roehre.z)<M.roehre.r+.25)return[F.tief,0];const u=(a*8+.15*z)%1;return u<.14?[F.tief,0]:[F.fleisch,hash(Math.round(q[0]*1.8),Math.round(q[1]*1.8)+7)<.22?1:u>.45&&u<.64?3:0]},{fein:[0,2,1.4,1.2,1.4,1.8,1.6,1.4,1.2]});
 for(const e of w.innen){if(e.z>=3.1)e.tiefe=cl((e.z-2.6)/5.4,.1,1);e.p=o.heim(e.p)}
 // Wirbel und Luftröhre sind eigene Körper und stehen ein Stück heraus
 const platz=n.platz;n.platz=(b1,h1)=>{const q=platz.call(n,b1,h1);for(let y=0;y<h1;y++)W.merk((q[1]+y)*TB);return q};
 try{const rohr=(z,r,L,farbe,flach=1)=>{const y=o.eben(0,z),sch=u=>({c:o.ort([0,y+u[0],z]),X:o.ri([1,u[3]?o.eben(1,0):0,0]),Z:o.ri([0,u[3]?o.eben(0,1):0,1]),r:[r*u[1],r*u[1],r*u[1]*flach,r*u[1]*flach],u:u[2]});n.schlauch({kn:o.h.kn,gruppe:o.h.gruppe,licht:0,fein:2},L.map(sch),farbe,14)};
  const V=M.wirbel,vo=V.vor[o.seite];rohr(V.z,V.r,[[-1.6,1.05,0],[-.1,1.05,.5],[vo*.55,.93,.8],[vo,1.04,1,1],[vo+.02,.5,2,1],[vo-.3,.05,3,1]],k=>k.u>1.6?[F.fleisch,2]:k.u<.55?[F.blut,2]:k.u<.9&&hash(Math.round(k.w/40),Math.round(k.u*9))<.18?[F.blut,0]:[F.knochen,k.u>1?0:1]);
  const Q=M.roehre,vr=Q.vor[o.seite];rohr(Q.z,Q.r,[[-1.4,1,0],[0,1,.5],[vr,1,1,1],[vr+.02,.66,2,1],[vr-.9,.55,3,1],[vr-1,.05,4,1]],k=>k.u>1.9?[F.tief,3]:k.u>1?[F.knorpel,0]:k.u<.45?[F.blut,2]:[F.knorpel,k.u%.36<.14?2:1],.86)}finally{delete n.platz}
 w.adern=[-1,1].map(v=>o.heim(o.ort([v*A.x,o.eben(v*A.x,A.z)+.2,A.z])));w.O=o.heim(o.ort([0,o.eben(0,0),0]));return[v0,n.V.length]}
// Knorpel: heller und kühler als Fleisch, damit man die Luftröhre im Punktraster vom Wirbel unterscheidet
KD9FARBE.push((m,fuer)=>fuer('knorpel',['#f0c3b0','#dba08c','#bd7c6c','#965a50','#74433d','#59322f']));
// Hautpunkte nass machen: der Hieb schmiert Blut in Zungen über die Haut, Stoff saugt es auf
const nassMachen=(W,w,e,d,zunge,nr)=>{const F=W.S,n=W.n;if(!n.tb[e.q*4+3])return;if(d<1.9)w.rand.push(e);const voll=F['voll'+W.m.netz.tb[e.q*4]];if(voll){if(d<2.2+4*zunge)W.malt(e.q,voll,n.tb[e.q*4+1]);return}if(d<M.blutig[0]+(M.blutig[1]-M.blutig[0])*Math.pow(zunge,1.1)&&!W.zu(e)){W.malt(e.q,F.blut,d<1.2?0:1);W.nass.set(e.q,W.zeit)}};
// ══════ Am Mann ══════
const lokal=(S,e)=>[-e.p[0],S.yc-e.p[1],e.p[2]+.6];
// Was am Rumpf zum Hals gehört, einmal je Mann ausgesucht (KD9c4-4), am besten vor dem Hieb: Halshaut, Kuppe der Schultern, alles bis zu den Schultern hinab, dazu die oberste Zeile der Halshaut im Tonbild
const HALS=new WeakMap(),vorrat=H=>{let h=HALS.get(H);if(h)return h;h={hals:[],kuppe:[],hoch:[],ist:[],zeile:0,von:1e9,bis:0};const V=H.V;for(const e of H.punkte(RUMPF).L){const ist=V[e.a+11]===K.hals;if(ist)h.hals.push(e);else if(e.p[1]<-52&&Math.hypot(e.p[0],e.p[2]+.6)<3)h.kuppe.push(e);if(!(e.p[1]>-46)){h.hoch.push(e);h.ist.push(ist)}}
 let y=-1e9;for(const i of H.D[RUMPF]){const o=i*BREIT;if(V[o+11]!==K.hals)continue;h.von=Math.min(h.von,V[o+6]);h.bis=Math.max(h.bis,V[o+6]);if(V[o+1]>y){y=V[o+1];h.zeile=V[o+7]}}HALS.set(H,h);return h};
function stumpf(W,s,w){const S=W.hals9,HV=vorrat(W.haut);w.v3=bau(W,w,S,MANN(S));w.stumpf='head';/* KD9d2: Der Strahl kommt aus der Halsader auf der Seite, von der die Klinge kam, und steigt aus dem Stumpf */{const v=W.ort(s).r[0]>0?-1:1,A=M.ader,x=v*A.x;w.strahlOrt={ra:RUMPF,p:[x,S.yc-S.eben(x,A.z)-.4,A.z-.6],n:[v*.18+S.N[0]*.4,-1,.1+S.N[2]*.4]}}for(let i=0;i<HV.hoch.length;i++){const e=HV.hoch[i],hals=HV.ist[i],[x,u,z]=hals?lokal(S,e):[e.p[0],S.yc-e.p[1],e.p[2]+.6],r=Math.sqrt(x*x+z*z);if(!hals&&r-1>=M.blutig[1])continue;/* so weit läuft kein Blut */const d=hals?S.kante(x,z)-u:Math.max(0,r-3.4)+Math.max(2.4,S.kante(x*3.4/r,z*3.4/r)-u);if(d<M.blutig[1])nassMachen(W,w,e,d,S.zunge(Math.atan2(x,z)),S.nr)}
 (W.stuempfe??=[]).push({s,w,kurz:'head',S:{...S,kurz:'head',q:{teil:'hals',dazu:[],knochen:[]}}});return true}
const ART={n:'halsstumpf',passt:(s,W)=>W.hals9?.s===s,baue:stumpf};KD9ART.push(ART);
// Kopf und das Halsstück über dem Schnitt verschwinden, mit allem Blut und allen Wunden daran
function trenne(W,S){W.offen=false;const n=W.n,tb=n.tb,h=vorrat(W.haut),fort=new Uint8Array(TB*TB);let zl=-1;/* W.merk braucht jede Zeile nur einmal */const alle=L=>{for(let i=0;i<L.length;i++){const q=L[i].q;if(tb[q*4+3]){tb[q*4+3]=0;const z=q/TB|0;if(z!==zl){zl=z;W.merk(q)}}fort[q]=1}};
 alle(W.haut.punkte(KOPF).L);alle(h.hals.filter(e=>{const x=-e.p[0],z=e.p[2]+.6;return S.yc-e.p[1]>S.kante(x,z)-.12}));alle(h.kuppe);/* steht sonst mitten in der Schnittfläche */
 /* oberste Zeile der Halshaut: Sie gehört zu keinem Hautpunkt und bliebe als Krümel in der Luft stehen */for(let x=Math.floor(h.von);x<Math.ceil(h.bis);x++){const q=Math.floor(h.zeile)*TB+x;if(tb[q*4+3]){tb[q*4+3]=0;W.merk(q)}}
 if(W.weg)W.weg=W.weg.filter(q=>!fort[q]);for(const q of W.nass.keys())if(fort[q])W.nass.delete(q);W.laeufer=W.laeufer.filter(l=>!l.e||!fort[l.e.q]);if(W.faellt)W.faellt=W.faellt.filter(f=>!fort[f.e.q]);W.pfad?.clear();W.fallweg?.clear()}
const leere=(W,drin)=>{for(const w of W.L){if(w.fort)continue;const o=W.ort(w.s);if(!drin(o.ra,w.O||o.O))continue;w.fort=true;w.r9=true;w.raum=o.ra;w.rand=[];w.rand9=[];w.quellen=[];w.innen=[];w.eigen=[];w.rock=null;if(w.v9)for(let i=w.v9[0];i<w.v9[1];i+=BREIT)for(let c=0;c<3;c++)W.n.V[i+c]=W.n.V[w.v9[0]+c]}};
// ══════ Am Kopf ══════
const STRANG=['gesicht','kopfHinten','kopfR','kopfL','kopfBart','kopfBusch'];
// Augen, Nase und Mund sind kleine gemalte Flecken im Tonbild. Das Stück bekommt sie mit, samt ihren Farben
function gesichtMit(X,m){const n=X.n,o=m.netz.tb,da=new Set();for(const mi of['dead','fear'])for(const bl of[0,-40,40,-90,90])for(const f of F3.gesicht(m,mi,bl,null))da.add(f.muster);for(const z of m.B.zier)if(z.kn==='kopf')da.add(z.muster);const NA=Object.entries(m.netz.namen),auf={};
 for(const[x,y,b,h]of da){for(let j=y;j<=y+h;j++)for(let i=x;i<=x+b;i++){const q=(j*TB+i)*4;if(!o[q+3])continue;const t=auf[o[q]]??=(()=>{const na=NA.find(z=>z[1]===o[q])?.[0]||'x'+o[q];if(n.namen[na]==null){n.farben.push(m.netz.farben[o[q]-1]);n.namen[na]=n.farben.length}return n.namen[na]})();n.tb[q]=t;n.tb[q+1]=o[q+1];n.tb[q+2]=o[q+2];n.tb[q+3]=255;X.merk(q/4)}for(let i=x;i<=x+b;i++)n.H[i]=Math.max(n.H[i],y+h+1)}}
// Wie weit jeder Punkt des Kopfs vom Halsrest weg ist, nur die, die das Blut des Hiebs erreicht: [Nummer in der Liste, Abstand, Winkel], einmal je Mann (KD9c4-4)
const RAND=new WeakMap(),halsrest=H=>{let A=RAND.get(H);if(A)return A;A=[];const L=H.punkte(KOPF).L;for(let i=0;i<L.length;i++){const p=L[i].p;if(p[1]<4)continue;const x=p[0],z=p[2]-M.kopf.achse,d=Math.max(0,Math.sqrt(x*x+z*z)-3)+Math.max(0,10-p[1])*1.2;if(d<M.blutig[1])A.push([i,d,Math.atan2(x,z)])}RAND.set(H,A);return A};
const deckel=W=>(X,s,S0,w)=>{const S=S0.S,n=W.haut.punkte(KOPF).L.length;gesichtMit(X,W.m);bau(X,w,S,KOPFSEITE(S));w.stumpf='head';/* Das Blut am Halsrest kommt ein Bild später, damit der Hieb nicht ruckt (KD9c4-3) */X.spaeter9.push(()=>{const L=X.haut.punkte(KOPF).L;for(const[i,d,a]of L.length===n?halsrest(W.haut):halsrest(X.haut)){const e=L[i];if(X.n.tb[e.q*4+3])nassMachen(X,w,e,d,.75*S.zunge(a),S.nr)}});return true};
function*kopfAb(W,S,L){const m=W.m,s=S.s,Rb=L.R[TEIL[s.t]],zuKopf=v=>v&&L.R.kopf.map(a=>dot(a,mal(Rb,v))),sk={...s,t:T.kopf,p:[0,M.kopf.unten,M.kopf.achse],ri:zuKopf(s.ri),kante:zuKopf(s.kante)};KD9STUECK.GLIED.head={ohneSeite:1,ganz:1/* KD9c4-4 */,koerper:[['kopf',STRANG,5]],gelenk:[],deckel:deckel(W)};
 const q=yield*KD9STUECK.loeseTeile(W,'head',{s:sk,S,kurz:'head',C:sk.p},()=>{leere(W,ra=>ra===KOPF);trenne(W,S)});leere(W,(ra,p)=>ra===RUMPF&&p[1]<S.yc+.6&&Math.hypot(p[0],p[2]+.6)<5);if(!q)return;yield;
 q.kopf9={...m,B:{...m.B,schnalle:null,guertelFlecken:null,zier:m.B.zier.filter(z=>z.kn==='kopf')}};q.P.miene='fear';
 // Der Halsrest unter dem Kinn berührt den Sand wie die Haut. Zöpfe, Helmrand und Busch hat kd9c4.js schon über die Ecken des Netzes (KD9c4-3)
 const b=q.K[0],o=KOPFSEITE(S);for(let i=0;i<12;i++){const a=i/6*Math.PI,x=3.1*Math.sin(a),z=3.1*Math.cos(a),p=sub(o.ort([x,o.eben(x,z),z]),b.c);b.pk.push(p);b.weit=Math.max(b.weit,len(p))}
 {const d=[0,0,-M.blick[0]];b.c=add(b.c,d);b.X=add(b.X,mal(b.R,d));b.a=sub(b.a,d);b.e=sub(b.e,d);b.pk=b.pk.map(p=>sub(p,d));b.weit=Math.max(...b.pk.map(len));
  /* Lag der Mann schon, steckt der Kopf sonst halb im Sand und schießt heraus */const tief=Math.max(...b.pk.map(p=>b.X[1]+mal(b.R,p)[1]))-KD3WERTE.welt.boden;if(tief>-.2)b.X=add(b.X,[0,-tief-.2,0]);b.v[2]=Math.max(b.v[2],M.vor)}
 q.stelle();
 const sch=q.schritt;q.schritt=function(dt){if(!this.ruht&&b.trifft&&this.zeit<3)b.w=add(b.w,kreuz(b.R[2],M.blick[2]),M.blick[1]*dt);if(this.zeit+dt>M.schreck)this.P.miene='dead';return sch.call(this,dt)}}
// ══════ Anschluss ══════
P.koepfen=function(I){if(this.kopfWeg||this.kopf9||!I.ab.includes('head'))return;const A=I.spuren;for(let i=A.length-1;i>=0;i--)if(A[i].art==='schnitt'&&(A[i].teil==='neck'||i===0)){this.kopf9=A[i];return}};
const schritt0=P.schritt;P.schritt=function(dt,L,I,fluss){if(I&&this.gelesen<I.spuren.length)this.koepfen(I);return schritt0.call(this,dt,L,I,fluss)};
const neu0=P.neu;P.neu=function(s,L){if(this.kopf9!==s||this.kopfWeg)return neu0.call(this,s,L);bild();this.oeffne();this.kopfWeg=true;const S=schnitt(this,s),viele=Z.viele;KD9STUECK.zug(kopfAb(this,S,L||this.lage9));this.offen=false;this.hals9=S;this.figur.kopflos9=true;if(this.m.B.zier.some(z=>z.kn==='kopf'))this.figur.B={...this.m.B,zier:this.m.B.zier.filter(z=>z.kn!=='kopf')};
 Z.viele=1e9;KD9ART.push(KD9ART.splice(KD9ART.indexOf(ART),1)[0]);let w;try{w=neu0.call(this,s,L)}finally{Z.viele=viele;this.hals9=null}if(this.einfach)this.netz.ohneMulde=false;return w};
// ══════ Bild ══════
const gesicht0=F3.gesicht;F3.gesicht=function(m,...q){return m.kopflos9?[]:gesicht0.call(this,m,...q)};
// Der liegende Kopf zeigt sein Gesicht, der Mann ohne Kopf wirft auch keinen Kopfschatten. Erst beim ersten Kopf eingehängt, dann liegt es sicher über KD9c4
let an=false;function bild(){if(an)return;an=true;const kn0=F3.knochen;F3.knochen=(m,Q,si)=>{const k=kn0(m,Q,si),q=m.stueck9;if(q?.kopf9){const Zk=k.VR.kopf[2],w=Math.atan2(Zk[0],Zk[2])/RAD,a=Math.abs(w),d=a<90?14*Math.sin(a*2*RAD)*Math.hypot(Zk[0],Zk[2]):0;/* wie form.js: halb vorn wendet sich das Gesicht etwas weiter her */k.VR.gesicht=malM(k.VR.kopf,lage(-Math.sign(w)*d,0,0));k.VO.gesicht=k.VO.kopf;k.VR.blick=w;const i=KN.indexOf('gesicht')*16;k.VR.gesicht.forEach((r,j)=>k.D.set(r,i+j*4));k.flecken=F3.flecken(q.kopf9,{miene:q.P.miene},k.VR,k.VO)}
  else if(m.kopflos9){/* leere Dreiecke des Kopfs ganz zusammenziehen, sonst bleiben an ihren Rändern einzelne Krümel in der Luft stehen */const o=k.VO.hals;for(const n of['kopf',...STRANG]){const i=K[n]*16;for(let c=0;c<11;c++)if(c%4<3)k.D[i+c]=0;k.D.set(o,i+12)}k.A={...k.A,kopf:add(k.A.brust,sub(k.A.kopf,k.A.brust),.35)}}return k}}
window.KD9HALS={WERTE:M,schnitt,bau,MANN,KOPFSEITE,vorrat,halsrest,/* einzeln für die Vorarbeit in kd9c4-4.js */kopfAb,stumpf};
})();
