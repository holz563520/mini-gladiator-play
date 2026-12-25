// WAS DIE DATEI TUT: FS28 (NATUERLICH_FAHRPLAN.md): Bogen und Armbrust. Pfeil über die Schulter greifen, auflegen, heben, mit dem Rücken ziehen, halten, lösen, nachschauen. Armbrust: Fuß in den Bügel, bücken, mit dem Rücken spannen, Bolzen einlegen, anlegen, Rückstoß. Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs28=0.
// Schusszeiten und Flug gehören der Rechnung (sim.js: wind .55, swing .3, cool, reloadTimer), hier wird nur abgelesen. Der Pfeil muss vor dem nächsten Schuss auf der Sehne liegen: a.cool sagt, wie lange noch Zeit ist (lies). Reicht sie nicht, legt er ihn zu Beginn des Ziehens auf.
// hand (gerufen aus kern.js, wenn die Hände gemalt werden): Die Zughand sitzt genau auf der Sehne, die Sehne folgt der Hand. Bei der Armbrust steht der Schaft mit dem Bügel unter dem gemalten Fuß (ort), beide Hände ziehen an der Sehne.
// flug (gerufen aus arena.js): Der fliegende Pfeil beginnt im Bild genau dort, wo er auf der Sehne lag, und gleitet auf den ersten Punkten in seine wirkliche Bahn. Bahn, Tempo und Treffer in der Rechnung bleiben, wie sie sind.
// fern in der Haltung: {sk Hand an der Sehne, T Zug 0 bis 1.2, vib Nachschwingen, da Pfeil liegt auf, pf Winkel des Pfeils in der Hand} · Armbrust {k Schaft am Boden, hs Hände an der Sehne, os Stützhand am Schaft, T, da, pf}
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.bogen)return;const{mische,kurve,zug}=N.kern;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},TEMPO=()=>M.combatStepRate||1.12,WAFFEN={bow:1,crossbow:1};
const LANG=34,ARM=26.8,SEHNE=4,ZUG=18;      // Pfeil auf der Sehne · Reichweite · Sehne in Ruhe hinter dem Griff · Weg der Sehne bei Zug 1 (weapon-art.js)

// ══════ Körper ══════ je [Tölpel, Legende]
const Q=(t,l,n,x,r,f,k,s)=>({t,l,n,x,r:[r,0,0],f:[f,0,.08],k,s});
const PAAR={
 bereit:[Q(1.5,4.5,.03,0,7,-7,[.05,1.2,.8],2),Q(4.5,2,0,-1,13,-13,[0,0,.2],3)],
 ziel:[Q(1.5,1,-.01,0,8,-7,[.03,.6,0],6),Q(3.5,1.5,.005,0,14,-13,[0,0,0],6)],
 // Der Tölpel lehnt sich zurück und zieht nur aus dem Arm, die Legende öffnet Brust und Rücken und steht fest
 voll:[Q(1,-3,-.075,-2,9,-8,[.09,-.2,-.5],1),Q(4,.5,-.01,-.5,14,-14,[0,-1,-.2],-2.5)],
 nach:[Q(1,5,.045,3,9,-8,[-.07,3.2,-1.6],-1),Q(3.6,1.5,.005,.5,14,-14,[0,.8,-.4],-3)],
 greift:[Q(2.5,5.5,.05,-1,8,-7,[.14,1.6,1.8],5),Q(4.5,2,.005,-1,13,-13,[.02,.2,.3],4)]},
 // Armbrust
 A={tief:[Q(5,6,.07,1,13,-9,[.1,1.5,1.6],4),Q(5,5,.05,1,14,-11,[.05,.8,1],4)],
 buecken:[Q(14.5,12,.32,2,13,-10,[.1,2,2.5],7),Q(14,12,.29,2,14,-12,[.02,1,2],7)],
 auf:[Q(1.5,-1,-.07,0,13,-10,[.16,.6,2],4),Q(3,2,-.005,0,14,-12,[.05,.4,1.2],4)],
 stoss:[Q(1,-8,-.1,-6,8,-10,[.16,-1.2,-1.4],-3),Q(4,-1.5,-.02,-1.5,14,-13,[.03,-.3,-.2],2)]};
