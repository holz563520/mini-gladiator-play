// NR004 Venator (Leder 1). Vorbild: Tierkämpfer der römischen Arena (Relief aus Velleia, Mosaike von Nennig und Torrenova): kurze helle Tunika mit farbigen Streifen und Rundflecken am Ärmel, Lederplatte an Riemen vor der Brust, dick gewickelter linker Arm, Beine unter dem Knie mit Binden (fasciae) umwickelt, dazu eine hohe Filzkappe (pileus).
AT3ARSENALBILD.neu('nr004',{
 satz:'The lion wears nothing. The lion is winning.',
 delle:[0,-2],
 nah:{unter:{arm:'haut',bein:'haut',schulter:'haut'},farben:{grund:'#6d4029',metall:'#6d4029',kante:'#a96f45',besatz:'#a83f2c',dunkel:'#3c2418',leder:'#6d4029',stoff:'#dccda6',niete:'#e0b45a'}},
 helm(z,k,hinten){const f=z.farben,R='#241a12',A='#6f5a3c',H='#94794f',D='#4c3b27';
  // Habichtsfeder, schräg nach hinten in den Rand gesteckt
  z.poly([[-7,-2],[-11,-6],[-14,-12],[-14,-18],[-11,-17],[-8,-12],[-4,-3]],R);z.poly([[-7,-3],[-10,-7],[-13,-12],[-13,-17],[-11,-15],[-8,-11],[-5,-4]],'#e6dcc0');z.line(-13,-13,-10,-14,'#5a4632');z.line(-12,-10,-8,-11,'#5a4632');z.line(-12,-9,-8,-10,'#5a4632');z.line(-13,-16,-7,-5,'#a8946c');
  // weiche Filzkappe: halbes Ei, stumpfe Spitze, ungleicher Rand
  z.poly([[-10,0],[-9,-6],[-7,-11],[-4,-15],[-1,-17],[2,-16],[6,-12],[9,-9],[10,0]],R);
  z.poly([[-9,0],[-8,-6],[-6,-11],[-3,-14],[-1,-16],[1,-15],[5,-11],[8,-8],[9,0]],A);
  z.poly([[-9,0],[-8,-6],[-6,-11],[-4,-13],[-4,-8],[-5,0]],D);
  // Falten und Filzflusen statt Glanz
  z.line(-3,-12,1,-11,D);z.line(-1,-8,4,-6,D);z.pix(2,-10,D);
  for(const [a,b] of [[-2,-14],[0,-14],[1,-13],[2,-12],[3,-10],[0,-10],[4,-8],[1,-7],[5,-6],[-3,-7],[6,-5],[-2,-5],[2,-5]])z.pix(a,b,H);
  // umgeschlagener Rand
  z.poly([[-12,2],[-12,-2],[-10,-4],[9,-4],[11,-2],[11,2]],R);z.rect(-11,-3,21,4,H);z.rect(-11,0,21,1,D);for(let x=-9;x<9;x+=3){z.pix(x,-2,'#b29668');z.pix(x+1,-1,A)}
  if(hinten){z.rect(-1,1,3,3,R);z.rect(-3,3,2,6,R);z.rect(2,3,2,5,R);z.rect(-3,3,1,5,f.besatz);z.rect(2,3,1,4,f.besatz)}
  else if(z.nah)for(const s of [-8,8]){z.rect(s-1,2,3,8,R);z.rect(s,2,1,8,f.kante)}
  else{z.line(-5,2,-3,7,R);z.line(-4,2,-2,7,f.grund);z.line(-2,8,4,9,f.grund)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.reif(-12,11,-4,1,4);z.ecken(1)},
 brust(z,x,y){const f=z.farben,W=f.stoff,S='#b5a27a',R='#2c1c14';
  z.rect(x-10,y-11,21,21,W);z.rect(x-9,y-10,3,19,S);
  // zwei rote Streifen der Tunika
  for(const a of [-6,6]){z.rect(x+a,y-10,2,20,f.besatz)}
  z.line(x-3,y+7,x-3,y+9,S);z.line(x+3,y+6,x+3,y+9,S);
  if(z.hinten){// Riemen im Kreuz, Ring in der Mitte
   for(const s of [-1,1]){z.line(x-8*s,y-10,x+7*s,y+4,R);z.line(x-7*s,y-10,x+8*s,y+4,f.grund)}z.kreis(x,y-3,2,R);z.pix(x,y-3,f.niete)}
  else{// Brustplatte an vier Riemen, eckig, mit Buckel
   for(const s of [-1,1]){z.line(x+s*9,y-10,x+s*4,y-5,R);z.line(x+s*8,y-10,x+s*3,y-5,f.grund);z.rect(s<0?x-10:x+5,y-1,6,2,f.grund)}
   z.poly([[x-6,y-7],[x+7,y-7],[x+7,y+2],[x+4,y+5],[x-3,y+5],[x-6,y+2]],R);z.poly([[x-5,y-6],[x+6,y-6],[x+6,y+1],[x+3,y+4],[x-2,y+4],[x-5,y+1]],f.grund);z.rect(x-5,y-6,11,1,f.kante);z.rect(x-5,y-6,1,7,f.kante);z.rect(x+5,y-5,1,6,f.kante);z.line(x-4,y+2,x-2,y+4,f.kante);z.rect(x-2,y+3,5,1,f.kante);
   z.kreis(x,y-2,3,f.dunkel);z.kreis(x,y-2,2,f.niete);z.pix(x-1,y-3,'#fff0bd');for(const [a,b] of [[-4,-5],[5,-5],[-4,1],[5,1]])z.pix(x+a,y+b,f.niete)}
  // Gürtel
  z.rect(x-10,y+5,21,3,R);z.rect(x-10,y+5,21,2,f.grund);if(!z.hinten)z.rect(x-1,y+5,3,2,f.niete)},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#2c1c14',W=f.stoff,S='#a08c64';
  const binde=(a,e,d)=>{z.rect(a-1,-h-d-1,e-a+2,b+2*d+2,R);z.rect(a,-h-d,e-a,b+2*d,W);for(let x=a+2;x<e;x+=3)z.line(x,-h-d,x-1,h+d-1,S);z.rect(a,h+d-1,e-a,1,S)};
  if(teil==='lua'){binde(0,l,1)}
  else if(teil==='lfa'){// Schildarm: dick gewickelt, zwei Lederriemen
   binde(0,l-1,2);for(const x of [3,l-4])z.rect(x,-h-2,2,b+4,f.grund)}
  else if(teil==='rua'){// Ärmel der Tunika mit rotem Rundfleck
   z.rect(-1,-h-2,l-2,b+4,R);z.rect(-1,-h-1,l-3,b+2,W);z.rect(l-5,-h-1,1,b+2,f.besatz);z.kreis(2,0,1,f.besatz)}
  else if(teil==='rfa'){z.rect(l-6,-h-1,5,b+2,R);z.rect(l-5,-h,3,b,f.grund);z.rect(l-5,-h,3,1,f.kante)}
  else if(/t$/.test(teil)){// Saum der Tunika, ungleich
   const n=teil==='lt'?l-4:l-3;z.poly([[-2,-h-3],[n-2,-h-4],[n+1,h+3],[-2,h+3]],R);z.poly([[-2,-h-2],[n-3,-h-3],[n,h+2],[-2,h+2]],W);z.line(n-4,-h-2,n-1,h+2,f.besatz);z.line(0,0,n-6,1,S);z.line(0,h,n-5,h+1,S)}
  else{// Binden bis zum Knöchel, unter dem Knie geknotet, zwei lose Enden
   binde(1,l-1,1);z.rect(1,-h-2,2,b+4,f.besatz);
   z.poly([[1,h+1],[4,h+1],[8,h+5],[6,h+6],[2,h+4]],R);z.line(2,h+1,6,h+5,f.besatz);z.line(3,h+1,7,h+4,f.besatz)}},
 schulter(z,x,y){const f=z.farben,R='#2c1c14',W=f.stoff,S='#b5a27a';
  if(z.teil==='ls'){// gesteppte Schulter des Schildarms: heller Wickel, darüber ein Lederblatt mit Naht
   z.poly([[x-8,y+7],[x-8,y-1],[x-6,y-5],[x-1,y-7],[x+5,y-4],[x+6,y+7]],R);z.poly([[x-7,y+6],[x-7,y+2],[x+5,y+2],[x+5,y+6]],W);z.line(x-7,y+5,x+5,y+3,S);
   z.poly([[x-7,y+2],[x-7,y-1],[x-5,y-4],[x-1,y-6],[x+4,y-3],[x+5,y+2]],f.grund);z.line(x-7,y-1,x-5,y-4,f.kante);z.line(x-5,y-4,x-1,y-6,f.kante);z.rect(x-7,y+1,12,1,f.kante);for(let a=-6;a<5;a+=2)z.pix(x+a,y-1,W);return}
  z.poly([[x-7,y+7],[x-6,y-2],[x-3,y-5],[x+3,y-5],[x+7,y-1],[x+8,y+7]],R);z.poly([[x-6,y+6],[x-5,y-2],[x-2,y-4],[x+3,y-4],[x+6,y-1],[x+7,y+6]],W);z.line(x-4,y,x-5,y+5,S);z.line(x+4,y+1,x+5,y+5,S);z.rect(x-6,y+5,13,1,f.besatz);z.kreis(x,y,2,f.besatz);z.pix(x,y,W)}
});
