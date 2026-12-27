// NW257 Wallace's Shadow (Zweihänder 6). Vorbild: das sogenannte Wallace-Schwert im National Wallace Monument bei Stirling, rund 166 cm lang, sehr lange schlichte Klinge, gerade Parierstange, runder Knauf. Ob William Wallace es je hielt, ist nicht belegt; 1505 soll das Heft erneuert und mit Seidenschnur gebunden worden sein. Erfunden: der fast schwarze Stahl, der Silberdraht am Griff statt der Seide, die Scharten.
// Regel 9: Parierstange 19 lang wie bei der Grundwaffe, das lange Heft gehört zum Vorbild.
AT3ARSENALBILD.neu('nw257',{
 satz:'Nobody can prove he owned it. Nobody has asked it twice.',
 spitze:55,
 flaechen:[[15,-4,40,9]],
 male(z,q){const R='#0c0d11',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#dfe9f2',L='#8f9fb0',M='#4b5765',D='#353e4a',T='#1f262f',X='#66758a',A='#f4f9fc',a='#b9c6d0',s='#6d7a86';
  const rand=()=>{for(const [x,y] of G.values())for(const [e,f] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+e<55&&!G.has((x+e+60)*200+y+f+60))z.pix(x+e,y+f,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: schwarzer Stahl, nur die Schneiden sind blank; flache Kehlung bis zur Hälfte, Schmiedemuster, zwei Scharten
  for(let x=9;x<55;x++){const h=x<31?3:x<48?2:x<53?1:0;for(let y=-h;y<=h;y++){if((x===29&&y===3)||(x===40&&y===-2))continue;
   p(x,y,h===0||y===-h?H:y===h?L:x<31&&Math.abs(y)<2?(y<0?T:y===0?D:X):(x*3+y*7)%11===0?X:y<1?M:D)}}
  p(29,2,H);p(40,-1,A);rand();
  // Fehlschärfe: schwarzes Leder mit Silberfaden
  for(let x=9;x<15;x++)for(let y=-3;y<4;y++)z.pix(x,y,x===14?(y<0?A:a):(x+y)%3===0?'#5a4636':y<0?'#3a2c24':'#251b17');
  // Griff: Silberdraht, dicht gewickelt, zwei geflochtene Bünde
  for(let x=-14;x<7;x++)for(let y=-1;y<2;y++)p(x,y,x%2?(y<0?A:y?s:a):y>0?'#2a313a':'#4b5765');for(const x of[-11,-5,1])for(let y=-1;y<2;y++){p(x,y,'#1b2027');p(x+1,y,y<0?A:a)}rand();
  // Parierstange: gerade, schlank, Enden mit Rillen und einem Zahn zur Klinge
  for(let y=-8;y<9;y++)for(let x=6;x<9;x++)p(x,y,x===6?L:x===7?M:D);for(const y of[-8,-7,7,8])p(9,y,D);p(9,-9,M);p(9,9,D);rand();for(const y of[-7,-5,5,7]){z.pix(6,y,H);z.pix(7,y,T);z.pix(8,y,T)}
  // Knauf: Kugel aus dunklem Stahl, Silbernaht, Nietkopf
  for(let y=-3;y<4;y++)for(let x=-3;x<4;x++)if(x*x+y*y<14)p(x-17,y,x+y<-3?H:x+y<-1?L:x+y<2?M:D);p(-21,0,a);p(-21,-1,A);rand();for(let y=-3;y<4;y++)z.pix(-17,y,y%2?a:s)}
});