const GEMISCHT={},koerper=(L,name,s)=>{const key=(L===A?'a':'b')+name+s.toFixed(3);return GEMISCHT[key]||(GEMISCHT[key]=mische(L[name][0],L[name][1],s))};

// ══════ Der Griff nach dem Pfeil ══════ [Anteil in Tausendsteln, {o: Zughand, w: Winkel des Pfeils}]
// Die Hand greift über die hintere Schulter. Solange sie hinter Kopf und Rücken ist (HINTEN), liegt der Arm samt Pfeil hinter dem Körper. Nach vorn wechselt er oben neben dem Kopf, wo der Unterarm den Rumpf nicht überdeckt (Regel 3 und 6)
const GRIFF=[[0,{o:[4,-55],w:1.95}],[170,{o:[-5,-67],w:1.95}],[290,{o:[-15,-71],w:1.95}],[380,{o:[-15,-70],w:1.95}],[500,{o:[-11,-76],w:1.95}],[610,{o:[2,-72],w:1.35}],[720,{o:[14,-60],w:.75}],[800,{o:[18,-48],w:.5}],[1000,{o:[18,-46],w:.4}]],HINTEN=[.2,.47];
// Bolzen stecken vorn im Gürtel, er zieht einen nach oben heraus
const BOLZEN=[[660,{o:[8,-40],w:1.5}],[735,{o:[-1,-33],w:1.6}],[775,{o:[-1,-33],w:1.6}],[845,{o:[3,-52],w:1.5}],[900,{o:[17,-46],w:.35}],[1000,{o:[18,-44],w:.3}]],GURT=-30;
const HAT=.36,LIEGT=.9;                     // ab hier hält er den Pfeil, ab hier liegt er auf der Sehne

// ══════ Ablesen, einmal je Mann und Bild ══════
const MERK=new WeakMap(),stufe=z=>z.koennen?z.koennen.eigen:6;
function lies(z){const a=z.a,t=z.t,s=(stufe(z)-1)/9;let m=MERK.get(a);if(m&&m.t===t&&m.id===z.w.id)return m;
 const wind=a.wind>0,schuss=a.swing>0&&a.swingKind==='shoot',rest=(a.cool||0)/TEMPO(),faellt=a.falls||0;
 if(!m||m.id!==z.w.id||t<m.t){m={id:z.w.id,u:wind?0:kl(1-(rest-.2)/.9,0,1),h:wind?.2:0,T:0,T0:1,los:-9,ganz:1,leer:0,falls:faellt,t,uw:-1,pf:m&&m.pf||null};MERK.set(a,m)}
 const dt=kl(t-m.t,0,.12);m.t=t;m.s=s;if(m.falls!==faellt){m.falls=faellt;m.u=0;m.h=0;m.T=0}
 // Los: im ersten Bild des Schwungs. T0 = so weit war gezogen
 const seit=schuss?((a.swingMax||.3)-a.swing)/TEMPO():0;if(schuss&&t-m.los>seit+.1){m.los=t-seit;m.ganz=Math.max(.3,rest+seit);m.T0=Math.max(m.T,.5);m.u=0;m.T=0}
 m.n=t-m.los;m.schau=Math.min(zw(.34,.62,s),Math.max(.27,m.ganz*.45));m.wind=wind;m.w=wind?kl(1-a.wind/(a.windMax||.55),0,1):0;m.dauer=wind?a.wind/TEMPO():0;
 /* Kommt er aus dem Lauf, liegt der Zugarm noch hinter dem Körper. Mit aufgelegtem Pfeil hält er die Hand kurz so weit vorn, dass der Unterarm frei neben dem Rumpf steht: dort wechselt er nach vorn (Regel 6), erst dann wird gezogen */
 const hin=m.id==='bow'&&m.u>=LIEGT&&m.T<.05&&!schuss&&!z.hinten&&!!N.eb&&!!N.eb.vorn&&N.eb.vorn(a)===false;m.frei=hin?1:(m.frei||0)*Math.exp(-14*dt);if(m.frei<.01)m.frei=0;m.hin=hin;if(!wind)m.wh=0;else if(hin)m.wh=Math.min(.45,m.w);
 const steht=!z.geht;m.leer=!wind&&rest<=0?m.leer+dt:0;
 if(m.id==='bow'){
  if(wind){if(m.u<1){if(m.uw<0)m.uw=m.w;m.u=Math.min(1,m.u+dt*(1-m.u)/Math.max(.016,(.4-m.w)*.55/TEMPO()))}}
  else{m.uw=-1;if(m.u<1&&m.n>=m.schau)m.u=Math.min(1,m.u+dt*Math.max(1/zw(1.05,.62,s),(1-m.u)/Math.max(.05,rest-.2)))}
  if(wind&&m.u>=LIEGT){const w0=Math.max(.08,m.uw>=0?.4:0,m.wh||0),w1=zw(.93,.7,s),k=zw(.86,1.16,s),g=sanft((m.w-w0)/(w1-w0));m.T=Math.max(m.T,k*g+(m.w>w1?s*.04*(m.w-w1)/(1-w1):0))}
  else if(!schuss)m.T*=Math.exp(-12*dt)}
 const auf=wind||schuss||m.n<m.schau||m.u>=1&&steht&&rest<.26&&m.leer<.45&&z.abstand<900&&!(a.reloadTimer>0);
 m.h=kl(m.h+(auf?1:-1)*dt/(auf?wind?.17:.24:.28),0,1);return m}
