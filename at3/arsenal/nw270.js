// NW270 Falarica (Wurfspieß 3). Vorbild: Brandspieß der Iberer von Sagunt: rund 90 cm dünnes Eisen auf einem etwa gleich langen Holzschaft, schmale Spitze, um das Eisen pechgetränktes Werg gewickelt und angezündet. Hier glimmt es noch: Glut atmet, Flämmchen und Rauch steigen immer nach oben.
// Regel 9: Der Wergballen ist 11 hoch, weil man den Brandspieß am Umriss nur daran erkennt; Schaft und Eisen bleiben dünn.
AT3ARSENALBILD.neu('nw270',{
 satz:'Shields stop the spear. Nobody keeps a burning shield.',
 spitze:50,
 flaechen:[[30,-3,20,7]],
 male(z,q){const R='#1c1613',W='#7a4f2d',V='#b07c48',X='#4f321d',M='#98a4a9',K='#eef4f5',D='#525d64',S='#3a2e26',B='#a88a58',C='#d8bd84',N='#6b5232',T='#2b211b',O='#c4481c',G='#ff9a34',L='#4a2a1c',P='#86583a';
  // Schaft: hinten rund und schmal, vor dem Eisen vierkantig und rußig
  z.rect(-21,-1,8,3,R);z.line(-20,0,-14,0,W);z.pix(-19,0,V);z.pix(-16,0,V);
  z.rect(-14,-2,24,5,R);z.rect(-13,-1,22,3,W);z.line(-13,-1,3,-1,V);z.line(-13,1,8,1,X);z.pix(-10,0,X);z.pix(-9,0,X);z.rect(5,-1,4,3,S);z.pix(4,0,S);z.pix(3,1,S);
  // Griff: Lederband
  z.rect(-6,-2,11,5,R);z.rect(-5,-1,9,3,L);for(let x=-5;x<4;x+=3)z.line(x,1,x+1,-1,P);
  // Zwinge
  z.rect(8,-3,4,7,R);z.rect(9,-2,2,5,D);z.rect(9,-2,1,3,K);
  // langes dünnes Eisen, vor dem Werg vom Feuer blau und rot angelaufen
  z.rect(12,-1,31,3,R);z.line(12,0,43,0,M);z.pix(13,0,K);z.pix(31,0,O);z.pix(32,0,'#a0522e');z.pix(33,0,'#6d5a78');z.pix(34,0,'#5f7390');
  // schmale vierkantige Spitze
  z.poly([[36,-1],[39,-3],[42,-3],[50,0],[42,3],[39,3],[36,1]],R,true);z.poly([[38,-1],[39,-2],[42,-2],[49,0],[42,2],[39,2],[38,1]],M,true);
  z.line(39,-2,42,-2,K,true);z.line(43,-1,46,-1,K,true);z.line(39,2,42,2,D,true);z.line(43,1,45,1,D,true);z.line(37,0,49,0,K,true);z.pix(39,0,D);z.pix(40,0,D);
  // Werg: zottiger Ballen, hinten noch hell, vorn verkohlt; je Spalte Höhe oben und unten
  const o=[2,3,5,4,5,6,5,6,5,5,4,5,3,3,2],u=[2,4,3,5,5,4,6,5,5,6,4,4,4,2,1];
  o.forEach((a,i)=>z.rect(14+i,-a,1,a+u[i]+1,R));
  o.forEach((a,i)=>{const x=14+i;for(let y=1-a;y<u[i];y++){const h=(i*7+y*5+70)%6,v=i>8?h<2?S:h===2?N:T:i>5?h<2?B:h<4?N:S:h<2?C:h<5?B:N;z.pix(x,y,y===1-a&&i<9?C:v)}});
  // abstehende Fasern
  z.line(16,5,14,7,R);z.pix(14,6,B);z.pix(15,5,B);z.line(20,-6,18,-8,R);z.pix(19,-6,C);z.line(23,6,22,8,R);z.pix(23,6,N);
  // zwei Schnüre halten den Ballen
  for(const x of [17,22]){z.line(x,-4,x+1,4,L);z.pix(x,-3,P);z.pix(x,-1,P)}
  // Glutnester
  for(const [x,y] of [[24,-2],[25,2],[23,3],[26,0]]){z.pix(x,y,O)}z.pix(25,-3,G);z.pix(24,1,G)},
 // Glut atmet, zwei Flämmchen und Rauch steigen immer zum Himmel; ganze Bildpunkte
 lebt(c,t,p){const a=p.angle||0,ux=-Math.sin(a),uy=-Math.cos(a),b=Math.sin(t*3.3);
  c.fillStyle=b>0?'#ffb648':'#d4521e';c.fillRect(24,-2,2,1);c.fillRect(25,2,1,1);c.fillStyle=b>0?'#d4521e':'#ffb648';c.fillRect(22,3,2,1);c.fillRect(26,0,1,2);
  // Flammen: Fuß am Ballen, Spitze zuckt
  const F=(x0,y0,n,f)=>{for(let i=0;i<n;i++){const s=Math.sin(t*9+f-i*.9)*i*.28,w=i<n-3?3:i<n-1?2:1;c.fillStyle=i<2?'#ffd766':i<n-2?'#f58a24':'#c43c16';c.fillRect(Math.round(x0+ux*i-uy*s-w/2),Math.round(y0+uy*i+ux*s-w/2),w,w)}};
  F(25+ux*4,uy*4,6+Math.round(Math.sin(t*7)),0);F(21+ux*5,uy*5,4+Math.round(Math.sin(t*8+2)),2);
  // Rauch und ein Funke
  for(let i=0;i<3;i++){const k=(t*.6+i/3)%1,h=11+k*11,s=Math.sin(t*2+i*2+k*4)*2*k;c.fillStyle=k<.5?'#6a5f58':'#8d837a';const w=k<.6?2:1;c.fillRect(Math.round(24+ux*h-uy*s),Math.round(uy*h+ux*s),w,w)}
  const k=(t*.9)%1;c.fillStyle='#ffb648';c.fillRect(Math.round(26+ux*(5+k*12)-uy*k*4),Math.round(uy*(5+k*12)+ux*k*4),1,1)}
});
