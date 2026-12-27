// NW277 Thracian Gold (Wurfspeer 6). Vorbild: thrakische Peltasten kämpften mit leichten Wurfspeeren, und thrakische Fürstengräber enthalten Speere neben Goldkränzen mit Olivenblättern (Kranz von Zlatiniza-Malomirowo, 4. Jh. v. Chr.). Ein Speer mit Goldhülse ist so nicht belegt: Hülse aus Goldblech mit abstehenden Olivenblättern, Oliven aus Granat und der Schaft aus Olivenholz sind erfunden.
AT3ARSENALBILD.neu('nw277',{
 satz:'Worth a village. Thrown at a man who was not.',
 spitze:44,
 flaechen:[[29,-4,15,9]],
 male(z,q){const R='#1a120a',W='#a87836',V='#dcb068',X='#6b4519',G='#e8ab2e',N='#fff3ac',g='#9c681a',M='#a9b9c0',L='#dfe9ec',H='#ffffff',D='#586871',P='#8e1f3c',p='#ff7a94';
  // Schaft: Olivenholz, sehr dünn, mit dunkler Maserung
  z.rect(-18,-1,37,3,R);z.line(-17,0,18,0,W);for(let x=-15;x<18;x+=5){z.line(x,0,x+1,0,V);z.pix(x+3,0,X)}
  // Fuß: kleine Goldspitze zum Aufstellen
  z.poly([[-23,0],[-20,-2],[-16,-2],[-16,3],[-20,3],[-23,1]],R);z.rect(-20,-1,4,3,G);z.line(-20,-1,-17,-1,N);z.line(-20,1,-17,1,g);z.line(-22,0,-21,0,G);z.pix(-18,0,P);
  // Griff: heller Lederstreifen, Goldring davor und dahinter
  z.rect(-7,-2,14,5,R);z.rect(-6,-1,12,3,'#7c2f26');for(let x=-6;x<6;x+=2)z.line(x,1,x+1,-1,'#b9604a');z.rect(-8,-2,2,5,G);z.pix(-8,-2,N);z.pix(-7,2,g);z.rect(6,-2,2,5,G);z.pix(6,-2,N);z.pix(7,2,g);
  // Hülse: Goldblech, daraus wachsen Olivenblätter nach vorn, dazwischen Oliven aus Granat
  const blatt=(x,u)=>{z.poly(u<0?[[x-1,-1],[x,-4],[x+4,-6],[x+8,-6],[x+7,-4],[x+3,-1]]:[[x-1,1],[x,4],[x+4,6],[x+8,6],[x+7,4],[x+3,1]],R);z.rect(x+1,u*2,2,1,g);z.rect(x+2,u*3,3,1,u<0?G:g);z.rect(x+3,u*4,3,1,u<0?N:G);z.rect(x+5,u*5,2,1,u<0?N:G)};
  blatt(13,-1);blatt(13,1);blatt(20,-1);blatt(20,1);
  z.rect(11,-2,17,5,R);z.rect(12,-1,16,3,G);z.line(12,-1,27,-1,N);z.line(12,1,27,1,g);for(const x of[15,22]){z.pix(x,0,P);z.pix(x,-1,p);z.pix(x-1,0,N)}
  // Spitze: schmal und lang wie ein Lorbeerblatt, Grat in der Mitte
  z.rect(26,-3,3,7,R);z.rect(26,-2,2,5,G);z.line(26,-2,27,-2,N);z.line(26,2,27,2,g);
  z.poly([[28,-1],[32,-3],[36,-3],[44,0],[44,1],[36,4],[32,4],[28,2]],R);z.poly([[29,0],[32,-2],[36,-2],[43,0],[43,1],[36,3],[32,3],[29,1]],M);
  z.line(30,-1,32,-2,L);z.line(32,-2,36,-2,H);z.line(37,-1,41,-1,H);z.line(31,-1,36,-1,L);z.line(30,0,42,0,H);z.line(31,2,37,2,D);z.line(37,1,42,1,D);z.pix(43,0,H)}
});
