// NW105 Sagaris (Doppelaxt 1+). Vorbild: Spitzaxt der skythischen Reiter, 7.–4. Jh. v. Chr.: langer dünner Stiel, schmaler Kopf aus Eisen mit rundem Auge, vorn eine schmale, zur Schneide leicht breiter werdende Klinge, hinten ein langer vierkantiger Dorn. Hier größer als im Grab; Goldblech am Stiel wie bei der Axt von Kelermes.
AT3ARSENALBILD.neu('nw105',{
 satz:'One end for the shield. The other end for whoever was behind it.',
 spitze:36,
 flaechen:[[21,8,15,15],[23,-24,9,20]],
 male(z,q){const R='#1d1a19',M='#87949a',L='#b9c6c9',H='#f0f7f5',D='#596469',X='#3a4347',W='#7a4c2c',V='#a87343',S='#4a2d1c',G='#cf9f45',g='#f3d98c',o='#86611f',B='#6d3a24',b='#9a5a38',K='#3c1e14';
  // Stiel: dünnes Hartholz, hinten ein goldener Knopf
  z.rect(-15,-2,50,5,R);z.rect(-14,-1,48,3,W);z.line(-14,-1,33,-1,V);z.line(-14,1,33,1,S);z.line(9,0,12,0,S);
  z.poly([[-18,-1],[-16,-3],[-13,-3],[-13,4],[-16,4],[-18,2]],R);z.rect(-17,-1,3,3,G);z.rect(-16,-2,2,1,g);z.rect(-16,2,2,1,o);z.pix(-17,-1,g);
  // Griff: Lederriemen, kreuzweise
  z.rect(-9,-1,16,3,B);for(let x=-9;x<7;x+=4){z.line(x,1,x+2,-1,b);z.pix(x+3,0,K);z.pix(x+3,1,K)}z.rect(-10,-2,1,5,R);z.rect(7,-2,1,5,R);
  // Goldblech mit getriebenen Punkten
  z.rect(14,-2,7,5,R);z.rect(14,-1,7,3,G);z.line(14,-1,20,-1,g);z.line(14,1,20,1,o);for(const x of [15,17,19])z.pix(x,0,o);
  // Dorn nach hinten: lang, vierkantig, zur Hand gekrümmt; Licht auf der linken Fläche
  for(let y=-23;y<=-3;y++){const t=(-3-y)/20,m=28-4*t*t,h=2.4*(1-t)+.35;const a=Math.round(m-h),b2=Math.round(m+h);z.rect(a-1,y-(y===-23?1:0),b2-a+3,y===-23?2:1,R)}
  for(let y=-23;y<=-4;y++){const t=(-3-y)/20,m=28-4*t*t,h=2.4*(1-t)+.35;const a=Math.round(m-h),b2=Math.round(m+h);for(let x=a;x<=b2;x++)z.pix(x,y,x===a?H:x<m?L:x<b2?M:D)}
  // Klinge nach vorn: langer schmaler Hals, erst an der Schneide breiter
  z.poly([[24,3],[33,3],[32,8],[33,14],[36,20],[35,22],[31,24],[25,24],[21,22],[21,20],[24,14],[25,8]],R);
  z.poly([[25,3],[32,3],[31,8],[32,14],[35,20],[33,22],[30,23],[26,23],[22,21],[22,20],[25,14],[26,8]],M);
  z.line(26,5,26,13,L);z.line(25,14,23,19,L);z.line(30,5,30,14,D);z.line(31,15,33,19,D);z.line(28,6,28,16,X);z.line(29,6,29,16,L);
  z.line(22,20,25,21,L);z.line(25,21,31,21,L);z.line(31,21,34,20,L);z.line(22,21,25,22,H);z.line(25,22,31,22,H);z.line(31,22,34,21,H);
  // Auge: rundes Rohr um den Stiel, zwei Wülste
  z.poly([[22,-4],[24,-5],[32,-5],[34,-4],[34,5],[32,6],[24,6],[22,5]],R);z.rect(23,-3,10,8,M);z.rect(24,-4,8,1,L);z.rect(23,-3,10,1,H);z.rect(23,3,10,2,D);z.rect(24,5,8,1,X);z.rect(25,-3,1,8,X);z.rect(30,-3,1,8,X);z.pix(28,0,G);z.pix(27,0,g);
  // Stielende steht vorn heraus, mit Keil
  z.rect(34,-2,2,5,R);z.rect(34,-1,1,3,V)}
});
