// WAS DIE DATEI TUT: KD4a: baut alles Feste der 3D-Fighting-Pit EINMAL auf einem eigenen Kern: echte Formen (Bretter, Stämme, Kugeln, Flächen) mit Licht von links oben, jeder Bildpunkt ist ein gemalter Ton aus einer Farbreihe und kennt seine Nähe zum Betrachter.
// AR_BAU() → {b,h,M Stoff,G Ton,F Merkmal (1 Boden nimmt Schatten, 2 liegt schon im Schatten, 4 Sand),Z Nähe 16 Bit,HO Höhen des Sands,GR Grundton,TON Farbreihen,TEILE bewegte Stücke}. Idee, Farben und Witze aus dist/at3/kampfplatz/pit.js, dort nichts geändert.
(function(W){'use strict';
const A=W.ARENA,{SH,CH,BODEN,OBEN,HOCH,ZB,ZV,halb,B,H,X0,Y0,h:hs}=A,cl=(v,a,b)=>v<a?a:v>b?b:v;
// ── Farbreihen ── hell → dunkel, 8 Töne. Ton 2 bis 3 ist der Grund
const F=(s,t)=>s.split(' ').map(c=>'#'+c);
const TON={leer:F('17110c 17110c 17110c 17110c 17110c 17110c 17110c 17110c'),umriss:F('33372b 33372b 33372b 33372b 33372b 33372b 33372b 33372b'),
 erde:F('c39c6b b18a5b a0794e 8c6843 765639 604530 4a3527 38281e'),mehl:F('e6c88b d8b677 c6a166 b08c57 97764a 7b5f3d 5f4931 453526'),fleck:F('9a6c4d 895b41 794d38 6a4231 593629 482b22 38211b 2a1915'),
 blut:F('d8402c bf2a20 a31f1b 891817 701314 580f11 420c0e 300a0b'),nass:F('9fb2b0 7c9295 5f757c 4b5f69 3d4d57 323e47 283138 1f262b'),
 holz:F('d6ab6f c09057 a87845 8f6238 754d2d 5c3b24 442a1b 301d14'),grau:F('c3b89f ab9f86 938670 7b6f5b 645949 4f4539 3b332b 2a241f'),rinde:F('b18f64 987751 806142 6b4e36 573e2b 443022 32231a 231913'),rot:F('cd8a5e b87148 9f5938 86462d 6d3725 552a1e 3f1f18 2c1612'),
 stein:F('d9d2c0 c1b9a8 a59d8e 898175 6e685f 56514b 403c38 2c2a28'),eisen:F('d5dad3 aeb7b6 8b9698 6d787d 545e64 40484e 2f353a 212529'),knochen:F('f6ecd0 e6d8b4 d0be96 b5a07a 948060 726147 524533 382f24'),
 ton:F('e09b6a cb8150 b2683d 965231 7b4129 613222 48251b 321a14'),seil:F('dcc08a c5a56d ab8a55 8f7043 735835 5a442a 433220 2f2318'),papier:F('fbf2d6 efe2bd dccb9f c0ac80 9d8a65 78694d 564b38 393228'),
 gras:F('a3a858 87914a 6e7c3f 596834 47542b 374323 29331c 1c2415'),nadel:F('6f9a62 568354 416c48 31573d 264532 1d3528 15271e 0f1c16'),stroh:F('f0cd72 dcb255 c39743 a67c36 86622c 674a24 4a351c 322415'),
 rotstoff:F('e2604a c8412f a92c23 8b201c 6e1918 541415 3d1010 2a0b0c'),weiss:F('f4ead0 dfd2b2 c4b592 a49575 83765c 645945 484033 302b23'),blau:F('6fa6c2 5189ab 3e6f93 315a7b 284964 203a4f 192c3b 12202b'),lila:F('a782b4 8c669c 735183 5e416c 4b3456 3a2943 2a1f31 1d1623'),oliv:F('b9ac62 9f9250 867a42 6e6337 584f2d 443d24 322d1c 221f14'),tuerkis:F('7dbcb0 5da396 468a7f 387268 2d5c54 244840 1b352f 132522'),
 rost:F('d99a5a c07a42 a36033 854b2a 693a23 502c1d 3a2017 281611'),tafel:F('5a6460 48514e 3b4341 313836 282e2c 202523 191d1c 121514'),kreide:F('f0f0e4 dcdccf c0c1b4 9fa196 7d7f77 5d5f59 40423e 2a2b29')};
const NAME=Object.keys(TON),S=Object.fromEntries(NAME.map((n,i)=>[n,i]));
// ── Bild ──
let M,G,FL,T,O,GRU,ob=1,gr=1,HO,GR;
const neu=()=>{const n=B*H;M=new Uint8Array(n);G=new Uint8Array(n);FL=new Uint8Array(n);T=new Float32Array(n).fill(-1e9);O=new Uint16Array(n);GRU=new Uint16Array(n);ob=gr=1};
const ding=()=>{gr++;ob++},teil=()=>{ob++};
const setz=(x,y,t,m,g,f=0)=>{if(x<0||y<0||x>=B||y>=H)return;const i=y*B+x;if(t<=T[i])return;T[i]=t;M[i]=m;G[i]=g<0?0:g>7?7:g;FL[i]=f;O[i]=ob;GRU[i]=gr};
// weiches Rauschen
const rau=(x,y,k)=>{const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,p=u*u*(3-2*u),q=v*v*(3-2*v),r=(i,j)=>hs(a+i+k*131,b+j+k*57);return(r(0,0)*(1-p)+r(1,0)*p)*(1-q)+(r(0,1)*(1-p)+r(1,1)*p)*q};
// ── Licht ── dieselbe Richtung wie LICHT in chip.js
const L=(()=>{const v=[-.62,-.52,.59],l=Math.hypot(...v);return v.map(a=>a/l)})();
const sicht=v=>[v[0],v[1]*CH+v[2]*SH,v[2]*CH-v[1]*SH],pkt=p=>{const q=sicht(p);return[q[0]-X0,q[1]-Y0,q[2]]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],add=(a,b,f=1)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f],sub=(a,b)=>add(a,b,-1),mal=(a,f)=>a.map(v=>v*f),kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),norm=a=>mal(a,1/(len(a)||1));
const stufe=n=>{const l=dot(n,L);return l>.7?1:l>.42?2:l>.12?3:l>-.2?4:5};// n im Blick
// ── Formen ── farbe(s,t,Ton,…) → [Stoff,Ton] oder null (Loch)
// Fläche P + s·U + t·V, s und t in Weltpunkten
const flaeche=(P,U,V,farbe,o={})=>{const lu=len(U),lv=len(V),p=pkt(P),u=sicht(mal(U,1/lu)),v=sicht(mal(V,1/lv)),det=u[0]*v[1]-u[1]*v[0];if(Math.abs(det)<.02)return;let n=norm(kreuz(u,v));if(n[2]<0)n=mal(n,-1);const g=o.ton??stufe(n),E=[[0,0],[lu,0],[0,lv],[lu,lv]].map(([a,b])=>[p[0]+u[0]*a+v[0]*b,p[1]+u[1]*a+v[1]*b]),xs=E.map(e=>e[0]),ys=E.map(e=>e[1]);
 for(let y=Math.floor(Math.min(...ys));y<=Math.max(...ys);y++)for(let x=Math.floor(Math.min(...xs));x<=Math.max(...xs);x++){const a=x+.5-p[0],b=y+.5-p[1],s=(a*v[1]-b*v[0])/det,t=(b*u[0]-a*u[1])/det;if(s<0||t<0||s>=lu||t>=lv)continue;const c=farbe(s,t,g,x,y);if(c)setz(x,y,p[2]+u[2]*s+v[2]*t+(o.vor||0),c[0],c[1],c[2]||0)}};
// Kasten: Mitte c, Achsen X Y Z (Welt, Länge 1), halbe Maße
const kasten=(c,X,Y,Z,hx,hy,hz,farbe)=>{for(const[n,u,v,a,b,d,k]of[[Z,X,Y,hx,hy,hz,0],[X,Z,Y,hz,hy,hx,1],[Y,X,Z,hx,hz,hy,2]])for(const s of[1,-1]){if(sicht(n)[2]*s<=.02)continue;flaeche(add(add(add(c,n,d*s),u,-a),v,-b),mal(u,2*a),mal(v,2*b),(p,q,g,x,y)=>farbe(p,q,g+(k&&k!==2?0:0),x,y,k,2*a,2*b))}};
const EX=[1,0,0],EY=[0,1,0],EZ=[0,0,1];
// Holz: Maserung längs, Astlöcher, helle Oberkante, ausgefranste Enden
const holz=(m,k,o={})=>(p,q,g,x,y,seite,lp,lq)=>{const laengs=lp>lq,s=laengs?p:q,t=laengs?q:p,ls=Math.max(lp,lq),lt=Math.min(lp,lq),e=o.zack??2.2;if(seite!==2&&e){const a=hs(Math.floor(t/2),k+3)*e,b=hs(Math.floor(t/2),k+9)*e;if(s<a&&!o.festA||s>ls-b&&!o.festB)return null}
 let d=(o.ton||0)+(hs(k,5)<.3?1:hs(k,5)>.8?-1:0)*(o.bunt??1);if(seite===2)return[m,g+d];const r=rau(s/13,t/1.25,k);if(r>.72)d++;else if(r<.17)d--;const ax=ls*(.2+.6*hs(k,6)),at=lt*(.3+.4*hs(k,7)),ab=Math.hypot((s-ax)/1.6,t-at);if(ls>26&&lt>5&&ab<1.2)d+=3;else if(ls>26&&lt>5&&ab<2.3)d+=1;
 if(lt>4){if(t<1&&laengs||!laengs&&t<1)d--;if(t>lt-1.1)d+=1.6}if(o.nass&&!laengs&&s>ls-o.nass){const f=(s-ls+o.nass)/o.nass;if(rau(p/4,q/3,k+30)<f*1.1)d++;if(f>.6&&rau(x/3,y/3,31)<f*.7)d++}return[m,Math.round(g+d)]};
