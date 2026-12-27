// NW002 Flint Widowmaker (Dolch 0+). Vorbild: Fischschwanzdolch vom Typ Hindsgavl (Insel Fænø, um 1900 bis 1800 v. Chr., Nationalmuseum Kopenhagen, 29,5 cm): ganz aus einem Stück Feuerstein, blattförmige, hauchdünne Klinge mit schrägen Muschelschlägen, schmaler dicker Griff mit gezackter Naht, hinten auseinanderlaufend wie ein Fischschwanz.
AT3ARSENALBILD.neu('nw002',{
 satz:'Breaks off inside. That is the good part.',
 spitze:28,
 flaechen:[[3,-4,25,9]],
 male(z,q){const R='#1e2022',D='#4a4e50',d='#646a6c',M='#83898a',L='#a9afad',H='#d3d8d2',K='#f3f5ec',B='#8f7a5e',b='#b39c78',V='#5b2a24';
  // halbe Dicke je Spalte samt Rand: Fischschwanz, Griff, Blatt, Spitze
  const P=[5,5,4,4,3,3,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,4,4,3,4,4,4,3,4,4,4,3,4,4,3,3,3,2,3,2,2,2,1,1,1,0],x0=-18;
  const h=x=>P[x-x0];
  P.forEach((t,i)=>{const x=x0+i;z.rect(x,-t,1,2*t+1,i>43?H:R);
   for(let y=1-t;y<t;y++){const klinge=x>1,o=y<0,s=((o?x+y*2:x-y*2)+60)%6;  // Muschelschläge: schräg, oben und unten zur Mitte hin
    z.pix(x,y,o?(s===0?d:s===1&&klinge?H:L):y===0?(klinge?L:M):(s===0?D:klinge?M:d))}});
  // Ende des Schwanzes eingezogen
  z.loch(-18,-2,1,5);z.loch(-17,-1,1,3);z.rect(-17,-2,1,1,R);z.rect(-17,2,1,1,R);z.rect(-16,-1,1,3,R);
  // Rest der Kreiderinde am Schwanz: so kam der Stein aus der Erde
  z.pix(-17,-4,b);z.pix(-16,-4,b);z.pix(-16,-3,B);z.pix(-15,-3,b);z.pix(-17,4,B);z.pix(-16,4,B);
  // gezackte Naht über den ganzen Griff, Stich für Stich gedrückt
  for(let x=-14;x<1;x++)z.pix(x,0,x&1?H:D);
  // Grat der Klinge, zur Spitze hin durchscheinend dünn
  for(let x=2;x<22;x++)z.pix(x,0,H);z.line(22,0,27,0,K);
  // scharfer Rand: in jeder Kerbe zwischen zwei Muscheln blitzt die Schneide
  for(let x=4;x<25;x++)if(h(x)<h(x-1)||h(x)<h(x+1))z.pix(x,1-h(x),K)
  // ein alter Bruch an der Schneide, darin etwas, das kein Rost sein kann
  z.pix(11,2,V);z.pix(12,2,V);z.pix(12,1,V)}
});
