// NW347 Goat's Foot (Armbrust 2). Vorbild: spanische Jagdarmbrust des 16. Jh. mit Geißfuß (gafa de pata de cabra): langer, sehr schlanker Schaft aus Birnbaum mit Einlagen aus Hirschhorn, kurzer blauer Stahlbogen mit roten Wollquasten, vorn ein Hängering; auf dem Schaft sitzt der stählerne Spannhebel, seine gebogene Gabel stützt sich auf zwei Zapfen, die Klaue greift die Sehne, der Griff steht hoch.
AT3ARSENALBILD.neu('nw347',{
 satz:'Easy on the back. Yours, anyway.',
 spitze:33,
 flaechen:[[22,-6,11,13]],
 male(z,q){const R='#1c1614',W='#8c5630',V='#bb8150',H='#dba672',X='#5b341d',N='#efe5c8',U='#b3a27c',S='#4a5b68',M='#7f95a1',G='#dbe8ea',D='#33414b',A='#c23a2c',P='#e8745a',B='#c79a45',L='#8b979b',K='#565f64';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Hängering vorn
  z.poly([[27,-2],[29,-4],[31,-4],[33,-2],[33,3],[31,5],[29,5],[27,3]],R);z.line(29,-3,31,-3,G);z.line(32,-2,32,2,M);z.line(29,4,31,4,S);z.loch(29,-1,2,4);
  // Stahlbogen: flach, erst an den Enden stark gekrümmt
  for(const s of [-1,1]){const p=[[24,0],[24,s*7],[22,s*13],[18,s*18],[13,s*21],[11,s*22]];rund(p,4,R);rund(p,2,S);for(let i=1;i<p.length;i++)z.line(p[i-1][0],p[i-1][1],p[i][0],p[i][1],i<4?M:G);
   for(const y of [9,11])z.pix(23,s*y,B);z.rect(10,s*22-1,3,3,N);z.pix(10,s*22,U);
   // Wollquaste am Bogen
   z.poly([[25,s*5-2],[28,s*5-2],[29,s*5],[28,s*5+2],[25,s*5+2]],R);z.rect(25,s*5-1,3,3,A);z.pix(26,s*5-1,P);z.pix(27,s*5,P)}
  // Abzugsstange: lang und dünn unter dem Schaft
  z.line(-3,3,-5,7,R);z.line(-2,3,-4,7,R);z.line(-5,7,-17,9,R);z.line(-4,9,-17,10,R);z.line(-4,8,-17,9,L);z.line(-3,4,-4,7,L);z.pix(-17,9,G);
  // Schaft: schlank und gerade, hinten ein wenig höher
  z.poly([[-21,-3],[-10,-3],[27,-3],[27,3],[4,4],[-6,4],[-12,3],[-21,2]],R);z.poly([[-20,-2],[26,-2],[26,2],[4,3],[-6,3],[-12,2],[-20,1]],W);
  z.line(-19,-2,25,-2,H);z.line(-19,-1,-13,-1,V);z.line(2,-1,24,-1,V);z.line(-19,1,-13,1,X);z.line(3,2,25,2,X);
  // Einlagen aus Hirschhorn: Pfeilbahn, Rauten, Endkappe
  z.line(0,-2,25,-2,N);for(const x of [5,10,15]){z.line(x-1,1,x+1,1,N);z.pix(x,0,N);z.pix(x,2,U)}z.rect(-20,-2,2,4,N);z.pix(-19,1,U);z.pix(-17,0,N);z.pix(-15,0,N);
  // Verschnürung, die den Bogen hält
  for(const x of [20,22]){z.line(x,-3,x+1,3,N);z.pix(x+1,2,U)}
  // Nuss aus Horn
  z.poly([[-7,-3],[-5,-4],[-3,-4],[-2,-2],[-2,2],[-4,3],[-6,3],[-7,1]],R);z.poly([[-6,-2],[-5,-3],[-4,-3],[-3,-2],[-3,1],[-4,2],[-5,2],[-6,1]],N);z.pix(-4,1,U);
  // Geißfuß: Griffstange mit Knauf, Gabel über den Zapfen, Klaue an der Sehne
  const g=[[-9,-12],[-7,-17],[-8,-22]],f=[[-12,1],[-14,-4],[-13,-9],[-9,-12]],k=[[-9,-12],[-6,-9],[-4,-4]];
  rund(g,4,R);rund(f,4,R);rund(k,3,R);rund(g,2,K);rund(f,2,K);z.line(-9,-14,-8,-17,G);z.line(-8,-18,-9,-21,L);z.line(-14,-4,-13,-9,G);z.line(-13,-9,-9,-12,L);z.line(-9,-12,-6,-9,L);z.line(-6,-9,-4,-4,L);
  z.poly([[-11,-24],[-9,-26],[-7,-26],[-5,-24],[-5,-22],[-7,-20],[-9,-20],[-11,-22]],R);z.rect(-10,-24,5,3,B);z.rect(-9,-25,3,5,B);z.pix(-9,-24,'#f4dc98');
  z.rect(-11,-14,4,4,R);z.rect(-10,-13,2,2,B);z.rect(-14,-1,4,4,R);z.rect(-13,0,2,2,G);z.rect(-5,-5,3,3,R);z.pix(-4,-4,G)}
});
