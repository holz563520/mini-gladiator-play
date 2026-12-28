// WAS DIE DATEI TUT: KO1 und KO5 (KOMITEE_FAHRPLAN.md): die Schautafeln des Komitees, self.L4KOTAFEL. Zeichnet ein Diagramm der Schnittstelle (nur Zahlen, nie Bilder) auf eine Leinwand:
// balken (mehrere Dinge heute, mit Marke), verlauf (ein Wert über Tage), vergleich (vorher und nachher, Weg A gegen Weg B) und karte (Orte und Fäden), dazu die Tagesordnung für Tafel 1 und die kleine Linie auf dem Zettel.
// Leeres sagt ehrlich, dass es leer ist; Winziges, Riesiges, Negatives und Fehlendes bleibt lesbar (tests/at3-ko5-browser.cjs). zeig = Nummer des Werts, der Linie, des Paars oder des Orts.
// Regeln: eine Aussage als Überschrift, genau eine Sache rot (dazu Schraffur und Zeichen, Farbe trägt nie allein), Balken beginnen bei null, Geschätztes ist gestrichelt, gerundet und trägt ein ~, Achsen und Einheit stehen dabei.
// Aufbau höchstens 0,8 s in kleinen Häppchen, danach wird nicht mehr gezeichnet (L4KOTAFEL.zeichnungen zählt mit). Bei „Bewegung reduzieren“ oder opt.sofort steht das Bild sofort.
// L4KOTAFEL.zeige(el, diagramm, {t(key, par), zeig, sofort, fertig()}) → {ziel:[x, y] | null (Punkt für den Zeigestock, in Punkten des Elements; null = nichts zu zeigen), dauer, halt()}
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
// Zahlen für Tafeln und Wege: riesig 1.2M, winzig 0.034 oder <0.001, negativ mit richtigem Minus, fehlend „?“. Nie eine lange Schlange, nie NaN.
function zahl(n){if(typeof n!=='number'||!isFinite(n))return'?';var a=Math.abs(n),v=n<0?'\u2212':'',i,q;if(a<1e-300)return'0';if(a<.001)return n<0?'>\u22120.001':'<0.001';
 if(a>=9.995e14){i=Math.floor(Math.log10(a));q=Math.round(a/Math.pow(10,i));return v+(q>9?'1e'+(i+1):q+'e'+i)}
 if(a>=99999.5){var E=['K','M','B','T'];for(i=0,q=a/1e3;i<3&&q>=999.5;i++)q/=1e3;return v+(q>=100?Math.round(q):q.toFixed(1).replace('.0',''))+E[i]}
 if(a>=100||a===Math.round(a))return v+Math.round(a);if(a<1)return v+String(+a.toPrecision(2));return v+a.toFixed(1).replace('.0','')}
