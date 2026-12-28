// WAS DIE DATEI TUT: „The Undertaking“, die Karte unter dem Ludus-Gebäude (Schritt KO3, KOMITEE_FAHRPLAN.md): self.L4KOMITEE. Karte 'komitee' (Ort 'ludus') im Unter-Tage-Kern L4U mit den Bausteinen L4UBAU.
// Sechs Bereiche nach screenshots/komitee/1-saal.png: Treppe mit Garderobe, Sitzungssaal, Durchgang zur Schatzkammer, Archiv mit Geheimtür, Strategiezimmer, zugemauerter Reservebogen.
// Schnittstelle (fest, siehe Fahrplan „Teil 2: Hauptkern“):
// · tuer('schatz'|'kult'|'reserve', {name, bereit(), oeffne()}): hängt eine eigene Karte an die Tür. Antippen: bereit() → oeffne(), sonst der Spruch. Noch einmal rufen = Aussehen neu bestimmen, null = abmelden.
// · figur(kennung) → Promise {name, bild, daten} (ganzer Bildbogen aus komitee/<kennung>.png/.json; im Saal nur bis daten.grund ausschneiden, siehe KO4), einmal geladen, beim Verlassen der Karte losgelassen.
// · vortrag(id), wand(zielId) → true, wenn etwas aufging. Stelle TISCH (KO6), wand öffnet The Big Board, mit zielId gleich den Zettel (Stelle WAND). teile() lädt Schautafel, Bühne, Wand und Zwischenrufe erst, wenn sie gebraucht werden: nur diese Datei steht in spiel.js.
// · punkte: Sitze, Haken, Türen, Nägel und Wegnetz in Weltpunkten. antwort(name, text) = Antwort unten in der Karte.
// DREI STELLEN, jede mit eigener Überschrift: TISCH (KO6), WAND (KO7), LEBEN (KO8). Jeder Schritt ändert nur seine Stelle.
// Reihenfolge des Zeichnens: Wandsachen und Podest 'hinten' < Stühle fy 292 < Sitzende fy 293 bis 351 < Tisch 352 < Glocke 352.5 < dein Stuhl 392 < Kronleuchter 'oben'.
// Alles vorgezeichnet, je Bild nur drawImage. Nichts im Spielstand, kein Spielzufall. Texte sprache/komitee-en.json. Notausschalter ?ko3=0 und ?ko=0: kein Abgang am Ludus (ludus/orte.js), keine Karte.
(function(root){
'use strict';
var U=root.L4U,L4=root.L4,B=root.L4UBAU,D=root.document;if(!U||!B||!L4)return;
var SUCHE=root.location&&root.location.search||'';if(/[?&](ko|ko3)=0(?![0-9])/.test(SUCHE))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var hs=B.hs,P=B.P,O='#1a120c',HO=['#7a5a34','#6d4e2c','#83633b','#5e4426'],HD=['#4b3520','#54391f','#432d1a','#3a2616'],EI=['#17181b','#33343a','#55565e','#85878f','#b9bcc4'],ME=['#3a2a10','#7a5c20','#a8842c','#d2ae4c','#f0d888'],
 PA=['#efe0b6','#e4d3a6','#d8c499','#c9b483','#8a7a5a'],RO=['#3d0c14','#5d0f18','#7e1f28','#a3323c'],SCHR='"AT3 Text",monospace';
var W=1100,H=770,A=172,C=588,TX=null,KK=null,ZAEHL={},TUER={},SEIT={},IDS=[];
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function text(g,t,x,y,px,c,mb,al){g.font=(px||9)+'px '+SCHR;g.textAlign=al||'center';g.textBaseline='middle';g.fillStyle=c;if(mb)g.fillText(t,x,y,mb);else g.fillText(t,x,y)}
// Kleine Beschriftungen: die scharfe Punktschrift der Häuser und Marktstände (ludus/markt.js), 5 Punkte hoch; f = Vergrößerung. Fehlt der Markt (?mv0=0), die weiche Schrift
function pt(g,t,x,y,c,f){var Z=root.L4GEB&&root.L4GEB.werk||root.L4MARKT&&root.L4MARKT.werk;f=f||1;if(!Z||!Z.klein){text(g,t,x,y+.5,f>1?14:9,c);return}g.save();g.translate(Math.round(x-Z.kleinB(t)*f/2),Math.round(y-2.5*f));g.scale(f,f);Z.klein(g,t,0,0,c,'left');g.restore()}
function scheibe(g,x,y,r,c,ry){ry=ry||r;for(var d=-ry;d<=ry;d++){var b=Math.round(r*Math.sqrt(Math.max(0,1-d*d/((ry+.4)*(ry+.4)))));if(b>0)R(g,x-b,y+d,2*b,1,c)}}
function ring(g,x,y,r,d,c,n){for(var i=0;i<(n||r*8);i++){var a=i/(n||r*8)*Math.PI*2;R(g,Math.round(x+Math.cos(a)*r-d/2),Math.round(y+Math.sin(a)*r-d/2),d,d,c)}}
function strich(g,x0,y0,x1,y1,d,c){var n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))),i;for(i=0;i<=n;i++)R(g,Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),d,d,c)}
function niete(g,x,y,c){R(g,x,y,2,2,EI[0]);R(g,x,y,1,1,c||EI[4])}
function schatten(g,x,y,w){R(g,x+2,y-2,w-4,1,'rgba(0,0,0,.3)');R(g,x,y-1,w,3,'rgba(0,0,0,.42)');R(g,x+3,y+2,w-6,1,'rgba(0,0,0,.25)')}
// Bretter: quer=1 waagrecht. Jedes Brett eigener Ton, Maserung, Kerben, Lichtkante
function holz(g,x,y,w,h,s,T,quer){T=T||HO;R(g,x,y,w,h,O);var L=quer?h-2:w-2,B0=quer?w-2:h-2,q=0,k=0,i;while(q<L){var b=Math.min(L-q,7+(hs(k,1,s)*4|0)),c=T[(hs(k,2,s)*T.length)|0],X=quer?x+1:x+1+q,Y=quer?y+1+q:y+1,bw=quer?B0:b-1,bh=quer?b-1:B0;
  if(bw>0&&bh>0){R(g,X,Y,bw,bh,c);if(quer)R(g,X,Y,bw,1,'rgba(255,230,180,.13)');else R(g,X,Y,1,bh,'rgba(255,230,180,.13)');for(i=0;i<B0/9;i++){var m=(hs(i,k,s+3)*(B0-6))|0,z=1+(hs(i,k,s+4)*(b-3))|0;if(quer)R(g,X+m,Y+Math.min(bh-1,z),4+(i&3),1,i&1?'rgba(20,10,4,.3)':'rgba(255,225,170,.12)');else R(g,X+Math.min(bw-1,z),Y+m,1,4+(i&3),i&1?'rgba(20,10,4,.3)':'rgba(255,225,170,.12)')}}
  q+=b;k++}R(g,x+1,y+1,w-2,1,'rgba(255,230,180,.24)');R(g,x+1,y+h-2,w-2,1,'rgba(0,0,0,.28)')}
// Schild: ausgefranstes Brett mit Schrift, wahlweise an Ketten
function schild(g,x,y,w,h,t,s,kette){var q,b,a,u,i;if(kette)[x+14,x+w-16].forEach(function(k){for(i=0;i<kette/3;i++)R(g,k+(i&1),y-kette+i*3,2,2,EI[i&1?2:3])});
 R(g,x+3,y+h,w-5,2,'rgba(0,0,0,.4)');for(q=0;q<w;q+=8){a=hs(q,1,s)*2.4|0;u=hs(q,2,s)*2.4|0;b=Math.min(8,w-q);R(g,x+q,y+a,b,h-a-u,O);R(g,x+q,y+a+1,b,h-a-u-2,HO[(hs(q>>4,3,s)*3)|0]);R(g,x+q,y+a+1,b,1,'rgba(255,225,170,.2)')}
 for(q=0;q<w/10;q++)R(g,x+4+(hs(q,4,s)*(w-16)|0),y+4+(hs(q,5,s)*(h-8)|0),8,1,'rgba(30,16,8,.3)');R(g,x,y+2,1,h-4,O);R(g,x+w-1,y+2,1,h-4,O);niete(g,x+3,y+4);niete(g,x+w-5,y+h-7);if(t.length<2){pt(g,t[0],x+w/2,y+h/2+1,'#24130a');pt(g,t[0],x+w/2,y+h/2,'#fbe9bd');return}
 pt(g,t[0],x+w/2+1,y+10,'#24130a',2);pt(g,t[0],x+w/2,y+9,'#fbe9bd',2);pt(g,t[1],x+w/2,y+h-7,'#24130a');pt(g,t[1],x+w/2,y+h-8,'#f0d9a4')}
function papier(g,x,y,w,h,s){R(g,x+2,y+2,w,h,'rgba(0,0,0,.35)');R(g,x,y,w,h,'#6a5436');R(g,x,y,w-1,h-1,PA[1]);R(g,x,y,w-1,1,PA[0]);R(g,x+w-4,y+h-4,3,3,PA[3]);for(var i=0;i<w*h/60;i++)R(g,x+(hs(i,1,s)*(w-3)|0),y+(hs(i,2,s)*(h-2)|0),2,1,i&1?PA[2]:PA[0])}
function kerze(g,x,y,h){R(g,x-1,y,5,h,O);R(g,x,y,3,h,'#e6dcc0');R(g,x,y,1,h,'#fff6da');R(g,x+2,y+2,1,h-3,'#c9b98f');R(g,x+3,y+3,1,2,'#e6dcc0');R(g,x+1,y-2,1,2,'#2a1a10')}
function flamme(g,x,y,f){R(g,x-1,y-3+(f===1?-1:0),3,3+(f===1?1:0),'#e0661c');R(g,x-(f&1),y-5-(f===2?1:0),2,3,'#f6a33a');R(g,x,y-3,1,2,'#fbe7a0');R(g,x+(f===3?1:0),y-6,1,1,'#f6c24a')}
function schein(g,x,y,r,a){for(var i=3;i>0;i--)scheibe(g,x,y,Math.round(r*i/3),'rgba(255,178,84,'+(a||.06)+')')}

// ══════ Grundriss, Boden, Wege ══════
var G=B.grundriss({w:W,h:H,seed:77,hallen:[{x:40,y:A,w:190,h:190,wand:1},{x:290,y:A,w:500,h:232,wand:1},{x:850,y:A,w:210,h:190,wand:1},{x:40,y:C,w:190,h:140},{x:290,y:C,w:500,h:140},{x:850,y:C,w:210,h:140}],
 gaenge:[{p:[[200,300],[330,300]],b:70},{p:[[760,300],[880,300]],b:70},{p:[[206,316],[258,352],[258,500],[262,672]],b:44},{p:[[190,672],[330,672]],b:66},{p:[[760,672],[880,672]],b:66},{p:[[116,190],[126,250],[206,300]],b:50},{p:[[930,200],[916,250],[870,300]],b:44}]});
var LICHT=[[62,A+18,40],[190,A+18,44],[318,A+20,52],[430,A+16,40],[650,A+16,40],[762,A+20,52],[540,318,120],[872,A+18,44],[1040,A+18,44],[216,C+18,44],[174,C+26,46],[90,650,46],[306,C+18,50],[774,C+18,50],[545,668,70],[1000,700,54],[258,430,34]];
var platten=B.bodenMaler(G,{stufen:{x:84,w:64,y:A,n:3},licht:LICHT,pfuetzen:[[150,346,8],[930,718,8],[720,390,6]],knochen:[[1046,708],[308,392]]});
// Teppich im Saal: Rand, Muster, Mottenlöcher (nur die Zeilen, die der Streifen braucht)
function teppich(g,y0,y1){var X=366,Y=252,w=348,h=136,y,i,j,n=6;for(y=Math.max(Y,y0);y<Math.min(Y+h,y1);y++){var r=y-Y,e=(hs(y>>1,1,8)*3)|0;R(g,X+e,y,w-2*e,1,r<2||r>h-3?RO[0]:(r&3)===0?'#4a121b':'#541520');if(r>5&&r<9||r>h-10&&r<h-6)R(g,X+8,y,w-16,1,'#8a6a2a');R(g,X+7,y,3,1,'#8a6a2a');R(g,X+w-10,y,3,1,'#8a6a2a')}
 for(j=0;j<n;j++)for(i=0;i<14;i++){var cx=X+26+i*23+(j&1?11:0),cy=Y+18+j*20;if(cy+4<y0||cy-4>=y1||cx>X+w-20)continue;R(g,cx-3,cy,7,1,'#7a2530');R(g,cx-1,cy-2,3,5,'#7a2530');R(g,cx,cy,1,1,'#b08a3a')}
 for(i=0;i<26;i++){cx=X+10+(hs(i,3,9)*(w-20)|0);cy=Y+8+(hs(i,4,9)*(h-16)|0);if(cy+3<y0||cy>=y1)continue;R(g,cx,cy,3+(i&3),2,i%3?'rgba(0,0,0,.25)':'#4d443b')}
 for(i=0;i<w/5;i++){if(Y+h+3>=y0&&Y+h<y1)R(g,X+3+i*5,Y+h,1,2+(hs(i,5,9)*3|0),'#8a6a2a')}
 for(y=Math.max(Y,y0);y<Math.min(Y+h,y1);y++)for(i=0;i<3;i++){var b=[128,92,52][i],d=(y-318)/(b*.5);if(d*d<1){var q=Math.round(b*Math.sqrt(1-d*d));R(g,540-q,y,2*q,1,'rgba(255,170,80,.05)')}}}
function boden(g,x,y,w,h){platten(g,x,y,w,h);var y1=y+h,i,k;teppich(g,y,y1);
 if(y<234&&y1>204){R(g,92,206,50,22,O);for(i=0;i<24;i++)R(g,93+i*2,207,1,20,i&1?'#7a6238':'#8a7042');R(g,96,212,42,11,'#4a3318');pt(g,TX.bild.matte,117,218,'#f0dca8');for(i=0;i<16;i++)R(g,93+i*3,227+(i&1),1,2,'#6f5a32')}
 // Schleifspur des Goldsacks zur Schatzkammer, ein paar Krümel Gold
 if(y<300&&y1>178)for(i=0;i<30;i++){var sy=180+i*4;if(sy<y-2||sy>=y1)continue;var sx=946-(i*i/18)+hs(i,1,4)*4;R(g,sx|0,sy,2,3,'rgba(20,12,8,.32)');R(g,(sx+13)|0,sy+1,2,3,'rgba(20,12,8,.28)');if(i%7===3)R(g,(sx+6)|0,sy,2,1,ME[3])}
 // Kratzer der Geheimtür, Kreide im Gang
 if(y<C+34&&y1>C)for(k=0;k<3;k++)for(i=0;i<18;i++){var a=.15+i*.075,rr=44+k*7;R(g,Math.round(142+Math.cos(a)*rr),Math.round(C+1+Math.sin(a)*rr*.5),2,1,'rgba(226,216,190,.3)')}
 if(y<470&&y1>400){for(i=0;i<22;i++)R(g,258+(i&1),408+i,1,1,'rgba(226,220,204,.75)');for(i=0;i<6;i++){R(g,258-i,430-i,1,1,'rgba(226,220,204,.75)');R(g,259+i,430-i,1,1,'rgba(226,220,204,.75)')}pt(g,TX.bild.gang[0],259,445,'rgba(226,220,204,.75)');pt(g,TX.bild.gang[1],259,453,'rgba(226,220,204,.75)')}}
var NETZ={knoten:[['oben',116,150],['t1',118,196],['t2',130,250],['t3',196,300],['s1',340,300],['s2',392,262],['b1',408,238],['m1',540,236],['b2',670,250],['s3',736,262],['s4',742,300],['v1',356,372],['v2',470,386],['v3',610,386],['v4',714,366],['p1',400,192],['p2',462,194],['c1',880,300],['c2',918,250],['c3',940,196],
 ['g1',258,356],['g2',258,500],['g3',260,668],['d1',178,672],['d2',176,612],['e1',340,668],['e2',420,630],['e3',540,612],['e4',656,640],['e6',682,668],['e5',800,672],['f1',900,672],['f2',956,618]].map(function(k){return{id:k[0],x:k[1],y:k[2]}}),
 kanten:'oben-t1 t1-t2 t2-t3 t3-s1 s1-s2 s2-b1 b1-m1 m1-b2 b2-s3 s3-s4 s4-c1 c1-c2 c2-c3 s1-v1 v1-v2 v4-s4 v3-v4 b1-p1 p1-p2 t3-g1 g1-g2 g2-g3 g3-d1 d1-d2 g3-e1 e1-e2 e2-e3 e3-e4 e4-e6 e6-e5 e5-f1 f1-f2'.split(' ').map(function(s){return s.split('-')})};
