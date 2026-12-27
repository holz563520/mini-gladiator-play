// NW096 Mammen Axe (Axt 5+). Vorbild: Prunkaxt aus dem Kammergrab von Mammen, Jütland, 970/971 (Nationalmuseum Kopenhagen): Eisen, über und über mit Silberdraht eingelegt, auf der einen Seite ein Wesen, dessen Leib und Glieder in Ranken auslaufen, am Nacken eine Fratze; langer schmaler Kopf, der erst an der Schneide auseinandergeht.
AT3ARSENALBILD.neu('nw096',{
 satz:'Too beautiful for war. The dead agree it was a waste.',
 spitze:32,
 flaechen:[[12,8,20,20]],
 male(z,q){const R='#0c0f13',E='#262c33',e='#39424b',D='#181c21',S='#dfe7ea',s='#98a6af',W='#ffffff',G='#e9bf55',g='#9c6f22',O='#1c100a',h='#6a3d22',V='#a56a38',L='#d09a5c',T='#23405a',t='#3f6d92';
  // Stiel: Esche, vorn mit silberner Kappe
  z.rect(-15,-2,45,5,O);z.rect(-14,-1,43,3,h);z.line(-14,-1,27,-1,V);z.line(-13,1,27,1,'#472614');z.line(5,0,10,0,V);z.line(13,0,15,0,L);
  z.rect(27,-2,4,5,R);z.rect(28,-1,2,3,s);z.line(28,-1,29,-1,W);
  // Griff: blaues Leder zwischen goldenen Ringen, Silberdraht darüber
  z.rect(-9,-2,11,5,O);z.rect(-8,-1,9,3,T);z.line(-8,-1,0,-1,t);for(let x=-7;x<1;x+=2){z.pix(x,0,S);z.pix(x+1,1,s)}z.rect(-10,-2,2,5,G);z.line(-10,2,-9,2,g);z.rect(1,-2,2,5,G);z.line(1,2,2,2,g);
  z.poly([[-19,-1],[-17,-3],[-14,-3],[-14,3],[-17,3],[-19,1]],O);z.rect(-17,-2,2,5,G);z.pix(-18,0,G);z.line(-17,2,-16,2,g);z.pix(-17,-2,'#fff0b8');
  // Kopf: Nacken, Auge, langer schmaler Hals, Blatt schwingt zu beiden Seiten aus
  z.poly([[18,-7],[26,-7],[27,-5],[27,4],[26,9],[27,14],[29,18],[32,22],[32,24],[28,26],[22,27],[16,26],[12,24],[12,22],[15,18],[17,14],[18,9],[17,4],[17,-5]],R);
  z.poly([[19,-6],[25,-6],[26,-4],[26,4],[25,9],[26,14],[28,18],[31,22],[27,25],[22,26],[17,25],[13,22],[16,18],[18,14],[19,9],[18,4],[18,-4]],E);
  z.line(18,-4,18,3,e);z.line(19,6,18,13,e);z.line(17,15,14,20,e);z.line(25,-4,25,8,D);
  // zwei Silberbänder fassen das Auge ein, darin die Fratze: goldene Augen, gedrehter Bart
  z.line(19,-6,24,-6,S);z.line(18,4,25,4,S);z.pix(20,-3,G);z.pix(23,-3,G);z.line(21,-1,22,-1,s);z.line(21,1,22,1,S);z.line(20,2,20,3,s);z.line(23,2,23,3,s);
  // Rankenwesen: ein Leib als große Schleife, zwei Ranken laufen seitlich in Haken aus, dazwischen bleibt das Eisen schwarz
  for(const[x,y]of[[20,6],[21,6],[22,7],[23,8],[23,9],[22,10],[21,11],[20,12],[20,13],[20,14],[21,15],[22,16],[23,16],[24,17],[25,18],[25,19],[25,20],[24,21],[23,22],[22,22],[21,21],[21,20]])z.pix(x,y,S);
  z.pix(22,19,G);z.pix(23,19,G);
  for(const[x,y]of[[19,15],[18,16],[17,18],[16,19],[16,20],[17,21],[18,20],[26,17],[27,19],[28,20],[28,21],[27,22]])z.pix(x,y,s);
  // Schneide: blanker Stahl ohne Silber
  z.line(13,23,17,25,W);z.line(17,25,22,26,W);z.line(22,26,27,25,W);z.line(27,25,31,23,W)}
});
