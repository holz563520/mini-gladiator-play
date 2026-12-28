// NS062 Market Stall Awning (Scutum 0+). Vorbild: frei erfunden aus dem Marktstand: vier Lagen gestreiftes Sonnensegel, mit Stricken in einen Holzrahmen gespannt, unten der gezackte Volant. Mehrere Lagen Tuch als Schutz sind alt belegt (Leinenpanzer, Linothorax).
(()=>{const zug=y=>y<-14||y>9?8:8-Math.round(1.45*Math.sin((y+14)/23*Math.PI)), // das Tuch hängt zwischen den Ecken durch
 saum=x=>[11,13,14,14,14,13,11][(Math.round(x)+17)%7], // Volant in Bögen
 drin=(x,y)=>{const a=Math.abs(x);if(y>=-17&&y<=-14)return a<=11.5;if(y<-17)return y>=-20&&a>=6.5&&a<=9.5;if(y>=9)return a<=10.5&&y<=saum(x);return a<=zug(y)+.5};
AT3ARSENALBILD.neu('ns062',{
 satz:'Keeps off the sun. Swords were not discussed.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#ab4132','#cc6a50','#7b2c26']:['#2f7383','#549ca4','#20505f'],C=['#e6d5aa','#f7ebca','#b79f73'],D='#33231a',h=['#94683f','#c0925c','#5e3f26'],R='#d8bd84',r='#8d6f41';
  // Tuch: Streifen laufen mit dem Durchhang, Falten hell und dunkel
  const tuch=(x,y,l)=>{const b=zug(y),u=x/(b+.5)*9,i=Math.floor((u+9.5)/3.8)%2,P=i?F:C,f=Math.sin(u*.9+y*.13)-x*.05;return P[f>.75?1:f<-.7?2:0]};
  for(let y=-14;y<=15;y++)for(let x=-11;x<=11;x++)z.pix(x,y,tuch(x,y));
  // die Ecke ist losgerissen und umgeschlagen: vier Lagen übereinander, jede ein Stück kürzer
  for(let y=-6;y<8;y++)for(let x=-2;x<=8;x++){const t=x*1.1+y-(y&1&&x&1?.6:0);if(t<1||t>12)continue;z.pix(x,y,t<2?D:t<4?'#d79f49':t<5?'#8a5a26':t<7?'#8b9a5c':t<8?'#4f5a35':t<10?'#d9c8a4':'#a08f6c')}
  // Flicken mit groben Stichen, ein Fleck von etwas, das einmal Fisch war
  z.rect(-7,-10,6,6,D);z.rect(-6,-9,4,4,'#a98a57');z.pix(-6,-9,'#cfae75');z.pix(-5,-9,'#cfae75');for(const [x,y] of [[-7,-8],[-7,-6],[-2,-8],[-2,-6],[-5,-10],[-3,-10],[-5,-5],[-3,-5]])z.pix(x,y,'#f1e4c0');
  z.rect(-5,4,3,2,'#8c7a52');z.pix(-4,3,'#8c7a52');z.pix(-3,6,'#6d5d3c');z.pix(-3,7,'#6d5d3c');
  // Volant: Schattenkante, dann Bögen mit hellem Saum
  for(let x=-11;x<=11;x++){z.pix(x,8,D);z.pix(x,9,x<4?C[1]:C[0]);z.pix(x,saum(x)-1,x<4?R:r)}
  // Seile links und rechts am Tuchrand
  for(let y=-13;y<8;y++){const b=zug(y);z.pix(-b+1,y,y%3?R:r);z.pix(b-1,y,y%3?r:D)}
  // Rahmen: Pfostenköpfe, Querholz mit Maserung, Stricke um die Ecken
  for(const s of [-9,7]){z.rect(s,-20,3,4,h[0]);z.rect(s,-20,2,4,h[1])}
  z.rect(-12,-17,24,3,h[0]);z.rect(-12,-17,24,1,h[1]);z.rect(-12,-14,24,1,h[2]);for(const x of [-6,1,5])z.pix(x,-15,h[2]);
  for(const x of [-9,-7,7,9]){z.pix(x,-17,R);z.pix(x,-16,R);z.pix(x,-15,r)}
  for(const x of [-4,0,4]){z.pix(x,-16,R);z.pix(x,-15,R);z.pix(x,-14,r)}},
 hinten(z,q){const f=z.farben,W=['#b8a27a','#d2bf97','#93805c'],D='#33231a',h=['#94683f','#c0925c','#5e3f26'],R='#d8bd84';
  // letzte Lage: rohes Leinen, die Streifen scheinen durch
  for(let y=-14;y<=15;y++)for(let x=-11;x<=11;x++){const u=x/(zug(y)+.5)*9,i=Math.floor((9.5-u)/3.8)%2;z.pix(x,y,Math.sin(u*.9-y*.1)>.8?W[1]:i?W[2]:W[0])}
  for(let x=-11;x<=11;x++){z.pix(x,8,D);z.pix(x,saum(-x)-1,W[2])}
  // Rahmen: zwei Pfosten, drei Querhölzer, mit Strick gebunden
  for(const x of [-6,4]){z.rect(x-1,-14,1,23,D);z.rect(x,-16,2,25,h[0]);z.rect(x,-16,1,25,h[1])}
  for(const s of [-9,7]){z.rect(s,-20,3,4,h[0]);z.rect(s,-20,2,4,h[1])}
  for(const y of [-17,6]){z.rect(-12,y,24,3,h[0]);z.rect(-12,y,24,1,h[1]);z.rect(-12,y+3,24,1,D)}
  for(const y of [-16,7])for(const x of [-6,4]){z.line(x-1,y-1,x+2,y+2,R);z.line(x+2,y-1,x-1,y+2,R)}
  // Griff: Strick quer, in der Mitte mit Lappen umwickelt, dazu ein vergessenes Preisschild
  z.line(-5,-2,5,-2,D);z.line(-5,-3,5,-3,R);z.line(-5,-4,5,-4,'#a78a58');z.rect(-3,-5,6,4,D);z.rect(-2,-5,5,3,f.leder);z.pix(-1,-5,'#b98350');z.pix(1,-5,'#b98350');
  z.pix(-1,1,D);z.rect(-2,2,4,3,'#e9dcb6');z.pix(-1,3,'#7a2c25');z.pix(1,3,'#7a2c25')}
})})();
