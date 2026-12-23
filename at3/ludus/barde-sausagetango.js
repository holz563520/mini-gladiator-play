// WAS DIE DATEI TUT: Die Szene zum Lied „Tango for One Sausage“ der Skeleton Crew (BARDE_FAHRPLAN.md): Eine Wurst liegt im Helm, ein eingebildeter Barsoi und ein Pfau tanzen um sie, Dormius isst sie im Schlaf und bekommt dafür einen Biss in den Hintern. self.L4BARDETANGO.
// Geladen erst, wenn das Lied „sausagetango“ dran ist; barde/auftritt.js führt sie. Alles hängt an Zeile und Schlag des Lieds, nie an festen Sekunden: aus der Stelle im Lied folgt das ganze Bild (reine Rechnung, auch in Node),
// darum stimmt es auch nach einer Unterbrechung, ab einer Zeile im Lieder-Editor und bei jedem Tempo.
// · fuehre({t, z0, bpm}) je Bild: t = Zeit im Lied in s, z0 = Anfang jeder Zeile in s. ende() und weg() = alles weg, das Nachthemd ist wieder heil.
// · Maul und Schnabel folgen HUND, PFAU und GLUCK (Zeile, Schlag), denselben Zahlen wie im Ton (barde/melodien.json, geprüft in tests/at3-sausagetango.cjs).
// · Tullius, Gluttonius und Dormius sind die Originalfiguren und fragen über szene(f) nach ihrem Bild. Tullius nimmt den Bogen barde-vogel-tullius.png, Gluttonius und Dormius eigene aus demselben Figurenzeichner. Dormius trägt hier nur das Nachthemd, Harfe und Decke lehnen solange hinter Gluttonius.
// · Hund: Zeichnung aus hund.js (Barsoi). Bögen und Lagen (barde-sausagetango*.png, .json) erzeugt tools/bd-sausagetango-bild.cjs.
// · Drunter und drüber über fy: Beim Umkreisen geht es hinter dem Helm (1511) vorbei und davor herum, das Rad steht einmal vor allen und einmal hinter Tullius und dem Pfahl (1489), der Hund hängt vor Dormius.
// · Leistung: je Bild höchstens zwei drawImage mehr (Hund, Pfau). Wurst und Harfe sind in die vorhandenen Bilder von Helm und Pfahl gelegt, alles Kleine (Z, Herzen, Krümel, Fetzen) sind kleine Rechtecke und Flächen.
// Nichts im Spielstand. Notausschalter ?bdtango=0 (dann singen sie ohne Tiere), ?bd=0.
(function(root){
'use strict';
var ZEILEN=10,HELM={x:869,y:1511},D0={x:904,y:1483},DV={x:890,y:1499},POPO={x:10.5,y:-22.5},MITTE={x:864,y:1513.5,rx:28,ry:10};
// Tierstimmen, dieselben Zahlen wie in melodien.json: [Zeile, von, bis] · [Zeile, Schlag] · [Zeile, Schlag]
var HUND=[[-1,-10,-7.6],[0,6.2,9.3],[2,6.2,9.4],[4,0,3.7],[4,4,7.6],[5,0,3.7],[5,4,7.8],[6,6.3,8.9],[8,6.4,9.8]],PFAU=[[-1,-6],[-1,-5],[1,7],[3,3],[3,7],[4,0],[4,3],[4,7],[5,0],[5,3],[5,4],[5,7],[7,7],[8,3],[8,7],[8,9],[8,24.5],[8,37],[9,7]],GLUCK=[[-1,-2.6],[1,7.6],[3,7.6],[6,3.5],[7,7.6],[8,34.5],[8,35.6],[9,5.4]];
// Schläge der Zeile 8 nach dem Gesang, wie „ablauf“ in barde/stil/sausagetango.js
var POSE=10,GEHT=10.9,DA_=13.9,GRIFF=14.4,HAT=15.3,KAU=[16,16.9,17.8],SCHLUCK=18.6,BLICK=19.6,BISS=24,DREH=[28,31.2],DREHT=1.4,RISS=33,WACH=37.8,HEIM=5.9;
var T9=104;      // g = Schlag seit der ersten Zeile; Zeile 8 beginnt bei 64 und ist 40 Schläge lang
function klemm(u){return u<0?0:u>1?1:u}
function weich(u){u=klemm(u);return u*u*(3-2*u)}
function misch(a,b,u){return a+(b-a)*u}
// Stelle im Lied: Z.k = Zeile (−1 Vorspiel, 10 = danach), Z.b = Schlag darin (im Vorspiel negativ bis 0), Z.g = Schlag insgesamt, Z.s = Sekunden je Schlag
function stelle(t,z0,bpm,Z){var s=60/bpm,k=-1;while(k+1<z0.length&&t>=z0[k+1]-1e-4)k++;Z.s=s;Z.t=t;if(k<0){Z.k=-1;Z.b=(t-z0[0])/s;Z.g=Z.b}else{Z.k=k;Z.b=(t-z0[k])/s;Z.g=(k<9?k*8:T9)+Z.b;if(k===ZEILEN-1&&Z.b>=8){Z.k=ZEILEN;Z.b-=8}}return Z}
function g0(k){return k<0?0:k<9?k*8:T9}
// Tangoschritt: lang, lang, kurz, kurz, lang; dazwischen steht er. g ab einer geraden Acht → gegangene Achtel (0, 1, 2 …)
var SCHRITT=[0,2,4,5,6];
function schritte(g){if(g<0)return 0;var a=Math.floor(g/8),b=g-a*8,s=a*5,i;for(i=0;i<5;i++)s+=weich((b-SCHRITT[i])/(i===2||i===3?.6:.9));return s/5}
function geht(g){if(g<0)return false;var b=g%8,i;for(i=0;i<5;i++)if(b>=SCHRITT[i]&&b<SCHRITT[i]+(i===2||i===3?.6:.9))return true;return false}
function kreis(w,V){V.x=MITTE.x+MITTE.rx*Math.cos(w);V.y=MITTE.y+MITTE.ry*Math.sin(w);return V}
function seufzt(g){for(var i=0;i<HUND.length;i++){var h=HUND[i],a=g0(h[0]);if(g>=a+h[1]&&g<a+h[2])return(g-a-h[1])/(h[2]-h[1])}return-1}
function schreit(g){for(var i=0;i<PFAU.length;i++){var u=g-g0(PFAU[i][0])-PFAU[i][1];if(u>=-1e-6&&u<.62)return u<.42?1:.5}return 0}
function gluckst(g){for(var i=0;i<GLUCK.length;i++){var u=g-g0(GLUCK[i][0])-GLUCK[i][1];if(u>=0&&u<.8)return 1+Math.floor(u*5)%2}return 0}
// ── Drehung von Dormius ── 0 = Blick nach rechts (Hintern links), 1 = Blick nach links
function drehung(b){return weich((b-DREH[0])/DREHT)-weich((b-DREH[1])/DREHT)}
function popo(b,V){var q=drehung(b);V.x=DV.x-POPO.x*Math.cos(Math.PI*q);V.y=DV.y+POPO.y;V.q=q;return V}
// ── Der Hund ── V = {da, x, y, fy, r Reihe, n Bild, li, a Deckkraft, m Maul in der Welt, fetzen}
var A={x:0,y:0},ORTR={x:886,y:1526},TANZ={x:853,y:1532},DIP={x:848,y:1540};
function hund(Z,P,V){var g=Z.g,k=Z.k,b=Z.b,u,w,q,s,lauf=false,weg=0;V.da=true;V.a=1;V.li=false;V.fetzen=false;V.r='stehen';V.n=0;
 if(k<0){u=klemm((b+12)/8);V.x=misch(742,MITTE.x-MITTE.rx,u);V.y=1513.5;V.a=klemm((b+12)*1.2);lauf=u<1;weg=V.x;if(b>-3.6){V.n=b>-2.2?1:0}}
 else if(k<4){s=schritte(g);w=Math.PI+s*Math.PI*.75;kreis(w,A);V.x=A.x;V.y=A.y;lauf=geht(g);weg=s*66;V.li=Math.sin(w)>.02;if(g>=30.9){u=weich((g-30.9)/1.1);V.x=misch(A.x,ORTR.x,u);V.y=misch(A.y,ORTR.y,u);V.li=true;lauf=u<1;weg+=u*13}}
 else if(k<6){V.x=ORTR.x;V.y=ORTR.y;V.li=true}
 else if(k<8){s=schritte(g-48);w=s*Math.PI/2;kreis(w,A);u=weich((g-48)/1.6);V.x=misch(ORTR.x,A.x,u);V.y=misch(ORTR.y,A.y,u);V.li=g<63.2;lauf=geht(g-48)&&s<1.999;weg=s*48}
 else if(k===8&&b<9){q=tanzSchritt(b);u=weich(b/1.2);V.x=misch(MITTE.x-MITTE.rx,TANZ.x-19,u)+q;V.y=misch(1513.5,TANZ.y,u);lauf=tanzGeht(b);weg=b*9}
 else if(k===8&&b<BISS-.62){V.x=DIP.x-9.9;V.y=DIP.y-1;V.r='tanz';V.n=b<9.45?0:b<POSE-.12?1:2;if(b<POSE){u=weich((b-9)/(POSE-9));V.x=misch(TANZ.x-19,DIP.x-9.9,u);V.y=misch(TANZ.y,DIP.y-1,u)}if(b>=BLICK){V.r='blick';V.n=Math.min(2,Math.floor((b-BLICK)/.75))}}
 else if(k===8&&b<BISS){u=(b-BISS+.62)/.62;popo(b,A);V.r='sprung';q=P.sprung[0];s=weich(u);V.x=misch(DIP.x-2,A.x-q[0],s);V.y=misch(DIP.y-3,A.y-q[1],s)-6*Math.sin(Math.PI*u);V.fy=DIP.y-1}
 else if(k===8&&b<RISS){popo(b,A);q=A.q;V.fy=DV.y+.6;V.r='haengt';V.n=Math.floor(b*2.5)%3;V.li=q>.5;
  if(q>.02&&q<.98){V.r='fliegt';V.n=q<.22||q>.78?0:q<.42||q>.58?1:2}
  else if(b<BISS+.5){V.r='fliegt';V.n=1}
  w=P[V.r][V.n];u=b>RISS-.7?(b-RISS+.7)*9:0;V.x=A.x-(V.li?-w[0]:w[0])-(V.li?-u:u);V.y=A.y-w[1]}
 else if(k===8&&b<RISS+.75){u=(b-RISS)/.75;V.x=misch(DV.x-POPO.x-28-6.5,834,weich(u));V.y=misch(1501,1508,u)-7*Math.sin(Math.PI*u);V.fy=1508;V.r='fliegt';V.n=u<.4?1:0;V.fetzen=true}
 else if(k>=8){u=(k===8?b:g-64)-RISS-.75;V.li=u>.35;V.fetzen=true;V.y=1508;V.x=834-Math.max(0,u-.5)*24;V.r=u>.5?'rennen':'stehen';V.n=u>.5?Math.floor((834-V.x)/6.2)%8:0;V.a=klemm((V.x-690)/20);if(V.a<=0)V.da=false}
 if(V.r==='stehen'&&!V.fetzen){q=seufzt(g);if(lauf){V.r=q>=0?'gehenauf':'gehen';V.n=((Math.floor(weg/2.3)%12)+12)%12}
  else if(q>=0){V.r='seufzen';V.n=Math.min(4,Math.floor(q*5))*3+(q<.06?1:q<.55?2:q<.85?1:0)}}
 if(k!==8||b<BISS-.62||b>=RISS+.75)V.fy=V.y;
 q=P[V.r]&&P[V.r][V.n];if(q){V.mx=V.x+(V.li?-q[0]:q[0]);V.my=V.y+q[1]}return V}
// Gemeinsame Schritte beim Tanz, beide gleich: −, +, −, +, 0
function tanzSchritt(b){return-6*weich((b-1.2)/.8)+14*weich((b-2.4)/.8)-14*weich((b-4)/.6)+12*weich((b-5)/.6)-6*weich((b-6.4)/.8)}
function tanzGeht(b){return b<2||b>=2.4&&b<3.2||b>=4&&b<4.6||b>=5&&b<5.6||b>=6.4&&b<7.2}
// ── Der Pfau ──
var RAD=[[32,38.2],[40,47.6],[67,71.2]],ORTL={x:842,y:1514},HINTEN={x:866,y:1480};      // RAD: Anfang und Ende in Schlägen g; aufgeklappt ist es genau auf dem Anfang
function pfau(Z,V){var g=Z.g,k=Z.k,b=Z.b,u,w,s,q,i,lauf=false,weg=0,r='',c;V.da=true;V.a=1;V.li=false;V.r='stehen';V.n=0;V.fy=0;
 if(k<0){u=klemm((b+10)/6.4);V.x=misch(984,MITTE.x+MITTE.rx,u);V.y=misch(1526,1513.5,weich(u*1.4-.4));V.a=klemm((b+10)*1.2);if(b<-10)V.da=false;lauf=u<1;weg=-V.x;V.li=true}
 else if(k<4){s=schritte(g);w=s*Math.PI*.75;kreis(w,A);V.x=A.x;V.y=A.y;lauf=geht(g);weg=s*66;V.li=Math.sin(w)>-.02&&g<30.9;if(g>=30.9){u=weich((g-30.9)/.85);V.x=misch(A.x,ORTL.x,u);V.y=misch(A.y,ORTL.y,u);lauf=g<31.7;weg+=u*8}}
 else if(k<6){u=weich((g-38.4)/1.2);V.x=misch(ORTL.x,HINTEN.x,u)-13*Math.sin(Math.PI*u);V.y=misch(ORTL.y,HINTEN.y,u);lauf=u>0&&u<1;weg=u*38;V.li=u>0&&u<.42||u>.97}
 else if(k<8){s=schritte(g-48);w=Math.PI*(1+s/2);kreis(w,A);u=weich((g-48)/2.6);V.x=misch(HINTEN.x,A.x,u)-14*Math.sin(Math.PI*u);V.y=misch(HINTEN.y,A.y,u);V.li=g<50.6||g>63.2;lauf=g<50.6||geht(g-48)&&s<1.999;weg=s*48+u*40}
 else if(k===8&&b<9){u=weich(b/1.2);V.x=misch(MITTE.x+MITTE.rx,TANZ.x+20,u)+tanzSchritt(b);V.y=misch(1513.5,TANZ.y-1,u);V.li=true;lauf=tanzGeht(b);weg=b*9}
 else if(k===8&&b<BISS-.55){u=weich((b-9)/(POSE-9));V.x=misch(TANZ.x+20,DIP.x,u);V.y=misch(TANZ.y-1,DIP.y,u);V.li=true;V.r='pose';V.n=b<9.45?0:b<POSE-.12?0:1;if(b<9.45)V.r='stehen';if(b>=BLICK+.5){V.r='blick';V.n=Math.min(2,Math.floor((b-BLICK-.5)/.75))}}
 else if(k===8&&b<RISS+.4){V.x=DIP.x;V.y=DIP.y;V.li=true;V.r='plumps';V.n=b<BISS-.15?0:b<BISS+3?1:2}
 else{u=(k===8?b:g-64)-RISS-.4;V.x=DIP.x;V.y=DIP.y;V.li=u<.5?true:u<1.6?false:true;s=Math.max(0,u-2.4);V.x-=s*10.5;V.y-=weich(s/3)*22;if(s>0){V.r='stolz';V.n=Math.floor(s*10.5/2.6)%6}else V.n=2;V.a=klemm((V.x-722)/20);if(V.a<=0)V.da=false}
 for(i=0;i<RAD.length;i++){c=RAD[i];if(g>=c[0]-.28&&g<c[0]){r='auf';V.n=Math.min(2,Math.floor((g-c[0]+.28)/.0934))}else if(g>=c[0]&&g<c[0]+.3){r='auf';V.n=3}else if(g>=c[0]&&g<c[1])r='rad';else if(g>=c[1]&&g<c[1]+.36){r='auf';V.n=2-Math.min(2,Math.floor((g-c[1])/.12))}}
 q=schreit(g);
 if(r==='auf')V.r=r;
 else if(r){w=Math.floor(g*2)%2;if(q){V.r='rad';V.n=(q>.7?4:2)+w}else if(lauf){V.r='radgehen';V.n=((Math.floor(weg/2.6)%6)+6)%6}else{V.r='rad';V.n=w}}
 else if(V.r==='stehen'||V.r==='stolz'){if(q&&V.da){V.r='schrei';V.n=q>.7?1:0}else if(lauf){V.r='gehen';V.n=((Math.floor(weg/2.6)%6)+6)%6}else if(i=gluckst(g)){V.r='glucksen';V.n=i-1}else if(V.r==='stehen'&&!V.n)V.n=((Math.floor(g)%2)+2)%2}
 V.fy=V.y;return V}
// ── Dormius ── E = [Reihe, Nummer], S.dx, S.dy = neben seinem Platz
function dormius(Z,m,E,S){var k=Z.k,b=Z.b,x,y,u,q;S.dx=S.dy=S.boden=0;E[0]='leier';
 if(k<8||k===8&&b<GEHT){q=((b%2)+2)%2;if(k<0&&b>-3.6||k===8&&b>POSE+.1)q=.5;E[1]=(q<.35?1:q<1?2:q<1.5?3:0)*3+m;return E}
 x=DV.x;y=DV.y;
 if(k===8){
  if(b<DA_){u=klemm((b-GEHT)/(DA_-GEHT));x=misch(D0.x,DV.x,u);y=misch(D0.y,DV.y,u);E[0]='wandeln';E[1]=Math.floor((b-GEHT)/.32)%4}
  else if(b<HAT+.3){E[0]='buecken';E[1]=b<GRIFF?0:b<HAT-.25?1:2}
  else if(b<BLICK-.5){E[0]='essen';E[1]=b<KAU[0]+.45?0:b<KAU[1]?1:b<SCHLUCK?2+Math.floor((b-KAU[1])/.225)%2:4}
  else if(b<BLICK-.05){E[0]='quer';E[1]=b<BLICK-.27?0:1}
  else if(b<BISS){E[0]='rechts';E[1]=atem(Z)}
  else if(b<BISS+.55){E[0]='ruck';E[1]=0}
  else if(b<RISS){q=drehung(b);if(q>.35&&q<.65){E[0]='quer';E[1]=q<.5?1:0}else{E[0]=q<.5?'rechts':'links';E[1]=atem(Z)}}
  else if(b<WACH){E[0]='wund';E[1]=atem(Z)}
  else{E[0]='wach';E[1]=b<WACH+.8?1:0}
 }else if(k===9&&b<HEIM){E[0]='wach';E[1]=m}
 else{u=k>9?1:klemm((b-HEIM)/(8-HEIM));x=misch(DV.x,D0.x,u);y=misch(DV.y,D0.y,u);E[0]=u<1?'heim':'wach';E[1]=u<1?Math.floor((b-HEIM)/.32)%4:0}
 S.dx=Math.round((x-D0.x)*2)/2;S.dy=Math.round((y-D0.y)*2)/2;S.boden=S.dy;return E}
function atem(Z){return[0,1,2,1][Math.floor(((Z.g%4)+4)%4)]}
function gluttonius(Z,m,E){var k=Z.k,b=Z.b;if(k===6){if(b<4){E[0]='herz';E[1]=m}else{E[0]='flehen';E[1]=(Math.floor(b/2)%2)*3+m}return true}
 if(k===7){if(b<6.6){E[0]='flehen';E[1]=(Math.floor(b/2)%2)*3+m}else{E[0]='herz';E[1]=m}return true}
 if(k===8&&(b>=KAU[0]&&b<BLICK||b>=BISS&&b<BISS+3||b>=RISS&&b<RISS+2)){E[0]='entsetzt';E[1]=0;return true}return false}
// Bild im Bogen barde-vogel-tullius: m Mundbild, h Schlagbild. false = wie gewohnt
function tullius(Z,m,h,E){var k=Z.k,b=Z.b;
 if((k===1||k===3)&&b>=4||k===8&&b>=4&&b<11.5){E[0]='geste';E[1]=(b>=(k===8?POSE-.05:6)?3:0)+m;return true}
 if(k<4&&k>=0||k===4||k===5||k===8&&b<4){E[0]='hymne';E[1]=h*3+m;return true}
 if(k===8&&b>=BISS&&b<BISS+3.2){E[0]='maul';E[1]=b<BISS+.2?1:b<BISS+2.4?3:1;return true}return false}
function wurstDa(Z){return Z.k<8||Z.k===8&&Z.b<HAT-.25}
var REIN={stelle:stelle,hund:hund,pfau:pfau,dormius:dormius,gluttonius:gluttonius,tullius:tullius,wurstDa:wurstDa,popo:popo,drehung:drehung,schritte:schritte,HUND:HUND,PFAU:PFAU,GLUCK:GLUCK,RAD:RAD,HELM:HELM,D0:D0,DV:DV,BISS:BISS,RISS:RISS,POSE:POSE,HAT:HAT,KAU:KAU,SCHLUCK:SCHLUCK,BLICK:BLICK,DREH:DREH,ZEILEN:ZEILEN};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var L4=root.L4,D=root.document;if(!L4||root.L4BARDETANGO||/[?&](bd|bdtango)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var S=D.currentScript&&D.currentScript.src||'',HIER=S.replace(/[^/?#]*([?#].*)?$/,''),Q=(S.match(/\?v=[^&#]+/)||[''])[0],O='#22150c',LAD=null,B=null,TU=null,HARFE=null,MAUL={};
var AN=false,ST={k:-1,b:-12,g:-12,s:.5,t:0},H={},P={},F={},EE=['',0],SD=null,SG=null,FIG=null,ALTF=null,HELMB=null,HELMX=null,PFAHL=null,PFAHLB=null,KNIE=null;
function hol(n){return root.fetch(HIER+n+Q).then(function(r){if(!r.ok)throw new Error(n+' '+r.status);return r.json()})}
function blatt(n){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){var c=L4._leinwand(i.width,i.height);c.getContext('2d').drawImage(i,0,0);ok(c)};i.onerror=function(){no(new Error(n))};i.src=HIER+n+Q})}
function laden(){return LAD||(LAD=Promise.all([hol('barde-sausagetango.json'),hol('barde-vogel.json'),hol('barde-haende.json'),blatt('barde-sausagetango-hund.png'),blatt('barde-sausagetango-pfau.png'),blatt('barde-sausagetango-dormius.png'),blatt('barde-sausagetango-gluttonius.png'),blatt('barde-vogel-tullius.png'),blatt('barde-haende-ablage.png')]).then(function(a){
 B=a[0];B.hund.bogen=a[3];B.pfau.bogen=a[4];B.dormius.bogen=a[5];B.gluttonius.bogen=a[6];SD=B.dormius;SG=B.gluttonius;TU=a[1].tullius;TU.bogen=a[7];HARFE={img:a[8],r:a[2].ablage.D};
 for(var k in B.hund.col)if(k!=='n')MAUL[k]=B.hund.p.slice(B.hund.col[k][0],B.hund.col[k][0]+B.hund.col[k][1]).map(function(p){return p.m});if(!AN){k=pfahlBild();if(k&&k.img)pfahlBauen(k);if(root.L4BARDE.topfBild)helmBauen(root.L4BARDE.topfBild)}return true}).catch(function(e){LAD=null;if(root.console)console.warn('BD Tango:',e);return false}))}
// ── Umbauen und zurückbauen ──
function figur(id){var L=L4.figuren(),i;for(i=0;i<L.length;i++)if(L[i].id===id)return L[i];return null}
function aufbauen(){var T=root.L4BARDETRIO;AN=true;root.L4BARDE.szene(function(E,m,h){if(!tullius(ST,m,h,EE))return null;E[0]=EE[0];E[1]=EE[1];E[2]=0;return TU});
 if(!T)return;T.G.szene(function(E,m){return gluttonius(ST,m,E)?SG:null});T.D.szene(function(E,m){dormius(ST,m,E,SD);return SD});
 FIG=figur('bd11-dormius');if(FIG){ALTF=[FIG.fy,FIG.bw,FIG.bh,FIG.unten];FIG.bw=62;FIG.bh=84;FIG.unten=26}pfahl(true)}
function abbauen(){var T=root.L4BARDETRIO;AN=false;root.L4BARDE.szene(null);if(T){T.G.szene(null);T.D.szene(null);tuch(false)}if(FIG&&ALTF){FIG.fy=ALTF[0];FIG.bw=ALTF[1];FIG.bh=ALTF[2];FIG.unten=ALTF[3]}FIG=ALTF=null;pfahl(false);helm(false);
 ['bd-tango-hund','bd-tango-pfau','bd-tango-klein'].forEach(function(i){if(F[i]){L4.entferne(i);F[i]=null}});L4.neuZeichnen()}
var TUCHWEG=false;function tuch(weg){if(TUCHWEG===weg)return;TUCHWEG=weg;var T=root.L4BARDETRIO;if(T&&T._tuch)T._tuch(weg?{drehleier:true}:{})}
function neuesBild(b,img){b.img=img;b._zi=null;b._zq=null;L4.neuStelle({x:b.x-2,y:b.y-10,w:b.w+4,h:b.h+12})}
// Harfe samt Decke lehnt hinter Gluttonius: in eine Kopie des Pfahlbilds gelegt, damit kein weiteres Bild dazukommt
function pfahl(an){if(!an){if(PFAHL&&PFAHL.img===PFAHLB)neuesBild(PFAHL,PFAHL._tango);if(PFAHL)delete PFAHL._tango;PFAHL=PFAHLB=null;return}
 PFAHL=pfahlBild();if(!PFAHL||!PFAHL.img)return;var b=PFAHL,c=pfahlBauen(b);b._tango=b.img;PFAHLB=c;neuesBild(b,c)}
function pfahlBild(){var B=L4.bilder(),i;for(i=0;i<B.length;i++)if(B[i].id==='bd3-pfahl')return B[i];return null}
var PFAHLV=null,HELMV=null;      // schon beim Laden zusammengesetzt: [Vorlage, Bild]
function pfahlBauen(b){if(PFAHLV&&PFAHLV[0]===b.img)return PFAHLV[1];var c=L4._leinwand(b.w*2,b.h*2),g=c.getContext('2d'),r=HARFE.r,x=(923-b.x)*2-r[2]/2,y=(1483-b.y)*2-r[3];g.imageSmoothingEnabled=false;
 g.drawImage(HARFE.img,r[0],r[1],r[2],r[3],x,y,r[2],r[3]);g.save();g.translate(x+r[2]/2,y+4);[[-13,0,26,22,O],[-11,1,22,19,'#6f6757'],[-11,1,22,3,'#8a816d'],[-6,9,5,5,'#8a5f45'],[4,14,4,4,'#4c463b']].forEach(function(q){g.fillStyle=q[4];g.fillRect(q[0],q[1],q[2],q[3])});for(var i=0;i<6;i++){g.fillStyle='#6f6757';g.fillRect(-11+i*4,20,2,4+i*3%4)}g.restore();
 g.drawImage(b.img,0,0,b.w*2,b.h*2);PFAHLV=[b.img,c];return c}
// Die Wurst liegt im Helm: hinter dem vorderen Rand, oben schaut sie heraus. Fällt eine Münze hinein, bleibt sie liegen
function helm(an){var t=root.L4BARDE.topfBild;if(!t)return;if(HELMX&&t.img!==HELMX){HELMB=null;t.y+=HOCH;t.h-=HOCH;HELMX=null}
 if(!an){if(HELMX){t.y+=HOCH;t.h-=HOCH;neuesBild(t,HELMB)}HELMB=HELMX=null;return}if(HELMX)return;HELMX=helmBauen(t);HELMB=t.img;t.y-=HOCH;t.h+=HOCH;neuesBild(t,HELMX)}
function helmBauen(t){if(HELMV&&HELMV[0]===t.img)return HELMV[1];var c=L4._leinwand(t.w*2,(t.h+HOCH)*2),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.scale(2,2);g.drawImage(t.img,0,HOCH,t.w,t.h);g.save();g.beginPath();g.rect(0,0,t.w,HOCH+5.4);g.clip();g.translate(0,HOCH);g.lineCap='round';
 [[7,O,0],[5.2,'#a8432c',0],[1.5,'#e08a5e',-1.3],[1,'#7e2d1e',1.7]].forEach(function(q){g.lineWidth=q[0];g.strokeStyle=q[1];g.beginPath();g.moveTo(5.5,5+q[2]);g.quadraticCurveTo(12,3.6+q[2],19.4,-3.4+q[2]);g.stroke()});g.fillStyle=O;g.fillRect(20.6,-6.6,1.6,1.6);g.fillRect(21.6,-7.6,1.2,1.2);g.restore();HELMV=[t.img,c];return c}
var HOCH=8;
// Figuren gibt es nur, solange sie etwas zeigen. Der Kasten liegt eng um das, was sie malen (daraus folgt, was neu gezeichnet wird)
function zeig(id,an,name,male){if(an&&!F[id])F[id]=L4.figur({id:id,name:name,x:0,y:0,fy:0,bw:1,bh:1,unten:1,male:male});if(!an&&F[id]){L4.entferne(id);F[id]=null}return F[id]}
function kasten(f,x,y,fy,bw,hoch,tief){f.x=x;f.y=f.fy=fy;f.bw=bw;f.bh=fy-y+hoch;f.unten=Math.max(1,y+tief-fy)}
function fuehre(o){if(!B)return;stelle(o.t,o.z0,o.bpm,ST);if(!AN)aufbauen();
 var w=wurstDa(ST);tuch(ST.k<8||ST.k===8&&ST.b<GEHT);if(w||HELMX)helm(w);
 if(FIG){dormius(ST,0,EE,SD);FIG.fy=D0.y+SD.dy}
 hund(ST,MAUL,H);pfau(ST,P);var f=zeig('bd-tango-hund',H.da,'A conceited borzoi',maleHund);if(f)kasten(f,H.x,H.y,H.fy,B.hund.ax+4,B.hund.ay+2,B.hund.fh-B.hund.ay+4);
 f=zeig('bd-tango-pfau',P.da,'An offended peacock',malePfau);if(f)kasten(f,P.x,P.y,P.fy,B.pfau.ax+2,B.pfau.ay+2,B.pfau.fh-B.pfau.ay+2);
 f=zeig('bd-tango-klein',kleinDa(),'Tango',maleKlein);if(f)kasten(f,880,1500,1541,44,78,42)}
function weg(){if(AN)abbauen()}
// ── Malen ──
function zelle(g,d,V){var i=d.col[V.r][0]+V.n,s=d.sk,q=d.p[i].q,w=q[2],h=q[3],ax=d.ax-q[0],ay=d.ay-q[1],qx=((i%d.spalten)*d.fw+q[0])*s,qy=(Math.floor(i/d.spalten)*d.fh+q[1])*s,x=Math.round(V.x*2)/2,y=Math.round(V.y*2)/2;if(V.a<1)g.globalAlpha=V.a;
 if(V.li){g.save();g.translate(x,y);g.scale(-1,1);g.drawImage(d.bogen,qx,qy,w*s,h*s,-ax,-ay,w,h);g.restore()}else g.drawImage(d.bogen,qx,qy,w*s,h*s,x-ax,y-ay,w,h);if(V.a<1)g.globalAlpha=1}
function flaeche(g,L,f){g.fillStyle=f;g.beginPath();for(var i=0;i<L.length;i+=2)g[i?'lineTo':'moveTo'](L[i],L[i+1]);g.closePath();g.fill()}
function maleHund(g){zelle(g,B.hund,H);var x=H.mx,y=H.my,r=H.li?1:-1,f;
 if(H.fetzen){f=Math.sin(ST.g*5)*1.6;var v=H.r==='rennen'?1:0,d=[x+r*-1.5,y-1.5,x+r*3,y-1,x+r*(4+5*v),y+5-2*v+f,x+r*(3+8*v),y+11-5*v+f,x+r*(0+6*v),y+9-3*v+f,x+r*(-2+4*v),y+12-5*v+f,x+r*(-3.5),y+4];if(H.a<1)g.globalAlpha=H.a;g.lineJoin='round';g.lineWidth=1.6;g.strokeStyle=O;g.beginPath();for(f=0;f<d.length;f+=2)g[f?'lineTo':'moveTo'](d[f],d[f+1]);g.closePath();g.stroke();flaeche(g,d,'#d5cbb0');g.fillStyle='#b8924e';g.fillRect(x+r*(1+2*v),y+2,1.2,1.2);g.fillRect(x+r*(1+5*v),y+6-v,1.2,1.2);g.globalAlpha=1}
 else if(ST.k===8&&ST.b>RISS-.7&&ST.b<RISS){popo(ST.b,A);flaeche(g,[A.x+1,A.y-3,H.mx,H.my-1.6,H.mx,H.my+1.6,A.x+1,A.y+4],'#d5cbb0');g.fillStyle=O;g.fillRect(Math.min(A.x,H.mx),A.y-3,Math.abs(A.x-H.mx),.6)}}
function malePfau(g){zelle(g,B.pfau,P)}
var ZET=[0,0,5,3,1,1,2,2,1,1,3,1,0,4,5];
function zett(g,x,y,q){for(var o=0;o<2;o++){var e=o?0:.5;g.fillStyle=o?'#f3ead0':O;for(var i=0;i<ZET.length;i+=3)g.fillRect(x+ZET[i]*q-e,y+ZET[i+1]*q-e,ZET[i+2]*q+2*e,q+2*e)}}
function herz(g,x,y){for(var o=0;o<2;o++){var e=o?0:.8;g.fillStyle=o?'#d8455a':O;g.fillRect(x-e,y-e,2+2*e,2+2*e);g.fillRect(x+3-e,y-e,2+2*e,2+2*e);g.fillRect(x-e,y+1-e,5+2*e,1.6+2*e);g.fillRect(x+1-e,y+2.6-e,3+2*e,1+2*e);g.fillRect(x+2-e,y+3.6-e,1+2*e,1+2*e)}g.fillStyle='#ffb3b8';g.fillRect(x+.5,y+.4,1,1)}
function schlaeft(){var k=ST.k,b=ST.b;return k===-1||k<4&&k>=0||k===6||k===7||k===8&&b<WACH&&!(b>=HAT&&b<BLICK)}
function kleinDa(){return schlaeft()||ST.k===8&&ST.b<RISS+3}
function maleKlein(g){var k=ST.k,b=ST.b,i,u,x,y,q;
 if(schlaeft()){dormius(ST,0,EE,SD);x=D0.x+SD.dx-2;y=D0.y+SD.dy-54;q=EE[0]==='links'||EE[0]==='wandeln'?-1:1;for(i=0;i<2;i++){u=((ST.g/5+i/2)%1+1)%1;g.globalAlpha=u<.15?u/.15:u>.7?(1-u)/.3:1;zett(g,x+q*(4+u*8)+Math.sin(u*7)*1.5,y-u*17,.7+u*.5)}g.globalAlpha=1}
 if(k===6||k===7)for(i=0;i<3;i++){u=((ST.g/4+i/3)%1+1)%1;g.globalAlpha=u<.1?u*10:u>.75?(1-u)*4:1;herz(g,misch(900,870,u)-2,misch(1462,1488,u)-14*Math.sin(Math.PI*u)-2)}
 if(k===8){
  for(i=0;i<KAU.length;i++)if(b>=KAU[i]&&b<KAU[i]+1.1){u=(b-KAU[i])/1.1;for(q=0;q<4;q++){g.fillStyle=q%2?'#a8432c':'#e08a5e';g.fillRect(DV.x-4-q*2.2-u*4*(q%3),DV.y-43+q%2*2+u*u*40,1.4,1.4)}}
  if(b>=BISS&&b<BISS+.8){popo(b,A);u=(b-BISS)/.8;for(i=0;i<8;i++){q=i*.785+.3;for(x=0;x<2;x++){g.fillStyle=x?'#fff3c4':O;y=6+u*9;g.fillRect(A.x+Math.cos(q)*y-(x?.8:1.4),A.y+Math.sin(q)*y-(x?.8:1.4),x?1.6*(1-u)+.6:2.8*(1-u)+.8,x?1.6*(1-u)+.6:2.8*(1-u)+.8)}}}
  if(b>=RISS&&b<RISS+3){u=(b-RISS)/3;g.globalAlpha=klemm((1-u)*3);for(i=0;i<9;i++){g.fillStyle=i%3?'#d5cbb0':'#a89c7c';g.fillRect(DV.x-POPO.x-4-i%4*3-u*8*(i%3)+Math.sin(u*9+i)*2,DV.y+POPO.y-5+i%5*2-10*Math.sin(Math.PI*Math.min(1,u*2.2))*.5+u*u*24,2,1)}g.globalAlpha=1}}
 g.globalAlpha=1}
root.L4BARDETANGO={laden:laden,fuehre:fuehre,ende:weg,weg:weg,rein:REIN,maul:MAUL,_zeit:function(t){return t},
 lage:function(){return{da:AN,bereit:!!B,zeile:ST.k,schlag:ST.b,g:ST.g,hund:AN&&H.da?H.r:null,hundBild:H.n,hx:H.x,hy:H.y,hfy:H.fy,hli:H.li,mx:H.mx,my:H.my,fetzen:!!H.fetzen,pfau:AN&&P.da?P.r:null,pfauBild:P.n,px:P.x,py:P.y,pfy:P.fy,wurst:!!HELMX,dormius:AN?dormius(ST,0,EE,SD||{})[0]:null,nummer:EE[1],dfy:FIG?FIG.fy:null}}};
})(typeof self!=='undefined'?self:globalThis);
