// WAS DIE DATEI TUT: Leben auf dem Platz (HAUPTMENUE_FAHRPLAN.md, Schritt HM3): self.L4PLATZLEBEN. Neun Szenen vor dem Tor, jede einzeln auslösbar, beliebig viele zugleich:
//   spucken, meckerer, pruegelei, kampf, diebe, ochsen, feilschen, maler, kopf. Leute sind echte Reisende und eigene Gladiatoren (1.0-Figuren), Barden, Händler, Diebe, Ochsen und Maler die vorhandenen.
// · Schnittstelle: rollen({leute:[{g, leute, name}], gladiatoren:[{g, name}], maler:[g, g], fuhre(), kopf()}) = wer mitspielt · bereite(name) → Promise (Figuren und Texte geladen) ·
//   start(name, {fern, singen, ende}) → {name, laeuft(), beende()} · schritt(dt) stellt die Uhr von Hand · laeuft() · beende(name | nichts) · ereignisse(name) = [{t, klang, x, y, st}] · klang = Funktion, die HM2 einhängt.
//   SZENEN[name] = {x, y, z (Kamera), dauer, braucht}. fern: Leute kommen die Straße herauf statt vom Bildrand. singen:false: Mund und Hände der Barden führt jemand anders (HM5).
// · Jede Szene ist ein Ablauf (function*): yield Zahl = Sekunden warten, yield Funktion = warten, bis sie wahr ist. Keine echte Uhr und kein echter Zufall: gleiche Schritte, gleiche Bilder.
// · Niemand läuft durch jemanden: Wege aus L4DIEBE (Wegnetz vor dem Tor), davor wird jeder Körper des Spielfelds gelesen (L4.figuren) und umgangen. Schaulustige und Diebe weichen von selbst aus.
//   spucken und meckerer brauchen denselben Platz: Die zweite wartet, bis die erste vorbei ist.
// · Leistung: je Person ein drawImage, Haltungen einzeln geladen (figur.js im Kampfkern) und mit der Szene wieder freigegeben. Ohne Szene geschieht nichts.
// · HM6b1: Das Hauptmenü (hauptmenue-leben.js) hängt über _.hilf eigene Abläufe an DEF, hält mit dauer(true) nur die Bilder der laufenden Szenen und räumt mit leeren() alles weg.
// Geladen nur vom Hauptmenü; Probeseite tools/hm-szenen.cjs. Nichts im Spielstand. Texte: sprache/platzleben-en.json.
(function(root){
'use strict';
var SZENEN={
 spucken:{x:880,y:1505,z:4,dauer:21,braucht:'Barden am Pfahl'},
 meckerer:{x:872,y:1510,z:4,dauer:23,braucht:'Barden am Pfahl'},
 pruegelei:{x:1120,y:1590,z:3.6,dauer:28,braucht:'nichts'},
 kampf:{x:400,y:1596,z:3.2,dauer:25,braucht:'zwei Gladiatoren'},
 diebe:{x:1010,y:1600,z:3,dauer:32,braucht:'Taschendieb 0 auf dem Platz'},
 ochsen:{x:380,y:1790,z:2.4,dauer:52,braucht:'fuhre() (Ochsenfuhre auf Karren 2)'},
 feilschen:{x:560,y:1540,z:2.2,dauer:40,braucht:'offene Stände'},
 maler:{x:975,y:1750,z:3.6,dauer:28,braucht:'freie Staffeleien'},
 kopf:{x:1225,y:1520,z:3.3,dauer:46,braucht:'kopf() (Verkauf am Headquarters)'}
};
var RAUS=[738,2036],REIN=[806,2036],V=42;
if(typeof module!=='undefined'&&module.exports){module.exports={SZENEN:SZENEN};return}
var L4=root.L4,F=root.L4DIEBFIGUR,PF=root.L4PLATZFIGUR;if(!L4||!F||!PF||!root.L4MARKT||!root.L4DIEBE)return;
var W=root.L4DIEBE._,MASS=L4.MASS,SKRIPT=root.document.currentScript&&root.document.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'');
var UHR=0,NR=0,TX=null,ROLLEN={leute:[],gladiatoren:[],maler:[]},LAUF=[],AKT=[],NACH=[],FLUG=[],BL=[],LOG={},LAGER={},ZN=20261223,M={fehler:'',n:0,ms:0,bytes:0,stoesse:0};
var OFFEN=[];function offen(p){OFFEN.push(p);var f=function(){var i=OFFEN.indexOf(p);if(i>=0)OFFEN.splice(i,1)};p.then(f,f);return p}
function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}
function fehl(e){M.fehler=String(e&&e.stack||e).slice(0,400);if(root.console)console.warn('HM3:',e)}

// ══════ Bilder ══════ LAGER[Rolle] = {g, art, halt:{…}}; Rolle = 'l3' Reisender, 'g1' Gladiator, 'm0' Modell
function rolle(id){if(LAGER[id])return LAGER[id];var k=id[0],n=+id.slice(1),L=k==='g'?ROLLEN.gladiatoren:ROLLEN.leute,e=L[n%Math.max(1,L.length)];if(!e)throw Error('Rolle '+id+' fehlt');return LAGER[id]={id:id,g:e.g,leute:!!e.leute,name:e.name,kampf:k==='g',halt:{},offen:0}}
function holeBild(id,H){var r=rolle(id),fehlt=H.filter(function(h){return!r.halt[h]});if(!fehlt.length)return Promise.resolve(r);
 return L4MARKT.werk.frage('verfolgerbild',r.kampf?{platz:'kampf',id:'hm3'+id,g:r.g,team:+id.slice(1)&1,nur:fehlt}:{id:'hm3'+id,g:r.g,leute:r.leute,nur:fehlt}).then(function(q){var b=q&&q.bilder&&q.bilder[0];if(!b)throw Error('kein Bild '+id);Object.assign(r.halt,b.halt);r.mass=b.mass;zaehle();return r})}
function zaehle(){var s=0;for(var i in LAGER)for(var h in LAGER[i].halt)s+=LAGER[i].halt[h].bytes||0;M.bytes=s}
function raeume(){for(var i in LAGER){if(AKT.some(function(a){return a.r===LAGER[i]})||LAUF.some(function(S){return S.def.rollen[i]})||LAGER[i].halten)continue;F.frei(LAGER[i]);delete LAGER[i]}zaehle()}
function tafel(a){return a.r.kampf?PF.KAMPF:F.VERF}

// ══════ Leute ══════
function akteur(S,id,x,y,o){var a=Object.assign({r:rolle(id),S:S,x:x,y:y,li:false,h:'stehen',t0:UHR,weg:zf()*20,W:null,v:0,wi:0,tL:0,dx:0,dy:0,aus:null},o||{});if(a.r.kampf&&a.h==='stehen')a.h='deckung';
 a.fig=L4.figur({id:'hm3-'+(++NR),x:Math.round(x),y:Math.round(y),fy:Math.round(y),bw:32,bh:92,tw:14,th:62,male:function(g){malen(a,g)}});AKT.push(a);if(S)S.akt.push(a);return a}
function tut(a,h,aus){a.h=h;a.t0=UHR;a.aus=aus||null;return PF.dauer(tafel(a),h)/1000}
function malen(a,g){var h=a.W?a.ruht>0?'stehen':a.gang||'gehen':a.h,s=a.r.halt[h],i;if(!s){a.fehlt=h;h=a.r.halt.stehen?'stehen':a.r.halt.deckung?'deckung':null;if(!h)return;s=a.r.halt[h]}
 if(s.weg&&(a.W&&!(a.ruht>0)||a.schleift))i=Math.floor(a.weg/s.weg*s.n)%s.n;else i=PF.bildVon(tafel(a),h,(UHR-a.t0)*1000,a.aus);
 F.male(g,a.r,h,i,a.fig.x+Math.round(a.dx),a.fig.y+Math.round(a.dy),a.li);if(a.haelt){var q=s.hand&&s.hand[i];if(q)a.haelt(g,a.fig.x+(a.li?-q[0]:q[0]),a.fig.y+q[1])}}
