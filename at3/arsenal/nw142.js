// NW142 Kettle Weight (Streitkolben 0+). Vorbild: römische Marktgewichte aus Basalt, 1. bis 3. Jh.: gedrückte Kugel, oben und unten flach, eingemeißelte Zahl, eiserner Henkel mit Hakenenden, in Blei vergossen. Hier steckt ein Besenstiel im Henkel, mit Lederriemen festgebunden; der flache Boden schlägt zu.
AT3ARSENALBILD.neu('nw142',{
 satz:'Marked ten, weighs nine. The merchant got all ten.',
 spitze:37,
 flaechen:[[21,-9,16,19]],
 male(z,q){const R='#191817',W='#a67c4c',H='#d3a86f',D='#74522f',X='#4b331d',I='#e2c592',S='#565c5e',L='#747c7d',G='#9ba4a3',K='#3c4143',T='#2a2e30',E='#7d4a31',e='#b06d45',k='#4a2b1e',Z='#dcdcca',B='#8e9aa4',b='#c3ced4',C='#8a3a2c',c='#bb5a42',V='#5a231c';
  // Besenstiel: gerade, abgegriffen, hinten rund und mit Loch zum Aufhängen
  z.poly([[-17,-1],[-16,-2],[22,-2],[22,3],[-16,3],[-17,2]],R);z.rect(-16,-1,38,3,W);z.line(-15,-1,21,-1,H);z.line(-15,1,21,1,D);z.pix(-16,0,I);z.pix(-14,0,X);z.pix(-13,0,X);
  z.line(9,0,11,0,D);z.line(-12,0,-10,0,D);
  // Griff: ein Streifen Marktplane darumgewickelt, ein Zipfel hängt
  z.rect(-9,-2,15,5,R);for(let x=-8;x<5;x++)for(let y=-1;y<=1;y++){const s=((x+y+40)%5);z.pix(x,y,s===0?V:s<3?(y<0?c:C):(y<0?'#f1e7cb':y>0?'#b3a684':'#d8ccab'))}
  z.poly([[-9,2],[-6,2],[-7,7],[-10,6]],R);z.rect(-8,2,2,2,C);z.rect(-9,4,2,2,'#d8ccab');
  // Henkel aus Eisen: zwei Bügel um den Stiel herum, dazwischen sieht man durch
  for(const s of[-1,1]){const o=s<0,P=[[12,0],[12,3],[14,6],[17,8],[21,8],[24,7]];
   for(const [g,f] of[[5,R],[3,0]])for(let i=1;i<P.length;i++){const [a,u]=P[i-1],[d,v]=P[i],n=Math.ceil(Math.hypot(d-a,v-u)*2);for(let j=0;j<=n;j++){const x=Math.round(a+(d-a)*j/n),y=Math.round(s*(u+(v-u)*j/n)),h=g>>1;z.rect(x-h,y-h,g,g,f||E)}}
   for(const [a,u,d,v] of[[13,5,16,7],[16,8,21,8]])z.line(a,s*u-1,d,s*v-1,o?e:E);if(!o)z.line(16,9,22,9,k)}
  // Riemen: hält den Henkel am Stiel, kreuzweise, mit Knoten
  z.rect(9,-4,7,9,R);for(let x=10;x<15;x++)for(let y=-3;y<=3;y++)z.pix(x,y,Math.abs(x-12)===Math.abs(y)?I:x===12||y>1?X:D);z.pix(12,0,I);z.line(10,4,8,7,R);z.line(11,4,9,8,D);
  // Stein: gedrückte Kugel, vorn und hinten flach
  const r=[6,8,9,9,10,10,10,10,10,10,10,9,9,8,7,6];r.forEach((h,i)=>{const x=21+i;z.rect(x,-h,1,2*h+1,R);if(i===0||i===15)return;
   for(let y=1-h;y<h;y++){const t=(x-26)*.55+(y+4)*.85,w=(x-28.5)*.5+y*.75;z.pix(x,y,Math.hypot(x-25,y+5)<2.3?G:w<-3.6?L:w<3.2?S:t>12?T:K)}});
  // flacher Boden: helle Kante, abgeschlagene Ecken, vom Zuschlagen blank
  z.line(35,-5,35,4,L);z.line(35,-4,35,-1,G);z.rect(36,-5,1,11,R);z.pix(33,-7,G);z.pix(34,-6,G);z.pix(33,7,L);z.pix(34,6,S);z.pix(23,6,L);
  // Blei, in dem der Henkel sitzt
  for(const y of[-7,7]){z.rect(22,y-1,3,3,B);z.pix(22,y-1,b);z.pix(23,y-1,b);z.pix(24,y+1,K)}
  // eingemeißelte Zehn, in den Kerben noch Kreide, daneben ein Riss
  for(let i=-3;i<=3;i++){z.pix(29+i,i+1,T);z.pix(29-i,i+1,T)}for(let i=-3;i<=3;i++){z.pix(29+i,i,Z);z.pix(29-i,i,Z)}
  z.pix(25,3,T);z.pix(25,4,T);z.pix(26,5,T);z.pix(27,6,T)}
});
