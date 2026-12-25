// WAS DIE DATEI TUT: Die Szene zum Heavy-Metal-Lied „Hail the Hound“ der Skeleton Crew (BARDE_FAHRPLAN.md): Die drei besingen den Höllenhund, und die Erde bebt, weil Pudding, eine sehr dicke Englische Bulldogge, hereinwatschelt. Er hechelt, bellt, kratzt sich, frisst Gluttonius' Suppe, jault das Solo mit und schläft auf Dormius ein. self.L4BARDEHOUND.
// Geladen erst, wenn das Lied „hailthehound“ dran ist; barde/auftritt.js führt sie. Aus der Stelle im Lied folgt das ganze Bild (reine Rechnung, auch in Node), darum stimmt es auch nach einer Unterbrechung, ab einer Zeile im Lieder-Editor, bei jedem Tempo und ohne Ton.
// Wann etwas passiert, steht nur in barde/stil/hound-takt.js (AT3HOUND), dieselbe Liste macht im Klangkern den Ton. Gezählt wird in Viertelschlägen ab Liedanfang.
// · fuehre({t, z0, bpm, mund, stimmen}) je Bild: t = Zeit im Lied in s, z0 = Anfang jeder Zeile in s, stimmen.H = Maul aus dem Ton (null ohne Ton, dann aus der Tafel). ende() = Lied vorbei, Pudding watschelt noch hinaus und Dormius steht auf. weg() = sofort alles weg.
// · Tullius, Gluttonius und Dormius sind die Originalfiguren und fragen über szene(f) nach ihrem Bild. Neue Haltungen und Hund (Rasse „bulldogge“ aus dist/hund.js, nur dicker): tools/bd-hound-bild.cjs, Lagen in barde-hound.json.
// · Drunter und drüber: Pudding liegt und sitzt vor Tullius, Helm und Tuch; der Napf steht vor ihm. Auf Dormius liegt er vor dessen Beinen und vor Gluttonius' Kette, die am Pfahl herunterhängt (VORG), aber hinter Helm und Tuch. Tränen, Staub und Duft liegen über allem.
// · Leistung: je Bild ein drawImage für den Hund und eines für die Harfe am Pfahl; Napf, Staub, Tränen sind kleine Rechtecke. Danach ist alles entfernt.
// Pudding ist nur Gast: nichts im Spielstand, nicht zu fangen, nicht zu kaufen. Notausschalter ?bdhound=0 (dann kommt das Lied im Spiel nicht vor und singt im Editor ohne Szene), ?bd=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,X=root.AT3HOUND||(NODE?require('../barde/stil/hound-takt.js'):null);
var VORG=1498.1,LIEGT={x:833,y:1518},NAPF={x:899,y:1521},FRISST=877,ANLAUF=892,D0={x:904,y:1483},DS={x:889,y:1495},OBEN={x:884,y:1495},UNTEN={x:858,y:1519},DRAUSSEN=765,JE=6.1,ZEILEN=14;
function klemm(u){return u<0?0:u>1?1:u}
function weich(u){u=klemm(u);return u*u*(3-2*u)}
function misch(a,b,u){return a+(b-a)*u}
// Stelle im Lied: Z.b = Schlag seit Liedanfang, Z.k = Zeile (−1 Vorspiel), Z.s = Sekunden je Schlag
function stelle(t,z0,bpm,Z){var k=-1;while(k+1<z0.length&&t>=z0[k+1]-1e-4)k++;Z.s=60/bpm;Z.t=t;Z.k=k;Z.b=(t-z0[0])/Z.s+X.ERSTE;return Z}
var MAUL=null;function maulTafel(b){if(!X)return 0;if(!MAUL)MAUL=X.maul();for(var i=0,w=0;i<MAUL.length&&MAUL[i][0]<=b;i++)if(b<MAUL[i][1])w=Math.max(w,MAUL[i][2]);return w}
// Letzter Eintrag einer Tafel, der schon angefangen hat
function bei(T,b){var r=null;for(var i=0;i<T.length&&T[i][0]<=b;i++)r=T[i];return r}
// Schritte: wie weit ist er auf Weg w (0 bis Zahl der Schritte)? Er wuchtet sich in der ersten Hälfte jedes Schritts vorwärts
var WEGE={};function weg_(w){return WEGE[w]||(WEGE[w]=X.SCHRITT.filter(function(s){return s[2]===w}).map(function(s){return s[0]}))}
function gang(w,b,bis){var L=weg_(w),i=0;while(i<L.length&&L[i]<=b)i++;if(!i)return 0;var a=L[i-1],e=i<L.length?L[i]:bis;return i-1+weich((b-a)/Math.max(.35,Math.min(1.3,e-a)*.86))}
// Erschütterung: V.d = Sekunden seit dem letzten Tritt, V.v = Stärke (Hinfallen 1, Schritte weniger)
function beben(Z,V){var a=bei(X.SCHRITT,Z.b),p=bei(X.PLUMPS,Z.b),g=a&&a[2]!==2&&a[2]!==4?a:null;V.d=99;V.v=0;if(g){V.d=(Z.b-g[0])*Z.s;V.v=.34*g[1]}if(p&&(!g||p[0]>=g[0])){V.d=(Z.b-p[0])*Z.s;V.v=p[1]}return V}
function huepf(V,h,T){var u=V.d/T;if(u<0||u>=1.55)return 0;h*=V.v;if(u<1)return h*4*u*(1-u);u=(u-1)/.55;return h*.25*4*u*(1-u)}
// ── Pudding ── V = {da, x, y, fy, r, n, li, a}
function hund(Z,V){var b=Z.b,E=X.E,q,u,w,p;V.da=true;V.li=false;V.a=1;V.x=LIEGT.x;V.y=LIEGT.y;V.fy=LIEGT.y;V.r='steh';V.n=0;
 function geht(r,s){V.r=r;V.n=((Math.floor(s*4)%8)+8)%8}
 function biss(){q=bei(X.BELL,b+.03);u=q?b-q[0]:9;return u<.42?u<.05?0:u<.24?1:u<.34?2:3:-1}
 if(b<E.plumps){w=weg_(1).length;u=gang(1,b,E.plumps);V.x=LIEGT.x-(w-u)*JE;V.a=klemm((V.x-DRAUSSEN)/8);V.da=V.a>0;if(b>=E.plumps-.85){V.r='fall';V.n=Math.min(3,Math.floor((b-E.plumps+.85)/.85*4));return V}geht('geh',u);return V}
 if(b<E.hechel-.1){V.r='platsch';V.n=b<E.plumps+.35?0:1;return V}
 if(b<44){q=bei(X.HECHEL,b);V.r='hechel';V.n=(q&&q[1]&&b-q[0]<.42?1:0)+(b%6.5<.5?2:0);return V}
 if(b<E.lefze){V.r='knurr';V.n=Math.floor(Z.t*21)&1;return V}
 if(b<E.refrain-.25){for(q=0;q<X.LEFZE.length&&X.LEFZE[q][0]<=b;q++);V.r='flatter';V.n=q%4;return V}
 if(b<E.auf){w=biss();V.r='sitz';V.n=b%5.3<.35?1:0;if(b>=E.kratz[0]&&b<E.kratz[1]||b>=E.kratz2[0]&&b<E.kratz2[1]){V.r=w===1||w===2?'kratzb':'kratz';V.n=Math.floor(b*8)&3}else if(w>=0){V.r='bell';V.n=w}return V}
 if(b<E.gang){w=biss();if(b<E.auf+.8){V.r='auf';V.n=Math.floor((b-E.auf)/.8*3)}else if(w===1||w===2){V.r='gehb';V.n=0}return V}
 if(b<E.friss){u=gang(2,b,E.friss);p=weg_(2).length;V.x=misch(LIEGT.x,FRISST,u/p);V.y=V.fy=misch(LIEGT.y,NAPF.y-.8,u/p);w=biss();geht(w===1||w===2?'gehb':'geh',u);return V}
 V.x=FRISST;V.y=V.fy=NAPF.y-.8;
 if(b<E.leer){V.r='friss';q=bei(X.SCHLABBER,b);V.n=q&&b<q[0]+q[1]?1+2*(Math.floor(b*5)&1):2*(Math.floor(b*3)&1);return V}
 if(b<E.solo){V.r='ruelps';u=b-E.ruelps;V.n=u<0?0:u<.5?1:2;return V}
 if(b<E.los){V.r='jaul';q=bei(X.JAUL,b);u=q?b-q[0]:9;V.n=q&&u<q[1]?u<.14?1:2+(Math.floor(Z.t*5.4)&1):0;if(b>=107.6){V.r='sitz';V.n=0}return V}
 // Er nimmt rückwärts Anlauf, wie ein Karren, und springt dann auf Dormius
 if(b<E.sprung){V.li=true;u=gang(3,b,E.sprung);V.x=misch(FRISST,ANLAUF,u/3);geht('geh',9-u);return V}
 if(b<E.landung){V.li=true;u=b-E.sprung;V.r='sprung';V.n=u<.5?0:1;V.x=misch(ANLAUF,OBEN.x,weich(u));V.y=misch(NAPF.y-.8,OBEN.y,u)-15*4*u*(1-u);if(u>.45)V.fy=VORG;return V}
 V.li=true;V.x=OBEN.x;V.y=OBEN.y;V.fy=VORG;
 if(b<E.schlaf){V.r='platz';V.n=b<E.landung+.35?0:1;return V}
 if(b>=E.furz&&b<E.furz+E.furzDauer-.1){V.r='furz';V.n=Math.floor(Z.t*(b<E.furz+E.furzDauer*.8?23:34))&3;return V}
 if(b<E.schluss){q=bei(X.SCHNARCH,b);u=q?(b-q[0])/q[1]:9;V.r='schlaf';V.n=u<.2?1:u<.6?2:u<.95?3:0;return V}
 if(b<E.hoch){V.r='wach';V.n=b<E.wach+1.5?0:1;return V}
 if(b<E.runter){V.r=b<E.hoch+.9?'hoch':'steh';V.n=V.r==='hoch'?Math.floor((b-E.hoch)/.9*3):0;return V}
 if(b<E.fort){u=b-E.runter;V.r='sprung';V.n=u<.5?0:1;V.x=misch(OBEN.x,UNTEN.x,weich(u));V.y=misch(OBEN.y,UNTEN.y,u*u)-7*4*u*(1-u);if(u>.35)V.fy=UNTEN.y;return V}
 u=(b-E.fort)*2;u=Math.floor(u)+weich((u%1)/.86);V.x=UNTEN.x-u*JE;V.y=V.fy=UNTEN.y;V.a=klemm((V.x-DRAUSSEN)/8);V.da=V.a>0;geht('geh',u);return V}