const richtung=z=>Math.atan2(z.tief*.65,Math.abs(z.vor));
// Zittern: der Tölpel stark, ab Stufe 7 nichts mehr zu sehen
const zittern=(t,s,k)=>{const q=Math.pow(1-s,1.5)*k;return[q*(Math.sin(t*53)*.9+Math.sin(t*81+1)*.7),q*(Math.sin(t*61+2)*1.1+Math.sin(t*37)*.8),q*.028*Math.sin(t*47+1)]};
const atmen=(P,z,s)=>{const w=Math.sin(z.t*2.4+z.wurf(1)*6)*zw(1,.5,s);P.t+=w*.5;P.k=[P.k[0],P.k[1],P.k[2]+w*.25];return P};

function bogen(z){const m=lies(z),s=m.s,th=richtung(z),h=sanft(m.h),n=m.n,frisch=n<m.schau+.3;
 const Tm=zw(.86,1.16,s),zieht=n<.3&&!m.wind?1-sanft(n/.24):kl(m.T/Tm,0,1.05),nach=frisch&&!m.wind?sanft(n/.1)*(1-sanft((n-m.schau)/.28)):0,gr=m.u<1&&(m.wind||n>=m.schau)?sanft(m.u/.2)*(1-sanft((m.u-.8)/.2)):0;
 let P=mische(koerper(PAAR,'bereit',s),koerper(PAAR,'ziel',s),h);P=mische(P,koerper(PAAR,'greift',s),gr*(m.wind?.4:1));P=mische(P,koerper(PAAR,'voll',s),kl(zieht,0,1));P=mische(P,koerper(PAAR,'nach',s),nach);atmen(P,z,s);
 // Bogenhand: unten vor dem Körper · beim Auflegen davor · gehoben in der Schusslinie
 const c=Math.cos(th),v=Math.sin(th),zi=zittern(z.t,s,h*(.25+.75*kl(m.T/Tm,0,1))*(m.wind?1:.5)),b=.012*Math.sin(z.t*3)*zw(1,.3,s);let w=zw(zw(zw(.85,.5,s),.32,gr),0,0),mx=zw(zw(18,20,s),21,gr),my=zw(zw(-37,-40,s),-44,gr);
 /* Der Bogen wird beim Ziehen nach vorn gedrückt, vorher reichte die Zughand nicht bis an die Sehne */const D=zw(zw(18.5,24,kl(Math.max(zieht,nach),0,1)),25,m.frei),ax=4+P.l*.5+D*c,ay=-49.5+D*v;mx=zw(mx+m.frei*6,ax,h);my=zw(my,ay,h);w=zw(w,th,h)+b;
 // Gelöst: der Bogen kippt nach vorn. Dem Tölpel reißt es die Hand zur Seite, die Legende hält ihn stehen
 if(frisch&&!m.wind){const q=Math.exp(-n*13),g=sanft(n/.16);mx+=c*2.2*q+zw(-1.5,.8,s)*g*h;my+=v*2.2*q+zw(4.5,.6,s)*g*h;w+=(zw(.2,.07,s)*g+zw(.12,.02,s)*q*Math.sin(n*60))*h}
 mx+=zi[0];my+=zi[1];w+=zi[2];
 // Zughand: greift, legt auf, zieht. Danach fliegt sie von der Sehne nach hinten
 const G=kurve(GRIFF,m.u*1000),sk=m.u<.8?0:sanft((m.u-.8)/(LIEGT-.8));let o=G.o;
 if(frisch&&!m.wind){const l=SEHNE+ZUG*m.T0,x0=mx-c*l,y0=my-v*l,g=1-Math.exp(-n*24),f=sanft((n-m.schau)/.26),x1=x0-c*zw(1,6,s)+zw(6,0,s),y1=y0+zw(6,-3.5,s)-v*6;o=[zw(zw(x0,x1,g),o[0],f),zw(zw(y0,y1,g),o[1],f)]}
 P.m=[mx,my];P.o=o;P.w=w;const el=Math.max(kl(zieht,0,1),nach*zw(.3,.95,s));
 P.vorn=!(m.u>HINTEN[0]&&m.u<HINTEN[1]);
 // Beim Ziehen geht der Ellbogen hoch und nach hinten vom Betrachter weg, beim Tölpel bleibt er tief
 const gh=gr>0?sanft(m.u/.16)*(1-sanft((m.u-.62)/.16)):0;if(gh>0||el>.01){const e=Math.max(gh,el),g=gh/(gh+el||1);P.el={x:zw(zw(1,-.5,s),.5,g),y:zw(zw(7,-5,s),-14,g),k:e}}
 if(m.frei){/* Ellbogen gleich neben der Hand, der Oberarm ist hinter dem Rumpf nicht zu sehen */P.s=zw(P.s,9,m.frei);P.el={am:[mx-c*4-2,my-v*4+1.5],k:m.hin?1:m.frei}}
 P.fern={art:'bow',sk,T:m.T,vib:frisch?.1*Math.sin(n*85)*Math.exp(-n*16):0,da:m.u>=LIEGT,pf:m.u>=HAT&&m.u<LIEGT?G.w+(w-G.w)*sanft((m.u-.7)/.18):null};return P}

