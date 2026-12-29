'use strict';
// WAS DIE DATEI TUT: Zeichnet den getragenen Gürtel (GUERTEL_FAHRPLAN.md, GU2) auf die Figur und als Warenbild: M.beltArt. 21 Grundgürtel, drei Materialien × sieben Güten.
// =====================================================================================================
// · draw(rect, item, o) → true, wenn gemalt; false = arena.js malt das braune Band wie immer. o: {ctx, back, t, zustand, schwung} und freiwillig neigung, hub, boden, beine, phase, geht, atem, still, wer.
// · Koordinaten wie in arena.js im Rumpf: Band y −35 bis −27, Behang bis y −12, x −15 bis 15, Boden = Weltpunkt y 0.
// · Teile: 'band' (starr), 'behang' 0–2 (Riemen, Schnüre, Stoff: hängen am Bandrand, fallen nach unten, schwingen), 'platte' 0/1 (Hüftplatten: folgen dem linken/rechten Oberschenkel, höchstens 20 Grad).
//   Alles wird je Gürtel einmal vorgemalt und gemerkt. Im Bild sind es höchstens vier Kopien, meistens eine (wiederkehrende Haltungen werden als Ganzes gemerkt); ferne Figuren und große Schlachten nehmen ein einziges stilles Bild.
// · Boden: Jedes hängende Teil sucht sich den Winkel, bei dem seine Spitze über dem Boden bleibt. Beim Knien knickt es so auf dem Oberschenkel um, beim Liegen fällt es zur Seite auf den Boden.
// · Schwingen: gedämpftes Pendel, angestoßen von Schrittphase und Schlag der Figur, höchstens 2 Bildpunkte. Kein eigener Zeitgeber, kein Spielzufall, nichts im Spielstand.
// · Modelle NB001–NB027 (GU6 bis GU8): AT3ARSENALBILD.neu('nb001', {guertel(z, q, back)}) mit demselben Pinsel z: z.r(x,y,b,h,farbe), z.f (Farben), z.teil(name, nr, anschlag), dazu z.p (Werkzeuge unten).
//   Fehlt die Zeichnung noch, steht dort der Grundgürtel derselben Güte. Freiwillig: deckt:true = voller Schurz, die steifen Stoffstreifen der Tunika fallen weg.
//   Bewegte Modelle (Turnierpreise): bilder:n und lebt(t, o) → Bildnummer 0 bis n−1; guertel malt je nach z.bild. Jedes Bild wird einmal vorgemalt, im Kampf bleibt es bei denselben wenigen Kopien. Bild 0 = Ruhe (Warenbild, Nahaufnahme, große Schlachten).
// · Schaden (GU5): zustand unter 0,6 = Riss im Band, unter 0,3 zweiter Riss und ein Riemen oder eine Hüftplatte abgerissen; o.durch = beim Ausweiden durchtrennt, beide Enden hängen herab.
//   Wird mit vorgemalt (eigenes Bild je Stufe), kostet im Bild nichts. Nahaufnahmen: guertel-nah.js.
// Notausschalter ?gu=0: kein Gürtelbild, überall das braune Band.
(function(root){
var M=root.MG;if(!M||M.beltArt)return;
var AUS=/[?&]gu=0(?![0-9])/.test(String(root.location&&root.location.search||''));

function mix(a,b,t){var o='#';for(var i=1;i<6;i+=2){var x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);o+=('0'+Math.round(x+(y-x)*t).toString(16)).slice(-2)}return o}
function hell(c,t){return mix(c,'#ffffff',t)}
function tief(c,t){return mix(c,'#000000',t)}
function farben(L,m){var led=m==='medium'?L.leather:m==='leather'?L.metal:'#5b4230',met=m==='leather'?(L.stud||L.edge):L.metal,bes=L.trim;
 return{led:led,ledh:hell(led,.2),ledd:tief(led,.45),met:met,kan:m==='leather'?hell(met,.4):L.edge,metd:tief(met,.42),bes:bes,besh:hell(bes,.35),besd:tief(bes,.4),tuch:L.cloth,tuchd:tief(L.cloth,.4),tuchh:hell(L.cloth,.25),
  juwel:L.gem||'#c0392f',k:'#1d1814',gold:'#e3b84e',goldh:'#fff0b0',goldd:'#94692a'}}

// ── Werkzeuge (auch für die Modelle, z.p) ──
function band(z,y,h,c,o){o=o||{};z.r(-11,y-1,22,h+2,z.f.k);z.r(-10,y,20,h,c);z.r(-10,y,20,1,o.hell||hell(c,.25));z.r(-10,y+h-1,20,1,o.dunkel||tief(c,.35))}
// Riemen verteilen sich von selbst auf die drei Schwinggruppen; oben laufen sie drei Bildpunkte unter das Band, damit beim Schwingen keine Lücke entsteht
function riemen(z,n,y,l,c,ende,o){o=o||{};c=hell(c,.1);var br=o.b||2,ab=o.ab||(n>1?Math.min(4,(18-br)/(n-1)):0),x0=-((n-1)*ab+br)/2;
 for(var i=0;i<n;i++){var x=Math.round(x0+i*ab),L=l-(o.bogen?Math.round(Math.abs(i-(n-1)/2)*o.bogen):0);z.teil('behang',n===1?1:Math.min(2,Math.floor(i*3/n)),y);
  z.r(x-1,y-3,br+2,L+4,z.f.k);z.r(x,y-3,br,L+3,c);z.r(x,y-3,1,L+3,hell(c,.22));if(o.niet)for(var j=2;j<L-2;j+=3)z.r(x,y+j,br,1,o.niet);
  if(ende){z.r(x,y+L-2,br,2,ende);z.r(x,y+L-2,1,1,hell(ende,.45));if(o.spitz)z.r(x,y+L,Math.max(1,br-1),1,ende)}}
 z.teil('band')}
function schnalle(z,x,y,b,h,c,innen){z.r(x-1,y-1,b+2,h+2,z.f.k);z.r(x,y,b,h,c);z.r(x,y,b,1,hell(c,.5));z.r(x,y+h-1,b,1,tief(c,.25));if(innen)z.r(x+1,y+1,b-2,h-2,innen)}
function kreis(z,cx,cy,R,c,art){for(var j=-R;j<=R;j++){var w=Math.round(Math.sqrt((R+.4)*(R+.4)-j*j));z.r(cx-w,cy+j,2*w+1,1,art?(j<-R/3?hell(c,.3):j>R/2?tief(c,.25):c):c)}}
function scheibe(z,cx,cy,R,c,innen){kreis(z,cx,cy,R+1,z.f.k);kreis(z,cx,cy,R,c,1);if(innen){var i=Math.max(1,R-2);kreis(z,cx,cy,i,tief(innen,.3));if(i>1)kreis(z,cx,cy,i-1,innen);else z.r(cx-1,cy-1,2,2,innen);z.r(cx-i+1,cy-i+1,1,1,'#ffffff')}}
function sonne(z,cx,cy,R,c,kern){scheibe(z,cx,cy,R,c);[[0,-1],[0,1],[-1,0],[1,0]].forEach(function(p){z.r(cx+p[0]*(R-1),cy+p[1]*(R-1),1,1,hell(c,.7));z.r(cx+p[0]*(R-2),cy+p[1]*(R-2),1,1,hell(c,.55))});[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){z.r(cx+p[0]*(R-2),cy+p[1]*(R-2),1,1,tief(c,.35))});z.r(cx-2,cy-2,5,5,tief(kern,.35));z.r(cx-1,cy-2,3,5,kern);z.r(cx-2,cy-1,5,3,kern);z.r(cx-1,cy-1,1,1,hell(kern,.6))}
function nieten(z,y,ab,c,b){for(var x=-9;x<=8;x+=ab)z.r(x,y,b||1,b||1,c)}
function platten(z,y,h,b,c){for(var x=-10;x+b<=11;x+=b+1){var w=Math.min(b,10-x);z.r(x,y,w,h,c);z.r(x,y,w,1,hell(c,.4));z.r(x,y,1,h,hell(c,.2));z.r(x,y+h-1,w,1,tief(c,.35))}}
function reifen(z,n,y,h,c,kante,breit){for(var i=n-1;i>=0;i--){var w=20+i*(breit||1)*2,yy=y+i*h;z.r(-w/2-1,yy,w+2,h+2,z.f.k);z.r(-w/2,yy,w,h+1,c);z.r(-w/2,yy+h,w,1,tief(c,.35));z.r(-w/2,yy,w,1,kante)}}
function huefte(z,y,l,c,kante,d){[-12,6].forEach(function(x,i){z.teil('platte',i,y);z.r(x-1,y-1,8,l+2,z.f.k);z.r(x,y+l,6,2,z.f.k);z.r(x,y,6,l,c);z.r(x,y,6,1,kante);z.r(x,y,1,l,kante);z.r(x+5,y+1,1,l-1,tief(c,.22));z.r(x,y+l-1,6,1,kante);z.r(x+1,y+l,4,1,kante);z.r(x+3,y+2,1,l-4,tief(c,.3));z.r(x+2,y+2,1,l-4,hell(c,.25));if(d)d(x)});z.teil('band')}
// Kette im Bogen von x0 nach x1, Anfang bei y, tiefster Punkt y+tiefe: Glieder von drei Punkten, dazwischen ein dunkler Ring; die Linie bleibt auch im Steilen geschlossen
function kette(z,x0,x1,y,tiefe,c){var L=[],u,i,px=null,py=null;for(i=0;i<=120;i++){u=i/120;var X=Math.round(x0+(x1-x0)*u),Y=Math.round(y+tiefe*4*u*(1-u));if(X!==px||Y!==py){L.push([X,Y]);px=X;py=Y}}
 L.forEach(function(p){z.r(p[0]-1,p[1],3,3,z.f.k)});L.forEach(function(p,i){var m=i%4;if(m===3)z.r(p[0],p[1],1,2,tief(c,.4));else{z.r(p[0],p[1],1,2,tief(c,.12));z.r(p[0],p[1],1,1,hell(c,m===1?.4:.15))}})}
