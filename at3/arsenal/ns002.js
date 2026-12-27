// NS002 Bread Board (Buckler 0+). Vorbild: rundes Schneidebrett aus der Küche, aus zwei Brettern verleimt, mit Saftrille, kurzem Stiel und Loch zum Aufhängen. Jahre voller Messerspuren, eine Kerbe am Rand vom Hackbeil und ein Fleck, der nicht vom Brot ist.
(()=>{const S=(x,y)=>x*x+(y-2)*(y-2)<=60&&!(x<=-5&&y===5),G=(x,y)=>{const a=Math.abs(x);return a<=(y===-11?2:3)&&y>=-11&&y<-4};
AT3ARSENALBILD.neu('ns002',{
 satz:'Bread on Mondays. Fingers the rest of the week.',
 umriss:(x,y)=>S(x,y)||G(x,y),
 vorn(z,q){const M='#c48f52',L='#d9a968',K='#f0cd90',D='#9a6a3a',T='#6b4425',N='#fff0c8',B='#96332a',b='#641f1a';
  z.rect(-10,-13,21,25,M);
  // heller Rand, dunkle Saftrille, ruhige Fläche; Licht oben links
  for(let y=-7;y<=10;y++)for(let x=-8;x<=8;x++){const r=Math.hypot(x,y-2),l=(-x-y+2)/(r||1);z.pix(x,y,r>5.6?(l>-.3?K:L):r>4.5?(l>-.2?T:D):x+y<1?L:M)}
  // Leimfuge zwischen den beiden Brettern
  for(let x=-4;x<=4;x++)z.pix(x,3,D);
  // Messerspuren: drei lange Schnitte, zwei kreuzen sich
  z.line(-3,1,1,-2,N);z.line(-2,-2,1,1,N);z.line(-2,6,1,4,N);z.pix(2,1,T);z.pix(2,4,T);z.pix(-2,1,T);
  // Fleck, von dem niemand spricht
  z.rect(3,0,2,2,B);z.pix(4,1,b);z.pix(3,5,B);
  // Stiel mit Loch
  z.rect(-3,-11,7,6,L);z.rect(-2,-10,1,6,K);z.rect(2,-10,2,5,D);z.pix(-1,-5,K);z.pix(0,-5,L);z.pix(1,-5,M);z.rect(0,-9,2,2,'#2a1a10');z.rect(0,-7,2,1,N)},
 hinten(z,q){const M='#a87746',L='#c49258',D='#825630',T='#452b18',E='#8d999d',e='#d3dcdd';
  z.rect(-10,-13,21,25,M);for(let y=-7;y<=10;y++)for(let x=-8;x<=8;x++){const r=Math.hypot(x,y-2),l=(-x-y+2)/(r||1);z.pix(x,y,r>5.8?(l>.2?L:D):(y===-2||y===6)&&x%4?D:M)}
  z.rect(-3,-11,7,6,M);z.rect(-2,-10,1,6,L);z.rect(2,-10,2,5,D);z.rect(-1,-9,2,2,'#1f130c');
  // Fuge mit Eisenklammer, darüber der Ledergriff
  for(let x=-6;x<=6;x++)z.pix(x,3,T);z.rect(0,5,1,3,E);z.pix(0,5,e);z.rect(-1,5,3,1,E);z.pix(-1,5,e);
  z.rect(-5,-1,11,4,T);z.rect(-5,-1,11,2,z.farben.leder);z.pix(-5,-1,e);z.pix(5,-1,e)}
})})();
