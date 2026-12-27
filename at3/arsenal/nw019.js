// NW019 Peacock's Tooth (Dolch 6++). Vorbild: Pesch-kabz, Iran und Nordindien, 18. und 19. Jh. (Met 31681): einschneidige Klinge mit T-förmigem Querschnitt, am Heft breit, dann hohl zu einer Nadelspitze ausgezogen, Griff aus Nephritjade mit Steinen in Gold, keine Parierstange. Die Pfauenaugen in Gold und Email sind erfunden.
AT3ARSENALBILD.neu('nw019',{
 satz:'Peacocks have no teeth. This one learned to bite.',
 spitze:28,
 flaechen:[[8,-3,20,9]],
 male(z,q){const R='#14201c',J='#6fb488',H='#d3f3d5',L='#97d0a8',D='#437a5b',X='#2b5641',G='#dba437',N='#fff0a6',g='#8d5f1b',C='#d42f3d',c='#ff9a92',S='#161b21',M='#8996a2',l='#bcc8cf',W='#f8fcfc',d='#56626e',T='#1f8f95',B='#2a4bb0';
  // Griff aus Jade: hinten als Schnabel nach unten gebogen, in der Mitte schmal, vorn breit an der Klinge
  z.poly([[-15,-3],[-13,-4],[-9,-4],[-5,-3],[2,-3],[6,-4],[9,-4],[9,6],[6,5],[2,3],[-4,3],[-7,4],[-9,6],[-11,9],[-13,9],[-14,6],[-14,3],[-16,0]],R);
  z.poly([[-14,-2],[-13,-3],[-9,-3],[-5,-2],[2,-2],[6,-3],[8,-3],[8,5],[6,4],[2,2],[-4,2],[-8,3],[-10,5],[-11,8],[-12,8],[-13,5],[-13,2],[-15,0]],J);
  z.line(-13,-3,-9,-3,H);z.line(-8,-2,2,-2,H);z.line(3,-2,6,-3,H);z.line(-14,-1,-13,2,L);z.line(-12,3,-12,7,L);z.line(-7,2,1,1,D);z.line(-10,4,-11,7,D);z.line(3,2,7,3,D);z.pix(-5,1,X);z.pix(0,1,X);z.line(-9,-1,-6,-1,L);
  // Blüten: roter Stein in Gold, dazwischen eine Goldranke
  for(const[x,y]of[[-11,0],[-3,0],[4,0]]){z.pix(x-1,y,G);z.pix(x+1,y,G);z.pix(x,y-1,N);z.pix(x,y+1,g);z.pix(x,y,C)}
  z.pix(-11,0,c);z.pix(-12,5,C);z.pix(-12,4,G);
  // Goldzwinge
  z.rect(7,-3,2,8,G);z.line(7,-3,7,1,N);z.pix(8,3,g);z.pix(8,4,g);
  // Klinge: oben der gerade, dicke Rücken (Balken des T), Schneide hohl geschwungen bis zur Nadel: untere Kante je Spalte ab x 9
  const u=[6,5,5,4,4,3,3,3,2,2,2,2,1,1,1,1,1,1,0],o=[-3,-3,-3,-3,-3,-3,-3,-3,-3,-2,-2,-2,-2,-2,-1,-1,-1,-1,0];
  u.forEach((b,i)=>z.rect(9+i,o[i]-1+(i>17?1:0),1,b-o[i]+2-(i>17?1:0),S));
  u.forEach((b,i)=>{const x=9+i,a=o[i];if(i>17){z.pix(x,0,W);return}for(let y=a;y<b;y++)z.pix(x,y,y===a?W:y===a+1?d:y===b-1?W:y===a+2?M:l)});
  // Pfauenaugen in Gold und Email auf dem breiten Teil, Goldranke unter dem Rücken
  z.pix(10,1,G);z.pix(11,0,N);z.pix(11,1,T);z.pix(11,2,G);z.pix(12,1,B);z.pix(13,1,G);z.pix(12,0,G);
  z.line(14,-1,18,-1,G);z.pix(15,-1,N);z.pix(19,-1,g);
  // verstärkte Panzerspitze
  z.line(23,0,27,0,W)}
});
