// NW328 Egyptian Angular (Bogen 2+). Vorbild: Kompositbögen aus dem Grab Tutanchamuns (Carter 48.f bis 48.k, Kairo JE 61545, 61525), 18. Dynastie: aus Holz, Horn und Sehne verleimt, zwei gerade Arme, die in der Mitte einen Winkel bilden (bespannt ein flaches Dreieck), ganz mit farbiger Rinde beklebt, dazwischen Bänder mit Zickzack.
AT3ARSENALBILD.neu('nw328',{
 satz:'Bent once, in the middle, like its last owner.',
 spitze:14,
 flaechen:[[-1,-20,14,17],[-1,4,14,17]],
 male(z,q){const R='#1a120d',G='#d9a548',N='#f8dd94',B='#6b3f20',V='#a56a35',D='#45281a',E='#2f7467',F='#6cbfa9',C='#a8372a',W='#efe2bd',L='#5a2f1e';
  // Mitte des Arms je Zeile: schnurgerade vom Winkel zur Kerbe, dahinter ein kurzes gerades Ende aus Horn
  const m=a=>Math.round(9-a*13/22),br=a=>a>20?1:a>14?3:4;
  const zeile=(y,c)=>{const a=Math.abs(y),w=br(a),x=m(a)-(w>2?1:0);z.rect(x-1,y,w+2,1,R);return[x,w]};
  for(let y=-26;y<=26;y++)zeile(y);
  for(let y=-25;y<=25;y++){const a=Math.abs(y),w=br(a),x=m(a)-(w>2?1:0);if(w===1){z.pix(x,y,a>23?W:D);continue}
   // braune Rinde mit hellem Rücken; drei Bänder: Gold, Türkis mit Zickzack, Gold
   const b=a>=6&&a<=9?a-6:a>=13&&a<=16?a-13:-1;
   for(let i=0;i<w;i++){let c=i===w-1?V:i===0?D:B;if(b===0||b===3)c=i===w-1?N:G;else if(b>0)c=(i+b)%2?E:F;z.pix(x+i,y,c)}
   if(a===19||a===20)for(let i=0;i<w;i++)z.pix(x+i,y,a===19?C:G)}
  // Griff im Winkel: rotes Leder zwischen Goldbändern, vorn die Ecke
  for(let y=-4;y<=4;y++){const a=Math.abs(y),x=m(a)-1;for(let i=0;i<4;i++)z.pix(x+i,y,a===4?(i===3?N:G):i===3?'#c8553d':a%2?C:L)}
  z.rect(12,-1,1,3,G);z.pix(12,-1,N);z.rect(13,-1,1,3,R);z.pix(12,-2,R);z.pix(12,2,R);
  // Kerbe mit Sehnenschlaufe
  z.pix(-5,-22,W);z.pix(-5,22,W)}
});
