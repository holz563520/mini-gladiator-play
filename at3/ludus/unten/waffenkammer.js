// WAS DIE DATEI TUT: Waffenkammer unter Tage (WAFFENKAMMER_FAHRPLAN.md, Schritt WK2): self.L4KAMMER. Karte 'waffenkammer' am Ort armoury: ein sauberes Gewölbe (46 × 32 Felder wie
// Trainingsgelände und Halle der Toten) mit neun Räumen nach dem Lageplan, Wandsprüchen, Licht, Pult des Verwalters, Klappe zum Marktstand, Zielscheibe und den Plätzen aller
// 29 Regale (GU3: Gürtel in der Lücke der vorderen Reihe im Rüstungsraum) und 12 Vitrinen. Dazu das Musterstück in Endqualität: ein Regal (Gladius, 8 Stücke an der Wand, Kiste darunter) und eine Vitrine der Stufe 4 (Dreaded).
// · Waffenbilder: KK.waffenbild im Kampfkern (1.0 renderGear ohne Hintergrund, Maßstab der Hand auf dem Spielfeld, Rost, Scharten, Blut), ein Bogen für alles, gleiche Stücke einmal.
// · Regal: ein fertiges Bild je Regal (Rahmen, Haken, Waffen, Kerbzettel für Kills, fremdes Stoffband für Beute, Abdruck für Getragenes, Kiste mit Füllstufe und Zahl).
//   regalNeu(id) malt nur dieses Regal neu. Vitrine: ein Bild, dazu zwei Kerzenflammen als Bewegtes.
// · Daten: quelle({uebersicht()}) nimmt die Übersicht aus WK0 (je Regal {n, frei, getragen, wand:[kurz × 8]}, vitrinen:[kurz × 12]); bis dahin das erfundene Musterstück (so beschriftet).
//   probe({stuecke, figur}) nur zum Messen: alle Regale und Vitrinen voll mit erfundenen Stücken, auf Wunsch eine Figur neben dem Gladius-Regal (Maßstab).
// · Kosten: je Bild nur drawImage; beim Verlassen wird alles freigegeben. Texte sprache/unten-waffen-en.json. Notausschalter ?wk=0 und ?wk2=0 (Abgang zeigt wieder den Spruch aus SF8).
// · WK3: Ist waffen-regale.js (L4REGALE) da, malt sie alle Regale und liefert den echten Bestand; hier bleiben Raum, Vitrinen, Waffenbilder (bilderHolen) und das Anmelden.
// Werkzeug tools/wk-kammer.cjs (Bilder, Messung, Browsertest).
(function(root){
'use strict';
var L4=root.L4,U=root.L4U,B=root.L4UBAU,D=root.document;if(!L4||!U||!B)return;
if(/[?&](wk|wk2)=0\b/.test(root.location&&root.location.search||''))return;
var SKRIPT=D&&D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,''),V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'';
var F=32,MASS=L4.MASS,KW=1472,KH=1024,WAND=Math.round(MASS*2.1)+26,hs=B.hs,TX=null,SCHR='"AT3 Text",monospace';
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function T(k){return TX&&TX[k]!=null?TX[k]:k}
function F2(s,o){return String(s).replace(/\{(\w+)\}/g,function(a,k){return o[k]!=null?o[k]:''})}

// ══════ Lage ══════
var RAEUME={stairs:[1,4],blades:[16,4],axes:[31,4],polearms:[1,14.5],names:[16,14.5],bows:[31,14.5],shields:[1,25],armour:[16,25],outgoing:[31,25]},IDS=Object.keys(RAEUME);
function rect(id){var r=RAEUME[id];return{x:r[0]*F,y:r[1]*F,w:14*F,h:6*F}}
var REIHEN=[['stairs','blades','axes'],['polearms','names','bows'],['shields','armour','outgoing']],BOGEN={polearms:'stairs',shields:'polearms'},BX=38,BW=56,TX0=136,TW=64;
function laneY(id){return rect(id).y+160+Math.round((hs(IDS.indexOf(id),3,502)-.5)*8)}
var NETZ={knoten:[{id:'treppe',x:TX0+TW/2,y:rect('stairs').y+22}],kanten:[['treppe','m-stairs']]},GAENGE=[];
(function(){REIHEN.forEach(function(z){var p=[];z.forEach(function(id,i){var r=rect(id),y=laneY(id),xs=[{id:'m-'+id,x:id==='stairs'?TX0+TW/2:r.x+250}];if(i)xs.push({id:'l-'+id,x:r.x+24});else xs.push({id:'v-'+id,x:BX+BW/2});if(i<2)xs.push({id:'r-'+id,x:r.x+r.w-24});
   xs.sort(function(a,b){return a.x-b.x});xs.forEach(function(q,j){q.y=y+(j&1?3:-3);NETZ.knoten.push(q);if(p.length)NETZ.kanten.push([p[p.length-1].id,q.id]);p.push(q)})});GAENGE.push({p:p.map(function(q){return[q.x,q.y]}),b:62})});
 Object.keys(BOGEN).forEach(function(id){var x=BX+BW/2,fy=rect(id).y;NETZ.knoten.push({id:'b-'+id,x:x,y:fy+20});NETZ.kanten.push(['v-'+BOGEN[id],'b-'+id],['b-'+id,'v-'+id]);GAENGE.push({p:[[x,laneY(BOGEN[id])],[x,laneY(id)]],b:BW})});
 GAENGE.push({p:[[TX0+TW/2,rect('stairs').y+12],[TX0+TW/2,laneY('stairs')]],b:60})})();
var G=B.grundriss({w:KW,h:KH,seed:211,hallen:IDS.map(rect),gaenge:GAENGE});

// Regale: [id, Raum, Sorten (1.0-Kennungen), Reihe (0 an der Wand, 1 frei stehend), Platz]. Fest an ihrem Ort (Festlegung 2). Links und rechts teilen sich ein Regal (Festlegung 3).
var RW=120,RH=88,RH1=88,SLOT=13,JE_WAND=8,LISTE=[
 ['dagger','blades',['dagger'],0,0],['short','blades',['short'],0,1],['gladius','blades',['gladius'],0,2],['long','blades',['long'],1,0],['greatsword','blades',['greatsword'],1,2],
 ['axe','axes',['axe'],0,0],['doubleaxe','axes',['doubleaxe'],0,1],['throwaxe','axes',['throwaxe'],0,2],['club','axes',['club'],1,0],['mace','axes',['mace'],1,1],['hammer','axes',['hammer'],1,2],
 ['spear','polearms',['spear'],0,1],['trident','polearms',['trident'],0,2],['halberd','polearms',['halberd'],1,0],['javelin','polearms',['javelin'],1,1],['net','polearms',['net'],1,2],
 ['bow','bows',['bow'],0,0],['crossbow','bows',['crossbow'],0,1],
 ['buckler','shields',['buckler'],0,1],['smallshield','shields',['smallshield'],0,2],['roundshield','shields',['roundshield'],1,0],['scutum','shields',['scutum'],1,1],['tower','shields',['tower'],1,2],
 ['helm','armour',['helm'],0,0],['chestplate','armour',['chestplate'],0,1],['arms','armour',['leftarm','rightarm'],0,2],['legs','armour',['leftleg','rightleg'],1,0],['shoulders','armour',['leftshoulder','rightshoulder'],1,2],['belt','armour',['belt'],1,1]];
var REGALE=LISTE.map(function(a){var r=rect(a[1]),hinten=!a[3],x=!hinten&&BOGEN[a[1]]?r.x+84+a[4]*121:r.x+8+a[4]*152,fy=hinten?r.y+14:r.y+112;      // vorn neben dem Bogen nach rechts gerückt
 return{id:a[0],raum:a[1],sorten:a[2],reihe:a[3],platz:a[4],kind:/shield|buckler|tower|scutum/.test(a[2][0])&&a[1]==='shields'?'shield':a[1]==='armour'?'armor':'weapon',x:x,fy:fy,w:RW,h:hinten?RH:RH1}});
var REG={};REGALE.forEach(function(q){REG[q.id]=q});
function regalVon(s){for(var i=0;i<REGALE.length;i++)if(REGALE[i].sorten.indexOf(s.def)>=0)return REGALE[i].id;return null}
// Vitrinen: 12 Plätze in zwei Reihen, die Mitte vorn ist der beste Platz (WK6 sortiert nach Kills). Musterstück auf Platz 0.
var VW=48,VH=88,VIT=[];(function(){var r=rect('names'),o=[2,3,1,4,0,5];for(var j=0;j<2;j++)o.forEach(function(p,i){VIT.push({nr:j*6+i,x:r.x+14+p*72,fy:j?r.y+120:r.y+30,reihe:1-j})})})();
VIT.sort(function(a,b){return a.nr-b.nr});VIT=[6,7,8,9,10,11,0,1,2,3,4,5].map(function(i,n){var v=VIT[i];v.nr=n;return v});      // vorn zuerst: Platz 0 = Mitte vorn

// ══════ Farben, kleine Maler ══════
var STEIN=['#8b8a82','#77766e','#5f5e57','#a3a198','#43423d'],HOLZ=['#7a5a34','#5e4426','#3a2616','#94703f'],EICHE=['#5b3a22','#47301b','#2c1d10','#6e4a2c'],
 MESSING=['#c89b3c','#8e6a22','#f1d58a'],EISEN=['#3a3a3e','#6a6b71','#8f9096'],GOLD=['#e0b23c','#a87a1e','#fbe7a0'],ROT=['#7d1f1a','#a22a22','#561410'],
 BEUTE=['#3a6a8a','#6a8a3a','#8a3a7a','#a8862a','#2a7a6a'];
function messG(px){var g=D.createElement('canvas').getContext('2d');g.font=px+'px '+SCHR;return g}
function zeilen(g,zl,x,y,zh,px,c,al){g.font=px+'px '+SCHR;g.textAlign=al||'center';g.textBaseline='top';g.fillStyle=c;zl.forEach(function(z,i){g.fillText(z,x,y+i*zh)})}
function umbruch(g,t,mx){var z=[''];String(t).split(' ').forEach(function(x){var v=z[z.length-1]?z[z.length-1]+' '+x:x;if(g.measureText(v).width>mx&&z[z.length-1])z.push(x);else z[z.length-1]=v});return z}
function brett(g,x,y,w,h,s,farben){var f=farben||HOLZ;R(g,x,y,w,h,'#1f140b');R(g,x+1,y+1,w-2,h-2,f[0]);R(g,x+1,y+1,w-2,1,'rgba(255,225,170,.18)');R(g,x+1,y+h-2,w-2,1,'rgba(30,16,8,.35)');
 for(var k=0;k<Math.max(2,w/22);k++)R(g,x+3+(hs(k,1,s)*Math.max(1,w-14)|0),y+2+(hs(k,2,s)*Math.max(1,h-4)|0),5+(hs(k,3,s)*8|0),1,'rgba(30,16,8,.28)')}
function messingSchild(g,x,y,w,h,t,px){R(g,x,y,w,h,'#3a2a10');R(g,x+1,y+1,w-2,h-2,MESSING[0]);R(g,x+1,y+1,w-2,1,MESSING[2]);R(g,x+1,y+h-2,w-2,1,MESSING[1]);R(g,x+2,y+2,1,1,MESSING[1]);R(g,x+w-3,y+2,1,1,MESSING[1]);
 g.font=(px||9)+'px '+SCHR;g.textAlign='center';g.textBaseline='top';g.fillStyle='#2a1a08';g.fillText(t,Math.round(x+w/2),Math.round(y+(h-(px||9))/2),w-6)}
function fleck(g,x,y,r,s,c){for(var d=-r;d<=r;d+=2){var w=Math.round(r*1.6*Math.sqrt(Math.max(0,1-d*d/(r*r)))*(.7+hs(d,s,5)*.5));if(w>0)R(g,Math.round(x-w+hs(d,s,6)*3),Math.round(y+d*.6),2*w,2,c)}}
function sprenkel(g,x,y,rx,ry,n,s,farben,w){for(var i=0;i<n;i++){var a=hs(i,1,s)*6.283,q=Math.sqrt(hs(i,2,s));R(g,Math.round(x+Math.cos(a)*q*rx),Math.round(y+Math.sin(a)*q*ry),1+(hs(i,3,s)*(w||3)|0),1,farben[hs(i,4,s)*farben.length|0])}}

// ══════ Boden (einmal gebacken): sauberer als alles andere im Ludus ══════
function malGrund(g,id,r,s){var i,x,y;
 // gefegt: Besenbögen, ein Häufchen Staub in der Ecke, wo der Besen aufgegeben hat
 for(i=0;i<9;i++){var cx=r.x+40+hs(i,1,s)*(r.w-80),cy=r.y+60+hs(i,2,s)*110,rr=14+hs(i,3,s)*10;for(var a=0;a<10;a++){var w0=-1.2+a*.24;R(g,Math.round(cx+Math.cos(w0)*rr),Math.round(cy+Math.sin(w0)*rr*.45),3,1,'rgba(255,240,210,.05)')}}
 sprenkel(g,r.x+r.w-22,r.y+r.h-16,9,4,22,s+2,['#6a5e4e','#4e4436','#7d705d'],2);
 // Ölflecken unter den Regalen, Sägespäne vor der Zielscheibe, Läufer in der Halle der Namen
 REGALE.forEach(function(q,j){if(q.raum!==id)return;fleck(g,q.x+q.w/2+(hs(j,1,s)-.5)*30,q.fy+4,5+(hs(j,2,s)*4|0),s+j,'rgba(18,14,10,.28)')});
 if(id==='names'){var ly=laneY('names');R(g,r.x+8,ly-16,r.w-16,30,'#2a0c0a');R(g,r.x+9,ly-15,r.w-18,28,ROT[0]);R(g,r.x+9,ly-15,r.w-18,1,'#9a3a2c');R(g,r.x+9,ly+12,r.w-18,1,'#3a0e0b');
  for(x=r.x+12;x<r.x+r.w-12;x+=6){R(g,x,ly-13,3,1,GOLD[1]);R(g,x+3,ly+10,3,1,GOLD[1])}for(i=0;i<30;i++)R(g,r.x+12+(hs(i,4,s)*(r.w-24)|0),ly-12+(hs(i,5,s)*24|0),2,1,'rgba(30,8,6,.35)')}
 if(id==='bows'){sprenkel(g,r.x+366,r.y+120,34,12,70,s+9,['#b89a5a','#9a7d44','#d2b878'],3);for(i=0;i<5;i++)R(g,r.x+330+i*13,r.y+104+(i%3)*7,8,1,'#8a6a3a')}
 if(id==='outgoing'){sprenkel(g,r.x+220,r.y+110,180,40,160,s+11,['#8a7a4a','#a08c56','#6e6038'],4)}
 if(id==='stairs'){for(i=0;i<16;i++)R(g,r.x+150+(i&1)*6,r.y+40+i*7,5,2,'rgba(0,0,0,.14)')}                                                                // Fußspuren, ordentlich
 for(i=0;i<4;i++){var q2=10+i*10;R(g,r.x,r.y,q2,r.h,'rgba(6,8,4,.06)');R(g,r.x+r.w-q2,r.y,q2,r.h,'rgba(6,8,4,.06)')}}
function bodenAn(){var li=[],platten=B.bodenMaler(G,{pfuetzen:[[300,980,6],[1300,300,5]],stufen:{x:TX0,w:TW,y:rect('stairs').y,n:3},knochen:[]});
 IDS.forEach(function(id){var r=rect(id);FACKELN[id].forEach(function(x){li.push([r.x+x,r.y+18,54])})});
 return function(g,x0,y0,w,h){platten(g,x0,y0,w,h);
  IDS.forEach(function(id,n){var r=rect(id);if(r.y-4>y0+h||r.y+r.h+4<y0||r.x-8>x0+w||r.x+r.w+8<x0)return;g.save();g.beginPath();g.rect(r.x+3,r.y-1,r.w-6,r.h-2);g.clip();malGrund(g,id,r,600+n*17);g.restore()});
  Object.keys(BOGEN).forEach(function(id){var r=rect(id),y=r.y+r.h-22;if(y>y0+h||y+36<y0)return});
  [['stairs',BX],['polearms',BX]].forEach(function(b){var r=rect(b[0]),y=r.y+r.h-22;if(y>y0+h||y+36<y0)return;for(var i=0;i<6;i++){var u=1-i/6;R(g,b[1]+i,y+i*6,BW-2*i,6,'#15100d');R(g,b[1]+i+1,y+i*6,BW-2*i-2,4,'rgb('+Math.round(34+74*u)+','+Math.round(28+64*u)+','+Math.round(22+52*u)+')')}});
  li.forEach(function(l){if(l[1]+l[2]<y0||l[1]-l[2]>y0+h||l[0]+l[2]<x0||l[0]-l[2]>x0+w)return;for(var s=4;s>=1;s--){var rr=l[2]*s/4;for(var dy=-Math.round(rr*.55);dy<=rr*.55;dy+=2){var hw=Math.round(rr*Math.sqrt(Math.max(0,1-Math.pow(dy/(rr*.55),2))));if(hw>0)R(g,l[0]-hw,l[1]+dy,hw*2,2,'rgba(255,170,80,.06)')}}})}}

// ══════ Wände und Sprüche ══════
// Fackeln: in Räumen mit Regalen in den Lücken zwischen den Wandregalen (sonst hingen sie mitten in den Waffen)
var FACKELN={stairs:[204,432],blades:[144,296],axes:[144,296],polearms:[144,296],names:[40,408],bows:[296,420],shields:[144,296],armour:[144,296],outgoing:[40,420]};
var WD=[];function anWand(b){WD.push(b);return b}
function wandDeko(g,w){WD.forEach(function(b){if(b.x>=w.x+w.w||b.x+b.w<=w.x)return;var c=D.createElement('canvas');c.width=b.w;c.height=b.h;var k=c.getContext('2d');k.imageSmoothingEnabled=false;b.male(k);if(b.y+b.h>w.y&&b.y<w.y+w.h)g.drawImage(c,b.x-w.x,b.y-w.y)})}
// Wandspruch mit Schablone gemalt: gerade, sauber, nur die Farbe ist an den Kanten etwas gelaufen (hier unten wird sogar der Spruch gepflegt)
function schablone(id,cx,y,zl,o){o=o||{};var px=o.px||14,m=messG(px),w=0,zh=px+4;zl.forEach(function(z){w=Math.max(w,m.measureText(z).width+z.length*.8)});w=Math.ceil(w)+12;var h=zl.length*zh+10,x=Math.round(cx-w/2),s=o.seed||cx;
 return anWand({id:'wk-spruch-'+id,x:x,y:y,w:w,h:h,male:function(g){g.textBaseline='top';g.textAlign='left';var f=o.farbe||'#d8cba8';
  R(g,2,h-4,w-4,1,'rgba(0,0,0,.25)');
  zl.forEach(function(z,i){g.font=px+'px '+SCHR;var zw=g.measureText(z).width+z.length*.8,xx=Math.round((w-zw)/2),yy=3+i*zh;for(var k=0;k<z.length;k++){var c=z[k];
    if(c!==' '){g.fillStyle='rgba(10,7,5,.6)';g.fillText(c,xx+1,yy+1);g.fillStyle=f;g.fillText(c,xx,yy);if(hs(k,i,s)>.86&&/[A-Za-z]/.test(c))R(g,xx+2,yy+px-1,1,2+(hs(i,k,s)*3|0),f)}xx+=g.measureText(c).width+.8}});
  for(var j=0;j<w;j+=7)R(g,j,0,4,1,'rgba(216,203,168,.18)')}})}      // Kante der Schablone
function waende(K){IDS.forEach(function(id,i){var r=rect(id),bo=BOGEN[id],tr=id==='stairs'?{x:TX0,w:TW,hoehe:Math.round(MASS*1.55),stufen:9}:bo?{x:BX,w:BW,hoehe:Math.round(MASS*1.5),stufen:6}:null,P=Object.create(K);
  P.bild=function(b){if(id!=='stairs'&&/-nische$/.test(b.id))b.id=b.id.replace('-nische','-bogen');var m=b.male;if(b.ebene==='hinten')b.male=function(g){m(g);g.setTransform(1,0,0,1,0,0);
     for(var j=0;j<b.w*b.h/900;j++)R(g,hs(j,1,i+71)*b.w|0,b.h-8-(hs(j,2,i+71)*b.h*.5|0),2,1,'rgba(255,240,210,.05)');wandDeko(g,b)};return K.bild(b)};          // gekalkt, gebürstet
  B.gewoelbe(P,{id:'wk-wand-'+id,x:r.x,w:r.w,fy:r.y,seed:91+i*5,treppe:tr,fackeln:FACKELN[id].map(function(x){return r.x+x}),schild:null,kreide:[],loecher:[]});
  var t=T('ort.'+id);schablone(id,id==='stairs'?r.x+330:r.x+r.w/2,r.y-WAND+30,[t.sign||''],{px:id==='names'?13:14,seed:31+i,farbe:id==='names'?'#e6c46a':'#d8cba8'});
  K.ort({id:'wk-'+id,name:t.name,sub:t.sub,sign:t.sign,flach:true,platzhalter:false,rect:{x:r.x,y:r.y-WAND+26,w:r.w,h:r.h+WAND-26},tuer:{x:r.x+r.w/2,y:laneY(id)},anker:{x:r.x+r.w/2,y:r.y-60}})})}

// ══════ Waffenbilder aus dem Kampfkern ══════
var KAp=null;function anschluss(){if(KAp)return KAp;var S=root.AT3SPIEL,A=S&&(S.anschluss||S.lf&&S.lf.anschluss);if(A)return KAp=A().then(function(k){return{k:k,b:''}});
 if(root.AT3Kampf)return KAp=Promise.resolve({k:root.AT3Kampf,b:BASIS+'../../'});return KAp=new Promise(function(ok,no){var s=D.createElement('script');s.src=BASIS+'../../kampfanschluss.js'+(V?'?v='+V:'');s.onload=function(){ok({k:root.AT3Kampf,b:BASIS+'../../'})};s.onerror=function(){KAp=null;no(new Error('kampfanschluss.js'))};D.head.appendChild(s)})}
function frage(stuecke,hoch){return anschluss().then(function(a){var k=a.k.starteKern(a.b,V);return k.bereit.then(function(){return new Promise(function(ok,no){var nr=++a.k.nr;a.k.warte[nr]={ok:ok,nein:no};k.w.postMessage({art:'waffenbild',nr:nr,wunsch:{stuecke:stuecke,hoch:hoch||1}})})})})}
function zst(s){var z=s&&s.zustand!=null?s.zustand:1;return z>=.6?0:z>=.25?1:2}
function schluessel(s){return [s.kind,s.def,s.q|0,s.mat||s.material||'metal',zst(s),Math.min(5,s.stufe|0)].join('|')+(s.modell?'|'+s.modell:'')}      // wie KK.waffenSchluessel
var WB=null,M={kernMs:0,fehler:'',bilder:0,bytes:0,leer:false};
var BLATT=[],REGL=null,VITR=null;      // VITR: vitrinen.js (WK6), malt die fünf Kästen      // BLATT: alle gelieferten Waffenbögen (der erste beim Öffnen, WK3 holt einzelne nach)
function bogenWeg(){BLATT.forEach(function(b){if(b&&b.close)try{b.close()}catch(x){}});BLATT=[]}
function bogenAn(r){for(var k in r.teile)r.teile[k].b=r.bild;BLATT.push(r.bild);if(!WB)WB=r;else for(k in r.teile)WB.teile[k]=r.teile[k];M.kernMs=r.ms;M.bilder+=r.n;M.bytes+=r.bytes}
function ohneBild(alle){var seen={};return alle.filter(function(s){if(!s)return false;var k=schluessel(s);if(seen[k]||WB&&WB.teile[k])return false;return seen[k]=1})}
// Waffenbilder für diese Stücke holen, soweit sie fehlen (WK3: nach Kauf, Beute, Schliff). Nach vielen Nachlieferungen liegt Unbenutztes herum: dann einmal alles frisch.
function bilderHolen(stuecke){var l=ohneBild(stuecke),auf=AUFZ,frisch=BLATT.length>=12;if(!l.length)return Promise.resolve(0);
 if(frisch){var seen={};l=alleStuecke().concat(stuecke).filter(function(s){var k=schluessel(s);return s&&!seen[k]&&(seen[k]=1)})}
 return frage(l,1).then(function(r){if(auf!==AUFZ||!K){if(r&&r.bild&&r.bild.close)r.bild.close();return 0}if(frisch){bogenWeg();WB=null;M.bilder=0;M.bytes=0}bogenAn(r);M.leer=false;return r.n})}
function alleStuecke(){var a=[];REGALE.forEach(function(q){var d=DATEN.regale[q.id]||{};(d.wand||[]).concat(d.raus||[]).forEach(function(s){if(s)a.push(s)})});DATEN.vitrinen.forEach(function(s){if(s)a.push(s)});return a}
function bilderLaden(){var lauf=++AUFZ,alle=alleStuecke();M.leer=!alle.length;if(M.leer)return;
 frage(ohneBild(alle),1).then(function(r){if(lauf!==AUFZ||!K){if(r&&r.bild&&r.bild.close)r.bild.close();return}bogenAn(r);
  if(REGL)REGL.alle();else{REGALE.forEach(function(q){regalNeu(q.id)});VIT.forEach(function(v){vitrineNeu(v.nr)})}},function(x){M.fehler=String(x&&x.message||x);if(REGL)REGL.alle();if(root.console)console.warn('WK2 weapons:',x)})}
function teil(s){return WB&&WB.teile[schluessel(s)]||null}
// ein Stück aus dem Bogen an seinen Griff (gx, gy) zeichnen; ohne Bild ein grauer Umriss, damit nichts fehlt
function stueckMalen(g,s,gx,gy,o){var t=teil(s);o=o||{};
 if(!t){var l=s.kind==='weapon'?{dagger:16,short:22,gladius:26,long:34,greatsword:42}[s.def]||30:14;R(g,gx-1,gy,3,l,'rgba(150,150,150,.5)');R(g,gx-3,gy+3,7,2,'rgba(150,150,150,.5)');return{w:6,h:l}}
 var x=Math.round(gx-t.ax),y=Math.round(gy-t.ay);if(o.abdruck){g.save();g.globalAlpha=.55;g.drawImage(o.abdruck,0,0,t.w,t.h,x,y,t.w,t.h);g.restore();return t}
 g.drawImage(t.b,t.x,t.y,t.w,t.h,x,y,t.w,t.h);return t}
// heller Abdruck auf dem Brett, wo das Stück sonst hängt (staubfreier Umriss)
var ABDR={};function abdruck(s){var t=teil(s);if(!t)return null;var k=schluessel(s);if(ABDR[k])return ABDR[k];var c=U.leinwand(t.w,t.h),g=c.getContext('2d');g.drawImage(t.b,t.x,t.y,t.w,t.h,0,0,t.w,t.h);
 g.globalCompositeOperation='source-in';R(g,0,0,t.w,t.h,'#a07a4a');return ABDR[k]=c}

// ══════ Das Regal (Musterstück: Gladius) ══════
// Zellen in Bildlage: Brett von y 8 bis BRETT, Haken bei y HAKEN, Kiste unten. Frei stehende Regale (Reihe 1) haben Pfosten und Füße statt Wandhaken.
var HAKEN=14,BRETT=54,KISTE=26;
function stufeKiste(n){return n<=0?0:n<10?1:n<50?2:n<200?3:n<1000?4:5}
function kisteMalen(g,q,d,x0,y0){var w=84,h=KISTE,n=d.n-(d.wand?d.wand.filter(Boolean).length:0)-(d.getragen|0),st=stufeKiste(Math.max(0,n)),s=q.id.length*13,i,frei2=(d.wand||[]).filter(function(e){return e&&!e.pid}),muster=frei2[frei2.length-1],muster2=frei2[frei2.length-2]||muster;
 var x=x0+(RW-w>>1),y=y0,t=muster&&teil(muster),t2=muster2&&teil(muster2),rand=y+5;
 // Inhalt: Griffe und ein Stück Klinge ragen über den Rand (Klinge nach unten wie an der Wand); ab 1.000 quillt es über und liegt davor
 var hoehe=[0,3,6,9,12,14][st];if(st&&t){for(i=0;i<[0,3,6,9,12,15][st];i++){var px=x+8+Math.round(((i+.5)/[0,3,6,9,12,15][st]+(hs(i,1,s)-.5)*.08)*(w-16)),py=rand-12-Math.round(hs(i,2,s)*hoehe);g.save();g.beginPath();g.rect(x-10,y-60,w+20,rand+2-(y-60));g.clip();g.translate(px,py);g.rotate((hs(i,3,s)-.5)*.5);
   var tt=i%3===1&&t2?t2:t;g.drawImage(tt.b,tt.x,tt.y,tt.w,tt.h,-tt.ax,-tt.ay,tt.w,tt.h);g.restore()}}
 else if(st)for(i=0;i<st*3;i++)R(g,x+8+(hs(i,1,s)*(w-16)|0),rand-6-(hs(i,2,s)*hoehe|0),2,8,'#8f9096');
 // Kiste: Bretter, Eisenecken, Seilgriff
 R(g,x+2,y+h-1,w-2,3,'rgba(0,0,0,.4)');R(g,x,rand,w,h-5,'#1f140b');for(i=0;i<3;i++){R(g,x+1,rand+1+i*7,w-2,6,[HOLZ[1],HOLZ[0],HOLZ[1]][i]);R(g,x+1,rand+1+i*7,w-2,1,'rgba(255,225,170,.15)')}
 R(g,x+1,rand,w-2,2,HOLZ[3]);[x,x+w-5].forEach(function(ex){R(g,ex,rand,5,h-5,EISEN[0]);R(g,ex+1,rand+1,3,h-7,EISEN[1]);R(g,ex+2,rand+3,1,1,EISEN[2]);R(g,ex+2,y+h-4,1,1,EISEN[2])});
 R(g,x+8,rand+8,6,1,'#8d7443');R(g,x+7,rand+9,1,3,'#8d7443');R(g,x+14,rand+9,1,3,'#8d7443');
 // Zettel mit der Zahl
 var zt=String(Math.max(0,n)),zw=Math.max(20,zt.length*6+8);R(g,x+(w-zw>>1)+1,rand+6,zw,12,'rgba(0,0,0,.35)');R(g,x+(w-zw>>1),rand+5,zw,12,'#e3d3a6');R(g,x+(w-zw>>1),rand+5,zw,1,'#f2e6c4');R(g,x+w/2-1,rand+4,2,2,EISEN[1]);
 zeilen(g,[zt],x+w/2,rand+7,9,9,n?'#2a1a10':'#8a7a5a');
 if(st===0)for(i=0;i<8;i++)R(g,x+6+i*3,rand+1+((i*5)%3),1,1,'rgba(214,214,204,.55)');                                                 // leer: Spinnweben im Rand
 if(st===5&&t)[[-12,h-3,-1.35],[w+10,h-4,1.3]].forEach(function(p){g.save();g.translate(x+p[0],y+p[1]);g.rotate(p[2]);g.drawImage(t.b,t.x,t.y,t.w,t.h,-t.ax,-t.ay,t.w,t.h);g.restore()})}
function kerben(g,x,y,k){if(!k)return;var n=Math.min(10,k),h=Math.min(n,5);R(g,x,y,6,4+h*2+(k>10?5:0),'#1f140b');R(g,x+1,y+1,4,3+h*2+(k>10?5:0),'#d9caa0');R(g,x+2,y-2,1,3,'#8d7443');
 for(var i=0;i<n;i++)R(g,x+1+(i>=5?2:0),y+2+(i%5)*2,i>=5?1:2,1,ROT[1]);if(k>10){R(g,x+2,y+3+h*2,3,3,'#2a1a10');R(g,x+3,y+4+h*2,1,1,'#d9caa0')}}      // Kerbzettel: ein Strich je Toter, ab 10 ein Schädel
function band(g,x,y,s){var c=BEUTE[(String(s.src||'')+s.id).length%BEUTE.length];R(g,x-2,y,5,3,'#140c08');R(g,x-2,y,5,2,c);R(g,x+2,y+2,2,4,c);R(g,x+3,y+5,1,3,c);R(g,x-1,y,1,1,'rgba(255,255,255,.3)')}   // fremdes Stoffband
function regalMalen(g,q,d){var i,s=hs(q.id.length,3,7)*99|0,frei=q.reihe===1,w=RW,h=q.h,y0=8,lang=0;(d.wand||[]).forEach(function(e){var t=e&&teil(e);if(t)lang=Math.max(lang,t.h-t.ay)});var yb=Math.max(40,Math.min(BRETT,HAKEN+lang+7));      // Brett so hoch wie das längste Stück
 // Schatten, bei frei stehenden Pfosten und Füße
 R(g,6,h-3,w-12,3,'rgba(0,0,0,.35)');
 if(frei){[10,w-14].forEach(function(x){R(g,x,y0+6,4,h-y0-8,'#1f140b');R(g,x+1,y0+6,2,h-y0-9,HOLZ[1]);R(g,x-5,h-6,14,4,'#1f140b');R(g,x-4,h-6,12,3,HOLZ[2])});R(g,14,yb+6,w-28,3,'#1f140b');R(g,14,yb+6,w-28,2,HOLZ[1])}
 // Brett: dunkle Eiche, gerahmt, Messingschild oben
 R(g,4,y0,w-8,yb-y0,'#1a1008');R(g,5,y0+1,w-10,yb-y0-2,EICHE[1]);for(i=0;i<(yb-y0)/6;i++)R(g,5,y0+2+i*6,w-10,1,'rgba(0,0,0,.18)');for(i=0;i<14;i++)R(g,7+(hs(i,1,s)*(w-24)|0),y0+3+(hs(i,2,s)*(yb-y0-6)|0),6+(hs(i,3,s)*10|0),1,'rgba(255,220,170,.06)');
 R(g,4,y0,w-8,2,EICHE[3]);R(g,4,y0,2,yb-y0,EICHE[3]);R(g,w-6,y0,2,yb-y0,EICHE[2]);R(g,4,yb-2,w-8,2,EICHE[2]);
 var name=(T('regale')||{})[q.id]||q.id;messingSchild(g,w/2-36,y0-6,72,12,name.toUpperCase(),9);
 // acht Haken, stärkstes Stück links
 var wand=d.wand||[];for(i=0;i<JE_WAND;i++){var gx=Math.round(8+SLOT/2+i*SLOT),st=wand[i];R(g,gx-1,HAKEN-3,3,4,EISEN[0]);R(g,gx,HAKEN-3,1,1,EISEN[2]);
  if(!st)continue;
  if(st.pid){var ab=abdruck(st);if(ab)stueckMalen(g,st,gx,HAKEN+1,{abdruck:ab});R(g,gx-5,HAKEN+20,11,7,'#1f140b');R(g,gx-4,HAKEN+21,9,5,'#e3d3a6');R(g,gx,HAKEN+16,1,5,'#8d7443');for(var c=0;c<3;c++)R(g,gx-3+c*3,HAKEN+23,2,1,'#2a1a10');continue}   // getragen: Abdruck, Zettel „Out with …“
  stueckMalen(g,st,gx,HAKEN+1);if(st.src==='loot')band(g,gx,HAKEN+4,st);if(st.kills)kerben(g,gx+3,HAKEN+6,st.kills);
  if(st.stufe>=1){R(g,gx-1,HAKEN-6,3,2,ROT[1])}}                                                                                         // rotes Fädchen am Haken: Geschichte
 kisteMalen(g,q,d,0,h-KISTE-1)}
var RB={};      // Regalbilder (K.bild) nach id
// ein Bild ersetzen, ohne dass es dazwischen verschwindet: ist das alte schon gemalt, wird dieselbe Leinwand neu bemalt
function ersetze(alt,b){if(alt&&alt.img&&alt.img.width===b.w&&alt.img.height===b.h){var g=alt.img.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,b.w,b.h);g.imageSmoothingEnabled=false;b.male(g);b.img=alt.img;b._eigen=1}return K.bild(b)}
function regalNeu(id){var q=REG[id];if(!K||!q)return;
 RB[id]=ersetze(RB[id],{id:'wk-regal-'+id,x:q.x,y:q.fy-q.h,w:q.w,h:q.h+2,fy:q.fy,fuss:{x:q.x+4,y:q.fy-8,w:q.w-8,h:8},male:function(g){(REGL?REGL.malen:regalMalen)(g,q,DATEN.regale[id]||{n:0,wand:[]})}})}
