// NW004 Parazonium (Dolch 1). Vorbilder aus Museen: Kurzschwert mit langer dreieckiger Eisenklinge und Bronzegriff mit Tierkopf (British Museum 1849,0518.32), Adlerkopf-Griff aus Kupferlegierung, 4. Jh. (Metropolitan Museum 63.185.2), Virtus mit Parazonium auf Sesterzen (OCRE, Hadrian 654). Frei gezeichnet, kein Bild übernommen: Klinge schnurgerade zur Spitze, Parierstange als flaches S, Griff aus geriffeltem Bein, Knauf als Adlerkopf aus Bronze.
AT3ARSENALBILD.neu('nw004',{
 satz:'Worn by officers to point at people who then do the dying.',
 spitze:30,
 flaechen:[[9,-4,21,9]],
 male(z,q){const R='#24211f',M='#98a5a8',L='#bcc8c9',H='#eaf1ef',D='#5d6a6e',B='#a8743a',G='#e0b26a',T='#66431f',E='#dccca4',e='#a8946a',W='#f3e8c8';
  // Klinge: Dreieck, breit am Heft, ohne Bauch und ohne Taille
  z.poly([[8,-4],[11,-4],[30,0],[30,1],[11,5],[8,5]],R);
  for(let x=9;x<30;x++){const h=x<12?3:Math.max(0,Math.round(3*(29.5-x)/17));for(let y=-h;y<=h;y++)z.pix(x,y,y===-h?H:y===h&&h?D:y<0?L:M)}
  // Mittelgrat mit Schatten
  z.line(9,0,28,0,H);z.line(9,1,20,1,D);z.pix(29,0,H);
  // Griff: Bein, geriffelt
  z.rect(-8,-2,14,5,R);z.rect(-8,-1,14,3,E);z.line(-8,-1,5,-1,W);z.line(-8,1,5,1,e);for(let x=-5;x<5;x+=3)z.line(x,-1,x,1,e);
  // Parierstange als S: oben zur Klinge, unten zur Hand gerollt
  z.poly([[5,-3],[6,-6],[8,-7],[11,-7],[12,-6],[12,-4],[10,-4],[9,-3],[9,4],[8,7],[6,8],[3,8],[2,7],[2,5],[4,5],[5,4]],R);
  z.rect(6,-4,2,9,B);z.rect(7,-5,2,1,B);z.rect(8,-6,3,1,G);z.pix(10,-5,B);z.rect(5,5,2,1,B);z.rect(3,7,3,1,T);z.rect(5,6,2,1,B);z.pix(3,6,B);z.line(6,-4,6,4,G);z.line(7,-5,8,-5,G);z.pix(7,0,T);
  // Adlerkopf: flacher Scheitel, Nackenfedern zur Hand, Schnabel nach unten gekrümmt
  const F={r:R,B,G,T,w:'#fff3cc',Y:'#f0c878'};[
   '..rrrrr..',
   '.rYYYYGr.',
   'rYGGGGGBr',
   'rGwrGGBGr',
   'rYYGGBGBr',
   'rYrrGGBTr',
   'rGr.rrrr.',
   'rBr......',
   '.r.......'].forEach((t,j)=>[...t].forEach((k,i)=>{if(F[k])z.pix(i-16,j-4,F[k])}))}
});