function vorbei(){return X.E.fort+(UNTEN.x-DRAUSSEN)/JE/2}
// ── Der Napf mit Gluttonius' Suppe ── voll 1 bis 0
function napf(Z,V){var b=Z.b;V.x=NAPF.x;V.y=V.fy=NAPF.y;V.voll=1-klemm((b-X.E.friss)/(X.E.leer-1-X.E.friss));V.a=klemm(b/1.5);V.da=true;return V}
// ── Die drei ── E = [Reihe, Bild] im eigenen Bogen, null = wie gewohnt
function tullius(Z,m,E){var b=Z.b,K=X.E;
 if(b>=48&&b<K.refrain-.3){E[0]='faust';E[1]=(Math.floor(b)&1)*3+m;return E}
 if(b>=K.stille&&b<K.furz-.4){E[0]='leise';E[1]=m;return E}
 if(b>=K.furz-.4&&b<K.schluss-.1){E[0]=b<K.furz+.6?'staun':'weg';E[1]=b<K.furz+.6?0:b<K.furz+1.6?0:1;return E}
 if(b>=K.landung&&b<K.landung+3||b>=K.plumps&&b<K.plumps+2){E[0]='staun';E[1]=b%4.7<.3?1:0;return E}return null}
function gluttonius(Z,m,E){var b=Z.b,K=X.E;
 if(b>=84&&b<K.friss-.2&&!m){E[0]='schau';E[1]=b%4<.3?1:0;return E}
 if(b>=K.friss-.2&&b<K.solo+4){E[0]='wein';E[1]=(Math.floor(b/2)&1)*3+m;return E}
 if(b>=K.furz+.5&&b<K.schluss-.1){E[0]='nase';E[1]=b%2.6<.4?1:0;return E}return null}