function regaleAn(){REGALE.forEach(function(q){var d=DATEN.regale[q.id]||{n:0,wand:[]};K.gehkarte.setze({x:q.x-L4.RAND+4,y:q.fy-(q.reihe?14:22),w:q.w+2*L4.RAND-8,h:q.reihe?16:24},2);regalNeu(q.id);
  var nm=(T('regale')||{})[q.id]||q.id,w=(d.wand||[]).filter(function(s){return s&&!s.pid}).length;
  K.ort({id:'wk-regal-'+q.id,name:nm,sub:d.n?F2(T('regal.sub'),{w:w,k:Math.max(0,d.n-(d.wand||[]).filter(Boolean).length-(d.getragen|0)),t:d.getragen|0})+(DATEN.muster&&q.id==='gladius'?' · '+T('regal.muster'):''):T('regal.leer'),platzhalter:false,rect:{x:q.x,y:q.fy-q.h,w:q.w,h:q.h}})})}

// ══════ Die Vitrine (Musterstück: Stufe 4, Dreaded) ══════
function kreide(g,x,y,n){for(var i=0;i<Math.min(n,40);i++){var gr=i/5|0,j=i%5,gx=x+(gr%4)*9,gy=y+(gr>>2)*6;if(j<4)R(g,gx+j*2,gy,1,4,'#d8d2c4');else R(g,gx-1,gy+2,9,1,'rgba(216,210,196,.85)')}if(n>40){R(g,x+37,y+2,3,1,'#d8d2c4');R(g,x+38,y+1,1,3,'#d8d2c4')}}   // Fünfergruppen, zwei Reihen, ab 40 ein Plus
function vitrineMalen(g,v,s){if(VITR)return VITR.malen(g,v,s);var w=VW,h=VH,i;R(g,4,h-3,w-8,3,'rgba(0,0,0,.45)');
 if(!s){// leerer Sockel mit Staubrand und Schild
  R(g,10,h-22,w-20,20,'#24231f');R(g,11,h-22,w-22,19,STEIN[2]);R(g,11,h-22,w-22,2,STEIN[3]);R(g,14,h-24,w-28,3,STEIN[0]);for(i=0;i<10;i++)R(g,14+(hs(i,v.nr,3)*(w-30)|0),h-24,2,1,'rgba(200,190,170,.4)');
  R(g,15,h-14,w-30,7,'#e3d3a6');R(g,16,h-13,w-32,1,'#f2e6c4');for(i=0;i<4;i++)R(g,17+i*4,h-11,3,1,'#6a5a40');return}
 var st=s.stufe|0;
 if(st<4){// WK6 baut die übrigen Kästen; bis dahin ein schlichter Holzkasten mit Glas
  R(g,8,18,w-16,h-20,'#1f140b');R(g,9,19,w-18,h-22,HOLZ[1]);R(g,12,22,w-24,h-38,'#2a1a10');stueckMalen(g,s,w/2,26,s.pid?{abdruck:abdruck(s)}:null);R(g,12,22,w-24,h-38,'rgba(180,210,230,.08)');R(g,13,23,2,h-42,'rgba(255,255,255,.14)');return}
 // Stufe 4 Dreaded: Eichenvitrine mit Messing, rotes Tuch, Glas mit Lichtkante, Kreidestriche für jeden Toten auf der Rückwand oben, Messingschild mit Namen
 R(g,2,4,w-4,h-6,'#120a05');R(g,3,5,w-6,h-8,EICHE[1]);R(g,3,5,w-6,2,EICHE[3]);for(i=0;i<(h-10)/5;i++)R(g,4,8+i*5,w-8,1,'rgba(0,0,0,.15)');
 R(g,5,6,w-10,12,'#2c1d10');kreide(g,7,7,s.kills|0);                                                                  // Aufsatz: Kreidestriche
 R(g,6,20,w-12,h-40,'#120a05');R(g,7,21,w-14,h-42,ROT[2]);for(i=0;i<w-14;i+=3)R(g,7+i,21,1,h-42,'rgba(0,0,0,.18)');for(i=0;i<w-14;i+=6)R(g,8+i,21,1,h-42,'rgba(255,120,100,.08)');  // Tuch in Falten
 stueckMalen(g,s,w/2,25,s.pid?{abdruck:abdruck(s)}:null);      // trägt ihn gerade jemand: nur der Abdruck im Tuch
 R(g,7,21,w-14,h-42,'rgba(190,220,240,.07)');for(i=0;i<h-44;i++){var gx=10+((i*.45)|0);if(gx<w-9)R(g,gx,22+i,1,1,'rgba(255,255,255,.16)')}R(g,w-11,23,1,h-46,'rgba(255,255,255,.1)');R(g,8,22,w-16,1,'rgba(255,255,255,.22)');   // Glas davor
 [[6,20,w-12,2],[6,h-21,w-12,2],[6,20,2,h-40],[w-8,20,2,h-40]].forEach(function(b){R(g,b[0],b[1],b[2],b[3],MESSING[1]);R(g,b[0],b[1],b[2],1,MESSING[0])});[[6,20],[w-8,20],[6,h-21],[w-8,h-21]].forEach(function(p){R(g,p[0],p[1],2,2,MESSING[2])});
 R(g,3,h-19,w-6,15,EICHE[2]);R(g,4,h-18,w-8,13,EICHE[0]);R(g,4,h-18,w-8,1,EICHE[3]);R(g,1,h-6,w-2,4,'#120a05');R(g,2,h-6,w-4,2,EICHE[3]);
 messingSchild(g,3,h-17,w-6,11,String(s.name||'').toUpperCase(),8);
 // Kerzenständer links und rechts (Flammen bewegt, siehe vitrineAn)
 [5,w-8].forEach(function(x){R(g,x-1,h-21,5,2,MESSING[1]);R(g,x,h-28,3,7,'#e6dcc0');R(g,x+2,h-28,1,7,'#b9ad8c');R(g,x-1,h-22,1,1,'#e6dcc0')})}