function stell(a){a.fig.x=Math.round(a.x);a.fig.y=a.fig.fy=Math.round(a.y)}
function weg(a){if(a.fort)return;a.fort=true;L4.entferne(a.fig.id);var i=AKT.indexOf(a);if(i>=0)AKT.splice(i,1)}
function schau(a,x){a.li=x<a.x}
// Wer steht im Weg? alle Körper vor dem Tor, halbe Breite und Tiefe
var LEIB=[],tLeib=0;
function leiber(){var A=L4.figuren();LEIB.length=0;for(var i=0;i<A.length;i++){var f=A[i];if(f.x<-500||f.fy<1200||(f._hmN===undefined?f._hmN=/buehne|teile|flug|licht|schein|tuch|^sf8-|^mv11-/.test(f.id):f._hmN))continue;var k=/^mv5-karren-\d$/.test(f.id)?[84,9]:/ochse/.test(f.id)?[40,9]:/^ml3-maler/.test(f.id)?[24,7]:/^bd/.test(f.id)?[15,5]:/hund/.test(f.id)?[17,5]:[11,5],y=f.y==null?f.fy:f.y,vx=0,vy=0;
  if(f._hmx!=null){vx=(f.x-f._hmx)/.1;vy=(y-f._hmy)/.1;if(Math.abs(vx)+Math.abs(vy)>260)vx=vy=0}f._hmx=f.x;f._hmy=y;LEIB.push({f:f,rx:k[0],ry:k[1],vx:vx,vy:vy})}}
function stoss(a,x,y,t,kennt){if(a.meid&&a.meid(x,y)&&!a.meid(a.x,a.y))return a.fig;for(var i=0;i<LEIB.length;i++){var b=LEIB[i],f=b.f;if(f===a.fig||a.ohne&&a.ohne.indexOf(f)>=0)continue;if(kennt){var q=kennt.get(f);if(q&&Math.abs(q[0]-f.x)+Math.abs(q[1]-(f.y==null?f.fy:f.y))<3)continue}var fy=f.y==null?f.fy:f.y,u=(x-f.x-b.vx*t)/(b.rx+11),v=(y-fy-b.vy*t)/(b.ry+5),m=u*u+v*v;if(m<1){var u0=(a.x-f.x)/(b.rx+11),v0=(a.y-fy)/(b.ry+5);if(m<u0*u0+v0*v0-1e-6)return f}}return null}
function geh(a,x,y,o){o=o||{};a.gang=o.gang||'gehen';a.v=o.v||V*(.93+zf()*.14);a.W=W.route(a.x,a.y,x,y);a.wi=0;a.P=null;a.ruht=0;a.oft=0;a.lx=null;a.zeit=0;a.nahe=o.nahe||2;a.bald=!!o.bald;return function(){return!a.W}}
// Weg um alle herum, die gerade stehen (Raster 10 × 6 Punkte, A*), einmal festgelegt und dann gegangen: So pendelt niemand zwischen links und rechts. Wer selbst geht, zählt nicht als Hindernis, vor dem wird gewartet.
// → [[x, y] …]; ist das Ziel besetzt, endet der Weg so nah wie möglich davor. null = kein Schritt möglich
var CX=10,CY=6,PLAENE=0;
function sperre(a){var B=[],i;a.kennt=new Map();for(i=0;i<LEIB.length;i++){var b=LEIB[i],f=b.f;if(f===a.fig||a.ohne&&a.ohne.indexOf(f)>=0||Math.abs(b.vx)+Math.abs(b.vy)>12)continue;var x=f.x,y=f.y==null?f.fy:f.y,rx=b.rx+12,ry=b.ry+5.5,u=(a.x-x)/rx,v=(a.y-y)/ry;B.push([x,y,rx,ry,Math.min(1,u*u+v*v)]);a.kennt.set(f,[x,y])}
 var drin=a.meid&&a.meid(a.x,a.y),eng=!W.frei(a.x,a.y);return function(x,y){if(!W.frei(x,y)&&!(eng&&Math.hypot(x-a.x,y-a.y)<26))return true;if(a.meid&&!drin&&a.meid(x,y))return true;for(var i=0;i<B.length;i++){var b=B[i],u=(x-b[0])/b[2],v=(y-b[1])/b[3];if(u*u+v*v<b[4]-1e-6)return true}return false}}
function gerade(zu,ax,ay,bx,by){var n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/4));for(var i=1;i<=n;i++)if(zu(ax+(bx-ax)*i/n,ay+(by-ay)*i/n))return false;return true}
function plane(a,zx,zy){var zu=sperre(a),d=Math.hypot(zx-a.x,zy-a.y);if(d>380){zx=a.x+(zx-a.x)*380/d;zy=a.y+(zy-a.y)*380/d}if(gerade(zu,a.x,a.y,zx,zy))return[[zx,zy]];
 var x0=Math.min(a.x,zx)-110,y0=Math.min(a.y,zy)-80,w=Math.ceil((Math.abs(a.x-zx)+220)/CX),h=Math.ceil((Math.abs(a.y-zy)+160)/CY),n=w*h,g=new Float32Array(n).fill(1e9),vor=new Int32Array(n).fill(-1),st=new Uint8Array(n),H=[],i,j,k;
 function X(c){return x0+(c%w)*CX}function Y(c){return y0+(c/w|0)*CY}
 function rein(c,f){var i=H.length;H.push([f,c]);while(i){var p=(i-1)>>1;if(H[p][0]<=f)break;H[i]=H[p];i=p}H[i]=[f,c]}
 function raus(){var o=H[0],l=H.pop(),n=H.length,i=0;if(n){for(;;){var k=2*i+1;if(k>=n)break;if(k+1<n&&H[k+1][0]<H[k][0])k++;if(H[k][0]>=l[0])break;H[i]=H[k];i=k}H[i]=l}return o[1]}
 var sx=Math.round((a.x-x0)/CX),sy=Math.round((a.y-y0)/CY),best=-1,bd=d-4;for(j=-2;j<3;j++)for(i=-2;i<3;i++){k=(sy+j)*w+sx+i;if(gerade(zu,a.x,a.y,X(k),Y(k))){g[k]=Math.hypot(X(k)-a.x,Y(k)-a.y);st[k]=1;rein(k,g[k]+Math.hypot(zx-X(k),zy-Y(k)))}}
 while(H.length){var c=raus();if(st[c]===2)continue;st[c]=2;var cx=X(c),cy=Y(c),r=Math.hypot(zx-cx,zy-cy);if(r<bd){bd=r;best=c;if(r<CX)break}
  for(j=-1;j<2;j++)for(i=-1;i<2;i++){if(!i&&!j)continue;var qx=c%w+i,qy=(c/w|0)+j;if(qx<0||qy<0||qx>=w||qy>=h)continue;k=qy*w+qx;if(st[k]===2)continue;if(!st[k])st[k]=zu(X(k),Y(k))?2:1;if(st[k]===2)continue;var q=g[c]+Math.hypot(i*CX,j*CY);if(q<g[k]-1e-3){g[k]=q;vor[k]=c;rein(k,q+Math.hypot(zx-X(k),zy-Y(k)))}}}
 if(best<0)return null;var P=[];for(k=best;k>=0;k=vor[k])P.unshift([X(k),Y(k)]);if(!P.length)return null;if(bd<CX+2&&!zu(zx,zy))P.push([zx,zy]);
 var Q=[],p=[a.x,a.y];for(i=0;i<P.length;){k=i;for(j=P.length-1;j>i;j--)if(gerade(zu,p[0],p[1],P[j][0],P[j][1])){k=j;break}p=P[k];Q.push(p);i=k+1}return Q}
// Stehen bleiben und danach neu überlegen, statt auf der Stelle nach einer Lücke zu suchen; im Gedränge jedes Mal etwas länger
function warte(a,s){a.ruht=s*(1+Math.min(4,a.oft)*.4);a.P=null;a.oft++}
function laufe(a,dt){var z=a.W[a.wi],ende=a.wi===a.W.length-1,d=Math.hypot(z[0]-a.x,z[1]-a.y);a.zeit+=dt;if(d<(ende?a.nahe:12)||ende&&d<36&&(a.zeit>25||a.oft>(a.bald?0:d<14?1:5))){a.P=null;a.oft=0;if(ende){a.W=null;a.ruht=0;a.t0=UHR;return}a.wi++;return}
 if(a.ruht>0){a.ruht-=dt;return}
 if(!a.P){if(PLAENE>1)return;PLAENE++;a.P=plane(a,z[0],z[1]);a.pi=0;if(!a.P){if(!ende&&d<44)a.wi++;else warte(a,.5+zf()*.6);return}}
 var p=a.P[a.pi],l=Math.hypot(p[0]-a.x,p[1]-a.y);if(l<1){if(++a.pi>=a.P.length){a.P=null;if(!ende&&d<44)a.wi++;else if(d<44)warte(a,.5+zf()*.6)}return}
 var st=Math.min(l,a.v*dt),c=(p[0]-a.x)/l,s=(p[1]-a.y)/l,nx=a.x+c*st,ny=a.y+s*st;if(stoss(a,nx,ny,0,a.kennt)||l>8&&stoss(a,a.x+c*9,a.y+s*9,.2,a.kennt)){warte(a,.3+zf()*.5);return}
 a.weg+=st;var q=nx-a.x;a.x=nx;a.y=ny;if(a.lx==null){if(Math.abs(q)>st*.25){a.li=q<0;a.lx=0}}else if(q<0===a.li)a.lx=0;else if((a.lx+=Math.abs(q))>5&&UHR-(a.lt||0)>.5){a.li=!a.li;a.lx=0;a.lt=UHR}if(a.oft&&(a.frisch=(a.frisch||0)+dt)>2.5){a.oft=0;a.frisch=0}}