// ══════ Armbrust ══════ Spannen in Tausendsteln der Nachladezeit: k Schaft am Boden · hs Hände an der Sehne · z Sehne. Der Tölpel braucht zwei Anläufe
const SPANN=s=>[[0,{q:[0,0,0]}],[70,{q:[.1,0,0]}],[190,{q:[1,0,0]}],[265,{q:[1,1,0]}],[310,{q:[1,1,0]}],...(s<.34?[[400,{q:[1,1,.5]}],[455,{q:[1,1,.22]}],[500,{q:[1,1,.3]}],[625,{q:[1,1,1]}]]:[[zw(590,500,s),{q:[1,1,1]}]]),[655,{q:[1,1,1]}],[695,{q:[1,0,1]}],[790,{q:[.1,0,1]}],[830,{q:[0,0,1]}],[1000,{q:[0,0,1]}]];
const weg=(L,x)=>{let i=0;while(i<L.length-2&&x>L[i+1][0])i++;const a=L[i],b=L[i+1],u=sanft((x-a[0])/(b[0]-a[0]));return a[1].q.map((v,j)=>zw(v,b[1].q[j],u))},FERTIG={};
function armbrust(z){const a=z.a,m=lies(z),s=m.s,th=richtung(z),h=sanft(m.h),n=m.n,frisch=n<m.schau+.3,laedt=a.reloadTimer>0&&a.state==='reload',X=laedt?kl(1-a.reloadTimer/(a.reloadDuration||3.2),0,1)*1000:0,leer=a.reloadTimer>0||a.reloadInterrupted||a.swing>0&&a.swingKind==='shoot',kick=frisch&&!m.wind?Math.exp(-n*zw(7,13,s))*(1-Math.exp(-n*70)):0;
 let P=mische(koerper(PAAR,'bereit',s),koerper(PAAR,'ziel',s),h),F={art:'crossbow',k:0,hs:0,os:1,T:leer?0:1,vib:leer&&frisch?.1*Math.sin(n*85)*Math.exp(-n*16):0,da:!leer&&a.ammo>0,pf:null};
 const c=Math.cos(th),v=Math.sin(th),zi=zittern(z.t,s,h*(m.wind?.9:.3)*(1-kl(n/.2<1?1:0,0,1)));let w=zw(zw(.5,.34,s),th,h),mx=zw(12,3+P.l*.5+10*c,h),my=zw(-41,-53+10*v,h);
 // Der Schuss: Schaft in die Schulter, Spitze hoch, beim Tölpel steigt sie weit und er stolpert zurück
 P=mische(P,koerper(A,'stoss',s),kl(kick*1.5,0,1));mx-=c*kick*zw(8,5,s);my-=v*kick*5+kick*zw(5,1,s);w-=kick*zw(.75,.2,s);
 if(laedt){const L=FERTIG[stufe(z)]||(FERTIG[stufe(z)]=SPANN(s)),q=weg(L,X);F.k=q[0];F.hs=q[1];F.T=q[2];const b=q[0]*(1-q[2])*sanft((X-150)/110),e=q[0]*q[2];P=mische(koerper(PAAR,'bereit',s),koerper(A,'tief',s),q[0]);P=mische(P,koerper(A,'buecken',s),b);P=mische(P,koerper(A,'auf',s),e*q[1]);
  const zu=zittern(z.t,s,q[1]*q[2]*(1-q[2])*3.2);P.k=[P.k[0]+zu[2],P.k[1]+zu[0]*.5,P.k[2]+zu[1]*.4];w=zw(zw(.5,.34,s),Math.PI/2,q[0]);mx=12;my=-41;
  // Bolzen aus dem Gürtel in die Rinne
  if(X>660){const G=kurve(BOLZEN,X);F.os=1-sanft((X-660)/40)+sanft((X-900)/60);P.o=G.o;F.da=X>=900&&a.ammo>0;F.pf=X>=775&&X<900?G.w+(w-G.w)*sanft((X-840)/60):null;F.kurz=X<845}}
 mx+=zi[0];my+=zi[1];w+=zi[2];P.vorn=true;if(laedt)P.el={x:2,y:11,k:sanft(X/90)*(1-sanft((X-860)/90))};if(!laedt||F.k>.99||F.os>.99)P.o=P.o||[mx+8*c,my+8*v];P.o=P.o||[18,-42];
 P.m=[mx,my];P.w=w;atmen(P,z,s);P.fern=F;return P}

