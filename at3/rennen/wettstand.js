// WAS DIE DATEI TUT: Der Stand von Lucky Septimus am Start des Hunderennens (HR9, HUNDERENNEN_FAHRPLAN.md; self.L4WETTSTAND): Bühne mit dem fahrbaren Wettstand, darunter der Wettschein für den eigenen Hund.
// Eingang nur über den Zettel am Renntag (rennen/turnier-ui.js), vor dem ersten Lauf. Gerechnet und gebucht wird im Weltkern (rennwette.js, rennturnier.js hrWette).
// Spielerschutz: kein Einsatz ist vorgewählt, „No bet“ ist so groß wie „Bet“, der Satz „On average you lose 15 %“ steht im festen Fuß direkt über den Knöpfen und scrollt nie weg. Niemand lädt ein, nichts erinnert, Quintus rät nie dazu.
// auf({wett, T, hund(g, x, y, n), grund(w, h), ort, art, seed, texte, setze(gold) → Promise(bool)}) → Promise, erfüllt beim Schließen · offen() · neu(wett, T) · male() ein Bild · bauteile() für die Prüfseite
//  wett = stand().wett aus rennturnier.js oder null (dann liegt schon ein Schein), T = laufendes Turnier
// Bühne: Stadt und Seil aus rennen/stadt.js, Zuschauer, Krähen und Küken aus rennen/publikum.js (1.0-Figuren), Septimus aus rennen/septimus.png (tools/hr9-figur.cjs). Der Stand wird einmal im Punktraster des Spielfelds gemalt (halbe Größe, doppelt gezeigt).
// Kosten: zehn Bilder je Sekunde, nur solange die Seite offen ist; „Bewegung reduzieren“ = Standbild. Beim Schließen ist alles frei. Notausschalter ?hr9=0.
(function(root){
'use strict';
var D=root.document,SRC=D.currentScript&&D.currentScript.src||'',VV=(/[?&]v=[^&#]+/.exec(SRC)||[''])[0].replace(/^[&]/,'?'),AT3=SRC.replace(/rennen\/[^/]*([?#].*)?$/,''),O=null,U='#24140a';
var SW=286,SH=206,BO=186;      // Stand in Punkten, BO = Boden
function t(k,w){var v=O.o.texte[k];return v==null?k:String(v).replace(/\{(\w+)\}/g,function(m,a){return w&&w[a]!=null?w[a]:m})}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function ruhig(){return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function hash(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function lw(w,h){var c=D.createElement('canvas');c.width=w;c.height=h;return c}
function R(g,x,y,w,h,f){g.fillStyle=f;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}

// ══════ Der Stand, einmal gemalt ══════
var HZ=['#a9764a','#8f6038','#744a2a','#553419'];
function brett(g,x,y,w,h,s){R(g,x-1,y-1,w+2,h+2,U);R(g,x,y,w,h,HZ[1]);R(g,x,y,w,1,HZ[0]);R(g,x,y+h-1,w,1,HZ[3]);for(var i=0;i<w/9;i++)R(g,x+hash(i*7+s)*(w-8),y+1+hash(i*3+s)*(h-3),3+hash(i+s)*6,1,hash(i*5+s)<.5?HZ[2]:HZ[0]);if(w>14){R(g,x+2,y+(h>>1),1,1,U);R(g,x+w-3,y+(h>>1),1,1,U)}}
function pfosten(g,x,y0,y1,s){R(g,x-1,y0-1,9,y1-y0+2,U);R(g,x,y0,7,y1-y0,HZ[1]);R(g,x,y0,2,y1-y0,HZ[0]);R(g,x+5,y0,2,y1-y0,HZ[3]);for(var y=y0+5;y<y1-6;y+=11)R(g,x+3,y+hash(y+s)*5,1,5,HZ[2]);R(g,x-1,y0+22,9,4,'#c9a56c');R(g,x-1,y0+23,9,1,'#8f6a36');R(g,x-1,y0+25,9,1,'#8f6a36')}
function rad(g,X,Y,r){for(var y=-r;y<=r;y++)for(var x=-r;x<=r;x++){var d=Math.hypot(x,y),a=Math.atan2(y,x),q=((a/Math.PI*4+16)%1),f=null;if(d<=r+.3&&d>r-1)f=U;else if(d<=r-1&&d>r-4.4)f=x+y<-3?HZ[0]:x+y>r?HZ[3]:HZ[1];else if(d<=r-4.4&&d>r-5.5)f=U;else if(d<=5)f=d>4?U:d<2?'#8b919c':HZ[2];else if(d<r-5&&Math.min(q,1-q)*d*.785<1.5)f=Math.min(q,1-q)*d*.785<.8?HZ[0]:U;if(f)R(g,X+x,Y+y,1,1,f)}
 for(var i=0;i<8;i++)R(g,X+Math.round(Math.cos(i*.785+.4)*(r-2.6)),Y+Math.round(Math.sin(i*.785+.4)*(r-2.6)),1,1,U);R(g,X-r+3,Y+r-3,6,2,'#a5814f');R(g,X+2,Y+r-3,5,2,'#8d6d45')}
// Das große Hufeisen: Öffnung nach unten, das Glück fällt auf seine Seite der Theke
function hufeisen(g,X,Y){for(var y=-22;y<=20;y++)for(var x=-24;x<=24;x++){var d=y<0?Math.hypot(x,y*1.08):Math.hypot(x+(x<0?-1:1)*y*.12,0),in1=y<0?d<23:Math.abs(x)<23-y*.16,in2=y<0?d<12.5:Math.abs(x)<12.5-y*.1,r=y<0?d>21.6:Math.abs(x)>21.6-y*.16,r2=y<0?d<13.8:Math.abs(x)<13.8-y*.1;if(!in1||in2)continue;R(g,X+x,Y+y,1,1,r||r2||y>18?U:(x+y<-14?'#e2e2dc':x<0&&y<6?'#b7bdc8':x>14||y>12?'#5a5f69':'#8b919c'))}
 [[-18,-2],[-15,-11],[-6,-17],[6,-17],[15,-11],[18,-2],[-17,8],[17,8]].forEach(function(p){R(g,X+p[0]-1,Y+p[1]-1,3,3,U);R(g,X+p[0],Y+p[1],1,1,'#e6b642')});R(g,X-20,Y+2,3,4,'#a0603a');R(g,X+13,Y-4,4,3,'#a0603a');R(g,X+15,Y-1,2,2,'#7a4426')}
function muenze(g,x,y){R(g,x-2,y-3,5,7,U);R(g,x-3,y-2,7,5,U);R(g,x-2,y-2,5,5,'#e6b642');R(g,x-1,y-2,3,1,'#fff0b4');R(g,x-2,y-1,1,3,'#fff0b4');R(g,x+2,y,1,2,'#b07a20');R(g,x,y-1,1,3,'#b07a20')}
var STREIF=[['#f0e2c0','#d9c698','#b39d6c','#8c774c'],['#6e4a7c','#553663','#3e2549','#2b1833']];
function hinten(){var c=lw(SW,SH),g=c.getContext('2d'),i,x,y;
 // Leiter lehnt links, man darf gern hindurch
 for(i=0;i<2;i++)for(y=44;y<BO+2;y++){x=8+i*20+(BO-y)*.2;R(g,x-1,y,5,1,U);R(g,x,y,3,1,HZ[1]);R(g,x,y,1,1,HZ[0])}for(y=58;y<BO-6;y+=14){x=8+(BO-y)*.2;R(g,x+2,y-1,20,5,U);R(g,x+3,y,18,3,y===100?'#c9a56c':HZ[2]);R(g,x+3,y,18,1,HZ[0])}
 // Rückwand: dunkler Stoff in Falten, Flicken, Mottenlöcher
 R(g,57,66,172,84,U);for(x=58;x<228;x++){var f=Math.sin(x*.42)+Math.sin(x*.17+1)*.6;for(y=66;y<149;y+=1)if(1)R(g,x,y,1,1,y<74?'#1c2a24':f>.7?'#356a55':f>-.2?'#285443':f>-.9?'#1e4235':'#17332a')}
 R(g,64,112,13,11,'#7e2a32');for(i=0;i<6;i++){R(g,64+i*2,111,1,1,'#e4d8b6');R(g,65+i*2,123,1,1,'#e4d8b6')}R(g,66,114,5,3,'#a8444a');R(g,215,120,2,2,'#0e1c17');R(g,86,130,2,1,'#0e1c17');
 // Regal rechts (108 Punkte verschoben): Würfelbecher, Glas mit drei Herzen, vier Hasenpfoten (eine fehlt), zerbrochener Spiegel
 g.save();g.translate(108,0);brett(g,62,104,54,4,3);R(g,66,108,3,5,HZ[3]);R(g,109,108,3,5,HZ[3]);
 R(g,64,91,11,13,U);R(g,65,92,9,12,'#8a5a2e');R(g,65,92,3,12,'#a97c4c');R(g,65,95,9,1,'#5a3a1e');R(g,66,88,6,4,U);R(g,67,89,4,3,'#fbf4de');R(g,68,90,1,1,U);
 R(g,78,88,13,16,U);R(g,79,91,11,12,'#9ec4b8');R(g,79,91,2,12,'#d8efe6');R(g,79,89,11,2,'#a9764a');[[82,97],[86,95],[84,100]].forEach(function(p){R(g,p[0],p[1],3,3,'#c0283a');R(g,p[0],p[1],1,1,'#ff8a90')});
 R(g,94,84,19,20,U);R(g,95,85,17,18,'#b07a20');R(g,97,87,13,14,'#b7d2da');R(g,97,87,5,4,'#eef8fa');for(i=0;i<9;i++){R(g,101+i*.8,87+i*1.5,1,2,'#5a6f78');R(g,104-i*.7,93+i*.9,1,1,'#5a6f78')}R(g,107,96,3,5,'#17332a');
 brett(g,62,80,34,3,9);for(i=0;i<4;i++){if(i===2){R(g,65+i*8,83,1,3,'#c9a56c');continue}R(g,64+i*8,83,3,2,'#e6b642');R(g,63+i*8,85,5,8,U);R(g,64+i*8,86,3,6,['#cfc4ae','#a08a6c','','#efe6d2'][i]);R(g,64+i*8,91,1,1,U);R(g,66+i*8,91,1,1,U)}
 g.restore();
 // Rahmen für die Schiefertafel mit der Quote, links, damit keine Sprechblase sie verdeckt
 g.save();g.translate(-108,0);
 R(g,172,78,49,38,U);R(g,173,79,47,36,HZ[1]);R(g,173,79,47,1,HZ[0]);R(g,176,82,41,30,U);R(g,177,83,39,28,'#2f3a3c');for(i=0;i<16;i++)R(g,178+hash(i*3)*32,84+hash(i*7)*25,3+hash(i)*7,1,'#3b484a');R(g,195,74,1,4,'#c9a56c');g.restore();
 pfosten(g,52,60,BO-8,1);pfosten(g,227,60,BO-8,5);return c}
function vorn(B){var c=lw(SW,SH),g=c.getContext('2d'),i,x,y,k;
 // Kasten, abgeblätterte Farbe
 R(g,49,146,188,33,U);for(i=0;i<11;i++){x=50+i*17;R(g,x,147,16,31,i%2?'#553663':'#66426f');R(g,x,147,1,31,'#7d5a86');R(g,x+15,147,1,31,'#36203f');for(k=0;k<4;k++)if(hash(i*9+k)<.6){var ax=x+2+hash(i*5+k)*10,ay=149+hash(i*3+k*7)*24;R(g,ax,ay,3+hash(k+i)*3,2+hash(k*3+i)*4,HZ[2]);R(g,ax,ay,2,1,HZ[1])}}R(g,50,175,186,3,'#36203f');
 // Theke: überstehendes Brett, Messinglaufschiene
 R(g,42,137,202,10,U);R(g,43,138,200,7,HZ[1]);R(g,43,138,200,2,HZ[0]);R(g,43,144,200,1,HZ[3]);for(i=0;i<24;i++)R(g,46+hash(i*11)*186,140+hash(i*7)*4,5+hash(i)*9,1,hash(i*3)<.6?HZ[2]:HZ[0]);for(x=50;x<240;x+=22){R(g,x,142,2,2,'#e6b642');R(g,x+1,143,1,1,'#6f4410')}R(g,120,139,7,2,HZ[3]);R(g,121,139,5,1,'#4a1820');
 // Auf der Theke: Münztürme, Rechenbrett, Spieß mit Scheinen, rostige Glocke, Tasse
 [[62,5],[70,3],[78,6]].forEach(function(p,q){for(k=0;k<p[1];k++){R(g,p[0]-4,134-k*3,9,4,U);R(g,p[0]-3,135-k*3,7,2,k%2?'#e6b642':'#d29f32');R(g,p[0]-3,135-k*3,3,1,'#fff0b4')}});
 R(g,88,122,23,16,U);R(g,89,123,21,14,HZ[2]);for(i=0;i<3;i++){R(g,90,126+i*4,19,1,'#d9d2c0');for(k=0;k<5;k++)R(g,91+k*3+(k>2-i?4:0),125+i*4,2,3,['#c0283a','#e6b642','#4a9ab4'][i])}
 R(g,184,117,1,20,'#b7bdc8');R(g,180,135,9,3,U);for(i=0;i<5;i++){y=121+i*3;R(g,178+(i%2)*2,y-1,13,4,U);R(g,179+(i%2)*2,y,11,2,['#fbf4de','#e6b0a8','#e4d8b6'][i%3])}
 R(g,199,127,14,11,U);R(g,200,130,12,7,'#a0603a');R(g,202,128,8,3,'#b87848');R(g,202,130,2,5,'#d0925c');R(g,205,125,3,3,U);R(g,206,135,3,2,'#5a3018');R(g,216,129,9,9,U);R(g,217,130,7,7,'#d9d2c0');R(g,217,130,2,7,'#fbf4de');R(g,225,131,3,4,U);R(g,218,130,5,1,'#4a2c1a');
 // Räder und Deichsel: er kann jederzeit gehen
 brett(g,240,166,42,5,21);R(g,276,162,6,13,U);R(g,277,163,4,11,HZ[2]);R(g,277,163,1,11,HZ[0]);rad(g,66,BO-18,18);rad(g,220,BO-18,18);
 // Gepackter Koffer auf der Deichsel
 R(g,246,146,27,20,U);R(g,247,147,25,18,'#8a4a38');R(g,247,147,25,2,'#b06a50');R(g,247,162,25,3,'#5e2e22');R(g,251,147,3,18,'#4a2c1a');R(g,265,147,3,18,'#4a2c1a');R(g,251,154,3,3,'#e6b642');R(g,265,154,3,3,'#e6b642');R(g,256,143,8,4,U);R(g,257,144,6,2,'#4a2c1a');R(g,256,150,6,5,'#e4d8b6');R(g,257,151,3,1,'#c0283a');R(g,268,144,5,3,'#e6b0a8');      // ein Hosenbein klemmt
 // Dach: gestreiftes Tuch, Flicken, ausgefranster Saum
 for(x=38;x<248;x++){var st=Math.floor((x-38)/15)%2,F=STREIF[st],o=34+Math.round(Math.pow(Math.abs(x-143)/105,2)*9),fr=60+Math.round(Math.sin((x-38)/15*Math.PI)*0+Math.abs(Math.sin((x-38)/15*Math.PI))*6)-(hash(x)<.16?2:0),sch=Math.sin((x-38)/15*Math.PI);if((x>=98&&x<101)||(x>=203&&x<205))fr-=4;for(y=o;y<fr;y++)R(g,x,y,1,1,y===o?U:y<o+3?F[0]:y>fr-2?U:y===56?F[3]:y>56?F[2]:(x-38)%15===0?F[3]:y>50||sch<.25?F[2]:hash(x*7+y*13)<.05?F[2]:y<o+8?F[0]:F[1])}
 R(g,37,43,2,20,U);R(g,247,43,2,20,U);[[58,45,'#4a8a94','#7ab8c0'],[214,42,'#b5812a','#d9a93c']].forEach(function(p){R(g,p[0]-1,p[1]-1,15,10,U);R(g,p[0],p[1],13,8,p[2]);R(g,p[0],p[1],13,2,p[3]);for(k=0;k<5;k++){R(g,p[0]+1+k*3,p[1]-2,1,2,'#fbf4de');R(g,p[0]+1+k*3,p[1]+7,1,2,'#fbf4de')}});
 hufeisen(g,143,22);[[134,33],[151,36],[141,38],[159,40],[126,40]].forEach(function(p){muenze(g,p[0],p[1])});
 g.drawImage(B(O.o.texte['schild.name'],{f:'#5a2f1a',c:'#f0cc5a'}),82,41);
 g.drawImage(B(O.o.texte['schild.theke']),106,143);g.drawImage(B(O.o.texte['schild.weg'],{f:'#8e1f2a',c:'#fff4d8'}),214,186-1);return c}
// Kram auf dem Boden: Schatten, Scheine, Stroh, Radspuren
function boden(){var c=lw(390,60),g=c.getContext('2d'),i,x,y;for(y=0;y<14;y++){var b=128-Math.abs(y-5)*7;for(x=-b;x<b;x++)if((x+y)%2||y>1&&y<9&&Math.abs(x)<b-14)R(g,192+x,20+y,1,1,'rgba(48,28,10,.42)')}for(i=0;i<120;i++){x=60+hash(i*3)*280;R(g,x,34+hash(i*7)*5+(i%2)*3,5,1,'rgba(90,60,28,.45)')}
 for(i=0;i<26;i++){x=hash(i*13+4)*380;y=22+hash(i*17)*34;if(i%3){R(g,x-1,y-1,7,5,U);R(g,x,y,5,3,['#fbf4de','#e6b0a8','#d8b04a','#e4d8b6'][i%4]);R(g,x+1,y+1,3,1,'#8a7a5a')}else{R(g,x,y,6,1,'#e3c68e');R(g,x+2,y+1,5,1,'#8d6d45')}}return c}

// ══════ Bühne ══════
function skript(u){return new Promise(function(ok,no){var s=D.createElement('script');s.src=u;s.onload=ok;s.onerror=function(){no(new Error(u))};D.head.appendChild(s)})}
function bild(u){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){ok(i)};i.onerror=function(){no(new Error(u))};i.src=u})}
function lade(M){var o=O.o;return(root.L4RENNEN?Promise.resolve():skript(AT3+'rennen/ansicht.js'+VV)).then(function(){return Promise.all([root.L4RENNEN.leute(),root.L4RENNEN.texte(),bild(AT3+'rennen/septimus.png'+VV),root.fetch(AT3+'rennen/septimus.json'+VV).then(function(r){return r.json()}),D.fonts?D.fonts.load('16px "AT3 Text"').catch(function(){}):0])}).then(function(a){if(O!==M)return;
  M.LT=a[1].T;M.SJ=a[3];var L=a[0],B=L.brett,S=root.L4RENNSTADT;M.B=B;
  function setz(li){var f=lw(a[2].width,a[2].height);f.getContext('2d').drawImage(a[2],0,0);M.sep=S.faerbe(f,li);M.hin=S.faerbe(hinten(),li);M.vor=S.faerbe(vorn(B),li);M.bod=S.faerbe(boden(),li);M.lei=S.faerbe(B(o.texte['schild.leiter']),li);M.li=li;M.ta=null}
  setz(null);male();
  return Promise.all([S.buehne({art:o.art==='weight'?'weight':'dash',ort:o.ort,seed:o.seed%5+1,pixel:1400}).then(function(St){if(O!==M){St.frei();return}M.stadt=St;if(St.licht())setz(St.licht())},function(e){if(root.console)console.warn('HR9:',e.message)}),
   L.laden({seed:o.seed%997,licht:null,texte:Object.assign({},M.LT,{schilder:o.texte.schilder}),zahl:6}).then(function(P){if(O!==M){P.frei();return}M.leute=P})]).then(function(){M.fertig=1;male()})})}
var FOLGE=['stehen','zaehlen','stehen','wuerfel','reden','kreide','stehen','reiben','kreuzen','reden','hut','stehen'];
// Welche Folge läuft gerade? Nach dem Wetten einmal schein, bei Ablehnung öfter nein
function haltung(M,z){var J=M.SJ.folgen;if(M.eben&&z<M.eben[1]+J[M.eben[0]].b.length/J[M.eben[0]].fps)return[M.eben[0],Math.floor((z-M.eben[1])*J[M.eben[0]].fps)];
 if(z<M.von)M.L=null;if(M.L==null||z>=M.bis){M.L=M.L==null?0:M.L+1;var k=FOLGE[M.L%FOLGE.length];if(!O.wett&&k==='kreide')k='zaehlen';if(O.wett&&!O.wett.ok&&k==='kreide')k='nein';M.k=k;M.von=z;var d=J[k].b.length/J[k].fps;M.bis=z+(k==='stehen'?d*1.5:k==='zaehlen'||k==='wuerfel'?d:d*2);
  if(k==='reden'||k==='hut'){M.satz=(M.satz==null?O.o.seed%40:M.satz+7)%40;M.rede=z}}
 return[M.k,Math.floor((z-M.von)*J[M.k].fps)%J[M.k].b.length]}
function zeilen(s){var Z=[],z='';s.split(' ').forEach(function(w){if((z+' '+w).trim().length>22&&z){Z.push(z);z=w}else z=(z+' '+w).trim()});Z.push(z);return Z}
function tafelText(M){var k=O.wett?O.wett.ok?O.wett.quote.toFixed(2):'nein':O.o.T.wette?O.o.T.wette.quote.toFixed(2):'';if(M.ta===k&&M.tb)return M.tb;M.ta=k;var c=lw(39,28),g=c.getContext('2d',{willReadFrequently:true});g.font='16px "AT3 Text",monospace';g.textBaseline='top';g.fillStyle='#f4f0e4';(k==='nein'?O.o.texte['tafel.zu']:[k]).forEach(function(l,i,A){g.fillText(l,Math.round((39-g.measureText(l).width)/2),(A.length>1?1:6)+i*12)});
 var d=g.getImageData(0,0,39,28);for(var i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>110?255:0;g.putImageData(d,0,0);return M.tb=c}
function male(){var M=O;if(!M||!M.cv)return;var c=M.cv,g=c.getContext('2d'),W=c.width/2,H=c.height/2,z=M.still?3:M.zeit,n=Math.floor(z*10),a=root.performance.now(),i,x,y;g.imageSmoothingEnabled=false;g.setTransform(1,0,0,1,0,0);
 var X0=Math.round((W-SW)/2)-16,Y0=H-SH-9,SEILY=(Y0+BO-34)*2;       // hier läuft hinten das Seil
 if(M.stadt){var y0=652-SEILY,E={cam:300,W:Math.round(c.width*2.7)/* wer am Seil redet, steht so außerhalb des Bilds: hier spricht nur Septimus */,H:c.height,y0:y0,t:z,front:0,phase:0,stuerze:[],ziel:9999,sieg:null,still:M.still,oben:2,seed:M.o.seed%997};if(y0<0){g.fillStyle='#4a4038';g.fillRect(0,0,c.width,-y0)}g.save();if(y0<0){g.translate(0,-y0);E.y0=0}M.stadt.male(g,E.cam,c.width,Math.max(0,y0),c.height,M.still?0:z);if(M.leute)M.leute.hinten(g,E);g.restore()}
 else g.drawImage(M.o.grund(W,H),0,0,c.width,c.height);
 if(!M.vor)return;function p(b,x,y){g.drawImage(b,Math.round(x)*2,Math.round(y)*2,b.width*2,b.height*2)}
 p(M.bod,X0-52,Y0+BO-28);p(M.hin,X0,Y0);g.setTransform(2,0,0,2,0,0);
 if(!M.still&&n%97<3)R(g,X0+70+n%3*9,Y0+84,6,26,'rgba(255,255,255,.07)');p2(tafelText(M),X0+69,Y0+83);function p2(b,x,y){g.drawImage(b,x,y)}
 // Septimus hinter der Theke
 g.setTransform(1,0,0,1,0,0);var h=haltung(M,z),q=M.SJ.b[M.SJ.folgen[h[0]].b[Math.min(h[1],M.SJ.folgen[h[0]].b.length-1)]],fx=(X0+141)*2,fy=(Y0+154)*2;g.save();g.beginPath();g.rect(0,0,c.width,(Y0+140)*2);g.clip();if(h[0]==='kreide'){g.translate(fx*2,0);g.scale(-1,1)}/* zur Tafel gedreht */g.drawImage(M.sep,q[0],q[1],q[2],q[3],fx-q[4],fy-q[5],q[2],q[3]);g.restore();M.kopf=[fx+q[6],fy+q[7]];
 p(M.vor,X0,Y0);p(M.lei,X0+4,Y0+BO-28);g.setTransform(2,0,0,2,0,0);
 // Laterne am linken Pfosten, Hasenpfote am rechten (Pendel), Fliegen, fallende Münze, Wettscheine im Wind
 var sw=M.still?0:Math.round(Math.sin(z*1.3)*1.4),f=n%4;x=X0+40+sw;y=Y0+72;if(M.li)for(i=0;i<3;i++)R(g,x-22+i*7,y-14+i*6,46-i*14,42-i*12,'rgba(255,206,110,.10)');R(g,X0+44,Y0+66,8,2,U);R(g,x+4,y-5,1,5,U);R(g,x,y,10,14,U);R(g,x+1,y+1,8,2,'#5a5f69');R(g,x+2,y+4,6,7,'#7a4a12');R(g,x+3,y+5+(f===1?1:0),4,6-(f===1?1:0),'#f0a53a');R(g,x+4+(f===3?1:0),y+7,2,3,'#ffe9a0');
 var pe=M.still?0:Math.sin(z*2.1)*4;for(i=0;i<8;i++)R(g,X0+241+pe*i/8,Y0+66+i*2,1,2,'#c9a56c');x=X0+239+pe;y=Y0+82;R(g,x,y,6,2,'#e6b642');R(g,x-1,y+2,8,10,U);R(g,x,y+3,6,8,'#d8ccb4');R(g,x,y+3,2,8,'#f6efe0');R(g,x+1,y+10,1,1,U);R(g,x+4,y+10,1,1,U);
 if(!M.still){for(i=0;i<2;i++){x=X0+110+i*90+Math.sin(z*3.1+i*2)*20+Math.sin(z*8+i)*5;y=Y0+112-i*30+Math.cos(z*4.3+i)*9;R(g,x,y,2,2,'#1a1a1a');R(g,x+(n%2?2:-2),y-1,2,1,'#cfd6dc')}
  var mz=z%11;if(mz<1.1){muenze(g,X0+126,Y0+42+Math.min(94,mz*mz*110))}else if(mz<1.5)R(g,X0+125+n%3*2,Y0+130,2,2,'#fff8d8');
  for(i=0;i<3;i++){var u=(z*.09+i*.37)%1;x=W+20-u*(W+60);y=H-16-i*9-Math.abs(Math.sin(z*2+i*2))*9;R(g,x-1,y-1,8,n%4<2?6:4,U);R(g,x,y,6,n%4<2?4:2,['#fbf4de','#e6b0a8','#e4d8b6'][i])}}
 g.setTransform(1,0,0,1,0,0);
 if(M.leute){var kt=(z%26)-6;if(!M.still&&kt>-5&&kt<9)M.leute.boden(g,{cam:0,W:c.width,H:c.height,y0:652-(H-20)*2,t:kt,front:0,phase:0,sieg:null})}
 M.o.hund(g,X0+SW+30,H-5,M.still?0:n);
 if(M.B&&M.satz!=null&&z-M.rede<3.6&&!M.still||M.tipp){var s=M.o.texte.sprueche[M.satz||0],b=M.bl===s?M.bb:(M.bl=s,M.bb=M.B(zeilen(s),{f:'#f7f0de',zipfel:1})),bx=Math.max(4,Math.min(c.width-b.width*2-4,M.kopf[0]+6)),by=Math.max(4,M.kopf[1]-b.height*2+14);p(b,bx/2,by/2)}
 M.ms.push(root.performance.now()-a)}
function takt(){var M=O;if(!M||D.hidden)return;M.zeit+=.1;if(M.tipp&&M.zeit>M.tipp)M.tipp=0;male()}

// ══════ Seite ══════
function namen(T){var L=T.hunde.filter(function(h){return h.da!==0}).map(function(h){return h.name});return L.length>1?L.join(' '+(O.o.und||'and')+' '):L[0]||''}
function seite(){var M=O,w=M.wett,T=M.o.T,nm=namen(T),zwei=T.ids&&T.ids.length>1,einz=T.form==='einzel',h='',fu='',loss='<p class="loss">'+esc(t('loss',{v:w&&w.verlust||15}))+'</p>',b=function(tu,s,x){return'<button type="button" class="k" data-tu="'+tu+'"'+(x||'')+'>'+esc(s)+'</button>'};
 if(T.wette){h='<p class="gr">'+esc(t('gesetzt',{g:T.wette.gold,name:nm}))+'</p><p>'+esc(t(zwei?'gesetzt3':'gesetzt2',{a:Math.round(T.wette.gold*T.wette.quote)}))+'</p>';fu=loss+'<div class="kn">'+b('zu',t('zurueck'))+'</div>'}
 else if(!w||!w.ok){var gr=w&&w.grund||'long';h='<p class="gr">'+esc(t(gr,{name:nm}))+'</p><p>'+esc(t(gr+'2',{n:w?w.chance<1?'less than 1':w.chance:0}))+'</p>';fu='<div class="kn">'+b('zu',t('zurueck'))+'</div>'}
 else{h='<p class="gr">'+esc(t('auf'+(einz?'.einzel':'')+(zwei?'2':''),{name:nm}))+'</p><p class="qu">'+esc(t('quote',{q:w.quote.toFixed(2)}))+'</p><p>'+esc(t('rechnet',{n:w.chance}))+'</p><div class="st">'+w.stufen.map(function(s){var zu=s>w.gold;return'<button type="button" class="k'+(M.wahl===s?' an':'')+'" data-g="'+s+'" aria-pressed="'+(M.wahl===s)+'"'+(zu||M.sendet?' disabled':'')+'>'+esc(t('gold',{g:s}))+'<small>'+esc(zu?t('leer'):t('zahlt',{a:Math.round(s*w.quote)}))+'</small></button>'}).join('')+'</div>'+(M.fehler?'<p class="fe" role="alert">'+esc(t('fehler'))+'</p>':'');
  fu=loss+'<div class="kn">'+b('zu',t('nein'),M.sendet?' disabled':'')+b('setze',M.sendet?t('moment'):M.wahl?t('setze',{g:M.wahl}):t('waehle'),M.wahl&&!M.sendet?'':' disabled')+'</div>'}
 M.el.querySelector('.in').innerHTML='<div class="sc">'+h+'</div><div class="re"><p>'+esc(t('regeln'))+'</p>'+(w&&!T.wette?'<p>'+esc(t('kasse',{g:w.gold}))+'</p>':'')+'<p>'+esc(t('quintus'))+'</p></div>';M.el.querySelector('.fu').innerHTML=fu}
function stil(){if(D.getElementById('hr9Css'))return;var c=D.createElement('style');c.id='hr9Css';var P='background:#d8c499;border:3px solid #412614;box-shadow:inset 0 0 0 3px #b49c6c';
 c.textContent='#hr9{position:fixed;inset:0;z-index:57;background:#0e0c0b;font:20px/1.1 "AT3 Text",monospace;color:#24140a;-webkit-font-smoothing:none;-webkit-tap-highlight-color:transparent}#hr9:focus{outline:0}#hr9 *{box-sizing:border-box;margin:0;letter-spacing:0}#hr9 .bl{display:flex;flex-direction:column;width:100%;max-width:560px;height:100%;margin:0 auto;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}#hr9 header{flex:none;display:flex;align-items:center;gap:8px;min-height:54px;padding:3px 5px 3px 12px;'+P+'}#hr9 h1{flex:1;font-size:24px;line-height:1;font-weight:normal;color:#8e1f2a}'+
 '#hr9 .k{min-height:50px;padding:4px 9px;font:inherit;font-size:20px;line-height:1;color:#24140a;background:#c09a6c;border:3px solid;border-color:#f6ecd0 #5f3d23 #5f3d23 #f6ecd0;border-radius:0;cursor:pointer;touch-action:manipulation}#hr9 .k:active{background:#f6ecd0}#hr9 .k:disabled{background:#b3a07c;color:#4a3a26;border-color:#cbb98f #8a7452 #8a7452 #cbb98f;cursor:default}#hr9 .k.an{background:#1c527c;color:#fff4d8;border-color:#a8dcff #0e2c44 #0e2c44 #a8dcff}#hr9 .k small{display:block;font-size:18px;margin-top:3px}#hr9 button:focus-visible{outline:3px solid #4fa8e8;outline-offset:1px}#hr9 header .x{width:44px;min-height:44px;padding:0;font-size:26px}'+
 '#hr9 canvas{flex:none;display:block;width:100%;height:236px;border:solid #412614;border-width:0 3px;image-rendering:pixelated}#hr9 .in{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:7px 8px;display:flex;flex-direction:column;gap:7px}#hr9 .in>*{flex:none}#hr9 .sc,#hr9 .re{padding:10px 12px;'+P+'}#hr9 .sc{background:#efe0b6}#hr9 p+p{margin-top:5px}#hr9 .gr{font-size:23px;line-height:1.05}#hr9 .qu{font-size:23px;line-height:1.05;color:#8e1f2a}#hr9 .st{display:flex;gap:7px;margin-top:9px}#hr9 .st .k{flex:1;min-width:0;min-height:54px}#hr9 .fe{color:#8e1f2a}'+
 '#hr9 .fu{flex:none;padding:8px 8px 10px;'+P+'}#hr9 .loss{font-size:24px;line-height:1;text-align:center;color:#24140a;margin-bottom:8px}#hr9 .kn{display:flex;gap:8px}#hr9 .kn .k{flex:1 1 0;min-width:0}'+
 '@media (max-height:720px) and (orientation:portrait){#hr9 canvas{height:222px}}@media (orientation:landscape) and (max-height:560px){#hr9 .bl{max-width:none;display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,46%);grid-template-rows:auto minmax(0,1fr) auto}#hr9 header{grid-column:1/3;min-height:48px}#hr9 canvas{grid-row:2/4;height:100%}#hr9 .in{grid-column:2}#hr9 .fu{grid-column:2}}';D.head.appendChild(c)}
function mass(){var c=O&&O.cv;if(!c)return;c.width=Math.max(300,c.clientWidth)*2;c.height=Math.max(150,c.clientHeight)*2;male()}
function zu(){var M=O;if(!M||M.sendet)return;O=null;root.clearInterval(M.uhr);root.removeEventListener('keydown',taste,true);root.removeEventListener('resize',mass);if(M.stadt)M.stadt.frei();if(M.leute)M.leute.frei();['sep','hin','vor','bod'].forEach(function(k){if(M[k])M[k].width=1});M.el.remove();if(M.alt&&M.alt.focus)try{M.alt.focus({preventScroll:true})}catch(e){}M.ok()}
function taste(e){if(e.key==='Escape'&&O){e.preventDefault();e.stopPropagation();zu()}}
function tipp(ev){var M=O,x=ev.target.closest('button'),tu=x&&x.getAttribute('data-tu'),s=x&&x.getAttribute('data-g');if(ev.target===M.cv&&M.SJ){M.satz=(M.satz==null?0:M.satz+1)%40;M.rede=M.zeit;M.tipp=M.zeit+3.6;male();return}if(!x||x.disabled||M.sendet)return;
 if(tu==='zu')zu();else if(s!=null){M.wahl=M.wahl===+s?0:+s;M.fehler=0;seite();var b=M.el.querySelector('[data-g="'+s+'"]');if(b)b.focus({preventScroll:true})}
 else if(tu==='setze'&&M.wahl){M.sendet=1;M.fehler=0;seite();M.o.setze(M.wahl).then(function(r){return r},function(){return false}).then(function(r){M.sendet=0;if(O!==M)return;if(r){M.eben=['schein',M.zeit]}else M.fehler=1;seite();male();M.el.focus({preventScroll:true})})}}
function auf(o){if(O)return O.fertigP;stil();var M=O={o:o,wett:o.wett,wahl:0,zeit:0,still:ruhig(),ms:[]},e=M.el=D.createElement('div');e.id='hr9';e.setAttribute('role','dialog');e.setAttribute('aria-modal','true');e.setAttribute('aria-label',t('titel'));e.tabIndex=-1;M.alt=D.activeElement;
 e.innerHTML='<div class="bl"><header><h1>'+esc(t('titel'))+'</h1><button type="button" class="k x" data-tu="zu" aria-label="'+esc(t('zu'))+'">×</button></header><canvas role="img" aria-label="'+esc(t('bild'))+'"></canvas><div class="in"></div><div class="fu"></div></div>';D.body.appendChild(e);M.cv=e.querySelector('canvas');seite();e.addEventListener('click',tipp);root.addEventListener('keydown',taste,true);root.addEventListener('resize',mass);e.focus({preventScroll:true});mass();
 if(!M.still)M.uhr=root.setInterval(takt,100);lade(M).catch(function(x){if(root.console)console.warn('HR9:',x&&x.message||x)});return M.fertigP=new Promise(function(ok){M.ok=ok})}
root.L4WETTSTAND={auf:auf,zu:zu,male:male,neu:function(w,T){if(!O)return;O.wett=w;O.o.T=T;O.ta=null;if(!O.sendet)seite();male()},offen:function(){return O?{wahl:O.wahl,wett:O.wett,fertig:!!O.fertig,ms:O.ms,zeit:O.zeit,k:O.k}:null},stelle:function(z){if(O){root.clearInterval(O.uhr);O.zeit=z;male()}}};
})(typeof self!=='undefined'?self:this);
