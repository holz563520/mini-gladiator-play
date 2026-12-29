// WAS DIE DATEI TUT: Natürliches Rennen im Arena-Kampf, Teil „schwung“ (RN11, RENNEN_FAHRPLAN.md): Knie und Rumpf federn beim Aufsetzen, Staub nach Gewicht und Boden, Umhang, Rock, Gürtel und Haare schwingen nach, niemand läuft im Gleichschritt.
// Nur Bild: ändert L.bein und L.H, legt sonst alles in eigene Speicher. Kein Zufall aus dem Spiel, kein Feld am Kämpfer, Tempo und Treffer bleiben. Notausschalter ?rn11=0, nur Umhang und Rock ?gewand=0 (weiter unten, „Gewand“). Alle Zahlen sind Vorschläge (Regel 11).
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

// Schalter stehen auch auf der Elternseite (wie in kampffenster.js)
function aus(n){var q='';try{q=G.location.search;q+='&'+G.parent.location.search.slice(1)}catch(e){}return new RegExp('[?&]'+n+'=0(?![0-9])').test(q)}

// Läuft er vorwärts? Beim Wenden (RN8) spiegelt die Figur erst später als a.a: Bis dahin zählt die gemalte Seite, sonst wehte das Tuch kurz nach vorn (RN12)
function vorwaerts(a){var v=a.gaitForward!=null?a.gaitForward:1,R=K.richtung,s=R&&!K.aus.richtung&&R.seite?R.seite(a):0;return s&&s!==(Math.cos(a.a||0)>=0?1:-1)?-v:v}

// ── Eigener Takt ──
var EIGEN=new WeakMap(),wer=new WeakMap(),feld=[],feldKampf=null,S={an:true,gewand:!aus('gewand'),STAUB:STAUB};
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
 var dt=kl(t-W.t,0,.1);W.rate=L.v/K.schritt(L.v,L.bein,L.gew,L.geh,L.mal).weg;      // Doppelschritte je Sekunde ohne Ausweichen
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
function nachform(L){var H=L.H,W=wer.get(L.a);if(!S.an||!H||!W)return;var E=W.E,f=W.f,C=K.schritt(L.v,L.bein,L.gew,L.geh,L.mal),b=L.geh>0?Math.min(C.boden,.495):C.boden/* FS16 */,c=C.weg/Math.max(L.v,45),h=c/2,auf=b*c,
  zr=rund(L.p-MITTE+b/2),z=(zr>=.5?zr-.5:zr)*c,A=(.5+.7*L.gew+1.1*L.gew*L.gew)*kl(L.v/110,.35,1)*(1+.18*E.bein*(zr>=.5?-1:1)),co,si,t,s,m;
 function spaet(d){return puls((z-d+h)%h,auf)}
 H.r[0]=nachM(H.r[0],1);H.l[0]=nachM(H.l[0],-1);function nachM(x,v){var m=-1+K.SEITE*v;return m+(x-m)*f}
 s=(2-H.m.x)/19;m=s*.09*E.arm;H.m.x-=19*m;H.m.y+=9*m;H.o.x+=17*m;H.o.y-=9*m;H.an-=.28*m;H.lean*=1+.07*E.vor;
 var u=spaet(0),br=spaet(.035),ko=spaet(.065),ha=spaet(.055);H.t+=A*u;H.brust+=A*(1.15*br-u);H.nick+=A*(1.3*ko-u);H.lean+=A*.75*(br-.25);H.m.y+=A*1.1*(ha-br);H.o.y+=A*1.2*(ha-br);
 // Kein Bein länger, als es ist (wie koerper.js): sonst zöge arena.js das Knie gerade
 co=Math.cos(H.tilt);si=Math.sin(H.tilt);t=Math.max(tief(H.r,6),tief(H.l,-6));if(t>H.t-2)H.t+=.35*Math.log(1+Math.exp(Math.min(40,(t-H.t)/.35)));
 function tief(F,x){var g=F[3]>0,d=F[0]+(g?K.gehen.rollX(F):0)-x*co-30*si;return F[1]+(g?K.gehen.rollY(F):0)/* FS16 */-x*si+30*co-Math.sqrt(Math.max(400,BEIN*BEIN-d*d))}
 frei(H.r,6);frei(H.l,-6);
 function frei(F,x){if(F[1]>-6)return;var hx=x*co+30*si,hy=x*si-30*co+H.t,dx=F[0]-hx,dy=F[1]-hy,d=Math.hypot(dx,dy)||1,n=d<11?8.5+2.5*Math.exp((d-11)/2.5):d;F[0]=hx+dx/d*n;F[1]=Math.min(0,hy+dy/d*n)}
 W.b=b}
