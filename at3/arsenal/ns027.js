// NS027 Pelta (Kleiner Rundschild 2). Vorbild: der Schild der thrakischen Peltasten, 5.–4. Jh. v. Chr.: Halbmond aus Weidengeflecht mit Ziegen- oder Schaffell überzogen, ohne Metallrand, innen Griff und Armschlaufe. Das Fell ist hier gescheckt und an der rechten Seite abgewetzt, dort schaut das Geflecht heraus.
AT3ARSENALBILD.neu('ns027',{
 satz:'Goat outside, basket inside, coward behind. Very light.',
 umriss:(x,y)=>x*x+y*y<=161&&x*x+(y+10)*(y+10)>76,
 vorn(z,q){const W='#e4d8bd',H='#f8f0dc',S='#bba988',B='#6e4a30',C='#8d6240',D='#4a3020',G='#b98d4f',L='#dcb574',X='#7a5629',f=z.farben;
  z.rect(-13,-13,27,28,W);
  // Fell: Zotteln in versetzten kurzen Strichen, Licht oben links, Schatten unten rechts
  for(let y=-12;y<=14;y++)for(let x=-13;x<=13;x++){const k=((x*7+y*3)%11+11)%11,l=-x-y;if(k===0)z.pix(x,y,l>-2?H:S);else if(k===4&&l<4)z.pix(x,y,S);if(x+y>13&&k%3===0)z.pix(x,y,S)}
  // braune Flecken der Ziege
  const fleck=(cx,cy,a,b)=>{for(let y=-12;y<=14;y++)for(let x=-13;x<=13;x++){const u=(x-cx)/a,v=(y-cy)/b,k=((x*5+y*3)%7+7)%7;if(u*u+v*v<=1+(k===0?.35:k===3?-.25:0))z.pix(x,y,k===1?C:k===5?D:B)}};
  fleck(-10,-1,5,8);fleck(-3,9,5.4,3.6);fleck(6,1,2.6,2);
  // abgewetzte Stelle: Weidengeflecht
  for(let y=3;y<=12;y++)for(let x=2;x<=11;x++){const u=(x-6.5)/4,v=(y-7.3)/3.4,r=u*u+v*v;if(r>1)continue;const t=(Math.floor((x+20)/2)+y)%2;z.pix(x,y,r>.72?D:t?L:(x%2?G:X))}
  // aufgemaltes Mondband in der Farbe des Hauses, folgt dem oberen Bogen
  for(let y=-12;y<=4;y++)for(let x=-13;x<=13;x++){const r=Math.hypot(x,y+10);if(r>=11.2&&r<13.2&&x*x+y*y<=120)z.pix(x,y,r<12.2?f.stoff:D)}
  // Riemennaht hält das Fell am oberen Bogen
  for(let a=.35;a<2.9;a+=.4){const x=Math.round(9.8*Math.cos(a)),y=Math.round(-10+9.8*Math.sin(a));z.pix(x,y,D)}},
 hinten(z,q){const G='#a97f46',L='#cfa766',X='#6b4a24',D='#3d2918',f=z.farben;
  z.rect(-13,-13,27,28,G);
  // Geflecht: Stäbe von oben nach unten, Ruten im Wechsel davor und dahinter
  for(let y=-12;y<=14;y++)for(let x=-13;x<=13;x++){const s=Math.floor((x+27)/3),i=(x+27)%3;z.pix(x,y,i===0?X:(s+Math.floor(y/2)+20)%2?L:'#8d6634')}
  // umgeschlagenes Fell am Rand
  for(let y=-12;y<=14;y++)for(let x=-13;x<=13;x++)if(x*x+y*y>118)z.pix(x,y,x<-5&&y<3?'#6e4a30':x+y>4?'#bba988':'#e4d8bd');
  // Armschlaufe und Griff, mit Riemen durch das Geflecht gebunden
  z.rect(-8,-1,3,9,D);z.rect(-8,-1,2,9,f.leder);z.rect(-9,-1,5,1,'#e9dcb8');z.rect(-9,7,5,1,'#e9dcb8');
  z.rect(6,-1,3,8,D);z.rect(6,-1,2,8,'#8f5b34');z.rect(5,-1,5,1,'#e9dcb8');z.rect(5,6,5,1,'#e9dcb8')}
});
