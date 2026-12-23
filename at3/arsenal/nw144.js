// NW144 Bozdogan (Streitkolben 1). Vorbild: osmanischer Reiterkolben, 15.–17. Jh.: ganz aus Stahl, glatte runde Kugel ohne Blätter und Dornen auf dünnem Stahlstiel mit spiralig gedrehtem Mittelstück, Ledergriff, Handschlaufe für den Sattel.
AT3ARSENALBILD.neu('nw144',{
 satz:'No spikes, no edges, no hard feelings.',
 spitze:37,
 flaechen:[[21,-8,16,17]],
 male(z,q){const R='#1d2226',M='#75838b',L='#a9b8be',H='#f4fbfc',D='#4c5961',T='#343f47',G='#c79a4b',B='#6e2f28',E='#a04e3e',K='#43201c',S='#8a6a44';
  const kugel=(cx,cy,r,f)=>{for(let y=-9;y<=9;y++){let a=99,b=-99;for(let x=-9;x<=9;x++)if(x*x+y*y<=r*r){a=Math.min(a,x);b=Math.max(b,x)}if(b>=a)z.rect(cx+a,cy+y,b-a+1,1,f)}};
  // Handschlaufe hinter dem Knauf
  z.line(-13,2,-16,6,S);z.line(-16,6,-16,10,S);z.line(-16,10,-13,12,S);z.line(-13,12,-11,9,S);z.line(-11,9,-12,3,S);
  // dünner Stahlstiel, in der Mitte gedreht
  z.rect(-13,-1,36,3,R);z.line(-12,0,22,0,L);for(let x=10;x<18;x+=2){z.pix(x,0,D);z.pix(x+1,-1,M);z.pix(x,1,T)}
  // Griff: rotes Leder zwischen zwei Messingringen, kleiner Kugelknauf
  z.rect(-10,-2,19,5,R);z.rect(-9,-1,17,3,B);for(let x=-8;x<8;x+=3){z.line(x,1,x+2,-1,E);z.pix(x+1,1,K)}
  z.rect(-10,-2,2,5,G);z.rect(7,-2,2,5,G);z.pix(-10,2,S);z.pix(8,2,S);kugel(-13,0,2.3,R);z.rect(-14,-1,3,3,M);z.pix(-14,-1,H);
  // Kragen unter der Kugel
  z.rect(18,-3,4,7,R);z.rect(19,-2,2,5,M);z.line(19,-2,20,-2,H);z.pix(20,2,D);
  // Kugel: blank, rund, sonst nichts
  kugel(28,0,8.4,R);kugel(28,0,7.4,D);kugel(27,-1,6.4,M);kugel(26,-2,4.3,L);z.rect(24,-5,3,2,H);z.pix(23,-4,H);z.pix(24,-3,H);
  // Widerschein des Bodens und eine einzige Delle
  z.line(31,6,33,4,M);z.line(33,4,34,2,M);z.pix(30,1,D);z.pix(31,1,D);z.pix(31,2,L)}
});