var SITZE=[['voss',424],['greasepalm',482],['synergus',540],['keeneye',598],['bliss',656]].map(function(s){return{figur:s[0],x:s[1],y:294}});
var PUNKTE={foyer:{x:118,y:196},haken:[0,1,2,3,4].map(function(i){return{x:167+i*13,y:134}}),sitze:SITZE,platz:{x:540,y:384},redner:{x:462,y:194},tafel:{x:490,y:80,w:104,h:76},tisch:{x:390,y:296,w:300,h:56},glocke:{x:565,y:312},leuchter:{x:540,y:214},
 tueren:{schatz:{x:956,y:190,klappe:{x:956,y:166}},kult:{x:176,y:608},reserve:{x:956,y:608}},wand:{x:318,y:482,w:444,h:98},naegel:[[396,498],[486,520],[576,496]].map(function(n){return{x:n[0],y:n[1]}}),fertig:{x:640,y:500,w:116,h:74},regal:{x:91,y:606},netz:NETZ};

// ══════ Bauhelfer ══════
function takt(){return root.performance?root.performance.now()/1000:Date.now()/1000}
function seit(id){return SEIT[id]?takt()-SEIT[id]:1e9}                        // Sekunden seit dem Antippen
var RUHE=false;try{RUHE=!!root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){}
function wand(id,x,y,w,h,male){return KK.bild({id:'ko-'+id,x:x,y:y,w:w,h:h,ebene:'hinten',flach:true,male:male})}
// Stehendes: Bild x bis x+w, Höhe hoch über der Fußlinie fy, Standfläche tief nach hinten; sperrt mit halber Figurenbreite an den Seiten
function steht(id,x,w,hoch,fy,tief,male){KK.gehkarte.setze({x:x-L4.RAND,y:fy-tief-6,w:w+2*L4.RAND,h:tief+10},2);return KK.bild({id:'ko-'+id,x:x,y:fy-hoch,w:w,h:hoch+3,fy:fy,ebene:'sortiert',fuss:{x:x,y:fy-tief,w:w,h:tief},male:function(g){schatten(g,0,hoch,w);male(g,w,hoch)}})}
// Bewegtes aus n vorgezeichneten Bildern: wahl(t) gibt das Bild
function lebt(id,x,y,w,h,n,fps,fy,male,wahl){var c=U.leinwand(w*n,h),g=c.getContext('2d'),i;for(i=0;i<n;i++){g.save();g.beginPath();g.rect(i*w,0,w,h);g.clip();g.translate(i*w,0);male(g,i,w,h);g.restore()}
 return KK.leben({id:'ko-'+id,rect:{x:x,y:y,w:w,h:h},fps:fps,ebene:fy==null?'oben':'sortiert',fy:fy,male:function(z,t){var f=wahl?wahl(RUHE?0:t):Math.floor((RUHE?0:t)*fps)%n;if(f>=0)z.drawImage(c,(f%n)*w,0,w,h,x,y,w,h)}})}
// Was nur beim Antippen schnell läuft, malt sonst höchstens zweimal je Sekunde
var WACH={};function ruhend(id,l){WACH[id]=[l,l.fps];l.fps=2}
function wecke(id){var w=WACH[id];SEIT[id]=takt();if(!w)return;w[0].fps=w[1];clearTimeout(w[2]);w[2]=setTimeout(function(){w[0].fps=2},3200)}
function licht(id,x,y,fy,r){lebt('licht-'+id,x-r,y-r-4,2*r,2*r,4,6,fy,function(g,f){schein(g,r,r+2,r-2-(f&1),.05);flamme(g,r,r+5,f)},function(t){return[0,1,2,0,3,1,0,2][Math.floor(t*6+x)&7]})}
function ding(id,x,y,w,h,name){var e=TX.dinge[id];IDS.push(id);KK.ort({id:'ko-'+id,name:name||e&&e.name||id,sub:e&&e.text[0],platzhalter:false,rect:{x:x,y:y,w:w,h:h},tuer:{x:x+w/2,y:y+h+14},anker:{x:x+w/2,y:y}})}

// ══════ Treppe und Garderobe ══════
function treppeAn(){var t=TX.bild;
 wand('schild-treppe',150,48,84,30,function(g){schild(g,2,10,80,15,t.schild.treppe,21,9)});
 wand('haken',156,120,70,48,function(g){holz(g,1,1,66,8,31,null,1);niete(g,4,4);niete(g,62,4);for(var i=0;i<5;i++){var x=11+i*13;R(g,x-4,0,9,9,O);R(g,x-3,1,7,7,ME[3]);R(g,x-3,1,7,1,ME[4]);pt(g,t.haken[i],x+.5,4.6,'#24130a');R(g,x-1,9,2,4,EI[2]);R(g,x-1,13,4,2,EI[3]);R(g,x+2,11,1,3,EI[4])}
  // vergessener Schirm mit Loch
  R(g,37,14,3,2,'#8a5a2e');R(g,38,16,1,4,'#8a5a2e');for(i=0;i<22;i++){var b=Math.round(1+4*Math.sin(Math.min(1,i/14)*1.6)*(i>14?1-(i-14)/9:1));R(g,38-b,20+i,2*b+1,1,O);if(b>1)R(g,39-b,20+i,2*b-1,1,i&1?'#33263f':'#3d2e4b')}R(g,37,29,3,3,'#8a7864');R(g,38,42,1,4,EI[3]);for(i=0;i<5;i++)R(g,64+(i>>1),12+i*2,1,1,'rgba(220,220,220,.3)')});
 wand('zettel',40,118,36,42,function(g){papier(g,1,3,30,36,41);R(g,14,1,3,4,'#8e1f2a');t.zettel.forEach(function(s,i){pt(g,s,15.5,10+i*8,i?'#4a3420':'#a02a1c')})});
 steht('kasten',56,30,54,262,10,function(g,w,h){R(g,13,22,4,h-26,O);R(g,14,22,2,h-28,HD[1]);holz(g,3,4,24,20,51);R(g,8,8,14,3,'#080604');R(g,8,11,14,1,ME[2]);R(g,3,14,24,9,'#6a5436');R(g,3,14,23,8,PA[1]);pt(g,t.kasten,15,18,'#a02a1c');R(g,4,24,22,2,'#080604');R(g,12,26,6,3,PA[1]);R(g,14,29,5,3,PA[2]);
  scheibe(g,15,h-8,12,O,5);scheibe(g,15,h-9,11,EI[1],4);scheibe(g,15,h-10,9,'#5a1c08',3);R(g,5,h-6,3,5,EI[1]);R(g,22,h-6,3,5,EI[1])});
 lebt('kastenfeuer',57,235,28,20,4,7,262.2,function(g,f){schein(g,14,14,6,.05);[[6,f],[12,f+1],[19,f+2]].forEach(function(q){flamme(g,q[0],18,q[1]&3)});if(f===2)R(g,16,3,2,1,PA[1]);if(f===3)R(g,13,1,1,1,'#f6c24a')});
 steht('schirme',206,22,46,212,9,function(g,w,h){strich(g,5,h-10,2,8,2,'#5e4426');R(g,1,5,6,3,ME[2]);strich(g,10,h-10,11,2,2,'#33263f');R(g,8,0,5,3,'#8a5a2e');R(g,15,2,2,h-14,EI[4]);R(g,16,2,1,h-14,EI[2]);R(g,12,12,8,2,ME[3]);R(g,15,8,2,4,'#5b1420');R(g,18,13,3,5,PA[1]);strich(g,7,h-10,7,14,1,'#7a5a34');holz(g,2,h-20,18,20,61,HD);R(g,2,h-16,18,2,EI[2]);R(g,2,h-6,18,2,EI[2])});
 steht('gaeste',58,34,44,334,10,function(g,w,h){R(g,14,16,6,h-18,O);R(g,15,16,4,h-20,HD[1]);R(g,7,h-6,20,5,O);R(g,8,h-5,18,3,HD[0]);holz(g,2,6,30,11,71,null,1);R(g,4,2,26,9,O);R(g,5,3,11,7,PA[0]);R(g,18,3,11,7,PA[1]);for(var i=0;i<3;i++){R(g,6,4+i*2,8-i,1,PA[4]);R(g,19,4+i*2,6+i,1,PA[4])}R(g,16,2,2,9,'#5a4026');strich(g,26,4,31,-3,1,'#fff');pt(g,t.gaeste,17,13.6,'#fbe9bd')});
 steht('eimer',160,20,20,352,8,function(g,w,h){scheibe(g,10,4,9,EI[2],2);R(g,2,4,16,h-6,O);R(g,3,4,14,h-7,HO[1]);for(var i=0;i<4;i++)R(g,3+i*4,5,1,h-8,'rgba(0,0,0,.3)');R(g,3,8,14,2,EI[2]);R(g,3,14,14,2,EI[2]);scheibe(g,10,4,7,'#2c4450',2);R(g,6,4,4,1,'#7f9aa8')});
 lebt('tropfen',164,268,12,72,12,12,352.2,function(g,f){if(f<8)R(g,5,f*8+(f>5?4:0),1,3,'#8fb0c0');else if(f<11){R(g,5-(f-7)*1.5|0,68-(f-8),1,1,'#8fb0c0');R(g,6+(f-7)*1.5|0,68-(f-8),1,1,'#8fb0c0')}},function(t){var q=Math.floor(t*12)%30;return q<11?q:-1});
 lebt('staub',86,96,60,70,16,6,null,function(g,f){for(var i=0;i<9;i++){var u=(f/16+i*.37)%1;R(g,8+(hs(i,1,3)*44|0)+Math.round(Math.sin((f/16+i/9)*6.283)*2),(u*66)|0,1,1,'rgba(240,222,170,'+(.5*Math.sin(u*3.14)).toFixed(2)+')')}});
 ding('zettel',42,118,36,44);ding('haken',156,116,72,52);ding('kasten',54,204,34,60);ding('schirme',202,162,28,54);ding('gaeste',56,286,38,50);ding('matte',90,204,54,26);ding('eimer',156,326,28,30)}

// ══════ Sitzungssaal ══════
function bannerMalen(g,f){R(g,1,1,42,3,O);R(g,2,1,40,2,ME[3]);R(g,0,0,3,5,ME[4]);R(g,41,0,3,5,ME[4]);for(var x=0;x<34;x++){var d=Math.round(Math.sin(x/5+f*1.571)*1.2),l=66+[10,4,12,6,9][(x/7)|0]+d,k=(x+f*3)%11;R(g,5+x,4,1,l,O);R(g,5+x,4,1,l-1,k<3?RO[3]:k<8?RO[2]:RO[1]);if(x>1&&x<32&&(x+2)%3===0)R(g,5+x,l-1,1,3,ME[2])}
 R(g,7,4,1,66,ME[2]);R(g,36,4,1,66,ME[2]);ring(g,22,32,9,2,ME[3],40);R(g,21,19,2,28,ME[3]);R(g,14,25,16,2,ME[3]);R(g,21,19,1,28,ME[4]);[[10,52],[31,14],[28,58],[12,16]].forEach(function(p,i){R(g,p[0],p[1],2+(i&1),2,'#2c2520')})}
function stuhlLehne(g,i,w,h){var x,y,k;
 if(i===0){R(g,5,2,w-10,h-2,O);R(g,6,3,w-12,h-4,'#1f1a26');R(g,6,3,2,h-4,'#3b3347');for(y=8;y<h-4;y+=9)R(g,9,y,w-18,1,'#2e2738');R(g,3,0,5,7,O);R(g,w-8,0,5,7,O);R(g,4,1,3,5,'#4b3a5c');R(g,w-7,1,3,5,'#4b3a5c');R(g,w/2-4,9,8,12,ME[0]);R(g,w/2-3,10,6,10,ME[2]);scheibe(g,w/2,14,1,O);R(g,w/2-1,14,2,4,O)}
 if(i===1){for(y=0;y<h;y++){x=y<9?Math.round((9-y)*(9-y)/9):0;R(g,2+x,y+4,w-4-2*x,1,O);R(g,3+x,y+4,w-6-2*x,1,(y%7)<5?'#8a6a22':'#73561a')}for(y=10;y<h-6;y+=10)for(k=0;k<3;k++){R(g,8+k*9+(y%20?4:0),y,2,2,ME[4])}R(g,9,18,9,6,PA[1]);R(g,10,20,6,1,PA[4]);R(g,21,28,8,7,PA[2]);R(g,22,30,5,1,PA[4]);R(g,w-9,h-14,8,8,O);R(g,w-8,h-13,6,6,ME[3]);R(g,w-6,h-12,2,4,O);R(g,10,6,16,5,'rgba(40,30,6,.45)')}
 if(i===2){R(g,4,8,w-8,h-8,O);R(g,5,9,w-10,h-9,'#c7bca2');R(g,5,9,2,h-9,'#fff8e6');R(g,9,13,w-18,h-14,RO[2]);R(g,9,13,w-18,1,RO[3]);for(y=18;y<h-4;y+=8)R(g,11,y,w-22,1,RO[1]);for(k=0;k<9;k++){var a=-3.3+k*.43,X=w/2+Math.cos(a)*11,Y=11+Math.sin(a)*8;R(g,(X-3)|0,(Y-2)|0,6,4,O);R(g,(X-2)|0,(Y-1)|0,4,2,k&1?ME[3]:ME[4])}strich(g,w-9,9,w-5,17,1,PA[4]);R(g,w-9,17,8,7,O);R(g,w-8,18,6,5,PA[0]);R(g,w-7,20,4,1,'#8e1f2a')}
 if(i===3){[6,w-9].forEach(function(q){R(g,q,8,4,h-8,O);R(g,q+1,8,2,h-8,'#8a6438');for(y=12;y<h;y+=5)R(g,q,y,2,1,'#2a1a10')});R(g,6,14,w-12,12,O);R(g,7,15,w-14,10,'#6b5a2e');R(g,7,15,w-14,2,'#8a7640');R(g,7,21,w-14,1,'#4b3f20');strich(g,w-8,9,w-1,0,2,'#e8e0cc');strich(g,w-8,10,w-3,3,1,'#8e1f2a');R(g,9,30,w-18,3,'#5e4426');strich(g,8,28,8,h-4,2,'#f0e3b8');for(y=30;y<h-4;y+=4)R(g,8,y,2,1,'#7a1620')}
 if(i===4){R(g,6,14,w-12,h-14,O);R(g,7,15,w-14,h-15,'#b0772c');R(g,7,15,2,h-15,'#e9bb66');R(g,11,20,w-22,h-20,'#e4d3a6');for(k=0;k<8;k++)R(g,Math.round(w/2+Math.cos(k*.785)*7)-1,Math.round(29+Math.sin(k*.785)*7)-1,2,2,'#c4581f');scheibe(g,w/2,29,4,'#d8602a');strich(g,w/2-1,14,w/2-3,4,1,EI[3]);for(k=0;k<30;k++){a=k*.2094;R(g,Math.round(w/2+Math.cos(a)*10)-1,Math.round(4+Math.sin(a)*3)-1,2,2,Math.sin(a)>0?ME[4]:ME[3])}}}