// heimgehen: läuft neben allen Szenen weiter, bis er von der Karte ist
function heim(a,o){if(a.fort)return;a.haelt=a.behaelt?a.haelt:null;a.dx=a.dy=0;a.ohne=null;geh(a,RAUS[0]+zf()*30-10,RAUS[1],o);a.S=null;NACH.push(a)}

// ══════ Kleinkram ══════ fliegende Dinge, Kleckse, Sprechblasen
function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
var DING={spucke:function(g,x,y,t){px(g,x-2,y-1,4,3,'#dfeee0');px(g,x-1,y-2,2,1,'#ffffff');px(g,x-5,y,2,1,'#cfe2d4');px(g,x-8,y+1,2,1,'#cfe2d4')},
 ruebe:function(g,x,y,t){var u=Math.floor(t*14)&3;px(g,x-4,y-4,8,8,'#22150c');px(g,x-3,y-3,6,6,'#e8d9c4');px(g,x-3,y-3,6,3,'#b0587e');var q=[[0,-7],[5,0],[0,5],[-7,0]][u];px(g,x+q[0]-1,y+q[1],3,3,'#4f8a3a')},
 tomate:function(g,x,y){px(g,x-3,y-4,7,8,'#22150c');px(g,x-4,y-3,9,6,'#22150c');px(g,x-3,y-3,7,6,'#c8321e');px(g,x-2,y-2,2,2,'#ee7a5a');px(g,x-1,y-4,3,1,'#4f8a3a')},
 kohl:function(g,x,y,t){px(g,x-5,y-4,11,9,'#22150c');px(g,x-4,y-5,9,11,'#22150c');px(g,x-4,y-4,9,9,'#7fae52');px(g,x-3,y-3,4,3,'#b6d886');px(g,x+1,y,3,3,'#5a8a3a')},
 knopf:function(g,x,y,t){var s=Math.floor(t*16)&1;px(g,x-2,y-(s?1:2),4,s?2:4,'#22150c');px(g,x-1,y-(s?1:1),2,s?1:2,'#d8b06a')},
 zahn:function(g,x,y){px(g,x-1,y-2,3,4,'#22150c');px(g,x-1,y-2,2,3,'#f8f0dc')},
 muenze:function(g,x,y,t){px(g,x-2,y-2,4,4,'#5a3a10');px(g,x-1,y-2,Math.floor(t*14)&1?1:3,3,'#f0c94a')}};
// werfen: von (x, y, Höhe) nach (x, y, Höhe) in s Sekunden, Bogen bg; danach da()
function wirf(S,art,x0,y0,x1,y1,s,bg,fy,da){var q={x:x0,y:y0,t:0};q.fig=L4.figur({id:'hm3-teile-flug-'+(++NR),x:x0,y:fy,fy:fy,bw:40,bh:160,male:function(g){DING[art](g,q.x,q.y,q.t)}});
 q.schritt=function(dt){q.t+=dt;var u=Math.min(1,q.t/s);q.x=x0+(x1-x0)*u;q.y=y0+(y1-y0)*u-Math.sin(u*Math.PI)*bg;q.fig.x=Math.round(q.x);if(u>=1){L4.entferne(q.fig.id);if(da)da();return true}return false};FLUG.push(q);return q}
// Teilchen: n Punkte von (x, y), Farben, Schwung; fallen auf boden
function spritz(x,y,n,farben,o){o=o||{};var T=[],i;for(i=0;i<n;i++){var w=(o.w==null?-Math.PI/2:o.w)+(zf()-.5)*(o.streu||2.4),v=(o.v||60)*(.4+zf()*.8);T.push({x:x,y:y,vx:Math.cos(w)*v,vy:Math.sin(w)*v,c:farben[i%farben.length],w:o.gross?2+Math.floor(zf()*o.gross):1+Math.floor(zf()*2)})}
 var q={t:0},l=o.l||.6,b=o.boden==null?y+40:o.boden,sw=o.schwer==null?240:o.schwer;q.fig=L4.figur({id:'hm3-teile-flug-'+(++NR),x:Math.round(x),y:o.fy||b,fy:o.fy||b,bw:90,bh:150,male:function(g){g.globalAlpha=q.t>l*.6?Math.max(0,1-(q.t-l*.6)/(l*.4)):1;T.forEach(function(p){px(g,p.x,p.y,p.w,p.w,p.c)});g.globalAlpha=1}});
 q.schritt=function(dt){q.t+=dt;T.forEach(function(p){p.vy+=sw*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.y>b){p.y=b;p.vx*=.4;p.vy=0}});if(q.t>=l){L4.entferne(q.fig.id);return true}return false};FLUG.push(q)}
var STAUB=['#d9bd84','#c4a268','#b8965c'];
function staub(x,y,n){spritz(x,y-3,n||8,STAUB,{v:34,l:.55,schwer:30,streu:3,gross:4,boden:y,fy:y+1})}
function funken(x,y,fy){spritz(x,y,9,['#fff6c8','#ffd45a','#ff9a2a'],{v:95,l:.32,streu:6,boden:fy,fy:fy+2})}
function blut(x,y,fy,r){spritz(x,y,9,['#8a1c14','#b3261c','#6a120e'],{v:75,l:.6,w:r?-.5:-2.6,streu:1.4,boden:fy,fy:fy+2})}
// SPR3c: der Zipfel geht mit. a = Akteur oder {x, y, wer: Figur, die läuft}
function mund(a){var p=a.wer||a;return L4.sprecher&&p.fig?L4.sprecher(p,function(){return{x:p.fig.x,y:p.fig.y-MASS*(p.r&&p.r.mass||1)-12+(a.wer?0:p.dy||0)}}):undefined}
function blase(S,a,s,sek,o){o=Object.assign({},o);if(DAUER){var kx=L4.kamera(),kb=o.breit||118,ax=a.fig?a.fig.x:a.x,kl=(ax-kx.x+kx.cw/2/kx.z-3)/kb,kr=(kx.x+kx.cw/2/kx.z-3-ax)/kb,be=o.bei==null?.5:o.bei;if(kl>0&&kr>0&&kl+kr>1)o.bei=Math.max(.06,Math.min(.94,Math.max(1-kr,Math.min(kl,be))))}      // HM6b1: im Menü bleibt die Blase im Bild
 var y=a.fig?a.fig.y-MASS*(a.r&&a.r.mass||1)-12+(a.dy||0):a.y;var w={x:Math.round(a.fig?a.fig.x:a.x),y:Math.round(y)};BL=BL.filter(function(b){return b.w.x!==w.x||b.w.y!==w.y});L4.zeige(w,s,{ms:0,breit:o.breit||118,bei:o.bei,hm3:S.name,wer:mund(a)});BL.push({w:w,bis:UHR+(sek||2.6),S:S})}
function sag(S,a,k,i,sek,o){var L=TX&&TX[S.name]&&TX[S.name][k],s=Array.isArray(L)?L[(i==null?S.lauf:i)%L.length]:L;if(!s)return 0;blase(S,a,s,sek,o);return sek||2.6}
function klang(S,n,x,y,st){var e={t:Math.round((UHR-S.t0)*100)/100,klang:n,x:Math.round(x),y:Math.round(y),st:st==null?.7:st};S.log.push(e);if(API.klang)try{API.klang(e,S.name)}catch(f){fehl(f)}}

