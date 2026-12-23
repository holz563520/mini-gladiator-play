// NW344 Roman Hunter (Armbrust 1). Vorbild: römische Jagdarmbrust auf den gallorömischen Reliefs von Solignac und Saint-Marcel (Haute-Loire, 1.–3. Jh.): hinten ein rund gedrechselter Handgriff mit Knauf, davor eine kurze, breite Lade mit Pfeilrinne, die Sehne liegt ganz hinten auf einer drehbaren Nuss aus Horn; der kräftige Bogen sitzt an der vorderen Kante.
AT3ARSENALBILD.neu('nw344',{
 satz:'Made for hares. Aim lower than your pride.',
 spitze:27,
 flaechen:[[19,-7,8,15]],
 male(z,q){const R='#29190f',W='#a4683a',V='#d29a5e',H='#efc88e',X='#6d4124',D='#7f5230',N='#d9ceb0',P='#fff6dc',U='#9b8c69',B='#b08a4a',G='#e6c37c',M='#6b4a2c',L='#8d3a2b',T='#c0654c';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w[i-1]>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w[i-1],w[i-1],c)}};
  // kurzer, starker Bogen aus einem Stück: vorn dick, zu den Kerben hin rasch dünn
  for(const s of [-1,1]){const p=[[23,0],[24,s*6],[22,s*12],[18,s*17],[11,s*22],[7,s*23]];rund(p,[6,6,5,4,4],R);rund(p,[4,4,3,2,2],M);
   for(let i=1;i<5;i++)z.line(p[i-1][0]+(i<4?1:0),p[i-1][1],p[i][0]+(i<3?1:0),p[i][1],i<3?V:W);
   for(const y of [8,10]){z.line(20,s*y,26,s*y,R);z.line(21,s*y,25,s*y,U)}
   z.rect(10,s*22-1,3,3,N);z.pix(10,s*22,U)}
  // Lade: kurzer Kasten, hinten breit für die Nuss, vorn schmaler
  z.poly([[-13,-4],[-11,-6],[-3,-6],[0,-4],[22,-4],[22,5],[0,5],[-3,7],[-11,7],[-13,5]],R);z.poly([[-12,-3],[-11,-5],[-4,-5],[-1,-3],[21,-3],[21,4],[-1,4],[-4,6],[-11,6],[-12,4]],W);
  z.line(-10,-5,-5,-5,H);z.line(0,-3,20,-3,H);z.line(-10,5,-5,5,X);z.line(0,3,20,3,X);z.line(4,-2,9,-2,V);z.line(11,2,15,2,D);
  // Pfeilrinne
  z.rect(-5,-1,27,3,R);z.line(-5,0,21,0,X);z.line(-5,1,21,1,V);
  // Schnur, die den Bogen an der Lade hält
  for(const x of [16,18])for(const s of [-1,1]){z.line(x,s*2,x+1,s*4,N);z.pix(x,s*3,U)}
  // Nuss aus Horn, in einem Bronzering
  z.poly([[-12,-3],[-10,-4],[-7,-4],[-5,-2],[-5,3],[-7,5],[-10,5],[-12,4]],R);z.poly([[-11,-2],[-10,-3],[-7,-3],[-6,-2],[-6,3],[-7,4],[-10,4],[-11,3]],N);z.line(-10,-3,-8,-3,P);z.line(-11,-1,-11,1,P);z.line(-7,3,-9,3,U);z.rect(-8,0,2,1,R);
  // gedrechselter Griff: Bronzering, Bauch mit roten Rillen, Kugelknauf
  z.rect(-15,-4,3,9,R);z.rect(-14,-3,1,7,B);z.pix(-14,-3,G);z.pix(-14,-2,G);
  z.poly([[-19,-2],[-18,-3],[-16,-3],[-15,-2],[-15,3],[-16,4],[-18,4],[-19,3]],R);z.rect(-18,-2,3,5,L);z.line(-17,-2,-17,2,T);
  z.poly([[-23,-1],[-21,-3],[-20,-3],[-18,-1],[-18,2],[-20,4],[-21,4],[-23,2]],R);z.rect(-22,-1,3,3,W);z.rect(-21,-2,2,5,W);z.pix(-21,-2,H);z.pix(-22,-1,V);z.pix(-20,2,X);
  // Abzug unter der Nuss
  z.line(-9,7,-12,10,R);z.line(-8,7,-11,10,B);z.line(-7,7,-10,10,R)}
});
