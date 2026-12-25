// WAS DIE DATEI TUT: Phase TD „Lost & Found“ (TASCHENDIEB_FAHRPLAN.md, Schritt TD6): Leben. self.L4DIEBLEBEN, reine Darstellung. Die beiden Taschendiebe sind auch ohne Opfer lustig, und das Spielfeld spielt mit.
// · 19 Szenen (DEFS) allein und zu zweit, dazu der Aufstieg mit neuer Verkleidung, sobald das echte Können eine Stufe steigt. Dieselbe Szene frühestens nach RUHE Sekunden, nie zweimal dieselbe Art hintereinander,
//   gewählt wird, was am längsten nicht dran war, im Bild liegt und nah ist. Sprüche aus gemischten Stapeln (L4MARKT.stapel).
// · Umgebung: Wird ein echter Dieb bemerkt (diebszenen.js, sah.ruf), jagt Refund den Falschen, fliegen die Krähen auf, werfen die Ochsen den Kopf, decken Händler die Ware zu, reißt der Barde mitten im Lied ab und
//   feuern eigene Gladiatoren im Hof den Flüchtenden an. Je Mitspieler frühestens nach 110 s wieder.
// · Vorrang hat die Arbeit: Steht ein Griff an (diebszenen.js nimmt sich den Dieb), endet die Szene sofort und räumt alles weg. Bestohlen wird hier nie ein Besucher und nichts gebucht (Regel 3 und 4):
//   Beutel, Münzen und Dinge in den Szenen gehören den beiden selbst.
// · Baukasten: Uhr, Laufen und Haltungen aus diebe.js (regie), Hund, Krähen und Tücher aus marktleben.js (leih, decke), L4BARDE.reisst, L4FUND.verstecke und malDing, Schaulustige über L4SCHAU.nimm/gib.
//   Szenen sind kleine Abläufe (function*), yield = Sekunden. puppe() dreht, hebt und kippt die gezeichnete Figur, dinge() sind kleine gemalte Requisiten, trag() legt sie in die Hand.
// · Schnittstelle: laeuft() → Name oder '' · starte(name[, nr]) → true/false · beende() · verlauf() → [{t, n, s}] · mess.
// · Leistung: höchstens eine Szene zugleich, Haltungen einzeln geladen und danach gleich freigegeben. Ohne Szene ein Blick je Bild auf eine Zahl.
// Nichts im Spielstand, kein Spielzufall. Notausschalter ?td6=0, ?td=0 (dann wie nach TD5). Texte: sprache/diebe-en.json, Abschnitt td6. Werkzeug tools/td-leben.cjs, Test tests/at3-td6.cjs.
(function(root){
'use strict';
var RUHE=300,WIEDER=110,EILE=54,DEFS=[];
// n Name, art, p Zahl der Diebe, wenn(p, q) → {x, y, …} (Ort und Beigaben) oder null, f(z, p, q) = Ablauf
function szene(n,art,p,wenn,f){DEFS.push({n:n,art:art,p:p,wenn:wenn,f:f})}
// Welche Szene? K = [{d, o, weit, bild}], L = {Name: Zeit}. Kleinster Wert gewinnt: im Bild, nah, lange her, andere Art
function waehle(K,L,t,zf,vorige){var b=null,bw=1e9;K.forEach(function(k){var l=L[k.d.n];if(l!=null&&t-l<RUHE)return;var w=zf()*1.1+k.weit/900-(k.bild?1.6:0)+(k.d.art===vorige?1.4:0)+(l==null?0:.8);if(w<bw){bw=w;b=k}});return b}
function dauer(s){return Math.max(1.9,Math.min(4.4,1.1+String(s).length*.052))}
var RE={DEFS:DEFS,RUHE:RUHE,WIEDER:WIEDER,waehle:waehle,dauer:dauer},NODE=typeof module!=='undefined'&&module.exports;

var L4=root.L4,D=root.document,T=root.L4DIEBE,LOC=root.location&&root.location.search||'';if(!NODE&&(!L4||!T||!T.regie||!root.L4DIEBFIGUR||!root.L4FUND||/[?&]td6?=0(?![0-9])/.test(LOC)))return;
var R=NODE?{}:T.regie,F=root.L4DIEBFIGUR,P=R.P,MASS=NODE?52:L4.MASS,SKRIPT=!NODE&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var X=null,Z=null,NEBEN=[],LETZT={},VORIGE='',PAUSE=7,STAPEL={},NR=0,ZN=606061,VERLAUF=[],AUF={},GRIFFE={},BRIEF=null,BRIEFNR=0,REIZ={},GERUFEN={},JAGT=[null,null],tQ=0,tRuf=0,AN=true;
var M={bereit:false,fehler:'',szenen:0,ab:0,arbeit:0,umgebung:0,ms:0,max:0,n:0};
function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}      // nur Darstellung
function zw(a,b){return a+zf()*(b-a)}
function U(){return R.uhr()}
function fehl(e){M.fehler=String(e&&e.stack||e).slice(0,400);if(root.console)console.warn('TD6:',e)}
function kern(){var Q=root.AT3SPIEL;return Q&&Q.kern?Q.kern():null}
function B(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
var O='#22150c';

// ══════ Sagen ══════
function fuell(s,w){return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function zieh(k){var L=k.split('.').reduce(function(o,n){return o&&o[n]},X);return Array.isArray(L)?root.L4MARKT.stapel(STAPEL,k,L,zf):L||''}
function imBild(o){return R.imBild({x:o.x,y:o.y})&&L4.kamera().z>=.5}
// SPR3c: der Zipfel geht mit, auch wenn er wegläuft (dasselbe Objekt wie in diebe.js und schaulust.js)
function mund(o){return L4.sprecher&&o.figId?L4.sprecher('figur:'+o.figId):L4.sprecher?L4.sprecher(o.f||o,function(){return o.sicht===false?null:{x:o.x,y:o.y-(o.hoch||MASS+14)}}):undefined}
// Eine Blase je Szene: Die nächste nimmt die vorige weg. Gibt die Lesezeit zurück
function sprich(z,o,s,sek){sek=sek||dauer(s);if(z.bl){L4.zeige(z.bl,null);z.bl=null}z.v.s.push(s);if(!L4.zeige||!imBild(o))return sek;var w={x:Math.round(o.x),y:Math.round(o.y-(o.hoch||MASS+14))};L4.zeige(w,s,{ms:sek*1000,breit:136,wer:mund(o)});z.bl=w;return sek}
function sag(z,o,k,w,sek){return sprich(z,o,fuell(zieh(k),w),sek)}
function ruf(o,k){if(!L4.zeige||!imBild(o))return'';var s=zieh(k);L4.zeige({x:Math.round(o.x),y:Math.round(o.y-(o.hoch||MASS+14))},s,{ms:dauer(s)*1000,breit:136,wer:mund(o)});return s}      // Zwischenruf aus der Umgebung
// Gespräch: eine von mehreren Fassungen, abwechselnd a und b
function* rede(z,a,b,k,w){var L=zieh(k),i;for(i=0;i<L.length;i++){var o=i%2?b:a,u=i%2?a:b;if(!o.drin&&!o.fest)o.li=u.x<o.x;yield sprich(z,o,fuell(L[i],w))+.15}}

// ══════ Figuren ══════
function meine(z,p){return P[p.nr]===p&&!p.weg0&&p.leihe&&!p.halte&&!p.jagd}
function tat(p,h,aus){p.v=0;p.aus=aus||null;p.tat='';R.tat(p,h)}
function steh(p){tat(p,'stehen')}
function* laden(p,H,max){var da=0,t=0,los=function(){da=0;R.hole(p,H).then(function(){da=1},function(){da=1})};los();while(!(da&&H.every(function(h){return p.b&&p.b.halt[h]}))&&t<(max||9)){if(da)los();t+=yield .05}}
function leicht(p){if(p&&!p.drin&&!p.jagd&&!p.halte)R.leg(p,['schleichen','greifen','zaehlen','ueben','rennen','rutschen','verstecken','geschlagen','liegen','humpeln'].filter(function(h){return h!==p.tat&&h!==p.gang}))}
function* hin(p,x,y,o,max){p.fest=0;p.aus=null;R.tat(p,'stehen');R.geh(p,x,y,Object.assign({soll:EILE,nahe:5},o||{}));var t=0,n=0;max=max||10+Math.hypot(p.x-x,p.y-y)/EILE*2.2;while(t<max){if(p.da){if(Math.hypot(p.x-x,p.y-y)<24||++n>3)break;t+=yield .4;R.geh(p,x,y,Object.assign({soll:EILE,nahe:5},o||{}))}t+=yield 0}p.W=null;p.da=true;p.v=0;p.gang='gehen';p.fliegend=0;return Math.hypot(p.x-x,p.y-y)<30}
function* beide(p,x,y,q,a,b){[[p,x,y],[q,a,b]].forEach(function(e){e[0].fest=0;e[0].aus=null;R.tat(e[0],'stehen');R.geh(e[0],e[1],e[2],{soll:EILE,nahe:5})});var t=0,n=0,max=10+Math.max(Math.hypot(p.x-x,p.y-y),Math.hypot(q.x-a,q.y-b))/EILE*2.2;while(t<max){if(p.da&&q.da){var A=[[p,x,y],[q,a,b]].filter(function(e){return Math.hypot(e[0].x-e[1],e[0].y-e[2])>24});if(!A.length||++n>3)break;t+=yield .4;A.forEach(function(e){R.geh(e[0],e[1],e[2],{soll:EILE,nahe:5})})}t+=yield 0}[p,q].forEach(function(e){e.W=null;e.da=true;e.v=0});return Math.hypot(p.x-x,p.y-y)<32&&Math.hypot(q.x-a,q.y-b)<32}
// kurzes Stück ohne Ausweichen, für Berührungen
function* schub(p,x,y,v,gang){p.fest=1;p.W=null;p.aus=null;p.gang=gang||'gehen';if(Math.abs(x-p.x)>2)p.li=x<p.x;var d,dt=0;while((d=Math.hypot(x-p.x,y-p.y))>.6){var s=Math.min(d,v*dt);p.x+=(x-p.x)/d*s;p.y+=(y-p.y)/d*s;p.weg+=s;p.v=v;dt=yield 0}p.x=x;p.y=y;p.v=0;p.gang='gehen'}
function nah(p){return p.b&&p.b.halt.greifen&&p.b.halt.greifen.abst||16}
// Griff in den Beutel von q (oder ins Leere): Hand ist nach .96 s am Ziel
function* greif(p,aus){tat(p,'greifen',aus||'ok');yield .96}
function* rueck(p,s,w){var li=p.li,x=p.x+s*w;if(R.frei(x,p.y)){yield* schub(p,x,p.y,46);p.li=li}p.fest=0}
// Die gezeichnete Figur drehen (a), heben (h), schieben (dx), stauchen (k)
function puppe(z,p){if(z.H[p.nr])return z.H[p.nr];var f=p.fig,o=z.H[p.nr]={a:0,h:0,dx:0,k:1};p.breit=76;f.male=function(g){var s=Math.abs(o.a)>.5||o.h>1;if(s){B(g,f.x-12+Math.round(Math.sin(o.a)*22),f.y-2,24+Math.round(Math.abs(Math.sin(o.a))*22),4,'rgba(29,22,12,.26)')}
  g.save();g.translate(f.x+o.dx,f.y-o.h);g.rotate(o.a);if(o.k!==1)g.scale(2-o.k,o.k);if(s){g.beginPath();g.rect(-60,-90,120,88);g.clip()}g.translate(-f.x,-f.y);if(o.still)p.hT=U()-1.1;p.maleS(g);g.restore()};
 o.weg=function(){delete z.H[p.nr];p.breit=0;if(!f._td3)f.male=p.maleS;L4.neuZeichnen()};return o}
function* dreh(o,k,b,s){var a=o[k],t=0;while(t<s){t+=yield 0;var u=Math.min(1,t/s);o[k]=a+(b-a)*u*u*(3-2*u)}o[k]=b}
function* huepf(o,h,s){var t=0;while(t<s){t+=yield 0;o.h=Math.sin(Math.min(1,t/s)*Math.PI)*h}o.h=0}
function* wackel(o,n,w){for(var i=0;i<n;i++){o.a=(i&1?-1:1)*(w||.06);yield .07}o.a=0}
// Hinfallen auf den Hintern: Beine weg, kurz rutschen
function* plumps(z,p){yield* laden(p,['rutschen'],3);p.fest=1;tat(p,'rutschen');var o=puppe(z,p);yield* huepf(o,7,.25);puff(p.x,p.y);yield .5}
// ins Versteck und heraus (wie verschwinden in diebe.js)
function* rein(p,id){var v=vst(id);yield* laden(p,['verstecken'],6);if(!v||!v.frei())return false;p.fest=0;p.aus=null;p.W=null;p.v=0;p.staub.length=0;p.li=false;p.x=v.vor.x;p.y=v.vor.y;p.fig.x=Math.round(p.x);p.fig.y=p.fig.fy=Math.round(p.y);var ms=v.rein(p.fig);if(!ms)return false;p.drin=v;p.hT=U();yield ms/1000+.1;return true}
function vst(id){return root.L4FUND.verstecke.filter(function(v){return v.id===id})[0]}
function kopf(v){return{x:v.x,y:v.y,hoch:62}}
function raus(p){if(!p.drin)return;var a=p.drin.raus(p.fig);p.drin=null;p.rausT=U()+.42;if(a){p.x=a.x;p.y=a.y}steh(p)}

// ══════ Requisiten ══════
function ding(z,o){o=Object.assign({x:0,y:0,h:0},o);var f=o.f=L4.figur({id:'td6-flug-'+(++NR),x:Math.round(o.x),y:Math.round(o.y),fy:o.y+(o.vor||0),bw:o.bw||14,bh:o.bh||74,male:function(g){if(o.aus)return;o.mal(g,Math.round(o.x),Math.round(o.y-o.h),o)}});
 o.setz=function(x,y,h){o.x=x;o.y=y;if(h!=null)o.h=h;f.x=Math.round(x);f.y=Math.round(y);f.fy=y+(o.vor||0)};o.weg=function(){var i=z.A.indexOf(o);if(i>=0)z.A.splice(i,1);L4.entferne(f.id)};z.A.push(o);return o}
function* wurf(o,x,y,h,s,bogen){var x0=o.x,y0=o.y,h0=o.h,t=0;o.trag=null;while(t<s){t+=yield 0;var u=Math.min(1,t/s);o.setz(x0+(x-x0)*u,y0+(y-y0)*u,h0+(h-h0)*u+Math.sin(u*Math.PI)*(bogen==null?22:bogen))}}
function hand(p){var h=p.v>4?p.gang:p.tat||'stehen',s=p.b&&p.b.halt[h],q=null;if(s&&s.hand){var i=s.weg&&p.v>1?Math.floor(p.weg/s.weg*s.n)%s.n:s.weg?0:F.bildVon(h,(U()-p.hT)*1000,p.aus||null);q=s.hand[i]}q=q||[11,-26];return[(p.li?-1:1)*q[0],-q[1]]}
function trag(o,p){o.trag=p;folg(o);return o}
function folg(o){var p=o.trag,h=hand(p);o.vor=.3;o.setz(p.x+h[0],p.y,h[1]-(o.tief||0))}
function malBeutel(g,x,y){B(g,x-4,y-9,8,9,O);B(g,x-3,y-7,6,6,'#a0532c');B(g,x-3,y-7,2,3,'#c98050');B(g,x-2,y-10,4,3,O);B(g,x-1,y-10,2,2,'#c98050');B(g,x-2,y-8,4,1,'#e0b040')}
function malMuenze(g,x,y,o){var w=[2,1,0,1][Math.floor(U()*(o&&o.still?0:10))%4];B(g,x-w-1,y-5,w*2+2,5,O);B(g,x-w,y-4,w*2||1,3,'#f0c64e');if(w>1)B(g,x-w,y-4,1,1,'#fff6d0')}
function malDing(id){return function(g,x,y){root.L4FUND.malDing(g,id,x,y)}}
function malLappen(g,x,y){B(g,x-6,y-4,12,6,O);B(g,x-5,y-3,10,4,'#8a7a52');B(g,x-2,y-3,2,4,'#6d6040');B(g,x+3,y-5,3,3,'#a3271c')}
function malPapier(g,x,y){B(g,x-6,y-9,12,10,O);B(g,x-5,y-8,10,8,'#e6d8b0');B(g,x-3,y-6,6,4,'#8f7543');B(g,x-3,y-1,6,1,'#a3271c')}
function beutel(z,o){return ding(z,Object.assign({mal:malBeutel},o))}
// kleine Zeichen über dem Kopf: klang, stern, frage, ruf, herz, niesen
function zeichen(x,y,art){if(!R.imBild({x:x,y:y}))return;var id='td6-zeichen-'+(++NR%8),t0=U();x=Math.round(x);y=Math.round(y);
 L4.leben({id:id,ebene:'oben',fps:15,rect:{x:x-26,y:y-26,w:52,h:36},male:function(g){var u=(U()-t0)/1.1;if(u<0||u>=1)return;var i,h=Math.round(u*8);g.globalAlpha=u>.7?(1-u)/.3:1;
  if(art==='klang')for(i=0;i<3;i++){var r=5+((u*3+i/3)%1)*12;[-1,1].forEach(function(s){B(g,Math.round(x+s*r)-1,y-4-i,2,5,O);B(g,Math.round(x+s*r),y-3-i,1,3,'#ffe27a')})}
  else if(art==='stern')for(i=0;i<4;i++){var a=u*7+i*1.57,sx=Math.round(x+Math.cos(a)*11),sy=Math.round(y+Math.sin(a)*4);B(g,sx-1,sy-3,2,6,'#f0c64e');B(g,sx-3,sy-1,6,2,'#f0c64e')}
  else if(art==='niesen')for(i=0;i<7;i++){B(g,Math.round(x+u*(14+i*3)),Math.round(y+(i-3)*u*5),2,2,i%2?'#e8f2f4':'#b8d2da')}
  else if(art==='ruf'){B(g,x-3,y-18-h,6,12,O);B(g,x-2,y-17-h,4,10,'#e23b26');B(g,x-3,y-5-h,6,6,O);B(g,x-2,y-4-h,4,4,'#e23b26')}
  else if(art==='frage'){B(g,x-5,y-18-h,10,4,O);B(g,x+1,y-15-h,5,6,O);B(g,x-2,y-11-h,5,5,O);B(g,x-2,y-4-h,5,5,O);B(g,x-4,y-17-h,8,2,'#f3e2b8');B(g,x+2,y-16-h,2,6,'#f3e2b8');B(g,x-1,y-10-h,4,2,'#f3e2b8');B(g,x-1,y-9-h,2,3,'#f3e2b8');B(g,x-1,y-3-h,3,3,'#f3e2b8')}
  g.globalAlpha=1}});nebenher((function*(){yield 1.2;L4.entferne(id)})())}
function puff(x,y){if(!R.imBild({x:x,y:y}))return;var id='td6-zeichen-'+(++NR%8),t0=U();x=Math.round(x);y=Math.round(y);L4.leben({id:id,ebene:'sortiert',fy:y+2,fps:20,rect:{x:x-28,y:y-22,w:56,h:28},male:function(g){var u=(U()-t0)/.6;if(u<0||u>=1)return;g.globalAlpha=.8*(1-u);for(var i=0;i<6;i++){var a=i*1.05,r=3+u*4,px=Math.round(x+Math.cos(a)*(6+u*18)),py=Math.round(y-4+Math.sin(a)*u*6-u*6);B(g,px-r,py-r*.6,r*2,r*1.2,i%2?'#d9bd84':'#cbab70')}g.globalAlpha=1}});nebenher((function*(){yield .7;L4.entferne(id)})())}

// ══════ Umgebung ══════
function reizt(k,ruhe){if(REIZ[k]!=null&&U()-REIZ[k]<(ruhe||WIEDER))return false;REIZ[k]=U();M.umgebung++;return true}
function ML(){var m=root.L4MARKTLEBEN;return m&&m.leih&&m.mess.bereit?m:null}
function tier(n,wer,f){var m=ML();return m?m.leih({n:'td6-'+n,braucht:[wer],f:f}):null}
function ochsen(){return root.L4OCHSEN?root.L4OCHSEN.ochsen().filter(function(o){return o.st==='ring'&&!o.job&&!o.ru&&!o.lieg}):[]}
function ochsTut(o,c){if(o.st!=='ring'||o.job||o.ru||o.clip!=='ruhe'&&o.clip!=='ears'&&o.clip!=='tail')return false;o.clip=c;o.cf=0;o.ct=0;if(c==='fressen'){o.kau=2.6;o.runter=true}o.neu=true;return true}
var STAND={goods:'gurges',souvenirs:'vera',arms:'gaius',heads:'calvus'};
function haendler(id){var m=ML(),p=m&&m.wer(STAND[id]);return p&&p.fig&&p.fig.x>0?{f:p.fig,get x(){return this.f.x},get y(){return this.f.fy==null?this.f.y:this.f.fy},hoch:MASS+16}:null}
function deckt(id,sek){var m=ML();return !!(m&&m.decke(id,sek))}
function maenner(x,y,r){var N=root.L4LEUTE&&L4LEUTE.liste?L4LEUTE.liste():[];return N.filter(function(f){return f.sicht&&!f.zuviel&&Math.hypot(f.x-x,f.fy-y)<r}).map(function(f){return{x:f.x,y:f.fy,figId:f.figId}}).sort(function(a,b){return Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)})}
// Schaulustige in der Nähe drehen sich um (geliehen, höchstens n). Wer gleich bestohlen wird, bleibt außen vor
function gaffer(x,y,n,sek){var N=root.L4SCHAU;if(!N)return[];var d=kern(),G=d&&d.zustand&&d.zustand.diebe&&d.zustand.diebe.G||[],tabu={};G.forEach(function(g){if(!g.b)tabu[g.besuch]=1});var S5=root.L4DIEBSZENEN;if(S5)S5._.S.forEach(function(z){if(z.g)tabu[z.g.besuch]=1});
 var L=N.leute().filter(function(v){return v.tut!=='leih'&&!tabu[v.nr]&&Math.hypot(v.x-x,v.y-y)<200}).sort(function(a,b){return Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)}).slice(0,n),c=[];
 L.forEach(function(v,i){var f=N.nimm(v.nr);if(!f)return;c.push({x:f.x,y:f.fy});var z=nebenher((function*(){var t=0;yield .15+i*.2;while(t<sek){f.dir=x<f.x?1:0;f.col=[N.BILD.steht,N.BILD.schaut,N.BILD.auf,N.BILD.steht][(i+Math.floor(t*1.3))%4];t+=yield .2}})());z.ende=function(){N.gib(v.nr)}});return c}
function anfeuern(x,y,n){maenner(x,y,300).slice(0,n).forEach(function(f,i){nebenher((function*(){yield .3+i*1.4;ruf(f,'anfeuern')})())})}
// Refund rennt los, stellt mit großer Sicherheit den Falschen und bellt ihn an
function falscheFaehrte(x,y){return tier('faehrte','hund',function*(S,W){var a=W.hund(),L=['goods','souvenirs','arms','heads'].map(function(i){return[i,haendler(i)]}).filter(function(e){return e[1]}),e;a.tut='bellt';a.li=x<a.x;yield* W.warte(.8);a.tut='';if(!L.length)return;L.sort(function(p,q){return Math.abs(p[1].x-a.x)-Math.abs(q[1].x-a.x)});e=L[Math.min(1,L.length-1)];a.schnell=true;
  if(!(yield* W.lauf(a,e[1].x+24,1590,132)))return;a.schnell=false;a.li=true;a.tut='bellt';ruf(e[1],'falsch');yield* W.warte(3);a.tut='sitzt';yield* W.warte(1.6)})}
function auffliegen(){for(var i=0;i<2;i++)tier('auf'+i,'kraehe',function*(S,W){var a=W.kraehe();if(!a)return;a.tut='ruft';yield* W.warte(.2);a.tut='';W.wirf(a.x,a.y,3,'feder');var L=W.sitze.filter(function(s){return Math.abs(s.x-a.x)>200&&W.sitzFrei(s,a)}),s=L[Math.floor(zf()*L.length)];if(s)yield* W.flug(a,s.x,s.y,s.fy,210,60)})}
function aufruhr(x,y){if(reizt('hund'))nebenher((function*(){for(var i=0;i<12&&!falscheFaehrte(x,y);i++)yield .5})());if(reizt('kraehen'))auffliegen();if(reizt('ochsen'))ochsen().slice(0,3).forEach(function(o,i){nebenher((function*(){yield .3+i*.35;ochsTut(o,i&1?'ears':'toss')})())});
 var B0=root.L4BARDE;if(B0&&B0.reisst&&Math.hypot(B0.ort.x-x,B0.ort.y-y)<520&&reizt('barde'))B0.reisst(4600,zieh('bardeRuf'));
 if(y>1400&&reizt('tuch')){var n=0;['goods','souvenirs','arms','heads'].forEach(function(id){var h=haendler(id);if(h&&Math.abs(h.x-x)<420&&deckt(id,6)&&!n++)ruf(h,'haendlerRuf')})}}
function umgebung(){var S5=root.L4DIEBSZENEN,i;if(S5)S5._.S.forEach(function(z){if(z.neben||!z.sah||!z.sah.ruf||GERUFEN[z.nr])return;GERUFEN[z.nr]=1;var p=z.p||P[z.platz];if(p)aufruhr(p.x,p.y)});
 for(i=0;i<2;i++){var p=P[i],j=p&&p.jagd;if(j&&j!==JAGT[i]&&j.t0){JAGT[i]=j;if(p.y>1500&&reizt('ochsen'))ochsen().slice(0,2).forEach(function(o){ochsTut(o,'toss')})}if(j&&p.y<1230&&p.v>60&&U()-tRuf>7){tRuf=U();var f=maenner(p.x,p.y,220)[0];if(f)ruf(f,'anfeuern')}}}

// ══════ Orte ══════
function gut(x,y,p,q){return R.frei(x,y)&&R.leerDort(x,y,p)&&(!q||R.leerDort(x,y,q))}
function verkehr(x,y){return y>1400&&(x>730&&x<840||y>1808&&y<1874)||x>740&&x<870&&y>1180&&y<1440||x>530&&x<790&&y>1600&&y<1745||x<700&&y>1690&&y<1905||y<440||y>2000||x<60||x>1540}
// Verdeckt etwas im Vordergrund die Bühne (Bude, Schild, Karren)? Alle Bilder davor einmal klein übereinander gelegt, Ergebnis gemerkt
var SICHT={},SG=null;function verdeckt(x,y,halb){var k=(x>>3)+','+(y>>3)+','+halb;if(SICHT[k]!=null)return SICHT[k];var X0=x-halb-14,W=2*halb+28,Y0=y-62,H=60,n=0,i,d;if(!SG){var c=L4._leinwand(48,18);SG=c.getContext('2d',{willReadFrequently:true})}SG.setTransform(1,0,0,1,0,0);SG.clearRect(0,0,48,18);SG.setTransform(48/W,0,0,18/H,-X0*48/W,-Y0*18/H);
 L4.bilder().forEach(function(b){if(!b.img||b.ebene==='boden'||b.fy==null||b.fy<=y||b.x>X0+W||b.x+b.w<X0||b.y>Y0+H||b.y+b.h<Y0)return;n++;SG.drawImage(b.img,b.x,b.y,b.w,b.h)});if(!n)return SICHT[k]=false;d=SG.getImageData(0,0,48,18).data;var tief=0;n=0;for(i=3;i<d.length;i+=4)if(d[i]>90){n++;if(i>48*4*12)tief++}return SICHT[k]=n>48*18*.07||tief>48*6*.08}
// (verkehr: Straße, Karrengasse, Tor, dicht vor dem Fundbüro und hinter den Karren an der Rampe, dort sähe man ihn nicht)
// freier Platz mit Raum nach links und rechts, möglichst im Bild und nah
function buehne(p,q,halb){var mx=q?(p.x+q.x)/2:p.x,my=q?(p.y+q.y)/2:p.y,b=null,bw=1e9,i,j,x,y;for(i=0;i<46;i++){if(i<30){var a=zf()*6.283,r=20+zf()*230;x=mx+Math.cos(a)*r;y=my+Math.sin(a)*r*.7}else{var o=T.ORTE[Math.floor(zf()*T.ORTE.length)];x=o[0]+zw(-30,30);y=o[1]+zw(4,26)}
  if(verkehr(x,y)||!R.frei(x,y))continue;if(!R.linie(x-halb,y,x+halb,y))continue;var frei=true;for(j=-halb;j<=halb&&frei;j+=22)frei=R.leerDort(x+j,y,p)&&(!q||R.leerDort(x+j,y,q))||Math.hypot(p.x-x-j,p.y-y)<24||!!q&&Math.hypot(q.x-x-j,q.y-y)<24;if(!frei)continue;
  var w=Math.hypot(p.x-x,p.y-y)+(q?Math.hypot(q.x-x,q.y-y):0)-(R.imBild({x:x,y:y})?500:0);if(w<bw&&!verdeckt(Math.round(x),Math.round(y),halb)){bw=w;b={x:Math.round(x),y:Math.round(y)}}}
 if(b&&Math.hypot(p.x-b.x,p.y-b.y)>480)return null;return b}
function platz(halb){return function(p,q){return buehne(p,q,halb)}}
function naheBei(x,y,L,p){for(var i=0;i<L.length;i++)if(gut(x+L[i][0],y+L[i][1],p))return{x:x+L[i][0],y:y+L[i][1]};return null}

// Platz direkt neben einem Rind: Das Rind selbst zählt nicht als Hindernis
function amOchsen(o,p){var k=o.ringNe?1:-1,L=[[-34*k,6],[-38*k,9],[-40*k,2],[34*k,6],[38*k,9],[40*k,2]],i;for(i=0;i<L.length;i++){var x=o.x+L[i][0],y=o.y+L[i][1];if(R.frei(x,y)&&!R.koerper().some(function(b){return b.f!==p.fig&&!(/ochse/.test(b.id)&&Math.abs(b.x-o.x)<3)&&Math.abs(b.x-x)<b.rx+12&&Math.abs(b.y-y)<b.ry+6}))return{x:x,y:y}}return null}

// ══════ Szenen zu zweit ══════
// Die beiden bestehlen sich gegenseitig denselben Beutel, immer schneller, bis er leer auf dem Boden liegt
szene('beutel','griff',2,platz(56),function*(z,p,q){var c=z.o,b,i,a,o,s,n=4;if(!(yield* beide(p,c.x-22,c.y,q,c.x+26,c.y)))return;p.li=false;q.li=true;yield* laden(p,['greifen']);yield* laden(q,['greifen']);yield* rede(z,p,q,'beutel.gruss');
 b=trag(beutel(z,{}),q);b.aus=1;
 for(i=0;i<n;i++){a=i%2?q:p;o=i%2?p:q;s=a.x<o.x?-1:1;o.fest=1;o.li=a.x>o.x;tat(o,'stehen');a.li=s>0;b.aus=0;trag(b,o);yield* schub(a,o.x+s*nah(a),o.y+.4,54+i*14,'gehen');a.li=s>0;b.aus=1;yield* greif(a,'ok');yield Math.max(.35,1-i*.2);yield* schub(a,o.x+s*(50-i*3),o.y,70+i*16);a.li=s<0;steh(a);
  if(i<n-1){o.li=a.x<o.x;zeichen(o.x,o.y-MASS-8,'frage');yield sag(z,o,'beutel.fehlt',null,i?1.3:1.9)*.8}}
 // beide ziehen daran
 p.li=q.x<p.x;q.li=p.x<q.x;s=p.x<q.x?1:-1;yield* schub(p,q.x-s*26,q.y,60);p.li=s<0;b.aus=0;b.trag=null;b.vor=1;b.setz((p.x+q.x)/2,p.y,24);var u=puppe(z,p),v=puppe(z,q);sag(z,p,'beutel.meins',null,1.6);for(i=0;i<9;i++){u.a=-s*(i&1?.16:.04);v.a=s*(i&1?.04:.16);b.setz((p.x+q.x)/2+(i&1?-3:3),p.y,24);yield .17}
 u.a=v.a=0;yield* wurf(b,b.x,p.y+4,0,.5,16);puff(b.x,b.y);yield .5;yield* rede(z,p,q,'beutel.leer');yield* rueck(p,-s,16);q.fest=0});

// Der Dieb beklaut die Vogelscheuche und wird erwischt: Der andere steckt darin
szene('scheuche','versteck',2,function(p,q){var m=root.L4FUND.mantel.ueben;return root.L4FUND.frei('vogelscheuche')&&Math.hypot(q.x-m.x,q.y-m.y)<700&&Math.hypot(p.x-m.x,p.y-m.y)<700?{x:m.x,y:m.y}:null},function*(z,p,q){var v=vst('vogelscheuche'),m=z.o,u;if(!(yield* beide(q,v.vor.x,v.vor.y,p,v.x+88,v.y+30)))return;p.li=true;if(!(yield* rein(q,'vogelscheuche')))return;yield 1;yield* laden(p,['greifen','schleichen']);sag(z,p,'scheuche.plan');yield 1.8;yield* schub(p,v.x+nah(p)+3,v.y+7,28,'schleichen');p.li=true;p.fest=1;
 yield* greif(p,'leer');for(var i=0;i<3;i++){zeichen(v.x,v.y-34,'klang');yield .22}zeichen(p.x,p.y-MASS-8,'ruf');sag(z,kopf(v),'scheuche.ruf',null,2);yield* plumps(z,p);yield 1.1;sag(z,p,'scheuche.redet');yield 2.4;u=puppe(z,p);u.a=0;steh(p);yield* huepf(u,5,.2);
 yield sag(z,kopf(v),'scheuche.antwort')+.1;yield* laden(p,['rennen'],4);u.weg();p.fest=0;R.geh(p,m.x+170,m.y+52,{soll:104,gang:'rennen',nahe:16});sag(z,p,'scheuche.flucht',null,1.7);yield 1.8;p.W=null;p.v=0;p.gang='gehen';raus(q);yield .6;q.li=p.x<q.x;yield sag(z,q,'scheuche.ende')});

// Einer sinkt in Ohnmacht, der andere ruft um Hilfe. Mit Publikum oder ohne
szene('ohnmacht','ablenkung',2,platz(88),function*(z,p,q){var c=z.o,s=c.x>p.x?1:-1,u,n;if(!(yield* beide(p,c.x-s*20,c.y,q,c.x+s*52,c.y+3)))return;p.li=s<0;q.li=s>0;yield sag(z,p,'ohnmacht.vor');p.fest=1;u=puppe(z,p);yield* wackel(u,8,.05);u.still=1;yield* dreh(u,'a',-s*1.57,.55);puff(p.x-s*34,p.y);yield .4;
 zeichen(q.x,q.y-MASS-8,'ruf');n=gaffer(p.x,p.y,3,11);yield sag(z,q,'ohnmacht.hilfe')+.3;q.li=!q.li;if(n[0])yield sag(z,n[0],'ohnmacht.leute')+.1;yield sag(z,q,n[0]?'ohnmacht.publikum':'ohnmacht.niemand')+.2;q.li=p.x<q.x;yield sag(z,{x:p.x-s*42,y:p.y,hoch:26},'ohnmacht.leise')+.1;yield sag(z,q,'ohnmacht.schluss')+.1;yield* dreh(u,'a',0,.4);yield* huepf(u,4,.2);u.weg();p.fest=0;p.li=q.x<p.x;yield 1});

// Gestellter Streit, zu gut gespielt
szene('streit','ablenkung',2,platz(54),function*(z,p,q){var c=z.o,u,v,i;if(!(yield* beide(p,c.x-20,c.y,q,c.x+20,c.y)))return;p.li=false;q.li=true;yield* laden(p,['ueben']);yield* laden(q,['geschlagen']);yield* rede(z,p,q,'streit.wort');u=puppe(z,p);v=puppe(z,q);var n=gaffer(c.x,c.y,2,9);
 p.fest=q.fest=1;yield* schub(p,q.x-24,p.y,70);p.li=false;for(i=0;i<3;i++){u.a=.24;v.a=.2;tat(q,'geschlagen');zeichen(q.x,q.y-MASS-4,'stern');yield .16;u.a=0;yield .2;v.a=0;yield .16}yield sag(z,q,'streit.echt')+.1;if(n[0])yield sag(z,n[0],'streit.leute')+.1;tat(q,'stehen');q.li=true;yield* schub(q,p.x+22,q.y,80);q.li=true;v.a=-.22;yield .15;v.a=0;u.a=-.2;yield* huepf(u,6,.25);u.a=0;puff(p.x,p.y);yield* rede(z,p,q,'streit.ende');yield* rueck(p,-1,14);q.fest=0});

// “Is this your ox?”
szene('ochsefrage','ablenkung',2,function(p,q){var o=ochsen().filter(function(o){return o.clip==='ruhe'})[0];if(!o)return platz(50)(p,q);var a=naheBei(o.x,o.y,[[64,18],[-64,18],[60,30],[-60,30],[76,10],[-76,10]],p);if(!a||!R.frei(a.x+44,a.y)&&!R.frei(a.x-44,a.y)||Math.hypot(p.x-a.x,p.y-a.y)>760||Math.hypot(q.x-a.x,q.y-a.y)>760)return null;a.o=o;return a},function*(z,p,q){var c=z.o,s=R.frei(c.x+46,c.y)&&R.linie(c.x,c.y,c.x+46,c.y)?1:-1,g;if(!(yield* beide(p,c.x,c.y,q,c.x+s*46,c.y)))return;p.li=s<0;q.li=s>0;g=trag(ding(z,{mal:malDing('cowbell')}),p);zeichen(g.x,g.y-30,'klang');yield .7;yield* rede(z,p,q,'ochsefrage.wort');if(c.o){p.li=c.o.x<p.x;ochsTut(c.o,'toss');zeichen(c.o.x,c.o.y-60,'frage');yield 1.3}else{zeichen(q.x,q.y-MASS-8,'frage');yield 1}yield sag(z,q,'ochsefrage.schluss')});

// Die Hand aus dem Fass
szene('fass','versteck',2,function(p,q){var v=vst('fass');if(!v||!v.frei()||Math.hypot(q.x-v.x,q.y-v.y)>800||Math.hypot(p.x-v.x,p.y-v.y)>800)return null;var a=naheBei(v.x,v.y,[[-32,-2],[34,-2],[-34,4],[36,4],[-36,-12],[38,-12]],p);return a},function*(z,p,q){var v=vst('fass'),c=z.o,s=c.x<v.x?-1:1,b,arm,i;if(!(yield* hin(q,v.vor.x,v.vor.y)))return;if(!(yield* rein(q,'fass')))return;if(!(yield* hin(p,c.x,c.y)))return raus(q);p.li=s<0;p.fest=1;yield sag(z,p,'fass.stolz');
 b=beutel(z,{x:p.x-s*8,y:p.y,h:18,vor:1.2});arm={l:0};arm.d=ding(z,{x:v.x,y:v.y,vor:2.4,bw:44,bh:60,mal:function(g){if(arm.l<1)return;var x=v.x+s*4,y=Math.round(v.y-32),n=Math.round(arm.l),i;B(g,s>0?x:x-n,y-1,n,6,O);for(i=0;i<n;i++)B(g,x+s*i-(s<0?1:0),y,1,4,i<n-9?'#7c6a48':'#cf9f78');B(g,x+s*n-(s>0?2:4),y-2,6,7,O);B(g,x+s*n-(s>0?1:3),y-1,4,5,'#cf9f78')}});
 yield* dreh(arm,'l',Math.abs(b.x-v.x)-6,1.5);yield .5;b.vor=2.6;var x0=b.x;arm.zug=1;for(i=0;i<16;i++){arm.l=Math.max(0,arm.l-1.8);b.setz(v.x+s*(arm.l+5),v.y,32);yield .06}b.weg();arm.l=0;p.li=!p.li;zeichen(p.x,p.y-MASS-8,'frage');yield sag(z,p,'fass.weg');p.li=s>0;yield* rede(z,p,kopf(v),'fass.frage');p.fest=0;yield* hin(p,p.x+s*70,p.y,{soll:34},5);raus(q);b=trag(beutel(z,{}),q);yield .4;q.li=p.x<q.x;yield sag(z,q,'fass.ende')});

// Als Statue auf dem leeren Sockel, der andere bewundert sie
szene('statue','versteck',2,function(p,q){var v=vst('statue');return v&&v.frei()&&Math.hypot(p.x-v.x,p.y-v.y)<760&&Math.hypot(q.x-v.x,q.y-v.y)<760?naheBei(v.vor.x,v.vor.y,[[46,2],[-50,2],[48,10],[-52,10],[40,14]],p):null},function*(z,p,q){var v=vst('statue'),c=z.o,u;if(!(yield* hin(q,v.vor.x,v.vor.y)))return;if(!(yield* rein(q,'statue')))return;if(!(yield* hin(p,c.x,c.y)))return raus(q);p.li=v.x<p.x;yield* laden(p,['ueben']);yield* rede(z,p,{x:v.x,y:v.y-20,hoch:62},'statue.lob');p.fest=1;tat(p,'ueben');yield 2.4;zeichen(v.x+4,v.y-66,'niesen');sag(z,{x:v.x,y:v.y-20,hoch:62},'statue.niest',null,1.6);u=puppe(z,p);steh(p);yield* huepf(u,12,.35);zeichen(p.x,p.y-MASS-8,'ruf');yield 1;yield sag(z,p,'statue.schreck')+.1;u.weg();p.fest=0;yield* hin(p,p.x+(v.x<p.x?70:-70),p.y+16,{soll:70},4);raus(q);yield .5;yield sag(z,q,'statue.ende')});

// Sie kennen sich nicht. Jedes Mal wieder
szene('gruss','rede',2,platz(70),function*(z,p,q){var c=z.o,s=p.x<q.x?1:-1,u,v;if(!(yield* beide(p,c.x-s*22,c.y,q,c.x+s*22,c.y+1)))return;p.li=s<0;q.li=s>0;u=puppe(z,p);v=puppe(z,q);yield* dreh(u,'a',s*.3,.25);yield* dreh(u,'a',0,.25);yield* dreh(v,'a',-s*.3,.25);yield* dreh(v,'a',0,.25);yield* rede(z,p,q,'gruss.wort');yield* hin(p,c.x-s*62,c.y,{soll:34},5);p.li=s<0;q.li=s>0;yield* wackel(u,4,.05);yield sag(z,p,'gruss.nach')});

// Die Münze an der Schnur
szene('faden','griff',2,platz(92),function*(z,p,q){var c=z.o,s=p.x<q.x?1:-1,m,i,u,v;if(!(yield* beide(q,c.x+s*86,c.y,p,c.x-s*72,c.y)))return;yield* laden(q,['verstecken']);yield* laden(p,['greifen','schleichen']);q.li=s>0;q.fest=1;tat(q,'verstecken');p.li=s<0;
 m=ding(z,{x:c.x-s*26,y:c.y+2,mal:function(g,x,y){malMuenze(g,x,y,{still:1})}});var f=ding(z,{x:c.x+s*30,y:c.y+2,bw:80,bh:40,mal:function(g){var a=m.x,b=q.x-s*8,n=Math.max(1,Math.abs(b-a)|0),i;for(i=0;i<n;i+=2){var t=i/n;B(g,Math.round(a+(b-a)*t),Math.round(c.y+1-t*22+Math.sin(t*3.14)*(m.h?2:7)),1,1,'#efe4c4')}}});
 zeichen(p.x,p.y-MASS-8,'ruf');yield sag(z,p,'faden.sieht');for(i=0;i<3;i++){yield* schub(p,m.x-s*(nah(p)+1),c.y,i?48:30,'schleichen');p.li=s<0;tat(p,'greifen','leer');yield .62;yield* wurf(m,m.x+s*(i<2?30:34),c.y+2,0,.22,7);yield .25;if(i===1)sag(z,p,'faden.schnell',null,1.7);yield .45}
 steh(p);yield* schub(p,q.x-s*24,c.y,50,'schleichen');p.li=s<0;u=puppe(z,p);v=puppe(z,q);u.a=s*.2;yield .25;zeichen((p.x+q.x)/2,p.y-MASS,'stern');u.a=-s*.1;v.a=s*.12;steh(q);yield .5;u.a=v.a=0;yield* rede(z,q,p,'faden.ende');yield* rueck(p,-s,14);q.fest=0});

// ══════ Szenen allein ══════
// Er lehnt sich an einen Ochsen
szene('ochse','tier',1,function(p){var L=ochsen().filter(function(o){return o.clip==='ruhe'||o.clip==='tail'||o.clip==='ears'}),i;for(i=0;i<L.length;i++){var o=L[i],a=amOchsen(o,p);if(a&&Math.hypot(a.x-p.x,a.y-p.y)<800){a.o=o;return a}}return null},function*(z,p){var c=z.o,o=c.o,s=o.x>c.x?1:-1,u,h;yield* hin(p,c.x-s*28,c.y+16);if(Math.hypot(p.x-c.x,p.y-c.y)>62)return;yield* schub(p,c.x,c.y,34);p.li=s>0;p.fest=1;yield .5;u=puppe(z,p);yield* dreh(u,'a',s*.2,.5);yield sag(z,p,'ochse.lehnt')+.6;if(o.st!=='ring'||o.job||o.ru){u.a=0;yield sag(z,p,'ochse.fort');return}ochsTut(o,'toss');yield .5;yield* laden(p,['rutschen'],3);yield* dreh(u,'a',s*1.1,.25);u.a=0;tat(p,'rutschen');puff(p.x+s*10,p.y);zeichen(p.x,p.y-MASS+6,'stern');yield sag(z,p,'ochse.faellt')+.1;
 steh(p);yield* huepf(u,5,.2);h=trag(ding(z,{mal:malDing('sausage')}),p);p.li=s<0;yield .8;yield* wurf(h,o.x-s*20,o.y+3,30,.4,8);h.weg();ochsTut(o,'fressen');zeichen(p.x,p.y-MASS-8,'ruf');yield sag(z,p,'ochse.frisst')});

// Refund bringt die Beute zurück. Und noch etwas
szene('refund','tier',1,function(p){var m=ML(),h=m&&m.hund();if(!h||h.s||p.y<1560)return null;var c=buehne(p,null,60);return c&&c.y>1575&&c.y<1990&&Math.hypot(h.x-c.x,h.y-c.y)<700?c:null},function*(z,p){var c=z.o,m=ML(),s=c.x>800?-1:1,W0={ph:'warte'},b,i,x=0,y=0,t,S,id=['turnip','lucky-foot','boiled-egg','small-hand'][Math.floor(zf()*4)];if(!(yield* hin(p,c.x,c.y)))return;p.li=s<0;b=trag(ding(z,{mal:malDing(id)}),p);yield sag(z,p,'refund.weg');
 S=tier('refund','hund',function*(S,W){var a=W.hund();while(!z.zu){if(W0.ph==='hol'){a.schnell=true;var ok=yield* W.lauf(a,x,y,118);a.schnell=false;if(!ok){W0.ph='nein';return}a.tut='schnuppern';yield* W.warte(.5);a.tut='';W0.hund=a;W0.ph='traegt';ok=yield* W.lauf(a,p.x+s*30,p.y+3,74);a.li=p.x<a.x;a.tut='sitzt';W0.ph=ok?'da':'nein';if(!ok)return}else yield}a.tut='schwanz'});if(!S){b.weg();yield sag(z,p,'refund.allein');return}
 for(i=0;i<2;i++){x=Math.max(70,Math.min(1530,p.x+s*(72+i*26)));y=Math.max(1578,p.y+5);for(t=0;t<8&&!R.frei(x,y);t++)x-=s*8;p.li=s<0;yield* wurf(b,x,y,0,.7,34);puff(x,y);yield .3;W0.ph='hol';p.li=s>0;yield sag(z,p,i?'refund.fort2':'refund.fort',null,2);t=0;while(W0.ph!=='da'&&W0.ph!=='nein'&&t<24){if(W0.ph==='traegt'){b.vor=1;b.setz(W0.hund.x+(W0.hund.li?-17:17),W0.hund.y,9)}t+=yield 0}if(W0.ph!=='da')return;
  p.li=s<0;zeichen(p.x,p.y-MASS-8,i?'ruf':'frage');b.setz(p.x+s*16,p.y+3,0);yield sag(z,p,i?'refund.nochmal':'refund.zurueck')+.1;if(!i){trag(b,p);yield .4}}
 ding(z,{x:p.x+s*24,y:p.y+4,mal:malDing(['spare-nose','thumb','bent-nail'][Math.floor(zf()*3)])});yield .3;yield sag(z,p,'refund.mehr')+.2;W0.ph='aus'});

// Der Steckbrief: abreißen hilft nicht, der nächste hängt schon. Und der ist ähnlicher
szene('steckbrief','fund',1,function(p){return naheBei(576,1704,[[-33,2],[-35,8],[-33,-6],[-37,14],[-31,18],[-40,4]],p)},function*(z,p){var a;if(!(yield* hin(p,z.o.x,z.o.y)))return;p.li=576<p.x;yield* laden(p,['ueben','stehen']);yield sag(z,p,'steckbrief.sieht');p.fest=1;tat(p,'ueben');yield .7;var neu=blattNeu(p);a=ding(z,{x:576,y:1705,h:45,vor:1.6,mal:malPapier});blattHaengt(neu);yield* wurf(a,p.x+(p.li?-10:10),p.y,26,.45,14);trag(a,p);steh(p);p.li=!p.li;yield sag(z,p,'steckbrief.weg')+.2;p.li=!p.li;zeichen(p.x,p.y-MASS-8,'ruf');yield sag(z,p,'steckbrief.neu')+.1;yield sag(z,p,'steckbrief.urteil')});
function blattNeu(p){var c=L4._leinwand(34,41),g=c.getContext('2d'),K=root.L4MARKT,s=p.b&&p.b.halt.stehen,m=p.b&&p.b.mass||1,t=X.blatt[BRIEFNR++%X.blatt.length];g.imageSmoothingEnabled=false;B(g,0,0,34,41,O);B(g,1,1,32,39,'#eadfbd');B(g,1,1,32,1,'#fbf4dc');B(g,29,36,4,4,'#b9a878');K.klein(g,X.gesucht,17,3,'#a3271c');B(g,6,10,22,21,'#cdbd90');if(s&&s.bild){g.save();g.beginPath();g.rect(6,10,22,21);g.clip();g.drawImage(s.bild,Math.max(0,s.ax-11),Math.max(0,Math.round(s.ay-60*m)),22,21,6,10,22,21);g.restore()}K.klein(g,t,17,33,'#33220f');B(g,16,0,2,2,'#8a2a1e');return c}
function blattHaengt(c){if(BRIEF)L4.entferne('td6-tipp-brief');BRIEF=c;L4.figur({id:'td6-tipp-brief',x:576,y:1704,fy:1704.4,bw:19,bh:88,male:function(g){g.drawImage(c,559,1619)}})}

// Er lauscht dem Barden, die Hand wandert zum Topf. Der Barde reißt mitten im Lied ab
szene('barde','barde',1,function(p){var b=root.L4BARDE;if(!b||!b.reisst||!b.mess.bereit||b.lage().nacht)return null;return naheBei(b.topf.x,b.topf.y,[[-29,3],[-31,7],[-28,11],[-33,0],[-37,6],[-35,12]],p)},function*(z,p){var b=root.L4BARDE,t=b.topf,m;if(!(yield* hin(p,z.o.x,z.o.y)))return;p.li=false;yield* laden(p,['greifen']);var u=puppe(z,p);for(var i=0;i<6;i++){u.a=(i&1?-1:1)*.06;yield .35}u.a=0;yield sag(z,p,'barde.lauscht');p.fest=1;tat(p,'greifen','leer');yield .9;if(!b.reisst(6000,zieh('barde.ruf'))){steh(p);yield sag(z,p,'barde.taub');return}REIZ.barde=U();zeichen(p.x,p.y-MASS-8,'ruf');steh(p);yield 3.1;m=trag(ding(z,{mal:malMuenze}),p);yield .5;yield* wurf(m,t.x,t.y,14,.5,18);m.weg();yield sag(z,p,'barde.zahlt')+.1;p.fest=0;yield* hin(p,p.x-34,p.y+20,{soll:36},4);yield sag(z,p,'barde.nach')});

// Die Krähe ist schneller
szene('kraehe','tier',1,function(p){var m=ML();if(!m||p.y<1500||!m.kraehen().some(function(k){return !k.s&&!k.fl}))return null;var c=buehne(p,null,44);return c&&c.y>1560?c:null},function*(z,p){var c=z.o,m=ML(),k=null,W0={ph:0},b;if(!(yield* hin(p,c.x,c.y)))return;yield* laden(p,['zaehlen','rennen']);p.li=false;tat(p,'zaehlen');yield sag(z,p,'kraehe.zaehlt');
 if(!m.bilder.td6m){var cv=L4._leinwand(7,6),g=cv.getContext('2d');malMuenze(g,3,5,{still:1});m.bilder.td6m={c:cv,w:7,h:6,n:1}}
 if(!tier('dieb','kraehe',function*(S,W){k=W.kraehe();if(!k){W0.ph=9;return}var h=hand(p);yield* W.flug(k,p.x+h[0]+4,p.y-h[1]-2,p.y+2,210,30);k.last='td6m';W0.ph=1;var L=W.sitze.filter(function(s){return s.y!==s.fy&&W.sitzFrei(s,k)}).sort(function(a,b){return Math.abs(Math.abs(a.x-p.x)-170)-Math.abs(Math.abs(b.x-p.x)-170)}),s=L[0]||W.sitze[0];W0.s=s;yield* W.flug(k,s.x,s.y,s.fy,150,26);W0.ph=2;var t=0;while(!z.zu&&t<14){k.tut=t%3<.7?'ruft':'';t+=yield}k.last=null})){yield sag(z,p,'kraehe.ohne');return}
 var t=0;while(!W0.ph&&t<8)t+=yield 0;if(W0.ph!==1){yield sag(z,p,'kraehe.ohne');return}steh(p);b=puppe(z,p);zeichen(p.x,p.y-MASS-8,'ruf');sag(z,p,'kraehe.weg',null,1.8);yield* huepf(b,9,.3);yield* huepf(b,13,.35);b.weg();var s=W0.s,x=Math.max(70,Math.min(1530,s.x)),y=Math.max(1594,Math.min(1990,p.y)),i;for(i=0;i<6&&!R.frei(x,y);i++)x+=x<p.x?18:-18;yield* hin(p,x,y,{soll:100,gang:'rennen',nahe:12},6);p.li=s.x<p.x;b=puppe(z,p);yield* huepf(b,12,.35);yield .1;yield* huepf(b,15,.35);yield sag(z,p,'kraehe.unten')+.1;yield sag(z,p,'kraehe.achtung')});

// Schleichen mit einer Kuhglocke in der Tasche
szene('glocke','griff',1,platz(96),function*(z,p){var c=z.o,s=p.x<c.x?1:-1,i,g;if(!(yield* hin(p,c.x-s*84,c.y)))return;p.li=s<0;yield* laden(p,['schleichen','verstecken']);yield sag(z,p,'glocke.plan');for(i=0;i<5;i++){yield* schub(p,p.x+s*(i<4?30:26),c.y,i<4?30:12,'schleichen');p.li=s<0;zeichen(p.x-s*4,p.y-26,'klang');steh(p);if(i===1){var n=gaffer(p.x,p.y,2,6);if(n[0])yield sag(z,n[0],'glocke.leute',null,2.2);ochsen().slice(0,2).forEach(function(o){ochsTut(o,'ears')})}if(i===2){p.li=!p.li;yield .5;p.li=!p.li;sag(z,p,'glocke.leise',null,1.8);yield .9}yield i<4?.35:.8}
 zeichen(p.x-s*4,p.y-26,'klang');yield .6;g=trag(ding(z,{mal:malDing('cowbell')}),p);yield .5;for(i=0;i<2;i++){zeichen(g.x,g.y-g.h,'klang');yield .35}yield sag(z,p,'glocke.fund')+.1;yield sag(z,p,'glocke.ende')});

// Er bestiehlt sich selbst, merkt es und nimmt die Verfolgung auf
szene('selbst','griff',1,platz(60),function*(z,p){var c=z.o,u,i;if(!(yield* hin(p,c.x,c.y)))return;yield* laden(p,['greifen','zaehlen','rennen','rutschen']);p.li=false;yield sag(z,p,'selbst.opfer');p.fest=1;tat(p,'greifen','ok');yield 2;p.fest=0;tat(p,'zaehlen');yield sag(z,p,'selbst.beute')+.2;steh(p);p.li=true;yield .7;zeichen(p.x,p.y-MASS-8,'ruf');yield sag(z,p,'selbst.merkt',null,1.8);var Q=[[38,-14],[0,-24],[-38,-10],[-34,12],[8,18],[36,4],[0,0]];for(i=0;i<Q.length;i++){var x=c.x+Q[i][0],y=c.y+Q[i][1];if(R.frei(x,y))yield* schub(p,x,y,104,'rennen')}p.fest=1;tat(p,'rutschen');yield .5;steh(p);u=puppe(z,p);yield* wackel(u,5,.09);yield sag(z,p,'selbst.gefasst')+.1;u.weg();p.fest=0;yield sag(z,p,'selbst.urteil')});

// Die Händler ziehen die Ware vom Tisch
szene('haendler','markt',1,function(p){var A=[['goods',150],['souvenirs',300],['arms',560],['heads',1200]].filter(function(e){return haendler(e[0])&&gut(e[1],1594,p)&&!ML().zuTun(STAND[e[0]])});if(A.length<2)return null;A.sort(function(a,b){return Math.abs(a[1]-p.x)-Math.abs(b[1]-p.x)});A=A.slice(0,3);if(Math.abs(A[0][1]-p.x)>700)return null;return{x:A[0][1],y:1594,L:A}},function*(z,p){var L=z.o.L,i,n=0,h;for(i=0;i<L.length;i++){if(!(yield* hin(p,L[i][1],1594,{soll:46},i?14:26)))continue;h=haendler(L[i][0]);if(!h)continue;p.li=h.x<p.x;steh(p);if(!i)yield sag(z,p,'haendler.schaut');if(!deckt(L[i][0],6))continue;n++;yield .35;zeichen(p.x,p.y-MASS-8,i?'ruf':'frage');yield sag(z,h,'haendler.wort')+.2}yield sag(z,p,n?'haendler.ende':'haendler.ruhig')});

// Das Loch im Beutel: Er verliert Münzen und freut sich über jede, die er findet
szene('loch','griff',1,platz(90),function*(z,p){var c=z.o,s=p.x<c.x?1:-1,A=[],i;if(!(yield* hin(p,c.x-s*80,c.y)))return;p.li=s<0;yield* laden(p,['schleichen']);yield sag(z,p,'loch.reich');for(i=0;i<6;i++){yield* schub(p,p.x+s*25,c.y,38);var m=ding(z,{x:p.x-s*6,y:c.y+2,h:18,vor:-3,mal:malMuenze});nebenher(wurf(m,m.x-s*4,c.y+2,0,.35,5));A.push(m)}steh(p);yield .6;p.li=s>0;zeichen(p.x,p.y-MASS-8,'ruf');yield sag(z,p,'loch.findet');
 for(i=5;i>=0;i--){yield* schub(p,A[i].x+s*3,c.y,64);p.li=s>0;var u=puppe(z,p);u.a=-s*.35;yield .16;A[i].weg();u.a=0;yield .1;u.weg();if(i===3)sag(z,p,'loch.trottel',null,2)}steh(p);yield .4;yield sag(z,p,'loch.mehr')+.1;for(i=0;i<3;i++){yield* schub(p,p.x-s*20,c.y,38);if(!R.frei(p.x-s*22,c.y))break;m=ding(z,{x:p.x+s*6,y:c.y+2,h:18,vor:-3,mal:malMuenze});yield* wurf(m,m.x,c.y+2,0,.25,4)}p.fest=0;yield .9});

// Humpeln üben, für später
szene('humpeln','rede',1,platz(70),function*(z,p){var c=z.o,s=p.x<c.x?1:-1,f,u;if(!(yield* hin(p,c.x-s*50,c.y)))return;yield* laden(p,['humpeln']);p.li=s<0;yield sag(z,p,'humpeln.plan');yield* schub(p,c.x+s*10,c.y,24,'humpeln');p.li=s<0;steh(p);f=maenner(p.x,p.y,300)[0];if(f){p.li=f.x<p.x;yield sag(z,f,'humpeln.ruf')+.1;yield sag(z,p,'humpeln.antwort')+.1}else{u=puppe(z,p);yield* dreh(u,'a',s*.12,.3);yield sag(z,p,'humpeln.note')+.1;u.a=0;u.weg()}p.li=s>0;yield* schub(p,c.x-s*34,c.y,24,'humpeln');steh(p);p.fest=0;yield sag(z,p,'humpeln.ende')});

// ══════ Aufstieg ══════ Sein echtes Können hat eine Stufe erreicht: hinein als der Alte, heraus als der Neue
var AUFSTIEG={n:'aufstieg',art:'aufstieg',p:1,wenn:function(p){var L=['koepfe','plane','sarg','heu','fass'].map(vst).filter(function(v){return v&&v.frei()}).sort(function(a,b){return Math.hypot(a.vor.x-p.x,a.vor.y-p.y)-Math.hypot(b.vor.x-p.x,b.vor.y-p.y)});return L[0]?{x:L[0].vor.x,y:L[0].vor.y,v:L[0]}:null},f:function*(z,p){var v=z.o.v,A=AUF[p.nr],i,d;if(!A||!(yield* hin(p,z.o.x,z.o.y,null,40)))return;yield sag(z,p,'aufstieg.vor');if(!(yield* rein(p,v.id)))return;
 for(i=0;i<3;i++){d=ding(z,{x:v.x,y:v.y,h:34,vor:2,bw:60,bh:110,mal:i===1?malDing('scarecrow-button'):malLappen});nebenher(wurf(d,v.x+(i-1)*34+8,v.y+12,0,.7,38));puff(v.x,v.y-20);yield .55}
 delete AUF[p.nr];if(p.b)F.frei(p.b);p.b=null;p.holt={};p.gen0++;p.g=A.g||p.g;p.stufe=A.stufe;yield* laden(p,['gehen','stehen'],16);raus(p);yield .7;p.li=false;var u=puppe(z,p);yield* huepf(u,6,.25);zeichen(p.x,p.y-MASS-6,'stern');yield sprich(z,p,X.aufstieg.neu[Math.max(0,Math.min(5,p.stufe))])+.2;u.weg();var q=P[1-p.nr];if(q&&!q.leihe&&q.sicht&&!q.drin&&Math.hypot(q.x-p.x,q.y-p.y)<260)yield sag(z,q,'aufstieg.anderer')+.1;else{var n=gaffer(p.x,p.y,2,6);if(n[0])yield sag(z,n[0],'aufstieg.leute')+.1}yield sag(z,p,'aufstieg.ende')}};
function lernt(){var K=kern(),d=K&&K.zustand&&K.zustand.diebe;if(!d||!Array.isArray(d.G)||!K.glaDaten)return;d.G.forEach(function(g){if(!g.b||GRIFFE[g.nr])return;GRIFFE[g.nr]=1;var p=P[g.platz];if(!p||p.pid!==g.pid||AUF[g.platz])return;var nr=g.platz;K.glaDaten({person:g.pid}).then(function(r){if(!r||!r.g||P[nr]!==p||!p.g)return;var s=T.stufe(T.koennen(r.g));if(s>p.stufe)AUF[nr]={g:r.g,stufe:s}},function(){})})}

// ══════ Regie ══════
function frei(p){return !!p&&!p.weg0&&p.sicht&&!p.leihe&&!p.jagd&&!p.drin&&!p.halte&&!p.neu&&!!p.b&&!!p.b.halt.gehen&&!/^(heim|schlafen|kommen|rennen|verstecken)$/.test(p.tut)&&!R.nacht(p)}
function anstehend(nr){var S5=root.L4DIEBSZENEN,d=kern(),G=d&&d.zustand&&d.zustand.diebe&&d.zustand.diebe.G||[];return !!(S5&&S5._.S.some(function(z){return !z.neben&&z.platz===nr})||G.some(function(g){return !g.b&&g.platz===nr}))}
function nebenher(ab){var z={ab:ab,warte:0,akk:0};NEBEN.push(z);return z}
function moeglich(d,p,q){try{return d.wenn(p,d.p>1?q:null)}catch(e){fehl(e);return null}}
function besetzung(d,nr){var A=[0,1].filter(function(i){return frei(P[i])&&!anstehend(i)&&(nr==null||nr===i||d.p>1)});if(A.length<d.p)return null;if(d.p>1&&Math.hypot(P[0].x-P[1].x,P[0].y-P[1].y)>620)return null;if(d.p>1)return nr===1||nr==null&&zf()<.5?[P[1],P[0]]:[P[0],P[1]];return[P[nr!=null&&A.indexOf(nr)>=0?nr:A[Math.floor(zf()*A.length)]]]}
function los(d,Q,o){for(var i=0;i<Q.length;i++)if(!T.nimm(Q[i].nr,0)){while(i--)T.frei(Q[i].nr);return false}
 var z={d:d,n:d.n,o:o,P:Q,A:[],H:{},warte:0,akk:0,zu:0,t:0,v:{t:U(),n:d.n,s:[],x:Math.round(o.x),y:Math.round(o.y),fertig:''}};Q.forEach(function(p){p.tut='leben'});z.ab=d.f(z,Q[0],Q[1]);Z=z;LETZT[d.n]=U();VORIGE=d.art;VERLAUF.push(z.v);if(VERLAUF.length>300)VERLAUF.shift();M.szenen++;return true}
var PLAN=null,WAHL=[];function plane(dt){PAUSE-=dt;if(PAUSE>0||!AN){PLAN=null;return}if(PLAN)return pruefe();PAUSE=0;for(var i=0;i<2;i++)if(AUF[i]&&frei(P[i])&&!anstehend(i)){var o=moeglich(AUFSTIEG,P[i]);if(o&&los(AUFSTIEG,[P[i]],o))return}
 WAHL=[];PLAN=DEFS.filter(function(d){return(LETZT[d.n]==null||U()-LETZT[d.n]>=RUHE)&&besetzung(d)}).map(function(d){return[zf()+(LETZT[d.n]==null?0:1),d]}).sort(function(a,b){return a[0]-b[0]}).map(function(e){return e[1]});if(!PLAN.length){PLAN=null;PAUSE=1}}
function pruefe(){var d=PLAN.shift(),Q=d&&besetzung(d),o=Q&&moeglich(d,Q[0],Q[1]);if(o)WAHL.push({d:d,o:o,Q:Q,weit:Math.max.apply(null,Q.map(function(p){return Math.hypot(p.x-o.x,p.y-o.y)})),bild:R.imBild(o)});if(PLAN.length&&WAHL.length<6)return;PLAN=null;var k=waehle(WAHL,LETZT,U(),zf,VORIGE);WAHL=[];PAUSE=1;if(k&&k.Q.every(frei))los(k.d,k.Q,k.o)}
// Alles zurückgeben. arbeit = Dieb, den sich ein echter Griff geholt hat: Den rührt hier niemand mehr an
function schluss(z,wie){if(z.zu)return;z.zu=1;z.v.fertig=wie;z.v.d=U()-z.v.t;if(wie==='fertig'&&!z.v.s.length){z.v.fertig='nichts';LETZT[z.n]=U()-RUHE+30}if(Z===z)Z=null;try{z.ab['return']()}catch(e){}if(wie!=='fertig'&&z.bl)L4.zeige(z.bl,null);for(var k in z.H)z.H[k].weg();z.A.slice().forEach(function(o){o.weg()});
 var weg=z.P.filter(function(p){return !meine(z,p)});z.P.forEach(function(p){p.fest=0;p.aus=null;p.breit=0;if(meine(z,p)){R.tat(p,'stehen');T.frei(p.nr);leicht(p);if(weg.length&&wie==='arbeit')nebenher((function*(){yield 1;if(!p.halte)ruf(p,'arbeit')})())}});PAUSE=zw(4,9);if(wie==='arbeit')M.arbeit++;else if(wie!=='fertig')M.ab++}
// Steht er für einen Handgriff fest und kommt jemand genau auf ihn zu, darf er kurz ausweichen (steh in diebe.js)
function luecke(z,p){if(p.fest&&p.platzT>U()){p.fest=0;return}if(!p.fest||p.v>2||p.drin||z.H[p.nr]&&(z.H[p.nr].still||z.H[p.nr].a))return;var K=R.koerper(),i,b,k;for(i=0;i<K.length;i++){b=K[i];if(b.f===p.fig||!b.mensch||z.P.some(function(q){return q.fig===b.f})||b.vx*b.vx+b.vy*b.vy<120)continue;for(k=0;k<5;k++){var a=(p.x-b.x-b.vx*k*.14)/19,c=(p.y-b.y-b.vy*k*.14)/8;if(a*a+c*c<1){p.platzT=U()+.7;p.fest=0;return}}}}
function lauf(z,dt){z.warte-=dt;z.akk+=dt;if(z.warte>0)return false;var a=z.akk,r;z.akk=0;r=z.ab.next(a);z.warte=r.value||0;return r.done}
function takt(dt){if(!M.bereit||!(dt>0))return;var t0=root.performance.now(),i,z;tQ-=dt;if(tQ<=0){tQ=.3;umgebung();lernt()}
 for(i=0;i<NEBEN.length;i++){z=NEBEN[i];var e=false;try{e=lauf(z,dt)}catch(x){fehl(x);e=true}if(e){if(z.ende)z.ende();NEBEN.splice(NEBEN.indexOf(z),1);i--}}
 z=Z;if(z){z.t+=dt;if(z.P.some(function(p){return !meine(z,p)}))schluss(z,'arbeit');else if(z.t>95)schluss(z,'zu lang');else{try{if(lauf(z,dt))schluss(z,'fertig')}catch(x){fehl(x);schluss(z,'fehler')}if(!z.zu){z.P.forEach(function(p){luecke(z,p)});z.A.forEach(function(o){if(o.trag)folg(o)})}}}else plane(dt);
 R.aktiv=R.aktiv||!!Z||NEBEN.length>0;var d=root.performance.now()-t0;M.n++;M.ms+=(d-M.ms)/Math.min(M.n,200);if(d>M.max)M.max=d}
function beende(){if(Z)schluss(Z,'abbruch');NEBEN.splice(0).forEach(function(z){try{z.ab['return']()}catch(e){}if(z.ende)z.ende()});for(var i=0;i<8;i++)L4.entferne('td6-zeichen-'+i)}

if(NODE){module.exports=RE;return}
var taktAlt=R.takt,sprungAlt=R.sprung;
R.takt=function(dt){if(taktAlt)taktAlt(dt);else R.aktiv=false;takt(dt)};R.sprung=function(){beende();if(sprungAlt)sprungAlt()};
root.L4DIEBLEBEN=Object.assign({laeuft:function(){return Z?Z.n:''},starte:function(n,nr){if(Z||!M.bereit)return false;var d=n==='aufstieg'?AUFSTIEG:DEFS.filter(function(d){return d.n===n})[0],Q=d&&besetzung(d,d===AUFSTIEG?(AUF[0]?0:1):nr),o=Q&&moeglich(d,Q[0],Q[1]);return !!o&&los(d,Q,o)},beende:beende,verlauf:function(){return VERLAUF},mess:M,texte:function(){return X},
 // Werkzeuge und Tests
 an:function(a){AN=!!a},steigt:function(nr,stufe,g){AUF[nr]={g:g||null,stufe:stufe}},aufruhr:aufruhr,neu:function(){LETZT={};REIZ={};PAUSE=2},_:{get Z(){return Z},NEBEN:NEBEN,REIZ:REIZ,LETZT:LETZT}},RE);
Promise.all([root.fetch(BASIS+'../sprache/diebe-en.json'+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw Error('diebe-en.json '+r.status);return r.json()}),T.bereit]).then(function(r){X=r[0].td6;R.ruhe={schreck:WIEDER,ueben:WIEDER,folgen:12};M.bereit=!!r[1]&&!!X}).catch(fehl);
})(typeof self!=='undefined'?self:this);
