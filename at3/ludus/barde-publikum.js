// WAS DIE DATEI TUT: Spielfeld 4.0, Phase BD „Last Man Singing“ (BARDE_FAHRPLAN.md, Schritt BD7): Das Publikum des Barden als Bild. self.L4BARDEPUBLIKUM, reine Darstellung.
// · Zeigt genau, was barde.js (BD6) im Weltkern gebucht hat: daten(z).reaktion. Je Buchung kommt genau dieser Besucher einmal, hört zu und tut genau das: Münze (Bogen in den Helm, manchmal daneben, dann angelt
//   Tullius sie mit dem Fuß), Beschimpfung (Sprechblase und Antwort), Spucke (Treffer oder an den Pfahl; danach wischt er die Laute ab), nichts (hört zu und geht). Es wird nichts gewürfelt, was zählt:
//   Ob daneben oder getroffen folgt aus der Kennung des Besuchers, die Zahlen ändert das nicht.
// · Füllstand im Helm = gebuchter Topf ohne die Münzen, die noch in der Hand oder in der Luft sind (AT3LIEDERBUCH.fuellen=false, siehe BD8).
// · Marktbesucher reisen gleich nach der Buchung ab: Wer sie sind, merkt sich KENNE aus marktBesucher(). Steht er noch als Kunde, Kopfkäufer, Modell oder am Zelt im Bild, wartet diese Datei, bis er dort fertig ist
//   (kunden.js gibAb übergibt ihn, wenn er mit leeren Händen heimgeht). Niemand verliert dadurch einen Kauf.
// · Besucher der Halle der Toten (besuch = 't<Grab>.<i>') bleiben auf dem Rückweg stehen: totenhalle-fans.js fragt nimm(id, a) und gibt seine Figur ab.
// · Laden mitten am Tag: Was länger als FRISCH Ticks her ist, ist vorbei und liegt schon im Helm; Frisches steht gleich am Platz. Nichts kommt zweimal. Was keiner sehen konnte (Barde nicht im Bild), verfällt nach ALT Sekunden still.
// · Niemand läuft durch andere: Wege aus L4DIEBE (Wegnetz vor dem Tor), davor wird jeder Körper des Spielfelds umgangen. Platz 6 (vor Gluttonius) wird zuletzt besetzt. Immer nur einer tritt auf, die übrigen hören zu.
// · Haltungen: ludus/platzleben/figur.js (HM3: spucken, knopf, kopf, meckern, lachen) am Verfolgerbild aus TD2, dieselbe Person wie im Porträt. Je Person ein drawImage, nach dem Heimweg freigegeben.
//   Alle Kleinigkeiten (Münze, Spucke, Spritzer) malt eine einzige Figur, die ohne Arbeit weit außerhalb liegt. Ohne Publikum keine Bildschleife.
// · BD14: Beschimpft und bespuckt werden alle drei, Tullius in der Hälfte der Fälle, Gluttonius und Dormius je in einem Viertel (ziel, folgt aus Kennung und Zeit der Buchung). Es antwortet der Getroffene; wer schläft, antwortet im Schlaf. Gebucht wird weiter nur in BD6,
//   Münzen fallen immer in den gemeinsamen Helm. Ohne Trio oder mit ?bd14=0 trifft alles Tullius.
// Nichts im Spielstand. Texte: sprache/barde-publikum-en.json. Notausschalter ?bd7=0, ?bd=0 (der Topf füllt sich dann wie in BD8). Werkzeug tools/bd-publikum.cjs, Test tests/at3-bd7.cjs.
(function(root){
'use strict';
var FRISCH=300,HALLFRISCH=2000,ALT=95,HALLWARTE=135,HALLALT=200,V=47,TPS=20,REIN=[806,2036],RAUS=[738,2036],TOR=[793,1444];
// Reihenfolge der Plätze (Nummern aus L4BARDE.zuhoerer): wer spuckt, steht nah vor ihm; wer danebenwirft, rechts, sonst verdeckt er die Münze am Boden; Platz 6 immer zuletzt
var FOLGE={spucke:[0,1,2,4,3,5],vorbei:[4,3,2,1,0,5],muenze:[1,2,3,4,0,5],schimpf:[2,1,4,3,0,5],nichts:[3,4,2,1,0,5]},HALT={muenze:['knopf'],schimpf:['meckern'],spucke:['spucken','lachen'],nichts:[]};
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);return(h^h>>>13)>>>0}
var OHNE14=false;function trio(){var T=root.L4BARDETRIO;return !OHNE14&&T&&T.G&&T.G.gesicht&&T.mess.bereit?T:null}
function halle(id){return typeof id==='string'}
// Münze daneben: jede vierte; Spucke daneben: jede dritte
function daneben(art,id,t){var h=hash('bd7|'+art+'|'+id+'|'+t);return art==='muenze'?h%4===0:art==='spucke'?h%3===0:false}
// Wen trifft es? Nur Beschimpfung und Spucke haben ein Ziel
function ziel(art,id,t){var h=art==='schimpf'||art==='spucke'?hash('bd14|'+id+'|'+t)%4:0;return h===2?'G':h===3?'D':'T'}
function platzWahl(art,belegt){var F=FOLGE[art]||FOLGE.nichts;for(var i=0;i<F.length;i++)if(!belegt(F[i]))return F[i];return -1}
// Neue Buchungen: da = {Schlüssel: 1} wird ergänzt, erst = erster Blick. → [{r, frisch}] · frisch false = schon vorbei, nur im Topf
function neue(R,da,tick,erst,tempo){var L=[];(R||[]).forEach(function(r){var k=Math.floor(r.t/12000)+':'+r.besuch;if(da[k])return;da[k]=1;L.push({r:r,frisch:!erst||tick-r.t<=(halle(r.besuch)?HALLFRISCH:FRISCH)*Math.max(1,tempo||1)})});return L}
// Was man im Helm sieht: gebuchter Topf ohne die Münzen, die noch unterwegs sind
function imHelm(topf,L){var s=0;L.forEach(function(q){if(!q.gelandet)s+=q.g});return Math.max(0,(topf|0)-s)}
var RE={FRISCH:FRISCH,HALLFRISCH:HALLFRISCH,ALT:ALT,FOLGE:FOLGE,HALT:HALT,hash:hash,daneben:daneben,ziel:ziel,platzWahl:platzWahl,neue:neue,imHelm:imHelm};
if(typeof module!=='undefined'&&module.exports){module.exports=RE;return}

