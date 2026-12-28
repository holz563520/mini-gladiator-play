// NS035 Horned Rim (Kleiner Rundschild 5). Vorbild: eiserne Faustschilde des 15.–16. Jh. mit Dornen am Buckel oder am Rand, mit denen man auch zustieß; die sechs gebogenen Hörner sind für das Spiel zugespitzt. Gebläuter Stahl, Goldzwingen, blanke Hörner, alle in dieselbe Richtung gebogen: als Schatten eine Kreissäge. An einem Horn klebt noch das Blut des letzten Gegners.
{
 // Horn unter dem Punkt: [Nummer, 0 Fuß … 1 Spitze, −1 … 1 quer] oder null
 const horn=(x,y)=>{const r=Math.hypot(x,y);if(r<7.5||r>14.6)return null;const t=(r-7.5)/7.1,w=Math.atan2(y,x);
  for(let i=0;i<6;i++){let d=w-(-Math.PI/2+i*Math.PI/3-.14+.42*t*t);d=Math.atan2(Math.sin(d),Math.cos(d))*r;const b=2.1*(1-t)+1;if(Math.abs(d)<=b)return[i,t,d/b]}return null};
 AT3ARSENALBILD.neu('ns035',{
 satz:'Six horns. The bull wants them back.',
 umriss:(x,y)=>Math.hypot(x,y)<=8.8||!!horn(x,y),
 vorn(z,q){const f=z.farben,G='#d9a944',g='#ffe594',K='#7d5520',B='#3d5669',b='#58788c',N='#273947',L='#8fb0c0',H='#f4faf7',M='#aebdc1',S='#6f8288';
  for(let y=-18;y<=18;y++)for(let x=-18;x<=18;x++){const r=Math.hypot(x,y),l=-x-y,h=horn(x,y);
   // Hörner: blanker Stahl, eine Seite im Licht, goldene Zwinge am Fuß
   if(r>8.8){if(h)z.pix(x,y,h[1]<.3?(l>0?g:G):h[2]<-.15?H:h[2]<.4?M:S);continue}
   z.pix(x,y,r>7.3?(l>7?H:l>1?L:l>-6?b:B)             // Randwulst
    :r>6.3?N                                          // Kehle
    :r>5.2?(l>3?g:l>-4?G:K)                           // Goldreif
    :r>3.3?(l>3?L:l>-1?b:l>-5?B:N)                    // gebläutes Feld
    :r>2.4?K:l>1?g:G)}
  // Buckel mit kurzem Dorn
  z.pix(-1,-1,H);z.pix(0,-1,g);z.pix(0,0,H);z.pix(1,1,K);
  // Goldnieten auf dem Randwulst zwischen den Hörnern
  for(let i=0;i<6;i++){const w=-Math.PI/2+.36+i*Math.PI/3;z.pix(Math.round(7.6*Math.cos(w)),Math.round(7.6*Math.sin(w)),g)}
  // Hiebspur quer über den Reif
  z.line(3,3,5,5,N);z.pix(2,3,L);
  // Blut am Horn unten links
  for(const [x,y,c] of [[-11,6,'#a5352b'],[-10,6,'#b9483c'],[-10,5,'#8a2f28'],[-12,5,'#8a2f28']])if(horn(x,y))z.pix(x,y,c)},
 hinten(z,q){const f=z.farben,D='#2e2018',S='#6f8288',M='#aebdc1',H='#e9f1ee',N='#33434d',G='#c4953a',T='#6d3f27',t='#8f5836',u='#4c2a1a';
  for(let y=-18;y<=18;y++)for(let x=-18;x<=18;x++){const r=Math.hypot(x,y),l=-x-y,h=horn(-x,y);
   if(r>8.8){if(h)z.pix(x,y,h[1]<.3?G:h[2]>.1?H:h[2]>-.5?M:S);continue}
   // Stahlrand, darin Lederfutter mit Naht
   z.pix(x,y,r>7.6?(l>0?S:N):r>6.8?D:r>5.8&&(x+y+40)%2===0?'#d8b27c':l>4?t:l>-5?T:u)}
  // Vernietete Hornfüße
  for(let i=0;i<6;i++){const w=-Math.PI/2+.1+i*Math.PI/3;z.pix(-Math.round(8*Math.cos(w)),Math.round(8*Math.sin(w)),H)}
  // Handpolster, quer der Griff aus Eisen mit Lederwicklung
  z.rect(-4,-4,9,9,D);z.rect(-3,-3,7,7,'#a9794a');z.rect(-3,-3,7,1,'#c99a62');z.rect(-6,-1,13,3,D);z.rect(-6,-1,13,2,f.leder);for(const x of [-3,-1,1,3])z.pix(x,0,'#c99a62');z.rect(-6,-1,2,3,S);z.rect(5,-1,2,3,S);z.pix(-6,-1,H);z.pix(5,-1,H)}
 })
}
