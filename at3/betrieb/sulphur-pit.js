// WAS DIE DATEI TUT: Kampfbild „Sulphur Pit“ (RZ16, RAUBZUG_FAHRPLAN.md): Der Vorhof der Hölle, mit Schichtplan. Aufbau, Strich und Licht nach dem Musterbild iron-mine.js.
// Läuft im Hintergrundkern (Gerüst: betriebplatz.js auf kampfkarte.js); dinge() rechnet auch im Kampfkern, ohne Zeichenfläche.
//  oben: Wand aus Basaltsäulen mit Schwefelbart, in der Mitte tief ausgebissen: dort liegt der Krater mit dem Glutsee, darüber der Steg, dahinter der rauchende Berg
//  Arbeitsweg: Krater → Steg → Trittplatten → Schmelzkessel → Schwefelblöcke auf Strohmatten → Karren
//  Boden: graue Asche, gelbe Krusten mit rostigem Saum, Basaltplatten, Schlammlöcher (S.PF), Glut in den Fugen der Platten (Stellen S.RI, Punkte S.GP; leben lässt eine atmen)
//  Dampf: dampf() malt durchscheinende Schwaden in acht Bildern, die sich im Kreis schließen. Drei Fassungen: trocken (Wüste), grün (Farn, Moos), kalt (Schnee, um alles Heiße herum geschmolzen).
(function(G){'use strict';
var H,Z,hs,rau,S=null,B0=2080,Z0=1440,TAU=Math.PI*2,C,FA,F0,KY=298,KX=312,KH=74;
function pack(r,g,b){return(255<<24|b<<16|g<<8|r)>>>0}
function hex(s){return pack(parseInt(s.slice(0,2),16),parseInt(s.slice(2,4),16),parseInt(s.slice(4,6),16))}
function F(s){return s.split(' ').map(hex)}
var E={
 gelb:F('463a14 685619 8b7524 ab9431 c3ae40 d6c75a e6db83 f4efb8'),block:F('66550f 8c7a1c b3a129 d2c23c e4d85a efe884 f8f4bd'),
 rost:F('4a2214 6b351b 8c4c24 a96531 c08145 d09f63'),glut:F('3a0d0a 6e160c a82a10 da5016 f5852a fdbb4e ffe694'),
 schlamm:F('29231f 39312b 4a4139 5c5248 6f6457 84796a 9b9080 b5ab9a'),pfad:F('2a2421 3a322d 4a403a 5b4f48 6c5f56 7e7065 908175 a39587'),
 dunkel:F('070505 0c0908 130e0b 1b1410 261c15 33261b'),kohle:F('0c0a0a 171414 242020 332d2c 453d3b 5a504d 72676a'),
 schnee:F('8b9cb0 a5b5c6 bccad8 d1dce6 e4ecf2 f5f9fb'),korb:F('2f1f10 4a3319 684a25 876434 a58048 c19d62 d8b981'),kreide:F('8f8674 b8ae99 d8cfb9 efe8d6'),
 asche:F('2c2a2b 403d3e 565252 6d6968 858180 9c9896 b4b0ac cdc9c3'),wasser:F('2a3a30 3a4d3c 4e6448 657c55 829766 a5b47c')};
var FASS={
 gruen:{fels:F('17181b 26282c 393c40 4f5357 676c6e 828785 9da29c bbbfb5'),schotter:F('2f2e2f 403f3f 525150 656361 787572 8b8883 9e9b94 b5b2a8'),gras:F('1f2a16 2d3d1f 3f5429 546b34 6b8242 889a55 a7b472'),fern:['7d929c','62767f','4b5a62']},
 trocken:{fels:F('1f1617 33262a 4a393c 645049 7e695d 988474 b29f8a ccbba2'),schotter:F('3d322e 52443e 67574f 7b6a60 8e7c70 a08e80 b3a292 c8b8a6'),gras:F('3d3420 554829 6e5d35 877344 9f8a56 b5a16d cbba89'),fern:['b9a08a','96786a','6d5650']},
 kalt:{fels:F('1a1e25 2b323b 404953 58626c 737d86 8f989f acb3b7 cacfd1'),schotter:F('2e3036 40434a 53575e 676b72 7b8086 90949a a5a9ad bec1c3'),gras:F('363f3a 47524a 59665c 6d7a6d 84907f 9ca594 b5bba8'),fern:['a3b2c4','8595a9','64748a']}};

// ── Szene: reine Rechnung ──
function szene(b){var k=JSON.stringify([b.seed,b.wasser,b.fassung,b.strasse]);if(S&&S.k===k)return S;var R=G.AT3KAMPFKARTE.rechner(b);hs=R.hs;rau=R.rau;var z=R.zufall(16),w=b.wasser|0,s=b.seed%9973;
 function j(v,d){return Math.round(v+(z()-.5)*2*d)}
 var cx=j(930,10),L=[
  {typ:'schlot',x:w===4?j(530,8):j(420,14),y:j(600,8),r:50,mb:300,mh:300},
  {typ:'kessel',x:j(600,6),y:j(1062,6),r:52,mb:330,mh:300},
  {typ:'trage',x:j(812,10),y:j(486,8),r:42,mb:280,mh:220},
  {typ:'suppe',x:j(1236,12),y:j(500,8),r:48,mb:280,mh:220},
  {typ:'stapel',x:w===4?j(440,6):j(346,12),y:w===3?j(1000,8):j(1124,12),r:48,mb:300,mh:220},
  {typ:'steher',x:j(1690,24),y:j(925,10),r:36,mb:260,mh:260},
  {typ:'block',x:j(330,24),y:j(915,10),r:34,mb:240,mh:200}];
 L.forEach(function(o,i){o.hp=9999;o.k=s+i*131});
 var D=[{typ:'maul',x:366,y:372,mb:400,mh:430},{typ:'steg',x:cx,y:374,mb:760,mh:260,schatten:false},{typ:'brauen',x:530,y:378,mb:200,mh:200},{typ:'plan',x:1388,y:372,mb:300,mh:330},{typ:'marken',x:1574,y:370,mb:220,mh:260},{typ:'rauch',x:1738,y:368,mb:300,mh:330},{typ:'halde',x:2006,y:376,mb:400,mh:300}];
 for(var i=0;i<2;i++){if(w===(i?2:4))continue;for(var y=470+z()*40;y<(w===3?1180:1350);y+=120+z()*90){if(!i&&y>590&&y<800||i&&(y>590&&y<800||y>1190))continue;D.push({typ:[y<620?'busch':'baum','zapfen','fels',y<620?'zapfen':'baum','zapfen','busch'][(z()*6)|0],x:Math.round(i?2080-14-z()*150:14+z()*150),y:Math.round(y),mb:260,mh:400})}}
 D.forEach(function(o,i){o.k=s+900+i*77});
 // Glutstellen [x, y, Länge, atmet] und Schlammlöcher [x, y, rx, ry]
 var RI=[[j(1500,20),j(690,10),210,1],[j(545,14),j(706,8),160,0],[j(985,16),j(918,8),170,0],[j(1790,16),j(1190,10),230,0],[j(390,20),j(1250,10),200,0],[j(1270,20),j(1246,10),200,0],[j(1890,10),j(566,14),200,0],[j(965,14),j(616,8),150,0]];
 return S={k:k,s:s,R:R,w:w,cx:cx,L:L,D:D,z:z(),RI:RI,PF:[[1140,1085,64,23],[1590,810,68,24],[700,640,48,17],[212,1040,56,20],[1500,1190,66,23],[860,1290,70,21],[1890,860,60,22]],weg:b.strasse?R.wegY:null}}
function fuss(x){var n=346+7*Math.sin(x/170+S.s%6)+(rau(x/38,2,S.s)-.5)*16,d=Math.abs(x-S.cx);if(d<KX)return KY-4-KH*Math.sqrt(1-d*d/KX/KX)+(rau(x/14,3,S.s)-.5)*7;return d<KX+70?KY-4+(n-KY+4)*Math.sin((d-KX)/70*Math.PI/2):n}
function gipfel(x){var u=(x-S.cx)/430,h=138-94*Math.min(1,u*u)+(rau(x/150,4,S.s)-.5)*62+(rau(x/46,5,S.s)-.5)*26;return Math.max(10,h+(rau(Math.floor(x/19),6,S.s)-.5)*20)}
function wegpunkt(t){var a=[S.cx-330,350],b=[S.cx-360,600],c=[790,830],d=[700,1040],u=1-t;return[u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]]}

// ── Punkte im großen Puffer ──
function P(x,y,c){x|=0;y|=0;if(x>=0&&y>=0&&x<B0&&y<Z0)Z[y*B0+x]=c}
function ton(x,y,f){x|=0;y|=0;if(x<0||y<0||x>=B0||y>=Z0)return;var o=y*B0+x,c=Z[o];Z[o]=pack(Math.min(255,(c&255)*f),Math.min(255,(c>>8&255)*f),Math.min(255,(c>>16&255)*f))}
function T(r,v,x,y){var n=r.length,i=Math.floor(v*n+(hs(x>>1,y>>1,77)-.5)*.6);return r[i<0?0:i>=n?n-1:i]}
function oval(cx,cy,rx,ry,f){for(var y=Math.floor(cy-ry);y<=cy+ry;y++)for(var x=Math.floor(cx-rx);x<=cx+rx;x++){var u=(x+.5-cx)/rx,v=(y+.5-cy)/ry,q=u*u+v*v;if(q<=1)f(x,y,u,v,q)}}
function schatten(cx,cy,rx,ry,f){oval(cx,cy,rx,ry,function(x,y,u,v,q){if(q<.55||hs(x>>1,y>>1,5)>(q-.55)/.45)ton(x,y,f)})}
function kiesel(x,y,r,ramp,k){schatten(x+r*.45,y+r*.45,r*1.25,r*.8,.68);oval(x,y,r*1.1,r*.8,function(a,b,u,v,q){if(q>.72&&hs(a>>1,b>>1,k)<.35)return;P(a,b,T(ramp,.58-u*.2-v*.32+(hs(a>>1,b>>1,k+1)-.5)*.16-(q>.75&&u+v>0?.16:0),a,b))})}
function kachel(n,m,s){var a=new Float32Array(n*n),z=n/m|0;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var i=Math.floor(x/m),j=Math.floor(y/m),u=x/m-i,v=y/m-j;u=u*u*(3-2*u);v=v*v*(3-2*v);var i1=(i+1)%z,j1=(j+1)%z,A=hs(i,j,s),B=hs(i1,j,s),c=hs(i,j1,s),d=hs(i1,j1,s);a[y*n+x]=A+(B-A)*u+(c-A+(A-B-c+d)*u)*v}
 var l=new Float32Array(n*n);for(y=0;y<n;y++)for(x=0;x<n;x++)l[y*n+x]=a[y*n+x]-a[((y+n-2)%n)*n+(x+n-2)%n];return{n:n,a:a,l:l}}

