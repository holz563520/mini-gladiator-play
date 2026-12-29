// WAS DIE DATEI TUT: KD8h1 (KAMPF3D_FAHRPLAN.md): Dellen, Schnitte und Löcher. Aus dem Ergebnis der Schadensrechnung (schaden.js) wird eine Spur auf der Rüstung: genau am Ort, in der Größe des Treffers, je Stoff anders. Gilt von selbst für jedes Stück.
//   q=F3.getroffen(q||m, r)   r = Ergebnis von KD4SCHADEN.treffer, m = Mann aus F3.baue. Gibt den Mann mit Spuren zurück (beim ersten Treffer eine eigene Haut, danach immer dasselbe Objekt). m selbst bleibt heil.
//   KD8h1-2: Am Rock zählt die Haltung im Augenblick des Treffers (r.ort.lage = Skelett, kommt von selbst mit, siehe merkeHaltung). Reine Tunika reißt auf, Schnallen und Beschläge bekommen Kerben, weicher Zierrat (Stoffe z#…) und Behang bleiben mit Absicht heil
//   F3.spurVon(r)             nur die Angaben zur Spur oder null, wenn nichts zu sehen ist: {art, …}
//   Für KD8h2: q.narben.je[Teil] = {delle, schnitt, loch, joule}: was das Teil bisher abbekommen hat
// Gemalt wird ins Tonbild (Kerben, Risse, Löcher), eine Delle drückt zusätzlich das Netz ein, dann macht das Licht den Rest und man sieht sie auch am Umriss. Je Bild kostet das nichts, gerechnet wird nur beim Treffer.
// Welcher Stoff an der Stelle liegt, entscheidet jeder Punkt selbst: Am verstärkten Panzer bekommt das Eisen eine Kerbe und das Leder daneben einen Riss.
(function(){'use strict';const{K,TB,BREIT:Z,CY,add,sub,dot,kreuz,norm,cl,mix,fest,RUESTUNG:RU}=F3,CM=2.36/* so viel cm ist ein Figurenpunkt */;
const HAUT=0,METALL=1,LEDER=2,TUCH=3,WEICH=4/* Fell, Federn, Schnüre: bekommt nichts ab, verdeckt aber auch nichts */,RUMPF=100,KOPF=101,ROCK=102;
const hash=(a,b)=>{let h=Math.imul(a*374761393+b*668265263|0,1274126177);h^=h>>>13;h=Math.imul(h,1274126177);return((h^h>>>16)>>>0)/4294967296};
// ════ Farben ════ Der Rand einer Spur richtet sich nach der Farbe des Stücks (KD8h1-2): am dunklen Leder ein heller Riss, am weißen Blech ein dunkler. Je Reihe feste Töne: 0 Rand, 1 Rand im Schatten, 2 dunkler Saum, 3 Grund
const hexe=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255),lum=c=>{const[r,g,b]=hexe(c);return .3*r+.59*g+.11*b},bisHell=(c,z,l)=>{let k=.3;while(k<.9&&lum(mix(c,z,k))<l)k+=.06;return mix(c,z,k)};
const reiheFuer=(kl,c)=>{const l=lum(c);if(kl===METALL)return l<.6?[mix(c,'#fffdf0',.86),mix(c,'#fffdf0',.5),mix(c,'#1f2030',.45),'#33363f']:[mix(c,'#3a3d4c',.62),mix(c,'#3a3d4c',.34),mix(c,'#3a3d4c',.5),'#23242c'];
 if(kl===TUCH)return l<.55?[mix(c,'#fff6e0',.42),mix(c,'#fff6e0',.2),mix(c,'#17110c',.45),mix(c,'#17110c',.65)]:[mix(c,'#fffdf2',.5),mix(c,'#17110c',.22),mix(c,'#17110c',.45),mix(c,'#17110c',.65)];
 return l<.5?[bisHell(c,'#f6dcae',l+(l<.26?.46:.36)),bisHell(c,'#d9a870',l+.22),l<.3?bisHell(c,'#d9a870',l+.15):mix(c,'#120c08',.5),'#15100c']:[mix(c,'#fff2d2',.6),mix(c,'#4a2c18',.4),mix(c,'#2b1a10',.55),'#1b1512']};
(F3.ZUSATZ??=[]).push(B=>{merkeHaltung();const it=Object.values(B.ruestung)[0]||B.m.helm;if(!it&&B.m.nackt)return;const S=B.spur={rand:new Map(),da:new Map()},A=klassen({B,helm:B.m.helm,netz:{namen:B.n.namen,farben:B.n.farben}},1),F=B.n.farben,n=F.length;
 // gleiche Art und fast gleiche Helligkeit teilen sich eine Reihe, die Farbtafel ist knapp
 const reihe=(kl,c)=>{const k=kl+'/'+hexe(c).map(v=>Math.round(v*7)).join();let r=S.da.get(k);if(!r)S.da.set(k,r=B.n.stoff('spur'+k,reiheFuer(kl,c)));return r};
 for(let i=1;i<=n;i++)if(A[i]&&A[i]!==WEICH)S.rand.set(i,reihe(A[i],F[i-1][1]));S.sonst=[0,reihe(METALL,'#8d999f'),reihe(LEDER,'#6b4e34'),reihe(TUCH,B.m.cloth)];S.loch=B.n.stoff('spurLoch',Array(6).fill('#1b1512'));S.wunde=B.n.stoff('spurWunde',['#8f241c','#6d1a16','#4a1010','#330b0c'])});
// Haltung im Augenblick des Treffers: Das Ergebnis der Schadensrechnung bekommt das Skelett des Getroffenen mit (r.ort.lage), die Rechnung selbst bleibt unberührt. Ohne Haltung (gestellte Treffer) gilt das Stehen
const merkeHaltung=()=>{const D=window.KD4SCHADEN;if(!D||D.treffer.mitLage)return;const alt=D.treffer,neu=(I,...x)=>{const l=I.M.skelett?.(),r=alt(I,...x);if(r&&r.ort)r.ort.lage=l;return r};neu.mitLage=alt;D.treffer=neu};
// Klasse je Stoff des Mannes
const KL=new WeakMap(),klassen=(m,neu)=>{if(!neu&&KL.has(m))return KL.get(m);const N=m.netz.namen,F=m.netz.farben,A=new Uint8Array(F.length+1),matVon=c=>{for(const P of Object.values(m.B.ruestung)){const T=RU.toene(P);if([T,T.b,T.e].some(f=>f&&f.g===c))return P.mat}return null},H=m.helm?.material;
 for(const n in N){const i=N[n],g=n.replace(/#\d+$/,''),c=F[i-1][1];A[i]=g==='panzer'?matVon(c)==='metal'?METALL:LEDER:g==='eisen2'||g==='eisen'||g==='zierrat'||g==='schnalle'?METALL:g==='besatz'?matVon(c)==='leather'?LEDER:METALL:g==='kuppel'?H==='metal'?METALL:LEDER:/^einzel|^schuh/.test(g)?Object.values(m.B.ruestung)[0]?.mat==='metal'?METALL:LEDER:g==='rock'||g==='stirn'||g==='gurt'?LEDER:g==='tuch'||n==='gu-tuch'?TUCH:/^gu-/.test(n)?F[i-1].length>6?METALL:LEDER/* Gürtel KD8f0 */:/^h#/.test(n)?METALL/* harter Zierrat KD8g3 */:/^z#/.test(n)?WEICH/* weicher Zierrat und alles, was am Gürtel baumelt (Knochen 45), bleibt mit Absicht ohne Spur */:HAUT}if(!neu)KL.set(m,A);return A};

// ════ Wo liegt jeder Punkt des Tonbilds? ════ einmal je Mann, der getroffen wird. Räume wie in innen-bild.js: Rumpf (ruhende Figur), Kopf, sonst Nummer des Körperteils
const ORT=new WeakMap();
function raumVon(m){const T=KD3PHYSIK.T,tv={[K.kopf]:KOPF,[K.becken]:RUMPF,[K.brust]:RUMPF};for(const s of['R','L'])for(const[a,b]of[['oberarm','oberarm'],['unterarm','unterarm'],['schenkel','schenkel'],['wade','wade'],['fuss','fuss']])tv[K[a+s]]=T[b+s];
 return(V,i)=>{const o=i*Z,a=V[o+11];if(a===40||a===42)return a===40&&V[o]>.5?null/* Deckel */:[ROCK,a===40?V[o+12]:V[o],V[o+1],0];const r=tv[a];return r==null?null:[r,V[o],V[o+1],V[o+2]]}}
function orte(m){let O=ORT.get(m);if(O)return O;const{V,I,tb}=m.netz,wo=raumVon(m),nV=V.length/Z,P=Array(nV);for(let i=0;i<nV;i++)P[i]=wo(V,i);const da=new Uint8Array(TB*TB),q=[],r=[],p=[],n=[],rk=[]/* Punkte am Rock: Nummer, drei Ecken, drei Anteile */;
 for(let i=0;i<I.length;i+=3){const a=P[I[i]],b=P[I[i+1]],c=P[I[i+2]];if(!a||!b||!c)continue;const A=I[i]*Z,B=I[i+1]*Z,C=I[i+2]*Z,au=V[A+6],av=V[A+7],bu=V[B+6],bv=V[B+7],cu=V[C+6],cv=V[C+7],d=(bv-cv)*(au-cu)+(cu-bu)*(av-cv);if(Math.abs(d)<1e-6)continue;
  const x0=Math.max(0,Math.floor(Math.min(au,bu,cu))),x1=Math.min(TB-1,Math.ceil(Math.max(au,bu,cu))),y0=Math.max(0,Math.floor(Math.min(av,bv,cv))),y1=Math.min(TB-1,Math.ceil(Math.max(av,bv,cv)));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=y*TB+x;if(da[k]||!tb[k*4+3])continue;const s=((bv-cv)*(x+.5-cu)+(cu-bu)*(y+.5-cv))/d,t=((cv-av)*(x+.5-cu)+(au-cu)*(y+.5-cv))/d,w=1-s-t;if(s<-.02||t<-.02||w<-.02)continue;da[k]=1;if(a[0]===ROCK)rk.push(q.length,I[i],I[i+1],I[i+2],s,t,w);q.push(k);r.push(a[0]);for(let j=0;j<3;j++){p.push(a[j+1]*s+b[j+1]*t+c[j+1]*w);n.push(V[A+3+j]*s+V[B+3+j]*t+V[C+3+j]*w)}}}
 // Schnalle, Zierstück: gemalte Flecken, ein Punkt im Tonbild je Bildpunkt
 const fleckAb=q.length,B=m.B;for(const f of[...B.schnalle?[{nor:[0,0,1],x:[1,0,0],ax:2,ay:2,...B.schnalle,kn:'becken'}]:[],...B.zier||[],...(B.guertelFlecken||[]).map(f=>({...f,kn:'becken'}))]){const[tx,ty,b,h]=f.muster;for(let y=0;y<h;y++)for(let x=0;x<b;x++){const k=(ty+y)*TB+tx+x;if(da[k]||!tb[k*4+3])continue;da[k]=1;q.push(k);r.push(f.kn==='kopf'?KOPF:RUMPF);const u=x+.5-f.ax;p.push(f.p[0]+f.x[0]*u,f.p[1]+f.x[1]*u+y+.5-f.ay,f.p[2]+f.x[2]*u);n.push(...f.nor)}}
 const je={},zahl=new Uint32Array(256);for(const k of r)zahl[k]++;for(let k=0;k<256;k++)if(zahl[k]){je[k]=new Uint32Array(zahl[k]);zahl[k]=0}for(let i=0;i<r.length;i++)je[r[i]][zahl[r[i]]++]=i;/* je Raum nur die eigenen Punkte durchgehen */
 O={je,fleckAb,rk:Float64Array.from(rk),q:Uint32Array.from(q),p:Float32Array.from(p),n:Float32Array.from(n),P,klasse:klassen(m)};ORT.set(m,O);return O}

// Rock: das fertige Tuch in der Haltung des Treffers (KD8a0-2). Legt die Orte der Punkte am Rock neu und gibt den Weg vom Körperteil in die Achsen des Beckens
function rockLage(m,O,lage){const k=F3.knochen(m,lage?{skelett:lage}:{},{dreh:0}),R=k.rock,g=m.gross||1,V=m.netz.V,ort=(j,z,c)=>R[(z*49+(j+96)%48)*4+c],E=new Map(),D=O.ecken??=new Float64Array(O.P.reduce((n,p)=>n+(p?p[0]===ROCK:0),0)*6),
  ecke=i=>{let e=E.get(i);if(e!=null)return e;const o=i*Z,x=V[o+11]===40?V[o+12]:V[o],y=cl(V[o+1],0,8),j=Math.floor(x),u=x-j,z=Math.min(7,y|0),h=y-z,zo=Math.max(0,z-1),zu=Math.min(8,z+2);e=E.size*6;E.set(i,e);for(let c=0;c<3;c++)D[e+c]=(ort(j,z,c)*(1-u)+ort(j+1,z,c)*u)*(1-h)+(ort(j,z+1,c)*(1-u)+ort(j+1,z+1,c)*u)*h;const n=norm(kreuz([0,1,2].map(c=>ort(j,zu,c)-ort(j,zo,c)),[0,1,2].map(c=>ort(j+1,z,c)-ort(j-1,z,c))));for(let c=0;c<3;c++)D[e+3+c]=n[c];return e},r=O.rk;
 let a=0,b=0,c=0,a0=-1,b0=-1,c0=-1;for(let i=0;i<r.length;i+=7){if(r[i+1]!==a0)a=ecke(a0=r[i+1]);if(r[i+2]!==b0)b=ecke(b0=r[i+2]);if(r[i+3]!==c0)c=ecke(c0=r[i+3]);const j=r[i]*3,s=r[i+4],t=r[i+5],w=r[i+6];for(let d=0;d<3;d++){O.p[j+d]=D[a+d]*s+D[b+d]*t+D[c+d]*w;O.n[j+d]=D[a+d+3]*s+D[b+d+3]*t+D[c+d+3]*w}}
 const zu=v=>k.VR.becken.map(a=>dot(a,v)/g/g),mal=F3.mal;return(teil,p,ri,kante)=>{const M=k.VR[teil];return{p:zu(sub(add(k.VO[teil],mal(M,p)),k.VO.becken)),ri:norm(zu(mal(M,ri))),kante:kante&&norm(zu(mal(M,kante)))}}}

// ════ Was für eine Spur? ════ Maße in Figurenpunkten. halb = halbe Länge, tief = so weit gibt das Blech nach
F3.spurVon=r=>{if(!r||!r.ort)return null;const b=r.blech[0],S={...r.ort,winkel:r.winkel,teil:b?.id||null,joule:b?b.joule:r.joule,stoff:b?.stoff};
 if(!b)return r.hieb.art==='stumpf'?null:!r.fleisch?{...S,flach:1,art:'schlitz',halb:1.8}/* nur geschürft: Stoff reißt trotzdem */:{...S,wund:1,art:r.hieb.art==='schnitt'?'schlitz':'loch',halb:r.hieb.art==='schnitt'?cl(r.hieb.lang*.75/CM,1.6,3.8):cl(r.hieb.breite/2/CM*1.25,1,1.9)};
 if(b.joule<5)return null;const E=b.joule;
 if(b.wie==='durch')return r.hieb.art==='schnitt'?{...S,art:'schlitz',halb:cl(r.hieb.lang*.75/CM*(.75+E/600),1.8,4.6),tief:.5}:{...S,art:'loch',halb:cl(r.hieb.breite/2/CM*1.25,1,1.9),tief:.6};
 if(b.wie==='gleitet')return{...S,art:'schramme',halb:cl(1.9+E/40,2,4.2),laengs:r.hieb.art==='stich'};
 if(b.wie==='haelt')return r.hieb.art==='schnitt'?{...S,art:'kerbe',halb:cl(r.hieb.lang*.6/CM*(.75+E/300),1.6,4),tief:cl(E/260,.15,.6)}:{...S,art:'stichel',halb:.8,tief:cl(E/200,.1,.5)};
 // Wucht: je kleiner die Fläche, desto tiefer, je mehr Energie, desto weiter
 const dicht=E/b.flaeche,halt=b.delle||18;if(E<22)return null;return{...S,art:'delle',halb:1.15+Math.sqrt(b.flaeche/Math.PI)/CM+Math.sqrt(E)*.09,tief:cl(.35+.75*dicht/halt,.4,1.7)}};

// ════ Malen ════
let ZAEHLER=0;
F3.getroffen=(q,r)=>{const S=F3.spurVon(r),m=q.narben?q.vorlage:q;if(!S||!m.B.spur)return q;const O=orte(m),T=KD3PHYSIK.T,t=S.t;
 // Ort am Körperteil → Raum des Bildes. Über Schenkel, Knie und Unterleib liegt der Rock: Er bekommt seine Spur dort, wo die Klinge das Tuch in dieser Haltung trifft
 const L=[t===T.kopf?[KOPF,S]:t===T.brust?[RUMPF,{...S,p:[S.p[0],S.p[1]+CY,S.p[2]]}]:t===T.becken?[RUMPF,{...S,p:[S.p[0],S.p[1]-30,S.p[2]]}]:[t,S]],teil=t===T.becken?'becken':['schenkelR','schenkelL','wadeR','wadeL'].find(n=>T[n]===t);
 if(teil&&O.rk.length)L.unshift([ROCK,{...S,art:{kerbe:'schlitz',stichel:'loch'}[S.art]||S.art/* hält der Panzer am Bein, ist das weiche Tuch davor trotzdem durch */,...rockLage(m,O,S.lage)(teil,t===T.becken?[S.p[0],S.p[1]-30,S.p[2]]:S.p,S.ri,S.kante)}]);
 let neu=null;for(const[raum,s]of L){const A=anker(O,m,raum,s.p,s.ri,S.flach);if(!A)continue;if(!neu)neu=q.narben?q:heilKopie(m);praege(neu,O,raum,A,s)}
 if(!neu)return q;const N=neu.narben;N.stand=++neu.netz.stand;N.L.push({...S,lage:null});if(S.teil){const j=N.je[S.teil]??={delle:0,schnitt:0,loch:0,joule:0};j[S.art==='delle'?'delle':S.art==='loch'||S.art==='schlitz'?'loch':'schnitt']++;j.joule+=S.joule}return neu};
const heilKopie=m=>({...m,vorlage:m,narben:{nr:++ZAEHLER,stand:0,L:[],je:{}},netz:{...m.netz,tb:m.netz.tb.slice(),stand:0,maske:new Uint8Array(TB*TB)/* 1 Delle, 2 Kerbe, 3 Rand, 4 Loch: Schlimmeres bleibt sichtbar */}});
// Wo die Waffe das Blech zuerst berührt: auf ihrer Bahn der äußerste Punkt, der zu ihr zeigt
function anker(O,m,raum,p,ri,flach){const RO=raum===ROCK;let b=null,bs=1e9,c=null,cd=RO?1.3:2.6;const tb=m.netz.tb;for(const i of O.je[raum]||[]){const j=i*3,x=O.p[j]-p[0],y=O.p[j+1]-p[1],z=O.p[j+2]-p[2],s=x*ri[0]+y*ri[1]+z*ri[2];if(s<(RO?-14:-9)||s>(RO?1.5:5))continue;if(O.n[j]*ri[0]+O.n[j+1]*ri[1]+O.n[j+2]*ri[2]>-.08)continue;if(O.klasse[tb[O.q[i]*4]]===WEICH)continue;const d=Math.sqrt(Math.max(0,x*x+y*y+z*z-s*s));if(d<.7){if(s<bs){bs=s;b=i}}else if(d<cd){cd=d;c=i}}
 const i=b??c;if(i==null)return null;const kl=O.klasse[tb[O.q[i]*4]];if(!kl||flach&&kl!==TUCH)return null;const j=i*3;return{k:O.q[i],a:[O.p[j],O.p[j+1],O.p[j+2]],n:norm([O.n[j],O.n[j+1],O.n[j+2]])}}
function praege(q,O,raum,{a,n,k:k0},S){const tb=q.netz.tb,MA=q.netz.maske,F=q.B.spur,HA=q.B.HA;
 // Achsen auf dem Blech: e1 den Schnitt entlang, e2 quer dazu und nach unten
 const flach=v=>{const w=add(v,n,-dot(v,n));return Math.hypot(...w)>.25?norm(w):null},e1=(S.laengs?flach(S.ri):flach(S.kante||[0,0,0]))||flach([.8,.6,.2])||flach([0,1,0]);let e2=norm(kreuz(n,e1));if(e2[1]<0||Math.abs(e2[1])<.05&&e2[0]<0)e2=e2.map(v=>-v);
 const k0Leder=O.klasse[q.vorlage.netz.tb[k0*4]]===LEDER,R=S.halb,D=S.tief||0,saat=S.p[0]*31+S.p[1]*17|0,rohr=Math.max(3,R+2);
 for(const i of O.je[raum]){const j=i*3;if(Math.abs(O.p[j]-a[0])>7||Math.abs(O.p[j+1]-a[1])>7||Math.abs(O.p[j+2]-a[2])>7)continue;const w=[O.p[j]-a[0],O.p[j+1]-a[1],O.p[j+2]-a[2]];const h=dot(w,n);if(h<-3||h>2||O.n[j]*n[0]+O.n[j+1]*n[1]+O.n[j+2]*n[2]<.15)continue;const u=dot(w,e1),v=dot(w,e2);if(Math.abs(u)>rohr||Math.abs(v)>rohr)continue;
  const k=O.q[i],eigen=q.vorlage.netz.tb[k*4],kl=O.klasse[eigen];if(!kl||kl===WEICH||S.flach&&kl!==TUCH)continue;const met=kl===METALL,/* Schnallen, Nieten und Beschläge halten, wo nur das Leder oder der Stoff darum reißt */art=met&&(!S.teil||S.stoff==='Leder'||raum===ROCK)?{schlitz:'kerbe',loch:'stichel'}[S.art]||S.art:S.art,breit=met&&raum===ROCK?.7:1.4/* ein Haken ist nur zwei Punkte breit */,au=Math.abs(u)/R,x=k%TB,y=k/TB|0,fl=i>=O.fleckAb,rand=F.rand.get(eigen)||F.sonst[kl],
   setz=(stufe,c,ton)=>{if(MA[k]>stufe)return;MA[k]=stufe;tb[k*4]=c;tb[k*4+1]=fl&&ton<16?fest(ton||1):ton;tb[k*4+2]&=~2};
  if(art==='delle'){const d=Math.hypot(u,v)/R,o=w[1]/R;if(kl===TUCH)continue;
   if(met){/* oben die Kante im Schatten, unten fängt der Rand das Licht, in einer tiefen Delle ist der Grund dunkel. Feste Töne, sonst springt jeder Punkt beim Drehen einzeln um */const g0=q.vorlage.netz.farben[eigen-1].length>6?2:1;if(d>1.08)continue;if(o>.32&&d>.42){/* auf den schmalen Platten des verstärkten Panzers macht das eingedrückte Netz das Licht allein, gemalt sprang es dort */if(S.stoff==='Metall')setz(1,eigen,3)}else if(d<1&&o<(S.stoff==='Metall'?-.08:.12))setz(1,eigen,S.stoff==='Metall'?D>1&&d>.5&&o<-.3?fest(g0+3):2:fest(g0+(o<-.2?4:2)))}
   else{/* Leder beult nicht: gequetscht und dunkel, quer darüber ein gezackter heller Sprung mit einem kurzen Ast. Die schmalen Lederstreifen am Blech bleiben, wie sie sind, dort flackerte es nur */if(!k0Leder)continue;const z=u+R*.95,za=R*.34*(Math.abs(((z/(R*.72))%2+2)%2-1)*2-1),ast=Math.abs(u-R*.18-(v-za)*.35)<.8&&v>za&&v<R*.8;if(au<.92&&Math.abs(v-za)<.85*(1-.5*au*au))setz(2,rand,fest(0));else if(ast)setz(2,rand,fest(1));else if(d<.95)setz(1,eigen,2)}continue}
  if(kl===TUCH){/* Stoff reißt auf, darunter ist Haut, in der Mitte die Wunde. Ein stumpfer Schlag oder eine Schramme lässt ihn ganz */if(art!=='loch'&&art!=='schlitz'&&art!=='kerbe')continue;const L1=art==='loch'?R*1.15:R*1.05,f=Math.abs(u)/L1;if(f>1.12)continue;const b=art==='loch'?Math.sqrt(Math.max(0,1-f*f))*R*.95:(S.flach?.75:1.25)*Math.sqrt(Math.max(0,1-f*f)),A=Math.abs(v);
   if(A<b)S.teil?setz(4,F.loch,fest(0))/* darunter liegt Panzer, keine Haut */:S.wund&&A<Math.max(.55,b*.6)&&f<.85?setz(4,F.wunde,fest(f<.55?2:1)):setz(3,HA,fest(v<0?3:1));else if(A<b+1.1)setz(2,rand,v>0?fest(0):fest(2));continue}
  if(art==='loch'){const d=Math.hypot(u/R,v/Math.max(.95,R*.75));if(d<1)setz(4,F.loch,fest(0));else if(d<2.05)v>-.35*R?setz(3,rand,fest(0)):setz(3,rand,fest(2));continue}
  if(art==='schlitz'){if(au>1.1)continue;const b=(met?.8:1)*Math.sqrt(Math.max(0,1-au*au))+.15;if(Math.abs(v)<b&&au<1)setz(4,F.loch,fest(0));else if(v>0&&v<b+1.7)setz(3,rand,fest(0));else if(k0Leder&&!met&&v<0&&v>-b-1)setz(3,rand,fest(2));continue}
  if(au>1)continue;
  if(art==='kerbe'){const b=.78*Math.sqrt(1-au*au)+.25;if(Math.abs(v)<b)setz(2,rand,fest(met?3:1)/* im Leder nur angeritzt: rohes Leder, kein Loch */);else if(v>0&&v<b+breit)setz(2,rand,fest(0));continue}
  if(art==='stichel'){if(Math.abs(u)<1.15&&Math.abs(v)<1.05)setz(2,rand,fest(3));else if(Math.abs(u)<2.2&&v>-.9&&v<2.4)setz(2,rand,fest(0));continue}
  if(art==='schramme'){if(Math.abs(v-Math.sin(u*.9)*.25)<.75)setz(2,rand,fest(au>.6?1:0));else if(v>0&&v<1.7&&au<.75)setz(2,rand,fest(2))}}
 if(D>.3&&raum!==ROCK&&!(S.art==='delle'&&k0Leder))drueck(q,O,raum,a,n,S.art==='delle'?R*1.15:R*1.2,D)}
// Delle: das Netz gibt nach, die Richtungen kippen zur Mitte, so fällt das Licht von selbst richtig
function drueck(q,O,raum,a,n,R,D){const N=q.netz,V0=q.vorlage.netz.V;if(N.V===V0)N.V=V0.slice();const V=N.V;if(raum===KOPF)D=Math.min(D,.6);
 for(let i=0;i<O.P.length;i++){const P=O.P[i],o=i*Z;if(!P||P[0]!==raum)continue;if(raum===KOPF&&V[o+15]%128!==F3.GR.helm)continue;const w=[P[1]-a[0],P[2]-a[1],P[3]-a[2]],h=dot(w,n);if(h<-3.5||h>2.5||V0[o+3]*n[0]+V0[o+4]*n[1]+V0[o+5]*n[2]<0)continue;const e=add(w,n,-h),d=Math.hypot(...e),x=d/R;if(x>=1)continue;const f=(1-x*x)**2,st=d>.01?D*4*x*(1-x*x)/R/d:0;for(let c=0;c<3;c++){V[o+c]-=n[c]*D*f}const g=norm([0,1,2].map(c=>V[o+3+c]-e[c]*st));for(let c=0;c<3;c++)V[o+3+c]=g[c]}}
F3.ruestStoff=klassen;
})();
