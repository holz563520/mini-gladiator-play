// WAS DIE DATEI TUT: Die Lagerhalle „The Stockpile“ unter dem Warehouse (LAGERHALLE_FAHRPLAN.md, Schritt LH4): self.L4LAGERHALLE. Karte 'lagerhalle' am Ort warehouse, 46 × 32 Felder, neun Räume: Eingang und acht Gewölbe mit festen Plätzen für alle 207 Waren.
// · Zeigt nur den echten Bestand: kern.lagerhalle({was:'uebersicht'}) aus LH1, gefragt beim Antippen des Warehouse, beim Hinabgehen und nach jeder Meldung at3:lager, solange die Karte offen ist. daten(u) malt nur Bretter, Haufen und Tafeln neu, die sich ändern.
// · Regale malt lager-regale.js (je Brett ein Bild), Wahrzeichen, Haufen und Schilder lager-haufen.js. Hier: Grundriss, Wände, Eingang (Tafel IN STOCK, Klappe zum Stand, Pult mit zwei Büchern, Lastkran mit der Kiste von oben), Antippen, Kamera, Wegnetz und Sperrflächen.
// · Drei Stellen, unten beschriftet: STELLE SEITEN (LH7, L4LAGERSEITE, lädt ludus/lagerseite.js), STELLE TAFEL (LH8, L4STOCK), STELLE LEBEN (LH9, L4LAGERLEBEN, lädt lager-leben.js; ohne sie steht Modius am Pult).
// · Leistung: je Bild nur drawImage und kleine Rechtecke; Wandstücke hinter den Regalen werden abgeschnitten, Vorlagen nach jedem Brett freigegeben, beim Hinaufgehen alles. probe({st, sorten}) nur zum Messen.
// Notausschalter ?lh=0 (einzeln ?lh4=0, auch ?lh1=0): kein Abgang, das Warehouse bleibt wie vorher. Texte sprache/unten-lager-en.json. Werkzeug tools/lh4-halle.cjs, Test tests/at3-lh4.cjs.
(function(root){
'use strict';
var L4=root.L4,L4U=root.L4U,U=root.L4UBAU,D=root.document,WZ=root.L4MARKT&&root.L4MARKT.werk,Q=root.L4LAGERREGAL,HF=root.L4LAGERHAUFEN;if(!L4||!L4U||!U||!WZ||!Q||!HF)return;
if(/[?&](lh|lh1|lh4)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
var R=WZ.R,al=WZ.al,oval=WZ.oval,linie=WZ.linie,shade=WZ.shade,hs=WZ.hs,O=WZ.O,kl=root.L4MARKT.klein,kb=root.L4MARKT.kleinB,S=Math.sin,holz=HF.holz;
var KW=1472,KH=1024,HO=109,NAH=2,TX=null,DAT=null,K=null,DATEN=null,PROBE=null,TIPP={x:0,y:0},LEISE=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches),M={fragen:0,neu:0};
var ORT={stairs:[24,144],cellar:[504,144],granary:[984,144],larder:[24,480],cloth:[504,480],metal:[984,480],yard:[24,816],curio:[504,816],bites:[984,816]},IDS=Object.keys(ORT),GEW=IDS.slice(1),UEBER={larder:'stairs',yard:'larder'},EX=24,EY=144;
function zahl(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,',')}
function T(k){return TX&&TX[k]!=null?TX[k]:''}
function masse(id){var x0=ORT[id][0],fy=ORT[id][1],li=!!UEBER[id];return{x0:x0,fy:fy,li:li,xs:x0+(li?96:24),bw:li?346:418,n:li?8:9,vx:x0+(li?84:22),vdx:li?37:42,cx:x0+(li?268:232)}}

// ══════ Grundriss, Wege ══════
var BX=68,GANG=92,LAEUFE=[EY,480,816].map(function(y){return{p:y===EY?[[60,y+GANG],[200,y+GANG+14],[478,y+GANG+34],[736,y+GANG+4],[1420,y+GANG]]:[[60,y+GANG],[736,y+GANG+4],[1420,y+GANG]],b:62}});
LAEUFE.push({p:[[148,EY+12],[148,EY+GANG]],b:60},{p:[[BX,EY+GANG],[BX,480+GANG]],b:56},{p:[[BX,480+GANG],[BX,816+GANG]],b:56});
var G=U.grundriss({w:KW,h:KH,seed:41,hallen:IDS.map(function(id){return{x:ORT[id][0],y:ORT[id][1],w:464,h:192,wand:ORT[id][1]<200?1:0}}),gaenge:LAEUFE});
var NETZ={knoten:[{id:'treppe',x:148,y:EY+22}],kanten:[['treppe','m-stairs']]};
[EY,480,816].forEach(function(fy){var vor=null,y=fy+GANG;function kn(id,x){NETZ.knoten.push({id:id,x:x,y:y+(NETZ.knoten.length&1?2:-2)});if(vor)NETZ.kanten.push([vor,id]);vor=id}
 IDS.filter(function(id){return ORT[id][1]===fy}).forEach(function(id,i){var x0=ORT[id][0];if(!i)kn('v-'+id,BX);kn('m-'+id,i?x0+232:id==='stairs'?148:x0+268);if(id==='stairs'){kn('w-stairs',214);NETZ.knoten[NETZ.knoten.length-1].y=y+36}kn('r-'+id,id==='stairs'?492:x0+444);if(id==='stairs')NETZ.knoten[NETZ.knoten.length-1].y=y+36})});
Object.keys(UEBER).forEach(function(id){NETZ.knoten.push({id:'b-'+id,x:BX,y:ORT[id][1]+18});NETZ.kanten.push(['v-'+UEBER[id],'b-'+id],['b-'+id,'v-'+id])});

// ══════ Eingang: Tafel, Klappe, Pult, Kran, Ecke ══════
function ganzeStufe(){var u=DATEN;if(!u||!u.sorten)return 0;var s=0;GEW.forEach(function(id){s+=u.gew[id].stufe});return Math.max(1,Math.min(3,Math.round(s/8)))}
function tafelMalen(g){var x=214,y=48,i,u=DATEN;[[-52],[52]].forEach(function(q){for(i=0;i<6;i++)R(g,x+66+q[0]-(i&1),y-12+i*2,2+(i&1),2,i&1?'#8d8a80':'#5a574f')});holz(g,x,y,132,78,'#8a6236',5);R(g,x+4,y+4,124,70,O);R(g,x+5,y+5,122,68,'#24312b');
 for(i=0;i<90;i++)R(g,x+6+hs(i)*116,y+6+hs(i*3)*64,2+hs(i*5)*5,1,'rgba(214,230,216,.06)');al(g,.12,function(){oval(g,x+92,y+48,24,10,'#dfe8dc')});[[0,0],[126,0],[0,72],[126,72]].forEach(function(q){R(g,x+1+q[0],y+1+q[1],4,4,'#5a574f');R(g,x+2+q[0],y+2+q[1],1,1,'#c9c4b4')});
 HF.gross(g,T('tafel').titel||'',x+66,y+10,2,'#f0ead6');R(g,x+24,y+22,84,1,'#a8b0a4');
 var z=T('tafel');[[z.sorten,u?u.sorten+' OF 207':'?','#f2cf5a'],[z.stueck,u?zahl(u.stueck):'?','#f2cf5a'],[z.wert,u?zahl(u.wert)+' GOLD':'?','#f2cf5a'],[z.modius,z.modiusW,'#f08a78']].forEach(function(q,j){kl(g,q[0]||'',x+11,y+28+j*11,'#c4ccbc','left');kl(g,q[1]||'',x+122-kb(q[1]||''),y+28+j*11,q[2],'left');for(var k=x+14+kb(q[0]||'');k<x+118-kb(q[1]||'');k+=4)R(g,k,y+32+j*11,1,1,'#5f6f64')});
 R(g,x+20,y+77,26,4,O);R(g,x+21,y+77,24,2,'#b98a52');R(g,x+24,y+75,8,2,'#f4f0e2');R(g,x+35,y+75,5,2,'#e8a0a0')}
function klappeMalen(g){var x=386,y=62,i;R(g,x-5,y-5,74,88,O);HF.fleck(g,x-4,y-4,72,86,'#6e6254',3,.24);R(g,x-1,y-1,66,84,O);for(i=0;i<8;i++){Q.planke(g,x+i*8,y,7,81,['#8a5e36','#7a5230','#966a40'][i%3],i*7+2);R(g,x+i*8+7,y,1,81,'#2a180c')}
 [12,58].forEach(function(q){R(g,x,y+q,64,6,O);R(g,x,y+q+1,60,4,'#4b4843');R(g,x,y+q+1,60,1,'#98938a');for(i=0;i<5;i++)R(g,x+4+i*13,y+q+2,2,2,'#c9c4b4')});R(g,x+27,y+30,12,15,O);R(g,x+28,y+31,10,13,'#d8a93c');R(g,x+28,y+31,10,1,'#fff0a8');R(g,x+32,y+35,2,6,O);R(g,x+31,y+35,4,3,O);
 // Schleifspuren, Fingerkratzer: Hier ging es nicht freiwillig hinaus
 [[9,48],[12,49],[15,48],[50,44],[53,45]].forEach(function(q){linie(g,x+q[0],y+q[1],x+q[0]-2,y+q[1]+13,'#c9a070',1)});
 var a=T('klappe').schild||[],w=Math.max(kb(a[0]||''),kb(a[1]||''))+14;holz(g,x+32-w/2,y-27,w,19,'#6d4526',8);kl(g,a[0]||'',x+32,y-24,'#f7e4b2');kl(g,a[1]||'',x+32,y-16,'#e8bd52');[-w/2+3,w/2-5].forEach(function(q){R(g,x+32+q,y-19,2,2,'#c9b06a')})}
var PX=274,PB=228;
function pultMalen(g){var i,x=PX,b=PB,st=ganzeStufe();HF.schatten(g,x,b,62);holz(g,x-54,b-31,108,31,'#6a4527',3);for(i=0;i<9;i++){Q.planke(g,x-54+i*12,b-30,11,29,['#7a5230','#8a5e36','#6d4828'][i%3],i*5+2);R(g,x-43+i*12,b-30,1,29,'#2a180c')}R(g,x-54,b-4,108,2,'#4b4843');
 holz(g,x-60,b-38,120,7,'#a87448',9);R(g,x-60,b-38,120,1,'#e0b070');[[-60,3],[44,5]].forEach(function(q){R(g,x+q[0]+q[1],b-33,9,1,'#6d4828')});
 // zwei Bücher: OURS dünn, MINE wird mit jeder Stufe dicker
 [[-46,'#8a2a30',4,T('pult').ours],[-22,'#3f5f7a',5+st*3,T('pult').mine]].forEach(function(q){R(g,x+q[0]-1,b-38-q[2]-1,22,q[2]+2,O);R(g,x+q[0],b-38-q[2],20,q[2],q[1]);for(i=1;i<q[2]-1;i+=2)R(g,x+q[0]+2,b-38-q[2]+i,18,1,'#efe2b8');R(g,x+q[0],b-38-q[2],20,1,shade(q[1],1.6))});
 HF.pergament(g,x-36,b-24,[T('pult').ours||'']);HF.pergament(g,x-12,b-24,[T('pult').mine||''],0);
 // Kerze, Tintenfass mit Wurst
 R(g,x+3,b-46,5,8,O);R(g,x+4,b-45,3,7,'#efe2b8');R(g,x+2,b-40,7,2,'#efe2b8');R(g,x+12,b-43,7,5,O);R(g,x+13,b-42,5,3,'#2f4a6a');linie(g,x+16,b-43,x+21,b-51,O,4);linie(g,x+17,b-43,x+21,b-50,'#a8503a',2);R(g,x+21,b-51,1,1,'#f0a888');
 // Ständer der Waage (die Schalen leben), am Pult: Preisliste
 R(g,x+38,b-68,4,30,O);R(g,x+39,b-67,2,29,'#d8a93c');R(g,x+39,b-67,1,29,'#fff0a8');R(g,x+33,b-40,14,3,O);R(g,x+34,b-39,12,1,'#d8a93c');HF.pergament(g,x+34,b-26,T('pult').schild||[])}
function waageMalen(g,t){var st=ganzeStufe(),a=(st?.16:-.1)+S(t*1.1)*.05,x=PX+40,y=PB-67,dx=Math.cos(a)*18,dy=S(a)*18;linie(g,x-dx,y-dy,x+dx,y+dy,O,3);linie(g,x-dx,y-dy,x+dx,y+dy,'#e8c04e',1);R(g,x-1,y-3,3,3,'#e8c04e');
 [-1,1].forEach(function(q){var px=Math.round(x+q*dx),py=Math.round(y+q*dy);linie(g,px,py,px-6,py+12,'#a8a294',1);linie(g,px,py,px+6,py+12,'#a8a294',1);R(g,px-8,py+12,17,3,O);R(g,px-7,py+12,15,1,'#e8c04e');if(q>0&&st){R(g,px-4,py+7,8,6,O);R(g,px-3,py+8,6,4,'#c9b06a');R(g,px-3,py+8,6,1,'#fff0b0')}else if(q<0){R(g,px-2,py+9,5,3,O);R(g,px-1,py+10,3,2,'#8d9a9c')}})}
// Lastkran: Seil durch den Schacht ins Warehouse; unten hängt dieselbe Kiste wie oben am Giebel (FRAGILE, ANGRY)
var KRX=443;
function schachtMalen(g){R(g,KRX-24,EY+7,48,9,O);R(g,KRX-23,EY+8,46,7,'#4b4843');for(var i=0;i<6;i++)R(g,KRX-20+i*8,EY+9,2,2,'#98938a');R(g,KRX-14,EY+16,28,2,'rgba(0,0,0,.4)')}
function kranMalen(g,t){var st=ganzeStufe(),a=S(t*.9)*.035,x0=KRX,y0=EY+12,b=EY+84+Math.round(S(t*.45)*2),x=Math.round(x0+S(a)*70),i;al(g,.4,function(){oval(g,x0,EY+101,28-(b-EY-84),5,'#0c0705')});
 linie(g,x0,y0,x,b-36,O,4);linie(g,x0+1,y0,x+1,b-36,'#cdb27a',2);for(i=0;i<8;i++)R(g,x0+1+(x-x0)*i/8,y0+(b-36-y0)*i/8,1,1,'#8a7040');oval(g,x+1,b-35,4,4,O);oval(g,x+1,b-35,2,2,'#a7a294');
 linie(g,x-26,b,x,b-33,O,3);linie(g,x+27,b,x+2,b-33,O,3);linie(g,x-26,b,x,b-33,'#cdb27a',1);linie(g,x+27,b,x+2,b-33,'#cdb27a',1);R(g,x-31,b-1,63,8,O);R(g,x-30,b,61,5,'#96683c');R(g,x-30,b,61,1,'#d6a664');for(i=0;i<5;i++)R(g,x-26+i*12,b+2,7,1,'#6d4828');
 if(st){var z=(t%6)<.5?(Math.floor(t*14)&1):0,k=T('kran').kiste||[];R(g,x-19+z,b-25,38,25,O);for(i=0;i<4;i++){R(g,x-18+z,b-24+i*6,36,5,['#a87c48','#9a7040','#b08450','#94693c'][i]);R(g,x-18+z,b-24+i*6,36,1,'#d0a468')}[-18,14].forEach(function(q){R(g,x+q+z,b-24,4,23,'#7a5230');R(g,x+q+z+1,b-21,1,1,O);R(g,x+q+z+1,b-5,1,1,O)});R(g,x-13+z,b-20,26,14,'#e0cf9c');kl(g,k[0]||'',x+z,b-19,'#3a2818');kl(g,k[1]||'',x+z,b-12,'#a02a1c');if((t%6)<.5)kl(g,'GRR',x+30,b-34,'#f1e6cc')}
 else kl(g,T('kran').leer||'',x0,EY+108,'#f1e6cc')}
function eckeMalen(g){var x=EX+176,b=EY+178,i,un=DATEN&&DATEN.gew.unlabelled,n=un&&un.n;
 if(n){HF.schatten(g,x,b+1,44);[[-24,0],[4,1],[-10,-15]].slice(0,Math.min(3,n)).forEach(function(q,j){holz(g,x+q[0],b-15+q[1],25,14,['#9a7448','#8a6236','#a8804e'][j],j*9+4);kl(g,'?',x+q[0]+13,b-11+q[1],'#2a180c')});HF.pergament(g,x+36,b-34,[T('unlabelled')[0]||'',zahl(un.stueck)]);R(g,x+35,b-18,2,18,'#8a6236')}
 else if(!DATEN||!DATEN.sorten){holz(g,x-26,b-30,54,18,'#6d4a2a',6);kl(g,T('ratten')[0]||'',x+1,b-27,'#f7e4b2');kl(g,T('ratten')[1]||'',x+1,b-20,'#e8bd52');R(g,x-16,b-11,3,12,O);R(g,x-15,b-11,1,11,'#8a6236');R(g,x+14,b-11,3,12,O);R(g,x+15,b-11,1,11,'#8a6236');linie(g,x-34,b,x-28,b-14,'#8a6236',1);R(g,x-29,b-18,6,5,'#a8302a');R(g,x-28,b-17,1,1,'#f0d0a0')}
 else{// Beschwerdekasten ohne Boden, darunter ein Gully
  R(g,x-16,b-3,34,7,O);R(g,x-15,b-2,32,5,'#4b4843');for(i=0;i<7;i++)R(g,x-12+i*4,b-1,2,3,'#0a0705');holz(g,x-13,b-43,27,24,'#8a5e36',12);R(g,x-8,b-37,17,2,O);R(g,x-10,b-20,21,2,'#1a0d06');[-14,11].forEach(function(q){R(g,x+q,b-20,4,20,O);R(g,x+q+1,b-20,2,19,'#7a5230')});R(g,x-3,b-17,8,5,'#e6d8ae');R(g,x-3,b-17,8,1,'#fff3cf');R(g,x+3,b-7,6,4,'#d8c890');HF.pergament(g,x,b-31,[T('beschwerden')[0]||''],0);HF.pergament(g,x,b-55,[T('beschwerden')[1]||''],1)}}
// Was nirgends mehr hinpasst: platzt die Halle, stehen hier die zwei größten Bestände; vorher eine Sackkarre
function ueberlauf(){if(ganzeStufe()<3)return[];var A=[];GEW.forEach(function(id){DATEN.gew[id].plaetze.forEach(function(p){if(p[2]>4)A.push(p)})});return A.sort(function(a,b){return b[1]-a[1]}).slice(0,2).map(function(p){return p[0]})}
function*freiMalen(g){var x=EX+352,b=EY+176,i,L=ueberlauf();if(L.length){for(i=L.length-1;i>=0;i--){var d=Q.art(L[i]),n=Math.max(2,Math.min(5,Math.floor(84/(d.kiste?29:d.w))));yield*HF.haufen(g,x+(i?44:-26),b-(i?16:0),L[i],n,i*5+2)}Q.genug();return}
 HF.schatten(g,x+4,b+1,36);R(g,x-30,b-5,40,5,O);R(g,x-29,b-4,38,3,'#59656a');R(g,x-29,b-4,38,1,'#a8b6ba');[[6,-58],[14,-58]].forEach(function(q,j){linie(g,x+q[0]-(j?0:2),b-5,x+q[0]+22,b+q[1],O,4);linie(g,x+q[0]-(j?0:2)+1,b-5,x+q[0]+22,b+q[1]+1,j?'#7a5230':'#a87848',2)});for(i=0;i<4;i++)linie(g,x+7+i*5,b-15-i*12,x+17+i*5,b-15-i*12,'#8a6236',2);
 [0,1].forEach(function(j){oval(g,x+10+j*7,b-6,7,7,O);oval(g,x+10+j*7,b-6,5.6,5.6,'#7a5230');oval(g,x+10+j*7,b-6,3.6,3.6,'#2a1a10');oval(g,x+10+j*7,b-6,1.4,1.4,'#c9b06a')});linie(g,x+30,b-60,x+37,b-62,O,4);linie(g,x+30,b-59,x+37,b-61,'#a8302a',2);HF.pergament(g,x-14,b-19,T('karre'))}
var BE={};
function eingang(){function b(id,x,y,w,h,fy,m,e,f){var o={id:'lh-ein-'+id,x:x,y:y,w:w,h:h,fy:fy,ebene:e||'sortiert',male:function(g){g.translate(-x,-y);return m(g)}};if(f)o.fuss=f;BE[id]=K.bild(o)}
 b('tafel',211,34,140,96,EY,tafelMalen,'hinten');b('klappe',364,32,108,112,EY,klappeMalen,'hinten');b('schacht',KRX-26,EY+5,52,14,EY+1,schachtMalen,'hinten');
 b('pult',PX-66,PB-72,132,78,PB,pultMalen,null,{x:PX-56,y:PB-16,w:112,h:15});b('ecke',EX+136,EY+118,96,66,EY+180,eckeMalen,null,{x:EX+148,y:EY+168,w:60,h:11});b('frei',EX+270,EY+104,186,82,EY+178,freiMalen,null,{x:EX+284,y:EY+160,w:136,h:18});
 if(LEISE)return;function l(id,x,y,w,h,fps,fy,m,e){K.leben({id:'lh-ein-l-'+id,rect:{x:x,y:y,w:w,h:h},fps:fps,ebene:e||'sortiert',fy:fy,male:m})}
 l('waage',PX+10,PB-92,62,54,8,PB+.4,waageMalen);l('kran',KRX-44,EY+8,92,108,10,EY+98,kranMalen);l('kerze',PX-5,PB-60,22,20,8,PB+.3,function(g,t){HF.flamme(g,PX+5,PB-47,t,2)})}

// ══════ Sperrflächen: was steht, sperrt (mit halber Figurenbreite) ══════
var GRUND=null;
function sperren(){if(!K)return;var gk=K.gehkarte;gk.d.set(GRUND);function sp(b){var y=b.fuss?b.fuss.y:b.fy-14;gk.setze({x:b.x-18,y:y-10,w:b.w+36,h:b.fy-y+14},2)}
 K.bilder().forEach(function(b){if(!/^lh-/.test(b.id)||b.ebene!=='sortiert')return;var m=/^lh-(\w+)-(vor|gang)$/.exec(b.id);if(m){var B=HF.bau[m[1]],w=B&&B.wort;if(!w||!(m[2]==='vor'?/[45]/.test(w.vor):w.gang))return}sp(b)});gk.setze({x:KRX-46,y:EY+84,w:92,h:20},2)}

// ══════ STELLE SEITEN (LH7) ══════ L4LAGERSEITE.gewoelbe(id) und .ware(id) übernehmen das Antippen, sobald es die Datei gibt; false = hier weiter antworten
function seiten(was,id){var A=root.L4LAGERSEITE;return !!(A&&A[was])&&A[was](id)!==false}
// Die Datei der Seiten kommt mit dem ersten Antippen des Warehouse (spätestens beim Hinabgehen); ?lh7=0: die Halle antwortet weiter selbst
var SEITEN_P=null;function seitenLaden(){if(SEITEN_P||root.L4LAGERSEITE||/[?&]lh7=0(?![0-9])/.test(root.location&&root.location.search||''))return;SEITEN_P=1;var s=D.createElement('script');s.src=BASIS+'ludus/lagerseite.js'+VQ;s.onerror=function(){SEITEN_P=null;s.remove()};D.head.appendChild(s)}
// ══════ STELLE TAFEL (LH8) ══════ L4STOCK.auf({}) öffnet die Übersicht über die Tafel IN STOCK
// Die Datei der Übersicht kommt wie die Seiten mit dem Antippen des Warehouse; ?lh8=0: die Tafel antwortet mit einem Spruch
var STOCK_P=null;function stockLaden(){if(STOCK_P||root.L4STOCK||/[?&]lh8=0(?![0-9])/.test(root.location&&root.location.search||''))return;STOCK_P=1;var s=D.createElement('script');s.src=BASIS+'ludus/stockpile.js'+VQ;s.onerror=function(){STOCK_P=null;s.remove()};D.head.appendChild(s)}
function stock(){var A=root.L4STOCK;return !!(A&&A.auf)&&A.auf({})!==false}
// ══════ STELLE LEBEN (LH9) ══════ L4LAGERLEBEN.an(K, L4LAGERHALLE) übernimmt Modius und alle Szenen (zu() beim Hinaufgehen); ohne die Datei, bei ?lh9=0 und bei „Bewegung reduzieren“ steht er am Pult
var LEBT=false,LEBEN_P=null;
function lebenAn(){var A=root.L4LAGERLEBEN;LEBT=!!(A&&A.an&&A.an(K,root.L4LAGERHALLE)!==false);if(LEBT){K.entferne('lh-modius');for(var k in MOD.c)MOD.c[k].c.width=MOD.c[k].c.height=1;MOD.c={};MOD.folge=''}else if(!K.lebendes().some(function(l){return l.id==='lh-modius'}))modiusAn()}
function lebenLaden(){if(LEBEN_P||root.L4LAGERLEBEN||/[?&]lh9=0(?![0-9])/.test(root.location&&root.location.search||''))return;LEBEN_P=1;var s=D.createElement('script');s.src=BASIS+'ludus/unten/lager-leben.js'+VQ;s.onload=function(){if(K&&!LEBT)lebenAn()};s.onerror=function(){LEBEN_P=null;s.remove()};D.head.appendChild(s)}

// Modius am Pult: Haltung nach der Füllung der ganzen Halle, aus dem Bildbogen von LH2. Nur die zwei gebrauchten Folgen liegen im Speicher
var MOD={x:372,fy:236,j:null,c:{},folge:''},POSE=['weinen','wiegen','zaehlen','wurst'];
function modiusAn(){var ich=K;K.leben({id:'lh-modius',rect:{x:MOD.x-32,y:MOD.fy-60,w:64,h:66},fps:LEISE?.2:8,ebene:'sortiert',fy:MOD.fy,male:modiusMalen});
 lade('lagerhalle/modius.json').then(function(j){MOD.j=j;if(K===ich)modiusHolen()}).catch(function(e){if(root.console)console.warn('LH4 Modius:',e)})}
function modiusHolen(){var p=POSE[ganzeStufe()],ich=K;if(!K||LEBT||!MOD.j||MOD.folge===p)return;MOD.folge=p;var im=new root.Image();im.src=BASIS+'lagerhalle/modius.png'+VQ;im.decode().then(function(){if(K!==ich||LEBT||MOD.folge!==p)return;['stehen',p].forEach(function(f){if(MOD.c[f])return;var L=MOD.j.folgen[f].b,N=f==='stehen'?L.filter(function(q,i){return !(i&1)}):L,c=L4U.leinwand(N.length*103,113),g=c.getContext('2d');N.forEach(function(q,i){var b=MOD.j.b[q];g.drawImage(im,b[0],b[1],b[2],b[3],i*103,0,b[2],b[3])});MOD.c[f]={c:c,b:N.map(function(q){return MOD.j.b[q]}),fps:MOD.j.folgen[f].fps/(f==='stehen'?2:1)}});
  for(var k in MOD.c)if(k!=='stehen'&&k!==p){MOD.c[k].c.width=MOD.c[k].c.height=1;delete MOD.c[k]}im.src='';if(K)K.neuZeichnen()}).catch(function(){})}
function modiusMalen(g,t){var A=MOD.c[t%11<7?MOD.folge:'stehen'];al(g,.45,function(){R(g,MOD.x-26,MOD.fy-1,54,3,'#0c0705');R(g,MOD.x-20,MOD.fy+2,42,2,'#0c0705')});if(!A)return;var i=LEISE?0:Math.floor(t*A.fps)%A.b.length,b=A.b[i];g.drawImage(A.c,i*103,0,b[2],b[3],MOD.x-b[4]/2,MOD.fy-b[5]/2,b[2]/2,b[3]/2)}

// ══════ Kamera ══════
var fahrt=0;
function fahre(x,y,z){if(!K)return false;var a=K.kamera(),t0=root.performance.now(),ich=K,nr=++fahrt,D0=420;if(LEISE||!root.requestAnimationFrame){K.kamera({x:x,y:y,z:z});return true}
 (function schritt(){if(K!==ich||nr!==fahrt)return;var u=Math.min(1,(root.performance.now()-t0)/D0),e=1-Math.pow(1-u,3),q=a.z*Math.pow(z/a.z,e);K.kamera({x:a.x+(x-a.x)*e,y:a.y+(y-a.y)*e,z:q});if(u<1)root.requestAnimationFrame(schritt)})();return true}
// Kamera zum Gewölbe; x = wohin im Raum (Weltpunkt), ohne x die Mitte der Regale
function gew(id,x){var o=ORT[id];if(!K||!o)return false;var c=K.kamera(),z=Math.max(c.cw/472,Math.min(2.4,Math.max(NAH,c.ch/390))),h=c.cw/2/z,l=o[0]-4+h,r=o[0]+468-h;x=x==null?o[0]+232:x;return fahre(l>r?o[0]+232:Math.max(l,Math.min(r,x)),o[1]+(c.ch/z>330?22:c.ch/z*.5-140),z)}

// ══════ Antippen ══════
var REIHE={};
function satz(k){var L=typeof k==='string'?T(k):k;if(!L||!L.length)return '';var s=k.length+':'+L[0],i=REIHE[s]=((REIHE[s]==null?-1:REIHE[s])+1)%L.length;return L[i]}
function sage(x,y,s,w){if(!K||!s)return;for(var n in w)s=s.split('{'+n+'}').join(w[n]);K.zeige(null);K.zeige({x:Math.round(x),y:Math.round(y)},s,{ms:Math.max(2800,s.length*75)})}
function name(id){return T('waren')[id]||id.replace(/-/g,' ').replace(/\b\w/g,function(c){return c.toUpperCase()})}
function in4(x,y,a,b,w,h){return x>=a&&x<=a+w&&y>=b&&y<=b+h}
function tippGew(id){var m=masse(id),x=TIPP.x,y=TIPP.y,G1=DATEN&&DATEN.gew[id],i,q;
 if(m.li&&in4(x,y,m.x0+8,m.fy-84,72,92)){gew(UEBER[id],BX);return}
 if(K.kamera().z<1.5){gew(id,x);seiten('gewoelbe',id);return}
 for(i=0;G1&&i<G1.plaetze.length;i++){q=Q.platz(id,i);if(!q)continue;var w=(i<2*m.n?m.bw/m.n:m.vdx)/2;if(Math.abs(x-q.x)<=w&&y>q.b-(i<2*m.n?36:34)&&y<=q.b+17){var P=G1.plaetze[i];if(seiten('ware',P[0]))return;sage(q.x,q.b-28,satz(P[1]?'ware.da':'ware.leer'),{m:zahl(P[1]),w:name(P[0])});return}}
 var L=T('dinge')[id]||{},B=HF.bau[id].bilder,F={wahr:id==='cellar'?B.riese:B.wahr,tafel:B.tafel,rand:B.rand,schild:B.schild,tisch:B.tisch},k,b;
 if(!B.schild&&in4(x,y,m.cx-74,m.fy-140,148,40)){sage(m.cx,m.fy-138,satz(L.schild));return}
 for(k in F){b=F[k];if(b&&L[k]&&in4(x,y,b.x,b.y,b.w,b.h)){sage(b.x+b.w/2,b.y+12,satz(L[k]));return}}
 if(!seiten('gewoelbe',id))sage(x,y-8,satz(DATEN&&DATEN.gew[id].stufe?'boden.da':'boden.leer'))}
var EIN={tafel:function(){if(!stock())sage(280,52,satz('ein.tafel'))},klappe:function(){sage(418,60,satz('ein.klappe'))},pult:function(){sage(PX,PB-60,satz('ein.pult'))},frei:function(){sage(EX+352,EY+122,satz(ueberlauf().length?'ein.ueberlauf':'ein.karre'))},kran:function(){sage(KRX,EY+50,satz(ganzeStufe()?'ein.kran':'ein.kranLeer'))},ecke:function(){sage(EX+178,EY+122,satz(DATEN&&DATEN.gew.unlabelled.n?'ein.unlabelled':DATEN&&DATEN.sorten?'ein.beschwerden':'ein.ratten'))},
 modius:function(){var u=DATEN||{stueck:0,sorten:0,wert:0};sage(MOD.x+2,MOD.fy-52,satz(T('modius')[ganzeStufe()]),{n:zahl(u.stueck),k:u.sorten,g:zahl(u.wert)})}};
if(root.addEventListener){
 root.addEventListener('ludus4u:tap',function(e){var d=e.detail||{},m=/^lh-(ein|gew)-(\w+)$/.exec(d.id||'');if(!K||d.karte!=='lagerhalle'||!m)return;if(e.preventDefault)e.preventDefault();if(m[1]==='gew')tippGew(m[2]);else if(EIN[m[2]])EIN[m[2]]()});
 root.addEventListener('ludus4:tap',function(e){if(e.detail&&e.detail.id==='warehouse'){seitenLaden();stockLaden();lebenLaden();frage()}});
 root.addEventListener('at3:lager',function(){if(K&&!PROBE){clearTimeout(uhr);uhr=setTimeout(frage,250)}});
 root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id==='lagerhalle')ab()})}