// ══════ Barden ══════ zucken = kurz verschieben, klecks = klebt im Gesicht und rutscht herunter
var BARDE={T:{f:function(){return root.L4BARDE},id:'bd3-tullius',k:[-6,-47]},G:{f:function(){return root.L4BARDETRIO.G},id:'bd11-gluttonius',k:[-3,-34]},D:{f:function(){return root.L4BARDETRIO.D},id:'bd11-dormius',k:[-2,-52]}},BZ={};
function bfig(k){var A=L4.figuren();for(var i=0;i<A.length;i++)if(A[i].id===BARDE[k].id)return A[i];return null}
function gesicht(k){var f=bfig(k),l=null;try{l=BARDE[k].f().lage&&BARDE[k].f().lage()}catch(e){}var m=l&&(l.mund||l.kopf);return m?{x:m.x,y:m.y-3,fy:f.fy}:{x:f.x+BARDE[k].k[0],y:f.y+BARDE[k].k[1],fy:f.fy}}
function zuck(k,sek,stark){var f=bfig(k),z=BZ[k];if(!f)return;if(!z){z=BZ[k]={male:f.male};f.male=z.neu=function(g){var u=z.bis-UHR,x=0,y=0;if(u>0){x=Math.round(Math.sin(UHR*z.tempo)*z.stark*Math.min(1,u*5));y=z.duck&&u>z.sek-.25?1:0}if(!x&&!y)return z.male(g);g.save();g.translate(x,y);try{z.male(g)}finally{g.restore()}}}z.sek=sek;z.bis=UHR+sek;z.stark=stark||1.6;z.tempo=stark>1.8?38:46;z.duck=1}
function klecks(S,k,farbe,hell){var q={t:0,ab:0},p=gesicht(k),dx=0;q.fig=L4.figur({id:'hm3-teile-flug-'+(++NR),x:Math.round(p.x),y:p.fy+.5,fy:p.fy+.5,bw:30,bh:90,male:function(g){var e=gesicht(k),x=e.x,y=e.y+Math.min(9,q.t*2.2);px(g,x-4,y-3,8,6,farbe);px(g,x-5,y-1,10,3,farbe);px(g,x-2,y-2,3,2,hell);px(g,x-3,y+3,2,2+Math.min(6,Math.floor(q.t*4)),farbe);px(g,x+2,y+3,1,1+Math.min(4,Math.floor(q.t*2.5)),farbe)}});
 q.schritt=function(dt){q.t+=dt;if(q.ab){L4.entferne(q.fig.id);return true}return false};q.weg=function(){if(q.ab)return;q.ab=1;var e=gesicht(k);spritz(e.x,e.y,8,[farbe,hell],{v:70,streu:5,l:.5,boden:e.fy,fy:e.fy+2})};S.enden.push(function(){q.ab=1});FLUG.push(q);return q}
var SING={bis:0,n:-1};
function singen(S){if(S.o.singen===false)return;S.singt=1;['T','G','D'].forEach(function(k){BARDE[k].f().haltung('singen')})}
function singSchritt(){var S=null;for(var i=0;i<LAUF.length;i++)if(LAUF[i].singt)S=LAUF[i];if(!S){if(SING.an){SING.an=0;['T','G','D'].forEach(function(k){BARDE[k].f().mund(0)})}return}SING.an=1;var n=Math.floor(UHR/.6);['T','G','D'].forEach(function(k,j){var u=(UHR/.6+j*.31)%2,p=S.pause&&S.pause[k]>UHR;BARDE[k].f().mund(p?0:u<1.25?.35+.65*Math.abs(Math.sin(u*2.6)):0)});if(n!==SING.n){SING.n=n;['T','G','D'].forEach(function(k){if(!(S.pause&&S.pause[k]>UHR))BARDE[k].f().schlag(1)})}}
function wisch(S,k,sek){S.pause=S.pause||{};S.pause[k]=UHR+sek;if(S.o.singen!==false||S.o.wischen!==false){if(k==='T'){BARDE.T.f().haltung('wischen',sek*1000);S.wieder.push([UHR+sek,k])}}}

// ══════ Szenen ══════ rollen: {Rolle: [Haltungen]}
var G0=['gehen','stehen'],DEF={};
function kommt(S,id,x,y,vx,vy,o){var s=S.o.fern?[REIN[0]+zf()*20-10,REIN[1]-zf()*24]:[vx,vy],a=akteur(S,id,s[0],s[1],o);a.da=geh(a,x,y);return a}
function alleDa(L){return function(){return L.every(function(a){return!a.W})}}

DEF.spucken={ort:'pfahl',buehne:[868,1530,60,66],rollen:{l0:G0.concat('spucken','lachen','meckern'),l1:G0.concat('werfen','lachen'),l2:G0.concat('werfen','jubeln')},ab:function*(S){singen(S);
 var a=kommt(S,'l0',834,1506,790,1558),b=kommt(S,'l1',822,1532,772,1600),c=kommt(S,'l2',942,1574,985,1612);yield a.da;schau(a,872);yield 1.4;
 // Spucke in Tullius' Gesicht
 tut(a,'spucken');klang(S,'hochziehen',a.x,a.y,.5);yield PF.bis(F.VERF,'spucken')/1000;var p=gesicht('T'),m={x:a.x+15,y:a.y-MASS*(a.r.mass||1)+13};klang(S,'ausspucken',a.x,a.y,.8);var da=false,k1,k2,k3;
 wirf(S,'spucke',m.x,m.y,p.x-3,p.y,.24,5,p.fy+1,function(){da=true});yield function(){return da};k1=klecks(S,'T','#d5e6cf','#ffffff');zuck('T',.5,2);klang(S,'aufklatschen',p.x,p.y,.7);yield .9;wisch(S,'T',2.6);yield .5;tut(a,'lachen');sag(S,a,'spucker',null,2.6,{bei:.7});klang(S,'lachen',a.x,a.y,.6);yield .9;k1.weg();
 // Rübe an Gluttonius' Kopf, sie fällt in den Kessel
 yield b.da;schau(b,872);yield .4;b.haelt=function(g,x,y){DING.ruebe(g,x,y-2,0)};tut(b,'werfen');klang(S,'wurf',b.x,b.y,.5);yield PF.bis(F.VERF,'werfen')/1000;b.haelt=null;p=gesicht('G');da=false;
 wirf(S,'ruebe',b.x+17,b.y-58,p.x-3,p.y-5,.5,20,p.fy+4,function(){da=true});yield function(){return da};klang(S,'ruebe-an-kopf',p.x,p.y,.9);zuck('G',.9,2.6);spritz(p.x,p.y-5,5,['#e8d9c4','#b0587e'],{v:60,l:.4,boden:p.fy,fy:p.fy+3});wirf(S,'ruebe',p.x-3,p.y-7,p.x-13,p.fy+7,.55,17,p.fy+9,function(){klang(S,'ruebe-faellt',p.x-13,p.fy,.5);staub(p.x-13,p.fy+9,3)});
 yield .5;blase(S,{x:p.x+2,y:p.y-14},text(S,'gluttonius'),2.8,{bei:.4});tut(b,'lachen');yield 1.5;tut(a,'meckern');yield .6;
 // Tomate für Dormius, danach noch ein Kohl, der danebengeht
 yield c.da;schau(c,872);tut(b,'stehen');yield .4;c.haelt=function(g,x,y){DING.tomate(g,x,y-2,0)};tut(c,'werfen');klang(S,'wurf',c.x,c.y,.5);yield PF.bis(F.VERF,'werfen')/1000;c.haelt=null;p=gesicht('D');da=false;wirf(S,'tomate',c.x-17,c.y-58,p.x+3,p.y,.42,12,c.y+1,function(){da=true});yield function(){return da};
 k3=klecks(S,'D','#c8321e','#f08a6a');klang(S,'tomate-platzt',p.x,p.y,.9);zuck('D',.45,2);spritz(p.x,p.y,10,['#c8321e','#e85a3a','#f0c070'],{v:85,streu:5,l:.6,boden:p.fy,fy:p.fy+2});yield .5;tut(c,'jubeln');sag(S,c,'werfer',null,2.4,{bei:.06,breit:92});yield 1.7;zuck('D',.8,3);k3.weg();klang(S,'abschuetteln',p.x,p.y,.4);yield .6;
 tut(a,'stehen');blase(S,{x:gesicht('D').x+4,y:gesicht('D').y-16},text(S,'dormius'),2.8,{bei:.35});yield 1.8;heim(a);yield .5;heim(b);yield .4;heim(c);yield 1.4}};
function text(S,k,i){var L=TX[S.name][k];return Array.isArray(L)?L[(i==null?S.lauf:i)%L.length]:L}

