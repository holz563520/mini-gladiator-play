// NW015 Main Gauche (Dolch 5). Vorbild: spanischer Linkhanddolch, 17. Jh. (Cleveland 1916.699, V&A O97318): dreieckiges, durchbrochenes Blech wie ein Segel vom Kreuz bis zum Knauf, lange gerade Parierstangen mit Knöpfen, breiter Klingenansatz mit zwei Löchern, dahinter eine schmale, einschneidige Klinge. Das Rankenmuster ist frei erfunden.
// Regel 9: Segel (17 breit) und Parierstange (25 lang) sind größer als der Richtwert, denn genau daran erkennt man das Vorbild; das Segel ist durchbrochen, die Stange nur 1 bis 2 dick.
AT3ARSENALBILD.neu('nw015',{
 satz:'The right hand gets the applause. This one gets the kidneys.',
 spitze:28,
 flaechen:[[10,-3,18,7]],
 male(z,q){const R='#15171c',H='#f7fbfb',L='#c6d1d6',M='#8e9ca6',D='#566470',K='#38434e',G='#dda640',N='#ffe9a4',B='#8a5c1f',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[a,e]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<28&&!S.has((x+a)+','+(y+e)))z.pix(x+a,y+e,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // Klinge: breiter Ansatz mit zwei Löchern, dann schmal, Rücken oben, Schneide unten
  for(let x=9;x<28;x++){const o=x<14?-2:x<22?-1:0,u=x<14?2:x<19?2:x<25?1:0;for(let y=o;y<=u;y++)p(x,y,y===u?H:y===o?(x<14?L:D):x<14?M:L)}
  p(11,-1,R);p(11,1,R);p(13,0,G);p(14,0,D);p(15,0,D);p(16,0,D);p(17,0,D);p(18,-1,L);p(27,0,H);p(14,-2,L);rand();
  // Griff aus Draht, Knauf
  for(let x=-12;x<7;x++)for(let y=-1;y<2;y++)p(x,y,y<0?(x%2?L:M):y?(x%2?D:K):x%2?M:D);
  for(let x=-16;x<-12;x++)for(let y=-2;y<3;y++)if(x>-16&&x<-13||Math.abs(y)<2)p(x,y,y<-1?H:y<0?L:y<1?M:y<2?D:K);p(-15,-1,H);rand();
  // Segel: Rand aus hellem Stahl, innen Ranken mit Löchern, in der Mitte eine goldene Rippe
  for(let x=-12;x<7;x++){const h=Math.round(1+(x+12)*7/18);for(let y=-h;y<=h;y++){const a=Math.abs(y);
    if(a===h||x>5)p(x,y,y<0?H:a===h?M:D);else if(a===h-1&&h>3)p(x,y,y<0?M:K);else if(y===0)p(x,y,x%3?G:N);else if((x+a*2+30)%5<3&&!(a%3===2&&x%2))p(x,y,y<0?((x+a)%3?L:M):(x+a)%3?M:D)}}rand();
  // Kreuz: dünne, gerade Stangen mit Knöpfen
  for(let y=-11;y<12;y++){p(8,y,y<0?H:L);if(Math.abs(y)<5)p(7,y,y<0?L:M)}for(const s of[-1,1]){p(7,s*11,G);p(8,s*11,N);p(9,s*11,B);p(8,s*12,G);p(8,s*10,G);p(8,s*6,G)}p(8,0,N);p(7,0,G);p(9,0,B);rand()}
});