var VB={};
function vitrineNeu(nr){var v=VIT[nr];if(!K||!v)return;VB[nr]=ersetze(VB[nr],{id:'wk-vitrine-'+nr,x:v.x,y:v.fy-VH,w:VW,h:VH+2,fy:v.fy,fuss:{x:v.x+4,y:v.fy-10,w:VW-8,h:10},male:function(g){vitrineMalen(g,v,DATEN.vitrinen[nr]||null)}})}
function vitrineSetzen(nr){var v=VIT[nr],s=DATEN.vitrinen[nr]||null,lv=T('vitrine.leer');vitrineNeu(nr);var sub=s?F2(T('vitrine.sub'),{s:(T('stufen')||[])[s.stufe|0]||'',k:s.kills|0,p:s.power|0})+(DATEN.muster?' · '+T('vitrine.muster'):''):lv.sub;
 K.ort({id:'wk-vitrine-'+nr,name:s?s.name||(T('regale')||{})[regalVon(s)]||'?':lv.name,sub:VITR?VITR.sub(s,sub):sub,platzhalter:false,rect:{x:v.x,y:v.fy-VH,w:VW,h:VH}});
 if(VITR){[0,1].forEach(function(j){K.entferne('wk-kerze-'+nr+'-'+j)});VITR.setzen(nr,v,s);return}      // WK6: Kerzen, Licht, Staub und Umbau malt vitrinen.js
 [5,VW-8].forEach(function(dx,j){var id='wk-kerze-'+nr+'-'+j;K.entferne(id);if(!s||(s.stufe|0)<4)return;var fx=v.x+dx,fy=v.fy-28;
  K.leben({id:id,rect:{x:fx-2,y:fy-7,w:7,h:8},fps:8,ebene:'sortiert',fy:v.fy+.3,male:function(g,t){if(FERN)return;var f=hs(t*8|0,j+nr*3,71),hh=3+(f*3|0);R(g,fx+(f>.7?1:0),fy-hh,2,hh,'#f09a2c');R(g,fx+1,fy-hh+1,1,hh-1,'#fbe7a0')}})})}
