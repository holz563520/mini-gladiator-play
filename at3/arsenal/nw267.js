// NW267 Angon (Wurfspieß 2). Vorbild: der Hakenspieß der Franken, 5. bis 7. Jh., mannslang und fast zur Hälfte Eisen: kurze Tülle mit Bindringen, langer dünner Hals, kleine kantige Spitze mit zwei Widerhaken. Er sollte im Schild stecken bleiben, der Eisenhals verhindert das Abhacken.
AT3ARSENALBILD.neu('nw267',{
 satz:'Goes in easily. Coming out was never discussed.',
 spitze:50,
 flaechen:[[20,-6,30,13]],
 male(z,q){const R='#1e1a18',W='#8d6238',V='#c0935a',X='#5e3f24',M='#9aa6ab',K='#eef4f5',D='#56626a',L='#54402c',P='#8a6a45',B='#b08a48',G='#e6c884';
  // Eschenschaft mit Eisenschuh
  z.poly([[-22,0],[-18,-2],[-15,-2],[-15,3],[-18,3],[-22,1]],R);z.rect(-19,-1,4,3,D);z.line(-20,0,-16,0,M);z.line(-18,-1,-16,-1,K);
  z.rect(-15,-2,24,5,R);z.rect(-15,-1,24,3,W);z.line(-14,-1,8,-1,V);z.line(-14,1,8,1,X);z.pix(-11,0,X);z.pix(6,0,X);
  // Wicklung an der Hand: grober Hanf
  z.rect(-5,-2,10,5,R);z.rect(-5,-1,10,3,L);for(let x=-5;x<5;x+=2)z.line(x,1,x+1,-1,P);
  // Tülle: läuft vom Schaft in den Hals zu, zwei Bindringe aus Bronze
  z.poly([[8,-3],[14,-3],[20,-1],[20,2],[14,4],[8,4]],R);z.rect(9,-2,5,5,M);z.rect(14,-1,4,3,M);z.line(9,-2,13,-2,K);z.line(14,-1,17,-1,K);z.line(9,2,13,2,D);z.line(14,1,17,1,D);
  for(const x of [9,12]){z.line(x,-2,x,2,B);z.pix(x,-2,G)}
  // langer dünner Eisenhals
  z.rect(18,-1,26,3,R);z.line(18,0,44,0,M);for(const x of [20,21,27,33,34])z.pix(x,0,K);for(const x of [24,30,37])z.pix(x,0,D);
  // Spitze mit Widerhaken, kurz genug, dass sie beim Treffer ganz im Mann verschwindet
  // je Spalte [x, außen, innen]: hinten zwei freie Haken, vorn die geschlossene Spitze auf der Achse
  const H=[[41,5,5],[42,5,4],[43,4,3],[44,4,2],[45,3,0],[46,2,0],[47,1,0],[48,1,0],[49,0,0]];
  for(const [x,o,i] of H)for(const s of [-1,1])for(let y=i;y<=o;y++)z.rect(x-1,s*y-1,x>48?2:3,3,R);
  z.line(20,0,43,0,M);for(const x of [27,33,34,40])z.pix(x,0,K);
  for(const [x,o,i] of H)for(let y=i;y<=o;y++){z.pix(x,y,y===o&&x<48?D:'#76838a');z.pix(x,-y,y===o?K:M)}
  z.line(43,0,49,0,K)}
});