// Wert mit Herkunft: Geschätztes ist gerundet und trägt ein ~
function wert(n,ehr){if(n==null||ehr!=='s')return zahl(n);var a=Math.abs(n);return'~'+zahl(a>=10&&a<1e5?Math.round(n):n)}
function gut(n){return typeof n==='number'&&isFinite(n)?(Math.abs(n)<1e-300?0:Math.max(-1e300,Math.min(1e300,n))):null}
function rund(x,L){var k=Math.pow(10,Math.floor(Math.log10(x)));for(var i=0;i<L.length;i++)if(x<=L[i]*k*(1+1e-9))return L[i]*k;return 10*k}
// Achse, immer mit der Null darin: {u, o, m: drei Marken}
function achse(W){var u=0,o=0;W.forEach(function(v){if(v!=null){u=Math.min(u,v);o=Math.max(o,v)}});if(u<0)u=-rund(-u,[1,2,3,4,5,6,8,10]);if(o>0)o=rund(o,[1,2,3,4,5,6,8,10]);if(u===o)o=10;return{u:u,o:o,m:u<0&&o>0?[u,0,o]:[u,(u+o)/2,o]}}
function maleAchse(g,L,A,X,unten,links){R(g,X(A.u),unten+1,X(A.o)-X(A.u),2,TINTE);schrift(g,14);var bis=links,E=[];[0,2,1].forEach(function(i){var v=A.m[i],x=X(v),s=zahl(v),w=g.measureText(s).width/2,m=Math.max(links+w,Math.min(L.w-2-w,x));R(g,x-1,unten+1,2,5,TINTE);if(E.some(function(e){return m-w<e[1]+5&&m+w>e[0]-5}))return;E.push([m-w,m+w]);text(g,s,m,unten+13,BLASS,14,'center')})}
function kuerze(g,s,breit,px,fett){schrift(g,px,fett);s=String(s);if(g.measureText(s).width<=breit)return s;while(s&&g.measureText(s+'\u2026').width>breit)s=s.slice(0,-1);return s.replace(/\s+$/,'')+'\u2026'}
function einheit(t,e){var k='ko.e.'+e,s=t(k);return s===k?String(e):s}
// Ein Stempel je Tafel: der schwächste, der für das Durchgezogene gilt. Nur wenn alles geschätzt ist, steht OUR GUESS allein.
function ehrVon(L){var f=L.filter(function(e){return e!=='s'});return f.length?(f.indexOf('w')>=0?'w':'b'):L.length?'s':null}
function gestrichelt(g,x,y,w,h,c){R(g,x,y,w,h,'#ead6a4');g.strokeStyle=c;g.lineWidth=2;g.setLineDash([4,3]);g.strokeRect(Math.round(x)+1,Math.round(y)+1,Math.max(1,Math.round(w)-2),Math.round(h)-2);g.setLineDash([])}
function legGuess(g,t,x,y){gestrichelt(g,x,y+2,14,9,BLASS);text(g,t('ko.strichel'),x+18,y+7,BLASS,15)}
function stempel(g,ehr,x,y,links){var s=STEMPEL[ehr]||'';if(!s)return;schrift(g,13,1);var w=Math.ceil(g.measureText(s).width)+8;if(links)x+=w;if(ehr==='b'){R(g,x-w,y,w,15,'#3b5517');text(g,s,x-4,y+8,'#f6ecd0',13,'right',1)}else{g.strokeStyle=TINTE;g.lineWidth=2;g.setLineDash(ehr==='s'?[4,3]:[]);g.strokeRect(x-w+1,y+1,w-2,13);g.setLineDash([]);text(g,s,x-4,y+8,TINTE,13,'right',1)}}
function kopf(g,L,titel){var z=umbruch(g,titel,L.w-16,20,1),y=13;if(z.length>2)z=[z[0],z.slice(1).join(' ')];z.forEach(function(s){text(g,kuerze(g,s,L.w-16,20,1),8,y,ROT,20,'left',1);y+=18});return y+1}
// läuft a von 0 bis 1 in höchstens DAUER, ruft male(a) und danach nichts mehr
function lauf(male,opt){var t0=0,id=0,aus=false;function fertig(){T.zeichnungen++;male(1);if(opt.fertig)opt.fertig()}
 if(opt.sofort||ruhig()){fertig();return{dauer:0,halt:function(){}}}
 function bild(t){if(aus)return;if(!t0)t0=t;var a=Math.min(1,(t-t0)/DAUER);if(a>=1){fertig();return}T.zeichnungen++;male(1-(1-a)*(1-a));id=requestAnimationFrame(bild)}
 T.zeichnungen++;male(0);id=requestAnimationFrame(bild);return{dauer:DAUER,halt:function(){if(!aus){aus=true;cancelAnimationFrame(id);fertig()}}}}
// ── Nichts da: ehrlich leer, nie eine Null, die keiner gezählt hat
function leer(L,d,opt){var g=L.g,t=opt.t;return{ziel:null,male:function(a){g.clearRect(0,0,L.w,L.h);var y=opt.klein?8:kopf(g,L,t(d.titel))+6,h=L.h-y-12;R(g,12,y,L.w-24,2,LINIE);R(g,12,y+h-2,L.w-24,2,LINIE);R(g,12,y,2,h,LINIE);R(g,L.w-14,y,2,h,LINIE);
  for(var q=0;q<18;q+=2){R(g,14+q,y+2,2,2,LINIE);R(g,14,y+2+q,2,2,LINIE);R(g,14+q,y+2+Math.round(q/4)*2,2,2,LINIE);R(g,14+Math.round(q/4)*2,y+2+q,2,2,LINIE)}
  var m=y+h/2;text(g,t('ko.nichtsda'),L.w/2,m-10,TINTE,19,'center',1);umbruch(g,t('ko.nichtswitz'),L.w-50,16).slice(0,2).forEach(function(s,i){text(g,s,L.w/2,m+11+i*16,BLASS,16,'center')})}}}
