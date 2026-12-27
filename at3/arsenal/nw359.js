// NW359 Black Swan (Armbrust 6++). Erfunden, angelehnt an Prunkarmbrüste des 16. Jh. mit geätztem Stahlbogen (Victoria and Albert Museum O97580): ganz aus geschwärztem Stahl, der Bogen als zwei Schwingen mit Lage um Lage geschmiedeter Federn, der Schaft als Leib eines Schwans, vorn Hals und Kopf mit rotem Schnabel, hinten der Schwanz, Kanten silbern poliert.
AT3ARSENALBILD.neu('nw359',{
 satz:'Swans sing before they die. This one lets others go first.',
 spitze:38,
 flaechen:[[16,-8,22,17]],
 male(z,q){const R='#07080c',P=['#14171f','#252b38','#3d4759','#66748b','#a9b7cb','#eef4ff'],S='#c4252b',s='#ff7a62',G='#d8b25a';
  // Feder: schmales Blatt von a nach b, dunkler Rand, helle Kante
  const zug=(a,b,e,f,w,c)=>{const n=Math.ceil(Math.hypot(e-a,f-b)*2),o=w>>1;for(let t=0;t<=n;t++)z.rect(Math.round(a+(e-a)*t/n)-o,Math.round(b+(f-b)*t/n)-o,w,w,c)};
  const feder=(a,b,e,f,i)=>{zug(a,b,e,f,5,R);zug(a,b,e+(a-e)*.1,f+(b-f)*.1,3,P[i]);z.line(a,b-1,e+1,f-1,P[i+2]);z.pix(e,f,P[4])};
  for(const k of[-1,1]){
   // Handschwingen an der Spitze, dann Armschwingen, die nach hinten hängen
   for(const[a,b,e,f,i]of[[20,17,23,25,1],[17,19,17,27,1],[13,20,11,27,2]])feder(a,k*b,e,k*f,i);
   for(const[a,b,e,f,i]of[[24,5,12,5,1],[24,9,11,8,1],[23,13,11,12,1],[20,17,11,16,2]])feder(a,k*b,e,k*f,i);
   for(const[a,b,e,f]of[[24,7,19,7],[23,11,18,10],[21,15,17,14]]){zug(a,k*b,e,k*f,3,P[1]);z.line(a,k*b,e,k*f,P[3]);z.pix(e,k*f,P[4])}
   // Vorderkante: der eigentliche Stahlbogen
   const L=[[23,0],[26,5],[26,10],[23,15],[18,19],[11,22]];for(let j=1;j<6;j++)zug(L[j-1][0],k*L[j-1][1],L[j][0],k*L[j][1],5,R);for(let j=1;j<6;j++){zug(L[j-1][0],k*L[j-1][1],L[j][0],k*L[j][1],3,P[2]);}
   for(let j=1;j<6;j++)z.line(L[j-1][0]+1,k*L[j-1][1],L[j][0]+1,k*L[j][1],k<0?P[5]:P[4]);for(const[x,y]of[[26,8],[23,14],[18,18]])z.pix(x-1,k*y,G);
   z.rect(9,k*22-2,4,5,R);z.rect(10,k*22-1,2,3,P[4]);z.pix(10,k*22-1,P[5])}
  // Schwanzfedern
  for(const[e,f,i]of[[-17,-6,1],[-17,6,0],[-18,0,2]])feder(-9,f*.4,e,f,i);
  // Leib: schlanker Stahlschaft, Brust breiter, auf dem Rücken die Rinne
  const h=x=>x<-6?2+(x+12)*.2:x<8?3.4:x<20?3.4+Math.sin((x-8)/12*Math.PI)*1.6:Math.max(2,3.4-(x-20)*.25),i=(x,y)=>x>=-12&&x<27&&Math.abs(y)<=h(x);
  for(let x=-13;x<28;x++)for(let y=-7;y<8;y++)if(i(x,y))z.pix(x,y,!i(x,y-1)?P[4]:!i(x,y+1)?P[0]:y>1?P[1]:P[2]);else if(i(x+1,y)||i(x-1,y)||i(x,y+1)||i(x,y-1))z.pix(x,y,R);
  z.line(-3,-1,26,-1,P[3]);z.line(-3,0,26,0,R);z.line(-3,1,26,1,P[0]);
  for(let x=-10;x<20;x+=4){z.pix(x,2,P[3]);z.pix(x+1,3,P[3]);z.pix(x+2,2,P[4])}z.line(8,-3,19,-3,P[2]);z.pix(13,-3,P[5]);
  // Klaue aus Silber, Abzug
  zug(-2,4,-3,6,3,R);zug(-3,6,-7,9,3,R);z.line(-2,4,-3,6,P[4]);z.line(-3,6,-7,9,P[5]);
  z.rect(-8,-3,6,7,R);z.rect(-7,-2,4,5,P[4]);z.line(-7,-2,-4,-2,P[5]);z.line(-7,2,-4,2,P[3]);z.pix(-5,0,S);
  // Hals in einem Bogen unter der Schussbahn nach vorn, Kopf mit Schnabel; der Bolzen läuft darüber hinweg
  for(const w of[5,3])for(const[a,b,e,f]of[[22,3,27,6],[27,6,31,5],[31,5,32,1]])zug(a,b,e,f,w,w>3?R:P[2]);
  z.line(22,2,27,5,P[4]);z.line(27,5,30,4,P[4]);z.line(30,4,31,1,P[5]);
  z.poly([[28,-3],[32,-4],[34,-2],[38,0],[38,2],[34,3],[30,3]],R);z.rect(30,-2,4,4,P[2]);z.line(30,-2,32,-2,P[5]);z.rect(34,-1,2,3,S);z.rect(36,0,1,1,S);z.pix(34,-1,s);z.pix(35,-1,s);z.pix(33,0,P[0]);z.pix(32,-1,G);z.pix(33,-1,R)}
});
