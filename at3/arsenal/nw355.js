// NW355 Balestrino (Armbrust 5). Vorbild: balestrino, kleine Armbrust ganz aus Stahl, wohl Italien, 17. oder 18. Jh. (Metropolitan Museum 54.46.4: 28,6 cm lang, 692 g; später verändert): dünner Stahlbogen, schmaler Lauf aus Stahl, hinten eine Schraube mit Flügelgriff, die die Sehne zurückzieht. Gravur, Goldpunkte und der gedrechselte Handgriff sind frei gestaltet.
// Die Flügel der Schraube malt lebt: Sie drehen sich beim Spannen.
AT3ARSENALBILD.neu('nw355',{
 satz:'Fits under a cloak. So did the last owner.',
 spitze:28,
 flaechen:[[4,-5,24,11]],
 male(z,q){const R='#0f1318',P=['#2a343e','#4c5c69','#7f929e','#b7c7ce','#f0f8f9'],G='#d6a13d',H='#ffe28e',g='#7f551c';
  const zug=(p,w,c)=>{for(let i=1;i<p.length;i++){const[a,e]=p[i-1],[f,h]=p[i],n=Math.ceil(Math.hypot(f-a,h-e)*2),o=w>>1;for(let t=0;t<=n;t++)z.rect(Math.round(a+(f-a)*t/n)-o,Math.round(e+(h-e)*t/n)-o,w,w,c)}};
  // Bogen: dünne Stahlfeder, fast gerade, die Enden zu kleinen Schnecken gerollt
  for(const s of[-1,1]){const p=[[20,0],[20,s*6],[18,s*13],[14,s*19],[12,s*22]];zug(p,4,R);zug(p,2,P[2]);
   for(let i=1;i<p.length;i++)z.line(p[i-1][0],p[i-1][1]-(s<0?1:0),p[i][0],p[i][1]-(s<0?1:0),s<0?P[4]:P[3]);
   z.rect(9,s*22-3,6,6,R);z.rect(10,s*22-2,4,4,P[3]);z.rect(11,s*22-1,2,2,R);z.pix(10,s*22-2,P[4]);z.pix(13,s*22+1,P[1]);
   z.rect(18,s*9-1,3,2,G);z.pix(18,s*9-1,H)}
  // Handgriff: gedrechselter Stahl, hängt nach hinten unten
  z.poly([[-5,2],[0,2],[-1,5],[-2,7],[-4,10],[-3,12],[-5,14],[-8,13],[-8,10],[-6,7],[-6,5]],R);zug([[-3,3],[-3,5],[-4,8],[-6,11]],2,P[2]);z.line(-4,3,-5,8,P[3]);z.line(-5,8,-7,11,P[4]);z.pix(-4,6,R);z.pix(-3,6,R);z.rect(-7,11,3,2,G);z.pix(-7,11,H);z.pix(-5,12,g);
  // Abzug davor
  zug([[3,3],[4,6],[2,8]],3,R);z.line(3,3,4,6,P[3]);z.line(4,6,2,8,P[4]);
  // Lauf: schmaler Stahlkasten, oben die Rinne, mit gravierter Ranke
  z.poly([[-8,-2],[-6,-3],[15,-3],[17,-2],[25,-2],[28,0],[28,2],[25,3],[17,3],[15,4],[-6,4],[-8,3]],R);
  z.poly([[-7,-1],[-5,-2],[15,-2],[17,-1],[25,-1],[27,0],[27,1],[25,2],[17,2],[15,3],[-5,3],[-7,2]],P[2]);
  z.line(-5,-2,14,-2,P[4]);z.line(16,-1,25,-1,P[4]);z.line(-4,3,14,3,P[0]);z.line(16,2,25,2,P[1]);z.line(-1,0,26,0,P[0]);z.line(-1,-1,14,-1,P[3]);
  for(let x=1;x<15;x+=4){z.pix(x,2,P[4]);z.pix(x+1,1,P[4]);z.pix(x+2,2,P[4]);z.pix(x+3,1,G)}z.rect(25,-1,2,3,P[3]);z.pix(25,-1,P[4]);
  // Klammer mit zwei Goldnieten, die den Bogen hält
  z.rect(17,-5,7,11,R);z.rect(18,-4,5,9,P[1]);z.line(18,-4,22,-4,P[4]);z.line(18,-4,18,4,P[3]);z.line(19,4,22,4,P[0]);z.rect(19,-1,4,3,P[0]);z.pix(20,-3,G);z.pix(20,3,G);z.pix(20,0,P[4]);
  // Klaue mit der Sehne, dahinter das Gewinde der Schraube
  z.rect(-7,-4,5,9,R);z.rect(-6,-3,3,7,P[3]);z.line(-6,-3,-4,-3,P[4]);z.pix(-5,0,G);z.pix(-4,3,P[1]);
  z.rect(-19,-2,12,5,R);for(let x=-18;x<-7;x++){z.pix(x,-1,x&1?P[4]:P[2]);z.pix(x,0,x&1?P[2]:P[3]);z.pix(x,1,x&1?P[0]:P[1])}},
 lebt(c,t,p){const n=p.tension==null?1:p.tension,h=Math.round(Math.abs(Math.cos(n*Math.PI*5))*6)+1;
  c.fillStyle='#0f1318';c.fillRect(-18,-h-2,5,h*2+5);c.fillStyle='#b7c7ce';c.fillRect(-17,-h-1,3,h*2+3);c.fillStyle='#f0f8f9';c.fillRect(-17,-h-1,1,h*2+2);c.fillStyle='#4c5c69';c.fillRect(-15,-h,1,h*2+2);
  c.fillStyle='#d6a13d';c.fillRect(-17,-1,3,3);c.fillStyle='#ffe28e';c.fillRect(-17,-1,1,1)}
});