// ── Balken: mehrere Dinge heute, mit Marke. Negatives geht von der Null nach links.
function balken(L,d,opt){var g=L.g,t=opt.t,W=(d.werte||[]).slice(0,6).map(function(e){return{k:t(e.k),n:gut(e.n),marke:gut(e.marke),ehr:e.ehr}}),n=W.length;if(!W.some(function(e){return e.n!=null}))return leer(L,d,opt);
 var A=achse(W.map(function(e){return e.n}).concat(W.map(function(e){return e.marke}))),hatMarke=W.some(function(e){return e.marke!=null}),lb=0,wz=0,zeig=Math.max(0,Math.min(n-1,opt.zeig|0)),S=W.map(function(e,i){return(i===zeig&&e.n!=null?'!':'')+wert(e.n,e.ehr)}),ehr=ehrVon(W.filter(function(e){return e.n!=null}).map(function(e){return e.ehr})),misch=ehr!=='s'&&W.some(function(e){return e.ehr==='s'}),ein=d.einheit?einheit(t,d.einheit):'';
 W.forEach(function(e,i){schrift(g,17,i===zeig);lb=Math.max(lb,g.measureText(e.k).width);wz=Math.max(wz,g.measureText(S[i]).width)});schrift(g,14);var el=ein?4+g.measureText(ein).width+6:2,x0=Math.max(Math.min(86,Math.ceil(lb)+12),Math.ceil(el+g.measureText(zahl(A.u)).width/2)),x1=L.w-Math.max(34,Math.ceil(wz)+10),X=function(v){return x0+(x1-x0)*((v-A.u)/(A.o-A.u))},x00=X(0),ziel=[x0-3,0];
 return{ziel:ziel,male:function(a){g.clearRect(0,0,L.w,L.h);var y=kopf(g,L,t(d.titel));
  // Legende: Balken und Marke mit Wort und Strichart
  var legY=y;R(g,8,y+3,14,8,BRAUN);text(g,t('ko.heute'),26,y+7,BLASS,15);if(hatMarke){var lx=26+g.measureText(t('ko.heute')).width+12;for(var q=0;q<3;q++)R(g,lx,y+q*5,3,3,TINTE);text(g,t('ko.marke'),lx+8,y+7,BLASS,15)}y+=19;if(misch){legGuess(g,t,8,y-2);y+=14}
  var unten=L.h-24,rh=Math.min(30,(unten-y)/n);W.forEach(function(e,i){var my=y+i*rh+rh/2,rot=i===zeig,bh=Math.min(16,rh-(rh<22?5:8)),name=kuerze(g,e.k,x0-10,17,rot),b=e.n==null?0:(X(e.n)-x00)*a,bx,bw;if(rot){ziel[1]=my;ziel[0]=Math.max(2,x0-6-g.measureText(name).width-6)}
   text(g,name,x0-6,my,rot?ROT:TINTE,17,'right',rot);R(g,x0,my-bh/2,x1-x0,bh,HELL);
   if(e.n){bw=Math.max(2,Math.abs(b));bx=b<0?x00-bw:Math.min(x00,x1-2);if(e.ehr==='s'){bw=Math.max(5,bw);if(b<0)bx=x00-bw;gestrichelt(g,bx,my-bh/2,bw,bh,rot?ROT:BLASS)}else{R(g,bx,my-bh/2,bw,bh,rot?ROT:BRAUN);if(rot)for(var s=4;s<bw-2;s+=7)R(g,bx+s,my-bh/2,2,bh,'#c85a5a')}}
   if(A.u<0)R(g,x00-1,my-rh/2,2,rh,TINTE);
   if(e.marke!=null){var mx=X(e.marke);for(var q=0;q<3;q++)R(g,mx-1,my-bh/2-3+q*((bh+4)/3),3,(bh+4)/3-2,TINTE)}
   if(a>=1)text(g,S[i],L.w-4,my,rot?ROT:TINTE,17,'right',rot)});
  maleAchse(g,L,A,X,unten,el);if(ein)text(g,ein,4,unten+13,BLASS,14);if(a>=1)stempel(g,ehr,L.w-2,legY)}}}