function tischBreite(y){return Math.round(148*Math.sqrt(Math.max(0,1-(y/50)*(y/50))))}
function saalAn(){var K=KK,t=TX.bild,i;
 wand('schild-saal',470,30,140,42,function(g){schild(g,3,12,134,27,t.schild.saal,22,11)});
 [352,728].forEach(function(x,i){lebt('banner-'+i,x-22,66,44,88,4,3,A+.1,bannerMalen,function(t){return Math.floor(t*3+i*2)&3})});
 wand('urkunde',378,92,34,30,function(g){R(g,16,0,2,4,EI[3]);R(g,1,3,32,25,'rgba(0,0,0,.4)');R(g,0,2,32,24,O);R(g,1,3,30,22,'#8a5a2e');R(g,1,3,30,1,'#b98a52');R(g,4,6,24,16,PA[0]);R(g,8,8,16,2,'#8e1f2a');[11,13,15].forEach(function(y,i){R(g,7,y,[17,13,15][i],1,PA[4])});scheibe(g,23,18,2,ME[3]);R(g,22,20,1,3,'#8e1f2a');R(g,24,20,1,3,'#8e1f2a')});
 wand('striche',746,122,40,34,function(g){for(var i=0;i<3;i++)for(var j=0;j<3;j++){if(i===2&&j===2)break;for(var l=0;l<4;l++)R(g,2+j*12+l*2,2+i*11+(l&1),1,7,P.kreide);strich(g,1+j*12,7+i*11,9+j*12,3+i*11,1,P.kreide)}R(g,26,24,1,6,P.kreide);R(g,28,26,1,2,P.kreide);R(g,31,30,4,2,'#fff')});
 // Uhr ohne Zeiger
 wand('uhr',674,82,24,84,function(g){R(g,1,2,22,81,'rgba(0,0,0,.35)');holz(g,2,2,20,80,81,HD);R(g,0,0,24,4,O);R(g,1,1,22,2,HO[2]);scheibe(g,12,16,9,O);scheibe(g,12,16,8,ME[2]);scheibe(g,12,16,7,PA[0]);for(var i=0;i<12;i++)R(g,Math.round(12+Math.cos(i*.5236)*5.5)-(i>6?1:0),Math.round(16+Math.sin(i*.5236)*5.5),1,1,O);R(g,12,16,1,1,'#8e1f2a');R(g,5,32,14,44,O);R(g,6,33,12,42,'#0d0906')});
 lebt('pendel',680,115,12,42,8,8,A+.1,function(g,f){var a=Math.sin(f*.785)*.13;strich(g,6,0,6+Math.sin(a)*32,32,1,ME[2]);var X=Math.round(6+Math.sin(a)*34);scheibe(g,X,35,3,ME[1]);scheibe(g,X,35,2,ME[3]);R(g,X-1,33,1,1,ME[4])});
 // Podest mit Läufer und Falltür, Tritt links
 wand('podest',402,A+2,260,48,function(g){R(g,2,44,256,4,'rgba(0,0,0,.42)');holz(g,0,20,20,24,91,HD);R(g,0,20,20,8,HO[1]);R(g,0,20,20,1,'rgba(255,230,180,.3)');holz(g,18,0,242,31,92);holz(g,18,30,242,14,93,HD);R(g,18,30,242,2,'rgba(0,0,0,.4)');
  R(g,74,4,128,22,RO[0]);R(g,75,5,126,20,RO[2]);R(g,75,7,126,1,ME[2]);R(g,75,22,126,1,ME[2]);for(var i=0;i<30;i++)R(g,77+(hs(i,1,5)*118|0),9+(hs(i,2,5)*11|0),3,1,i&1?RO[1]:RO[3]);for(i=0;i<10;i++){R(g,72,5+i*2,2,1,ME[2]);R(g,201,5+i*2,2,1,ME[2])}
  R(g,208,6,44,20,O);R(g,209,7,42,18,HD[1]);for(i=0;i<5;i++)R(g,209+i*9,7,1,18,O);[211,241].forEach(function(x){R(g,x,5,6,4,EI[3]);R(g,x,5,6,1,EI[4])});R(g,227,20,6,3,EI[3]);pt(g,t.klappe[0],230,12,'#e8d6a8');pt(g,t.klappe[1],230,18.6,'#e8d6a8');[24,60,120,180,250].forEach(function(x){niete(g,x,35)})});
 K.gehkarte.setze({x:420,y:A+30,w:244,h:20},2);K.gehkarte.setze({x:652,y:A,w:20,h:50},2);
 // Schautafel (sortiert: wer dahinter steht, verschwindet dahinter)
 steht('tafel',490,104,120,198,12,function(g,w,h){[10,90].forEach(function(x){R(g,x-1,70,7,h-70,O);R(g,x,70,5,h-71,HD[1]);R(g,x,70,1,h-71,HO[2]);R(g,x-3,h-4,11,3,HD[2])});R(g,2,3,102,76,'rgba(0,0,0,.35)');R(g,0,0,w,78,O);R(g,1,1,w-2,76,'#8a5a2e');R(g,1,1,w-2,1,'#b98a52');for(var i=0;i<14;i++)R(g,3+(hs(i,1,6)*92|0),i&1?2:75,7,1,'#6d4a2a');
  R(g,5,5,w-10,66,O);R(g,6,6,w-12,64,PA[0]);for(i=0;i<60;i++)R(g,7+(hs(i,2,6)*88|0),7+(hs(i,3,6)*60|0),2,1,i%3?PA[1]:'#f8f0d8');pt(g,t.tafelTitel,52,12.5,'#a02a1c');R(g,12,58,80,1,'#5f3d23');R(g,12,20,1,39,'#5f3d23');[[17,5],[36,8],[55,3],[74,36]].forEach(function(q,i){R(g,q[0]+1,59-q[1],13,q[1]-1,'rgba(0,0,0,.2)');R(g,q[0],58-q[1],13,q[1],i===3?'#8e1f2a':'#a8763a');R(g,q[0],58-q[1],2,q[1],i===3?'#b83a44':'#c4924e');pt(g,t.tafelUnten[i],q[0]+6.5,64,i===3?'#a02a1c':'#4a3420')});ring(g,80,38,12,1,'#8e1f2a',50);
  R(g,20,72,64,3,HD[2]);R(g,26,71,8,2,'#fff');R(g,40,71,5,2,'#c44');niete(g,2,2,ME[4]);niete(g,w-4,2,ME[4]);niete(g,2,73,ME[4]);niete(g,w-4,73,ME[4])});
 // Sanduhr am Rednerplatz
 steht('sanduhr',428,16,26,186,7,function(g,w,h){R(g,1,0,14,3,O);R(g,2,1,12,1,ME[3]);R(g,1,h-4,14,4,O);R(g,2,h-3,12,2,ME[2]);R(g,2,3,1,h-7,ME[2]);R(g,13,3,1,h-7,ME[1]);for(var y=3;y<h-4;y++){var b=1+Math.round(Math.abs(y-12.5)/2.3);R(g,8-b,y,2*b,1,'rgba(190,210,215,.35)');if(y>6&&y<12||y>17)R(g,8-b+1,y,2*b-2,1,'#d8b86a')}});
 lebt('sand',434,170,4,12,3,6,186.2,function(g,f){R(g,1,f,1,3,'#f0d890');R(g,2,5+f*2,1,2,'#d8b86a')});
 // Urne mit Schloss
 steht('urne',700,28,52,238,9,function(g,w,h){R(g,5,h-20,18,18,O);R(g,6,h-19,16,16,'#7a6a5a');R(g,6,h-19,3,16,'#8f7e6b');R(g,18,h-19,4,16,'#5e5247');R(g,3,h-22,22,4,O);R(g,4,h-21,20,2,'#8f7e6b');R(g,3,h-5,22,4,O);R(g,4,h-4,20,2,'#6e604f');for(var y=0;y<26;y++){var b=[5,5,4,6,8,9,10,11,11,11,11,11,11,10,10,9,9,8,8,7,6,6,5,5,6,6][y];R(g,14-b,5+y,2*b,1,O);R(g,15-b,5+y,2*b-2,1,y===10||y===19?ME[1]:'#8c4a2a');R(g,16-b,5+y,2,1,'#b06a40')}R(g,9,4,10,3,O);R(g,10,3,8,2,EI[2]);R(g,11,3,6,1,'#080604');R(g,4,14,20,2,EI[2]);R(g,10,14,8,9,O);R(g,11,15,6,7,ME[2]);R(g,13,17,2,3,O);R(g,2,h-16,24,9,'#6a5436');R(g,2,h-16,23,8,PA[1]);pt(g,t.urne,14,h-12,'#a02a1c')});
 // Fass Tinte, Kiste Anträge
 steht('tinte',304,28,34,372,10,function(g,w,h){for(var y=0;y<h-3;y++){var b=11+Math.round(2.4*Math.sin(y/(h-3)*3.14));R(g,14-b,y+1,2*b,1,O);R(g,15-b,y+1,2*b-2,1,HO[1]);R(g,16-b,y+1,3,1,HO[2])}for(y=0;y<4;y++)R(g,6+y*5,3,1,h-6,'rgba(0,0,0,.3)');R(g,2,8,24,2,EI[2]);R(g,2,22,24,2,EI[2]);scheibe(g,14,3,10,O,2);scheibe(g,14,3,8,'#7a1620',1);R(g,8,4,3,9,'#8e1f2a');R(g,9,13,1,4,'#8e1f2a');R(g,20,4,2,6,'#8e1f2a');R(g,5,9,18,14,'#6a5436');R(g,5,9,17,13,PA[1]);pt(g,t.tinte[0],14,12.6,'#a02a1c');pt(g,t.tinte[1],14,18.6,'#4a3420')});
 steht('antraege',744,36,32,372,11,function(g,w,h){[[6,2,-1],[14,0,1],[21,3,0]].forEach(function(q,i){R(g,q[0],q[1],10,14,'#6a5436');R(g,q[0],q[1],9,13,PA[i]);R(g,q[0]+2,q[1]+3,5,1,PA[4]);R(g,q[0]+2,q[1]+5,4,1,PA[4])});holz(g,1,11,34,20,101);R(g,1,14,34,2,HD[1]);pt(g,t.antraege,18.5,23,'#24130a');pt(g,t.antraege,18,22,'#fbe9bd');R(g,30,29,8,2,PA[1])});
 // Stühle der fünf
 SITZE.forEach(function(s,i){K.bild({id:'ko-stuhl-'+i,x:s.x-18,y:238,w:36,h:56,fy:292,fuss:{x:s.x-14,y:286,w:28,h:6},raum:'ko',male:function(g){stuhlLehne(g,i,36,56)}});ding('stuhl'+i,s.x-19,240,38,56)});
 K.gehkarte.setze({x:390-L4.RAND,y:278,w:300+2*L4.RAND,h:78},2);
 // Tisch
 K.bild({id:'ko-tisch',x:386,y:288,w:308,h:72,fy:352,fuss:{x:392,y:296,w:296,h:54},raum:'ko',male:function(g){var y,b,i,cx=154,Y=8;for(y=0;y<50;y+=2){b=tischBreite(y);R(g,cx-b-2,Y+y+14,2*b+4,2,'rgba(0,0,0,.4)')}
  for(y=0;y<=50;y++){b=tischBreite(y);R(g,cx-b-1,Y+y,2*b+2,11,O)}for(y=0;y<=50;y++){b=tischBreite(y);R(g,cx-b,Y+y+1,2*b,8,(y&3)?HD[0]:HD[2])}for(i=-7;i<8;i++){var x=i*19,q=50*Math.sqrt(Math.max(0,1-(x/148)*(x/148)));if(q>3){R(g,cx+x,Y+Math.round(q)+2,1,7,HD[3]);R(g,cx+x+8,Y+Math.round(50*Math.sqrt(Math.max(0,1-((x+8)/148)*((x+8)/148))))+4,2,2,ME[2])}}
  for(y=0;y<50;y++){b=tischBreite(y);var p=(y/8)|0,c=HO[[0,2,1,0,2,1,0][p]];R(g,cx-b,Y+y,2*b,1,y%8===7?'#3f2c19':c);if(y%8===0)R(g,cx-b,Y+y,2*b,1,'rgba(255,230,180,.12)')}
  for(i=0;i<90;i++){y=(hs(i,1,7)*46)|0;b=tischBreite(y)-14;if(b>4)R(g,cx-b+(hs(i,2,7)*(2*b-8)|0),Y+y,4+(i%6),1,i%3?'rgba(30,16,8,.28)':'rgba(255,225,170,.12)')}
  R(g,cx-148,Y,296,1,'#a98048');for(y=1;y<50;y++){b=tischBreite(y);R(g,cx-b,Y+y,2,1,'#94703f')}
  // Akten, Münzen, Phiole, Weinrand, Dolch, Kerze, Kartenhaus
  papier(g,28,14,22,13,1);R(g,31,17,14,1,PA[4]);R(g,31,20,10,1,PA[4]);R(g,42,21,5,4,'#8e1f2a');papier(g,46,20,18,11,2);R(g,49,23,11,1,PA[4]);strich(g,24,30,38,26,1,'#fff');
  [[84,20,5],[92,22,3],[99,19,7],[107,23,2]].forEach(function(q){for(var k=0;k<q[2];k++){R(g,q[0]-1,q[1]+7-k*2,9,2,O);R(g,q[0],q[1]+7-k*2,7,1,k&1?ME[3]:ME[4]);R(g,q[0],q[1]+8-k*2,7,1,ME[1])}});R(g,95,33,5,2,ME[3]);
  R(g,132,14,8,12,O);R(g,133,17,6,8,'#4c7a58');R(g,133,17,2,8,'#7fb08a');R(g,134,12,4,3,'#c9a87a');pt(g,'?',136.5,21.5,'#fff');ring(g,116,38,5,1,'rgba(90,20,30,.55)',26);
  papier(g,196,16,24,15,3);R(g,199,19,18,1,'#8e1f2a');R(g,199,22,14,1,PA[4]);R(g,199,25,16,1,PA[4]);strich(g,224,14,214,24,2,EI[4]);R(g,223,12,4,3,ME[2]);R(g,226,9,3,4,'#5b1420');
  scheibe(g,252,24,7,O,3);scheibe(g,252,23,6,'#b0772c',2);R(g,248,22,3,1,ME[4]);R(g,253,23,3,1,ME[3]);kerze(g,274,10,11);R(g,271,20,9,3,O);R(g,272,20,7,2,ME[2]);kerze(g,70,8,9);R(g,67,16,9,3,O);R(g,68,16,7,2,ME[2]);
  R(g,133,32,44,16,'rgba(0,0,0,.35)');R(g,132,30,44,16,O);R(g,133,31,42,14,ME[2]);R(g,133,31,42,1,ME[4]);R(g,135,32,38,12,ME[0]);pt(g,t.du,154.5,38,'#fff0b0',2)}});
 licht('tisch-a',661,294,352.3,9);licht('tisch-b',457,292,352.3,9);
 // Glocke: schwingt beim Läuten, zittert manchmal von selbst
 ruhend('glocke',lebt('glocke',552,290,26,26,5,10,352.5,function(g,f){var d=[0,-2,2,-1,1][f];scheibe(g,13,22,9,'rgba(0,0,0,.3)',2);R(g,5,20,16,3,O);R(g,6,20,14,2,HD[1]);for(var y=0;y<12;y++){var b=[3,4,5,6,6,7,7,7,8,8,10,11][y],x=13+Math.round(d*y/12);R(g,x-b,7+y,2*b,1,O);R(g,x-b+1,7+y,2*b-2,1,y>9?ME[1]:ME[2]);R(g,x-b+2,7+y,2,1,ME[4]);R(g,x+b-3,7+y,2,1,ME[1])}R(g,12,2,3,5,O);R(g,12,2,2,4,'#8e1f2a');if(f===1||f===2){R(g,f===1?0:23,8,2,1,ME[4]);R(g,f===1?1:22,12,1,1,ME[4])}},
  function(t){var s=seit('glocke');if(s<1.6)return[1,0,2,0,1,0,2,0,3,0,4,0,3,0,4,0][Math.floor(s*10)]||0;return 0}));
 // Dein Platz, von hinten gesehen
 steht('platz',510,60,56,392,12,function(g,w,h){[4,48].forEach(function(x){R(g,x,24,8,h-25,O);R(g,x+1,25,6,h-27,HO[1]);R(g,x+1,25,2,h-27,HO[2]);R(g,x-1,22,10,4,O);R(g,x,23,8,2,ME[2])});R(g,9,2,42,46,O);R(g,10,3,40,44,HD[0]);R(g,12,6,36,36,RO[1]);R(g,13,7,34,34,RO[2]);R(g,13,7,34,2,RO[3]);for(var y=13;y<40;y+=9)for(var x=0;x<4;x++){var q=17+x*8+(((y-13)/9)&1?4:0);if(q<45){R(g,q,y,2,2,ME[3]);R(g,q-1,y+2,4,1,RO[1])}}R(g,8,0,44,4,O);R(g,9,1,42,2,ME[3]);scheibe(g,30,2,4,O);scheibe(g,30,2,3,ME[4]);R(g,30,2,1,1,'#8e1f2a');R(g,14,h-9,32,8,'#0d0906');R(g,38,30,6,6,'#8a3a30');strich(g,37,31,44,31,1,PA[1]);strich(g,38,34,44,34,1,PA[1])});
 // Kronleuchter: hängt über allem, Ketten verlieren sich im Dunkel
 var KERZ=[[20,42,9],[42,48,7],[68,50,10],[94,48,6],[116,42,8]];lebt('leuchter',472,172,136,58,1,.001,null,function(g){var i,x;[34,102].forEach(function(q){for(i=0;i<11;i++){g.globalAlpha=Math.min(1,i/7);R(g,q+(i&1)+(q<68?i>>1:-(i>>1)),2+i*3,2,3,EI[i&1?2:3])}});g.globalAlpha=1;for(i=0;i<100;i++){var a=i*.0628;x=Math.round(68+Math.cos(a)*50);var y=Math.round(42+Math.sin(a)*8);R(g,x-1,y,4,5,O)}for(i=0;i<100;i++){a=i*.0628;x=Math.round(68+Math.cos(a)*50);y=Math.round(42+Math.sin(a)*8);R(g,x,y+1,2,Math.sin(a)>0?3:2,Math.sin(a)>0?EI[2]:EI[1]);if(Math.sin(a)>0)R(g,x,y+1,2,1,EI[3])}
  KERZ.forEach(function(q){var x=q[0],y=q[1],h=q[2];schein(g,x,y-h-5,10,.05);R(g,x-4,y-1,9,3,O);R(g,x-3,y-1,7,1,ME[2]);R(g,x-1,y-h,4,h,O);R(g,x-1,y-h,3,h-1,'#e6dcc0');R(g,x-1,y-h,1,h-1,'#fff6da');R(g,x+2,y-h+3,1,3,'#e6dcc0');})},function(){return 0});
 KERZ.forEach(function(q,i){lebt('leuchter-'+i,472+q[0]-4,172+q[1]-q[2]-9,9,10,4,6,null,function(g,f){flamme(g,4,9,f)},function(t){return[0,1,2,3,1,0,3,2][Math.floor(t*6+i*3)&7]})});
 ding('banner',330,66,40,88);ding('urkunde',374,88,40,36);ding('uhr',670,80,30,88);ding('striche',750,118,38,40);ding('klappe',608,A+4,50,28);ding('tafel',488,76,108,102);ding('sanduhr',422,156,26,34);ding('urne',696,184,34,58);ding('tinte',300,336,36,40);ding('antraege',740,338,42,38);ding('leuchter',480,192,120,34);
 ding('tisch',390,296,300,54);ding('glocke',551,288,28,28);ding('platz',508,334,64,64);
 K.ort({id:'ko-banner2',name:TX.dinge.banner.name,sub:TX.dinge.banner.text[1],platzhalter:false,rect:{x:706,y:66,w:42,h:88},tuer:{x:728,y:A+14},anker:{x:728,y:66}})}