// ── Horizont: Berg mit Rauchfahne ──
function himmel(b){var ab=b.zeit==='abend',tr=FA===FASS.trocken,r=F(ab?'5e4a6a 98586a cf7a50 eba45e':tr?'8a9a94 a9b0a0 c9c3a4 e2d5a8':FA===FASS.kalt?'7f93ac 9baec0 b9c5cf d8dcdc':'6f93a0 91abad b4c0b2 d6d3b4'),x,y,vx=S.cx+34,o,i;
 for(y=0;y<230;y++)for(x=0;x<B0;x++){var w=rau(x/170+30,y/22,S.s+3)*.7+rau(x/50,y/9,S.s+4)*.3;P(x,y,T(r,w>.62?.95:y/200+(w>.57?.16:0),x,y))}
 FA.fern.forEach(function(c,i){c=hex(c);for(var x=0;x<B0;x++){var t=84+i*32+(i>1?40:0)+(rau(x/(130-i*24),i,S.s+7)-.5)*(i>1?50:90)+(rau(x/21,i,S.s+8)-.5)*16;for(var y=Math.max(0,t|0);y<250;y++){P(x,y,c);var l=(rau(x/16+y/30,y/26,S.s+i)-.5)*.34+(y-t<4?.2:0);if(l>.09)ton(x,y,1.13);else if(l<-.09)ton(x,y,.88)}}
  // Der Berg steht zwischen zweiter und dritter Kette
  if(i===1)for(x=vx-330;x<vx+330;x++){o=30+Math.pow(Math.abs(x-vx)/330,.72)*172+(rau(x/9,2,S.s)-.5)*9;if(Math.abs(x-vx)<34)o=54+(rau(x/7,4,S.s)-.5)*8;for(y=o|0;y<250;y++){var u=(x-vx)/330,v=.42-u*.34+(rau(x/7+y/20*u*4,y/30,S.s+12)-.5)*.5-(y-o)/500,q=T(FA.fels,v,x,y);if(FA===FASS.kalt&&y-o<30+rau(x/7,5,3)*34)q=T(E.schnee,v+.3,x,y);if(y-o<9+rau(x/5,6,3)*10&&Math.abs(x-vx)<80)q=T(E.gelb,v+.1,x,y);P(x,y,q)}
   // Glutrinne
   if(Math.abs(x-vx)<3)for(y=52;y<150;y++){var X=x+Math.sin(y/13)*7+(y-52)*.16;P(X,y,E.glut[Math.abs(x-vx)>1?2:4])}}});
 // Rauchfahne: Ballen, nach rechts gezogen
 var ra=F(ab?'4a3540 6b4a50 946660 b98a72':'5b5654 77716d 979089 b9b2a6');for(i=0;i<64;i++){var t=i/64,cx=vx+t*t*560+(hs(i,1,S.s)-.5)*30*(t+.3),cy=50-t*34+(hs(i,2,S.s)-.5)*34*(t+.25),q0=9+t*36;for(y=Math.max(0,cy-q0*.7|0);y<cy+q0*.7;y++)for(x=cx-q0|0;x<cx+q0;x++){var a=(x-cx)/q0,c=(y-cy)/(q0*.7),d=a*a+c*c+(rau(x/8,y/6,S.s+i)-.5)*.7;if(d<1&&(t<.6||hs(x>>1,y>>1,i)>(t-.6)*2.2)&&y<gipfel(x))P(x,y,T(ra,.55-a*.2-c*.4+(i<4?-.2:0),x,y))}}}
// Felsblöcke: Abstand zur nächsten und zweitnächsten Mitte, die Mitten stehen in Tabellen
function bloecke(bw,bh,s,hoch){var n=Math.ceil(B0/bw)+5,m=Math.ceil((hoch||480)/bh)+6,X=new Float32Array(n*m),Y=new Float32Array(n*m),V=new Float32Array(n*m);for(var j=0;j<m;j++)for(var i=0;i<n;i++){X[j*n+i]=i-1.5+hs(i,j,s)*.86;Y[j*n+i]=j-1.5+hs(i,j,s+1)*.8;V[j*n+i]=hs(i,j,s+2)}
 return function(x,y,A){x/=bw;y/=bh;var I=Math.floor(x)+2,J=Math.floor(y)+2,a=9,b=9,q=0;for(var j=J-1;j<=J+1;j++)for(var i=I-1;i<=I+1;i++){var o=j*n+i,u=x-X[o],v=y-Y[o],d=Math.max(Math.abs(u)+Math.abs(v)*.55,Math.abs(v)+Math.abs(u)*.35);d*=d;if(d<a){b=a;a=d;q=o}else if(d<b)b=d}A[0]=Math.sqrt(b)-Math.sqrt(a);A[1]=x-X[q];A[2]=y-Y[q];A[3]=V[q]}}
// Basaltsäulen: hohe schmale Zellen, jede links hell, rechts dunkel; darüber Schwefelbart und heiße Absätze
function wand(b){var s=S.s,gr=bloecke(29,118,s+20,900),kl=bloecke(24,15,s+30,760),A=[0,0,0,0],K=[0,0,0,0],k1=kachel(256,4,s+40),kalt=!!b.schnee||FA===FASS.kalt,tr=FA===FASS.trocken;
 for(var x=0;x<B0;x++){var o=gipfel(x),u=fuss(x),h=u-o,dk=Math.abs(x-S.cx),l1=o+h*.46+(rau(x/64,7,s)-.5)*52,b1=!tr&&rau(x/120,9,s)>.4&&dk>KX+30?6+rau(x/12,10,s)*6:0;
  for(var y=Math.floor(o);y<u;y++){var wx=x+(rau(x/60,y/90,s+1)-.5)*12,bruch=y>u-26-rau(x/30,8,s)*34;if(bruch)kl(wx,y,A);else gr(wx,y,A);
   var v=.47+(A[3]-.5)*.3-A[1]*(bruch?.2:.52)-(bruch?A[2]*.3:0)+k1.l[(y&255)*256+(x&255)]*.17,t=(y-o)/h;if(A[0]<.06)v-=.3;else if(A[0]<.13)v-=.1;v+=.1-t*.16;if(!bruch&&rau(x/29,y/7,s+71)>.8)v-=.13;
   var d1=y-l1,abs=0,K3=k1.a[(y*2&255)*256+(x*2&255)];if(b1&&d1>0&&d1<b1)abs=1+d1/b1;else if(b1&&d1<=0&&d1>-8)v-=.18;else if(b1&&d1>=b1&&d1<b1+10)v-=.12;if(y-o<4)v+=.16;
   var fl=rau(x/95,y/60,s+50)*.62+rau(x/22,y/30,s+51)*.38+(dk<KX+60?.05:0),bart=rau(x/4.6,y/150,s+52)*.6+rau(x/46,y/80,s+53)*.5,c;
   if(fl+(K3-.5)*.12>.735)c=T(fl+(K3-.5)*.12<.75?E.rost:E.gelb,v-.02,x,y);else if(bart+t*.05-.02>.735)c=T(bart+t*.05-.02<.755?E.rost:E.gelb,v-.06,x,y);else c=T(FA.fels,v,x,y);
   if(abs||y-o<5+rau(x/9,1,s)*7){var q=rau(x/14,y/9,s+60);if(kalt&&q>.25)c=T(E.schnee,.72-(abs?abs-1:.2)*.4,x,y);else if(!tr&&q>.46)c=T(FA.gras,.62-(abs?abs-1:.2)*.4+(hs(x,y>>1,3)-.5)*.3,x,y);else if(abs)c=T(q>.4?E.gelb:FA.fels,.8-(abs-1)*.3,x,y)}
   else if(!kalt&&!tr&&b1&&d1>0&&d1<b1+rau(x/3.4,2,s)*30-8)c=T(FA.gras,.4+(hs(x,y>>2,4)-.5)*.5,x,y);
   if(dk<KX&&u-y<9+rau(x/6,3,s)*7)c=T(E.gelb,.7-(u-y)*.02+(A[3]-.5)*.2,x,y);
   P(x,y,c)}}}
// Krater: hintere Innenwand, darunter der Glutsee mit erstarrten Schollen, vorn die Lippe
function krater(){var s=S.s,co=bloecke(24,50,s+80,700),pl=bloecke(40,13,s+81,700),A=[0,0,0,0],x,y;for(x=S.cx-KX-26;x<=S.cx+KX+26;x++){var d=(x-S.cx)/KX,w=Math.sqrt(Math.max(0,1-d*d)),o=KY-KH*w,u=KY+KH*w,n=(rau(x/9,1,s)-.5)*5,m=o+(u-o)*.56+(rau(x/26,2,s)-.5)*9;
  for(y=KY-KH-6;y<KY+KH+22;y++){var i=(x-S.cx)/(KX+20),k=(y-KY-3)/(KH+15),in0=Math.abs(d)<1&&y>=o&&y<=u+n*.4;if(!in0){if(i*i+k*k<1&&y>=F0[x]){var e=rau(x/8,y/6,s+82);P(x,y,T(e>.36?E.gelb:E.rost,.62-(y-u)*.022+(e-.5)*.5,x,y));MAT[y*B0+x]=9}continue}
   MAT[y*B0+x]=9;if(y<m){co(x,y*1.1,A);var t=(y-o)/(m-o),v=.4-A[1]*.4+(A[3]-.5)*.2-t*.12;if(A[0]<.08)v-=.2;var c=t<.2+rau(x/6,4,s)*.3||rau(x/5,y/90,s+83)>.72?T(E.gelb,v+.1-t*.2,x,y):T(FA.fels,v,x,y);P(x,y,c);if(t>.55){ton(x,y,1);var a=(t-.55)*1.3,q=Z[y*B0+x];Z[y*B0+x]=pack((q&255)*(1-a)+220*a|0,(q>>8&255)*(1-a)+84*a|0,(q>>16&255)*(1-a)+24*a|0)}}
   else{pl(x+(rau(x/20,y/9,s+84)-.5)*12,y,A);var g=A[0]<.1?.92:A[0]<.2?.68:A[0]<.3?.42:-1;if(g<0&&A[3]>.76)g=.55+(rau(x/7,y/4,s+85)-.5)*.5;P(x,y,g<0?T(E.kohle,.34-A[2]*.3+(A[3]-.5)*.2,x,y):T(E.glut,g+(y-m<3?.2:0),x,y));if(u-y<5)ton(x,y,.6)}}}}

