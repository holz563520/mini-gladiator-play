// NW303 Iaculum (Netz 1). Vorbild: Wurfnetz des Retiarius: kreisrund, etwa 3 m weit, grobe Rautenmaschen, ringsum ein Randseil mit Bleikugeln, daran die Leine zum Handgelenk.
AT3ARSENALBILD.neu('nw303',{
 satz:'Fishing, but the fish holds a grudge.',
 spitze:21,
 flaechen:[[-20,-20,41,41]],
 male(z,q){const R='#2b2118',S='#c9ae78',H='#ecd9a6',D='#80683f',B='#6f7a80',K='#c3cfd3',X='#3a4246',N=10,P=(r,i)=>{const a=(i+.25)*2*Math.PI/N;return[Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r)]},seil=(a,b,c)=>z.line(a[0],a[1],b[0],b[1],c);
  // Leine zum Handgelenk: vom Rand in lockeren Bögen nach hinten
  const L=[[-17,5],[-21,6],[-23,9],[-22,13],[-19,15],[-17,14]];for(let i=1;i<L.length;i++)z.line(L[i-1][0],L[i-1][1]+1,L[i][0],L[i][1]+1,R);for(let i=1;i<L.length;i++)seil(L[i-1],L[i],i%2?S:D);
  // Rautenmaschen: jeder Ring um eine halbe Masche versetzt, nach außen weiter
  const Q=[[4,0],[9,.5],[13.5,0],[18,.5]];
  for(let k=0;k<3;k++)for(let i=0;i<N;i++){const p=P(Q[k][0],i+Q[k][1]);for(const d of [-.5,.5])seil(p,P(Q[k+1][0],i+Q[k][1]+d),k?S:D)}
  for(let i=0;i<N;i++)seil(P(4,i),P(4,i+1),D);
  // Randseil, doppelt gedreht
  for(let i=0;i<72;i++){const a=i*Math.PI/36,x=Math.cos(a),y=Math.sin(a);z.rect(Math.round(x*18.4)-(x<0?1:0),Math.round(y*18.4)-(y<0?1:0),2,2,R)}
  for(let i=0;i<120;i++){const a=i*Math.PI/60;z.pix(Math.cos(a)*18,Math.sin(a)*18,i%6<3?H:S)}
  // Knoten und Bleikugeln
  for(let k=1;k<3;k++)for(let i=0;i<N;i++){const p=P(Q[k][0],i+Q[k][1]);z.pix(p[0],p[1],H)}
  for(let i=0;i<N;i++){const [x,y]=P(18,i+.5);z.rect(x-1,y-2,3,5,R);z.rect(x-2,y-1,5,3,R);z.rect(x-1,y-1,3,3,B);z.pix(x-1,y-1,K);z.pix(x,y-1,K);z.pix(x+1,y+1,X)}}
});
