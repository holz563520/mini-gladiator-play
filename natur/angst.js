// WAS DIE DATEI TUT: FS38 (NATUERLICH_FAHRPLAN.md): Angst, Aufgeben, Flucht. Nur Bild, nur im Kampffenster von AT3, seit FS40 eingeschaltet, aus mit ?fs38=0.
// 1. Aufgeben (b.finale, a.surrendered, er steht noch): haende (Waffe fallen lassen, Hände hoch) · knie (dazu auf beide Knie) · flehen (auf den Knien, gefaltete Hände, um Gnade) · ablegen (ein Knie, legt die Waffe hin, ab Stufe 8)
// 2. Im Kampf, nur in Pausen, die er ohnehin hat (N.drohen.pause) und nur, wer wirklich Angst hat: abwehr (freie Hand abwehrend vor sich) · duck (macht sich hinter Schild oder Waffe klein) · flucht (im Zurückgehen: abwehren und stolpern, im Lauf der Arm schützend über dem Kopf)
// 3. Am Boden, nur wer wirklich liegt und noch lebt: totstellen (liegt still, solange ein Gegner nah ist, sonst blinzelt er) · um Gnade flehen (beim Urteil streckt er den Arm hoch). Gerufen aus liegen.js
// Waffe und Schild: Bis zum Loslassen (ab) hält er sie, danach malt frei() sie als eigene Stücke, erst fallend, dann auf dem Boden unter allen Füßen. leer(a) sagt arena.js, dass die Hände leer sind. Der Kämpfer selbst behält seine Waffe.
// Wer noch jubelt, vollstreckt oder im Boxring steht, gehört nicht hierher. Stufe 8 und höher gibt in der Hälfte der Fälle ohne Kniefall auf, das zeigt gruppe.js (hängender Kopf, Handschlag).
// Liest nur: eigener Darstellungszufall aus Kennungen, kein Kampfzufall, nichts am Kämpfer. Alle Zahlen sind Vorschläge (Regel 11).
// M.natur.angst: wunsch = Art für Prüfstand und Tests · von(a), hat(a), leer(a), miene(a) · geste(a) laufende Geste im Kampf · boden(a) = {still, blick, fleh} · immer = in jeder Pause (?angst=alle)
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||!N.eb||N.angst)return;
const K=N.kern,PI=Math.PI,G=412,kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},auf=(v,a,d)=>sanft((v-a)/d),zwischen=(v,a,b,d=.15)=>auf(v,a,d)*(1-auf(v,b-d,d)),welle=(v,f)=>Math.sin(2*PI*f*v),m2=(p,q,u)=>p.map((x,i)=>zw(x,q[i],u));
const wuerfel=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};
const uhr=()=>M.battleTempo||.7,stufe=a=>N.koennen?N.koennen.von(a,null).eigen:6,mutVon=a=>N.mut?N.mut.von(a):50,angstVon=m=>N.haltung?N.haltung.angst(m):N.mut?N.mut.angst(m):0;
const mensch=a=>!a.fs43/* Ringrichter, Betreuer */&&a.g&&a.g.body&&a.g.appearance&&!a.lion&&!a.rex&&!a.hahn&&!a.dog&&!a.D&&!a.riemen,liegt=a=>!!(a.down||a.g&&a.g.dead);
const steht=a=>mensch(a)&&!liegt(a)&&!a.bkFest/* gefesselt, bosskampf.js */&&!(a.fallTimer>0||a.kneeTimer>0||a.netTimer>0)&&!['fallen','crawl','rising','mercy','execute','celebrate'].includes(a.state);
let aus=null;const stopp=e=>{if(!aus)console.error('FS38 abgeschaltet:',e);aus=e;Z=null};

