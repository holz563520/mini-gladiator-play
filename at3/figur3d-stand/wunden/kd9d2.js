// WAS DIE DATEI TUT: KD9d2 (KAMPF3D_FAHRPLAN.md, W5 und W6): Ist eine Schlagader offen (Hals, Achsel, Arm, Leiste, Kniekehle oder ein Stumpf), spritzt es im Takt des Herzens. Druck, Puls und Menge kommen aus innen.js: Mit dem Blutverlust werden die Stöße niedriger und schneller, zuletzt quillt es nur noch. Liegt die eigene Hand darauf, bricht der Strahl zusammen und es drückt zwischen den Fingern durch.
// KD4c1-3: Aus einer Vene (Drosselvene, Hohlvene) spritzt nichts, ihr Blut läuft dunkler. Aus der Hauptschlagader kommt nur ein Teil heraus, der Rest bleibt innen.
// Jeder Tropfen fliegt für sich: Druckhöhe → Tempo, dazu das Tempo des Körpers, dann nur noch Schwerkraft. Er landet im Sand oder auf dem eigenen Körper und läuft dort weiter (kd9d1.js). Was spritzt, läuft nicht auch noch aus der Wunde. Keine Uhr, kein Zufall, kein Schaden, nur Bild.
// Läuft von selbst mit W.schritt(dt,L,I). Ohne I (nur fluss) gibt es keinen Strahl, denn ob eine Ader offen ist, weiß nur innen.js.
// ── Für KD9d3 (Sand), KD9d4 (Gegner) und alle, die malen ──
//   W.flug = Tropfen in der Luft [{p,v Welt, m Prozent Blut, t Alter}]. KD9d4: wer im Weg steht, bekommt B.blutAuf(LB,q.p,…) und der Tropfen q.t=1e9 (verschwindet)
//   W.tropfen bekommt, was im Sand ankommt: wie bei KD9d1 {p,r,m}, dazu da:true (liegt schon am Boden, nicht noch einmal fallen lassen) und v (Richtung des Aufpralls)
//   W.flugpunkte((x,y,z,ton)=>…) = alle Bildpunkte der Tropfen in der Welt, schnelle als kurzer Strich, dicke zwei Punkte hoch; ton 0 dunkel, 1 hell · w.strahl = {p,ri,hoehe,zu} Stand des Strahls dieser Wunde oder null (zu = 0..1 Hand darauf)
//   Eine neue Wundform darf w.strahlOrt={ra,p,n} setzen (ruhende Figur; w.austritt gehört KD9a2), sonst sucht sich der Strahl die Stelle selbst: wo die Ader den Schnitt kreuzt
(function(){'use strict';const{CY,add,sub,dot,len,norm,lerp,mal,cl,glatt}=F3,{T,TEIL}=KD3PHYSIK,{RUMPF,KOPF,hash,Wunden}=KD9WUNDEN,P=Wunden.prototype;
// ══════ Zahlen ══════ Vorschläge, in Figurenpunkten und Sekunden
const Z=window.KD9SPRITZ={
 hoehe:{halsader:34,hauptschlagader:26,bauchschlagader:26,pulsader:15,achselader:27,armader:23,leistenader:33,kniekehle:20,ua:27,fa:20,h:14,t:32,sh:21,f:14,neck:36}/* so hoch stiege der Strahl bei vollem Druck senkrecht */,
 grund:.2/* Druck zwischen zwei Schlägen, Anteil am Stoß */,kippt:2.4/* darunter ist es kein Strahl mehr, es quillt */,anteil:.72/* so viel vom Aderblut spritzt, der Rest läuft */,
 dichte:[55,9,150]/* Tropfen je Sekunde: fest, je Prozent Blut, höchstens */,streut:[.035,.11]/* seitliches Tempo, Anteil: voller und schwacher Druck */,zugleich:130,
 hand:[4.2,8.5]/* Abstand der Hand: liegt auf, wirkt nicht mehr */,durch:.3/* so viel Höhe bleibt unter der Hand */,sickert:.22/* so viel spritzt dann noch */,koerper:6/* so viele Tropfen je Schritt dürfen den eigenen Körper treffen */};
// Wohin das Blut in der Ader fließt: Der Strahl kippt mit. In der Halsader hinauf, sonst vom Rumpf weg
const FLUSS={halsader:-1},VENE=/vene/,SEVER=/^[lr]?(ua|fa|h|t|sh|f|neck)$/;
// Druckwelle eines Herzschlags, u = 0..1: steil hinauf, langsam ab
const welle=u=>u<.16?glatt(u/.16):Math.exp(-(u-.16)*4.2);
let MITTEL=0;for(let i=0;i<200;i++)MITTEL+=Math.sqrt(Z.grund+(1-Z.grund)*welle(i/200))/200;
const raumOrt=(t,p)=>t===T.kopf?p:t===T.brust?add(p,[0,CY,0]):t===T.becken?add(p,[0,-30,0]):p,raum=t=>t===T.kopf?KOPF:t===T.brust||t===T.becken?RUMPF:t;
// ══════ Wo und wohin? ══════ einmal je Wunde, in der ruhenden Figur
function stelle(W,w,I,q){const o=W.ort(w.s),st=q.kind==='sever'&&(W.stuempfe||[]).find(x=>x.w===w);if(w.strahlOrt)return{ra:w.strahlOrt.ra??o.ra,p:w.strahlOrt.p,ri:norm(w.strahlOrt.n)};const da=w.stich?.aus;if(da)return{ra:da.ra,p:da.p,ri:norm(da.ri)};/* Durchstich (KD9a2): Es spritzt aus der Austrittswunde nach außen */if(st)return{ra:o.ra,p:add(st.S.C,st.S.N,1.2),ri:st.S.N};
 const h=W.strahl(o.ra,add(o.O,o.r,-9),o.r),haut=w.h?.p||(h&&Math.abs(h.t-9)<7?h.p:o.O),n=w.h?.n||h?.n||o.r.map(v=>-v);let p=haut,ri=norm(add(n,o.r,-.8));const s=I.B.L.find(x=>x.n===q.struktur);
 if(s&&raum(s.t)===o.ra){const a=raumOrt(s.t,s.a),b=raumOrt(s.t,s.b),da=dot(sub(a,haut),o.B),db=dot(sub(b,haut),o.B),A=lerp(a,b,Math.abs(da-db)<.01?.5:cl(da/(da-db),0,1));/* Ader im Schnitt */p=add(haut,o.E,cl(dot(sub(A,haut),o.E),-o.hl*.6,o.hl*.6));const u=W.strahl(o.ra,add(p,o.r,-6),o.r);if(u&&Math.abs(u.t-6)<4)p=u.p;ri=norm(add(ri,norm(sub(b,a)),.4*(FLUSS[s.grund]||1)))}
 return{ra:o.ra,p,ri}}
const name=(ra,p)=>ra===KOPF?'kopf':ra===RUMPF?p[1]<-31?'brust':'becken':TEIL[ra],ort=(L,ra,p)=>{const n=name(ra,p);return add(mal(L.R[n],p),L.O[n])},dreh=(L,ra,p,v)=>mal(L.R[name(ra,p)],v);
// ══════ Liegt eine eigene Hand darauf? ══════
const HAND=[0,15.2,0];
function hand(W,L,I,p){let b=0,wo=null;for(const s of['R','L']){const v=s==='R'?'r':'l';if(I.ab.some(x=>x===v+'h'||x===v+'fa'||x===v+'ua'))continue;const n='unterarm'+s,q=add(mal(L.R[n],HAND),L.O[n]),k=1-glatt((len(sub(q,p))-Z.hand[0])/(Z.hand[1]-Z.hand[0]));if(k>b){b=k;wo=q}}return[b,wo]}
// ══════ Der eigene Körper als Kapseln ══════ grobe Vorprüfung, den genauen Punkt sucht W.blutAuf
const KAPSEL=[['kopf',[0,-4,0],[0,2,0],7],['brust',[0,CY-3,0],[0,CY+7,0],7],['becken',[0,-37,0],[0,-29,0],6.5]]/* Orte in der ruhenden Figur */;for(const s of['R','L'])KAPSEL.push(['oberarm'+s,[0,1,0],[0,12,0],3.4],['unterarm'+s,[0,0,0],[0,15,0],3],['schenkel'+s,[0,0,0],[0,15,0],4.4],['wade'+s,[0,0,0],[0,13,0],3.4]);
const kapseln=L=>L.kapsel9??=KAPSEL.map(([n,a,b,r])=>{const A=add(mal(L.R[n],a),L.O[n]),u=sub(add(mal(L.R[n],b),L.O[n]),A);return[A,u,dot(u,u),r]}),drin=(L,p)=>{for(const[a,u,uu,r]of kapseln(L)){const x=p[0]-a[0],y=p[1]-a[1],z=p[2]-a[2],f=cl((x*u[0]+y*u[1]+z*u[2])/uu,0,1),i=x-u[0]*f,j=y-u[1]*f,k=z-u[2]*f;if(i*i+j*j+k*k<r*r)return true}return false};

// ══════ Je Schritt ══════
const schritt0=P.schritt;P.schritt=function(dt,L,I,fluss){this.flug??=[];if(I&&I.wunden.length){/* wie viel Aderblut fließt gerade je Wunde? Dieselbe Rechnung wie in grundlage.js */const KR=I.WERTE.kreislauf,eil=1+KR.pulsBlutung*(I.puls-KR.puls[0])/120,M=this.adern9=new Map(),VE=new Map();
  for(const q of I.wunden){if(VENE.test(q.struktur||'')&&q.rate)VE.set(q.spur,(VE.get(q.spur)||0)+q.rate*q.aussen*Math.exp(-q.alter/q.gerinnt));const sv=q.kind==='sever';if(!sv&&!/ader|kniekehle/.test(q.struktur||''))continue;const f=q.rate*q.aussen*Math.exp(-q.alter/q.gerinnt)*I.druck*eil*(q.verband?KR.verband:I.halt&&I.halt.teil===q.teil?KR.zudruecken:1),a=M.get(q.spur);if(!a||f>a.f)M.set(q.spur,{f:f+(a?.f||0),q});else a.f+=f}
  this.venen9=null;for(const[n,f]of VE){let a=0;for(const q of I.wunden)if(q.spur===n&&/ader|kniekehle/.test(q.struktur||''))a+=q.rate*q.aussen*Math.exp(-q.alter/q.gerinnt);if(f>a)(this.venen9??=new Set()).add(n)}/* mehr Vene als Schlagader: diese Wunde läuft dunkel */}else this.adern9=this.venen9=null;
 this.I9=I;schritt0.call(this,dt,L,I,fluss);if(this.adern9)for(const w of this.L)this.spritze(dt,L,I,w);if(this.flug.length)this.fliege(dt,L)};
P.spritze=function(dt,L,I,w){const A=this.adern9.get(w.nr);w.strahl=null;if(!A||w.fort||A.q.verband||I.druck<.02)return;const q=A.q,grund=(q.struktur||'').replace(/[RL]$/,'')||q.teil.replace(/^[lr](?=ua|fa|h|t|sh|f)/,''),S=w.quelle9&&w.quelle9.q===q?w.quelle9:(w.quelle9={q,...stelle(this,w,I,q),nr:w.nr*31+7,z:0,rest:0}),p=ort(L,S.ra,S.p),v0=S.alt?sub(p,S.alt).map(x=>x/dt):[0,0,0],tempo=len(v0);S.alt=p;
 const u=((this.ph/6.283)%1+1)%1;if(u<(S.u??1))S.schlag=(S.schlag||0)+1;S.u=u;
 const druck=Z.grund+(1-Z.grund)*welle(u),[zu,wo]=hand(this,L,I,p),voll=(Z.hoehe[grund]||16)*(q.kind==='sever'?1:.7+.3*cl(q.x,0,1))/* nur angeritzt: niedriger */*(q.verband?.2:1),hoehe=voll*I.druck*druck*(1-(1-Z.durch)*zu);
 let ri=dreh(L,S.ra,S.p,S.ri);w.strahl={p,ri,hoehe,zu};
 // Unter der Hand sucht sich das Blut einen Weg, und die Hand wird rot
 if(zu>.5&&wo&&(S.rot=(S.rot||0)+dt*(.6+A.f))>.3){S.rot=0;const j=S.z++,n='unterarm'+(sub(wo,L.O.unterarmR).every((x,i)=>Math.abs(x-mal(L.R.unterarmR,HAND)[i])<1e-6)?'R':'L'),ra=T[n],q=add(HAND,[(hash(j,14)-.5)*4,(hash(j,15)-.7)*5,(hash(j,16)-.5)*4]),e=this.dran(ra,q,3.2);if(e)this.netze(e,.75)}
 const kraft=glatt((hoehe-Z.kippt*.6)/(Z.kippt*.8));if(kraft<=0)return;
 const menge=A.f*dt*Z.anteil*kraft*(1-(1-Z.sickert)*zu)*Math.sqrt(druck)/MITTEL;w.voll=Math.max(-.4,w.voll-menge);S.menge=(S.menge||0)+menge;
 S.rest+=dt*Math.min(Z.dichte[2],Z.dichte[0]+Z.dichte[1]*A.f)*Math.sqrt(druck)/MITTEL*kraft*(1-.8*zu)*(this.einfach?.35:1);const n=Math.floor(S.rest);if(!n)return;S.rest-=n;const je=S.menge/n;S.menge=0;
 const g=KD9BLUT.fall,v=Math.sqrt(2*g*hoehe),X=norm(F3.kreuz(ri,Math.abs(ri[1])<.9?[0,1,0]:[1,0,0])),Y=F3.kreuz(ri,X),schw=1-cl(hoehe/voll,0,1),b=S.nr+S.schlag*5,mit=tempo<130?1:0;
 // jeder Schlag zielt ein wenig anders, unter der Hand drückt es seitlich zwischen den Fingern durch
 const a1=hash(b,1)*6.283,k1=.07*hash(b,2);ri=norm(add(add(ri,X,Math.cos(a1)*k1),Y,Math.sin(a1)*k1));
 for(let i=0;i<n&&this.flug.length<Z.zugleich;i++){const c=S.nr*977+S.z++,w1=hash(c,3)*6.283,r1=Math.sqrt(hash(c,4))*lerp2(Z.streut,schw);let d;if(hash(c,6)<zu){/* fünf Ritzen, die sich von Schlag zu Schlag verschieben */const f=Math.floor(hash(c,7)*5)*1.257+hash(b,8)*1.2+(hash(c,11)-.5)*.8;d=norm(add(add(ri.map(x=>x*(.15+.8*hash(c,12))),X,Math.cos(f)),Y,Math.sin(f))).map(x=>x*(.45+.55*hash(c,13)))}else d=add(add(ri,X,Math.cos(w1)*r1),Y,Math.sin(w1)*r1);
  const t=(i+hash(c,5))/n*dt,k=v*(.93+.1*hash(c,9)),V=[0,1,2].map(j=>d[j]*k+v0[j]*mit);this.flug.push({p:add(p,V,t),v:V,m:je,t:0,grob:hash(c,10)<.42,r:S.ra})}};
const lerp2=([a,b],t)=>a+(b-a)*t;
P.fliege=function(dt,L){const F=this.flug,g=KD9BLUT.fall;let noch=Z.koerper;for(let i=F.length-1;i>=0;i--){const q=F[i];q.t+=dt;let weg=q.t>4;if(!weg){const y0=q.p[1];q.p=[q.p[0]+q.v[0]*dt,y0+(q.v[1]+.5*g*dt)*dt,q.p[2]+q.v[2]*dt];q.v=[q.v[0],q.v[1]+g*dt,q.v[2]];
   if(q.p[1]>=0){const f=q.p[1]>y0?cl(-y0/(q.p[1]-y0),0,1):1,b=1-f;if(this.tropfen.length<60)this.tropfen.push({p:[q.p[0]-q.v[0]*dt*b,0,q.p[2]-q.v[2]*dt*b],r:q.r,m:q.m/KD9WERTE.tropfen,v:q.v,da:true});weg=true}
   else if(q.t>.09&&noch&&drin(L,q.p)&&this.laeufer.length<KD9BLUT.zugleich){noch--;if(this.blutAuf(L,q.p,{dick:.45,menge:1.2}))weg=true}}
  if(weg){F[i]=F[F.length-1];F.pop()}}};
// ══════ Dunkles Blut aus Venen ══════ gemerkt wird je Punkt der Haut, woher das Blut kam. Stoff und Trocknen bleiben wie in kd9d1.js
const starte0=P.starte,ton0=KD9BLUT.ton;P.starte=function(e,rest,dick,w=null){this.von9=w;return starte0.call(this,e,rest,dick,w)};
KD9BLUT.ton=(W,q,alter,k)=>{const t=ton0(W,q,alter,k);if(!alter){if(W.venen9&&W.von9&&W.venen9.has(W.von9.nr))(W.dunkel9??=new Set()).add(q);else if(W.dunkel9)W.dunkel9.delete(q)}return W.dunkel9&&W.dunkel9.has(q)&&t[0]===W.S.blut?[t[0],3]:t};
// ══════ Malen ══════ ein Tropfen ist ein Punkt, schnelle ziehen einen kurzen Strich nach
P.flugpunkte=function(f){for(const q of this.flug||[]){const l=len(q.v),dick=q.grob||q.t<.1/* an der Wunde ist der Strahl noch ein Stück */,n=dick?l>95?3:2:l>120?2:1;for(let i=0;i<n;i++){const s=Math.min(i*.95/l,q.t),x=q.p[0]-q.v[0]*s,y=q.p[1]-q.v[1]*s,z=q.p[2]-q.v[2]*s;f(x,y,z,q.grob&&i?0:1);if(dick&&i<2)f(x,y+1,z,0)}}};
// Wer den Mann abräumt oder neu zeigt: alles, was in der Luft ist, weg
P.flugWeg=function(){if(this.flug)this.flug.length=0};
})();