// ══════ Gerufen aus kern.js, wenn beide Hände feststehen: Hand, Sehne und Waffe zueinander bringen ══════ Gibt den Winkel zurück
const setze=(S,i,H)=>{S.p[i]=H.x;S.p[i+1]=H.y};
const reicht=(H,r)=>{const dx=H.x-r.x,dy=H.y-r.y,d=Math.hypot(dx,dy);if(d>ARM){H.x=r.x+dx/d*ARM;H.y=r.y+dy/d*ARM}return d-ARM};
function hand(B,M1,O1,w,sh){const id=M.weapon(B.a).id;if(!WAFFEN[id])return w;const A=B.A&&B.A.fern,S=B.nun,m=MERK.get(B.a),ux=Math.cos(w),uy=Math.sin(w);let da=false,nock=-SEHNE;
 if(id==='bow'){if(A){let T=A.T;const am=T=>({x:M1.x-ux*(SEHNE+ZUG*T),y:M1.y-uy*(SEHNE+ZUG*T)});if(A.sk>0){let H=am(T);for(let i=0;i<12&&T>.02&&Math.hypot(H.x-sh.l.x,H.y-sh.l.y)>ARM;i++)H=am(T=Math.max(0,T-.06));O1.x+=(H.x-O1.x)*A.sk;O1.y+=(H.y-O1.y)*A.sk;reicht(O1,sh.l);setze(S,13,M1);setze(S,15,O1);if(A.sk>.9){S.o[15]=S.o[16]=0;S.v[15]=S.v[16]=0}}
   da=A.da&&B.a.ammo>0;B.fern={tension:A.sk>.5?T:A.vib,loaded:da,draw:1};if(da)nock=-SEHNE-ZUG*T;else if(A.pf!=null&&B.a.ammo>0)B.pfeil={x:O1.x,y:O1.y,a:A.pf,l:LANG}}
  else da=!!m&&m.u>=1}
 else{if(A){if(A.k>0){/* Der Bügel steht unter dem wirklich gemalten Fuß */const p=B.vonBoden(S.p[7]-1,S.p[8]-1),L=25,x=p.x??p[0],y=p.y??p[1];M1.x+=(x-ux*L-M1.x)*A.k;M1.y+=(y-uy*L-M1.y)*A.k}
   const ort={x:M1.x,y:M1.y},l=12-17*A.T;if(A.os>0){const q={x:ort.x+ux*9-uy*1.5,y:ort.y+uy*9+ux*1.5};O1.x+=(q.x-O1.x)*A.os;O1.y+=(q.y-O1.y)*A.os}
   if(A.hs>0){M1.x+=(ort.x+ux*l+uy*5-M1.x)*A.hs;M1.y+=(ort.y+uy*l-ux*5-M1.y)*A.hs;O1.x+=(ort.x+ux*l-uy*5-O1.x)*A.hs;O1.y+=(ort.y+uy*l+ux*5-O1.y)*A.hs}
   B.weit=Math.max(reicht(M1,sh.r),reicht(O1,sh.l));setze(S,13,M1);setze(S,15,O1);B.ort=ort;da=A.da;B.fern={tension:A.T+A.vib,loaded:da};nock=da?-5:12;if(A.pf!=null&&B.a.ammo>0)B.pfeil={x:O1.x,y:O1.y,a:A.pf,l:A.kurz?kl(GURT-O1.y,3,24):24,kurz:A.kurz}}
  else da=!(B.a.reloadTimer>0)}
 // Wo liegt der Pfeil gerade im Feld (Mitte des Schafts)?
 if(m&&da){const L=id==='bow'?LANG:26,H=B.ort||M1,g=B.zuBoden(H.x+ux*(nock+L/2),H.y+uy*(nock+L/2)),c=B.c;m.pf={x:c.X+g[0]*c.sx,y:c.Y+g[1]*c.sy,mass:c.sy,w:Math.atan2(uy*Math.sign(c.sy),ux*Math.sign(c.sx)),lang:L,t:S.t}}return w}
