// WAS DIE DATEI TUT: Sand mit Relief (KP8, KAMPFPLATZ_FAHRPLAN.md) für Sand Pit, Blood Ring und Great Amphitheatre. Läuft nur im Hintergrundkern von kampfplatz.js.
// Der Sand ist ein Höhenbild: weite flache Dünen, Windrippeln am Rand, dazu Spuren (Tritte, Schleifspuren, Drehspuren, Klingenritzer). Es wird einmal von links oben beleuchtet und in wenige Farbtöne gerastert.
// Zwischen den Spuren bleibt der Sand glatt, keine gleichmäßigen Knubbel (Thomas, 23.12.2026). Im Kampf dasselbe fertige Bild wie bisher, keine zusätzliche Arbeit je Bild. Notausschalter ?kp8=0 (Sand wie vorher).
(function(G){'use strict';
var N=2;                                                  // ein Bildpunkt = 2 Feldpunkte, wie die Figuren
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function L(s){return s.split(' ').map(rgb)}
// Farbleitern: Schatten → Licht. „a“ trocken, „b“ etwas feuchter oder rötlicher, wird fleckig gemischt
var FARBEN={
 gold:{a:L('#7b5a37 #8f6d43 #a48151 #b7935f #c6a26b #d2af77 #dcbc84 #e6ca95 #efd9ab #f8e9c9'),b:L('#744e30 #88603b #9d754a #b08758 #bf9663 #cba36e #d5b07a #dfbe8a #e8cc9d #f2deb9')},
 rost:{a:L('#7f523c #94644b #a8765a #b98769 #c79777 #d3a584 #ddb291 #e6bf9f #eeccae #f6dfc8'),b:L('#744835 #885842 #9c6950 #ae7a5f #bd8a6c #ca9879 #d5a686 #dfb394 #e8c1a3 #f1d5bc')},
 hell:{a:L('#9a8a6c #ad9c7b #c0af8b #cfbf9a #dacba6 #e3d5b0 #eadeba #f0e6c6 #f6eed4 #fdf8e6'),b:L('#8f7a60 #a38d70 #b7a181 #c7b28f #d3bf9b #ddcaa6 #e5d4b1 #ecdebe #f3e8cd #faf3df')},
 mehl:{a:L('#77756a #8a887b #9d9a8c #aeaa9b #bab6a6 #c5c1b1 #cfcbbb #d9d5c6 #e4e0d2 #f1eee3'),b:L('#6d6758 #807a69 #948d7b #a69f8c #b3ac98 #bfb8a4 #cac3b0 #d5cebc #e0dacb #eee9dd')}};
// Baustil: dieselbe Leiter, leicht gefärbt (Faktor je Kanal)
function toene(P,t){function f(L){return L.map(function(c){return[Math.min(255,c[0]*t[0]),Math.min(255,c[1]*t[1]),Math.min(255,c[2]*t[2])]})}return t?{a:f(P.a),b:f(P.b)}:P}
var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
// o: {x0,y0,b,h (Feldpunkte), rand(x,y) 0…1 (1 = Mauerfuß), farbe, ton:[r,g,b] Faktor je Baustil, dinge:[{x,y,r,bx,by,w}], rippel, seed}
function baue(H,o){var x0=o.x0,y0=o.y0,B=Math.ceil(o.b/N),Z=Math.ceil(o.h/N),A=new Float32Array(B*Z),M=new Float32Array(B*Z),F=H.MASS.FELD,z=H.zufall(301+(o.seed||0)),P=toene(FARBEN[o.farbe||'gold'],o.ton),hs=H.hs;
 // Rauschen einmal je Gitterpunkt, dann nur noch mischen: rund zehnmal billiger als rau() je Punkt
 function netz(sx,sy,k){sx/=N;sy/=N;var W=Math.ceil(B/sx)+2,V=Math.ceil(Z/sy)+2,g=new Float32Array(W*V),i;for(i=0;i<g.length;i++)g[i]=hs(i%W,i/W|0,k+(o.seed||0)*16+(H.seed%4093)*64);var XI=new Int32Array(B),XF=new Float32Array(B);for(i=0;i<B;i++){var q=i/sx,p=q|0,f=q-p;XI[i]=p;XF[i]=f*f*(3-2*f)}
  var aus=new Float32Array(B*Z);for(var y=0,n=0;y<Z;y++){var r=y/sy,s=r|0,t=r-s,c=s*W;t=t*t*(3-2*t);for(i=0;i<B;i++,n++){p=c+XI[i];f=XF[i];var a=g[p]+(g[p+1]-g[p])*f,d=g[p+W]+(g[p+W+1]-g[p+W])*f;aus[n]=a+(d-a)*t}}return aus}
 var n1=netz(330,190,1),n2=netz(120,66,2),n3=netz(44,24,3),w1=netz(210,120,5),w2=netz(70,42,6),mk=netz(260,150,7),fa=netz(180,110,8),x,y,n;
 for(y=0,n=0;y<Z;y++)for(x=0;x<B;x++,n++){var X=x0+x*N,Y=y0+y*N,e=o.rand(X,Y);if(e>1.01){M[n]=-1;continue}
  var frei=Math.min(1,Math.max(0,(e-.52)/.3));                        // wo niemand kämpft, bleiben Rippeln stehen
  var hh=(n1[n]-.5)*26+(n2[n]-.5)*15+(n3[n]-.5)*1.1;
  // Windrippeln: schräge, sich gabelnde Kämme, steile Seite im Schatten
  var m=Math.min(1,Math.max(0,(mk[n]-.45)*3.4))*frei;if(m>.02){var ph=(Y*1.75+X*.34+(w1[n]-.5)*250+(w2[n]-.5)*62)/(o.rippel||21),q=ph-Math.floor(ph);hh+=(q<.68?q/.68:(1-q)/.32)*3.9*m*(.65+n3[n]*.7)}
  if(e>.9){var k=(e-.9)/.1;hh+=k*k*17+(n3[n]-.5)*8*k}                                                      // an die Mauer geweht
  A[n]=hh;M[n]=e}
 // eindrücken: flache Mulde mit aufgeworfenem Rand
 function druck(px,py,rx,ry,w,t,wall){var c=Math.cos(w),s=Math.sin(w),R=Math.max(rx,ry)*1.55,X0=Math.max(0,(px-R-x0)/N|0),X1=Math.min(B-1,Math.ceil((px+R-x0)/N)),Y0=Math.max(0,(py-R-y0)/N|0),Y1=Math.min(Z-1,Math.ceil((py+R-y0)/N));
  for(var j=Y0;j<=Y1;j++)for(var i=X0;i<=X1;i++){var dx=x0+i*N-px,dy=y0+j*N-py,u=(dx*c+dy*s)/rx,v=(dy*c-dx*s)/ry,d=u*u+v*v;if(d>=2.3)continue;var n=j*B+i;if(d<1)A[n]-=t*(1-d*d);else A[n]+=t*wall*(1-(d-1)/1.3)*(u>0?1.25:.7)}}
 function gang(ax,ay,bx,by,bog,t,k){var l=Math.hypot(bx-ax,by-ay),nx=-(by-ay)/l,ny=(bx-ax)/l,st=25+z()*7,a=0;for(var d=0;d<l;d+=st,a++){var q=d/l,b=Math.sin(q*Math.PI)*bog,X=ax+(bx-ax)*q+nx*b,Y=ay+(by-ay)*q+ny*b*.6,w=Math.atan2((by-ay)*1.5,bx-ax)+Math.cos(q*Math.PI)*bog/l*2,s=a&1?1:-1;
  X+=-Math.sin(w)*7*s+z()*3;Y+=Math.cos(w)*4.4*s+z()*2;var T=t*(.7+z()*.5);druck(X+Math.cos(w)*4,Y+Math.sin(w)*2.6,6.4,3.7,w*.8,T,.42);druck(X-Math.cos(w)*5,Y-Math.sin(w)*3.2,3.7,3,w*.8,T*.9,.3)}}
 function wisch(X,Y,w,l,t){for(var d=0;d<l;d+=3){var q=d/l;X+=Math.cos(w)*3;Y+=Math.sin(w)*1.9;w+=(z()-.5)*.09;druck(X,Y,5.5,3.6,w,t*.32*(1-q*.5),.3)}druck(X+Math.cos(w)*7,Y+Math.sin(w)*4.5,8,5,w,-t*.75,0)}   // Fuß rutscht, vorne ein Häufchen
 function ort(r0,r1){var a=z()*H.TAU,r=Math.sqrt(r0*r0+z()*(r1*r1-r0*r0));return[F.cx+Math.cos(a)*F.rx*r,F.cy+Math.sin(a)*F.ry*r]}
 // zwei Fersen eines Weggeschleiften, langer Bogen
 function schleif(ax,ay,bx,by,bog,t){var l=Math.hypot(bx-ax,by-ay),nx=-(by-ay)/l,ny=(bx-ax)/l,u=z()*9;for(var d=0;d<l;d+=3){var q=d/l,b=Math.sin(q*Math.PI)*bog+Math.sin(d/37+u)*3,X=ax+(bx-ax)*q+nx*b,Y=ay+(by-ay)*q+ny*b*.6,w=Math.atan2(by-ay,bx-ax),T=t*(.3+.14*Math.sin(d/23+u))*Math.min(1,(1-q)*5,q*8);for(var s=-1;s<2;s+=2)druck(X+nx*8*s,Y+ny*5.5*s,4.6,3.2,w,T,.34)}}
 // auf dem Ballen gedreht: Teil eines Rings, außen aufgeworfen
 function dreh(X,Y,r,a,l,t){for(var d=0;d<l;d+=.16)druck(X+Math.cos(a+d)*r,Y+Math.sin(a+d)*r*.6,4.6,3.2,a+d+1.57,t*(1-d/l*.7),.4)}
 // Klinge oder Speerspitze: schmaler gerader Ritz
 function ritz(X,Y,w,l,t){for(var d=0;d<l;d+=2)druck(X+Math.cos(w)*d,Y+Math.sin(w)*d*.65,2.6,2.1,w,t*Math.min(1,(l-d)/18),.5)}
 var i,j,p,q,w;
 // Kampfstellen: hier drängen sich die Spuren, dazwischen bleibt der Sand glatt
 for(i=0;i<9;i++){p=ort(i<3?0:.25,i<3?.3:.76);var viel=3+z()*5|0;w=z()*H.TAU;for(j=0;j<viel;j++){var X=p[0]+(z()+z()-1)*120,Y=p[1]+(z()+z()-1)*70,k=z();
   if(k<.4)wisch(X,Y,w+(z()-.5)*2.6,22+z()*z()*80,3+z()*2.2);else if(k<.68)dreh(X,Y,11+z()*13,z()*H.TAU,1.4+z()*2.6,1.5+z()*1.4);else if(k<.84)ritz(X,Y,z()*H.TAU,26+z()*60,2.2+z()*1.4);
   else gang(X,Y,X+(z()-.5)*170,Y+(z()-.5)*100,(z()-.5)*50,3+z()*2)}}
 for(i=0;i<15;i++){p=ort(0,.82);q=ort(0,.82);if(Math.hypot(p[0]-q[0],p[1]-q[1])>170)gang(p[0],p[1],q[0],q[1],(z()-.5)*190,1.8+z()*z()*3.6)}
 for(i=0;i<3;i++){p=ort(.05,.45);q=ort(.7,.84);schleif(p[0],p[1],q[0],q[1],(z()-.5)*150,5)}
 [[1010,268,900,640,60],[1075,268,1210,660,-70],[1040,300,620,900,120]].forEach(function(s){gang(s[0],s[1],s[2],s[3],s[4],4.8)});
 // Dinge: vom Wind freigelegt, dahinter eine kleine Sandfahne; Grabhügel mit drei Harkenringen (nur dort wird noch geharkt)
 (o.dinge||[]).forEach(function(d){var R=(d.bx?d.bx*1.75+60:d.r)+6,c=Math.cos(d.w||0),s=Math.sin(d.w||0);for(var j=Math.max(0,(d.y-R-y0)/N|0);j<Math.min(Z,(d.y+R-y0)/N);j++)for(var i=Math.max(0,(d.x-R-x0)/N|0);i<Math.min(B,(d.x+R-x0)/N);i++){var dx=x0+i*N-d.x,dy=y0+j*N-d.y,n=j*B+i;
   if(d.bx){var u=(dx*c+dy*s)/d.bx,v=(dy*c-dx*s)/d.by,q=Math.sqrt(u*u+v*v);if(q<1.08)A[n]=A[n]*.4+(1-Math.min(1,q)*Math.min(1,q))*20;else{var ab=(q-1.08)*d.by*1.5;if(ab<56){var g=ab/11,f=ab<30?1:(56-ab)/26;A[n]=A[n]*(1-.6*f)-(ab<33?Math.abs(Math.sin(g*Math.PI))*4.6*(1-ab/60):0)}}}
   else{q=Math.sqrt(dx*dx+dy*dy*2.6);if(q<30)A[n]=A[n]*(q/30)-(1-q/30)*3.5;if(dx>4&&dx<52&&Math.abs(dy-3)<11*(1-dx/60))A[n]+=5.5*(1-dx/52)*(1-Math.abs(dy-3)/11)}}});
 // beleuchten und rastern
 var C=new Uint8ClampedArray(B*Z*3),K=o.licht||1;for(y=0,n=0;y<Z;y++)for(x=0;x<B;x++,n++){if(M[n]<0)continue;var ob=y?n-B:n,un=y<Z-1?n+B:n,li=x?n-1:n,re=x<B-1?n+1:n;if(M[ob]<0)ob=n;if(M[un]<0)un=n;if(M[li]<0)li=n;if(M[re]<0)re=n;
  var l=(A[re]-A[li])*.62+(A[un]-A[ob])*.8;l=l>0?l*.86:l;e=M[n];
  var v=5.05+l*.62*K+(n1[n]-.5)*1.7+(n2[n]-.5)*1.1-Math.max(0,e-.55)*1.2,r=hs(x,y,9),kn,B4=(BAYER[(y&3)*4+(x&3)]+.5)/32+hs(x,y,10)*.5;kn=.0028*Math.max(0,n2[n]*2.2-.6);v+=(r-.5)*.5;if(r>1-kn)v+=2.2;else if(r<kn)v-=2.2;
  var s=Math.floor(v+(B4-.5)*.5+.5);s=s<0?0:s>9?9:s;var c=(fa[n]*.42+n2[n]*.32+n3[n]*.26+(B4-.5)*.05>.53?P.b:P.a)[s],m3=n*3;C[m3]=c[0];C[m3+1]=c[1];C[m3+2]=c[2]}
 return{B:B,Z:Z,x0:x0,y0:y0,c:C,e:M,hoch:A,an:function(X,Y,aus){var i=(X-x0)/N|0,j=(Y-y0)/N|0;i=i<0?0:i>=B?B-1:i;j=j<0?0:j>=Z?Z-1:j;var n=(j*B+i)*3;aus[0]=C[n];aus[1]=C[n+1];aus[2]=C[n+2];return aus}}}
G.AT3SANDRELIEF={baue:baue,FARBEN:FARBEN,N:N};
})(self);