DEF.meckerer={ort:'pfahl',buehne:[868,1530,60,66],rollen:{l3:G0.concat('kopf','meckern'),l4:G0.concat('kopf','knopf','stehen'),l5:G0.concat('kopf','meckern','lachen'),l6:G0.concat('kopf','meckern')},ab:function*(S){singen(S);
 var a=kommt(S,'l3',834,1512,782,1564),b=kommt(S,'l4',846,1541,800,1606),c=kommt(S,'l5',798,1530,745,1590),d=kommt(S,'l6',936,1572,985,1614);yield a.da;schau(a,872);yield .3;tut(a,'kopf');yield b.da;schau(b,872);yield 1;
 tut(a,'meckern');klang(S,'gemecker',a.x,a.y,.7);yield sag(S,a,'erster',null,3,{bei:.7});tut(a,'kopf');yield c.da;schau(c,872);yield d.da;schau(d,872);tut(d,'kopf');yield .4;tut(c,'meckern');klang(S,'gemecker',c.x,c.y,.7);yield sag(S,c,'zweiter',null,3,{bei:.5});tut(c,'kopf');
 yield .5;tut(b,'kopf');yield 1;
 // ein Knopf für den Topf
 var T=root.L4BARDE.topf;b.haelt=function(g,x,y){DING.knopf(g,x+1,y-2,0)};tut(b,'knopf');yield PF.bis(F.VERF,'knopf')/1000;b.haelt=null;var da=false,s=b.r.halt.knopf,h=s.hand&&s.hand[2]||[24,-22];wirf(S,'knopf',b.x+h[0],b.y+h[1],T.x,T.y-6,.42,17,T.y+3,function(){da=true});yield function(){return da};klang(S,'knopf-in-topf',T.x,T.y,.9);spritz(T.x,T.y-7,3,['#fff0a0','#d8b06a'],{v:40,l:.35,boden:T.y,fy:T.y+4});zuck('T',.25,1);
 yield .7;S.pause={T:UHR+3};blase(S,{x:gesicht('T').x,y:gesicht('T').y-18},text(S,'tullius'),3,{bei:.6});yield 2.6;tut(c,'lachen');klang(S,'lachen',c.x,c.y,.5);tut(d,'meckern');klang(S,'gemecker',d.x,d.y,.6);yield sag(S,d,'dritter',null,3,{bei:.06,breit:92});tut(d,'kopf');
 heim(a);yield .8;heim(b);yield .5;tut(c,'kopf');yield 1;heim(d);yield .6;heim(c);yield 1.4}};

// Bühne: unsichtbare Platzhalter vor der Szene. Schaulustige (schaulust.js) lesen breite Figuren als Hindernis und gehen außen herum, niemand steht im Bild vor der Szene
function buehne(S,x,y,b,h){for(var r=0;r<=h;r+=22)for(var i=-b;i<=b;i+=80){var id='hm3-buehne-'+(++NR);(S.bueh=S.bueh||[]).push(id);L4.figur({id:id,x:x+i,y:y+r,fy:y+r,bw:80,bh:2,male:nix});S.enden.push(L4.entferne.bind(L4,id))}}
function nix(){}
function abbau(S){(S.bueh||[]).forEach(function(i){L4.entferne(i)});S.bueh=[]}
// Dieb oder Verfolger (L4DIEBE) festhalten: weicht im Stehen niemandem mehr aus
function fest(p){p.W=null;p.v=0;p.weichT=99;p.aSoll=null}
// Zuschauer im Halbkreis hinter und neben (x, y)
function ring(S,ids,x,y,P,von){return ids.map(function(id,i){var q=P[i],a=kommt(S,id,x+q[0],y+q[1],x+q[0]+(q[0]<0?-von:von),y+q[1]+(i&1?14:-4));a.nach=x;return a})}
function feuern(L){L.forEach(function(a,i){if(!a.W&&!a.fort){schau(a,a.nach);if(a.h==='stehen'||UHR-a.t0>2.4){var h=['jubeln','meckern','jubeln','lachen','stehen'][Math.floor(zf()*5)];if(!a.r.halt[h])h='jubeln';tut(a,h)}}})}
function schlag(S,a,b,art,o){o=o||{};var T=a.r.kampf?PF.KAMPF:F.VERF,r=a.x<b.x?1:-1;schau(a,b.x);tut(a,art);return PF.bis(T,art)/1000}

DEF.pruegelei={buehne:[1120,1616,80,40],rollen:{l9:G0.concat('meckern','schubsen','taumeln','geschlagen','schlagen','treten','gezogen','schnaufen'),l8:G0.concat('meckern','schubsen','taumeln','geschlagen','schlagen','liegen','schnaufen'),l7:G0.concat('jubeln','meckern','ziehen'),l10:G0.concat('jubeln','lachen'),l11:G0.concat('jubeln','meckern'),l12:G0.concat('jubeln','lachen')},ab:function*(S){
 var x=1120,y=1612,a=kommt(S,'l9',x-17,y,x-120,y+8),b=kommt(S,'l8',x+17,y,x+130,y-4),i,Z=[];yield alleDa([a,b]);schau(a,b.x);schau(b,a.x);yield .3;
 tut(a,'meckern');klang(S,'streit',a.x,a.y,.7);yield sag(S,a,'eins',null,2.4,{bei:.7})-.2;tut(a,'stehen');tut(b,'meckern');klang(S,'streit',b.x,b.y,.7);sag(S,b,'zwei',null,2.4,{bei:.3});Z=ring(S,['l10','l11','l7','l12'],x,y,[[-62,-14],[60,-16],[-66,16],[68,15]],110);yield 2.3;
 tut(a,'meckern');yield sag(S,a,'drei',null,1.9,{bei:.7})-.2;
 // schubsen
 yield schlag(S,b,a,'schubsen');tut(a,'taumeln');klang(S,'schubser',a.x,a.y,.7);for(i=0;i<8;i++){a.x-=1.1;yield 1/30}staub(a.x-4,a.y);feuern(Z);yield .5;yield schlag(S,a,b,'schubsen');tut(b,'taumeln');klang(S,'schubser',b.x,b.y,.7);for(i=0;i<8;i++){b.x+=1.1;yield 1/30}staub(b.x+4,b.y);yield .5;
 // Prügelei: abwechselnd zwei, drei Hiebe
 var R=[[a,b,2],[b,a,1],[a,b,1],[b,a,2],[a,b,2]],k,n;klang(S,'anfeuern',x,y,.8);for(k=0;k<R.length;k++){var p=R[k][0],q=R[k][1],s=p.x<q.x?1:-1,d=Math.abs(p.x-q.x)-25;schau(p,q.x);schau(q,p.x);tut(p,'schnaufen');for(i=0;i<5;i++){p.x+=s*d/5;yield 1/30}for(n=0;n<R[k][2];n++){tut(p,'schlagen');yield F.VERF.schlagen.d.slice(0,2).reduce(plus,0)/1000;tut(q,'geschlagen');klang(S,'faust',q.x,q.y,.9);staub((p.x+q.x)/2,y,5);q.dx=s*2;if(k===2)wirf(S,'zahn',q.x+s*4,q.y-44,q.x+s*34,q.y+4,.6,22,q.y+5,function(){klang(S,'zahn-faellt',x,y,.3)});yield .15;q.dx=0;q.x+=s*1.5;yield .16}tut(p,'stehen');feuern(Z);yield .1}
 // Tritt, der andere fällt
 schau(a,b.x);tut(a,'treten');yield .33;klang(S,'tritt',b.x,b.y,.9);tut(b,'taumeln');for(i=0;i<8;i++){b.x+=1.3;yield 1/30}tut(b,'liegen','ruhig');klang(S,'umfallen',b.x,b.y,.9);staub(b.x,b.y,14);yield .5;tut(a,'meckern');feuern(Z);yield sag(S,a,'sieger',null,2,{bei:.6})-.3;
 // einer zieht ihn am Kragen weg
 var w=Z[2];w.ohne=[a.fig];w.da=geh(w,a.x-24,y+2,{v:64});yield w.da;schau(w,a.x);w.ohne=null;tut(w,'ziehen');tut(a,'gezogen');a.li=false;w.li=false;w.schleift=a.schleift=1;sag(S,w,'schlichter',null,1.35,{bei:.6});klang(S,'zerren',a.x,a.y,.6);
 for(i=0;i<78;i++){var v=26/30;if(W.frei(w.x-v-8,w.y)&&!stoss(w,w.x-v,w.y,0)||stoss(w,w.x-v,w.y,0)===a.fig){w.x-=v;a.x-=v;w.weg+=v;a.weg+=v}if(i===20)feuern(Z.filter(function(q){return q!==w}));if(i===44){sag(S,a,'gezogen',null,2,{bei:.6})}if(i===48)tut(b,'liegen','windet');yield 1/30}
 w.schleift=a.schleift=0;tut(a,'schnaufen');tut(w,'meckern');yield .5;tut(b,'schnaufen');yield .6;sag(S,b,'verlierer',null,2.6,{bei:.5});yield 1.6;heim(a);yield .4;heim(w);Z.forEach(function(q){if(q!==w)heim(q)});yield 1;heim(b);yield 1}};
function plus(a,b){return a+b}

