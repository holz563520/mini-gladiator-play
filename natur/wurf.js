// WAS DIE DATEI TUT: FS29 (NATUERLICH_FAHRPLAN.md): Werfen mit Wurfspeer, Wurfaxt und Netz: Anlauf, langer Schritt, Körper wie ein Bogen, Arm peitscht, Nachlauf, nächste Waffe holen. Netz über dem Kopf schwingen und auswerfen, Gefangene zappeln. Stufe 1 bis 10. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs29=0.
// Wurfzeit, Bahn, Tempo, Treffer und Fangdauer gehören der Rechnung (sim.js: wind .35, swing .3, cool, netTimer), hier wird nur abgelesen. Das Ausholen dauert nur 0,3 s, darum beginnt der Anlauf schon, wenn a.cool fast abgelaufen ist (vor).
// tau = Zeit in den Schlüsselbildern: VOR Grundhaltung · 0 Arm hinten · LOS losgelassen · danach Nachlauf. Wird abgebrochen, läuft tau zurück.
// Nach dem Loslassen ist die Hand leer (leer), bis er die nächste Waffe holt: Lange über die Schulter, kurze von der Hüfte (hol).
// versatz (gerufen aus kern.js): Im Bild läuft er ein paar Punkte an und nach, sein Platz im Kampf bleibt.
// flug (gerufen aus arena.js): Was fliegt, beginnt im Bild genau in der gemalten Hand und gleitet auf den ersten Punkten in seine wirkliche Bahn. Die Leine des Netzes hängt an der Hand.
// inHand / gefangen (gerufen aus arena.js): das Netz in der Hand und über dem Gefangenen; die Maschen liegen an seinen wirklich gemalten Händen, am Kopf und am Boden an. Farben aus netz-art.js.
// FS58 (Nacharbeit, aus mit ?fs58=0): Fällt der Gefangene hin, fällt dasselbe Netz mit und liegt über ihm (faellt), beim Aufstehen kommt es wieder mit hoch.
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.wurf)return;const{mische,kurve,zug}=N.kern;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},TEMPO=()=>M.combatStepRate||1.12,TAU=Math.PI*2;
const ART={javelin:1,throwaxe:1,net:1},LANGE={javelin:1,spear:1,trident:1,halberd:1},VOR=-300,LOS=400,HAT=.4;

// ══════ Schlüsselbilder ══════ je Waffe [Tölpel, Legende], gleiche Zeiten. r = Fuß der Wurfseite, f = der andere: der tritt beim Wurf weit nach vorn, r kommt im Nachlauf hinterher
const Z=[VOR,-150,0,200,320,LOS,450,550,680,950];
const P=(t,l,n,x,r,f,m,o,k,w,s=0)=>({t,l,n,x,r:[r[0],r[1]||0,r[2]||0],f:[f[0],f[1]||0,f[2]||0],m,o,k,w,s});
const SPEER=[[ // Tölpel: wirft nur aus dem Arm, kleiner Schritt, dann reißt es ihn hinterher
 P(1.5,5,.03,0,[7],[-7],[14,-38],[6,-42],[.05,1.2,.8],-.25),
 P(2,2,.01,-1,[0,-3],[-4],[4,-56],[12,-46],[.03,1.4,.6],-.4,2),
 P(2,-1,-.02,-2,[-8],[2],[-6,-63],[15,-48],[.02,1.6,.4],-.5,3),
 P(2.5,-2,-.03,0,[-8,0,.2],[9,-3],[-9,-62],[14,-46],[.04,1.8,.4],-.55,3),
 P(3,1,0,2,[-9,0,.4],[12],[2,-71],[8,-44],[.06,1.6,.4],-.35,0),
 P(3.5,6,.04,4,[-9,0,.7],[12],[25,-71],[-4,-52],[.1,1.4,.8],-.18,-3),
 P(4.5,10,.1,6,[-7,-1,.8],[11,0,.1],[35,-58],[-14,-60],[.16,1.6,1.4],0,-4),
 P(6,13,.19,8,[5,-6,.4],[8,0,.4],[36,-34],[-18,-64],[.24,2,2.4],.4,-4),
 P(8,14,.19,9,[21],[2,0,.6],[25,-25],[-16,-58],[.26,2,2.6],.6,-3),
 P(3,6,.05,1,[9],[-7],[15,-33],[2,-42],[.08,1.2,1],.4)],
 [ // Legende: Anlauf, Hüfte voraus, Brust und Arm hinterher, fängt sich auf dem vorderen Bein
 P(5,-1,-.03,0,[14],[-13,0,.12],[-6,-68],[21,-55],[0,-.4,.5],-.1),
 P(4.5,-3,-.04,-1,[1,-4],[-8],[-10,-69],[24,-58],[0,-.6,.4],-.13,4),
 P(4.5,-5,-.06,-2,[-13,0,.1],[4],[-13,-69],[25,-60],[.01,-.6,.3],-.16,6),
 P(6,-7,-.07,4,[-15,0,.5],[15,-6,-.25],[-17,-65],[22,-57],[-.03,-.4,.2],-.2,8),
 P(7.5,-1,-.02,7,[-17,0,.7],[22,0,-.05],[-8,-73],[12,-46],[.01,.2,.2],-.18,3),
 P(8,5,.03,9,[-18,0,.9],[23],[27,-73],[-2,-38],[.05,1,.6],-.1,-5),
 P(8,8,.07,9,[-16,-1,1],[23],[38,-59],[-10,-38],[.08,1,1],0,-6),
 P(8,11,.12,9,[1,-6,.5],[18,0,.1],[35,-33],[-13,-43],[.1,1,1.2],.4,-6),
 P(7,8,.06,7,[20],[2,0,.4],[21,-26],[-8,-46],[.05,.6,.8],.6,-3),
 P(5,1,0,0,[14],[-12,0,.1],[12,-34],[14,-50],[0,0,.4],.3)]];