// Bild aus Textzeilen: ein Zeichen = ein Bildpunkt, F = {zeichen: farbe}, Leerzeichen und Punkt bleiben frei. rand = Farbe eines Umrisses um die ganze Form (GU8)
function karte(z,x,y,Z,F,rand){function da(i,j){var c=Z[j]&&Z[j][i];return !!c&&c!==' '&&c!=='.'}var i,j,k;
 if(rand)for(j=-1;j<=Z.length;j++)for(i=-1;i<=40;i++){k=i;while(k<=40&&!da(k,j)&&(da(k-1,j)||da(k+1,j)||da(k,j-1)||da(k,j+1)))k++;if(k>i){z.r(x+i,y+j,k-i,1,rand);i=k}}
 for(j=0;j<Z.length;j++)for(i=0;i<Z[j].length;i=k){k=i+1;if(!da(i,j))continue;while(Z[j][k]===Z[j][i])k++;z.r(x+i,y+j,k-i,1,F[Z[j][i]])}}
var P={karte:karte,kette:kette,mix:mix,hell:hell,tief:tief,band:band,riemen:riemen,schnalle:schnalle,kreis:kreis,scheibe:scheibe,sonne:sonne,nieten:nieten,platten:platten,reifen:reifen,huefte:huefte};

// ── Die 21 Grundgürtel (Entwurf: prototypes/guertel/entwurf.js), Reihenfolge = Güte 0 bis 6 ──
var G={
leather:[
function(z){var f=z.f,c='#b69a63',s='#86693c';if(!z.back)[[-4,10,0],[1,7,2]].forEach(function(e){z.teil('behang',e[2],-26);z.r(e[0]-1,-29,4,e[1]+4,f.k);z.r(e[0],-29,2,e[1]+3,c);for(var j=1;j<e[1];j+=2)z.r(e[0]+(j%4===1?1:0),-26+j,1,1,s);z.r(e[0]-1,-26+e[1],4,1,'#d9c48e');z.r(e[0]-1,-25+e[1],1,1,'#d9c48e');z.r(e[0]+2,-25+e[1],1,1,'#d9c48e')});
 z.teil('band');z.r(-11,-32,22,6,f.k);for(var x=-10;x<10;x++)for(var j=0;j<2;j++){var m=(x+20)%3;z.r(x,-31+j*2,1,2,m?c:s);if(m===1)z.r(x,-31+j*2,1,1,'#d9c48e');if(m===2)z.r(x,-30+j*2,1,1,'#9d8050')}
 if(z.back)return;z.r(-4,-33,7,7,f.k);z.r(-3,-32,5,5,c);z.r(-3,-32,5,1,'#d9c48e');z.r(-2,-30,3,1,s);z.r(-3,-28,5,1,'#9d8050');z.r(0,-32,1,2,s)},
function(z){var f=z.f;if(!z.back){riemen(z,1,-26,8,f.led,null,{b:3});z.teil('behang',1,-26);[-24,-21].forEach(function(y){z.r(0,y,1,1,f.ledd)});z.teil('band')}band(z,-31,4,f.led);nieten(z,-29,3,f.ledd);if(z.back)return;schnalle(z,-3,-32,6,6,f.met,f.ledd);z.r(-1,-30,3,1,f.kan)},
function(z){var f=z.f,x,a;if(!z.back)[[-4,6,0],[2,8,2]].forEach(function(e){z.teil('behang',e[2],-26);z.r(e[0]-1,-30,4,e[1]+5,f.k);z.r(e[0],-30,2,e[1]+4,f.led);z.r(e[0],-30,1,e[1]+4,f.ledh);z.r(e[0],-28+e[1],2,2,'#e4d6b0')});
 z.teil('band');for(x=-11;x<11;x++){var u=Math.max(-10,Math.min(9,x));a=Math.round((u+10)*.22);z.r(x,-35+a,1,6,f.k);z.r(x,-30-a,1,6,f.k)}for(x=-10;x<10;x++){a=Math.round((x+10)*.22);z.r(x,-34+a,1,4,f.led);z.r(x,-34+a,1,1,f.ledh);z.r(x,-31+a,1,1,f.ledd)}for(x=-10;x<10;x++){a=Math.round((x+10)*.22);z.r(x,-29-a,1,4,f.ledh);z.r(x,-29-a,1,1,hell(f.ledh,.3));z.r(x,-26-a,1,1,f.ledd)}
 if(z.back)return;z.r(-2,-34,5,9,f.k);z.r(-1,-33,3,7,'#e4d6b0');z.r(-1,-33,1,7,'#fff6dc');z.r(1,-32,1,6,'#b9a67c');z.r(-1,-30,3,1,f.ledd)},
function(z){var f=z.f;riemen(z,3,-26,9,f.led,f.met,{b:3,ab:5});z.teil('band');band(z,-33,7,f.led);nieten(z,-32,3,f.kan,1);nieten(z,-28,3,f.kan,1);z.r(-10,-30,20,1,f.ledd);if(!z.back){schnalle(z,-3,-33,6,7,f.met,f.ledd);z.r(-1,-30,4,1,f.kan)}},
function(z){var f=z.f;riemen(z,5,-26,8,f.led,f.bes,{ab:4});band(z,-33,7,f.led);z.r(-10,-33,20,1,f.bes);z.r(-10,-27,20,1,f.bes);for(var x=-9;x<9;x+=4){z.r(x,-31,2,1,f.ledh);z.r(x+1,-30,2,1,f.ledh);z.r(x,-29,2,1,f.ledh);z.r(x,-28,2,1,f.ledd)}if(z.back)return;
 var c=hell(f.led,.3);z.teil('behang',2,-28);z.r(5,-30,7,12,f.k);z.r(6,-29,5,10,c);z.r(6,-26,5,3,hell(c,.18));z.r(6,-24,5,1,tief(c,.35));z.r(6,-23,1,3,hell(c,.25));z.r(10,-23,1,4,tief(c,.25));z.r(8,-24,1,2,f.gold);z.teil('band');schnalle(z,-3,-34,6,9,f.bes,f.ledd);z.r(-1,-30,3,1,f.besh)},
function(z){var f=z.f;riemen(z,7,-26,11,f.led,f.bes,{ab:3,bogen:1.3,niet:f.bes});band(z,-34,8,f.led);z.r(-10,-34,20,1,f.bes);z.r(-10,-27,20,1,f.bes);z.r(-10,-31,20,1,f.besd);nieten(z,-29,4,f.besh);if(!z.back)scheibe(z,0,-31,3,f.bes,f.ledd)},
function(z){var f=z.f;riemen(z,7,-26,11,f.led,f.bes,{ab:3,spitz:1,niet:f.besd});band(z,-34,8,f.led);z.r(-10,-34,20,2,f.bes);z.r(-10,-34,20,1,f.besh);z.r(-10,-28,20,2,f.bes);z.r(-10,-27,20,1,f.besd);nieten(z,-31,3,f.besh);if(!z.back)scheibe(z,0,-31,4,f.bes,f.juwel)}],
medium:[
function(z){var f=z.f;if(!z.back){z.teil('behang',2,-27);z.r(6,-29,4,10,f.k);z.r(7,-29,2,8,f.led);z.r(7,-29,1,8,f.ledh);z.r(7,-22,2,1,f.ledd)}z.teil('band');band(z,-31,4,f.led);nieten(z,-29,4,f.ledd);if(z.back)return;scheibe(z,0,-29,5,f.met);[[-1,-34],[-4,-32],[3,-32],[-5,-29],[5,-28]].forEach(function(p){z.r(p[0],p[1],1,1,f.kan)});z.r(-2,-30,5,3,f.k);z.r(-1,-30,3,1,f.bes);z.r(3,-26,2,2,'#8a4a2c');z.r(-4,-27,1,1,'#8a4a2c')},
function(z){var f=z.f;if(!z.back)riemen(z,2,-26,6,f.led,f.met,{ab:5});band(z,-32,6,f.led);[-9,-3,4].forEach(function(x){var b=x===-3?6:5;schnalle(z,x,-32,b,6,f.met);z.r(x+1,-29,1,1,f.metd);z.r(x+b-2,-29,1,1,f.metd)})},
function(z){var f=z.f;riemen(z,4,-26,11,f.led,f.kan,{ab:5,niet:f.met,spitz:1});band(z,-31,5,f.led);platten(z,-31,5,4,f.met);for(var x=-9;x<9;x+=5){z.r(x+1,-29,1,1,f.bes)}},
function(z){var f=z.f;riemen(z,4,-25,9,f.led,f.met,{ab:5,niet:f.kan});band(z,-35,5,f.led);band(z,-30,5,f.led);nieten(z,-33,3,f.kan);platten(z,-29,3,4,f.met);if(z.back)return;schnalle(z,-6,-35,5,5,f.met,f.ledd);schnalle(z,2,-30,5,5,f.met,f.ledd);z.r(-4,-33,2,1,f.kan);z.r(4,-28,2,1,f.kan)},
function(z){var f=z.f;riemen(z,5,-26,9,f.led,f.bes,{ab:4,niet:f.kan});band(z,-35,9,f.led);platten(z,-34,3,4,f.met);for(var x=-8;x<8;x+=5){z.r(x,-30,4,3,f.met);z.r(x,-30,4,1,f.kan);z.r(x,-28,4,1,f.metd)}z.r(-10,-35,20,1,f.bes);z.r(-10,-27,20,1,f.bes);if(!z.back){schnalle(z,-2,-35,5,9,f.bes,f.led);z.r(0,-32,1,3,f.besh)}},
function(z){var f=z.f;riemen(z,5,-26,12,f.led,f.met,{ab:4,b:3,niet:f.kan,bogen:1.5});band(z,-34,8,f.led);platten(z,-33,6,4,f.met);z.r(-10,-34,20,1,f.kan);if(!z.back)sonne(z,0,-30,5,f.gold,f.bes)},
function(z){var f=z.f;riemen(z,7,-26,11,f.led,f.met,{ab:3,niet:f.bes,spitz:1});for(var x=-10;x<=9;x+=4){z.r(x-1,-37,3,4,f.k);z.r(x,-36,1,3,f.kan)}band(z,-34,8,f.met);z.r(-10,-31,20,2,f.led);nieten(z,-31,3,f.kan,2);if(!z.back)scheibe(z,0,-31,4,f.met,'#c0392f')}],
metal:[
function(z){var f=z.f;if(!z.back){z.teil('behang',2,-27);z.r(4,-30,4,11,f.k);z.r(5,-29,2,8,'#8a6a42');z.r(5,-29,1,6,'#b08c5c');z.r(5,-21,1,1,'#8a6a42');z.teil('behang',0,-27);z.r(-4,-28,1,6,'#97826a');z.r(-2,-28,1,6,'#6d5a45');z.r(-3,-22,1,1,'#97826a')}z.teil('band');band(z,-31,5,'#7c6450');for(var x=-10;x<10;x+=3)z.r(x,-30+(x&1)*2,2,1,x%2?'#a2552f':'#8d4a2c');if(z.back)return;z.r(-8,-32,5,7,f.k);z.r(-7,-31,3,5,'#97826a');z.r(-7,-31,3,1,'#b8a68c');z.r(-6,-30,1,1,f.k);z.r(-6,-28,1,1,f.k)},
function(z){var f=z.f;z.teil('behang',1,-27);z.r(-5,-29,10,11,f.k);z.r(-4,-29,8,9,f.met);z.r(-4,-29,1,9,f.kan);z.r(3,-28,1,8,tief(f.met,.2));z.r(-3,-20,6,1,f.metd);z.r(-3,-22,6,1,hell(f.met,.18));z.teil('band');band(z,-32,6,f.met,{hell:f.kan});z.r(-10,-27,20,1,f.bes);nieten(z,-30,6,f.metd,1);if(z.back)return;z.r(-2,-33,4,8,f.k);z.r(-1,-32,2,6,f.kan);z.r(-1,-30,2,1,f.metd)},
function(z){var f=z.f,c='#b98d4c';riemen(z,z.back?2:3,-25,5,'#5b4230',c,{ab:z.back?12:6});band(z,-34,9,c,{hell:'#f0cf8c'});z.r(-10,-33,20,1,'#d0a562');for(var x=-9;x<10;x+=2){z.r(x,-32,1,1,'#7b5828');z.r(x,-27,1,1,'#7b5828')}if(z.back)return;[-31,-28].forEach(function(y){z.r(-7,y-2,4,4,f.k);z.r(-6,y-1,12,3,f.k);z.r(-6,y,11,1,'#f6dfa4');z.r(-6,y-1,2,2,'#fff2c8');z.r(4,y,2,1,'#fff2c8')})},
function(z){var f=z.f;riemen(z,5,-21,6,'#5b4230',f.bes,{ab:4});reifen(z,3,-33,4,f.met,f.kan,1);if(z.back)return;z.r(0,-33,1,13,f.kan);z.r(1,-33,1,13,f.metd);[-9,8].forEach(function(x){for(var j=0;j<3;j++)z.r(x,-31+j*4,1,1,f.bes)})},
function(z){var f=z.f;reifen(z,3,-33,3,f.met,f.kan,1);z.r(-10,-33,20,1,f.bes);huefte(z,-25,10,f.met,f.bes);if(!z.back)schnalle(z,-3,-34,6,6,f.bes,f.met)},
function(z){var f=z.f,r='#8e2f2c';z.teil('behang',1,-25);z.r(-5,-27,10,16,f.k);z.r(-4,-27,8,14,r);z.r(-4,-27,2,14,'#b5483f');z.r(1,-27,1,14,'#6d2320');z.r(3,-27,1,14,'#6d2320');z.r(-4,-14,8,1,f.kan);z.r(-4,-13,8,1,f.bes);z.teil('band');reifen(z,2,-34,5,f.met,f.kan,1);huefte(z,-25,11,f.met,f.kan);if(z.back)return;sonne(z,0,-30,5,f.gold,f.bes);[-9,8].forEach(function(x){z.r(x,-31,1,1,f.bes)})},
function(z){var f=z.f;reifen(z,3,-35,4,f.met,f.kan,1);z.r(-10,-35,20,1,f.bes);huefte(z,-25,13,f.met,f.bes,function(x){z.r(x+2,-24,2,2,f.bes);z.r(x+2,-24,1,1,f.besh)});if(z.back)return;scheibe(z,0,-29,6,f.bes);kreis(z,0,-29,4,'#2f5f86');kreis(z,0,-30,3,'#3f79a8');z.r(-3,-31,3,2,'#79b06a');z.r(-2,-29,1,1,'#79b06a');z.r(1,-29,2,3,'#79b06a');z.r(1,-32,2,1,'#79b06a');z.r(-2,-26,2,1,'#5d9152');z.r(-2,-33,2,1,'#cfe6f2')}]};