// Gemalte Sehne: folgt der Hand. Malt gerade eine andere Bewegung (getroffen), ist der Bogen entspannt; gehören die Arme dem heutigen Bild, gilt dessen Spannung. Ein aufgelegter Pfeil bleibt liegen
function sehne(B,alt){if(B.fern)return B.fern;const m=MERK.get(B.a);if(!m||m.id!=='bow'||!alt||alt.draw>1)return alt;const da=m.u>=1&&B.a.ammo>0&&!(B.a.swing>0);return B.A?{tension:0,loaded:da,draw:1}:alt.loaded||!da?alt:{...alt,loaded:true}}
// Pfeil in der Zughand, gerufen aus arena.js vor dem Unterarm
const dunkel=(c,x,l)=>{c.fillStyle='#4a3522';c.fillRect(x,1,l,1)};   // Schatten unter dem Schaft, sonst ist er auf dem Sand kaum zu sehen
function pfeil(c,P){c.save();c.translate(Math.round(P.x),Math.round(P.y));c.rotate(P.a);c.fillStyle='#ac9069';c.fillRect(-2,-1,P.l,2);dunkel(c,3,P.l-6);c.fillStyle='#d8cfae';c.fillRect(-2,-2,6,1);c.fillRect(-2,1,6,1);if(!(P.kurz&&P.l<22)){c.fillStyle='#d7e1cc';c.fillRect(P.l-3,-2,5,4)}c.restore()}

