// NS088 Persian Wicker (Turmschild 2+). Vorbild: die Spara der persischen Schildträger (5. Jh. v. Chr.) und die erhaltenen Schilde aus Pazyryk und Dura Europos: senkrechte Stäbe durch Schlitze in einer nassen Rohhaut gezogen, trocken wird daraus ein steifes Brett; die Schlitze bilden Zacken. Die Stäbe stehen oben und unten ungleich über.
(function(){
// zehn Stäbe, je zwei Bildpunkte breit; oben und unten verschieden lang, einer oben abgebrochen
const O=[21,23,21,23,21,23,18,23,21,20],U=[20,22,21,23,21,23,22,20,22,20];
const stab=x=>Math.floor((x+10)/2),da=(x,y)=>{x=Math.round(x);y=Math.round(y);if(x<-10||x>10)return false;const i=Math.min(9,stab(x));return y>=-O[i]&&y<=U[i]};
const HAUT=(x,y)=>Math.abs(y)<=17;
// Zackenmuster: wahr = Leder liegt oben, sonst sieht man den Stab
const leder=(i,y)=>{const a=Math.abs(i-4.5)-.5,k=(((y+a*2)%9)+18)%9;return k<4};
const R=['#d2ac68','#efd296','#a07a40'],D='#38220f';
function staebe(z,m){for(let y=-23;y<=23;y++)for(let x=-10;x<=10;x++){const u=m?-x:x;if(!da(u,y))continue;const i=Math.min(9,stab(u)),links=(u+10)%2===0;
 z.pix(x,y,u===10?R[2]:links?(Math.abs(y)>17?R[1]:R[1]):((y+i*7)%11===0?'#7a5a2c':R[2]))}}
AT3ARSENALBILD.neu('ns088',{
 satz:'A fence with ambitions. Arrows love it.',
 umriss:da,
 vorn(z,q){const f=z.farben,L=['#a23b2b','#c65a3f','#742619'];z.rect(-12,-24,25,48,D);staebe(z);
  // Rohhaut, rot gefärbt, zwischen den Stäben hindurchgezogen
  for(let y=-17;y<=17;y++)for(let x=-10;x<=10;x++){const i=Math.min(9,stab(x)),l=leder(i,y);if(l){const o=!leder(i,y-1),u=!leder(i,y+1),s=(x+10)%2;z.pix(x,y,o?L[1]:u?'#4e170f':x>6?L[2]:s?L[2]:L[0])}else if(leder(i,y-1))z.pix(x,y,D)}
  // Saum oben und unten: Lederband in der Farbe des Hauses, mit Riemen vernäht
  for(const y of [-18,15]){z.rect(-11,y-1,23,5,D);z.rect(-11,y,23,3,f.stoff);for(let x=-9;x<=9;x+=3){z.pix(x,y,'#f4e2b4');z.pix(x+1,y+1,'#f4e2b4');z.pix(x+1,y+2,'#b89a62')}}
  // schmaler Lederrand an den Seiten
  for(let y=-14;y<=13;y++){z.pix(-9,y,y%4?'#7d4a2a':'#f4e2b4');z.pix(9,y,y%4?'#5b3219':'#d8bd85')}
  // ein abgebrochener Pfeil steckt noch drin
  z.rect(3,-6,3,3,D);z.line(4,-5,7,-8,'#5b3219');z.line(4,-6,6,-8,'#e2c088');z.pix(7,-9,'#fff1c9');z.pix(4,-4,D);
  // geknickter Stab, Bruch hell
  z.rect(2,-18,2,1,'#fff1c9')},
 hinten(z,q){const f=z.farben,L=['#b98a5a','#d2a878','#86603a'];z.rect(-12,-24,25,48,D);staebe(z,1);
  // hinten liegt das Leder genau in den anderen Feldern
  for(let y=-17;y<=17;y++)for(let x=-10;x<=10;x++){const i=Math.min(9,stab(-x)),l=!leder(i,y);if(l){const o=leder(i,y-1),u=leder(i,y+1);z.pix(x,y,o?L[1]:u?L[2]:L[0])}}
  for(const y of [-18,15]){z.rect(-11,y-1,23,5,D);z.rect(-11,y,23,3,'#7d4a2a');for(let x=-9;x<=9;x+=3)z.pix(x,y+1,'#f4e2b4')}
  // zwei Querstäbe, Griff aus geflochtenem Riemen, Stützstock schräg nach unten gebunden
  for(const y of [-8,7]){z.rect(-9,y-1,19,4,D);z.rect(-9,y,19,2,'#8f6038');z.rect(-9,y,19,1,'#c08d58');for(const x of [-7,0,7]){z.pix(x,y,'#f4e2b4');z.pix(x+1,y+1,'#f4e2b4')}}
  z.rect(-2,-7,5,14,D);z.rect(-1,-6,3,13,f.leder);for(let y=-5;y<=5;y+=2){z.pix(-1,y,'#b98253');z.pix(1,y+1,'#3a2114')}}
});
})();
