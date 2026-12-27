// NW276 Mercury's Errand (Wurfspeer 5+). Erfunden, nach den Flügeln an Helm, Schuhen und Stab römischer Botenfiguren aus Bronze: leichter Wurfspieß aus hellem Eschenholz, hinter der schmalen Spitze ein Paar kleiner, gegossener Bronzeflügel mit drei Reihen Federn, Wurfriemen aus rotem Leder, am Ende ein Siegel wie an einem Brief.
AT3ARSENALBILD.neu('nw276',{
 satz:'Delivered to the chest. No signature required.',
 spitze:41,
 flaechen:[[26,-4,15,9]],
 male(z,q){const R='#1d1712',W='#c9a873',V='#ecd5a4',X='#8d6b3f',M='#a9b8bf',L='#dbe6e9',H='#ffffff',D='#5b6b74',G='#c98f36',N='#ffe39a',g='#85541c',S='#a8322b',s='#e0705a',P='#5c9a86';
  // Schaft: schlank, hinten und vorn verjüngt
  z.poly([[-21,-1],[-18,-2],[27,-2],[27,3],[-18,3],[-21,2]],R);z.rect(-19,-1,46,3,W);z.line(-19,-1,26,-1,V);z.line(-19,1,26,1,X);for(const x of [-13,13,17,22])z.pix(x,0,X);
  // Siegel am Ende: rotes Wachs in einer Bronzekappe
  z.rect(-23,-2,5,5,R);z.rect(-22,-1,3,3,G);z.line(-22,-1,-20,-1,N);z.pix(-20,1,g);z.pix(-22,0,S);z.pix(-23,0,s);
  // Wurfriemen in der Hand, das lose Ende schlaff darunter
  z.rect(-8,-2,16,5,R);z.rect(-7,-1,14,3,S);for(let x=-6;x<7;x+=3)z.line(x,1,x+1,-1,s);z.line(-7,1,6,1,'#7a211d');z.line(8,-1,8,1,G);z.pix(8,-1,N);z.line(-9,-1,-9,1,G);z.pix(-9,-1,N);
  // Flügel: Schwungfedern nach hinten, vorn die runde Kante; unten dieselben im Schatten
  const F={r:R,G,N,g,P},U={N:G,G:'#a87129',g:'#643d12'};[
   'rrrr............',
   'rNNGrrrr........',
   '.rrgGNNNrrr.....',
   'rrrrrrgGGNNrr...',
   'rNNGGrrrgGGNNr..',
   '.rrgGGGGrgGGGNr.',
   '..rrrrgGGGrGGNNr',
   '...rNGGrrgGgPGNr',
   '....rrrgGGGGGGGr'].forEach((t,j)=>[...t].forEach((k,i)=>{if(!F[k])return;z.pix(12+i,j-11,F[k]);z.pix(12+i,11-j,U[k]||F[k])}));
  // Muffe aus Bronze, an der die Flügel sitzen
  z.rect(18,-3,10,7,R);z.rect(19,-2,8,5,G);z.line(19,-2,26,-2,N);z.line(19,2,26,2,g);z.line(21,-1,21,1,g);z.line(24,-1,24,1,g);z.pix(22,0,N);z.pix(23,0,P);
  // Spitze: schmales Weidenblatt mit Grat
  z.poly([[27,-2],[29,-2],[32,-4],[36,-3],[41,0],[41,1],[36,4],[32,5],[29,3],[27,3]],R);
  z.poly([[27,-1],[30,-1],[32,-3],[36,-2],[40,0],[40,1],[36,3],[32,4],[30,2],[27,2]],M);z.poly([[30,-1],[32,-3],[36,-2],[40,0],[30,0]],L);
  z.line(32,-3,35,-2,H);z.line(36,-1,40,0,H);z.line(28,0,38,0,H);z.line(31,2,35,2,D);z.line(36,1,38,1,D);z.line(28,1,31,1,D)}
});
