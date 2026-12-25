// WAS DIE DATEI TUT: Kunden an den Staffeleien (MALER_FAHRPLAN.md, Schritt ML5): self.L4MALERKUNDEN. Zeigt, was maler.js (ML1) im Weltkern rechnet, und ändert daran nichts.
// · Der echte Reisende kommt zur Staffelei (vom Waffenstand her, sobald er dort fertig ist: nimm; sonst von der Straße), sagt seinen Wunsch, schaut beim Malen zu und redet dazwischen, sieht das Bild,
//   urteilt nach der Stufe der Güte, feilscht (Ablauf und Gesten aus feilschszene.js, eigene Worte), zahlt und trägt genau dieses Bild unter dem Arm heim. Platzt der Handel, geht er ohne, das Bild an den Zaun.
// · Preis: Gefeilscht wird erst, wenn der Weltkern gebucht hat; das letzte Gebot, das Gold über dem Kopf und die Karte nennen den gebuchten Preis (bild.preis). Vorher verrät hier nichts das Ende.
// · Führt auch die Maler (L4MALER.haltung, malt, zaun): messen, malen, zeigen, feilschen, einschlagen, ohne Auftrag üben am Selbstbildnis.
// · Ein Kunde je Staffelei, beide zugleich. Die Sprechblasen der linken Staffelei hängen nach links, die der rechten nach rechts, je Staffelei redet immer nur einer. Käufer vom Zaun (ML1 vomZaun) kommen an eine freie.
// · Mitten hineinschauen (laden, von unter Tage zurück): aus Tick und Auftrag wird gerechnet, wo der Kunde gerade ist (einstieg).
// · Jede Zeile folgt aus der Nummer des Bilds: nach dem Laden dieselben Worte, zwei Bilder hintereinander nie dieselben. urteil(bild) ist der Satz, den ML4 auf der großen Ansicht zeigen kann.
// Leistung: je Kunde ein bis zwei drawImage je Bild; ohne Kunden nur ein Blick alle 0,4 s; der Weltkern wird nur nach einer Meldung gefragt. Nichts im Spielstand. Notausschalter ?ml5=0, ?ml=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,TPS=20,STUNDE=500,V=46,BLICK=2.2,URTEIL=3.4,ANTWORT=2.7,ORDER=3.6,PLAUSCH=3.1,PAUSE_=3.4;
// Plätze: Kunde (L4MALER.plaetze), Handschlag dichter am Maler, li = schaut nach links; Blasen: Anteil, an dem der Zipfel sitzt
var ORT=[{x:960,y:1790,hand:946,li:1,bk:.86,bm:.42},{x:991,y:1793,hand:1003,li:0,bk:.14,bm:.58}],FRONT=1827;
var HIN=[[844,2034],[846,FRONT]],WEG=[[846,1831],[768,1852],[760,2034]];
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}      // wie maler.js

