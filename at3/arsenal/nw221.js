// NW221 Scythe on a Pole (Hellebarde 0). Vorbild: Sturmsense der Bauernheere (Deutsches Historisches Museum W 72/77: Blatt 72 cm lang, 7 cm breit): das Sensenblatt ist in die Achse des Stiels gebogen, Schneide innen im Bogen, verdickter Rücken außen; die Angel liegt am Holz und wird von einem Eisenring, zwei Nägeln und Strick gehalten. Der Stiel ist der alte Sensenbaum, sein Handpflock steht noch ab.
AT3ARSENALBILD.neu('nw221',{
 satz:'It used to cut wheat. The wheat fought back harder.',
 spitze:57,
 flaechen:[[25,-12,32,17]],
 male(z,q){const R='#1e1a17',M='#7f888a',N='#a5adac',D='#525a5d',H='#e3e9e5',S='#8a4e2d',T='#66361f',W='#8f7148',V='#b8965f',X='#5f482b',O='#2a1d13',P='#cdb07a',Q='#93753f',G='#59626a';
  // Pflock des alten Sensenbaums, schräg nach unten, von der Hand blank gerieben
  z.poly([[-17,1],[-12,1],[-16,9],[-19,9],[-20,7]],O);z.poly([[-16,2],[-13,2],[-17,8],[-19,7]],W);z.line(-16,3,-18,7,V);
  // Stiel: krumm gewachsen, geflickt, hinten stumpf
  z.poly([[-22,0],[-17,-1],[-10,-2],[27,-2],[27,3],[-10,3],[-17,4],[-22,4]],O);z.poly([[-21,1],[-17,0],[-10,-1],[26,-1],[26,2],[-10,2],[-17,3],[-21,3]],W);
  z.line(-20,1,-15,0,V);z.line(-14,-1,24,-1,V);z.line(-20,2,-16,2,X);z.line(-10,1,24,1,X);z.pix(-12,0,X);z.pix(-11,0,O);z.pix(11,0,X);z.pix(12,0,O);z.pix(13,0,X);z.pix(11,-2,W);z.pix(12,-2,V);
  // Sacktuch als Griff
  z.rect(-7,-1,12,3,'#7c7360');z.line(-7,-1,4,-1,'#a59a80');for(let x=-6;x<4;x+=3)z.line(x,1,x+1,0,'#4f4838');
  // Blatt, Spalte für Spalte: Rücken außen im Bogen, Schneide innen, läuft auf der Achse in die Spitze
  const A=25,E=56,b=[],e=[];for(let x=A;x<=E;x++){const t=(x-A)/(E-A),s=Math.sin(Math.PI*t);b.push(Math.round(-3*(1-t)-7.5*s));e.push(Math.round(4*(1-t)-4.6*s))}
  b.forEach((o,i)=>{const x=A+i;if(x<E)z.rect(x,o-1,1,e[i]-o+3,R)});
  b.forEach((o,i)=>{const x=A+i,u=e[i];if(x===E){z.pix(x,0,H);return}for(let y=o;y<=u;y++)z.pix(x,y,y===u?H:y===o?N:y===o+1?D:M)});
  // Bart am Ansatz: das Blatt springt eckig nach unten
  z.poly([[24,2],[31,2],[29,6],[24,6]],R);z.rect(25,2,4,3,M);z.line(25,4,28,4,H);z.pix(25,2,D);
  // Rost und Scharten von Steinen
  for(const [x,y] of [[27,0],[28,0],[28,1],[31,-3],[35,-6],[36,-6],[41,-7],[47,-6]])z.pix(x,y,S);for(const [x,y] of [[27,1],[32,-3],[36,-5],[42,-7],[29,2]])z.pix(x,y,T);
  for(const i of [11,19]){z.pix(A+i,e[i],R);z.pix(A+i,e[i]+1,O)}
  // Angel auf dem Holz, Nägel, Eisenring mit Keil, Strick
  z.rect(15,-1,11,2,D);z.line(15,-1,25,-1,N);z.pix(16,0,H);z.pix(24,0,H);
  z.rect(20,-3,4,7,R);z.rect(21,-3,2,7,G);z.pix(21,-3,N);z.pix(21,-2,N);z.poly([[19,-4],[24,-5],[24,-3],[19,-3]],O);z.line(20,-4,23,-4,V);
  for(let x=16;x<20;x++){z.line(x,-2,x-1,2,x%2?P:Q)}z.rect(15,-3,5,1,O);z.rect(14,3,5,1,O);z.line(15,4,13,7,O);z.line(16,4,14,7,P)}
});
