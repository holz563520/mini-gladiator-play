// WAS DIE DATEI TUT: Bewegte Bilder der Überraschungen Gruppe C, Truhen und Beute (Schritt NA18b, NACHTARBEIT_FAHRPLAN.md): doppelter Boden, festgeschraubte Truhe, Liebesbriefe, Giftnadel, das eigene Schwert,
// Truhe als Bett, Goldbarren, Schuldschein, Spieluhr, gepackte Säcke, dazu neu: der letzte Einbrecher, der Beutel an der Schnur. Jede ist ohne Text zu erkennen und spielt die gewählte Antwort zu Ende (q.w, q.gut, q.a).
// Angemeldet über ereignisbild in nachthaus.js. Malkasten, Felder und q in nachtueber/buehne.js (anmelden).
(function(root){
'use strict';
var T=root.AT3NACHTBUEHNE,H=root.AT3NACHTHAUS;if(!T||!H)return;
var R=T.R,K=T.K,sh=T.sh,hs=T.hs,oval=T.oval,linie=T.linie,teil=T.teil,mal=T.mal,bild=T.bild,kl=T.kl,glatt=T.glatt,O=T.O,GOLD=T.GOLD,sin=Math.sin,abs=Math.abs;
var an=T.anmelden;
function ja(q,w){return q.w===w&&q.a>0&&q.gut}
function nein(q,w){return q.w===w&&q.a>0&&!q.gut}
function gehen(q){return Math.floor(q.t*8)%8}

// 21 Doppelter Boden: Vorderwand aufgebrochen, oben eine Socke, unter dem Brett das Gold und die Hand des Letzten, der es wusste
an('false-bottom',{rad:44,z:2,plan:function(q,L){T.stelle(q,L,[[50,4,1],[-52,6,0]])},
 takt:function(q){var hoch=ja(q,'e1');T.halt(q,0,{dreh:hoch?.14:-.1+.05*sin(q.t*3),col:hoch?10:9,dx:hoch?3:-3});T.halt(q,1,{col:9,dreh:.12,dx:4})},
 figuren:function(q){var x=q.x,y=q.y,auf=q.w==='e2'&&q.a>0?0:ja(q,'e1')?1:.45+.18*sin(q.t*2.2);
  return[teil(x,y-1,84,70,function(g){T.schatten(g,x,y+1,80);mal(g,bild(q,'hin',92,66,function(g){T.truheHinten(g,72,34,1,{});R(g,-35,-38,70,37,'#1a100c');T.haufen(g,0,-4,62,13,5);T.knochenhand(g,-14,-17,1);R(g,-34,-38,3,35,'#2a1a12')}),x,y);
    T.hell(g,x,y-14,52,.30+.06*sin(q.t*9),'255,190,70')}),
   teil(x,y,84,70,function(g){for(var i=0;i<4;i++)T.glanz(g,x-22+i*15,y-10-(i&1)*4,5,q.t*2.4+i*1.7);
    // Brett mit Ring, darauf die Socke
    var dr=-.08-.5*auf,by=y-20-auf*7;g.save();g.translate(x-31,by);g.rotate(dr);K(g,0,0,62,4,'#a8743f');for(i=8;i<60;i+=13)R(g,i,1,.5,3,'#5f3d20');K(g,50,-5,2,5,T.EISEN);K(g,56,-5,2,5,T.EISEN);K(g,50,-6,8,2,'#8f95a4');K(g,12,-7,13,6,'#b9a98a');K(g,21,-5,8,5,'#b9a98a');R(g,13,-5,11,1,'#8a3a3a');R(g,13,-3,11,1,'#8a3a3a');R(g,25,-3,2,2,'#c89a78');g.restore();
    mal(g,bild(q,'vor',92,44,function(g){var h=34;R(g,-37,-h-1,75,h+2,O);T.holz(g,-36,-h,72,h,T.HOLZ,3);[-30,24].forEach(function(x){K(g,x,-h,6,h,T.EISEN);R(g,x+2,-h+4,2,2,'#9aa0b0');R(g,x+2,-7,2,2,'#9aa0b0')});
      // ausgebrochenes Loch mit Splittern
      g.globalCompositeOperation='destination-out';for(var i=-22;i<22;i++){var o=-31+hs(i,1)*4,u=-5-hs(i,2)*4;R(g,i,o,1,u-o,'#000')}g.globalCompositeOperation='source-over';for(i=-22;i<22;i+=3){o=-31+hs(i,1)*4;R(g,i,o-1,1.5,2+hs(i,5)*3,'#d8a468');u=-5-hs(i,2)*4;R(g,i,u-1-hs(i,6)*2,1.5,2,'#d8a468')}}),x,y);
    if(ja(q,'e1'))for(i=0;i<14;i++){var u=(q.a*1.2+hs(i,1)*.6)%1.1;T.muenze(g,x+(hs(i,2)-.5)*90*u,y-18-sin(u*2.9)*52,abs(sin(q.t*12+i))*4+1)}})]}});

// 22 Festgeschraubt: Zwei zerren an der Kette, die Dielen kommen mit, die Truhe nicht
an('bolted-chest',{rad:46,z:1.9,wo:[290,250],ort:function(q){var p=q.frei(280,250,46);return[kl(p[0],150,400),p[1]]},kamera:function(q){return{x:q.x+22,y:q.y-32,z:1.85}},
 plan:function(q,L){T.stelle(q,L,[[76,5,1],[104,9,1]])},
 takt:function(q){var z=glatt((sin(q.t*2.6)+1)/2),los=q.w==='e1'&&q.a>0,rein=q.w==='e2'&&q.a>0;if(rein){T.halt(q,0,{dx:-74,dy:-56,col:Math.floor(q.t*9)%8,dreh:Math.PI+.14*sin(q.t*7),bis:q.y-29,ohneSchatten:1});T.halt(q,1,{col:10});return}T.halt(q,0,{dreh:los?0:.22+.13*z,dx:z*4,col:los?9:q.t%2.4<1.2?2:6});T.halt(q,1,{dreh:los?0:.2+.15*z,dx:z*4,col:los?8:q.t%2.4<1.2?6:2})},
 figuren:function(q){var x=q.x,y=q.y,z=glatt((sin(q.t*2.6)+1)/2),los=q.w==='e1'&&q.a>0,rein=q.w==='e2'&&q.a>0,rk=!los&&!rein&&z>.8?Math.round(sin(q.t*40))*.5:0,f=T.mann(q,0),f1=T.mann(q,1),L=[teil(x,y,96,60,function(g){T.schatten(g,x,y+2,92);
   mal(g,bild(q,'k'+(rein?1:0),112,72,function(g){var w=64,h=28;if(rein)T.truheHinten(g,w,h,1,{});
     K(g,-50,-1,100,6,'#6a4a2c');for(var i=-44;i<48;i+=12)R(g,i,0,.5,5,'#3a2616');if(rein)T.truheVorn(g,w,h,{metall:'#7a8090'});else T.truheZu(g,w,h,{metall:'#7a8090'});
     // Winkel und Schrauben, viel zu viele
     [-1,1].forEach(function(s){K(g,s>0?w/2-1:-w/2-13,-3,14,5,'#8d929c');K(g,s>0?w/2-1:-w/2-4,-19,5,18,'#8d929c')});[-20,0,20].forEach(function(k){K(g,k-7,-10,14,12,'#8d929c')})}),x+rk,y+rk);
   // Schraubenköpfe
   [[-42,-1],[-35,-1],[38,-1],[45,-1],[-34,-14],[35,-14],[-23,-6],[-17,-2],[-3,-6],[3,-2],[17,-6],[23,-2]].forEach(function(s,i){var a=los&&i%3===0?q.a*7:0,h=los&&i%3===0?Math.min(12,q.a*9):0;K(g,x+s[0]-2.5,y+s[1]-2.5-h,5,5,'#c3c7cf');g.save();g.translate(x+s[0],y+s[1]-h);g.rotate(i*.8+a);R(g,-2,-.5,4,1,'#2a2a30');g.restore()});
   if(!los&&!rein&&z>.75)for(var i=0;i<6;i++)R(g,x+30+hs(i,1)*24,y-2-hs(i,2)*10*z,2,1.5,'#b98a54')})];
  if(f&&f.u&&!los&&!rein)L.push(teil(x+60,y+1,120,60,function(g){var hx=f.x+(f.u.dx||0)-4,hy=y-22,k,n=17,ex=(f1&&f1.u?f1.x:hx)+2;K(g,x+34,y-17,5,7,'#5c606c');for(k=0;k<=n;k++){var u=k/n,cx=x+38+(ex-x-38)*u,cy=y-13+(hy-y+13)*Math.min(1,u*1.8)+sin(u*9)*(1-z)*1.5;if(k&1)K(g,cx-2,cy-1,5,2,'#a4a9b6');else K(g,cx-1.5,cy-1.5,4,3.5,'#7b8090')}}));return L},
 vorn:function(q,g){if(q.w)return;[0,1].forEach(function(k){var f=T.mann(q,k);if(f&&f.u)T.schweiss(g,f.x+10,f.y-46,q.t+k*.3,3)})}});

// 23 Liebesbriefe: Sie quellen aus der Truhe, Herzen steigen auf, am Deckel hängt der Beweis
an('only-letters',{rad:44,z:1.95,plan:function(q,L){T.stelle(q,L,[[52,5,1],[-54,7,0]])},takt:function(q){if(q.w&&q.a>0){// sie lesen vor und kichern, oder einer prustet los
   var l=nein(q,'e2'),z=sin(q.t*(l?24:15))*(l?.12:.05);T.halt(q,0,{col:l?9:8,dreh:-.12+z,dy:l?-abs(z)*20:0});T.halt(q,1,{col:l?9:10,dreh:.14-z});return}T.halt(q,0,{col:8,dreh:-.05,dy:0});T.halt(q,1,{col:10,dreh:.06*sin(q.t*2)})},
 figuren:function(q){var x=q.x,y=q.y,f=T.mann(q,0);function brief(g,x,y,d,s,auf){g.save();g.translate(x,y);g.rotate(d);K(g,-6*s,-4*s,12*s,8*s,'#efe2bf','#5a3a28');if(auf){for(var i=0;i<4;i++)R(g,-4.5*s,(-2.5+i*1.7)*s,(9-i%2*3)*s,.5,'#7a5a48')}else{linie(g,-6*s,-4*s,0,1*s,'#b8a070',.5);linie(g,6*s,-4*s,0,1*s,'#b8a070',.5);oval(g,0,.5*s,1.8*s,1.8*s,'#c8283c')}g.restore()}
  return[teil(x,y,90,70,function(g){T.schatten(g,x,y+2,84);mal(g,bild(q,'t',120,74,function(g){T.truheHinten(g,66,26,1,{holz:'#8a3f3a',metall:'#d2a044'});for(var i=0;i<34;i++){var u=hs(i,1),a=(hs(i,2)-.5)*2.4;brief(g,(u-.5)*56,-26-hs(i,3)*13*(1-abs(u-.5)*1.6),a,1,0)}T.truheVorn(g,66,26,{holz:'#8a3f3a',metall:'#d2a044',ohneSchloss:1});T.herz(g,0,-14,2.2,'#e8506a');for(i=0;i<9;i++)brief(g,-44+i*11,1+hs(i,4)*3,(hs(i,5)-.5)*2,1,i%3===0);
     // Unterhose mit Herzen über dem Deckel
     K(g,12,-54,20,8,'#f4ece0');K(g,12,-47,8,9,'#f4ece0');K(g,24,-47,8,9,'#f4ece0');T.herz(g,18,-50,.7,'#e8506a');T.herz(g,27,-50,.7,'#e8506a');T.herz(g,16,-43,.7,'#e8506a');T.herz(g,28,-42,.7,'#e8506a')}),x,y);
    for(var i=0;i<4;i++){var u=(q.t*.22+i/4)%1;g.save();g.globalAlpha*=Math.min(1,(1-u)*3);brief(g,x+(i-1.5)*18+sin(u*8+i)*8,y-38-u*56,sin(q.t*2+i)*.6,.95,i&1);g.restore()}}),
   teil(x+30,y+7,30,50,function(g){if(f&&f.u){brief(g,f.x-11,f.y-27+sin(q.t*2)*.6,-.08,1.25,1);R(g,f.x-7,f.y-41,3,2,'rgba(240,80,90,.75)')}})]},
 vorn:function(q,g){for(var i=0;i<6;i++){var u=(q.t*.3+i/6)%1;g.save();g.globalAlpha*=Math.min(1,u*6,(1-u)*3);T.herz(g,q.x-34+i*14+sin(u*6+i)*7,q.y-36-u*66,1.1+(i%3)*.5,i&1?'#ff7a92':'#e8405c');g.restore()}}});

// 24 Giftnadel: Aus dem Schloss ragt eine tropfende Nadel, der Tropfen frisst ein Loch in den Boden, die Hand des Vorgängers hält noch den Dietrich
an('needle',{rad:42,z:2.35,kamera:function(q){return{x:q.x+6,y:q.y-26,z:2.35}},plan:function(q,L){T.stelle(q,L,[[52,6,1],[-60,8,0]])},
 takt:function(q){var u=q.t%3,z=u<1.5?glatt(u/1.5):u<1.65?1-(u-1.5)/.15:0;T.halt(q,0,{col:9,dx:-8*z,dreh:-.14*z});if(q.w&&q.a>0)T.halt(q,0,nein(q,'e2')?{col:10,dreh:.25*sin(q.t*16),dx:4}:{col:9,dx:-8});T.halt(q,1,{col:9})},
 figuren:function(q){var x=q.x,y=q.y,weg=q.w&&q.a>0&&q.gut;return[teil(x,y,96,60,function(g){T.schatten(g,x,y+2,80);mal(g,bild(q,'t',108,66,function(g){T.truheZu(g,70,34,{holz:'#4a5a50',metall:'#6a6e7a'});K(g,-13,-33,26,25,'#c8963a');K(g,-11,-31,22,21,'#e0b050');[[-10,-30],[8,-30],[-10,-13],[8,-13]].forEach(function(p){R(g,p[0],p[1],2,2,'#7a5a1c')});oval(g,0,-23,4.5,4.5,O);R(g,-2,-22,4,9,O);
      // Totenkopf auf dem Zettel an der Schnur
      linie(g,-24,-45,-26,-38,'#c8b890',.7);K(g,-38,-38,23,25,'#f6ead0');T.schaedel(g,-26.5,-24,0,'#c8bfa8')}),x,y);
    // Rest des Vorgängers: Hand hält noch den Dietrich
    mal(g,bild(q,'hand',44,40,function(g){g.save();g.translate(0,-8);g.rotate(-1.25);T.knochenhand(g,0,0,1);g.restore();linie(g,-9,-10,-19,-17,'#a4a9b6',1.5);linie(g,-19,-17,-19,-20,'#a4a9b6',1.5)}),x+26,y-5);
    // Nadel und Gift
    var u=q.t%1.6/1.6,nx=x-18,ny=y-19,lang=weg?Math.max(0,1-q.a*3):1;if(lang>0){linie(g,x-1,y-22,x-1-19*lang,ny+3,'#1c2020',3);linie(g,x-1,y-22,x-1-19*lang,ny+3,'#dfe6ee',1.5);oval(g,nx-1,ny+4,2+u,2.4+u*1.4,'#1c3a10');oval(g,nx-1,ny+4,1.5+u,2+u*1.2,'#8af03c');R(g,nx-2,ny+3,1,1,'#e8ffc8')}
    if(!weg){var f=(q.t+.3)%1.6/.42;if(f<1)T.oval(g,nx-1,ny+6+f*f*18,1.5,2.4,'#8af03c')}
    oval(g,nx-1,y+7,11,3.5,'#1a240e');oval(g,nx-1,y+7,9,2.5,'#58b428');oval(g,nx-3+sin(q.t*3)*2,y+6.5,3,1,'#c8ff80')}),
   teil(x-18,y+9,40,60,function(g){T.rauch(g,x-19,y+5,q.t,{n:6,hoch:34,r:2,r2:5,breit:5,al:.55,c:'#4a7a28',c2:'#8ac850',v:.5});for(var i=0;i<4;i++){var v=(q.t*1.4+i/4)%1;oval(g,x-26+i*5,y+7-v*5,1+v,1+v,'#a8f060')}T.hell(g,x-19,y-2,26,.22+.08*sin(q.t*6),'120,240,60')})]},
 vorn:function(q,g){var f=T.mann(q,0);if(f&&f.u&&(!q.w||nein(q,'e2')))T.schweiss(g,f.x+(f.u.dx||0),f.y-34,q.t,3);if(nein(q,'e2'))T.hell(g,f.x,f.y-22,26,.5,'110,240,50');if(ja(q,'e2'))T.glanz(g,q.x-10,q.y-22,12,q.a*4)}});

// 25 Das eigene Schwert: an der Wand auf dem Ehrenplatz, Preisschild noch dran; in der Gedankenblase der eigene Stand. Das Stück ist das echte Waffenbild
an('own-sword',{z:1.75,ort:function(q){var p=q.frei(250,212,16);return[kl(p[0],120,390),p[1]]},kamera:function(q){return{x:q.x,y:122,z:1.75}},plan:function(q,L){T.stelle(q,L,[[-6,0,0],[-46,10,0]])},
 takt:function(q){if(!q.merk.w){q.merk.w=1;var s=q.haus.beute.filter(function(b){return b.stueck})[0];s=s&&s.stueck||{kind:'weapon',def:'gladius',q:3};s={kind:s.kind||'weapon',def:s.def||'gladius',q:s.q|0,mat:s.material||s.mat||'metal'};q.kern({stuecke:[s],hoch:3},'waffenbild').then(function(r){var k=Object.keys(r.teile)[0],t=r.teile[k],c;if(!t)return;c=T.leinwand(t.w,t.h);c.getContext('2d').drawImage(r.bild,t.x,t.y,t.w,t.h,0,0,t.w,t.h);q.D.waffe=c}).catch(function(e){console.warn('NA18b Waffe:',e)})}
  T.halt(q,0,ja(q,'e1')?{col:10,dy:-abs(sin(q.a*8))*8*(q.a<.8?1:0)}:{col:10,di:0,dreh:-.04});T.halt(q,1,{col:11})},
 figuren:function(q){var x=q.x+30,weg=ja(q,'e1');return[teil(x,152,130,150,function(g){mal(g,bild(q,'brett',132,72,function(g){R(g,-59,-59,120,56,'rgba(6,4,12,.4)');K(g,-60,-62,120,56,'#5a2430');K(g,-57,-59,114,50,'#7a3040');for(var i=0;i<60;i++)R(g,-55+hs(i,1)*108,-57+hs(i,2)*46,3,.5,hs(i,3)<.5?'#8e3c4e':'#642634');[[-58,-60],[53,-60],[-58,-12],[53,-12]].forEach(function(p){K(g,p[0],p[1],5,5,GOLD)});K(g,-60,-6,120,3,GOLD);K(g,-60,-64,120,3,GOLD)}),x,109);
    var c=q.D.waffe;T.hell(g,x,74,64,.20,'255,220,150');[-28,28].forEach(function(d){K(g,x+d-2,78,4,7,'#c8963a');K(g,x+d-5,82,10,3,'#c8963a')});
    if(!weg||q.a<.35){g.save();g.translate(x,74-(weg?q.a*20:0));if(c){var L=Math.max(c.width,c.height),k=Math.min(92/L,40/Math.min(c.width,c.height));if(c.height>c.width)g.rotate(-Math.PI/2);g.imageSmoothingEnabled=false;g.drawImage(c,-c.width*k/2,-c.height*k/2,c.width*k,c.height*k)}g.restore()}else{for(var i=0;i<88;i+=6)R(g,x-44+i,72+(i%4),4,2,'#5a2430')}
    // Preisschild an der Schnur, pendelt
    var s=sin(q.t*2)*.18;if(!weg){g.save();g.translate(x+30,78);g.rotate(s);linie(g,0,0,0,11,'#e8dcc0',.7);K(g,-7.5,11,15,19,'#f4e8c8');oval(g,0,13.5,1.2,1.2,O);T.muenze(g,0,21,7);R(g,-5,24,10,1,'#c8283c');R(g,-5,26.5,7,1,'#8a6a4a');g.restore()}T.glanz(g,x-30,70,9,q.t*2);T.glanz(g,x+12,75,7,q.t*2+2);
    [-1,1].forEach(function(d){K(g,x+d*68-1.5,74,3,9,'#a8742c');T.kerzeAn(g,x+d*68,74,q.t+d,8);q.warm(g,x+d*68,64,34,.42)})})]},
 vorn:function(q,g){var f=T.mann(q,0);if(!f||f.p.length||q.w)return;var u=glatt((q.seit-1.4)/.5);if(u<.05)return;var x=q.x-62,y=q.y-86;g.save();g.translate(x,y);g.scale(u,u);g.translate(-x,-y);T.blase(g,x,y,58,38,f.x-6,f.y-50);
   // der eigene Stand: Streifenmarkise, Theke, dasselbe Stück, Münze
   if(!q.D.stand&&q.D.waffe)q.D.stand=stand(q);if(q.D.stand)mal(g,q.D.stand,x,y+24);g.restore();return;
   function stand(q){return bild(q,'st',64,60,function(g){var x=0,y=-24;for(var i=0;i<7;i++){R(g,x-25+i*7,y-19,7,9,i&1?'#f4ece0':'#c8443a');oval(g,x-21.5+i*7,y-10,3.5,2.5,i&1?'#f4ece0':'#c8443a')}R(g,x-25,y-20,49,1.5,O);R(g,x-24,y-10,2,28,'#7a5230');R(g,x+21,y-10,2,28,'#7a5230');K(g,x-26,y+9,51,8,'#a8743f');var c=q.D.waffe;if(c){var L=Math.max(c.width,c.height),k=34/L;g.save();g.translate(x-3,y+2);if(c.height>c.width)g.rotate(-Math.PI/2);g.imageSmoothingEnabled=true;g.drawImage(c,-c.width*k/2,-c.height*k/2,c.width*k,c.height*k);g.restore()}T.muenze(g,x+18,y+7,6);T.muenze(g,x+18,y+4.5,6)},1)}}});

// 26 Die Truhe ist ein Bett: Der echte Schläfer liegt darin, sein Atem hebt den Deckel
an('it-is-a-bed',{z:2.1,ort:function(q){var b=q.bett(q.nr);if(!b)return q.frei(300,250,40);q.merk.b=b;return[b.x,b.y+(b.liege==='matte'?4:-5)]},kamera:function(q){return{x:kl(q.x,130,390),y:q.y-26,z:2.1}},
 plan:function(q,L){var s=q.x>260?-1:1;T.stelleFrei(q,L,[[s*62,34],[s*96,40]])},
 takt:function(q){T.halt(q,0,{col:q.t%4<2?10:8,dreh:.03*sin(q.t*2)});T.halt(q,1,{col:11})},
 figuren:function(q){var x=q.x,y=q.y,b=q.merk.b,zu=ja(q,'e1')||q.w==='e1'&&q.a>0?glatt(q.a/.9):0,at=sin(q.t*1.9),bl=b?b.blick:1;return[teil(x,(b?b.y:y)-.2,96,80,function(g){T.schatten(g,x,y+3,90);var c=bild(q,'hin',100,76,function(g){T.truheHinten(g,80,22,1,{});K(g,-34,-42,68,14,'#7a3a48');for(var i=-30;i<32;i+=8)for(var j=0;j<2;j++)R(g,i+(j?4:0),-39+j*6,2,2,'#d9b45a')});
     mal(g,c,x,y-(1-zu)*0,{sy:1-.62*zu+(zu?0:.03*at)})}),
   teil(x,(b?b.y:y)+.6,96,80,function(g){mal(g,bild(q,'vor',100,40,function(g){T.truheVorn(g,80,13,{});K(g,-40,-14,80,3,sh(T.HOLZ,1.2))}),x,y+3);
     // Pantoffeln, Nachttopf
     mal(g,bild(q,'zeug',60,24,function(g){[-20,-11].forEach(function(p){K(g,p,-4,7,4,'#a84a52');oval(g,p+3,-5,2.5,2,'#f0e4d4')});K(g,10,-7,11,7,'#d8d4c8');K(g,8,-9,15,3,'#ece8dc');K(g,21,-6,4,3,'#d8d4c8')}),x-bl*6,y+14);
     if(zu){var c=bild(q,'deckel',100,40,function(g){K(g,-41,-13,82,13,sh(T.HOLZ,1.12));[-32,26].forEach(function(p){K(g,p,-13,6,13,T.EISEN)});R(g,-38,-12,76,1.5,sh(T.HOLZ,1.5))});g.save();g.beginPath();g.rect(x-60,y-90,120,71);g.clip();mal(g,c,x,y-14-(1-zu)*30,{sy:.4+.6*zu,al:Math.min(1,zu*2)});g.restore()}})]},
 vorn:function(q,g){var x=q.x,y=q.y,bl=q.merk.b?q.merk.b.blick:1;for(var i=0;i<3;i++){var u=(q.t*.38+i/3)%1;g.save();g.globalAlpha*=Math.min(1,u*5,(1-u)*2);T.zet(g,(q.w==='e1'&&q.a>.8?x:x-bl*22)+u*14+sin(u*6)*3,y-(q.w==='e1'&&q.a>.8?10:34)-u*34,1.3+u*1.5);g.restore()}}});

// 27 Der Schwere: Barren mit zwei Mann, er hebt sich um einen Finger und fällt, der Boden reißt
an('heavy-bar',{rad:46,z:2,ort:function(q){var p=q.frei(290,250,46);return[p[0],p[1]]},plan:function(q,L){T.stelle(q,L,[[-46,4,0],[46,4,1]])},
 takt:function(q){var u=q.t%3.2,h=u<1?0:u<2.5?glatt((u-1)/.9):Math.max(0,1-(u-2.5)/.1);if(q.w==='e1'&&q.a>0)h=1;q.merk.h=h;if(u>2.6&&u<2.7&&!q.w)q.ruck(.12);var z=h>0&&h<=1?sin(q.t*34)*.6*(h>.2?1:0):0;T.halt(q,0,{col:h>.05?8:9,dreh:.16+.06*h,dx:z,sy:h>.05?.93:1});T.halt(q,1,{col:h>.05?8:9,dreh:-.16-.06*h,dx:-z,sy:h>.05?.93:1})},
 figuren:function(q){var x=q.x,y=q.y,h=(q.merk.h||0)*(q.w==='e1'&&q.a>0?9:4),u=q.t%3.2,w=(q.merk.h||0)>.1?sin(q.t*34)*.012:0;return[teil(x,y-6,120,20,function(g){var s=9;[[0,0,-34,5],[-34,5,-52,1],[-34,5,-44,14],[0,0,30,8],[30,8,50,5],[30,8,38,16],[0,0,-8,13],[-8,13,-16,18],[0,0,16,-5]].forEach(function(l){linie(g,x+l[0],y+l[1],x+l[2],y+l[3],'#120c12',2);linie(g,x+l[0],y+l[1]+1,x+l[2],y+l[3]+1,'rgba(255,255,255,.18)',.5)})}),
   teil(x,y+5,96,40,function(g){R(g,x-36+h/2,y-1,72-h,5,'rgba(6,4,12,.5)');mal(g,bild(q,'barren',96,40,function(g){for(var i=0;i<12;i++)R(g,-36+i*.75,-24+i,72-i*1.5+0,1.2,O);for(i=0;i<10;i++)R(g,-31-i*.3,-24+i,62+i*.6,1,['#fff0a8','#ffe68a','#ffdc70'][i%3]);R(g,-37,-15,74,16,O);for(i=0;i<14;i++)R(g,-34-i*.12,-14+i,68+i*.24,1,sh('#e8ae34',1.12-i*.035));R(g,-34,-14,68,1,'#fff2b8');K(g,-12,-11,24,8,'#c88a28');
       // Krone als Prägung
       R(g,-6,-6,12,2,'#fff0a8');[-6,-1,4].forEach(function(p){R(g,p,-9,2,4,'#fff0a8')});R(g,-30,-11,2,9,'#c88a28');R(g,28,-11,2,9,'#c88a28')},1),x,y+2-h,{dreh:w});T.hell(g,x,y-10-h,60,.22,'255,200,80');for(var i=0;i<4;i++)T.glanz(g,x-26+i*17,y-18-h+(i&1)*7,7,q.t*2.6+i*1.6);
    if(u>2.6&&u<3.1&&!q.w){var d=(u-2.6)/.5;for(i=0;i<12;i++)oval(g,x+(i-5.5)*8*(1+d*.5),y+3-d*9*hs(i,1),3*(1-d)+1,2*(1-d)+.5,'#a89c94')}})]},
 vorn:function(q,g){if((q.merk.h||0)<.1)return;[0,1].forEach(function(k){var f=T.mann(q,k);if(f&&f.u){T.schweiss(g,f.x+(k?-6:6),f.y-46,q.t+k*.4,4);R(g,f.x+(k?-8:4),f.y-42,4,2,'rgba(230,60,50,.55)')}})}});

// 28 Schuldschein: Truhe leer bis auf Spinnweben, dafür ein sehr langes Papier mit Siegel; oben hängt die Amtskette
an('iou',{rad:44,z:2,plan:function(q,L){T.stelle(q,L,[[82,7,1],[-54,7,0]])},kamera:function(q){return{x:q.x+16,y:q.y-34,z:1.9}},takt:function(q){T.halt(q,0,{col:8,dreh:.04*sin(q.t*1.7)});T.halt(q,1,{col:11,dreh:.1,dx:3})},
 figuren:function(q){var x=q.x,y=q.y,f=T.mann(q,0);return[teil(x,y,96,70,function(g){T.schatten(g,x,y+2,80);mal(g,bild(q,'t',112,78,function(g){T.truheHinten(g,70,26,1,{});
     // Spinnweben im Deckel und über der Öffnung
     for(var i=0;i<5;i++)linie(g,-33,-53,-33+i*7,-53+(4-i)*6,'#b8b8c4',.5);for(i=1;i<4;i++)linie(g,-33,-53+i*6,-33+i*7,-53,'#b8b8c4',.5);for(i=0;i<5;i++)linie(g,33,-53,33-i*7,-53+(4-i)*5,'#b8b8c4',.5);for(i=1;i<4;i++)linie(g,33,-53+i*5,33-i*7,-53,'#b8b8c4',.5);
     T.truheVorn(g,70,26,{});linie(g,-20,-26,-4,-20,'#b8b8c4',.5);linie(g,-4,-20,14,-26,'#b8b8c4',.5);
     // Amtskette über der Ecke
     for(i=0;i<15;i++){var a=i/14*3.14;K(g,18+Math.cos(a)*11,-30+sin(a)*17,2.5,2.5,GOLD)}K(g,14.5,-13,9,9,'#c8283c');T.glanz(g,19,-9,4,1.6);R(g,17.5,-10.5,3,4,GOLD)}),x,y);for(var i=0;i<5;i++){var u=(q.t*.25+i/5)%1;g.save();g.globalAlpha*=sin(u*3.14)*.5;oval(g,x-24+i*12,y-28-u*22,2+u*3,1.5+u*2,'#a89c94');g.restore()}}),
   teil(x+60,y+8,90,70,function(g){if(!f||f.p.length)return;var px=f.x-22,py=f.y-60+sin(q.t*1.7);T.hell(g,px,py+16,40,.16,'255,240,200');
     // Blatt, unten rollt es sich endlos über den Boden
     var L=11,i;for(i=0;i<L*4;i++){var u=i/(L*4),bx=px+8-u*112,by=f.y-6+Math.min(1,u*9)*9+sin(u*11+q.t*1.5)*2+u*3;R(g,bx-2,by-1,4.5,11,O)}for(i=0;i<L*4;i++){u=i/(L*4);bx=px+8-u*112;by=f.y-6+Math.min(1,u*9)*9+sin(u*11+q.t*1.5)*2+u*3;R(g,bx-1,by,3,9,i%6<1?'#cdbb8e':'#efe2bf');if(i%3===0)R(g,bx,by+2,1,4,'#6a4a38')}oval(g,px-105,f.y+7+sin(11+q.t*1.5)*2,5,5,O);oval(g,px-105,f.y+7+sin(11+q.t*1.5)*2,4,4,'#d8c89c');oval(g,px-105,f.y+7+sin(11+q.t*1.5)*2,1.5,1.5,'#8a7048')
     K(g,px-16,py,34,56,'#f4e8c8','#5a3a28');R(g,px-16,py+52,34,4,'#d8c89c');var Z=q.Z;Z.text(g,'I O U',px+1,py+9,17,'#3a1c14');K(g,px-12,py+17,26,.5,'#5a3a28');for(i=0;i<4;i++){Z.text(g,['1000000','0000000','0000000','0000...'][i],px+1,py+23+i*5,8,'#5a3a28')}linie(g,px-12,py+46,px-5,py+43,'#1c2c5a',.7);linie(g,px-5,py+43,px-2,py+48,'#1c2c5a',.7);linie(g,px-2,py+48,px+5,py+44,'#1c2c5a',.7);oval(g,px+12,py+48,6,6,'#7a1420');oval(g,px+12,py+48,5,5,'#c8283c');R(g,px+9.5,py+48,5,1.5,GOLD);[0,2,4].forEach(function(d){R(g,px+9.5+d,py+45.5,1,3,GOLD)});R(g,px+8,py+53,3,8,'#c8283c');R(g,px+13,py+53,3,7,'#a81c30')})]}});

// 29 Spieluhr: Im Kasten dreht sich, vergoldet und winzig, der Mann, der sie angefasst hat; Noten fliegen durchs ganze Zimmer
an('singing-box',{rad:42,z:1.95,plan:function(q,L){T.stelle(q,L,[[54,6,1],[-54,8,0]])},
 takt:function(q){if(q.w==='e1'&&q.a>0){T.halt(q,0,{col:9,dx:-54,dy:-18,di:0,dreh:.05*sin(q.t*20),ohneSchatten:1});return}var mit=q.w==='e3'&&q.a>0;T.halt(q,0,mit?{col:10,dreh:.12*sin(q.t*5)}:{col:Math.floor(q.t*3)&1?10:11,dreh:.16+.05*sin(q.t*18),dx:3});T.halt(q,1,mit?{col:10,dreh:-.12*sin(q.t*5)}:{col:Math.floor(q.t*3+1)&1?10:11,dreh:-.12})},
 figuren:function(q){var x=q.x,y=q.y,s=q.streifen(q.F[q.wer].id),zu=q.w==='e1'&&q.a>0,aus=q.w==='e2'?kl(1-q.a,0,1):1;return[teil(x,y,70,80,function(g){T.schatten(g,x,y+2,50);mal(g,bild(q,'tisch',64,44,function(g){K(g,-22,-20,3,20,'#6a4526');K(g,19,-20,3,20,'#6a4526');K(g,-25,-23,50,4,'#94683a')}),x,y);
     mal(g,bild(q,zu?'zu':'auf',72,60,function(g){if(!zu){K(g,-21,-38,42,24,'#5a1f3a');K(g,-18,-35,36,20,'#8a3058');for(var i=0;i<7;i++)R(g,-16+i*5.4,-33+(i&1)*8,2,2,GOLD)}K(g,-22,-15,44,15,'#7a2a4c');K(g,-22,-15,44,3,GOLD);K(g,-22,-3,44,3,GOLD);[-19,16].forEach(function(p){K(g,p,-12,4,9,GOLD)});T.herz(g,0,-7,1,'#ffd060')}),x,y-23);
     // Kurbel
     var a=q.t*6*aus;K(g,x+22,y-32,4,2.5,'#c8963a');linie(g,x+26,y-31,x+26+Math.cos(a)*1.5,y-31+sin(a)*7,'#c8963a',2);K(g,x+25+Math.cos(a)*1.5,y-32.5+sin(a)*7,3,3,'#efe2bf');
     if(!zu&&s){var c=T.faerbe(q,s,'gold','#ffd050','multiply'),d=Math.cos(q.t*4.4*aus),w=Math.max(.3,abs(d));T.hell(g,x,y-60,46,.5,'255,210,90');K(g,x-8,y-40,16,3,GOLD);g.save();g.translate(x,y-40);g.scale(w,1);T.figur(g,s,c,Math.floor(q.t*4)&1?4:0,d>0?0:1,0,0,.9);g.restore();T.glanz(g,x-7,y-66,6,q.t*3);T.glanz(g,x+8,y-54,5,q.t*3+2)}})]},
 vorn:function(q,g){var x=q.x,y=q.y,aus=q.w==='e2'?kl(1-q.a,0,1):1,zu=q.w==='e1'&&q.a>0,n=zu?3:10;if(aus>.1)for(var i=0;i<n;i++){var u=(q.t*.32+i/n)%1,w=i*2.4+u*2;g.save();g.globalAlpha*=Math.min(1,u*6,(1-u)*2.5)*aus;T.note(g,x+Math.cos(w)*((zu?14:36)+u*(zu?25:80)),y-50-u*(zu?14:44)+sin(w*1.7)*13,['#ffd060','#ff8aa0','#8ae0ff','#b8f080'][i%4],zu?.6:.95+.3*(i%3));g.restore()}if(!q.w)T.schall(g,x,y-50,q.t,{c:'#ffe9a0',r0:20,r:52,auf:3.1,v:.7});if(q.w==='e3'&&q.a>0)[0,1].forEach(function(k){var f=T.mann(q,k);if(f)for(var i=0;i<2;i++){u=(q.t*.8+i/2)%1;T.note(g,f.x+(k?6:-6)+sin(u*6)*4,f.y-52-u*20,'#ffffff',.7)}});if(!q.w&&q.nr!=null){var b=q.bett(q.nr);if(b)T.ausruf(g,b.x,b.y-40)}}});

// 30 Schon gepackt: Säcke, Brecheisen, brennende Laterne, angebissenes Brot. Einer der Säcke bewegt sich
an('ready-packed',{rad:48,z:1.9,plan:function(q,L){T.stelle(q,L,[[62,6,1],[86,12,1]])},takt:function(q){T.halt(q,0,ja(q,'e1')?{col:gehen(q),dx:-14}:{col:q.t%3<1.6?10:8,dreh:-.06});T.halt(q,1,{col:q.t%4<2?11:8,di:q.t%4<2?0:1})},
 figuren:function(q){var x=q.x,y=q.y,z=q.t%3.4<.9?sin(q.t*26)*.07:0,weg=ja(q,'e1')?glatt(q.a/.8):0;return[teil(x,y-8,110,60,function(g){T.schatten(g,x-4,y+4,104);mal(g,bild(q,'h',120,80,function(g){
     // was oben herausschaut: Leuchter, Bilderrahmen, Büste
     g.save();g.translate(-24,-34);g.rotate(-.25);K(g,-1,-18,3,20,GOLD);K(g,-10,-14,21,2.5,GOLD);[-10,-1,8].forEach(function(p){K(g,p,-20,3,6,GOLD);R(g,p,-25,3,5,'#efe6cc')});g.restore();g.save();g.translate(14,-38);g.rotate(.3);K(g,-9,-16,19,20,GOLD);K(g,-6,-13,13,14,'#4a6a7a');R(g,-5,-6,11,6,'#4c6a3a');g.restore();
     T.sack(g,-24,-6,38,40,1);T.sack(g,14,-8,40,42,2,'#7c6a4c')}),x-4,y-4,{al:1-weg})}),
   teil(x,y,110,60,function(g){mal(g,bild(q,'v',60,56,function(g){T.sack(g,0,0,38,36,3,'#9a7a4a');T.muenze(g,0,-13,11);R(g,-1,-15,2,2.5,'#7a4a12')}),x-36,y+4,{al:1-weg});
     // der Sack, in dem jemand steckt: Sandale schaut heraus
     mal(g,bild(q,'z',64,60,function(g){g.save();g.translate(15,-3);K(g,0,-3,11,4,'#8a5a34');R(g,1,-6,7,3,'#c89468');R(g,3,-6,1.5,4,'#5a3820');g.restore();T.sack(g,0,0,36,38,4,'#8f7a5c');R(g,-9,-20,18,1,'#5a4a30');K(g,-4,-14,8,7,'#a88a5c');for(var i=0;i<4;i++){R(g,-5+i*3,-15,1,2,'#e8dcc0')}}),x+8,y+7,{dreh:z,sy:1+z*.6});
     mal(g,bild(q,'w',80,30,function(g){linie(g,-32,-3,-8,-8,O,4);linie(g,-32,-3,-8,-8,'#8d929c',2.5);linie(g,-8,-8,-5,-12,'#8d929c',2.5);linie(g,-33,-3,-36,-6,'#8d929c',2.5);K(g,8,-6,14,6,'#c8924a');R(g,9,-6,11,1.5,'#e8b86a');oval(g,22,-5,3,3,'rgba(0,0,0,0)');K(g,18,-6,4,3,'#f0dcae')}),x+2,y+16);
     // Laterne der Kollegen
     K(g,x+36,y-12,11,15,'#ffd98a','#2a2a30');R(g,x+39,y-9,5,9,'#fff3c8');K(g,x+34,y-15,15,3,'#4a4a54');K(g,x+34,y+3,15,2,'#4a4a54');R(g,x+41,y-20,1.5,5,'#4a4a54');T.flamme(g,x+41.5,y+1,9,q.t);q.warm(g,x+41,y-4,54,.5)})]},
 vorn:function(q,g){if(q.t%3.4<.9)for(var i=0;i<3;i++){var a=-2.4+i*.8;linie(g,q.x+8+Math.cos(a)*24,q.y-14+sin(a)*24,q.x+8+Math.cos(a)*31,q.y-14+sin(a)*31,'#ffe9a0',1.5)}}});

// Neu: Der letzte Einbrecher. Er kam bis in die Truhe, dann fiel der Deckel zu. Den Dietrich hält er noch, den Kiefer nicht mehr
an('last-burglar',{rad:44,z:2.1,plan:function(q,L){T.stelle(q,L,[[54,6,1],[-58,8,0]])},takt:function(q){var z=ja(q,'e1');T.halt(q,0,z?{col:9,dx:-8}:{col:10,dreh:.12+.02*sin(q.t*14),dx:2});T.halt(q,1,{col:11,dreh:-.1})},
 figuren:function(q){var x=q.x,y=q.y,u=q.t%2.6,k=u<.9?abs(sin(u*21))*3:0,wk=sin(q.t*1.3)*.03,zu=q.w==='e2'&&q.a>0;return[teil(x,y,96,90,function(g){T.schatten(g,x,y+2,80);mal(g,bild(q,'hin',100,72,function(g){T.truheHinten(g,70,28,1,{});for(var i=0;i<6;i++){var a=-2.2+i*.35;linie(g,-14+i*6,-50,-24+i*10,-34,'#a8a8b4',.5)}for(i=0;i<9;i++)R(g,-31+i*4,-52,1,6+hs(i,2)*7,'#c8b890')}),x,y);
     // Gerippe: Rippen, Schultern, Maske, Dietrich in der Rechten, Münze zwischen den Zähnen
     g.save();g.translate(x,y-(zu?20-Math.min(1,q.a)*16:20));g.rotate(wk);mal(g,bild(q,'rip',60,46,function(g){var c='#e6dcc2',d='#a89c80';R(g,-1.5,-30,3,28,O);R(g,-1,-30,2,28,c);for(var i=0;i<5;i++){var w=11-abs(i-1)*1.2;[-1,1].forEach(function(s){R(g,s>0?1:-w-1,-26+i*5-.5,w,3,O);R(g,s>0?1:-w-1,-26+i*5,w,2,c);R(g,s>0?w:-w-1,-26+i*5,1.5,4,d)})}R(g,-14,-31,28,3.5,O);R(g,-13.5,-30.5,27,2.5,c);
       linie(g,-13,-29,-17,-15,O,4);linie(g,-13,-29,-17,-15,c,2.5);linie(g,-17,-15,-12,-5,c,2.5);K(g,-15,-35,30,5,'#2a2a38')}),0,0);
      linie(g,13,-29,21,-22,O,4);linie(g,13,-29,21,-22,'#e6dcc2',2.5);linie(g,21,-22,26,-35,O,4);linie(g,21,-22,26,-35,'#e6dcc2',2.5);T.knochenhand(g,26,-42,1);if(!ja(q,'e1')){linie(g,25,-46,25,-62,O,3);linie(g,25,-46,25,-62,'#c3c7cf',1.5);linie(g,25,-62,29,-62,'#c3c7cf',1.5);linie(g,29,-46,29,-57,'#c3c7cf',1.5);linie(g,29,-57,32,-55,'#c3c7cf',1.5);T.glanz(g,26,-61,6,q.t*3)}
      T.schaedel(g,0,-41,k);R(g,-7,-47.5,14,5.5,'#1c1c28');R(g,-9,-46,3,2,'#1c1c28');R(g,-4,-46,3,3,'#e6dcc2');R(g,1.5,-46,3,3,'#e6dcc2');R(g,-3,-45.5,1.5,1.5,'#170f0d');R(g,2,-45.5,1.5,1.5,'#170f0d');g.restore();
     mal(g,bild(q,'vor',100,42,function(g){T.truheVorn(g,70,28,{});T.knochenhand(g,-20,-29,1);
       // Kratzer von innen kennt man, diese sind außen: Striche für die Tage
       for(var i=0;i<4;i++)R(g,12+i*3,-19,1,8,'#e8cfa0');linie(g,10,-12,23,-18,'#e8cfa0',1)}),x,y);if(zu){var z=glatt(q.a/.8);mal(g,bild(q,'dk',100,30,function(g){K(g,-36,-12,72,12,sh(T.HOLZ,1.12));[-28,22].forEach(function(p){K(g,p,-12,6,12,T.EISEN)})}),x,y-26-(1-z)*30)}})]},
 vorn:function(q,g){if(q.w)return;var f=T.mann(q,0);if(f&&f.u)T.schweiss(g,f.x+4,f.y-46,q.t,2)}});

// Neu: Der Beutel an der Schnur. Er liegt da, man bückt sich, er hüpft weiter. Die Schnur läuft unter der nächsten Tür durch
an('purse-on-string',{z:1.75,ort:function(q){var p=q.frei(kl(q.P.weiter[0]-110,120,400),236,18);return p},kamera:function(q){return{x:kl(q.x+18,150,370),y:q.y-40,z:1.85}},plan:function(q,L){T.stelle(q,L,[[-44,4,0],[-84,8,0]])},
 takt:function(q){var u=q.t%3.6,s=u<1.8?glatt(u/1.6):u<2.1?1:1-glatt((u-2.3)/.9);if(q.w==='e2'&&ja(q,'e2'))s=1;q.merk.s=s;q.merk.u=u;T.halt(q,0,q.w==='e1'&&q.a>0?{col:gehen(q),dx:q.a*26}:{col:9,dx:s*20,dreh:.10+.22*s});T.halt(q,1,{col:q.t%5<2?10:9})},
 figuren:function(q){var x=q.x,y=q.y,u=q.merk.u||0,h=0,dx=0,W=q.P.weiter,ab=ja(q,'e2');if(u>1.85&&!q.w){var v=kl((u-1.85)/.4,0,1);dx=v*24;h=sin(v*3.14)*12;if(u>2.7)dx=24*(1-glatt((u-2.7)/.8))}if(q.w==='e1'&&q.a>0){dx=q.a*32;h=abs(sin(q.a*9))*8}var bx=x+dx,ex=W[0]-4,ey=110;
  return[teil((x+ex)/2,y-1,abs(ex-x)+30,y-100,function(g){if(ab&&q.a>.2)return;var n=46,st=h>0||u<1.85&&u>1.6?1:0;for(var i=0;i<=n;i++){var k=i/n,px=bx+8+(ex-bx-8)*k,py=y-h*(1-k)-3+(ey-y+3)*k+sin(k*3.14)*(st?0:7);R(g,px-.7,py-.2,3,2.8,'rgba(10,6,14,.7)');R(g,px,py,2,1.6,i&1?'#f4e8c8':'#c8a86a')}
     R(g,W[0]-16,106.5,32,3,'#ffc45a');R(g,W[0]-14,106.5,28,1.5,'#fff0b8');var s=sin(q.t*1.3)*6;R(g,W[0]-8+s,106.5,4,3,'#2a1810');R(g,W[0]+3+s,106.5,4,3,'#2a1810');q.warm(g,W[0],110,26,.5)}),
   teil(bx,y,40,36,function(g){T.schatten(g,bx,y+1,24);mal(g,bild(q,'b',48,46,function(g){T.sack(g,0,0,26,27,6,'#a84a3c');T.muenze(g,0,-10,9);R(g,-1,-12,2,2.5,'#7a4a12');T.muenze(g,-2,-27,5);T.muenze(g,3,-28,5);T.muenze(g,0,-30,5)}),bx,y-h,{dreh:h?sin(u*16)*.2:0,sx:1.3,sy:1.3});T.glanz(g,bx+4,y-37-h,8,q.t*3);if(h>1)for(var i=0;i<3;i++)linie(g,bx-16-i*2,y-6-i*7-h*.4,bx-25-i*2,y-6-i*7-h*.4,'#ffe9a0',1.2)})]},
 vorn:function(q,g){var f=T.mann(q,0);if(f&&f.u&&(q.merk.u||0)>1.9&&!q.w)T.ausruf(g,f.x+22,f.y-44)}});
})(typeof self!=='undefined'?self:this);
