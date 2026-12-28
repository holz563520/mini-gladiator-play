// WAS DIE DATEI TUT: FS15 (NATUERLICH_FAHRPLAN.md): Gleichgewicht verlieren und wiederfinden: taumeln mit Nachschritten, auf die Knie sinken und wieder hoch, zurücklehnen vor einem Hieb, stolpern beim Rückwärtsgehen. Stufe 1 bis 10. Nur Bild, nur im Kampffenster von AT3, seit FS19 eingeschaltet, aus mit ?fs15=0.
// Schwerpunkt (wanke): ein umgedrehtes Pendel über den Füßen. Wandert er mit seinem Schwung über die Füße hinaus, setzt er einen Fuß dorthin, wo er ihn wieder fängt, der andere zieht nach. Je weiter draußen, desto mehr rudern die Arme.
//   gilt beim Taumeln (hier und in treffer.js, faust-treffer.js), beim Stolpern und am Ende des Zurücklehnens (parade.js ruft lehne)
// Knien: Dauer und Aufstehen gibt der Kampf vor (kneeTimer, kneeDuration, kneeRise). Er sackt mit der Schwerkraft auf das Knie, federt nach, atmet schwer und drückt sich über den vorderen Fuß wieder hoch
//   halb = ein Knie, die Waffe stützt im Sand · wache = ein Knie, die Waffe bleibt am Gegner (Veteran) · beide = beide Knie, zusammengesunken (Anfänger, Kopftreffer) · hand = tief gebeugt nach Treffern an Brust und Bauch · bein = das getroffene vordere Bein kniet
// Stolpern: eigener Darstellungszufall, nur wenn keiner schlägt; kommt ein Schlag, gehört der Körper sofort diesem.
// FS51 (Nacharbeit, aus mit ?fs51=0): Kniet er dicht am Gegner, rutscht er etwas zurück und richtet den Oberkörper auf, damit der Kopf nicht vor dessen Brust liegt (weiche) · Bogen und Armbrust haben auf dem Knie eigene Arme (BOGEN, ARMBRUST)
//   trifft es ihn beim Hochkommen, sinkt er mit Anlauf und Auslauf zurück und die Waffenhand bleibt unter HAND Punkten je Sekunde (traege) · ein weiter Nachschritt drückt den Körper weich nach unten (W.sp)
// Liest nur: kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer. Haltungen und z wie in kern.js beschrieben. Alle Zahlen sind Vorschläge (Regel 11).
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.gleich)return;const{kurve,zug,spitze}=N.kern;
const F51=!window.FS51AUS,kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},TEMPO=()=>M.combatStepRate||1.12;
const koennen=z=>z.koennen?z.koennen.r.s:5/9,stufe=z=>z.koennen?z.koennen.eigen:6,links=z=>z.w.hand==='l'&&!z.w.twoHand,schild=z=>!z.w.twoHand&&!!z.fs27a;
const beide=z=>!!(N.speer&&N.speer.SCHLAG[z.w.id]&&z.w.hand!=='l'&&z.arm.l&&z.arm.r&&!M.usableShield?.(z.a));
const NORM={t:3,l:3,n:0,x:0,r:[12,0,0],f:[-11,0,.05],m:[17,-44],o:[13,-51],k:[0,0,0],w:-.7};
const misch=(a,b,u)=>{if(u<=0)return a;if(u>=1)return b;const o=Object.assign({},b);for(const k in b)o[k]=a[k]===undefined||typeof b[k]==='boolean'?b[k]:Array.isArray(b[k])?b[k].map((v,i)=>zw(a[k][i],v,u)):typeof b[k]==='number'?zw(a[k],b[k],u):b[k];return o};
// Die Wache, die ohne all das gelten würde (wie basis in treffer.js)
function wache(z){let D=null,p=null;for(const q of N.kern.zuege.values()){if((q.rang||0)>0||N.kern.aus[q.id]||D&&(D.rang||0)>=(q.rang||0))continue;try{const g=q.gilt(z);if(g!==false&&g!=null)D=q}catch(e){}}
 if(D)try{p=D.haltung(z)}catch(e){}p=Object.assign({},NORM,p&&p.t!==undefined?p:{});if(z.w.ammo){delete p.m;delete p.o;delete p.w}if(M.woundCare?.(z.a)?.holding)delete p.o;return p}

