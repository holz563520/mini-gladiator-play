// NW091 Duck's Foot (Axt 3). Vorbild: gegossene Bronzeäxte aus Luristan (Westiran), um 1300–800 v. Chr.: Tülle mit Wülsten, im Nacken eine Reihe von vier Stacheln, die Klinge wächst aus einem Löwenmaul, hat einen schmalen Hals und stellt sich zur Schneide weit aus. Hier mit drei Rippen und geschwungener Schneide wie ein Entenfuß.
AT3ARSENALBILD.neu('nw091',{
 satz:'It walks like a duck. Then it walks through you.',
 spitze:32,
 flaechen:[[14,9,18,13]],
 male(z,q){const R='#291c14',W='#6e4a30',V='#9a6f48',X='#4a2f1f',M='#b27b36',L='#dba852',H='#ffe9ae',D='#7a4c22',P='#6c9080',N='#4d7265',S='#7d2f2a',T='#b05548';
  // vier Stacheln im Nacken, nach hinten geneigt
  for(const [x,h] of [[19,6],[22,7],[25,7],[28,6]]){z.poly([[x-1,-3],[x-2,-3-h],[x,-3-h],[x+2,-3]],R);z.line(x,-4,x-1,-2-h,L);z.pix(x-1,-2-h,H);z.pix(x+1,-4,D)}
  // Hals und Fuß
  z.poly([[21,4],[26,4],[26,9],[29,13],[32,18],[31,20],[28,19],[26,21],[21,21],[19,19],[16,20],[14,18],[18,13],[21,9]],R);
  z.poly([[22,4],[25,4],[25,9],[28,13],[31,18],[28,18],[26,20],[21,20],[19,18],[15,18],[19,13],[22,9]],M);
  // Schwimmhaut dunkler, drei Rippen hell mit Schatten daneben
  z.poly([[22,11],[21,17],[18,17],[19,14]],'#94632b');z.poly([[25,11],[26,17],[29,17],[27,13]],D);
  z.line(22,9,16,17,L);z.line(23,5,23,18,L);z.line(24,5,24,18,D);z.line(25,9,30,17,L);z.line(24,10,28,17,D);
  z.line(22,5,22,9,H);z.rect(22,8,4,1,D);z.rect(22,6,4,1,H);
  // geschliffene Schneide in drei Bögen
  for(const [x,y] of [[15,18],[16,19],[17,19],[18,18],[19,18],[20,19],[21,20],[22,20],[23,20],[24,20],[25,20],[26,20],[27,19],[28,18],[29,18],[30,19],[31,18]])z.pix(x,y,H);
  // Grünspan
  for(const [x,y] of [[20,14],[20,15],[26,14],[21,12],[27,16]])z.pix(x,y,P);z.pix(26,15,N);
  // Stiel: dunkles Holz, am Ende leicht gebogen, rotes Leder für die Hand
  z.poly([[-15,-2],[31,-2],[32,-1],[32,2],[31,3],[-9,3],[-11,4],[-15,4]],R);z.rect(-14,-1,45,3,W);z.rect(-14,-1,45,1,V);z.rect(-10,1,41,1,X);z.rect(-14,2,3,1,X);z.pix(11,0,X);z.pix(12,0,X);z.pix(15,0,X);
  z.rect(-7,-2,13,5,R);z.rect(-7,-1,13,3,S);for(let x=-6;x<5;x+=3)z.line(x,1,x+2,-1,T);
  // Tülle mit Wülsten
  z.rect(17,-4,13,9,R);z.rect(18,-3,11,7,M);z.rect(18,-3,11,1,H);z.rect(18,-2,11,1,L);z.rect(18,3,11,1,D);
  for(const x of [18,28]){z.rect(x,-3,1,7,L);z.pix(x,-3,H)}z.line(20,-2,20,2,D);z.line(27,-2,27,2,D);
  // Löwenmaske, aus deren Maul die Klinge wächst
  z.rect(21,-1,6,6,R);z.rect(21,-1,6,4,L);z.pix(21,-1,R);z.pix(26,-1,R);z.pix(22,1,R);z.pix(25,1,R);z.rect(23,0,2,3,H);z.rect(23,3,2,1,R);z.pix(22,3,M);z.pix(25,3,M);z.pix(22,4,H);z.pix(25,4,H);
  z.pix(19,1,P);z.pix(28,1,N)}
});