// Axt: steil über den Kopf, der Kopf der Axt hängt hinten und kommt zuletzt
const beil=(K,W,D)=>K.map((p,i)=>Object.assign({},p,{w:W[i],m:D[i]?[p.m[0]+D[i][0],p.m[1]+D[i][1]]:p.m}));
const AXT=[beil(SPEER[0],[.1,-1.2,-1.9,-2.1,-1.6,-.5,.9,1.3,1.3,.4],[[6,-1],[4,2],[3,1],[3,-2]]),beil(SPEER[1],[-1.3,-1.8,-2.3,-2.6,-2.2,-.45,.9,1.4,1.4,.3],[[22,14],[12,4],[3,-1],[4,-5],[2,0]])];
// Netz: Der Arm kreist über dem Kopf (kreise), hier stehen Körper, Auswurf und Nachlauf. Danach bleibt die Hand vorn, sie hält die Leine
const NETZ=[SPEER[0].map((p,i)=>Object.assign({},p,{m:[[12,-42],[12,-62],[10,-72],[8,-72],[12,-73],[28,-70],[36,-60],[38,-48],[33,-42],[20,-38]][i],w:0})),SPEER[1].map((p,i)=>Object.assign({},p,{m:[[14,-44],[10,-64],[7,-73],[4,-73],[10,-75],[29,-71],[38,-61],[40,-51],[34,-45],[22,-40]][i],w:0,l:i<4?p.l*.5:p.l}))];
const SATZ={javelin:SPEER,throwaxe:AXT,net:NETZ},FERTIG={};
const bilder=(id,l)=>{const k=id+l;return FERTIG[k]||(FERTIG[k]=Z.map((z,i)=>[z,mische(SATZ[id][0][i],SATZ[id][1][i],(l-1)/9)]))};
// Weg der Hand zur nächsten Waffe, in Tausendsteln
const HOL={ruecken:[[0,{m:[14,-32],w:.3}],[260,{m:[-4,-54],w:-1.9}],[400,{m:[-9,-61],w:-2.05}],[640,{m:[-4,-70],w:-1.5}],[850,{m:[0,-66],w:-.6}],[1000,{m:[2,-62],w:-.25}]],
 huefte:[[0,{m:[14,-32],w:.6}],[260,{m:[-1,-32],w:2.1}],[400,{m:[-4,-32],w:2.25}],[640,{m:[7,-37],w:.9}],[850,{m:[14,-44],w:-.4}],[1000,{m:[15,-46],w:-.7}]]};

// ══════ Ablesen, einmal je Mann und Bild ══════
const MERK=new WeakMap(),stufe=z=>z.koennen?kl(Math.round(z.koennen.eigen),1,10):6;
const nachLang=(id,s)=>id==='net'?.78:zw(.6,.42,s),REICHT={javelin:260,throwaxe:210,net:330};
function lies(z){const a=z.a,t=z.t,l=stufe(z),s=(l-1)/9;let m=MERK.get(a);if(m&&m.t===t)return m;
 const schuss=a.swing>0&&a.swingKind==='shoot'&&ART[z.w.id],wind=a.wind>0&&ART[z.w.id]&&a.technique!=='groundFinish',rest=Math.max(0,(a.cool||0)/TEMPO());
 if(!m||t<m.t||t-m.t>.3){m={t,tau:VOR,los:-9,u:1,phi:z.wurf(9)*TAU,art:z.w.id,falls:a.falls||0,lage:null,hand:null,wartet:0};MERK.set(a,m)}
 const dt=t-m.t;m.t=t;m.s=s;m.l=l;if(m.falls!==(a.falls||0)){m.falls=a.falls||0;m.tau=VOR;m.los=-9;m.u=1}
 const seit=schuss?((a.swingMax||.3)-a.swing)/TEMPO():0;
 if(schuss&&t-m.los>seit+.12){m.los=t-seit;m.art=z.w.id;m.u=0;m.wind=false}
 m.n=t-m.los;const lang=nachLang(m.art,s),nach=m.n<lang;
 if(wind){if(!m.wind){m.wind=true;m.tau0=null;m.art=z.w.id;m.u=1;m.los=-9}const d=Math.min(a.windMax||.35,.35);
  if(a.wind>d)m.tau=Math.min(0,m.tau+dt*900);/* am Liegenden zielt er lange, erst zum Schluss wird geworfen */
  else{if(m.tau0==null){m.tau0=m.tau;if(m.art==='net'){m.phi0=m.phi;m.phi1=Math.ceil(m.phi/TAU+.3)*TAU}}const w=1-a.wind/d;m.tau=m.tau0+(LOS-m.tau0)*w;if(m.art==='net')m.phi=m.phi0+(m.phi1-m.phi0)*w*(.55+.45*w)}}
 else{m.wind=false;
  if(nach)m.tau=LOS+m.n/lang*(950-LOS)*(m.art==='net'?.9:1);
  else if(m.u<1){m.tau=950;m.u=Math.min(1,m.u+dt*Math.max(1/zw(1.05,.6,s),(1-m.u)/Math.max(.05,rest-.3)));if(m.u>=1)m.tau=VOR}
  else{const da=ART[z.w.id]&&a.ammo>0&&a.target!=null&&a.state!=='retreat'&&z.abstand<REICHT[z.w.id]&&!a.block&&!(a.guardTime>0),v=z.w.id==='net'?zw(.75,1.05,s):.3;m.wartet=da&&rest<=0?m.wartet+dt:0;
   if(m.tau>0)m.tau=Math.max(0,m.tau-dt*2600);const zu=da&&rest<v&&(z.w.id==='net'||m.wartet<.5);m.art=ART[z.w.id]?z.w.id:m.art;m.tau=kl(m.tau+(zu?1:-1)*dt*900,VOR,0)}
  if(m.art==='net'&&!nach)m.phi+=dt*TAU*zw(1.25,1.75,s)*(1+(1-s)*.35*Math.sin(t*5))*sanft((m.tau-VOR)/250)}
 m.leer=(nach||m.u<HAT)&&m.los>0;m.aktiv=wind||nach||m.u<1||m.tau>VOR+1;return m}