// ══════ Rechnung (auch für Node) ══════
function stufe(g){return Math.max(0,Math.min(10,Math.floor(g/10)))}
function fuell(s,w){return String(s).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function gross(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function reihum(L,n){return L&&L.length?L[((n%L.length)+L.length)%L.length]:''}
// Worte einer Zeile aus dem Ablauf von feilschszene.js. Arten je Kunde (k.auf.witwe) fallen auf die gemeinsame zurück; Paare und zusammengehörige Zeilen (nr) hängen an der Bildnummer
function wort(X,z,b,schild,zahlwort){if(!z||!z.art)return'';var F=X.feilsch,L=F[z.art]||F[z.art.replace(/\.[a-z]+$/,'')];if(!L)return'';
 var s=reihum(L,b.nr+(z.nr!=null?0:z.i>>1));if(z.teil!=null)s=s[z.teil];var g=z.gold!=null?zahlwort(z.gold):'';return fuell(s,{g:g,G:gross(g),s:zahlwort(schild),wen:b.wen.name})}
// Handel für plan(): genau das Ergebnis aus dem Weltkern. Ohne Feilschen (?mv12=0) null
function kunde(b,o){return{nr:o.besuch||0,mr:o.besuch||0,heim:b.kunde.ort,pid:b.kunde.pid,name:b.kunde.name,art:o.art||'bauer',ort:o.ortName||'',um:b.nr,kam:1,kauft:[],gold:b.preis,handel:b.handel||null,sk:''}}
function urteil(X,b){var L=b.fall&&X.fall[b.fall]||X.urteil[stufe(b.guete)];return reihum(L,b.nr)}
function bestellung(X,b){return fuell(reihum(X.bestellung[b.wunsch]||X.bestellung['as he is'],b.nr),{wen:b.wen.name})}
function nachfrage(X,b){return fuell(reihum(X.nachfrage[b.klein?'klein':b.wunsch]||X.nachfrage['as he is'],b.nr),{wen:b.wen.name})}
function plausch(X,b,i){return reihum(X.dazwischen,b.nr*5+i)}      // 5 und 25 Paare: je Bild ein eigener Fünferblock
function antwort(X,b){var g=stufe(b.guete);return reihum(X.antwort[g<2?0:g<5?1:g<8?2:3],b.nr)}
// Tick der Buchung aus der Abreise zurückgerechnet (maler.js: warten bis bis + 500 + mix(nr) % 500); −1 = nicht zu erkennen
function gebucht(b,ab){var t=ab-STUNDE-mix(b.nr)%STUNDE;return t>0&&t%STUNDE===0?t:-1}
// Wo ist der Kunde, wenn man erst jetzt hinschaut? a = Auftrag oder null, um = Tick der Buchung, dauer = Sekunden des Gesprächs, lang = Heimweg in Punkten. → {st, t, d}
function einstieg(a,um,tick,tempo,dauer,lang){var f=TPS*(tempo||1),t;if(a){t=(tick-a.von)/f;return t<1?{st:'neu'}:t<ORDER*2?{st:'bestellt',t:t}:{st:'malt',t:t-ORDER*2}}
 if(um<0||tick<um)return{st:'weg'};t=(tick-um)/f;var s=BLICK+URTEIL+ANTWORT;if(t<s)return{st:'sieht',t:t};if(t<s+dauer)return{st:'zahlt',t:t-s};t=(t-s-dauer)*V;return t<lang?{st:'geht',d:t}:{st:'weg'}}
// Fortschritt des Bilds auf der Staffelei: beginnt nach der Bestellung (ab), fertig kurz vor der Buchung
function fort(a,tick,ab){var u=(tick-a.von)/Math.max(1,a.bis-a.von);return Math.max(0,Math.min(1,(u-ab)/(.97-ab)))}
var RE={ORT:ORT,V:V,stufe:stufe,wort:wort,kunde:kunde,urteil:urteil,bestellung:bestellung,nachfrage:nachfrage,plausch:plausch,antwort:antwort,gebucht:gebucht,einstieg:einstieg,fort:fort,mix:mix,BLICK:BLICK,URTEIL:URTEIL,ANTWORT:ANTWORT,ORDER:ORDER};
if(NODE){module.exports=RE;return}

// ══════ Hauptkern ══════
var L4=root.L4,D=root.document;if(!L4||!D||/[?&](ml|ml5)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VS=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',MASS=L4.MASS,FONT='"AT3 Text",monospace';
var X=null,PROBE=null,M={kunden:0,zeilen:0,fertig:0,fehler:'',schritt:0,schrittMax:0,n:0,malen:0,malN:0},UHR=0,PL=[neuP(0),neuP(1)],KENN={},ZAUNW=[],ALB=[],ZAUN=[],ZKEY='?',MELD=null,FRISCH=true,VERLAUF=[];
function neuP(i){return{i:i,s:null,w:[],auf:null,uebt:0,ruht:0,pid:0,k:1,soll:'',bl:null,selbst:null,ut:0,spaet:null}}
var jetzt=function(){return root.performance.now()};
function MA(){return root.L4MALER&&root.L4MALER.mess.bereit?root.L4MALER:null}
function KU(){var K=root.AT3KUNDEN;return K&&K.streifen&&K.auf?K:null}
function FS(){return root.AT3FEILSCHSZENE||null}
function kern(){var S=root.AT3SPIEL;return PROBE?PROBE.kern:S&&S.kern?S.kern():null}
function uhr(){var K=kern(),Z=K&&K.zustand;return{tick:Z?Z.tick|0:0,tempo:Z&&Z.tempo!=null?Z.tempo:1}}
function fehler(wo){return function(e){M.fehler=wo+' '+(e&&e.message||e);if(root.console)console.warn('ML5:',wo,e)}}
root.fetch(BASIS+'../sprache/maler-en.json'+(VS?'?v='+VS:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){X=j.ml5},fehler('texts'));

// ── Sprechblasen ── je Staffelei immer nur eine
function sage(p,wer,text,sek){if(p.bl){L4.zeige(p.bl,null);p.bl=null}if(!text||!L4.zeige)return;var o=ORT[p.i],m=MA(),l=m&&m.lage(p.i),s=p.s,a;
 if(wer==='kunde'){if(!s||!s.fig)return;a={x:Math.round(s.x),y:Math.round(s.fy-MASS-8)};L4.zeige(a,text,{ms:sek*1000,breit:112,bei:s.st==='geht'?.5:o.bk,wer:L4.sprecher&&L4.sprecher(s,function(){return s.fig?{x:s.x,y:s.fy-MASS-8}:null})})}
 else{if(!l||!l.bereit||l.heim)return;a={x:Math.round(l.x),y:Math.round(l.y-MASS-12-l.kiste)};L4.zeige(a,text,{ms:sek*1000,breit:112,bei:o.bm})}
 p.bl=a;M.zeilen++;VERLAUF.push({nr:s?s.b.nr:0,platz:p.i,wer:wer,text:text});if(VERLAUF.length>300)VERLAUF.shift()}
function still(p){if(p.bl){L4.zeige(p.bl,null);p.bl=null}}

// ── Meldungen des Weltkerns ──
function pfad(P){var p={pt:P,l:[0],len:0};for(var i=1;i<P.length;i++){p.len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);p.l.push(p.len)}return p}
function ein(i){var o=ORT[i];return[[o.x-12,FRONT],[o.x,o.y]]}
function heimweg(i){var o=ORT[i];return pfad([[o.x,o.y],[o.x-14,FRONT+3]].concat(WEG))}
function neuS(p,b,a){return{b:b,a:a,p:p,st:'wartet',t:0,x:HIN[0][0],fy:HIN[0][1],dir:0,col:8,d:0,weg:0,pf:null,fig:null,hat:false,fda:false,fz:null,k:kunde(b,{besuch:a?a.besuch:0}),leer:null,voll:null,ges:null,erg:null,ab:.1,n:0,img:null,ware:null,halb:!!b.halb,nah:0,seit:UHR}}
var FRAGT=false,NOCHMAL=false;
function hole(){var K=kern();if(!K||!K.malerDaten)return;if(FRAGT){NOCHMAL=true;return}FRAGT=true;
 Promise.all([K.malerDaten(),K.marktBesucher?K.marktBesucher():[]]).then(function(r){FRAGT=false;if(r[0])daten(r[0],r[1]||[]);if(NOCHMAL){NOCHMAL=false;hole()}},function(e){FRAGT=false;fehler('data')(e)})}
function besucher(L,b,nr){return b.kunde&&L.filter(function(v){return nr?v.nr===nr:v.ort===b.kunde.ort&&v.pid===b.kunde.pid})[0]||null}
function kenne(s,v){if(!v)return;s.k.nr=s.k.mr=v.nr;s.k.art=v.art;s.k.ort=v.ortName||'';s.gn=v.gn}
function daten(d,L){MELD=d;ALB=d.alb||[];ZAUN=d.zaun||[];var erst=FRISCH,u=uhr();FRISCH=false;if(erst)leeren();
 // was aus den laufenden Bildern geworden ist
 PL.forEach(function(p){var q=d.S[p.i];[p.s].concat(p.w).forEach(function(s){if(!s||s.erg||s.halb)return;if(q.auf&&q.auf.bild.nr===s.b.nr)return;var v=ALB.filter(nr(s))[0],z=ZAUN.filter(nr(s))[0];
   if(v)ergebnis(s,v,'verkauft');else if(z)ergebnis(s,z,z.handel&&z.handel.ausgang==='geplatzt'||s.a.handel&&s.a.handel.ausgang==='geplatzt'?'geplatzt':'fort');else s.erg='abbruch'});
  p.auf=q.auf;p.uebt=q.uebt|0;p.ruht=q.ruht|0;if(p.pid!==q.pid){p.pid=q.pid;p.selbst=null;p.ut=0;p.soll=''}p.k=q.k||1;p.name=q.name||'';
  if(q.auf&&!KENN[q.auf.bild.nr]){KENN[q.auf.bild.nr]=1;var s=neuS(p,q.auf.bild,q.auf);kenne(s,besucher(L,q.auf.bild,q.auf.besuch));if(erst)hinein(p,s,u,q.auf,-1);else anstellen(p,s)}});
 // frisch Verkauftes, das nicht von einer Staffelei kam: vom Zaun. Beim ersten Blick: wer hat eben erst gekauft?
 ALB.forEach(function(b){if(KENN[b.nr]===2||PL.some(function(p){return p.s&&p.s.b.nr===b.nr||p.w.some(nr({b:b}))}))return;var war=KENN[b.nr];KENN[b.nr]=2;if(war&&!b.halb)return;
  var v=besucher(L,b,0),um=v&&!b.halb?gebucht(b,v.ab):-1,i=d.S[0].pid===b.maler.pid?0:d.S[1].pid===b.maler.pid?1:-1,s;
  if(erst){if(um>=0&&i>=0&&!PL[i].s&&v.stand===1&&u.tick-um<STUNDE*3){s=neuS(PL[i],b,null);kenne(s,v);ergebnis(s,b,'verkauft');hinein(PL[i],s,u,null,um)}return}
  if(b.halb&&v&&v.stand===1){s=neuS(null,b,null);kenne(s,v);ergebnis(s,b,'verkauft');ZAUNW.push(s)}});
 ZAUN.forEach(function(b){if(!KENN[b.nr])KENN[b.nr]=1});zaunSetzen();planen()}
function nr(s){return function(b){return(b.b||b).nr===s.b.nr}}
function ergebnis(s,b,e){s.erg=e;s.b=b;s.k.gold=b.preis;s.k.handel=b.handel||e==='geplatzt'&&s.a&&s.a.handel||null}
function anstellen(p,s){if(!KU()){return}s.p=p;if(!p.s)p.s=s;else p.w.push(s)}
// Am Zaun hängt ein Bild erst, wenn sein Kunde gegangen ist, und noch so lange, bis der Käufer es genommen hat
function zaunSetzen(){var m=MA();if(!m)return;var weg={};PL.forEach(function(p){if(p.s&&!p.s.halb&&!p.s.los)weg[p.s.b.nr]=1;p.w.forEach(function(s){weg[s.b.nr]=1})});
 var L=ZAUN.filter(function(b){return !weg[b.nr]}),da=ZAUNW.concat(PL.map(function(p){return p.s&&p.s.halb&&!p.s.hat?p.s:null}).filter(Boolean)).map(function(s){return s.b});L=da.concat(L).sort(function(a,b){return a.nr-b.nr}).slice(-6);
 var key=L.map(function(b){return b.nr}).join();if(key===ZKEY)return;ZKEY=key;m.zaun(L)}
function leeren(){PL.forEach(function(p){if(p.s)ende(p.s,true);p.w=[];p.soll='';still(p)});ZAUNW=[];KENN={};ZKEY='?'}
// Erst jetzt hingeschaut
function hinein(p,s,u,a,um){if(!KU())return;p.s=s;var F=FS(),P=s.k.handel&&F?F.plan(s.k):null,e=einstieg(a,um,u.tick,u.tempo,P?P.ende/F.eile(u.tempo):5,heimweg(p.i).len),o=ORT[p.i];
 if(e.st==='weg'){p.s=null;return}if(e.st==='neu'||a&&woanders(s))return;      // kommt gerade oder steht noch am Waffenstand
 s.x=o.x;s.fy=o.y;s.dir=o.li;s.t=e.t||0;s.st=e.st;s.ab=.02;if(e.st==='bestellt')s.n=s.t>=ORDER?2:0;if(e.st==='zahlt'){s.t=e.t*(F?F.eile(u.tempo):1);s.fda=true;if(P&&P.greif!=null&&s.t>=P.greif)s.hat=true}
 if(e.st==='geht'){s.hat=true;los(s,heimweg(p.i),'geht');s.d=e.d}bilder(s);zeigen(s)}

// ── Wo ist er sonst? ── Waffenstand, Zelt des Fremden, Köpfe
var ALT={};
function anhaken(){var Kp=root.L4KOEPFE,S=root.L4STAENDE;      // wer hier steht, gilt auch dort als da (sonst stünde er zweimal auf dem Platz)
 if(Kp&&Kp.istDa&&!ALT.k){ALT.k=Kp.istDa;ALT.ks=Kp.steht;Kp.istDa=function(n){return ALT.k(n)||istDa(n)};Kp.steht=function(n){return ALT.ks&&ALT.ks(n)||wo(n)}}
 if(S&&S.istDaFremd&&!ALT.f){ALT.f=S.istDaFremd;S.istDaFremd=function(n){return ALT.f(n)||istDa(n)}}}
function woanders(s){var n=s.k.mr,K=KU();return !!n&&(!!K&&K.leute().some(function(q){return q.k.mr===n&&q.st!=='weg'})||!!ALT.k&&!!ALT.k(n)||!!ALT.f&&!!ALT.f(n))}
function szene(n){for(var i=0;i<2;i++)if(n&&PL[i].s&&PL[i].s.k.mr===n)return PL[i].s;return null}
function istDa(n){var s=szene(n);return !!(s&&s.fig)}
function wo(n){var s=szene(n);return s&&s.fig?{x:s.x,fy:s.fy}:null}
// kunden.js: Er ist am Waffenstand fertig und will gehen. true = er geht statt heim zur Staffelei, samt dem Gekauften
function nimm(q){var s=null,i;for(i=0;i<2;i++)if(PL[i].s&&PL[i].s.k.mr===q.k.mr&&q.k.mr&&PL[i].s.st==='wartet')s=PL[i].s;
 if(!s||!q.fig||s.erg==='abbruch'||s.erg==='fort')return false;var R=root.L4MARKT&&root.L4MARKT.arms;
 s.leer=schmal(q.leer);s.ges=q.ges;s.gfragt=q.gfragt;if(q.hat&&q.voll&&q.k.kauft.length){s.voll=schmal(q.voll);s.ware=q.k.kauft[0];s.traegt=true}
 s.x=q.x;s.fy=q.fy;s.von=[[q.x,q.fy],[q.x,R?R.gangRaus:q.fy+30],[742,1610],[752,1616],[762,1660],[764,1800],[846,FRONT]];zeigen(s);s.st='bereit';s.t=0;planen();return true}

// ── Figur ──
// Gesten erst kurz vor dem Feilschen holen: das hält den Speicher während des Malens klein
function gesten(s){var K=KU(),F=FS();if(F&&F.gesten&&K&&K.personVon&&s.k.handel!==0)F.gesten(s,K.personVon,K.kleiden)}
// Streifen auf den wirklich benutzten Ausschnitt je Bild beschneiden (einmal je Kunde): spart über die Hälfte des Speichers
function schmal(b){if(!b||b.schmal||!b.bild)return b;var W=b.bild.width,H=b.bild.height,cw=b.cw,ch=b.ch,n=Math.round(W/cw),z=Math.round(H/ch),d=b.bild.getContext('2d').getImageData(0,0,W,H).data,l=cw,r=-1,o=ch,u=-1,x,y;
 for(y=0;y<H;y++)for(x=0;x<W;x++)if(d[(y*W+x)*4+3]){var i=x%cw,j=y%ch;if(i<l)l=i;if(i>r)r=i;if(j<o)o=j;if(j>u)u=j}if(r<l)return b;
 var w=r-l+1,h=u-o+1,c=D.createElement('canvas'),g;c.width=w*n;c.height=h*z;g=c.getContext('2d');for(y=0;y<z;y++)for(x=0;x<n;x++)g.drawImage(b.bild,x*cw+l,y*ch+o,w,h,x*w,y*h,w,h);return Object.assign({},b,{bild:c,cw:w,ch:h,ax:b.ax-l,ay:b.ay-o,schmal:1})}
function bilder(s){var K=KU();if(!K)return;
 if(!s.leer&&!s.fragt){s.fragt=1;K.streifen(s.k,null).then(function(b){s.leer=schmal(b);L4.neuZeichnen()},function(e){s.ohne=1;fehler('figure')(e)})}
 if(!s.hautF&&K.personVon){s.hautF=1;K.personVon(s.k).then(function(p){s.haut=p.g&&p.g.appearance&&p.g.appearance.skin||''},function(){})}}
function bildHolen(s){if(s.bfragt||!root.L4MARKT)return;s.bfragt=1;root.L4MARKT.werk.frage('malbild',{bild:s.b,gross:0,fort:1}).then(function(r){s.img=r&&r.img||null;s.titel=r&&r.titel||'';L4.neuZeichnen()},function(e){s.ohneB=1;fehler('painting')(e)})}
function zeigen(s){if(s.fig)return;s.fig=L4.figur({id:'ml5-kunde-'+s.p.i,art:'kunde',name:s.k.name,x:Math.round(s.x),y:Math.round(s.fy),fy:Math.round(s.fy),bw:64,bh:96,tw:16,th:62,male:function(g){var t0=jetzt();male(g,s);M.malen+=jetzt()-t0;M.malN++},tippen:function(){return karte(s)}});M.kunden++}
function setze(s){if(s.fig){s.fig.x=Math.round(s.x);s.fig.y=s.fig.fy=Math.round(s.fy)}}
function zu(s){if(s.img&&s.img.close)s.img.close();s.img=null}
function ende(s,schnell){var p=s.p;s.st='weg';if(s.fig){L4.entferne(s.fig.id);s.fig=null}if(s.gold){L4.entferne(s.gold.id);s.gold=null}zu(s);s.leer=s.voll=s.ges=null;if(p&&p.s===s){p.s=null;p.soll='';if(MA()&&MA().bleibt)MA().bleibt(p.i,false);if(!schnell){M.fertig++;if(p.w.length)p.s=p.w.shift()}}if(!schnell)zaunSetzen()}
var OUT='#22150c';function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function male(g,s){var x=s.fig.x,y=s.fig.fy,b=s.traegt&&s.voll||s.leer;if(!b){R(g,x-10,y-2,20,4,'rgba(20,16,10,.28)');return}
 // abgelegter Kauf vom Waffenstand: liegt hinter ihm im Gras
 if(s.ware&&!s.traegt&&KU().warenbild){var wb=KU().warenbild(s.ware),r=s.p.i?-1:1;if(wb){g.save();g.translate(x+r*8+(r<0?-wb.height:0),y-1);g.rotate(-Math.PI/2);g.drawImage(wb,-3,0);g.restore()}}
 var F=FS(),z=function(c,d,ox,oy){g.drawImage(b.bild,c*b.cw,d*b.ch,b.cw,b.ch,x-b.ax+ox,y-b.ay+oy,b.cw,b.ch)},li=s.p&&ORT[s.p.i].li;
 // Gesten gibt es nur nach rechts; links am Bild steht der Maler, also gespiegelt
 if(s.ges&&!s.ges.schmal)s.ges=schmal(s.ges);if(F&&F.male&&s.st==='zahlt'&&!s.hat&&s.k.handel){g.save();if(li){g.translate(2*x,0);g.scale(-1,1)}var ja=F.male(g,s,s.ges,z);g.restore();if(ja)return}
 z(s.col,s.dir,0,0);if(s.hat)traegt(g,s,x,y)}
// Genau dieses Bild an seiner Seite: Hand an der Oberkante in Hüfthöhe (je nach Größe), das Gesicht bleibt frei; im Gehen wippt es mit
function traegt(g,s,x,y){var r=s.dir?-1:1,h=s.st==='geht'&&(s.col&3)>1?1:0,w=20,hh=26,X0=Math.round(x-10+r*5),Y0=Math.round(y-Math.max(26,Math.min(34,(s.leer&&s.leer.ay||56)*.54))+h),ga=stufe(s.b.maler.k/10)>>1,c=ga<2?'#8f7543':ga<3?'#a17848':'#e0b040';
 R(g,X0-2,Y0-2,w+4,hh+4,OUT);R(g,X0-1,Y0-1,w+2,hh+2,c);if(s.img)g.drawImage(s.img,X0,Y0,w,hh);else R(g,X0,Y0,w,hh,'#cdb888');
 var fx=X0+(r>0?4:9),ha=/^#[0-9a-f]{6}$/i.test(s.haut||'')?s.haut:'#c79570';R(g,fx-1,Y0-5,9,8,OUT);R(g,fx,Y0-4,7,6,ha);R(g,fx+2,Y0-1,1,3,OUT);R(g,fx+4,Y0-1,1,3,OUT)}
function goldFlug(s){if(!(s.b.preis>0))return;var tx=fuell(X.karte.gold,{g:s.b.preis}),c=D.createElement('canvas'),g;c.width=160;c.height=24;g=c.getContext('2d');g.font='20px '+FONT;g.textBaseline='top';g.fillStyle='#241608';[[0,2],[4,2],[2,0],[2,4]].forEach(function(o){g.fillText(tx,o[0],o[1])});g.fillStyle='#f0c94a';g.fillText(tx,2,2);
 var x=Math.round(s.p.i?s.x+16:s.x-44),y=Math.round(s.fy-30),t0=UHR,id='ml5-gold-'+s.p.i;L4.leben({id:id,ebene:'oben',fps:15,rect:{x:x,y:y-16,w:80,h:30},male:function(gg){var u=Math.min(1,(UHR-t0)/1.8);gg.globalAlpha=u>.7?(1-u)/.3:1;gg.drawImage(c,x,y-Math.round(u*10),80,12);gg.globalAlpha=1}});s.gold={id:id,bis:UHR+2}}

// ── Ablauf ──
// Hindernisse für andere (kunden.js andere): meine Kunden, wo sie in t Sekunden sind
function andere(){var A=[];PL.forEach(function(p){var s=p.s;if(!s||!s.fig)return;var o={rx:17,ry:8,ml5:s};if(s.pf&&!s.leih&&(s.st==='kommt'||s.st==='geht')){var d0=s.d,pf=s.pf,g=s.st==='geht';o.pos=function(t){var d=d0+t*V*schnell();return g&&d>pf.len?null:root.AT3KUNDEN.auf(pf,d)}}else o.pos=function(){return{x:s.x,y:s.fy}};A.push(o)});return A}
function frei(s,pf){var K=KU(),N=root.L4NPC,m=N&&N.modus?N.modus():'';return m!=='einzug'&&m!=='auszug'&&K.wegFrei(pf,0,K.andere(null).filter(function(o){return o.ml5!==s}))}
function los(s,pf,st){s.pf=pf;s.d=0;s.st=st;s.t=0;s.nah=0}
// Erst ein Wort zum Bild (oder zum Abendessen), dann los
function abschied(s){s.st='abschied';s.t=0;s.nah=0;sage(s.p,'kunde',reihum(s.hat?X.heim:X.heimLeer,s.b.nr),2.8)}
function geheHeim(s){var pf=heimweg(s.p.i);if(!frei(s,pf)&&(s.nah+=.1)<40)return;s.traegt=!!(s.voll&&s.ware);still(s.p);if(s.nach)s.nach.t=UHR+1.4;los(s,pf,'geht')}
// Läuft die Spieluhr schneller, geht auch er schneller, sonst käme er erst nach dem letzten Strich an
function schnell(){return 1+.35*(Math.max(1,Math.min(3,uhr().tempo||1))-1)}
function lauf(s,dt){var K=KU();if(root.L4KARREN&&s.fy>1780&&(s.halt||0)<20&&root.L4KARREN.imWeg(s.fy,K.auf(s.pf,s.d+1).y-s.fy)){s.halt=(s.halt||0)+dt;s.col=8;return false}
 var v=V*schnell()*dt;s.d+=v;s.weg+=v;var a=K.auf(s.pf,s.d);if(Math.abs(a.dx)>.5)s.dir=a.dx<0?1:0;s.x=a.x;s.fy=a.y;s.col=Math.floor(s.weg/4.2)&7;return s.d>=s.pf.len}
function drueben(s){s.col=8;s.dir=ORT[s.p.i].li}
function szeneSchritt(p,dt,u){var s=p.s,o=ORT[p.i],F=FS(),c;if(!s||s.leih)return;s.t+=dt;if(s.gold&&UHR>s.gold.bis){L4.entferne(s.gold.id);s.gold=null}
 var eil=1+.2*(Math.max(1,Math.min(3,u.tempo||1))-1),draengt=p.auf&&p.auf.bild.nr!==s.b.nr;      // der Nächste ist schon dran: kürzer fassen
 if(s.st==='wartet'){bilder(s);
  if(s.erg==='abbruch'||s.erg==='fort'){ende(s);return}if(woanders(s)){s.nah=0;if(draengt&&s.t>45||s.t>150)ende(s);return}      // noch am Waffenstand: der Kauf dort geht vor
  if((s.nah+=dt)<1.5||!s.leer&&!s.ohne)return;if(draengt&&s.t>45){ende(s);return}var pf=pfad(HIN.concat(ein(p.i)));if(!frei(s,pf)&&s.t<14)return;s.x=pf.pt[0][0];s.fy=pf.pt[0][1];zeigen(s);los(s,pf,'kommt');return}
 if(s.st==='bereit'){s.col=8;pf=pfad(s.von.concat(ein(p.i)));if(!frei(s,pf)&&s.t<12)return;bilder(s);los(s,pf,'kommt');return}
 if(s.st==='kommt'){if(lauf(s,dt)){drueben(s);if(s.ware)s.traegt=false;s.st=s.erg==='abbruch'?'fort':'bestellt';s.t=0;s.n=0}setze(s);return}
 drueben(s);
 if(s.erg==='abbruch'&&s.st!=='geht'&&s.st!=='fort'){s.st='fort';s.t=0;s.n=0}
 if(s.st==='bestellt'){if(s.halb){if(!s.n){s.n=1;sage(p,'kunde',fuell(reihum(X.zaun,s.b.nr),{wen:s.b.wen.name}),ORDER)}if(s.t*eil>ORDER){s.st='zahlt';s.t=0;s.fda=true;bildHolen(s)}setze(s);return}
  var T=(s.gn?1:0)*ORDER*.8,t=s.t*eil;if(s.gn&&!s.n){s.n=.5;sage(p,'kunde',reihum(X.gruss.goenner,s.b.nr),ORDER*.8)}if(s.n<1&&t>=T){s.n=1;sage(p,'kunde',bestellung(X,s.b),ORDER)}if(s.n===1&&t>=T+ORDER&&s.erg)t=1e9;if(s.n===1&&t>=T+ORDER&&t<1e9){s.n=2;sage(p,'maler',nachfrage(X,s.b),ORDER-.3)}
  if(t>=T+ORDER*2){s.st='malt';s.t=0;s.n=0;if(s.a&&!s.beg)s.ab=Math.max(0,Math.min(.75,(u.tick-s.a.von)/(s.a.bis-s.a.von)))}setze(s);return}
 if(s.st==='malt'){c=(s.t*eil-1.6)/(PLAUSCH*2+PAUSE_);var i=Math.floor(c),h=(c-i)*(PLAUSCH*2+PAUSE_);if(c>=0&&!s.erg&&s.a){var rest=(s.a.bis-u.tick)/TPS/(u.tempo||1);if(rest<9)gesten(s);var q=plausch(X,s.b,i);
    if(s.n<=i*2&&h<1&&rest>PLAUSCH*2/eil){s.n=i*2+1;sage(p,'kunde',q[0],PLAUSCH)}else if(s.n===i*2+1&&h>=PLAUSCH){s.n=i*2+2;sage(p,'maler',q[1],PLAUSCH)}}
  s.col=s.t%6.5>4.6?(s.t%6.5>5.6?11:10):8;
  if(s.erg){if(s.erg==='fort'){s.st='fort';s.t=0;s.n=3}else{s.st='sieht';s.t=0;s.n=0;bildHolen(s);still(p)}}setze(s);return}
 if(s.st==='sieht'){gesten(s);t=s.t*eil;s.col=t<BLICK?(t%1.1>.6?10:8):8;if(!s.n){s.n=1;sage(p,'kunde',reihum(X.blick,s.b.nr),BLICK-.2)}if(s.n===1&&t>=BLICK){s.n=2;sage(p,'kunde',urteil(X,s.b),URTEIL)}if(s.n===2&&t>=BLICK+URTEIL&&!draengt){s.n=3;sage(p,'maler',antwort(X,s.b),ANTWORT)}
  if(t>=BLICK+URTEIL+(draengt?0:ANTWORT)){s.st='zahlt';s.t=0;s.fda=true;s.fz=null}setze(s);return}
 if(s.st==='zahlt'){var P=F&&s.k.handel?F.plan(s.k):null;s.x=o.x;s.fy=o.y;
  if(!P){if(s.fz==null){s.fz=0;var w=root.AT3FEILSCHSZENE?F.zahlwort(s.b.preis):String(s.b.preis);if(s.b.preis>0)sage(p,'kunde',fuell(reihum(X.feilsch.ohne,s.b.nr),{g:w,G:gross(w)}),3.4)}if(!s.hat&&s.t>1.6&&s.b.preis>0)nehmen(s);if(s.t>4)abschied(s);setze(s);return}      // ?mv12=0: es gilt das Schild
  s.t+=dt*(F.eile(u.tempo)-1);if(draengt&&!s.kurz){s.kurz=1;var l=P.Z.filter(function(y){return y.gold!=null}).pop();if(s.t<l.von)s.t=l.von}      // gleich zum letzten Wort
  var z=F.zeileBei(P,Math.min(s.t,P.ende-.01));if(s.fz!==z.i&&s.t<P.ende){s.fz=z.i;sage(p,z.wer==='kunde'?'kunde':'maler',wort(X,z,s.b,s.k.handel.schild,F.zahlwort),z.dauer-(s.t-z.von)+.2);if(p.bl)VERLAUF[VERLAUF.length-1].gold=z.gold}
  if(z.gk==='hand'&&s.t<P.ende){var v=Math.min(1,(s.t-z.von)*4)*(s.hat?Math.max(0,1-(s.t-P.greif)*2.5):1);s.x=o.x+(o.hand-o.x)*v}
  if(!s.hat&&P.greif!=null&&s.t>=P.greif){if(s.img||s.ohneB||s.t>P.greif+4)nehmen(s);else s.t=P.greif}
  if(s.t>=P.ende){if(P.danach&&!s.nach)s.nach={t:1e9,s:fuell(reihum(X.feilsch[P.danach],s.b.nr),{wen:s.b.wen.name})};abschied(s)}setze(s);return}
 if(s.st==='abschied'){if(s.t>(draengt?1.2:2.8))geheHeim(s);setze(s);return}
 if(s.st==='fort'){if(!s.n){s.n=1;sage(p,'kunde',reihum(X.abbruch,s.b.nr),3.6)}if(s.t>3.6)geheHeim(s);setze(s);return}
 if(s.st==='geht'){if(s.nach&&UHR>s.nach.t){sage(p,'maler',s.nach.s,3);s.nach=null}if(s.d>90&&!s.los){s.los=1;zaunSetzen()}if(lauf(s,dt)||s.d>110&&p.w.length&&s.d>s.pf.len*.55){ende(s);return}setze(s)}}
function nehmen(s){s.hat=true;var m=MA();if(m&&!s.halb)leinwandLeer(s.p);goldFlug(s);zaunSetzen();L4.neuZeichnen()}
// malt() antwortet später; käme das Bild nach dem Verkauf noch an, würde es gleich wieder abgenommen
function leinwandLeer(p){var m=MA(),q=p.spaet;m.leinwand(p.i,null);if(q)q.then(function(){if(!p.s||p.s.hat)m.leinwand(p.i,null)})}

// ── Maler führen ──
function selbst(p){if(p.selbst||p.sf||!kern().glaDaten)return;p.sf=1;var pid=p.pid;kern().glaDaten({person:pid}).then(function(r){p.sf=0;var g=r&&r.g;if(!g||p.pid!==pid)return;var b=g.body||{},w=g.equipment&&g.equipment.weapon;
  p.selbst={nr:0,maler:{pid:pid,name:g.name,k:p.k*10},wen:{id:pid,name:g.name,tot:-1,look:{v:g.appearance,h:g.height,w:g.weight,mu:g.muscle,fa:g.fat,i:g.id,g:w?{weapon:{d:w.def,q:w.q|0}}:{},f:Object.keys(b).filter(function(k){return b[k]&&b[k].missing})}},wunsch:'as he is',guete:p.k,seed:(pid*977+Math.floor(uhr().tick/12000)*31)%2147483647,klein:0,schild:0,preis:0,kunde:null,tag:0}},function(){p.sf=0;p.selbst=null})}
function fuehre(p,dt,u){var m=MA();if(!m||!p.pid)return;var l=m.lage(p.i),s=p.s,h='warten',b=null,f=0;if(!l.bereit||+l.wer!==p.pid)return;
 if(m.bleibt)m.bleibt(p.i,!!(s&&s.st!=='geht'&&s.st!=='wartet'));
 if(s&&s.st!=='geht'&&s.st!=='abschied'&&!s.halb){var a=s.a;
  if(s.erg&&s.erg!=='abbruch'&&(s.st==='kommt'||s.st==='bestellt')){b=s.b;f=1}else if(s.beg&&!s.erg&&(s.st==='kommt'||s.st==='bereit'||s.st==='bestellt')){h='malen';b=s.b;f=fort(a,u.tick,s.ab)}else if(s.st==='bestellt'||s.st==='kommt'&&!s.erg)h='messen';else if(s.st==='malt'){h='malen';b=s.b;f=a?fort(a,u.tick,s.ab):1}else if(s.st==='sieht'){h='zeigen';b=s.b;f=1}else if(s.st==='zahlt'){h=einschlag(s)?'einschlagen':'feilschen';if(!s.hat){b=s.b;f=1}}
  else if(s.erg&&s.erg!=='abbruch'&&s.st!=='fort'){b=s.b;f=1}else if(a&&s.st!=='fort'&&!s.erg){var v=(u.tick-a.von)/(a.bis-a.von);h=v<.12?'warten':v<.5?'messen':'malen';if(v>=.5){b=s.b;f=fort(a,u.tick,.5);s.ab=.5;s.beg=1}}      // er lässt auf sich warten: angefangen wird trotzdem
 }else if(s&&s.halb&&s.st==='zahlt')h=einschlag(s)?'einschlagen':'feilschen';
 else if(p.auf&&!s&&!p.ruht){h='malen';b=p.auf.bild;f=fort(p.auf,u.tick,.1)}      // ohne Kundenfiguren (?wk5=0)
 else if(!s&&p.uebt&&!p.ruht&&!hellAus(u)){h='ueben';p.ut+=dt*(u.tempo||0);selbst(p);if(p.selbst){b=p.selbst;f=Math.min(1,p.ut/110);if(p.ut>150){p.ut=0;p.selbst.seed=(p.selbst.seed+7919)%2147483647}}}
 if(h!=='ueben')p.ut=0;
 if(p.soll!==h||l.haltung!==h&&!l.geht&&!l.heim){p.soll=h;if(l.haltung!==h)m.haltung(p.i,h)}
 if(b){if(!l.tuch){p.leer=false;p.spaet=m.malt(p.i,b,f)}}else if(!p.leer){p.leer=true;leinwandLeer(p)}}
function hellAus(u){var h=u.tick%12000/STUNDE;return h<7||h>=19}
function einschlag(s){var F=FS(),P=s.k.handel&&F?F.plan(s.k):null;if(!P||P.greif==null)return false;return s.t>P.greif-1.2&&s.t<P.greif+.5}

// ── Uhr ──
var RAF=0,TO=0,LETZT=0,AUS_=false;
function schritt(dt){var u=uhr();UHR+=dt;anhaken();if(ZAUNW.length){for(var i=0;i<2;i++){var p=PL[i];if(!p.s&&!p.auf&&p.pid&&ZAUNW.length){p.s=ZAUNW.shift();p.s.p=p;p.s.t=0}}ZAUNW=ZAUNW.filter(function(s){return UHR-s.seit<90});if(!ZAUNW.length)zaunSetzen()}
 PL.forEach(function(p){szeneSchritt(p,dt,u)});if((FT+=dt)>=.15){var d=FT;FT=0;PL.forEach(function(p){fuehre(p,d,u)})}}
// Volle Bildrate nur, solange jemand geht oder feilscht; Zuschauer brauchen elf Blicke je Sekunde
var FT=0;function belebt(){return PL.some(function(p){return p.s&&p.s.fig})}
function eilig(){return PL.some(function(p){var s=p.s;return s&&s.fig&&(s.st==='kommt'||s.st==='geht'||s.st==='zahlt')})}
function takt(){RAF=0;TO=0;if(AUS_)return;var n=jetzt(),K=root.AT3KUNDEN;if(!X||!MA()||!L4.laeuft||!L4.laeuft()){if(LETZT){LETZT=0;FRISCH=true}planen(500);return}if(K&&K.angehalten&&K.angehalten()){LETZT=0;planen(400);return}
 if(LETZT&&n-LETZT>2500){FRISCH=true;LETZT=0}if(FRISCH){if(kern()&&kern().zustand&&kern().zustand.maler)hole();LETZT=n;planen(500);return}
 var dt=LETZT?Math.min(eilig()?.1:belebt()?.25:.6,(n-LETZT)/1000):0;LETZT=n;schritt(dt);var ms=jetzt()-n;M.schritt+=ms;M.schrittMax=Math.max(M.schrittMax,ms);M.n++;planen()}
function planen(ms){if(RAF||AUS_)return;if(ms==null&&eilig()){if(TO){clearTimeout(TO);TO=0}RAF=root.requestAnimationFrame(takt);return}if(!TO)TO=setTimeout(takt,ms==null?belebt()?90:400:ms)}
root.addEventListener('at3:maler',function(){if(!FRISCH)hole()});planen(400);

// ── Antippen und Karte (marktgast.js) ──
function satz(s){var T=X.karte,w={wen:s.b.wen.name,maler:s.b.maler.name,wunsch:s.b.wunsch,s:s.k.handel?s.k.handel.schild:s.b.schild,g:s.b.preis};
 return fuell(s.hat?T.hat:s.erg==='abbruch'?T.ohne:s.st==='geht'||s.st==='abschied'?T.platzt:s.st==='zahlt'?T.feilscht:s.st==='sieht'?T.sieht:s.st==='malt'?T.schaut:T.wartet,w)}
function karte(s){var G=root.AT3MARKTGAST,K=root.AT3KUNDEN;if(!G||!G.an||!G.an()||PROBE)return false;G.karte({nr:s.k.mr,k:s.k.heim,pid:s.k.pid,name:s.k.name,kunde:K&&K.kunde?K.kunde(s.k.mr):null});return true}
// Für marktgast.js: {x, fy, satz, k} solange er hier steht
function figur(n){var s=szene(n);return s&&s.fig?{x:s.x,fy:s.fy,satz:satz(s),rede:s.hat?reihum(X.heim,s.b.nr):s.st==='sieht'||s.st==='zahlt'?urteil(X,s.b):s.halb?fuell(reihum(X.zaun,s.b.nr),{wen:s.b.wen.name}):bestellung(X,s.b),ml5:true,k:root.AT3KUNDEN.kunde(n),hat:true,st:'ml5'}:null}
// Was er hier schon bezahlt hat (Gold): solange er feilscht 0, danach der gebuchte Preis; null = steht nicht hier
function bezahlt(n){var s=szene(n);return s&&s.fig?(s.hat?s.b.preis:0):null}
// Sein Bild unter den Einkäufen: kleines Gemälde, Titel, gebuchter Preis. Erst wenn er es wirklich hat
function einkauf(el,w){if(!X||!el)return;var s=szene(w.nr),L=ALB.filter(function(b){return b.kunde&&b.kunde.ort===w.k&&b.kunde.pid===w.pid&&!(s&&s.b.nr===b.nr&&!s.hat)&&!PL.some(function(p){return p.w.some(nr({b:b}))})}).slice(0,3),key=L.map(function(b){return b.nr}).join();if(el.dataset.ml5===key)return;el.dataset.ml5=key;el.innerHTML='';
 L.forEach(function(b){var d=D.createElement('div'),c=D.createElement('canvas'),t=D.createElement('span');d.style.cssText='display:flex;gap:10px;align-items:center;margin:6px 0';c.width=20;c.height=26;c.style.cssText='width:60px;height:78px;image-rendering:pixelated;border:2px solid #3b2a1e;flex:none';d.appendChild(c);d.appendChild(t);el.appendChild(d);
  root.L4MARKT.werk.frage('malbild',{bild:b,gross:0,fort:1}).then(function(r){if(r&&r.img){c.getContext('2d').drawImage(r.img,0,0,20,26);if(r.img.close)r.img.close()}t.textContent=fuell(b.halb?X.karte.kaufZaun:X.karte.kauf,{titel:r&&r.titel||b.wen.name,g:b.preis})},fehler('card'))})}
root.L4MALERKUNDEN=Object.assign({
 // TD5: wie leih in kunden.js, nur auf dem Heimweg
 leih:function(nr){var s=szene(nr);if(!s||!s.fig||s.st!=='geht'||s.leih)return null;s.leih=true;s.col=8;return{f:s.fig,x:s.x,y:s.fy,li:!!s.dir,setz:function(x,y,li,col){s.x=x;s.fy=y;s.dir=li?1:0;s.col=col;setze(s)},gib:function(){s.leih=false}}},
 nimm:nimm,andere:andere,istDa:istDa,steht:wo,figur:figur,bezahlt:bezahlt,einkaeufe:einkauf,karte:karte,satz:function(b){return X?urteil(X,b):''},mess:M,texte:function(){return X},verlauf:function(){return VERLAUF},plaetze:function(){return PL},zaunKaeufer:function(){return ZAUNW},schritt:schritt,hole:hole,
 frisch:function(){FRISCH=true},pause:function(an){AUS_=!!an;if(!an){LETZT=0;planen(0)}},probe:function(k){PROBE=k?{kern:k}:null;FRISCH=true}},RE);
})(typeof self!=='undefined'?self:this);