// ══════ Der Globus im Saal (KO12): dreht sich, zeigt die echten Klimazonen dieser Welt und öffnet groß (komitee/globus.js). Notausschalter ?ko12=0 ══════
var GLOBUS=!/[?&]ko12=0(?![0-9])/.test(SUCHE),GX=342,GFY=236,ZF=['1d4560','c9dbe0','e8ecea','a39a83','3d5a3f','5e7a40','8b934a','b39a58','a08a4a','d8b878','c0983f','2f6a3a','4f6440','3f6a55','8b7a68','28597a'].map(function(h){return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4),16)]});
function weltZonen(){try{var A=root.AT3SPIEL,k=A&&A.karte&&A.karte(),q=k&&k.gkWelt&&k.gkWelt();if(q&&q.welt&&q.welt.length>=1800000)return q.welt.subarray(1620000,1800000)}catch(e){}return null}      // Klimazone je Erdzelle, gleiche Lage wie weltgen.js ansicht().zon
function kugelMalen(g,f,n,Z){var r=25,d=2*r+1,b=g.createImageData(d,d),x,y,i;for(y=-r;y<=r;y++)for(x=-r;x<=r;x++){var q=x*x+y*y;if(q>r*r+8)continue;i=((y+r)*d+x+r)*4;if(q>(r-1)*(r-1)){b.data[i]=26;b.data[i+1]=18;b.data[i+2]=12;b.data[i+3]=255;continue}
  var z=Math.sqrt(r*r-q),t=.36,Y=y*Math.cos(t)-x*Math.sin(t),X=x*Math.cos(t)+y*Math.sin(t),la=Math.asin(Math.max(-1,Math.min(1,Y/r))),lo=Math.atan2(X,z)+f/n*6.2832,cx=((Math.floor(lo/6.2832*600)%600)+600)%600,cy=Math.max(0,Math.min(299,Math.floor((la/3.1416+.5)*300))),zo;
  if(Z)zo=Z[cy*600+cx];else{var h=Math.sin(cx*.0419+2)*Math.cos(cy*.055)+Math.sin(cx*.0733+cy*.05)*.6+Math.sin(cy*.09-cx*.0314)*.5;zo=cy<22||cy>276?1:h<.25?0:cy<60||cy>240?4:Math.abs(cy-150)<30?11:h>1.1?14:cy<120?5:9}
  var c=ZF[zo]||ZF[0],l=(x+y)*-.012+.95+(z/r-.6)*.35;l=Math.round(l*5)/5;if(zo===0&&(cx+cy)%9===0)l+=.12;b.data[i]=Math.min(255,c[0]*l);b.data[i+1]=Math.min(255,c[1]*l);b.data[i+2]=Math.min(255,c[2]*l);b.data[i+3]=255}return b}
function globusAn(){if(!GLOBUS)return;var t=TX.bild,Z=weltZonen(),n=30;
 steht('globus',GX-32,64,90,GFY,10,function(g,w,h){[[8,2],[52,-2]].forEach(function(q){strich(g,q[0],h-4,32+q[1]*4,h-26,4,O);strich(g,q[0]+1,h-4,33+q[1]*4,h-26,2,HO[0])});R(g,4,h-5,10,4,O);R(g,50,h-5,10,4,O);R(g,5,h-5,8,2,ME[2]);R(g,51,h-5,8,2,ME[2]);R(g,28,h-26,8,16,O);R(g,29,h-25,6,14,HO[2]);
  R(g,12,h-18,40,11,O);R(g,13,h-17,38,9,ME[2]);R(g,13,h-17,38,1,ME[4]);pt(g,t.globus,32,h-12.4,'#24130a')});
 // Messingbogen hinten, Kugel, Achsknöpfe: ein Ding aus n Bildern
 var c=U.leinwand(51*n,51),cg=c.getContext('2d'),i;for(i=0;i<n;i++)cg.putImageData(kugelMalen(cg,i,n,Z),i*51,0);
 var r=U.leinwand(68,68),g=r.getContext('2d');for(i=0;i<150;i++){var a=-1.95+i*.0218;R(g,Math.round(34+Math.cos(a)*30)-2,Math.round(34+Math.sin(a)*30)-2,5,5,O)}for(i=0;i<150;i++){a=-1.95+i*.0218;R(g,Math.round(34+Math.cos(a)*30)-1,Math.round(34+Math.sin(a)*30)-1,3,3,i%12<2?ME[4]:ME[2])}
 [[-1.93,1],[1.21,-1]].forEach(function(q){var x=Math.round(34+Math.cos(q[0])*28),y=Math.round(34+Math.sin(q[0])*28);scheibe(g,x,y,3,O);scheibe(g,x,y,2,ME[4])});
 var rect={x:GX-34,y:GFY-90,w:68,h:68};KK.leben({id:'ko-globuskugel',rect:rect,fps:5,ebene:'sortiert',fy:GFY+.2,male:function(z,t){var s=seit('globus'),f=RUHE?4:Math.floor(t*2.5+(s<1.5?s*20:0))%n;z.drawImage(c,f*51,0,51,51,rect.x+9,rect.y+9,51,51);z.drawImage(r,rect.x,rect.y)}});
 ding('globus',GX-32,GFY-90,64,92)}
function globusAuf(){var A=root.AT3SPIEL,k=A&&A.karte&&A.karte();if(!GLOBUS||!(k&&k.gkWelt&&k.gkWelt()))return false;teile().then(function(o){if(!da())return;var G=root.L4KOGLOBUS;if(!G||!G.da()){antwort(TX.dinge.globus.name,TX.globus.aus);return}if(KK.karteZu)KK.karteZu();G.seite({titel:TX.globus.titel,satz:reihum('globus-satz',TX.globus.satz),t:function(k){return TX.globus[k]}})});return true}

// ══════ Durchgang zur Schatzkammer ══════
function bereit(id){var t=TUER[id];try{return !!(t&&typeof t.oeffne==='function'&&(!t.bereit||t.bereit()))}catch(e){return false}}
function tresorMalen(g){var an=bereit('schatz'),x=52,y=46,i,a;R(g,0,0,104,90,P.wfuge);for(i=0;i<9;i++)[0,1].forEach(function(s){for(var k=0;k<2;k++)R(g,(s?82:1)+k*11,1+i*10,10,9,P.wand[(hs(i,k+s*2,44)*5)|0])});R(g,8,3,88,86,EI[0]);R(g,9,4,86,84,EI[1]);for(i=0;i<40;i++)R(g,10+(hs(i,1,45)*80|0),5+(hs(i,2,45)*80|0),4,1,i%3?'rgba(255,255,255,.05)':'#5c3320');
 for(i=0;i<8;i++){niete(g,12+i*11,6);niete(g,12+i*11,84)}for(i=0;i<6;i++){niete(g,11,18+i*11);niete(g,91,18+i*11)}
 scheibe(g,x,y,39,O);scheibe(g,x,y,38,EI[2]);scheibe(g,x-1,y-1,36,EI[3]);scheibe(g,x,y,35,EI[2]);scheibe(g,x,y,31,O);scheibe(g,x,y,30,'#2b2c32');scheibe(g,x-2,y-3,26,'#33343a');for(i=0;i<16;i++){a=i*.3927;niete(g,Math.round(x+Math.cos(a)*34)-1,Math.round(y+Math.sin(a)*34)-1,ME[4])}
 for(i=0;i<34;i++){a=hs(i,3,46)*6.28;var r=hs(i,4,46)*27;R(g,(x+Math.cos(a)*r)|0,(y+Math.sin(a)*r)|0,3,1,i%4?'rgba(255,255,255,.06)':'#6b3a24')}R(g,x-29,y-20,7,9,EI[0]);R(g,x-28,y-19,6,7,EI[3]);R(g,x-29,y+12,7,9,EI[0]);R(g,x-28,y+13,6,7,EI[3]);
 R(g,x-12,y+23,24,13,O);R(g,x-11,y+24,22,11,EI[2]);R(g,x-9,y+26,18,8,'#080604');R(g,x-9,y+26,18,3,ME[1]);R(g,x-2,y+27,4,1,ME[4]);      // Klappe für den Goldsack
 scheibe(g,x,y-33,4,O);scheibe(g,x,y-33,3,an?'#7fc05a':'#8e1f2a');R(g,x-1,y-35,1,1,'#fff')}
function radMalen(g,f){var a0=f*.1309,x=20,y=20,i;scheibe(g,x+1,y+2,14,'rgba(0,0,0,.3)');for(i=0;i<6;i++){var a=a0+i*1.0472;strich(g,x,y,x+Math.cos(a)*17,y+Math.sin(a)*17,3,O);strich(g,x,y,x+Math.cos(a)*16,y+Math.sin(a)*16,2,ME[3]);scheibe(g,Math.round(x+Math.cos(a)*17),Math.round(y+Math.sin(a)*17),2,ME[4])}ring(g,x,y,12,4,O,70);ring(g,x,y,12,2,ME[3],70);scheibe(g,x,y,4,O);scheibe(g,x,y,3,ME[4])}
function schatzAn(){var t=TX.bild;
 wand('schild-schatz',908,34,96,42,function(g){schild(g,3,12,90,27,t.schild.schatz,23,11)});
 wand('tresor',904,A-90,104,90,tresorMalen);
 ruhend('schatz',lebt('tresorrad',936,A-64,40,40,8,8,A+.1,radMalen,function(t){var s=seit('schatz');if(s<1.4)return s<.7?Math.floor(s*10):Math.max(0,7-Math.floor((s-.7)*10));return t%23<.5?1:0}));
 wand('lumpen',882,120,20,46,function(g){R(g,8,0,4,3,EI[3]);for(var y=0;y<34;y++){var b=y<3?3+y:y<7?6+(y-3):9;R(g,10-b,3+y,2*b,1,O);R(g,11-b,3+y,2*b-2,1,'#6a5f48');R(g,11-b,3+y,2,1,'#857858');if(y>5)[5,9,14].forEach(function(q,i){R(g,q+((y>>3)&1),3+y,1,1,i===1?O:'#4d4433')})}scheibe(g,10,7,4,O,3);scheibe(g,10,8,3,'#3a3226',2);R(g,3,14,6,6,O);R(g,4,15,4,4,'#a3323c');R(g,11,20,6,7,O);R(g,12,21,4,5,'#3b6a7a');R(g,3,28,6,6,O);R(g,4,29,4,4,ME[3]);R(g,6,16,1,1,'#fff');R(g,13,23,1,1,'#fff');for(y=0;y<5;y++)R(g,1+y*4,37,3,1+(hs(y,3,3)*4|0),'#6a5f48');R(g,1,24,2,1,'#6a5f48')});
 wand('schloesser',1012,116,40,34,function(g){R(g,0,4,40,2,EI[0]);R(g,0,4,40,1,EI[3]);[[3,6,7],[11,8,9],[21,6,6],[28,9,8],[5,19,8],[16,22,7],[26,21,9]].forEach(function(q,i){var x=q[0],y=q[1],w=q[2];R(g,x+1,y,1,4,EI[4]);R(g,x+w-2,y,1,4,EI[4]);R(g,x+1,y-1,w-2,1,EI[4]);R(g,x,y+3,w,w-1,O);R(g,x+1,y+4,w-2,w-3,i&1?EI[2]:ME[2]);R(g,x+1,y+4,w-2,1,i&1?EI[4]:ME[4]);R(g,x+(w>>1),y+6,1,2,O)})});
 steht('schale',872,20,13,210,7,function(g,w,h){scheibe(g,10,5,9,O,4);scheibe(g,10,5,8,'#8a5a2e',3);scheibe(g,10,4,7,'#3a2616',2);R(g,3,6,14,4,HD[1]);R(g,9,4,4,2,ME[3]);R(g,10,3,1,1,EI[4])});
 steht('kisten',1006,48,48,226,13,function(g,w,h){holz(g,2,20,28,27,111);R(g,2,24,28,2,HD[2]);R(g,2,40,28,2,HD[2]);R(g,6,28,20,10,'#6a5436');R(g,6,28,19,9,PA[1]);pt(g,t.iou,16,32.6,'#a02a1c');holz(g,24,26,23,21,112);R(g,24,30,23,1,HD[2]);pt(g,t.iou,36.5,38,'#fbe9bd');holz(g,8,4,22,17,113,HD);R(g,12,1,8,5,PA[0]);R(g,19,0,6,6,PA[2]);R(g,14,3,4,1,PA[4])});
 steht('wache',1010,40,56,338,10,function(g,w,h){strich(g,34,h-3,37,4,2,HO[2]);R(g,36,0,4,7,EI[4]);R(g,37,0,1,8,EI[2]);[6,24].forEach(function(x){strich(g,x,h-2,x+(x<9?2:-2),h-20,2,HD[1])});R(g,3,h-24,26,5,O);R(g,4,h-23,24,3,HO[0]);scheibe(g,16,h-31,8,O,8);scheibe(g,16,h-31,7,EI[2],7);R(g,9,h-31,14,2,EI[3]);R(g,12,h-29,9,6,'#0d0906');R(g,15,h-30,2,7,EI[3]);R(g,14,h-42,4,5,'#8e1f2a');R(g,12,h-40,2,4,'#a3323c');R(g,18,h-40,3,4,'#7e1f28');R(g,2,h-17,28,15,'#6a5436');R(g,2,h-17,27,14,PA[1]);pt(g,t.wache[0],16,h-13,'#4a3420');pt(g,t.wache[1],16,h-6.6,'#a02a1c')});
 steht('pfeil',888,46,42,352,8,function(g,w,h){R(g,21,14,5,h-16,O);R(g,22,14,3,h-17,HD[1]);R(g,16,h-4,15,3,'#4a4038');R(g,2,3,38,15,O);for(var i=0;i<7;i++)R(g,40+i,3+i,1,15-2*i,O);R(g,3,4,37,13,HO[2]);for(i=0;i<6;i++)R(g,40+i,4+i,1,13-2*i,HO[2]);R(g,3,4,37,1,'rgba(255,225,170,.3)');pt(g,t.pfeil,22,11,'#24130a');niete(g,22,5)});
 ding('lumpen',878,116,28,52);ding('schloesser',1010,112,44,40);ding('schale',866,192,32,24);ding('kisten',1002,178,56,52);ding('wache',1006,282,48,60);ding('pfeil',886,308,50,48);tuerOrt('schatz',910,A-88,92,88)}