const richtung=z=>Math.atan2(z.tief*.65,Math.abs(z.vor));
// Der Arm kreist über dem Kopf, g = wie sehr
const kreise=(m,g)=>[[9+5.5*Math.cos(m.phi),-73+1.6*Math.sin(m.phi)],g];

function haltung(z){const m=lies(z),s=m.s,t=z.t,id=m.art,K=bilder(id,m.l),p=kurve(K,m.tau),th=richtung(z);
 // In die Wurfrichtung: Hand und Waffe
 const zu=sanft((m.tau-230)/170)*(1-sanft((m.tau-460)/200));p.m=[p.m[0]-Math.abs(Math.sin(th))*8*zu,p.m[1]+Math.sin(th)*13*zu];p.w+=th*zu;
 // Warten mit erhobenem Arm: ganz still steht niemand, der Tölpel wackelt
 if(m.tau>VOR&&m.tau<=0&&id!=='net'){const g=(m.tau-VOR)/-VOR,q=Math.sin(t*6)*zw(1.6,.5,s)*g;p.m=[p.m[0]+q,p.m[1]+q*.4];p.w+=Math.sin(t*zw(9,3,s))*zw(.09,.02,s)*g;p.t+=.5*Math.sin(t*3)*g}
 if(id==='net'){const g=sanft((m.tau-VOR)/260)*(1-sanft((m.tau-250)/90)),[h]=kreise(m,g),c=Math.cos(m.phi),d=Math.sin(m.phi);p.m=[zw(p.m[0],h[0],g),zw(p.m[1],h[1],g)];
  // Das Gewicht zieht ihn im Kreis mit: die Legende hält mit der Hüfte dagegen, den Tölpel schaukelt es
  const q=g*zw(1.6,.7,s);p.l+=c*2.2*q;p.x-=c*1.8*q;p.t+=(1+d)*q;p.s+=d*3*q;p.k=[p.k[0]+c*.04*q,p.k[1]-c*q,p.k[2]+.5*q]}
 // Der Tölpel rudert im Nachlauf
 if(m.tau>LOS+60&&m.u===0){const g=(1-s)**1.5*sanft((m.tau-460)/90)*(1-sanft((m.tau-760)/190));p.o=[p.o[0]+Math.sin(m.n*24)*4*g,p.o[1]+Math.cos(m.n*21)*5*g]}
 // Die nächste Waffe
 if(m.u>0&&m.u<1){const G=kurve(LANGE[z.w.id]?HOL.ruecken:HOL.huefte,m.u*1000),g=sanft(m.u/.12),b=sanft(m.u/.35)*(1-sanft((m.u-.6)/.35));p.m=[zw(p.m[0],G.m[0],g),zw(p.m[1],G.m[1],g)];p.w=zw(p.w,G.w,g);p.s+=3*b;p.l-=1.5*b;p.k=[p.k[0]-.05*b*(1-s),p.k[1],p.k[2]];p.v=.25+.75*sanft((m.u-HAT)/.3)}
 else if(m.leer)p.v=.25;
 p.wurf={leer:m.leer,id};return p}
