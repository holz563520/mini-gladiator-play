// WAS DIE DATEI TUT: Phase TD „Lost & Found“ (TASCHENDIEB_FAHRPLAN.md, Schritt TD5): Der Griff. self.L4DIEBSZENEN zeigt genau das, was diebe.js (TD1) im Weltkern gebucht hat, und ändert daran nichts.
// · Ablauf: anschleichen (sobald der Griff feststeht, b: 0) → Trick, bis gebucht ist (b: 1) → Hand am Beutel → ok: weggehen, zählen · leer: Finger in den Mund · entwischt: THIEF!, Flucht, Versteck, der Bestohlene sucht ·
//   erwischt: THIEF!, Fang, Prügel mit den gebuchten Helfern, zum Medicus humpeln. Dort liegt er, weil krankenhaus.js ihm das Bett längst gegeben hat.
// · Nichts wird verraten: Vor b: 1 berührt niemand einen Beutel. Fällt der Griff im Weltkern weg, geht der Dieb einfach weiter.
// · Der Bestohlene ist immer der echte Besucher: Schaulustige leiht L4SCHAU, Kunden auf dem Heimweg leihen kunden.js und maler-kunden.js (leih). Ist er gerade nicht im Bild, kommt er als eigene Figur noch einmal vorbei (GAST).
//   Danach: Er merkt es erst nach einer Weile, holt sein Stück am Fundbüro ab (Finderlohn, sobald gebucht) und auf seiner Karte steht, was ihm fehlt (fehlt(nr), marktgast.js).
// · Mitten hineinschauen (laden, von unter Tage zurück): einstieg() rechnet aus Tick und Griff, wo die Szene gerade wäre. Zu Altes wird nicht nachgespielt.
// · Szenen sind kleine Abläufe (function*, yield = Sekunden) mit der Uhr von diebe.js (regie.takt), gelaufen wird mit dem Laufen von TD4.
// · Schnittstelle: spiele(griff) → true/false · laeuft() → Zahl der Szenen · beende() · fehlt(besuch) → Satz für die Karte · verlauf() → was wirklich zu sehen war (Test: Bild = Buchung).
// · Leistung: Haltungen einzeln und erst bei Bedarf; Schläger nur während der Prügelei. Ohne Griff nur ein Blick je Bild auf eine Liste.
// Nichts im Spielstand, kein Spielzufall. Notausschalter ?td5=0, ?td=0. Texte: sprache/diebe-en.json, Abschnitt td5. Test tests/at3-td5.cjs, Werkzeug tools/td-griff.cjs.
(function(root){
'use strict';
var TPS=20,EILE=66,GAST_V=46,TRICKS=['rempel','schuh','taube','umarmung','staub','schatten'],ALT=26;

// ══════ Rechnung (auch für Node) ══════
function trick(g){return TRICKS[(g.seed>>>0)%6]}
// Fluchtweg aus dem Griff: nach dem Laden derselbe. hof beginnt am Tor, rückwärts nur von drinnen
function flucht(g,drinnen){var s=(g.seed>>>0)>>>3,id=['markt','gasse','hof','markt','gasse','hof','mauer'][s%7];if(g.was==='erwischt'&&id==='mauer')id='hof';return{id:id,rueck:id==='hof'?!!drinnen:((s>>>4)&1)===1}}
// Wo ist die Szene, wenn man erst jetzt hinschaut? s = Sekunden seit der Buchung
function einstieg(g,tick,tempo){if(!g.b)return{st:'anschleichen',s:0};var s=(tick-g.t)/(TPS*(tempo||1));if(s<0)s=0;
 if(g.was==='ok'||g.was==='leer')return s<9?{st:'danach',s:s}:{st:'weg'};
 if(g.was==='entwischt')return s<5?{st:'ruf',s:s}:s<34?{st:'versteckt',s:s}:{st:'weg'};
 return s<5?{st:'ruf',s:s}:s<30?{st:'pruegel',s:s}:s<70?{st:'humpeln',s:s-30}:{st:'weg'}}
function fuell(s,w){return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function gross(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function klein(s){return s.charAt(0).toLowerCase()+s.slice(1)}
// Gegenstand im Satz: „a tooth“, „half a sausage“, „the last words…“
var OHNE=/^(a |half |someone|somebody|last words)/i;
function dingName(n){if(!n)return'';if(OHNE.test(n))return klein(n);return(/^[aeiou]/i.test(n)?'an ':'a ')+klein(n)}
// „Where is my …“
function mein(n){return klein(n).replace(/^(an? |someone’s |somebody else’s )/,'')}
function wasFehlt(g,X,namen){var L=[];if(g.gold)L.push(fuell(X.karte.g,{g:g.gold}));if(g.ding)L.push(dingName(namen(g.ding)));return L.join(X.karte.und)}
var RE={TRICKS:TRICKS,trick:trick,flucht:flucht,einstieg:einstieg,dingName:dingName,mein:mein,wasFehlt:wasFehlt,fuell:fuell,ALT:ALT};
if(typeof module!=='undefined'&&module.exports){module.exports=RE;return}

var L4=root.L4,D=root.document,T=root.L4DIEBE,LOC=root.location&&root.location.search||'';if(!L4||!T||!T.regie||!root.L4DIEBFIGUR||!root.L4FUND||/[?&]td5?=0(?![0-9])/.test(LOC))return;
var R=T.regie,F=root.L4DIEBFIGUR,P=R.P,MASS=L4.MASS,SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var X=null,DINGE=null,PROBE=null,S=[],GESEHEN={},ERST=true,STAPEL={},MERK={},LOHN={},VERLAUF=[],NR=0,ZN=77123,tQ=0;
var M={bereit:false,fehler:'',szenen:0,sprung:0,gast:0,ab:0,ms:0,max:0,n:0};
function zf(){ZN=(ZN*16807)%2147483647;return ZN/2147483647}      // nur Darstellung
function zw(a,b){return a+zf()*(b-a)}
function U(){return R.uhr()}
function fehl(e){M.fehler=String(e&&e.stack||e).slice(0,400);if(root.console)console.warn('TD5:',e)}
function kern(){if(PROBE)return PROBE.kern;var Q=root.AT3SPIEL;return Q&&Q.kern?Q.kern():null}
function uhr(){var K=kern(),Z=K&&K.zustand;return{tick:Z?Z.tick|0:0,tempo:Z&&Z.tempo!=null?Z.tempo:1}}
function meld(){var K=kern();return K&&K.zustand&&K.zustand.diebe||null}
function griff(nr){var d=meld(),G=d&&d.G||[];for(var i=G.length-1;i>=0;i--)if(G[i].nr===nr)return G[i];return null}
function name(d){return DINGE&&DINGE[d]?DINGE[d][0]:d}

// ══════ Sagen und Zeichen ══════
function imBild(x,y){return R.imBild({x:x,y:y})&&L4.kamera().z>=.5}
function text(k){var L=k.split('.').reduce(function(o,n){return o&&o[n]},X);return Array.isArray(L)?root.L4MARKT.stapel(STAPEL,k,L,zf):L||''}
// SPR3c: der Zipfel geht mit, auch wenn er wegläuft (dasselbe Objekt wie in diebe.js und schaulust.js)
function mund(o){return L4.sprecher?L4.sprecher(o.f||o,function(){return o.sicht===false?null:{x:o.x,y:o.y-(o.hoch||MASS+14)}}):undefined}
function sag(o,k,w,sek){if(!L4.zeige||!imBild(o.x,o.y))return false;return L4.zeige({x:Math.round(o.x),y:Math.round(o.y-(o.hoch||MASS+14))},gross(fuell(text(k),w)),{ms:(sek||2.8)*1000,breit:136,wer:mund(o)})}
// Kleines Zeichen über dem Kopf, damit man das Ergebnis ohne Text sieht: Münze, Ausrufezeichen, Mausefalle, Goldzahl
function zeichen(x,y,art,wort){if(!R.imBild({x:x,y:y}))return;var id='td5-zeichen-'+(++NR%6),t0=U(),c=null;x=Math.round(x);y=Math.round(y);
 if(wort){c=D.createElement('canvas');c.width=120;c.height=24;var q=c.getContext('2d');q.font='20px "AT3 Text",monospace';q.textAlign='center';q.textBaseline='top';q.fillStyle='#241608';[[58,2],[62,2],[60,0],[60,4]].forEach(function(o){q.fillText(wort,o[0],o[1])});q.fillStyle='#f0c94a';q.fillText(wort,60,2)}
 L4.leben({id:id,ebene:'oben',fps:15,rect:{x:x-32,y:y-34,w:64,h:44},male:function(g){var u=(U()-t0)/1.3;if(u<0||u>=1)return;var h=Math.round(u*12);g.globalAlpha=u>.7?(1-u)/.3:1;
  if(c)g.drawImage(c,x-30,y-14-h,60,12);
  else if(art==='ruf'){var z=Math.round(Math.sin(u*30)*(1-u)*2);B(g,x-3+z,y-26,6,14,'#22150c');B(g,x-2+z,y-25,4,12,'#e23b26');B(g,x-3+z,y-10,6,6,'#22150c');B(g,x-2+z,y-9,4,4,'#e23b26')}
  else if(art==='muenze'){var w=[3,2,1,2][Math.floor(u*16)%4];B(g,x-w-1,y-8-h,w*2+2,8,'#22150c');B(g,x-w,y-7-h,w*2,6,'#f0c64e');B(g,x-w,y-7-h,1,3,'#fff6d0');if(u<.5){B(g,x+6,y-12-h,1,3,'#fff6d0');B(g,x+5,y-11-h,3,1,'#fff6d0')}}
  else{B(g,x-6,y-9-h,12,6,'#22150c');B(g,x-5,y-8-h,10,4,'#a5793f');B(g,x-1,y-12-h,1,6,'#cfd4d6');B(g,x-1,y-12-h,6,1,'#cfd4d6')}g.globalAlpha=1}});
 S.push({ab:(function*(){yield 1.4;L4.entferne(id)})(),warte:0,akk:0,neben:1})}
function B(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}

// ══════ Der Bestohlene ══════ überall dasselbe: {f, x, y, li, setz(x, y, li, bild), weg(), da(), gib()}; Bilder 0–7 gehen, 8 stehen, 10 umschauen, 11–16 Gesten (nur Schaulustige)
function huelle(o,nr){var m=null;o.nr=nr;o.x0=o.x;o.y0=o.y;o.bild=8;
 var s=o.setz;o.setz=function(x,y,li,b){o.x=x;o.y=y;o.li=!!li;if(b!=null)o.bild=b;s(x,y,o.li,o.gest||o.bild<9?o.bild:8)};
 // Solange er als Verfolger läuft, malt ihn diebe.js. Die eigene Figur geht unsichtbar mit: Antippen und Karte finden ihn weiter
 o.weg=function(){if(m)return;m=o.f.male;o.f.male=function(){};o.f._td3=1};
 o.da=function(){if(!m)return;o.f.male=m;m=null;delete o.f._td3};
 var g=o.gib;o.gib=function(){if(o.frei)return;o.frei=1;o.da();g()};return o}
function leihe(nr){var N=root.L4SCHAU,f=N&&N.nimm(nr),o;
 if(f)return huelle({art:'schau',f:f,gest:1,x:f.x,y:f.fy,li:!!f.dir,setz:function(x,y,li,b){f.x=Math.round(x);f.y=f.fy=Math.round(y);f.dir=li?1:0;f.col=b},gib:function(){N.gib(nr)}},nr);
 o=root.AT3KUNDEN&&AT3KUNDEN.leih&&AT3KUNDEN.leih(nr);if(!o&&root.L4MALERKUNDEN&&L4MALERKUNDEN.leih)o=L4MALERKUNDEN.leih(nr);if(!o)return null;o.art='kunde';return huelle(o,nr)}
function wo(nr){var N=root.L4SCHAU,L=N?N.leute():[],i;for(i=0;i<L.length;i++)if(L[i].nr===nr)return{x:L[i].x,y:L[i].y,li:L[i].figur&&L[i].figur.dir===1};
 var K=root.AT3KUNDEN,q=K&&K.leute?K.leute().filter(function(q){return q.k.mr===nr&&q.fig})[0]:null;if(q)return{x:q.x,y:q.fy,li:!!q.dir};var a=root.L4MALERKUNDEN&&L4MALERKUNDEN.steht&&L4MALERKUNDEN.steht(nr);return a?{x:a.x,y:a.fy}:null}
function kunde(g){return{nr:g.besuch,mr:g.besuch,heim:g.ort,pid:g.person,name:g.name,art:'bauer',ort:'',kauft:[],um:0}}
function person(g){return(PROBE&&PROBE.person?Promise.resolve(PROBE.person(g)):root.AT3KUNDEN&&AT3KUNDEN.personVon?AT3KUNDEN.personVon(kunde(g)):Promise.reject(Error('no visitor')))}
// Er ist da, aber gerade nicht zu sehen: kommt als eigene Figur die Straße herauf
function gast(g){M.gast++;var o={b:null,x:806,y:2030,li:false,col:8},id='td5-gast-'+g.nr;var f=o.f=L4.figur({id:id,x:806,y:2030,fy:2030,bw:36,bh:90,tw:15,th:60,male:function(c){var b=o.b;if(b)c.drawImage(b.bild,o.col*b.cw,(o.li?1:0)*b.ch,b.cw,b.ch,f.x-b.ax,f.fy-b.ay,b.cw,b.ch);else B(c,f.x-9,f.fy-2,18,3,'rgba(20,16,10,.25)')},
  tippen:function(){var G=root.AT3MARKTGAST;return G&&G.an&&G.an()?G.karte({sw:1,nr:g.besuch,k:g.ort,pid:g.person,name:g.name}):null}});
 if(root.AT3KUNDEN&&AT3KUNDEN.streifen)AT3KUNDEN.streifen(kunde(g),null).then(function(b){o.b=b;L4.neuZeichnen()},fehl);
 o.setz=function(x,y,li,b){f.x=Math.round(x);f.y=f.fy=Math.round(y);o.li=li;o.col=b};o.gib=function(){L4.entferne(id)};o.art='gast';return huelle(o,g.besuch)}
// Gehen mit Ausweichen (Laufen aus TD4), true = angekommen
function* gehe(V,x,y,soll,nahe){var p=R.roh(V.x,V.y,{fig:V.f,eile:1,tempo:1}),t=0,dt=0;R.geh(p,x,y,{soll:soll||GAST_V,nahe:nahe||6});while(!p.da&&t<60){dt=yield 0;t+=dt;for(var r=dt;r>1e-6;r-=.05)R.laufe(p,Math.min(.05,r));V.setz(p.x,p.y,p.li,p.v>2?Math.floor(p.weg/4.2)&7:8)}V.setz(V.x,V.y,V.li,8);return Math.hypot(V.x-x,V.y-y)<(nahe||6)+30}
var ZORN=[13,12,11,12,13,16];
// Zurück ins eigene Leben: aus dem Hof erst durchs Tor; Kunden gehen genau dorthin, wo ihr Weg weitergeht
function* heim(V,nurGib){V.da();if(!nurGib){if(V.art==='kunde')yield* gehe(V,V.x0,V.y0);else if(V.art==='gast')yield* gehe(V,738,2030);else if(V.y<1440)yield* gehe(V,804,1470)}if(V.art==='kunde')V.setz(V.x0,V.y0,V.li,8);V.gib()}
function nebenher(ab){S.push({ab:ab,warte:0,akk:0,neben:1})}

// ══════ Schläger ══════ echte Leute, Figur aus KK.verfolgerbild
function schlaeger(z,e,g,x,y,li,stock,nur){var a={x:x,y:y,li:li,h:nur[0],t0:U(),b:null,aus:false},id='td5-schlag-'+(++NR);a.f=L4.figur({id:id,x:Math.round(x),y:Math.round(y),fy:Math.round(y),bw:64,bh:84,male:function(c){if(a.b)F.male(c,a.b,a.h,F.bildVon(a.h,(U()-a.t0)*1000,null,true),a.x,a.y,a.li)}});
 a.tut=function(h){if(a.h!==h){a.h=h;a.t0=U()}};a.weg=function(){if(a.aus)return;a.aus=true;L4.entferne(id);if(a.b)F.frei(a.b);a.b=null};
 a.da=root.L4MARKT.werk.frage('verfolgerbild',{id:id,g:e.g,leute:e.leute,stock:stock?1:0,nur:nur}).then(function(r){var b=r&&r.bilder&&r.bilder[0];if(!b)return;if(a.aus)F.frei(b);else a.b=b},fehl);z.push(a);return a}
// Staubwolke: Fäuste, Sterne, eine Sandale fliegt heraus
function wolke(x,y){var id='td5-flug-wolke-'+(++NR),t0=U();x=Math.round(x);y=Math.round(y);L4.figur({id:id,x:x,y:y+3,fy:y+3,bw:116,bh:108,male:function(g){var t=U()-t0,k=Math.min(1,t*4),n=Math.floor(t*9),i,a,r,q;
  for(i=0;i<11;i++){a=i*2.4+n*.7;r=(9+((i*7+n*5)%8))*k;q=(i%3?20:9)*k;kreis(g,x+Math.cos(a)*q*1.5,y-20+Math.sin(a)*q,r+1,'#8d6d42')}
  for(i=0;i<11;i++){a=i*2.4+n*.7;r=(9+((i*7+n*5)%8))*k;q=(i%3?20:9)*k;kreis(g,x+Math.cos(a)*q*1.5,y-20+Math.sin(a)*q,r,i%2?'#d9bd84':'#cbab70');kreis(g,x+Math.cos(a)*q*1.5-r*.25,y-22+Math.sin(a)*q-r*.25,r*.45,'#ecd9a8')}
  for(i=0;i<3;i++){a=n*1.9+i*2.1;q=30+(n+i)%3*4;var fx=Math.round(x+Math.cos(a)*q),fy=Math.round(y-22+Math.sin(a)*q*.7);if((n+i)%3){var li=fx<x?-1:1;B(g,fx-6,fy-4,12,9,'#22150c');B(g,li>0?fx-11:fx+5,fy-2,6,6,'#22150c');B(g,li>0?fx-11:fx+5,fy-1,6,4,'#c08a5c');B(g,fx-5,fy-3,10,7,'#d39a6a');B(g,fx-5,fy-3,10,1,'#ecc09a');[-3,0,3].forEach(function(o){B(g,li>0?fx+1:fx-5,fy+o-(o<0?-1:0),4,1,'#8d5a38')});B(g,fx-3*li-1,fy,3,3,'#b57a4c')}else{B(g,fx-1,fy-5,2,10,'#f0c64e');B(g,fx-5,fy-1,10,2,'#f0c64e');B(g,fx-1,fy-1,2,2,'#fff6d0')}}
  var u=(t-1)/.9;if(u>0&&u<1){var sx=Math.round(x+u*50),sy=Math.round(y-34-Math.sin(u*Math.PI)*34+u*30);g.save();g.translate(sx,sy);g.rotate(u*9);B(g,-6,-2,12,5,'#22150c');B(g,-5,-1,10,3,'#8a5a30');B(g,-1,-4,2,4,'#5d3a1e');g.restore()}}});return function(){L4.entferne(id)}}
function kreis(g,x,y,r,c){x=Math.round(x);y=Math.round(y);r=Math.max(1,Math.round(r));g.fillStyle=c;g.fillRect(x-r,y-Math.round(r*.45),2*r,Math.round(r*.9));g.fillRect(x-Math.round(r*.75),y-Math.round(r*.75),Math.round(r*1.5),Math.round(r*1.5));g.fillRect(x-Math.round(r*.45),y-r,Math.round(r*.9),2*r)}

// ══════ Szene ══════
function neu(g,ab){var z={g:g,nr:g.nr,platz:g.platz,p:null,V:null,A:[],wolke:null,H:[],sah:{nr:g.nr,besuch:g.besuch,kontakt:0,gold:0,ding:null,ruf:0,flucht:'',versteck:null,gefangen:0,schlaeger:0,medicus:0,fertig:''},warte:0,akk:0,jagd:null};z.ab=ab(z);S.push(z);M.szenen++;VERLAUF.push(z.sah);if(VERLAUF.length>400)VERLAUF.shift();return z}
function nimmDieb(z){var g=z.g,p=P[z.platz];if(!p||p.pid!==g.pid)return false;if(p.jagd)T.frei(z.platz);if(!T.nimm(z.platz,g.nr))return false;z.p=p;p.halte=1;p.tut='szene';return true}
function wartet(z){return function(){var g=griff(z.nr);if(g)z.g=g;return !!g}}
// Speicher: was gerade niemand braucht, wird gleich freigegeben (zwei Säcke mit allen Haltungen wären zu viel)
function leicht(q){if(!q||q.drin||q.jagd||q.leihe&&q.fest===0&&q.tut!=='szene')return;R.leg(q,['schleichen','greifen','zaehlen','ueben','rennen','rutschen','verstecken','geschlagen','liegen','humpeln'].filter(function(h){return h!==q.tat&&h!==q.gang}))}
function gibDieb(z){var p=z.p;if(!p||z.zurueck)return;z.zurueck=1;p.halte=0;p.fest=0;p.aus=null;if(P[z.platz]===p&&p.leihe){T.frei(z.platz);leicht(p)}}
function auf(z){if(z.jagd)z.jagd.beende();z.jagd=null;z.A.forEach(function(a){a.weg()});z.A.length=0;if(z.wolke)z.wolke();z.wolke=null;z.H.forEach(function(h){h.gib()});z.H.length=0;if(z.V&&!z.V.frei){if(z.V.art==='kunde')z.V.setz(z.V.x0,z.V.y0,z.V.li,8);z.V.gib()}gibDieb(z)}
function tat(p,h,aus){p.aus=aus||null;p.tat='';R.tat(p,h)}
// feste Bewegung (nah am Opfer, wo das Ausweichen stören würde)
function* schub(p,x,y,v,gang){p.fest=1;p.W=null;p.gang=gang||'schleichen';var d,dt=0;while((d=Math.hypot(x-p.x,y-p.y))>.6){var s=Math.min(d,v*dt);p.x+=(x-p.x)/d*s;p.y+=(y-p.y)/d*s;p.weg+=s;p.v=v;dt=yield 0}p.x=x;p.y=y;p.v=0;p.gang='gehen'}
function* hin(p,x,y,o,max){p.fest=0;R.geh(p,x,y,o);var t=0;while(!p.da&&t<(max||60))t+=yield 0;p.W=null;p.da=true;p.v=0;p.fliegend=0;return Math.hypot(p.x-x,p.y-y)<30}
function* laden(p,H,max){var da=0,t=0;R.hole(p,H).then(function(){da=1},function(){da=1});while(!(da&&H.every(function(h){return p.b&&p.b.halt[h]}))&&t<(max||12)){if(da)R.hole(p,H).then(function(){da=1},function(){da=1});t+=yield .05}}

// Anschleichen: ihm nach, bis er in Reichweite ist, dann ausleihen. false = der Griff ist weggefallen
function* anschleichen(z){var p=z.p,da=wartet(z),t=0,alt=-9,fehltT=0,v,d,nr=z.g.besuch;
 for(;;){if(!da())return false;if(root.L4SCHAU)L4SCHAU.hole(nr);v=wo(nr);
  if(!v){if(!fehltT&&Math.hypot(p.x-764,p.y-1730)>60)R.geh(p,764,1730,{soll:EILE,nahe:20});var w=yield .2;fehltT+=w;t+=w;      // noch hinter der Biegung: schon einmal hingehen
   if(fehltT>(z.g.b?2:7)){z.V=gast(z.g);v=z.V;var zx=R.imBild({x:806,y:2030})?0:1;if(zx)z.V.setz(804,1850,false,8);yield* gehe(z.V,790,1720);break}continue}
  d=Math.hypot(v.x-p.x,v.y-p.y);
  if(d<76&&(z.V=leihe(nr)))break;
  // Schaut gerade niemand hin, ist er schon da
  if(d>260&&!R.imBild(p)&&!R.imBild(v)){var pl=null;[[-90,10],[90,10],[-60,40],[60,40],[0,60],[-120,0],[120,0]].some(function(o){if(R.frei(v.x+o[0],v.y+o[1])&&R.linie(v.x+o[0],v.y+o[1],v.x,v.y)){pl=o;return true}return false});if(pl){p.x=v.x+pl[0];p.y=v.y+pl[1];p.W=null;M.sprung++}}
  if(U()-alt>(d>300?1.4:.5)||p.da){alt=U();R.geh(p,v.x+(v.li?30:-30),v.y+4,{soll:d>150?EILE:44,nahe:8,gang:d<130&&p.b&&p.b.halt.schleichen?'schleichen':'gehen'})}
  if(t>55){z.V=leihe(nr);if(z.V)break;if(t>75){z.V=gast(z.g);z.V.setz(p.x+60,p.y,false,8);break}}
  t+=yield .05}
 var V=z.V;V.setz(V.x,V.y,V.li,8);yield* laden(p,['schleichen','greifen','zaehlen']);
 // Seite: am liebsten von hinten
 var a=p.b&&p.b.halt.greifen&&p.b.halt.greifen.abst||16,h=V.li?1:-1,s=[h,-h].filter(function(s){return R.frei(V.x+s*(a+22),V.y+2)&&R.linie(V.x+s*(a+22),V.y+2,V.x+s*a,V.y+2)})[0]||h;z.s=s;z.zx=V.x+s*a;z.zy=V.y+1;
 if(Math.hypot(p.x-(V.x+s*(a+24)),p.y-V.y-2)>14)yield* hin(p,V.x+s*(a+24),V.y+2,{soll:44,nahe:5,gang:'schleichen'},7);
 // kam er nicht um die Leute herum, geht er das letzte Stück geradewegs
 if(Math.hypot(p.x-z.zx,p.y-z.zy)>70&&!R.imBild(p)){p.x=z.zx+s*24;p.y=z.zy}
 p.fest=1;p.li=s>0;return true}

// Der Trick: ein Vorwand, bis der Weltkern gebucht hat. true = gebucht
function* vorwand(z){var p=z.p,V=z.V,art=trick(z.g),da=wartet(z),t=0,s=z.s,n=0;
 if(art==='schuh'){yield* laden(p,['verstecken'],3);yield* schub(p,z.zx+s*9,z.zy,40);p.li=s>0;tat(p,'verstecken');sag(p,'trick.schuh');yield 2}
 else if(art==='rempel'){sag(p,'trick.rempel');yield* schub(p,z.zx,z.zy,70,'gehen');for(var i=0;i<3;i++){V.setz(V.x-s*1.5,V.y,V.li,8);yield .06}V.setz(V.x+s*4.5,V.y,s<0,10);yield .5}
 else if(art==='taube'){tat(p,'stehen');sag(p,'trick.taube');yield .8;V.setz(V.x,V.y,s>0?true:false,10);yield 1.3}
 else if(art==='umarmung'){sag(p,'trick.umarmung');V.setz(V.x,V.y,s<0,10);yield 1;V.setz(V.x,V.y,s<0,15);yield 1.1;V.setz(V.x,V.y,s<0,11)}
 else if(art==='staub'){yield* laden(p,['ueben'],3);sag(p,'trick.staub');yield* schub(p,z.zx+s*4,z.zy,40);tat(p,'ueben');V.setz(V.x,V.y,s<0,10);yield 2.2}
 else{tat(p,'stehen');sag(p,'trick.schatten',null,2);yield .7}
 while(da()&&!z.g.b){t+=yield .1;if(t>2.6+n*7){n++;tat(p,'stehen');p.li=n%2?s<0:s>0;if(n===1)sag(p,'warten');V.setz(V.x,V.y,V.li,n%2?10:8)}}
 if(!da())return false;p.li=s>0;yield* schub(p,z.zx,z.zy,34);p.li=s>0;return true}

// Die Hand am Beutel. Erst jetzt ist gebucht, erst jetzt berührt er ihn
function* zugriff(z){var p=z.p,g=z.g,V=z.V,h=p.b&&p.b.halt.greifen;p.fest=1;p.x=z.zx;p.y=z.zy;p.li=z.s>0;tat(p,'greifen',g.was==='ok'?'ok':'leer');yield .96;z.sah.kontakt=Math.round(Math.abs(p.x-V.x));if(h&&Math.abs(Math.abs(p.x-V.x)-(h.abst||16))>3)M.fehler='contact '+p.x+' '+V.x;
 if(g.was==='ok'){zeichen(V.x+z.s*6,V.y-20,'muenze');yield 1}else if(g.was==='leer')yield .9;else yield .12}

function* beutezeigen(z){var p=z.p,g=z.g;tat(p,'zaehlen');yield .5;if(g.gold){zeichen(p.x,p.y-MASS-2,'','+'+g.gold);z.sah.gold=g.gold}if(g.ding)z.sah.ding=g.ding;
 sag(p,g.gold&&g.ding?'beute':g.gold?'gold':'ding',{g:g.gold,ding:dingName(g.ding&&name(g.ding))},4);yield 4}
// Ein Stück weg, möglichst hinter dem nächsten Karren oder Stand
function* wegschlendern(p,V){var b=null,bw=1e9,i,a,x,y;for(i=0;i<16;i++){a=i/16*Math.PI*2;[110,160].forEach(function(r){x=p.x+Math.cos(a)*r;y=p.y+Math.sin(a)*r*.8;if(!R.frei(x,y)||!R.linie(p.x,p.y,x,y)||!R.leerDort(x,y,p))return;var w=zf()*60-Math.hypot(x-V.x,y-V.y)*.5+(R.imBild({x:x,y:y})?0:80);if(w<bw){bw=w;b=[x,y]}})}
 p.fest=0;p.aus=null;R.tat(p,'stehen');if(b)yield* hin(p,b[0],b[1],{soll:34,nahe:6},9)}
function* danach(z){var p=z.p,V=z.V,g=z.g;if(V){V.setz(V.x,V.y,V.li,8);z.V=null;nebenher(heim(V,V.art!=='gast'));yield* wegschlendern(p,V)}
 if(g.was==='ok'){MERK[g.besuch]={nr:g.nr,ab:U()+zw(26,50),z:0};yield* beutezeigen(z);z.sah.fertig='ok'}
 else{p.fest=1;zeichen(p.x+(p.li?-8:8),p.y-MASS,'falle');tat(p,'greifen','leer');p.hT=U()-1.36;sag(p,'leer',null,3.2);yield 2.6;z.sah.fertig='leer'}}

// Umstehende drehen sich um (geliehen, höchstens vier) und rufen etwas
function gaffer(z,x,y){var N=root.L4SCHAU;if(!N)return;var L=N.leute().filter(function(v){return v.tut!=='leih'&&v.nr!==z.g.besuch&&Math.hypot(v.x-x,v.y-y)<230}).sort(function(a,b){return Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)}).slice(0,4);
 L.forEach(function(v,i){var W=leihe(v.nr);if(!W)return;nebenher((function*(){var t=0,b=[13,11,16,12,10];yield .25+i*.2;if(i<2)sag(W,'gaffer',null,2.6);while(t<4.5){var p=z.p;W.setz(W.x,W.y,p&&p.x<W.x,b[(i+Math.floor(t*3))%5]);t+=yield .15}W.gib()})())})}
// THIEF!
function* ruf(z){var p=z.p,V=z.V,s=z.s;p.fest=1;p.li=s>0;V.setz(V.x,V.y,s<0,16);zeichen(V.x-s*20,V.y-MASS+22,'ruf');sag(V,'dieb',null,1.5);z.sah.ruf=1;tat(p,'stehen');leicht(p);leicht(P[1-z.platz]);R.hole(p,['rennen','rutschen'].concat(z.g.was==='erwischt'?['geschlagen']:['verstecken']));gaffer(z,V.x,V.y);
 var t=0,n=0;while(t<2.7){if(t>1.5&&!n){n=1;sag(p,'ertappt',null,1.5)}V.setz(V.x,V.y,s<0,ZORN[Math.floor(t*5)%6]);t+=yield .1}}
// Flucht mit dem Bestohlenen hinterher. fang = er wird eingeholt
function* rennt(z,fang){var p=z.p,V=z.V,g=z.g,e=null,q=null,t=0,w=flucht(g,p.y<1300),J=[z.platz];person(g).then(function(r){e=r},function(x){e=0;fehl(x)});while(e===null&&t<8)t+=yield .05;if(e)J.push({id:'opfer-'+g.nr,g:e.g,leute:e.leute,stock:g.seed%3===0?1:0,x:V.x,y:V.y});z.e=e;
 p.fest=0;p.aus=null;var o={id:w.id,rueck:w.rueck,ende:fang?'fang':'versteck',danach:'bleibt'},j=z.jagd=T.renne(J,o),lief=0,b=0;z.sah.flucht=w.id;j.bereit.then(function(){b=1});j.fertig.then(function(r){q=r});t=0;
 while(!q&&t<130){t+=yield 0;var f=j.verfolger()[0];if(b&&!lief&&f&&f.x>-900){lief=1;V.weg()}if(lief&&f)V.setz(f.x,f.fy==null?f.y:f.fy,V.li,8)}
 // Kein Versteck erreicht (Gedränge): gleich noch einmal zum nächsten freien
 if(!q){q={was:'frei',dieb:{x:p.x,y:p.y},jaeger:[]}}
 return q}
function* entwischt(z){var p=z.p,V=z.V,q=yield* rennt(z,false),n=0;
 while(q.was!=='versteckt'&&n++<2){var a=q.jaeger[0];z.jagd.beende();z.jagd=null;if(a)V.setz(a.x,a.y,V.li,8);V.da();if(!T.nimm(z.platz,z.nr))break;p.fest=0;
  var v=root.L4FUND.verstecke.filter(function(v){return v.frei()}).sort(function(a,b){return Math.hypot(a.vor.x-p.x,a.vor.y-p.y)-Math.hypot(b.vor.x-p.x,b.vor.y-p.y)})[n>1?1:0];if(!v)break;q=null;var j=z.jagd=T.renne([z.platz],{punkte:[[v.vor.x,v.vor.y]],versteck:v.id,danach:'bleibt'});j.fertig.then(function(r){q=r});var t=0;while(!q&&t<40)t+=yield .1;if(!q)q={was:'frei',jaeger:[]}}
 z.sah.versteck=q.versteck||null;yield* suche(z,q)}
// Er ist im Versteck, der Bestohlene gibt auf und geht
function* suche(z,q){var a=q.jaeger[0],V=z.V;if(V){if(a)V.setz(a.x,a.y,V.li,8);if(z.jagd)z.jagd.verfolger().slice().forEach(function(f){L4.entferne(f.id)});V.da();sag(V,'zurueck',null,2.6);yield 1.6;z.V=null;nebenher(heim(V))}
 yield 3.5;if(z.jagd)z.jagd.beende();z.jagd=null;if(T.nimm(z.platz,z.nr)){tat(z.p,'stehen');yield .9;z.p.li=!z.p.li;sag(z.p,'sicher',null,3);yield 1.6}z.sah.fertig='entwischt'}

// Prügel: erst Fäuste, dann eine Staubwolke, dann liegt er. Wer gebucht ist (helfer), stellt sich an und tritt höflich mit
function* pruegel(z,kurz){var p=z.p,V=z.V,g=z.g,A=z.A,t=0,s,a,H=[];p.fest=1;p.v=0;p.W=null;p.aus=null;s=V&&V.x<p.x?-1:1;if(!R.frei(p.x+s*28,p.y))s=-s;p.li=s<0;tat(p,'geschlagen');z.sah.gefangen=1;R.hole(p,['geschlagen']);
 if(z.e===undefined){z.e=null;person(g).then(function(r){z.e=r},function(){z.e=0});while(z.e===null&&t<8)t+=yield .05}
 if(z.e){a=schlaeger(A,z.e,g,p.x+s*27,p.y-1,s>0,g.seed%3===0,['schlagen','treten','drohen']);t=0;while(!a.b&&t<6)t+=yield .05;if(V){V.setz(a.x,a.y,s>0,8);V.weg()}if(z.jagd)z.jagd.verfolger().slice().forEach(function(f){L4.entferne(f.id)})}
 if(z.jagd){z.jagd.beende();z.jagd=null;T.nimm(z.platz,z.nr);p.fest=1;p.li=s<0;tat(p,'geschlagen')}
 R.leg(p,['rennen','rutschen']);z.sah.schlaeger=A.length;var stand={x:p.x+s*27,y:p.y,hoch:MASS+16},redeT=0,rede=function(o,k,sek){redeT=U()+sek;sag(o,k,null,sek)};
 (g.helfer||[]).slice(0,2).forEach(function(nr,i){var v=wo(nr);if(!v||Math.hypot(v.x-p.x,v.y-p.y)>620)return;var W=leihe(nr);if(!W)return;z.H.push(W);var e=null;H.push(W);
  nebenher((function*(){var x=p.x-s*(24+i*25),y=p.y+3+i*2;if(!R.frei(x,y)){x=p.x+s*(54+i*25);if(!R.frei(x,y))return}person({besuch:nr,nr:nr,ort:W.ort||0,person:W.pid||0,name:'',seed:nr}).then(function(r){e=r},function(){e=0});
   yield* gehe(W,x,y,84,5);if(W.frei||!z.p||z.zurueck)return;W.setz(x,y,x>p.x,8);for(var n=0;U()<redeT&&n<25;n++)yield .1;if(U()>=redeT&&!z.ausgeteilt)rede(W,'schlange',2);while(e===null)yield .1;if(!e||W.frei||z.ausgeteilt)return;var k=schlaeger(A,e,g,x,y,x>p.x,0,['treten','drohen']),t=0;while(!k.b&&t<6)t+=yield .05;if(k.aus||W.frei)return;W.weg();z.sah.schlaeger++;while(!k.aus)yield .3;W.da()})())});
 rede(stand,'pruegel',1.5);if(a)a.tut('schlagen');yield 1.5;rede({x:p.x,y:p.y,hoch:MASS-4},'au',2);yield kurz?.4:1.2;
 z.wolke=wolke(p.x+s*13,p.y);yield 2;rede(stand,'pruegel',2);yield kurz?.6:1.4;yield* laden(p,['liegen'],6);z.wolke();z.wolke=null;tat(p,'liegen','windet');if(a)a.tut('treten');A.forEach(function(k){if(k!==a)k.tut('treten')});yield 1.4;rede({x:p.x,y:p.y,hoch:30},'au',1.8);yield kurz?.8:2;
 A.forEach(function(k){k.tut('drohen')});rede(stand,'satt',2.6);yield 1.5;z.ausgeteilt=1;A.forEach(function(k){k.weg()});A.length=0;H.forEach(function(W){W.da();nebenher(heim(W))});z.H.length=0;if(V){V.da();V.setz(V.x,V.y,V.li,8);z.V=null;nebenher(heim(V))}
 tat(p,'liegen','ruhig');R.leg(p,['geschlagen']);R.hole(p,['humpeln']);yield 1.6}
// Zum Medicus. Das Bett hat er seit der Buchung; an der Tür übernimmt es das Krankenhaus
function* humpeln(z){var p=z.p,o=L4.ortVon('medicus').tuer,t=0,n=0;yield* laden(p,['humpeln'],8);p.fest=0;p.aus=null;R.tat(p,'stehen');R.leg(p,['liegen']);p.gang='humpeln';R.geh(p,o.x,o.y,{gang:'humpeln',soll:27,nahe:12});sag(p,'humpeln',null,3);
 for(var v=0;t<240;){t+=yield 0;if(p.da){if(Math.hypot(p.x-o.x,p.y-o.y)<30||++v>12)break;p.v=0;t+=yield .8;R.geh(p,o.x,o.y,{gang:'humpeln',soll:27,nahe:12})}      // Gedränge: warten und noch einmal, bis er wirklich an der Tür ist
  if(t>9+n*13){n++;sag(p,'humpeln',null,3)}}
 z.sah.medicus=Math.hypot(p.x-o.x,p.y-o.y)<40?1:0;if(z.sah.medicus)sag({x:o.x,y:o.y,hoch:70},'medicus',null,3.6);p.sicht=false;p.gang='gehen';z.sah.fertig='erwischt'}

// Das ganze Stück
function* stueck(z){while(!nimmDieb(z)){if(!griff(z.nr))return ab(z);yield .3;z.t=(z.t||0)+.3;if(z.t>20)return ab(z)}
 leicht(z.p);leicht(P[1-z.platz]);R.hole(z.p,['schleichen','greifen']);if(!(yield* anschleichen(z)))return yield* weggefallen(z);if(!(yield* vorwand(z)))return yield* weggefallen(z);yield* zugriff(z);yield* rest(z)}
function* rest(z){var w=z.g.was;if(w==='ok'||w==='leer')yield* danach(z);else{yield* ruf(z);if(w==='entwischt')yield* entwischt(z);else{yield* rennt(z,true);yield* pruegel(z);yield* humpeln(z)}}}
function ab(z){M.ab++;z.sah.fertig='ab'}
function* weggefallen(z){ab(z);var p=z.p;p.fest=0;p.aus=null;R.tat(p,'stehen');sag(p,'abgeblasen');if(z.V){var V=z.V;z.V=null;nebenher(heim(V,V.art!=='gast'))}yield 1.2}
// Mittendrin: genau die Stelle, an der die Szene jetzt wäre
var ORT=[[862,1716],[900,1604],[1100,1650],[740,1606]];
function mitten(E){return function*(z){var g=z.g,p=R.zeige(z.platz,g.pid),t=0;if(!p)return ab(z);z.p=p;yield* laden(p,['gehen','stehen'],14);p.sicht=true;if(!T.nimm(z.platz,g.nr))return ab(z);p.halte=1;var o=ORT[(g.seed>>>0)%4],V=null;
 if(E.st==='humpeln'){var m=L4.ortVon('medicus').tuer,W=R.route(o[0],o[1],m.x,m.y),d=E.s*27,a=o;W.some(function(q){var l=Math.hypot(q[0]-a[0],q[1]-a[1]);if(d<l){a=[a[0]+(q[0]-a[0])*d/l,a[1]+(q[1]-a[1])*d/l];return true}d-=l;a=q;return false});p.x=a[0];p.y=a[1];return yield* humpeln(z)}
 if(E.st==='danach'){var v0=wo(g.besuch);p.x=v0&&R.frei(v0.x-70,v0.y+6)?v0.x-70:o[0];p.y=v0&&R.frei(v0.x-70,v0.y+6)?v0.y+6:o[1];z.mitten=1;return yield* danach(z)}
 while(!V&&t<4){if(root.L4SCHAU)L4SCHAU.hole(g.besuch);V=leihe(g.besuch);if(!V)t+=yield .1}if(!V)V=gast(g);z.V=V;
 if(E.st==='versteckt'){var L=root.L4FUND.verstecke.filter(function(v){return v.frei()&&v.vor.y>1400}),v=L[(g.seed>>>0)%L.length],q=null;p.x=v.vor.x;p.y=v.vor.y;z.sah.ruf=1;if(V.art!=='kunde'){var s=R.frei(v.vor.x+60,v.vor.y+8)?60:-60;V.setz(v.vor.x+s,v.vor.y+8,s>0,8)}yield* laden(p,['verstecken','rennen']);z.jagd=T.renne([z.platz],{punkte:[[v.vor.x,v.vor.y]],versteck:v.id,danach:'bleibt'});z.jagd.fertig.then(function(r){q=r});t=0;while(!q&&t<12)t+=yield .1;z.sah.versteck=q&&q.versteck;return yield* suche(z,{jaeger:[]})}
 if(E.st==='pruegel'){p.x=o[0];p.y=o[1];z.sah.ruf=1;if(V.art!=='kunde')V.setz(o[0]+22,o[1],true,8);yield* pruegel(z,1);return yield* humpeln(z)}
 z.s=V.li?1:-1;yield* laden(p,['greifen','stehen']);p.fest=1;p.x=z.zx=V.x+z.s*16;p.y=z.zy=V.y+1;yield* rest(z)}}

// ══════ Finderlohn ══════ Er merkt es, geht ans Fundbüro, und wenn der Weltkern gebucht hat, bekommt er sein Stück zurück
function* fundbuero(r){var q=LOHN[r.nr],th=root.L4FUND.theke,x=th.x+18,y=th.y+16,V=null,t=0;if(!R.frei(x,y)){x=th.x+40}while(!V&&t<20){if(root.L4SCHAU)L4SCHAU.hole(r.besuch);V=leihe(r.besuch);if(!V)t+=yield .3}if(!V){q.st='ohne';return}q.V=V;
 V.setz(V.x,V.y,V.li,15);sag(V,r.ding?'merktDing':'merkt',{ding:mein(name(r.ding)),ein:dingName(name(r.ding))},3);t=0;while(t<2.4){V.setz(V.x,V.y,V.li,[15,14,16,15][Math.floor(t*2)%4]);t+=yield .1}
 yield* gehe(V,x,y);V.setz(V.x,V.y,true,16);sag(V,'theke',{ding:dingName(name(r.ding))},3.2);t=0;while(q.st==='offen'&&t<90){V.setz(V.x,V.y,true,Math.floor(t)%4===2?10:8);t+=yield .2}yield Math.max(0,3-t);
 var c={x:th.x-4,y:th.y,hoch:MASS+22};if(q.st==='bezahlt'){sag(c,'lohn',{ding:dingName(name(r.ding)),g:r.lohn},3.4);yield 2.6;V.setz(V.x,V.y,true,14);zeichen(th.x+6,th.y-34,'','+'+r.lohn);yield 1.2;V.setz(V.x,V.y,true,11);sag(V,'dank',{g:r.lohn},3.2);q.sah=r.lohn;yield 2.8}else{sag(V,'umsonst',null,3);yield 2.4}
 q.V=null;yield* heim(V,V.art!=='gast')}
function lohnBlick(d,u){var da={};(d.R||[]).forEach(function(r){da[r.nr]=1;var q=LOHN[r.nr];if(r.lt&&!q&&u.tick<r.lt&&(r.lt-u.tick)/(TPS*(u.tempo||1))<32&&!S.some(function(z){return !z.neben&&z.g.besuch===r.besuch})){LOHN[r.nr]={st:'offen',r:r,lohn0:d.tag?d.tag.lohn:0};delete MERK[r.besuch];nebenher(fundbuero(r))}else if(q&&q.st==='offen'&&!r.lt)q.st='nichts'});
 for(var n in LOHN){var q=LOHN[n];if(q.st==='offen'&&!da[n]){q.st=d.tag&&d.tag.lohn>q.lohn0?'bezahlt':'nichts'}}}
// Nach einer Weile greift er sich an den Beutel
function merken(){for(var n in MERK){var m=MERK[n];if(m.z||U()<m.ab)continue;m.z=1;var g=griff(m.nr),v=wo(+n);if(!g||!v||!imBild(v.x,v.y))continue;var V=leihe(+n);if(!V)continue;nebenher((function*(V,g){var t=0;while(t<3.4){V.setz(V.x,V.y,V.li,[14,15,16,14,10,15][Math.floor(t*2)%6]);if(t>.9&&!V.sagt){V.sagt=1;sag(V,g.gold?'merkt':'merktDing',{g:g.gold,ding:g.ding?mein(name(g.ding)):'',ein:g.ding?dingName(name(g.ding)):''},3)}t+=yield .1}V.gib()})(V,g));return}}

// ══════ Was ihm fehlt ══════ eine Zeile für seine Karte. Solange die Szene noch läuft, steht dort nichts
function fehlt(nr){if(!X)return'';var d=meld(),G=d&&d.G||[],g=null,n;G.forEach(function(q){if(q.besuch===nr&&q.b)g=q});if(!g||S.some(function(z){return !z.neben&&z.nr===g.nr&&!z.sah.fertig}))return'';for(n in LOHN)if(LOHN[n].r.besuch===nr&&LOHN[n].st==='bezahlt')return fuell(X.karte.lohn,{ding:dingName(name(LOHN[n].r.ding)),g:LOHN[n].r.lohn});
 var m=MERK[nr];return fuell(X.karte[g.was==='ok'&&m&&m.z?'merkt':g.was],{was:wasFehlt(g,X,name)})}

// ══════ Uhr ══════
function schau(){var d=meld(),u;if(!d||!Array.isArray(d.G))return;u=uhr();d.G.forEach(function(g){if(GESEHEN[g.nr])return;
  if(ERST||g.b){GESEHEN[g.nr]=1;var E=einstieg(g,u.tick,u.tempo);if(E.st==='weg')return;if(E.st==='anschleichen')return start(g);if(S.some(function(z){return !z.neben&&z.platz===g.platz})||S.length>6)return;return neu(g,mitten(E))}
  start(g)});if(ERST){(d.R||[]).forEach(function(r){if(r.lt&&u.tick>r.lt)LOHN[r.nr]={st:'nichts',r:r}});ERST=false}lohnBlick(d,u);merken()}
function start(g){if(S.some(function(z){return !z.neben&&z.platz===g.platz}))return false;GESEHEN[g.nr]=1;neu(g,stueck);return true}      // sein letztes Stück läuft noch: später, falls dann noch frisch
function takt(dt){if(!M.bereit)return;var t0=root.performance.now();tQ-=dt;if(tQ<=0){tQ=.25;try{schau()}catch(e){fehl(e)}}
 for(var i=0;i<S.length;i++){var z=S[i];z.warte-=dt;z.akk+=dt;if(z.warte>0)continue;var a=z.akk,r;z.akk=0;try{r=z.ab.next(a);z.warte=r.value||0;if(r.done){z.aus=1}}catch(e){fehl(e);z.aus=1}if(z.aus){if(!z.neben)auf(z);S.splice(i--,1)}}
 R.aktiv=S.length>0;var d=root.performance.now()-t0;M.n++;M.ms+=(d-M.ms)/Math.min(M.n,200);if(d>M.max)M.max=d}
// Abbrechen und alles zurückgeben; danach schaut er neu hin (einstieg)
function beende(){var A=S.slice();S.length=0;A.forEach(function(z){if(z.neben){try{z.ab['return']()}catch(e){}}else{if(!z.sah.fertig)z.sah.fertig='abbruch';auf(z)}});AUSL.slice().forEach(function(V){V.gib()});L4.figuren().slice().forEach(function(f){if(/^td5-/.test(f.id))L4.entferne(f.id)});for(var i=0;i<6;i++)L4.entferne('td5-zeichen-'+i);R.aktiv=false}
var AUSL=[],leiheRoh=leihe,gastRoh=gast;function merkeV(V){if(!V)return V;AUSL.push(V);var g=V.gib;V.gib=function(){var i=AUSL.indexOf(V);if(i>=0)AUSL.splice(i,1);g()};return V}
leihe=function(nr){var N=root.L4SCHAU,L=N?N.leute():[],o=null;L.forEach(function(v){if(v.nr===nr)o=v});var V=merkeV(leiheRoh(nr));if(V&&o){V.ort=o.ort;V.pid=o.pid}return V};gast=function(g){return merkeV(gastRoh(g))};
R.takt=takt;R.sprung=function(){beende();GESEHEN={};ERST=true};

root.L4DIEBSZENEN=Object.assign({spiele:function(g){return !!(M.bereit&&g&&X)&&start(g)},laeuft:function(){return S.filter(function(z){return !z.neben}).length},beende:beende,fehlt:fehlt,verlauf:function(){return VERLAUF},mess:M,texte:function(){return X},
 // Werkzeuge und Tests
 probe:function(o){beende();PROBE=o;GESEHEN={};MERK={};LOHN={};ERST=!!(o&&o.erst)},_:{S:S,AUSL:AUSL,wo:wo,get LOHN(){return LOHN}}},RE);
Promise.all([root.fetch(BASIS+'../sprache/diebe-en.json'+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw Error('diebe-en.json '+r.status);return r.json()}),T.bereit]).then(function(r){X=r[0].td5;DINGE=r[0].td0.dinge;M.bereit=!!r[1]}).catch(fehl);
})(typeof self!=='undefined'?self:this);
