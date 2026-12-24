// NS087 Mantlet Slice (Turmschild 2). Vorbild: Sturmwand (Mantelet) mittelalterlicher Belagerungen: senkrechte Bohlen auf Querriegeln, mit Schießscharte und nassen Häuten gegen Feuer. Hier das Stück, das übrig blieb: fünf Bohlen, oben abgesplittert, unten ungleich abgesägt, voller Bolzenlöcher.
(()=>{const O=[[-14,-15,-15,-13,-14],[-18,-20,-19,-19,-17],[-19,-20,-22,-21,-20],[-18,-17,-19,-18,-16],[-11,-12,-10,-11,-9]],U=[17,14,19,16,20]; // Ober- und Unterkante der fünf Bohlen
const da=(x,y)=>{if(x<-13||x>13)return false;const t=Math.max(0,Math.min(24,x+12)),i=Math.floor(t/5),k=t%5;if(y<O[i][k]||y>U[i])return false;return !(Math.abs(x)<=1&&y>=-13&&y<=-7)};
AT3ARSENALBILD.neu('ns087',{
 satz:'Cut from a siege wall. The wall lost.',
 umriss:(x,y)=>da(Math.round(x),Math.round(y)),
 vorn(z,q){const f=z.farben,B=[['#8a7356','#a68d6b','#6d5941'],['#7b664c','#96805f','#5f4d39'],['#917a5b','#ae9672','#735e45'],['#806a4f','#9b8463','#645140'],['#74604a','#8d775a','#594836']],D='#2b2119',E='#66727a',e='#96a4aa',s='#3c464c',X='#d8c39a';
  for(let i=0;i<5;i++){const x=-12+i*5,[m,h,d]=B[i];z.rect(x-1,-25,7,46,m);z.rect(i?x:-12,-25,1,46,h);z.rect(x+4,-25,1,46,D);z.rect(x+3,-25,1,46,d);
   // Maserung und frische Bruchkante oben
   for(const [a,b,c] of [[1,-17,-9],[2,-7,1],[1,4,9],[2,10,17]])z.line(x+a,b+i%3,x+a,c+i%2*2,d);
   for(let k=0;k<4;k++){z.rect(x+k,O[i][k]+1,1,2+(k+i)%3,X);z.pix(x+k,U[i]-1,d)}}
  // Astlöcher
  for(const [x,y] of [[-10,7],[5,-12],[9,11]]){z.rect(x-1,y,3,2,'#5a4836');z.pix(x,y,D)}
  // Farbstreifen des Hauses, von Hand quer darübergemalt, an wenigen Stellen abgeblättert
  for(let x=-13;x<=13;x++){if((x+12)%5===4)continue;z.rect(x,1,1,4,f.stoff)}for(const [x,y] of [[-9,1],[-2,4],[4,1],[11,3]])z.rect(x,y,2,1,B[1][0]);
  // Rest der nassen Haut, oben links festgenagelt
  z.poly([[-12,-13],[-5,-17],[-2,-15],[-3,-7],[-6,-4],[-8,-7],[-12,-3]],D);z.poly([[-12,-13],[-5,-16],[-3,-14],[-4,-7],[-6,-6],[-8,-9],[-12,-5]],'#8f4e2e');z.poly([[-11,-12],[-6,-15],[-5,-12],[-8,-10],[-11,-9]],'#ab6a43');for(const [x,y] of [[-10,-11],[-5,-14],[-4,-9]])z.pix(x,y,e);
  // zwei Eisenbänder mit Nägeln
  for(const y of [-4,9]){z.rect(-13,y,27,3,s);z.rect(-13,y,27,2,E);z.rect(-13,y,27,1,e);for(let x=-10;x<=10;x+=5){z.pix(x,y+1,'#dfe7e8');z.pix(x+1,y+1,s)}}
  // Rahmen der Schießscharte
  z.rect(-2,-15,5,1,X);z.rect(-2,-6,5,1,X);
  // Bolzenlöcher mit hellem Splitterrand
  for(const [x,y] of [[7,-7],[-5,6],[10,-1],[-10,12],[0,15]]){z.pix(x-1,y,X);z.pix(x,y-1,X);z.pix(x+2,y+1,X);z.rect(x,y,2,2,'#120d0a')}
  // ein Bolzen steckt noch, daneben der Stumpf eines zweiten
  for(const [x,y,l,c] of [[6,6,6,'#c9563c'],[-8,-2,0,0]]){z.pix(x+1,y+1,D);z.line(x,y+1,x-l,y+1-l*.6,D);z.line(x,y,x-l,y-l*.6,'#d9b77c');if(c){const a=x-l,b=Math.round(y-l*.6);z.rect(a-1,b-2,2,2,c);z.rect(a-2,b+1,2,1,c);z.pix(a,b-1,'#fff0d0')}else z.pix(x-l,y-2,X)}},
 hinten(z,q){const f=z.farben,B=[['#7d684e','#937c5e'],['#6f5b44','#857053'],['#806b50','#977f60'],['#735f47','#897456'],['#695640','#7e694f']],D='#2b2119',H='#a07d50',h='#c09a67',d='#6b5133',X='#d8c39a';
  for(let i=0;i<5;i++){const x=8-i*5,[m,l]=B[i];z.rect(x-1,-25,7,46,m);z.rect(x,-25,1,46,D);z.rect(x+1,-25,1,46,l);for(const [a,b,c] of [[2,-15,-7],[3,5,16]])z.line(x+a,b+i%3,x+a,c-i%2*2,d);
   for(let k=0;k<4;k++)z.rect(-(-12+i*5+k),O[i][k]+1,1,2+(k+i)%3,X)}
  // zwei Querriegel und eine Strebe, wo die Wand abgesägt wurde ist das Holz hell
  z.line(-10,8,9,-3,D);for(let o=1;o<4;o++)z.line(-10,8+o,9,-3+o,o<2?h:H);z.line(-10,12,9,1,D);
  for(const y of [-5,9]){z.rect(-13,y-1,27,6,D);z.rect(-13,y,27,4,H);z.rect(-13,y,27,1,h);z.rect(-13,y+3,27,1,d);for(let x=-10;x<=10;x+=5){z.pix(x,y+1,D);z.pix(x+1,y+2,'#aab5b8')}z.rect(-13,y,3,4,X);z.rect(11,y,3,4,X)}
  // Spitzen der Bolzen, die durchkamen
  for(const [x,y] of [[-6,7],[7,5],[-3,-17]]){z.rect(x-1,y-1,3,3,X);z.rect(x,y,2,2,'#5d686e');z.pix(x,y,'#dfe7e8')}
  // Armriemen und Griff
  z.rect(-4,-2,9,5,D);z.rect(-4,-1,9,3,f.leder);z.rect(-4,-1,9,1,'#a5794c');z.pix(-3,0,'#dfe7e8');z.pix(3,0,'#dfe7e8')}
})})();