var L4=root.L4,B=root.L4BARDE,D=root.document,LOC=root.location&&root.location.search||'';if(!L4||!B||!root.L4MARKT||!root.L4MARKT.werk||/[?&]bd7?=0(?![0-9])/.test(LOC))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',Q=VS?'?v='+VS:'',MASS=L4.MASS,O='#22150c';
OHNE14=/[?&]bd14=0(?![0-9])/.test(LOC);
var F=null,PF=null,TX=null,PROBE=null,HAND=false,UHR=0,NR=0,ERST=true,FRAGT=false,HOLT=-9,DAT=null,DA={},KENNE={},KN=0,L=[],BUEHNE=null,FL=[],TEILE=null,STAPEL={},WISCH=null,LEIB=[],tLeib=0;
var M={bereit:false,fehler:'',n:0,ms:0,max:0,malen:0,gezeigt:{muenze:0,schimpf:0,spucke:0,nichts:0},still:0,bytes:0,log:[],ziel:{T:0,G:0,D:0}};
function jetzt(){return root.performance.now()}
var zn=(Math.random()*1e6)|1;function zf(){zn=(zn*16807)%2147483647;return zn/2147483647}      // nur Darstellung
function zw(a,b){return a+zf()*(b-a)}
function fehl(e){M.fehler=String(e&&e.stack||e).slice(0,300);if(root.console)console.warn('BD7 Publikum:',e)}
function kern(){if(PROBE)return PROBE;var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.leute?k:null}
function tempo(){var k=kern(),z=k&&k.zustand;return z&&z.tempo!=null?z.tempo:1}
function kam(){var c=L4.kamera(),w=c.cw/2/c.z,h=c.ch/2/c.z;return{x0:c.x-w,x1:c.x+w,y0:c.y-h,y1:c.y+h,z:c.z}}
function sicht(r){var k=kam();return k.x1>B.ort.x-60-r&&k.x0<B.ort.x+60+r&&k.y1>B.ort.y-60-r&&k.y0<B.ort.y+75+r}

// ══════ Buchungen ══════
function holen(){var k=kern();if(!k||FRAGT)return;FRAGT=true;Promise.all([k.leute({frage:'barde'}),k.marktBesucher?k.marktBesucher():[]]).then(function(a){FRAGT=false;(a[1]||[]).forEach(function(e){if(!KENNE[e.nr])KN++;KENNE[e.nr]=e});if(a[0]&&a[0].barde)melden(a[0].barde,k)},function(){FRAGT=false})}
function melden(d,k){DAT=d;var tick=k.zustand&&k.zustand.tick|0,te=tempo();neue(d.reaktion,DA,tick,ERST,te).forEach(function(n){var r=n.r,e=halle(r.besuch)?null:KENNE[r.besuch];if(!n.frisch||!halle(r.besuch)&&!e){M.still++;return}
  L.push({id:r.besuch,hall:halle(r.besuch),art:r.art,g:r.g|0,t:r.t,e:e,st:'wartet',seit:UHR-(ERST?Math.max(0,tick-r.t)/TPS/Math.max(1,te):0),mitten:ERST,gelandet:r.art!=='muenze',ziel:trio()?ziel(r.art,r.besuch,r.t):'T',x:0,y:0,li:false,h:'stehen',t0:0,weg:0,W:null,b:null,platz:-1})});ERST=false;
 if(KN>300){var da={};L.forEach(function(q){da[q.id]=1});var K=Object.keys(KENNE);K.slice(0,K.length-150).forEach(function(n){if(!da[n]){delete KENNE[n];KN--}})}var DK=Object.keys(DA);if(DK.length>400)DK.slice(0,200).forEach(function(n){delete DA[n]});helm()}
function helm(){if(DAT)B.fuellung(imHelm(DAT.topf,L))}