// ══════ Zum Schluss ══════ Spitze weder im Sand noch im Gegner, zweite Hand an der Waffe, Schild vor dem Körper. Gerechnet am Boden, also mit Neigung
const mass=z=>{const B=N.kern.von(z.a),c=B&&B.c||{fx:1,fy:0},co=kl((c.fx-.55)/.45,0,1);return{c,co,kn:.5+.5*co,kx:.4+.6*co}};
const welt=(p,q,Q)=>{const n=(p.n||0)*Q.kn,c=Math.cos(n),s=Math.sin(n);return[c*q[0]-s*q[1]+(p.x||0)*Q.kx,s*q[0]+c*q[1]+p.t]};
const innen=(p,q,Q)=>{const n=(p.n||0)*Q.kn,c=Math.cos(n),s=Math.sin(n),x=q[0]-(p.x||0)*Q.kx,y=q[1]-p.t;return[c*x+s*y,-s*x+c*y]};
// Die Waffe schwenkt höchstens so schnell, auch wenn sie am Gegner vorbei von oben nach unten muss
const SCHWENK=9,WINK=new WeakMap();
function ruhig(z,w){const a=z.a,B=N.kern.von(a),f=B?B.nun.facing:1;let q=WINK.get(a);if(q&&q.t===z.t)q=q.vor;const d=q?z.t-q.t:9;if(q&&d>0&&d<.12&&q.f===f){const x=Math.atan2(Math.sin(w-q.w),Math.cos(w-q.w));w=q.w+kl(x,-SCHWENK*d,SCHWENK*d)}WINK.set(a,{t:z.t,w,f,vor:q&&{t:q.t,w:q.w,f:q.f}});return w}
// FS51: Die Waffenhand schwingt nie schneller als HAND, gemessen über dem Boden. Dasselbe Bild zweimal gemalt rechnet vom vorigen aus
const HAND=290,ARMWEG=new WeakMap();
function traege(z,p,Q){const a=z.a,B=N.kern.von(a),f=B?B.nun.facing:1;let q=ARMWEG.get(a);if(q&&q.t===z.t)q=q.vor;const d=q?z.t-q.t:9;let h=welt(p,p.m,Q);if(q&&d>0&&d<.12&&q.f===f){const x=h[0]-q.h[0],y=h[1]-q.h[1],w=Math.hypot(x,y),m=HAND*d;if(w>m){h=[q.h[0]+x/w*m,q.h[1]+y/w*m];p.m=innen(p,h,Q)}}ARMWEG.set(a,{t:z.t,h,f,vor:q&&{t:q.t,h:q.h,f:q.f}})}
function fertig(z,p,stuetzt=0,kniend=false){const T=spitze(z.w),Q=mass(z),n=(p.n||0)*Q.kn;
 if(stuetzt>0&&p.m&&T>24&&T<62&&!beide(z)){/* je länger die Waffe, desto höher die Hand, sonst läge sie flach im Sand */const h=Math.min(.86*T,37),H=welt(p,p.m,Q),I=innen(p,[Math.min(H[0],p.r[0]*Q.c.fx+9),-h-2],Q);p.m=[zw(p.m[0],I[0],stuetzt),zw(p.m[1],Math.min(I[1],p.m[1]),stuetzt)]}
 if(F51&&kniend&&p.m)traege(z,p,Q);
 if(p.m&&p.w!==undefined&&T){let H=welt(p,p.m,Q),w=p.w+n;const tief=(-2-H[1])/T;
  if(stuetzt>0&&tief>0&&T<62){/* die Spitze steht im Sand, die Hand drückt darauf */const zu=tief<.985?Math.asin(tief):Math.PI/2-.12;w=zw(w,zu,stuetzt)}
  const ab=z.abstand-15;if(z.abstand<200&&Math.cos(w)>0&&H[0]+Math.cos(w)*T>ab){const c=Math.acos(kl((ab-H[0])/T,.06,1));if(Math.abs(w)<c)w=(w>(stuetzt>0&&T<62?-9:.3)?1:-1)*c}
  const s=kl(tief,-1,1);if(Math.sin(w)>s)w=Math.cos(w)>=0?Math.asin(s):Math.PI-Math.asin(s);w=ruhig(z,w);p.w=w-n}
 if(p.m&&p.o&&p.w!==undefined){if(beide(z)){p.g=p.g||14;p.o=[p.m[0]+p.g*Math.cos(p.w),p.m[1]+p.g*Math.sin(p.w)];p.vorn=true}else if(z.w.twoHand){delete p.g;p.o=[p.m[0]-9*Math.cos(p.w),p.m[1]-9*Math.sin(p.w)];p.vorn=true}else delete p.g}
 // Hände nicht in den Boden
 for(const k of['m','o'])if(p[k]){const h=welt(p,p[k],Q);if(h[1]>-2)p[k]=innen(p,[h[0],-2],Q)}
 if(schild(z)&&p.o){p.o=[Math.max(p.o[0],p.l+14),p.o[1]];p.vorn=false}return p}

// ══════ Schwerpunkt über den Füßen ══════ W je Mann: weg = zurückgelegter Weg nach vorn, r und f = Füße auf diesem Weg, v = Tempo, c = wie weit der Schwerpunkt mit Schwung über die Mitte hinausgeht
const OMEGA=3.1,STEHT=12,WANK=new WeakMap();
function stand(z){const a=z.a,B=N.kern.von(a),c=B&&B.c,t=z.t;if(!c)return null;let W=WANK.get(a);const an=B.nun.ang||0,f=c.sx<0?-1:1;
 if(W&&W.t===t)return W;const dt=W?t-W.t:0;if(!W||!(dt>0&&dt<.25))WANK.set(a,W={t,X:c.X,Y:c.Y,f,weg:0,r:12,h:-11,v:0,c:0,phase:z.wurf(51)*6,schritt:-1,n:0,rueck:0});
 else{if(W.f!==f){const r=W.r-W.weg,h=W.h-W.weg;W.weg=0;W.r=-h;W.h=-r;W.v=-W.v;W.c=-W.c;W.f=f}
  const m=Math.abs(c.sx)||1,ds=((c.X-W.X)*Math.cos(an)+(c.Y-W.Y)*Math.sin(an))/m,v=kl(ds/dt,-160,160);W.weg+=ds;W.v+=(v-W.v)*(1-Math.exp(-11*dt));W.rueck=W.v<-9?W.rueck+dt:Math.max(0,W.rueck-3*dt);W.t=t;W.X=c.X;W.Y=c.Y;
  // Läuft gerade nichts davon, stehen die Füße unter ihm bereit
  if(t-(W.an??-9)>.12){W.r=W.weg+12;W.h=W.weg-11;W.c*=Math.exp(-8*dt);W.schritt=-1;W.dran=null;W.sp=0}}
 W.dt=dt>0&&dt<.25?dt:0;return W}
