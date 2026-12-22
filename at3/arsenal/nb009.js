// NB009 Loser's Purse (Leder T, Turnierpreis). Vorbild: römische Geldbeutel (marsupium, crumena), am Hals zugeschnürt. Jeder gehörte einem Verlierer, darunter baumelt je eine Münze am Faden und dreht sich.
AT3ARSENALBILD.neu('nb009',{
 satz:'Second place paid for this. All of them.',
 deckt:true,
 bilder:8,
 // im Stehen, Schlagen und Knien; beim Laufen schwingt der Behang ohnehin, im Liegen liegen die Münzen am Boden (spart das Vormalen je Haltung)
 lebt(t,o){return o.geht||Math.abs(o.neigung||0)>.6?0:Math.floor(t*7)%8},
 guertel(z,q,back){const f=z.f,G=f.gold,H=f.goldh,D=f.goldd,hell=z.p.hell,tief=z.p.tief,ph=z.bild;
  // Beutel: enger Hals mit Schnur, bauchiger Sack; o = tiefer hängend
  const beutel=(cx,o,c,klein)=>{const y=-28+o,W=klein?[3,3,3,5,5,5,3]:[5,3,3,5,7,7,7,7,5],k=(b)=>cx-(b>>1);
   W.forEach((b,i)=>z.r(k(b)-1,y-1+i,b+2,3,f.k));W.forEach((b,i)=>{const x=k(b);z.r(x,y+i,b,1,i>W.length-2?tief(c,.35):c);z.r(x,y+i,1,1,hell(c,.35));if(b>3)z.r(x+b-1,y+i,1,1,tief(c,.35));if(b>5){z.r(x+1,y+i,1,1,hell(c,.2));if(i>4&&i<7)z.r(x+4,y+i,1,1,tief(c,.22))}});
   z.r(cx-2,y+1,5,1,G);z.r(cx-2,y+1,1,1,H)};
  // Münze am Faden: pendelt um einen Bildpunkt und dreht sich (3, 2, 1 Punkte breit)
  const muenze=(cx,y,l,i)=>{const p=(ph+i*3)%8,dx=Math.round(Math.sin(p*Math.PI/4)),b=[3,3,2,1,2,3,2,1][(ph+i*2)%8],x=cx+dx-(b>1?1:0);z.r(cx,y,1,l>>1,D);z.r(cx+(l>2?dx:0),y+(l>>1),1,l-(l>>1),D);
   z.r(x-1,y+l-1,b+2,5,f.k);z.r(x,y+l,b,3,G);z.r(x,y+l,b,1,H);if(b===3){z.r(x+1,y+l+1,1,1,D);z.r(x,y+l+1,1,1,H)}if(b===1)z.r(x,y+l,1,3,H)};
  const F=['#8a5a31','#4f7a59','#9c3a35','#4a679c'];
  if(back){// hinten ruhig: außen zwei Beutel, dazwischen kleine, keine Münzen
   [[-10,1,F[3],0,0],[10,1,F[0],0,2],[-3,0,'#6b4a33',1,1],[4,0,'#6b4a33',1,1]].forEach(e=>{z.teil('behang',e[4],-27);beutel(e[0],e[1],e[2],e[3])})}
  else [[-11,1,2,0,0],[10,1,2,2,3],[-4,2,2,1,1],[3,1,3,1,2]].forEach(([x,o,l,n,i])=>{z.teil('behang',n,-27);muenze(x,-19+o,l,i);beutel(x,o,F[i],0)});
  // Samtband mit Goldkanten und Nieten
  z.teil('band');z.r(-11,-36,22,9,f.k);z.r(-10,-35,20,7,'#5e1f31');z.r(-10,-35,20,1,H);z.r(-10,-34,20,1,G);z.r(-10,-29,20,1,G);z.r(-10,-33,20,1,'#8a3249');for(let x=-9;x<10;x+=3)z.r(x,-31,1,1,G);
  if(back)return;
  // Siegermünze als Schließe, ein Lichtstreif läuft darüber
  z.p.scheibe(z,0,-32,4,G);z.p.kreis(z,0,-32,2,D);z.r(-1,-34,3,3,H);z.r(0,-31,1,1,H);z.r(-1,-30,3,1,H);z.r(-2,-34,1,1,H);z.r(2,-34,1,1,H);
  const s=ph-2;if(s>=0&&s<5)for(let j=-3;j<=3;j++){const x=-3+s*1.5-(j>>1)|0;if(x*x+j*j<=16)z.r(x,-32+j,1,1,'#fffdf0')}}
});