// ══════ Wer ist es? ══════
function kunde(e){return{nr:e.nr,mr:e.nr,heim:e.ort,pid:e.pid,name:e.name,art:e.art||'bauer',ort:e.ortName||'',kauft:[],um:0}}
function person(q){if(!q.hall){if(!root.AT3KUNDEN)return Promise.reject(new Error('kunden.js'));q.k=kunde(q.e);return root.AT3KUNDEN.personVon(q.k)}var T=root.L4TOTFANS,p=T&&T.gast&&T.gast(q.id);if(!p)return Promise.reject(new Error('hall visitor'));q.fan=p;return Promise.resolve({g:p.g,kleid:p.kleid})}
function laden(q){if(q.laedt)return;q.laedt=1;person(q).then(function(p){return root.L4MARKT.werk.frage('verfolgerbild',{platz:'gast',id:'bd7'+q.id,g:p.g,leute:p.leute,kleid:p.kleid,nur:['gehen','stehen','kopf'].concat(HALT[q.art])})}).then(function(r){var b=r&&r.bilder&&r.bilder[0];if(!b||!b.halt.kopf)throw new Error('figure');if(q.fort){F.frei(b);return}q.b=b;M.bytes+=b.bytes},function(e){throw e}).catch(function(e){q.ohne=true;if(!q.hall)fehl(e)})}
// Steht er gerade anderswo im Bild? Dann erst dort fertig werden lassen
function woanders(n){return ['L4MALERKUNDEN','L4KOEPFE','L4STAENDE'].some(function(k){var A=root[k];return !!(A&&A.istDa&&A.istDa(n))})||!!root.AT3KUNDEN&&root.AT3KUNDEN.leute().some(function(q){return q.k.mr===n&&q.fig})}
function belegt(i){return L.some(function(q){return q.platz===i})}
// Beim „Empty Bowl Blues“ liegt ein Mastino auf den Plätzen, bei „Hail the Hound“ eine dicke Bulldogge, beim „Tango for One Sausage“ wird dort getanzt, beim Rap-Battle (BD26) steht dort der Gegner: Neue warten, bis er weg ist (gut eine Minute, unter ALT)
function imWeg(i){var z=B.zuhoerer[i],BB=root.L4BARDEBLUES,BH=root.L4BARDEHOUND,BT=root.L4BARDETANGO,BR=root.L4BARDEBATTLE;if(BR&&BR.lage().da||root.L4BARDEPROPHET&&root.L4BARDEPROPHET.lage().da)return true;if(BH&&BH.lage().da||BB&&BB.lage().da||BT&&BT.lage().da)return true;return L4.figuren().some(function(f){return f.fy>1400&&/^wk5-|^th9-oben|^td4-/.test(f.id)&&Math.abs(f.x-z.x)<18&&Math.abs(f.fy-z.y)<9||/^(cb-hund|bw-wolf)$/.test(f.id)&&Math.abs(f.x-z.x)<34&&Math.abs(f.fy-z.y)<26})}      // cb-hund: niemand stellt sich vor das kleine Windspiel (barde-coldballad.js)
function verfallen(q){q.fort=true;q.gelandet=true;M.still++;L.splice(L.indexOf(q),1);if(q.b){M.bytes-=q.b.bytes;F.frei(q.b)}helm()}
function wartend(q){var a=UHR-q.seit;if(q.ohne||a>(q.hall?HALLALT:ALT)||B.lage().nacht)return verfallen(q);var da=L.filter(function(p){return p.st!=='wartet'}).length;
 if(q.art==='nichts'&&!q.hall&&(da>3||a>45))return a>45?verfallen(q):0;if(!sicht(q.hall?500:140))return;if(q.hall&&!q.laedt&&!(root.L4TOTFANS&&root.L4TOTFANS.gast&&root.L4TOTFANS.gast(q.id)))return;laden(q);if(!q.b)return;
 if(q.hall){if(a>HALLWARTE)losGehen(q,TOR[0],TOR[1]);return}      // sonst kommt er mit seiner Gruppe aus dem Tor (nimm)
 if(woanders(q.id)){var K=root.AT3KUNDEN,p=K&&K.gibAb&&K.gibAb(q.id);if(p)losGehen(q,p.x,p.y);return}
 losGehen(q,REIN[0]+zw(-6,6),REIN[1])}
function losGehen(q,x,y){var i=platzWahl(q.art==='muenze'&&daneben('muenze',q.id,q.t)?'vorbei':q.art,function(i){return belegt(i)||imWeg(i)});if(i<0)return false;var z=B.zuhoerer[i];q.platz=i;q.x=x;q.y=y;if(q.mitten&&!q.hall){q.x=z.x;q.y=z.y}q.li=q.x>B.ort.x;q.st='kommt';
 q.fig=L4.figur({id:'bd7-gast-'+(++NR),art:'kunde',x:Math.round(q.x),y:Math.round(q.y),fy:Math.round(q.y),bw:42,bh:96,unten:8,tw:13,th:60,male:function(g){malen(q,g)},tippen:function(){return karte(q)}});q.lauf=ablauf(q);return true}