// ══════ 1. Aufgeben ══════ Stationen [Sekunde, Haltung] wie in kern.js. AB = er lässt los, KN = die Knie geben nach
let Z=null;/* {b, uhr, S: Map Kämpfer → Auftritt} */
const TIEF=15.1,FALL=Math.sqrt(2*12/G)*1.12,KNIEND=[[-7,-3.5,1.65],[-20,-3.5,1.65]];
const ARTEN={haende:{titel:'Waffe fallen lassen, Hände heben',ab:.42,dauer:3},knie:{titel:'Auf die Knie, Hände hoch',ab:.42,kn:.98,dauer:3.4},flehen:{titel:'Auf den Knien um Gnade flehen',ab:.42,kn:.94,dauer:5},ablegen:{titel:'Waffe ablegen, ein Knie im Sand',ab:.98,dauer:3.6}};
function zeug(a){const w=M.weapon(a),waffe=w.id!=='fist',schild=!w.twoHand&&!!M.usableShield?.(a),T=K.spitze(w);return{w,waffe,schild,zwei:waffe&&!!w.twoHand&&!w.ammo,links:waffe&&w.hand==='l',T,lang:T>54||['spear','trident','halberd','javelin'].includes(w.id),bogen:w.id==='bow'||w.id==='crossbow'}}
function stationen(art,J){const w0=J.bogen?-.2:J.lang?-1.4:-.35,w1=J.bogen?-.1:J.lang?-1.34:-.02,griff=(m,w)=>[m[0]-9*Math.cos(w),m[1]-9*Math.sin(w)],hin=(m,w,frei,schild)=>J.zwei?griff(m,w):J.schild?schild:frei;
 const p=o=>Object.assign({t:3,l:1,n:0,x:0,k:[0,.5,1.5],s:0,r:[9,0,0],f:[-10,0,.04],w:w1},o);
 if(art==='ablegen'){const wu=J.lang||J.bogen?w1:.12;return[[0,p({m:[17,-42],o:hin([17,-42],w0,[-12,-36],[8,-42]),w:w0})],
  [.4,p({t:7,l:6,n:.06,k:[.16,1,2],r:[13,0,0],f:[-15,-1,.5],m:[22,-36],o:hin([22,-36],w0,[-11,-34],[10,-37]),w:zw(w0,wu,.6)})],
  [.74,p({t:14.6,l:9,n:.13,k:[.24,1.5,3],r:[16,0,0],f:[-19,-3.5,1.65],m:[25,-27],o:hin([25,-27],wu,[-7,-30],[12,-28]),w:wu})],
  [.98,p({t:14.8,l:10,n:.17,k:[.27,1.5,3],r:[16,0,0],f:[-19,-3.5,1.65],m:[27,-24],o:hin([27,-24],wu,[-6,-29],[12,-25]),w:wu})],
  [1.3,p({t:14.6,l:8,n:.11,k:[.2,1.2,2.5],r:[16,0,0],f:[-19,-3.5,1.65],m:[25,-33],o:[J.zwei?8:-3,-31],w:wu})],
  [1.75,p({t:14.6,l:5.5,n:.07,k:[.38,1.8,3.2],r:[16,0,0],f:[-19,-3.5,1.65],m:[19,-31],o:[-7,-30],w:wu})]]}
 const L=[[0,p({m:[17,-42],o:hin([17,-42],w0,[-12,-36],[8,-42]),w:w0})],
  [.24,p({t:4.5,l:-1,n:-.02,x:-2,k:[.03,0,2.6],m:[21,-43],o:hin([21,-43],w1,[-15,-41],[7,-43])})],
  [.42,p({t:4,l:-2,n:-.03,x:-3,k:[0,0,2.4],m:[23,-46],o:hin([23,-46],w1,[-18,-49],[3,-45])})],
  [.62,p({t:2.6,l:-3,n:-.035,x:-3,k:[-.04,0,2],s:J.zwei?-3:0,m:[24,-61],o:J.zwei?[1,-71]:J.schild?[-15,-60]:[-20,-62]})],
  [.84,p({t:1.8,l:-4,n:-.04,x:-3,k:[-.06,0,1.4],m:[16,-75],o:[-20,-74]})]];
 if(art==='haende')return L.concat([[1.05,p({t:3,l:-3,n:-.03,x:-3,k:[-.02,0,2.4],r:[7,0,0],f:[-13,0,.05],m:[17,-72],o:[-20,-71]})]]);
 const kn=ARTEN[art].kn,u={t:TIEF,n:.02,x:0,r:KNIEND[0],f:KNIEND[1]};L.push([kn,p({t:3,l:-3,n:-.02,x:-2,k:[0,0,2],m:[17,-73],o:[-20,-72]})],[kn+FALL,p({...u,l:0,k:[-.05,-1,1],m:[19,-69],o:[-17,-69]})],[kn+FALL+.12,p({...u,l:4,n:.05,k:[.16,.8,3],m:[26,-63],o:[-15,-63]})]);
 if(art==='knie')return L.concat([[kn+FALL+.42,p({...u,l:1,k:[-.05,0,1.5],m:[19,-70],o:[-17,-70]})]]);
 return L.concat([[kn+FALL+.34,p({...u,l:2,n:.03,k:[.02,1,2],s:3,m:[20,-67],o:[-6,-75]})],[kn+FALL+.52,p({...u,l:4,n:.05,k:[.02,1,1.6],s:8,m:[23,-59],o:[17,-64]})],[kn+FALL+.72,p({...u,l:4,n:.05,k:[.02,1,1.4],s:9,m:[22,-50],o:[18,-48]})]])}
