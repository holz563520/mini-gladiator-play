// WAS DIE DATEI TUT: Spielfeld 4.0, Phase BD „Last Man Singing“ (BARDE_FAHRPLAN.md, Schritt BD3): Tullius Offkey, der Barde am Pfahl, als Bild. self.L4BARDE, reine Darstellung.
// · Steht vor dem Tor rechts der Straße (nachgemessen: x 872, y 1490; Straße bis 832, Händlerzug auf 826, Kessel ab 903, Zelt ab 930) und schaut zur Straße. Hinter ihm der krumme Pfahl mit
//   Kerben, Schild, Zettel und Laterne, vor ihm der Helm als Topf in vier Füllständen, unter dem Fuß das Brett, auf das er mit der Kette klopft.
// · Figur: Bildbogen barde-tullius.png aus dem 1.0-Figurenzeichner (tools/bd-bild.cjs bogen, Lage von Schelle, Mund und Hand je Bild in barde-tullius.json). Aussehen nur hier: AUSSEHEN.
// · Kette: 14 Glieder als kleine Seilrechnung, liegt mit Spielraum am Boden, schleift, spannt sich, wenn er nach vorn will, und hüpft beim Klopfen. Sie läuft vom Ring am Pfahl zur Schelle am
//   vorderen Bein und liegt darum über der Figur.
// · Feste Schnittstelle: ort, zuhoerer (6), topf, haltung(name, ms), mund(0…1), schlag(staerke), blase(text, ms), fuellung(hundertstel). Haltungen: stehen, stimmen, singen, verbeugen, meckern,
//   wischen, schlafen, angeln (BD7). Ohne Dauer: stehen, singen und schlafen bleiben, die übrigen laufen einmal; danach steht er, nachts schläft er.
// · Solange niemand die Schnittstelle benutzt (60 s Ruhe), vertreibt er sich selbst die Zeit: stimmen, meckern, verbeugen, ein Spruch. Gesungen wird erst mit BD5.
// · Leistung: je Bild ein drawImage für ihn und eines je Kettenglied (ein eigenes Kettenbild war gemessen doppelt so teuer), liegt die Kette still, ruht auch ihre Rechnung, keine Objekte je Bild; außerhalb des Bildausschnitts wird nichts gerechnet (alles läuft in male). Rund 5 MB, einmal geladen.
// · szene(f): Für ein Lied mit eigener Szene (barde-vogel.js) bestimmt f(E, Mundbild, Schlagbild) das Bild, solange er singt: setzt E = [Reihe, Bild, Schritt] und gibt den Bogen {bogen, col, p, …} zurück oder null (dann wie gewohnt). szene(null) stellt alles zurück.
// Nichts im Spielstand. Notausschalter ?bd3=0, ?bd=0. Texte: sprache/barde-en.json.
(function(root){
'use strict';
var AUSSEHEN={height:190,weight:60,age:47,ap:{skin:'#d0a07a',shade:'#93664a',hair:'#6d5a48',style:3,beard:0,cloth:'#8d8361',voice:1}};
var ORT={x:872,y:1490},TOPF={x:869,y:1511},ZUHOERER=[{x:846,y:1514},{x:846,y:1538},{x:858,y:1557},{x:882,y:1560},{x:895,y:1542},{x:907,y:1519}],PFAHL={x:17,ring:-21},KETTE=14,GLIED=3.4;
var DAUER={stehen:0,singen:0,schlafen:0,stimmen:3600,verbeugen:2600,meckern:5200,wischen:2600,angeln:2600},VOR=-13;
function stufe(h){h=+h||0;return h<=0?0:h<150?1:h<500?2:3}
function mundBild(v){return v<.15?0:v<.55?1:2}
// Bild einer Haltung nach u ms, D = Dauer: [Reihe im Bogen, Bild, Schritt nach vorn (Weltpunkte)]; reine Rechnung, schreibt in E. u kann um Bruchteile einer ms negativ sein (Haltung beginnt mitten im Zeichnen): zählt als 0
function bildVon(n,u,D,m,s,E){if(!(u>0))u=0;E[0]=n;E[1]=0;E[2]=0;var p,i;
 if(n==='stehen'){E[1]=u%4300>4180?4:Math.floor(u/500)%4}
 else if(n==='stimmen'){i=Math.floor(u/230)%16;E[1]=i<12?i%4:4+(i>>1)%2}
 else if(n==='singen')E[1]=s*3+m;
 else if(n==='verbeugen'){p=D?u/D:1;E[1]=p<.08?0:p<.16?1:p<.24?2:p<.72?(p<.5?3:4):p<.82?2:p<.92?1:0}
 else if(n==='wischen')E[1]=[0,1,2,3][Math.floor(u/170)%4];
 else if(n==='angeln'){p=D?u/D:1;E[0]='schritt';E[1]=Math.floor(u/150)%4;E[2]=VOR*(p<.18?p/.18:p>.85?(1-p)/.15:1)+(p>.18&&p<.85?Math.abs(Math.sin(u/90))*2.4:0)}      // BD7: holt eine danebengefallene Münze mit dem Fuß heran
 else if(n==='schlafen')E[1]=[0,1,2,1][Math.floor(u/900)%4];
 else if(n==='meckern'){var g=700,r=D-700;if(u<g||u>r){p=u<g?u/g:Math.max(0,(D-u)/700);E[0]='schritt';E[1]=Math.floor(u/115)%4;E[2]=VOR*p}
  else{i=Math.floor((u-g)/760)%3;E[1]=i*2+(m?1:0);E[2]=VOR+((u-g)%1520<150?2.5:0)}}
 return E}
if(typeof module!=='undefined'&&module.exports){module.exports={AUSSEHEN:AUSSEHEN,ORT:ORT,TOPF:TOPF,ZUHOERER:ZUHOERER,DAUER:DAUER,stufe:stufe,mundBild:mundBild,bildVon:bildVon,KETTE:KETTE,GLIED:GLIED,PFAHL:PFAHL};return}
var L4=root.L4,LOC=root.location&&root.location.search||'';if(!L4||!L4.MV||/[?&]bd3?=0(?![0-9])/.test(LOC))return;
var D=root.document,SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',Q=V?'?v='+V:'',MASS=L4.MASS,O='#22150c';
var ZEIT=null,NACHT=null,jetzt=function(){return ZEIT!=null?ZEIT:root.performance.now()};
function nacht(){if(NACHT!=null)return NACHT;var G=root.L4GEB;return!!(G&&G.nacht&&G.nacht())}
var zn=(Math.random()*1e6)|1;function zf(){zn=(zn*16807)%2147483647;return zn/2147483647}      // nur Darstellung, kein Spielzufall
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function bild(w,h,s,f){var c=L4._leinwand(w*s,h*s),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.scale(s,s);f(g);return c}
var TX=null,BOGEN=null,DATEN=null,HA=null,MESS={bereit:false,fehler:'',bilder:0,ms:0,max:0,bytes:0,ruhe:function(){return KRUHE}};

// ── Pfahl, Schild, Zettel, Laterne (ein Bild, hinter ihm) ──
// BD11: Pfahl für drei, 10 Punkte höher, zweites Schild darunter, Zettel nach links (das NO. rechts, sonst steht der Kranz davor), Laterne ans Schildende, damit Dormius und Gluttonius rechts Platz haben. ?bd11=0: Pfahl wie in BD3
var TRIO=!/[?&]bd11=0(?![0-9])/.test(LOC),PW=TRIO?92:84,PH=TRIO?118:108,PX=TRIO?36:28,PD=PH-108;      // PX: Pfahlmitte im Bild
function pfahlMalen(g,teil){var M=root.L4MARKT,y,dx;      // teil (nur für Szenen): 'ohne' = ohne das obere Schild, 'schild' = nur dieses; 'leer' = ohne beide Schilder, 'schild2' = nur das untere (BD27)
 if(teil!=='schild'&&teil!=='schild2'){
 g.globalAlpha=.28;g.fillStyle='#1d160c';g.beginPath();g.ellipse(PX+3,PH-3,13,3,0,0,7);g.fill();g.globalAlpha=1;
 for(y=2;y<PH-3;y++){dx=Math.round(Math.sin(y*.055)*2.4+(PH-y)*.018);R(g,PX-4+dx,y,8,1,O);R(g,PX-3+dx,y,6,1,(y*7%23)<3?'#5c3f24':'#76532f');R(g,PX-3+dx,y,1,1,'#a07a48');R(g,PX+2+dx,y,1,1,'#4a3119')}
 [[-1,.5],[2,1.5],[0,3]].forEach(function(q){R(g,PX-2+q[0],q[1],2,3,'#8a6238')});
 for(y=0;y<17;y++){dx=Math.round(Math.sin((46+PD+y*2)*.055)*2.4+(PH-46-PD-y*2)*.018);R(g,PX-3+dx+(y%5===4?0:1),46+PD+y*2,y%5===4?5:3,1,'#2f1d0e')}      // Kerben: überlebte Kritiker, jede fünfte quer
 for(y=0;y<8;y++)R(g,PX-10+y*2.6,PH-6+(y%3),4,3,['#8a8272','#6d6658','#a19985'][y%3]);      // Steine am Fuß
 R(g,PX-5,PH+PFAHL.ring-6,10,4,O);R(g,PX-4,PH+PFAHL.ring-5,8,2,'#6a6a62');R(g,PX-2,PH+PFAHL.ring-3,5,5,O);R(g,PX-1,PH+PFAHL.ring-2,3,3,'#9a9a90');R(g,PX,PH+PFAHL.ring-1,1,1,O);      // Eisenband mit Ring
 }
 // Schilder hängen schief: gerade gemalt und spaltenweise, die Schrift Buchstabe für Buchstabe um ganze Punkte versetzt, damit sie lesbar bleibt
 var schief=function(w,h,x,y,k,f){var c=bild(w,h,1,f);for(var i=0;i<w;i++)g.drawImage(c,i,0,1,h,x+i,y+Math.round((i-w/2)*k),1,h)},S=TX.schild,zeile=function(s,cx,y,k,c){if(!M||!M.klein)return;var x=Math.round(cx-M.kleinB(s)/2);for(var i=0;i<s.length;i++){M.klein(g,s[i],x,y+Math.round((x+2-cx)*k),c,'left');x+=M.kleinB(s[i])+1}};
 if(teil!=='ohne'&&teil!=='leer'&&teil!=='schild2'){
 schief(70,28,PX-25,5,.04,function(q){R(q,0,0,70,28,O);R(q,1,1,68,26,'#a27a47');for(var y=9;y<26;y+=8)R(q,1,y,68,1,'#8a6438');R(q,1,1,68,1,'#c49a60');R(q,0,23,2,5,O);R(q,65,0,4,2,O);
  [[2,3],[66,22],[2,19],[65,4]].forEach(function(n){R(q,n[0],n[1],2,2,'#d6d1c0')})});S.forEach(function(s,i){zeile(s,PX+10,9+i*7,.04,i===2?'#7a1a10':'#24150b')})}if(teil==='schild')return;
 if(TRIO&&TX.schild2&&teil!=='leer'){schief(72,17,PX-27,33,-.03,function(q){R(q,0,0,72,17,O);R(q,1,1,70,15,'#b58d58');R(q,1,9,70,1,'#96703f');R(q,1,1,70,1,'#d3ab70');R(q,0,12,3,5,O);R(q,68,0,4,3,O);[[3,3],[67,12]].forEach(function(n){R(q,n[0],n[1],2,2,'#d6d1c0')})});
  TX.schild2.forEach(function(s,i){zeile(s,PX+9,36+i*7,-.03,i?'#7a1a10':'#24150b')})}if(teil==='schild2')return;
 var zx=TRIO?PX-35:PX-7,zy=TRIO?50:36;schief(42,17,zx,zy,-.05,function(q){R(q,0,0,42,17,O);R(q,1,1,40,15,'#e9dcb6');R(q,1,1,40,1,'#fbf3d8');R(q,37,12,4,4,'#b9a878');R(q,20,0,2,3,'#8a2a1e')});TX.zettel.forEach(function(s,i){zeile(s,zx+(TRIO&&i?31:21),zy+3+i*7,-.05,i?'#9a2a1c':'#3a2818')});
 // Laterne an einem Nagelbrett nach rechts
 if(TRIO){R(g,PX+39,50,3,4,O);R(g,PX+40,49,1,4,'#c9b78c');g.save();g.translate(24,-10)}
 if(!TRIO){R(g,PX+3,57,17,3,O);R(g,PX+3,58,16,1,'#8a6238');}R(g,PX+15,60,3,5,O);R(g,PX+16,60,1,4,'#c9b78c');R(g,PX+12,63,9,2,O);R(g,PX+13,63,7,1,'#7d7058');R(g,PX+11,65,11,11,O);R(g,PX+13,66,7,8,'#5b5140');R(g,PX+16,66,1,8,O);R(g,PX+12,76,9,2,O);if(TRIO)g.restore()}
// Für ein Lied, in dem das obere Schild wackelt oder fällt (barde-poleswing.js): 'ohne', 'schild' oder der ganze Pfahl mit um w verdrehtem Schild (doppelt so fein, damit die Schrift scharf bleibt); o und t = die beiden Teile, wenn sie schon da sind
function pfahlTeil(teil,w,o,t){if(!BOGEN)return null;if(!w)return bild(PW,PH,1,function(g){pfahlMalen(g,teil)});o=o||pfahlTeil('ohne');t=t||pfahlTeil('schild');return bild(PW,PH,2,function(g){g.drawImage(o,0,0);g.translate(PX,9);g.rotate(w);g.drawImage(t,-PX,-9)})}
var LATERNE=TRIO?{x:PFAHL.x+40.5,y:-PH+60}:{x:PFAHL.x+16.5,y:-PH+70};
function scheinMalen(){return bild(120,84,1,function(g){for(var r=14;r>0;r--){g.globalAlpha=.035;g.fillStyle='#ffb84a';g.beginPath();g.ellipse(60,42,r*4.1,r*2.8,0,0,7);g.fill()}})}

// ── Topf: Helm verkehrt herum, mit Beule, vier Füllstände ──
var TW=24,TH=20,TOEPFE=[],FUELL=0;
function topfMalen(n){return bild(TW,TH,2,function(g){g.globalAlpha=.28;g.fillStyle='#1d160c';g.beginPath();g.ellipse(12,17.4,10,2,0,0,7);g.fill();g.globalAlpha=1;
 R(g,3,16,3,2,'#6d6658');R(g,17,16,4,2,'#857d6c');      // zwei Steine halten ihn
 for(var y=6;y<18;y+=.5){var b=8.5*Math.sqrt(Math.max(0,1-Math.pow((y-6)/12,2.4)));R(g,12-b-.5,y,2*b+1,.5,O);if(b>1){R(g,12-b,y,2*b,.5,'#7f8480');R(g,12-b,y,b*.6,.5,'#a9aea6');R(g,12+b*.45,y,b*.55,.5,'#5a5f5c')}}
 R(g,15,10,3,3,'#4a4e4b');R(g,15.5,10.5,2,1,'#3a3d3a');R(g,15,13,3,.5,'#b9beb4');      // Beule
 R(g,2.5,5,19,2.5,O);R(g,3,5.5,18,1.5,'#b08a3c');R(g,3,5.5,18,.5,'#e0bd6a');R(g,4,4.5,16,1.5,'#1a120c');R(g,1.5,7,2,4,O);R(g,2,7.5,1,3,'#6b4526');R(g,20.5,7,2,5,O);R(g,21,7.5,1,4,'#6b4526');      // Rand, Öffnung, Kinnriemen
 var M=function(x,y,k){R(g,x-.5,y-.5,3.5,2,'#5a3d10');R(g,x,y,2.5,1,k?'#ffe08a':'#e0ae3c')};
 if(n===1){M(7,4.6,1);M(12,5,0);M(15,4.5,0)}
 if(n===2)for(var i=0;i<9;i++)M(5+i*1.6,4.6-(i%3)*.7,i%3===1);
 if(n===3){for(i=0;i<9;i++)M(4.5+i*1.6,4.4,i%4===1);for(i=0;i<7;i++)M(6+i*1.6,3.2,i%3===0);for(i=0;i<4;i++)M(8.2+i*1.8,2,i===2);M(10.5,.9,1);M(1,16.5,1);M(19.5,17,0)}})}
function fuellung(h){var n=stufe(h);if(n===FUELL&&API.topfBild)return n;FUELL=n;if(!TOEPFE.length)return n;
 var b=API.topfBild;if(b){b.img=TOEPFE[n];b._zi=null;b._zq=null;L4.neuStelle('bd3-topf');L4.neuStelle({x:TOPF.x-14,y:TOPF.y-22,w:28,h:26})}return n}

// ── Kette ── Punkte als feste Felder: Lage x/y und Lage davor
var KX=new Float32Array(KETTE),KY=new Float32Array(KETTE),AX=new Float32Array(KETTE),AY=new Float32Array(KETTE),GLIEDER=null,KT=0,KSTOSS=0;
function ketteNeu(ax,ay){KRUHE=0;for(var i=0;i<KETTE;i++){var u=i/(KETTE-1);KX[i]=AX[i]=PFAHL.x+(ax-PFAHL.x)*u;KY[i]=AY[i]=Math.min(1,PFAHL.ring+(ay-PFAHL.ring)*u+Math.sin(u*3.14)*20)}KT=0}
var KRUHE=0;      // Schritte ohne sichtbare Bewegung
function ketteSchritt(ax,ay){var i,k,dx,dy,d,z,e=KETTE-1,weit=0;if(Math.abs(KX[e]-ax)>.01||Math.abs(KY[e]-ay)>.01||KSTOSS)KRUHE=0;else if(KRUHE>12)return;
 for(i=1;i<e;i++){dx=KX[i]-AX[i];dy=KY[i]-AY[i];weit=Math.max(weit,Math.abs(dx),Math.abs(dy));AX[i]=KX[i];AY[i]=KY[i];var b=KY[i]>=.9+(i%3)*.5;KX[i]+=dx*(b?.55:.97);KY[i]+=dy*.97+.17;if(KSTOSS&&i>e-6)KY[i]-=KSTOSS*(i-e+6)*.32}KSTOSS=0;KRUHE=weit<.2?KRUHE+1:0;
 for(k=0;k<14;k++){var zug=0;KX[0]=PFAHL.x;KY[0]=PFAHL.ring;KX[e]=ax;KY[e]=ay;for(i=0;i<e;i++){dx=KX[i+1]-KX[i];dy=KY[i+1]-KY[i];d=Math.sqrt(dx*dx+dy*dy)||1;if(d<=GLIED)continue;if(d-GLIED>zug)zug=d-GLIED;z=(d-GLIED)/d*.5;if(i){KX[i]+=dx*z;KY[i]+=dy*z}if(i+1<e){KX[i+1]-=dx*z;KY[i+1]-=dy*z}}
  for(i=1;i<e;i++){z=1+(i%3)*.5;if(KY[i]>z)KY[i]=z}if(zug<.02)break}
 KX[e]=ax;KY[e]=ay;KX[0]=PFAHL.x;KY[0]=PFAHL.ring}
function ketteMalen(g,t,ax,ay){var n=KT?Math.min(4,Math.floor((t-KT)/16.7)):0,i;if(!KT||t<KT||t-KT>1500){if(!KT||t<KT)ketteNeu(ax,ay);for(i=0;i<60;i++)ketteSchritt(ax,ay);KT=t}else if(n){for(i=0;i<n;i++)ketteSchritt(ax,ay);KT=t-Math.min(16,(t-KT)-n*16.7)}
 for(i=0;i<KETTE-1;i++){var dx=KX[i+1]-KX[i],dy=KY[i+1]-KY[i],q=Math.abs(dx)>1.6*Math.abs(dy)?0:Math.abs(dy)>1.6*Math.abs(dx)?1:dx*dy>0?2:3;g.drawImage(GLIEDER,(q*2+(i&1))*10,0,10,10,ORT.x+(KX[i]+KX[i+1])/2-2.5,ORT.y+(KY[i]+KY[i+1])/2-2.5,5,5)}}
function gliederMalen(){return bild(40,5,2,function(g){for(var q=0;q<4;q++)for(var a=0;a<2;a++){g.save();g.translate((q*2+a)*5+2.5,2.5);g.rotate([0,Math.PI/2,Math.PI/4,-Math.PI/4][q]);if(a){R(g,-2.4,-.8,4.8,1.6,'#1b1815');R(g,-2,-.4,4,.8,'#a5a298')}else{R(g,-2.5,-1.5,5,3,'#1b1815');R(g,-2,-1,4,2,'#77756c');R(g,-2,-1,4,.6,'#b7b4a8');R(g,-1,-.4,2,.8,'#2a251f')}g.restore()}})}

// ── Haltung, Mund, Schlag ──
var Z={n:'stehen',t:0,d:0},E=['stehen',0,0],MUND=0,MT=-1e9,ST=-1e9,SA=600,SK=0,AUSSEN=-1e9,NAECHST=0,SPRICHT=-1e9,TAKT=0;
// BD7: h = Haltung statt „meckern“, o = {breit, bei} der Sprechblase.
// TD6 (diebleben.js): Er reißt mitten im Lied ab. Der Auftritt (BD5) läuft im Stillen weiter; was er in dieser Zeit verlangt, gilt erst danach. Mit Ton oder nachts: false, dann lässt er sich nicht stören
var RISS=0,RN='stehen',RD=0,SZENE=null;
function reisst(ms,s,h,o){var t=jetzt(),A=root.AT3AUFTRITT,l=A&&A.lage&&A.lage();if(!BOGEN||RISS||SZENE||nacht()||l&&l.ton)return false;RN=Z.n==='schlafen'?'stehen':Z.n;RD=0;ms=Math.max(2200,ms||5200);AUSSEN=MT=t;MUND=0;setze(h&&DAUER[h]?h:'meckern',ms);if(s)sage(s,h?ms-150:ms-900,o);RISS=t+ms;return true}
function rissEnde(t){if(t<RISS&&t>RISS-60000)return;RISS=0;AUSSEN=t;setze(RN,RD||null)}
function setze(n,d){var t=jetzt();if(n==='meckern'||Z.n!==n)KSTOSS=Math.max(KSTOSS,.4);Z.n=n;Z.t=t;Z.d=d==null?DAUER[n]:Math.max(0,+d||0);if(n==='meckern'&&Z.d<2000)Z.d=2000;TAKT=t;L4.neuZeichnen()}
function grund(){return nacht()?'schlafen':'stehen'}
function haltung(n,d){if(!DAUER.hasOwnProperty(n))return false;AUSSEN=jetzt();if(RISS){RN=n;RD=d||0;return true}setze(n,d);return true}
function mund(v){if(RISS)return;AUSSEN=MT=jetzt();MUND=Math.max(0,Math.min(1,+v||0))}
function klopf(s){var t=jetzt(),a=t-ST;if(a>220&&a<1600)SA=a;ST=t;SK=Math.max(0,Math.min(1,s==null?.6:+s||0));KSTOSS=.5+SK}
var RUHIG=false;      // BD9: Lied ohne Instrumente, die Hand ruht auf der Laute, die Kette klopft nicht mit
function schlag(s){if(RISS||RUHIG)return;AUSSEN=jetzt();klopf(s)}
function spruch(k){var L=TX&&TX[k];if(!L||!L.length)return'';var i=Math.floor(zf()*(L.length-1));if(i>=(spruch[k]==null?L.length:spruch[k]))i++;spruch[k]=i;return L[i]}
function sage(s,ms,o){if(!s||!L4.zeige)return false;L4.zeige({x:ORT.x-6,y:ORT.y-MASS-9},null);SPRICHT=jetzt()+ms*.8;return L4.zeige({x:ORT.x-6,y:ORT.y-MASS-9},s,{ms:ms,breit:o&&o.breit||128,bei:o&&o.bei||.72,ton:o&&o.ton})}
function blase(s,ms,o){      // o (BD5, freiwillig): {breit, bei}, damit die Blase in einen schmalen Ausschnitt passt
 AUSSEN=jetzt();if(RISS)return false;if(!s){SPRICHT=-1e9;return L4.zeige?L4.zeige({x:ORT.x-6,y:ORT.y-MASS-9},null):false}return sage(s,ms||2800,o)}
// Zeitvertreib, nur wenn ihn niemand führt und man ihn sieht
function selbst(t){if(t-AUSSEN<60000){NAECHST=0;return}if(!NAECHST||NAECHST<t-20000){NAECHST=t+5000+zf()*8000;return}if(t<NAECHST||Z.d)return;var k;
 if(nacht()){NAECHST=t+50000+zf()*50000;if(Z.n==='schlafen')sage(spruch('schlafen'),3200);return}
 k=['stimmen','meckern','verbeugen','stehen','stimmen','meckern'][Math.floor(zf()*6)];if(k===selbst.k)k='stehen';selbst.k=k;NAECHST=t+16000+zf()*18000;if(k!=='stehen')setze(k);if(k==='stehen'||zf()<.6)sage(spruch(k),k==='meckern'?3800:3000)}
function mundJetzt(t,n){if(t-MT<700)return MUND;if(n==='singen')return[.9,.3,.7,0,.8,.4,0,.6][Math.floor(t/150)%8];if(t<SPRICHT)return[.7,0,.4,.8,0,.5][Math.floor(t/120)%6];return 0}
function schlagJetzt(t){if(RUHIG)return 0;var a=t-ST;if(a>2200){if(!TAKT||t-TAKT>=600){TAKT=t;KSTOSS=.8;TAKTT=t}a=t-TAKTT;return a<100?2:a<230?3:a<380?0:a<540?0:1}return a<100?2:a<240?3:a>SA*.62&&a<SA*1.15?1:0}
var TAKTT=0,ZZZ=[0,0,5, 3,1,1, 2,2,1, 1,3,1, 0,4,5];
function male(g){if(!BOGEN){R(g,ORT.x-11,ORT.y-1,22,3,'rgba(20,16,10,.28)');return}var t0=root.performance.now(),t=jetzt(),n=Z.n;if(RISS){rissEnde(t);n=Z.n}
 if(Z.d&&t-Z.t>=Z.d||t<Z.t)setze(grund(),0);else if(!Z.d&&(n==='stehen'||n==='schlafen')&&t-AUSSEN>=(n==='stehen'?60000:8000)&&n!==grund())setze(grund(),0);
 selbst(t);n=Z.n;var m=mundBild(mundJetzt(t,n));bildVon(n,t-Z.t,Z.d,m,n==='singen'?schlagJetzt(t):0,E);
 var gr=root.L4BARDEHAENDE?root.L4BARDEHAENDE.griff('T',t):null;if(gr!=null&&HA){E[0]='greifen';E[1]=gr;E[2]=0}      // BD20: Handgriff beim Wechsel, HA ist der Bogen mit dem neuen Instrument
 var sz=SZENE&&n==='singen'&&!RISS?SZENE(E,m,schlagJetzt(t)):null,d=sz||HA||DATEN,k=d.col[E[0]],i=k[0]+Math.min(k[1]-1,E[1]),s=d.sk,w=d.cw,h=d.ch,p=d.p[i],x=ORT.x+E[2];      // E[2] auf halbe Weltpunkte: der Bogen hat zwei Bildpunkte je Weltpunkt
 x=Math.round(x*2)/2;L4.zelle(g,sz?sz.bogen:HA?HA.bogen:BOGEN,(i%d.spalten)*w*s,Math.floor(i/d.spalten)*h*s,w*s,h*s,x-d.ax,ORT.y-d.ay,w,h);
 ketteMalen(g,t,p.k[0]+x-ORT.x,p.k[1]);
 if(n==='schlafen'){for(var j=0;j<3;j++){var u=((t-Z.t)/3600+j/3)%1,a=u<.15?u/.15:u>.75?(1-u)/.25:1,q=.8+u*.8,zx=ORT.x-13-u*14+Math.sin(u*7+j)*2,zy=ORT.y-52-u*22;g.globalAlpha=Math.max(0,a);for(var o=0;o<2;o++){var e=o?0:.35;g.fillStyle=o?'#f3ead0':O;for(var z=0;z<ZZZ.length;z+=3)g.fillRect(zx+ZZZ[z]*q-e,zy+ZZZ[z+1]*q-e,ZZZ[z+2]*q+2*e,q+2*e)}}g.globalAlpha=1}
 t0=root.performance.now()-t0;MESS.bilder++;MESS.ms+=(t0-MESS.ms)/Math.min(MESS.bilder,120);if(t0>MESS.max)MESS.max=t0}

// ── Anmelden ──
function aufstellen(){var P=bild(PW,PH,1,pfahlMalen),S=scheinMalen(),i;GLIEDER=gliederMalen();for(i=0;i<4;i++)TOEPFE.push(topfMalen(i));
 L4.bild({id:'bd3-brett',ebene:'boden',x:ORT.x-20,y:ORT.y-5,w:30,h:10,img:bild(30,10,1,function(g){R(g,0,1,30,8,O);R(g,1,2,28,6,'#8a6238');R(g,1,2,28,1,'#b98a52');R(g,1,5,28,1,'#6a4826');[4,13,22].forEach(function(x){R(g,x,3,3,1,'#5a3a1e');R(g,x+2,6,4,1,'#5a3a1e')});R(g,2,3,1,1,'#d6d1c0');R(g,27,6,1,1,'#d6d1c0')})});
 API.pfahlBild=L4.bild({id:'bd3-pfahl',x:ORT.x+PFAHL.x-PX,y:ORT.y-1-PH,w:PW,h:PH,fy:ORT.y-1,img:P});
 API.topfBild=L4.bild({id:'bd3-topf',x:TOPF.x-12,y:TOPF.y-18,w:TW,h:TH,fy:TOPF.y,img:TOEPFE[FUELL]});
 L4.leben({id:'bd3-licht',ebene:'oben',fps:8,rect:{x:ORT.x+LATERNE.x-62,y:ORT.y+LATERNE.y-44,w:124,h:88},male:function(g,t){if(!nacht())return;var x=ORT.x+LATERNE.x,y=ORT.y+LATERNE.y;R(g,x-3,y-4,7,8,'#f0a83c');R(g,x-2,y-2,5,5,'#ffd87a');R(g,x,y-4,1,8,O);
  g.globalCompositeOperation='lighter';g.globalAlpha=.8+.12*Math.sin(t*9.1)+.08*Math.sin(t*3.7);g.drawImage(S,x-60,y-42);g.globalAlpha=1;g.globalCompositeOperation='source-over'}});
 L4.figur({id:'bd3-tullius',name:'Tullius Offkey',x:ORT.x,y:ORT.y,fy:ORT.y,bw:54,bh:82,unten:6,tw:17,th:58,male:male,tippen:function(){return API.tippen()}});
 L4.gehkarte.setze({x:ORT.x-16,y:ORT.y-12,w:44,h:16},2);L4.gehkarte.setze({x:TOPF.x-26,y:TOPF.y-12,w:52,h:12},2);
 MESS.bytes=(P.width*P.height+S.width*S.height+BOGEN.width*BOGEN.height+4*TW*TH*4)*4;MESS.bereit=true;setze(grund(),0);AUSSEN=-1e9}
// BD8 ersetzt das durch die Karte; bis dahin ein Spruch
function antippen(){var n=Z.n==='schlafen'?'schlafen':'stehen';sage(spruch(n),3200);return true}
var API=root.L4BARDE={AUSSEHEN:AUSSEHEN,ort:ORT,topf:TOPF,zuhoerer:ZUHOERER,haltung:haltung,mund:mund,schlag:schlag,blase:blase,reisst:reisst,ruhig:function(an){RUHIG=!!an},fuellung:fuellung,tippen:antippen,haende:function(h){HA=h||null},szene:function(f){SZENE=f||null},pfahlTeil:pfahlTeil,texte:function(){return TX},
 lage:function(){return{haltung:Z.n,bild:E[1],reihe:E[0],vor:E[2],fuellung:FUELL,nacht:nacht()}},mess:MESS,
 _zeit:function(t){ZEIT=t;return ZEIT},_nacht:function(v){NACHT=v==null?null:!!v;return NACHT},_kette:function(){var s=0;for(var i=1;i<KETTE;i++)s+=Math.hypot(KX[i]-KX[i-1],KY[i]-KY[i-1]);return{laenge:s,x:Array.from(KX),y:Array.from(KY),max:(KETTE-1)*GLIED}}};
function json(u){return root.fetch(u+Q).then(function(r){if(!r.ok)throw Error(u+' '+r.status);return r.json()})}
API.bereit=Promise.all([json(BASIS+'../sprache/barde-en.json'),json(BASIS+'barde-tullius.json'),new Promise(function(ok,nein){var im=new root.Image();im.onload=function(){var c=L4._leinwand(im.width,im.height);c.getContext('2d').drawImage(im,0,0);ok(c)};im.onerror=function(){nein(Error('barde-tullius.png'))};im.src=BASIS+'barde-tullius.png'+Q})])
 .then(function(a){TX=a[0];DATEN=a[1];BOGEN=a[2];aufstellen();return true}).catch(function(e){MESS.fehler=String(e&&e.message||e);if(root.console)console.warn('BD3 Barde:',e);return false});
})(typeof self!=='undefined'?self:this);
