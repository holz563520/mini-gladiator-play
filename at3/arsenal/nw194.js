// NW194 Jumonji (Speer 4+). Vorbild: Jumonji Yari, Japan, 16.–17. Jh., der Kreuzspieß: lange Mittelspitze, quer dazu zwei Seitenklingen, bei der Form mit Mondklingen als Sicheln geschwungen, ein Horn nach vorn, eines nach außen. Schaft aus blauem Lack mit Goldstaub, Hülse aus vergoldeter Bronze, Quaste gegen herablaufendes Blut.
AT3ARSENALBILD.neu('nw194',{
 satz:'Two moons, one night, no morning.',
 spitze:49,
 flaechen:[[33,-2,16,5],[25,-19,18,15],[25,5,18,15]],
 male(z,q){const R='#12161d',M='#8fa0ab',N='#c0ced4',H='#f8fdfc',D='#50606c',W='#1d3557',V='#3f6694',X='#13233b',G='#d29f3c',C='#fae09a',S='#7d5a27',Q='#b23a34',q1='#e07a5f',q2='#6d2023',F='#e9e2cc',f='#a89f86';
  // Schaft: blauer Lack mit Goldstaub, hinten goldener Schuh
  z.rect(-20,-2,36,5,R);z.rect(-19,-1,35,3,W);z.rect(-19,-1,35,1,V);z.rect(-19,1,35,1,X);
  for(const [x,y,c] of [[-17,0,G],[-15,1,G],[-14,-1,C],[-12,0,G],[-10,0,C],[-9,1,G],[8,0,C],[9,1,G],[10,-1,G],[12,0,G]])z.pix(x,y,c);
  z.rect(-24,-2,5,5,R);z.rect(-23,-1,4,3,G);z.rect(-23,-1,4,1,C);z.rect(-23,1,4,1,S);
  // Griff: helle Kordel in Rauten
  z.rect(-7,-2,14,5,R);z.rect(-6,-1,12,3,F);for(let x=-5;x<6;x+=3){z.pix(x,0,W);z.pix(x+1,-1,f);z.pix(x+1,1,f)}
  // Mondklingen: je zwei Kreise, Schneide außen am Bauch hell, Höhlung dunkel
  const da=(x,y,g)=>Math.hypot(x-34,y-11)<=7.8+g&&Math.hypot(x-35.9,y-13.4)>=7.2-g*.9;
  for(const s of [-1,1]){
   for(let y=2;y<=20;y++)for(let x=24;x<=43;x++)if(da(x,y,1))z.pix(x,s*y,R);
   z.rect(27,s>0?2:-5,6,4,R);z.rect(28,s>0?2:-4,4,3,G);z.rect(28,s>0?2:-4,1,3,C);z.rect(31,s>0?2:-4,1,3,S);
   for(let y=3;y<=19;y++)for(let x=25;x<=42;x++)if(da(x,y,0)){const i=Math.hypot(x-35.9,y-13.4)-7.2,a=7.8-Math.hypot(x-34,y-11);z.pix(x,s*y,i<1?H:a<1?(s>0?D:N):i<2?N:M)}}
  // Mittelspitze: am Ansatz eingezogen, dann blattförmig, Grat in der Mitte
  z.poly([[27,-3],[33,-3],[35,-2],[37,-3],[41,-3],[49,0],[49,1],[41,4],[37,4],[35,3],[33,4],[27,4]],R);
  z.poly([[28,-2],[33,-2],[35,-1],[37,-2],[41,-2],[48,0],[48,1],[41,3],[37,3],[35,2],[33,3],[28,3]],M);
  z.line(29,0,46,0,N);z.line(37,-2,41,-2,H);z.line(42,-1,45,-1,H);z.line(46,0,48,0,H);z.line(35,-1,36,-1,H);z.line(37,2,41,2,D);z.line(42,1,45,1,D);z.line(35,1,36,1,D);z.line(33,1,40,1,D);
  // Hülse: vergoldet, zwei Wülste, Wellen graviert
  z.rect(18,-3,14,7,R);z.rect(19,-2,12,5,G);z.rect(19,-2,12,1,C);z.rect(19,2,12,1,S);for(let x=21;x<29;x+=3){z.pix(x,1,S);z.pix(x+1,0,S);z.pix(x+2,1,S)}for(const x of [19,29]){z.rect(x,-3,2,7,G);z.pix(x,-3,C);z.pix(x+1,-3,C);z.rect(x,3,2,1,S)}
  // rote Quaste: Knoten um den Schaft, Fäden hängen
  z.poly([[13,-3],[18,-3],[18,4],[17,9],[15,11],[12,11],[11,8],[13,4]],R);z.rect(14,-2,3,5,Q);z.rect(14,-2,3,1,q1);z.line(14,3,12,9,Q);z.line(15,3,14,9,q1);z.line(16,3,15,9,Q);z.line(17,3,16,7,q2);z.line(13,6,12,8,q2);z.rect(14,3,3,1,G)}
});