const kann=z=>!z.a.surrendered&&!(z.a.warCry>0)&&(z.w.hand==='l'?z.arm.l:z.arm.r);
const imLauf=(z,p)=>{const arme={},d=v=>[0,0,v];for(const k of['m','o','w','s','v','wurf','sb','sq','sv'])if(p[k]!==undefined)arme[k]=p[k];return{arme,farbe:{t:d(0),l:d(p.l*.5),n:d(p.n*.5),x:d(0),k:p.k,r:d(0),f:d(0),sch:0,um:0,arme:null}}};
zug('wurf',{rang:21,weich:.12,lauf:true,ellbogen:true,ziel:false,platz:false,ausdruck:false,imLauf,haltung,
 gilt:z=>{if(!ART[z.w.id]&&!MERK.has(z.a)||!kann(z))return false;const a=z.a,m=lies(z);if(!m.aktiv)return false;
  /* Schlägt, blockt oder weicht er schon wieder, hat er die Waffe in der Hand */if(!m.wind&&m.n>.02&&(z.schlag&&z.schlag.bis>0||z.block||a.block||a.guardTime>0||a.wind>0)){m.u=1;m.los=-9;m.tau=VOR;m.leer=m.aktiv=false;return false}
  return{key:1,links:z.w.hand==='l'}}});
// Netz tragen: gerafft in der Hand
const NW=[P(1.5,5,.03,0,[7],[-7],[13,-40],[8,-42],[.05,1.2,.8],0),P(5,1,0,-1,[14],[-13,0,.1],[15,-45],[19,-53],[0,0,.4],0)];
zug('netz-wache',{rang:0,weich:.2,lauf:true,ellbogen:true,gilt:z=>z.w.id==='net'&&kann(z)&&z.a.target!=null&&!(z.a.wind>0||z.a.swing>0||z.a.state==='retreat')?{key:1,links:z.w.hand==='l'}:false,
 haltung:z=>{const s=(stufe(z)-1)/9,v=z.wurf(1)*6,p=mische(NW[0],NW[1],s),q=Math.sin(z.t*zw(3,2,s)+v);p.t+=q*.7;p.m=[p.m[0]+q*.8,p.m[1]+q*.9];p.k=[p.k[0],p.k[1],p.k[2]+q*.3];return p}});

// Anlauf und Nachlauf im Bild, im Feldmaß
function versatz(a){const m=MERK.get(a),B=N.kern.von(a),b=M.s.battle;if(!m||!B||!B.nun||B.nun.t!==m.t||!/^wurf/.test(B.nun.zug||'')||a.moveSpeed>6)return null;
 const s=m.s,tau=m.tau,weg=kurve(m.s>.5?WEG[1]:WEG[0],tau).l*(m.u>0&&m.u<1?1-sanft(m.u/.5):1);if(!weg)return null;const g=a.target!=null&&b&&b.actors.find(x=>x.id===(a.target.id||a.target)),d=g?Math.hypot(g.x-a.x,g.y-a.y):200,k=weg*sanft((d-45)/50)*Math.abs(B.c.sy);return[Math.cos(a.a||0)*k,Math.sin(a.a||0)*k*.7]}
const WEG=[[[VOR,{l:0}],[0,{l:-3}],[LOS,{l:4}],[680,{l:14}],[950,{l:11}]],[[VOR,{l:0}],[0,{l:-6}],[LOS,{l:5}],[680,{l:9}],[950,{l:8}]]];

// ══════ Gerufen aus kern.js, wenn die Hände feststehen: Wo ist die Hand im Feld? ══════
function hand(B,M1,O1,w){B.wurf=B.A&&B.A.wurf||null;const m=MERK.get(B.a);if(!m||m.t!==B.nun.t)return;const c=B.c,H=c.links?O1:M1,g=B.zuBoden(H.x,H.y),W=w+B.N;m.hand={x:c.X+g[0]*c.sx,y:c.Y+g[1]*c.sy,t:B.nun.t};
 if(m.leer&&m.n>.045)return;let q=H;if(m.art==='net'){const e=netzMitte(m);q={x:H.x+e[0],y:H.y+e[1]}}const f=B.zuBoden(q.x,q.y);
 m.lage={x:c.X+f[0]*c.sx,y:c.Y+f[1]*c.sy,w:W/* wie in der Figur, nach rechts gesehen */,links:c.sx<0,mass:Math.abs(c.sy),t:B.nun.t}}

// ══════ Flug ══════ true = hier gemalt
const FLUG=new WeakMap(),GLEIT={1:90,2:80,8:75};
function anfang(p,b){const q=p.snapshot;let e=FLUG.get(q);if(e)return e;e={aus:true};FLUG.set(q,e);const a=b.actors.find(x=>x.id===p.owner),m=a&&MERK.get(a),f=m&&m.lage;if(!f||p.travel>70||Math.abs(m.t-f.t)>.12||Math.hypot(f.x-p.startX,f.y-p.startY)>130)return e;
 const g=a.target!=null&&b.actors.find(x=>x.id===(a.target.id||a.target)),t0=p.travel||0;Object.assign(e,{aus:false,a,t0,x:f.x-p.x,y:f.y-(p.y-(p.z||0)),g:f.mass*1.1/.67,links:f.links,weg:Math.min(GLEIT[p.kind]||80,g?Math.max(25,Math.hypot(g.x-a.x,g.y-a.y)*.75-t0):99)});
 const zu=Math.atan2(p.vy,p.vx),d=(f.links?Math.PI-f.w:f.w)-zu;e.w=Math.atan2(Math.sin(d),Math.cos(d));e.rot=p.rotation||0;e.w0=f.w;return e}