function ab(){var A=root.L4LAGERLEBEN;if(A&&A.zu)A.zu();LEBT=false;fahrt++;clearTimeout(uhr);Q.leeren();HF.leeren();K=null;GRUND=null;BE={};MOD.c={};MOD.folge=''}

// ══════ Daten ══════
var uhr=0;
function leer(){var g={};DAT.gewoelbe.forEach(function(e){g[e.id]={n:0,stueck:0,wert:0,stufe:0,plaetze:e.waren.map(function(w){return[w,0,0]})}});g.unlabelled={n:0,stueck:0,wert:0,stufe:0,plaetze:[]};return{sorten:0,stueck:0,wert:0,gew:g}}
function frage(){var s=root.AT3SPIEL,k=s&&s.kern&&s.kern();if(PROBE||!k||!k.lagerhalle)return Promise.resolve(null);M.fragen++;return k.lagerhalle({was:'uebersicht'}).then(function(u){if(u&&u.gew&&!PROBE)daten(u);return u}).catch(function(){return null})}
// Neuer Bestand im Format von uebersicht(): malt nur, was sich geändert hat. Rückgabe: Zahl der neu gemalten Bretter
function daten(u){var alt=DATEN,n=0;DATEN=u;if(!K)return 0;GEW.forEach(function(id){n+=Q.daten(id,u.gew[id]);HF.daten(id,u.gew[id])});
 function a(o){return o?o.sorten+'|'+o.stueck+'|'+o.wert:''}if(a(alt)!==a(u)&&BE.tafel){Q.neu(K,BE.tafel);var e=function(o){return o?(o.sorten?1:0)+'|'+o.gew.unlabelled.n+'|'+o.gew.unlabelled.stueck:''};if(e(alt)!==e(u))Q.neu(K,BE.ecke);var st=ganzeStufe();if(st!==STAND){STAND=st;Q.neu(K,BE.pult);Q.neu(K,BE.frei);modiusHolen()}}
 sperren();M.neu+=n;return n}
