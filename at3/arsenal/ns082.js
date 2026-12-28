// NS082 Coffin Lid (Turmschild 0+). Vorbild: Deckel eines Brettersargs, an den Schultern breit, zum Fuß hin schmal; drei Bretter, ringsum eine aufgesetzte Leiste, sechs geschmiedete Nägel mit eckigen Köpfen, zwei davon beim Aufbrechen krumm über die Kante gezogen. Von innen zerkratzt.
(function(){
const D='#2a1a11',H=['#85603f','#94704c','#6f4e33'],N=['#7a5539','#8a6444','#64442d'],L=['#a07649','#cb9f69','#6e4b2d'],e='#c3ccce',E='#78868b',s='#394348',X='#dcb884';
// halbe Breite: Kopfende, Schulter, Fuß
const hb=y=>y<-22||y>22?-1:y<-10?6+(y+22)*.62:13.4-(y+10)*.215;
// links unten ist beim Aufhebeln die Ecke gesplittert
const bruch=(x,y)=>x<-1&&y>18+[0,2,1,3][(x+40)%4]*.6+(x+6)*.9;
const nagel=(x,y)=>x>=12&&x<=16&&(y===-8||y===-9)||x>=15&&x<=16&&y<=-9&&y>=-13||x<=-9&&x>=-14&&(y===4||y===5)||x<=-13&&x>=-14&&y>=4&&y<=8;
const da=(x,y)=>Math.abs(x)<=hb(y)&&!bruch(x,y)||nagel(x,y);
const holz=(z,m)=>{for(let y=-22;y<=22;y++)for(let x=-14;x<=14;x++){const u=m?-x:x;if(Math.abs(u)>hb(y))continue;const C=u>-5&&u<4?N:H;
  z.pix(x,y,u===-5||u===4?'#442c1c':u===-4||u===5?C[1]:(u+20)%4===1&&(y+u*5+60)%17<7?C[2]:C[0])}};
const krumm=(z,m)=>{const p=(x,y,c)=>z.pix(m*x,y,c);for(let x=11;x<=16;x++){p(x,-9,e);p(x,-8,E)}for(let y=-13;y<=-9;y++){p(15,y,e);p(16,y,E)}for(let x=-14;x<=-9;x++){p(x,4,e);p(x,5,E)}for(let y=4;y<=8;y++){p(-14,y,E);p(-13,y,e)}};
AT3ARSENALBILD.neu('ns082',{
 satz:'Six nails. He got out anyway.',
 umriss:(x,y)=>da(Math.round(x),Math.round(y)),
 vorn(z,q){const f=z.farben;z.rect(-17,-23,34,46,D);holz(z);
  // aufgesetzte Leiste: Licht oben links, Schatten unten rechts, innen ein Schatten
  for(let y=-22;y<=22;y++)for(let x=-14;x<=14;x++){const h=hb(y),a=Math.abs(x),t=Math.min(h-a,y+22,22-y);if(a>h||t>=4)continue;z.pix(x,y,t>=3?(x<0&&y>-19?'#5a3d27':'#442c1c'):x<0&&t>=2||y<-19&&t<2?L[1]:x>0&&t<2||y>20?L[2]:L[0])}
  // Namensschild aus Messing, der Name ist durchgestrichen
  z.rect(-6,-15,13,8,D);z.rect(-5,-14,11,6,'#c0944a');z.rect(-5,-14,11,1,'#f3d88f');z.rect(-5,-9,11,1,'#83602a');for(const x of [-3,-1,0,2,4])z.line(x,-12,x,-11,'#4a3210');z.line(-4,-11,5,-12,'#9c2c20');
  // Trauerflor in der Farbe des Hauses, quer gebunden, mit Knoten und zwei Enden
  z.rect(-8,-3,17,4,f.stoff);z.rect(-8,-3,17,1,'#d8c7a4');z.rect(-8,1,17,1,D);
  z.poly([[0,1],[5,1],[8,11],[4,8],[1,10]],D);z.poly([[0,1],[4,1],[6,9],[4,7],[1,9]],f.stoff);z.rect(0,-4,5,6,D);z.rect(1,-3,3,4,f.stoff);z.pix(1,-3,'#d8c7a4');z.pix(2,-3,'#d8c7a4');
  // Graberde am Fußende, ein Spatenkratzer
  for(const [x,y,w] of [[-3,15,3],[-4,16,7],[-3,17,8]])z.rect(x,y,w,1,'#4a3524');z.pix(0,14,'#4a3524');z.pix(2,16,'#73593b');z.pix(-2,17,'#73593b');z.line(-4,6,-1,11,X);
  // frische Splitterkante
  for(let y=12;y<=22;y++)for(let x=-10;x<=0;x++)if(da(x,y)&&!da(x-1,y+1)&&Math.abs(x-1)<hb(y+1))z.rect(x,y-1,2,2,(x+y)%2?X:'#c99f68');
  // sechs Nägel: vier sitzen, zwei stehen krumm über die Kante
  for(const [x,y] of [[-5,-20],[5,-20],[-11,-8],[6,15]]){z.rect(x-1,y-1,4,4,D);z.rect(x-1,y-1,3,3,E);z.rect(x-1,y-1,2,2,e);z.pix(x-1,y-1,'#f4f8f8')}
  z.rect(10,-10,3,4,D);z.rect(-10,3,3,4,D);krumm(z,1);
  for(const [x,y,n] of [[-11,-5,3],[6,18,2]])z.line(x,y,x,y+n,'#8a4b2c')},
 hinten(z,q){const f=z.farben;z.rect(-17,-23,34,46,D);holz(z,1);
  for(let y=-22;y<=22;y++){const h=Math.floor(hb(y));z.pix(-h+1,y,L[1]);z.pix(h-1,y,L[2])}
  // Rest vom Futter, an den Nägeln hängen geblieben
  const T=[[-6,-21],[6,-21],[9,-16],[5,-14],[2,-17],[-2,-14],[-6,-17],[-9,-15]];z.poly(T.map(([x,y])=>[x,y+1]),D);z.poly(T,'#cfc3ad');for(const x of [-6,-1,3,7])z.line(x,-20,x-1,-17,'#a3967c');
  // Kratzspuren von innen, je vier Finger, unten Blut
  for(const [x,y,k] of [[-9,-12,1],[3,-12,-1]])for(let i=0;i<4;i++){z.line(x+i*2,y+i%2,x+i*2+k,y+5-i%3,X);z.pix(x+i*2+k,y+6-i%3,'#8d2a20')}
  // zwei Querleisten, dazwischen der Sarggriff als Haltegriff
  for(const [y,h] of [[-5,11],[8,8]]){z.rect(-h,y,h*2+1,3,L[0]);z.rect(-h,y,h*2+1,1,L[1]);z.rect(-h,y+3,h*2+1,1,D);for(const x of [-h+2,h-2]){z.pix(x,y+1,e);z.pix(x+1,y+2,s)}}
  z.rect(-5,0,11,5,D);z.rect(-4,1,9,3,f.leder);z.rect(-4,1,9,1,'#b17e4b');for(const x of [-2,0,2])z.pix(x,2,D);for(const x of [-5,5]){z.rect(x-1,0,3,4,E);z.rect(x-1,0,2,2,e)}
  for(let i=0;i<3;i++)z.line(-2+i*2,14,-1+i*2,18-i,X);
  krumm(z,-1);for(const [x,y] of [[-5,-19],[5,-19],[11,-8],[-6,15]]){z.pix(x,y,e);z.pix(x+1,y+1,D)}}
});
})();