function nach(L){if(!S.an)return;nachform(L);var W=wer.get(L.a),r=rund(L.p-MITTE+W.b/2),l=rund(r+.5);
 if(L.k>.5&&L.seit>.05&&!(L.geh>.5/* FS16: Gehen staubt nicht */)){if(W.r>.6&&r<.4)tritt(L,L.H.r,1);if(W.l>.6&&l<.4)tritt(L,L.H.l,-1)}W.r=r;W.l=l;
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
 var b=kampf(),t=uhr(b,0),dt=T?t-T.t:0,H=q.H,v=(a.gaitSpeed!=null?a.gaitSpeed:a.moveSpeed||0)/Math.max(.3,a.renderScale||1),quer=vorwaerts(a);
 if(!T||dt<0||dt>.3){T={t:t,y:H.t,hx:0,hy:0,rx:0,ry:0,mx:0,my:0,_:{h:[0,0,H.t,0],r:[0,0,H.t,0],m:[0,0,H.t,0]},o:0,p:0};TUCH.set(a,T);dt=0}
 if(dt>0){var n=Math.ceil(dt/.017),d=dt/n,y0=T.y,i,k;for(i=1;i<=n;i++){var y=y0+(H.t-y0)*i/n;for(k in FED){var F=FED[k],z=T._[k],w=F[0];z[1]+=((-F[2]*Math.min(1.5,v/125)*quer-z[0]-.45*(y-3)*quer)*w*w-2*F[1]*w*z[1])*d;z[0]+=z[1]*d;z[3]+=((y-z[2])*w*w-2*F[1]*w*z[3])*d;z[2]+=z[3]*d}}T.y=H.t;T.t=t}
 else if(T.p===q.p&&T.o===q.o)return T;
 var o=T.o=q.o;T.p=q.p;T.hx=o*kl(T._.h[0],-9,9);T.hy=o*kl(T._.h[2]-H.t,-5,3.5);T.rx=o*kl(T._.r[0],-4,4);T.ry=o*kl(T._.r[2]-H.t,-3.5,2);T.mx=o*kl(T._.m[0],-6,6);T.my=o*kl(1.3*(T._.m[2]-H.t),-6,1.5);return T}
// Rockstreifen (wie in arena.js, nur beweglich): vorn gehen sie mit dem vorderen Schenkel, hinten mit dem hinteren, unten weht der Saum nach. true = gemalt
function rock(a,rect,x0,tuch,A,ctx,lod){if(ctx&&A&&gewandAn())return rockNeu(a,ctx,x0,tuch,A,lod);var T=stoff(a);if(!T||!A||!A.l_kn||!A.r_kn||!A.l_hp||!A.r_hp)return false;
 var l=(A.l_kn.x-A.l_hp.x)/Math.max(8,A.l_kn.y-A.l_hp.y),r=(A.r_kn.x-A.r_hp.x)/Math.max(8,A.r_kn.y-A.r_hp.y),hin=kl(Math.min(l,r),-1.1,1.1),vo=kl(Math.max(l,r),-1.1,1.1),n,j,q,z,x,lang,s,hoch;
 // Reihen von zwei Punkten, jede überdeckt die nächste um einen: so bleibt der Streifen auch schräg ein Stück
 for(var gang=0;gang<2;gang++)for(n=-2;n<=2;n++){q=(n+2)/4;lang=10+Math.abs(n);s=(hin+(vo-hin)*q)*.62*T.o+T.rx/lang;hoch=1/Math.sqrt(1+s*s);var ganz=lang*hoch+T.ry,R=Math.max(3,Math.round(ganz/2));
  for(j=0;j<R;j++){z=j/R;x=Math.round(x0+n*4+s*hoch*lang*z*(.7+.3*z));var y=-28+Math.round(ganz*z),hh=Math.round(ganz*(j+1)/R)-Math.round(ganz*z);if(!gang)rect(x-1,y,3,hh+(j<R-1?1:0),'#51463a');else if(j<R-1)rect(x,y+(j?0:1),1,hh+(j<R-2?1:0),tuch)}}
 return true}
// Haare: Strähnen hinter Kopf und Hals, oben fest. S.los (gelesen als AT3LAUF.los) = arena.js lässt die starren Strähnen solange weg
function straehne(rect,T,x,y,lang,breit,farbe,mal,zopf,spitze){if(rundL){rundL.push([x,y,lang,breit,farbe,mal,zopf,spitze]);return}for(var j=0;j<lang;j+=2){var u=(j+1)/lang,s=Math.pow(u,1.4),X=x+T.hx*mal*s*Math.min(1,lang/14),Y=y+j*(1-.028*Math.abs(T.hx*mal)*u)+T.hy*s,b=zopf?breit:Math.max(2,breit*(1-.35*u*u));rect(X-b/2,Y,b,3,farbe);if(zopf&&j%4===2)rect(X-b/2,Y,b,1,zopf);if(spitze&&j+2>=lang)rect(X-b/2,Y+2,b,1,spitze)}}
// KR5 (KOEPFE_FAHRPLAN.md, nur mit ?kr=1): am runden Kopf bekommen die Strähnen denselben dunklen Umriss wie das ruhende Haar und laufen spitz aus. Erst alle Umrisse, dann alle Haare, so bleibt es ein Schopf.
// innen: so viele Punkte liegt der Ansatz noch auf dem Kopf, dort ohne Umriss
var rundL=null;
function rundHaar(rect,T,innen,f){rundL=[];try{f()}finally{var L=rundL;rundL=null}for(var gang=0;gang<2;gang++)L.forEach(function(q){var x=q[0],y=q[1],lang=q[2],breit=q[3],mal=q[5],zopf=q[6];
 for(var j=0;j<lang;j+=2){var u=(j+1)/lang,s=Math.pow(u,1.4),X=x+T.hx*mal*s*Math.min(1,lang/14),Y=Math.round(y+j*(1-.028*Math.abs(T.hx*mal)*u)+T.hy*s),ende=j+2>=lang,b=Math.round(zopf?breit:Math.max(2,breit*(1-.35*u*u))-(ende&&breit>3?1:0)),l=Math.round(X-b/2);
  if(!gang){if(j>=innen)rect(l-1,Y,b+2,ende?4:3,'#33372b')}else{rect(l,Y,b,3,q[4]);if(zopf&&j%4===2)rect(l,Y,b,1,zopf);if(q[7]&&ende)rect(l,Y+2,b,1,q[7])}}})}