function vitrinenAn(){VIT.forEach(function(v){K.gehkarte.setze({x:v.x-L4.RAND+4,y:v.fy-16,w:VW+2*L4.RAND-8,h:18},2);vitrineSetzen(v.nr)})}

// ══════ Dinge in den Räumen ══════
function ding(o){K.gehkarte.setze({x:o.x-L4.RAND,y:o.fy-o.tief-4,w:o.w+2*L4.RAND,h:o.tief+6},2);K.bild({id:'wk-'+o.id,x:o.x,y:o.fy-o.h,w:o.w,h:o.h+2,fy:o.fy,fuss:{x:o.x,y:o.fy-o.tief,w:o.w,h:o.tief},male:o.male});
 var t=o.ort&&T(o.ort);if(t&&t.name)K.ort({id:'wk-ding-'+o.ort,name:t.name,sub:t.sub,platzhalter:false,rect:{x:o.x,y:o.fy-o.h,w:o.w,h:o.h}})}
function dingeAn(){var r=rect('stairs'),y=r.y;
 K.bild({id:'wk-exit',x:TX0-14,y:y-112,w:92,h:34,fy:y+.2,fuss:{x:TX0-14,y:y-4,w:2,h:2},male:function(g){[12,78].forEach(function(x){for(var i=0;i<12;i+=3)R(g,x+(i&1),i,2,2,EISEN[1])});R(g,2,30,88,2,'rgba(0,0,0,.35)');brett(g,0,10,92,20,3);zeilen(g,['UP'],46,15,11,11,'#f0dca6')}});
 // Hausordnung an der Wand
 anWand({id:'wk-tafel',x:r.x+226,y:y-84,w:96,h:64,male:function(g){var z=T('tafel');R(g,2,61,92,3,'rgba(0,0,0,.4)');R(g,0,0,96,62,'#1b1a18');R(g,1,1,94,60,STEIN[2]);R(g,4,4,88,54,'#2f2e2a');zeilen(g,[z[0]],48,7,10,8,GOLD[0]);R(g,10,17,76,1,GOLD[1]);zeilen(g,z.slice(1,4),9,21,9,7,'#d4cfbf','left');zeilen(g,[z[4]],86,49,8,6,'#b0a080','right')}});
 // Pult des Verwalters: Hauptbuch, Abakus, Tintenfass, Lampe aus
 ding({id:'pult',ort:'pult',x:r.x+226,fy:y+92,w:72,h:56,tief:14,male:function(g){var i;R(g,3,53,66,4,'rgba(0,0,0,.4)');[6,60].forEach(function(x){R(g,x,24,5,32,'#1f140b');R(g,x+1,24,3,31,EICHE[1])});R(g,0,18,72,9,'#1f140b');R(g,1,19,70,7,EICHE[0]);R(g,1,19,70,1,EICHE[3]);
  R(g,8,8,30,12,'#3a1a10');R(g,9,9,13,10,'#e3d3a6');R(g,23,9,14,10,'#d9caa0');R(g,22,8,1,12,'#2a1a10');for(i=0;i<4;i++){R(g,11,11+i*2,9,1,'#6a5a40');R(g,25,11+i*2,10,1,'#6a5a40')}
  R(g,44,6,20,13,'#1f140b');R(g,45,7,18,11,EICHE[2]);for(i=0;i<4;i++){R(g,45,9+i*3,18,1,'#8d7443');for(var j=0;j<4;j++)R(g,47+((j*4+i*3)%15),8+i*3,2,2,j%2?'#c8402f':'#d9d3c4')}
  R(g,40,13,4,5,'#1b1a18');R(g,41,12,2,1,'#5a5a5a');R(g,64,2,1,10,'#d9d3c4');R(g,63,1,3,2,'#e0d6bd')}});
 schablone('hinweis',r.x+382,y-50,T('hinweis'),{px:8,seed:7,farbe:'#b9ad8c'});
 // Halle der Namen: Hinweisschild
 r=rect('names');anWand({id:'wk-vit-schild',x:r.x+r.w/2-60,y:r.y-80,w:120,h:16,male:function(g){messingSchild(g,0,0,120,14,T('vitrine.schild'),7)}});
 // Bögen: Zielscheibe mit Pfeilen
 r=rect('bows');ding({id:'scheibe',ort:'scheibe',x:r.x+340,fy:r.y+104,w:54,h:62,tief:10,male:function(g){var i,cx=27,cy=24;R(g,6,58,42,4,'rgba(0,0,0,.4)');[[12,36],[40,36]].forEach(function(p){R(g,p[0],p[1],3,24,'#1f140b');R(g,p[0]+1,p[1],1,24,HOLZ[0])});
  for(var rr=22;rr>0;rr-=1){var c=rr>18?'#6a5a34':rr>14?'#d8cba0':rr>10?'#8e2a1c':rr>6?'#d8cba0':'#8e2a1c';for(var dy=-rr;dy<=rr;dy++){var hw=Math.round(Math.sqrt(rr*rr-dy*dy));R(g,cx-hw,cy+dy,2*hw,1,c)}rr-=3}
  R(g,cx-4,cy-4,2,2,'#1a120c');R(g,cx+2,cy-4,2,2,'#1a120c');R(g,cx-3,cy+2,6,1,'#1a120c');R(g,cx-4,cy+1,1,1,'#1a120c');R(g,cx+3,cy+1,1,1,'#1a120c');   // ein Gesicht, nicht freundlich
  [[cx+9,cy-12],[cx-13,cy+6],[cx+1,cy+15],[cx-2,cy-1]].forEach(function(p,j){R(g,p[0],p[1],1,1,'#2a1a10');for(i=1;i<8;i++)R(g,p[0]+i,p[1]-(i>>1)*(j&1?-1:1)*0,1,1,HOLZ[3]);R(g,p[0]+7,p[1]-1,2,3,'#d9d3c4')})}});
 // Ausgang: Kisten mit roten Zetteln, Klappe zum Marktstand
 r=rect('outgoing');anWand({id:'wk-klappe',x:r.x+300,y:r.y-92,w:96,h:88,male:function(g){var i;R(g,6,22,84,64,'#0a0807');R(g,8,24,80,60,'#15100d');for(i=0;i<80;i+=8){R(g,8+i,30,7,54,HOLZ[1]);R(g,8+i,30,1,54,'rgba(255,225,170,.12)')}R(g,8,52,80,3,EISEN[0]);R(g,8,74,80,3,EISEN[0]);R(g,44,56,8,6,EISEN[1]);R(g,46,58,4,3,'#1b1a18');
  messingSchild(g,10,0,76,12,T('klappe.schild')[0],8);zeilen(g,umbruch((g.font='8px '+SCHR,g),T('klappe.schild')[1],92),48,13,8,7,'#b9ad8c')}});
 K.ort({id:'wk-ding-klappe',name:T('klappe').name,sub:T('klappe').sub,platzhalter:false,rect:{x:r.x+300,y:r.y-92,w:96,h:88}});
 [[r.x+40,r.y+60,0],[r.x+96,r.y+64,1],[r.x+150,r.y+56,2],[r.x+60,r.y+112,3]].forEach(function(p,j){ding({id:'ausgang-'+j,x:p[0],fy:p[1],w:50,h:40,tief:16,male:function(g){var i;R(g,2,37,46,3,'rgba(0,0,0,.4)');R(g,0,8,50,30,'#1f140b');for(i=0;i<3;i++){R(g,1,9+i*9,48,8,[HOLZ[0],HOLZ[1],HOLZ[0]][i]);R(g,1,9+i*9,48,1,'rgba(255,225,170,.14)')}
   R(g,0,6,50,3,HOLZ[3]);for(i=0;i<3+j;i++){R(g,6+i*9,1+(i&1)*2,2,7,EISEN[2]);R(g,5+i*9,1+(i&1)*2,4,2,HOLZ[2])}R(g,30,13,14,9,'#e3d3a6');R(g,30,13,14,1,'#f2e6c4');R(g,28,15,2,1,'#8d7443');zeilen(g,[T('kisten.zettel')[j%2]],37,15,8,5,ROT[1])}})})}

