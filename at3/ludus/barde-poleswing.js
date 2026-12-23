// WAS DIE DATEI TUT: Die Szene zum Swing „Knock on Our Pole“ der Skeleton Crew (BARDE_FAHRPLAN.md): ein Buntspecht klopft am Pfahl den Takt, ein Siberian Husky singt Scat und rennt im Kreis, am Ende fällt Tullius das Schild auf den Kopf und der Falsche wird getreten. self.L4BARDEPOLESWING.
// Geladen erst, wenn das Lied „poleswing“ dran ist; barde/auftritt.js führt sie. Alles folgt aus der Stelle im Lied (g = Schlag seit der ersten Zeile) und den Listen in barde/stil/poleswing-takt.js, aus denen auch der Ton entsteht: reine Rechnung, auch in Node.
// Darum stimmt das Bild auch nach einer Unterbrechung, ab einer Zeile im Lieder-Editor und bei jedem Tempo, und jeder sichtbare Schnabelhieb liegt auf einem hörbaren.
// · fuehre({t, z0, bpm}) je Bild: t = Zeit im Lied in s, z0 = Anfang jeder Zeile in s. ende() = Lied vorbei, nur der Specht fliegt noch davon. weg() = sofort alles weg, das Schild hängt wieder wie vorher.
// · Tullius, Gluttonius und Dormius sind die Originalfiguren (szene(f) in barde.js und barde-trio.js), neue Haltungen von Tullius in barde-poleswing-tullius.png. Husky: echte Zeichnung aus hund.js (barde-poleswing-hund.webp). Specht: barde-poleswing-specht.png. Alles erzeugt tools/bd-poleswing-bild.cjs.
// · Drunter und drüber: Specht vor dem Schild und auf dem Kopf, das Schild fällt vor Tullius und dem Pfahl, der Husky läuft nach seiner Fußlinie vor und hinter allen. Die Kette malt barde.js zur Schelle am tretenden Bein.
// · Leistung: höchstens zwei drawImage mehr je Bild (Specht, Husky, fallendes Schild nie zu dritt; solange das Schild nur wackelt, wird das Pfahlbild gegen ein fertiges getauscht). Späne, Sterne und Staub sind kleine Rechtecke.
// Nichts im Spielstand. Notausschalter ?poleswing=0 (kommt dann im Spiel nie dran, im Editor läuft das Lied ohne Szene), ?bd=0.
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&!!module.exports,P=NODE?require('../barde/stil/poleswing-takt.js'):null;
var ORT={x:872,y:1490},GRIFF={x:887,y:1387},HAUS={x:829,y:1503},RUNDE={x:880,y:1493,rx:51,ry:26},SCHILD={x:899,y:1390},LINKS=722,FLUG=1.5;      // GRIFF: linke Kante der Pfahlspitze, HAUS: Platz des Huskys, SCHILD: Mitte des oberen Schilds
function klemm(u){return u<0?0:u>1?1:u}
function weich(u){u=klemm(u);return u*u*(3-2*u)}
// Knapp ein halbes Bild voraus, damit ein Hieb im Bild nicht immer nach, sondern um den Ton herum liegt
function stelle(t,z0,bpm,Z){Z.s=60/bpm;Z.g=(t+.014-z0[0])/Z.s;return Z}

// ── Specht ── V = {da, r, n, x, y (Griff oder Füße), fy, li (gespiegelt)}
// Hieb: vom hörbaren Schlag an kurz zu sehen, dazwischen holt er aus. d, v = Schläge seit dem letzten und bis zum nächsten Hieb
function schnabel(g,s,V,auf){var i=P.bis(P.HIEBE,g),h=P.HIEBE[i-1],n=P.HIEBE[i],d=h?(g-h[0])*s:9,v=n?(n[0]-g)*s:9,k=P.bis(P.KIX,g),q=k?(g-P.KIX[k-1][0])*s:9,lang=Math.min(.05,.55*(d+v));
 if(d<lang){V.r=auf?'stehhieb':'hieb';V.n=auf?0:i&1;return V}
 if(q<.24){V.r=auf?'stehkix':'kix';V.n=q<.14?0:1;return V}
 if(v<.13||d+v<.2){V.r=auf?'stehhol':'aushol';V.n=0;return V}
 V.r=auf?'steht':'rast';V.n=(g*.23%1+1)%1<.05?1:!auf&&d<.16?2:0;return V}
