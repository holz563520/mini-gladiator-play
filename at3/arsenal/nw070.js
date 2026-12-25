// NW070 Katana (Langschwert 3). Vorbild: Schwert der Samurai, Edo-Zeit, Klinge über 60 cm: schlank, in einem Zug gebogen, Schneide außen am Bogen, gewellte Härtelinie, Gratlinie, schräg geschnittener Ort; Messingzwinge, kleines rundes Stichblatt aus Eisen (halb von der Seite gesehen), langer Griff für zwei Hände aus weißer Rochenhaut mit schwarzer Rautenwicklung.
AT3ARSENALBILD.neu('nw070',{
 satz:'Folded a thousand times, explained even more often.',
 spitze:50,
 flaechen:[[16,-1,34,10]],
 male(z,q){const R='#1a1d21',M='#7f8f97',L='#aebcc2',h1='#e3ebed',h2='#b4c2c7',H='#f6fafa',D='#5d6c74',G='#d2a748',g='#8a6526',B='#2b2c35',b='#4d505f',W='#efe7d4',w='#b9ad95',E='#454a50',e='#757d84';
  // Rücken der Klinge: ein einziger Bogen, die Spitze liegt auf der Achse
  const s=x=>Math.round(x<30?2.8-3.2*((x-30)/19)**2:2.8-2.8*((x-30)/19)**2),u=x=>x<45?s(x)+4:Math.min(s(45)+4,s(45)+4-Math.round((x-45)*1.15));
  for(let x=11;x<=48;x++)z.rect(x,s(x)-(x>47?0:1),1,Math.max(2,u(x)-s(x)+(x>47?1:2)),R);z.pix(49,0,R);
  for(let x=12;x<=48;x++){const a=s(x),o=Math.max(a,u(x)-1);for(let y=a;y<=o;y++){const k=y-a;z.pix(x,y,y===o?H:k===0?L:k===1?D:M)}
   // gewellte Härtelinie: die Schneide ist mal eine, mal zwei Reihen hell
   if(x>14&&x<44)z.pix(x,o-1,x%6<2?h1:x%6===2||x%6===5?h2:'#6f8089')}
  // Querkante vor dem Ort
  z.pix(44,s(44)+1,L);z.pix(44,s(44)+2,L);z.pix(45,s(45)+1,M);z.pix(46,s(46)+1,M);
  z.pix(48,0,H);
  // Griff: folgt dem Bogen nach hinten hoch
  const h=x=>Math.round(.15*x);
  for(let x=-19;x<=8;x++)z.rect(x,h(x)-2,1,5,R);
  for(let x=-17;x<=5;x++){const c=h(x);z.pix(x,c-1,b);z.pix(x,c,B);z.pix(x,c+1,B)}
  // Rochenhaut schaut als Rauten durch die Wicklung
  for(let x=-15;x<=4;x+=5){const c=h(x);z.rect(x-1,c,3,1,W);z.pix(x,c-1,W);z.pix(x,c+1,w)}
  z.rect(-8,h(-8),2,1,G);z.pix(-8,h(-8)+1,g);
  // Endkappe und Zwinge
  z.rect(-18,h(-18)-1,2,3,E);z.pix(-18,h(-18)-1,e);z.pix(-17,h(-17)-1,e);z.rect(6,h(6)-1,2,3,G);z.pix(6,h(6)+1,g);z.pix(7,h(7)+1,g);
  // Stichblatt aus Eisen, halb gedreht
  z.poly([[8,-5],[11,-5],[12,-3],[12,6],[11,8],[8,8],[7,6],[7,-3]],R);z.poly([[8,-3],[9,-4],[11,-4],[11,7],[9,7],[8,6]],E);z.line(8,-2,8,5,e);z.pix(9,-3,e);z.pix(10,-2,G);z.pix(10,5,G);
  // Messingzwinge an der Klinge
  z.rect(12,s(12),2,4,G);z.pix(12,s(12)+3,g);z.pix(13,s(13)+3,g);z.pix(12,s(12),'#f4dc94')}
});
