// WAS DIE DATEI TUT: Alles, was beim Hunderennen (HR4) neben der Strecke lebt: self.L4RENNLEUTE. Zuschauer aus den fertigen Bildbögen ludus/gast (1.0-Figuren), Seile mit Wimpeln, Schilder, Krähen, Küken und
// die Ratte vom Markt (Zeichnung aus ludus/marktleben.js), Sprechblasen, der hölzerne Hase am Seil, Zielbogen.
//  laden({seed, licht, texte, zahl}) → Promise auf eine Truppe P:
//    P.hinten(g, L)   Leute, Schilder, Krähen, Blasen hinter dem hinteren Seil und das Seil selbst · P.boden(g, L)   Küken, Ratte, Wettzettel auf dem Sand hinter den Hunden · P.vorn(g, L)   vorderes Seil mit Schildern
//    P.hase(g, x, y, t, kaputt) · P.ziel(g, x, y0) / P.zielVorn(g, x, y0) · P.schild(text[], farbe) → fertiges Bild · P.antippen(x, y, L) → Satz merken, true wenn jemand getroffen ist · P.mb(), P.frei()
//    L = {cam, W, H, y0, t, front, phase: 0 davor | 1 Rennen | 2 vorbei, stuerze: [{t0, x}], ziel: Bildpunkt der Ziellinie, sieg: Zeitpunkt des Siegs, still}
// Alles rechnet sich allein aus Zeit und Lage: Jedes Bild ist einzeln malbar, nichts merkt sich etwas (außer dem angetippten Satz). Acht Szenen: Welle, Lacher beim Stolpern, Schläfer, Verkehrtrum, Krähen fliegen auf,
// Küken queren vor dem Start, Ratte holt die Wurst, Wettzettel regnen im Ziel.
// Leistung: rund zwanzig fertige Bilder je Bild, Seil und Schilder einmal vorgezeichnet, höchstens zwei Sprechblasen.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var D=root.document,AT3=(D&&D.currentScript&&D.currentScript.src||'').replace(/rennen\/[^/]*$/,'')||'',V='?v=f9253e14',S=root.L4RENNSTADT,hash=S.hash,leinwand=S.leinwand,SEIL=S.SEIL,O='#24140a';
var JACK=['#c8302a','#2f7fc0','#efe9da','#2a2a2a','#e2781e','#7a3f8a','#2e8a3e','#e6c23a'];
// Wer am Rand steht: Leute in Menschengröße aus den Bögen (Riesen, Trolle und Geister bleiben im Kerker)
var GAESTE=['glasauge','witwe','zahnlos','ohren','wirtin','rotbart','nasenlos','bleich','geselle','holzfaeller','halbe','jongleur','vogelfaenger','landsknecht','amazone','erbe','fuechsin','hirte','nachtwaechter','pirat','puppenmacher','zoellner','schlachter','haken','falschspieler','hoehlenmensch','giftmischerin','rattenfaenger','wilderer','bemalt'];
var POSEN=[0,2,4,6,13,18,24];      // Bogen 7 × 4: drei ruhige, Faust, beide Arme, Arm hoch, vornübergebeugt (lacht oder schläft)
function lade(u){return new Promise(function(ok,no){var i=new root.Image();i.onload=function(){(i.decode?i.decode():Promise.resolve()).then(function(){ok(i)},function(){ok(i)})};i.onerror=function(){no(new Error(u))};i.src=u})}
function gast(n,licht){return lade(pk7(AT3+'ludus/gast/'+n+'.webp'+V)).then(function(im){var cw=im.width/7,ch=im.height/4,h=leinwand(cw*POSEN.length,ch),g=h.getContext('2d',{willReadFrequently:true}),x0=cw,x1=0,y0=ch,y1=0,x,y,k,d;
  POSEN.forEach(function(p,i){g.drawImage(im,(p%7)*cw,Math.floor(p/7)*ch,cw,ch,i*cw,0,cw,ch)});im.src='';d=g.getImageData(0,0,h.width,ch).data;
  for(y=0;y<ch;y++)for(x=0;x<h.width;x++)if(d[(y*h.width+x)*4+3]>40){k=x%cw;if(k<x0)x0=k;if(k>x1)x1=k;if(y<y0)y0=y;if(y>y1)y1=y}
  var w=x1-x0+1,hh=y1-y0+1,c=leinwand(w*POSEN.length,hh),q=c.getContext('2d');POSEN.forEach(function(p,i){q.drawImage(h,i*cw+x0,y0,w,hh,i*w,0,w,hh)});h.width=1;S.faerbe(c,licht);return{c:c,w:w,h:hh,ax:Math.round(cw/2-x0)}})}
