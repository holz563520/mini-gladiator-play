// NS079 Gate of Janus (Scutum 6++). Vorbild: der Bogengang des Janus Geminus am Forum, wie ihn die Münzen Neros um 65 zeigen: zwei hohe Bronzetüren, quer darüber eine Girlande, weil gerade Frieden ist. Hier zwei eigene Türflügel mit je einem Rundbogen, Angelzapfen außen, Löwenkopf und Goldring; Querfriese und Riegel halten sie zusammen, oben und unten klafft der Spalt.
(()=>{const drin=(x,y)=>{const a=Math.abs(x);if(y<-17||y>16)return false;
 if(a>10.5)return a<=11&&(y>=-10&&y<=-8||y>=9&&y<=11);           // Angelzapfen
 if(a<1)return y>=-6&&y<=8;                                       // in der Mitte vom Riegel gehalten
 if(y<-11)return Math.hypot(a-5.5,(y+11.5)*.9)<=5.1;              // Rundbogen je Flügel
 return a<=10};
const rand=(x,y)=>{for(let n=1;n<4;n++)if(!drin(x-n,y)||!drin(x+n,y)||!drin(x,y-n)||!drin(x,y+n))return n;return 4};
AT3ARSENALBILD.neu('ns079',{
 satz:'Shut in peacetime. The hinges are practically new.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#7c2a28','#a5443a','#4b1719']:['#1f5a62','#3b8488','#12383f'],X='#1d1510',G='#f0bf4e',H='#fff2b8',g='#b57d28',m='#6f4a18';
  // jeder Flügel für sich gewölbt: farbig patinierte Bronze im Goldrahmen; u läuft in beiden Flügeln von links nach rechts
  for(let y=-17;y<=16;y++)for(let x=-11;x<=11;x++){const u=x<0?x+5.5:x-5.5,r=y<-11?Math.hypot(u,(y+11.5)*.9):0,k=r>3.05?2:y<-11?r>2.3?3:4:rand(x,y);z.pix(x,y,k===2?(u<-2||y<-14?H:u<3&&y<14?G:g):k===3?X:u<-1?F[1]:u<2?F[0]:F[2])}
  // Querfriese und Riegel laufen über beide Flügel und den Spalt
  z.line(0,-6,0,8,X);
  for(const y of [-5,7]){z.rect(-9,y-1,19,4,X);z.line(-9,y,9,y,G);z.line(-9,y+1,9,y+1,g);for(const x of [-8,-3,2,7])z.pix(x,y,H)}
  z.rect(-2,-7,5,5,X);z.rect(-1,-6,3,3,G);z.pix(-1,-6,H);z.pix(0,-5,X);z.pix(1,-4,g);
  // Löwenkopf mit Ring im Maul, je Flügel gleich beleuchtet
  const R=['.HGGg.','.XGGX.','.GmmG.','HGXXGg','H.XX.g','G....g','Gg..gm','.GggmX'];
  for(const o of [-7,2]){for(let j=0;j<8;j++)for(let i=0;i<6;i++){const c=R[j][i];if(c!=='.')z.pix(o+i,-2+j,c==='H'?H:c==='G'?G:c==='g'?g:c==='m'?m:X)}
   // oben Stern, unten Raute mit Nägeln
   for(const [i,j,c] of [[2,-12,H],[3,-12,G],[2,-11,G],[3,-11,g],[1,-12,G],[4,-11,g],[2,-13,G],[3,-10,g],[2,11,H],[3,11,G],[2,12,G],[3,12,g],[1,11,G],[4,12,g]])z.pix(o+i+(o<0?-1:1),j,c)}
  for(const s of [-1,1])for(const y of [-9,10])z.pix(s*11,y,G)},
 hinten(z,q){const f=z.farben,B='#7a5a34',b='#a27a46',D='#523a20',X='#281a0e',G='#f0bf4e',H='#fff2b8',g='#b57d28',W='#8d6238',V='#ad8050';
  for(let y=-17;y<=16;y++)for(let x=-11;x<=11;x++){const u=(x<0?x+5.5:x-5.5);z.pix(x,y,Math.abs(x)===4||Math.abs(x)===7?X:u<-2?D:u<3?B:b)}
  for(let y=-17;y<=16;y++)for(let x=-11;x<=11;x++)if(rand(x,y)===2)z.pix(x,y,x>1||y<-14?G:g);
  // Angelbänder und Querbalken über beide Flügel
  for(const y of [-10,9]){z.rect(-10,y,21,3,X);for(const s of [-1,1])for(let x=2;x<=10;x++){z.pix(s*x,y,G);z.pix(s*x,y+1,g)}for(const x of [-8,-3,3,8])z.pix(x,y,H);z.rect(0,y,1,3,X)}
  z.rect(-8,-4,17,8,X);z.rect(-8,-4,17,6,W);z.line(-8,-4,8,-4,V);z.line(-8,1,8,1,D);
  // Armriemen und Griff
  for(const x of [-7,5]){z.rect(x-1,-6,4,12,X);z.rect(x,-5,2,10,f.leder);z.line(x,-4,x,3,V);z.pix(x,-5,H);z.pix(x,4,H)}
  z.rect(-3,-3,7,5,X);z.rect(-3,-2,7,2,f.leder);for(let x=-2;x<4;x+=2)z.line(x,-2,x,-1,X)}
})})();