// Brett von a nach b, Breite w quer zu n (Blick des Bretts), Dicke d
const brett=(a,b,w,d,n,farbe)=>{const E=norm(sub(b,a)),Z=norm(sub(n,mal(E,dot(n,E)))),X=kreuz(E,Z);kasten(mal(add(a,b),.5),X,E,Z,w/2,len(sub(b,a))/2,d/2,farbe)};
// Stamm von a nach b, Radius ra → rb. farbe(längs, Winkel -1..1 quer im Bild, Ton, Stirn?)
const stamm=(a,b,ra,rb,farbe)=>{const p=pkt(a),q=pkt(b),d=sub(q,p),l=len(d),e=mal(d,1/l),R=Math.max(ra,rb)+1,D=[-e[0]*e[2],-e[1]*e[2],1-e[2]*e[2]],dd=dot(D,D),quer=norm([-e[1],e[0],0]);
 for(let y=Math.floor(Math.min(p[1],q[1])-R);y<=Math.max(p[1],q[1])+R;y++)for(let x=Math.floor(Math.min(p[0],q[0])-R);x<=Math.max(p[0],q[0])+R;x++){const w=[x+.5-p[0],y+.5-p[1],0],we=dot(w,e),V=sub(w,mal(e,we));let best=-1e9,c=null;
  {const k=(rb-ra)/l,r0=ra+k*we,AA=dd-k*k*e[2]*e[2],bb=dot(V,D)-k*e[2]*r0,cc=dot(V,V)-r0*r0,di=bb*bb-AA*cc;if(AA>.0005&&di>=0){const z=(-bb+Math.sqrt(di))/AA,s=we+z*e[2],r=ra+k*s;if(s>=0&&s<=l&&r>0){const q=add(V,D,z),n=norm(add(mal(q,1/r),e,-k)),f=farbe(s,dot(mal(q,1/r),quer),stufe(n),x,y,0,l);if(f){best=z+p[2];c=f}}}}
  for(const[o,s,r]of[[p,-1,ra],[q,1,rb]]){const n=e[2]*s;if(n<=.05)continue;const z=o[2]-((x+.5-o[0])*e[0]+(y+.5-o[1])*e[1])/e[2],g=len([x+.5-o[0],y+.5-o[1],z-o[2]]);if(g>r)continue;if(z>best){const f=farbe(0,g/r,stufe(mal(e,s)),x,y,1,l);if(f){best=z;c=f}}}
  if(c)setz(x,y,best,c[0],c[1],c[2]||0)}};
const rund=(m,k,o={})=>(s,t,g,x,y,stirn,l)=>{if(stirn)return[o.stirn??S.holz,g+(t>.85?2:Math.abs(t-.5)<.13?1:0)];let d=o.ton||0;const r=rau(s/11,(t+1)*4,k);if(r>.7)d++;else if(r<.2)d--;if(o.nass&&s>l-o.nass&&rau(x/3,y/4,k+2)<(s-l+o.nass)/o.nass)d++;const ax=l*(.25+.5*hs(k,8));if(l>24&&Math.hypot((s-ax)/1.7,(t-.1)*5)<1.2)d+=2;return[m,g+d]};
// Kugel und Ei: Mitte c, Halbmesser r
const kugel=(c,r,farbe,o={})=>{const p=pkt(c),R=Math.max(...r)+1;for(let y=Math.floor(p[1]-R);y<=p[1]+R;y++)for(let x=Math.floor(p[0]-R);x<=p[0]+R;x++){const a=x+.5-p[0],b=y+.5-p[1],o0=[a/r[0],b*CH/r[1],b*SH/r[2]],d0=[0,-SH/r[1],CH/r[2]],dd=dot(d0,d0),bb=dot(o0,d0),di=bb*bb-dd*(dot(o0,o0)-1);if(di<0)continue;const z=(-bb+Math.sqrt(di))/dd,w=add(o0,d0,z);if(o.unten!=null&&w[1]*r[1]+c[1]>o.unten)continue;const n=norm(sicht([w[0]/r[0],w[1]/r[1],w[2]/r[2]])),f=farbe(w,stufe(n),x,y,n);if(f)setz(x,y,p[2]+z,f[0],f[1],f[2]||0)}};
const matt=(m,k,o={})=>(w,g,x,y)=>[m,Math.round(g+(o.ton||0)+(rau(x/2.6,y/2.2,k)-.5)*(o.rau??1.8))];
// einzelner Punkt auf einem Weltpunkt
const punkt=(p,m,g,dx=0,dy=0,vor=.3)=>{const q=pkt(p);setz(Math.floor(q[0])+dx,Math.floor(q[1])+dy,q[2]+vor,m,g)};
// Schrift: gerade im Bild, liegt auf der Fläche durch p. schief: Versatz um einen Punkt je n Punkte
const schrift=(t,p,m,g,o={})=>{const q=pkt(p),b=t.length*8-1,x0=Math.round(q[0]-b/2),y0=Math.round(q[1])-6;[...t].forEach((z,i)=>{const R=W.AR_SCHRIFT[z];if(!R)return;for(let y=0;y<15;y++)for(let x=0;x<8;x++)if(R[y]>>x&1){const X=x0+i*8+x,Y=y0+y+(o.schief?Math.floor((i*8+x-b/2)/o.schief):0);if(o.alt&&hs(X,Y)<o.alt)continue;if(o.nur!=null&&M[Y*B+X]!==o.nur)continue;setz(X,Y,q[2]+(o.vor||1.5)-((y-6)*(o.neig??.577)),m,g)}})};
// Schild aus Brettern, blickt nach vorn: Mitte unten p, Breite b, Zeilen
const schild=(p,b,Z,o={})=>{const n=Z.length,zh=o.zh||16,k=o.k||1;for(let i=0;i<n;i++){teil();const y=p[1]-(n-i-.5)*zh,v=(hs(k,i)-.5)*5,sch=o.schief?b/2/o.schief:0;brett([p[0]-b/2+v,y-sch,p[2]],[p[0]+b/2+v,y+sch,p[2]],zh-.6,3,EZ,holz(o.m??S.holz,k*7+i,{ton:o.ton??-1.6,zack:3,bunt:.3}));for(const s of[-1,1])punkt([p[0]+v+s*(b/2-5),y+s*sch*.8,p[2]+1.6],S.eisen,5);schrift(Z[i],[p[0]+v*.4,y,p[2]+1.6],o.farbe??S.leer,0,{schief:o.schief,alt:o.alt||0,vor:1})}
 // Text sitzt mittig
};
// Seil von a nach b mit Durchhang
const seil=(a,b,hang,r=1.1)=>{const n=Math.ceil(len(sub(b,a))/1);for(let i=0;i<=n;i++){const u=i/n,p=add(add(a,sub(b,a),u),EY,Math.sin(u*Math.PI)*hang),q=pkt(p);for(let j=0;j<2;j++)setz(Math.floor(q[0]),Math.floor(q[1])+j,q[2]+r,S.seil,(i>>1)%2?j?4:2:j?5:3)}};

