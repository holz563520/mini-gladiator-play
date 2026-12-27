// NW053 Celtic Anthropoid (Gladius 4). Vorbild: keltisches Kurzschwert mit Menschengriff, späte Latènezeit, 2. bis 1. Jh. v. Chr. (Typ North Grimston, Salon): Bronzegriff als kleiner Mann, die erhobenen Arme enden in Kugeln, dazwischen der runde Kopf, der Leib ist geringelt, die gespreizten Beine greifen über die Klinge; hier ohne Gesicht. Klinge aus Eisen, leicht blattförmig.
// Regel 9: Arme und Beine spreizen sich 15 weit, weil der kleine Mann das Erkennungszeichen ist; jedes Glied bleibt dafür nur 3 bis 4 dick.
AT3ARSENALBILD.neu('nw053',{
 satz:'His arms are up. It helped him about as much as it will you.',
 spitze:42,
 flaechen:[[13,-4,29,9]],
 male(z,q){const R='#1c1713',B='#b98236',C='#f0c76d',K='#fff2bb',S='#74481a',M='#93a2a8',L='#c0ced1',H='#f5fbf9',D='#5a6a71',T='#74858c';
  const dick=(P,w,c)=>{const h=w>>1;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[e,f]=P[i],n=Math.ceil(Math.hypot(e-a,f-b)*2);for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  const kugel=(x,y,r)=>{const g=(r+1)*(r+1)+.5;for(let v=-r-1;v<=r+1;v++)for(let u=-r-1;u<=r+1;u++){const d=u*u+v*v;if(d>g)continue;const l=u*.7+v;z.pix(x+u,y+v,d>r*r+.8?R:l<-1.2?C:l<1.3?B:S)}z.pix(x-(r>1?1:0),y-1,K)};
  // Klinge: am Ansatz schmal, vorn etwas breiter, lange Spitze, Grat in der Mitte
  z.poly([[9,-3],[17,-3],[29,-4],[36,-3],[42,0],[42,1],[36,4],[29,5],[17,4],[9,4]],R);
  z.poly([[10,-2],[17,-2],[29,-3],[36,-2],[41,0],[41,1],[10,1]],L);z.poly([[10,0],[41,0],[41,1],[36,3],[29,4],[17,3],[10,3]],T);
  z.line(12,-2,18,-2,H);z.line(19,-2,29,-3,H);z.line(30,-3,36,-2,H);z.line(37,-1,41,0,H);z.line(12,2,20,2,M);z.line(21,3,33,3,M);z.line(11,0,37,0,D);z.line(14,-1,30,-1,M);
  // Schmiedezeichen: Goldpunkt mit Mondsichel, wie auf keltischen Klingen
  z.pix(17,-1,C);z.pix(19,-1,C);z.pix(20,0,C);z.pix(19,1,C);
  // Beine: greifen gespreizt über den Klingenansatz, Füße als Kugeln
  for(const s of[-1,1]){dick([[5,s],[8,s*3],[11,s*6]],4,R)}for(const s of[-1,1]){const P=[[5,s],[8,s*3],[11,s*6]];dick(P,2,s<0?B:S);z.line(6,s<0?-3:1,10,s<0?-7:5,s<0?C:B);kugel(12,s*6,1)}
  // Arme: erhoben, mit Reif am Handgelenk
  for(const s of[-1,1]){const P=[[-6,s],[-9,s*4],[-15,s*6]];dick(P,3,R);dick(P,1,s<0?C:B);z.pix(-9,s*4,K);z.pix(-12,s*5,S);kugel(-16,s*6,1)}
  // Leib: drei Ringe, dazwischen eingezogen
  z.rect(-6,-2,12,5,R);z.rect(-6,-1,12,3,B);z.line(-6,-1,5,-1,C);z.line(-6,1,5,1,S);for(const x of[-4,-1,2,5]){z.pix(x,-1,S);z.pix(x,0,S);z.pix(x,1,R);z.pix(x-1,-1,K)}
  // Hals und Kopf, glatt, ohne Gesicht
  z.rect(-10,-1,4,3,R);z.rect(-10,0,4,1,B);z.pix(-8,0,C);kugel(-13,0,1);z.rect(-15,-1,1,3,R);z.rect(-14,-1,3,3,B);z.pix(-14,-1,K);z.pix(-13,-1,C);z.pix(-14,0,C);z.pix(-12,1,S);z.pix(-13,1,S)}
});
