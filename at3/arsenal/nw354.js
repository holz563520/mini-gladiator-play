// NW354 Double Prod (Armbrust 4+). Vorbild: mehrbogige Armbrüste (chinesische Wall-Armbrüste mit zwei und drei Bögen, Song-Zeit) und europäische Jagdarmbrust mit Stahlbogen, 16. Jh.; als Handwaffe erfunden: zwei Stahlbögen in zwei Stockwerken, zwei Rinnen, zwei Nüsse, zwei Sehnen. Der obere Bogen sitzt weiter vorn, damit sich die Sehnen nicht treffen.
AT3ARSENALBILD.neu('nw354',{
 satz:'Two bolts, one trigger. Apologies must be made in pairs.',
 spitze:36,
 flaechen:[[14,-14,22,26]],
 male(z,q){const R='#17161a',W='#5a2c22',V='#8d4a35',H='#b56e4c',X='#3b1b16',N='#efe3c2',U='#b09b6e',S='#4c5f70',M='#8299a8',G='#e2f0f1',D='#303d49',B='#c7963f',C='#f5da8c',K='#7f5a22';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // ein Stahlbogen, Mitte bei [x, y], Enden zurück zur Sehne
  const bogen=(x,y,f,l)=>{for(const s of [-1,1]){const p=[[x,y],[x,y+s*7],[x-2,y+s*(l-9)],[x-5,y+s*(l-4)],[x-9,y+s*l]];rund(p,4,R);rund(p,2,f);for(let i=1;i<p.length;i++)z.line(p[i-1][0],p[i-1][1],p[i][0],p[i][1],i<3?M:G);
   for(const v of [8,10])z.rect(x-2,y+s*v,3,1,v===8?C:B);z.rect(x-10,y+s*l-1,3,3,N);z.pix(x-10,y+s*l,U)}};
  // unterer Bogen, liegt weiter hinten
  bogen(20,0,D,22);
  // Abzug: ein Bügel für beide Schlösser
  z.line(-3,3,-6,8,R);z.line(-2,3,-5,8,R);z.line(-6,8,-16,9,R);z.line(-5,9,-16,10,R);z.line(-3,4,-5,7,M);z.line(-5,8,-15,9,G);
  // unterer Schaft: rotes Holz, hinten zum Kolben breiter
  z.poly([[-21,-3],[-17,-3],[-9,-3],[24,-3],[24,4],[2,4],[-8,4],[-15,5],[-21,5]],R);z.poly([[-20,-2],[23,-2],[23,3],[2,3],[-8,3],[-15,4],[-20,4]],W);
  z.line(-19,-2,22,-2,H);z.line(-19,-1,-9,-1,V);z.line(-19,3,-15,3,X);z.line(-8,2,22,2,X);z.line(0,0,22,0,N);z.line(0,1,22,1,U);
  // Kolbenplatte und Rauten aus Horn
  z.rect(-20,-2,2,6,N);z.pix(-19,2,U);z.pix(-19,3,U);for(const x of [-15,-11]){z.pix(x,0,N);z.pix(x-1,1,N);z.pix(x+1,1,N);z.pix(x,2,U)}
  // Pfosten, die den oberen Stock tragen
  for(const x of [3,13]){z.rect(x-1,-5,5,4,R);z.rect(x,-5,3,3,B);z.pix(x,-5,C);z.pix(x+2,-3,K)}
  // oberer Bogen, davor die obere Lade
  bogen(32,-6,S,19);
  z.poly([[-1,-9],[34,-9],[36,-8],[36,-4],[34,-3],[1,-4],[-1,-6]],R);z.poly([[0,-8],[34,-8],[35,-7],[35,-5],[34,-4],[1,-5],[0,-6]],W);z.line(1,-8,33,-8,H);z.line(2,-6,34,-6,N);z.line(2,-5,34,-5,X);
  // Goldbänder halten den Bogen
  for(const x of [28,33]){z.rect(x,-9,2,7,R);z.rect(x,-8,1,5,B);z.pix(x,-8,C)}z.pix(35,-6,C);
  // Nüsse: je eine
  for(const [x,y] of [[-5,-1],[6,-7]]){z.rect(x-2,y-2,5,5,R);z.rect(x-1,y-1,3,3,N);z.pix(x+1,y+1,U);z.pix(x,y,K)}},
 // Zweite Sehne und zweiter Bolzen gehen mit Spannung und Ladung der ersten mit
 lebt(c,t,p){const n=Math.round(23-17*(p.tension??1));c.strokeStyle='#dccdab';c.lineWidth=1;c.beginPath();c.moveTo(23,-25);c.lineTo(n,-6);c.lineTo(23,13);c.stroke();
  if(p.loaded){c.fillStyle='#ac9069';c.fillRect(n,-7,28,2);c.fillStyle='#d7e1cc';c.fillRect(n+27,-8,5,4)}}
});
