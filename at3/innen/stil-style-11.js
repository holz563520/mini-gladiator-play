// WAS DIE DATEI TUT: Baustil „Thorn Kraal“ (Sarrow, Tamarel; Name im Spiel und in daten/ortsbilder.json: style-11) für die Innenräume (AT3INNEN aus innenraum.js, Schritt NA7d, NACHTARBEIT_FAHRPLAN.md). Aufbau wie innen/stil-marble.js: nur Farben, Muster und eigene Teile, nie eigener Ablauf.
// Rundhütte von innen: Strohkegel mit Sparren zur Spitze, runder roter Lehm mit gemaltem Dornenband, Lehmboden mit Fingerbögen im Dornenring, Fellschilde und Holzmasken (MONDAY, PAYDAY, RENT DAY) an der Wand, Mondlicht durch die Ritzen der Stocktür. Hof und Garten: Dornenzaun, dahinter Kegeldächer. Außen dasselbe: roter Lehm, Strohdach, strohgelbe Läden (nachthausbild.js).
// Muster und Masken sind erfunden (Dornen, Wochentage), Masken sind geschnitzte Bretter, keine Menschen. Möbel aus innen/moebel.js werden nur umgefärbt (leih). Anmelden mit AT3INNEN.stilDatei('style-11','stil-style-11.js'), dann lade('style-11'). Kein eigener Notausschalter: gehört zu ?na3=0.
(function(root){
'use strict';
var I=root.AT3INNEN||(typeof require==='function'?require('../innenraum.js'):null);if(!I)return;
var Z=I.werk,R=Z.R,hs=Z.hs,sh=Z.shade,oval=Z.oval,linie=Z.linie,text=Z.text,O='#1d130c',WF=Z.WF,X0=Z.X0,X1=Z.X1,UN=Z.UN,EISEN='#5a5c66',BRONZE='#b98a3c',GOLD='#d9ad48';
// ── Werkzeug aus NA7b (stil-style-09.js), in beiden Stilen aus NA7d gleich (jede Datei läuft für sich allein) ──
function zahl(c){var n=parseInt(c.slice(1),16);return[n>>16,n>>8&255,n&255]}
function hex(r,g,b){function q(v){return Math.max(0,Math.min(255,Math.round(v)))}return'#'+((1<<24)|(q(r)<<16)|(q(g)<<8)|q(b)).toString(16).slice(1)}
var MI={};function mix(a,b,t){var k=a+b+t.toFixed(2);if(MI[k])return MI[k];var p=zahl(a),q=zahl(b);return MI[k]=hex(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t)}
// Vorhandene Möbel in den Farben des Stils: Holz, Marmor, Ziegel und Purpur werden umgefärbt, Form, Schrift und Witz bleiben (F = {holz, stein, ziegel, tuch}: Grundfarbe, art = was dieses Teil davon hat)
function faerbe(F,art){var K={};return function(c){if(typeof c!=='string'||c.charAt(0)!=='#'||c.length!==7)return c;var z=K[c];if(z)return z;var p=zahl(c),mx=Math.max(p[0],p[1],p[2]),mn=Math.min(p[0],p[1],p[2]),d=mx-mn,s=mx?d/mx:0,h=!d?0:mx===p[0]?((p[1]-p[2])/d*60+360)%360:mx===p[1]?(p[2]-p[0])/d*60+120:(p[0]-p[1])/d*60+240,zi=null,m=.55;
 if(mx<44)return K[c]=c;if(art.ziegel&&h>=8&&h<35&&s>.30&&mx<240){zi=F.ziegel;m=.64}else if(h>=10&&h<37&&s>=.30&&(mx<222||s>.5&&mx<252&&h<32)){zi=F.holz;m=.52}else if(art.stein&&s<.215&&mx>90&&(h>=20&&h<62||!d)){zi=F.stein;m=.82}else if(h>=280&&h<350&&s>.22){zi=F.tuch;m=.50}
 if(!zi)return K[c]=c;return K[c]=mix(sh(zi,mx/255/m),c,.12)}}
function leih(name,F,art,von){var f=faerbe(F,art||{}),d={},wer=function(){return von?I.stil('marble').eigen[name]:I.moebel[name]};['w','h','tief','hoch','rand','durch','schritte','wand','flach'].forEach(function(k){Object.defineProperty(d,k,{enumerable:true,configurable:true,get:function(){var m=wer();return m&&m[k]}})});
 d.male=function(g,o,w){wer().male({fillRect:function(x,y,b,h){g.fillRect(x,y,b,h)},set fillStyle(c){if(c===this.c&&this.an)return;this.c=c;this.an=true;g.fillStyle=f(c)},an:false,get fillStyle(){return this.c},save:function(){g.save()},restore:function(){g.restore();this.an=false},translate:function(x,y){g.translate(x,y)},rotate:function(a){g.rotate(a)},set font(v){g.font=v},set textAlign(v){g.textAlign=v},set textBaseline(v){g.textBaseline=v},fillText:function(s,x,y){this.an=false;g.fillStyle=this.c;g.fillText(s,x,y)}},o,w)};return d}
var HOLZIG='liege bett himmelbett himmelvorn kiste regal schreibtisch nachttisch waschtisch spiegel paravent hocker stuhl kleiderstuhl waffenstaender bruestung beckenschild papierkorb rollenfass esstisch schrank fass holzstapel stockbett vorrat brettwand haken stiege faecher wohnungstuer abort schildstaender theke warenregal hundehuette beet festtafel klingelbrett speerstaender wuerfeltisch gemaelde barrenregal hocker2 wanne tafel besen fachregal schluesselbrett stickbild spruch'.split(' '),
 // Der Rest unverändert, aber angemeldet: sonst erbte ein Stil hier die Sonderstücke des verwandten Stils, der zufällig schon geladen ist
 REST='nachttopf pflanze kandelaber schuhe helmsuppe fremdschuhe kohlebecken waage klingelzug testament teppich schuldrolle tintenspur sack eimer korb fussmatte laeufer fell flicken kreide zettel horchbecher ruestung rasen kies hecke rechen leerschild schildwand steckbrief zielscheibe goldhaufen steuern socke strichliste'.split(' '),
 STEINIG='bank sockel springbrunnen grabstein kronensockel block thron druckplatte balustrade'.split(' ');
function moebliere(F,eigen){var E={};REST.forEach(function(n){E[n]=leih(n,{},{})});HOLZIG.forEach(function(n){E[n]=leih(n,F,{})});STEINIG.forEach(function(n){E[n]=leih(n,F,{stein:1})});['kamin','herd'].forEach(function(n){E[n]=leih(n,F,{stein:1,ziegel:1})});['sonnenuhr','fuesse','bueste'].forEach(function(n){E[n]=leih(n,F,{stein:1},1)});['baumtopf','ahnen'].forEach(function(n){E[n]=leih(n,F,{},1)});E.becken=leih('becken',F,{stein:1},1);E.amphore=leih('amphore',{holz:F.ton||F.holz,stein:F.stein,ziegel:F.ziegel,tuch:F.tuch},{});for(var k in eigen)E[k]=eigen[k];return E}
// Freie Stellen an der Rückwand zwischen den Höhen y0 und y1: nichts Eigenes hinter Tür, Fenster, Bild oder Schrank
var BW={wandlampe:[20,28],laterne:[22,40],haengelampe:[26,76],fackel:[24,40],wandbehang:[62,84],kronleuchter:[100,60],alarmglocke:[62,62],tuerglocke:[26,30],schaukelschild:[64,46],klingel:[24,26],besetzt:[40,34],schiefbild:[52,62],sockenspeer:[84,30],waesche:[78,44],dolch:[14,30],mietzettel:[66,42],kerzen:[24,26],bogentuch:[42,74],kette:[6,206]};
function belegt(w,y0,y1,ohneFenster){var P=w.P,L=[];[P.tuer,P.weiter].forEach(function(t){if(y1>28)L.push([t.x-13,t.x+t.w+13])});if(!ohneFenster)(P.fenster||[]).forEach(function(f){if(y1>WF-f.h1-8&&y0<WF-f.h0+8)L.push([f.x-23,f.x+f.w+23])});
 P.teile.forEach(function(t){var d=w.stil.eigen[t[0]]||I.moebel[t[0]];if(!d||d.flach)return;var h=d.h,b=d.w;if(t[0]==='zettel'){b=t[3].b||40;h=t[3].h||14}var o=d.wand?t[2]-3:t[2]-h,u=d.wand?t[2]+h+2:t[2];if(o<y1&&u>y0&&(d.wand||t[2]<215))L.push([t[1]-3,t[1]+b+3])});P.bewegt.forEach(function(t){var d=BW[t[0]];if(d&&t[2]<y1&&t[2]+d[1]>y0)L.push([t[1]-2,t[1]+d[0]+2])});return L.sort(function(a,b){return a[0]-b[0]})}
function luecken(w,y0,y1,breit){var x=X0+4,L=[];belegt(w,y0,y1).concat([[X1-4,X1]]).forEach(function(k){if(k[0]-x>=breit)L.push([x,k[0]-x]);x=Math.max(x,k[1])});return L.sort(function(a,b){return b[1]-a[1]||a[0]-b[0]})}
function platz(w,x,b,y0,y1){return x>X0+1&&x+b<X1-1&&belegt(w,y0,y1,1).every(function(k){return k[1]<=x||k[0]>=x+b})}
function hat(w,n){return w.P.teile.some(function(t){return t[0]===n})}
function riss(g,x,y,l,s,c){for(var i=0;i<l;i++){R(g,x,y+i,1,1,c);if(hs(i,1,s)>.55)x+=hs(i,2,s)>.5?1:-1}}
function balken(g,x,y,b,h,c,s){R(g,x,y,b,h,c);for(var i=0;i<b*h/42;i++){var l=6+(hs(i,1,s)*26|0),a=x+(hs(i,2,s)*b|0);R(g,a,y+1+(hs(i,3,s)*Math.max(1,h-2)|0),Math.min(l,x+b-a),1,sh(c,i&1?.80:1.16))}R(g,x,y,b,1,sh(c,1.4));R(g,x,y+h-1,b,1,sh(c,.55))}
function pfosten(g,x,y,b,h,c,s){R(g,x-1,y,b+2,h,O);R(g,x,y,b,h,c);for(var i=0;i<b*h/36;i++){var l=5+(hs(i,1,s)*18|0),a=y+(hs(i,2,s)*h|0);R(g,x+1+(hs(i,3,s)*Math.max(1,b-2)|0),a,1,Math.min(l,y+h-a),sh(c,i&1?.80:1.16))}R(g,x,y,1,h,sh(c,1.42));R(g,x+b-1,y,1,h,sh(c,.6))}
function schein(g,cx,cy,rx,ry,a,n){for(var i=n||5;i>0;i--)oval(g,cx,cy,rx*i/(n||5),ry*i/(n||5),'rgba(255,128,44,'+a+')')}
function glut(g,x,y,b,h,s,w){R(g,x,y,b,h,'#2a100a');for(var i=0;i<b*h/5;i++){var u=hs(i,3,s);R(g,x+(hs(i,1,s)*(b-3)|0),y+(hs(i,2,s)*(h-1)|0),u>.6?3:2,u>.86?2:1,['#ff8a2c','#ffb648','#d8481c','#7a2210','#ffd878','#3a140c'][hs(i,4,s)*6|0])}w.licht(x,y,b,h)}
// Himmel mit Mond, Sternen und Hügeln für Hof und Garten
function himmel(L,w,h,mx){L.push(function(g){for(var y=0;y<h+8;y++)R(g,X0,y,X1-X0,1,['#121a34','#141c38','#16203e','#1a2646','#1e2c50','#243459','#2a3c64'][Math.min(6,y/6|0)]);for(var i=0;i<150;i++){var q=hs(i,3,w.seed);R(g,X0+(hs(i,1,w.seed)*500|0),hs(i,2,w.seed)*h*.8|0,1,1,q>.8?'#ffffff':q>.4?'#aebfe6':'#6a7cae')}},function(g){var i,d,y;for(var x=X0;x<X1;x+=2){d=7+Math.sin(x*.018)*5+Math.sin(x*.05+2)*3;R(g,x,h-d|0,2,d+8,'#0f182c')}for(i=0;i<34;i++){x=X0+4+(hs(i,5,3)*488|0);d=4+(hs(i,6,3)*7|0);for(y=0;y<d;y++)R(g,x-(y>>1),h-5-d+y-(Math.sin(x*.018)*5|0),(y>>1)*2+1,2,'#0c1424')}var my=h>30?12:8,mr=h>30?9:6;oval(g,mx,my,mr,mr,'#aebfe0');oval(g,mx,my,mr-1,mr-1,'#f4f6ff');R(g,mx-4,my-3,3,2,'#c4cfe6');R(g,mx+1,my+1,3,2,'#c4cfe6');w.licht(X0,0,X1-X0,h-1)})}
// WE COME: das L fehlt seit Jahren
function gruss(g,setz){var B={W:['10001','10001','10101','11011','10001'],E:['1111','1000','1110','1000','1111'],C:['0111','1000','1000','1000','0111'],O:['0110','1001','1001','1001','0110'],M:['10001','11011','10101','10001','10001'],L:['1000','1000','1000','1000','1111']},x=194;'WELCOME'.split('').forEach(function(c,n){B[c].forEach(function(z,j){for(var i=0;i<z.length;i++)if(z[i]==='1')setz(x+i*5,232+j*5,c==='L',n*31+j*7+i)});x+=(B[c][0].length+1)*5})}
function flecken(g,w){for(var i=0;i<7;i++)oval(g,60+hs(i,1,w.seed+9)*400,190+hs(i,2,w.seed+9)*130,5+hs(i,3,w.seed+9)*9,2+hs(i,4,w.seed+9)*3,'rgba(30,18,14,.20)');oval(g,322,302,8,3,'rgba(90,20,18,.40)');oval(g,331,305,3,2,'rgba(90,20,18,.40)')}
// Fenster: Himmel, Mond und Dächer wie im Musterhaus (das Mondlicht am Boden rechnet damit), Rahmen und Läden vom Stil
function fensterbau(S){return function(g,w,f){var x=f.x,b=f.w,y1=WF-f.h1,y0=WF-f.h0,r=b/2,m=x+r,y,i;function br(y,d){return f.rund&&y<y1+r?Math.sqrt(Math.max(0,(r+d)*(r+d)-(y1+r-y)*(y1+r-y))):r+d}
 [-1,1].forEach(function(q){var lx=q<0?x-20:x+b+7;if(platz(w,lx,13,y1-2,y0+3))S.laden(g,lx,y1-1,13,y0-y1+3,q,w)});S.leibung(g,x,y1,b,y0-y1,br,f,w);
 for(y=y1;y<y0;y++){i=br(y,0);var u=(y-y1)/(y0-y1);R(g,m-i,y,i*2,1,u<.25?'#1a2748':u<.5?'#22335a':u<.75?'#2c4270':'#3a5488')}for(i=0;i<12;i++){var sx=x+3+hs(i,1,5)*(b-6)|0,sy=y1+3+hs(i,2,5)*(y0-y1-14)|0;if(Math.abs(sx-m)<br(sy,0)-1)R(g,sx,sy,1,1,i%3?'#aebfe6':'#ffffff')}
 var gx=m+(w.P.mond.mx>0?-r*.45:r*.42),gy=y1+r*.75;oval(g,gx,gy,5,5,'#c4d2ee');oval(g,gx,gy,4,4,'#f6f8ff');R(g,gx-2,gy-1,2,1,'#cbd6ea');for(i=0;i<b;i++){var d=4+Math.sin((x+i)*.14)*2+Math.max(0,5-Math.abs((i+x)%13-6))*1.1;R(g,x+i,y0-d,1,d,'#101a2c')}R(g,m-7,y0-4,2,2,'#ffb650');w.licht(x,y1,b,y0-y1);
 R(g,m-1,y1,2,y0-y1,S.sprosse);R(g,x,(y0+y1)/2-1,b,2,S.sprosse);S.bank(g,x,y0,b,w);if(w.P.putz==='stein')for(i=5;i<b;i+=7){R(g,x+i,y1-2,2,y0-y1+3,O);R(g,x+i,y1-2,1,y0-y1+3,'#6a6e7c')}if(!w.q)linie(g,x,y1+12,x+b,y1+20,sh(S.sprosse,1.25),4)}}
// Fläche aus einer Farbfunktion f(x, y) (null = frei), gleiche Nachbarn in einem Strich; d = Rasterweite
function flaeche(g,x0,x1,y0,y1,d,f){for(var y=y0;y<y1;y+=d){var a=x0,c=f(x0,y),n,x;for(x=x0+d;x<=x1;x+=d){n=x<x1?f(x,y):0;if(n===c)continue;if(c)R(g,a,y,Math.min(x,x1)-a,Math.min(d,y1-y),c);a=x;c=n}}}
// Durchgang: dunkler Flur mit Licht am Ende
function flur(g,w,x,y,b,h,br){for(var i=0;i<h;i++){var q=br(i);R(g,x+b/2-q,y+i,q*2,1,i<h-14?'#0d0a12':['#161019','#1d1520'][i&1])}for(i=0;i<10;i++)R(g,x+b/2-3-i*.7,WF-10+i,6+i*1.4,1,'#5a4530');R(g,x+b/2+4,y+26,2,3,'#ffb650');R(g,x+b/2+3,y+29,4,1,'#6a4a2a');w.licht(x+b/2+3,y+25,4,5)}

// ══════ Thorn Kraal ══════
var LEHM=['#a86f48','#925d3a','#bc8258'],WEISS='#e8dec6',RUSS='#2c1a14',OCKER='#d09a3e',STROH=['#b09858','#947e44','#c8b070'],HOLZ='#6a4426',RIED='#a8883c',MONDL='#a9c0f2',TON={rot:'#8a3424',blau:'#3e5470',gruen:'#66703a'};
function traufe(x){var u=(x-260)/250;return 21+u*u*19}
// Strohkegel: Halme laufen zur Spitze über der Mitte, Ringe aus Ruten, Sparren, unten ausgefranst mit Schattenreihe
function kegel(L,s){for(var k=0;k<20;k++)(function(k){L.push(function(g){var x0=X0+k*25;function lim(x){return traufe(x)+3+(hs(x>>1,7,s)*6|0)-(hs(x>>3,8,s)>.88?4:0)}
  for(var x=x0;x<x0+25;x+=2)R(g,x,lim(x),2,4,'rgba(14,6,8,.5)');flaeche(g,x0,x0+25,0,48,1,function(x,y){x&=~1;if(y>=lim(x))return null;var a=(x-260)/(y+90),d=traufe(x)-y,q=a/.21,n=Math.round(q);if(Math.abs(q-n)*.21*(y+90)<2.6)return sh(HOLZ,q>n?.95:1.35);if(d>7&&d<=9||d>19&&d<=21)return (x>>2)%5?sh(HOLZ,d%2<1?1.5:1.1):'#d8c080';var c=STROH[hs(Math.floor(a*170),y>>3,s)*3|0];return sh(c,(d<3?1.12:.62+.02*y)-(hs(Math.floor(a*170),1,s)<.2?.2:0))})})})(k)}
// Ein Dorn: breit am Fuß, die Spitze biegt sich zur Seite
function dorn(g,x,y,b,h,c,q){for(var j=0;j<h;j++){var v=(j+1)/h,n=Math.max(1,Math.round(b*v)),o=Math.round((1-v)*(1-v)*b*.45)*(q||1);R(g,x-n/2+o,y+j,n,1,c)}}
function dornband(L,y,T){L.push(function(g){R(g,X0,y,X1-X0,1,RUSS);R(g,X0,y+1,X1-X0,2,WEISS);R(g,X0,y+25,X1-X0,9,RUSS);R(g,X0,y+26,X1-X0,7,T);for(var x=X0+3;x<X1;x+=8){R(g,x,y+28,3,3,WEISS);R(g,x+4,y+29,1,1,OCKER)}});for(var k=0;k<5;k++)(function(k){L.push(function(g){for(var i=0;i<4;i++){var x=X0+k*100+i*25+12.5;dorn(g,x,y+4,23,21,RUSS);dorn(g,x,y+7,18,18,WEISS);dorn(g,x,y+12,12,13,i&1?OCKER:T);dorn(g,x,y+18,5,7,RUSS);R(g,x+10,y+5,4,4,RUSS);R(g,x+11,y+6,2,2,OCKER)}})})(k)}
function fleckig(x,y,s){return Math.sin(x*.31+s*2.1)+Math.sin(y*.24+s*3.7)+Math.sin((x+y)*.17+s*5.3)}
var FELL=[['#e0d4bc','#5a3422'],['#8a4a2c','#e4d8c0'],['#3a2a26','#d8ccb4'],['#c08a52','#5e341e']];
// Fellschild auf zwei Speeren
function schild(g,x,y,s,o){var b=30,h=42,F=FELL[s%4],m=x+b/2,j;[[-1,1],[1,-1]].forEach(function(q){linie(g,m-17*q[0],y+h+3,m+17*q[0],y-5,O,3);linie(g,m-17*q[0],y+h+3,m+17*q[0],y-5,'#b08048',1);dorn(g,m+17*q[0]+1,y-12,6,9,O,1);dorn(g,m+17*q[0]+1,y-11,4,8,'#ccd2dc',1)});
 for(j=0;j<h;j++){var n=Math.round(b/2*Math.pow(Math.sin(Math.PI*(j+.7)/(h+.4)),.6));if(n<1)continue;R(g,m-n-1,y+j,n*2+2,1,O)}flaeche(g,x,x+b,y,y+h,1,function(a,c){var n=b/2*Math.pow(Math.sin(Math.PI*(c-y+.7)/(h+.4)),.6),u=Math.abs(a+.5-m)/n;return u>=1?null:sh(fleckig(a,c,s)>.35?F[1]:F[0],u>.82?.7:a<m-6?1.12:1)});
 R(g,m-2,y-2,4,h+5,O);R(g,m-1,y-2,2,h+5,'#b08048');for(j=6;j<h-5;j+=5){R(g,m-4,y+j,3,2,RUSS);R(g,m+1,y+j,3,2,RUSS)}
 if(o===1){for(j=-5;j<=5;j++){var q=Math.round(5*Math.sqrt(1-j*j/36)+hs(j,2,3)*2);R(g,m+3-q,y+13+j,q*2,1,'#140c0a')}linie(g,m+8,y+17,m+12,y+23,O,1);Z.zettel(g,['RETURNED','BY WIDOW'],m-15,y+h-13,31,13,{px:6})}
 if(o===2)Z.zettel(g,'STOPS RAIN',m-16,y+h-10,33,8,{px:6})}
// Masken: geschnitzte Bretter mit Hörnern und Bastbart, jede ein Tag
function maske(g,x,y,n){var m=x+13,j,i,H=['#6e4a2c','#7c3626','#4a5668'][n%3],b;for(i=0;i<13;i++){var bx=x+2+i*1.75;linie(g,bx,y+30,bx+(i-6)*.35,y+40+(i*5)%4,STROH[i%3],1)}
 [-1,1].forEach(function(q){for(j=0;j<11;j++){var a=m+q*(7+j*.9-(j>6?(j-6)*1.5:0));R(g,a-2,y+7-j,4,1,O);R(g,a-1,y+7-j,2,1,j>7?'#fff6e0':'#d8c8a4')}});
 for(j=0;j<30;j++){b=Math.round(j<5?8+j*.9:j<18?12:12-(j-18)*.55);R(g,m-b-1,y+4+j,b*2+2,1,O);R(g,m-b,y+4+j,b*2,1,H);R(g,m-b,y+4+j,2,1,sh(H,1.5));R(g,m+b-2,y+4+j,2,1,sh(H,.6))}
 R(g,m-1,y+5,2,13,WEISS);for(i=0;i<3;i++){R(g,m-9+i*2,y+8+i*2,4,1,OCKER);R(g,m+5-i*2,y+8+i*2,4,1,OCKER)}
 if(n%3===0){[m-9,m+3].forEach(function(a){R(g,a,y+16,7,4,WEISS);R(g,a,y+18,7,2,O);R(g,a,y+15,7,1,O)});R(g,m-5,y+27,10,2,O);R(g,m-7,y+28,3,2,O);R(g,m+4,y+28,3,2,O)}
 else if(n%3===1){[m-9,m+3].forEach(function(a){R(g,a,y+14,6,6,WEISS);R(g,a+2,y+16,2,2,O)});R(g,m-7,y+23,14,6,O);for(i=0;i<6;i++)R(g,m-6+i*2.2,y+23+(i&1),1.5,3,WEISS)}
 else{R(g,m-9,y+15,7,6,WEISS);R(g,m-7,y+16,3,4,O);R(g,m+3,y+17,6,1,O);R(g,m+4,y+16,1,3,O);R(g,m+7,y+16,1,3,O);oval(g,m,y+27,4,4,O);oval(g,m,y+27,2,2,'#5a1c18')}
 R(g,m-1,y+19,2,4,sh(H,1.6));Z.zettel(g,['MONDAY','PAYDAY','RENT DAY'][n%3],x-1-(n%3===2?2:0),y+35,n%3===2?32:28,8,{px:6})}
function wand(w){var P=w.P,L=[],s=w.seed,q=w.q,T=TON[P.wand]||TON.rot,y;if(P.offen)return zaun(w);
 for(y=18;y<WF;y+=6)(function(y){L.push(function(g){R(g,X0,y,X1-X0,Math.min(6,WF-y),LEHM[0]);for(var i=0;i<80;i++){var v=hs(i,y,s);R(g,X0+(hs(i,y,s+1)*480|0),y+(hs(i,y,s+2)*6|0),6+(v*15|0),1,i%3?LEHM[1]:LEHM[2])}for(i=0;i<12;i++)R(g,X0+(hs(i,y,s+3)*492|0),y+(hs(i,y,s+4)*5|0),4,1,STROH[2]);R(g,X0,y,16,6,'rgba(40,14,10,.25)');R(g,X1-16,y,16,6,'rgba(40,14,10,.25)')})})(y);
 // Fingerspuren im Putz: runde Schwünge
 L.push(function(g){for(var k=0;k<9;k++){var cx=30+k*58+hs(k,1,s)*16,cy=64;for(var r=0;r<3;r++)for(var a=0;a<26;a++){var t=Math.PI*(1.05+a/26*.9);R(g,cx+Math.cos(t)*(24-r*5),cy+Math.sin(t)*(20-r*5),2,1,r&1?sh(LEHM[2],1.06):sh(LEHM[1],.9))}}});
 dornband(L,q?72:74,T);
 // Kranz aus gebundenen Ruten unter dem Stroh
 for(var k=0;k<4;k++)(function(k){L.push(function(g){for(var x=X0+k*125;x<X0+(k+1)*125;x+=2){var e=Math.round(traufe(x));R(g,x,e+1,2,9,O);R(g,x,e+2,2,3,sh(HOLZ,1.5));R(g,x,e+5,2,3,sh(HOLZ,1.05));if((x>>1)%14<2)R(g,x,e+1,2,8,'#d8c080')}})})(k);kegel(L,s);
 var G=luecken(w,30,74,30),A=[];G.forEach(function(a){var n=Math.min(4,a[1]/42|0)||1,i;for(i=0;i<n;i++)A.push([a[0]+a[1]*(i+.5)/n,a[1]/n])});var sc=0,ma=0;A.slice(0,7).forEach(function(a,i){var m=a[1]<36||sc>ma;if(m){var n=(ma+++s)%3;L.push(function(g){maske(g,Math.round(a[0]-13),Math.round(traufe(a[0])+9),n)})}else{var e=sc++;L.push(function(g){schild(g,Math.round(a[0]-15),Math.round(traufe(a[0])+11),e+s,e===0?1:e===2?2:0)})}});// Bleibt sonst keine Maske: eine über Bett oder Schrank
 if(ma<1)luecken(w,33,58,30).filter(function(a){var x=a[0]+a[1]/2;return A.every(function(k){return Math.abs(k[0]-x)>36})}).slice(0,2).forEach(function(a,i){var x=a[0]+a[1]/2;L.push(function(g){maske(g,Math.round(x-13),Math.round(traufe(x)+(q?6:7)),i+s)})});return L}
// Dornenzaun mit Kegeldächern dahinter
function ast(g,x,y,l,a,c,s){var n=l/2|0;for(var i=0;i<n;i++){a+=(hs(i,1,s)-.5)*.35;x+=Math.cos(a)*2;y+=Math.sin(a)*2;if(x<X0+1||x>X1-5||y>WF-2)return;R(g,x,y,2,2,c);if(i%3===1){var q=i%2?1:-1;R(g,x-Math.sin(a)*2*q,y+Math.cos(a)*2*q,1,1,sh(c,1.5));R(g,x-Math.sin(a)*3.5*q,y+Math.cos(a)*3.5*q,1,1,'#e0d0b0')}}}
function zaun(w){var L=[],s=w.seed,ga=w.P.putz==='garten',o=ga?50:44;himmel(L,w,ga?56:46,ga?210:116);
 L.push(function(g){[[70,34],[176,24],[300,38],[440,28]].forEach(function(p,n){var b=p[1],y0=o-b*.72,j;for(j=0;j<b*.62;j++)R(g,p[0]-j*1.25-1,y0+j,j*2.5+3,1,n&1?'#1a1a2c':'#22202e');for(j=0;j<b;j++)R(g,p[0]-b*.75+j*1.5,y0+b*.6,1,2+hs(j,n,s)*3,'#1a1a2c');R(g,p[0]-b*.55,y0+b*.62,b*1.1,30,'#15162a');R(g,p[0]-2,y0+b*.62+5,4,5,'#e8963c');w.licht(p[0]-2,y0+b*.62+5,4,5);R(g,p[0]-1,y0-4,2,5,'#22202e')})});
 L.push(function(g){for(var x=X0;x<X1;x+=2){var e=o+(hs(x>>2,1,s)*7|0);R(g,x,e,2,WF-e,'#20140f')}R(g,X0,WF-8,X1-X0,8,LEHM[1]);for(x=X0;x<X1;x+=3)R(g,x,WF-9-(hs(x,2,s)*3|0),3,3,LEHM[hs(x,3,s)*3|0])});
 for(var k=0;k<12;k++)(function(k){L.push(function(g){for(var i=0;i<13;i++){var n=k*13+i,v=k/12;ast(g,X0+(hs(n,1,s)*494|0),o+6+hs(n,2,s)*46,26+hs(n,3,s)*30,(hs(n,4,s)<.5?-.5:Math.PI+.5)+(hs(n,5,s)-.5)*1.6,sh(['#7a5a40','#5e4230','#8e6c4c'][n%3],.55+v*.6),n+s)}})})(k);
 L.push(function(g){for(var i=0;i<14;i++){var x=X0+12+i*37;pfosten(g,x,o-5+(hs(i,8,s)*6|0),5,WF-o+4,sh(HOLZ,1.05),i+s);dorn(g,x+3,o-12+(hs(i,8,s)*6|0),5,8,sh(HOLZ,1.4))}});
 L.push(function(g){[o+18,o+40].forEach(function(y){for(var x=X0;x<X1;x+=2)R(g,x,y+Math.sin(x*.09)*2,2,2,(x>>1)%7<2?'#d8c080':'#8a6a3c')})});
 if(!ga)L.push(function(g){R(g,X0,40,X1-X0,11,'rgba(16,10,18,.42)')});
 if(!ga)for(k=0;k<10;k++)(function(k){L.push(function(g){flaeche(g,X0+k*50,X0+k*50+50,14,46,1,function(x,y){x&=~1;var u=38+(hs(x,7,s)*6|0);if(y>=u||y<14+(hs(x,6,s)*3|0))return null;return sh(STROH[hs(x,y>>2,s)*3|0],y>u-4?.55:.95-(y-14)*.010)})})})(k);
 var G=luecken(w,o+8,WF-14,40)[0];if(G)L.push(function(g){var x=Math.round(G[0]+G[1]/2);R(g,x-1,o+4,2,8,'#c2a878');Z.zettel(g,['MIND THE FENCE','IT MINDS YOU'],x-24,o+12,48,14,{px:6})});return L}

// Eigene Vorhänge unter eigenem Namen: sonst erbte sie ein verwandter Stil, der sie nicht kennt
function tausche(P){(P.bewegt||[]).forEach(function(t){if(t[0]==='bogentuch')t[0]='perlen';if(t[0]==='fenstertuch')t[0]='fellstreifen'})}
function boden(w){var P=w.P,L=[],s=w.seed,y,of=P.offen;tausche(P);
 for(y=WF;y<UN;y+=4)(function(y){L.push(function(g){flaeche(g,X0,X1,y,Math.min(UN,y+4),2,function(x,y){var u=Math.abs(x-260)/254,v=Math.abs(y-228)/124,r=Math.pow(u,2.7)+Math.pow(v,2.7),n=hs(x>>2,y>>1,s);if(of)return ['#96603e','#8a5638','#a26a46','#8a5638'][Math.floor(Math.sin(Math.sqrt((x-260)*(x-260)*.3+(y-60)*(y-60))*.42+n)*.9+n*1.4+1)&3];
   if(r>1.04)return n>.86?'#8a6a52':n<.2?'#5a3828':'#6c4632';if(r>.99)return RUSS;if(r>.80){var t=Math.atan2((y-228)*2.05,x-260)*13+100,f=t%1,h=(r-.80)/.19;return Math.abs(f-.5)<.46*h?(t|0)&1?'#d8ccb0':OCKER:'#7a3c28'}if(r>.765)return RUSS;
   // Fingerbögen, Reihe über Reihe
   var j=Math.floor(y/12),a=((x+(j&1)*19)%38)-19,e=(j+1)*12-y,d=Math.sqrt(a*a+e*e*2);if(d>19){a=Math.abs(a)-19;d=Math.sqrt(a*a+(12-e)*(12-e)*.6)+4}var c=Math.floor(d/3)%2?'#b47a54':'#8a5636';return n>.96?'#c08a62':n<.03?'#744428':c})})})(y);
 if(of)L.push(function(g){for(var i=0;i<46;i++){var x=X0+hs(i,1,s)*480,y=WF+8+hs(i,2,s)*225;R(g,x,y+2,5,1,'rgba(30,12,8,.4)');R(g,x,y,4,2,['#b89474','#7a5240','#caa684'][i%3])}for(i=0;i<20;i++){x=X0+hs(i,3,s)*470;y=WF+10+hs(i,4,s)*220;for(var k=0;k<4;k++)linie(g,x,y,x+(k-1.5)*3,y-5-hs(i,k,s)*4,'#a89a58',1)}});
 // Mond durch die Ritzen der Stocktür
 L.push(function(g){[P.tuer,P.weiter].forEach(function(t){if(t.art==='bogen')return;var q=t.x<260?.55:-.55;for(var j=0;j<60;j++)for(var i=3;i<t.w-1;i+=6)R(g,t.x+i+j*q,WF+1+j,3,1,'rgba(150,190,255,'+(.95*(1-j/60)).toFixed(2)+')')})},function(g){flecken(g,w)});
 if(P.emblem)L.push(function(g){gruss(g,function(x,y,l,n){y-=6;if(l){R(g,x+1,y+1,3,3,'#6e4028');return}R(g,x,y,5,5,RUSS);R(g,x+.5,y+.5,4,4,hs(n,1,s)>.5?'#fff6e0':WEISS)})});return L}

// Tür: Lehmwulst mit Punkten, Blatt aus Stöcken, dazwischen scheint der Mond
function wulst(g,x,y,b,h){var m=x+b/2,i,q;for(i=-11;i<h;i++){q=b/2+(i<0?9-Math.pow(-i/11,2)*12:9);R(g,m-q-1,y+i,q*2+2,1,O);R(g,m-q,y+i,q*2,1,LEHM[2]);R(g,m-q,y+i,2,1,sh(LEHM[2],1.25));R(g,m+q-3,y+i,3,1,sh(LEHM[1],.85))}for(i=0;i<h-4;i+=7){R(g,x-6,y+i+1,3,3,WEISS);R(g,x+b+3,y+i+1,3,3,WEISS);R(g,x-5,y+i+5,1,1,RUSS);R(g,x+b+4,y+i+5,1,1,RUSS)}for(i=4;i<b-2;i+=8)dorn(g,x+i,y-9,6,7,i&8?RUSS:WEISS);R(g,x-1,y-1,b+2,h+1,O)}
function tuer(g,w,t){var h=w.P.offen?56:70,y=WF-h,x=t.x,b=t.w,i,k,ei=t.art==='eisentuer';wulst(g,x,y,b,h);if(t.art==='bogen'){flur(g,w,x,y,b,h,function(i){return i<8?b/2-8+Math.sqrt(64-(8-i)*(8-i)):b/2});return}
 R(g,x,y,b,h,ei?'#1a100c':MONDL);
 for(i=0;i<b;i+=ei?5:6){var c=sh([HOLZ,'#7c5430','#5c3a22'][hs(i,x,4)*3|0],1.1),o=hs(i,1,x)*4|0,bb=Math.min(5,b-i);R(g,x+i,y+o,bb,h-o,O);R(g,x+i,y+o,bb-1,h-o,c);R(g,x+i,y+o,1,h-o,sh(c,1.45));for(k=0;k<3;k++)R(g,x+i+1,y+6+(hs(i,k,x)*(h-14)|0),2,2,sh(c,.6));if(!ei){if(o)w.licht(x+i,y,bb,o);if(i+5<b)w.licht(x+i+5,y,1,h)}}
 [9,h>>1,h-13].forEach(function(p,n){R(g,x-2,y+p-1,b+4,6,O);R(g,x-1,y+p,b+2,4,sh(HOLZ,1.5));R(g,x-1,y+p,b+2,1,sh(HOLZ,2.1));for(i=1;i<b-2;i+=6){R(g,x+i,y+p-1,2,6,'#d8c080');R(g,x+i+2,y+p,1,4,'#8a6a3c')}w.oben(x-2,y+p-1,b+4,6)});
 if(ei){for(i=0;i<5;i++)ast2(g,x+2,y+8+i*11,b-4,i);Z.zettel(g,t.s||['NOT A','VAULT'],x+3,y+46,b-6,t.s&&t.s.length<2?8:13,{px:7});return}
 if(t.art==='haustuer'){for(k=0;k<5;k++){var ry=y+12+k*11;R(g,x+8,ry-1,b-16,6,O);R(g,x+9,ry,b-18,4,k&1?'#8a5a34':'#a87444');R(g,x+9,ry,b-18,1,'#d8a870');R(g,x+b/2-3,ry-2,6,8,O);R(g,x+b/2-2,ry-1,4,6,'#d8c080');R(g,x+b/2-2,ry+1,4,1,'#8a6a3c');w.oben(x+8,ry-2,b-16,8)}return}
 // Knoten statt Klinke
 oval(g,x+b-7,y+(h>>1)-5,4,4,O);oval(g,x+b-7,y+(h>>1)-5,3,3,'#d8c080');R(g,x+b-8,y+(h>>1)-1,2,9,'#d8c080');R(g,x+b-5,y+(h>>1)-1,1,6,'#a88a50');w.oben(x+b-11,y+(h>>1)-9,8,18)}
function ast2(g,x,y,b,s){for(var i=0;i<b;i++){var v=y+Math.sin(i*.3+s)*2;R(g,x+i,v,1,2,'#8e6c4c');if(i%5===s%5){R(g,x+i,v-3,1,3,'#e0d0b0');R(g,x+i+1,v+2,1,3,'#e0d0b0')}}}

var BAU={sprosse:'#4a2e1a',
 leibung:function(g,x,y,b,h,br,f){var m=x+b/2,i,q;for(i=y-9;i<y+h+3;i++){q=f.rund&&i<y+b/2?Math.max(br(i,9),i>y-3?b/2+3:0):b/2+(i<y-4?4+(i-y+9):9);if(!q)continue;R(g,m-q-1,i,q*2+2,1,O);R(g,m-q,i,q*2,1,LEHM[2]);R(g,m-q,i,2,1,sh(LEHM[2],1.25));R(g,m+q-2,i,2,1,sh(LEHM[1],.8))}for(i=0;i<14;i++){var a=i/13*Math.PI,r=b/2+5;R(g,f.rund?m-1+Math.cos(a)*r:x-2+i*(b+3)/13,f.rund?y+b/2-Math.sin(a)*r-1:y-6,2,2,i&1?RUSS:WEISS)}for(i=f.rund?b/2+4:4;i<h;i+=6){R(g,x-6,y+i,3,3,WEISS);R(g,x+b+3,y+i,3,3,WEISS)}},
 bank:function(g,x,y,b){R(g,x-11,y,b+22,8,O);R(g,x-10,y+1,b+20,6,LEHM[2]);R(g,x-10,y+1,b+20,1,sh(LEHM[2],1.3));for(var i=0;i<b+16;i+=8)dorn(g,x-6+i,y+2,5,5,i&8?RUSS:WEISS)},
 // Läden: Schilfmatten in der Farbe der Läden draußen
 laden:function(g,x,y,b,h){R(g,x-1,y-1,b+2,h+2,O);for(var i=0;i<h;i+=2)R(g,x,y+i,b,2,sh(RIED,i%4?1.18:.82));[2,b-4].forEach(function(p){R(g,x+p,y,2,h,'#6e4a28')});R(g,x-1,y+3,b+2,3,HOLZ);R(g,x-1,y+h-6,b+2,3,HOLZ)}};
var FARBE={holz:'#7a4a2a',stein:'#a8744c',ziegel:'#94603c',tuch:'#8a5a2c',ton:'#a0502e'};
// Rinderfell statt Teppich: glatt, gescheckt, vier Beine
function kuhfell(b,h){return{flach:1,schritte:6,w:b,h:h,male:function(g,o,w){var n=Math.ceil(h/6),y0=o.schritt*n,F=FELL[o.seed%3],s=o.seed%9;flaeche(g,0,b,y0,Math.min(h,y0+n),1,function(x,y){var u=(x-b/2)/(b/2),v=(y-h/2)/(h/2),r=u*u*1.35+v*v*1.5+Math.sin(x*.4)*.02,bein=Math.abs(Math.abs(u)-.55-Math.abs(v)*.22)<.12&&Math.abs(v)>.3&&Math.abs(v)<.97,kopf=u<-.7&&Math.abs(v)<.24;if(r>1&&!bein&&!kopf)return null;return sh(fleckig(x*.7,y*.9,s)>.2?F[1]:F[0],r>.86&&!bein&&!kopf?.78:hs(x>>1,y,3)<.12?.92:1)})}}}
function kuerbis(g,x,y,c){oval(g,x,y+7,5,6,O);oval(g,x,y+7,4,5,c);oval(g,x,y+1,3,3,O);oval(g,x,y+1,2,2,c);R(g,x-3,y+4,2,4,sh(c,1.4));R(g,x-4,y+7,8,1,RUSS)}
// Schnüre mit Perlen im Durchgang, Fellstreifen am Fenster
var perlen={w:42,h:74,n:12,folge:function(t){return Math.floor(t*1.6)%12},male:function(g,f){var p=f/12*Math.PI*2;R(g,0,1,42,3,O);R(g,0,1,42,2,'#8a5a34');for(var i=0;i<9;i++){var lang=i<3||i>5?62:34;for(var y=0;y<lang;y+=3){var x=3+i*4.4+Math.sin(p+i*.8)*y*.035;R(g,Math.round(x),4+y,2,2,[WEISS,'#a03a28',OCKER,'#4a6a80','#1f1410'][(y/3+i*2)%5|0]);R(g,Math.round(x),6+y,1,1,'#5a3a24')}R(g,Math.round(3+i*4.4+Math.sin(p+i*.8)*lang*.035)-1,4+lang,4,4,'#d8c8a4')}}};
var fellstreifen={w:64,h:96,n:12,teile:2,folge:function(t,o){return Math.floor(((t*.12+o.seed*.13)%1)*12)%12},male:function(g,f,o){var gr=o.gross?1:0,p=f/12*Math.PI*2,xe=gr?62:54,y,F=FELL[o.farbe|0],h=gr?92:88,a=o.teil?h>>1:0,e=o.teil?h:h>>1;if(!o.teil){R(g,0,1,xe,4,O);R(g,0,2,xe,2,'#8a5a34')}for(y=a;y<e;y++){var u=y/h,d=Math.round(Math.sin(u*3.4-p)*2.2*u),n=Math.round(11-2.4*Math.sin(u*Math.PI)+(hs(y>>1,3,5)*2));if(y>h-5&&hs(y,1,4)<.4)n-=3;[0,1].forEach(function(q){var x0=q?xe-n-d:d;R(g,x0-1,5+y,n+2,1,O);var x=x0;while(x<x0+n){var c=fleckig(x-x0+q*40,y,q+1)>.2?F[1]:F[0],l=Math.min(3,x0+n-x);R(g,x,5+y,l,1,sh(c,(x-x0)%6<3?1:.86));x+=l}})}}};
var eigen=moebliere(FARBE,{
 // Gabelstamm mit geschnitzten Ringen, daran eine Kalebasse
 saeule:{w:30,h:112,tief:12,hoch:112,rand:4,male:function(g,o,w){linie(g,15,24,3,2,O,8);linie(g,15,24,25,2,O,8);linie(g,16,24,4,2,sh(HOLZ,1.4),5);linie(g,16,24,25,2,sh(HOLZ,1.1),5);pfosten(g,9,20,12,84,sh(HOLZ,1.25),o.seed);[36,52,74].forEach(function(y,i){R(g,8,y,14,9,O);R(g,9,y+1,12,7,i===1?'#8a3424':RUSS);for(var k=0;k<3;k++)dorn(g,11+k*4,y+2,4,5,WEISS)});linie(g,20,46,24,56,'#d8c080',1);kuerbis(g,24,57,'#c88a44');oval(g,15,106,12,5,O);oval(g,15,105,11,4,LEHM[1]);oval(g,15,104,9,3,LEHM[2]);R(g,9,98,12,6,sh(HOLZ,.9));w.oben(6,103,18,2)}},
 dachsaeule:{w:16,h:88,tief:8,hoch:84,rand:3,male:function(g,o,w){linie(g,7,14,1,0,O,5);linie(g,7,14,11,0,O,5);linie(g,8,14,2,0,sh(HOLZ,1.4),3);linie(g,8,14,11,0,sh(HOLZ,1.1),3);pfosten(g,4,12,8,72,sh(HOLZ,1.25),o.seed);[26,48].forEach(function(y){R(g,3,y,10,7,O);R(g,4,y+1,8,5,'#8a3424');dorn(g,6,y+1,4,5,WEISS);dorn(g,10,y+1,4,5,WEISS)});oval(g,8,84,7,3,O);oval(g,8,83,6,3,LEHM[2]);w.oben(3,82,10,2)}},
 teppich:kuhfell(120,50),fell:kuhfell(104,46),flicken:kuhfell(108,44),perlen:perlen,fellstreifen:fellstreifen
});
function schnitt(g,w){var i,s=w.seed;R(g,0,0,X0,Z.H,'#1a1012');R(g,X1,0,Z.W-X1,Z.H,'#1a1012');R(g,0,UN,Z.W,Z.H-UN,'#1a1012');for(i=0;i<24;i++)[0,X1+1].forEach(function(x){var c=['#4e3228','#442a22','#583a2e'][hs(i,x,s)*3|0];R(g,x,i*15,9,14,c);R(g,x,i*15,9,1,sh(c,1.35));dorn(g,x+4,i*15+4,6,8,'#6c4a3a')});R(g,0,UN+2,Z.W,Z.H,'#4e3228');R(g,0,UN+2,Z.W,2,'#7a5444');for(i=0;i<40;i++)dorn(g,6+i*13,UN+5,9,8,i&1?'#6c4a3a':'#30201c');R(g,X0-1,UN,X1-X0+2,1,'#7a5a4a')}
I.stilAnmelden('style-11',{wand:wand,boden:boden,tuer:tuer,fenster:fensterbau(BAU),schnitt:schnitt,licht:{flamme:'#ffb050'},stoff:['#8a5a2c','#8a3424','#3e5470'],eigen:eigen});
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