const seit=S=>Z.uhr-S.an;
function haltung(z){const S=Z.S.get(z.a),v=Math.max(0,seit(S)),q=ARTEN[S.art],P0=K.kurve(S.K,v*1000),P={};for(const k in P0)P[k]=Array.isArray(P0[k])?P0[k].slice():P0[k];
 const s=S.wurf*6,A=S.zittern,zi=A*(.6+.4*Math.sin(v*1.9+s)),z1=Math.sin(v*61+s)*zi,z2=Math.sin(v*53+s*2)*zi,at=Math.sin(v*zw(3.2,5.4,A)+s),oben=S.art==='haende'||S.art==='knie';
 // Freier Fall auf die Knie, harter Aufprall, der Körper gibt nach
 if(q.kn){const t0=3,d=v-q.kn;if(d>0){P.t=d<FALL?t0+(TIEF-t0)*(d/FALL)**2:TIEF+1.7*Math.exp(-9*(d-FALL))*Math.sin(Math.min(PI,(d-FALL)*16));const u=kl(d/FALL,0,1);if(u<1){P.r[1]=zw(0,-3.5,u)-1.6*Math.sin(PI*u);P.f[1]=zw(0,-3.5,u)-1.6*Math.sin(PI*u)}}}
 P.l+=.7*at*auf(v,.9,.4);P.k[2]-=.5*at;P.k[1]+=.35*z1;P.k[0]+=.012*z2;P.t+=.2*z2;
 if(v>q.ab){P.m[0]+=.8*z1;P.m[1]+=.8*z2;P.o[0]-=.7*z2;P.o[1]+=.8*z1}
 if(oben){/* er schüttelt den Kopf, schaut kurz weg; die Arme werden müde und zucken wieder hoch */const h=zwischen((v+S.wurf)%3.2,1.3,2.5,.3)*auf(v,1.4,.4),mued=.5-.5*Math.cos(2*PI*Math.max(0,v-1.3)/2.7);P.k[1]+=2.2*h*welle(v,1.4);P.k[0]+=.05*h;P.m[1]+=4.5*mued;P.m[0]+=1.6*mued;P.o[1]+=4.5*mued;P.o[0]-=mued}
 if(S.art==='flehen'){/* gefaltete Hände: stoßen flehend vor, dann verneigt er sich tief und sieht wieder auf */const e=q.kn+FALL+.72,u=v-e;if(u>0){const T=2.5,c=(u+.2)%T,tief=sanft((c-1.15)/.4)*(1-sanft((c-1.95)/.4))*auf(u,.2,.3),bitt=(1-tief)*Math.max(0,welle(u,1.7))*auf(u,0,.25);P.l+=7*tief+1.5*bitt;P.n+=.09*tief;P.k[0]+=.3*tief-.14*(1-tief)*auf(u,0,.3);P.k[2]+=2*tief;P.k[1]+=tief;for(const h of[P.m,P.o]){h[0]+=5*tief+3*bitt;h[1]+=4*tief-3.5*bitt}}
  const w=q.kn+FALL+.42;P.vorn=v>w;const f=auf(v,w+.1,.3);P.e={r:1,l:1};if(f>0){/* beide Hände liegen genau aneinander */const g=[(P.m[0]+P.o[0])/2,(P.m[1]+P.o[1])/2],k=sanft((v-e+.12)/.12);P.m=m2(P.m,[g[0]+2.2,g[1]],k);P.o=m2(P.o,[g[0]-1.8,g[1]+.6],k)}}
 if(S.J.zwei&&v<q.ab+.16)P.vorn=true;
 if(S.art==='ablegen'){P.vorn=S.J.zwei&&v<1.2;P.k[0]+=.05*zwischen((v+S.wurf*2)%3.4,1.8,3,.4)*Math.sin(v*3)}
 if((S.art==='ablegen'?v>.7:q.kn&&v>q.kn+FALL)&&N.gleich?.setze){/* Knie genau auf dem Sand */const ziel=N.gleich.setze(Object.assign({},P,{kn:S.art==='ablegen'?'f':'b'}),z).t,k=S.art==='ablegen'?auf(v,.7,.12):auf(v,q.kn+FALL,.1);P.t=zw(P.t,ziel+(q.kn?1.5*Math.exp(-9*(v-q.kn-FALL))*Math.sin(Math.min(PI,(v-q.kn-FALL)*16)):0),k)}
 if(S.J.links){/* die Waffe ist in der hinteren Hand */const t=1-auf(v,q.ab,.14);if(t>0&&!S.J.schild){const m=P.m,o=P.o;P.o=m2(o,[m[0]-13,m[1]],t);P.m=m2(m,[14,-40],t)}}
 if(!S.J.waffe||v>=q.ab+.3)delete P.w;if(v>=q.ab)P.e=P.e||{r:1,l:1};return P}
