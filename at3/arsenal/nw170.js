// NW170 Hedgehog Maul (Hammer 3). Vorbild: würfelförmige Keulenköpfe mit Pyramidenspitzen, Osteuropa 11. bis 13. Jh., hier zum schweren zweihändigen Hammer vergrößert: ein Eisenwürfel, auf jeder Fläche drei mal drei geschmiedete Pyramiden, Eschenstiel mit Eisenfedern. Kopf so groß, weil man ihn genau an diesem Igelwürfel erkennt; auf einem Stachel steckt noch ein Herbstblatt.
AT3ARSENALBILD.neu('nw170',{
 satz:'Cute name. Do not pet it.',
 spitze:40,
 flaechen:[[19,-14,21,8],[19,7,21,8],[33,-7,7,15]],
 male(z,q){const R='#17191c',M='#78848b',L='#a9b6bb',H='#eef6f5',D='#4f5a61',X='#333b41',W='#a27444',V='#d0a26a',S='#6d4826',B='#4a2f22',E='#80553a',K='#2b1a13',G='#b98f45',C='#ecd08a',F='#c98a2b',f='#e9bd55',N='#7d4f1a';
  // Stiel: Esche, in der Faust mit Leder umwickelt, hinten eine Eisenkappe
  z.rect(-19,-2,39,5,R);z.rect(-18,-1,37,3,W);z.line(-18,-1,18,-1,V);z.line(-18,1,18,1,S);z.line(-14,0,-11,0,S);z.line(8,0,11,0,S);z.pix(10,-1,W);
  z.rect(-10,-2,16,5,R);z.rect(-9,-1,14,3,B);for(let x=-9;x<5;x+=4){z.line(x,1,x+2,-1,E);z.pix(x+3,1,K);z.pix(x+3,0,K)}z.line(3,3,1,6,R);z.line(4,3,2,6,E);
  z.poly([[-21,-2],[-20,-3],[-17,-3],[-17,4],[-20,4],[-21,3]],R);z.rect(-20,-2,2,5,M);z.pix(-20,-2,H);z.pix(-19,-2,H);z.line(-20,2,-19,2,X);
  // Eisenfedern, mit zwei Nieten auf dem Stiel
  z.poly([[10,0],[12,-2],[19,-3],[19,4],[12,3]],R);z.rect(12,-1,7,3,M);z.line(12,-1,18,-1,L);z.line(12,1,18,1,D);z.pix(11,0,M);z.pix(13,0,C);z.pix(16,0,C);z.pix(14,0,X);z.pix(17,0,X);
  // Stacheln ringsum: erst alle Umrisse, dann alle Füllungen, damit keiner den Nachbarn anfrisst
  const B2=[2,2,1,1,0],O=[];for(const c of[-5,0,5]){O.push([26+c,-8,0,-1],[26+c,8,0,1],[34,c,1,0]);if(c)O.push([18,c,-1,0])}
  for(const[x,y,a,b]of O){for(let k=0;k<5;k++){const h=B2[k]+1;a?z.rect(x+a*k,y-h,1,2*h+1,R):z.rect(x-h,y+b*k,2*h+1,1,R)}z.pix(x+5*a,y+5*b,R)}
  for(const[x,y,a,b]of O)for(let k=0;k<5;k++){const h=B2[k];for(let j=-h;j<=h;j++){const u=x+a*k+(a?0:j),v=y+b*k+(a?j:0);z.pix(u,v,k===4?H:j<0?(b>0?M:L):j>0?(b<0?D:X):a<0?M:b>0?L:H)}}
  // Würfel: neun Pyramiden schauen uns an, jede mit vier Seiten, Licht von links oben
  z.rect(18,-8,17,17,R);
  for(const c of[-5,0,5])for(const r of[-5,0,5])for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const a=Math.abs(i),b=Math.abs(j);z.pix(26+c+i,r+j,!i&&!j?'#ffffff':a===b?(i<0&&j<0?H:i>0&&j>0?R:M):b>a?(j<0?L:X):(i<0?M:D))}
  // Rostnasen und ein stumpf geschlagener Stachel
  z.pix(23,7,N);z.pix(28,2,N);z.pix(33,-3,N);z.pix(21,5,L);z.pix(20,5,M);
  // das Blatt, das er im Vorbeigehen aufgespießt hat
  ['...NNN...','..NfffN..','NNfFNfFN.','NfFNFFFfN','.NNFFFNFN','N..NNNNN.'].forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.')z.pix(15+x,y-16,c==='N'?N:c==='F'?F:f)}));z.pix(21,-12,H)}
});
