// NR024 Thraex (verstärkt 1). Vorbild: Thraex der Kaiserzeit (Helme und Schienen aus Pompeji): breitrandiger Helm mit hohem, nach vorn gebogenem Kamm, der in einem Greifenkopf endet, Federreihe dahinter, Gitter vor dem Gesicht, zwei hohe Schienen bis über das Knie, gesteppte Schenkel, Manica am Schwertarm, blanke Brust mit breitem Gürtel.
AT3ARSENALBILD.neu('nr024',{
 satz:'The bird on the hat has never lost a fight.',
 delle:[-1,0],
 nah:{unter:{brust:'haut',schulter:'haut',bein:'haut',arm:'haut'},farben:{grund:'#b5683a',metall:'#b5683a',kante:'#f0b378',besatz:'#2f7a74',dunkel:'#55291a',leder:'#5f3626',stoff:'#dcd3b8',niete:'#ffd79c'}},
 helm(z,k,hinten){const f=z.farben,R='#24160f',G='#e0a94e',GH='#ffe0a0',GD='#8f5f26',T='#1c4f4b',TH='#5cb0a4';
  // Federreihe im Nacken des Greifen, einzelne Spitzen, fällt nach hinten
  z.poly([[-1,-15],[-6,-17],[-6,-14],[-11,-14],[-10,-11],[-14,-9],[-12,-6],[-14,-2],[-9,-3],[-4,-7]],R);z.poly([[-1,-14],[-5,-16],[-5,-13],[-9,-13],[-9,-10],[-12,-8],[-11,-5],[-12,-3],[-9,-4],[-4,-8]],f.besatz);
  z.line(-5,-15,-3,-9,TH);z.line(-9,-12,-5,-8,TH);z.line(-12,-8,-7,-6,TH);z.line(-4,-13,-3,-10,T);z.line(-7,-11,-5,-8,T);z.line(-11,-4,-8,-5,T);
  // Glocke
  z.poly([[-9,1],[-9,-4],[-6,-8],[-1,-10],[7,-10],[10,-7],[11,1]],R);z.poly([[-8,0],[-8,-4],[-5,-7],[-1,-9],[6,-9],[9,-6],[10,0]],f.grund);z.line(-7,-3,-5,-6,f.kante);z.poly([[7,-8],[9,-6],[10,0],[6,0],[7,-4]],'#7d4224');
  // Kamm: Hals und Kopf des Greifen mit Ohr, Auge und offenem Hakenschnabel
  z.poly([[-7,-5],[-5,-11],[-2,-15],[-2,-19],[1,-18],[5,-19],[9,-18],[13,-15],[13,-9],[10,-9],[10,-11],[8,-9],[4,-10],[2,-5]],R);
  z.poly([[-6,-6],[-4,-11],[0,-16],[5,-17],[7,-14],[7,-11],[3,-11],[1,-6]],G);
  z.poly([[-1,-15],[-1,-18],[1,-16],[2,-15]],G);z.pix(-1,-17,GH);// Ohr
  z.line(-5,-8,-3,-12,GH);z.line(-3,-12,0,-15,GH);z.line(2,-17,5,-17,GH);z.line(0,-7,3,-11,GD);z.pix(-3,-8,GD);z.pix(-2,-10,GD);z.pix(-1,-8,GD);z.pix(0,-12,GD);z.pix(1,-10,GD);
  z.poly([[7,-17],[9,-17],[12,-14],[12,-10],[11,-10],[10,-13],[7,-13]],GH);z.line(8,-14,10,-14,G);z.rect(7,-12,2,2,GD);z.rect(3,-15,3,2,R);z.pix(4,-15,'#ff5a3a');z.pix(5,-15,'#ff5a3a');
  // breite Krempe, vorn hochgezogen
  z.poly([[-13,4],[-12,0],[-8,-2],[9,-2],[13,-1],[14,2],[-9,3]],R);z.poly([[-12,3],[-11,0],[-7,-1],[9,-1],[12,0],[13,1],[-9,2]],f.grund);z.rect(-8,-1,18,1,f.kante);z.line(-11,2,-8,1,f.kante);
  if(hinten){z.rect(-8,3,17,6,R);z.rect(-7,3,15,5,f.grund);z.rect(-7,7,15,1,G);z.line(-6,3,-6,6,f.kante)}
  else{// zweiflügeliges Visier: oben Gitter, unten glatte Wangen
   z.poly([[-8,3],[11,2],[11,8],[7,13],[-1,13],[-7,9]],R);z.poly([[-7,3],[10,3],[10,8],[7,12],[0,12],[-6,8]],f.grund);z.rect(-7,3,1,5,f.kante);
   z.rect(-3,3,13,4,'#140d09');for(let a=-3;a<10;a+=2)z.rect(a,3,1,4,GD);z.rect(-3,5,13,1,G);z.rect(-4,7,14,1,G);z.line(4,8,4,12,R);z.line(-3,9,1,11,f.kante);z.poly([[6,12],[9,8],[9,9],[8,12]],'#7d4224');z.pix(-5,5,f.niete)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){const f=z.farben;if(hinten){z.loch(-9,4,20,7);z.nacken(4,9,['#24160f',f.grund,f.kante,'#7d4224','#e0a94e'])}z.ecken(1)},
 brust(z,x,y){const f=z.farben,R='#24160f',L='#8a5538';
  // Haltegurt der Manica läuft quer über die blanke Brust
  if(z.hinten){z.line(x-8,y-7,x+9,y-4,R);z.line(x-8,y-6,x+9,y-3,L);z.line(x-8,y-5,x+9,y-2,R)}
  else{z.line(x+8,y-8,x-9,y-5,R);z.line(x+8,y-7,x-9,y-4,L);z.line(x+8,y-6,x-9,y-3,R);z.rect(x-4,y-7,4,4,R);z.rect(x-3,y-6,2,2,f.niete)}
  // Gürtel, vorn hochgezogen, getriebenes Blech
  z.poly([[x-10,y+2],[x-4,y+1],[x,y-1],[x+4,y+1],[x+10,y+2],[x+10,y+10],[x-10,y+10]],R);z.poly([[x-10,y+3],[x-3,y+2],[x,y],[x+4,y+2],[x+10,y+3],[x+10,y+8],[x-10,y+8]],'#c98a3a');z.rect(x-10,y+3,8,1,f.kante);z.rect(x+4,y+3,6,1,f.kante);z.rect(x-10,y+8,21,1,f.besatz);
  if(!z.hinten){z.kreis(x,y+4,2,f.niete);z.pix(x,y+4,R)}for(const a of [-7,-4,5,8])z.pix(x+a,y+5,f.dunkel)},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#24160f';
  if(teil==='rua'||teil==='rfa'){// Manica: dunkle Lederschuppen mit Blechrand
   z.rect(-1,-h-2,l+1,b+4,R);for(let x=0;x<l;x+=3){z.rect(x,-h-1,2,b+2,'#5a3423');z.rect(x+1,-h-1,1,b+2,x%2?f.grund:'#8a4f33');z.pix(x+1,-h-1,f.kante)}}
  else if(teil==='lfa'){z.rect(l-7,-h-1,6,b+2,R);z.rect(l-6,-h,4,b,'#5a3423');z.rect(l-6,-h,4,1,'#8a553c')}
  else if(/t$/.test(teil)){// gesteppte Schenkel: dicke Wülste mit farbiger Naht
   z.rect(1,-h-2,l-1,b+4,R);for(let x=2;x<l;x+=3){z.rect(x,-h-1,2,b+2,f.stoff);z.pix(x,-h-1,'#fbf5e2');z.pix(x+1,-h-1,'#fbf5e2');z.rect(x,h,2,1,'#9d9274');z.rect(x+2,-h-1,1,b+2,f.besatz)}}
  else if(/sh$/.test(teil)){// hohe Schiene, deckt Knie und unteren Schenkel, oben gerundet
   z.poly([[-5,-1],[-4,-h-2],[-1,-h-3],[l-1,-h-2],[l-1,h+2],[-1,h+3],[-4,h+2],[-5,1]],R);z.poly([[-4,-1],[-3,-h-1],[-1,-h-2],[l-2,-h-1],[l-2,h+1],[-1,h+2],[-3,h+1],[-4,1]],f.grund);
   z.line(-3,-h-1,l-3,-h-1,f.kante);z.rect(-1,h,l-1,1,'#7d4224');z.rect(2,-1,l-5,1,f.kante);z.kreis(-1,0,1,f.niete);z.pix(-1,0,f.dunkel);z.rect(1,-h-1,1,b+2,f.dunkel);z.rect(l-3,-h-1,1,b+2,f.besatz)}},
  // linker Oberarm bleibt blank wie auf den Vorbildern
 schulter(z,x,y){const f=z.farben,R='#24160f';
  if(z.teil==='ls'){z.rect(x-4,y-4,8,4,R);z.rect(x-4,y-4,8,3,'#5a3423');z.pix(x,y-3,f.niete);return}
  // Schulterkappe der Manica: drei Reihen Schuppen
  z.poly([[x-7,y+6],[x-6,y-2],[x-3,y-5],[x+3,y-5],[x+7,y-1],[x+7,y+6]],R);z.poly([[x-6,y+5],[x-5,y-2],[x-2,y-4],[x+3,y-4],[x+6,y-1],[x+6,y+5]],'#5a3423');
  for(const [b,a0] of [[-3,-3],[0,-5],[3,-4]])for(let a=a0;a<6;a+=3){z.rect(x+a,y+b,2,2,f.grund);z.pix(x+a,y+b,f.kante)}}
});
