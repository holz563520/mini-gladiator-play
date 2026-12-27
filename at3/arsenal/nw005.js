// NW005 Dead Man's Rondel (Dolch 1+). Vorbild: Scheibendolch der Ritter, 14. und 15. Jh.: Griff zwischen zwei runden Scheiben, damit die Hand beim Zustoßen nicht abrutscht, dazu eine steife, dreikantige Nadelklinge für die Lücken der Rüstung. Die Scheiben sind größer als sonst Knauf und Parierstange, weil man das Vorbild gerade an ihnen erkennt; sie sind dünn und leicht schräg von vorn zu sehen.
AT3ARSENALBILD.neu('nw005',{
 satz:'Knights carried it for mercy. Mercy goes in under the arm.',
 spitze:28,
 flaechen:[[11,-2,17,5]],
 male(z,q){const R='#1c1a1c',M='#96a3a9',H='#f1f7f6',D='#525f67',B='#b5853a',C='#f3d284',S='#6f4c1e',X='#48300f',W='#3d3340',V='#7d6c80';
  // Nadelklinge: dreikantig, oben hell, unten dunkel, gleichmäßig spitz
  z.poly([[10,-2],[14,-2],[22,-1],[28,0],[28,1],[22,2],[14,3],[10,3]],R);
  z.line(10,-1,17,-1,H);z.line(10,0,26,0,M);z.line(18,0,27,0,H);z.line(10,1,20,1,D);z.pix(27,0,H);
  // Griff: schwarzes Horn, schräg gerillt, in der Mitte etwas dicker, Drahtband
  z.rect(-8,-2,14,5,R);z.rect(-8,-1,14,3,W);for(let x=-7;x<5;x+=3){z.pix(x,1,V);z.pix(x+1,0,V);z.pix(x+1,-1,'#a898aa')}
  // zwei Scheiben, leicht schräg von vorn: Rand, Fläche, Buckel und Kerben am Rand
  for(const [x,h] of [[-10,5],[7,6]]){
   z.poly([[x-1,-h],[x+2,-h],[x+3,-h+2],[x+3,h-1],[x+2,h+1],[x-1,h+1],[x-2,h-1],[x-2,-h+2]],R);
   z.rect(x-1,-h+1,3,2*h-1,B);z.line(x-1,-h+1,x-1,h-1,C);z.pix(x,-h+1,C);z.line(x+1,-h+2,x+1,h-1,S);z.pix(x,h-1,S);
   z.pix(x,-h+3,X);z.pix(x,h-3,X)}
  z.pix(-12,0,R);z.pix(-11,0,C);
  z.rect(10,-1,2,3,D);z.line(10,-1,11,-1,H)}
});
