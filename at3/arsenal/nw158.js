// NW158 Iron Pinecone (Streitkolben 6+). Vorbild: neuassyrische Würdekolben des 9. Jh. v. Chr.; ein Steinkopf aus Tarbisu (British Museum, BM 131128) sitzt auf einem Eisenstiel, hat eine Bronzekappe und ovale Schuppen in Relief wie ein Zapfen. Löwenköpfe sind assyrischer Schmuck jener Zeit.
// Beides an einem Stück ist erfunden: Ein Löwe aus Bronze hält den Zapfen im Rachen. Der Zapfen ist Bronze, nur Stiel und Kern sind Eisen (daher der Name).
AT3ARSENALBILD.neu('nw158',{
 satz:'The lion has carried it for ages. He would like you to have it.',
 spitze:37,
 flaechen:[[17,-13,20,27]],
 male(z,q){const R='#20130b',W='#fff0b8',L='#eebf62',M='#c98b34',D='#8c5520',S='#54300f',I='#4b555c',i='#8d9aa0',k='#2b3238',P='#5f9a83',A='#1f4f8c',a='#6ba4dd',Z='#fbf3da',r='#8f2320';
  // Stiel aus Eisen, Griff mit blauem Leder und Bronzeringen
  z.rect(-13,-2,22,5,R);z.rect(-12,-1,20,3,I);z.line(-12,-1,7,-1,i);z.line(-12,1,7,1,k);
  z.rect(-9,-1,13,3,'#28385a');for(let x=-8;x<3;x+=3){z.line(x,1,x+2,-1,'#4f6b9c');z.pix(x+1,1,'#18233c')}
  for(const x of[-10,4]){z.rect(x-1,-3,4,7,R);z.rect(x,-2,2,5,M);z.pix(x,-2,W);z.pix(x+1,-2,L);z.line(x,2,x+1,2,S)}
  // Knauf: kleiner Bronzekegel
  z.poly([[-18,-1],[-15,-4],[-12,-4],[-12,5],[-15,5],[-18,2]],R);z.poly([[-17,0],[-15,-3],[-13,-3],[-13,4],[-15,4],[-17,1]],M);z.line(-15,-3,-14,-3,W);z.line(-16,-1,-14,-1,L);z.line(-15,3,-14,3,S);
  // Zapfen: dunkle Bronze mit Patina, Schuppe für Schuppe, von der Spitze nach hinten übereinandergelegt; die äußeren stehen ab
  z.poly([[16,-6],[24,-8],[30,-5],[34,-1],[34,2],[30,6],[24,9],[16,7]],R);
  const FO=['.###..','##LL#.','#LMMH#','#MMD#.','.###..'],K1={'#':R,L:'#b7b06a',M:'#7d8450',H:'#f3eec0',D:'#48543a'},K2={'#':R,L:'#8f9560',M:'#5f6d49',H:'#c9cc98',D:'#33402f'};
  for(const[x,Y]of[[31,[0]],[28,[-4,0,4]],[25,[-6,-2,2,6]],[22,[-8,-4,0,4,8]],[19,[-6,-2,2,6]]])for(const y of Y)FO.forEach((r,j)=>[...r].forEach((c,i)=>{if(c!=='.')z.pix(x+i,y+j-2,(y<3?K1:K2)[c])}));
  z.pix(36,0,R);z.pix(35,0,'#fffce0');z.rect(36,0,1,1,'#fffce0');
  // Löwe: dunkle Mähne in Zotten hinter hellem Gesicht, der Rachen fasst den Zapfen
  z.poly([[5,-2],[6,-6],[9,-10],[12,-9],[14,-12],[17,-11],[17,-8],[16,10],[12,11],[9,9],[6,7],[5,3]],R);
  z.poly([[6,-2],[7,-5],[9,-8],[12,-8],[13,0],[13,9],[10,8],[7,6],[6,3]],D);
  for(const[x,y]of[[8,-6],[6,-3],[6,1],[7,4],[9,7]]){z.line(x,y,x+4,y,M);z.line(x+1,y+1,x+4,y+1,S)}
  z.rect(13,-11,3,3,M);z.line(13,-11,15,-11,W);z.pix(14,-10,S);
  // Oberkiefer mit Stirn und Nase, Unterkiefer
  z.poly([[11,-8],[19,-9],[22,-8],[23,-5],[21,-3],[16,-4],[14,0],[14,2],[16,6],[21,5],[22,7],[19,10],[13,10],[11,6]],R);
  z.poly([[12,-7],[19,-8],[21,-7],[22,-5],[20,-4],[15,-5],[13,0],[13,2],[15,7],[20,6],[21,7],[18,9],[13,9],[12,6]],L);
  z.line(12,-7,19,-7,W);z.line(12,6,13,8,M);z.line(14,8,18,8,M);z.line(12,-3,12,4,M);
  z.rect(20,-7,2,2,S);z.rect(15,-6,3,2,R);z.pix(16,-6,a);z.pix(16,-5,A);
  z.line(14,-2,14,4,r);z.line(15,-3,15,5,'#5a1010');z.rect(19,-4,2,3,R);z.line(19,-4,19,-2,Z);z.pix(16,-3,Z);z.rect(18,3,2,3,R);z.line(18,3,18,5,Z);z.pix(16,5,Z)}
});
