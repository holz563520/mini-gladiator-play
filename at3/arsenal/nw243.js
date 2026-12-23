// NW243 Claymore (Zweihänder 1). Vorbild: schottisches Zweihandschwert der Highlands, um 1500–1600: Parierarme schräg zur Klinge geneigt, an jedem Ende ein Vierpass aus vier Eisenringen, hoher Kragen mit Zunge auf der Klinge, langer Ledergriff, runder Hohlknauf.
AT3ARSENALBILD.neu('nw243',{
 satz:'Four rings on each side. None of them a proposal.',
 spitze:55,
 flaechen:[[14,-3,41,7]],
 male(z,q){const R='#1f272b',M='#9aa7ab',N='#b9c4c6',H='#eef4f2',D='#66747a',E='#6d777b',F='#a9b2b2',X='#434c50',L='#6e4428',V='#a06d40',K='#3a2316';
  // Klinge: breit am Heft, läuft gleichmäßig zu, flache Hohlkehle
  z.poly([[9,-3],[30,-3],[47,-2],[54,0],[55,0],[55,1],[54,1],[47,3],[30,4],[9,4]],R);
  z.poly([[9,-2],[30,-2],[47,-1],[53,0],[54,1],[47,2],[30,3],[9,3]],M);
  z.line(10,-2,30,-2,H);z.line(31,-2,46,-1,H);z.line(46,-1,54,0,H);z.line(10,2,30,2,D);z.line(31,2,46,1,D);z.line(14,0,38,0,E);z.line(14,1,34,1,N);z.pix(36,-2,D);z.pix(25,2,R);
  // Griff: lang, in der Mitte dicker, Lederband
  z.poly([[-15,-2],[-6,-3],[2,-2],[6,-2],[6,3],[2,3],[-6,4],[-15,3]],K);z.poly([[-15,-1],[-6,-2],[2,-1],[6,-1],[6,2],[2,2],[-6,3],[-15,2]],L);
  for(let x=-14;x<5;x+=3){z.line(x,-1,x+1,2,V)}z.line(-6,-3,-6,3,K);
  // Radknauf mit Loch in der Mitte und Nietkopf
  z.poly([[-21,-3],[-19,-5],[-16,-5],[-14,-3],[-14,4],[-16,6],[-19,6],[-21,4]],R);z.poly([[-20,-2],[-18,-4],[-16,-4],[-15,-2],[-15,3],[-16,5],[-18,5],[-20,3]],E);
  z.line(-20,-2,-18,-4,F);z.line(-18,-4,-17,-4,F);z.rect(-18,-1,2,3,R);z.line(-16,3,-17,4,X);z.rect(-22,0,1,2,E);
  // Parier: beide Arme schräg nach vorn, am Ende je vier Ringe
  for(const s of [-1,1]){const o=s>0?1:0,p=(x,y,c)=>z.pix(x,y*s+o,c),P=L=>L.map(([x,y])=>[x,y*s+o+(s<0?1:0)]);
   z.poly(P([[5,1],[10,1],[13,8],[15,11],[12,12],[9,8]]),R);
   for(let y=2;y<11;y++){const x=Math.round(7+(y-1)*.62);p(x,y,s<0?F:E);p(x+1,y,s<0?E:X)}
   // Vierpass: Kleeblatt aus vier Ringen, die sich in der Mitte berühren
   ['  RRRRR  ',' RRFFFRR ','RRRFRFRRR','RFFFMFFFR','RFRMHMRFR','REEEMEEER','RRRERERRR',' RREEERR ','  RRRRR  '].forEach((r,j)=>[...r].forEach((c,i)=>{if(c!==' ')z.pix(10+i,(s<0?-17:10)+j,{R,F,E,M,H}[c])}))}
  // Kragen über dem Heft, Zunge liegt auf der Klinge
  z.poly([[4,-4],[9,-4],[12,-2],[19,0],[19,1],[12,3],[9,5],[4,5]],R);z.poly([[5,-3],[9,-3],[12,-1],[18,0],[18,1],[12,2],[9,4],[5,4]],E);z.line(5,-3,9,-3,F);z.line(10,-1,16,0,F);z.line(5,3,9,3,X);z.pix(7,0,H)}
});
