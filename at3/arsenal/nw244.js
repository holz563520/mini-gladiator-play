// NW244 Falx (Zweihänder 1). Vorbild: zweihändige Falx der Kriege um Dakien, wie auf dem Siegesmal von Adamclisi (2. Jh.): langer Holzgriff ohne Parier, eine einzige große Sichel aus Eisen, scharf nur an der Innenseite; die Spitze kommt von oben über den Schildrand.
AT3ARSENALBILD.neu('nw244',{
 satz:'Knocks on the helmet from behind the shield.',
 spitze:55,
 flaechen:[[18,-20,37,22]],
 male(z,q){const R='#1d2023',M='#7f8b91',N='#9aa6aa',D='#4d575e',B='#363f46',H='#f0f5f4',S='#c3cdd0',W='#7a4c2a',V='#b57e49',X='#4c2e1a',O='#21150e',G='#a87b3c',P='#dcb56a',L='#7d2f26',T='#b04c3a';
  // Griff: gebogenes Hartholz, hinten Hakenknauf gegen das Abrutschen, zwei rote Lederbänder für beide Hände
  z.poly([[-21,-2],[-17,-3],[9,-3],[9,4],[-15,4],[-16,7],[-20,7],[-22,4]],O);z.poly([[-20,-1],[-17,-2],[8,-2],[8,3],[-16,3],[-17,6],[-19,6],[-21,3]],W);
  z.line(-19,-1,7,-2,V);z.line(-15,2,7,2,X);z.pix(-19,4,V);z.pix(-18,5,X);for(const x of [-14,1])z.line(x,1,x+2,1,X);
  for(const [a,b] of [[-11,-5],[-1,6]]){z.rect(a-1,-3,b-a+2,7,O);for(let x=a;x<b;x++)for(let y=-2;y<3;y++)z.pix(x,y,(x+y+20)%3===0?T:L)}
  // Klinge: eine Kurve vom Heft hoch hinaus und zurück auf die Achse
  const Q=[[9,0],[28,-12],[46,-24],[52,-2]],F=[];
  for(let t=0;t<=1.0001;t+=.006){const u=1-t,k=[u*u*u,3*u*u*t,3*u*t*t,t*t*t],d=[-3*u*u,3*u*u-6*u*t,6*u*t-3*t*t,3*t*t];let x=0,y=0,a=0,b=0;Q.forEach((p,i)=>{x+=k[i]*p[0];y+=k[i]*p[1];a+=d[i]*p[0];b+=d[i]*p[1]});
   const l=Math.hypot(a,b),w=t<.12?2.2:t<.6?2.2+(t-.12)*1.7:Math.max(.2,3*(1-t)/.4);F.push([x,y,-b/l,a/l,w])}
  const zug=(f,g)=>{for(const [x,y,n,m,w] of F)for(let o=-w-g;o<=w+g;o+=.4)z.pix(Math.round(x+n*o),Math.round(y+m*o),f(o,w))};
  zug(()=>R,1);
  zug((o,w)=>{const v=o/w;return v<-.72?S:v<-.3?M:v<-.05?B:v<.25?D:v<.6?N:H},0);
  // Spitze: genau auf der Achse
  z.rect(51,-2,3,2,R);z.pix(52,0,R);z.pix(53,1,R);z.pix(52,-2,H);z.pix(52,-1,H);z.pix(53,-1,H);z.pix(53,0,H);z.pix(54,0,H);z.pix(54,1,R)
  // Zwinge aus Bronze, zwei Niete durch die Angel
  z.rect(7,-4,6,9,R);z.rect(8,-3,4,7,G);z.rect(8,-3,4,1,P);z.rect(8,3,4,1,X);z.pix(9,0,R);z.pix(11,-1,R);z.pix(9,-1,P)}
});