// ── Boden ──
var MAT;
function warm(x,y){var m=1-Math.hypot((x-S.cx)/420,(y-310)/130),i,r;for(i=0;i<S.RI.length;i++){r=S.RI[i];m=Math.max(m,1-Math.hypot((x-r[0])/(r[2]*.7),(y-r[1])/62))}for(i=0;i<S.PF.length;i++){r=S.PF[i];m=Math.max(m,1-Math.hypot((x-r[0])/(r[2]*1.8),(y-r[1])/(r[3]*2.6)))}r=S.L[1];m=Math.max(m,1.1-Math.hypot((x-r.x)/170,(y-r.y)/84));r=S.L[0];return Math.max(m,1.1-Math.hypot((x-r.x)/150,(y-r.y)/80))}
function boden(b){var GR=8,Y0=208,GB=B0/GR+2,GH=(Z0-Y0)/GR+2,N=8,fe=[],s=S.s,i,j,k,x,y,o,W=[];for(i=0;i<N;i++)fe.push(new Float32Array(GB*GH));for(i=0;i<=40;i++)W.push(wegpunkt(i/40));W.push([830,1110],[1000,1185]);
 S.GP=[];S.RI.forEach(function(r){r[4]=S.w<2||S.R.nass(r[0],r[1])<-60?1:0});var ks=S.L[1],schnee=!!b.schnee,tr=FA===FASS.trocken;
 for(j=0;j<GH;j++)for(i=0;i<GB;i++){x=i*GR;y=j*GR+Y0;o=j*GB+i;var d=1e9;for(k=1;k<W.length;k++){var p=W[k-1],q=W[k],dx=q[0]-p[0],dy=q[1]-p[1],t=((x-p[0])*dx+(y-p[1])*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;d=Math.min(d,Math.hypot(x-p[0]-dx*t,(y-p[1]-dy*t)*1.2))}
  var rz=0;S.RI.forEach(function(r){if(r[4])rz=Math.max(rz,1-Math.hypot((x-r[0])/(r[2]*.74),(y-r[1])/60))});var pf=54+rau(x/70,y/60,s+1)*34-d,he=warm(x,y);pf=Math.max(pf,104-Math.hypot((x-ks.x-60)*.56,(y-ks.y)*1.5));if(S.weg)pf=Math.max(pf,(b.strasse===2?52:42)+rau(x/60,y>800?1:2,s+11)*16-Math.abs(y-S.weg(x)));
  fe[0][o]=Math.max(-60,pf);
  var ra=Math.min(x,B0-x)/300,ru=(Z0-y)/210;fe[1][o]=rau(x/170,y/90,s+3)*.6+rau(x/50,y/30,s+4)*.4+Math.max(0,1-ra)*.32+Math.max(0,1-ru)*.26-(tr?.17:.03)-Math.max(0,he)*.5;      // Bewuchs hält Abstand von allem Heißen
  fe[2][o]=rau(x/190,y/90,s+5)*.68+rau(x/60,y/34,s+6)*.32+rz*.75;fe[7][o]=rz+(rau(x/40,y/24,s+16)-.5)*.3;                                                                                               // Basaltplatten
  fe[3][o]=rau(x/150,y/80,s+7)*.58+rau(x/46,y/27,s+8)*.42-rz*.55-Math.max(0,1-Math.hypot((x-1040)/420,(y-800)/170))*.05+Math.max(0,he)*.17+Math.max(0,1-Math.hypot((x-1900)/340,(y-400)/150))*.3;                                              // Schwefelkruste, dicht am Heißen
  fe[4][o]=(rau(x/330,y/190,s+9)-.5)*.17+(rau(x/90,y/60,s+10)-.5)*.11;
  fe[5][o]=S.w>1?Math.max(-60,S.R.nass(x,y)):-60;fe[6][o]=rau(x/150,y/90,s+14)*.6+rau(x/44,y/28,s+15)*.4-Math.max(0,he+.12)*.7}
 var K1=kachel(260,5,1),K2=kachel(238,14,2),K3=kachel(264,3,3),pl=bloecke(64,34,s+70,1700),A=[0,0,0,0],z=new Float32Array(N),st=new Float32Array(N),re=fe.map(function(){return new Float32Array(GB)});F0=new Float32Array(B0);for(x=0;x<B0;x++)F0[x]=fuss(x);MAT=new Uint8Array(B0*Z0);
 for(y=Y0;y<Z0;y++){j=Math.floor((y-Y0)/GR);var fy=(y-Y0)/GR-j;for(k=0;k<N;k++)for(i=0;i<GB;i++)re[k][i]=fe[k][j*GB+i]*(1-fy)+fe[k][(j+1)*GB+i]*fy;
  var o1=(y%K1.n)*K1.n,o2=(y%K2.n)*K2.n,o3=(y%K3.n)*K3.n;
  for(x=0;x<B0;x++){if(x%GR===0){i=x/GR;for(k=0;k<N;k++){z[k]=re[k][i];st[k]=(re[k][i+1]-z[k])/GR}}else for(k=0;k<N;k++)z[k]+=st[k];if(y<F0[x])continue;
   o=y*B0+x;var a1=K1.a[o1+x%K1.n],a2=K2.a[o2+x%K2.n],a3=K3.a[o3+x%K3.n],l1=K1.l[o1+x%K1.n],l2=K2.l[o2+x%K2.n],l3=K3.l[o3+x%K3.n],fr=(a1-.5)*.5+(a2-.5)*.5+(a3-.5)*.35,m=0,v,r=FA.schotter,na=z[5]+(rau(x/75,y/75,S.s+80)-.5)*76,kr=z[3]+fr*.26;
   if(z[5]>-59&&na+fr*22>0){m=5;r=na<26+a1*24?E.gelb:E.wasser;v=.38+(na<16?.16:.05)+(Math.sin(y*.42+a2*4+z[4]*40)>.86?.24:0)+(a1-.5)*.16;if(na+fr*22<4){r=E.kreide;v=.6}}
   else if(z[0]+fr*24>0){m=1;r=E.pfad;v=.5+l1*.24+l2*.36+(a3-.5)*.1;if(kr>.7&&a1>.6){r=E.gelb;v-=.12}}
   else if(z[1]+fr*.2>.8){m=2;r=FA.gras;v=.45+l3*.4+l2*.2+(a1-.5)*.2}
   else if(kr>.7){m=4;r=kr<.722?E.rost:E.gelb;v=.5+Math.min(.1,(kr-.72)*.5)+l1*.3+l2*.36+(a3-.5)*.1;if(kr>.86&&a2>.56)v+=.09}
   else if(z[2]+fr*.1>.65){m=3;r=FA.fels;pl(x+a2*9,y*1.05,A);v=.46-A[1]*.1-A[2]*.13+(A[3]-.5)*.12+l1*.14+(a3-.5)*.05;if(A[0]<.045)v-=.22;else if(A[0]<.085&&A[3]>.45&&kr>.5){r=E.gelb;v-=.02}if(z[7]>.16){var gw=.03+Math.min(.6,z[7])*.13;if(A[0]<gw){m=7;r=E.glut;v=.2+(1-A[0]/gw)*Math.min(1,z[7]*1.7)*.8;S.GP.push(x,y,v)}else if(A[0]<gw*2.1){r=E.rost;v=.34-(A[0]/gw-1)*.1}}}
   else v=.5+l1*.28+l2*.44+l3*.07+(a3-.5)*.09;
   if(schnee&&m!==5&&m!==7&&z[6]+fr*.24>(m===1?.62:.44)){m=6;r=E.schnee;v=.62+l2*.5+l1*.16}
   if(z[5]>-26&&m<5)v-=.12;MAT[o]=m;
   if(y>Y0+2&&x>2){var n=MAT[o-2*B0-2];if(n!==m&&n<8){if(n===2||n===6||n===4)v-=.12;else if(m===2||m===6||m===4)v+=.09;else if(m===1)v-=.08;else if(m===3)v+=.07}}
   var df=y-F0[x];if(df<26)v-=.2*(1-df/26);if(m!==7)v+=z[4];var nr=r.length;i=Math.floor(v*nr+(hs(x>>1,y>>1,7)-.5)*.6);Z[o]=r[i<0?0:i>=nr?nr-1:i]}}
 krater();auflage(b)}
function mat(x,y){x|=0;y|=0;return x<0||x>=B0||y>=Z0||y<F0[x]+2?9:MAT[y*B0+x]}
function auflage(b){var z=H.zufall(20),i,j,x,y,m,t,p,q,n,s=S.s;
 // Trittplatten: der Boden ist heiß, wer hier geht, zählt sie
 for(i=0;i<21;i++){t=(i+.4)/21;p=wegpunkt(t);if(hs(i,s,41)<(Math.abs(p[1]-800)<80?.45:.1))continue;x=p[0]+(i&1?17:-17);y=p[1]+(z()-.5)*4;if(mat(x,y)>4)continue;var R0=19+z()*6;schatten(x+2,y+4,R0*1.08,R0*.56,.66);oval(x,y,R0,R0*.5,function(a,c,u,v,e){if(e>.8&&hs(a>>2,c>>1,i)<.4)return;P(a,c,T(FA.fels,.6-u*.12-v*.2+(rau(a/7,c/4,i+60)-.5)*.3+(e>.76&&v>0?-.2:0),a,c))})}
 if(S.weg)for(x=0;x<B0;x++)for(j=0;j<2;j++){y=S.weg(x)+(j?17:-15)+Math.sin(x/70)*2;if(rau(x/30,j,s)>.2&&mat(x,y)<9)for(i=-3;i<=3;i++)ton(x,y+i,i<-1?.74:i<2?.82:1.1)}
 // Schlammlöcher: gelber Kranz, grauer Brei, Ringe um jede Blase
 S.PF.forEach(function(p,k){p[4]=0;if(S.w>1&&S.R.nass(p[0],p[1])>-p[2]*1.5-40||mat(p[0],p[1])>=5&&mat(p[0],p[1])!==6||hs(k,s,42)<.12)return;p[4]=1;var B=[0,1,2].map(function(i){return[(hs(k,i,43)-.5)*1.1,(hs(k,i,44)-.5)*.9]});p[5]=B;oval(p[0],p[1],p[2]*1.35,p[3]*1.5,function(x,y,u,v){var r=Math.hypot(u*1.35,v*1.5)+(rau(x/17,y/9,k+30)-.5)*.5;if(r<.92){var g=9;B.forEach(function(c){g=Math.min(g,Math.hypot(u*1.35-c[0],(v*1.5-c[1])))});var f=.46+Math.sin(g*22)*.12*(g<.5?1:.3)+(rau(x/20,y/5,33)-.5)*.3;if(g<.1)f=.16;if(r>.82&&v<0)f=.1;P(x,y,T(E.schlamm,f,x,y));MAT[y*B0+x]=5}else if(r<1.3&&mat(x,y)!==5&&mat(x,y)<9)P(x,y,T(r>1.2?E.rost:E.gelb,r<1?.74:.62-(r-1)*.5+(v>0?.08:0)+(rau(x/5,y/3,9)-.5)*.2,x,y))})});
 // Splitter, Brocken, Schwefelkrümel
 for(i=0;i<14000;i++){x=z()*B0;y=330+z()*1110;m=mat(x,y);if(m>4||m===2&&i%4)continue;if(z()<.5){ton(x,y,1.18);ton(x+1,y,1.1);ton(x+1,y+1,.78);ton(x+2,y+1,.82)}else{ton(x,y,.78);ton(x+1,y,.84)}}
 for(i=0;i<900;i++){x=z()*B0;y=356+z()*1080;var mi=Math.hypot((x-1040)/900,(y-800)/520);if(mi<z()*1.05)continue;m=mat(x,y);if(m>4)continue;kiesel(x,y,1.6+z()*(mi>.8?4.4:2.6),i%6===0?E.gelb:i%3?FA.schotter:FA.fels,i)}
 for(x=6;x<B0;x+=9+z()*20){if(Math.abs(x-S.cx)<KX+24||Math.abs(x-366)<70)continue;y=fuss(x)+z()*13;kiesel(x,y,4+z()*8,z()<.4?E.gelb:FA.fels,x|0)}
 for(i=0;i<110;i++){p=wegpunkt(z());x=p[0]+(z()-.5)*110;y=p[1]+(z()-.5)*30;if(mat(x,y)<5)kiesel(x,y,1.3+z()*2,E.block,i+50)}
 // Tritte vom Steg her: am Anfang gemessen, dann in immer größeren Sätzen
 for(i=0;i<7;i++){var ax=S.cx-320+(z()-.5)*40,ay=398,bx=[520,980,1190,1420,860,1330,470][i],by=[860,700,900,760,1010,1080,760][i],l=Math.hypot(bx-ax,by-ay);t=0;for(j=1;t<1;j++){t+=(17+j*2.6)/l;x=ax+(bx-ax)*t+Math.sin(t*3+i)*26+(j&1?6:-6);y=ay+(by-ay)*t;if(mat(x,y)>4||mat(x,y)===3)continue;oval(x,y,3.6,5.4,function(a,c,u,v){ton(a,c,v<-.2?.74:.86)});oval(x,y+5.5,3,1.1,function(a,c){ton(a,c,1.12)})}}
 for(i=0;i<5200;i++){x=z()*B0;y=360+z()*1070;m=mat(x,y);if(m!==2&&(m>1||i%70))continue;n=3+z()*3|0;var h=5+z()*8;for(j=0;j<n;j++)for(var a=0;a<h;a++)P(x+(j-n/2)*1.7+(j-n/2)*a*a/h/h*2,y-a,FA.gras[Math.min(6,1+(j%2)+(a/h*4.4|0))])}
 kreide('lava1',1400,884);kreide('lava2',1420,926);
 function kreide(t,x,y){if(mat(x,y)>4)return;var c=H.leinwand(160,24),g=c.getContext('2d',{willReadFrequently:true});H.schrift(g,H.t(t),80,2,16,'#000');var d=g.getImageData(0,0,160,24).data;for(var j=0;j<24;j++)for(var i=0;i<160;i++)if(d[(j*160+i)*4+3]>110)for(var e=0;e<4;e++)if(hs(i*2+e,j,8)>.24)P(x-160+i*2+(e&1),y-20+j*2+(e>>1),E.kreide[1+(e&1)])}}

// ── Bausteine der stehenden Dinge (Koordinaten um den Fußpunkt) ──
function br(ax,ay,bx,by,w,r,v,k,o){H.brett(ax,ay,bx,by,w,Object.assign({r:r,v:v,k:k|0},o))}
function balken(ax,ay,bx,by,w,v,k,o){br(ax,ay,bx,by,w,H.FASSUNG[S.fn].holz,v,k,Object.assign({rund:1},o))}
// Felsbrocken mit Kanten; KR > 0: obenauf Schwefelbelag, je größer, desto tiefer herunter
var KR=0;
function fels(x,y,rx,ry,k,v,r){r=r||FA.fels;var n=9,W=[],M=[],i,j,m=Math.max(4,Math.round(rx*ry/150));for(i=0;i<n;i++)W.push(.8+hs(k,i,1)*.3);for(i=0;i<m;i++){var a=hs(k,i,2)*TAU,q=Math.sqrt(hs(k,i,3))*.95;M.push([Math.cos(a)*q,Math.sin(a)*q,hs(k,i,4)])}
 for(var Y=-Math.ceil(ry*1.1);Y<=ry*.86;Y++)for(var X=-Math.ceil(rx*1.1);X<=rx*1.1;X++){var u=X/rx,w=Y/ry,t=(Math.atan2(w,u)/TAU+1)*n%n,g=t|0,d=Math.hypot(u,w)/(W[g]+(W[(g+1)%n]-W[g])*(t-g));if(d>1)continue;var e=9,f=9,o=0;for(j=0;j<m;j++){var c=(M[j][0]-u)*(M[j][0]-u)+(M[j][1]-w)*(M[j][1]-w);if(c<e){f=e;e=c;o=j}else if(c<f)f=c}
  var h=Math.sqrt(f)-Math.sqrt(e),l=(v==null?.52:v)-M[o][0]*.2-M[o][1]*.3+(M[o][2]-.5)*.16+(rau((x+X)/4+90,(y+Y)/3+300,k)-.5)*.15-(w>.55?.12:0);if(h<.07)l-=.17;else if(h<.15&&w-M[o][1]<0)l+=.08;var kr=KR?KR-1-w-(rau((x+X)/6+60,(y+Y)/8+60,k)-.5)*1.2:-1;H.punkt(x+X,y+Y,T(kr>.09?E.gelb:kr>0?E.rost:r,kr>0?l+.08:l,x+X+200,y+Y+400))}}
function quader(x,y,rx,ry,k,v,r){r=r||FA.fels;for(var Y=-Math.floor(ry);Y<=ry;Y++)for(var X=-Math.floor(rx);X<=rx;X++){var a=rx-Math.abs(X),c=ry-Math.abs(Y);if(a+c<3+hs(k,X>0?1:2,Y>0?1:2)*3)continue;var l=v-Y/ry*.12+(rau((x+X)/5+60,(y+Y)/3+300,k)-.5)*.26;if(c<2)l+=Y<0?.16:-.2;if(a<2)l+=X<0?.08:-.16;H.punkt(x+X,y+Y,T(r,l,x+X+300,y+Y+400))}}
function laterne(x,y,an){H.kasten(x-1,y-6,2,5,H.C.eisen[4]);H.kasten(x-6,y-1,12,2,H.C.eisen[4]);H.kasten(x-5,y+1,10,12,H.C.eisen[1]);H.kasten(x-3,y+2,6,10,an?E.gelb[2]:H.C.eisen[2]);if(an){H.kasten(x-2,y+4,4,7,E.gelb[3]);H.kasten(x-1,y+6,2,4,E.gelb[4])}H.kasten(x-6,y+13,12,2,H.C.eisen[3])}
// Schwefelblock: Deckfläche hell, Vorderseite dunkler, Kanten abgestoßen
function barren(x,y,b,h,k){var t=5,i,j,w=b/2,f=(hs(k,1,7)-.5)*.16;for(j=-t;j<h;j++){var o=j<0,e=o?(j+t)*.3-1.5:j/h*-.8,re=w-1+(o?-j*.5:0);for(i=-w+(o?-j*.5:0)-e*.4;i<=re-(j===h-1?1:0);i++){if((j===-t||j===h-1)&&hs(i>>1,j,k)<.16)continue;var v=o?.9-(i/w)*.05:.6-j/h*.16-i/w*.1;if(j===0)v+=.14;if(j===h-1)v-=.26;if(!o&&i>w-3)v-=.18;if(!o&&i<-w+1.5)v+=.1;v+=(rau((x+i)/5+60,(y+j)/3+300,k)-.5)*.2+f;H.punkt(x+i,y-h+j,T(E.block,v,x+i+90,y+j+90))}}if(k%3===0)for(i=0;i<5;i++)H.punkt(x-w*.3+i,y-h+3+i*(k%2?1:.6),E.block[1])}
// Zapfen: k-mal gewachsene Schwefelkegel; ab = hängt
function kegel(x,y,b,h,k,ab,r){r=r||E.gelb;for(var j=0;j<h;j++){var q=j/h,w=b/2*(ab?1-q:q)*(.8+rau(j/7,k,5)*.45)+1;for(var i=-w;i<=w;i++)H.punkt(x+i+Math.sin(j/11+k)*1.4,y+(ab?j:j-h),T(r,.6-i/w*.3+(rau(i/3+40,j/8,k)-.5)*.4+(j%9<1?-.12:0),x+i+90,j+k))}}
function tropf(x,y,l,k){for(var j=0;j<l;j++)H.kasten(x,y+j,j<l-3?2:3,1,E.block[j<l*.4?4:3]);H.punkt(x,y+l-1,E.block[6])}
function kugelig(x,y,rx,ry,r,v,k){H.klumpen(x,y,rx,ry,r,{v:v,rau:0,k:k|0})}

// ── Große Dinge ──
var DING={
 // Das Höllentor: Felsenmaul mit gelben Zapfen als Zähnen, zwei Laternen als Augen, darüber die Öffnungszeiten
 maul:function(d){var x,y,i,w=84,h=128;
  // Trockenmauer und Felsrahmen
  for(var s=-1;s<2;s+=2)for(var r=0;r<8;r++)for(i=0;i<4-r*.42;i++){var bx=s*(112+i*25+(r%2)*9);quader(bx+(hs(r,i,s+3)-.5)*4,-7-r*15,13.5+(hs(r,i,s+4)-.5)*4,7.6,d.k+r*9+i+(s>0?70:0),.5+(hs(r,i,s+9)-.5)*.22-(s>0?.05:0),hs(r,i,s+12)>.86?E.gelb:FA.fels)}
  for(y=-h-6;y<4;y++)for(x=-w-10;x<=w+10;x++){var t=Math.pow(Math.abs(x)/(w+4),2.4)+Math.pow(Math.max(0,-y-30)/(h-30),2.4);if(t>1.05+(rau(x/9+30,y/9+30,d.k)-.5)*.2)continue;var g=(y+58)/62-Math.abs(x)/w*.35+(rau(x/14+20,y/9+40,d.k+3)-.5)*.35;H.punkt(x,y,g>.05?T(E.glut,g*.72,x+90,y+220):T(E.dunkel,.2+(rau(x/7+20,y/6+40,d.k)-.5)*.3,x+90,y+220))}
  for(i=0;i<5;i++)for(x=-44+i*3;x<=44-i*3;x++){y=-30+i*7;H.punkt(x,y,FA.fels[x<0?4:3]);H.punkt(x,y+1,FA.fels[2]);H.punkt(x,y+2,E.dunkel[1])}
  // Augen
  laterne(-30,-92,1);laterne(30,-92,1);
  for(i=0;i<26;i++){var a=Math.PI*(.02+i/25*.96),q=8+hs(i,1,d.k)*9;fels(Math.cos(a)*(w+9+hs(i,2,d.k)*6),-26-Math.sin(a)*(h-20+hs(i,3,d.k)*8),q+8,q+3,d.k+i,.52-Math.cos(a)*.1,i%6===2?E.gelb:0)}
  for(i=0;i<11;i++){x=-70+i*14;y=-26-Math.pow(1-Math.pow(Math.abs(x)/84,2.4),1/2.4)*(h-30)-1;kegel(x,y,13,18+hs(i,5,d.k)*26*(1-Math.abs(x)/110)+6,i,1)}
  [[-70,20],[-55,30],[-40,14],[42,16],[56,33],[71,20]].forEach(function(p,i){kegel(p[0],3,15,p[1],i+20)});
  // Hörner aus verkohltem Holz, daran die roten Lappen der Weltkarte
  [-1,1].forEach(function(s){var X=s*74,Y=-h-8,A=s>0?-.9:-2.24;for(i=0;i<11;i++){var nx=X+Math.cos(A)*11,ny=Y+Math.sin(A)*11;br(X,Y,nx,ny,17-i*1.35,E.kohle,.52-s*.08,d.k+i,{rund:1});X=nx;Y=ny;A-=s*.13}H.kasten(s*104-5,-h-46,11,17,H.C.rot[3]);H.kasten(s*104-5,-h-46,3,17,H.C.rot[4]);for(i=0;i<11;i++)H.kasten(s*104-5+i,-h-29,1,hs(i,s,3)*6,H.C.rot[2])});
  H.seil(-60,-h-34,-58,-h-10,0,3);H.seil(60,-h-34,58,-h-10,0,3);H.schild(0,-h-42,212,48,[[H.t('tor1'),2],[H.t('tor2'),1]],{k:d.k%40,schief:.012});
  br(-150,2,-150,-52,6,H.C.holz,.5,1);H.schild(-150,-72,66,28,[[H.t('nummer1'),1],[H.t('nummer2'),1]],{k:8,r:H.C.bleich,schief:-.03});H.kasten(-155,-40,11,13,H.C.knochen[5]);H.kasten(-155,-40,11,2,H.C.knochen[6]);H.kasten(-154,-27,2,5,H.C.knochen[4]);H.kasten(-152,-35,5,1,H.C.rot[2]);H.kasten(-152,-32,5,1,H.C.rot[2])},
 // Steg über dem Krater: durchhängend, drei Bohlen fehlen, an der Lücke steht noch eine Sandale
 steg:function(d){var i,x,y;function dk(x){return -88+Math.cos(x/330*Math.PI/2)*22}function halt(x,f){return dk(x)-38+f*Math.sin((x+330)/110*Math.PI)*-4}
  for(i=-3;i<3;i++)H.seil(i*110,dk(i*110)-30,(i+1)*110,dk((i+1)*110)-30,7,2);
  for(i=0;i<650;i+=2){x=-325+i;y=dk(x);H.kasten(x,y-4,2,3,H.C.holz[2]);H.kasten(x,y+13,2,5,H.C.holz[(i>>5)%2+1])}
  for(i=0;i<38;i++){x=-325+i*17.6;if(i===13||i===14||i===25)continue;y=dk(x);var kk=hs(i,5,d.k)<.16,sch=6+(hs(i,2,d.k)-.5)*4;br(x+sch,y-6-hs(i,3,d.k)*2,x-1,y+13+hs(i,4,d.k)*3,15,kk?E.kohle:H.C.bleich,.58+hs(i,1,d.k)*.2,i,{zack:2});H.kasten(x-8,y+13+hs(i,4,d.k)*3,14,3,kk?E.kohle[1]:H.C.holz[1])}
  // eine Bohle baumelt noch
  H.seil(-80,-54,-78,-40,0,2);br(-84,-40,-70,-20,11,E.kohle,.55,4,{zack:4});
  for(i=-3;i<=3;i++){if(i===-1)continue;x=i*110;br(x,dk(x)+14,x,dk(x)-36,i%3?7:15,H.FASSUNG[S.fn].holz,.56,i+9,{rund:1})}
  for(i=-3;i<3;i++){x=i*110;if(i===-2||i===-1){if(i<-1)H.seil(x,dk(x)-28,x+66,dk(x+66)+18,2,3);continue}H.seil(x,dk(x)-30,x+110,dk(x+110)-30,11,3)}
  // Endböcke am Rand
  [-330,330].forEach(function(x,i){balken(x-14,-48,x-7,-142,12,.52-i*.08,d.k+i);balken(x+15,-40,x+8,-140,12,.48-i*.08,d.k+i+3);balken(x-22,-130,x+24,-132,10,.6-i*.08,d.k+i+6);for(var j=0;j<4;j++)H.seil(x-14,-124+j*4,x+14,-122+j*4,0,3)});
  H.schild(-258,-152,102,34,[[H.t('steg1'),1],[H.t('steg2'),1]],{k:d.k%30,r:H.C.bleich,schief:.03});br(-258,-118,-258,-78,5,H.C.holz,.5,2);
  // Sandale
  H.kasten(-116,-74,15,4,H.C.leder[2]);H.kasten(-116,-75,15,2,H.C.leder[4]);H.kasten(-111,-80,2,5,H.C.leder[5]);H.kasten(-106,-79,3,4,H.C.leder[5]);
  // Eimer am Seil
  H.seil(166,-54,166,-16,0,2);for(y=0;y<14;y++)for(x=-7+y*.12;x<7-y*.12;x++)H.punkt(166+x,-16+y,T(y%10<2?H.C.eisen:H.C.holz,.6-x*.03,x+20,y));H.kasten(160,-17,12,3,E.block[4])},
 // Fundbüro: fünf Paar Augenbrauen
 brauen:function(d){br(-36,3,-35,-94,7,H.C.holz,.5,1);br(36,3,35,-94,7,H.C.holz,.44,2);for(var i=0;i<4;i++)br(-40,-78+i*14,40,-78+i*14,14.5,H.C.bleich,.62-i*.02,i+3,{zack:2});H.schild(0,-104,92,18,[[H.t('fund'),1]],{k:4});[[-22,-74,1],[14,-74,0],[-22,-56,3],[14,-56,1],[-4,-38,2]].forEach(function(p,k){for(var s=0;s<2;s++)for(var x=0;x<9;x++){var y=Math.abs(x-4)*.5;H.kasten(p[0]+s*13+x-5,p[1]+(s?x:8-x)*.25+y,1,2+(x>1&&x<7?1:0),[H.C.holz[0],H.C.rot[1],H.C.grau[6],H.C.holz[2]][p[2]])}H.punkt(p[0]+5,p[1]-3,H.C.eisen[6])})},
 plan:function(d){var i;balken(-106,4,-104,-186,12,.5,d.k);balken(106,4,104,-188,12,.44,d.k+1);br(-100,-14,96,-40,7,H.C.holz,.36,d.k+2);H.dach(0,-214,250,26,H.FASSUNG[S.fn].dach,d.k,{oben:216,lage:12});H.schild(0,-190,214,32,[[H.t('plan'),2]],{k:d.k%50});
  for(i=0;i<8;i++)br(-100,-150+i*14,100,-150+i*14,14.5,H.C.grau,.2+(i%2)*.03,d.k+i,{zack:2});
  for(i=0;i<5;i++)H.kasten(-94,-156+i*27,188,1,E.kreide[0]);H.kasten(-18,-156,1,109,E.kreide[0]);
  [1,2,3,4].forEach(function(n,i){H.wort(H.t('zeit'+n),-56,-150+i*27,1,E.kreide[3]);H.wort(H.t('tut'+n),40,-150+i*27+(i&1),1,i===3?E.block[5]:E.glut[5])});
  br(-60,-38,60,-38,6,H.C.holz,.66,9);H.kasten(-40,-44,9,3,E.kreide[3]);H.kasten(-26,-43,5,2,E.kreide[2]);H.klumpen(20,-44,8,4,H.C.leder,{v:.6});
  // Der Plan wird seit Jahren nur nachgezogen
  H.schild(0,-30,150,15,[[H.t('planfuss'),1]],{k:5,r:H.C.bleich,schief:-.01})},
 // Anwesenheit: alle Marken hängen unter IN
 marken:function(d){var i,j;balken(-64,3,-62,-120,9,.5,d.k);balken(64,3,62,-120,9,.44,d.k+1);for(i=0;i<6;i++)br(-68,-112+i*15,68,-112+i*15,15.5,H.FASSUNG[S.fn].brett,.4+hs(i,1,d.k)*.12,d.k+i,{zack:3});H.schild(-32,-134,48,17,[[H.t('drin'),1]],{k:3});H.schild(32,-134,48,17,[[H.t('raus'),1]],{k:4,r:H.C.bleich});H.kasten(0,-116,2,84,H.C.holz[0]);
  for(j=0;j<5;j++)for(i=0;i<4;i++){var x=-56+i*14,y=-110+j*15;H.kasten(x+3,y-2,2,3,H.C.eisen[5]);if(i===2&&j===3){continue}H.kasten(x,y,9,10,H.C.bronze[3+(hs(i,j,d.k)*3|0)]);H.kasten(x,y,9,2,H.C.bronze[6]);H.kasten(x+2,y+5,5,1,H.C.holz[0]);H.kasten(x+58,y-2,2,3,H.C.eisen[5])}
  // eine Spinne hätte hier Ruhe gehabt: Netz in der leeren Hälfte
  for(i=0;i<6;i++)for(j=0;j<26;j++)H.punkt(60-Math.cos(i*.31)*j,-112+Math.sin(i*.31)*j,H.C.knochen[4]);for(j=8;j<26;j+=7)for(i=0;i<1.56;i+=.05)H.punkt(60-Math.cos(i)*j,-112+Math.sin(i)*j,H.C.knochen[4]);
  H.kasten(-22,-9,9,9,H.C.bronze[4]);H.kasten(-22,-9,9,2,H.C.bronze[6]);H.schild(0,-24,108,15,[[H.t('marke'),1]],{k:7,r:H.C.bleich,schief:.02})},
 // Raucherzimmer: Steinhütte, qualmt aus jeder Ritze. Daneben das Werkzeug der Leitung
 rauch:function(d){var i,r,x,y,f=H.FASSUNG[S.fn];for(r=0;r<8;r++)for(i=0;i<7;i++){x=-75+i*25+(r%2)*9-4;quader(x,-7-r*15,13,7.6,d.k+r*7+i,.5+(hs(r,i,d.k)-.5)*.2-(i>4?.06:0),hs(r,i,d.k+2)>.9?E.gelb:FA.fels)}
  for(y=-84;y<4;y++)for(x=6;x<54;x++)H.punkt(x,y,T(E.dunkel,.1+(y>-16?.2:0)+(hs(x>>1,y>>1,3)-.5)*.2,x,y+90));for(i=0;i<9;i++){var q=hs(i,1,d.k);H.klumpen(12+i*4.4,-80+hs(i,2,d.k)*24,7+q*4,5+q*3,E.asche,{v:.62,k:i,rau:.5})}
  br(2,4,2,-88,8,f.holz,.55,1);br(58,4,58,-88,8,f.holz,.45,2);br(-3,-88,64,-89,9,f.holz,.6,3);
  H.kasten(-62,-88,40,26,E.dunkel[2]);for(i=0;i<5;i++)H.klumpen(-56+i*8,-84+(i%2)*5,7,5,E.asche,{v:.66,k:i,rau:.5});br(-67,-90,-17,-90,7,f.holz,.6,7);br(-67,-59,-17,-59,8,f.holz,.66,8);br(-42,-88,-42,-62,4,f.holz,.5,9);
  H.schild(-40,-50,90,30,[[H.t('rauch1'),1],[H.t('rauch2'),1]],{k:d.k%30,r:H.C.bleich,schief:-.02});
  for(y=-172;y<-140;y++)H.kasten(42,y,18,1,FA.fels[y%7===0?1:4]);H.kasten(39,-176,24,5,FA.fels[5]);H.dach(0,-166,214,54,f.dach,d.k,{oben:166,lage:12});
  // Dreizack zwischen Schaufel und Rechen
  br(82,2,86,-70,4,H.C.holz,.62,11,{rund:1});br(86,-68,87,-86,12,H.C.eisen,.55,12);br(96,2,99,-74,4,E.kohle,.62,13,{rund:1});H.kasten(90,-78,19,3,H.C.eisen[5]);[90,98,106].forEach(function(x){H.kasten(x,-96,3,18,H.C.eisen[6]);H.kasten(x+1,-99,1,3,H.C.eisen[7])});br(110,2,112,-68,4,H.C.holz,.6,14,{rund:1});H.kasten(103,-72,19,3,H.C.holz[5]);for(i=0;i<5;i++)H.kasten(103+i*4,-69,2,6,H.C.holz[4]);H.schild(99,-28,50,15,[[H.t('leitung'),1]],{k:2,r:H.C.bleich})},
 halde:function(d){var i,z=[];for(i=0;i<240;i++){var u=(hs(i,1,d.k)-.5)*2,h=Math.pow(1-Math.abs(u),.8)*130*hs(i,2,d.k);z.push([u*(150-h*.42),-h+hs(i,7,d.k)*12-5,i])}z.sort(function(p,q){return p[1]-q[1]});
  for(i=0;i<60;i++){var U=(hs(i,6,d.k)-.5)*2;H.klumpen(U*110,-Math.pow(1-Math.abs(U),.8)*110*(i%7)/7-6,24,17,E.gelb,{v:.34,k:i,rau:.4})}z.forEach(function(p){var g=6+hs(p[2],3,d.k)*10;fels(p[0],p[1],g,g*.76,p[2],.52+(hs(p[2],4,d.k)-.5)*.16-p[0]/150*.12,p[2]%5===0?E.rost:p[2]%3?E.gelb:FA.schotter)});
  br(-34,-2,-33,-50,6,H.C.holz,.5,1);H.schild(-34,-74,96,30,[[H.t('halde1'),1],[H.t('halde2'),1]],{k:6,r:H.C.bleich,schief:.04});br(24,-108,46,-168,4,H.C.holz,.66,3,{rund:1});H.kasten(40,-176,14,3,H.C.holz[6])},
 // Dampfspalte als Badehaus
 schlot:function(d){var i,y,x;fels(-46,-7,18,12,d.k+3,.46);fels(48,-6,17,11,d.k+4,.4);for(y=-72;y<4;y++){var t=(y+72)/76,w=17+Math.pow(t,1.5)*40+rau(y/6,1,d.k)*5;for(x=-w;x<=w;x++){var q=rau(x/13+30,y/17+30,d.k+5);H.punkt(x,y,T(q<.3?FA.fels:q<.36?E.rost:E.gelb,.58-x/w*.28+(rau(x/4+30,y/8+30,d.k+6)-.5)*.5-t*.1,x+90,y+90))}}
  for(y=-7;y<=7;y++)for(x=-19;x<=19;x++){var e=x*x/361+y*y/49;if(e<1)H.punkt(x,-72+y,e>.6?T(E.gelb,y<0?.5:.9,x+50,y+50):T(E.glut,.1+(1-e)*.3+(y>0?.16:0),x+50,y+50))}for(i=0;i<6;i++)tropf(-15+i*6,-66+hs(i,3,d.k)*3,8+hs(i,4,d.k)*20,i);
  br(-60,3,-60,-44,5,H.C.holz,.5,1);H.schild(-58,-70,102,30,[[H.t('bad1'),1],[H.t('bad2'),1]],{k:d.k%20,r:H.C.bleich,schief:-.03});
  // Handtuch, ordentlich gefaltet, und Holzschuhe
  br(34,1,70,1,5,H.C.holz,.6,3);br(38,-3,60,-3,7,H.C.knochen,.72,4);H.kasten(38,-4,22,2,H.C.rot[3]);H.kasten(62,-5,10,4,H.C.holz[6]);H.kasten(64,-8,5,3,H.C.leder[4])},
 // Schmelzkessel auf gemauertem Ofen, Rinne in zwei Holzformen. Am Schild glimmt es
 kessel:function(d){var i,r,x,y;for(r=0;r<4;r++)for(i=0;i<5;i++)quader(-50+i*22+(r%2)*10-4,-7-r*13,11.5,6.8,d.k+r*5+i,.44+(hs(r,i,d.k)-.5)*.2-r*.03,r===0&&i%2?E.kohle:FA.fels);
  for(y=-38;y<3;y++)for(x=-19;x<=19;x++){if(x*x/361+Math.pow(Math.min(0,y+14)/24,2)>1)continue;H.punkt(x,y,T(E.glut,.3+(y+38)/60+(rau(x/4+20,y/5+50,d.k)-.5)*.7-Math.abs(x)/60,x+50,y+80))}br(-22,2,16,-8,8,E.kohle,.5,3,{rund:1});br(20,2,-10,-12,7,E.kohle,.6,4,{rund:1});
  // Kessel
  for(y=0;y<44;y++){var w=46*Math.sqrt(1-Math.pow(Math.max(0,y-8)/40,2));for(x=-w;x<=w;x++)H.punkt(x,-94+y,T(H.C.eisen,.42-x/w*.3-y/90+(rau(x/5+60,y/5+60,d.k)-.5)*.2+(x<-w*.4&&x>-w*.6?.14:0),x+60,y+60))}
  for(y=-10;y<=10;y++)for(x=-50;x<=50;x++){var e=x*x/2500+y*y/100;if(e<1)H.punkt(x,-95+y,e>.76?T(H.C.eisen,y<0?.4:.78-x/160,x+60,y+60):T(E.block,.62+(rau(x/10+20,y/4+20,d.k)-.5)*.7,x+60,y+60))}
  [-38,-22,-8,24].forEach(function(x,i){tropf(x,-87,10+hs(i,1,d.k)*22,i)});[-49,49].forEach(function(x){for(var a=0;a<TAU;a+=.15)H.kasten(x+Math.cos(a)*6,-78+Math.sin(a)*7,2,2,H.C.eisen[a>3?6:3])});
  // Rührstange, unten angeschmolzen
  br(14,-96,34,-146,4,H.C.holz,.66,7,{rund:1});
  // Rinne und Formen
  br(40,-84,92,-34,11,H.C.holz,.5,8);br(42,-86,92,-38,5,E.block,.7,9);balken(80,2,82,-38,6,.46,10);[[96,-2],[124,3]].forEach(function(p,i){H.kasten(p[0]-14,p[1]-15,28,15,H.C.holz[3-i]);H.kasten(p[0]-14,p[1]-15,28,2,H.C.holz[6]);for(y=0;y<6;y++)H.kasten(p[0]-11,p[1]-20+y,22,1,E.block[i?3+(y&1):5-(y>>2)]);H.kasten(p[0]-14,p[1]-21,28,2,H.C.holz[5])});tropf(93,-32,13,1);
  // Verbotsschild, eine Ecke schon Kohle
  br(-84,3,-84,-62,6,H.C.holz,.5,11);H.schild(-88,-94,92,34,[[H.t('feuer1'),1],[H.t('feuer2'),1]],{k:d.k%30,schief:.03});for(y=-98;y<-56;y++)for(x=-72;x<-38;x++){var c=(x+72)/34-(-56-y)/42*.2+(rau(x/4+50,y/4+90,d.k)-.5)*.5;if(c>1.02)H.punkt(x,y,0);else if(c>.92)H.punkt(x,y,E.glut[3+(x&1)]);else if(c>.7)H.dunkel(x,y,.36)}},
 // Schultertrage mit zwei Körben Schwefel auf dem Bock
 trage:function(d){var i;[-44,44].forEach(function(x,k){balken(x-9,3,x,-54,7,.5-k*.06,d.k+k);balken(x+10,3,x,-54,7,.42-k*.06,d.k+k+2)});br(-66,-56,66,-55,8,H.C.holz,.66,d.k+5,{rund:1});H.klumpen(0,-60,15,5,H.C.leder,{v:.6,rau:.1});
  [-54,54].forEach(function(x,k){H.seil(x-12,-28,x,-54,0,2);H.seil(x+12,-28,x,-54,0,2);korb(x,0,36,27,1,d.k+k)});H.schild(0,-34,64,30,[[H.t('trage1'),1],[H.t('trage2'),1]],{k:d.k%20,r:H.C.bleich,schief:.02});H.seil(-20,-52,-20,-32,0,2);H.seil(20,-52,20,-32,0,2)},
 // Schlammtopf mit Rand: die Suppe
 suppe:function(d){var x,y,i;for(y=-26;y<8;y++)for(x=-62;x<=62;x++){var e=x*x/3700+(y+10)*(y+10)/300+(rau(x/9+40,y/6+40,d.k)-.5)*.2;if(e>1)continue;H.punkt(x,y,T(rau(x/10+40,y/8+40,d.k+2)<.4?E.rost:E.gelb,.56-x/240-(y+10)/60+(rau(x/4+40,y/3+40,d.k+1)-.5)*.5,x+70,y+70))}
  for(y=-22;y<0;y++)for(x=-46;x<=46;x++){var q=x*x/2050+(y+13)*(y+13)/76;if(q<1)H.punkt(x,y,T(E.schlamm,(y<-17?.12:.5)+Math.sin(Math.hypot(x+12,(y+12)*2.6)/2.6)*.1+(rau(x/12+30,y/4+30,d.k)-.5)*.3,x+60,y+60))}
  br(20,-14,44,-62,4,H.C.holz,.66,3,{rund:1});H.kasten(12,-15,12,3,H.C.eisen[4]);br(-52,4,-52,-46,6,H.C.holz,.5,1);H.schild(-46,-74,112,30,[[H.t('suppe1'),1],[H.t('suppe2'),1]],{k:d.k%20,r:H.C.bleich,schief:-.02});
  H.klumpen(60,1,10,5,H.C.holz,{v:.6,rau:0});H.klumpen(60,-1,8,3,E.schlamm,{v:.5,rau:0})},
 // Blockstapel zum Trocknen. Einer wurde probiert
 stapel:function(d){var i,r;for(i=0;i<3;i++)balken(-58+i*52,3,-46+i*52,-5,9,.4,d.k+i);for(r=0;r<4;r++)for(i=0;i<5-r;i++)barren(-50+i*25+r*12.5,-5-r*17,24,15,d.k+r*7+i);
  // Zungenabdruck
  H.klumpen(26,-30,4,6,E.rost,{v:.7,rau:0});H.kasten(26,-34,1,7,E.rost[2]);br(74,3,72,-46,5,H.C.holz,.5,4);H.schild(56,-68,86,17,[[H.t('lecken'),1]],{k:9,r:H.C.bleich,schief:.03})},
 // Der stand zu lange still
 steher:function(d){var i;kegel(-34,3,24,42,3);kegel(32,3,28,56,4);kegel(-14,5,16,24,6);for(var y=-88;y<4;y++){var q=(y+88)/92,w=q<.24?11+Math.sin(q/.24*Math.PI)*4:q<.32?12:17+Math.pow(q,3)*13+rau(y/7,3,d.k)*4;for(var x=-w;x<=w;x++)H.punkt(x,y,T(E.gelb,.6-x/w*.3+(rau(x/4+40,y/9+40,d.k)-.5)*.42-(q>.29&&q<.35?.2:0),x+60,y+90))}
  for(i=0;i<7;i++)kegel(-15+i*5,-50+hs(i,1,d.k)*8,6,10+hs(i,2,d.k)*13,i,1);br(-17,-66,17,-64,8,H.C.rot,.6,2);br(10,-62,15,-40,8,H.C.rot,.5,3,{zack:4});H.klumpen(0,-92,15,9,H.C.leder,{v:.6,rau:.04,unten:-88});br(-23,-88,23,-88,4,H.C.leder,.6,5);
  br(52,4,52,-32,5,H.C.holz,.5,1);H.schild(54,-58,88,30,[[H.t('still1'),1],[H.t('still2'),1]],{k:7,r:H.C.bleich,schief:.03})},
 block:function(d){var i,g=d.r/40;fels(22*g,-15*g,27*g,20*g,d.k+3,.44);KR=.72;fels(-6*g,-26*g,36*g,31*g,d.k);KR=0;fels(-34*g,-8*g,16*g,12*g,d.k+7,.55);for(i=0;i<4;i++)tropf(-24+i*11,-42*g,8+hs(i,3,d.k)*16,i)},
 fels:function(d){var g=.8+hs(d.k,1,2)*.7;fels(24*g,-13*g,28*g,18*g,d.k+3,.44);fels(-8*g,-26*g,36*g,30*g,d.k);fels(-36*g,-7*g,17*g,11*g,d.k+7,.56,E.gelb)},
 zapfen:function(d){var n=5+hs(d.k,1,1)*3|0,L=[];for(var i=0;i<n;i++)L.push([(hs(d.k,i,2)-.5)*90,2+hs(d.k,i,5)*6,18+hs(d.k,i,3)*14,24+hs(d.k,i,4)*74]);L.sort(function(a,b){return a[1]-b[1]});L.forEach(function(p,i){kegel(p[0],p[1],p[2],p[3],d.k+i)})},
 busch:function(d){if(S.fn==='trocken'||S.fn==='gruen')busch(d);else DING.fels(d)},
 // Verkohlter Baum, an den Rissen glimmt er noch
 baum:function(d){if(S.fn==='gruen'&&d.k%3===0)return tanne(d);var h=110+hs(d.k,1,1)*110;balken(-15,3,-3,-14,9,.4,1);balken(16,4,3,-14,9,.36,2);function ast(x,y,a,l,w,n){var X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;br(x,y,X,Y,w,E.kohle,.52,d.k+n,{rund:1,zack:w<5?3:0});if(n<9&&l>18)for(var i=0;i<2;i++)ast(x+(X-x)*(.62+i*.36),y+(Y-y)*(.62+i*.36),a+(i?-1:1)*(.45+hs(n,i,d.k)*.5),l*(.56+hs(n,i+2,d.k)*.16),w*.6,n*2+i+1)}ast(0,4,-1.57+(hs(d.k,2,1)-.5)*.2,h*.55,17,0);for(var i=0;i<9;i++){var y=-12-hs(i,5,d.k)*h*.4;H.kasten((hs(i,6,d.k)-.5)*9,y,1+(i&1),3+hs(i,7,d.k)*6,E.glut[3+(i%3)])}}};
function korb(x,y,b,h,voll,k){var i,j;for(j=0;j<h;j++){var w=b/2*(.78+.22*(1-j/h));for(i=-w;i<w;i++){var v=.6-(i/w)*.24+(j%4===3?-.2:((i+60>>2)+(j>>2)&1)?.05:-.07)+(j%4===0?.09:0)-(j>h-4?.18:0)+(j<4?.14:0);H.punkt(x+i,y-h+j,T(E.korb,v,i+80,j))}}
 for(j=-5;j<=5;j++)for(i=-b/2;i<b/2;i++)if(i*i/(b*b/4)+j*j/27<1)H.punkt(x+i,y-h+j,T(voll?E.brocken:E.dunkel,voll?.2:.2+j*.05,i+80,j+9));
 if(voll)for(i=0;i<(voll>1?11:5);i++){var u=(hs(k,i,1)-.5)*2;brocken(x+u*b*.38,y-h-1-(voll>1?(1-u*u)*12*hs(k,i,2)+2:-1),4+hs(k,i,3)*3.4,k+i)}
 for(i=-b/2;i<b/2;i++){var t=Math.sqrt(1-i*i/(b*b/4))*5;H.punkt(x+i,y-h+t,E.korb[i&2?5:3]);H.punkt(x+i,y-h+t+1,E.korb[i&2?3:1])}}

function brocken(x,y,r,k){if(r<3)H.klumpen(x,y,r,r*.8,E.block,{k:k,v:.6});else fels(x,y,r*1.08,r*.92,k,.62,E.block)}
var NADEL=F('0a1713 112620 1a372c 254a39 326048 45785a 5f9371');
function tanne(d){var h=150+hs(d.k,1,1)*170,y,x,l,n=Math.round(h/19);balken(0,2,0,-h*.6,13,.42,d.k);for(l=0;l<n;l++){var q=l/n,yb=-26-q*(h-30),w=(1-q)*62+7,ho=34;for(x=-w;x<=w;x++){var u=x/w,f=Math.floor((x+99)/7),end=yb-Math.abs(u)*7+hs(f,l,d.k)*9+(((x+99)%7)-3)*((x+99)%7-3)*-.5,oben=yb-ho*(1-Math.abs(u));for(y=oben;y<end;y++){var v=.62-u*.24-(y-oben)/(end-oben+1)*.42+(rau(x/3+50,y/6+400,d.k+l)-.5)*.5;if(end-y<2)v-=.18;H.punkt(x,y,T(E.nadel,v,x+99,y+400))}}}}
function busch(d){var i;for(i=0;i<5;i++)balken((i-2)*3,2,(i-2)*20+(hs(i,1,d.k)-.5)*20,-40-hs(i,2,d.k)*34,5,.5,d.k+i);for(i=0;i<170;i++){var a=hs(i,3,d.k)*TAU,q=Math.sqrt(hs(i,4,d.k)),x=Math.cos(a)*q*50,y=-56+Math.sin(a)*q*26;H.klumpen(x,y,4.4,2.8,FA.gras,{k:i,v:.56-(y+56)/80-x/260,rau:.4})}}

// ── Kleinkram: [x, y, Breite, Höhe über dem Fuß, Zeichner, immer da] ──
var KLEIN={
 // Vergleichsprobe: riecht es wie das dritte Ei, ist alles in Ordnung
 eier:[104,366,190,124,function(){var i,L=['ei1','ei2','ei3','ei4'];balken(-80,3,-78,-76,8,.5,1);balken(80,3,78,-76,8,.44,2);br(-88,-46,88,-46,11,H.C.holz,.6,3,{nagel:[8,164]});H.schild(0,-104,150,28,[[H.t('probe1'),1],[H.t('probe2'),1]],{k:3});L.forEach(function(t,i){var x=-63+i*42;H.klumpen(x,-53,10,3,H.C.stroh,{v:.6});H.klumpen(x,-60,6,8,[H.C.knochen,H.C.knochen,E.wasser,E.kohle][i],{v:[.86,.7,.62,.5][i],rau:.03});if(i===3){H.punkt(x-2,-62,E.glut[4]);H.punkt(x+1,-58,E.glut[5])}br(x-20,-28,x+20,-28,13,H.C.bleich,.7,i,{zack:2});H.wort(H.t(t),x,-35,1,i<3?H.C.holz[0]:H.C.rot[2])});H.kasten(-10,-14,20,14,E.dunkel[2]);H.kasten(-10,-14,20,2,H.C.holz[5])},1],
 tuecher:[108,730,190,130,function(){balken(-84,3,-80,-98,8,.5,1);balken(84,3,80,-98,8,.44,2);H.seil(-80,-92,80,-92,12,2);[[-58,H.C.rot,30],[-24,H.C.knochen,38],[10,E.wasser,32],[42,H.C.leder,26]].forEach(function(q,k){for(var x=0;x<24;x++){var o=-88+Math.sin((q[0]+x+80)/160*Math.PI)*12,l=q[2]+Math.sin(x/4+k)*2-(hs(x>>1,k,2)<.2?4:0);for(var y=0;y<l;y++)H.punkt(q[0]+x,o+y,T(q[1],.62+Math.sin(x/3.2+y/16+k)*.16-y/l*.12,x+k*30,y+9))}H.kasten(q[0]+2,-91+Math.sin((q[0]+82)/160*Math.PI)*12,2,6,H.C.holz[7]);H.kasten(q[0]+20,-91+Math.sin((q[0]+100)/160*Math.PI)*12,2,6,H.C.holz[7])});H.schild(0,-34,112,28,[[H.t('tuch1'),1],[H.t('tuch2'),1]],{k:5,r:H.C.bleich,schief:.02})},1],
 luft:[1950,1290,110,84,function(){br(0,3,0,-66,7,H.C.holz,.5,1);H.schild(6,-72,96,30,[[H.t('luft1'),1],[H.t('luft2'),1]],{k:12,schief:-.03});for(var i=0;i<9;i++)H.kasten(54+i*.7,-66+i,1,18-i*2,H.C.holz[6])},1],
 schmelz:[1310,716,110,46,function(){br(-38,-3,0,-8,4,H.C.holz,.66,1,{rund:1});br(0,-9,16,-9,13,H.C.eisen,.6,2);for(var i=0;i<30;i++)H.klumpen(16+i*.7,-7+i*.24,6-i*.12,5-i*.14,H.C.eisen,{v:.66,rau:0});H.klumpen(36,0,12,4,H.C.eisen,{v:.62,rau:.1});br(-26,-2,-26,-26,3,H.C.holz,.5,4);H.schild(-20,-42,66,16,[[H.t('garantie'),1]],{k:3,r:H.C.bleich,schief:.05})},1],
 wurst:[1476,700,70,30,function(){br(-26,2,22,-15,3,H.C.holz,.66,1,{rund:1});[[4,-9],[13,-12],[22,-16]].forEach(function(p,i){H.klumpen(p[0],p[1],6,4,i===2?E.kohle:H.C.leder,{v:.6,rau:0,k:i})});H.klumpen(-25,2,6,4,FA.fels,{v:.6})}],
 ente:[1140,1088,40,24,function(){H.klumpen(0,-7,10,6,E.block,{v:.6,rau:0});H.klumpen(8,-14,5,5,E.block,{v:.66,rau:0});H.kasten(12,-14,5,2,E.rost[4]);H.punkt(9,-15,H.C.holz[0]);H.kasten(-12,-10,4,3,E.block[4]);for(var a=0;a<TAU;a+=.1)H.punkt(Math.cos(a)*15,-1+Math.sin(a)*4,E.schlamm[6])}],
 vertrag:[560,1332,60,120,function(){var x,y;br(6,2,3,-96,6,H.C.holz,.5,1);for(y=0;y<78;y++)for(x=-12;x<12;x++){var w=x+Math.sin(y/9)*3;H.punkt(w+y*.08,-86+y+0,H.C.knochen[y>70?4:5+(x<-9?1:0)]);if(y>5&&y<62&&y%3===0&&x>-10&&x<9&&hs(x>>1,y,3)>.22)H.punkt(w+y*.08,-86+y,H.C.holz[2])}kugelig(6,-6,14,5,H.C.knochen,.75);H.kasten(-13,-89,26,4,H.C.knochen[6]);H.kasten(-6,-22,12,1,H.C.rot[2]);H.klumpen(10,-20,4,4,H.C.rot,{v:.6,rau:.1})}],
 kleber:[880,730,40,20,function(){[-7,7].forEach(function(x){H.klumpen(x+2,-1,10,3,H.C.leder,{v:.2,rau:.3,k:x+9});H.kasten(x-3,-5,11,4,H.C.leder[3]);H.kasten(x-1,-9,2,5,H.C.leder[5]);H.kasten(x+4,-8,2,4,H.C.leder[5])})}],
 spiegelei:[1570,634,50,12,function(){H.klumpen(0,-3,15,5,H.C.knochen,{v:.92,rau:.3,k:2});H.klumpen(1,-4,5,3,E.block,{v:.7,rau:0});H.kasten(14,-8,4,4,H.C.knochen[6]);H.kasten(19,-5,5,4,H.C.knochen[5])}],
 grad:[1996,700,70,150,function(){var i;br(0,3,0,-126,14,H.C.bleich,.66,1);H.kasten(-1,-118,3,106,H.C.eisen[1]);H.kasten(-1,-112,3,100,H.C.rot[3]);H.klumpen(0,-10,6,6,H.C.rot,{v:.6,rau:0});for(i=0;i<12;i++)H.kasten(4,-112+i*8,3,1,H.C.holz[1]);[['grad1',-40],['grad2',-70],['grad3',-104]].forEach(function(q,k){H.schild(30,q[1],46,14,[[H.t(q[0]),1]],{k:k+2,r:H.C.bleich})})},1],
 blume:[720,1250,50,44,function(){for(var y=0;y<14;y++)for(var x=-9-y*.1;x<9+y*.1;x++)H.punkt(x*(.7+(14-y)*.0+y*.02),-y,T(E.rost,.6-x*.03,x+20,y));br(0,-13,2,-32,2,E.kohle,.6,1);H.kasten(-3,-24,4,2,E.kohle[3]);[[0,-37],[5,-34],[-2,-33],[4,-30]].forEach(function(p){H.klumpen(p[0],p[1],3,3,E.kohle,{v:.5,rau:.1})});H.kasten(9,-3,3,2,E.kohle[4]);H.kasten(14,-1,3,1,E.kohle[3])}],
 uhr:[1080,700,30,34,function(){br(-9,-1,9,-1,3,H.C.holz,.6,1);br(-9,-25,9,-25,3,H.C.holz,.66,2);for(var y=0;y<22;y++){var w=1+Math.abs(y-11)*.62;H.kasten(-w,-24+y,w*2,1,y>13?E.asche[4]:H.C.knochen[4]);H.punkt(-w,-24+y,H.C.knochen[6])}H.kasten(-9,-24,2,22,H.C.holz[5]);H.kasten(8,-24,2,22,H.C.holz[3])}],
 regeln:[1190,912,50,16,function(){br(-16,-4,8,-6,17,H.C.leder,.6,1,{zack:2});br(-13,-6,9,-8,14,H.C.knochen,.76,2,{zack:7});for(var i=0;i<3;i++)H.kasten(-10,-12+i*4,12-i*2,1,H.C.holz[1]);for(i=0;i<9;i++)H.kasten(5+hs(i,1,2)*7,-14+i*1.6,2,2,E.kohle[2+(i%3)]);H.punkt(10,-8,E.glut[4])}],
 eimer:[1346,612,50,36,function(){for(var y=0;y<20;y++)for(var x=-9-y*.12;x<9+y*.12;x++)H.punkt(x,-y,T(y%14<3?H.C.eisen:H.C.holz,.6-x*.02,x+20,y));kugelig(0,-20,10,3,E.block,.7);tropf(6,-18,11,2);for(var a=0;a<3.1;a+=.08)H.punkt(-Math.cos(a)*11,-20-Math.sin(a)*8,H.C.eisen[5])}],
 verloren:[640,820,50,22,function(){barren(-6,0,24,13,5);H.klumpen(13,-3,5,4,E.block,{v:.6,k:2});H.klumpen(19,-1,3,2,E.block,{v:.5,k:3})}],
 korbleer:[500,1206,60,34,function(){korb(0,0,32,24,0,3);H.kasten(-6,-14,9,9,E.dunkel[1])}],
 seil:[560,560,60,20,function(){for(var r=16;r>4;r-=4)for(var a=0;a<TAU;a+=.05)H.kasten(Math.cos(a)*r,-8+Math.sin(a)*r*.42-(16-r)*.2,2,3,H.C.seil[(a*9|0)%3+2]);H.seil(14,-6,28,0,3,3);H.kasten(27,-1,3,3,E.kohle[1]);H.punkt(29,-1,E.glut[4])}],
 kerze:[1130,770,40,14,function(){H.klumpen(0,-2,13,4,H.C.knochen,{v:.8,rau:.3,k:4});H.klumpen(-2,-5,5,3,H.C.knochen,{v:.9,rau:.1});H.kasten(-2,-9,1,3,H.C.holz[0]);H.kasten(8,-4,6,2,H.C.bronze[5])}],
 kissen:[1766,770,70,24,function(){fels(0,-6,26,10,4,.5);H.klumpen(-8,-15,13,6,H.C.stroh,{v:.7,rau:.06});H.kasten(-19,-16,3,2,H.C.rot[3]);H.kasten(2,-16,3,2,H.C.rot[3]);H.klumpen(12,-15,7,2,E.kohle,{v:.4,rau:.4})}],
 faecher:[960,560,40,24,function(){for(var a=.4;a<2.8;a+=.03)for(var r=5;r<18;r++)H.punkt(Math.cos(a)*r,-2-Math.sin(a)*r,r>15&&a>1.9?E.kohle[2]:H.C.stroh[(a*9|0)%2+4]);br(0,-3,0,4,3,H.C.holz,.6,1)}],
 handschuhe:[760,570,40,14,function(){[-8,7].forEach(function(x){H.kasten(x-4,-8,9,8,H.C.leder[4]);for(var i=0;i<4;i++)if(x<0||i<2)H.kasten(x-4+i*2.4,-12+(i%2),2,5,H.C.leder[5]);H.kasten(x+5,-7,3,3,H.C.leder[4])})}],
 krug:[1850,1040,40,30,function(){H.klumpen(0,-10,10,11,E.rost,{v:.62,rau:.02});H.kasten(-4,-25,8,6,E.rost[3]);H.kasten(-6,-26,12,2,E.rost[5]);H.kasten(-5,-12,10,6,H.C.knochen[5]);H.kasten(-3,-10,2,2,H.C.holz[0]);H.kasten(1,-10,2,2,H.C.holz[0]);for(var y=0;y<9;y++)H.punkt(6-y*.5,-17+y,H.C.holz[0])}],
 asche:[1240,1160,60,22,function(){H.klumpen(0,-4,20,8,E.asche,{v:.6,rau:.2,k:3});br(6,-8,24,-26,3,H.C.holz,.7,1);br(-4,-6,8,-10,9,H.C.eisen,.6,2)}],
 locke:[280,790,40,14,function(){H.kasten(-10,-4,18,4,H.C.knochen[4]);for(var i=0;i<9;i++)H.kasten(-10+i*2,0,1,4,H.C.knochen[5]);for(i=0;i<22;i++)H.punkt(8+Math.cos(i*.7)*4+i*.3,-3+Math.sin(i*.7)*3,H.C.holz[1])}],
 zange:[1660,1240,60,16,function(){br(-22,-2,8,-9,3,H.C.eisen,.6,1);br(-22,-9,8,-2,3,H.C.eisen,.5,2);kugelig(-7,-5,3,3,H.C.eisen,.7);barren(17,-1,12,8,3)}],
 grab:[2012,452,60,60,function(){H.klumpen(0,-2,22,8,E.gelb,{v:.5});br(0,-2,0,-42,4,H.C.holz,.6,1,{rund:1});H.klumpen(0,-44,10,6,H.C.leder,{v:.6,rau:.05,unten:-42});br(-15,-41,15,-41,3,H.C.leder,.6,3);br(18,-1,17,-20,3,H.C.eisen,.6,2)}],
 bank:[1780,1290,90,30,function(){br(-34,-14,34,-15,8,H.C.holz,.6,1,{zack:3});balken(-26,2,-24,-12,6,.4,2);balken(26,2,24,-12,6,.36,3);H.klumpen(4,-19,8,3,E.kohle,{v:.36,rau:.5});H.klumpen(13,-18,3,2,E.kohle,{v:.4,rau:.5})}]};
var FEST={ente:1,wurst:1};
function kram(b){szene(b);var L=[],n=0,frei=S.L;for(var k in KLEIN){var q=KLEIN[k],x=q[0],y=q[1],f=q[5]||FEST[k];if(!q[5]&&hs(n++,S.s,60)<.22)continue;if(k==='wurst'){if(!S.RI[0][4])continue;x=S.RI[0][0]-34;y=S.RI[0][1]+10}if(k==='ente'&&!S.PF[0][4])continue;
  if(S.w>1&&S.R.nass(x,y)>-30)continue;if(S.weg&&!f&&Math.abs(y-S.weg(x))<30)y+=y<800?-46:46;
  if(!f&&frei.some(function(o){return Math.hypot(o.x-x,o.y-y)<o.r+34}))continue;if(!f){x+=Math.round((hs(n,S.s,61)-.5)*36);y+=Math.round((hs(n,S.s,62)-.5)*16)}(function(q,x,y,k){L.push({x:x,y:y,male:function(g){var B=H.zeichnung(q[2]+60,q[3]+44,(q[2]+60)>>1,q[3]+20,function(){q[4]()},{umriss:q[3]<30?1:2,schnee:b.schnee&&q[3]>50?3:0});H.schatten(g,B,0,0,null,.3);g.drawImage(B.c,-B.ax,-B.ay)}})})(q,x,y,k)}
 // Vordergrund ab Zeile 1440 (so tief läuft niemand): Basaltbrocken mit Schwefel, Zapfen
 if(S.w!==3)[110,470,730,1370,1660,1960].forEach(function(x,i){x+=Math.round((hs(i,S.s,70)-.5)*110);if(S.w===2&&i===5||S.w===4&&!i)return;L.push({x:x,y:1444,male:function(g){var B=H.zeichnung(260,130,130,110,function(){var r=(i===2?24:40)+hs(i,S.s,71)*14;fels(r*.9+8,-r*.1,r*.9,r*.6,i+S.s,.3);KR=.62;fels(-r*.2,-r*.4,r*1.05,r*.9,i+40+S.s,.36);KR=0;if(i%2)for(var j=0;j<4;j++)kegel(-r-20+j*13,4,15,24+hs(i,j,4)*36,i+j)},{schnee:b.schnee?6:0});g.drawImage(B.c,-B.ax,-B.ay)}})});
 return L}

// ── Beute, höchstens 108 × 74: Schwefelblöcke auf Strohmatten, Vulkanasche in Säcken ──
function matte(b,h,y0){for(var y=0;y<h;y++)for(var x=-b/2;x<b/2;x++){if(Math.abs(x)>b/2-hs(y>>1,x>0?1:0,4)*5)continue;var q=x+y*.6-6;H.punkt(q,y0-h+y,T(H.C.stroh,.56+(((x+90>>2)+(y>>1))&1?.12:-.1)+(hs(x>>2,y>>1,5)-.5)*.2+(y>h-3?-.16:0),x+90,y+60))}}
function bloeckeBeute(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;matte(82,24,8);
  if(f===2){for(i=0;i<4;i++)barren(-34+i*23,-11,22,15,i);for(i=0;i<3;i++)barren(-23+i*23,-29,22,14,i+5);barren(-10,-46,22,13,9);barren(12,-46,21,13,10);for(i=0;i<3;i++)barren(-30+i*25,3,23,14,i+12);brocken(40,3,5,3);brocken(47,0,3,4)}
  else if(f===1){for(i=0;i<3;i++)barren(-32+i*23,-10,22,14,i);barren(-24,2,23,14,12);barren(4,3,22,13,14);barren(-20,-26,22,13,17);for(i=0;i<4;i++)brocken(20+i*8,1+hs(i,1,5)*3,2.5+hs(i,2,5)*3,i)}
  else{for(i=0;i<5;i++)for(var x=0;x<18;x++)for(var y=0;y<7;y++)if((y===0||y===6||x===0||x===17)&&hs(x>>1,y,i)>.25)H.punkt(-42+i*17+(i%2)*3+x,-11+(i%2)*9+y,E.gelb[5]);for(i=0;i<9;i++)brocken(-38+i*9,-2+hs(i,1,5)*7,1.6+hs(i,3,5),i)}},{});g.drawImage(B.c,-B.ax,-B.ay)}
