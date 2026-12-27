// NW218 Bronze Sea Claw (Dreizack 6+). Frei nach dem Harpago, einem Bronzegerät aus Italien, 5.–4. Jh. v. Chr. (Louvre Br 3724: 38 cm lang, aus einem Stück gegossen, hohle Tülle, Zierleisten mit Perlenreihe). Wozu das Gerät diente, ist umstritten; als Waffe, mit fünf Fingern samt Knöcheln und Krallen und am langen Schaft ist es erfunden. Alle Finger krümmen sich in dieselbe Richtung, wie eine Hand, die zugreift.
AT3ARSENALBILD.neu('nw218',{
 satz:'Scholars disagree what it was for. Nobody it was used on does.',
 spitze:52,
 flaechen:[[30,-20,22,41]],
 male(z,q){const R='#1f1209',S='#6d3f17',G='#a8692a',c='#d79a45',C='#ffe3a0',P='#4f9480',p='#2c5d52',O='#180f0c',W='#33413f',V='#5d736d',X='#1e2826';
  // Schaft: schwarzgrünes Holz mit Bronzestiften, hinten ein Knauf als geballte Muschel
  z.rect(-14,-2,34,5,O);z.rect(-14,-1,34,3,W);z.line(-14,-1,18,-1,V);z.line(-14,1,18,1,X);for(const x of[-11,11,14])z.pix(x,0,c);
  z.poly([[-21,0],[-19,-3],[-15,-3],[-14,-2],[-14,3],[-15,4],[-19,4],[-21,1]],R);z.poly([[-20,0],[-18,-2],[-15,-2],[-15,3],[-18,3],[-20,1]],G);z.line(-18,-2,-16,-2,C);z.line(-19,0,-16,0,S);z.line(-19,-1,-16,-1,c);z.line(-18,2,-16,2,S);
  // Griff: roter Lederriemen zwischen zwei Ringen
  z.rect(-8,-2,16,5,O);for(let x=-7;x<7;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x-y+9)%4===0?'#3c1512':y<0?'#a8483a':'#7a2c25');for(const x of[-9,7]){z.rect(x,-2,2,5,S);z.rect(x,-1,2,2,c);z.pix(x,-1,C)}
  // Finger: Mittellinie [x, y, halbe Dicke], alle greifen nach unten; Knöchel dicker, Krallen blank
  const k=(x,y)=>x+','+y,finger=(P0,kn)=>{const m=new Map(),ges=P0.length-1;for(let i=0;i<ges;i++){const A=P0[Math.max(0,i-1)],a=P0[i],b=P0[i+1],D=P0[Math.min(ges,i+2)];for(let j=0;j<=16;j++){const t=j/16,f=n=>.5*(2*a[n]+(b[n]-A[n])*t+(2*A[n]-5*a[n]+4*b[n]-D[n])*t*t+(3*a[n]-A[n]-3*b[n]+D[n])*t*t*t),cx=f(0),cy=f(1),r=a[2]+(b[2]-a[2])*t+(kn.some(n=>Math.abs(n-i-t)<.12)?.5:0);
     for(let x=Math.floor(cx-3);x<=cx+3;x++)for(let y=Math.floor(cy-3);y<=cy+3;y++){const h=Math.hypot(x-cx,y-cy),o=m.get(k(x,y));if(x<52&&h<=r+.15&&(!o||h<o[3]))m.set(k(x,y),[x,y,i+t,h])}}}
   for(const[x,y]of m.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<52&&!m.has(k(x+a,y+b)))z.pix(x+a,y+b,R);
   for(const[x,y,t]of m.values()){const o=!m.has(k(x,y-1)),u=!m.has(k(x,y+1)),kr=t>ges-.85,g=kn.some(n=>Math.abs(n-t)<.1);z.pix(x,y,kr?(u?G:C):g?(u?p:S):o?C:u?S:(x*3+y*7+99)%10===0?P:o?C:c)}};
  finger([[27,4,1.8],[28.5,9.5,1.8],[33,12.5,1.6],[38.5,13,1.4],[42,17.5,.2]],[1.8]);
  finger([[27,-3,1.8],[29,-10,1.8],[34,-15.5,1.7],[40.5,-16,1.5],[45,-13,1.1],[46.5,-8.5,.2]],[1.5,3]);
  finger([[29,3,1.8],[34,4.8,1.7],[40,4.8,1.5],[45,6.8,1.1],[47,11,.2]],[1.2,2.4]);
  finger([[29,-2,1.8],[33,-7.5,1.7],[39,-10,1.5],[45.5,-8.6,1.1],[48.5,-4.6,.2]],[1.2,2.4]);
  finger([[29,0,1.9],[34,-2.2,1.8],[40,-3.2,1.7],[46.5,-2.6,1.3],[51,0,.3]],[1.1,2.3]);
  // Handfläche: gewölbte Scheibe, Finger wachsen darunter hervor
  z.poly([[23,-3],[26,-5],[30,-5],[32,-3],[33,0],[32,4],[30,6],[26,6],[23,4]],R);z.poly([[24,-2],[26,-4],[30,-4],[31,-2],[32,0],[31,3],[30,5],[26,5],[24,3]],c);z.line(26,-4,29,-4,C);z.line(25,-3,26,-3,C);z.line(26,4,30,4,S);z.line(30,2,31,1,G);z.rect(27,-1,3,3,G);z.pix(27,-1,S);z.pix(28,0,P);z.pix(29,1,C);z.pix(25,2,P);z.pix(25,3,p);
  // Tülle mit Perlenreihe und Leisten
  z.poly([[15,-2],[17,-3],[24,-3],[24,4],[17,4],[15,3]],R);z.rect(16,-2,8,5,G);z.line(16,-2,23,-2,c);z.line(16,2,23,2,S);z.line(17,-2,17,2,S);z.line(22,-2,22,2,S);for(let y=-2;y<3;y+=2){z.pix(19,y,C);z.pix(20,y,c)}for(let y=-1;y<2;y+=2){z.pix(19,y,S);z.pix(20,y,S)}z.pix(23,-2,C);z.pix(18,2,P)}
});