function wahl(a,m){const l=stufe(a),x=wuerfel(a.id+'|gnade|'+Z.b.id),A=angstVon(m);if(N.angst.wunsch)return N.angst.wunsch;if(l>=8)return x<.5?null:'ablegen';const f=.25+.35*A+(l<=3?.2:0);return x<f?'flehen':x<f+.4?'knie':'haende'}
// Wer in b.finale aufgegeben hat und noch steht. gruppe.js fragt danach, bevor es jemanden nimmt
const kommt=a=>!aus&&!!M.s.battle?.finale&&a.surrendered&&a.team!==M.s.battle.finale.winner&&steht(a)&&!N.gruppe?.wunsch&&!M.battleHidden?.(a);
function beginne(a){if(Z.S.has(a))return;const art=N.regie&&!N.angst.wunsch&&[...Z.S.values()].some(q=>q)?null/* FS40: einer fleht, die anderen lassen den Kopf hängen */:wahl(a,mutVon(a));const x=wuerfel(a.id+'|wann|'+Z.b.id),J=zeug(a);Z.S.set(a,art?{a,art,an:Z.uhr+.04+.32*x,wurf:x,J,K:stationen(art,J).map(([s,p])=>[s*1000,p]),zittern:kl(1.25-.12*stufe(a),.12,1)*(.6+.4*angstVon(mutVon(a)))}:null)}
function takt(dt){const b=M.s.battle;if(!b||!b.finale){Z=null;return}if(!Z||Z.b!==b)Z={b,uhr:0,S:new Map()};Z.uhr+=kl(dt||0,0,.1)*(M.injuryShots?.frozen||b.paused?0:M.kinoCam?.slow||1);
 let L=b.actors.filter(kommt);if(N.regie&&L.length>1&&!Z.S.size){/* FS40: es fleht, wer am freiesten steht, sonst geriete ihm die Waffe des Jubelnden vors Gesicht */const W=b.actors.filter(x=>x.team===b.finale.winner&&!liegt(x)),frei=a=>Math.min(...W.map(x=>Math.hypot(x.x-a.x,x.y-a.y)),1e9);L=L.map(a=>[a,frei(a)]).sort((p,q)=>q[1]-p[1]).map(q=>q[0])}for(const a of L)beginne(a);for(const[a,S]of Z.S)if(S&&!steht(a))Z.S.delete(a)}
const gilt=a=>{if(aus||!Z||Z.b!==M.s.battle)return null;const S=Z.S.get(a);return S&&seit(S)>=0?S:null};
K.zug('angst-aufgeben',{rang:96,weich:.2,platz:false,ziel:false,ausdruck:false,lauf:true,beine:true,knie:true,eigenerSchild:true,ellbogen:false,trotz:['finisher','riseHold','postKickPose','shieldBashTimer','sandKick','stagger','jumpTimer','dodgeTimer','kickTimer','charge','reload','bandage'],gilt(z){const S=gilt(z.a);return S?S.art:false},haltung});

// ══════ Waffe und Schild fallen ══════ Maß der Figur, x nach vorn, y nach unten, 0 = Boden unter ihm. Zwei kurze Sprünge, dann liegen sie
const leer=a=>{const S=gilt(a);return!!S&&(S.J.waffe||S.J.schild)&&seit(S)>=ARTEN[S.art].ab};
function flug(von,nach,t){const h=Math.max(1,-von.y),vz=von.vz||0,t1=(vz+Math.sqrt(vz*vz+2*G*h))/G,e=.24*(G*t1-vz),t2=2*e/G,ende=t1+t2;let hoch=t<t1?h+vz*t-G*t*t/2:t<ende?e*(t-t1)-G/2*(t-t1)**2:0;const u=kl(t/ende,0,1),weg=u*(1.6-.6*u),dr=kl(t/(t1*1.05),0,1);
 return{x:zw(von.x,nach.x,weg),y:nach.y*sanft(u)-Math.max(0,hoch),w:zw(von.w,nach.w,dr*dr*(3-2*dr)),flach:sanft((t-t1*.5)/(t1*.5)),unten:t>=t1*.86,seit:t-t1}}
