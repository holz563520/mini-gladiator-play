// NW056 Shotel (Gladius 5+). Vorbild: Schotel, Sichelschwert aus Äthiopien, 18. und 19. Jh.: schmale, zweischneidige Klinge fast als Halbkreis mit Mittelgrat, die Spitze zeigt zurück nach unten und greift um den Schildrand; einfacher Griff ohne Parier, hier aus Büffelhorn mit Silberdraht, roter Lederwicklung und kleiner Messingscheibe hinten.
// Regel 9: Der Bogen steht 15 Bildpunkte über der Achse, weil er das Vorbild ausmacht; die Klinge selbst ist nur 5 breit.
AT3ARSENALBILD.neu('nw056',{
 satz:'Knocks on the shield. Then comes in around the back.',
 spitze:42,
 flaechen:[[14,-16,28,18]],
 male(z,q){const R='#1b1d23',M='#a9b6be',L='#d3dee2',H='#fbffff',D='#5d6b76',K='#7c8b95',G='#e0ae48',C='#ffe7a0',T='#8a5c20',N='#33241f',V='#6d4d3b',X='#1d1412',O='#9c2f33',P='#cc5a50',S='#c9d1d4',U='#7f8a90';
  // Klinge: für jeden Bildpunkt Abstand zum Halbbogen; außen Schneide hell, innen Schneide, dazwischen der Grat
  const B=[];for(let i=0;i<=120;i++){const t=i/120,a=Math.PI*(1-t);B.push([25+15.4*Math.cos(a),.6+2.8*t-14*Math.sin(a),t])}
  for(let y=-17;y<=5;y++)for(let x=7;x<=43;x++){let b=1e9,j=0;for(let i=0;i<=120;i++){const u=(x-B[i][0])**2+(y-B[i][1])**2;if(u<b){b=u;j=i}}
   const t=B[j][2],w=t<.72?2.1:2.1*(1-(t-.72)/.28*.85);b=Math.sqrt(b);if(b>w+1)continue;if(j===120&&b>1.2)continue;
   const aussen=Math.hypot((x-25)/15.4,(y-.6-2.8*t)/14)>1;
   z.pix(x,y,b>w?R:b>w-.95?(aussen?H:t>.5?L:K):b<.55?D:aussen?L:M)}
  // vergoldete Gravur: Punkte und Striche auf dem Grat der unteren Hälfte
  for(const i of[16,22,28,34,40]){const p=B[i];z.pix(p[0],p[1],i%12===4?C:G)}
  // kleine Scharte außen, vom letzten Schildrand
  z.pix(20,-15,R);z.pix(20,-14,K);
  // Angel und Klingenwurzel in einer Silberhülse, schmal, keine Parier
  z.poly([[5,-3],[11,-3],[13,-4],[13,3],[11,3],[5,3]],R);z.rect(6,-2,6,4,S);z.line(6,-2,11,-2,H);z.line(6,1,11,1,U);z.line(8,-2,8,1,G);z.pix(8,-2,C);z.line(10,-2,10,1,U);
  // Griff: Horn, in der Mitte rotes Leder mit Silberdraht
  z.poly([[-13,-3],[-9,-3],[-6,-2],[6,-2],[6,3],[-6,3],[-9,4],[-13,4]],R);z.rect(-8,-1,14,3,N);z.line(-8,-1,5,-1,V);z.line(-8,1,5,1,X);
  z.rect(-5,-1,9,3,O);z.line(-5,-1,3,-1,P);for(let x=-5;x<4;x+=3)z.line(x,1,x+1,-1,S);
  z.rect(-12,-2,4,5,N);z.line(-12,-2,-9,-2,V);z.line(-12,2,-9,2,X);z.line(-10,-2,-10,2,S);
  // Messingscheibe
  z.rect(-15,-4,3,9,R);z.rect(-14,-3,2,7,G);z.line(-14,-3,-14,1,C);z.line(-13,2,-13,3,T);z.rect(-17,-1,2,3,R);z.pix(-16,0,G)}
});
