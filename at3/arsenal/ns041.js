// NS041 Cart Wheel (Rundschild 0). Vorbild: hölzernes Speichenrad eines Ochsenkarrens: Nabe mit Eisenring, sechs Speichen, Kranz aus einzelnen Felgenstücken, darauf ein Eisenreifen. Zwei schiefe Bretter quer über die Speichen genagelt, oben und unten schaut man noch durch.
AT3ARSENALBILD.neu('ns041',(()=>{
 // Brett b (0 oben, 1 unten): steigt nach rechts leicht an, die Enden stehen über den Kranz hinaus
 const brett=(x,y)=>{const v=y+Math.round(x*.09);return v>=-5&&v<=-1&&x>=-17&&x<=13-(v&1)?1:v>=0&&v<=4&&x>=-13-(v%3===0)&&x<=17?2:0};
 const speiche=(x,y)=>{for(let k=0;k<3;k++){const a=(k+.5)*Math.PI/3;if(Math.abs(x*Math.sin(a)-y*Math.cos(a))<=1.5)return 1}return 0};
 // ein Felgenstück unten links ist ausgebrochen, der Reifen fehlt dort auch
 const kranz=(x,y)=>{const r=x*x+y*y;return r<=228&&r>=134&&!(x<=-4&&x>=-10&&y>7&&x+y>=0-(y&1))};
 const V=(z,hinten)=>{const f=z.farben,D='#2e2015',W='#8a6540',w='#634628',H='#b48a5c',E='#6f787a',e='#434b4e',L='#a9b2b2',s=hinten?-1:1;
  for(let y=-16;y<=16;y++)for(let x=-19;x<=19;x++){const X=s*x,r=Math.sqrt(x*x+y*y),l=x+y;
   if(kranz(X,y))z.pix(x,y,r>13.6?(l<-9?L:l>9?e:E):l<-7?H:l>8?w:W);
   else if(r<12&&speiche(X,y))z.pix(x,y,l<-3?H:l>5?w:W)}
  // Fugen zwischen den Felgenstücken, Rost auf dem Reifen
  for(let k=0;k<6;k++){const a=k*Math.PI/3+.06;for(const r of [11.8,12.7])z.pix(Math.round(Math.cos(a)*r),Math.round(Math.sin(a)*r),D)}
  for(const [x,y] of [[9,-11],[10,-10],[-11,9],[5,13],[-3,-14]])z.pix(s*x,y,'#8c4a2a')};
 return{
 satz:'The cart still needs it. The cart was told to wait.',
 umriss:(x,y)=>kranz(x,y)||brett(x,y)>0||(x*x+y*y<144&&speiche(x,y)>0),
 vorn(z,q){const f=z.farben,D='#2e2015',A=['#a98254','#c9a271','#7d5c38'],B=['#8f7355','#b0926f','#66503a'];V(z,false);
  for(let y=-9;y<=8;y++)for(let x=-18;x<=18;x++){const b=brett(x,y);if(!b)continue;const C=b===1?A:B,o=brett(x,y-1)!==b,u=brett(x,y+1)!==b;z.pix(x,y,u?D:o?C[1]:(x*7+y*13+90)%23<3?C[2]:C[0])}
  // Maserung, Astloch, Riss
  z.line(-14,-2,-8,-2,A[2]);z.line(5,-4,10,-5,A[2]);z.line(-11,4,-5,4,B[2]);z.line(8,1,14,1,B[2]);z.pix(-10,-3,D);z.pix(-9,-3,A[2]);z.line(14,2,17,2,D);
  // krumme Nägel, wo die Speichen darunter liegen
  for(const [x,y] of [[-13,-2],[-7,-3],[6,-4],[11,-4],[-11,3],[-6,2],[7,2],[13,1]]){z.pix(x,y,'#d5dada');z.pix(x+1,y+1,D)}
  // Lappen in der Farbe des Hauses, um den Kranz geknotet
  z.poly([[6,-15],[12,-11],[10,-8],[4,-12]],D);z.poly([[6,-14],[11,-10],[10,-9],[5,-12]],f.stoff);z.pix(7,-13,'#e6d3ae');
  // Nabe steht durch die Bretter: Holz, Eisenring, Achsloch
  z.kreis(0,0,5,D);z.kreis(0,0,4,'#5b6466');z.kreis(0,0,3,'#8a6540');z.pix(-3,-2,'#b7c0c0');z.pix(-2,-3,'#b7c0c0');z.pix(-1,-4,'#b7c0c0');z.pix(-4,-1,'#b7c0c0');z.pix(-1,-2,'#b48a5c');z.pix(-2,-1,'#b48a5c');z.kreis(0,0,1,'#120c08')},
 hinten(z,q){const f=z.farben,D='#2e2015';
  // von hinten liegen die Bretter unter Speichen und Kranz
  for(let y=-9;y<=8;y++)for(let x=-18;x<=18;x++){const b=brett(-x,y);if(b)z.pix(x,y,brett(-x,y+1)!==b?D:b===1?'#6f5436':'#5f4c38')}
  V(z,true);
  // Nagelspitzen stehen durch
  for(const [x,y] of [[13,-3],[-12,-4],[-13,2],[11,3]])z.pix(x,y,'#c3cbcb');
  z.kreis(0,0,5,D);z.kreis(0,0,4,'#5b6466');z.kreis(0,0,3,'#6f5133');z.pix(-2,-3,'#a9b2b2');z.pix(-3,-2,'#a9b2b2');
  // Griff: Strick um zwei Speichen, in der Mitte Leder
  z.rect(-9,-2,19,4,D);z.rect(-9,-1,19,2,'#c9b284');for(let x=-8;x<=9;x+=2)z.pix(x,0,'#8d7548');z.rect(-3,-2,7,4,'#33231a');z.rect(-3,-1,7,2,f.leder)}
}})());