// k = wie sehr, stoss = zusätzlich nach vorn (über 0) oder hinten, arme = wie sehr sie rudern dürfen. Ändert und gibt p zurück
function wanke(z,p,k,{stoss=0,arme=1,schlingern=1}={}){const W=stand(z);if(!W||!(k>0))return p;const s=koennen(z),b=1-s,t=z.t;
 if(W.anT!==t){W.anT=t;W.an=t;const mitte=(W.r+W.h)/2-W.weg,w=t*4.3+W.phase,g=schlingern*zw(7.5,2.6,s)*k*(Math.sin(w)+.5*Math.sin(w*.57+1.2)),soll=kl(-mitte*.8+W.v/OMEGA*.62+stoss+g,-25,25);W.c+=(soll-W.c)*(1-Math.exp(-13*W.dt));W.phase2=(W.phase2||0)+W.dt*(7+Math.abs(W.c)*.35)*(W.c<0?-1:1);
  // Nachschritt: erst der Fuß in Fallrichtung, dann zieht der andere nach. Die Beine kreuzen sich nie
  const c=W.c,r=W.r-W.weg,h=W.h-W.weg;if(t-W.schritt>zw(.14,.18,s)){const weit=zw(1.25,1,s);if(W.dran!=='r'&&c<h+STEHT*.35&&c<-5){W.h=W.weg+Math.min(-9,c*weit-3);W.schritt=t;W.n++;W.dran='r'}else if(W.dran!=='h'&&c>r-STEHT*.35&&c>5){W.r=W.weg+Math.max(10,c*weit+3);W.schritt=t;W.n++;W.dran='h'}
   else if(W.dran==='r'&&r>13){W.r=W.weg+Math.max(h+17,Math.min(r,c*.6+9));W.schritt=t;W.dran=null}else if(W.dran==='h'&&h<-13){W.h=W.weg+Math.min(r-17,Math.max(h,c*.6-9));W.schritt=t;W.dran=null}
   else if(r-h>25){if(c<=0)W.r=W.weg+Math.max(h+17,Math.min(r,c+9));else W.h=W.weg+Math.min(r-17,Math.max(h,c-9));W.schritt=t;W.n++;W.dran=null}else if(r>19){W.r=W.weg+12;W.schritt=t}else if(h<-19&&c>-4){W.h=W.weg-11;W.schritt=t}}
  if(W.r-W.h<13){if(c<0)W.h=W.r-15;else W.r=W.h+15}
  /* FS51: der weite Schritt drückt ihn nach unten, aber in vier, fünf Bildern statt in einem */{const r=kl(W.r-W.weg,-8,27),h=kl(W.h-W.weg,-27,8),zu=r-h>24?(r-h-24)*.35:0,v=(zu>(W.sp||0)?110:70)*W.dt;W.sp=F51?kl(zu,(W.sp||0)-v,(W.sp||0)+v):zu}}
 const c=W.c,ab=Math.abs(c),r=kl(W.r-W.weg,-8,27),h=kl(W.h-W.weg,-27,8),o=p;
 o.t=Math.min(15,p.t+k*(1.5+ab*.17+W.sp));o.l=(p.l||0)+k*kl(c*.36,-6,8);o.n=(p.n||0)+k*kl(c*.0085,-.13,.15);o.x=(p.x||0)+k*kl(c*.12,-3,3);
 const K=p.k||[0,0,0],nick=Math.sin(t*4.3+W.phase-.9)*zw(.13,.03,s);o.k=[K[0]+k*(kl(-c*.009,-.14,.18)+nick),K[1]+k*kl(-c*.1,-2,2),K[2]+k*(.6+ab*.05)];
 o.r=[zw(p.r[0],r,k),p.r[1]*(1-k),p.r[2]*(1-k)+k*(c<-9?-.22*sanft((-c-9)/9):0)];o.f=[zw(p.f[0],h,k),p.f[1]*(1-k),p.f[2]*(1-k)+k*.35*sanft((c-4)/10)];o.beine=true;
 // Arme: der Anfänger rudert im Kreis, der Könner hält sie nur etwas weiter weg
 const e=k*arme*sanft((ab-zw(2,8,s))/11)*zw(1,.32,s),u=W.phase2,zwei=z.w.twoHand;if(e>0&&p.m){o.m=[p.m[0]+e*(4+Math.cos(u)*(zwei?4:7)),p.m[1]+e*(-8+Math.sin(u)*(zwei?5:9))];if(p.w!==undefined)o.w=p.w-e*(.35+.3*Math.sin(u))}
 if(e>0&&p.o&&!zwei&&!beide(z)){if(schild(z))o.o=[p.o[0]+e*2,p.o[1]+e*(-6+Math.sin(u+2)*5)];else o.o=[zw(p.o[0],p.l-9-15-Math.cos(u+2.4)*6,e),zw(p.o[1],-55+Math.sin(u+2.4)*10,e)]}
 return o}

// ══════ Knien ══════ Haltungen unten auf dem Knie (Boden 0). kn = welches Knie liegt: f hinten, r vorn, b beide. t wird so gerechnet, dass es genau aufliegt
const P=o=>Object.assign({t:14.5,l:4,n:.05,x:-1,r:[16,0,0],f:[-19,-3.5,1.65],m:[22,-37],o:[-4,-30],k:[.06,0,1],w:.9,kn:'f'},o);
const UNTEN={
 halb:{name:'ein Knie, stützt sich auf die Waffe',stuetzt:1,p:P({l:7,n:.13,m:[24,-39],w:1.2,o:[7,-27],k:[.2,.8,2.4]})},
 wache:{name:'ein Knie, die Waffe bleibt am Gegner',p:P({l:3.5,n:.03,m:[21,-38],w:-.42,o:[11,-43],k:[-.03,.4,.6]})},
 beide:{name:'beide Knie, zusammengesunken',p:P({l:6,n:.13,x:0,r:[-7,-3.5,1.65],f:[-20,-3.5,1.65],m:[19,-23],o:[5,-23],k:[.36,1.2,3.6],w:.55,kn:'b'})},
 hand:{name:'tief gebeugt, eine Hand an der Wunde',stuetzt:1,wunde:1,p:P({l:10,n:.25,x:-6,r:[17,0,0],m:[25,-34],w:1.05,o:[6,-26],k:[.24,1.4,3.4]})},
 bein:{name:'das getroffene Bein kniet',stuetzt:1,p:P({l:6,n:.1,x:1,r:[-7,-3.5,1.65],f:[10,0,0],m:[24,-37],w:1.1,o:[7,-27],k:[.17,.8,2.2],kn:'r'})}};