function flug(ctx,p,male,ellipse){const b=M.s.battle;if(!p.snapshot||!b||p.kind!==1&&p.kind!==2&&p.kind!==8)return false;const id=p.snapshot.w&&p.snapshot.w.id;if(!ART[id])return false;const e=anfang(p,b);if(e.aus)return false;
 const k=1-sanft(((p.travel||0)-e.t0)/e.weg),x=p.x+e.x*k,y=p.y-(p.z||0)+e.y*k,g=1+(e.g-1)*k,T=p.snapshot.w.item;
 if(p.kind===8){if(!M.netArt?.flight)return false;const m=MERK.get(e.a),h=m&&m.hand&&Math.abs(m.t-m.hand.t)<.02&&!e.a.down?m.hand:{x:e.a.x,y:e.a.y-26};if(!e.leine)e.leine={x:h.x,y:h.y};const L=e.leine;L.x+=(h.x-L.x)*.5;L.y+=(h.y-L.y)*.5;/* Bogen von netz-art.js (lift) herausrechnen, solange es noch an der Hand liegt */const R=Math.max(1,p.flightRange||1),weit=Math.min(R*.9,(p.travel||0)+R*.16*k)/* es ist vom Schwingen schon halb offen */,f=kl(weit/R,0,1),lift=Math.sin(Math.PI*f)*24*k;M.netArt.flight(ctx,{...p,travel:Math.max(p.travel||0,weit),x,y:y+(p.z||0)+lift,startX:L.x,startY:L.y+6});return true}
 ellipse(p.x,p.y+12,7,2,'#413c3044');ctx.save();try{ctx.translate(x,y);let w;if(p.kind===2){/* überschlägt sich nach vorn, auch nach links geworfen */if(e.links)ctx.scale(-1,1);w=e.w0+(p.rotation||0)-e.rot}else w=Math.atan2(p.vy,p.vx)+e.w*k;male(p.kind,0,0,w,.67*g,p.team?'#d19b75':'#ecdaa4',T&&T.blood||0,T,true)}finally{ctx.restore()}return true}

// ══════ Netz in der Hand ══════ Schnüre laufen von der Hand zu den Bleigewichten. g 0 = hängt gerafft, 1 = fliegt im Kreis
const LANGN=27,COL=q=>(M.netArt?.COL||[['#b89a62','#735c35']])[kl(Math.round(q??1),0,(M.netArt?.COL.length||1)-1)];
const schwung=m=>m?sanft((m.tau-VOR)/260):0;
function strahl(m,i,n,u,t){const f=i/(n-1)*2-1,g=schwung(m),ph=(m?m.phi:0)-.35-f*.95,ha=f*.36+Math.sin(t*2.6+i)*.03,a=LANGN*u,hx=Math.sin(ha)*a*.95,hy=Math.cos(ha)*a,kx=Math.cos(ph)*a*1.08,ky=Math.sin(ph)*a*.36-5+u*u*(2+3*Math.abs(Math.sin(i*2.1)));return[zw(hx,kx,g),zw(hy,ky,g)]}
const netzMitte=m=>{const p=strahl(m,3,7,.62,m.t);return p};
const DICK=1.01;      // ebenen.js übergeht Haarlinien bis 1; das Netz verdeckt aber wirklich etwas
const seg=(c,a,b,v=0)=>{c.moveTo(Math.round(a[0])+.5+v,Math.round(a[1])+.5+v);c.lineTo(Math.round(b[0])+.5+v,Math.round(b[1])+.5+v)};
function inHand(c,H,a,NK,q,winkel){const m=MERK.get(a),da=NK&&NK.nun&&m&&m.t===NK.nun.t?m:null,n=7,R=[.28,.52,.76,1],C=COL(q),t=NK&&NK.nun?NK.nun.t:0,G=R.map(u=>Array.from({length:n},(_,i)=>{const p=strahl(da,i,n,u,t);return[H.x+p[0],H.y+p[1]]})),L=[],h=[H.x,H.y];
 for(let i=0;i<n;i++)if(i%2===0)L.push([h,G[0][i]]);for(let r=0;r<R.length;r++)for(let i=0;i<n;i++){if(r+1<R.length){if((i+r)%2===0){if(i)L.push([G[r][i],G[r+1][i-1]]);if(i<n-1)L.push([G[r][i],G[r+1][i+1]])}}if(r===R.length-1&&i<n-1)L.push([G[r][i],G[r][i+1]])}
 c.lineWidth=1;c.strokeStyle='#2c2417';c.beginPath();for(const[p,s]of L)seg(c,p,s,1);c.stroke();c.lineWidth=DICK;c.strokeStyle=C[0];c.beginPath();for(const[p,s]of L)seg(c,p,s);c.stroke();
 for(const p of G[3]){c.fillStyle='#22201c';c.fillRect(Math.round(p[0])-1,Math.round(p[1])-1,4,4);c.fillStyle='#8b867c';c.fillRect(Math.round(p[0]),Math.round(p[1]),2,2)}return true}