// ══════ Archiv mit Geheimtür ══════
var BU=['#8a5a2e','#5b1420','#c9b483','#33263f','#6b5a2e','#3b4a32','#7a4a2a','#24384a'];
function buecher(g,x,y,w,h,s){var q=0,i=0;R(g,x,y,w,h,'#140c07');while(q<w-3){var b=3+(hs(i,1,s)*4|0),z=hs(i,2,s),l=h-2-(hs(i,3,s)*6|0),c=BU[(hs(i,4,s)*8)|0];if(q+b>w)b=w-q;if(z<.07){q+=5;i++;continue}
  if(z>.9&&q+9<w){for(var k=0;k<3;k++){scheibe(g,x+q+4,y+h-3-k*4,3,PA[k%3],1);R(g,x+q+4,y+h-3-k*4,1,1,PA[4])}q+=9;i++;continue}
  R(g,x+q,y+h-l,b,l,O);R(g,x+q,y+h-l,b-1,l,c);R(g,x+q,y+h-l,1,l,'rgba(255,235,200,.22)');if(b>3){R(g,x+q,y+h-l+3,b-1,1,ME[2]);if(z>.4)R(g,x+q,y+h-4,b-1,1,ME[1])}q+=b;i++}R(g,x,y,w,2,'rgba(0,0,0,.45)');R(g,x,y+h,w,2,HO[2]);R(g,x,y+h+2,w,1,O)}
function geheimMalen(g){var auf=bereit('kult')?1:0,i,y,w=54-auf*14,x=74-w;R(g,0,2,74,94,O);R(g,2,4,72,92,'#0a0604');for(i=0;i<x+4;i+=2){var u=i/(x+4);R(g,2+i,6,2,90,u<.25?'#f0b848':u<.5?'#c97a2a':u<.75?'#7a3c16':'#3a1a0c')}for(i=0;i<5;i++)R(g,3,14+i*17,6,1,'#ffe9a8');
 for(i=0;i<w;i++){var d=(i*5/w)|0;R(g,x+i,2+d,1,92-d,O)}for(i=1;i<w-1;i++){d=(i*5/w)|0;R(g,x+i,3+d,1,90-d,i<3?HO[2]:i>w-5?HO[3]:HO[1])}[8,29,50,71].forEach(function(q,j){buecher(g,x+5,q+2,w-10,16,130+j)});R(g,x,3,1,90,'#f6c24a');R(g,x+1,20,1,60,'rgba(246,194,74,.4)')}
function archivAn(){var t=TX.bild;
 wand('schild-archiv',72,448,124,42,function(g){schild(g,3,12,118,27,t.schild.archiv,24,11)});
 wand('regal',48,C-94,86,94,function(g){holz(g,0,0,86,94,121);R(g,0,0,86,5,HO[2]);R(g,0,5,86,1,O);[7,28,49,70].forEach(function(y,j){buecher(g,5,y,76,18,122+j)});R(g,1,91,84,3,'rgba(0,0,0,.35)');for(var i=0;i<7;i++){R(g,80-i,6+i,1,1,'rgba(220,220,220,.35)');R(g,80-i*2,6,1,1+(i>>1),'rgba(220,220,220,.3)')}});
 wand('geheim',136,C-96,74,96,geheimMalen);
 lebt('geheimlicht',134,C-96,30,128,4,5,C+.1,function(g,f){for(var i=0;i<4;i++)R(g,3,4,10+i*4+(f&1)*2,92,'rgba(255,190,80,'+[.05,.09,.06,.12][f]+')');for(i=0;i<16;i++)R(g,2+i,97+i*2,14-(i>>1),2,'rgba(255,180,80,'+(.14-i*.007+f*.01).toFixed(3)+')')},function(t){var s=seit('kult');if(s<1.8)return s<.15?0:-1;return[0,1,3,2,1,0,2,3][Math.floor(t*5)&7]});
 steht('leiter',58,22,104,C+18,6,function(g,w,h){strich(g,1,h-3,6,2,3,O);strich(g,16,h-3,17,2,3,O);strich(g,2,h-3,7,2,1,HO[2]);strich(g,17,h-3,18,2,1,HO[2]);for(var i=0;i<9;i++){var y=10+i*10,x=6-(y/h*4.5|0);if(i===6){R(g,x+2,y,5,2,HO[1]);continue}R(g,x+1,y,13,3,O);R(g,x+2,y,12,1,HO[0])}});
 steht('pult',56,62,46,660,14,function(g,w,h){[5,50].forEach(function(x){R(g,x,24,7,h-25,O);R(g,x+1,24,5,h-27,HD[1])});holz(g,3,20,56,12,141,HD);R(g,26,24,8,4,ME[2]);holz(g,0,15,62,7,142,null,1);R(g,10,6,30,11,O);R(g,11,6,14,9,PA[0]);R(g,26,6,13,9,PA[1]);for(var i=0;i<4;i++){R(g,13,8+i*2,10-(i&1)*3,1,PA[4]);R(g,28,8+i*2,9-i,1,PA[4])}R(g,34,11,4,3,'#1a1a1a');R(g,24,6,2,10,'#8a5a2e');R(g,42,10,6,6,O);R(g,43,11,4,4,'#24384a');strich(g,46,10,50,2,1,'#fff');kerze(g,53,5,10);R(g,50,13,9,3,ME[1]);R(g,1,22,20,10,'#6a5436');R(g,1,22,19,9,PA[1]);pt(g,t.ruhe,11,26.6,'#a02a1c')});licht('pult',110,614,660.3,10);
 steht('rollen',46,28,34,716,9,function(g,w,h){[[4,6,14],[9,1,18],[14,4,16],[19,0,18],[23,7,12]].forEach(function(q,i){R(g,q[0]-1,q[1],6,q[2]+4,O);R(g,q[0],q[1]+1,4,q[2]+3,PA[i%3]);scheibe(g,q[0]+2,q[1]+1,2,PA[3],1);R(g,q[0],q[1]+8,4,2,i&1?'#8e1f2a':'#3b5a6a')});for(var y=14;y<h-1;y++){var b=13-(y>24?(y-24)>>2:0);R(g,14-b,y,2*b,1,O);for(var x=-b+1;x<b-1;x+=3)R(g,14+x,y,2,1,((x+b)/3+(y>>1)&1)?'#a08048':'#7d6234')}});
 steht('reisswolf',112,34,28,718,10,function(g,w,h){for(var i=0;i<22;i++)strich(g,3+i*1.3,10+(i%3),1+(hs(i,1,2)*28|0),hs(i,2,2)*7|0,1,PA[i%4]);holz(g,1,9,32,18,151);R(g,1,12,32,1,HD[1]);pt(g,t.reisswolf,17.5,19,'#24130a');pt(g,t.reisswolf,17,18,'#fbe9bd');R(g,-1,h-2,5,1,PA[1]);R(g,28,h-1,6,1,PA[2])});
 ding('regal',48,C-94,84,92);ding('leiter',54,C-60,24,80);ding('pult',54,614,66,48);ding('rollen',42,682,34,38);ding('reisswolf',108,688,42,34);tuerOrt('kult',136,C-96,74,100)}

// ══════ Strategiezimmer ══════
function korkMalen(g){var i,t=TX.bild;R(g,2,2,442,98,'rgba(0,0,0,.4)');holz(g,0,0,444,98,161,HD,1);R(g,5,5,434,88,O);R(g,6,6,432,86,'#6d4a2a');for(i=0;i<1500;i++)R(g,6+(hs(i,1,4)*429|0),6+(hs(i,2,4)*84|0),2,1,['rgba(0,0,0,.2)','rgba(255,220,160,.13)','#5f3f22','#7d5833'][i&3]);
 // helle Stellen alter Zettel, Nadellöcher, vergessene Fäden, eine Papierecke
 [[50,14,58,44],[140,36,56,42],[230,12,60,44],[18,62,24,22],[206,64,20,20]].forEach(function(q,k){R(g,q[0],q[1],q[2],q[3],'rgba(255,226,170,.10)');R(g,q[0],q[1],q[2],1,'rgba(255,226,170,.14)');R(g,q[0]+2,q[1]+q[3]-2,2,2,O);R(g,q[0]+q[2]-3,q[1]+2,2,2,O)});
 for(i=0;i<70;i++)R(g,8+(hs(i,5,4)*300|0),8+(hs(i,6,4)*82|0),1,1,'#2a1a10');strich(g,112,16,132,30,1,'#a3222a');strich(g,132,30,136,44,1,'#a3222a');strich(g,292,20,300,34,1,'#a3222a');R(g,204,66,7,5,PA[1]);R(g,205,65,2,2,ME[3]);
 PUNKTE.naegel.forEach(function(n,k){var x=n.x-318,y=n.y-482;R(g,x-1,y+1,6,5,'rgba(0,0,0,.4)');scheibe(g,x,y,3,O);scheibe(g,x,y,2,ME[3]);R(g,x-1,y-1,1,1,'#fff');R(g,x-6,y-14,12,9,ME[0]);R(g,x-5,y-13,10,7,ME[2]);for(var j=0;j<=k;j++)R(g,x-k-1+j*2+(k?0:1),y-12,1,5,'#24130a')});
 R(g,314,0,8,98,O);R(g,315,1,6,96,HD[0]);R(g,315,1,1,96,HO[2]);pt(g,t.fertig,381,14,'#24130a');pt(g,t.fertig,380,13,'#f3e2b8');for(i=0;i<8;i++){var x=330+(i%4)*27,y=22+(i>>2)*35;R(g,x,y,20,28,'rgba(255,226,170,.07)');for(var k=0;k<20;k+=4){R(g,x+k,y,2,1,'rgba(243,226,184,.35)');R(g,x+k,y+27,2,1,'rgba(243,226,184,.35)')}for(k=0;k<28;k+=4){R(g,x,y+k,1,2,'rgba(243,226,184,.35)');R(g,x+19,y+k,1,2,'rgba(243,226,184,.35)')}R(g,x+9,y+3,2,2,ME[1])}
 R(g,4,93,436,3,HO[2]);R(g,30,90,8,4,'#8e1f2a');R(g,29,89,1,6,HO[2]);R(g,38,89,1,6,HO[2]);strich(g,34,94,40,97,1,'#a3222a');R(g,180,91,9,2,'#fff');R(g,262,88,13,6,O);R(g,263,89,11,4,HD[0]);for(i=0;i<5;i++)R(g,264+i*2,87+(i&1),1,3,ME[3]);[[1,1],[439,1],[1,92],[439,92]].forEach(function(q){niete(g,q[0]+1,q[1]+1,ME[4])})}
function rad(g,f,r){var x=r+1,y=r+1,d,e;for(d=-r;d<=r;d++)for(e=-r;e<=r;e++){var q=Math.sqrt(d*d+e*e);if(q>r+.2)continue;var a=(Math.atan2(d,e)-f*.0524*2+12.566)%6.2832,k=(a/.7854)|0,c=q>r-1?O:q>r-3?ME[2]:q<3?ME[4]:[RO[2],PA[1],'#3b4a32',PA[2],'#33263f',PA[1],'#a8763a',PA[2]][k];if(q<r-3&&q>=3&&a%.7854<1.1/q)c=O;R(g,x+e,y+d,1,1,c)}}
function strategieAn(){var t=TX.bild;
 wand('schild-strategie',464,440,152,42,function(g){schild(g,3,12,146,27,t.schild.strategie,25,11)});
 wand('kork',318,C-106,444,100,korkMalen);
 steht('kartentisch',476,140,58,676,20,function(g,w,h){var i;[8,122].forEach(function(x){R(g,x,34,10,h-35,O);R(g,x+1,34,8,h-37,HD[1]);R(g,x+1,34,2,h-37,HD[0]);R(g,x-2,h-6,14,5,O);R(g,x-1,h-5,12,3,HD[0])});R(g,18,h-14,104,4,O);R(g,18,h-13,104,2,HD[1]);holz(g,0,34,w,9,171,HD,1);holz(g,0,4,w,32,172,null,1);
  R(g,9,7,120,25,'#6a5436');R(g,9,7,119,24,'#d9c48c');for(i=0;i<70;i++)R(g,10+(hs(i,1,8)*114|0),8+(hs(i,2,8)*21|0),3,1,i&1?'#cdb57a':'#e6d6a4');[[24,12,14,3],[34,17,16,5],[28,22,9,3]].forEach(function(q){scheibe(g,q[0],q[1],q[2]/1.6|0,'#8fa05a',q[3])});for(i=0;i<6;i++){R(g,66+i*5,13+(i&1)*2,4,2,'#8a6a3a');R(g,67+i*5,12+(i&1)*2,2,1,'#e6d6a4')}scheibe(g,108,14,12,'#5f8a96',4);scheibe(g,107,13,8,'#7aa6b0',2);strich(g,52,30,60,20,1,'#5f8a96');strich(g,60,20,96,16,1,'#5f8a96');
  for(i=0;i<9;i++)R(g,36+i*7,24-(i>4?i-4:0),4,1,'#8e1f2a');R(g,97,18,5,1,'#8e1f2a');R(g,99,16,1,5,'#8e1f2a');scheibe(g,82,27,5,'rgba(110,20,40,.5)',2);
  [[32,18,RO[2]],[38,16,RO[2]],[44,20,RO[2]],[88,22,'#24384a'],[93,24,'#24384a']].forEach(function(q){R(g,q[0]-1,q[1]-7,5,9,O);R(g,q[0],q[1]-3,3,4,q[2]);R(g,q[0],q[1]-6,3,3,'#c79a68');R(g,q[0],q[1]-3,1,4,'rgba(255,255,255,.2)')});strich(g,104,18,108,4,2,EI[4]);R(g,105,3,8,2,ME[2]);R(g,108,0,3,4,'#5b1420');R(g,4,3,4,4,PA[1]);R(g,3,5,2,28,PA[2]);R(g,126,6,4,27,PA[2]);R(g,70,32,34,3,ME[1]);for(i=0;i<8;i++)R(g,72+i*4,32,1,2,O);kerze(g,14,0,9);R(g,11,8,9,3,O);R(g,12,8,7,2,ME[2])});licht('karte',491,612,676.3,10);
 steht('korb',332,30,36,640,9,function(g,w,h){[[3,6],[10,1],[17,4],[22,8],[12,8],[6,10]].forEach(function(q,i){scheibe(g,q[0]+3,q[1]+4,4,O);scheibe(g,q[0]+3,q[1]+4,3,PA[i%3]);R(g,q[0]+2,q[1]+3,3,1,PA[4]);R(g,q[0]+4,q[1]+5,2,1,PA[3])});for(var y=13;y<h-1;y++){var b=14-((y-13)>>3);R(g,15-b,y,2*b,1,O);for(var x=-b+1;x<b-1;x+=4)R(g,15+x,y,3,1,(((x+b)>>2)+(y>>1)&1)?'#a08048':'#7d6234')}R(g,2,18,26,15,'#6a5436');R(g,2,18,25,14,PA[1]);pt(g,t.plaene[0],15,22,'#4a3420');pt(g,t.plaene[1],15,28.6,'#a02a1c')});
 steht('rad',696,52,78,654,9,function(g,w,h){strich(g,24,40,8,h-3,4,O);strich(g,25,40,40,h-3,4,O);strich(g,25,40,9,h-3,2,HO[0]);strich(g,26,40,41,h-3,2,HO[1]);R(g,12,h-14,28,3,HD[0]);scheibe(g,26,27,24,O);R(g,23,0,7,5,O);R(g,24,0,5,4,'#8e1f2a');R(g,26,4,1,3,'#8e1f2a')});
 ruhend('rad',lebt('raddreh',699,580,46,46,15,15,654.2,function(g,f){rad(g,f*.5,22)},function(t){var s=seit('rad');if(s<2.6)return Math.floor(18*(1-Math.pow(1-s/2.6,3))*2.5)%15;var q=t%9;return Math.floor(t/9)*2%15+(q<.6?1:0)}));
 steht('fernrohr',650,42,46,716,9,function(g,w,h){strich(g,20,22,6,h-3,2,HD[0]);strich(g,20,22,21,h-2,2,HO[1]);strich(g,20,22,34,h-3,2,HD[0]);strich(g,31,27,8,5,7,O);strich(g,32,28,9,6,5,ME[2]);strich(g,32,27,9,5,1,ME[4]);strich(g,13,8,17,12,6,ME[1]);R(g,5,2,9,9,O);R(g,6,3,7,7,'#7aa6b0');R(g,7,4,2,2,'#dff');R(g,18,20,6,5,EI[2]);R(g,10,29,22,14,'#6a5436');R(g,10,29,21,13,PA[1]);pt(g,t.weit[0],21,32.6,'#4a3420');pt(g,t.weit[1],21,38.6,'#a02a1c')});
 steht('bank',392,62,26,716,10,function(g,w,h){[6,50].forEach(function(x){R(g,x,12,7,h-13,O);R(g,x+1,12,5,h-15,HD[1])});holz(g,0,8,62,7,181,null,1);R(g,6,3,24,6,O);R(g,7,4,22,4,RO[2]);R(g,7,4,22,1,RO[3]);R(g,14,5,8,1,RO[1]);R(g,18,12,44,9,'#6a5436');R(g,18,12,43,8,PA[1]);pt(g,t.denken,40,16,'#a02a1c')});
 ding('wand',318,C-106,314,100);ding('fertig',634,C-106,128,100);ding('kartentisch',474,616,144,62);ding('korb',328,602,38,42);ding('rad',692,576,60,82);ding('fernrohr',646,668,50,50);ding('bank',388,684,70,36)}

