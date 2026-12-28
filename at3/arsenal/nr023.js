// NR023 Provocator (verstärkt 1). Vorbild: Provocator der Kaiserzeit: Helm nach Art der Legionäre mit breitem Nackenschirm, zwei Einzelfedern und geschlossenem Visier mit runden Augengittern, halbrunde Brustplatte (Cardiophylax) an gekreuzten Riemen, gesteppte Manica am Schwertarm, Schiene bis zum Knie am linken Bein.
AT3ARSENALBILD.neu('nr023',{
 satz:'Half a breastplate. The other half is confidence.',
 nah:{unter:{brust:'haut',schulter:'haut',bein:'haut',arm:'haut'},farben:{grund:'#8e9ba0',metall:'#8e9ba0',kante:'#d6e0e2',besatz:'#c08f42',dunkel:'#39444a',leder:'#7c4b2c',stoff:'#d8c7a0',niete:'#edc878'}},
 helm(z,k,hinten){const f=z.farben,R='#1f272b',G=f.besatz,W='#f1ead8',S='#b9ad92';
  // zwei Einzelfedern an den Seiten, weit nach hinten gelegt
  for(const [x,y] of [[3,-6],[-3,-4]]){z.poly([[x+2,y-1],[x-2,y-8],[x-6,y-12],[x-11,y-12],[x-10,y-7],[x-6,y-2],[x-1,y+2]],R);z.poly([[x+1,y-1],[x-3,y-8],[x-6,y-11],[x-10,y-11],[x-9,y-7],[x-6,y-3],[x-1,y+1]],W);
   z.poly([[x-9,y-7],[x-6,y-3],[x-1,y+1],[x-4,y-4]],S);z.poly([[x-10,y-11],[x-6,y-11],[x-5,y-10],[x-9,y-7]],'#9c3f33');z.line(x-9,y-10,x,y,'#6f5a3c');z.pix(x-7,y-4,R);z.pix(x-3,y-8,R)}
  // Glocke mit Mittelgrat
  z.poly([[-9,2],[-9,-3],[-6,-7],[-1,-9],[4,-9],[8,-5],[10,2]],R);z.poly([[-8,1],[-8,-3],[-5,-6],[-1,-8],[4,-8],[7,-5],[9,1]],f.grund);z.poly([[-7,-2],[-4,-6],[0,-7],[-3,-4],[-5,0],[-7,0]],f.kante);z.rect(5,-4,3,4,'#6b787e');z.rect(-8,-7,4,4,R);z.rect(-7,-7,3,3,G);z.pix(-7,-7,f.niete);z.rect(-1,-10,4,4,R);z.rect(0,-10,3,3,G);z.pix(0,-10,f.niete);
  if(hinten){// Nackenschirm: breit, gerippt, weit ausladend
   z.rect(-8,1,18,6,R);z.rect(-7,1,16,5,f.grund);z.rect(-7,1,2,5,f.kante);z.rect(-7,3,16,1,f.dunkel);z.rect(-7,5,16,1,f.dunkel);
   z.poly([[-8,6],[10,6],[14,10],[13,12],[-12,12],[-13,10]],R);z.poly([[-7,7],[9,7],[13,10],[-12,10]],f.grund);z.rect(-9,8,19,1,f.kante);z.rect(-12,10,25,1,G);z.rect(-1,7,4,1,G)}
  else{// Nackenschirm hinten, Stirnband, Visier mit runden Augengittern
   z.poly([[-4,1],[-9,1],[-10,6],[-14,9],[-14,12],[-5,11]],R);z.poly([[-5,2],[-8,2],[-9,6],[-13,9],[-13,10],[-5,10]],f.grund);z.line(-8,2,-9,6,f.kante);z.line(-9,6,-13,9,f.kante);z.line(-13,11,-6,10,G);z.line(-8,8,-5,8,f.dunkel);z.line(-7,5,-5,5,f.dunkel);
   z.poly([[-6,1],[11,1],[11,8],[8,13],[-1,13],[-6,9]],R);z.poly([[-5,1],[10,1],[10,8],[7,12],[0,12],[-5,8]],f.grund);z.rect(-5,1,2,7,f.kante);z.poly([[2,12],[7,12],[10,8],[10,5],[7,9]],'#6b787e');
   for(const x of [0,7]){z.kreis(x,4,3,G);z.kreis(x,4,2,'#120e0b');for(let i=-2;i<3;i++)for(let j=-2;j<3;j++)if((i+j)%2===0&&Math.abs(i)+Math.abs(j)<4)z.pix(x+i,4+j,'#8b999e')}
   z.line(4,2,4,12,R);z.pix(3,9,f.dunkel);z.pix(5,9,f.dunkel);z.pix(3,11,f.dunkel);z.pix(5,11,f.dunkel);z.pix(-4,3,f.niete);
   z.rect(-9,-1,20,3,R);z.rect(-9,-1,21,2,G);z.rect(-8,-1,16,1,f.niete)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){if(!hinten){z.loch(11,-2,3,4);z.rect(11,-1,1,2,'#1f272b')}z.ecken(1)},
 brust(z,x,y){const f=z.farben,R='#2b2015';
  if(z.hinten){// Riemen kreuzen sich auf dem Rücken, in der Mitte ein Ring
   for(const s of [-1,1]){z.line(x+s*7,y-10,x-s*7,y+2,R);z.line(x+s*6,y-10,x-s*8,y+2,'#7c4b2c');z.line(x+s*5,y-10,x-s*9,y+2,'#7c4b2c')}z.kreis(x-1,y-4,2,f.besatz);z.pix(x-1,y-4,R)}
  else{// halbrunde Platte an Schulter- und Seitenriemen
   for(const s of [-1,1]){z.rect(x+(s<0?-7:5),y-10,3,4,'#7c4b2c');z.rect(x+(s<0?-9:7),y-3,3,2,'#7c4b2c')}
   z.poly([[x-8,y-8],[x+9,y-8],[x+9,y-4],[x+6,y+1],[x+2,y+3],[x-1,y+3],[x-5,y+1],[x-8,y-4]],R);z.poly([[x-7,y-7],[x+8,y-7],[x+8,y-4],[x+5,y],[x+2,y+2],[x-1,y+2],[x-4,y],[x-7,y-4]],f.besatz);
   z.poly([[x-6,y-6],[x+7,y-6],[x+7,y-4],[x+4,y],[x-3,y],[x-6,y-4]],f.grund);z.rect(x-7,y-7,15,1,f.niete);z.line(x-5,y-5,x-1,y-5,f.kante);z.line(x-5,y-4,x-3,y-2,f.kante);z.line(x+6,y-4,x+3,y-1,'#6b787e');
   z.kreis(x,y-3,2,f.besatz);z.pix(x,y-3,R);z.pix(x-1,y-4,f.niete);for(const s of [-1,1])z.pix(x+s*6,y-6,f.dunkel)}
  // Plattengürtel
  z.rect(x-9,y+4,19,6,R);z.rect(x-9,y+5,19,4,'#7c4b2c');for(let i=-8;i<9;i+=4){z.rect(x+i,y+5,3,3,f.besatz);z.rect(x+i,y+5,3,1,f.niete)}},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#2b2015';
  if(teil==='rua'||teil==='rfa'){// Manica: gesteppte Wülste, mit Riemen geschnürt
   z.rect(0,-h-1,l,b+2,R);for(let x=0;x<l;x+=4){z.rect(x,-h-1,3,b+2,f.stoff);z.rect(x,-h-1,3,1,'#f1e6c6');z.rect(x,h-1,3,2,'#a08d64')}z.rect(Math.round(l/2),-h-1,1,b+2,'#7c4b2c')}
  else if(teil==='lfa'){z.rect(2,-h-1,l-3,b+2,R);z.rect(3,-h,l-5,b,'#7c4b2c');z.rect(3,-h,l-5,1,'#a56c42');z.rect(5,-h,1,b,f.besatz);z.rect(l-5,-h,1,b,f.besatz)}
  else if(teil==='lsh'){// Schiene bis unters Knie, Bronzerand, Grat
   z.rect(-2,-h-2,l,b+4,R);z.rect(-1,-h-1,l-2,b+2,f.grund);z.rect(-1,-h-1,l-2,1,f.kante);z.rect(1,-1,l-5,1,f.kante);z.rect(-1,h,l-2,1,'#6b787e');z.rect(-1,-h-1,2,b+2,f.besatz);z.rect(l-4,-h-1,1,b+2,f.besatz)}
  else if(teil==='rsh'){for(let x=3;x<l-2;x+=3){z.rect(x,-h,2,b,f.stoff);z.rect(x+2,-h,1,b,'#a08d64')}}},
  // Schenkel und linker Oberarm bleiben blank wie auf den Vorbildern
 schulter(z,x,y){const f=z.farben,R='#2b2015';
  if(z.teil==='ls'){z.rect(x-4,y-4,8,4,R);z.rect(x-4,y-4,8,3,'#7c4b2c');z.pix(x,y-3,f.niete);return}
  // gesteppte Kappe der Manica, mit Riemen am Hals
  z.poly([[x-6,y+5],[x-6,y-1],[x-3,y-5],[x+2,y-5],[x+6,y-1],[x+6,y+5]],R);z.poly([[x-5,y+4],[x-5,y-1],[x-2,y-4],[x+2,y-4],[x+5,y-1],[x+5,y+4]],f.stoff);z.line(x-4,y-2,x+1,y-4,'#f1e6c6');z.rect(x-5,y,10,1,'#a08d64');z.rect(x-5,y+3,10,1,'#a08d64');z.rect(x-1,y-4,2,8,'#7c4b2c');z.pix(x-1,y-2,f.niete)}
});
