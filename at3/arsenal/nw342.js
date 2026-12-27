// NW342 Trapper's Trigger (Armbrust 0+). Vorbild: Selbstschussfallen der Jäger wie der Amappo der Ainu (Museum Osaka; Zeichnungen von Batchelor 1892): einfacher Eibenbogen auf einem kurzen Pfahl am Wildwechsel, ein Hebel hält die Sehne, ein Stolperdraht löst ihn aus. Hier samt Pfahl aus der Erde gerissen: unten klebt noch Lehm, am Hebel hängt der gerissene Draht, am Bogen die Tarnung.
AT3ARSENALBILD.neu('nw342',{
 satz:'The last man who found it found it with his shin.',
 spitze:30,
 flaechen:[[22,-5,8,11]],
 male(z,q){const R='#1f1710',W='#7d5a38',V='#a97f50',H='#cfa878',X='#573c24',D='#3e2a1a',B='#6a5a48',BH='#8f7d66',Y='#b0703a',YH='#dc9f5c',YD='#7a4a26',E='#5c4630',EH='#80654a',G='#5f7f3a',GH='#93b356',GD='#3b5226',N='#d8c79c',U='#94805a',M='#c3cacb';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Pfahl: steckte im Boden, unten angespitzt, bis zur alten Erdkante voll Lehm
  z.poly([[-3,2],[4,2],[2,14],[1,21],[-3,27],[-5,27],[-5,19],[-4,12]],R);z.poly([[-2,3],[3,3],[1,13],[0,20],[-3,25],[-4,25],[-4,19],[-3,12]],W);
  z.line(-1,4,-3,15,V);z.line(2,4,1,12,X);z.line(0,6,-1,12,D);
  z.poly([[-6,17],[-3,15],[0,16],[3,15],[3,19],[1,21],[-1,24],[-4,24],[-6,21]],R);z.poly([[-5,18],[-3,16],[0,17],[2,16],[2,19],[0,21],[-2,23],[-4,23],[-5,21]],E);z.pix(-4,18,EH);z.pix(-2,17,EH);z.pix(1,17,EH);z.pix(-3,20,EH);z.pix(0,19,D);z.pix(-2,22,D);
  z.line(2,18,5,20,R);z.pix(3,19,U);z.pix(4,20,U);
  // Bogen: ein Eibenast, nur an den Enden geschnitzt, vorn über den Schaft gelegt
  for(const s of [-1,1]){const p=[[21,0],[21,s*6],[19,s*12],[16,s*17],[12,s*21],[10,s*23]];rund(p,4,R);rund(p,2,Y);for(let i=1;i<p.length;i++)z.line(p[i-1][0],p[i-1][1],p[i][0],p[i][1],i%2?YH:Y);
   z.pix(20,s*8,YD);z.pix(19,s*8,YD);z.pix(16,s*15,YD);z.rect(9,s*22-1,4,3,R);z.rect(10,s*22-1,2,3,N);z.pix(10,s*22,U)}
  // abgeschnittener Zweig am unteren Arm
  z.line(20,10,24,13,R);z.line(20,9,24,12,R);z.line(21,10,23,12,YD);z.pix(24,12,H);
  // Schaft: ein Ast mit Rinde, oben flach gehauen, hinten mit dem Beil gekappt
  z.poly([[-21,-3],[-14,-4],[29,-4],[30,3],[18,4],[9,3],[2,4],[-8,3],[-13,5],[-20,4],[-23,1]],R);
  z.poly([[-20,-2],[-14,-3],[28,-3],[29,2],[18,3],[9,2],[2,3],[-8,2],[-13,4],[-19,3],[-21,1]],W);
  for(let x=-19;x<29;x++){const u=x>14&&x<20||x<-11?3:2;z.pix(x,u,x%5===0?BH:B);if(x%3)z.pix(x,1,x%7===1?BH:B)}
  z.line(-13,-3,28,-3,H);z.line(-13,-2,27,-2,V);z.line(-20,-1,-20,2,H);z.line(-19,-2,-19,2,V);z.pix(29,0,H);z.pix(28,-1,V);z.pix(28,1,V);
  // Rinne und ein Astloch
  z.line(-3,0,28,0,D);z.line(-2,-1,27,-1,V);z.rect(8,1,2,2,D);z.pix(9,1,X);
  // vier Kerben eines Raubtiers im Holz, das es fast geschafft hätte
  for(const x of [-18,-16,-14])z.line(x,-1,x+1,2,D);
  // Bindung des Bogens: Bast über Kreuz
  z.rect(18,-5,7,2,R);z.rect(18,4,7,2,R);for(const o of [0,1]){z.line(18+o,-4,23+o,4,o?U:N);z.line(23+o,-4,18+o,4,o?U:N)}z.line(19,-5,23,-5,N);z.line(19,5,23,5,U);
  // Bindung am Pfahl
  z.rect(-4,-5,8,2,R);z.line(-3,-4,2,-4,N);z.line(-3,-3,2,3,N);z.line(2,-3,-3,3,U);z.line(-3,4,3,4,U);z.pix(-3,4,N);
  // Auslöser: langer Hebel, der die Sehne hält und nach oben absteht, mit Kerbe für den Draht
  z.poly([[-9,3],[-11,-5],[-13,-9],[-12,-12],[-9,-12],[-7,-6],[-5,0],[-6,3]],R);z.poly([[-8,2],[-10,-5],[-12,-9],[-11,-11],[-10,-11],[-8,-6],[-6,0],[-7,2]],V);z.line(-11,-10,-9,-5,H);z.line(-9,-5,-8,1,H);z.line(-9,-8,-8,-5,X);z.rect(-8,0,2,2,R);z.pix(-8,0,M);
  // gerissener Stolperdraht: um den Hebel gewickelt, fällt über den Schaft nach unten, Ende aufgefasert
  z.rect(-13,-9,6,3,R);z.line(-12,-8,-9,-8,N);z.line(-12,-7,-8,-7,U);
  for(const c of [R,N]){const w=c===R?3:1,P=[[-12,-7],[-14,-4],[-14,2],[-12,7],[-13,11],[-12,14]];rund(P,w,c)}z.pix(-14,0,U);z.pix(-13,5,U);z.pix(-13,10,U);z.pix(-13,16,N);z.pix(-11,16,N);z.pix(-12,17,U);
  // Tarnung am oberen Arm: zwei welke Blätter und Moos
  for(const [x,y,s] of [[18,-14,1],[20,-9,1],[14,-19,1]]){z.poly([[x,y],[x+2,y-3],[x+6,y-4],[x+7,y-3],[x+5,y],[x+1,y+2]],R);z.line(x+1,y,x+5,y-3,GH);z.line(x+2,y,x+5,y-2,G);z.line(x+2,y-2,x+4,y-3,G);z.pix(x+3,y,GD)}
  z.rect(24,-4,4,1,G);z.pix(25,-4,GH);z.pix(26,-3,G)}
});