// Knie genau auf den Sand: t, bei dem das Knie des Beins (Hüfte hx) dort liegt
function aufliegen(p,Q,hx,F){const fx=F[0]*Q.c.fx,fy=F[1]+F[0]*Q.c.fy;let u=6,o=22;for(let i=0;i<14;i++){const t=(u+o)/2,h=welt(Object.assign({},p,{t}),[hx,-30],Q),dx=fx-h[0],dy=fy-h[1],d=Math.hypot(dx,dy)||1,q=Math.sqrt(Math.max(0,256-d*d/4));if((h[1]+fy)/2-dx/d*q>-1.8)o=t;else u=t}return kl((u+o)/2,9,17.5)}
const setze=(p,Q)=>{p.t=p.kn==='b'?(aufliegen(p,Q,6,p.r)+aufliegen(p,Q,-6,p.f))/2:p.kn==='r'?aufliegen(p,Q,6,p.r):aufliegen(p,Q,-6,p.f);return p};
// Stangenwaffen stehen dabei aufrecht wie ein Stab, das hintere Ende im Sand
const STAB=Object.fromEntries(Object.entries(UNTEN).map(([k,U])=>[k,U.stuetzt||k==='beide'?Object.assign({},U,{stab:1,stuetzt:0,p:Object.assign({},U.p,{m:[23,-43],w:-1.32-(U.p.n||0)})}):U]));
const unten=(z,q)=>({spear:1,trident:1,halberd:1}[z.w.id]?STAB:UNTEN)[q.art];
const KNIET=new WeakMap();let nr=0;
const KOPF={head:1,neck:1},RUMPF={chest:1,belly:1};
function wahl(z){const T=z.treffer&&z.treffer.seit<.6&&!z.treffer.geblockt?z.treffer:null,l=stufe(z),ort=T&&T.stelle,u=z.wurf(nr*7+3);if(N.gleich.nur)return N.gleich.nur;
 if(ort&&/^r(t|sh|f)$/.test(ort))return'bein';if(ort&&KOPF[ort]&&(l<8||T.schaden>22)||l<=2)return'beide';if(ort&&RUMPF[ort]&&l<9&&u<.75)return'hand';if(l>=8)return'wache';return l<=4&&u<.35?'beide':'halb'}
function kniet(z){const a=z.a,t=z.t;let q=KNIET.get(a);if(!(a.kneeTimer>0)||a.fallTimer>0||a.down)return null;const da=(a.kneeDuration||2.4),R=TEMPO();
 if(!q||t<q.t-1e-6||t-q.t>.3){nr++;const vor=Math.max(0,da-a.kneeTimer)/R,s=koennen(z);q={nr,t,t0:t-vor,art:wahl(z),l:stufe(z),s,p:0,phase:z.wurf(nr*7+5)*6,T:z.treffer&&z.treffer.seit<.6?z.treffer:null};KNIET.set(a,q)}
 // Kommt der nächste Treffer beim Aufstehen, sackt er wieder zurück: nie ein Sprung
 const soll=kl(1-a.kneeTimer/(a.kneeRise||1.05),0,1),dt=kl(t-q.t,0,.1);if(F51&&soll<q.p-1e-6&&(q.zur||q.p-soll>.03)){/* FS51: mit Anlauf und Auslauf */q.zur=true;const v=Math.min(2.3,.3+7*(q.p-soll));q.v=(q.v||0)+(v-(q.v||0))*(1-Math.exp(-16*dt));q.p=Math.max(soll,q.p-q.v*dt)}else{q.zur=false;q.v=0;q.p=soll<q.p?Math.max(soll,q.p-2.6*dt):soll}
 if(F51){/* FS51: so weit ist der Gegner weg, ohne Sprung */const ab=Math.min(z.abstand,90);q.L=q.L===undefined?ab:kl(ab,q.L-70*dt,q.L+30*dt)}q.t=t;q.ms=(t-q.t0)*1000;return q}
