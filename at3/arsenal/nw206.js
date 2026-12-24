// NW206 Sasumata (Dreizack 2). Vorbild: Fanggabel der Wachen, Japan, Edo-Zeit, eines der drei Geräte zum Festnehmen: großes offenes U aus Eisen, dessen Enden sich leicht nach außen biegen, keine Mittelzinke; am Hals Eisenschienen voller Dornen, damit niemand den Schaft packt; Schaft aus schwarz lackierter Eiche, hinten eine Eisenkappe (Ishizuki).
AT3ARSENALBILD.neu('nw206',{
 satz:'Arrests a man by the neck. Paperwork is optional.',
 spitze:52,
 flaechen:[[33,-17,19,35]],
 male(z,q){const R='#1b1f23',M='#8d9aa1',H='#eaf2f2',L='#bccacf',D='#56636b',O='#120f10',W='#2f2727',V='#6a5753',X='#1d1717',S='#a8332a',T='#d8674c',Q='#6e1f1c',B='#c79a4c',F='#7d4227';
  // Schaft: schwarzer Lack mit einem langen Lichtstreifen, rote Lackringe, hinten Eisenkappe
  z.rect(-12,-2,30,5,O);z.rect(-12,-1,30,3,W);z.line(-11,-1,16,-1,V);z.line(-11,1,16,1,X);
  z.rect(-16,-2,5,5,R);z.rect(-15,-1,3,3,M);z.line(-15,-1,-13,-1,H);z.line(-15,1,-13,1,D);
  // Griff: rote Schnur, kreuzweise gelegt
  z.rect(-9,-2,17,5,O);z.rect(-8,-1,15,3,S);z.line(-8,-1,6,-1,T);z.line(-8,1,6,1,Q);for(let x=-7;x<6;x+=4){z.pix(x,1,O);z.pix(x+1,0,O);z.pix(x+2,-1,O)}
  z.rect(11,-1,2,3,S);z.pix(11,-1,T);z.pix(12,-1,T);
  // Dornen am Hals: oben und unten versetzt
  for(const [x,s] of [[18,-1],[22,-1],[26,-1],[20,1],[24,1],[28,1]]){z.rect(x-2,s<0?-4:2,5,3,R);z.rect(x-1,s<0?-6:4,3,3,R);z.pix(x,7*s,R);z.rect(x-1,3*s,3,1,M);z.pix(x-1,3*s,H);z.pix(x+1,3*s,D);z.pix(x,4*s,L);z.pix(x,5*s,H);z.pix(x,6*s,H)}
  // Eisenschienen am Hals, vernietet
  z.rect(16,-2,18,5,R);z.rect(17,-1,16,3,M);z.line(17,-1,32,-1,L);z.line(17,1,32,1,D);z.rect(17,-1,2,3,B);for(const x of [21,25,29])z.pix(x,0,R);
  // Das U: Mittellinie mit abnehmender Dicke, gerastert und gerandet
  const P=[[33,0,1.5],[33.4,-4,1.5],[35,-8,1.4],[38,-11,1.3],[42,-12.8,1.1],[46.5,-13.2,.9],[51,-15,.3]],k=(x,y)=>x+','+y,m=new Set();
  for(let i=0;i<6;i++)for(let j=0;j<=12;j++){const t=j/12,a=P[i],b=P[i+1],cx=a[0]+(b[0]-a[0])*t,cy=a[1]+(b[1]-a[1])*t,r=a[2]+(b[2]-a[2])*t;for(let x=Math.floor(cx-2);x<=cx+2;x++)for(let y=Math.floor(cy-2);y<=cy+2;y++)if(Math.hypot(x-cx,y-cy)<=r+.25){m.add(k(x,y));m.add(k(x,-y))}}
  const alle=[...m].map(p=>p.split(',').map(Number));
  for(const [x,y] of alle)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!m.has(k(x+a,y+b))&&x+a<52)z.pix(x+a,y+b,R);
  for(const [x,y] of alle){const o=!m.has(k(x,y-1)),u=!m.has(k(x,y+1)),i=!m.has(k(x+1,y));z.pix(x,y,o?H:u?D:i?L:M)}
  // Rost in der Kehle
  z.pix(33,3,F);z.pix(34,-5,F);z.rect(32,-1,2,3,L);z.pix(33,0,R)}
});
