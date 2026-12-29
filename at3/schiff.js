// WAS DIE DATEI TUT: Schiffe auf den Seewegen (AT3 Schritt B12 „Hafen und See“, Neuausrichtung 7.3 „Seewege genauso: Schiffe“). Wer auf einer Seeweg-Verbindung
// unterwegs ist (verkehr.js setzt im Merkmal Bit 15), erscheint auf der Weltkarte in den Nahstufen als Handelsschiff statt als Fußgänger oder Karren auf dem Wasser.
// Das Bild wird je Blickrichtung (0 +x, 1 +y, 2 −y, 3 −x wie in weltkarte.js) einmal vorgezeichnet: Rumpf mit Bordwand und Deck, Achterkastell, ein Mast mit
// Rahsegel (zwei Bahnen, Flicken), Kielwasser; nur Palettenfarben (at3-64.js naechste), keine Menschen oder Tiere (Regel 22), keine Kantenglättung.
// Ersatzbild in Code wie die Punkte und Banner der Verkehrsschicht; ein Kartei-Bild nach AT3_GRAFIK_AUFTRAG.md bleibt offen (Grafik-Arbeitsliste).
// Kosten: vier kleine Bilder (48 × 40) einmal je Sitzung, je gezeichnetem Schiff ein drawImage wie bei einer Figur. Läuft nur auf dem Hauptkern (Zeichnen).
// Lädt weltkarte.js erst, wenn das erste Schiff im Bild ist. Notausschalter ?b12=0 (weltkarte.js lädt die Datei nicht, Reisende wie vorher).
// NK13b (NAHANSICHT_FAHRPLAN.md), nur mit ?nk13b=1: sechs Schiffsarten in Pixelgrafik. Jedes Schiff ist ein kleines Modell aus Planken, Tuch und Kram, das je Richtung und Größe mit Tiefenspeicher auf das Punktraster gemalt wird (Körnung, Umriss, Palette);
// darum stimmt überall, was vorn und was hinten liegt. Vier Größen: 0 bis 1/8, 1 bei 1/4, 2 bei 1/2 und 1×, 3 (doppelt fein) bei 2× und 4×. art(kenn, m) und aussehen(kenn) hängen nur an der Reise, also in jeder Stufe dasselbe Schiff.
// hol(o) → { schiff, wasser, riemen, mast, lampe } oder null: fertige Bilder; was fehlt, wird in Scheibchen von höchstens 2 ms je Bild nachgemalt (solange das nächstbeste). wind(z, …) rechnet die Böe aus gk/nah/bild.js (boe) nach und wählt das Segelbild.
(function(root){
'use strict';
var W=48,H=40,CX=24,CY=30,LH=17,BR=5,TIEF=5,MAST=23,C={};
// Richtung → Bugrichtung auf dem Bildschirm (Einheit) und Querachse am Boden
var BUG=[[2,1],[-2,1],[2,-1],[-2,-1]];
function norm(v){var l=Math.sqrt(v[0]*v[0]+v[1]*v[1]);return[v[0]/l,v[1]/l]}
function innen(P,x,y){var c=false;for(var i=0,j=P.length-1;i<P.length;j=i++){var a=P[i],b=P[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function fuell(q,P,f){var x0=W,x1=0,y0=H,y1=0;P.forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});
 q.fillStyle=f;for(var y=Math.max(0,Math.floor(y0));y<=Math.min(H-1,Math.ceil(y1));y++)for(var x=Math.max(0,Math.floor(x0));x<=Math.min(W-1,Math.ceil(x1));x++)if(innen(P,x+.5,y+.5))q.fillRect(x,y,1,1)}
function linie(q,a,b,f){var n=Math.max(1,Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))));q.fillStyle=f;for(var i=0;i<=n;i++)q.fillRect(Math.floor(a[0]+(b[0]-a[0])*i/n),Math.floor(a[1]+(b[1]-a[1])*i/n),1,1)}
function plus(p,v,s){return[p[0]+v[0]*s,p[1]+v[1]*s]}
function runter(P,d){return P.map(function(p){return[p[0],p[1]+d]})}
// farbe(r,g,b) → Füllfarbe aus der Palette (weltkarte.js gibt S.naechste der Spielpalette)
function zeichne(dir,farbe){var c=(typeof document!=='undefined'&&document.createElement)?document.createElement('canvas'):null;if(!c)return null;c.width=W;c.height=H;var q=c.getContext('2d');
 var F={rand:farbe(36,20,10),holzD:farbe(74,46,26),holz:farbe(112,72,40),holzH:farbe(150,104,58),deck:farbe(170,128,78),segel:farbe(222,206,166),segelS:farbe(184,164,122),
  streif:farbe(150,40,30),flick:farbe(196,170,110),gisch:farbe(232,236,230),wasserD:farbe(34,66,96)};
 var b=norm(BUG[dir]),p=norm([-BUG[dir][0],BUG[dir][1]]),m=[CX,CY-TIEF],vorn=b[1]>0;   // p: Querachse am Boden (iso), m: Deckmitte
 // Deckumriss: Heck breit und rund, Bug spitz
 var D=[plus(plus(m,b,-LH),p,BR*.7),plus(plus(m,b,-LH*.6),p,BR),plus(plus(m,b,LH*.45),p,BR*.9),plus(m,b,LH*1.12),plus(plus(m,b,LH*.45),p,-BR*.9),plus(plus(m,b,-LH*.6),p,-BR),plus(plus(m,b,-LH),p,-BR*.7)];
 // Kielwasser hinter dem Heck und Schatten im Wasser
 var heck=plus([CX,CY],b,-LH);for(var k=0;k<7;k++){var s=plus(heck,b,-k*2.2);q.fillStyle=k%2?F.gisch:F.segel;q.fillRect(Math.round(s[0]+p[0]*(2+k*.6)),Math.round(s[1]+p[1]*(2+k*.6)),1,1);q.fillRect(Math.round(s[0]-p[0]*(2+k*.6)),Math.round(s[1]-p[1]*(2+k*.6)),1,1)}
 fuell(q,runter(D,TIEF+1).map(function(x){return[x[0]+1,x[1]]}),F.wasserD);
 // Bordwand: Deckumriss nach unten gezogen, untere Hälfte dunkler
 for(var t=TIEF;t>=1;t--)fuell(q,runter(D,t),t>TIEF/2?F.holzD:F.holz);
 fuell(q,D,F.deck);
 for(var i=0;i<D.length;i++)linie(q,D[i],D[(i+1)%D.length],F.holzH);   // Reling
 // Bugwelle
 var bug=plus([CX,CY],b,LH*1.15);q.fillStyle=F.gisch;q.fillRect(Math.round(bug[0]),Math.round(bug[1]),1,1);q.fillRect(Math.round(bug[0]+p[0]*2),Math.round(bug[1]+p[1]*2),1,1);q.fillRect(Math.round(bug[0]-p[0]*2),Math.round(bug[1]-p[1]*2),1,1);
 // Achterkastell: kleiner Aufbau am Heck
 var h0=plus(m,b,-LH*.78),K=[plus(h0,p,BR*.75),plus(plus(h0,b,5),p,BR*.8),plus(plus(h0,b,5),p,-BR*.8),plus(h0,p,-BR*.75)];
 for(var u=3;u>=1;u--)fuell(q,runter(K,-u),u===3?F.holzH:F.holz);fuell(q,runter(K,-4),F.holzH);for(var j=0;j<K.length;j++)linie(q,runter(K,-4)[j],runter(K,-4)[(j+1)%4],F.rand);
 // Mast und Rahsegel (quer zur Fahrt, leicht gebläht in Fahrtrichtung)
 var fuss=plus(m,b,1),top=[fuss[0],fuss[1]-MAST],ra=[fuss[0],fuss[1]-MAST+4],sb=9,bauch=plus([0,0],b,1.6);
 var Sg=[plus(ra,p,sb),plus(ra,p,-sb),plus(plus([ra[0],ra[1]+14],p,-sb+1),bauch,1),plus(plus([ra[0],ra[1]+14],p,sb-1),bauch,1)];
 function segel(){fuell(q,Sg,F.segel);
  var mi=[plus(plus(ra,p,sb),[0,1],6),plus(plus(ra,p,-sb),[0,1],6)];linie(q,mi[0],mi[1],F.streif);linie(q,plus(mi[0],[0,1],1),plus(mi[1],[0,1],1),F.streif);
  var fl=plus(plus(ra,p,sb*.45),[0,1],10);q.fillStyle=F.flick;q.fillRect(Math.round(fl[0]),Math.round(fl[1]),2,2);
  linie(q,Sg[2],Sg[3],F.segelS);linie(q,Sg[0],Sg[1],F.holzD)}
 function mast(){linie(q,fuss,top,F.holzD);linie(q,[fuss[0]+1,fuss[1]],[top[0]+1,top[1]+2],F.holz)}
 if(vorn){mast();segel()}else{segel();mast()}   // fährt das Schiff zum Betrachter, steht das Segel vor dem Mast
 linie(q,top,plus(heck,[0,1],-TIEF-4),F.rand);   // Achterstag
 return{c:c,w:W,h:H,ax:CX,ay:CY}}   // Ankerpunkt: Wasserlinie in der Mitte (wie der Fußpunkt einer Figur)
