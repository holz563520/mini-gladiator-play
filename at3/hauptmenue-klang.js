// WAS DIE DATEI TUT: HM6b2 (HAUPTMENUE_FAHRPLAN.md): die Geräusche des Platzes im Hauptmenü. self.AT3MENUEKLANG. Geladen nur von hauptmenue.js, erst nach dem ersten Antippen (vorher darf der Browser keinen Ton geben).
// · Fertige kleine Klänge (hauptmenue/klang-*.mp3, klaenge.json, erzeugt von tools/hm6-klaenge.cjs aus den Klängen von HM2), nichts wird hier gerechnet. klang-platz bleibt geladen, das Päckchen einer Szene kommt mit ihr und geht mit ihr.
// · Woher: L4PLATZLEBEN.klang meldet die Geräusche der Szenen mit Ort; mitschrift() hört auf alles, was sich bewegt (Schritte, Hufe, Karren, Pinsel, Kauen), wie MITSCHREIBEN in tools/hm-klangfilm.cjs; dazu Wind, Stimmen, Feuer, ab und zu Krähe, Hund, Händlerruf.
// · Ort: Was die Kamera zeigt, ist laut und kommt von der richtigen Seite, Entferntes ist leise und dumpf (lage(), wie der Mischer aus HM2).
// · Die Lieder bleiben vorn: Alle Geräusche laufen durch einen Begrenzer (nie lauter als DECKE im Sprachband), und in jeder gesungenen Zeile wird so weit gesenkt, dass der Gesang mindestens ABSTAND dB darüber liegt (pegel in klaenge.json).
// · Unter Tage (HM6c): Z.unten = {tief 0 bis 1, K}. Der Platz wird mit der Tiefe leise und dumpf, dafür Hall des Schachts und die Klänge aus klang-unten (spiele(), gerufen von hauptmenue-unten.js).
// · ende(): binnen 0,25 s still, alle Quellen angehalten, Klänge und Anmeldungen weg. Den Tonkanal schließt hauptmenue.js.
// Notausschalter ?hmklang=0. Prüfen: _.schreibe(uhr) spielt nichts, sondern schreibt mit; _.nachspielen(…) rechnet daraus genau diesen Ton.
(function(root){'use strict';
var ABSTAND=11,DECKE=-25,LUECKE=.6,HOECHSTENS=16,ORDNER='hauptmenue/',V='d0ec9f1c';
var D=null,BUF={},LADT={},ctx=null,MO=null,AUS=false,VOL=0,LOG=null,UHR=null,DUCK=-1,Z=null,M={gespielt:{},ausgelassen:0,bytes:0,ms:0,max:0,n:0,fehler:'',laufend:0};
var P=null,ENDEN=[],SPAETER=[];
function zeit(){return UHR?UHR():ctx?ctx.currentTime:0}
function fehl(e){M.fehler=String(e&&e.message||e)}

// ── Wiedergabe ── ein Satz Knoten je Tonkanal; alle Zeiten kommen von außen, damit nachspielen() dasselbe noch einmal rechnen kann
function motor(c,holen){var bus=c.createGain(),b=c.createDynamicsCompressor(),aus=c.createGain(),duck=c.createGain(),laut=c.createGain(),DA={},Q=[];
 b.threshold.value=-20;b.knee.value=0;b.ratio.value=20;b.attack.value=.002;b.release.value=.18;aus.gain.value=.6;duck.gain.value=0;laut.gain.value=0;bus.connect(b);b.connect(aus);aus.connect(duck);duck.connect(laut);laut.connect(c.destination);
 function kette(q){var s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner?c.createStereoPanner():null;f.type='lowpass';f.Q.value=.3;f.frequency.value=Math.min(q.lp,c.sampleRate*.45);if(p){p.pan.value=q.pan;g.connect(p);p.connect(bus)}else g.connect(bus);s.connect(f);f.connect(g);s.buffer=holen(q.p);return{s:s,f:f,g:g,p:p}}
 function raus(k){[k.s,k.f,k.g,k.p].forEach(function(x){if(x)try{x.disconnect()}catch(e){}})}
 return{schuss:function(q,t){var k=kette(q);k.g.gain.value=q.g;k.s.playbackRate.value=q.r;Q.push(k);k.s.onended=function(){raus(k);var i=Q.indexOf(k);if(i>=0)Q.splice(i,1)};k.s.start(t,Math.max(0,q.c[0]-.04),q.c[1]+.1)},
  dauer:function(q,t){var k=DA[q.k];if(!k){if(!(q.g>0))return;k=DA[q.k]=kette(q);k.g.gain.value=0;k.s.loop=true;k.s.loopStart=q.c[0];k.s.loopEnd=q.c[0]+q.c[1];k.s.start(t,q.c[0])}
   k.g.gain.setTargetAtTime(q.g,t,q.g>0?.12:.08);k.f.frequency.setTargetAtTime(Math.min(q.lp,c.sampleRate*.45),t,.12);if(k.p)k.p.pan.setTargetAtTime(q.pan,t,.12);if(!(q.g>0)){delete DA[q.k];Q.push(k);k.s.onended=function(){raus(k);var i=Q.indexOf(k);if(i>=0)Q.splice(i,1)};k.s.stop(t+.7)}},
  duck:function(q,t){duck.gain.setTargetAtTime(q.v,t,q.tau)},laut:function(q,t){laut.gain.setTargetAtTime(q.v,t,.04)},
  ende:function(q,t){laut.gain.cancelScheduledValues(t);laut.gain.setTargetAtTime(0,t,.05)},
  halt:function(){Object.keys(DA).forEach(function(k){Q.push(DA[k])});DA={};Q.splice(0).forEach(function(k){k.s.onended=null;try{k.s.stop()}catch(e){}raus(k)});[bus,b,aus,duck,laut].forEach(function(x){try{x.disconnect()}catch(e){}})},zahl:function(){return Q.length+Object.keys(DA).length}}}
function tu(a,q){if(LOG)LOG.push(Object.assign({a:a,t:zeit()},q));else if(MO)MO[a](q,zeit())}

// ── Päckchen ── entpackt mit 22 kHz, das spart die Hälfte an Speicher
function entpacke(b){var O=root.OfflineAudioContext||root.webkitOfflineAudioContext,o=null;try{o=new O(1,1,22050)}catch(e){o=ctx}return new Promise(function(ok,no){var p=o.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(no)})}
function lade(id){if(BUF[id])return Promise.resolve(BUF[id]);return LADT[id]||(LADT[id]=root.fetch(ORDNER+'klang-'+id+'.mp3?v='+V).then(function(r){if(!r.ok)throw Error('klang-'+id+' '+r.status);return r.arrayBuffer()}).then(entpacke).then(function(b){if(AUS||!LADT[id])return null;BUF[id]=b;M.bytes+=b.length*4;return b}).catch(function(e){fehl(e);if(!AUS)root.setTimeout(function(){delete LADT[id]},8000);return null}))}
function frei(id){if(BUF[id])M.bytes-=BUF[id].length*4;delete BUF[id];delete LADT[id]}
function pakete(){var an={},L=Z&&Z.leben;if(L){L._.SZ.forEach(function(s){if(s.st)an[s.n]=1});L._.grosse().forEach(function(n){an[n]=1})}if(Z&&Z.ort==='load')an.kopf=1;if(Z&&(Z.gleich||Z.unten))an.unten=1;if(Z&&Z.ort==='opt')an.feilschen=1;Object.keys(an).forEach(function(n){if(D.paket[n])lade(n)});Object.keys(LADT).forEach(function(n){if(n!=='platz'&&!an[n])frei(n)})}
var ANDERS={'koepfe-klappern':'kopf-klappern',streit:'gemecker'};
function finde(n,sz){var A=[sz,'platz'].concat(Object.keys(BUF)),i;for(i=0;i<A.length;i++)if(A[i]&&BUF[A[i]]&&D.paket[A[i]]&&D.paket[A[i]][n])return A[i];return null}

// ── Ort ── wie lage() in tools/hm-klang.cjs. r = 1 am Bildrand
function lage(x,y){var c=Z.K;if(!c||x==null)return{g:1,pan:0,lp:11000};var dx=(x-c.x)/(c.w/2/c.z),dy=(y-c.y)/(c.h/2/c.z),r=Math.sqrt(dx*dx+dy*dy*.81),nah=Math.max(.5,Math.min(1.35,Math.sqrt(c.z*720/Math.min(c.w,Math.max(390,c.h*.62))/2.2)));
 return{g:nah/(1+Math.pow(Math.max(0,r-.35),2)*1.5),pan:Math.max(-.85,Math.min(.85,dx*.6)),lp:Math.max(700,11000/(1+Math.pow(Math.max(0,r-.5),2)*2.2))}}
function schuss(n,x,y,st,sz,o){if(AUS||!D||!Z||VOL<=0)return;n=ANDERS[n]||n;var p=finde(n,sz);if(!p){M.fehlt=M.fehlt||{};M.fehlt[n]=1;return}var l=lage(x,y),klein=/^(schritt|huf)$/.test(n),t=zeit();if(l.g<(klein?.3:.16))return;
 ENDEN=ENDEN.filter(function(e){return e>t});if(ENDEN.length>=(klein?HOECHSTENS-6:HOECHSTENS)){M.ausgelassen++;return}
 var F=D.paket[p][n],c=F[o&&o.nr!=null?o.nr%F.length:Math.floor(Math.random()*F.length)],r=.95+Math.random()*.1;ENDEN.push(t+c[1]);M.gespielt[n]=(M.gespielt[n]||0)+1;tu('schuss',{n:n,p:p,c:c,g:.85*l.g*st,pan:l.pan,lp:l.lp,r:r})}
// Dauerklang k (ein Klang je Kennung); st 0 = aus
var DAN={};function dauer(k,n,x,y,st,pk){pk=pk||'platz';if(!BUF[pk])return;var l=lage(x,y),T=Z.unten&&pk==='platz'&&k!=='fackel'?Z.unten.tief:0,a=DAN[k];if(T){l.lp=Math.min(l.lp,11000*Math.pow(.05,T));st*=1-.92*T}var g=VOL>0?.85*l.g*st:0;if(g<.03)g=0;if(!a&&!g)return;if(a&&Math.abs(a.g-g)<.012&&Math.abs(a.pan-l.pan)<.03&&Math.abs(a.lp-l.lp)<300)return;tu('dauer',{k:k,n:n,p:pk,c:D.paket[pk][n],g:g,pan:l.pan,lp:l.lp});if(g)DAN[k]={g:g,pan:l.pan,lp:l.lp};else delete DAN[k]}

// ── Was hört man? ──
// Szenen aus HM3. Was dort einmal gemeldet wird, aber andauert, hört mitschrift() selbst
var SELBST=/^(rennen|hufe|karrenraeder|pinsel)$/;
function szene(e,name){if(AUS||!Z||Z.unten&&Z.unten.K||SELBST.test(e.klang))return;schuss(e.klang,e.x,e.y,e.st,name);if(e.klang==='anfeuern')[2.6,5.2,7.8].forEach(function(s){SPAETER.push({in:s,n:e.klang,x:e.x,y:e.y,st:e.st*.85,sz:name})})}
var GEH={},TEIL={},KARR={t:9,x:0,y:0};
function mitschrift(dt){var L4=root.L4,F=L4.figuren(),i,f,m,d,lang,ochse,tier,NEU={};KARR.t+=dt;
 for(i=0;i<F.length;i++){f=F[i];if(f.x<-500||/huhn|flug|tipp|maler|^bd|teile/.test(f.id))continue;var y=f.fy!=null?f.fy:f.y;m=NEU[f.id]=GEH[f.id]||{x:f.x,y:y,w:Math.random()*14,seit:9,v:0};d=Math.hypot(f.x-m.x,y-m.y);m.x=f.x;m.y=y;if(d>40)continue;m.v+=(d/Math.max(.01,dt)-m.v)*.25;
  if(/^mv5-karren/.test(f.id)){if(d>.02){if(m.seit>.8){schuss('karren-ruckt',f.x,y,.8);schuss('karren-schieben',f.x-50,y,.7)}m.seit=0;KARR={t:0,x:f.x,y:y}}else m.seit+=dt;continue}
  ochse=/ochse/.test(f.id);tier=/hund|kraehe/.test(f.id);m.w+=d;lang=ochse?26:tier?22:m.v>75?21:16.8;if(d>.01&&m.w>=lang){m.w%=lang;schuss(ochse?'huf':m.v>75?'rennen':'schritt',f.x,y,ochse?.8:tier?.3:m.v>75?.9:.7)}}
 GEH=NEU;dauer('karren','karrenrad',KARR.x,KARR.y,KARR.t<.3?.8:0);
 var P=root.L4DIEBE&&root.L4DIEBE.lage&&root.L4DIEBE.lage(0);if(P&&P.v>75&&(TEIL.k=(TEIL.k||0)-dt)<=0){TEIL.k=.62;schuss('keuchen',P.x,P.y-50,.8)}
 var MA=root.L4MALER;if(MA&&MA._bild)for(i=0;i<2;i++)try{var b=MA._bild(i);if(TEIL['m'+i]!==b){TEIL['m'+i]=b;if(MA.lage(i).haltung==='malen'&&b>=4&&b<=9)schuss('tupfen',MA.plaetze[i].staffelei.x,MA.plaetze[i].y-40,b===9?.6:1)}}catch(e){}
 if(root.L4OCHSEN&&root.L4OCHSEN.ochsen)root.L4OCHSEN.ochsen().forEach(function(o){if(o.st!=='ring')return;var k='o'+o.nr,c=o.clip;if(TEIL[k]===c)return;TEIL[k]=c;var s={snort:'ochse-schnauben',toss:'ochse-muh',fressen:'kauen',kauen:'kauen',saufen:'kauen'}[c];if(s)schuss(s,o.x,o.y-50,.8)});
 var a=root.AT3FEILSCHSZENE&&root.AT3FEILSCHSZENE.aktiv&&root.AT3FEILSCHSZENE.aktiv();if(TEIL.f&&!a)schuss('muenze',TEIL.f.x,1510,1);TEIL.f=a?{x:a.x}:null}
// Ab und zu, irgendwo auf dem Platz; Rufe nur, wenn gerade niemand singt, die Glocke nur in der Pause (sie hat einen Ton)
var AB=4,GL=false;function zufaellig(dt,singt){if(Z.pause&&!Z.ruht){if(!GL){GL=true;if(Math.random()<.6){schuss('glocke',398,700,.9);AB=Math.max(AB,4)}}}else GL=false;AB-=dt;if(AB>0)return;AB=(Z.nacht?7:4.5)+Math.random()*6;
 var A=Z.nacht?['hund','lachen','hund','kraehe']:['kraehe','huhn','hund','lachen','kraehe','huhn'];if(!singt&&!Z.nacht)A.push('ruf','ruf','ruf');var n=A[Math.floor(Math.random()*A.length)],x=(Z.K?Z.K.x:873)+(Math.random()<.5?-1:1)*(60+Math.random()*130);
 if(n==='ruf'){var i=Math.floor(Math.random()*3),W=[205,600,1331];schuss('haendlerruf',W[i],1530,1,null,{nr:i})}else schuss(n,x,n==='kraehe'?1330:1590,n==='lachen'?.55:.7)}
var BT=0;function bett(dt){BT-=dt;if(BT>0)return;BT=.13;dauer('wind','wind',null,0,Z.nacht?.4:.3);var u=Z.unten&&Z.unten.K;dauer('hall','schacht-hall',null,0,Z.unten?.5*Z.unten.tief:0,'unten');dauer('gewirr','stimmengewirr',Z.K&&!u?700:null,1560,Z.K?(Z.nacht?.22:.48):.3);if(!Z.K)return;if(u){dauer('kessel','kessel',null,0,0);dauer('karren','karrenrad',null,0,0);dauer('fackel','fackel',null,0,.35);return}dauer('kessel','kessel',921,1551,.6);dauer('fackel','fackel',930,1470,Z.nacht?.7:0)}

// ── Vorrang der Lieder ──
function senke(){var S=D.pegel[Z.id]||[],v=LUECKE,singt=false,i;if(Z.pause||Z.ruht)v=1;else for(i=0;i<S.length;i++)if(Z.t>=S[i][0]-.35&&Z.t<=S[i][1]+.12){singt=true;v=Math.min(v,Math.pow(10,(S[i][2]-ABSTAND-DECKE)/20))}
 if(Math.abs(v-DUCK)>.01){tu('duck',{v:v,tau:v<DUCK?.07:.3});DUCK=v}return singt}

function start(c){ctx=c;return root.fetch(ORDNER+'klaenge.json?v='+V).then(function(r){if(!r.ok)throw Error('klaenge.json '+r.status);return r.json()}).then(function(d){if(AUS)return false;D=d;return lade('platz')}).then(function(b){if(AUS||!b)return false;MO=motor(ctx,function(p){return BUF[p]});var v=VOL;VOL=-1;laut(v);return true})}
function laut(v){if(v===VOL)return;VOL=v;if(MO)tu('laut',{v:v})}
// z = {id, t, pause, ruht, ort, nacht, leben (AT3MENUELEBEN oder null), K: {x, y, z, w, h} Bildmitte über dem Menü oder null beim Standbild}
function takt(dt,z){Z=z;if(AUS||!MO)return;var a=root.performance.now();try{if((P=(P||0)-dt)<=0){P=.5;pakete()}var L=root.L4PLATZLEBEN;if(z.leben&&L&&L.klang!==szene)L.klang=szene;var singt=senke();
  if(SPAETER.length)SPAETER=SPAETER.filter(function(s){if((s.in-=dt)>0)return true;if(L&&L._.szene(s.sz)&&!(z.unten&&z.unten.K))schuss(s.n,s.x,s.y,s.st,s.sz);return false});
  var u=z.unten&&z.unten.K;if(z.K&&z.leben&&!u)mitschrift(Math.min(.12,dt));bett(dt);if(z.K&&!u)zufaellig(dt,singt)}catch(e){fehl(e)}
 M.laufend=MO.zahl();a=root.performance.now()-a;M.n++;M.ms+=(a-M.ms)/Math.min(M.n,300);if(a>M.max)M.max=a}
function ende(){if(AUS)return;AUS=true;var L=root.L4PLATZLEBEN;if(L&&L.klang===szene)L.klang=null;SPAETER=[];if(MO){if(LOG)tu('ende',{});else MO.ende(null,zeit())}var m=MO;function weg(){if(m)m.halt();MO=null;BUF={};LADT={};M.bytes=0;M.laufend=0;ctx=null}root.setTimeout(weg,260);Z=null;GEH={};TEIL={};DAN={}}
// Für Film und Test: das Protokoll L noch einmal in Ruhe rechnen → [links, rechts] mit 44,1 kHz. mitDuck=false: ohne Absenken
function nachspielen(L,dauer,mitDuck){var B={},O=root.OfflineAudioContext||root.webkitOfflineAudioContext,N={};L.forEach(function(q){if(q.p)N[q.p]=1});
 return (D?Promise.resolve():root.fetch(ORDNER+'klaenge.json').then(function(r){return r.json()}).then(function(d){D=d})).then(function(){return Promise.all(Object.keys(N).map(function(p){return root.fetch(ORDNER+'klang-'+p+'.mp3').then(function(r){return r.arrayBuffer()}).then(entpacke).then(function(b){B[p]=b})}))}).then(function(){
  // in Stücken zu 20 s mit 2 s Anlauf, sonst rechnete der Browser tausende wartende Knoten mit
  var aus=[new Float32Array(Math.ceil(dauer*44100)),new Float32Array(Math.ceil(dauer*44100))],kette=Promise.resolve(),von;function stueck(v){var ab=Math.max(0,v-2),bis=Math.min(dauer,v+20),C=new O(2,Math.ceil((bis-ab)*44100),44100),m=motor(C,function(p){return B[p]}),alt={};
   if(mitDuck===false)m.duck({v:1,tau:.001},0);L.forEach(function(q){if(q.t<=ab&&q.a!=='schuss')alt[q.a+(q.k||'')]=q});Object.keys(alt).forEach(function(k){tuN(alt[k],0)});L.forEach(function(q){if(q.t>ab&&q.t<bis)tuN(q,q.t-ab)});function tuN(q,t){if(!(mitDuck===false&&q.a==='duck'))m[q.a](q,t)}
   return C.startRendering().then(function(b){for(var k=0;k<2;k++)aus[k].set(b.getChannelData(k).subarray(Math.round((v-ab)*44100)).subarray(0,aus[k].length-Math.round(v*44100)),Math.round(v*44100))})}
  for(von=0;von<dauer;von+=20)(function(v){kette=kette.then(function(){return stueck(v)})})(von);return kette.then(function(){return aus})})}
root.AT3MENUEKLANG={start:start,spiele:function(n,x,y,st){schuss(n,x,y,st,'unten')},takt:takt,laut:laut,ende:ende,mess:M,ABSTAND:ABSTAND,DECKE:DECKE,_:{schreibe:function(uhr){UHR=uhr;LOG=uhr?[]:null;return LOG},log:function(){return LOG},nachspielen:nachspielen,motor:motor,pakete:function(){return Object.keys(BUF)},lage:lage,duck:function(){return DUCK},an:function(){return!!MO&&!AUS}}};
})(typeof self!=='undefined'?self:this);
