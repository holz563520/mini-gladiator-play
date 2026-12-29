// WAS DIE DATEI TUT: KD9a2 (KAMPF3D_FAHRPLAN.md, W1 bis W7): Stichwunden an Arm, Bein und Rumpf: schmaler, tiefer Einstich so breit wie die Klinge, drei Löcher beim Dreizack. Geht die Waffe durch, sitzt auf der anderen Seite eine Austrittswunde: Haut und Fleisch sind nach außen gerissen.
// So geht es: Jede Öffnung ist ein echter Trichter aus Ringen (wulstiger Rand, Haut, Fett, Fleisch, dunkler Grund) in Richtung der Waffe. Beim Durchstich treffen sich beide Trichter in der Mitte des Körpers, der Kanal ist also wirklich durchgehend.
// Ort, Richtung und ob es durchgeht kommen aus der Rechnung (innen.js), die Breite aus schaden-werte.js. Kein Schaden, kein Zufall, keine Uhr, nur Bild.
// Nicht hier: Kopf und Hals (KD9a4), Lunge und Darm (KD9a5, KD9a6), die steckende Waffe (KD9e1, KD9e2).
// ── Für KD9e1, KD9e2 ── w.stich = {lang,weit halbe Öffnung,tief,durch,ein:{ra,p,ri},aus:{ra,p,ri}|null} an der fertigen Wunde, ra = Raum wie W.ort, ri = Richtung der Waffe. w.austritt = die Austrittswunde (eigene Quellen, eigenes Blut, nicht in W.L, damit die Nummern der Spuren stimmen)
(function(){'use strict';const{K,add,sub,dot,kreuz,len,norm,lerp,mal,cl,CY}=F3,{T,TEIL}=KD3PHYSIK,{RUMPF,ROCK,hash,Wunden}=KD9WUNDEN,P=Wunden.prototype;
// ══════ Alle Zahlen ══════ Vorschläge, in Figurenpunkten
const Z=window.KD9A2={breite:1.86/* Gladius, wenn die Spur nichts sagt */,lang:[.55,.5,1.75]/* halbe Länge des Schlitzes: fest, je Punkt Klinge, höchstens */,weit:[.6,.12]/* halbe Weite: fest, je Punkt Klinge */,
 wulst:.34,steil:.62,saum:1.25/* so breit läuft der Rand in die Haut aus */,zinken:2.3/* Abstand beim Dreizack */,
 AUS:{lang:.95,weit:1.3,wulst:.8,riss:.3/* so ungleich ist der Rand gerissen */,fetzen:[1.5,.5]/* Länge, Dicke */,spitze:7/* cm: kommt weniger heraus, ist das Loch kleiner */,klein:.62},
 blutAus:.5/* Anteil des Bluts, der hinten herausläuft */};
// Hand und Hals haben im Netz eigene Achsen (hautVon in grundlage.js rechnet sie in den Raum um). Was dort gebaut wird, muss zurück: ort Punkt, v Richtung
const ACHSE=kn=>kn===K.handR||kn===K.handL?{ort:p=>[p[0],p[1]-14,p[2]],v:n=>n}:kn===K.hals?{ort:p=>[p[0],CY-3-p[1],p[2]+.6],v:n=>[n[0],-n[1],n[2]]}:{ort:p=>p,v:n=>n};
const art=t=>TEIL[t].replace(/[RL]$/,''),N=20,hals=s=>s.t===T.brust&&s.p[1]<-5.2&&Math.abs(s.p[0])<4;
// ══════ Womit? ══════ Die Spur kennt nur Ort und Tiefe. Breite der Klinge und Lage der Schneide merkt sich hier die Spur beim Treffer, gerechnet wird damit nichts
{const alt=KD4SCHADEN.treffer;KD4SCHADEN.treffer=function(I,ziel,h,...x){const r=alt.call(this,I,ziel,h,...x),s=r&&r.spur;if(s&&s.art==='stich'){const Q=KD4SCHADENWERTE,w=Q.WAFFEN[h.waffe]?.st[h.stelle],pt=Q.KOERPER.punkt;if(w)s.stich9={breite:w.breite/pt,zinken:h.waffe==='trident'?3:1,rest:s.durch?Math.max(0,(r.tiefe||0)-s.tief*pt):0,quer:r.ort&&r.ort.t===s.t?r.ort.kante:null}}return r}}
// ══════ Lage ══════
const UNTER={};for(const s of['R','L']){UNTER[T['schenkel'+s]]=[T['wade'+s],15.2];UNTER[T['oberarm'+s]]=[T['unterarm'+s],14]}
const name=(ra,p)=>ra===RUMPF?(p[1]<-31?'brust':'becken'):TEIL[ra],welt=(L,ra,p)=>{const n=name(ra,p);return add(mal(L.R[n],p),L.O[n])},in_=(L,n,w)=>{const d=sub(w,L.O[n]);return L.R[n].map(a=>dot(a,d))},dreh=(L,n,v)=>L.R[n].map(a=>dot(a,v));
// Am Knie und Ellbogen rechnet innen.js noch am oberen Glied, gemalt ist dort schon das untere (wie kd9a1.js)
const amGlied=(s,L)=>{const u=UNTER[s.t];if(!u||s.p[1]<u[1]-.6||!L)return s;const a=TEIL[s.t],b=TEIL[u[0]],q=s.stich9;return{...s,t:u[0],p:in_(L,b,add(mal(L.R[a],s.p),L.O[a])),ri:dreh(L,b,mal(L.R[a],s.ri)),stich9:q&&{...q,quer:q.quer&&dreh(L,b,mal(L.R[a],q.quer))}}};
// ══════ Eine Öffnung ══════ o: {ra,h Treffer der Haut,r Richtung in den Körper,E Schneide,l,b halbe Länge und Weite,T Tiefe,aus}
function trichter(W,w,o){const{ra,h,E,aus}=o,S=W.S,n=h.n,c=h.p,st=-dot(o.r,n),r=st<Z.steil?norm(add(o.r,n,st-Z.steil*Math.sqrt((1-st*st)/(1-Z.steil**2)))):o.r/* streift sie nur, führt der Trichter trotzdem in den Körper */,rn=dot(r,n),flach=v=>{/* längs der Waffe auf die Haut gelegt: Ein schräger Stich reißt länger auf */const q=add(v,r,-dot(v,n)/rn),k=len(q);return k>1.45?q.map(x=>x*1.45/k):q},X=flach(E),Y=flach(kreuz(r,E)),A=Z.AUS,kl=W.klasse(W.nah(ra,c,1.2)[0]?.q),hart=kl==='leder'||kl==='blech',nr=w.nr*31+(aus?7:0)+(o.z||0)*5,wulst=(aus?A.wulst:Z.wulst)*(hart?aus?.8:.3:1);
 const rand=[...Array(N)].map((_,j)=>{const f=j/N*2*Math.PI,co=Math.cos(f),si=Math.sin(f),k=aus?1+A.riss*Math.sin(f*2.0+nr)*Math.cos(f*3+nr*2)+A.riss*(hash(j>>1,nr)-.5):1+.12*(hash(j,nr)-.5);return{x:co*o.l*k,y:si*Math.pow(Math.abs(si),aus?.1:.45)*o.b*k,co,si,h:wulst*(aus?.45+.9*hash(j>>1,nr+3):.8+.4*hash(j,nr+3))}});
 // Wo die Haut neben dem Loch wirklich liegt
 const haut=(x,y)=>{let p0,u;for(const k of[1,.8,.6,.4]){/* neben dem Glied ist nichts: dann bis an seinen Rand */p0=add(add(c,X,x*k),Y,y*k);u=W.strahl(ra,add(p0,n,2.5),n.map(v=>-v));if(u&&Math.abs(u.t-2.5)<2.4)break;u=null}return u?{p:u.p,n:norm(add(u.n,n)),f:u.f,stoff:u.stoff,...(u.kn===h.kn&&u.k2===h.k2?{w:u.w}:{})}:{p:add(p0,n,-.9),n,f:h.f,stoff:h.stoff}};
 const Q=rand.map(q=>({...q,i:haut(q.x,q.y),a:haut(q.x+q.co*Z.saum,q.y+q.si*Z.saum)}));Q.push(Q[0]);
 const Tm=o.T,F=KD9WERTE.fett,fett=hart?.12:Math.min(F[2],F[0]+F[1]*(W.m.g?.fat??14))*(/schenkel|becken/.test(name(ra,c))?.8:.5),t1=Math.min(.35,Tm*.25),t2=Math.min(t1+fett,Tm*.5);
 const ausen=(k,hoch)=>Q.map(q=>{const p=lerp(q.i.p,q.a.p,k),nn=norm(lerp(q.i.n,q.a.n,k));return{p:add(p,nn,hoch<0?hoch:hoch*q.h),n:nn,f:lerp(q.i.f,q.a.f,k),w:q.i.w}}),tief=(k,d)=>Q.map(q=>({p:add(add(c,sub(q.i.p,c),k),r,d),f:h.f}));
 const R=[ausen(1,-.3),ausen(.55,.5),ausen(.18,1),ausen(0,.8),tief(.95,t1),tief(.88,t2),tief(.8,lerp([t2],[Tm],.3)[0]),tief(.6,Tm*.75),tief(.05,Tm)];
 // Farben: Der Rand ist wund, innen geht es schnell ins Dunkle. Nach außen gerissenes Fleisch ist hell
 const knochen=o.knochen&&!o.durch,tuch=kl==='tuch'?S['voll'+h.stoff[0]]:0;const v0=w.innen.length,AX=ACHSE(h.kn),stab=(a,b,...x)=>W.stab(w,AX.ort(a),AX.ort(b),...x);
 W.mulde(w,R.map(q=>q.map(e=>({...e,p:AX.ort(e.p),...(e.n?{n:AX.v(e.n)}:{})}))),(z,a,p)=>{const j=Math.round(a*N)%N,hs=Q[j].a.stoff;if(hart&&z<3.6)return[h.stoff[0],z<1.4?(h.stoff[1]>15?1:h.stoff[1]):2];if(z<.75)return tuch?[tuch,1]:[hs[0],hs[1]>15?0:hs[1]];if(z<1.5)return tuch?[tuch,2]:[S.rand,aus&&hash(j>>1,nr+5)<.5?1:0];if(z<3.4)return aus?[S.fleisch,hash(j>>1,nr+6)<.45?0:1]:[S.fleisch,z<2.4?1:2];
  if(z<4.1)return[S.rand,2];if(z<5&&!aus&&!hart)return fett>.3&&hash(j,nr+8)<.3?[S.fett,2]:[S.fleisch,2];if(z<5.3)return[S.fleisch,aus&&hash(j,nr+9)<.4?1:2];if(knochen&&z>7.2)return[S.knochen,2];return[S.tief,z<6.2?1:2]},{fein:[0,1,1,1,1,1,1,1,1]});
 if(h.kn===K.handR||h.kn===K.handL)for(const e of w.innen.slice(v0))e.p=add(e.p,[0,14,0]);else if(h.kn===K.hals)for(const e of w.innen.slice(v0))e.p=[e.p[0],CY-3-e.p[1],e.p[2]-.6];
 // Der Grund bleibt immer dunkel, das Blut füllt nur die Wände: Sonst ist im Punktraster kein Loch mehr zu sehen
 w.innen=w.innen.filter((e,i)=>i<v0||e.z<5.6);for(const e of w.innen.slice(v0))if(e.z>=3.8)e.tiefe=cl((e.z-3.4)/2.4,0,1);
 // Haut weg über dem Trichter, der Rand liegt darüber
 const xx=dot(X,X),yy=dot(Y,Y),ab=p=>{const d=sub(p,c),t=dot(d,n);if(t>1.8||t<(ra===RUMPF?-3.4:-2.2))return null;const x=dot(d,X)/xx,y=dot(d,Y)/yy,f=(Math.atan2(y,x)/2/Math.PI+1)%1*N,j=f|0,g=f-j,A1=Q[j%N],B1=Q[(j+1)%N];/* Winkel nur ungefähr, darum an der Kante gemessen */let m=1e9,drin=false;for(let i=0;i<N;i++){const u=Q[i],v=Q[i+1],ex=v.x-u.x,ey=v.y-u.y,s=cl(((x-u.x)*ex+(y-u.y)*ey)/(ex*ex+ey*ey||1),0,1);m=Math.min(m,Math.hypot(x-u.x-ex*s,y-u.y-ey*s));if(u.y>y!==v.y>y&&x<ex*(y-u.y)/(ey||1e-9)+u.x)drin=!drin}return drin?-m:m};
 W.loch(ra,p=>{if(len(sub(p,c))>6)return false;const d=ab(p);return d!=null&&d<.45});for(const e of W.haut.punkte(ra).L){if(len(sub(e.p,c))>6)continue;const d=ab(e.p);if(d!=null&&d>.7&&d<Z.saum+.75)w.rand.push(e)}
 // Fetzen und Splitter, die die Waffe mit herausgerissen hat
 if(aus&&!hart){for(let i=0;i<3;i++){const q=Q[Math.floor((i+hash(i,nr+11)*.7)/3*N)%N],ri=norm(add(add(n,sub(q.i.p,c),.38),W.g9||[0,0,0],.3));stab(add(q.i.p,n,-.15),add(q.i.p,ri,A.fetzen[0]*(.7+.6*hash(i,nr+12))),A.fetzen[1],()=>[S.fleisch,i===1?0:1],{S:6,ringe:3,spitz:1})}
  if(o.knochen){const q=Q[Math.floor(hash(3,nr)*N)];stab(add(lerp(c,q.i.p,.8),n,-.6),add(add(q.i.p,n,.75),sub(q.i.p,c),.35),.5,()=>[S.knochen,1],{S:6,ringe:3,spitz:1})}}}
// ══════ Wo kommt sie heraus? ══════ Weg der Waffe in der Welt, dann von außen zurück auf die gemalte Haut, zuerst am selben Teil
function andereSeite(W,s,ra,h,r,L){const gut=(x,k,o)=>x&&dot(x.n,k)>.2&&W.klasse&&x.t<11?{ra:o,h:x,r:k}:null,selb=gut(W.strahl(ra,add(h.p,r,h.aus-h.t+3),r.map(v=>-v)),r,ra);if(selb&&len(sub(selb.h.p,h.p))>1.6&&Math.abs(len(sub(selb.h.p,h.p))-s.tief)<5)return selb;if(!L)return selb;
 const n=TEIL[s.t],ww=mal(L.R[n],norm(s.ri)),Q=add(add(mal(L.R[n],s.p),L.O[n]),ww,s.tief);let b=null,bd=4;for(const o of[RUMPF,...['R','L'].flatMap(v=>['oberarm','unterarm','schenkel','wade'].map(g=>T[g+v]))]){if(o===ra)continue;let k=o===RUMPF?'becken':TEIL[o],q=in_(L,k,Q);if(o===RUMPF&&q[1]<-31){k='brust';q=in_(L,k,Q)}const ri=dreh(L,k,ww),x=gut(W.strahl(o,add(q,ri,6),ri.map(v=>-v)),ri,o);if(x&&Math.abs(x.h.t-6)<bd){bd=Math.abs(x.h.t-6);b=x}}return b||selb}
// Liegen beide Öffnungen fast aufeinander, ist es nur ein Streifstich: ein Loch, kein Durchstich
const durchstich=(X,ra,h,l)=>X&&X.ra===ra&&(len(sub(X.h.p,h.p))<l*2+.9||dot(X.h.n,h.n)>0)?null:X;
// Spur an einem Ort des Raums, wie innen.js sie schriebe
const spurAn=(s,ra,p,ri)=>{const n=name(ra,p);return{...s,t:T[n],p:ra===RUMPF?add(p,[0,n==='brust'?-CY:30,0]):p,ri,kante:null}};
// Am Gelenk steckt das nächste Glied in diesem: Was davon im Loch läge, fehlt dort
const NACH={oberarm:['unterarm'],unterarm:['oberarm'],schenkel:['wade'],wade:['schenkel','fuss']};
function nachbarn(W,L,ra,h,r,l,T0){if(!L||ra>=RUMPF)return;const g=art(ra),G=TEIL[ra].slice(-1);for(const m of NACH[g]||[])W.loch(T[m+G],p=>{const d=sub(in_(L,TEIL[ra],add(mal(L.R[m+G],p),L.O[m+G])),h.p),t=dot(d,r);return t>-1.4&&t<T0+.4&&len(add(d,r,-t))<l})}
// ══════ Stoff davor ══════ Der Rock hat dort ein Loch, wo die Waffe durch das Tuch ging, wie es beim Treffer hing
function rock(W,w,L,ra,h,r,l){const p0=h.p;if(!L||!(ra===RUMPF?p0[1]>-32:/^schenkel/.test(TEIL[ra])))return;const n=name(ra,p0),g=norm(L.R[n].map(x=>x[1])),LI=[];
 for(const q of W.haut.punkte(ROCK).L){if(Math.hypot(q.p[0],q.p[2])<.5)continue;const d=sub(in_(L,n,W.wo(L,q)),p0),t=dot(d,r);if(t>1.5||t<-9)continue;const v=add(d,r,-t),u=dot(v,g),k=len(v);LI.push([Math.max(0,len(add(v,g,-u*(u>0?.4:0)))-l*.7),q]);if(k<l*.85+.3*hash(q.q>>1,5)){W.n.tb[q.q*4+3]=0;W.merk(q.q)}}
 if(!LI.some(([x])=>x<1.5))return;w.rock={L:LI,R:0};if(ra===RUMPF)return;
 // chip.js lässt den Schenkel über dem Saum weg, durch das Loch muss man ihn aber sehen
 const saum=W.m.B.rock.bis-(W.m.nackt?.4:.9)-W.m.B.rock.schlitz,frei=p0[1]-29.4-l-1.6;if(frei<saum){W.netz.saumHoch=Math.max(W.netz.saumHoch||0,saum-frei);W.figur.rockWeit=1}}
// ══════ Die Wunde ══════
function baue(W,s0,w){const L=w.rockL,s=amGlied(s0,L),o=W.ort(s),q=s.stich9||{breite:Z.breite,zinken:1,rest:20},trifft=v=>{const h=W.strahl(o.ra,add(add(o.O,o.r,-9),v),o.r);return h&&Math.abs(h.t-9)<6&&dot(h.n,o.r)<-.2?h:null};
 // Streift sie den Rand des gemalten Glieds, zählt die nächste Stelle, an der wirklich Haut ist
 let h=trifft([0,0,0]);for(let d=.5;d<3&&!h;d+=.5)for(let i=0;i<8&&!h;i++){const a=i*Math.PI/4;h=trifft(add(o.E.map(v=>v*Math.cos(a)*d),o.B,Math.sin(a)*d))}if(!h)return false;
 // Lage der Schneide: aus dem Treffer, sonst liegt die Klinge quer, je Stich ein wenig anders geneigt
 const r=o.r;let E=q.quer&&add(q.quer,r,-dot(q.quer,r));if(!E||len(E)<.35){const a=(hash(s.nr|0,41)-.5)*1.2;E=add(o.E.map(v=>v*Math.sin(a)),o.B,Math.cos(a));E=Math.abs(o.B[1])<Math.abs(o.E[1])?E:add(o.B.map(v=>v*Math.sin(a)),o.E,Math.cos(a))}E=norm(E);
 const drei=q.zinken>1,br=drei?.7:q.breite,l=Math.min(Z.lang[2],Z.lang[0]+Z.lang[1]*br),b=Math.min(l*.9,Z.weit[0]+Z.weit[1]*br);w.s=s;w.h=h;w.O=h.p;
 const knochen=(s0.folgt||[]).some(n=>/^(oberarm|unterarm|schenkel|wade|knie|rippen|brustbein|becken|lendenwirbel|brustwirbel|schluesselbein)/.test(n));
 const X=durchstich(s.durch?andereSeite(W,s,o.ra,h,r,L):null,o.ra,h,l),dick=Math.max(1.2,h.aus-h.t),selb=X&&X.ra===o.ra,D=selb?len(sub(X.h.p,h.p)):dick,tief=X?Math.max(1,D*.5):cl(s.tief,.9,Math.max(.9,dick-1.1));w.tief=tief;
 if(L)W.g9=L.R[name(o.ra,h.p)].map(a=>a[1]);
 const loecher=(ww,c,ri,ra,masse,aus)=>{for(const z of drei?[-1,0,1]:[0]){let hz=c;if(z){const p=add(c.p,E,z*Z.zinken),x=W.strahl(ra,add(p,ri,-7),ri);if(!x||Math.abs(x.t-7)>3||dot(x.n,ri)>-.2)continue;hz=x}trichter(W,ww,{ra,h:hz,r:ri,E,...masse,knochen,durch:!!X,aus,z})}};
 loecher(w,h,r,o.ra,{l,b,T:tief},false);nachbarn(W,L,o.ra,h,r,l,tief);rock(W,w,L,o.ra,h,r,l+(drei?Z.zinken:0));
 if(X){const A=Z.AUS,k=A.klein+(1-A.klein)*cl(q.rest/A.spitze,0,1),ri=X.r.map(v=>-v),v={s:spurAn(s,X.ra,X.h.p,ri),h:X.h,O:X.h.p,innen:[],rand:[],quellen:[],gefuellt:0,voll:0,menge:0,g:null,fluss:0,nr:w.nr,echt:true,an:W.zeit};
  // Schneide am anderen Teil: Richtung über die Welt mitnehmen
  if(!selb&&L)E=dreh(L,name(X.ra,X.h.p),mal(L.R[TEIL[s.t]],E));const la=l*A.lang*k,ba=Math.min(la*1.05,b*A.weit*k),Ta=selb?D*.5:Math.max(1,Math.min(4,(X.h.aus-X.h.t)*.5));
  loecher(v,X.h,ri,X.ra,{l:la,b:ba,T:Ta},true);nachbarn(W,L,X.ra,X.h,ri,la,Ta);rock(W,v,L,X.ra,X.h,ri,la+(drei?Z.zinken:0));w.austritt=v;schuetze(W)}
 w.stich={lang:l,weit:b,tief:s.tief,durch:!!X,ein:{ra:o.ra,p:h.p,ri:r},aus:X?{ra:X.ra,p:X.h.p,ri:X.r}:null};return true}
KD9ART.push({n:'stich9a2',passt:s=>s.art==='stich'&&s.t!==T.kopf&&!hals(s),baue});
// ══════ Blut hinten ══════ Die Austrittswunde füllt sich und läuft wie jede andere über, von demselben Blut: Was hinten kommt, fehlt vorn
// Rand der Austrittswunde vor Blut schützen wie bei jeder Wunde (KD9d1 kennt nur W.L)
function schuetze(W){if(W.quellen9a2)return;W.quellen9a2=true;const alt=W.quellen;W.quellen=function(w){alt.call(this,w);if(this.schutz)for(const{austritt:v}of this.L)for(const e of v&&v.rand9||[])if(v.quellen.every((q,i)=>len(sub(q.p,e.p))>1.5-.4*i))this.schutz.add(e.q)}}
const schritt0=P.schritt;P.schritt=function(dt,L,I,fluss){schritt0.call(this,dt,L,I,fluss);if(!this.quellen9a2)return;for(const w of this.L){const v=w.austritt;if(!v)continue;if(w.fort){w.austritt=null;continue}const o=w.fluss*Z.blutAus,takt=.45+1.1*Math.max(0,Math.sin(this.ph||0)),g=norm(L.R[name(v.raum??=this.ort(v.s).ra,v.O)].map(a=>a[1]));v.fluss=o;v.menge+=o*dt;v.voll+=o*dt*takt;w.voll-=o*dt*takt;
 if(!v.g||dot(v.g,g)<.93){v.g=g;this.quellen(v);this.quellen(w);v.neu=true}const f=cl(v.menge/.35,0,1),stufe=Math.floor(f*10)/10;if(stufe!==v.gefuellt||v.neu){v.gefuellt=stufe;v.neu=false;this.fuelle(v)}this.austritt(v,L,f);if(v.rock)this.saug(v)}};
})();