function specht(g,s,kopf,V){var E=P.E,u,x0,y0;V.da=true;V.li=false;V.fy=ORT.y+1.4;V.n=0;
 if(g<E.landung){u=(g-E.anflug)/(E.landung-E.anflug);if(u<0){V.da=false;return V}u=1-(1-u)*(1-u);x0=802;y0=1322;V.x=x0+(GRIFF.x-3-x0)*u;V.y=y0+(GRIFF.y-y0)*u*u;V.r='flug';V.n=Math.floor(g*s*15*1)%6;V.n=(V.n+6)%6;return V}
 if(g<E.flucht){V.x=GRIFF.x;V.y=GRIFF.y;if(g>E.blick&&g<-17.4){V.r='guck';V.n=0;return V}if(g>E.klopf[1]+.3&&g<=E.blick){V.r='guck';V.n=1;return V}
  if(g>P.E.duell&&g<P.E.wirbel-1&&P.HIEBE[P.bis(P.HIEBE,g)-1][0]<g-.5){V.r='guck';V.n=0;return V}      // beim Solo schaut er dem Husky zu
  return schnabel(g,s,V,false)}
 if(g<E.kippt){u=(g-E.flucht)/(E.kippt-E.flucht);V.x=GRIFF.x-6+34*u;V.y=GRIFF.y-4-92*u*(.5+.5*u);V.r='flug';V.n=(Math.floor((g-E.flucht)*s*20)%6+6)%6;return V}
 if(g<150){V.da=false;return V}
 if(g<E.kopf){u=(g-150)/(E.kopf-150);u=1-(1-u)*(1-u);V.x=930+(ORT.x+kopf[0]-5-930)*u;V.y=1322+(ORT.y+kopf[1]+4-1322)*u*u;V.r='flug';V.n=(Math.floor((g-150)*s*15)%6+6)%6;V.li=true;return V}
 V.x=ORT.x+kopf[0]-5;V.y=ORT.y+kopf[1]+4;return schnabel(g,s,V,true)}