function bild(dir,farbe){var k=dir&3;if(!C[k]){var b=zeichne(k,farbe);if(!b)return null;C[k]=b}return C[k]}
// ── NK13b ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
var ARTEN=['haendler','kueste','fahrgast','truppe','kaefig','sarg'],GR=[.45,.7,1,2],A_=.894,BH=1.08,RAND=[36,20,10],AUSSEHEN=12;
// Farbreihen: sechs Töne, dunkel nach hell
var RP={holz:[[62,38,22],[88,54,30],[114,72,40],[142,94,52],[170,118,68],[196,146,92]],teer:[[30,20,16],[44,30,24],[60,42,32],[78,56,42],[100,74,54],[124,94,68]],deck:[[92,64,38],[120,86,52],[148,110,68],[174,134,86],[198,158,106],[218,182,130]],
 grau:[[58,52,46],[82,74,64],[106,96,84],[130,120,104],[156,146,126],[182,172,150]],tuch:[[116,102,80],[150,134,106],[180,164,130],[206,192,156],[228,216,182],[244,236,208]],rot:[[70,18,18],[100,26,24],[134,36,30],[166,48,38],[192,70,52],[212,98,74]],
 blau:[[26,44,70],[36,62,96],[50,84,122],[70,108,148],[98,136,172],[132,166,194]],gruen:[[30,48,30],[44,70,38],[62,92,46],[84,116,58],[110,140,76],[142,166,100]],senf:[[98,64,20],[132,90,28],[166,118,36],[196,146,52],[220,176,78],[238,204,116]],
 lila:[[44,24,40],[66,34,54],[90,46,66],[114,60,78],[138,80,92],[164,106,112]],eisen:[[34,36,42],[54,58,66],[78,84,92],[106,112,120],[140,146,152],[184,190,194]],stein:[[70,70,68],[94,94,90],[120,120,114],[146,146,138],[172,172,162],[200,200,188]],
 schwarz:[[20,16,20],[32,26,30],[46,38,42],[62,52,56],[82,70,72],[108,94,94]],asche:[[84,82,82],[112,110,108],[138,136,132],[162,160,154],[186,184,176],[210,208,198]],alge:[[24,40,30],[36,58,38],[52,78,44],[72,98,52],[96,122,64],[124,148,84]],
 seil:[[70,50,30],[100,74,44],[130,100,62],[160,128,82],[186,156,106],[208,182,134]],wachs:[[150,90,30],[200,130,40],[240,180,70],[250,214,120],[255,236,170],[255,250,220]],see:[[26,56,84],[34,72,104],[50,98,132],[82,142,164],[128,174,204],[208,228,226]]};
var RN=Object.keys(RP),R={};RN.forEach(function(n,i){R[n]=i*8});
function ha(a,b,c){var n=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,1274126177);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
function mi(a,b,t){return a+(b-a)*t}
function kl(v,a,b){return v<a?a:v>b?b:v}
function ton(ramp,t){return ramp+kl(Math.floor(t),0,5)}
// Leere Fläche: r Bildpunkte je Weltpunkt. F Farbe (Reihe und Ton, 255 leer), Z Tiefe, I Ding, Y Höhe über dem Wasser
function topf(r,dir){var w=Math.ceil(236*r),h=Math.ceil(210*r),n=w*h;return{r:r,dir:dir,w:w,h:h,ox:Math.round(118*r),oy:Math.round(140*r),F:new Uint8Array(n).fill(255),I:new Uint8Array(n),Z:new Float32Array(n).fill(-1e9),Y:new Float32Array(n),id:1,x0:w,y0:h,x1:0,y1:0}}
function kopie(T){return Object.assign({},T,{F:T.F.slice(),I:T.I.slice(),Z:T.Z.slice(),Y:T.Y.slice()})}
// Schiff (l nach vorn, q nach Steuerbord, h hoch) → Boden
var LG=[[1,0],[0,1],[0,-1],[-1,0]],QG=[[0,1],[-1,0],[1,0],[0,-1]];
function ort(T,p){var L=LG[T.dir],Q=QG[T.dir],x=L[0]*p[0]+Q[0]*p[1],y=L[1]*p[0]+Q[1]*p[1];return[T.ox+T.r*A_*(x-y),T.oy+T.r*(A_/2*(x+y)-BH*p[2]),.61*(x+y)+.5*p[2],p[2]]}
function hell(T,a,b,c){var ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2],nl=uy*vz-uz*vy,nq=uz*vx-ux*vz,nh=ux*vy-uy*vx,L=LG[T.dir],Q=QG[T.dir],x=L[0]*nl+Q[0]*nq,y=L[1]*nl+Q[1]*nq,m=Math.sqrt(x*x+y*y+nh*nh)||1;if(.61*x+.61*y+.5*nh<0)m=-m;return(-.22*x+.66*y+.72*nh)/m}      // Licht von links oben wie auf der Karte
function dreieck(T,a,b,c,ua,ub,uc,mat,n,vor){var x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(T.w-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(T.h-1,Math.ceil(Math.max(a[1],b[1],c[1]))),d=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(d)<1e-6)return;
 for(var y=y0;y<=y1;y++)for(var x=x0;x<=x1;x++){var px=x+.5-a[0],py=y+.5-a[1],v=(px*(c[1]-a[1])-py*(c[0]-a[0]))/d,w=((b[0]-a[0])*py-(b[1]-a[1])*px)/d,u=1-v-w;if(u<-1e-4||v<-1e-4||w<-1e-4)continue;var H_=u*a[3]+v*b[3]+w*c[3];if(H_<0)continue;var z=u*a[2]+v*b[2]+w*c[2]+(vor||0),i=y*T.w+x;if(z<=T.Z[i])continue;
  var f=mat(u*ua[0]+v*ub[0]+w*uc[0],u*ua[1]+v*ub[1]+w*uc[1],n,H_);if(f<0)continue;setze(T,i,x,y,z,f,H_)}}
function setze(T,i,x,y,z,f,H_){T.F[i]=f;T.Z[i]=z;T.I[i]=T.id;T.Y[i]=H_;if(x<T.x0)T.x0=x;if(x>T.x1)T.x1=x;if(y<T.y0)T.y0=y;if(y>T.y1)T.y1=y}
function viereck(T,P,U,mat,vor){if(T.Q){var id=T.id;T.Q.push(function(){T.id=id;viereck1(T,P,U,mat,vor)})}else viereck1(T,P,U,mat,vor)}
function viereck1(T,P,U,mat,vor){var q=P.map(function(p){return ort(T,p)}),n=hell(T,P[0],P[1],P[2]);dreieck(T,q[0],q[1],q[2],U[0],U[1],U[2],mat,n,vor);dreieck(T,q[0],q[2],q[3],U[0],U[2],U[3],mat,n,vor)}
// Gewölbte Fläche f(u, v), u und v von 0 bis 1, in nu × nv Vierecken; das Material bekommt die Maße in Weltpunkten
function haut(T,f,nu,nv,Lu,Lv,mat,vor){for(var j=0;j<nv;j++)for(var i=0;i<nu;i+=5)if(T.Q)(function(j,i,id){T.Q.push(function(){T.id=id;reihe(T,f,i,j,nu,nv,Lu,Lv,mat,vor)})})(j,i,T.id);else reihe(T,f,i,j,nu,nv,Lu,Lv,mat,vor)}
function reihe(T,f,i0,j,nu,nv,Lu,Lv,mat,vor){for(var i=i0;i<Math.min(nu,i0+5);i++){var a=i/nu,b=(i+1)/nu,c=j/nv,d=(j+1)/nv;viereck(T,[f(a,c),f(b,c),f(b,d),f(a,d)],[[a*Lu,c*Lv],[b*Lu,c*Lv],[b*Lu,d*Lv],[a*Lu,d*Lv]],mat,vor)}}
function kiste(T,l0,l1,q0,q1,h0,h1,mat,oben,dr){T.id++;var a=l1-l0,b=q1-q0,c=h1-h0,lm=(l0+l1)/2,qm=(q0+q1)/2,cs=Math.cos(dr||0),sn=Math.sin(dr||0),p=function(l,q,h){l-=lm;q-=qm;return[lm+l*cs-q*sn,qm+l*sn+q*cs,h]};
 viereck(T,[p(l0,q0,h0),p(l1,q0,h0),p(l1,q0,h1),p(l0,q0,h1)],[[0,0],[a,0],[a,c],[0,c]],mat);viereck(T,[p(l0,q1,h0),p(l1,q1,h0),p(l1,q1,h1),p(l0,q1,h1)],[[0,0],[a,0],[a,c],[0,c]],mat);
 viereck(T,[p(l0,q0,h0),p(l0,q1,h0),p(l0,q1,h1),p(l0,q0,h1)],[[0,0],[b,0],[b,c],[0,c]],mat);viereck(T,[p(l1,q0,h0),p(l1,q1,h0),p(l1,q1,h1),p(l1,q0,h1)],[[0,0],[b,0],[b,c],[0,c]],mat);viereck(T,[p(l0,q0,h1),p(l1,q0,h1),p(l1,q1,h1),p(l0,q1,h1)],[[0,0],[a,0],[a,b],[0,b]],oben||mat)}
function tonne(T,l,q,h0,h1,rad,mat,oben){T.id++;haut(T,function(u,v){var w=u*6.2832,x=rad*(1+.16*Math.sin(v*3.14));return[l+Math.cos(w)*x,q+Math.sin(w)*x,mi(h0,h1,v)]},12,3,rad*6.28,h1-h0,mat);haut(T,function(u,v){var w=u*6.2832;return[l+Math.cos(w)*rad*v,q+Math.sin(w)*rad*v,h1]},12,1,1,rad,oben)}
// Stange oder Tau: a → b, dick in Weltpunkten, mindestens ein Bildpunkt
function stange(T,a,b,dick,ramp,t,vor,muster){T.id++;if(T.Q){var id=dick<=.6?0:T.id;T.Q.push(function(){T.id=id;stange1(T,a,b,dick,ramp,t,vor,muster)})}else{var alt=T.id;if(dick<=.6)T.id=0;stange1(T,a,b,dick,ramp,t,vor,muster);T.id=alt}}
function stange1(T,a,b,dick,ramp,t,vor,muster){var p=ort(T,a),q=ort(T,b),n=Math.max(1,Math.ceil(Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1])))),w=Math.max(1,Math.round(dick*T.r)),steil=Math.abs(q[1]-p[1])>Math.abs(q[0]-p[0]);
 for(var i=0;i<=n;i++){var s=i/n,x=Math.floor(mi(p[0],q[0],s)-(steil?(w-1)/2:0)),y=Math.floor(mi(p[1],q[1],s)-(steil?0:(w-1)/2)),z=mi(p[2],q[2],s)+(vor==null?.8:vor),H_=mi(p[3],q[3],s);if(H_<0)continue;for(var k=0;k<w;k++){var X=steil?x+k:x,Y=steil?y:y+k;if(X<0||Y<0||X>=T.w||Y>=T.h)continue;var e=Y*T.w+X;if(z<=T.Z[e])continue;setze(T,e,X,Y,z,ton(ramp,t+(w>1?1-2*k/(w-1):0)+(muster?(i/T.r/1.6&1?1:-1):ha(i/2,k,7)-.5)),H_)}}}
