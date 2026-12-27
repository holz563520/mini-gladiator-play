// NW248 Odachi (Zweihänder 2+). Vorbild: Ōdachi oder Nodachi, Japan, 14. Jh.: riesiges Feldschwert, länger als der Mann, dem man es trug; durchgehend gebogene, einschneidige Klinge mit heller Härtelinie und kurzer schräger Spitze, kleines rundes Stichblatt, sehr langer Griff aus Rochenhaut mit gekreuztem Band.
AT3ARSENALBILD.neu('nw248',{
 satz:'Too long to draw alone. Hold still, he is asking a friend.',
 spitze:59,
 flaechen:[[12,-1,47,11]],
 male(z,q){const R='#1a1d22',M='#98a6ad',L='#c3ced2',H='#f6faf8',D='#59666f',K='#778690',B='#c0923f',G='#f3d383',S='#76521d',N='#23344f',NH='#4d6d97',W='#e4d9c2';
  // Mittellinie: der Griff steigt sacht an, die Klinge folgt einem Bogen, die Spitze endet wieder auf der Achse
  const y0=x=>x<9?Math.round(x*.2):x>=57?0:Math.round(1.8+4.9*Math.sin(Math.PI*Math.pow((x-9)/50,.86))-1.8*(x-9)/50);
  // Klinge: Rücken dunkel, Fläche, Härtelinie in Wellen, helle Schneide unten; vorn schräg abgesetzt
  const o=x=>x<54?-1:0,u=x=>x<51?2:x<56?1:0;
  for(let x=9;x<59;x++){const y=y0(x);z.rect(x,y+o(x)-1,1,u(x)-o(x)+3-(x>56?1:0),R)}
  for(let x=9;x<58;x++){const y=y0(x),a=o(x),b=u(x);for(let i=a;i<=b;i++)z.pix(x,y+i,i===b?H:i===a?(x>50?L:D):i===a+1?K:M);if(b-a>2)z.pix(x,y+b-1,x%6<2?H:x%6<4?L:M)}
  // Spitze: kurze Querlinie, dahinter alles blank
  z.line(51,y0(51)-1,52,y0(52)+1,D);z.pix(58,0,H);
  // Kehle am Rücken, nur in der hinteren Hälfte
  for(let x=14;x<34;x++)z.pix(x,y0(x),x<16||x>31?K:'#4d5a62');
  // Griff: helle Rochenhaut, darüber das Band in Rauten
  for(let x=-16;x<8;x++){const y=y0(x);z.rect(x,y-2,1,5,R);for(let i=-1;i<2;i++){const k=((x+20)%6+6)%6;const frei=i===0?(k===2||k===3||k===4):k===3;z.pix(x,y+i,frei?W:i<0?NH:N)}}
  z.pix(-6,y0(-6),B);z.pix(-5,y0(-5),G);z.pix(2,y0(2),B);z.pix(3,y0(3),G);
  // Kappe hinten, Zwinge vorn
  z.rect(-19,-6,4,6,R);z.rect(-18,-5,2,4,B);z.line(-18,-5,-17,-5,G);z.pix(-18,-2,S);
  // Stichblatt: rund, dünn, dahinter der Messingkeil an der Klinge
  z.rect(11,-1,3,6,R);z.rect(11,0,2,4,B);z.line(11,0,12,0,G);
  z.poly([[8,-5],[10,-5],[11,-3],[11,6],[10,8],[8,8],[7,6],[7,-3]],R);z.rect(8,-4,2,11,'#4b4038');z.line(8,-4,8,6,B);z.pix(8,-3,G);z.pix(8,-2,G);z.pix(9,5,S)}
});