// ── Husky ── H = {da, r, n, x, y, z (Höhe), w (Drehung), fl (−1 = Blick nach links), eng (Breite 0…1), fy}
var KREISEL=[[36.1,38],[40,46],[52.2,54],[56,62]],LAUFT=[97,121];
function maul(g){var i=P.bis(P.HUSKY,g),h=P.HUSKY[i-1],d=h?g-h[0]:9;if(!h||d>h[1])return 0;return d<h[1]*.12?.5:d<h[1]*.72?1:.4}
function singt(g,H){var i=P.bis(P.HUSKY,g),h=P.HUSKY[i-1],m=maul(g),lang=h&&g<h[0]+h[1]&&h[1]>=1,hoch=m?lang&&/roo|yeee|wow/.test(h[3])?2:h[2]>75?1:0:0;H.r='singt';H.n=(Math.floor(g*2)&1)*9+hoch*3+(m>.6?2:m>0?1:0)}
function galopp(H,weg){H.r='galopp';H.n=((Math.floor(weg/46*12)%12)+12)%12}      // 46 Weltpunkte je Galoppsprung
function hund(g,s,H){var E=P.E,u,w,i,f;H.da=true;H.x=HAUS.x;H.y=HAUS.y;H.z=0;H.w=0;H.fl=1;H.eng=1;H.n=0;
 if(g<E.galopp){H.da=false;return H}
 if(g<E.bremst){u=(g-E.galopp)/(E.bremst-E.galopp);H.x=LINKS+(808-LINKS)*u;galopp(H,(808-LINKS)*1.6*u)}
 else if(g<E.steht){u=(g-E.bremst)/(E.steht-E.bremst);H.x=808+34*(1-(1-u)*(1-u));H.r='bremst';H.n=u<.2?0:u<.7?1:2}
 else if(g<E.steht+.9){u=(g-E.steht)/.9;H.x=842+(HAUS.x-842)*weich(u);H.z=5*Math.sin(Math.PI*u);singt(g,H)}
 else if(g<E.bonk){
  for(i=0;i<KREISEL.length;i++)if(g>=KREISEL[i][0]&&g<KREISEL[i][1]){      // jagt den eigenen Schwanz: kleine Ellipse, an den Enden dreht er sich
   u=g-KREISEL[i][0];w=u*Math.PI;H.x=HAUS.x-9+9*Math.cos(w);H.y=HAUS.y+5*Math.sin(w);f=-Math.sin(w);H.fl=f>=0?1:-1;H.eng=Math.max(.42,Math.min(1,Math.abs(f)*1.7));galopp(H,u*46);H.fy=H.y;return H}
  if(g>=LAUFT[0]&&g<LAUFT[1]){      // drei Runden um alle: vorn nach rechts, hinten zurück
   u=(g-LAUFT[0])/8;w=2.53-2*Math.PI*u;H.x=RUNDE.x+RUNDE.rx*Math.cos(w);H.y=RUNDE.y+RUNDE.ry*Math.sin(w);f=Math.sin(w);H.fl=f>=0?1:-1;H.eng=Math.max(.4,Math.min(1,Math.abs(f)*3.2));galopp(H,u*290);H.fy=H.y;return H}
  singt(g,H);f=(g%1+1)%1;w=g>=E.duell&&g<E.wirbel?6:g>=121?7:maul(g)?3.5:2;H.z=w*Math.sin(Math.PI*f)*(g<0?.6:1);
  if(g>=E.wirbel&&g<E.letzter||g>=8&&g<32&&!maul(g)){i=Math.floor(g)&1;if(g<E.letzter&&g>=E.wirbel||i){H.r='tanzt';H.n=i;H.z=0}}      // Vorderkörper tief: tanzt zum Wirbel
 }
 else if(g<E.tritt){H.r='lieb';H.n=((Math.floor(g*3)%4)+4)%4;if(maul(g))singt(g,H);H.x=HAUS.x+7*weich((g-130)/3)}
 else if(g<E.weg){u=(g-E.tritt)/(E.weg-E.tritt);H.x=HAUS.x+7-92*u;H.z=8+330*u*(1-u*.62);H.w=-9.2*u;H.r='fliegt';H.n=Math.floor(g*5)%4;H.y=HAUS.y}
 else if(g<E.zurueck){H.da=false}
 else if(g<E.biss){u=(g-E.zurueck)/(E.biss-E.zurueck);f=ziel(H);H.x=LINKS+(f-LINKS)*u;H.y=ORT.y+2;galopp(H,(f-LINKS)*1.5*u);if(u>.93){H.z=4*(u-.93)/.07;H.r='singt';H.n=2}}
 else if(g<E.los){H.x=ziel(H);H.y=ORT.y+2;H.r='beisst';H.n=Math.floor((g-E.biss)*s*18)%4;H.x+=(H.n&1?.7:-.7)}
 else{u=(g-E.los)/3.6;if(u>=1){H.da=false;return H}f=ziel(H);H.x=f-(f-LINKS)*Math.pow(u,1.25);H.y=ORT.y+2+8*klemm(u*3);H.fl=-1;galopp(H,(f-H.x)*1.5);if(u<.06)H.eng=.5}
 H.fy=H.y;return H}
var MAUL={x:23,y:-20};      // Maul beim Biss gegenüber dem Fußpunkt, kommt aus barde-poleswing.json
function ziel(){return ORT.x-9-MAUL.x}

// ── Schild ── S = {art: 0 hängt still, 1 wackelt (Bild k), 2 fällt, liegt oder fliegt (x, y, w)}
var KIPP=[-.018,.018,-.042,.036,-.075,.055];
function schild(g,s,kopf,kw,S){var E=P.E,i,h,d,a,u,x,y;S.art=0;S.k=-1;
 if(g<E.wirbel)return S;
 if(g<E.kippt){i=P.bis(P.HIEBE,g);h=P.HIEBE[i-1];d=g-h[0];a=g<E.letzter?h[1]*(g-E.wirbel)/16:g<E.schilder[0]?0:.5+(g-E.schilder[0])/6;a*=Math.max(0,1-d*1.4);if(a>.12){S.art=1;S.k=(a>.85?4:a>.45?2:0)+(i&1)}if(g>E.schilder[1]){S.art=1;S.k=(g>126.7?4:2)+(Math.floor(g*5)&1)}return S}
 if(g>=E.nagel){d=(g-E.nagel)*s;a=Math.exp(-7*d);if(a>.08){S.art=1;S.k=(a>.6?4:a>.25?2:0)+(Math.floor(d*14)&1)}return S}
 S.art=2;
 if(g<127.62){u=(g-127.2)/.42;a=-.62*u*u;S.w=a;S.x=928-29*Math.cos(a)+0;S.y=1386-29*Math.sin(a)+4;return S}      // ein Nagel ist los: das linke Ende kippt herunter
 x=ORT.x+kopf[0]-3;y=ORT.y+kopf[1]-12;
 if(g<E.bonk){u=(g-127.62)/(E.bonk-127.62);S.w=-.62+.5*u;S.x=904.4+(x-904.4)*u;S.y=1406.8+(y-1406.8)*u*u;return S}
 if(g<E.biss){d=(g-E.bonk)*s;S.x=x+Math.sin(d*9)*2.5*Math.exp(-d*2.4);S.y=y-7*Math.abs(Math.sin(d*11))*Math.exp(-d*5.5);S.w=-.1+.2*Math.sin(d*10)*Math.exp(-d*2.6)+kw;return S}
 u=(g-E.biss)/(E.nagel-E.biss);S.x=x+(SCHILD.x-x)*u;S.y=y+(SCHILD.y-y)*u-170*u*(1-u);S.w=-.1+(2*Math.PI+.1)*u;return S}

