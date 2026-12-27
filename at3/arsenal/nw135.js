// NW135 Sali (Keule 5). Vorbild: sali (auch cali, tebetebe) aus Fidschi, 19. Jh. (Pitt Rivers Museum; Bowers Museum): Kriegskeule aus Hartholz, nach der krallenförmigen Blüte einer wilden Bananenart benannt; breites flaches Blatt mit langem spitzem Sporn, beide Wangen mit geschnitztem Schachbrett bedeckt, Griff mit Kokosschnur umflochten. Helle Felder an der Spitze und heller Ring sind erfunden.
// Regel 9: Das Blatt ist samt Rand rund 13 breit, dazu der Sporn, weil die offene Blüte mit dem Sporn das ganze Stück ausmacht; der Stiel bleibt 5 dick.
AT3ARSENALBILD.neu('nw135',{
 satz:'It blooms once. Usually in somebody.',
 spitze:29,
 flaechen:[[8,-8,21,19]],
 male(z,q){const R='#170c08',P=['#3a1a10','#5f2c1a','#8a4526','#b56a3a','#e0a062'],K='#d8bd83',k='#9a7a46',E='#f2dfb4';
  const form=(p,f)=>{const i=(x,y)=>{let n=false;for(let a=0,b=p.length-1;a<p.length;b=a++){const[u,v]=p[a],[s,t]=p[b];if((v>y)!==(t>y)&&x<(s-u)*(y-v)/(t-v)+u)n=!n}return n};
   for(let y=-16;y<16;y++)for(let x=-20;x<30;x++){const X=x+.5,Y=y+.5;if(i(X,Y))z.pix(x,y,f(x,y,!i(X,Y-1)||!i(X-1,Y),!i(X,Y+1)||!i(X+1,Y)));else if(i(X+1,Y)||i(X-1,Y)||i(X,Y+1)||i(X,Y-1))z.pix(x,y,R)}};
  // Stiel mit Kokosschnur, Ende leicht verdickt
  form([[-15,-2],[-12,-2],[-11,-1],[10,-1],[10,2],[-11,2],[-12,3],[-15,3]],(x,y,h,d)=>x<-11?(h?P[4]:d?P[1]:P[2]):y<0?P[3]:y>0?P[1]:P[2]);
  for(let x=-10;x<4;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x+y+20)%4===0?R:(x-y+20)%4===1?k:y>0?k:K);
  z.rect(4,-2,1,5,R);z.rect(5,-1,1,3,E);z.rect(6,-2,1,5,R);
  // Blatt: offene Bananenblüte, vorn nach unten geneigt, der Sporn krallt sich spitz nach hinten
  form([[4,-1],[9,-2],[13,-4],[13,-7],[11,-10],[7,-12],[4,-12],[9,-14],[13,-12],[16,-9],[18,-6],[23,-6],[27,-3],[28,1],[28,6],[26,10],[24,10],[22,7],[18,5],[13,4],[9,2],[4,2]],(x,y,h,d)=>h?P[4]:d?P[1]:y<-6?P[3]:P[2]);
  // Wange: feines Schachbrett zwischen zwei glatten Rändern, zur Spitze helle Felder
  const o=x=>x<17?-2.5+(17-x)*.35:x<23?-3.5:-3.5+(x-22)*.7,u=x=>x<18?2.4+(x-12)*.25:x<22?4+(x-18)*.7:6.5+(x-22)*.6;
  for(let x=12;x<27;x++)for(let y=-6;y<10;y++){if(y<o(x)||y>u(x))continue;const oben=y-1<o(x),unten=y+1>u(x);
   z.pix(x,y,oben||unten?P[0]:x<21?((x+y)&1?P[3]:P[0]):x===21?P[4]:(x+(y&2?1:0))%2?E:P[0])}
  // Grat des Sporns, Ansatz des Blatts mit eingelegtem Ring aus hellem Holz
  z.line(9,-13,13,-11,P[4]);z.line(12,-10,14,-6,P[2]);z.pix(5,-13,P[4]);z.line(9,-1,9,1,E);z.line(11,-1,11,1,P[0])}
});
