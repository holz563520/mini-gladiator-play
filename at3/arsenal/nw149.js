// NW149 Bull's Head Mace (Streitkolben 2+). Vorbild: gorz-e gavsar, Iran, 18. bis 19. Jh. (Isabella Stewart Gardner Museum M30c6; Metropolitan Museum 36.25.1882): Rohrstiel aus Stahl, darauf ein hohler Stierkopf mit geschwungenen Hörnern und abstehenden Ohren, mit Gold und Silber eingelegt. Der Stier sieht einen an, wenn die Waffe aufrecht steht, zwischen den Hörnern sitzt ein Stoßknopf.
// Die Hörner sind breiter als bei anderen Kolben (Regel 9): an ihnen erkennt man den Stier.
AT3ARSENALBILD.neu('nw149',{
 satz:'The bull has already lost its head. Now it wants yours.',
 spitze:37,
 flaechen:[[15,-13,22,27]],
 male(z,q){const R='#16181c',M='#7f8d96',L='#b2bfc6',H='#eef6f8',D='#4b5862',S='#333d46',G='#d6a544',N='#ffe6a0',g='#8a6426',K='#e3d8bd',k='#a8987a',T='#6f2f2a';
  // Rohrstiel aus Stahl mit goldenen Ranken, hinten ein Knopf, in der Mitte rotes Leder für die Hand
  z.rect(-14,-2,32,5,R);z.rect(-13,-1,30,3,M);z.line(-13,-1,16,-1,L);z.line(-13,1,16,1,D);z.rect(-16,-3,4,7,R);z.rect(-15,-2,2,5,G);z.pix(-15,-2,N);z.pix(-14,2,g);
  z.rect(-9,-2,15,5,R);z.rect(-8,-1,13,3,T);for(let x=-7;x<5;x+=3)z.line(x,1,x+1,-1,'#a5574a');z.line(-9,-1,-9,1,G);z.line(5,-1,5,1,G);z.pix(-9,-1,N);z.pix(5,-1,N);
  for(const x of[8,11,14]){z.pix(x,0,G);z.pix(x+1,-1,N);z.pix(x+1,1,g)}
  // Kopf von vorn, halb gezeichnet und gespiegelt: Zeile = ein Bildpunkt längs der Waffe (oben die Hörner, unten das Maul mit Goldring), Spalte = Abstand von der Achse; die untere Hälfte liegt im Schatten
  const F={r:R,M:M,m:'#687680',l:H,L:L,D:D,s:S,G:G,N:N,g:g,K:K,k:k,w:'#fffaf0',T:'#b0574a'},DUNKEL={M:'m',L:'M',l:'L',K:'k',N:'G',w:'K'};[
   'lr......rwr...',
   'lr......rwKr..',
   'Grr......rKKr.',
   'GGr......rwKkr',
   'rrrrr....rwKkr',
   'sMsMrrr..rwKkr',
   'GMsMMrGrrwKkr.',
   'NGMMMrGGwKkr..',
   'NGMMMDGGKkr...',
   'GMMLLLLrrrr...',
   'lMLDrrrDrMMrr.',
   'lMMrNGrMDMTTMr',
   'lLMDrrMDrDMMr.',
   'lLMMMMDr.rrr..',
   'lLMMMDr.......',
   'lLMMMr........',
   'LMMMDr........',
   'LMLLLMr.......',
   'MMrrMDr.......',
   'DMrrDDr.......',
   'GDDDDr........',
   'NGrrr.........'].forEach((t,i)=>[...t].forEach((c,y)=>{if(!F[c])return;const x=36-i;z.pix(x,-y,F[c]);if(y)z.pix(x,y,F[DUNKEL[c]||c])}))}
});