// Aus arena.js gerufen, bevor die Figur gemalt wird: C wie bei FX.frei (fallen.js)
function frei(a,C){const S=gilt(a);if(!S)return;const t=seit(S)-ARTEN[S.art].ab;if(t<0)return;const J=S.J,c=C.ctx,war=c.T&&c.T.n,ebene=n=>{if(war)c.teil(n)};
 if(!S.von){/* die zuletzt gemalte Hand */const B=K.von(a),p=B&&B.nun.p,i=J.links?15:13,k=J.links?13:15;if(!B||!B.c||B.X===undefined)return;const L=a._handLocal,E=a._tipLocal/* beim Zweihänder rückt arena.js die Hände noch an den Griff */,h=L?B.zuBoden(L.x,L.y):B.zuBoden(p[i],p[i+1]),o=B.zuBoden(p[k],p[k+1]),f=Math.cos(a.a||0)>=0?1:-1,w0=(L&&E?Math.atan2(E.y-L.y,E.x-L.x):p[17])+B.N,w=Math.atan2(Math.sin(w0),Math.cos(w0)),knapp=S.art==='ablegen';
  S.von={f,sx:Math.abs(B.c.sx),sy:B.c.sy,W:{x:h[0],y:h[1],w,vz:knapp?0:26},S:{x:o[0],y:o[1],w:0,vz:8}};S.nach={W:{x:h[0]+(knapp?1:J.lang?9:12),y:3.5+3*S.wurf,w:J.bogen?-PI/2:.03+.12*S.wurf},S:{x:knapp?o[0]+4:-17-5*S.wurf,y:knapp?-5:-7,w:.25-.5*S.wurf}}}
 const{f,sx,sy}=S.von;
 if(J.schild){const o=flug(S.von.S,S.nach.S,t);ebene(o.unten||C.back?'boden':'hinten');c.save();c.translate(a.x+o.x*sx*f,a.y+o.y*sy);c.scale(sx*f,sy*zw(1,.5,o.flach));C.schild(0,0,o.w,!!C.back);c.restore()}
 if(J.waffe){const o=flug(S.von.W,S.nach.W,t),x=a.x+o.x*sx*f,y=a.y+o.y*sy,yb=a.y+S.nach.W.y*sy;ebene('boden');C.ellipse(x+f*J.T*.4*sx,yb+2,zw(6,J.bogen?14:J.T*.55,o.flach),2.6,'#413c3044');
  if(o.seit>0&&o.seit<.5){/* Sand */c.fillStyle='#e6d2a0';c.globalAlpha=1-o.seit*2;for(let i=0;i<7;i++){const r=wuerfel(a.id+i),u=o.seit;c.fillRect(x+f*(r*J.T*.8)*sx+(r-.5)*50*u,yb-(26+30*wuerfel(i+'s'+a.id))*u+130*u*u,2.4,2.4)}c.globalAlpha=1}
  ebene(o.unten?'boden':C.back?'hinten':'vorn');c.save();c.translate(x,y);c.scale(f,1);c.rotate(o.w);C.waffe(0,0,0,sy);c.restore()}
 ebene(war)}

