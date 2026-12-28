// NR044 Murmillo (Metall 1). Vorbild: Murmillo der frühen Kaiserzeit: breitrandiger Helm mit hoher, kantiger Flosse und Gitter, Manica am rechten Arm, Schiene am linken Bein, blanke Brust mit breitem Gürtel.
AT3ARSENALBILD.neu('nr044',{
 satz:'Dressed as a fish. Sold as one, too.',
 delle:[0,-1],
 nah:{unter:{brust:'haut',schulter:'haut',bein:'haut',arm:'haut'},farben:{grund:'#a9803f',metall:'#a9803f',kante:'#e8c47c',besatz:'#7a5326',dunkel:'#4a3218',leder:'#7a4a2c',stoff:'#8d3a30',niete:'#f0d493'}},
 helm(z,k,hinten){const f=z.farben,R='#2b2015';
  // Flosse: hohe Kante vorn, fällt nach hinten ab, mit Gräten
  z.poly([[-14,-4],[-13,-10],[-9,-14],[-2,-17],[7,-19],[10,-17],[9,-12],[6,-8],[-6,-7]],R);z.poly([[-13,-5],[-12,-10],[-8,-13],[-1,-16],[7,-18],[8,-16],[7,-12],[5,-8],[-6,-8]],f.stoff);
  z.line(-12,-10,-8,-13,f.kante);z.line(-8,-13,-1,-16,f.kante);z.line(-1,-16,8,-18,f.kante);for(const [a,b,c,d] of [[-9,-8,-11,-10],[-6,-9,-7,-13],[-2,-10,-3,-15],[2,-11,3,-16],[5,-10,7,-16]])z.line(a,b,c,d,'#5e241e');
  // Glocke
  z.poly([[-9,1],[-9,-5],[-6,-9],[-1,-11],[5,-10],[9,-6],[10,1]],R);z.poly([[-8,0],[-8,-5],[-5,-8],[-1,-10],[5,-9],[8,-5],[9,0]],f.grund);z.line(-7,-4,-4,-8,f.kante);z.line(-4,-8,0,-9,f.kante);z.rect(5,-5,2,4,f.besatz);
  // breite Krempe, hinten tiefer
  z.poly([[-12,3],[-12,0],[-8,-2],[9,-2],[13,1],[13,3]],R);z.rect(-11,0,23,2,f.grund);z.rect(-9,-1,18,1,f.kante);z.rect(-11,2,23,1,f.besatz);
  if(hinten){z.rect(-8,3,17,8,R);z.rect(-7,3,15,7,f.grund);z.rect(-7,8,15,1,f.besatz);z.line(-6,4,-6,7,f.kante)}
  else{// Visier: Gitter über dem ganzen Gesicht, Kinnplatte
   z.rect(-8,3,18,11,R);z.rect(-7,3,4,9,f.grund);z.rect(-7,3,1,8,f.kante);z.rect(-2,3,11,6,'#17110c');for(let x=-1;x<9;x+=2)z.rect(x,3,1,6,f.kante);z.rect(-2,6,11,1,f.grund);
   z.poly([[-3,9],[10,9],[8,13],[-1,13]],f.grund);z.rect(-2,9,11,1,f.kante);z.rect(2,10,2,3,f.besatz);z.pix(-5,6,f.niete);z.pix(-5,10,f.niete)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){const f=z.farben;if(hinten){z.loch(-9,4,20,7);z.nacken(4,9,['#2b2015',f.grund,f.kante,f.besatz,f.besatz])}else z.ecken(3,-9,9,10,14);z.ecken(1)},
 brust(z,x,y){const f=z.farben;
  // Schulterriemen und breiter Gürtel mit Platten; die Haut bleibt frei
  if(z.hinten){z.line(x-7,y-10,x+5,y+3,'#3b2618');z.line(x-6,y-10,x+6,y+3,f.leder);z.line(x-5,y-10,x+7,y+3,f.leder)}
  else{z.line(x+7,y-10,x-5,y+3,'#3b2618');z.line(x+6,y-10,x-6,y+3,f.leder);z.line(x+5,y-10,x-7,y+3,f.leder);z.pix(x+3,y-7,f.niete);z.pix(x-1,y-3,f.niete)}
  z.rect(x-9,y+3,19,7,'#2b2015');z.rect(x-9,y+4,19,5,f.grund);z.rect(x-9,y+4,19,1,f.kante);z.rect(x-9,y+8,19,1,f.besatz);
  for(let i=-7;i<9;i+=4)z.rect(x+i,y+5,1,3,f.dunkel);if(!z.hinten){z.kreis(x,y+6,2,f.dunkel);z.rect(x-1,y+5,3,2,f.niete)}},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#2b2015';
  if(teil[0]==='r'&&/(ua|fa)$/.test(teil)){// Manica: überlappende Reifen
   z.rect(0,-h-1,l,b+2,R);for(let x=0;x<l;x+=3){z.rect(x,-h,2,b,f.grund);z.rect(x,-h,2,1,f.kante);z.rect(x,h-1,2,1,f.besatz)}}
  else if(teil==='lfa'){// Schildarm: Armschiene mit Riemen
   z.rect(2,-h-1,l-3,b+2,R);z.rect(3,-h,l-5,b,f.grund);z.rect(3,-h,l-5,1,f.kante);for(const x of [4,l-5])z.rect(x,-h,2,b,f.leder)}
  else if(teil==='lsh'){// hohe Schiene mit Kniebuckel und Grat
   z.rect(-3,-h-2,l+2,b+4,R);z.rect(-2,-h-1,l,b+2,f.grund);z.rect(-2,-h-1,l,1,f.kante);z.rect(3,-1,l-6,1,f.kante);z.rect(-2,h,l,1,f.besatz);z.kreis(0,0,2,f.kante);z.pix(0,0,f.dunkel)}
  else if(teil==='rsh'){// Wickel und kurze Schiene
   for(let x=1;x<l-1;x+=3){z.rect(x,-h,2,b,'#c9b48c');z.rect(x+2,-h,1,b,'#8f7a56')}z.rect(4,-h-1,l-8,3,R);z.rect(5,-h,l-10,2,f.grund)}
  else if(teil==='lt'){// gepolsterte Binde über der Schiene
   for(let x=3;x<l-1;x+=3){z.rect(x,-h,2,b,'#c9b48c');z.rect(x+2,-h,1,b,'#8f7a56')}}},
  // linker Oberarm und rechter Schenkel bleiben blank wie auf den Vorbildern (spart zwei gedrehte Bilder je Figur)
 schulter(z,x,y){const f=z.farben,R='#2b2015';
  if(z.teil==='ls'){z.rect(x-4,y-3,8,3,R);z.rect(x-4,y-3,8,2,f.leder);z.pix(x,y-3,f.niete);return}
  // drei Lagen über der Schulter der Schwerthand
  z.poly([[x-6,y+5],[x-6,y-1],[x-3,y-5],[x+2,y-5],[x+6,y-1],[x+6,y+5]],R);z.poly([[x-5,y+4],[x-5,y-1],[x-2,y-4],[x+2,y-4],[x+5,y-1],[x+5,y+4]],f.grund);z.line(x-4,y-2,x+1,y-4,f.kante);z.rect(x-5,y,10,1,f.dunkel);z.rect(x-5,y+1,10,1,f.kante);z.rect(x-5,y+3,10,1,f.dunkel)}
});
