// NW212 Magari Yari (Dreizack 3+). Vorbild: Kreuzspieß aus Japan (Magari Yari, auch Jumonji Yari), 16.–17. Jh.: lange gerade Mittelklinge, zwei Seitenklingen im rechten Winkel, deren Spitzen sich leicht nach vorn ziehen; Schaft aus schwarzem Lack mit eingelegten Perlmuttsplittern, Metallhülse und Fadenwicklung unter der Klinge.
AT3ARSENALBILD.neu('nw212',{
 satz:'Three points. The shaft is the pretty part.',
 spitze:52,
 flaechen:[[34,-2,18,5],[27,-16,10,13],[27,4,10,13]],
 male(z,q){const R='#14161b',M='#93a2aa',N='#bcc8cc',H='#f5fbfa',D='#566570',W='#231d2b',V='#4b4059',X='#17131d',A='#8fe0cf',B='#e3b6dc',C='#f4f2df',G='#c9963e',g='#f2d184',S='#7a5829',L='#8c2b2b',T='#c4534a';
  // Schaft: schwarzer Lack, Glanzlinie, Perlmuttsplitter in drei Farben
  z.rect(-20,-2,36,5,R);z.rect(-19,-1,35,3,W);z.rect(-19,-1,35,1,V);z.rect(-19,1,35,1,X);
  for(const [x,y,c] of [[-17,0,A],[-16,0,C],[-14,1,B],[-13,-1,C],[-11,0,A],[-10,0,B],[-9,1,C],[8,0,B],[9,0,C],[10,1,A],[11,-1,C],[12,0,A],[13,0,B]])z.pix(x,y,c);
  // Schaftschuh
  z.rect(-23,-2,4,5,R);z.rect(-22,-1,3,3,G);z.rect(-22,-1,3,1,g);z.pix(-20,1,S);
  // Griff: rote Seidenwicklung über Kreuz
  z.rect(-7,-2,14,5,R);for(let x=-6;x<6;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x+20)%4===(y+1)||(x+20)%4===3-y?T:L);z.rect(-7,-1,1,3,g);z.rect(6,-1,1,3,g);
  // Fadenwicklung und Hülse unter der Klinge
  z.rect(14,-3,6,7,R);for(let x=15;x<19;x++)z.rect(x,-2,1,5,x%2?C:'#a59c86');
  z.rect(19,-3,6,7,R);z.rect(20,-2,4,5,G);z.rect(20,-2,4,1,g);z.rect(20,2,4,1,S);z.pix(22,0,R);
  // Seitenklingen: rechtwinklig, schmal, Spitzen nach vorn gezogen
  for(const s of [-1,1]){const p=a=>a.map(([x,y])=>[x,s>0?y:-y]),L2=(a,b,c,d,k)=>z.line(a,s*b,c,s*d,k);
   z.poly(p([[27,1],[27,7],[28,11],[31,14],[35,16],[36,16],[36,15],[33,12],[32,8],[32,4],[34,1]]),R);
   L2(28,2,28,7,D);L2(29,2,29,8,M);L2(30,2,30,9,N);L2(31,2,31,8,H);L2(29,8,29,11,D);L2(30,10,30,12,M);L2(31,9,32,12,H);L2(31,12,31,13,N);L2(32,13,35,15,H);L2(32,3,33,2,H)}
  // Mittelklinge: dreikantig, lang und schmal, Kehlung mit rotem Lack
  z.rect(24,-3,11,7,R);z.rect(34,-2,12,5,R);z.rect(46,-1,5,3,R);z.pix(51,0,R);
  z.rect(25,-2,9,5,M);z.rect(25,-2,1,5,N);z.rect(32,-2,2,1,H);z.rect(32,2,2,1,D);z.rect(33,-1,13,3,M);z.rect(33,-1,13,1,H);z.rect(33,1,13,1,D);z.rect(46,0,6,1,H);
  z.rect(29,0,12,1,L);z.rect(41,0,5,1,N);z.pix(29,0,T);z.pix(30,0,T)}
});
