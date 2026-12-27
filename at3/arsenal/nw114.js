// NW114 Parashu Pair (Doppelaxt 4+). Vorbild: indische Streitaxt (Parashu, später Tabar), 17. und 18. Jh.: ganz aus Stahl, stark geschwungene Sichelklinge auf schmalem, durchbrochenem Hals, goldtauschierte Ranken, Stoßspitze oben, spiralig verzierter Stahlstiel. Hier zwei Blätter Rücken an Rücken.
AT3ARSENALBILD.neu('nw114',{
 satz:'Two smiles in one steel face. Neither is friendly.',
 spitze:38,
 flaechen:[[3,6,31,16],[3,-21,31,16],[28,-4,10,9]],
 male(z,q){const R='#15191e',M='#7f909b',L='#b4c3ca',H='#f4fbfb',D='#4a5963',N='#2b3843',G='#d9a43c',GH='#ffe596',GD='#80571b',C='#8e2738',CH='#c9505c',CD='#521420',E='#e04a4a';
  // Stahlstiel, dunkel gebläut, Goldband in Spiralen
  z.rect(-14,-2,44,5,R);z.rect(-13,-1,42,3,N);z.line(-13,-1,28,-1,M);z.line(-13,1,28,1,'#1f2931');for(let x=8;x<14;x+=3){z.pix(x,1,GD);z.pix(x+1,0,G);z.pix(x+2,-1,GH)}
  // Griff: roter Samt zwischen zwei Goldringen, Knauf als Knospe
  z.rect(-10,-2,17,5,R);z.rect(-9,-1,15,3,C);z.line(-9,-1,5,-1,CH);z.line(-9,1,5,1,CD);for(let x=-7;x<5;x+=4)z.pix(x,0,G);
  for(const x of[-11,6]){z.rect(x,-3,3,7,R);z.rect(x+1,-2,1,5,G);z.pix(x+1,-2,GH);z.pix(x+1,2,GD)}
  z.poly([[-19,0],[-16,-3],[-13,-3],[-11,-1],[-11,2],[-13,4],[-16,4],[-19,1]],R);z.poly([[-18,0],[-16,-2],[-13,-2],[-12,-1],[-12,2],[-13,3],[-16,3],[-18,1]],G);z.line(-17,-1,-15,-2,GH);z.line(-16,3,-13,3,GD);z.line(-15,0,-13,0,GD);
  // zwei Sicheln; die Hörner schwingen weit zurück, das obere Blatt fängt das Licht
  for(const s of[1,-1]){const o=s<0,p=(A,f)=>z.poly(A.map(([x,y])=>[x,s*y+(o?1:0)]),f),l=(a,b,c,d,f)=>z.line(a,s*b,c,s*d,f),x=(a,b,f)=>z.pix(a,s*b,f);
   p([[15,2],[22,2],[22,6],[21,10],[25,11],[29,9],[31,6],[34,5],[33,10],[30,15],[25,19],[19,21],[13,20],[8,17],[4,12],[2,6],[5,7],[8,10],[12,12],[16,10],[15,6]],R);
   p([[16,2],[21,2],[21,6],[20,11],[25,12],[29,10],[32,7],[32,10],[29,14],[24,18],[19,20],[13,19],[9,16],[5,12],[4,8],[7,11],[12,13],[17,11],[16,6]],H);
   p([[16,2],[21,2],[21,6],[20,11],[25,12],[29,10],[31,9],[28,13],[24,16],[19,18],[14,17],[10,15],[6,11],[7,11],[12,13],[17,11],[16,6]],o?L:M);
   // Hohlschliff und Goldranke entlang der Innenkante
   l(12,14,17,12,D);l(20,12,25,13,D);l(25,13,28,11,D);
   for(const[a,b]of[[10,14],[12,15],[14,16],[16,15],[18,16],[20,15],[22,15],[24,14],[26,13]])x(a,b,(a>>1)%2?G:GH);
   x(17,14,GD);x(21,14,GD);x(19,14,E);
   // Hals: durchbrochen, Goldrand
   l(16,3,16,8,GD);l(20,3,20,8,G);l(18,4,18,9,o?L:M)}
  for(const y of[5,6,-5,-6]){z.loch(18,y,1,1)}
  // Haus: Goldblock mit rotem Stein
  z.rect(14,-4,9,9,R);z.rect(15,-3,7,7,G);z.rect(15,-3,7,1,GH);z.line(15,-3,15,2,GH);z.rect(15,3,7,1,GD);z.rect(17,-1,3,3,R);z.rect(17,-1,2,2,E);z.pix(17,-1,'#ffc2b0');
  // Stoßspitze: Blatt mit Mittelgrat, sitzt auf einem Goldring
  z.poly([[26,-3],[29,-4],[33,-3],[38,0],[38,1],[33,4],[29,5],[26,4]],R);z.poly([[27,-2],[30,-3],[33,-2],[37,0],[37,1],[33,3],[30,4],[27,3]],M);z.line(28,-2,33,-2,H);z.line(34,-1,37,0,H);z.line(28,0,35,0,L);z.line(28,1,34,1,D);z.line(29,3,33,2,D);
  z.rect(24,-3,4,7,R);z.rect(25,-2,2,5,G);z.rect(25,-2,2,1,GH);z.rect(25,2,2,1,GD)}
});
