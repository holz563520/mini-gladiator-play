// NW325 Pictish Crook (Bogen 1+). Vorbild: kurze, stark gekrümmte Bogen, wie sie auf Steinen der Pikten in Schottland vorkommen; die beiden Enden rollen sich hinter der Sehnenkerbe nach vorn ein wie ein Hirtenstab (die Schnecke ist auch das liebste Muster dieser Steine). Esche, Bänder in Waidblau, Zwingen aus Bronze.
AT3ARSENALBILD.neu('nw325',{
 satz:'For shepherds with opinions about other shepherds.',
 spitze:12,
 flaechen:[[3,-17,10,13],[3,4,10,13]],
 male(z,q){const R='#23160e',W='#96663a',V='#c8935a',H='#eabf86',X='#5f3d22',B='#2f5f86',BH='#6fa3c4',C='#b98236',G='#efc66e',S='#dccb9f',L='#5a2f26',LH='#8f5342';
  for(const s of [1,-1]){const o=s<0?-1:0,p=(x,y,f)=>z.pix(x,(y+.01)*s+o,f);
   // Mittellinie des Arms: vom Griff in einem Bogen zur Kerbe, dann eine Schnecke nach vorn
   const P=[];for(let k=0;k<=60;k++){const t=k/60,u=1-t;P.push([u*u*u*7+3*u*u*t*14+3*u*t*t*11+t*t*t*-3,u*u*u*3+3*u*u*t*9+3*u*t*t*17+t*t*t*21,1.7-t*.6])}
   for(let k=0;k<=80;k++){const t=k/80,a=Math.PI+.75-t*(Math.PI*2+.6),r=4.5-t*2.4;P.push([.6+Math.cos(a)*r,24.8+Math.sin(a)*r-(1-t)*.9,1.05-t*.15])}
   const D=(d,f)=>{for(const [x,y,b] of P){const w=b+d;for(let yy=Math.ceil(y-w);yy<=y+w;yy++)for(let xx=Math.ceil(x-w);xx<=x+w;xx++)if((xx-x)**2+(yy-y)**2<=w*w+.1)p(xx,yy,f)}};
   D(1,R);D(0,W);
   // Licht auf dem Rücken, Schatten am Bauch
   P.forEach(([x,y,b],i)=>{if(i<58&&i>4){p(Math.round(x+b-.6),Math.round(y),i%19<14?V:H);p(Math.round(x-b+.6),Math.round(y),X)}else if(i>70&&i<135)p(Math.round(x),Math.round(y),i%9<6?V:H)});
   // blaue Bänder, das mittlere breit
   for(const [k,n] of [[14,1],[26,3],[42,1]])for(let j=0;j<n*2;j++){const [x,y,b]=P[k+j];for(let i=-2;i<=2;i++)if(Math.abs(i)<=b)p(Math.round(x+i),Math.round(y),i>0?BH:B)}
   // Kerbe: Wicklung der Sehne, Zwinge aus Bronze davor
   z.rect(-5,s>0?20:-22,4,3,R);z.rect(-5,s>0?21:-22,4,1,S);z.pix(-4,s>0?22:-21,S);z.pix(-2,s>0?20:-21,C);z.pix(-1,s>0?20:-21,G)}
  // Griff: dunkles Leder, zwei Zwingen
  z.rect(4,-5,7,10,R);z.rect(5,-4,5,8,L);for(let y=-3;y<3;y+=2)z.line(5,y+1,9,y,LH);
  for(const y of [-5,4]){z.rect(4,y,7,1,C);z.pix(9,y,G);z.pix(8,y,G)}}
});
