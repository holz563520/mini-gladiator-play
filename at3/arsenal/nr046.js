// NR046 Secutor (Metall 2). Vorbild: der Verfolger des Netzkämpfers, ab etwa 50 n. Chr.: glatter Eisenhelm wie ein Ei (Fund aus Herculaneum) mit niedrigem, glattem Kamm und zwei kleinen Augenlöchern, damit Netz und Dreizack abgleiten; hinten ein kleiner Nackenschirm. Dazu gesteppte Manica am Schwertarm, Schiene am linken Bein, blanke Brust mit breitem Gürtel.
AT3ARSENALBILD.neu('nr046',{
 satz:'He sees little and breathes less, so he hurries.',
 delle:[0,0],
 nah:{unter:{brust:'haut',schulter:'haut',bein:'haut',arm:'haut'},farben:{grund:'#87939a',metall:'#87939a',kante:'#d3dddf',besatz:'#59666d',dunkel:'#333d43',leder:'#6d4229',stoff:'#8d3a30',niete:'#e0b660'}},
 helm(z,k,hinten){const f=z.farben,R='#1b2226',H='#a9b5ba',N='#0d0f11';
  // niedriger, glatter Kamm: ein Blech, kein Schmuck, nichts zum Einhaken
  if(z.nah||hinten){z.rect(-2,-15,5,6,R);z.rect(-1,-14,3,5,f.besatz);z.rect(-1,-14,1,5,f.kante)}
  else{z.poly([[-10,-6],[-9,-10],[-5,-14],[0,-15],[6,-14],[8,-11],[6,-9],[-8,-4]],R);z.poly([[-9,-7],[-8,-10],[-4,-13],[0,-14],[5,-13],[7,-10],[-6,-7]],f.besatz);z.line(-8,-10,-4,-13,H);z.line(-4,-13,0,-14,f.kante);z.line(0,-14,5,-13,f.kante)}
  // Glocke wie ein Ei, unten bis zum Kinn geschlossen
  z.poly([[-10,3],[-10,-5],[-7,-10],[-2,-12],[4,-12],[9,-9],[11,-4],[11,4],[9,11],[5,14],[-5,14],[-8,10]],R);
  z.poly([[-9,3],[-9,-5],[-6,-9],[-2,-11],[4,-11],[8,-8],[10,-4],[10,4],[8,10],[5,13],[-4,13],[-7,9]],f.grund);
  // Schatten rechts unten, Licht links oben: glatt, nur drei Stufen
  z.poly([[10,-4],[10,4],[8,10],[5,13],[-4,13],[-6,10],[3,10],[6,6],[8,0],[8,-8]],f.besatz);
  z.poly([[-8,0],[-8,-5],[-5,-9],[-1,-10],[3,-10],[-2,-8],[-5,-5],[-6,1]],H);z.line(-6,-5,-3,-8,f.kante);z.line(-3,-8,0,-9,f.kante);z.pix(-7,-4,f.kante);
  if(hinten){// Naht des Kamms, Nackenschirm
   z.rect(0,-11,2,17,f.dunkel);z.rect(0,-11,1,17,H);z.poly([[-10,6],[11,6],[13,11],[13,13],[-12,13],[-12,11]],R);z.poly([[-9,7],[10,7],[12,11],[-11,11]],f.grund);z.rect(-11,11,24,1,f.kante);return}
  if(z.nah){z.rect(10,-3,2,9,R);z.rect(9,-2,2,7,f.besatz);// von vorn: beide Löcher gleich weit, Mittelgrat
   for(const s of [-1,1]){z.kreis(s*4.5,3,2.6,f.dunkel);z.kreis(s*4.5,3,2,N)}z.line(0,-10,0,12,f.dunkel);z.line(-1,-10,-1,12,H);z.rect(-8,-2,17,1,f.dunkel);z.rect(-8,-3,17,1,H);
   for(const s of [-1,1]){z.pix(s*8,8,f.niete);z.pix(s*8,-5,f.niete)}return}
  // Nackenschirm nach hinten unten
  z.poly([[-9,2],[-6,8],[-6,14],[-13,14],[-14,10],[-11,6]],R);z.poly([[-9,4],[-7,9],[-7,13],[-12,13],[-13,10],[-10,7]],f.grund);z.line(-12,9,-10,7,f.kante);z.rect(-12,12,5,1,f.besatz);
  // Gesichtsklappe: Fuge, Scharnierniet, zwei runde Augenlöcher
  z.line(-3,-2,-3,12,f.dunkel);z.line(-3,-2,9,-2,f.dunkel);z.line(-2,-3,8,-3,H);z.pix(-5,-1,f.niete);z.pix(-5,8,f.niete);
  z.rect(0,1,3,4,N);z.rect(-1,2,5,2,N);z.rect(6,1,3,4,N);z.rect(5,2,5,2,N);z.line(0,5,2,5,H);z.line(6,5,8,5,H);z.line(4,5,4,11,H)},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.ecken(1)},
 brust(z,x,y){const f=z.farben,R='#1f1a16';
  // breiter Eisengürtel über Leder, die Haut bleibt frei; ein schmaler Riemen hält die Manica
  if(z.hinten){z.line(x-8,y-6,x+8,y-9,'#3b2618');z.line(x-8,y-7,x+8,y-10,f.leder)}else{z.line(x-8,y-9,x+8,y-6,'#3b2618');z.line(x-8,y-10,x+8,y-7,f.leder);z.pix(x+1,y-8,f.niete)}
  z.rect(x-9,y+1,19,9,R);z.rect(x-9,y+2,19,7,f.leder);z.rect(x-9,y+3,19,5,f.grund);z.rect(x-9,y+3,19,1,f.kante);z.rect(x-9,y+7,19,1,f.besatz);
  if(!z.hinten){z.rect(x-3,y+2,7,7,R);z.rect(x-2,y+3,5,5,f.niete);z.rect(x-1,y+4,3,3,f.dunkel)}else z.rect(x,y+2,2,7,f.leder);for(const a of [-7,6])z.pix(x+a,y+5,f.niete)},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#1f1a16',W='#d8c7a0',S='#9c8760';
  if(teil[0]==='r'&&/(ua|fa)$/.test(teil)){// gesteppte Manica: Leinenwülste, längs verschnürt
   z.rect(0,-h-1,l,b+2,R);for(let x=0;x<l;x+=4){z.rect(x,-h,3,b,W);z.rect(x,-h,3,1,'#f1e4c4');z.rect(x,h-1,3,1,S);z.rect(x+3,-h,1,b,'#6b5a3e')}z.rect(0,0,l,1,f.leder)}
  else if(teil==='lfa'){// Schildarm: kurze Eisenschiene
   z.rect(2,-h-1,l-3,b+2,R);z.rect(3,-h,l-5,b,f.grund);z.rect(3,-h,l-5,1,f.kante);z.rect(3,h-1,l-5,1,f.besatz);z.rect(l-4,-h,1,b,f.leder)}
  else if(teil==='lsh'){// glatte hohe Schiene, oben über das Knie gezogen
   z.rect(-4,-h-2,l+3,b+4,R);z.rect(-3,-h-1,l+1,b+2,f.grund);z.rect(-3,-h-1,l+1,1,f.kante);z.rect(-3,h-1,l+1,2,f.besatz);z.rect(-3,-h-1,1,b+2,f.kante);for(const x of [3,l-4])z.rect(x,-h-1,1,b+2,f.leder)}
  else if(teil==='rsh'){// nur eine Knöchelbinde
   z.rect(l-7,-h-1,6,b+2,R);z.rect(l-7,-h,3,b,W);z.rect(l-4,-h,2,b,S)}
  else if(teil==='lt'){// gesteppte Binde unter der Schiene
   z.rect(l*.4,-h-1,l*.6,b+2,R);for(let x=Math.ceil(l*.4);x<l;x+=4){z.rect(x,-h,3,b,W);z.rect(x,h-1,3,1,S)}}},
 schulter(z,x,y){const f=z.farben,R='#1b2226';
  if(z.teil==='ls'){z.rect(x-4,y-3,8,3,'#3b2618');z.rect(x-4,y-3,8,2,f.leder);return}
  // eine glatte Kappe über der Schwerthand
  z.poly([[x-8,y+6],[x-7,y-1],[x-3,y-5],[x+3,y-5],[x+8,y-1],[x+9,y+6]],R);z.poly([[x-6,y+5],[x-6,y-1],[x-2,y-4],[x+3,y-4],[x+7,y-1],[x+7,y+5]],f.grund);z.line(x-5,y-1,x-2,y-3,f.kante);z.line(x-2,y-3,x+2,y-4,f.kante);z.rect(x-6,y+2,13,1,f.dunkel);z.rect(x-6,y+3,13,1,f.kante);z.pix(x+4,y,f.niete)}
});