DEF.kampf={buehne:[400,1626,80,40],rollen:{g0:Object.keys(PF.KAMPF),g1:Object.keys(PF.KAMPF),l13:G0.concat('jubeln','lachen'),l14:G0.concat('jubeln','meckern'),l15:G0.concat('jubeln','meckern'),l16:G0.concat('jubeln','lachen'),l17:G0.concat('jubeln','kopf')},ab:function*(S){
 var x=400,y=1622,a=kommt(S,'g0',x-26,y,x-130,y+4),b=kommt(S,'g1',x+26,y,x+140,y-6),i;var Z=ring(S,['l13','l14','l15','l16','l17'],x,y,[[-84,-16],[84,-14],[-88,20],[92,20],[34,-26]],96);yield alleDa([a,b]);schau(a,b.x);schau(b,a.x);tut(a,'deckung');tut(b,'deckung');sag(S,a,'eins',null,2.2,{bei:.6});klang(S,'schwert-ziehen',x,y,.7);yield 2;sag(S,b,'zwei',null,2.2,{bei:.4});yield 1.9;feuern(Z);klang(S,'anfeuern',x,y,.8);
 function nah(d){return function*(){for(var j=0;j<40;j++){var e=b.x-a.x-d;if(Math.abs(e)<1.2)break;var s=Math.max(-1.6,Math.min(1.6,e/2));a.x+=s;b.x-=s;yield 1/30}}}
 function* gang(p,q,art,wie){var s=p.x<q.x?1:-1;schau(p,q.x);yield schlag(S,p,q,art);if(wie==='block'){tut(q,'block');funken((p.x+q.x)/2,y-34,y);klang(S,'klinge-block',q.x,q.y,.9);q.x+=s*1.5}else if(wie==='daneben'){klang(S,'klinge-luft',q.x,q.y,.6);for(var j=0;j<6;j++){q.x+=s*2;yield 1/30}}else{tut(q,'getroffen');blut(q.x-s*3,q.y-34,y,s>0);klang(S,'klinge-trifft',q.x,q.y,1);q.x+=s*3}yield .34;tut(p,'deckung');yield .14;tut(q,'deckung')}
 yield* nah(38)();yield* gang(a,b,'hieb','block');yield .15;yield* gang(b,a,'hieb','block');feuern(Z);yield* nah(38)();yield* gang(b,a,'ueber','daneben');yield .1;yield* nah(36)();yield* gang(a,b,'stich','trifft');feuern(Z);yield .35;
 // im Kreis: sie tauschen die Seiten nicht, gehen auseinander und wieder zusammen
 yield* nah(66)();sag(S,b,'drei',null,1.9,{bei:.4});yield 1.3;yield* nah(36)();yield* gang(b,a,'hieb','trifft');yield* gang(b,a,'ueber','block');feuern(Z);yield* nah(32)();tut(a,'tritt');yield PF.bis(PF.KAMPF,'tritt')/1000;tut(b,'getroffen');klang(S,'tritt',b.x,b.y,.9);staub(b.x+6,y,7);for(i=0;i<9;i++){b.x+=1.7;yield 1/30}yield .2;yield* nah(38)();
 yield schlag(S,a,b,'ueber');tut(b,'fallen');blut(b.x-3,b.y-40,y,true);klang(S,'klinge-trifft',b.x,b.y,1);yield .26;klang(S,'umfallen',b.x,b.y,.9);staub(b.x+8,y,14);yield .5;tut(a,'jubel');klang(S,'jubel',x,y,1);Z.forEach(function(q){tut(q,'jubeln')});sag(S,a,'sieger',null,2.6,{bei:.6});yield 2.6;sag(S,b,'verlierer',null,2.6,{bei:.5});yield 2;tut(b,'getroffen');yield .4;tut(b,'deckung');tut(a,'deckung');yield .8;
 heim(a);yield .5;heim(b);Z.forEach(function(q){heim(q)});yield 1.2}};

DEF.diebe={buehne:[1005,1614,80,22],rollen:{l18:G0.concat('meckern','rennen','drohen','schlagen','treten','schnaufen'),l19:G0.concat('meckern','jubeln','rennen','schlagen','treten','drohen','schnaufen'),l20:G0.concat('lachen','jubeln')},ab:function*(S){
 var D=root.L4DIEBE,P=W.P[0],i;if(!P||!P.sicht&&!P.b)return;P.sicht=true;D.nimm(0);S.enden.push(function(){if(S.jagd)S.jagd.beende();D.frei(0)});yield* warteAuf(D.hole(0,['schleichen','greifen','rennen','rutschen','geschlagen','liegen','zaehlen']));
 var nah=S.o.nah/* HM6b1: Beginn rechts neben dem Bild vom Pfahl */,a=akteur(S,'l18',nah?1002:900,1600),z=akteur(S,'l20',1088,1578),h=akteur(S,'l19',1060,1628);z.li=true;h.li=true;P.x=nah?980:842;P.y=1604;P.W=null;P.v=0;yield .05;if(nah){fest(P);yield 2.6;P.weichT=0}a.ohne=[P.fig];a.da=geh(a,1010,1598,{v:34});yield .8;D.folge(0,a.fig);yield a.da;D.nimm(0);a.li=false;sag(S,a,'opfer',null,3,{bei:.5});yield 1.4;
 // der Griff
 D.nimm(0);P.gang='schleichen';P.li=false;var ab=P.b.halt.greifen&&P.b.halt.greifen.abst||20,zx=a.x-ab-5;for(i=0;i<70&&Math.hypot(P.x-zx,P.y-a.y-1)>1.6;i++){var e=Math.atan2(a.y+1-P.y,zx-P.x);P.x+=Math.cos(e)*.9;P.y+=Math.sin(e)*.9;P.v=26;P.weg+=.9;P.a=e;yield 1/30}P.v=0;P.li=false;P.gang='gehen';P.tat='greifen';P.hT=W.uhr();S.griff=1;yield .95;klang(S,'beutel-schnur',a.x,a.y,.4);yield 1.05;
 a.li=true;tut(a,'meckern');sag(S,a,'merkt',null,2,{bei:.5});klang(S,'aufschrei',a.x,a.y,.9);yield .45;P.tat='stehen';abbau(S);
 S.jagd=D.renne([0,{id:'hm3a',g:a.r.g,leute:true,x:a.x,y:a.y},{id:'hm3h',g:h.r.g,leute:true,stock:1,x:h.x,y:h.y}],{punkte:[[930,1592],[880,1640],[822,1720],[806,1660],[856,1604],[960,1612],[1130,1608],[1330,1604]],ende:'fang',danach:'bleibt'});var los=false;S.jagd.bereit.then(function(){los=true});yield function(){return los&&W.JAG.length>1&&W.JAG[0].b};weg(a);weg(h);tut(z,'lachen');klang(S,'rennen',P.x,P.y,.8);
 var fertig=null;S.jagd.fertig.then(function(r){fertig=r});blase(S,{x:h.x,y:h.y-MASS-12,wer:W.JAG[1]},text(S,'helfer'),1.5,{bei:.5});yield function(){return fertig};S.was=fertig.was;
 // Prügel
 var J=W.JAG.slice(0,2);fest(P);J.forEach(fest);buehne(S,P.x,P.y+12,40,22);sagD(S,P,'erwischt',2);for(i=0;i<J.length;i++){var p=J[i],s=i?1:-1;p.W=null;yield* ruecke(p,P.x+s*25,P.y+(i?1:-1));p.li=p.x>P.x}
 yield* warteAuf(L4holeJ(J));for(i=0;i<5;i++){J.forEach(function(j,k){j.tat=(i+k)&1&&i>1?'treten':'schlagen';j.hT=W.uhr()});P.tat=i<3?'geschlagen':'liegen';P.li=!!(i&1);P.hT=W.uhr();klang(S,'faust',P.x,P.y,.9);staub(P.x,P.y,8);yield .32;klang(S,'stoehnen',P.x,P.y,.6);yield .4}
 J.forEach(function(j){j.tat='schnaufen';j.hT=W.uhr()});P.tat='liegen';yield 1;blase(S,J[0],text(S,'zurueck'),2.6,{bei:.4});yield 2;var q=J.map(function(j){return[j.x,j.y,j.li]});S.jagd.beende();S.jagd=null;D.nimm(0);fest(P);P.tat='liegen';
 var a2=akteur(S,'l18',q[0][0],q[0][1],{li:q[0][2]}),h2=akteur(S,'l19',q[1][0],q[1][1],{li:q[1][2]});yield .4;heim(a2);heim(h2);heim(z);yield 1.2;sagD(S,P,'dieb',2.6);yield 2.4;P.weichT=0;D.frei(0);yield .4}};
