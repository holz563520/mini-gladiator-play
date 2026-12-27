// NW148 Holy Water Sprinkler (Streitkolben 2+). Vorbild: „holy water sprinkler“, England, 16. Jh. (Bestand der Royal Armouries im Tower): langer, fassförmiger Kopf aus Holz auf einem Stiel, mit Eisenbändern beschlagen, dazwischen drei Reihen langer vierkantiger Dornen, vorn ein Stoßdorn. Der Kopf ist länger als bei anderen Kolben, an ihm erkennt man das Vorbild.
AT3ARSENALBILD.neu('nw148',{
 satz:'One shake and everybody in the front row is sorry.',
 spitze:37,
 flaechen:[[12,-10,25,21]],
 male(z,q){const R='#1d1713',W='#7a4c2b',V='#a87143',H='#d09a64',X='#4c2e1a',E='#5b666c',M='#93a0a5',L='#c9d3d4',N='#f3f8f6',S='#3a4348',B='#b98a40',G='#efcd7e';
  // Stiel: Esche, achtkantig; Griff mit Kordel, hinten eine Eisenkappe
  z.rect(-15,-2,29,5,R);z.rect(-14,-1,27,3,V);z.line(-14,-1,12,-1,H);z.line(-14,1,12,1,W);
  z.rect(-16,-3,4,7,R);z.rect(-15,-2,2,5,E);z.pix(-15,-2,L);z.pix(-14,-2,M);
  z.rect(-9,-1,13,3,'#4a3b2e');for(let x=-9;x<4;x+=2)z.line(x,1,x+1,-1,'#8f7a5c');
  // Schienen aus Eisen halten den Kopf am Stiel
  z.line(6,0,13,0,E);z.pix(7,0,L);z.pix(10,0,L);
  // Dornen oben und unten: fünf je Reihe, leicht nach außen gefächert, erst der Rand, dann das Eisen
  const O=[[15,13,8],[19,18,10],[23,23,10],[27,28,10],[31,33,8]];
  for(const s of [-1,1]){const o=s>0?1:0,Y=y=>y*s+o;
   for(const [b,t,h] of O){z.poly([[b-2,Y(4)],[t,Y(h)],[t+1,Y(h)],[b+3,Y(4)]],R);z.poly([[b-1,Y(4)],[t,Y(h-1)],[t+1,Y(h-1)],[b+2,Y(4)]],s<0?M:E);z.line(b,Y(5),t,Y(h-1),s<0?N:M)}}
  // Fass: in der Mitte dicker, Holz mit Maserung
  z.poly([[13,-4],[17,-5],[29,-5],[33,-4],[34,-2],[34,3],[33,5],[29,6],[17,6],[13,5],[12,3],[12,-2]],R);
  z.poly([[13,-3],[17,-4],[29,-4],[33,-3],[33,4],[29,5],[17,5],[13,4]],W);
  z.line(17,-4,28,-4,H);z.line(13,-3,32,-3,V);z.line(14,-2,31,-2,V);z.line(14,3,32,3,X);z.line(17,4,29,4,X);
  // vier Eisenbänder mit Niet
  for(const [x,a,b] of [[13,-3,4],[17,-4,5],[25,-4,5],[29,-4,5]]){z.rect(x,a,2,b-a,S);z.line(x,a,x,b-1,E);z.pix(x,a,L);z.pix(x,-2,M);z.pix(x+1,2,E)}
  // mittlere Reihe: Dornen, die auf den Betrachter zeigen, als vierkantige Köpfe mit Schatten
  for(const x of [15,21,27]){z.rect(x,-1,5,4,R);z.rect(x+1,-1,3,3,E);z.pix(x+1,-1,L);z.pix(x+2,-1,M);z.pix(x+1,0,M);z.pix(x+2,0,N);z.pix(x+3,1,S)}
  // Kappe und Stoßdorn
  z.poly([[31,-3],[33,-3],[37,0],[37,1],[33,4],[31,4]],R);z.rect(31,-2,2,5,B);z.pix(31,-2,G);z.pix(32,-2,G);z.poly([[33,-1],[34,-1],[36,0],[36,1],[34,2],[33,2]],M);z.line(33,-1,34,-1,N);z.line(34,0,35,0,N);z.pix(36,0,N)}
});
