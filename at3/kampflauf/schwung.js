// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Teil „schwung“ (RN11, RENNEN_FAHRPLAN.md): Knie und Rumpf federn beim Aufsetzen, Staub nach Gewicht und Boden, Umhang, Rock, Gürtel und Haare schwingen nach, niemand läuft im Gleichschritt.
// Nur Bild: ändert L.bein und L.H, legt sonst alles in eigene Speicher. Kein Zufall aus dem Spiel, kein Feld am Kämpfer, Tempo und Treffer bleiben. Notausschalter ?rn11=0. Alle Zahlen sind Vorschläge (Regel 11).
// · Eigener Takt: jeder hat aus seiner Kennung Schrittlänge (mit dem Ausweichen höchstens ±4 %), Armweite, Vorlage und schwächeres Bein. Wer neben einem Gleichgetakteten läuft, macht etwas längere oder kürzere Schritte und schwingt in der Luft bis SCHUB Doppelschritte je Sekunde schneller oder langsamer durch (dort rutscht nichts).
// · K.nachform(L): Takt und Federn auf eine fertige Haltung legen (auch beim Ausklingen, kampflauf.js), immer nach K.form (koerper.js).
// · K.staub(ctx, b, objects): hängt die Wolken nach Tiefe sortiert zwischen die Figuren (Stelle in arena.js). Höchstens STAUB zugleich, fertige kleine Bilder, die Farbe kommt vom Boden (einmal je Kampf gelesen).
// · K.stoff(a) → {o Stärke, mx, my Umhang, rx, ry Rock, hx, hy Haare, p Takt} oder null (kein Lauf, oder bei sehr vielen Läufern: AT3LAUF.menge.viele, RN7): gedämpfte Federn, angestoßen von Tempo und Körperhöhe. K.rock, K.haar, K.takt zeichnen damit; ohne Lauf malt arena.js wie immer.
(function(K){'use strict';
var G=typeof self!=='undefined'?self:globalThis,P2=Math.PI*2,MITTE=.18,BEIN=31.4,STAUB=24,SCHUB=.5,WEIT=300;
function kl(x,u,o){return x<u?u:x>o?o:x}
function rund(p){p%=1;return p<0?p+1:p}
function kampf(){var M=G.MG;return M&&M.s&&M.s.battle||null}
function uhr(b,s){var R=G.MG&&G.MG.kinoReplay;return b?R&&R.active&&R.t!=null?R.t:b.time:s}

// ── Eigener Takt ──
var EIGEN=new WeakMap(),wer=new WeakMap(),feld=[],feldKampf=null,S={an:true,STAUB:STAUB};
function eigen(a){var e=EIGEN.get(a);if(e)return e;var s=String(a.g.id||a.id)+'/'+a.id,h=2166136261,i;for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
 function z(){h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%20001)/10000-1}z();
 e={schritt:z(),arm:z(),vor:z(),bein:z(),rang:z()};EIGEN.set(a,e);return e}
// Abstand zweier Takte (−0,5 bis 0,5), plus = a ist weiter
function abstand(a,b){return rund(a-b+.5)-.5}
// Takt zur Zeit t: Die Nachbarn sind in diesem Bild teils schon weitergezählt, teils nicht
function jetzt(W,t){return W.p+W.rate/W.f*(t-W.pt)}
function nachbarn(W,f){for(var i=feld.length-1;i>=0;i--){var N=feld[i];if(N===W)continue;if(!(W.t-N.t<.3&&W.t>=N.t-.05)){if(!(Math.abs(W.t-N.t)<.3))feld.splice(i,1);continue}if(Math.abs(N.x-W.x)<WEIT&&Math.abs(N.y-W.y)<WEIT)f(N)}}
function vor(L){if(!S.an)return;var a=L.a,b=kampf(),t=uhr(b,L.seit),E=eigen(a),W=wer.get(a),neu=L.seit===0;
 if(feldKampf!==b){feldKampf=b;feld.length=0}
 if(!W||t<W.t){W={t:-9,pt:-9,rate:1,x:0,y:0,p:0,f:1+.022*E.schritt,z:1+.022*E.schritt,next:0,druck:0,dt:0,r:-1,l:-1,E:E};wer.set(a,W);neu=true}else if(neu&&t-W.t<.25)neu=false;
 var dt=kl(t-W.t,0,.1);W.rate=L.v/K.schritt(L.v,L.bein,L.gew).weg;      // Doppelschritte je Sekunde ohne Ausweichen
 W.t=t;W.dt=dt;W.x=a.x;W.y=a.y;if(feld.indexOf(W)<0)feld.push(W);
 if(neu){W.r=W.l=-1;W.next=0;
  W.p=L.p;W.pt=t}
 if(t>=W.next||t<W.next-1){W.next=t+.05;var druck=0,eilig=0,vorn=.3,hint=.3,jw=jetzt(W,t);
  // Wer gerade gleich auftritt, zieht zuerst auseinander: der von Natur aus Schnellere vorbei, sonst der Vordere nach vorn. Alle anderen rücken in die Mitte zwischen den nächsten vor und hinter sich
  nachbarn(W,function(N){var d=abstand(jw,jetzt(N,t)),e=Math.abs(d),u=W.rate-N.rate;if(e<.004)d=E.rang>=N.E.rang?.004:-.004;
   if(e<.06){eilig=1;druck+=(Math.abs(u)>.01?u>0?1:-1:d>0?1:-1)*(1-e*10)}if(Math.abs(u)<.05){if(d>0)hint=Math.min(hint,d);else vorn=Math.min(vorn,-d)}});
  druck=eilig?druck*2.5:(vorn-hint)/(vorn+hint)*.8;W.druck=kl(druck,-1,1);W.z=kl(1+.016*E.schritt*(1-Math.min(1,Math.abs(druck)))-.04*kl(druck,-1,1),.96,1.04)}
 W.f+=(W.z-W.f)*(1-Math.exp(-16*dt));L.bein*=W.f}

// ── Gewicht: zusätzliches Einsacken in der ersten Hälfte der Standzeit, Brust, Kopf und Hände folgen später. Im Flug bleibt die Wurfbahn, wie sie ist ──
function puls(z,auf){var u=z/auf;return u>0&&u<1?u*Math.sqrt(u)*(1-u)*(1-u)*(1-u)/.05703:0}
function nachform(L){var H=L.H,W=wer.get(L.a);if(!S.an||!H||!W)return;var E=W.E,f=W.f,C=K.schritt(L.v,L.bein,L.gew),b=C.boden,c=C.weg/Math.max(L.v,45),h=c/2,auf=b*c,
  zr=rund(L.p-MITTE+b/2),z=(zr>=.5?zr-.5:zr)*c,A=(.5+.7*L.gew+1.1*L.gew*L.gew)*kl(L.v/110,.35,1)*(1+.18*E.bein*(zr>=.5?-1:1)),co,si,t,s,m;
 function spaet(d){return puls((z-d+h)%h,auf)}
 H.r[0]=nachM(H.r[0],1);H.l[0]=nachM(H.l[0],-1);function nachM(x,v){var m=-1+K.SEITE*v;return m+(x-m)*f}
 s=(2-H.m.x)/19;m=s*.09*E.arm;H.m.x-=19*m;H.m.y+=9*m;H.o.x+=17*m;H.o.y-=9*m;H.an-=.28*m;H.lean*=1+.07*E.vor;
 var u=spaet(0),br=spaet(.035),ko=spaet(.065),ha=spaet(.055);H.t+=A*u;H.brust+=A*(1.15*br-u);H.nick+=A*(1.3*ko-u);H.lean+=A*.75*(br-.25);H.m.y+=A*1.1*(ha-br);H.o.y+=A*1.2*(ha-br);
 // Kein Bein länger, als es ist (wie koerper.js): sonst zöge arena.js das Knie gerade
 co=Math.cos(H.tilt);si=Math.sin(H.tilt);t=Math.max(tief(H.r,6),tief(H.l,-6));if(t>H.t-2)H.t+=.35*Math.log(1+Math.exp(Math.min(40,(t-H.t)/.35)));
 function tief(F,x){var d=F[0]-x*co-30*si;return F[1]-x*si+30*co-Math.sqrt(Math.max(400,BEIN*BEIN-d*d))}
 frei(H.r,6);frei(H.l,-6);
 function frei(F,x){if(F[1]>-6)return;var hx=x*co+30*si,hy=x*si-30*co+H.t,dx=F[0]-hx,dy=F[1]-hy,d=Math.hypot(dx,dy)||1,n=d<11?8.5+2.5*Math.exp((d-11)/2.5):d;F[0]=hx+dx/d*n;F[1]=Math.min(0,hy+dy/d*n)}
 W.b=b}
function nach(L){if(!S.an)return;nachform(L);var W=wer.get(L.a),r=rund(L.p-MITTE+W.b/2),l=rund(r+.5);
 if(L.k>.5&&L.seit>.05){if(W.r>.6&&r<.4)tritt(L,L.H.r,1);if(W.l>.6&&l<.4)tritt(L,L.H.l,-1)}W.r=r;W.l=l;
 // Sind beide Füße in der Luft, darf der Takt etwas schneller oder langsamer weitergehen: Dort rutscht nichts
 if(r%.5>W.b)L.p=rund(L.p+W.druck*SCHUB*W.dt);W.p=L.p;W.pt=W.t}

// ── Staub ──
// Menge je Arena (kampfplatz.js): nasses Sägemehl, Sand, Knochenmehl, blutiger Sand, Platten mit Sand
var MENGE={pit:.75,sand:1,mill:.85,ring:.9,amphi:.7},CB=30,CH=18,FORMEN=3,BILDER=8,wolken=[],naechste=0,boden=null;
for(var i0=0;i0<STAUB;i0++)wolken.push(wolke());
function wolke(){var w={y:0,an:false,x:0,t0:0,dauer:1,gr:1,form:0,re:0,st:1,u:0,ctx:null};w.render=function(){var B=boden,c=w.ctx,n=Math.min(BILDER-1,w.u*BILDER|0),b=CB*w.gr,h=CH*w.gr,g=c.globalAlpha;if(!B||!B.bild)return;c.globalAlpha=g*w.st*(1-w.u*w.u*.8);c.drawImage(B.bild,n*CB,(w.form*2+w.re)*CH,CB,CH,w.x-b/2+(w.re?1:-1)*w.u*5*w.gr,w.y+2-h+1,b,h);c.globalAlpha=g};return w}
function tritt(L,F,seite){var a=L.a,b=kampf(),h,rs,vor,m,d,w,g=L.gew;if(!b||!a.g)return;h=(a.g.height||180)/180*1.14*Math.max(.3,a.renderScale||1);vor=a.gaitForward!=null?a.gaitForward:1;m=-1+K.SEITE*seite;d=F[0]-m;rs=Math.cos(a.a||0)>=0?1:-1;
 w=wolken[naechste];naechste=(naechste+1)%STAUB;w.an=true;w.b=b;w.menge=null;w.t0=uhr(b,0);w.x=a.x+rs*(m+d*vor)*1.05*h-rs*vor*3*h;w.y=a.y+d*(a.gaitDepth||0)*h+.5;
 w.gr=h*(.6+.6*g)*(.75+.25*kl(L.v/125,.4,1.3));w.dauer=.3+.26*g;w.form=(a.g.weight*7+naechste|0)%FORMEN;w.re=rs*vor>=0?0:1;w.st=.7+.3*g;return w}
// Boden unter den Leuten einmal je Kampf ablesen (24 × 24 Feldpunkte neben der ersten Wolke): Farbe und Menge stimmen so auf jeder Karte. Gras staubt wenig, Pflaster und Nasses weniger als Sand
function lies(c,b,w){var r=[205,175,125],m=1,A=G.MG.arenaPlaetze&&G.MG.arenaPlaetze.key,id=A&&String(A).split(':')[0];
 try{var T=c.getTransform(),k=G.document.createElement('canvas'),q,d,i,n=0,s=[0,0,0];k.width=k.height=8;q=k.getContext('2d',{willReadFrequently:true});q.drawImage(c.canvas,T.a*(w.x-12)+T.e,T.d*(w.y+6)+T.f,T.a*24,T.d*24,0,0,8,8);d=q.getImageData(0,0,8,8).data;
  for(i=0;i<256;i+=4)if(d[i+3]>200){s[0]+=d[i];s[1]+=d[i+1];s[2]+=d[i+2];n++}if(n>30)r=s.map(function(x){return x/n})}catch(e){}
 var hell=(r[0]+r[1]+r[2])/3,bunt=Math.max.apply(0,r)-Math.min.apply(0,r);
 if(MENGE[id])m=MENGE[id];else if(r[1]>r[0]*1.02)m=.4;else if(bunt<22&&hell<190)m=.5;else if(hell<75)m=.6;
 if(r[1]>r[0]*1.02)r=[r[0]*.5+75,r[1]*.5+62,r[2]*.5+40];      // unter dem Gras ist Erde
 return{b:b,menge:m,bild:male(r)}}
// Bogen mit fertigen Wolken: FORMEN × zwei Richtungen (Zeilen), BILDER (Spalten). Feste Punkte wie die Figuren, zerfällt in Körner statt weich zu verblassen
function male(r){var c=G.document.createElement('canvas');c.width=CB*BILDER;c.height=CH*FORMEN*2;var g=c.getContext('2d'),I=g.createImageData(c.width,c.height),d=I.data,f,n,x,y,i,z;
 function zf(k){var x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x)}
 function ton(k,p){return Math.min(255,r[p]*k+(k>1?14:0))}
 for(f=0;f<FORMEN;f++)for(n=0;n<BILDER;n++){var u=(n+.5)/BILDER,auf=1-Math.pow(1-u,2.4),B=[];
  for(i=0;i<7;i++){z=zf(f*31+i*7+1);B.push({x:CB*.56+((i-3)*2.7+z*2-1)*(.35+.65*auf)-auf*2.5,y:CH-2.5-(zf(f*17+i*3+5)*6.5*(1-Math.abs(i-3)/5))*auf,r:(2+zf(f*13+i*5+9)*1.7)*(.6+.6*auf)*(1-.45*u)})}
  for(y=0;y<CH;y++)for(x=0;x<CB;x++){var in_=0,oben=0;for(i=0;i<7;i++){var q=B[i],e=1-Math.hypot((x-q.x)/1.25,y-q.y)/q.r;if(e>in_){in_=e;oben=(q.y-y)/q.r}}
   var korn=zf(x*3.7+y*17.3+f*91),k=0;if(in_>0&&korn>u*1.15-in_*.55)k=oben>.35?1.17:oben<-.35||in_<.18?.9:1.05;
   if(k)for(i=0;i<2;i++){var X=i?CB-1-x:x,o=((f*2+i)*CH+y)*c.width*4+(n*CB+X)*4;d[o]=ton(k,0);d[o+1]=ton(k,1);d[o+2]=ton(k,2);d[o+3]=in_>.3?215:165}}
  // einzelne Körner fliegen im Bogen nach hinten
  for(i=0;i<4;i++){x=Math.round(CB*.6-(4+zf(f+i*11)*11)*auf);y=Math.round(CH-2-Math.sin(Math.PI*Math.min(1,u*1.15))*(4+zf(f*3+i*5)*9));if(x>0&&y>0&&y<CH-1&&u<.85)for(z=0;z<2;z++){o=((f*2+z)*CH+y)*c.width*4+(n*CB+(z?CB-1-x:x))*4;d[o]=ton(.8,0);d[o+1]=ton(.8,1);d[o+2]=ton(.8,2);d[o+3]=235}}}
 g.putImageData(I,0,0);return c}
