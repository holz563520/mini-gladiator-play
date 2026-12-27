// NW254 Paddle Sword (Zweihänder 4+). Vorbild: Kriegsmesser und Würdeschwerter aus dem Kongobecken: Klinge ohne Parierstange, am Heft schmal mit rautenförmigen Löchern, dann zu einem breiten Ruderblatt mit geschwärzter Ritzzeichnung geweitet; Holzgriff mit Kupferdraht, runder Knauf voller Messingnägel (Penn Museum AF1995A). Hier auf Zweihänderlänge gestreckt (erfunden).
AT3ARSENALBILD.neu('nw254',{
 satz:'Up the creek, and very much with a paddle.',
 spitze:55,
 flaechen:[[10,-9,45,19]],
 male(z,q){const R='#17161a',G=new Map,p=(x,y,c)=>G.set((x+60)*200+y+60,[x,y,c]),H='#f3f9f8',L='#c2ced3',M='#94a3ab',D='#65747e',T='#333e47',U='#ffeaa0',B='#e2ad42',b='#96641f',K='#d4794a',k='#8a4125',W='#6b3f22',w='#94602f',V='#40230f';
  const rand=()=>{for(const [x,y] of G.values())for(const [a,e] of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<54&&!G.has((x+a+60)*200+y+e+60))z.pix(x+a,y+e,R);for(const [x,y,c] of G.values())z.pix(x,y,c);G.clear()};
  // Klinge: halbe Breite je Bildpunkt ab x = 8, schmaler Hals, dann das Blatt
  const F=[3,3,2,2,2,2,2,2,2,2,2,2,2,2,3,3,3,3,3,4,4,4,4,5,5,5,6,6,6,7,7,7,7,7,7,7,7,7,6,6,5,5,4,3,2,1,0];
  F.forEach((h,i)=>{const x=8+i,g=(F[i+1]??0)<h||i>36;for(let y=-h;y<=h;y++){const a=Math.abs(y);p(x,y,a===h||(i>40&&a>=h-1)?(y<0||i>38?H:L):h>4&&a===h-1?(y<0?L:M):y<0?(i>20&&(x+y)%9===0?L:M):y===0?(i<40?D:M):i>20&&(x-y)%8===0?M:D)}});
  // Ritzzeichnung, geschwärzt: Mittelrippe, Zickzack und Punktreihe
  for(let x=29;x<48;x++){p(x,0,T);const k=(x-29)%6,o=3+(k<3?-k+1:k-4);if(x>32&&x<47){p(x,-o,T);p(x,o,T)}}for(const x of[30,33,36,39,42,45]){p(x,-1,b);p(x,1,b)}
  for(const [x,y] of[[48,0],[49,-1],[49,1],[50,0],[49,0]])p(x,y,x===49&&!y?U:B);rand();
  // Rautenlöcher im Hals
  for(const x of[13,18,23]){z.pix(x-2,0,T);z.pix(x+2,0,L);for(const s of[-1,1]){z.pix(x,s*2,s<0?L:M);z.pix(x-1,s,T);z.pix(x+1,s,s<0?T:L)}z.pix(x,-1,T);z.pix(x,1,L);z.loch(x-1,0,3,1)}
  // Griff: dunkles Holz, zwei Bünde Kupferdraht, Rohhaut am Übergang
  for(let x=-14;x<8;x++)for(let y=-1;y<2;y++)p(x,y,y<0?w:y?V:W);for(const a of[-13,1])for(let x=a;x<a+6;x++)for(let y=-1;y<2;y++)p(x,y,x%2?(y<0?'#f0a878':y?k:K):k);
  for(const x of[-6,-4,-2])p(x,0,U);for(let x=6;x<10;x++)for(let y=-3;y<4;y++)if(x<9||Math.abs(y)<3)p(x,y,x===7?(y<0?'#dcc190':'#a5844f'):x===6?(y<0?B:b):y<0?'#b9955c':'#7a5b31');rand();
  // Knauf: Scheibe mit Messingnägeln
  for(let y=-4;y<5;y++)for(let x=-3;x<4;x++){const d=Math.hypot(x/3.6,y/4.5);if(d<=1)p(-17+x,y,x+y<-2?w:x+y>3?V:W)}
  for(const [x,y] of[[-17,-3],[-19,-1],[-15,-1],[-19,2],[-15,2],[-17,3]]){p(x,y,y<0?U:B)}p(-17,0,U);p(-16,0,B);p(-17,1,B);p(-16,1,b);rand()}
});