// ════ Boden ════ Höhenbild im Bildraster: Tritte und Kuhlen drücken es ein, das Licht macht daraus Töne
const DR=(x,y)=>{const z=(y+Y0-BODEN*CH)/SH,X=x+X0;return z>ZB&&z<ZV&&Math.abs(X)<halb(z)};
const druck=(HO,x,y,rx,ry,w,tief,wulst=.35)=>{const c=Math.cos(w),s=Math.sin(w),R=Math.max(rx,ry)*1.5+2;for(let j=Math.floor(y-R/2);j<=y+R/2;j++)for(let i=Math.floor(x-R);i<=x+R;i++){if(i<0||j<0||i>=B||j>=H)continue;const u=i+.5-x,v=(j+.5-y)*2,a=(u*c+v*s)/rx,b=(v*c-u*s)/ry,q=a*a+b*b;if(q<1)HO[j*B+i]-=tief*(1-q*q*.6);else if(q<1.9)HO[j*B+i]+=tief*wulst*(1.9-q)}};
// Ton eines Sandpunkts aus Höhe und Grundton. Auch arena/sand.js rechnet hiermit nach jedem Tritt neu
const sandton=(HO,GR,i)=>{const l=(HO[i+1]-HO[i-1])*.62+(HO[i+B]-HO[i-B])*.62;return cl(Math.round(GR[i]/16-cl(l,-2.6,2.2)),0,7)};
function streu(L,x,y,rx,ry,k,wert){for(let j=Math.floor(y-ry*1.6);j<=y+ry*1.6;j++)for(let i=Math.floor(x-rx*1.6);i<=x+rx*1.6;i++){if(i<0||j<0||i>=B||j>=H)continue;const u=(i-x)/rx,v=(j-y)/ry,q=Math.hypot(u,v)+(rau(i/7,j/4,k)-.5)*.9+(rau(i/2.2,j/1.6,k+1)-.5)*.35;if(q<1)L[j*B+i]=Math.max(L[j*B+i],wert*Math.min(1,(1.05-q)*2.2))}}
function boden(){const n=B*H,mehl=new Float32Array(n),fleck=new Float32Array(n),nass=new Float32Array(n);HO=new Float32Array(n);GR=new Uint8Array(n);let i,j,o;
 for(j=0;j<H;j++)for(i=0;i<B;i++)HO[j*B+i]=rau(i/34,j/17,1)*5+rau(i/11,j/6,2)*2.2+rau(i/3.4,j/2.2,3)*.9;
 const P=(x,z)=>{const q=A.bild(x,BODEN,z);return q};
 for(i=0;i<120;i++){const z=20+hs(i,1)*400,x=(hs(i,2)*2-1)*(halb(z)-14),q=P(x,z);druck(HO,q[0],q[1],3+hs(i,3)*5,2+hs(i,4)*4,hs(i,5)*3,(hs(i,6)-.35)*1.5,.2)}
 // Trittspuren: viele wollen zur Leiter, die meisten kommen nicht an
 [[-40,14,20,240,1,18],[60,390,44,44,.62,-26],[-180,300,34,60,.5,24],[230,260,60,50,.45,-20],[-90,400,-160,120,.9,16],[120,360,240,180,1,-14],[-30,170,-240,330,.8,20]].forEach(([x0,z0,x1,z1,bis,bo],k)=>{const l=Math.hypot(x1-x0,z1-z0),m=Math.floor(l/15);for(let s=0;s<m*bis;s++){const u=s/m,w=Math.atan2(z1-z0,x1-x0)+Math.cos(u*Math.PI)*bo/l*3,se=(s%2?4:-4)+Math.sin(u*Math.PI)*bo,q=P(x0+(x1-x0)*u-Math.sin(w)*se,z0+(z1-z0)*u+Math.cos(w)*se);druck(HO,q[0],q[1],5,3,w,3.4)}});
 // Schleifspur zur Klappe für Verlierer
 for(i=0;i<=120;i++){const u=i/120;for(const s of[-4,4]){const q=P(-148+Math.sin(u*3)*30*u+s+u*90,8+u*190);druck(HO,q[0],q[1],2.2,2.6,0,.7,.25)}}
 // Abdruck eines Zuschauers, der die Kante nicht beachtet hat
 {const q=P(-104,72);[[0,-30,6,6,0],[0,-14,6.5,11,0],[-14,-20,9,3,.45],[14,-20,9,3,-.5],[-6,8,3.4,12,.2],[7,8,3.4,12,-.25]].forEach(d=>druck(HO,q[0]+d[0],q[1]+d[1]/2,d[2],d[3],d[4],4.4,.5))}
 [[-120,250,46,15],[70,170,38,13],[150,310,50,16],[-30,350,44,14],[-215,190,26,11],[20,90,30,9],[225,215,26,10],[-190,400,34,9]].forEach(([x,z,rx,ry],k)=>{const q=P(x,z);streu(fleck,q[0],q[1],rx*.8,ry*.85,k*5+40,1);for(let s=0;s<7;s++){const w=hs(k,s)*6.28,f=1+hs(k,s+9)*.8;streu(fleck,q[0]+Math.cos(w)*rx*f,q[1]+Math.sin(w)*ry*f,2+hs(s,k)*6,1+hs(s,k+3)*3,k*7+s,1)}if(k%4<3)for(let s=0;s<3;s++)streu(mehl,q[0]+(hs(k,s+20)-.5)*rx*1.2,q[1]+(hs(k,s+30)-.5)*ry,rx*(.7-s*.12),ry*(.7-s*.1),k*3+s,.95)});
 for(i=0;i<16;i++){const z=30+hs(i,11)*390,q=P((hs(i,12)*2-1)*halb(z)*.9,z);streu(i%2?mehl:fleck,q[0],q[1],5+hs(i,13)*9,2+hs(i,14)*4,i+90,.8)}
 {let q=P(-258,300);streu(nass,q[0],q[1],20,13,4,1);q=P(244,120);streu(nass,q[0],q[1],17,8,5,1);q=P(A.EIMER.x,A.EIMER.z+2);streu(nass,q[0],q[1],27,12,6,1.2);q=P(-60,424);streu(nass,q[0],q[1],40,5,8,1)}
 for(j=2;j<H-2;j++)for(i=2;i<B-2;i++){o=j*B+i;if(!DR(i+.5,j+.5))continue;const z=(j+.5+Y0-BODEN*CH)/SH,x=i+.5+X0,t=A.tiefe(x,BODEN,z);let g=2.45+(rau(i/60,j/30,8)-.5)*1.0+(rau(i/5,j/3,9)-.5)*.75,m=S.erde,f=5;
  // Schatten: hintere und linke Wand, davor ausgefranst
  const dl=x+halb(z),db=z;let sch=dl<34+rau(j/6,3,12)*9||db<30+rau(i/7,4,13)*16;if(sch){g+=1.35;f|=2}if(dl<8||halb(z)-x<5||db<9)g+=.8;
  const ne=nass[o],me=mehl[o],fl=fleck[o];if(ne>.5){m=S.nass;const w=rau(i/9,j/1.7,14);g=w>.7?.6:w>.45?2.4:3.6;if(ne<.62)g=5;HO[o]=HO[o-1];f&=~4;if(sch)g+=1}else{if(ne>.12)g+=1.2;if(me>.25+hs(i>>1,j,15)*.45){m=S.mehl;g+=.15}else if(fl>.3+hs(i,j,16)*.2){m=S.fleck;g+=.1}else if(me>.1&&hs(i,j,17)>.8){m=S.mehl;g+=.4}}
  if(hs(i>>1,j,18)>.985&&ne<.1)g-=1.4;else if(hs(i,j,19)>.985)g+=1.3;
  GR[o]=cl(Math.round(g*16),0,127);T[o]=t;M[o]=m;FL[o]=f;O[o]=1;GRU[o]=1}
 for(j=2;j<H-2;j++)for(i=2;i<B-2;i++){o=j*B+i;if(!(FL[o]&1))continue;G[o]=FL[o]&4?sandton(HO,GR,o):Math.round(GR[o]/16)}
 // Kiesel
 for(i=0;i<70;i++){const z=12+hs(i,21)*420,x=(hs(i,22)*2-1)*(halb(z)-6),q=P(x,z),X=Math.floor(q[0]),Y=Math.floor(q[1]),o=Y*B+X;if(!(FL[o]&4))continue;const g=(FL[o]&2)?1:0,b=hs(i,23)<.4?3:2;for(let a=0;a<b;a++){M[o+a]=S.stein;G[o+a]=1+g+(a===b-1?2:0);FL[o+a]&=~4;if(!(FL[o+a+B]&1))continue;M[o+a+B]=S.stein;G[o+a+B]=4+g;FL[o+a+B]&=~4}}}
// Schatten eines Dings auf Boden oder Rand: Oval, nach rechts versetzt. Nur Töne, eine Stufe dunkler
const SCHATTEN=[];const schatten=(x,y,z,rx,rz)=>SCHATTEN.push([x+rx*.35,y,z-rz*.1,rx,rz]);
function schattenMalen(){for(const[x,y,z,rx,rz]of SCHATTEN){const q=A.bild(x,y,z);for(let j=Math.floor(q[1]-rz/2);j<=q[1]+rz/2;j++)for(let i=Math.floor(q[0]-rx);i<=q[0]+rx;i++){if(i<0||j<0||i>=B||j>=H)continue;const o=j*B+i;if(!(FL[o]&1)||FL[o]&2)continue;const u=(i+.5-q[0])/rx,v=(j+.5-q[1])/(rz/2);if(u*u+v*v<1&&Math.abs(T[o]-A.tiefe(0,y,((j+.5+Y0)-y*CH)/SH))<2){FL[o]|=2;G[o]=Math.min(7,G[o]+(FL[o]&4?1:2));GR[o]=Math.min(127,GR[o]+20)}}}}