K.staub=function(ctx,b,O){if(!S.an||G.MG.kinoCam&&G.MG.kinoCam.hideScenery||G.MG.renderTest&&G.MG.renderTest.effects===false)return;var t=uhr(b,0),i,w,n=0;
 try{for(i=0;i<STAUB;i++){w=wolken[i];if(!w.an)continue;w.u=(t-w.t0)/w.dauer;if(w.b!==b||!(w.u>=0&&w.u<1)){w.an=false;w.b=null;continue}if(!boden||boden.b!==b){boden=lies(ctx,b,w);S.boden=boden}w.ctx=ctx;if(w.menge!==boden){w.menge=boden;w.st*=boden.menge;w.gr*=.7+.3*boden.menge}O.push(w);n++}}catch(e){K.aus.schwung=e;S.an=false}S.lebend=n};

// ── Stoff und Haare ── Federn: [Frequenz (1/s), Dämpfung, Zug nach hinten bei Tempo 125]
var FED={m:[12,.4,2.5],r:[19,.34,2],h:[17,.3,6.5]},TUCH=new WeakMap();
function stoff(a){if(!S.an||!a||!a.g||!K.bild.hol||!G.MG||K.menge&&K.menge.viele&&K.menge.viele())return null;var q=K.bild.hol(a,G.MG.weapon(a)),T=TUCH.get(a);if(!q||!(q.o>.01)){if(T)TUCH.delete(a);return null}
 var b=kampf(),t=uhr(b,0),dt=T?t-T.t:0,H=q.H,v=(a.gaitSpeed!=null?a.gaitSpeed:a.moveSpeed||0)/Math.max(.3,a.renderScale||1),quer=(a.gaitForward!=null?a.gaitForward:1);
 if(!T||dt<0||dt>.3){T={t:t,y:H.t,hx:0,hy:0,rx:0,ry:0,mx:0,my:0,_:{h:[0,0,H.t,0],r:[0,0,H.t,0],m:[0,0,H.t,0]},o:0,p:0};TUCH.set(a,T);dt=0}
 if(dt>0){var n=Math.ceil(dt/.017),d=dt/n,y0=T.y,i,k;for(i=1;i<=n;i++){var y=y0+(H.t-y0)*i/n;for(k in FED){var F=FED[k],z=T._[k],w=F[0];z[1]+=((-F[2]*Math.min(1.5,v/125)*quer-z[0]-.45*(y-3)*quer)*w*w-2*F[1]*w*z[1])*d;z[0]+=z[1]*d;z[3]+=((y-z[2])*w*w-2*F[1]*w*z[3])*d;z[2]+=z[3]*d}}T.y=H.t;T.t=t}
 else if(T.p===q.p&&T.o===q.o)return T;
 var o=T.o=q.o;T.p=q.p;T.hx=o*kl(T._.h[0],-9,9);T.hy=o*kl(T._.h[2]-H.t,-5,3.5);T.rx=o*kl(T._.r[0],-4,4);T.ry=o*kl(T._.r[2]-H.t,-3.5,2);T.mx=o*kl(T._.m[0],-6,6);T.my=o*kl(1.3*(T._.m[2]-H.t),-6,1.5);return T}
