// NW080 The Crowd's Verdict (Langschwert T, Turnierpreis). Erfunden: Klinge der Länge nach gespalten, die Hälften finden erst an der Spitze zusammen. In der Parier ein goldener Daumen, der im Sieg kippt.
AT3ARSENALBILD.neu('nw080',{
 satz:'Two edges, one thumb, no appeal.',
 spitze:51,
 flaechen:[[14,-7,37,15]],
 male(z,q){const f=z.farben,R='#2b2420',G='#d9a637',H='#ffe9a0',T='#8f6420',M='#c9d6da',K='#f7fdff',D='#5d6f78';
  // Knauf: Goldmünze mit rotem Stein, Griff schwarzes Leder mit Golddraht
  z.poly([[-14,-3],[-11,-4],[-8,-3],[-7,0],[-8,4],[-11,5],[-14,4],[-15,0]],R);z.rect(-13,-2,5,5,G);z.rect(-12,-3,3,7,G);z.rect(-12,-1,3,3,'#b8322a');z.pix(-12,-1,'#ff9a86');
  z.rect(-7,-2,14,5,R);z.rect(-7,-1,14,3,'#4a2028');for(let x=-6;x<6;x+=3)z.line(x,-1,x+1,1,G);
  // Parier: zwei geschwungene Arme wie eine offene Hand
  z.poly([[6,-4],[10,-4],[11,-8],[6,-8]],R);z.rect(7,-8,3,4,G);z.poly([[6,5],[10,5],[13,11],[11,14],[8,12],[6,8]],R);z.poly([[7,5],[9,5],[12,11],[11,13],[9,11],[7,8]],G);
  z.line(8,8,10,11,T);z.rect(6,-5,5,11,R);z.rect(7,-4,3,9,G);z.rect(7,-4,1,9,H);
  // Klinge: Wurzel, dann zwei Hälften mit Licht dazwischen
  z.poly([[10,-3],[17,-4],[24,-7],[34,-6],[44,-3],[51,0],[51,1],[44,4],[34,7],[24,8],[17,5],[10,4]],R);
  z.poly([[11,-2],[17,-3],[24,-6],[34,-5],[44,-2],[50,0],[50,1],[44,3],[34,6],[24,7],[17,4],[11,3]],M);
  z.line(17,-3,24,-6,K);z.line(24,-6,34,-5,K);z.line(34,-5,49,0,K);z.line(17,3,24,6,D);z.line(24,6,34,5,D);z.line(34,5,48,1,D);
  z.poly([[17,0],[23,-4],[34,-3],[42,0],[42,1],[34,4],[23,5],[17,1]],R);
  for(let x=18;x<41;x++){const h=x<23?(x-17)*.55:x<34?3:3-(x-33)*.37,n=Math.floor(h);if(n>=1)z.loch(x,-n+1,1,2*n-1)}
  // Goldnaht an der Gabel und an der Spitze
  z.rect(12,0,4,1,G);z.pix(16,0,H);z.rect(43,0,4,1,G);z.pix(50,0,K)},
 // Die Faust mit dem Daumen am oberen Ende der Parier: zeigt sonst nach außen, im Sieg wippt sie zwischen Gnade und Tod, immer zur Welt ausgerichtet
 lebt(c,t,p){c.save();c.translate(8,-11);
  if(p.sieg){const w=Math.sin(t*2.4),b=Math.min(1,Math.abs(w)/.35);c.rotate(-(p.angle||0)-Math.PI/2+(w>0?b:-b)*Math.PI/2)}
  c.fillStyle='#2b2420';c.fillRect(-4,-3,8,7);c.fillRect(-2,-10,5,8);c.fillStyle='#f0bd45';c.fillRect(-3,-2,6,5);c.fillRect(-1,-9,3,8);
  c.fillStyle='#fff0b0';c.fillRect(-1,-9,1,7);c.fillRect(-3,-2,6,1);c.fillStyle='#8f6420';c.fillRect(-1,0,4,1);c.fillRect(-1,2,4,1);c.restore()}
});
