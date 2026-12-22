// WAS DIE DATEI TUT: Baupläne und Zeichner der fünf Karren (Old Faithful, Haustür, Ludus & Son, Rennwagen, Leichenkarren; MARKT_FAHRPLAN.md MV5), self.AT3KARRENBAU. Es gibt sie nur hier: Der Karrenplatz
// (ludus/karrenplatz.js) malt damit in Feldgröße, das Aufladen nach dem Raub (raubladen.js, RZ6) denselben Karren groß und fein. Braucht nichts von draußen, nur eine Leinwand.
//   malKarren(nr, Richtung, Stütze[, q]) → {h: hintere Lage, v: vordere Lage, ox, oy, w, hh}: Nullpunkt = Achse auf dem Boden. q = Bildpunkte je Karrenpunkt: 1 (oder nichts) wie auf dem Karrenplatz,
//   größer = in dieser Auflösung neu gerechnet, mit feinerer Maserung und Körnung; ox, oy, w, hh dann in Bildpunkten. baue(…) ist dasselbe in Häppchen: {schritt(ms) → fertig, bild}.
//   radMalen(Leinwand, Richtung, Drehung, Art, fern, Radius[, q]) (RG × RG Karrenpunkte, mit q nur von der Seite) · baumel(nr[, q]) was hinten hängt (16 × 20)
(function(root){
'use strict';
var D=root.document,TAU=Math.PI*2,K=.55,L=86,O='#24170c';      // K: Tiefe im Bild, L: Achse bis Querholz
function hs(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function ih(x,y){var n=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263))|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296}
function rgb(h){return[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
function leinwand(w,h){if(!D)return new OffscreenCanvas(w,h);var c=D.createElement('canvas');c.width=w;c.height=h;return c}

// ── Schrift auf den Brettern: 3 × 5 Punkte wie markt.js, nur die Zeichen, die auf Karren stehen ──
var ZS={A:'010 101 111 101 101',C:'011 100 100 100 011',D:'110 101 101 101 110',E:'111 100 110 100 111',F:'111 100 110 100 100',G:'011 100 101 101 011',H:'101 101 111 101 101',I:'1 1 1 1 1',K:'101 101 110 101 101',L:'100 100 100 100 111',M:'10001 11011 10101 10001 10001',N:'1001 1101 1011 1001 1001',O:'010 101 101 101 010',
 P:'110 101 110 100 100',R:'110 101 110 101 101',S:'011 100 010 001 110',T:'111 010 010 010 010',U:'101 101 101 101 111',V:'101 101 101 101 010',W:'10001 10001 10101 11011 10001',Y:'101 101 010 010 010','&':'010 101 010 101 011',' ':'00 00 00 00 00'},MASKE={};
function maske(s){if(MASKE[s])return MASKE[s];var w=-1,i,r,k,x=0;for(i=0;i<s.length;i++)w+=ZS[s[i]].split(' ')[0].length+1;var a=new Uint8Array(w*5);for(i=0;i<s.length;i++){var Z=ZS[s[i]].split(' ');for(r=0;r<5;r++)for(k=0;k<Z[r].length;k++)a[r*w+x+k]=+Z[r][k];x+=Z[0].length+1}return MASKE[s]={w:w,a:a}}

// ── Karren aus Kästen: [längs0, längs1, quer0, quer1, hoch0, hoch1], rechts ist vorn, quer + ist beim Blick nach rechts dem Betrachter zugewandt ──
function ka(a0,a1,b0,b1,c0,c1,farbe,o){return Object.assign({a0:a0,a1:a1,b0:b0,b1:b1,c0:c0,c1:c1,f:rgb(farbe),s:a0*3+b0*7+c0},o||{})}
// Was jeder hat: Achse, Boden, Deichsel mit Querholz und Seilwicklung. seite: Lage 'h' hinten, 'v' vorn, sonst nach der Wand, in der es steckt
function gestell(h,o){o=o||{};return[ka(-3,3,-15,15,15,20,'#4d361f',{l:'h'}),ka(-46,46,-13,13,21,25,h,{l:'h',dielen:1}),ka(46,86,-2,2,20,24,h,{d:1}),ka(40,50,-5,5,19,23,'#5d4028',{d:1}),ka(L-2,L+2,-19,19,19,23,o.quer||'#6b4a2c',{d:1}),ka(L-3,L+3,-4,4,18,24,'#b99a5e',{d:1,seil:1}),
 ka(L-3,L+3,-19,-16,18,24,'#7a5a34',{d:1}),ka(L-3,L+3,16,19,18,24,'#7a5a34',{d:1})]}
function pf(a,b,c0,c1,f){return ka(a-2,a+2,b>0?13:-16,b>0?16:-13,c0,c1,f,{w:b>0?'b+':'b-',eisen:1})}
var HOLZB=['#6b4a2c','#7d5834','#8c6740','#5d4028'];
var BAU=[
 // 1 Old Faithful: grau, Leitersprossen, eine Latte fehlt, dafür Seil; links ein Scheibenrad
 {rad:[0,3],r:17,teile:gestell('#85755c').concat([ka(-46,46,12,14,26,30,'#8f7f64',{w:'b+'}),ka(-46,8,12,14,37,41,'#7d6e55',{w:'b+'}),ka(8,24,13,14,36,38,'#b99a5e',{w:'b+',seil:1}),ka(-46,46,-14,-12,26,30,'#8f7f64',{w:'b-'}),ka(-46,46,-14,-12,37,41,'#857558',{w:'b-'}),
   ka(-32,16,14,15.6,29,37,'#a89468',{w:'b+',t:'OLD FAITHFUL',tf:'#33261a'}),ka(-20,28,-15.6,-14,29,37,'#a89468',{w:'b-',t:'FIVE KINGS AGO',tf:'#33261a'}),ka(-46,-44,-12,12,25,37,'#7d6e55',{w:'a-'}),ka(44,46,-12,12,25,41,'#857558',{w:'a+'})],[-43,-15,12,42].map(function(a){return pf(a,1,22,45,'#6f614a')}),[-43,-15,12,42].map(function(a){return pf(a,-1,22,44,'#6f614a')}))},
 // 2 Die Haustür: rechts eine blaue Tür mit Klopfer und Beschlägen, links ein Fensterladen; ein Rad ist ein Schild
 {rad:[2,0],r:17,teile:gestell('#7d5834').concat([ka(-46,46,12,14,25,45,'#4c7284',{w:'b+',senk:1,t:'KNOCK FIRST',tf:'#e8dfc0'}),ka(-46,-26,14,15.4,28,31,'#34312d',{w:'b+',eisen:1}),ka(-46,-26,14,15.4,40,43,'#34312d',{w:'b+',eisen:1}),ka(33,37,14,17,32,38,'#c99a30',{w:'b+',eisen:1}),
   ka(-46,46,-14,-12,25,45,'#5e7a46',{w:'b-',lamelle:1,t:'SHUT',tf:'#efe6c8'}),ka(-46,-44,-12,12,25,40,'#8c6740',{w:'a-'}),ka(44,46,-12,12,25,43,'#7a5632',{w:'a+'}),ka(-48,-45,-14,14,44,47,'#5d4028',{w:'a-'})])},
 // 3 Ludus & Son: das Musterstück aus MV0, eine Speiche ist ein Schwert
 {rad:[1,0],r:17,teile:gestell('#7d5834').concat([ka(-46,46,12,14,25,43,'#8c6740',{w:'b+',t:'LUDUS & SON CARTS',tf:'#f6e6b6',strich:1}),ka(-46,46,-14,-12,25,43,'#7f5c38',{w:'b-',t:'PLEASE OVERTAKE',tf:'#f6e6b6'}),ka(-46,-44,-12,12,25,38,'#7a5632',{w:'a-'}),ka(44,46,-12,12,25,41,'#7a5632',{w:'a+'})],
   [-42,-15,13,41].map(function(a,i){return pf(a,1,21,46-(i&1),'#6b4a2c')}),[-42,-15,13,41].map(function(a){return pf(a,-1,21,45,'#6b4a2c')}))},
 // 4 Der Rennwagen: rot und gold, hohe Brüstung, große Vergangenheit
 {rad:[4,4],r:17,teile:gestell('#6b3a2a',{quer:'#8a6a2c'}).concat([ka(-46,46,12,14,25,40,'#9c3226',{w:'b+',t:'FORMER WINNER',tf:'#f4d66e'}),ka(-46,46,12,15,40,43,'#c99a30',{w:'b+',eisen:1}),ka(-46,46,-14,-12,25,40,'#8c2c22',{w:'b-',t:'SECOND IS FINE',tf:'#f4d66e'}),ka(-46,46,-15,-12,40,43,'#c99a30',{w:'b-',eisen:1}),
   ka(42,46,-14,14,25,55,'#9c3226',{w:'a+',stern:1}),ka(41,47,-15,15,54,58,'#c99a30',{w:'a+',eisen:1}),ka(30,42,12,14,43,50,'#9c3226',{w:'b+'}),ka(30,42,-14,-12,43,50,'#8c2c22',{w:'b-'}),ka(-46,-44,-12,12,25,32,'#7a2a20',{w:'a-'})])},
 // 5 Der Leichenkarren: schwarz, vier Pfosten mit Fransen. Früher nur Hinfahrten
 {rad:[0,0],r:17,dunkel:1,teile:gestell('#4a4346').concat([ka(-46,46,12,14,25,44,'#40383e',{w:'b+',t:'ONE WAY & RETURN',tf:'#d9cfae',strich2:1}),ka(-46,46,-14,-12,25,44,'#3a3338',{w:'b-',t:'REST IN TRANSIT',tf:'#d9cfae'}),ka(-46,-44,-12,12,25,38,'#40383e',{w:'a-'}),ka(44,46,-12,12,25,42,'#40383e',{w:'a+'}),
   ka(-46,46,12.5,14,62,66,'#5a4a5e',{w:'b+'}),ka(-46,46,12.5,13.5,55,62,'#7a3a5c',{w:'b+',franse:1}),ka(-46,46,-14,-12.5,62,66,'#5a4a5e',{w:'b-'}),ka(-46,46,-13.5,-12.5,56,62,'#6a3250',{w:'b-',franse:1})],[-44,44].map(function(a){return ka(a-2,a+2,12,16,22,70,'#57494f',{w:'b+',eisen:1})}),[-44,44].map(function(a){return ka(a-2,a+2,-16,-12,22,70,'#57494f',{w:'b-',eisen:1})}))}];
var STUETZE=ka(60,64,-2,2,0,20,'#6b4a2c',{d:1});
// Nur groß gemalt: feine Fasern längs, Poren und kleine Kerben, dieselben Bretter an denselben Stellen
function fein(T,u,v,fl){if(T.seil)return .9+.2*ih(u*3,v*3+T.s*7);if(T.eisen){var r=ih(u*2+T.s,v*2);return r>.93?.72:.93+.14*ih(u*3,v*3)}var q=T.senk&&fl!=='o',a=((q?u:v)*2.6)|0,l=q?v:u,s=hs(T.s*1.3+a*3.7+((l/13+hs(a+T.s)*7)|0)*5.3),p=ih(u*2.4+T.s,v*2.4);return(.9+.19*s)*(s>.9?.8:1)*(p>.955?.76:p<.03?1.12:1)}
// Farbe eines Punkts auf einer Fläche: u längs, v von oben, w und h Maße der Fläche. null = Loch
function textur(T,fl,u,v,w,h,aus,aussen,fe){var li=1,f=T.f,g=0,b=0,r=0,iu=u|0,iv=v|0,reihe,z;
 if(T.franse){if(v>h-3+hs(iu)*2.5||((iu>>1)%3===2&&v>2))return false;li=v<1?1.25:.85+.3*hs(iu*3)}
 else if(T.seil){li=((iu+iv)&3)<2?1.12:.7}
 else if(T.eisen){li=(u<1||v<1)?1.3:(v>h-1.2||u>w-1.2)?.65:.95+.15*hs(T.s+iu*5+iv)}
 else{var dick=T.senk?11:T.lamelle?3:6,q=T.senk&&fl!=='o',p=q?u:v,len=q?h:w;reihe=p/dick|0;z=p-reihe*dick;var zu=q?v:u;li=.94+.13*hs(T.s+reihe*7.3);
  if(z<1)li*=1.2;else if(z>dick-1.1)li*=.62;else{var m=hs(T.s+reihe*13+(z|0)*3.7);if(m>.42){var a0=hs(T.s+(z|0)+reihe*5)*len*.6;if(zu>a0&&zu<a0+len*(.2+.4*m))li*=m>.8?1.1:.87}if(len>24&&(z|0)===(dick>>1)&&((zu|0)===2||(zu|0)===(len|0)-3)){aus[0]=34;aus[1]=28;aus[2]=24;return true}}
  if(ih(iu+T.s,iv*3+reihe)>.94)li*=.86;if(T.b0!==T.b1&&fl==='s'&&v>h-5&&hs(iu*1.7+T.s)>.55)li*=.82}      // Spritzwasser am unteren Rand
 if(fe&&!T.franse)li*=fein(T,u,v,fl);
 r=f[0]*li;g=f[1]*li;b=f[2]*li;
 if(T.t&&fl==='s'&&aussen){var K1=maske(T.t),tx=iu-Math.round((w-K1.w)/2),ty=iv-(h>14?3:Math.floor((h-5)/2));if(tx>=0&&tx<K1.w&&ty>=0&&ty<5&&K1.a[ty*K1.w+tx]){var c=T.tr||(T.tr=rgb(T.tf));r=c[0];g=c[1];b=c[2]}else if(tx>=0&&tx<K1.w&&ty>0&&ty<6&&tx>0&&K1.a[(ty-1)*K1.w+tx-1]){r*=.6;g*=.6;b*=.6}
  if(T.strich&&ty===2&&tx>28&&tx<46||T.strich2&&ty===2&&tx<28){r=200;g=64;b=46}}
 if(T.stern&&fl==='e'&&aussen){var sx=u-w/2+.5,sy=v-11;if(Math.abs(sx)+Math.abs(sy)<6){r=232;g=190;b=84}if(Math.abs(sx)<2&&Math.abs(sy)<2){r=140;g=60;b=30}}
 aus[0]=r;aus[1]=g;aus[2]=b;return true}
// Einen Karren in Richtung h (Bogen) malen → {h: hintere Lage, v: vordere Lage, ox, oy}: Nullpunkt = Achse auf dem Boden
function malKarren(nr,h,stuetze,q){var B=baue(nr,h,stuetze,q);while(!B.schritt(1e9));return B.bild}
function baue(nr,h,stuetze,q){q=q||1;var A=BAU[nr-1].teile.concat(stuetze?[STUETZE]:[]),co=Math.cos(h),si=Math.sin(h),x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,j,aus=[0,0,0],fe=q>1.4,o=fe?Math.max(1,Math.round(q*.5)):1,AUF=[],zeit=root.performance||Date;
 A.forEach(function(T){for(j=0;j<8;j++){var a=j&1?T.a1:T.a0,b=j&2?T.b1:T.b0,c=j&4?T.c1:T.c0,X=(a*co-b*si)*q,Y=((a*si+b*co)*K-c)*q;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y)}});
 x0=Math.floor(x0)-o-1;y0=Math.floor(y0)-o-1;var w=Math.ceil(x1)+o+1-x0,hh=Math.ceil(y1)+o+1-y0,LG=[0,1].map(function(){return{z:new Float32Array(w*hh).fill(-1e9),c:new Uint8Array(w*hh*3),t:new Uint8Array(w*hh)}});
 function flaeche(G,T,nr2,o,u,v,lu,lv,fl,li,sp,aussen){      // o Ecke, u und v Kanten (Feld: längs, quer, hoch), lu und lv Längen
  var P=function(e){return[(e[0]*co-e[1]*si)*q,((e[0]*si+e[1]*co)*K-e[2])*q,e[0]*si+e[1]*co]},p=P(o),pu=P(u),pv=P(v),det=pu[0]*pv[1]-pu[1]*pv[0];if(Math.abs(det)<.35*q*q)return;
  var ax=[p[0],p[0]+pu[0],p[0]+pv[0],p[0]+pu[0]+pv[0]],ay=[p[1],p[1]+pu[1],p[1]+pv[1],p[1]+pu[1]+pv[1]],X0=Math.floor(Math.min.apply(null,ax)),X1=Math.ceil(Math.max.apply(null,ax)),Y0=Math.floor(Math.min.apply(null,ay)),Y1=Math.ceil(Math.max.apply(null,ay));
  for(var y=Y0;y<=Y1;y++)for(var x=X0;x<=X1;x++){var dx=x+.5-p[0],dy=y+.5-p[1],s=(dx*pv[1]-dy*pv[0])/det,t=(pu[0]*dy-pu[1]*dx)/det;if(s<0||s>=1||t<0||t>=1)continue;var Z=p[2]+pu[2]*s+pv[2]*t,k=(y-y0)*w+x-x0;if(Z<=G.z[k])continue;
   if(!textur(T,fl,(sp?1-s:s)*lu,t*lv,lu,lv,aus,aussen,fe))continue;G.z[k]=Z;G.t[k]=nr2;G.c[k*3]=Math.min(255,aus[0]*li);G.c[k*3+1]=Math.min(255,aus[1]*li);G.c[k*3+2]=Math.min(255,aus[2]*li)}}
 A.forEach(function(T,n){var vorn=T.l==='h'?0:T.d?(si>-.08?1:0):T.w==='b+'?(co>.02?1:0):T.w==='b-'?(co<-.02?1:0):T.w==='a+'?(si>.02?1:0):T.w==='a-'?(si<-.02?1:0):0,G=LG[vorn],a=T.a1-T.a0,b=T.b1-T.b0,c=T.c1-T.c0,id=n+1;
  AUF.push(function(){flaeche(G,T,id,[T.a0,T.b0,T.c1],[a,0,0],[0,b,0],a,b,'o',1.14,false)});
  AUF.push(function(){if(co>.02)flaeche(G,T,id,[T.a0,T.b1,T.c1],[a,0,0],[0,0,-c],a,c,'s',.98+.06*si,false,T.w!=='b-');if(co<-.02)flaeche(G,T,id,[T.a0,T.b0,T.c1],[a,0,0],[0,0,-c],a,c,'s',.98-.06*si,true,T.w!=='b+');
  if(si>.02)flaeche(G,T,id,[T.a1,T.b0,T.c1],[0,b,0],[0,0,-c],b,c,'e',.84-.08*co,co<0,T.w!=='a-');if(si<-.02)flaeche(G,T,id,[T.a0,T.b0,T.c1],[0,b,0],[0,0,-c],b,c,'e',.84+.08*co,co<0,T.w!=='a+')})});
 var E={fertig:false,bild:{ox:x0,oy:y0,w:w,hh:hh},schritt:function(ms){var t0=zeit.now();while(AUF.length){AUF.shift()();if(zeit.now()-t0>=ms)break}E.fertig=!AUF.length;return E.fertig}};bild(LG[1],'v');bild(LG[0],'h');return E;
 // Umriss (o Bildpunkte breit) und dunkle Kanten, wo ein Teil vor einem anderen liegt
 function bild(G,wo){var c2=leinwand(w,hh),g=c2.getContext('2d'),id=null,ST=fe?32:hh;E.bild[wo]=c2;
  for(var a=0;a<hh;a+=ST)(function(ya,ye){AUF.push(function(){if(!id)id=g.createImageData(w,hh);zeilen(G,id.data,ya,ye);if(ye===hh){g.putImageData(id,0,0);id=G.z=G.c=G.t=null}})})(a,Math.min(hh,a+ST))}
 function zeilen(G,d,ya,ye){for(var y=ya;y<ye;y++)for(var x=0;x<w;x++){var k=y*w+x,e=k*4,i,z;
   if(G.t[k]){var f=1;for(i=1;i<=o&&f===1;i++)if(x>=i&&G.t[k-i]&&G.t[k-i]!==G.t[k]&&G.z[k-i]>G.z[k]+3||y>=i&&G.t[k-i*w]&&G.t[k-i*w]!==G.t[k]&&G.z[k-i*w]>G.z[k]+3)f=.55;if(f===1)for(i=1;i<=o;i++)if(x<w-i&&G.t[k+i]&&G.t[k+i]!==G.t[k]&&G.z[k+i]>G.z[k]+3){f=.68;break}d[e]=G.c[k*3]*f;d[e+1]=G.c[k*3+1]*f;d[e+2]=G.c[k*3+2]*f;d[e+3]=255}
   else{z=false;for(i=1;i<=o&&!z;i++){z=!!(x>=i&&G.t[k-i]||x<w-i&&G.t[k+i]||y>=i&&G.t[k-i*w]||y<hh-i&&G.t[k+i*w]);if(!z&&i<o){var m=o-i;z=!!(x>=i&&y>=m&&G.t[k-i-m*w]||x<w-i&&y>=m&&G.t[k+i-m*w]||x>=i&&y<hh-m&&G.t[k-i+m*w]||x<w-i&&y<hh-m&&G.t[k+i+m*w])}}if(z){d[e]=36;d[e+1]=23;d[e+2]=12;d[e+3]=255}}}}}
// ── Räder: je Bild aus Richtung und Drehung, Punkt für Punkt zurückgerechnet (44 × 44) ──
var RG=46,rohR=null;
function radMalen(c,h,dreh,art,fern,r,q){if(q&&q!==1){radGross(c,dreh,art,fern,r,q);return}var g=c.getContext('2d');if(!rohR)rohR=g.createImageData(RG,RG);var d=rohR.data,co=Math.cos(h),si=Math.sin(h),m=RG/2,x,y,o;d.fill(0);
 var li0=fern?.62:1,flach=Math.abs(co)<.13;
 function P(x,y,r0,g0,b0){o=(y*RG+x)*4;d[o]=r0*li0;d[o+1]=g0*li0;d[o+2]=b0*li0;d[o+3]=255}
 if(flach){for(y=-r;y<=r;y++){var t=(Math.asin(y/r)+dreh*(si>0?1:-1))/TAU*40,k2=((t%5)+5)%5,w=Math.abs(y)>r-2?1:2;for(x=-w-1;x<=w+1;x++){var ra=Math.abs(x)>w;P(m+x|0,m+y|0,ra?36:k2<1?58:92-(y+r),ra?23:k2<1?50:84-(y+r),ra?12:k2<1?44:76-(y+r))}}}
 else for(var lg=3;lg>=0;lg--){var off=(si*(co>0?1:-1))*lg*-1.1*Math.sign(co||1);      // Dicke: versetzte Scheiben, vorn die Schauseite
  if(lg&&Math.abs(si)<.12)continue;
  for(y=0;y<RG;y++)for(x=0;x<RG;x++){var a=(x+.5-m-off)/co,cc=(y+.5-m)-a*si*K,q=Math.sqrt(a*a+cc*cc);if(q>r+1.2)continue;if(lg){if(q>r-4&&q<=r+.6)P(x,y,62,54,46);else if(q>r-5&&q<=r+1.2&&!d[(y*RG+x)*4+3])P(x,y,36,23,12);continue}
   speiche(P,x,y,a,cc,q,dreh,art,r)}}
 g.putImageData(rohR,0,0)}
// Ein Punkt des Rads: a, cc = Lage in der Radebene, q = Abstand von der Nabe
function speiche(P,x,y,a,cc,q,dreh,art,r){var w2=Math.atan2(cc,a)-dreh,s8=((w2/TAU*8)%8+8)%8,n=Math.round(s8)%8,ab=Math.abs(s8-Math.round(s8))/8*TAU*q,l2=.82+.3*Math.max(0,(-a*.5-cc*.8)/(q||1));
   if(art===2){if(q>r){P(x,y,36,23,12);return}if(q>r-3)P(x,y,150*l2,118*l2,58*l2);else if(q<5)P(x,y,q<4?206*l2:60,q<4?170*l2:44,q<4?84*l2:20);else{var st=((s8/2|0)+(q>10?1:0))&1;P(x,y,(st?158:214)*l2,(st?52:190)*l2,(st?42:142)*l2)}return}      // Rundschild
   if(art===3){if(q>r){P(x,y,36,23,12);return}if(q>r-2.2){P(x,y,92*l2,86*l2,78*l2);return}var cu=Math.cos(w2)*q,fu=((cu+40)%8);if(q<4.2)P(x,y,q<3?150:40,q<3?112:28,q<3?70:16);else if(fu<1)P(x,y,70,56,40);else{var f3=(.85+.12*hs((cu+40)/8|0))*l2;P(x,y,150*f3,130*f3,98*f3)}return}      // Scheibenrad
   var duenn=art===4,rf=duenn?2.4:4.4;if(q>r)P(x,y,36,23,12);else if(q>r-1.8){var na=((s8+.45)%1)<.12;if(duenn)P(x,y,214*l2,168*l2,70*l2);else P(x,y,(na?154:88)*l2,(na?106:83)*l2,(na?60:76)*l2)}else if(q>r-rf+.2)P(x,y,duenn?120:134*l2,duenn?52:96*l2,duenn?34:58*l2);else if(q>r-rf-.7)P(x,y,36,23,12);
   else if(q<4.4)P(x,y,q<1.4?63:q<3.3?146:36,q<1.4?59:q<3.3?108:23,q<1.4?54:q<3.3?68:12);
   else if(art===1&&n===2){if(ab<1.2)P(x,y,223,231,227);else if(ab<2.3)P(x,y,q<9?224:23,q<9?176:28,q<9?64:31)}      // die fremde Speiche: ein Gladius
   else if(ab<(duenn?.8:1.15))P(x,y,n===5?192:duenn?176:140,n===5?154:duenn?84:101,n===5?98:duenn?50:62);else if(ab<(duenn?1.5:2.1))P(x,y,36,23,12)}
// Groß und fein, nur genau von der Seite: Bild RG·q im Quadrat, Mitte in der Mitte
function radGross(c,dreh,art,fern,r,q){var n=Math.ceil(RG*q),g,I,d,x,y,m=RG/2,li=fern?.62:1,f=1;c.width=c.height=n;g=c.getContext('2d');I=g.createImageData(n,n);d=I.data;
 function P(x,y,r0,g0,b0){var o=(y*n+x)*4;d[o]=Math.min(255,r0*li*f);d[o+1]=Math.min(255,g0*li*f);d[o+2]=Math.min(255,b0*li*f);d[o+3]=255}
 for(y=0;y<n;y++)for(x=0;x<n;x++){var a=(x+.5)/q-m,cc=(y+.5)/q-m,e=Math.sqrt(a*a+cc*cc);if(e>r+1)continue;var w=Math.atan2(cc,a)-dreh,s=Math.round(w/TAU*8),l=Math.cos(w-s*TAU/8)*e,z=Math.sin(w-s*TAU/8)*e;      // Fasern: am Kranz im Kreis, sonst längs der Speiche
  f=e>r-4.6?.92+.16*hs(((r-e)*2.4|0)*3.1+((w*5+40)|0)*7.7):.9+.2*hs(((z*2.6+60)|0)*1.7+((l/5)|0)*4.1+s*9);if(ih(x*.8,y*.8)>.96)f*=.8;speiche(P,x,y,a,cc,e,dreh,art,r)}
 g.putImageData(I,0,0)}

// Was hinten baumelt: Laterne, Stiefel, Zettel, Siegerkranz, Glocke
function R(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))}
function schrift(g,s,x,y,f){var M=maske(s),i;x=Math.round(x-M.w/2);g.fillStyle=f;for(i=0;i<M.w*5;i++)if(M.a[i])g.fillRect(x+i%M.w,y+(i/M.w|0),1,1)}
function baumel(n,q){q=q||1;var c=leinwand(Math.ceil(16*q),Math.ceil(20*q)),g=c.getContext('2d');g.scale(q,q);R(g,7,0,1,5,'#3a3026');if(n===1){R(g,4,5,8,10,'#221e19');R(g,5,7,6,6,'#f0bf52');R(g,7,8,2,4,'#fff3b8');R(g,5,4,6,2,'#4a443a')}else if(n===2){R(g,5,5,5,9,O);R(g,6,5,3,8,'#7a4a28');R(g,5,12,9,4,O);R(g,6,12,7,3,'#8f5a32');R(g,6,15,8,1,'#3a2412');R(g,6,7,3,1,'#c9a56e')}
 else if(n===3){R(g,1,5,14,9,'#3a2a18');R(g,2,6,12,7,'#e9dcb6');schrift(g,'LATE',8,7,'#8a2418');R(g,7,4,2,2,'#8a2a1e')}else if(n===4){for(var a=0;a<14;a++){var w=a/14*TAU;R(g,7+Math.cos(w)*5,10+Math.sin(w)*5,3,2,a&1?'#5f7a3a':'#8fa85a')}R(g,6,15,4,3,'#9c3226')}else{R(g,4,6,8,8,O);R(g,5,6,6,7,'#b08a3c');R(g,5,6,2,7,'#e0c070');R(g,3,12,10,2,'#8a6a2c');R(g,7,14,2,3,'#4a443a')}return c}
root.AT3KARRENBAU={BAU:BAU,K:K,L:L,RG:RG,malKarren:malKarren,baue:baue,radMalen:radMalen,baumel:baumel};
})(typeof self!=='undefined'?self:this);