function karte(q){var G=root.AT3MARKTGAST;if(q.hall)return !!(q.fan&&q.fan.karte&&q.fan.karte());if(G&&G.an&&G.an())return G.karte({nr:q.e.nr,k:q.e.ort,pid:q.e.pid,name:q.e.name,kunde:q.k});return false}
function malen(q,g){var t0=jetzt(),h=q.W?'gehen':q.h,s=q.b&&q.b.halt[h],x=q.fig.x,y=q.fig.fy;if(!s){h='stehen';s=q.b&&q.b.halt[h];if(!s)return}var i=q.W?Math.floor(q.weg/s.weg*s.n)%s.n:PF.bildVon(F.VERF,h,(UHR-q.t0)*1000);
 F.male(g,q.b,h,i,x,y,q.li);if(q.fan&&q.fan.zutat&&(q.W||h==='stehen'||h==='kopf'))q.fan.zutat(g,x,y,q.li?-1:1,!q.W);if(q.haelt&&s.hand&&s.hand[i]){var a=s.hand[i];muenze(g,x+(q.li?-a[0]:a[0])+(q.li?-1:1),y+a[1]-2,0)}M.malen+=jetzt()-t0}

// ══════ Gehen ══════ Steuern wie in platzleben/leben.js (HM3): Wegnetz der Diebe, jeder Körper wird umgangen
var OFF=[0,.4,-.4,.8,-.8,1.25,-1.25,1.8,-1.8],GLEIT=[.6,-.6,1.2,-1.2,1.8,-1.8,2.5,-2.5];
function netz(){return root.L4DIEBE&&root.L4DIEBE._}
function frei(x,y){var N=netz();return N?N.frei(x,y):L4.gehkarte.wert(x,y)!==2}
function route(ax,ay,bx,by){var N=netz();if(N)return N.route(ax,ay,bx,by);var W=[];if(Math.abs(ay-by)>60)W.push([ay>by?806:792,ay],[ay>by?806:792,by]);W.push([bx,by]);return W}
function leiber(){var A=L4.figuren();LEIB.length=0;for(var i=0;i<A.length;i++){var f=A[i],y=f.y==null?f.fy:f.y;if(f.x<-500||f.fy<1200||(f._b7===undefined?f._b7=/buehne|teile|flug|licht|schein|tuch|^sf8-|^mv11-/.test(f.id):f._b7))continue;
  var k=/karren/.test(f.id)?[70,9]:/ochse/.test(f.id)?[40,9]:/^ml3-maler/.test(f.id)?[24,7]:/^bd(3|11)/.test(f.id)?[15,5]:/hund/.test(f.id)?[17,5]:[11,5],vx=0,vy=0;if(f._bx!=null&&UHR-f._bt<.4){vx=(f.x-f._bx)/(UHR-f._bt||.1);vy=(y-f._by)/(UHR-f._bt||.1);if(Math.abs(vx)+Math.abs(vy)>260)vx=vy=0}f._bx=f.x;f._by=y;f._bt=UHR;LEIB.push({f:f,rx:k[0],ry:k[1],vx:vx,vy:vy})}}
function stoss(q,x,y,t){for(var i=0;i<LEIB.length;i++){var b=LEIB[i],f=b.f;if(f===q.fig)continue;var fy=f.y==null?f.fy:f.y,u=(x-f.x-b.vx*t)/(b.rx+11),v=(y-fy-b.vy*t)/(b.ry+5),m=u*u+v*v;if(m<1){var u0=(q.x-f.x)/(b.rx+11),v0=(q.y-fy)/(b.ry+5);if(m<u0*u0+v0*v0-1e-6)return f}}return null}
function geh(q,x,y){q.W=route(q.x,q.y,x,y);q.wi=0;q.tL=0;q.w=null;q.zeit=0;q.klemmt=0;q.v=V*(.97+(hash(q.id)%9)/100);return function(){return !q.W}}
function laufe(q,dt){var z=q.W[q.wi],ende=q.wi===q.W.length-1,d=Math.hypot(z[0]-q.x,z[1]-q.y);q.zeit+=dt;if(d<(ende?1.5:12)||ende&&d<16&&q.zeit>25){if(ende){q.W=null;q.t0=UHR}else q.wi++;return}
 var w0=Math.atan2(z[1]-q.y,z[0]-q.x),st=Math.min(d,q.v*dt),i;q.tL-=dt;if(q.tL<=0||q.w==null){q.tL=.12;q.w=null;for(i=0;i<OFF.length;i++){var o=OFF[i]*(q.seit2||1),c=Math.cos(w0+o),s=Math.sin(w0+o);if(stoss(q,q.x+c*10,q.y+s*10,.2)||d>30&&stoss(q,q.x+c*24,q.y+s*24,.5))continue;if(o&&!frei(q.x+c*12,q.y+s*12))continue;q.w=o;break}
  if(q.w==null){if(++q.klemmt>12){q.seit2=-(q.seit2||1);q.klemmt=0}return}}
 var nx=q.x+Math.cos(w0+q.w)*st,ny=q.y+Math.sin(w0+q.w)*st;if(stoss(q,nx,ny,0)){q.tL=0;for(i=0;i<GLEIT.length;i++){var g=w0+q.w+GLEIT[i]*(q.seit2||1);nx=q.x+Math.cos(g)*st;ny=q.y+Math.sin(g)*st;if(!stoss(q,nx,ny,0)&&frei(nx,ny))break}if(i===GLEIT.length){if(++q.klemmt>20){q.klemmt=0;q.seit2=-(q.seit2||1)}return}}
 q.weg+=st;var a=nx-q.x;q.x=nx;q.y=ny;if(Math.abs(a)>st*.25)q.li=a<0}

