// NW054 Flyssa Short (Gladius 4+). Vorbild: Flissa der Iflissen (Kabylei, Algerien), 19. Jh., hier in der kurzen Form: einschneidig, Rücken gerade, die Schneide zieht sich hinter dem Heft ein, schwillt an und läuft in eine lange Nadelspitze aus; keine Parierstange; achtkantiger Griff in getriebenem Messing, Knauf als Tierkopf (Kamel) mit Ohr und offenem Maul; Reihen aus Messingdreiecken in der Klinge.
AT3ARSENALBILD.neu('nw054',{
 satz:'The camel can go a week without a drink. The blade cannot.',
 spitze:42,
 flaechen:[[11,-4,31,11]],
 male(z,q){const R='#1a1714',M='#a3b1b7',L='#d0dadc',H='#fbfffd',D='#56646c',G='#e0aa45',N='#ffe49a',g='#9a6a24',X='#5c3b14',T='#b8402f',B='#2e6f72';
  // Klinge, Spalte für Spalte: u = unterster Bildpunkt der Schneide, o = Rücken
  const u=[3,3,3,2,1,1,1,1,1,2,3,4,4,4,4,4,3,3,3,2,2,2,2,1,1,1,1,1,1,1,0,0,0],o=x=>x<30?-2:x<37?-1:0;
  for(let i=0;i<33;i++){const x=9+i,a=o(x);z.rect(x,a-1+(x>39?1:0),1,u[i]-a+3-(x>39?1:0),R)}
  for(let i=0;i<32;i++){const x=9+i,a=o(x),b=u[i];for(let y=a;y<=b;y++)z.pix(x,y,y===b?H:y===a?D:y===b-1&&b-a>3?L:M)}z.pix(41,0,H);
  // Kehlung unter dem Rücken, darunter die Messingbänder: Dreiecke, Punkte, in der Welle ein Stern
  z.line(12,-1,29,-1,L);
  for(let x=12;x<31;x+=3){z.pix(x,0,G);z.pix(x+1,-1,N);z.pix(x+1,0,g)}for(let x=33;x<37;x+=2)z.pix(x,0,G);
  z.pix(21,2,G);z.pix(22,1,N);z.pix(22,3,g);z.pix(23,2,G);z.pix(22,2,T);z.pix(19,2,g);z.pix(25,2,g);
  // Fuß der Klinge: Messingzwinge statt einer Parierstange
  z.rect(6,-4,4,9,R);z.rect(7,-3,2,7,G);z.line(7,-3,7,3,N);z.pix(8,-2,g);z.pix(8,0,T);z.pix(8,2,g);z.pix(8,3,g);
  // Griff: getriebenes Messing, achtkantig, Felder mit Rauten
  z.rect(-9,-2,16,5,R);z.rect(-9,-1,16,3,G);z.line(-8,-1,6,-1,N);z.line(-8,1,6,1,g);z.pix(6,-2,G);z.pix(6,2,g);
  for(const x of [-6,-2,2]){z.pix(x,0,X);z.pix(x+1,0,B);z.pix(x+2,0,X)}
  // Kamelkopf: Stirn und Ohr oben, lange Schnauze nach unten und vorn zur Hand, Maul offen
  const F={r:R,G,N,g,X,T,w:'#fff6da'};[
   '..rrr.....',
   '.rNGrrr...',
   'rNNNNNNrr.',
   'rNGrwGGGr.',
   'rNGGGGGgr.',
   'rNGGGGgr..',
   'rGGGGGgr..',
   '.rGXGGGgr.',
   '.rGGgrrrr.',
   '.rGGrTr...',
   '..rGGGgr..',
   '...rrrr...'].forEach((t,j)=>[...t].forEach((k,i)=>{if(F[k])z.pix(i-16,j-5,F[k])}))}
});
