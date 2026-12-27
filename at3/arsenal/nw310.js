// NW310 Boar Net (Netz 3). Vorbild: Wildschweinnetz der antiken Treibjagd (Xenophon, Kynegetikos 10): dreischäftige Seile aus 45 Fäden, sehr weite Maschen, oben und unten ein noch dickeres Zugseil, das durch Ringe läuft und den Sack zuzieht, wenn der Keiler hineinrennt. Die Ringe hier wie im Katalog aus Holz.
(function(){
// Knoten: gerade Reihen vier, ungerade drei, dazwischen Rautenmaschen; die Seiten bleiben gezackt, unten hängt der Sack etwas durch
const N=(r,i)=>{const x=-16.5+i*11+(r%2?5.5:0),y=-14+r*7;return[Math.round(x*(1+(r-2)*.03)+6),Math.round(y+(r>1?1.6*Math.cos(x*Math.PI/38)*(r-1)/3:0))]};
AT3ARSENALBILD.neu('nw310',{
 satz:'Built for four hundred pounds of angry pork. You will do.',
 spitze:27,
 flaechen:[[-19,-23,47,48]],
 male(z,q){const R='#2a1a10',S='#b98f55',H='#e6c78c',D='#7d5a32',W='#8a4f28',L='#c98549',X='#5a2f18';
  const bahn=(a,b)=>{const P=[],n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]))||1;for(let i=0;i<=n;i++)P.push([Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n)]);return P};
  // fingerdickes Seil: zwei Bildpunkte stark, schräg gedreht, mit dunklem Rand
  const rand=P=>{for(const [x,y] of P)z.rect(x-1,y-1,4,3,R)},seil=(P,v=0)=>P.forEach(([x,y],i)=>{const k=(i+v)%4;z.pix(x,y,k<2?H:S);z.pix(x+1,y,k===3?D:k?S:H)});
  const M=[];for(let r=0;r<4;r++)for(let i=0;i<(r%2?3:4);i++)for(const d of r%2?[0,1]:[-1,0]){const j=i+d;if(j>=0&&j<(r%2?4:3))M.push(bahn(N(r,i),N(r+1,j)))}
  M.forEach(rand);M.forEach((P,i)=>seil(P,i));
  // Knoten: das Seil einmal um sich selbst geschlagen
  for(let r=0;r<5;r++)for(let i=0;i<(r%2?3:4);i++){const [x,y]=N(r,i);z.rect(x-1,y-1,4,3,R);z.rect(x-1,y,4,1,S);z.rect(x,y-1,2,3,S);z.pix(x,y-1,H);z.pix(x-1,y,H);z.pix(x+2,y+1,D);z.pix(x+1,y+1,D)}
  // Zugseile oben und unten, durch die Ringe gefädelt, hinten hängen die Enden
  const zug=(r,s)=>{const e=N(r,0),Q=[],P=s<0?[[e[0]-5,e[1]+7],[e[0]-7,e[1]+3],[e[0]-6,e[1]-2]]:[[e[0]-5,e[1]+4]];for(let i=0;i<4;i++){const [x,y]=N(r,i);P.push([x,y+s*5])}
   for(let i=1;i<P.length;i++)Q.push(...bahn(P[i-1],P[i]));return Q};
  for(const [r,s] of [[0,-1],[4,1]]){const Q=zug(r,s);rand(Q);seil(Q,1);
   for(let i=0;i<4;i++){const [x,y0]=N(r,i),y=y0+s*5;
    // gedrechselter Holzring, das Seil läuft links dahinter und rechts davor
    z.rect(x-2,y-4,5,9,R);z.rect(x-4,y-2,9,5,R);z.rect(x-3,y-3,7,7,R);
    z.rect(x-1,y-3,3,7,W);z.rect(x-3,y-1,7,3,W);z.rect(x-2,y-2,5,5,W);
    z.line(x-1,y-3,x+1,y-3,L);z.line(x-3,y-1,x-3,y+1,L);z.pix(x-2,y-2,L);z.pix(x-1,y-2,H);z.pix(x+2,y+2,X);z.line(x-1,y+3,x+1,y+3,X);z.line(x+3,y-1,x+3,y+1,X);
    z.loch(x-1,y-1,3,3);z.rect(x,y,3,1,H);z.pix(x-1,y,D);z.pix(x+3,y,S);z.pix(x+4,y,H)}
  }}
});
})();
