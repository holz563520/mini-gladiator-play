// WAS DIE DATEI TUT: FS13 (NATUERLICH_FAHRPLAN.md): Richtig liegen (M.natur.liegen). Nur Bild, nur im Kampffenster von AT3, seit FS19 eingeschaltet, aus mit ?fs13=0. Baut auf schwerkraft.js (FS11) auf.
// Zwölf Haltungen (HALTUNG), sechs auf dem Rücken, sechs auf dem Bauch oder der Seite. Jedes Bein liegt am Boden oder steht mit der Sohle darauf, Knie beugen nur nach vorn, unter dem Körper liegt ein Schatten auf dem Sand.
// So geht es: Beginnt ein Sturz, wird aus Sturzart (FS12), Verletzung und eigenem Darstellungszufall eine Haltung gewählt. Im letzten Teil des Sturzes geht jedes Glied von seiner Bahn in sie über, darum gibt es keinen Sprung.
//  · Lebende atmen, halten sich die schlimmste Wunde, krümmen sich immer wieder und ziehen sich manchmal ein Stück vom Fleck (nur im Bild, höchstens KRIECH Punkte). Am Kopf Getroffene sind bewusstlos und atmen nur.
//  · Tote bleiben so liegen, wie sie waren, und rühren sich nicht mehr.
//  · Wer ein Bein verloren hat und wirklich kriecht (state 'crawl'), liegt auf dem Bauch, die Hände greifen abwechselnd vor und bleiben am Boden, bis der Körper nachgekommen ist. Schlägt er zu, gelten die bisherigen Arme.
//  · Aufstehen (sturz-fx.js, später FS14) beginnt genau in der gemalten Haltung: N.liegen.von(a).
// Übereinander: Wer später fällt, liegt als Ganzes obenauf (ueber, gerufen aus ebenen.js). Schatten, Waffen und Schilde aller Liegenden kommen vorher auf den Boden, auch bei den fertigen Zwischenbildern in arena.js.
// FS49 (aus mit ?fs49=0): Wer von hinten gesehen auf dem Rücken liegt, zeigt Brust und Gesicht (umgedreht, wende, gerufen aus arena.js) · der Ring der Mannschaft liegt unter dem Körper · wer auf anderen liegt, liegt höher, Rumpf, Kopf, Beine und Hände je so hoch wie das, was darunter liegt (hebe).
// Vom Kampf vorgegeben und unverändert: wo, wann, wie lange, nach welcher Seite (a.fallSide). Kein Kampfzufall, kein Spielstand, nichts am Kämpfer. Wirft etwas einen Fehler, malt wieder, was vorher malte.
(()=>{
const M=window.MG,F0=M&&M.fallFx,N=M&&M.natur,Q=N&&N.schwerkraft;if(!Q||N.liegen||!Q.bild)return;
const{lage,raus,rein,liegeHuefte,LIEGT,streu}=Q,kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},zw=(a,b,u)=>a+(b-a)*u,zp=(a,b,u)=>[zw(a[0],b[0],u),zw(a[1],b[1],u)];
const BEIN=16,ARM=26.6,KRIECH=14,HUEFT={r:[6,-30],f:[-6,-30]},AB=.52;
// ══════ Haltungen ══════ im Maß der Figur, am Körper gemessen: y zum Kopf hin negativ. Auf dem Rücken zeigt x nach oben (weg vom Boden), auf dem Bauch und der Seite x nach unten im Bild (zum Betrachter hin auf dem Boden)
// dt flacher oder schräger als bisher · l Vorlage · k Kopf · r, f vorderer, hinterer Fuß · steht: Füße, deren Sohle steht · zeh Streckung der Füße · m, o vordere, hintere Hand · R, F Füße beim Krümmen
const HALTUNG={
 // auf dem Rücken
 gestreckt:{s:-1,dt:.02,l:0,k:[-1,0],r:[4,1],f:[-11,0],zeh:[.5,.25],m:[-13,-41],o:[-17,-28],R:[3,-13],F:[-7,-12]},
 knie:{s:-1,dt:0,l:0,k:[0,0],r:[-3,-10],f:[-11,0],steht:'r',zeh:[.3,.3],m:[3,-34],o:[-20,-32],R:[3,-17],F:[-7,-14]},
 beideKnie:{s:-1,dt:.03,l:1,k:[0,1],r:[-2,-7],f:[-9,-13],steht:'rf',zeh:[.3,.3],m:[1,-39],o:[-23,-40],R:[2,-14],F:[-6,-16]},
 armOben:{s:-1,dt:.04,l:-1,k:[-1,1],r:[1,0],f:[-13,-2],zeh:[.7,.4],m:[-2,-27],o:[-19,-72],R:[1,-11],F:[-8,-8]},
 armUnter:{s:-1,dt:-.07,l:1,k:[1,1],r:[2,-1],f:[-10,-7],steht:'f',zeh:[.45,.3],m:[-15,-46],o:[-1,-31],R:[4,-12],F:[-6,-12]},
 weggedreht:{s:-1,dt:-.12,l:3,k:[3,2],r:[9,-6],f:[0,-3],zeh:[.7,.6],m:[8,-41],o:[6,-33],flach:true,R:[10,-12],F:[4,-9]},
 // auf dem Bauch
 bauch:{s:1,dt:.05,l:0,k:[1,1],r:[10,0],f:[-5,1],zeh:[1.15,1.05],m:[18,-71],o:[-15,-27],R:[17,-12],F:[5,-6]},
 angezogen:{s:1,dt:.02,l:1,k:[1,1],r:[15,-13],f:[-3,1],zeh:[.8,1.1],m:[21,-66],o:[-16,-30],R:[19,-18],F:[4,-7]},
 bauchArmUnter:{s:1,dt:.03,l:0,k:[2,1],r:[11,-1],f:[1,-1],zeh:[1.1,1.2],m:[14,-24],o:[5,-37],R:[16,-14],F:[6,-9]},
 armVor:{s:1,dt:.06,l:-1,k:[0,-1],r:[8,1],f:[-7,-1],zeh:[1.2,1],m:[16,-26],o:[-7,-74],R:[16,-12],F:[3,-6]},
 // auf der Seite, dem Betrachter zugewandt
 seite:{s:1,dt:-.07,l:3,k:[2,2],r:[16,-8],f:[6,-3],zeh:[.5,.6],m:[21,-41],o:[13,-37],R:[21,-17],F:[14,-13]},
 gekruemmt:{s:1,dt:-.13,l:5,k:[4,3],r:[19,-15],f:[12,-9],zeh:[.5,.5],m:[15,-35],o:[14,-41],R:[22,-20],F:[17,-16]}};
const NAMEN=Object.keys(HALTUNG),NACH=s=>NAMEN.filter(n=>HALTUNG[n].s===s);
const WAHL={brett:['bauch','bauchArmUnter','armVor'],schlaff:['armUnter','armOben','gestreckt','bauchArmUnter','armVor'],seite:['seite','gekruemmt','weggedreht','armUnter'],schulter:['angezogen','seite'],beine:['bauch','angezogen','beideKnie','gestreckt'],gehoben:['gestreckt','armOben','armUnter'],knie:['gekruemmt','angezogen','knie','beideKnie']};
function waehle(s,art,z,b={}){let L=(WAHL[art]||[]).filter(n=>HALTUNG[n].s===s);if(!L.length||z(3)>.65)L=NACH(s);const lahm=p=>['t','sh'].some(q=>b[p+q]&&(b[p+q].fracture||b[p+q].missing));
 const geht=n=>!(lahm('r')&&/r/.test(HALTUNG[n].steht||'')||lahm('l')&&/f/.test(HALTUNG[n].steht||''));L=L.some(geht)?L.filter(geht):NACH(s).filter(geht);return L[Math.min(L.length-1,z(4)*L.length|0)]}
// Knie aus Hüfte und Fuß: beugt immer nach vorn
function knie(h,f){let x=f[0]-h[0],y=f[1]-h[1],d=Math.hypot(x,y)||1;if(d>31.6){x*=31.6/d;y*=31.6/d;d=31.6}const g=Math.atan2(y,x)-Math.acos(kl(d/32,0,1));return{f:[h[0]+x,h[1]+y],k:[h[0]+Math.cos(g)*BEIN,h[1]+Math.sin(g)*BEIN]}}
// Fußwinkel im Körper: rechtwinklig am Schienbein, dazu die Streckung. Steht die Sohle, liegt sie flach auf dem Boden
const zehe=(q,streck,steht,t)=>zw(-Math.atan2(q.f[0]-q.k[0],q.f[1]-q.k[1])+streck,-t,steht);

const reicht=(x,y,sx)=>{const a=x-sx,b=y+49,d=Math.hypot(a,b);return d>ARM?[sx+a/d*ARM,-49+b/d*ARM]:[x,y]};

// ══════ Eine Haltung ausrechnen ══════ o = {s Seite, lie Neigung, krumm 0 bis 1, atem −1 bis 1, tief Atemstärke, weg Weg in Kopfrichtung, wunde [x, y] oder null, halt 0 bis 1, zug −1 bis 1: Arm vor / nachziehen}
function stellung(P,o){const s=P.s,K=o.krumm||0,atem=(o.atem||0)*(o.tief||.4),t0=s*((o.lie||LIEGT)+P.dt),H=liegeHuefte(s*(o.lie||LIEGT)).slice();H[0]+=s*(o.weg||0);const X0=lage(H[0],H[1],t0),h=o.hoch||null;if(h)H[1]-=h.h;/* FS49 */
 const t=t0-s*(.11*K+.008*atem+(h?Math.asin(kl((h.b-h.h)/20,-.5,.5)):0)),X=lage(H[0],H[1],t),l=P.l+(s>0?3.5:2.5)*K+atem*.7,k=[P.k[0]+2.5*K+atem*.2,P.k[1]+2*K];
 // Füße bleiben beim Atmen am Boden liegen: im Feld gerechnet, nicht am Körper
 const fest=(p,u)=>{const q=raus(X0,p[0],p[1]);return rein(X,q[0],q[1]-u)},b=[['r',P.r,P.R,0],['f',P.f,P.F,1]].map(([n,a,z,i])=>{const q=knie(HUEFT[n],fest(zp(a,z,K),h?h[n]:0)),st=(P.steht||'').includes(n)?1:s<0&&!P.flach?sanft(K*1.6):0;q.w=zehe(q,P.zeh[i],st,t);return q});
 let m=P.m.slice(),hh=P.o.slice();if(s>0&&K){m=zp(m,[15+l,-36],K*(o.wunde?0:.8))}
 if(o.zug){const u=Math.max(0,o.zug);m=zp(m,[17,-73],u);hh=zp(hh,[-6,-70],Math.max(0,-o.zug))}
 if(h){/* FS49: der Kopf sinkt oder hebt sich mit dem, worauf er liegt, eine Hand neben dem Körper hängt herab */const c=Math.cos(t),n=Math.sin(t),ab=(p,u)=>{const v=(h.h+(h.b-h.h)*kl((-30-p[1])/20,0,1.4)-u)*sanft((Math.max(Math.abs(p[0]-l)-9,-26-p[1],p[1]+60)+4)/9);return[p[0]+n*v,p[1]+c*v]},d=kl(h.h+(h.b-h.h)*1.7-h.k,-3,3);k[0]+=n*d;k[1]+=c*d;m=ab(m,h.m);hh=ab(hh,h.o)}
 if(o.wunde&&o.halt){const w=o.wunde;m=zp(m,[w[0]+l*kl((-w[1]-30)/20,0,1),w[1]],o.halt*(1-Math.abs(o.zug||0)))}
 /* FS38 (angst.js): Kopf heben und umsehen, den Arm um Gnade nach oben strecken */if(o.kopf){k[0]+=(s<0?4.5:-3.5)*o.kopf;k[1]+=(s<0?2:-1)*o.kopf+(o.dreh||0)*1.2}if(o.fleh){const z=o.zitt||[0,0];m=zp(m,s<0?[l+33+z[0],-56+z[1]]:[l-3+z[0],-74+z[1]],o.fleh)}
 return{s,t,X,l,k,r:b[0],f:b[1],m:reicht(m[0]+(o.wunde&&o.halt?0:l),m[1],l+9),o:reicht(hh[0]+l,hh[1],l-9),H,flach:!!P.flach}}

// ══════ Welche Wunde? ══════ nur was die vordere Hand erreicht
const ORT={head:[4,-61],neck:[2,-56],chest:[4,-44],belly:[4,-34],ls:[-5,-49],lua:[-6,-44],lt:[2,-24],rt:[11,-25]};
function wunde(g){const b=g.body;if(['rs','rua','rfa','rh'].some(p=>b[p]&&b[p].missing)||b.rua.fracture||b.rfa.fracture)return null;let best=null,w=12;for(const p in ORT){const q=b[p];if(!q||q.missing)continue;const n=(100-(q.hp??100))*.5+(q.bleed||0)*30+(q.internal?25:0)+(q.wounds?.length||0)*6;if(n>w){w=n;best=p}}return best}
const lahmBein=b=>['lt','rt','lsh','rsh'].some(p=>b[p]&&b[p].missing);

// ══════ Gedächtnis je Mann ══════
const VON=new WeakMap(),NR=new WeakMap(),WANN=new WeakMap(),DA=new WeakSet()/* schon einmal gemalt */;let zaehler=0;
const seite=a=>(a.fallSide||-1)>0?1:-1;
function neu(a,time,art){const alt=VON.get(a),n=(alt?alt.n:0)+1,z=i=>streu(a,n*37+i+4100),s=seite(a),h=Q.hieb(a);NR.set(a,++zaehler);WANN.set(a,time);
 const R={n,z,s,art,time,seit:time,lagSeit:null,P:HALTUNG[(N.liegen.wunsch&&N.liegen.wunsch(a,s))||waehle(s,art,z,a.g.body)],weg:0,zyk:-1,wo:null,halt:0,ort:null,tot:null,ohne:h&&/^(head|neck)$/.test(h.teil)&&a.down&&z(6)<.7,ein:1};R.P.s!==s&&(R.P=HALTUNG[NACH(s)[0]]);VON.set(a,R);return R}
// Was tut er gerade? Verändert nur R, nie den Kämpfer
function lebt(a,R,time,liegt){const dt=kl(time-R.time,0,.15);R.time=time;const g=a.g,o={s:R.s,lie:a.agony?.lie||LIEGT,krumm:0,atem:0,weg:R.weg,wunde:R.ort,halt:R.halt,zug:0};
 if(g.dead){if(R.tot===null||R.tot>time)R.tot=time}else R.tot=null;if(!liegt)return o;if(R.lagSeit===null||R.lagSeit>time)R.lagSeit=time;
 const uhr=R.tot===null?time:R.tot,aus=R.tot===null?1:1-sanft((time-R.tot)/.6),t=Math.max(0,uhr-R.lagSeit);if(!aus){o.weg=R.weg+(R.teil||0);return o}
 const M1=kl(((100-(g.blood??100))/70+(g.fatigue||0)/160),0,1),an=sanft(t/1.2)*aus;o.atem=Math.sin(uhr*(2.2+2.6*M1)+(a.seed||0))*an;o.tief=.6+.9*M1;
 if(R.tot!==null){o.krumm=(R.krumm||0)*aus;o.zug=(R.zug||0)*aus;o.weg=R.weg+(R.teil||0);return o}
 // Hand an die Wunde
 if(!R.ohne){const w=wunde(g),Z=w&&ORT[w];if(Z){if(!R.ort)R.ort=Z.slice();const u=1-Math.exp(-dt*4);R.ort=zp(R.ort,Z,u)}R.halt+=((Z&&(t>.25)?1:0)-R.halt)*(1-Math.exp(-dt*3.2));if(!R.ort)R.halt=0;o.wunde=R.ort;o.halt=R.halt}
 // Krümmen und Kriechen wechseln sich ab, dazwischen liegt er still
 R.krumm=R.zug=0;if(!R.ohne&&t>.6){const D=3.4+2.6*R.z(11),q=(t-.6)/D,c=q|0,u=q-c;if(c!==R.zyk){R.weg+=R.teil||0;R.teil=0;R.zyk=c;const x=R.z(20+c),b=g.body,kann=a.down&&R.weg<KRIECH-4&&(g.blood??100)>18&&!['lt','rt'].every(p=>b[p].missing)&&!b.rua.fracture&&!b.rfa.fracture;R.tut=N.liegen.tut?N.liegen.tut(a):N.angst?.still(a)/* FS38: stellt sich tot */?'':x<.45?'krumm':x<.8&&kann?'kriech':''}
  if(R.tut==='krumm')R.krumm=sanft(u/.28)*(1-sanft((u-.55)/.4))*(.65+.35*R.z(40+R.zyk))*(1+.05*Math.sin(uhr*11)*(u<.6?1:0));
  else if(R.tut==='kriech'){if(R.s>0){R.zug=sanft(u/.3)*(1-sanft((u-.4)/.5));R.teil=6*sanft((u-.36)/.42)}else{R.krumm=.55*sanft(u/.3)*(1-sanft((u-.42)/.4));R.teil=4.5*sanft((u-.42)/.36)}}}
 o.krumm=R.krumm;o.zug=R.zug;o.weg=R.weg+(R.teil||0);if(N.angst&&a.down)N.angst.lage(a,R,o,time,dt);/* FS38: totstellen, um Gnade flehen */return o}

// ══════ FS49: Auf anderen liegen ══════ Höhe über dem Sand im Maß der Figur: h Hüfte, b Brust, k Kopf, r und f Füße, m und o Hände
const NEU49=!window.FS49AUS,HT=['h','b','k','r','f','m','o'],DICK=[[10,17],[9,14],[5.5,12],[4,10]]/* Höhe und halbe Breite (mit dem halben Körper darüber): Rumpf, Kopf, Oberschenkel, Unterschenkel */,HOECHST=30;
const mass=a=>{const sy=(a.g.height||180)/180*1.14;return[sy*kl(.85+(a.g.weight||80)/420,.98,1.18)*(a.g.statureWide||1)*(Math.cos(a.a||0)>=0?1:-1),sy]};
// Wo liegt er im Feld? Ohne Atmen und Krümmen, damit der Obere ruhig bleibt. Strecken [x, y, Höhe, x, y, Höhe, Art]
function lager(a,R){const h=R.hoch,k=[a.x,a.y,a.a,R.weg+(R.teil||0),R.P.dt,h?HT.map(n=>h[n].toFixed(1)):''].join();if(R.lk===k)return R.lager;R.lk=k;const V=stellung(R.P,{s:R.s,lie:a.agony?.lie||LIEGT,weg:R.weg+(R.teil||0)}),[sx,sy]=mass(a),p=(x,y)=>{const q=raus(V.X,x,y);return[a.x+q[0]*sx,a.y+q[1]*sy]},H=h||{h:0,b:0,k:0,r:0,f:0,m:0,o:0},b=a.g.body,h0=p(0,-28),b0=p(V.l,-50),L=[],S=(u,v,i,j,n)=>L.push([u[0],u[1],i,v[0],v[1],j,n]);
 S(h0,b0,H.h,H.b,0);if(!b.head.missing)S(b0,p(V.l+1,-66),H.b,H.k,1);for(const[n,q]of[['r','r'],['f','l']]){if(b[q+'t'].missing)continue;const B=V[n],c=p(...B.k),m=(H.h+H[n])/2;S(p(...HUEFT[n]),c,H.h,m,2);if(!b[q+'sh'].missing)S(c,p(...B.f),m,H[n],3)}
 R.punkte={h:h0,b:b0,c:p(V.l*.5,-39),k:p(V.l+1,-66),r:p(...V.r.f),f:p(...V.f.f),R:p(...V.r.k),F:p(...V.f.k),m:p(...V.m),o:p(...V.o)};R.wo49=[a.x,a.y];return R.lager=L}
// Wie hoch muss a liegen? Nur was früher gefallen ist und noch liegt, trägt ihn. null = Sand
function ziel(a,R){const b=M.s.battle;if(!b||!NR.has(a))return null;const nr=NR.get(a);let U=null;for(const x of b.actors){if(x===a||Math.abs(x.x-a.x)>170||Math.abs(x.y-a.y)>60||!(x.down||x.g&&x.g.dead)||!(NR.get(x)<nr)||fremd(x))continue;const q=VON.get(x);if(!q||!q.lager||q.kriecht||q.sack||Math.abs(q.wo49[0]-x.x)+Math.abs(q.wo49[1]-x.y)>.5)continue;(U||(U=[])).push(q.lager)}
 if(!U)return null;lager(a,R);const sy=mass(a)[1],P=R.punkte,auf=p=>{let m=0;for(const L of U)for(const s of L){const dx=s[3]-s[0],dy=(s[4]-s[1])*1.5,px=p[0]-s[0],py=(p[1]-s[1])*1.5,u=kl((px*dx+py*dy)/(dx*dx+dy*dy||1),0,1),d=Math.hypot(px-u*dx,py-u*dy)/sy,[D,W]=DICK[s[6]];if(d<W)m=Math.max(m,s[2]+(s[5]-s[2])*u+D*Math.sqrt(1-d*d/W/W))}return Math.min(HOECHST,m)};
 const Z={};for(const n of HT)Z[n]=auf(P[n]);/* Der Rumpf ist steif: liegt er nur in der Mitte auf, hebt das beide Enden */const c=auf(P.c)-(Z.h+Z.b)/2-1.5;if(c>0){Z.h+=c;Z.b+=c}if(Z.h-Z.b>8)Z.b=Z.h-8;if(Z.b-Z.h>8)Z.h=Z.b-8;for(const[n,K]of[['r','R'],['f','F']])Z[n]=Math.min(HOECHST,Math.max(Z[n],2*auf(P[K])-Z.h));return HT.some(n=>Z[n]>.4)?Z:null}
// Sinkt oder steigt weich dorthin. sofort: schon beim ersten Bild lag er da
function hebe(a,R,dt,sofort){if(!NEU49)return null;const Z=ziel(a,R);if(!Z&&!R.hoch){R.hebt=false;lager(a,R);return null}const h=R.hoch||(R.hoch={h:0,b:0,k:0,r:0,f:0,m:0,o:0}),u=sofort?1:1-Math.exp(-dt*9);let rest=0;for(const n of HT){const z=Z?Z[n]:0,d=z-h[n];if(Math.abs(d)<.15)h[n]=z;else{h[n]+=d*u;rest=Math.max(rest,Math.abs(z-h[n]))}}R.hebt=rest>0;if(!rest&&!Z)R.hoch=null;lager(a,R);return R.hoch}
// Liegt das fertige Zwischenbild noch richtig? Ab und zu nachsehen, ob der darunter noch da ist
function rutscht(a,R){if(!NEU49)return false;if(R.hebt)return true;if((R.nach=(R.nach||0)+1)%12)return false;const Z=ziel(a,R),h=R.hoch;return R.hebt=!!(Z||h)&&HT.some(n=>Math.abs((Z?Z[n]:0)-(h?h[n]:0))>.3)}
const kenn=a=>{const h=VON.get(a)?.hoch;return h?'|h'+HT.map(n=>h[n].toFixed(1)).join():''};

// ══════ FS49: Von hinten auf den Rücken ══════ Ab WEND Neigung nach hinten sieht man ihn von vorn. Dazwischen dreht er sich in DREH Sekunden um die Längsachse, im Bild wird er kurz schmal
const WEND=[.42,.34],DREH=.2,NEIG=new WeakMap(),UM=new WeakMap();
function umgedreht(a,time){if(!NEU49||aus.fehler)return false;a=a._ich||a;/* FS55: Weggeschleifte malt arena.js als Kopie */const n=NEIG.get(a);let u=UM.get(a);if(!n&&!u)return false;const da=!!n&&Math.abs(time-n.zeit)<.5,liegt=a.down||a.g.dead||a.fallTimer>0||a.state==='fallen'||a.state==='rising';if(!u)UM.set(a,u={um:false,seit:-9});const soll=liegt&&(da||a.down||a.g.dead)&&!!n&&n.t<-WEND[u.um?1:0];if(soll!==u.um){u.um=soll;u.seit=da&&!n.erst?time:-9}
 const q=(time-u.seit)/DREH;u.q=q>=0&&q<1?q:1;return u.q<.5?!u.um:u.um}
const wende=a=>{const u=NEU49&&Math.sin(a.a||0)<-.42?UM.get(a._ich||a):null;return!u||!(u.q<1)?1:.58+.42*Math.abs(Math.cos(Math.PI*u.q))};
// Die gemalte Neigung, gleich wer die Haltung gerechnet hat
function neigung(a,P){const c=P.ctx,B=c.istEbenen&&c.basis,m=B&&c.st;if(!m)return;a=a._ich||a;const n=NEIG.get(a),t=Math.atan2(-m[2]/B[0]*P.facing,m[3]/B[3]);if(n){n.erst=false;n.t=t;n.zeit=P.time}else NEIG.set(a,{t,zeit:P.time,erst:true})}

// ══════ FS49: Der Ring der Mannschaft unter dem Körper ══════ battle-hud.js malt ihn um die Füße; je flacher er liegt, desto weiter rückt er unter den Körper und wird länglich
function ring(a){const R=VON.get(a),b=R&&R.bild;if(!b||b.ty==null||b.t==null||a.g.dead||fremd(a)||!(a.fallTimer>0||a.down||a.state==='crawl'||a.state==='fallen'||a.state==='rising'))return null;const u=sanft((Math.min(Math.abs(b.t),1.35)-.65)/.65);if(!(u>0))return null;const[sx,sy]=mass(a),C=Math.cos(b.t),S=Math.sin(b.t),h=R.hoch,p=y=>[(b.tx-S*y)*sx,(b.ty+C*y+(h?h.h+(h.b-h.h)*kl((-30-y)/20,0,1.4):0))*sy],c=p(-34),o=p(-60),f=p(-6);
 return{x:c[0]*u,y:zw(5,c[1]+3,u),rx:zw(21,45*sy,u),ry:zw(9,15.5*sy,u),w:Math.atan((o[1]-f[1])/(o[0]-f[0]||1))*u*u}}
// Die Ellipse wird je Zeichenfläche nur einmal umgehängt und bleibt: jedes Bild anhängen und löschen machte alle Zeichenbefehle der Fläche langsamer
{const u0=M.battleUnderlay,DRAN=new WeakSet();let L=null;const haenge=g=>{DRAN.add(g);const e0=g.ellipse;g.ellipse=function(x,y,rx,ry,w,a,b,c){const q=L&&rx===21&&ry===9&&L.find(q=>q.a.x===x&&q.a.y+5===y);if(q)e0.call(this,x+q.r.x,y-5+q.r.y,q.r.rx,q.r.ry,q.r.w,a,b,c);else e0.call(this,x,y,rx,ry,w,a,b,!!c)}};
 if(NEU49&&u0)M.battleUnderlay=function(g,b){L=null;if(b&&!aus.fehler)try{for(const a of b.actors){if(!a.g)continue;const r=ring(a);if(r)(L||(L=[])).push({a,r})}if(L&&!DRAN.has(g))haenge(g)}catch(e){ab(e);L=null}try{return u0.apply(this,arguments)}finally{L=null}}}

// ══════ Anschluss an arena.js: ein Paket wie in sturz-fx.js ══════ g = Anteil dieser Haltung, H = was vorher malte (oder null)
function paket(a,R,V,g,H,extra){const Y=H?Object.create(H):{T:V.X,S:false,C:false,sh:1,hold:false},hw=H?H.w||0:0,mix=(name,ziel)=>x=>{const v=H?H[name](zw(x,ziel,hw)):x;return zw(v,ziel,g)},b=a.g.body;let T=V.t,kipp=null;
 Y.fs13=g;Y.w=1;Y.sh=zw(H?H.sh:0,-1.5,g);/* der alte Fleck unter den Füßen weicht dem Schatten unter dem Körper */if(!Y.T)Y.T=V.X;Y.hx=zw(H?H.hx:0,V.k[0],g);Y.hy=zw(H?H.hy:0,V.k[1],g);Y.lift=mix('lift',V.X.ty);Y.tx=mix('tx',V.X.tx);Y.lean=x=>{T=Y.neigt??V.t;return Y.vor=mix('lean',V.l)(x)};Y.tilt=x=>Y.neigt=mix('tilt',V.t)(x);
 // Tritt am Boden (Hund am Bein): das vordere Bein gehört kurz arena.js
 {const q=a.groundKickAt!=null&&!a.g.dead?((M.s.battle?.time??0)-a.groundKickAt)/.62:-1;if(q>=0&&q<1)kipp=sanft(q/.15)*(1-sanft((q-.85)/.15))}
 Y.leg=(side,hip,foot,k,ft)=>{const B=side==='r'?V.r:V.f,gg=side==='r'&&kipp!==null?g*(1-kipp):g,fx0=foot.x,fy0=foot.y;let w=ft;if(H){foot.x=zw(foot.x,B.f[0],hw);foot.y=zw(foot.y,B.f[1],hw);const q=knie([hip.x,hip.y],[foot.x,foot.y]);k.x=q.k[0];k.y=q.k[1];w=H.leg(side,hip,foot,k,zw(ft,B.w,hw))}
  if(gg<1||H){if(gg>0){const q=knie([hip.x,hip.y],[zw(foot.x,B.f[0],gg),zw(foot.y,B.f[1],gg)]);const c=H||kipp===null?gg:gg;foot.x=q.f[0];foot.y=q.f[1];k.x=zw(k.x,q.k[0],sanft(c*4));k.y=zw(k.y,q.k[1],sanft(c*4));w=zw(w,B.w,gg)}}
  else{foot.x=B.f[0];foot.y=B.f[1];k.x=B.k[0];k.y=B.k[1];w=B.w}
  if(extra&&extra.leg)extra.leg(side,hip,foot,k,w);(R.bild||(R.bild={}))[side]={f:[foot.x,foot.y],k:[k.x,k.y],w};return w};
 Y.hands=(m,o,wa,sh)=>{const hin=(p,z)=>({x:zw(p.x,z[0],hw),y:zw(p.y,z[1],hw)}),A=H?H.hands(hin(m,V.m),hin(o,V.o),wa,sh)||{m,o,a:wa}:{m,o,a:wa},aus={m:null,o:null,a:extra&&extra.w!=null?A.a+Math.atan2(Math.sin(extra.w-A.a),Math.cos(extra.w-A.a))*g:A.a};
  for(const[n,s,z,h]of[['m','r',V.m,A.m],['o','l',V.o,A.o]]){let x=zw(h.x,z[0],g),y=zw(h.y,z[1],g);const r=sh[s],dx=x-r.x,dy=y-r.y,d=Math.hypot(dx,dy);if(d>ARM){x=r.x+dx/d*ARM;y=r.y+dy/d*ARM}aus[n]={x,y}}
  const B=R.bild||(R.bild={});B.m=[aus.m.x,aus.m.y];B.o=[aus.o.x,aus.o.y];B.a=aus.a/* FS19 */;B.t=Y.neigt;B.vor=Y.vor;B.k=[Y.hx,Y.hy];if(extra&&extra.hands)extra.hands(aus);return aus};
 {const l0=Y.lift,x0=Y.tx;Y.lift=x=>{const v=l0(x);(R.bild||(R.bild={})).ty=v;return v};Y.tx=x=>{const v=x0(x);(R.bild||(R.bild={})).tx=v;return v}}
 R.g=g;R.zeit=R.time;R.flach=V.flach;return Y}

// Kriechen mit verlorenem Bein: je Weg eine Hand nach der anderen
const ZUG=24;
function kriecher(a,R,time){const dt=kl(time-R.time,0,.15);R.time=time;const sc=(a.g.height||180)/180*1.14,d=R.px==null?0:Math.min(9,Math.hypot(a.x-R.px,a.y-R.py)/sc);R.px=a.x;R.py=a.y;R.strecke=(R.strecke||0)+d;const u=(R.strecke/ZUG)%1,b=Math.sin(time*3.6+(a.seed||0));
 // v: 0 bis 1 vorn nach hinten (Hand liegt), dann schnell wieder vor
 const greif=v=>{v=(v+1)%1;return v<.62?v/.62:1-sanft((v-.62)/.38)},A=greif(u),B=greif(u+.5),P={s:1,dt:-.13+.02*Math.sin(u*6.283),l:1+b*.4,k:[-1,-2],r:zp([10,0],[17,-12],1-A),f:zp([-4,1],[6,-9],1-B),R:[0,0],F:[0,0],zeh:[.8,.9],m:zp([19,-73],[21,-52],A),o:zp([-4,-75],[-4,-60],B)};
 R.k=kl((R.k??(R.ausLage?1:0))+(a.wind>0||a.swing>0||a.pendingStrike||a.block||a.guardTime>0||a.hit>0?-dt/.16:dt/.45),0,1);return stellung(P,{s:1,lie:LIEGT,atem:b,tief:.5})}

// ══════ Welcher Fall? ══════
const aus={fehler:null},rufe=F0.pose,ab=e=>{aus.fehler=e;console.error('FS13 abgeschaltet:',e)};
const fremd=a=>a.fallFxOff||a.rex||a.hahn||a.lion||a.draggedBy||a.grabbedBy||a.splitPiece||a.g.bisected||a.neckFinishTimer>0||a.rearFinish||a.lift||a.lieWarp;
// Was er tut, und wie hoch er dabei liegt
function mit(a,R,time,liegt){const vor=R.time,erst=R.erst49===undefined;R.erst49=0;const o=lebt(a,R,time,liegt);o.hoch=hebe(a,R,kl(time-vor,0,.15),erst&&liegt&&!DA.has(a));return o}
// Liegt ein Toter schon ganz? Vorher gehört er todes-fx.js
const ruht=a=>{if(a.finishReaction!==undefined&&!(M.rearFollowPose&&M.rearFollowPose(a.finishReaction).fall>=.999))return false;const D=M.deathFx;if(!D||!D.on||!D.rec)return true;const r=D.rec.get(a.id);return!r||r.wasDown||!r.ph||!r.ph.stand&&!r.ph.kneel&&(r.ph.lying||D.fall(a)>=.92)};
F0.pose=function(a,time){const H=rufe.call(this,a,time);if(aus.fehler||!F0.active||!a||!a.g||!a.g.body)return H;
 try{const st=F0.state(a);let R=VON.get(a);
  /* FS19: Mit nur einem Bein ist er nie aufgestanden. Trifft es ihn im Kriechen oder Hochkommen, sackt er aus dieser Lage zusammen (den Übergang macht aufstehen.js), statt noch einmal aus dem Stand zu fallen */
  if(a.down||a.g.dead){if(R&&R.bild&&!R.sack&&(R.kriecht||R.kr)&&time-R.zeit<.1&&time>=R.zeit&&!fremd(a)){R.sack=true;R.kriecht=false;R.kr=null;R.ein=1;R.lagSeit=null}if(R&&R.sack&&!fremd(a)){R.p=null;return paket(a,R,stellung(R.P,mit(a,R,time,true)),1,null)}}
  if(a.state==='crawl'&&!a.g.dead&&!a.down&&!st){if(fremd(a)||!lahmBein(a.g.body))return H;if(!R||!R.kriecht){const vor=R&&time-R.zeit<.3;R=neu(a,time,'');R.kriecht=true;R.ausLage=!!vor}const V=kriecher(a,R,time);if(!R.k)return H;const Y=paket(a,R,V,sanft(R.k),null,{w:-V.t-.12});Y.hold=true;return Y}
  if(st&&st.kind==='fall'){if(fremd(a))return H;const alt=R&&!R.kriecht&&R.p!=null&&st.p>=R.p-.05&&time-R.time<.5&&time>=R.time;if(!alt)R=neu(a,time,(N.fallen&&N.fallen.von(a)||{}).art||(st.limp?'schlaff':''));R.p=st.p;const o=mit(a,R,time,false),V=stellung(R.P,o),g=sanft((st.p-AB)/(1-AB));R.ganz=true;return H?paket(a,R,V,g,H):H}
  if(st&&st.kind==='rise'){// beginnt genau so, wie er zuletzt gemalt wurde
   if(!R||!R.bild||!H||fremd(a))return H;const b=R.bild;R.p=null;if(lahmBein(a.g.body)){const V=stellung(R.P,Object.assign(lebt(a,R,time,true),{hoch:R.hoch})),K=kriecher(a,R.kr||(R.kr={time}),time),u=sanft((st.p-.35)/.6),q=(x,y)=>zp(x,y,u);const W=Object.assign({},V,{t:zw(V.t,K.t,u)});{W.X=lage(...q(V.H,K.H),W.t);W.l=zw(V.l,K.l,u);W.k=q(V.k,K.k);W.m=q(V.m,K.m);W.o=q(V.o,K.o);for(const n of['r','f']){W[n]=knie(HUEFT[n],q(V[n].f,K[n].f));W[n].w=zw(V[n].w,K[n].w,u)}}const Y=paket(a,R,W,1,null);Y.hold=st.p>.6;return Y}/* mit einem Bein kommt er nicht hoch, er geht gleich ins Kriechen über */
   const sk=1-sanft(st.p/F0.P.blendIn);R.time=time;if(!(sk>0)||time-R.zeit>1.5||b.ty==null)return H;const Y=Object.create(H),m=(n,z)=>x=>zw(H[n](x),z,sk);Y.lift=m('lift',b.ty);Y.tx=m('tx',b.tx);Y.tilt=m('tilt',b.t);Y.hx=zw(H.hx,b.k[0],sk);Y.hy=zw(H.hy,b.k[1],sk);Y.fs13=sk;return Y}
  const liegt=st&&st.kind==='lie'||!st&&(a.down||a.g.dead);if(!liegt||fremd(a)||a.g.dead&&!ruht(a))return H;
  const zuerst=!R||R.kriecht;if(zuerst||R.s!==seite(a)){R=neu(a,time,'');R.ein=DA.has(a)?0:1}
  R.p=null;const dt=kl(time-R.time,0,.15),V=stellung(R.P,mit(a,R,time,true));if(R.ein<1){R.ein=Math.min(1,R.ein+dt/.45)}
  // Beim Liegen im Sturz merkt sich sturz-fx.js die Haltung für das Aufstehen
  return paket(a,R,V,sanft(R.ein),null,H&&H.C?{leg:(s,h,f,k,w)=>H.leg(s,h,f,k,w),hands:o=>{H.lean(R.bild.vor||0);H.hands(o.m,o.o,o.a)}}:null)
 }catch(e){ab(e);return H}};

// ══════ Schatten auf dem Sand ══════ ein Strich unter Rumpf und Kopf, einer unter den Beinen und Händen. Was in der Luft ist (gebeugtes Knie), wirft ihn auf den Boden darunter
function schatten(a,P){const R=VON.get(a);if(!R||!R.bild||!(R.g>.05)||R.bild.ty==null||!R.bild.r||!R.bild.l||P.time-R.zeit>.3)return;const c=P.ctx,B=c.istEbenen&&c.basis;if(!B||!(a.fallTimer>0||a.down||a.g.dead||a.state==='crawl'))return;const b=R.bild,L=b.l;
 const sy=(a.g.height||180)/180*1.14,sx=sy*kl(.85+(a.g.weight||80)/420,.98,1.18)*(a.g.statureWide||1)*P.facing,C=Math.cos(b.t),S=Math.sin(b.t),hinten=b.t<0,h=R.hoch,am=y=>h?y<-30?h.h+(h.b-h.h)*(-30-y)/20:h.h:0,pkt=(p,tief,u=am(p[1]))=>{const x=hinten&&!R.flach?Math.min(p[0],tief):p[0];return[a.x+(b.tx+C*x-S*p[1])*sx,a.y+(b.ty+S*x+C*p[1]+2.6+u)*sy]},fuss=n=>h?h[n]:0,kn=n=>h?(h.h+h[n])/2:0;
 const strich=(W,breit,farbe)=>{c.beginPath();for(const w of W){c.moveTo(w[0][0],w[0][1]);for(let i=1;i<w.length;i++)c.lineTo(w[i][0],w[i][1])}c.lineWidth=breit*sy;c.strokeStyle=farbe;c.stroke()},war=c.T&&c.T.n,f=a.g.body;
 c.save();c.setTransform(B[0],B[1],B[2],B[3],B[4],B[5]);c.globalAlpha=R.g;c.lineCap='round';c.lineJoin='round';if(war)c.teil('boden');const l=b.vor||0;
 strich([[pkt([0,-28],-1),pkt([l,-48],-1),pkt([l+1,-62],0)]],15,'#1c150c3a');const G=[];if(!f.rt.missing)G.push([pkt(HUEFT.r,-3),pkt(b.r.k,-4,kn('r')),...(f.rsh.missing?[]:[pkt(b.r.f,-2,fuss('r'))])]);if(!f.lt.missing)G.push([pkt(HUEFT.f,-6),pkt(L.k,-6,kn('f')),...(f.lsh.missing?[]:[pkt(L.f,-6,fuss('f'))])]);if(G.length)strich(G,6.5,'#1c150c3a');
 if(h&&war&&Math.max(h.h,h.b)>2){/* FS49: und einer auf dem, der darunter liegt */c.teil('hinten');strich([[pkt([0,-28],-1,1.5),pkt([l,-48],-1,1.5),pkt([l+1,-60],0,1.5)]],17,'#1c150c48')}
 if(war)c.teil(war);c.restore()}
{const d0=M.figureDecor;M.figureDecor=function(a,P){const r=d0&&d0.apply(this,arguments);if(P&&P.layer==='front'&&!P.portrait&&a&&a.g&&!aus.fehler&&M.s.battle)try{if(a.fallTimer>0||a.down||a.g.dead||a.state==='crawl'){if(NEU49)neigung(a,P);schatten(a,P)}else if(NEIG.has(a)){if(a.state==='rising')neigung(a,P);else NEIG.delete(a)}DA.add(a)}catch(e){ab(e)}return r}}

// ══════ Wer liegt oben? ══════ Der später Gefallene, als Ganzes. +1: a über b
function ueber(a,b,d){for(const x of d<0?[a,b]:[b,a])if(!NR.has(x))NR.set(x,++zaehler);return NR.get(a)>NR.get(b)?1:-1}
// Fallen zwei im selben Augenblick, bleibt oben, wer schon vorher vorn lag (v: +1 = a, −1 = b), sonst tauschten sie sichtbar den Platz
function zugleich(a,b,v){if(!v||!WANN.has(a)||!WANN.has(b)||Math.abs(WANN.get(a)-WANN.get(b))>.05||ueber(a,b,0)===v)return;const n=NR.get(a);NR.set(a,NR.get(b));NR.set(b,n)}
// Bewegt er sich gerade sichtbar? Dann malt arena.js ihn in jedem Bild, sonst genügt das Zwischenbild achtmal je Sekunde
const regt=a=>{const R=VON.get(a);return!!R&&!aus.fehler&&!R.kriecht&&rutscht(a,R)/* FS49 */||!!R&&!a.g.dead&&!aus.fehler&&(R.krumm>.02||R.zug>.02||R.ein<1||!!N.angst?.regt(a)/* FS38 */)};
N.liegen={umgedreht,wende,kenn,ring,hoehe:a=>VON.get(a)?.hoch||null/* FS49 */,zuletzt:a=>NR.set(a,++zaehler)/* FS14: sackt er beim Aufstehen zusammen, liegt er obenauf */,regt,HALTUNG,NAMEN,WAHL,ORT,KRIECH,waehle,stellung,knie,wunde,ueber,zugleich,aus,wunsch:null,tut:null/* beide nur für tools/fs-liegen.cjs */,von:a=>VON.get(a)};
})();
