// NW256 Pata Major (Zweihänder 5+). Vorbild: Pata, das Handschuhschwert der Marathen, 17. und 18. Jh. (Met 24325, Worcester 2014.285): Stahlhandschuh als Heft, bauchig über der Faust, mit einer Stulpe für den Unterarm und Perlrand, innen ein querer Griffsteg, den man von außen nicht sieht; lange gerade Klinge mit drei Hohlkehlen, gehalten von zwei Schienen mit Dreiblatt am Ende, Goldauflage auf geschwärztem Stahl.
// Regel 9: Das Heft ist größer als der Richtwert, weil hier Hand und Unterarm hineingehören; der Handschuh ist das Kennzeichen der Pata. Die Klinge bleibt doppelt so lang wie er.
AT3ARSENALBILD.neu('nw256',{
 satz:'You do not hold it. You wear it to the funeral.',
 spitze:55,
 flaechen:[[14,-5,41,11]],
 male(z,q){const R='#13151b',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#f7fbfc',L='#c9d4da',M='#96a5b0',D='#5f6e7a',T='#3a4652',U='#fff0ae',B='#e4b245',b='#94641f',S='#7f8fa3',s='#4a586b',k='#2d3745',x0='#1f2631';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<54&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: zweischneidig, drei Hohlkehlen, die mittlere am längsten
  for(let x=9;x<55;x++){const h=x<44?3:x<50?2:x<53?1:0;for(let y=-h;y<=h;y++)p(x,y,h===0||y===-h?H:y===h?(x<44?M:L):y<0?L:M);if(x<47)p(x,0,T);if(x<38){p(x,-1,x<36?D:L);p(x,-2,L);p(x,1,L);p(x,2,D)}}rand();
  // Schienen auf der Klinge, vorn ein Dreiblatt
  for(let x=9;x<19;x++){p(x,-1,x%3?B:U);p(x,0,k);p(x,1,x%3?b:B)}for(const [x,y,c] of[[19,0,U],[20,0,B],[21,0,B],[22,0,U],[23,0,b],[19,-1,B],[19,1,b],[19,-2,U],[20,-2,B],[19,2,B],[20,2,b]])p(x,y,c);
  for(const [x,y,c] of G.values())z.pix(x,y,c);for(const [x,y] of[[21,-2],[21,2],[21,-1],[21,1],[24,0],[20,-1],[20,1],[18,-2],[18,2]])z.pix(x,y,R);G.clear();
  // Handschuh: halbe Breite je Bildpunkt von x = -19 (Stulpe) bis x = 9 (Klingenwurzel)
  const F=[6,6,6,5,5,5,4,4,4,4,4,5,5,5,6,6,6,6,6,6,6,5,5,5,4,4,4,3,3];
  F.forEach((h,i)=>{const x=-19+i;for(let y=-h;y<=h;y++){const u=(y+h)/(2*h);p(x,y,u<.12?'#aebccb':u<.3?S:u<.62?s:u<.85?k:x0)}});
  // Perlrand der Stulpe, zwei Goldbänder
  for(let y=-6;y<7;y++)p(-20,y,(y+8)%2?(y<0?U:B):b);for(const [x,h] of[[-16,5],[-11,4],[5,4]])for(let y=-h;y<=h;y++)p(x,y,y<-1?U:y<2?B:b);
  // Goldranken auf Stulpe und Bauch
  for(const [x,y,c] of[[-18,-4,B],[-18,0,B],[-18,4,b],[-14,-3,B],[-13,-2,U],[-14,0,U],[-13,1,B],[-14,3,b],[-13,2,b],[-9,-1,B],[-8,0,U],[-9,1,b],[7,-2,B],[7,0,U],[7,2,b],[-7,-5,B],[-5,-5,U],[-3,-5,B],[-1,-5,U],[1,-5,B],[3,-5,U],[-6,5,b],[-4,5,B],[-2,5,b],[0,5,B],[2,5,b]])p(x,y,c);
  // Fingerwülste und eine Goldrosette mit Rubin auf dem Handrücken; die Faust steckt unsichtbar darin
  for(const x of[-5,3])for(let y=-3;y<4;y++)p(x,y,y<0?'#aebccb':s);
  for(let y=-3;y<4;y++)for(let x=-3;x<4;x++){const d=Math.abs(x)+Math.abs(y);if(d<4&&!(Math.abs(x)===Math.abs(y)&&d===2))p(-1+x,y,d===3?(y<0?U:b):d===2?B:d?'#8c1f2c':'#ff8d78')}rand();
  // Armriemen unter der Stulpe
  z.rect(-18,7,5,3,R);z.rect(-17,7,3,2,'#8a5a34');z.pix(-16,8,U)}
});
