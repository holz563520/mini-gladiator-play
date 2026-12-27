// NW079 Sutton Hoo (Langschwert 6++). Vorbild: Schwert aus dem Schiffsgrab von Sutton Hoo, England, frühes 7. Jh. (British Museum 1939,1010.95): breite Klinge aus verdrillten Eisenstäben mit Schlangenmuster, die nur wenig schmaler wird, Knauf wie ein Dreispitz aus Gold mit roten Granaten in Stegen, kurze Parier und Knaufplatte aus Holz zwischen Goldblechen, zwei Goldklammern mit Filigran am Griff. Das Holz ist vergangen, seine Farbe ist erfunden, ebenso die beiden Granatknöpfe am Klingenansatz: Sie saßen im Original auf der Scheide.
AT3ARSENALBILD.neu('nw079',{
 satz:'He was buried with a ship, a feast and this. You get a pit.',
 spitze:50,
 flaechen:[[13,-5,37,11]],
 male(z,q){const R='#17161b',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#f4f9fa',L='#c3ced4',M='#8c9aa3',D='#56646e',T='#38434c',B='#e6ae3a',N='#fff2ac',b='#a06a1c',C='#c22335',c='#ff7a72',k='#6c0f1d',W='#7c4f2f',w='#a8744a',V='#4a2c1a';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<50&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: breit, Schneiden fast gleichlaufend, vorn ein langer Spitzbogen (oben und unten versetzt abgestuft)
  for(let x=12;x<50;x++){const o=x<33?4:x<41?3:x<45?2:x<48?1:0,u=x<26?4:x<38?3:x<44?2:x<48?1:0;for(let y=-o;y<=u;y++)p(x,y,y===-o?H:y===u?(x>40?L:M):y<0?L:M)}
  // Schlangenmuster: zwei Schlangen laufen gegeneinander versetzt durch die Klinge, Kopf vorn
  for(let x=13;x<42;x++){const s=[0,1,1,1,0,-1,-1,-1][x%8],v=x<38?1:0;p(x,s+v,T);p(x,s+v-1,x%8<4?H:D);if(x<35){const t=[0,-1,-1,-1,0,1,1,1][x%8];p(x,t-2,x%2?D:T)}}
  p(42,0,T);p(43,0,T);p(43,-1,T);p(42,-1,C);rand();
  // Griff: Holz, zwei Goldklammern mit Filigran
  for(let x=-7;x<7;x++)for(let y=-1;y<2;y++)p(x,y,y<0?w:y?V:(x%3?W:V));for(const x of[-5,-4,3,4])for(let y=-2;y<3;y++)p(x,y,y<0?N:y>1?b:(x+y)%2?b:B);rand();
  // Parier und Knaufplatte: Holz zwischen zwei Goldblechen
  for(const [a,h] of[[8,6],[-11,5]])for(let i=0;i<3;i++)for(let y=-h;y<=h;y++){if(i!==1&&y===h&&a>0||i!==1&&y===-h&&a>0)continue;p(a+i,y,i!==1?(y<-2?N:y>2?b:B):y===-h||y===h?B:y<0?w:y>2?V:W)}
  for(const y of[-4,4]){p(9,y,N)}for(const y of[-3,3])p(-10,y,N);rand();
  // Knauf: Dreispitz aus Gold, Granate in Stegen
  [[-12,4],[-13,4],[-14,3],[-15,2],[-16,1]].forEach(([x,h])=>{for(let y=-h;y<=h;y++)p(x,y,y===-h||x===-16?N:y===h?b:(x+y)%2?B:y<0?c:y>1?k:C)});rand();
  // Granatknöpfe am Ansatz der Klinge
  for(const y of[-2,2]){z.rect(13,y-1,3,3,B);z.pix(14,y,C);z.pix(13,y-1,N);z.pix(15,y+1,b);z.pix(14,y-1,c)}}
});