function sack(x,y,b,h,k,voll){H.klumpen(x,y-h*.46,b/2,h*.52,H.C.seil,{v:.56,rau:.06,k:k,unten:y});for(var j=0;j<h*.4;j++)H.kasten(x-b*.4,y-h*.9+j,b*.8,1,H.C.seil[3+(j>4?0:1)]);for(var i=-b*.44;i<b*.44;i++){H.punkt(x+i,y-h*.92+Math.sin(i+k)*1.2,H.C.seil[5]);H.punkt(x+i,y-h*.92+1+Math.sin(i+k)*1.2,H.C.seil[4])}
 for(j=-5;j<=5;j++)for(i=-b*.4;i<b*.4;i++)if(i*i/(b*b*.16)+j*j/27<1)H.punkt(x+i,y-h*.92+j,T(E.asche,voll?.62-j*.02-i/b*.3+(hs(i>>1,j,k)-.5)*.2:.08,i+80,j+9));if(voll)H.klumpen(x,y-h*.98,b*.32,6,E.asche,{v:.6,rau:.14,k:k})}
function sackBeute(g,f){var B=H.zeichnung(112,88,56,76,function(){var i;function haut(x,y,k){H.klumpen(x,y-3,19,5,H.C.seil,{v:.5,rau:.16,k:k});H.klumpen(x-3,y-6,14,3,H.C.seil,{v:.66,rau:.2,k:k+1})}
  if(f===2){sack(-26,-12,30,36,1,1);sack(6,-15,30,38,2,1);sack(34,-9,28,33,3,1);H.klumpen(-34,2,17,8,E.asche,{v:.56,rau:.2,k:5});sack(-8,5,33,36,4,1);sack(25,6,30,31,6,1)}
  else if(f===1){sack(-20,-6,31,36,1,1);haut(20,-6,3);sack(12,5,30,27,4,0);H.klumpen(-34,4,12,5,E.asche,{v:.56,rau:.2,k:5})}
  else{haut(-14,-6,1);haut(16,2,5);H.klumpen(-28,4,11,3,E.asche,{v:.5,rau:.3,k:5});for(i=0;i<9;i++)H.kasten(-40+i*9,3+hs(i,1,3)*5,2,1,E.asche[5])}},{});g.drawImage(B.c,-B.ax,-B.ay)}

