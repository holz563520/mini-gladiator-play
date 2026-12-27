// NW108 Half-Moon Pair (Doppelaxt 2+). Vorbild: Halbmondäxte des Vorderen Orients, 16.–18. Jh. (Tabar mit Mondklinge), hier doppelt und so weit eingerollt, dass die Hörner fast den Stiel berühren (Doppelform erfunden).
AT3ARSENALBILD.neu('nw108',{
 satz:'Two new moons. The night in between is yours.',
 spitze:36,
 flaechen:[[10,4,26,14],[10,-17,26,14]],
 male(z,q){const R='#1f2329',M='#8d9aa1',N='#a9b6bb',H='#f0f7f6',D='#56636b',W='#5b3a28',V='#8b6042',X='#38221a',G='#c4954a',C='#eccb85',S='#80592b',L='#26443f',T='#3f7067';
  // Stiel: dunkles Holz, schlank, Endkappe aus Messing, vorn kleine Zwiebel
  z.rect(-18,-2,48,5,R);z.rect(-17,-1,46,3,W);z.rect(-17,-1,46,1,V);z.rect(-17,1,46,1,X);
  z.rect(-19,-3,4,7,R);z.rect(-18,-2,2,5,G);z.rect(-18,-2,2,1,C);z.rect(-18,2,2,1,S);
  // Griff: grünes Leder, zwei Messingringe
  z.rect(-9,-2,17,5,R);for(let x=-8;x<7;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x+y+20)%4===0?T:L);for(const x of [-10,7]){z.rect(x,-1,1,3,G);z.pix(x,-1,C)}
  // zwei Halbmonde: äußerer Kreis minus innerer Kreis, Hörner enden knapp vor dem Stiel
  const drin=(x,y,g)=>{const a=Math.hypot(x-22.5,y-5),b=Math.hypot(x-22.5,y-3.2);return y>=(g?4:5)&&a<=11.6+g&&b>=8.2-g},hals=(x,y,g)=>y>=2&&y<=12&&Math.abs(x-22.5)<=(y<5?3:y<9?1.6:2.6)+g;
  for(const s of [1,-1]){
   for(let y=2;y<=18;y++)for(let x=9;x<=36;x++)if(drin(x,y,.95)||hals(x,y,1))z.pix(x,s*y,R);
   for(let y=2;y<=17;y++)for(let x=10;x<=35;x++){const m=drin(x,y,0),h=hals(x,y,0);if(!m&&!h)continue;const a=Math.hypot(x-22.5,y-5);z.pix(x,s*y,m?(a>10.5?H:a>9.6?N:(s>0?x<22:x>22)?M:D):(x<22?N:x>23?D:M))}
   // durchbrochene Punkte im Mond, Messingniet am Hals
   for(const [x,y] of [[16,12],[29,12],[19,14],[26,14]])z.pix(x,s*y,R);z.pix(22,s*6,C);z.pix(23,s*6,G)}
  // Auge: Messinghülse mit Rillen
  z.rect(17,-3,12,7,R);z.rect(18,-2,10,5,G);z.rect(18,-2,10,1,C);z.rect(18,2,10,1,S);for(const x of [19,26])z.rect(x,-1,1,3,S);z.rect(22,-1,2,3,R);z.pix(22,0,C);
  z.rect(29,-2,4,5,R);z.rect(30,-1,2,3,G);z.pix(30,-1,C)}
});