// ══════ Reservebogen (zugemauert, nur ein Witz; offen erst, wenn dort eine Karte angemeldet und bereit ist) ══════
function mauerMalen(g){var auf=bereit('reserve'),x,y,i,k,w=88,h=92;for(i=0;i<9;i++)[0,w+4].forEach(function(q){R(g,q,h-10-i*9,10,9,P.wfuge);R(g,q+1,h-9-i*9,8,7,hs(i,q,5)>.5?'#7a6a5a':'#6e604f');R(g,q+1,h-9-i*9,8,1,'rgba(255,235,200,.12)')});R(g,0,0,102,12,P.wfuge);for(i=0;i<10;i++){R(g,i*10+1,1+(i%3===1?0:1),9,9,P.wand[1+(i%3)]);R(g,i*10+1,2,9,1,'rgba(255,235,200,.12)')}R(g,47,0,9,13,'#7a6a5a');
 R(g,10,12,82,h-12,'#1c1512');if(auf){for(i=0;i<6;i++)R(g,16+i*3,20+i*3,70-i*6,h-20-i*3,['#17110d','#130e0b','#100c09','#0c0907','#090705','#060403'][i]);for(i=0;i<7;i++)R(g,10+(hs(i,1,3)*70|0),h-6-(i&1)*3,10,5,'#6b4a3a');return}
 for(y=13,k=0;y<h;y+=8,k++)for(x=k&1?2:10;x<92;x+=16){var a=Math.max(10,x),b=Math.min(92,x+15),z=hs(k,x,71);if(b-a<2)continue;R(g,a,y,b-a,7,['#6b4a3a','#75523f','#604234','#7d5a45'][(z*4)|0]);R(g,a,y,b-a,1,'rgba(255,220,180,.16)');R(g,a,y+6,b-a,1,'rgba(0,0,0,.25)');if(z>.8)R(g,a+2,y+3,3,1,'rgba(0,0,0,.35)');if(z<.2)R(g,a+4,y+6,5,2,'#a89a86')}
 for(i=0;i<24;i++)R(g,11+(hs(i,8,71)*78|0),13+(hs(i,9,71)*76|0),2,1,i&1?'#8f8270':'#a89a86');R(g,10,12,82,5,'rgba(0,0,0,.35)')}
function reserveAn(){var t=TX.bild;
 wand('schild-reserve',905,446,102,42,function(g){schild(g,3,12,96,27,t.schild.reserve,26,11)});
 wand('mauer',905,C-92,102,92,mauerMalen);
 // ein Stein sitzt locker
 ruhend('reserve',lebt('stein',955,C-39,18,16,3,8,C+.1,function(g,f){if(!f)return;R(g,1,1,16,9,'#120d0a');R(g,2+(f===2?1:0),1,14,7,'#7d5a45');R(g,2,1,14,1,'rgba(255,220,180,.2)');R(g,4+f*3,10+f*2,1,1,'#a89a86');R(g,11-f,11+f,1,1,'#a89a86')},function(t){if(bereit('reserve'))return-1;var s=seit('reserve'),q=t%11;return s<.8?1+(Math.floor(s*8)&1):q<1?1+(Math.floor(q*2)&1):0}));
 wand('rechnung',862,C-72,32,36,function(g){papier(g,2,3,27,30,9);R(g,14,1,3,4,EI[3]);pt(g,t.rechnung[0],15,12,'#4a3420');R(g,6,18,18,1,PA[4]);pt(g,t.rechnung[1],15.5,23,'#a02a1c');pt(g,t.rechnung[2],15.5,29.6,'#a02a1c')});
 wand('wurzel',1016,C-92,34,62,function(g){var x=20,y;for(y=0;y<58;y+=2){x+=hs(y,1,6)<.35?-1:hs(y,1,6)>.65?1:0;R(g,x,y,y<30?2:1,2,P.wurzel);if(hs(y,2,6)>.8)strich(g,x,y,x+(y&4?7:-7),y+5,1,P.wurzel)}});
 steht('ziegel',1012,42,26,630,10,function(g,w,h){[[0,3,3],[7,2,2],[14,1,1]].forEach(function(r,j){for(var i=0;i<3-j;i++){var x=2+j*7+i*13,y=h-9-j*8;R(g,x,y,13,8,O);R(g,x+1,y+1,11,6,['#75523f','#6b4a3a','#7d5a45'][(i+j)%3]);R(g,x+1,y+1,11,1,'rgba(255,220,180,.2)')}})});
 steht('moertel',884,24,26,618,8,function(g,w,h){strich(g,16,8,21,0,2,HO[1]);R(g,3,7,18,h-9,O);R(g,4,8,16,h-11,EI[2]);R(g,4,8,3,h-11,EI[3]);R(g,4,14,16,1,EI[1]);scheibe(g,12,8,8,'#9a8d7a',2);R(g,8,6,7,2,'#b0a390');R(g,1,h-3,5,2,'#9a8d7a');R(g,13,5,4,4,EI[4])});
 steht('vesper',984,34,34,708,9,function(g,w,h){[5,26].forEach(function(x){strich(g,x,h-2,x+(x<9?2:-2),14,2,HD[1])});R(g,1,11,32,5,O);R(g,2,12,30,3,HO[0]);R(g,2,12,30,1,HO[2]);R(g,5,6,12,6,O);R(g,6,7,10,4,'#b98a4a');R(g,6,7,10,1,'#d8ae6a');R(g,14,7,3,3,'#efe0b6');R(g,18,8,6,4,'#e0b84a');R(g,20,9,1,1,'#a8842c');kerze(g,27,3,9)});licht('vesper',1012,674,708.3,10);
 ding('rechnung',858,C-74,38,40);ding('ziegel',1008,602,50,32);ding('moertel',878,588,34,34);ding('vesper',980,674,42,38);tuerOrt('reserve',905,C-92,102,92)}

// ╔══════════════════════════════════════════════════════════════════════════════════════════════════════════════╗
// ║ STELLE TISCH (KO6): Redner am Tisch, Knopf „Take your seat“, Bühne öffnen. Wartet nichts, antwortet der Tisch mit einem Spruch.
// ║ tischAn(K): bei jedem Aufbau der Karte · tischTipp(id): 'tisch', 'platz', 'glocke' angetippt, true = erledigt (dann kein Spruch) · tischAuf(id): L4KOMITEE.vortrag(id), true = Bühne offen
// ╚══════════════════════════════════════════════════════════════════════════════════════════════════════════════╝
// KO6: Wartet ein Thema, steht sein Redner auf dem Podest und unten liegt der Streifen „Take your seat“; läuft nur ein Ziel, führt der Streifen zur Wand. Antippen von Tisch, Platz oder Glocke tut dasselbe.
// Der Vortrag kommt fertig aus dem Weltkern (kern.komiteeDaten), die Wahl geht als koWaehle zurück, danach hängt der Zettel an der Wand. Solange etwas offen ist, steht die Weltuhr und die Karte zeichnet nicht.
// Alles führt zur Wand aus KO7 (wandZeig); mit ?ko7=0 zeigt zurWand sie wie in KO6, ohne Sprünge und Chronik. Speicher: nur der Redner ganz, von den Gästen am Tisch nur die sitzenden Bilder (GAST).
var SITZT=null,TXM=null,TXM_V=null,BUEHNE=null,GAST={},GASTDA={};
function kern(){var S=root.AT3SPIEL;return S&&S.kern&&S.kern()||null}
function meldung(){var k=kern();return k&&k.zustand&&k.zustand.komitee||null}
function wartet(){var m=meldung(),S=m&&m.stapel||[];return S.filter(function(s){return s.art==='wahl'})[0]||S[0]||null}
function tz(k,p){var s=TXM&&TXM[k];return s==null?k:String(s).replace(/\{(\w+)\}/g,function(m,x){return p&&p[x]!=null?p[x]:m})}
// Texte aller angemeldeten Phasen (komitee-liste.js); fehlt eine Datei, reden die anderen weiter
function texte(){return TXM_V||(TXM_V=skript('komitee-liste.js','AT3KOMITEELISTE').then(function(){var P=['sprache/komitee-manager-en.json'];(root.AT3KOMITEELISTE||[]).forEach(function(e){if(e.text&&P.indexOf(e.text)<0)P.push(e.text)});return Promise.all(P.map(function(p){return holen(p).catch(function(){return{}})}))}).then(function(L){TXM=Object.assign.apply(null,[{}].concat(L));return TXM}))}
// Ein Gast am Tisch: nur seine Bilder im Sitzen, klein neu gepackt; der große Bogen wird gleich wieder losgelassen
function gast(k){return GAST[k]||(GAST[k]=figur(k).then(function(f){var d=f.daten,F={},b=[],x=0,h=0,nr={},c=D.createElement('canvas');['sitzen','zuhoeren','ruf','sitzReden'].forEach(function(n){var o=d.folgen[n];if(o)F[n]=Object.assign({},o,{b:o.b.map(function(i){if(nr[i]==null){nr[i]=b.length;var q=d.b[i].slice();q[0]=x;q[1]=0;b.push([q,d.b[i]]);x+=q[2]+2;h=Math.max(h,q[3])}return nr[i]})})});
  c.width=x;c.height=h;var g=c.getContext('2d');b.forEach(function(q){g.drawImage(f.bild,q[1][0],q[1][1],q[1][2],q[1][3],q[0][0],0,q[1][2],q[1][3])});delete BILD[k];
  return new Promise(function(ja){c.toBlob(function(l){c.width=c.height=0;ja(GASTDA[k]={bild:root.URL.createObjectURL(l),daten:Object.assign({},d,{b:b.map(function(q){return q[0]}),folgen:F,marotten:['zuhoeren','ruf'].filter(function(n){return F[n]})})})})})}).catch(function(e){delete GAST[k];throw e}))}
function gaeste(){return['voss','greasepalm','synergus','keeneye','bliss'].reduce(function(p,k){return p.then(function(){return gast(k).catch(function(){})})},Promise.resolve())}
function rednerAuf(s){figur(s.figur).then(function(f){if(!da()||!SITZT||SITZT.figur!==s.figur)return;var K=KK,d=f.daten,L=d.folgen.stehen.b.concat(d.folgen.reden?d.folgen.reden.b:[]),n=d.folgen.stehen.b.length,m=L.length,p=PUNKTE.redner,l=0,o=0,u=0,r=0;L.forEach(function(i){var b=d.b[i];l=Math.max(l,b[4]);r=Math.max(r,b[2]-b[4]);o=Math.max(o,b[5]);u=Math.max(u,b[3]-b[5])});var w=l+r,h=o+u,c=U.leinwand(w*m,h),g=c.getContext('2d');
  L.forEach(function(i,j){var b=d.b[i];g.drawImage(f.bild,b[0],b[1],b[2],b[3],j*w+l-b[4],o-b[5],b[2],b[3])});delete BILD[s.figur];
  // alle neun Sekunden redet er kurz mit sich selbst
  K.entferne('ko-redner');K.leben({id:'ko-redner',rect:{x:p.x-l/2,y:p.y-o/2,w:w/2,h:h/2},fps:6,ebene:'sortiert',fy:p.y,male:function(z,t){var q=RUHE?0:Math.floor(t*6),e=q%54,i=e>=54-2*(m-n)&&m>n?n+(e-54+2*(m-n))%(m-n):(q>>1)%n;z.drawImage(c,i*w,0,w,h,p.x-l/2,p.y-o/2,w/2,h/2)}});K.neuZeichnen()}).catch(function(e){if(root.console)console.warn('KO6 Redner:',e)})}
function streifen(){var k=karteEl(),m=meldung(),s=wartet(),z=!s&&m&&m.ziele[0]||null,e=D.getElementById('koSitz');if(e)e.remove();if(!k||!m){SITZT=null;return}
 if(SITZT&&(!s||SITZT.figur!==s.figur)){KK.entferne('ko-redner');SITZT=null;KK.neuZeichnen()}if(s&&!SITZT){SITZT=s;rednerAuf(s)}if(!s&&!z)return;
 e=D.createElement('div');e.id='koSitz';e.style.cssText='position:absolute;left:8px;right:8px;bottom:8px;max-width:440px;display:flex;align-items:center;gap:10px;background:var(--papier);border:3px solid var(--rand);box-shadow:inset 0 0 0 3px var(--papier2),0 3px 0 var(--nacht);padding:8px 10px;color:var(--tinte);line-height:1.1';
 var p=D.createElement('span'),b=D.createElement('button');p.style.flex='1';p.textContent=s?tz(s.art==='wahl'?'tisch.wahl':'tisch.stand',{name:NAMEN[s.figur]||s.figur}):tz('tisch.ziel',{name:tz(z.name),a:z.n,b:z.tage});b.className='knopf';b.style.cssText='min-height:48px;flex:none';b.textContent=tz(s?'tisch.sitz':'tisch.wand');b.addEventListener('click',function(){tischTipp('platz')});e.appendChild(p);e.appendChild(b);k.parentNode.insertBefore(e,k)}
function tischAn(K){SITZT=null;if(!meldung())return;texte().then(function(){if(da())streifen()});if(wartet())teile().then(function(){if(root.L4KORUFE&&!root.L4KORUFE.ko6){root.L4KORUFE.ko6=1;root.L4KORUFE.lade(BASIS+'sprache/komitee-rufe-en.json'+VQ)}return gaeste()})}
function tischTipp(id){var s=wartet(),k=kern(),m=meldung();if(id==='glocke'&&k&&m)k.befehl('koLaeute',{q:'g'+Date.now()});if(s)return tischAuf(s.id);if(id!=='glocke'&&m&&m.ziele.length)return zurWand(m.ziele[0].id);return false}
// Deckblatt über allem; die Weltuhr steht genau einmal, vom ersten Vortrag bis zum Schluss der Wand
function deckblatt(){if(BUEHNE)return BUEHNE;var e=D.createElement('div'),i=D.createElement('div'),S=root.AT3SPIEL;e.id='koDeck';e.style.cssText='position:fixed;inset:0;z-index:8950;background:#0d0a08;display:grid;place-items:center';i.style.cssText='position:relative;width:100%;height:100%;overflow:hidden';if(root.innerWidth>=900&&root.innerHeight>=600)i.style.cssText='position:relative;width:430px;height:min(100%,860px);overflow:hidden';e.appendChild(i);D.body.appendChild(e);
 BUEHNE={e:e,i:i,teil:null,nr:0};if(S&&S.uhrHalt)S.uhrHalt(true);if(KK&&KK.ruhe)KK.ruhe(true);return BUEHNE}
function teilZu(){var t=BUEHNE&&BUEHNE.teil;if(t){BUEHNE.teil=null;t.schliesse()}}
function deckZu(){if(!BUEHNE)return;var b=BUEHNE,S=root.AT3SPIEL;teilZu();BUEHNE=null;b.e.remove();if(KK&&KK.ruhe)KK.ruhe(false);if(S&&S.uhrHalt)S.uhrHalt(false);if(da())streifen()}
function sage(kopf,k){deckZu();if(da())antwort(kopf,tz(TXM&&TXM['tisch.'+k]?'tisch.'+k:'tisch.no'))}
function tischAuf(id){var k=kern(),s;if(!k||!k.komiteeDaten||!meldung())return false;if(id==null){s=wartet();if(!s)return false;id=s.id}if(BUEHNE&&BUEHNE.holt)return false;var B0=deckblatt();teilZu();B0.holt=true;
 Promise.all([teile(),texte(),k.komiteeDaten('vortrag',id),k.komiteeDaten('tage','dead')]).then(function(a){var v=a[2],T=a[3]||[];if(B0!==BUEHNE)return;if(!v||!v.vortrag||!root.L4KOBUEHNE){B0.holt=false;if(v&&v.fehler)k.befehl('koGesehen',{q:'f'+Date.now(),id:id});sage(v&&NAMEN[v.figur]||TX.karte,v?'silent':'gone');return}
  return holen('komitee/'+v.figur+'.json').then(function(j){if(B0!==BUEHNE)return;B0.holt=false;var F={},alt=!!v.alt,vor=(meldung()||{ziele:[]}).ziele.map(function(z){return z.id});for(var g in GASTDA)if(g!==v.figur)F[g]=GASTDA[g];F[v.figur]={bild:BASIS+'komitee/'+v.figur+'.png'+VQ,daten:j};
   B0.teil=root.L4KOBUEHNE.oeffne(B0.i,{vortrag:v.vortrag,id:id,figur:v.figur,figuren:F,t:tz,trauer:T.length>0&&T[T.length-1][1]>0,archiv:alt?{tag:v.tag,weg:v.weg||null,frisch:!!v.frisch}:null,
    befehl:function(n,d){k.befehl(n,d);if(n==='koWaehle')aufAntwort(d.q,v,vor)},zu:function(){if(B0===BUEHNE&&B0.teil){B0.teil=null;if(alt&&B0.zurueck){var z=B0.zurueck;B0.zurueck=null;zurWand(z)}else deckZu()}}});
   if(!B0.teil)sage(NAMEN[v.figur]||v.figur,'silent')})}).catch(function(e){if(root.console)console.warn('KO6:',e);B0.holt=false;if(B0===BUEHNE)deckZu()});return true}