// Dormius: S.dx, S.dy = neben seinem Platz, S.harfe = sein Instrument lehnt am Pfahl
function dormius(Z,m,E,S){var b=Z.b,K=X.E,z=vorbei(),u;S.dx=S.dy=0;S.harfe=false;if(b<K.nickt||b>=z+3)return null;
 if(b<K.nickt+2){E[0]='nick';E[1]=0;return E}S.harfe=true;
 u=b<K.sitzt?(b-K.nickt-2)/(K.sitzt-K.nickt-2):b>z+1?1-(b-z-1)/2:1;S.dx=Math.round(misch(0,DS.x-D0.x,weich(u))*2)/2;S.dy=Math.round(misch(0,DS.y-D0.y,weich(u))*2)/2;
 if(b<K.sitzt||b>z+1){E[0]='nick';E[1]=1;return E}
 if(m||b>=K.schlaf&&b<K.stille){E[0]='traum';E[1]=m}else{E[0]=b>=K.landung&&b<K.runter+.5?'platt':'sitz';E[1]=[0,1,2,1][Math.floor(b/1.6)&3]}return E}
function weint(b){return b>=X.E.friss+.6&&b<X.E.solo+4}
var REIN={stelle:stelle,hund:hund,napf:napf,tullius:tullius,gluttonius:gluttonius,dormius:dormius,beben:beben,huepf:huepf,maulTafel:maulTafel,vorbei:vorbei,LIEGT:LIEGT,NAPF:NAPF,OBEN:OBEN,DS:DS,D0:D0,DRAUSSEN:DRAUSSEN,ZEILEN:ZEILEN};
if(NODE){module.exports=REIN;return}

