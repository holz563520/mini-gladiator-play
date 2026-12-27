// NW345 Skåne Lockbow (Armbrust 1+). Vorbild: Schloss-Armbrust aus Schonen, 1941 ein Stück des 16. Jh. gefunden, die Bauart ist älter: ganz aus Holz, keine Nuss. Die Sehne liegt in einer Kerbe der langen Säule, ein Holzpflock am unteren Hebel stößt sie heraus. Säule und Hebel sehen aus wie ein der Länge nach gespaltener Balken, der hinten auseinanderklafft; der Hebel ist fast so lang wie die Säule. Bogen aus Eibe: heller Splint vorn, rotes Kernholz hinten.
AT3ARSENALBILD.neu('nw345',{
 satz:'Two sticks and a peg. No metal, no gears, no excuses.',
 spitze:35,
 flaechen:[[24,-3,11,7]],
 male(z,q){const R='#27190f',W='#b98b55',V='#e0bb80',X='#7e5830',E='#94683a',D='#5c3d22',Y='#a5512c',y='#7c3820',S='#ecd09a',s='#c9a468',T='#d8cba6',t='#94845f',K='#3a2616',P='#efe3c2';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Eibenbogen: ein einziger Bogen, zu den Enden dünner, Hornlose Kerben
  for(const u of [-1,1]){const p=[[20,u*2],[21,u*7],[19,u*13],[15,u*18],[11,u*22]];rund(p.slice(0,4),5,R);rund(p.slice(3),4,R);z.rect(9,u<0?-25:22,4,4,R);
   rund(p.slice(0,4),3,Y);rund(p.slice(3),2,Y);
   for(let i=1;i<5;i++){z.line(p[i-1][0]+1,p[i-1][1],p[i][0]+(i<4?1:0),p[i][1],S);if(i<4)z.line(p[i-1][0]-1,p[i-1][1],p[i][0]-1,p[i][1],y)}
   z.pix(21,u*9,s);z.pix(18,u*15,s);z.pix(20,u*5,y);z.rect(10,u<0?-24:23,2,2,S);z.pix(10,u<0?-23:23,s)}
  // Hebel unter der Säule: vorn angebunden, klafft nach hinten auf, am Ende glatt gegriffen
  z.poly([[13,2],[13,6],[4,8],[-9,11],[-18,13],[-21,13],[-22,11],[-20,9],[-9,7],[2,4]],R);
  z.poly([[12,3],[12,5],[4,7],[-9,10],[-18,12],[-20,12],[-21,11],[-19,10],[-9,8],[3,5]],E);
  z.line(11,3,3,5,W);z.line(3,5,-9,8,W);z.line(-9,8,-19,10,W);z.line(4,7,-9,10,D);z.line(-9,10,-18,12,D);z.pix(-12,10,D);z.pix(-11,10,D);z.pix(-4,8,D);
  // Säule: langer gerader Balken, hinten leicht verdickt
  z.poly([[-22,-4],[-20,-5],[-13,-5],[-10,-3],[35,-3],[35,3],[-10,3],[-13,4],[-20,4],[-22,3]],R);
  z.poly([[-21,-3],[-20,-4],[-13,-4],[-10,-2],[34,-2],[34,2],[-10,2],[-13,3],[-20,3],[-21,2]],W);
  z.line(-20,-4,-14,-4,V);z.line(-12,-3,-11,-2,V);z.line(-10,-2,33,-2,V);z.line(-19,3,-14,3,X);z.line(-10,2,33,2,X);z.line(-18,-1,-11,-1,X);z.line(-15,1,-9,1,X);z.line(0,0,33,0,X);z.line(2,1,14,1,E);
  z.line(-22,-1,-20,-1,K);z.pix(-21,0,K);z.rect(33,-2,1,5,X);
  // geritzte Kerben: jede war ein Treffer, sagt der Besitzer
  for(const x of [-19,-17,-15])z.line(x,0,x,2,D);
  // Kerbe für die Sehne, darin der Pflock, der sie hinauswirft; unten kommt er aus dem Hebel
  z.rect(-7,-4,5,4,R);z.rect(-6,-3,3,3,K);z.rect(-5,-5,2,5,R);z.rect(-5,-4,1,4,P);z.rect(-5,3,2,5,R);z.rect(-5,3,1,4,P);z.pix(-4,-4,t);
  // Drehpunkt des Hebels: Holzpflock mit Schnur
  z.rect(8,-4,3,10,R);z.rect(9,-3,1,8,T);z.pix(9,-1,t);z.pix(9,2,t);
  // Hanfschnur hält den Bogen über Kreuz
  z.rect(16,-5,8,11,R);z.rect(17,-4,6,9,t);z.line(17,-4,22,4,T);z.line(17,4,22,-4,T);z.line(17,-2,21,4,T);z.line(17,2,21,-4,T);z.line(19,-4,22,1,T);z.line(19,4,22,-1,T);z.rect(17,-1,6,2,W);z.line(17,0,22,0,X)}
});
