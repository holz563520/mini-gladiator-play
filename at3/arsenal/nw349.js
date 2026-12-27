// NW349 Windlass Arbalest (Armbrust 2+). Vorbild: schwere Windenarmbrust, Frankreich und Flandern, 15. Jh.: dicker Stahlbogen, gerade schmale Säule, vorn ein Steigbügel. Hinten ist die Winde aufgesteckt: Eisenkappe, Achse und zwei gegenläufige Kurbeln mit Holzgriffen, die eine nach oben, die andere nach unten; ihre Seile laufen an der Säule entlang zu einem Rollenblock mit Haken für die Sehne.
AT3ARSENALBILD.neu('nw349',{
 satz:'Forty turns per shot. The enemy is asked to wait.',
 spitze:36,
 flaechen:[[23,-7,13,14]],
 male(z,q){const R='#17181b',M='#7f8e96',L='#b3c1c7',H='#eef6f5',D='#4c5860',X='#2d373d',W='#6d3d26',V='#9d623c',S='#3f2217',G='#c8973f',g='#f3d588',o='#7d5822',T='#d2bd8c',t='#8b754c',N='#e6dcc4',B='#a9743f',b='#dca767';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Steigbügel vorn
  rund([[24,-4],[30,-5],[34,-3],[34,3],[30,5],[24,4]],3,R);rund([[24,-4],[30,-5],[34,-3],[34,3],[30,5],[24,4]],1,M);z.line(26,-4,30,-5,H);z.line(34,-2,34,2,L);
  // Stahlbogen: in der Mitte dick, Enden mit Sehnenkerben
  for(const u of [-1,1]){const p=[[20,u*2],[21,u*8],[18,u*15],[11,u*22]];rund(p,5,R);rund(p,3,u<0?M:D);for(let i=1;i<4;i++)z.line(p[i-1][0]+1,p[i-1][1],p[i][0]+1,p[i][1],u<0?H:L);
   z.rect(9,u<0?-25:22,5,4,R);z.rect(10,u<0?-24:22,3,3,M);z.rect(10,u<0?-24:24,3,1,u<0?H:D);z.pix(20,u*10,X);z.pix(19,u*13,X)}
  // Säule: dunkles Nussholz mit Beinstreifen, Pfeilrinne
  z.rect(-17,-3,43,7,R);z.rect(-16,-2,41,5,W);z.line(-16,-2,24,-2,V);z.line(-16,2,24,2,S);z.line(6,0,24,0,N);for(let x=8;x<17;x+=4)z.pix(x,0,t);
  // langer eiserner Abzug
  z.line(-5,4,-6,6,R);z.line(-6,6,-15,8,R);z.line(-4,4,-5,6,R);z.line(-6,7,-15,9,R);z.line(-5,5,-14,7,L);z.line(-14,8,-16,8,M);
  // Nuss aus Horn, darin liegt die Sehne
  z.rect(-7,-4,6,8,R);z.rect(-6,-3,4,6,N);z.rect(-6,2,4,1,t);z.pix(-4,-1,X);z.pix(-4,0,X);z.pix(-6,-3,'#ffffff');
  // Seile der Winde, darauf der Rollenblock mit Haken
  z.line(-15,-4,4,-4,T);z.line(-15,-5,4,-5,R);z.line(-15,4,-8,4,T);for(let x=-14;x<4;x+=3)z.pix(x,-4,t);
  z.poly([[1,-7],[3,-8],[8,-8],[10,-7],[10,-2],[8,-1],[3,-1],[1,-2]],R);z.rect(2,-6,7,4,G);z.rect(3,-7,5,1,g);z.rect(2,-3,7,1,o);z.rect(4,-6,3,3,X);z.pix(5,-5,L);z.line(10,-4,12,-3,R);
  // Kappe der Winde über dem Säulenende
  z.rect(-20,-4,7,9,R);z.rect(-19,-3,5,7,M);z.rect(-19,-3,5,1,H);z.rect(-19,3,5,1,X);z.rect(-15,-2,1,5,D);
  // Kurbeln: Arm und Holzgriff, eine nach oben, eine nach unten
  rund([[-17,-1],[-16,-8]],4,R);rund([[-17,-1],[-16,-8]],2,M);z.line(-18,-2,-17,-8,H);
  rund([[-17,1],[-19,11]],4,R);rund([[-17,1],[-19,11]],2,D);z.line(-18,3,-20,11,L);
  z.rect(-18,-12,9,5,R);z.rect(-17,-11,7,3,B);z.line(-17,-11,-11,-11,b);z.line(-17,-9,-11,-9,S);z.rect(-11,-11,1,3,G);
  z.rect(-23,9,8,5,R);z.rect(-22,10,6,3,B);z.line(-22,10,-17,10,b);z.line(-22,12,-17,12,S);z.rect(-22,10,1,3,G);
  // Achse
  z.rect(-19,-2,5,5,R);z.rect(-18,-1,3,3,G);z.pix(-18,-1,g);z.pix(-17,0,X);
  // Bogenhalter: Eisenband mit Keil
  z.rect(17,-4,6,9,R);z.rect(18,-3,4,7,M);z.rect(18,-3,4,1,H);z.rect(18,3,4,1,X);z.rect(19,-1,2,3,G);z.pix(19,-1,g)}
});
