// NS085 Figure Eight (Turmschild 1+). Vorbild: der Achterschild der ägäischen Bronzezeit (Schildfresken von Knossos, Tiryns und Mykene, 15. bis 13. Jh. v. Chr.): geschecktes Rinderfell, in der Mitte eingezogen, darüber ein Längsgrat aus Holz, ringsum eine vernähte Kante, getragen am Schulterriemen.
(function(){
// zwei Rundungen, die untere größer; k = Abstand von der Mitte der eigenen Rundung (1 = Rand)
const oben=(x,y)=>Math.hypot(x/11.5,(y+11.2)/11.2),unten=(x,y)=>Math.hypot(x/13.3,(y-9.6)/12.8),da=(x,y)=>oben(x,y)<=1||unten(x,y)<=1;
const rand=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].reduce((m,[a,b])=>{for(let i=1;i<4;i++)if(!da(x+a*i,y+b*i))return Math.min(m,i);return m},4);
const alle=f=>{for(let y=-23;y<=23;y++)for(let x=-14;x<=14;x++)if(da(x,y))f(x,y,unten(x,y)<oben(x,y)?1:0)};
// Licht: jede Rundung ist gewölbt, oben links hell, unten rechts dunkel
const licht=(x,y,i)=>x/13+(y-(i?9.6:-11.2))/12.5;
AT3ARSENALBILD.neu('ns085',{
 satz:'It has a waist. After the first axe, so will you.',
 umriss:da,
 vorn(z,q){const f=z.farben,W=['#eadcbd','#fbf2dc','#c7b18a'],B=['#74412a','#965a39','#50291b'],D='#331c13',G=['#c08b45','#f0cd84','#805426'];
  // geschecktes Fell: längliche Flecken wie auf den Fresken
  const F=[[-7,-15,3.2,4],[6,-17,3,2.6],[7,-8,3.4,3.8],[-6,-5,2.8,2.4],[-8,6,3.4,3.2],[7,5,2.6,2.6],[-5,15,3.6,3.2],[8,13,3.6,4],[-1,20,2.4,1.4]];
  alle((x,y,i)=>{const l=licht(x,y,i),s=l<-.75?1:l>.7?2:0,fl=F.some(([a,b,r,h])=>Math.hypot((x-a)/r,(y-b)/h)<=1+((x*5+y*3+90)%4)*.04);z.pix(x,y,(fl?B:W)[s])});
  for(const [x,y] of [[-3,-18],[-9,-9],[4,-12],[3,9],[-3,9],[4,17],[-10,12],[11,7]])z.pix(x,y,B[0]);
  for(const [x,y] of [[-4,-11],[4,-6],[-5,3],[4,12],[-8,18],[9,-13]]){z.pix(x,y,W[2]);z.pix(x,y+1,W[2])}
  // vernähte Kante: Lederstreifen mit hellen Stichen
  alle((x,y)=>{const r=rand(x,y);if(r===2)z.pix(x,y,(x+y+60)%3===0?'#f6e7c0':x+y*.4<0?'#a5603a':'#7c4227');if(r===3&&x>0)z.pix(x,y,W[2])});
  // Taille: gebundenes Band in der Farbe des Hauses
  for(let x=-7;x<=7;x++)if(da(x,-1)){z.pix(x,-3,D);z.rect(x,-2,1,3,f.stoff);z.pix(x,1,D)}for(const x of [-5,-3,3,5]){z.pix(x,-2,'#f1dfb2');z.pix(x,0,'#f1dfb2')}
  // Längsgrat, oben und unten spitz auslaufend, rund gewölbt, mit Bronzenägeln
  z.rect(-2,-18,5,36,D);z.rect(-1,-20,3,40,D);z.rect(-1,-18,3,36,G[0]);z.rect(-1,-18,1,36,G[1]);z.rect(1,-18,1,36,G[2]);z.pix(0,-19,G[1]);z.pix(0,18,G[2]);
  for(const y of [-14,-8,5,12]){z.rect(-1,y,3,1,G[2]);z.pix(0,y-1,'#fff3c8')}
  // Buckel in der Taille
  z.kreis(0,-1,4,D);z.kreis(0,-1,3,G[0]);z.kreis(-1,-2,1,G[1]);z.pix(-1,-2,'#fffbe6');z.pix(2,1,G[2]);z.pix(1,2,G[2]);z.pix(2,0,G[2]);z.pix(0,2,G[2])},
 hinten(z,q){const f=z.farben,W=['#c9a679','#dfc097','#a17f55'],D='#3f2717',H=['#8f6038','#bd8a55','#61401f'];
  alle((x,y,i)=>{const l=-licht(x,y,i);z.pix(x,y,W[l<-.8?1:l>.75?2:0])});
  // Fleischseite: Adern und Falten
  for(const [a,b,c,d] of [[-8,-16,-5,-12],[5,-18,7,-13],[8,-8,5,-5],[-9,5,-6,9],[7,6,10,11],[-6,16,-3,19],[5,16,7,18]]){z.line(a,b,c,d,W[2]);z.line(a+1,b,c+1,d,W[1])}
  // umgeschlagene Kante mit Rute und Bindungen
  alle((x,y)=>{const r=rand(x,y);if(r===2)z.pix(x,y,(x*2+y+90)%5===0?'#f0dfb6':H[1]);if(r===3)z.pix(x,y,H[2])});
  // Holzkreuz: Längsstab, je ein Querstab in jeder Rundung, mit Riemen gebunden
  for(const [y,h] of [[-12,9],[10,11]]){z.rect(-h,y,h*2+1,3,H[0]);z.rect(-h,y,h*2+1,1,H[1]);z.rect(-h,y+3,h*2+1,1,D)}
  z.rect(-2,-19,5,38,D);z.rect(-1,-19,3,38,H[0]);z.rect(-1,-19,1,38,H[1]);
  for(const y of [-11,11]){z.line(-3,y-2,3,y+3,'#efdcb0');z.line(3,y-2,-3,y+3,'#efdcb0')}
  // Schulterriemen von Querstab zu Querstab, Griff in der Taille
  z.line(-8,-9,-6,0,D);z.line(-7,-9,-5,0,f.leder);z.line(-6,-9,-4,0,f.leder);z.line(-5,0,-7,9,f.leder);z.line(-4,0,-6,9,f.leder);z.line(-6,1,-8,9,D);
  z.rect(-4,-3,9,6,D);z.rect(-3,-2,7,4,f.leder);z.rect(-3,-2,7,1,'#b17e4b');for(const x of [-1,1])z.line(x,-1,x,1,D)}
});
})();
