// NR043 Segmentata (Metall 1). Vorbild: Legionär der frühen Kaiserzeit: Schienenpanzer (Corbridge) mit Messingscharnieren und Schnürung, gestaffelte Schulterschienen, gallischer Helm mit Stirnbügel, Wangenklappen und breitem Nackenschirm.
AT3ARSENALBILD.neu('nr043',{
 satz:'Forty straps. The enemy waits, out of respect.',
 delle:[0,-1],
 nah:{unter:{brust:'#5e4630',arm:'haut',bein:'haut',schulter:'#5e4630'},farben:{grund:'#98a3a8',metall:'#98a3a8',kante:'#dbe3e4',besatz:'#c79a45',dunkel:'#4d585e',leder:'#7a4a2c',stoff:'#97392e',niete:'#ecd07f'}},
 helm(z,k,hinten){const f=z.farben,R='#1f272c',M=f.besatz;
  // Knauf und Glocke
  z.rect(-2,-15,5,4,R);z.rect(-1,-14,3,3,M);z.pix(-1,-14,f.niete);
  z.poly([[-10,1],[-10,-4],[-8,-8],[-5,-11],[-1,-12],[4,-12],[8,-8],[10,-4],[10,1]],R);z.poly([[-9,0],[-9,-4],[-7,-7],[-4,-10],[0,-11],[3,-11],[7,-7],[9,-4],[9,0]],f.grund);
  z.poly([[-9,0],[-9,-4],[-7,-7],[-5,-9],[-6,-4],[-6,0]],f.dunkel);z.line(-3,-9,3,-10,f.kante);z.line(-5,-6,-3,-9,f.kante);
  // getriebene Brauen
  if(!hinten){z.line(-1,-4,3,-6,f.dunkel);z.line(3,-6,7,-4,f.dunkel);z.line(-1,-3,3,-5,f.kante)}
  // Messingrand und Nackenschirm
  z.rect(-10,-1,20,3,R);z.rect(-9,-1,18,2,M);z.rect(-9,-1,18,1,f.niete);
  if(hinten){z.poly([[-9,2],[9,2],[13,7],[13,10],[-13,10],[-13,7]],R);z.poly([[-8,2],[8,2],[12,7],[-12,7]],f.grund);z.line(-9,4,9,4,f.dunkel);z.rect(-12,7,25,1,f.kante);z.rect(-12,8,25,1,M)}
  else if(z.nah){// von vorn: Bügel quer, beide Wangenklappen, Schirm seitlich dahinter
   for(const s of [-1,1]){const p=P=>P.map(([a,b])=>[s<0?a:-a,b]);z.poly(p([[-9,4],[-14,7],[-14,9],[-9,9]]),R);z.poly(p([[-9,5],[-13,7],[-13,8],[-9,8]]),f.grund);
    z.poly(p([[-10,1],[-5,1],[-6,5],[-4,8],[-5,12],[-9,10]]),R);z.poly(p([[-9,1],[-6,1],[-7,5],[-5,8],[-6,11],[-8,9]]),f.grund);z.line(s*8,2,s*8,8,f.kante);z.pix(s*7,9,f.niete);z.pix(s*8,2,M)}
   z.rect(-10,-3,21,3,R);z.rect(-9,-3,19,2,f.grund);z.rect(-9,-3,19,1,f.kante)}
  else{// Schirm ragt weit nach hinten, Bügel über der Stirn, Wangenklappe
   z.poly([[-10,1],[-5,1],[-6,8],[-9,9],[-14,11],[-14,7],[-11,5]],R);z.poly([[-9,1],[-6,1],[-7,6],[-10,8],[-13,10],[-13,8],[-10,6]],f.grund);z.line(-9,2,-10,6,f.dunkel);z.line(-13,8,-10,7,f.kante);z.line(-13,9,-10,8,M);
   z.poly([[-6,1],[0,1],[-1,4],[1,7],[1,11],[-3,11],[-6,7]],R);z.poly([[-5,1],[-1,1],[-2,4],[0,7],[0,10],[-3,10],[-5,7]],f.grund);z.line(-4,2,-4,6,f.kante);z.pix(-2,8,f.niete);z.rect(-5,1,4,1,M);
   z.rect(3,-4,10,3,R);z.rect(3,-3,9,1,f.kante);z.kreis(-3,0,1,f.niete)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.reif(-10,9,-1,1,3);z.ecken(1)},
 brust(z,x,y){const f=z.farben,R='#1f272c',M=f.besatz;
  // Brustplatten, darunter fünf Reifen, jeder über dem nächsten
  z.rect(x-10,y-11,21,21,R);z.rect(x-9,y-10,19,6,f.grund);z.rect(x-9,y-9,19,1,f.kante);
  for(let b=-3;b<8;b+=3){z.rect(x-9,y+b,19,2,f.grund);z.rect(x-9,y+b,19,1,f.kante);z.rect(x-9,y+b,2,2,f.dunkel)}
  if(z.hinten){z.rect(x,y-10,1,18,R);for(let b=-3;b<8;b+=3){z.rect(x-2,y+b,2,1,M);z.rect(x+1,y+b,2,1,M)}for(const a of [-6,5])z.rect(x+a,y-9,2,5,M)}
  else{z.rect(x+1,y-10,1,18,R);z.rect(x-1,y-7,5,1,f.leder);z.pix(x+3,y-7,f.niete);for(let b=-3;b<8;b+=3){z.rect(x-1,y+b,2,2,M);z.rect(x+2,y+b,2,2,M);z.rect(x,y+b+1,3,1,f.leder)}
   for(const a of [-6,6]){z.rect(x+a,y-9,2,5,M);z.pix(x+a,y-8,f.niete);z.pix(x+a,y-5,f.dunkel)}}
  z.rect(x-10,y+9,21,1,f.leder)},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#1f272c';
  if(/fa$/.test(teil)){// kurze Armschiene
   z.rect(2,-h-1,l-3,b+2,R);z.rect(3,-h,l-5,b,f.grund);z.rect(3,-h,l-5,1,f.kante);z.rect(3,-h,1,b,f.besatz);z.rect(l-3,-h,1,b,f.besatz);z.rect(3,h-1,l-5,1,f.dunkel)}
  else if(/sh$/.test(teil)){// Beinschiene mit Grat, zwei Riemen
   z.rect(0,-h-1,l,b+2,R);z.rect(1,-h,l-2,b,f.grund);z.rect(1,-h,l-2,1,f.kante);z.rect(2,0,l-4,1,f.kante);z.rect(1,-h,1,b,f.besatz);for(const x of [4,l-4])z.rect(x,-h,1,b,f.leder)}
  else if(/t$/.test(teil)){// roter Tunikasaum
   z.rect(-1,-h-1,l*.55+1,b+2,'#4a1d18');z.rect(0,-h,l*.55-1,b,f.stoff);z.rect(0,-h,l*.55-1,1,'#bd5946');z.rect(1,1,l*.55-3,1,'#6e281f')}},
 schulter(z,x,y){const f=z.farben,R='#1f272c',M=f.besatz;
  // vier Schienen, gestaffelt und nach außen breiter
  z.poly([[x-5,y-6],[x+4,y-6],[x+8,y-2],[x+9,y+8],[x-9,y+8],[x-9,y-2]],R);
  [[-4,-5,9],[-7,-2,15],[-8,1,17],[-8,4,17]].forEach(([a,b,w])=>{z.rect(x+a,y+b,w,2,f.grund);z.rect(x+a,y+b,w,1,f.kante)});z.rect(x-7,y+6,15,1,f.dunkel);
  for(const b of [-4,-1,2,5]){z.pix(x-3,y+b,M);z.pix(x+3,y+b,M)}z.rect(x-1,y-5,3,3,M);z.pix(x,y-4,f.niete)}
});
