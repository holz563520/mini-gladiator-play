// NW286 Mambele (Wurfaxt 2). Vorbild: Wurfmesser aus Zentralafrika, ganz aus einem Stück Eisen geschmiedet: flacher Stamm, oben eine große, nach hinten gebogene Klinge, gegenüber ein Dorn, weiter unten ein kleiner gebogener Seitenarm; eingeschlagene Rillen und Punkte, Griff mit Pflanzenfaser und Kupferband umwickelt (Pitt Rivers 1940.12.609, UMMA 1983/1.149).
AT3ARSENALBILD.neu('nw286',{
 satz:'Whichever way it lands, it lands badly for someone.',
 spitze:34,
 flaechen:[[18,3,16,20],[17,-17,12,8],[4,8,13,10]],
 male(z,q){const R='#191d20',M='#69757c',N='#8a979d',H='#eef4f2',D='#434d54',S='#b6c2c5',O='#2a1c10',W='#b08a4e',V='#dcbb7c',X='#7b5a2c',C='#b8663a',K='#e39a68';
  // drei gebogene Klingen: Bézier, Dicke je Stelle, Seite der Schneide
  const A=[[[[19,0],[32,-3],[34,12],[18,22]],t=>t<.55?1.4+t*2.4:Math.max(.2,2.7*(1-t)/.45),-1],[[[22,0],[30,-2],[30,-11],[19,-15]],t=>Math.max(.2,1.9*(1-t*t)),1],[[[10,1],[17,3],[17,12],[6,16]],t=>t<.5?1.2+t*1.8:Math.max(.2,2.1*(1-t)/.5),-1]].map(([Q,w,s])=>{const F=[];
   for(let t=0;t<=1.0001;t+=.01){const u=1-t,k=[u*u*u,3*u*u*t,3*u*t*t,t*t*t],d=[-3*u*u,3*u*u-6*u*t,6*u*t-3*t*t,3*t*t];let x=0,y=0,a=0,b=0;Q.forEach((p,i)=>{x+=k[i]*p[0];y+=k[i]*p[1];a+=d[i]*p[0];b+=d[i]*p[1]});const l=Math.hypot(a,b);F.push([x,y,-b/l*s,a/l*s,w(t)])}return F});
  const zug=(F,f,g)=>{for(const [x,y,n,m,w] of F)for(let o=-w-g;o<=w+g;o+=.4)z.pix(Math.round(x+n*o),Math.round(y+m*o),f(o/w))};
  z.rect(4,-2,20,5,R);for(const F of A)zug(F,()=>R,1);
  // Stamm: flaches Eisen mit eingeschlagenen Rillen
  z.rect(4,-1,19,3,M);z.line(4,-1,22,-1,S);z.line(4,1,21,1,D);
  for(const F of A)zug(F,v=>v>.6?H:v>.25?S:v>-.35?M:D,0);
  // eingeschlagene Punkte entlang der großen Klinge und am Seitenarm
  for(const [x,y] of [[27,3],[29,7],[28,11],[26,15],[13,6],[13,9],[25,-5],[26,-8]])z.pix(x,y,R);
  // Kreuzrillen, wo die Klingen zusammenlaufen
  z.pix(20,0,R);z.pix(22,-1,D);z.pix(22,1,D);z.pix(24,0,R);
  z.line(8,0,18,0,N);for(const x of [8,14,18])z.line(x,-1,x,1,D);
  // Griff: Pflanzenfaser dicht gewickelt, Kupferband vorn, kleiner runder Abschluss
  z.rect(-11,-2,17,5,O);z.rect(-10,-1,13,3,W);z.line(-10,-1,2,-1,V);z.line(-10,1,2,1,X);for(let x=-8;x<3;x+=3){z.pix(x,1,O);z.pix(x+1,0,X);z.pix(x+2,-1,W)}
  z.poly([[-15,-2],[-14,-3],[-11,-3],[-10,-2],[-10,3],[-11,4],[-14,4],[-15,3]],O);z.rect(-14,-2,3,5,W);z.line(-14,-2,-12,-2,V);z.line(-14,-1,-14,1,V);z.line(-13,2,-12,2,X);
  z.rect(3,-1,2,3,C);z.line(3,-1,4,-1,K)}
});
