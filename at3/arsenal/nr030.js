// NR030 Hoplomachus (verstärkt 3). Vorbild: Hoplomachus der Kaiserzeit (Bronzestatuette Berlin, Mosaik von Zliten, Helme aus Pompeji): Helm mit sehr breiter Krempe, Rosshaarbusch ohne Greif, links und rechts je eine hohe Feder in der Hülse, Gittervisier; dick umwickelte Schenkel, zwei hohe Schienen, gesteppte Manica am Speerarm, blanke Brust mit Kreuzgurt und breitem Gürtel.
AT3ARSENALBILD.neu('nr030',{
 satz:'Dressed like a hero. Paid like an extra.',
 delle:[0,0],
 nah:{unter:{brust:'haut',schulter:'haut',bein:'haut',arm:'haut'},farben:{grund:'#a3aeb0',metall:'#a3aeb0',kante:'#eef5f2',besatz:'#d3a040',dunkel:'#414c52',leder:'#6d2a26',stoff:'#ddd0ae',niete:'#f6d684'}},
 helm(z,k,hinten){const f=z.farben,R='#1f1a1c',S='#6b777c',K='#b3262a',KH='#ea5a4c',KD='#6e161c',W='#f3ead2',WD='#b5a98b',B='#2c2a33',G=f.besatz,GH=f.niete;
  // zwei hohe Federn: Kiel, breite Fahne, runde dunkle Spitze, außen eine Kerbe; je Zeile [y, Mitte, halbe Breite]
  for(const s of [-1,1]){const V=[[-19,11,1],[-18,11,2],[-17,11,2],[-16,11,2],[-15,11,2],[-14,11,2],[-13,11,2],[-12,10,2],[-11,10,2],[-10,10,1],[-9,9,1],[-8,9,0],[-7,8,0]],m=(x)=>s<0?-x:x;
   for(const [y,c,w] of V)z.rect(m(c)-w-1,y,2*w+3,1,R);
   for(const [y,c,w] of V){if(y===-19)continue;const x=m(c),D=y<-15;z.rect(x-w,y,2*w+1,1,D?B:W);if(w>0)z.rect(s<0?x+1:x-w,y,w,1,D?'#43404d':y%2?WD:'#d8cdb0');z.pix(x,y,D?'#6a6675':WD)}
   z.rect(s<0?m(11)-2:m(11)+2,-14,1,1,R)}
  // Busch: Rosshaarbürste, steht schmal und aufrecht in einer Schiene
  z.poly([[-4,-8],[-6,-13],[-5,-17],[-2,-19],[4,-19],[7,-17],[8,-13],[6,-8]],R);z.poly([[-3,-8],[-5,-13],[-4,-16],[-2,-18],[4,-18],[6,-16],[7,-13],[5,-8]],K);
  for(const [a,c] of [[-2,-4],[1,0],[4,6]])z.line(a,-9,c,-15,KD);
  z.line(-4,-14,-2,-17,KH);z.line(-1,-18,3,-18,KH);z.line(-1,-10,-2,-15,KH);z.line(2,-10,3,-16,KH);
  // Glocke mit Schiene für den Busch
  z.poly([[-10,1],[-9,-4],[-6,-8],[-2,-10],[4,-10],[8,-8],[10,-4],[11,1]],R);z.poly([[-9,0],[-8,-4],[-5,-7],[-2,-9],[4,-9],[7,-7],[9,-4],[10,0]],f.grund);
  z.poly([[6,-7],[9,-4],[10,0],[6,0]],S);z.line(-7,-3,-5,-6,f.kante);z.line(-4,-7,-1,-8,f.kante);z.line(-4,-9,6,-9,G);z.line(-3,-9,0,-9,GH);z.rect(0,-7,2,5,G);z.pix(0,-7,GH);z.pix(0,-5,GH);
  // Federhülsen
  z.rect(-9,-7,4,5,R);z.rect(-8,-6,2,3,G);z.pix(-8,-6,GH);z.rect(7,-7,4,5,R);z.rect(8,-6,2,3,G);z.pix(8,-6,GH);
  // sehr breite Krempe, vorn und hinten nach unten gezogen
  z.poly([[-14,4],[-13,0],[-9,-3],[10,-3],[14,0],[15,4],[11,2],[-10,2]],R);z.poly([[-13,3],[-12,0],[-9,-2],[10,-2],[13,0],[14,3],[11,1],[-10,1]],f.grund);
  z.rect(-9,-2,19,1,f.kante);z.line(-12,0,-10,-1,f.kante);z.line(-10,0,10,0,S);z.line(-12,2,-10,1,G);z.line(13,2,11,1,G);z.rect(-9,1,20,1,G);
  if(hinten){z.rect(-8,2,17,8,R);z.rect(-7,3,15,6,f.grund);z.rect(-7,8,15,1,G);z.rect(-7,3,15,1,S);z.line(-6,4,-6,7,f.kante);z.rect(0,3,1,5,S)}
  else{// Gittervisier, Kinnplatte mit Mittelnaht
   z.poly([[-8,2],[11,2],[11,9],[8,13],[-2,13],[-7,10]],R);z.poly([[-7,2],[10,2],[10,9],[7,12],[-1,12],[-6,9]],f.grund);z.rect(-7,2,1,6,f.kante);z.rect(-7,2,17,1,S);
   for(const a of [-3,4]){z.rect(a,3,5,5,'#120e10');for(let v=3;v<8;v+=2){z.rect(a,v,5,1,G)}z.rect(a+2,3,1,5,GH)}
   z.rect(2,3,2,9,S);z.rect(2,3,1,9,f.kante);z.rect(-3,8,12,1,G);z.pix(-5,5,GH);z.line(-2,10,0,11,f.kante);z.pix(6,10,S);z.pix(7,9,S)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){const f=z.farben;if(hinten){z.loch(-9,3,20,7);z.nacken(3,9,['#1f1a1c',f.grund,f.kante,'#6b777c',f.besatz])}z.ecken(1)},
 brust(z,x,y){const f=z.farben,R='#1f1a1c',L='#8e3a32',H='#c56450';
  // Kreuzgurte über blanker Haut, in der Mitte eine Scheibe
  for(const s of [-1,1]){z.line(x+7*s,y-10,x-7*s,y+3,R);z.line(x+6*s,y-10,x-8*s,y+3,L);z.line(x+5*s,y-10,x-9*s,y+3,R)}
  z.kreis(x,y-4,3,R);z.kreis(x,y-4,2,f.besatz);if(z.hinten)z.kreis(x,y-4,1,L);else{z.pix(x-1,y-5,f.niete);z.pix(x,y-5,f.niete);z.pix(x-1,y-4,f.niete);z.pix(x,y-4,R)}
  // breiter Gürtel: rotes Leder, oben und unten Metall, Nieten
  z.rect(x-10,y+2,21,8,R);z.rect(x-10,y+3,21,6,f.leder);z.rect(x-10,y+3,21,1,f.grund);z.rect(x-10,y+8,21,1,f.grund);z.rect(x-10,y+3,8,1,f.kante);
  for(let a=-8;a<10;a+=3){z.rect(x+a,y+5,2,2,f.besatz);z.pix(x+a,y+5,f.niete)}
  if(!z.hinten){z.rect(x-3,y+3,7,6,R);z.rect(x-2,y+4,5,4,f.grund);z.rect(x-2,y+4,5,1,f.kante);z.rect(x,y+5,1,2,H)}},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#1f1a1c',W=f.stoff,WH='#faf3dc',WD='#978a68',K='#a52a2a';
  if(teil==='rua'||teil==='rfa'){// Manica: gestepptes Leinen in Wülsten, eine rote Schnürung läuft durch
   z.rect(-1,-h-2,l+1,b+4,R);for(let x=0;x<l;x+=4){z.rect(x,-h-1,3,b+2,W);z.rect(x,-h-1,3,1,WH);z.rect(x,h,3,1,WD);z.pix(x+1,0,K);z.pix(x+(x%8?0:2),1,K)}
   if(teil==='rfa'){z.rect(l-4,-h-2,3,b+4,R);z.rect(l-4,-h-1,2,b+2,f.grund);z.rect(l-4,-h-1,2,1,f.kante)}}
  else if(teil==='lfa'){z.rect(l-9,-h-1,8,b+2,R);for(let x=l-8;x<l-2;x+=3){z.rect(x,-h,2,b,W);z.pix(x,-h,WH);z.pix(x+1,h-1,WD)}}
  else if(/t$/.test(teil)){// Wickelschenkel: dicke, schräg gewickelte Binden, über Kreuz rot verschnürt
   z.poly([[-1,-h-2],[2,-h-4],[l-2,-h-4],[l+1,-h-2],[l+1,h+2],[l-2,h+4],[2,h+4],[-1,h+2]],R);
   for(let x=1;x<l-1;x++)for(let u=-h-3;u<h+3;u++){const q=((x*2+Math.round(u+h))%7+7)%7;z.pix(x,u+.01,q===0?WD:q===1?'#c1b38d':u<-h-1?WH:u>h?WD:W)}
   for(let x=2;x<l-2;x+=6){z.line(x,-h-3,x+3,h+2,K);z.line(x+3,-h-3,x,h+2,K)}}
  else if(/sh$/.test(teil)){// hohe Schiene bis über das Knie, oben spitz, Grat und Goldrand, dahinter ragt das Polster vor
   z.rect(-2,-h-3,4,b+6,R);z.rect(-1,-h-2,2,b+4,W);z.pix(-1,-h-2,WH);z.pix(0,h+1,WD);
   z.poly([[-7,0],[-4,-h-1],[0,-h-3],[l-1,-h-2],[l-1,h+2],[0,h+3],[-4,h+1]],R);z.poly([[-6,0],[-3,-h],[0,-h-2],[l-2,-h-1],[l-2,h+1],[0,h+2],[-3,h]],f.grund);
   z.rect(0,-h-2,l-3,1,f.kante);z.rect(0,h+1,l-2,1,'#6b777c');z.rect(1,h,l-3,1,'#6b777c');z.line(-4,0,l-4,0,f.kante);z.line(3,1,l-4,1,'#6b777c');
   z.rect(l-3,-h-1,1,b+2,f.besatz);z.line(-5,0,-2,-h,f.besatz);z.line(-5,0,-2,h,f.besatz);z.kreis(0,0,1,f.besatz);z.pix(0,0,f.niete);for(const x of [5,l-6])z.rect(x,-h-1,1,b+2,f.leder)}},
  // linker Oberarm bleibt blank wie auf den Vorbildern
 schulter(z,x,y){const f=z.farben,R='#1f1a1c',W=f.stoff;
  if(z.teil==='ls'){z.rect(x-4,y-4,8,4,R);z.rect(x-4,y-4,8,3,'#8e3a32');z.pix(x,y-3,f.niete);return}
  // rechte Schulter: gestepptes Polster, darauf eine runde Metallkappe
  z.poly([[x-7,y+6],[x-7,y-1],[x-4,y-5],[x+3,y-5],[x+7,y-1],[x+7,y+6]],R);z.poly([[x-6,y+5],[x-6,y-1],[x-3,y-4],[x+3,y-4],[x+6,y-1],[x+6,y+5]],W);
  for(const a of [-4,-1,2,5])z.line(x+a,y+2,x+a,y+4,'#978a68');z.rect(x-6,y+4,13,1,'#a52a2a');
  z.poly([[x-5,y+2],[x-4,y-3],[x-1,y-5],[x+3,y-5],[x+6,y-2],[x+6,y+2]],R);z.poly([[x-4,y+1],[x-3,y-3],[x-1,y-4],[x+2,y-4],[x+5,y-2],[x+5,y+1]],f.grund);z.line(x-3,y-2,x,y-4,f.kante);z.rect(x-4,y+1,9,1,f.besatz);z.pix(x+1,y-1,f.niete)}
});