function dunkel(c){return'#'+[1,3,5].map(function(i){return Math.round((parseInt(String(c).slice(i,i+2),16)||0)*.76).toString(16).padStart(2,'0')}).join('')}
// Von hinten liegen die Haare über Hals und Rücken: erst nach dem Kopf malen (K.haarNach), von vorn dahinter
var spaeter=null;
function haarNach(rect,h){var f=spaeter;K.los=0;spaeter=null;if(f)f(rect,h)}
function haar(a,rect,h,back,fehlt){K.los=0;spaeter=null;var ap=a.g.appearance,st=ap&&ap.style;if(fehlt||st!==2&&st!==3&&st!==8&&st!==11)return false;var T=stoff(a);if(!T)return false;K.los=1;var c=ap.hair,d=dunkel(c),i,rund=G.MG.koepfeRund===true&&!a.charred&&!a.g.faceFlayed;/* KR5 */
 if(back){var m=Math.abs(Math.cos(a.a||0)),ar=rund?G.MG.krHelmUnten?.(a.g):null/* KR3b: Arsenal-Helm mit Nackenschutz, Zeile darunter */,hr=G.MG?.helmRundAn?.(a.g)||ar>=6/* KR3a: der runde Nackenschutz liegt über dem Haar, es hängt darunter hervor */,hy=ar>=6?ar:9;spaeter=function(rect,h){if(rund)rundHaar(rect,T,hr?0:st===8?2:4,function(){hinten(rect,h)});else hinten(rect,h);if(hr)G.MG.krSchweif?.(a.g)/* KR3d: Helmbusch über dem Haar */};return true}
 function hinten(rect,h){if(hr&&st===2)return;if(st===3)for(i=0;i<5;i++)straehne(rect,T,h.x-6+i*3.4,h.y+(hr?hy:5),(hr?19-hy:14)-(i&1)*2,4,i&1?d:c,m);else if(st===8)straehne(rect,T,h.x+.5,h.y+(hr?hy:8),hr?21-hy:13,3,c,m,0,d);else if(hr&&st===11){straehne(rect,T,h.x-4.5,h.y+hy,22-hy,3,c,m,d,'#6b4a2a');straehne(rect,T,h.x+5.5,h.y+hy,22-hy,3,c,m,d,'#6b4a2a')}else if(st===11){straehne(rect,T,h.x-4.5,h.y+7,15,3,c,m,d,'#6b4a2a');straehne(rect,T,h.x+5.5,h.y+7,15,3,c,m,d,'#6b4a2a')}else for(i=0;i<4;i++)straehne(rect,T,h.x-6+i*4,h.y+5,7,4,c,m);}
 if(rund)rundHaar(rect,T,0,vorn);else vorn();return true;
 function vorn(){if(st===3){straehne(rect,T,h.x+6,h.y+2,18,5,d,.8);straehne(rect,T,h.x-3,h.y+3,19,5,d,1);straehne(rect,T,h.x-6.5,h.y-4,26,5,c,1)}
 else if(st===2){straehne(rect,T,h.x+6.5,h.y,8,3,d,.8);straehne(rect,T,h.x-6.5,h.y+1,11,5,c,1)}
 else if(st===8)straehne(rect,T,h.x+8.5+(-15.5)*Math.min(1,T.o*1.5),h.y-4,15,3.4,c,1.25,0,d);
 else{straehne(rect,T,h.x+7,h.y+1,15,3,c,.8,d,'#6b4a2a');straehne(rect,T,h.x-7.5,h.y+1,15,3,c,1,d,'#6b4a2a')}}}
// Der Gürtel (guertel-art.js) hat sein eigenes Pendel, er bekommt nur den Takt der neuen Beine
function takt(a,alt){var T=stoff(a);return T?alt+abstand(T.p,alt/P2)*P2*T.o:alt}

