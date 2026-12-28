// NS069 Iron-Bound Gaul (Scutum 2+). Vorbild: die sechseckigen Langschilde, mit denen römische Bildwerke (Triumphbogen von Orange) Gallier und Germanen zeigen, dazu die Eisenbänder und Randbeschläge der späten Latènezeit. So viele Bänder an einem Schild sind übertrieben: „mit Eisenbändern überzogen“.
(()=>{const w=y=>{const a=Math.abs(y);return a<=7?8.5:8.5-(a-7)*.5},BAND=y=>y>=-9&&y<=-7||y>=7&&y<=9||y>=-1&&y<=1,drin=(x,y)=>Math.abs(y)<=17&&Math.abs(x)<=w(y)+(BAND(y)?2:0);
AT3ARSENALBILD.neu('ns069',{
 satz:'Weighs more than the Gaul it was taken from.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#a5432f','#c9704d','#752a22']:['#b8862f','#d8ad54','#835a20'],D='#231c18',E=['#7d8b92','#c3ced0','#4d5a61','#2c353a'],R='#8f5733';
  // bemalte Planken unter dem Eisen
  for(let y=-18;y<=18;y++)for(let x=-11;x<=11;x++){const p=(x+13)%4;z.pix(x,y,p===0?F[2]:x+y*.3<-4?F[1]:x+y*.3>5?F[2]:(x*7+y*3+150)%17===0?F[2]:F[0])}
  // Schrägkanten oben und unten mit Eisen eingefasst
  for(let y=-17;y<=17;y++){const b=Math.round(w(y));for(const s of [-1,1]){z.pix(s*(b-1),y,s<0?E[0]:E[2]);z.pix(s*(b-2),y,D)}}
  for(const x of [-3,-2,-1,0,1,2,3]){z.pix(x,-16,x<1?E[1]:E[0]);z.pix(x,16,E[2])}
  // Längsband
  z.rect(-2,-17,6,35,D);z.rect(-2,-17,4,35,E[0]);z.rect(-2,-17,1,35,E[1]);z.rect(2,-17,1,35,E[2]);
  // Querbänder über alles, um die Kante gebogen
  for(const y of [-9,-1,7]){z.rect(-11,y+3,23,1,D);z.rect(-11,y,23,3,E[0]);z.rect(-11,y,23,1,E[1]);z.rect(-11,y+2,23,1,E[2]);z.rect(5,y,6,1,E[0]);z.rect(-10,y,1,3,E[2]);z.rect(9,y,2,3,E[2]);
   for(const x of y===-1?[-7,7]:[-7,0,7]){z.pix(x,y+1,'#eef4f2');z.pix(x+1,y+1,E[3]);z.pix(x,y+2,E[3])}}
  // schräge Bänder: jemand hatte noch Eisen übrig
  for(const [x0,y0,x1,y1] of [[-7,-6,-3,-2],[7,6,3,3]]){z.line(x0,y0+1,x1,y1+1,D);z.line(x0,y0,x1,y1,E[0]);z.line(x0+1,y0,x1,y1-1,E[1])}
  // Rost an den Nieten
  for(const [x,y] of [[-6,-5],[6,-6],[-6,10],[3,11],[6,2],[-5,3]]){z.pix(x,y,R);z.pix(x,y+1,'#6b3d25')}
  // runder Buckel
  z.kreis(0,0,5,D);z.kreis(0,0,4,E[2]);z.kreis(0,0,3,E[0]);z.kreis(-1,-1,1.4,E[1]);z.pix(-1,-1,'#ffffff');z.pix(2,2,E[3]);z.pix(3,1,E[3]);for(const [x,y] of [[-3,-3],[3,-3],[-3,3],[3,3]])z.pix(x,y,'#e4ebea')},
 hinten(z,q){const f=z.farben,W=['#8a6039','#ad8052','#60412a'],D='#33221a',E=['#7d8b92','#c3ced0','#4d5a61'];
  for(let y=-18;y<=18;y++)for(let x=-11;x<=11;x++){const p=(x+13)%4;z.pix(x,y,p===0?D:p===1?W[1]:(x*5+y*7+200)%12<2?W[2]:W[0])}
  // umgeschlagene Bandenden, krumme Nagelspitzen dazwischen
  for(const y of [-9,-1,7])for(const s of [-1,1]){const x=s<0?-11:7;z.rect(x,y,5,4,D);z.rect(x,y,4,3,E[0]);z.rect(x,y,4,1,E[1]);z.pix(s*8,y+1,D)}
  for(const [x,y] of [[-4,-8],[0,-8],[4,-8],[-4,8],[0,8],[4,8],[0,-14],[0,14]]){z.pix(x,y,E[1]);z.pix(x+1,y+1,D);z.pix(x+1,y,E[2])}
  for(let x=-3;x<=3;x++){z.pix(x,-16,E[0]);z.pix(x,16,E[2])}
  // zwei Leisten, Griffloch und Eisengriff
  for(const x of [-6,4]){z.rect(x,-13,3,27,D);z.rect(x,-13,2,27,W[1])}
  z.kreis(0,0,4,D);z.kreis(0,0,3,'#1a120d');z.rect(-6,-1,13,4,D);z.rect(-6,-1,13,2,E[0]);z.rect(-6,-1,13,1,E[1]);z.rect(-3,-1,7,3,f.leder);z.rect(-3,-1,7,1,'#b98350');for(const x of [-2,0,2])z.pix(x,1,D)}
})})();
