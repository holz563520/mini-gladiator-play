// WAS DIE DATEI TUT: Die Szene zum Lied „Empty Bowl Blues“ der Skeleton Crew (BARDE_FAHRPLAN.md): ein todtrauriger Mastino singt den Bass, auf seinem Kopf ein heiserer alter Rabe, alle fünf besingen denselben leeren Napf. Am Ende ist er voll. self.L4BARDEBLUES.
// Geladen erst, wenn das Lied „bowlblues“ dran ist; barde/auftritt.js führt sie. Alles hängt an Zeile und Achtel des Lieds, nie an festen Sekunden: aus der Stelle im Lied folgt das ganze Bild (reine Rechnung, auch in Node),
// darum stimmt es auch nach einer Unterbrechung, ab einer Zeile im Lieder-Editor, bei jedem Tempo und ohne Ton.
// · fuehre({t, z0, bpm, mund, stimmen, blase}) je Bild: t = Zeit im Lied in s, z0 = Anfang jeder Zeile in s, stimmen.H und stimmen.R = Maul und Schnabel aus dem Ton (null ohne Ton, dann aus denselben Tafeln wie im Klangstil), blase = Sprechblasen erlaubt.
//   ende() = Lied vorbei, nur der Napf verblasst noch. weg() = sofort alles weg.
// · Tullius, Gluttonius und Dormius sind die Originalfiguren und fragen über szene(f) nach ihrem Bild. Neue Haltungen, Hund (dist/hund.js) und Rabe: tools/bd-bowlblues-bild.cjs, Lagen in barde-bowlblues.json.
// · Drunter und drüber: Der Hund liegt und steht vor Tullius, Helm, Tuch und Napf, der Napf vor Tuch und Gluttonius, der Rabe über dem, worauf er sitzt. Der gelbe Bogen gehört zum Napf und liegt damit hinter dem gehobenen Bein.
// · Leistung: je Bild ein drawImage für den Hund und eines für den Raben; Napf, Bogen und Staub sind kleine Rechtecke. Nach dem Lied ist alles entfernt.
// Nichts im Spielstand, kein Tier zum Fangen. Notausschalter ?bdblues=0 (dann kommt das Lied im Spiel nicht vor und singt im Editor ohne Szene), ?bd=0.
(function(root){
'use strict';
var ORT={x:872,y:1490},LIEGT={x:829,y:1516},DRAUSSEN=765,NAPF={x:903,y:1520},HEBT_X=868,TEMPO=11,ZEILEN=6;
// Dieselben Zahlen wie in barde/stil/bowlblues.js: [Zeile, Achtel, Dauer, …]; −1 = Vorspiel (rückwärts gezählt), 6 = nach dem letzten Takt. tests/at3-bowlblues.cjs vergleicht
var HUND=[[0,0,3.7],[0,4,3.7],[0,8,5.2],[1,0,3.7],[1,4,3.7],[1,8,5.2],[2,0,3.7],[2,4,3.7],[2,8,5.2],[3,0,3.7],[3,4,3.7],[3,8,5.2],[3,16,3.4,1],[3,20,1.5],[3,21.7,2.1,1],[3,24,3.4,1],[3,28,1.3],[3,29.4,2.3,1],[4,0,3.8],[4,4,3.8],[5,0,3.8],[5,4,3.8],[6,0,5]];
var SEUFZER=[[-1,-11.2,2.2],[0,13.7,1.9],[1,13.7,1.9],[2,13.7,1.9],[3,13.7,1.9],[6,5.2,1.5]];
var RABE=[[-1,'Caw, caw.',[[-3.2,.9],[-2,1.6]]],[0,'Nothing new.',[[8.7,.9],[9.7,.9],[10.7,2.3]]],[1,'Me too. Me too.',[[8.7,.9],[9.7,1.2],[11.2,.8],[12.1,1.5]]],[2,'No. No. No.',[[11.6,.6],[12.4,.6],[13.2,1.7]]],[3,'Stale old air.',[[8.7,.9],[9.7,.9],[10.7,2.4]]],
 [3,'Caw, caw, oh, caw!',[[18.2,.8],[19,.8],[19.8,.7],[20.6,1.8]]],[3,'Caw, oh, caw, caw, caw!',[[25.6,.7],[26.4,.7],[27.2,1.2],[28.6,.7],[29.4,2.3]]],[4,'One old bowl.',[[4,.9],[5,.9],[6,1.7]]],[5,'Oh, soul.',[[4.2,1.6],[6,1.9]]],[6,'Caw.',[[.2,3.4]]]];
var SCHLUSS={auf:7,trab:9,hebt:13.6,strahl:14.9,voll:23.4,tropfen:[24.1,24.9],lacht:26,flug:27,suppe:28.6,loeffel:31.6,schlurf:34,schlurfDauer:1.7,ende:38},VORSPIEL={plumps:-12,flug:-9,landung:-4};
var LACHEN=[[0,.42],[.55,.42],[1.1,.42],[1.65,.42],[2.3,.4],[2.8,.4],[3.3,.4],[3.8,.7]],S=SCHLUSS,KOPFWEG=2.4;
function klemm(u){return u<0?0:u>1?1:u}
function weich(u){u=klemm(u);return u*u*(3-2*u)}
function stufe(u,n){return Math.max(0,Math.min(n-1,Math.floor(u*n)))}
// Stelle im Lied: Z.k = Zeile (−1 Vorspiel, 6 = nach dem letzten Takt), Z.b = Achtel darin (im Vorspiel −24 bis 0), Z.s = Sekunden je Achtel
function stelle(t,z0,bpm,Z){var s=60/bpm,k=-1;while(k+1<z0.length&&t>=z0[k+1]-1e-4)k++;Z.s=s;Z.t=t;Z.k=k;Z.b=(t-(k<0?z0[0]:z0[k]))/s;if(k===ZEILEN-1&&Z.b>=8){Z.k=ZEILEN;Z.b-=8}return Z}
function bei(T,Z){for(var i=0;i<T.length;i++){var q=T[i];if(q[0]===Z.k&&Z.b>=q[1]&&Z.b<q[1]+q[2])return q}return null}
// Weite aus den Tafeln, wenn kein Ton da ist
function weite(b,von,d,v){return v*klemm(Math.min((b-von)*7,(von+d-b)*7))}
function maulTafel(Z){var q=bei(HUND,Z);return q?weite(Z.b,q[1],q[2],q[3]?.9:.6):0}
function rabeNote(Z){for(var i=0;i<RABE.length;i++)if(RABE[i][0]===Z.k)for(var j=0,N=RABE[i][2];j<N.length;j++)if(Z.b>=N[j][0]&&Z.b<N[j][0]+N[j][1]*.92)return[i,j,N[j]];return null}
function schnabelTafel(Z){var n=rabeNote(Z),i;if(n)return weite(Z.b,n[2][0],n[2][1]*.92,1);if(Z.k===6)for(i=0;i<LACHEN.length;i++)if(Z.b>=S.lacht+LACHEN[i][0]&&Z.b<S.lacht+LACHEN[i][0]+LACHEN[i][1])return 1;return 0}
function rabeText(Z){for(var i=0;i<RABE.length;i++){var r=RABE[i],N=r[2],e=N[N.length-1];if(r[0]===Z.k&&Z.b>=N[0][0]-.1&&Z.b<e[0]+e[1])return i}return-1}
function mundBild(v){return v<.15?0:v<.55?1:2}
function hundMund(v){return v<.1?0:v<.36?1:2}      // sein Brummen ist nie weit offen, darum feinere Stufen
// ── Der Mastino ── V = {da, x, y, fy, r, n, li, staub}; mu = Maul 0 bis 1, zy = Weg je Schrittfolge
function hund(Z,mu,zy,V){var k=Z.k,b=Z.b,q,u,w;V.da=true;V.li=false;V.x=LIEGT.x;V.y=V.fy=LIEGT.y;V.r='ruh';V.n=0;V.staub=k===-1&&b>=VORSPIEL.plumps?(b-VORSPIEL.plumps)*Z.s:-1;
 function geht(weg){V.r='geh';V.n=((Math.floor(weg/zy*12)%12)+12)%12}
 if(k===-1&&b<-12.8){u=(b+24)/11.2;if(u<0)u=0;w=(LIEGT.x-DRAUSSEN)*u;V.x=DRAUSSEN+w;geht(w);return V}
 if(k===-1&&b<VORSPIEL.plumps){V.r='fall';V.n=stufe((b+12.8)/.8,5);return V}
 if(k===6&&b>=S.auf){
  if(b<S.auf+1.5){V.r='auf';V.n=stufe((b-S.auf)/1.5,5);return V}
  V.y=V.fy=LIEGT.y+6*weich((b-S.trab)/3.4);
  if(b<S.trab){V.r='steh';return V}
  if(b<12.6){u=(b-S.trab)/3.6;w=(HEBT_X-LIEGT.x)*u;V.x=LIEGT.x+w;geht(w);return V}
  V.x=HEBT_X;V.r='steh';if(b<13.1){V.n=1;return V}V.li=true;if(b<S.hebt)return V;
  if(b<25.2){V.r='heb';u=(b-S.hebt)/.8;V.n=u<.4?0:u<.8?1:2+(Math.floor(b/2.2)&1);return V}
  if(b<25.8){V.r='heb';V.n=b<25.5?1:0;return V}
  if(b<26.2)return V;w=(b-26.2)*TEMPO;V.x=HEBT_X-w;geht(w);V.da=V.x>DRAUSSEN-8;return V}
 q=bei(SEUFZER,Z);if(q){u=(b-q[1])/q[2];V.r='seufz';V.n=u<.22?0:u<.6?1:2;return V}
 q=bei(HUND,Z);if(q&&q[3]){V.r='flatter';V.n=(Math.floor(Z.t*19)%4)+((b-q[1])/q[2]>.55?4:0);return V}
 if(k===4||k===5||k===6&&b<5.2){V.r='heul';V.n=hundMund(mu);return V}
 V.n=(Math.floor(b/4)&1)*3+hundMund(mu);return V}
// ── Der Rabe ── H = Lage des Hundes, P = Punkte seines Bilds. sitz() = Stelle auf dem Hundekopf
var HK={x:0,y:0},RAND={x:NAPF.x-8,y:NAPF.y-9.5};
function sitz(H,P,V){V.x=H.x+(H.li?-1:1)*P.sitz[0];V.y=H.y+P.sitz[1]+1.4;return V}
function bogen(u,a,b,hoch,V){V.x=a.x+(b.x-a.x)*u;V.y=a.y+(b.y-a.y)*u-hoch*4*u*(1-u);return V}
function fliegt(V,u,t,auf){V.r=u>.86?'landen':'flug';V.n=u>.86?(u<.93?0:1):Math.floor(t*7.4*6*(auf||.5))%6}
function rabe(Z,H,P,mu,V){var k=Z.k,b=Z.b,t=Z.t,m=mundBild(mu),w=Math.floor(b/2)&1,u,i,VON=V._v||(V._v={x:772,y:1398});sitz(H,P,HK);V.da=true;V.li=false;V.r='sitz';V.n=w;V.x=HK.x;V.y=HK.y;V.fy=H.fy+.1;
 if(k===-1){if(b<VORSPIEL.flug){V.da=false;return V}if(b<VORSPIEL.landung){u=(b-VORSPIEL.flug)/(VORSPIEL.landung-VORSPIEL.flug);bogen(weich(u*.5+.5)*2-1,VON,HK,12,V);fliegt(V,u,t);return V}if(b<VORSPIEL.landung+.4){V.r='landen';V.n=2;return V}}
 // Zeile 3: Er fliegt zum Napf und sieht nach. Er bleibt, bis er „Stale old air“ gekrächzt hat
 if(k===2&&b>=9||k===3&&b<15.4){V.fy=NAPF.y+.3;
  if(k===2&&b<10.2){u=(b-9)/1.2;bogen(u,HK,RAND,14,V);fliegt(V,u,t,.9);return V}
  if(k===3&&b>=14){u=(b-14)/1.4;bogen(u,RAND,HK,14,V);V.li=true;fliegt(V,u,t,.9);if(u>.86)V.li=false;V.fy=H.fy+.1;return V}
  V.x=RAND.x;V.y=RAND.y;
  if(k===2){if(b<11.5){V.r='schau';V.n=b<10.5?0:b<10.8?1:b<11.2?2:1}else{V.r='nein';V.n=Math.floor((b-11.6)/.4)&1;if(m===0&&b>14.9){V.r='schau';V.n=3}}return V}
  if(b<7.6&&b>=4&&b<6){V.r='schau';V.n=b<4.4?0:b<5.6?1:0;return V}}
 if(k===3&&b>=16){i=bei(HUND,Z);if(i&&i[3]){V.r='klammer';V.n=(Math.floor(t*9)&1)*2+(m?1:0);V.x+=.8*Math.sin(t*61);V.y+=1.2+.6*Math.sin(t*47);return V}}
 if(k===4||k===5||k===6&&b<4.4){V.r='trauer';V.n=m;return V}
 if(k===6){
  if(b>=S.lacht&&b<S.flug){V.r='lach';V.n=m?0:1;return V}
  if(b>=S.flug){u=(b-S.flug)/4.6;if(u>=1){V.da=false;return V}sitz({x:HEBT_X-(S.flug-26.2)*TEMPO,y:H.y,li:true},P,HK);V.x=HK.x+112*u*(.5+.5*u);V.y=HK.y-14*Math.sin(Math.min(1,u*2.4)*1.57)-104*u*u;V.r=u<.06?'lach':'flach';V.n=u<.06?2:Math.floor(t*7.4*3)%3*2+(m?1:0);V.fy=H.fy+.2;return V}
  if(b>=S.strahl+.6&&b<S.voll){V.r='schau';V.n=b<S.strahl+4?3:0;V.li=false;return V}
  if(b>=S.auf&&b<S.hebt){V.n=(Math.floor(b*2)&1)}}
 if(m||rabeNote(Z)){V.r='ruf';V.n=w*3+m}
 return V}
// ── Der Napf ── da, x, y, voll 0 bis 1, strahl 0 bis 1 (wie weit der Bogen reicht), ab = Anteil, der schon abgerissen ist
function napf(Z,V){var k=Z.k,b=Z.b,u;V.da=true;V.x=NAPF.x;V.y=NAPF.y;V.fy=NAPF.y;V.voll=0;V.strahl=0;V.ab=0;V.a=k===-1?klemm((b+24)/2):1;V.tropf=-1;
 if(k===1&&b>=13.4){u=weich((b-13.4)/.8);V.x=NAPF.x+u;V.y=NAPF.y-24*u;V.da=b<14.2}      // Gluttonius nimmt ihn hoch
 else if(k===2){if(b<8.9)V.da=false;else{u=weich((b-8.9)/.7);V.x=NAPF.x+1-u;V.y=NAPF.y-24*(1-u)}}
 else if(k===6){V.voll=klemm((b-S.strahl)/(S.voll-S.strahl));if(b>=30.4){u=weich((b-30.4)/.6);V.x=NAPF.x+u;V.y=NAPF.y-24*u;V.da=b<31}if(b>=S.strahl-.35&&b<S.voll+.3){V.strahl=klemm((b-S.strahl+.35)/.35);V.ab=klemm((b-S.voll)/.3)}
  for(u=0;u<2;u++)if(b>=S.tropfen[u]-.4&&b<S.tropfen[u])V.tropf=(b-S.tropfen[u]+.4)/.4}
 return V}
// ── Die drei ── E = [Reihe, Bild] im eigenen Bogen, null = wie gewohnt
function tullius(Z,m,h,E){var k=Z.k,b=Z.b;E[0]='klage';E[1]=h*3+m;if(k===6){if(b>=S.loeffel){E[0]='weg';E[1]=b<S.loeffel+.9?0:b<S.loeffel+1.8?1:2}else if(b>=11){E[0]='starr';E[1]=b%5.3<.35?1:0}else E[1]=b<5?h*3:0}return E}
function gluttonius(Z,m,E){var k=Z.k,b=Z.b;
 if(k===1&&b>=13.2){E[0]=b<14.2?'leer':'stell';E[1]=b<14.2?0:b<15.1?1:0;return E}
 if(k===2){if(b<8.1){E[0]='napf';E[1]=(Math.floor(b/2)&1)*3+m}else if(b<8.9){E[0]='stell';E[1]=b<8.4?0:1}else{E[0]='leer';E[1]=b%4<.3?1:0}return E}
 if(k!==6||b<5)return null;
 if(b<9.5){E[0]='leer';E[1]=b%4<.3?1:0}
 else if(b<27.2){E[0]='starr';E[1]=b%4.7<.3?1:0}
 else if(b<S.suppe+1){E[0]='strahl';E[1]=0;if(b<S.suppe-.2){E[0]=b<27.9?'leer':'strahl'}}
 else if(b<30.4){E[0]='strahl';E[1]=1+(Math.floor(b/.42)&1)}
 else if(b<31.6){E[0]='hol';E[1]=b<31.3?1:0}
 else if(b<S.schlurf){E[0]='loeffel';E[1]=b<S.loeffel+.5?0:b<S.loeffel+1.3?1:2}
 else if(b<S.schlurf+S.schlurfDauer+.2){E[0]='schlurf';E[1]=b<S.schlurf+1.3?0:1}
 else{E[0]='satt';E[1]=0}return E}
function dormius(Z,m,E){var b=Z.b;if(Z.k!==6||b<9.5)return null;if(b<S.loeffel-.3){E[0]='starr';E[1]=b%6.1<.35?1:0}else{E[0]='weg';E[1]=b<S.loeffel+.7?0:b<S.loeffel+1.7?1:2}return E}
var REIN={stelle:stelle,hund:hund,rabe:rabe,napf:napf,tullius:tullius,gluttonius:gluttonius,dormius:dormius,maulTafel:maulTafel,schnabelTafel:schnabelTafel,rabeText:rabeText,tafel:{HUND:HUND,SEUFZER:SEUFZER,RABE:RABE,SCHLUSS:SCHLUSS,VORSPIEL:VORSPIEL,LACHEN:LACHEN},NAPF:NAPF,LIEGT:LIEGT,HEBT_X:HEBT_X,ORT:ORT,ZEILEN:ZEILEN};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var L4=root.L4,D=root.document;if(!L4||root.L4BARDEBLUES||/[?&](bd|bdblues)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SRC=D.currentScript&&D.currentScript.src||'',HIER=SRC.replace(/[^/?#]*([?#].*)?$/,''),Q=(SRC.match(/\?v=[^&#]+/)||[''])[0],LAD=null,DAT=null;
var AN=false,ST={k:-1,b:-24,s:.4,t:0},H={},R={},N={},E={T:['',0],G:['',0],D:['',0]},FH=null,FR=null,FN=null,ENDE=null,RAF=0,ZEIT=null,BLASE=-1,BORT={x:0,y:0},NACH=1600,STAUB=1.3;
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function blatt(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){var c=L4._leinwand(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=function(){no(new Error(n))};i.src=HIER+'barde-bowlblues-'+n+'.png'+Q})}
function laden(){return LAD||(LAD=Promise.all([root.fetch(HIER+'barde-bowlblues.json'+Q).then(function(r){if(!r.ok)throw new Error('barde-bowlblues.json '+r.status);return r.json()})].concat(['tullius','gluttonius','dormius','hund','rabe'].map(blatt))).then(function(a){var d=a[0];d.T.bogen=a[1];d.G.bogen=a[2];d.D.bogen=a[3];d.hund.bogen=a[4];d.rabe.bogen=a[5];DAT=d;return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD Blues:',e);return false}))}
function frage(an){var T=root.L4BARDETRIO;root.L4BARDE.szene(an?function(e,m,h){tullius(ST,m,h,e);e[2]=0;return DAT.T}:null);
 if(T){T.G.szene(an?function(e,m){return gluttonius(ST,m,e)?DAT.G:null}:null);T.D.szene(an?function(e,m){return dormius(ST,m,e)?DAT.D:null}:null)}}
function figur(id,f,an,male){if(an&&!f)return L4.figur({id:id,name:'Empty Bowl',x:NAPF.x,y:NAPF.y,fy:NAPF.y,bw:1,bh:1,unten:1,male:male});if(!an&&f){L4.entferne(id);return null}return f}
function kasten(f,x,oben,unten,bw,fy){f.x=x;f.y=f.fy=fy;f.bw=bw;f.bh=fy-oben;f.unten=unten-fy||.01}
function lagen(){var h=DAT.hund,r=DAT.rabe;FH=figur('bd-blues-hund',FH,!!H.da,maleHund);FN=figur('bd-blues-napf',FN,!!N.da,maleNapf);FR=figur('bd-blues-rabe',FR,!!R.da,maleRabe);
 if(FH)kasten(FH,H.x,H.y-h.ay-4,H.y+h.fh-h.ay+3,h.fw/2+10,H.fy);if(FN)kasten(FN,N.x,N.y-22,N.y+4,N.strahl||N.tropf>=0?40:13,N.fy);if(FR)kasten(FR,R.x,R.y-r.ay,R.y+r.fh-r.ay,r.ax+1,R.fy)}
function punkte(){return DAT.hund.p[DAT.hund.col[H.r][0]+H.n]}
function fuehre(o){if(!DAT)return;if(!AN){AN=true;ENDE=null;frage(true)}var s=o.stimmen;stelle(o.t,o.z0,o.bpm,ST);
 ST.maul=s&&s.H!=null?s.H:s?0:maulTafel(ST);ST.schnabel=s&&s.R!=null?s.R:s?0:schnabelTafel(ST);hund(ST,ST.maul,DAT.hund.zyklus,H);rabe(ST,H,punkte(),ST.schnabel,R);napf(ST,N);
 tullius(ST,0,0,E.T);if(!gluttonius(ST,0,E.G))E.G[0]='';if(!dormius(ST,0,E.D))E.D[0]='';lagen();spricht(o.blase)}
// Was der Rabe krächzt, steht in einer kleinen Blase über ihm; „Soup!“ sagt Gluttonius selbst
function spricht(an){var i=an?rabeText(ST):-1;if(an&&i<0&&ST.k===6&&ST.b>=S.suppe&&ST.b<S.suppe+2)i=99;if(i===BLASE)return;still();BLASE=i;if(i<0||!L4.zeige)return;if(i===99){root.L4BARDETRIO.G.blase('Soup!',2.4*ST.s*1000);return}
 var k=L4.kamera(),l=k.x-k.cw/k.z/2,n=RABE[i][2],e=n[n.length-1],b=RABE[i][1].length>14?84:62;BORT.x=R.x+3;BORT.y=R.y-DAT.rabe.ay*.62;L4.zeige(BORT,RABE[i][1],{ms:(e[0]+e[1]-ST.b)*ST.s*1000+150,breit:b,bei:Math.max(.12,Math.min(.5,(BORT.x-l-4)/(b+14))),wer:L4.sprecher&&L4.sprecher(R,function(){return{x:R.x+3,y:R.y-DAT.rabe.ay*.62}})})}      // SPR3c: der Rabe hüpft
function still(){if(BLASE>=0&&BLASE<99&&L4.zeige)L4.zeige(BORT,null);BLASE=-1}
function ende(){if(!AN)return;frage(false);still();if(ST.k<6){weg();return}H.da=R.da=false;N.strahl=0;N.tropf=-1;ENDE=jetzt();lagen();schleife()}
function nach(){if(ENDE==null)return;var u=(jetzt()-ENDE)/NACH;if(u>=1||u<0)weg();else{N.a=klemm((1-u)*2);if(FN)lagen();if(L4.neuStelle)L4.neuStelle({x:N.x-14,y:N.y-14,w:28,h:20})}}
function schleife(){if(!RAF&&ZEIT==null)RAF=root.requestAnimationFrame(function(){RAF=0;nach();if(ENDE!=null)schleife()})}
function weg(){if(!AN)return;AN=false;ENDE=null;H.da=R.da=N.da=false;frage(false);still();lagen();L4.neuZeichnen()}
function zelle(g,d,r,n,x,y,li){var i=d.col[r][0]+n,s=d.sk,w=d.fw,h=d.fh,qx=(i%d.spalten)*w*s,qy=Math.floor(i/d.spalten)*h*s;x=Math.round(x*2)/2;y=Math.round(y*2)/2;
 if(li){g.save();g.translate(x,y);g.scale(-1,1);L4.zelle(g,d.bogen,qx,qy,w*s,h*s,-d.ax,-d.ay,w,h);g.restore();return}L4.zelle(g,d.bogen,qx,qy,w*s,h*s,x-d.ax,y-d.ay,w,h)}
function maleHund(g){zelle(g,DAT.hund,H.r,H.n,H.x,H.y,H.li);
 if(H.r==='flatter'){var m=punkte().maul,z,e;for(z=0;z<5;z++){e=(ST.t*2.6+z*.37)%1;g.globalAlpha=1-e*e;F(g,Math.round((H.x+m[0]+(5+3*(z%3))*e*1.5)*2)/2,Math.round((H.y+m[1]+1-(7+2*(z%4))*e+15*e*e)*2)/2,1,1,z%2?'#f3f0e4':'#cfd8dc')}g.globalAlpha=1}      // Sabber fliegt
 if(H.staub>=0&&H.staub<STAUB){var u=H.staub/STAUB,i,w,x,y,q;for(i=0;i<14;i++){w=i<7?-1:1;q=(i%7)/6;x=H.x+w*(10+16*q+(16+9*(i*5%4))*(1-Math.pow(1-u,2.4)));y=H.y+1-(3+(i*3%5)*2.1)*Math.sin(Math.min(1,u*1.5)*2.2)*(1-.3*q);g.globalAlpha=.95*(1-u*u);g.fillStyle=i%3?'#f0dfb2':'#d2b57c';w=(3.5+(i%3))*(1-.35*u);g.fillRect(Math.round((x-w/2)*2)/2,Math.round((y-w/2)*2)/2,Math.round(w*2)/2,Math.round(w*1.5)/2)}g.globalAlpha=1}}
function maleRabe(g){zelle(g,DAT.rabe,R.r,R.n,R.x,R.y,R.li)}
function F(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
var ZEILE=[[9,'#0'],[8.5],[8.5],[8],[7.5],[7],[6.5]];
function maleNapf(g){var x=Math.round(N.x*2)/2,y=Math.round(N.y*2)/2,i,b,o='#1b1815';g.globalAlpha=N.a;F(g,x-8,y-.5,17,1.5,'rgba(29,22,12,.3)');
 // Blech von oben nach unten schmaler, Licht links, Beule rechts
 F(g,x-9,y-8,18,1.5,o);for(i=0;i<7;i++){b=ZEILE[i][0];F(g,x-b-.5,y-7+i,2*b+1,1,o);F(g,x-b+.5,y-7+i,2*b-1,1,'#7f8587');F(g,x-b+1.5,y-7+i,3,1,'#b4baba');F(g,x+b-4,y-7+i,3.5,1,'#5a6062')}F(g,x-6.5,y,13,.5,o);F(g,x+1.5,y-4.5,2.5,2,'#63696b');
 F(g,x-10,y-9.5,20,2.5,o);F(g,x-8.5,y-10.5,17,1,o);F(g,x-9.5,y-9,19,1.5,'#a9afaf');F(g,x-8,y-10,16,1,'#c6cbca');F(g,x-8,y-9.5,16,1.5,'#26292c');      // Rand und Innenseite
 if(N.voll>.02){b=5+3*N.voll;F(g,x-b,y-8.5-.5*Math.round(N.voll*2),2*b,1+.5*Math.round(N.voll),'#dfb52c');F(g,x-b+1,y-8.5-.5*Math.round(N.voll*2),b*.8,.5,'#f8e384')}
 if(H.da&&H.li&&DAT&&(N.strahl||N.tropf>=0)){var p=punkte().strahl,ax=H.x-p[0],ay=H.y+p[1],zx=x-1.5,zy=y-9,j,n=16,u,X,Y,h=6;
  if(N.strahl)for(j=0;j<=n;j++){u=j/n;if(u>N.strahl||u<N.ab)continue;X=ax+(zx-ax)*u;Y=ay+(zy-ay)*u-h*4*u*(1-u);F(g,Math.round(X*2)/2,Math.round(Y*2)/2,2,1.5,(j+Math.floor(ST.t*24))%4?'#ecc93f':'#fbeb9a')}
  if(N.strahl>=1&&!N.ab)for(j=0;j<3;j++){u=(ST.t*3.4+j/3)%1;F(g,Math.round((zx+(j-1)*5*u)*2)/2,Math.round((zy-10*u*(1-u))*2)/2,1,1,'#f3d95c')}
  if(N.tropf>=0){u=N.tropf;F(g,Math.round((ax+(zx-ax)*u)*2)/2,Math.round((ay+(zy-ay)*u-8*u*(1-u))*2)/2,1.5,1.5,'#ecc93f')}}
 g.globalAlpha=1}
root.L4BARDEBLUES={laden:laden,fuehre:fuehre,ende:ende,weg:weg,rein:REIN,_zeit:function(t){ZEIT=t;if(t!=null)nach();return ZEIT},
 lage:function(){return{da:AN,bereit:!!DAT,zeile:ST.k,schlag:ST.b,hund:H.da?H.r:null,hundBild:H.n,hx:H.x,hy:H.y,li:!!H.li,rabe:R.da?R.r:null,rabeBild:R.n,rx:R.x,ry:R.y,maul:ST.maul||0,schnabel:ST.schnabel||0,napf:!!N.da,voll:N.voll||0,strahl:N.strahl||0,T:E.T.slice(),G:E.G.slice(),D:E.D.slice(),blase:BLASE,nachher:ENDE!=null}}};
})(typeof self!=='undefined'?self:globalThis);