// Rockstreifen (wie in arena.js, nur beweglich): vorn gehen sie mit dem vorderen Schenkel, hinten mit dem hinteren, unten weht der Saum nach. true = gemalt
function rock(a,rect,x0,tuch,A){var T=stoff(a);if(!T||!A||!A.l_kn||!A.r_kn||!A.l_hp||!A.r_hp)return false;
 var l=(A.l_kn.x-A.l_hp.x)/Math.max(8,A.l_kn.y-A.l_hp.y),r=(A.r_kn.x-A.r_hp.x)/Math.max(8,A.r_kn.y-A.r_hp.y),hin=kl(Math.min(l,r),-1.1,1.1),vo=kl(Math.max(l,r),-1.1,1.1),n,j,q,z,x,lang,s,hoch;
 // Reihen von zwei Punkten, jede überdeckt die nächste um einen: so bleibt der Streifen auch schräg ein Stück
 for(var gang=0;gang<2;gang++)for(n=-2;n<=2;n++){q=(n+2)/4;lang=10+Math.abs(n);s=(hin+(vo-hin)*q)*.62*T.o+T.rx/lang;hoch=1/Math.sqrt(1+s*s);var ganz=lang*hoch+T.ry,R=Math.max(3,Math.round(ganz/2));
  for(j=0;j<R;j++){z=j/R;x=Math.round(x0+n*4+s*hoch*lang*z*(.7+.3*z));var y=-28+Math.round(ganz*z),hh=Math.round(ganz*(j+1)/R)-Math.round(ganz*z);if(!gang)rect(x-1,y,3,hh+(j<R-1?1:0),'#51463a');else if(j<R-1)rect(x,y+(j?0:1),1,hh+(j<R-2?1:0),tuch)}}
 return true}
