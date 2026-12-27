// NW173 Maul of the Quarry (Hammer 4). Erfunden, nach römischen Säulen aus weißem Marmor mit blauen Adern: Der Kopf ist ein Stück einer kannelierten Säule, unten mit Fußwulst als Schlagfläche, oben schräg abgebrochen, zwei Bronzeringe halten es zusammen; der Stiel aus Olivenholz steckt quer hindurch und ist vorn verkeilt.
AT3ARSENALBILD.neu('nw173',{
 satz:'Load-bearing marble. The load is usually a head.',
 spitze:40,
 flaechen:[[20,-15,20,31]],
 male(z,q){const R='#1f1c1d',W='#fbfaf4',L='#e6e4dc',M='#c6c6c2',D='#9698a0',S='#6d707c',A='#5f7592',a='#8fa3b8',G='#c98d3c',N='#ffe09a',g='#80531f',P='#5d9582',H='#93683c',h='#c79a62',X='#5b3b20',T='#3d4c5f',t='#6f86a0';
  // Stiel aus Olivenholz mit dunkler Maserung, Griff in blaugrauem Leder, Bronzekappe hinten
  z.rect(-14,-2,39,5,R);z.rect(-13,-1,37,3,H);z.line(-13,-1,23,-1,h);z.line(-13,1,23,1,X);z.line(9,0,12,0,X);z.pix(14,0,X);z.pix(15,-1,H);
  z.rect(-9,-2,16,5,R);z.rect(-8,-1,14,3,T);for(let x=-7;x<5;x+=3)z.line(x,1,x+2,-1,t);z.line(-8,-1,-8,1,G);z.line(5,-1,5,1,G);z.pix(-8,-1,N);z.pix(5,-1,N);
  z.rect(-16,-3,4,7,R);z.rect(-15,-2,2,5,G);z.line(-15,-2,-15,1,N);z.pix(-14,2,g);
  // Ab hier der Kopf: alles drei Bildpunkte weiter vorn
  const s=z,k=3;z={pix:(x,y,c)=>s.pix(x+k,y,c),rect:(x,y,w,h,c)=>s.rect(x+k,y,w,h,c),line:(a,b,c,d,f)=>s.line(a+k,b,c+k,d,f),poly:(p,c)=>s.poly(p.map(([x,y])=>[x+k,y]),c),loch:(x,y,w,h)=>s.loch(x+k,y,w,h)};
  // Säulenstück quer zum Stiel: Umriss mit schräger Bruchkante oben und Wulst unten
  z.poly([[20,-9],[22,-12],[24,-11],[26,-14],[29,-12],[32,-9],[34,-8],[34,9],[37,11],[37,15],[35,16],[19,16],[17,15],[17,11],[20,9]],R);
  // Kanneluren: je Spalte Licht und Schatten, Licht von links oben
  const F=[L,W,M,D,W,L,D,W,M,S,L,D],oben=[-7,-8,-10,-10,-9,-12,-12,-11,-9,-8,-7,-7];
  for(let i=0;i<12;i++)for(let y=oben[i];y<9;y++)z.pix(21+i,y,F[i]);
  // Bruchfläche: rau und hell
  oben.forEach((y,i)=>{z.pix(21+i,y,i%3===2?M:W);if(i%2)z.pix(21+i,y+1,L)});
  // blaue Adern laufen quer durch den Stein
  for(const [x,y,c] of [[22,-3,a],[23,-2,A],[24,-1,A],[25,0,A],[26,0,a],[27,1,A],[28,2,A],[29,3,A],[30,3,a],[26,1,a],[25,2,A],[24,3,a],[22,-6,a],[23,-5,A],[24,-5,A],[25,-4,a],[26,-8,a],[27,-9,A],[28,-8,A],[29,-7,a],[29,7,a],[28,6,A],[27,6,A],[26,7,a],[31,-4,A],[31,-5,a],[22,7,A],[23,6,a]])z.pix(x,y,c);
  // Fuß: Wulst und Platte
  z.rect(20,9,14,1,D);z.rect(19,10,16,2,L);z.line(19,10,33,10,W);z.line(19,12,35,12,S);z.rect(18,13,18,2,M);z.line(18,13,34,13,W);z.line(19,14,34,14,D);z.pix(23,11,A);z.pix(24,11,a);z.pix(30,14,A);z.pix(29,13,a);z.loch(17,14,1,2);
  // abgeplatzte Ecke am Fuß
  z.pix(34,15,R);z.pix(35,14,R);z.pix(35,13,S);
  // zwei Bronzeringe mit Grünspan
  for(const y of [-6,6]){z.rect(19,y-1,16,4,R);z.rect(20,y,14,2,G);z.line(20,y,31,y,N);z.line(23,y+1,33,y+1,g);z.pix(25,y+1,P);z.pix(30,y,P);z.pix(22,y,'#fff4cf')}
  // Stielende vorn: Bronzeplatte um das Loch, Holz mit Keil
  z.rect(19,-3,3,7,R);z.rect(20,-2,2,5,G);z.line(20,-2,20,2,N);z.rect(33,-3,4,7,R);z.rect(33,-2,2,5,G);z.line(33,-2,34,-2,N);z.line(34,0,34,2,g);z.rect(35,-1,2,3,H);z.pix(35,-1,h);z.pix(36,-1,h);z.pix(35,0,N);z.pix(36,0,g);z.pix(36,1,X)}
});
