// WAS DIE DATEI TUT: KO1 (KOMITEE_FAHRPLAN.md): die Schautafeln des Komitees, self.L4KOTAFEL. Zeichnet ein Diagramm der Schnittstelle (nur Zahlen, nie Bilder) auf eine Leinwand:
// balken (mehrere Dinge heute, mit Marke) und verlauf (ein Wert über Tage), dazu die Tagesordnung für Tafel 1 und die kleine Linie auf dem Zettel. vergleich und karte kommen in KO5.
// Regeln: eine Aussage als Überschrift, genau eine Sache rot (dazu Schraffur und Zeichen, Farbe trägt nie allein), Balken beginnen bei null, Geschätztes ist gestrichelt, Achsen und Einheit stehen dabei.
// Aufbau höchstens 0,8 s in kleinen Häppchen, danach wird nicht mehr gezeichnet (L4KOTAFEL.zeichnungen zählt mit). Bei „Bewegung reduzieren“ oder opt.sofort steht das Bild sofort.
// L4KOTAFEL.zeige(el, diagramm, {t(key, par), zeig, sofort, fertig()}) → {ziel:[x, y] (Punkt für den Zeigestock, in Punkten des Elements), dauer, halt()}
(function(){'use strict';
var SCHRIFT='"AT3 Text","KO Text",monospace',TINTE='#24140a',ROT='#8e1f2a',BLASS='#5f3d23',BRAUN='#a8763a',HELL='#d8c499',LINIE='#b49c6c',DAUER=800,T={zeichnungen:0};
var STEMPEL={b:'BOOKED',w:'MEASURED',s:'OUR GUESS'};
function ruhig(){try{return matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}}
function leinwand(el){var w=el.clientWidth||224,h=el.clientHeight||204,c=document.createElement('canvas'),d=Math.min(3,Math.max(1,Math.round(window.devicePixelRatio||1)));c.width=w*d;c.height=h*d;c.style.width=w+'px';c.style.height=h+'px';var g=c.getContext('2d');g.scale(d,d);g.textBaseline='middle';el.textContent='';el.appendChild(c);return{g:g,w:w,h:h}}
function schrift(g,px,fett){g.font=(fett?'700 ':'')+px+'px '+SCHRIFT}
function text(g,s,x,y,farbe,px,aus,fett){schrift(g,px||17,fett);g.fillStyle=farbe||TINTE;g.textAlign=aus||'left';g.fillText(s,x,y)}
function umbruch(g,s,breit,px,fett){schrift(g,px,fett);var z=[],a='';String(s).split(' ').forEach(function(w){var n=a?a+' '+w:w;if(a&&g.measureText(n).width>breit){z.push(a);a=w}else a=n});if(a)z.push(a);return z}
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function strich(g,x1,y1,x2,y2,c,b,gestrichelt){g.strokeStyle=c;g.lineWidth=b||2;g.setLineDash(gestrichelt?[5,4]:[]);g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();g.setLineDash([])}
function zahl(n){return Math.abs(n)>=100||n===Math.round(n)?String(Math.round(n)):n.toFixed(1)}
function stempel(g,ehr,x,y,links){var s=STEMPEL[ehr]||'';if(!s)return;schrift(g,13,1);var w=Math.ceil(g.measureText(s).width)+8;if(links)x+=w;if(ehr==='b'){R(g,x-w,y,w,15,'#3b5517');text(g,s,x-4,y+8,'#f6ecd0',13,'right',1)}else{g.strokeStyle=TINTE;g.lineWidth=2;g.setLineDash(ehr==='s'?[4,3]:[]);g.strokeRect(x-w+1,y+1,w-2,13);g.setLineDash([]);text(g,s,x-4,y+8,TINTE,13,'right',1)}}
function kopf(g,L,titel){var z=umbruch(g,titel,L.w-16,20,1),y=13;z.slice(0,2).forEach(function(s){text(g,s,8,y,ROT,20,'left',1);y+=18});return y+1}
// läuft a von 0 bis 1 in höchstens DAUER, ruft male(a) und danach nichts mehr
function lauf(male,opt){var t0=0,id=0,aus=false;function fertig(){T.zeichnungen++;male(1);if(opt.fertig)opt.fertig()}
 if(opt.sofort||ruhig()){fertig();return{dauer:0,halt:function(){}}}
 function bild(t){if(aus)return;if(!t0)t0=t;var a=Math.min(1,(t-t0)/DAUER);if(a>=1){fertig();return}T.zeichnungen++;male(1-(1-a)*(1-a));id=requestAnimationFrame(bild)}
 T.zeichnungen++;male(0);id=requestAnimationFrame(bild);return{dauer:DAUER,halt:function(){if(!aus){aus=true;cancelAnimationFrame(id);fertig()}}}}
// ── Balken: mehrere Dinge heute, mit Marke
function balken(L,d,opt){var g=L.g,t=opt.t,W=d.werte.slice(0,6),n=W.length,max=0;W.forEach(function(e){max=Math.max(max,e.n,e.marke||0)});max=Math.max(20,Math.ceil(max/20)*20);
 var hatMarke=W.some(function(e){return e.marke!=null}),lb=0;schrift(g,17);W.forEach(function(e){lb=Math.max(lb,g.measureText(t(e.k)).width)});var x0=Math.min(86,Math.ceil(lb)+12),x1=L.w-34,ziel=[x0-3,0],ehr=W[0]&&W[0].ehr;
 return{ziel:ziel,male:function(a){g.clearRect(0,0,L.w,L.h);var y=kopf(g,L,t(d.titel));
  // Legende: Balken und Marke mit Wort und Strichart
  var legY=y;R(g,8,y+3,14,8,BRAUN);text(g,t('ko.heute'),26,y+7,BLASS,15);if(hatMarke){var lx=26+g.measureText(t('ko.heute')).width+12;for(var q=0;q<3;q++)R(g,lx,y+q*5,3,3,TINTE);text(g,t('ko.marke'),lx+8,y+7,BLASS,15)}y+=19;
  var unten=L.h-24,rh=Math.min(30,(unten-y)/n);W.forEach(function(e,i){var my=y+i*rh+rh/2,rot=i===opt.zeig,b=(x1-x0)*e.n/max*a,bh=Math.min(16,rh-8);if(rot){ziel[1]=my;schrift(g,17,1);ziel[0]=x0-6-g.measureText(t(e.k)).width-6}
   text(g,t(e.k),x0-6,my,rot?ROT:TINTE,17,'right',rot);R(g,x0,my-bh/2,x1-x0,bh,HELL);R(g,x0,my-bh/2,b,bh,rot?ROT:BRAUN);
   if(rot)for(var s=4;s<b-2;s+=7)R(g,x0+s,my-bh/2,2,bh,'#c85a5a');
   if(e.ehr==='s'){g.strokeStyle=TINTE;g.lineWidth=1;g.setLineDash([3,3]);g.strokeRect(x0+.5,my-bh/2+.5,Math.max(1,b-1),bh-1);g.setLineDash([])}
   if(e.marke!=null){var mx=x0+(x1-x0)*e.marke/max;for(var q=0;q<3;q++)R(g,mx-1,my-bh/2-3+q*((bh+4)/3),3,(bh+4)/3-2,TINTE)}
   if(a>=1)text(g,(rot?'!':'')+zahl(e.n),L.w-4,my,rot?ROT:TINTE,17,'right',rot)});
  // Achse ab null, Einheit
  R(g,x0,unten+1,x1-x0,2,TINTE);[0,max/2,max].forEach(function(v){var x=x0+(x1-x0)*v/max;R(g,x-1,unten+1,2,5,TINTE);text(g,zahl(v),x,unten+13,BLASS,14,'center')});
  if(d.einheit)text(g,t('ko.e.'+d.einheit),4,unten+13,BLASS,14);if(a>=1)stempel(g,ehr,L.w-2,legY)}}}
// ── Verlauf: ein Wert über Tage, höchstens zwei Linien
function verlauf(L,d,opt){var g=L.g,t=opt.t,Rn=d.reihen.slice(0,2),tx0=1e9,tx1=-1e9,v0=1e9,v1=-1e9;Rn.forEach(function(r){r.p.slice(-31).forEach(function(p){tx0=Math.min(tx0,p[0]);tx1=Math.max(tx1,p[0]);v0=Math.min(v0,p[1]);v1=Math.max(v1,p[1])})});
 var sp=Math.max(1,v1-v0),u=Math.floor((v0-sp*.25)/5)*5,o=Math.ceil((v1+sp*.15)/5)*5,klein=opt.klein,x0=klein?26:30,x1=L.w-(klein?10:12),ziel=[0,0];if(u<0&&v0>=0)u=0;
 return{ziel:ziel,male:function(a){g.clearRect(0,0,L.w,L.h);var y=klein?6:kopf(g,L,t(d.titel))+4,unten=L.h-(klein?20:38),X=function(tg){return x0+(x1-x0)*(tx1===tx0?.5:(tg-tx0)/(tx1-tx0))},Y=function(v){return unten-(unten-y)*(v-u)/(o-u)};
  // Achsen mit Werten und Tagen
  R(g,x0-2,y-2,2,unten-y+4,TINTE);R(g,x0-2,unten,x1-x0+6,2,TINTE);[u,(u+o)/2,o].forEach(function(v){R(g,x0-6,Y(v)-1,4,2,TINTE);text(g,zahl(v),x0-8,Y(v),BLASS,14,'right');if(v>u)for(var q=x0+4;q<x1;q+=10)R(g,q,Y(v),3,1,LINIE)});
  text(g,t('ko.tag',{n:tx0}),x0,unten+11,BLASS,14);text(g,String(tx1),x1,unten+11,BLASS,14,'right');
  var grenze=x0+(x1-x0+2)*a;Rn.forEach(function(r,i){var rot=i===opt.zeig||Rn.length===1,c=rot?ROT:BLASS,P=r.p.slice(-31),gs=r.ehr==='s';g.save();g.beginPath();g.rect(0,0,grenze,L.h);g.clip();
   for(var k=1;k<P.length;k++)strich(g,X(P[k-1][0]),Y(P[k-1][1]),X(P[k][0]),Y(P[k][1]),c,rot?3:2,gs);P.forEach(function(p,k){if(gs&&k===0)return;R(g,X(p[0])-3,Y(p[1])-3,6,6,c);if(gs)R(g,X(p[0])-1,Y(p[1])-1,2,2,'#efe0b6')});g.restore();
   var e=P[P.length-1];if(rot){var m=P[Math.round((P.length-1)*.45)];ziel[0]=X(m[0]);ziel[1]=Y(m[1])+8;ziel[2]=1}
   if(a>=1&&!klein){var links=X(e[0])>L.w*.62,ly=Y(e[1])+(i?-12:13);if(ly>unten-8)ly=Y(e[1])-12;text(g,zahl(e[1])+(gs?'?':''),X(e[0])+(links?-8:8),ly,c,17,links?'right':'left',1)}});
  if(!klein){var ly=L.h-9,lx=8;Rn.forEach(function(r,i){var rot=i===opt.zeig||Rn.length===1,c=rot?ROT:BLASS;strich(g,lx,ly,lx+20,ly,c,rot?3:2,r.ehr==='s');var s=t(r.k)+(r.ehr==='s'?'?':'');text(g,s,lx+24,ly,c,14);lx+=30+g.measureText(s).width});if(a>=1)stempel(g,Rn[0].ehr,x0+6,y,1)}
  else if(Rn.length>1&&a>=1)text(g,t('ko.strichel'),x1,y+6,BLASS,14,'right')}}}
// ── Tafel 1: Tagesordnung aus den Überschriften, damit man weiß, wie lang es wird
function agenda(L,d,opt){var g=L.g,t=opt.t,ziel=[18,0];return{ziel:ziel,male:function(a){g.clearRect(0,0,L.w,L.h);var y=kopf(g,L,d.titel)+2;text(g,t('ko.agenda'),8,y+7,BLASS,15);R(g,8,y+17,L.w-16,2,LINIE);y+=26;
  d.punkte.forEach(function(s,i){if(a*d.punkte.length<i+.3)return;var z=umbruch(g,s,L.w-44,17),rot=i===d.punkte.length-1;if(i===0)ziel[1]=y+9;R(g,8,y,18,18,rot?ROT:BRAUN);text(g,String(i+1),17,y+10,'#f6ecd0',17,'center',1);z.slice(0,2).forEach(function(q,k){text(g,q,34,y+9+k*16,rot?ROT:TINTE,17,'left',rot)});y+=Math.max(1,Math.min(2,z.length))*16+11});
  }}}
T.zeige=function(el,d,opt){opt=opt||{};opt.t=opt.t||function(k){return k};var L=leinwand(el),art=d.art;
 // Für einen Verlauf braucht es mindestens drei Tage Werte. Fehlen sie, nimmt der Baukasten von selbst Balken.
 if(art==='verlauf'&&!d.reihen.some(function(r){return r.p.length>=3})){d={art:'balken',titel:d.titel,einheit:d.einheit,werte:d.reihen.map(function(r){var e=r.p[r.p.length-1]||[0,0];return{k:r.k,n:e[1],ehr:r.ehr}})};art='balken'}
 var B=(art==='balken'?balken:art==='verlauf'?verlauf:art==='agenda'?agenda:null);if(!B){L.g.clearRect(0,0,L.w,L.h);text(L.g,'('+art+': KO5)',8,20,BLASS,17);if(opt.fertig)opt.fertig();return{ziel:[L.w/2,L.h/2],dauer:0,halt:function(){}}}
 var b=B(L,d,opt);b.male(1);T.zeichnungen++;var l=lauf(b.male,opt);return{ziel:b.ziel,dauer:l.dauer,halt:l.halt}};
T.STEMPEL=STEMPEL;T.zahl=zahl;self.L4KOTAFEL=T})();