// Haare: Strähnen hinter Kopf und Hals, oben fest. S.los (gelesen als AT3LAUF.los) = arena.js lässt die starren Strähnen solange weg
function straehne(rect,T,x,y,lang,breit,farbe,mal,zopf,spitze){for(var j=0;j<lang;j+=2){var u=(j+1)/lang,s=Math.pow(u,1.4),X=x+T.hx*mal*s*Math.min(1,lang/14),Y=y+j*(1-.028*Math.abs(T.hx*mal)*u)+T.hy*s,b=zopf?breit:Math.max(2,breit*(1-.35*u*u));rect(X-b/2,Y,b,3,farbe);if(zopf&&j%4===2)rect(X-b/2,Y,b,1,zopf);if(spitze&&j+2>=lang)rect(X-b/2,Y+2,b,1,spitze)}}
function dunkel(c){return'#'+[1,3,5].map(function(i){return Math.round((parseInt(String(c).slice(i,i+2),16)||0)*.76).toString(16).padStart(2,'0')}).join('')}
// Von hinten liegen die Haare über Hals und Rücken: erst nach dem Kopf malen (K.haarNach), von vorn dahinter
var spaeter=null;
function haarNach(rect,h){var f=spaeter;K.los=0;spaeter=null;if(f)f(rect,h)}
function haar(a,rect,h,back,fehlt){K.los=0;spaeter=null;var ap=a.g.appearance,st=ap&&ap.style;if(fehlt||st!==2&&st!==3&&st!==8&&st!==11)return false;var T=stoff(a);if(!T)return false;K.los=1;var c=ap.hair,d=dunkel(c),i;
 if(back){var m=Math.abs(Math.cos(a.a||0));spaeter=function(rect,h){if(st===3)for(i=0;i<5;i++)straehne(rect,T,h.x-6+i*3.4,h.y+5,14-(i&1)*2,4,i&1?d:c,m);else if(st===8)straehne(rect,T,h.x+.5,h.y+8,13,3,c,m,0,d);else if(st===11){straehne(rect,T,h.x-4.5,h.y+7,15,3,c,m,d,'#6b4a2a');straehne(rect,T,h.x+5.5,h.y+7,15,3,c,m,d,'#6b4a2a')}else for(i=0;i<4;i++)straehne(rect,T,h.x-6+i*4,h.y+5,7,4,c,m);};return true}
 if(st===3){straehne(rect,T,h.x+6,h.y+2,18,5,d,.8);straehne(rect,T,h.x-3,h.y+3,19,5,d,1);straehne(rect,T,h.x-6.5,h.y-4,26,5,c,1)}
 else if(st===2){straehne(rect,T,h.x+6.5,h.y,8,3,d,.8);straehne(rect,T,h.x-6.5,h.y+1,11,5,c,1)}
 else if(st===8)straehne(rect,T,h.x+8.5+(-15.5)*Math.min(1,T.o*1.5),h.y-4,15,3.4,c,1.25,0,d);
 else{straehne(rect,T,h.x+7,h.y+1,15,3,c,.8,d,'#6b4a2a');straehne(rect,T,h.x-7.5,h.y+1,15,3,c,1,d,'#6b4a2a')}
 return true}