// ════ Rand der Grube ════ Erde und Gras oben, Schnitt vorn
const erdpunkt=(i,j,k,dn)=>{let g=3.7+(rau(i/20,j/10,k)-.5)*1.8+(rau(i/3.5,j/2,k+1)-.5)*1.6+dn;const gr=rau(i/26,j/13,k+2)*.7+rau(i/6,j/4,k+3)*.42;if(gr>.66){const h=rau(i/1.3,j/3.2,k+4);return[S.gras,Math.round(3.6+(h-.5)*2.6+dn*.7+(gr<.7?1:0)),1]}if(hs(i>>1,j,k)>.985)g-=1.5;return[S.erde,Math.round(g),1]};
function rand(){for(let j=0;j<H;j++)for(let i=0;i<B;i++){const x=i+.5+X0;
  let z=(j+.5+Y0-OBEN*CH)/SH;// oben
  if(z>-176&&z<ZV+4&&(z<ZB-2||Math.abs(x)>halb(z)+9)){const dn=z<ZB?0:.2,d=z<ZB&&Math.abs(x)<XBR?-z:Math.abs(x)-halb(Math.max(0,z));const c=erdpunkt(i,j,50,dn+(d<26?.35:0));setz(i,j,A.tiefe(x,OBEN,z),c[0],d<60&&c[0]===S.gras&&hs(i,j,51)<.5?5:c[1],1)}
  z=(j+.5+Y0-BODEN*CH)/SH;// vor der Grube
  if(z>=ZV+6){const c=erdpunkt(i,j,70,z<ZV+40?.7:0);setz(i,j,A.tiefe(x,BODEN,z),c[0],c[1],1)}}
 // Schnitt durch die Erde links und rechts: Schichten, alte Mieter
 ding();for(let j=0;j<H;j++)for(let i=0;i<B;i++){const y=j+Y0,r=-190+rau(i/13,1,55)*30+rau(i/4,2,56)*9;if(y<OBEN*CH-60){const f=rau(i/7,j/9,57)*.6+rau(i/2,j/3,58)*.5;setz(i,j,-900,S.nadel,y<r?wald(i,j):Math.round(5.2+(f>.62?-1:0)+(f<.4?1.4:0)))}}
 for(const v of[-1,1])flaeche([v<0?X0:halb(ZV)+4,OBEN,ZV+4],[-X0-halb(ZV)-4,0,0],[0,HOCH+5,0],(s,t,g,x,y)=>{const w=t+rau(s/14,v+3,60)*7;if(t<5+rau(s/2.4,v,61)*6)return[S.gras,3+(hs(x,y>>1,62)*3|0)];let m=S.erde,d=0;if(w<26)d=1;else if(w<30){m=S.fleck;d=1}else if(w<58)d=2;else if(w<62){m=S.stein;d=1}else d=3;d+=(rau(x/3.4,y/2,63)-.5)*2.2;if(hs(x>>1,y>>1,64)>.982){m=S.stein;d-=1}return[m,Math.round(g+d)]},{ton:3})}
const XBR=A.XB;
// Wald hinter dem Zaun: Reihen dunkler Wipfel
const wald=(i,j)=>{for(let r=0;r<4;r++){const z=j+r*4-6,b=20+r*3,k=Math.floor((i+r*11)/b),u=(i+r*11)-k*b-b/2,o=22-r*9+hs(k,r+70)*16,d=z-o;if(d<0)continue;const s=(d%7)*.55+d*.24;if(Math.abs(u)<Math.min(b*.62,s))return u<-s*.2&&hs(i>>1,j>>1,71)<.6?5:6}return 7};
// ════ Wände ════
function wandHinten(){let x=-A.XB-6,n=0;const TL=A.TOR.x-A.TOR.b,TR=A.TOR.x+A.TOR.b;for(const[a,b]of[[-A.XB-8,TL],[TR,A.XB+8]])flaeche([a,OBEN+4,-9],[b-a,0,0],[0,HOCH-4,0],()=>[S.erde,7]);/* dunkle Erde in den Ritzen */while(x<A.XB+6){let b=8+hs(n,1)*6,bis=x+b;if(x<TL&&bis>TL-1)bis=TL;if(x<TR&&x>=TL){x=TR;continue}b=bis-x;teil();const m=[S.rinde,S.holz,S.rinde,S.grau,S.rinde,S.holz][hs(n,2)*6|0],o=hs(n,3)*8+(hs(n,4)<.1?14:0),tz=hs(n,5)*2.4;
  if(m===S.rinde&&b>7)stamm([x+b/2,OBEN-o+1,-2-tz],[x+b/2+(hs(n,6)-.5)*2,BODEN+1,-2-tz],b/2-.7,b/2,rund(m,n,{nass:34}));else brett([x+b/2,OBEN-o,ZB-tz],[x+b/2+(hs(n,6)-.5)*2,BODEN+1,ZB-tz],b-.4,4,EZ,holz(m,n,{nass:34,festB:1,zack:3}));x=bis;n++}
 // Sturz und Pfosten des Tors
 ding();for(const s of[-1,1])stamm([A.TOR.x+s*(A.TOR.b+3),OBEN-9,3],[A.TOR.x+s*(A.TOR.b+3),BODEN+1,3],5,5.4,rund(S.holz,40+s,{nass:20}));
 // Gurte, an den Pfosten mit Seil gebunden
 for(const[y,k]of[[OBEN+17,1],[OBEN+63,2]]){for(const[a,b]of[[-A.XB-4,TL-9],[TR+9,A.XB+4]]){ding();stamm([a,y,4],[b,y+(hs(k,a)-.5)*4,4],3.1,2.8,rund(S.rinde,60+k,{ton:-1}))}}
 for(const p of[-A.XB+2,-100,A.XB-2])pfosten(p,4,p);
 // Moos und Gras am Fuß
 ding();for(let i=-A.XB;i<A.XB;i++){if(i>TL-4&&i<TR+4)continue;const h=rau(i/9,1,80)*9+hs(i,2)*4-4;for(let j=0;j<h;j++)punkt([i,BODEN-j*1.15,6],S.gras,3+(j<h*.5?2:0)+(hs(i,j,81)*2|0))}}
function pfosten(x,z,k){ding();stamm([x,OBEN-12,z],[x,BODEN+1,z+1],6,6.6,rund(S.holz,Math.round(k)+90,{nass:26}));for(const y of[OBEN+17,OBEN+63]){teil();for(let i=0;i<6;i++)for(let a=-7;a<=7;a++)punkt([x+a,y-4+i*1.3+a*.12,z+Math.sqrt(Math.max(0,50-a*a))],S.seil,(i%2?4:2)+(a>3?1:0),0,0,1)}}
function wandSeite(v){let z=ZB+3,n=0;while(z<ZV){const b=11+hs(n,v+3)*6,m=[S.rinde,S.holz,S.grau,S.holz,S.rinde][hs(n,v+5)*5|0],o=hs(n,v+7)*9,x=v*(halb(z+b/2)+1),a=v*(4+hs(n,v+9)*5);teil();if(hs(n,v+11)>.05)brett([x+a,OBEN-o,z+b/2],[x,BODEN+1,z+b/2],b-.5,4,[-v,0,.2],holz(m,n+200*(v+2),{nass:26,festB:1,zack:3}));z+=b;n++}
 ding();flaeche([v*(halb(0)+7),OBEN+2,0],[v*(A.XV-A.XB),0,ZV],[0,HOCH-2,0],(s,t,g,x,y)=>[S.erde,6]);
 for(const y of[OBEN+18,OBEN+62]){ding();stamm([v*(halb(4)-3+(y<-40?3:0)),y,4],[v*(halb(ZV)-3+(y<-40?3:0)),y,ZV-2],3,3.4,rund(S.rinde,70+v+y,{ton:-1}))}
 for(const q of[ZB+150,ZB+300,ZV-3]){pfosten(v*(halb(q)-1),q,q+v);ding();kugel([v*(halb(q)-1),OBEN-14,q],[7,4,7],matt(S.eisen,3,{rau:1,ton:2}))}}
function tor(){// Gang hinter dem Tor: dunkel, zwei Stufen zu sehen
 const{x,b,h}=A.TOR,O1=BODEN-h;ding();flaeche([x-b,O1,-70],[2*b,0,0],[0,h,0],(s,t)=>[S.erde,7]);for(const s of[-1,1])flaeche([x+s*b,O1,-70],[0,0,70],[0,h,0],(a,t,g,X,Y)=>[S.stein,a>56?5+((Math.floor(t/7)+Math.floor(a/9))%2):a>34?6:7]);
 flaeche([x-b,BODEN,-70],[2*b,0,0],[0,0,74],(s,t,g,X,Y)=>[S.erde,cl(Math.round(7.3-t/17+(rau(X/4,Y/2,5)-.5)),3,7),t>50?1:0]);
 ding();brett([x-b-9,OBEN+3,3],[x+b+9,OBEN+3,3],11,6,EZ,holz(S.holz,17,{ton:-1}));
 // Schwelle
 brett([x-b,BODEN+.5,4],[x+b,BODEN+.5,4],3,3,EZ,holz(S.grau,18,{ton:0}));
 ding();schild([x,OBEN-1,10],122,['KNOCK YOURSELF','OUT'],{k:5,schief:34})}
// ════ Dinge ════
function klappe(){const x=-150;ding();flaeche([x-23,BODEN-37,5],[46,0,0],[0,37,0],()=>[S.leer,0]);for(const s of[-1,1])brett([x+s*24,BODEN-40,6],[x+s*24,BODEN,6],4,4,EZ,holz(S.grau,30+s));brett([x-27,BODEN-39,6.5],[x+27,BODEN-39,6.5],5,4,EZ,holz(S.grau,33));for(let i=0;i<4;i++){teil();brett([x-17+i*11.4,BODEN-36,6],[x-17+i*11.4,BODEN-6-hs(i,3)*6,8],10.6,2,EZ,holz(S.grau,35+i,{ton:1}))}teil();brett([x-21,BODEN-26,8.5],[x+21,BODEN-26,8.5],4,1.5,EZ,(p,q,g)=>[S.eisen,q<1.4?3:5]);
 ding();const p=[x-1,BODEN-44,6.5];flaeche([x-48,BODEN-81,11],[95,0,0],[0,35,0],(s,t,g,X,Y)=>{const e=hs(Math.floor(s/3),5)*2.6,f=hs(Math.floor(s/2),6)*3;if(t<e||t>35-f||s<hs(Math.floor(t/2),7)*2||s>95-hs(Math.floor(t/2),8)*2)return null;return[S.papier,1+(rau(X/6,Y/4,9)>.66?1:0)+(s>91||t>30?1:0)]});schrift('LOSERS',[x,BODEN-71,11.5],S.rotstoff,3);schrift('HEADS EXTRA',[x,BODEN-56,11.5],S.umriss,0);punkt([x-43,BODEN-77,12],S.eisen,2);punkt([x+42,BODEN-77,12],S.eisen,2)}
