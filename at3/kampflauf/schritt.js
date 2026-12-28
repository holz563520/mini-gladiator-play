// WAS DIE DATEI TUT: FS17 (NATUERLICH_FAHRPLAN.md): Kampfschritt nah am Gegner: Belauern in kleinen Gleitschritten, echter Seitschritt, Kreisen, rückwärts mit tastendem Fuß, Antäuschen, je Waffe eine eigene Haltung. Nur Bild, seit FS19 eingeschaltet, aus mit ?fs17=0.
// Weiter weg geht er wie in gehen.js (FS16), ab NAH übernimmt der Bewegungskern (natur/kern.js) mit diesen Schritten. Arme und Rumpf kommen aus der laufenden Bewegung dort (Fäuste FS5, Gladius und Langschwert FS20, Äxte FS23, Speer und Dreizack FS25, Zweihandschwert FS22, Keule, Streitkolben und Hammer FS24), für alle anderen Waffen aus HALTUNG.
// · Füße (plan): kein Takt nach der Uhr, sondern echte Schritte. Ein stehender Fuß bleibt auf seinem Fleck im Feld. Hängt er weit genug zurück, hebt er sich knapp vom Boden und setzt dort auf, wo der Mann gleich steht. Immer nur einer, der in Laufrichtung zuerst,
//   der andere zieht nach. Darum kreuzen sich die Beine nie, und zur Seite geht es wirklich zur Seite. Rückwärts sucht der Ballen erst den Boden (tastet), dann kommt die Ferse herunter und zuletzt das Gewicht.
// · Beine (bein): räumlich gerechnet (Ober- und Unterschenkel je 16), weil der Fuß beim Seitschritt vor oder hinter dem Mann steht. tief(): so tief muss der Körper, damit beide Beine reichen.
// · Antäuschen (finte): kurzes Zucken aus Schulter, Hand und vorderem Fuß, nur in Pausen, aus eigenem Darstellungszufall. Kommt ein Schlag, gehört der Körper sofort wieder diesem.
// · Gang des Manns (FS52, aus mit ?fs52=0): O.G und haltung() lesen K.manier.schrittart (gang.js). Müde schleifen die Füße und lassen die Waffe sinken, Gepanzerte setzen schwer auf, Dicke wälzen sich breitbeinig, Blutende treten daneben, Lahme ziehen ein Bein nach.
// Anschluss im Kern: S.tr = Stand der Schritte je Mann (lage), haltung(z, P, tr) färbt die Grundhaltungen. Liest nur. Kein Kampfzufall, kein Feld am Kämpfer, nichts im Spielstand. Alle Zahlen sind Vorschläge (Regel 11).
(function(K){'use strict';
// NAH: Abstand zum Gegner (Figur 180 cm), in dem aus dem Gehen der Kampfschritt wird. AB: Tempo, ab dem geschritten wird [an, aus]. SCHWUNG: Dauer eines Schritts [stehend, weniger je Tempo, mindestens]. PAUSE: beide Füße am Boden [nach dem ersten Fuß, nach dem zweiten, weniger je Tempo].
// WEIT: so weit setzt der Fuß vor seinen Platz [mindestens, höchstens], zur Seite nur SEIT davon. HUB: Höhe des gleitenden Fußes [fest, je Punkt Weg]. TASTEN: ab diesem Anteil des Schritts sucht der Fuß rückwärts den Boden.
var S={an:true,NAH:[115,150],AB:[3.5,1.5],SCHWUNG:[.235,.0011,.15],PAUSE:[.015,.12,.0018],WEIT:[2.8,8],SEIT:.8,HUB:[.7,.09],TASTEN:.66,FINTE:{takt:1.8,oft:[.4,.65],dauer:.52},fehler:null};
var BEIN=31.5,M=null,N=null;
function kl(x,u,o){return x<u?u:x>o?o:x}
function sanft(x){x=kl(x,0,1);return x*x*(3-2*x)}
function zw(a,b,k){return a+(b-a)*k}

// ── Wie nah ist der nächste Gegner? ── 1 = Kampfschritt, 0 = gewöhnliches Gehen
function nah(a){var b=S.an&&M&&N&&M.s&&M.s.battle,i,x,d=1e9;if(!b||!b.actors)return 0;var rs=Math.max(.3,a.renderScale||1);for(i=0;i<b.actors.length;i++){x=b.actors[i];if(x.team===a.team||x.down||x.g&&x.g.dead)continue;d=Math.min(d,Math.hypot(x.x-a.x,x.y-a.y))}return 1-sanft((d/rs-S.NAH[0])/(S.NAH[1]-S.NAH[0]))}

// ── Schritte ── Alles in Feldpunkten. O = {t, dt, X, Y Mitte des Manns, m Punkte je Figurenmaß, r, l: Platz des Fußes neben der Mitte, wo {r, l}: zuletzt gemalt, vor: Blick [x, y], s Könner 0 bis 1}
function fuss(F){return{x:F.x,y:F.y,hub:F.hub,zehe:F.zehe,seit:F.seit,dauer:F.dauer,vx:F.vx,vy:F.vy,ab:F.ab||null/* FS52: Fehltritt */}}
function wuerfel(n,s){var x=Math.sin(n*127.1+s*311.7)*43758.5453;return x-Math.floor(x)}
function plan(alt,O){var T,i,n,F,t=O.t,m=O.m,G=O.G||null/* FS52 */;
 if(alt&&alt.r)T={r:fuss(alt.r),l:fuss(alt.l),vx:alt.vx,vy:alt.vy,ruh:alt.ruh,tritt:alt.tritt};
 else{T={r:null,l:null,vx:O.vx||0,vy:O.vy||0,ruh:t};['r','l'].forEach(function(n){var w=O.wo[n];T[n]={x:w[0],y:w[1],hub:0,zehe:0,seit:-1,dauer:1,vx:0,vy:0}})}
 if(alt&&alt.r&&O.dt>0){var g=1-Math.exp(-14*O.dt);T.vx+=(O.vx-T.vx)*g;T.vy+=(O.vy-T.vy)*g}
 var v=Math.hypot(T.vx,T.vy),u=v/m,rx=v>.01?T.vx/v:0,ry=v>.01?T.vy/v:0,hin=rx*O.vor[0]+ry*O.vor[1],quer=Math.abs(ry)*(1-Math.abs(hin)*.5),
  sw=kl(S.SCHWUNG[0]-S.SCHWUNG[1]*u,S.SCHWUNG[2],1)*zw(.92,1.04,O.s)*(1+.18*sanft((-hin-.2)/.5)*sanft((45-u)/25))*(G?zw(1,G.dauer,sanft((60-u)/30)):1),p2=(G?G.pause:1)*Math.max(.01,S.PAUSE[1]-S.PAUSE[2]*u),
  h=kl(u*(sw+S.PAUSE[0]+p2)/2,S.WEIT[0],S.WEIT[1])*zw(1,S.SEIT,quer)*sanft(u/7)*(G?zw(1,G.weit,sanft((60-u)/30)):1),ab=u<5?3.2:Math.max(2.4,.85*h),
  erst=O.r[0]*rx+O.r[1]*ry>=O.l[0]*rx+O.l[1]*ry-m?'r':'l';      // dieser Fuß geht voran
 function ziel(n,rest){var q=T[n].ab,f=G?1-.45*G.schlepp*kr(n):1;return[O.X+O[n][0]+T.vx*rest+rx*h*m*f+(q?q[0]*m:0),O.Y+O[n][1]+T.vy*rest+ry*h*m*f+(q?q[1]*m:0)]}
 // FS52: Ist das der kranke Fuß? Er bleibt kurz am Boden: Das gesunde Bein eilt, das kranke kommt langsam und flach nach
 function kr(n){return G&&G.lahm&&(G.lahm>0)===(n==='r')?Math.abs(G.lahm):0}
 // Laufende Schritte
 for(i=0;i<2;i++){n=i?'l':'r';F=T[n];F.hub=0;if(F.seit<0){F.zehe=stand(n,F);continue}
  var p=(t-F.seit)/F.dauer;if(p>=1){var z=ziel(n,0);F.x=z[0];F.y=z[1];F.vx=F.x;F.vy=F.y;F.seit=-1;T.tritt=t;T.ruh=t+(n===erst?S.PAUSE[0]:p2);F.zehe=stand(n,F)}else schwebt(n,F,p)}
 // Wer ist dran?
 var frei=T.r.seit<0&&T.l.seit<0,best=null,b=0;
 for(i=0;i<2;i++){n=i?'l':'r';F=T[n];if(F.seit>=0)continue;var dx=(F.x-O.X-O[n][0])/m-(F.ab?F.ab[0]:0),dy=(F.y-O.Y-O[n][1])/m-(F.ab?F.ab[1]:0),rueck=-(dx*rx+dy*ry),q=u<5?Math.hypot(dx,dy):Math.max(rueck,Math.abs(dx*ry-dy*rx)-3),A=T[n==='r'?'l':'r'],muss=q>15&&(A.seit<0||(t-A.seit)/A.dauer>.55);
  if((frei&&t>=T.ruh&&q>ab||muss)&&q+(n===erst?.6:0)>b){b=q+(n===erst?.6:0);best=n}}
 if(best){F=T[best];F.seit=t;F.dauer=sw;F.ab=null;if(G){var L=Math.abs(G.lahm);if(L)F.dauer=Math.max(S.SCHWUNG[2]*.9,sw*(kr(best)?1+.16*L+.14*G.schlepp:1-.22*L));if(G.blut>.02){var w1=wuerfel(t,G.eigen),w2=wuerfel(t,G.eigen+3);F.ab=[(w1-.5)*5*G.blut,(w2-.5)*3.4*G.blut];F.dauer*=1+.3*G.blut*(w2-.4)}}F.vx=F.x;F.vy=F.y}
 T.u=u;T.hin=hin;T.quer=quer;return T;
 // In der Luft: flach über den Sand. Rückwärts ist er schon früh da, tippt mit dem Ballen auf, rückt noch ein Stück und setzt sich erst dann
 function schwebt(n,F,p){var z=ziel(n,F.dauer*(1-p)),r=sanft((-hin-.15)/.5),k=S.TASTEN,e=sanft(p),e2=p<k?1.07*sanft(p/k):1.07-.07*sanft((p-k)/(1-k)),w=zw(e,e2,r),d=Math.hypot(z[0]-F.vx,z[1]-F.vy)/m,hub=(S.HUB[0]+S.HUB[1]*Math.min(d,16))*zw(2.1,.9,O.s)*(G?G.hub*(1-.75*G.schlepp*kr(n)):1),
   bogen=Math.sin(Math.PI*p),tast=p<k?Math.sin(Math.PI*p/k):.32*Math.sin(Math.PI*(p-k)/(1-k));F.x=F.vx+(z[0]-F.vx)*w;F.y=F.vy+(z[1]-F.vy)*w;F.hub=hub*zw(bogen,tast,r);
   F.zehe=zw(zw(.24*(1-p)*bogen*1.6-.12*sanft(p*2-.8)*bogen,.1*bogen,quer),.36*sanft(p*3),r)+(G?(G.toe+.3*G.schlepp*kr(n))*bogen:0)}
 // Am Boden: Ferse kommt nach dem Tasten herunter; kurz vor dem nächsten Schritt löst sie sich, wenn es vorwärts geht
 function stand(n,F){var dx=((F.x-O.X-O[n][0])*rx+(F.y-O.Y-O[n][1])*ry)/m;if(!(u>4)||!(h>.1))return 0;var q=kl((1-dx/h)/2,0,1);return hin<0?zw(0,.36,sanft((-hin-.15)/.5))*(1-sanft(q/.32)):.3*sanft((q-.55)/.45)*sanft((hin-.1)/.5)}}

// ── Stand je Mann ── wird vom Kern in jedem Bild gerufen: V, B = sein voriger und jetziger Stand, c = Maße. Gibt tr zurück: ab geglätteter Abstand, g Gewicht (+1 über dem vorderen Fuß), r und l nur, wenn wirklich geschritten wird
function lage(V,B,c,z,P,D){var alt=V.gut&&V.tr||null,t=B.t,dt=V.gut?t-V.t:0,a=z.a,rs=Math.max(.3,a.renderScale||1),v=(a.moveSpeed||0)/rs,T=null,s=z.koennen?z.koennen.r.s:.5;
 // Rumpf und Grundhaltung: nur sie; ein Schlag bekommt die Schritte nur, wenn er dabei wirklich geht (sonst stehen die Füße wie in seiner Datei)
 if(P&&P.r&&P.f&&v>(alt&&alt.r?S.AB[1]:S.AB[0])&&((D.rang||0)<=0||B.geht)&&!D.beine&&!P.beine/* FS15 */){var m=c.sy,H=function(q){return[q[0]*c.fx*c.sx,q[0]*c.fy*c.sy]},O={t:t,dt:dt,X:c.X,Y:c.Y,m:m,r:H(P.r),l:H(P.f),vor:[Math.cos(B.ang),Math.sin(B.ang)],s:s,vx:0,vy:0,wo:null,G:K.manier&&K.manier.schrittart?K.manier.schrittart(a,t):null/* FS52 */};
  if(dt>0&&dt<.25){O.vx=(c.X-c.VX)/dt;O.vy=(c.Y-c.VY)/dt;var w=Math.hypot(O.vx,O.vy),x=140*m;if(w>x){O.vx*=x/w;O.vy*=x/w}}
  if(!(alt&&alt.r)){var wo=function(sd,i,h){var F=V.gut&&V.fuss[sd];if(F&&!(F.seit>=0)/* FS19: mitten im Schritt steht dort noch, wo er abgehoben hat; dann gilt der gemalte Fuß */&&V.facing===B.facing)return[F.x,F.y];if(V.gut&&V.da&1<<i&&V.facing===B.facing)return[c.VX+V.p[i]*c.sx,c.VY+V.p[i+1]*c.sy];return[c.X+h[0],c.Y+h[1]]};O.wo={r:wo('r',7,O.r),l:wo('l',10,O.l)}}
  T=plan(alt,O)}
 if(!T)T={r:null,l:null,u:0,hin:0,quer:0,tritt:alt?alt.tritt:undefined};
 var soll=T.r?(T.r.seit>=0?-1:T.l.seit>=0?1:.25*T.hin):0,g=1-Math.exp(-13*dt);T.g0=alt?alt.g0+(soll-alt.g0)*g:0;T.g=alt?alt.g+(T.g0-alt.g)*g:0;
 T.k=alt?alt.k+((T.r?1:0)-alt.k)*(1-Math.exp(-7*dt)):T.r?1:0;var ab=Math.min(z.abstand,220);T.ab=alt?alt.ab+(ab-alt.ab)*(1-Math.exp(-11*dt)):ab;T.vor=alt?alt.vor+(T.hin*(1-T.quer)-alt.vor)*(1-Math.exp(-8*dt)):T.hin;return T}
// Umgedreht: Was der vordere Fuß war, ist jetzt der hintere. Beide bleiben auf ihrem Fleck
function gedreht(T){return Object.assign({},T,{r:T.l,l:T.r,g:-T.g,g0:-T.g0})}

// ── Antäuschen ── Jeder hat seinen eigenen Takt. Ob, was und wann, kommt aus dem Darstellungszufall; nur wenn gerade keiner zuschlägt
var FINTEN=new WeakMap();
function schlaegt(x){return!!x&&(x.wind>0||x.swing>0||!!x.pendingStrike||x.kickTimer>0||x.shieldBashTimer>0)}
function finte(z){var a=z.a,F=S.FINTE,t=z.t,q=FINTEN.get(a),s=z.koennen?z.koennen.r.s:.5,mut=z.mut==null?50:z.mut;if(q&&(t<q.t-1e-9||t-q.t>.5))q=null;if(!q)FINTEN.set(a,q={t:t,ab:-9,art:0,aus:0,letzt:Math.floor(t/F.takt+z.wurf(41))});
 var u=t/F.takt+z.wurf(41),i=Math.floor(u),g=a.target!=null&&M.s.battle.actors.find(function(x){return x.id===(a.target.id||a.target)}),reich=Math.max(58,(z.w.range||40)*1.05+14),
  frei=!schlaegt(a)&&!schlaegt(g)&&!(a.block||a.guardTime>0||a.warCry>0||a.hit>0)&&g&&!g.down&&!(g.g&&g.g.dead)&&!(g.fallTimer>0)&&!(z.schlag&&z.schlag.nach<.4)&&!(z.treffer&&z.treffer.seit<.7)&&z.abstand>44&&z.abstand<reich+34&&!z.w.ammo;
 if(i!==q.letzt){q.letzt=i;if(S.immer||frei&&z.wurf(i*13+7)<zw(F.oft[0],F.oft[1],s)*(mut<35?.4:1)){q.ab=t;q.art=Math.floor(z.wurf(i*13+9)*3);q.aus=0}}
 if(!frei&&!S.immer)q.aus=Math.min(1,q.aus+Math.max(0,t-q.t)*14);q.t=t;var d=(t-q.ab)/F.dauer;if(!(d>=0&&d<1)||q.aus>=1)return null;
 return{art:S.nur!=null?S.nur:q.art,k:sanft(d/.26)*(1-sanft((d-.4)/.6))*(1-q.aus)*zw(1.1,.9,s)}}

// ── Färbung der Grundhaltung ── Gewicht über dem Standfuß, tiefer im Schritt, Vorlage nach Laufrichtung, Antäuschen. Nur für Bewegungen mit Rang 0 und darunter
function plus(a,x,y){return[a[0]+x,a[1]+y].concat(a.slice(2))}
function haltung(z,P,T){T=T||{k:0,g:0,vor:0,ab:Math.min(z.abstand,220)};var s=z.koennen?z.koennen.r.s:.5,k=T.k,g=T.g*k,p=Object.assign({},P),f,q;
 if(k>.01){p.t=P.t+k*(1.1+.9*s)+.5*Math.abs(g);p.x=(P.x||0)+1.7*g;p.l=(P.l||0)+k*(T.vor>0?1.5*T.vor:zw(2.6,.6,s)*T.vor)+.7*g;p.n=(P.n||0)+.012*g;if(P.k)p.k=[P.k[0]-.012*g,P.k[1]+.4*g,P.k[2]];if(P.m)p.m=plus(P.m,1.1*g+k*T.vor*.8,.5*Math.abs(g));if(P.o)p.o=plus(P.o,.6*g+k*T.vor*.8,.4*Math.abs(g))}
 if(K.manier&&K.manier.schrittart)art(z,p,T,k,g);/* FS52 */
 if(P.m&&(f=finte(z))){q=f.k;// 0 = Stoß andeuten, 1 = Schulter und Ausfallschritt, 2 = Waffe zuckt hoch
  var L=N.kern.spitze?N.kern.spitze(z.w):0,hd=z.w.hand==='l'&&!z.w.twoHand?p.o:p.m,luft=kl((T.ab-15-(p.x||0)-(hd?hd[0]:0)-Math.cos(p.w||0)*L)/15,0,1);      // ist kein Platz, bleibt die Klinge zurück und nur der Körper zuckt
  if(z.w.id==='fist')luft=kl((T.ab-46)/12,.25,1);
  p.t+=2.6*q;p.l=(p.l||0)+(f.art===2?2:5)*q;p.x=(p.x||0)+(f.art===1?5:3)*q;if(p.r)p.r=[p.r[0]+(f.art===1?9:6)*q,p.r[1],p.r[2]];if(p.f)p.f=[p.f[0],p.f[1],p.f[2]+.28*q];if(p.k)p.k=[p.k[0]-.05*q,p.k[1]+.8*q,p.k[2]+.5*q];
  if(p.m&&!z.w.twoHand){p.m=plus(p.m,(f.art===0?13*luft:f.art===1?3*luft:0)*q,(f.art===2?-10:-2.5)*q);if(p.o)p.o=plus(p.o,-2*q,1*q)}else if(p.m&&p.o){var y=(f.art===2?-5:-1)*q,x=(f.art===0?9*luft:2*luft)*q;p.m=plus(p.m,x,y);p.o=plus(p.o,x,y)}
  if(p.w!==undefined&&z.w.id!=='fist')p.w+=(f.art===0?.75*luft*Math.max(0,-p.w):f.art===2?-.3:.08)*q}
 return spitze(z,p,T)}
// FS52: Der Mann hinter dem Schritt. Er wälzt oder schleppt sein Gewicht, sackt beim Aufsetzen ein, steht breiter, die Hände sinken. Vor einem Schlag und im Treffer ist alles weg (G.frei, wie der Atem in gang.js)
function art(z,p,T,k,g){var G=K.manier.schrittart(z.a,z.t);if(!G)return;var f=G.frei,x=T.tritt===undefined?9:(z.t-T.tritt)/.26,auf=x<1?Math.sin(Math.PI*Math.sqrt(Math.max(0,x))):0,L=Math.abs(G.lahm),kg=G.lahm>0?Math.max(0,g):Math.max(0,-g);
 if(p.r)p.r=[p.r[0]*G.breit,p.r[1],p.r[2]];if(p.f)p.f=[p.f[0]*G.breit,p.f[1],p.f[2]];
 p.t+=f*(k*auf*G.sack+1.4*L*kg*(1-.4*G.schlepp));p.x=(p.x||0)+f*G.wiege*2.1*g;p.n=(p.n||0)+f*(G.wiege*.034*g*(1-.45*G.ruest)+.02*L*kg);p.l=(p.l||0)+f*(G.wiege*.9*g+1.8*L*kg);
 if(p.k)p.k=[p.k[0]+f*(.03*k*auf*G.ruest+.04*G.muede),p.k[1],p.k[2]+f*(k*auf*.35*G.sack+1.1*L*kg)];
 if(p.m&&p.o){var q=f*G.sinkt,y=4.2*q,st=p.g!==undefined||z.w.sprite===1||z.w.sprite===5;p.m=plus(p.m,-.8*q,y);p.o=plus(p.o,-.8*q,z.w.twoHand?y:.75*y);
  if(p.w!==undefined&&z.w.id!=='fist'&&!st){p.w+=.26*q;if(z.w.twoHand)p.o=griff(p.m,p.w)}}}
// Die Waffe steckt nie im Gegner: Steht er zu nah, zieht er sie erst zurück, dann stellt er sie steiler
function spitze(z,p,T){if(p.g!==undefined&&z.w.id==='halberd')return N.hellebarde.halte(p,z);/* FS26: Abstand halten mit dem Schaft in den Händen */var L=N.kern.spitze?N.kern.spitze(z.w):0,links=z.w.hand==='l',h=links?p.o:p.m;if(!L||!h||p.w===undefined||!z.ks)return p;var max=T.ab-13-(p.x||0),v=h[0]+Math.cos(p.w)*L-max;if(!(v>0))return p;
 var zu=Math.min(v,Math.max(0,h[0]-5)*(z.w.twoHand?.5:.7)),w=p.w,x=h[0]-zu,c=(max-x)/L;if(Math.cos(w)>c)w=-Math.max(Math.acos(kl(c,.12,1)),Math.abs(Math.min(0,w)));
 // … und bleibt dabei neben dem eigenen Gesicht
 var kx=(p.l||0)+1-x,ky=-66-h[1],e=Math.hypot(kx,ky);if(e>13)w=Math.max(w,Math.atan2(ky,kx)+Math.asin(13/e));
 var n=[x,h[1]].concat(h.slice(2)),o=links?p.m:p.o;if(z.w.twoHand&&o)o=griff(n,w);return Object.assign({},p,{w:w},links?{o:n,m:o}:{m:n,o:o})}

// ── Je Waffe eine Haltung ── wie in kern.js: t tiefer, l Vorlage, n Neigung, x Hüfte, r und f Füße, m Waffenhand, o andere Hand (mit Schild: os), k Kopf, w Winkel der Waffe (0 nach vorn, negativ nach oben)
var HALTUNG={
 // Dolch: tief und lauernd, die Klinge zurückgehalten, die freie Hand tastet nach dem Gegner
 dagger:{t:6.5,l:6,n:.02,x:0,r:[12,0,0],f:[-11,0,.2],m:[14,-41],o:[22,-54],os:[19,-53],k:[-.03,.4,1],w:-.3},
 // Kurzschwert: eng hinter dem Schild, Spitze auf den Bauch
 short:{t:4.5,l:4,n:.01,x:0,r:[11,0,0],f:[-10,0,.1],m:[13,-42],o:[14,-51],os:[16,-52],k:[-.02,0,.6],w:-.34},
 // Zweihandschwert: breiter Stand, die Hände vor dem Leib, die lange Klinge steil vor der Schulter
 greatsword:{t:5,l:1,n:-.01,x:-1,r:[13,0,0],f:[-13,0,.08],m:[18,-44],k:[0,0,.3],w:-1},
 // Axt: seitlich, zum Hieb bereit auf Schulterhöhe
 axe:{t:4,l:1.5,n:-.01,x:-1,r:[11,0,0],f:[-12,0,.05],m:[17,-49],o:[14,-51],os:[16,-53],k:[.02,-.3,.2],w:-1.15},
 // Doppelaxt: schwer, quer vor dem Leib, das Gewicht hinten
 doubleaxe:{t:5.5,l:2,n:-.01,x:-2,r:[13,0,0],f:[-13,0,0],m:[17,-41],k:[0,0,.6],w:-.8},
 // Keule: grob, der Mann schaukelt, die Waffe hängt halb
 club:{t:3,l:4.5,n:.02,x:0,r:[11,0,0],f:[-10,0,0],m:[19,-41],o:[13,-48],os:[15,-51],k:[-.02,.6,.4],w:-.6},
 // Streitkolben: hinter dem Schild, der Kopf der Waffe neben der Schulter
 mace:{t:4.5,l:2.5,n:0,x:-.5,r:[11,0,0],f:[-11,0,.05],m:[16,-46],o:[14,-51],os:[17,-53],k:[0,0,.5],w:-1.05},
 // Hammer: tief, beide Hände unten, der schwere Kopf schräg nach vorn oben
 hammer:{t:6.5,l:3,n:.01,x:-1.5,r:[14,0,0],f:[-13,0,0],m:[16,-38],k:[0,.2,.8],w:-.68},
 // Speer: weit auseinander, seitlich, die Spitze ruhig auf den Gegner
 spear:{t:4.5,l:1.5,n:0,x:-1,r:[14,0,0],f:[-13,0,.1],m:[9,-43],o:[19,-49],os:[15,-52],k:[0,0,.3],w:-.12},
 // Dreizack: wie der Speer, höher geführt, die freie Hand greift schon nach dem Netz
 trident:{t:4,l:2.5,n:.01,x:-1,r:[13,0,0],f:[-13,0,.12],m:[8,-47],o:[21,-46],os:[15,-52],k:[0,0,.3],w:-.02},
 // Hellebarde: beide Hände am Schaft, Spitze auf Brusthöhe
 halberd:{t:4.5,l:1,n:-.005,x:-1.5,r:[14,0,0],f:[-13,0,.05],m:[15,-42],k:[0,0,.3],w:-.4},
 // Schützen und Werfer: nur Körper und Beine, die Arme gehören der Waffe
 fern:{t:3,l:2,n:0,x:0,r:[10,0,0],f:[-10,0,.08],k:[0,0,0]}},FORM={};
function griff(m,w){return[m[0]-9*Math.cos(w),m[1]-9*Math.sin(w)]}
// Der Anfänger steht schmal und steif, die Waffe sinkt, die andere Hand vergisst er. Der Könner steht breit und tief und hält sie ruhig auf der Linie
function form(w,stufe,schild){var id=w.ammo?'fern':HALTUNG[w.id]?w.id:w.twoHand?'greatsword':'axe',key=id+stufe+(schild?'s':'');if(FORM[key])return FORM[key];var B=HALTUNG[id],s=(stufe-1)/9,b=Math.max(0,.55-s)/.55,q=.64+.5*s,p={t:B.t*zw(.45,1.25,s),l:B.l+1.4*b,n:B.n+.012*b,x:B.x,r:[B.r[0]*q,0,0],f:[B.f[0]*q,0,B.f[2]*zw(.4,1.4,s)],k:[B.k[0]+.05*b,B.k[1]+1.2*b,B.k[2]]};
 if(B.m){p.w=B.w+.3*b;p.m=[B.m[0]+2.5*b,B.m[1]+4.5*b];var o=schild?B.os||B.o:B.o;p.o=o?[o[0]-4*b,o[1]+7*b]:griff(p.m,p.w)}return FORM[key]=p}

function schritthaft(z){var a=z.a,st=a.state;return st==='circle'||st==='retreat'||st==='flank'||z.geht}
function gilt(z){var a=z.a,w=z.w,rs=Math.max(.3,a.renderScale||1),q=z.schlag;if(!S.an||w.id==='fist'||a.target==null||a.surrendered||!z.a.g||(a.moveSpeed||0)/rs>78)return false;
 if(z.abstand>150&&!schritthaft(z)||a.wind>0||a.swing>0||a.pendingStrike||a.warCry>0||a.shoutTimer>0&&a.moveSpeed<2||a.fullDraw||a.reloadTimer>0||a.postKickPose>0||a.stun>0)return false;
 if(q&&(!q.traf||q.rest>0)||z.treffer&&z.treffer.seit<.4)return false;      // Schläge und Treffer dieser Waffen malt noch das heutige Bild (FS21 bis FS30)
 return{key:'b',links:w.hand==='l'&&!w.twoHand}}
function wache(z){var a=z.a,w=z.w,l=z.koennen?z.koennen.eigen:6,s=(l-1)/9,v=z.wurf(1)*6,schwert=N.schwert&&N.schwert.WAFFEN[w.id]&&!w.twoHand,schild=!w.twoHand&&!!(M.usableShield&&M.usableShield(a)),axt=N.axt&&(w.id==='axe'||w.id==='doubleaxe'),zh=N.zweihand&&w.id==='greatsword'/* FS22 */,B=zh?N.zweihand.wache(l):N.kurz&&N.kurz.WAFFEN[w.id]?N.kurz.wacheVon(z)/* FS21 */:schwert?N.schwert.wache(l):axt?N.axt.wache(w.id,l):N.wucht&&N.wucht.SCHLAG[w.id]?N.wucht.wache(w.id,l)/* FS24 */:N.hellebarde&&w.id==='halberd'?N.hellebarde.griffe(N.hellebarde.wache(l),w.hand!=='l'&&z.arm.l&&z.arm.r)/* FS26 */:form(w,l,schild),
  p=N.kern.federn(z.t,v,{takt:zw(1.45,.8,s)*(w.weight>5?.8:1),stark:zw(.95,.45,s),basis:Object.assign({m:[17,-44],o:[13,-51]},B)});
 z.ks=1;if(!B.m||a.block||a.guardTime>0||M.woundCare&&M.woundCare(a)&&M.woundCare(a).holding){delete p.m;delete p.o;delete p.w;return p}
 p.w=B.w+Math.sin(z.t*zw(3.1,1.9,s)+v)*zw(.1,.035,s);if(w.id==='club'||w.id==='trident')p.w+=.05*Math.sin(z.t*2.2+v);if(w.id==='halberd'&&B.g!==undefined);/* FS26: beide Hände stehen schon in p */else if(w.twoHand)p.o=griff(p.m,p.w);return p}

// ── Beine malen ── gerufen aus leg() im Kern: B sein Bild. Hüfte, Knie und Fuß räumlich, dann ins Bild gelegt
function bein(B,side,hip,foot,knee){var n=B.nun,c=B.c,F=n.tr[side],i=side==='r'?7:10,gx=(F.x-c.X)/c.sx,D=(F.y-c.Y)/c.sy,h=B.zuBoden(hip.x,hip.y),dx=gx-h[0],Z=-F.hub-h[1],m=Math.sqrt(Math.max(0,BEIN*BEIN-Z*Z)),q=Math.hypot(dx,D);
 if(q>m){S.kurz=(S.kurz||0)+1;S.fehlt=Math.max(S.fehlt||0,q-m);var u=m/q;dx*=u;gx=h[0]+dx;D*=u;q=m}
 n.fuss[side]={x:c.X+gx*c.sx,y:c.Y+(D-F.hub)*c.sy,seit:-1,hoch:0,dauer:.12,frei:F.seit>=0?n.t:null};
 n.p[i]=gx;n.p[i+1]=D-F.hub;n.v[i]=n.v[i+1]=0;n.o[i]=n.o[i+1]=0;n.q[i]=n.q[i+1]='fuss';n.da|=3<<i;var toe=B.kanal(i+2,F.zehe,B.qb,B.T);
 var co=Math.abs(Math.cos(n.ang)),si=Math.sin(n.ang),len=Math.sqrt(dx*dx+Z*Z+D*D)||1,bx=dx/len,bz=Z/len,bd=D/len,f=co*bx+si*bd,kx=co-f*bx,kz=-f*bz,kd=si-f*bd,kn=Math.hypot(kx,kz,kd)||1,b=Math.sqrt(Math.max(0,256-len*len/4)),
  P=B.vonBoden(gx,D-F.hub),Q=B.vonBoden(h[0]+dx/2+b*kx/kn,h[1]+Z/2+D/2+b*(kz+kd)/kn);foot.x=P[0];foot.y=P[1];knee.x=Q[0];knee.y=Q[1];return toe-B.N}
// So tief muss der Körper, damit das Bein reicht (hx = Hüfte neben der Mitte)
function tief(B,side,hx,co,si){var F=B.nun.tr[side],c=B.c,dx=(F.x-c.X)/c.sx-co*hx-30*si-B.K.x,D=(F.y-c.Y)/c.sy,d=Math.min(29,Math.hypot(dx,D));return-F.hub-Math.sqrt((BEIN-.3)*(BEIN-.3)-d*d)-si*hx+30*co}

function haenge(m,n){M=m;N=n;N.kern.zug('kampfschritt',{rang:-1,weich:.24,lauf:true,ellbogen:true,ziel:false,gilt:gilt,haltung:wache})}
K.kampfschritt=S;S.nah=nah;S.plan=plan;S.lage=lage;S.gedreht=gedreht;S.haltung=haltung;S.bein=bein;S.tief=tief;S.form=form;S.HALTUNG=HALTUNG;S.haenge=haenge;
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
