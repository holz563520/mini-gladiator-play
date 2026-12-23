// NW203 Fuscina (Dreizack 1). Vorbild: Dreizack des Retiarius von Mosaiken und Grabsteinen, dazu der eiserne Fund aus dem Hafen von Siscia: lange Tülle, schmaler Bügel, drei lange, dünne, gleichlaufende Zinken; die Widerhaken stammen vom Fischerspeer.
AT3ARSENALBILD.neu('nw203',{
 satz:'Made for fish. The audience asked for something louder.',
 spitze:52,
 flaechen:[[17,-11,35,22]],
 male(z,q){const R='#20272b',M='#87959b',H='#dfe8e8',D='#56646b',N='#a8b4b8',W='#8b6238',V='#bd8f58',X='#5a3b22',O='#2b1e16',C='#c9b68a',T='#8d7a52',F='#8c4a2a';
  // Schaft: helle Esche, hinten Eisenkappe, am Griff Netzschnur
  z.rect(-14,-2,36,4,O);z.rect(-13,-1,35,2,W);z.line(-12,-1,21,-1,V);z.pix(12,0,X);z.pix(17,0,X);z.pix(14,-1,W);z.rect(-14,-2,3,4,R);z.line(-13,-1,-12,-1,M);
  for(let x=-8;x<8;x+=2){z.line(x,-2,x,1,C);z.line(x+1,-2,x+1,1,T)}
  // Schnurende hängt vom Griff
  z.line(8,2,8,3,R);z.line(9,3,9,4,C);z.pix(9,5,C);z.pix(8,6,C);
  // lange Tülle mit Niet, läuft zum Bügel hin schmal zu
  z.poly([[17,-3],[20,-3],[31,-2],[31,2],[20,3],[17,3]],R);z.rect(18,-2,4,4,M);z.rect(21,-1,11,2,M);z.line(18,-2,20,-2,H);z.line(21,-1,31,-1,H);z.line(18,1,21,1,D);z.line(22,0,30,0,D);z.pix(19,0,F);z.pix(26,0,F);
  // Bügel: flaches U, dünn geschmiedet
  for(const s of [-1,1]){const l=(a,b,c,d,f)=>z.line(a,b*s,c,d*s,f);
   l(29,1,29,5,R);l(29,5,31,8,R);l(31,8,34,9,R);l(32,1,32,5,R);l(32,5,34,7,R);
   z.line(30,s,30,5*s,s<0?N:M);z.line(31,s,31,6*s,D);z.line(31,6*s,33,8*s,s<0?H:M);z.line(32,6*s,34,8*s,s<0?N:D)}
  // drei Zinken, vorn je zwei nach hinten gerichtete Widerhaken
  for(const [c,e] of [[-8,52],[0,52],[8,52]]){z.rect(33,c-1,e-37,3,R);z.line(c?33:31,c,e-4,c,N);z.line(36,c,e-8,c,H);
   z.poly([[e-10,c-3],[e-8,c-3],[e-1,c],[e,c],[e,c+1],[e-1,c+1],[e-8,c+4],[e-10,c+4],[e-6,c+1],[e-6,c]],R);
   z.line(e-8,c-2,e-3,c-1,H);z.line(e-8,c+2,e-3,c+1,D);z.line(e-7,c,e-2,c,N);z.pix(e-1,c,H)}
  z.pix(37,0,F);z.pix(41,8,F);z.pix(36,-8,F)}
});
