// NW120 Both Sides of the Argument (Doppelaxt T, Turnierpreis). Frei erfunden, ohne Vorbild: oben ein schwarzes Blatt voller Zacken, unten ein weißes, glatt und rund. Dazwischen sitzt in einem Goldring eine halb schwarze, halb weiße Scheibe, die sich beim Ausholen dreht und im Sieg weiterläuft.
AT3ARSENALBILD.neu('nw120',{
 satz:'Hears both sides. Removes one.',
 spitze:36,
 flaechen:[[7,7,29,17],[7,-24,29,17]],
 male(z,q){const R='#0b0c11',G='#dba63c',C='#ffeda6',g='#8d5f1d',B='#2b2e3a',b='#4c5266',k='#1b1d26',E='#c3cbe0',W='#e9e4d6',w='#bcb39d',v='#8d836d',K='#ffffff';
  const P=new Map(),p=(x,y,c)=>P.set(x+','+y,[x,y,c]);
  const F=Q=>{const S=new Set();for(let y=0;y<26;y++)for(let x=0;x<42;x++){let n=0;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],c=Q[j];if((a[1]>y+.5)!==(c[1]>y+.5)&&x+.5<(c[0]-a[0])*(y+.5-a[1])/(c[1]-a[1])+a[0])n^=1}if(n)S.add(x+','+y)}return S};
  // Stiel: Ebenholz und Elfenbein, ineinander verdreht; Goldringe, Knauf halb und halb
  for(let x=-14;x<33;x++)for(let y=-1;y<2;y++){const h=(((x-y*2)%8)+8)%8<4;p(x,y,h?(y<0?b:y?k:B):(y<0?K:y?w:W))}
  for(const x of[-10,7,13,29])for(let y=-2;y<3;y++)p(x,y,y<-1?C:y>1?g:G);
  for(let x=-18;x<-12;x++){const h=x<-17||x>-14?2:3;for(let y=-h;y<=h;y++)p(x,y,x===-13||x===-18&&!y?G:y<0?(y===-h?b:B):y===h?w:W)}
  // Spitze vorn: oben schwarz, unten weiss
  for(let x=30;x<35;x++){const h=[2,2,2,1,0][x-30];for(let y=-h;y<=h;y++)p(x,y,y<0?(y===-h?E:B):y?w:K)}
  // schwarzes Blatt: Zacken nach allen Seiten
  const S=F([[17,5],[25,5],[25,9],[29,9],[34,6],[32,11],[31,14],[34,20],[27,18.5],[21,24],[15,18.5],[8,20],[11,14],[10,11],[8,6],[13,9],[17,9]]);
  for(const a of S){const[x,y]=a.split(',').map(Number),r=!S.has(x+','+(y+1))||!S.has((x+(x<21?-1:1))+','+y);p(x,-y,r&&y>8?E:!S.has(x+','+(y-1))?k:(x+y)%7===0?b:x<21?b:B)}
  for(const[x,y]of[[21,12],[21,13],[21,14],[21,15],[21,16],[18,12],[17,13],[24,12],[25,13],[19,14],[23,14]])p(x,-y,G);p(21,-17,C);
  // weisses Blatt: ein ruhiger Mond
  const T=F([[17,5],[25,5],[25,8],[28,10],[32,9],[35,12],[33,17],[28,21],[21,23],[14,21],[9,17],[7,12],[10,9],[14,10],[17,8]]);
  for(const a of T){const[x,y]=a.split(',').map(Number),r=!T.has(x+','+(y+1))||y>10&&!T.has((x+(x<21?-1:1))+','+y),r2=!T.has(x+','+(y+2));p(x,y,r?K:r2?w:!T.has(x+','+(y-1))?v:(x-21)+(y-14)*1.4>10.5?w:W)}
  for(const[x,y]of[[21,12],[20,13],[22,13],[19,14],[23,14],[18,15],[24,15],[20,17],[21,18],[22,17],[15,14],[27,14]])p(x,y,G);p(21,15,g);p(21,14,g);
  // Goldring um die Scheibe; die Scheibe selbst malt lebt
  for(let y=-7;y<8;y++)for(let x=-7;x<8;x++){const e=Math.hypot(x,y);if(e<7.4)p(21+x,y,e>5.2?(e>6.6?(x+y<0?G:g):x+y<-3?C:G):y<0?B:W)}
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,c]of P.values())z.pix(x,y,c);
  for(let y=-5;y<6;y++)for(let x=-5;x<6;x++){const e=Math.hypot(x,y);if(e>4.6&&e<5.3)z.pix(21+x,y,R)}},
 // Die Scheibe in der Nabe: hebt der Mann die Axt, dreht sie sich mit doppelter Geschwindigkeit gegen den Schwung; im Sieg läuft sie langsam weiter. Zeilenweise gemalt, höchstens 22 Rechtecke.
 lebt(c,t,p){const a=-2*(p.angle||0)+(p.sieg?t*3:0)+.5,nx=Math.cos(a),ny=Math.sin(a);
  for(let y=-4;y<5;y++){const h=y*y>9?2:y*y>4?3:4;let s=-1,m=0;for(let x=-h;x<=h+1;x++){const v=x>h?-1:x*nx+y*ny>0?1:0;if(v!==s){if(s>=0){c.fillStyle=s?'#f4f0e4':'#23252f';c.fillRect(21+m,y,x-m,1)}s=v;m=x}}}
  c.fillStyle='#e0ac42';c.fillRect(21,0,1,1)}
});
