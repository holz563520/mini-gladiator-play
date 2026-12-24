// NW167 Tetsubo Maul (Hammer 2). Vorbild: Tetsubo oder Kanabo, Japan, Mittelalter: meist mannshohe Keule, achtkantig, zum Ende hin dicker, mit Eisen beschlagen und in Reihen mit stumpfen Warzen besetzt, um Rüstungen einzudrücken. Hier sitzt das Eisenfass auf einem langen, mit Schnur umwickelten Stiel.
AT3ARSENALBILD.neu('nw167',{
 satz:'Subtlety was also on offer. Nobody bought it.',
 spitze:40,
 flaechen:[[14,-9,26,7],[14,2,26,8]],
 male(z,q){const R='#191d20',M='#66727a',L='#8f9ca3',H='#c9d3d6',D='#454f56',X='#2f373c',W='#5b3a28',V='#8c5f40',S='#3a2419',C='#a33c31',O='#d0634d',U='#6d241e',B='#b08a48',G='#e6c884';
  // Stiel: dunkle Eiche
  z.rect(-15,-2,35,5,R);z.rect(-14,-1,33,3,W);z.line(-14,-1,18,-1,V);z.line(-14,1,18,1,S);
  // Eisenschuh mit Ring am Ende
  z.rect(-18,-3,5,7,R);z.rect(-17,-2,3,5,M);z.line(-17,-2,-15,-2,H);z.line(-17,2,-15,2,D);
  // Griff: rote Schnur, kreuzweise, zwischen zwei Messingringen
  z.rect(-10,-2,17,5,R);z.rect(-9,-1,15,3,C);for(let x=-9;x<6;x+=3){z.pix(x,1,U);z.pix(x+1,0,S);z.pix(x+2,-1,O);z.pix(x,-1,O)}
  for(const x of [-11,6]){z.rect(x-1,-3,4,7,R);z.rect(x,-2,2,5,B);z.line(x,-2,x+1,-2,G)}
  // Warzen am Rand zuerst, damit sie aus dem Fass wachsen: einzeln, mit Luft dazwischen, unten versetzt
  const h=x=>x<19?3:x<29?4:5;
  for(const x of [19,26,33]){const k=h(x);z.rect(x-1,-k-4,4,4,R);z.rect(x,-k-3,2,3,L);z.pix(x,-k-3,H);z.pix(x+1,-k-2,D)}
  for(const x of [15,22,29,36]){const k=h(x);z.rect(x-1,k+1,4,4,R);z.rect(x,k+1,2,3,D);z.pix(x,k+2,M);z.pix(x,k+1,M)}
  // Eisenfass: lang, achtkantig, vorn am dicksten, Ende abgekantet
  z.poly([[12,-4],[19,-4],[20,-5],[29,-5],[30,-6],[37,-6],[40,-3],[40,4],[37,7],[30,7],[29,6],[20,6],[19,5],[12,5]],R);
  for(let x=13;x<39;x++){const k=x>37?3:x>36?4:h(x);for(let y=-k;y<=k;y++)z.pix(x,y,y===-k?H:y===-k+1?L:y<=0?M:y<k-1?'#56626a':y<k?D:X)}
  z.line(38,-3,38,3,D);
  // Bänder an Ansatz und Mitte
  for(const x of [13,24]){const k=h(x);z.line(x,-k,x,k,L);z.line(x+1,-k,x+1,k,X);z.pix(x,-k,H)}
  // Warzen auf der Fläche: zwei versetzte Reihen, je Licht und Schatten
  for(const [x,y] of [[20,-2],[29,-2],[34,-2],[17,1],[27,1],[32,2]]){z.rect(x,y,2,2,L);z.pix(x,y,H);z.pix(x+2,y+1,X);z.pix(x+1,y+2,X);z.pix(x+2,y+2,X)}}
});
