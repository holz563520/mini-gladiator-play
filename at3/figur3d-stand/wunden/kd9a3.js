// WAS DIE DATEI TUT: KD9a3 (KAMPF3D_FAHRPLAN.md, W1 bis W5): Wunden von Keule, Hammer, Faust, Schild und Sturz an Arm, Bein und Rumpf: Quetschung (die Haut schwillt an und wird blau), Platzwunde (über dem Knochen reißt sie auf) und Schürfwunde (schräg gestreift oder über den Sand gerutscht).
// So geht es: Über der getroffenen Haut liegt eine eigene Beule, die wächst. Sie zeigt Punkt für Punkt, was auf der Haut darunter gemalt ist: Blutergüsse, Schürfungen und laufendes Blut stimmen darum von selbst. Bei der Platzwunde ist die Mitte ein echtes Loch mit zackigem Rand.
// Was entsteht, folgt aus der Rechnung (schaden.js, innen.js): Wucht, Fläche der Waffe, Winkel, und wie dicht der Knochen unter der Haut liegt. Ein Sturz macht in der Rechnung keinen Schaden, die Schürfung entsteht dort, wo Knie, Ellbogen, Hüfte oder Schulter wirklich auf den Sand schlagen.
// Nicht hier: Kopf und Hals (KD9a4), offener Bruch (KD9b2 geht vor), Dellen im Blech (KD8h1). Kein Schaden, kein Zufall, keine Uhr, nur Bild.
// Nach dem Bauen steht in w.stumpf = {n:'schuerf'|'prell'|'platz',wucht,hoch,schuerf,knochen} · W.sturz9 = [{n,L Punkte}] Schürfungen vom Sturz
(function(){'use strict';const{K,BREIT,add,sub,dot,kreuz,len,norm,mal,mix,dunkel,reihe,cl,glatt}=F3,{T,TEIL}=KD3PHYSIK,{RUMPF,hash,Wunden}=KD9WUNDEN,P=Wunden.prototype;
// ══════ Alle Zahlen ══════ Vorschläge, in Figurenpunkten, Joule und Sekunden
const Z=window.KD9A3={blauAb:17/* darunter nur gerötet oder geschürft */,schraegAb:38/* Grad, ab hier schürft es */,
 platzt:[44,28,13,.22]/* Joule, bis Haut dicht über dem Knochen platzt, dazu je Punkt Fleisch darüber; Bezugsfläche der Waffe, Wirkung: kleine Fläche reißt leichter */,fleisch:{brust:1.3,becken:3.7,huefte:1.6},
 weite:[2.1,.42,.011,5]/* halbe Weite der Beule: fest, je Wurzel der Fläche, je Joule, höchstens */,hoch:[.45,.0085,1.45]/* fest, je Joule, höchstens */,waechst:[[0,.3],[1.2,.55],[3,.8],[6,1]]/* Sekunden, Anteil der Höhe */,
 riss:[1.5,.013,3.3]/* halbe Länge: fest, je Joule über der Grenze, höchstens */,blutet:[.3,14]/* nur im Bild: Prozent je Sekunde am Anfang, Sekunden bis ein Drittel. Die Rechnung kennt hier kein Blut nach außen */,
 glied:{oberarm:[-3,14.2],unterarm:[-.4,16.2],schenkel:[-3,15.4],wade:[-.4,14.6]}/* so weit reicht die Haut am Glied, von oben */,
 sturz:{hoechstens:5,tempo:58/* so schnell muss es aufschlagen, Punkte je Sekunde */,sprung:450/* schneller fällt das Becken nie */,nah:1.3,tief:22/* so tief ist das Becken dabei */}};
KD9FARBE.push((m,fuer)=>{fuer('blau2',reihe(mix(m.skin,'#4b1f3c',.74),mix(m.shade,'#32142c',.78),.05));fuer('rot',reihe(mix(m.skin,'#c2492f',.36),mix(m.shade,'#8a2c20',.4),.08));fuer('sandkorn',['#d8bf86','#c4a86c','#a98d56','#8d7446','#735d38','#5a492d'])});
// ══════ Fläche der Waffe ══════ sie steht nicht in der Spur, nur im Ergebnis des Schlags. An der Rechnung ändert sich nichts
const SCHLAG=new WeakMap(),SD=window.KD4SCHADEN;if(SD&&!SD.treffer.mitFlaeche){const alt=SD.treffer,neu=(...a)=>{const r=alt(...a);if(r?.spur)SCHLAG.set(r.spur,r.flaeche||0);return r};Object.assign(neu,alt);neu.mitFlaeche=alt;SD.treffer=neu}
// Am Knie und Ellbogen rechnet innen.js noch am oberen Glied, gemalt ist dort schon das untere (Lehre KD9a1)
const UNTER={};for(const s of['R','L']){UNTER[T['schenkel'+s]]=[T['wade'+s],15.2];UNTER[T['oberarm'+s]]=[T['unterarm'+s],14]}
const amGlied=(s,L)=>{const u=UNTER[s.t];if(!u||s.p[1]<u[1]-.6)return s;const a=TEIL[s.t],b=TEIL[u[0]];if(!L)return{...s,t:u[0],p:sub(s.p,[0,u[1],0])};const w=sub(add(mal(L.R[a],s.p),L.O[a]),L.O[b]),r=mal(L.R[a],s.ri);return{...s,t:u[0],p:L.R[b].map(x=>dot(x,w)),ri:L.R[b].map(x=>dot(x,r))}};
// ══════ Koordinaten auf der Haut ══════ um die Trefferstelle: l am Glied entlang, b darum herum. Am Fuß flach
function karte(W,ra,h){const c=h.p;if(/^fuss/.test(TEIL[ra]||'')){const n=h.n,A=norm(add([0,0,1],n,-n[2])),B=kreuz(A,n);return{r0:3,A,B,ort:(l,b)=>W.strahl(ra,add(add(add(c,A,l),B,b),n,7),n.map(x=>-x)),lb:p=>{const d=sub(p,c);return dot(d,n)<-2.6?[99,99]:[dot(d,A),dot(d,B)]}}}
 const r0=Math.max(1.6,Math.hypot(c[0],c[2])),f0=Math.atan2(c[0],c[2]);return{r0,A:[0,1,0],B:[Math.cos(f0),0,-Math.sin(f0)],ort:(l,b)=>{const f=f0+b/r0,x=Math.sin(f),z=Math.cos(f);return W.strahl(ra,[x*16,c[1]+l,z*16],[-x,0,-z])},lb:p=>{let f=Math.atan2(p[0],p[2])-f0;f-=Math.round(f/(2*Math.PI))*2*Math.PI;return[p[1]-c[1],f*r0]}}}
const klasse=(W,h)=>W.klasse(W.haut.punkte(h.ra9).L.length?naechster(W,h.ra9,h.p)?.q:0),naechster=(W,ra,p)=>{let b=null,bd=9;for(const w of[.7,1.6]){for(const e of W.nah(ra,p,w)){const d=len(sub(e.p,p));if(d<bd){bd=d;b=e}}if(b)return b}return null};
// Wie viel Fleisch liegt über dem Knochen?
const fleisch=(W,s,ra,p)=>{if(s.t===T.brust)return Z.fleisch.brust;if(s.t===T.becken)return Math.abs(p[0])>5&&p[1]>-34?Z.fleisch.huefte:Z.fleisch.becken;let d=9;for(const k of W.knochen(s.t)){const u=sub(k.b,k.a),t=cl(dot(sub(p,k.a),u)/dot(u,u),0,1);d=Math.min(d,len(sub(p,add(k.a,u,t)))-k.r)}return cl(d,0,3.7)};
const welle=(a,n,s)=>{const u=((a/(2*Math.PI)%1)+1)%1*n,i=Math.floor(u),v=u-i,k=v*v*(3-2*v);return(hash(i%n,s)*(1-k)+hash((i+1)%n,s)*k)*2-1};
// ══════ Schürfwunde ══════ Bahnen in Richtung der Bewegung, dazwischen gerötete Haut, einzelne Blutstropfen, nach einem Sturz Sandkörner
function schuerfe(W,ra,kt,ri,lang,breit,s0,sand){const n=Math.hypot(...ri)||1,cl0=ri[0]/n,cb=ri[1]/n,L=[];for(const e of W.haut.punkte(ra).L){if(W.klasse(e.q)!=='haut'||W.n.tb[e.q*4+3]===0||W.nass.has(e.q))continue;const[l,b]=kt.lb(e.p),u=l*cl0+b*cb,v=-l*cb+b*cl0;if(Math.abs(v)>breit+.6||Math.abs(u)>lang+1.2)continue;
  const bahn=Math.floor(v/1.15+40.5),h=hash(bahn,s0),mitte=Math.sqrt(Math.max(0,1-(v/(breit+.3))**2)),von=-lang*mitte*(.55+.45*hash(bahn,s0+1)),bis=lang*mitte*(.55+.45*hash(bahn,s0+2)),stueck=Math.floor(u/1.4+40),ton=W.m.netz.tb[e.q*4+1]&15;let c=null;
  if(u>von&&u<bis)c=bahn%2?['rot',ton]:hash(bahn*31+stueck,s0+3)<.13?['blut',1]:sand&&hash(bahn*17+Math.floor(u/.9+60),s0+4)<.1?['sandkorn',1]:u>bis-1.2?['rand',0]:['fleisch',hash(bahn*13+stueck,s0+5)<.35?1:0];else if(u>von-1.1&&u<bis+1.1&&mitte>.2)c=['rot',ton];
  if(c)L.push({e,c})}return L}
// ══════ Bluterguss auf der Haut ══════ erst rot, dann zieht er von der Mitte her blau
function male(W,w){const b=w.beule,alt=W.zeit-w.an,st=alt<1.2?0:alt<3?1:alt<6?2:3;for(const e of b.punkte){const q=e.q;if(!W.n.tb[q*4+3]||W.nass.has(q))continue;const v=e.v,ton=W.m.netz.tb[q*4+1]&15;let c;if(e.c)c=e.c;else if(!b.blau)c=v<.8?'rot':null;else{const dunkelBis=[0,.28,.44,.52][st]*b.stark,blauBis=[0,.55,.8,.95][st];c=v<dunkelBis?'blau2':v<blauBis?'blau':v<1.22?'rot':null}if(c)Array.isArray(c)?W.malt(q,W.S[c[0]],c[1]):W.malt(q,W.S[c],ton)}b.stufe=st}
// Die Beule zeigt, was darunter auf der Haut liegt
function spiegle(W,w){const t=W.n.tb;for(const[q,u]of w.beule.bild){const i=u*4,j=q*4;if(t[i+3]&&(t[i]!==t[j]||t[i+1]!==t[j+1])){t[j]=t[i];t[j+1]=t[i+1];t[j+2]=t[i+2]&1;W.merk(q)}}}
// ══════ Die Wunde ══════
function stumpf(W,s0,w){const s=amGlied(s0,w.rockL),o=W.ort(s),{ra,r}=o;let h0=W.strahl(ra,add(o.O,r,-9),r);if(!h0||Math.abs(h0.t-9)>6){/* fast längs am Glied entlang: die nächste Haut quer dazu */const q=norm([-o.O[0]||.01,0,-o.O[2]]);h0=W.strahl(ra,add(o.O,q,-9),q);if(!h0||Math.abs(h0.t-9)>6)return false}w.s=s;w.h=h0;w.O=h0.p;h0.ra9=ra;
 const S=W.S,J=s.wucht||0,A=SCHLAG.get(s0)||14,winkel=Math.acos(cl(-dot(h0.n,r),0,1))*180/Math.PI,kt=karte(W,ra,h0),nr=(s0.nr|0)*7+Math.round(s.p[1]*13)+(s.t<<4),duenn=fleisch(W,s,ra,h0.p),grenze=(Z.platzt[0]+Z.platzt[1]*duenn)*Math.pow(A/Z.platzt[2],Z.platzt[3]),kl=klasse(W,h0),frei=kl==='haut',platzt=J>grenze,blau=J>=Z.blauAb,
  Rl=Math.min(Z.weite[3],Z.weite[0]+Z.weite[1]*Math.sqrt(Math.min(A,40))+Z.weite[2]*J),Rb=Math.min(Rl*.86,kt.r0*1.5),H=blau?Math.min(Z.hoch[2],Z.hoch[0]+Z.hoch[1]*J)*(duenn>3?.8:1):0;
 // Am Gelenk und an den Fingern endet die Wunde, sonst steht ihr Rand über dem anderen Glied
 const G=(TEIL[ra]||'').replace(/[RL]$/,''),[g0,g1]=Z.glied[G]||[-99,99],oben=g0-h0.p[1],unten=g1-h0.p[1],ende=l=>l<oben?oben+(l-oben)*.08:l>unten?unten+(l-unten)*.08:l;
 // Hautpunkte rundum mit ihrem Abstand (1 = Rand der Beule)
 const L=[];for(const e of W.haut.punkte(ra).L){const[l,b]=kt.lb(e.p);if(l<oben||Math.abs(l)>Rl*1.5||Math.abs(b)>Rb*1.5)continue;const v=Math.hypot(l/Rl,b/Rb)*(1+.2*welle(Math.atan2(b,l),7,nr));if(v<1.4&&W.klasse(e.q)==='haut')L.push({q:e.q,v,e,l,b})}
 const be=w.beule={W,punkte:L,bild:[],heb:[],blau,stark:J>60?1.25:1,anteil:1};
 const schraeg=winkel>=Z.schraegAb||!blau;if(schraeg){const t=add(r,h0.n,-dot(r,h0.n)),ri=[dot(t,kt.A),dot(t,kt.B)],M=new Map(schuerfe(W,ra,kt,Math.hypot(...ri)<.05?[1,.3]:ri,blau?Rl*1.3:Rl,Math.min(Rb*.72,2.9),nr).map(x=>[x.e.q,x.c]));for(const x of L)if(M.has(x.q)){x.c=M.get(x.q);M.delete(x.q)}for(const[q,c]of M)L.push({q,v:9,c,l:99,b:99})/* die Bahnen reichen über die Beule hinaus */}
 w.stumpf={n:platzt?'platz':blau?'prell':'schuerf',wucht:J,hoch:H,schuerf:schraeg,knochen:false};
 if(!frei||!blau){male(W,w);return true}
 // ── Netz: Ringe von außen nach innen ──
 const N=24,riss=platzt?Math.min(Z.riss[2],Z.riss[0]+Z.riss[1]*(J-grenze)):0,arme=[[.25*(hash(nr,1)-.5),1],[Math.PI+.5*(hash(nr,2)-.5),.85],[(hash(nr,3)<.5?1:-1)*(1.3+.5*hash(nr,4)),.72]],stern=a=>{let m=.5;for(const[w0,f]of arme){let d=Math.abs(((a-w0)%(2*Math.PI)+3*Math.PI)%(2*Math.PI)-Math.PI);m=Math.max(m,f*Math.exp(-((d/.62)**2)))}return Math.min(Rb*.62,Math.max(.75,riss*m*(1+.12*welle(a,11,nr+5))))},
  ganz=platzt&&J>grenze*1.45&&duenn<2.4,tief=platzt?cl(.9+.008*(J-grenze),1,ganz?Math.max(1.2,duenn+.5):Math.max(1.1,Math.min(2.2,duenn))):0;
 // [Abstand als Anteil der Beule oder ×Riss, Höhe als Anteil, Tiefe]
 const RI=platzt?[[1,0,-.12,0],[.86,0,0,.42],[.68,.35,0,.8],[.3,1.12,0,1],[0,1,0,.95],[0,.86,.35,0],[0,.55,.75,0],[0,.04,1,0]]:[[1,0,-.12,0],[.88,0,0,.36],[.72,0,0,.7],[.5,0,0,.93],[.25,0,0,1],[.02,0,0,1]];
let fremd=0;const heb=[],Zn=RI.map(([a,f,t,hh],i)=>[...Array(N+1)].map((_,j)=>{const w0=(j%N)/N*2*Math.PI,x=stern(w0),c=Math.cos(w0),q=Math.sin(w0),rl=Math.max(a*Rl,0),rb=a*Rb,l=ende(c*(platzt?i>2?f*x+(i===3?.55:0):Math.max(rl,x+1.2+(2-i)*.5):rl)),b=q*(platzt?i>2?f*x+(i===3?.55:0):Math.max(rb,x+1+(2-i)*.45):rb),u=kt.ort(l,b);let p,n;
   if(u&&len(sub(u.p,h0.p))<Rl*1.9){p=u.p;n=u.n}else{p=add(add(h0.p,kt.A,l),kt.B,b);n=h0.n;fremd++}
   const hv=norm(add(n,h0.n)).map(v=>v*H*hh);heb.push(hv);const gleich=u&&u.kn===h0.kn;return{p:add(add(p,hv),h0.n,-(t<0?-t*1:t*tief)),k2:gleich?u.k2:h0.k2,w:gleich?u.w:h0.w,f:gleich?u.f:h0.f}}));
 if(fremd>N*2){male(W,w);return true}
 const v0=W.n.V.length,innen0=w.innen.length,mitte=[];W.mulde(w,Zn,(z,a,p)=>{if(!platzt||z<2.75)return[1,0];const k=Math.floor(a*N),f=hash(k,nr+9);if(z<3.4)return f<.3?[S.fleisch,2]:[S.rand,1];/* geschürfter, zackiger Rand */if(z<4.3)return[S.fleisch,1];if(z<4.8)return f<.2&&duenn>.8?[S.fett,1]:[S.fleisch,1];if(z<5.5)return f<.1?[S.rand,1]/* Brücken aus Gewebe halten noch */:[S.fleisch,2];return ganz&&z>6.25?[S.knochen,f<.3?1:0]:[S.tief,0]});
 // Punkte der Beule gehören zur Haut darunter, nur Rand und Loch sind eigene Farben
 const eigene=[];for(const e of w.innen.slice(innen0)){if(platzt&&e.z>=2.75){if(e.z>=4.2)e.tiefe=cl((e.z-4)/3,0,1);eigene.push(e);continue}const i=Math.min(Zn.length-2,e.z|0),g=e.z-i,j=Math.round(e.a*N),hv=heb[(g<.5?i:i+1)*(N+1)+j],u=naechster(W,ra,sub(e.p,hv));if(u)be.bild.push([e.q,u.q]);else W.malt(e.q,...h0.stoff.map((v,k)=>k?v&15:v))}w.innen=eigene;
 if(h0.kn===K.handR||h0.kn===K.handL)for(let i=v0;i<W.n.V.length;i+=BREIT)W.n.V[i+1]-=14;/* die Hand hat ihren eigenen Nullpunkt */
 for(let k=0;k<heb.length;k++)be.heb.push([v0+k*BREIT,heb[k]]);hebe(W,w,Z.waechst[0][1],W.n.V);
 if(platzt){w.stumpf.knochen=ganz;W.loch(ra,p=>{const[l,b]=kt.lb(p),d=Math.hypot(l,b);return d<6&&d<stern(Math.atan2(b,l))+.15});for(const x of L){const d=x.e?Math.hypot(x.l,x.b):99,q=stern(Math.atan2(x.b,x.l));if(d>q+.3&&d<q+1.7)w.rand.push(x.e)}nachbarn(W,s,w,kt,stern,tief)}
 male(W,w);spiegle(W,w);return true}
// Am Gelenk steckt das nächste Glied in diesem: Was davon im Loch läge, fehlt, so wie er beim Treffer steht
function nachbarn(W,s,w,kt,stern,tief){const L=w.rockL,n=TEIL[s.t];if(!L||!n||s.t===T.brust||s.t===T.becken)return;const G=n.slice(-1),N={['oberarm'+G]:['unterarm'],['unterarm'+G]:['oberarm'],['schenkel'+G]:['wade'],['wade'+G]:['schenkel','fuss']}[n]||[];
 for(const g of N){const a=g+G;W.loch(T[a],p=>{const v=sub(add(mal(L.R[a],p),L.O[a]),L.O[n]),q=L.R[n].map(x=>dot(x,v)),[l,b]=kt.lb(q),d=Math.hypot(l,b);return l>-w.O[1]-1.2&&d<5&&d<stern(Math.atan2(b,l))+.4&&dot(sub(q,w.O),w.h.n)>-tief-.5})}}
// Die Schwellung wächst: Alle Punkte rücken gemeinsam nach außen
function hebe(W,w,anteil,...N){const b=w.beule,d=anteil-b.anteil;if(!d)return;for(const V of N)for(const[i,h]of b.heb)for(let k=0;k<3;k++)V[i+k]+=h[k]*d;b.anteil=anteil}
// ══════ Sturz ══════ wo der Körper wirklich auf den Sand schlägt
const STELLEN=[];for(const[s,v]of[['R',-1],['L',1]])STELLEN.push(['wade'+s,[0,1,3.4],'knie'+s],['unterarm'+s,[0,.8,-2.7],'ellbogen'+s],['becken',[v*8,-3,0],'huefte'+s],['brust',[v*9,-1.5,0],'schulter'+s],['unterarm'+s,[0,14.6,2],'hand'+s]);
function sturz(W,dt,L){const Q=Z.sturz;if(W.sturz9?.length>=Q.hoechstens)return;const b0=W.becken9,b1=W.becken9=L.O.becken;if(b0&&len(sub(b1,b0))>dt*Q.sprung){W.auf9=null;return}/* die Haltung wurde nur umgesetzt */const A=W.auf9??=STELLEN.map(()=>null),unten=-b1[1]<Q.tief;STELLEN.forEach(([n,p,name],i)=>{const w=add(mal(L.R[n],p),L.O[n]),a=A[i];A[i]=w;if(!a||!unten||dt<=0)return;const v=sub(w,a).map(x=>x/dt),M=W.tempo9??=[];const vy=M[i]=Math.max(v[1],(M[i]||0)*.8);if(-w[1]>Q.nah||vy<Q.tempo||W.sturz9?.length>=Q.hoechstens||W.sturz9?.some(q=>q.n===name))return;
  const flach=[v[0],0,v[2]],t=L.R[n],ri=[0,1,2].map(k=>t[0][k]*flach[0]+t[2][k]*flach[2]);W.oeffne();const ra=n==='becken'||n==='brust'?RUMPF:T[n],c=n==='becken'?add(p,[0,-30,0]):n==='brust'?add(p,[0,F3.CY,0]):p,hin=ra===RUMPF?[-Math.sign(p[0]),0,0]:norm([0,0,-p[2]]),h=W.strahl(ra,add(c,hin,-9),hin);(W.sturz9??=[]).push({n:name,L:[]});if(!h)return;const kt=karte(W,ra,h),l2=[dot(ri,kt.A),dot(ri,kt.B)],S=schuerfe(W,ra,kt,Math.hypot(...l2)<4?[1,.35]:l2,ra===RUMPF?3.4:2.7,ra===RUMPF?2.6:2,i*31+5,true);
  for(const{e,c:f}of S)W.malt(e.q,W.S[f[0]],f[1]);W.sturz9.at(-1).L=S.map(x=>x.e.q)})}
// ══════ Je Schritt ══════ geblutet wird aus der Platzwunde nur im Bild mehr
const schritt0=P.schritt;P.schritt=function(dt,L,I,fluss){this.offen=false;if(L.O)sturz(this,dt,L);if(I&&!fluss&&this.L.some(w=>w.stumpf)){fluss=new Array(this.L.length+I.spuren.length-this.gelesen).fill(0)}if(I&&fluss)for(const w of this.L)if(w.stumpf?.n==='platz'&&fluss[w.nr]===0)fluss[w.nr]=Z.blutet[0]*Math.exp(-(this.zeit-w.an)/Z.blutet[1])*I.druck;
 const r=schritt0.call(this,dt,L,I,fluss);let neu=false;for(const w of this.L){const b=w.beule;if(!b||b.W!==this||w.fort)continue;const alt=this.zeit-w.an;let a=0;for(const[t,x]of Z.waechst)if(alt>=t)a=x;const st=alt<1.2?0:alt<3?1:alt<6?2:3;if(st!==b.stufe)male(this,w);if(b.heb.length&&a!==b.anteil&&!w.amStueck){hebe(this,w,a,this.n.V,this.netz.wund.V);neu=true}if(b.bild.length&&(st!==b.gezeigt||(this.tn9=(this.tn9||0)+1)%3===0)){spiegle(this,w);b.gezeigt=st}}
 if(neu)this.netz.wund.stand++;return r};
const hals=s=>s.t===T.brust&&s.p[1]<-5.2&&Math.abs(s.p[0])<4;
/* „stumpf“ heißt schon der Armstumpf aus KD9c1 */KD9ART.push({n:'prellung',passt:s=>s.art==='stumpf'&&s.t!==T.kopf&&!hals(s),baue:(W,s,w)=>stumpf(W,s,w)});
})();
