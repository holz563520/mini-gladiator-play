// NR003 Subarmalis (Leder 1). Vorbild: römischer Unterpanzer: ärmellose Lederweste, vorn geschnürt, mit Streifen (Pteryges) an Armloch und Hüfte, dazu eine genähte Lederkappe mit Nackenlappen.
AT3ARSENALBILD.neu('nr003',{
 satz:'Worn under the armour. The armour was sold.',
 delle:[0,-1],
 nah:{unter:{arm:'haut',bein:'haut',schulter:'haut'},farben:{grund:'#a8743f',metall:'#a8743f',kante:'#d3a366',besatz:'#74472a',dunkel:'#4c2e1c',leder:'#8b5a32',stoff:'#c9b48c',niete:'#d9bf7a'}},
 helm(z,k,hinten){const f=z.farben,R='#2f1d13';
  // Kappe aus vier Bahnen, oben mit Lederknopf vernäht
  z.poly([[-10,1],[-10,-5],[-8,-9],[-4,-12],[-2,-12],[-2,-15],[2,-15],[2,-12],[4,-12],[7,-9],[9,-5],[9,1]],R);
  z.poly([[-9,0],[-9,-5],[-7,-8],[-4,-11],[4,-11],[6,-8],[8,-5],[8,0]],f.grund);
  z.poly([[-9,0],[-9,-5],[-7,-8],[-4,-11],[-2,-11],[-4,-6],[-5,0]],f.leder);z.rect(-1,-14,2,3,f.besatz);z.pix(-1,-14,f.kante);z.line(-6,-8,-4,-10,f.kante);z.line(2,-10,5,-7,f.kante);
  z.line(0,-11,-1,-1,f.dunkel);for(let y=-9;y<-2;y+=3)z.rect(-2,y,3,1,f.stoff);z.line(5,-8,7,-2,f.besatz);
  // gerollter Rand
  z.rect(-11,-2,21,4,R);z.rect(-10,-1,19,2,f.besatz);for(let x=-9;x<9;x+=3)z.pix(x,-1,f.kante);
  if(hinten){z.poly([[-9,2],[9,2],[11,10],[-11,10]],R);z.poly([[-8,2],[8,2],[9,9],[-9,9]],f.grund);z.rect(-9,8,19,1,f.besatz);for(let x=-6;x<8;x+=4)z.rect(x,3,1,6,f.dunkel)}
  else if(z.nah){// von vorn: Wangenlappen beidseits, unter dem Kinn gebunden
   for(const s of [-1,1]){const p=P=>P.map(([a,b])=>[s<0?a:-a,b]);z.poly(p([[-10,2],[-5,2],[-4,7],[-6,11],[-10,9]]),R);z.poly(p([[-9,2],[-6,2],[-5,7],[-6,10],[-9,8]]),f.leder);z.line(s*8,3,s*8,7,f.kante)}}
  else{// Nackenlappen und Wangenlappen mit Kinnriemen
   z.poly([[-10,2],[-4,2],[-4,10],[-13,10],[-12,6]],R);z.poly([[-9,2],[-5,2],[-5,9],[-11,9],[-10,6]],f.grund);z.rect(-11,8,6,1,f.besatz);z.line(-8,3,-9,7,f.kante);
   z.poly([[-5,2],[-1,2],[0,6],[-2,9],[-5,8]],R);z.poly([[-4,2],[-1,2],[-1,6],[-2,8],[-4,7]],f.leder);z.line(-2,8,3,8,f.dunkel)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.reif(-11,9,-2,1,3);z.ecken(1)},
 brust(z,x,y){const f=z.farben,R='#2f1d13';
  z.rect(x-10,y-11,21,21,f.grund);z.rect(x-9,y-10,3,17,f.leder);z.rect(x+7,y-10,3,17,f.besatz);
  // Halsausschnitt mit Umschlag, senkrechte Steppnähte
  z.rect(x-9,y-10,19,1,f.kante);for(const a of [-5,5])for(let b=-7;b<4;b+=2)z.pix(x+a,y+b,f.besatz);
  if(z.hinten){z.line(x,y-9,x,y+4,f.dunkel);z.rect(x-6,y-6,13,1,f.besatz)}
  else{// Schnürung vorn: offener Schlitz, helle Schnur im Kreuz
   z.rect(x,y-10,2,14,R);for(let b=-9;b<3;b+=4){z.line(x-2,y+b,x+3,y+b+2,f.stoff);z.line(x+3,y+b,x-2,y+b+2,f.stoff)}}
  // Gurt und Ansatz der Hüftstreifen
  z.rect(x-10,y+4,21,3,R);z.rect(x-10,y+4,21,2,f.besatz);if(!z.hinten)z.rect(x-1,y+3,4,3,f.niete);
  for(let a=-9;a<10;a+=4){z.rect(x+a,y+7,3,3,f.kante);z.rect(x+a+3,y+7,1,3,R)}},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#2f1d13';
  if(/t$/.test(teil)){// Hüftstreifen über dem Schenkel, ungleich lang, unten offen
   const e=[l-3,l,l-4,l-1,l-2],w=(b+4)/4;z.rect(-2,-h-3,l-4,b+6,R);
   for(let i=0;i<4;i++){const y=-h-2+i*w,n=e[(i+(teil==='rt'?1:0))%5];z.rect(-2,y-1,n+3,w+1,R);z.rect(-2,y,n+2,w-1,i%2?f.leder:f.grund);z.rect(-2,y,n+1,1,f.kante);z.rect(n-2,y,1,w-1,f.besatz)}}
  else if(/fa$/.test(teil)){// Unterarmleder, geschnürt
   z.rect(2,-h-1,l-3,b+2,R);z.rect(3,-h,l-5,b,f.grund);z.rect(3,-h,l-5,1,f.kante);z.rect(3,-h,1,b,f.besatz);z.rect(l-3,-h,1,b,f.besatz);for(let x=5;x<l-4;x+=2)z.pix(x,0,f.stoff)}
  else if(/sh$/.test(teil)){// Wadenleder mit Kreuzriemen
   z.rect(3,-h-1,l-4,b+2,R);z.rect(4,-h,l-6,b,f.leder);z.rect(4,-h,l-6,1,f.kante);for(let x=4;x<l-4;x+=4){z.line(x,-h,x+3,h-1,f.dunkel);z.line(x+3,-h,x,h-1,f.stoff)}}},
 schulter(z,x,y){const f=z.farben,R='#2f1d13';
  // Streifen fächern unter der Naht auf
  const S=z.teil==='ls'?[[-8,7],[-4,9],[0,8],[4,6]]:[[-7,7],[-3,10],[1,9],[5,7]];
  for(const [a,n] of S){z.poly([[x+a*.7-1,y-1],[x+a*.7+4,y-1],[x+a+4,y+n+1],[x+a-1,y+n+1]],R)}
  S.forEach(([a,n],i)=>{z.poly([[x+a*.7,y],[x+a*.7+3,y],[x+a+3,y+n],[x+a,y+n]],i%2?f.leder:f.grund);z.line(x+a*.7,y,x+a,y+n-2,f.kante);z.rect(x+a,y+n-1,3,1,f.besatz)});
  z.poly([[x-7,y+1],[x-6,y-3],[x-2,y-5],[x+3,y-5],[x+7,y-2],[x+7,y+1]],R);z.poly([[x-6,y],[x-5,y-2],[x-2,y-4],[x+3,y-4],[x+6,y-1],[x+6,y]],f.grund);z.line(x-4,y-3,x+2,y-4,f.kante);for(let a=-5;a<6;a+=2)z.pix(x+a,y-1,f.stoff)}
});