// ── Bewegtes ──
// Dampf in Bild i von n, durchscheinend in drei Stufen, unten bei br/2, ho-6. zug = wie weit er nach rechts zieht
function dampf(g,br,ho,i,n,k,zug,farbe){var W2=br>>1,H2=ho>>1,D=new Float32Array(W2*H2),N=7,j,x,y;for(j=0;j<N;j++){var q=(j/N+i/n)%1,r=(.13+q*.2)*br/2,cx=(br/2-zug/2+q*zug+Math.sin(q*5+j*2.1+k)*br*.09)/2,cy=(ho-8-q*(ho-br*.36))/2,a=Math.min(1,q*7)*Math.pow(1-q,.8);for(y=Math.max(0,cy-r*1.3|0);y<Math.min(H2,cy+r*1.3);y++)for(x=Math.max(0,cx-r*1.3|0);x<Math.min(W2,cx+r*1.3);x++){var d=Math.hypot(x-cx,y-cy)/r+(rau(x/4+j*9+20,y/4+20,k+j)-.5)*.7;if(d<1)D[y*W2+x]=Math.max(D[y*W2+x],a*(1-d*d*.6))}}
 for(y=0;y<H2;y++)for(x=0;x<W2;x++){d=D[y*W2+x]+(hs(x,y,k)-.5)*.1;if(d<.12)continue;g.fillStyle='rgba('+farbe+','+(d<.3?.17:d<.52?.34:.52)+')';g.fillRect(x*2,y*2,2,2)}}
