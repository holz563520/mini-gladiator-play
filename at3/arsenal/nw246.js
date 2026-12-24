// NW246 Rhomphaia (Zweihänder 2). Vorbild: thrakische Hiebwaffe, 4. Jh. v. Chr. bis Römerzeit, Funde aus den Rhodopen: schmale, fast gerade Klinge mit dickem Rücken, nur an der Unterseite scharf und dort leicht hohl; keine Parierstange; die Angel ist so lang, dass der Griff fast die Länge der Klinge hat (Klinge 60–80 cm, Angel rund 50 cm), Holzschalen mit Eisenringen gebunden.
AT3ARSENALBILD.neu('nw246',{
 satz:'Half blade, half handle, no apology.',
 spitze:57,
 flaechen:[[18,-5,39,8]],
 male(z,q){const R='#1c2125',M='#93a0a6',H='#f2f8f6',S='#616e75',D='#434d54',L='#c2cdd1',O='#23160f',W='#8a5a33',V='#c08e56',X='#573419',E='#6b767c',F='#aab5b8',N='#3a4349',Q='#7c4a2a';
  // Griff: zwei Holzschalen über der langen Angel, hinten eine schmale Eisenkappe
  z.rect(-20,-2,32,5,O);z.rect(-20,-1,32,3,W);z.line(-19,-1,11,-1,V);z.line(-19,1,11,1,X);
  z.line(-3,0,2,0,Q);z.line(7,0,10,0,Q);z.pix(-5,0,X);z.pix(4,0,X);
  // hinten Lederband für die zweite Hand
  z.rect(-18,-1,10,3,Q);for(let x=-18;x<-8;x+=3){z.line(x,1,x+1,-1,O);z.pix(x+2,-1,V)}
  // Eisenkappe und zwei Ringe um die Holzschalen
  z.poly([[-22,-2],[-21,-3],[-18,-3],[-18,4],[-21,4],[-22,3]],R);z.rect(-21,-2,2,5,E);z.line(-21,-2,-20,-2,F);z.line(-21,-1,-21,1,F);z.pix(-20,2,N);
  for(const x of [-8,6]){z.rect(x-1,-3,4,7,R);z.rect(x,-2,2,5,E);z.line(x,-2,x,2,F);z.pix(x+1,2,N)}
  // Klinge: Rücken dick und kaum gebogen, Schneide unten leicht hohl, Spitze auf der Achse
  const oben=x=>x<24?-2:x<46?-3:x<52?-2:x<55?-1:0,unten=x=>x<27?1:0;
  for(let x=15;x<56;x++){const a=oben(x),b=unten(x);z.rect(x,a-1,1,b-a+3,R)}
  for(let x=15;x<57;x++){const a=oben(x),b=unten(x);for(let y=a;y<=b;y++)z.pix(x,y,y===b?H:y===a?S:y===a+1?L:M)}
  z.line(24,-2,45,-2,L);z.line(16,-1,23,-1,L);z.line(26,-1,44,-1,M);z.pix(46,-1,L);z.pix(47,-1,L)
  // Zwinge am Übergang
  z.rect(11,-4,5,9,R);z.rect(12,-3,3,7,E);z.line(12,-3,12,3,F);z.line(14,-3,14,3,N);z.pix(13,0,R)}
});