var L4=root.L4,D=root.document;if(!L4||root.L4BARDEHOUND||/[?&](bd|bdhound)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SRC=D.currentScript&&D.currentScript.src||'',HIER=SRC.replace(/[^/?#]*([?#].*)?$/,''),Q=(SRC.match(/\?v=[^&#]+/)||[''])[0],LAD=null,B=null,GB=null,DB=null;
var AN=false,ST={k:-1,b:0,s:.4,t:0},H={},N={},V={d:99,v:0},SD={dx:0,dy:0},SX={dx:0,dy:0},E={T:['',0],G:['',0],D:['',0]},EE=['',0],F={},FIG=null,ALTF=null,TOPF=null,ENDE=null,RAF=0,ZEIT=null;
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function hol(n){return root.fetch(HIER+n+Q).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})}
function blatt(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){var c=L4._leinwand(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=function(){no(new Error(n))};i.src=HIER+'barde-hound-'+n+'.png'+Q})}
function takt(){return root.AT3HOUND?Promise.resolve():new Promise(function(ok,no){var s=D.createElement('script');s.src=HIER+'../barde/stil/hound-takt.js'+Q;s.onload=ok;s.onerror=function(){s.remove();no(new Error('hound-takt.js'))};D.head.appendChild(s)})}
function laden(){return LAD||(LAD=Promise.all([takt(),hol('barde-hound.json'),hol('barde-trio.json')].concat(['tullius','gluttonius','dormius','hund'].map(blatt))).then(function(a){X=root.AT3HOUND;var d=a[1],t=a[2],T=root.L4BARDETRIO;d.T.bogen=a[3];d.G.bogen=a[4];d.D.bogen=a[5];d.hund.bogen=a[6];
 // Ihre gewohnten Bögen noch einmal als Szenenbogen, damit sie auch beim Hüpfen ihr normales Bild behalten
 function wie(w){return T&&T[w].bogen?{bogen:T[w].bogen,col:t.col,spalten:t.spalten,cw:t[w].cw,ch:t[w].ch,ax:t[w].ax,ay:t[w].ay,p:t[w].p,dx:0,dy:0,boden:0}:null}
 GB=wie('G');DB=wie('D');B=d;return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD Hound:',e);return false}))}
function mitHub(d,h,dx,dy){var y=huepf(V,h,.3);y=Math.round(y*2)/2;d.dx=dx;d.dy=dy-y;d.boden=dy;return d}
function frage(an,nurD){var T=root.L4BARDETRIO;root.L4BARDE.szene(an&&!nurD?function(e,m){if(!tullius(ST,m,EE))return null;e[0]=EE[0];e[1]=EE[1];e[2]=0;return B.T}:null);if(!T)return;
 T.G.szene(an&&!nurD?function(e,m){return gluttonius(ST,m,e)?mitHub(B.G,5,0,0):GB&&V.d<.5?mitHub(GB,5,0,0):null}:null);
 T.D.szene(an?function(e,m){return dormius(ST,m,e,SD)?mitHub(B.D,4,SD.dx,SD.dy):DB&&V.d<.5?mitHub(DB,4,0,0):null}:null)}
function aufbauen(){var L=L4.figuren(),i;AN=true;ENDE=null;frage(true);for(i=0;i<L.length;i++)if(L[i].id==='bd11-dormius'){FIG=L[i];ALTF=[FIG.y,FIG.fy,FIG.bw,FIG.bh,FIG.unten];FIG.bw=Math.max(FIG.bw,66);FIG.bh=Math.max(FIG.bh,92);FIG.unten=Math.max(FIG.unten||0,18)}
 i=root.L4BARDE.topfBild;TOPF=i?{b:i,y:i.y}:null}
function topf(an){if(!TOPF)return;var y=TOPF.y-(an?Math.round(huepf(V,7,.32)*2)/2:0);if(TOPF.b.y!==y){TOPF.b.y=y;L4.neuZeichnen()}}
function abbauen(){if(!AN)return;AN=false;ENDE=null;frage(false);topf(false);TOPF=null;if(FIG&&ALTF){FIG.fy=ALTF[1];FIG.bw=ALTF[2];FIG.bh=ALTF[3];FIG.unten=ALTF[4]}FIG=ALTF=null;for(var k in F)if(F[k]){L4.entferne(k);F[k]=null}L4.neuZeichnen()}
function zeig(id,an,male){if(an&&!F[id])F[id]=L4.figur({id:id,name:id==='bd-hound-hund'?'Pudding':'Hail the Hound',x:0,y:0,fy:0,bw:1,bh:1,unten:1,male:male});if(!an&&F[id]){L4.entferne(id);F[id]=null}return F[id]}
function kasten(f,x,oben,unten,bw,fy){f.x=x;f.y=f.fy=fy;f.bw=bw;f.bh=Math.max(1,fy-oben);f.unten=Math.max(1,unten-fy)}
function stellen(){var h=B.hund,f;hund(ST,H);napf(ST,N);beben(ST,V);dormius(ST,0,EE,SX)||(SX.dx=SX.dy=0,SX.harfe=false);if(ENDE!=null)N.a=klemm(1-(ST.b-ENDE.b)/3);
 if(FIG)FIG.fy=D0.y+SX.dy;topf(true);
 f=zeig('bd-hound-hund',H.da,maleHund);if(f)kasten(f,H.x,H.y-h.ay-3,H.y+h.fh-h.ay+3,h.fw/2+12,H.fy);
 f=zeig('bd-hound-napf',N.a>0,maleNapf);if(f)kasten(f,N.x,N.y-30,N.y+4,14,N.fy);
 f=zeig('bd-hound-harfe',SX.harfe,maleHarfe);if(f)kasten(f,D0.x,D0.y-B.D.ay,D0.y+6,32,D0.y-.1);
 f=zeig('bd-hound-klein',staubig()||weint(ST.b)||duftet()||schlaeft(),maleKlein);if(f)kasten(f,872,1425,1540,90,1533)}
function fuehre(o){if(!B)return;stelle(o.t,o.z0,o.bpm,ST);if(!AN)aufbauen();ST.maul=o.stimmen&&o.stimmen.H!=null?o.stimmen.H:o.stimmen?0:maulTafel(ST.b);tullius(ST,0,E.T)||(E.T[0]='');gluttonius(ST,0,E.G)||(E.G[0]='');dormius(ST,0,E.D,SX)||(E.D[0]='');stellen()}
// Nach dem Lied: Tullius und Gluttonius verbeugen sich schon, Pudding watschelt noch hinaus, dann rappelt Dormius sich auf
function ende(){if(!AN)return;if(ST.b<X.E.schluss){weg();return}frage(true,true);ENDE={t:jetzt(),b:ST.b,lt:ST.t};schleife()}
function nach(){if(ENDE==null)return;var d=(jetzt()-ENDE.t)/1000;ST.b=ENDE.b+d/ST.s;ST.t=ENDE.lt+d;if(d<0||ST.b>=vorbei()+3){abbauen();return}stellen()}
function schleife(){if(!RAF&&ZEIT==null)RAF=root.requestAnimationFrame(function(){RAF=0;nach();if(ENDE!=null)schleife()})}
function weg(){abbauen()}
// ── Malen ──
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function halb(v){return Math.round(v*2)/2}
function zelle(g,d,i,x,y,li,ax,ay,w,h){var s=d.sk,qx=(i%d.spalten)*w*s,qy=Math.floor(i/d.spalten)*h*s;x=halb(x);y=halb(y);if(li){g.save();g.translate(x,y);g.scale(-1,1);L4.zelle(g,d.bogen,qx,qy,w*s,h*s,-ax,-ay,w,h);g.restore()}else L4.zelle(g,d.bogen,qx,qy,w*s,h*s,x-ax,y-ay,w,h)}
function punkt(n){var d=B.hund,p=d.p[d.col[H.r][0]+H.n][n];return{x:H.x+(H.li?-1:1)*p[0],y:H.y+p[1]}}
function maleHund(g){var d=B.hund,z,e,m;if(H.a<1)g.globalAlpha=H.a;zelle(g,d,d.col[H.r][0]+H.n,H.x,H.y,H.li,d.ax,d.ay,d.fw,d.fh);g.globalAlpha=1;
 if(H.r==='flatter'||H.r==='hechel'){m=punkt('maul');for(z=0;z<(H.r==='flatter'?6:1);z++){e=(ST.t*2.6+z*.37)%1;g.globalAlpha=1-e*e;R(g,halb(m.x+(H.r==='flatter'?(4+3*(z%3))*e*1.7:1)),halb(m.y+2-(H.r==='flatter'?(6+2*(z%4))*e:0)+15*e*e),1,1,z%2?'#f3f0e4':'#cfd8dc')}g.globalAlpha=1}}
function maleHarfe(g){var d=B.D;zelle(g,d,d.col.harfe[0],D0.x,D0.y,false,d.ax,d.ay,d.cw,d.ch)}
var ZEILE=[9,8.5,8.5,8,7.5,7,6.5];
function maleNapf(g){var x=N.x,y=N.y,i,b,o='#1b1815',u;g.globalAlpha=N.a;R(g,x-8,y-.5,17,1.5,'rgba(29,22,12,.3)');R(g,x-9,y-8,18,1.5,o);
 for(i=0;i<7;i++){b=ZEILE[i];R(g,x-b-.5,y-7+i,2*b+1,1,o);R(g,x-b+.5,y-7+i,2*b-1,1,'#7f8587');R(g,x-b+1.5,y-7+i,3,1,'#b4baba');R(g,x+b-4,y-7+i,3.5,1,'#5a6062')}R(g,x-6.5,y,13,.5,o);R(g,x+1.5,y-4.5,2.5,2,'#63696b');
 R(g,x-10,y-9.5,20,2.5,o);R(g,x-8.5,y-10.5,17,1,o);R(g,x-9.5,y-9,19,1.5,'#a9afaf');R(g,x-8,y-10,16,1,'#c6cbca');R(g,x-8,y-9.5,16,1.5,'#26292c');
 if(N.voll>.03){b=4+4*N.voll;R(g,x-b,y-9.5+.5*Math.round(2*(1-N.voll)),2*b,1+.5*Math.round(N.voll),'#b9762c');R(g,x-b+1,y-9.5+.5*Math.round(2*(1-N.voll)),b*.8,.5,'#e0a552');if(N.voll>.4){R(g,x+1,y-10,2,1,'#d9622b');R(g,x+4.5,y-9.5,1.5,1,'#7d9a3c');R(g,x-4,y-10,1.5,1,'#d9622b')}
  for(i=0;i<3;i++){u=(ST.t*.5+i/3)%1;g.globalAlpha=N.a*N.voll*.55*Math.sin(Math.PI*u);R(g,halb(x-4+i*4+Math.sin(ST.t*2+i*2+u*4)*1.5),halb(y-11-13*u),1.5,2.5,'#f4ead2')}}g.globalAlpha=1}
function staubig(){return V.v>0&&V.d<(V.v>.9?1.2:.5)}
function duftet(){return ST.b>=X.E.furz&&ST.b<X.E.schluss+3}
function schlaeft(){return ST.b>=X.E.schlaf&&ST.b<X.E.schluss}
var ZET=[0,0,5,3,1,1,2,2,1,1,3,1,0,4,5];
function zett(g,x,y,q){for(var o=0;o<2;o++){var e=o?0:.5;for(var i=0;i<ZET.length;i+=3)R(g,x+ZET[i]*q-e,y+ZET[i+1]*q-e,ZET[i+2]*q+2*e,q+2*e,o?'#f3ead0':'#22150c')}}
function maleKlein(g){var i,u,w,x,y,q,p,gr=V.v>.9,T=root.L4BARDETRIO;
 if(staubig()&&H.da){u=V.d/(gr?1.2:.5);for(i=0;i<(gr?16:6);i++){w=i%2?-1:1;q=(i>>1)/(gr?7:2);x=H.x+w*(12+16*q+(gr?18+8*(i*5%4):7)*(1-Math.pow(1-u,2.4)));y=(gr&&ST.b>100?DS.y:H.y)+1-(gr?3+(i*3%5)*2.4:1.5+i%3)*Math.sin(Math.min(1,u*1.5)*2.2);g.globalAlpha=.95*(1-u*u);w=(gr?3.5:2)+(i%3)*.8;w*=1-.35*u;R(g,halb(x-w/2),halb(y-w/2),halb(w),halb(w*.75),i%3?'#f0dfb2':'#d2b57c')}}
 // Tränen: laufen aus beiden Augen und fallen in den Kessel
 if(weint(ST.b)&&T){p=B.G.p[B.G.col.wein[0]+((Math.floor(ST.b/2)&1)*3)].mund;for(i=0;i<6;i++){u=(ST.t*1.15+i/6)%1;q=i%2?3.4:-1.6;x=T.G.ort.x+p[0]+q+(i%2?1:-1)*2.4*u*u;y=T.G.ort.y+p[1]-4.6+u*4+15*u*u;g.globalAlpha=u>.85?(1-u)/.15:1;R(g,halb(x)-.5,halb(y)-.5,2,2.5,'#2f5f78');R(g,halb(x),halb(y),1,1.5,'#bfe6f4')}}
 // Zwei schlafen, einer davon unten
 if(schlaeft()&&!(ST.b>=X.E.furz&&ST.b<X.E.schluss))for(i=0;i<4;i++){u=((ST.b/4+i/4)%1+1)%1;g.globalAlpha=u<.15?u/.15:u>.7?(1-u)/.3:1;if(i%2)zett(g,OBEN.x-38-u*10+Math.sin(u*7)*1.5,OBEN.y-27-u*14,.7+u*.6);else zett(g,DS.x+1+u*4+Math.sin(u*6)*1.5,DS.y-42-u*15,.5+u*.4)}
 // Der Duft zieht genau zu Gluttonius
 if(duftet()&&H.da){p=ST.b<X.E.runter?{x:OBEN.x+22,y:OBEN.y-14}:{x:OBEN.x+22,y:OBEN.y-14};for(i=0;i<13;i++){w=X.E.furz+i*.29;u=(ST.b-w)/3.6;if(u<=0||u>=1)continue;q=2.5+5*u+(i%3);x=p.x+(3+8*(i%4)/3)*u*1.7+Math.sin(ST.t*3+i)*1.6*u;y=p.y-20*u-(i*7%5)*2*u;g.globalAlpha=.62*(1-u)*Math.min(1,u*8);R(g,halb(x-q/2),halb(y-q/2),halb(q),halb(q*.8),i%3?'#a8b04a':'#c9cf78')}}
 g.globalAlpha=1}
root.L4BARDEHOUND={laden:laden,fuehre:fuehre,ende:ende,weg:weg,rein:REIN,_zeit:function(t){ZEIT=t;if(t!=null)nach();return ZEIT},
 lage:function(){return{da:AN,bereit:!!B,zeile:ST.k,schlag:ST.b,hund:AN&&H.da?H.r:null,hundBild:H.n,hx:H.x,hy:H.y,hfy:H.fy,li:!!H.li,maul:ST.maul||0,voll:N.voll||0,T:E.T.slice(),G:E.G.slice(),D:E.D.slice(),dfy:FIG?FIG.fy:null,harfe:!!SX.harfe,topf:TOPF?TOPF.y-TOPF.b.y:0,nachher:ENDE!=null}}};
})(typeof self!=='undefined'?self:globalThis);
