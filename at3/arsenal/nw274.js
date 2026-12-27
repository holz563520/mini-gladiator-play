// NW274 Dart of the Cataphract (Wurfspeer 4+). Vorbild: persische Doppelwurfspieße (Zupin, später Dscherid), wie sie Panzerreiter zu zweit in einem flachen Köcher am Sattel trugen: Stahlschäfte mit Silberringen, lange vierkantige Spitzen, versilbert, mit goldenen Ranken an der Tülle, hinten kleine Zwiebelknäufe mit Türkis; zwei Silberbügel halten beide zusammen.
AT3ARSENALBILD.neu('nw274',{
 satz:'They come in pairs. Nobody has ever needed the second one twice.',
 spitze:41,
 flaechen:[[20,-14,21,17]],
 male(z,q){const R='#1c1d24',M='#b9c4cc',L='#e0e8ec',H='#ffffff',D='#6c7985',K='#8f9ca7',A='#5b6672',AH='#93a1ad',AD='#3a434d',G='#d2a046',C='#ffe39a',O='#7c5620',T='#2fa39a',TH='#8fe6d8',V='#7b2338',VH='#b3465c',VD='#4b1424';
  // ein Spieß auf der Linie a→b: Schaft, Ringe, Knauf, Spitze; dunkel = der hintere
  const spiess=(x0,y0,x1,y1,hinten)=>{const Y=x=>Math.round(y0+(y1-y0)*(x-x0)/(x1-x0)),s=hinten?[AD,A]:[A,AH],m=hinten?[D,K,M]:[K,M,H],E=x1-16;
   for(let x=x0;x<E;x++)z.rect(x,Y(x)-2,1,4,R);for(let x=x0;x<E;x++){z.pix(x,Y(x)-1,s[1]);z.pix(x,Y(x),s[0])}
   for(const u of[x0+3,x0+5,E-9,E-7]){z.rect(u,Y(u)-1,1,2,m[1]);z.pix(u,Y(u)-1,m[2])}
   // Zwiebelknauf mit Türkis
   z.poly([[x0-6,y0-1],[x0-3,y0-2],[x0,y0-2],[x0+1,y0-2],[x0+1,y0+2],[x0,y0+2],[x0-3,y0+2],[x0-6,y0+1]],R);z.rect(x0-3,y0-1,3,2,hinten?O:G);z.pix(x0-5,y0-1,G);z.pix(x0-4,y0-1,C);z.pix(x0-5,y0,O);z.pix(x0-4,y0,O);z.pix(x0-2,y0-1,hinten?T:TH);z.pix(x0-2,y0,T);
   // Tülle mit goldenen Ranken
   for(let x=E-5;x<=E+1;x++)z.rect(x,Y(x)-2,1,5,R);for(let x=E-4;x<=E;x++){z.rect(x,Y(x)-1,1,3,m[0]);z.pix(x,Y(x)-1,m[1]);z.pix(x,Y(x)-(x%2?1:0),hinten?O:G)}
   // Spitze: schmale Vierkantklinge, kurz hinter der Tülle am dicksten
   const HW=[1,2,2,2,2,2,1,1,1,1,1,0,0,0,0];HW.forEach((h,i)=>{const x=E+1+i,y=Y(x);z.rect(x,y-h-1,1,2*h+3-(i>11?1:0),R)});
   HW.forEach((h,i)=>{const x=E+1+i,y=Y(x);for(let k=-h;k<=h;k++)z.pix(x,y+k,k<0?m[2]:k===0?(hinten?M:L):k===h?(hinten?AD:D):m[0])})};
  spiess(-12,-5,35,-12,true);
  spiess(-13,0,41,0,false);
  z.pix(40,0,H);
  // Griff nur am vorderen: weinroter Samt mit Silberdraht
  z.rect(-7,-2,15,5,R);z.rect(-7,-1,14,3,V);z.line(-7,-1,6,-1,VH);z.line(-7,1,6,1,VD);for(let x=-6;x<6;x+=4){z.line(x,1,x+2,-1,M)}
  // Silberspange: zwei schmale Bügel greifen um beide Schäfte, dazwischen Luft
  for(const [x,y] of[[-9,-7],[10,-10]]){z.rect(x-1,y-1,4,4-y,R);z.rect(x,y,2,2-y,M);z.line(x,y,x,1,H);z.pix(x+1,1,D);z.rect(x,Math.round(y/2)-1,2,2,T);z.pix(x,Math.round(y/2)-1,TH)}}
});
