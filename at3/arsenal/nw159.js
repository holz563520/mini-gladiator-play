// NW159 Treasury Mace (Streitkolben 6++). Vorbild: osmanische Prunkkolben aus Gold und Bergkristall mit Rubinen, 17. Jh. (Moskauer Kreml, um 1629, Gold, Holz, Bergkristall, Rubine; Detroit Institute of Arts 58.73), Zeichen des Rangs, nicht zum Zuschlagen.
// Die Zwiebelform mit Rubinspitze, die kleine zweite Kugel am Stiel und das Netz über dem Kristall sind frei zusammengestellt; durch den Kristall sieht man die goldene Seele des Stiels.
AT3ARSENALBILD.neu('nw159',{
 satz:'Worth three provinces. Swing it like it is only two.',
 spitze:37,
 flaechen:[[14,-11,23,23]],
 male(z,q){const R='#1c1a26',W='#ffffff',H='#e4fbff',L='#aee0ee',M='#74b4cf',D='#457f9f',S='#2b5573',G='#dca638',C='#fff0a8',c='#f4c95c',g='#93631c',r='#c4182c',p='#ff7d84',k='#6d0a1c',V='#1d5a4a',v='#4fa58a';
  // Stiel: Goldrohr, Griff aus grüner Jade mit Goldranken
  z.rect(-13,-2,30,5,R);z.rect(-12,-1,28,3,G);z.line(-12,-1,15,-1,C);z.line(-12,1,15,1,g);
  z.rect(-9,-1,12,3,V);z.line(-9,-1,2,-1,v);for(let x=-8;x<3;x+=4){z.pix(x,0,c);z.pix(x+1,-1,C);z.pix(x+1,1,G);z.pix(x+2,0,c)}
  z.rect(-11,-2,2,5,G);z.rect(3,-2,2,5,G);z.pix(-11,-2,C);z.pix(3,-2,C);z.pix(-10,0,r);z.pix(4,0,r);
  // Knauf: Kristalltropfen in Goldfassung
  z.poly([[-18,-1],[-16,-4],[-13,-4],[-12,-3],[-12,4],[-13,5],[-16,5],[-18,2]],R);z.rect(-16,-3,3,7,M);z.rect(-17,-1,1,3,L);z.line(-16,-3,-14,-3,H);z.pix(-15,-1,W);z.line(-15,3,-14,3,D);z.rect(-13,-3,1,7,G);z.pix(-13,-3,C);
  // kleine Kristallkugel am Stiel
  for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const e=x*x+y*y;if(e<19)z.pix(9+x,y,e>10?R:y===0?c:-x-y>2?W:-x-y>0?L:-x-y>-3?M:D)}z.line(9,-3,9,3,G);z.pix(9,-3,C);z.pix(9,0,r);
  // Zwiebel aus Bergkristall: halbe Dicke je Spalte, läuft in eine Spitze aus
  const h=x=>x<15||x>33?-1:x<23?3.4+6.4*Math.sin((x-15)/8*Math.PI/2):x<29?9.8*Math.cos((x-23)/6*1.02):Math.max(1.6,5.2-(x-29)*1.1),da=(x,y)=>Math.abs(y)<=h(x);
  for(let y=-11;y<=11;y++)for(let x=14;x<35;x++){if(!da(x,y)){if(da(x+1,y)||da(x-1,y)||da(x,y+1)||da(x,y-1))z.pix(x,y,R);continue}
   const u=y/(h(x)+.6),l=.5-u*.7-(x-23)*.02,F=Math.floor((u+1)*3.5);let f=l>.95?H:l>.6?L:l>.25?M:l>0?D:S;
   if(F%2&&l<.95)f=f===L?M:f===M?D:f;if(Math.abs(y)<=1)f=y<0?C:y?g:c;z.pix(x,y,f)}
  // Licht im Stein: zwei Glanzkanten oben, Widerschein unten
  z.line(18,-5,21,-8,W);z.line(19,-4,20,-5,W);z.pix(26,-6,W);z.line(20,7,25,7,L);z.pix(27,4,L);
  // Goldnetz: Längs- und Querdrähte über der Wölbung, Rubine auf den Knoten
  for(let x=17;x<31;x++)for(const t of[-.62,.62])z.pix(x,Math.round(h(x)*t),t<0?C:G);
  for(const x0 of[20,28])for(let y=-9;y<=9;y++)if(da(x0,y))z.pix(x0,y,y<-3?C:y<4?c:G);
  for(const[x,y]of[[24,-1],[20,-7],[20,6],[28,-6],[28,5]]){z.rect(x-1,y-1,4,4,R);z.rect(x-1,y,4,2,G);z.rect(x,y-1,2,4,G);z.rect(x,y,2,2,r);z.pix(x,y,p);z.pix(x+1,y+1,k)}
  // Goldkelch unten, Rubinspitze oben
  z.poly([[13,-5],[16,-6],[18,-3],[18,4],[16,7],[13,6]],R);z.poly([[14,-4],[16,-4],[17,-2],[17,3],[16,5],[14,5]],G);z.line(14,-4,15,-4,C);z.line(14,-2,14,1,c);z.pix(16,-1,C);z.pix(16,2,g);z.line(14,4,15,4,g);
  z.rect(31,-3,3,7,R);z.rect(32,-2,1,5,G);z.pix(32,-2,C);z.poly([[33,-3],[35,-3],[37,-1],[37,2],[35,4],[33,4]],R);z.rect(33,-2,2,5,r);z.rect(35,-1,1,3,r);z.pix(33,-2,p);z.pix(34,-1,'#ffd0d0');z.pix(34,2,k);z.pix(36,0,C)}
});
