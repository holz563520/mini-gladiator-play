// NR051 Sallet Gothic (Metall 3). Vorbild: süddeutscher und Innsbrucker gotischer Harnisch, um 1480 (Metropolitan Museum 29.158.6, 21984, 22906): Schallern aus einem Stück mit Kamm, Sehschlitz und lang ausgezogenem, spitzem Nackenschirm, davor am Hals ein eigener Bart für Kinn und Mund; Brust aus zwei übereinander geschobenen Platten, die untere läuft in einer Spitze nach oben aus; überall gefächerte, scharfe Rippen wie Stofffalten, Kanten mit Messing besetzt, Ellbogen und Knie als spitze Muscheln.
AT3ARSENALBILD.neu('nr051',{
 satz:'The ribs are on the outside. Yours should stay in.',
 delle:[0,0],
 nah:{unter:{schulter:'#66737a',arm:'#66737a',bein:'#66737a'},farben:{grund:'#a3b2b9',metall:'#a3b2b9',kante:'#eaf3f3',besatz:'#d0a046',dunkel:'#2b363d',leder:'#5b3a28',stoff:'#7c2f35',niete:'#ffe39a'}},
 helm(z,k,hinten){const f=z.farben,R='#182025',N='#0a0c0e',M='#7f9098',D='#56666f',G=f.besatz,W='#ffffff',g='#8b6526';
  if(z.nah||hinten){
   // Bart (vorn) oder Halsblech, darüber die Glocke mit Kamm
   if(!hinten){z.poly([[-9,4],[9,4],[10,10],[6,14],[0,15],[-6,14],[-10,10]],R);z.poly([[-8,5],[8,5],[9,10],[5,13],[0,14],[-5,13],[-9,10]],f.grund);
    z.line(0,5,0,13,f.kante);z.line(1,6,1,13,D);for(const s of [-1,1]){z.line(s*2,13,s*5,6,M);z.line(s*5,12,s*8,7,M)}z.rect(-7,5,15,1,G)}
   z.poly([[-11,6.6],[-10,-5],[-6,-11],[-1,-14],[2,-14],[7,-11],[11,-5],[12,6.6]],R);z.poly([[-10,5],[-9,-5],[-5,-10],[-1,-13],[2,-13],[6,-10],[10,-5],[11,5]],f.grund);
   z.line(-8,-3,-6,-8,f.kante);z.line(-6,-8,-2,-11,f.kante);z.line(8,-7,10,-2,M);z.line(9,-5,10,3,D);
   for(const s of [-1,1]){z.line(s*2,-12,s*4,-2,M);z.line(s*4,-10,s*7,-2,M)}z.line(0,-14,0,-2,W);z.line(1,-13,1,-2,D);
   if(hinten){// Nackenschirm: drei Folgen, unten spitz
    z.poly([[-11,2],[12,2],[11,9],[1,15],[0,15],[-10,9]],R);z.poly([[-10,2],[11,2],[10,8],[1,14],[0,14],[-9,8]],f.grund);for(const y of [3,7]){z.line(-9,y-1,0,y+2,D);z.line(1,y+2,10,y-1,D);z.line(-9,y,0,y+3,f.kante);z.line(1,y+3,10,y,M)}
    z.line(-9,8,0,13,G);z.line(1,13,10,8,g);z.line(0,2,0,12,W);for(const x of [-7,-3,4,8])z.pix(x,0,f.niete);return}
   // Sehschlitz quer, Messing darunter, Nieten darüber
   z.rect(-9,1,19,3,N);z.rect(-9,0,19,1,f.kante);z.rect(-10,4,21,1,G);z.rect(-1,1,3,1,D);for(const x of [-8,-4,5,9])z.pix(x,-2,f.niete);return}
  // Kettenkragen im Nacken, davor der Bart: vom Hals bis unter die Nase, Grat nach vorn
  z.rect(-8,5,6,9,R);z.rect(-7,5,5,8,'#66737a');for(let y=6;y<13;y+=2)for(let x=-7+y/2%2;x<-2;x+=2)z.pix(x,y,M);
  z.poly([[-4,4],[11,4],[13,8],[11,13],[5,15],[-3,14],[-6,9]],R);z.poly([[-3,5],[10,5],[12,8],[10,12],[5,14],[-2,13],[-5,9]],f.grund);
  z.line(11,6,11,9,f.kante);z.line(-3,12,2,7,M);z.line(1,13,5,7,D);z.line(5,13,8,7,D);z.line(0,13,4,7,f.kante);z.line(4,13,7,7,f.kante);z.line(-3,13,8,13,G);z.line(-4,10,-2,12,g);
  // Glocke mit Kamm; der Nackenschirm läuft hinten weit und spitz aus
  z.poly([[-14,9],[-10,3],[-10,-5],[-6,-11],[0,-14],[5,-13],[10,-8],[12,-2],[13,4],[4,6],[-6,7]],R);z.poly([[-13,8],[-9,3],[-9,-5],[-5,-10],[0,-13],[5,-12],[9,-7],[11,-2],[12,3],[4,5],[-6,6]],f.grund);
  z.line(-5,-11,0,-13,W);z.line(0,-13,5,-12,W);z.line(-8,-4,-5,-9,f.kante);z.line(-8,-3,-8,2,f.kante);z.line(9,-6,11,-1,D);
  // Rippen, vom Kamm nach unten gefächert, jede mit Licht und Schatten
  for(const [a,b,c,d] of [[-3,-10,-6,-2],[1,-11,0,-2],[5,-10,6,-2]]){z.line(a,b,c,d,f.kante);z.line(a+1,b,c+1,d,D)}
  // Schlitz, Messingrand, Nietenreihe
  z.rect(1,0,11,2,N);z.line(1,-1,11,-1,f.kante);z.pix(6,0,D);z.line(-13,8,-6,5,G);z.line(-6,5,4,4,G);z.line(4,4,12,3,G);z.line(-11,6,-8,3,f.kante);z.line(-9,6,-5,3,M);z.line(-7,1,-1,0,D);for(const x of [-6,-3])z.pix(x,2,f.niete)},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.ecken(1)},
 brust(z,x,y){const f=z.farben,R='#182025',M='#7f9098',D='#56666f',G=f.besatz,g='#8b6526';
  z.rect(x-10,y-10,21,20,f.grund);
  z.rect(x-5,y-10,11,2,R);z.line(x-5,y-8,x+5,y-8,G);
  z.line(x-8,y-7,x-7,y+2,f.kante);z.line(x+8,y-7,x+7,y+2,D);z.line(x+9,y-7,x+8,y+2,f.dunkel);
  if(z.hinten){// Rücken: gefächerte Falten zur Taille hin
   for(const s of [-1,1]){z.line(x+s*7,y-5,x+s,y+3,s<0?f.kante:M);z.line(x+s*7,y-4,x+s,y+4,D);z.line(x+s*4,y-7,x+s,y-1,s<0?f.kante:M);z.line(x+s*4,y-6,x+s,y,D)}z.line(x,y-7,x,y+4,f.kante)}
  else{// obere Platte mit Fächer, untere Platte läuft spitz in die Brust hinauf
   for(const s of [-1,1]){z.line(x+s*2,y-3,x+s*6,y-6,s<0?f.kante:M);z.line(x+s*2,y-2,x+s*6,y-5,D)}
   z.poly([[x-9,y+5],[x-8,y+2],[x-3,y],[x,y-6],[x+1,y-6],[x+4,y],[x+9,y+2],[x+10,y+5]],R);z.poly([[x-8,y+5],[x-7,y+2],[x-2,y+1],[x,y-4],[x+1,y-4],[x+3,y+1],[x+8,y+2],[x+9,y+5]],f.grund);
   z.line(x-7,y+2,x-2,y+1,G);z.line(x-2,y+1,x,y-5,G);z.line(x,y-5,x+3,y+1,G);z.line(x+3,y+1,x+7,y+2,g);z.line(x,y-3,x,y+4,f.kante);for(const s of [-1,1]){z.line(x+s*2,y+4,x+s*3,y+2,D);z.line(x+s*5,y+4,x+s*6,y+3,D)}}
  // Taille, darunter zwei Bauchreifen mit gezackter Messingkante
  z.rect(x-10,y+4,21,1,R);z.rect(x-10,y+5,21,2,f.grund);z.rect(x-10,y+5,21,1,f.kante);z.rect(x-10,y+7,21,1,D);z.rect(x-10,y+8,21,1,f.grund);for(let i=-10;i<=10;i++)z.pix(x+i,y+(i%4===0||i%4===-0?9:8),G);z.rect(x-10,y+10,21,1,R)},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#182025',M='#7f9098',D='#56666f',G=f.besatz;
  // Röhre mit scharfem Grat, Licht oben, Schatten unten
  const rohr=(a,e)=>{z.rect(a,-h-1,e-a,b+2,R);z.rect(a+1,-h,e-a-2,b,f.grund);z.rect(a+1,-h,e-a-2,1,f.kante);z.rect(a+1,h-1,e-a-2,1,D);z.line(a+2,0,e-3,0,f.kante);z.line(a+2,1,e-3,1,M)};
  // Muschel: spitz nach außen, gefächert
  const muschel=(x,s)=>{z.poly([[x-s-1,h+2],[x-s-1,-h-1],[x,-h-5],[x+s+1,-h-1],[x+s+1,h+2]],R);z.poly([[x-s,h+1],[x-s,-h-1],[x,-h-3.6],[x+s,-h-1],[x+s,h+1]],f.grund);z.line(x,-h-3,x,h,f.kante);z.line(x-s+1,-h,x-1,h,D);z.line(x+s-1,-h,x+1,h,D);z.line(x-s,h,x+s,h,G)};
  if(/fa$/.test(teil)){rohr(1,l);muschel(1,3);// Stulpe des Handschuhs, spitz
   z.poly([[l-5,-h-1],[l+1,-h-2],[l+1,h+2],[l-5,h+1],[l-7,0]],R);z.poly([[l-4,-h],[l,-h-1],[l,h+1],[l-4,h],[l-6,0]],f.grund);z.line(l-4,-h,l,-h-1,f.kante);z.line(l-6,0,l-4,h-1,G);z.line(l-6,0,l-4,-h+1,G)}
  else if(/ua$/.test(teil))rohr(0,l);
  else if(/sh$/.test(teil)){rohr(0,l);z.rect(l-3,-h,1,b,G);muschel(0,4)}
  else if(/t$/.test(teil)){rohr(1,l);z.rect(3,-h,1,b,G);z.line(5,-h+1,l-5,-1,M)}},
 schulter(z,x,y){const f=z.farben,R='#182025',D='#56666f',G=f.besatz;
  // drei geschobene Folgen, die oberste zieht spitz nach oben außen
  z.poly([[x-7,y+5],[x-7,y-1],[x-5,y-6],[x-1,y-5],[x+4,y-4],[x+6,y],[x+6,y+5]],R);z.poly([[x-6,y+4],[x-6,y-1],[x-5,y-4],[x-1,y-4],[x+3,y-3],[x+5,y],[x+5,y+4]],f.grund);
  z.line(x-5,y-4,x+3,y-3,f.kante);z.line(x-5,y-2,x-5,y+1,f.kante);z.line(x-1,y-3,x-3,y+1,D);z.line(x+2,y-3,x+2,y+1,D);z.line(x,y-3,x-1,y+1,f.kante);z.rect(x-6,y+1,11,1,D);z.rect(x-6,y+2,11,1,f.kante);z.rect(x-6,y+4,11,1,G);z.pix(x-4,y+3,f.niete);z.pix(x+3,y+3,f.niete)}
});