// ── Vormalen: Rechtecke je Teil sammeln, einmal in ein Bild legen ──
var TEILE=['h0','h1','h2','band','p0','p1'];      // Reihenfolge = drunter nach drüber
function modell(item){if(!item.modell)return null;if(!root.AT3ARSENALBILD){if(M.modellBild)M.modellBild(item);/* GU6: lädt arsenalbild.js nach (kampfkern.js, kampffenster.js), wenn sonst kein Arsenal-Stück da ist */if(!root.AT3ARSENALBILD)return null}var B=root.AT3ARSENALBILD,d=B.eintrag(item.modell);if(!d&&B.hole)B.hole(item.modell);return d&&typeof d.guertel==='function'?d:null}
function stufe(zustand,durch){return(zustand<.3?2:zustand<.6?1:0)+(durch?4:0)}
// Schaden (GU5): S&3 = Verschleiß, S&4 = durchtrennt. Arbeitet auf den gesammelten Rechtecken, darum gilt es auch für die Modelle
function schaden(T,item,back,S){var B=T.band,led=item.material==='leather',v=S&3,s=back?-1:1;
 if(v>1){// ein Riemen oder eine Platte fehlt, ein Stumpf bleibt
  var P=T[back?'p0':'p1'],H=['h0','h1','h2'].filter(function(k){return T[k]&&T[k].r.length}),R=[];H.forEach(function(k){(T[k].m||[]).forEach(function(a,i,m){R.push([k,a,i+1<m.length?m[i+1]:T[k].r.length])})});R=R.filter(function(e){return e[2]>e[1]});
  if(P&&P.r.length)stutze(P,0,P.r.length,P.a+3);else if(R.length){var e=R[back?Math.max(0,R.length-2):Math.min(1,R.length-1)],t=T[e[0]];stutze(t,e[1],e[2],R.length>1?t.a+2:t.a+Math.ceil((t.y1-t.a)*.45))}}
 if(v&&B&&B.r.length){var y0=Math.max(B.y0,-35)+1,y1=Math.min(B.y1,-24)-1,riss=function(x,von,bis,ri){for(var y=von,j=0;y<bis;y++,j++){var X=x+[0,1,1,0,-1,0][j%6]*ri;B.r.push(X,y,1,1,'#120d0b');if(!(j%2))B.r.push(X+1,y,1,1,led?'#c79a6a':'#eef0e6')}B.r.push(x+1,von,1,1,'#120d0b')};
  riss(6*s,y0-1,v>1?y1+1:y0+Math.ceil((y1-y0)*.75),1);if(v>1)riss(-7*s,y0+Math.floor((y1-y0)*.35),y1+1,-1)}
 if(S&4&&!back)Object.keys(T).forEach(function(k){if(k[0]!=='p')trenne(T[k],k==='band')})}