// ══════ Kleinigkeiten ══════ alles in einer Figur, hinter dem Topf (fy 1511) und vor Tullius
function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)}
function muenze(g,x,y,t){var b=[4,3,1,3][Math.floor(t*16)&3];px(g,x-b/2-.5,y-2.5,b+1,5,'#5a3a10');px(g,x-b/2,y-2,b,4,'#e0ae3c');px(g,x-b/2,y-2,Math.min(b,1.5),2,'#ffe9a0')}
function teile(){if(TEILE)return;TEILE=L4.figur({id:'bd7-teile',x:-900,y:-900,fy:-900,bw:.01,bh:-1e6,unten:70,male:function(g){for(var i=0;i<FL.length;i++)FL[i].male(g)}})}
function teileLage(){var an=FL.length>0;if(an===(TEILE.x>0))return;if(an){TEILE.x=trio()?884:872;TEILE.y=TEILE.fy=B.topf.y-.5;TEILE.bw=trio()?78:64;TEILE.bh=135}else{TEILE.x=TEILE.y=TEILE.fy=-900;TEILE.bw=.01;TEILE.bh=-1e6}}
function dazu(o){o.t=0;FL.push(o);return o}
// Etwas fliegt von (x0, y0) nach (x1, y1) in s Sekunden, Bogen b
function wirf(x0,y0,x1,y1,s,b,mal){var o=dazu({fertig:false,male:function(g){var u=Math.min(1,o.t/s);mal(g,x0+(x1-x0)*u,y0+(y1-y0)*u-Math.sin(u*Math.PI)*b,o.t,x1<x0)},schritt:function(){if(o.t>=s){o.fertig=true;return true}}});return function(){return o.fertig}}
function spucke(g,x,y,t,li){var r=li?1:-1;px(g,x-2,y-1.5,4,3,'#dfeee0');px(g,x-1,y-1.5,2,1,'#ffffff');px(g,x+r*4-1,y-.5,2,1.5,'#cfe2d4');px(g,x+r*7-.5,y+.5,1.5,1,'#cfe2d4')}
function spritz(x,y,n,C,v,boden){var T=[];for(var i=0;i<n;i++){var w=-Math.PI/2+(zf()-.5)*2.6,k=v*(.4+zf()*.8);T.push([x,y,Math.cos(w)*k,Math.sin(w)*k,C[i%C.length],1+(i&1)*.5])}
 dazu({male:function(g){T.forEach(function(p){px(g,p[0],p[1],p[5],p[5],p[4])})},schritt:function(dt){T.forEach(function(p){p[3]+=240*dt;p[0]+=p[2]*dt;p[1]+=p[3]*dt;if(p[1]>boden){p[1]=boden;p[2]*=.4;p[3]=0}});return this.t>.55}})}
function gesicht(){var l=B.lage(),h=l.haltung;return{x:B.ort.x+(h==='wischen'?-7:h==='verbeugen'?-9:-1)+(l.vor||0),y:B.ort.y-(h==='verbeugen'?40:49)}}
// Klebt und rutscht herunter; ort() = wo es gerade hängt
function klecks(ort,sek){var o=dazu({ab:false,male:function(g){var e=ort(),r=Math.min(8,o.t*2);px(g,e.x-3,e.y-2+r,6,4,'#d5e6cf');px(g,e.x-4,e.y-1+r,8,2,'#d5e6cf');px(g,e.x-2,e.y-1.5+r,2,1.5,'#ffffff');px(g,e.x-2,e.y+2+r,1.5,1+Math.min(6,o.t*4),'#d5e6cf');px(g,e.x+1.5,e.y+2+r,1,1+Math.min(4,o.t*2.5),'#bfd6bd')},schritt:function(){return o.ab||o.t>sek}});return o}

// ══════ Klang ══════ nur mit eingeschalteter Stimme (Knopf „Voice“), leiser mit der Entfernung wie der Gesang (BD5)
function klang(art){try{var S=root.AT3SPIEL,x=S&&S.stimme&&S.stimme(),c=x&&x.istAn()&&S.ton&&S.ton();if(!c||c.state!=='running'||!c.createOscillator)return;var R=root.AT3AUFTRITT&&root.AT3AUFTRITT._rein,k=L4.kamera(),l=R&&R.laut?R.laut(k.x-B.ort.x,k.y-(B.ort.y-26),k.z):.5;if(l<.03)return;
 var t=c.currentTime,aus=c.createGain();aus.gain.value=.16*l;aus.connect(c.destination);function ton(f,v,d,ab,typ){var o=c.createOscillator(),g=c.createGain();o.type=typ||'sine';o.frequency.setValueAtTime(f,t+ab);g.gain.setValueAtTime(.0001,t+ab);g.gain.exponentialRampToValueAtTime(v,t+ab+.003);g.gain.exponentialRampToValueAtTime(.0001,t+ab+d);o.connect(g);g.connect(aus);o.start(t+ab);o.stop(t+ab+d+.02);return o}
 if(art==='helm'){ton(1180,.7,.5,0);ton(2930,.5,.35,0);ton(4720,.3,.2,0);ton(1240,.3,.3,.11);ton(3050,.25,.2,.11)}else if(art==='boden'){ton(2100,.25,.07,0);ton(1700,.15,.05,.09)}else{var o=ton(420,.6,.09,0,'triangle');o.frequency.exponentialRampToValueAtTime(120,t+.08)}}catch(e){}}