// ── Vergleich: vorher und nachher (oder Weg A gegen Weg B, dann d.namen:['key','key']). Der Schieber läuft von alt nach neu.
function vergleich(L,d,opt){var g=L.g,t=opt.t,P=(d.paare||[]).slice(0,5).map(function(e){return{k:t(e.k),vor:gut(e.vor),nach:gut(e.nach),ehr:e.ehr}}),n=P.length;if(!P.some(function(e){return e.vor!=null||e.nach!=null}))return leer(L,d,opt);
 var A=achse(P.map(function(e){return e.vor}).concat(P.map(function(e){return e.nach}))),zeig=Math.max(0,Math.min(n-1,opt.zeig|0)),ehr=ehrVon(P.map(function(e){return e.ehr})),misch=ehr!=='s'&&P.some(function(e){return e.ehr==='s'}),x0=22,x1=L.w-12,X=function(v){return x0+(x1-x0)*((v-A.u)/(A.o-A.u))},NA=(d.namen||['ko.vor','ko.nach']).map(function(k){return t(k)}),ein=d.einheit?einheit(t,d.einheit):'',ziel=[12,0];
 schrift(g,15);var b0=g.measureText(NA[0]).width,b1=g.measureText(NA[1]).width;schrift(g,13,1);var sb=g.measureText(STEMPEL[ehr]||'').width+14,eng=8+14+b0+12+14+b1+sb>L.w,platz=(L.w-48-(eng?0:sb))/2;
 return{ziel:ziel,male:function(a){g.clearRect(0,0,L.w,L.h);var y=kopf(g,L,t(d.titel)),lx=8,legY=y;
  NA.forEach(function(s,i){s=kuerze(g,s,platz,15);if(i)R(g,lx,y+3,9,9,BRAUN);else{R(g,lx,y+3,9,9,BLASS);R(g,lx+2,y+5,5,5,'#efe0b6')}text(g,s,lx+13,y+7,BLASS,15);lx+=25+g.measureText(s).width});y+=18;if(eng||misch){if(misch)legGuess(g,t,8,y-1);if(eng)legY=y-1;y+=15}
  var unten=L.h-24,rh=Math.min(34,(unten-y)/n),knapp=rh<24;
  // Wird es eng (fünf Paare, langer Titel), stehen Name, Schieber und Zahlen in einer Zeile statt übereinander
  if(knapp){var ln=0,lz=0;P.forEach(function(e,i){schrift(g,17,i===zeig);ln=Math.max(ln,g.measureText(e.k).width);lz=Math.max(lz,g.measureText((i===zeig?'!':'')+wert(e.nach,e.ehr)+wert(e.vor)).width)});x0=Math.round(14+Math.min(66,ln)+10);x1=Math.round(L.w-6-lz-31);ziel[0]=8}
  P.forEach(function(e,i){var o=y+i*rh,ty=knapp?o+rh/2:o+8,sy=Math.round(knapp?ty:o+Math.min(22,rh-6)),nx=knapp?14:22,rot=i===zeig,c=rot?ROT:BRAUN,ct=rot?ROT:TINTE,gs=e.ehr==='s';if(rot)ziel[1]=ty;
   // Zahlen rechts: alt, Pfeil (oder =), neu
   var sn=(rot?'!':'')+wert(e.nach,gs?'s':''),sv=wert(e.vor),rx=L.w-6;if(a>=1)text(g,sn,rx,ty,ct,17,'right',rot);schrift(g,17,rot);rx-=g.measureText(sn).width+5;
   if(d.namen)R(g,rx-7,ty-6,2,12,BLASS);else if(e.vor===e.nach){R(g,rx-9,ty-3,8,2,BLASS);R(g,rx-9,ty+1,8,2,BLASS)}else{R(g,rx-11,ty-1,10,2,BLASS);R(g,rx-5,ty-3,2,6,BLASS);R(g,rx-7,ty-5,2,10,BLASS)}rx-=16;text(g,sv,rx,ty,BLASS,17,'right');rx-=g.measureText(sv).width+8;text(g,kuerze(g,e.k,knapp?66:rx-nx,17,rot),nx,ty,ct,17,'left',rot);
   R(g,x0,sy-1,x1-x0,3,HELL);if(A.u<0)R(g,X(0)-1,sy-5,2,11,TINTE);
   if(e.vor!=null&&e.nach!=null){var p=X(e.vor),q=p+(X(e.nach)-p)*a;if(p!==q)strich(g,p,sy+.5,q,sy+.5,c,3,gs)}
   if(e.vor!=null){R(g,X(e.vor)-4,sy-4,9,9,rot?ROT:BLASS);R(g,X(e.vor)-2,sy-2,5,5,'#efe0b6')}
   if(e.nach!=null){var z=e.vor==null?X(e.nach):X(e.vor)+(X(e.nach)-X(e.vor))*a;if(gs)gestrichelt(g,z-5,sy-5,11,11,c);else{R(g,z-5,sy-5,11,11,'#efe0b6');R(g,z-4,sy-4,9,9,c);if(rot){R(g,z-1,sy-4,2,9,'#c85a5a')}}}});
  schrift(g,14);var el=ein?4+g.measureText(ein).width+6:2;maleAchse(g,L,A,X,unten,el);if(ein)text(g,ein,4,unten+13,BLASS,14);if(a>=1)stempel(g,ehr,L.w-2,legY)}}}