function mass(t){t.x0=t.y0=99;t.x1=t.y1=-99;for(var i=0,r=t.r;i<r.length;i+=5){t.x0=Math.min(t.x0,r[i]);t.y0=Math.min(t.y0,r[i+1]);t.x1=Math.max(t.x1,r[i]+r[i+2]);t.y1=Math.max(t.y1,r[i+1]+r[i+3])}}
function stutze(t,von,bis,y){var o=[];for(var i=0,r=t.r;i<r.length;i+=5){var h=r[i+3];if(i>=von&&i<bis){if(r[i+1]>=y)continue;h=Math.min(h,y-r[i+1]+(r[i]&1))}o.push(r[i],r[i+1],r[i+2],h,r[i+4])}t.r=o;t.m=null;mass(t)}
// Schnitt neben der Mitte: vier Punkte Lücke, die Enden sinken zum Schnitt hin bis fünf Punkte ab, Schnittkante blutig
function trenne(t,band){var o=[],r=t.r,X=5,u=[];for(var i=0;i<r.length;i+=5)for(var x=r[i];x<r[i]+r[i+2];x++){var d=x<X?X-1-x:x-X;if(d<2)continue;var f=Math.max(0,1-(d-2)/9),y=r[i+1]+Math.round(5*f*f);o.push(x,y,1,r[i+3],r[i+4]);if(band&&d===2){var k=x<X?0:1;u[k]=u[k]?[x,Math.min(u[k][1],y),Math.max(u[k][2],y+r[i+3])]:[x,y,y+r[i+3]]}}
 u.forEach(function(e){if(e)for(var y=e[1]+1;y<e[2]-1;y++)o.push(e[0],y,1,1,y%3?'#7a1f1a':'#c9584a')});t.r=o;t.m=null;mass(t)}
