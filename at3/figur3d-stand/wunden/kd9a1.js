// WAS DIE DATEI TUT: KD9a1 (KAMPF3D_FAHRPLAN.md, W1 bis W5): Schnittwunden an Arm, Bein und Rumpf: Kratzer auf der Haut, tiefer Schnitt, klaffender Schnitt mit durchtrennten Muskelsträngen, angeschnittene und gerissene Sehne, Rippe am Grund der Brustwunde.
// So geht es: Die Mulde baut KD9SCHNITT aus grundlage.js. Diese Datei gibt ihr nur Maße für jede Stelle und legt hinein, was dort wirklich liegt. Der Kratzer ist die einzige Wunde ohne Vertiefung (W1).
// Wie weit ein Schnitt klafft, folgt aus Tiefe und Richtung: quer zum Muskel zieht er weit auf, längs bleibt er schmal. Sehne und Rippe liegen dort, wo innen.js sie rechnet, und sind nur zu sehen, wenn die Klinge sie erreicht hat.
// Nicht hier: Kopf und Hals (KD9a4), Lunge und Darm (KD9a5, KD9a6), abgetrennt (KD9c1, KD9c2). Der tiefe Schnitt am Oberschenkel behält Weite und Fett des Musters aus grundlage.js und bekommt hier nur dieselben Ränder (Thomas, 29.12.2026).
// Kein Schaden, kein Zufall, keine Uhr. Nach dem Bauen steht in w.schnitt = {n:'kratzer'|'tief'|'klaffend',weit,sehne:null|'an'|'ab',rippen}
(function(){'use strict';const{add,sub,dot,kreuz,len,norm,lerp,mal,cl,CY}=F3,{T,TEIL}=KD3PHYSIK,{RUMPF,hash}=KD9WUNDEN,PLAN=KD4INNENWERTE.PLAN;
// ══════ Alle Zahlen ══════ Vorschläge, in Figurenpunkten
const Z=window.KD9A1={flach:1.2/* bis hier nur ein Kratzer */,ritz:.8/* darunter nur geschürft, darüber blutet die Linie */,klaffAb:[3,3.6]/* Tiefe, ab der ein Schnitt quer zum Muskel klafft: überall, am Oberschenkel */,querAb:.55,
 weit:[.5,.5]/* halbe Weite: fest, je Punkt Tiefe */,quer:[.72,.42]/* längs zum Muskel, dazu quer */,klafft:1.25,
 // je Stelle: höchstens so weit offen (halbe Weite), Fett gegenüber dem Schenkel
 ORT:{oberarm:[2,.6],unterarm:[1.65,.5],schenkel:[3,1],wade:[2,.6],fuss:[1.2,.4],brust:[2.4,.8],becken:[2.9,1.25]},
 lippe:[.36,.5,.3]/* so hoch stehen die Ränder über der Haut, je halbe Weite: tief, klaffend, durch Leder und Blech. Erst dadurch steht von der Seite eine Kerbe im Umriss */,rand:1.9/* so breit läuft die Lippe in die Haut aus */,
 sehneAb:.75/* ab diesem Anteil ist sie ganz durch */};
KD9FARBE.push((m,fuer)=>fuer('sehne',['#fbf8ea','#e6e4d2','#c6c6b4','#a09f90','#7d7b70','#5f5d55']));
const art=t=>TEIL[t].replace(/[RL]$/,''),hals=s=>s.t===T.brust&&s.p[1]<-5.2&&Math.abs(s.p[0])<4,hier=s=>s.art==='schnitt'&&s.t!==T.kopf&&!hals(s),laengs=(s,W)=>{const o=W.ort(s);return 1-Math.abs(o.E[1])},klafft=(s,W)=>s.tief>Z.klaffAb[art(s.t)==='schenkel'?1:0]&&laengs(s,W)>Z.querAb;

// ══════ Welchem Glied gehört die Stelle? ══════ Am Knie und Ellbogen rechnet innen.js noch am oberen Glied, gemalt ist dort schon das untere
const UNTER={};for(const s of['R','L']){UNTER[T['schenkel'+s]]=[T['wade'+s],15.2];UNTER[T['oberarm'+s]]=[T['unterarm'+s],14]}
const ueber=(L,a,b,p,h)=>{if(!L)return sub(p,[0,h,0]);const w=add(mal(L.R[TEIL[a]],p),L.O[TEIL[a]]),d=sub(w,L.O[TEIL[b]]);return L.R[TEIL[b]].map(x=>dot(x,d))},drehe=(L,a,b,v)=>{if(!L||!v)return v;const w=mal(L.R[TEIL[a]],v);return L.R[TEIL[b]].map(x=>dot(x,w))};
const amGlied=(s,w)=>{const u=UNTER[s.t];if(!u||s.p[1]<u[1]-.6)return s;const L=w.rockL;return{...s,t:u[0],p:ueber(L,s.t,u[0],s.p,u[1]),ri:drehe(L,s.t,u[0],s.ri),kante:drehe(L,s.t,u[0],s.kante)}};

// ══════ Kratzer ══════ eine feine Linie auf der Haut, an den Enden unterbrochen. Tiefer geritzt steht Blut darin und die Haut daneben ist gerötet
function kratzer(W,s0,w){const s=amGlied(s0,w),{ra,O,r,E,B,hl}=W.ort(s),L=Math.max(hl,1),blutig=s.tief>=Z.ritz,P=[];let h0=null;
 for(let l=-L;l<=L+.01;l+=.3){const h=W.strahl(ra,add(add(add(O,r,-9),E,l),B,.22*Math.sin(l*1.7+(s.nr||0))),r);if(!h||Math.abs(h.t-9)>6||dot(h.n,r)>-.1)continue;P.push({p:h.p,u:l/L});if(!h0||Math.abs(l)<h0.l)h0={h,l:Math.abs(l)}}
 if(P.length<3)return false;w.s=s;w.h=h0.h;w.O=h0.h.p;w.eigen=[];
 for(const e of W.haut.punkte(ra).L){if(len(sub(e.p,w.O))>L+2.5||W.zu?.(e))continue;let d=9,u=0;for(const q of P){const n=len(sub(e.p,q.p));if(n<d){d=n;u=q.u}}const a=Math.abs(u);
  if(d<.52-(blutig?.08:.12)*a*a){if(!blutig&&a>.5&&hash(Math.round(u*L*1.4),s.nr|0)<.3)continue;const stoff=W.klasse?.(e.q)==='tuch';W.malt(e.q,stoff?W.S.tuchblut:blutig&&a<.8?W.S.tief:W.S.fleisch,stoff?1:blutig&&a<.8?0:1);w.eigen.push(e.q)}
  else if(blutig&&d<1.3&&a<.75&&dot(sub(e.p,w.O),B)*(B[1]<0?-1:1)<0&&W.klasse?.(e.q)==='haut')W.malt(e.q,W.S.rand,1);
  if(d>=.5&&d<1.5)w.rand.push(e)}
 w.schnitt={n:'kratzer',weit:.5,sehne:null,rippen:0};return true}

// ══════ Was liegt darunter? ══════
// Rippen, Brustbein und Schlüsselbein an ihrer Stelle aus innen.js, nur die von der Klinge erreichten. → [{p Mitte, u Richtung, r Dicke, d Tiefe}]
const maße=new WeakMap(),korb=m=>{let k=maße.get(m);if(k)return k;const q=PLAN.korb,br=cl(m.sw/10.55,.85,1.2),t=KD3MASSE(m).rumpf?.t??6.7;maße.set(m,k={...q,br,achse:[q.achse[0]*br,q.achse[1],Math.min(q.achse[2],t-.9)]});return k};
function harte(W,s,o){if(s.t!==T.brust)return[];const k=korb(W.m),aus=[],p0=s.p,mitte=(k.achse[0]+k.achse[2])/2,flach=v=>add(v,o.E,-dot(v,o.E));
 // Tiefe, in der die Klinge die Schale der Rippen erreicht
 let d=0;const in_=p=>(Math.hypot(p[0]/k.achse[0],(p[1]-k.mitte[1])/k.achse[1],p[2]/k.achse[2])-1)*mitte;while(d<8&&in_(add(p0,o.r,d))>k.dick/2)d+=.1;
 const e=add(p0,o.r,d);if(d<8&&d<=s.tief+.2&&!(e[2]>0&&(Math.abs(e[0])<k.vorn||e[1]>k.bogen[0]+Math.abs(e[0])*k.bogen[1]))){
  for(let j=-4;j<5;j++){const y=(j+.26)*k.abstand+e[2]*k.schraeg*.6;if(Math.abs(y-e[1])>2.4)continue;const nn=norm([e[0]/k.achse[0]**2,(e[1]-k.mitte[1])/k.achse[1]**2,e[2]/k.achse[2]**2]),u=norm(kreuz(nn,[0,1,0])),q=[e[0],y,e[2]];u[1]=u[2]*k.schraeg*.6;aus.push({p:q,u:norm(u),r:.55,d})}}
 for(const[a,b,r]of[PLAN.knochen.brustbein,...[-1,1].map(v=>{const q=PLAN.knochenS.schluesselbein,x=p=>[p[0]*v*k.br,p[1],p[2]];return[0,x(q[1]),x(q[2]),q[3]]})].map(q=>q.slice(1,4))){const u=norm(sub(b,a));for(let t=0;t<=s.tief+.2;t+=.1){const p=add(p0,o.r,t),f=cl(dot(sub(p,a),u),0,len(sub(b,a))),q=add(a,u,f);if(len(sub(p,q))<r){aus.push({p:q,u,r,d:t});break}}}
 return aus}
// Welcher Anteil einer Sehne durch ist, steht nur im Innenleben, nicht in der Spur. Darum merkt sich W beim Schritt, wessen Leib es ist (W.leib)
{const P=KD9WUNDEN.Wunden.prototype,alt=P.schritt;P.schritt=function(dt,L,I,f){if(I)this.leib=I;return alt.call(this,dt,L,I,f)}}
const durch=(W,s0,n)=>{const I=W.leib;return I?.wunden.find(w=>w.kind==='sinew'&&w.struktur===n&&(I.spuren[w.spur]===s0||I.spuren[w.spur]?.folgt===s0.folgt))?.x};
// Die Sehne, durch die die Klinge ging: Ort, Verlauf und Anteil. Ohne Innenleben (Tafeln) wird der Anteil aus der Spur geschätzt
function sehne(W,s,s0,o,g){const n=(s0.folgt||[]).find(q=>/sehne[RL]$/.test(q));if(!n)return null;const q=PLAN.sehnenS[n.slice(0,-1)],v=/L$/.test(n)?1:-1;if(T[q[0]+n.slice(-1)]!==s.t)return null;const x=p=>[p[0]*v,p[1],p[2]],a=x(q[1]),b=x(q[2]),u=norm(sub(b,a)),lg=len(sub(b,a));let best=null;
 const n1=Math.max(1,Math.round(g.hl*2/.8));for(let i=0;i<=n1;i++)for(let f=i/n1*2-1,d=0;d<=s.tief*Math.sqrt(1-.6*f*f);d+=.22){const p=add(add(g.O,g.E,g.hl*f),g.r,d),t=cl(dot(sub(p,a),u),0,lg),c=add(a,u,t),e=len(sub(p,c));if(!best||e<best.e-1e-6)best={e,d:Math.max(.2,dot(sub(c,o.O),o.r)),l:dot(sub(c,o.O),o.E),c}}
 return{u,r:q[3],d:best.d,l:best.l,anteil:durch(W,s0,n)??cl((q[3]+.4-best.e)/(q[3]*1.3),0,1)}}

// Am Gelenk steckt das nächste Glied in diesem. Was davon in der Öffnung läge, verdeckt die Wunde nicht: Dort fehlt es, wie er beim Treffer steht
function nachbarn(W,s,w,o,weit){const L=w.rockL,t=s.t;if(!L||o.ra>=RUMPF)return;const n=TEIL[t],G=n.slice(-1),N={['oberarm'+G]:['unterarm'],['unterarm'+G]:['oberarm'],['schenkel'+G]:['wade'],['wade'+G]:['schenkel','fuss']}[n]||[];
 for(const g of N){const a=T[g+G];W.loch(a,p=>{const d=sub(ueber(L,a,t,p,0),w.O),l=dot(d,o.E)/o.hl,b=dot(d,o.B)/weit,e=dot(d,o.r);return l*l+b*b<.8&&e>-1.6&&e<w.tief+.4})}
 // Wo der Rand unter dem nächsten Glied verschwindet (Ferse unter dem Fuß), käme das Blut nicht heraus
 const R=W.wechsel?w.rand.filter(e=>{const a=W.wechsel(L,{von:-1,weg:9},e);return!a||len(sub(W.wo(L,a),W.wo(L,e)))<.9}):w.rand;if(R.length>5)w.rand=R}

// Streift die Klinge ein Glied nur mit einem Ende, liegt die Mitte der Schneide in der Luft: Dann zählt die Mitte dessen, was wirklich in der Haut steckt
function mitten(W,s){const o=W.ort(s),gut=l=>{const h=W.strahl(o.ra,add(add(o.O,o.r,-9),o.E,l),o.r);return h&&Math.abs(h.t-9)<6&&dot(h.n,o.r)<-.32};if(gut(0))return s;let a=null,b=null;for(let l=-o.hl;l<=o.hl+.01;l+=.3)if(gut(l)){a??=l;b=l}return a==null||b-a<1.5?s:{...s,p:add(s.p,o.E,(a+b)/2),kante:mal1(o.E,(b-a)/2)}}
const mal1=(v,f)=>v.map(x=>x*f);

// ══════ Tiefer und klaffender Schnitt ══════
function schnitt(W,s0,w){const s1=amGlied(s0,w),s=mitten(W,s1),o=W.ort(s),g=art(s.t),[hoechst,fett]=Z.ORT[g],klaff=klafft(s,W),quer=laengs(s,W),S=W.S,HA=harte(W,s,o),SE=sehne(W,s,s0,o,W.ort(s1));
 // Rippe und Sehne liegen offen am Grund, die Mulde reicht knapp darunter
 let tief=s.tief;for(const h of HA)tief=Math.max(tief,h.d+.7);if(SE)tief=Math.max(tief,SE.d+.9);
 const F=KD9WERTE.fett,muster=g==='schenkel'&&!klaff,M9=KD9WERTE.oeffnung,weit=muster?Math.min(M9[2],M9[0]+M9[1]*s.tief):Math.min(hoechst,(Z.weit[0]+Z.weit[1]*s.tief)*(Z.quer[0]+Z.quer[1]*quer)*(klaff?Z.klafft:1)),V=Object.create(W);
 // Nur diese Wunde sieht andere Farben und einen breiteren Grund, gebaut wird weiter am echten Mann
 V.merk=q=>W.merk(q);V.malt=(q,...a)=>{if(o.ra>=RUMPF||!/^(wade|unterarm)/.test(TEIL[o.ra]))W.malt(q,...a)};
 // Haut fehlt nur dort, wo die Lippe sie überdeckt, sonst blitzt neben dem Rand der Knochen durch
 let saum=null;V.loch=(ra,f)=>W.loch(ra,(p,e)=>{if(!f(p,e))return false;if(!saum||ra!==o.ra)return true;const l=dot(p,o.E);for(let j=0;j<saum.length-1;j++){const a=saum[j],b=saum[j+1];if(l<a.l||l>b.l)continue;const t=(l-a.l)/(b.l-a.l||1),q=dot(p,o.B);return q>a.von+(b.von-a.von)*t+.3&&q<a.bis+(b.bis-a.bis)*t-.3}return false});
 // Der Knochen liegt immer unter der gemalten Haut, auch am Knie
 V.stab=(w1,a,b,r,...x)=>{let zu=0;for(const f of[0,.25,.5,.75,1]){const p=lerp(a,b,f),h=W.strahl(o.ra,add(p,o.r,-9),o.r);if(h&&Math.abs(h.t-9)<5)zu=Math.max(zu,h.t-9+r+.4)}return W.stab(w1,add(a,o.r,zu),add(b,o.r,zu),r,...x)};
 V.mulde=(w1,R,farbe,x)=>{const N=R.length-1,mitte=N/2,oben=z=>z<mitte?z:N-z;if(klaff)R=R.map((q,i)=>{const k=[0,0,0,0,0,.12,.4,.6,0][oben(i)];return k?q.map((e,j)=>({...e,p:add(e.p,o.B,k*dot(sub(e.p,R[mitte][j].p),o.B))})):q});
  const art1=W.klasse?.(W.nah(o.ra,w1.h.p,1.2)[0]?.q)||'haut',hart=art1==='leder'||art1==='blech';
  // Lippen: Beide Ränder quellen auf und laufen in die Haut aus. Von der Seite steht dazwischen die Kerbe
  const auf=weit*Z.lippe[hart?2:klaff?1:0],halb=(i,j)=>dot(sub(R[i][j].p,R[mitte][j].p),o.B),breit=Math.max(...R[0].map((_,j)=>Math.abs(halb(3,j)))),lip=[];for(const v of[-1,1])R[0].forEach((_,j)=>{const at=i=>v<0?i:N-i,k=cl(Math.abs(halb(at(3),j))/breit,0,1),h0=Math.abs(halb(at(2),j)),ueber=(b,hoch)=>{const p0=add(R[mitte][j].p,o.B,v*b),q=W.strahl(o.ra,add(p0,o.r,-9-s.tief),o.r);return q&&Math.abs(q.t-9)<3.5?add(q.p,o.r,-hoch):null};
   lip.push([at(0),j,ueber(Math.max(Math.abs(halb(at(0),j)),h0+Z.rand*(.35+.65*k)),-.3)/* nie schmaler als das Loch in der Haut */],[at(1),j,ueber(Math.max(Math.abs(halb(at(1),j)),h0+Z.rand*.45*(.35+.65*k)),auf*k*.86)],[at(2),j,add(R[at(2)][j].p,o.r,-auf*k)],[at(3),j,add(R[at(3)][j].p,o.r,-auf*k*.75)])});
  R=R.map(q=>q.slice());for(const[i,j,p]of lip)if(p)R[i][j]={...R[i][j],p};
  saum=R[mitte].map((q,j)=>({l:dot(q.p,o.E),von:dot(R[0][j].p,o.B),bis:dot(R[N][j].p,o.B)}));
  return W.mulde(w1,R,(z,a,p)=>{const i=oben(z),c=farbe(z,a,p);if(hart&&i>=2.9&&i<3.7&&c)return[c[0]===S.rand?w1.h.stoff[0]:c[0],2];
   // Der Kamm der Lippe ist wund: So ist die Kerbe auch genau von der Seite rot
   if(!hart&&i>=2.45&&i<4.02&&c)return i<3.2?[S.rand,1]:[S.fleisch,1];
   // Durchtrennte Stränge: hell am Rand, dazwischen dunkle Fugen, sie laufen quer zum Schnitt
   if(klaff&&i>=5.05&&i<7.4){const l=dot(p,o.E)/1.55+.3*Math.sin(z),f=l-Math.floor(l);return f<.26?[S.tief,1]:i<6?[S.fleisch,hash(Math.floor(l),z<mitte?1:2)<.45?0:1]:[S.fleisch,2]}return c},x)};
 if(!KD9SCHNITT(V,s,w,{weit,fett:Math.min(F[2],F[0]+F[1]*(W.m.g?.fat??14))*fett,...(klaff?{wulst:KD9WERTE.wulst*1.3}:{})}))return false;w.s=s;
 const rechts=w.O,dl=dot(sub(rechts,o.O),o.r)/* die gemalte Haut liegt etwas anders als die gerechnete */,kerbe=(p,stoff,r)=>Math.abs(dot(sub(p,rechts),o.B))<.32&&r<0?[S.tief,1]:stoff;
 for(const h of HA){const q=add(add(h.p,[0,CY,0]),o.r,dl),qB=Math.abs(dot(sub(q,rechts),o.B));if(qB>weit*.5)continue;const l=Math.min(4,o.hl*Math.sqrt(1-(qB/weit)**2)*.86);W.stab(w,add(q,h.u,-l),add(q,h.u,l),h.r,(n,c,X,Y)=>{const a=n.w*Math.PI/180,p=add(add(c,X,Math.sin(a)*h.r),Y,Math.cos(a)*h.r);return kerbe(p,[S.knochen,qB>weit*.3/* am Rand liegt sie im Schatten der Lippe */||hash(Math.round(dot(p,h.u)*2),7)<.2?2:1],dot(sub(p,c),o.r))},{S:8,ringe:6})}
 let se=null;if(SE){const l0=cl(SE.l,-o.hl*.6,o.hl*.6),t0=cl(SE.d,.7,Math.max(.75,w.tief-(SE.anteil<Z.sehneAb?.85:.45))),r=SE.r*.85,bu=dot(SE.u,o.B)<0?-1:1,quer1=Math.max(.45,Math.abs(dot(SE.u,o.B))),eu=cl(dot(SE.u,o.E)*bu/quer1,-.8,.8);se=SE.anteil>=Z.sehneAb?'ab':'an';
  // Punkt der Sehne, b quer zum Schnitt: immer so tief unter der Haut, wie sie dort liegt, nie durch sie hindurch
  const ort=(b,tiefer=0)=>{const h=W.strahl(o.ra,add(add(add(rechts,o.r,-9),o.B,b),o.E,l0+eu*b),o.r);return h&&Math.abs(h.t-9)<3?add(h.p,o.r,Math.max(t0,r+.35)+tiefer):null},ton=q=>[S.sehne,hash(Math.round(q.w/60),5)<.3?1:0];
  for(const v of[-1,1]){const i=se==='ab'?weit*(v<0?.3:.42):.4,spitze=ort(v*i,se==='ab'?-.2:0);let p=spitze;if(!p)continue;for(const b of[i+(weit+.5-i)*.5,weit+.5]){const q=ort(v*b);if(!q)break;W.stab(w,q,p,r,ton,{S:8,ringe:2});p=q}
   if(se==='ab')/* zurückgeschnellt und ausgefranst */for(const[x,l,t]of[[.3,.55,1],[-.3,.4,2]])W.stab(w,add(spitze,o.E,x),add(add(spitze,o.B,-v*l),o.E,x*1.9),r*.4,()=>[S.sehne,t],{S:6,ringe:2,spitz:1})}
  if(se==='an'){/* eine Kerbe, der Rest hält noch */const rest=Math.max(.5,1-SE.anteil*.7),p=ort(-.6,r*(1-rest)*.6),q=ort(.6,r*(1-rest)*.6);if(p&&q)W.stab(w,p,q,r*rest,()=>[S.sehne,2],{S:8,ringe:2})}}
 nachbarn(W,s,w,o,weit);
 w.schnitt={n:klaff?'klaffend':'tief',weit,sehne:se,rippen:HA.length};return true}

KD9ART.push({n:'schnitt9a1',passt:(s,W)=>hier(s)&&s.tief>Z.flach,baue:(W,s,w)=>schnitt(W,s,w)});
KD9ART.push({n:'kratzer',passt:s=>hier(s)&&s.tief<=Z.flach,baue:(W,s,w)=>kratzer(W,s,w)});
})();
