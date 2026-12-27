// NW145 Morning Star (Streitkolben 1+). Vorbild: Morgenstern des 15. und 16. Jh., Schweiz und Süddeutschland: geschmiedete Eisenkugel, aus der nach allen Seiten lange vierkantige Dornen stehen, auf einem Holzschaft, den zwei angenagelte Eisenfedern gegen Hiebe schützen. Die Dornen sind ungleich nachgesetzt, einer ist verbogen.
AT3ARSENALBILD.neu('nw145',{
 satz:'Points in every direction, like his arguments.',
 spitze:37,
 flaechen:[[12,-14,25,29]],
 male(z,q){const R='#1d1f23',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#eef5f5',L='#b7c3c8',M='#87949b',D='#5a666e',T='#3b444c',W='#9a6a3c',w='#c2925a',V='#6b4526',B='#7b3a2c',b='#a85a42',v='#4e231c',N='#a59a86';
  // Schaft mit Lederwicklung und zwei Eisenfedern bis zur Kugel
  for(let x=-12;x<19;x++){p(x,-1,w);p(x,0,W);p(x,1,V)}for(const x of[9,-11])p(x,0,V);
  for(let x=-8;x<8;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+30)%4===0?v:y<0?b:B);
  for(let y=-2;y<3;y++){p(-14,y,D);p(-13,y,y<0?L:M)}p(-13,-2,H);
  for(let x=10;x<19;x++){p(x,-2,L);p(x,2,D);if(x%4===3){p(x,-2,H);p(x,2,T)}}for(let y=-2;y<3;y++)p(10,y,y<0?H:M);
  // Dornen: vierkantig, oben hell, unten dunkel, Fuß breit; der hintere untere ist krumm
  const dorn=(x,y,dx,dy,n)=>{for(let i=0;i<=n;i++){const k=i<n*.4?1:0,X=Math.round(x+dx*i),Y=Math.round(y+dy*i),q=Math.abs(dx)>Math.abs(dy);for(let j=-k;j<=k;j++)p(X+(q?0:j),Y+(q?j:0),i===n?H:j<0?H:j?D:L)}};
  const X=25,m=.72;dorn(X,-6,0,-1,7);dorn(X,6,0,1,7);dorn(X+6,0,1,0,5);dorn(X+4,-4,m,-m,7);dorn(X+4,4,m,m,7);dorn(X-4,-4,-m,-m,7);dorn(X-4,4,-m,m,5);p(X-9,8,L);p(X-10,8,H);
  // Kugel
  const h=[2,4,5,6,6,6,6,6,5,4,2];for(let y=-5;y<6;y++)for(let x=-h[y+5];x<=h[y+5];x++){const s=x*.6+y*1.1;p(X+x,y,s<-5?L:s<1.5?M:s<5?D:T)}
  p(X-2,-4,H);p(X-3,-3,H);p(X-1,-4,H);
  // Dornen, die auf uns zu zeigen: heller Punkt mit Schatten
  for(const [x,y] of[[-3,0],[2,-3],[2,2]]){p(X+x,y,H);p(X+x+1,y,L);p(X+x,y+1,D);p(X+x+1,y+1,R);p(X+x-1,y,L);p(X+x,y-1,L);p(X+x+1,y-1,M)}
  for(const [x,y,c] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<37&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);
  for(const [x,y,c] of G.values())z.pix(x,y,c)}
});