function sammle(item,back,S,nr){var m=G[item.material]?item.material:'metal',q=Math.max(0,Math.min(6,item.q||0)),T={},akt=null;
 var z={f:farben(M.itemLook({kind:'armor',material:m,q:q}),m),back:!!back,p:P,bild:nr||0,
  teil:function(n,i,y){var k=n==='band'?'band':(n==='platte'?'p':'h')+(i||0);akt=T[k]||(T[k]={k:k,r:[],m:[],x0:99,y0:99,x1:-99,y1:-99,a:y==null?-26:y});akt.m.push(akt.r.length);},
  r:function(x,y,b,h,c){if(!(b>0&&h>0))return;akt.r.push(x,y,b,h,c);akt.x0=Math.min(akt.x0,x);akt.y0=Math.min(akt.y0,y);akt.x1=Math.max(akt.x1,x+b);akt.y1=Math.max(akt.y1,y+h)}};
 z.teil('band');var d=modell(item);if(d)try{d.guertel(z,q,!!back)}catch(e){d.guertel=null;T={};z.teil('band');G[m][q](z)}else G[m][q](z);
 if(S)schaden(T,item,!!back,S);
 return TEILE.map(function(k){var t=T[k];if(!t||!t.r.length)return null;t.mx=k==='p0'?-9:k==='p1'?9:(t.x0+t.x1)/2;t.l=t.y1-t.a+(t.x1-t.x0)/8;return t}).filter(Boolean)}