// ── Gewand ── (Rückmeldung zu RN11) Umhang und Rock als echtes Tuch, für jeden im AT3-Kampf und in jeder Haltung dasselbe. ?gewand=0 = Stand davor (RN11).
// · Umhang: fünf Bahnen vom Kragen zum Saum. Jede hat feste Länge und biegt sich nur über Winkel (0 = hängt, plus = nach hinten), darum dehnt und staucht sich nichts. Vier gedämpfte Glieder je Mann, jedes zieht das nächste nach.
//   Die hintere Bahn weht weiter aus als die vordere: So bleibt der Saum immer breit. Oben hängt er an der gezeichneten Schulter und folgt dem Rücken.
// · Rock: fünf überlappende Streifen, jeder eine geschlossene Fläche mit einem Knick. Der Schenkel hebt sie an (sofort), zurück fallen sie von selbst (Pendel). Dahinter dunkles Futter, damit nirgends ein Loch ist.
// · AT3LAUF.menge.viele() oder einfache Figur: gleiche Form ohne Wellen, Nachschwingen und Feinheiten.
var GEW=new WeakMap(),SP=5,RE=6,GX=new Float64Array(SP*(RE+1)),GY=new Float64Array(SP*(RE+1)),PX=0,PY=0,UMRISS='#29332d',TON=new Map();
function ton(c,k){var N=TON.get(k),t;if(!N)TON.set(k,N=new Map());t=N.get(c);if(t)return t;t='#'+[1,3,5].map(function(i){var x=parseInt(String(c).slice(i,i+2),16)||0;return Math.round(k<1?x*k:x+(255-x)*(k-1)).toString(16).padStart(2,'0')}).join('');N.set(c,t);return t}
function einfach(lod){return!!(lod||K.menge&&K.menge.viele&&K.menge.viele())}
function gewandAn(){return S.an&&S.gewand&&!!G.MG}
function mantel(a){return gewandAn()&&!!a.g&&!!G.MG.mantle(a.g)}
function tempo(a){return Math.max(0,a.gaitSpeed!=null?a.gaitSpeed:a.moveSpeed||0)/Math.max(.3,a.renderScale||1)}
/* PK3c: Zeit, wenn kein Kampf läuft */var ZEIT=0;function akte(a){var t=uhr(kampf(),ZEIT),k=a.g||a,W=GEW.get(k);if(!W||t<W.t||t-W.t>.6){var h=2166136261,s=String(a.id||k.id||''),i;for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
  W={t:t,tm:-9,tr:-9,gew:kl(((k.weight||80)-62)/46,0,1),saat:((h>>>0)%1000)/1000,w:[0,0,0,0],v:[0,0,0,0],ph:((h>>>0)%628)/100,cx:null,cy:0,vx:0,vy:0,sturm:0,s:[0,0,0,0,0],sv:[0,0,0,0,0]};GEW.set(k,W)}W.t=t;return W}
// Winkel der vier Glieder weiterrechnen. cx, cy = Brust im Bild des Körpers, hub = Körper tiefer, kipp = Neigung des ganzen Körpers
function schwinge(a,W,cx,cy,hub,kipp,ruhig,lang){var neu=W.cx===null,dt=neu?0:kl(W.t-W.tm,0,.1),v=tempo(a),r=kl(v/125,0,1.45),quer=vorwaerts(a)*(.3+.7*Math.abs(Math.cos(a.a||0))),steht=1-kl((Math.abs(kipp)-.5)/.5,0,1),y=cy+hub,i;
 W.tm=W.t;if(neu){W.cx=cx;W.cy=y}
 if(dt>0){W.vx+=(kl((cx-W.cx)/dt,-160,160)-W.vx)*(1-Math.exp(-22*dt));W.vy+=(kl((y-W.cy)/dt,-160,160)-W.vy)*(1-Math.exp(-22*dt));W.cx=cx;W.cy=y}
 W.sturm=a.state==='charge'?W.sturm+dt:0;W.r=r;W.steht=steht;
 // Zug nach hinten am Saum: Gehen rund 20°, Rennen 60 bis 70° (oben viel weniger, die ganze Bahn also schräg), nur die erste Zeit im Ansturm mehr
 var z=1.32*(1-Math.exp(-1.75*Math.pow(r,1.6)))/.826*quer+(a.state==='charge'?.25*Math.exp(-W.sturm/.5):0)+(a.dodgeTimer>0||a.jumpTimer>0?.3:0);z=kl(z,-.22,1.6);
 var stoss=ruhig?0:kl(W.vx*.006,-.45,.45)+kl(W.vy*.005,-.2,.28),ziel=(z+stoss)*steht+.03;
 if(neu||ruhig&&W.ruhig!==ruhig){for(i=0;i<4;i++){W.w[i]=ziel*(.55+.15*i);W.v[i]=0}}W.ruhig=ruhig;
 if(dt>0){var f=(15.5-5.5*W.gew)*Math.sqrt(28/lang),da=ruhig?1:.44+.08*W.gew,n=Math.ceil(dt/.017),d=dt/n,k;for(k=0;k<n;k++)for(i=0;i<4;i++){var q=ziel*(.6+.14*i),t=i?q*.45+(W.w[i-1]*1.12)*.55:q,F=f*(1.25-.12*i);W.v[i]+=((t-W.w[i])*F*F-2*da*F*W.v[i])*d;W.w[i]=kl(W.w[i]+W.v[i]*d,-.45,1.42)}
  W.ph=(W.ph+dt*(1.3+(8.5-2.6*W.gew)*Math.min(1.2,r)))%(P2*50)}}
