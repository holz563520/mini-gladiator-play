// WAS DIE DATEI TUT: Gesang des Barden Tullius (BD4, self.AT3GESANG). Schickt ein Lied an gesang-worker.js, bekommt je Zeile ein gemischtes Tonstück
// und spielt die Stücke nahtlos ab. Hauptkern: nur abspielen und Zeiten nachschlagen. Lädt nichts, bevor bereite() gerufen wird (Wörterbuch 2,1 MB erst dann).
//
// So benutzt man es (BD5):
//   AT3GESANG.ein(tonCtx)            Tonausgang übergeben, der beim Antippen des Knopfs „Voice“ erzeugt wurde (spiel.js). Ohne ihn wird nicht gerechnet.
//   AT3GESANG.bereite(lied, seed)    Promise, erfüllt mit {titel, dauer, melodie, stimme}, sobald ohne Aussetzer gesungen werden kann (meist nach ein, zwei Zeilen).
//                                    Abgelehnt (Error, .grund = 'aus' | 'ton' | 'langsam' | 'ersetzt' | 'fehler'): dann bei Sprechblasen bleiben.
//                                    bereite(lied, seed, {gast:<Kennung>}) oder lied.gast (BG4): Der Boss singt alles, was sonst Tullius singt; der spielt nur noch.
//   AT3GESANG.spiele(ab)             zuletzt vorbereitetes Lied ab Zeile ab (0 = mit Vorspiel). Läuft noch eins, endet es erst am Taktende. true/false.
//   AT3GESANG.stopp()                am Taktende ausblenden, gibt die Sekunden bis zur Stille zurück. stopp(true) sofort.
//   AT3GESANG.lage()                 {zeile, silbe, mund 0–1, schlag 0–1, ende}; dazu t, dauer, text (Silbe), bpm und zeile0 (Anfang jeder Zeile in s) des laufenden Lieds, schlagNr (zählt jeden Anschlag), kette 0–1.
//                                    zeile -1 im Vorspiel, silbe -1 vor dem ersten Ton. ende:true, wenn es vorbei ist; null, wenn noch nie etwas lief.
//                                    Dazu stimmen:{T,G,D} (Mund 0–1 je Sänger) und schlaege:{T,G,D} (Anschlag 0–1: Laute, Kessel, Harfe). mund ist der weiteste der drei.
//                                    Singen Tiere mit (coldballad, brotherwolf), dazu tiere:{W,E}: Maul des Windspiels oder des Wolfs und Schnabel der Eule 0–1.
//                                    Mit Gast dazu gast:{id, mund 0–1}, stimmen.T bleibt dann 0 (Tullius singt nicht). Ohne Gast fehlt das Feld.
//   AT3GESANG.laut(0…1)              Lautstärke nach Entfernung, weich nachgeführt.
//   AT3GESANG.ton(name, laut)        kurzer Ton für die Pause: 'stimmen-T', 'stimmen-G', 'stimmen-D' (Instrument stimmen), 'schnarchen'. Promise mit der Länge in s, 0 = kein Ton.
// Zu zweit und zu dritt (BD12): Zeilen mit wer:['T','G','D'] und art:'solo'|'ruf'|'zusammen'. Ohne wer singt Tullius wie bisher. Freiwillig lied.spielt:['T','G','D']: wer mitspielt,
// ohne zu singen (sonst spielen alle, die im Lied vorkommen). Solche Lieder werden ganz fertig gerechnet, erst dann ist bereite() erfüllt. Dauerte das länger als das Lied selbst,
// singt Tullius für den Rest der Sitzung allein und die anderen spielen nur (zustand().nurTullius); ist auch das zu langsam, bleibt es bei Sprechblasen.
// Techno, Rock, Punk, Heavy Metal und Death Metal (Melodie „wild-techno“, „wild-techno-albern“, „wild-rock“, „wild-metal“, „wild-death“, „wild-punk“, Lieder aus repertoire.js) laufen genauso, gerechnet in wild.js. Techno über echte Kämpfe (BD16) bringt seinen Ablauf in lied.stueck mit, ebenso Hip-Hop (BD17, Melodie „rap-…“, gerechnet in rap.js).
// Speicher: höchstens ein laufendes und ein vorbereitetes Lied, als 16-Bit-Ton, zusammen unter 10 MB. Der Hintergrundkern endet nach 90 s ohne Auftrag.
// Zu langsam: rechnet das Gerät länger als es singt, lehnt bereite() ab und bleibt für diese Sitzung dabei. Notausschalter ?bd=0, ?bd4=0. Nur ohne Gäste: ?bg=0, ?bg4=0 (dann singt Tullius selbst).
(function(){
'use strict';
var V='989694ec', MAX_B=10*1048576, RUHE=90000, VORLAUF=1.5, SICHER=1.5, BLENDE=.01;
var hier=(document.currentScript&&document.currentScript.src||'').replace(/[^\/]*$/,'');
var AUS=/[?&]bd4?=0(&|$)/.test(location.search||'');
var OHNE=/[?&]bg4?=0(&|$)/.test(location.search||'');
var worker=null, ctx=null, regler=null, pegel=1, seq=0, lieder=[], jetzt=null, neu=null, takt=0, ruhe=0, toene={}, klingt=[];
var Z={aus:AUS,langsam:false,nurTullius:false,ganzMs:0,fehler:null,lieder:0,aussetzer:0,zeilenMs:0,bandMs:0,startMs:0,verhaeltnis:0,speicher:0,kern:false};

function fehler(grund,text){var e=new Error(text||grund);e.grund=grund;return e}
function schluessel(l,seed,o){return JSON.stringify([o.klang,l.titel,l.melodie,seed>>>0,o.stimme||'',o.melodie||'',o.G||'',o.D||'',gast(l,o),l.spielt||0,l.stueck||0,l.zeilen.map(function(z){return[z.text,z.teil,z.schlag,z.wer,z.art]})])}
function gast(l,o){return OHNE?'':String(o.gast||l.gast||'')}
function speicher(){var b=0,n;for(n in toene)if(toene[n].pcm)b+=toene[n].pcm.byteLength;lieder.forEach(function(L){L.stuecke.forEach(function(s){b+=s.pcm.byteLength})});return Z.speicher=b}

function kernAus(){clearTimeout(ruhe);tonWeg();if(worker){try{worker.terminate()}catch(e){}worker=null;Z.kern=false}}
function ruhig(){clearTimeout(ruhe);ruhe=setTimeout(function(){if(!lieder.some(function(L){return!L.fertig}))kernAus()},RUHE)}
function starte(){clearTimeout(ruhe);if(worker)return worker;
 if(typeof Worker==='undefined')throw fehler('fehler','no background core');
 worker=new Worker(hier+'gesang-worker.js?v='+V);Z.kern=true;worker.onmessage=function(e){nimm(e.data||{})};
 worker.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();var t='singing core: '+(e&&e.message||'failed');Z.fehler=t;kernAus();
  lieder.slice().forEach(function(L){if(!L.fertig)raus(L,fehler('fehler',t))});};
 return worker}

// Lied fallen lassen: Rechnung abbrechen, Ton freigeben. Läuft es gerade, spielt es bis zur letzten fertigen Zeile.
function raus(L,e){var i=lieder.indexOf(L);if(i>=0)lieder.splice(i,1);if(neu===L)neu=null;L.tot=true;
 if(!L.fertig&&worker)worker.postMessage({weg:L.id});if(L.nein){var n=L.nein;L.ja=L.nein=null;n(e||fehler('ersetzt','replaced by a newer song'))}speicher()}

function nimm(d){var L=null;if(d.tonstueck||d.tonfehler){nimmTon(d);return}lieder.forEach(function(x){if(x.id===d.id)L=x});if(!L)return;
 if(d.fehler){Z.fehler=d.fehler;raus(L,fehler('fehler',d.fehler));ruhig();return}
 if(d.kopf){L.kopf=d.kopf;Z.bandMs=d.kopf.bandMs;return}
 if(d.fertig){L.fertig=true;Z.lieder++;Z.ganzMs=d.ms;ruhig();pruefe(L);return}
 var s=d.stueck;L.stuecke[s.k]=s;L.ms.push(s.ms);Z.zeilenMs=s.ms;
 if(speicher()>MAX_B&&L!==jetztLied()){raus(L,fehler('fehler','song too long for memory'));return}
 pruefe(L)}
function jetztLied(){return jetzt&&jetzt.L}

// Kann ab jetzt durchgesungen werden? Jede offene Zeile muss mit Sicherheit fertig sein, bevor sie dran ist.
// Die erste Zeile rechnet ein Kern immer langsam (Anlauf). Darum zählt ab der zweiten die letzte Zeile, und „zu langsam“ wird erst danach entschieden.
function pruefe(L){if(L.kopf.mehr){pruefeMehr(L);return}
 var K=L.kopf,n=K.start.length,f=L.stuecke.length,geht=true,k,je=(L.ms[L.ms.length-1]||0)/1000;
 Z.verhaeltnis=je/((K.dauer-K.start[0]-K.taktS)/n);if(!L.ja)return;
 if(Z.verhaeltnis>1&&f>1&&f<n){Z.langsam=true;raus(L,fehler('langsam','this device is too slow to sing'));kernAus();return}
 for(k=f;k<n;k++)if((k-f+1)*je*SICHER>K.start[k]-VORLAUF)geht=false;
 if(geht||L.fertig){var ja=L.ja;L.ja=L.nein=null;Z.startMs=performance.now()-L.t0;ja(info(L))}}
// Zu mehreren: das ganze Lied muss fertig sein. Hochgerechnet wird je Stimme und Zeile, ohne die erste (Anlauf).
function pruefeMehr(L){var K=L.kopf,f=L.ms.length,i,z=0,m=0,rest=0,bis=performance.now()-L.t0;if(!L.ja)return;
 if(L.fertig){var ja=L.ja;L.ja=L.nein=null;Z.startMs=bis;Z.verhaeltnis=Z.ganzMs/1000/K.dauer;ja(info(L));return}
 for(i=1;i<f;i++){z+=K.wer[i].length;m+=L.ms[i]}for(i=f;i<K.wer.length;i++)rest+=K.wer[i].length;
 if(f<2||(K.bandMs+m+L.ms[0]+rest*m/z)/1000<K.dauer)return;
 Z.nurTullius=true;worker.postMessage({weg:L.id});L.id=++seq;L.kopf=null;L.stuecke=[];L.ms=[];L.fertig=false;schicke(L)}
function schicke(L){var l=L.lied,o=L.o;
 starte().postMessage({id:L.id,lied:{melodie:l.melodie,spielt:l.spielt,stueck:l.stueck,zeilen:l.zeilen.map(function(z){return{text:z.text,teil:z.teil,schlag:z.schlag,teilung:z.teilung,wer:z.wer,art:z.art,laut:z.laut}})},
  seed:L.seed,klang:o.klang,stimme:o.stimme,melodie:o.melodie,G:o.G,D:o.D,gast:gast(l,o)||undefined,nurT:Z.nurTullius})}
function info(L){return{titel:L.lied.titel||'',dauer:L.kopf.dauer,melodie:L.kopf.melodie,stimme:L.kopf.stimme,zeilen:L.kopf.start.length,gast:gast(L.lied,L.o)||undefined}}

// o: {gast}, dazu nur für Hörprobe und Tests {stimme, melodie, G, D}
function bereite(lied,seed,o){o=o||{};
 if(AUS)return Promise.reject(fehler('aus','switched off'));
 if(Z.langsam)return Promise.reject(fehler('langsam','this device is too slow to sing'));
 if(!ctx)return Promise.reject(fehler('ton','no audio output'));
 if(!lied||!Array.isArray(lied.zeilen)||!lied.zeilen.length)return Promise.reject(fehler('fehler','no song'));
 var k=schluessel(lied,seed,o),L=null;lieder.forEach(function(x){if(x.k===k)L=x});
 if(L){if(L!==neu&&neu&&neu!==jetztLied())raus(neu);neu=L;return L.versprechen}
 lieder.slice().forEach(function(x){if(x!==jetztLied())raus(x)});
 L={id:++seq,k:k,lied:lied,o:o,seed:seed>>>0,kopf:null,stuecke:[],ms:[],fertig:false,tot:false,t0:performance.now()};
 L.versprechen=new Promise(function(ja,nein){L.ja=ja;L.nein=nein});lieder.push(L);neu=L;
 try{schicke(L)}
 catch(e){Z.fehler=String(e&&e.message||e);raus(L,e.grund?e:fehler('fehler',Z.fehler))}
 return L.versprechen}

function ein(c){if(c&&c!==ctx){stopp(true);ctx=c;regler=ctx.createGain();regler.gain.value=pegel;regler.connect(ctx.destination)}
 if(!ctx)return false;if(ctx.state==='suspended'&&ctx.resume)ctx.resume();return!AUS}
function aus(){stopp(true);lieder.slice().forEach(function(L){raus(L)});neu=null;kernAus();toene={}}
// Kurze Töne: einmal gerechnet, dann behalten (alle vier zusammen rund 0,7 MB)
function nimmTon(d){Object.keys(toene).forEach(function(n){var t=toene[n];if(t.id!==d.id)return;if(d.tonfehler){Z.fehler=d.tonfehler;delete toene[n];t.ja(null);return}
  var ja=t.ja;t.pcm=d.tonstueck;t.sr=d.sr;t.ja=null;speicher();ja(t)});if(!lieder.some(function(L){return!L.fertig}))ruhig()}
function ton(name,l){if(AUS||!ctx||document.hidden)return Promise.resolve(0);var t=toene[name];
 if(!t){t=toene[name]={id:++seq,pcm:null,ja:null};t.da=new Promise(function(ja){t.ja=ja});
  try{starte().postMessage({id:t.id,ton:String(name)})}catch(e){Z.fehler=String(e&&e.message||e);delete toene[name];return Promise.resolve(0)}}
 var c=ctx;return t.da.then(function(t){if(!t||c!==ctx||document.hidden)return 0;var g=ctx.createGain(),q=ctx.createBufferSource();g.gain.value=l==null?1:Math.max(0,Math.min(1,+l||0));
  q.buffer=puffer(t.pcm,t.sr);q.connect(g);g.connect(regler);klingt.push(q);q.onended=function(){var i=klingt.indexOf(q);if(i>=0)klingt.splice(i,1);try{g.disconnect()}catch(e){}};q.start();return t.pcm.length/t.sr})}
function tonWeg(){Object.keys(toene).forEach(function(n){var ja=toene[n].ja;if(ja){delete toene[n];ja(null)}})}   // Kern beendet: offene Töne absagen
function tonAus(){klingt.slice().forEach(function(q){try{q.stop()}catch(e){}})}
function puffer(p,sr){var b=ctx.createBuffer(1,p.length,sr),x=b.getChannelData(0),i;for(i=0;i<p.length;i++)x[i]=p[i]/32768;return b}
function laut(x){pegel=Math.max(0,Math.min(1,+x||0));if(regler)regler.gain.setTargetAtTime(pegel,ctx.currentTime,.15)}

// Ein Auftritt: at[k] = Tonzeit, zu der Stück k beginnt. Kommt eine Zeile zu spät, rückt der Rest nach hinten statt zu stottern.
function spiele(ab){var L=neu;if(AUS||!ctx||!L||L.ja||!L.kopf)return false;ab=Math.max(0,Math.min(L.kopf.start.length-1,ab|0));if(!L.stuecke[ab])return false;
 var t=ctx.currentTime+.06;if(jetzt&&!jetzt.vorbei)t=Math.max(t,ctx.currentTime+stopp()+.05);
 var g=ctx.createGain();g.connect(regler);
 var A={L:L,g:g,at:[],k:ab,erstes:ab,q:[],bis:Infinity,vorbei:false,davor:jetzt&&!jetzt.vorbei?jetzt:null};A.at[ab]=t;
 jetzt=A;plane();clearInterval(takt);takt=setInterval(plane,200);return true}
function plane(){var A=jetzt,t=ctx.currentTime;if(!A||A.vorbei){clearInterval(takt);return}
 if(A.davor){if(t>=A.davor.bis){ende(A.davor);A.davor=null}else lege(A.davor,t)}
 if(t>=A.bis){ende(A);clearInterval(takt);return}
 lege(A,t)}
function lege(A,t){var K=A.L.kopf,n=K.start.length;
 while(A.k<n&&A.at[A.k]-VORLAUF<t&&A.at[A.k]<A.bis){var s=A.L.stuecke[A.k];
  if(!s){if(A.L.tot)A.bis=Math.min(A.bis,A.at[A.k]+BLENDE);break}
  if(A.at[A.k]<t+.02){if(A.k>A.erstes)Z.aussetzer++;A.at[A.k]=t+.05}
  var p=s.pcm,q=ctx.createBufferSource();q.buffer=puffer(p,K.sr);q.connect(A.g);q.start(A.at[A.k]);A.q.push(q);
  q.onended=(function(q){return function(){try{q.disconnect()}catch(e){}var j=A.q.indexOf(q);if(j>=0)A.q.splice(j,1)}})(q);
  if(A.k+1<n)A.at[A.k+1]=A.at[A.k]+K.start[A.k+1]-K.start[A.k];else A.bis=Math.min(A.bis,A.at[A.k]+p.length/K.sr);
  A.k++}}
function ende(A){if(A.vorbei)return;A.vorbei=true;A.q.slice().forEach(function(q){try{q.onended=null;q.stop()}catch(e){}try{q.disconnect()}catch(e){}});A.q=[];try{A.g.disconnect()}catch(e){}
 if(A.L!==neu){var i=lieder.indexOf(A.L);if(i>=0)raus(A.L)}}

// Liedzeit zur Tonzeit t: letztes Stück, das schon begonnen hat
function liedzeit(A,t){var k=A.erstes,j;for(j=k;j<A.at.length;j++)if(A.at[j]<=t)k=j;var K=A.L.kopf,z=K.start[k]+t-A.at[k];
 return{k:k,t:k+1<K.start.length?Math.min(z,K.start[k+1]+BLENDE):z}}

function stopp(sofort){var A=jetzt;if(sofort===true)tonAus();if(!A||A.vorbei||!ctx)return 0;var t=ctx.currentTime;
 if(sofort===true){if(A.davor)ende(A.davor);A.bis=t;ende(A);clearInterval(takt);return 0}
 if(A.halt)return Math.max(0,A.bis-t);
 if(A.at[A.erstes]>t){A.bis=t;var d=A.davor;ende(A);if(d){jetzt=d;clearInterval(takt);takt=setInterval(plane,200);return Math.max(0,d.bis-t)}clearInterval(takt);return 0}
 var K=A.L.kopf,z=liedzeit(A,t).t,r=K.taktS-((z-K.vor)%K.taktS+K.taktS)%K.taktS;if(r<.3)r+=K.taktS;   // Rest bis zum Taktende, mindestens 0,3 s zum Ausblenden
 A.halt=true;A.bis=Math.min(A.bis,t+r);r=A.bis-t;var w=Math.min(.3,r);
 A.g.gain.setValueAtTime(1,A.bis-w);A.g.gain.linearRampToValueAtTime(0,A.bis);plane();return r}

function null3(){return{T:0,G:0,D:0}}
function mundBei(m,s,z){var x=(z-s.mund0)/.02,j=Math.floor(x);return j>=0&&j+1<m.length?(m[j]+(m[j+1]-m[j])*(x-j))/255:0}
function bisher(h,z){var a=0,b=h.length;while(a<b){var c=a+b>>1;if(h[c][0]<=z)a=c+1;else b=c}return a}      // Zahl der Anschläge bis jetzt
// Mit Gast gehört der Mund von T dem Boss, nicht Tullius
function lage(){var R=lageT(),A=jetzt,g;if(!R||!A)return R;if(A.davor&&!A.davor.vorbei&&ctx.currentTime<A.davor.bis)A=A.davor;g=gast(A.L.lied,A.L.o);if(g){R.gast={id:g,mund:R.stimmen.T};R.stimmen.T=0}return R}
function lageT(){var A=jetzt;if(!A)return null;if(A.davor&&!A.davor.vorbei&&ctx.currentTime<A.davor.bis)A=A.davor;var K=A.L.kopf;
 if(A.vorbei||ctx.currentTime>=A.bis)return{zeile:K.start.length-1,silbe:-1,mund:0,schlag:0,kette:0,schlagNr:0,ende:true,t:K.dauer,dauer:K.dauer,text:'',stimmen:null3(),schlaege:null3()};
 // Was man jetzt hört, wurde etwas früher abgeschickt (Bluetooth, Handy)
 var t=ctx.currentTime-Math.min(.3,ctx.outputLatency||0),R={zeile:-1,silbe:-1,mund:0,schlag:0,kette:0,schlagNr:0,ende:false,t:0,dauer:K.dauer,text:'',stimmen:null3(),schlaege:null3(),bpm:K.bpm,zeile0:K.zeile0};
 if(t<A.at[A.erstes])return R;
 var P=liedzeit(A,t),z=P.t,s=A.L.stuecke[P.k],i,a,n;R.t=z;
 if(z>=K.zeile0[P.k]-.02)R.zeile=P.k;else R.zeile=P.k-1;
 if(s&&R.zeile===P.k){if(s.stimmen)for(n in s.stimmen)R.mund=Math.max(R.mund,R.stimmen[n]=mundBei(s.stimmen[n],s,z));else R.mund=R.stimmen.T=mundBei(s.mund,s,z);
  for(i=0;i<s.silben.length&&s.silben[i][0]<=z;i++){R.silbe=i;R.text=s.silben[i][2]}}
 a=bisher(K.schlag,z);R.schlagNr=a;if(a){var h=K.schlag[a-1],f=Math.exp(-(z-h[0])/.12);R.schlag=h[1]*f;R.kette=h[2]*f}
 if(K.tiere){i=Math.floor(z/K.tiere.je);R.tiere={W:(K.tiere.W[i]||0)/255,E:(K.tiere.E[i]||0)/255}}      // „Hold Me (I Am Cold)“: Maul des Windspiels, Schnabel der Eule
 if(K.spiel)for(n in K.spiel){a=bisher(K.spiel[n],z);if(a){h=K.spiel[n][a-1];R.schlaege[n]=h[1]*Math.exp(-(z-h[0])/.12)}}else R.schlaege.T=R.schlag;
 // Pfiffe und Zwischenrufe des Klangstils, auch von Tieren mit eigener Kennung (H, R in stil/bowlblues.js): nur der Mund im Bild, mund und silbe bleiben bei der gesungenen Zeile
 if(K.rufe)for(n in K.rufe){a=bisher(K.rufe[n],z);if(a&&(h=K.rufe[n][a-1])[1]>z)R.stimmen[n]=Math.max(R.stimmen[n]||0,h[2]*Math.min(1,(z-h[0])/.05,(h[1]-z)/.05))}
 return R}

document.addEventListener('visibilitychange',function(){if(document.hidden)stopp(true)});
self.AT3GESANG={ein:ein,aus:aus,bereite:bereite,spiele:spiele,stopp:stopp,lage:lage,laut:laut,ton:ton,zustand:function(){speicher();return Z},
 _stuecke:function(){return neu&&{kopf:neu.kopf,stuecke:neu.stuecke,fertig:neu.fertig}}};
})();
