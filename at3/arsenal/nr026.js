// NR026 Brigandine (verstärkt 2). Vorbild: Brigantine des 15. Jahrhunderts: vorn zu öffnendes Wams aus rotem Samt, innen kleine Stahlplatten, außen nur die vergoldeten Nieten in Dreiergruppen und Reihen, ausgestellter Schoß; dazu Schaller mit langem Nackenschweif und Sehschlitz, Bart vor dem Kinn, runde Achselscheiben, Samtärmel und Samtschenkel mit Nieten, blanke Kniebuckel.
AT3ARSENALBILD.neu('nr026',{
 satz:'Velvet outside, steel inside, regret in the middle.',
 nah:{farben:{grund:'#8c2436',metall:'#a3adb1',kante:'#c8485a',besatz:'#c99a3e',dunkel:'#4d1220',leder:'#5b3522',stoff:'#8c2436',niete:'#ffd87c'}},
 helm(z,k,hinten){const f=z.farben,R='#1b1f22',M='#8f9a9f',H='#dfe7e8',S='#667277',G=f.besatz,N=f.niete;
  if(hinten){// Schweif läuft im Nacken spitz zu
   z.poly([[-9,2],[-8,-5],[-4,-10],[1,-11],[6,-10],[9,-5],[10,2],[12,7],[7,9],[1,13],[-6,9],[-11,7]],R);
   z.poly([[-8,2],[-7,-5],[-3,-9],[1,-10],[5,-9],[8,-5],[9,2],[11,6],[6,8],[1,12],[-5,8],[-10,6]],M);
   z.poly([[5,-8],[8,-5],[9,2],[11,6],[6,8],[4,3]],S);z.line(-6,-3,-3,-7,H);z.line(-6,-2,-7,2,H);z.rect(0,-10,2,21,H);z.rect(2,-9,1,19,S);
   z.line(-10,6,-5,8,G);z.line(-5,8,1,11,G);z.line(1,11,6,8,G);z.line(6,8,10,6,G);for(const a of [-7,-4,4,7])z.pix(a,1,N);return}
  // Bart (Kinnplatte) zuerst, der Helm sitzt darüber
  z.poly([[-3,5],[11,5],[12,8],[9,13],[1,13],[-4,10]],R);z.poly([[-2,6],[10,6],[11,8],[8,12],[1,12],[-3,9]],M);z.line(9,6,10,8,H);z.rect(-1,9,11,1,S);z.poly([[-2,6],[1,6],[2,12],[1,12],[-3,9]],S);z.pix(0,7,N);z.line(2,12,8,12,G);
  // Schaller: runde Glocke mit Grat, hinten in den langen Schweif gezogen
  z.poly([[-14,10],[-12,3],[-10,-4],[-9,-10],[-5,-13],[1,-13],[6,-11],[9,-8],[12,-2],[13,6],[-4,6],[-9,9]],R);
  z.poly([[-13,9],[-11,3],[-9,-4],[-8,-9],[-5,-12],[1,-12],[5,-10],[8,-7],[11,-2],[12,5],[-4,5],[-9,8]],M);
  z.poly([[-8,-4],[-6,-9],[-1,-11],[4,-9],[0,-7],[-4,-3],[-6,0]],H);z.poly([[8,-6],[11,-2],[11,0],[7,0],[7,-4]],S);
  z.line(-10,4,-8,0,H);z.poly([[-12,6],[-5,3],[-4,5],[-9,8],[-13,9]],S);
  // Sehschlitz, darüber Nietenband
  z.rect(0,1,13,3,R);z.rect(1,2,11,1,'#080606');z.rect(0,0,12,1,H);
  z.line(-7,-1,-1,-1,G);z.line(-1,-1,11,-1,G);for(const a of [-6,-3,0,3,6,9])z.pix(a,-1,N);
  z.line(-13,8,-9,7,G);z.line(-9,7,-4,5,G);z.rect(-4,5,16,1,G);z.pix(11,5,N)},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.ecken(1)},
 brust(z,x,y){const f=z.farben,V=f.grund,D='#4d1220',K='#c8485a',G=f.besatz,N=f.niete;
  z.rect(x-11,y-11,23,22,V);
  // Licht im Samt, dunkle Flanken
  z.rect(x-10,y-10,3,21,D);z.rect(x+8,y-10,3,21,'#6b1828');
  // Nietenreihen: waagrecht je Platte, versetzt zu Dreiergruppen
  for(let r=0;r<4;r++){const b=y-8+r*4;z.rect(x-10,b+2,21,1,'#6b1828');for(let a=-7;a<9;a+=5){const u=a+(r%2?2:0);z.pix(x+u,b,N);z.pix(x+u+1,b,N);z.pix(x+u,b+1,G)}}
  if(z.hinten){z.rect(x,y-10,1,16,D);z.line(x-5,y-10,x+5,y-10,G)}
  else{// Verschluss in der Mitte: Kante, drei Schnallen; Goldborte am Hals
   z.rect(x-1,y-9,3,16,D);z.rect(x-1,y-9,1,16,K);for(const b of [-6,-2,2]){z.rect(x-2,y+b,5,2,'#5b3522');z.rect(x,y+b,2,2,N)}
   z.poly([[x-6,y-11],[x+7,y-11],[x+2,y-7],[x-1,y-7]],D);z.line(x-6,y-10,x-1,y-7,G);z.line(x+7,y-10,x+2,y-7,G)}
  // Gürtel, darunter der ausgestellte Schoß mit Nieten
  z.rect(x-11,y+4,23,3,'#2a1812');z.rect(x-11,y+4,23,1,'#7c4b2c');if(!z.hinten){z.rect(x-2,y+4,4,3,G);z.rect(x-1,y+5,2,1,'#2a1812')}
  z.rect(x-11,y+7,23,3,V);for(let a=-9;a<11;a+=3)z.pix(x+a,y+8,N)},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#24101a',V=f.grund,D='#5c1424',K='#c8485a',N=f.niete,G=f.besatz,M='#8f9a9f',H='#dfe7e8',S='#667277';
  if(/ua$/.test(teil)){// Samtärmel, zwei Nietenreihen
   z.rect(-1,-h-2,l+1,b+4,R);z.rect(-1,-h-1,l,b+2,V);z.rect(-1,-h-1,l,1,K);z.rect(-1,h,l,1,D);for(let x=1;x<l-1;x+=3){z.pix(x,-h+1,N);z.pix(x+1,h-1,G)}}
  else if(/fa$/.test(teil)){// Ellbogenbuckel, Samt, Stulpe aus Stahl
   z.rect(0,-h-1,l,b+2,R);z.rect(1,-h,l-1,b,V);z.rect(1,-h,l-1,1,K);for(let x=5;x<l-5;x+=3)z.pix(x,0,N);
   z.kreis(0,0,h+1,R);z.kreis(0,0,h,M);z.pix(-1,-1,H);z.pix(0,0,G);
   z.poly([[l-6,-h],[l-1,-h-2],[l,-h-2],[l,h+2],[l-1,h+2],[l-6,h]],R);z.poly([[l-5,-h],[l-1,-h-1],[l-1,h+1],[l-5,h]],M);z.line(l-5,-h,l-2,-h-1,H);z.rect(l-2,-h-1,1,b+2,G)}
  else if(/t$/.test(teil)){// ausgestellter Schoß aus Samt über dem Schenkel
   z.poly([[-1,-h-2],[l-5,-h-3],[l-4,h+3],[-1,h+2]],R);z.poly([[-1,-h-1],[l-6,-h-2],[l-5,h+2],[-1,h+1]],V);z.line(0,-h-1,l-7,-h-2,K);z.line(0,h,l-6,h+1,D);
   z.rect(l-7,-h-2,1,b+4,G);for(let a=-h;a<=h;a+=2){z.pix(2,a,N);z.pix(l-7,a,N)}z.rect(4,-h-1,1,b+2,D);
   z.rect(l-4,-h-1,4,b+2,R);z.rect(l-4,-h,4,b,'#5b3522')}
  else{// Beinröhre aus Stahl, Kniebuckel mit Flügel
   z.rect(1,-h-1,l-2,b+2,R);z.rect(1,-h,l-3,b,M);z.rect(1,-h,l-3,1,H);z.rect(1,h-1,l-3,1,S);z.rect(l-4,-h,1,b,G);z.rect(Math.round(l/2),-h,1,b,S);
   z.poly([[-4,-h],[-1,-h-3],[2,-h-2],[3,h+2],[-1,h+3],[-4,h]],R);z.poly([[-3,-h],[-1,-h-2],[1,-h-1],[2,h+1],[-1,h+2],[-3,h]],M);z.line(-3,-h,-1,-h-2,H);z.rect(-1,-1,2,2,G);z.pix(-1,-1,N)}},
 schulter(z,x,y){const f=z.farben,R='#24101a',V=f.grund,N=f.niete,G=f.besatz;
  // Samtkappe mit Nietenreihen, davor die runde Achselscheibe
  z.poly([[x-7,y+6],[x-7,y-1],[x-4,y-5],[x+2,y-6],[x+6,y-3],[x+7,y+6]],R);z.poly([[x-6,y+5],[x-6,y-1],[x-3,y-4],[x+2,y-5],[x+5,y-2],[x+6,y+5]],V);z.line(x-5,y-2,x+1,y-4,'#c8485a');z.rect(x-6,y+4,12,1,G);z.rect(x-6,y+1,12,1,'#5c1424');
  for(let a=-4;a<4;a+=3){z.pix(x+a,y+2,N);z.pix(x+a+1,y-1,N)}
  if(z.teil==='rs'&&!z.hinten){z.kreis(x+2,y+2,3,R);z.kreis(x+2,y+2,2,'#8f9a9f');z.pix(x+1,y+1,'#dfe7e8');z.pix(x+2,y+2,G)}}
});