// ── Tullius ── E = [Reihe, Nummer] im neuen Bogen; m Mundbild
function tullius(g,s,m,E){var e=P.E,f=(g%1+1)%1,b;
 b=f<.3?3:f<.55?0:f<.8?1:2;
 if(g<-22.4){E[0]='swing';E[1]=0}
 else if(g<-13){E[0]='hoch';E[1]=g>e.klopf[0]&&g<-16.5?1:0}
 else if(g<e.letzter){if(g>=e.wirbel&&g<e.letzter-1&&(Math.floor(g/2)&1)){E[0]='hoch';E[1]=1}else{E[0]=g>=e.duell||g<32?'swing':g<32?'swing':'swing';E[1]=b*3+m}}
 else if(g<127){E[0]='jubel';E[1]=b*3+m}
 else if(g<e.bonk){E[0]='jubel';E[1]=9+m}
 else if(g<e.bonk+.7){E[0]='bonk';E[1]=0}
 else if(g<e.bonk+1.6){E[0]='bonk';E[1]=1}
 else if(g<e.wuff+.4){E[0]='benommen';E[1]=Math.floor(g*1.6)&1}
 else if(g<e.hol){E[0]='blick';E[1]=g<133.2?0:g<134?1:2}
 else if(g<e.tritt){E[0]='aushol';E[1]=0}
 else if(g<e.stolz){E[0]='tritt';E[1]=g<e.tritt+.35?0:g<e.tritt+1.1?1:2}
 else if(g<e.biss){E[0]='stolz';E[1]=g<141.5?((Math.floor(g*2)%4)+4)%4:0}
 else if(g<e.los){E[0]='biss';E[1]=g<e.biss+.25?0:1+(Math.floor((g-e.biss)*s*11)&1)}
 else{var i=P.bis(P.HIEBE,g),h=P.HIEBE[i-1],d=(g-h[0])*s;E[0]='steif';E[1]=h[2]&&d<.12?1:g>e.kopf+.2&&g<e.tok[0]-.2?2:g>e.tok[1]+.5&&g<e.kix+.2?2:0}
 return E}
// Schieflage des Schilds folgt dem Kopf
function kopfW(E){return E[0]==='benommen'?(E[1]?-.07:.09):E[0]==='blick'?-.05*E[1]:E[0]==='tritt'?.12:E[0]==='stolz'?.06:0}
// ── Die anderen ── Bild im gewohnten Bogen oder null (dann singen und spielen sie wie immer)
function andere(w,g,m,E){var e=P.E;
 if(g>-22&&g<-13){E[0]='wecken';E[1]=g<e.klopf[0]?2:g<-16.6?(Math.floor(g*2)&1):2;return E}
 if(g>=e.bonk&&g<e.bonk+2.4||g>=e.tritt&&g<e.tritt+2||g>=e.biss&&g<e.los){E[0]='wecken';E[1]=Math.floor(g*3)&1;return E}
 if(g>=e.bonk+2.4){E[0]='wecken';E[1]=2;return E}
 return null}

