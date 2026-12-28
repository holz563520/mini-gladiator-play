// NS028 Rattan Tiger (Kleiner Rundschild 2+). Vorbild: Tengpai der chinesischen Qing-Zeit, 18. und 19. Jh.: ein langes Rattanrohr, zur flachen Kuppel aufgewickelt und mit schmalen Bändern vernäht, vorn als Tiger bemalt, hinten rot, dazu Griffholz und Armschlaufe aus Rattan. Hier nur Tigerstreifen statt Gesicht (Katalog). Die äußerste Windung hat sich gelöst: Der Schild ist eine Schnecke, ihr Ende steht unten rechts ab.
(function(){
const S=.3,ZW=Math.PI*2,
 // t = 0…1 einmal herum ab der Stelle, an der das Rohr endet; r wächst dabei um eine Rohrdicke
 t=(x,y)=>(((Math.atan2(y,x)-S)%ZW)+ZW)%ZW/ZW,rand=(x,y)=>8.6+3.3*t(x,y),
 ende=(x,y)=>{const px=x-10.4,py=y-3,u=-px*.12+py*.99,v=px*.99+py*.12-u*u*.022;return u>=-1&&u<=8.6&&Math.abs(v)<=1.8},
 in_=(x,y)=>Math.hypot(x,y)<=rand(x,y)||ende(x,y),
 ring=(x,y)=>{const e=(rand(x,y)-Math.hypot(x,y))/3.3;return e-Math.floor(e)};
AT3ARSENALBILD.neu('ns028',{
 satz:'All the stripes, none of the tiger. He noticed.',
 umriss:(x,y)=>in_(x,y),
 vorn(z,q){const f=z.farben,G='#dfa03a',L='#f8cd6c',S1='#ad7022',K='#2a1d18',W='#f6ecd2',E='#c79a56',e='#eecb8a',d='#7c5427';
  for(let y=-13;y<=14;y++)for(let x=-13;x<=14;x++){if(!in_(x,y))continue;const r=Math.hypot(x,y),n=ring(x,y),l=-x-y;
   if(ende(x,y)&&r>rand(x,y)-1||r>rand(x,y)-2.2){z.pix(x,y,(Math.round(t(x,y)*44)%4===0)?d:l>3?e:E);continue}
   z.pix(x,y,Math.abs(x)<2&&Math.abs(y)>5?W:n>.76&&r>3?(l>4?G:S1):l>3?L:l<-8?'#c98a2c':G)}
  // Tigerstreifen: von beiden Seiten zur Mitte, außen dick, innen spitz; oben drei kurze auf dem Scheitel
  for(const s of[-1,1])for(const[ax,ay,bx,by]of[[8,-3,3,-6],[9,1,4,-1],[8,5,3,3],[5,8,2,6]]){z.line(s*ax,ay,s*bx,by,K);z.line(s*ax,ay-1,s*Math.round((ax+bx)/2),Math.round((ay+by)/2)-1,K)}
  z.line(0,-9,0,-6,K);z.pix(-2,-8,K);z.pix(2,-8,K);z.pix(0,6,K);z.pix(0,8,K);
  // roher Schnitt am losen Ende, ein gerissenes Band
  z.pix(10,10,W);z.pix(11,10,W);z.pix(11,5,'#a3382c');z.pix(12,5,'#a3382c');
  // Kuppe: Ring in der Farbe des Hauses, Messingknopf mit rotem Rand
  z.kreis(0,0,2.8,f.stoff);z.kreis(0,0,1.6,'#8c5f22');z.rect(-1,-1,2,2,'#ffe08a');z.pix(-1,-1,'#fff6d0');z.pix(1,0,'#dba844');z.pix(0,1,'#dba844')},
 hinten(z,q){const f=z.farben,R='#a5352b',H='#cb5540',D='#6b1d1b',E='#b98c4b',e='#e2bd7c',d='#74502a',B='#5a3a22';
  for(let y=-13;y<=14;y++)for(let x=-14;x<=13;x++){if(!in_(-x,y))continue;const r=Math.hypot(x,y),n=ring(-x,y),l=-x-y;
   if(ende(-x,y)&&r>rand(-x,y)-1||r>rand(-x,y)-2.2){z.pix(x,y,(Math.round(t(-x,y)*44)%4===0)?d:l>3?e:E);continue}
   // innen hohl: Licht unten rechts, Fugen zwischen den Windungen dunkel
   z.pix(x,y,n>.7?D:l<-5?H:R)}
  z.rect(-11,10,2,1,'#f6ecd2');
  // Armschlaufe aus gewickeltem Rattan, davor das Griffholz, beide mit Bändern festgenäht
  z.rect(-6,-7,4,14,D);for(let y=-6;y<6;y++){z.rect(-6,y,3,1,y%2?e:E)}
  z.rect(2,-8,4,16,D);z.rect(2,-7,3,14,B);z.line(2,-6,2,5,'#93663b');
  for(const y of[-7,-6,5,6]){z.rect(1,y,5,1,y%2?e:E)}z.rect(2,-1,3,2,f.leder)}
});
})();