// Bahnen auslegen. Gibt die Punkte in GX, GY (Bahn × Reihe)
function bahnen(W,back,cx,cy,hub,kipp,lang,ruhig){var r=Math.min(1.15,W.r),rueck=kl(Math.atan2(cx,20),-.3,.55)*W.steht,A=ruhig?0:(.035+.27*r*(1-.3*W.gew))*(.3+.7*W.steht),fach=(back?.1:.17)+.14*r,L=lang/RE,grund=1.5-hub,
  // Im Lauf sieht man den Mann halb von der Seite: Von vorn dreht sich die Bahn mit dem Wind auf, sonst bliebe hinter dem Rumpf nur eine Spitze zu sehen
  roll=kl((W.w[1]+W.w[2])*.5-.12,0,1)*W.steht*(back?.25:1),rc=Math.cos(roll)*8.4,rs=Math.sin(roll)*8.4,c,j;if(!back)rueck+=.38*roll;
 for(c=0;c<SP;c++){var s=c/2-1,x=cx-9.4-(back?0:2.4+.6*roll)+(s+1)*rc,y=cy-1.2+s*s*1.8*(1-roll*.5)+(s+1)*rs,o=c*(RE+1),boden=grund+(s-1)*1.2,falte=-1;GX[o]=x;GY[o]=y;
  for(j=1;j<=RE;j++){var u=(j-.5)/RE,p=u*4-1,i=p<0?0:p|0,w=p<0?W.w[0]*(u*4):i>2?W.w[3]:W.w[i]+(W.w[i+1]-W.w[i])*(p-i),an=Math.min(1,u*1.7);
   w=rueck*(1-an)+(w-kipp*W.steht)*an-s*fach*(.35+.65*u)*(back?1.15:1)+A*Math.sin(W.ph-u*4.4+s*.7)*u;
   w=kl(w,-.7,1.5);var x1=x,y1=y;x-=Math.sin(w)*L;y+=Math.cos(w)*L;
   if(W.steht>.5&&y>boden){y=Math.max(boden,y1-L*.5);x=x1+falte*Math.sqrt(L*L-(y-y1)*(y-y1));if(hub>10)falte=-falte}      // am Boden schleift er nach, beim Knien legt er sich in Falten
   GX[o+j]=x;GY[o+j]=y}}}
function punkt(s,u){var c=kl((s+1)*2,0,SP-1),i=Math.min(SP-2,c|0),f=c-i,q=Math.max(0,u*RE),j=Math.min(RE-1,q|0),g=q-j,o=i*(RE+1)+j,n=o+RE+1,a=(1-f)*(1-g),b=(1-f)*g,d=f*(1-g),e=f*g;PX=GX[o]*a+GX[o+1]*b+GX[n]*d+GX[n+1]*e;PY=GY[o]*a+GY[o+1]*b+GY[n]*d+GY[n+1]*e}
// PK3c (figur/zierrat.js, nur mit ?pk=1): dieselben Bahnen, nur gerechnet. Der neue Körper malt sie in Punkten. breit = halbe Breite des Rückens gegen den alten Körper
var TU={x:GX,y:GY,zahl:SP,reihen:RE,lang:0};
function tuch(a,back,cx,cy,hub,kipp,lod,zeit,breit){var m=G.MG&&G.MG.mantle(a.g);if(!m||!S.an||!S.gewand)return null;ZEIT=zeit||0;var W=akte(a),ruhig=einfach(lod),lang=m.length*.45+18,c,j,o;schwinge(a,W,cx,cy,hub,kipp,ruhig,lang);bahnen(W,back,cx,cy,hub,kipp,lang,ruhig);
 if(breit!==1)for(j=0;j<=RE;j++){var mx=GX[2*(RE+1)+j],my=GY[2*(RE+1)+j];for(c=0;c<SP;c++){o=c*(RE+1)+j;GX[o]=mx+(GX[o]-mx)*breit;GY[o]=my+(GY[o]-my)*breit}}TU.lang=lang;return TU}
// Saum: drei Faltenbögen und feste Fransen. e = Zugabe zur Länge in Punkten
var BOGEN=[.8,-.6,-.8,.6,.9,-.3,-.9,.2,.9,.1,-.8],ZACK=[.2,-.9,.8,-.5,1,-1,.6,-.7,.9,-.8,.1];
function saum(j,W){return BOGEN[j]+ZACK[(j+(W.saat*7|0))%11]*.85}
function umriss(ctx,W,lang,ein,fein){var j,n=fein?10:6,S1=1-ein/11,st=ein?2:1;ctx.beginPath();
 for(j=0;j<RE;j+=st){punkt(-S1,j?j/RE*(1-ein/lang):ein/lang*.6);j?ctx.lineTo(PX,PY):ctx.moveTo(PX,PY)}
 for(j=0;j<=n;j++){var s=-1+2*j/n;punkt(s*S1,1+(saum(j,W)-ein)/lang);ctx.lineTo(PX,PY)}
 for(j=RE-st;j>=0;j-=st){punkt(S1,j?j/RE*(1-ein/lang):ein/lang*.6);ctx.lineTo(PX,PY)}ctx.closePath()}
