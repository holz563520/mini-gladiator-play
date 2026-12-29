// WAS DIE DATEI TUT: KD9a0 (KAMPF3D_FAHRPLAN.md, „Echte Wunden“ W1 bis W9): Grundlage aller Wunden der 3D-Figur und als Muster der tiefe Schnitt am Oberschenkel. Eine Wunde ist ein echtes Loch im Netz: Die Haut fehlt dort (Tonbild leer), darin steckt eine eigene Mulde mit wulstigem Rand, Haut, Fett, Fleisch und Knochen. Nichts ist aufgemalt.
// Ort, Richtung, Länge und Tiefe kommen aus der Rechnung (I.spuren aus innen.js, von schaden.js getroffen). Hier wird nur gezeigt: kein Schaden, kein Zufall, keine Uhr. Gebaut wird erst beim Treffer und nur an dieser Stelle.
// const W=KD9WUNDEN(m) (m aus F3.baue) · je Schritt W.schritt(dt,W.lage(P),I) mit P = {skelett} oder einer Haltung · malen mit W.figur statt m · W.tropfen.splice(0) = Blut, das gerade abtropft ({p in der Welt}) · W.fern(true) = einfache Fassung ohne Mulde
// ── Anschluss für KD9a1 und alle weiteren ── eigene Datei in wunden/, lädt von selbst (tools/kd9-teile.cjs):
//   KD9ART.push({n:'stich',passt:(s,W)=>s.art==='stich',baue:(W,s,w)=>{…;return true}})   s = Spur {art,t Teil,p,ri,tief,kante,durch,folgt}. Die zuletzt eingetragene passende Art gewinnt; passt keine, gibt es einen einfachen Fleck.
//   W.ort(s) → {ra Raum, O Ort, r Richtung der Waffe, E Schneide, B quer dazu, hl halbe Länge} · W.strahl(ra,von,ri) → wo die echte Haut liegt {t,p,n,aus,…} · W.knochen(t) → Knochen in diesem Glied [{a,b,r,n}]
//   W.loch(ra,p=>true|false) nimmt Haut weg · W.mulde(w,R,farbe) baut eine Fläche aus Zeilen von Punkten · W.stab(w,a,b,r,farbe) Knochen oder Splitter · W.malt(q,Stoff,Ton) ein Punkt · KD9SCHNITT(W,s,w,{…}) derselbe Schnitt mit anderen Maßen
//   w.rand = Hautpunkte um die Öffnung (dort tritt das Blut aus), w.innen = Punkte der Mulde (füllen sich nach unten mit Blut)
(function(){'use strict';const{TB,BREIT,K,CY,Netz,add,sub,dot,kreuz,len,norm,lerp,mal,mix,dunkel,reihe,cl,fest}=F3,{T,TEIL}=KD3PHYSIK;
const hash=(a,b=0)=>{let h=Math.imul(a*374761393+b*668265263|0,1274126177);h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296};
// ══════ Alle Zahlen ══════ Vorschläge, in Figurenpunkten und Sekunden
const Z=window.KD9WERTE={oeffnung:[.6,.58,2.35]/* halbe Weite: fest, dazu je Punkt Tiefe, höchstens */,wulst:.34,klafft:.6/* so viel weiter je Rand bei ganz gebeugtem Knie */,haut:.3,fett:[.3,.022,.95]/* fest, je Prozent Fett, höchstens */,
 tropfen:.05/* Prozent Blut je Tropfen */,zugleich:9,schnell:[9,26]/* Punkte je Sekunde auf trockener und nasser Haut */,weg:[5,.55]/* so weit trägt ein Tropfen auf trockener Haut, so viel zehrt nasse Haut */,trocken:[7,22]/* Sekunden bis dunkel, bis trocken */,viele:12/* höchstens so viele echte Mulden je Mann */};
// ══════ Farben ══════ je Stoff sechs gemalte Töne von Licht bis Schatten
const ROH={fett:['#f2d894','#e0bd78','#c69a5c','#a67a49','#865d3a','#6a472f'],fleisch:['#d8604a','#bb4231','#9a3026','#7a221e','#611a19','#4a1414'],tief:['#7a221e','#5a1a18','#451213','#360e10','#2a0b0c','#22090a'],blut:['#cf3a2c','#ab2a20','#8c2019','#701814','#581210','#450e0d'],blutalt:['#7e2a20','#6b221b','#591b17','#491513','#3a100f','#2e0c0c'],knochen:['#fff6dc','#eaddb8','#cdbd93','#a99a74','#85775a','#675b45']};
const FARB=new WeakMap();window.KD9FARBE=[];function farben(m){let F=FARB.get(m);if(F)return F;const L=m.netz.farben.slice(),neu=R=>L.push(R),N={...m.netz.namen},fuer=(n,R)=>{N['w_'+n]=neu(R)};for(const k in ROH)fuer(k,ROH[k]);fuer('rand',reihe(mix(m.skin,'#b8402f',.42),mix(m.shade,'#7a221e',.5),.12));fuer('blau',reihe(mix(m.skin,'#6b4a66',.55),mix(m.shade,'#4a3350',.6),.05));fuer('tuchblut',reihe(mix(m.cloth,'#5e1512',.72),mix(dunkel(m.cloth,.3),'#3f0d0c',.75),.06));for(const f of window.KD9FARBE)f(m,fuer);/* KD9d1 */FARB.set(m,F={L,N});return F}
// ══════ Die Haut des Manns ══════ einmal je Mann: Dreiecke und Punkte des Tonbilds in der ruhenden Figur. Raum = Nummer des Körperteils, RUMPF, KOPF oder ROCK
const RUMPF=100,KOPF=101,ROCK=102,raumVon={[K.becken]:RUMPF,[K.brust]:RUMPF,[K.hals]:RUMPF,[K.kopf]:KOPF,[K.gesicht]:KOPF,40:ROCK};for(const s of['R','L'])for(const[a,b]of[['oberarm','oberarm'],['unterarm','unterarm'],['hand','unterarm'],['schenkel','schenkel'],['wade','wade'],['fuss','fuss']])raumVon[K[a+s]]=T[b+s];
const HAUT=new WeakMap(),ZE=1.5,zelle=(x,y,z)=>(Math.floor(x/ZE)+64)*16384+(Math.floor(y/ZE)+64)*128+Math.floor(z/ZE)+64;
function hautVon(m){let H=HAUT.get(m);if(H)return H;const{V,I,tb}=m.netz,P=new Float32Array(V.length/BREIT*3),D={},X={},R=m.B.rock;
 for(let i=0,o=0;o<V.length;i++,o+=BREIT){const a=V[o+11];let x=V[o],y=V[o+1],z=V[o+2];if(a===K.hals){y=CY-3-y;z-=.6}else if(a===K.handR||a===K.handL)y+=14;else if(a===40){/* KD8a0-2: V[o+12] = Spalte des Tuchs, x = Deckel. Hier zählt der Rock in Ruhe, in Anteilen seiner Weite */const u=R.UM[V[o+12]],k=x>.5?.05:1;x=u[0]*k;z=u[1]*k;y=R.oben+(R.bis-R.oben)*y/(R.ST-1)}P[i*3]=x;P[i*3+1]=y;P[i*3+2]=z}
 for(let i=m.helm?m.netz.spannen?.[0]||0:0/* KD9d1: Haar, das unter dem Helm nicht gemalt wird */;i<I.length;i+=3){const r=raumVon[V[I[i]*BREIT+11]];if(r!=null)(D[r]??=[]).push(I[i],I[i+1],I[i+2])}
 // Punkte des Tonbilds eines Raums, erst wenn sie gebraucht werden. KD9c4-4: sammle(r,n) rechnet nur die nächsten n Dreiecke und sagt, ob es fertig ist. So lassen sie sich vor dem Hieb in kleinen Stücken holen, das Ergebnis ist dasselbe
 const HALB={},sammle=(r,n)=>{if(X[r])return true;const h=HALB[r]??={L:[],G:new Map(),da:new Uint8Array(TB*TB),i:0},{L,G,da}=h,A=D[r]||[],bis=Math.min(A.length,h.i+n*3);for(let i=h.i;i<bis;i+=3){const[a,b,c]=[A[i],A[i+1],A[i+2]],U=k=>[V[k*BREIT+6],V[k*BREIT+7]],[u0,v0]=U(a),[u1,v1]=U(b),[u2,v2]=U(c),d=(v1-v2)*(u0-u2)+(u2-u1)*(v0-v2);if(Math.abs(d)<1e-6)continue;
   for(let y=Math.max(0,Math.floor(Math.min(v0,v1,v2)));y<=Math.min(TB-1,Math.ceil(Math.max(v0,v1,v2)));y++)for(let x=Math.max(0,Math.floor(Math.min(u0,u1,u2)));x<=Math.min(TB-1,Math.ceil(Math.max(u0,u1,u2)));x++){const q=y*TB+x;if(da[q]||!tb[q*4+3])continue;const s=((v1-v2)*(x+.5-u2)+(u2-u1)*(y+.5-v2))/d,t=((v2-v0)*(x+.5-u2)+(u0-u2)*(y+.5-v2))/d,w=1-s-t;if(s<-.02||t<-.02||w<-.02)continue;da[q]=1;const p=[0,1,2].map(k=>P[a*3+k]*s+P[b*3+k]*t+P[c*3+k]*w),e={q,p,r,a:a*BREIT/* KD9d1: Ecke im Netz, dort stehen Richtung, Teil und Knochen */};L.push(e);const z=zelle(...p);G.has(z)?G.get(z).push(e):G.set(z,[e])}}
  h.i=bis;if(bis<A.length)return false;delete HALB[r];X[r]={L,G};return true},punkte=r=>{if(!X[r])sammle(r,1e9);return X[r]};
 // Alle Schnitte einer Geraden mit der Haut, vorn zuerst
 const strahl=(r,o,ri)=>{const A=D[r]||[],L=[];for(let i=0;i<A.length;i+=3){const a=A[i]*3,b=A[i+1]*3,c=A[i+2]*3,e1x=P[b]-P[a],e1y=P[b+1]-P[a+1],e1z=P[b+2]-P[a+2],e2x=P[c]-P[a],e2y=P[c+1]-P[a+1],e2z=P[c+2]-P[a+2],hx=ri[1]*e2z-ri[2]*e2y,hy=ri[2]*e2x-ri[0]*e2z,hz=ri[0]*e2y-ri[1]*e2x,d=e1x*hx+e1y*hy+e1z*hz;if(Math.abs(d)<1e-9)continue;const sx=o[0]-P[a],sy=o[1]-P[a+1],sz=o[2]-P[a+2],u=(sx*hx+sy*hy+sz*hz)/d;if(u<-1e-6||u>1+1e-6)continue;const qx=sy*e1z-sz*e1y,qy=sz*e1x-sx*e1z,qz=sx*e1y-sy*e1x,v=(ri[0]*qx+ri[1]*qy+ri[2]*qz)/d;if(v<-1e-6||u+v>1+1e-6)continue;const t=(e2x*qx+e2y*qy+e2z*qz)/d;if(t>=0)L.push([t,i,u,v])}
  if(!L.length)return null;L.sort((x,y)=>x[0]-y[0]);const satt=([,i,u,v])=>{/* KD9d1: Lücken im Tonbild (Haarschale vor der Stirn) sind keine Haut */const o=k=>V[A[i]*BREIT+k]*(1-u-v)+V[A[i+1]*BREIT+k]*u+V[A[i+2]*BREIT+k]*v;return tb[(Math.min(TB-1,Math.floor(o(7)))*TB+Math.min(TB-1,Math.floor(o(6))))*4+3]>0};const[t,i,u,v]=L.find(satt)||L[0],N=[A[i],A[i+1],A[i+2]].map(k=>k*BREIT),g=[1-u-v,u,v],misch=k=>N.reduce((s,o1,j)=>s+V[o1+k]*g[j],0),tx=(Math.min(TB-1,Math.floor(misch(7)))*TB+Math.min(TB-1,Math.floor(misch(6))))*4;
  return{t,aus:L.at(-1)[0],p:add(o,ri,t),n:norm([misch(3),misch(4),misch(5)]),f:[misch(8),misch(9),misch(10)],kn:V[N[0]+11],k2:V[N[0]+12],w:misch(13),gruppe:V[N[0]+15]%128,stoff:[tb[tx],tb[tx+1]]}};
 HAUT.set(m,H={punkte,sammle,strahl,V,P,D});return H}
// ══════ Lage ══════ wo jedes Teil gerade ist: aus der Physik ({skelett}) oder aus einer Haltung
const zuBeginn=(R,O,b,c)=>({R,O:{...O,becken:add(b,mal(R.becken,[0,30,0])),brust:add(c,mal(R.brust,[0,-CY,0]))}});
function lage(m,P){if(P.skelett){const s=P.skelett;return zuBeginn(s.R,s.O,s.O.becken,s.O.brust)}const k=F3.knochen(m,P,{dreh:0,hoch:0}),g=m.gross||1,R={},O={};for(const n in k.VR)if(k.VR[n].map){R[n]=/kopf|gesicht/.test(n)?k.VR[n]:k.VR[n].map(a=>a.map(v=>v/g));O[n]=k.VO[n].map(v=>v/g)}return{R,O}}
const knochenName=(r,p)=>r===RUMPF?(p[1]<-31?'brust':'becken'):r===KOPF?'kopf':r===ROCK?'becken':TEIL[r],welt=(L,r,p)=>{const n=knochenName(r,p);return add(mal(L.R[n],p),L.O[n])},heim=(L,r,w,n=knochenName(r,[0,0,0]))=>{const d=sub(w,L.O[n]);return L.R[n].map(a=>dot(a,d))},unten=(L,r,p)=>L.R[knochenName(r,p)].map(a=>a[1]);
// Von welchem Teil läuft Blut auf welches (ab hier am Knochen entlang)
const WEITER={};for(const s of['R','L']){WEITER[T['schenkel'+s]]=[T['wade'+s],12.6];WEITER[T['wade'+s]]=[T['fuss'+s],12.8];WEITER[T['oberarm'+s]]=[T['unterarm'+s],11.6]}
const ART=window.KD9ART=[];

// ══════ Alle Wunden eines Manns ══════
class Wunden{constructor(m){this.m=m;this.figur=m;this.L=[];this.tropfen=[];this.zeit=0;this.laeufer=[];this.nass=new Map();this.nr=0;this.gelesen=0}
 lage(P){return lage(this.m,P)}
 // Beim ersten Treffer: eigenes Tonbild, gleiches Netz
 oeffne(){if(this.n)return;const m=this.m,F=farben(m),n=this.n=new Netz();n.tb=m.netz.tb.slice();n.H=m.B.n.H.slice();n.farben=F.L;n.namen=F.N;n.teil=m.netz.teile;this.S=Object.fromEntries(Object.entries(F.N).filter(q=>q[0].startsWith('w_')).map(([k,v])=>[k.slice(2),v]));this.haut=hautVon(m);this.netz={...m.netz,tb:n.tb,farben:n.farben,namen:n.namen,wstand:0/* zählt jede Änderung, stand gehört KD8h1 */,zeilen:new Uint32Array(TB),wund:null};this.figur={...m,vorlage:m,netz:this.netz}}
 merk(q){const N=this.netz;if(!this.offen){N.wstand++;this.offen=true}N.zeilen[q/TB|0]=N.wstand}
 malt(q,stoff,ton=0){const t=this.n.tb,i=q*4;if(t[i]===stoff&&t[i+1]===ton&&t[i+2]===0)return;t[i]=stoff;t[i+1]=ton;t[i+2]=0;this.merk(q)}
 strahl(ra,o,ri){return this.haut.strahl(ra,o,ri)}
 // Spur aus innen.js in der ruhenden Figur
 ort(s){const t=s.t,b=t===T.kopf?[KOPF,s.p]:t===T.brust?[RUMPF,add(s.p,[0,CY,0])]:t===T.becken?[RUMPF,add(s.p,[0,-30,0])]:[t,s.p],r=norm(s.ri),k=s.kante&&len(s.kante)>.1?s.kante:kreuz(r,Math.abs(r[1])>.8?[1,0,0]:[0,1,0]),E=norm(add(k,r,-dot(k,r)));return{ra:b[0],O:b[1],r,E,B:kreuz(r,E),hl:s.kante?len(s.kante):0}}
 knochen(t){const n=TEIL[t],g=n.replace(/[RL]$/,''),PL=KD4INNENWERTE.PLAN.knochenS;return n===g?[]:Object.entries(PL).filter(([,q])=>q[0]===g&&q[1]).map(([k,q])=>({n:k,a:q[1],b:q[2],r:q[3]}))}
 // Haut weg. Nimmt, was wahr ist, aus dem Tonbild
 loch(ra,drin){let n=0;for(const e of this.haut.punkte(ra).L)if(drin(e.p,e)){this.n.tb[e.q*4+3]=0;this.merk(e.q);n++;(this.weg??=[]).push(e.q)}return n}
 // Fläche aus Zeilen R[i][j] = {p,n?,f?} am Teil von h (Treffer aus strahl). farbe(zeile,spalte 0..1,Ort) → [Stoff,Ton]. w.innen merkt sich, wo jeder Punkt liegt
 mulde(w,R,farbe,o={}){const n=this.n,h=w.h,S=R[0].length,tv=[0],j0=S>>1;for(let i=1;i<R.length;i++)tv.push(tv[i-1]+Math.max(o.fein?.[i]??1,2*len(sub(R[i][j0].p,R[i-1][j0].p))));let br=0;for(let j=1;j<S;j++)br+=len(sub(R[R.length>>1][j].p,R[R.length>>1][j-1].p));const tw=Math.max(6,Math.ceil(br*2)),alt=n.V.length,ab=[];
  const platz=n.platz;let wo;n.platz=(b,h1)=>wo=platz.call(n,b,h1);const wert=(z,a)=>{const i=Math.min(R.length-2,z|0),f=z-i,x=a*(S-1),j=Math.min(S-2,x|0),g=x-j;return lerp(lerp(R[i][j].p,R[i][j+1].p,g),lerp(R[i+1][j].p,R[i+1][j+1].p,g),f)};
  try{n.flaeche({kn:h.kn,gruppe:h.gruppe,licht:0,heb:o.heb||0},R.length,S,(i,j)=>({k2:h.k2,w:h.w,...R[i][j]}),tv,tw,(z,a)=>{const p=wert(z,a),c=farbe(z,a,p);ab.push([z,a,p,c]);return c},false)}finally{delete n.platz}
  ab.forEach(([z,a,p,c],i)=>{const q=(wo[1]+(i/tw|0))*TB+wo[0]+i%tw;this.merk(q);if(c)w.innen.push({q,p,z,a,c})});return[alt,n.V.length]}
 stab(w,a,b,r,farbe,o={}){const n=this.n,h=w.h,Y=norm(sub(b,a)),X=norm(kreuz(Y,Math.abs(Y[2])<.9?[0,0,1]:[1,0,0])),Zr=kreuz(X,Y),N=o.ringe||8,L=[];for(let i=0;i<=N;i++){const f=i/N,e=o.spitz?1-f*f*.85:1;L.push({c:lerp(a,b,f),X,Z:Zr,r:[r*e,r*e,r*e,r*e],u:f,k2:h.k2,w:h.w})}L.unshift({...L[0],r:[.05,.05,.05,.05]});L.push({...L.at(-1),r:[.05,.05,.05,.05]});const platz=n.platz;n.platz=(b1,h1)=>{const q=platz.call(n,b1,h1);for(let y=0;y<h1;y++)this.merk((q[1]+y)*TB);return q};try{n.schlauch({kn:h.kn,gruppe:h.gruppe,licht:0},L,q=>farbe(q,lerp(a,b,cl(q.u,0,1)),X,Zr),o.S||12)}finally{delete n.platz}}
 // ── Eine neue Wunde ──
 neu(s,L){this.oeffne();this.offen=false;const w={s,innen:[],rand:[],gefuellt:0,voll:0,menge:0,g:null,quellen:[],fluss:0,an:this.zeit,nr:this.L.length};this.L.push(w);if(L)w.rockL=L;const tief=this.L.filter(q=>q.echt).length<Z.viele;let ok=false;const alt=[this.n.V.length,this.n.I.length];
  for(let i=ART.length-1;i>=0&&!ok&&tief;i--)if(ART[i].passt(s,this))try{ok=!!ART[i].baue(this,s,w)}catch(e){if(e.message!=='Tonbild voll')throw e;this.n.V.length=alt[0];this.n.I.length=alt[1];break}
  w.echt=ok;if(!ok)this.fleck(s,w);this.netz.wund={V:new Float32Array(this.n.V),I:new Uint16Array(this.n.I),stand:(this.netz.wund?.stand||0)+1};if(this.einfach)this.fern(true,true);return w}
 // Noch keine eigene Form (die baut der Schritt, dem sie gehört): ein einfacher Fleck, damit kein Treffer unsichtbar bleibt
 fleck(s,w){const o=this.ort(s),st=s.art==='stumpf',r=st?3.2:1.2;for(const e of this.haut.punkte(o.ra).L){const d=sub(e.p,o.O),l=cl(dot(d,o.E),-o.hl,o.hl),a=len(add(d,o.E,-l));if(a<r*(st?.72+.45*hash(e.q):1))this.malt(e.q,st?this.S.blau:this.S.tief,0);else if(!st&&a<r+1.6)w.rand.push(e)}}
 // Einfache Fassung für Figuren, die man nur klein sieht: keine Mulde, die Öffnung ist ein dunkler Fleck
 fern(an,nochmal){if(!this.n||!!this.einfach===an&&!nochmal)return;this.einfach=an;this.offen=false;this.netz.ohneMulde=an;const t=this.n.tb;for(const q of this.weg||[]){if(an){t[q*4]=this.S.tief;t[q*4+1]=0;t[q*4+2]=0;t[q*4+3]=255}else t[q*4+3]=0;this.merk(q)}}

 // ══════ Je Schritt ══════ I = Innenleben (neue Treffer und Blutfluss von dort) oder fluss = [Prozent je Sekunde je Wunde]
 schritt(dt,L,I,fluss){this.zeit+=dt;this.offen=false;if(I)while(this.gelesen<I.spuren.length)this.neu(I.spuren[this.gelesen++],L);if(!this.L.length&&!this.nass.size/* KD9d1: fremdes Blut */)return;const F=fluss||new Array(this.L.length).fill(0);
  if(I){const KR=I.WERTE.kreislauf,eil=1+KR.pulsBlutung*(I.puls-KR.puls[0])/120;for(const w of I.wunden)if(w.rate&&F[w.spur]!=null)F[w.spur]+=w.rate*w.aussen*Math.exp(-w.alter/w.gerinnt)*I.druck*eil*(w.verband?KR.verband:I.halt&&I.halt.teil===w.teil?KR.zudruecken:1);this.schlag=I.puls/60}
  // Das Herz schiebt: Blut kommt in Schüben, nicht als gleichmäßiger Faden
  const takt=.45+1.1*Math.max(0,Math.sin((this.ph=(this.ph||0)+dt*(this.schlag||1.3)*6.283)));
  for(const w of this.L){const o=F[w.nr]||0;w.fluss=o;w.menge+=o*dt;w.voll+=o*dt*takt;const O=w.O||(w.O=this.ort(w.s).O),g=norm(unten(L,this.ort(w.s).ra,O));
   if(!w.g||dot(w.g,g)<.93){w.g=g;this.quellen(w);w.neu=true}
   const f=cl(w.menge/.55,0,1)*(w.echt?1:0),stufe=Math.floor(f*10)/10;if(stufe!==w.gefuellt||w.neu){w.gefuellt=stufe;w.neu=false;this.fuelle(w)}
   this.austritt(w,L,f);
   if(w.rock)this.saug(w)}
  this.laufe(dt,L);this.trockne()}
 // Was die Wunde nicht mehr fasst, tritt aus (KD9d1 ersetzt austritt, quellen, netze, tropfe, laufe und trockne)
 austritt(w,L,f){while(w.voll>Z.tropfen){w.voll-=Z.tropfen;if(f<.35)continue;/* erst läuft die Wunde selbst voll */if(this.laeufer.length<Z.zugleich&&w.quellen.length){const u=hash(++this.nr,5),q=w.quellen[u<.84?0:u<.98?Math.min(1,w.quellen.length-1):w.quellen.length-1];this.laeufer.push({r:q.r,p:q.p,rest:Z.weg[0]*(.8+.5*hash(this.nr,6))*cl(260/(this.nass.size+1),.3,1)/* ist schon viel nass, sucht es kaum noch neue Wege */,s:0,nr:this.nr,dick:this.nass.size>240?.45:u<.84?.72:.55});this.netze(q,1)}else this.tropfe(L,w.quellen[0])}}
 // Die tiefsten Stellen am Rand: dort läuft es über
 quellen(w){const c=w.O,L=w.rand.map(e=>[dot(sub(e.p,c),w.g)+.5*hash(e.q,3),e]).sort((a,b)=>b[0]-a[0]),Q=[];for(const[,e]of L){if(Q.every(q=>len(sub(q.p,e.p))>1.7))Q.push(e);if(Q.length>2)break}w.quellen=Q}
 // Die Mulde füllt sich von unten, oben bleiben Haut, Fett und Fleisch zu sehen
 fuelle(w){if(!w.innen.length)return;const c=w.O,M=w.mitte||0,L=w.innen.filter(e=>e.tiefe!=null).map(e=>[dot(sub(e.p,c),w.g)*.8+e.tiefe*1.1+.35*hash(e.q,9),e]).sort((a,b)=>b[0]-a[0]),n=Math.round(L.length*.3*w.gefuellt);L.forEach(([,e],i)=>i<n?this.malt(e.q,this.S.blut,e.tiefe>.8?1:0):this.malt(e.q,e.c[0],e.c[1]));
  // über den Rand hinaus, wo es ausläuft
  if(w.gefuellt>=.3)for(const e of w.innen)if(e.tiefe==null)this.malt(e.q,...(w.quellen.some((q,j)=>len(sub(q.p,e.p))<1.7-.35*j)?[this.S.blut,0]:e.c))}
 netze(e,r){for(const q of this.nah(e.r,e.p,r)){if(!this.n.tb[q.q*4+3])continue;this.malt(q.q,this.S.blut,1);this.nass.set(q.q,this.zeit)}}
 nah(ra,p,r){const G=this.haut.punkte(ra).G,A=[],f=v=>Math.floor(v/ZE),x1=f(p[0]+r),y1=f(p[1]+r),z1=f(p[2]+r);for(let x=f(p[0]-r);x<=x1;x++)for(let y=f(p[1]-r);y<=y1;y++)for(let z=f(p[2]-r);z<=z1;z++){const L=G.get((x+64)*16384+(y+64)*128+z+64);if(L)for(const e of L){const a=e.p[0]-p[0],b=e.p[1]-p[1],c=e.p[2]-p[2];if(a*a+b*b+c*c<=r*r)A.push(e)}}return A}
 tropfe(L,e){if(e&&this.tropfen.length<60)this.tropfen.push({p:welt(L,e.r,e.p),r:e.r})}
 // ══════ Blut läuft ══════ immer dorthin, wo gerade unten ist, am liebsten auf nassen Wegen
 laufe(dt,L){const A=this.laeufer;for(let i=A.length-1;i>=0;i--){const l=A[i],nass=this.nass.has(l.q);l.s+=dt*(nass?Z.schnell[1]:Z.schnell[0])*(l.rest<1?.6:1);let ab=false,noch=6;while(l.s>.5&&!ab&&noch--){const g=unten(L,l.r,l.p),we=WEITER[l.r];
    if(we&&!l.aus&&l.p[1]>we[1]&&g[1]>.1){const w0=welt(L,l.r,l.p),p=heim(L,we[0],w0),K1=this.nah(we[0],p,2.4);let b=null,bd=1e9;for(const e of K1){const d=len(sub(e.p,p))-(e.p[1]-p[1])*.35;if(d<bd){bd=d;b=e}}if(b){/* auf dem alten Teil läuft es bis zum Ende weiter, sonst klafft am Gelenk eine Lücke */A.push({...l,rest:4,aus:true});l.r=we[0];l.p=b.p;l.q=b.q;l.s-=.5;this.netze(b,l.dick);continue}}
    let b=null,bw=-1;for(const e of this.nah(l.r,l.p,1.15)){if(e.q===l.q||!this.n.tb[e.q*4+3])continue;const d=sub(e.p,l.p),n=len(d);if(n<.3)continue;const f=dot(d,g)/n;if(f<.18)continue;const wert=f+(this.nass.has(e.q)?.55:0)+.14*hash(e.q,1);if(wert>bw){bw=wert;b=e}}
    if(!b){ab=true;if(!l.aus)this.tropfe(L,l);break}const d=len(sub(b.p,l.p));l.s-=d;l.rest-=d*(this.nass.has(b.q)?Z.weg[1]*.12:1);l.p=b.p;l.q=b.q;this.netze(b,l.dick);if(l.rest<=0)ab=true}if(ab)A.splice(i,1)}}
 // Was nicht mehr nass wird, trocknet dunkel ein
 trockne(){if((this.tn=(this.tn||0)+1)%15)return;for(const[q,t]of this.nass){const a=this.zeit-t;if(a>Z.trocken[1])this.malt(q,this.S.blutalt,0);else if(a>Z.trocken[0]*(.8+.5*hash(q,4)))this.malt(q,this.S.blut,2)}}
 // Stoff über der Wunde saugt sich voll, der Fleck wächst mit dem Blut
 saug(w){const r=w.rock,R=Math.floor(Math.min(4.5,.6+Math.sqrt(w.menge)*1.7)*2)/2;if(r.R===R)return;r.R=R;for(const[d,e]of r.L)if(d<R*(.8+.4*hash(e.q,8))&&this.n.tb[e.q*4+3])this.malt(e.q,this.S.tuchblut,d<R*.45?1:0)}}

// ══════ Muster: der tiefe Schnitt ══════ o: {weit, wulst, fett, haut} überschreiben die Maße
window.KD9SCHNITT=(W,s,w,o={})=>{const{ra,O,r,E,B,hl}=W.ort(s),S=W.S,strahl=(l,b)=>W.strahl(ra,add(add(add(O,r,-9),E,l),B,b),r),gut=h=>h&&Math.abs(h.t-9)<6&&dot(h.n,r)<-.28,h0=strahl(0,0);if(!gut(h0))return false;w.h=h0;w.O=h0.p;
 // So weit reicht die Schneide über die Rundung des Glieds
 let von=0,bis=0;while(von>-hl&&gut(strahl(von-.3,0)))von-=.3;while(bis<hl&&gut(strahl(bis+.3,0)))bis+=.3;if(bis-von<1.5)return false;
 // Tiefe: gleicher Anteil des Wegs bis zum Knochen wie in der Rechnung, denn die gemalte Haut ist je Statur verschieden dick
 const KN=ra<RUMPF?W.knochen(s.t):[],bis2=p0=>{for(let d=0;d<12;d+=.1)for(const k of KN){const p=add(p0,r,d),u=sub(k.b,k.a),t=cl(dot(sub(p,k.a),u)/dot(u,u),0,1);if(len(sub(p,add(k.a,u,t)))<k.r)return[d,k]}return null},dr=bis2(O),de=bis2(h0.p),anK=dr&&de&&s.tief>=dr[0]-.35;let Tm=dr&&de?s.tief*cl(de[0]/dr[0],.6,1.4):s.tief;if(anK)Tm=Math.max(Tm,de[0]+1);Tm=Math.min(Tm,Math.max(.8,h0.aus-h0.t-1));w.tief=Tm;w.anKnochen=anK?de[1].n:null;
 const P=W.m.B['bein'+TEIL[s.t].slice(-1)],panzer=/schenkel|wade/.test(TEIL[s.t])?P?.p||0:0,wulst=(o.wulst??Z.wulst)*(panzer?.35:1),dH=(o.haut??Z.haut),dF=o.fett??Math.min(Z.fett[2],Z.fett[0]+Z.fett[1]*(W.m.g?.fat??14)),weit=o.weit??Math.min(Z.oeffnung[2],Z.oeffnung[0]+Z.oeffnung[1]*Tm),NL=Math.max(9,Math.ceil((bis-von)*1.6)|1),auf=Z.klafft*cl(weit/1.6,.3,1)*(Math.abs(B[1])/* quer zum Glied zieht der Muskel sie auf */)*(h0.n[2]>-.2||/arm/.test(TEIL[s.t])?1:-.5);
 const pr=u=>Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.4)),.6),zack=i=>1+.22*(hash(i*3+1,s.nr|0)-.5),SP=[...Array(NL)].map((_,j)=>{const u=j/(NL-1)*2-1,l=von+(bis-von)*(j/(NL-1)),k=pr(u);return{u,l,k,h:weit*k*zack(j),h2:weit*k*zack(j+40),T:Tm*k*(1+.1*(hash(j,77)-.5)),c:strahl(l,0)||h0}});
 // Zeilen von einem Rand über den Grund zum anderen: [Abstand, Tiefe (<0 = Wulst), wie weit er mit aufklafft]
 const HALB=(q,h)=>{const g=.4+.6*q.k,t=(d,x)=>Math.min(d,q.T*x),D0=panzer+dH,U=anK?1:0;return[[h+(1+Math.abs(auf))*g,.35,0],[h+.55*g,-.1*g,.8],[h+.12*g,-wulst*q.k,1],[h-.08*q.k,t(.02,.05),1],[h*.93,t(D0,.2),1],[h*.6,t(D0+dF,.4),.95],[h*(U?.52:.36),t(Math.max(D0+dF+.3,q.T*.68),.75),.8],[h*(U?.4:.18),q.T*(U?.97:.92),.5]]};
 // Wo die Haut neben der Schneide wirklich liegt, auch wo das Glied schmaler wird
 const daneben=(q,b)=>{const c=q.c,p0=add(c.p,B,b),u=W.strahl(ra,add(p0,c.n,2.5),c.n.map(x=>-x));return u&&Math.abs(u.t-2.5)<2.4?{p:u.p,n:norm(add(u.n,c.n))}:{p:add(p0,c.n,-.8),n:c.n}};
 const Zn=[];const reiheVon=(i,v)=>SP.map(q=>{const h=v<0?q.h:q.h2,H8=HALB(q,h),[b,d,f]=H8[i],c=q.c;let p;if(i<5){const u=daneben(q,b*v);p=d<0?add(u.p,u.n,-d):add(u.p,r,d)}else{const k=v<0?'ra':'rb',u=q[k]??=daneben(q,H8[4][0]*v);p=add(lerp(c.p,u.p,b/(H8[4][0]||1)),r,d)}const z=B.map(x=>x*v*f*auf*q.k),nn=dot(z,c.n);/* der Rand gleitet auf der Haut, er hebt nicht ab */return{p,f:add(add(c.f,z),c.n,-nn-.18*f*Math.abs(auf)*q.k)}});
 for(let i=0;i<8;i++)Zn.push(reiheVon(i,-1));Zn.push(SP.map(q=>({p:add(q.c.p,r,q.T),f:q.c.f})));for(let i=7;i>=0;i--)Zn.push(reiheVon(i,1));
 const N=16,oben=z=>z<N/2?z:N-z,faser=(p,z)=>hash(Math.round(dot(p,E)*1.3),Math.round(z));w.mitte=N/2;
 W.mulde(w,Zn,(z,a,p)=>{const i=oben(z),c=SP[Math.round(a*(NL-1))].c;if(i<2.9)return[c.stoff[0],c.stoff[1]>15?0:c.stoff[1]];if(panzer&&i<3.6)return[c.stoff[0],2];if(i<4.02)return[S.rand,0];if(i<5.05)return[S.fett,faser(p,1)<.18?1:0];if(i<7)return[S.fleisch,faser(p,z)<.34?1:faser(p,z)>.9?3:0];return[S.tief,0]},{fein:[0,1,1,1,1,1.6,1.6,1.2,1,1,1.2,1.6,1.6,1,1,1,1]});
 for(const e of w.innen){const i=oben(e.z);if(i>=3.3)e.tiefe=cl((i-3)/5,0,1)}
 // Knochen: nur, wenn die Klinge ihn erreicht hat. Er liegt, wo er in der Rechnung liegt, mit Kerbe
 if(anK){const k=de[1],u=norm(sub(k.b,k.a)),m=dot(sub(add(h0.p,r,de[0]),k.a),u),Lk=weit+2.2,a=add(k.a,u,Math.max(0,m-Lk)),b=add(k.a,u,Math.min(len(sub(k.b,k.a)),m+Lk));W.stab(w,a,b,k.r,(q,c,X,Zr)=>{const p=add(add(c,X,Math.sin(q.w*Math.PI/180)*k.r),Zr,Math.cos(q.w*Math.PI/180)*k.r),d=Math.abs(dot(sub(p,h0.p),B));return[S.knochen,d<.3&&dot(sub(p,c),r)<0?1:0]},{S:14})}
 // Haut weg über der Mulde, Ränder merken
 // Welche Stelle der Schneide liegt einem Hautpunkt am nächsten? Gemessen im Raum, nicht nur von vorn, sonst reißt die Haut auf der Rückseite mit auf
 const masse=p=>{let m=null;for(let i=0;i<NL-1;i++){const a=SP[i],c=SP[i+1],e=sub(c.c.p,a.c.p),d=sub(p,a.c.p),eb=dot(e,B),db=dot(d,B),e1=add(e,B,-eb),d1=add(d,B,-db),f=cl(dot(e1,d1)/(dot(e1,e1)||1),0,1),n=len(sub(d1,e1.map(x=>x*f)));if(!m||n<m.n)m={n,i,f,b:db-eb*f}}const a=SP[m.i],c=SP[m.i+1],k=a.k+(c.k-a.k)*m.f,h=m.b<0?a.h+(c.h-a.h)*m.f:a.h2+(c.h2-a.h2)*m.f;return{...m,k,h,T:a.T+(c.T-a.T)*m.f}};
 W.loch(ra,p=>{if(len(sub(p,h0.p))>hl+4)return false;const q=masse(p);return q.n<1.1+.5*Math.abs(q.b)*q.k/* das Glied wird zum Knie hin schmaler */&&q.k>.12&&Math.abs(q.b)<q.h+.5*(.4+.6*q.k)-.1});
 for(const e of W.haut.punkte(ra).L){if(len(sub(e.p,h0.p))>hl+4)continue;const q=masse(e.p);if(q.n<1.4+.5*Math.abs(q.b)*q.k&&Math.abs(q.b)>=q.h+.6*q.k&&Math.abs(q.b)<q.h+1.5)w.rand.push(e)}
 // Nahe am Gelenk steckt die Kuppe des nächsten Teils in diesem: In der Mulde ist sie Fleisch, keine Haut
 if(WEITER[ra]){const L=/^schenkel/.test(TEIL[ra])?15.2:14;for(const{q:e,p}of W.haut.punkte(WEITER[ra][0]).L)if(p[1]<-.9&&[0,.35,.7,1.05,1.4].some(a=>{/* auch bei gebeugtem Knie */const co=Math.cos(a),si=Math.sin(a)*(L>15?-1:1),z=[p[0],p[1]*co-p[2]*si+L,p[1]*si+p[2]*co],q=masse(z),t=dot(sub(z,h0.p),r);return Math.abs(q.b)<q.h+2.5&&q.k>.12&&t>-.6&&t<q.T+2.5}))W.malt(e,S.fleisch,2)}
 rock(W,s,w,{von,bis,weit,O,E,B,r});return true};
