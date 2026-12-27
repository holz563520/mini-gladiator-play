// NW138 Royal Kiribati (Keule 6+). Vorbild: Haifischzahnwaffen aus Kiribati (Gilbertinseln), 19. Jh. (Horniman 11.178, Museums Victoria 168271, Te Papa): Holz der Kokospalme, durchbohrte Zähne von Tiger- und Sandhai, mit Kokosfaser und Menschenhaar festgenäht, an den Kanten und in weiteren Reihen darauf; Abzweigungen am Griff, ebenfalls mit Zähnen besetzt. Erfunden sind die Prunkteile: Perlmutt auf dem Blatt und die Federn am Griffende.
// Regel 9: Die Abzweigungen vor der Hand sind samt Zähnen 21 breit, weil sie zu den Vorbildern gehören und den Umriss machen; sie bleiben dünner als das Blatt.
AT3ARSENALBILD.neu('nw138',{
 satz:'Three rows of teeth and royal table manners.',
 spitze:29,
 flaechen:[[8,-9,21,19]],
 male(z,q){const R='#140d0b',P=['#331a12','#59301c','#86502c','#b87a48'],Z='#fffbe8',z2='#cdc6a8',z3='#8f8a74',K='#d8bd83',k='#8d6b3c',M=['#7fd0c4','#e6d5ef','#a9b6ea','#f4fff6'],F='#1d1c2b',f='#4c5480',W='#e9e4d8';
  // Federn: eine schwarze, eine weiße, hängen hinter dem Griffende
  z.poly([[-13,1],[-16,7],[-17,12],[-16,16],[-13,13],[-11,8],[-11,2]],'#5e5a63');z.poly([[-13,2],[-15,7],[-16,12],[-15,14],[-13,12],[-12,8],[-12,2]],W);z.line(-13,3,-15,11,'#a9a39a');z.pix(-13,9,'#5e5a63');
  z.poly([[-14,0],[-17,0],[-20,4],[-21,9],[-20,13],[-17,11],[-15,7],[-13,3]],R);z.poly([[-15,1],[-17,1],[-19,5],[-20,9],[-19,11],[-17,9],[-15,5],[-14,3]],F);z.line(-16,2,-19,10,f);z.pix(-15,7,R);z.pix(-19,11,W);z.pix(-19,10,W);z.pix(-20,11,W);
  // Zahn: Dreieck, unten breit, Schatten auf einer Seite; s = Richtung, v = Neigung nach vorn
  const zahn=(x,y,s)=>{z.poly([[x-2,y],[x+1,y+s*4],[x+3,y+s*4],[x+3,y]],R);z.rect(x-1,Math.min(y,y+s),4,2,z2);z.line(x,y+s*2,x+2,y+s*2,Z);z.pix(x+2,y+s*3,Z);z.pix(x+2,y+s,Z);z.pix(x-1,y,z3)};
  // Abzweigungen: geschwungen nach vorn, außen mit kleinen Zähnen
  for(const s of[-1,1]){z.poly([[3,0],[7,0],[8,s*5],[11,s*8],[13,s*11],[9,s*10],[5,s*7]],R);z.line(5,s*3,7,s*6,P[2]);z.line(6,s*3,8,s*6,P[3]);z.line(7,s*7,10,s*9,P[2]);
   for(const[x,y]of[[2,4],[3,7],[6,9]]){z.rect(x-1,s*y-1,4,3,R);z.pix(x,s*y,Z);z.pix(x+1,s*y,z2)}}
  // Zahnreihen an beiden Kanten, dann das Blatt darüber
  for(const x of[11,15,19,23]){zahn(x,x>20?-4:-5,-1);zahn(x,x>20?4:5,1)}
  z.poly([[4,-2],[9,-3],[13,-5],[22,-5],[26,-3],[29,0],[29,1],[26,4],[22,6],[13,6],[9,4],[4,3]],R);z.poly([[4,-1],[9,-2],[13,-4],[22,-4],[25,-2],[27,0],[27,1],[25,3],[22,5],[13,5],[9,3],[4,2]],P[1]);
  z.line(9,-2,13,-4,P[3]);z.line(13,-4,21,-4,P[3]);z.line(22,-3,26,0,P[3]);z.line(13,4,21,4,P[0]);
  // Naht aus Kokosfaser und Haar
  for(let x=12;x<24;x+=2){z.pix(x,-3,K);z.pix(x,3,k)}
  // Mittlere Reihe: Zähne liegen nach vorn, dazwischen Perlmutt
  for(const x of[11,16,21]){z.poly([[x-1,-2],[x+4,0],[x+4,1],[x-1,3]],R);z.line(x,-1,x,1,z2);z.line(x+1,-1,x+2,0,Z);z.pix(x+1,0,Z);z.pix(x+1,1,z3);z.pix(x+3,0,Z)}
  for(const[x,y,i]of[[14,-2,0],[15,2,1],[19,-2,2],[20,2,0],[24,-1,1],[8,0,3],[7,0,0]])z.pix(x,y,M[i]);z.pix(27,0,Z);z.pix(26,1,z2);z.pix(26,0,Z);
  // Griff: Kokosschnur, dunkle Bänder aus Haar, Perlmuttknopf
  z.rect(-13,-2,18,5,R);for(let x=-12;x<4;x++)for(let y=-1;y<2;y++)z.pix(x,y,x===-8||x===-3||x===2?'#2c1b1c':(x+y+20)%3===0?k:y<1?K:k);
  z.rect(-16,-3,5,7,R);z.rect(-15,-2,3,5,M[0]);z.pix(-15,-2,M[3]);z.pix(-14,-1,M[1]);z.pix(-13,1,M[2]);z.pix(-14,2,M[2]);z.pix(-15,0,M[1])}
});