function flaeche(w,h){if(typeof OffscreenCanvas!=='undefined')return new OffscreenCanvas(w,h);if(!root.document||!root.document.createElement)return null;var c=root.document.createElement('canvas');c.width=w;c.height=h;return c}
// Rundung und Schlagschatten: einmal beim Vormalen, kostet im Bild nichts
var RUND=[[-15,4,.3],[-11,2,.24],[-9,1,.12],[7,1,.08],[8,1,.18],[9,2,.3],[11,4,.34]];
function tusche(g,t,dx){var i,r=t.r;for(i=0;i<r.length;i+=5){g.fillStyle=r[i+4];g.fillRect(r[i]+dx,r[i+1],r[i+2],r[i+3])}
 g.globalCompositeOperation='source-atop';
 if(t.k[0]!=='p')RUND.forEach(function(s){g.fillStyle='rgba(16,12,18,'+(t.k==='band'?s[2]:s[2]*.5)+')';g.fillRect(s[0]+dx,t.y0,s[1],t.y1-t.y0)});
 if(t.k!=='band'){g.fillStyle='rgba(16,12,18,.28)';g.fillRect(t.x0+dx,t.y0,t.x1-t.x0,t.a+1-t.y0);g.fillStyle='rgba(16,12,18,.16)';g.fillRect(t.x0+dx,t.a+1,t.x1-t.x0,1)}
 g.globalCompositeOperation='source-over'}
var MERK=new Map(),GRENZE=48,gemalt=0,gebaut=0;
function frei(e){if(e.c&&e.c.close)e.c.close();e.c=null;e.posen.forEach(function(p){if(p.c.close)p.c.close()});e.posen.clear()}
function schluessel(item,back,R,S,nr){return item.material+'|'+(item.q||0)+'|'+(back?1:0)+'|'+R+(S?'|s'+S:'')+(item.modell&&modell(item)?'|'+item.modell+(nr?'#'+nr:''):'')}
function bild(item,back,R,S,nr){var k=schluessel(item,back,R,S,nr),e=MERK.get(k);if(e){MERK.delete(k);MERK.set(k,e);return e}
 var T=sammle(item,back,S,nr),x0=99,y0=99,x1=-99,y1=-99,b=1;T.forEach(function(t){x0=Math.min(x0,t.x0);y0=Math.min(y0,t.y0);x1=Math.max(x1,t.x1);y1=Math.max(y1,t.y1)});
 var GZ={x0:x0,x1:x1,y0:y0,y1:y1,sx:b};b+=x1-x0+2;T.forEach(function(t){t.sx=b;b+=t.x1-t.x0+2});e={T:T,band:T.filter(function(t){return t.k==='band'})[0],posen:new Map(),ganz:GZ,y0:y0-1,R:R,c:null};
 var c=flaeche(Math.ceil(b*R),Math.ceil((y1-y0+2)*R)),g=c&&c.getContext('2d');if(g){g.setTransform(R,0,0,R,0,-e.y0*R);T.forEach(function(t){tusche(g,t,t.sx-t.x0)});
  // fertiges Gesamtbild für stille Figuren aus den Teilen zusammensetzen
  var h=flaeche(c.width,c.height),hg=h.getContext('2d');hg.drawImage(c,0,0);g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;T.forEach(function(t){var w=(t.x1-t.x0)*R;g.drawImage(h,t.sx*R,0,w,c.height,(GZ.sx+t.x0-x0)*R,0,w,c.height)});
  e.b=c.width;e.h=c.height;e.c=c.transferToImageBitmap?c.transferToImageBitmap():c}
 gemalt++;if(MERK.size>=GRENZE){var alt=MERK.keys().next().value;frei(MERK.get(alt));MERK.delete(alt)}MERK.set(k,e);return e}
function kopie(ctx,e,t){var R=e.R,w=t.x1-t.x0,h=t.y1-t.y0;ctx.drawImage(e.c,(t.sx-.5)*R,(t.y0-e.y0-.5)*R,(w+1)*R,(h+1)*R,t.x0-.5,t.y0-.5,w+1,h+1)}

// ── Haltung ──
function enge(v,a,b){return v<a?a:v>b?b:v}
// Winkel eines hängenden Teils (0 = am Körper entlang nach unten, plus = nach vorn): der gewünschte, solange die Spitze über dem Boden bleibt, sonst der nächste erlaubte auf der Seite des Oberschenkels
function ueberBoden(ziel,t,l,o,neig,lieber,rauf){var y=o.hub+Math.sin(neig)*t.mx+Math.cos(neig)*(t.a+rauf),q=(o.boden-y)/Math.max(1,l);if(Math.cos(ziel-neig)<=q)return ziel;var ac=Math.acos(enge(q,.05,1)),a=neig+ac,b=neig-ac;return Math.abs(a-lieber)<=Math.abs(b-lieber)?a:b}
// Pendel je Kämpfer: läuft mit der Figurenuhr, die Phase kommt aus dem Schritt
var PENDEL=new WeakMap();
function pendel(o){var geht=Math.min(1,o.geht||0),s=o.wer?PENDEL.get(o.wer):null,z=[0,0,0],i;
 for(i=0;i<3;i++)z[i]=geht*.19*Math.sin((o.phase||0)-i*.55-.6)-(o.schwung||0)*.19+(geht?0:(o.atem||0)*.03*(i-1.4));
 if(!o.wer)return z;var t=o.t||0;if(!s){s={t:t,x:z.slice(),v:[0,0,0]};PENDEL.set(o.wer,s);return s.x}
 var dt=t-s.t;if(dt===0)return s.x;s.t=t;if(!(dt>0&&dt<.25)){s.x=z.slice();s.v=[0,0,0];return s.x}
 var n=Math.ceil(dt/.034),d=dt/n;while(n--)for(i=0;i<3;i++){s.v[i]+=((z[i]-s.x[i])*200-s.v[i]*7.5)*d;s.x[i]+=s.v[i]*d}
 return s.x}
