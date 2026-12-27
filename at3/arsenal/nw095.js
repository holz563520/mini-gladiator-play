// NW095 Crowbill Elephant (Axt 5). Vorbild: Zaghnal, Nordindien, 18./19. Jh. (Royal Collection RCIN 37590, Victoria and Albert Museum O84464): dolchartige, gebogene Klinge mit verdickter Spitze gegen Rüstung, an der Wurzel durchbrochen, quer am Stiel; dahinter als Gegengewicht ein Elefantenkopf mit erhobenem Rüssel, Stiel aus Holz mit getriebenem Silber. Goldton und rotes Stirntuch sind erfunden.
AT3ARSENALBILD.neu('nw095',{
 satz:'The elephant never forgets. The beak never asks twice.',
 spitze:32,
 flaechen:[[9,10,19,18]],
 male(z,q){const R='#17130f',W='#6a3b20',V='#a4683a',M='#9fb0b8',L='#d3dfe2',H='#ffffff',D='#55646d',G='#c98c34',N='#ffdf8e',g='#80501c',S='#b9c5ca',s='#76858d',B='#a8322b',I='#f4ecd6';
  // Stiel: Holz, vorn und hinten in getriebenes Silber gefasst
  z.rect(-15,-2,45,5,R);z.rect(-14,-1,43,3,W);z.line(-14,-1,28,-1,V);z.line(-14,1,28,1,'#472512');
  z.rect(3,-1,15,3,S);z.line(3,-1,17,-1,H);z.line(3,1,17,1,s);for(let x=4;x<17;x+=4){z.pix(x,0,s);z.pix(x+1,-1,s);z.pix(x+2,0,s);z.pix(x+1,1,D);z.pix(x+1,0,N)}
  // Griff: roter Samt zwischen Goldringen, Knospe als Knauf
  z.rect(-9,-1,11,3,B);z.line(-9,-1,1,-1,'#d65a48');z.line(-9,1,1,1,'#701d1c');for(let x=-7;x<1;x+=3)z.pix(x,0,N);z.rect(-10,-2,2,5,G);z.pix(-10,-2,N);z.rect(1,-2,2,5,G);z.pix(1,-2,N);
  z.poly([[-20,0],[-18,-2],[-14,-2],[-14,3],[-18,3],[-20,1]],R);z.rect(-17,-1,3,3,G);z.pix(-18,0,G);z.line(-17,-1,-15,-1,N);z.line(-17,1,-15,1,g);
  // Schnabel: breite Wurzel, zieht sich im Bogen zur Hand hin zu, vorn wieder dick
  z.poly([[18,3],[28,3],[29,6],[28,12],[25,18],[21,23],[15,27],[10,28],[10,26],[14,22],[17,17],[18,12],[17,6]],R);
  z.poly([[19,3],[27,3],[28,6],[27,12],[24,18],[20,22],[15,26],[11,27],[15,22],[18,17],[19,12],[18,6]],M);
  // Grat in der Mitte, Hohlseite dunkel, Außenseite blank
  z.line(23,11,22,15,L);z.line(22,15,19,20,L);z.line(19,20,14,25,L);z.line(19,12,18,16,D);z.line(18,16,15,21,D);z.line(20,12,19,16,D);
  z.line(27,8,27,12,H);z.line(27,12,24,17,H);z.line(24,17,20,22,H);z.line(20,22,15,26,H);z.line(15,26,11,27,H);z.line(24,12,23,16,L);
  // durchbrochene Wurzel: Ranken aus Gold, dazwischen Luft
  z.rect(19,4,9,6,G);z.line(19,4,27,4,N);z.line(19,9,27,9,g);z.rect(20,6,2,2,R);z.rect(23,5,1,4,N);z.rect(25,6,2,2,R);z.loch(20,6,2,2);z.loch(25,6,2,2);z.line(18,10,27,10,R);z.pix(23,7,B);
  // Fassung auf dem Stiel, Endkappe
  z.rect(17,-4,13,8,R);z.rect(18,-3,11,6,G);z.line(18,-3,28,-3,N);z.line(18,2,28,2,g);z.line(20,-2,20,1,g);z.line(26,-2,26,1,g);z.pix(23,-1,N);z.pix(22,0,N);z.pix(24,0,N);z.pix(23,1,N);z.pix(23,0,B);
  z.rect(30,-2,2,5,R);z.rect(29,-1,2,3,S);z.pix(30,-1,H);z.pix(30,1,s);
  // Elefantenkopf im Nacken: blickt vom Schnabel weg, Rüssel erhoben, Stoßzähne aus Bein (Zeichnung liegt, wird beim Malen gedreht)
  const F={r:R,G,N,g,w:I,B,e:'#120c08'};[
   '.rrr..........',
   'rGNNr..rrrrrr.',
   'rGrrr.rBBNBBBr',
   'rNr..rGNNNGGGr',
   'rNGr.rNNggggGr',
   '.rNGrGNgNNNNgr',
   '..rNGweNgNNGgr',
   '...rNGGGgNNGgr',
   '.rrrrGGGgNGGgr',
   'rwwwwwGGgGGggr',
   '.rrrrrgGGgggGr',
   '......rrrrrrr.'].forEach((t,v)=>[...t].forEach((k,u)=>{if(F[k])z.pix(29-v,u-16,F[k])}))}
});