// ══════ 2. Angst im Kampf ══════ Merker je Mann nach der Uhr der Figur. L = Liste, damit eine Wiederholung dasselbe zeigt
const WER=new WeakMap(),GESTE={abwehr:{titel:'Abwehrende Hand',dauer:1.5},duck:{titel:'Macht sich klein',dauer:1.4}},P0={ab:.3,pause:.8,ruhe:1.5,alle:3},RUECK=a=>a.state==='retreat';
const stand=a=>{let S=WER.get(a);if(!S||S.b!==M.s.battle)WER.set(a,S={b:M.s.battle,L:[],t:-1e9,nr:0,ende:-1e9,pause:false,nun:null});return S};
const laeuft=(b,t)=>{let n=0;for(const x of b.actors){const S=WER.get(x);if(S&&S.b===b&&S.nun&&Math.abs(S.t-t)<.2)n++}return n};
const schluss=(S,t)=>{if(S.nun){S.nun.bis=Math.min(S.nun.bis,t);S.ende=t;S.nun=null}};
function frage(z){const D=N.drohen,a=z.a,t=z.t,b=M.s.battle;if(aus||!D||b.finale)return null;const S=stand(a);if(t<S.t-1e-6)return S.L.find(e=>t>=e.ab&&t<e.bis)||null;const luecke=t-S.t>.2;S.t=t;if(luecke)schluss(S,t);
 const A=angstVon(z.mut),g=!z.w.ammo&&D.pause(z);if(!g||A<P0.ab*(S.nun?.6:1)){schluss(S,t);S.pause=false;return null}
 if(S.nun){if(t<S.nun.bis||RUECK(a)&&S.nun.flucht){S.nun.bis=Math.max(S.nun.bis,t+.02);return S.nun}schluss(S,t)}
 const fl=RUECK(a);if(S.pause===(fl?2:1)&&!fl||t-S.ende<P0.ruhe*uhr()*(fl?.4:1)||laeuft(b,t)>=P0.alle||D.von(a))return null;S.pause=fl?2:1;S.wurf=(S.wurf||0)+1;
 if(!N.angst.immer&&!fl&&wuerfel(a.id+'|angst|'+b.id+S.wurf)>P0.pause*A)return null;
 const R=D.rolle(z),hand=(R.frei||R.fist)&&z.abstand>44,art=hand&&(R.fist||wuerfel(a.id+'|art|'+S.wurf)<.72)?'abwehr':'duck';if(N.regie&&!N.angst.immer){/* FS40 */if(!N.regie.darf(a,'angst'))return null;N.regie.nimm(a,'angst',art)}S.nun={art,ab:t,bis:t+GESTE[art].dauer*uhr(),nr:++S.nr,flucht:fl};S.L.push(S.nun);if(S.L.length>12)S.L.shift();return S.nun}
function geste(z){const e=z.fs38,D=N.drohen,R=D.rolle(z),v=(z.t-e.ab)/uhr(),A=kl(angstVon(z.mut)*1.25,.35,1),s=z.koennen?z.koennen.r.s:.5,wackel=A*zw(1,.35,s),z1=Math.sin(v*59)*wackel,z2=Math.sin(v*47+1)*wackel,an=auf(v,0,.24);let P;
 if(e.art==='abwehr'){const st=Math.max(0,welle(v-.2,1.9))*an;P={t:4.5+1.2*A,l:-3-3*A+1.2*st,n:-.05*A,x:-3*A,k:[-.05+.03*z2,-1.6*A+.4*z1,2.4*A],s:0,r:[9,0,0],f:[-13,0,.06],m:[19+4*st+.8*z1,-55-1.5*st+.8*z2]};P=D.haende(z,P,R,-1.2,{o:[13+2*st-.7*z2,-49+.8*z1],vorn:true});if(R.frei){/* die Waffe zieht er zurück, die Spitze hängt hinter ihm über dem Sand: davor ist alles frei für die Hand */P.o=[P.o[0]+1.5,P.o[1]-2];P.m=[6+.5*z1,-37+.5*z2];P.w=PI-Math.asin(kl(25/Math.max(26,R.T),.1,.8))-(P.n||0);P.s=9}}
 else{const tief=an*(1+.12*Math.sin(v*5));P={t:4+5.5*A*tief,l:1-2*A,n:-.01,x:-3*A,k:[.16*tief+.02*z2,-.6+.4*z1,3+2.6*A*tief],s:0,r:[11,0,0],f:[-13,0,.12],m:R.zwei?[17+.7*z1,-50+.7*z2]:[11+.7*z1,-47+.7*z2]};P=D.haende(z,P,R,R.zwei?-1.25:-1.2,{waffe:true,schild:[1.5,-7*A*tief+.6*z1,.04*z2],o:R.fist?[15,-57]:undefined,vorn:R.fist})}
 // Zurück: der Fuß tritt nicht mehr sauber, er wankt und fängt sich
 if(e.flucht&&N.gleich&&z.a.moveSpeed>6&&!M.woundCare?.(z.a)?.holding){const k=an*wackel*.75;if(k>.05){const o=P.o,m=P.m;N.gleich.wanke(z,P,k,{stoss:-9*Math.max(0,Math.sin(v*3.4)),arme:.7});if(R.schild)P.o=o;if(R.zwei)P=D.haende(z,Object.assign(P,{o:undefined}),R,P.w,{waffe:true});else if(P.vorn)P.o=m2(P.o,o,.55);if(!R.zwei)P.m=m2(P.m,m,.4)}}
 return D.platz(z,P,R)}
