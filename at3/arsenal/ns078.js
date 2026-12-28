// NS078 Ivory Triumph (Scutum 6+). Vorbild: römische Prunkmöbel mit aufgenagelten, geritzten Bein- und Elfenbeinplatten (Rosetten, Lorbeer, Palmetten) und die Stoßzähne, die im Triumphzug als Beute mitliefen (so noch auf dem Barberini-Elfenbein im Louvre). Hier: sechseckiger Schild aus purpurnem Leder mit Beinplatten, zwei Stoßzähne fassen ihn wie eine Leier ein.
(()=>{const zahn=(x,y)=>{const a=Math.abs(x);if(y<-20||y>8)return 9;const t=(8-y)/28;return Math.abs(a-(7.6+2.6*Math.sin(t*Math.PI*.95)))-(t<.1?1+t*15:t<.82?2.6-t*1.1:1.7-(t-.82)*6)}; // ≤ 0: im Stoßzahn
const leib=(x,y)=>{const a=Math.abs(x);return y>=-18&&y<=18&&a<=(y<-6?(y+18)*.6+.4:y<9?7.4:7.4-(y-9)*.66)},drin=(x,y)=>leib(x,y)||zahn(x,y)<=0;
const rand=(x,y)=>{for(let n=1;n<4;n++)if(!leib(x-n,y)||!leib(x+n,y)||!leib(x,y-n)||!leib(x,y+n))return n;return 4};
AT3ARSENALBILD.neu('ns078',{
 satz:'The elephant was in the triumph too. Briefly.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#8c2338','#b8445a','#571426']:['#6a2f80','#9455a6','#41194f'],W='#f3e7c6',w='#d6c194',l='#fffaea',d='#a68c5c',X='#3a2416',G='#e8b84e',H='#fff0b4',g='#a8752a';
  // Purpurleder, Licht links
  for(let y=-19;y<=18;y++)for(let x=-9;x<=9;x++)if(leib(x,y))z.pix(x,y,x<-4?F[1]:x<5?F[0]:F[2]);
  // Kante aus schmalen Beinplättchen mit dunklen Fugen und Goldstiften
  for(let y=-19;y<=18;y++)for(let x=-9;x<=9;x++)if(leib(x,y)&&rand(x,y)===2)z.pix(x,y,(y+60)%5===0?X:(y+60)%5===3?G:x+y*.3<-3?l:x+y*.3<4?W:w);
  // Platte: Zeilen [y, halbe Breite], links hell, rechts und unten Schatten
  const platte=(cx,Z)=>{Z.forEach(([y,b],i)=>{for(let x=-b;x<=b;x++)z.pix(cx+x,y,i===Z.length-1||x===b&&b?w:x===-b||i===0?l:W)})};
  // oben Palmette, unten Zungenblatt
  platte(0,[[-13,0],[-12,1],[-11,1],[-10,2],[-9,3],[-8,3]]);z.line(0,-11,0,-8,d);z.pix(-2,-9,d);z.pix(2,-9,d);
  platte(0,[[7,3],[8,3],[9,3],[10,2],[11,2],[12,1],[13,1],[14,0]]);z.line(0,8,0,12,d);z.pix(-2,9,d);z.pix(2,9,d);
  // Rosette in der Mitte: acht Blätter um einen Goldknopf
  z.kreis(0,-1,5,F[2]);z.kreis(0,-1,4,W);for(let y=-5;y<=3;y++)for(let x=-4;x<=4;x++){const r=Math.hypot(x,y+1);if(r<=4.3&&r>1.6){if((x===0||y===-1||Math.abs(x)===Math.abs(y+1))&&r<3.4)z.pix(x,y,d);else z.pix(x,y,x+y+1<-2?l:x+y+1>2?w:W)}}
  z.kreis(0,-1,1,G);z.pix(-1,-2,H);z.pix(1,0,g);
  // Stoßzähne: rund, Risse, unten in Goldhülsen
  for(let y=-20;y<=8;y++)for(let x=-12;x<=12;x++)if(zahn(x,y)<=0){const s=x<0?-1:1,m=zahn(x-1,y)>0,n=zahn(x+1,y)>0;z.pix(x,y,m?l:n?d:y>4?w:W)}
  for(let y=-20;y<=8;y++)for(let x=-12;x<=12;x++)if(zahn(x,y)>0&&zahn(x,y)<1&&leib(x,y))z.pix(x,y,X);
  for(const [x,y] of [[-10,-9],[10,-5]])z.line(x,y,x,y+2,'#8d7347');
  for(const s of [-1,1]){for(const y of [2,3,4])for(let x=7;x<=12;x++)if(zahn(x,y)<=0)z.pix(s*x,y,y===2?H:y===3?G:g);for(let x=7;x<=12;x++)if(zahn(x,-12)<=0)z.pix(s*x,-12,G)}},
 hinten(z,q){const f=z.farben,W='#7d5534',V='#a37548',D='#573820',X='#2f1c0f',l='#fffaea',E='#efe2bf',w='#cbb584',G='#e8b84e',g='#a8752a',P='#6a2f80',p='#41194f',h='#9455a6';
  for(let y=-19;y<=18;y++)for(let x=-9;x<=9;x++)if(leib(x,y))z.pix(x,y,Math.abs(x)===3?X:x<-3?D:x>4?V:W);
  for(let y=-19;y<=18;y++)for(let x=-9;x<=9;x++)if(leib(x,y)&&rand(x,y)===2)z.pix(x,y,(x+y+60)%4?p:h);
  // Stoßzähne von hinten, mit Goldbändern angeschlagen
  for(let y=-20;y<=8;y++)for(let x=-12;x<=12;x++)if(zahn(x,y)<=0)z.pix(x,y,zahn(x-1,y)>0?w:zahn(x+1,y)>0?l:E);else if(zahn(x,y)<1&&leib(x,y))z.pix(x,y,X);
  for(const y of [-5,3])for(let x=-12;x<=12;x++)if(drin(x,y)&&Math.abs(x)>3){z.pix(x,y,G);z.pix(x,y+1,g)}
  // purpurnes Polster, zwei Riemen
  z.rect(-5,-6,11,11,X);z.rect(-4,-5,9,9,P);z.line(-4,-5,4,-5,h);z.line(-4,3,4,3,p);for(const [x,y] of [[-2,-3],[2,-3],[0,-1],[-2,1],[2,1]])z.pix(x,y,p);
  for(const x of [-6,4]){z.rect(x-1,-8,4,15,X);z.rect(x,-7,2,13,f.leder);z.line(x,-6,x,5,V);z.rect(x,-7,2,1,G);z.rect(x,5,2,1,G)}}
})})();
