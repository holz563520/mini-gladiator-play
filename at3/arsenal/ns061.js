// NS061 Cellar Door (Scutum 0). Vorbild: Brettertür mit eisernen Langbändern und Schubriegel; hier ein Flügel einer zweiflügeligen Kellerluke unter einem Bogen, darum oben nur links rund. Links stehen die Augen der Scharniere über, rechts der Riegel, der noch vorgeschoben ist; unten hat die Nässe die Bretter ungleich weggefault. Innen Kratzspuren und Striche.
AT3ARSENALBILD.neu('ns061',{
 satz:'It was bolted from the outside. Nobody asked why.',
 // x und y kommen in der Nahaufnahme als Bruchzahlen
 umriss:(x,y)=>{if(x<-11.5||x>12.5)return false;if(x<-9.5)return y>=-5.5&&y<=-.5||y>=6.5&&y<=11.5;if(x>8.5)return y>=.5&&y<=5.5;return y>=-4-12.5*Math.sqrt(Math.max(0,1-((9-x)/18.6)**2))&&y<=[12,12,13,12,11,15,14,15,15,14,11,12,11,13,14,15,15,14][Math.max(0,Math.min(17,Math.round(x)+9))]+.4},
 vorn(z,q){const f=z.farben,D='#2c2018',X='#4e3828',B=['#7c6247','#8c7052','#75593f','#83674a'],H='#ab8d68',S='#5f4733',M='#56585a',L='#85888a',G='#bfc4c3',K='#33363a',O='#94502a',P='#bd7440',T='#6d7a4a';
  z.rect(-14,-18,30,36,D);
  // vier Bretter mit Fugen, oben und links Licht
  const bx=[-9,-4,0,4,9];for(let i=0;i<4;i++){const x=bx[i],e=bx[i+1]-1;z.rect(x,-18,e-x+1,36,B[i]);z.line(x,-18,x,17,H);z.line(e,-18,e,17,i<3?D:S)}
  for(let x=-8;x<=7;x++){const y=Math.ceil(-4-12.5*Math.sqrt(1-((9-x)/18.6)**2))+1;z.pix(x,y,H);z.pix(x,y+1,'#99795a')}
  for(const [x,a,b] of [[-6,1,4],[-2,-11,-7],[2,-13,-8],[6,-14,-10],[2,8,10],[6,8,11]])z.line(x,a,x,b,S);
  z.rect(5,-7,2,2,S);z.pix(5,-7,D);
  // unten nass und angefault, etwas Moos
  for(let x=-8;x<=7;x++){const y=[12,12,13,12,11,15,14,15,15,14,11,12,11,13,14,15,15,14][x+9];z.pix(x,y-1,X);if((x+20)%3)z.pix(x,y-2,X);if((x+20)%5===1){z.pix(x,y-2,T);z.pix(x,y-3,'#8a9a5c')}}
  // zwei Langbänder: Auge links, zur Mitte spitz, mit Nägeln und Rost
  for(const [y,e] of [[-3,3],[9,-1]]){z.rect(-9,y+1,e+9,2,D);z.rect(-9,y-1,e+9,2,M);z.line(-9,y-1,e-1,y-1,L);z.pix(e,y-1,M);z.pix(e,y,K);
   z.rect(-12,y-2,4,5,K);z.rect(-10,y-1,2,3,L);z.pix(-10,y-1,G);z.pix(-9,y+1,M);z.pix(-6,y-1,G);if(e>0)z.pix(0,y-1,G);z.pix(-4,y,O);z.pix(-7,y,P)}
  // Schubriegel, vorgeschoben, in zwei Krampen
  z.rect(-1,1,15,5,D);z.rect(0,2,12,3,M);z.line(0,2,11,2,G);z.line(0,4,11,4,K);z.pix(4,3,O);
  for(const x of [2,6]){z.rect(x,1,2,5,L);z.pix(x,1,G);z.pix(x+1,5,K);z.line(x+2,2,x+2,4,K)}
  // Knauf des Riegels, daran ein Fetzen in der Farbe des Hauses
  z.rect(-3,1,3,5,D);z.rect(-2,2,2,3,L);z.pix(-2,2,G);z.rect(-3,5,4,7,D);z.rect(-2,5,3,3,f.stoff);z.rect(-2,8,2,3,f.stoff);z.line(-2,5,0,5,'#e9dcc0')},
 hinten(z,q){const f=z.farben,D='#241912',B=['#6d5540','#7a6048','#664e39','#73593f'],H='#93775a',S='#4a3728',C='#d3b88c',M='#6b6e70',G='#bfc4c3';
  z.rect(-16,-18,32,36,D);
  // gespiegelt: Scharniere rechts, Riegel links
  const bx=[-8,-3,1,5,10];for(let i=0;i<4;i++){const x=bx[i],e=bx[i+1]-1;z.rect(x,-18,e-x+1,36,B[i]);z.line(x,-18,x,17,H);z.line(e,-18,e,17,i<3?D:S)}
  for(const y of [-3,9]){z.rect(9,y-2,4,5,'#33363a');z.rect(9,y-1,2,3,M);z.pix(9,y-1,G)}
  z.rect(-13,1,5,5,D);z.rect(-11,2,3,3,M);z.line(-11,2,-9,2,G);
  // Kratzspuren von innen und Striche, die jemand gezählt hat
  for(const [x,y] of [[-6,-13],[-4,-14],[-2,-13]])z.line(x,y,x+1,y+4,C);
  for(const x of [1,3,5])z.line(x,-9,x,-7,C);z.line(0,-7,6,-9,C);
  z.line(-6,12,-5,14,'#7a2b24');z.line(-4,11,-3,14,'#7a2b24');z.pix(-6,11,'#a23b30');
  // Querleisten und Z-Strebe, Griff aus Strick
  z.line(-7,7,7,-3,D);z.line(-7,8,7,-2,'#8f7250');z.line(-7,9,7,-1,'#8f7250');z.line(-7,10,7,0,D);
  for(const y of [-5,8]){z.rect(-7,y,16,3,D);z.rect(-7,y,16,2,'#a38560');z.line(-7,y,8,y,'#bd9f78');for(const x of [-6,0,6])z.pix(x,y+1,G)}
  z.rect(-3,-2,3,9,D);z.rect(-3,-2,2,9,'#c9ad78');for(let y=-2;y<7;y+=2)z.pix(-2,y,'#8a6f45')}
});