function tau(T,a,b,hang,ramp,t){for(var i=0,v=a;i<8;i++){var s=(i+1)/8,p=[mi(a[0],b[0],s),mi(a[1],b[1],s),mi(a[2],b[2],s)-hang*4*s*(1-s)];stange(T,v,p,.5,ramp==null?R.seil:ramp,t==null?1.6:t,.6);v=p}}
// Schild zum Betrachter hin, wie an den Marktständen: helle Tafel, dunkler Rand, Schrift AT3 Text (erst in der doppelten Größe lesbar, davor Gekritzel)
var TX={};function schrift(s){if(TX[s])return TX[s];if(typeof document==='undefined'||document.fonts&&!document.fonts.check('16px "AT3 Text"'))return null;var c=document.createElement('canvas');c.width=s.length*8+4;c.height=14;var q=c.getContext('2d',{willReadFrequently:true});q.font='16px "AT3 Text",monospace';q.textBaseline='alphabetic';q.fillText(s,1,11);var D=q.getImageData(0,0,c.width,14).data,o=[],mx=0,y0=14,y1=0;for(var i=0;i<c.width*14;i++)if(D[i*4+3]>110){var x=i%c.width,y=i/c.width|0;o.push(x,y);mx=Math.max(mx,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return TX[s]={p:o,w:mx+1,y0:y0,h:y1-y0+1}}
function schild(T,p,text,ramp){if(T.r<1)return;T.id++;if(T.Q){var id=T.id;T.Q.push(function(){T.id=id;schild1(T,p,text,ramp)})}else schild1(T,p,text,ramp)}
function schild1(T,p,text,ramp){var o=ort(T,p),fein=T.r>1,S=fein?schrift(text):null,w=fein?(S?S.w:text.length*8)+6:Math.round(text.length*2.2)+3,h=fein?13:5,x0=Math.round(o[0]-w/2),y0=Math.round(o[1]-h),z=o[2]+24;ramp=ramp==null?R.tuch:ramp;
 for(var y=0;y<h;y++)for(var x=0;x<w;x++){var X=x0+x,Y=y0+y,i=Y*T.w+X;if(X<0||Y<0||X>=T.w||Y>=T.h||z<=T.Z[i])continue;var re=fein&&(!x||!y||x===w-1||y===h-1);setze(T,i,X,Y,z,re?R.teer:ton(ramp,4.6-(y>h-3?.9:0)+ha(X,Y,3)*.7-.3),p[2]);if(!fein&&!re&&y>1&&y<h-2&&(x-1)%3<2&&y===2)T.F[i]=R.teer+1}
 if(S)for(var k=0;k<S.p.length;k+=2){var i2=(y0+S.p[k+1]-S.y0+(h-S.h>>1))*T.w+x0+3+S.p[k];if(T.I[i2]===T.id)T.F[i2]=R.teer}}
// ── Stoffe ── je Punkt: Grundton + Licht + Maserung
function planken(T,ramp,o){o=o||{};var r=T.r,br=o.br||4,s=o.s||1,g=o.t==null?2.2:o.t;return function(a,b,n,h){var z=Math.floor(b/br),fl=b/br-z,len=22+ha(z,s,1)*14,k=Math.floor((a+ha(z,s,2)*30)/len),fa=(a+ha(z,s,2)*30)/len-k,ra=ramp,t=g+n*2.4+(ha(z,k,s)-.5)*1.1;
  if(o.alge&&h<o.alge*(.6+ha(a*r/2|0,1,s)*.9)){return ton(R.alge,1.4+n*1.6+(ha(a*r|0,b*r|0,5)-.5)*2.4)}
  if(o.flick&&ha(z,k,s+9)<o.flick){ra=R.deck;t+=.6}
  if(o.streif&&b>o.streif[0]&&b<o.streif[1]){ra=o.streif[2];t+=.2}
  if(r>.5&&fl*br*r<1)return ton(ramp,t-1.7);if(r>.6&&fa*len*r<1)return ton(ramp,t-1.5);if(r>.9&&(fa*len<2.4&&fa*len>1.4)&&Math.abs(fl-.55)<.16)return ton(ramp,t-1.9);
  return ton(ra,t+(ha(a*r/3|0,b*r|0,s)-.5)*1.5)}}
function glatt(T,ramp,t,k){var r=T.r;return function(a,b,n){return ton(ramp,t+n*2.2+(ha(a*r|0,b*r|0,k||4)-.5)*1.1)}}
function kistenholz(T,ramp,t){var r=T.r;return function(a,b,n){return ton(ramp,t+n*2.2+(Math.floor(b/2.6)%2?-.3:.3)+(r>.9&&(b/2.6%1)*2.6*r<1?-1.4:0)+(ha(a*r/3|0,b*r|0,6)-.5)*1.2)}}
function fassholz(T,ramp){var r=T.r;return function(a,b,n){if(b>1.2&&b<2.4||b>5.4&&b<6.6)return ton(R.eisen,2+n*2);return ton(ramp,2+n*2.4+((a/2.2|0)&1?.4:-.3)+(ha(a*r|0,b*r/3|0,8)-.5))}}
// Segeltuch: Streifen, Flicken mit Stichen wie an den Ständen, Löcher, Falten. u, v in Weltpunkten; O.sw, O.sh Maße
function tuch(T,O){var r=T.r;return function(a,b,n){var u=a/O.sw,v=b/O.sh,ra=O.ramp,t=2.9+n*2+(ha(a*r|0,b*r|0,O.s)-.5)*1.05;
  for(var i=0;i<O.loch.length;i++){var L=O.loch[i],d=Math.hypot(a-L[0]*O.sw,b-L[1]*O.sh)-L[2]*(1+.35*Math.sin(Math.atan2(b-L[1]*O.sh,a-L[0]*O.sw)*5+i));if(d<0)return-1;if(d<Math.max(.8,1/r))return ton(ra,.6)}
  if(O.fetzen&&v>1-O.fetzen*ha(a/2.4|0,O.s,3))return-1;
  if(O.muster===1&&(u*O.zahl|0)&1||O.muster===2&&v>.36&&v<.62||O.muster===3&&(v*O.zahl|0)&1||O.muster===4&&(u<.5)!==(v<.5))ra=O.ramp2;
  t+=Math.sin(u*O.falten)*O.falte-(v>.86?.5:0)+(v<.07?-.8:0);
  if(r>.6&&(Math.abs(u-1/3)*O.sw*r<.5||Math.abs(u-2/3)*O.sw*r<.5))t-=.7;
  if(r>.6)for(var j=0;j<O.flick.length;j++){var F=O.flick[j],x=a-F[0]*O.sw,y=b-F[1]*O.sh,e=Math.max(.8,1/r);if(x<0||y<0||x>F[2]||y>F[3])continue;if(x<e||y<e||x>F[2]-e||y>F[3]-e)return((x+y)*r/2|0)&1?R.teer:R.tuch+4;return ton(F[4],t-.1)}
  var fl=ha(a/7|0,b/6|0,O.s+4);if(fl<.13)t-=.8;return ton(ra,t)}}
// ── Rumpf ── o: L Länge, B halbe Breite, w(u) Form (u −1 Heck bis 1 Bug), H(u) Bord, D Deckshöhe
function rumpf(T,o,mat){var L=o.L/2,w=function(u){return o.B*o.w(u)},n=26,dk=1.5;T.id++;var id=T.id;
 [-1,1].forEach(function(s){T.id=id;haut(T,function(u,v){u=u*2-1;var h=mi(-1,o.H(u),v);return[u*L*(1+(o.steil||0)*(v-1)*Math.abs(u)),s*w(u)*(.8+.2*Math.sqrt(v)),h]},n,3,o.L,o.H(0)+1,mat)});
 [-1,1].forEach(function(e){if(w(e)>.8)haut(T,function(u,v){var h=mi(-1,o.H(e),v);return[e*L*(1+(o.steil||0)*(v-1)),(u*2-1)*w(e)*(.8+.2*Math.sqrt(v)),h]},4,2,w(e)*2,o.H(0)+1,mat)});
 T.id++;haut(T,function(u,v){u=(u*2-1)*.985;return[u*L,(v*2-1)*Math.max(.1,w(u)-dk),o.D]},n,2,o.L,o.B*2,planken(T,o.deck||R.deck,{br:3.4,s:o.s+3,t:1.5}));
 T.id++;[-1,1].forEach(function(s){haut(T,function(u,v){u=u*2-1;return[u*L*.985,s*Math.max(.1,w(u)-dk),mi(o.D,o.H(u),v)]},n,1,o.L,4,planken(T,o.innen||R.holz,{br:3,s:o.s+5,t:.9}))});
 T.id++;var kr=glatt(T,o.reling||R.deck,2.3,9);[-1,1].forEach(function(s){haut(T,function(u,v){u=u*2-1;var a=w(u);return[u*L*mi(1.005,.985,v),s*Math.max(0,mi(a+.4,a-dk,v)),o.H(u)+.3]},n,1,o.L,dk,kr)});[-1,1].forEach(function(e){if(w(e)>.8)haut(T,function(u,v){return[e*L*mi(1.005,.97,v),(u*2-1)*w(e),o.H(e)+.3]},4,1,w(e)*2,dk,kr)})}
function mast(T,l,h0,h1,d,q){stange(T,[l,q||0,h0],[l,q||0,h1],d||2.4,R.holz,1.8,.2);if(T.r>.9)for(var h=h0+10;h<h1-4;h+=13)stange(T,[l,q||0,h],[l,q||0,h+1],(d||2.4)+.8,R.seil,1.4,.6)}
// Rahsegel: quer zur Fahrt, Bauch immer nach vorn. b 0 schlaff bis 3 voll, p Schritt des Flatterns
var BAUCH=[.6,6,13,20];
function rahsegel(T,l,h,sb,sh,O,b,p){var ba=BAUCH[b]*sh/38,schl=b===0,f=function(u,v){var x=u*2-1,k=1-Math.pow(Math.abs(x),2.4)*.55,z=(b===3||schl)?Math.sin(v*7+x*3+p*3.1)*(schl?.9:1.3)*v*(.3+.7*Math.abs(x)):0,eng=1-(schl?.24:b===1?.07:0)*v+(b===3?.05*v:0);
  return[l+1.6+ba*Math.sin(Math.min(1,v*1.08)*2.55)*k+z+(schl?Math.sin(x*8.5+p*.8)*1.3*v:0),x*sb*eng,h-1-v*(sh-(b===3?3.5:b===2?1.5:0))+(1-Math.abs(x))*(b>1?2.2:0)*v+(schl?0:Math.abs(x)*-.6*v)]};
 O.sw=sb*2;O.sh=sh;O.falten=schl?26:b===1?19:12;O.falte=[.95,.55,.28,.2][b];T.id++;haut(T,f,14,9,sb*2,sh,tuch(T,O));stange(T,[l+1,-sb-2.5,h],[l+1,sb+2.5,h],1.8,R.holz,1.9,1.4);
 if(T.r>.6)for(var i=0;i<=6;i++)stange(T,[l+1.4,mi(-sb,sb,i/6),h+.8],[l+1.4,mi(-sb,sb,i/6),h-1],.5,R.seil,2.5,2.2);
 return[f(0,1),f(1,1)]}
// Lateinersegel: Dreieck an schräger Rute längs zum Schiff; der Bauch geht nach vorn und zur Leeseite
function lateiner(T,m,h,O,b,p){var ba=BAUCH[b]*.62,A=[m+27,0,15],B=[m-26,0,h+15],C=[m-31,3+ba*.5,14],f=function(u,v){var x=[mi(A[0],B[0],u),0,mi(A[2],B[2],u)],y=[mi(A[0],C[0],u),mi(0,C[1],u),mi(A[2],C[2],u)],k=Math.sin(v*2.9)*Math.sin(Math.min(1,u*1.15)*2.6),z=(b===3||!b)?Math.sin(v*8+p*3.1+u*2)*1.4*u:0;return[mi(x[0],y[0],v)+k*ba*.35,1+mi(x[1],y[1],v)+k*ba+z,mi(x[2],y[2],v)-(b?0:k*2)]};
 O.sw=62;O.sh=36;O.falten=b?11:24;O.falte=[.9,.5,.25,.2][b];T.id++;haut(T,f,14,8,62,36,tuch(T,O));stange(T,[A[0]+3,.4,A[2]-3],[B[0]-2,.4,B[2]+2.4],1.8,R.holz,1.9,1.2);return f(1,1)}
function wimpel(T,l,q,h,len,ramp,b,p){T.id++;var fall=[7,3.4,.6,-.6][b];haut(T,function(u,v){return[l+u*len*(1-fall*.055),q+Math.sin(u*6+p*3.14)*(b?1.8:.5)*u,h-v*4*(1-u*.8)-fall*u*u*(1.1+(p?.12:0))+Math.cos(u*6.5+p*3.14)*(b>1?1.3:.4)*u]},8,1,len,4,glatt(T,ramp,2.6),2)}
function pendel(T,p,len,b,ph){var s=(ph?1:-1)*(b===3?2.4:b===0?.5:1.4);var e=[p[0]+(b>1?1.5:0),p[1]+s,p[2]-len];stange(T,p,e,.5,R.seil,2.4,2);return e}
function ring(T,l,q,h,rad,mat,dick){T.id++;haut(T,function(u,v){var w=u*6.2832,c=Math.cos(w),s=Math.sin(w),x=rad-dick*(v-.5)*1;return[l+c*x,q,h+s*x]},14,1,rad*6.28,dick,mat,2.6)}
// ── Sechs Schiffe ── fest: Rumpf und alles, was steht · weht: Segel, Wimpel, Taue (b, p) · lampe, spitze: Punkte für Licht und Banner · form für Wasser und Riemen
function voll(e){return function(u){return Math.pow(Math.max(0,1-Math.pow(Math.abs(u),e)),.5)}}
var SEGEL=[['tuch','rot'],['senf','teer'],['tuch','blau'],['rot','tuch'],['tuch','gruen'],['asche','lila'],['blau','tuch'],['tuch','senf']];
function wuerfel(art,v){var n=0;return function(){return ha(v*31+art*7,n++,77)}}
function segelstoff(art,v,o){var z=wuerfel(art,v+40),P=SEGEL[(v*5+art*3)%SEGEL.length],F=[R.blau,R.deck,R.rot,R.gruen,R.senf,R.grau],O={s:v+art*13,ramp:R[(o&&o.a)||P[0]],ramp2:R[(o&&o.b)||P[1]],muster:o&&o.m!=null?o.m:1+(z()*4|0),zahl:5+(z()*3|0),flick:[],loch:[],fetzen:o&&o.f||0};
 for(var i=0,n=1+(z()*3|0);i<n;i++)O.flick.push([.08+z()*.6,.12+z()*.55,7+z()*5,5+z()*5,F[z()*6|0]]);for(i=0,n=(z()*2.6|0)+(o&&o.l||0);i<n;i++)O.loch.push([.15+z()*.7,.2+z()*.65,1.2+z()*1.5]);return O}
var FARB=['rot','blau','gruen','senf','lila','grau'];
var BAU=[
 // 0 Dicker Händler: rund und hoch, großes Rahsegel. Rettungsring aus Stein, Leck mit Eimer darunter
 {L:112,B:20,w:function(u){return Math.pow(1-Math.pow(Math.abs(u),2.7),.55)*(u<0?1:.98)+(u<-.9?.0:0)},H:function(u){return 17+9*u*u+(u<-.55?5*(-u-.55)/.45:0)},D:12,steil:.1,
  fest:function(T,v,z){var o=this;rumpf(T,o,planken(T,R.holz,{br:4.4,s:o.s,alge:4,flick:.07,streif:[13.6,17,R[FARB[v%6]]]}));
   kiste(T,-49,-29,-13,13,12,25,planken(T,R.holz,{br:3.2,s:5,t:2}),planken(T,R.deck,{br:3,s:8,t:2}));kiste(T,-29.2,-28.4,-4,4,12,21,glatt(T,R.teer,.4));   // Achterhaus mit Tür
   [[-49,-13],[-29,-13],[-49,13],[-29,13]].forEach(function(p){stange(T,[p[0],p[1],25],[p[0],p[1],30],1.2,R.holz,2)});tau(T,[-49,-13,30],[-29,-13,30],1);tau(T,[-49,13,30],[-29,13,30],1);tau(T,[-29,-13,30],[-29,13,30],1.4);
   var k=kistenholz(T,R.deck,1.9),f=fassholz(T,R.holz),d=glatt(T,R.holz,2.4);kiste(T,16,27,-12,-2,12,20,k);kiste(T,17,25,-11,-4,20,26,k,null,.25);kiste(T,17,26,2,11,12,19,k,null,-.1);[[33,-6],[33,2],[39,-2]].forEach(function(p){tonne(T,p[0],p[1],12,20,3.6,f,d)});tonne(T,20,6.5,19,26,3.4,f,d);
   kiste(T,-22,-8,5,14,12,17,glatt(T,[R.rot,R.gruen,R.senf,R.grau][v&3],2));tau(T,[-20,4.6,17.6],[-10,14.4,17.6],-1);tau(T,[-10,4.6,17.6],[-20,14.4,17.6],-1);
   mast(T,3,12,80,3);o.beide(T,function(s){ring(T,-15,s*(o.B+1),14,5.4,function(a,b,n){return(a*T.r/2|0)%5===0?R.eisen+1:ton(R.stein,3+Math.sin(a/3)+(ha(a*T.r|0,b*T.r|0,2)-.5)*1.6)},4.2);if(T.r>.6)stange(T,[-15,s*(o.B+1),19.4],[-15,s*(o.B-1),22],.6,R.seil,2.6,3)});
   o.beide(T,function(s){var l=21,q=s*(o.B-.2);T.id++;stange(T,[l,q+s,13],[l,q+s,11],3,R.schwarz,.6,3);stange(T,[l+.6,q+s*1.6,11.5],[l+.6,q+s*3.4,7.4],1.2,R.see,4.4,3.6);tonne(T,l+.6,q+s*4,2.4,7,2.6,glatt(T,R.grau,2.3),glatt(T,R.see,3.6));stange(T,[l+.6,q+s*4,7],[l+.6,q+s*.4,18],.5,R.seil,2.2,3)});
   schild(T,[-15,o.sicht(T)*(o.B+2),1.5],'SWIM AID');schild(T,[33,o.sicht(T)*(o.B-1),19],'OUR LEAK')},
  weht:function(T,v,b,p){var e=rahsegel(T,3,72,25,42,segelstoff(0,v),b,p);wimpel(T,-49,0,46,17,R[FARB[(v+3)%6]],b,p);stange(T,[-49,0,25],[-49,0,46],1,R.holz,2);tau(T,[3,0,78],[-48,0,27],.5+(p&&b>1?1.6:0));tau(T,[3,0,78],[54,0,27],.8+(p?0:1));tau(T,e[0],[-26,-18,21],b?0:4);tau(T,e[1],[-26,18,21],b?0:4);var x=pendel(T,[-29,8,29],6,b,p);tonne(T,x[0],x[1],x[2]-3,x[2],1.3,glatt(T,R.wachs,2),glatt(T,R.eisen,1))},spitze:[3,0,81],lampe:[-29,8,21.5]},
 // 1 Schmaler Küstensegler: ein Dreieck an schräger Rute. Stuhl als Ausguck, ein Stiefel an der Angel
 {L:84,B:10.5,w:function(u){return u<0?Math.pow(1-Math.pow(-u,3.2),.5)*(1)+.0:Math.pow(1-Math.pow(u,1.9),.8)},H:function(u){return 10+(u>0?9*u*u*u:5*u*u)},D:7,steil:.16,
  fest:function(T,v,z){var o=this;rumpf(T,o,planken(T,v%3?R.grau:R.holz,{br:3.4,s:o.s,alge:3.4,flick:.12,streif:[7.4,10,R[FARB[(v+1)%6]]]}));mast(T,4,7,64,2.2);
   [-22,-10].forEach(function(l){kiste(T,l,l+3,-9,9,8,9.6,glatt(T,R.deck,2))});tonne(T,16,-3,7,13,2.8,fassholz(T,R.holz),glatt(T,R.see,1.4));T.id++;haut(T,function(u,v){var w=u*6.283;return[24+Math.cos(w)*(4.6-v*3),1+Math.sin(w)*(4.6-v*3),7.6+v*2.6]},10,2,20,3,function(a,b,n){return ton(R.seil,2.4+((b*1.7+a*.12)*T.r|0)%2-.5+n)});
   // Der Ausguck ist ein festgebundener Stuhl
   var h=64,s=glatt(T,R.rot,2.4);kiste(T,.6,7.4,-3.4,3.4,h,h+1.4,s);kiste(T,.6,1.8,-3.4,3.4,h+1.4,h+9,s);[[1.2,-3],[6.8,-3],[1.2,3],[6.8,3]].forEach(function(p){stange(T,[p[0],p[1],h],[p[0],p[1],h-5],1,R.rot,1.4,1)});stange(T,[4,-3,h-4],[4,3,h-4],1,R.seil,3,2.4);
   stange(T,[-36,2,12],[-50,3,29],.9,R.holz,2.6);schild(T,[-31,o.sicht(T)*(o.B),5.5],'FRESH');schild(T,[21,o.sicht(T)*(o.B-1),4.8],'SEAT TAKEN')},
  weht:function(T,v,b,p){var e=lateiner(T,4,52,segelstoff(1,v),b,p);tau(T,e,[-36,0,15],b?0:3);tau(T,[4,0,62],[38,0,17],.6+(p?1.2:0));tau(T,[4,0,62],[-38,0,15],.6+(p?0:1));var x=pendel(T,[-50,3,29],15,b,p),S=glatt(T,R.holz,3.2);kiste(T,x[0]-1.8,x[0]+1.8,x[1]-1.6,x[1]+1.6,x[2]-7,x[2],S);kiste(T,x[0]-1.8,x[0]+6,x[1]-1.6,x[1]+1.6,x[2]-10,x[2]-6.6,S);wimpel(T,1.4,0,74,13,R[FARB[(v+4)%6]],b,p)},spitze:[4,0,76],lampe:[-38,0,18]},
 // 2 Fahrgastkahn: flach, langes gestreiftes Sonnendach, kleines Segel vorn. Planke als Notausgang, Ambosse als Schwimmwesten
 {L:118,B:16,w:function(u){return Math.pow(1-Math.pow(Math.abs(u),5),.6)*.94+.0},H:function(u){return 9.5+4.5*Math.pow(Math.abs(u),4)},D:6.5,steil:.12,
  fest:function(T,v,z){var o=this,F=R[FARB[(v+1)%6]];rumpf(T,o,planken(T,R.holz,{br:3.6,s:o.s,alge:3,flick:.06,streif:[4.6,8.2,F]}));
   [-34,-22,-10,2].forEach(function(l){kiste(T,l,l+4,-11,11,9,11,planken(T,R.deck,{br:2,s:3,t:2.2}));kiste(T,l,l+1,-11,11,11,15,glatt(T,R.holz,2.2))});
   [-43,-14,14].forEach(function(l){[-13.4,13.4].forEach(function(q){stange(T,[l,q,6.5],[l,q,30],1.5,R.holz,2.2)})});T.id++;var bahn=function(a,b,n){var s=a/5.2|0,k=ha(a*T.r|0,b*T.r|0,3);return ton(s&1?F:R.tuch,3+n*1.5+(k-.5)*1.1)};
   haut(T,function(u,v){var q=v*2-1;return[mi(-46,17,u),q*16.4,34-Math.abs(q)*5.6-Math.sin(u*9.42)*Math.sin(u*9.42)*-1.1]},16,6,63,33,bahn);T.id++;[-1,1].forEach(function(s){haut(T,function(u,v){return[mi(-46,17,u),s*16.6,28.6-v*4.6]},16,1,63,4.6,function(a,b,n){var k=(a%5.2)/5.2;if(b>2.4+2.2*Math.sin(k*3.14))return-1;return bahn(a,b,n*.6)})});haut(T,function(u,v){var q=u*2-1;return[17.2,q*16.4,34-Math.abs(q)*5.6-v*4.4]},8,1,33,4.4,function(a,b,n){return b>2.3+2.1*Math.sin(a%4.7/4.7*3.14)?-1:ton(a/4.7&1?F:R.tuch,2.4+n)});haut(T,function(u,v){var q=u*2-1;return[-46.2,q*16.4,34-Math.abs(q)*5.6-v*4.4]},8,1,33,4.4,function(a,b,n){return b>2.3+2.1*Math.sin(a%4.7/4.7*3.14)?-1:ton(a/4.7&1?F:R.tuch,2.4+n)});
   if(T.r>.6){kiste(T,-30,-21,-9,-1,33.4,36.4,kistenholz(T,R.rot,2));kiste(T,-17,-10,2,8,32.8,36.6,kistenholz(T,R.teer,2.4),null,.3)}
   mast(T,34,6.5,60,2.2);o.beide(T,function(s){kiste(T,24.6,29.4,s>0?15:-34,s>0?34:-15,10.4,11.6,planken(T,R.deck,{br:2.4,s:2,t:2.4}))});tonne(T,46,-4,6.5,13,3,fassholz(T,R.holz),glatt(T,R.holz,2.6));tonne(T,46,4,6.5,13,3,fassholz(T,R.holz),glatt(T,R.see,2));
   o.beide(T,function(s){[-37,-30,-23].forEach(function(l){T.id++;var q=s*(o.B+1.2),e=glatt(T,R.eisen,2.2);kiste(T,l-2.6,l+2.6,q-1,q+1,3,5,e);kiste(T,l-1.2,l+1.2,q-.8,q+.8,5,6.6,e);kiste(T,l-3.2,l+2.4,q-1,q+1,6.6,9,e);stange(T,[l-1.4,q,9],[l-1.4,q-s*1.6,13.6],.6,R.rot,3.4,2.4);stange(T,[l+1.4,q,9],[l+1.4,q-s*1.6,13.6],.6,R.rot,3.4,2.4)})});
   schild(T,[-12,o.sicht(T)*(o.B+1),2.4],'LIFE VESTS');schild(T,[27,o.sicht(T)*31,14],'EXIT')},
  weht:function(T,v,b,p){var e=rahsegel(T,34,56,15,29,segelstoff(2,v),b,p);tau(T,e[0],[20,-14,11],b?0:3);tau(T,e[1],[20,14,11],b?0:3);tau(T,[34,0,58],[57,0,14],.5+(p?1:0));tau(T,[34,0,58],[17,0,34],.4);wimpel(T,-46,0,46,14,R.senf,b,p);stange(T,[-46,0,33],[-46,0,46],1,R.holz,2);var x=pendel(T,[17,-12,28],5,b,p);tonne(T,x[0],x[1],x[2]-3,x[2],1.3,glatt(T,R.wachs,2),glatt(T,R.eisen,1))},spitze:[34,0,61],lampe:[17,-12,21.5]},
 // 3 Truppenschiff: lang, niedrig, Rammsporn, Riemen, Schilde. Die Pfeile in den Schilden kommen von innen, die weiße Fahne liegt bereit
 {L:142,B:11.5,riemen:9,w:function(u){return u<-.55?mi(.45,1,(u+1)/.45):Math.pow(1-Math.pow(Math.max(0,u),3.4),.7)},H:function(u){return 10.5+(u<-.6?13*Math.pow((-u-.6)/.4,2):0)+(u>.7?7*Math.pow((u-.7)/.3,2):0)},D:8,steil:.05,
  fest:function(T,v,z){var o=this,F=R[FARB[v%6]];rumpf(T,o,planken(T,R.teer,{br:3.4,s:o.s,alge:2.8,flick:.09,streif:[7.8,10.8,F],t:2.5}));
   T.id++;haut(T,function(u,v){var w=u*6.283,k=1-v;return[60+v*24,Math.cos(w)*4*k,3.4+Math.sin(w)*3*k]},8,3,20,20,glatt(T,R.eisen,2.4));   // Rammsporn
   haut(T,function(u,v){return[mi(-52,52,u),(v*2-1)*3,10.6]},8,1,104,6,planken(T,R.deck,{br:2,s:4,t:2.2}));mast(T,8,8,66,2.6);
   o.beide(T,function(s){[0,1,2,3,4,5,6,7,8,9].forEach(function(i){var l=-44+i*9.6,q=s*(o.B*o.w(l/71)+1),K=[F,R.tuch,R.rot,R.blau,R.senf][(i*3+v)%5],deckel=i===6;T.id++;haut(T,function(u,v){var w=u*6.283;return[l+Math.cos(w)*4.1*v,q+s*(1-v)*1.4,10.4+Math.sin(w)*4.1*v]},12,1,1,4.1,function(a,b,n){var g=a*6.283;if(deckel)return ton(R.eisen,b>3.2?1.4:b<1?1:3.6+(ha(a*40,b*T.r|0,1)-.5)*1.4);return b>3.2?ton(R.teer,1.6):b<1.1?ton(R.eisen,4):ton((g/1.571|0)&1?K:R.tuch,2.6+n*1.6+(ha(a*30,b*T.r|0,i)-.5))},1.6);if(T.r>.6&&(i===2||i===7||i===8)){stange(T,[l,q+s,11],[l-1.6,q+s*6.4,13.4],.7,R.deck,3.6,3);stange(T,[l+1,q+s,9],[l+1,q+s*2.6,9.6],1.2,R.eisen,4.4,3)}})});
   kiste(T,-64,-50,-5.4,5.4,11,17,planken(T,R.holz,{br:3,s:2,t:2}),planken(T,R.deck,{br:3,s:6,t:2}));
   // weiße Fahne, fertig aufgerollt, daneben die Strichliste
   stange(T,[-56,-7,18],[-56,-7,36],1,R.holz,2.6);T.id++;haut(T,function(u,v){var w=u*6.283;return[-56+Math.cos(w)*1.7,-7+Math.sin(w)*1.7,26+v*9]},8,1,8,9,function(a,b,n){return(b*1.4|0)%4===0?R.seil+3:ton(R.tuch,4+n*1.4)});
   if(T.r>.9)for(var i=0;i<9;i++)stange(T,[8,1.6,17+i*3],[8,i%5===4?-1.8:-.2,17+i*3+(i%5===4?2:0)],.5,R.tuch,4,3);
   schild(T,[-55,-7,38],'NOT YET');schild(T,[22,o.sicht(T)*(o.B+2),1.6],'OWN GOALS')},
  weht:function(T,v,b,p){var e=rahsegel(T,8,60,24,36,segelstoff(3,v,{a:'tuch',b:FARB[v%6],m:1}),b,p);tau(T,e[0],[-22,-11,12],b?0:4);tau(T,e[1],[-22,11,12],b?0:4);tau(T,[8,0,64],[68,0,17],.6+(p?1.4:0));tau(T,[8,0,64],[-66,0,22],.6+(p?0:1.4));wimpel(T,-68,0,34,15,R[FARB[v%6]],b,p);stange(T,[-68,0,20],[-68,0,34],1,R.holz,2)},spitze:[8,0,67],lampe:[-66,0,25]},
 // 4 Käfigkahn: hohe Stapel leerer Käfige, kleines Segel achtern. Eine Tür steht offen, eine Stange ist von innen verbogen, die Leine hängt über Bord
 {L:116,B:18,w:function(u){return Math.pow(1-Math.pow(Math.abs(u),6),.6)*(u>0?1-.12*u:1)},H:function(u){return 9+3*u*u},D:6.5,steil:.18,
  fest:function(T,v,z){var o=this;rumpf(T,o,planken(T,R.grau,{br:3.8,s:o.s,alge:3.6,flick:.12,streif:v%2?[6,8.6,R[FARB[(v+3)%6]]]:null}));
   var kaefig=function(l0,l1,q0,q1,h0,h1,wie){var E=R.eisen,bo=planken(T,R.holz,{br:2.6,s:l0+50|0,t:1.5});kiste(T,l0,l1,q0,q1,h0,h0+1.4,bo);T.id++;if(T.r>.6)haut(T,function(u,v){return[mi(l0,l1,u),mi(q0,q1,v),h0+1.6]},1,1,l1-l0,q1-q0,function(a,b,n){return ha(a*T.r/2|0,b*T.r|0,h0)>.4?-1:ton(R.senf,1.6+ha(a*T.r|0,b|0,2)*2)});
     var st=function(a,b,c,d,n,s){for(var i=0;i<=n;i++){var l=mi(a,c,i/n),q=mi(b,d,i/n),k=i&&i<n;if(wie==='offen'&&s==='tuer'&&k)continue;if(wie==='krumm'&&s==='tuer'&&k){var x=(i/n-.5)*5;var m=[l+(a===c?3.6:x),q+(a===c?x:3.6*Math.sign(b||1)),(h0+h1)/2];stange(T,[l,q,h0+1],m,.9,E,2.8);stange(T,m,[l,q,h1],.9,E,2.8);continue}stange(T,[l,q,h0+1],[l,q,h1],k?.8:1.5,k?E:R.holz,k?2.2:1.6)}},vq=o.sicht(T)>0?q1:q0,hq=vq===q1?q0:q1,vl=T.dir<2?l1:l0,hl=vl===l1?l0:l1,n=T.r<.6?3:5;
     st(l0,hq,l1,hq,n);st(hl,q0,hl,q1,n);st(l0,vq,l1,vq,n,'tuer');st(vl,q0,vl,q1,n);[[l0,q0,l1,q0],[l0,q1,l1,q1],[l0,q0,l0,q1],[l1,q0,l1,q1]].forEach(function(e){stange(T,[e[0],e[1],h1],[e[2],e[3],h1],1.6,R.holz,2.4,1)});
     if(wie==='offen'){var s=vq===q1?1:-1;for(var i=0;i<4;i++)stange(T,[l1-i*.6,vq+s*(1+i*3),h0+1],[l1-i*.6,vq+s*(1+i*3),h1],.8,E,3,2.4);stange(T,[l1,vq+s,h1],[l1-2,vq+s*10,h1],1.2,R.holz,2.4,2.4);stange(T,[l1,vq+s,h0+1],[l1-2,vq+s*10,h0+1],1.2,R.holz,2.4,2.4)}};
   var S=T.dir===0||T.dir===1;var A=[[-16,4,6.5],[7,27,6.5],[29,47,6.5]];if(S)A.reverse();var Q=o.sicht(T);if(!S)A.reverse();
   var reihe=S?[-16,7,30]:[30,7,-16];kaefig(-16,5,-14,14,6.5,24,'krumm');kaefig(7,28,-14,14,6.5,24,'offen');kaefig(30,47,-13,13,6.5,21,'');kaefig(-13,6,-12,8,25,39,'');kaefig(10,25,-9,10,25,37,'krumm');
   if(T.r>.6){stange(T,[36,2,9],[41,-3,9],1.4,R.tuch,4,1);[[36,2],[41,-3]].forEach(function(p){stange(T,[p[0],p[1]-1,9],[p[0],p[1]+1,9],1.8,R.tuch,4.4,1.4)})}
   o.beide(T,function(s){var q=s*(o.B+.8);tau(T,[14,q-s*3,13],[14,q,2],-1.5,R.rot,2.6);ring(T,14,q+s*.6,2.6,2.3,glatt(T,R.rot,3),1.2)});mast(T,-34,6.5,62,2.4);kiste(T,-52,-42,-8,8,6.5,15,planken(T,R.holz,{br:3,s:7,t:2}),planken(T,R.deck,{br:3,s:7,t:2}));
   schild(T,[37,Q*14,22],'VACANT');schild(T,[-6,Q*15,4],'HE LEFT')},
  weht:function(T,v,b,p){var e=rahsegel(T,-34,58,17,30,segelstoff(4,v,{l:1}),b,p);tau(T,e[0],[-50,-13,11],b?0:3);tau(T,e[1],[-50,13,11],b?0:3);tau(T,[-34,0,60],[-56,0,13],.5+(p?1:0));tau(T,[-34,0,60],[55,0,13],3+(p?0:2));wimpel(T,-56,0,30,13,R[FARB[(v+1)%6]],b,p);stange(T,[-56,0,12],[-56,0,30],1,R.holz,2);var x=pendel(T,[-42,9,27],5,b,p);tonne(T,x[0],x[1],x[2]-3,x[2],1.3,glatt(T,R.wachs,2),glatt(T,R.eisen,1));stange(T,[-42,9,14],[-42,9,27],1,R.holz,2)},spitze:[-34,0,63],lampe:[-42,9,20.5]},
 // 5 Totenkahn: schwarz, Bug und Heck hochgezogen, Särge als Pyramide, zerfetztes Segel. Ein Sarg ist das Beiboot, einer hat eine Glocke, falls sich jemand anders entscheidet
 {L:122,B:13,w:function(u){return Math.pow(1-Math.pow(Math.abs(u),2.3),.75)},H:function(u){return 9.5+21*Math.pow(Math.abs(u),4.6)},D:6.5,steil:0,deck:null,
  fest:function(T,v,z){var o=this;o.deck=R.teer;o.innen=R.schwarz;o.reling=R.grau;rumpf(T,o,planken(T,R.schwarz,{br:3.6,s:o.s,alge:3,flick:.08,streif:[7.4,9.4,v%2?R.lila:R.asche],t:2.2}));
   var sarg=function(l,q,h,k,ra,dr,auf){T.id++;var id=T.id,cs=Math.cos(dr||0),sn=Math.sin(dr||0),g=[[-11,2.6],[4,4.6],[11,2.8]],pt=function(a,b,hh){a*=k;b*=k;return[l+a*cs-b*sn,q+a*sn+b*cs,hh]},hh=5.4*k,m=planken(T,ra,{br:2.6,s:l+60|0,t:2}),de=planken(T,ra,{br:3,s:q+40|0,t:2.6});for(var i=0;i<2;i++){var a=g[i],b=g[i+1];[-1,1].forEach(function(s){viereck(T,[pt(a[0],s*a[1],h),pt(b[0],s*b[1],h),pt(b[0],s*b[1],h+hh),pt(a[0],s*a[1],h+hh)],[[a[0],0],[b[0],0],[b[0],hh],[a[0],hh]],m)});viereck(T,[pt(a[0],-a[1],h+hh),pt(b[0],-b[1],h+hh),pt(b[0],b[1],h+hh),pt(a[0],a[1],h+hh)],[[a[0],0],[b[0],0],[b[0],9],[a[0],9]],auf?function(a,b,n){return b>5.6?-1:de(a,b,n)}:de,.05)}
     [0,2].forEach(function(i){viereck(T,[pt(g[i][0],-g[i][1],h),pt(g[i][0],g[i][1],h),pt(g[i][0],g[i][1],h+hh),pt(g[i][0],-g[i][1],h+hh)],[[0,0],[5,0],[5,hh],[0,hh]],m)});if(auf){T.id=id;viereck(T,[pt(-10,-4,h+hh-1),pt(10,-4,h+hh-1),pt(10,4,h+hh-1),pt(-10,4,h+hh-1)],[[0,0],[1,0],[1,1],[0,1]],function(){return R.schwarz},-.4)}
     stange(T,pt(-6,0,h+hh+.2),pt(8,0,h+hh+.2),.9,R.senf,3.4,1);stange(T,pt(4,-2.6,h+hh+.2),pt(4,2.6,h+hh+.2),.9,R.senf,3.4,1)};
   var K=[R.holz,R.grau,R.teer,R.deck,R.holz,R.lila];[[-24,-5.2],[-24,5.2],[0,-5.2],[0,5.2]].forEach(function(p,i){sarg(p[0],p[1],6.6,1,K[(i+v)%6])});sarg(-20,0,12.2,1,K[(v+4)%6],.06);sarg(4,0,12.2,1,K[(v+1)%6],-.05,true);sarg(-9,0,17.8,.95,K[(v+2)%6],.12);
   mast(T,24,6.5,68,2.3);sarg(-79,0,-1.4,.95,R.deck,.1);stange(T,[-80,-9,3],[-74,9,5],.8,R.holz,3,3);
   stange(T,[-20,-6.6,17],[-20,-6.6,29],.8,R.eisen,3.4,1);stange(T,[-20,-6.6,29],[-20,-2.6,29],.8,R.eisen,3.4,1);tau(T,[-20,-3,28],[-20,0,18],-.4);
   T.id++;haut(T,function(u,v){var w=u*6.283,x=5.4+Math.cos(v*6.283)*1.6;return[50+Math.sin(v*6.283)*.8,Math.cos(w)*x,20+Math.sin(w)*x]},12,4,30,6,function(a,b,n){return ha(a*T.r|0,b*T.r|0,1)<.14?R.rot+3:ton(R.gruen,1.6+ha(a*T.r|0,b*T.r|0,2)*2.4)});
   schild(T,[-76,o.sicht(T)*6,-1+9.5],'LIFEBOAT',R.asche);schild(T,[-6,o.sicht(T)*13.6,2],'RING IF NOT',R.asche)},
  weht:function(T,v,b,p){var e=rahsegel(T,24,62,20,36,segelstoff(5,v,{a:'asche',b:v%2?'lila':'schwarz',m:[2,1,3][v%3],l:2,f:.34}),b,p);tau(T,e[0],[6,-12,11],b?0:4);tau(T,e[1],[6,12,11],b?0:4);tau(T,[24,0,66],[58,0,27],.5+(p?1.2:0));tau(T,[24,0,66],[-57,0,26],1+(p?0:1.6));tau(T,[-58,0,16],[-70,0,3],2);
   T.id++;var g=(p?.9:-.9)*(b>1?1:.4);haut(T,function(u,v){var w=u*6.283;return[-20+Math.cos(w)*(1+v*1.5)+g*v,-2.8+Math.sin(w)*(1+v*1.5),28.6-v*4]},8,1,8,4,glatt(T,R.senf,3),1.6);wimpel(T,-58,0,40,15,R.schwarz,b,p);stange(T,[-58,0,26],[-58,0,40],1,R.holz,1.6);var x=pendel(T,[57,0,30],4,b,p);tonne(T,x[0],x[1],x[2]-3.4,x[2],1.5,glatt(T,R.wachs,2),glatt(T,R.eisen,1))},spitze:[24,0,69],lampe:[57,0,24]}];
BAU.forEach(function(o,i){o.s=i*17+3;o.sicht=function(T){return T.dir===0||T.dir===2?1:-1};o.beide=function(T,f){f(o.sicht(T))}});   // Seite zum Betrachter: +x und −y zeigen Steuerbord, die anderen Backbord
// ── Fertigmachen ── Umriss innen (wo etwas vor etwas anderem steht) und außen, Wellen lecken an der Wasserlinie, Palette, Zuschnitt
var LUT=null;function lut(farbe){if(LUT)return LUT;var L=new Uint32Array(256),de=function(c){var m=/^#(..)(..)(..)$/.exec(c);if(m)return[parseInt(m[1],16),parseInt(m[2],16),parseInt(m[3],16)];m=/(\d+)\D+(\d+)\D+(\d+)/.exec(c);return m?[+m[1],+m[2],+m[3]]:null},pack=function(c){return(255<<24|c[2]<<16|c[1]<<8|c[0])>>>0};
 RN.forEach(function(n,i){RP[n].forEach(function(c,k){L[i*8+k]=pack(n!=='see'&&farbe&&de(farbe(c[0],c[1],c[2]))||c)})});L[250]=pack(farbe&&de(farbe(RAND[0],RAND[1],RAND[2]))||RAND);return LUT=L}
function*fertig(T,farbe,o){o=o||{};var L=lut(farbe),x0=Math.max(1,T.x0-1),y0=Math.max(1,T.y0-1),x1=Math.min(T.w-2,T.x1+1),y1=Math.min(T.h-2,T.y1+1),w=x1-x0+1,h=y1-y0+1;if(w<1||h<1)return null;var c=document.createElement('canvas');c.width=w;c.height=h;var g=c.getContext('2d'),I=g.createImageData(w,h),D=new Uint32Array(I.data.buffer),F=T.F,Z=T.Z,N=T.I,W=T.w,NB=[1,-1,W,-W],tief=T.r<.6?5:2.6;
 for(var y=y0,je=Math.max(1,3500/w|0);y<=y1;y++){if((y-y0)%je===je-1)yield;for(var x=x0;x<=x1;x++){var i=y*W+x,f=F[i],a=250;if(f!==255){a=f;if(!o.weich)for(var k=0;k<4;k++){var j=i+NB[k];if(F[j]!==255&&N[j]&&N[j]!==N[i]&&Z[j]>Z[i]+tief&&!(T.r<.6&&k&1)){a=250;break}}if(o.lecken!=null&&T.Y[i]<1.5&&ha(x/3*(T.r>1?.5:1)|0,o.lecken,y/T.r|0)<.62)a=R.see+(ha(x/2|0,o.lecken,9)<.4?4:1)}
  else{if(o.weich)continue;var da=false,oben=F[i-W]!==255&&T.Y[i-W]<1.6;for(k=0;k<4;k++){j=i+NB[k];if(F[j]!==255&&N[j]&&!(o.lecken!=null&&T.Y[j]<1.6&&NB[k]===-W))da=true}if(!da)continue}
  D[(y-y0)*w+x-x0]=L[a]}}
 g.putImageData(I,0,0);return{c:c,w:w,h:h,ax:T.ox-x0,ay:T.oy-y0}}
// ── Wasser ── Schatten, Bugwelle, Kielwasser in den Farben des Meeres, ohne Umriss. ph 0 bis 3 in Fahrt, 4 liegt still. Dazu bei Ruderschiffen die abgewandten Riemen
function riemen(T,o,s,ph){var sw=[-5,-1,5,1][ph]||0,tief=ph<1||ph===1;for(var i=0;i<o.riemen;i++){var l=-40+i*9.6,a=[l,s*(o.B-1),7.4],b=[l+sw+3,s*(o.B+17),ph===4?4:tief?.3:5];stange(T,a,b,.9,R.deck,2.6);stange(T,[mi(a[0],b[0],.78),mi(a[1],b[1],.78),mi(a[2],b[2],.78)],b,2,R.deck,3)}}
function*wasser(art,dir,g,ph,farbe){var o=BAU[art],r=GR[g],T=topf(r,dir),L2=o.L/2,L=LG[dir],Q=QG[dir],hb=function(l){var u=l/L2;return Math.abs(u)>=1?-1:o.B*o.w(u)*.84},setz=function(i,x,y,f){T.F[i]=f;T.Z[i]=0;if(x<T.x0)T.x0=x;if(x>T.x1)T.x1=x;if(y<T.y0)T.y0=y;if(y>T.y1)T.y1=y};
 yield;for(var y=0,je=Math.max(1,900/T.w|0);y<T.h;y++){if(y%je===0)yield;for(var x=0;x<T.w;x++){var a=(x+.5-T.ox)/r/A_,b=(y+.5-T.oy)/r/A_*2,X=(a+b)/2,Y=(b-a)/2,l=L[0]*X+L[1]*Y,q=Q[0]*X+Q[1]*Y,i=y*T.w+x,aq=Math.abs(q),h=hb(l),px=(x+(ha(y,1,1)*9|0))/Math.max(2,4*r)|0,z=ha(px,y,ph===4?7:Math.floor((l+500)/4)+ph),f=-1;
  // Schatten nach rechts, weg vom Licht
  for(var d=2;d<=11&&f<0;d+=3){var lx=X-.75*d,ly=Y+.35*d,sl=L[0]*lx+L[1]*ly,sq=Q[0]*lx+Q[1]*ly;if(Math.abs(sq)<hb(sl))f=d<8||(x+y&1)?R.see+(z<.25&&d>4?1:0):-2}
  if(h>0&&aq<h+3.4&&aq>h-2&&z<(ph===4?.3:.55))f=R.see+(z<.22?5:4);
  if(ph<4){var k=L2-l,e=hb(L2*.72)+k*.16+1;if(k>-3&&k<L2*1.15&&Math.abs(aq-Math.min(e,o.B+k*.13+1)+(k<16?(16-k)*.34:0))<1.5+(k<14?1.2:0)&&z<.95-k/L2*.62)f=R.see+(z<.5?5:4);
   k=-L2*.93-l;if(k>0&&k<62){var br=o.B*.5+k*.15,v=1-k/62;if(aq<br&&z<.62*v)f=R.see+(z<.3*v?5:z<.45*v?4:3);else if(Math.abs(aq-br-1)<1.3&&z<.9*v)f=R.see+(z<.5?5:4)}}
  if(f>=0)setz(i,x,y,f)}}
 if(o.riemen&&r>.5)riemen(T,o,-o.sicht(T),ph);var B=yield*fertig(T,farbe,{weich:1});if(o.riemen){var V=topf(r,dir);riemen(V,o,o.sicht(V),ph);if(ph<2)for(i=0;i<o.riemen;i++){var p=ort(V,[-37+i*9.6+[-5,-1][ph],o.sicht(V)*(o.B+17),0]);for(var n=0;n<4*r;n++){x=Math.round(p[0]+(ha(i,n,ph)-.5)*7*r);y=Math.round(p[1]+(ha(n,i,ph)-.5)*3*r);i>=0&&setze(V,y*V.w+x,x,y,99,R.see+4+(n&1),1)}}B.vor=yield*fertig(V,farbe,{weich:1})}return B}
// ── Vorrat und Arbeit ── VOR: Schlüssel → Bild (zuletzt benutzte bleiben, höchstens 24 MB), ROH: fertige Rümpfe zum Weitermalen, AUF: was noch zu malen ist
var VOR=new Map(),ROH=new Map(),AUF=[],BYTES=0,GRENZE=24e6,uhr=0,ruf=null,MESS={gemalt:0,scheibe:0,summe:0,scheiben:[]};
function merke(k,b){if(b){VOR.set(k,b);BYTES+=b.w*b.h*4+(b.vor?b.vor.w*b.vor.h*4:0);MESS.gemalt++}while(BYTES>GRENZE&&VOR.size>40){var a=VOR.keys().next().value,x=VOR.get(a);VOR.delete(a);BYTES-=x.w*x.h*4+(x.vor?x.vor.w*x.vor.h*4:0)}}
function nimm(k){var b=VOR.get(k);if(b){VOR.delete(k);VOR.set(k,b)}return b}
function bestelle(k,wichtig,fn){for(var i=0;i<AUF.length;i++)if(AUF[i].k===k){if(wichtig&&!AUF[i].w){var a=AUF.splice(i,1)[0];a.w=1;AUF.unshift(a)}return}if(AUF.length>160)AUF.splice(120);var n={k:k,w:wichtig?1:0,fn:fn};if(wichtig){for(i=0;i<AUF.length&&(AUF[i].w||AUF[i].an);)i++;AUF.splice(i,0,n)}else AUF.push(n);if(!uhr)uhr=setTimeout(scheibe,0)}
function scheibe(){uhr=0;var t0=performance.now(),neu=false;while(AUF.length){var a=AUF[0];a.an=a.an||a.fn();var r=a.an.next();if(r.done){merke(a.k,r.value);AUF.splice(AUF.indexOf(a),1);neu=true}if(performance.now()-t0>1.4)break}var d=performance.now()-t0;MESS.summe+=d;MESS.scheibe=Math.max(MESS.scheibe,d);MESS.scheiben.push(d);if(MESS.scheiben.length>600)MESS.scheiben.shift();if(AUF.length)uhr=setTimeout(scheibe,14);if(neu&&ruf)ruf()}
function*leere(T){var Q=T.Q;T.Q=null;for(var i=0;i<Q.length;i++){Q[i]();if(T.r>1||i%4===3)yield}}
function*maleSchiff(art,v,dir,g,b,p,farbe){var k=art+'.'+v+'.'+dir+'.'+g,o=BAU[art],T=ROH.get(k);if(!T){T=topf(GR[g],dir);yield;T.Q=[];o.fest(T,v,wuerfel(art,v));yield*leere(T);ROH.set(k,T);while(ROH.size>(g===3?3:6))ROH.delete(ROH.keys().next().value)}yield;
 T=kopie(T);yield;T.Q=[];o.weht(T,v,b,p);yield*leere(T);yield;var B=yield*fertig(T,farbe,{lecken:p});var m=ort(T,o.spitze),l=ort(T,o.lampe);B.mast=[Math.round(m[0]-T.ox),Math.round(m[1]-T.oy)];B.lampe=[Math.round(l[0]-T.ox),Math.round(l[1]-T.oy)];return B}
function*maleWasser(art,dir,g,ph,farbe){yield;return yield*wasser(art,dir,g,ph,farbe)}
// ── Wer fährt womit ── nur aus der Reise (kenn) und dem, was ihr Merkmal wirklich sagt: Soldaten (Bit 2), Händler (Art 3), sonst Fahrgast
function art(kenn,m){if(m&4)return 3;var x=ha(kenn,17,5);return(m&3)===3?x<.5?0:x<.75?1:x<.93?4:5:x<.6?2:x<.8?1:5}
function aussehen(kenn){return ha(kenn,3,91)*AUSSEHEN|0}
function groesse(lz){return lz<-2.5?0:lz<-1.5?1:lz<.5?2:3}
// ── Wind ── dieselbe Böe wie Bäume und Wasser (ha, vn und boe aus gk/nah/bild.js); x, y in Punkten von 1× ab dem Anker der Nahansicht, T die Uhr der Karte
var fr=Math.fround;function br(v){return fr(v-Math.floor(v))}
function hs(x,y){var a=br(fr(x*fr(.1031))),b=br(fr(y*fr(.1030))),d=fr(a*fr(b+fr(33.33))+b*fr(a+fr(33.33)));a=fr(a+d);b=fr(b+d);return br(fr(fr(a+b)*a))}
function vn(x,y){x+=311;y+=311;var i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);return mi(mi(hs(i,j),hs(i+1,j),f),mi(hs(i,j+1),hs(i+1,j+1),f),g)}
function boe(x,y,T){return vn(x*.0065-T*.62,y*.009+T*.05)}
var WIND=new Map(),STUFE=[.33,.5,.67];
// Das Tuch folgt der Böe träge (halbe Sekunde) und immer nur eine Stufe je Schritt
// Schnelle Schiffe schneiden sonst zwanzig Böen je Sekunde und das Tuch stünde starr in der Mitte: Wer mehr als 150 Punkte je Sekunde macht, fühlt die Böe an einer Stelle, die langsamer mitgeht
function wind(id,x,y,T,t){var s=WIND.get(id);if(s&&t>s.t){var dx=x-s.lx,dy=y-s.ly,w=Math.hypot(dx,dy),m=.15*(t-s.t);s.lx=x;s.ly=y;if(w>m&&w<9e6){x=s.x+dx/w*m;y=s.y+dy/w*m}s.x=x;s.y=y}else if(s){x=s.x;y=s.y}var g=boe(x,y,T);if(!s){if(WIND.size>300)WIND.clear();WIND.set(id,s={w:g,t:t,x:x,y:y,lx:x,ly:y,b:g<STUFE[0]?0:g<STUFE[1]?1:g<STUFE[2]?2:3,seit:t})}var dt=kl(t-s.t,0,1000);s.t=t;s.w+=(g-s.w)*(1-Math.exp(-dt/450));s.boe=g;
 if(t-s.seit>240||t<s.seit){var auf=s.b<3&&s.w>STUFE[s.b]+.025,ab=s.b>0&&s.w<STUFE[s.b-1]-.025;if(auf||ab){s.b+=auf?1:-1;s.seit=t}}return s.b}
// Doppelt feine Bilder (2× und 4×) sind groß: höchstens acht Schiffe zugleich, jedes weitere nimmt das Bild von 1×
var FEIN=new Map();function feinDarf(k,t){if(FEIN.has(k)){FEIN.set(k,t);return true}if(FEIN.size>7)FEIN.forEach(function(a,b){if(t-a>1500||a>t)FEIN.delete(b)});if(FEIN.size>7)return false;FEIN.set(k,t);return true}
var LETZT=new Map();      // je Schiff die letzte Antwort: Solange Segel, Wasser und Richtung gleich sind, ist nichts zu suchen
// hol(kenn, m, dir, o, farbe) mit o = { lz oder g, x, y, T, t, id, los, still, faehrt } → { schiff, wasser, riemen, mast, lampe, g, art, b } | null (noch nicht gemalt)
function hol(kenn,m,dir,o,farbe){if(typeof document==='undefined')return null;var a=art(kenn,m),v=aussehen(kenn),g=o.g!=null?o.g:groesse(o.lz),still=o.still,b;if(g===3&&!feinDarf(a+'.'+v+'.'+dir,o.t))g=2;b=still?2:o.b!=null?o.b:wind(o.id,o.x,o.y,o.T,o.t);var los=o.los|0,p=still?0:Math.floor(o.t/[640,420,330,190][b]+(los&7)/8)&1,ph=still||!o.faehrt?4:Math.floor(o.t/(a===3?230:170)+(los>>3&7)/8)&3,nr=((((v*4+dir)*4+g)*4+b)*2+p)*5+ph,vor=LETZT.get(o.id);if(vor&&vor.nr===nr)return vor;var V=a+'.'+v+'.'+dir+'.'+g+'.',k=V+b+p,S=nimm(k),kw='w'+a+'.'+dir+'.'+g+'.'+ph,Wa=nimm(kw);
 if(!S){for(var i=1;i<8&&!S;i++){var q=(b*2+p+i)%8;S=nimm(V+(q>>1)+(q&1))}var ohne=!S;if(ohne)for(i=1;i<4&&!S;i++){var g2=(g+4-i)%4;S=(g===3)===(g2===3)?nimm(a+'.'+v+'.'+dir+'.'+g2+'.'+b+p):null}bestelle(k,ohne,function(){return maleSchiff(a,v,dir,g,b,p,farbe)})}
 if(!Wa){for(i=0;i<5&&!Wa;i++)Wa=nimm('w'+a+'.'+dir+'.'+g+'.'+(i+ph)%5);bestelle(kw,!Wa,function(){return maleWasser(a,dir,g,ph,farbe)})}
 var ganz=S&&S===VOR.get(k)&&Wa&&Wa===VOR.get(kw),E=S?{nr:ganz?nr:-1,schiff:S,wasser:Wa||null,riemen:Wa&&Wa.vor||null,mast:S.mast,lampe:S.lampe,g:g,art:a,b:b}:null;if(ganz&&o.id!=null){if(LETZT.size>200)LETZT.clear();LETZT.set(o.id,E)}return E}
// Lichtschein der Laterne bei Nacht (zwei Größen)
var LA={};function schein(r){if(LA[r])return LA[r];var n=r>1?9:5,c=document.createElement('canvas');c.width=c.height=n;var g=c.getContext('2d'),h=n>>1;for(var y=0;y<n;y++)for(var x=0;x<n;x++){var d=Math.abs(x-h)+Math.abs(y-h);if(d>h||d===h&&(x+y&1))continue;g.fillStyle=d<h*.4?'#ffecaa':d<h*.8?'#fac85a':'#c88228';g.fillRect(x,y,1,1)}return LA[r]={c:c,w:n,h:n,ax:h,ay:h}}
var NEU=/[?&]nk13b=1(?!\d)/.test(root.location&&root.location.search||'');
var SCH={bild:bild,W:W,H:H,BIT:1<<15,_zeichne:zeichne,neu:NEU,ARTEN:ARTEN,art:art,aussehen:aussehen,groesse:groesse,boe:boe,wind:wind,hol:hol,schein:schein,beiFertig:function(f){ruf=f},werte:function(){return{bilder:VOR.size,mb:BYTES/1e6,roh:ROH.size,offen:AUF.length,mess:MESS}},_male:function(g){for(var r;!(r=g.next()).done;);return r.value},_schiff:maleSchiff,_direkt:function(a,v,d,g,b,p,f){var T=topf(GR[g],d);BAU[a].fest(T,v,wuerfel(a,v));BAU[a].weht(T,v,b,p);return SCH._male(fertig(T,f,{lecken:p}))},_wasser:function(a,d,g,p,f){return SCH._male(wasser(a,d,g,p,f))},GR:GR};
if(typeof module!=='undefined'&&module.exports)module.exports=SCH;else root.AT3SCHIFF=SCH;
})(typeof self!=='undefined'?self:this);