// ══════ Daten: Musterstück, Quelle, Probe ══════
var QUELLE=null,PROBE=null,DATEN={regale:{},vitrinen:[],muster:true},K=null,AUFZ=0,FERN=false;
// erfundenes Musterstück: 8 Gladii, das stärkste links; eins trägt gerade jemand, zwei sind Beute, eins hat Geschichte. 37 liegen in der Kiste.
function muster(){var m=T('muster');if(!Array.isArray(m))m=[];var q=[6,5,4,4,3,2,1,0],z=[1,.95,.9,.85,.45,.8,.2,.5],o={regale:{},vitrinen:[],muster:true};
 o.regale.gladius={n:46,frei:45,getragen:1,wand:q.map(function(qq,i){var e=m[i]||{};return{id:'muster-'+i,kind:'weapon',def:'gladius',q:qq,mat:'metal',zustand:z[i],kills:e.kills|0,stufe:e.stufe|0,name:e.name||'',src:e.src||'',pid:e.pid||null,power:Math.round(100*[.78,1,1.32,1.74,2.3,3.03,4][qq]*(z[i]>=.6?1:.55+.45*z[i])*1.0)}}).sort(function(a,b){return b.power-a.power})};
 var v=T('vitrine.stueck')||{};o.vitrinen[0]={id:'muster-v',kind:'weapon',def:'long',q:5,mat:'metal',zustand:.9,kills:v.kills|0,stufe:4,name:v.name||'',power:303};return o}
