// NW042 Recycled Horseshoe (Gladius 0+). Vorbild: Schmiedestücke aus alten Hufeisen, bei denen Rille und Nagellöcher absichtlich stehen bleiben. Erfunden ist die Form: Ein Schenkel ist gerade geklopft und angespitzt, der andere blieb krumm und schützt als Bügel die Hand; darum ist der Bügel so groß, an ihm erkennt man das Hufeisen.
AT3ARSENALBILD.neu('nw042',{
 satz:'Seven nail holes. The horse kept the luck.',
 spitze:42,
 flaechen:[[14,-4,28,11]],
 male(z,q){const R='#1f1a18',M='#7d7a76',L='#a39e96',H='#dcd9d0',D='#524d4a',X='#332c2a',O='#96502c',o='#c0703c',S='#c4a26a',s='#8a6b3f',V='#e6cd98';
  // Bügel: der Schenkel, der noch Hufeisen ist, läuft als halbes U unter der Hand zurück zum Knauf
  const U=[[11,4],[9,7],[5,9],[0,10],[-6,9],[-10,6],[-12,2],[-12,-3]],um=(o,w,f)=>{for(let i=0;i<U.length-1;i++){const[a,b]=U[i],[c,e]=U[i+1],n=Math.max(Math.abs(c-a),Math.abs(e-b));for(let k=0;k<=n;k++)z.rect(Math.round(a+(c-a)*k/n)-o,Math.round(b+(e-b)*k/n)-o,w,w,f)}};
  um(2,4,R);um(1,2,M);
  // Licht innen oben, Schatten unten; drei Nagellöcher
  z.line(5,8,0,9,L);z.line(0,9,-6,8,L);z.line(-7,8,-10,5,L);z.line(-13,2,-13,-3,L);
  for(const[x,y]of[[4,8],[-2,9],[-9,6]])z.rect(x,y,2,2,'#100c0b');
  // Stollen am Ende des Schenkels
  z.rect(-14,-6,5,4,R);z.rect(-13,-5,3,2,M);z.line(-13,-5,-11,-5,H);
  // Griff: Angel zwischen zwei Holzstücken, mit Zügelleder umwickelt
  z.rect(-11,-2,22,5,R);z.rect(-10,-1,19,3,s);for(let x=-9;x<8;x+=3){z.line(x,1,x+1,-1,S);z.pix(x+1,-1,V);z.pix(x+2,1,'#5e4627')}
  z.line(5,-3,8,-5,s);z.line(6,-3,9,-4,S);
  // Klinge: der gerade geklopfte Schenkel, überall gleich breit, erst ganz vorn spitz; jede Zeile als ruhiger Streifen
  const E=[29,33,36,39,41,37,33];for(let i=0;i<7;i++)z.rect(9,i-4,E[i]-8+(i===4?0:1),3,R);
  for(let i=0;i<7;i++)z.rect(9,i-3,E[i]-9+(i===3||i===4?1:0),1,i<1?L:i<5?M:i<6?L:H);
  // geschliffene Schneide unten und an der Spitze, Rücken mit zwei Hammerdellen
  z.line(36,1,40,1,H);z.line(33,2,36,2,H);z.line(33,-2,38,0,L);z.line(38,0,40,0,H);z.rect(15,-3,3,1,D);z.rect(23,-3,2,1,D);z.rect(27,3,2,1,L);
  // Rille des Hufeisens mit vier eckigen Nagellöchern; in einem steckt noch der krumme Nagel
  z.line(12,0,34,0,D);
  for(const x of[13,19,31]){z.rect(x,-1,3,3,X);z.rect(x+1,0,2,2,'#100c0b');z.line(x,2,x+2,2,L)}
  z.rect(25,-1,3,3,O);z.rect(25,-1,2,2,o);z.pix(25,-1,V);z.line(27,-2,28,-5,R);z.line(28,-2,29,-5,o);z.pix(29,-6,V);z.pix(30,-6,R);
  // Rost sitzt nur an den Löchern und an der Wurzel
  for(const[x,y]of[[16,2],[22,2],[34,1],[9,-2],[9,1],[10,2],[2,9],[-5,8],[-12,0]])z.pix(x,y,O)}
});
