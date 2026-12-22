// NB012 Fish Supper (verstärkter Gürtel 2+). Kurzer Schurz aus drei Reihen überlappender runder Schuppen (Vorbild: lorica squamata) unter einem Lederband; die Schnalle ist eine saubere Gräte.
AT3ARSENALBILD.neu('nb012',{
 satz:'Scaled, but not gutted. Yet.',
 deckt:true,
 guertel(z,q,back){const f=z.f,p=z.p,C=[p.hell(f.met,.18),p.mix(f.met,'#6f9a9e',.45),p.mix(f.met,'#4d7f86',.7)];
  // je Drittel ein eigener Lappen; untere Reihe zuerst, die obere liegt darüber
  [[-12,-4],[4,12],[-5,5]].forEach(([a,b],i)=>{z.teil('behang',[0,2,1][i],-27);
   const s=(X,Y,B,H,co)=>{const l=Math.max(a,X),r=Math.min(b,X+B);if(r>l)z.r(l,Y,r-l,H,co)};
   for(let j=2;j>=0;j--){const y=-27+j*4,c=C[j],h=p.hell(c,.5),d=p.tief(c,.28);
    s(a,y-1,b-a,j<2?5:4,f.k);
    for(let x=-14+(j%2)*2;x<12;x+=4){// Schuppe: vier breit, unten rund, heller Rand links oben, dunkler rechts
     s(x-1,y,6,3,f.k);s(x,y+3,4,1,f.k);if(j<2)s(x,y+4,4,1,f.k);else s(x+1,y+4,2,1,f.k);s(x,y,4,3,c);s(x+1,y+3,2,1,c);s(x,y,1,2,h);s(x+1,y+3,1,1,h);s(x+3,y,1,3,d)}}
   if(i<2)z.r(i?11:-12,-27,1,11,f.k);else{z.r(-5,-27,1,11,f.k);z.r(4,-27,1,11,f.k)}});
  z.teil('band');p.band(z,-33,6,f.led);z.r(-10,-28,20,1,f.ledd);for(let x=-9;x<10;x+=3)z.r(x,-29,1,1,f.kan);
  if(back)return;
  // Gräte: Kopf mit Auge, Rückgrat, Rippen, Schwanz
  z.r(-7,-34,14,8,f.k);const W='#efe6cc',S='#b7aa8a';z.r(-6,-32,3,3,W);z.r(-5,-33,2,5,W);z.r(-5,-31,1,1,f.k);z.r(-3,-31,8,1,W);for(const x of [-2,0,2]){z.r(x,-33,1,5,W);z.r(x,-28,1,1,S);z.r(x,-29,1,1,S)}z.r(4,-32,1,3,W);z.r(5,-33,1,2,W);z.r(5,-30,1,2,S)}
});
