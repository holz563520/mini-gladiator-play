// NW136 Gada (Keule 5+). Vorbild: indische Gada, 17. bis 18. Jh.: kugelrunder, wie eine Melone gerippter Stahlkopf auf einem Stahlrohr, vorn eine kurze Spitze, Gürtel und Rosetten in Gold tauschiert, unter dem Kopf ein Lotoskelch, am Ende eine Scheibe mit Knopf.
AT3ARSENALBILD.neu('nw136',{
 satz:'A very small planet with a very short temper.',
 spitze:29,
 flaechen:[[8,-9,21,19]],
 male(z,q){const R='#14161b',P=['#36424f','#566878','#7e93a2','#aebfca','#eaf5f9'],G='#dca43a',N='#ffeeaa',g='#8f6019',S='#b3322c',s='#ff9d84',V='#2b3b57',v='#4d6a93';
  // Rohr aus Stahl, Griff mit blauem Samt und Golddraht, Scheibe und Knopf am Ende
  z.rect(-13,-2,24,5,R);z.line(-12,-1,9,-1,P[3]);z.line(-12,0,9,0,P[2]);z.line(-12,1,9,1,P[0]);
  z.rect(-9,-2,14,5,R);z.rect(-8,-1,12,3,V);z.line(-8,-1,3,-1,v);for(let x=-7;x<4;x+=3)z.line(x,1,x+2,-1,G);z.line(-9,-1,-9,1,G);z.line(4,-1,4,1,G);z.pix(-9,-1,N);z.pix(4,-1,N);
  z.rect(-14,-4,4,9,R);z.rect(-13,-3,2,7,G);z.line(-13,-3,-13,3,N);z.pix(-12,2,g);z.pix(-12,3,g);z.rect(-16,-1,2,3,R);z.pix(-15,0,N);
  // Kugel: Rippen laufen von Pol zu Pol, jede mit heller Kuppe und dunkler Fuge; Licht von oben links
  const cx=16.5,r=7.5;
  for(let x=8;x<25;x++)for(let y=-9;y<10;y++){const d=Math.hypot(x+.5-cx,y);if(d<=r+1.2)z.pix(x,y,R)}
  for(let x=9;x<24;x++){const h=Math.sqrt(Math.max(0,r*r-(x+.5-cx)**2));for(let y=-8;y<=8;y++){if(Math.hypot(x+.5-cx,y)>r+.1)continue;
    const w=Math.asin(Math.max(-1,Math.min(1,y/(h+.2)))),b=(w/Math.PI+.5)*7,f=b-Math.floor(b),l=.62-w*.33-(x-cx)*.018,i=Math.round(l*4+(f<.18||f>.86?-1.6:f<.5?.7:0));z.pix(x,y,P[Math.max(0,Math.min(4,i))])}}
  // Goldgürtel um die Mitte, darin rote Steine
  for(let y=-7;y<=7;y++){z.pix(15,y,y<-3?N:y>3?g:G);z.pix(17,y,y<-3?G:g);z.pix(16,y,y%3===0?S:'#5a2a18');if(y%3===0&&y<4)z.pix(16,y,y<0?s:S)}
  z.pix(16,-7,N);z.pix(16,7,g);
  // Lotoskelch unter dem Kopf: Blätter fassen die Kugel
  z.poly([[5,-3],[8,-4],[11,-7],[12,-5],[11,-3],[13,-2],[11,0],[13,2],[11,4],[12,6],[11,8],[8,5],[5,4]],R);
  z.poly([[6,-2],[8,-3],[10,-5],[10,-2],[11,-1],[10,0],[11,1],[10,3],[10,6],[8,4],[6,3]],G);z.line(6,-2,8,-3,N);z.line(8,-3,10,-5,N);z.line(7,0,10,0,N);z.line(6,2,9,4,g);z.pix(9,-1,g);z.pix(9,1,g);
  // Rosette am vorderen Pol und die Spitze
  z.poly([[21,-4],[24,-3],[25,-2],[29,0],[29,1],[25,3],[24,4],[21,5]],R);z.rect(22,-3,2,7,G);z.line(22,-3,22,2,N);z.pix(23,3,g);z.pix(23,2,g);
  z.rect(24,-1,2,3,P[2]);z.rect(26,0,3,1,P[4]);z.line(24,-1,25,-1,P[4]);z.line(24,1,25,1,P[1])}
});
