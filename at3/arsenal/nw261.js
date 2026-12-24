// NW261 Reed and Hope (Wurfspieß 0). Vorbild: Wurfspieße mit Schilfschaft und Knochenspitze, wie es sie seit der Steinzeit gibt: hohles Rohr mit Knoten, ein geschliffener Röhrenknochen mit Sehne festgewickelt; hier hängen Wedel und ein Blatt noch dran.
// Regel 9: Der Wedel ist 12 breit, weil man das Schilf am Umriss nur daran erkennt; das Rohr bleibt 3 dick.
AT3ARSENALBILD.neu('nw261',{
 satz:'The reed is hollow. So are the odds.',
 spitze:43,
 flaechen:[[25,-3,18,7]],
 male(z,q){const R='#2a2415',W='#b7a558',V='#e0d189',X='#7f7236',GR='#7c8a3e',GD='#535f2a',P='#8b6a4e',PH='#b8957a',PD='#5d4433',K='#e8dcb9',KH='#fff9e4',KD='#a8946a',S='#c9b48a',SD='#7d6440';
  // Wedel: fedrige Rispen, nach hinten unten hängend
  const E=[[-20,-5],[-21,-3],[-19,-2],[-22,0],[-20,2],[-21,4],[-18,5],[-16,6]];
  for(const [x,y] of E){z.line(-10,0,x,y-1,R);z.line(-10,1,x,y+1,R)}
  E.forEach(([x,y],i)=>{z.line(-10,0,x,y,[P,PH,PD][i%3]);z.pix(x+3,y-1+(i%2)*2,PH)});
  // Rohr: dünn, Glieder zwischen den Knoten
  z.rect(-11,-1,39,3,R);z.line(-11,0,27,0,W);
  for(const x of [-9,1,11,21]){z.line(x+1,0,x+6,0,V);z.rect(x,-2,2,5,R);z.rect(x,-1,2,3,X);z.pix(x,-1,V)}
  // ein Blatt am Knoten, abgeknickt
  z.poly([[11,-1],[15,-5],[19,-7],[20,-6],[23,-3],[22,-2],[18,-4],[14,0]],R);z.line(12,-1,16,-5,GR);z.line(13,-1,17,-4,GD);z.line(16,-5,19,-6,GR);z.line(19,-5,21,-3,GD);
  // Griff: ein Grasband
  z.rect(-5,-2,5,5,R);z.rect(-4,-1,3,3,GD);z.line(-4,-1,-4,1,GR);z.line(-2,-1,-2,1,GR);
  // Knochenspitze: gespaltener Röhrenknochen, hinten das Gelenk, vorn schief geschliffen
  z.poly([[25,-2],[27,-3],[30,-3],[36,-2],[43,0],[43,1],[36,3],[31,3],[27,4],[25,3]],R,true);
  z.poly([[26,-1],[28,-2],[31,-2],[36,-1],[42,0],[42,1],[36,2],[31,2],[28,3],[26,2]],K,true);
  z.line(28,-2,31,-2,KH,true);z.line(31,-1,36,-1,KH,true);z.line(36,0,42,0,KH,true);z.line(31,1,38,1,KD,true);z.line(33,0,35,0,KD,true);
  // Sehne: drei Windungen, ein loses Ende
  z.rect(23,-2,6,5,R);for(const x of [24,26,28]){z.line(x,-2,x,2,S);z.line(x-1,-1,x-1,1,SD)}z.pix(25,3,S);z.pix(24,4,S);z.pix(23,4,SD)}
});
