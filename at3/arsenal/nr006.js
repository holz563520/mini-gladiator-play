// NR006 Phrygian Rider (Leder 2). Vorbild: Reiter und Bogenschützen in „skythischer“ Tracht auf griechischen Vasen (um 520–470 v. Chr.): weiche hohe Mütze mit nach vorn fallendem Zipfel und langen Laschen, kurze gegürtete Lederjacke mit Borte, enge Ärmel und Hosen (Anaxyriden) ganz mit Zickzack und Rauten gemustert, weiche Stiefel.
AT3ARSENALBILD.neu('nr006',{
 satz:'The trousers alone have started three wars.',
 delle:[0,-2],
 nah:{unter:{arm:'#c9ae78',bein:'#c9ae78',schulter:'#7d4b2c'},farben:{grund:'#7d4b2c',metall:'#7d4b2c',kante:'#b97a48',besatz:'#a6382c',dunkel:'#3f2616',leder:'#7d4b2c',stoff:'#c9ae78',niete:'#dcb35c'}},
 helm(z,k,hinten){const f=z.farben,R='#24160f',A='#9a3a2c',H='#c25a41',D='#6a241d';
  // hohe weiche Mütze, der Zipfel kippt nach vorn und hängt
  z.poly([[-10,1],[-10,-5],[-8,-11],[-4,-15],[1,-18],[7,-18],[12,-16],[13,-11],[11,-8],[8,-9],[7,-12],[5,-12],[7,-8],[10,-4],[10,1]],R);
  z.poly([[-9,0],[-9,-5],[-7,-10],[-3,-14],[1,-17],[7,-17],[11,-15],[12,-11],[11,-9],[9,-10],[8,-13],[4,-13],[4,-11],[7,-7],[9,-4],[9,0]],A);
  z.poly([[-9,0],[-9,-5],[-7,-10],[-4,-14],[-5,-8],[-6,0]],D);
  // Licht und Falten am Knick
  z.line(-2,-14,1,-16,H);z.line(1,-16,7,-16,H);z.line(7,-16,10,-14,H);z.line(3,-13,-1,-10,D);z.line(4,-11,1,-8,D);z.line(8,-13,5,-14,D);
  // Goldpunkte in zwei Reihen
  for(const [a,b] of [[-3,-11],[1,-14],[-6,-6],[-2,-6],[2,-6],[6,-6],[10,-11]])z.pix(a,b,f.niete);
  // Borte mit Zickzack
  z.rect(-10,-3,21,5,R);z.rect(-9,-2,19,3,'#33433f');for(let x=-9;x<10;x+=4){z.pix(x,0,f.niete);z.pix(x+1,-1,f.niete);z.pix(x+2,-2,f.niete);z.pix(x+3,-1,f.niete)}
  if(hinten){// Nackentuch und beide Laschen
   z.poly([[-8,1],[9,1],[8,9],[5,11],[-5,11],[-8,8]],R);z.poly([[-7,1],[8,1],[7,8],[4,10],[-4,10],[-7,7]],A);z.line(-3,2,-3,9,D);z.line(3,2,3,9,D);z.line(-6,7,-4,9,f.stoff);z.rect(-4,9,8,1,f.stoff)}
  else{// Lasche vor dem Ohr, lang und lose, dahinter der Nackenlappen
   z.poly([[-10,1],[-5,1],[-6,8],[-9,11],[-11,8]],R);z.poly([[-9,1],[-6,1],[-7,7],[-9,9],[-10,7]],D);
   if(z.nah){for(const s of [-1,1]){const a=s<0?-9:7;z.poly([[a,1],[a+5,1],[a+5,9],[a+2,13],[a,10]],R);z.poly([[a+1,1],[a+4,1],[a+4,9],[a+2,11],[a+1,9]],A);z.line(a+1,2,a+1,8,H);z.pix(a+2,4,f.niete);z.pix(a+2,7,f.niete)}}
   else{z.poly([[-6,1],[-1,1],[-1,8],[-3,13],[-6,10]],R);z.poly([[-5,1],[-2,1],[-2,8],[-3,11],[-5,9]],A);z.line(-5,2,-5,8,H);z.pix(-3,4,f.niete);z.pix(-3,7,f.niete);}}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.reif(-10,10,-3,1,3);z.ecken(1)},
 brust(z,x,y){const f=z.farben,R='#2a1810',S='#5c351f';
  z.rect(x-10,y-11,21,21,f.grund);z.rect(x-9,y-10,3,17,S);
  if(z.hinten){// Rückennaht mit Stichen, Kragen
   z.rect(x,y-10,1,14,S);for(let a=-8;a<4;a+=3)z.rect(x-1,y+a,3,1,f.kante);z.rect(x-6,y-10,13,2,f.besatz)}
  else{// Jacke schräg übereinandergeschlagen, breite Borte am Rand
   z.poly([[x+2,y-11],[x+8,y-11],[x-4,y+5],[x-9,y+5]],R);z.poly([[x+3,y-11],[x+7,y-11],[x-5,y+5],[x-8,y+5]],f.stoff);
   for(let i=0;i<5;i++){z.pix(x+4-i*2.4,y-9+i*3,f.besatz);z.pix(x+3-i*2.4,y-8+i*3,f.besatz);z.pix(x+5-i*2.4,y-8+i*3,f.besatz);z.pix(x+4-i*2.4,y-7+i*3,f.besatz)}
   z.poly([[x-4,y-11],[x+3,y-11],[x,y-6]],f.dunkel);z.line(x+8,y-7,x+8,y+3,f.kante);
   for(const [a,b] of [[5,-3],[3,1],[7,1],[-6,-6],[-4,-3]])z.pix(x+a,y+b,f.niete)}
  // Gürtel, darunter der gemusterte Schoß
  z.rect(x-10,y+4,21,3,R);z.rect(x-10,y+4,21,2,f.dunkel);for(let a=-8;a<10;a+=3)z.pix(x+a,y+5,f.niete);if(!z.hinten)z.rect(x-1,y+4,3,2,f.niete);
  z.rect(x-10,y+7,21,3,f.grund);z.rect(x-10,y+8,21,1,f.stoff);for(let a=-9;a<10;a+=2)z.pix(x+a,y+8,f.besatz)},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#2a1810',W=f.stoff,S='#94794a',T='#33433f';
  // enger Stoff mit Muster: Zickzackbänder quer, dazwischen Rauten
  const stoff=(a,e,d)=>{z.rect(a-1,-h-d-1,e-a+2,b+2*d+2,R);z.rect(a,-h-d,e-a,b+2*d,W);z.rect(a,h+d-1,e-a,1,S)};
  const zick=(x,d,c)=>{const n=b+2*d;for(let i=0;i<n;i++)z.pix(x+(i%4<2?i%2:2-i%2),-h-d+i,c)};
  const raute=(x,c)=>{z.pix(x,-1,c);z.pix(x-1,0,c);z.pix(x+1,0,c);z.pix(x,1,c)};
  if(/ua$/.test(teil)){stoff(0,l,0);for(let x=1;x<l-2;x+=6){zick(x,0,f.besatz);raute(x+4,T)}}
  else if(/fa$/.test(teil)){stoff(0,l-1,0);for(let x=1;x<l-4;x+=6){zick(x,0,T);raute(x+4,f.besatz)}z.rect(l-4,-h-1,3,b+2,f.grund);z.rect(l-4,-h-1,3,1,f.kante)}
  else if(/t$/.test(teil)){// Hosenbein, oben der ausgestellte Schoß der Jacke
   stoff(2,l,1);for(let x=6;x<l-2;x+=6){zick(x,1,f.besatz);raute(x+4,T)}
   z.poly([[-2,-h-3],[4,-h-4],[6,h+3],[-2,h+3]],R);z.poly([[-2,-h-2],[3,-h-3],[5,h+2],[-2,h+2]],f.grund);z.line(3,-h-2,4,h+1,W)}
  else{// Hose bis zur Wade, weicher Stiefel mit umgeschlagenem Rand und Riemen
   const m=Math.round(l*.45);stoff(0,m,1);for(let x=1;x<m-2;x+=5)zick(x,1,x===1?T:f.besatz);
   z.rect(m-1,-h-1,l-m+1,b+2,R);z.rect(m,-h,l-m,b,f.grund);z.rect(m,-h,l-m,1,f.kante);z.rect(m-1,-h-2,3,b+4,R);z.rect(m-1,-h-1,2,b+2,f.kante);z.rect(l-4,-h,1,b,f.besatz)}},
 schulter(z,x,y){const f=z.farben,R='#2a1810';
  // kurzer Jackenärmel: Lederkappe mit Naht, Borte und Fransen aus Riemchen
  z.poly([[x-7,y+5],[x-7,y-1],[x-4,y-5],[x+2,y-6],[x+6,y-2],[x+7,y+5]],R);z.poly([[x-6,y+3],[x-6,y-1],[x-3,y-4],[x+2,y-5],[x+5,y-2],[x+6,y+3]],f.grund);
  z.line(x-5,y-1,x-3,y-3,f.kante);z.line(x-3,y-3,x+2,y-4,f.kante);z.rect(x-6,y+1,12,2,f.stoff);for(let a=-5;a<6;a+=3)z.pix(x+a,y+1,f.besatz);for(let a=-4;a<6;a+=3)z.pix(x+a,y+2,f.besatz);
  for(let a=-6;a<6;a+=2)z.rect(x+a,y+4,1,a%4?3:2,f.kante);z.pix(x,y-1,f.niete)}
});