function keil(ctx,s,b0,b1,u0,u1,zug){for(var j=0;j<8;j++){var k=(j<4?j:7-j)/3,u=u0+(u1-u0)*k,b=b0+(b1-b0)*k;punkt(s+zug*u+(j<4?-b:b),u);j?ctx.lineTo(PX,PY):ctx.moveTo(PX,PY)}}
function strich(ctx,s,u0,u1){for(var j=0;j<=3;j++){punkt(s,u0+(u1-u0)*j/3);j?ctx.lineTo(PX,PY):ctx.moveTo(PX,PY)}}
// Von vorn: Der Umhang liegt über der hinteren Schulter und dem Rücken und geht dort ohne Kante in die Bahn dahinter über. Wird nach dem Rumpf gemalt, vor Kopf und vorderem Arm; benutzt die eben ausgelegten Bahnen
function schulter(a,ctx,brust){var m=G.MG.mantle(a.g);if(!m)return;var x=brust.x,y=brust.y,fuge=ctx.lineJoin,k=x*.15-9,bw=m.tier>25?2.1:1.5;
 // ein = Einzug: 0 = Kante des Tuchs, sonst Mitte der Borte. Außen ist es dieselbe Kante wie die der Bahn
 function rand(ein){var s=-1+ein/8.4;punkt(s,.36);ctx.moveTo(PX,PY);punkt(s,.17);ctx.lineTo(PX,PY);ctx.lineTo(GX[0]+ein,GY[0]+ein*.4);ctx.lineTo(x-7+ein*.4,y-4+ein);ctx.lineTo(x-2.5-ein*.6,y-4.2+ein);ctx.lineTo(x-1.8-ein,y+1);ctx.lineTo(x*.75-3.4-ein,y+7);ctx.lineTo(x*.45-5.8-ein,y+13);ctx.lineTo(k-ein*.5,y+18.5)}
 ctx.lineJoin='round';ctx.beginPath();rand(0);ctx.strokeStyle=UMRISS;ctx.lineWidth=2.2;ctx.stroke();punkt(-.45,.5);ctx.lineTo(PX,PY);ctx.closePath();ctx.fillStyle=m.color;ctx.fill();
 // eine Falte von der Schulter in die Bahn
 punkt(-.42,.42);ctx.fillStyle=ton(m.color,.68);ctx.beginPath();ctx.moveTo(x-5,y-1);ctx.lineTo(x*.8-6.3,y+7);ctx.lineTo(PX,PY);ctx.lineTo(x*.9-9,y+5);ctx.fill();
 ctx.beginPath();rand(bw/2);ctx.strokeStyle=m.trim;ctx.lineWidth=bw;ctx.stroke();
 if(m.pattern>=1){ctx.beginPath();punkt(-.74,.42);ctx.moveTo(PX,PY);punkt(-.74,.2);ctx.lineTo(PX,PY);ctx.lineTo(x-7.5,y-.6);ctx.lineWidth=1;ctx.stroke()}
 if(m.pattern>=2){ctx.fillStyle=m.trim;ctx.fillRect(x-7.5,y+1.5,2.4,2.4);ctx.fillRect(x*.7-8.5,y+8.5,2,2)}
 if(m.pattern>=3){ctx.beginPath();ctx.moveTo(x-9,y-1.6);ctx.lineTo(x-6.6,y-2.6);ctx.lineTo(x-3.4,y-2.6);ctx.lineTo(x-3,y+1.5);ctx.strokeStyle='#e0d9bd';ctx.lineWidth=2.6;ctx.stroke()}
 ctx.lineJoin=fuge}
