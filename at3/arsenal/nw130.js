// NW130 Macuahuitl (Keule 3). Vorbild: macuahuitl der Azteken, 15./16. Jh. (letztes Stück 1884 in der Real Armería Madrid verbrannt; Florentiner Codex): flaches Brett aus Eiche, vorn gerade abgeschnitten, in den Nuten beider Kanten Klingen aus Obsidian, mit Harz eingeklebt, dazwischen Lücken; umwickelter Griff mit Schlaufe.
AT3ARSENALBILD.neu('nw130',{
 satz:'Had ten glass teeth. The last guest kept one.',
 spitze:29,
 flaechen:[[5,-7,24,15]],
 male(z,q){const R='#20140d',W='#a5713f',H='#dcae70',L='#c08a51',D='#7a4c28',X='#4d2d18',G='#0d1218',g='#33414f',b='#6f8b9e',P='#e2f3f8',T='#9c3a28',t='#cf6a48',B='#e0cfa4',c='#a58d60',J='#1a120c';
  // Schlaufe aus Baumwolle, hängt hinter dem Knauf
  z.poly([[-15,2],[-12,2],[-10,6],[-10,10],[-12,13],[-15,13],[-17,10],[-17,6]],R);z.line(-14,3,-16,6,B);z.line(-16,6,-16,10,B);z.line(-15,12,-12,12,B);z.line(-11,10,-11,6,B);z.line(-11,6,-12,3,B);for(const[x,y]of[[-16,7],[-16,10],[-13,12],[-11,9],[-11,6]])z.pix(x,y,c);z.loch(-14,6,2,5);
  // Obsidian: fünf Klingen je Kante, jede etwas anders abgeschlagen; unten fehlt eine, nur Harz und ein Splitter
  const zahn=(x,s,h,k)=>{for(let y=4;y<=h;y++){const e=Math.max(0,y-5);z.rect(x+(k?e:0),y*s,4-e,1,G)}
   z.pix(x+1+(k?1:0),4*s,g);z.pix(x+1,5*s,b);z.pix(x+(k?2:1),(h-1)*s,g);z.pix(x+(k?3:0),h*s,P)};
  [[5,6,1],[10,7,0],[15,7,1],[20,7,0],[25,6,0]].forEach(([x,h,k])=>zahn(x,-1,h,k));
  [[5,6,0],[10,7,1],[20,7,1],[25,6,0]].forEach(([x,h,k])=>zahn(x,1,h,k));
  z.rect(15,4,4,1,J);z.pix(16,5,G);z.pix(16,4,b);
  // Brett: aus dem Griff heraus breiter, vorn stumpf abgeschnitten
  z.poly([[1,-2],[5,-4],[28,-4],[28,4],[5,4],[1,2]],R);z.poly([[2,-1],[5,-3],[27,-3],[27,3],[5,3],[2,1]],W);
  z.line(5,-3,26,-3,H);z.line(5,3,26,3,X);z.line(6,2,26,2,D);z.line(4,-2,26,-2,L);z.rect(27,-3,1,7,D);z.pix(27,-3,L);
  // Harz in den Nuten
  for(const x of [6,11,16,21,26]){z.pix(x,-3,J);z.pix(x+1,3,J)}
  // Maserung, Kerben und gemaltes Stufenmuster mit roter Farbe
  z.line(19,0,25,0,D);z.line(21,-1,24,-1,L);z.line(20,1,23,1,L);z.pix(25,1,X);z.pix(23,-2,X);
  z.rect(8,-2,9,5,T);z.line(8,-2,16,-2,t);z.line(8,2,16,2,'#6d2419');
  // drei Stufenpyramiden, wie auf den Tempeln
  for(const x of [9,12,15]){z.pix(x,-1,B);z.rect(x-1,0,3,1,B);z.pix(x+1,0,c)}z.line(8,1,16,1,c);
  // Griff: Holz mit Baumwollschnur umwickelt, kleiner runder Knauf
  z.rect(-13,-2,15,5,R);z.rect(-12,-1,13,3,B);for(let x=-11;x<2;x+=2){z.line(x,1,x+1,-1,c);z.pix(x,1,D)}z.line(-12,1,0,1,c);z.rect(-5,-1,1,3,T);z.rect(-4,-1,1,3,t);
  z.poly([[-16,-2],[-15,-3],[-13,-3],[-12,-2],[-12,3],[-13,4],[-15,4],[-16,3]],R);z.rect(-15,-2,3,5,W);z.pix(-15,-1,H);z.line(-14,-2,-13,-2,H);z.line(-15,2,-13,2,D);z.pix(-13,1,D)}
});