function L4holeJ(J){return Promise.all(J.map(function(j){return L4MARKT.werk.frage('verfolgerbild',{id:j.fig.id,g:j.g,leute:j.leute,stock:j.stock,nur:['schlagen','treten']}).then(function(r){Object.assign(j.b.halt,r.bilder[0].halt)})}))}
function sagD(S,P,k,sek){blase(S,{x:P.x,y:P.y-MASS-10,wer:P},text(S,k),sek,{bei:.5})}
function* ruecke(p,x,y){for(var i=0;i<40;i++){var d=Math.hypot(x-p.x,y-p.y);if(d<1.5)break;p.x+=(x-p.x)/d*Math.min(d,1.6);p.y+=(y-p.y)/d*Math.min(d,1.6);yield 1/30}}
function* warteAuf(P){offen(P);var ok=false;P.then(function(){ok=true},function(e){ok=true;fehl(e)});yield function(){return ok}}

DEF.ochsen={rollen:{},ab:function*(S){if(!ROLLEN.fuhre)return;var K=root.L4KARREN,O=root.L4OCHSEN,n=ROLLEN.fuhre(),Z=K.zug()[n-1],alt='',last=0;S.karre=n;yield .1;
 // Knecht, Träger, Ladung, Joch und Fahrt sind die vorhandenen (ochsen.js, karrenplatz.js); hier nur Start, Geräusche und Ende
 for(;;){var J=O.jobs()[n],p=(J?J.st:'-')+'/'+Z.ph,ox=J&&J.ox&&J.ox[0],ort=ox&&ox.x>0?ox:Z,L=Z.lad?Z.lad.filter(Boolean).length:0;S.ort=ort;
  if(L>last&&!S.ab)klang(S,'sack-plumps',Z.x,Z.y,.8);last=L;
  if(p!==alt){(S.phasen=S.phasen||[]).push([Math.round((UHR-S.t0)*10)/10,p]);var kl={kommt:'knecht-pfeift',bindet:'strick',fuehrt:'hufe',joch:'joch-auflegen',dran:'ochse-schnaubt'}[J&&J.st];if(kl&&alt.split('/')[0]!==J.st)klang(S,kl,ort.x,ort.y,.6);if(/fort/.test(Z.ph)&&!S.ab){S.ab=UHR;klang(S,'peitsche',Z.x,Z.y,.6);klang(S,'karrenraeder',Z.x,Z.y,.9)}alt=p}
  if(S.ab&&UHR-S.ab>13||UHR-S.t0>240)break;yield .05}}};

DEF.feilschen={rollen:{l23:G0.concat('meckern','kopf','knopf'),l24:G0.concat('meckern','kopf','lachen'),l25:G0.concat('meckern','kopf','knopf'),l26:G0.concat('meckern','kopf')},ab:function*(S){
 if(ROLLEN.kunden)ROLLEN.kunden();var ST=[['goods','l23',138,1586,170,1490,1],['souvenirs','l24',292,1586,288,1490,0],['stranger','l25',1012,1584,1010,1500,1],['fenced','l26',1448,1586,1455,1490,1]],L=[],i;
 ST.forEach(function(s,k){var a=kommt(S,s[1],s[2],s[3],s[2]+(k&1?-90:90),s[3]+16);a.st=s;L.push(a)});
 var AB=L.map(function(a,k){return gespraech(S,a,k)}),W2=L.map(function(){return 0});for(i=0;;i++){var offen=0;AB.forEach(function(g,k){if(!g)return;offen++;W2[k]-=1/15;if(W2[k]>0)return;var r=g.next();if(r.done)AB[k]=null;else W2[k]=typeof r.value==='number'?r.value:0});if(!offen)break;yield 1/15}yield .8}};
function* gespraech(S,a,k){while(a.W)yield 0;var s=a.st,R=TX.feilschen[s[0]],i,n;schau(a,s[4]);yield .2+[1.4,.5,.9,0][k];
 for(n=0;n<2;n++){var Z=R[(S.lauf+n)%R.length];for(i=0;i<Z.length;i++){var ku=i%2===0;tut(a,ku?'meckern':'kopf');klang(S,ku?'feilschen-kunde':'feilschen-haendler',ku?a.x:s[4],ku?a.y:s[5],.6);if(ku)blase(S,a,Z[i],2.7,{bei:.5});else blase(S,{x:s[4],y:s[5]-22},Z[i],2.7,{bei:.5});yield 2.85}tut(a,a.r.halt.lachen?'lachen':'stehen');yield 1.6}
 if(a.r.halt.knopf){a.haelt=function(g,x,y){DING.muenze(g,x+1,y-2,0)};tut(a,'knopf');yield .8;klang(S,'muenzen',a.x,a.y,.7);yield .3;a.haelt=null;yield .4}heim(a)}

DEF.maler={buehne:[974,1806,80,22],rollen:{l22:G0.concat('modell','meckern','kopf'),l21:G0.concat('modell','meckern','lachen')},ab:function*(S){
 var A=root.L4MALER,PL=A.plaetze,ok=0,i;ROLLEN.maler.slice(0,2).forEach(function(g,k){offen(A.besetze(k,{g:g,kleid:k?5:3},{sofort:true})).then(function(){ok++},function(e){fehl(e);ok++})});S.enden.push(function(){[0,1].forEach(function(k){try{A.besetze(k,null)}catch(e){}})});yield function(){return ok>1};
 var a=kommt(S,'l22',PL[0].kunde.x,PL[0].kunde.y+2,900,1828),b=kommt(S,'l21',PL[1].kunde.x+2,PL[1].kunde.y+2,1066,1830);a.ohne=[];var bild=[],mal=[0,1].map(function(k){return ROLLEN.gemaelde?ROLLEN.gemaelde(k,k?b.r:a.r):null});
 [0,1].forEach(function(k){if(mal[k])offen(A.malt(k,mal[k],.05));A.haltung(k,'messen')});yield alleDa([a,b]);schau(a,PL[0].x);schau(b,PL[1].x);tut(a,'modell');tut(b,'modell');yield 1.2;[0,1].forEach(function(k){A.haltung(k,'malen')});klang(S,'pinsel',PL[0].x,PL[0].y,.5);klang(S,'pinsel',PL[1].x,PL[1].y,.5);
 for(i=1;i<=9;i++){[0,1].forEach(function(k){if(mal[k])offen(A.malt(k,mal[k],i/9))});if(i===2)blase(S,ueber(PL[0]),text(S,'maler1'),2.6,{bei:.4});if(i===5){tut(b,'meckern');sag(S,b,'modell2',null,2.6,{bei:.4})}if(i===8){blase(S,ueber(PL[1]),text(S,'maler2'),2.4,{bei:.6});tut(b,'modell')}yield .9}
 var bild0=null;if(mal[0])offen(L4MARKT.werk.frage('malbild',{bild:mal[0],fort:1})).then(function(r){bild0=r&&r.img},fehl);
 A.haltung(0,'zeigen');yield .8;tut(a,'kopf');yield 1;tut(a,'meckern');klang(S,'gemecker',a.x,a.y,.8);yield sag(S,a,'modell1',null,2.8,{bei:.5});A.haltung(0,'feilschen');blase(S,ueber(PL[0]),text(S,'maler3'),2.6,{bei:.4});klang(S,'gemecker-maler',PL[0].x,PL[0].y,.8);yield 2.4;tut(a,'meckern');yield sag(S,a,'modell3',null,2.2,{bei:.5});
 // Er zerreißt es: die Leinwand ist leer, zwei Hälften mit ausgefranstem Riss fallen
 A.haltung(0,'zeigen');yield .3;riss(S,PL[0],bild0);A.leinwand(0,null);klang(S,'leinwand-reisst',PL[0].x+28,PL[0].y,1);A.haltung(0,'feilschen');yield .5;tut(b,'lachen');blase(S,ueber(PL[0]),text(S,'maler4'),2.8,{bei:.4});yield 1.4;tut(a,'kopf');yield 1.4;A.haltung(1,'zeigen');yield .6;heim(a);yield 1.2;heim(b);yield 1}};