function leiter(){const{x,b}=A.LEITER;ding();schatten(x,BODEN,16,18,14);for(const s of[-1,1])stamm([x+s*(b-1),OBEN-30,-1],[x+s*b,BODEN+1,22],2,2.3,rund(S.holz,110+s,{ton:-1}));for(let i=0;i<9;i++){const u=.06+i*.108,y=OBEN-30+(HOCH+31)*u,z=-1+23*u;teil();if(i===6){stamm([x-b-2,y+1,z],[x-3,y+4,z+1],1.6,1.4,rund(S.holz,130,{ton:-1}));continue}stamm([x-b-3,y,z+1],[x+b+3,y+(hs(i,4)-.5)*2,z+1],i===4?1.4:1.8,1.7,rund(i===4?S.knochen:S.holz,120+i,{ton:i===4?-1:-1}))}
 ding();schild([85,OBEN+46,11],62,['WINNERS','ONLY'],{k:12,schief:-40});
 // Matte davor
 ding();flaeche([x-64,BODEN-.6,34],[128,0,0],[0,0,32],(s,t,g,X,Y)=>{if((s<4||s>124)&&((Y&1)||hs(X,Y)<.3))return null;return[s<4||s>124?S.seil:S.oliv,(s<4||s>124?3:2)+(((X>>1)+Y)&1)+(t<3||t>29?1:0),1]});schrift('HOME SWEET HOLE',[x,BODEN-.6,50],S.leer,0,{alt:.06,vor:1.5,neig:-1.73})}
function sarg(){const x=150,z=17;ding();schatten(x,BODEN,z,40,22);const m=holz(S.rot,140,{ton:-1,zack:0});kasten([x,BODEN-9,z],EX,EY,EZ,34,9,8,(p,q,g,X,Y,s,lp,lq)=>{const c=m(p,q,g,X,Y,s,lp,lq);if(s===0&&(q<1.5||q>lq-1.5||p<1.5||p>lp-1.5))return[S.rot,5];if(s===2&&(p<2||p>lp-2))return[S.rot,3];return c});schrift('NAPPING',[x,BODEN-9,z+8.5],S.stroh,1,{vor:1});
 ding();kugel([x+22,BODEN-21,z-1],[4,3,3.4],matt(S.ton,8,{rau:.6}));stamm([x+22,BODEN-27,z-1],[x+22,BODEN-22,z-1],1.3,1.6,rund(S.ton,9))}
function brunnen(){const{x,z,r}=A.EIMER;ding();for(let i=0;i<17;i++){const w=i/17*6.283,a=x+Math.cos(w)*r,c=z+Math.sin(w)*r;if(i===3||i===4)continue;teil();kugel([a,BODEN-3-hs(i,3)*2,c],[7+hs(i,1)*2,6+hs(i,2)*2,6],matt(S.stein,i+3,{rau:2.2}));if(hs(i,5)<.55){teil();kugel([a+2,BODEN-12,c-1],[5.6,4.4,5],matt(S.stein,i+23,{rau:2}))}}schatten(x+12,BODEN,z,r+13,r*1.7);
 ding();kugel([x-46,BODEN-3,z+22],[6,4.6,5],matt(S.stein,77));
 // Galgen am Rand, daran hängt der Eimer (bewegt)
 ding();stamm([x,OBEN-52,-8],[x,OBEN+1,-8],3.4,3.8,rund(S.rinde,150));stamm([x,OBEN-48,-14],[x,OBEN-48,z+6],2.8,2.6,rund(S.rinde,151,{ton:-1}));stamm([x,OBEN-26,-8],[x,OBEN-47,16],1.8,1.8,rund(S.rinde,152));
 ding();schild([160,OBEN+58,11],102,['WAS GOING','TO BE A WELL'],{k:14,schief:60})}
function saecke(){ding();[[-184,44,0],[-160,54,1],[-172,50,2]].forEach(([x,z,k])=>{teil();const y=k===2?-18:-7;kugel([x,BODEN+y,z],[15,k===2?8:9,9],matt(S.papier,k+30,{ton:1,rau:1.6}),{unten:BODEN});teil();kugel([x-14,BODEN+y-4,z],[2.6,3,2.6],matt(S.papier,k+34,{ton:2}))});schatten(-168,BODEN,50,34,36);schrift('DRY',[-189,BODEN-12,56],S.leer,0,{vor:2,nur:S.papier});schrift('MOP',[-159,BODEN-13,66],S.leer,0,{vor:2,nur:S.papier})}
function kiste(){const x=222,z=404;ding();schatten(x,BODEN,z,46,36);flaeche([x-37,BODEN-23,z-11],[74,0,0],[0,0,22],()=>[S.leer,0]);teil();schaedel([x+3,BODEN-27,z]);teil();kugel([x-21,BODEN-25,z],[9,7,7],matt(S.eisen,4,{rau:1.2}));teil();kugel([x-21,BODEN-32,z],[2,2,6],matt(S.rotstoff,4));teil();stamm([x+22,BODEN-46,z-2],[x+26,BODEN-20,z],1.6,1.6,rund(S.rot,7));brett([x+16,BODEN-33,z],[x+31,BODEN-31,z],3,3,EZ,holz(S.stroh,9,{zack:0}));
 ding();for(let i=0;i<2;i++){teil();brett([x-38,BODEN-20.5+i*13,z+12],[x+38,BODEN-20.5+i*13,z+12],12.6,2.5,EZ,holz(S.holz,160+i,{zack:0,bunt:0,ton:-1.6}))}for(const s of[-1,1]){teil();brett([x+s*37,BODEN-28,z+13.5],[x+s*37,BODEN+1,z+13.5],5,2,EZ,holz(S.grau,164+s,{zack:0}));brett([x+s*38,BODEN-14,z-11],[x+s*38,BODEN-14,z+11],26,2,EX,holz(S.holz,167))}schrift('LOST,',[x-14,BODEN-20.5,z+14.5],S.leer,0);schrift('NOT FOUND',[x,BODEN-7.5,z+14.5],S.leer,0)}
function schaedel(p,r=6){kugel([p[0],p[1],p[2]],[r,r*.95,r],matt(S.knochen,5,{rau:.8}));const q=pkt(p),X=Math.floor(q[0]),Y=Math.floor(q[1]),t=q[2]+r+2;for(const[a,b]of[[-3,0],[-2,0],[-3,1],[-2,1],[1,0],[2,0],[1,1],[2,1]])setz(X+a,Y+b,t,S.umriss,0);setz(X,Y+2,t,S.knochen,5);for(let i=-3;i<3;i++){setz(X+i,Y+4,t,S.knochen,i&1?5:1);setz(X+i,Y+5,t,S.knochen,i&1?6:2)}}
function knochen(x,z,w,l,y=BODEN-1.6){const a=[Math.cos(w)*l/2,0,Math.sin(w)*l/2],p=[x,y,z];ding();stamm(sub(p,a),add(p,a),1.5,1.5,rund(S.knochen,3,{ton:-1,stirn:S.knochen}));for(const s of[-1,1])for(const t of[-1,1])kugel(add(add(p,a,s),[-Math.sin(w)*1.7*t,0,Math.cos(w)*1.7*t]),[2,1.9,2],matt(S.knochen,3,{rau:.5,ton:-1}))}
function ausweg(){const x=-238,z=392;ding();schatten(x,BODEN,z,40,14);stamm([x,BODEN-46,z],[x+1,BODEN+1,z],2.4,2.6,rund(S.rinde,170));schild([x,BODEN-22,z+3],74,['WAY OUT:','DIG MORE'],{k:20,schief:-30});
 ding();{const q=A.bild(x+62,BODEN,z+18);for(let j=-9;j<=9;j++)for(let i=-24;i<=24;i++){const u=i/23,v=j/8,r=u*u+v*v+(rau(i/4,j/3,7)-.5)*.3;if(r<1){const X=Math.floor(q[0])+i,Y=Math.floor(q[1])+j,o=Y*B+X;if(FL[o]&1){M[o]=r>.72?S.erde:S.leer;G[o]=r>.72?(v<0?6:5):0;if(r<=.72){M[o]=S.erde;G[o]=v<-.1?7:6}FL[o]=0}}}}
 ding();for(let i=0;i<16;i++){const u=hs(i,1)*2-1,r=6+hs(i,2)*5;kugel([x+12+u*17,BODEN-2-(1-u*u)*6*hs(i,3),z+26+hs(i,4)*8],[r,r*.7,r*.8],matt(S.erde,i,{rau:2}))}
 ding();stamm([x+14,BODEN-50,z+22],[x+20,BODEN-12,z+30],1.4,1.5,rund(S.holz,171,{ton:-1}));stamm([x+9,BODEN-50,z+22],[x+19,BODEN-51,z+22],1.6,1.6,rund(S.holz,172));brett([x+20,BODEN-14,z+30],[x+22,BODEN,z+32],9,1.6,EZ,(p,q,g)=>[S.eisen,p<1.5?1:p>7?5:3])}
