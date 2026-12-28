// NS099 Temple Front (Turmschild 6++). Vorbild: die Schauseite römischer Podiumstempel (z. B. Maison Carrée in Nîmes): Treppe, vier kannelierte Säulen, Gebälk mit Inschrift, Giebel mit Eckaufsätzen (Akroteren). Hier in Miniatur aus Gold, dahinter dunkle Cella mit verschlossener Tür. Keinem Gott geweiht, nur dem Opferstock.
(()=>{
 const u=(x,y)=>{x=Math.round(x);y=Math.round(y);const a=Math.abs(x);
  // Giebel, Eckaufsätze, Firstaufsatz, Gebälk, Säulenwand, Stufen
  if(y<=-12&&y>=-20)return a<=(y+20)*1.75+1||y>=-18&&y<=-13&&a>=14&&a<=16;
  if(y<-20)return y>=-24&&a<=(y===-24?1:2);
  return y<=-7?a<=16:y<=11?a<=12:y<=14?a<=13:y<=17&&a<=15},
 D='#241509',G=['#d99c2b','#f6d06a','#fff4c0','#a36c1a','#6b430f'],N='#161129';
AT3ARSENALBILD.neu('ns099',{
 satz:'Donations welcome. Refunds are in the hands of the gods.',
 umriss:u,
 vorn(z,q){const f=z.farben;
  z.rect(-17,-24,35,46,G[0]);
  // Cella im Schatten: Mauer, Bronzetür, Lichtkante
  z.rect(-13,-7,27,20,N);z.rect(-12,-5,25,17,'#231b3d');z.rect(-3,-4,7,16,D);z.rect(-2,-3,5,15,'#7d4c1e');z.rect(-2,-3,1,15,'#b57a36');z.rect(0,-3,1,15,D);z.pix(-1,4,G[1]);z.pix(1,4,G[1]);
  for(const y of [0,7]){z.rect(-2,y,5,1,'#4c2c10')}
  // vier Säulen: Kapitell, kannelierter Schaft, Basis
  for(const x of [-10,-5,5,10]){z.rect(x-2,-6,5,18,'#0c0918');z.rect(x-1,-4,3,14,G[0]);z.rect(x-1,-4,1,14,G[2]);z.rect(x+1,-4,1,14,G[3]);
   for(let y=-3;y<9;y+=3)z.pix(x,y,G[1]);
   z.rect(x-2,-6,5,1,G[1]);z.rect(x-2,-5,5,1,G[0]);z.pix(x-2,-4,G[1]);z.pix(x+2,-4,G[3]);z.pix(x,-5,G[2]);z.pix(x+2,-5,G[4]);
   z.rect(x-2,10,5,2,G[0]);z.rect(x-2,10,5,1,G[1]);z.rect(x+1,11,2,1,G[4])}
  // Gebälk: Farbfries des Hauses mit Buchstaben, Zahnschnitt darunter
  z.rect(-16,-12,33,6,D);z.rect(-15,-11,31,1,G[2]);z.rect(-15,-10,31,2,f.stoff);z.rect(-15,-10,31,1,'#ffffff28');for(const [x,b] of [[-12,1],[-10,2],[-7,1],[-5,1],[-3,2],[0,1],[2,2],[5,1],[7,2],[10,1],[12,1],[-14,1],[14,1]])z.rect(x,-10,b,2,b>1?G[1]:G[2]);
  z.rect(-15,-8,31,1,G[1]);for(let x=-14;x<=14;x+=2)z.pix(x,-7,G[0]);
  // Giebel: schräges Gesims mit Licht links, dunkles Feld, Kranz mit rotem Stein
  for(let y=-20;y<=-12;y++){const n=Math.floor((y+20)*1.75+1);z.rect(-n,y,2*n+1,1,D);for(let x=-n+1;x<n;x++)z.pix(x,y,x<-n+3?G[2]:x<-n+4?G[1]:x>n-3?G[3]:x>n-4?G[4]:'#3a2350')}
  z.rect(-14,-12,29,1,G[1]);z.rect(1,-12,14,1,G[0]);
  z.kreis(0,-15,2,G[0]);z.pix(-1,-16,G[2]);z.pix(0,-15,'#c22a2a');z.pix(1,-14,G[4]);z.pix(-4,-14,G[1]);z.pix(-5,-14,G[0]);z.pix(-6,-13,G[1]);z.pix(4,-14,G[0]);z.pix(5,-14,G[3]);z.pix(6,-13,G[0]);z.pix(-3,-13,G[0]);z.pix(3,-13,G[3]);
  // Aufsätze: Goldkugel am First, Feuerschalen an den Ecken
  z.rect(-1,-23,3,4,G[0]);z.rect(-1,-23,2,2,G[1]);z.pix(-1,-23,G[2]);z.pix(1,-21,G[3]);z.rect(-1,-20,3,1,G[4]);
  for(const s of [-15,15]){z.rect(s-1,-18,3,6,G[0]);z.pix(s-1,-17,G[2]);z.pix(s,-17,G[1]);z.rect(s+1,-17,1,4,G[3])}
  // Stufen, jede heller Tritt, dunkle Stirn; Blut rinnt die Mitte herab
  for(const [y,n,h] of [[12,13,3],[15,15,3]]){z.rect(-n,y,2*n+1,h,G[0]);z.rect(-n,y,2*n+1,1,G[1]);z.rect(-n,y,n,1,G[2]);z.rect(-n,y+h-1,2*n+1,1,G[4]);z.rect(n-3,y+1,4,1,G[3])}
  z.rect(-1,11,3,2,'#8c1a17');z.rect(0,12,2,4,'#b0261f');z.rect(0,16,1,1,'#8c1a17');z.rect(1,14,1,1,'#e06a50')},
 hinten(z,q){const f=z.farben,H=['#8c6440','#ad8155','#64452b'];
  z.rect(-17,-24,35,46,H[0]);
  for(let y=-20;y<=-12;y++){const n=Math.floor((y+20)*1.75+1);z.rect(-n,y,2*n+1,1,H[2]);z.rect(-n+1,y,2,1,G[1]);z.rect(n-2,y,2,1,G[3])}
  z.rect(-1,-23,3,4,G[3]);for(const s of [-15,15]){z.rect(s-1,-18,3,6,G[3]);z.rect(s-1,-18,1,5,G[0])}
  // Bohlen, Goldblech greift um die Kanten
  for(const x of [-9,-4,1,6]){z.rect(x,-7,1,20,H[2]);z.rect(x+1,-7,1,20,H[1])}for(const [x,y] of [[-7,-4],[3,8],[9,-3],[-11,5],[-2,9]])z.line(x,y,x,y+3,H[2]);
  z.rect(-12,-7,2,20,G[0]);z.rect(11,-7,2,20,G[3]);z.rect(-16,-12,33,5,D);z.rect(-15,-11,31,3,'#6a452a');z.rect(-15,-11,31,1,H[1]);for(const x of [-11,-4,4,11])z.pix(x,-10,G[2]);
  for(const [y,n] of [[12,13],[15,15]]){z.rect(-n,y,2*n+1,3,H[2]);z.rect(-n,y,2*n+1,1,H[1]);z.rect(-n,y,2,3,G[0]);z.rect(n-1,y,2,3,G[3])}
  // Stützstrebe, Purpurpolster, Armriemen, Griff
  z.rect(-8,-4,17,11,D);z.rect(-7,-3,15,9,'#5f2a52');z.rect(-7,-3,15,1,'#96528a');for(const x of [-5,0,5])z.pix(x,4,'#96528a');
  z.rect(-10,-1,21,5,D);z.rect(-10,-1,21,3,f.leder);z.rect(-10,-1,21,1,'#a5794c');z.rect(-2,-2,5,6,D);z.rect(-1,-2,3,5,G[0]);z.rect(-1,-2,1,5,G[2]);for(const x of [-9,9])z.pix(x,0,G[2])}
})})();