// Stoff über dem Schenkel: wo die Klinge durchging, ist er aufgeschlitzt, rundum saugt er sich voll
function rock(W,s,w,q){const t=TEIL[s.t],L=w.rockL;if(!/^schenkel/.test(t)||!L)return;const v=/L$/.test(t)?1:-1,zu=p=>[v*4.9+p[0],p[1]-29.4,p[2]]/* KD8a0-2: Das Tuch geht mit dem Schenkel mit, darum gilt die Stelle am Bein, wie auch immer es gerade steht */,dreh=d=>sub(zu(add(q.O,d)),zu(q.O)),O=zu(w.h.p),r=dreh(q.r),E=dreh(q.E),B=dreh(q.B),weitX=4.9+5.4,liste=[];
 for(const e of W.haut.punkte(ROCK).L){const p=[e.p[0]*weitX,e.p[1],e.p[2]*6.4],d=sub(p,O);if(dot(d,r)>3||p[0]*v<-2.5)continue;const l=dot(d,E),b=dot(d,B),a=Math.hypot(Math.max(0,q.von-l,l-q.bis),b*(b*B[1]<0?1.7:.7)/* sickert nach unten */);liste.push([a,e]);if(l>q.von&&l<q.bis&&Math.abs(b)<.55+.3*hash(Math.round(l*2),5)){W.n.tb[e.q*4+3]=0;W.merk(e.q)}}
 if(!liste.some(([a])=>a<3))return;w.rock={L:liste,R:0};
 // chip.js lässt den Schenkel über dem Saum weg. Durch den Schlitz muss man ihn aber sehen: so weit nach oben wird er wieder gemalt
 const frei=O[1]-q.weit-1.4,saum=W.m.B.rock.bis-(W.m.nackt?.4:.9)-W.m.B.rock.schlitz;if(frei<saum){W.netz.saumHoch=Math.max(W.netz.saumHoch||0,saum-frei);W.figur.rockWeit=1;/* der Rock weicht dem Wulst aus */}
 // unter dem Rock liegt noch der Saum des Hemds: Er ist mit aufgeschnitten und voll Blut
 if(!W.m.nackt)for(const e of W.haut.punkte(RUMPF).L){if(e.p[1]<-28)continue;const d=sub(e.p,O),l=dot(d,E),b=dot(d,B);if(e.p[0]*v>0&&dot(d,r)<3&&l>q.von-1&&l<q.bis+1&&Math.abs(b)<4)W.malt(e.q,W.S.blut,3)}}
ART.push({n:'schnitt',passt:s=>s.art==='schnitt'&&s.tief>1.2&&!s.durch&&/^schenkel/.test(TEIL[s.t]),baue:(W,s,w)=>KD9SCHNITT(W,s,w)});
window.KD9WUNDEN=Object.assign(m=>new Wunden(m),{lage,hautVon,hash,RUMPF,KOPF,ROCK,ROH,Wunden/* KD9d1 */});
})();