// ══════ Gefangen ══════ Er drückt, zerrt, duckt sich und tritt um sich. Der Tölpel schlägt wild und verheddert sich, die Legende arbeitet ruhig und stemmt es nach oben
const netz=a=>{const now=M.s.battle?.time||0,d=Math.max(.5,a.netMax||a.netTimer||2);return{u:kl(1-a.netTimer/d,0,1),land:kl((now-(a.netAt??now-1))/.24,0,1),ruck:a.netTimer<.45?sanft(1-a.netTimer/.45):0}};
const VORNE=new WeakMap();
zug('netz-zappeln',{rang:45,weich:.13,trotz:['netTimer'],lauf:true,ellbogen:true,ziel:false,platz:false,ausdruck:false,eigenerSchild:true,gilt:z=>z.a.netTimer>0&&!z.a.surrendered&&1,
 haltung:z=>{const a=z.a,s=(stufe(z)-1)/9,b=1-s,q=netz(a);/* Lag der hintere Arm vorn (zweite Hand am Schaft), bleibt er vorn: vom Rücken aus ginge er durch den Körper (Regel 3) */if(!(z.seit>0))VORNE.set(a,!!(N.eb&&N.eb.vorn&&N.eb.vorn(a)));const vorne=!!VORNE.get(a),schild=vorne||!!M.usableShield?.(a),v=z.wurf(5)*6,t=z.t,f=zw(9.5,5.6,s),A=Math.sin(t*f+v),B=Math.sin(t*f*(1+.13*b)+v+Math.PI*(.72+.28*s)),g=sanft(q.land),
   duck=Math.max(0,Math.sin(t*f*.31+v)),zerr=Math.sin(t*f*.5+v+1),ra=Math.max(0,A),rb=Math.max(0,B),li=z.w.hand==='l';
  // Beim Aufprall zieht es ihm Kopf und Schultern herunter
  const druck=(1-sanft((q.u*(a.netMax||2)-.1)/.35))*g;
  const p={t:3.5+3.5*duck+4*druck,l:zerr*zw(5,3,s)+3*druck,n:zerr*zw(.09,.045,s),x:-zerr*2.2,s:A*5,r:[10+zerr*3+ra*2*b,0,0],f:[-10+zerr*3-rb*2*b,0,.1*rb],
   m:[13+ra*9+zerr*2,-49-ra*13+duck*4],o:schild?[17+rb*4,-49-rb*6]:[-11-rb*8+zerr*2,-50-rb*13+duck*4],k:[zerr*.1+A*.06*b,zerr*1.5,1.5*duck+2.5*druck+A*.6*b],w:zw(1.35,1.05,s)+A*.22};
  // Die Legende stemmt mit beiden Händen nach oben
  const st=s*sanft((Math.sin(t*2.1+v)-.1)/.5);p.m=[zw(p.m[0],14,st),zw(p.m[1],-65-2*A,st)];if(!schild)p.o=[zw(p.o[0],-9,st),zw(p.o[1],-65+2*A,st)];else if(vorne)p.o=[zw(p.o[0],16,st),zw(p.o[1],-64+2*A,st)];if(vorne)p.vorn=true;
  // Letzter Ruck: Arme auseinander, das Netz reißt
  const e=q.ruck;if(e){p.m=[zw(p.m[0],27,e),zw(p.m[1],-62,e)];if(!schild)p.o=[zw(p.o[0],-25,e),zw(p.o[1],-61,e)];p.t=zw(p.t,2+4*(1-e),e);p.l*=1-e;p.n=zw(p.n,-.06,e);p.w=zw(p.w,-.7,e);p.k=[-.08*e,0,-1*e]}
  return li?{...p,m:p.o,o:p.m}:p}});
// Das Netz über ihm, im Figurenmaß. H = gemalte Punkte {kopf, m, o}
const hash=(i,j,k)=>{const x=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return x-Math.floor(x)};
function gefangen(c,a,NK,Q){if(!NK||!NK.nun||NK.nun.zug!=='netz-zappeln')return false;const q=netz(a),L=q.land,C=COL(a.netQ),R=10,B=8,slide=q.ruck,torn=q.u>.55?(q.u-.55)*.5+slide*.25:0,top=[Q.kopf.x,Q.kopf.y-12-(1-L)*12+slide*16];
 const rechts=[Q.m,Q.o].filter(h=>h.x>Q.kopf.x),links=[Q.m,Q.o].filter(h=>h.x<=Q.kopf.x);
 const dazu=(L,sd)=>L.flatMap(h=>[h,{x:h.x+sd*2,y:(h.y-49)/2+4}]),RE=dazu(rechts,1),LI=dazu(links,-1)/* Hand und Ellbogen */,breit=(y,sd,w)=>{for(const h of sd>0?RE:LI){const d=(y-h.y+1)/11,k=Math.exp(-d*d),n=(h.x-Q.kopf.x)*sd+6;if(n>w)w+=(n-w)*k}return w};
 const G=[];for(let j=0;j<=R;j++){const odd=j%2,n=odd?B:B+1,T=j/R,row=[],fall=Math.pow(T,1.05);for(let i=0;i<n;i++){const f=((i+(odd?.5:0))/B)*2-1,sd=f<0?-1:1,bo=NK.vonBoden(f*27*(1+slide*.25),1+(1-f*f)*3),y=top[1]+(bo[1]-top[1])*fall*(.15+.85*L)+(1-Math.abs(f))*-.5;let w=T<.06?0:(9+17*Math.pow(T,.62))*(1.2-.2*L);w=T<.06?2:L>.7?breit(y,sd,w):w;const jit=(hash(i,j,a.netQ||1)-.5)*1.5,mx=Q.kopf.x+(bo[0]-f*27-Q.kopf.x)*T,x0=mx+f*w,x=T>.8?zw(x0,bo[0],(T-.8)/.2*L):x0;row.push([x+jit,y+jit*.6])}G.push(row)}
 const Z=folge58(a,G,Q,false);if(Z){c.save();aufrecht(c,Q);knuepfe(c,Z,torn,C);c.restore()}else knuepfe(c,G,torn,C);return true}
