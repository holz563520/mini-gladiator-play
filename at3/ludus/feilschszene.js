// WAS DIE DATEI TUT: Das Feilschen am Stand Arms zum Zusehen (AT3 Schritt MV12, MARKT_FAHRPLAN.md): self.AT3FEILSCHSZENE. Macht aus dem fertigen Handel (feilschen.js, k.handel am Kunden aus
// waffenstand.js) ein Gespräch mit Sprechblasen im Wechsel, Gesten und Handschlag. Gerechnet und gebucht wird hier nichts: Der Preis steht vor dem ersten Wort fest, das letzte Gebot ist er.
// · plan(k): Ablauf eines Gesprächs [{von, dauer, wer, art, gold, gk, gh}], dazu greif (Handschlag, Ware wechselt) und ende in Sekunden. Nur aus dem Handel und der Kennung des Kunden:
//   gleicher Kunde = gleiche Worte, auch nach dem Laden mitten im Satz. Zwei bis vier Gebote, vor dem letzten Wort des Kunden seine Masche (zählen, schlechtreden, weinen, weggehen …).
// · Der Händler (ludus/markt.js) holt sich hier, wo er steht und was er tut (haendler()): Er kommt hinter dem Tisch zum Kunden, feilscht und geht danach zurück zu seinem Blutfleck.
// · Kunden (ludus/kunden.js) rufen schritt(q) in der Phase „zahlt“ auf, gesten(q) holt ihren Gestenstreifen (Kampfkern, uebungsbild feilschen), male(g, q) zeichnet ihn samt Münzen und Tränen.
// · Für weitere Stände (MV6, MV13b): plan(k) und text(k, zeile) brauchen nur k.handel, k.art, k.um, k.nr, k.name.
// Leistung: höchstens eine Sprechblase zugleich, ein drawImage je Figur wie sonst, Texte einmal je Zeile. Nichts im Spielstand. Notausschalter ?mv12=0 (auch ?mv=0): Datei wird nicht geladen.
(function(root){
'use strict';
// ══════ Ablauf (auch für Node) ══════
var D_GEBOT=2.4,D_MASCHE=2.5,D_SCHLUSS=2.7,D_HAND=1.3,ABSTAND=47;      // Sekunden bei Tempo 1; Abstand Kunde – Händler
// Gesten: Spalten im Streifen (kampfkern.js HALT feilschen, handeln), zwei je Geste im Wechsel
var GK={offen:[0,1],nein:[2,3],zaehlen:[4,5],weinen:[6,7],arme:[8,0],zeigen:[9,0],hand:[10,11]},GH={fordern:[0,1],leiden:[2,3],nein:[4,5],beissen:[6,6],verbeugen:[7,7],achsel:[8,8],zaehlen:[9,0],hand:[10,11]};
var BIETET={bauer:'zaehlen',soeldner:'zeigen',ehemann:'offen',witwe:'weinen',schule:'zeigen',sammler:'arme',lump:'offen',fan:'arme'},MASCHE={bauer:'zaehlen',soeldner:'nein',ehemann:'umschauen',witwe:'weinen',schule:'zeigen',sammler:'arme',lump:'weg',fan:'weinen'};      // MV6: Fans schwärmen beim Bieten und weinen beim Feilschen
var EINS=['nothing','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'],ZEHN=['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
// Preise bis hundert als Wort, darüber als Ziffern (ein Wort wäre länger als die Sprechblase)
function zahlwort(n){if(n<20)return EINS[n];if(n<100)return ZEHN[n/10|0]+(n%10?'-'+EINS[n%10]:'');return n===100?'a hundred':String(n)}
function hash(s){var h=0x811c9dc5;s=String(s);for(var i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),0x01000193);h^=h>>>15;h=Math.imul(h,0x85ebca6b);return(h^h>>>13)>>>0}
function kenn(k){return k.um+':'+k.nr+':'+k.name}
function plan(k){var h=k.handel,key=kenn(k);if(!h)return null;if(plan.c[key]&&plan.c[key].h===h.preis)return plan.c[key];
 var Z=[],t=0,s=h.schild,p=h.preis,G=h.gebote,n=G.length,a=h.ausgang,bk=BIETET[k.art]||'offen',x=hash(key);
 function z(wer,art,dauer,gk,gh,o){Z.push(Object.assign({i:Z.length,von:t,dauer:dauer,wer:wer,art:art,gk:gk,gh:gh},o));t+=dauer}
 function masche(){var T=a==='schlecht'?'schlecht.masche':'masche.'+k.art,g=a==='schlecht'?['offen','nein','arme','zeigen'][x%4]:MASCHE[k.art]||'nein',nr=x>>>4;z('kunde',T,D_MASCHE,g,'achsel',{nr:nr,teil:0});z('haendler',T,D_MASCHE,g==='weg'?'weg2':'nein',a==='schlecht'?'leiden':x&1?'nein':'fordern',{nr:nr,teil:1})}
 G.forEach(function(g,i){var letzt=i===n-1&&a!=='geplatzt',o={gold:g.gold,letzt:letzt},kd=g.wer==='kunde';if(letzt&&kd&&a!=='traum')masche();      // Kunde, Händler, dann sein letztes Wort: immer im Wechsel
  if(a==='traum')z(g.wer,kd?letzt?'traum.ende':'traum.auf':i?'traum.h':'traum.h.start',D_GEBOT,kd?'arme':'offen',kd?letzt?null:'zaehlen':'fordern',o);
  else if(kd)z('kunde',letzt?a==='schlecht'?'schlecht.ende':p>s?'k.ende.hoch':'k.ende.tief':i?'k.mehr':'k.auf.'+k.art,D_GEBOT,letzt?'offen':i?'zaehlen':bk,letzt?null:'leiden',a==='schlecht'&&letzt?Object.assign(o,{nr:x>>>4}):o);
  else z('haendler',letzt?p>s?'h.ende.hoch':'h.ende.tief':a==='geplatzt'&&i>1?'h.hart':!i?'h.start':g.gold===s?'h.schild':'h.drueber',D_GEBOT,letzt?null:'nein',letzt?'achsel':i%4===1?'fordern':'leiden',o)});
 var R={key:key,h:p,nr:x>>>4,Z:Z,greif:null,danach:null,ausgang:a},auf=G[n-1].wer==='kunde'?'haendler':'kunde';
 if(a==='geplatzt'){z('kunde','platzt.k',D_SCHLUSS,'nein','achsel');R.danach='platzt.h'}
 else{R.greif=t+D_HAND;if(a==='traum'){z('kunde','traum.schluss',D_SCHLUSS,'hand','hand');z('haendler','traum.still',1.6,null,'beissen');z('haendler',null,1.7,null,'verbeugen');R.danach='traum.danach'}
  else if(a==='schlecht'){z('haendler','schlecht.schluss',D_SCHLUSS,'hand','hand',{nr:x>>>4});R.danach='schlecht.danach'}
  else z(auf,auf==='haendler'?'schluss.h.'+(p>s?'hoch':'tief'):'schluss.k.'+k.art,D_SCHLUSS,'hand','hand')}
 R.ende=t;if(++plan.n>60){plan.c={};plan.n=0}plan.c[key]=R;return R}plan.c={};plan.n=0;
// Worte zu einer Zeile. X = Texte (sprache/feilschen-en.json), spruch = Abschiedswort aus waffenstand.js, wenn der Handel platzt
function text(k,z,X,plus){if(!z||!z.art)return'';if(z.art==='platzt.k')return k.spruch||'';var L=X&&X[z.art];if(!L||!L.length)return z.gold!=null?'“'+gross(zahlwort(z.gold))+'.”':'';
 var s=z.teil!=null?L[z.nr%L.length][z.teil]:z.nr!=null?L[z.nr%L.length]:L[(hash(kenn(k)+'|'+z.art+'|'+(z.i>>1))+(plus|0))%L.length];return fuell(s,z.gold,k.handel.schild)}
// MV11: Hat ein anderer Kunde denselben Satz eben erst gehört, nimmt der Händler den nächsten
var GEHOERT={};function frisch(k,z,X){var s='';for(var i=0;i<6;i++){s=text(k,z,X,i);if(!s||GEHOERT[s]==null||UHR-GEHOERT[s]>90)break}GEHOERT[s]=UHR;return s}
function gross(w){return w.charAt(0).toUpperCase()+w.slice(1)}
function fuell(s,g,schild){var w=g!=null?zahlwort(g):'';return s.replace(/\{g\}/g,w).replace(/\{G\}/g,gross(w)).replace(/\{s\}/g,zahlwort(schild))}
function zeileBei(P,t){for(var i=P.Z.length-1;i>=0;i--)if(t>=P.Z[i].von)return P.Z[i];return P.Z[0]}
function ende(k){var P=plan(k);return P?P.ende:0}
function greif(k){var P=plan(k);return P?P.greif:null}
function eile(tempo){return 1+.2*(Math.max(1,Math.min(3,tempo||1))-1)}      // schnelle Spieluhr, etwas schnelleres Reden
var RE={ABSTAND:ABSTAND,GK:GK,GH:GH,plan:plan,text:text,zahlwort:zahlwort,zeileBei:zeileBei,ende:ende,greif:greif,eile:eile};
if(typeof module!=='undefined'&&module.exports){module.exports=RE;return}

// ══════ Szene ══════
var L4=root.L4,D=root.document;if(!L4||!D||/[?&]mv(0|12)?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',MASS=L4.MASS,X=null,M={gespraeche:0,zeilen:0,fehler:''};
if(root.fetch&&SKRIPT)root.fetch(BASIS+'../sprache/feilschen-en.json'+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){X=j},function(e){M.fehler='texts '+e;if(root.console)console.warn('MV12 texts:',e)});
var BL=null,UHR=0,NACH=null,HX=694,HY=1533,VERLAUF=[];
function blase(wo,s,ms){if(BL){L4.zeige(BL,null);BL=null}if(!s||!L4.zeige)return;BL={x:Math.round(wo.x),y:Math.round(wo.y)};L4.zeige(BL,s,{ms:ms,breit:134,bei:wo.bei,wer:wo.wer&&L4.sprecher?L4.sprecher(wo.wer,function(){return{x:wo.wer.x,y:wo.wer.fy-MASS-(wo.kunde?8:9)}}):undefined});M.zeilen++}
function haendlerFig(){var K=root.L4MARKT,L=K&&K.leute?K.leute():[];return L[0]&&L[0].fig?L[0]:null}
// Fans feilschen am Schrein mit Vera (kunden.js, amSchrein); Gaius bleibt dann bei Arms
function schrein(q){var K=root.AT3KUNDEN;return !!(K&&K.amSchrein&&K.amSchrein(q))}
function gegenueber(q){var V=q&&schrein(q)&&root.L4STAENDE&&L4STAENDE.vera&&L4STAENDE.vera();return V?{x:V.x}:haendlerFig()}
function aktiv(){var K=root.AT3KUNDEN,L=K&&K.leute?K.leute():[];for(var i=0;i<L.length;i++)if(L[i].fig&&L[i].st==='zahlt'&&L[i].k.handel)return L[i];return null}
function frei(q){var a=aktiv(),K=root.AT3KUNDEN;if(a&&a!==q||NACH&&NACH.wer!==q.key)return false;return !K.leute().some(function(o){return o!==q&&o.fig&&o.st==='schaut'&&o.k.kam===1&&o.k.handel&&o.t<30&&(o.k.um<q.k.um||o.k.um===q.k.um&&o.k.nr<q.k.nr)})}      // wer zuerst kam, streitet zuerst
// Wo steht der Händler, was tut er? {x, sofort, col (Spalte im Streifen handeln) | null} oder null = nichts zu feilschen
function haendler(){var a=aktiv(),K=root.AT3KUNDEN;if(a&&!schrein(a)){var P=plan(a.k),z=zeileBei(P,a.t),o={x:a.x+ABSTAND,sofort:a.fsofort,col:null};if(!a.fda||a.t>P.ende)return o;var g=z.gh&&GH[z.gh];if(g)o.col=z.gh==='hand'&&a.t>z.von+D_HAND?null:g[Math.floor((a.t-z.von)*2.6)&1];return o}
 if(NACH&&!NACH.vera)return{x:NACH.x,col:NACH.da?GH[NACH.g][Math.floor(UHR*2.6)&1]:null};
 var b=null;(K&&K.leute?K.leute():[]).forEach(function(q){if(q.fig&&q.st==='schaut'&&!schrein(q)&&q.k.kam!==0&&!(q.k.kam===1&&!q.k.handel)&&(!b||q.k.um<b.k.um))b=q});return b?{x:b.x+ABSTAND,col:null}:null}
// Ein Schritt im Gespräch. q.t = Sekunden im Gespräch; wartet, bis der Händler gegenübersteht. Rückgabe true = Gespräch zu Ende
function schritt(q,dt){var P=plan(q.k),h=gegenueber(q),z;if(!q.fda){if(q.t>dt*2+.01)q.fsofort=true;      // mitten hineingeschaut: der Händler steht schon da
  if(h&&Math.abs(h.x-(q.x+ABSTAND))>2&&(q.fwart=(q.fwart||0)+dt)<7){if(!q.fsofort)q.t=0;return false}q.fda=true;M.gespraeche++}
 q.dir=0;if(q.t>=P.ende){if(q.fz!=null){q.fz=null;blase(q,null);if(P.danach)NACH={wer:q.key,vera:schrein(q),x:q.x+ABSTAND,t:UHR+(P.ausgang==='schlecht'?2.6:1),art:P.danach,k:q.k,da:false,g:P.ausgang==='traum'?'zaehlen':P.ausgang==='schlecht'?'leiden':'nein'}}return true}
 z=zeileBei(P,q.t);if(q.fz!==z.i&&(X||M.fehler)){q.fz=z.i;var s=frisch(q.k,z,X),wo=z.wer==='kunde'?{x:q.x,y:q.fy-MASS-8,bei:.82,wer:q,kunde:1}:{x:h?h.x:q.x+ABSTAND,y:HY-MASS-9,bei:.2};blase(wo,s,(z.dauer-(q.t-z.von))*1000+250);VERLAUF.push({key:q.key,wer:z.wer,art:z.art,gold:z.gold,text:s});if(VERLAUF.length>200)VERLAUF.shift()}
 return false}
// Nachspiel (der Händler merkt es erst, wenn der Kunde weg ist) und Aufräumen, einmal je Schritt der Kunden
function nebenher(dt){UHR+=dt;if(BL&&!aktiv()&&!NACH){blase(null,null)}if(!NACH)return;if(!NACH.da&&UHR>=NACH.t){NACH.da=true;NACH.bis=UHR+2.8;var L=X&&X[NACH.art],h=NACH.vera?null:haendlerFig();if(L)blase({x:h?h.x:NACH.x,y:HY-MASS-9,bei:.2},L[(NACH.art==='schlecht.danach'?plan(NACH.k).nr:hash(kenn(NACH.k)+NACH.art))%L.length],2800)}
 else if(NACH.da&&UHR>=NACH.bis){blase(null,null);NACH=null}}
// ── Bild des Kunden ──
var WEG=[0,-3,-6,-9,-9,-6,-3,0];      // weggehen und wiederkommen, wenige Schritte auf der Stelle zur Gasse hin
// Was tut der Kunde gerade? {col, geste, dx, dy, dir}
function haltung(q){if(!q.fda||q.hat||q.st!=='zahlt'||!q.k.handel)return null;var P=plan(q.k),z=zeileBei(P,q.t),u=(q.t-z.von)/z.dauer,f=Math.floor((q.t-z.von)*2.6)&1,g=z.gk;if(q.t>=P.ende||!g)return null;
 if(g==='weg')return{lauf:true,dir:1,v:u};if(g==='weg2')return u<.45?{lauf:false,dir:1,v:1}:{lauf:u<.9,dir:0,v:Math.max(0,1-(u-.45)/.45)};if(g==='umschauen')return{um:true,f:f};return GK[g]?{geste:g,col:GK[g][f],t:q.t-z.von}:null}
function male(g,q,b,zeichne){var H=haltung(q);if(!H)return false;var x=q.fig.x,y=q.fig.fy;
 if(H.v!=null){var i=Math.max(0,Math.min(1,H.v)),ox=Math.round(-9*i),oy=Math.round(7*i);zeichne(H.lauf?Math.floor(q.t*7)&7:8,H.dir,ox,oy);return true}
 if(H.um){zeichne(H.f?11:10,0,0,0);return true}
 if(!b)return false;if(H.geste==='hand')y-=Math.round(8*Math.min(1,H.t*5));      // zum Handschlag tritt er dicht an den Tisch
 g.drawImage(b.bild,H.col*b.cw,0,b.cw,b.ch,x-b.ax*b.k,y-b.ay*b.k,b.cw*b.k,b.ch*b.k);var h=b.hand&&b.hand[H.col];
 if(H.geste==='zaehlen'&&h){for(i=0;i<3;i++){g.fillStyle='#5a3a10';g.fillRect(Math.round(x+h[0])-3+i*3,Math.round(y+h[1])-3-(i===(Math.floor(H.t*3)%3)?3:0),3,3);g.fillStyle='#f0c94a';g.fillRect(Math.round(x+h[0])-3+i*3,Math.round(y+h[1])-3-(i===(Math.floor(H.t*3)%3)?3:0),2,2)}}
 if(H.geste==='weinen')for(i=0;i<3;i++){var v=(H.t*1.3+i*.37)%1;g.fillStyle='#8fd0ee';g.fillRect(Math.round(x+13+i*2+v*5),Math.round(y-45+v*v*34),2,2+(i&1))}
 return true}
function gesten(q,person,kleiden){if(q.gfragt||!root.L4MARKT||!L4MARKT.werk)return;q.gfragt=1;person(q.k).then(function(p){return L4MARKT.werk.frage('uebungsbild',{gs:[{id:1,g:p.g,leute:p.leute,uebung:'feilschen',dir:0}]})}).then(function(r){var b=r.bilder[0];if(!b)throw new Error('gestures '+(r.fehler||''));var e=kleiden(q.k,b,b,false,{n:12,z:1});e.k=b.k||1;e.hand=b.hand;if(b.bild.close)b.bild.close();q.ges=e},function(e){throw e})['catch'](function(e){M.fehler=String(e&&e.message||e);q.gohne=1})}
root.AT3FEILSCHSZENE=Object.assign({frei:frei,haendler:haendler,schritt:schritt,nebenher:nebenher,male:male,haltung:haltung,gesten:gesten,aktiv:aktiv,neu:function(){NACH=null;blase(null,null)},texte:function(){return X},mess:M,verlauf:function(){return VERLAUF},nachspiel:function(){return NACH}},RE);
})(typeof self!=='undefined'?self:this);