// ══════ Worte ══════
function ziehe(k){var i2=k.indexOf('.'),A=TX&&(i2<0?TX[k]:TX[k.slice(0,i2)]&&TX[k.slice(0,i2)][k.slice(i2+1)]),S=STAPEL[k];if(!A||!A.length)return null;if(!S||!S.length){S=STAPEL[k]=A.map(function(_,i){return i});for(var i=S.length-1;i>0;i--){var j=Math.floor(zf()*(i+1)),x=S[i];S[i]=S[j];S[j]=x}if(S.length>1&&S[S.length-1]===STAPEL['_'+k])S.unshift(S.pop())}return A[STAPEL['_'+k]=S.pop()]}
function karteOffen(){return !!(root.AT3LIEDERBUCH&&root.AT3LIEDERBUCH.offen())}
// Blase im Ausschnitt halten (wie platz() in auftritt.js): x = Spitze, breit und bei = am liebsten so
function passend(x,breit,bei){var k=kam(),b=Math.max(70,Math.min(breit,k.x1-k.x0-24)),g=b+14;return{breit:b,bei:Math.max(.08,Math.min(.92,Math.max(1-(k.x1-3-x)/g,Math.min(bei,(x-k.x0-3)/g))))}}
// Blase des Besuchers, von Tullius weg
var SPRICHT=-9;
function sag(q,s,ms){still(q);var k=kam();if(!s||!L4.zeige||k.z<.5||q.x<k.x0+6||q.x>k.x1-6)return;var o=passend(q.x,118,q.li?.08:.92);o.ms=ms;o.wer=L4.sprecher&&L4.sprecher(q,function(){return{x:q.x,y:q.y-MASS*(q.b&&q.b.mass||1)-10}});      /* SPR3c */SPRICHT=UHR+ms/1000;q.bl={x:Math.round(q.x),y:Math.round(q.y-MASS*(q.b&&q.b.mass||1)-10)};L4.zeige(q.bl,s,o);M.log.push([q.id,q.art,s]);if(M.log.length>60)M.log.shift()}
function still(q){if(q.bl){L4.zeige(q.bl,null);q.bl=null}}
function lied(){var A=root.AT3AUFTRITT;return A&&A.lage?A.lage():null}
// Tullius unterbricht sein Lied, sagt etwas und singt weiter (reisst aus TD6). Mit Ton lässt er sich nicht stören: dann nur die Blase, während er weitersingt
function tullius(s,ms,h){if(B.lage().nacht)return;if(karteOffen())s='';var o=passend(B.ort.x-6,124,.7),T=root.L4BARDETRIO;if(s&&T&&!lied())[T.G,T.D].forEach(function(F){F.blase('')});if(!B.reisst(ms,s,h,o)&&s)B.blase(s,ms-300,o)}
// Dasselbe für die beiden anderen (BD14). Wer schläft, schläft weiter
function schlaeft(k){return k!=='T'&&trio()[k].lage().haltung==='schlafen'}
function antwort(q,s,ms){var k=q.ziel,T=trio(),f,o;if(B.lage().nacht||!s)return;if(k==='T'||!T)return tullius(s,ms,'meckern');if(karteOffen())return;f=T[k];if(!lied()){B.blase('');T[k==='G'?'D':'G'].blase('')}o=k==='G'?passend(f.ort.x+5,100,.1):passend(f.ort.x,124,.5);if(schlaeft(k)||!f.reisst(ms,s,'meckern',o))f.blase(s,ms-300,o)}
function kopfVon(q){return q.ziel==='T'||!trio()?gesicht():trio()[q.ziel].gesicht()}
function mitTon(){var l=lied();return !!(l&&l.ton)}

// ══════ Ablauf ══════ yield Zahl = Sekunden, yield Funktion = bis sie wahr ist
function tut(q,h){q.h=h;q.t0=UHR}
function* ablauf(q){var mitten=q.mitten&&!q.hall,z=B.zuhoerer[q.platz];if(!mitten)yield geh(q,z.x,z.y);q.st='da';q.li=q.x>B.ort.x;tut(q,'stehen');if(q.ziel!=='T')q.li=q.x>trio()[q.ziel].ort.x;yield mitten?zw(1,2):zw(2.5,5);
 if(q.art==='nichts'){tut(q,'kopf');yield zw(1.5,3);tut(q,'stehen');yield zw(2,5);if(!BUEHNE&&UHR>SPRICHT&&zf()<.45){sag(q,ziehe('nichts'),2800);yield 2.2}yield* heim(q);return}
 yield function(){return !BUEHNE&&UHR>SPRICHT-.4&&!(root.AT3GEZAENK&&root.AT3GEZAENK.laeuft())};BUEHNE=q;
 if(q.art==='muenze')yield* wirftMuenze(q);else if(q.art==='schimpf')yield* schimpft(q);else yield* spuckt(q);
 M.gezeigt[q.art]++;if(q.art!=='muenze')M.ziel[q.ziel]++;BUEHNE=null;yield* heim(q)}