// Der Weg nach unten [ms, Anteil an der Haltung unten], dazu ein Ruck. Der Anfänger plumpst, der Könner lässt sich ab
function hinab(q,U,G){if(q.K)return q.K;const v=zw(.86,1.14,q.s),b=1-q.s,k=q.art,E=U.p,lauf=(ms,o)=>[ms*v,Object.assign(misch(G,E,.5),o)];const r=E.r,f=E.f,vr=E.kn!=='f',vf=E.kn!=='r';
 q.fall=[55*v,285*v];return q.K=[[0,G],
  lauf(75,{t:5,l:G.l-1-2*b,n:-.02-.03*b,x:-2,k:[.12,.5,2],m:[G.m[0]-2,G.m[1]+3],o:[G.o[0]-4,G.o[1]-2-4*b],w:G.w+.1,r:vr?[8,-1.5,.35]:[13,0,0],f:vf?[-12,-1,.45]:[-9,0,.05]}),
  lauf(185,{t:9,l:zw(G.l,E.l,.35)-2*b,n:-.01-.04*b,x:zw(0,E.x,.5),k:[.02,-1,1],m:[zw(G.m[0],E.m[0],.6),zw(G.m[1],E.m[1],.5)-4*b],o:[zw(G.o[0],E.o[0],.6)-5*b,zw(G.o[1],E.o[1],.5)-8*b],w:zw(G.w,E.w,.45),r:vr?[-1,-3.6,1.1]:[15,0,0],f:vf?[-17,-3.4,1.2]:[4,-1.6,0]}),
  lauf(285,{l:E.l-2,n:E.n*.4,x:E.x,k:[E.k[0]*.3-.05,-.6,1.4],m:E.m,o:[E.o[0]-2*b,E.o[1]-5*b],w:zw(G.w,E.w,.85),r,f,t:E.t}),
  lauf(390,{l:E.l+2.5+2*b,n:E.n+.04+.03*b,x:E.x+.5,k:[E.k[0]+.07+.07*b,E.k[1]+.8,E.k[2]+1.6],m:[E.m[0]-1,E.m[1]+3],o:[E.o[0]+1,E.o[1]+3],w:E.w+.08,r,f,t:E.t}),
  [620*v,Object.assign({},E)]]}
// Der Weg nach oben über den Anteil u: Gewicht über den vorderen Fuß, dann hebt sich die Hüfte, der andere Fuß kommt nach
function hinauf(q,U,G){if(q.H)return q.H;const E=U.p,b=1-q.s,k=q.art,L=[[0,Object.assign({},E)]],v=o=>Object.assign({},E,{kn:undefined},o);delete L[0][1].kn;
 const S={m:k==='wache'?[22,-39]:[25,-37],w:k==='wache'?-.3:U.stab?-1.5:1.15,o:[7,-30]};if(U.stab)S.m=[24,-44];
 if(E.kn==='b')L.push([170,v({l:8,n:.2,x:-2,k:[.2,1,2.4],m:U.stab?S.m:[22,-32],w:U.stab?S.w:.95,r:[3,-6.5,.3],f:[-19,-3.5,1.65],o:[6,-27]})],[300,v({l:8,n:.18,x:-1.5,k:[.12,.6,1.6],...S,r:[16,0,0],f:[-19,-3.5,1.65]})]);
 else if(E.kn==='r')L.push([260,v({l:9,n:.22,x:3,k:[.08,.6,1.6],...S,r:[-7,-3.5,1.65],f:[9,0,0]})]);else L.push([240,v({l:8.5,n:.2,x:3,k:[.05,.6,1.4],...S,f:[-18,-3.6,1.6]})]);
 if(E.kn==='r')L.push([500,v({t:10,l:10,n:.24,x:5,k:[.02,.4,1.2],...S,r:[-4,-4,1.1],f:[5,0,0]})],[690,v({t:7,l:6,n:.12,x:2,k:[0,0,.6],...S,m:[21,-41],w:U.stab?-.9:.4,r:[8,-4.5,.1],f:[-4,0,.05]})]);
 else L.push([500,v({t:10,l:10,n:.27,x:5.5,k:[.02,.4,1.2],...S,r:[14,0,0],f:[-15,-3,1.25]})],[690,v({t:5.5,l:6,n:.13,x:3.5,k:[0,0,.6],...S,m:[21,-41],w:U.stab?-.9:.4,r:[13,0,0],f:[-13,-2,.6]})]);
 L.push([850,Object.assign({},G,{t:G.t+1,l:G.l-3*b,n:-.05*b,x:-1.5*b,k:[.03*b,-.4,.4],o:[zw(G.o[0],-14,b*.6),G.o[1]-3*b],r:[12,0,0],f:[-11,0,.05]})],[1000,G]);return q.H=L}
// Anfänger: der erste Versuch misslingt, er sackt noch einmal zurück. Veteran: wartet ab und kommt dann in einem Zug
function versuch(p,s){if(s<.35){if(p<.3)return .43*sanft(p/.3);if(p<.44)return zw(.43,.12,sanft((p-.3)/.14));return zw(.12,1,Math.pow((p-.44)/.56,.95))}if(s>.75)return p<.16?0:zw(0,1,Math.pow((p-.16)/.84,1.05));return p}
// FS51: Platz für den Kopf. Er kniet etwas weiter hinten (Füße und Hüfte), was dann noch fehlt, richtet er sich auf. Erst danach wird das Knie auf den Sand gesetzt
const KOPFFREI=26,ZURUECK=[72,.46,14];
function weiche(p,q,Q,f){if(!F51||!(f>0)||q.L===undefined||!(Q.co>0))return p;const g=f*Q.co,s=kl((ZURUECK[0]-q.L)*ZURUECK[1],0,ZURUECK[2])*g;if(s>0){p.x-=s;p.r=[p.r[0]-s,p.r[1],p.r[2]];p.f=[p.f[0]-s,p.f[1],p.f[2]]}
 let v=(welt(p,[p.l+1+p.k[1]+10*Math.sin(p.k[0]),-66+p.k[2]],Q)[0]-(q.L-KOPFFREI))*g;if(v>0){const n=Math.min(v*.6/52,Math.max(0,p.n+.03));p.n-=n;v-=n*52;const l=Math.min(v,Math.max(0,p.l+2));p.l-=l;v-=l;for(const k of['m','o'])if(p[k])p[k]=[p[k][0]-l,p[k][1]];p.k=[p.k[0],p.k[1]-Math.min(3,v),p.k[2]]}return p}
