// NW306 Horsehair Net (Netz 2). Vorbild: Seile aus Rosshaar (Mecate, Navajo-Seile des 19. Jh.): schwarze, braune und graue Schweifhaare zu zweifarbigen Strängen gedreht, dicke Teile zum Zopf geflochten, an den Enden bleibt das Haar als Büschel stehen. Als Wurfnetz ein Fächer, der aus dem Zopf in der Faust aufgeht.
AT3ARSENALBILD.neu('nw306',{
 satz:'Four horses gave their tails. None was asked.',
 spitze:29,
 flaechen:[[3,-28,28,58]],
 male(z,q){const R='#17120f',S='#372c27',B='#6e4e37',H='#a98a6c',G='#d8c9b4',M=5,A=-4,W=1.02,
   // Fächer: i zählt die Maschen quer, r ist der Abstand vom Zopf; außen sackt er etwas nach unten
   P=(r,i)=>{const a=(i/M-.5)*2*W,n=r;return[Math.round(A+Math.cos(a)*n),Math.round(Math.sin(a)*n+r*r*.002)]},
   strang=(a,b,f)=>{const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))||1;for(let i=0;i<=n;i++)z.pix(Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n),typeof f==='string'?f:f[(i>>1)%f.length])},
   saum=i=>P(24-2.5*Math.abs(Math.sin(i*Math.PI)),i);
  // Rautenmaschen, zweifarbig gedreht; die äußerste Reihe hängt am Saum
  const r=[7,13,19.5];
  for(let i=0;i<=M;i++)strang([A+3,0],P(7,i),S);
  for(let k=0;k<3;k++)for(let i=0;i<=M;i++){const h=k%2*.5,a=i+h;if(a>M)continue;for(const d of [-.5,.5]){const j=a+d;if(j>=0&&j<=M)strang(P(r[k],a),k<2?P(r[k+1],j):saum(j),d<0?[S,S,B]:S)}}
  // Seiten: ein einzelner dunkler Strang, kein Rahmen
  for(const i of [0,M]){let a=[A+3,0];for(const t of [7,13,19.5,26]){const b=P(t,i);strang(a,b,[R,R,B]);a=b}}
  for(let k=1;k<3;k++)for(let i=0;i<=M;i++){const h=k%2*.5;if(i+h<=M&&i+h>0&&i<M){const p=P(r[k],i+h);z.pix(p[0],p[1],G)}}
  // Saum: weicher Zopf in Bögen
  for(let t=0;t<=90;t++){const p=saum(t*M/90);z.rect(p[0],p[1]-1,2,3,R)}for(let t=0;t<=90;t++){const p=saum(t*M/90);z.pix(p[0],p[1],t%8<3?H:t%8<5?G:B)}
  // Schweife an den Zipfeln: am Knoten schmal, zum Ende buschig, die Haare ungleich lang wie bei einem Pferdeschweif
  for(let i=0;i<=M;i++){const p=saum(i),a=(i/M-.5)*2*W+.12,c=Math.cos(a),d=Math.sin(a);
   for(const [o,l,f] of [[-2.4,6,R],[2.4,5,R],[-1.6,8,S],[1.6,7,S],[-.8,7,B],[.8,8,R],[0,9,B]]){const e=l-(i%2);strang([p[0]+c*2-d*o*.35,p[1]+d*2+c*o*.35],[p[0]+c*e-d*o,p[1]+d*e+c*o],f)}
   z.pix(Math.round(p[0]+c*4),Math.round(p[1]+d*4),H);z.pix(Math.round(p[0]+c*5),Math.round(p[1]+d*5),H);
   z.rect(p[0]-1,p[1]-1,3,3,R);z.rect(Math.round(p[0]+c*2)-1,Math.round(p[1]+d*2)-1,2,2,'#a3352b')}
  // kurzer Zopf in der Faust, dahinter der lose Schweif
  z.poly([[-9,-1],[-13,-1],[-17,2],[-19,7],[-16,6],[-14,8],[-12,5],[-9,3]],R);z.line(-10,0,-14,2,B);z.line(-14,2,-16,5,B);z.line(-10,1,-13,4,S);z.line(-13,4,-14,6,S);z.pix(-12,1,H);z.pix(-15,3,H)
  z.rect(-9,-2,10,5,R);z.rect(-8,-1,8,3,S);for(let x=-8;x<0;x+=4){z.line(x,-1,x+1,0,H);z.pix(x+2,1,B);z.line(x+2,-1,x+3,-1,B);z.pix(x+1,1,H)}z.rect(0,-2,2,5,'#a3352b')}
});
