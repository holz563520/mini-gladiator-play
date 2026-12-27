// NW072 Shamshir (Langschwert 3+). Vorbild: persischer Schamschir, 17.–18. Jh.: schmale, sehr tief gebogene Klinge aus gewässertem Stahl, scharf an der Außenseite, ohne Hohlkehle; Griffschalen aus Walrosszahn, Knaufkappe rechtwinklig zur Schneide abgeknickt, schlanke Kreuzstange mit Mittellappen.
AT3ARSENALBILD.neu('nw072',{
 satz:'Bent like the truth. Cuts deeper.',
 spitze:50,
 flaechen:[[14,-3,36,15]],
 male(z,q){const R='#1b2026',M='#8896a0',N='#aebac0',H='#f3f9f8',D='#4f5d67',K='#707f8a',B='#e3d3a8',E='#fbf1d2',S='#a68c5c',G='#cc9a42',C='#f4d68c',Z='#7f5c2a';
  // Griff: Walrosszahn, Kappe knickt nach unten ab
  z.poly([[-14,-3],[-9,-2],[8,-2],[8,3],[-8,3],[-9,6],[-10,9],[-14,9],[-15,6],[-16,0]],R);
  z.poly([[-13,-2],[-9,-1],[7,-1],[7,2],[-9,2],[-10,5],[-11,8],[-13,8],[-14,5],[-15,0]],B);
  z.line(-13,-2,-9,-1,E);z.line(-9,-1,6,-1,E);z.line(-14,0,-14,5,E);z.line(-8,1,6,1,S);z.line(-10,2,-11,6,S);
  // Goldkappe am geknickten Knauf, zwei Niete
  z.rect(-14,6,4,2,G);z.rect(-14,6,2,1,C);z.pix(-11,7,Z);z.pix(-4,0,Z);z.pix(3,0,Z);z.pix(-5,0,G);z.pix(2,0,G);
  // Klinge: ein einziger tiefer Bogen, Spitze wieder auf der Achse
  const Q=[[11,0],[23,11],[40,13],[49.2,0]],F=[];
  for(let i=0;i<=170;i++){const t=i/170,u=1-t,k=[u*u*u,3*u*u*t,3*u*t*t,t*t*t],d=[-3*u*u,3*u*u-6*u*t,6*u*t-3*t*t,3*t*t];let x=0,y=0,a=0,b=0;Q.forEach((p,j)=>{x+=k[j]*p[0];y+=k[j]*p[1];a+=d[j]*p[0];b+=d[j]*p[1]});const l=Math.hypot(a,b);F.push([x,y,-b/l,a/l,t<.6?2.1:Math.max(.1,2.1*(1-t)/.4),i])}
  const zug=(g,f)=>{for(const [x,y,n,m,w,i] of F)for(let o=-w-g;o<=w+g;o+=.45){const X=Math.round(x+n*o),Y=Math.round(y+m*o);if(X<50)z.pix(X,Y,f(o/w,i))}};
  zug(.95,()=>R);
  zug(0,(v,i)=>v<-.62?D:v<-.1?(i%14<4?K:M):v<.45?(i%14>9?N:M):H);
  z.pix(49,0,H);z.pix(48,1,H);
  // Kreuzstange: schlank, Kugelenden, Lappen über Griff und Klinge
  z.rect(7,-7,4,15,R);z.rect(8,-6,2,13,G);z.line(8,-6,8,5,C);z.line(9,-3,9,6,Z);z.rect(7,-8,4,3,R);z.rect(8,-7,2,2,C);z.rect(7,6,4,3,R);z.rect(8,6,2,2,G);
  z.rect(5,-1,9,3,G);z.rect(5,-1,9,1,C);z.pix(4,0,R);z.pix(14,0,R);z.pix(9,0,'#2e7a86');z.pix(8,0,'#7fd0d2')}
});
