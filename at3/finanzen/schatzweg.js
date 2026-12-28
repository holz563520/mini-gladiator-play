// WAS DIE DATEI TUT: FI13 (FINANZEN_FAHRPLAN.md, „Der letzte Weg: in die Schatzkammer“): Silvius bringt den Sack unter dem Ludus zur Schatzkammertür, schüttet ihn durch die Klappe und geht ins Komitee (self.L4SCHATZWEG).
// Treppe hinunter → Rutschpartie durch Saal und Durchgang (schwerer Sack: er steht darauf, leichter Sack: er rutscht auf gefetteten Sohlen) → dreimal umsehen, klopfen, sich selbst antworten → ausschütten (fünf Fassungen nach Sackgröße) → Platz im Komitee.
// · REINE RECHNUNG aus Weltuhr und Kassenbuch: lage(o, Tick). Kein Zustand, kein Zufall, nichts im Spielstand: wer mitten hinein kommt, sieht genau das Richtige. HIER WIRD NICHTS GEBUCHT und nichts gesperrt.
// · Das Ausschütten hängt an ABGABE (19:30 Uhr, AT3KASSENBUCH.ABGABE; tests/at3-fi13.cjs vergleicht): dann gibt das Buch den Sack frei. Alle anderen Zeiten sind Abstände dazu.
// · Zahlen nur aus kern.kassenbuch: Haufen = max(0, Kasse − unterwegs), „on its way“ = Kasse − Haufen, im Sack höchstens, was noch unterwegs ist (wer mehr ausgibt, macht ihn leichter). Sie stehen auf der Tafel neben der Tür.
// · Nie zweimal: oben(T) sagt ludus/silvius.js, was oben noch zu sehen ist (−1 = er ist unten, der Stand bleibt leer). Unten räumt plan() ihm den Platz am Tisch und das Podest frei, solange er noch unterwegs ist (Daten aus L4KOLEBEN.plan, die Datei komitee/leben.js bleibt unberührt).
// · Figur und Sack ganz aus FI2 (L4FINANZSTAND). Neu gemalt: Tafel, Haufen in der Klappe, Münzen, Staub.
// · Schnittstelle: L4SILVIUS.halt('schatz', f) → f({station, plus, sack, tag, x, y, links, trauer}) beim Ausschütten, true = sein Satz entfällt. L4SILVIUS.lage() gibt unten seinen Ort mit unten: 1.
// · Solange SC5 fehlt, bleibt die Tür zu. SC7/SC11 hängen Aurelia an halt('schatz', f).
// Notausschalter: ?fi13=0 (er kommt wie in FI5 ohne Sack wieder heraus), dazu ?fi=0, ?fi5=0, ?ko=0, ?ko3=0. Bilder und Video tools/fi13-bilder.cjs.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports;
// ══════ Rechnung (auch Node) ══════ Zeiten in Ticks des Tages (500 je Stunde)
var TAG=12000,RUNDE=8000,ABGABE=9750,AB=ABGABE-126,UNTEN=ABGABE-104,LOS=ABGABE-100,DA=ABGABE-32,GIESS=ABGABE-4,LEER=ABGABE+16,HEIM=ABGABE+22,ENDE=ABGABE+165,ZU=9800,OBEN=[9640,9688],V=6,NACHT=11900;
var HIN=[[116,186],[112,250],[150,312],[340,318],[400,250],[690,250],[745,290],[870,300],[918,258],[926,198]],TUER=[926,198],KLAPPE=[956,157];
var ZURUECK=[TUER,[912,258],[866,296],[748,290],[704,248],[511,248],[511,294],[482,300]],PODEST=[TUER,[912,258],[866,296],[748,290],[704,248],[404,240],[398,194],[462,194]];      // zu seinem Stuhl oder, wenn er etwas vorzutragen hat, aufs Podest
var MUENZEN=[[884,282],[812,293],[742,284],[676,249],[598,249],[536,249]];      // verlorene Münzen: liegen genau auf seinem Rückweg
function lang(P){for(var s=0,i=1;i<P.length;i++)s+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);return s}
function auf(P,s){for(var i=1,li=0;i<P.length;i++){var a=P[i-1],b=P[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]),x=b[0]-a[0];if(Math.abs(x)>.45*Math.abs(b[1]-a[1]))li=x<0?1:0;if(s<=d||i===P.length-1){var u=d?Math.max(0,Math.min(1,s/d)):1;return{x:a[0]+x*u,y:a[1]+(b[1]-a[1])*u,li:li}}s-=d}}
function groesse(g){return g<=0?0:g<100?1:g<500?2:g<1500?3:4}
function klemm(v){return v<0?0:v>1?1:v}
// Zahlen aus einer Antwort des Kassenbuchs: B = {kasse:{gold}, sack:{tag, summe, fest}, unterwegs}
function zahlen(B,tag){var g=Math.max(0,B.kasse.gold),u=Math.max(0,B.unterwegs),h=Math.max(0,g-u),s=B.sack&&B.sack.fest&&B.sack.tag===tag?B.sack.summe:null;return{gold:g,haufen:h,weg:g-h,summe:s,ausgegeben:u-(g-h)}}
// Was der Sack noch trägt. Vor der Abgabe fehlt ihm, was über den Haufen hinaus ausgegeben wurde; danach zählt, was davon in der Kasse ankam
function traegt(Z,t){return Z.summe===null?0:t<ABGABE?Math.max(0,Z.summe-Z.ausgegeben):Math.min(Z.summe,Z.haufen)}
// o = {red: er steht heute auf dem Podest, allein: ohne KO8 sitzt sonst niemand da} → null oder {a, u, x, y, li, d}
function lage(o,t){if(!(t>=AB))return null;var W=o.red?PODEST:ZURUECK,L=lang(W),an=HEIM+L/V,ende=o.allein?NACHT:ENDE,q,u;
 if(t<UNTEN){u=(t-AB)/(UNTEN-AB);return{a:'treppe',u:u,x:116,y:98+88*Math.min(8,Math.floor(klemm(u/.72)*8.999))/8,li:0,d:0}}
 if(t<LOS)return{a:'sprung',u:(t-UNTEN)/(LOS-UNTEN),x:116,y:186,li:0,d:0};
 if(t<DA){u=(t-LOS)/(DA-LOS);var e=u-Math.sin(u*Math.PI*2)/(Math.PI*4);q=auf(HIN,e*lang(HIN));q.a='ritt';q.u=u;q.d=e*lang(HIN);return q}
 if(t<GIESS)return{a:'tuer',u:(t-DA)/(GIESS-DA),x:TUER[0],y:TUER[1],li:0,d:0};
 if(t<LEER)return{a:'giessen',u:(t-GIESS)/(LEER-GIESS),x:TUER[0],y:TUER[1],li:0,d:0};
 if(t<HEIM)return{a:'fertig',u:(t-LEER)/(HEIM-LEER),x:TUER[0],y:TUER[1],li:0,d:0};
 if(t<an){q=auf(W,(t-HEIM)*V);q.a='heim';q.u=(t-HEIM)/(an-HEIM);q.d=(t-HEIM)*V;return q}
 if(t<ende){q=W[W.length-1];return{a:t<ENDE-8?'riechen':'sitzen',u:(t-an)/(ENDE-an),x:q[0],y:q[1],li:0,d:0,ab:t-an}}
 return null}
