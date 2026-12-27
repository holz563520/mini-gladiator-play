// NW140 The Applause (Keule T, Turnierpreis). Erfunden: geballte Faust aus geädertem weißem Marmor, wie von einer Kolossalstatue abgeschlagen; die Finger sind zur Handfläche gefaltet, der Daumen liegt darüber. Am Gelenk ein goldener Lorbeerkranz, Stiel aus Porphyr mit Golddraht.
// Regel 9: Die Faust ist samt Rand 18 breit, weil vier Finger und der Daumen in Spielgröße lesbar sein müssen; der Stiel bleibt dafür 5 dick.
AT3ARSENALBILD.neu('nw140',{
 satz:'One hand clapping. The other side stays silent.',
 spitze:29,
 flaechen:[[14,-10,15,20]],
 male(z,q){const R='#1a1714',P=['#6d6a72','#9b98a0','#c6c3c4','#e6e2da','#ffffff'],A='#a9a6b4',G='#d9a02f',H='#ffe58c',N='#fffbe0',g='#8a5815',V='#5a1f2c',v='#8c3a45';
  // Handrücken und Ballen
  z.poly([[8,-3],[12,-5],[15,-8],[19,-10],[24,-9],[26,-5],[26,7],[22,10],[16,9],[12,5],[8,4]],R);
  z.poly([[8,-2],[12,-4],[15,-7],[19,-8],[24,-7],[25,-4],[25,6],[21,8],[16,8],[12,4],[8,3]],P[2]);
  z.line(9,-2,14,-6,P[4]);z.line(15,-7,18,-8,P[4]);z.rect(13,3,5,3,P[1]);z.line(15,7,20,7,P[0]);z.line(11,3,14,6,P[0]);z.line(9,0,15,2,A);z.line(12,1,14,4,A);
  // vier Finger: Knöchel vorn, die Glieder zur Handfläche zurückgefaltet, jeder ein eigener Wulst
  [[-8,28],[-4,29],[0,29],[4,28]].forEach(([y,e],i)=>{const a=18+(i===3?1:0);z.rect(a-1,y-1,e-a,6,R);z.rect(a,y-1,e-a,6,R);z.rect(a,y,e-a-1,4,P[3]);z.line(a,y,e-3,y,P[4]);z.line(a,y+3,e-3,y+3,P[1]);z.pix(e-2,y,P[2]);z.pix(e-2,y+3,P[0]);z.pix(a,y+3,P[0]);
   z.line(a+4,y+1,a+4,y+3,P[1]);z.pix(a+1,y+1,P[4]);z.pix(a+1,y+2,P[2])});
  for(const y of[-9,9]){z.loch(28,y,1,1)}
  // Daumen: aus dem Ballen schräg über Zeige- und Mittelfinger, Nagel hell
  z.poly([[13,-5],[17,-6],[22,-3],[25,0],[25,3],[22,4],[18,2],[13,2]],R);z.poly([[13,-4],[17,-5],[21,-2],[24,1],[23,3],[21,3],[18,1],[13,1]],P[3]);z.line(14,-4,17,-4,P[4]);z.line(17,-4,21,-1,P[4]);z.line(17,1,20,3,P[1]);z.rect(22,1,2,1,P[4]);z.pix(21,2,P[1]);z.line(18,-3,18,-1,P[2]);
  // Adern im Marmor
  z.pix(20,-7,A);z.pix(21,-6,A);z.pix(24,5,A);z.pix(23,6,A);z.pix(15,-2,A);z.pix(16,-1,A);
  // Lorbeer: Reif am Gelenk, die Blätter stehen nach vorn und außen ab, rote Beeren
  const zug=(x,y,X,Y,w,c)=>{const n=Math.max(Math.abs(X-x),Math.abs(Y-y))*2;for(let i=0;i<=n;i++)z.rect(Math.round(x+(X-x)*i/n),Math.round(y+(Y-y)*i/n),w,w,c)};
  for(const s of[-1,1]){const o=s<0?-1:0,L=[[5,4,2,8],[8,4,9,9],[10,3,14,7]];
   for(const[x,y,X,Y]of L)zug(x-1,s*y+o-1,X-1,s*Y+o-1,4,R);
   for(const[x,y,X,Y]of L){zug(x,s*y+o,X,s*Y+o,2,s<0?G:g);z.line(x+(s<0?0:1),s*y,X+(s<0?0:1),s*Y,s<0?H:G);z.pix(X,s*Y,s<0?N:H)}
   z.pix(7,s*5,'#c2342e');z.pix(12,s*4,s<0?'#ff8a70':'#c2342e')}
  z.rect(4,-4,6,9,R);z.rect(5,-3,4,7,G);z.line(5,-3,5,3,H);z.line(8,-2,8,3,g);for(let y=-3;y<4;y+=2){z.pix(6,y,N);z.pix(7,y+1,g)}
  // Stiel: roter Porphyr, spiralig mit Golddraht, Goldknauf
  z.rect(-12,-2,17,5,R);z.rect(-11,-1,15,3,V);z.line(-11,-1,3,-1,v);for(let x=-10;x<3;x+=4){z.pix(x,1,g);z.pix(x+1,0,G);z.pix(x+2,-1,H)}z.pix(-8,0,'#c98a86');z.pix(0,0,'#c98a86');
  z.poly([[-15,-3],[-12,-3],[-11,-2],[-11,3],[-12,4],[-15,4],[-16,3],[-16,-2]],R);z.rect(-15,-2,4,5,G);z.line(-15,-2,-12,-2,H);z.pix(-15,-1,N);z.line(-14,2,-12,2,g)}
});
