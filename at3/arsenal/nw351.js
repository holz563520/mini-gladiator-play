// NW351 Cranequin (Armbrust 3). Vorbild: deutsche Halbe Rüstung mit Zahnstangenwinde (Metropolitan Museum 33739, Winde 1562 datiert; Cleveland 1916.2082, um 1480 bis 1500): kräftiger Schaft mit Platten aus Hirschhorn, dicker Bogen aus Horn und Sehne in Birkenrinde, mit Hanf festgebunden; auf dem Schaft sitzt das runde Getriebe mit Hanfschlinge, durch das die Zahnstange mit der Doppelklaue läuft, und die lange Kurbel mit Holzgriff. Beim Spannen dreht sich die Kurbel (lebt).
AT3ARSENALBILD.neu('nw351',{
 satz:'Twelve turns of the crank. Use them to apologise.',
 spitze:33,
 flaechen:[[21,-6,12,13]],
 male(z,q){const R='#17130f',W='#6a4023',V='#96602f',X='#432613',N='#eee3c4',U='#b7a47a',E='#8d7a55',M='#7d8b93',G='#e6eff0',L='#a9b6bc',D='#48545c',T='#2f383f',B='#c8973f',C='#f2d587',S='#7d571f',K='#c4aa72',J='#8a7142',P='#54402c',O='#7b6044',Q='#d8c6a0';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Bogen: dick, Horn und Sehne unter dunkler Birkenrinde, helle Rauten, die Enden aus Horn nach vorn gebogen
  for(const s of[-1,1]){const p=[[25,0],[26,s*6],[25,s*11],[22,s*16],[17,s*20],[12,s*22]];rund(p,6,R);rund([[12,s*22],[9,s*24],[9,s*27]],4,R);rund(p,4,P);
   for(let i=1;i<p.length;i++)z.line(p[i-1][0]+1,p[i-1][1]-(s<0?1:0),p[i][0]+1,p[i][1]-(s<0?1:0),O);
   for(const [x,y] of[[25,8],[24,12],[20,17]]){z.rect(x-1,s*y-1,2,2,Q);z.pix(x-2,s*y,Q);z.pix(x+1,s*y-1,Q)}
   z.rect(11,s*22-1,3,2,N);z.line(9,s*23,8,s*26,N);z.pix(9,s*24,U);z.pix(9,s*26,U)}
  // Abzugsstange
  rund([[-3,5],[-5,9],[-11,11],[-19,11]],3,R);z.line(-3,5,-5,9,M);z.line(-5,9,-11,11,L);z.line(-12,11,-19,11,G);
  // Schaft: vorn gerade, in der Mitte ein Bauch, hinten schmaler
  z.poly([[-21,-3],[31,-3],[31,3],[20,4],[8,5],[0,7],[-6,6],[-12,4],[-21,3]],R);z.poly([[-20,-2],[30,-2],[30,2],[20,3],[8,4],[0,6],[-6,5],[-12,3],[-20,2]],W);
  z.line(-19,-2,29,-2,N);z.line(-14,-1,-8,-1,V);z.line(6,2,28,1,X);z.line(-12,3,-6,5,X);z.line(-5,5,0,5,X);z.line(0,5,8,3,X);
  // Hirschhorn: Platte am Kolben, Feld in der Mitte mit Ranke, Spitzen nach vorn
  z.rect(-20,-2,4,4,N);z.pix(-19,0,E);z.pix(-18,1,E);z.pix(-17,-1,U);z.line(-20,2,-17,2,U);
  z.poly([[1,0],[14,0],[17,1],[13,3],[3,4]],N);z.line(3,4,13,3,U);for(const [x,y] of[[4,2],[5,1],[7,2],[8,3],[10,1],[11,2],[13,1]])z.pix(x,y,E);
  // Hanfbindung, die den Bogen hält, Kappe vorn
  for(const x of[20,23,26]){z.line(x,-4,x+2,4,R);z.line(x,-3,x+1,3,K);z.line(x+1,-3,x+2,3,J)}
  z.rect(29,-4,4,8,R);z.rect(30,-3,2,6,D);z.line(30,-3,30,1,L);z.pix(31,-3,G);
  // Nuss
  z.rect(-7,-3,5,6,R);z.rect(-6,-2,3,4,N);z.pix(-4,1,U);
  // Zahnstange läuft durch das Getriebe, Zähne oben mit Lücken, Klaue zur Sehne hinunter
  z.rect(-23,-9,23,5,R);z.rect(-22,-8,21,3,M);z.line(-22,-8,-2,-8,G);z.line(-22,-6,-2,-6,D);for(const x of[-20,-16,-3]){z.rect(x-1,-12,3,4,R);z.rect(x,-11,1,3,L)}
  z.poly([[-3,-9],[1,-9],[3,-6],[2,-1],[0,1],[-2,1],[-1,-4],[-3,-5]],R);z.line(-2,-8,1,-7,L);z.line(1,-6,1,-3,G);z.line(0,-6,0,-1,M);z.pix(-1,0,G);
  z.rect(-24,-10,3,7,R);z.rect(-23,-9,1,5,B);z.pix(-23,-9,C);
  // Schlinge aus Hanf um den Schaft
  z.rect(-14,-4,6,9,R);for(let y=-3;y<4;y++)for(let x=-13;x<-9;x++)z.pix(x,y,(x+y+20)%3?K:J);
  // Getriebe: runde Trommel, Rand mit Kerben, Messingrose um die Achse
  const F=[2,4,5,6,6,6,6,6,5,4,2];F.forEach((h,i)=>z.rect(-10-h,-15+i,2*h+1,1,R));F.forEach((h,i)=>{if(i&&i<10)z.rect(-9-h,-15+i,2*h-1,1,i<3?L:i<8?M:D)});
  z.line(-12,-14,-8,-14,G);z.pix(-14,-12,G);z.pix(-14,-11,L);
  z.rect(-12,-12,5,5,T);z.rect(-11,-12,3,5,B);z.rect(-12,-11,5,3,B);z.line(-11,-12,-9,-12,C);z.pix(-12,-11,C);z.line(-11,-8,-9,-8,S);
  for(const [x,y] of[[-14,-8],[-6,-8]])z.pix(x,y,T)},
 // Kurbel: drei Umdrehungen je Spannen, in Ruhe schräg nach vorn oben
 lebt(c,t,p){const w=(p.tension==null?1:p.tension)*Math.PI*6-.62,e=Math.cos(w),d=Math.sin(w),x=i=>Math.round(-10+e*i),y=i=>Math.round(-10+d*i);
  c.fillStyle='#17130f';for(let i=0;i<13;i+=2)c.fillRect(x(i)-1,y(i)-1,4,4);
  c.fillStyle='#a9b6bc';for(let i=0;i<13;i++)c.fillRect(x(i),y(i),2,2);
  c.fillStyle='#e6eff0';c.fillRect(-10,-10,2,1);
  const X=x(14),Y=y(14);c.fillStyle='#17130f';c.fillRect(X-2,Y-4,6,8);c.fillStyle='#96602f';c.fillRect(X-1,Y-3,4,6);c.fillStyle='#d09a5c';c.fillRect(X-1,Y-3,1,5);c.fillStyle='#c8973f';c.fillRect(X-1,Y,4,1)}
});
