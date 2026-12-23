// NS064 Oplontis Rectangle (Scutum 1). Vorbild: das rechteckige, halbrund gewölbte Scutum der frühen Kaiserzeit; Blitze und Adlerflügel wie auf den Schilden der Trajanssäule. Einziges erhaltenes Stück: Dura-Europos (um 256), 105 × 41 cm, verleimtes Holz mit Haut bezogen.
(()=>{const e=x=>Math.round(x*x*.07); // Wölbung: man sieht den halben Zylinder leicht von unten, alle Kanten laufen im selben Bogen
AT3ARSENALBILD.neu('ns064',{
 satz:'Curved, so the arrows hit somebody else.',
 umriss:(x,y)=>Math.abs(x)<=8.5&&y>=-18+e(x)&&y<=13+e(x),
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#a23a2f','#c0563f','#832b26','#5e1f1e']:['#2f6070','#467f8c','#254c5b','#1b3743'],G='#e3b450',g='#a9792f',H='#ffe39a',M='#c39243',m='#7d5826',W='#efe3c4',w='#bfa983',E='#939da2',S='#4f5a60',L='#dde4e3',X='#2a3237';
  const p=(x,y,c)=>z.pix(x,y+e(x),c);
  for(let x=-9;x<=9;x++){z.rect(x,-19,1,40,x<-6?F[2]:x<-4?F[0]:x<-1?F[1]:x<4?F[0]:x<6?F[2]:F[3]);
   // Messingkante, innen eine schmale Schattenlinie
   p(x,-17,x<2?H:M);p(x,-16,F[3]);p(x,12,x<-2?M:m);p(x,11,F[3])}
  for(let y=-17;y<=12;y++){p(-7,y,y<4?H:M);p(7,y,m)}
  // Blitz nach oben und unten, daneben je ein Flügelpaar: h = halbe Breite, wird gespiegelt
  const B=['g......','gg.....','g.g....','g...ww.','g.wwwwd','gwwdwdw','gwdwdw.','g.wdw..','g..w...'];
  for(const t of [-1,1])for(let i=0;i<B.length;i++)for(let a=0;a<7;a++){const c=B[i][a],y=t<0?-15+i:10-i;if(c==='.')continue;for(const s of a?[-1,1]:[1]){const x=s*a;p(x,y,c==='g'?(a?g:G):c==='d'?w:x>3?w:W)}}
  // Zackenblitze links und rechts vom Buckel
  for(const s of [-1,1]){p(s*4,-2,G);p(s*5,-3,G);p(s*5,-1,g);p(s*6,-2,G);p(s*4,0,G);p(s*5,1,G);p(s*6,0,g)}
  // Buckel: Eisenplatte mit runder Kuppel
  z.rect(-3,-6,7,8,X);z.rect(-3,-6,6,7,S);z.kreis(0,-2,2,E);z.pix(-1,-3,L);z.pix(0,-3,L);z.pix(-1,-2,L);z.pix(1,-1,S);z.pix(-3,-6,L);z.pix(3,-6,E);z.pix(-3,1,E);z.pix(3,1,E)},
 hinten(z,q){const f=z.farben,W='#94683f',V='#b5875a',D='#6d4a2b',X='#4a301c',p=(x,y,c)=>z.pix(x,y+e(x),c);
  // innen hohl: Schatten in der Mitte, Leisten längs und quer in derselben Wölbung
  for(let x=-9;x<=9;x++){z.rect(x,-19,1,40,Math.abs(x)<3?D:x>4?V:W);p(x,-17,'#c39243');p(x,12,'#7d5826')}
  for(const x of [-5,5])z.rect(x,-15,1,30,X);
  for(const y of [-11,-10,7,8])for(let x=-7;x<=7;x++)p(x,y,y===-11||y===7?V:X);
  z.rect(-3,-6,7,8,X);z.kreis(0,-2,2,'#22180f');z.rect(-6,-3,13,3,X);z.rect(-6,-3,13,2,f.leder);for(let x=-2;x<3;x+=2)z.line(x,-3,x,-2,X);z.line(-6,-3,-4,-3,V)}
})})();
