// NW210 Dangpa (Dreizack 3). Vorbild: koreanische Gabel der Joseon-Zeit (Handbuch Muyedobotongji): flache, zweischneidige Mitte steht vor, damit sie nicht stecken bleibt; die Seiten sind Klingen, die sich wie Hörner nach außen biegen und fremde Waffen fangen; roter Lackschaft, hinten eine zweite Spitze.
AT3ARSENALBILD.neu('nw210',{
 satz:'Catches the sword first. The owner comes with it.',
 spitze:52,
 flaechen:[[30,-15,22,31]],
 male(z,q){const R='#1a1e23',M='#8b9aa3',H='#f0f6f4',L='#bccad0',D='#55636c',O='#2a0f0d',W='#a62f25',V='#dc6a4c',X='#6d1c19',B='#c99a45',C='#f0cf83',N='#7c5522',S='#2b2623',T='#6b5c4e',F='#7d4227';
  // Schaft: roter Lack mit Lichtstreifen, am Griff abgewetzt bis aufs Holz
  z.rect(-14,-2,36,4,O);z.rect(-14,-1,36,2,W);z.line(-13,-1,21,-1,V);z.line(-13,0,21,0,X);for(const x of[-12,10,14])z.pix(x,0,W);z.pix(12,-1,'#b98a58');z.pix(13,-1,'#b98a58');z.pix(16,0,'#8a5a38');
  // zweite Spitze hinten
  z.poly([[-13,-3],[-17,-2],[-22,0],[-22,1],[-17,3],[-13,3]],R);z.line(-20,0,-14,0,M);z.line(-17,-1,-14,-1,H);z.line(-17,1,-14,1,D);z.rect(-13,-2,2,4,B);z.pix(-13,-2,C);
  // Griff: dunkles Leder, schräg gewickelt
  z.rect(-8,-2,15,5,O);z.rect(-7,-1,13,3,S);for(let x=-7;x<5;x+=3)z.line(x,1,x+1,-1,T);
  // Tülle aus Eisen mit zwei Messingringen und Niet
  z.poly([[19,-3],[27,-3],[30,-2],[30,3],[27,4],[19,4]],R);z.rect(20,-2,9,5,M);z.line(20,-2,28,-2,H);z.line(20,-1,28,-1,L);z.line(20,2,28,2,D);z.pix(24,0,R);
  for(const x of[20,27]){z.rect(x,-3,2,7,N);z.rect(x,-2,2,5,B);z.pix(x,-2,C);z.pix(x+1,-2,C)}
  // Hörner: Mittellinie mit abnehmender Dicke, gerastert und gerandet
  const P=[[30,0,1.9],[30.5,-4,1.9],[32.5,-8,1.8],[36,-10.4,1.5],[40,-11.3,1.1],[45,-13.5,.2]],k=(x,y)=>x+','+y,m=new Set();
  for(let i=0;i<5;i++)for(let j=0;j<=12;j++){const t=j/12,a=P[i],b=P[i+1],cx=a[0]+(b[0]-a[0])*t,cy=a[1]+(b[1]-a[1])*t,r=a[2]+(b[2]-a[2])*t;for(let x=Math.floor(cx-2);x<=cx+3;x++)for(let y=Math.floor(cy-2);y<=cy+3;y++)if(Math.hypot(x-cx,y-cy)<=r+.25){m.add(k(x,y));m.add(k(x,-y))}}
  const alle=[...m].map(p=>p.split(',').map(Number));
  for(const[x,y]of alle)for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!m.has(k(x+a,y+b)))z.pix(x+a,y+b,R);
  for(const[x,y]of alle){const o=!m.has(k(x,y-1)),u=!m.has(k(x,y+1)),i=!m.has(k(x+1,y));z.pix(x,y,o?H:u?D:i?L:M)}
  // Mitte: flaches Blatt mit Grat, steht weit vor
  z.poly([[29,-2],[33,-2],[37,-4],[41,-4],[47,-2],[52,0],[52,1],[47,3],[41,5],[37,5],[33,3],[29,3]],R);
  z.poly([[29,-1],[33,-1],[37,-3],[41,-3],[47,-1],[51,0],[51,1],[47,2],[41,4],[37,4],[33,2],[29,2]],M);
  z.line(37,-3,41,-3,H);z.line(42,-2,46,-1,H);z.line(34,-1,40,-1,L);z.line(34,1,46,1,D);z.line(37,3,41,3,D);z.line(30,0,50,0,L);z.line(44,0,50,0,H);
  // Rost in den Achseln, Scharten
  z.pix(31,3,F);z.pix(32,-6,F);z.pix(31,6,F);z.pix(38,2,F);z.pix(37,-10,D)}
});