var STAND=0;
// Nur zum Messen und für Bilder: st 0 bis 3 = wie voll die Gewölbe sind, sorten = genau so viele Sorten (ohne st: große Bestände). null = wieder echt
function probe(o){PROBE=o||null;if(!o){DATEN=null;return frage()}var u=leer(),T0=DAT.stufen,A=[],n;GEW.forEach(function(id){u.gew[id].plaetze.forEach(function(p){var h=7;for(var i=0;i<p[0].length;i++)h=(h*31+p[0].charCodeAt(i))%9973;A.push([h/9973,p,id])})});A.sort(function(a,b){return a[0]-b[0]});n=o.sorten!=null?o.sorten:[0,86,176,207][o.st];
 A.slice(0,n).forEach(function(e,i){var v=hs(i*7+3),m=o.st===1?1+Math.floor(v*v*60):o.st===2?Math.round(14+Math.pow(v,2.4)*900):Math.round(60+Math.pow(v,1.7)*3200),p=e[1],G1=u.gew[e[2]],s=0;while(s<T0.length&&m>=T0[s])s++;p[1]=m;p[2]=s;G1.n++;G1.stueck+=m;G1.wert+=m*4;u.sorten++;u.stueck+=m;u.wert+=m*4});
 GEW.forEach(function(id){var G1=u.gew[id],s=0;G1.plaetze.forEach(function(p){s+=p[2]});var a=s/(G1.plaetze.length*T0.length),q=DAT.gewStufen;G1.stufe=a>=q[2]?3:a>=q[1]?2:a>=q[0]?1:0});daten(u);return u}

