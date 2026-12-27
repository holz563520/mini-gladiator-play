// NS091 Testudo Tile (Turmschild 3). Vorbild: der Schild der Legion in der Schildkröte (Reliefs der Trajanssäule), hier als einzelner Dachziegel gebaut: Umriss einer römischen Tegula mit hochgezogenen Leisten an beiden Seiten und schmaler Zunge unten, die über den Nachbarn greift. Ganz mit vernieteten Eisenschienen beschlagen, flacher eckiger Buckel, aufgemalte Platznummer, oben ein Schwall Pech.
(()=>{const u=(x,y)=>{const a=Math.abs(Math.round(x));y=Math.round(y);return y>=-16&&y<=13&&a<=12||y>13&&y<=19&&a<=6||y<-16&&y>=-22&&a>=8&&a<=12};
AT3ARSENALBILD.neu('ns091',{
 satz:'One of forty. The other thirty-nine ran.',
 umriss:u,
 vorn(z,q){const f=z.farben,D='#14181a',M='#6c777d',L='#97a4a9',H='#d2dcdd',S='#475157',K='#2b3236',F=f.stoff,rost='#8a4c2b',C='#e6d3a0',c='#b39b66',G='#c39243';
  z.rect(-13,-23,27,44,M);
  // drei breite Eisenschienen, jede liegt über der unteren
  const Y=[-16,-8,4,13];
  for(let i=2;i>=0;i--){const a=Y[i],e=Y[i+1];z.rect(-12,a,25,e-a+1,M);for(let y=a;y<=e;y++){z.rect(-9,y,3,1,L);z.rect(4,y,3,1,S);z.rect(7,y,3,1,K)}z.rect(-9,a+1,18,1,H);z.rect(-9,e-1,18,1,S);z.rect(-9,e,18,1,D)}
  // Farbfeld auf der mittleren Schiene, abgewetzt
  z.rect(-8,-6,16,9,F);z.rect(-8,-6,3,9,'#ffffff30');z.rect(5,-6,3,9,'#00000050');z.rect(-8,-6,16,1,C);z.rect(-8,2,16,1,c);for(const [x,y,b] of [[-8,1,2],[6,-6,2]])z.rect(x,y,b,1,L);
  // Leisten der Tegula: hoch, mit Licht außen links, Schatten nach innen
  for(const s of [-1,1]){const x=s<0?-12:9;z.rect(x,-22,4,36,s<0?L:M);z.rect(x,-22,1,36,s<0?H:L);z.rect(x+1,-22,1,36,s<0?H:L);z.rect(x+3,-22,1,36,S);z.rect(s<0?-8:8,-16,1,30,D);z.rect(x,-21,4,1,H);
   for(const y of [-17,-9,-1,7]){z.rect(x+1,y,2,2,D);z.pix(x+1,y,'#eef4f3')}}
  z.rect(-12,12,4,1,S);z.rect(9,12,4,1,S);
  // Zunge: greift über den Nachbarn
  z.rect(-6,14,13,6,M);z.rect(-6,14,3,4,L);z.rect(4,14,3,4,S);z.rect(-6,14,13,1,D);z.rect(-6,15,13,1,H);z.rect(-6,18,13,1,S);for(const x of [-3,3]){z.pix(x,17,D);z.pix(x,16,'#eef4f3')}
  // Nieten der Schienen
  for(const x of [-6,6]){z.pix(x+1,-11,D);z.pix(x,-12,'#eef4f3')}
  // Platznummer XIV, mit dem Pinsel gemalt
  z.line(-5,7,-2,10,C);z.line(-2,7,-5,10,c);z.rect(0,7,1,4,C);z.line(2,7,3,10,C);z.line(5,7,4,10,c);
  // flacher, eckiger Buckel
  z.rect(-5,-7,11,11,D);z.rect(-4,-6,9,9,S);z.rect(-4,-6,9,1,H);z.rect(-4,-6,1,9,L);for(const [x,y] of [[-3,-5],[3,-5],[-3,1],[3,1]])z.pix(x,y,G);z.rect(-2,-5,5,7,D);z.rect(-2,-5,4,6,L);z.rect(-2,-5,3,3,H);z.rect(1,-1,1,2,M);z.pix(-1,-4,'#ffffff');
  // was von oben kam: Pech über der ersten Schiene, etwas Rost
  z.poly([[-4,-17],[7,-17],[7,-12],[5,-12],[4,-8],[2,-8],[1,-13],[-3,-14]],'#17130f');z.line(-1,-15,2,-15,'#5a5046');z.pix(3,-11,'#5a5046');
  for(const [x,y] of [[6,11],[-7,5]]){z.pix(x,y,rost);z.pix(x+1,y,rost);z.pix(x,y+1,'#5d3019')}
 },
 hinten(z,q){const f=z.farben,W='#9a7549',V='#bb945f',X='#6f5131',D='#2a1a10',E='#7b878c',e='#4a545a',H='#c6d0d1';
  z.rect(-13,-23,27,44,W);
  // verleimte Bretterlagen
  for(const x of [-6,0,6]){z.rect(x,-20,1,42,X);z.rect(x+1,-20,1,42,V)}for(const [x,y] of [[-8,-14],[3,-10],[-3,6],[8,2],[4,14],[-9,8]])z.line(x,y,x,y+4,X);
  // umgeschlagene Eisenleisten
  for(const x of [-12,10]){z.rect(x,-22,3,36,e);z.rect(x,-22,1,36,E);for(const y of [-17,-9,-1,7])z.pix(x+1,y,H)}z.rect(-6,18,13,2,e);
  // Nietenden der Schienen
  for(const x of [-6,6]){z.pix(x+1,-13,D);z.pix(x,-14,E)}
  // zwei Querleisten, dazwischen das Loch hinter dem Buckel mit dem waagrechten Griff
  for(const y of [-11,10]){z.rect(-9,y-1,19,4,D);z.rect(-9,y,19,2,'#80592f');z.rect(-9,y,19,1,V);z.pix(-7,y,H);z.pix(7,y,H)}
  z.rect(-4,-6,9,9,D);z.rect(-3,-5,7,7,'#17120e');z.rect(-8,-3,17,4,D);z.rect(-8,-2,17,2,f.leder);z.rect(-8,-2,17,1,'#a5794c');z.pix(-7,-2,H);z.pix(7,-2,H)}
})})();