function ueber(p){return{x:p.x,y:p.y-MASS-12}}
function riss(S,p,bild){var s=p.staffelei||p,x0=s.x,y0=s.y-34,b=20,h=26;[0,1].forEach(function(k){var c=root.document.createElement('canvas');c.width=b;c.height=h;var g=c.getContext('2d');g.fillStyle='#e8dcc0';g.fillRect(0,0,b,h);if(bild)g.drawImage(bild,0,0,b,h);for(var y=0;y<h;y++){var r=10+[0,1,2,1,-1,-2,0,2,1,-1][y%10];if(k)g.clearRect(0,y,r,1);else g.clearRect(r,y,b-r,1);g.fillStyle='#fff8e4';g.fillRect(k?r:r-1,y,1,1)}
  var q={t:0,x:x0,y:y0,w:0},s2=k?1:-1;q.fig=L4.figur({id:'hm3-teile-flug-'+(++NR),x:x0,y:p.y+4,fy:p.y+4,bw:60,bh:90,male:function(g){g.save();g.translate(Math.round(q.x),Math.round(q.y));g.rotate(q.w);g.drawImage(c,-b/2,-h/2);g.restore()}});
  q.schritt=function(dt){q.t+=dt;var u=Math.min(1,q.t/1.1);q.x=x0+s2*(3+u*15+Math.sin(u*7)*3*(1-u));q.y=y0+u*u*30;q.w=s2*(u*1.3+Math.sin(u*9)*.2*(1-u));return S.zu&&q.t>6?(L4.entferne(q.fig.id),true):false};FLUG.push(q)});spritz(x0,y0,8,['#fff8e4','#e8dcc0','#b3261c'],{v:50,l:.8,schwer:90,streu:5,boden:p.y+5,fy:p.y+6})}

DEF.kopf={buehne:[1225,1580,80,44],rollen:{l30:G0.concat('kopf','meckern'),l31:G0.concat('lachen','kopf')},ab:function*(S){if(!ROLLEN.kopf)return;var K=root.L4KOEPFE;ROLLEN.kopf();yield .5;var a=kommt(S,'l30',1150,1590,1070,1602),b=kommt(S,'l31',1318,1590,1400,1606),alt='',t0;yield alleDa([a,b]);schau(a,1220);schau(b,1220);
 var stufe=0;for(t0=UHR;UHR-t0<120;){var q=K.kaeufer(),st=(q.st||'')+(q.hat?'+':'');if(st!==alt){alt=st;S.phasen=S.phasen||[];S.phasen.push([Math.round((UHR-S.t0)*10)/10,st]);if(q.st==='schaut')klang(S,'koepfe-klappern',1220,1500,.5);if(q.st==='zahlt')klang(S,'feilschen-kunde',q.x,q.y||1560,.6);if(q.hat)klang(S,'muenzen',q.x,1560,.7)}
  if(q.st==='zahlt'&&!stufe){stufe=1;tut(a,'kopf')}if(q.hat&&stufe<2){stufe=2;t0=UHR-110;tut(a,'meckern');sag(S,a,'gaffer',null,2.8,{bei:.6})}if(stufe===2&&UHR-t0>113){stufe=3;tut(b,'lachen');sag(S,b,'gafferin',null,2.8,{bei:.4})}yield .1}
 heim(a);heim(b);yield .8}};

// ══════ Regie ══════
function start(name,o){var d=DEF[name];if(!d)throw Error('Szene '+name);var alt=LAUF.filter(function(S){return S.name===name})[0];if(alt)return alt.api;var S={name:name,def:d,o:Object.assign({},o),t0:UHR,akt:[],enden:[],log:LOG[name]=[],warte:0,auf:null,lauf:(start.n[name]=(start.n[name]==null?-1:start.n[name])+1),wieder:[]};if(S.o.satz!=null)S.lauf=S.o.satz;
 if(d.buehne)buehne.apply(null,[S].concat(d.buehne));S.ab_=d.ab(S);if(d.ort){var vor=LAUF.filter(function(T){return T.def.ort===d.ort})[0];if(vor)S.auf=function(){return vor.zu}}      // gleicher Platz am Pfahl: nacheinander
 S.api={name:name,laeuft:function(){return!S.zu},beende:function(){zu(S)},_:S};LAUF.push(S);return S.api}start.n={};
function zu(S){if(S.zu)return;S.zu=true;S.dauer=UHR-S.t0;LAUF.splice(LAUF.indexOf(S),1);S.enden.forEach(function(f){try{f()}catch(e){fehl(e)}});S.akt.forEach(function(a){if(!a.fort&&NACH.indexOf(a)<0)heim(a)});M.n++}
function schritt(dt){if(!(dt>0))return;UHR+=dt;var i,S,t0=root.performance.now();tLeib-=dt;if((LAUF.length||NACH.length)&&tLeib<=0){tLeib=.1;leiber()}
 LAUF.slice().forEach(function(S){S.warte-=dt;try{for(var k=0;k<6&&!S.zu;k++){if(S.auf){if(!S.auf())break;S.auf=null}else if(S.warte>1e-6)break;var r=S.ab_.next();if(r.done){zu(S);break}if(typeof r.value==='function'){S.auf=r.value;S.warte=0}else S.warte=Math.max(0,S.warte)+(r.value||.001)}}catch(e){fehl(e);zu(S)}
  S.wieder=S.wieder.filter(function(w){if(UHR<w[0])return true;if(S.o.singen!==false)BARDE[w[1]].f().haltung('singen');return false})});
 PLAENE=0;for(i=AKT.length-1;i>=0;i--){var a=AKT[i];if(a.W)laufe(a,dt);stell(a)}
 NACH=NACH.filter(function(a){if(a.fort)return false;if(!a.W||a.y>2026){weg(a);return false}return true});if((DAUER||!NACH.length&&!LAUF.length)&&Object.keys(LAGER).length&&UHR-(raeume.t||0)>5){raeume.t=UHR;raeume()}
 var F0=FLUG;FLUG=[];F0=F0.filter(function(q){return!q.schritt(dt)});FLUG=F0.concat(FLUG);/* HM6b1: Was beim Aufprall neu dazukommt (Staub), ging sonst verloren und blieb liegen */for(i=BL.length-1;i>=0;i--)if(UHR>BL[i].bis){L4.zeige(BL[i].w,null);BL.splice(i,1)}
 singSchritt();M.ms+=(root.performance.now()-t0-M.ms)*.05}
var DAUER=false;
function bereite(name,halten){var N=name?[].concat(name):Object.keys(DEF);return texte().then(function(){return N.reduce(function(p,n){return p.then(function(){return Object.keys(DEF[n].rollen).reduce(function(q,id){return q.then(function(){rolle(id).halten=1;return holeBild(id,DEF[n].rollen[id].filter(function(h,i,A){return A.indexOf(h)===i}))})},Promise.resolve())})},Promise.resolve())}).then(function(){if(!halten)for(var i in LAGER)LAGER[i].halten=0;raeume.t=UHR;L4.neuZeichnen&&L4.neuZeichnen();return true})}
var TP=null;function texte(){return TP||(TP=root.fetch(BASIS+'../../sprache/platzleben-en.json').then(function(r){if(!r.ok)throw Error('platzleben-en.json '+r.status);return r.json()}).then(function(j){TX=j}))}
var API=root.L4PLATZLEBEN={SZENEN:SZENEN,rollen:function(o){Object.assign(ROLLEN,o)},bereite:bereite,start:start,schritt:schritt,laeuft:function(){return LAUF.map(function(S){return S.name})},beende:function(n){LAUF.slice().forEach(function(S){if(!n||S.name===n)zu(S)});if(!n){NACH.slice().forEach(weg);NACH=[];FLUG.forEach(function(q){L4.entferne(q.fig.id)});FLUG=[];BL.forEach(function(b){L4.zeige(b.w,null)});BL=[];for(var k in BZ)BZ[k].bis=0}},
 // HM6b1: dauer(true) = es läuft immer etwas, darum gehen fertige Szenen einzeln aus dem Speicher; leeren() = alles weg, auch die Bilder
 dauer:function(an){DAUER=!!an},fertig:function(n){Object.keys(DEF[n].rollen).forEach(function(i){if(LAGER[i])LAGER[i].halten=0})},leeren:function(){API.beende();AKT.slice().forEach(weg);for(var i in LAGER){F.frei(LAGER[i]);delete LAGER[i]}zaehle();DAUER=false;ROLLEN={leute:[],gladiatoren:[],maler:[]};for(var k in BZ){var f=bfig(k);if(f&&f.male===BZ[k].neu)f.male=BZ[k].male;delete BZ[k]}},
 still:function(){return Promise.all(OFFEN)},ereignisse:function(n){return LOG[n]||[]},uhr:function(){return UHR},klang:null,mess:M,leute:function(){return AKT},besetzung:function(){return ROLLEN.leute},texte:function(){return TX},_:{DEF:DEF,LAGER:LAGER,hilf:{G0:G0,akteur:akteur,kommt:kommt,geh:geh,heim:heim,tut:tut,schau:schau,sag:sag,blase:blase,stoss:stoss,zf:zf,frei:function(x,y){return W.frei(x,y)}},szene:function(n){return LAUF.filter(function(S){return S.name===n})[0]}}};
})(typeof self!=='undefined'?self:this);
