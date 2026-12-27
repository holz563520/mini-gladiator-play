// NW156 Crown of Thorns and Interest (Streitkolben 5+). Vorbild: erfunden, ein Wucherer hat ihn bestellt: goldener Kugelkopf mit eingeprägter Münze, rundherum steht frei ein Kranz aus zwei verflochtenen Eisenranken mit neun geschmiedeten Dornen, durch den man hindurchsieht; Stiel aus gebläutem Stahl, purpurner Griff, als Knauf eine Münze.
AT3ARSENALBILD.neu('nw156',{
 satz:'Crowned for the interest. It compounds with every swing.',
 spitze:37,
 flaechen:[[11,-14,27,29]],
 male(z,q){const R='#1a1719',G='#d9a53c',C='#ffe9a0',c='#f3c964',S='#9a6a22',s='#66431a',M='#7f8a92',L='#bcc7cc',H='#f4faf9',D='#49535b',T='#2f363d',P='#5e2b5c',p='#8f4a87',U='#3a1a3a',B='#3f5670',b='#7d9ab4',a='#25344a';
  const X=22,rad=(k,r)=>[X+Math.cos(k)*r,Math.sin(k)*r],pkt=(k,r)=>rad(k,r).map(Math.round),TT=2*Math.PI;
  // Stiel aus gebläutem Stahl, läuft durch den Kranz bis zum Kopf, mit Goldringen
  z.rect(0,-2,17,5,R);z.rect(1,-1,16,3,B);z.line(1,-1,16,-1,b);z.line(1,1,16,1,a);for(const x of [4,9]){z.rect(x,-2,2,5,G);z.pix(x,-2,C);z.pix(x+1,-2,c);z.rect(x,2,2,1,s)}
  // Griff: purpurnes Leder mit Golddraht
  z.rect(-12,-2,13,5,R);z.rect(-11,-1,11,3,P);z.line(-11,-1,-1,-1,p);z.line(-11,1,-1,1,U);for(let x=-10;x<0;x+=3){z.pix(x,1,S);z.pix(x+1,0,G);z.pix(x+2,-1,C)}
  z.rect(-1,-3,3,7,R);z.rect(0,-2,1,5,G);z.pix(0,-2,C);z.pix(0,2,S);
  // Knauf: aufgestellte Münze, der Rand geriffelt
  z.poly([[-18,-2],[-16,-4],[-13,-4],[-11,-2],[-11,3],[-13,5],[-16,5],[-18,3]],R);z.poly([[-17,-1],[-15,-3],[-13,-3],[-12,-2],[-12,3],[-13,4],[-15,4],[-17,2]],G);z.line(-17,-1,-15,-3,C);z.pix(-14,-3,C);z.line(-15,3,-13,3,S);z.rect(-15,-1,2,3,S);z.pix(-15,-1,s);z.pix(-14,1,C);
  // Dornen: neun, abwechselnd nach vorn und hinten geneigt; erst alle Ränder, dann das Eisen
  const DO=[];for(let i=0;i<9;i++){const k=i/9*TT;DO.push([rad(k-.16,9),rad(k+.16,9),i?rad(k+(i%2?.12:-.1),i%2?14.4:13.2):[36,0],k])}
  const strich=(A,Z,o)=>{for(let i=0;i<=8;i++){const x=A[0]+(Z[0]-A[0])*i/8,y=A[1]+(Z[1]-A[1])*i/8;o(Math.round(x),Math.round(y),i)}};
  for(const[A,E,Z]of DO)for(const Q of[A,E])strich(Q,Z,(x,y,i)=>i>7?0:z.rect(x-1,y-1,3,3,R));
  // Kranz: zwei Ranken, die sich umeinanderwinden
  for(let i=0;i<120;i++){const k=i/120*TT;for(const v of[0,Math.PI]){const[x,y]=pkt(k,8.5+.95*Math.sin(k*5+v));z.rect(x-1,y-1,3,3,R)}}
  for(const v of[0,Math.PI])for(let i=0;i<160;i++){const k=i/160*TT,w=Math.cos(k*5+v),[x,y]=pkt(k,8.5+.95*Math.sin(k*5+v)),l=-Math.sin(k)-Math.cos(k)*.5;z.pix(x,y,v&&w<0?T:l>.55?L:l>-.35?M:D)}
  for(const[A,E,Z,k]of DO){strich(E,Z,(x,y)=>z.pix(x,y,D));strich(A,Z,(x,y)=>z.pix(x,y,Math.sin(k)<.4?L:M));z.pix(Z[0],Z[1],H)}
  z.pix(36,0,H);z.pix(35,0,H);
  // Luft zwischen Kranz und Kopf: man sieht hindurch
  for(let y=-7;y<8;y++)for(let x=-7;x<8;x++){const e=Math.hypot(x,y);if(e>4.6&&e<6.6&&Math.abs(y)>1&&Math.abs(x)>1)z.loch(X+x,y,1,1)}
  // Goldkopf: Kugel mit Licht von oben links, davor die Münze mit Strich
  for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++)if(x*x+y*y<27)z.pix(X+x,y,R);
  for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const e=x*x+y*y;if(e>17)continue;const l=(-x-y*1.3)/5.2;z.pix(X+x,y,e>11&&l<-.3?s:l>.7?C:l>.2?c:l>-.35?G:S)}
  z.rect(X-1,-1,3,3,S);z.pix(X-1,-1,s);z.line(X,-1,X,1,C);z.pix(X-2,-2,'#ffffff');
  // vier Goldkrallen halten den Kranz am Kopf
  for(const v of[-1,1]){z.rect(X-1,v<0?-8:5,3,4,R);z.rect(X,v<0?-8:5,1,4,v<0?c:S)}z.rect(X+4,-1,4,3,R);z.rect(X+4,0,4,1,G)}
});