// FS51: Bogen und Armbrust auf dem Knie. m, w Bogenhand, o die andere (relativ: auf der Sehne bzw. am Schaft). Der Bogen steht mit dem unteren Ende im Sand, er hält sich daran fest
const BOGEN={halb:{m:[23,-31],w:.16,o:[13,-25]},wache:{m:[22,-41],w:.1,an:1},beide:{m:[19,-26],w:.42,o:[7,-23]},hand:{m:[24,-31],w:.2,o:[6,-27]},bein:{m:[23,-31],w:.16,o:[10,-24]}},
 ARMBRUST={halb:{m:[18,-31],w:.62,an:1},wache:{m:[17,-42],w:.04,an:1},beide:{m:[16,-26],w:.72,an:1},hand:{m:[21,-30],w:.7,o:[6,-27]},bein:{m:[18,-30],w:.62,an:1}},FERN={bow:BOGEN,crossbow:ARMBRUST},HOCHB={bow:{m:[21,-39],w:.3,an:1},crossbow:{m:[17,-39],w:.35,an:1}};
const schuetze=z=>F51&&!!FERN[z.w.id]&&z.w.hand!=='l'&&z.arm.r&&z.arm.l;
function bogenarm(z,q,p,u,Q){const id=z.w.id,U=FERN[id][q.art],O=HOCHB[id],k=u>0?1-sanft((u-.3)/.35):sanft((q.ms-60)/230),L=q.leben||0,at=Math.sin(z.t*zw(6.4,4.2,q.s)+q.phase),an=(m,w)=>id==='bow'?[m[0]-4*Math.cos(w),m[1]-4*Math.sin(w)]:[m[0]+8*Math.cos(w),m[1]+8*Math.sin(w)];
 const w=zw(O.w,U.w,k),dx=(p.l-(q.art==='beide'?6:5))*.8,m=[zw(O.m[0],U.m[0],k)+dx,zw(O.m[1],U.m[1],k)-L*at*.5];p.w=w;p.m=m;const a=an(m,w),r=U.an?0:sanft(u>0?1-(u-.12)/.3:(q.ms-240)/260);p.o=r>0?[zw(a[0],U.o[0]+p.l-6,r),zw(a[1],U.o[1]-L*at*.6,r)]:a;p.vorn=true;delete p.fern;delete p.el;delete p.e;delete p.g;
 /* unteres Ende des Bogens (23 unter der Hand, 4 dahinter) nie im Sand, die Hand nie im Boden */const n=(p.n||0)*Q.kn,h=welt(p,p.m,Q),t=id==='bow'?23*Math.cos(w+n)-4*Math.sin(w+n)+1:Math.max(3,22*Math.sin(w+n)+2);if(h[1]>-t){const i=innen(p,[h[0],-t],Q),d=[i[0]-p.m[0],i[1]-p.m[1]];p.m=i;if(!(r>=1))p.o=[p.o[0]+d[0]*(1-r),p.o[1]+d[1]*(1-r)]}
 const H=welt(p,p.o,Q);if(H[1]>-3)p.o=innen(p,[H[0],-3],Q);return p}
