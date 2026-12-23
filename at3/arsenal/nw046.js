// NW046 Sica (Gladius 2). Vorbild: Waffe des Thraex auf Reliefs und Lampen der Kaiserzeit: kurzes Schwert, dessen Klinge in der Mitte wie ein Knie hart nach oben abknickt, um hinter den Schild zu stechen; gerippter Beingriff, runder Knauf, kleine ovale Parierplatte.
AT3ARSENALBILD.neu('nw046',{
 satz:'Goes around the shield. Goes through the owner.',
 spitze:42,
 flaechen:[[13,-2,29,16]],
 male(z,q){const R='#22211f',M='#98a5a6',L='#c0cbcb',H='#f3f8f5',D='#5b6869',B='#b3803a',G='#f0c878',T='#6b471d',K='#e2d4b0',KD='#9d8860',KH='#fbf3da';
  // Griff und erste Klingenhälfte liegen auf einer schrägen Achse durch die Hand, so endet die Spitze auf y 0
  const p=(u,v)=>[u*.96-v*.28,u*.28+v*.96],P=(A,c)=>z.poly(A.map(a=>p(a[0],a[1])),c),l=(a,b,c,d,f)=>{const s=p(a,b),e=p(c,d);z.line(s[0],s[1],e[0],e[1],f)};
  // Beingriff mit drei breiten Fingerrillen
  P([[-10,-3],[9,-3],[9,3],[-10,3]],R);P([[-9,-2],[8,-2],[8,2],[-9,2]],K);l(-9,-2,7,-2,KH);l(-9,1,7,1,KD);for(const u of [-6,-2,2]){l(u,-2,u,2,'#6f5c3a')}
  // runder Knauf
  P([[-16,-2],[-14,-5],[-11,-5],[-8,-2],[-8,2],[-11,5],[-14,5],[-16,2]],R);P([[-15,-2],[-13,-4],[-11,-4],[-9,-2],[-9,2],[-11,4],[-13,4],[-15,2]],B);l(-14,-2,-12,-3,G);l(-14,-1,-13,-2,G);l(-13,3,-10,3,T);
  // Klinge: gerade bis zum Knie, dort eine harte Ecke, dann lang und schmal zur Spitze
  z.poly([[9,-1],[26,5],[40,-1],[42,-1],[42,1],[37,5],[27,14],[24,14],[9,7]],R);
  z.poly([[10,1],[26,7],[39,0],[41,0],[41,1],[36,4],[26,12],[24,12],[10,6]],M);
  // dunkler Rücken innen, Grat, breite helle Schneide außen
  z.poly([[10,1],[26,7],[38,0],[39,1],[26,9],[10,3]],D);z.line(11,4,25,9,L);z.line(26,9,37,2,L);
  z.line(11,5,24,11,H);z.line(24,12,26,12,H);z.line(26,11,36,4,H);z.line(36,3,41,0,H);z.line(26,6,26,8,'#2f3a3c');
  // ovale Parierplatte über der Klingenwurzel
  P([[7,-6],[11,-6],[12,-4],[12,4],[11,6],[7,6]],R);P([[8,-5],[10,-5],[11,-3],[11,3],[10,5],[8,5]],B);l(8,-5,8,4,G);l(10,-2,10,4,T)}
});