// ── Verlauf: ein Wert über Tage, höchstens zwei Linien
function verlauf(L,d,opt){var g=L.g,t=opt.t,Rn=d.reihen.slice(0,2),tx0=1e300,tx1=-1e300,v0=1e300,v1=-1e300;Rn.forEach(function(r){r.p.forEach(function(p){tx0=Math.min(tx0,p[0]);tx1=Math.max(tx1,p[0]);v0=Math.min(v0,p[1]);v1=Math.max(v1,p[1])})});
 // Die Marken sind nie feiner als rund ein Zwölftel des Werts, sonst sieht jedes Zittern nach Absturz aus
 var sp=v1-v0,gr=Math.max(sp*.5,Math.max(Math.abs(v0),Math.abs(v1))*.08),st=gr>0?rund(gr,[1,2,5,10]):1,u=Math.floor((v0-sp*.25)/st+1e-9)*st,o=Math.ceil((v1+sp*.15)/st-1e-9)*st,klein=opt.klein;if(u<0&&v0>=0)u=0;if(o>0&&v1<=0)o=0;if(o<=u)o=u+st;
 var M=[u,(u+o)/2,o],mb=0,zeig=Math.max(0,Math.min(Rn.length-1,opt.zeig|0));schrift(g,14);M.forEach(function(v){mb=Math.max(mb,g.measureText(zahl(v)).width)});var x0=Math.max(klein?26:30,Math.ceil(mb)+10),x1=L.w-(klein?10:12),ziel=[0,0];
 return{ziel:ziel,male:function(a){g.clearRect(0,0,L.w,L.h);var y=klein?6:kopf(g,L,t(d.titel))+4,unten=L.h-(klein?20:38),X=function(tg){return x0+(x1-x0)*(tx1===tx0?.5:(tg-tx0)/(tx1-tx0))},Y=function(v){return unten-(unten-y)*((v-u)/(o-u))};
  // Achsen mit Werten und Tagen, die Null als eigene Linie, wenn es darunter geht
  R(g,x0-2,y-2,2,unten-y+4,TINTE);R(g,x0-2,unten,x1-x0+6,2,TINTE);M.forEach(function(v){R(g,x0-6,Y(v)-1,4,2,TINTE);text(g,zahl(v),x0-8,Y(v),BLASS,14,'right');if(v>u)for(var q=x0+4;q<x1;q+=10)R(g,q,Y(v),3,1,LINIE)});if(u<0&&o>0){R(g,x0,Y(0),x1-x0,1,TINTE);if(M.every(function(v){return Math.abs(Y(v)-Y(0))>13}))text(g,'0',x0-8,Y(0),BLASS,14,'right')}
  text(g,t('ko.tag',{n:zahl(tx0)}),x0,unten+11,BLASS,14);text(g,zahl(tx1),x1,unten+11,BLASS,14,'right');
  var grenze=x0+(x1-x0+2)*a,LY=[];Rn.forEach(function(r,i){var rot=i===zeig,c=rot?ROT:BLASS,P=r.p,gs=r.ehr==='s';g.save();g.beginPath();g.rect(0,0,grenze,L.h);g.clip();
   for(var k=1;k<P.length;k++)strich(g,X(P[k-1][0]),Y(P[k-1][1]),X(P[k][0]),Y(P[k][1]),c,rot?3:2,gs);P.forEach(function(p,k){if(gs&&k===0&&P.length>1)return;R(g,X(p[0])-3,Y(p[1])-3,6,6,c);if(gs)R(g,X(p[0])-1,Y(p[1])-1,2,2,'#efe0b6')});g.restore();
   var e=P[P.length-1];if(rot){var m=P[Math.round((P.length-1)*.45)];ziel[0]=X(m[0]);ziel[1]=Y(m[1])+8;ziel[2]=1}
   if(a>=1&&!klein){var links=X(e[0])>L.w*.62,vp=P[P.length-2],ly=Y(e[1])+(i||vp&&Y(vp[1])>Y(e[1])+8?-12:13);if(ly>unten-8)ly=Y(e[1])-12;if(ly<y+6)ly=Y(e[1])+13;if(LY.some(function(q){return Math.abs(q[0]-X(e[0]))<50&&Math.abs(q[1]-ly)<14}))ly=ly+15<unten-6?ly+15:ly-15;LY.push([X(e[0]),ly]);text(g,wert(e[1],r.ehr),X(e[0])+(links?-8:8),ly,c,17,links?'right':'left',1)}});
  if(!klein){var ly=L.h-9,lx=8;schrift(g,14);var N=Rn.map(function(r){return t(r.k)+(r.ehr==='s'?'?':'')}),B=N.map(function(s){return g.measureText(s).width}),frei=L.w-12-Rn.length*30,zuviel=B.reduce(function(q,b){return q+b},0)>frei;Rn.forEach(function(r,i){var rot=i===zeig,c=rot?ROT:BLASS;strich(g,lx,ly,lx+20,ly,c,rot?3:2,r.ehr==='s');var s=zuviel?kuerze(g,N[i],Rn.length<2?frei:Math.max(frei/2,frei-B[1-i]),14):N[i];text(g,s,lx+24,ly,c,14);lx+=30+g.measureText(s).width});if(a>=1)stempel(g,ehrVon(Rn.map(function(r){return r.ehr})),x0+6,y,1)}
  else if(Rn.length>1&&a>=1)text(g,t('ko.strichel'),x1,y+6,BLASS,14,'right')}}}
