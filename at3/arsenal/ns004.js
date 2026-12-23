// NS004 Hammered Bronze (Buckler 1). Vorbild: Bronzeschilde der späten Bronzezeit, um 1200–800 v. Chr.: aus einer dünnen Scheibe getrieben, abwechselnd Rippen und Reihen kleiner Punktbuckel um einen spitzen Mittelbuckel (Typ Yetholm), dazu die V-förmige Kerbe (Typ Herzsprung und Schilde auf iberischen Stelen). Kleiner als die Vorbilder (dort rund 65 cm).
(function(){
const TAU=Math.PI*2;
// Glatt rund, oben die Kerbe bis kurz vor den Buckel
const drin=(x,y)=>x*x+y*y<=83&&!(y<-3.5&&Math.abs(x)<(-y-1.7)*.52);
AT3ARSENALBILD.neu('ns004',{
 satz:'Two thousand hammer blows. It survives about three more.',
 umriss:drin,
 vorn(z,q){const M='#b98439',L='#dfb05a',K='#fff0b8',D='#83571f',T='#4d3214',G='#5f8c74';
  // Blech in Ringen: Rippe hell, Tal dunkel, Licht von links oben
  for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const r=Math.hypot(x,y),l=(-x-y)/(r||1);let c=M;
   if(r>=7.6)c=l>-.3?L:M;else if(r>=6.7)c=T;else if(r>=5.7)c=l>-.3?L:M;else if(r>=3.6)c=D;z.pix(x,y,c)}
  // Punktbuckel im Tal zwischen Rippe und Buckel
  for(let i=0;i<12;i++){const a=(i+.5)*TAU/12;z.pix(Math.cos(a)*4.8,Math.sin(a)*4.8,Math.cos(a)+Math.sin(a)<.6?K:L)}
  // spitzer Mittelbuckel, gestuft, wirft Schatten
  z.kreis(1,1,3,T);z.kreis(0,0,3,D);z.kreis(0,0,2,M);z.pix(-1,-1,L);z.pix(0,-1,L);z.pix(-1,0,L);z.pix(-1,-2,K);z.pix(-2,-1,K);z.pix(0,0,K);
  // Grünspan und ein Schwerthieb, der hängen blieb
  z.pix(6,4,G);z.pix(5,5,G);z.pix(-7,2,G);z.pix(-7,3,G);z.line(2,8,5,5,T);z.pix(1,8,K)},
 hinten(z,q){const M='#94692f',L='#b98a45',D='#6a4519',T='#432b11';
  for(let y=-11;y<=11;y++)for(let x=-11;x<=11;x++){const r=Math.hypot(x,y),l=(x+y)/(r||1);z.pix(x,y,r>=7.5?(l>.4?L:M):r>=6.6?L:r>=5.8?D:r>=3.6?M:D)}
  for(let i=0;i<12;i++){const a=(i+.5)*TAU/12;z.pix(Math.cos(a)*4.8,Math.sin(a)*4.8,T)}
  // hohler Buckel, davor der gefaltete Bronzegriff mit zwei Nieten
  z.kreis(0,0,3,T);z.rect(-7,-1,15,3,T);z.rect(-7,-1,15,2,'#c99a4e');z.line(-3,0,3,0,'#7a3b28');z.line(-3,-1,3,-1,'#a65a40');for(const x of [-6,6])z.pix(x,-1,'#fff0b8')}
});
})();