function erfunden(n){var o={regale:{},vitrinen:[],muster:false},rest=n|0,J=REGALE.length;REGALE.forEach(function(q,j){var m=Math.floor(rest/(J-j)*(.6+hs(j,1,77)*.8));if(j===J-1)m=rest;m=Math.max(0,Math.min(rest,m));rest-=m;
  var w=[];for(var i=0;i<Math.min(JE_WAND,m);i++){var def=q.sorten[i%q.sorten.length],qq=Math.max(0,6-i-(hs(j,i,78)*2|0)),zz=hs(i,j,79);w.push({id:'p-'+q.id+'-'+i,kind:q.kind,def:def,q:qq,mat:['leather','medium','metal'][i%3],zustand:zz<.15?.1:zz<.35?.4:.9,kills:i%3===0?(i*3+j)%12:0,stufe:i===0&&j%4===0?2:0,src:i%4===1?'loot':'',pid:i===3&&j%3===0?'Probe':null,power:400-i*30})}
  o.regale[q.id]={n:m,frei:m-1,getragen:m?1:0,wand:w}});
 if(n)for(var v=0;v<12;v++)o.vitrinen[v]={id:'pv-'+v,kind:'weapon',def:['long','gladius','axe','mace','spear','greatsword'][v%6],q:6-(v%3),mat:'metal',zustand:.9,kills:30-v*2,stufe:4,name:'Sample '+(v+1),power:500-v*10};return o}
