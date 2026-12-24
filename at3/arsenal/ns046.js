// NS046 Gokstad Pair (Rundschild 2). Vorbild: die 64 Schilde am Gokstad-Schiff (Norwegen, um 900), abwechselnd gelb und schwarz so an die Bordwand gebunden, dass der Rand des einen den Buckel des nächsten berührt. Hier zwei Nachbarn, die niemand mehr getrennt hat: vorn der gelbe, dahinter der schwarze.
AT3ARSENALBILD.neu('ns046',{
 satz:'Taken off a funeral ship. The owner did not object.',
 umriss:(x,y)=>(Math.abs(x)-7)**2+y*y<=101,
 vorn(z,q){const f=z.farben,R='#dcc79a',r='#ad9160',N='#6b5233',D='#1b1714';
  // eine Scheibe: Bretter mit Fugen, Rohhautrand mit Stichen, Eisenbuckel mit Flansch
  const S=(cx,F,H,U,fuge)=>{for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const d=x*x+y*y;if(d>110)continue;const l=x+y;
     z.pix(cx+x,y,d>76?(l<-4?R:l>9?N:r):((x+30)%4===1?fuge:l<-7?H:l>8?U:F))}
    for(let i=0;i<14;i++){const a=i*Math.PI/7+.2;z.pix(cx+Math.round(Math.cos(a)*9),Math.round(Math.sin(a)*9),'#4a3420')}
    z.kreis(cx,0,4,'#22282b');z.kreis(cx,0,3,'#59646a');z.kreis(cx,0,2,'#929ca1');z.kreis(cx-1,-1,1,'#d9e0e0');z.pix(cx-1,-2,'#f6faf8');z.pix(cx+2,1,'#59646a');z.pix(cx+1,2,'#59646a');for(const [a,b] of [[-3,-2],[3,-2],[-3,2],[3,2]])z.pix(cx+a,b,'#c3cccd')};
  // hinten rechts der schwarze, vom gelben verdeckt; Schlagschatten auf dem Schwarz
  S(7,'#2f2c2b','#4d4a48','#211e1e','#141111');
  for(let y=-10;y<=10;y++){const x=Math.round(Math.sqrt(Math.max(0,106-y*y)))-7;for(let i=1;i<=2;i++)if((x+i-7)**2+y*y<=106)z.pix(x+i,y,'#17130f')}
  S(-7,'#d9a62e','#f2cc5c','#ad7a1f','#86591a');
  // abgeplatzte Farbe und Kerben
  for(const [x,a,b] of [[-11,3,5],[-8,-7,-6],[0,3,5]])z.line(x,a,x,b,'#c59a62');z.line(-2,-8,-1,-5,'#6d4818');z.pix(12,5,'#8d6b42');z.pix(12,6,'#8d6b42');z.line(14,-5,12,-3,'#7a6a55');
  // Stricke von der Bordwand halten das Paar zusammen, in der Farbe des Hauses
  for(const s of [-1,1]){z.rect(-3,s*6-1,7,3,D);z.rect(-3,s*6-1,7,2,f.stoff);z.pix(-2,s*6-1,'#f3e3bd');z.pix(1,s*6-1,'#f3e3bd');z.pix(3,s*6,D)}},
 hinten(z,q){const f=z.farben,D='#2b1e14';
  // von hinten liegt der schwarze links und näher, der gelbe schaut rechts darunter hervor; innen beide blankes Holz
  const S=(cx,F,H,U,fuge,rand)=>{for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const d=x*x+y*y;if(d>110)continue;const l=x+y;z.pix(cx+x,y,d>80?(l<-5?rand[0]:rand[1]):((x+30)%4===1?fuge:(x+30)%4===2?H:l>9?U:F))}};
  S(7,'#b08a56','#c9a26a','#8a693f','#5a4027',['#dcc79a','#8f7547']);z.line(9,-6,9,-3,'#7c5a33');z.line(13,1,13,5,'#7c5a33');
  for(let y=-10;y<=10;y++){const x=Math.round(Math.sqrt(Math.max(0,106-y*y)))-7;for(let i=1;i<=2;i++)if((x+i-7)**2+y*y<=106)z.pix(x+i,y,'#6b4d2e')}
  S(-7,'#94714a','#ab875a','#73553a','#4a3421',['#cdb88c','#7d653f']);z.line(-9,-8,-9,-4,'#6a4c2e');z.line(-13,2,-13,5,'#6a4c2e');
  for(const s of [-1,1]){z.rect(-3,s*6-1,7,3,D);z.rect(-3,s*6-1,7,2,f.stoff);z.pix(0,s*6-1,'#f3e3bd')}
  // Griffloch und eine Leiste über beide Schilde, in der Mitte mit Leder umwickelt
  z.kreis(-7,0,3,D);z.pix(-8,-2,'#6d777c');z.rect(-15,-1,31,3,'#7c5a33');z.rect(-15,-1,31,1,'#cda873');z.rect(-15,1,31,1,D);
  z.rect(-3,-2,7,5,D);z.rect(-3,-1,7,3,f.leder);for(const x of [-2,0,2])z.line(x,-1,x,1,'#3a261a');for(const x of [-12,-8,8,12])z.pix(x,0,'#aab3b5')}
});
