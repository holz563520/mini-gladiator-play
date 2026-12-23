// NS003 Boss and Rim (Buckler 1). Vorbild: englische Faustschilde des 14. Jh., vor allem der aus der City of London (26 cm, tiefer Eisenbuckel, dreieckig durchbrochener Eisenkragen, Eisenrand, hinten ein Griffholz). Vom Holz dazwischen ist hier nichts mehr übrig.
AT3ARSENALBILD.neu('ns003',{
 satz:'There was wood in between, once. It lost.',
 umriss:(x,y)=>{if(x*x+y*y>83)return false;const u=Math.max(Math.abs(x),Math.abs(y)),v=Math.min(Math.abs(x),Math.abs(y));return !(u>4.5&&u<6.5&&v<u-3.4)},
 vorn(z,q){const f=z.farben,M='#8f9da3',L='#cfdadd',K='#f4fafb',D='#56646b',T='#38444a',N='#d9a648';
  z.rect(-11,-11,23,23,M);
  // Eisenrand: oben links hell, unten rechts dunkel
  for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const r=Math.hypot(x,y),l=(-x-y)/(r||1);if(r>=7)z.pix(x,y,l>1?L:l>.2?M:l>-.8?'#75848b':D);else if(r>4.4)z.pix(x,y,l>.5?M:l>-.7?'#7b8a91':D)}
  // vier Niete auf den schrägen Stegen, darunter ihr Schatten
  for(const [x,y] of [[-5,-5],[5,-5],[-5,5],[5,5]]){z.pix(x,y,N);z.pix(x+1,y+1,T)}
  // tiefer Buckel mit Spitzknopf
  z.kreis(1,1,4,T);z.kreis(0,0,4,D);z.kreis(0,0,3,M);z.kreis(-1,-1,2,L);z.pix(-2,-2,K);z.pix(-1,-2,K);z.pix(-2,-1,K);z.rect(0,0,2,2,D);z.pix(0,0,N)},
 hinten(z,q){const D='#46535a',M='#6d7b82',L='#97a5ab';
  z.rect(-11,-11,23,23,M);for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const r=Math.hypot(x,y),l=(-x-y)/(r||1);if(r>=7)z.pix(x,y,l>.9?L:l>-.6?M:D)}
  // hohler Buckel, davor quer das Griffholz mit zwei Eisenlaschen
  z.kreis(0,0,4,D);z.kreis(0,0,3,'#242c30');z.rect(-8,-1,17,3,'#3f2a1a');z.rect(-8,-1,17,2,'#8f6236');z.line(-6,-1,6,-1,'#c08f55');for(const x of [-8,7]){z.rect(x,-2,2,5,D);z.pix(x,-1,L)}}
});
