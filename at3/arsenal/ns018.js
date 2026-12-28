// NS018 Peacock Eye (Buckler 6+). Vorbild: das Auge einer Pfauenfeder: tiefblauer Kern mit Kerbe über dem Kiel, darum leuchtendes Blau, ein kupferbrauner und ein grüner Ring; unten laufen die Äste schräg nach oben vom Kiel weg. Gemacht wie Zellenschmelz: Emaille zwischen Silberstegen, Rand aus Silber. Umriss: runder Kopf, gezackte Fahne, Kiel als Spitze.
(function(){
// halbe Breite in Höhe y: oben Kreis, ab Zeile 2 die Äste (Tabelle, jede Astspitze läuft schräg zum Kiel), zuletzt der Kiel
const CY=-3,R=8.2,AST=[8,7,6,5,7,6,5,4,5,4,3,2,1,1],breit=y=>y<1.5?(y<CY-R?-1:Math.sqrt(R*R-(y-CY)*(y-CY))):AST[Math.round(y)-2]+.45||-1;
const drin=(x,y)=>Math.abs(x)<=breit(y);
const I='#f4fbfb',J='#b9c9cf',K='#6f828b',E='#33434b';
AT3ARSENALBILD.neu('ns018',{
 satz:'It never blinks. You did, and that was that.',
 umriss:drin,
 vorn(z,q){const f=z.farben,g1='#1f8a5b',g2='#46c07c',g3='#0f5a45',B='#1fa3d6',b2='#6fdcf2',N='#1d2f86',n2='#0f1a4f',C='#c27a35',c2='#eab062';
  // Fahne: Äste aus grünem Schmelz, Silberstege dazwischen
  for(let y=-12;y<=16;y++)for(let x=-11;x<=11;x++){if(!drin(x,y))continue;const a=Math.abs(x),k=((y+a+80)%4);z.pix(x,y,k===2?(x<0?J:K):k===1?(x<0?g2:g1):k===0?(x<0?'#8fe0a0':g2):(x<0?g1:g3))}
  // Kopf: Silberrand, darin die Ringe des Auges, Licht von links oben
  for(let y=-12;y<=6;y++)for(let x=-9;x<=9;x++){const r=Math.hypot(x,y-CY),l=(-x-(y-CY))/(r||1);if(r>R||!drin(x,y))continue;
   z.pix(x,y,r>6.3?(l>.5?I:l>-.5?J:K):r>5.2?(l>.2?g2:l>-.7?g1:g3):r>4.4?(l>.1?c2:C):r>2.6?(l>.5?b2:B):N)}
  // Kern mit Kerbe über dem Kiel
  z.rect(-1,-3,3,3,n2);z.pix(0,-1,B);z.pix(0,0,B);z.pix(-1,-5,'#4f6bd0');z.pix(-2,-4,'#4f6bd0');z.pix(-1,-4,'#cfe9ff');
  // Glanz, der über den Schmelz läuft
  for(const[x,y]of[[-3,-7],[-4,-6]])z.pix(x,y,'#e9fff2');
  // Kiel aus Silber, unten gefasster Stein in der Farbe des Hauses
  z.line(0,3,0,14,I);z.line(1,4,1,15,K);z.rect(-1,11,3,3,E);z.pix(-1,11,I);z.pix(1,11,J);z.rect(-1,12,3,1,f.stoff);z.pix(-1,13,J)},
 hinten(z,q){const f=z.farben,V='#5c7f86',W='#3d5d66',D='#24393f';
  // getriebenes Silber, angelaufen; die Stege des Schmelzes drücken sich als Grate durch
  for(let y=-12;y<=16;y++)for(let x=-11;x<=11;x++){if(!drin(x,y))continue;const a=Math.abs(x),k=((y+a+60)%3);z.pix(x,y,k===0?K:k===1?(x<0?J:'#93a5ac'):'#82949b')}
  for(let y=-12;y<=6;y++)for(let x=-9;x<=9;x++){const r=Math.hypot(x,y-CY),l=(-x-(y-CY))/(r||1);if(r>R||!drin(x,y))continue;z.pix(x,y,r>6.3?(l>.3?I:l>-.5?J:K):r>5.8?D:l>.4?V:l>-.5?'#4b6e76':W)}
  z.line(0,4,0,14,I);z.line(1,4,1,15,K);
  // Polster aus blaugrünem Filz mit Nieten, Faustgriff mit Silberlaschen in der Mitte des Schilds
  for(const[x,y]of[[-3,-6],[3,-6],[-3,2],[3,2],[0,-8]])z.pix(x,y,I);
  z.kreis(0,0,3,D);z.kreis(0,0,2,'#16201f');z.rect(-4,-1,9,3,'#1c1410');z.rect(-4,-1,9,2,f.leder);z.line(-4,-1,4,-1,'#c99561');for(const x of[-2,0,2])z.pix(x,0,'#4a2e1c');
  for(const x of[-5,4]){z.rect(x,-2,2,5,K);z.rect(x,-2,1,4,I)}}
});
})();
