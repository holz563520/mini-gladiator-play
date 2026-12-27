// NW074 Takoba (Langschwert 4+). Vorbild: Schwert der Tuareg aus Sahara und Sahel: gerade, breite Klinge mit runder Spitze und drei schmalen Hohlkehlen, die mittlere am längsten, dazu eingeschlagene Halbmonde; tiefe kastenförmige Parierstange aus Blech, mit geprägtem Leder bezogen und mit Messing beschlagen; flacher Knauf mit gestufter Pyramide aus Messing und Kupfer. Das Eisen am Heft ist überall bedeckt, weil man es nicht anfassen mochte. Der Kasten ist dicker als der Richtwert, daran erkennt man die Takoba.
AT3ARSENALBILD.neu('nw074',{
 satz:'He never touches iron with bare hands. He makes others do it.',
 spitze:53,
 flaechen:[[15,-6,38,13]],
 male(z,q){const R='#1b1a1e',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#f6fbfb',L='#cbd6da',M='#9fadb4',D='#6d7c85',T='#46535c',U='#ffeaa6',B='#e0ae45',b='#9c6c22',K='#d8835a',k='#93482b',V='#8c3328',v='#b9503e',x0='#561c18';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<53&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: breit, langsam schmaler, Spitze rund geschliffen
  for(let x=14;x<53;x++){const h=x<28?4:x<46?3:x<50?2:x<52?1:0;for(let y=-h;y<=h;y++)p(x,y,y===-h||x>50?H:y===h?(x<46?D:L):y<0?L:M);if(h===4||h===3)p(x,h,x%2?M:L)}
  // drei Hohlkehlen, oben dunkel, darunter Lichtkante
  for(let x=14;x<45;x++){p(x,0,T);if(x<34){p(x,-2,D);p(x,2,D)}}for(let x=14;x<34;x++)p(x,1,L);p(45,0,D);
  // Halbmonde, einer je Seite der langen Kehle
  for(const [x,y] of[[37,-2],[36,-1],[39,-1],[38,-2],[41,1],[42,2],[43,2],[44,1]])p(x,y,b);rand();
  // Griff: rotes Leder, Messinghülsen
  for(let x=-6;x<7;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+20)%4===0?x0:y<0?v:y?x0:V);for(const x of[-6,-5,5,6])for(let y=-2;y<3;y++)p(x,y,y<0?U:y>1?b:B);rand();
  // Parierkasten: Leder mit Prägung, Messing an Ober- und Unterkante und als Mittelplatte
  for(let y=-7;y<8;y++)for(let x=7;x<14;x++){const e=x===7||x===13,a=Math.abs(y);p(x,y,a>=6?(y<0?(a===7?U:B):a===7?b:B):a<=2?(e?b:y<-1?U:y>1?b:B):e?x0:(x+a)%3===0?x0:y<0?v:V)}
  for(const [x,y] of[[9,0],[10,0],[9,-1],[10,1],[8,0],[11,0]])p(x,y,k);p(9,0,K);p(10,0,K);for(const x of[8,12])for(const y of[-6,6])p(x,y,x0);
  // Ecken des Kastens stehen zur Klinge hin leicht vor
  for(const s of[-1,1]){p(14,s*7,s<0?U:b);p(14,s*6,s<0?B:b)}rand();
  // Knauf: Scheibe, dann Pyramide aus Messing und Kupfer im Wechsel
  for(let y=-5;y<6;y++){p(-8,y,y<-3?U:y>3?b:B);p(-7,y,y<0?B:b)}
  [[-9,3,K,k],[-10,2,B,b],[-11,1,K,k],[-12,1,B,b],[-13,0,U,U]].forEach(([x,h,c,d])=>{for(let y=-h;y<=h;y++)p(x,y,y>0?d:y===-h?(c===K?'#f0ad86':U):c)});
  p(-8,0,x0);p(-8,-2,x0);p(-8,2,x0);rand()}
});
