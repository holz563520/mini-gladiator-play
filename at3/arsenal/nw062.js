// NW062 Half a Longsword (Langschwert 0+). Vorbild: abgebrochene Schwertklingen wurden im Mittelalter und später gekürzt und neu angeschliffen, etwa zu schottischen Dirks. Hier ein Langschwert mit langem Griff und Scheibenknauf: Die Hohlkehle läuft bis zur Bruchstelle und hört dort einfach auf, die Spitze ist schräg und schief neu geschliffen und blank, alles andere rostig, ein Arm der Parierstange fehlt.
AT3ARSENALBILD.neu('nw062',{
 satz:'The other half is still in the last owner.',
 spitze:46,
 flaechen:[[14,-5,32,11]],
 male(z,q){const O='#1f1512',B='#77756f',b='#524b46',L='#98968d',F='#c0beb2',D='#372a24',S='#a3b0b2',H='#f8fdfb',M='#d3dee0',E='#7b898d',r='#96502c',o='#bf7440',W='#6b4a30',V='#93693f',X='#3e2919',T='#b9a67c',t='#7f6f4e';
  // Scheibenknauf, eine Kante angeschlagen
  z.poly([[-18,-2],[-16,-4],[-12,-4],[-10,-2],[-10,3],[-12,5],[-16,5],[-18,3]],O);z.rect(-17,-2,6,5,B);z.rect(-16,-3,4,7,B);z.line(-16,-3,-13,-3,F);z.line(-17,-2,-17,0,L);z.rect(-15,-1,2,3,b);z.pix(-15,-1,D);z.line(-15,3,-13,3,b);z.pix(-12,-3,O);
  // langer Griff: Leder zur Hälfte weg, darunter Holz, vorn mit Lumpen geflickt
  z.rect(-10,-2,18,5,O);z.rect(-10,-1,17,3,W);z.line(-10,-1,6,-1,V);z.line(-10,1,6,1,X);z.line(-8,0,-4,0,X);for(let x=-2;x<7;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x+y+9)%4===0?X:y<0?T:t);z.pix(0,3,O);z.line(-1,3,-2,5,T);z.pix(-3,6,t);
  // Klinge: breit wie für die volle Länge, dann schräg gebrochen
  z.poly([[9,-4],[36,-4],[42,-2],[46,0],[46,1],[40,2],[30,5],[9,5]],O);
  z.poly([[10,-3],[35,-3],[45,0],[45,1],[39,1],[29,4],[10,4]],B);
  z.line(10,-3,34,-3,L);z.line(10,-2,33,-2,F);z.line(10,3,29,3,b);z.line(10,2,29,2,b);
  // Rost in großen Fladen, am schlimmsten an der Parierstange
  for(const [x,y,n] of [[10,-3,5],[10,-2,6],[10,-1,4],[10,1,4],[10,2,7],[10,3,6],[18,-3,3],[17,-2,5],[18,-1,3],[20,1,5],[19,2,7],[21,3,4],[25,-2,3],[26,-3,3]]){z.rect(x,y,n,1,r);z.pix(x+n-1,y,o)};
  // Hohlkehle hört an der Bruchstelle einfach auf
  z.rect(10,0,20,1,D);
  // neuer Schliff: blanker Stahl mit schiefer Grenze zum Rost
  for(let x=26;x<46;x++)for(let y=-3;y<4;y++){const oben=x<=35?-3:-3+(x-35)*.3,unten=x<=29?3:3-(x-29)*.2;if(y<Math.ceil(oben-.01)||y>Math.floor(unten+.4)||x<30-y*1.1+(y&1))continue;z.pix(x,y,y<=Math.ceil(oben-.01)?H:y<0?M:y>=Math.floor(unten)?E:S)}
  z.line(38,-1,44,0,H);z.pix(45,0,H);
  // Schleifspuren quer
  for(const x of [33,36,39])z.line(x,-1,x-1,1,E);
  // Narben: Scharten an beiden Schneiden, tiefer Rost
  for(const [x,y] of [[17,-4],[25,-4],[21,4]]){z.loch(x,y,2,1);z.rect(x,y+(y<0?1:-1),2,1,O)}
  for(const [x,y] of [[13,-2],[14,-2],[21,2],[12,2],[19,-2]])z.pix(x,y,D);
  // Parierstange: unten ganz, oben abgerissen
  z.rect(6,-5,5,15,O);z.rect(7,-4,3,13,B);z.line(7,-4,7,8,F);z.line(9,-3,9,8,b);z.pix(7,-5,O);z.pix(8,-5,B);z.pix(9,-6,O);z.pix(8,-6,O);z.rect(6,8,5,3,O);z.rect(7,8,3,2,L);z.pix(9,9,b);z.rect(7,2,2,3,r);z.pix(8,2,o);z.pix(8,-2,r);z.pix(9,-1,r);z.pix(-13,2,r);z.pix(-14,3,r);z.pix(-16,1,r)}
});
