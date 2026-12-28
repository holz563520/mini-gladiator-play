// NW290 Kpinga (Wurfaxt 3). Vorbilder aus Museen: Wurfmesser der Azande (Pitt Rivers Museum 1940.12.609 und 1884.25.3, UMMA 1983/1.149): flacher Eisenstab, von dem drei Klingen in verschiedene Richtungen abgehen, die unterste knapp über dem Griff am längsten, alle rundum geschliffen, eingeritzte Kreuzschraffur am Stab, Griff mit geflochtener Pflanzenfaser umwickelt. Frei gezeichnet.
// Regel 9: Das Stück ist 39 hoch, weil gerade die drei Richtungen das Vorbild ausmachen; Stab und Klingen bleiben schmal.
AT3ARSENALBILD.neu('nw290',{
 satz:'Three blades, three directions. One of them is always yours.',
 spitze:31,
 flaechen:[[9,5,16,17],[14,-18,13,14],[23,-4,8,13]],
 male(z,q){const R='#171b1f',M='#7d8b93',L='#a9b8be',H='#f0f8f6',D='#4c5961',X='#262e34',F='#9a7440',V='#cda765',f='#5d4322',O='#2a1b0c',S=new Map;
  const s=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+u<31&&!S.has((x+u)+','+(y+v)))z.pix(x+u,y+v,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // eine Klinge: Mittellinie als Bogen durch drei Punkte, Breite am Fuß schmal, vorn breit, dann schräg zur Spitze
  const klinge=(A,B,C,b)=>{const P=[];for(let i=0;i<=60;i++){const t=i/60,u=1-t;P.push([u*u*A[0]+2*u*t*B[0]+t*t*C[0],u*u*A[1]+2*u*t*B[1]+t*t*C[1],t<.72?1.1+(b-1.1)*Math.pow(t/.72,1.3):b*Math.pow((1-t)/.28,.75)])}
   for(let y=-20;y<22;y++)for(let x=4;x<31;x++){let m=9e9,k=0;for(let i=0;i<=60;i++){const d=Math.hypot(x-P[i][0],y-P[i][1]);if(d<m){m=d;k=i}}
    if(m>P[k][2])continue;const n=P[Math.min(60,k+1)],v=P[Math.max(0,k-1)],q=((n[0]-v[0])*(y-P[k][1])-(n[1]-v[1])*(x-P[k][0]));const e=m>P[k][2]-1;s(x,y,e&&k>12?(q*(n[0]-v[0])>0&&q!==0?L:H):Math.abs(m)<.6?D:q>0?M:L)}};
  klinge([8,1],[15,6],[14,20.5],2.9);
  klinge([15,-1],[21,-5],[20,-17],3);
  klinge([21,0],[28,-1],[28.5,8],2.7);
  // Stab: flach, mit Kreuzschraffur und fünf Querstrichen
  for(let x=4;x<23;x++)for(let y=-1;y<2;y++)s(x,y,y<0?H:y?D:M);
  rand();
  for(let x=10;x<15;x+=2){z.pix(x,0,X);z.pix(x+1,1,X)}for(const x of[17,19,21]){z.pix(x,0,X);z.pix(x,1,X)}
  // Griff: Flechtwerk, hinten schaut ein Eisensporn heraus
  z.rect(-15,-1,4,3,R);z.rect(-14,0,3,1,L);z.pix(-14,0,H);
  z.rect(-12,-2,18,5,O);
  for(let x=-11;x<5;x++)for(let y=-1;y<2;y++){const k=((x+y*2)%4+4)%4;z.pix(x,y,k===0?O:y<0?(k===1?F:V):y>0?f:k===1?F:'#7c5a2e')}
  for(const x of[-11,4]){z.pix(x,-1,V);z.pix(x,0,F);z.pix(x,1,f)}}
});
