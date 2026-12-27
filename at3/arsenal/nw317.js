// NW317 Sea Silk (Netz 6). Vorbild für das Material: Muschelseide aus den Haftfäden der Großen Steckmuschel (Pinna nobilis), von Natur goldbraun schimmernd; ein Zentrum war Tarent, erhalten sind nur rund sechzig kleine Stücke, die meisten gestrickt. Ein Wurfnetz daraus ist erfunden, ebenso die Form: Es öffnet sich wie die Muschel selbst, schmal an der Faust, breit am Rand, mit Perlen als Gewichten und Fransen aus losen Fäden.
AT3ARSENALBILD.neu('nw317',{
 satz:'Ten thousand clams died for this. You will be cheaper.',
 spitze:37,
 flaechen:[[-10,-22,48,45]],
 male(z,q){const n=Math.round,R='#24150a',S='#7a4a1a',G='#b57a2a',c='#dba545',C='#ffe39a',W='#fffbe6',
   P=(u,v)=>{const h=Math.pow(u,.72);return[-13+45*u*(1-.2*v*v*u),v*18*h+(1-u)*u*5]},
   lin=(a,b,f)=>{const m=Math.ceil(Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1])))||1;for(let i=0;i<=m;i++)f(n(a[0]+(b[0]-a[0])*i/m),n(a[1]+(b[1]-a[1])*i/m),i)},
   weg=(L,f)=>{for(let i=1;i<L.length;i++)lin(L[i-1],L[i],f)},reihe=(u,s=14)=>Array.from({length:s+1},(_,i)=>P(u,-1+2*i/s)),seite=v=>Array.from({length:15},(_,i)=>P(i/14,v));
  // lose Fäden am Saum, ungleich lang
  for(let i=0;i<=22;i++){const v=-1+2*i/22,a=P(1,v),l=2.6+(i*7%5)*.55,w=v*.75;lin(a,[a[0]+Math.cos(w)*l+1,a[1]+Math.sin(w)*l+(i%2?.6:-.4)],(x,y,k)=>z.pix(x,y,i%3===0?S:k>1?C:c))}
  // Maschen: gekreuzte Fäden von Knoten zu Knoten, dichter an der Faust
  const U=[.16,.29,.42,.55,.69,.84,1],J=5;
  for(let k=0;k<U.length-1;k++)for(let j=-J;j<=J;j++){if((j+k)&1)continue;const a=P(U[k],j/J);for(const d of[-1,1])if(Math.abs(j+d)<=J)lin(a,P(U[k+1],(j+d)/J),(x,y,i)=>z.pix(x,y,d<0?c:'#8a5518'))}
  // Wachstumsringe der Muschel: zwei hellere Querseile, von Licht zu Schatten
  for(const u of[.42,.69])weg(reihe(u),(x,y)=>{z.pix(x,y+0,y<-3?C:y>7?S:c)});
  for(let k=1;k<U.length-1;k++)for(let j=-J+1;j<J;j++)if(!((j+k)&1)){const[x,y]=P(U[k],j/J).map(n);z.pix(x,y,y<2?W:C)}
  // Randseile, dick
  const rand=[seite(-1),seite(1),reihe(1,20)];rand.forEach(L=>weg(L,(x,y)=>z.rect(x-1,y-1,3,3,R)));rand.forEach((L,r)=>weg(L,(x,y,i)=>z.pix(x,y,r===1?(i%4<2?G:S):i%4<2?C:c)));
  // Perlen
  for(let i=0;i<7;i++){const[x,y]=P(1,-1+i/3).map(n);z.rect(x-2,y-1,5,3,R);z.rect(x-1,y-2,3,5,R);z.rect(x-1,y-1,3,3,'#e8dccb');z.pix(x-1,y-1,'#ffffff');z.pix(x,y-1,'#ffffff');z.pix(x+1,y+1,'#a98f86');z.pix(x+1,y,'#d9bdb8');z.pix(x,y+1,'#c7b3a6')}
  // Griff: Muschelspitze aus Perlmutt in Goldfassung, Schlaufe aus derselben Seide
  z.poly([[-20,0],[-17,-3],[-11,-3],[-9,-2],[-9,3],[-11,4],[-17,4],[-20,1]],R);z.poly([[-19,0],[-17,-2],[-12,-2],[-12,3],[-17,3],[-19,1]],'#5c4a52');z.line(-17,-2,-13,-2,'#cfe6dc');z.line(-18,0,-13,0,'#a98aa6');z.line(-17,1,-13,1,'#7fa8a4');z.rect(-12,-2,2,5,G);z.pix(-12,-2,C);z.pix(-11,-2,C);z.pix(-12,2,S);z.line(-19,2,-22,5,R);z.line(-20,1,-23,4,c);z.line(-23,4,-22,9,c);z.line(-22,9,-19,8,G);z.line(-19,8,-17,4,G)}
});
