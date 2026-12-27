// NW196 Sang (Speer 5+). Vorbild: Sang oder Sangu, Indien, 17. bis 19. Jh. (Met 30752 ganz aus Stahl, 200 cm lang, Kopf 36 cm, nur 2,5 cm breit; Met 894681 mit Ringwülsten an der Tülle; Met 32276 mit Goldeinlage): schlanker Stahlschaft, um den sich Goldstreifen winden, am Hals eine Kugel wie bei den Elefantenhaken, eine Lotosblüte und daraus ein schmaler, vierkantiger Dorn mit Bauch, hinten eine Zwiebel mit Spitze.
AT3ARSENALBILD.neu('nw196',{
 satz:'All steel, no wood, no excuses, no refunds for the horse.',
 spitze:49,
 flaechen:[[27,-5,22,11]],
 male(z,q){const R='#12161f',M='#76869a',L='#a9b8c8',H='#f2f8fc',D='#46546a',K='#2c3648',G='#e0ac3c',N='#fff0a8',B='#96661c',C='#b3283a',S='#ff8a8a';
  // Kugel: gerundet, Licht oben links
  const kugel=(x,r)=>{for(let u=-r-1;u<=r+1;u++)for(let v=-r-1;v<=r+1;v++){const d=Math.hypot(u,v);if(d<=r+1.1)z.pix(x+u,v,d>r+.3?R:u+v<-r+.5?H:v<0?L:v>r*.55?D:M)}};
  // Schaft: Stahl, Goldband läuft als Spirale herum
  z.rect(-19,-2,41,5,R);z.rect(-19,-1,41,3,M);z.line(-19,-1,21,-1,L);z.line(-19,1,21,1,D);
  for(let x=-18;x<20;x+=5){z.pix(x,1,B);z.pix(x+1,1,B);z.pix(x+1,0,G);z.pix(x+2,0,G);z.pix(x+2,-1,N);z.pix(x+3,-1,N)}
  // Griff: gerauter Stahl, dunkel gebläut, zwischen zwei Goldwülsten
  z.rect(-6,-1,12,3,K);for(let x=-6;x<6;x+=2){z.pix(x,-1,'#5d7090');z.pix(x+1,0,'#465774');z.pix(x,1,'#1d2433')}
  for(const x of [-8,6]){z.rect(x-1,-3,4,7,R);z.rect(x,-2,2,5,G);z.pix(x,-2,N);z.pix(x+1,-2,N);z.pix(x,2,B);z.pix(x+1,2,B)}
  // hinten: Zwiebel mit Spitze
  z.poly([[-26,0],[-22,-2],[-21,-3],[-18,-3],[-17,-2],[-17,3],[-18,4],[-21,4],[-22,3],[-26,1]],R);z.rect(-21,-2,3,5,G);z.line(-21,-2,-19,-2,N);z.line(-21,2,-19,2,B);z.rect(-22,-1,1,3,G);z.line(-25,0,-22,0,N);
  // Kugel am Hals mit Goldnaht
  kugel(20,3);z.line(20,-3,20,3,G);z.pix(20,-3,N);z.pix(20,-2,N);z.pix(20,0,C);
  // Lotosblüte: zwei Blätter biegen sich zurück, das mittlere trägt den Dorn
  z.poly([[24,-2],[26,-5],[28,-7],[31,-7],[31,-6],[29,-4],[31,-2],[31,3],[29,5],[31,7],[31,8],[28,8],[26,6],[24,3]],R);
  z.line(25,-2,28,-5,G);z.line(26,-2,28,-4,G);z.line(28,-6,30,-6,N);z.pix(28,-5,N);z.line(25,2,28,5,G);z.line(26,2,28,4,B);z.line(28,6,30,6,G);z.rect(25,-1,5,3,G);z.line(25,-1,29,-1,N);z.line(25,1,29,1,B);z.pix(27,0,C);z.pix(28,0,S);
  // Dorn: schmaler Hals, Bauch, lange Nadel; vier Flächen, Grat auf der Achse
  z.poly([[29,-2],[31,-2],[34,-4],[37,-4],[42,-3],[46,-2],[49,0],[49,1],[46,3],[42,4],[37,5],[34,5],[31,3],[29,3]],R);
  z.poly([[30,-1],[32,-1],[34,-3],[37,-3],[42,-2],[46,-1],[48,0],[48,1],[46,2],[42,3],[37,4],[34,4],[32,2],[30,2]],M);
  z.line(31,-1,34,-3,H);z.line(34,-3,37,-3,H);z.line(38,-2,42,-2,H);z.line(43,-1,46,-1,H);z.rect(34,-2,4,2,L);z.line(38,-1,42,-1,L);z.line(30,0,48,0,H);z.line(33,2,45,2,D);z.line(34,3,40,3,D);
  // Goldeinlage: Ranke bis zum Bauch
  z.pix(32,0,G);z.pix(34,-1,G);z.pix(35,0,N);z.pix(36,1,G);z.pix(37,0,G);z.pix(38,-1,G);z.pix(39,0,N)}
});
