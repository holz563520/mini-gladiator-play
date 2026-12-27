// NW358 Manuballista (Armbrust 6+). Vorbild: die römische cheiroballistra bzw. manuballista, um 100 n. Chr. (Beschreibung unter Herons Namen, Trajanssäule, Rahmenteile aus Orșova, Gornea und Lyon): kein Bogen, sondern zwei einzelne eiserne Spannrahmen mit Sehnenbündeln in Metallhülsen, verbunden durch eine Leiter und einen gewölbten Bogenträger, unter dem man zielt; hinten ein Querholz in Halbmondform, das man gegen den Bauch stemmt. Goldene Ringe und das rote Leder sind erfunden.
AT3ARSENALBILD.neu('nw358',{
 satz:'A siege engine for personal grudges.',
 spitze:36,
 flaechen:[[14,-8,22,17]],
 male(z,q){const R='#0f1115',D='#2b323b',M='#56636f',L='#93a3ad',N='#e3edf0',G='#d79f38',H='#ffe795',g='#80541b',W='#6d4024',V='#a06a3a',X='#3b2013',T='#f1e2bb',S='#c5a770',U='#7d6238',C='#8c2a2a',c='#c35343';
  const zug=(p,w,k)=>{for(let i=1;i<p.length;i++){const[a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),o=w>>1;for(let t=0;t<=n;t++)z.rect(Math.round(a+(e-a)*t/n)-o,Math.round(b+(f-b)*t/n)-o,w,w,k)}};
  // Arme: eiserne Hebel aus den Sehnenbündeln, nach hinten zur Sehne geschwungen, Ende als Haken
  for(const s of[-1,1]){const p=[[20,s*12],[18,s*17],[14,s*21],[11,s*22]];zug(p,5,R);zug([[11,s*22],[9,s*25]],4,R);zug(p,3,M);for(let i=1;i<p.length;i++)z.line(p[i-1][0]+1,p[i-1][1],p[i][0]+1,p[i][1],L);z.line(11,s*23,9,s*25,L);z.pix(9,s*25,N);z.rect(15,s*19-1,3,3,G);z.pix(15,s*19-1,H);z.pix(17,s*19+1,g)}
  // Halbmond zum Anstemmen
  const m=[[-16,-8],[-14,-6],[-12,-3],[-12,3],[-14,6],[-16,8]];zug(m,5,R);zug(m,3,W);z.line(-15,-8,-13,-6,V);z.line(-13,-6,-11,-3,V);z.line(-11,-3,-11,3,V);z.line(-13,4,-15,7,X);for(const s of[-1,1]){z.rect(-17,s*8-1,3,3,G);z.pix(-17,s*8-1,H)}
  // Schaft mit Schieber, Eisenschienen und Zahnleiste
  z.rect(-12,-3,40,7,R);z.rect(-12,-2,39,5,W);z.line(-12,-2,26,-2,V);z.line(-12,2,26,2,X);z.rect(-3,-1,30,3,M);z.line(-3,-1,26,-1,N);z.line(-3,1,26,1,D);z.line(-3,0,26,0,R);
  for(let x=1;x<15;x+=3){z.pix(x,2,L);z.pix(x+1,2,R)}for(const x of[-11,12]){z.rect(x,-3,2,7,G);z.pix(x,-3,H);z.pix(x+1,3,g)}
  z.rect(-10,-1,3,3,C);z.pix(-10,-1,c);
  // Klaue und Abzug
  z.poly([[-3,3],[1,3],[0,6],[-3,9],[-6,9],[-4,6]],R);z.line(-2,3,-2,5,L);z.line(-2,5,-4,8,N);
  z.rect(-8,-4,7,9,R);z.rect(-7,-3,5,7,M);z.line(-7,-3,-3,-3,N);z.line(-7,3,-3,3,D);z.pix(-5,0,G);z.pix(-4,-1,H);
  // Leiter zwischen den Rahmen: zwei Eisenstäbe, dazwischen Luft
  for(const x of[17,24]){z.rect(x-1,-9,4,19,R);z.rect(x,-8,2,17,M);z.line(x,-8,x,8,N)}z.rect(15,-3,13,7,R);z.rect(16,-2,11,5,M);z.line(16,-2,26,-2,N);z.line(16,2,26,2,D);z.line(16,0,26,0,R);
  // Bogenträger: flach geschmiedeter Bügel nach vorn
  const b=[[25,-12],[30,-9],[33,-4],[33,4],[30,9],[25,12]];zug(b,5,R);zug(b,3,M);z.line(26,-13,31,-9,N);z.line(31,-9,34,-4,N);z.line(34,-4,34,3,N);z.line(29,9,25,13,D);z.rect(31,-2,5,5,R);z.rect(32,-1,3,3,G);z.line(32,-1,34,-1,H);z.pix(33,0,R);
  // Spannrahmen: Eisenhülse mit Fenster, darin die verdrehten Sehnen, oben und unten Bronzeringe mit Riegel
  for(const s of[-1,1]){const y=s*12;z.rect(13,y-6,15,13,R);z.rect(15,y-5,11,11,M);z.line(15,y-5,25,y-5,N);z.line(15,y+5,25,y+5,D);z.rect(16,y-3,9,7,R);
   for(let v=-2;v<3;v++)for(let x=17;x<24;x++)z.pix(x,y+v,[U,T,S][((x+v)%3+3)%3]);
   for(const x of[13,25]){z.rect(x,y-6,3,13,R);z.rect(x+(x<20?1:0),y-5,2,11,G);z.line(x+(x<20?1:0),y-5,x+(x<20?1:0),y+4,H);z.pix(x+(x<20?2:1),y+5,g);z.pix(x+(x<20?2:1),y,R)}}}
});
