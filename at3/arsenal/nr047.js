// NR047 Corinthian Hoplite (Metall 2). Vorbild: Griechenland, 7. Jh. v. Chr. (Glockenpanzer aus Argos, korinthische Helme aus Olympia): Helm aus einem Stück Bronze mit Mandelaugen, langem Nasenblech und schmalem Schlitz bis zum Kinn, hoher Busch aus Rosshaar mit langem Schweif; Panzer aus zwei Schalen mit hohem Kragen, eingerollten Brustbögen und unten weit ausgestelltem Rand wie eine Glocke; Beinschienen ohne Riemen, die nur durch ihre Federkraft halten.
AT3ARSENALBILD.neu('nr047',{
 satz:'It rings when hit. Dinner is not served.',
 delle:[0,0],
 nah:{unter:{schulter:'haut',bein:'haut',arm:'haut'},farben:{grund:'#b57a34',metall:'#b57a34',kante:'#f3cd84',besatz:'#7f5020',dunkel:'#432812',leder:'#6d4229',stoff:'#2f4668',niete:'#ffe7ae'}},
 helm(z,k,hinten){const f=z.farben,R='#291809',N='#0e0a07',W='#eadfc6',V='#b9ab8c',B='#4a6892';
  // Busch: dunkelblaues Rosshaar, oben helle Spitzen, sitzt auf einer flachen Schiene
  const busch=z.nah&&!hinten;
  if(busch||hinten){const u=hinten?9:-9;z.poly([[-3,-10],[-4,-16],[-2,-19],[3,-19],[5,-16],[4,-10]],R);z.poly([[-2,-10],[-3,-16],[-1,-18],[2,-18],[4,-16],[3,-10]],f.stoff);z.rect(-2,-18,5,2,W);z.rect(-3,-16,7,1,V);z.line(-1,-15,-1,-11,B);z.line(2,-15,2,-11,B)}
  else{z.poly([[8,-10],[13,-13],[13,-16],[9,-19],[-5,-19],[-11,-16],[-14,-10],[-14,10],[-12,15],[-10,14],[-10,-4],[-8,-9],[-4,-12],[2,-13]],R);
   z.poly([[8,-12],[12,-14],[12,-16],[8,-18],[-5,-18],[-10,-15],[-13,-9],[-13,10],[-12,13],[-11,12],[-11,-4],[-9,-9],[-5,-13],[2,-14]],f.stoff);
   z.line(11,-16,8,-18,W);z.line(8,-18,-5,-18,W);z.line(-5,-18,-10,-15,W);z.line(-10,-15,-13,-9,W);z.line(-13,-9,-13,9,V);z.line(10,-16,7,-17,V);z.line(7,-17,-4,-17,V);z.line(-5,-17,-9,-14,V);z.line(-9,-14,-12,-9,V);
   for(const [a,b,c,d] of [[8,-13,9,-15],[5,-14,5,-16],[1,-14,1,-16],[-3,-14,-4,-16],[-6,-12,-8,-14],[-9,-9,-11,-11],[-11,-4,-12,-5],[-11,1,-12,0],[-11,6,-12,5]])z.line(a,b,c,d,B)}
  // Glocke, hinten tief in den Nacken gezogen und ausgestellt, vorn spitze Wangen bis unter das Kinn
  if(hinten||z.nah)z.poly([[-10,2],[-9,-6],[-5,-10],[-1,-12],[2,-12],[6,-10],[10,-6],[11,2],[10,8],[11,12],[8,14],[-7,14],[-10,12],[-9,8]],R);
  else z.poly([[-10,2],[-9,-6],[-5,-10],[0,-12],[5,-11],[9,-8],[11,-3],[11,8],[9,14],[1,14],[-4,10],[-9,11],[-12,10],[-10,6]],R);
  if(hinten||z.nah)z.poly([[-9,2],[-8,-5],[-5,-9],[-1,-11],[2,-11],[6,-9],[9,-5],[10,2],[9,8],[10,12],[7,13],[-6,13],[-9,12],[-8,8]],f.grund);
  else z.poly([[-9,2],[-8,-5],[-5,-9],[0,-11],[5,-10],[8,-7],[10,-3],[10,8],[8,13],[2,13],[-4,9],[-9,10],[-10,9],[-9,6]],f.grund);
  // Licht links oben, Schatten rechts und unten, Knick rund um die Kalotte
  z.line(-7,-4,-4,-8,f.kante);z.line(-4,-8,0,-10,f.kante);z.line(-6,-4,-4,-7,f.kante);z.pix(-3,-7,f.niete);z.pix(-2,-8,f.niete);z.line(-8,0,-8,5,f.kante);z.line(9,-3,9,1,f.besatz);z.line(8,-6,9,-4,f.besatz);
  z.line(-8,-2,-3,-3,f.besatz);if(z.nah&&!hinten)z.line(9,-2,4,-3,f.besatz);
  if(hinten){z.line(-3,-3,3,-3,f.besatz);z.line(3,-3,9,-2,f.besatz);z.rect(-9,11,18,1,f.kante);z.rect(-8,12,16,1,f.besatz);z.rect(-3,-11,7,25,R);z.rect(-2,-11,5,24,f.stoff);z.line(-1,-10,-1,11,B);z.line(1,-10,1,10,B);z.rect(-2,11,5,2,V);return}
  // Gesicht: zwei Mandelaugen, Nasenblech, Schlitz; m = Mitte des Gesichts
  const m=z.nah?0:4,l=z.nah?5:5,r=z.nah?5:4;
  for(const [s,w] of [[-1,l],[1,r]]){if(z.nah){z.poly([[s*1.8,3.4],[s*2.6,.6],[s*5,-.2],[s*8,1.8],[s*6.4,4.4],[s*3,5]],f.kante);z.poly([[s*2.4,3.2],[s*3,1.2],[s*5,.5],[s*7.2,2],[s*6,3.8],[s*3.2,4.3]],N);continue}const a=s<0?m-w-1:m+2,o=s<0?a:a+w-1,i=s<0?a+w-1:a;z.rect(a,1,w,3,N);z.rect(s<0?a+1:a,0,w-1,1,N);z.rect(s<0?a+1:a,4,w-1,1,N);z.line(a,-1,a+w-1,-1,f.kante);z.pix(o,2,N);z.pix(i,5,f.kante);z.line(s<0?a+1:a,5,s<0?a+w-1:a+w-2,5,f.kante)}
  z.rect(m-1,-3,3,11,f.grund);z.line(m-1,-2,m-1,7,f.kante);z.line(m+1,-2,m+1,7,f.besatz);z.pix(m,8,f.besatz);
  // Schlitz zwischen den Wangen, wird nach unten weiter
  z.rect(m,9,1,6,N);z.pix(m-1,8,N);z.pix(m+1,8,N);z.pix(m-1,12,N);z.rect(m-1,13,3,2,N);z.line(m-2,8,m-2,13,f.kante);z.line(m+2,8,m+2,12,f.besatz);
  // Perlrand an Wange und Nacken
  if(z.nah){for(let x=-7;x<9;x+=2)if(Math.abs(x)>3)z.pix(x,12,f.niete)}else{z.line(-9,9,-5,8,f.kante);for(const [x,y] of [[-3,8],[-1,10],[1,12]])z.pix(x,y,f.niete)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.ecken(1)},
 kamm:true,
 brust(z,x,y){const f=z.farben,R='#291809',H=f.niete;
  z.rect(x-10,y-10,21,20,f.grund);
  // hoher Kragen
  z.rect(x-5,y-10,11,3,R);z.rect(x-4,y-10,9,2,f.kante);z.rect(x-4,y-9,9,1,f.besatz);
  z.line(x-8,y-6,x-8,y+2,f.kante);z.line(x+8,y-6,x+8,y+3,f.besatz);z.line(x+9,y-6,x+9,y+3,f.dunkel);
  if(z.hinten){// Schulterblätter und Rückgrat
   for(const s of [-1,1]){z.line(x+s*3,y-5,x+s*7,y-3,f.besatz);z.line(x+s*7,y-3,x+s*4,y,f.besatz);z.line(x+s*3,y-6,x+s*6,y-5,f.kante)}z.line(x,y-6,x,y+3,f.dunkel);z.line(x-1,y-6,x-1,y+3,f.kante)}
  else{// Brustbögen, außen zu Schnecken eingerollt, darunter der Rippenbogen
   for(const s of [-1,1]){z.line(x+s,y-3,x+s*3,y-2,f.dunkel);z.line(x+s*3,y-2,x+s*6,y-3,f.dunkel);z.pix(x+s*7,y-4,f.dunkel);z.pix(x+s*7,y-5,f.dunkel);z.pix(x+s*6,y-6,f.dunkel);z.pix(x+s*5,y-5,f.dunkel);z.line(x+s*2,y-4,x+s*4,y-4,H);
    z.line(x+s,y+1,x+s*5,y+4,f.besatz);z.line(x+s,y,x+s*5,y+3,f.kante)}
   z.line(x,y-6,x,y,f.besatz)}
  // ausgestellter Rand: schmale Taille, dann springt das Blech nach außen
  z.rect(x-10,y+4,21,1,R);z.rect(x-10,y+5,21,2,f.kante);z.rect(x-7,y+5,6,1,H);z.rect(x-10,y+7,21,1,f.grund);z.rect(x-10,y+8,21,1,f.besatz);z.rect(x-10,y+9,21,2,R)},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#291809';
  if(/fa$/.test(teil)){// Armschiene: ein Blech, an beiden Enden gerollt
   z.rect(1,-h-1,l-1,b+2,R);z.rect(2,-h,l-3,b,f.grund);z.rect(2,-h,l-3,1,f.kante);z.rect(2,h-1,l-3,1,f.besatz);z.rect(2,-h,1,b,f.kante);z.rect(l-2,-h,1,b,f.kante);z.line(5,0,l-5,0,f.dunkel)}
  else if(/sh$/.test(teil)){// Beinschiene: über das Knie getrieben, Wadenmuskel als Bogen
   z.rect(-4,-h-2,l+3,b+4,R);z.rect(-3,-h-1,l+1,b+2,f.grund);z.rect(-3,-h-1,l+1,1,f.kante);z.rect(-3,h,l+1,1,f.besatz);z.rect(-3,-h-1,1,b+2,f.kante);z.rect(l-3,-h-1,1,b+2,f.kante);
   z.kreis(0,0,2,f.kante);z.pix(0,0,f.besatz);z.pix(1,1,f.besatz);z.line(4,1,l*.55,2,f.besatz);z.line(l*.55,2,l-5,0,f.besatz);z.line(4,0,l*.55,1,f.niete)}
  else if(/ua$/.test(teil)){// kurzer Ärmel des Hemds
   z.rect(0,-h,3,b,'#d9cbae');z.rect(3,-h,1,b,f.stoff)}},
 schulter(z,x,y){const f=z.farben,R='#291809';
  // Rand des Armausschnitts, nach außen gebogen
  z.poly([[x-6,y+3],[x-6,y-1],[x-3,y-4],[x+3,y-4],[x+6,y-1],[x+6,y+3]],R);z.poly([[x-5,y+2],[x-5,y-1],[x-2,y-3],[x+2,y-3],[x+5,y-1],[x+5,y+2]],f.grund);z.line(x-4,y-1,x-2,y-3,f.kante);z.line(x-2,y-3,x+2,y-3,f.kante);z.rect(x-5,y+1,10,1,f.kante);z.pix(x,y-1,f.niete)}
});
