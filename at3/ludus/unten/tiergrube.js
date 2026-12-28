// WAS DIE DATEI TUT: Sandgrube „The Nursery“ unter dem Beastrium (TIERTRAINING_FAHRPLAN.md, Schritt BT3): self.L4TIERGRUBE. Eigene Etage: Karte 'tiergrube', geladen nur, solange man
// dort ist (L4U baut die alte Karte ab, bevor die neue entsteht). Hinein durch das Tor am Ende des unteren Gangs im Beastrium (tor(K), aufgerufen aus beastrium.js), hinaus über die Treppe.
// · Runde Grube zu ebener Erde: Sand im Boden, Bretterwand als Ring in Streifen zu 32 Punkten, jeder mit eigener Fußlinie: hinten hoch und von innen zerkratzt, vorn niedrig.
//   So liegt ein Tier in der Grube immer vor der hinteren und hinter der vorderen Wand. Zwei Wartegitter hinten links und rechts mit je einem Wartestand dahinter.
// · Schnittstelle für BT4 bis BT6: PLAETZE {tor, wartenA, wartenB, kampfA, kampfB, matrone, bank} (x, y = Fußpunkt; auf der Bank wird bank.liege Punkte höher gezeichnet, Fußlinie bleibt y), weg(von, nach) = Punkte über das
//   Wegnetz, anmelden(id, fn(K)) läuft bei jedem Öffnen, abmelden(id), gitter('a'|'b', 0…1) hebt ein Wartegitter, ring(x) = Fußlinien der Wand {hinten, vorn}.
// · Kreidetafel: Paare des Tages aus kern.tiertraining() (BT2) und der Meldung at3:tiertraining; ohne Freigabe steht „Nobody yet“ da. Neu gemalt nur bei Änderung.
// · HR6: Rechts neben der Grube steht das Laufrad The Wheel (unten/laufrad.js, von hier geladen, L4LAUFRAD), Notausschalter ?hr=0, ?hr6=0.
// · Keine gemalten Tiere oder Menschen (Regel 22). Kosten: alles einmal vorgezeichnet, je Bild nur drawImage; bewegt sind nur Fackeln und eine Ratte. Nichts im Spielstand.
// Texte sprache/unten-tiergrube-en.json. Notausschalter ?bt3=0 und ?bt=0 (kein Tor, Beastrium wie vorher). Werkzeug tools/bt-grube.cjs.
(function(root){
'use strict';
var L4=root.L4,U=root.L4U,B=root.L4UBAU,D=root.document;if(!L4||!U||!B||!D||!root.L4BEAST)return;
if(/[?&]bt3?=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var ID='tiergrube',ORT='beastrium-tiergrube',OBEN='beastrium',W=1024,H=640,FY=150,TX0=480,TW=64,MASS=L4.MASS,hs=B.hs,P=B.P,SCHR='"AT3 Text",monospace',TX=null,K=null;
var HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],EISEN=['#3a3a3e','#6a6b71','#a3a5ac'],KREIDE=P.kreide,O='#1a110b',SAND=['#a08a5e','#97815a','#aa9468','#8e7952'],STROH=['#a08c52','#8a7a4a','#b59f60','#6f6138'];
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function ESC(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fuell(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:a})}

// ══════ Lage ══════
var CX=512,CY=424,RX=250,RY=116,HOCH=44,VORN=19;                     // Ring: Mitte, Halbachsen, Wandhöhe hinten (0,85 Figurenhöhen) und vorn
var TORE={a:{x:330,w:112,mx:386},b:{x:582,w:112,mx:638}};            // Wartegitter als Teil der Ringwand, dahinter der Stand
function s0(x){var u=(x-CX)/RX;return Math.sqrt(Math.max(0,1-u*u))}
function yh(x){return Math.round(CY-RY*s0(x))}
function yv(x){return Math.round(CY+RY*s0(x))}
function ring(x){return Math.abs(x-CX)>RX?null:{hinten:yh(x),vorn:yv(x)}}
var PLAETZE={tor:{x:512,y:174},wartenA:{x:386,y:314},wartenB:{x:638,y:314},kampfA:{x:436,y:446},kampfB:{x:588,y:446},matrone:{x:512,y:352},bank:{x:144,y:378,liege:24}};
var BANK={x:66,w:156,fy:374},REGAL={x:604,y:56,w:150,h:60},TAFEL={x:258,y:50,w:160,h:80},EIMER={x:88,fy:184};
var G=B.grundriss({w:W,h:H,seed:133,hallen:[{x:24,y:FY,w:976,h:462}],gaenge:[
 {p:[[512,156],[512,226]],b:62},{p:[[386,308],[392,228],[512,222],[632,228],[638,308]],b:58},{p:[[392,224],[318,212],[250,262],[238,340],[226,398],[130,404]],b:46}]});
var NETZ=(function(){var q=PLAETZE,k=[['tor',q.tor],['m',{x:512,y:222}],['a0',{x:390,y:228}],['b0',{x:634,y:228}],['wartenA',q.wartenA],['wartenB',q.wartenB],['gitterA',{x:392,y:336}],['gitterB',{x:632,y:336}],['kampfA',q.kampfA],['kampfB',q.kampfB],['matrone',q.matrone],['l0',{x:318,y:212}],['l1',{x:250,y:262}],['l2',{x:244,y:396}],['l3',{x:150,y:398}],['bank',q.bank]];
 return{knoten:k.map(function(e){return{id:e[0],x:e[1].x,y:e[1].y}}),kanten:[['tor','m'],['m','a0'],['m','b0'],['a0','wartenA'],['b0','wartenB'],['wartenA','gitterA'],['wartenB','gitterB'],['gitterA','kampfA'],['gitterB','kampfB'],['gitterA','matrone'],['gitterB','matrone'],['kampfA','matrone'],['kampfB','matrone'],['a0','l0'],['m','l0'],['l0','l1'],['l1','l2'],['l2','l3'],['l3','bank']]}})();

// ══════ Boden: Platten, darauf der Sand der Grube, Stroh in den Ständen ══════
function sandMalen(g,x0,y0,w,h){var y,i,a,q,x,yy;if(y0>CY+RY||y0+h<CY-RY)return;
 for(y=Math.max(y0,CY-RY);y<Math.min(y0+h,CY+RY);y++){var hw=Math.round(RX*Math.sqrt(Math.max(0,1-Math.pow((y-CY)/RY,2))));if(hw<=0)continue;R(g,CX-hw,y,2*hw,1,SAND[(y>>1)&1?0:1]);
  var r=Math.abs(y-CY)/RY;if(r>.75)R(g,CX-hw,y,2*hw,1,'rgba(60,40,20,'+((r-.75)*.8).toFixed(2)+')');R(g,CX-hw,y,16,1,'rgba(50,34,18,.22)');R(g,CX+hw-16,y,16,1,'rgba(50,34,18,.22)')}
 function im(k,s,f){a=hs(k,1,s)*6.283;q=Math.sqrt(hs(k,2,s))*(f||.96);x=Math.round(CX+Math.cos(a)*q*RX);yy=Math.round(CY+Math.sin(a)*q*RY);return yy>=y0-12&&yy<=y0+h+12}
 for(i=0;i<5200;i++)if(im(i,201))R(g,x,yy,1+(hs(i,3,201)*3|0),1,hs(i,4,201)<.5?SAND[2]:SAND[3]);
 // Schatten der hinteren Wand
 for(x=CX-RX;x<CX+RX;x+=2){var b=yh(x);for(i=0;i<5;i++)R(g,x,b+i*3,2,3,'rgba(30,18,8,'+(.34-i*.07).toFixed(2)+')')}
 // Harkenspuren im Bogen, in der Mitte zertreten
 for(var k=0;k<9;k++){var f=.36+k*.066;for(i=0;i<300;i++){a=i/300*6.283;if(hs(i>>3,k>>1,211)<.34)continue;x=Math.round(CX+Math.cos(a)*f*RX);yy=Math.round(CY+Math.sin(a)*f*RY);R(g,x,yy,3,1,k%3===2?'rgba(214,194,146,.35)':'rgba(70,50,26,.24)')}}
 for(i=0;i<70;i++)if(im(i,221,.5)){var gr=4+(hs(i,5,221)*6|0);R(g,x-gr,yy,2*gr,2,'rgba(70,50,26,.30)');R(g,x-gr+2,yy+2,2*gr-3,1,'rgba(222,204,156,.35)')}      // Scharrspuren
 for(i=0;i<22;i++){var t=i/22,px=Math.round(400+t*70+(i&1)*5),py=Math.round(352+t*78+(i&1?4:0));R(g,px,py,5,3,'rgba(66,46,24,.5)');R(g,px-1,py-2,1,1,'rgba(66,46,24,.6)');R(g,px+2,py-3,1,1,'rgba(66,46,24,.6)');R(g,px+5,py-2,1,1,'rgba(66,46,24,.6)');   // Tatzen von links
  px=Math.round(626-t*66-(i&1)*7);R(g,px,py,2,4,'rgba(66,46,24,.55)');R(g,px+3,py,2,4,'rgba(66,46,24,.55)')}                                                       // Klauen von rechts
 [[470,470,9],[548,404,6],[604,480,5]].forEach(function(p,j){for(var d=-p[2];d<=p[2];d+=2){var ww=Math.round(p[2]*1.9*Math.sqrt(1-d*d/(p[2]*p[2]))+hs(d,j,231)*4);if(ww>0)R(g,p[0]-ww,Math.round(p[1]+d*.5),2*ww,2,j?'rgba(110,40,26,.35)':'rgba(110,40,26,.45)')}});
 [[540,474],[424,408],[652,430]].forEach(function(p){R(g,p[0],p[1]+2,4,1,'rgba(40,24,10,.4)');R(g,p[0],p[1],3,2,'#e9e0c6');R(g,p[0]+1,p[1]+1,1,1,'#b9ac8c')})}      // Zähne, noch nicht im Eimer
function strohMalen(g,x0,y0,w,h){Object.keys(TORE).forEach(function(k,j){var t=TORE[k],i;if(y0>350||y0+h<230)return;for(i=0;i<330;i++){var x=t.x+6+hs(i,1,240+j)*(t.w-14)|0,y=238+hs(i,2,240+j)*92|0;if(y>yh(x)-3)continue;R(g,x,y,3+(i&3),1,STROH[i&3])}});
 for(var i=0;i<170;i++){var x2=BANK.x-10+hs(i,3,250)*(BANK.w+20)|0,y2=BANK.fy-6+hs(i,4,250)*24|0;if(y2>=y0-2&&y2<y0+h+2)R(g,x2,y2,3+(i&3),1,STROH[i&3])}
 for(i=0;i<260;i++){var a=hs(i,5,251)*6.283,q=1.03+hs(i,6,251)*.13,x3=Math.round(CX+Math.cos(a)*q*RX),y3=Math.round(CY+Math.sin(a)*q*(RY+4));if(y3>=y0-2&&y3<y0+h+2)R(g,x3,y3,2,1,SAND[i&3])}}      // hinausgetretener Sand
function bodenMaler(){var platten=B.bodenMaler(G,{pfuetzen:[[884,560,9],[70,588,7]],licht:[[226,FY+18,44],[446,FY+18,38],[578,FY+18,38],[800,FY+18,44]],stufen:{x:TX0,w:TW,y:FY,n:3},knochen:[[930,470],[300,580]]});
 return function(g,x,y,w,h){platten(g,x,y,w,h);sandMalen(g,x,y,w,h);strohMalen(g,x,y,w,h);if(root.L4LAUFRAD)root.L4LAUFRAD.boden(g,x,y,w,h)}}      // HR6: Spuren und Ziellinie am Laufrad

// ══════ Ringwand ══════ Bretter laufen mit dem Bogen: seitlich werden sie schmaler wie bei einem Fass
function bogen(x){return Math.acos(Math.max(-1,Math.min(1,(x-CX)/RX)))*205}
function brettNr(x){return Math.floor(bogen(x)/10)}
var KRATZER=(function(){var a=[],i;for(i=0;i<46;i++)a.push({x:CX-RX+14+hs(i,1,261)*(2*RX-28),o:5+hs(i,2,261)*20,l:9+hs(i,3,261)*17,s:hs(i,4,261)<.5?-1:1,n:3+(hs(i,5,261)*2|0),t:hs(i,6,261)});
 [[486,3,30,1,4],[532,4,31,-1,4],[508,14,24,1,4]].forEach(function(q){a.push({x:q[0],o:q[1],l:q[2],s:q[3],n:q[4],t:.95})});return a})();   // hinten in der Mitte saß der Bär
function wandHinten(g,x0,x1){var x,i,j;for(x=x0;x<x1;x++){var b=yh(x),n=brettNr(x),kante=brettNr(x-1)!==n,z=hs(n,1,262),ob=Math.round(hs(n,2,262)*5),t=b-HOCH+ob;
  R(g,x,t-3,1,HOCH-ob+4,O);if(kante)continue;R(g,x,t,1,HOCH-ob,['#6d4f2e','#765634','#644828','#7d5d39'][z*4|0]);R(g,x,t-2,1,2,z<.5?'#a98452':'#9a7648');
  if(hs(x,n,263)>.8)R(g,x,t+4+(hs(x,3,263)*18|0),1,9,'rgba(30,16,6,.32)');R(g,x,b-7,1,7,'rgba(24,14,6,.32)');R(g,x,b-3,1,3,'rgba(24,14,6,.35)');
  [14,32].forEach(function(q){R(g,x,b-q,1,4,EISEN[0]);R(g,x,b-q,1,1,EISEN[1])})}
 KRATZER.forEach(function(k,ki){for(j=0;j<k.n;j++)for(i=0;i<k.l;i++){x=Math.round(k.x+j*4+k.s*i*.42);if(x<x0||x>=x1)continue;var y=yh(x)-HOCH+Math.round(k.o+i+j%2);if(y>yh(x)-4)continue;R(g,x,y,1,1,k.t>.9?'#e0c088':'#c49d64');if(x+1<x1)R(g,x+1,y,1,1,'rgba(24,12,4,.55)')}});
 [[466,22],[560,18],[290,20],[738,24]].forEach(function(q,i){if(q[0]<x0||q[0]+10>x1)return;var y=yh(q[0])-q[1];for(var d=0;d<7;d++)R(g,q[0]+(d>4?1:0),y+d,8-Math.abs(d-3),1,'rgba(92,26,18,.5)')})}      // alte Flecken
function wandVorn(g,x0,x1){for(var x=x0;x<x1;x++){var b=yv(x),n=brettNr(x)+500,kante=brettNr(x-1)+500!==n,z=hs(n,1,264),ob=Math.round(hs(n,2,264)*4)+(z>.95?6:0),t=b-VORN+ob;
  R(g,x,t-5,1,VORN-ob+6,O);R(g,x,b+1,1,3,'rgba(0,0,0,.35)');R(g,x,t-4,1,4,z<.5?'#a98452':'#9a7648');R(g,x,t-4,1,1,'#c39d66');if(kante)continue;R(g,x,t,1,VORN-ob,['#5d4326','#664a2b','#543c21'][z*3|0]);
  if(hs(x,n,265)>.84)R(g,x,t+3,1,8,'rgba(20,10,4,.35)');R(g,x,b-9,1,3,EISEN[0]);R(g,x,b-9,1,1,EISEN[1])}
 for(var i=0;i<18;i++){var kx=CX-RX+24+hs(i,1,266)*(2*RX-48)|0;if(kx<x0+1||kx+10>x1)continue;for(var q=0;q<4;q++)R(g,kx+q*3,yv(kx)-VORN-3+(q&1),1,6,'#e0c088')}}      // Krallen griffen über den Rand
function pfosten(g,x,b,h){R(g,x-5,b-h,10,h+2,O);R(g,x-4,b-h+1,8,h,HOLZ[1]);R(g,x-4,b-h+1,2,h,HOLZ[0]);R(g,x-5,b-h-2,10,4,O);R(g,x-4,b-h-1,8,2,HOLZ[3]);R(g,x-4,b-12,8,2,EISEN[1]);R(g,x-7,b,14,3,'rgba(0,0,0,.35)')}
function inTor(x){for(var k in TORE)if(x>=TORE[k].x&&x<TORE[k].x+TORE[k].w)return TORE[k];return null}
function welt(b,fn){return function(g){g.translate(-b.x,-b.y);fn(g)}}
function bild(o,fn){o.male=welt(o,fn);return K.bild(o)}
function streifen(vorn){var x=CX-RX,ende=CX+RX;while(x<ende){var t=vorn?null:inTor(x);if(t){x=t.x+t.w;continue}var x1=Math.min(ende,x+32);if(!vorn)for(var k in TORE)if(x<TORE[k].x&&x1>TORE[k].x)x1=TORE[k].x;
  (function(a,b){var ya=(vorn?yv:yh)(a),yb=(vorn?yv:yh)(b-1),lo=Math.min(ya,yb),hi=Math.max(ya,yb),h=vorn?VORN:HOCH;if(!vorn&&a<CX&&b>CX)lo=yh(CX);if(vorn&&a<CX&&b>CX)hi=yv(CX);
   bild({id:'bt3-ring-'+(vorn?'v':'h')+a,x:a,y:lo-h-6,w:b-a,h:hi-lo+h+11,fy:vorn?hi:Math.round((lo+hi)/2),ebene:'sortiert',fuss:{x:a,y:lo-4,w:b-a,h:hi-lo+6}},function(g){(vorn?wandVorn:wandHinten)(g,a,b)})})(x,x1);x=x1}}
// Wartegitter: Rahmen (Pfosten, Sturz mit Brett) fest, das Gitter ein eigenes Bild, das sich heben lässt
var GH=52,GITTER={};
function torAn(k){var t=TORE[k],x0=t.x,x1=t.x+t.w,ya=yh(x0),yb=yh(x1-1),lo=Math.min(ya,yb),hi=Math.max(ya,yb),fy=yh(t.mx);
 var r={id:'bt3-gitter-'+k,x:x0,y:lo-GH-2,w:t.w,h:hi-lo+GH+6,fy:fy,ebene:'sortiert',fuss:{x:x0,y:fy-3,w:t.w,h:4}};
 GITTER[k]={b:bild(r,function(g){var x,i=0;for(x=x0;x<x1;x++)[4,24,44].forEach(function(q){R(g,x,yh(x)-q,1,3,EISEN[0]);R(g,x,yh(x)-q,1,1,EISEN[1])});
   for(x=x0+7;x<x1-5;x+=8,i++){var krumm=(i===4||i===5)?(i===4?-2:2):0,b=yh(x);R(g,x-1,b-GH,3,GH-18,O);R(g,x,b-GH,1,GH-18,EISEN[2]);R(g,x-1+krumm,b-38,3,15,O);R(g,x+krumm,b-38,1,15,EISEN[2]);R(g,x-1,b-24,3,25,O);R(g,x,b-24,1,24,EISEN[2]);R(g,x,b+1,1,2,EISEN[1])}      // zwei Stäbe auseinandergebogen
   R(g,x0+44,yh(x0+44)-20,1,2,'#e9e0c6');R(g,x0+45,yh(x0+45)-21,2,3,'#e9e0c6')}),y0:r.y,auf:0};
 bild({id:'bt3-torrahmen-'+k,x:x0-13,y:lo-GH-34,w:t.w+26,h:hi-lo+GH+40,fy:fy+.4,ebene:'sortiert',fuss:{x:x0-6,y:fy-3,w:12,h:4}},function(g){var x;
   for(x=x0-4;x<x1+4;x++){var b=yh(Math.max(x0,Math.min(x1-1,x)))-GH-3;R(g,x,b-11,1,12,O);R(g,x,b-10,1,10,HOLZ[1]);R(g,x,b-10,1,2,HOLZ[3])}
   pfosten(g,x0,ya,GH+14);pfosten(g,x1,yb,GH+14);
   var m=t.mx,by=yh(m)-GH-19,tx=TX['gitter.'+k];g.font='8px '+SCHR;var w=Math.ceil(g.measureText(tx).width)+12;R(g,m-(w>>1),by,w,14,O);R(g,m-(w>>1)+1,by+1,w-2,12,'#cbb583');R(g,m-(w>>1)+1,by+1,w-2,1,'#efe0b4');g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2a170c';g.fillText(tx,m,by+7.5);});
 // Seitenwände des Stands: halbhohe Bohlen in die Tiefe, hinten auseinander wie ein Treibgang
 [[x0,ya,-1],[x1,yb,1]].forEach(function(q,j){var o=236,x=q[0]-4,e=q[1]-6,hw=20,s=16;bild({id:'bt3-schranke-'+k+j,x:x-s-4,y:o-hw-6,w:2*s+16,h:e-o+hw+10,fy:e,ebene:'sortiert',fuss:{x:x,y:o,w:8,h:e-o}},function(g){
   function bx(y){return x+Math.round(q[2]*s*(e-y)/(e-o))}for(var y=o;y<=e;y++){R(g,bx(y)-1,y-hw,10,hw+1,O);R(g,bx(y),y-hw+1,8,hw,(y-o)%16<2?HOLZ[2]:HOLZ[1])}
   for(y=o;y<=e;y++){var fuge=(y-o)%16<1;R(g,bx(y)-1,y-hw,10,1,O);R(g,bx(y),y-hw,8,1,fuge?HOLZ[2]:hs(y,j,275)>.8?'#8a6638':HOLZ[3])}
   var h=bx(o);R(g,h-2,o-hw-4,12,hw+6,O);R(g,h-1,o-hw-3,10,hw+4,HOLZ[1]);R(g,h-1,o-hw-3,10,3,HOLZ[3]);R(g,h-1,o-8,10,2,EISEN[1])});
  K.gehkarte.setze({x:x-(q[2]<0?16:4),y:o-4,w:28,h:q[1]-o+4},2)})}
function gitter(k,auf){var q=GITTER[k];if(!q||!K)return false;q.auf=Math.max(0,Math.min(1,+auf||0));q.b.y=q.y0-Math.round(q.auf*(GH-8));K.neuZeichnen();return true}

// ══════ Dinge an der Wand und im Raum ══════
function zeilen(g,zl,x,y,zh,px,c){g.font=px+'px '+SCHR;g.textAlign='center';g.textBaseline='top';g.fillStyle=c;zl.forEach(function(z,i){g.fillText(z,x,y+i*zh)})}
var MG=null;function breite(zl,px){if(!MG)MG=D.createElement('canvas').getContext('2d');MG.font=px+'px '+SCHR;return Math.ceil(Math.max.apply(null,zl.map(function(z){return MG.measureText(z).width})))}
function brett(g,x,y,w,h,s,c){R(g,x+1,y+h,w-2,2,'rgba(0,0,0,.4)');R(g,x,y,w,h,O);R(g,x+1,y+1,w-2,h-2,c||'#735532');R(g,x+1,y+1,w-2,1,'rgba(255,225,170,.25)');for(var k=0;s!=null&&k<w/18;k++)R(g,x+3+hs(k,s,271)*Math.max(1,w-14)|0,y+3+hs(k,s,272)*Math.max(1,h-6)|0,7,1,'rgba(40,22,10,.25)');[[3,3],[w-5,3]].forEach(function(q){R(g,x+q[0],y+q[1],2,2,EISEN[2])})}
function schild(id,cx,y,zl,px,o){o=o||{};var zh=px+2,w=breite(zl,px)+18,h=zl.length*zh+7,x=Math.round(cx-w/2);bild({id:id,x:x,y:y-8,w:w,h:h+11,ebene:o.fy?'sortiert':'hinten',fy:o.fy||FY,flach:!o.fy},function(g){if(!o.fy){R(g,x+8,y-6,1,7,EISEN[1]);R(g,x+w-9,y-6,1,7,EISEN[1])}brett(g,x,y,w,h,null,o.farbe);zeilen(g,zl,x+w/2,y+4,zh,px,o.tinte||'#1c1008')});return{x:x,y:y,w:w,h:h}}
function loeffel(g,x,y,l,r,art){var i;R(g,x-1,y,4,l,O);R(g,x,y,2,l,'#b08a55');R(g,x,y,1,l,'#d0aa70');      // hängt am Stielende, Kelle unten
 for(i=0;i<r*2;i++){var q=(i-r+.5)/r,w=Math.round(r*.78*Math.sqrt(1-q*q))+1;if(art===1&&i>r)w=Math.max(0,w-(i%3)*2);if(w<=0)continue;R(g,x+1-w-1,y+l+i,2*w+2,1,O);R(g,x+1-w,y+l+i,2*w,1,'#b08a55');if(w>2){R(g,x+3-w,y+l+i,2*w-4,1,'#8a6338');R(g,x+1-w,y+l+i,1,1,'#d0aa70')}}
 if(art===2)for(i=0;i<4;i++)R(g,x-1,y+8+i*4,3,1,'#5e4426');if(art===3){R(g,x-2,y+l-9,6,5,'#8d7443');R(g,x-2,y+l-8,6,1,'#c8ad74');R(g,x-2,y+l-6,6,1,'#c8ad74')}}
function regalAn(){var q=REGAL;bild({id:'bt3-regal',x:q.x-2,y:q.y-14,w:q.w+4,h:q.h+34,ebene:'hinten',flach:true},function(g){var x=q.x,y=q.y,i;
  brett(g,x,y,q.w,9,3,'#6a4d2c');brett(g,x,y+q.h-26,q.w,6,4,'#5e4426');
  [[12,26,5,2],[30,28,5,0],[49,31,6,3],[70,33,7,0],[92,36,8,1],[115,38,9,2]].forEach(function(p,j){R(g,x+p[0]-1,y+5,4,3,EISEN[2]);loeffel(g,x+p[0],y+7,p[1],p[2],p[3])});      // je größer die Nase, desto größer der Löffel
  R(g,x+136,y+5,4,3,EISEN[2]);for(i=0;i<34;i+=2)R(g,x+137+(i>>4),y+9+i,1,1,'rgba(216,210,196,.7)');for(i=0;i<16;i++){var a=i/16*6.283;R(g,Math.round(x+138+Math.cos(a)*6),Math.round(y+50+Math.sin(a)*8),1,1,'rgba(216,210,196,.7)')}      // leerer Haken, Umriss in Kreide: der Löffel ist unterwegs
  var t=TX['schild.regal'],w=breite([t],8)+10,sx=x+(q.w-w>>1);R(g,sx,y-12,w,12,O);R(g,sx+1,y-11,w-2,10,'#cbb583');zeilen(g,[t],sx+w/2,y-10,10,8,'#2a170c')})}
function bankAn(){var b=BANK;bild({id:'bt3-bank',x:b.x-4,y:b.fy-44,w:b.w+8,h:50,fy:b.fy,ebene:'sortiert',fuss:{x:b.x,y:b.fy-20,w:b.w,h:20}},function(g){var x=b.x,y=b.fy,i,j;
  R(g,x-2,y-2,b.w+4,6,'rgba(0,0,0,.35)');[6,b.w/2-5,b.w-16].forEach(function(q){R(g,x+q,y-16,11,17,O);R(g,x+q+1,y-15,9,15,HOLZ[1]);R(g,x+q+1,y-15,2,15,HOLZ[0])});
  R(g,x,y-38,b.w,24,O);for(i=0;i<3;i++){R(g,x+1,y-37+i*7,b.w-2,7,['#85623a','#7a5933','#806038'][i]);R(g,x+1,y-37+i*7,b.w-2,1,'#a57f4e')}R(g,x+1,y-16,b.w-2,2,HOLZ[2]);R(g,x,y-16,b.w,5,O);R(g,x+1,y-15,b.w-2,3,HOLZ[0]);
  // drei Decken: gestreift, geflickt, eine zusammengelegt
  function decke(dx,w,F,s){for(j=0;j<w;j++){var un=y-9+Math.round(Math.sin(j*.3+s)*1.5)+(hs(j>>1,s,281)*3|0),ob=y-40+Math.round(Math.sin(j*.11+s));R(g,x+dx+j,ob-1,1,un-ob+2,O);if(j&&j<w-1){R(g,x+dx+j,ob,1,un-ob,F[0]);R(g,x+dx+j,ob,1,2,F[2]);if(F[3])[5,13,22].forEach(function(q){R(g,x+dx+j,ob+q,1,3,F[1])});if(j%11===9)R(g,x+dx+j,ob+3,1,un-ob-3,'rgba(0,0,0,.16)');R(g,x+dx+j,y-17,1,un-y+17,'rgba(0,0,0,.2)');if(j%3===1)R(g,x+dx+j,un,1,2,F[1])}}}
  decke(8,54,['#7a3428','#c2a468','#a04c3a',1],1);decke(66,46,['#4a6358','#33473e','#69877a',0],4);
  [[72,-34,12,9,'#a07c48'],[92,-27,11,10,'#7a3428'],[79,-20,9,7,'#8a8070']].forEach(function(q){R(g,x+q[0],y+q[1],q[2],q[3],q[4]);for(i=0;i<q[2];i+=3){R(g,x+q[0]+i,y+q[1]-1,1,2,'#e8dcb8');R(g,x+q[0]+i,y+q[1]+q[3]-1,1,2,'#e8dcb8')}});
  for(i=0;i<3;i++){R(g,x+118,y-43+i*5,30,6,O);R(g,x+119,y-42+i*5,28,4,['#b8a988','#a99a78','#9c8c6a'][i]);R(g,x+119,y-42+i*5,28,1,'#d8cbaa')}R(g,x+126,y-38,7,3,'rgba(110,40,26,.55)')});
 K.gehkarte.setze({x:b.x-8,y:b.fy-28,w:b.w+16,h:26},2);
 var zl=TX['schild.bank'],w=breite(zl,9)+14,px=b.x+b.w-24,un=b.fy-20;bild({id:'bt3-bankschild',x:px-(w>>1)-1,y:un-66,w:w+2,h:70,fy:un,ebene:'sortiert',fuss:{x:px-4,y:un-4,w:8,h:5}},function(g){R(g,px-2,un-40,5,41,O);R(g,px-1,un-40,3,40,HOLZ[0]);brett(g,px-(w>>1),un-65,w,29,null);zeilen(g,zl,px,un-61,11,9,'#1c1008')})}      // steht hinter der Bank
function eimerAn(){var x=EIMER.x,y=EIMER.fy;bild({id:'bt3-eimer',x:x-20,y:y-34,w:40,h:38,fy:y,ebene:'sortiert',fuss:{x:x-13,y:y-10,w:26,h:10}},function(g){var i,j;R(g,x-16,y-2,33,5,'rgba(0,0,0,.4)');
  for(i=0;i<24;i++){var a=15-(i*.13|0);R(g,x-a,y-24+i,2*a,1,O);R(g,x-a+1,y-24+i,2*a-2,1,i%24===5||i===18?EISEN[1]:HOLZ[0])}for(j=-10;j<12;j+=6)R(g,x+j,y-22,1,20,'rgba(30,16,8,.5)');R(g,x-12,y-22,2,19,HOLZ[3]);
  R(g,x-14,y-27,28,5,O);for(i=0;i<34;i++){var tx=x-13+hs(i,1,291)*24|0,ty=y-31+hs(i,2,291)*7+Math.abs(tx-x)*.25|0,l=hs(i,3,291)<.3?5:3;R(g,tx,ty,2,l,'#e9e0c6');R(g,tx+2,ty,1,l,'#8d8264');if(l>4)R(g,tx,ty+l,1,1,'#e9e0c6')}
  for(i=0;i<30;i++){var w=i/29*3.14;R(g,Math.round(x-Math.cos(w)*16),Math.round(y-20+Math.sin(w)*11),1,1,EISEN[2])}
  [[-19,-1],[17,1],[14,-4]].forEach(function(q){R(g,x+q[0],y+q[1],2,3,'#e9e0c6')})});K.gehkarte.setze({x:x-24,y:y-14,w:48,h:18},2)}
function tageAn(){var x=846,y=52,w=106,h=62,zl=TX['schild.tage'];bild({id:'bt3-tage',x:x,y:y-8,w:w,h:h+12,ebene:'hinten',flach:true},function(g){R(g,x+12,y-6,1,7,EISEN[1]);R(g,x+w-13,y-6,1,7,EISEN[1]);brett(g,x,y,w,h,null);zeilen(g,zl,x+w/2,y+5,11,9,'#1c1008');
  R(g,x+w/2-24,y+30,48,26,O);R(g,x+w/2-23,y+31,46,24,'#27302b');R(g,x+w/2-1,y+31,1,24,'rgba(216,210,196,.35)');g.font='22px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle=KREIDE;g.fillText('0',x+w/2+11,y+44);R(g,x+w/2-13,y+34,2,2,EISEN[2])});return{x:x,y:y,w:w,h:h}}

// ══════ Kreidetafel: Paare des Tages ══════
var PAARE=[],PROBE=null,STAND='';
function nameVon(p,id){return String(p.namen&&p.namen[id===p.a?0:1]||TX['tafel.unbekannt'])}
function sieger(p){var s=p.st===3&&!p.aus&&p.erg?p.erg.sieger:null;return s===0?p.a:s===1?p.b:null}
function kuerze(g,t,mx){if(g.measureText(t).width<=mx)return t;while(t.length>1&&g.measureText(t+'.').width>mx)t=t.slice(0,-1);return t.trim()+'.'}
function tafelAn(){var q=TAFEL,L=PAARE;bild({id:'bt3-tafel',x:q.x,y:q.y-8,w:q.w,h:q.h+14,ebene:'hinten',flach:true},function(g){var x=q.x,y=q.y,i;R(g,x+16,y-7,1,8,EISEN[1]);R(g,x+q.w-17,y-7,1,8,EISEN[1]);R(g,x+2,y+q.h,q.w-4,3,'rgba(0,0,0,.4)');
  R(g,x,y,q.w,q.h,O);R(g,x+1,y+1,q.w-2,q.h-2,HOLZ[0]);R(g,x+1,y+1,q.w-2,1,HOLZ[3]);R(g,x+4,y+4,q.w-8,q.h-8,'#242c28');for(i=0;i<26;i++)R(g,x+8+hs(i,1,295)*(q.w-40)|0,y+8+hs(i,2,295)*(q.h-18)|0,14+hs(i,3,295)*12|0,1,'rgba(216,210,196,.06)');
  zeilen(g,[TX['tafel.titel']],x+q.w/2,y+6,10,9,'#efe8d6');R(g,x+14,y+17,q.w-28,1,'rgba(216,210,196,.55)');
  if(!L.length)zeilen(g,TX['tafel.leer'],x+q.w/2,y+31,14,10,KREIDE);
  else{var n=L.length>5?4:L.length;g.font='9px '+SCHR;g.textBaseline='top';for(i=0;i<n;i++){var p=L[i],yy=y+21+i*11,s=sieger(p),mx=62;[[p.a,x+8,'left'],[p.b,x+q.w-8,'right']].forEach(function(e){g.textAlign=e[2];g.fillStyle=p.st===3&&s!=null&&s!==e[0]?'rgba(216,210,196,.5)':KREIDE;var t=kuerze(g,nameVon(p,e[0]),mx),w=g.measureText(t).width;g.fillText(t,e[1],yy);if(s===e[0])R(g,e[2]==='left'?e[1]:e[1]-w,yy+10,w,1,'#e8c860')});
     var m=x+q.w/2;if(p.aus)R(g,x+8,yy+5,q.w-16,1,'rgba(216,210,196,.8)');else if(p.st===2){R(g,m-3,yy+2,2,2,'#e8c860');R(g,m+2,yy+5,2,2,'#e8c860');R(g,m-1,yy+3,3,3,'#e8c860')}else if(p.st===3){R(g,m-3,yy+5,2,2,KREIDE);R(g,m-1,yy+7,2,1,KREIDE);R(g,m+1,yy+4,1,3,KREIDE);R(g,m+2,yy+2,1,2,KREIDE)}else R(g,m-3,yy+5,7,1,p.st===1?'#e8c860':KREIDE)}
    if(L.length>n)zeilen(g,[fuell(TX['tafel.mehr'],{n:L.length-n})],x+q.w/2,y+66,10,8,'rgba(216,210,196,.75)')}
  R(g,x+q.w-30,y+q.h-4,9,3,'#efe8d6');R(g,x+12,y+q.h-5,14,4,'#8a7a5a')});K.neuZeichnen()}
function spielKern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.tiertraining?k:null}
function setzePaare(d){var L=d&&Array.isArray(d.paare)?d.paare:[],s=JSON.stringify(L.map(function(p){return[p.a,p.b,p.namen,p.st,p.aus,p.erg&&p.erg.sieger]}));PAARE=L;if(s===STAND)return;STAND=s;if(K){tafelAn();if(offeneKarte()==='bt3-tafel')tafelKarte()}}
function holen(){if(PROBE){setzePaare(PROBE);return Promise.resolve()}var k=spielKern();if(!k)return Promise.resolve();return Promise.resolve(k.tiertraining()).then(function(d){if(K)setzePaare(d)}).catch(function(){})}
function kartEl(){return D.querySelector('#ludus4 .l4u .l4karte')}
function offeneKarte(){var k=kartEl();return k&&!k.hidden?k.dataset.id:null}
function tafelKarte(){var k=kartEl();if(!k)return;var h='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(TX['tafel.name'])+'</b><br><span class="leise">'+ESC(TX['tafel.sub'])+'</span><br>';
 if(!PAARE.length)h+=ESC(TX['tafel.keine']);PAARE.forEach(function(p){var s=sieger(p);h+='· '+ESC(fuell(TX['tafel.gegen'],{a:nameVon(p,p.a),b:nameVon(p,p.b)}))+' <span class="leise">'+ESC(p.aus?TX['tafel.aus']:p.st===3?(s!=null?fuell(TX['tafel.sieg'],{name:nameVon(p,s)}):TX['tafel.remis']):TX['tafel.st'][p.st|0])+'</span><br>'});
 k.className='l4karte';k.innerHTML=h;k.hidden=false;k.dataset.id='bt3-tafel'}

// ══════ Tor im Beastrium (Ende des unteren Gangs, dritte Nischenspalte der Gruft) ══════
var TOR={x:922,y:694,w:74,h:97,mitte:959,fy:791.5};
function torMalen(g){var x=TOR.x,b=791,m=TOR.mitte,i,y,hw=25,sch=b-74,k;
 function halb(y){return y<sch+hw?Math.round(hw*Math.sqrt(Math.max(0,1-Math.pow((sch+hw-y)/hw,2)))):hw}
 for(y=695,i=0;y<774;y+=11,i++)for(k=926-(i&1)*8;k<993;k+=17){var l=Math.max(926,k),rr=Math.min(993,k+17);if(rr<=l)continue;R(g,l,y,rr-l,11,P.wfuge);R(g,l+1,y+1,rr-l-1,9,P.wand[hs(i,k,297)*5|0]);R(g,l+1,y+1,rr-l-1,1,'rgba(255,235,200,.08)')}      // Mauer statt der dritten Nischenspalte
 for(y=sch-6;y<b;y++){var r=y<sch+hw?Math.round((hw+7)*Math.sqrt(Math.max(0,1-Math.pow((sch+hw-y)/(hw+7),2)))):hw+7;R(g,m-r,y,2*r,1,'#2c2520')}
 for(i=0;i<=12;i++){var a=Math.PI*i/12,vx=Math.round(m-Math.cos(a)*(hw+3)),vy=Math.round(sch+hw-Math.sin(a)*(hw+3));R(g,vx-3,vy-3,6,6,i%2?'#716253':'#7f6f5e');R(g,vx-3,vy-3,6,1,'#94836f')}
 for(y=sch+hw+2;y<b-2;y+=9){[m-hw-6,m+hw].forEach(function(q,j){R(g,q,y,6,8,(y>>3)+j&1?'#716253':'#7f6f5e');R(g,q,y,6,1,'#94836f')})}
 for(y=sch;y<b;y++){var h=halb(y);if(h>0)R(g,m-h,y,2*h,1,'#0a0705')}
 for(k=0;k<8;k++){var u=1-k/8,yy=b-6-k*5;R(g,m-hw+k,yy,2*hw-2*k,5,'rgb('+Math.round(22+74*u)+','+Math.round(17+60*u)+','+Math.round(13+46*u)+')');R(g,m-hw+k,yy+4,2*hw-2*k,1,'rgba(0,0,0,.5)')}      // Stufen hinab
 for(k=0;k<5;k++)R(g,m-10+k*2,sch+20+k*2,20-k*4,3,'rgba(255,180,90,.12)');
 [-1,1].forEach(function(s){for(i=0;i<9;i++){var px=s<0?m-hw+i:m+hw-1-i;for(y=sch+4;y<b-1;y++)if(Math.abs(px+.5-m)<halb(y))R(g,px,y,1,1,i===8?O:i%4===3?HOLZ[2]:HOLZ[0])}
  [22,52].forEach(function(q){R(g,s<0?m-hw:m+hw-9,sch+q,9,3,EISEN[1])});for(i=0;i<3;i++)for(k=0;k<9;k++)R(g,(s<0?m-hw+1:m+hw-8)+i*2+(k>>2),sch+32+k+i,1,1,'#d8b47a')});      // offene Flügel, innen zerkratzt
 var t=TX['tor.brett'],w=Math.min(TOR.w,breite([t],8)+8),bx=m-(w>>1);R(g,bx,y=TOR.y,w,13,O);R(g,bx+1,y+1,w-2,11,'#cbb583');R(g,bx+1,y+1,w-2,1,'#efe0b4');g.font='8px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2a170c';g.fillText(t,m,y+7,w-4)}
function tor(Kb){if(!TX||!U.karteVon(ORT))return false;Kb.bild({id:'bt3-tor-bild',x:TOR.x,y:TOR.y,w:TOR.w,h:TOR.h,fy:TOR.fy,ebene:'sortiert',fuss:{x:TOR.x,y:787,w:10,h:4},male:function(g){g.translate(-TOR.x,-TOR.y);torMalen(g)}});
 Kb.ort({id:'bt3-tor',name:TX['tor.name'],sub:TX['tor.sub'],sign:TX['schild.haupt'].join(' '),rect:{x:TOR.x,y:TOR.y,w:TOR.w,h:TOR.h+6},tuer:{x:TOR.mitte,y:812},anker:{x:TOR.mitte,y:TOR.y-6},platzhalter:false});
 var N=root.L4BEAST.NETZ;Kb.gehkarte.setze({x:TOR.mitte-16,y:780,w:32,h:36},1);Kb.wegnetz({knoten:N.knoten.concat([{id:'bt3-tor',x:TOR.mitte,y:812}]),kanten:N.kanten.concat([['c3','bt3-tor']])});return true}
var OBENFOKUS=null;
function hinab(){return U.oeffne(ID)}
function hinauf(){var d=U.karteVon(OBEN);if(!d)return U.zu();if(!OBENFOKUS)OBENFOKUS={f:d.fokus};d.fokus={x:TOR.mitte-60,y:790};return U.oeffne(OBEN)}
function torKarte(){var k=kartEl();if(!k)return;k.className='l4karte';k.innerHTML='<button class="l4zu" aria-label="Close">×</button><b>'+ESC(TX['tor.name'])+'</b><br><span class="leise">'+ESC(TX['tor.sub'])+'</span><p class="l4schild">“'+ESC(TX['schild.haupt'].join(' '))+'”</p><p><button class="knopf klein" data-bt3="hinab">'+ESC(TX['tor.knopf'])+'</button></p>';
 k.hidden=false;k.dataset.id='bt3-tor';k.querySelector('[data-bt3]').onclick=function(e){e.stopPropagation();hinab()}}
root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{};if(!TX)return;if(d.karte===OBEN&&d.id==='bt3-tor'){e.preventDefault();torKarte()}else if(d.karte===ID&&K){if(d.id==='bt3-treppe'){e.preventDefault();hinauf()}else if(d.id==='bt3-tafel'){e.preventDefault();tafelKarte()}}});
root.addEventListener('ludus4u:auf',function(e){var id=e.detail&&e.detail.id;if(id!==ID)frei();if(id===OBEN&&OBENFOKUS){U.karteVon(OBEN).fokus=OBENFOKUS.f;OBENFOKUS=null}
 if(id===ID){var h=D.querySelector('#ludus4 .l4u .l4u-hoch');if(h){h.textContent='▲ '+TX.hoch;h.setAttribute('aria-label',TX['hoch.aria']);h.onclick=hinauf}}});
root.addEventListener('ludus4u:zu',frei);
root.addEventListener('at3:tiertraining',function(e){if(!K)return;if(e.detail&&!PROBE)setzePaare(e.detail);else holen()});

// ══════ Anmelden ══════
var AN={};
function frei(){K=null;GITTER={};PAARE=[];STAND=''}
function rufe(id){try{AN[id](K)}catch(e){if(root.console)console.warn('BT3 '+id+':',e)}}
function anmelden(id,fn){AN[id]=fn;if(K)rufe(id);return true}
function sperren(){var x,y;for(x=CX-RX;x<=CX+RX;x+=4){if(!inTor(x))K.gehkarte.setze({x:x-8,y:yh(x)-10,w:16,h:20},2);K.gehkarte.setze({x:x-8,y:yv(x)-12,w:16,h:20},2)}
 for(y=CY-50;y<CY+52;y+=8)[CX-RX-6,CX+RX-10].forEach(function(q){K.gehkarte.setze({x:q,y:y,w:18,h:8},2)});
 for(var k in TORE)K.gehkarte.setze({x:TORE[k].x+22,y:TORE[k].x<CX?302:302,w:TORE[k].w-44,h:50},1)}
function aufbau(k){K=k;STAND='';B.gehkarte(K,G,[{x:TX0+18,y:FY-58,w:28,h:66}]);K.wegnetz(NETZ);sperren();
 B.gewoelbe(K,{id:'bt3-wand',x:24,w:976,fy:FY,seed:57,treppe:{x:TX0,w:TW,hoehe:Math.round(MASS*1.55),stufen:9},fackeln:[226,446,578,800],loecher:[44,980]});
 tafelAn();regalAn();var o=TX.orte,sl=schild('bt3-schlucken',152,58,TX['schild.schlucken'],11,{farbe:'#dfe0cf',tinte:'#8e1f18'}),tg=tageAn();
 schild('bt3-haupt',512,28,TX['schild.haupt'],10,{fy:FY+.6,farbe:'#cbb583'});schild('bt3-fund',EIMER.x-6,108,TX['schild.fund'],9);
 streifen(false);streifen(true);
 [[CX-RX,HOCH+8],[CX+RX,HOCH+8]].forEach(function(q,i){bild({id:'bt3-pfosten-'+i,x:q[0]-8,y:CY-q[1]-3,w:16,h:q[1]+7,fy:CY+2,ebene:'sortiert',fuss:{x:q[0]-5,y:CY-4,w:10,h:6}},function(g){pfosten(g,q[0],CY,q[1])})});
 torAn('a');torAn('b');bankAn();eimerAn();B.ratte(K,{id:'bt3-ratte',x0:640,x1:980,fy:FY+1,seed:6,periode:19});
 function ort(id,t,r,f){K.ort({id:'bt3-'+id,name:t.name,sub:t.sub,sign:t.sign,rect:r,flach:f,platzhalter:false,tuer:{x:r.x+r.w/2,y:r.y+r.h+6}})}
 ort('treppe',{name:TX.treppe,sub:TX['treppe.sub']},{x:TX0-6,y:FY-86,w:TW+12,h:98});ort('tafel',{name:TX['tafel.name'],sub:TX['tafel.sub']},{x:TAFEL.x,y:TAFEL.y,w:TAFEL.w,h:TAFEL.h});ort('regal',o.regal,{x:REGAL.x,y:REGAL.y-12,w:REGAL.w,h:REGAL.h+26});
 ort('schlucken',o.schlucken,sl);ort('tage',o.tage,tg);ort('eimer',o.eimer,{x:EIMER.x-36,y:104,w:66,h:84});ort('bank',o.bank,{x:BANK.x,y:BANK.fy-86,w:BANK.w+6,h:92});
 ['a','b'].forEach(function(q){var t=TORE[q];ort('stand-'+q,o[q==='a'?'gitterA':'gitterB'],{x:t.x,y:246,w:t.w,h:94})});
 K.ort({id:'bt3-grube',name:o.grube.name,sub:o.grube.sub,flach:true,platzhalter:false,poly:[[270,424],[300,360],[380,320],[512,300],[644,320],[724,360],[754,424],[724,488],[644,530],[512,544],[380,530],[300,488]],tuer:{x:512,y:556}});
 holen();for(var id in AN)rufe(id)}

root.L4TIERGRUBE={PLAETZE:PLAETZE,NETZ:NETZ,TOR:TOR,G:G,ring:ring,weg:function(von,nach){return K?K.weg(von,nach):null},anmelden:anmelden,abmelden:function(id){delete AN[id]},gitter:gitter,tor:tor,hinab:hinab,hinauf:hinauf,
 offen:function(){return U.offen()===ID},instanz:function(){return U.offen()===ID?K:null},paare:function(){return PAARE},
 probe:function(o){PROBE=o||null;if(K)holen()},      // für Werkzeuge: {paare:[{nr,a,b,namen:[…],st,erg,aus}]} wie BT2
 bereit:root.fetch(BASIS+'../../sprache/unten-tiergrube-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error('unten-tiergrube-en.json '+r.status);return r.json()}).then(function(t){TX=t;
  U.karte({id:ID,ort:ORT,name:t.karte,sign:t.spruch,w:W,h:H,zoom:.9,fokus:{x:CX,y:330},treppe:null,boden:bodenMaler(),anmelden:aufbau})}).catch(function(e){if(root.console)console.warn('BT3:',e)})};
// HR6: das Laufrad meldet sich über anmelden() selbst an
if(!root.L4LAUFRAD&&!/[?&]hr6?=0(?![0-9])/.test(root.location&&root.location.search||'')){var lr=D.createElement('script');lr.src=BASIS+'laufrad.js'+(V?'?v='+V:'');lr.onerror=function(){lr.remove();if(root.console)console.warn('HR6: laufrad.js')};D.head.appendChild(lr)}
})(typeof self!=='undefined'?self:this);