zug('gleich-knien',{rang:33,weich:.09,lauf:true,beine:true,knie:true,ellbogen:true,griff:z=>!!z.w.twoHand&&!schuetze(z),ziel:false,platz:false,ausdruck:false,trotz:['kneeTimer','stagger'],
 gilt:z=>{if(z.a.surrendered)return false;const q=kniet(z);return q?{key:'k'+q.nr+(F51?z.w.id+(schuetze(z)?'b':''):'')/* FS51: wechselt er kniend die Waffe, blenden die Arme über */,links:links(z)}:false},
 haltung:z=>{const q=KNIET.get(z.a),U=unten(z,q),Q=mass(z),t=z.t,b=1-q.s,B=wache(z),G=q.G||(q.G=Object.assign({},NORM,B,{m:(B.m||NORM.m).slice(),o:(B.o||NORM.o).slice(),w:B.w??NORM.w,r:[12,0,0],f:[-11,0,.05]}));let p,st=0;
  const u=versuch(q.p,q.s);
  if(!(u>0)){const K=hinab(q,U,G),ms=q.ms;p=weiche(Object.assign({},kurve(K,ms)),q,Q,sanft(ms/200));const[a,e]=q.fall,ziel=setze(Object.assign({},p,{kn:U.p.kn}),Q).t;
   // Freier Fall aufs Knie: erst langsam, dann hart
   if(ms<e)p.t=ms<a?zw(G.t,G.t+2,sanft(ms/a)):zw(G.t+2,ziel,Math.pow((ms-a)/(e-a),2.1));else p.t=ziel;
   st=(U.stuetzt||0)*sanft((ms-e)/110);q.leben=sanft((ms-500)/400)}
  else{p=weiche(Object.assign({},kurve(hinauf(q,U,G),u*1000)),q,Q,1-sanft((u-.72)/.24));const auf=1-sanft((u-(U.p.kn==='b'?.3:.22))/.16);if(auf>0){const ziel=setze(Object.assign({},p,{kn:u<.15?U.p.kn:U.p.kn==='b'?'f':U.p.kn}),Q).t;p.t=zw(p.t,ziel,auf)}st=(q.art==='wache'||U.stab?0:1)*sanft(u/.12+(U.stuetzt||0))*(1-sanft((u-.5)/.16));q.leben=1-sanft(u/.2)}
  // Schweres Atmen, benommenes Schwanken, Blick zum Gegner
  const L=q.leben||0,at=Math.sin(t*zw(6.4,4.2,q.s)+q.phase),sw=Math.sin(t*1.7+q.phase)*zw(1,.25,q.s)*(q.art==='beide'?1.7:1),schaut=sanft((Math.sin(t*1.15+q.phase*2)-.1)/.5)*(q.art==='beide'?.7:1);
  p.l+=L*(at*.75+sw*.9);p.n+=L*(at*.006+sw*.012);p.k=[p.k[0]-L*schaut*(p.k[0]+.05)+L*at*.02,p.k[1],p.k[2]-L*(at*.55+schaut*1.2)];if(p.m&&!st)p.m=[p.m[0]+L*sw*.6,p.m[1]-L*at*.6];if(p.o)p.o=[p.o[0]+L*sw*.5,p.o[1]-L*at*.7];
  const sf=schuetze(z);if(sf)bogenarm(z,q,p,u,Q);
  if(z.w.id==='fist'&&p.m){/* ohne Waffe stützt sich die Hand auf das vordere Knie */const kn=U.p.kn==='f'?1:sanft((u-.28)/.12),h=kn*(u>0?1-sanft((u-.52)/.2):sanft((q.ms-q.fall[1])/160));if(h>0){const H=innen(p,[p.r[0]*Q.c.fx+4,-p.t*.05-17],Q);p.m=[zw(p.m[0],H[0],h),zw(p.m[1],H[1],h)]}}
  // Hand auf die Wunde: der hintere Arm schwingt vorn herum (nur dort wechselt er die Ebene) und liegt dann auf ihr
  if(U.wunde&&p.o&&!sf&&!z.w.twoHand&&!schild(z)&&!links(z)&&!beide(z)&&z.arm.l&&z.w.id!=='fist'){const zu=u>0?1-sanft((u-.16)/.12):sanft((q.ms-430)/120),halt=u>0?1-sanft((u-.04)/.12):sanft((q.ms-540)/150),W=[p.l*.6-4,q.T&&q.T.stelle==='chest'?-41:-34],aus=[p.l+20,-58],H=[zw(aus[0],W[0],halt),zw(aus[1],W[1],halt)];if(zu>0){p.o=[zw(p.o[0],H[0],zu),zw(p.o[1],H[1],zu)];p.s=zw(p.s||0,zw(13,-1,halt),zu);p.vorn=zu>.2;if(p.vorn)p.o[0]=Math.max(p.o[0],p.l-5+(p.s||0));p.e={l:zw(1,.05,zu)}}}
  // Anfang und Ende gehören der lebendigen Wache
  const g=u>0?sanft((u-.8)/.2):1-sanft(q.ms/90);if(g>0){const v=p.vorn,e=p.e,A=sf&&{m:p.m,o:p.o,w:p.w,vorn:true};p=misch(p,Object.assign({s:0},B),g);if(v&&g<.5){p.vorn=v;p.e=e}if(A){p=Object.assign({},p,A);delete p.fern;delete p.el;delete p.e;delete p.g}}
  if(!B.m&&!sf){delete p.m;delete p.w}if(!B.o&&!sf)delete p.o;if(schild(z)&&N.schild){p=N.schild.trage(z,p,0);if(p.o&&q.art!=='wache')p.o=[p.o[0],p.o[1]+4*(1-g)]}
  delete p.kn;return sf?p:fertig(z,p,st,true)}});

// ══════ Taumeln ohne eigene Antwort ══════ nach einem Block, benommen, oder wenn die Antwort auf den Treffer schon vorbei ist
const EIN=new WeakMap();
const weich=(a,t,soll,v=5)=>{let q=EIN.get(a);if(!q||t<q.t||t-q.t>.25)EIN.set(a,q={t,k:0});const d=t-q.t;q.k=kl(soll,q.k-v*d,q.k+v*d);q.t=t;return q.k};
zug('gleich-taumeln',{rang:29,weich:.1,lauf:true,beine:true,ellbogen:true,griff:z=>!!z.w.twoHand,ziel:false,platz:true,ausdruck:false,trotz:['stagger'],
 gilt:z=>z.a.stagger>0&&!z.a.surrendered&&!(z.a.kneeTimer>0)&&!z.block?{key:'t',links:links(z)}:false,
 haltung:z=>{const p=wache(z),k=weich(z.a,z.t,sanft(z.a.stagger/TEMPO()/.28),6);return fertig(z,wanke(z,p,Math.max(.25,k)))}});

// ══════ Stolpern beim Rückwärtsgehen ══════ die Ferse bleibt hängen, er kippt nach hinten, rudert, ein schneller weiter Schritt fängt ihn
const STOLPER=new WeakMap(),TAKT=1.5,LANG=.86;
const schlaegt=x=>!!x&&(x.wind>0||x.swing>0||!!x.pendingStrike||x.kickTimer>0||x.shieldBashTimer>0);
function stolpert(z){const a=z.a,W=stand(z),t=z.t;if(!W)return null;let q=STOLPER.get(a);if(q&&(t<q.t-1e-6||t-q.t>.5))q=null;if(!q)STOLPER.set(a,q={t,ab:-9,letzt:Math.floor(t/TAKT+z.wurf(61)),sprung:a.backsteps||0,nr:0});
 const g=a.target!=null&&M.s.battle.actors.find(x=>x.id===(a.target.id||a.target)),frei=!schlaegt(a)&&!schlaegt(g)&&!a.block&&!(a.guardTime>0)&&!(a.jumpTimer>0)&&!(a.dodgeTimer>0)&&!(z.schlag&&z.schlag.nach<.3)&&!(z.treffer&&z.treffer.seit<.5)&&!a.surrendered&&z.w.id!=='fist',s=koennen(z),i=Math.floor(t/TAKT+z.wurf(61)),muede=kl((a.g.fatigue||0)/100,0,1)*.15+kl(a.daze||0,0,1)*.2;
 const wurf=N.gleich.immer?0:z.wurf(i*17+11);if(frei&&t-q.ab>2.4&&(i!==q.letzt&&W.rueck>.3&&wurf<zw(.5,.02,s)+muede+(N.angst?N.angst.wackelt(z):0)/* FS38 */||(a.backsteps||0)!==q.sprung&&wurf<zw(.5,0,s))){q.ab=t;q.nr++}if(i!==q.letzt&&W.rueck>.3&&frei)q.letzt=i;/* einmal gewürfelt je Takt, in dem er wirklich zurückgeht */if(!(a.jumpTimer>0))q.sprung=a.backsteps||0;q.t=t;
 if(!frei&&t-q.ab<LANG)q.ab=-9;return t-q.ab<LANG?q:null}