function kleinkram(){knochen(-212,110,.5,17);knochen(90,418,-.3,19);knochen(-150,425,.2,15);knochen(250,330,1,14);
 for(const[x,z]of[[186,250],[-258,214]]){ding();schatten(x,BODEN,z,9,8);schaedel([x,BODEN-5,z],5.6)}
 ding();schatten(-196,BODEN,262,12,10);kugel([-196,BODEN-3,262],[9,8,8],matt(S.eisen,6,{rau:1.4}),{unten:BODEN});brett([-206,BODEN-1.5,268],[-186,BODEN-1.5,268],2.6,3,EZ,holz(S.stroh,3,{zack:0}));teil();kugel([-196,BODEN-12,262],[1.6,2.4,7],matt(S.rotstoff,5));
 ding();schatten(262,BODEN,196,8,6);stamm([258,BODEN-24,196],[256,BODEN,197],1.5,1.5,rund(S.rot,8));brett([249,BODEN-14,197],[266,BODEN-12,197],3,3,EZ,holz(S.stroh,9,{zack:0}));kugel([258.5,BODEN-26,196],[2.6,2.4,2.4],matt(S.stroh,4));
 ding();schatten(80,BODEN,118,14,9);kugel([80,BODEN-6,118],[12,7,7],matt(S.ton,12,{rau:1}),{unten:BODEN});stamm([90,BODEN-8,118],[99,BODEN-12,118],2.6,3.2,rund(S.ton,13,{stirn:S.umriss}));
 // Sandale, Zähne
 {const q=A.bild(-20,BODEN,300);for(let i=0;i<11;i++)for(let j=0;j<4;j++){if((i===0||i===10)&&(j===0||j===3))continue;setz(q[0]+i|0,q[1]+j|0,A.tiefe(0,BODEN,300)+3+j,S.rot,j===3?6:(i===3||i===7)?1:3)}}
 for(const[x,z]of[[28,214],[34,220],[25,224],[-96,322],[-90,326]])punkt([x,BODEN,z],S.knochen,0,0,0,1)
 // Strichliste
 ;ding();for(let g=0;g<3;g++)for(let i=0;i<5;i++)for(let j=0;j<9;j++){if(i<4)punkt([-96+g*0+i*3,OBEN+24+g*13+j*1.1,8.5],S.knochen,1,0,0,2);else if(g<2)punkt([-98+j*1.7,OBEN+32+g*13-j*.8,8.5],S.knochen,1,0,0,2)}}
function oben(){// Kante aus Steinen und Grassoden über den Bohlen
 ding();for(const v of[-1,1])for(let z=0;z<ZV;z+=9+hs(z,v+4)*7){if(hs(z,v)<.35)continue;teil();kugel([v*(halb(z)+13),OBEN-1,z],[5+hs(z,2)*2,3.4,4.6],matt(S.stein,z&63,{rau:2}))}
 // Tafel und Schild auf Pfosten hinter den Leuten
 ding();for(const s of[-1,1])stamm([-141+s*36,OBEN-118,-104],[-141+s*36,OBEN,-104],2.2,2.4,rund(S.rinde,180+s));flaeche([-183,OBEN-114,-101],[84,0,0],[0,40,0],(s,t,g,X,Y)=>s<2.5||s>81.5||t<2.5||t>37.5?[S.holz,t>37||s>81?4:2]:[S.tafel,2+(rau(X/8,Y/5,6)>.68?-1:0)]);schrift('NEXT: YOU',[-141,OBEN-103,-100],S.kreide,0,{alt:.05});schrift('THEN: HIM',[-141,OBEN-86,-100],S.kreide,1,{alt:.05});
 ding();for(const s of[-1,1])stamm([125+s*44,OBEN-112,-104],[125+s*44+s*2,OBEN,-104],2.2,2.4,rund(S.rinde,184+s));schild([125,OBEN-76,-100],122,['MIND THE EDGE.','WE DIDN\'T.'],{k:24,schief:44});
 // TIP: Galgen, die Buchstaben hängen (bewegt)
 ding();stamm([222,OBEN-104,-64],[222,OBEN,-64],2.4,2.8,rund(S.rinde,188));stamm([284,OBEN-104,-64],[284,OBEN,-64],2.4,2.8,rund(S.rinde,189));stamm([216,OBEN-101,-64],[290,OBEN-101,-64],2.4,2.4,rund(S.rinde,190,{ton:-1}));ding();schaedel([253,OBEN-108,-64],5);
 // Fahnenstangen
 for(const[x,y,z,l]of A.FAHNE){ding();schatten(x,y,z,10,5);stamm([x,y-l,z],[x,y+1,z],1.6,2.1,rund(S.holz,191));kugel([x,y-l-2,z],[2.6,2.6,2.6],matt(S.stroh,3,{rau:.5}))}
 // Rübenstand links hinten
 stand(-318,-112);baum(-372,-150,74);baum(-212,-158,66);baum(18,-160,70);baum(236,-160,62);baum(372,-120,78);baum(-376,-60,60);zelt(330,-118);
 // Zaun ganz hinten
 for(let x=X0-4,n=0;x<-X0+4;n++){const b=7+hs(n,60)*5;ding();teil();gr=7777;stamm([x+b/2,OBEN-46-hs(n,61)*14,-168],[x+b/2,OBEN+1,-168],b/2-1.4,b/2,rund(hs(n,62)<.3?S.grau:S.rinde,n,{ton:1}));x+=b}gr=8000}
function stand(x,z){ding();schatten(x,OBEN,z,46,30);for(const s of[-1,1])for(const t of[0,1])stamm([x+s*34,OBEN-70+t*6,z+(t?16:-14)],[x+s*34,OBEN,z+(t?16:-14)],2,2.2,rund(S.holz,200+s+t));flaeche([x-36,OBEN-28,z-6],[72,0,0],[0,0,22],holzP(S.holz,205));for(let i=0;i<2;i++){teil();brett([x-36,OBEN-20+i*13,z+17],[x+36,OBEN-20+i*13,z+17],12.6,2,EZ,holz(S.holz,206+i,{zack:0,bunt:0,ton:-1.6}))}schrift('TURNIPS 1',[x,OBEN-20,z+18.5],S.leer,0);schrift('AIMED   2',[x,OBEN-7,z+18.5],S.leer,0);
 for(let i=0;i<8;i++){teil();kugel([x-28+i*8,OBEN-32-(i%2)*2,z+6+(i%3)*3],[4.2,4,4],(w,g,X,Y)=>[w[1]<-.2?S.lila:S.weiss,g-1]);punkt([x-28+i*8,OBEN-38-(i%2)*2,z+8+(i%3)*3],S.gras,1);punkt([x-28+i*8,OBEN-39-(i%2)*2,z+8+(i%3)*3],S.gras,2,1)}
 ding();dach([x-43,OBEN-66,z+24],[86,0,0],[0,-24,-32],3)}
