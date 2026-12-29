// WAS DIE DATEI TUT: KD8h1 (KAMPF3D_FAHRPLAN.md): Dellen, Schnitte und Löcher. Aus dem Ergebnis der Schadensrechnung (schaden.js) wird eine Spur auf der Rüstung: genau am Ort, in der Größe des Treffers, je Stoff anders. Gilt von selbst für jedes Stück.
//   q=F3.getroffen(q||m, r)   r = Ergebnis von KD4SCHADEN.treffer, m = Mann aus F3.baue. Gibt den Mann mit Spuren zurück (beim ersten Treffer eine eigene Haut, danach immer dasselbe Objekt). m selbst bleibt heil.
//   F3.spurVon(r)             nur die Angaben zur Spur oder null, wenn nichts zu sehen ist: {art, …}
//   Für KD8h2: q.narben.je[Teil] = {delle, schnitt, loch, joule}: was das Teil bisher abbekommen hat
// Gemalt wird ins Tonbild (Kerben, Risse, Löcher), eine Delle drückt zusätzlich das Netz ein, dann macht das Licht den Rest und man sieht sie auch am Umriss. Je Bild kostet das nichts, gerechnet wird nur beim Treffer.
// Welcher Stoff an der Stelle liegt, entscheidet jeder Punkt selbst: Am verstärkten Panzer bekommt das Eisen eine Kerbe und das Leder daneben einen Riss.
(function(){'use strict';const{K,TB,BREIT:Z,CY,add,sub,dot,kreuz,norm,cl,mix,fest,RUESTUNG:RU}=F3,CM=2.36/* so viel cm ist ein Figurenpunkt */;
const HAUT=0,METALL=1,LEDER=2,TUCH=3,RUMPF=100,KOPF=101;
const hash=(a,b)=>{let h=Math.imul(a*374761393+b*668265263|0,1274126177);h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296};
// Drei Farben, die es am heilen Mann nicht gibt: rohes Leder in der Wunde des Leders, blankes Metall, das Dunkle im Loch
(F3.ZUSATZ??=[]).push(B=>{const it=Object.values(B.ruestung)[0]||B.m.helm;if(!it)return;const mat=it.mat||it.material,I=MG.itemLook({kind:'armor',material:mat,q:it.q||0}),le=mat==='leather'?I.metal:I.leather||'#6b4e34',v=c=>Array(6).fill(c);B.spur={roh:B.n.stoff('spurRoh',[mix(le,'#f0cf9a',.62),mix(le,'#e2b981',.48),mix(le,'#c89a66',.4)]),blank:B.n.stoff('spurBlank',['#f4f3e6','#d5d9de','#a9afb8','#8b919b','#757b86','#666c77','#3f434d'/* Grund einer Kerbe */]),loch:B.n.stoff('spurLoch',v('#1b1512'))}});
// Klasse je Stoff des Mannes
const KL=new WeakMap(),klassen=m=>{if(KL.has(m))return KL.get(m);const N=m.netz.namen,F=m.netz.farben,A=new Uint8Array(F.length+1),matVon=c=>{for(const P of Object.values(m.B.ruestung)){const T=RU.toene(P);if([T,T.b,T.e].some(f=>f&&f.g===c))return P.mat}return null},H=m.helm?.material;
 for(const n in N){const i=N[n],g=n.replace(/#\d+$/,''),c=F[i-1][1];A[i]=g==='panzer'?matVon(c)==='metal'?METALL:LEDER:g==='eisen2'||g==='eisen'||g==='zierrat'?METALL:g==='besatz'?matVon(c)==='leather'?LEDER:METALL:g==='kuppel'?H==='metal'?METALL:LEDER:/^einzel|^schuh/.test(g)?Object.values(m.B.ruestung)[0]?.mat==='metal'?METALL:LEDER:g==='rock'||g==='stirn'||g==='gurt'?LEDER:g==='tuch'||n==='gu-tuch'?TUCH:/^gu-/.test(n)?F[i-1].length>6?METALL:LEDER/* Gürtel KD8f0 */:/^h#/.test(n)?METALL/* harter Zierrat KD8g3 */:HAUT}KL.set(m,A);return A};

// ════ Wo liegt jeder Punkt des Tonbilds? ════ einmal je Mann, der getroffen wird. Räume wie in innen-bild.js: Rumpf (ruhende Figur), Kopf, sonst Nummer des Körperteils
const ORT=new WeakMap();
function raumVon(m){const T=KD3PHYSIK.T,tv={[K.kopf]:KOPF,[K.becken]:RUMPF,[K.brust]:RUMPF};for(const s of['R','L'])for(const[a,b]of[['oberarm','oberarm'],['unterarm','unterarm'],['schenkel','schenkel'],['wade','wade'],['fuss','fuss']])tv[K[a+s]]=T[b+s];
 // der Rock hat im Netz nur Zeile und Richtung: hier so weit, wie er im Stehen hängt
 const R=F3.knochen(m,{},{dreh:0}).rock;return(V,i)=>{const o=i*Z,a=V[o+11];let x=V[o],y=V[o+1],z=V[o+2];if(a===40||a===42){/* KD8a0-2: Rock = fertiges Tuch (49 × 9 Orte), 42 = was davor hängt */const S=a===40?(x>.5?48:V[o+12]):((Math.round(x)%48)+48)%48,k=(cl(Math.round(y),0,8)*49+S)*4;return[RUMPF,R[k],R[k+1],R[k+2]]}const r=tv[a];return r==null?null:[r,x,y,z]}}
function orte(m){let O=ORT.get(m);if(O)return O;const{V,I,tb}=m.netz,wo=raumVon(m),nV=V.length/Z,P=Array(nV);for(let i=0;i<nV;i++)P[i]=wo(V,i);const da=new Uint8Array(TB*TB),q=[],r=[],p=[],n=[];
 for(let i=0;i<I.length;i+=3){const a=P[I[i]],b=P[I[i+1]],c=P[I[i+2]];if(!a||!b||!c)continue;const A=I[i]*Z,B=I[i+1]*Z,C=I[i+2]*Z,au=V[A+6],av=V[A+7],bu=V[B+6],bv=V[B+7],cu=V[C+6],cv=V[C+7],d=(bv-cv)*(au-cu)+(cu-bu)*(av-cv);if(Math.abs(d)<1e-6)continue;
  const x0=Math.max(0,Math.floor(Math.min(au,bu,cu))),x1=Math.min(TB-1,Math.ceil(Math.max(au,bu,cu))),y0=Math.max(0,Math.floor(Math.min(av,bv,cv))),y1=Math.min(TB-1,Math.ceil(Math.max(av,bv,cv)));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=y*TB+x;if(da[k]||!tb[k*4+3])continue;const s=((bv-cv)*(x+.5-cu)+(cu-bu)*(y+.5-cv))/d,t=((cv-av)*(x+.5-cu)+(au-cu)*(y+.5-cv))/d,w=1-s-t;if(s<-.02||t<-.02||w<-.02)continue;da[k]=1;q.push(k);r.push(a[0]);for(let j=0;j<3;j++){p.push(a[j+1]*s+b[j+1]*t+c[j+1]*w);n.push(V[A+3+j]*s+V[B+3+j]*t+V[C+3+j]*w)}}}
 O={q:Uint32Array.from(q),r:Uint8Array.from(r),p:Float32Array.from(p),n:Float32Array.from(n),P,klasse:klassen(m)};ORT.set(m,O);return O}

// ════ Was für eine Spur? ════ Maße in Figurenpunkten. halb = halbe Länge, tief = so weit gibt das Blech nach
F3.spurVon=r=>{if(!r||!r.ort)return null;const b=r.blech[0],S={...r.ort,winkel:r.winkel,teil:b?.id||null,joule:b?b.joule:r.joule,stoff:b?.stoff};
 if(!b)return r.fleisch?{...S,art:r.hieb.art==='schnitt'?'schlitz':'loch',halb:r.hieb.art==='schnitt'?cl(r.hieb.lang*.75/CM,1.6,3.8):cl(r.hieb.breite/2/CM*1.25,1,1.9)}:null;
 if(b.joule<5)return null;const E=b.joule;
 if(b.wie==='durch')return r.hieb.art==='schnitt'?{...S,art:'schlitz',halb:cl(r.hieb.lang*.75/CM*(.75+E/600),1.8,4.6),tief:.5}:{...S,art:'loch',halb:cl(r.hieb.breite/2/CM*1.25,1,1.9),tief:.6};
 if(b.wie==='gleitet')return{...S,art:'schramme',halb:cl(1.9+E/40,2,4.2),laengs:r.hieb.art==='stich'};
 if(b.wie==='haelt')return r.hieb.art==='schnitt'?{...S,art:'kerbe',halb:cl(r.hieb.lang*.6/CM*(.75+E/300),1.6,4),tief:cl(E/260,.15,.6)}:{...S,art:'stichel',halb:.8,tief:cl(E/200,.1,.5)};
 // Wucht: je kleiner die Fläche, desto tiefer, je mehr Energie, desto weiter
 const dicht=E/b.flaeche,halt=b.delle||18;if(E<22)return null;return{...S,art:'delle',halb:1.15+Math.sqrt(b.flaeche/Math.PI)/CM+Math.sqrt(E)*.09,tief:cl(.35+.75*dicht/halt,.4,1.7)}};

// ════ Malen ════
let ZAEHLER=0;
F3.getroffen=(q,r)=>{const S=F3.spurVon(r),m=q.narben?q.vorlage:q;if(!S||!m.B.spur)return q;const O=orte(m),T=KD3PHYSIK.T,t=S.t;
 // Ort am Körperteil → Raum des Bildes. Ein Treffer am Oberschenkel trifft oben zuerst den Rock
 const L=[t===T.kopf?[KOPF,S.p]:t===T.brust?[RUMPF,[S.p[0],S.p[1]+CY,S.p[2]]]:t===T.becken?[RUMPF,[S.p[0],S.p[1]-30,S.p[2]]]:[t,S.p]];
 if((t===T.schenkelR||t===T.schenkelL)&&S.p[1]<m.B.rock.bis+30)L.unshift([RUMPF,[S.p[0]+(t===T.schenkelL?4.9:-4.9),S.p[1]-29.4,S.p[2]]]);
 let neu=null;for(const[raum,p]of L){const A=anker(O,m,raum,p,S.ri);if(!A)continue;if(!neu){neu=q.narben?q:heilKopie(m)}praege(neu,O,raum,A,S)}
 if(!neu)return q;const N=neu.narben;N.stand=++neu.netz.stand;N.L.push(S);if(S.teil){const j=N.je[S.teil]??={delle:0,schnitt:0,loch:0,joule:0};j[S.art==='delle'?'delle':S.art==='loch'||S.art==='schlitz'?'loch':'schnitt']++;j.joule+=S.joule}return neu};
const heilKopie=m=>({...m,vorlage:m,narben:{nr:++ZAEHLER,stand:0,L:[],je:{}},netz:{...m.netz,tb:m.netz.tb.slice(),stand:0,maske:new Uint8Array(TB*TB)/* 1 Delle, 2 Kerbe, 3 Rand, 4 Loch: Schlimmeres bleibt sichtbar */}});
// Wo die Waffe das Blech zuerst berührt: auf ihrer Bahn der äußerste Punkt, der zu ihr zeigt
function anker(O,m,raum,p,ri){let b=null,bs=1e9,c=null,cd=2.6;const tb=m.netz.tb;for(let i=0;i<O.q.length;i++){if(O.r[i]!==raum)continue;const j=i*3,x=O.p[j]-p[0],y=O.p[j+1]-p[1],z=O.p[j+2]-p[2],s=x*ri[0]+y*ri[1]+z*ri[2];if(s<-9||s>5)continue;if(O.n[j]*ri[0]+O.n[j+1]*ri[1]+O.n[j+2]*ri[2]>-.08)continue;const d=Math.sqrt(Math.max(0,x*x+y*y+z*z-s*s));if(d<.7){if(s<bs){bs=s;b=i}}else if(d<cd){cd=d;c=i}}
 const i=b??c;if(i==null||!O.klasse[tb[O.q[i]*4]])return null;const j=i*3;return{a:[O.p[j],O.p[j+1],O.p[j+2]],n:norm([O.n[j],O.n[j+1],O.n[j+2]])}}
function praege(q,O,raum,{a,n},S){const tb=q.netz.tb,MA=q.netz.maske,F=q.B.spur,TU=q.B.TU;
 // Achsen auf dem Blech: e1 den Schnitt entlang, e2 quer dazu und nach unten
 const flach=v=>{const w=add(v,n,-dot(v,n));return Math.hypot(...w)>.25?norm(w):null},e1=(S.laengs?flach(S.ri):flach(S.kante||[0,0,0]))||flach([.8,.6,.2])||flach([0,1,0]);let e2=norm(kreuz(n,e1));if(e2[1]<0||Math.abs(e2[1])<.05&&e2[0]<0)e2=e2.map(v=>-v);
 const R=S.halb,D=S.tief||0,saat=S.p[0]*31+S.p[1]*17|0,rohr=Math.max(2.6,R+1.8);
 const setz=(k,stufe,c,ton)=>{if(MA[k]>stufe)return;MA[k]=stufe;tb[k*4]=c;tb[k*4+1]=ton;tb[k*4+2]&=~2};
 for(let i=0;i<O.q.length;i++){if(O.r[i]!==raum)continue;const j=i*3,w=[O.p[j]-a[0],O.p[j+1]-a[1],O.p[j+2]-a[2]];if(Math.abs(w[0])>7||Math.abs(w[1])>7||Math.abs(w[2])>7)continue;const h=dot(w,n);if(h<-3||h>2||O.n[j]*n[0]+O.n[j+1]*n[1]+O.n[j+2]*n[2]<.15)continue;const u=dot(w,e1),v=dot(w,e2);if(Math.abs(u)>rohr||Math.abs(v)>rohr)continue;
  const k=O.q[i],eigen=q.vorlage.netz.tb[k*4],kl=O.klasse[eigen];if(!kl)continue;const met=kl===METALL,au=Math.abs(u)/R,x=k%TB,y=k/TB|0;
  if(S.art==='delle'){const d=Math.hypot(u,v)/R,o=w[1]/R;if(kl===TUCH)continue;
   if(met){/* oben die Kante im Schatten, unten fängt der Rand das Licht, in einer tiefen Delle ist der Grund dunkel */if(d>1.12)continue;if(d>.62&&o>.3)setz(k,1,eigen,3);else if(d<1&&o<.3)setz(k,1,eigen,D>1&&d>.5&&o<-.25?fest(4):o<-.05||D>1.4?2:1)}
   else{/* Leder beult nicht: gequetscht, dunkel, mit hellen Sprüngen vom Schlag weg */const wi=Math.atan2(v,u)/Math.PI*2.5+saat*.37,st=Math.abs(wi-Math.round(wi))*Math.max(.35,d)*R*1.26;if(d>.22&&d<.72+.5*hash(Math.round(wi),saat)&&st<.52)setz(k,2,F.roh,d<.6?1:2);else if(d<.8+.25*hash(x>>1,(y>>1)+saat))setz(k,1,eigen,2)}continue}
  if(S.art==='loch'){const d=Math.hypot(u/R,v/Math.max(.95,R*.7));if(d<1)setz(k,4,F.loch,0);else if(d<1.85)kl===TUCH?setz(k,3,TU,fest(4)):v>0?setz(k,3,met?F.blank:F.roh,3):setz(k,3,eigen,met?fest(4):2);continue}
  if(S.art==='schlitz'){if(au>1)continue;const b=(met?.8:1)*Math.sqrt(1-au*au)+.15;if(Math.abs(v)<b)setz(k,4,F.loch,0);else if(v>0&&v<b+1.25)kl===TUCH?setz(k,3,TU,fest(4)):setz(k,3,met?F.blank:F.roh,hash(x>>1,saat)>.7?1:3);else if(v<0&&v>-b-.6)setz(k,3,eigen,2);continue}
  if(kl===TUCH)continue;if(au>1)continue;
  if(S.art==='kerbe'){const b=.72*Math.sqrt(1-au*au)+.2;if(Math.abs(v)<b)met?setz(k,2,F.blank,fest(6)):setz(k,2,F.roh,2);else if(v>0&&v<b+1.3)setz(k,2,met?F.blank:F.roh,3);continue}
  if(S.art==='stichel'){if(Math.abs(u)<1.15&&Math.abs(v)<1.05)setz(k,2,met?F.blank:F.loch,met?fest(6):0);else if(Math.abs(u)<2.2&&v>-.8&&v<2.4)setz(k,2,met?F.blank:F.roh,3);continue}
  if(S.art==='schramme'){if(Math.abs(v-Math.sin(u*.9)*.25)<.62)setz(k,2,met?F.blank:F.roh,met?(au>.6?0:3):0);else if(v>0&&v<1.2&&au<.75)setz(k,2,eigen,2)}}
 if(D>.3)drueck(q,O,raum,a,n,S.art==='delle'?R*1.15:R*1.2,D)}
// Delle: das Netz gibt nach, die Richtungen kippen zur Mitte, so fällt das Licht von selbst richtig
function drueck(q,O,raum,a,n,R,D){const N=q.netz,V0=q.vorlage.netz.V;if(N.V===V0)N.V=V0.slice();const V=N.V;if(raum===KOPF)D=Math.min(D,.6);
 for(let i=0;i<O.P.length;i++){const P=O.P[i],o=i*Z;if(!P||P[0]!==raum||V[o+11]===40)continue;if(raum===KOPF&&V[o+15]%128!==F3.GR.helm)continue;const w=[P[1]-a[0],P[2]-a[1],P[3]-a[2]],h=dot(w,n);if(h<-3.5||h>2.5||V0[o+3]*n[0]+V0[o+4]*n[1]+V0[o+5]*n[2]<0)continue;const e=add(w,n,-h),d=Math.hypot(...e),x=d/R;if(x>=1)continue;const f=(1-x*x)**2,st=d>.01?D*4*x*(1-x*x)/R/d:0;for(let c=0;c<3;c++){V[o+c]-=n[c]*D*f}const g=norm([0,1,2].map(c=>V[o+3+c]-e[c]*st));for(let c=0;c<3;c++)V[o+3+c]=g[c]}}
F3.ruestStoff=klassen;
})();
