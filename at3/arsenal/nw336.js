// NW336 Bone Crescent (Bogen 5+). Vorbild: frei erfunden nach Bogenplatten aus Geweih, wie sie steppenländische Kompositbögen versteiften: hier besteht der ganze Bogen aus polierten Hirschgeweihstücken, mit roter Sehne aneinandergebunden, zusammen ein Halbmond; an jedem Arm steht noch ein Spross, die Enden sind als Rabenköpfe geschnitzt.
AT3ARSENALBILD.neu('nw336',{
 satz:'The ravens on the tips pick the target. You just hold it.',
 spitze:10,
 flaechen:[[4,-20,12,16],[4,5,12,16]],
 male(z,q){const R='#1b1411',B='#dccba4',W='#fbf3dc',H='#eaddbd',N='#a58f68',D='#75603f',r='#8e2a26',T='#c9564a',K='#25262e',k='#4a4f60',G='#d9a441',C='#ffe39a';
  // Arm als Kurve [x, y, halbe Dicke]: in der Mitte dick, zu den Enden dünn wie ein Mond; jeder Punkt kennt Weg und Seite
  const P=[[5.5,0,1.5],[8,3.5,2],[10.4,8,2.6],[10,13,2.5],[6.5,17.5,2],[1.5,20.6,1.5],[-4,22.4,1.1]],m=new Map();let w=0,ox=5.5,oy=0;
  for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let j=0;j<=14;j++){const t=j/14,f=n=>.5*(2*b[n]+(c[n]-a[n])*t+(2*a[n]-5*b[n]+4*c[n]-d[n])*t*t+(3*b[n]-a[n]-3*c[n]+d[n])*t*t*t),x=f(0),y=f(1),u=b[2]+(c[2]-b[2])*t,l=Math.hypot(x-ox,y-oy);const nx=l?(y-oy)/l:1,ny=l?-(x-ox)/l:0;w+=l;ox=x;oy=y;
   for(let X=Math.floor(x-3);X<=x+4;X++)for(let Y=Math.floor(y-3);Y<=y+4;Y++){const e=Math.hypot(X-x,Y-y);if(e>u+.2)continue;const n=X+','+Y,o=m.get(n);if(!o||e<o[4])m.set(n,[X,Y,w,((X-x)*nx+(Y-y)*ny)/u,e])}}}
  // Sprosse: zwei je Arm, gebogen, blanke Spitze
  const S=[[[12,6],[14,6],[16,7],[17,9],[17,11]],[[10,16],[12,17],[13,19]]];
  for(const s of[1,-1]){
   for(const L of S)L.forEach(([x,y],i)=>i<L.length-1?z.rect(x-1,s*y-1,3,3,R):z.rect(x-1,s*y-1,2+(L.length>3?1:0),3,R));
   for(const[x,y]of m.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!m.has((x+a)+','+(y+b)))z.pix(x+a,s*(y+b),R);
   for(const L of S){L.forEach(([x,y],i)=>{z.pix(x,s*y,i>L.length-2?W:H);if(i<L.length-1&&L[i+1][1]!==y)z.pix(x+1,s*y,i?H:B)});z.pix(L[0][0]-1,s*L[0][1],B)}
   // Geweih: Rücken blank, Bauch dunkel und längs gefurcht; alle neun Schritte eine rote Sehnenbindung
   for(const[x,y,g,v]of m.values()){const i=Math.floor(g)%9,b=g>5&&i>6;z.pix(x,s*y,b?(i===7?T:r):v>.45?(s<0?W:H):v<-.5?N:(x*3+y*5)%11===0?D:v>0?H:B)}
   // Rabenkopf: schaut nach vorn, der Schnabel hakt sich, darunter die Sehnenkerbe
   z.poly([[-7,21],[-4,21],[-2,23],[1,24],[3,26],[2,28],[0,27],[-3,28],[-6,28],[-8,26]].map(([x,y])=>[x,s<0?1-y:y]),R);
   const p=(x,y,f)=>z.pix(x,s*y,f);for(const[y,a,b]of[[22,-6,-5],[23,-6,-3],[24,-7,-2],[25,-7,-1],[26,-6,-2]])for(let x=a;x<=b;x++)p(x,y,x-a<1?k:K);
   p(-5,26,k);p(-4,26,k);p(-4,24,C);p(-3,25,k);for(const x of[-1,0,1])p(x,25,x<0?G:C);p(1,26,G);p(2,26,G);p(-1,26,'#8a5f22');p(0,26,'#8a5f22');
   // Goldring am Hals
   p(-6,21,R);p(-5,21,C);p(-4,21,G);p(-3,21,G);p(-3,22,G);p(-4,22,C)}
  // Griff: ein quer gelegtes Knochenstück, mit schwarzem Leder und Golddraht umwickelt
  z.rect(3,-5,6,11,R);z.rect(4,-4,4,9,'#33262a');for(let y=-3;y<4;y+=2){z.line(4,y+1,7,y,G);z.pix(7,y,C)}z.line(4,-4,7,-4,B);z.line(4,4,7,4,N)}
});