// ══════ Der Pfeil im Flug ══════ {x, y, w, g}: Versatz, Drehung und Größe im Bild. Spätestens WEG Punkte nach dem ersten Bild (bei nahen Zielen früher) ist alles 0 und er fliegt genau auf seiner Bahn
const FLUG=new WeakMap(),WEG=95,NULL={x:0,y:0,w:0,g:1};
function flug(p){const q=p.snapshot,b=M.s.battle;if(!q||!b||p.kind!==9&&p.kind!==10)return null;let e=FLUG.get(q);if(!e){e={aus:true,x:0,y:0,w:0,g:1};FLUG.set(q,e);const a=b.actors.find(x=>x.id===p.owner),m=a&&MERK.get(a),f=m&&m.pf;
  if(f&&p.travel<70&&(m.t-f.t)<.2&&Math.hypot(f.x-p.startX,f.y-p.startY)<110){const v=a.target!=null&&b.actors.find(x=>x.id===(a.target.id||a.target)),w=Math.atan2(p.vy,p.vx),d=f.w-w;e.aus=false;e.t0=p.travel||0;/* im ersten gemalten Bild ist er schon ein Stück geflogen: dort liegt er im Bild noch auf der Sehne und holt dann auf */e.x=f.x-p.x;e.y=f.y-(p.y-(p.z||0));e.w=Math.atan2(Math.sin(d),Math.cos(d));e.g=f.lang*f.mass/((p.kind===9?28:20.5)*.67);e.weg=Math.min(WEG,v?Math.max(25,Math.hypot(v.x-a.x,v.y-a.y)*.75-e.t0):WEG)}}
 if(e.aus)return NULL;const u=kl(((p.travel||0)-e.t0)/e.weg,0,1);if(u>=1){e.aus=true;return NULL}const k=1-sanft(u);return{x:e.x*k,y:e.y*k,w:e.w*k,g:1+(e.g-1)*k}}

// Schaft im Flug und auf der Sehne, gerufen aus arena.js: nur der dunkle Strich darunter, der Pfeil selbst ist der heutige
function schaft(c,x,y,w,g,von,l){c.save();c.translate(Math.round(x),Math.round(y));c.rotate(w);c.scale(g,g);dunkel(c,von,l);c.restore()}

const mann=z=>{const a=z.a,w=z.w;return WAFFEN[w.id]&&w.hand!=='l'&&!a.fullDraw&&!a.surrendered&&z.arm.r&&z.arm.l&&!(a.warCry>0)};
const haltung=z=>z.w.id==='bow'?bogen(z):armbrust(z),GEMEIN={lauf:true,ellbogen:true,ziel:false,platz:false,haltung},feuert=a=>a.wind>0&&a.technique!=='groundFinish'||a.swing>0&&a.swingKind==='shoot';
zug('bogen-wache',Object.assign({rang:0,weich:.16,gilt:z=>mann(z)&&!feuert(z.a)&&z.a.state!=='reload'&&'b'},GEMEIN));
zug('bogen-schuss',Object.assign({rang:20,weich:.1,gilt:z=>mann(z)&&feuert(z.a)&&'s'},GEMEIN));
zug('bogen-spannen',Object.assign({rang:20,weich:.14,trotz:['reload'],gilt:z=>mann(z)&&z.w.id==='crossbow'&&z.a.state==='reload'&&z.a.reloadTimer>0&&'l'},GEMEIN));
N.bogen={WAFFEN,schaft,hand,sehne,pfeil,flug,von:a=>MERK.get(a),GRIFF,BOLZEN,SPANN};
})();