// Was oben gilt: der Tick für ludus/silvius.js oder −1 = nicht oben. Er ist weg, sobald er unten auftaucht, danach hört man oben nur noch den Sack fallen
function obenTick(t,schnell){if(schnell||t<AB||t>=ZU)return t;return t<OBEN[1]?OBEN[0]+(t-AB)*(OBEN[1]-OBEN[0])/(OBEN[1]-AB):-1}
var KERN={lage:lage,zahlen:zahlen,traegt:traegt,obenTick:obenTick,groesse:groesse,auf:auf,lang:lang,HIN:HIN,ZURUECK:ZURUECK,PODEST:PODEST,ZEIT:{AB:AB,LOS:LOS,DA:DA,GIESS:GIESS,ABGABE:ABGABE,LEER:LEER,HEIM:HEIM,ENDE:ENDE,ZU:ZU}};
if(NODE){module.exports=KERN;return}

var D=root.document,SUCH=root.location&&root.location.search||'';if(!D||/[?&](fi|fi5|fi13|ko|ko3)=0(?![0-9])/.test(SUCH))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),VQ=(SKRIPT.match(/\?[^#]*/)||[''])[0],RUHE=false;try{RUHE=!!root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
var K=null,U=null,F=null,TX=null,B=null,Z={gold:0,haufen:0,weg:0,summe:null,ausgegeben:0},BTAG=-1,TRAUER=0,T=0,TICK=0,HOL=0,HOLT=0,NR=0,FIG=null,TAF=null,O=null,AKT='',GERUFEN=-1,BL=null,BLT=0,FREI=0,FTAG=-1,FENDE=false,KL=null,MU=null,TIPP=0,HAKEN=[],UHR=0,TB=null,TBK='',WO={};
var M={n:0,takt:0,taktMax:0,mal:0,maln:0,malMax:0,fehler:'',fragen:0};
var jetzt=function(){return root.performance.now()},rund=Math.round,zahl=function(n){return String(rund(n)).replace(/\B(?=(\d{3})+$)/g,',')};
function kern(){var A=root.AT3SPIEL,k=A&&A.kern&&A.kern();return k&&k.kassenbuch&&k.zustand?k:null}
function karteDa(){return !!(root.L4KOMITEE&&root.L4U&&root.L4U.karteVon&&root.L4U.karteVon('ludus'))}
function schnell(k){return(k.zustand.tempo||0)>4}      // wie in FI5: über Tempo 4 bleibt er am Stand
function rot(){var m=kern()&&kern().zustand.komitee,S=m&&m.stapel||[],s=S.filter(function(x){return x.art==='wahl'})[0]||S[0];return !!s&&s.figur==='greasepalm'}

// ══════ Oben: ein Aufruf aus ludus/silvius.js ══════
// Abends sitzt er unten: am geschlossenen Stand zählt dann auch sein Schatten nicht weiter (ein Arm weit außerhalb des Bilds, S.arm, hält den Umriss zurück)
function schatten(t,k){var S=root.L4FINANZEN&&root.L4FINANZEN.stand&&root.L4FINANZEN.stand(),L=root.L4KOLEBEN;if(!S)return;var fort=0;if(L&&t>=ZU)fort=L.plan(Math.floor((k.zustand.tick|0)/TAG),saat()).raus[1].fort;
 if(t>=ZU&&t<fort){if(S.szene&&!S.weg)S.abbruch();S.arm={x:-400,m:0,fi13:1};S.pause=6}else if(S.arm&&S.arm.fi13)S.arm=null}
function oben(t){var k=kern();if(!k||!karteDa())return t;schatten(t,k);if(t<RUNDE)return k.zustand.komitee&&k.zustand.komitee.glocke&&root.L4KOLEBEN?-1:t;return obenTick(t,schnell(k))}      // Glocke geläutet (KO8): er sitzt schon am Tag unten, dann ist der Stand leer

// ══════ Unten ══════
function saat(){var G=root.AT3SPIEL&&root.AT3SPIEL.glad;return root.L4U&&root.L4U.seed!=null?root.L4U.seed|0:G?G.wseed|0:0}
var FORT={fort:-1,auf:-1,steh:-1,haken:-1,los:-1,P:[[-500,-500],[-501,-500]],Q:[[-500,-500],[-501,-500]]};
// Sein Abend im Komitee (KO8) beginnt erst, wenn er von der Schatzkammer kommt: Mantel hängt ab der Treppe, Platz ab ENDE. Bei geläuteter Glocke fehlt er während des Rundgangs
function platzFrei(){var L=root.L4KOLEBEN,k=kern();if(!L||!k)return;var st=L.stand&&L.stand(),tag=Math.floor(T/TAG),p=st?st.s.p:L.plan(tag,saat()),t=T-tag*TAG;if(!p||p.tag!==tag)return;
 if(!p.fi13){p.fi13=p.raus[1];p.rein[1]={an:AB+14,haken:AB-6,los:AB+14,platz:ENDE,sitz:ENDE,P:FORT.P,Q:FORT.Q}}
 p.raus[1]=k.zustand.komitee&&k.zustand.komitee.glocke&&t>=RUNDE&&t<ENDE?FORT:p.fi13}
function unterwegs(){var t=T%TAG;return t>=RUNDE&&t<ENDE&&!!B}
function holen(){var k=kern(),nr=++NR;if(!k)return;HOLT=jetzt();M.fragen++;k.kassenbuch({was:'bild',tage:1}).then(function(b){if(nr!==NR||!K||!b||!b.kasse)return;B=b;var tag=Math.floor(T/TAG);if(tag!==BTAG){BTAG=tag;TRAUER=0;if(k.schatz)k.schatz().then(function(s){TRAUER=s&&s.trauertag?1:0},function(){})}
  var a=Z.haufen+'|'+Z.weg;Z=zahlen(b,tag);if(a!==Z.haufen+'|'+Z.weg&&K)K.neuZeichnen();vorSchreiben()},function(e){M.fehler=String(e&&e.message||e)})}
function takt(dt){if(!K||!TX||!F)return;var t0=jetzt(),k=kern();if(!k)return;UHR+=dt;var tick=k.zustand.tick|0,r=20*(k.zustand.tempo||0);if(!r)T=tick;else{T+=dt*r;if(!(Math.abs(T-tick)<=r*.7+10))T=tick}
 var tag=Math.floor(T/TAG),t=T-tag*TAG;if((FREI-=dt)<=0||tag!==FTAG||t>=ENDE!==FENDE){FREI=.25;FTAG=tag;FENDE=t>=ENDE;platzFrei()}if(jetzt()-HOLT>(t>ABGABE-12&&t<ABGABE+40?150:t>AB-200&&t<ENDE?500:3000))holen();
 var o=B&&Z.summe!==null&&!schnell(k)?lage({red:rot(),allein:!root.L4KOLEBEN},t):null;if(o&&RUHE&&(o.a==='treppe'||o.a==='sprung'||o.a==='ritt'||o.a==='heim'))o=null;
 O=o;if(o){o.t=t;o.gold=traegt(Z,t);o.n=groesse(o.gold);FIG.x=rund(o.x*2)/2;FIG.y=rund(o.y*2)/2;FIG.fy=FIG.y+(o.a==='riechen'||o.a==='sitzen'?.4:0);reden(o,tag)}else{FIG.x=FIG.y=FIG.fy=-600;AKT=''}
 KL.fps=o&&(o.a==='giessen'||o.a==='tuer'||o.a==='fertig')?12:1.5;MU.fps=o&&o.n>2&&(o.a==='ritt'||o.a==='heim')?10:o?2:.25;
 var e=jetzt()-t0;M.n++;M.takt+=e;if(e>M.taktMax)M.taktMax=e}
// ── Reden: je Stelle höchstens ein Satz, der nächste wartet, bis man den letzten lesen konnte ──
function satz(L,k){return L[(BTAG*7+k)%L.length]}
function sage(s,ms){if(!s||!U.blaseNeu('fi13'))return;if(BL&&BL.zu)BL.zu();BLT=jetzt();BL=U.ruf(function(){return O?{x:O.x,y:O.y-(O.a==='ritt'&&O.n>2?88:62)-(O.gold>0&&(O.a==='treppe'||O.a==='ritt'||O.a==='tuer'&&O.u<.45)?16:0)}:null},s,{ms:ms||2600})}
function reden(o,tag){if(o.a===AKT)return;var frisch=AKT==='',a=AKT=o.a,frei=jetzt()-BLT>1500||a==='giessen',k=kern().zustand.tempo||1,s=null;if(o.a==='giessen'&&GERUFEN!==tag&&!(frisch&&o.u>.5)){GERUFEN=tag;var e={station:'schatz',plus:Z.summe,sack:o.gold,tag:tag,x:o.x,y:o.y,links:false,trauer:!!TRAUER};for(var i=0;i<HAKEN.length;i++)try{if(HAKEN[i](e)===true)return}catch(x){M.fehler=String(x&&x.message||x)}}
 if(frisch&&o.u>.5||!frei||k>2&&a!=='tuer'&&a!=='riechen')return;if(TRAUER)s=TX.trauer[a==='riechen'?'sitz':a];
 else if(a==='treppe')s=satz(TX.treppe,0);else if(a==='ritt')s=satz(o.n>2?TX.ritt:TX.rutsch,1);else if(a==='tuer')s=satz(TX.tuer,2);else if(a==='giessen')s=satz(TX.giessen[o.n],3);else if(a==='heim')s=satz(TX.zurueck,4);else if(a==='riechen')s=satz(TX.sitz,5);
 if(s)sage(s,a==='giessen'||a==='riechen'?3400:2600)}

// ══════ Zeichnen (Bildpunkte: 2 je Weltpunkt, Ursprung = seine Füße) ══════
var DUNKEL='#1a120c';function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(rund(x),rund(y),rund(w),rund(h))}
function wort(g,s,x,y,farbe,px){var k=s+farbe+px,c=WO[k];if(!c){if(Object.keys(WO).length>14)WO={};px=px||32;c=WO[k]=U.leinwand(8,8);var q=c.getContext('2d',{willReadFrequently:true}),f=px+'px "AT3 Text",monospace';q.font=f;var w=Math.ceil(q.measureText(s).width)+8,h=px+6;c.width=w;c.height=h;q.font=f;q.textBaseline='top';q.fillStyle=DUNKEL;for(var i=-3;i<=3;i+=3)for(var j=-3;j<=3;j+=3)q.fillText(s,4+i,3+j);q.fillStyle=farbe;q.fillText(s,4,3);
  var I=q.getImageData(0,0,w,h),A=I.data;for(i=3;i<A.length;i+=4)A[i]=A[i]>110?255:0;q.putImageData(I,0,0)}g.drawImage(c,rund(x-c.width/2),rund(y-c.height))}
var MZ=[];function muenze(g,x,y,k){k&=3;if(!MZ[k]){var c=MZ[k]=root.L4FINANZSTAND.werk.leinwand(12,12);muenzeMalen(c.getContext('2d'),6,9,k)}g.drawImage(MZ[k],rund(x)-6,rund(y)-9)}
function muenzeMalen(g,x,y,k){var b=[10,6,2,6][k];x=rund(x-b/2);y=rund(y-8);R(g,x-1,y,b+2,8,DUNKEL);R(g,x,y-1,b,10,DUNKEL);R(g,x,y,b,8,'#c8881c');R(g,x,y,b,6,'#f0c040');if(b>4){R(g,x+b/2-1,y+2,2,4,'#8a5a10');R(g,x+1,y,2,3,'#fff0a0')}}
function liegt(g,x,y){x=rund(x);y=rund(y);R(g,x-7,y+1,14,4,'rgba(0,0,0,.35)');R(g,x-6,y-4,12,6,DUNKEL);R(g,x-5,y-3,10,4,'#c8881c');R(g,x-4,y-3,8,2,'#f0c040');R(g,x-3,y-3,3,1,'#fff0a0')}
function leg(g,i,x,y,li){F.leg(g,i,x,y,li)}function sack(g,n,v,x,y,li){F.sack(g,n,v,x,y,li)}      // gleich aus den Bogen von FI2: eigene kleine Bilder waren gemessen teurer, weil jede Stelle nur Sekunden dauert
function figur(g,n,t,x,y,li){var f=F.folgen()[n],i=f.b[Math.floor(t*f.fps)%f.b.length];leg(g,i,x,y,li);return F.bild(i)}
var SCH={};function schatte(g,x,y,a,b){var k=a+','+b,c=SCH[k];if(!c){c=SCH[k]=root.L4FINANZSTAND.werk.leinwand(a*2+2,b*2+2);F.schatten(c.getContext('2d'),a+1,b+1,a,b)}g.drawImage(c,rund(x)-a-1,rund(y)-b-1)}      // einmal vorgezeichnet, zusammen unter 30 KB
// Sein Sack auf dem Boden der Rutschpartie: der schwerste liegt, der andere steht. Rückgabe = wie hoch er darauf steht
function brett(g,n,x,y){if(n===4){schatte(g,x,y,50,7);sack(g,4,Math.floor(UHR*9)%3,x+46,y-40,0);return 62}schatte(g,x,y,32,6);sack(g,3,3,x,y,0);return 50}
var MAL={
 treppe:function(g,o){var n=o.n,u=o.u,f=klemm(u/.72);g.globalAlpha=klemm(f*7);
  if(n>2){var b=klemm((u-.22)/.78),st=Math.min(8,Math.floor(b*8.999)),q=(b*9)%1;if(b>0){var sy=(98+st*11-o.y)*2-14-Math.abs(Math.sin(q*Math.PI))*12;g.save();if(b<.12)g.globalAlpha=b/.12;sack(g,n,3,4,Math.min(-6,sy),0);g.restore();if(q<.35&&st>0){R(g,-34-q*20,Math.min(-6,sy)-2,6,4,'#8a7a62');R(g,34+q*20,Math.min(-6,sy)-2,6,4,'#8a7a62')}}schatte(g,0,0,30,5);figur(g,'gehen',o.t*.09,0,0,0)}
  else F.gang(g,n,o.t*.09,0,0,0);g.globalAlpha=1},
 sprung:function(g,o){var n=o.n,u=o.u,h=0;if(n>2)h=brett(g,n,0,0);else schatte(g,0,0,34,6);leg(g,F.folgen().gehen.b[2],0,-h*u-Math.sin(u*Math.PI)*26,0);if(n>0&&n<3)sack(g,n,0,34,-34-Math.sin(u*Math.PI)*26,0)},
 ritt:function(g,o){var n=o.n,i,q,h=0,w=rund(Math.sin(o.d/17)*2);
  for(i=0;i<5;i++){q=(o.d/60+i/5)%1;R(g,-44-q*62,-2-q*(10+i*3),8-q*4,6-q*3,['#9a8a70','#7d6e58','#b8a88c'][i%3])}      // Staub hinter ihm
  if(n>2)h=brett(g,n,0,0);else{schatte(g,0,0,34,6);R(g,-70,1,60,2,'rgba(240,226,150,.35)');R(g,-52,4,44,2,'rgba(240,226,150,.25)')}
  var b=figur(g,'wind',UHR,w,-h,0);if(n>0&&n<3)sack(g,n,Math.floor(UHR*6)%3,w+b[6][0]-4,-h+b[6][1],0);
  if(n>2)for(i=0;i<(n===4?3:1);i++){q=(o.d/110+i/3)%1;muenze(g,-50-q*46,-30-Math.sin(q*Math.PI)*26+q*28,Math.floor(o.d/14)+i)}},
 tuer:function(g,o){var u=o.u,n=o.n,kl=u>.45&&u<.72;if(n)stelltAb(g,n,0);schatte(g,0,0,34,6);if(u<.45)figur(g,'umsehen',u*4,0,0,Math.floor(u/.15)%2);else if(kl)leg(g,F.folgen().geben.b[Math.floor((u-.45)*28)%2?2:0],0,0,0);else figur(g,'lauschen',.55+(u-.72)*2,0,0,0);
  if(kl)wort(g,TX.worte.klopf,132+(Math.floor(u*30)%2)*3,-92,'#f4ead0')},
 giessen:function(g,o){var u=o.u,n=o.n,kx=(KLAPPE[0]-TUER[0])*2,ky=(KLAPPE[1]-TUER[1])*2,i,q,t=o.t;
  if(n===0){schatte(g,0,0,34,6);figur(g,u<.6?'ausschuetteln':'weinen',u*2,0,0,0);q=klemm((u-.2)/.8);R(g,54+Math.sin(q*20)*8,-70-q*46,6,2,'#b8a888');R(g,56+Math.sin(q*20)*8,-72-q*46,2,6,Math.floor(UHR*14)%2?'#d8cbb0':'#8a7c62')}
  else if(n===1){sack(g,1,3,40,2,0);schatte(g,0,0,34,6);figur(g,'geben',u*2.6,0,0,0);for(i=0;i<4;i++){q=u*4.4-i;if(q>0&&q<1)muenze(g,34+(kx-34)*q,-56+(ky+56)*q-Math.sin(q*Math.PI)*22,Math.floor(q*8))}if(u>.3)wort(g,TX.worte.kling,kx+52,ky+4-(u*4%1)*10,'#f4ead0',16)}
  else{var stau=n===4&&u<.4,m=stau?n:Math.max(1,Math.ceil(n*(1-klemm((u-(n===4?.4:.15))/(n===4?.55:.75))))),z=stau?(Math.floor(UHR*22)%2?3:-1):Math.floor(UHR*10)%2;if(u<.94)sack(g,m,Math.floor(UHR*8)%3,kx+10+z,ky+2,1);schatte(g,0,0,34,6);
   figur(g,stau?'schwitzen':n===4?'wind':'stopfen',UHR,stau?z:0,0,0);if(stau)wort(g,TX.worte.stau,146,-112+z,'#ff9a70');
   else{var N=[0,0,4,6,8][n];for(i=0;i<N;i++){q=(u*3.4+i/N)%1;muenze(g,kx+12-q*16+Math.sin(i*5)*5,ky+q*6-Math.sin(q*Math.PI)*(4+n*2),Math.floor(t+i))}
    if(n===4)for(i=0;i<5;i++){q=klemm((u-.42)*1.9);if(q>0&&q<1)muenze(g,kx+(i-2)*30*q,ky+q*q*66-Math.sin(q*Math.PI)*(40+i*6),Math.floor(q*9)+i)}}}
  if(n===4&&u>.94||n===4&&u<0)spritzer(g)},
 fertig:function(g,o){if(o.n===4)spritzer(g);schatte(g,0,0,34,6);figur(g,o.n?'daumen':'weinen',o.u*.9,0,0,0)},
 heim:function(g,o){F.gang(g,0,o.d/62,0,0,o.li)},
 riechen:function(g,o){schatte(g,0,0,34,6);figur(g,'riechen',o.ab/20,0,0,0)},
 sitzen:function(g){figur(g,'sitzen',UHR,0,0,0)}};
function spritzer(g){for(var i=0;i<5;i++)if(i!==1)liegt(g,(KLAPPE[0]-TUER[0])*2+(i-2)*30,-14+(i%2)*6)}
function stelltAb(g,n){schatte(g,64,-2,[0,16,20,28,38][n],[0,3,4,5,7][n]);sack(g,n,3,64,-2,0)}
function male(g){var o=O;if(!o)return;var a=jetzt();g.save();g.imageSmoothingEnabled=false;g.translate(FIG.x,FIG.y);g.scale(.5,.5);try{MAL[o.a](g,o);
  if(o.gold>0&&(o.a==='treppe'&&o.u>.3||o.a==='ritt'||o.a==='tuer'&&o.u<.45))wort(g,zahl(o.gold),0,o.a==='ritt'&&o.n>2?-186:-128,'#fff0b0')}catch(e){M.fehler=String(e&&e.stack||e).slice(0,300)}g.restore();var e=jetzt()-a;M.mal+=e;M.maln++;if(e>M.malMax)M.malMax=e}

// Alle Schriftbilder des Abends vor dem Weg fertig machen, unterwegs wird nur noch gezeigt
var LEERBILD=null;function vorSchreiben(){if(Z.summe===null||!F)return;if(!LEERBILD)LEERBILD=root.L4FINANZSTAND.werk.leinwand(200,60).getContext('2d');var t=T%TAG,s=zahl(traegt(Z,t));[[s,'#fff0b0'],['+'+s,'#ffd860'],[TX.worte.klopf,'#f4ead0'],[TX.worte.stau,'#ff9a70']].forEach(function(e){wort(LEERBILD,e[0],100,50,e[1])})}
// ── Der Haufen in der Klappe: echte Höhe nach dem Gold hinter der Tür, beim Ausschütten offen, darüber die Zahl, die dazukommt ──
function hoch(h){return h<=0?0:Math.min(12,2+Math.floor(Math.log(h)/Math.LN10*2))}
function klappeMalen(g){if(!B)return;var t=T%TAG,o=O&&O.a==='giessen'||O&&O.a==='tuer'&&O.u>.72,h=hoch(Z.haufen),x=KLAPPE[0]-9,y=KLAPPE[1]-3,i,b;g.save();g.translate(x,y);g.scale(.5,.5);
 R(g,0,0,36,16,'#080604');for(i=0;i<18;i++){b=h-Math.abs(i-9+Math.sin(h)*2)*.45+((i*7+h)%3-1);b=rund(Math.max(0,Math.min(o?15:10,b)));if(b>0){R(g,i*2,16-b,2,b,i%3?'#c8881c':'#a87018');R(g,i*2,16-b,2,2,i%4===1?'#fff0a0':'#f0c040')}}
 if(h&&Math.floor(UHR*3)%5===0)R(g,8+(Math.floor(UHR*3)*7)%20,16-Math.min(8,h),2,2,'#fff8d8');
 if(o){R(g,-3,-14,42,13,DUNKEL);R(g,-1,-12,38,9,'#a8842c');R(g,-1,-12,38,2,'#f0d888');R(g,-1,-5,38,2,'#7a5c20');R(g,14,-9,8,2,DUNKEL);if(h)R(g,-3,16,42,2,'rgba(255,214,110,.5)')}else{R(g,0,0,36,6,'#7a5c20');R(g,0,0,36,2,'#a8842c');R(g,14,2,8,2,'#f0d888')}g.restore();
 if(O&&t>=ABGABE&&t<ABGABE+26&&O.gold>0){var u=(t-ABGABE)/26;g.save();g.translate(KLAPPE[0]+64,KLAPPE[1]-2);g.scale(.5,.5);wort(g,'+'+zahl(O.gold),0,-10-Math.min(1,u*3)*26,'#ffd860');g.restore()}}
// ── Verlorene Münzen: fallen bei der Rutschpartie, auf dem Rückweg sammelt er jede wieder ein ──
function verlorenMalen(g){var t=T%TAG;if(!O&&!(t<HEIM)||Z.summe===null||!O)return;var n=O.n;if(n<3||O.a==='treppe'||O.a==='sprung')return;var L=n===4?MUENZEN:MUENZEN.filter(function(q,i){return i%3===1}),hin=O.a==='ritt',her=O.a==='heim';if(O.a==='riechen'||O.a==='sitzen')return;g.save();g.scale(.5,.5);L.forEach(function(q){if(hin&&O.x<q[0]+26||her&&O.x<q[0]+8)return;liegt(g,q[0]*2,q[1]*2)});g.restore()}

// ── Die Tafel neben der Tür: Haufen, unterwegs, Kasse. Immer echte Zahlen, immer passend ──
var TW=136,TH=152,TX0=984,TFY=294;
function klein(g,s,x,y,c,f){var W=root.L4GEB&&root.L4GEB.werk||root.L4MARKT&&root.L4MARKT.werk;if(!W||!W.klein){g.font=f*7+'px "AT3 Text",monospace';g.textAlign='center';g.textBaseline='middle';g.fillStyle=c;g.fillText(s,x,y);return}while(f>1&&W.kleinB(s)*f>TW-22)f--;g.save();g.translate(rund(x-W.kleinB(s)*f/2),rund(y-2.5*f));g.scale(f,f);W.klein(g,s,0,0,c,'left');g.restore()}
function ziffern(g,n,y,c){var s=B?zahl(n):'...',px=32;do{g.font=px+'px "AT3 Text",monospace'}while(g.measureText(s).width>TW-22&&(px-=4)>12);var q=root.L4FINANZSTAND.werk.leinwand(TW,40).getContext('2d',{willReadFrequently:true}),I,A,i;q.font=g.font;q.textAlign='center';q.textBaseline='middle';q.fillStyle=c;q.fillText(s,TW/2,20);I=q.getImageData(0,0,TW,40);A=I.data;for(i=3;i<A.length;i+=4)A[i]=A[i]>110?255:0;q.putImageData(I,0,0);g.drawImage(q.canvas,0,rund(y)-20)}      // große Zahlen in der einen Schrift: das Komma muss lesbar sein
function hs(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function tafelBild(){var k=[Z.haufen,Z.weg,Z.gold,B?1:0].join();if(TB&&k===TBK)return TB;TBK=k;if(!TB)TB=U.leinwand(TW,TH+8);var g=TB.getContext('2d'),i,x=TW/2;g.clearRect(0,0,TW,TH+8);
 [16,TW-24].forEach(function(q){R(g,q,122,8,36,DUNKEL);R(g,q+2,122,4,34,'#5e4426');R(g,q+2,122,1,34,'#83633b')});R(g,0,14,TW,122,DUNKEL);R(g,2,16,TW-4,118,'#6d4e2c');R(g,2,16,TW-4,2,'#a98048');R(g,2,130,TW-4,4,'#4b3520');for(i=0;i<16;i++)R(g,4+hs(i)*(TW-16),i%2?17:131,8,1,'#432d1a');
 R(g,6,20,TW-12,110,DUNKEL);R(g,8,22,TW-16,106,'#2b2f2c');for(i=0;i<90;i++)R(g,9+hs(i*3)*(TW-26),23+hs(i*5)*102,4+hs(i)*8,1,['#343a36','#252926','#3d4540'][i%3]);
 klein(g,TX.tafel.haufen,x,29,'#d8a83a',2);ziffern(g,Z.haufen,46,'#ffe08a');klein(g,TX.tafel.weg,x,64,'#a9b4a8',2);ziffern(g,Z.weg,80,'#e8ecdf');for(i=0;i<27;i++)R(g,14+i*4,92+(i%5===2?1:0),3,1,'#cfd6c8');klein(g,TX.tafel.kasse,x,101,'#a9b4a8',2);ziffern(g,Z.gold,116,'#fff6d8');
 // schiefes Schildchen, Kreide, Lappen, zwei Nägel
 R(g,24,0,90,16,DUNKEL);R(g,26,2,86,12,'#e4d3a6');R(g,26,2,86,1,'#fff6d8');R(g,26,12,86,2,'#b49c6c');klein(g,TX.tafel.kopf,69,8,'#8e1f2a',2);[29,107].forEach(function(q){R(g,q,4,2,2,'#4a3a2a')});R(g,20,134,14,3,'#f4f4ec');R(g,38,135,8,2,'#d8a0a0');R(g,102,132,16,10,DUNKEL);R(g,103,133,14,8,'#8a7a62');R(g,104,134,5,2,'#b8a88c');return TB}
function tafelMale(g){g.fillStyle='rgba(0,0,0,.4)';g.fillRect(TX0+6,TFY-2,TW/2-10,3);g.drawImage(tafelBild(),TX0,TFY-(TH+8)/2,TW/2,(TH+8)/2)}
function tafelTipp(){var A=root.L4KOMITEE;if(K.karteZu)K.karteZu();A.antwort(TX.tafel.name,TX.tafel.satz.replace('{a}',zahl(Z.haufen)).replace('{b}',zahl(Z.weg)).replace('{c}',zahl(Z.gold)),TX.tafel.kopf)}
function tippen(){var o=O,A=root.L4KOMITEE;if(!o||!A)return;if(TIPP++%2){var L=o.t<LEER?TX.tuer:TX.sitz;if(!TRAUER)sage(L[TIPP%L.length],3000);return}A.antwort(TX.tipp.name,(o.t<LEER&&o.gold?TX.tipp.voll:TX.tipp.leer).replace('{n}',zahl(o.gold)))}

// ══════ An und ab ══════ (ein Aufruf in ludus/unten/komitee.js, Stelle LEBEN)
function an(Kk){if(K===Kk||!root.L4FINANZSTAND||!root.L4FINANZEN||!kern())return;U=root.L4U;K=Kk;B=null;TB=null;TBK='';WO={};O=null;AKT='';BL=null;BLT=-1e9;HOLT=-1e9;T=kern().zustand.tick|0;
 // Steht er mit einem Vortrag auf dem Podest, ist es während des Rundgangs leer
 var l0=Kk.leben,f0=Kk.figur;Kk.leben=function(o){if(o&&o.id==='ko-redner'&&rot()){var m=o.male;o.male=function(g,t){if(!unterwegs()||!rot())return m.call(this,g,t)}}return l0.call(Kk,o)};Kk.figur=function(f){if(f&&f.id==='ko8-glocke')platzFrei();return f0.call(Kk,f)};
 Promise.all([root.L4FINANZEN.bereit,TX||root.fetch(BASIS+'../sprache/finanzen-schatz-en.json'+VQ).then(function(r){if(!r.ok)throw new Error('finanzen-schatz-en.json '+r.status);return r.json()})]).then(function(a){if(K!==Kk||!a[0])return;TX=a[1];F=root.L4FINANZSTAND;
  Kk.gehkarte.setze({x:TX0-8,y:TFY-14,w:TW/2+12,h:16},2);
  KL=Kk.leben({id:'fi13-klappe',rect:{x:940,y:116,w:116,h:52},fps:12,ebene:'sortiert',fy:172.2,male:klappeMalen});MU=Kk.leben({id:'fi13-muenzen',rect:{x:528,y:240,w:370,h:62},fps:6,ebene:'hinten',male:verlorenMalen});
  TAF=f0.call(Kk,{id:'fi13-tafel',x:TX0+TW/4,y:TFY,fy:TFY,bw:TW/2+4,bh:(TH+8)/2+2,unten:3,tw:TW/2,th:(TH+8)/2,male:tafelMale,gleich:function(){return Z.haufen+'|'+Z.weg+'|'+(B?1:0)},tippen:tafelTipp});
  FIG=f0.call(Kk,{id:'fi13-silvius',x:-600,y:-600,fy:-600,bw:150,bh:132,unten:12,tw:26,th:58,male:male,gleich:function(){return O?null:'-'},tippen:tippen});holen();U.takt(takt);takt(0)}).catch(function(e){M.fehler=String(e&&e.message||e);if(root.console)console.warn('FI13:',e)})}
function ab(){if(BL&&BL.zu)BL.zu();K=null;O=null;FIG=TAF=TB=KL=MU=null;WO={};B=null}
function start(){var S=root.L4SILVIUS;if(!S||S.fi13)return;S.fi13=1;var h0=S.halt,l0=S.lage;
 S.halt=function(n,f){if(n!=='schatz')return h0(n,f);HAKEN.push(f);return function(){var i=HAKEN.indexOf(f);if(i>=0)HAKEN.splice(i,1)}};
 S.lage=function(){if(!K||!O)return l0();return{an:1,unten:1,x:O.x,y:O.y,station:O.a==='tuer'||O.a==='giessen'||O.a==='fertig'?'schatz':null,sack:O.t<ABGABE?O.gold:0,groesse:O.t<ABGABE?O.n:0,ziel:null,was:O.a,links:!!O.li,feld:{x:O.x,y:O.y},summe:Z.summe,tag:BTAG,tick:O.t}};
 var A=root.L4U;if(A&&A.offen&&A.offen()==='komitee'&&!K)an(A.instanz())}
root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id==='komitee')ab()});root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id!=='komitee')ab()});root.addEventListener('at3:kassenbuch',function(){if(K&&TX)holen()});
root.L4SCHATZWEG={an:an,ab:ab,oben:oben,start:start,rechnung:KERN,mess:M,texte:function(){return TX},stand:function(){return K&&{t:T,o:O&&Object.assign({},O),z:Object.assign({},Z),da:!!B,trauer:TRAUER,tafel:TBK}}};
start();
})(typeof self!=='undefined'?self:this);