// Maschen, Rand und Bleigewichte
function knuepfe(c,G,torn,C){const R=G.length-1;const S=[];for(let j=0;j<R;j++){const odd=j%2;G[j].forEach((p,i)=>{for(const k of odd?[i,i+1]:[i-1,i]){const e=G[j+1][k];if(e&&!(torn&&hash(i,j,k)<torn))S.push([p,e])}})}const Rd=G[R];for(let i=0;i<Rd.length-1;i++)S.push([Rd[i],Rd[i+1]]);
 c.save();c.lineWidth=1;c.strokeStyle=C[1];c.beginPath();for(const[p,e]of S)seg(c,p,e,1);c.stroke();c.lineWidth=DICK;c.strokeStyle=C[0];c.beginPath();for(const[p,e]of S)seg(c,p,e);c.stroke();
 for(const p of Rd){c.fillStyle='#22201c';c.fillRect(Math.round(p[0])-1,Math.round(p[1])-1,4,4);c.fillStyle='#8b867c';c.fillRect(Math.round(p[0]),Math.round(p[1]),2,2)}c.restore()}

// ══════ FS58: Das Netz fällt mit ══════ Fällt, liegt, kniet oder steht ein Gefangener auf, hängt dasselbe Netz an ihm: Die Mitte bleibt am Kopf, die Reihen laufen den Körper entlang bis zu den Füßen, der Rand mit dem Blei liegt am Boden.
// Jeder Knoten hat Gewicht und wird seinem Platz nachgezogen (folge58): Beim Sturz bleibt das Netz erst zurück, schlägt dann auf und sackt zusammen. Gerechnet im aufrechten Bild der Figur (Füße bei 0), Q = Lage aus arena.js {x, y, w Drehung, f Blickseite, t Uhr, A Gelenke}
const AN58=!window.FS58AUS,HAENGT58=new WeakMap(),aufrecht=(c,Q)=>{c.rotate(-Q.w);c.translate(-Q.x,-Q.y)};
function folge58(a,G,Q,liegt){if(!AN58||Q.w===undefined||a.lift)return null;let S=HAENGT58.get(a);const co=Math.cos(Q.w),si=Math.sin(Q.w),auf=liegt?G:G.map(r=>r.map(p=>[Q.x+co*p[0]-si*p[1],Q.y+si*p[0]+co*p[1]])),n=auf.reduce((s,r)=>s+r.length,0),neu=!S||S.n!==n||S.at!==a.netAt||Q.t<S.t||Q.t-S.t>.2;
 if(neu){if(!liegt&&!S){/* steht nur: Knoten merken, falls er gleich fällt */}HAENGT58.set(a,S={n,at:a.netAt,t:Q.t,f:Q.f,p:new Float32Array(n*2),v:new Float32Array(n*2),k:0});let i=0;for(const r of auf)for(const p of r){S.p[i++]=p[0];S.p[i++]=p[1]}return liegt?auf:null}
 const dt=Q.t-S.t;if(S.f!==Q.f){S.f=Q.f;for(let i=0;i<n*2;i+=2){S.p[i]=-S.p[i];S.v[i]=-S.v[i]}}S.t=Q.t;S.k=liegt?1:Math.max(0,S.k-dt/.4);
 if(!liegt&&!(S.k>0)){/* er steht: genau das Netz aus FS29, nur mitgeschrieben */let i=0;for(const r of auf)for(const p of r)for(let k=0;k<2;k++,i++){if(dt>0)S.v[i]=kl((p[k]-S.p[i])/dt,-160,160);S.p[i]=p[k]}return null}
 const N0=Math.max(dt>0?1:0,Math.ceil(dt*240)),h=dt/Math.max(1,N0);for(let q=0;q<N0;q++){let i=0;for(let j=0;j<auf.length;j++){const T=j/(auf.length-1),o=zw(70,24,Math.sqrt(T)),D=1.7*o/* oben zieht der Kopf mit, der Rand schleift nach */;for(const p of auf[j])for(let k=0;k<2;k++,i++){S.v[i]+=((p[k]-S.p[i])*o*o-S.v[i]*D)*h;S.p[i]+=S.v[i]*h;if(k&&S.p[i]>p[1]+2){S.p[i]=p[1]+2;if(S.v[i]>0)S.v[i]*=-.2}}}}
 {let i=0;for(let j=0;j<4;j++){const u=1-j/4;for(const p of auf[j])for(let k=0;k<2;k++,i++)S.p[i]=zw(S.p[i],p[k],u)}}/* die Mitte hängt am Kopf */
 let i=0;const u=liegt?1:sanft(S.k);return auf.map(r=>r.map(p=>{const x=S.p[i++],y=S.p[i++];return[zw(p[0],x,u),zw(p[1],y,u)]}))}
