// NS076 Kalasag (Scutum 5+). Vorbild: Schilde der Kalinga aus Nord-Luzon (Penn Museum 50-49-64, 128 bis 138 cm): aus einem Stück Holz, drei Zacken oben, zwei unten, in der Mitte schmaler, je drei Reihen geflochtenes Rattan an den Enden, geschnitzte Raute auf der Mittelrippe. Mit den oberen Zacken hakt man das Bein des Gegners ein, die unteren gehen ihm danach über den Hals.
(()=>{const drin=(x,y)=>{const a=Math.abs(x);if(y<-21||y>19)return false;
 if(y>=-11&&y<=11)return a<=8.2+Math.pow(Math.abs(y)/11,2)*2;
 // oben: Mitte lang und schlank, außen kräftig, leicht nach außen gebogen und zugespitzt
 if(y<-11){if(a<=1||y>-14&&a<=2)return true;const t=(-11-y)/9;return t<=1&&a<=9.6+t*.9&&a>=5.4+t*t*3.2-(t<.2?1:0)}
 // unten: zwei Zacken mit rundem Ausschnitt dazwischen
 const t=(y-11)/8;return a<=9.6-t*1.2&&a>=Math.min(6,1+Math.sqrt(t)*5.2)};
const rand=(x,y)=>{for(let n=1;n<4;n++)if(!drin(x-n,y)||!drin(x+n,y)||!drin(x,y-n)||!drin(x,y+n))return n;return 4};
AT3ARSENALBILD.neu('ns076',{
 satz:'Three prongs to trip him, two to hold him down. Manners cost extra.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#a23d2c','#cc6446','#6c221c']:['#2f6f78','#52a0a0','#1b454f'],W='#8a4a2a',V='#b06a3c',H='#d2935a',D='#5e2e1b',X='#35180f',R='#e2c98c',r='#b3925a',h='#fbeebb',K='#eee3c6';
  // dunkel gebeiztes Holz, Mittelrippe: links Licht, rechts Schatten
  for(let y=-21;y<=19;y++)for(let x=-11;x<=11;x++)z.pix(x,y,x<-6?H:x<-2?V:x===-1?H:x<3?W:x<6?W:D);
  for(let y=-21;y<=19;y++)for(let x=-11;x<=11;x++){const k=rand(x,y);if(k===2&&x+y*.2<-3)z.pix(x,y,H);else if(k===2&&x>2)z.pix(x,y,D)}
  for(const [x,y] of [[-5,-8],[4,-7],[-4,7],[5,6]])z.line(x,y,x,y+2,D);
  // geschnitzte Raute mit Kerbreihen, eingefärbt
  for(let y=-8;y<=8;y++)for(let x=-6;x<=6;x++){const a=Math.abs(x)*1.45+Math.abs(y);if(a<=8.4)z.pix(x,y,a>7.2?X:a>5.9?K:x+y<-2?F[1]:x+y>2?F[2]:F[0])}
  // Buckel aus demselben Holz
  z.kreis(0,0,2,X);z.kreis(0,0,1,H);z.pix(1,1,W);z.pix(-1,-1,h);z.pix(0,-1,h);
  // je drei Reihen Rattan, geflochten: Licht und Schatten wechseln
  for(const o of [-11,7])for(let i=0;i<5;i++)for(let x=-10;x<=10;x++){const y=o+i;if(i%2)z.pix(x,y,X);else z.pix(x,y,(x+i+20)%3===0?r:x<-3?h:x<4?R:r)}
  // Bindungen an den Zacken
  for(const y of [-15,-17]){z.rect(-1,y,3,1,R);z.pix(1,y,r)}
  for(const s of [-1,1]){z.rect(s*8-1,-15,3,1,s<0?h:R);z.rect(s*7-1,14,3,1,s<0?h:R)}},
 hinten(z,q){const f=z.farben,W='#7d4a2b',V='#a56c40',D='#573019',X='#2f170d',R='#e2c98c',r='#b3925a';
  for(let y=-21;y<=19;y++)for(let x=-11;x<=11;x++)z.pix(x,y,x<-5?D:x<3?W:x<6?V:'#c08a58');
  for(const [x,y] of [[-3,-9],[2,-8],[-4,5],[3,7],[-6,-3],[5,-2]])z.line(x,y,x,y+3,D);
  for(let y=-21;y<=19;y++)for(let x=-11;x<=11;x++)if(rand(x,y)===2)z.pix(x,y,x>1?'#c89465':D);
  // Rattan läuft hinten weiter, darunter steckt ein Bündel Ersatzspitzen
  for(const o of [-11,7])for(let i=0;i<5;i+=2)for(let x=-10;x<=10;x++){z.pix(x,o+i,(x+i+20)%3?R:r);z.pix(x,o+i+1,X)}
  for(const x of [4,6]){z.line(x,-10,x,-5,X);z.line(x-1,-10,x-1,-6,'#d8d2b0');z.pix(x-1,-5,'#8d8f80')}
  // Griff aus dem vollen Holz geschnitzt, dahinter die Mulde für die Hand
  z.rect(-5,-5,11,10,X);z.rect(-4,-4,9,8,'#241009');z.rect(-7,-2,15,4,X);z.rect(-7,-2,15,3,W);z.line(-7,-2,7,-2,'#c89465');for(let x=-2;x<3;x+=2)z.line(x,-2,x,0,R)}
})})();
