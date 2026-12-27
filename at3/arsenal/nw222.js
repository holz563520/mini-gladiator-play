// NW222 Gardener's Bill (Hellebarde 0+). Vorbild: langstielige Heckenhippe (hedging bill, Form Yorkshire): breites Blatt mit nach unten gebogenem Schnabel, am Rücken ein kurzes gerades Beil für dickes Holz, offene geschmiedete Tülle mit Nagel; der Stiel ist ein Haselstock mit Rindenresten. Efeu hat sich um Tülle und Stiel gewickelt, eine Ranke hängt frei und schwingt.
AT3ARSENALBILD.neu('nw222',{
 satz:'Trims hedges, roses and visitors.',
 spitze:57,
 flaechen:[[28,-11,29,25]],
 male(z,q){const R='#1d1b18',M='#7c8586',L='#a2abaa',H='#e4ebe6',D='#535c5e',K='#687173',S='#8a4e2d',T='#66361f',W='#94754b',V='#bd9c66',X='#64492c',O='#2a1e14',B='#4f4033',b='#6d5a47',G='#4f7a34',g='#86b04c',d='#2f4d24',t='#b5a06c';
  // Stiel: Haselstock, Rinde in Flecken stehen geblieben, hinten schräg gesägt
  z.poly([[-22,-1],[-20,-2],[27,-2],[27,3],[-22,3]],O);z.rect(-21,-1,47,3,W);z.line(-20,-1,25,-1,V);z.line(-21,1,25,1,X);z.pix(-21,0,'#d9bd86');z.pix(-21,1,'#d9bd86');
  for(const [x,w] of[[-19,5],[7,3],[12,4]]){z.rect(x,-1,w,3,B);z.line(x,-1,x+w-2,-1,b);z.pix(x+w,0,B)}
  z.rect(9,-3,3,1,O);z.pix(10,-2,V);
  // Griff: Bast, sauber gewickelt wie an einem Obstbaum
  z.rect(-8,-2,13,5,O);z.rect(-7,-1,11,3,'#8f7d4c');for(let x=-7;x<4;x+=2){z.line(x,1,x+1,-1,t);z.pix(x,1,'#5d5030')}
  // Blatt: Umriss, dann Fläche, Schneide innen im Schnabel
  z.poly([[25,-4],[32,-6],[32,-11],[45,-11],[45,-6],[50,-6],[54,-4],[57,-1],[57,2],[56,6],[54,11],[51,14],[49,14],[49,10],[51,7],[49,5],[44,4],[36,5],[29,6],[25,4]],R);
  z.poly([[26,-3],[33,-5],[33,-10],[44,-10],[44,-5],[50,-5],[54,-3],[56,0],[56,2],[55,6],[53,10],[50,13],[50,10],[52,7],[50,4],[44,3],[36,4],[29,5],[26,3]],M);
  // Rückenbeil mit eigener Schneide
  z.line(33,-10,43,-10,H);z.line(33,-9,43,-9,L);z.line(33,-8,33,-6,L);z.line(43,-8,43,-6,D);z.line(33,-5,43,-5,K);
  // Rücken des Blatts, Hohlschliff, helle Schneide bis in die Spitze
  z.line(27,-3,32,-4,L);z.line(44,-5,49,-5,L);z.line(50,-5,53,-3,L);z.line(54,-2,55,1,L);z.pix(54,4,L);
  z.line(30,1,43,0,K);z.line(43,0,49,1,K);z.line(49,1,52,4,K);z.line(30,2,42,1,D);z.line(43,1,48,2,D);z.line(48,2,51,5,D);
  z.line(28,4,36,3,H);z.line(36,3,44,2,H);z.line(44,2,49,3,H);z.line(49,3,51,5,H);z.line(51,6,51,8,H);z.line(50,9,50,12,H);z.pix(52,10,L);z.pix(55,0,H);
  // Scharte, Rost, Saft von der letzten Hecke
  z.pix(39,3,R);z.pix(39,4,O);z.pix(34,-2,S);z.pix(35,-2,S);z.pix(35,-1,T);z.pix(46,-3,S);z.pix(47,-3,T);z.pix(40,-7,S);z.pix(41,-7,S);z.pix(53,3,S);z.pix(29,-1,T);z.pix(45,1,G);z.pix(46,2,G);z.pix(50,6,G);z.pix(37,-9,G);
  // Tülle: offen geschmiedet, Naht und Nagel
  z.rect(17,-3,11,7,R);z.rect(18,-2,10,5,K);z.line(18,-2,27,-2,L);z.line(18,2,27,2,D);z.line(19,0,26,0,R);z.pix(21,-1,H);z.pix(20,1,S);z.pix(24,1,T);z.rect(27,-2,2,5,K);z.pix(27,-2,L);
  // Efeu um Stiel und Tülle: Ranke, dann Blätter
  z.line(11,3,14,-3,d);z.line(14,-3,18,3,d);z.line(18,3,22,-3,d);z.line(22,-3,26,3,d);
  const blatt=(x,y,s)=>{z.poly([[x-3,y-1],[x-1,y-2],[x,y-4],[x+2,y-4],[x+2,y-2],[x+4,y-1],[x+4,y+1],[x+2,y+3],[x-1,y+3],[x-3,y+1]].map(([u,v])=>[u,s<0?2*y+.5-v:v]),R);z.rect(x-2,y,5,1,G);z.rect(x-1,y-1,3,3,G);z.pix(x,y-2*s,g);z.pix(x,y-s,g);z.pix(x-2,y,g);z.pix(x+1,y+s,d);z.pix(x+2,y,d);z.pix(x,y,'#a8c86a')};
  blatt(13,-4,1);blatt(18,4,-1);blatt(23,-5,1)},
 // Ranke: hängt immer zur Erde, schwingt nach, drei gezackte Blätter abwechselnd links und rechts
 lebt(c,t,p){const a=p.angle||0,g=t*2.3,B=[];let x=26,y=4;c.fillStyle='#2f4d24';
  for(let i=0;i<3;i++){const w=a+Math.sin(g-i*.5)*(.1+.1*i)+(i&1?.25:-.25),e=Math.sin(w),d=Math.cos(w),s=i&1?1:-1;for(let k=0;k<4;k++){c.fillRect(Math.round(x),Math.round(y),1,1);x+=e;y+=d}B.push(Math.round(x+s*d),Math.round(y-s*e))}
  c.fillStyle='#1d1b18';for(let i=0;i<6;i+=2){c.fillRect(B[i]-2,B[i+1]-1,5,3);c.fillRect(B[i]-1,B[i+1]-2,3,5)}
  c.fillStyle='#4f7a34';for(let i=0;i<6;i+=2){c.fillRect(B[i]-1,B[i+1],3,1);c.fillRect(B[i],B[i+1]-1,1,3)}
  c.fillStyle='#a8c86a';for(let i=0;i<6;i+=2)c.fillRect(B[i],B[i+1],1,1)}
});
