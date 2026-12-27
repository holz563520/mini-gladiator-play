// NW112 Raven and Raven (Doppelaxt 3+). Vorbild: verzierte Prunkäxte der Wikingerzeit und bronzezeitliche Äxte mit Tierköpfen, aus deren Maul die Klinge wächst; die Zusammenstellung mit zwei Rabenköpfen ist erfunden. Einem Raben fehlt ein Auge.
AT3ARSENALBILD.neu('nw112',{
 satz:'They only argue about who gets the eyes.',
 spitze:36,
 flaechen:[[11,12,25,12],[11,-23,25,12]],
 male(z,q){const R='#14171c',M='#8a98a1',N='#b0bdc3',H='#f3f9f8',D='#55636d',F='#2b3340',f='#44536a',g='#6d83a3',B='#c08c3a',C='#f0cc7a',S='#76552a',W='#4b2f22',V='#79513a',X='#2f1c14',A='#d8402f',K='#1f2530';
  // Stiel: dunkle Mooreiche, Silberkappe
  z.rect(-17,-2,48,5,R);z.rect(-16,-1,46,3,W);z.rect(-16,-1,46,1,V);z.rect(-16,1,46,1,X);
  z.rect(-19,-3,4,7,R);z.rect(-18,-2,2,5,M);z.rect(-18,-2,2,1,H);z.rect(-18,2,2,1,D);
  // Griff: schwarzes Leder, Silberdraht
  z.rect(-9,-2,17,5,R);z.rect(-8,-1,15,3,K);z.rect(-8,-1,15,1,f);for(let x=-7;x<6;x+=4){z.pix(x,1,N);z.pix(x+1,0,N);z.pix(x+2,-1,H)}
  for(const s of [-1,1]){const p=a=>a.map(([x,y])=>[x,s>0?y:1-y]),P=(x,y,c)=>z.pix(x,s*y,c),L=(a,b,c,d,k)=>z.line(a,s*b,c,s*d,k);
   // Blatt: flacher Halbmond mit hochgezogenen Hörnern
   z.poly(p([[11,12],[15,15],[20,16],[27,16],[32,15],[36,12],[36,15],[33,20],[28,23],[24,24],[19,23],[14,20],[11,15]]),R);
   z.poly(p([[12,14],[15,16],[20,17],[27,17],[32,16],[35,14],[35,15],[32,19],[28,22],[24,23],[19,22],[15,19],[12,15]]),M);
   L(15,16,20,17,N);L(27,17,31,16,D);L(16,18,20,20,N);L(20,20,27,20,N);L(27,20,31,18,N);
   L(12,14,15,18,H);L(15,18,19,21,H);L(19,21,28,21,H);L(28,21,32,18,H);L(32,18,34,14,H);
   // schmaler Hals, runder Kopf, zerzauste Kehlfedern stehen rechts ab
   z.poly(p([[22,2],[28,2],[27,4],[31,4],[29,6],[32,7],[30,9],[31,11],[28,13],[20,13],[18,11],[17,8],[19,5],[22,4]]),R);
   z.poly(p([[23,2],[27,2],[26,4],[29,5],[28,7],[30,8],[29,9],[29,11],[27,12],[20,12],[19,10],[18,8],[20,6],[23,5]]),F);
   L(23,3,23,4,g);L(20,6,18,8,g);L(19,9,19,10,f);L(22,5,24,5,f);L(26,6,28,8,f);L(26,9,28,11,f);P(28,5,f);P(29,8,g);P(28,11,g);L(24,6,25,7,f);
   // Schnabel: breit an der Wurzel, Oberschnabel mit Haken vor dem Blatt, Unterschnabel kurz, dazwischen steckt das Blatt
   z.poly(p([[19,11],[25,11],[25,14],[23,17],[24,20],[22,21],[20,19],[19,15]]),R);z.poly(p([[20,12],[24,12],[24,14],[22,17],[23,19],[22,20],[21,18],[20,15]]),B);L(20,12,20,15,C);L(21,16,21,18,C);P(22,19,C);L(24,12,23,14,S);P(22,13,R);
   z.poly(p([[26,11],[30,11],[29,14],[27,17],[26,15]]),R);z.poly(p([[26,12],[29,12],[28,14],[27,16],[26,14]]),S);L(26,12,26,13,B);P(27,12,B);
   // Auge: vorn rot in hellem Ring, der andere Rabe hat nur noch eine Narbe
   if(s>0){z.rect(21,7,4,4,R);z.rect(22,8,2,2,A);z.pix(22,8,'#ffc09a')}else{L(20,10,25,7,N);P(22,7,N);P(24,10,N);P(21,8,R);P(24,9,R)}}
  // Hülse zwischen den Hälsen: Silber mit Flechtband
  z.rect(19,-3,12,7,R);z.rect(20,-2,10,5,D);z.rect(20,-2,10,1,H);for(let x=20;x<30;x++){z.pix(x,(x%4<2)?-1:1,N);z.pix(x,0,x%4===1||x%4===3?N:R)}
  z.rect(30,-2,3,5,R);z.rect(30,-1,2,3,M);z.pix(30,-1,H)}
});
