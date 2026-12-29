// WAS DIE DATEI TUT: KD9c1 (KAMPF3D_FAHRPLAN.md, „Echte Wunden“ W1 bis W9): Hand, Unterarm oder ganzer Arm sind ab. Das Glied fehlt wirklich, am Rest sitzt ein echter Stumpf: ausgefranste Haut, Fett, Muskelbündel, Schlagader und Knochen mit Mark, der ein Stück heraussteht.
// Ob und wo etwas abgeht, entscheidet allein die Rechnung (schaden.js → innen.js I.trenne, Wunde „sever“). Schnittebene = Bahn der Klinge aus der Spur: schräger Hieb, schräger Stumpf. Auf der Seite, wo die Klinge zuletzt austrat, bleibt ein Hautzipfel stehen. Kein Schaden, kein Zufall, keine Uhr.
// Läuft von selbst: W.schritt(dt,L,I) erkennt „sever“. Ohne Innenleben: W.abtrennen(I) oder W.ab9.set(Spur,'rh'|'rfa'|'rua'|…) vor W.neu(Spur).
// Wunden, die schon am abgetrennten Stück saßen, verschwinden mit ihm und bluten nicht weiter. Der Stumpf zählt nicht zur Höchstzahl der Mulden und bleibt auch in der einfachen Fassung für die Ferne (sonst sähe man in ein hohles Glied).
// ── Für KD9c1-2, KD9c2, KD9c4 ── KD9STUMPF.TEILE = Maße je Glied (KD9c2 trägt t, sh, f nach) · KD9STUMPF.schnitt(W,s,kurz) = {t,N Ebene, C Mitte, kante(p) Höhe des Hautrands} · W.stuempfe = [{s,w,kurz,S}] · KD9STUMPF.weg(W,L) streicht aus P.weg, was hier schon gebaut ist: sonst schrumpft kampf-Bildcode (kd4d-bogen.js) auch den Stumpf weg
(function(){'use strict';const{K,BREIT,add,sub,dot,kreuz,len,norm,lerp,cl}=F3,{T,TEIL}=KD3PHYSIK,{hash,Wunden}=KD9WUNDEN,P=Wunden.prototype,Z=KD9WERTE;
// ══════ Zahlen ══════ Vorschläge, in Figurenpunkten. hoehe: so weit darf der Schnitt am Glied sitzen (sonst läge er im Gelenk) · dazu: Räume, die ganz mitgehen · knochen: [x, z, Dicke, steht heraus]
const TEILE={h:{teil:'unterarm',hoehe:[12.3,13.1],dazu:[],hand:1,knochen:[[-.66,0,.8,1.5],[.74,.1,.7,1.1]]},fa:{teil:'unterarm',hoehe:[3,11.4],dazu:[],hand:1,knochen:[[-.7,0,.88,1.9],[.8,.1,.76,1.4]]},ua:{teil:'oberarm',hoehe:[3.4,11],dazu:['unterarm'],knochen:[[0,0,1.1,2]]}},
 M={schraeg:.72/* Kosinus: schräger als rund 44 Grad wird die Schnittfläche nicht */,blutig:[1.1,5]/* so weit ist die Haut am Rand sofort voll Blut: mindestens, höchstens */,zipfel:1.5/* so weit steht die Haut auf der Austrittsseite vor */,zack:.75,spalten:30,wulst:.24};
const winkel=p=>Math.atan2(p[0],p[2]);
// ══════ Wo geht der Schnitt durch? ══════
function schnitt(W,s,kurz){const q=TEILE[kurz.slice(1)],o=W.ort(s),t=T[q.teil+(kurz[0]==='l'?'L':'R')];let N=o.B;if(N[1]<0)N=N.map(v=>-v);if(N[1]<M.schraeg){const l=Math.hypot(N[0],N[2])||1,k=Math.sqrt(1-M.schraeg*M.schraeg)/l;N=[N[0]*k,M.schraeg,N[2]*k]}
 const y=cl(dot(o.O,N)/N[1],...q.hoehe),C=[0,y,0],aus=winkel(o.r),nr=(s.nr|0)+t*13;
 // Rand der Haut: Zacken in zwei Größen, dazu der Zipfel, wo die Klinge austrat. Rundum geschlossen
 const zack=w=>{const f=(n,k)=>{const u=((w/(2*Math.PI)%1)+1)%1*n,i=Math.floor(u),v=u-i;return hash(i%n,nr+k)*(1-v)+hash((i+1)%n,nr+k)*v-.5};let d=Math.abs(((w-aus)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);return M.zack*(f(6,1)+.6*f(13,2))+M.zipfel*N[1]*N[1]*Math.pow(Math.max(0,1-d/.62),1.4)};
 const zunge=w=>{const u=((w/(2*Math.PI)%1)+1)%1*9,i=Math.floor(u),v=u-i,k=v*v*(3-2*v);return hash(i%9,nr+5)*(1-k)+hash((i+1)%9,nr+5)*k};
 return{t,q,N,C,kurz,zunge,seite:kurz[0]==='l'?'L':'R',zack,aus,kante:p=>y+(zack(winkel(p))-p[0]*N[0]-p[2]*N[2])/N[1]}}
// ══════ Das Stück ist weg ══════
P.trenne9=function(S){const H=this.haut,V=H.V,tb=this.n.tb,fort=new Set(),ab=e=>{if(tb[e.q*4+3]){tb[e.q*4+3]=0;this.merk(e.q)}fort.add(e.q)},hand=K['hand'+S.seite];
 for(const n of S.q.dazu)for(const e of H.punkte(T[n+S.seite]).L)ab(e);
 for(const e of H.punkte(S.t).L)if(S.q.hand&&V[e.a+11]===hand||e.p[1]>S.kante(e.p)-.12)ab(e);
 // Loch, nasse Wege, laufende Tropfen und ältere Wunden daran gehen mit
 if(this.weg)this.weg=this.weg.filter(q=>!fort.has(q));for(const q of fort)this.nass.delete(q);this.laeufer=this.laeufer.filter(l=>!l.e||!fort.has(l.e.q));if(this.faellt)this.faellt=this.faellt.filter(f=>!fort.has(f.e.q));this.pfad?.clear();this.fallweg?.clear();
 const raeume=S.q.dazu.map(n=>T[n+S.seite]);for(const w of this.L){const o=this.ort(w.s),p=w.O||o.O;if(w.fort||!(raeume.includes(o.ra)||o.ra===S.t&&p[1]>S.kante(p)-.6))continue;w.fort=true;w.r9=true;w.raum=o.ra;w.rand=[];w.rand9=[];w.quellen=[];w.innen=[];w.eigen=[];w.rock=null;if(w.v9)for(let i=w.v9[0];i<w.v9[1];i+=BREIT)for(let c=0;c<3;c++)this.n.V[i+c]=this.n.V[w.v9[0]+c]}};
// ══════ Der Stumpf ══════
function stumpf(W,s,w){const S=W.schnitt9,{t,N,C,q}=S,F=W.S,n=W.n,NS=M.spalten,kn=K[q.teil+S.seite];
 // Haut rundum: wie weit ist sie von der Mitte weg, auf welcher Höhe endet sie?
 const haut=(r,y)=>W.strahl(t,[0,y,0],r),RD=[];let h0=null;
 for(let j=0;j<NS;j++){const a=j/NS*2*Math.PI,r=[Math.sin(a),0,Math.cos(a)];let y=C[1],h=haut(r,y);if(!h)return false;for(let i=0;i<2;i++){y=S.kante([r[0]*h.t,0,r[2]*h.t]);h=haut(r,y)||h}const o=haut(r,y-1.15)||h,m=haut(r,y-.4)||h;RD.push({r,y,h,o,m});if(!h0&&h.kn===kn)h0=h}
 if(!h0)return false;w.h={...h0,k2:h0.k2,w:0};w.O=C.slice();w.stumpf=S.kurz;
 const B=W.m.B['arm'+S.seite],panzer=B.P&&(t===T['oberarm'+S.seite]||q.teil==='unterarm')?B.p:0,fett=.26+.5*cl((W.m.g?.fat??14)/40,0,1),
  // [Abstand vom Rand in Punkten oder Anteil am Halbmesser, Höhe über der Schnittebene, Richtung: Ebene, außen]
  REIHE=[null,null,[0,.0,.7,.8],[.3+panzer,-.12,1,.2],[.3+panzer+fett,-.4,1,.45],[-.68,.22,1,.4],[-.46,.5,1,.1],[-.24,.12,1,-.35],[-.02,-.1,1,0]];
 const Zn=REIHE.map((R,i)=>{const L=RD.map(c=>{const{r,h,o,m,y}=c;if(i<2){const u=i?m:o,d=i?M.wulst:.05;return{p:add(u.p,u.n,d),n:i?norm(add(u.n,N,.25)):u.n,f:u.f}}
   const rand=[r[0]*h.t,y,r[2]*h.t],g=R[0]>=0?Math.max(.72,1-R[0]/h.t):-R[0],mitte=C[1]-(r[0]*N[0]+r[2]*N[2])*h.t*g/N[1],yi=mitte+(y-(C[1]-(r[0]*N[0]+r[2]*N[2])*h.t/N[1]))*Math.pow(g,9);return{p:add([rand[0]*g,yi,rand[2]*g],N,R[1]*(R[0]<0?1+.7*(hash(Math.round(winkel(r)*1.6),s.nr|0)-.5):1)),n:norm(add(N.map(v=>v*R[2]),r,R[3])),f:h.f.map(v=>v*g)}});return[...L,L[0]]});
 // Schlagader: am Oberarm innen, am Unterarm vorn. Ein dunkles Loch mit hellem Rand
 const v=S.seite==='L'?1:-1,ader=q.teil==='oberarm'?[-1.75*v,1.35]:[-.5*v,1.55];
 W.mulde(w,Zn,(z,a,p)=>{const c=RD[Math.round(a*NS)%NS];if(z<.9)return[F.blut,1];/* geht in das Blut auf der Haut über, sonst liegt ein heller Ring darüber */const roh=S.zunge(a*2*Math.PI+2)>.76;/* wenig Haut bleibt sauber: Der Rand ist nass, sonst zerfällt er im Punktraster in Krümel */if(z<2.15)return roh?panzer?[c.h.stoff[0],2]:[F.rand,1]:[F.blut,z<1.4?1:0];if(z<3.1)return roh?[F.rand,0]:[F.blut,1];if(z<4.25)return[F.fett,hash(Math.round(a*17),3)<.2?1:0];
  const d=Math.hypot(p[0]-ader[0],p[2]-ader[1]);if(d<.34)return[F.tief,3];if(d<.72)return[F.blut,0];
  // Muskelbündel: dazwischen dunkle Fugen
  const u=(a*(q.teil==='oberarm'?5:7)+.2*z)%1;if(z>7.3)return[F.tief,0];return u<.13?[F.tief,0]:[F.fleisch,hash(Math.round(p[0]*1.8),Math.round(p[2]*1.8)+7)<.24?1:u>.45&&u<.62?3:0]},{fein:[0,2,1.4,1.2,1.6,1.8,1.6,1.4,1.2]});
 for(const e of w.innen)if(e.z>=3.1)e.tiefe=cl((e.z-2.6)/5.4,.1,1);
 // Knochen: Rinde hell, Mark dunkel, Schnitt in der Bahn der Klinge
 const platz=n.platz;n.platz=(b1,h1)=>{const o=platz.call(n,b1,h1);for(let y=0;y<h1;y++)W.merk((o[1]+y)*F3.TB);return o};try{for(const[x,z,r,vor]of q.knochen){const m=[x*v,0,z],eb=a=>add(a,[0,1,0],-dot(a,N)/N[1]),ym=C[1]-(m[0]*N[0]+m[2]*N[2])/N[1],ring=(y,f,u,schief)=>({c:[m[0],y,m[2]],X:schief?eb([1,0,0]):[1,0,0],Z:schief?eb([0,0,1]):[0,0,1],r:[r*f,r*f,r*f,r*f],u});
   n.schlauch({kn,gruppe:w.h.gruppe,licht:0,fein:2},[ring(ym-1.6,1,0),ring(ym-.2,1,.5,1),ring(ym+vor*.6,1.02,.8,1),ring(ym+vor,1,1,1),ring(ym+vor+.02,.62,2,1),ring(ym+vor-.25,.05,3,1)],k=>k.u>1.75?(r>1?[F.fleisch,2]:[F.knochen,1])/* Elle und Speiche sind im Punktraster zu klein für rotes Mark, das gäbe ein Schachbrett */:k.u<.62?[F.blut,2]:k.u<.95&&r>1&&hash(Math.round(k.w/40),Math.round(k.u*9))<.16?[F.blut,0]:[F.knochen,0],12)}}finally{delete n.platz}
 // Hautrand: hier tritt das Blut aus. Stoff und Leder darüber sind mit durchgeschnitten und am Rand sofort nass
 for(const e of W.haut.punkte(t).L){if(!n.tb[e.q*4+3])continue;const d=S.kante(e.p)-e.p[1];if(d<1.9)w.rand.push(e);/* der Hieb selbst schmiert Blut über die Haut, in Zungen */if(d<M.blutig[0]+(M.blutig[1]-M.blutig[0])*Math.pow(S.zunge(winkel(e.p)),1.5)&&!F['voll'+n.tb[e.q*4]]&&!W.zu(e)){W.malt(e.q,F.blut,d<1.2?0:1);W.nass.set(e.q,W.zeit)}const voll=F['voll'+n.tb[e.q*4]];if(voll&&d<.8+1.3*hash(Math.round(winkel(e.p)*2.4),s.nr|0))W.malt(e.q,voll,n.tb[e.q*4+1])}
 (W.stuempfe??=[]).push({s,w,kurz:S.kurz,S});return true}
const ART={n:'stumpf',passt:(s,W)=>!!W.schnitt9&&W.schnitt9.s===s,baue:stumpf};KD9ART.push(ART);
P.abtrennen=function(I){for(const w of I.wunden)if(w.kind==='sever'&&TEILE[w.teil.slice(1)]&&I.spuren[w.spur])(this.ab9??=new Map()).set(I.spuren[w.spur],w.teil)};
const schritt0=P.schritt;P.schritt=function(dt,L,I,fluss){if(I&&this.gelesen<I.spuren.length)this.abtrennen(I);return schritt0.call(this,dt,L,I,fluss)};
const neu0=P.neu;P.neu=function(s,L){const kurz=this.ab9?.get(s),viele=Z.viele;this.oeffne();const von=this.n.V.length;if(kurz){this.offen=false;const S=schnitt(this,s,kurz);S.s=s;this.trenne9(S);this.schnitt9=S;Z.viele=1e9;KD9ART.push(KD9ART.splice(KD9ART.indexOf(ART),1)[0])/* geht jeder anderen Schnittform vor */}
 let w;try{w=neu0.call(this,s,L)}finally{Z.viele=viele;this.schnitt9=null}w.v9=[von,this.n.V.length];if(kurz&&this.einfach)this.netz.ohneMulde=false;return w};
const fern0=P.fern;P.fern=function(an,nochmal){fern0.call(this,an,nochmal);if(an&&this.n&&this.stuempfe)this.netz.ohneMulde=false};
const BILD={ua:['oberarm','unterarm','hand'],fa:['unterarm','hand'],h:['hand']};
window.KD9STUMPF={TEILE,WERTE:M,schnitt,weg:(W,L)=>{const da=new Set();for(const{kurz}of W.stuempfe||[])for(const n of BILD[kurz.slice(1)]||[])da.add(n+(kurz[0]==='l'?'L':'R'));return(L||[]).filter(([n])=>!da.has(n))}};
})();