function leben(b){szene(b);var L=[],K=S.L[1],h=S.L[0],su=S.L[3],wo=b.fassung==='kalt'?'232,236,236':'238,233,204',steht=S.steht||{};
 function teil(x,y,br,ho,ax,ay,n,fps,pause,hell,f,u){L.push({x:Math.round(x-ax),y:Math.round(y-ay),b:br,h:ho,n:n,fps:fps,pause:pause,hell:hell,male:function(g,i){var B=H.zeichnung(br,ho,ax,ay,function(){f(i)},{umriss:u||0});g.drawImage(B.c,0,0)}})}
 function schwade(x,y,br,ho,k,zug,fps){L.push({x:Math.round(x-br/2),y:Math.round(y-ho+8),b:br,h:ho,n:10,fps:fps||7,pause:0,hell:false,male:function(g,i){dampf(g,br,ho,i,10,k,zug,wo)}})}
 // Blase bläht sich, platzt, zieht Ringe
 function blase(x,y,r,k,pause){teil(x,y,r*4+4,r*3+4,r*2+2,r*2+2,8,7,pause,false,function(i){var a;if(i>0&&i<5){var q=r*i/4;H.klumpen(0,-q*.4,q,q*.8,E.schlamm,{v:.66,rau:0,k:k});H.kasten(-q*.4,-q*.8,2,2,E.schlamm[7])}else if(i>4){for(a=0;a<TAU;a+=.08)H.punkt(Math.cos(a)*r*(.6+(i-4)*.36),Math.sin(a)*r*(.24+(i-4)*.13),E.schlamm[i===5?1:6]);if(i<7)for(a=0;a<5;a++)H.kasten(Math.cos(a*1.3)*r*(i-3.6),-Math.abs(Math.sin(a*1.3))*r*(i-4)-3,2,2,E.schlamm[5])}})}
 // Glut atmet in den Fugen
 S.RI.forEach(function(r){if(!r[3]||!r[4])return;var w=76,a=r[0]-w,c=r[1]-34;teil(a,c,w*2,68,0,0,8,5,0,true,function(i){var P0=S.GP,f=.98+Math.sin(i/8*TAU)*.24;for(var j=0;j<P0.length;j+=3){var x=P0[j]-a,y=P0[j+1]-c;if(x>=0&&y>=0&&x<w*2&&y<68)H.punkt(x,y,T(E.glut,Math.min(.99,P0[j+2]*f),P0[j],P0[j+1]))}})});
 schwade(S.cx+150,346,84,124,2,30,6);
 if(steht.schlot)schwade(h.x,h.y-70,56,84,3,14);
 if(steht.kessel)schwade(K.x+4,K.y-94,56,74,4,14);
 if(steht.suppe)blase(su.x-12,su.y-12,8,1,.9);
 var n=0;S.PF.forEach(function(p,k){if(!p[4]||n>0||k===0)return;n++;blase(p[0]+p[5][1][0]*p[2],p[1]+p[5][1][1]*p[3],7+k%2*2,k,1.3+k*.4)});
 return L}