// Der Weltkern hat gewählt: neues Ziel → Wand, ohne Zettel („Let them be“) oder abgelehnt → ein Satz auf der Karte
function aufAntwort(q,v,vor){var t0=takt(),B0=BUEHNE;(function warte(){if(B0!==BUEHNE)return;var m=meldung(),a=m&&m.antwort;if(!a||a.q!==q){if(takt()-t0>8)sage(TX.karte,'silent');else setTimeout(warte,60);return}
  var n=m.ziele.filter(function(z){return vor.indexOf(z.id)<0})[0],name=NAMEN[v.figur]||v.figur;if(!a.ok)sage(tz('tisch.nein'),a.grund);else if(n)zurWand(n.id,true);else sage(name,'be')})()}
function zurWand(id,neu){var k=kern();if(!k||!k.komiteeDaten)return false;if(wandZeig({neu:neu?id:null}))return true;var B0=deckblatt();teilZu();
 Promise.all([teile(),texte(),k.komiteeDaten('stand')]).then(function(a){var d=a[2];if(B0!==BUEHNE)return;if(!d||!root.L4KOWAND||!d.ziele.some(function(e){return e.ziel.id===id&&e.stand}))return deckZu();var L=d.ziele.filter(function(e){return e.stand}).sort(function(x,y){return(y.ziel.id===id)-(x.ziel.id===id)}),w=L[0].ziel.figur;
  return figur(w).then(function(f){if(B0!==BUEHNE)return;delete BILD[w];var F={};F[w]={j:f.daten,img:f.bild};B0.teil=root.L4KOWAND.oeffne(B0.i,{ziele:L,naegel:d.naegel,heute:d.heute,figuren:F,t:tz,neu:neu?id:null,befehl:function(n,x){k.befehl(n,x)},nochmal:function(z){B0.zurueck=z;tischAuf(z)},zu:function(){if(B0===BUEHNE&&B0.teil){B0.teil=null;deckZu()}}})})}).catch(function(e){if(root.console)console.warn('KO6:',e);if(B0===BUEHNE)deckZu()});return true}
if(root.addEventListener)root.addEventListener('at3:komitee',function(){if(da()&&!BUEHNE)texte().then(function(){if(da()&&!BUEHNE)streifen()})});
// ╔══════════════════════════════════════════════════════════════════════════════════════════════════════════════╗
// ║ STELLE WAND (KO7): kleine Zettel an den drei Nägeln (PUNKTE.naegel) und unter „Done, somehow“ (PUNKTE.fertig), The Big Board öffnen, Sprünge zu Männern, Städten und Lager und wieder zurück.
// ║ wandAn(K): bei jedem Aufbau · wandTipp(id): 'wand' oder 'fertig' angetippt, true = erledigt · wandAuf(zielId): L4KOMITEE.wand(zielId), true = Wand offen
// ╚══════════════════════════════════════════════════════════════════════════════════════════════════════════════╝
// Klein: ein Bild über dem Kork, neu nur, wenn sich Ziele oder Chronik ändern; Kopf der Figur, Name, Balken, bis zu zwei Kacheln an Fäden, rechts die acht neuesten der Chronik mit Haken, Kreuz oder Pfeil. Nichts je Bild.
// Groß: komitee/wand.js bekommt komiteeDaten('stand') fertig aus dem Weltkern. Köpfe: 56er Streifen aus dem Bildbogen, der Bogen wird gleich wieder losgelassen; Männer über AT3GESICHT wie in The Men.
// Sprünge: Die Wand geht ganz zu, die Uhr läuft. Mann → Gladiatormenü (Back führt zurück), Stadt → Weltkarte, Ware → Lagerhaus, beide mit Knopf „The Big Board“ (#koZurueck). Zurück steht man wieder auf derselben Ansicht.
// spieler.wohin: 'men' oder 'men:<pid>', 'city:<Ortsnummer k>', 'ware:<id>', 'place:<Ort des Spielfelds>'. Fäden: person = pid, stadt = Ortsnummer k wie in stadtKarte und raublauf.js (nicht die Erdzelle der Schautafel), ware, wert (bleibt auf dem Zettel, dort steht der Wert). Notausschalter ?ko7=0 (Wand wie in KO6).
var KO7=!/[?&]ko7=0(?![0-9])/.test(SUCHE),TXW=null,KOEPFE={},WAND=null,WNR=0,WKLEIN='',WSAM=null;
var WTXT=KO7&&root.fetch?holen('sprache/komitee-wand-en.json').then(function(j){TXW=j}).catch(function(e){if(root.console)console.warn('KO7 texts:',e)}):Promise.resolve();
function tw(k,p){var s=TXW&&TXW[k];if(typeof s!=='string')return tz(k,p);return s.replace(/\{(\w+)\}/g,function(m,x){return p&&p[x]!=null?p[x]:m})}
// Kopfstreifen einer Figur: erst alle Bilder im Stehen, ab „reden“ die mit bewegtem Mund, je 56 × 56, der Kopf bleibt an seinem Platz
function koepfe(k){return KOEPFE[k]||(KOEPFE[k]=figur(k).then(function(f){var d=f.daten,a=d.folgen.stehen.b,b=d.folgen.reden?d.folgen.reden.b:[],L=a.concat(b),c=D.createElement('canvas'),g;c.width=56*L.length;c.height=56;g=c.getContext('2d');g.imageSmoothingEnabled=false;
 L.forEach(function(i,n){var q=d.b[i],o=q[10]||[0,-88],x=q[0]+q[4]+o[0]-24,y=q[1]+q[5]+o[1]-30;var l=Math.max(x,q[0]),t=Math.max(y,q[1]),r=Math.min(x+56,q[0]+q[2]),u=Math.min(y+56,q[1]+q[3]);if(r>l&&u>t)g.drawImage(f.bild,l,t,r-l,u-t,n*56+l-x,t-y,r-l,u-t)});
 if(!SITZT||SITZT.figur!==k)delete BILD[k];return{c:c,n:L.length,reden:a.length}}).catch(function(e){delete KOEPFE[k];throw e}))}
// Wer er heute ist: null = nicht mehr auf der Liste (verkauft, begraben). Freie Nummern bekommen neue Männer, darum muss auch der Name passen, sonst hinge ein fremdes Gesicht am Faden
var TOTE={};
function wmann(pid,k){var S=root.AT3SPIEL,P=S&&S.glad&&S.glad.per,p=P&&P[pid],x=p&&(p.g||p);var n=p&&String(x.name||p.name||'');return p&&!(k&&n&&n.indexOf(String(k).split(' ')[0])<0)?{name:n,tot:!!(TOTE[pid]===n||x.dead||p.tot||p.zustand&&p.zustand.tot)}:null}
function wgesicht(pid,da,cv){var S=root.AT3SPIEL,G=root.AT3GESICHT,k=kern();if(!S||!G||!G.sammler||!S.lf||!k)return;k.glaDaten({person:pid}).then(function(r){if(!r||!r.g||!WAND)return;if(r.g.dead)TOTE[pid]=String(r.g.name||'');var key=G.stempel(r.g),b=G.merk.get(key);if(b)return da(b);
 if(!WSAM)WSAM=G.sammler({ka:function(){return S.lf.anschluss()},v:S.lf.V,hoch:1.14,still:function(){return !!WAND}});WSAM.dazu([{cv:cv,key:key,g:r.g,spaet:true,bild:da}]).then(function(){WSAM=null})}).catch(function(){})}

// ── Die kleine Wand auf der Karte ──
function wandKlein(){var k=kern(),nr=++WNR;if(!KO7||!da()||!meldung()||!k.komiteeDaten)return;Promise.all([k.komiteeDaten('stand'),texte(),WTXT]).then(function(a){var d=a[0];if(!d||nr!==WNR||!da())return;var L=[];d.ziele.concat(d.chronik.slice(0,8)).forEach(function(e){var f=(e.ziel||e).figur;if(e.ziel&&L.indexOf(f)<0)L.push(f)});
 return Promise.all(L.map(function(f){return koepfe(f).catch(function(){return null})})).then(function(K){if(nr!==WNR||!da())return;var key=JSON.stringify([d.ziele.map(function(e){return[e.ziel.id,e.ziel.n,e.ziel.ruht,e.stand&&e.stand.teil,e.stand&&e.stand.spieler?1:0]}),d.chronik.map(function(c){return c.id+c.wie})]);WKLEIN=key;var B={};L.forEach(function(f,i){B[f]=K[i]});
  KK.entferne('ko-wandzettel');if(d.ziele.length||d.chronik.length)wand('wandzettel',318,482,444,98,function(g){zettelMalen(g,d,B)});KK.neuZeichnen()})}).catch(function(e){if(root.console)console.warn('KO7 kleine Wand:',e)})}
function zettelMalen(g,d,B){var S=root.L4KOWAND;
 d.ziele.slice(0,3).forEach(function(e,i){var z=e.ziel,s=e.stand,p=PUNKTE.naegel[i],x=p.x-318-31,y=p.y-482+3,w=62,h=44,n=B[z.figur],teil=s?s.teil:z.tage?z.n/z.tage:0,F=(s&&s.faeden||[]).slice(0,2),q;
  // Kacheln rechts daneben, der Faden läuft vom Nagel über die Oberkante des Zettels
  F.forEach(function(f,j){var kx=x+w+5,ky=y+4+j*20;R(g,kx+1,ky+1,14,14,'rgba(0,0,0,.4)');R(g,kx,ky,14,14,'#24140a');R(g,kx+1,ky+1,12,12,PA[2]);if(f.art==='person'){R(g,kx+4,ky+3,6,3,EI[3]);R(g,kx+4,ky+3,6,1,EI[4]);R(g,kx+4,ky+6,6,4,'#d9a27c');R(g,kx+5,ky+7,1,1,O);R(g,kx+8,ky+7,1,1,O);R(g,kx+3,ky+10,8,3,RO[1])}else if(f.art==='stadt'){R(g,kx+2,ky+7,4,5,'#a8763a');R(g,kx+6,ky+4,6,8,'#8a5a2e');R(g,kx+2,ky+5,4,2,RO[2]);R(g,kx+6,ky+3,6,2,RO[2]);R(g,kx+8,ky+7,1,2,'#f0cc5a')}else if(f.art==='ware'){R(g,kx+3,ky+4,8,8,O);R(g,kx+4,ky+5,6,6,'#8a5a2e');R(g,kx+4,ky+7,6,1,HD[0])}else if(f.id==='gold'){[[3,7],[7,7],[5,3]].forEach(function(q){R(g,kx+q[0],ky+q[1],4,4,O);R(g,kx+q[0]+1,ky+q[1],3,3,ME[3])})}else if(!/^(block|shield)$/.test(f.id)){[[3,8,4],[6,5,7],[9,3,9]].forEach(function(q){R(g,kx+q[0],ky+q[1],2,q[2],'#a8763a')});R(g,kx+2,ky+12,10,1,O)}else{R(g,kx+3,ky+3,8,6,O);R(g,kx+4,ky+4,6,5,RO[2]);R(g,kx+5,ky+9,4,2,RO[2]);R(g,kx+6,ky+5,2,2,ME[3])}});
  R(g,x+2,y+3,w,h,'rgba(0,0,0,.42)');R(g,x,y,w,h,'#6a5436');R(g,x,y,w-1,h-1,z.ruht?PA[3]:PA[0]);R(g,x,y,w-1,1,'#fff6d8');for(q=0;q<18;q++)R(g,x+2+(hs(q,i,31)*(w-6)|0),y+2+(hs(q,i,32)*(h-5)|0),2,1,PA[1]);R(g,x+w-6,y+h-5,5,4,PA[2]);R(g,x+w-5,y+h-4,4,3,'#6d4a2a');
  R(g,x+3,y+7,26,26,O);R(g,x+4,y+8,24,24,PA[2]);if(n){g.imageSmoothingEnabled=false;g.drawImage(n.c,4,4,48,48,x+4,y+8,24,24)}
  // Name in höchstens drei kurzen Zeilen, darunter der Stand
  var Q=root.L4GEB&&root.L4GEB.werk,br=function(v){return Q&&Q.kleinB?Q.kleinB(v):v.length*4},T=[''];tw(z.name).toUpperCase().split(' ').forEach(function(v){var l=T[T.length-1];if(!l)T[T.length-1]=v;else if(br(l+' '+v)<=29)T[T.length-1]=l+' '+v;else T.push(v)});T.slice(0,3).forEach(function(v,j){while(br(v)>30)v=v.slice(0,-1);pt(g,v,x+31+br(v)/2,y+12+j*7.5,'#5d0b07')});
  R(g,x+3,y+35,w-8,5,O);R(g,x+4,y+36,w-10,3,'#b49c6c');R(g,x+4,y+36,Math.round((w-10)*Math.max(0,Math.min(1,teil))),3,z.ruht?PA[4]:'#4f7020');if(s&&s.spieler){R(g,x-2,y+4,6,11,O);R(g,x-1,y+5,4,9,PA[0]);R(g,x,y+6,2,4,'#d02a34');R(g,x,y+11,2,2,'#d02a34')}
  F.forEach(function(f,j){var kx=x+w+8,ky=y+6+j*20;if(!j)bogen(g,x+31,y-1,kx,ky,5);else bogen(g,kx,ky-9,kx,ky,0);R(g,kx-1,ky-1,3,3,O);R(g,kx,ky,1,1,ME[4])});
  scheibe(g,x+31,y-3,3,O);scheibe(g,x+31,y-3,2,ME[3]);R(g,x+30,y-4,1,1,'#fff')});
 // Done, somehow: die acht neuesten, dahinter der Stapel
 var C=d.chronik;C.slice(0,8).forEach(function(c,i){var x=330+(i%4)*27,y=22+(i>>2)*35,j;if(i===7&&C.length>8)for(j=Math.min(3,Math.ceil((C.length-8)/11));j>0;j--){R(g,x+j*2,y-j,20,28,'#6a5436');R(g,x+j*2,y-j,19,27,PA[1+(j&1)])}R(g,x+1,y+2,20,28,'rgba(0,0,0,.4)');R(g,x,y,20,28,'#6a5436');R(g,x,y,19,27,PA[1+(i%3)]);for(j=0;j<3;j++)R(g,x+3,y+6+j*3,13-(hs(i,j,41)*6|0),1,PA[4]);R(g,x+9,y+2,3,3,O);R(g,x+10,y+3,1,1,ME[4]);marke(g,x+10,y+20,c.wie)})}
function bogen(g,x0,y0,x1,y1,tief){var n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*1.4)||1,mx=(x0+x1)/2,my=Math.min(y0,y1)+tief,i,t;for(i=0;i<=n;i++){t=i/n;R(g,Math.round((1-t)*(1-t)*x0+2*t*(1-t)*mx+t*t*x1),Math.round((1-t)*(1-t)*y0+2*t*(1-t)*my+t*t*y1),1,1,i%6===3?'#d8404a':'#b5222a')}}
function marke(g,x,y,wie){if(wie==='fertig'){strich(g,x-5,y,x-2,y+3,2,'#3b5517');strich(g,x-2,y+3,x+4,y-4,2,'#3b5517')}else if(wie==='abgenommen'){strich(g,x-4,y-4,x+3,y+3,2,'#a02a1c');strich(g,x+3,y-4,x-4,y+3,2,'#a02a1c')}else{for(var i=0;i<5;i++)R(g,x-i,y-5+i,2*i+1,1,'#7a5208');R(g,x-1,y,3,5,'#7a5208')}}

