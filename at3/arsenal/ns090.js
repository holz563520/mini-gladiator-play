// NS090 Klausen Pavise (Turmschild 3). Vorbild: Setzschilde aus dem Zeughaus der Stadt Klausen (Tirol, 2. Hälfte 15. Jh.): Holz mit Leinwand, Kreidegrund und Bemalung, Mittelrinne, oben breiter als unten. Hier mit gemalten Zacken und ausgeklapptem Stützfuß, der unten schräg herausschaut.
(()=>{const w=y=>y<-16?13-[1,3][-17-y]:13-Math.floor((y+16)/9),fuss=(x,y)=>{const m=4+(y-15)*.8;return y>15&&y<=22&&x>=m-2.4&&x<=m+2.4||y>=20&&y<=22&&x>=5&&x<=14};
AT3ARSENALBILD.neu('ns090',{
 satz:'Comes with a spare leg. You will want one.',
 umriss:(x,y)=>{x=Math.round(x);y=Math.round(y);return y>=-18&&y<=16&&Math.abs(x)<=w(y)||y<-17&&y>=-22&&Math.abs(x)<=3||fuss(x,y)},
 vorn(z,q){const f=z.farben,rot=f.stoff==='#854b3e',F=rot?['#a34434','#c4654d','#732c23']:['#33698a','#5490ad','#224a64'],W=['#efe3c2','#fff6dc','#c6b690'],K=['#2c2522','#463a33','#1b1614'],B=[W,F,W,K],D='#2b1d14',G='#d9a941',g='#8f6420';
  z.rect(-14,-23,29,42,D);
  // gemalte Zacken in breiten Bändern, links heller, rechts dunkler
  for(let y=-18;y<=15;y++)for(let x=-w(y);x<=w(y);x++){const a=Math.abs(x),t=Math.abs((a+2)%8-4),i=Math.floor((y+t+40)/5)%4;z.pix(x,y,B[i][a>w(y)-4?(x<0?1:2):0])}
  // Goldrand (eins weiter innen, außen liegt der dunkle Rand) mit Schatten darunter
  for(let y=-17;y<=15;y++){const n=w(y)-1;z.pix(-n,y,'#f1cf74');z.pix(n,y,g);z.pix(-n+1,y,D);z.pix(n-1,y,D)}
  z.rect(-11,-17,23,1,'#f1cf74');z.rect(-10,-16,21,1,D);z.rect(-9,14,19,1,D);z.rect(-9,15,19,1,G);
  // Mittelrinne: vorstehender Kasten mit eigenen Zacken
  z.rect(-4,-22,9,38,D);z.rect(-3,-21,7,37,F[0]);z.rect(-3,-21,2,37,F[1]);z.rect(2,-21,2,37,F[2]);
  for(let y=-15;y<12;y+=9)for(let k=0;k<4;k++){z.rect(-k,y+3-k,1,2,W[0]);z.rect(k,y+3-k,1,2,k>1?W[2]:W[0])}
  z.rect(-3,-21,7,2,G);z.rect(-3,-21,7,1,'#f6dc92');z.rect(-3,-19,7,1,D);z.rect(-3,15,7,1,G);
  // abgeplatzte Farbe: darunter Kreide und Holz
  for(const [x,y,b] of [[-9,9,3],[8,-9,2],[6,10,3]]){z.rect(x,y,b,2,'#a98a62');z.pix(x,y,'#fff6dc');z.pix(x+b-1,y+1,'#6e4f31')}
  // Stützfuß mit Eisenschuh, kommt hinter dem Schild hervor
  for(let y=17;y<=22;y++){const m=Math.round(4+(y-15)*.8);z.rect(m-1,y,3,1,'#8e6539');z.pix(m-1,y,'#bd8d55')}
  z.rect(5,20,10,3,'#5f6c73');z.rect(5,21,10,1,'#b4c1c6')},
 hinten(z,q){const D='#38261a',H='#93704b',h='#b18c60',d='#6d5034';z.rect(-14,-23,29,42,H);
  for(let x=-12;x<=12;x+=4){z.rect(x,-22,1,40,d);z.rect(x+1,-22,1,40,h)}
  z.rect(-13,-13,27,1,D);z.rect(-13,-15,27,2,h);z.rect(-13,12,27,1,D);z.rect(-13,10,27,2,h);for(const x of [-9,8])for(const y of [-15,10])z.pix(x,y,'#d5dee0');
  // hohle Rinne
  z.rect(-4,-22,9,40,'#5a3f29');z.rect(-3,-20,7,37,'#2a1b11');
  // Armriemen und Griff
  z.rect(-7,-4,15,5,D);z.rect(-7,-4,15,3,z.farben.leder);z.pix(-6,-3,'#d5dee0');z.pix(6,-3,'#d5dee0');
  // Stützfuß: oben am Scharnier, liegt schräg über allem
  z.rect(-2,2,6,4,'#4d595f');z.rect(-2,2,6,1,'#b4c1c6');
  z.line(0,5,-4,15,D);for(let o=0;o<3;o++)z.line(1+o,5,-4+o,16,o?'#8e6539':'#c4945b');
  for(let y=15;y<=22;y++){const m=-Math.round(4+(y-15)*.8);z.rect(m-1,y,3,1,'#8e6539');z.pix(m-1,y,'#c4945b')}
  z.rect(-14,20,10,3,'#5f6c73');z.rect(-14,21,10,1,'#b4c1c6')}
})})();