function umhang(a,ctx,back,brust,hub,kipp,lod){var m=G.MG.mantle(a.g);if(!m)return;var W=akte(a),ruhig=einfach(lod),lang=m.length*.45+18,fein=!ruhig,y,j;
 schwinge(a,W,brust.x,brust.y,hub,kipp,ruhig,lang);bahnen(W,back,brust.x,brust.y,hub,kipp,lang,ruhig);
 var bw=m.tier>25?2.1:1.5,farbe=m.color,d=ton(farbe,.68),h=ton(farbe,1.16),innen=ton(farbe,.5);
 var fuge=ctx.lineJoin;ctx.lineJoin='round';umriss(ctx,W,lang,0,fein);ctx.strokeStyle=UMRISS;ctx.lineWidth=2.2;ctx.stroke();ctx.fillStyle=m.trim;ctx.fill();
 umriss(ctx,W,lang,bw,fein);ctx.fillStyle=farbe;ctx.fill();
 // Falten: Schatten in den Tälern, Licht auf den Graten. Von vorn sieht man neben dem Körper die dunkle Innenseite
 ctx.fillStyle=d;ctx.beginPath();keil(ctx,-.42,.03,.14,.1,.95,.06);keil(ctx,.18,.03,.15,.06,.95,.04);if(back)keil(ctx,.66,.02,.1,.12,.95,.05);ctx.fill();
 if(fein){ctx.fillStyle=h;ctx.beginPath();keil(ctx,-.66,.03,.07,.12,.93,.03);keil(ctx,-.1,.03,.08,.1,.93,.04);if(back)keil(ctx,.44,.02,.06,.1,.93,.05);ctx.fill()}
 if(!back){ctx.fillStyle=innen;ctx.beginPath();keil(ctx,.76,.12,.18,.05,.95,0);ctx.fill()}
 if(m.pattern>=1&&fein){ctx.beginPath();strich(ctx,-.74,.08,.93);strich(ctx,.74,.08,.93);ctx.strokeStyle=m.trim;ctx.lineWidth=1;ctx.stroke()}
 if(m.pattern>=2&&fein){ctx.fillStyle=m.trim;for(y=9;y<lang-4;y+=8){punkt(-.3,y/lang);ctx.fillRect(PX-1.5,PY-1.5,3,3);punkt(.3,(y+3)/lang);ctx.fillRect(PX-1,PY-1,2,2)}}
 if(m.pattern>=4){ctx.beginPath();if(fein){punkt(-.45,.14);ctx.moveTo(PX,PY);punkt(.35,.34);ctx.lineTo(PX,PY);punkt(.4,.14);ctx.moveTo(PX,PY);punkt(-.45,.34);ctx.lineTo(PX,PY)}
  for(j=0;j<10;j++){punkt(-.95+j*.21,.97);ctx.moveTo(PX,PY);punkt(-.95+j*.21,1+(2.8+(j*7%3)*.7)/lang);ctx.lineTo(PX,PY)}ctx.strokeStyle=m.trim;ctx.lineWidth=1.3;ctx.stroke()}
 if(m.pattern>=3){ctx.beginPath();for(j=0;j<=4;j++){punkt(j/2-1,-0);j?ctx.lineTo(PX,PY+1.5):ctx.moveTo(PX,PY+1.5)}ctx.strokeStyle='#e0d9bd';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#8b8468';for(j=0;j<5;j++){punkt(-.85+j*.42,.04);ctx.fillRect(PX-.5,PY+(j&1),1.2,2)}}
 if(back){ctx.fillStyle=m.trim;punkt(-1,0);ctx.fillRect(PX-.5,PY-1.5,3,3);punkt(1,0);ctx.fillRect(PX-2.5,PY-1.5,3,3)}ctx.lineJoin=fuge}
// ── Rock ── Winkel plus = nach vorn. Streifen von hinten (0) nach vorn (4)
var LANG=[12.5,11.2,13.4,11.6,12.8],LAST=[.95,.75,.5,.8,1],Q=[];for(var i1=0;i1<5;i1++)Q.push(new Float64Array(10));
function rockNeu(a,ctx,x0,tuch,A,lod){if(!A.l_kn||!A.r_kn||!A.l_hp||!A.r_hp)return false;var W=akte(a),ruhig=einfach(lod),dt=W.tr<0?0:kl(W.t-W.tr,0,.1),r=kl(tempo(a)/125,0,1.3),quer=vorwaerts(a),i,n,k;
 var l=Math.atan2(A.l_kn.x-A.l_hp.x,Math.max(1,A.l_kn.y-A.l_hp.y)),re=Math.atan2(A.r_kn.x-A.r_hp.x,Math.max(1,A.r_kn.y-A.r_hp.y)),hin=kl(Math.min(l,re),-1.1,1.15),vo=kl(Math.max(l,re),-1.1,1.15),neu=W.tr<0;W.tr=W.t;
 var haengt=-.2*r*quer,f=19-7*W.gew,da=.3+.12*W.gew;n=Math.max(1,Math.ceil(dt/.017));
 for(i=0;i<5;i++){var auf=i<2?Math.min(hin,0)*LAST[i]+Math.max(hin,0)*.8:i>2?Math.max(vo,0)*LAST[i]+Math.min(vo,0)*.8:(hin+vo)*.5;
  if(neu||ruhig){W.s[i]=auf;W.sv[i]=0}else for(k=0;k<n&&dt>0;k++){var d=dt/n,s=W.s[i],z=i===2?auf:haengt*.5+auf*.5;W.sv[i]+=((z-s)*f*f-2*da*f*W.sv[i])*d;s+=W.sv[i]*d;
   // Der Schenkel hebt den Streifen an, er kann nicht hindurch
   var drin=i<2?s-auf:i>2?auf-s:0;if(drin>0){s+=(i<2?-1:1)*drin*(1-Math.exp(-45*d));if(i<2?W.sv[i]>0:W.sv[i]<0)W.sv[i]*=.5}W.s[i]=kl(s,-1.2,1.25)}
  // Fläche: oben am Gurt fest, Knick auf halber Länge, unten zieht es wieder nach unten
  var w1=W.s[i],w2=w1*.78+(ruhig?0:haengt*.2-kl(W.sv[i]*.035,-.3,.3)),L=LANG[i],x=x0+(i-2)*4,y=-28.5,q=Q[i],mx=x+Math.sin(w1)*L*.5,my=y+Math.cos(w1)*L*.5,ex=mx+Math.sin(w2)*L*.5,ey=my+Math.cos(w2)*L*.5,c1=Math.cos(w1*.7),s1=Math.sin(w1*.7),c2=Math.cos(w2),s2=Math.sin(w2),b=3.1;
  q[0]=x-2.9;q[1]=x+2.9;q[2]=mx-c1*b;q[3]=my+s1*b;q[4]=mx+c1*b;q[5]=my-s1*b;q[6]=ex-c2*b;q[7]=ey+s2*b;q[8]=ex+c2*b;q[9]=ey-s2*b}
 // Zwei Lagen: 0, 2 und 4, darüber 1 und 3. Je Lage ein Umriss, eine Fläche, eine Schattenkante
 var dk=ton(tuch,.66),fuge=ctx.lineJoin;ctx.lineJoin='round';
 ctx.fillStyle='#33302a';ctx.beginPath();ctx.moveTo(x0-10,-29);for(i=0;i<5;i++){q=Q[i];ctx.lineTo((q[2]+q[6]+q[4]+q[8])*.25,(q[3]+q[5])*.2+(q[7]+q[9])*.3)}ctx.lineTo(x0+10,-29);ctx.fill();
 ctx.strokeStyle=UMRISS;ctx.lineWidth=1.7;
 for(k=0;k<2;k++){ctx.beginPath();for(i=k;i<5;i+=2)streif(ctx,Q[i]);ctx.stroke();ctx.fillStyle=tuch;ctx.fill();if(ruhig)continue;
  ctx.fillStyle=dk;ctx.beginPath();for(i=k;i<5;i+=2)kante(ctx,Q[i]);ctx.fill()}
 ctx.lineJoin=fuge;return true}
function streif(ctx,q){ctx.moveTo(q[0],-28.5);ctx.lineTo(q[2],q[3]);ctx.lineTo(q[6],q[7]);ctx.lineTo(q[8]+(q[4]-q[8])*.14,q[9]+(q[5]-q[9])*.14);ctx.lineTo(q[4],q[5]);ctx.lineTo(q[1],-28.5)}
function kante(ctx,q){ctx.moveTo(q[0],-28.5);ctx.lineTo(q[2],q[3]);ctx.lineTo(q[6],q[7]);ctx.lineTo(q[6]*.66+q[8]*.34,q[7]*.66+q[9]*.34);ctx.lineTo(q[2]*.68+q[4]*.32,q[3]*.68+q[5]*.32)}

K.los=0;S.bahn={x:GX,y:GY,zahl:SP,reihen:RE};S.streifen=Q;S.akte=function(g){return GEW.get(g)};K.mantel=mantel;K.umhang=umhang;K.schulter=schulter;K.nachform=nachform;K.stoff=stoff;K.rock=rock;K.haar=haar;K.haarNach=haarNach;K.takt=takt;K.schwung=S;S.tuch=tuch;S.eigen=eigen;S.wolken=wolken;S.von=function(a){return wer.get(a)};S.abstand=abstand;
var AL='self.AT3LAUF';
K.teil('schwung',{vor:vor,nach:nach,stellen:[
 ['objects.sort((a,b)=>a.y-b.y);objects.forEach(',AL+'?.staub?.(ctx,b,objects);objects.sort((a,b)=>a.y-b.y);objects.forEach('],
 ['still=!!a.bodyView,x0=back?0:-5;','still=!!a.bodyView,x0=back?0:-5,RS=still?null:'+AL+'?.stoff?.(a);'],
 ['return{x:cx+s*half+trail*Math.pow(u,1.6)+wave,y:u*len*','return{x:cx+s*half+trail*Math.pow(u,1.6)+wave+(RS?RS.mx*u*u:0),y:(RS?RS.my*u*u:0)+u*len*'],
 ['if(!a.unarmored&&!(BG&&M.beltArt.deckt(BG)))for(','if(!a.unarmored&&!(BG&&M.beltArt.deckt(BG))&&!(!portrait&&'+AL+'?.rock?.(a,rect,pelvis.x,cloth,anchors,ctx,figLod)))for('],
 // Gewand: von vorn liegt der Umhang hinter allem, wird aber erst gemalt, wenn die Schultern feststehen; von hinten über Rumpf und Armen
 ['if(!a.unarmored&&!back)drawMantle(g,a,back);const anchors={};','const GW=!KN&&!a.unarmored&&!portrait&&!a.bodyView&&'+AL+'?.mantel?.(a);if(!a.unarmored&&!back&&!GW)drawMantle(g,a,back);const anchors={};'],
 ["if(M.figureDecor&&!a.bodyView)M.figureDecor(a,{layer:'back',","if(GW&&!back)"+AL+".umhang(a,ctx,false,chest,bodyLift,bodyTilt,figLod);if(M.figureDecor&&!a.bodyView)M.figureDecor(a,{layer:'back',"],
 ['if(!a.unarmored&&back)drawMantle(g,a,true);','if(GW&&back)'+AL+'.umhang(a,ctx,true,chest,bodyLift,bodyTilt,figLod);else if(GW)'+AL+'.schulter(a,ctx,chest);else if(!a.unarmored&&back)drawMantle(g,a,true);'],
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
