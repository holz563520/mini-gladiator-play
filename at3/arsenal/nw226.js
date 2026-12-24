// NW226 Glaive (Hellebarde 2). Vorbild: die schlichte Glefe des 14. Jh. (Stücke im Metropolitan Museum und in der früheren Higgins Armory): ein langes Messerblatt auf langem Schaft, nur unten geschliffen, der Rücken gerade, die Schneide läuft bauchig zur Spitze hoch; am Blattansatz zwei kurze Dornen, geschlossene Tülle, zwei Schaftfedern aus Eisen, achtkantige Esche.
AT3ARSENALBILD.neu('nw226',{
 satz:'A kitchen knife with a restraining order.',
 spitze:57,
 flaechen:[[28,-3,29,12]],
 male(z,q){const R='#1b1e21',M='#97a5ab',N='#b9c5c8',D='#5b6970',K='#7b898f',H='#f2f8f7',W='#b98a55',V='#ddb57c',X='#805a35',O='#2a1d14',G='#6c777c',L='#2f4359',P='#58748f';
  // Schaft: lange helle Esche, achtkantig, hinten nur ein schmaler Eisenring
  z.rect(-22,-2,43,5,O);z.rect(-21,-1,42,3,W);z.line(-21,-1,20,-1,V);z.line(-21,1,20,1,X);for(const x of [-17,-10])z.line(x,0,x+3,0,X);
  z.rect(-21,-1,2,3,G);z.pix(-21,-1,N);z.pix(-20,-1,N);
  // Griff: kurze blaue Schnur
  z.rect(-5,-1,11,3,L);for(let x=-5;x<5;x+=3)z.line(x,1,x+2,-1,P);
  // Schaftfedern mit Nieten, Holz bleibt oben und unten sichtbar
  z.line(11,0,20,0,G);z.pix(12,0,H);z.pix(17,0,H);
  // Tülle, wird zum Blatt hin schmaler
  z.poly([[20,-3],[25,-3],[28,-2],[28,3],[25,4],[20,4]],R);z.rect(21,-2,4,5,K);z.rect(25,-1,4,3,K);z.line(21,-2,24,-2,H);z.line(21,2,24,2,D);z.line(25,-1,28,-1,N);z.line(25,1,28,1,D);
  // Blatt, Spalte für Spalte: Rücken gerade, Schneide bauchig, vorn hoch zur Spitze in der Achse
  const U=[3,3,4,4,5,5,6,6,6,7,7,7,8,8,8,8,8,8,8,7,7,6,6,5,4,3,2,1,0],o=x=>x<51?-3:x<54?-2:x<56?-1:0;
  U.forEach((u,i)=>{const x=28+i,t=o(x);z.rect(x,t,1,u-t+1,R)});
  U.forEach((u,i)=>{const x=28+i,t=o(x)+1;if(x>54){z.pix(x,0,H);return}for(let y=t;y<u;y++)z.pix(x,y,y===u-1?H:y===u-2&&u>3?N:y===t?N:M)});
  z.line(31,0,47,0,D);z.line(31,1,46,1,K);z.line(52,-1,55,0,H);
  // zwei kurze Dornen am Blattansatz, nach hinten gestellt
  for(const v of [-1,1]){const p=(x,a,b,f)=>{for(let y=a;y<=b;y++)z.pix(x,v*y,f)};p(25,6,7,R);p(26,5,7,R);p(27,4,7,R);p(28,3,6,R);p(29,3,5,R);p(26,6,6,H);p(27,5,6,v<0?N:K);p(28,3,5,v<0?N:K)}}
});
