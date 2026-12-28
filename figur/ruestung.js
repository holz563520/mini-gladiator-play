// WAS DIE DATEI TUT: Muster der Rüstungen für den neuen Körper (KOERPER_FAHRPLAN.md, freigegeben mit PK1b): Leder, gemischt und Metall in Güte 0 bis 6, Rock, Schulterstück, drei Arsenal-Sätze mit abstehenden Teilen, drei Gürtel. Dazu für das Spiel (PK3a, nur mit ?pk=1): die Güte an der Form (Rocksaum, Schulterkappe, Knie, Schulterkamm), Löcher in zerbrochener Rüstung und Gebrauchsspuren in groben Punkten. Gehört zu teile.js und wird vor ihr geladen. MG.figurRuestung, in Node module.exports.
// Wort für Wort aus prototypes/koerper-skizze/ruestung.js, damit sich Änderungen am Muster leicht übertragen lassen. Unterschiede: Das hintere Glied dunkelt teile.js ab (hier steht immer der volle Ton), F ist die Figur aus teile.js, Q die Quelle (itemLook, beltArt, armorItems).
// Gibt nur Farben je Körperpunkt zurück, die Form gehört dem Körper: null = Haut oder Kleid darunter, undefined = kennt das Stück nicht (übrige Arsenal-Sätze, dann nimmt teile.js deren Bild).
// Gröbe wie am runden Kopf: Flächen und Bänder von mindestens zwei Punkten, je Fläche Grund, Schatten, ein Licht. Was absteht, malen nur abArm, abBein und abRumpf: eigene Lage mit eigenem Umriss, fest am Gelenk.
(function(W){'use strict';
const bauen=({misch,dunkel,hell,cl,B,N})=>{const RAD=Math.PI/180,sinG=t=>Math.sin(t*RAD),cosG=t=>Math.cos(t*RAD),KUPFER='#c16d49',R={};
// ── Töne ── g Grund, d Schatten, h Halbschatten, l Licht; b Besatz; e Eisen oder Zierstück; s Stein
const satz=(g,l,f=.3)=>{const d=dunkel(g,f);return{g,d,h:misch(g,d,.5),l:l||hell(g,.3)}};
const SAETZE={};
const TOENE=new Map();function toene(m){if(m.T)return m.T;const L=m.L,k=[m.mat,m.q,m.grund,m.NR&&m.NR.nr,L.metal,L.leather,L.dark,L.edge,L.trim,L.stud,L.gem,L.cloth].join();let T=TOENE.get(k);if(!T){T=mische(m);if(TOENE.size>400)TOENE.clear();TOENE.set(k,T)}return m.T=T}
function mische(m){const L=m.L,med=m.mat==='medium',led=m.mat==='leather',nr=m.NR&&m.NR.nr;if(nr&&SAETZE[nr])return SAETZE[nr].farben;
 const g=satz(med?L.leather:m.grund,med?hell(L.leather,.16):led?misch(m.grund,L.edge,.62):misch(m.grund,L.edge,.78));if(led)g.d=misch(m.grund,L.dark,.7),g.h=misch(g.g,g.d,.5);
 return{...g,e:satz(L.metal,misch(L.metal,L.edge,.78)),b:satz(L.trim,hell(L.trim,.45),.34),st:L.stud||L.edge,s:L.gem||(m.q>=5?L.cloth:KUPFER),rost:misch(L.metal,'#7d4527',.62)}}
// Rolle einer Farbe: grund, halbschatten, schatten, licht, saum, zier
const ROLLEN=new WeakMap(),NAME={g:'grund',h:'halbschatten',d:'schatten',l:'licht'};R.rolle=(T,c)=>{let r=ROLLEN.get(T);if(!r){ROLLEN.set(T,r=new Map());const nimm=(S,saum)=>{for(const k of'gdhl')if(S[k]&&!r.has(S[k]))r.set(S[k],saum&&k!=='d'?'saum':NAME[k])};nimm(T);if(T.e)nimm(T.e);if(T.b)nimm(T.b,true)}return r.get(c)||'zier'};
const art=m=>m.NR?SAETZE[m.NR.nr]:null;
// Lichtseite −1 … 1 quer zum Glied (−1 = Schatten links, wie am Kopf)
const seite=(p,q,o)=>{const dx=q.x-p.x,dy=q.y-p.y,l=Math.hypot(dx,dy)||1,v=dy/l*-.8-dx/l*.6;return(v>=0?-1:1)*o.s/(o.h||1)};
const oval=(a,b,A,Bb,r,s)=>((a-A)/r)**2+((b-Bb)/s)**2<1,ton=(T,sch,li)=>sch?T.d:li?T.l:T.g;

// ══════ Glieder ══════ teil: ua Oberarm, fa Unterarm, t Schenkel, sh Schienbein. u Weg vom Körper weg, L Länge
R.WERK={satz,oval,ton,muschel:(...a)=>muschel(...a)};/* PK3b: für arsenal.js und neue Sätze */R.toene=toene;R.glied=(m,p,q,o,teil)=>{const T=toene(m),A=art(m),u=o.u,L=o.len,t=seite(p,q,o),rand=o.h-Math.abs(o.s),sch=t<0&&rand<1.6,k=teil.slice(1),z=c=>c||null;
 const unten=k==='fa'||k==='sh',knoechel=k==='sh'&&L-u<2.4,ende=k==='sh'?L-u-2.4:L-u,li=t>.05&&t<.85&&u>(k==='sh'?5:2)&&u<(k==='sh'?5:2)+Math.min(5,L*.4);
 if(A)return z(knoechel&&!A.eigen/* PK3b: neue Sätze malen auch den Knöchel selbst, dort kann Haut sein */?sch?T.d:T.g:A.glied(T,{knoechel,u,L,t,sch,li,ende,k,teil,unten,rand,s:o.s,h:o.h}));if(m.NR)return undefined;
 if(knoechel)return z(sch?T.d:T.g);/* über dem Fuß nichts Kleines */const Q=m.q,mitte=Math.abs(u-L*.52),band=F=>ton(F,sch,t>.1&&t<.8);
 if(m.mat==='leather'){
  if(unten&&Q===6&&mitte<2&&Math.abs(o.s)<2)return z(mitte<1&&Math.abs(o.s)<1?T.s:band(T.b));
  if(unten&&ende<2.2)return z(Q>=5?band(T.b):Q?T.d:sch?T.d:T.h);if(!unten&&ende<1.3)return z(T.d);
  if(Q===5&&unten&&u>=(k==='sh'?3:1)&&u<(k==='sh'?5:3))return z(band(T.b));
  if(Q===0){const w=(u+t*1.6+20)%6;if(unten&&w<1.4)return z(T.d);return z(ton(T,sch,li&&w>2))}/* Schnur, schräg gewickelt */
  if(Q===2||Q===3){if(unten&&mitte<1.2)return z(T.d);if(Q===3&&unten&&Math.abs(mitte-3.4)<1&&Math.abs(o.s)<1)return z(T.st)}
  if(Q===4||Q===5){if(u>2&&(u%4)<1.1&&!(!unten&&ende<3))return z(T.d);return z(ton(T,sch,t>.1&&t<.75&&(u%4)>=1.1&&(u%4)<2.4&&li))}/* Lagen */
  return z(ton(T,sch,li))}
 if(m.mat==='medium'){const E=T.e;
  if(unten&&Q>=3&&k==='sh'&&u<4.2)return z(u>3?T.d:ton(E,sch,t>0&&u<2));/* Kniekappe */
  if(unten&&ende<2.2)return z(Q>=5?band(T.b):Q>=4?band(E):T.d);if(!unten&&ende<1.3)return z(T.d);
  if(Q===0)return z(unten&&mitte<2.6&&t>-.55?mitte>1.7&&u>L*.52?E.d:E.g:ton(T,sch,false));
  if(Q<=2){const n=Q===1?6:4.6,v=(u-1.5+n)%n;if(u>1.5&&v<2.9)return z(v>=2?E.d:ton(E,sch,t>.1&&t<.8&&v<1));return z(sch?T.d:T.g)}
  if(k==='fa'&&Q===6&&Math.abs(u-L*.6)<2&&Math.abs(o.s)<2)return z(Math.abs(u-L*.6)<1&&Math.abs(o.s)<1?T.s:band(T.b));
  if(u>1.6&&t>-.5&&t<.72)return z(t<-.12?E.d:t>.2&&u>L*.3&&u<L*.62?E.l:E.g);return z(sch?T.d:T.g)}
 // Metall
 if(k==='sh'&&Q>=2&&u<4.2)return z(u>3?T.d:sch?T.d:t>0&&u<2.2?T.l:Q>=5&&u<1?T.b.g:T.g);if(k==='fa'&&Q>=3&&u<3.2)return z(u>2.2?T.d:sch?T.d:T.g);
 if(unten&&ende<(Q>=3?2.4:1.5))return z(band(T.b));if(!unten&&ende<1.3)return z(T.d);
 if(Q===0){if(unten&&mitte<1.1)return z(sch?T.b.d:T.b.g);if(Math.floor(u/3)%3===1&&t>-.2&&t<.75&&u%3<2.2)return z(T.rost)}
 if(Q===3&&unten&&Math.abs(u-L*.62)<1)return z(band(T.b));
 if(Q===5&&unten&&Math.abs(u-(k==='sh'?5:4))<1)return z(band(T.b));
 if(Q===6&&k==='fa'&&Math.abs(u-L*.62)<2&&Math.abs(o.s)<2)return z(Math.abs(u-L*.62)<1&&Math.abs(o.s)<1?T.s:band(T.b));
 return z(sch?T.d:t<-.1&&rand<2.7?T.h:li?T.l:T.g)};

// ══════ Schulterstück ══════ e.u Weg vom Gelenk, L Länge der Kappe; x0…y1 Kasten der Kappe
R.kappe=m=>m&&m.form&&!m.NR?[5,6.2,7.2,7.2,8,8.8,9.4][m.q]:m&&!m.NR&&m.q>=4?8:7.2;/* PK3a: je besser, desto weiter reicht das Schulterstück */
R.schulter=(m,x,y,e,k,side,back)=>{const T=toene(m),A=art(m),Q=m.q,u=e.u,ende=k.L-u,mx=(k.x0+k.x1+1)/2,b=(k.x1-k.x0+1)/2,f=(x+.5-mx)/b,z=y-k.y0,sch=x<=k.x0+1+(z>3?1:0),li=f>-.25&&f<.62&&z>=1&&z<3,cy=(k.y0+k.y1)/2+.5;
 if(A)return A.schulter(T,{u,ende,f,z,sch,li,x,y,mx,cy,side,back});if(m.NR)return undefined;
 const F=m.mat==='medium'?T.e:T,rand=G=>sch?G.d:f>-.1&&f<.6?G.l:G.g,stein=Q===6&&Math.abs(x+.5-mx)<2&&Math.abs(y+.5-cy)<2;if(stein)return Math.abs(x+.5-mx)<1&&Math.abs(y+.5-cy)<1?T.s:T.b.g;
 if(m.mat==='leather'){if(ende<(Q>=5?2.1:1.6))return Q>=5?rand(T.b):Q?T.d:sch?T.d:T.h;if(Q===0&&Math.abs(f-.1)<.4&&z>=2&&z<5)return z===2?T.d:T.l;if((Q===2||Q>=4)&&ende>=3.6&&ende<4.7)return T.d;if(Q===3&&(Math.abs(Math.abs(x+.5-mx)-2.5)<1)&&Math.abs(y+.5-cy)<1)return T.st;return ton(T,sch,li)}
 if(m.mat==='medium'){if(Q===0)return Math.abs(f)<.5&&z>=1&&z<5?z===4?F.d:F.g:sch?T.d:ende<1.6?T.d:T.g;if(ende<1.8)return Q>=5?rand(T.b):Q>=2?sch?F.d:F.g:T.d;if(Q<=2)return u<3?ton(F,sch,li):sch?T.d:T.g;if(ende>=1.8&&ende<2.8)return T.d;return ton(F,sch,li)}
 if(ende<(Q>=4?2.1:1.5))return rand(T.b);if(Q===0){if(Math.abs(f+.05)<.22)return T.b.g;if(f>.25&&z>=3&&z<5)return T.rost}if(Q>=2&&ende>=3.6&&ende<4.6)return T.d;if(Q>=5&&z===0)return T.b.l;return ton(T,sch,li)};

// ══════ Brust und Rücken ══════ P Lage auf dem Körper (s quer, vorn, st gestaucht), w halbe Breite; c {vz erste Zeile, gurt erste Gurtzeile, br Brustunterkante, fat, zaehl}
R.brust=(m,x,p,q,P,c)=>{const T=toene(m),A=art(m),Q=m.q,y=q.y,w=q.a,back=!P.vorn,dx=P.s*w,a=Math.abs(dx),z=y-c.vz,zu=c.gurt-1-y,links=x-p.l,rechts=p.r-x,sch=links<2,hs=links<3,eng=P.st>2.2,H=c.gurt-c.vz,br=c.br-c.vz;if(P.st<2&&a<1.5)c.zaehl[back?'ruecken':'brust']++;
 const O={dx,a,z,zu,w,back,sch,hs,eng,H,br,s:P.s,links,rechts,fat:c.fat};if(A)return A.brust(T,O);if(m.NR)return undefined;
 const naht=Math.abs(P.s)>.95&&z>6&&!eng,rand=F=>sch?F.d:F.g,band=F=>sch?F.d:dx>-w*.1&&dx<w*.5&&!back?F.l:F.g;
 // Die Platte: Brust und Bauch als Wölbung getrieben, hinten Schulterblätter und Rückgrat. Ein Bogen, ein Licht je Hälfte, mehr nicht
 const platte=(F,schlicht)=>{if(sch||naht)return F.d;if(eng)return hs?F.h:F.g;const n=a/w;
  if(back){if(a<1&&z>3&&zu>1)return z>br?F.d:F.h;const bo=br-1-Math.pow(Math.max(0,n-.25),1.3)*7,v=z+.5-bo;if(n>.25&&n<.86&&v>=0&&v<(n<.6?2:1))return n<.6?F.d:F.h;if(oval(dx,z,w*.45,br-4.5,w*.26,1.6))return F.l;return hs?F.h:F.g}
  const bo=br+.5-2.6*Math.pow(Math.abs(n-.45)/.55,2),v=z+.5-bo;if(n>.08&&n<.95&&v>=0&&v<(n>.2&&n<.75?2:1))return v<1?F.d:F.h;if(a<1&&z>br-4&&z<br)return F.d;if(oval(dx,z,w*.46,br-4.6,w*.27,1.7))return F.l;if(!schlicht&&oval(dx,z,-w*.42,br-4.6,w*.22,1.1))return F.l;
  if(!schlicht&&z>br+2&&zu>0){if(c.fat>.4){const b=H-2.4-2.6*(a/w)**2,d=z+.5-b;if(d>=0&&d<1)return F.d;if(oval(dx,z,w*.3,br+4,w*.28,1.5))return F.l}else{if(a<1)return F.h;if(a<w*.55&&(z===br+4))return F.h}}return hs?F.h:F.g};
 if(m.mat==='leather'){const saum=Q>=5?2:Q?2:1;
  if(z===0||zu<saum&&!(Q===0&&(Math.floor(dx+20)%5)<2&&zu===0))return Q>=5?z?band(T.b):T.b.g:T.d;if(Q>=4&&z===1)return Q>=5?T.d:Math.floor(dx+40)%4<2?T.st:T.d;if(sch||naht)return T.d;if(eng)return T.g;
  if(Q===0){if(back?dx>1&&dx<w*.7&&z>4&&z<11:dx>-w*.62&&dx<-w*.62+6&&z>br-1&&z<br+5){const o=back?z===5||z===10:z===br||z===br+4;return o?T.d:T.l}if(back?a<1:Math.abs(dx-(w*.55-z*.28))<.6&&z>2)return T.h;return hs?T.h:T.g}
  if(Q===1){if(a<1&&z>1)return z%4<2?back?T.d:T.st:T.d;if(back)return hs?T.h:T.g;return oval(dx,z,w*.5,br-4.5,w*.26,1.6)?T.l:hs?T.h:T.g}
  if(Q<=3){const n=(z-2)/(H-4),g=Math.abs(a-(Math.abs(1-2*n))*w*.72);if(g<1.15&&n>=-.05&&n<=1.05)return T.d;if(back&&a<.8&&n>.62)return T.h;if(!back&&oval(dx,z,w*.62,br-2.6,w*.2,1.4))return T.l;return hs?T.h:T.g}
  const ab=z-(Q===6&&!back?br+1:3);if(ab>=0){const r=Math.floor(ab/4),v=ab%4,f=((dx+(r&1?3.5:0)+63)%7);if(v===3)return f<1.6?T.g:T.d;if(f<1&&v>0)return T.h;return v===0&&!back&&dx>0&&dx<w*.5&&r<2?T.l:hs?T.h:T.g}/* Schuppen, sieben breit, vier hoch */return hs?T.h:oval(dx,z,w*.46,br-4.4,w*.27,1.6)&&!back?T.l:T.g}
 if(m.mat==='medium'){const E=T.e;if(zu===0||z===0)return Q>=5?rand(T.b):T.d;if(Q>=5&&zu===1)return band(T.b);
  if(Q===0){const r=Math.hypot(dx-(back?-w*.1:w*.12),(z-br+1.5)*1.05);if(!eng&&r<4.6)return r>3.7?E.d:dx>0&&z<br-2?E.l:E.g;if(Math.abs(Math.abs(dx+(back?-1:1)*(z-br+1.5)*.8))<1&&!eng)return T.d;return sch||naht?T.d:hs?T.h:T.g}
  if(Q<=2){const b=w*.66,o=3,u=br+4;if(Q===2&&z<4&&a>w*.5&&!eng)return z===3?T.d:sch?E.d:E.g;if(!eng&&a<b&&z>=o&&z<=u&&!(a>b-1.2&&(z===o||z===u))){if(z===u||dx<-b+1.6)return E.d;if(back&&a<1)return E.d;if(oval(dx,z,b*.5,o+2.6,b*.3,1.5))return E.l;return E.g}if(a>b&&Math.abs(z-br)<1.1)return T.d;return sch||naht?T.d:hs?T.h:T.g}
  const n=Q===3?6:5,o=z-2;if(o>=0&&zu>=(Q>=5?2:1)){const v=o%n;if(v===n-1)return T.d;const f=(dx+66.5)%7;if(sch||naht)return E.d;if(!eng&&f<1)return E.d;return v===n-2?E.h:v===0&&!back&&dx>-w*.1&&dx<w*.6?E.l:E.g}return sch?T.d:T.g}
 // Metall
 const saum=Q>=4?2:1;if(z===0)return Q>=1?rand(T.b):T.d;if(Q>=4&&z===1&&!eng)return sch?T.b.d:T.b.h;if(zu<saum)return band(T.b);
 if(Q===0){const n=dx*(back?-1:1);if(!eng&&Math.abs(n*.95-(z-br+1))<1.3)return T.b.g;if(!eng&&(oval(n,z,-w*.4,br+4,2.6,1.7)||oval(n,z,w*.55,br-4,2.2,1.4)))return T.rost}
 if(Q===3&&z>br+1){const v=(z-br-2)%3;return v===2?T.d:sch?T.d:v===0?dx>-w*.2&&dx<w*.55&&!eng&&!back?T.l:T.g:T.g}/* Bauch aus Schienen */
 if(Q===3&&z===br+1)return rand(T.b);
 return platte(T,false)};

// ══════ Zierstück ══════ sitzt flach auf dem Panzer und dreht mit wie die Schnalle: schmaler statt verzerrt, von der anderen Seite nichts. [Winkel, Mitte ab Brustunterkante, Zeilen]
const KNOPF=['.ll.','llgg','ggdd','.dd.'],STERN=['..ll..','.llgg.','ggssgg','ggssgg','.ggdd.','..dd..'];
R.zier=(m,c,Q,psi,set)=>{const A=art(m),T=toene(m),q=m.q;if(m.NR&&!A)return;const L=A?A.zier||[]:m.mat==='leather'?q===3?[[90,-2,KNOPF],[270,-2,KNOPF]]:q===6?[[90,-4,STERN]]:[]:m.mat==='medium'?q===1||q===2?[[90,-1,KNOPF]]:q===6?[[90,-3,STERN]]:[]:q===5?[[90,-4,KNOPF]]:q===6?[[90,-4,STERN]]:[];
 for(const[w,dy,Z]of L){const h=Z.length,b0=Z[0].length,y0=c.br+dy-(h>>1),qm=Q.find(z=>z.y===y0+(h>>1)),o=qm&&ort(qm,w,psi);if(!o||o.zu<.3)continue;const b=Math.max(1,Math.round(b0*Math.min(1,o.zu*1.15))),x0=Math.round(o.x-b/2);
  for(let j=0;j<h;j++){const z=Q.find(z=>z.y===y0+j);for(let i=0;i<b;i++){const k=Z[j][Math.min(b0-1,Math.floor((i+.5)/b*b0))],x=x0+i;if(k==='.'||x<z.l||x>z.r)continue;set(x,z.y,k==='s'?T.s:T.b[k])}}}};

// ══════ Rock ══════ Streifen vier breit, unten ein Beschlag. X Lage auf dem Rock, y Zeile, l/r Rand, bis letzte Zeile
R.rock=(m,X,x,y,l,r,bis,cloth)=>{const s=((X%5)+5)%5,sch=x-l<2,Q=m?m.q:0,A=m&&art(m),T=m&&toene(m),F=m&&m.form&&!A;if(A){if(m.form&&s<2&&y>-26&&x>l+2&&x<r-2)return cloth;/* PK3b: Mannschaftsfarbe auch bei jedem Arsenal-Satz */if(A.rock)return A.rock(T,{s,X,x,y,l,r,bis,sch,cloth});const g=T.rock;return sch||s===0||y===-27?dunkel(g,.3):y>=bis-1&&s!==1?y===bis?dunkel(g,.3):hell(g,.12):g}const g=m.mat==='metal'?'#6b4e34':m.mat==='medium'?m.L.leather:m.NR?m.L.leather||'#51463a':m.grund,d=dunkel(g,.3),tuch=y>-26&&x>l+2&&x<r-2;
 if(F&&s===1&&tuch&&y>-26)return cloth;/* PK3a: Streifen der Mannschaft zwei Punkte breit und in jeder Güte */if(s===0)return tuch&&(Q||F)?cloth:d;if(sch)return d;if(Q>=2&&y>=bis-1&&!m.NR){const F=m.mat==='leather'?Q>=5?T.b:null:Q>=4?T.b:T.e;if(F)return y===bis?F.d:F.g}if(Q===0&&s===3&&y>-23)return misch(g,d,.5);return y===-27?d:g};

// ══════ Ruhe ══════ (Thomas, 28.12.2026: so verpixelt wie die Köpfe) Ein Punkt ohne gleichfarbigen Nachbarn nimmt die häufigste Farbe um sich an, bis keiner mehr allein steht. Haut bleibt, wie PK1a sie malt
// F = Farben der Lage, haut = Farben, die bleiben. Verglichen wird die Farbe, nicht die Nummer
R.ruhig=(T,F,haut=[])=>{const m=T.m,f=T.f,D=[-1,1,-B,B],D8=[...D,-B-1,-B+1,B-1,B+1],NR=new Map(),ID=[],id=n=>{let v=ID[n];if(v===undefined){const c=F[n];v=NR.get(c);if(v===undefined)NR.set(c,v=NR.size);ID[n]=v}return v};haut.forEach(c=>{if(!NR.has(c))NR.set(c,NR.size)});const H=NR.size,A=Math.max(B+1,T.von()),E=Math.min(N-B-1,T.bis());
 for(let k=0;k<3;k++){let n=0;for(let i=A;i<E;i++){if(!m[i])continue;const c0=id(f[i]);if(c0<H||m[i-1]&&id(f[i-1])===c0||m[i+1]&&id(f[i+1])===c0||m[i-B]&&id(f[i-B])===c0||m[i+B]&&id(f[i+B])===c0)continue;const Z=new Map();let c=-1,b=0;for(let j=0;j<8;j++){const q=i+D8[j];if(!m[q])continue;const w=id(f[q]);if(w<H)continue;const v=(Z.get(w)||0)+(j<4?1.5:1);Z.set(w,v);if(v>b){b=v;c=f[q]}}if(c>=0){f[i]=c;n++}}if(!n)break}return T};

// ══════ Abstehende Teile ══════ eigenes Teil, eigener Umriss. F(x,y) → Farbe
// F.anbau(P,fn,far,seite,z,T) rastert das Vieleck P und legt es als eigene Lage ab
const richt=(x,y)=>{const l=Math.hypot(x,y)||1;return{x:x/l,y:y/l}},pkt=(p,d,a,e,b)=>[p.x+d.x*a+e.x*b,p.y+d.y*a+e.y*b];
R.abArm=(F,o)=>{if(F.Q.form)return;/* PK3b: im Spiel legt maler.js Abstehendes selbst ab, gemerkt */const stueckT=(T,k)=>(P,fn,far)=>F.anbau(P,fn,far,o.side,F.gelenke[k+o.side.toUpperCase()].z,T);const f=t=>{const m=t&&F.stoffe(t);return m&&art(m)?.ab?{A:art(m),T:toene(m)}:null},t=F.winkel,S=voll(sinG(t)),aus=-Math.sign(cosG(t)||1)*(o.side==='r'?1:-1)*(1-Math.abs(S));
 // Ellbogen: nach hinten; aus = zur Außenseite des Körpers
 const mi={x:(o.root.x+o.target.x)/2,y:(o.root.y+o.target.y)/2},hin=richt((o.elbow.x-mi.x)*.6-S*2.2+aus*2.6,(o.elbow.y-mi.y)*.6+.2),s=o.oben&&f(o.rs);
 if(s&&s.A.ab.schulter)s.A.ab.schulter(s.T,{x:Math.round(o.root.x),y:Math.round(o.root.y),aus,S,side:o.side,far:o.far,d:o.thin,stueck:stueckT(s.T,'schulter')});const e=o.oben&&o.unten&&f(o.rfa);if(e&&e.A.ab.ellbogen)e.A.ab.ellbogen(e.T,{p:{x:Math.round(o.elbow.x),y:Math.round(o.elbow.y)},hin,quer:{x:-hin.y,y:hin.x},far:o.far,d:o.thin,stueck:stueckT(e.T,'ellbogen')})};
const voll=v=>cl(v*1.4143,-1,1);
R.abBein=(F,o)=>{if(F.Q.form||!o.unten||!o.rsh)return;const m=F.stoffe(o.rsh),A=art(m);if(!A?.ab?.knie)return;const T=toene(m),t=F.winkel,S=voll(sinG(t)),aus=-Math.sign(cosG(t)||1)*(o.side==='r'?1:-1)*(1-Math.abs(S)),hin=richt(S*2+aus*2,-.25);A.ab.knie(T,{p:{x:Math.round(o.knee.x),y:Math.round(o.knee.y)},hin,quer:{x:-hin.y,y:hin.x},far:o.far,side:o.side,vorn:cosG(t)>-.09,d:o.thin,stueck:(P,fn,far)=>F.anbau(P,fn,far,o.side,F.gelenke['knie'+o.side.toUpperCase()].z,T)})};
// Ort am Rumpf: Winkel w rundum (90 Bauchmitte, 0 im Bild rechts, 180 links, 270 Kreuz, so wie man ihn von vorn sieht) → x und wie weit er zum Betrachter zeigt
const ort=(q,w,psi)=>{const t=w*RAD-psi,b=(q.r-q.l+1)/2;return{x:(q.l+q.r+1)/2+Math.cos(t)*b,zu:Math.sin(t)}};

// ══════ Gürtel aus GU ══════ Band = die Zeilen des Rumpfs, einen Punkt dicker. Behang und Hüftplatten stehen ab
const GURT={leather3:{oben:-32,unten:-27,teile:'riemen'},metal4:{oben:-33,unten:-26,teile:'platten'},metal5:{oben:-33,unten:-26,teile:'platten',scheibe:1}};
R.gurt=(g,Q)=>{const it=Q.beltArt?.von?.(Q.armorItems(g));if(!it)return null;const G=GURT[it.material+(it.q||0)];if(!G)return null;const L=Q.itemLook(it);return{...G,it,T:{...satz(L.metal,misch(L.metal,L.edge,.78)),b:satz(L.trim,hell(L.trim,.45),.34),st:L.stud||L.edge,gold:satz('#e3b84e','#fff0b0',.34),rot:satz('#8e2f2c','#b5483f',.3)}}};
R.gurtFarbe=(G,x,q,l,r,psi)=>{const T=G.T,y=q.y,sch=x-l<2,v=y-G.oben,h=G.unten-G.oben;if(G.teile==='riemen'){if(v===0)return sch?T.d:T.l;if(v===h)return T.d;const u=cl((x+.5-(l+r+1)/2)/((r-l+1)/2),-.99,.99),w=(psi+Math.acos(u))/RAD;return(v===2||v===3)&&((w+720)%36)<13&&!sch?T.st:sch?T.d:T.g}
 if(v===0)return sch?T.b.d:T.b.g;if(v===h||v===h-3)return T.d;return sch?T.d:(v===1||v===h-2)&&x>(l+r)/2-2&&x<r-2?T.l:T.g};
// Schnalle oder Scheibe: nur auf der Bauchseite, beim Drehen schmaler, von hinten nichts
R.schnalle=(G,U,psi,t,set)=>{const c=cosG(t);if(c<=-.09)return[];const b0=G.scheibe?9:6,b=Math.max(1,Math.round(b0*Math.min(1,Math.max(0,c)*1.15))),o=ort(U,90,psi),x0=Math.round(cl(o.x-b/2,U.l,U.r+1-b)),y0=G.scheibe?-34:G.oben-1,h=G.scheibe?9:G.unten-G.oben+2,L=[],T=G.T;
 for(let i=0;i<b;i++)for(let j=0;j<h;j++){const f=(i+.5-b/2)/(b/2),v=(j+.5-h/2)/(h/2),ra=Math.hypot(f,v);let k;if(G.scheibe){if(ra>1.04)continue;k=ra>.74?(j<h/2?T.gold.l:T.gold.d):ra>.42?T.gold.g:T.rot.g}else{const e=i===0||i===b-1||j===0||j===h-1;if(e&&(i===0||i===b-1)&&(j===0||j===h-1)&&b>3)continue;k=b<3||e?(j===0?T.b.l:j===h-1?T.b.d:T.b.g):T.d}set(x0+i,y0+j,k);L.push([x0+i,y0+j])}return L};
R.abRumpf=(F,o,U,psi,t,G)=>{if(F.Q.form&&o.nur==='oben')return;const leg=T=>(P,fn,far)=>F.anbau(P,fn,far,null,1,T),bein=s=>{const b=F.beinM[s];if(!b)return 0;return cl((b.knee.x-b.hip.x)/Math.max(6,b.knee.y-b.hip.y),-.36,.36)};
 if(G){const T=G.T,stueck=leg(T);if(G.teile==='riemen'){/* drei Riemen vorn, unten ein Beschlag, schwingen mit dem Bein */[118,90,62].forEach((w,i)=>{const q=ort(U,w,psi);if(q.zu<.3)return;const k=bein(q.x<(U.l+U.r)/2?'r':'l')*.5,x=Math.round(q.x)-1,y=G.unten+1,b=q.zu>.55?3:2;stueck([[x,y],[x+b,y],[x+b+k*8,y+9],[x+k*8,y+9]],(X,Y)=>Y>=y+7?Y===y+8?T.b.d:T.b.l:X-x-k*(Y-y)<1?T.d:T.g)})}
  else{const tuch=G.scheibe&&ort(U,90,psi);if(tuch&&tuch.zu>.1){const b=Math.max(2,Math.round(7*tuch.zu)),x=Math.round(cl(tuch.x-b/2,U.l,U.r+2-b)),y=G.unten,k=(bein('l')+bein('r'))*.25;stueck([[x,y],[x+b,y],[x+b+k*11,y+12],[x+k*11,y+12]],(X,Y)=>{const f=X-x-k*(Y-y);return Y>=y+10?Y===y+11?T.b.d:T.l:f<2?T.rot.d:f>=b-3&&f<b-1?T.rot.l:T.rot.g})}
   for(const[w,s]of[[0,'l'],[180,'r']]){const q=ort(U,w,psi);if(q.zu<-.35)continue;const b=q.zu>.5?7:q.zu>.1?6:4,rn=w===0?q.x>(U.l+U.r)/2:q.x>(U.l+U.r)/2,x=Math.round(q.x-(q.zu>.5?b/2:rn?b-2:2)),y=G.unten,k=bein(s),h=11;stueck([[x,y],[x+b,y],[x+b+k*h,y+h-2],[x+b-1+k*h,y+h],[x+1+k*h,y+h],[x+k*h,y+h-2]],(X,Y)=>{const f=X-x-k*(Y-y);return Y>=y+h-2?Y===y+h-1?T.b.d:T.b.g:f<1.5?T.d:f>=b-3&&f<b-1&&Y>y+1&&Y<y+7?T.l:T.g},F.fern(s)&&q.zu<.3)}}}
 const m=o.it&&F.stoffe(o.it),A=m&&art(m);if(A?.ab?.rumpf&&!G)A.ab.rumpf(toene(m),{U,psi,t,ort:w=>ort(U,w,psi),bein,stueck:leg(toene(m))})};

// ══════ Drei Arsenal-Sätze ══════ dieselben Dinge und Farben wie die Vorlage in dist/at3/arsenal/, so grob wie der Kopf
// NR001 Sack and String: Getreidesack, Seil, Stempel; ab: Zipfel wie Ohren mit Stroh auf den Schultern
SAETZE.nr001={farben:{...satz('#b59763','#d8bf8c',.3),e:satz('#e0cd9c','#f1e4bd',.4),b:satz('#8c6f44',null,.3),st:'#e0cd9c',s:'#8d3a2a',stroh:satz('#e2c25e','#f3de90',.3)},
 brust(T,o){if(o.zu<5&&o.zu>0){const v=o.zu;return v===3?T.b.d:o.sch?T.e.d:Math.floor(o.dx+60)%4<1?T.e.d:v===2||v===4?T.e.g:T.e.g}if(o.zu===0)return T.d;if(o.sch)return T.d;if(o.eng)return T.g;
  if(!o.back){if(o.z<5&&o.a<4.4-o.z*.9)return'#4d3720';if(oval(o.dx,o.z,-o.w*.5,o.br-4,o.w*.24,1.7))return T.l}
  else{if(o.dx>1&&o.dx<o.w*.72&&o.z>4&&o.z<11)return o.z===5||o.z===10?T.e.g:'#8d5a3a';if(o.a<1)return o.z%4<2?T.e.g:T.d}
  return o.hs?T.h:(o.z%5===3&&Math.floor(o.dx+60+(o.z%2)*3)%7<2)?T.h:T.g},
 glied(T,o){if(o.k==='ua')return null;const L=o.L;if(o.k==='t')return o.ende<3.4&&o.ende>1.4?o.sch?T.e.d:T.e.g:o.ende<=1.4?T.d:ton(T,o.sch,o.li);if(o.u<1.4)return T.d;const v=Math.abs(o.u-L*.5),e=o.ende<2.4&&o.ende>=.6;if(v<1.1||e)return o.sch?T.e.d:T.e.g;if(v<2.1)return T.d;return ton(T,o.sch,o.t>.05&&o.t<.8&&v>2.6&&v<4.8)},
 schulter(T,o){return o.ende<1.2?T.d:o.ende<2.6?o.sch?T.e.d:T.e.g:ton(T,o.sch,o.li)},
 zier:[[62,-1,['.sss.','s...s','s.ss.','s...s','.sss.']]],
 rock(T,o){return o.sch||o.y===o.bis&&o.s<2?T.d:o.s===0?T.h:o.y>-24&&o.s===3?T.h:T.g},
 ab:{schulter(T,o){const s=o.aus||-Math.sign(o.S||1)*.35,x=o.x+Math.round(s*1.6*o.d),y=o.y-1-Math.round(2*(o.d-.75));/* Stroh zuerst, dann der Zipfel davor */for(const[a,b]of[[s*4,-7],[s*1-1,-6]])o.stueck([[x+a-1+.1,y+b],[x+a+1,y+b],[x+s*2+1,y+4],[x+s*2-1,y+4]],(X,Y)=>Y<y-5?T.stroh.l:T.stroh.g,o.far);o.stueck([[x-3,y],[x-2+s*3,y-6],[x+1+s*3,y-6],[x+3,y]],(X,Y)=>Y>=y-2?T.e.g:X<x-1+s*2?T.h:T.l,o.far)}}};
// NR021 Scrap Ledger: Lederwams mit Topfböden und Türschild; ab: Knauf und Rand des Pfannendeckels auf der rechten Schulter, Kelle vor dem linken Knie, Löffel am Gurt
SAETZE.nr021={farben:{...satz('#7d5434','#a87a4e',.32),e:satz('#8f9791','#d3d8cc',.36),b:satz('#b9683a','#eaa06a',.34),gold:satz('#c99a3c','#f6da86',.36),st:'#d8c08a',s:'#c99a3c'},
 brust(T,o){if(o.zu===0||o.z===0||o.sch)return T.d;if(o.eng)return T.g;const teller=(F,mx,mz,r)=>{const e=Math.hypot(o.dx-mx,o.z-mz);return e<r+.9?e>=r-.1?T.d:e<r-1.6&&e>=r-2.6&&o.z>mz?F.d:o.dx<mx+1&&o.dx>mx-r+1&&o.z<mz-1&&e<r-1?F.l:F.g:null},n=Math.min(1,o.w/11);
  if(o.back)return teller(T.e,-o.w*.45,o.br-3,3.4*n)||teller(T.b,o.w*.42,o.br-1,3.8*n)||(o.a<1?o.z%4<2?T.st:T.d:o.hs?T.h:T.g);
  if(o.zu>=1&&o.zu<7&&o.a<o.w*.74){if(o.zu===1||o.zu===6||o.a>o.w*.74-1)return T.d;if(o.zu===5)return T.gold.l;if(o.zu===3&&Math.floor(o.dx+60)%5<3)return'#4a3614';return T.gold.g}
  return teller(T.b,-o.w*.44,o.br-3.6,4.1*n)||teller(T.e,o.w*.46,o.br-4,3.4*n)||(o.hs?T.h:T.g)},
 glied(T,o){if(o.teil==='lfa'||o.teil==='rsh'){const F=o.teil==='lfa'?T.b:T.e;if(o.u>1&&o.ende>2)return Math.abs(o.u-o.L*.5)<.6?F.d:ton(F,o.sch,o.li);return T.d}
  if(o.ende<1.6)return T.d;if(o.k==='t'&&Math.abs(o.u-o.L*.62)<2.6&&Math.abs(o.t)<.6)return o.u-o.L*.62>1.6?(o.teil==='lt'?T.e:T.b).d:(o.teil==='lt'?T.e:T.b).g;if(o.teil==='rfa'&&Math.abs(o.t-.05)<.4)return o.u<5?o.u<2?T.e.l:T.e.g:T.e.h;if(o.unten&&Math.abs(o.u-o.L*.62)<1)return T.d;return ton(T,o.sch,false)},
 schulter(T,o){if(o.side==='l')return o.ende<1.6?T.d:Math.abs(Math.abs(o.x+.5-o.mx)-2.5)<1&&Math.abs(o.y+.5-o.cy)<1?T.st:ton(T,o.sch,o.li);return o.ende<2.1?o.sch?T.b.d:T.b.l:o.ende<3.1?T.b.d:ton(T.b,o.sch,o.li)},
 rock(T,o){return o.sch||o.s===0?T.d:o.y===o.bis&&o.s===2?T.st:T.g},
 ab:{schulter(T,o){if(o.side!=='r')return;const x=o.x+Math.round(o.aus*2.4*o.d),y=o.y-2-Math.round(2*(o.d-.75));o.stueck([[x-2,y+2],[x-2,y-3],[x+2,y-3],[x+2,y+2]],(X,Y)=>Y>=y?T.b.d:Y===y-3?T.gold.l:X<x-1?T.gold.d:T.gold.g,o.far)},
  knie(T,o){if(o.side!=='l')return;const x=o.p.x+Math.round(o.hin.x*1.5),y=o.p.y;if(!o.vorn)return;o.stueck([[x-3,y-1],[x-2,y-3],[x+2,y-3],[x+3.6,y-1],[x+3.6,y+1],[x+2,y+3],[x-2,y+3],[x-3,y+1]],(X,Y)=>Y>=y+2||X<x-2?T.e.d:Y<y-1&&X>x-1?T.e.l:T.e.g,o.far)},
  rumpf(T,o){for(const w of[128,62,-55,-120]){const q=o.ort(w);if(q.zu<.35)continue;const x=Math.round(q.x)-1,y=-27,k=o.bein(q.x<(o.U.l+o.U.r)/2?'r':'l')*3;o.stueck([[x,y],[x+1.6,y],[x+1.6+k*.6,y+5],[x+3+k,y+6],[x+3+k,y+9],[x+2+k,y+10],[x+k,y+10],[x-1+k,y+9],[x-1+k,y+6],[x+k*.6,y+5]],(X,Y)=>Y>=y+9?T.e.d:Y>=y+5&&X>x+k?T.e.l:T.e.g)}}}};
// NR051 Sallet Gothic: gerippter Harnisch mit Messing; ab: Muscheln an Ellbogen und Knie, Spitze auf der Schulter
SAETZE.nr051={farben:{...satz('#a3b2b9','#eaf3f3',.36),b:satz('#d0a046','#ffe39a',.34),e:satz('#66737a',null,.3),st:'#ffe39a',s:'#d0a046'},
 brust(T,o){if(o.z===0)return o.sch?T.b.d:T.b.g;if(o.zu===0)return T.b.g;if(o.zu===1)return T.b.d;if(o.sch)return T.d;if(o.eng)return o.hs?T.h:T.g;const n=o.a/o.w;
  if(o.back){if(o.a<1)return T.l;const v=(o.a*1.1+(o.z-o.br)*.55+34)%7;return o.zu<4?o.zu===3?T.d:T.g:v<1.4?T.d:v>=1.4&&v<3&&o.dx>0&&o.z<o.br?T.l:o.hs?T.h:T.g}/* Falten laufen zur Taille */
  const kante=o.br+3-Math.max(0,5.2-o.a*1.5)-0;if(o.z>=kante-1&&o.z<kante)return o.sch?T.b.d:T.b.g;if(o.z>=kante&&o.z<kante+1)return o.a<1?T.b.g:T.d;
  if(o.z>kante){if(o.a<1)return T.l;if(o.zu===3)return T.d;return oval(o.dx,o.z,o.w*.5,o.br+4.4,o.w*.24,1.3)?T.l:T.g}
  const f=Math.abs(n-(.4+(o.br-o.z)*.035))*o.w;if(o.z>2&&o.z<o.br&&f<.8)return T.h;if(oval(o.dx,o.z,o.w*.72,o.br-4.6,o.w*.17,2.2))return T.l;return o.hs?T.h:T.g},
 glied(T,o){if(o.ende<1.8&&o.unten)return o.sch?T.b.d:T.b.g;if(o.ende<1.3)return T.d;if(o.unten&&o.u<3)return ton(T,o.sch,false);if(o.unten&&o.u<4)return T.d;if(o.sch)return T.d;if(o.t>.05&&o.t<.5&&o.ende>3.4&&o.u>4)return T.l;return o.t<-.1&&o.rand<2.6?T.h:T.g},
 schulter(T,o){return o.ende<1.6?o.sch?T.b.d:T.b.g:o.ende>=3.4&&o.ende<4.4?T.d:ton(T,o.sch,o.li)},
 rock(T,o){return o.sch||o.s===0?dunkel('#5b3a28',.3):o.y>=o.bis-1&&o.s!==0?o.y===o.bis?T.b.d:T.b.g:'#5b3a28'},
 ab:{schulter(T,o){const s=o.aus||-Math.sign(o.S||1)*.5,x=o.x+Math.round(s*2.4*o.d),y=o.y-1-Math.round(2*(o.d-.75));o.stueck([[x-3,y+1],[x-1+s*3,y-5],[x+1+s*3,y-5],[x+3,y+1]],(X,Y)=>Y>=y?T.b.g:X<x+s*1.5?T.g:T.l,o.far)},
  ellbogen(T,o){muschel(T,o,2.6*o.d,5.6)},knie(T,o){muschel(T,o,3*o.d,6.4)}}};
function muschel(T,o,tief,weit){const{p,hin,quer}=o;o.stueck([pkt(p,hin,-tief*.5,quer,-3.4),pkt(p,hin,tief*.6,quer,-3.2),pkt(p,hin,weit,quer,0),pkt(p,hin,tief*.6,quer,3.2),pkt(p,hin,-tief*.5,quer,3.4)],(X,Y)=>{const a=(X+.5-p.x)*hin.x+(Y+.5-p.y)*hin.y,b=(X+.5-p.x)*quer.x+(Y+.5-p.y)*quer.y;return Math.abs(b)<.8&&a>-1?T.l:a<-tief*.5+1.2?T.b.g:(X+.5-p.x)+(Y+.5-p.y)<-2.4&&hin.x>0||Y>p.y+1?T.d:T.g},o.far)}
R.SAETZE=SAETZE;R.GURT=GURT;

// ══════ PK3a: Güte an der Form ══════ nur mit m.form (maler.js). Leiter: 0 zerfetzter Saum · 1 glatter Saum · 2 geschlitzter Saum · 3 Saum in Spitzen, Kniebuckel · 4 breite Zungen, etwas länger, Kniebuckel · 5 dazu Kamm auf der Schulter · 6 hoher Kamm, Spitze am Ellbogen, lange Spitzen
R.rockLang=m=>art(m)?0:m.q===0?-2:m.q===4?1:0;
R.rockWeg=(m,X,x,y,l,r,bis)=>{const s=((X%5)+5)%5,u=bis-y,k=Math.floor(X/5),A=art(m),Q=A?A.saum??1:m.q;/* PK3b: Arsenal-Sätze haben einen glatten Saum, sonst Feld saum 0 bis 6 */if(y<=-22)return false;/* bis hierher reicht das Tuch darunter */if(m.kaputt&&((k%3)+3)%3===1)return true;/* zerbrochen: Streifen fehlen, das Bein darunter ist zu sehen */
 if(Q===0)return u<[0,3,1,4,2][((k*3+(s>1?1:0))%5+5)%5]-1||u<0&&(x<l+1||x>r-1);if(u<0)return true;
 if(Q===2)return s<2&&u<4;if(Q===3||Q===5)return s===0&&u<4||(s===1||s===4)&&u<(Q===3?3:2);if(Q===6)return s===0&&u<5||(s===1||s===4)&&u<3;if(Q===4)return s<2&&u<3&&(k&1)===0;return false};
// Abstehende Teile je Güte: Knie, Schulter, Ellbogen. Gemalt um 0,0, P = Vieleck, f = Farbe(x,y). vx = Seite, nach der es zeigt (-1 links, 0 zum Betrachter, 1 rechts)
R.ab=(m,ort,vx)=>{const Q=m.q,T=toene(m),F=m.mat==='medium'?T.e:T,Z=Q>=5?T.b:F;
 if(ort==='knie'&&Q>=3){const v=vx*1.6;return{P:[[-3.4+v,-2],[-2+v,-4],[2+v,-4],[3.6+v,-2],[3.6+v,1],[2+v,3],[-2+v,3],[-3.4+v,1]],f:(x,y)=>y>=1?Z.d:x<-1+v?F.g:y<-1?Z.l:F.l}}
 if(ort==='schulter'&&Q>=5){/* Kamm: ein stehender Rand auf der Kappe, nach außen höher; Güte 6 höher und geschwungen */const v=vx<0?-1:1,h=!vx?2:Q===6?6:3/* von der Seite flach, sonst läge er vor dem Kinn */,P=Q===6&&vx?[[-3.6,1],[-3,-2],[0,-3],[1.4,-h],[4.4,-h],[5,-3],[4.4,1]]:[[-3.6,1],[-3.6,-h+1],[-2,-h],[4,-h],[4.6,-h+1],[4.6,1]];return{P:P.map(([x,y])=>[x*v,y]),f:(x,y)=>y>=0?Z.d:y<-h+2?Z.l:Z.g}}
 if(ort==='ellbogen'&&Q===6){const v=vx||-1;return{P:[[-v*2,-3],[v*2,-3],[v*6,0],[v*6,1],[v*2,3],[-v*2,3]],f:(x,y)=>y>=1?Z.d:x*v>2?Z.l:Z.g}}return null};

// ══════ PK3a: zerbrochen ══════ Haltbarkeit null: Stücke fehlen, darunter ist der richtige Körper zu sehen. Zackiger Rand, zwei Punkte je Zacke
const zacke=s=>(Math.floor((s+40)/2)&1)*2;
R.loch=(e,teil)=>{const k=teil.slice(1),L=e.len;return k==='ua'||k==='t'?e.u>L*.45+zacke(e.s):e.u<L*.5+zacke(e.s)};
R.lochSchulter=(x,y,K)=>y>(K.y0+K.y1)/2+zacke(x)-1;
const RISSB=[[3,4],[2,4],[-1,7],[0,5],[-2,3],[-6,4],[-3,3],[-4,1],[-2,2],[-3,-1],[-3,-2]];/* je Zeile von, bis */
// 1 = Loch, 2 = dunkler Rand darum
R.lochBrust=(P,q,c)=>{if(P.st>2.6)return 0;const j=q.y-c.br+6,dx=Math.floor(P.s*q.a*(P.vorn?1:-1)),da=(x,z)=>{const r=RISSB[z];return!!r&&x>=r[0]&&x<=r[1]};return da(dx,j)?1:da(dx-1,j)||da(dx+1,j)||da(dx,j-1)||da(dx,j+1)?2:0};

// ══════ PK3a: Gebrauchsspuren ══════ Stempel [x, y, breit, hoch, Ton], kein Punkt allein: d dunkler, D fast schwarz, l heller, b Blut, B dunkles Blut. Sie liegen nur auf dem Teil, zu dem sie gehören
R.SPUR={kratzer:[[-3,-2,2,1,'l'],[-3,-1,3,1,'d'],[-1,-1,2,1,'l'],[-1,0,3,1,'d'],[1,0,2,1,'l'],[1,1,2,1,'d']],delle:[[-1,-1,3,2,'d'],[-1,1,3,1,'l']],loch:[[-1,-1,2,2,'D'],[-1,1,2,1,'l']],riss:[[-2,-3,2,2,'D'],[-1,-1,2,2,'D'],[-2,1,2,2,'D']],
 schnitt:[[-3,-1,2,1,'D'],[-1,0,2,1,'D'],[1,1,2,1,'D'],[-3,0,2,1,'l'],[-1,1,2,1,'l']],blut:[[-1,-1,3,2,'b'],[0,1,2,2,'B']],lache:[[-2,-2,5,3,'b'],[-1,1,2,3,'B'],[2,1,1,2,'B']]};
return R};
if(typeof module==='object'&&module.exports)module.exports=bauen;else(W.MG??={}).figurRuestung=bauen;
})(typeof self!=='undefined'?self:globalThis);