K.zug('angst-geste',{rang:31,weich:.2,lauf:true,ellbogen:true,ziel:false,ausdruck:false,eigenerSchild:true,griff:z=>!!z.w.twoHand,gilt(z){const e=z.fs38=frage(z);return e?{key:e.art+e.nr,links:N.drohen.rolle(z).links}:false},haltung:geste,
 // Im Lauf gehören Beine und Pendeln dem Lauf (RN10, FS16). Er blickt sich um und hält den freien Arm schützend über den Kopf
 imLauf(z,P){const v=(z.t-z.fs38.ab)/uhr(),R=N.drohen.rolle(z),d=x=>[0,0,x],um=z.fs38.flucht?zwischen(v%1.7,.35,1.05,.16):0,arme={};for(const k of['m','o','w','vorn','e','sb','sq','sv'])if(P[k]!==undefined)arme[k]=P[k];if((R.frei||R.fist)&&z.fs38.flucht){arme.o=[-9+Math.sin(v*9),-73+Math.sin(v*11)];arme.vorn=false}
  return{arme,farbe:{t:d(1.5),l:d(P.l*.4),n:d(P.n*.4),x:d(0),k:[P.k[0]*.6*(1-um),P.k[1]*.5-4*um,P.k[2]*.8],r:d(0),f:d(0),sch:2.2,um,arme:null}}}});
const nun=a=>{const S=WER.get(a),B=K.von(a);return S&&S.b===M.s.battle&&S.nun&&B&&B.nun.zug==='angst-geste'?{e:S.nun,B,v:(B.nun.t-S.nun.ab)/uhr()}:null};

// ══════ 3. Am Boden ══════ gerufen aus liegen.js, R = dessen Gedächtnis, o = Werte dieses Bilds. Nur wer wirklich liegt, lebt und bei Sinnen ist
const BODEN=new WeakMap();
function lage(a,R,o,t,dt){if(aus)return;const b=M.s.battle;let q=BODEN.get(a);if(!q||q.R!==R||t<q.t-1e-6)BODEN.set(a,q={R,t,still:0,blick:0,fleh:0,tot:wuerfel(a.id+'|tot|'+b.id)<.25+.6*angstVon(mutVon(a))+(stufe(a)<=4?.15:0),ab:t});q.t=t;const f=b.finale,zu=(k,soll,v)=>{q[k]+=kl(soll-q[k],-v*dt,v*dt)};let nah=1e9;
 if(!f)for(const x of b.actors)if(x.team!==a.team&&!liegt(x)&&!x.surrendered)nah=Math.min(nah,Math.hypot(x.x-a.x,x.y-a.y));
 const tot=!f&&a.down&&(q.tot||N.angst.immer)&&!R.ohne,j=f&&f.judgments&&f.judgments[f.index],bitte=a.down&&!R.ohne&&!!j&&j.id===a.id&&!j.done&&!(a.mercyTimer>0)&&(['verdict','sentence'].includes(f.stage)||f.stage==='approach'&&f.elapsed<.3/* FS32: gleich steht der Sieger über ihm, dann ist der Arm unten */);
 zu('still',tot&&nah<190?1:0,3.2);/* blinzeln: alle paar Sekunden hebt er den Kopf und sieht nach, ob sie weg sind; nie, wenn einer direkt bei ihm steht */const c=(t-q.ab+3*R.z(61))%(3.1+R.z(62));zu('blick',tot&&nah>78&&t-q.ab>1.2&&c>1.6&&c<2.6?1:0,5);zu('fleh',bitte?1:0,bitte?2.6:3.4);
 const s=sanft(q.still);o.atem*=1-.85*s;o.halt*=1-s;if(q.blick>0){const u=sanft(q.blick);o.kopf=u;o.dreh=Math.sin(t*4.4)*u}
 if(q.fleh>0){const u=sanft(q.fleh);o.fleh=u;o.kopf=Math.max(o.kopf||0,.8*u);o.zitt=[Math.sin(t*43)*.8*u,Math.sin(t*37+1)*.8*u+2.4*Math.sin(t*5.2)*u];o.halt*=1-u;o.krumm*=1-.7*u;o.zug*=1-u}}
const boden=a=>{const q=BODEN.get(a);return q&&a.down&&!a.g.dead?q:null};