// Weit weg läuft alles Bewegte halb so oft, große Flächen (Staub, Motten) zweimal je Sekunde: Dort sieht man die Einzelbilder nicht, und die ganze Halle bleibt unter 4 ms
function ruhiger(){var fern=null;L4U.takt(function(){if(!K)return;var f=K.kamera().z<.62;if(f===fern)return;fern=f;K.lebendes().forEach(function(l){if(!l._f0)l._f0=l.fps;l.fps=f?Math.min(l._f0,l.rect.w*l.rect.h>7000?2:4):l._f0})})}

// ══════ Karte ══════
function anmelden(k){K=k;seitenLaden();stockLaden();lebenLaden();if(!DATEN)DATEN=leer();STAND=ganzeStufe();var tr=K.treffer;K.treffer=function(x,y){TIPP={x:x,y:y};return tr(x,y)};
 U.gehkarte(K,G,[{x:134,y:EY-58,w:28,h:66},{x:BX-12,y:480-58,w:24,h:66},{x:BX-12,y:816-58,w:24,h:66}]);
 Object.keys(UEBER).forEach(function(id){var y=ORT[UEBER[id]][1]+182,h=ORT[id][1]+4-y;K.gehkarte.setze({x:BX-46,y:y,w:32,h:h},2);K.gehkarte.setze({x:BX+14,y:y,w:32,h:h},2)});GRUND=K.gehkarte.d.slice();
 IDS.forEach(function(id){var m=masse(id),x=m.x0,fy=m.fy;U.gewoelbe(K,{id:'g-'+id,x:x,w:464,fy:fy,seed:x+fy,boegen:[x,x+232,x+464],hoch:HO,treppe:id==='stairs'?{x:116,w:64,hoehe:84,stufen:9}:m.li?{x:x+14,w:60,hoehe:80,stufen:7}:null,fackeln:id==='stairs'?[70,x+452]:[x+(m.li?84:12),x+452]});
  if(id==='stairs')return;
  // hinter dem Regal sieht man die Wand nicht: Stücke abschneiden, bevor sie gemalt werden
  K.bilder().forEach(function(b){if(b.id.indexOf('g-'+id)===0&&b.ebene==='hinten'&&b.x>=m.xs-6&&b.x+b.w<=m.xs+m.bw+6)b.h=Math.min(b.h,fy-90-b.y)});
  var g=DAT.gewoelbe.filter(function(e){return e.id===id})[0],o={id:id,x0:x,fy:fy,xs:m.xs,bw:m.bw,n:m.n,vx:m.vx,vdx:m.vdx,cx:m.cx,G:DATEN.gew[id],name:name,leer:T('leer')[id]||T('leer').alle,schild:1,spruch:g.spruch,farbe:g.farbe,leise:LEISE};Q.baue(K,o);HF.baue(K,Object.assign({},o,{name:g.name}));
  K.ort({id:'lh-gew-'+id,name:g.name,rect:{x:x,y:fy-138,w:464,h:328},tuer:{x:m.cx,y:fy+GANG},platzhalter:false})});
 eingang();[['tafel',208,40,142,92],['klappe',378,34,82,112],['pult',PX-62,PB-72,118,76],['kran',KRX-36,EY+22,72,100],['ecke',EX+134,EY+116,90,68],['frei',EX+276,EY+112,172,72],['modius',MOD.x-26,MOD.fy-56,54,60]].forEach(function(q){K.ort({id:'lh-ein-'+q[0],name:q[0],rect:{x:q[1],y:q[2],w:q[3],h:q[4]},platzhalter:false})});
 K.wegnetz(NETZ);sperren();lebenAn();var c=K.kamera(),z=Math.max(.66,Math.min(1.5,c.cw/488));if(c.cw)K.kamera({z:z,x:266,y:c.ch/z/2});frage();c=K.kamera();Q.vorab(K,K.bilder().filter(function(b){return /^lh-/.test(b.id)&&!b.img}).map(function(b){return[Math.max(0,Math.abs(b.x+b.w/2-c.x)-c.cw/c.z/2)*3+Math.abs(b.y+b.h/2-c.y+60),b]}).sort(function(a,b){return a[0]-b[0]}).map(function(e){return e[1]}));ruhiger();
 (function fertig(){if(!K)return;if(K._offen()||Q.offen())return setTimeout(fertig,300);Q.frei()})()}