function schenkel(b,s){var h=b&&b[s+'_hp'],k=b&&b[s+'_kn'];return h&&k?Math.atan2(k.x-h.x,Math.max(.5,k.y-h.y)):0}

// Fertiges Bild direkt am Stück merken: spart je Figur den Schlüssel. Ein Modell, dessen Zeichnung noch lädt, wird nicht gemerkt
var AMSTUECK=new WeakMap();
function holBild(item,back,R,S,nr){var s=AMSTUECK.get(item),i=(back?1:0)+2*nr;if(s&&s.q===item.q&&s.m===item.material&&s.n===item.modell&&s.z===S){var e=s.e[i];if(e&&e.c&&e.R===R)return e}else s=null;
 e=bild(item,back,R,S,nr);if(item.modell&&!modell(item))return e;if(!s)AMSTUECK.set(item,s={q:item.q,m:item.material,n:item.modell,z:S,e:[null,null]});s.e[i]=e;return e}
// Bildnummer eines bewegten Modells; still und unbewegt = 0
function takt(item,o){var d=item.modell&&!o.still?modell(item):null;if(!d||!(d.bilder>1)||typeof d.lebt!=='function')return 0;var n=Math.floor(d.lebt(o.t||0,o));return n>0&&n<d.bilder?n:0}
// Lage aller Teile: je Teil Winkel, Drehung der Oberkante und Hub (Reihenfolge wie e.T)
var STUFE=.07,LAGE=[];
function lage(e,o,neig,hub,fein){var liegt=Math.abs(Math.sin(neig)),boden=o.boden==null?-1.6+liegt*liegt*liegt*11.6:o.boden,L={hub:hub,boden:boden},LP={hub:hub,boden:boden-1.5},tl=schenkel(o.beine,'l'),tr=schenkel(o.beine,'r'),s=o.still?[0,0,0]:pendel(o),G=e.band,eng=1;
 // lange Bauchreifen schieben sich beim Knien ineinander, statt auf dem Boden aufzusetzen
 if(G&&G.y1>-20&&liegt<.5)eng=enge((boden-3-hub-Math.cos(neig)*G.y0)/(G.y1-G.y0),.65,1);if(eng<1)eng=Math.round(eng*20)/20;
 for(var i=0;i<e.T.length;i++){var t=e.T[i],art=t.k[0],P=LAGE[i]||(LAGE[i]={w:0,u:0,rauf:0,eng:1});P.w=P.u=P.rauf=0;P.eng=1;if(art==='b'){P.eng=eng;continue}
  var nr=+t.k[1],w,rauf=eng<1?(t.a-G.y0)*(eng-1):0,bein=art==='p'?(nr?tr:tl):nr===0?tl:nr===2?tr:(tl+tr)/2;
  if(art==='p')w=enge(ueberBoden(enge(bein*.75,-.35,.35),t,t.l+1.5,LP,neig,bein,rauf),-1.3,1.3);
  else{var weit=2/Math.max(5,t.l);w=enge(neig,-1.15,1.15)*(1-.3*liegt)+enge(bein,-.6,.6)*.35*(1-liegt)+enge(s[nr],-weit,weit)*(1-liegt);w=enge(ueberBoden(w,t,t.l,L,neig,bein,rauf),-1.25,1.25)}
  if(!fein)w=Math.round(w/STUFE)*STUFE;P.w=w;P.u=art==='p'?w:w*.4;P.rauf=rauf}}
// Teile einzeln malen, Grundlage ist die Matrix A…F
function einzeln(ctx,e,A,B,C,D,E,F,probe){var verdreht=false;for(var i=0;i<e.T.length;i++){var t=e.T[i],P=LAGE[i],ux=1,uy=0,dx=0,dy=1,tx=0,ty=0;
  if(P.eng<1){dy=P.eng;ty=t.y0*(1-dy)}else if(P.w||P.rauf){ux=Math.cos(P.u);uy=-Math.sin(P.u);dx=Math.sin(P.w);dy=Math.cos(P.w);tx=t.mx-ux*t.mx-dx*t.a;ty=t.a+P.rauf-uy*t.mx-dy*t.a}
  if(dx||dy!==1||uy||ty){ctx.setTransform(A*ux+C*uy,B*ux+D*uy,A*dx+C*dy,B*dx+D*dy,A*tx+C*ty+E,B*tx+D*ty+F);verdreht=true}else if(verdreht){ctx.setTransform(A,B,C,D,E,F);verdreht=false}
  if(probe)probe(t.k,P.w);kopie(ctx,e,t)}if(verdreht)ctx.setTransform(A,B,C,D,E,F)}
