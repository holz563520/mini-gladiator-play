// NW189 Ranseur (Speer 2+). Vorbild: Runka (rawcon, ranseur), Italien, 15.–16. Jh.: lange schmale Mittelspitze mit Grat, am Fuß zwei kürzere, flache Seitenarme, die sich nach vorn biegen und Klingen fangen; achteckige Tülle, Federn, darunter eine Quaste, damit das Blut nicht an die Hände läuft.
AT3ARSENALBILD.neu('nw189',{
 satz:'Two arms to catch the blade, one tooth to finish the talk.',
 spitze:49,
 flaechen:[[30,-14,19,28]],
 male(z,q){const R='#191a1d',M='#8d9aa1',L='#bcc8cc',H='#f3f9f8',D='#5b6870',X='#3a454c',W='#7d5433',V='#ad7b4c',S='#4c301d',B='#2f4a3c',b='#527560',K='#1a2d24',G='#c79a45',g='#f1d58d',o='#7f5c22',T='#a8342e',t='#6c1d1c',c='#d9694f';
  // Stiel mit eiserner Fußspitze
  z.rect(-17,-2,40,5,R);z.rect(-16,-1,38,3,W);z.line(-16,-1,21,-1,V);z.line(-16,1,21,1,S);z.line(-14,0,-12,0,S);
  z.poly([[-23,0],[-20,-2],[-16,-3],[-14,-3],[-14,4],[-16,4],[-20,3]],R);z.rect(-18,-1,3,3,M);z.line(-21,0,-18,0,L);z.line(-18,-1,-16,-1,H);z.line(-18,2,-16,2,X);
  // Griff: grünes Leder mit Messingringen
  z.rect(-10,-2,19,5,R);z.rect(-9,-1,17,3,B);for(let x=-8;x<7;x+=4){z.line(x,1,x+2,-1,b);z.pix(x+3,0,K);z.pix(x+3,1,K)}z.rect(-10,-1,1,3,G);z.pix(-10,-1,g);z.rect(8,-1,1,3,G);z.pix(8,-1,g);
  // Quaste unter der Tülle: rote Fäden, nach hinten gekämmt
  z.poly([[21,-4],[21,5],[14,6],[12,4],[13,2],[11,1],[13,-1],[12,-3],[14,-5]],R);z.poly([[20,-3],[20,4],[15,5],[13,4],[14,2],[12,1],[14,-1],[13,-3],[15,-4]],T);
  for(const [y,e] of [[-3,14],[-1,14],[1,13],[3,14]]){z.line(19,Math.round(y*.7),e,y,c);z.line(19,Math.round(y*.7)+1,e+1,y+1,t)}
  z.rect(19,-3,3,7,R);z.rect(20,-2,1,5,G);z.pix(20,-2,g);z.pix(20,2,o);
  // Tülle: achteckig, mit Messingkragen
  z.poly([[21,-3],[30,-2],[30,3],[21,4]],R);z.poly([[22,-2],[30,-1],[30,2],[22,3]],M);z.line(22,-2,29,-1,H);z.line(22,0,29,0,L);z.line(22,2,29,1,X);z.rect(27,-3,2,7,G);z.rect(27,-3,2,1,g);z.rect(27,3,2,1,o);
  // Seitenarme: Halbmond, flach, außen und innen scharf, Spitzen nach vorn
  for(const s of [-1,1]){const p=(P,c)=>z.poly(P.map(([x,y])=>[x,s<0?-y+1:y]),c);
   p([[29,1],[34,1],[34,4],[36,7],[39,9],[43,10],[43,11],[38,13],[34,12],[31,8],[29,4]],R);
   p([[30,2],[33,2],[33,4],[35,8],[38,10],[41,10.6],[38,12],[35,11],[32,8],[30,4]],s<0?L:M);
   const y=v=>s<0?-v:v;z.line(30,y(3),31,y(6),s<0?H:D);z.line(31,y(6),34,y(10),s<0?H:D);z.line(34,y(10),37,y(11),s<0?H:X);z.line(37,y(11),41,y(10),H);z.line(33,y(4),34,y(7),s<0?D:H);z.line(34,y(7),37,y(9),s<0?D:H)}
  // Mittelspitze: schmales Blatt mit Grat, zuerst kaum schmaler, dann lang zulaufend
  const h=x=>x<33?1:x<36?2:x<43?2:x<47?1:0;
  for(let x=29;x<49;x++)z.rect(x,-h(x)-(x>47?0:1),1,2*h(x)+(x>47?1:3),R);
  for(let x=30;x<49;x++){const n=h(x);for(let y=-n;y<=n;y++)z.pix(x,y,y===0?(x>45?H:X):y===-n?H:y===n?L:y<0?L:D)}
  z.line(31,0,33,0,G);z.pix(31,0,g)}
});
