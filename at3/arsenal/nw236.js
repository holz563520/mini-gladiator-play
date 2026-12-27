// NW236 Crescent of the Watch (Hellebarde 5+). Vorbild: Qinglong-Ji, China, Song- bis Qing-Zeit: lange Speerspitze und auf nur einer Seite eine Mondklinge, die mit zwei Stegen vom Schaft absteht, dazwischen Luft; der Kopf sitzt wie beim Stück im Horniman Museum (nn18853) in einem Drachenmaul aus Messing; roter Rosshaarbusch, lackierter Schaft.
AT3ARSENALBILD.neu('nw236',{
 satz:'Walks the wall at night. Brings the moon along, sharpened.',
 spitze:57,
 flaechen:[[13,8,35,16],[34,-6,23,13]],
 male(z,q){const R='#15181d',M='#8396a2',L='#b8c8cf',H='#f5fcfb',D='#4d5f6b',W='#7c1f23',V='#b8433a',X='#4a1115',G='#d49c35',C='#ffe08a',B='#7d5418',S='#c5302b',SH='#ee6a52',SD='#771b1c',J='#3fae86';
  // Rosshaarbusch hinter dem Kopf, fällt zu beiden Seiten nach hinten
  z.poly([[22,-2],[19,-7],[13,-10],[7,-9],[10,-7],[6,-5],[11,-4],[9,-2]],R);z.poly([[21,-2],[18,-6],[13,-9],[10,-9],[13,-7],[9,-5],[14,-4],[12,-2]],S);z.line(19,-4,14,-7,SH);z.line(18,-3,12,-4,SH);z.line(20,-5,15,-8,SD);
  z.poly([[22,3],[19,7],[14,9],[9,8],[12,6],[8,5],[12,3]],R);z.poly([[21,3],[18,6],[14,8],[12,7],[14,5],[11,4],[13,3]],SD);z.line(19,4,14,6,S);z.line(18,3,13,4,S);
  // Schaft: roter Lack, Goldringe, Eisenschuh
  z.rect(-22,-2,47,5,R);z.rect(-21,-1,45,3,W);z.line(-21,-1,23,-1,V);z.line(-21,1,23,1,X);
  z.rect(-22,-2,4,5,R);z.rect(-21,-1,3,3,G);z.line(-21,-1,-19,-1,C);z.line(-21,1,-19,1,B);
  for(const x of[-14,-9,9,14]){z.line(x,-1,x,1,G);z.pix(x,-1,C);z.pix(x,1,B)}
  // Griff: schwarze Seidenschnur
  z.rect(-6,-1,13,3,'#23242c');for(let x=-6;x<6;x+=3)z.line(x,1,x+2,-1,'#565a6b');
  // zwei Stege zur Mondklinge, dazwischen bleibt Luft
  for(const x of[26,33]){z.rect(x-1,3,4,12,R);z.rect(x,3,2,12,G);z.line(x,3,x,13,C);z.line(x+1,3,x+1,14,B)}
  // Mond: Schneide außen, Hörner weit zum Schaft gezogen
  z.poly([[13,8],[16,8],[20,12],[26,14],[34,14],[41,12],[45,8],[48,8],[47,13],[43,18],[37,22],[30,23],[23,22],[17,18],[14,13]],R);
  z.poly([[14,9],[16,9],[20,13],[26,15],[34,15],[41,13],[46,9],[47,9],[46,13],[42,17],[36,21],[30,22],[24,21],[18,17],[15,13]],H);
  z.poly([[15,9],[16,9],[20,13],[26,15],[34,15],[41,13],[46,9],[44,13],[40,16],[35,19],[30,20],[25,19],[20,16],[16,12]],M);
  z.line(20,13,26,15,D);z.line(26,15,34,15,D);z.line(34,15,41,13,D);z.line(20,16,25,18,L);z.line(25,18,35,18,L);z.line(35,18,41,15,L);
  // Wolkenranke in Gold auf dem Mond
  for(const[x,y]of[[22,15],[25,16],[28,17],[31,17],[34,16],[37,15]]){z.pix(x,y,G);z.pix(x+1,y,C)}
  // Speerblatt: lang, in der Mitte bauchig, scharfer Grat
  const U=[2,2,3,4,4,5,5,5,5,5,5,4,4,4,4,3,3,3,2,2,2,1,1,0];
  U.forEach((h,i)=>z.rect(33+i,-h,1,2*h+1,R));U.forEach((h,i)=>{const x=33+i,k=h-1;if(k<0){z.pix(x,0,H);return}for(let y=-k;y<=k;y++)z.pix(x,y,y===-k?H:y<0?L:y===k?D:M)});z.line(35,0,56,0,H);z.line(35,1,50,1,D);
  // Drachenkopf aus Messing: Maul offen zur Klinge, Horn, Jadeauge, Zähne
  z.poly([[20,-3],[24,-5],[23,-8],[27,-5],[33,-5],[37,-3],[36,-1],[34,0],[36,2],[36,4],[33,5],[24,5],[20,4]],R);
  z.poly([[21,-2],[25,-4],[32,-4],[36,-2],[34,-1],[32,0],[34,2],[35,3],[32,4],[25,4],[21,3]],G);z.line(24,-7,26,-4,C);z.line(25,-4,32,-4,C);z.line(33,-3,35,-2,C);z.line(25,3,32,3,B);z.line(21,-1,21,2,C);
  z.rect(28,-3,3,3,R);z.rect(29,-3,2,2,J);z.pix(29,-3,H);z.pix(34,-1,H);z.pix(33,1,H);z.pix(35,2,H);for(const[x,y]of[[23,-1],[25,0],[23,1],[27,1],[25,2]])z.pix(x,y,B)}
});