// Dieselbe Haltung kehrt beim Laufen und Schlagen ständig wieder (auf 4 Grad gerundet): als ein fertiges Bild merken, danach genügt eine Kopie. Je Augenblick höchstens zwei neue Bilder
var JETZT=null,NEU=0,POSEN=64;
function pose(e,t){var k=0,i;for(i=0;i<e.T.length;i++)k=k*64+(LAGE[i].eng<1?Math.round(LAGE[i].eng*20):Math.round(LAGE[i].w/STUFE)+32);var p=e.posen.get(k);if(p)return p;if(JETZT!==t){JETZT=t;NEU=0}if(NEU>=2)return null;NEU++;gebaut++;
 var x0=99,y0=99,x1=-99,y1=-99;for(i=0;i<e.T.length;i++){var T=e.T[i],P=LAGE[i],cu=Math.cos(P.u),su=-Math.sin(P.u),sw=Math.sin(P.w),cw=Math.cos(P.w);for(var j=0;j<4;j++){var x=(j&1?T.x1:T.x0)-T.mx,y=(j&2?T.y1:T.y0)-T.a,X=T.mx+cu*x+sw*y,Y=T.a+P.rauf+su*x+cw*y;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}}
 x0=Math.floor(x0-.5);y0=Math.floor(y0-.5);x1=Math.ceil(x1+.5);y1=Math.ceil(y1+.5);var R=e.R,c=flaeche((x1-x0)*R,(y1-y0)*R),g=c&&c.getContext('2d');if(!g)return null;g.imageSmoothingEnabled=true;g.setTransform(R,0,0,R,-x0*R,-y0*R);einzeln(g,e,R,0,0,R,-x0*R,-y0*R);
 p={x:x0,y:y0,w:x1-x0,h:y1-y0,n:c.width*c.height*4,c:c.transferToImageBitmap?c.transferToImageBitmap():c};if(e.posen.size>=POSEN){var alt=e.posen.keys().next().value,q=e.posen.get(alt);if(q.c.close)q.c.close();e.posen.delete(alt)}e.posen.set(k,p);return p}
function draw(rect,item,o){if(AUS||!item)return false;o=o||{};var ctx=o.ctx,back=!!o.back,S=stufe(o.zustand==null?1:o.zustand,o.durch);
 if(!ctx||!ctx.getTransform||!ctx.drawImage){roh(rect,item,back,S);return true}
 var m=ctx.getTransform(),px=Math.sqrt(Math.max(m.a*m.a+m.b*m.b,m.c*m.c+m.d*m.d));if(!(px>0)){roh(rect,item,back,S);return true}
 var e=holBild(item,back,px<=1?1:px<=2?2:px<=4?4:8,S,takt(item,o));if(!e.c){roh(rect,item,back,S);return true}
 var glatt=ctx.imageSmoothingEnabled,neig=o.neigung||0,hub=o.hub||0,p=null;if(!glatt)ctx.imageSmoothingEnabled=true;
 if(o.still&&neig<.3&&neig>-.3&&hub<6)kopie(ctx,e,e.ganz);
 else{lage(e,o,neig,hub,e.R>2);if(e.R<=2&&!o.probe)p=pose(e,o.t||0);if(p)ctx.drawImage(p.c,p.x,p.y,p.w,p.h);else einzeln(ctx,e,m.a,m.b,m.c,m.d,m.e,m.f,o.probe)}
 if(!glatt)ctx.imageSmoothingEnabled=false;return true}
// ohne Zeichenfläche zum Vormalen (Kopflos, fremde Zeichenflächen, Warenbild): dieselben Rechtecke direkt
function roh(rect,item,back,S){sammle(item,back,S).forEach(function(t){for(var i=0,r=t.r;i<r.length;i+=5)rect(r[i],r[i+1],r[i+2],r[i+3],r[i+4])})}
// Warenbild wie die übrige Rüstung in renderGear: Mitte bei 0/0, rund 44 × 40 Einheiten Platz
function icon(ctx,item){if(AUS||!ctx||!item)return false;var x0=99,x1=-99,y0=99,y1=-99;sammle(item,false).forEach(function(t){x0=Math.min(x0,t.x0);x1=Math.max(x1,t.x1);y0=Math.min(y0,t.y0);y1=Math.max(y1,t.y1)});var k=Math.min(1.7,38/(y1-y0),56/(x1-x0));
 ctx.save();ctx.translate(4,-3);ctx.scale(k,k);ctx.translate(-(x0+x1)/2,-(y0+y1)/2);roh(function(x,y,b,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,b,h)},item,false);ctx.restore();return true}
// Gürtel mit vollem Schurz ersetzt die steifen Stoffstreifen der Tunika (arena.js): sonst stünden sie beim Laufen und Knien darunter hervor
function deckt(item){if(AUS||!item)return false;if(item.modell){var d=modell(item);if(d)return !!d.deckt}return(item.material==='leather'?item.q>=4:item.material==='medium'?item.q>=2:item.q===3||item.q===5)}
// Kennung des sichtbaren Schadens für gemerkte Figurenbilder: leer ohne Gürtel oder ohne Schaden
function sig(g){var i=AUS||!M.wornBelt?null:M.wornBelt(g),b=g.body&&g.body.belly;if(!i)return'';var S=stufe(i.maxDurability>0?i.durability/i.maxDurability:1,!!(b&&b.gutted&&b.internal));return S?'|gu'+S:''}
// PK3c (figur/zierrat.js, nur mit ?pk=1): dieselbe Haltung ohne zu malen, je Teil Winkel, Hub und Stauchung; Bildnummer bewegter Modelle; ist die Zeichnung schon da?
function haltung(T,o){lage({T:T,band:T.filter(function(t){return t.k==='band'})[0]},o,o.neigung||0,o.hub||0,false);return T.map(function(t,i){var P=LAGE[i];return{k:t.k,w:P.w,rauf:P.rauf,eng:P.eng}})}
M.beltArt={haltung:haltung,takt:takt,fertig:function(i){return!i.modell||!!modell(i)},draw:draw,sig:sig,deckt:deckt,icon:icon,von:function(L){if(!L)return null;for(var i=0;i<L.length;i++)if(L[i]&&L[i].def==='belt')return AUS?null:L[i];return null},pinsel:P,stufe:stufe,farben:function(item){var m=G[item.material]?item.material:'metal';return farben(M.itemLook({kind:'armor',material:m,q:Math.max(0,Math.min(6,item.q||0))}),m)},teile:function(item,back,S,nr){return sammle(item,back,S,nr)},reset:function(){MERK.forEach(frei);MERK.clear()},stats:function(){var n=0,k=0;MERK.forEach(function(e){n+=(e.b||0)*(e.h||0)*4;e.posen.forEach(function(p){n+=p.n;k++})});return{bilder:MERK.size,posen:k,bytes:n,gemalt:gemalt,gebaut:gebaut}},get aus(){return AUS}};
})(typeof self!=='undefined'?self:this);
