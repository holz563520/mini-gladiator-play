// NW346 Han Bronze Lock (Armbrust 2). Vorbild: Armbrust der Han-Zeit, 206 v. Chr. bis 220 n. Chr.: Bronzeschloss (Nuji) im Gehäuse mit hohem Visier (Wangshan), Klaue und langem, hängendem Abzugsblatt; geschwungener Schaft aus schwarz-rotem Lack mit Pistolengriff, vorn in einer Kerbe der lange, schlanke Kompositbogen, mit Schnur gebunden.
AT3ARSENALBILD.neu('nw346',{
 satz:'Interchangeable parts. The archers, too.',
 spitze:32,
 flaechen:[[24,-4,8,9]],
 male(z,q){const R='#17110f',S='#33221e',V='#5b3a31',L='#a2322a',P='#d45a44',B='#b5853a',G='#f0cd78',K='#76521f',E='#5f8f78',W='#dfe7e2',N='#8d5c33',O='#c99257',C='#d9ceb0';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Kompositbogen: schlank, großer Schwung, gerade Enden nach vorn gestellt
  for(const s of [-1,1]){const p=[[25,0],[25,s*5],[23,s*11],[19,s*16],[14,s*20],[11,s*22],[11,s*25],[12,s*28]];rund(p.slice(0,6),4,R);rund(p.slice(5),3,R);rund(p.slice(0,6),2,N);for(let i=1;i<6;i++)z.line(p[i-1][0],p[i-1][1],p[i][0],p[i][1],O);
   z.line(11,s*23,11,s*25,O);z.line(11,s*26,12,s*27,C);for(const [x,y] of [[23,10],[18,16]])z.rect(x-2,s*y-1,4,2,L);z.rect(10,s*22-1,3,2,G)}
  // Schaft in einem Schwung: Rinne oben gerade, Bauch wellt sich, hinten läuft er in den schlanken Griff aus
  z.poly([[-17,-3],[32,-3],[32,3],[27,3],[22,4],[16,7],[9,8],[3,6],[-1,4],[-9,4],[-12,6],[-14,10],[-16,14],[-17,17],[-21,17],[-22,15],[-20,13],[-18,9],[-17,4],[-18,0]],R);
  z.poly([[-16,-2],[31,-2],[31,2],[27,2],[22,3],[16,6],[9,7],[3,5],[-1,3],[-9,3],[-13,5],[-15,9],[-17,13],[-18,16],[-20,16],[-20,15],[-19,13],[-17,9],[-16,4],[-17,0]],S);
  z.line(-16,-2,30,-2,V);z.line(-1,0,30,0,L);z.line(-1,1,30,1,R);z.line(-16,4,-16,8,V);z.line(-17,9,-19,13,V);
  // Lackmuster: ein rotes Wolkenband folgt der Welle, zwei Ringe am Griff
  z.line(3,4,8,5,L);z.line(8,5,15,5,L);z.line(15,5,21,2,L);z.pix(9,4,P);z.pix(10,4,P);z.pix(14,4,P);z.pix(4,3,P);z.line(-17,9,-15,9,L);z.line(-19,13,-17,13,L)
  // Schnurbindung des Bogens
  for(const x of [22,25]){z.line(x,-3,x+2,3,C);z.line(x+2,-3,x,3,C)}
  // Kappe vorn
  z.rect(29,-3,3,6,R);z.rect(30,-2,2,4,B);z.pix(30,-2,G);z.pix(31,-2,G);
  // Schloss: Gehäuse, Klaue, Visier mit Strichen, Abzugsblatt
  z.rect(-11,-4,10,8,R);z.rect(-10,-3,8,6,B);z.line(-10,-3,-3,-3,G);z.line(-10,2,-3,2,K);z.pix(-8,0,R);z.pix(-4,0,R);z.pix(-8,-1,W);z.pix(-4,-1,W);z.pix(-6,1,E);z.pix(-9,1,E);
  z.poly([[-11,-4],[-11,-11],[-9,-12],[-7,-11],[-6,-4]],R);z.rect(-10,-10,2,7,B);z.line(-10,-10,-10,-4,G);z.pix(-8,-6,B);z.pix(-8,-5,B);z.pix(-9,-9,W);z.pix(-9,-7,W);z.pix(-9,-5,W);
  z.rect(-5,-6,3,3,R);z.pix(-4,-5,G);z.pix(-4,-4,B);
  z.poly([[-5,3],[-1,3],[-1,8],[-3,13],[-6,13],[-4,8]],R);z.line(-3,4,-3,8,B);z.line(-3,8,-5,12,B);z.line(-2,4,-2,8,G);z.pix(-3,10,G)}
});