function datenHolen(){if(PROBE)return erfunden(PROBE.stuecke|0);if(!QUELLE&&root.L4REGALE){var e=root.L4REGALE.daten();if(e)return e}if(QUELLE&&QUELLE.uebersicht){try{var u=QUELLE.uebersicht();if(u)return{regale:u.regale||{},vitrinen:u.vitrinen||[],verloren:u.verloren||[],muster:false}}catch(x){if(root.console)console.warn('WK2 source:',x)}}return muster()}
function quelle(q){QUELLE=q||null;if(K)neuAufbau();return !!QUELLE}
function probe(o){PROBE=o||null;if(K)neuAufbau();return PROBE?PROBE.stuecke|0:0}
function neuAufbau(){if(U.offen()!=='waffenkammer')return;U.zu({sofort:true});U.oeffne('waffenkammer',{sofort:true})}
function regalDaten(id,d){DATEN.regale[id]=d;regalNeu(id)}      // für WK3: ein geändertes Regal neu malen, die anderen bleiben

// ══════ Karte anmelden ══════
function namenAn(){var an=false;IDS.forEach(function(id){if(id==='stairs')return;var r=rect(id),c=U.leinwand(10,10),px=34,t=T('ort.'+id).name,g=c.getContext('2d');g.font=px+'px '+SCHR;var z=umbruch(g,t,r.w-24),mx=0;z.forEach(function(q){mx=Math.max(mx,g.measureText(q).width)});var w=Math.ceil(mx)+10,h=z.length*36+4,x=Math.round(r.x+r.w/2-w/2),y=Math.round(r.y+60-h/2);c.width=w;c.height=h;g=c.getContext('2d');g.font=px+'px '+SCHR;g.textAlign='center';g.textBaseline='top';
  z.forEach(function(q,i){g.fillStyle='#0b0a08';for(var a=0;a<8;a++)g.fillText(q,w/2+Math.round(Math.cos(a*.785)*3),2+i*36+Math.round(Math.sin(a*.785)*3));g.fillStyle='#e6d8a8';g.fillText(q,w/2,2+i*36)});K.leben({id:'wk-name-'+id,rect:{x:x,y:y,w:w,h:h},fps:.2,ebene:'oben',male:function(g){if(an)g.drawImage(c,x,y)}})});
 return function(){var n=K.kamera().z<.5;if(n!==an){an=FERN=n;K.neuZeichnen()}}}