const holzP=(m,k)=>(p,q,g,x,y)=>[m,g+(rau(p/12,q/1.6,k)>.7?1:0)+(q%7<1?2:0)];
// Strohdach mit ausgefranster Kante: Fläche nach hinten oben
const dach=(P,U,V,k)=>{const lv=len(V);flaeche(P,U,V,(s,t,g,x,y)=>{const u=lv-t;if(t<hs(Math.floor(s/1.6),k)*4.5||s<hs(Math.floor(t/2),k+1)*3||s>len(U)-hs(Math.floor(t/2),k+2)*3||u<hs(Math.floor(s/2),k+3)*2)return null;const r=(t+hs(Math.floor(s/2),k+4)*7)%11;return[S.stroh,Math.round(1.4+(r<1.6?2:0)+(rau(s/1.2,t/6,k+5)-.5)*3+(t<6?1:0))]});stamm(add(P,V),add(add(P,V),U),2.4,2.4,rund(S.rinde,k+210,{ton:-1}))};
function baum(x,z,l){ding();schatten(x,OBEN,z,20,18);stamm([x,OBEN-14,z],[x,OBEN,z],3,3.4,rund(S.rinde,z&31));for(let i=0;i<4;i++){teil();const y=OBEN-8-i*(l-16)/4.4,r=(1-i/4.6)*22;const k=x*7+i;stamm([x,y-l*.36,z+i*.3],[x,y,z+i*.3],.6,r,(s,t,g,X,Y,st,L)=>{if(st)return[S.nadel,6];const e=L-s;if(e<hs(Math.floor(t*r/1.7),k)*5)return null;return[S.nadel,Math.round(g-.6+(rau(X/2,Y/2.6,k)-.5)*3+(e<5?1:0))]})}}
function zelt(x,z){ding();schatten(x,OBEN,z,36,26);stamm([x,OBEN-62,z],[x,OBEN,z],1,32,(s,t,g,X,Y,st)=>{const w=t*4.6+20,f=Math.floor(w),r=w-f;const auf=Math.abs(t-.1)<(s-24)/110&&s>26;if(auf)return[S.leer,0];return[f&1?S.rost:S.weiss,Math.round(g-.6+(r<.12?1:0)+(rau(X/3,Y/5,8)-.5)*1.4+(s>58?1:0))]});stamm([x-2,OBEN-70,z],[x,OBEN-58,z],.9,1,rund(S.holz,4))}
function vorn(){// Kante vorn: Steine, Geländer, Schild
 ding();for(let x=-A.XV-2,n=0;x<A.XV+4;n++){const r=5+hs(n,70)*4;teil();kugel([x+r,BODEN-1,ZV+5],[r,5,5],matt(S.stein,n+5,{rau:2.2,ton:.3}));x+=r*1.85}
 for(let i=0;i<=6;i++){const x=-282+i*94;ding();stamm([x,BODEN-22,ZV+15],[x+(hs(i,3)-.5)*3,BODEN+4,ZV+15],3,3.4,rund(S.rinde,220+i))}for(let i=0;i<6;i++)if(i!==4){ding();stamm([-282+i*94,BODEN-15,ZV+17],[-188+i*94,BODEN-14-hs(i,4)*4,ZV+17],2,1.8,rund(S.holz,230+i,{ton:-1}))}ding();stamm([94,BODEN-15,ZV+17],[128,BODEN-4,ZV+19],2,1.8,rund(S.holz,240,{ton:-1}));stamm([188,BODEN-15,ZV+17],[158,BODEN-1,ZV+19],1.8,2,rund(S.holz,241,{ton:-1}));
 ding();schild([-47,BODEN+1,ZV+42],116,['FRONT ROW MAY','JOIN THE CAST'],{k:30,schief:70});
 // Schnitt links: ein alter Mieter, rechts der Tunnel, der nicht reichte
 {const z=ZV+5.5,x=-341;ding();schild([x-2,OBEN+37,z+2],80,['LAST YEAR'],{k:33,schief:50,zh:15});const y=OBEN+66;schaedel([x-34,y,z+1],5.6);teil();for(let i=0;i<5;i++)stamm([x-20+i*5,y-6,z+1],[x-21+i*5,y+7,z+1],.9,.9,rund(S.knochen,2));stamm([x-28,y,z+1],[x+14,y+1,z+1],1,1,rund(S.knochen,2));stamm([x+14,y,z+1],[x+38,y-3,z+1],1.4,1.4,rund(S.knochen,2));stamm([x+14,y+3,z+1],[x+37,y+7,z+1],1.4,1.4,rund(S.knochen,2));stamm([x-14,y+8,z+1],[x+2,y+12,z+1],1.1,1.1,rund(S.knochen,2))}
 {const z=ZV+5.5,x=345;ding();kugel([x-22,OBEN+58,z-3],[13,11,5],(w,g,X,Y)=>[S.leer,0]);teil();stamm([x-18,OBEN+63,z+2],[x-2,OBEN+59,z+3],1.3,1.3,rund(S.knochen,3));stamm([x-3,OBEN+59,z+3],[x+4,OBEN+55,z+3],.8,.8,rund(S.eisen,3));kugel([x+6,OBEN+54,z+3],[2.6,2,1.4],matt(S.eisen,3));ding();schild([x+1,OBEN+38,z+2],84,['SO CLOSE.'],{k:35,schief:-50,zh:15});teil();kugel([x+27,OBEN+72,z],[9,7,4],matt(S.ton,3));for(let i=0;i<9;i++)punkt([x-40+i*9,OBEN+78+hs(i,4)*8,z],S.stein,1)}
 for(const[x,z]of[[-330,488],[300,494]]){ding();fass(x,z)}}
function fass(x,z){schatten(x,BODEN,z,17,14);stamm([x,BODEN-30,z],[x,BODEN,z],11,11,(s,t,g,X,Y,st)=>{if(st)return[S.holz,2+((X+200)%4===0?1:0)+(t>.86?2:0)];if(s>5&&s<8||s>21&&s<24)return[S.eisen,g];return[S.holz,g+(Math.abs((t*4+20)%1)<.16?2:0)]})}
// Fackelhalter: Eisenkorb am Stab, die Flamme ist bewegt
function fackeln(){for(const[x,y,z]of A.FACKEL){ding();if(z<20){stamm([x,y+17,z-3],[x,y+3,z+4],1.7,2,rund(S.rinde,250));punkt([x-1,y+13,z+2],S.eisen,2);kasten([x,y+13,z-1],EX,EY,EZ,3.6,1.8,3,(p,q,g)=>[S.eisen,g])}else stamm([x,y+3,z],[x,OBEN-8,z],1.6,1.8,rund(S.holz,251));teil();kugel([x,y+2,z+(z<20?4:0)],[4,3.6,3.6],(w,g,X,Y)=>[S.eisen,g+((X&1)?1:0)])}}
// Grashalme und Kram auf dem Rand, damit nichts leer bleibt
function halme(){ding();for(let i=0;i<620;i++){const z=-150+hs(i,90)*(ZV+140),b=halb(Math.max(0,z)),x=z<-4?(hs(i,91)*2-1)*390:(hs(i,92)<.5?-1:1)*(b+18+hs(i,93)*(385-b-18));const l=2+hs(i,94)*4|0;for(let j=0;j<l;j++)punkt([x,OBEN-j*1.1,z],S.gras,cl(5-j,1,5),j>2&&i%2?1:0,0,.6)}for(let i=0;i<260;i++){const x=(hs(i,95)*2-1)*390,z=ZV+34+hs(i,96)*200,l=2+hs(i,97)*4|0;for(let j=0;j<l;j++)punkt([x,BODEN-j*1.1,z],S.gras,cl(5-j,1,5),j>2&&i%2?1:0,0,.6)}
 for(let i=0;i<40;i++){const x=(hs(i,98)*2-1)*380,z=i%2?ZV+36+hs(i,99)*180:-20-hs(i,99)*130;teil();kugel([x,(i%2?BODEN:OBEN)-1,z],[2.5+hs(i,100)*2.4,2,2.4],matt(S.stein,i))}}
// ════ Kanten ════ wie in chip.js: Umriss auf dem ferneren Punkt neben einem näheren Ding, innerhalb eines Dings nur ein dunklerer Ton
// Ritzen zwischen schiefen Brettern: nehmen Ton und Nähe vom Nachbarn
function ritzen(){for(let o=1;o<B*H;o++)if(T[o]<-9e8){M[o]=S.erde;G[o]=7;T[o]=T[o-1]}}
function kanten(){const n=B*H,U=new Uint8Array(n);for(let j=1;j<H-1;j++)for(let i=1;i<B-1;i++){const o=j*B+i;for(const d of[-1,1,-B,B]){const q=o+d;if(O[q]===O[o])continue;const dz=T[q]-T[o];if(dz<=1.3)continue;if(GRU[q]!==GRU[o]&&GRU[q]!==1)U[o]=2;else if(U[o]<1&&dz>1.8)U[o]=1}}
 for(let o=0;o<n;o++)if(U[o]===2){M[o]=S.umriss;G[o]=0;FL[o]=0}else if(U[o]===1)G[o]=Math.min(7,G[o]+2)}

// ════ Bewegte Stücke ════ kleine Bilder in echten Farben: {b,h,ax,ay,d: RGBA}
const hexe=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function stueck(b,h,ax,ay,mal){const d=new Uint8Array(b*h*4),p=(x,y,m,g)=>{x|=0;y|=0;if(x<0||y<0||x>=b||y>=h)return;const c=hexe(TON[NAME[m]][cl(g|0,0,7)]);d.set([...c,255],(y*b+x)*4)};mal(p,(x,y)=>x>=0&&y>=0&&x<b&&y<h&&d[(y*b+x)*4+3]>0);// Umriss
 const v=d.slice(),vo=(x,y)=>x>=0&&y>=0&&x<b&&y<h&&v[(y*b+x)*4+3]>0;for(let y=0;y<h;y++)for(let x=0;x<b;x++)if(!vo(x,y)&&(vo(x-1,y)||vo(x+1,y)||vo(x,y-1)||vo(x,y+1)))d.set([51,55,43,255],(y*b+x)*4);return{b,h,ax,ay,d}}