zug('gleich-stolpern',{rang:2,weich:.1,lauf:true,beine:true,ellbogen:true,griff:z=>!!z.w.twoHand,ziel:false,ausdruck:false,
 gilt:z=>{const q=stolpert(z);return q?{key:'s'+q.nr,links:links(z)}:false},
 haltung:z=>{const q=STOLPER.get(z.a),u=(z.t-q.ab)/LANG,b=1-koennen(z),st=-zw(13,19,b)*sanft(u/.2)*(1-sanft((u-.3)/.34))+6*b*sanft((u-.5)/.2)*(1-sanft((u-.72)/.26)),k=sanft(u/.12)*(1-sanft((u-.78)/.22));return fertig(z,wanke(z,wache(z),k,{stoss:st,schlingern:0,arme:1.25}))}});

// ══════ Zurücklehnen vor einem Hieb ══════ schon im Anflug weicht der Oberkörper; wird es ein Ausweichen, geht parade.js von hier weiter (lehne), wird er getroffen, treffer.js
const NAHT=.17,LEHN=new WeakMap();
function anflug(z){const a=z.a;let q=LEHN.get(a);if(q&&(z.t<q.t-1e-6||z.t-q.t>.4))q=null;const g=a.target!=null&&M.s.battle.actors.find(x=>x.id===(a.target.id||a.target)),B=g&&N.kern.von(g),s=B&&B.nun.schlag,frei=z.w.id!=='fist'&&!schild(z)&&!z.block&&!schlaegt(a)&&!a.surrendered&&!(z.schlag&&z.schlag.nach<.2);
 let soll=0;if(frei&&g&&!(g.fallTimer>0)&&!g.down&&s&&(g.target&&g.target.id||g.target)===a.id&&/^(slash|overhead|spin)$/.test(s.art)&&M.weapon(g).id!=='fist'&&!M.weapon(g).ammo&&z.abstand<98){if(!s.traf&&s.bis<NAHT)soll=1-s.bis/NAHT;else if(s.traf&&s.nach<.3&&s.wen!=null&&!(z.treffer&&z.treffer.seit<s.nach+.05))soll=2.1*(1-sanft((s.nach-.12)/.18))/* vorbei: jetzt erst richtig */}
 if(!q){if(!soll)return null;LEHN.set(a,q={t:z.t,k:0,nr:++nr})}const d=z.t-q.t;q.k=kl(soll,q.k-7*d,q.k+14*d);q.t=z.t;if(!frei||q.k<=0&&!soll){LEHN.delete(a);return null}return q}
zug('gleich-lehnen',{rang:3,weich:.08,lauf:true,ellbogen:true,griff:z=>!!z.w.twoHand,ziel:false,
 gilt:z=>{const q=anflug(z);return q?{key:'l'+q.nr,links:links(z)}:false},
 haltung:z=>{const q=LEHN.get(z.a),p=wache(z),k=q.k*(1-.6*sanft((z.abstand-72)/22))*zw(1.2,.8,koennen(z));p.l-=4*k;p.n-=.045*k;p.x-=1.5*Math.min(k,1);p.t+=1.6*k;p.r=[p.r[0],p.r[1],p.r[2]-.12*Math.max(0,k-1)];p.k=[p.k[0]+.06*k,p.k[1]-1.4*k,p.k[2]+.2*k];if(p.m){p.m=[p.m[0]-2.5*k,p.m[1]-1.5*k];if(p.w!==undefined)p.w-=.1*k}if(p.o&&!z.w.twoHand)p.o=[p.o[0]-3*k,p.o[1]-2*k];return fertig(z,p)}});
// Gerufen aus parade.js beim Zurücklehnen: Die Hüfte schiebt sich nach vorn unter den Oberkörper und hält ihn im Gleichgewicht. Dem Anfänger reicht das nicht, er braucht einen Schritt nach hinten und die Arme
function lehne(z,p,ms){const b=1-koennen(z),u=sanft(ms/95)*(1-sanft((ms-190)/170)),v=sanft((ms-120)/80)*(1-sanft((ms-380)/160))*kl(b*1.35-.25,0,1);p.x+=3.5*u;p.t=Math.min(15,p.t+3*u);p.n-=.02*u;if(v>0){p.n*=1-.4*v;p.l*=1-.4*v;wanke(z,p,v,{stoss:-10*(1-sanft((ms-230)/140)),schlingern:0});p.x+=2*v}return fertig(z,p)}

N.gleich={UNTEN,setze:(p,z)=>setze(p,mass(z))/* FS38 */,wanke,lehne,versuch,stand,kniet:a=>KNIET.get(a)||null,schwer:a=>WANK.get(a)||null,stolpert:a=>STOLPER.get(a)||null,vergiss:a=>{for(const Q of[KNIET,WANK,STOLPER,LEHN,EIN,WINK,ARMWEG])Q.delete(a)},nur:null,immer:false};
})();
