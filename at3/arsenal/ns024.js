// NS024 Caetra (Kleiner Rundschild 1). Vorbild: Schild der leichten Krieger Iberiens, 30 bis 90 cm, rund: Holz, hinten von zwei Metallstäben gehalten, mit Leder überzogen, in der Mitte ein runder Metallbuckel, am Riemen über der Schulter getragen. Die Troddeln sind Schmuck nach dem Katalog, nicht belegt.
AT3ARSENALBILD.neu('ns024',{
 satz:'Light, round and tasselled. Two of those stop swords.',
 umriss:(x,y)=>{const a=Math.abs(x),t=(d,o,e)=>d<=1&&y>o&&y<=e||d<=2&&y>o+3&&y<=e-1;return x*x+(y+3)*(y+3)<=80||t(a,4,14)||t(Math.abs(a-6),1,10)},
 vorn(z,q){const f=z.farben,L='#a4633a',H='#cf9057',D='#6b3a22',X='#4a2617',N='#e6c88e',M='#c9a050',G='#f4dc98',S='#7d5a28',T='#a3332b',O='#d2604a',U='#6e1f1d';
  z.rect(-11,-13,23,28,L);
  // Leder: gewölbt, Licht von links oben, umgenähter Rand mit Riemchenstichen
  z.kreis(0,-3,9,D);z.kreis(-1,-4,8,L);z.kreis(0,-3,6,D);z.kreis(0,-3,5,f.stoff);
  z.line(-7,-5,-5,-9,H);z.line(-5,-9,-1,-11,H);z.line(-7,-4,-7,-1,H);z.line(7,-5,7,0,X);z.line(6,1,3,4,X);
  for(const [x,y] of [[0,-10],[5,-8],[7,-3],[5,2],[0,4],[-5,2],[-7,-3],[-5,-8]])z.pix(x,y,N);
  // eingeprägtes Kreuz aus Zacken im bemalten Feld
  for(const [x,y] of [[0,-7],[0,1],[-4,-3],[4,-3],[-3,-6],[3,-6],[-3,0],[3,0]])z.pix(x,y,N);
  // runder Bronzebuckel mit Randscheibe
  z.kreis(0,-3,3,S);z.kreis(0,-3,2,M);z.pix(-1,-5,G);z.pix(-2,-4,G);z.pix(-1,-4,'#fff4cf');z.pix(2,-2,S);z.pix(1,-1,S);
  // drei Troddeln: Bronzehülse, dann rote Wolle, unten ausgefranst
  for(const [x,o,e] of [[-6,4,10],[0,7,14],[6,4,10]]){z.rect(x-2,o,5,e-o+1,T);z.rect(x-1,o,3,2,M);z.pix(x-1,o,G);z.pix(x+1,o+1,S);z.line(x-1,o+2,x-1,e,O);z.line(x+1,o+2,x+1,e,U)}},
 hinten(z,q){const f=z.farben,W='#94704a',V='#b48e60',X='#6b4c30',M='#b08a45',S='#6f5226',D='#4a2617',T='#8f2c26',U='#5e1b19';
  z.rect(-11,-13,23,28,W);for(let x=-6;x<=6;x+=4){z.line(x,-12,x,6,X);z.line(x+1,-11,x+1,5,V)}
  // umgeschlagenes Leder am Rand
  for(let y=-12;y<=6;y++)for(let x=-9;x<=9;x++)if(x*x+(y+3)*(y+3)>58)z.pix(x,y,x+y<-3?'#a4633a':'#6b3a22');
  // zwei Metallstäbe halten die Bretter, dazwischen der Griff; Schulterriemen quer
  for(const y of [-8,1]){z.rect(-7,y,15,2,M);z.rect(-7,y+1,15,1,S);z.pix(-6,y,'#f4dc98');z.pix(6,y,'#f4dc98')}
  z.line(-6,-7,6,0,D);z.line(-6,-6,6,1,D);
  z.rect(-1,-7,4,8,'#33231a');z.rect(-1,-7,3,8,f.leder);for(let y=-6;y<1;y+=2)z.line(-1,y,1,y,D);
  for(const [x,o,e] of [[-6,4,10],[0,7,14],[6,4,10]]){z.rect(x-2,o,5,e-o+1,T);z.rect(x-1,o,3,2,S);z.line(x+1,o+2,x+1,e,U)}}
});