// Der Gürtel (guertel-art.js) hat sein eigenes Pendel, er bekommt nur den Takt der neuen Beine
function takt(a,alt){var T=stoff(a);return T?alt+abstand(T.p,alt/P2)*P2*T.o:alt}

K.los=0;K.nachform=nachform;K.stoff=stoff;K.rock=rock;K.haar=haar;K.haarNach=haarNach;K.takt=takt;K.schwung=S;S.eigen=eigen;S.wolken=wolken;S.von=function(a){return wer.get(a)};S.abstand=abstand;
var AL='self.AT3LAUF';
K.teil('schwung',{vor:vor,nach:nach,stellen:[
 ['objects.sort((a,b)=>a.y-b.y);objects.forEach(',AL+'?.staub?.(ctx,b,objects);objects.sort((a,b)=>a.y-b.y);objects.forEach('],
 ['still=!!a.bodyView,x0=back?0:-5;','still=!!a.bodyView,x0=back?0:-5,RS=still?null:'+AL+'?.stoff?.(a);'],
 ['return{x:cx+s*half+trail*Math.pow(u,1.6)+wave,y:u*len*','return{x:cx+s*half+trail*Math.pow(u,1.6)+wave+(RS?RS.mx*u*u:0),y:(RS?RS.my*u*u:0)+u*len*'],
 ['if(!a.unarmored&&!(BG&&M.beltArt.deckt(BG)))for(','if(!a.unarmored&&!(BG&&M.beltArt.deckt(BG))&&!(!portrait&&'+AL+'?.rock?.(a,rect,pelvis.x,cloth,anchors)))for('],
 ['beine:anchors,phase,geht:moving?Math.max(.45,stride):0','beine:anchors,phase:'+AL+'?.takt&&!portrait?'+AL+'.takt(a,phase):phase,geht:moving?Math.max(.45,stride):0'],
 ['if(!b.head.missing&&g.appearance.style===3){','if(!portrait&&!a.bodyView&&'+AL+'?.haar?.(a,rect,head,back,b.head.missing)){}else if(!b.head.missing&&g.appearance.style===3){'],
 ['if(b.head.missing&&!portrait&&!a.bodyView){const nx',AL+'?.haarNach?.(rect,head);if(b.head.missing&&!portrait&&!a.bodyView){const nx'],
 ["'|'+ap.style+ap.hair","'|'+("+AL+"?.los?'~':'')+ap.style+ap.hair"],
 // Starre Strähnen in drawHair, solange die beweglichen gemalt werden
 ["rect(h.x-8,h.y-3,17,20,ap.hair);rect(h.x-6,h.y+16,5,3,ap.hair);rect(h.x+3,h.y+16,4,2,ap.hair);rect(h.x-5,h.y,1,15,'#171d1c33');rect(h.x+4,h.y-1,1,16,'#e0c59322');","if("+AL+"?.los)rect(h.x-8,h.y-3,17,11,ap.hair);else{rect(h.x-8,h.y-3,17,20,ap.hair);rect(h.x-6,h.y+16,5,3,ap.hair);rect(h.x+3,h.y+16,4,2,ap.hair);rect(h.x-5,h.y,1,15,'#171d1c33');rect(h.x+4,h.y-1,1,16,'#e0c59322');}"],
 ['rect(h.x-1,h.y+9,3,10,ap.hair);rect(h.x,h.y+10,1,8,hl);rect(h.x-1,h.y+19,2,2,ap.hair);','if(!'+AL+'?.los){rect(h.x-1,h.y+9,3,10,ap.hair);rect(h.x,h.y+10,1,8,hl);rect(h.x-1,h.y+19,2,2,ap.hair);}'],
 ['if(st===11)for(const x of [h.x-6,h.x+4]){','if(st===11&&!'+AL+'?.los)for(const x of [h.x-6,h.x+4]){'],
 ['rect(h.x+7,h.y-6,3,3,hd);rect(h.x+8,h.y-3,2,12,ap.hair);rect(h.x+9,h.y-2,1,10,hl);','if(!'+AL+'?.los){rect(h.x+7,h.y-6,3,3,hd);rect(h.x+8,h.y-3,2,12,ap.hair);rect(h.x+9,h.y-2,1,10,hl);}'],
 ['for(const x of [h.x-9,h.x+7]){','if(!'+AL+'?.los)for(const x of [h.x-9,h.x+7]){'],
 ['rect(h.x+6,h.y-6,3,ap.style===3?22:12,ap.hair)','rect(h.x+6,h.y-6,3,'+AL+'?.los?7:ap.style===3?22:12,ap.hair)']]});
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
