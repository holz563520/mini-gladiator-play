// WAS DIE DATEI TUT: Bewegte Bilder der Überraschungen Gruppe D, Haus und Nacht (Schritt NA18b, NACHTARBEIT_FAHRPLAN.md): Gewitter, Vollmond, Nebel, Hahn, undichtes Dach, angebrannter Topf, umgefallene Kerze,
// Nachtwächter, klappernde Läden, Zwiebeln, dazu neu: die kippende Statue, der Schaukelstuhl, die Katze und die Vasen. Jede ist ohne Text zu erkennen und spielt die gewählte Antwort zu Ende (q.w, q.gut, q.a).
// Hahn und Katze sind die echten Tiere aus hahn-engine.js und katze.js, Statue und Schatten die echten Figuren. Malkasten, Felder und q in nachtueber/buehne.js (anmelden).
(function(root){
'use strict';
var T=root.AT3NACHTBUEHNE,H=root.AT3NACHTHAUS;if(!T||!H)return;
var R=T.R,K=T.K,sh=T.sh,hs=T.hs,oval=T.oval,linie=T.linie,teil=T.teil,mal=T.mal,bild=T.bild,kl=T.kl,glatt=T.glatt,O=T.O,GOLD=T.GOLD,sin=Math.sin,cos=Math.cos,abs=Math.abs;
var WFY=120;
var an=T.anmelden;
function ja(q,w){return q.w===w&&q.a>0&&q.gut}
function nein(q,w){return q.w===w&&q.a>0&&!q.gut}
// Fenster des Raums, das der Stelle x am nächsten ist; Höfe haben keins
function fenster(q,x){var L=q.P&&q.P.fenster||[],b=null;L.forEach(function(f){if(!b||abs(f.x+f.w/2-x)<abs(b.x+b.w/2-x))b=f});return b}
function imFenster(g,f,male){g.save();g.beginPath();if(f.rund){g.moveTo(f.x,f.y+f.h);g.lineTo(f.x,f.y+f.w/2);g.arc(f.x+f.w/2,f.y+f.w/2,f.w/2,Math.PI,0);g.lineTo(f.x+f.w,f.y+f.h)}else g.rect(f.x,f.y,f.w,f.h);g.clip();male();g.restore();R(g,f.x+f.w/2-1,f.y,2,f.h,'#2a1a12');R(g,f.x,f.y+f.h/2-1,f.w,2,'#2a1a12')}
// Schlagschatten eines Mannes auf dem Boden, weg vom Fenster
function schlag(q,g,k,lx,al,lang){var f=T.mann(q,k),s=f&&q.streifen(f.id);if(!s||f.weg)return;var c=T.faerbe(q,s,'schw'+k,'#04030c'),m=s.k||1,col=f.u&&f.u.col!=null?f.u.col:8;g.save();g.globalAlpha*=al;g.translate(f.x+(f.u&&f.u.dx||0),f.y);g.transform(1,0,kl((lx-f.x)/110,-1.3,1.3),-(lang||.85),0,0);g.imageSmoothingEnabled=false;g.drawImage(c,col*s.cw,f.di*s.ch,s.cw,s.ch,-s.ax*m,-s.ay*m,s.cw*m,s.ch*m);g.restore()}
function regen(g,t,x0,y0,w,h,n,al){for(var i=0;i<n;i++){var u=(t*1.9+hs(i,1))%1,x=x0+hs(i,2)*(w+30)-u*18,y=y0-12+u*(h+14);R(g,x,y,.8,7,'rgba(170,200,240,'+al+')');R(g,x-.7,y+7,.8,4,'rgba(170,200,240,'+al+')')}}

// 31 Gewitter: Blitz im Fenster, das ganze Zimmer wird weiß mit harten Schatten; genau im Donner fällt dem Mann die Vase aus der Hand
an('thunder',{z:1.5,wo:[250,232],rad:20,ort:function(q){var f=fenster(q,260),x=f?f.x+f.w/2:260,p=q.frei(kl(x,140,400),228,16);q.merk.f=f;return p},kamera:function(q){var f=q.merk.f;return{x:kl(((f?f.x+f.w/2:q.x)+q.x)/2,175,345),y:128,z:1.48}},
 plan:function(q,L){T.stelle(q,L,[[-22,4,0],[26,8,1],[-62,12,0]])},
 takt:function(q){var u=q.t%4;q.merk.u=u;q.merk.b=u<.1||u>.2&&u<.3?1:u<.55?1-(u-.3)/.25:0;if(q.merk.b<0||u>.1&&u<.2)q.merk.b=u>.1&&u<.2?.25:0;q.merk.d=u>1.3&&u<1.95;if(u>1.3&&u<1.4)q.ruck(.35);
  T.halt(q,0,{col:u>1.3&&u<2.2?11:u<.5?10:8,dreh:q.merk.d?.05*sin(q.t*30):0});T.halt(q,1,{col:u<.5?11:q.merk.d?9:8});T.halt(q,2,{col:q.merk.d?9:10})},
 figuren:function(q){var u=q.merk.u,f=T.mann(q,0),x=q.x-6,y=q.y+7,L=[];if(q.merk.b>.05)L.push(teil(260,112,520,4,function(g){for(var k=0;k<3;k++)schlag(q,g,k,q.merk.f?q.merk.f.x+q.merk.f.w/2:380,.75*q.merk.b,1)}));
  L.push(teil(x,y,50,60,function(g){if(!f||f.p.length)return;var v=bild(q,'vase',40,44,function(g){vase(g,0,0,1.15,'#3f7aa0')});if(u<1.05)mal(g,v,x+2,y-20);else if(u<1.35)mal(g,v,x+3,y-20+Math.pow((u-1.05)/.3,2)*20,{dreh:(u-1.05)*2});else for(var i=0;i<16;i++){var a=Math.min(1,(u-1.35)*3),d=hs(i,1)-.5;K(g,x+d*52*a,y-sin(a*3.14)*22*hs(i,2)-hs(i,4)*4+2,2+hs(i,3)*4,2+hs(i,5)*2,i%3?'#3f7aa0':'#e8dcc0')}}));return L},
 vorn:function(q,g){var f=q.merk.f,b=q.merk.b||0,u=q.merk.u||0;T.dunkel(g,.30*(1-b));function blitz(x,y,h,s,dick){var px=x,py=y,i,n=7;for(i=0;i<n;i++){var nx=x+(hs(i,s)-.5)*h*.42,ny=y+h*(i+1)/n;linie(g,px,py,nx,ny,'#8ab4ff',dick+3);linie(g,px,py,nx,ny,'#ffffff',dick);if(i===2||i===4){linie(g,nx,ny,nx+(i===2?-1:1)*h*.22,ny+h*.2,'#cfe0ff',dick*.7)}px=nx;py=ny}}
  if(f)imFenster(g,f,function(){R(g,f.x,f.y,f.w,f.h,b>.3?'#5a78c8':'#121a3a');if(b>.05){g.save();g.globalAlpha*=Math.min(1,b*1.5);blitz(f.x+f.w*.6,f.y-2,f.h+4,Math.floor(q.t/4)%5+1,3);g.restore()}else{oval(g,f.x+f.w*.3,f.y+8,16,6,'#26305a');oval(g,f.x+f.w*.8,f.y+13,14,5,'#1e2850')}regen(g,q.t,f.x,f.y,f.w,f.h,26,.8)});
  else{if(b>.05){g.save();g.globalAlpha*=Math.min(1,b*1.5);blitz(q.x+40,0,96,3,3);g.restore()}regen(g,q.t,0,0,520,340,150,.5)}
  if(b>.02){g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(120,150,230,'+.34*b+')';g.fillRect(0,0,520,360);g.restore();if(f)T.hell(g,f.x+f.w/2,WFY,150,.32*b,'180,205,255')}
  if(q.merk.d){var s=(u-1.3)/.65;g.save();g.globalAlpha*=1-s;for(var k=0;k<3;k++){var yy=22+k*9,xx=q.x-90+k*20;for(var i=0;i<22;i++)R(g,xx+i*8,yy+((i&1)?0:6)+sin(q.t*60+i)*1.5,7,2.5,['#ffe9a0','#ffc860','#f0a040'][k])}g.restore()}}});
function vase(g,x,y,k,c,m){c=c||'#a8583c';[[1,O],[0,c]].forEach(function(p){var e=p[0];oval(g,x,y-10*k,7*k+e,8*k+e,p[1]);R(g,x-4*k-e,y-4*k-e,8*k+2*e,4*k+2*e,p[1]);R(g,x-3*k-e,y-22*k-e,6*k+2*e,6*k+2*e,p[1]);R(g,x-5*k-e,y-24*k-e,10*k+2*e,2.5*k+2*e,p[1])});oval(g,x-2.6*k,y-12*k,2*k,4*k,sh(c,1.35));R(g,x-6.5*k,y-11*k,13*k,1.5*k,m||'#f0dcae');for(var i=-5;i<6;i+=2.5)R(g,x+i*k,y-8.5*k,1.2*k,1.2*k,m||'#f0dcae');R(g,x-5*k,y-24*k,10*k,.8*k,sh(c,1.4));oval(g,x+4*k,y-9*k,1.6*k,5*k,sh(c,.7))}

// 32 Vollmond: Die Wolken gehen auf und ein Lichtkegel wie auf der Bühne folgt genau dem Mann auf Zehenspitzen
an('full-moon',{z:1.5,ort:function(q){var f=fenster(q,260);q.merk.f=f;return q.frei(kl(f?f.x+f.w/2-20:270,160,370),236,22)},kamera:function(q){return{x:kl(q.x+10,175,345),y:142,z:1.5}},plan:function(q,L){T.stelle(q,L,[[-20,6,0]])},
 takt:function(q){var u=q.t%8,x=u<3?-34+u/3*78:u<4?44:u<7?44-(u-4)/3*78:-34,g=u<3||u>=4&&u<7,st=g&&(u%1)<.62,p=g?Math.floor(u)+Math.min(1,(u%1)/.62):0;if(g){var a=u<3?-34:44,b=u<3?44:-34;x=a+(b-a)*((u<3?p:p-4)/3)}q.merk.x=x+20;var sch=q.w==='e1'&&q.a>0;T.halt(q,0,{dx:x+20,di:u<3.5?0:1,col:sch?9:st?Math.floor(u*8)%8:g?2:11,dy:st?-1.5:0});q.merk.auf=sch?1-glatt(q.a):glatt(q.seit/1.6)},
 figuren:function(q){return[teil(q.x,q.y-20,520,4,function(g){schlag(q,g,0,q.merk.f?q.merk.f.x+q.merk.f.w/2:370,.7*(q.merk.auf||0),.9)})]},
 vorn:function(q,g){var f=q.merk.f,m=T.mann(q,0),au=q.merk.auf||0,mx=m?m.x+(m.u?m.u.dx:0):q.x,my=m?m.y:q.y,fx=f?f.x+f.w/2:kl(q.x+110,60,480),fy=f?f.y+f.h/2:20;
  // Dunkel mit ausgespartem Kegel, ein einziger Pfad
  if(au<.98){g.fillStyle='rgba(5,6,30,'+(.62*(1-au)).toFixed(3)+')';g.fillRect(-10,-10,540,380)}if(au>.02){g.fillStyle='rgba(5,6,30,'+(.62*au).toFixed(3)+')';g.beginPath();g.rect(-10,-10,540,380);g.moveTo(fx-6,fy);g.lineTo(fx+6,fy);g.lineTo(mx+30,my);g.ellipse(mx,my,34,13,0,-.5,Math.PI+.5);g.lineTo(mx-30,my);g.closePath();g.fill('evenodd')}
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha*=.24*au;g.fillStyle='#b8ccff';g.beginPath();g.moveTo(fx-6,fy);g.lineTo(fx+6,fy);g.lineTo(mx+30,my);g.lineTo(mx-30,my);g.fill();g.globalAlpha*=1.5;g.beginPath();g.ellipse(mx,my,34,13,0,0,7);g.fill();g.restore();
  for(var i=0;i<14;i++){var u=(q.t*.06+hs(i,1))%1;R(g,fx+(mx-fx)*u+(hs(i,2)-.5)*50*u,fy+(my-fy)*u+sin(q.t+i)*3,1,1,'rgba(230,238,255,'+.8*au+')')}
  function mond(x,y,r){T.hell(g,x,y,r*2.6,.5*au,'170,195,255');oval(g,x,y,r,r,'#f7f4de');[[-.35,-.2,.2],[.25,.1,.26],[-.1,.45,.16],[.4,-.4,.12],[-.5,.3,.1]].forEach(function(k){oval(g,x+k[0]*r,y+k[1]*r,k[2]*r,k[2]*r,'#d2cdb0')});var d=au*r*2.1;[-1,1].forEach(function(s){if(d<r*1.9)for(var i=0;i<4;i++)oval(g,x+s*(d+r*.35+i*5),y-r*.6+i*r*.42,r*.75,r*.36,i&1?'#3a4678':'#2c3666')})}
  if(f)imFenster(g,f,function(){R(g,f.x,f.y,f.w,f.h,'#18224c');mond(fx,fy,f.w*.42)});else{g.save();g.beginPath();g.rect(0,0,520,34);g.clip();mond(fx,18,15);g.restore()}}});

// 33 Nebel: Er kriecht herein, es bleiben nur Köpfe; einer läuft gegen die Wand. Auch draußen in der Gasse
var BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function schwade(q,key,w,h,s,c){return bild(q,key,w,h,function(g){for(var j=0;j<h*2;j++)for(var i=0;i<w*2;i++){var x=i/2-w/2,y=j/2-h+6,u=1-abs(x)/(w/2),v=1-abs(y+h/2-6)/(h/2),d=Math.min(1,u*2.2)*v*(.62+.38*sin(x/23+s)*sin(y/9+x/41+s*2));d=Math.floor(d*7+BAY[(j&3)*4+(i&3)]/16)/7;if(d>0){g.globalAlpha=Math.min(1,d);R(g,x,y,.5,.5,c)}}g.globalAlpha=1},1)}
an('fog',{z:1.55,rad:26,ort:function(q){return q.S.b?q.frei(270,236,30):[250,262]},kamera:function(q){return{x:kl(q.x,170,350),y:q.S.b?150:196,z:1.55}},plan:function(q,L){T.stelle(q,L,[[-34,2,0],[2,8,0],[38,4,1],[70,12,0]])},
 takt:function(q){var a=q.t%2.4;T.halt(q,0,{col:Math.floor(q.t*4)%8,dx:sin(q.t*.8)*6,dreh:.08});T.halt(q,1,{col:10,dreh:.05*sin(q.t*2)});T.halt(q,2,{di:a<1.2?1:0,col:11,dx:a<.25?-a*24:a<.5?-6+(a-.25)*24:0})},
 figuren:function(q){var L=[],i;for(i=0;i<2;i++)(function(i){L.push(teil(q.x,q.y-24+i*24,520,40,function(g){var c=schwade(q,'n'+(i%3),240,44,i*2.1,['#a4aecc','#8c97ba','#b4bdd6'][i%3]);for(var k=0;k<3;k++){var x=((q.t*(7+i*3)*(i&1?-1:1)+k*210+i*70)%630+630)%630-60;if(abs(x-q.x)<330)mal(g,c,x,q.y-12+i*24,{al:.95})}}))})(i);return L},
 vorn:function(q,g){g.fillStyle='rgba(136,148,186,.34)';g.fillRect(0,0,520,360);var c=schwade(q,'v',300,96,3.3,'#a8b2d0'),c2=schwade(q,'v2',300,96,5.9,'#8d98bc');for(var k=0;k<3;k++){if(k<2||q.t%80<40)mal(g,c2,((q.t*6+k*270)%810)-140,q.y-26,{al:.85});mal(g,c,520-((q.t*12+k*270)%810)+140,q.y+52,{al:.95})}
  [0,1,2].forEach(function(k){var f=T.mann(q,k);if(f&&f.u&&!q.w&&(q.t+k*1.3)%4<1.6){q.Z.text(g,'?',f.x+(f.u.dx||0)+3,f.y-60-sin(q.t*3+k)*2,20,'#14101a');q.Z.text(g,'?',f.x+(f.u.dx||0)+2,f.y-61-sin(q.t*3+k)*2,20,'#ffe9a0')}})}});

// 34 Hahn ohne Zeitgefühl: der echte Hahn auf dem Säulenstumpf, denkt an die Sonne, draußen steht der Mond
an('early-rooster',{z:2,rad:34,plan:function(q,L){T.stelle(q,L,[[52,6,1],[-60,8,0]])},kamera:function(q){return{x:q.x+2,y:q.y-48,z:1.95}},
 takt:function(q){T.hahn(q);var u=q.t%3.4;q.merk.k=q.w&&q.a>0&&q.gut&&q.w!=='e1'?0:u>1&&u<2.5?1:0;q.merk.u=u;var ab=q.w==='e3'&&ja(q,'e3');T.halt(q,0,ab?{col:10,dx:-24}:{col:q.merk.k?9:10,dreh:q.merk.k?.12:-.06,dx:q.merk.k?3:-3});T.halt(q,1,{col:q.merk.k?9:11,dreh:q.merk.k?-.1:0})},
 figuren:function(q){var x=q.x,y=q.y,k=q.merk.k,u=q.merk.u||0,ab=q.w==='e3'&&ja(q,'e3');return[teil(x,y,60,90,function(g){T.schatten(g,x,y+2,46);mal(g,bild(q,'s',60,60,function(g){K(g,-18,-6,36,7,'#b8b0a0');K(g,-14,-34,28,28,'#a8a090');for(var i=-11;i<14;i+=5){R(g,i,-33,1.5,26,'#7e776a');R(g,i+1.5,-33,1,26,'#ccc4b4')}K(g,-18,-40,36,6,'#c4bcac');R(g,-7,-40,3,3,'#e8e4da');R(g,9,-39,2,4,'#e8e4da')}),x,y);var c=q.D.hahn;if(ab&&q.a>.25){var h=abs(sin(q.a*9))*4;mal(g,bild(q,'sack',50,50,function(g){T.sack(g,0,0,32,34,3,'#8a6c42')}),x,y-40-h,{dreh:sin(q.a*20)*.08});return}
    if(c){var f=k?u%.3<.15?2:3:u>.65&&u<1?1:0;g.imageSmoothingEnabled=false;g.drawImage(c,f*88,0,88,88,x-22,y-40-38+ (k?-1:0),44,44)}
    if(q.w==='e2'&&q.a>0)for(var i=0;i<10;i++){var v=Math.min(1,q.a*1.6-hs(i,1)*.4);if(v>0)R(g,x+48-(48-(hs(i,2)-.3)*24)*v,y-30-sin(v*3.14)*22-10*v,1.5,1.5,'#f3d383')}})]},
 vorn:function(q,g){var x=q.x,y=q.y,k=q.merk.k;if(k){T.schall(g,x+16,y-68,q.t,{w:-.5,auf:.75,r0:6,r:46,c:'#ffd060',v:1.7});T.note(g,x+48+sin(q.t*9)*3,y-88,'#ff8a5a',.9)}
  // Gedankenblase mit strahlender Sonne, daneben der Mond, wie er wirklich steht
  if(!q.w){T.blase(g,x-42,y-104,34,26,x-6,y-74);var a=q.t*.6;for(var i=0;i<10;i++){var w=a+i*.628;linie(g,x-42+cos(w)*10,y-104+sin(w)*10,x-42+cos(w)*14.5,y-104+sin(w)*14.5,'#f0a030',1.6)}oval(g,x-42,y-104,8,8,'#c87818');oval(g,x-42,y-104,7,7,'#ffd040');oval(g,x-44,y-106,2.5,2.5,'#fff0a0');
   K(g,x+30,y-122,30,34,'#101840','#5a3a20');oval(g,x+45,y-108,8,8,'#f7f4de');oval(g,x+48.5,y-110,7,7,'#101840');[[34,-118],[55,-95],[36,-94],[54,-117]].forEach(function(s,i){if(sin(q.t*2+i*2)>-.5)R(g,x+s[0],y+s[1],1.2,1.2,'#e8ecff')});R(g,x+44.5,y-122,1,34,'#5a3a20')}
  if(k&&q.nr!=null&&q.bett(q.nr)){var b=q.bett(q.nr);T.ausruf(g,b.x,b.y-40)}}});

// 35 Das Dach ist undicht: Helm, Topf und Nachttopf fangen im Takt, der Mann hüpft dazwischen und bekommt jeden vierten auf den Kopf
an('leaking-roof',{z:1.65,rad:40,ort:function(q){var p=q.frei(275,240,44);return p},kamera:function(q){return{x:kl(q.x,160,360),y:q.y-58,z:1.8}},plan:function(q,L){T.stelle(q,L,[[-22,14,0],[100,12,1]])},
 takt:function(q){var b=q.t*2,i=Math.floor(b)%4,u=b%1,P=[-22,16,-22,16];q.merk.i=i;var x0=P[(i+3)%4],x1=P[i],s=glatt(u*2.2);T.halt(q,0,{dx:x0+(x1-x0)*s+22-22,dy:-sin(Math.min(1,u*2.2)*3.14)*9,di:x1>x0?0:1,col:u<.45?2:8,dreh:u<.45?(x1>x0?.1:-.1):0});T.halt(q,1,{col:10,dreh:.05*sin(q.t*12.56)})},
 figuren:function(q){var x=q.x,y=q.y,N=[[-58,0,0],[-3,-8,1],[52,2,2],[-3,34,3]],L=[];L.push(teil(x,y-14,160,6,function(g){[[-58,8],[-3,0],[52,10],[-3,42]].forEach(function(p,i){oval(g,x+p[0],y+p[1]-4,27,8,'rgba(20,40,90,.6)');oval(g,x+p[0]-5,y+p[1]-6,17,3,'rgba(150,180,230,.35)')})}));
  N.forEach(function(p,n){L.push(teil(x+p[0],y+p[1],34,30,function(g){mal(g,bild(q,'g'+n,44,36,[function(g){// Helm, verkehrt herum
     oval(g,0,-7,12,9,O);oval(g,0,-7,11,8,'#8d929c');R(g,-12,-17,24,8,'rgba(0,0,0,0)');g.clearRect(-14,-20,28,10);K(g,-13,-12,26,4,'#c8963a');R(g,-10,-13,20,2,'#5a86c0');R(g,-5,-7,3,5,'#c4c8d2');K(g,-3,1,6,4,'#c8443a')},
    function(g){K(g,-11,-15,22,15,'#a8583c');K(g,-13,-18,26,4,'#c87050');R(g,-10,-18,20,1.5,'#5a86c0');R(g,-8,-12,2,9,'#d08a68')},
    function(g){K(g,-10,-10,20,10,'#e0dccf');K(g,-13,-13,26,4,'#f4f0e4');K(g,12,-9,6,2,'#e0dccf');K(g,16,-9,2,6,'#e0dccf');R(g,-10,-13,20,1.5,'#5a86c0');T.herz(g,0,-5,.9,'#e8506a')},
    function(g){K(g,-13,-16,26,16,'#7a5630');for(var i=-9;i<13;i+=5)R(g,i,-15,.7,14,'#4a3018');K(g,-14,-13,28,2.5,'#6a6e78');K(g,-14,-4,28,2.5,'#6a6e78');R(g,-11,-17,22,1.5,'#5a86c0')}][n]),x+p[0],y+p[1],{sx:1.35,sy:1.35});
    // Tropfen: fällt im eigenen Takt, Spritzer und Ring
    var u=(q.t-n*.5+4)%1,fall=u<.5?u/.5:-1,yt=60,yb=y+p[1]-23;R(g,x+p[0]-.4,yt,.8,yb-yt,'rgba(150,195,240,.22)');var vb=(u+.5)%1;if(vb<.5){var y2=yt+(yb-yt)*vb*vb*4*.9;R(g,x+p[0]-1,y2-6,2,6,'rgba(168,212,255,.6)')}if(fall>=0){var yy=yt+(yb-yt)*fall*fall;R(g,x+p[0]-1.5,yy-14,3,8,'#1c2c50');oval(g,x+p[0],yy-4,3.5,4.5,'#1c2c50');R(g,x+p[0]-.8,yy-13,1.6,8,'#a8d4ff');oval(g,x+p[0],yy-4,2.6,3.6,'#a8d4ff');R(g,x+p[0]-1.5,yy-5,1.2,2.5,'#f0faff')}else if(u<.8){var v=(u-.5)/.3;for(var i=0;i<6;i++)oval(g,x+p[0]+(i-2.5)*7*v,yb-sin(v*3.14)*(17-abs(i-2.5)*3),1.4,1.8,'#c8e8ff');g.save();g.globalAlpha*=1-v;K(g,x+p[0]-4-v*8,yb-.5,8+v*16,1,'#e4f4ff');g.restore()}}))});return L},
 vorn:function(q,g){var x=q.x,y=q.y;[-58,-3,52].forEach(function(p,n){oval(g,x+p,3,26,9,'rgba(20,16,30,.55)');oval(g,x+p,3,17,6,'rgba(60,80,120,.6)');for(var i=0;i<3;i++){var u=(q.t*.8+i/3+n*.2)%1;R(g,x+p-3+i*3,6+u*3,1.5,2+u*3,'#a8d4ff')}});
  for(var n=0;n<4;n++){var u=(q.t-n*.5+4)%1;if(u>.5){var p=[[-58,0],[-3,-8],[52,2],[-3,34]][n],v=(u-.5)/.5;g.save();g.globalAlpha*=1-v;T.note(g,x+p[0]+17,y+p[1]-30-v*16,['#8ad0ff','#ffd060','#ff9ab0','#b8f080'][n],1.1);g.restore()}}}});

// 36 Angebrannt: Der Kessel auf dem Dreibein raucht schwarz, darin schwimmen Knochen, Kelle und ein Stiefel
an('burning-pot',{z:1.8,rad:40,plan:function(q,L){T.stelle(q,L,[[54,6,1],[-56,8,0]])},kamera:function(q){return{x:q.x,y:q.y-52,z:1.8}},
 takt:function(q){var ab=q.w==='e1'&&q.a>0;T.halt(q,0,{col:ab?9:q.t%2.2<1?10:8,dreh:ab?-.1:.14+.03*sin(q.t*9),dx:ab?-8:4});T.halt(q,1,{col:q.t%1.6<.8?9:11,dreh:-.12})},
 figuren:function(q){var x=q.x,y=q.y,aus=q.w==='e1'&&q.a>0?kl(1-q.a*1.2,0,1):1;return[teil(x,y-1,60,80,function(g){T.schatten(g,x,y+3,66);T.rauch(g,x,y-38,q.t,{n:9,hoch:108,r:10,r2:17,breit:14,al:.9*(.25+.75*aus),c:'#17131c',c2:'#38323f',v:.24})}),
   teil(x,y,70,70,function(g){for(var i=0;i<5;i++)K(g,x-17+i*7,y-3+(i&1)*2,9,4,i&1?'#4a2c18':'#6a4022');if(aus>.05)for(i=0;i<5;i++)T.flamme(g,x-15+i*7.4,y+1,(13+6*sin(q.t*6+i*2))*aus,q.t+i,9);
     var w=sin(q.t*17)*.5*aus;mal(g,bild(q,'k',76,64,function(g){[-22,20].forEach(function(p){linie(g,p,-1,p*.35,-44,O,4);linie(g,p,-1,p*.35,-44,'#4a4c56',2)});linie(g,0,-46,0,-36,'#4a4c56',2);
       oval(g,0,-22,20,14.5,O);oval(g,0,-22,19,13.5,'#2c2a34');oval(g,-7,-23,5,8,'#4c4a58');K(g,-20,-36,40,5,'#3e3c48');R(g,-17,-36,34,2.5,'#7a4a1c');[-21,18].forEach(function(p){K(g,p,-30,3,7,'#5c5a68')})}),x+w,y-5);
     // was darin schwimmt
     g.save();g.translate(x+w,y-42);var h=sin(q.t*5)*1.5*aus;linie(g,-8,2,-15,-13+h,O,3.5);linie(g,-8,2,-15,-13+h,'#e6dcc2',2);K(g,-18.5,-16+h,4,3,'#e6dcc2');K(g,-14,-17+h,3.5,3,'#e6dcc2');linie(g,3,2,12,-17-h,O,3);linie(g,3,2,12,-17-h,'#8d929c',1.6);K(g,0,-10-h,7,11,'#6a4226');K(g,0,-1.5-h,12,3,'#3a2416');R(g,1,-9-h,1,7,'#94643c');g.restore();
     if(aus>.2)for(i=0;i<5;i++){var u=(q.t*1.3+i/5)%1,r=1+u*3;oval(g,x-14+i*6.6,y-41-u*3,r+.6,r+.6,O);oval(g,x-14+i*6.6,y-41-u*3,r,r,u>.8?'#e8a040':'#8a5420')}
     [-13,9].forEach(function(p,i){var u=(q.t*.5+i*.5)%1;R(g,x+p,y-36,2.5,4+u*16*aus,'#6a3c14');oval(g,x+p+1.2,y-32+u*16*aus,2,2.4,'#8a5420')});T.hell(g,x,y-8,48,.42*aus*(.9+.1*sin(q.t*13)),'255,140,50')})]},
 vorn:function(q,g){T.funken(g,q.x,q.y-6,q.t,6,40,44);var f=T.mann(q,1);if(f&&f.u&&!q.w)T.schweiss(g,f.x,f.y-34,q.t,2)}});

// 37 Die Kerze fällt: Der Vorhang glimmt vom Saum her auf, der Mann stampft
an('candle-falls',{z:2,ort:function(q){var p=q.frei(262,206,18);return[p[0],Math.min(p[1],214)]},kamera:function(q){return{x:q.x+4,y:q.y-46,z:1.95}},plan:function(q,L){T.stelle(q,L,[[36,8,1],[-54,14,0]])},
 takt:function(q){var u=q.t*2.4%1,au=ja(q,'e1');T.halt(q,0,q.w==='e2'&&q.a>0?{col:10,di:0}:au&&q.a>.6?{col:10}:{dx:-20,dy:-sin(u*3.14)*7,col:u<.5?2:8,dreh:-.08*sin(u*3.14)});T.halt(q,1,{col:q.t%1.4<.7?10:11,dreh:-.08})},
 figuren:function(q){var x=q.x-4,y=q.y,au=ja(q,'e1')?kl(1-q.a*1.6,0,1):1,br=q.w==='e2'&&q.a>0?1+q.a*1.2:nein(q,'e1')?1.5:1,oben=y-98,unten=y-6;return[teil(x,y-8,86,160,function(g){var st=bild(q,'v',96,unten-oben+24,function(g){var h=unten-oben,i;[-40,37].forEach(function(p){K(g,p,-h-5,3,h+7,'#7a5230');K(g,p-4,1,11,3,'#7a5230');K(g,p-1,-h-10,5,5,GOLD)});K(g,-41,-h-4,82,3,'#c8963a');for(i=-32;i<36;i+=8)K(g,i,-h-5,2,5,GOLD);R(g,-34,-h,68,h+1,O);for(var i=0;i<66;i++){var f=.78+.34*sin(i/3.4+sin(i/9)*1.2);R(g,-33+i,-h,1,h-(i%7<3?1:3)+hs(i,1)*2,sh('#8a2436',f))}for(i=0;i<66;i+=2)R(g,-33+i,-12+(i%4?0:1),1,2,'#d9b45a')});var w=sin(q.t*1.7)*.012;mal(g,st,x,unten,{dreh:w});
     // verkohlter Rand frisst sich hinauf, darüber Glut und kleine Flammen
     for(var i=0;i<60;i+=3){var hh=(5+10*abs(sin(i*.33+1))+6*hs(i,3))*(.75+.25*sin(q.t*.8))*br;if(i<6)hh*=i/6;R(g,x-28+i,unten-hh,3,hh+1,'#1a0f10');if(au>.1){R(g,x-28+i,unten-hh-1.5,3,2,(i/3+Math.floor(q.t*9))%3?'#ff8a28':'#ffd060');if(i%2)R(g,x-28+i,unten-hh+1,3,1,'#c83a18')}}
     if(au>.05)for(i=0;i<6;i++)T.flamme(g,x-24+i*9.8,unten-6*br-5*abs(sin(i*2)),(9+7*sin(q.t*7+i*2.2))*au*br,q.t+i,6);T.hell(g,x,unten-14,58,.45*au*(.9+.1*sin(q.t*12)),'255,130,40')}),
   teil(x+4,y+4,60,20,function(g){mal(g,bild(q,'k',64,30,function(g){K(g,-24,-6,8,7,'#c8963a');K(g,-27,-9,3,13,'#c8963a');K(g,-16,-5,20,5,'#efe4c8');R(g,-15,-5,18,1.5,'#fff8e4');K(g,3,-3.5,3,1.5,'#3a2a20');oval(g,-4,2,7,2,'#efe4c8')}),x+4,y+7);if(au>.05)T.flamme(g,x+11,y+6,8*au,q.t+3,5)}),
   teil(x,y+6,60,120,function(g){T.rauch(g,x,unten-18,q.t,{n:5,hoch:92,r:3,r2:9,breit:9,al:.42,c:'#38303c',c2:'#5a525e'})})]},
 vorn:function(q,g){if(!ja(q,'e1'))T.funken(g,q.x-4,q.y-14,q.t,7,56,66);var u=q.t*2.4%1;if(!q.w&&u>.85)for(var i=0;i<4;i++)linie(g,q.x+16+(i<2?-10:10),q.y+8,q.x+16+(i<2?-15:15)-(i&1)*3,q.y+4+(i&1)*6,'#ffe9a0',1.4)}});

// 38 Der Nachtwächter ruft: sein riesiger Schatten mit Hut, Spieß und Laterne an der Wand; bei jedem Ruf drei Schritte, sonst Standbild
an('watchman-calls',{z:1.38,ort:function(q){return q.frei(250,220,20)},kamera:function(q){return{x:kl(q.x+12,190,330),y:134,z:1.38}},plan:function(q,L){T.stelle(q,L,[[-10,8,0],[-46,14,0],[-82,8,0]])},
 takt:function(q){var u=q.t%4,r=u<1.8;q.merk.r=r;q.merk.u=u;var n=Math.floor(q.t/4)%2,x=u<1.8?u/1.8*36:36,d=n?36-x:x;[0,1,2].forEach(function(k){T.halt(q,k,{dx:d,di:n,col:r?Math.floor(u*6.6)%8:2,dreh:r?.04:(n?-.09:.09)})})},
 figuren:function(q){var x=q.x+34,s=q.streifen(q.F[q.wer].id),r=q.merk.r;return[teil(x,168,240,170,function(g){// Laternenschein von draußen auf der Wand
    g.save();g.beginPath();g.rect(10,0,500,108);g.clip();g.fillStyle='rgba(6,6,28,.45)';g.fillRect(0,0,520,108);var f=.92+.05*sin(q.t*9);g.fillStyle='rgba(214,140,62,'+.72*f+')';g.beginPath();g.moveTo(x-88,4);g.lineTo(x+88,4);g.lineTo(x+74,108);g.lineTo(x-74,108);g.fill();g.fillStyle='rgba(246,196,112,'+.72*f+')';g.beginPath();g.moveTo(x-64,14);g.lineTo(x+64,14);g.lineTo(x+54,108);g.lineTo(x-54,108);g.fill();
    var C='#08050f',w=sin(q.t*1.6)*2,k=2.15,fy=124,kopf=fy-50*k;if(s)T.figur(g,s,T.faerbe(q,s,'wacht','#08050f'),r?10:8,1,x+w,fy,k);
    // Hut, Spieß, Laterne am Arm, Glocke
    R(g,x+w-24,kopf+4,46,5,C);R(g,x+w-13,kopf-10,25,15,C);R(g,x+w+3,kopf-15,3,10,C);R(g,x+42+w,0,4,108,C);g.fillStyle=C;g.beginPath();g.moveTo(x+44+w,0);g.lineTo(x+66+w,8);g.lineTo(x+62+w,24);g.lineTo(x+44+w,17);g.fill();R(g,x+20+w,62,26,6,C);
    var a=r?sin(q.t*22)*.5:0;g.save();g.translate(x-40+w,46);g.rotate(a);R(g,-2,-7,4,8,C);R(g,-7,0,14,8,C);R(g,-10,8,20,5,C);R(g,-2,13,4,4,C);g.restore();linie(g,x-40+w,42,x-16+w,58,'#08050f',7);
    g.restore()}),teil(x,168.1,240,170,function(g){if(!r)return;T.schall(g,x-22,40,q.t,{w:Math.PI,auf:.6,r0:14,r:62,c:'#ffd060',v:1.8});for(var i=0;i<5;i++){var u=(q.t*1.3+i/5)%1;g.save();g.globalAlpha*=1-u;T.note(g,x-42-u*60,34-i*5+sin(u*5+i)*10,'#ffe9a0',1);g.restore()}})]},
 vorn:function(q,g){if(!q.merk.r&&!q.w)[0,1,2].forEach(function(k){var f=T.mann(q,k);if(f&&f.u)T.schweiss(g,f.x+f.u.dx,f.y-46,q.t+k*.4,2)})}});

// 39 Wind in den Läden: Beide Flügel schlagen, der Vorhang steht waagrecht, Papier, Laub und eine Socke fliegen durchs Zimmer
an('rattling-shutters',{z:1.6,ort:function(q){var f=fenster(q,270);q.merk.f=f||{x:q.offen?250:239,y:22,w:42,h:46};var p=q.frei(kl(q.merk.f.x+q.merk.f.w/2-34,130,380),222,20);return p},kamera:function(q){var f=q.merk.f;return{x:kl((f.x+f.w/2+q.x)/2,165,355),y:120,z:1.75}},plan:function(q,L){T.stelle(q,L,[[-8,4,0],[-44,12,0],[34,14,1]])},
 takt:function(q){var b=.5+.5*sin(q.t*2.3)*sin(q.t*3.7);q.merk.b=b;[0,1].forEach(function(k){T.halt(q,k,{col:Math.floor(q.t*2+k)%2?1:2,dreh:.2+.09*b,dx:-b*4})});T.halt(q,2,{col:9,dreh:-.1})},
 figuren:function(q){var f=q.merk.f,b=q.merk.b||0,ab=q.w==='e2'&&q.a>0;return[teil(f.x+f.w/2,109.5,200,110,function(g){R(g,f.x-3,f.y-3,f.w+6,f.h+6,O);R(g,f.x,f.y,f.w,f.h,'#1c2858');oval(g,f.x+f.w*.7,f.y+12,6,6,'#f0ecd4');for(var i=0;i<4;i++){var u=(q.t*.9+i/4)%1;R(g,f.x+f.w-u*(f.w+24),f.y+6+i*10,24,2,'rgba(170,190,240,.55)')}g.save();g.beginPath();g.rect(f.x,f.y,f.w,f.h);g.clip();for(i=0;i<5;i++)linie(g,f.x-4+i*3,f.y+f.h,f.x-16+i*8-b*10,f.y+16+i*4,'#0c1230',2);g.restore();R(g,f.x-4,f.y+f.h,f.w+8,4,'#8a6440');
    // Läden: schlagen auf und zu
    [-1,1].forEach(function(s){var p=(q.t*2.1+(s>0?.45:0))%1,w=ab?-.92:p<.5?cos(p*6.28):-cos((p-.5)*6.28),bx=s<0?f.x:f.x+f.w,br=f.w*.72*w,x0=s<0?bx:bx-br;if(w<0)x0=s<0?bx+br:bx;br=Math.max(3,abs(br));K(g,x0,f.y-2,br,f.h+4,'#5a7a68');for(var j=4;j<f.h;j+=5){R(g,x0+br*.14,f.y+j,br*.72,1.5,'#34503f');R(g,x0+br*.14,f.y+j+1.5,br*.72,1,'#86a894')}if(abs(w)>.93&&!ab)for(j=0;j<3;j++)linie(g,x0+(w<0?(s<0?-3:br+3):br/2),f.y+8+j*13,x0+(w<0?(s<0?-11:br+11):br/2+s*8),f.y+4+j*15,'#ffe9a0',1.5)});if(ab)K(g,f.x+f.w/2-9,f.y+f.h/2-3,18,4,'#d8c8a0')}),
   teil(f.x+f.w/2,109.7,220,110,function(g){// waagrechter Vorhang von der Stange
    K(g,f.x-20,f.y-9,f.w+40,3,GOLD);[[f.x-8,'#b04050',0]].forEach(function(v){for(var i=0;i<48;i++){var u=i/48,wn=ab?.12:.62+.38*b,yy=v===0?0:f.y-6+u*u*(ab?60:16+18*(1-b))+sin(u*9-q.t*11+v[2])*(2+u*7)*wn,xx=v[0]-u*(ab?6:86)*wn,h=(ab?0:30)*(1-u*.35)+4;R(g,xx-2.4,yy-1,4,h+2,O);R(g,xx-1.8,yy,2.8,h,sh(v[1],.85+.4*sin(u*16-q.t*11)))}})})]},
 vorn:function(q,g){var ab=q.w==='e2'&&q.a>.3;if(ab)return;for(var i=0;i<11;i++){var u=(q.t*(.42+hs(i,4)*.25)+hs(i,1))%1,x=q.x+170-u*360,y=60+hs(i,2)*150+sin(u*9+i)*16;g.save();g.translate(x,y);g.rotate(u*14+i);if(i%4===0){K(g,-6,-4,12,8,'#efe2bf');R(g,-4,-2,8,.7,'#7a5a48');R(g,-4,0,6,.7,'#7a5a48')}else if(i===5){K(g,-3,-7,5,11,'#c8b898');K(g,-3,2,10,4,'#c8b898');R(g,-3,-5,5,1.5,'#a83a3a')}else{oval(g,0,0,4,2,i&1?'#a8702c':'#7a8a3a');R(g,-5,-.3,10,.7,'#4a3418')}g.restore()}for(i=0;i<9;i++){u=(q.t*.9+hs(i,7))%1;R(g,q.x+190-u*400,40+hs(i,8)*180,30+hs(i,9)*30,1,'rgba(210,222,255,.35)')}}});

// 40 Zwiebeln: Zöpfe und ein Berg davon, gelbe Schwaden, Tränen, und einer lehnt sich immer weiter zurück
function zwiebel(g,x,y,r,s){oval(g,x,y-r,r+1,r+1,O);R(g,x-1.5,y-r*2-3,3,4,O);oval(g,x,y-r,r,r,s&1?'#c87c34':'#a8485a');oval(g,x-r*.35,y-r*1.25,r*.32,r*.5,s&1?'#f0b870':'#d88a98');R(g,x-.5,y-r*2,1,r*1.9,s&1?'#8a4c1c':'#742a3c');R(g,x-1,y-r*2-2.5,2,3,'#d8c890');R(g,x-1.5,y-.5,3,1,'#e8dcc0')}
an('onions',{z:1.95,rad:44,plan:function(q,L){T.stelle(q,L,[[50,5,1],[78,12,1]])},kamera:function(q){return{x:q.x+16,y:q.y-40,z:1.9}},
 takt:function(q){var u=q.t%3.4,z=u<2.5?Math.floor(u/.62)/4+glatt(u%.62/.2)*.25:1-(u-2.5)/.9;z=kl(z,0,1);if(ja(q,'e1')||q.w==='e2'&&q.a>0)z=0;q.merk.z=z;var hu=nein(q,'e1')&&q.a<.7;T.halt(q,0,hu?{col:9,dreh:-.5,dx:-6}:{col:10,dreh:.05+.30*z+(z>.8?.02*sin(q.t*50):0),sy:1+.05*z,dx:z*3});T.halt(q,1,ja(q,'e1')?{col:10,dx:-15,di:1}:{col:z>.6?9:8,dreh:.1*z,dx:z*5})},
 figuren:function(q){var x=q.x,y=q.y;return[teil(x,y,96,90,function(g){T.schatten(g,x,y+2,90);mal(g,bild(q,'z',116,104,function(g){// Gestell mit drei Zöpfen
    K(g,-40,-88,4,88,'#6a4526');K(g,34,-88,4,88,'#6a4526');K(g,-44,-90,86,4,'#94683a');[-26,-2,22].forEach(function(p,n){R(g,p-1,-86,2,50,'#c8b070');for(var i=0;i<6;i++){zwiebel(g,p+(i&1?4.5:-4.5),-72+i*8,5.5,n+i)}zwiebel(g,p,-22,6,n)});
    for(var j=0;j<4;j++)for(var i=0;i<8-j*2;i++)zwiebel(g,-38+j*10+i*10.5+hs(i,j)*2,3-j*8,6.5,i*3+j)}),x-3,y)})]},
 vorn:function(q,g){var x=q.x,y=q.y,z=q.merk.z||0,f=T.mann(q,0),f1=T.mann(q,1),i;for(i=0;i<7;i++)for(var k=0;k<13;k++){var u=k/13,v=(q.t*.35+i/7)%1,xx=x-40+i*17+sin(u*7+q.t*3+i)*4+v*14,yy=y-20-v*52-u*24;R(g,xx,yy,2.5,2.4,'rgba(200,220,70,'+(.75*sin(u*3.14)*sin(v*3.14)).toFixed(2)+')')}
  if(f&&f.u&&!f.p.length){var ho=T.scheitel(q,f)-10,hx=f.x+(f.u.dx||0)+sin(f.u.dreh||0)*ho,hy=f.y-ho*cos(f.u.dreh||0);for(i=0;i<3;i++){u=(q.t*1.4+i/3)%1;R(g,hx-7-u*3,hy+u*24,1.8,3.5,'#1c2c50');R(g,hx-6.7-u*3,hy+u*24,1.2,3,'#a8dcff')}oval(g,hx-6,hy+1,2.6,2.2,'#e0483c');R(g,hx-7,hy,1,1,'#ffc0b0');if(z>.15&&!q.w)for(i=0;i<Math.floor(z*4)+1;i++){linie(g,hx-15-i*5,hy-6+i*3,hx-9,hy,'#e8ecff',1.2);linie(g,hx-15-i*5,hy+6-i*3,hx-9,hy+1,'#e8ecff',1.2)}
   if(ja(q,'e1'))for(i=0;i<4;i++){u=(q.a*2+i/4)%1;[-1,1].forEach(function(s){oval(g,hx+s*(8+u*14),hy-3-u*3,1.5+u*3,1.2+u*2,'rgba(240,244,255,'+(1-u)+')')})}
   if(nein(q,'e1')&&q.a<1.2)for(i=0;i<34;i++){var w=Math.min(1,q.a*2.2)*(.5+hs(i,1)*.5);oval(g,hx-10-w*90,hy+(hs(i,2)-.5)*70*w,2+hs(i,3)*3*w,1.5+hs(i,4)*2*w,'rgba(210,235,255,.85)')}}if(f1&&f1.u)for(i=0;i<2;i++){u=(q.t*1.2+i/2)%1;R(g,f1.x+(f1.u.dx||0)-7,f1.y-44+u*22,1.4,3,'#a8dcff')}}});

// Neu: Der Hausherr neigt sich. Seine eigene Figur als Marmorstatue, doppelt so groß, fällt dem Mann in die Arme
an('leaning-statue',{z:1.75,rad:36,plan:function(q,L){T.stelle(q,L,[[46,6,1],[84,12,1]])},kamera:function(q){return{x:q.x+22,y:q.y-56,z:1.7}},
 takt:function(q){var w=.30+.05*sin(q.t*1.6)+.008*sin(q.t*37);if(ja(q,'e1'))w*=1-glatt(q.a/.7);if(q.w==='e2'&&q.a>0)w+=glatt(q.a/1.4)*1.12;if(nein(q,'e1'))w+=.1*abs(sin(q.a*8));q.merk.w=w;var z=sin(q.t*37)*.5;T.halt(q,0,{col:w>.33?1:2,dreh:-.26-.1*(w-.3),dx:z+(q.w==='e2'&&q.a>0?q.a*26:0),sy:.95});T.halt(q,1,{col:q.t%2<1?10:11})},
 figuren:function(q){var x=q.x,y=q.y,w=q.merk.w||0,s=q.streifen(q.haus.nr)||q.streifen(q.F[q.wer].id);return[teil(x,y,110,150,function(g){T.schatten(g,x+20,y+2,96);mal(g,bild(q,'so',72,40,function(g){K(g,-24,-5,48,6,'#a8a298');K(g,-20,-22,40,17,'#b8b2a6');K(g,-24,-26,48,5,'#cac4b8');K(g,-13,-17,26,8,'#c8963a');T.muenze(g,0,-11,6);linie(g,14,-22,8,-13,'#6e685e',1);linie(g,8,-13,13,-6,'#6e685e',1)}),x,y);
     g.save();g.translate(x+15,y-26);g.rotate(w);g.translate(-15,0);K(g,-18,-5,34,5,'#c8c2b6');if(s){var c=T.faerbe(q,s,'marmor','#f4f2fa','multiply');if(!q.merk.m){q.merk.m=1;var h=c.getContext('2d');h.globalCompositeOperation='source-atop';h.fillStyle='rgba(236,234,242,.30)';h.fillRect(0,0,c.width,c.height)}T.figur(g,s,c,8,0,0,-4,1.72)}
      // Lorbeerkranz, Riss im Knie
      var ky=-4-47*1.72;for(var i=0;i<9;i++){var a=-.2+i*.44;K(g,cos(a+3.3)*11-1.5,ky+sin(a+3.3)*5-1,4,2.2,GOLD)}linie(g,-7,-26,0,-21,'#5a5660',1);linie(g,0,-21,7,-24,'#5a5660',1);g.restore();
     for(i=0;i<5;i++){var u=(q.t*1.1+hs(i,1))%1;K(g,x+16+hs(i,2)*16+u*6,y-26+u*u*28,2+hs(i,3)*2,2,'#cac4b8')}})]},
 vorn:function(q,g){var f=T.mann(q,0);if(f&&f.u&&!(q.w&&q.a>.6))T.schweiss(g,f.x+4,f.y-46,q.t,4);if(!q.w)for(var i=0;i<3;i++){var a=.15+i*.16,r=116+i*2;linie(g,q.x+15+sin(a)*r,q.y-26-cos(a)*r,q.x+15+sin(a+.1)*r,q.y-26-cos(a+.1)*r,'rgba(255,233,160,.8)',1.5)}}});

// Neu: Der Schaukelstuhl. Er schaukelt, die Nadeln stricken, der Schal ist schon durchs halbe Zimmer
an('rocking-chair',{z:1.95,rad:44,plan:function(q,L){T.stelle(q,L,[[-60,8,0],[-86,14,0]])},kamera:function(q){return{x:q.x-10,y:q.y-34,z:1.95}},
 takt:function(q){var w=sin(q.t*2.4)*.15;q.merk.w=w;var m=q.w==='e1'&&q.a>0;T.halt(q,0,m?{dreh:w,col:8}:q.w==='e2'&&q.a>0?{col:9,dreh:.2}:{col:10,dreh:-.12+.02*sin(q.t*31),dx:-2});T.halt(q,1,m?{dreh:w}:{col:9,dreh:-.08+.02*sin(q.t*29+1)})},
 figuren:function(q){var x=q.x,y=q.y,w=q.merk.w||0,ks=['#c8443a','#e8dcc0','#4a7a9a'];return[teil(x+14,y+12,150,20,function(g){// der Schal über den Boden
    mal(g,bild(q,'schal',120,50,function(g){var x=0,y=-30;for(var i=0;i<150;i++){var u=i/150,xx=x-14+sin(u*6)*30+u*44-20*u*u,yy=y+3+u*17+sin(u*14)*2;R(g,xx-1,yy-1,8,6,O)}for(i=0;i<150;i++){u=i/150;xx=x-14+sin(u*6)*30+u*44-20*u*u;yy=y+3+u*17+sin(u*14)*2;R(g,xx,yy,6,4,ks[Math.floor(i/9)%3]);if(i%2)R(g,xx+i%5,yy+1,1,1,'rgba(0,0,0,.25)')}}),x,y+30)}),
   teil(x,y,80,80,function(g){T.schatten(g,x,y+2,70);T.hell(g,x-2,y-34,38,.30+.06*sin(q.t*1.7),'120,170,255');g.save();g.translate(x+w*46,y);g.rotate(w);mal(g,bild(q,'st',84,84,function(g){var c='#7a4c2a';for(var i=-26;i<=30;i++){var b=-Math.abs(i-2)*Math.abs(i-2)/90;R(g,i,-4+b,1.5,5,O);R(g,i,-3+b,1.5,3,sh(c,1.15))}
       K(g,-13,-24,3,21,c);K(g,14,-24,3,21,c);K(g,-17,-28,37,5,sh(c,1.15));K(g,16,-68,4,42,c);K(g,12,-70,10,5,sh(c,1.2));
       // Lehne schräg von der Seite: Sprossen, Kissen, Schultertuch
       for(i=0;i<5;i++)K(g,8,-64+i*8,9,3,sh(c,.95));K(g,-15,-43,30,3,sh(c,1.2));K(g,-15,-40,3,13,c);K(g,-14,-32,29,5,'#a83a4a');R(g,-12,-31,25,1,'#d8707c');
       for(i=0;i<26;i++){var h=16+sin(i*.5)*3+(i>13?6:0);R(g,3+i*.75,-66+abs(i-12)*.3,1,h+1,O);R(g,3+i*.75,-65+abs(i-12)*.3,1,h-1,i%4<2?'#8a7ab0':'#a898cc')}for(i=0;i<9;i++)R(g,4+i*2.2,-49+sin(i)*3,.8,5,'#cfc4e8')}),0,0);
      // Strickzeug in der Luft
      var a=sin(q.t*13)*.32;g.translate(-9,-46);K(g,-7,2,13,13,ks[0]);R(g,-7,6,13,3,ks[1]);R(g,-7,11,13,3,ks[2]);[[-1,a],[1,-a]].forEach(function(n){g.save();g.translate(n[0]*2,2);g.rotate(n[0]*.75+n[1]);R(g,-1.3,-16,2.6,23,O);R(g,-.65,-15.5,1.3,22,'#e8ecf4');K(g,-1.5,-17,3,3,GOLD);g.restore()});g.restore();
      linie(g,x-13+w*8,y-32,x-18,y+3,ks[0],4)}),
   teil(x+42,y+6,30,30,function(g){mal(g,bild(q,'tee',40,40,function(g){K(g,-9,-12,18,3,'#94683a');K(g,-7,-9,2.5,10,'#6a4526');K(g,5,-9,2.5,10,'#6a4526');K(g,-5,-19,9,7,'#e8e4da');K(g,4,-18,3,4,'#e8e4da');R(g,-4,-18,7,1,'#6a3c14')}),x+42,y+8);T.rauch(g,x+41,y-13,q.t,{n:3,hoch:24,r:1.5,r2:3,breit:4,al:.5,c:'#c8ccdc',c2:'#eceef6',v:.4})})]},
 vorn:function(q,g){if(q.w)return;var f=T.mann(q,0);if(f&&f.u)T.schweiss(g,f.x,f.y-46,q.t,3)}});

// Neu: Die Katze und die Vasen. Sie schaut dich an und schiebt
an('cat-vases',{z:1.9,rad:48,ort:function(q){return q.frei(270,246,48)},plan:function(q,L){T.stelle(q,L,[[72,6,1],[-76,10,0]])},kamera:function(q){return{x:q.x+16,y:q.y-46,z:1.85}},
 takt:function(q){T.katze(q);var u=q.t%4.2;if(q.w==='e2'&&q.a>0)u=.4;if(ja(q,'e1')&&u>2.4)u=2.75;q.merk.u=u;var f=u>2.4&&u<3.2;if(u>2.95&&u<3.02&&!q.w)q.ruck(.14);T.halt(q,0,ja(q,'e1')?{col:9,dx:-22,dreh:-.12}:{col:f?9:q.t%2<1?10:8,dx:f?-14*glatt((u-2.4)/.3):0,dreh:f?-.3*glatt((u-2.4)/.3):0});T.halt(q,1,{col:u>2.9?11:8})},
 figuren:function(q){var x=q.x,y=q.y,u=q.merk.u||0,F=['#3f7aa0','#a8583c','#6a8a4a'],n=Math.floor(q.t/4.2)%3,e2=q.w==='e2'&&q.a>0,hx=x+4,ty=y-34;return[teil(x,y,130,80,function(g){T.schatten(g,x,y+2,96);mal(g,bild(q,'ti',120,50,function(g){K(g,-46,-32,5,32,'#6a4526');K(g,41,-32,5,32,'#6a4526');K(g,-40,-14,80,3,'#7a5230');K(g,-50,-36,100,5,'#a8743f');for(var i=-46;i<48;i+=9)R(g,i,-35,5,.6,'#7a5230');K(g,-44,-31,88,4,'#7a5230');[-28,-4,20].forEach(function(p,i){vase(g,p,-14,.62,['#c8963a','#8a3a5a','#5a7a9a'][i])})}),x,y);
     // Scherben der früheren
     for(var i=0;i<22;i++)K(g,x+34+hs(i,1)*46,y+hs(i,2)*9,2+hs(i,3)*4,1.5+hs(i,4)*2.5,F[i%3]);
     var c=q.D.katze,f=u<.9?0:u<1.3?1:u<1.7?2:u<2.05?3:u<2.5?4:u<3?1:5;if(e2)f=5;if(c){g.imageSmoothingEnabled=false;g.drawImage(c,f*224,0,224,200,x-62,y-36-176*.4,224*.4,200*.4)}else oval(g,x-24,y-46,1,1,O);
     // die nächste Vase wandert zur Kante, kippt und fällt
     var r=u<1.7?0:u<2.4?glatt((u-1.7)/.7):1,vx=x+14+r*34,vy=y-37;if(e2)mal(g,bild(q,'v'+n,40,44,function(g){vase(g,0,0,1.1,F[n])}),x+62,y+4);else if(u<2.4)mal(g,bild(q,'v'+n,40,44,function(g){vase(g,0,0,1.1,F[n])}),vx,vy,{dreh:r>.75?(r-.75)*1.3:sin(q.t*20)*.03*(r>0?1:0)});else{var w=(u-2.4)/.55,fa=ja(q,'e1');if(w<1)mal(g,bild(q,'v'+n,40,44,function(g){vase(g,0,0,1.1,F[n])}),vx+4+w*7,fa?Math.min(vy+w*w*38,y-18):vy+w*w*40,{dreh:.35+w*1.5});else if(u<3.6)for(i=0;i<14;i++){var d=(u-2.95)/.65,s=hs(i,6)-.5;K(g,vx+10+s*70*d,y+3-sin(d*3.14)*24*hs(i,7),2+hs(i,8)*4,2+hs(i,9)*2,F[n])}}})]},
 vorn:function(q,g){var u=q.merk.u||0;if(u>2.95&&u<3.6&&!q.w){T.schall(g,q.x+58,q.y,q.t,{auf:3.1,r0:8,r:36,c:'#ffb060',v:2})}if(u<1&&!q.w){var x=q.x-24,y=q.y-100;T.R(g,x,y,0,0,O)}}});
})(typeof self!=='undefined'?self:this);
