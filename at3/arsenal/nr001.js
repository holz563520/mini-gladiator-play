// NR001 Sack and String (Leder 0). Vorbild: grobes Sackzeug aus Ziegenhaar und Pflanzenfaser, wie es in der Antike für Säcke und Satteltaschen gewebt wurde (Funde aus Karanis, Ägypten): ein Getreidesack mit Löchern für Kopf und Arme, mit Stroh gestopfte Zipfel auf den Schultern, alles mit Seil festgebunden. Auf dem Kopf ein genähter Ledereimer, sein Henkel ist der Kinnriemen.
AT3ARSENALBILD.neu('nr001',{
 satz:'Fifty pounds of barley died for this.',
 delle:[0,-2],
 nah:{unter:{arm:'haut',bein:'haut',schulter:'#b59763'},farben:{grund:'#b59763',metall:'#b59763',kante:'#d8bf8c',besatz:'#8c6f44',dunkel:'#4d3720',leder:'#754a2c',stoff:'#e0cd9c',niete:'#cdb27c'}},
 helm(z,k,hinten){const f=z.farben,R='#22150d',A='#754a2c',H='#a06d41',L='#c48d58',D='#4f301c';
  // Ledereimer, verkehrt herum: unten weit, oben schmal, der flache Boden steht über
  z.poly([[-11,1],[-8,-11],[-9,-12],[-9,-15],[8,-16],[9,-13],[8,-12],[12,1]],R);
  z.poly([[-10,0],[-7,-12],[7,-12],[11,0]],A);z.poly([[-10,0],[-7,-12],[-4,-12],[-6,0]],D);z.poly([[1,-12],[5,-12],[7,0],[3,0]],H);z.line(4,-11,5,-4,L);
  // Boden mit Naht
  z.poly([[-8,-12],[-8,-14],[8,-15],[8,-12]],H);z.line(-7,-14,7,-15,L);for(let x=-7;x<8;x+=3)z.pix(x,-12,f.stoff);
  // Seitennaht aus Schnur und ein Flicken, trotzdem undicht
  z.line(-3,-10,-4,-3,R);for(let y=-10;y<-3;y+=3)z.rect(-5,y,3,1,f.stoff);
  z.rect(6,-8,3,5,D);z.rect(6,-7,2,3,f.grund);z.pix(5,-8,f.stoff);z.pix(8,-3,f.stoff);
  // Rand: Holzreif
  z.rect(-12,-2,25,4,R);z.rect(-11,-1,23,2,'#9a7a4c');z.line(-11,-1,9,-1,'#cfae78');for(let x=-9;x<11;x+=5)z.pix(x,0,D);
  if(hinten){// Sacktuch im Nacken
   z.poly([[-8,2],[9,2],[10,9],[6,8],[4,11],[0,9],[-4,11],[-6,8],[-9,9]],R);z.poly([[-7,2],[8,2],[9,7],[5,7],[4,9],[0,8],[-4,9],[-6,7],[-8,7]],f.grund);for(let x=-6;x<8;x+=3)z.line(x,3,x,7,f.besatz)}
  else if(z.nah){// Henkel: läuft beidseits am Gesicht herunter
   for(const s of [-9,7]){z.rect(s,1,4,3,R);z.rect(s+1,1,2,2,H);z.rect(s,4,4,8,R);z.rect(s+1,4,2,8,f.stoff);for(let y=5;y<12;y+=2)z.pix(s+1,y,f.besatz)}}
  else{// Nackentuch, Henkel vom Eimerohr unters Kinn
   z.poly([[-11,2],[-5,2],[-5,9],[-8,10],[-10,8],[-12,9]],R);z.poly([[-10,2],[-6,2],[-6,8],[-8,8],[-10,7]],f.grund);z.line(-8,3,-8,7,f.besatz);
   z.rect(-5,1,4,3,R);z.rect(-4,1,2,2,H);z.line(-4,4,-3,7,R);z.line(-2,4,-1,7,R);z.line(-3,4,-2,7,f.stoff);z.line(-2,8,4,9,f.stoff);z.pix(-3,5,f.besatz);z.pix(0,8,f.besatz);z.pix(3,9,f.besatz)}},
 // KR3b: am runden Kopf
 rund(z,k,hinten){z.reif(-12,12,-2,1,4);z.ecken(1)},
 brust(z,x,y){const f=z.farben,R='#2b1d10',S='#987a4b';
  z.rect(x-10,y-11,21,21,f.grund);z.rect(x-9,y-10,4,18,S);z.rect(x+5,y-9,2,12,f.kante);
  // grobes Gewebe
  for(let b=-9;b<4;b+=3)for(let a=-8+((b+9)/3%2)*2;a<10;a+=4){z.pix(x+a,y+b,f.besatz);z.pix(x+a+1,y+b+1,f.kante)}
  if(z.hinten){// Sacknaht und großer Flicken
   z.line(x,y-10,x,y+3,f.dunkel);for(let b=-9;b<3;b+=3)z.rect(x-1,y+b,3,1,f.stoff);z.rect(x+2,y-6,7,6,R);z.rect(x+3,y-5,5,4,'#8d5a3a');z.pix(x+2,y-6,f.stoff);z.pix(x+8,y-6,f.stoff);z.pix(x+2,y-1,f.stoff);z.pix(x+8,y-1,f.stoff)}
  else{// eingerissenes Kopfloch, Händlerstempel mit dem Gewicht (L = 50), alter Fleck
   z.poly([[x-5,y-11],[x+6,y-11],[x+2,y-7],[x,y-6]],R);z.line(x-6,y-9,x-1,y-6,f.stoff);z.line(x+6,y-10,x+3,y-7,f.stoff);
   z.kreis(x+3,y-1,3,'#8d3a2a');z.kreis(x+3,y-1,2,f.grund);z.line(x+2,y-3,x+2,y,'#6d2a1e');z.line(x+2,y,x+4,y,'#6d2a1e');
   z.poly([[x-7,y-4],[x-4,y-5],[x-3,y-2],[x-5,y+1],[x-7,y]],'#7a3b2c')}
  // Seil, zweimal herum, Knoten, darunter der ausgefranste Saum
  z.rect(x-10,y+3,21,5,R);for(const b of [4,6]){z.rect(x-10,y+b,21,1,f.stoff);for(let a=-9;a<10;a+=3)z.pix(x+a,y+b,f.besatz)}
  if(!z.hinten){z.rect(x-2,y+3,5,5,R);z.rect(x-1,y+4,3,3,f.stoff);z.pix(x,y+5,f.besatz)}
  for(let a=-10;a<11;a+=3){z.rect(x+a,y+8,2,2,f.grund);z.rect(x+a+2,y+8,1,2,R)}},
 glied(z,teil,l,b){const f=z.farben,h=b/2,R='#2b1d10',S='#987a4b';
  const seil=(x,d)=>{z.rect(x-1,-h-d,3,b+2*d,R);z.line(x,-h-d,x,h+d-1,f.stoff);z.pix(x,0,f.besatz)};
  // gestopfter Wulst zwischen zwei Seilen
  const wulst=(a,e,d)=>{z.poly([[a,-h-d+1],[a+2,-h-d-1],[e-2,-h-d-1],[e,-h-d+1],[e,h+d-1],[e-2,h+d+1],[a+2,h+d+1],[a,h+d-1]],R);z.poly([[a+1,-h-d+1],[a+2,-h-d],[e-2,-h-d],[e-1,-h-d+1],[e-1,h+d-1],[e-2,h+d],[a+2,h+d],[a+1,h+d-1]],f.grund);
   z.line(a+2,-h-d,e-3,-h-d,f.kante);z.line(a+2,h+d-1,e-3,h+d-1,S);z.pix((a+e)/2,0,f.besatz);z.pix((a+e)/2-1,-1,f.kante)};
  if(/fa$/.test(teil)){const m=Math.round(l/2);wulst(1,m,1);wulst(m,l-2,1);seil(m,0);seil(l-3,0)}
  else if(/t$/.test(teil)){// halber Sack als Schurz über dem Schenkel, unten gerissen
   const e=l-3;z.poly([[-2,-h-3],[e-2,-h-4],[e+1,-h-1],[e-2,0],[e+2,2],[e-1,h+3],[-2,h+3]],R);z.poly([[-2,-h-2],[e-3,-h-3],[e-1,-h-1],[e-4,0],[e,2],[e-2,h+2],[-2,h+2]],f.grund);
   z.line(-1,-h-2,e-4,-h-2,f.kante);z.line(-1,h+1,e-3,h+1,S);for(let a=1;a<e-4;a+=4){z.pix(a,-1,f.besatz);z.pix(a+1,0,f.kante);z.pix(a+2,2,f.besatz)}
   seil(e-6,2)}
  else if(/sh$/.test(teil)){const m=Math.round(l*.45);wulst(1,m,1);wulst(m,l-2,1);seil(m,0);seil(3,0);seil(l-4,0)}},
 schulter(z,x,y){const f=z.farben,R='#2b1d10',S='#987a4b',s=z.teil==='ls'?-1:1;
  // Stroh, das aus dem Zipfel schaut
  z.line(x+s*5,y-5,x+s*8,y-9,'#e2c25e');z.line(x+s*4,y-5,x+s*5,y-9,'#c79d3e');
  // Sackzipfel: prall gestopft, oben abgebunden wie ein Ohr
  z.poly([[x-7,y+5],[x-8,y],[x-5,y-5],[x,y-6],[x+5,y-5],[x+8,y],[x+7,y+5],[x+3,y+7],[x-3,y+7]],R);
  z.poly([[x-6,y+4],[x-7,y],[x-4,y-4],[x,y-5],[x+4,y-4],[x+7,y],[x+6,y+4],[x+3,y+6],[x-3,y+6]],f.grund);
  z.poly([[x-6,y+4],[x-4,y+2],[x+4,y+2],[x+6,y+4],[x+3,y+6],[x-3,y+6]],S);z.line(x-5,y-1,x-3,y-3,f.kante);z.line(x-3,y-3,x+1,y-4,f.kante);
  const a=s<0?x-8:x+3;z.poly([[a,y-3],[a+(s<0?0:2),y-8],[a+(s<0?4:6),y-8],[a+6,y-3]],R);z.poly([[a+1,y-3],[a+(s<0?1:3),y-7],[a+(s<0?3:5),y-7],[a+5,y-3]],f.kante);z.rect(a,y-4,6,1,R);z.rect(a+1,y-4,4,1,f.stoff);
  for(const [u,v] of [[-2,-1],[2,0],[-4,1],[0,2],[4,1]]){z.pix(x+u,y+v,f.besatz);z.pix(x+u+1,y+v,f.kante)}
  // Seil unter der Achsel durch
  z.line(x-6,y+3,x+6,y+1,R);z.line(x-6,y+4,x+6,y+2,f.stoff)}
});