// ── The Big Board öffnen ── o: {neu, zettel, sicht, sage}
function wandZeig(o){var k=kern();if(!KO7||!k||!k.komiteeDaten||!meldung())return false;o=o||{};knopfWeg();var B0=deckblatt();teilZu();WAND=B0;
 Promise.all([teile(),texte(),k.komiteeDaten('stand'),WTXT]).then(function(a){var d=a[2];if(B0!==BUEHNE)return;if(!d||!root.L4KOWAND){WAND=null;return deckZu()}
  var T=root.L4KOWAND.oeffne(B0.i,{ziele:d.ziele,chronik:d.chronik,naegel:d.naegel,heute:d.heute,t:tw,neu:o.neu||null,zettel:o.zettel||null,sicht:o.sicht||null,koepfe:koepfe,gesicht:wgesicht,wer:wmann,name:function(f){return NAMEN[f]},liste:function(q){return TXW&&TXW[q]},
   befehl:function(n,x){k.befehl(n,x)},sprung:function(f,wo){return springe(f,wo)},frei:function(){if(!wartet())return tw('ko.nagel'+(d.naegel-(meldung()||d).ziele.length===1?'1':''),{n:d.naegel-(meldung()||d).ziele.length});WAND=null;tischAuf(wartet().id)},
   nochmal:function(z,alt){return k.komiteeDaten('vortrag',z).then(function(v){if(B0!==BUEHNE||B0.teil!==T)return;if(!v||!v.vortrag)return tw('ko.fort.vortrag');B0.zurueck=z;WAND=null;tischAuf(z)})},
   zu:function(){if(B0===BUEHNE&&B0.teil===T){B0.teil=null;WAND=null;deckZu();wandKlein()}}});
  B0.teil=T;if(o.sage)T.hinweis(o.sage)}).catch(function(e){if(root.console)console.warn('KO7:',e);if(B0===BUEHNE){WAND=null;deckZu()}});return true}
function wandAn(K){WKLEIN='';wandKlein()}
function wandTipp(id){if(!KO7||!meldung())return false;return wandZeig(id==='fertig'?{sicht:'chronik'}:{})}
function wandAuf(zielId){return wandZeig({zettel:zielId||null})}
if(root.addEventListener)root.addEventListener('at3:komitee',function(){if(!KO7)return;if(WAND&&WAND===BUEHNE&&WAND.teil&&WAND.teil.setze){var B0=WAND,T=B0.teil;kern().komiteeDaten('stand').then(function(d){if(d&&B0===BUEHNE&&B0.teil===T)T.setze(d.ziele,d.heute,d.chronik)})}else if(da())wandKlein()});

// ── Sprünge ── Hinweis (Text) = es ging nicht, die Wand bleibt offen
function springe(f,wo){var w=String(f.art==='spieler'?f.wohin||'':f.art==='person'?'men:'+f.id:f.art==='stadt'?'city:'+f.id:f.art==='ware'?'ware:'+f.id:'').split(':'),A=w[0],id=w.slice(1).join(':'),name=f.k?tw(f.k):'';wo=wo||{};
 if(A==='men')return zuMann(/^\d+$/.test(id)?+id:null,name,wo);if(A==='city')return zuStadt(+id,name,wo);if(A==='ware')return zuOrt('warehouse',wo);if(A==='place')return zuOrt(id,wo);return tw('ko.fort.weg')}
function fortGehen(){WAND=null;deckZu();if(KK&&KK.karteZu)KK.karteZu()}
function heimzu(wo,sage){if(root.L4U.offen()!=='komitee')root.L4U.oeffne('komitee',{sofort:true});wandZeig(wo.sicht==='zettel'?{zettel:wo.id,sage:sage}:{sage:sage})}
function zuMann(pid,name,wo){var M=root.AT3MANN,L=root.AT3MEN,zur=function(){M&&M.ruhe(false);heimzu(wo)};if(pid==null){if(!L||!L.auf)return tw('ko.fort.weg');fortGehen();if(!L.auf({heim:zur}))heimzu(wo,tw('ko.fort.weg'));return}
 var m=wmann(pid,name);if(!m)return tw('ko.fort.person',{name:name});if(m.tot)return tw('ko.fort.tot',{name:name});if(!M)return tw('ko.fort.weg');fortGehen();if(!M.auf(pid,{seite:'man',heim:zur}))heimzu(wo,tw('ko.fort.person',{name:name}))}
function zuStadt(k,name,wo){var S=root.AT3SPIEL,K=S&&S.karte&&S.karte(),V=root.AT3VB;if(!(k>=0&&k===Math.floor(k)))return tw('ko.fort.stadt',{name:name});if(!K||!K.frage||!K.geh)return tw('ko.fort.karte');
 return Promise.race([K.frage('stadt',{k:k}),new Promise(function(ja){setTimeout(ja,6000,0)})]).then(function(a){if(!a||a.fehlt)return tw('ko.fort.karte');var r=a&&a.ort;if(!r||!r.punkt)return tw('ko.fort.stadt',{name:name});if(!WAND)return;fortGehen();
  if(V&&V.an){if(V.blatt)V.blatt(false);V.zeige('welt')}else{var e=D.getElementById('welt');if(e&&e.scrollIntoView)e.scrollIntoView({block:'start'})}K.geh(r.punkt[0],r.punkt[1],2);knopf(name,function(){if(V&&V.an)V.zeige('ludus');heimzu(wo)},'welt')},function(){return tw('ko.fort.karte')})}
function zuOrt(id,wo){var o=root.L4.ortVon&&root.L4.ortVon(id);if(!o)return tw('ko.fort.weg');fortGehen();root.L4U.zu({sofort:true});root.L4.fokus(id,1.2);knopf(o.name,function(){heimzu(wo)},'feld')}
// Der Weg zurück: ein Knopf über Weltkarte oder Spielfeld. Er geht von selbst weg, wenn man die Weltkarte anders verlässt oder unten schon wieder eine Karte offen ist
var KN=null;function knopfWeg(){if(!KN)return;clearInterval(KN.uhr);KN.e.remove();KN=null}
function knopf(name,tun,wo){knopfWeg();var b=D.createElement('button'),war=false;b.id='koZurueck';b.type='button';b.className='knopf';b.textContent=tw('ko.zurwand');b.setAttribute('aria-label','Back to The Big Board'+(name?' from '+name:''));b.style.cssText='position:fixed;z-index:60;left:50%;transform:translateX(-50%);top:calc(max(8px,env(safe-area-inset-top)) + 58px);min-height:48px;margin:0';b.addEventListener('click',function(){knopfWeg();tun()});D.body.appendChild(b);
 KN={e:b,uhr:setInterval(function(){var V=root.AT3VB;if(wo==='feld'){if(root.L4U.offen()||V&&V.an&&V.ansicht==='welt')knopfWeg();return}if(!V||!V.an)return;if(V.ansicht==='welt')war=true;else if(war)knopfWeg()},300)}}
// ╔══════════════════════════════════════════════════════════════════════════════════════════════════════════════╗
// ║ STELLE LEBEN (KO8): ein Aufruf nach komitee/leben.js. Treppe PUNKTE.foyer, Mäntel PUNKTE.haken, Sitze PUNKTE.sitze (Fußlinie 294), Wege PUNKTE.netz.
// ║ lebenAn(K): bei jedem Aufbau · lebenAb(): beim Verlassen
// ╚══════════════════════════════════════════════════════════════════════════════════════════════════════════════╝
// KO8: komitee/leben.js liegt immer bereit, auch für das Kellerfenster oben (L4KOLEBEN.licht); Bilder holt es erst, wenn jemand kommt. Notausschalter ?ko8=0
function lebenAn(K){if(root.L4SCHATZWEG)root.L4SCHATZWEG.an(K);if(root.L4KOLEBEN)root.L4KOLEBEN.an(K)}
function lebenAb(){if(root.L4KOLEBEN)root.L4KOLEBEN.ab()}
if(D&&!/[?&]ko8=0(?![0-9])/.test(SUCHE))skript('komitee/leben.js','L4KOLEBEN').then(function(){if(da())lebenAn(KK)});

// ══════ Türen, Antippen, Antworten ══════
var TUERBILD={schatz:['tresor',904,A-90,104,90,tresorMalen],kult:['geheim',136,C-96,74,96,geheimMalen],reserve:['mauer',905,C-92,102,92,mauerMalen]};
function tuerOrt(id,x,y,w,h){var e=TX.tuer[id],p=PUNKTE.tueren[id];KK.ort({id:'ko-tuer-'+id,name:TUER[id]&&TUER[id].name||e.name,sub:e.zu[0],platzhalter:false,rect:{x:x,y:y,w:w,h:h},tuer:{x:p.x,y:p.y},anker:{x:x+w/2,y:y}});TUER[id]&&(TUER[id]._an=bereit(id))}
function da(){return !!KK&&U.offen()==='komitee'&&U.instanz()===KK}
function tuerNeu(id){if(!da())return;var b=TUERBILD[id],o=KK.ortVon('ko-tuer-'+id),r=o&&o.rect;wand.apply(null,b);if(r)tuerOrt(id,r.x,r.y,r.w,r.h);KK.neuZeichnen()}
function tuer(id,t){if(!TUERBILD[id])return false;if(t)TUER[id]={name:t.name||'',bereit:t.bereit,oeffne:t.oeffne};else delete TUER[id];tuerNeu(id);return true}
function karteEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function antwort(name,satz,schildText){var k=karteEl(),b,p;if(!k)return false;k.className='l4karte karte';k.textContent='';b=D.createElement('button');b.className='l4zu';b.setAttribute('aria-label','Close');b.textContent='×';k.appendChild(b);b=D.createElement('b');b.textContent=name;k.appendChild(b);
 if(schildText){p=D.createElement('p');p.className='l4schild';p.textContent='“'+schildText+'”';k.appendChild(p)}p=D.createElement('p');p.textContent=satz;k.appendChild(p);k.hidden=false;k.dataset.id='ko';return true}
function reihum(id,L){var n=ZAEHL[id]|0;ZAEHL[id]=n+1;return L[n%L.length]}
function tuerTipp(id){var t=TUER[id],e=TX.tuer[id];if(bereit(id)){try{t.oeffne()}catch(x){if(root.console)console.warn('KO3 Tür '+id+':',x)}return}
 wecke(id);var s=reihum('t-'+id,e.zu),p=PUNKTE.tueren[id];if(e.wer&&U.blaseNeu&&U.blaseNeu('ko3')&&U.ruf({x:150,y:p.y-74},s,{ms:4200})){if(KK.karteZu)KK.karteZu();return}
 antwort(t&&t.name||e.name,e.wer?e.wer+': “'+s+'”':s)}
function tipp(id){var m,e;if((m=/^ko-tuer-(\w+)$/.exec(id))){tuerTipp(m[1]);return true}
 if((m=/^ko-raum-(\w+)$/.exec(id))){e=TX.raum[m[1]];antwort(e.name,e.text,TX.schild[m[1]]);return true}
 if(!(m=/^ko-(\w+)$/.exec(id)))return false;id=m[1]==='banner2'?'banner':m[1];e=TX.dinge[id];if(!e)return false;
 wecke(id);if(id==='globus'&&globusAuf())return true;if((id==='tisch'||id==='platz'||id==='glocke')&&tischTipp(id))return true;if((id==='wand'||id==='fertig')&&wandTipp(id))return true;
 antwort(e.name,reihum(id,e.text));return true}

// ══════ Aufbau ══════
var RAEUME={treppe:[40,A,190,190],saal:[290,A,500,232],schatz:[850,A,210,190],archiv:[40,C,190,140],strategie:[290,C,500,140],reserve:[850,C,210,140]};
function anmelden(K){KK=K;SEIT={};IDS=[];WACH={};B.gehkarte(K,G,[{x:102,y:A-58,w:28,h:66}]);
 B.gewoelbe(K,{id:'ko-wand-a',x:40,w:190,fy:A,seed:3,treppe:{x:84,w:64,hoehe:81,stufen:9},fackeln:[62,190],loecher:[222]});
 B.gewoelbe(K,{id:'ko-wand-b',x:290,w:500,fy:A,seed:5,boegen:[290,415,665,790],fackeln:[318,430,650,762],loecher:[300]});
 B.gewoelbe(K,{id:'ko-wand-c',x:850,w:210,fy:A,seed:9,boegen:[850,1060],fackeln:[872,1040]});
 B.gewoelbe(K,{id:'ko-wand-d',x:40,w:190,fy:C,seed:13,boegen:[40,230],fackeln:[219]});
 B.gewoelbe(K,{id:'ko-wand-e',x:290,w:500,fy:C,seed:15,boegen:[290,790],fackeln:[306,774]});
 B.gewoelbe(K,{id:'ko-wand-f',x:850,w:210,fy:C,seed:19,boegen:[850,1060],fackeln:[],loecher:[1050]});
 for(var r in RAEUME){var q=RAEUME[r],e=TX.raum[r];K.ort({id:'ko-raum-'+r,name:e.name,sub:e.text,sign:TX.schild[r],flach:true,platzhalter:false,rect:{x:q[0],y:q[1]-132,w:q[2],h:q[3]+132},tuer:{x:q[0]+q[2]/2,y:q[1]+q[3]-20},anker:{x:q[0]+q[2]/2,y:q[1]-100}})}
 treppeAn();saalAn();globusAn();schatzAn();archivAn();strategieAn();reserveAn();
 B.ratte(K,{id:'ko-ratte-a',x0:300,x1:398,fy:A+5,seed:4,periode:16});B.ratte(K,{id:'ko-ratte-b',x0:860,x1:1048,fy:C+4,seed:11,periode:21});
 K.gehkarte.setze({x:264,y:456,w:24,h:136},2);K.wegnetz(NETZ);tischAn(K);wandAn(K);lebenAn(K)}
if(root.addEventListener){
 root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(d.karte!=='komitee'||!da()||e.defaultPrevented||d.id==='stairs')return;if(tipp(d.id)&&e.preventDefault)e.preventDefault()});
 function weg(){if(!KK)return;lebenAb();KK=null;BILD={}}
 root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id==='komitee')weg()});
 root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id!=='komitee')weg()})}

// ══════ Übrige Teile des Komitees, erst wenn gebraucht ══════
var TEILE=[['globus','L4KOGLOBUS'],['tafel','L4KOTAFEL'],['buehne','L4KOBUEHNE'],['wand','L4KOWAND'],['rufe','L4KORUFE']],LAED=null,BILD={},NAMEN={voss:'Cassian Voss',greasepalm:'Silvius Greasepalm',synergus:'Quintus Synergus',keeneye:'Fabian Keeneye',bliss:'Sandor Bliss',overdraft:'Aurelia Overdraft'};
function skript(pfad,global){return root[global]?Promise.resolve(true):new Promise(function(ja){var s=D.createElement('script');s.src=BASIS+pfad+VQ;s.onload=function(){ja(true)};s.onerror=function(){s.remove();ja(false)};D.head.appendChild(s)})}
function teile(){if(LAED)return LAED;if(!D.getElementById('koCss')){var l=D.createElement('link');l.id='koCss';l.rel='stylesheet';l.href=BASIS+'komitee/komitee.css'+VQ;D.head.appendChild(l)}      // fehlt eine Datei, geht alles andere weiter
 return LAED=TEILE.reduce(function(p,t){return p.then(function(o){return skript('komitee/'+t[0]+'.js',t[1]).then(function(ok){o[t[0]]=ok;return o})})},Promise.resolve({}))}
function holen(p){return root.fetch(BASIS+p+VQ).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}
function figur(k){if(!NAMEN[k])return Promise.reject(new Error('KO3: unbekannte Figur '+k));if(BILD[k])return BILD[k];var p='komitee/'+k;
 return BILD[k]=Promise.all([holen(p+'.json'),new Promise(function(ja,nein){var i=new root.Image();i.onload=function(){ja(i)};i.onerror=function(){nein(new Error(p+'.png fehlt'))};i.src=BASIS+p+'.png'+VQ})]).then(function(a){return{name:NAMEN[k],bild:a[1],daten:a[0]}}).catch(function(e){delete BILD[k];throw e})}

root.L4KOMITEE={vortrag:function(id){return !!tischAuf(id)},wand:function(zielId){return !!wandAuf(zielId)},tuer:tuer,figur:figur,teile:teile,antwort:antwort,punkte:PUNKTE,NAMEN:NAMEN,text:function(k){return TX&&TX[k]},stand:function(){return{offen:da(),dinge:IDS.slice(),tueren:{schatz:bereit('schatz'),kult:bereit('kult'),reserve:bereit('reserve')}}},G:G,
 bereit:(root.fetch?holen('sprache/komitee-en.json').then(function(j){TX=j;U.karte({id:'komitee',ort:'ludus',name:TX.karte,sign:TX.schild.treppe,w:W,h:H,zoom:.95,fokus:{x:540,y:250},bandAb:4,boden:boden,treppe:{rect:{x:84,y:A-80,w:64,h:92},tuer:{x:116,y:A+24},anker:{x:116,y:A-92},text:TX.treppe},anmelden:anmelden})}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('KO3 texts:',e)})};
})(typeof self!=='undefined'?self:this);
