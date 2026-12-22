// NW083 Otzi's Copper (Axt 1). Vorbild: Kupferbeil vom Hauslabjoch, um 3200 v. Chr.: Knieholm aus Eibe, rund 60 cm, das schlanke Knie vorn gegabelt; darin die trapezförmige Kupferklinge, mit Birkenteer verklebt und mit Lederriemen umwickelt.
AT3ARSENALBILD.neu('nw083',{
 satz:'Three thousand years old. The owner was shot in the back.',
 spitze:32,
 flaechen:[[18,8,14,9]],
 male(z,q){const R='#2a1d14',W='#8f5a30',V='#c08850',X='#643b1e',C='#cf753c',H='#ffcb98',D='#92492a',P='#6f9a7c',L='#dcc292',S='#94734a',T='#1b1512';
  // Kupferklinge zuerst, sie steckt in der Gabel: schmaler Nacken, zur Schneide hin weit ausgestellt
  z.poly([[22,6],[28,6],[29,10],[32,15],[32,16],[28,17],[22,17],[18,16],[18,15],[21,10]],R);
  z.poly([[23,6],[27,6],[28,10],[31,15],[28,16],[22,16],[19,15],[22,10]],C);
  z.line(23,9,20,14,H);z.line(27,9,30,14,D);z.line(26,9,28,13,D);z.pix(24,12,P);z.pix(25,10,P);z.pix(27,13,P);
  z.line(19,15,22,16,H);z.line(22,16,28,16,H);z.line(28,16,31,15,H);z.pix(25,14,D);
  // Holm: Eibenast, leicht krumm, biegt vorn ins Knie ab
  z.poly([[-14,-1],[-12,-2],[2,-2],[12,-3],[20,-5],[26,-5],[29,-3],[30,0],[29,8],[27,9],[23,9],[21,8],[21,2],[19,0],[12,1],[2,3],[-12,3],[-14,2]],R);
  z.poly([[-13,-1],[2,-1],[12,-2],[20,-4],[26,-4],[28,-3],[29,0],[28,8],[22,8],[22,1],[19,-1],[12,0],[2,2],[-13,2]],W);
  z.line(-12,-1,2,-1,V);z.line(3,-1,12,-2,V);z.line(13,-2,20,-4,V);z.line(20,-4,25,-4,V);z.line(26,-4,28,-2,V);
  z.line(-12,1,2,1,X);z.line(3,1,10,0,X);z.line(21,-1,23,1,X);z.pix(24,-2,X);z.pix(25,-2,R);z.pix(8,-1,X);z.pix(-7,0,X);
  // Wicklung: Lederriemen über der Gabel, unten quillt der Birkenteer
  z.rect(21,2,9,6,R);z.line(22,2,28,3,L);z.line(22,4,28,5,L);z.line(22,6,28,7,L);z.line(22,3,28,4,S);z.line(22,5,28,6,S);z.pix(22,7,S);z.pix(28,2,S);
  z.rect(23,8,5,1,T);z.pix(25,9,T);
  // loses Riemenende
  z.line(20,5,19,7,L);z.pix(19,8,S)}
});
