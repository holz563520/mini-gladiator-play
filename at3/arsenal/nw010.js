// NW010 Khanjar (Dolch 3). Vorbilder aus Museen: Mogul-Dolche des 17. und 18. Jh. (V&A O452947, Royal Collection 11234, LACMA 6477): zweischneidige, doppelt gebogene Stahlklinge mit Mittelgrat, am Heft Gold eingelegt, Griff aus blassgrüner Jade als Pferdekopf mit Mähne und Rubinauge, unten kleine eingerollte Blätter statt einer Parierstange. Frei gezeichnet.
// Regel 9: Der Knauf ist 11 × 10, weil man erst an Ohren und Maul das Pferd erkennt; der Griff bleibt 5 dünn.
AT3ARSENALBILD.neu('nw010',{
 satz:'Never look a gift horse in the mouth. Look at the other end.',
 spitze:27,
 flaechen:[[8,-7,19,13]],
 male(z,q){const R='#16201f',M='#8fa0a6',L='#bccbcf',H='#f3fbfa',D='#51636b',J='#a9cfae',Y='#dcf2d8',j='#6f9c7c',m='#7a5a3a',G='#e0ab45',N='#ffe79a',g='#94641f',E='#d8283a';
  // Klinge: erst hinauf, dann hinunter, die Spitze wieder auf der Achse
  const S=[];for(let x=8;x<27;x++){const t=(x-8)/18.5,c=-2.3*Math.sin(2*Math.PI*Math.pow(t,.9))*(1-.3*t),h=Math.max(0,3.3*Math.pow(1-t,.85));S.push([x,Math.round(c-h),Math.round(c+h),Math.round(c)])}
  for(const[x,a,b]of S)if(x<26)z.rect(x,a-1,1,b-a+3,R);
  for(const[x,a,b,c]of S){if(x>25){z.pix(x,0,H);continue}for(let y=a;y<=b;y++)z.pix(x,y,y===a?H:y===b?D:y<c?L:M);if(b-a>2)z.pix(x,c,x%4===1?L:D)}
  // Goldranken am Fuß der Klinge
  z.pix(9,-2,G);z.pix(10,-1,N);z.pix(11,-2,G);z.pix(10,-3,g);z.pix(9,1,G);z.pix(10,0,g);z.pix(12,-3,G);z.pix(13,-2,g);z.pix(11,0,G);
  // Griff: Jade, in der Mitte etwas dicker, mit eingeschnittener Blüte
  z.rect(-6,-2,13,5,R);z.rect(-6,-1,13,3,J);z.line(-5,-1,5,-1,Y);z.line(-5,1,5,1,j);z.pix(-1,0,E);z.pix(-2,0,G);z.pix(0,0,G);z.pix(3,0,j);z.pix(-4,0,j);
  // eingerollte Blätter unten am Griff, Goldzwinge
  z.poly([[5,-3],[4,-5],[6,-6],[8,-5],[9,-3],[9,4],[8,6],[6,7],[4,6],[5,4]],R);z.rect(6,-3,2,7,J);z.rect(5,-5,2,1,Y);z.rect(6,-4,2,1,J);z.rect(6,4,2,1,j);z.rect(5,5,2,1,j);z.line(8,-3,8,3,G);z.pix(8,-3,N);z.pix(8,3,g);z.pix(6,-3,Y);
  // Pferdekopf: Ohren oben, Mähne im Nacken, Maul nach unten
  const F={r:R,J,Y,j,m,E,n:'#33473d'};[
   '.....rr.rr.',
   '....rYrrYr.',
   '...rYJJJJmr',
   '..rYJnEJJmj',
   '.rYJJJJJjmJ',
   'rYJJJjJJjmj',
   'rJJJjrjjrrr',
   'rnJjr.rr...',
   'rJJr.......',
   '.rr........'].forEach((t,y)=>[...t].forEach((k,i)=>{if(F[k])z.pix(i-16,y-4,F[k])}))}
});
