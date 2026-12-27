// NW153 Chinese Melon (Streitkolben 4). Vorbild: „goldene Melone“ (jingua) der chinesischen Palastgarde: vergoldete Melone auf rot gelacktem Stiel, es gab sie aufrecht und liegend; hier die liegende (wogua), quer zum Stiel, mit tiefen Rippen, oben der eingerollte Stängel mit Blatt, unten der Blütenansatz.
AT3ARSENALBILD.neu('nw153',{
 satz:'Knock on it to see if it is ripe. Then knock on him.',
 spitze:37,
 flaechen:[[17,-12,20,25]],
 male(z,q){const R='#24120e',W='#b3261f',V='#e2573f',X='#74140f',G='#dba23a',C='#ffe796',c='#f3c559',S='#a16f22',s='#6b4515',J='#2f7a5c',j='#7cc79a',K='#174a38';
  // Stiel: roter Lack in Schichten, Goldhülsen, hinten eine Kappe mit grünem Stein
  z.rect(-12,-2,31,5,R);z.rect(-11,-1,29,3,W);z.line(-11,-1,17,-1,V);z.line(-11,1,17,1,X);z.pix(8,-1,'#ffb09a');z.pix(9,-1,'#ffb09a');
  for(const x of[-9,3,12]){z.rect(x-1,-2,4,5,R);z.rect(x,-2,2,5,G);z.pix(x,-2,C);z.pix(x+1,-2,c);z.rect(x,2,2,1,s)}
  z.poly([[-17,-1],[-15,-3],[-12,-3],[-11,-2],[-11,3],[-12,4],[-15,4],[-17,2]],R);z.rect(-15,-2,3,5,G);z.line(-15,-2,-13,-2,C);z.line(-15,2,-13,2,S);z.rect(-16,-1,1,3,J);z.pix(-16,-1,j);
  // Griffwicklung: gelbe Seidenschnur
  for(let x=-6;x<2;x+=2){z.line(x,1,x+1,-1,c);z.pix(x+1,1,S)}
  // Melone, Achse quer zum Stiel: w = halbe Breite je Zeile, die Rippen laufen von Pol zu Pol
  const X0=27,w=y=>{const t=Math.abs(y)/11;return t>1?-1:8.7*Math.pow(1-t*t*t,.62)},da=(x,y)=>Math.abs(x-X0)<=w(y)+.2;
  for(let y=-12;y<=12;y++)for(let x=16;x<39;x++)if(!da(x,y)&&(da(x+1,y)||da(x-1,y)||da(x,y+1)||da(x,y-1)))z.pix(Math.min(x,36),y,R);
  for(let y=-11;y<=11;y++)for(let x=17;x<38;x++)if(da(x,y)){const u=Math.max(-1,Math.min(1,(x-X0)/(w(y)+.6))),a=Math.asin(u)/Math.PI*5+2.5,f=a-Math.floor(a),l=.62-u*.5-y*.045;
   z.pix(x,y,f<.2&&Math.abs(y)<11?(l>.7?S:s):f<.45?(l>.75?C:l>.35?c:G):f<.75?(l>.8?c:l>.3?G:S):l>.6?G:l>.2?S:s)}
  // Glanzlichter auf zwei Rippen
  z.line(21,-5,21,-2,'#fff8da');z.pix(22,-7,'#fff8da');z.line(26,-7,26,-4,'#fff8da');
  // oben: eingerollter Stängel und Blatt aus grünem Email
  z.poly([[24,-13],[29,-13],[31,-10],[22,-10]],R);z.line(24,-11,29,-11,S);z.line(25,-12,28,-12,c);
  z.rect(25,-16,4,4,R);z.rect(24,-18,5,3,R);z.rect(22,-17,3,3,R);z.line(27,-12,27,-15,G);z.line(26,-12,26,-15,C);z.line(24,-17,26,-17,C);z.pix(27,-16,G);z.pix(26,-16,C);z.pix(23,-16,G);
  z.poly([[28,-13],[31,-16],[35,-16],[36,-14],[34,-11],[30,-11]],R);z.poly([[29,-13],[31,-15],[34,-15],[35,-14],[33,-12],[30,-12]],J);z.line(30,-13,34,-14,j);z.pix(33,-12,K);z.pix(31,-12,K);
  // unten: Blütenansatz
  z.poly([[24,10],[31,10],[30,13],[25,13]],R);z.line(25,11,29,11,G);z.pix(26,12,S);z.pix(28,12,S);
  // Hülse, mit der die Melone auf dem Stiel sitzt: Wolkenrand
  z.rect(14,-4,5,9,R);z.rect(15,-3,3,7,G);z.line(15,-3,17,-3,C);z.line(15,3,17,3,s);z.pix(16,-1,s);z.pix(16,1,s);z.pix(17,0,C)}
});
