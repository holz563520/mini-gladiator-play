// NW329 Sinew-Backed Plains Bow (Bogen 2+). Vorbild: kurzer Reiterbogen der nordamerikanischen Prärie, 19. Jh.: flacher Holzbogen mit doppeltem Schwung (am Griff eingezogen, die Arme davor), auf dem Rücken eine Lage heller Tiersehnen, rot bemalt, Griff und Enden mit Sehne umwickelt, oben eine Locke Rosshaar, die mitschwingt.
AT3ARSENALBILD.neu('nw329',{
 satz:'Short enough for a horse. Long enough for you.',
 spitze:14,
 flaechen:[[4,-16,10,12],[4,4,10,12]],
 male(z,q){const R='#24130f',W='#a5402f',V='#cf6a4c',X='#6b2019',S='#d9c596',H='#f7ebc6',T='#9d8558',K='#24303a',Y='#e2b23f',L='#6b4a30',LH='#a37a50',LD='#432b1b';
  const A=[4,4,5,6,7,8,8,8,8,7,7,6,5,3,2,0,-1,-3,-4,-5,-5,-6,-6],E=[7,8,9,11,12,13,13,13,12,12,11,10,9,8,6,5,3,2,0,-2,-3,-4,-5]; // linker und rechter Rand des Arms je Zeile
  for(const s of [1,-1]){const o=s<0?-1:0,p=(x,y,f)=>z.pix(x,y*s+o,f);
   // Arm: am Griff eingezogen, springt nach vorn, läuft dann fast gerade zur Kerbe; Ende leicht nach vorn gebogen
   for(let i=0;i<A.length;i++)for(let j=-1;j<2;j++)for(let x=A[i]-1;x<=E[i]+1;x++)p(x,i+3+j,R);
   // vorn der Rücken aus hellen Sehnen, dahinter rote Farbe, innen dunkel; in der Armmitte ein Feld aus schwarzen und gelben Streifen
   for(let i=0;i<A.length;i++){const y=i+3,a=A[i],e=E[i];for(let x=a;x<=e;x++)p(x,y,x===e?H:x===e-1?(i%4===2?T:S):x===a?X:x===e-2?V:W);
    if(y>=8&&y<=12)for(let x=a+1;x<e-1;x++)p(x,y,y%2?Y:K)}
   // Umwicklung aus Sehne vor der Kerbe, Sehnenknoten
   z.rect(-3,s>0?20:-22,3,3,S);z.pix(-2,s>0?21:-21,T);z.pix(-1,s>0?22:-22,T);z.rect(-6,s>0?21:-23,3,2,H);z.pix(-4,s>0?22:-22,T);p(-5,25,V)}
  // Griff: Rohleder, über Kreuz gewickelt
  z.rect(2,-5,6,10,R);z.rect(3,-4,4,8,L);for(let y=-4;y<4;y+=2){z.line(3,y+1,6,y,LH);z.pix(3,y,LD)}z.rect(3,-5,4,1,S);z.rect(3,4,4,1,S)},
 // Rosshaar am oberen Ende: hängt immer nach unten und weht ein wenig
 lebt(c,t,p){const a=p.angle||0,dx=Math.sin(a),dy=Math.cos(a);for(const [f,k,w] of [['#24130f',9,.0],['#3a2a22',8,.5],['#7a3a2a',7,-.5]]){c.fillStyle=f;for(let i=0;i<k;i++){const v=Math.sin(t*2.1+w*2-i*.35)*i*.16+w*i*.25;c.fillRect(Math.round(-7+dx*i+dy*v),Math.round(-25+dy*i-dx*v),i<2&&!w?2:1,1)}}c.fillStyle='#e2b23f';c.fillRect(-7,-25,2,1)}
});
