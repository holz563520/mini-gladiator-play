// NW228 Bardiche (Hellebarde 2+). Vorbild: Bardische, Osteuropa und Russland, 15.–17. Jh.: sehr langes, schmales Halbmondblatt, das weit über den Stiel hinausragt. Es sitzt zweimal fest: mit der Tülle in der Mitte und mit dem unteren Ende, das auf den Stiel genagelt und mit Riemen umwickelt ist; dazwischen bleibt ein offenes Fenster. Am Rücken kleine Löcher.
AT3ARSENALBILD.neu('nw228',{
 satz:'Fixed in two places. You will not be.',
 spitze:57,
 flaechen:[[19,1,38,18]],
 male(z,q){const R='#171a1c',M='#8c999f',L='#b3c0c4',H='#f1f8f6',D='#5c6970',X='#39444a',W='#6e3f28',V='#9b613c',S='#40231a',B='#5a2230',b='#8d3f4c',K='#34121b',G='#c4913f',g='#efcf86',T='#c7a878',t='#8a6b45';
  // Stiel: dunkles Holz, hinten Eisenspitze zum Abstellen
  z.rect(-20,-2,67,5,R);z.rect(-19,-1,65,3,W);z.line(-19,-1,45,-1,V);z.line(-19,1,45,1,S);z.line(9,0,14,0,S);z.line(26,0,31,0,S);
  z.poly([[-26,0],[-23,-2],[-19,-3],[-17,-3],[-17,4],[-19,4],[-23,3]],R);z.rect(-21,-1,3,3,M);z.line(-24,0,-20,0,L);z.line(-21,-1,-19,-1,H);z.line(-21,2,-19,2,X);
  // Griff: weinrotes Tuch, mit Messingnägeln
  z.rect(-11,-2,20,5,R);z.rect(-10,-1,18,3,B);z.line(-10,-1,7,-1,b);z.line(-10,1,7,1,K);for(let x=-9;x<8;x+=4){z.pix(x,0,g);z.pix(x+1,0,G)}
  // Blatt: außen und innen je ein Bogen, am unteren Ende läuft es am Stiel aus, vorn ist die Spitze auf der Achse
  const u=x=>(x-36.5)/20.5,A=x=>Math.max(0,1-u(x)*u(x)),a=x=>x>54?56-x:Math.round(17*A(x)),i=x=>x>54?0:Math.round(10*A(x));
  for(let x=17;x<57;x++)z.rect(x,i(x)-1,1,a(x)-i(x)+3,R);
  for(let x=18;x<57;x++){const p=i(x),e=a(x),n=e-p;for(let y=p;y<=e;y++)z.pix(x,y,y>=e?H:y===e-1&&n>3?L:y===p?L:y===p+1&&n>4?D:M)}
  // Schliff über der Schneide, Zierrille und Löcher am Rücken
  for(let x=24;x<51;x++){const e=a(x);z.pix(x,e-3,D);if(x%2)z.pix(x,e-2,L)}
  for(const x of [27,30,43,46]){z.pix(x,i(x)+2,X)}
  // unteres Ende: auf den Stiel genagelt, mit Riemen umwickelt
  z.poly([[13,-1],[15,-2],[22,-2],[22,3],[15,3],[13,2]],R);z.rect(15,-1,7,3,M);z.line(15,-1,21,-1,H);z.line(15,1,21,1,D);z.pix(14,0,L);z.pix(15,0,g);
  z.rect(17,-3,4,8,R);z.rect(18,-2,2,6,T);z.line(18,-1,19,0,t);z.line(18,2,19,3,t);z.pix(17,5,T);z.pix(16,6,t);z.pix(16,7,T);
  // Tülle in der Mitte: Ring um den Stiel, breiter Hals zum Blatt
  z.rect(33,2,7,8,R);z.rect(34,2,5,9,M);z.rect(34,2,1,8,L);z.rect(38,2,1,8,D);z.line(36,4,36,9,D);
  z.rect(32,-3,9,7,R);z.rect(33,-2,7,5,M);z.rect(33,-2,7,1,H);z.rect(33,2,7,1,D);z.rect(33,-1,1,3,L);z.rect(39,-1,1,3,X);z.pix(36,0,g);z.pix(36,1,G);
  // Stielende mit Messingkappe
  z.rect(44,-3,4,7,R);z.rect(44,-2,3,5,G);z.line(44,-2,46,-2,g);z.line(44,2,46,2,'#7d5923')}
});
