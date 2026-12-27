// NW022 Antenna Sword (Kurzschwert 0+). Vorbild: Antennenschwerter der späten Bronze- und Hallstattzeit, um 1000–800 v. Chr.: ganz aus Bronze, Vollgriff mit drei Wülsten, am Ende zwei nach außen eingerollte Fühler und dazwischen ein kleiner Dorn, halbrunde Heftschulter mit drei Nieten, fast gerade Klinge mit scharfen Rippen. Die Fühler sind zusammen breiter als ein gewöhnlicher Knauf, weil man das Schwert gerade daran erkennt; sie bleiben dafür dünn.
AT3ARSENALBILD.neu('nw022',{
 satz:'Excellent reception. It picks up every scream.',
 spitze:38,
 flaechen:[[14,-4,24,9]],
 male(z,q){const R='#2b1f16',M='#a9793a',L='#cc9c50',H='#f4dc9a',D='#754d22',G='#dcae5c',g='#8d6029',P='#6f8f73',N='#4f6f58';
  // Klinge: fast gerade, im vorderen Drittel ein wenig breiter, dann die Spitze
  z.poly([[9,-3],[20,-3],[28,-4],[32,-3],[36,-1],[38,0],[38,1],[36,2],[32,4],[28,5],[20,4],[9,4]],R);
  z.poly([[9,-2],[20,-2],[28,-3],[32,-2],[36,0],[37,0],[37,1],[36,1],[32,3],[28,4],[20,3],[9,3]],M);
  z.line(10,-2,20,-2,H);z.line(21,-3,29,-3,H);z.line(30,-3,36,0,H);z.line(10,3,20,3,D);z.line(21,3,29,4,D);z.line(30,3,35,1,D);
  // Mittelrippe und zwei Begleitrippen, laufen zur Spitze zusammen
  z.line(12,0,37,0,L);z.line(12,1,34,1,D);z.line(13,-1,26,-1,g);z.line(27,-2,31,-1,g);z.line(13,2,26,2,L);
  // Grünspan und zwei Scharten
  for(const [x,y] of [[17,0],[18,0],[18,-1],[25,2],[26,3],[31,1]])z.pix(x,y,P);z.pix(17,1,N);z.pix(25,3,N);z.pix(23,-3,R);z.pix(33,3,R);
  // halbrunde Heftschulter, umfasst die Klinge; drei Nieten
  z.poly([[6,-3],[8,-5],[12,-5],[14,-3],[12,-2],[11,0],[11,1],[12,3],[14,4],[12,6],[8,6],[6,4]],R);z.poly([[7,-3],[8,-4],[12,-4],[13,-3],[11,-2],[10,0],[10,1],[11,3],[13,4],[12,5],[8,5],[7,4]],G);
  z.line(8,-4,12,-4,H);z.line(8,5,12,5,g);z.line(7,-2,7,3,g);for(const y of [-3,0,3]){z.pix(9,y,R);z.pix(9,y-1,H)}
  // Vollgriff mit drei Wülsten
  z.rect(-9,-2,16,5,R);z.rect(-9,-1,16,3,M);z.line(-9,-1,6,-1,L);z.line(-9,1,6,1,D);
  for(const x of [-6,-1,4]){z.rect(x,-3,3,7,R);z.rect(x,-2,2,5,G);z.line(x,-2,x,1,H);z.line(x,2,x+1,2,g)}
  // Querstück am Griffende mit Dorn
  z.rect(-12,-3,4,7,R);z.rect(-11,-3,2,7,G);z.line(-11,-3,-11,3,H);z.rect(-15,-1,3,3,R);z.pix(-14,0,G);z.pix(-13,0,G);z.pix(-12,0,G);
  // zwei Fühler, nach außen und innen eingerollt
  const F=['  RRRRR ',' RgGGHHR','RgGRRRGR','RgR  RGR','RgRRRRGR','RgGGGRGR',' RRRRRGR','     RGR'];
  for(const s of [-1,1])F.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!==' ')z.pix(-16+i,s<0?-9+j:9-j,{R,G,g,H:s<0?H:G}[c])}));
  z.pix(-14,-8,P);z.pix(-10,6,P)}
});