// ══════ Anschlüsse ══════
function miene(a){if(aus||a.g.dead)return null;if(a.down){const q=boden(a);return q?q.fleh>.4?(q.t%1.3<.5?'shout':'fear'):q.blick>.4?'fear':null:null}
 const S=gilt(a);if(S){const v=seit(S);return S.art==='ablegen'?v<.5?'focused':'tired':S.art==='flehen'&&v>1.9?(v%1.25<.55?'shout':v%2.5<1.4?'fear':'pain'):'fear'}const n=nun(a);return n&&n.v>.06?'fear':null}
// Offene Hände: gleich nach der Hand gerufen, also auf derselben Ebene
function hand(a,side,rc,e,h,haut){if(aus)return;let da=false,gef=false;const S=gilt(a);if(S){const v=seit(S),q=ARTEN[S.art];da=v>q.ab+.03||!S.J.waffe&&v>.2;gef=S.art==='flehen'&&v>q.kn+FALL+.6;if(S.art==='ablegen'&&v>1.6)da=false}else{const n=nun(a);if(n&&n.e.art==='abwehr'&&n.v>.1&&!n.B.lauf){const w=M.weapon(a);da=w.id==='fist'||(side==='l'&&!!(n.B.A&&n.B.A.vorn))}else if(a.down&&side==='r'){const q=boden(a);da=!!q&&q.fleh>.3}}
 if(!da)return;const dx=h.x-e.x,dy=h.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,qx=-uy,qy=ux,R='#22150c';if(gef){/* gefaltet: die Finger liegen aneinander, die Spitzen nach oben */for(const[b,c]of[[3.6,R],[2.2,haut]])for(let i=0;i<6;i++)rc(h.x+1-b/2,h.y-2-i*1.1-b/2,b,b,c);return}
 for(const[b,c]of[[3.4,R],[2,haut]])for(let j=0;j<4;j++)for(let i=0;i<5;i++){const s=(j-1.5)*(1.5+i*.3);rc(h.x+ux*(2.4+i)+qx*s-b/2,h.y+uy*(2.4+i)+qy*s-b/2,b,b,c)}}
{const p0=M.presentationStep;M.presentationStep=function(dt){const r=p0&&p0.apply(this,arguments);if(!aus)try{takt(dt)}catch(e){stopp(e)}return r};if(p0&&p0.at3)M.presentationStep.at3=p0.at3}
// Wer hier dran ist, wird in jedem Bild frisch gemalt
if(M.fallFx&&M.fallFx.busy){const b0=M.fallFx.busy;M.fallFx.busy=function(a){return!!gilt(a)||!!nun(a)||b0.apply(this,arguments)}}
const sicher=(f,sonst)=>function(...x){if(aus)return sonst;try{return f(...x)}catch(e){stopp(e);return sonst}};
N.angst={arten:ARTEN,gesten:GESTE,P:P0,wunsch:null,immer:false,get aus(){return aus},von:gilt,seit,hat:a=>!!Z&&Z.b===M.s.battle?Z.S.has(a)?!!Z.S.get(a):kommt(a)&&(beginne(a),!!Z.S.get(a)):false,leer:sicher(leer,false),frei:sicher(frei),miene:sicher(miene,null),hand:sicher(hand),geste:nun,lage:sicher(lage),boden,
 still:a=>{const q=boden(a);return!!q&&(q.still>.05||q.fleh>.05)},regt:a=>{const q=boden(a);return!!q&&(q.blick>.01||q.fleh>.01)},/* FS15: so viel öfter stolpert ein Ängstlicher beim Zurückgehen */wackelt:z=>aus||!RUECK(z.a)?0:.35*angstVon(z.mut),takt:sicher(takt),stand0:()=>Z,neu(){Z=null},vergiss(a){WER.delete(a);BODEN.delete(a)},
 stelle(a,art,flucht){const B=K.von(a),S=stand(a),t=B?B.nun.t:0,w=M.weapon(a);if(art==='abwehr'&&(w.twoHand||w.id!=='fist'&&(w.hand==='l'||M.usableShield?.(a))))art='duck';schluss(S,t);S.nun={art,ab:t+1e-4,bis:t+GESTE[art].dauer*uhr(),nr:++S.nr,flucht:!!flucht};S.L.push(S.nun);S.t=t;return S.nun}};
{let q=location.search;try{q+='&'+window.parent.location.search.slice(1)}catch(e){}if(/[?&]angst=alle(?![a-z])/.test(q))N.angst.immer=true}
})();
