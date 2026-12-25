// NW030 Katzbalger (Kurzschwert 3). Vorbild: Seitenwaffe der Landsknechte, Süddeutschland um 1520: gerade, gleich breite Klinge mit drei Hohlkehlen und rundem Ort; Parierstange aus gedrehtem Eisen, als S zu einer Acht eingerollt, Messingkugeln an den Enden; Holzgriff, der in einen geriffelten, nach hinten ausgestellten Knauf übergeht. Die Acht ist höher als der Richtwert aus Regel 9, weil man das Vorbild gerade daran erkennt; dafür ist sie dünn und offen.
AT3ARSENALBILD.neu('nw030',{
 satz:'Named after a cat fight. The cats were not consulted.',
 spitze:38,
 flaechen:[[16,-3,22,7]],
 male(z,q){const R='#22262b',M='#a4b1b8',H='#eef6f7',L='#c6d1d5',D='#6d7c85',K='#87959c',E='#7f8d96',I='#48535c',B='#c8953f',C='#f2d283',S='#80581f',W='#7a4a2a',V='#a56d40',X='#4a2a18';
  // Knauf: Eisen, längs geriffelt, nach hinten ausgestellt
  z.poly([[-15,-4],[-13,-4],[-8,-2],[-8,3],[-13,5],[-15,5]],R);z.poly([[-14,-3],[-13,-3],[-8,-1],[-8,2],[-13,4],[-14,4]],E);
  z.line(-14,-3,-9,-1,H);z.line(-14,-1,-9,0,I);z.line(-14,0,-9,0,L);z.line(-14,2,-9,1,I);z.line(-13,3,-9,2,D);
  // Griff: Holz, schräg geschnitzt
  z.rect(-8,-2,16,5,R);z.rect(-8,-1,16,3,W);for(let x=-7;x<7;x+=3){z.pix(x,1,X);z.pix(x+1,0,X);z.pix(x+1,-1,V);z.pix(x+2,-1,V)}z.rect(-8,-1,1,3,B);z.pix(-8,-1,C);
  // Klinge: gleich breit, runder Ort, drei Hohlkehlen
  z.poly([[11,-3],[34,-3],[36,-2],[37,-1],[38,0],[38,1],[37,2],[36,3],[34,4],[11,4]],R);z.poly([[11,-2],[34,-2],[36,-1],[37,0],[37,1],[36,2],[34,3],[11,3]],M);
  z.line(12,-2,34,-2,H);z.pix(35,-1,H);z.pix(36,0,H);z.line(12,2,33,2,L);
  z.line(15,-1,25,-1,D);z.line(15,1,25,1,D);z.line(15,0,25,0,L);z.line(27,0,32,0,D);z.pix(26,0,K);
  // Parierstange: gedrehtes Eisen als Acht, Messingkugeln
  const F={r:R,h:'#cfdade',m:'#8494a0',d:'#57636d',B:B,C:C,S:S},G=[
   '...rrrrrrr...',
   '..rhhmhhmhr..',
   '.rhmdddddhmr.',
   '.rmd.....dhr.',
   '.rhd.....dhr.',
   '.rhd...rrrmr.',
   '.rmhd.rCBrhr.',
   '..rhmdrBSrr..',
   '...rmhhrr....',
   '....rhmhr....'],A=G.concat(G.slice(0,9).reverse().map(s=>[...s].reverse().join('')));
  A.forEach((s,j)=>[...s].forEach((c,i)=>{if(F[c])z.pix(4+i,j-9,F[c])}))}
});