// ── Kleinkram ── Späne: je kräftigem Hieb am Pfahl drei, aus Schlagnummer und Zeit → P0 [x, y, a, Farbe]
function span(i,j,d,Q){var a=-2.6-((i*7+j*5)%11)*.13,v=34+((i*13+j*17)%9)*5;Q[0]=GRIFF.x+Math.cos(a)*v*d;Q[1]=GRIFF.y-12+Math.sin(a)*v*d+120*d*d;Q[2]=klemm((.62-d)/.2);Q[3]=(i+j)%3;return Q}
var REIN={stelle:stelle,specht:specht,hund:hund,schild:schild,tullius:tullius,andere:andere,span:span,maul:maul,kopfW:kopfW,ORT:ORT,GRIFF:GRIFF,HAUS:HAUS,SCHILD:SCHILD,KIPP:KIPP,KREISEL:KREISEL,LAUFT:LAUFT,plan:function(){return P},maulLage:function(x,y){MAUL.x=x;MAUL.y=y}};
if(NODE){module.exports=REIN;return}

var L4=root.L4,D=root.document;if(!L4||root.L4BARDEPOLESWING||/[?&](bd|poleswing)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SK=D.currentScript&&D.currentScript.src||'',HIER=SK.replace(/[^/?#]*([?#].*)?$/,''),Q=(SK.match(/\?v=[^&#]+/)||[''])[0],LAD=null,DAT=null,TU=null,O='#22150c';
var AN=false,ST={g:-99,s:.36},V={},H={},S={art:0},E0=['',0],EA=['',0],P0=[0,0,0,0],FV=null,FH=null,FS=null,PF=null,PALT=null,WACKEL=[],LEER=null,TAFEL=null,JETZTBILD=null,ENDE=null,RAF=0,ZEIT=null,KW=0,KOPF=[0,-55],NACHX=0,NACHY=0;
function jetzt(){return ZEIT!=null?ZEIT:root.performance.now()}
function blatt(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){var c=L4._leinwand(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=function(){no(new Error(n))};i.src=HIER+n+Q})}
function takt(){return root.AT3POLESWING?Promise.resolve():new Promise(function(ok,no){var s=D.createElement('script');s.src=HIER+'../barde/stil/poleswing-takt.js'+Q;s.onload=ok;s.onerror=function(){s.remove();no(new Error('poleswing-takt.js'))};D.head.appendChild(s)})}
function laden(){return LAD||(LAD=Promise.all([root.fetch(HIER+'barde-poleswing.json'+Q).then(function(r){if(!r.ok)throw new Error('barde-poleswing.json '+r.status);return r.json()}),blatt('barde-poleswing-tullius.png'),blatt('barde-poleswing-specht.png'),blatt('barde-poleswing-hund.webp'),takt()]).then(function(a){P=root.AT3POLESWING;TU=a[0].tullius;TU.bogen=a[1];a[0].specht.bogen=a[2];a[0].hund.bogen=a[3];var m=a[0].hund.maul[a[0].hund.col.beisst[0]];MAUL.x=m[0];MAUL.y=m[1];DAT=a[0];return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD Poleswing:',e);return false}))}
function frage(an){var T=root.L4BARDETRIO;root.L4BARDE.szene(an?bildT:null);if(T){T.G.szene(an?function(E,m){return andere('G',ST.g,m,E)}:null);T.D.szene(an?function(E,m){return andere('D',ST.g,m,E)}:null)}}
function bildT(E,m){tullius(ST.g,ST.s,m,E0);E[0]=E0[0];E[1]=E0[1];E[2]=0;return TU}
// Das Pfahlbild: gewohnt, wackelnd (sechs fertige Bilder) oder ohne Schild. Erst gemalt, wenn das Lied läuft, danach wieder freigegeben
function pfahl(c){var b=PF;if(!b||JETZTBILD===c)return;JETZTBILD=c;if(c){b.img=c;b._zi=c;b._zq=null}else{b.img=PALT.img;b._zi=PALT.zi;b._zq=PALT.zq}L4.neuZeichnen()}
function pfahlVor(){var B=root.L4BARDE;PF=B.pfahlBild||null;if(!PF||!B.pfahlTeil)return PF=null;PALT={img:PF.img,zi:PF._zi,zq:PF._zq};WACKEL=[];LEER=TAFEL=null;JETZTBILD=null}
function vormalen(){var B=root.L4BARDE;if(!PF)return;if(!LEER)LEER=B.pfahlTeil('ohne');else if(!TAFEL)TAFEL=B.pfahlTeil('schild');else if(WACKEL.length<KIPP.length)WACKEL.push(B.pfahlTeil('',KIPP[WACKEL.length],LEER,TAFEL))}      // je Bild höchstens eines
function figur(id,f,an,male){if(an&&!f)return L4.figur({id:id,name:'Knock on Our Pole',x:ORT.x,y:ORT.y,fy:ORT.y,bw:1,bh:1,unten:1,male:male});if(!an&&f){L4.entferne(id);return null}return f}
function kasten(f,x,oben,unten,bw,fy){f.x=x;f.y=f.fy=fy;f.bw=bw;f.bh=fy-oben;f.unten=unten-fy||.01}
function lagen(){var v=DAT.specht,h=DAT.hund;FV=figur('bd-pole-specht',FV,V.da,maleSpecht);FH=figur('bd-pole-hund',FH,H.da,maleHund);FS=figur('bd-pole-schild',FS,S.art===2&&!!TAFEL,maleSchild);
 if(FV)kasten(FV,V.x,V.y-v.ay-10,V.y+42,34,V.fy);if(FH){if(H.r==='fliegt')kasten(FH,H.x,H.y-H.z-46,H.y-H.z+40,46,H.fy);else kasten(FH,H.x,H.y-H.z-h.ay/2-2,H.y+8,h.fw/2+2,H.fy)}if(FS)kasten(FS,S.x,S.y-46,S.y+46,58,ORT.y+.9)}
function fuehre(o){if(!DAT)return;if(!AN){AN=true;ENDE=null;pfahlVor();frage(true)}
 stelle(o.t,o.z0,o.bpm,ST);vormalen();var g=ST.g;tullius(g,ST.s,0,EA);var p=TU.p[TU.col[EA[0]][0]+EA[1]];KOPF=p.h;KW=kopfW(EA);specht(g,ST.s,KOPF,V);hund(g,ST.s,H);schild(g,ST.s,KOPF,KW,S);
 pfahl(S.art===2?LEER:S.art===1?WACKEL[S.k]||null:null);lagen()}
function ende(){if(!AN)return;frage(false);H.da=false;S.art=0;pfahl(null);if(!V.da||V.r==='flug'){weg();return}NACHX=V.x;NACHY=V.y;ENDE=jetzt();lagen();nach();schleife()}
function nach(){if(ENDE==null)return;var u=(jetzt()-ENDE)/1000/FLUG;if(u>=1||u<0){weg();return}V.x=NACHX+70*u;V.y=NACHY-120*u*(.5+.5*u);V.r='flug';V.n=Math.floor(u*FLUG*15)%6;V.li=false;V.fy=ORT.y+1.4;lagen()}
function schleife(){if(!RAF&&ZEIT==null&&ENDE!=null)RAF=root.requestAnimationFrame(function(){RAF=0;nach();if(ENDE!=null)schleife()})}
function weg(){if(!AN)return;AN=false;ENDE=null;V.da=H.da=false;S.art=0;ST.g=-99;frage(false);pfahl(null);lagen();PF=PALT=null;WACKEL=[];LEER=TAFEL=null;L4.neuZeichnen()}
function maleSpecht(g){var v=DAT.specht,i=v.col[V.r][0]+V.n,s=v.sk,w=v.fw,h=v.fh,x=Math.round(V.x*2)/2,y=Math.round(V.y*2)/2,qx=(i%v.spalten)*w*s,qy=Math.floor(i/v.spalten)*h*s;
 if(V.li){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(v.bogen,qx,qy,w*s,h*s,-v.ax,-v.ay,w,h);g.restore()}else g.drawImage(v.bogen,qx,qy,w*s,h*s,x-v.ax,y-v.ay,w,h);
 if(ST.g>P.E.kippt||ENDE!=null)return;var n=P.bis(P.HIEBE,ST.g),j,k,d,b;for(k=n-1;k>=0&&k>n-7;k--){d=(ST.g-P.HIEBE[k][0])*ST.s;if(d>.62)break;b=P.HIEBE[k][1];if(b<.5)continue;for(j=0;j<(b>.85?4:2);j++){span(k,j,d,P0);g.globalAlpha=P0[2];x=Math.round(P0[0]*2)/2;y=Math.round(P0[1]*2)/2;g.fillStyle=O;g.fillRect(x-.5,y-.5,3.5,2.5);g.fillStyle=['#ffe9bd','#f0cf94','#e2b878'][P0[3]];g.fillRect(x,y,2.5,1.5)}}g.globalAlpha=1}
function maleHund(g){var h=DAT.hund,i=h.col[H.r][0]+H.n,s=h.sk,w=h.fw,q=h.fh,x=Math.round(H.x*2)/2,y=Math.round((H.y-H.z)*2)/2,j,d,e;
 g.save();if(H.r==='fliegt'){g.translate(x,y-13);g.rotate(H.w);g.translate(0,13)}else g.translate(x,y);if(H.fl<0||H.eng<1)g.scale(H.fl*H.eng,1);g.drawImage(h.bogen,(i%h.spalten)*w,Math.floor(i/h.spalten)*q,w,q,-h.ax/s,-h.ay/s,w/s,q/s);g.restore();
 // Staub unter den Pfoten: beim Laufen und Bremsen
 if(H.r==='galopp'||H.r==='bremst'){var vorn=H.r==='bremst';for(j=0;j<5;j++){d=((ST.g*1.7+j*.2)%1+1)%1;g.globalAlpha=(1-d)*(vorn?.75:.45);g.fillStyle=j&1?'#e6cf9c':'#cdb27c';e=1.5+d*4;g.fillRect(Math.round((x-H.fl*(vorn?-14-d*16:12+d*20)-e/2)*2)/2,Math.round((H.y-1-d*7-(j%3))*2)/2,e,e*.7)}g.globalAlpha=1}
 // Tritt: gezackter Knall
 e=(ST.g-P.E.tritt)*ST.s;if(e>=0&&e<.2){g.fillStyle='#fff3c4';for(j=0;j<8;j++){d=j*.785;for(i=3;i<8;i++){w=i*(1.3+e*9);g.fillRect(Math.round((851+Math.cos(d)*w)*2)/2,Math.round((1478+Math.sin(d)*w)*2)/2,2,2)}}}}
function maleSchild(g){g.save();g.translate(Math.round(S.x*2)/2,Math.round(S.y*2)/2);g.rotate(S.w);g.drawImage(TAFEL,8,0,TAFEL.width-8,40,-38,-19,TAFEL.width-8,40);g.restore();
 var e=(ST.g-P.E.bonk)*ST.s,j,a;if(e>=0&&ST.g<P.E.wuff+.6)for(j=0;j<4;j++){a=e*5+j*1.571;g.fillStyle=O;g.fillRect(S.x+Math.cos(a)*24-2.5,S.y-17+Math.sin(a)*5-.5,5,2);g.fillRect(S.x+Math.cos(a)*24-1,S.y-17+Math.sin(a)*5-2,2,5);g.fillStyle='#ffdf6a';g.fillRect(S.x+Math.cos(a)*24-2,S.y-17+Math.sin(a)*5,4,1);g.fillRect(S.x+Math.cos(a)*24-.5,S.y-17+Math.sin(a)*5-1.5,1,4)}}
// Was die Tiere gerade sagen: null oder [Text, Rest in Schlägen, 'hund'|'specht'|'T', keine Zeile im Weg (dann darf es in die Sprechblase)]
function ruf(g){if(!P)return null;g=g==null?ST.g:g;var i=P.bis(P.WORTE,g),w=P.WORTE[i-1];if(!w||g>=w[1])return null;return[w[2],w[1]-g,/^(Kix|Knock, knock\.|Tok|Trr)/i.test(w[2])?'specht':/^YEE/.test(w[2])?'T':'hund',g<0||g>=P.E.duell&&g<P.E.letzter||g>=P.E.bonk]}
root.L4BARDEPOLESWING={laden:laden,fuehre:fuehre,ende:ende,weg:weg,ruf:ruf,oben:{x:889,y:1359},rein:REIN,_zeit:function(t){ZEIT=t;if(t!=null)nach();return ZEIT},
 lage:function(){return{da:AN,bereit:!!DAT,g:ST.g,specht:V.da?V.r:null,sx:V.x,sy:V.y,hund:H.da?H.r:null,hn:H.n,hx:H.x,hy:H.y,hz:H.z,hfy:H.fy,schild:S.art,schildBild:S.k,wx:S.x,wy:S.y,tullius:EA[0],nummer:EA[1],nachher:ENDE!=null,pfahl:JETZTBILD?'anders':'gewohnt'}}};
})(typeof self!=='undefined'?self:globalThis);