function teile(){const E={};
 // Fahnen: Welle in 8 Bildern
 for(const[n,m]of[['fahne0',S.rotstoff],['fahne1',S.blau]])for(let f=0;f<8;f++)E[n+f]=stueck(48,36,1,2,p=>{for(let x=0;x<42;x++){const w=f/8*6.283,u=x/42,y0=Math.round(4+Math.sin(x/6-w)*2.6*u+x*.1),hh=Math.round(23-u*3);for(let y=0;y<hh;y++){if(x>30&&Math.abs(y-hh/2)<(x-30)*.75)continue;const l=Math.cos(x/6-w);let g=2+(l>.5?-1:l<-.35?1.4:0)+(y>hh-3?1:0);let k=m;const cx=x-14,cy=y-hh/2;if(cx*cx+cy*cy*1.2<34&&!(Math.abs(cy)<2&&(cx===-2||cx===2||cx===-3||cx===3))&&!(cy>3&&cx&1))k=S.papier;if(hs(x>>1,y>>1,3)>.985&&u>.4)continue;p(3+x,y0+y,k,Math.round(g))}}});
 // Flammen: 8 Bilder, von innen gelb nach außen rot
 const FA=['fff3b0','ffd75e','f7a531','e06a22','a83a1a'].map(c=>hexe('#'+c));
 for(let f=0;f<8;f++){const b=17,h=26,d=new Uint8Array(b*h*4);for(let y=0;y<h;y++)for(let x=0;x<b;x++){const u=(h-2-y)/(h-5),w=Math.sin(u*5-f/8*6.283)*1.9*u+(rau(u*3+f,2,f)-.5)*3*u,r=Math.abs(x+.5-b/2-w)/((1-u)*5.6*Math.sqrt(Math.max(0,u*3+.22))+.3);if(u<0||u>1||r>1)continue;const q=r*.75+u*.62;d.set([...FA[cl(Math.floor(q*4.4),0,4)],255],(y*b+x)*4)}E['flamme'+f]={b,h,ax:8,ay:23,d}}
 // Tor aus Stämmen mit Eisenbändern
 {const b=A.TOR.b*2,h=Math.round(A.TOR.h*CH)+4;E.tor=stueck(b,h,b/2,h,p=>{for(let y=0;y<h;y++)for(let x=0;x<b;x++){const k=Math.floor(x/9),r=x%9;if(y>h-6-hs(k,3)*3+Math.abs(r-4)*0&&Math.abs(r-4)>(h-y)*1.1)continue;let g=r===0?6:r<3?2:r<6?3:5,m=k%3===1?S.grau:S.holz;const n=rau(y/9,x/1.3,k+4);if(n>.72)g++;else if(n<.18)g--;if(y>h-22&&rau(x/3,y/3,5)<(y-h+22)/22)g++;for(const q of[16,46])if(y>=q&&y<q+6){m=S.eisen;g=y===q?1:y===q+5?5:3;if(r===4&&y===q+2)g=0}p(x,y,m,g)}})}
 // Eimer mit Knochen
 E.eimer=stueck(24,30,12,3,p=>{for(let i=0;i<7;i++){p(12-i,3+i,S.seil,i&1?2:4);p(12+i,3+i,S.seil,i&1?2:4)}for(let i=0;i<9;i++){p(14+i*.4,2+i,S.knochen,1);p(15+i*.4,2+i,S.knochen,3)}for(const[a,c]of[[13,1],[16,1],[13,2],[16,2]])p(a,c,S.knochen,0);for(let y=10;y<26;y++)for(let x=-8;x<=8;x++){const w=8-(y-10)*.16;if(Math.abs(x)>w)continue;let m=S.holz,g=x<-4?1:x<2?2:x<5?4:5;if(((x+20)%4)===0)g++;if(y===13||y===14||y===22||y===23)m=S.eisen;if(y<12){m=S.umriss;g=0;if(y===10)m=S.holz,g=1}p(12+x,y,m,g)}});
 // Buchstaben TIP
 for(const z of'TIP')E['tip'+z]=stueck(20,34,10,1,p=>{for(let i=0;i<10;i++){p(5,1+i,S.seil,i&1?2:4);p(14,1+i,S.seil,i&1?2:4)}for(let y=0;y<20;y++)for(let x=0;x<16;x++)p(2+x,11+y,S.holz,(x<1||y<1?1:x>14||y>18?5:2)+(rau(x/8,y/1.4,z.charCodeAt(0))>.7?1:0));const R=W.AR_SCHRIFT[z];for(let y=0;y<13;y++)for(let x=0;x<8;x++)if(R[y]>>x&1)p(6+x,14+y,S.papier,0)});
 // Staub: vier Wolken in vier Größen, Tropfen, Körner, Rauch
 for(let k=0;k<3;k++)for(let f=0;f<4;f++){const r=[2.6,4,5.4,6][f]+k*.7,b=18,h=14,d=new Uint8Array(b*h*4);for(let y=0;y<h;y++)for(let x=0;x<b;x++){const q=Math.hypot((x-8.5)/r,(y-6.5)/(r*.68))+(rau(x/2.6,y/2.2,k*4+f)-.5)*.8;if(q>1||f>1&&hs(x,y+k*9)<(f-1)*.36)continue;d.set([...hexe(TON.mehl[q+(y-x*.4)/16>.8?3:q>.4?2:1]),255],(y*b+x)*4)}E['staub'+k+f]={b,h,ax:9,ay:7,d}}
 for(const[n,m,g]of[['korn0',S.mehl,1],['korn1',S.erde,3],['tropfen0',S.blut,1],['tropfen1',S.blut,3],['funke',S.stroh,0]]){const b=n==='tropfen0'?2:n==='korn1'?2:1;const d=new Uint8Array(b*b*4);for(let i=0;i<b*b;i++)d.set([...hexe(TON[NAME[m]][g+(i===3?1:0)]),255],i*4);E[n]={b,h:b,ax:0,ay:0,d}}
 for(let f=0;f<4;f++){const b=12,h=12,r=2+f*1.1,d=new Uint8Array(b*h*4);for(let y=0;y<h;y++)for(let x=0;x<b;x++){const q=Math.hypot(x-5.5,y-5.5)/r+(rau(x/2,y/2,f+60)-.5)*.7;if(q>1||hs(x,y+f*20)<f*.24)continue;d.set([...hexe(TON.stein[q<.5?4:5]),255],(y*b+x)*4)}E['rauch'+f]={b,h,ax:6,ay:6,d}}
 // Fähnchen eines Anhängers, Becher
 for(let f=0;f<4;f++)E['wimpel'+f]=stueck(22,26,3,24,p=>{for(let y=2;y<24;y++)p(3,y,S.holz,2);for(let x=0;x<15;x++){const y0=3+x*.3+Math.sin(x/3-f*1.57)*1.4,hh=10-x*.62;for(let y=0;y<hh;y++)p(4+x,y0+y,S.rotstoff,Math.cos(x/3-f*1.57)>.3?1:3)}});
 return E}
W.AR_BAU=function(melde){const t0=Date.now(),z=n=>melde&&melde(n,Date.now()-t0);neu();boden();z('Boden');rand();z('Rand');gr=2;teil();wandHinten();wandSeite(-1);wandSeite(1);z('Wände');tor();klappe();leiter();sarg();brunnen();saecke();kiste();ausweg();kleinkram();fackeln();z('Dinge');oben();vorn();halme();z('Draußen');
 for(const p of A.PLATZ)schatten(p.x,p.y,p.z,12,10);ritzen();schattenMalen();kanten();const Z=new Uint16Array(B*H);for(let i=0;i<B*H;i++)Z[i]=T[i]<-9e8?0:cl(Math.round((T[i]+500)/1000*65535),1,65535);const E=teile();z('fertig');return{b:B,h:H,M,G,F:FL,Z,HO,GR,TON,NAME,TEILE:E,ms:Date.now()-t0}};
W.AR_SAND={druck,sandton,S,rau};
// ── Offenes Sandfeld für große Kämpfe ── Maße aus arena/feld.js. Gleiche Rückgabe wie AR_BAU. Grobes Rauschen nur auf jedem vierten Punkt, sonst dauert das große Feld Sekunden
W.AR_FELD=function(){const t0=Date.now();neu();const n=B*H,Z=new Uint16Array(n);HO=new Float32Array(n);GR=new Uint8Array(n);const q=(B>>2)+2,w=(H>>2)+2,F1=new Float32Array(q*w),F2=new Float32Array(q*w),F3=new Float32Array(q*w);for(let j=0;j<w;j++)for(let i=0;i<q;i++){F1[j*q+i]=rau(i/22,j/11,1);F2[j*q+i]=rau(i/6,j/3,2);F3[j*q+i]=rau(i/3.1,j/1.7,3)}
 for(let j=0;j<H;j++){const z=(j+.5+Y0-BODEN*CH)/SH,t=cl(Math.round((z*CH-BODEN*SH+500)/1000*65535),1,65535);for(let i=0;i<B;i++){const o=j*B+i,k=(j>>2)*q+(i>>2),x=i+.5+X0,r=hs(i,j*7+3),aus=Math.max(Math.abs(x)-A.XB,Math.abs(z)-A.ZV)+(F2[k]-.5)*46;Z[o]=t;HO[o]=(F3[k]-.5)*.9+(r-.5)*.35;
  if(aus>0){/* draußen Erde und Gras */const g=aus>26&&F2[k]>.42;M[o]=g?S.gras:S.erde;FL[o]=1;GR[o]=0;G[o]=cl(Math.round((g?3:2.6)+(F3[k]-.5)*2.4+(r>.86?1:r<.1?-1:0)),0,7);continue}
  const fl=F1[k]*.7+F2[k]*.3;M[o]=fl+(r-.5)*.1>.7?S.fleck:fl+(r-.5)*.1<.5?S.erde:S.mehl;FL[o]=5;GR[o]=cl((2.35+(F2[k]-.5)*1.5+(r>.93?1:r<.05?-1:0))*16,0,112)}}
 for(let j=2;j<H-2;j++)for(let i=2;i<B-2;i++){const o=j*B+i;if(FL[o]&4)G[o]=sandton(HO,GR,o)}
 return{b:B,h:H,M,G,F:FL,Z,HO,GR,TON,NAME,TEILE:teile(),ms:Date.now()-t0}};
})(typeof self!=='undefined'?self:globalThis);
