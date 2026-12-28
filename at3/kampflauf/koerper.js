// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Teil „koerper“ (RN6, RENNEN_FAHRPLAN.md): Laufart nach Körper und Zustand (schwer, leicht, groß, klein, gerüstet, erschöpft, verletzt, einarmig, Angst, Wut, auch gemischt).
// Nur Bild: liest vorhandene Werte (Gewicht, Größe, Rüstung, Energie, Beine, Arme, Wille, Moral, Angriffslust) und ändert L.gew, L.bein und L.H. Kein Zufall, kein Feld am Kämpfer, Tempo und Treffer bleiben. Notausschalter ?rn6=0.
// · art(a) → Zustand {schwer, leicht, gross, klein, ruest, mued, lahm (−1 links … 1 rechts), arm, angst, wut}, je 0 bis 1. Höchstens viermal je Sekunde neu gelesen, dazwischen gleitet der Stil weich mit.
// · stil(z) → {gew, s Schrittlänge mal, fers Fersenhöhe mal, knie höher, breit, lean, arm Schwung mal, tief Hände tiefer, brust, nick, an Waffe, roll, lahm, blick}. Alle Zahlen sind Vorschläge (Regel 11).
// · K.form(L): Stil auf eine fertige Haltung legen (auch beim Ausklingen, kampflauf.js). K.hinken(X): darf ein Mann mit diesen Beinen den Lauf haben? K.kopf(a): blickt er sich gerade um (Angst)?
(function(K){'use strict';
var G=typeof self!=='undefined'?self:globalThis,P2=Math.PI*2,MITTE=.18,BEIN=31.5,merk=new WeakMap();
function kl(x,u,o){return x<u?u:x>o?o:x}
function z01(x){return x>0?x<1?x:1:0}
function sanft(x){x=z01(x);return x*x*(3-2*x)}
function zahl(x,s){return typeof x==='number'&&x===x?x:s}

// ── Zustand aus vorhandenen Werten ──
function art(a){var M=G.MG,g=a.g,S=g.stats||{},B=g.body||{},h=zahl(g.height,180),w=zahl(g.weight,84),b=M&&M.s&&M.s.battle,t=a.team||0,
  masse=(w-84)/85+(w/(h*h/1e4)-26)/11,kg=M&&M.weightGear?zahl(M.weightGear(g),11):11,
  kraft=zahl(a.energy,100)/(80+1.25*zahl(S.stamina,50)),hp=M&&M.health?zahl(M.health(g),100):100,blut=zahl(g.blood,100),
  druck=b&&b.moralePressure&&b.moralePressure[t]||0,mut=zahl(S.will,50)+(zahl(S.morale,60)-50)*.1+(b&&b.moraleBonus&&b.moraleBonus[t]||0)-druck,
  z={schwer:z01(masse*2),leicht:z01(-masse*2),gross:z01((h-181)/17),klein:z01((179-h)/17),ruest:sanft((kg-12)/14),mued:0,lahm:0,arm:0,angst:0,wut:0},l=bein('l'),r=bein('r');
 function bein(s){var q=M&&M.limb?M.limb(g,[s+'t',s+'sh',s+'f']):1,i=M&&M.legImpairment?M.legImpairment(g,s):0;return z01(Math.max(i*1.7,(.85-q)*2.2))}
 function weg(s){return B[s+'s']&&B[s+'s'].missing||B[s+'ua']&&B[s+'ua'].missing?1:B[s+'fa']&&B[s+'fa'].missing?.7:B[s+'h']&&B[s+'h'].missing?.4:0}
 z.mued=sanft(Math.max((.55-kraft)/.3,(zahl(g.fatigue,0)-50)/35));z.lahm=r>=l?r:-l;z.arm=Math.max(weg('l'),weg('r'));
 // Angst: wenig Mut (wie beim Aufgeben in sim.js) und dazu ein Grund. Wut: angriffslustig und gerade auf dem Weg zum Gegner, nicht wenn er kaum noch kann
 z.angst=sanft(z01((50-mut)/16)*1.25*z01(z01((96-hp)/12)+z01((80-blut)/35)+druck/5));
 z.wut=sanft((zahl(S.aggression,50)-56)/18*(a.state==='charge'?1:.45+.55*z01(K.sturmlauf(a))))*(1-z.angst)*(1-.7*z.mued);return z}

// ── Stil: Summe aller Zustände, darum mischt sich alles von selbst ──
var FELD=['gew','s','fers','knie','breit','lean','arm','tief','brust','nick','an','roll','lahm','ein','blick','steif'];
function stil(z){var m=z.mued,r=z.ruest,l=Math.abs(z.lahm),A=z.angst,W=z.wut,x=z.arm;return{
  gew:z01(.5+.5*z.schwer-.5*z.leicht+.3*r),
  s:kl((1-.06*z.schwer+.02*z.leicht)*(1-.05*r)*(1-.2*m)*(1-.24*l)*(1-.12*A)*(1+.07*W)*(1-.03*x),.7,1.08),
  fers:kl((1-.22*z.schwer+.18*z.leicht-.06*z.gross+.1*z.klein)*(1-.3*r)*(1-.52*m)*(1-.2*l)*(1+.04*W),.35,1.3),
  knie:3.4*z.leicht-1.6*z.schwer+1.8*z.klein-.8*z.gross-1.6*r-2.6*m+1.6*A+2.6*W,
  breit:2*z.schwer+.8*r,
  lean:kl(1-.1*z.schwer-.12*z.leicht-.24*z.gross+.04*z.klein-.28*r+.1*m+.1*l-.14*x-.72*A+.36*W,.15,1.55),
  arm:kl((1-.18*z.schwer+.16*z.leicht-.1*z.gross+.03*z.klein)*(1-.42*r)*(1-.6*m)*(1+.4*x)*(1-.45*A)*(1+.45*W)*(1-.12*l),.2,1.6),
  tief:7*m-3*A+1.2*z.schwer,brust:1.6*m-2.6*A+1.8*W,nick:4*m+1.8*A-1*z.gross,an:.75*m-.12*W+.15*r,
  roll:.05*z.schwer+.03*r+.035*m,lahm:z.lahm,ein:x,blick:A,steif:r}}

function vor(L){var a=L.a,S=merk.get(a),i,f,t=L.seit;
 if(!S||t<S.t||t-S.t>1){f=stil(art(a));S={t:t,neu:t,ziel:f,ist:Object.assign({},f),z:null};merk.set(a,S)}
 else if(t>S.t){if(t-S.neu>=.25){S.neu=t;S.ziel=stil(art(a))}var g=1-Math.exp(-4*(t-S.t));for(i=0;i<FELD.length;i++)S.ist[FELD[i]]+=(S.ziel[FELD[i]]-S.ist[FELD[i]])*g;S.t=t}
 L.gew=S.ist.gew;L.bein*=S.ist.s;if(K.manier)K.manier.vor(L)/* FS18 */}

// Fuß: Am Boden ändert sich nur ein fester Abstand und das Maß, darum rutscht nichts. In der Luft höher, tiefer, weiter oder kürzer
function fuss(F,p,seite,s,b,Z,krank){var m=-1+K.SEITE*seite,q=p-MITTE+b/2,x=(F[0]-m)*s,y=F[1]*s*Z.fers,w=0;q-=Math.floor(q);
 if(q>b){q=(q-b)/(1-b);w=Math.sin(Math.PI*q);w*=w*2*q*(1-.75*(F[3]||0)/* FS16: beim Gehen kaum */);y-=Math.max(0,Z.knie)*w;y*=1+.05*Math.min(0,Z.knie)*w;x+=(.55*Z.knie-4.5*krank)*w;q=-1}else q/=b;
 // Kranke Seite: setzt später auf und geht früher weg
 if(krank>0)y-=2.6*krank*(q<0?1:1-sanft(q/.3)*sanft((1-q)/.42));
 if(y<-15.5)y=-18.5+3*Math.exp((y+15.5)/3);      // Ferse nie ganz an der Hüfte, sonst klappt das Knie um
 F[0]=m+x+Z.breit*seite;F[1]=Math.min(0,y);F[2]*=1-.35*(1-Math.min(1,Z.fers))}

function form(L){var S=merk.get(L.a),H=L.H;if(!S||!H)return;var Z=S.ist,s=Z.s,b=K.schritt(L.v,L.bein,L.gew,L.geh,L.mal).boden,p=L.p,krank=Math.abs(Z.lahm),re=Z.lahm>0,c=Math.cos(P2*(p-MITTE)),
  w=(2-H.m.x)/19,n=w*Z.arm,mt=H.m.y-4-9*w,ot=H.o.y-4+9*w,fest=1-.4*Z.steif,k,u;
 fuss(H.r,p,1,s,b,Z,re?krank:0);fuss(H.l,p+.5,-1,s,b,Z,re?0:krank);
 H.t*=s;
 if(krank>.01){k=re?c:-c;u=Math.max(0,k);H.t-=1.5*krank*k;H.lean+=krank*2.4*u*u;H.nick+=krank*1.8*u*u}      // sackt auf das gesunde Bein, fährt über dem kranken hoch und nickt
 H.lean=Math.min(18,H.lean*Z.lean);H.tilt=H.tilt*(.4+.6*Z.lean)+Z.roll*c-.05*Z.ein*(.6+Math.cos(P2*p));      // schwerer Mann wankt, Einarmiger dreht den Rumpf gegen
 H.brust=H.brust*fest+Z.brust;H.nick=H.nick*fest+Z.nick;
 H.m.x=2-19*n;H.m.y=4+9*n+mt+Z.tief;H.o.x=17*n;H.o.y=4-9*n+ot+Z.tief;H.an+=-.28*(n-w)+Z.an;
 if(K.manier)K.manier.form(L,b);/* FS18 */
 // Kein Bein länger, als es ist: sonst zöge arena.js das Knie gerade
 var co=Math.cos(H.tilt),si=Math.sin(H.tilt),t=Math.max(tief(H.r,6),tief(H.l,-6));H.t+=t>H.t-2?.35*Math.log(1+Math.exp(Math.min(40,(t-H.t)/.35))):0;
 function tief(F,x){var g=F[3]>0,d=F[0]+(g?K.gehen.rollX(F):0)-x*co-30*si;return F[1]+(g?K.gehen.rollY(F):0)/* FS16 */-x*si+30*co-Math.sqrt(Math.max(400,BEIN*BEIN-d*d))}
 frei(H.r,6);frei(H.l,-6);
 // … und kein Fuß so nah an der Hüfte, dass das Knie herumklappt
 function frei(F,x){if(F[1]>-6)return;var hx=x*co+30*si,hy=x*si-30*co+H.t,dx=F[0]-hx,dy=F[1]-hy,d=Math.hypot(dx,dy)||1,n=d<11?8.5+2.5*Math.exp((d-11)/2.5):d;F[0]=hx+dx/d*n;F[1]=Math.min(0,hy+dy/d*n)}
 if(krank>.01)hinkenWeg(L,H)}

// Das heutige Hinken (arena.js: bis 4 Punkte tiefer, .10 Neigung) läuft im alten Takt: herausrechnen, das neue steckt in der Haltung
function hinkenWeg(L,H){var M=G.MG,a=L.a;if(!M||!M.stepPose||!M.gait||!M.gait.style||!(a.moveSpeed>1.5))return;var g=a.g,GS=K.stil(a);if(!GS)return;
 var q=Math.min(M.limb(g,['lt','lsh','lf']),M.limb(g,['rt','rsh','rf'])),st=kl(zahl(a.gaitSpeed,a.moveSpeed||0)/80,.2,1.25)/1.25,run=GS.run*(1-Math.max(0,1-q)),
  r=M.stepPose(a.phase||0,st,run).load*M.legImpairment(g,'r'),l=M.stepPose((a.phase||0)+GS.offset,st,run).load*M.legImpairment(g,'l');H.t-=Math.max(l,r)*4;H.tilt-=(l-r)*.1}

// Angst: alle gut zwei Sekunden ein kurzer Blick zurück, jeder zu seiner Zeit
function eigen(a){var s=String(a.g.id||a.id),h=7,i;for(i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%997;return h/997}
K.kopf=function(a){var S=a&&merk.get(a);if(!S||!(S.ist.blick>.5)||!K.bild.hol||!G.MG)return false;var q=K.bild.hol(a,G.MG.weapon(a));return !!q&&q.o>.8&&(S.t/2.3+eigen(a))%1<.3};
K.hinken=function(X,a){return !K.aus.koerper&&(K.manier&&K.manier.traegt(a)/* FS52: auch das schwer verletzte Bein */||X.ql>.42&&X.qr>.42&&X.il<.8&&X.ir<.8)};
K.form=form;K.koerper={art:art,stil:stil};
K.teil('koerper',{vor:vor,nach:form,stellen:[["M.layerTap?.('head');ctx.save();","M.layerTap?.('head');ctx.save();if(self.AT3LAUF?.kopf?.(a)){ctx.translate(2*head.x-3,0);ctx.scale(-1,1);}"]]});
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
