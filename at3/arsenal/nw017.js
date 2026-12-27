// NW017 Gold of Ur (Dolch 6). Vorbild: Golddolch aus dem Königsfriedhof von Ur, Grab PG 580, um 2600 bis 2500 v. Chr. (Kopie Penn Museum U9361): Klinge ganz aus Gold mit zwei Perlreihen und eingeritzter Marke, Heft aus Lapislazuli, mit goldenen Nägeln besetzt, keine Parierstange. Der Goldring am Heft und die Kratzer sind erfunden.
AT3ARSENALBILD.neu('nw017',{
 satz:'The king took it to the grave. He did not get to keep it.',
 spitze:28,
 flaechen:[[8,-4,20,9]],
 male(z,q){const R='#241708',b='#0e1636',L='#2a4fb0',H='#6f9df0',D='#1a2f78',V='#4470d4',G='#e9b03c',N='#fff0a8',M='#f7cf62',S='#b87a22',X='#7f4f14';
  // Heft: hinten runder Kopf, in der Mitte schmal, vorn eine Schulter über der Klinge: halbe Höhe je Spalte ab x -14
  const h=[2,3,4,4,4,3,2,2,2,2,2,2,2,2,2,2,2,2,3,4,5,5];
  h.forEach((a,i)=>z.rect(-14+i,-a,1,2*a+1,b));z.rect(-15,-1,1,3,b);
  h.forEach((a,i)=>{const x=-14+i;if(i===0||i===21)a--;for(let y=1-a;y<a;y++)z.pix(x,y,y===1-a?H:y===a-1?D:y<0?V:L)});
  // Adern und Goldstaub im Stein
  for(const[x,y]of[[-12,1],[-7,0],[-1,0],[4,1]])z.pix(x,y,D);
  // Goldnägel: am Kopf ein Kranz, am Griff versetzte Paare, vorn eine Reihe
  for(const[x,y]of[[-12,-2],[-10,-2],[-13,0],[-11,0],[-12,2],[-10,2],[-5,-1],[-3,1],[-1,-1],[1,1],[5,-3],[5,-1],[5,1],[5,3]])z.pix(x,y,N);
  for(const[x,y]of[[-9,0],[-4,1],[-2,-1],[0,1],[2,-1],[3,0]])z.pix(x,y,G);
  z.rect(-8,-2,1,5,b);z.rect(-8,-1,1,3,G);z.pix(-8,-1,N);
  // Klinge aus Gold: gerade Schulter, lange gleichmäßige Spitze; Licht oben, Schatten unten, dazwischen der Grat
  const k=[4,4,4,4,3,3,3,3,3,3,2,2,2,2,2,1,1,1,0,0];
  k.forEach((a,i)=>z.rect(8+i,-a,1,2*a+1,R));z.rect(25,-1,2,3,R);
  k.forEach((a,i)=>{const x=8+i;a=Math.max(0,a-1);for(let y=-a;y<=a;y++)z.pix(x,y,a===0?N:y===-a?N:y===a?S:y===0?G:y<0?M:G)});
  // zwei feine Perlreihen neben dem Grat, eingeritzte Marke, Kratzer
  z.line(9,0,21,0,S);for(let x=10;x<17;x+=3){z.pix(x,-1,N);z.pix(x,1,M)}
  z.pix(9,-1,X);z.pix(10,0,X);z.pix(9,1,X);z.pix(18,-1,G);z.pix(19,1,S);
  // Goldblech, das Klinge und Stein zusammenhält
  z.rect(7,-4,1,9,G);z.rect(7,-4,1,3,N);z.rect(7,3,1,2,S)}
});