function* heim(q){if(q.art==='nichts')M.gezeigt.nichts++;q.st='geht';q.platz=-1;
 // Er verbeugt sich vor Leuten, die weggehen, wenn er gerade nichts zu tun hat
 if(!BUEHNE&&!WISCH&&q.art!=='spucke'&&zf()<.35&&!lied()&&B.lage().haltung==='stehen')B.haltung('verbeugen');yield geh(q,RAUS[0]+hash(q.id)%14-7,RAUS[1]);q.aus=true}
function* wirftMuenze(q){var T=B.topf,vorbei=daneben('muenze',q.id,q.t)&&!mitTon(),r=q.li?-1:1;if(zf()<.6){sag(q,ziehe('muenze'),2400);yield 1.3}q.haelt=true;tut(q,'knopf');yield PF.bis(F.VERF,'knopf')/1000;q.haelt=false;
 var s=q.b.halt.knopf,a=s.hand&&s.hand[2]||[24,-26],x=q.x+r*a[0],y=q.y+a[1];
 if(!vorbei){yield wirf(x,y,T.x,T.y-7,.45,20,muenze);landet(q,T)}
 else{var lx=T.x-20,ly=T.y-8;yield wirf(x,y,lx,ly,.42,16,muenze);klang('boden');yield wirf(lx,ly,lx-2,ly+1,.2,5,muenze);var ruht=dazu({male:function(g){px(g,ruht.x-2.5,ly-.5,5,3,'#5a3a10');px(g,ruht.x-2,ly,4,2,'#e0ae3c');px(g,ruht.x-1.5,ly,1.5,1,'#ffe9a0')},x:lx-2,schritt:function(){return ruht.ab}});yield .7;
  tullius(ziehe('angelt'),3000,'angeln');yield .55;for(var i=0;i<3;i++){for(var u=0;u<1;u+=.25){ruht.x+=.9;yield .04}yield .22}ruht.ab=true;yield wirf(ruht.x,ly,T.x,T.y-7,.34,15,muenze);landet(q,T);yield 1.2;return}
 yield .5;tut(q,'stehen');if(!mitTon()||zf()<.5){tullius(ziehe('danke'),2700,'verbeugen');yield 2.2}else yield 1}
function landet(q,T){klang('helm');spritz(T.x,T.y-8,4,['#fff0a0','#d8b06a'],45,T.y);q.gelandet=true;helm()}
function* schimpft(q){if(q.ziel!=='T'){yield* schimpftUeber(q);return}var P=ziehe('schimpf')||['',''];tut(q,'meckern');sag(q,P[0],3400);yield 3.1;still(q);tut(q,'kopf');tullius(P[1],3400,'meckern');yield 3.3;tut(q,'stehen');yield .4}
function* schimpftUeber(q){var k=q.ziel,P=ziehe(k+'.schimpf')||['',''];tut(q,'meckern');sag(q,P[0],3400);yield 3.1;still(q);tut(q,'kopf');antwort(q,schlaeft(k)?ziehe(k+'.schlaf'):P[1],3400);yield 3.3;tut(q,'stehen');yield .4}
// Gluttonius leckt es ab, Dormius merkt es kaum
function* spucktAuf(q,x,y,vorbei){var k=q.ziel,z=kopfVon(q),p=vorbei?k==='G'?{x:936,y:1478}:{x:B.ort.x+24,y:B.ort.y-98}:z,d=Math.hypot(p.x-x,p.y-y);yield wirf(x,y,p.x,p.y,.2+d/260,vorbei?12:7,spucke);klang('klatsch');spritz(p.x,p.y,6,['#dfeee0','#ffffff','#bfd6bd'],50,B.ort.y+8);
 if(vorbei){klecks(function(){return p},4);yield .7;tut(q,'stehen');antwort(q,ziehe(k+'.daneben'),3000);yield 2.6;return}
 var f=klecks(function(){return kopfVon(q)},60);yield .55;tut(q,'lachen');yield .5;antwort(q,ziehe(k+'.spucke'),3200);yield k==='G'?1.1:2.4;f.ab=true;yield k==='G'?1.7:.4;tut(q,'stehen');yield .2}
function* spuckt(q){var vorbei=daneben('spucke',q.id,q.t),r=q.li?-1:1;tut(q,'spucken');yield PF.bis(F.VERF,'spucken')/1000;var m=q.b.mass||1,x=q.x+r*15,y=q.y-(MASS-13)*m,p=vorbei?{x:B.ort.x+24,y:B.ort.y-98}:gesicht();if(q.ziel!=='T'){yield* spucktAuf(q,x,y,vorbei);return}
 yield wirf(x,y,p.x,p.y,vorbei?.36:.24,vorbei?12:5,spucke);klang('klatsch');spritz(p.x,p.y,6,['#dfeee0','#ffffff','#bfd6bd'],50,B.ort.y);
 if(vorbei){klecks(function(){return p},4);yield .7;tut(q,'stehen');tullius(ziehe('daneben'),3000,'meckern');yield 2.6;return}
 var k=klecks(gesicht,60);yield .55;tut(q,'lachen');yield .5;
 // „Nach dem Anspucken wischt er zuerst die Laute ab.“ Singt er mit Ton, erst nach dem Lied
 if(mitTon()){WISCH=k;var s=ziehe('spucke');if(s&&!karteOffen())B.blase(s,2800,passend(B.ort.x-6,124,.7));yield 2}else{tullius(ziehe('spucke'),3200,'wischen');yield 1.5;k.ab=true;yield 1.3}tut(q,'stehen');yield .2}

