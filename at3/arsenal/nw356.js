// NW356 Xanten Frame (Armbrust 5+). Vorbild: Torsionsarmbrust aus Xanten-Wardt, 1. Jh. n. Chr. (LVR-RömerMuseum, 1999 im Kies gefunden): kein Bogen, sondern ein eschener Rahmen mit Bronzeblech, darin zwei stramm verdrehte Sehnenbündel unter runden Spannbuchsen mit Querriegel, in jedem steckt ein gerader Holzarm; vorn ein gewölbtes Schutzblech, hinten eine kleine Winde, Rinne aus Bronze.
AT3ARSENALBILD.neu('nw356',{
 satz:'Runs on twisted tendons. Donors were not consulted.',
 spitze:34,
 flaechen:[[22,-14,12,29]],
 male(z,q){const R='#17120d',M='#b8823a',G='#e0b25a',N='#fff0b4',D='#7a4f1f',W='#7b4c2a',V='#a9743f',X='#4c2c18',S='#d9c39a',T='#f7ecd0',U='#94794e',E='#8f9ca3',H='#eef5f5',C='#8e2a2a';
  const strich=(a,b,w,c)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a[0]+(b[0]-a[0])*k/n)-h,Math.round(a[1]+(b[1]-a[1])*k/n)-h,w,w,c)};
  // Arme: gerade Hebel aus Esche, aus den Sehnenbündeln nach hinten zur Sehne, Bronzeschuh am Ende
  for(const s of [-1,1]){strich([20,s*10],[11,s*23],5,R);strich([20,s*10],[14,s*19],3,W);strich([14,s*19],[11,s*23],3,M);z.line(21,s*11-1,15,s*19-1,V);z.line(17,s*15,18,s*16,G);z.line(16,s*14,17,s*15,G);z.rect(10,s*22-1,3,2,N);z.pix(12,s*24,D)}
  // Winde hinten: Trommel quer, zwei Handspeichen je Seite
  z.rect(-15,-8,5,17,R);z.rect(-14,-7,3,15,V);z.line(-14,-7,-14,7,'#cf9a5c');z.line(-12,-7,-12,7,X);for(const y of [-7,6]){z.rect(-14,y,3,2,M);z.pix(-14,y,N)}
  for(const s of [-1,1]){z.rect(-19,s*6-1,12,3,R);z.line(-18,s*6,-8,s*6,E);z.pix(-18,s*6,H);z.pix(-17,s*6,H);z.pix(-8,s*6,H)}
  // Schaft mit Bronzerinne, Abzug darunter
  z.poly([[-5,3],[-2,3],[-3,7],[-8,9],[-10,8],[-6,6]],R);z.line(-4,3,-5,6,E);z.line(-5,6,-8,8,H);
  z.rect(-20,-3,50,7,R);z.rect(-19,-2,48,5,W);z.line(-19,-2,28,-2,V);z.line(-19,2,28,2,X);z.rect(-2,-1,31,3,M);z.line(-2,-1,28,-1,G);z.line(-2,1,28,1,D);z.line(-2,0,28,0,X);
  for(const x of [-18,-8,8]){z.rect(x,-2,2,5,M);z.pix(x,-2,N);z.pix(x+1,-2,G);z.pix(x+1,2,D)}
  // Klaue
  z.rect(-7,-3,6,7,R);z.rect(-6,-2,4,5,E);z.line(-6,-2,-3,-2,H);z.pix(-4,0,R);z.pix(-5,0,G);
  // Rahmen: zwei Kästen links und rechts der Rinne, dazwischen der schmale Steg
  z.rect(14,-16,13,33,R);z.rect(15,-15,11,31,M);z.line(15,-15,25,-15,N);z.line(15,-15,15,15,G);z.line(25,-14,25,15,D);z.line(16,15,25,15,D);
  z.rect(13,-4,15,9,R);z.rect(14,-3,13,7,M);z.line(14,-3,26,-3,N);z.line(14,3,26,3,D);z.rect(14,-1,13,3,R);z.line(14,0,26,0,X);z.line(14,-1,26,-1,G);
  for(const [x,y] of [[16,-14],[24,-14],[16,14],[24,14],[16,-5],[24,-5],[16,5],[24,5]])z.pix(x,y,R);
  // Spannbuchsen: Bronzering, darin die verdrehten Sehnen, quer darüber der eiserne Riegel
  for(const s of [-1,1]){const y0=s*9.5;for(let x=15;x<=25;x++)for(let y=Math.floor(y0-5);y<=y0+5;y++){const d=Math.hypot(x-20,y-y0);if(d<=5)z.pix(x,y,d>4.2?R:d>2.9?(x+y-y0<19?N:x+y-y0>21?D:G):d>2.4?R:((x-y+40)%3===0?U:(x-y+40)%3===1?S:T))}
   const y=Math.round(y0);z.line(17,y,23,y,E);z.pix(17,y,H);z.pix(18,y,H);z.pix(23,y,X)}
  // Schutzblech vorn: gewölbt, mit rotem Streifen und Buckel; der Bolzen tritt in der Mitte aus
  z.poly([[27,-15],[29,-15],[32,-9],[34,-3],[34,4],[32,10],[29,16],[27,16]],R);z.poly([[27,-13],[29,-13],[31,-8],[33,-3],[33,4],[31,9],[29,14],[27,14]],M);
  z.line(28,-13,30,-9,N);z.line(30,-9,32,-3,N);z.line(32,-2,32,3,G);z.line(31,8,29,13,D);z.line(27,-11,29,-5,C);z.line(27,11,29,5,C);z.rect(29,-1,5,3,R);z.pix(30,0,X);z.pix(31,0,E)}
});