G.AT3BETRIEBPLATZ.melde({id:'sulphur-pit',karren:[1000,1185],posten:{feuer:[[1450,1030],[1420,590]],barrikade:[[1130,650],[1330,1130]],turm:[1740,690],glocke:[1580,540],huette:[1630,1120]},
 dinge:function(b){szene(b);return S.L.concat(S.D).map(function(o){return Object.assign({},o)})},
 ferne:function(){},
 boden:function(g,b,h){H=h;C=H.C;E.nadel=NADEL;E.brocken=E.block;szene(b);S.steht={};S.fn=b.fassung;FA=FASS[b.fassung]||FASS.gruen;var c=H.leinwand(B0,Z0),k=c.getContext('2d'),I=k.createImageData(B0,Z0);Z=new Uint32Array(I.data.buffer);himmel(b);wand(b);boden(b);k.putImageData(I,0,0);g.drawImage(c,0,0);Z=null},
 male:function(g,d,b,h){H=h;(S.steht=S.steht||{})[d.typ]=1;var w=d.mb-20,ho=d.mh,ay=ho-Math.min(160,d.mh>>2)-10;var B=H.zeichnung(w,ho-20,w>>1,ay,function(){DING[d.typ](d,b)},{schnee:(b.schnee||b.fassung==='kalt'&&d.typ==='baum')&&!{kessel:1,schlot:1,suppe:1,maul:1}[d.typ]?6:0});g.drawImage(B.c,-B.ax,-B.ay)},
 kram:function(b,h){H=h;return kram(b)},leben:function(b,h){H=h;return leben(b)},
 beute:function(){return[{w:'sulphur',x:812,y:1040,r:42,male:function(g,f,h){H=h||H;bloeckeBeute(g,f)}},{w:'volcanic-ash',x:956,y:1024,r:36,male:function(g,f,h){H=h||H;sackBeute(g,f)}}]},
 licht:function(b){szene(b);var k={abend:.42,nacht:.95}[b.zeit]||0,K=S.L[1],f=b.zeit==='abend'?[1,.42,.14]:[1,.5,.14];return k?{quellen:[{x:S.cx,y:330,r:470,farbe:f,kraft:k},{x:366,y:330,r:240,farbe:f,kraft:k},{x:K.x,y:K.y-30,r:300,farbe:f,kraft:k}].concat(S.RI.filter(function(r){return S.w<2||S.R.nass(r[0],r[1])<-60}).map(function(r){return{x:r[0],y:r[1],r:r[2]*.8,farbe:f,kraft:k*.7}}))}:{}}
});
})(typeof self!=='undefined'?self:globalThis);
