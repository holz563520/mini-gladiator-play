// NW312 Weighted Ring Net (Netz 3+). Vorbild: runde Wurfnetze der Fischer, deren Saum mit Gewichten besetzt ist, damit sie sich öffnen und schneller sinken, als das Opfer schwimmt; statt Bleikugeln sitzen hier acht schwere Bronzeringe (belegt sind aus der Antike Bleigewichte, die Bronze ist erfunden). Zwischen den Ringen zieht sich der Saum nach innen, so entsteht ein Stern.
AT3ARSENALBILD.neu('nw312',{
 satz:'Falls faster than you think. Then you fall too.',
 spitze:27,
 flaechen:[[-20,-23,47,47]],
 male(z,q){const R='#20160f',S='#8e4a31',H='#d08a5e',D='#5a2b1d',B='#b5802f',C='#f3d17c',K='#fff4c4',T='#6d4818',G='#5f8a72',X=3,n=Math.round;
  // Saum: weit außen an den Ringen, dazwischen eingezogen
  const rad=a=>16.5-5*Math.abs(Math.sin(4*a)),P=a=>[n(X+rad(a)*Math.cos(a)),n(rad(a)*Math.sin(a))];
  // weite Rautenmaschen aus rot gefärbtem Hanf, an jeder Kreuzung ein Knoten
  const innen=(u,v)=>u*u+v*v<Math.pow(rad(Math.atan2(v,u)),2),m=k=>((k%8)+8)%8===0,F=[];
  for(let v=-17;v<=17;v++)for(let u=-17;u<=17;u++)if(innen(u,v)&&(m(u+v)||m(u-v)))F.push([u,v]);
  for(const[u,v]of F)z.pix(X+u,v,m(u+v)?(u&2?H:S):(u&2?S:D));
  for(const[u,v]of F)if(m(u+v)&&m(u-v)){z.rect(X+u-1,v-1,3,3,R);z.pix(X+u,v,H);z.pix(X+u-1,v,S);z.pix(X+u,v+1,D)}
  // Saumseil: doppelt, gedreht
  const W=[];for(let t=0;t<220;t++)W.push(P(t*Math.PI*2/220));
  for(const[x,y]of W)z.rect(x-1,y-1,3,3,R);W.forEach(([x,y],i)=>z.pix(x,y,i%6<3?H:S));
  // acht Bronzeringe am Saum: offen in der Mitte, mit rotem Bund angeknotet
  for(let i=0;i<8;i++){const a=i*Math.PI/4,c=Math.cos(a),s=Math.sin(a),x=n(X+18*c),y=n(18*s);
   for(let v=-5;v<=5;v++)for(let u=-5;u<=5;u++){const d=u*u+v*v;if(d<=27)z.pix(x+u,y+v,R)}
   for(let v=-4;v<=4;v++)for(let u=-4;u<=4;u++){const d=u*u+v*v,l=u*.6+v;if(d<=18&&d>5)z.pix(x+u,y+v,l<-2.6?C:l<1?B:T)}
   z.pix(x-1,y-4,K);z.pix(x-3,y-2,K);z.loch(x-1,y-1,3,3);if(i%3===1){z.pix(x+3,y+2,G);z.pix(x+2,y+3,G)}
   const bx=n(X+15*c),by=n(15*s);z.rect(bx-1,by-1,3,3,R);z.rect(bx-1,by-1,2,2,H);z.pix(bx,by,S)}
  // Mitte: Griffschlaufe, an der man es wirft
  z.rect(X-3,-3,7,7,R);z.rect(X-2,-2,5,5,S);z.line(X-2,-2,X+2,-2,H);z.line(X-2,-2,X-2,1,H);z.line(X-1,2,X+2,2,D);z.rect(X-1,-1,3,3,B);z.pix(X-1,-1,K);z.pix(X+1,1,T)}
});
