// NW126 Plançon (Keule 2). Vorbild: plançon à picot, Vetter des flämischen Goedendag (Kortrijk 1302), hier gekürzt: Eschenschaft, der sich nach vorn wie ein Schläger verdickt, das flache Ende mit Eisenringen gebunden, darin mit der Angel ein langer vierkantiger Stahldorn.
AT3ARSENALBILD.neu('nw126',{
 satz:'Flemish for good day. The spike does the talking.',
 spitze:29,
 flaechen:[[4,-8,25,17]],
 male(z,q){const R='#211a15',W='#a87a48',V='#d5a868',G='#ecc98c',X='#7a5430',N='#54381f',E='#545e64',L='#8c999f',H='#eef5f4',D='#363e44',M='#a3afb4';
  // Dorn zuerst, er steckt mit der Angel im Holz: schlank, vierkantig, Grat in der Mitte
  z.poly([[15,-3],[20,-3],[25,-2],[29,0],[29,1],[25,2],[20,3],[15,3]],R);z.poly([[16,-2],[20,-2],[25,-1],[28,0],[25,1],[20,2],[16,2]],E);z.line(16,-2,20,-2,M);z.line(16,-1,25,-1,M);z.line(16,0,28,0,H);
  // Schaft: wächst wie ein Schläger auf das Vierfache an, vorn flach abgesägt
  const o=x=>x<-8?2:x<-4?3:x<-1?4:x<2?5:x<5?6:x<9?7:x<16?8:x<17?7:6;
  for(let x=-18;x<18;x++){const h=x<-15?4:o(x);z.rect(x,-h,1,2*h+1,R)}
  for(let x=-17;x<17;x++){const h=(x<-15?4:o(x))-1;z.rect(x,-h,1,2*h+1,W);z.pix(x,-h,V);z.pix(x,h,X);if(h>2){z.pix(x,1-h,G);z.pix(x,h-1,X)}if(h>4){z.pix(x,2-h,V);z.pix(x,h-2,X)}}
  // Maserung läuft längs mit
  z.line(-6,0,1,0,X);z.line(-1,-1,4,-1,X);z.line(3,-2,8,-2,X);z.line(3,2,7,2,X);z.line(4,0,8,0,X);z.pix(5,1,N);z.pix(6,1,N);z.line(15,-3,15,3,V);z.line(16,-4,16,4,G);z.pix(-12,0,X);
  // Griff: drei Rillen gegen das Rutschen
  for(const x of[-13,-10,-7])z.rect(x,-1,1,3,N);
  // zwei bündige Eisenringe mit Nägeln
  for(const[x,b]of[[0,2],[10,4]]){const h=o(x+1);z.rect(x-1,-h,b+2,2*h+1,R);z.rect(x,-h+1,b,2*h-1,E);z.rect(x,-h+1,b,2,M);z.rect(x,h-2,b,2,D);z.rect(x,-h+1,1,h,L);z.pix(x+b-2,-3,H);z.pix(x+b-2,2,H)}
}});
