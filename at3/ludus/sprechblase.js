// WAS DIE DATEI TUT: SPR1 (SPRECHBLASEN_FAHRPLAN.md): der eine Baustein für Sprechblasen (self.L4BLASE): dünne Linie mit Zipfel am Kopf des Sprechers, Milchglas, Wort für Wort gestempelt, acht Tonlagen.
// · var b=L4BLASE.sag(wer,text,{ton,ms,breit,wo}): wer = Funktion → {x,y} (Scheitel in Weltpunkten; null = Sprecher weg), 'figur:<id>' (Figur aus L4.figuren(), Kopfhöhe f.kopf, sonst L4.MASS) oder {x,y}.
//   ton: '' | schrei | zorn | angst | fluester | singen | betrunken | sterbend, auch ['zorn',4] (viertes Wort betont). Ohne ton: L4TON.fuer(text) (SPR2), sonst normal. *Wort* im Text betont auch.
//   ms = Lesezeit nach dem Erscheinen (0 = bleibt bis zu()), breit = größte Zeilenbreite in Bildschirmpunkten, wo = Feld (L4-Instanz), sonst die offene Karte unter Tage, sonst L4.
//   Für Tutorials und Vorführungen (SPR3a): name = kleine Zeile oben im Kasten, platz(o) → {x,y} linke obere Ecke auf dem Bildschirm (dann weicht der Baustein nicht selbst aus; ohne:true = kein Zipfel; links, rechts = so viel bleibt unten frei für Knöpfe; ist der Sprecher nicht im Bild, zeigt nur ein kurzer Zipfel in seine Richtung),
//   fest = alle Teile gleich groß, seitlich ±1 = Zipfel von unten seitlich am Körper vorbei zum Kopf, host und vor = Element, in dem die Blase liegt (über einer Deckschicht), toenung, stumm = ohne eigene Meldung
//   für Vorleser. wer darf dafür {x,y,bild:true,rx,ry} liefern: Bildschirmpunkte und halbe Breite und Höhe dessen, worauf der Zipfel zeigt. L4BLASE.mass(text,{ton,name,breit,cw}) → {w,h,rand,teile,dauer} vorab.
//   ruf = Zuruf auf dem Feld (SPR3b, über L4.zeige und npc.js): bis vier Wörter sofort da, längere erscheinen in höchstens gut einem Drittel von ms, ms ist hier die ganze Zeit. Steht der Rufer nicht im Bild oder ist kein Platz frei,
//   bleibt die Blase unsichtbar, statt etwas zu verdecken; im Tutorial schweigt sie. b.welt(): Kasten in Weltpunkten oder null. b.da: war schon einmal zu sehen. geduld = so viele ms wartet ein Ruf ohne freien Platz, ohne dass seine Zeit läuft (Gespräche, SPR3c).
//   Für Szenen im Krankenhaus (SPR4b), nur mit ruf: weit = der Zipfel darf lang sein, und wer nicht im Bild steht, redet vom Rand her; unten = der Kasten steht am liebsten unter dem Kopf; meiden = Funktion → [{x,y,w,h}] in Weltpunkten, dort steht nie ein Kasten.
//   wer darf {x,y,welt:true,rx,ry} liefern: halbe Breite und Höhe des Kopfs in Weltpunkten (liegender Kopf).
//   Für Bühnen ohne Spielfeld (SPR7: Theater auf der Weltkarte, Nachtraub): wo = L4BLASE.flaeche(leinwand,{hindernis,toenung,ebene = z-index}); nach jedem gemalten Bild flaeche.bild(ts,{ox,oy,s,dpr,cw,ch}) melden. Kein Milchglas, dafür dunklere Tönung.
//   halt (nur mit ruf) = bleibt, bis die Szene zu() ruft, auch wenn die Weltuhr steht. L4BLASE.rahmen(g,x,y,w,h,zx,zy,ton,dicke) malt nur Umriss, Zipfel und Tönung in eine fremde Zeichnung.
// · Liest die Stimme den Satz vor (SPR6, ../stimme.js lage()), erscheint jedes Wort, wenn man es hört. Gerechnet wird höchstens GNADE ms gewartet, dann gilt der eigene Takt; kommt die Stimme später, bleibt Gezeigtes stehen
//   und der Rest folgt ihr. b.fertig() löst die Schrift von der Stimme. b.redet: Dieser Satz wird gerade vorgelesen oder gerechnet. Notausschalter ?spr6=0.
// · Höchstens drei Blasen bewegen sich zugleich (BEWEGT), jede weitere steht sofort still da.
//   b.fertig(): ganzer Text sofort, bei langen Texten danach der nächste Teil; false, wenn schon alles zu sehen war. b.zu(): blendet aus. b.dauer: Erscheinen + Lesezeit in ms.
// · Kamera: kern.js meldet nach jedem gemalten Bild die gemalte Kamera (L4.nachBild). Kopf und Kamera werden genau dann gelesen, darum schwimmt beim Wischen und Zoomen nichts nach.
//   Der Kasten folgt der Figur weich in der Welt, nicht auf dem Bildschirm: Kamerabewegung geht ohne Verzug durch, nur das Gehen wird geglättet.
// · Leistung: je Blase eine kleine Leinwand (drei zusammen unter 3 MB, eine große Fläche bräuchte 5), verschoben nur über transform. Neu gemalt wird nur, wenn sich etwas ändert. Buchstaben einmal vorgezeichnet.
//   Milchglas: das Feld malt das Stück noch einmal winzig, weich vergrößert, in Ruhe zweimal je Sekunde; bei bewegter Kamera wandert das letzte Stück mit und wird nur erneuert, wenn die Blase es verlässt (höchstens zehnmal). Ohne Blase läuft nichts.
// Notausschalter ?spr=0 (L4BLASE fehlt, alle alten Blasen bleiben). Probeseite ../sprechblase-probe.html, Test tests/at3-spr1.cjs, Film und Messung tools/spr1-film.cjs.
(function(root){
'use strict';
var D=root.document;if(!D||/[?&]spr=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SCHRIFT='"AT3 Text",monospace',DUNKEL='#1a0f07',HELL='#fff6dc',LINIE='#fff0c8',SAUM='rgba(26,15,7,.6)',TOENUNG='rgba(20,12,6,.3)';
// Ton: gr Schriftgröße, zh Zeilenhöhe, takt Faktor der Pausen, st Größe beim Einschlag, sd Dauer des Einschlags, fps so oft bewegt sich die Schrift (0 = nie), rand Platz für Zacken
var TON={normal:{gr:20,zh:22,takt:1,st:1.22,sd:130,fps:0},schrei:{gr:26,zh:26,takt:.6,st:2,sd:130,fps:14,rand:27},zorn:{gr:20,zh:24,takt:1,st:1.22,sd:130,fps:14,em:'#ff6b4d',emGr:25},angst:{gr:20,zh:22,takt:1.1,st:1.15,sd:130,fps:14},
 fluester:{gr:17,zh:20,takt:1.4,st:1,sd:280,fps:0},singen:{gr:20,zh:24,takt:1,st:1.22,sd:130,fps:30},betrunken:{gr:20,zh:24,takt:1.4,st:1.22,sd:130,fps:30},sterbend:{gr:20,zh:22,takt:2.6,st:1.1,sd:320,fps:0}};
var PX=13,PY=9,ECK=12,LUECKE=17,SPALT=6,RAUM=6,NAMEH=17,FOLGE=.18,LEINE=40,DRAUSSEN=500,WEG=220,RUHE_NACH=1500,BEWEGT=3,KURZ=4,RUFBREIT=250,ZIPFEL=95,GNADE=700,NACHHALL=600;
var jetzt=function(){return root.performance.now()},rnd=function(s){var v=Math.sin(s*127.1+3.7)*43758.5;return v-Math.floor(v)},klemm=function(v,a,b){return b<a?(a+b)/2:v<a?a:v>b?b:v};
var MX={a:1,b:0,c:0,d:1,e:0,f:0},FELDER=[],NR=0,TMP=null,STILL=null,RM=root.matchMedia?root.matchMedia('(prefers-reduced-motion:reduce)'):{matches:false};
var M={ms:0,max:0,bilder:0,gemalt:0,glas:0,spruenge:0,blasen:0};
try{if(root.localStorage.getItem('at3-calm-speech')==='1')STILL=true}catch(e){}
var RMAN=RM.matches;if(RM.addEventListener)RM.addEventListener('change',function(){RMAN=RM.matches});
function still(){return STILL===true||RMAN}
function leinwand(w,h){var c=D.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c}

// ── Schrift: erst wenn sie da ist, steht der Umbruch fest ──
var MG=null,schriftDa=false,schriftLaedt=false;
function schrift(){if(schriftDa)return true;if(!D.fonts||!D.fonts.load||D.fonts.check('20px "AT3 Text"')){BREIT={};return schriftDa=true}
 if(!schriftLaedt){schriftLaedt=true;var f=function(){schriftDa=true;BREIT={}};D.fonts.load('20px "AT3 Text"').then(f,f);setTimeout(f,3000)}return false}
// Buchstabe für Buchstabe, denn so wird auch gemalt: als Wort gemessen zieht die Schrift „fi“ zusammen, dann stünde „five“ über den Rand (SPR3a)
var BREIT={};function breite(t,gr){var F=BREIT[gr]||(BREIT[gr]={}),b=0;Array.from(t).forEach(function(c){if(F[c]==null){if(!MG)MG=leinwand(1,1).getContext('2d');MG.font=gr+'px '+SCHRIFT;F[c]=MG.measureText(c).width}b+=F[c]});return b}

// ── Text: Wörter, Betonung, Teile und Zeilen ──
function tonVon(text,t){var w=0;if(t==null&&root.L4TON&&root.L4TON.fuer)try{t=root.L4TON.fuer(text)}catch(e){t=null}
 if(Array.isArray(t)){w=t[1]|0;t=t[0]}else if(t&&typeof t==='object'){w=t.wort|0;t=t.ton}return{t:TON[t]?t:'normal',w:w}}
function woerter(text,w,ton){var L=String(text).trim().split(/\s+/).map(function(s,i){var e=/\*/.test(s)||i+1===w;return{s:s.replace(/\*/g,''),em:e}}).filter(function(o){return o.s});
 if(ton==='zorn'&&L.length&&!L.some(function(o){return o.em})){var b=0;L.forEach(function(o,i){if(o.s.length>=L[b].s.length)b=i});L[b].em=true}return L}
function pause(s,k){var e=s.replace(/["”’')]+$/,'').slice(-1);return /[.!?…]/.test(e)?320*k:/[,;:]/.test(e)?150:0}
function erscheinen(L,ton,f){var T=TON[ton],t=0;f=f||1;L.forEach(function(o,i){o.t=t;t+=f*(210*T.takt*(ton==='angst'?.7+rnd(i+5)*.8:1)+pause(o.s,T.takt))});return L.length?L[L.length-1].t+T.sd:0}
function lesezeit(L){var n=0;L.forEach(function(o){n+=o.s.length+1});return Math.max(1500,700+n*42)}
function wortBreite(o,T){return breite(o.s,o.em&&T.emGr||T.gr)}
// so wenige Zeilen wie möglich, dann möglichst gleich lang; null = passt nicht in drei
function zeilen(L,T,max){var lw=breite(' ',T.gr);function bruch(m){var z=[[]],x=0,c=0,mx=0;for(var i=0;i<L.length;i++){var b=wortBreite(L[i],T),n=L[i].s.length;if(z[z.length-1].length&&(x+lw+b>m||c+1+n>40)){z.push([]);x=c=0}
   if(x){x+=lw;c++}x+=b;c+=n;mx=Math.max(mx,x);z[z.length-1].push(L[i])}return{z:z,b:mx}}
 var r=bruch(max);if(r.z.length>3)return null;var n=r.z.length;if(n>1){var u=0,o=max;L.forEach(function(w){u=Math.max(u,wortBreite(w,T))});for(var k=0;k<9;k++){var m=(u+o)/2,q=bruch(m);if(q.z.length<=n){o=m;r=q}else u=m}}
 return r}
// Zu lang für drei Zeilen: in Teile nacheinander, am liebsten am Satzende, sonst am Komma
function teile(L,T,max,ruf){var aus=[];while(L.length){var n=L.length;while(n>1&&!zeilen(L.slice(0,n),T,max))n--;if(n<L.length){var b=0,i;for(i=Math.ceil(n*.35);i<=n;i++)if(/[.!?…]["”’')]*$/.test(L[i-1].s))b=i;if(!b)for(i=Math.ceil(n*.5);i<=n;i++)if(/[,;:]$/.test(L[i-1].s))b=i;if(b)n=b;if(ruf&&L.length-n<3&&n>6)n-=3-(L.length-n)}      // kein einzelnes Wort als letzter Teil
  aus.push(L.slice(0,n));L=L.slice(n)}return aus}

// ── Buchstaben einmal vorzeichnen: ein Blatt je Blase, nur die Zeichen, die vorkommen ──
function blatt(B){var T=B.T,d=B.dpr,G={},x=0,mh=0,L=[];B.b.forEach(function(c){var k=c.k;if(G[k])return;var gr=c.gr,w=Math.ceil((breite(c.z,gr)+7)*d),h=Math.ceil((gr*1.02+8)*d);G[k]={x:0,y:0,w:w,h:h};L.push([G[k],c]);mh=Math.max(mh,h)});
 var W=0,zeile=0,mw=Math.ceil(Math.sqrt(L.length*L[0][0].w*mh))+L[0][0].w;L.forEach(function(l){if(x+l[0].w>mw){zeile++;x=0}l[0].x=x;l[0].y=zeile*mh;x+=l[0].w;W=Math.max(W,x)});
 var a=leinwand(W,(zeile+1)*mh),g=a.getContext('2d');g.textBaseline='alphabetic';
 L.forEach(function(l){var o=l[0],c=l[1];g.setTransform(d,0,0,d,o.x+3*d,o.y+3*d);g.font=c.gr+'px '+SCHRIFT;var y=c.gr*.78;g.fillStyle=DUNKEL;
  g.shadowColor='rgba(0,0,0,.6)';g.shadowBlur=3*d;g.shadowOffsetY=1.5*d;g.fillText(c.z,0,y);g.shadowColor='transparent';g.shadowBlur=g.shadowOffsetY=0;
  g.fillText(c.z,1,y);g.fillText(c.z,-1,y);g.fillText(c.z,0,y-1);g.fillText(c.z,0,y+1);g.fillStyle=c.f;g.fillText(c.z,0,y)});
 B.blatt=a;B.G=G}
// ── Ein Teil des Texts wird aufgestellt: Größe und Umbruch stehen jetzt fest ──
function groesse(L,T,max,name){var r=zeilen(L,T,max)||{z:[L],b:max};return{r:r,w:Math.max(44,Math.ceil(Math.max(r.b,name?breite(name,14):0))+2*PX),h:r.z.length*T.zh+2*PY+(name?NAMEH:0)}}
function groessen(P,T,max,name){var w=0,h=0;P.forEach(function(L){var q=groesse(L,T,max,name);w=Math.max(w,q.w);h=Math.max(h,q.h)});return{w:w,h:h}}
function namensbild(B){var d=B.dpr,c=leinwand((breite(B.name,14)+8)*d,20*d),g=c.getContext('2d');g.setTransform(d,0,0,d,3*d,3*d);g.font='14px '+SCHRIFT;g.fillStyle=DUNKEL;[[1,0],[-1,0],[0,-1],[0,1]].forEach(function(v){g.fillText(B.name,v[0],11+v[1])});g.fillStyle='#ffcf6b';g.fillText(B.name,0,11);return c}
function stelle(B){var T=B.T,gm=groesse(B.teile[B.teil],T,B.max,B.name),r=gm.r,oy=B.name?NAMEH:0,lw=breite(' ',T.gr),n=0,i;B.L=B.teile[B.teil];B.ersch=erscheinen(B.L,B.ton,B.eil);B.starr=false;B.b=[];
 B.w=gm.w;B.h=gm.h;if(B.fest){var F0=groessen(B.teile,T,B.max,B.name);B.w=F0.w;oy+=(F0.h-B.h)/2;B.h=F0.h}if(B.name&&!B.nb)B.nb=namensbild(B);B.rand=T.rand||2;B.zeilen=r.z.length;
 r.z.forEach(function(z,zi){var x=PX,y=PY+oy+zi*T.zh+(T.zh-T.gr)/2;z.forEach(function(o){var gr=o.em&&T.emGr||T.gr,f=o.em?T.em||'#ffb08f':HELL,w0=x,wb=breite(o.s,gr);
   Array.from(o.s).forEach(function(c){var b=breite(c,gr);B.b.push({z:c,k:c+(o.em?1:0),gr:gr,f:f,x:x,y:y+(T.gr-gr)*.75,b:b,o:o,i:n++,mx:w0+wb/2,my:y+T.gr/2});x+=b});x+=lw})});
 B.b.forEach(function(c){c.u=c.i/n});B.t=0;B.voll=B.sofort||still();if(B.voll)B.t=B.ersch;B.frisch=true;blatt(B);
 B.lese=B.ms===0&&B.teil===B.teile.length-1?Infinity:B.ruf?B.msGes*(zeichen(B.L)+25)/(B.zeichen+25*B.teile.length):B.msGes*zeichen(B.L)/B.zeichen;if(B.teile.length>1&&B.lese!==Infinity&&!B.ruf)B.lese=Math.max(1200,B.lese);if(B.ruf&&B.teil===B.teile.length-1)B.lese+=B.mehr}
function zeichen(L){return L.reduce(function(s,o){return s+o.s.length+1},0)}

// ── Schrift läuft mit der Stimme (SPR6) ── solange B.mit gilt, ist B.t die Stelle, die man gerade hört, und jedes Wort hat seine Zeit aus der Stimme
function horche(F){var S=root.AT3STIMME;F.sl=null;F.sk='';if(!S||!S.kommt||!S.istAn())return;var L=S.lage();if(L&&L.worte)F.sl=L;F.sk=S.kommt()}
function gemeint(F,B,text){if(!text||!root.AT3STIMME.gleich(text,B.text))return false;for(var i=0;i<F.L.length;i++){var q=F.L[i];if(q.nr>B.nr&&!q.aus&&q.text===B.text)return false}return true}
// leer = noch nichts gezeigt; sonst bleibt stehen, was schon da ist
function plane(B,L,leer){var W=L.worte,jetz=Math.max(0,L.hoer*1000),alt=B.t,rest=B.ersch+B.lese-alt,voll=B.voll&&!leer,nach=voll?alt-B.ersch:0,mx=0,n=B.teile[B.teil+1];B.lese0=B.lese;
 B.L.forEach(function(o){var w=W[o.i]*1000;o.t=!leer&&(voll||o.t<=alt)?Math.min(w,jetz-(voll?1e4:alt-o.t)):w;mx=Math.max(mx,o.t)});
 B.voll=voll;B.ersch=voll?jetz-nach:mx+B.T.sd;B.t=jetz;B.mit=true;B.leer=false;
 B.lese=n?Math.max(0,W[n[0].i]*1000-B.ersch):Math.max(L.dauer*1000+NACHHALL-B.ersch,rest+jetz-B.ersch)}
// Stimme zu Ende oder abgebrochen: Was noch fehlt, kommt im eigenen Takt
function loese(B){B.mit=false;if(!B.voll){var U=B.L.filter(function(o){return o.t>B.t}),P=U.map(function(o){return{s:o.s}}),mx=B.t;if(U.length){erscheinen(P,B.ton,B.eil);U.forEach(function(o,i){mx=o.t=B.t+60+P[i].t});B.ersch=mx+B.T.sd;B.lese=B.lese0;return}}
 if(B.teil<B.teile.length-1)B.lese=B.lese0}
// true = die Stimme rechnet noch, kurz warten
function mitStimme(F,B,dt){if(B.getippt||B.starr||still()){if(B.mit)loese(B);return false}var L=F.sl;
 if(L&&L.worte.length===B.woerter.length&&gemeint(F,B,L.text)){if(!B.mit)plane(B,L,!B.los);B.los=true;B.t=Math.max(0,L.hoer*1000);return false}
 if(B.mit){loese(B);return false}
 if(!B.los&&(B.gew||0)<GNADE&&gemeint(F,B,F.sk)){B.gew=(B.gew||0)+dt;B.leer=true;B.voll=false;B.t=-1;return true}
 if(B.leer){B.leer=false;B.t=0;if(B.sofort){B.voll=true;B.t=B.ersch}}B.los=true;return false}
function gezeigt(B){var n=0;if(B.L&&!B.leer)B.L.forEach(function(o){if(B.voll||o.t<=B.t)n=o.i+1});return n}

// ── Sprecher ──
function kopfVon(F,wer){if(typeof wer==='function')return wer();if(typeof wer==='string'){var id=wer.replace(/^figur:/,''),L=F.L4.figuren();for(var i=0;i<L.length;i++)if(L[i].id===id){var f=L[i],k=f.kopf;
   if(f.x<-5000)return null;return typeof k==='function'?k(f):{x:f.x,y:f.fy-(k||F.L4.MASS)}}return null}return wer}

// ── Feld: eine Bühne je L4-Instanz, da nur, solange jemand spricht ──
function feld(L4){if(!L4)return null;for(var i=0;i<FELDER.length;i++)if(FELDER[i].L4===L4)return FELDER[i];var cv=L4._cv&&L4._cv();if(!cv||!cv.parentNode)return null;
 var F={L4:L4,cv:cv,el:D.createElement('div'),ruf:D.createElement('div'),L:[],raf:0,uhr:0,ts:-1,t:0,letzt:0,K:null,kx:0,ky:0,kz:0,bew:-1e9,hin:[],hinT:-1e9};
 F.el.className='l4blasen';F.el.style.cssText='position:absolute;overflow:hidden;pointer-events:none;contain:strict'+(L4.ebene?';z-index:'+L4.ebene:'');
 F.ruf.setAttribute('aria-live','polite');F.ruf.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';F.el.appendChild(F.ruf);
 cv.parentNode.insertBefore(F.el,cv.nextSibling);F.nach=function(ts,K){nachBild(F,ts,K)};L4.nachBild=F.nach;FELDER.push(F);return F}
function feldWeg(F){if(F.tot)return;F.tot=true;if(F.raf)root.cancelAnimationFrame(F.raf);clearTimeout(F.uhr);F.raf=0;if(F.L4.nachBild===F.nach)F.L4.nachBild=null;if(F.el.parentNode)F.el.parentNode.removeChild(F.el);FELDER.splice(FELDER.indexOf(F),1);if(!FELDER.length&&TMP){TMP.width=TMP.height=0;TMP=null}}
function masse(F){var K=F.K,c=F.cv,l=c.offsetLeft+c.clientLeft,t=c.offsetTop+c.clientTop,s=l+','+t+','+K.cw+','+K.ch;if(s!==F.masse){F.masse=s;F.el.style.left=l+'px';F.el.style.top=t+'px';F.el.style.width=K.cw+'px';F.el.style.height=K.ch+'px'}}
// ☰ und offene Karten: zwei- bis dreimal je Sekunde nachsehen, nicht je Bild
function hindernisse(F){var G=root.L4LEUTE;F.alt=F.L4===root.L4&&G&&G.redend?G.redend():null;      // nur mit ?spr3c=0 reden die Paare noch mit der alten Blase: nicht darüber
 if(F.t-F.hinT<400)return;F.hinT=F.t;masse(F);var r0=F.el.getBoundingClientRect(),L=D.querySelectorAll(F.L4.hindernis||API.hindernis);F.hin.length=0;
 for(var i=0;i<L.length;i++){var r=L[i].getBoundingClientRect();if(r.width<2||r.height<2||r.right<r0.left||r.left>r0.right||r.bottom<r0.top||r.top>r0.bottom)continue;if(r.width*r.height>r0.width*r0.height*.75)continue;F.hin.push([r.left-r0.left-SPALT,r.top-r0.top-SPALT,r.right-r0.left+SPALT,r.bottom-r0.top+SPALT])}}

// Bildschirmpunkte (CSS) aus Weltpunkten, genau wie kern.js sie malt
function sx(K,x){return(K.ox+x*K.s)/K.dpr}function sy(K,y){return(K.oy+y*K.s)/K.dpr}

// ── Lauf ──
function lauf(F){F.raf=root.requestAnimationFrame(function(ts){if(F.tot)return;F.raf=0;if(!F.L4._cv()||F.L4._cv()!==F.cv){alleWeg(F);return}
  if(!F.L4.laeuft()){F.letzt=0;F.uhr=setTimeout(function(){F.uhr=0;if(!F.raf)lauf(F)},200);return}
  lauf(F);if(!F.K||F.L4.ausstehend())return;      // das Feld malt gleich: nachBild kommt noch
  zeichne(F,ts)})}
function nachBild(F,ts,K){F.K=K;var z=K.s/K.dpr,x=sx(K,0),y=sy(K,0);if(x!==F.kx||y!==F.ky||z!==F.kz){F.kx=x;F.ky=y;F.kz=z;F.bew=F.t}
 if(F.raf){root.cancelAnimationFrame(F.raf);F.raf=0}clearTimeout(F.uhr);F.uhr=0;      // ab jetzt immer nach dem Feld an der Reihe
 for(var i=0;i<F.L.length;i++)lies(F,F.L[i]);zeichne(F,ts,true);if(F.L.length&&!F.raf)lauf(F)}
function lies(F,B){var p=null;try{p=kopfVon(F,B.wer)}catch(e){}if(!p||!isFinite(p.x)||!isFinite(p.y)){if(B.hx!=null&&!B.aus)B.zu();return}      // auch beim Ausblenden: der Zipfel bleibt am Kopf
 var K=F.K,kz=p.welt&&K?K.s/K.dpr:1;B.krx=p.rx==null?p.rx:p.rx*kz;B.kry=p.ry==null?p.ry:p.ry*kz;if(p.bild&&K){B.hx=(p.x*K.dpr-K.ox)/K.s;B.hy=(p.y*K.dpr-K.oy)/K.s}else{B.hx=p.x;B.hy=p.y}if(B.wx==null){B.wx=p.x;B.wy=p.y}}
function alleWeg(F){F.L.slice().forEach(function(B){weg(F,B)});if(FELDER.indexOf(F)>=0)feldWeg(F)}
function weg(F,B){B.tot=true;if(B.ruf&&F.ruf.textContent===B.text)F.ruf.textContent='';if(B.c){B.c.width=B.c.height=0;if(B.c.parentNode)B.c.parentNode.removeChild(B.c)}[B.blatt,B.glas,B.nb].forEach(function(c){if(c)c.width=c.height=0});B.c=B.blatt=B.glas=B.nb=null;var i=F.L.indexOf(B);if(i>=0)F.L.splice(i,1);M.blasen=F.L.length}

function tutRedet(){var T=root.L4TUT;return !!(T&&T.still&&T.still())}
// Bewegt sich an dieser Blase etwas (Stempeln, Zittern, Welle, Sinken)?
function rege(B){return !!B.c&&!B.aus&&!B.starr&&!still()&&B.a>0&&(!B.voll||B.T.fps>0||B.ton==='sterbend')}
function zeichne(F,ts,feldNeu){var t0=jetzt(),dt=F.ts===ts?0:F.letzt?Math.min(100,Math.max(0,ts-F.letzt)):0;F.ts=ts;F.letzt=ts;F.t+=dt;if(F.K&&(F.bcw!==F.K.cw||F.bch!==F.K.ch))gedreht(F);hindernisse(F);horche(F);var i,B;
 for(i=0;i<F.L.length;i++){B=F.L[i];if(!B.c){if(!schrift())continue;if(B.hx==null)lies(F,B);if(B.hx==null){if((B.warte=(B.warte||0)+dt)>1000){weg(F,B);i--}continue}
   if(B.ruf&&draussen(F,B)){B.vorbei=(B.vorbei||0)+dt;if(B.ms!==0&&!B.halt&&B.vorbei>B.msGes||tutRedet()||B.aus){weg(F,B);i--}continue}      // niemand sieht ihn: nichts vorzeichnen, nur die Zeit läuft
   anlegen(F,B);if(B.vorbei){B.t=B.vorbei;if(B.t>=B.ersch)B.voll=true}}
  if(zeit(F,B,dt)){weg(F,B);i--}}
 for(i=0;i<F.L.length;i++)if(F.L[i].c)ort(F,F.L[i],i,dt);
 var n=0;for(i=0;i<F.L.length;i++)if(F.L[i].mit&&rege(F.L[i]))n++;      // wer vorgelesen wird, gehört immer zu den bewegten
 for(i=0;i<F.L.length;i++){B=F.L[i];if(!B.mit&&rege(B)&&++n>BEWEGT){n--;B.starr=true;B.voll=true;B.t=Math.max(B.t,B.ersch);B.frisch=true}}
 if(feldNeu&&!F.L4.ohneGlas)for(i=0;i<F.L.length;i++)if(F.L[i].c&&F.L[i].a>0&&glasFaellig(F,F.L[i])){glasNeu(F,ts,F.L[i].ruf?F.L[i]:null);break}
 for(i=0;i<F.L.length;i++){B=F.L[i];if(!B.c)continue;if(B.a<=0){if(B.av){B.av=0;B.c.style.opacity=0}continue}male(F,B)}
 if(!F.L.length)feldWeg(F);var d=jetzt()-t0;M.ms+=d;M.max=Math.max(M.max,d);if(dt)M.bilder++}

function breiteMax(cw,ton,b){return Math.min(330,cw*(ton==='schrei'?.76:.88),b||1e9)-2*PX}
function aufteilen(F,B){var cw=F.K.cw;B.max=breiteMax(cw,B.ton,B.breit);B.teile=teile(B.woerter,B.T,B.max,B.ruf);if(B.ruf&&B.teile.length>1){B.max=breiteMax(cw,B.ton);B.teile=teile(B.woerter,B.T,B.max,true)}}
// SPR8: Handy gedreht oder Fenster geändert. Ebene und Bedienung sofort neu messen, jede Blase sucht sich neu ihren Platz; ist es jetzt schmaler, bricht der Satz neu um und läuft am selben Wort weiter. Tutorials stellen ihre Blase gleich selbst neu auf, die alte verschwindet dann ohne Ausblenden
function gedreht(F){var erst=F.bcw==null,i,B;F.bcw=F.K.cw;F.bch=F.K.ch;F.hinT=-1e9;if(erst)return;
 for(i=F.L.length-1;i>=0;i--){B=F.L[i];if(!B.c)continue;if(B.aus){weg(F,B);continue}if(B.platz){B.a=0;B.dreh=F.t+400}
  var m=B.max;aufteilen(F,B);if(B.max!==m){var w=B.L[0].i,n=gezeigt(B),voll=B.voll,nach=B.t-B.ersch,k;B.teil=0;for(k=0;k<B.teile.length;k++)if(B.teile[k][0].i<=w)B.teil=k;stelle(B);B.mit=false;if(voll){B.voll=true;B.t=B.ersch+nach}else B.L.forEach(function(o){if(o.i<n)B.t=o.t})}
  B.sx=B.sy=B.vx=B.vy=B.hr=null;B.eng=false;B.engBis=0;if(B.glas){B.glas.width=B.glas.height=0;B.glas=B.gr=null}B.haft=false;B.gx=null}}
function anlegen(F,B){B.dpr=Math.min(2,root.devicePixelRatio||1);aufteilen(F,B);
 B.c=leinwand(1,1);B.g=null;B.c.style.cssText='position:absolute;left:0;top:0;transform-origin:0 0;opacity:0;background:none;border:0;margin:0;padding:0;max-width:none;image-rendering:auto';F.el.insertBefore(B.c,F.ruf.nextSibling);stelle(B)      /* Jüngere liegen darunter: ein Zipfel läuft nie über die Schrift eines anderen */}
function draussen(F,B){if(B.weit)return false;var x=sx(F.K,B.hx),y=sy(F.K,B.hy);return x<-4||y<-4||x>F.K.cw+4||y>F.K.ch+4}
function zeit(F,B,dt){if(B.ruf&&tutRedet())return true;if(B.aus){if(B.dreh>F.t)return true;B.a-=dt/(B.platz?120:WEG);return B.a<=0}
 if(B.platz&&B.a<=0&&F.L.some(function(q){return q!==B&&q.platz&&q.aus&&q.a>0}))return false;      // SPR8: zwei Sätze an derselben Stelle lägen sonst kurz übereinander

 var hin=mitStimme(F,B,dt);if(hin&&B.ruf){B.a=0;return false}if(B.ruf&&!B.da&&B.hr&&(imWeg(F,B)||B.geduld>0&&(B.eng||F.t<B.engBis)&&(B.geduld-=dt,true)))dt=0;      // erst, wenn der vorige Satz an dieser Stelle ganz weg ist
 if(!B.mit&&!hin)B.t+=dt;if(!B.voll&&B.t>=B.ersch){B.voll=true}
 if(B.voll&&B.t>=B.ersch+B.lese){if(B.teil<B.teile.length-1){B.teil++;stelle(B);B.neuTeil=true;if(B.mit)plane(B,F.sl,true)}else if(!B.halt)B.zu()}
 var d=!B.platz&&draussen(F,B);B.fern=d?B.ruf&&!B.da?DRAUSSEN+1:(B.fern||0)+dt:0;
 if(B.ruf){if(!B.da&&!B.halt&&B.voll&&B.t-B.ersch>B.lese-900&&B.t>1000&&B.teil===B.teile.length-1)return true;      /* zu spät: nicht mehr aufblitzen */
  if(B.fern>DRAUSSEN&&!B.da)return false;if(B.eng||F.t<B.engBis||B.hr==null||!B.da&&imWeg(F,B)){B.a=0;return false}
  if(!B.da){B.da=true;if(!B.stumm)F.ruf.textContent=B.text}}
 var soll=B.fern>DRAUSSEN?0:1,v=dt/(still()?1:soll?B.hopp||90:WEG);B.a=soll?Math.min(1,B.a+v):Math.max(0,B.a-v);if(B.a===1)B.hopp=0;return false}

// ── Wo steht der Kasten? ──
function ueber(a,b){return a[0]+SPALT<b[2]&&a[2]-SPALT>b[0]&&a[1]+SPALT<b[3]&&a[3]-SPALT>b[1]}
function imWeg(F,B){for(var i=0;i<F.L.length;i++){var q=F.L[i];if(q!==B&&q.aus&&q.a>0&&q.hr&&ueber(q.hr,B.hr))return true}return false}
// Zurufe: nur dort, wo der Zipfel kurz bleibt und weder er noch ein älterer Zipfel über eine Blase läuft. Sonst lieber gar nicht
function schneidet(ax,ay,bx,by,x,y,w,h){for(var k=0;k<=10;k++){var X=ax+(bx-ax)*k/10,Y=ay+(by-ay)*k/10;if(X>x&&X<x+w&&Y>y&&Y<y+h)return true}return false}
function gehtRuf(F,B,nr,x,y,w,h){var K=F.K,gx=sx(K,B.hx),gy=sy(K,B.hy)+(B.kry===0?0:11*F.kz),ax=klemm(gx,x+20,x+w-20),ay=klemm(gy,y,y+h);if(!B.weit&&Math.hypot(ax-gx,ay-gy)>ZIPFEL+11*F.kz)return false;
 for(var i=0;i<nr;i++){var q=F.L[i];if(!q.c||q.aus||unsichtbar(q)||!q.hr)continue;if(schneidet(ax,ay,gx,gy,q.hr[0],q.hr[1],q.hr[2]-q.hr[0],q.hr[3]-q.hr[1])||q.zx!=null&&!q.ohne&&schneidet(q.x+q.rx,q.y+q.ry,q.zx,q.zy,x,y,w,h))return false}return true}
function unsichtbar(q){return q.a<=0&&(q.fern>DRAUSSEN||q.eng)}
var BX=new Float64Array(64),BY=new Float64Array(64),HI=[];
function frei(x,y,w,h){for(var i=0;i<HI.length;i++){var o=HI[i];if(x<o[2]-.01&&x+w>o[0]+.01&&y<o[3]-.01&&y+h>o[1]+.01)return false}return true}
function gesicht(F,B,o){var z=F.kz,x=sx(F.K,B.hx),y=sy(F.K,B.hy),r=Math.max(5,9*z);o=o||[];o[0]=x-r-4;o[1]=y-4;o[2]=x+r+4;o[3]=y+Math.max(10,22*z)+4;return o}
function ort(F,B,nr,dt){var K=F.K,z=F.kz,k,i,r=B.rand,w=B.w+2*r,h=B.h+2*r;
 if(B.platz){if(!B.aus||B.sx==null){lies(F,B);var q0=B.platz({x:sx(K,B.hx),y:sy(K,B.hy),w:B.w,h:B.h,rand:r,cw:K.cw,ch:K.ch});if(q0){var qs=B.sx!=null&&dt?Math.hypot(q0.x-B.sx,q0.y-B.sy):0;if(qs>90&&!still()){B.a=0;B.hopp=140;M.spruenge++}else if(!B.stand&&(B.antritt=(B.antritt||0)+dt)<500){if(qs>1.5)B.a=0}else B.stand=true;/* SPR8: erst zeigen, wenn die Kamera beim Antritt fast steht, sonst liegt der Kasten kurz über Skip */B.sx=q0.x;B.sy=q0.y;B.ohne=!!q0.ohne;B.links=q0.links||0;B.rechts=q0.rechts||0}else if(B.sx==null){B.sx=RAUM;B.sy=RAUM}}hinstellen(B,B.sx,B.sy);o=B.hr||(B.hr=[0,0,0,0]);o[0]=B.sx-r-SPALT;o[1]=B.sy-r-SPALT;o[2]=o[0]+w+2*SPALT;o[3]=o[1]+h+2*SPALT;zipfel(F,B);return}
 // Regel 2: weich hinterher (in der Welt), an der Leine, in Ruhe genau am Platz
 if(still())k=1;else k=1-Math.exp(-dt/1000/FOLGE);B.wx+=(B.hx-B.wx)*k;B.wy+=(B.hy-B.wy)*k;var dx=(B.hx-B.wx)*z,dy=(B.hy-B.wy)*z,l=Math.hypot(dx,dy);if(l>LEINE){B.wx=B.hx-dx/l*LEINE/z;B.wy=B.hy-dy/l*LEINE/z}else if(l<.25){B.wx=B.hx;B.wy=B.hy}
 var px=sx(K,B.wx),py=sy(K,B.wy);
 if(B.neuTeil&&B.sx!=null){B.sx+=(B.wAlt-B.w)/2;B.sy+=B.hAlt-B.h}B.neuTeil=false;B.wAlt=B.w;B.hAlt=B.h;
 var neu=B.sx==null;if(neu){B.sx=-B.w/2;B.sy=B.unten?22*z+LUECKE:-B.h-LUECKE-3-(r>9?4:0)}
 // Hindernisse: ältere Blasen, alle sprechenden Gesichter, Bedienung
 HI.length=0;for(i=0;i<F.L.length;i++){var q=F.L[i];if(q!==B&&q.aus&&q.a>0&&q.hr&&B.ruf&&B.da){HI.push(q.hr);continue}if(!q.c||q.aus||q!==B&&unsichtbar(q))continue;if(i<nr&&q.x!=null){var o=q.hr;HI.push(o)}o=gesicht(F,q,q.ge||(q.ge=[]));if(q===B)o[3]+=LUECKE-6;HI.push(o)}
 for(i=0;i<F.hin.length;i++)HI.push(F.hin[i]);if(B.meiden){var me=B.meiden();for(i=0;me&&i<me.length;i++){o=me[i];HI.push([sx(K,o.x),sy(K,o.y),sx(K,o.x+o.w),sy(K,o.y+o.h)])}}if(F.alt)for(i=0;i<F.alt.length;i++){o=F.alt[i];HI.push([sx(K,o.x)-SPALT,sy(K,o.y)-SPALT,sx(K,o.x+o.w)+SPALT,sy(K,o.y+o.h)+SPALT])}
 var x0=RAUM,y0=RAUM,x1=K.cw-RAUM-w,y1=K.ch-RAUM-h,wx=klemm(px+B.sx-r,x0,x1),wy=klemm(py+B.sy-r,y0,y1),x=wx,y=wy;
 if(!frei(wx,wy,w,h)||B.ruf&&!gehtRuf(F,B,nr,wx,wy,w,h)){var nx=0,ny=0,best=1e9,ax=B.vx==null?wx:px+B.vx,ay=B.vy==null?wy:py+B.vy,gx=sx(K,B.hx),gy=sy(K,B.hy);BX[nx++]=wx;BY[ny++]=wy;if(neu){BX[nx++]=klemm(px-w*.24,x0,x1);BX[nx++]=klemm(px-w*.76,x0,x1)}else{BX[nx++]=klemm(ax,x0,x1);BY[ny++]=klemm(ay,y0,y1)}
  for(i=0;i<HI.length&&nx<62;i++){o=HI[i];BX[nx++]=klemm(o[0]-w,x0,x1);BX[nx++]=klemm(o[2],x0,x1);BY[ny++]=klemm(o[1]-h,y0,y1);BY[ny++]=klemm(o[3],y0,y1)}
  for(i=0;i<nx;i++)for(var j=0;j<ny;j++){var X=BX[i],Y=BY[j],c=Math.hypot(X-wx,Y-wy)+(neu?0:1.6*Math.hypot(X-ax,Y-ay));if(Y+h/2>gy!==B.unten)c+=neu?70:10;if(neu)c+=.5*Math.hypot(X+w/2-gx,0);if(c>=best||!frei(X,Y,w,h)||B.ruf&&!gehtRuf(F,B,nr,X,Y,w,h))continue;if(neu&&quert(X+w/2,Y+h,gx,gy,nr,F))c+=260;if(c<best){best=c;x=X;y=Y}}
  B.sx+=x-wx;B.sy+=y-wy;B.eng=best===1e9;      // Regel 6: die Ausweichstelle gilt weiter
 }else B.eng=false;
 if(B.ruf&&B.eng){neu=true;B.a=0;B.engBis=F.t+300;B.sx=B.sy=B.vx=B.vy=null}
 // langer Zipfel und Platz da: langsam wieder heran
 if(!neu&&dt&&!still()){var zx=-B.w/2,zy=B.unten?22*z+LUECKE:-B.h-LUECKE-3-(r>9?4:0),fx=B.sx-zx,fy=B.sy-zy,fl=Math.hypot(fx,fy);if(fl>55){var m=Math.min(fl-55,dt*.06),qx=klemm(px+B.sx-fx/fl*m-r,x0,x1),qy=klemm(py+B.sy-fy/fl*m-r,y0,y1);if(frei(qx,qy,w,h)&&(!B.ruf||gehtRuf(F,B,nr,qx,qy,w,h))){B.sx-=fx/fl*m;B.sy-=fy/fl*m;x=qx;y=qy}}}
 var vx=x-px,vy=y-py;if(!neu&&B.vx!=null&&B.a>.05&&Math.hypot(vx-B.vx,vy-B.vy)>26){var kx=Math.abs(F.kx-B.kx)+Math.abs(F.ky-B.ky)+Math.abs(F.kz-B.kz)*400;if(Math.hypot(vx-B.vx,vy-B.vy)>26+kx){B.a=0;B.hopp=140;M.spruenge++}}
 B.vx=vx;B.vy=vy;B.kx=F.kx;B.ky=F.ky;B.kz=F.kz;x+=r;y+=r;
 hinstellen(B,x,y);o=B.hr||(B.hr=[0,0,0,0]);o[0]=B.vx+px-SPALT;o[1]=B.vy+py-SPALT;o[2]=o[0]+w+2*SPALT;o[3]=o[1]+h+2*SPALT;
 zipfel(F,B)}
// Ruck beim Schreien: nur der Kasten, der Zipfel bleibt am Kopf (Regel 7 und 1)
function hinstellen(B,x,y){if(B.ton==='schrei'&&!still()&&!B.starr&&B.teil===0&&B.t-(B.sofort?B.ersch:0)<300){var i=Math.floor((B.t-(B.sofort?B.ersch:0))/60);x+=[-5,5,-3,3,-1][i]||0;y+=(B.platz?[-3,-4,-2,-2,-1]:[3,-4,-2,2,1])[i]||0}var d=B.dpr;B.x=Math.round(x*d)/d;B.y=Math.round(y*d)/d}
// kreuzt der Zipfel eine ältere Blase?
function quert(ax,ay,bx,by,nr,F){for(var i=0;i<nr;i++){var o=F.L[i].hr;if(!o||F.L[i].aus||unsichtbar(F.L[i]))continue;for(var k=1;k<8;k++){var x=ax+(bx-ax)*k/8,y=ay+(by-ay)*k/8;if(x>o[0]&&x<o[2]&&y>o[1]&&y<o[3])return true}}return false}
// Regel 1: Spitze am Rand des Kopfs, dort, wo der Kasten steht; nur 3 Punkte Luft
function zipfel(F,B){var K=F.K,z=F.kz,hx=sx(K,B.hx),hy=sy(K,B.hy),cy=hy+(B.kry==null?11*z:B.kry),rx=(B.krx==null?9*z:B.krx)+3,ry=(B.kry==null?11*z:B.kry)+3,q=ECK+9,wx,wy,s,un=cy-(B.y+B.h),ob=B.y-cy,li=B.x-hx,re=hx-(B.x+B.w),m=Math.max(un,ob,li,re);
 B.bogen=0;if(B.ohne){B.s=-1;B.rx=B.w/2;B.ry=B.h/2;B.zx=B.x+B.rx;B.zy=B.y+B.ry;return}
 s=un>=-2&&un>=m-14||un===m?0:ob===m?1:li===m?2:3;
 var weit=B.platz&&(hx<0||cy<0||hx>K.cw||cy>K.ch);if(weit)s=hx<0?2:hx>K.cw?3:s;
 if(s<2){wx=!s&&B.links+B.rechts?klemm(hx,B.x+Math.max(q,B.links),B.x+B.w-Math.max(q,B.rechts)):klemm(hx,B.x+q,B.x+B.w-q);wy=s?B.y:B.y+B.h}else{wx=s===2?B.x:B.x+B.w;wy=klemm(cy,B.y+Math.min(q,B.h/2),B.y+B.h-Math.min(q,B.h/2))}
 var dx=wx-hx,dy=wy-cy,n=Math.sqrt(dx*dx/(rx*rx)+dy*dy/(ry*ry))||1,tx=hx+dx/n,ty=cy+dy/n;
 if(s===1&&B.seitlich){B.bogen=1;wx=klemm(hx+B.seitlich*(19*z+9),B.x+q,B.x+B.w-q);tx=hx+B.seitlich*rx;ty=cy}
 // Sprecher außerhalb des Bildes: bis zum Rand in seine Richtung
 if(tx<1||ty<1||tx>K.cw-1||ty>K.ch-1){var u=1;if(tx<1)u=Math.min(u,(1-wx)/(tx-wx));if(tx>K.cw-1)u=Math.min(u,(K.cw-1-wx)/(tx-wx));if(ty<1)u=Math.min(u,(1-wy)/(ty-wy));if(ty>K.ch-1)u=Math.min(u,(K.ch-1-wy)/(ty-wy));u=u>0?u:0;tx=wx+(tx-wx)*u;ty=wy+(ty-wy)*u}
 if(weit){var wl=Math.hypot(tx-wx,ty-wy);if(wl>38){tx=wx+(tx-wx)*38/wl;ty=wy+(ty-wy)*38/wl}}
 B.s=s;B.rx=wx-B.x;B.ry=wy-B.y;B.zx=tx;B.zy=ty}

// ── Milchglas ──
// SPR8: Beim Wischen und Zoomen klebt das Glas eines Rufs am Kasten (es ist weich, man sieht es nicht) und wird erst neu gemalt, wenn die Kamera steht. Vorher kostete jedes Nachmalen mitten im Wischen
function haftet(F,B){return B.ruf&&B.glas&&B.gx!=null&&B.gx<=1&&B.gy<=1&&B.gx+B.gw>=B.w-1&&B.gy+B.gh>=B.h-1&&(B.haft||F.t-F.bew<160)}
function glasFaellig(F,B){var g=B.gr;if(!B.glas)return true;if(haftet(F,B)){if(F.t-F.bew<160)return false;return true}var alt=F.t-g.t,x=F.K,l=sx(x,g.x),t=sy(x,g.y),r=sx(x,g.x+g.w),u=sy(x,g.y+g.h),e=B.rand>9?B.rand-6:3;
 if(l>Math.min(B.x-e,B.zx-3)||t>Math.min(B.y-e,B.zy-3)||r<Math.max(B.x+B.w+e,B.zx+3)||u<Math.max(B.y+B.h+e,B.zy+3))return alt>(B.ruf?250:100);return !B.ruf&&F.t-F.bew>160&&alt>=500}
function nichts(){}
var GF=2.4,GV=2.2;
// nur = Zuruf (SPR3b): Rufer stehen weit auseinander, die Gegend aller wäre der halbe Markt. Jeder bekommt sein eigenes Stück, höchstens eines je Bild. Ein Ruf steht nur kurz: Sein Glas wird einmal gemalt und nur erneuert, wenn die Kamera es verlässt (höchstens viermal je Sekunde)
function glasNeu(F,ts,nur){var K=F.K,L4=F.L4,z=F.kz,m=F.t-F.bew<160?34:10,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,i,B,e,q;
 for(i=0;i<F.L.length;i++){B=F.L[i];if(!B.c||B.a<=0||nur&&B!==nur)continue;e=B.rand+m;q=B.gq||(B.gq=[0,0,0,0]);q[0]=Math.min(B.x-e,B.zx-12);q[1]=Math.min(B.y-e,B.zy-12);q[2]=Math.max(B.x+B.w+e,B.zx+12);q[3]=Math.max(B.y+B.h+e,B.zy+12);x0=Math.min(x0,q[0]);y0=Math.min(y0,q[1]);x1=Math.max(x1,q[2]);y1=Math.max(y1,q[3])}
 // Das Feld malt die Gegend aller Blasen noch einmal, einmal für alle und nur winzig. Aus der großen Leinwand kopieren wäre teurer: Der Browser müsste sie dafür jedes Mal fertig malen.
 GF=(x1-x0)*(y1-y0)>90000?3.2:2.4;var a=Math.ceil((x1-x0)/GF),b=Math.ceil((y1-y0)/GF),wx=(x0*K.dpr-K.ox)/K.s,wy=(y0*K.dpr-K.oy)/K.s,N=L4.nachtbild,n;if(!TMP)TMP=leinwand(170,120);if(TMP.width<a||TMP.height<b){TMP.width=Math.max(TMP.width,a);TMP.height=Math.max(TMP.height,b)}
 var g=TMP.getContext('2d');if(N){n=N(false);if(n)n=Object.assign({},n,{weich:true,schwenk:nichts});L4.nachtbild=function(){return n}}      // die Nacht nimmt, wie sie ist, ohne ihr Bild oder ihre Merker anzufassen
 try{L4.ausschnitt(g,{cam:{x:wx+a*GF/2/z,y:wy+b*GF/2/z,z:z/GF},bw:a,bh:b,dpr:1,t:ts/1000})}finally{if(N)L4.nachtbild=N}
 for(i=0;i<F.L.length;i++){B=F.L[i];if(!B.c||B.a<=0||nur&&B!==nur)continue;q=B.gq;var u=Math.floor((q[0]-x0)/GF),v=Math.floor((q[1]-y0)/GF),w=Math.min(a-u,Math.ceil((q[2]-q[0])/GF)+1),h=Math.min(b-v,Math.ceil((q[3]-q[1])/GF)+1),p=Math.ceil(w/GV),r=Math.ceil(h/GV);
  if(!B.glas){B.glas=leinwand(p+6,r+4);B.gr={n:0}}else if(B.glas.width<p||B.glas.height<r){B.glas.width=p+12;B.glas.height=r+8}
  g=B.glas.getContext('2d');g.globalCompositeOperation='copy';g.imageSmoothingEnabled=true;g.drawImage(TMP,u,v,w,h,0,0,p,r);g.globalCompositeOperation='source-over';g.fillStyle=B.toenung||TOENUNG;g.fillRect(0,0,p,r);
  var o=B.gr;o.x=wx+u*GF/z;o.y=wy+v*GF/z;o.w=w*GF/z;o.h=h*GF/z;o.p=p;o.r=r;o.t=F.t;o.n++;B.haft=false;o.mu=g.createPattern(B.glas,'no-repeat')}
 M.glas++}

// ── Umriss: Linie und Zipfel in einem Zug ──
function umriss(g,B,tx,ty){var W=B.w,H=B.h,q=Math.min(ECK,H/2-1),s=B.s,x=B.rx,y=B.ry,a=8;g.beginPath();
 function hin(x1,y1,x2,y2){if(B.bogen){var kx=x+(x-tx)*.35,ky=ty+(y-ty)*.3;g.lineTo(x1,y1);g.quadraticCurveTo(kx-3,ky,tx,ty);g.quadraticCurveTo(kx+3,ky,x2,y2);return}var mx=(x+tx)/2,my=(y+ty)/2,ux=(x1-x)*.5,uy=(y1-y)*.5;g.lineTo(x1,y1);g.quadraticCurveTo(mx+ux,my+uy,tx,ty);g.quadraticCurveTo(mx-ux*.4,my-uy*.4,x2,y2)}
 g.moveTo(q,1);if(s===1)hin(x-a,1,x+a,1);g.lineTo(W-q,1);g.quadraticCurveTo(W-1,1,W-1,q);if(s===3)hin(W-1,y-a,W-1,y+a);g.lineTo(W-1,H-q);g.quadraticCurveTo(W-1,H-1,W-q,H-1);if(s===0)hin(x+a,H-1,x-a,H-1);
 g.lineTo(q,H-1);g.quadraticCurveTo(1,H-1,1,H-q);if(s===2)hin(1,y+a,1,y-a);g.lineTo(1,q);g.quadraticCurveTo(1,1,q,1);g.closePath()}
// Schreien: Zacken in drei Fassungen, eine davon ist der Zipfel
function zacken(g,B,tx,ty,v){var s0=B.s,N=Math.max(18,Math.min(26,Math.round((B.w+B.h)/15))),cx=B.w/2,cy=B.h/2,i,P=B.zk&&B.zk[v];if(!B.zk||B.zkw!==B.w||B.zkh!==B.h){B.zk=[];B.zkw=B.w;B.zkh=B.h;B.zi=-1;for(var k=0;k<3;k++){var A=[];for(i=0;i<N*2;i++){var a=i/(N*2)*Math.PI*2+.04,c=Math.cos(a),s=Math.sin(a),e=Math.pow(Math.pow(Math.abs(c),3.4)+Math.pow(Math.abs(s),3.4),-1/3.4),o=i%2?10+rnd(i*3+k*17)*14:1;A.push(cx+c*(e*cx+o),cy+s*(e*cy+o))}B.zk.push(A)}P=B.zk[v]}
 // die Zacke, die dem Kopf am nächsten ist; sie wechselt erst, wenn eine andere deutlich besser liegt
 var R=B.zk[0],b=-1,bd=1e9,d;for(i=1;i<N*2;i+=2){d=Math.hypot(R[i*2]-B.rx,R[i*2+1]-B.ry);if(d<bd){bd=d;b=i}}if(B.zi>=0&&Math.hypot(R[B.zi*2]-B.rx,R[B.zi*2+1]-B.ry)<bd+7)b=B.zi;B.zi=b;if(s0<0)b=-1;
 g.beginPath();for(i=0;i<N*2;i++){var x=i===b?tx:P[i*2],y=i===b?ty:P[i*2+1];if(i)g.lineTo(x,y);else g.moveTo(x,y)}g.closePath()}

// ── Eine Blase malen: nur, wenn sich etwas geändert hat; sonst wird höchstens geschoben ──
function male(F,B){var d=B.dpr,T=B.T,c=B.c,ruhig=still()||B.starr,tx=B.zx-B.x,ty=B.zy-B.y,r=B.rand+4,l=Math.floor(Math.min(-r,tx-6)/8)*8,o=Math.floor(Math.min(-r,ty-6)/8)*8,re=Math.ceil(Math.max(B.w+r,tx+6)/8)*8,u=Math.ceil(Math.max(B.h+r,ty+6)/8)*8;
 // Leinwand wächst in Stufen mit dem Zipfel, schrumpft erst, wenn viel Luft ist
 var M0=B.m;if(!M0||l<M0[0]||o<M0[1]||re>M0[2]||u>M0[3]||(re-l)*(u-o)<.72*(M0[2]-M0[0])*(M0[3]-M0[1])){B.m=M0=[l,o,re,u];c.width=(re-l)*d;c.height=(u-o)*d;c.style.width=re-l+'px';c.style.height=u-o+'px';B.g=c.getContext('2d');B.frisch=true}
 var pos='translate('+(B.x+M0[0])+'px,'+(B.y+M0[1])+'px)';if(pos!==B.pos){B.pos=pos;c.style.transform=pos}var a=Math.round(B.a*50)/50;if(a!==B.av){B.av=a;c.style.opacity=a}
 var tief=B.voll?B.t-B.ersch:0,wild=T.fps&&!ruhig,ph=wild?Math.floor(F.t/1000*(B.ton==='schrei'&&tief>RUHE_NACH?7:T.fps)):0,z=B.ton==='schrei'&&wild&&tief<RUHE_NACH?Math.floor(F.t/90)%3:0,sink=B.ton==='sterbend'&&!ruhig&&tief>500?Math.floor((tief-500)/33):0;
 if(sink>130)sink=130;var laeuft=!B.voll&&!ruhig?B.t:-1;if(laeuft>=0){var n=0,imSchlag=false;for(var i=0;i<B.L.length;i++)if(B.L[i].t<=B.t){n++;if(B.t-B.L[i].t<T.sd)imSchlag=true}if(!imSchlag)laeuft=-2-n}
 // das Glas liegt fest in der Welt: verschiebt es sich gegen den Kasten, muss neu gemalt werden
 var K=F.K,G=B.gr,gx=0,gy=0,gw=0,gh=0;if(B.glas){gx=sx(K,G.x)-B.x;gy=sy(K,G.y)-B.y;gw=G.w*F.kz;gh=G.h*F.kz;if(B.z&&B.z[5]===G.n&&haftet(F,B)){B.haft=true;gx=B.gx;gy=B.gy;gw=B.gw;gh=B.gh}}
 // ganz neu nur, wenn sich Schrift, Glas oder Zacken ändern; geht der Sprecher, wird nur der Streifen mit dem Zipfel neu gemalt. Das Glas darf bis 5 Punkte nachhängen, es ist ohnehin weich
 var A=B.z||(B.z=new Float64Array(11)),gn=G?G.n:0,tr=tief>RUHE_NACH?1:0,gleich=!B.frisch&&A[0]===B.s&&A[1]===ph&&A[2]===z&&A[3]===sink&&A[4]===laeuft&&A[5]===gn&&A[6]===tr,zt=F.t-F.bew<160?.45:.25/* SPR8: der Kasten sitzt auf halben Punkten, darum ruckt der Zipfel beim Wischen um so viel hin und her */,zGleich=Math.abs(A[7]-tx)<zt&&Math.abs(A[8]-ty)<zt&&Math.abs(A[9]-B.rx)<zt&&Math.abs(A[10]-B.ry)<zt,g=B.g,nur=gleich&&(!G||Math.abs(gx-B.gx)+Math.abs(gy-B.gy)<5&&Math.abs(gw-B.gw)<4);
 if(nur&&zGleich)return;if(nur&&B.ton==='schrei')nur=false;M.gemalt++;A[7]=tx;A[8]=ty;A[9]=B.rx;A[10]=B.ry;g.setTransform(d,0,0,d,0,0);
 var s2=B.s,q0=s2<2?B.rx:B.ry,l0=Math.floor(Math.min(q0,s2<2?tx:ty)-13),l1=Math.ceil(Math.max(q0,s2<2?tx:ty)+13),v0=s2===0?B.h-4:s2===3?B.w-4:Math.floor((s2===1?ty:tx)-5),v1=s2===0?Math.ceil(ty+5):s2===3?Math.ceil(tx+5):4,sl=B.sl||(B.sl=[0,0,0,0]);
 if(nur){gx=B.gx;gy=B.gy;gw=B.gw;gh=B.gh;M.zipfel=(M.zipfel|0)+1;var a0=Math.min(l0,sl[0]),a1=Math.max(l1,sl[1]),b0=Math.min(v0,sl[2]),b1=Math.max(v1,sl[3]);g.save();g.beginPath();if(s2<2)g.rect(a0-M0[0],b0-M0[1],a1-a0,b1-b0);else g.rect(b0-M0[0],a0-M0[1],b1-b0,a1-a0);g.clip()}
 else{B.frisch=false;A[0]=B.s;A[1]=ph;A[2]=z;A[3]=sink;A[4]=laeuft;A[5]=gn;A[6]=tr;B.gx=gx;B.gy=gy;B.gw=gw;B.gh=gh}
 sl[0]=l0;sl[1]=l1;sl[2]=v0;sl[3]=v1;g.clearRect(0,0,M0[2]-M0[0],M0[3]-M0[1]);g.translate(-M0[0],-M0[1]);
 if(B.ton==='schrei')zacken(g,B,tx,ty,z);else umriss(g,B,tx,ty);
 if(G){MX.a=gw/G.p;MX.d=gh/G.r;MX.e=gx;MX.f=gy;G.mu.setTransform(MX);g.imageSmoothingEnabled=true;g.fillStyle=G.mu}else g.fillStyle=B.toenung||TOENUNG;g.fill();
 g.lineJoin=B.ton==='schrei'?'miter':'round';g.miterLimit=3;var fl=B.ton==='fluester';g.strokeStyle=fl?'rgba(26,15,7,.35)':SAUM;g.lineWidth=4.5;g.stroke();if(fl)g.setLineDash([5,4]);g.strokeStyle=LINIE;g.lineWidth=2;g.stroke();if(fl)g.setLineDash([]);
 if(API.marke){g.fillStyle='#00ffff';g.fillRect(tx-1,ty-1,2,2)}
 if(nur)g.restore();else schreibe(F,B,g,ruhig,wild,ph,tief,sink)}
function schreibe(F,B,g,ruhig,wild,ph,tief,sink){var T=B.T,d=B.dpr,A=B.blatt,L=B.b,c,q,ox=-B.m[0]*d,oy=-B.m[1]*d,ton=B.ton,i,fertig=B.voll||ruhig;
 g.setTransform(1,0,0,1,0,0);var gerade=true,amp=ton==='schrei'&&tief>RUHE_NACH?.4:1,zeit=F.t/1000;g.imageSmoothingEnabled=true;if(B.nb)g.drawImage(B.nb,Math.round(ox+(PX-3)*d),Math.round(oy+(PY-4)*d));
 for(i=0;i<L.length;i++){c=L[i];q=B.G[c.k];var alt=fertig?1e9:B.t-c.o.t;if(alt<0)continue;var dx=0,dy=0,w=0,s=1,al=1;
  if(alt<T.sd){var u=alt/T.sd,e=1-Math.pow(1-u,3);if(ton==='fluester'||ton==='sterbend'){al=e;dy=6*(1-e)*(ton==='fluester'?1:.5)}else{s=T.st+(1-T.st)*e*(1.12-.12*u);al=Math.min(1,.35+u*1.6)}}
  if(wild){if(ton==='schrei'||ton==='zorn'&&c.o.em){var j=ph*7+c.i*13;dx=(rnd(j)-.5)*3.4*amp;dy=(rnd(j+1)-.5)*3.2*amp;w=(rnd(j+2)-.5)*.14*amp}
   else if(ton==='angst'){j=ph*7+c.i*13;dx=(rnd(j)-.5)*1.5;dy=(rnd(j+1)-.5)*1.4}
   else if(ton==='singen')dy=Math.sin(zeit*4.19-c.i*.38)*3;
   else if(ton==='betrunken'){j=zeit*2.42-c.i*.5;dy=Math.sin(j)*2.5;w=Math.sin(j)*.165}}
  if(sink){var p=Math.max(0,Math.min(1,(sink*33-c.u*1300)/2600));p*=p;dy+=p*(3+c.u*7);w+=p*(rnd(c.i+1)*.28-.14);al*=1-p*c.u*.55}
  if(al!==1)g.globalAlpha=al;
  if(s===1&&!w){if(!gerade){g.setTransform(1,0,0,1,0,0);gerade=true}g.drawImage(A,q.x,q.y,q.w,q.h,Math.round(ox+(c.x-3+dx)*d),Math.round(oy+(c.y-3+dy)*d),q.w,q.h)}
  else{var ux=s*Math.cos(w),uy=s*Math.sin(w),mx=ox+(c.mx+(c.x+c.b/2-c.mx)*s+dx)*d,my=oy+(c.my+(c.y+c.gr/2-c.my)*s+dy)*d;gerade=false;g.setTransform(ux,uy,-uy,ux,mx,my);g.drawImage(A,q.x,q.y,q.w,q.h,-(c.b/2+3)*d,-(c.gr/2+3)*d,q.w,q.h)}
  if(al!==1)g.globalAlpha=1}}

// Zurufe: Die Szenen rechnen mit ms für den ganzen Satz. Er erscheint darin entsprechend schneller; reicht die Zeit zum Lesen nicht, bleibt der letzte Teil länger, bis die Szene ihn wegnimmt
function rufZeit(W,ton,ms){var l=lesezeit(W),ges=ms>0?+ms:l*1.4,s=W.length<=KURZ,e=s?0:erscheinen(W.map(function(x){return{s:x.s}}),ton),m=ges*(ton==='singen'?.7:.35),f=e>m?m/e:1;e*=f;return{sofort:s,eil:f,ersch:e,lese:Math.max(300,ges-e),mehr:ton==='singen'||!(ms>0)?0:Math.max(0,l-(ges-e))}}

// ── SPR7: Bühnen ohne Spielfeld ── tut so, als wäre die Leinwand ein Feld; gemalt wird auf ihr nichts
function flaeche(cv,o){o=o||{};var A={ohneGlas:true,ebene:o.ebene||0,hindernis:o.hindernis||'',toenung:o.toenung||'rgba(20,12,6,.66)',nachBild:null,_cv:function(){return cv&&cv.isConnected?cv:null},laeuft:function(){return cv.getClientRects().length>0},ausstehend:function(){return false},figuren:function(){return[]},
  bild:function(ts,K){if(A.nachBild)A.nachBild(ts,K)}};return A}
function rahmen(g,x,y,w,h,zx,zy,ton,dicke){var d=dicke||1,B={w:w/d,h:h/d,s:0,rx:klemm((zx-x)/d,ECK+9,w/d-ECK-9),ry:h/d,bogen:0},fl=ton==='fluester';g.save();g.translate(x,y);g.scale(d,d);umriss(g,B,(zx-x)/d,(zy-y)/d);g.fillStyle='rgba(20,12,6,.66)';g.fill();g.lineJoin='round';g.strokeStyle=SAUM;g.lineWidth=4.5;g.stroke();if(fl)g.setLineDash([5,4]);g.strokeStyle=LINIE;g.lineWidth=2;g.stroke();g.restore()}

// ── Schnittstelle ──
var API=root.L4BLASE={TON:Object.keys(TON),mess:M,marke:false,
 hindernis:'.l4u-feld>button,.l4rahmen>.awFight:not([hidden]),.khEtagen,.khsTafel,#vbMenuKnopf,#vbLudusKnopf:not([hidden]),#vbMenu:not([hidden]),#vbKarte:not([hidden]),.l4rahmen>.l4karte:not([hidden]),.lb2karte:not([hidden])',
 sag:function(wer,text,o){o=o||{};var U=root.L4U,wo=o.wo&&o.wo._cv?o.wo:U&&U.offen&&U.offen()&&U.instanz()||root.L4,F=feld(wo);if(!F||!text||wer==null)return null;var ziel=o.host||F.cv.parentNode;if(F.el.parentNode!==ziel||o.host&&o.vor&&F.el.nextSibling!==o.vor)ziel.insertBefore(F.el,o.host?o.vor||null:F.cv.nextSibling);
  for(var i=0;i<F.L.length;i++)if(F.L[i].wer===wer&&!F.L[i].aus)F.L[i].zu();      // wer neu ansetzt, bricht seinen alten Satz ab
  var tn=tonVon(String(text),o.ton),W=woerter(text,tn.w,tn.t).map(function(w,i){w.i=i;return w}),R=o.ruf?rufZeit(W,tn.t,o.ms):null,B={nr:++NR,wer:wer,ton:tn.t,T:TON[tn.t],woerter:W,zeichen:zeichen(W),ms:o.ms,msGes:R?R.lese:o.ms>0?+o.ms:lesezeit(W),ruf:!!R,geduld:o.geduld|0,eil:R?R.eil:1,mehr:R?R.mehr:0,sofort:!!R&&R.sofort,engBis:0,stumm:!!o.stumm,breit:o.breit||(R?RUFBREIT:0),name:o.name||'',platz:o.platz||null,fest:!!o.fest,seitlich:o.seitlich||0,weit:!!(R&&o.weit),unten:!!(R&&o.unten),meiden:R&&o.meiden||null,halt:!!(R&&o.halt),toenung:o.toenung||wo.toenung||'',teil:0,a:0,t:0,text:String(text).replace(/\*/g,'')};if(!W.length)return null;
  B.zu=function(){B.aus=true;if(!B.c)B.a=0};
  var h={get dauer(){return o.ms===0?Infinity:R?Math.round((still()?0:R.ersch)+R.lese+R.mehr):Math.round((still()?0:erscheinen(W.map(function(x){return{s:x.s}}),tn.t))+B.msGes)},get lebt(){return !B.tot&&!B.aus},get da(){return !!B.da},get redet(){return !B.tot&&!B.aus&&!!(B.mit||B.leer)},zu:B.zu,welt:function(){var K=F.K,r=B.hr;if(!K||!r||B.tot||B.aus||unsichtbar(B))return null;return{x:(r[0]*K.dpr-K.ox)/K.s,y:(r[1]*K.dpr-K.oy)/K.s,w:(r[2]-r[0])*K.dpr/K.s,h:(r[3]-r[1])*K.dpr/K.s}},
   fertig:function(){if(B.tot||B.aus)return false;B.getippt=true;if(B.mit){B.mit=false;B.lese=B.lese0}B.leer=false;if(!B.c){if(B.sofort)return false;B.sofort=true;return true}if(!B.voll){B.voll=true;B.t=B.ersch;return true}if(B.teil<B.teile.length-1){B.teil++;stelle(B);B.neuTeil=true;return true}return false}};
  F.L.push(B);M.blasen=F.L.length;if(!o.stumm&&!R)F.ruf.textContent=B.text;if(!F.raf&&!F.uhr)lauf(F);if(wo.neuZeichnen)wo.neuZeichnen();return h},
 mass:function(text,o){o=o||{};var tn=tonVon(String(text),o.ton),T=TON[tn.t],W=woerter(text,tn.w,tn.t),max=breiteMax(o.cw||390,tn.t,o.breit),P=teile(W,T,max),g=groessen(P,T,max,o.name);
  return{w:g.w,h:g.h,rand:T.rand||2,ton:tn.t,teile:P.length,dauer:Math.round((still()?0:P.reduce(function(s,L){return s+erscheinen(L.map(function(x){return{s:x.s}}),tn.t)},0))+lesezeit(W))}},
 bereit:function(){return schrift()},
 flaeche:flaeche,rahmen:rahmen,
 allesZu:function(wo){FELDER.slice().forEach(function(F){if(!wo||F.L4===wo)alleWeg(F)})},
 // Calm speech: Text steht sofort still (auch bei „Bewegung reduzieren“ im Gerät); Schalter im Menü ☰ unten
 ruhig:function(an){if(an!==undefined){STILL=!!an;try{root.localStorage.setItem('at3-calm-speech',an?'1':'0')}catch(e){}}return still()},
 speicher:function(){var b=0,z=function(c){if(c)b+=c.width*c.height*4};z(TMP);FELDER.forEach(function(F){F.L.forEach(function(B){z(B.c);z(B.blatt);z(B.glas);z(B.nb)})});return b},
 lage:function(){var a=[];FELDER.forEach(function(F){F.L.forEach(function(B){if(B.c)a.push({nr:B.nr,m:B.m&&[-B.m[0],-B.m[1]],ton:B.ton,text:B.text,x:B.x,y:B.y,w:B.w,h:B.h,rand:B.rand,a:B.a,aus:!!B.aus,ruf:B.ruf,rege:rege(B),starr:!!B.starr,voll:B.voll,mit:!!B.mit,wartet:!!B.leer,worte:gezeigt(B),teil:B.teil,teile:B.teile.length,zeilen:B.zeilen,zx:B.zx,zy:B.zy,seite:B.s,eng:!!B.eng,gesicht:gesicht(F,B),wer:B.wer,wo:F.L4,krx:B.krx,kry:B.kry,frei:!!B.platz,innen:B.b.reduce(function(r,c){return[Math.min(r[0],c.x),Math.min(r[1],c.y),Math.max(r[2],c.x+c.b),Math.max(r[3],c.y+c.gr)]},[1e9,1e9,-1e9,-1e9]),kasten:B.hr&&B.hr.slice(),buch:B.b.map(function(c){return c.x|0}).join()+';'+B.b.map(function(c){return c.y|0}).join()})})});return a}};
API.lage.von=function(c){for(var i=0;i<FELDER.length;i++)for(var j=0;j<FELDER[i].L.length;j++)if(FELDER[i].L[j].c===c)return FELDER[i].L[j].nr;return 0};      // für Tests: welche Blase zeigt diese Leinwand?
// SPR3a: Schalter „Calm speech“ im Menü ☰ (vollbild.js), gemerkt im Browser wie die Stimme
(function(){var k=/[?&]spr3a=0(?![0-9])/.test(root.location.search)?null:D.querySelector('#vbMenu .vbKnoepfe');if(!k)return;var b=D.createElement('button');b.id='sprRuhe';b.type='button';b.className='knopf klein';
 function t(){b.textContent='Calm speech: '+(STILL?'on':'off');b.setAttribute('aria-pressed',STILL?'true':'false')}b.onclick=function(){API.ruhig(!STILL);t()};t();k.appendChild(b)})();
})(typeof self!=='undefined'?self:this);