var FIG=null;
function figurAn(){var L=root.L4LEUTE&&root.L4LEUTE.liste?root.L4LEUTE.liste():[],w=L[0]||{},q=REG.gladius;FIG=U.figur({id:'wk-figur',name:w.name||'Gladiator',bild:w.id!=null?root.L4LEUTE.bild(w.id):null,x:q.x+q.w+12,fy:q.fy+30})}
function anmelden(k){K=k;FERN=false;REGL=root.L4REGALE||null;if(REGL)REGL.mit(WERKZEUG);VITR=root.L4VITRINEN||null;if(VITR)VITR.mit(WERKZEUG,K);WD=[];M.fehler='';M.bilder=0;M.bytes=0;ABDR={};RB={};VB={};DATEN=datenHolen();
 B.gehkarte(K,G,[{x:TX0+18,y:rect('stairs').y-58,w:28,h:66}]);
 Object.keys(BOGEN).forEach(function(id){var o=rect(BOGEN[id]),y=o.y+o.h-10,h=rect(id).y+4-y;K.gehkarte.setze({x:BX-8,y:y,w:24,h:h},2);K.gehkarte.setze({x:BX+BW-16,y:y,w:24,h:h},2)});
 dingeAn();waende(K);regaleAn();vitrinenAn();if(root.AT3ARSENALBUCH)root.AT3ARSENALBUCH.mit(WERKZEUG,K);      // NG8: Ehrenplatz neben dem Pult
 K.wegnetz(NETZ);if(PROBE&&PROBE.figur)figurAn();
 var namen=namenAn(),seit=9;namen();bilderLaden();if(REGL)REGL.auf(K,U.takt);U.takt(function(dt){if(!K)return;seit+=dt;if(seit>.4){seit=0;namen()}})}
function frei(){AUFZ++;M.bilder=0;M.bytes=0;M.leer=false;if(REGL)REGL.zu();if(VITR)VITR.zu();bogenWeg();WB=null;K=null;ABDR={};RB={};VB={};FIG=null}
if(root.addEventListener)root.addEventListener('ludus4u:zu',function(ev){if(ev.detail&&ev.detail.id==='waffenkammer')frei()});
function karteAn(){var st=rect('stairs');U.karte({id:'waffenkammer',ort:'armoury',name:T('karte'),sign:T('spruch'),w:KW,h:KH,zoom:.86,fokus:{x:rect('blades').x+rect('blades').w/2,y:st.y+20},farben:['#0b0a08','#201c16'],
 treppe:{rect:{x:TX0,y:st.y-80,w:TW,h:92},tuer:{x:TX0+TW/2,y:st.y+22},anker:{x:TX0+TW/2,y:st.y-96},text:T('treppe')},boden:bodenAn(),anmelden:anmelden})}
function lade(p){return root.fetch(BASIS+'../../'+p+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(p+' '+r.status);return r.json()})}
function zuRegal(id,zoom){var q=REG[id];if(!K||!q)return false;K.fokus({x:q.x+q.w/2,y:q.fy-q.h/2},zoom||2.4);return true}

// Malhilfen und Zugänge für waffen-regale.js (WK3) und spätere Teile der Phase
var WERKZEUG={R:R,hs:hs,REGALE:REGALE,REG:REG,VITRINEN:VIT,RAEUME:RAEUME,WAND:WAND,rect:rect,regalVon:regalVon,schluessel:schluessel,stufeKiste:stufeKiste,teil:teil,abdruck:abdruck,kerben:kerben,band:band,zeilen:zeilen,messingSchild:messingSchild,mess:M,stueckMalen:stueckMalen,kreide:kreide,umbruch:umbruch,VW:VW,VH:VH,SCHR:SCHR,STEIN:STEIN,HOLZ:HOLZ,EICHE:EICHE,MESSING:MESSING,EISEN:EISEN,GOLD:GOLD,ROT:ROT,vitrineNeu:vitrineNeu,fern:function(){return FERN},
 text:T,regalName:function(id){return (T('regale')||{})[id]||id},daten:function(){return DATEN},offen:function(){return !!K&&U.offen()==='waffenkammer'},regalNeu:regalNeu,vitrineSetzen:vitrineSetzen,bilderHolen:bilderHolen};
root.L4KAMMER={RAEUME:RAEUME,WAND:WAND,REGALE:REGALE,VITRINEN:VIT,G:G,NETZ:NETZ,rect:rect,regalVon:regalVon,schluessel:schluessel,stufeKiste:stufeKiste,quelle:quelle,probe:probe,frage:frage,
 daten:function(){return K?DATEN:datenHolen()},regalNeu:regalNeu,regalDaten:regalDaten,vitrineNeu:vitrineNeu,zuRegal:zuRegal,mess:M,offen:function(){return U.offen()==='waffenkammer'},bildDa:function(){return (!!WB||!!M.leer)&&(!REGL||REGL.ruhig())},
 speicher:function(){return M.bytes},      // Regale und Vitrinen zählt schon L4U.speicher (vorgezeichnete Bilder)
 
 bereit:(root.fetch?lade('sprache/unten-waffen-en.json').then(function(t){TX=t;karteAn()}):Promise.reject(new Error('fetch'))).catch(function(e){if(root.console)console.warn('WK2 texts:',e)})};
})(typeof self!=='undefined'?self:this);
