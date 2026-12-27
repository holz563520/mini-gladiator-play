// NS011 Spike and Smile (Buckler 3). Vorbild: Londoner Buckler des 16. Jh. (London Museum 25526: Eisenbuckel, langer Mitteldorn, strahlenförmige Speichen, gewölbte Messingnieten; ähnlich ein Stück mit rautenförmigem Dorn, der Rand umgebördelt). Der Dorn zeigt leicht nach oben zum Gegner und ragt über den Rand, daran erkennt man ihn. Unter dem Buckel ein sichelförmiger Schlitz, in dem Klingen hängen bleiben, mit Messingnieten wie Zähnen; zwei große Nieten darüber.
(function(){
// Dorn: Achse von der Mitte nach DX/DY, r = halbe Breite
const DX=17,DY=-3,LG=Math.hypot(DX,DY),dorn=(x,y,b=3.6)=>{const t=(x*DX+y*DY)/LG,s=(y*DX-x*DY)/LG;return t>0&&t<=LG&&Math.abs(s)<=.45+b*(1-t/LG)?[t/LG,s]:null};
const scheibe=(x,y)=>x*x+y*y<=65,grins=(x,y)=>{const r=Math.hypot(x,y+2);return y>=2&&r>=5.6&&r<=7.6&&Math.abs(x)<=6};
const M='#8b979c',L='#c5d0d3',H='#f6fbfa',D='#525e65',X='#22282c',F='#3d474d',G='#d9a743',C='#ffe9ac',S='#7f5a24';
AT3ARSENALBILD.neu('ns011',{
 satz:'It smiles first. Then it leans in.',
 umriss:(x,y)=>scheibe(x,y)||!!dorn(x,y),
 vorn(z,q){
  // geschmiedete Scheibe mit blankem Wulst am Rand; Licht von links oben (die äußerste Reihe wird von selbst dunkel)
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++)if(scheibe(x,y)){const r=Math.hypot(x,y),l=(-x-y)/(r||1);z.pix(x,y,r>6.35?(l>.7?H:l>-.2?L:M):l>.4?M:'#76838a')}
  // das Lächeln: breiter Schlitz, Mundwinkel hoch, Messingnieten als Zähne
  for(const[x,y,b]of[[-6,1,2],[5,1,2],[-6,2,3],[4,2,3],[-5,3,11],[-4,4,9],[-3,5,7]])z.rect(x,y,b,1,X);
  for(const x of[-4,-2,0,2,4])z.pix(x,Math.abs(x)>3?3:4,x<1?C:G);
  // zwei große Messingnieten
  for(const x of[-4,2]){z.rect(x,-5,3,3,D);z.rect(x,-5,2,2,G);z.pix(x,-5,C);z.pix(x+1,-4,S)}
  // Buckel, daraus der lange Dorn mit Rautenquerschnitt; er wirft einen Schatten auf die Scheibe
  z.rect(-2,-2,5,4,D);z.rect(-1,-3,3,1,D);z.rect(-1,-2,3,4,M);z.line(-2,-1,-2,0,L);z.line(-1,-2,1,-2,L);z.pix(-1,-1,H);
  for(let x=3;x<9;x++)for(let y=-2;y<=2;y++)if(dorn(x,y-1,2.6)&&!dorn(x,y,2.6)&&Math.hypot(x,y)<=6.45)z.pix(x,y,X);
  for(let y=-8;y<=3;y++)for(let x=1;x<=17;x++){const d=dorn(x,y,3.2);if(d)z.pix(x,y,d[1]<-.6?H:d[1]<.5?L:D)}
  z.line(2,-2,2,1,G);z.pix(2,-2,C);z.pix(2,1,S)},
 hinten(z,q){const f=z.farben;
  // der Dorn schaut hinter dem Rand hervor
  for(let y=-8;y<=4;y++)for(let x=-17;x<=0;x++){const d=dorn(-x,y);if(d&&!scheibe(x,y))z.pix(x,y,d[0]>.9?H:d[1]<-.3?H:d[1]<.6?L:D)}
  // Lederfutter, umgebördelter Eisenrand, der Schlitz
  for(let y=-8;y<=8;y++)for(let x=-8;x<=8;x++)if(scheibe(x,y)){const r=Math.hypot(x,y),l=(-x-y)/(r||1);z.pix(x,y,r>6.6?(l>.3?M:D):r>5.6?'#3a2519':l>.2?'#8a5c3b':'#744b2f')}
  for(let y=2;y<=5;y++)for(let x=-5;x<=5;x++)if(grins(x,y)&&Math.hypot(x,y)<=6)z.pix(x,y,X);
  for(const[x,y]of[[-4,-4],[3,-4],[-3,4],[3,4],[0,5]])z.pix(x,y,'#b9a172');
  // Höhlung für die Faust, Holzgriff in zwei Eisenlaschen
  z.kreis(0,0,3,D);z.kreis(0,0,2,'#20262a');z.rect(-6,-1,13,3,'#3f2a1a');z.rect(-6,-1,13,2,'#8f6236');z.line(-4,-1,4,-1,'#c08f55');for(const x of[-6,5]){z.rect(x,-2,2,5,D);z.pix(x,-1,L)}}
});
})();
