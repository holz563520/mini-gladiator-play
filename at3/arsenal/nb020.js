// NB020 Mail Skirt (Metall 1+): Schurz aus Kettengeflecht in drei Bahnen, gezackter Saum mit Messingringen, Ledergurt.
AT3ARSENALBILD.neu('nb020',{
 satz:'Ten thousand rings and not one proposal.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,H=p.hell(f.met,.3),D=p.tief(f.met,.32),M='#c79a4a';
  // Bahn: unten spitze Zacken; Ringe in versetzten Reihen, jede vierte Reihe hell
  const bahn=(nr,x0,x1)=>{z.teil('behang',nr,-27);const l=x=>14-[0,1,2,1][(x+24)%4];for(let x=x0;x<x1;x++){z.r(x,-29,1,l(x)+2,f.k)}if(x0===-11)z.r(-12,-28,1,12,f.k);if(x1===11)z.r(11,-28,1,12,f.k);
   for(let x=x0;x<x1;x++)for(let y=0;y<l(x);y++){const v=(x+(y&1)+40)%2;z.r(x,-28+y,1,1,y===l(x)-1?M:v?(y%4<2?H:f.met):(y%4===3?p.tief(D,.2):D))}};
  bahn(0,-11,-3);bahn(2,4,11);bahn(1,-4,5);
  z.teil('band');p.band(z,-32,5,'#5b4230');for(let x=-9;x<10;x+=3)z.r(x,-30,1,1,M);
  if(back){z.r(-10,-30,20,1,'#4a3526');return}
  p.schnalle(z,-3,-33,6,7,H,'#2c2018');z.r(-1,-30,4,1,'#f1f4ea');z.r(-2,-32,1,5,'#3d2c20')}
});