function faellt(c,a,Q){if(!AN58||a.lift||a.splitPiece||a.g.bisected||a.g.body.head?.missing||!Q.A)return false;const q=netz(a),co=Math.cos(Q.w),si=Math.sin(Q.w),U=p=>[Q.x+co*p.x-si*p.y,Q.y+si*p.x+co*p.y],A=Q.A,R=10,B=8,L=q.land,slide=q.ruck,torn=q.u>.55?(q.u-.55)*.5+slide*.25:0;
 const mitte=(p,r)=>p&&r?{x:(p.x+r.x)/2,y:(p.y+r.y)/2}:p||r,H=Q.kopf,br=A.chest||{x:H.x,y:H.y+16},hu={x:0,y:-30},kn=mitte(A.r_kn,A.l_kn)||{x:0,y:-15},fu=mitte(A.rf,A.lf)||{x:0,y:0};
 // Achse vom Scheitel zu den Füßen
 const hx=H.x-br.x,hy=H.y-br.y,hl=Math.hypot(hx,hy)||1,X=[{x:H.x+hx/hl*13,y:H.y+hy/hl*13},H,{x:br.x,y:br.y-4},hu,kn,fu].map(U),W=[0];for(let i=1;i<X.length;i++)W.push(W[i-1]+Math.max(.5,Math.hypot(X[i][0]-X[i-1][0],X[i][1]-X[i-1][1])));const lang=W[W.length-1];
 const achse=T=>{const s=kl(T,0,1)*lang;let i=1;while(i<W.length-1&&W[i]<s)i++;const u=(s-W[i-1])/(W[i]-W[i-1]);return[zw(X[i-1][0],X[i][0],u),zw(X[i-1][1],X[i][1],u)]};
 let dx=X[0][0]-X[5][0],dy=X[0][1]-X[5][1];const dl=Math.hypot(dx,dy)||1;dx/=dl;dy/=dl;const lie=sanft((Math.abs(dx)-.25)/.6),px=-dy,py=dx*.62;/* quer zum Körper: im Stehen zur Seite, im Liegen in die Tiefe */
 // Was sich darunter hebt: Hände, Ellbogen, Knie, Füße
 const T0=slide*.2,st=[];for(const p of[{x:H.x+4,y:H.y-3},{x:H.x-4,y:H.y-3},Q.m,Q.o,A.r_el,A.l_el,A.r_kn,A.l_kn,A.rf,A.lf])if(p){const h=U(p),T=kl(((X[0][0]-h[0])*dx+(X[0][1]-h[1])*dy)/dl,0,1),m=achse(T);st.push([T,m[1]-h[1],(h[0]-m[0])*px+(h[1]-m[1])*py,h[1]])}
 const sand=Math.max(4,...st.map(q=>q[3]),X[3][1])+2,wach=!a.down&&!a.g.dead?1:0,G=[];
 for(let j=0;j<=R;j++){const odd=j%2,n=odd?B:B+1,T=j/R,Ta=zw(T0,1.05,T),m=achse(Ta),row=[],rand=kl((T-.8)/.2,0,1);let hoch=9,b0=T<.06?zw(2,7,lie):(9+17*Math.pow(T,.62))*zw(1,.86,lie),br1=b0,bl1=b0;
  for(const[Th,h,s]of st){const k=Math.exp(-Math.pow((Ta-Th)*lang/11,2));hoch=Math.max(hoch,(h+4)*k);if(T>.06)if(s>0)br1=Math.max(br1,(s+6)*k);else bl1=Math.max(bl1,(6-s)*k)}
  hoch+=wach*1.3*Math.sin(Q.t*8.5+T*6);
  for(let i=0;i<n;i++){const f=((i+(odd?.5:0))/B)*2-1,w=f*(f>0?br1:bl1),ru=1-f*f,boden=zw(1+ru*3,sand+4*f*Math.sign(dx||1),lie);let x=m[0]+w*px-dx*lie*rand*ru*9/* der Rand liegt als Bogen um die Füße */,y=m[1]+w*py-lie*Math.sqrt(ru)*hoch;y=zw(y,boden,rand*(1-lie*.6*ru));if(lie>0){/* seitlich fällt es vom Körper bis auf den Sand */const g=Math.pow(Math.abs(f),1.6)*lie;y=zw(y,boden,g*.8)}
   const jit=(hash(i,j,a.netQ||1)-.5)*zw(1.5,3,lie);row.push([x+jit,Math.min(y+jit*.5,boden+1)-(1-L)*14*(1-T*.6)])}G.push(row)}
 const Z=folge58(a,G,Q,true);if(!Z)return false;c.save();aufrecht(c,Q);knuepfe(c,Z,torn,COL(a.netQ));c.restore();return true}
// Für tests/fs29.cjs: Versatz im Bild gegen die Rechnung, null = heutiges Flugbild
const abstand=p=>{const e=p.snapshot&&FLUG.get(p.snapshot);if(!e||e.aus)return null;const k=1-sanft(((p.travel||0)-e.t0)/e.weg);return{x:p.x+e.x*k,y:p.y-(p.z||0)+e.y*k,k,ab:p.travel-e.t0,weg:e.weg}};
N.wurf={ART,abstand,LOS,VOR,hand,versatz,flug,inHand,gefangen,faellt,fs58:AN58,von:a=>MERK.get(a)};
})();
