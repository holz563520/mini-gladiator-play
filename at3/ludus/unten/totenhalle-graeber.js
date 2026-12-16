// WAS DIE DATEI TUT: Halle der Toten unter Tage, Grabmale (TOTENHALLE_FAHRPLAN.md, Schritt TH3): self.L4GRAEBER. Fünf Grabstufen mal vier Schmuckstufen, je Grab kleine Abweichungen aus
// der Grabnummer (Form, Riss, Neigung, Farbe), dazu Grabhügel, Feuer und das offene Grab „Reserved“. Reine Zeichnungen in feste Zellen, gebacken von totenhalle.js (L4TOTE); ohne diese
// Datei zeichnet die Halle ihre schlichten Steine aus TH1.
// · Stufen: 1 Nameless (Reststück: schief, zerbrochen, kopfüber, Brett), 2 Fighter (Stein mit falsch geschriebenem und verbessertem Namen), 3 Veteran (Säulen, Wappen; das abgenommene
//   Musterstück), 4 Champion (goldener Sarkophag, Blattgold blättert), 5 Legend (Nische mit Statue, die echte Figur in Stein aus KK.geisterbild).
// · Schmuck: 0 Bare (Schnecke, Moos), 1 Loved (Kerzen, geklaute Blumen, Tonschale), 2 Adored (poliert, Kranz, Bronzeschale, Zaun mit „Do Not Touch“ und Fingerabdrücken),
//   3 Worshipped (Marmor, Goldkanten, Feuerschalen, Silberschale an der Kette, Teppich).
// · Schnittstelle: mit(H) bekommt die Malhilfen von L4TOTE; ZELLE {w, h}; stein(g, e) in die Zelle, Fußlinie = Unterkante; statue(g, b, e) setzt das Steinbild auf den Sockel; oben(e) = Höhe
//   der Oberkante (dort sitzt die Ratte); huegel(g, e) 64 × 34 unter Stein und Geist; feuer(g, e, x, y, t, fern) Flammen und Funken; loch(g, w, h) und tafel(g, t) für „Reserved“.
// Höchstens 62 hoch: die vordere Reihe verdeckt nie einen Namen der hinteren. Keine Verläufe, Schatten oder Filter. Notausschalter ?th3=0.
(function(root){
'use strict';
var H=null,R,hs,W=60,HO=62,DK='#24231f';
// Steinfarben: hell, mittel, dunkel, Kante, Tiefe. Roh, poliert, Marmor
var ROH=['#8b8a82','#77766e','#5f5e57','#a3a198','#43423d'],POL=['#aeb3b5','#979da1','#767d82','#dde4e6','#50565b'],MAR=['#ded8ca','#c9c1b0','#a19a8a','#fbf8ee','#736b5c'],G1='#e0b23c',G2='#a87a1e',G3='#fbe7a0',G4='#6e4c12';
function sch(e){return Math.max(0,Math.min(3,e.schmuck|0))}
function pal(e){return sch(e)>2?MAR:sch(e)>1?POL:ROH}
function z(e,i){return hs(e.nr|0,i,977)}      // feste Abweichungen je Grab

// ── Kleinteile ──
function moos(g,e,x0,x1,fy,h,n){var s=sch(e);if(s>1)return;n=s?n>>1:n;for(var i=0;i<n;i++)R(g,x0+(hs(i,e.nr,8)*(x1-x0)|0),fy-1-(hs(i,e.nr,9)*hs(i,e.nr,10)*h|0),2+(i&1),1,H.SCHIMMEL[i%3])}
function glanz(g,e,x,y,w,h){if(sch(e)<2)return;g.fillStyle='rgba(255,255,255,.2)';for(var i=0;i<h;i++){var a=Math.round(w*.62-i*.5);if(a>=0&&a<w-3)g.fillRect(x+a,y+i,3,1);if(a-6>=0&&a-6<w-1)g.fillRect(x+a-6,y+i,1,1)}}
function schnecke(g,x,y,l){R(g,x,y-1,9,2,'#b9a77c');R(g,l?x-1:x+8,y-3,2,3,'#b9a77c');R(g,l?x-1:x+9,y-5,1,2,'#8f7f5a');R(g,x+2,y-6,6,5,'#4a2c1a');R(g,x+3,y-6,4,4,'#8a5a34');R(g,x+4,y-5,2,2,'#c08a54')}
function kranz(g,x,y,r){for(var i=0;i<22;i++){var a=i/22*6.283,c=Math.round(x+Math.cos(a)*r),d=Math.round(y+Math.sin(a)*r);R(g,c-2,d-1,4,3,i&1?'#2f5a2c':'#3f7438');R(g,c-1,d-1,2,1,'#6da35a');if(i%6===2)R(g,c,d,2,2,'#c8402f')}
 R(g,x-3,y+r-1,6,4,'#8e2a1c');R(g,x-5,y+r+2,3,6,'#a3301e');R(g,x+2,y+r+2,3,5,'#8e2a1c')}
function finger(g,x,y,n){for(var i=0;i<n;i++)R(g,x+i*4+(i&1),y+(i*5%3),2,3,'rgba(60,40,28,.3)')}
function schaedel(g,x,y){R(g,x-4,y-7,8,7,DK);R(g,x-3,y-7,6,4,'#cfc3a8');R(g,x-2,y-3,4,2,'#b8ab90');R(g,x-2,y-5,1,2,DK);R(g,x+1,y-5,1,2,DK)}
function schale(g,x,fy){R(g,x-5,fy-2,11,2,'rgba(0,0,0,.4)');R(g,x-1,fy-17,3,16,H.EISEN[0]);R(g,x-1,fy-17,1,16,H.EISEN[2]);R(g,x-4,fy-3,9,2,H.EISEN[0]);R(g,x-6,fy-22,13,6,'#4a3208');R(g,x-5,fy-21,11,4,G2);R(g,x-5,fy-21,11,1,G3);R(g,x-3,fy-17,7,1,G2);R(g,x-4,fy-22,9,1,'#7a2a10')}
// Platte: Zeile für Zeile, oben nach Form abgerundet, spitz, gerade, mit Hörnern oder abgebrochen; k = Neigung
function platte(g,x,fy,w,h,k,P,form,s,gold){var i,b,u;for(u=1;u>=0;u--)for(i=h;i>=0;i--){var a=w/2,d=Math.round(i*k),y=fy-i,L=[];      // i = Höhe über dem Fuß; erst der dunkle Umriss, dann der Stein
  if(form==='rund'&&i>h-w/2)a=Math.sqrt(Math.max(0,w*w/4-Math.pow(i-(h-w/2),2)));else if(form==='spitz'&&i>h-9)a=w/2-(i-h+9)*w/20;else if(form==='gerade'&&i>h-2)a=w/2-2;a=Math.round(a);
  if(form==='horn'&&i>h-5)L=[[-a,8],[a-8,8]];else if(form==='bruch'&&i>h-12){for(b=-a;b<a;b+=2)if(i<h-12+hs(b,s,31)*4+(b+a)*.42)L.push([b,2])}else if(a>0)L=[[-a,2*a]];
  L.forEach(function(q,j){var l=x+q[0]+d;if(u){R(g,l-1,y-1,q[1]+2,3,DK);return}R(g,l,y,q[1],1,i>h-2&&form!=='bruch'?gold?G3:P[3]:P[1]);if(form==='bruch'&&i>h-12&&L.length>1&&j&&j<L.length-1)return;R(g,l,y,2,1,gold?G1:P[3]);R(g,l+q[1]-2,y,2,1,gold?G2:P[2])})}
 for(i=0;i<w*h/22;i++){var y=2+(hs(i,s,32)*(h-12)|0),xx=-w/2+3+(hs(i,s,33)*(w-8)|0);R(g,Math.round(x+xx+y*k),fy-y,2,1,i&1?P[0]:P[2])}}

// ══════ 1 Nameless: ein Reststück ══════
function nameless(g,e){var v=z(e,1)*4|0,P=pal(e),s=sch(e),k=(z(e,2)>.5?1:-1)*(.12+z(e,3)*.12),x=27,fy=HO-2,i;
 R(g,11,fy-1,34,4,'rgba(0,0,0,.4)');
 if(v===3){R(g,x-2,fy-27,5,28,'#1f140b');R(g,x-1,fy-27,3,27,H.HOLZ[0]);R(g,x-1,fy-27,1,27,H.HOLZ[3]);for(i=0;i<26;i++){var y=fy-25+Math.round(i*k);R(g,x-13+i,y-1,1,13,'#1f140b');R(g,x-13+i,y,1,11,s>1?H.HOLZ[3]:i%9<5?H.HOLZ[0]:H.HOLZ[1]);R(g,x-13+i,y,1,1,s>2?G1:H.HOLZ[3]);if(s>2)R(g,x-13+i,y+10,1,1,G2)}
   H.zeilen(g,['?'],x,fy-25+Math.round(13*k),9,10,s>2?'#8e2a1c':'#170c05');R(g,x-10,fy-23,2,2,H.EISEN[2]);R(g,x+9,fy-23+Math.round(22*k),2,2,H.EISEN[2])}      // zwei Bretter und ein Fragezeichen
 else if(v===2){platte(g,x,fy,22,25,k,P,'bruch',e.nr,s>2);for(i=0;i<3;i++)R(g,Math.round(x-7+(12-i*4)*k),fy-12+i*4,[6,11,8][i],1,P[4])      // abgebrochen, der Rest des Satzes fehlt
   R(g,x+13,fy-5,9,6,DK);R(g,x+14,fy-5,7,4,P[1]);R(g,x+14,fy-5,7,1,P[3])}
 else if(v===1){platte(g,x,fy,20,28,k,P,'gerade',e.nr,s>2);g.save();g.translate(Math.round(x+13*k),fy-13);g.scale(1,-1);R(g,-1,-8,2,13,P[4]);R(g,-5,-4,10,2,P[4]);g.restore();R(g,Math.round(x-6+24*k),fy-24,12,1,P[4])}      // steht auf dem Kopf
 else{platte(g,x,fy,21,28,k,P,'rund',e.nr,s>2);for(i=0;i<3;i++)R(g,Math.round(x-6+(20-i*5)*k),fy-20+i*5,[11,8,12][i],1,P[4]);for(i=-7;i<8;i++)R(g,Math.round(x+i+14*k),fy-14+Math.round(i*.5),1,2,'#8e2a1c')}      // der Name des Nachbarn, durchgestrichen
 if(s===2||s===3){R(g,x+(k>0?9:-14),fy-9,5,10,'#1f140b');R(g,x+(k>0?10:-13),fy-8,3,8,H.HOLZ[3]);if(v!==3)glanz(g,e,x-8,fy-24,16,20);kranz(g,x,fy-12,s>2?9:8)}      // poliert, aber schief: mit einem Keil gestützt
 if(!s&&z(e,5)<.6)schnecke(g,x+(v===3?-11:-4)+Math.round(27*k),fy-(v===3?25:v===2?14:28),z(e,6)>.5);moos(g,e,x-10,x+10,fy,20,14)}

// ══════ 2 Fighter: ordentlicher Stein, Name falsch geschrieben und verbessert ══════
function falsch(n,q){n=n.toUpperCase();if(n.length<3)return n+n[n.length-1];var i=1+(q*97|0)%(n.length-2),a=n.split('');if(a[i]!==a[i+1]){var t=a[i];a[i]=a[i+1];a[i+1]=t}else a.splice(i,1);return a.join('')}
function fighter(g,e){var P=pal(e),s=sch(e),fo=['rund','spitz','horn','gerade'][z(e,1)*4|0],x=27,fy=HO-2,w=36,h=43+(z(e,2)*4|0),n=String(e.n||'?').split(' ')[0].slice(0,9),i;
 R(g,4,fy-1,48,4,'rgba(0,0,0,.4)');platte(g,x,fy-4,w,h-4,0,P,fo,e.nr,s>2);
 R(g,x-21,fy-6,42,7,DK);R(g,x-20,fy-5,40,5,P[1]);R(g,x-20,fy-5,40,1,s>2?G1:P[3]);R(g,x+8,fy-5,1,5,DK);
 var y=fy-h+10,a=z(e,4);      // Zeichen: gekreuzte Klingen, Helm oder Faust
 if(s<2){if(a<.4){for(i=0;i<11;i++){R(g,x-6+i,y+10-i,2,2,P[4]);R(g,x+5-i,y+10-i,2,2,P[4])}R(g,x-7,y+6,4,2,P[4]);R(g,x+4,y+6,4,2,P[4])}
  else if(a<.7){R(g,x-5,y+2,10,8,P[4]);R(g,x-4,y+1,8,1,P[4]);R(g,x-1,y-2,2,4,P[4]);R(g,x-3,y+5,6,1,P[0]);R(g,x,y+5,1,5,P[0])}
  else{R(g,x-5,y+1,10,7,P[4]);for(i=0;i<4;i++)R(g,x-4+i*3,y+2,1,3,P[0]);R(g,x-3,y+8,6,3,P[4])}}
 else{glanz(g,e,x-15,fy-h+8,30,h-14);kranz(g,x,y+4,9)}
 var f=falsch(n,z(e,7)),yt=fy-25;g.font='8px '+H.SCHR;var b=Math.min(32,g.measureText(f).width|0);H.zeilen(g,[f],x,yt,8,8,s>2?'#57503f':P[4]);
 for(i=-1;i<b+2;i++)R(g,x-(b>>1)+i,yt+4+(i%7===3?1:0),1,1,'#b23424');H.zeilen(g,[n.toUpperCase()],x+1,yt+9,8,8,s>2?'#8a5c0c':'#a3301e');      // verbessert, in Rot
 if(s<2&&z(e,3)<.5)for(i=0;i<9;i++)R(g,x+11+(hs(i,e.nr,41)*3|0)-(i>>1),fy-h+8+i*3,1,3,DK);if(!s&&z(e,5)<.4)schnecke(g,x-14,fy-6,0);moos(g,e,x-18,x+18,fy,26,22)}

// ══════ 3 Veteran: das Musterstück aus TH1, Wappen und Schäden wechseln ══════
var WAPPEN=[['#7d2d22','#93392b','#b5604c'],['#2c5a3a','#37704a','#62a074'],['#2c466f','#385a8a','#6d90c0'],['#5a3568','#6f4480','#a074b4'],['#7a5a18','#94701f','#c9a24c']];
function veteran(g,e){var P=pal(e),s=sch(e),F=WAPPEN[e.nr===0?0:z(e,1)*5|0],a=e.nr===0?0:z(e,2)*4|0,i,y;g.save();g.translate(0,2);
 R(g,2,56,52,4,'rgba(0,0,0,.45)');R(g,3,48,50,11,DK);R(g,4,49,48,9,P[2]);R(g,4,49,48,2,s>2?G1:P[0]);R(g,17,51,1,7,DK);R(g,35,51,1,7,DK);if(s<2)R(g,z(e,3)<.5&&e.nr?3:48,55,4,4,'#17110d');
 R(g,10,17,36,32,DK);R(g,11,18,34,31,P[1]);for(i=0;i<40;i++)R(g,12+(hs(i,1,9)*31|0),19+(hs(i,2,9)*28|0),2,1,i&1?P[0]:P[2]);
 [5,42].forEach(function(x,j){R(g,x,16,10,33,DK);for(y=17;y<48;y++){R(g,x+1,y,8,1,P[0]);R(g,x+1,y,2,1,P[3]);R(g,x+4,y,1,1,P[2]);R(g,x+6,y,1,1,P[2]);R(g,x+8,y,1,1,P[2])}
  R(g,x-1,14,12,4,DK);R(g,x,14,10,3,s>2?G1:P[3]);if(s>2)R(g,x,14,10,1,G3);R(g,x-1,45,12,4,DK);R(g,x,45,10,3,s>2?G2:P[0]);if(j===(z(e,4)>.5||!e.nr?1:0)&&s<3){y=24+(e.nr?z(e,6)*14|0:5);R(g,x+2,y,7,2,DK);R(g,x+1,y+2,7,1,P[3])}});
 R(g,2,10,52,5,DK);R(g,3,10,50,4,P[0]);R(g,3,10,50,1,s>2?G3:P[3]);if(s>2)R(g,3,13,50,1,G2);for(i=0;i<9;i++){R(g,7+i*2.2|0,9-i,42-(i*4.4|0),1,i===8?DK:P[i&1]);R(g,6+(i*2.2|0),9-i,2,1,s>2?G1:P[3]);R(g,48-(i*2.2|0),9-i,2,1,s>2?G2:DK)}
 schaedel(g,28,9);
 for(y=0;y<20;y++){var b=y<11?8:8-Math.round((y-11)*.85);if(b<1)break;R(g,28-b-1,20+y,2*b+2,1,DK);R(g,28-b,20+y,b,1,F[0]);R(g,28,20+y,b,1,F[1])}R(g,20,20,16,1,s>2?G3:F[2]);
 if(a===0){R(g,27,18,2,18,'#d7d4c8');R(g,28,18,1,18,'#8f8d84');R(g,24,31,8,2,G1);R(g,27,33,2,5,H.HOLZ[0]);R(g,27,38,2,1,G1)}      // gesenkter Gladius
 else if(a===1){R(g,27,21,2,17,H.HOLZ[3]);R(g,22,22,2,6,'#d7d4c8');R(g,32,22,2,6,'#d7d4c8');R(g,27,18,2,6,'#d7d4c8');R(g,22,27,12,2,'#b9b6aa')}      // Dreizack
 else if(a===2){R(g,27,20,2,18,H.HOLZ[3]);for(i=0;i<8;i++)R(g,21,21+i,5+(i<4?1:0),1,'#d7d4c8');R(g,20,22,1,6,'#fff');for(i=0;i<8;i++)R(g,30,21+i,5+(i<4?1:0),1,'#b9b6aa')}      // Doppelaxt
 else{R(g,23,24,10,9,G1);R(g,24,23,8,1,G3);R(g,27,19,2,5,'#c8402f');R(g,24,28,8,1,DK);R(g,27,28,2,5,DK)}      // Helm
 if(s<2){g.globalAlpha=.5;R(g,16,42,9,1,DK);R(g,27,42,5,1,DK);R(g,34,42,7,1,DK);R(g,15,43,27,1,'#8e2a1c');g.globalAlpha=1;
  if(!e.nr||z(e,5)<.6){[[38,18],[37,20],[38,22],[36,24],[37,26],[35,28],[36,30],[34,33],[35,36]].forEach(function(p){R(g,p[0],p[1],1,3,DK)});R(g,33,25,8,2,H.EISEN[2]);R(g,33,25,2,4,H.EISEN[1]);R(g,39,25,2,4,H.EISEN[1])}
  for(i=0;i<(s?18:34);i++)R(g,4+(hs(i,3,8+e.nr)*46|0),57-(hs(i,4,8+e.nr)*hs(i,5,8)*26|0),2+(i&1),1,H.SCHIMMEL[i%3])}
 else{glanz(g,e,12,19,32,28);R(g,14,51,28,6,s>2?G2:P[4]);R(g,15,52,26,4,s>2?G1:P[2]);kranz(g,28,30,12)}
 if(s<2&&(!e.nr||z(e,8)<.45)){R(g,47,17,1,6,'#c8ad74');R(g,41,23,15,9,'#1f140b');R(g,42,24,13,7,'#e3d3a6');H.zeilen(g,[H.T('preis')],48.5,24,7,5,'#a3301e')}
 if(!s&&e.nr&&z(e,5)>.6)schnecke(g,10,49,0);g.restore()}

// ══════ 4 Champion: goldener Sarkophag, das Gold ist dünn ══════
function champion(g,e){var s=sch(e),x=29,fy=HO-2,i,T2=[['#6b2036','#8e2c48'],['#2c3f78','#3a5498'],['#5a2a70','#753a90'],['#27603f','#347c52']][z(e,1)*4|0],v=z(e,2)*3|0,P=s>2?MAR:s>1?POL:ROH;
 R(g,0,fy-2,59,5,'rgba(0,0,0,.45)');R(g,0,fy-8,58,9,DK);R(g,1,fy-7,56,7,P[2]);R(g,1,fy-7,56,2,s>2?G1:P[0]);R(g,19,fy-5,1,5,DK);R(g,39,fy-5,1,5,DK);
 [5,47].forEach(function(a){R(g,a-1,fy-14,9,8,G4);R(g,a,fy-13,7,6,G2);R(g,a,fy-13,7,2,G1);R(g,a+1,fy-8,1,1,G4);R(g,a+4,fy-8,1,1,G4)});      // Löwenfüße
 R(g,3,fy-34,52,22,G4);R(g,4,fy-33,50,20,G2);R(g,4,fy-33,50,2,G3);R(g,4,fy-15,50,2,'#7c5810');
 for(i=0;i<3;i++){var a=7+i*16;R(g,a,fy-30,13,14,G4);R(g,a+1,fy-29,11,12,'#8c6418');R(g,a+1,fy-29,11,1,'#5a3c0a');      // drei Felder: Löwe, Schild oder Lorbeer
  if(v===0){R(g,a+3,fy-27,7,8,G1);R(g,a+2,fy-26,9,5,G1);R(g,a+4,fy-25,1,2,G4);R(g,a+8,fy-25,1,2,G4);R(g,a+5,fy-22,3,2,G4);R(g,a+3,fy-27,7,1,G3)}
  else if(v===1){R(g,a+3,fy-28,7,9,G1);R(g,a+4,fy-19,5,1,G1);R(g,a+5,fy-26,3,5,T2[1]);R(g,a+3,fy-28,7,1,G3)}
  else for(var q=0;q<10;q++){var w=q/10*6.283;R(g,Math.round(a+6+Math.cos(w)*4),Math.round(fy-23+Math.sin(w)*4),2,2,q&1?G1:G3)}}
 [4,20,36,52].forEach(function(a){R(g,a,fy-32,2,18,G1);R(g,a,fy-32,1,18,G3)});
 R(g,0,fy-41,58,8,G4);R(g,1,fy-40,56,6,G1);R(g,1,fy-40,56,1,G3);R(g,1,fy-35,56,1,G2);for(i=0;i<9;i++)R(g,4+i*6,fy-38,3,2,G2);      // Deckel
 for(i=0;i<6;i++){R(g,6+i*3,fy-42-i,46-i*6,1,i===5?G4:i&1?G1:G2);R(g,5+i*3,fy-42-i,2,1,G3)}R(g,-1,fy-46,5,6,G4);R(g,0,fy-45,3,5,G1);R(g,54,fy-46,5,6,G4);R(g,55,fy-45,3,5,G2);
 R(g,15,fy-50,28,3,'#5a5c62');R(g,16,fy-50,26,1,'#dfe3e6');R(g,38,fy-53,2,8,G1);R(g,40,fy-50,7,2,H.HOLZ[0]);R(g,47,fy-51,2,4,G1);      // sein Schwert auf dem Deckel
 if(s<2){for(i=0;i<(s?7:13);i++){var px=5+(hs(i,e.nr,51)*46|0),py=fy-33+(hs(i,e.nr,52)*18|0),pw=2+(hs(i,e.nr,53)*5|0);R(g,px,py,pw,2,'#5e4426');R(g,px,py,pw,1,'#7a5a34')}R(g,28,fy-38,6,3,'#5e4426');}      // Blattgold blättert: darunter ist Kiefer
 else{glanz(g,e,4,fy-33,50,18);R(g,8,fy-46,12,32,DK);for(i=0;i<31;i++)R(g,9,fy-46+i,10-(i>26?(i-26)*2:0),1,i%6<3?T2[0]:T2[1]);R(g,9,fy-46,2,28,T2[1]);R(g,9,fy-18,9,2,G1);kranz(g,38,fy-24,s>2?9:8)}
 if(s>2){R(g,27,fy-44,5,4,'#c8402f');R(g,28,fy-44,2,1,'#ffb0a0');R(g,7,fy-38,3,3,'#3f78c8');R(g,50,fy-38,3,3,'#3f9a58')}
 if(!s&&z(e,5)<.5)schnecke(g,44,fy-40,0);moos(g,e,2,56,fy,9,18)}

// ══════ 5 Legend: Nische mit goldenem Bogen, davor die Statue ══════
function legend(g,e){var s=sch(e),P=pal(e),x=29,fy=HO-2,i,y,RAU=s>1?'#3a2f58':'#2e2a33';
 R(g,0,fy-2,60,5,'rgba(0,0,0,.45)');
 for(y=0;y<45;y++){var a=24;if(y<24)a=Math.sqrt(Math.max(0,576-Math.pow(24-y,2)));a=Math.round(a);if(a<2)continue;var yy=fy-59+y;R(g,x-a-1,yy,2*a+2,1,DK);R(g,x-a,yy,2*a,1,P[y%9===8?2:1]);R(g,x-a,yy,2,1,P[3]);
  var b=Math.round(y<24?Math.sqrt(Math.max(0,361-Math.pow(24-y,2))):19);if(b>0&&y>4){R(g,x-b-1,yy,2*b+2,1,s?G1:G2);R(g,x-b+1,yy,2*b-2,1,RAU);R(g,x+b-1,yy,2,1,G2)}}
 for(i=0;i<11;i++){var w=3.1416*(i+.5)/11;for(var d=9;d<17;d++)R(g,Math.round(x-Math.cos(w)*d),Math.round(fy-35-Math.sin(w)*d),1,1,i&1?'rgba(251,231,160,.5)':'rgba(224,178,60,.36)')}      // Strahlenkranz
 R(g,x-3,fy-61,7,6,DK);R(g,x-2,fy-61,5,5,G1);R(g,x-1,fy-61,3,1,G3);                                        // Schlussstein
 [x-24,x+19].forEach(function(a){R(g,a-1,fy-35,7,22,DK);R(g,a,fy-34,5,20,P[0]);R(g,a,fy-34,2,20,P[3]);R(g,a+4,fy-34,1,20,P[2]);R(g,a-1,fy-36,7,3,s?G1:G2);R(g,a-1,fy-36,7,1,G3)});
 R(g,1,fy-15,56,16,DK);R(g,2,fy-14,54,14,P[1]);R(g,2,fy-14,54,2,G1);R(g,2,fy-14,54,1,G3);R(g,2,fy-3,54,3,P[2]);R(g,0,fy-4,58,1,s>2?G1:P[0]);
 R(g,13,fy-11,32,8,s>2?G4:DK);R(g,14,fy-10,30,6,s>2?G1:P[4]);var nm=String(e.n||'?').split(' ')[0].slice(0,9).toUpperCase();H.zeilen(g,[nm],x,fy-11,8,7,s>2?'#4a2c08':'#f0d27a');
 [7,51].forEach(function(a){R(g,a-3,fy-10,6,5,G2);R(g,a-2,fy-11,4,7,G1);R(g,a-1,fy-9,2,3,G3)});
 if(s<2){for(i=0;i<8;i++)R(g,x+10+(i>>1)+(hs(i,e.nr,61)*2|0),fy-54+i*3,1,3,DK);R(g,3,fy-2,6,3,'#17110d')}else glanz(g,e,3,fy-12,52,9);
 moos(g,e,2,56,fy,16,s?10:22);if(!s&&z(e,5)<.5)schnecke(g,46,fy-14,0)}
// Statue auf den Sockel: b = fertiges Steinbild (Fußpunkt ax, ay); bleibt in der Zelle, die Füße stehen auf der goldenen Kante. Wer den Kopf verlor, bekommt ihn auch in Stein nicht zurück.
function statue(g,b,e){var x=29,fy=HO-2-13;g.save();g.beginPath();g.rect(0,0,W,HO);g.clip();R(g,x-9,fy-1,19,2,'rgba(0,0,0,.5)');g.drawImage(b.bild,0,0,b.cw,b.ch,x-b.ax,fy-b.ay,b.cw,b.ch);g.restore();if(sch(e)>1){g.save();g.translate(x-7,fy-2);R(g,0,0,14,2,'#3f7438');for(var i=0;i<5;i++)R(g,i*3,-1,2,1,i&1?'#6da35a':'#c8402f');g.restore()}}
function oben(e){return e.st===5?58:e.st===4?51:e.st===3?58:e.st===2?42:26}

var MALER=[null,nameless,fighter,veteran,champion,legend];
function stein(g,e){(MALER[e.st]||nameless)(g,e);if(sch(e)>2){schale(g,6,HO);schale(g,54,HO)}}

// ══════ Grabhügel (64 × 34, Mitte 32): Erde, Einfassung, Schmuck, Namensbrett ══════
function huegel(g,e){var s=sch(e),st=e.st|0,i,P=pal(e),E=H.ERDE;
 H.sprenkel(g,32,15,30,12,70,e.nr+5,E,4);
 if(st===5&&s||s>2){R(g,9,1,46,21,DK);R(g,10,2,44,19,s>2?'#6b1a1a':P[4]);R(g,11,3,42,17,s>2?'#8e2424':P[2]);if(s>2){R(g,11,3,42,1,G1);R(g,11,19,42,1,G2);for(i=0;i<10;i++)R(g,13+i*4,5+(i&1)*12,2,1,G2);for(i=0;i<11;i++)R(g,10+i*4,21,2,2,G2)}else for(i=0;i<3;i++)R(g,12+i*14,4,1,15,DK)}
 else{var hw=st===1?13:19,hh=st===1?11:16;for(i=0;i<hh;i++){var b=Math.round(hw*Math.sqrt(Math.max(0,1-Math.pow((i-hh*.56)/(hh*.62),2)))+(hs(i,e.nr,4)-.5)*3);if(b>0)R(g,32-b,2+i,2*b,1,i<hh*.3?E[3]:i<hh*.7?E[1]:E[2])}
  H.sprenkel(g,32,10,16,6,26,e.nr+6,['#5c4832','#2a1e14','#6b563d'],3);
  if(st>2)for(i=0;i<15;i++){var a=i/15*6.283,bx=Math.round(32+Math.cos(a)*22),by=Math.round(10+Math.sin(a)*8.5);R(g,bx-3,by-1,6,4,DK);R(g,bx-2,by-1,4,2,st>3?P[0]:P[1])}      // Einfassung
  if(st===1&&hs(e.nr,9,62)<.35){R(g,18,12,7,2,'#b58a5e');R(g,17,10,2,3,'#b58a5e');R(g,19,10,1,2,'#a67c52')}}      // zu flach begraben: ein Fuß schaut heraus
 H.schein(g,e,s);
 if(s>1){for(i=0;i<9;i++){var fx=1+i*7.6|0;if(fx>22&&fx<40&&s<3||fx>20&&fx<42)continue;R(g,fx,10,2,11,'#1f140b');R(g,fx,9,2,9,s>2?G1:H.HOLZ[3]);R(g,fx,8,1,1,s>2?G3:H.HOLZ[0])}R(g,1,13,22,1,s>2?G2:H.HOLZ[1]);R(g,43,13,20,1,s>2?G2:H.HOLZ[1])}      // Zaun mit Lücke
 H.namensbrett(g,e);
 if(s>0){var B=[['#c8402f',8,9],['#e0b23c',13,13],['#d9d3c4',4,14],['#c8402f',17,8]];if(s>1)B.push(['#b65a9a',48,12],['#e0b23c',53,9],['#7f9fd8',57,14]);B.forEach(function(b){R(g,b[1]+1,b[2]+3,1,6,'#4a6a34');R(g,b[1],b[2],3,3,b[0]);R(g,b[1]+1,b[2]+1,1,1,'#fbe7a0')});for(i=0;i<4;i++)R(g,i,20+(i&1),2,1,'#4a6a34');
  var C=s>2?['#4a4e54','#b9c0c6','#eef3f6','#7b8288']:s>1?['#3a2206','#a8742a','#e0aa58','#6a4412']:['#3a1d10','#a85f35','#d9935c','#4a2413'];
  R(g,23,11,16,7,C[0]);R(g,24,11,14,6,C[1]);R(g,25,11,12,2,C[3]);R(g,24,13,2,3,C[2]);R(g,30,11,3,1,s>1?G1:'#cfc3a8');if(s>1)R(g,27,11,2,1,G3);
  if(s>2)for(i=0;i<9;i++)R(g,39+i*2,15+(i&1)+(i>3?1:0),2,1,i&1?H.EISEN[1]:H.EISEN[2]),i===8&&(R(g,56,12,3,7,H.EISEN[0]),R(g,56,12,1,7,H.EISEN[2]))}      // die Kette ist teurer als die Schale
 if(s===2){R(g,40,3,24,15,'#1f140b');R(g,41,4,22,13,'#cbb98a');H.zeilen(g,H.T('finger'),52,4,6,6,'#6d1f15');finger(g,42,13,2);finger(g,56,5,2)}}

// ══════ Feuer und Funken: Flammen der zwei Schalen (Schmuck 3), goldene Funken der Legende ══════
function feuer(g,e,x,y,t,fern){var i,f;if(sch(e)>2)[-33,15].forEach(function(dx,j){f=hs(t*8|0,j+e.nr,71);var h=fern?9:7+(f*5|0),a=x+dx;R(g,a-4,y-h+1,9,h,'#b23c12');R(g,a-3+(f>.6?1:0),y-h-2,6,h+1,'#e0661c');R(g,a-2,y-h+2,4,h-2,'#f6c24a');R(g,a-1,y-4,2,3,'#fbe7a0')});
 if(e.st===5&&!fern)for(i=0;i<5;i++){var u=(t*.32+i/5+e.nr*.13)%1;if(u>.92)continue;R(g,Math.round(x-9+Math.sin(i*2.4+t*.8)*21),Math.round(y+6-u*46),u<.5?2:1,u<.5?2:1,i&1?G3:G1)}}

// ══════ Das offene Grab „Reserved“ ══════
function loch(g,x,y,s){H.grube(g,x,y,s);R(g,x-15,y+12,5,1,'#cfc3a8');R(g,x-24,y-1,1,28,'#c8ad74');R(g,x-25,y-2,3,2,H.HOLZ[0]);R(g,x-25,y+26,3,2,H.HOLZ[0]);      // Messschnur: zu kurz
 R(g,x+27,y-6,2,19,H.HOLZ[3]);R(g,x+25,y-7,6,2,H.HOLZ[0]);R(g,x+25,y+10,6,6,H.EISEN[1]);R(g,x+26,y+10,2,5,H.EISEN[2])}
function tafel(g,t){R(g,27,28,5,20,'#1f140b');R(g,28,28,3,19,H.HOLZ[1]);R(g,24,45,11,3,H.ERDE[1]);H.brett(g,0,0,60,32,6,[13]);H.zeilen(g,[t[0]],30,2,9,9,'#f0dca6');H.zeilen(g,t.slice(1),30,14,8,7,'#170c05')}

root.L4GRAEBER={ZELLE:{w:W,h:HO},mit:function(h){H=h;R=h.R;hs=h.hs;return this},stein:stein,statue:statue,oben:oben,huegel:huegel,feuer:feuer,loch:loch,tafel:tafel,falsch:falsch};
})(typeof self!=='undefined'?self:this);