// ══════ Uhr ══════
function schritt(dt){if(!M.bereit)return;var t0=jetzt(),i,q;UHR+=dt;tLeib-=dt;var an=false;
 for(i=L.length-1;i>=0;i--)if((q=L[i]).st==='wartet')wartend(q);else an=true;
 if(an&&tLeib<=0){tLeib=.1;leiber()}
 for(i=0;i<L.length;i++){q=L[i];if(q.st==='wartet')continue;if(q.W)laufe(q,dt);weiter(q,dt);q.fig.x=Math.round(q.x);q.fig.y=q.fig.fy=Math.round(q.y)}
 for(i=L.length-1;i>=0;i--)if(L[i].aus)weg(L[i]);
 if(WISCH&&!mitTon()){WISCH.ab=true;WISCH=null;B.haltung('wischen')}
 for(i=FL.length-1;i>=0;i--){FL[i].t+=dt;if(FL[i].schritt(dt))FL.splice(i,1)}teileLage();
 var ms=jetzt()-t0;M.n++;M.ms+=(ms-M.ms)/Math.min(M.n,200);if(ms>M.max)M.max=ms}
function weiter(q,dt){if(q.warte===undefined){q.warte=q.lauf.next().value}for(var n=0;n<6;n++){if(typeof q.warte==='number'){q.warte-=dt;dt=0;if(q.warte>1e-9)return}else if(typeof q.warte==='function'&&!q.warte())return;var r=q.lauf.next();if(r.done){q.aus=true;return}q.warte=r.value}}
function weg(q){q.fort=true;still(q);if(BUEHNE===q)BUEHNE=null;if(!q.gelandet){q.gelandet=true;helm()}L4.entferne(q.fig.id);L.splice(L.indexOf(q),1);if(q.b){M.bytes-=q.b.bytes;F.frei(q.b)}}
function alleWeg(){L.slice().forEach(function(q){if(q.fig)weg(q);else verfallen(q)});FL.length=0;WISCH=null;BUEHNE=null;if(TEILE)teileLage()}
var LETZT=0,RAF=0,TO=0;
function planen(ms){if(RAF||TO||HAND)return;if(ms==null)RAF=root.requestAnimationFrame(takt);else TO=setTimeout(takt,ms)}
function takt(){RAF=TO=0;if(HAND)return;var n=jetzt();if(!L4.laeuft()||!M.bereit||!kern()){LETZT=0;return planen(700)}if(root.AT3KUNDEN&&root.AT3KUNDEN.angehalten&&root.AT3KUNDEN.angehalten()){LETZT=0;return planen(300)}
 var a=LETZT?(n-LETZT)/1000:0;if(a>4){alleWeg();a=0;ERST=true}LETZT=n;
 if(n-HOLT>(sicht(140)?2000:4000)/Math.max(1,Math.min(4,tempo()||1))){HOLT=n;holen()}
 var da=L.some(function(q){return q.st!=='wartet'})||FL.length;while(a>0){schritt(Math.min(.1,a));a-=.1}planen(da?null:300)}

// ══════ Schnittstelle ══════
var API=root.L4BARDEPUBLIKUM=Object.assign({
 // totenhalle-fans.js: Bleibt dieser Besucher auf dem Rückweg beim Barden stehen? true = diese Datei führt ihn jetzt (seine alte Figur verschwindet im selben Bild)
 nimm:function(id,a){for(var i=0;i<L.length;i++){var q=L[i];if(q.id===id&&q.st==='wartet')return q.b&&!B.lage().nacht?losGehen(q,a.x,a.y):false}return false},
 leute:function(){return L.map(function(q){return{id:q.id,art:q.art,g:q.g,st:q.st,x:q.x,y:q.y,platz:q.platz,ziel:q.ziel,gelandet:q.gelandet,h:q.W?'gehen':q.h}})},texte:function(){return TX},mess:M,
 probe:function(k){alleWeg();PROBE=k;DA={};KENNE={};KN=0;DAT=null;ERST=true;FRAGT=false},hand:function(an){HAND=!!an;if(!an){LETZT=0;planen(0)}},schritt:schritt,hole:holen,buehne:function(){return BUEHNE&&BUEHNE.id},flug:function(){return FL.length}},RE);
function skript(n,g){return root[g]?Promise.resolve(root[g]):new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+n+Q;s.onload=function(){root[g]?ok(root[g]):no(new Error(n))};s.onerror=function(){no(new Error(n))};D.head.appendChild(s)})}
API.start=Promise.all([skript('dieb-figur.js','L4DIEBFIGUR').then(function(f){F=f;return skript('platzleben/figur.js','L4PLATZFIGUR')}),root.fetch(BASIS+'../sprache/barde-publikum-en.json'+Q).then(function(r){if(!r.ok)throw Error('barde-publikum-en.json '+r.status);return r.json()}),B.bereit]).then(function(a){PF=a[0];TX=a[1];if(!a[2])return false;teile();if(root.AT3LIEDERBUCH)root.AT3LIEDERBUCH.fuellen=false;M.bereit=true;planen(500);return true}).catch(function(e){fehl(e);return false});
})(typeof self!=='undefined'?self:this);
