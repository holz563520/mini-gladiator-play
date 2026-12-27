// NW214 Tiger Fork (Dreizack 4+). Vorbild: Hucha, China, Qing-Zeit, 18./19. Jh. (Mandarin Mansion: Kopf 100 cm lang, 3 kg): langer, dicker Mittelspieß mit Rautenquerschnitt, erst rund, dann achtkantig; ein schwerer Querbalken schwingt beidseits nach vorn und wird zu den Außenzinken. An ihm hängen lose Messingringe, die beim Schlag klirren; der Schaft ist rot lackiert.
AT3ARSENALBILD.neu('nw214',{
 satz:'Made for tigers. The rings are so the tiger knows.',
 spitze:52,
 flaechen:[[28,-16,24,33]],
 male(z,q){const R='#15181c',M='#7f8b93',H='#eef5f5',L='#b3c0c6',D='#4a565e',O='#1c0d0c',W='#8e2a24',V='#cf5f4a',X='#5c1815',G='#d2a040',N='#f9df92',B='#86591f';
  // Schaft: roter Lack, dick; Griff schwarz umwickelt; hinten ein Messingschuh
  z.rect(-13,-2,38,5,O);z.rect(-12,-1,36,3,W);z.line(-12,-1,23,-1,V);z.line(-12,1,23,1,X);
  z.poly([[-18,0],[-15,-2],[-11,-2],[-11,3],[-15,3],[-18,1]],R);z.rect(-15,-1,4,3,G);z.line(-15,-1,-12,-1,N);z.line(-15,1,-12,1,B);z.pix(-16,0,N);z.pix(-17,0,G);
  z.rect(-9,-2,17,5,R);z.rect(-8,-1,15,3,'#2c2a31');for(let x=-8;x<7;x+=3){z.line(x,1,x+2,-1,'#5b5866')}
  for(const x of [-9,7]){z.rect(x,-2,2,5,B);z.rect(x,-1,2,2,G);z.pix(x,-1,N)}
  // Tülle: rund, mit zwei Wülsten, dann achtkantig
  z.poly([[17,-3],[21,-3],[31,-2],[31,3],[21,4],[17,4]],R);z.rect(18,-2,4,5,M);z.rect(22,-1,9,3,M);z.line(18,-2,21,-2,H);z.line(22,-1,30,-1,L);z.line(18,2,21,2,D);z.line(22,1,30,1,D);z.rect(18,-2,1,5,G);z.rect(24,-2,2,5,G);z.pix(24,-2,N);z.pix(25,-2,N);z.pix(18,-2,N);z.pix(24,2,B);z.pix(25,2,B);
  // Querbalken, der nach vorn schwingt: Mittellinie mit abnehmender Dicke, gerastert und gerandet
  const P=[[31,0,1.9],[30.6,-4,1.7],[31,-8,1.6],[33,-11.4,1.6],[36.6,-13.2,1.4],[43,-13.2,1.3],[49,-14.8,.4]],k=(x,y)=>x+','+y,m=new Set();
  for(let i=0;i<P.length-1;i++)for(let j=0;j<=12;j++){const t=j/12,a=P[i],b=P[i+1],cx=a[0]+(b[0]-a[0])*t,cy=a[1]+(b[1]-a[1])*t,r=a[2]+(b[2]-a[2])*t;for(let x=Math.floor(cx-2);x<=cx+2;x++)for(let y=Math.floor(cy-2);y<=cy+2;y++)if(Math.hypot(x-cx,y-cy)<=r+.2){m.add(k(x,y));m.add(k(x,-y))}}
  const alle=[...m].map(p=>p.split(',').map(Number));
  for(const [x,y] of alle)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!m.has(k(x+a,y+b)))z.pix(x+a,y+b,R);
  for(const [x,y] of alle)z.pix(x,y,!m.has(k(x,y-1))||!m.has(k(x-1,y))&&y<0?H:!m.has(k(x,y+1))?D:!m.has(k(x+1,y))?L:M);
  // Mittelspieß: lang, dick, Raute mit Grat
  z.poly([[31,-3],[34,-3],[37,-4],[41,-4],[47,-3],[50,-2],[52,0],[52,1],[50,3],[47,4],[41,5],[37,5],[34,4],[31,4]],R);
  z.poly([[31,-2],[34,-2],[37,-3],[41,-3],[47,-2],[50,-1],[51,0],[51,1],[50,2],[47,3],[41,4],[37,4],[34,3],[31,3]],M);
  z.line(34,-2,37,-3,H);z.line(37,-3,41,-3,H);z.line(41,-3,46,-2,H);z.line(46,-2,49,-1,H);z.rect(37,-2,6,2,L);z.line(33,0,51,0,H);z.line(35,2,44,2,D);z.line(37,3,41,3,D);z.line(44,1,48,1,D);
  // Mitte: Messingscheibe hält den Balken
  z.rect(28,-3,6,7,R);z.rect(29,-2,4,5,G);z.line(29,-2,32,-2,N);z.line(29,2,32,2,B);z.pix(30,0,R);z.pix(31,0,R)},
 // je ein großer loser Ring pro Seite: hängt immer nach unten und schaukelt versetzt
 lebt(c,t,p){const a=p.angle||0;for(let i=0;i<2;i++){const w=a+Math.sin(t*5+i*2)*.4,X=Math.round(31+Math.sin(w)*4),Y=Math.round((i?8:-9)+Math.cos(w)*4);
  c.fillStyle='#1c1408';c.fillRect(X-2,Y-4,5,2);c.fillRect(X-2,Y+3,5,2);c.fillRect(X-4,Y-2,2,5);c.fillRect(X+3,Y-2,2,5);
  c.fillStyle='#e2b452';c.fillRect(X-2,Y-3,5,1);c.fillRect(X-2,Y+3,5,1);c.fillRect(X-3,Y-2,1,5);c.fillRect(X+3,Y-2,1,5)}}
});