function karteAn(){var L=[];IDS.forEach(function(id){var m=masse(id);L.push([m.x0+(m.li?84:12),m.fy+22,46],[m.x0+452,m.fy+22,46],[m.x0+232,m.fy+118,84])});
 L4U.karte({id:'lagerhalle',ort:'warehouse',name:T('karte'),sign:T('spruch'),w:KW,h:KH,zoom:.84,fokus:{x:256,y:300},farben:['#0b0908','#231d19'],treppe:{rect:{x:116,y:EY-80,w:64,h:92},tuer:{x:148,y:EY+22},anker:{x:148,y:EY-96},text:T('treppe')},
  boden:U.bodenMaler(G,{licht:L,pfuetzen:[[1210,988,7],[300,660,8]],stufen:{x:116,w:64,y:EY,n:3},knochen:[[700,650],[1330,320],[92,990]]}),anmelden:anmelden})}
function lade(p){return root.fetch(BASIS+p+VQ).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}

root.L4LAGERHALLE={gew:gew,fahre:fahre,daten:daten,probe:probe,frage:frage,stand:function(){return DATEN},offen:function(){return !!K},masse:masse,ORT:ORT,NETZ:NETZ,G:G,mess:M,sage:sage,name:name,text:T,sperren:sperren,ganzeStufe:ganzeStufe,modius:MOD,
 fertig:function(){return !!K&&!K._offen()&&!Q.offen()&&(LEBT||!!MOD.c.stehen)},
 bereit:Promise.all([lade('sprache/unten-lager-en.json'),lade('daten/lagerhalle.json')]).then(function(a){TX=a[0];DAT=a[1];Q.kurznamen(TX.kurz);HF.texte(TX.raum);karteAn();frage()}).catch(function(e){if(root.console)console.warn('LH4 texts:',e)})};
})(typeof self!=='undefined'?self:this);