// Schrift ohne weiche Kanten im Punktraster: 16 Punkte hoch gemalt, hart gemacht, doppelt gezeigt
function schrift(L,f){var c=leinwand(8,8),g=c.getContext('2d'),w,F='16px "AT3 Text",monospace';g.font=F;w=Math.ceil(Math.max.apply(0,L.map(function(l){return g.measureText(l).width})));c.width=w+1;c.height=L.length*14;g=c.getContext('2d',{willReadFrequently:true});g.font=F;g.textBaseline='top';g.fillStyle=f;
 L.forEach(function(l,i){g.fillText(l,Math.round((w-g.measureText(l).width)/2),i*14-1)});var im=g.getImageData(0,0,c.width,c.height),d=im.data;for(var i=3;i<d.length;i+=4)d[i]=d[i]>110?255:0;g.putImageData(im,0,0);return c}
// Schild oder Blase in halber Größe: Brett mit Umriss, Maserung, abgeschlagenen Ecken und Nägeln
function brett(L,o){o=o||{};var s=schrift(L,o.c||O),w=s.width+10,h=s.height+5,c=leinwand(w+2,h+2+(o.zipfel?6:0)),g=c.getContext('2d'),i,F=o.f||'#e8dcc0';
 g.fillStyle=O;g.fillRect(1,0,w,h+2);g.fillRect(0,1,w+2,h);g.fillStyle=F;g.fillRect(1,1,w,h);
 if(o.zipfel){g.fillStyle=O;g.fillRect(12,h+1,9,2);g.fillRect(12,h+3,7,2);g.fillRect(12,h+5,4,2);g.fillStyle=F;g.fillRect(13,h,7,2);g.fillRect(13,h+2,5,2);g.fillRect(13,h+4,2,2)}
 else{g.fillStyle='rgba(70,40,14,.22)';for(i=0;i<w/5;i++)g.fillRect(1+Math.floor(hash(i*7+w)*(w-9)),2+Math.floor(hash(i*3+w)*(h-3)),4+Math.floor(hash(i)*7),1);g.fillStyle='rgba(70,40,14,.3)';g.fillRect(1,h-1,w,2);g.fillStyle='rgba(255,250,232,.35)';g.fillRect(1,1,w,1);g.fillStyle='#6d5a48';[[2,2],[w-2,2],[2,h-2],[w-2,h-2]].forEach(function(p){g.fillRect(p[0],p[1],1,1)});
  g.clearRect(0,h-2,1,4);g.clearRect(w,0,3,2);g.clearRect(w-3,h+1,4,1)}
 g.drawImage(s,6,4);return c}