// ── Karte: Orte nach ihrer Erdzelle (Raster 600 × 300, waagrecht geschlossen), der Faden zieht sich von Ort zu Ort. Gelände wird nicht gezeigt, weil keins in den Daten steht.
var GW=600,GH=300;
function karte(L,d,opt){var g=L.g,t=opt.t,alle=(d.orte||[]).slice(0,8),O=[],weg=[],i,j,k,zeig=Math.max(0,Math.min(alle.length-1,opt.zeig|0));
 alle.forEach(function(o,i){var ok=typeof o.k==='number'&&o.k===Math.floor(o.k)&&o.k>=0&&o.k<GW*GH;if(ok)O.push({i:i,s:t(o.name),cx:o.k%GW,cy:Math.floor(o.k/GW),rot:i===zeig});else weg.push(t(o.name))});if(!O.length)return leer(L,d,opt);
 // größte Lücke rund um die Welt suchen, damit Nachbarn über den Rand hinweg Nachbarn bleiben
 var xs=O.map(function(o){return o.cx}).sort(function(a,b){return a-b}),gap=-1,ab=xs[0];for(i=0;i<xs.length;i++){var q=(i+1<xs.length?xs[i+1]:xs[0]+GW)-xs[i];if(q>gap){gap=q;ab=xs[(i+1)%xs.length]}}O.forEach(function(o){o.cx=(o.cx-ab+GW)%GW});
 var oben=kopf(g,L,t(d.titel))+2,unten=L.h-(weg.length?22:8),ziel=[0,0,0],F=[];
 function lege(u){var x0=20,x1=L.w-20,y0=oben+16,y1=u-14,ax=1e9,bx=-1e9,ay=1e9,by=-1e9;O.forEach(function(o){ax=Math.min(ax,o.cx);bx=Math.max(bx,o.cx);ay=Math.min(ay,o.cy);by=Math.max(by,o.cy)});var m=Math.min((x1-x0)/Math.max(6,bx-ax),(y1-y0)/Math.max(4,by-ay));O.forEach(function(o){o.x=(x0+x1)/2+(o.cx-(ax+bx)/2)*m;o.y=(y0+y1)/2+(o.cy-(ay+by)/2)*m});
  // dicht beieinander: sanft auseinanderrücken, bis jeder Ort für sich steht
  for(var r=0;r<80;r++){var ruhe=true;for(i=0;i<O.length;i++)for(j=i+1;j<O.length;j++){var A=O[i],B=O[j],dx=B.x-A.x,dy=B.y-A.y,l=Math.hypot(dx,dy);if(l>=21)continue;ruhe=false;if(l<.01){dx=Math.cos(j*2.4);dy=Math.sin(j*2.4);l=1}var s=(21.5-Math.min(l,21))/2;A.x-=dx/l*s;A.y-=dy/l*s;B.x+=dx/l*s;B.y+=dy/l*s}O.forEach(function(o){o.x=Math.max(x0-4,Math.min(x1+4,o.x));o.y=Math.max(y0-4,Math.min(y1+4,o.y))});if(ruhe)break}O.forEach(function(o){o.x=Math.round(o.x);o.y=Math.round(o.y)})}
 function faeden(){F=[];(d.wege||[]).forEach(function(w){var a=O.filter(function(o){return o.i===w[0]})[0],b=O.filter(function(o){return o.i===w[1]})[0];if(!a||!b||a===b)return;var l=Math.hypot(b.x-a.x,b.y-a.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2+Math.min(12,l*.1),n=Math.ceil(l/1.4),p=[];for(var k=0;k<=n;k++){var z=k/n;p.push([Math.round(((1-z)*(1-z)*a.x+2*z*(1-z)*mx+z*z*b.x)/2)*2,Math.round(((1-z)*(1-z)*a.y+2*z*(1-z)*my+z*z*b.y)/2)*2])}F.push(p)})}
 // Namen an die Orte, ohne Überdeckung. Geht das nicht für alle, bekommen alle eine Nummer und eine Liste darunter.
 function namen(u){var K=[],nr=O.slice().sort(function(a,b){return(b.rot?1:0)-(a.rot?1:0)});for(var q=0;q<nr.length;q++){var o=nr[q],s=(o.rot?'!':'')+o.s;schrift(g,16,o.rot);var w=g.measureText(s).width,best=null,V=[[11,-7,0],[-w/2,10,1],[-w/2,-24,1],[-11-w,-7,o.rot?90:2],[8,6,3],[8,-20,3],[-8-w,6,o.rot?60:4],[-8-w,-20,4]];
   V.forEach(function(v){var x=o.x+v[0],y=o.y+v[1],p=v[2];if(x<8||x+w>L.w-8||y<oben+2||y+14>u-2)return;if(x+w>L.w-34&&y<oben+28)return;for(var i=0;i<O.length;i++)if(O[i]!==o&&x<O[i].x+10&&x+w>O[i].x-10&&y<O[i].y+9&&y+14>O[i].y-9)return;for(i=0;i<K.length;i++)if(x<K[i].x+K[i].w+4&&x+w>K[i].x-4&&y<K[i].y+14&&y+14>K[i].y)return;F.forEach(function(f){for(var i=0;i<f.length;i+=3)if(f[i][0]>x-1&&f[i][0]<x+w+1&&f[i][1]>y+1&&f[i][1]<y+13)p+=6});if(!best||p<best.p)best={x:x,y:y,w:w,p:p,s:s,o:o}});if(!best||best.p>70)return null;K.push(best)}return K}
 lege(unten);faeden();var K=namen(unten),zeilen=0;if(!K){zeilen=Math.ceil(O.length/2);unten-=zeilen*15+2;lege(unten);faeden()}
 O.forEach(function(o){if(o.rot){ziel[0]=o.x-10;ziel[1]=o.y+4}});if(!O.some(function(o){return o.rot}))ziel=null;var ges=F.reduce(function(s,f){return s+f.length},0);
 return{ziel:ziel,male:function(a){g.clearRect(0,0,L.w,L.h);kopf(g,L,t(d.titel));
  // Kartenblatt: vier Töne, Knicke, abgegriffene Ecken, Netz, Windrose
  var x,y,w=L.w-8,h=unten-oben;R(g,4,oben,w,h,BLASS);R(g,6,oben+2,w-4,h-4,'#e2cf9c');R(g,6,oben+2,w-4,2,'#f0e2b8');for(k=0;k<70;k++)R(g,8+(k*k*7+k*53)%(w-12),oben+6+(k*k*13+k*29)%Math.max(1,h-12),k%3?2:4,2,k%2?'#d6c08a':'#ead9ac');for(x=36;x<L.w-10;x+=30)for(y=oben+20;y<unten-6;y+=30)R(g,x,y,2,2,LINIE);R(g,4+Math.round(w/3),oben+2,1,h-4,'#cdb681');R(g,4+Math.round(w*2/3),oben+2,1,h-4,'#cdb681');R(g,6,unten-10,8,8,'#d0b87f');R(g,6,unten-6,4,4,'#bfa368');
  var rx=L.w-19,ry=oben+18;text(g,t('ko.nord'),rx+1,oben+9,BLASS,14,'center');R(g,rx,ry-2,2,14,BLASS);R(g,rx-4,ry+4,10,2,BLASS);R(g,rx-2,ry,6,2,BLASS);
  // Fäden nacheinander, Schatten darunter
  var rest=Math.ceil(ges*a);F.forEach(function(f){var m=Math.min(f.length,rest);rest-=m;if(m<1)return;for(var k=0;k<m;k++)R(g,f[k][0],f[k][1]+2,2,2,'#00000030');for(k=0;k<m;k++)R(g,f[k][0],f[k][1],2,2,k%7===3?'#8a5c30':BLASS)});
  O.forEach(function(o){var c=o.rot?ROT:'#74552f',x=o.x,y=o.y;R(g,x-8,y+7,17,2,'#00000030');if(K){R(g,x-7,y-2,15,10,TINTE);R(g,x-5,y-4,11,2,TINTE);R(g,x-3,y-7,7,3,TINTE);R(g,x-5,y,11,6,'#efe0b6');R(g,x-5,y-2,11,2,c);R(g,x-3,y-4,7,2,c);R(g,x-1,y-6,3,2,c);R(g,x-1,y+2,3,4,TINTE);if(o.rot){R(g,x+4,y-15,2,9,TINTE);R(g,x+6,y-15,6,5,ROT);R(g,x+6,y-15,2,5,'#c85a5a')}}
   else{R(g,x-8,y-8,17,16,TINTE);R(g,x-6,y-6,13,12,c);text(g,String(o.i+1),x+1,y+1,'#f6ecd0',16,'center',1)}});
  if(K)K.forEach(function(e){R(g,e.x-2,e.y,e.w+4,14,'#e2cf9ce0');text(g,e.s,e.x,e.y+7,e.o.rot?ROT:TINTE,16,'left',e.o.rot)});
  else O.forEach(function(o,q){var sp=Math.floor(q/zeilen),lx=8+sp*(L.w/2-4),ly=unten+10+(q%zeilen)*15;text(g,(o.rot?'!':'')+(o.i+1)+' '+kuerze(g,o.s,L.w/2-34,15,o.rot),lx,ly,o.rot?ROT:TINTE,15,'left',o.rot)});
  if(weg.length)text(g,kuerze(g,t('ko.ohneort',{n:weg.join(', ')}),L.w-14,15),8,L.h-9,BLASS,15)}}}
// ── Tafel 1: Tagesordnung aus den Überschriften, damit man weiß, wie lang es wird
function agenda(L,d,opt){var g=L.g,t=opt.t,ziel=[18,0];return{ziel:ziel,male:function(a){g.clearRect(0,0,L.w,L.h);var y=kopf(g,L,d.titel)+2;text(g,t('ko.agenda'),8,y+7,BLASS,15);R(g,8,y+17,L.w-16,2,LINIE);y+=26;
  d.punkte.forEach(function(s,i){if(a*d.punkte.length<i+.3)return;var z=umbruch(g,s,L.w-44,17),rot=i===d.punkte.length-1;if(i===0)ziel[1]=y+9;R(g,8,y,18,18,rot?ROT:BRAUN);text(g,String(i+1),17,y+10,'#f6ecd0',17,'center',1);z.slice(0,2).forEach(function(q,k){text(g,q,34,y+9+k*16,rot?ROT:TINTE,17,'left',rot)});y+=Math.max(1,Math.min(2,z.length))*16+11});
  }}}
T.zeige=function(el,d,opt){opt=opt||{};opt.t=opt.t||function(k){return k};var L=leinwand(el),art=d.art;
 if(art==='verlauf'){var Rn=(d.reihen||[]).map(function(r){return{k:r.k,ehr:r.ehr,p:(r.p||[]).filter(function(p){return p&&gut(p[0])!=null&&gut(p[1])!=null}).map(function(p){return[gut(p[0]),gut(p[1])]}).sort(function(a,b){return a[0]-b[0]}).slice(-31)}}),gz=Rn[opt.zeig|0];Rn=Rn.filter(function(r){return r.p.length});if(Rn.indexOf(gz)>=0)opt.zeig=Rn.indexOf(gz);d={art:art,titel:d.titel,einheit:d.einheit,reihen:Rn};
  // Für einen Verlauf braucht es mindestens drei Tage Werte. Fehlen sie, nimmt der Baukasten von selbst Balken.
  if(!Rn.some(function(r){return r.p.length>=3})){d={titel:d.titel,einheit:d.einheit,werte:Rn.map(function(r){return{k:r.k,n:r.p[r.p.length-1][1],ehr:r.ehr}})};art='balken'}}
 // KO12: Orte auf dem großen Globus (komitee/globus.js), wenn die Bühne ihn anbietet und das Gerät ihn kann. Die flache Karte bleibt der Ersatz
 if(art==='karte'&&opt.globus&&!opt.sofort&&self.L4KOGLOBUS&&L4KOGLOBUS.da()){var flach=Object.assign({},opt,{globus:false}),gb=L4KOGLOBUS.tafel(el,d,{t:opt.t,zeig:opt.zeig,ersatz:function(){return T.zeige(el,d,flach)}});if(gb)return gb}
 var B={balken:balken,vergleich:vergleich,verlauf:verlauf,karte:karte,agenda:agenda}[art]||leer,b=B(L,d,opt);b.male(1);T.zeichnungen++;var l=lauf(b.male,opt);return{ziel:b.ziel,dauer:l.dauer,halt:l.halt,art:art}};
T.STEMPEL=STEMPEL;T.zahl=zahl;T.wert=wert;self.L4KOTAFEL=T})();
