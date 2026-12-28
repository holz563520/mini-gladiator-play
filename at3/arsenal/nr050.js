// NR050 Great Helm (Metall 3). Vorbild: Ritter um 1250 bis 1280 (Topfhelm vom Schlossberg bei Dargen, Pommern): flacher Deckel, Glocke aus genieteten Platten, die nach oben weiter wird, schmale Sehschlitze unter einem Messingband, Grat vor der Nase, Atemlöcher nur rechts unten; darunter Kette von Kopf bis Fuß, darüber ein ärmelloser, geteilter Stoffrock mit Schwertgurt.
AT3ARSENALBILD.neu('nr050',{
 satz:'A bucket with a view. Mostly of the inside.',
 delle:[0,-1],
 nah:{unter:{arm:'#4c565c',bein:'#4c565c'},farben:{grund:'#8c979d',metall:'#8c979d',kante:'#dbe3e4',besatz:'#5c686f',dunkel:'#2f383d',leder:'#6d4229',stoff:'#a33a2c',niete:'#e2b95e'}},
 kette(z,x,y,w,h){z.rect(x,y,w,h,'#59646a');for(let j=0;j<h;j+=2)for(let i=(j>>1)%2;i<w;i+=2){z.pix(x+i,y+j,'#a3aeb2');if(j+1<h)z.pix(x+i,y+j+1,'#343d42')}},
 helm(z,k,hinten){const f=z.farben,R='#171c1f',H='#b3bec2',N='#0a0c0d',vorn=z.nah||hinten;
  // Kettenkragen unter dem Helm
  z.rect(-8,9,17,6,R);this.kette(z,-7,10,15,4);
  // Glocke: oben weiter als unten, flacher Deckel mit umgelegtem Rand
  if(vorn)z.poly([[-12,-15],[13,-15],[13,-10],[11,11],[7,13],[-6,13],[-10,11],[-12,-10]],R);else z.poly([[-12,-15],[12,-15],[12,3],[11,14],[2,14],[-9,11],[-12,-10]],R);
  if(vorn)z.poly([[-11,-11],[12,-11],[10,10],[6,12],[-5,12],[-9,10]],f.grund);else z.poly([[-11,-11],[11,-11],[11,3],[10,13],[2,13],[-8,10]],f.grund);
  z.rect(-11,-14,vorn?23:22,3,f.besatz);z.rect(-11,-14,vorn?23:22,1,f.kante);z.rect(-11,-11,vorn?23:22,1,R);
  for(let x=-9;x<11;x+=4)z.pix(x,-12,f.niete);
  // Licht links, Schatten rechts
  z.poly([[-10,-10],[-6,-10],[-5,0],[-6,10],[-8,9]],H);z.line(-9,-9,-8,-1,f.kante);z.poly(vorn?[[11,-10],[9,10],[6,11],[8,-2],[8,-10]]:[[11,-10],[11,3],[10,12],[8,12],[9,2],[8,-10]],f.besatz);
  // Fuge zwischen oberer und unterer Platte
  z.rect(-10,-4,21,1,f.dunkel);for(const x of hinten?[-8,-3,3,8]:[-8,-4])z.pix(x,-6,f.niete);
  if(hinten){z.rect(0,-10,2,21,f.dunkel);z.rect(-1,-10,1,21,H);for(let y=-8;y<11;y+=4)z.pix(-3,y,f.niete);z.rect(-9,9,19,1,f.kante);return}
  const m=z.nah?0:6;
  // Messingband mit Sehschlitzen, darunter der Grat
  const a=z.nah?-10:-4,w=z.nah?21:15;z.rect(a,-1,w,7,'#6b4a1c');z.rect(a,-1,w,6,'#b88a38');z.rect(a,-1,w,1,f.niete);
  if(z.nah){z.rect(-9,1,8,2,N);z.rect(2,1,8,2,N)}else{z.rect(-3,1,8,2,N);z.rect(8,1,3,2,N)}
  z.rect(m-1,-1,3,14,'#6b4a1c');z.rect(m-1,-1,2,14,'#b88a38');z.rect(m-1,-1,1,14,f.niete);
  // Atemlöcher
  for(let j=0;j<3;j++)for(let i=0;i<3;i++)z.pix((z.nah?3:-2)+i*2,7+j*2,N);
  if(z.nah)for(const y of [7,10])z.pix(-7,y,f.niete)},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.ecken(2);z.ecken(1)},
 brust(z,x,y){const f=z.farben,D='#6d231b',H='#c9604c',G='#d9b45c';
  // Stoffrock über der Kette: senkrecht geteilt in Rot und Sand, Falten, Gurt
  z.rect(x-10,y-10,21,21,f.stoff);z.rect(z.hinten?x-10:x+1,y-10,z.hinten?11:10,21,'#d8c08a');
  this.kette(z,x-3,y-10,7,3);z.line(x-4,y-9,x-3,y-7,D);z.line(x+4,y-9,x+3,y-7,'#97804e');z.rect(x-3,y-7,7,1,G);
  const l=z.hinten?1:-1;for(const [a,b] of [[7,H],[5,D],[3,D]])z.line(x+l*a,y-6,x+l*(a-1),y+3,b);for(const [a,b] of [[7,'#97804e'],[4,'#f0dfb4'],[3,'#97804e']])z.line(x-l*a,y-6,x-l*(a-1),y+3,b);
  z.rect(x,y-6,1,17,D);
  z.rect(x-10,y+3,21,4,'#24160f');z.rect(x-10,y+4,21,2,f.leder);if(!z.hinten){z.rect(x-2,y+3,5,4,G);z.rect(x-1,y+4,3,2,'#24160f')}else for(const a of [-6,-2,2,6])z.pix(x+a,y+4,f.niete);
  z.line(x-6,y+7,x-7,y+10,D);z.line(x+5,y+7,x+6,y+10,'#97804e')},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#171c1f',links=teil[0]==='l';
  if(/t$/.test(teil)){// Schoß des Rocks: unten weiter als oben, hinten geschlitzt, darunter die Kette
   z.rect(0,-h-1,l,b+2,R);this.kette(z,1,-Math.floor(h),l-1,b);
   const S=links?'#d8c08a':f.stoff,D=links?'#97804e':'#6d231b';z.poly([[-1,-h-2],[l-1,-h-5],[l+1,h+5],[-1,h+2]],R);z.poly([[-1,-h-1],[l-2,-h-4],[l,h+4],[-1,h+1]],S);
   z.line(1,-1,l-2,-2,D);z.line(2,2,l-1,3,D);z.line(l-2,-h-3,l-1,h+3,'#d9b45c')}
  else if(/sh$/.test(teil)){// Kettenstrumpf mit kleiner Kniekachel
   z.rect(0,-h-1,l,b+2,R);this.kette(z,0,-Math.floor(h),l-1,b);z.kreis(1,0,3,R);z.kreis(1,0,2,f.grund);z.pix(0,-1,f.kante);z.rect(l*.55,-h,1,b,f.leder)}
  else{// Kettenärmel, am Handgelenk geschnürt
   z.rect(0,-h-1,l,b+2,R);this.kette(z,0,-Math.floor(h),l,b);if(/fa$/.test(teil))z.rect(l-4,-h,1,b,f.leder)}},
 schulter(z,x,y){const f=z.farben,R='#171c1f',links=z.teil==='ls';
  // Rockträger, darunter quillt die Kette hervor
  z.poly([[x-6,y+5],[x-6,y-1],[x-3,y-5],[x+3,y-5],[x+6,y-1],[x+6,y+5]],R);this.kette(z,x-5,y-1,10,5);z.poly([[x-5,y],[x-5,y-1],[x-2,y-4],[x+2,y-4],[x+5,y-1],[x+5,y]],links?'#d8c08a':f.stoff);z.rect(x-5,y,10,1,'#d9b45c')}
});