// Tiere vom Marktplatz: dieselben Punkte wie in ludus/marktleben.js (Krähe, Ratte, Küken)
function R(g,x,y,w,h,f){g.fillStyle=f;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function reihe(w,h,n,f){var c=leinwand(w*n,h),g=c.getContext('2d');for(var i=0;i<n;i++){g.save();g.translate(i*w,0);f(g,i);g.restore()}return{c:c,w:w,h:h}}
function kraehe(g,i){var S='#1c1a1f',H='#3a3842',x=6,y=15,j;if(i<3){R(g,x+2,y-3,1,3,'#3a332c');R(g,x+5,y-3,1,3,'#3a332c');R(g,x-1,y-8,8,5,S);R(g,x-3,y-6,4,2,S);R(g,x-5,y-5,3,2,'#121114');R(g,x,y-8,5,1,H);R(g,x,y-6,4,2,'#29272f');
  var k=i===1?[6,-5]:i===2?[5,-12]:[5,-11];R(g,x+k[0],y+k[1],4,4,S);R(g,x+k[0]+1,y+k[1],2,1,H);R(g,x+k[0]+2,y+k[1]+1,1,1,'#e8e0c0');if(i===2){R(g,x+k[0]+4,y+k[1],3,1,'#b08a3c');R(g,x+k[0]+4,y+k[1]+2,3,1,'#8a6a2c')}else R(g,x+k[0]+4,y+k[1]+1+(i===1?1:0),3,1,'#b08a3c');if(i!==1)R(g,x+5,y-9,2,2,S)}
 else{var f=i-3;y=9;R(g,x-1,y-2,9,3,S);R(g,x-5,y-2,5,2,'#121114');R(g,x+7,y-3,4,3,S);R(g,x+11,y-2,2,1,'#b08a3c');R(g,x+9,y-3,1,1,'#e8e0c0');if(f===0){for(j=0;j<6;j++)R(g,x-1+j*.6,y-3-j,6-j*.7,1,j>3?H:S)}else if(f===1){R(g,x-6,y-2,14,1,S);R(g,x-3,y-3,8,1,H)}else for(j=0;j<5;j++)R(g,x-1-j*.4,y+1+j,6-j*.8,1,j>2?H:S)}}
function ratte(g,i){var F='#6e645c',H='#8f8378',Du='#3a332f',N='#d09088',b=1;R(g,4-b,6,9+2*b,6,Du);R(g,5-b,7,8+2*b,4,F);R(g,6-b,7,6,1,H);R(g,5,11,8,1,Du);R(g,12+b,6,5,5,Du);R(g,12+b,7,4,3,H);R(g,16+b,8,2,2,H);R(g,17+b,8,1,1,N);R(g,11+b,5,3,2,N);R(g,12+b,5,1,1,Du);R(g,14+b,7,1,1,'#0e0c0a');
 R(g,0,7,3,1,N);R(g,2,8,2,1,N);R(g,i?6:4,12,2,1,N);R(g,i?11:13,12,2,1,N);R(g,17,10,6,3,'#7a2a1e');R(g,17,10,6,1,'#b2503a')}      // mit Wurst
function kueken(g,i){R(g,1,2,4,3,'#e8c44a');R(g,1,4,4,1,'#c99a30');R(g,3,1,3,2,'#f2d868');R(g,6,2,1,1,'#d8702c');R(g,4,1,1,1,'#22180c');R(g,i?1:2,5,1,1,'#c8742c');R(g,i?4:3,5,1,1,'#c8742c')}
// Seil: ein Feld 120 breit (halbe Größe 60) in vier Schwüngen, samt Pfosten; Wimpel einzeln in den acht Startfarben
function seilBild(){return reihe(60,30,4,function(g,i){for(var s=0;s<60;s++){var d=Math.round(Math.sin(s/60*Math.PI)*(4.5+[0,.8,0,-.8][i]));R(g,s,5+d,1,4,O);R(g,s,6+d,1,2,(s+i)%5<2?'#b98a4c':'#e3c07a');if((s+i)%5===3)R(g,s,7+d,1,1,'#8f6a36')}
  R(g,0,0,6,27,O);R(g,1,1,4,25,'#825d3a');R(g,1,1,1,25,'#b38b5e');R(g,3,4,1,8,'#6b4a2c');R(g,2,15,1,6,'#6b4a2c');R(g,1,0,4,1,'#a07a4c');R(g,1,9,4,1,'#e3c07a');R(g,1,11,4,1,'#b98a4c')})}
function wimpelBild(){return reihe(13,9,16,function(g,i){var c=JACK[i>>1],w=i&1;for(var x=0;x<12;x++){var h=7-Math.floor(x/3)*(x>8?2:1),y=Math.round(Math.sin(x*.7+w*3)*.8)+1;R(g,x,y-1,1,h+2,O);R(g,x,y,1,h,c);R(g,x,y,1,1,'rgba(255,255,255,.35)');R(g,x,y+h-1,1,1,'rgba(0,0,0,.25)')}})}
function haseBild(){return reihe(38,30,3,function(g,i){var p=function(a,b,w,h,f){R(g,a,b,w,h,f)};if(i<2){p(3,16,20,11,O);p(4,17,18,9,'#b38b5e');p(4,17,18,2,'#dabb90');p(7,21,9,1,'#8c6740');p(5,23,12,1,'#8c6740');p(11,20,5,3,'#8e1f2a');
   p(18,10,11,11,O);p(19,11,9,9,'#b38b5e');p(19,11,9,1,'#dabb90');p(20,0,3,11,O);p(24,1,3,10,O);p(21,1,1,9,'#dabb90');p(25,2,1,8,'#dabb90');p(25,13,2,2,'#c22a30');p(28,16,2,1,'#2a1a12');p(25,18,3,1,'#6b4a2c');p(26,18,1,2,'#f6ecd0');p(0,18,4,4,'#f6ecd0');p(0,21,4,1,'#cbbd98');
   [7,17].forEach(function(x){p(x-1,24,6,5,O);p(x,25,4,3,'#6b4a2c');p(x+(i?1:2),25+(i?1:0),1,1,'#e3c07a')})}
  else{p(5,8,11,11,O);p(6,9,9,9,'#b38b5e');p(6,9,9,1,'#dabb90');p(16,10,11,3,O);p(16,14,10,3,O);p(17,11,9,1,'#dabb90');p(17,15,8,1,'#dabb90');p(8,12,2,2,'#c22a30')}})}      // Bild 2: der abgefallene Kopf

function laden(o){var L=o.licht,T=o.texte,N=o.zahl||13,wahl=GAESTE.map(function(n,i){return[hash(i*91+(o.seed|0)*7),n]}).sort(function(a,b){return a[0]-b[0]}).slice(0,N).map(function(e){return e[1]}),CACHE={};
 return Promise.all(wahl.map(function(n){return gast(n,L).catch(function(){return null})})).then(function(GA){GA=GA.filter(Boolean);if(!GA.length)throw new Error('ludus/gast');
  var B={seil:seilBild(),wimpel:wimpelBild(),hase:haseBild(),kraehe:reihe(20,16,6,kraehe),ratte:reihe(24,14,2,ratte),kueken:reihe(7,7,2,kueken)};for(var k in B)S.faerbe(B[k].c,L);
  var SCH=T.schilder.map(function(l){return S.faerbe(brett(l),L)}),SEILS=T.seil.map(function(l){return S.faerbe(brett([l],{f:'#d8c499',c:'#8e1f2a'}),L)}),ZIEL=brett(T.ziel,{f:'#8e1f2a',c:'#f0cc5a'}),TIPP=null,ZN={};
  function bild(g,b,i,x,y,li){var w=b.w*2,h=b.h*2;x=Math.round(x)&~1;y=Math.round(y)&~1;if(li){g.save();g.translate(x+w,y);g.scale(-1,1);g.drawImage(b.c,i*b.w,0,b.w,b.h,0,0,w,h);g.restore()}else g.drawImage(b.c,i*b.w,0,b.w,b.h,x,y,w,h)}
  function ganz(g,c,x,y){g.drawImage(c,Math.round(x)&~1,Math.round(y)&~1,c.width*2,c.height*2)}
  function blase(text){if(!CACHE[text]){var w=text.split(' '),Z=[],z='';w.forEach(function(q){if((z+' '+q).trim().length>16&&z){Z.push(z);z=q}else z=(z+' '+q).trim()});Z.push(z);CACHE[text]=brett(Z,{f:'#f7f0de',zipfel:1});var K=Object.keys(CACHE);if(K.length>10)delete CACHE[K[0]]}return CACHE[text]}
  // Ein Platz am Seil: wer dort steht, wo, wie er heute gelaunt ist. Zwei von hundert schauen verkehrt herum, einer von zwanzig schläft
  function platz(q){var r=hash(q*911+5);if(r<.1&&q%6)return null;return{q:q,r:r,x:q*46+hash(q*37)*26,g:GA[(((q*5+Math.floor(q/GA.length)*3)%GA.length)+GA.length)%GA.length],hin:hash(q*71)<.5?28:0,li:hash(q*29)<.4,schlaf:hash(q*83)<.05,falsch:hash(q*47)<.04,sch:q===Math.floor(q/6)*6+Math.floor(hash(Math.floor(q/6)*17+3)*2.99)&&hash(q*83)>=.05}}      // höchstens ein Schild je sechs Plätze, nie zwei übereinander
  function pose(p,E){var x=p.x,nah=E.phase===1&&x<E.front+260&&x>E.front-620,vor=E.phase===1&&x<=E.front-620,t=E.still?0:E.t+20,i,lacht=false;
   if(p.schlaf)return{f:6,hoch:0,z:1};
   for(i=0;i<E.stuerze.length;i++){var s=E.stuerze[i];if(E.t>s.t0+.15&&E.t<s.t0+3.2&&Math.abs(s.x-x)<420&&hash(p.q*13+i)<.75)lacht=true}
   if(lacht)return{f:6,hoch:Math.floor(t*7+hash(p.q)*4)%2*4,l:1};
   if(E.phase===2&&Math.abs(x-E.ziel)<1300){var k=Math.floor(t*(3.5+hash(p.q)*2)+hash(p.q*3)*9);return hash(p.q*19)<.22?{f:k%6<4?6:0,hoch:0}:{f:[3,5,4,5][k%4],hoch:k%2?8:0,n:1}}
   if(nah){var tk=Math.floor(t*(5+hash(p.q)*3)+hash(p.q*3)*9);return{f:[3,5,4,5,3][tk%5],hoch:tk%2?6:0,n:1}}
   var ruhe=Math.floor(t*1.3+hash(p.q*3)*9);return{f:ruhe%11===7?3:ruhe%13===5&&!vor?5:ruhe%3,hoch:0}}
  // Wer gerade etwas sagt: alle 2,6 Sekunden ein anderer in der Nähe der Bildmitte, der Satz passt zur Lage
  function rede(E){if(TIPP&&E.t-TIPP.t<2.6&&E.t>=TIPP.t)return[TIPP];if(E.still)return[];var n=Math.floor((E.t+20)/2.6),u=(E.t+20)/2.6-n;if(u>.8)return[];
   var t0=n*2.6-20,G=T.sprueche,art,L2,Q,i,sturz=null;E.stuerze.forEach(function(s){if(t0>=s.t0&&t0<s.t0+3)sturz=s});
   art=E.phase===0||t0<0?'warten':E.phase===2?'ziel':sturz?'sturz':n%3===2?'nach':'nah';L2=G[art];var cam=E.camBei?E.camBei(t0+1):E.cam,ziel=E.phase===1&&art==='nah'?.62:E.phase===1?.28:.5,q0=Math.round((cam+E.W*(ziel+.16*(hash(n*7)-.5)))/46);for(i=0;i<9;i++){Q=platz(q0+(i%2?-1:1)*((i+1)>>1));if(Q&&!Q.schlaf&&!Q.sch)break;Q=null}
   return Q?[{q:Q.q,text:L2[(n*7+(E.seed|0))%L2.length]}]:[]}
  function hinten(g,E){var cam=E.cam,W=E.W,y=SEIL-E.y0,q,p,LATE=[],sagt=rede(E),i;
   for(var reihe2=0;reihe2<2;reihe2++)for(q=Math.floor(cam/46)-2;q*46<cam+W+70;q++){p=platz(q);if(!p||(p.hin?0:1)!==reihe2)continue;var a=pose(p,E),G=p.g,x=Math.round(p.x)-cam,li=p.falsch?hash(q)<.5!==p.li:p.li,yy=y+4-p.hin-a.hoch+14-G.h;
     if(li){g.save();g.translate(x,0);g.scale(-1,1);g.drawImage(G.c,a.f*G.w,0,G.w,G.h,-G.ax,yy,G.w,G.h);g.restore()}else g.drawImage(G.c,a.f*G.w,0,G.w,G.h,x-G.ax,yy,G.w,G.h);
     if(p.sch){var s=SCH[((Math.floor(q/6)*5%SCH.length)+SCH.length)%SCH.length],wip=a.n?Math.round(Math.sin(E.t*9+q)*2)*2:0,sx=x+14+wip,sy=y-G.h-78-a.hoch-p.hin*.4;LATE.push([s,sx,sy,y-60-p.hin])}
     if(a.z&&!E.still)LATE.push([null,x+10,y-G.h-p.hin+8-((E.t+q)%2+2)%2*14,(E.t+q)%2]);
     for(i=0;i<sagt.length;i++)if(sagt[i].q===q)sagt[i].bei=[x,y-G.h-p.hin+2]}
   sagt=sagt.filter(function(s){return s.bei});sagt.forEach(function(s){var c=blase(s.text);s.c=c;s.x=Math.max(6,Math.min(W-c.width*2-6,s.bei[0]-24));s.y=Math.max(E.oben||4,s.bei[1]-c.height*2)});
   // Wer hinter einer Sprechblase steht, nimmt sein Schild herunter
   LATE=LATE.filter(function(s){return !s[0]||!sagt.some(function(b){return s[1]+s[0].width>b.x-4&&s[1]-s[0].width<b.x+b.c.width*2+4&&s[2]+s[0].height*2>b.y&&s[2]<b.y+b.c.height*2})});
   LATE.forEach(function(s){if(!s[0]){g.fillStyle='#f7f0de';var zx=Math.round(s[1])&~1,zy=Math.round(s[2])&~1;[[0,0,10],[6,2,4],[4,4,4],[2,6,4],[0,8,10]].forEach(function(r){g.fillStyle=O;g.fillRect(zx+r[0]+2,zy+r[1]+2,r[2],2);g.fillStyle='#f7f0de';g.fillRect(zx+r[0],zy+r[1],r[2],2)});return}
    var x=Math.round(s[1])&~1,h=s[0].height*2;g.fillStyle=O;g.fillRect(x-4,s[2]+h-2,8,s[3]-s[2]-h);g.fillStyle='#825d3a';g.fillRect(x-2,s[2]+h-2,4,s[3]-s[2]-h);ganz(g,s[0],x-s[0].width,s[2])});
   seil(g,cam,W,y+14,E,0);kraehen(g,E,y);
   sagt.forEach(function(s){ganz(g,s.c,s.x,s.y)})}
  function seil(g,cam,W,y,E,vorn){var n=E.still?0:Math.floor(E.t*3+40)%4,w=E.still?0:Math.floor(E.t*7+90)%2,q;for(q=Math.floor(cam/120)-1;q*120<cam+W+120;q++){var x=(q*120-cam)&~1;bild(g,B.seil,((n+q)%4+4)%4,x-6,y-48);bild(g,B.wimpel,(((q%8)+8)%8)*2+(w^(q&1)),x+4,y-48)}
   if(vorn)for(q=Math.floor(cam/120)-3;q*120<cam+W+120;q++)if(((q%4)+4)%4===1){var c=SEILS[((q>>2)%SEILS.length+SEILS.length)%SEILS.length];ganz(g,c,q*120-cam+26,y-40)}}
  // Krähen sitzen auf jedem neunten Pfosten und fliegen auf, wenn die Meute kommt
  function kraehen(g,E,y){for(var q=Math.floor(E.cam/1080)-1;q*1080<E.cam+E.W+400;q++){var X=q*1080+600,d=E.phase===0?-999:E.front-(X-180);if(E.phase===2&&E.ziel>X)d=9999;if(d>1500)continue;var x=X-E.cam,t=E.t+30+q;if(d<0){var p=t%6;bild(g,B.kraehe,p>3&&p<3.4?1:p>4.6&&p<5?2:0,x-14,y-64);continue}
    var u=d/400;bild(g,B.kraehe,3+Math.floor(E.t*11+40)%3,x+u*150,y-64-u*190+Math.sin(u*9)*8)}}
  function boden(g,E){var y=SEIL-E.y0,i,x;
   if(E.phase===0||E.t<.2){for(i=0;i<5;i++){x=330+((E.t+4)*58)-i*30-E.cam;bild(g,B.kueken,E.still?0:Math.floor(E.t*8+40+i)%2,x,y+20+(i%2)*6+(i===4?4:0)-(Math.floor(E.t*8+i+40)%2)*2)}}
   // Die Ratte holt sich nach der Meute die Wurst, höchstens eine im Bild
   if(E.phase===1){var q=Math.floor((E.front-500)/1900),X=q*1900+300,d=E.front-500-q*1900;if(q>=0&&d<1100){x=X+d*.5-E.cam;if(x>-60&&x<E.W+20)bild(g,B.ratte,Math.floor(E.t*12)%2,x,y+12)}}
   if(E.phase===2&&E.sieg!=null&&!E.still){var t=E.t-E.sieg;for(i=0;i<34;i++){var s=t-hash(i*7)*1.6;if(s<0)continue;var fy=Math.min(s*(70+60*hash(i)),190+hash(i*5)*300),lag=fy>=190+hash(i*5)*300;x=E.ziel-E.cam-520+hash(i*3)*1000+(lag?0:Math.sin(s*5+i)*14);g.fillStyle=O;g.fillRect(Math.round(x)&~1,(Math.round(y-150+fy)&~1),12,lag?6:8);g.fillStyle=['#f7f0de','#e8dcc0','#d8b04a','#e6b0a8'][i%4];g.fillRect((Math.round(x)&~1)+2,(Math.round(y-150+fy)&~1)+2,8,lag||Math.floor(s*8+i)%2?2:4)}}}
  function vorn(g,E){seil(g,E.cam,E.W,1002-E.y0,E,1)}
  function hase(g,x,y,t,kaputt){var hop=kaputt?0:Math.abs(Math.sin(t*13))*8;bild(g,B.hase,kaputt?0:Math.floor(t*14+90)%2,x-30,y-58-hop);if(kaputt){var u=Math.min(1,kaputt),c=B.hase;g.fillStyle=O;/* der Kopf fällt ab und bleibt liegen */bild(g,c,2,x+26+u*34,y-60+Math.round(u*u*26))}}
  function zielPfosten(g,x,y0,y1){g.fillStyle=O;g.fillRect(x-8,y0,16,y1-y0);g.fillStyle='#825d3a';g.fillRect(x-6,y0+2,12,y1-y0-4);g.fillStyle='#b38b5e';g.fillRect(x-6,y0+2,4,y1-y0-4);g.fillStyle='#6b4a2c';for(var i=y0+14;i<y1-12;i+=26)g.fillRect(x,i,2,14);for(i=y0+8;i<y1-20;i+=40){g.fillStyle='#8e1f2a';g.fillRect(x-6,i,12,10)}}
  function ziel(g,x,y0){var y=SEIL-y0;x&=~1;zielPfosten(g,x-94,y-170,y+26);zielPfosten(g,x+112,y-170,y+26);ganz(g,ZIEL,x+9-ZIEL.width,y-176)}
  function zielVorn(g,x,y0){x&=~1;zielPfosten(g,x+32,906-y0,1010-y0);bild(g,B.wimpel,0,x+40,908-y0)}
  // Antippen: der Nächste am Seil sagt etwas
  function antippen(x,y,E){var X=x+E.cam,q0=Math.round(X/46),b=null,i;if(y<SEIL-E.y0-150||y>SEIL-E.y0+20)return false;for(i=-2;i<=2;i++){var p=platz(q0+i);if(p&&(!b||Math.abs(p.x-X)<Math.abs(b.x-X)))b=p}if(!b)return false;var A=T.sprueche.warten,k=ZN[b.q]=(ZN[b.q]|0)+1;TIPP={q:b.q,t:E.t,text:b.schlaf?'Zzz.':A[(b.q*5+k*7+700)%A.length]};return true}
  function mb(){var n=0;GA.forEach(function(G){n+=G.c.width*G.c.height*4});for(var k in B)n+=B[k].c.width*B[k].c.height*4;SCH.concat(SEILS,[ZIEL],Object.keys(CACHE).map(function(k){return CACHE[k]})).forEach(function(c){n+=c.width*c.height*4});return n/1048576}
  function frei(){GA.forEach(function(G){G.c.width=G.c.height=1});for(var k in B)B[k].c.width=1;SCH.concat(SEILS,[ZIEL]).forEach(function(c){c.width=1});GA=[];CACHE={}}
  return{hinten:hinten,boden:boden,vorn:vorn,hase:hase,ziel:ziel,zielVorn:zielVorn,schild:function(l,o){return brett(l,o)},ganz:ganz,antippen:antippen,mb:mb,frei:frei}})}
root.L4RENNLEUTE={laden:laden,JACK:JACK,brett:brett};
})(typeof self!=='undefined'?self:this);
