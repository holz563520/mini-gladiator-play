// NS077 Asmat Carved (Scutum 6). Vorbild: Jamasj der Asmat in Neuguinea (Brooklyn Museum 62.55.11, Cleveland 1963.554): mannshoher Schild aus einer Mangrovenwurzel, tropfenförmig mit flachem Fuß, oben ein geschnitzter Aufsatz, flach geschnitzte Schnecken; Weiß aus Muschelkalk, Rot aus gebrannter Erde, Schwarz aus Holzkohle. Der Aufsatz ist hier ein freies Ornament, keine Ahnenfigur.
(()=>{const drin=(x,y)=>{const a=Math.abs(x);if(y<-22||y>17)return false;
 // Aufsatz: Hals, breite Blattform, Zipfel
 if(y<-13)return y<-20?a<=y+22.6:y<-15?a<=6-Math.abs(y+18)*.8:a<=2;
 // Leib: oben spitz zulaufend, unten breit mit flachem Fuß
 const b=y<1?10.4*Math.pow((y+14.6)/15.6,.52):10.4-Math.pow((y-1)/16,2)*3;return a<=b};
const rand=(x,y)=>{for(let n=1;n<4;n++)if(!drin(x-n,y)||!drin(x+n,y)||!drin(x,y-n)||!drin(x,y+n))return n;return 4};
// Schnecke um cx/cy, s = Drehsinn, w = Startwinkel: 'w' erhabener weißer Grat, 'x' schwarze Rille, '' Grund
const schnecke=(x,y,cx,cy,s,w,R)=>{const u=(x-cx)*s,v=y-cy,r=Math.hypot(u,v);if(r>R)return '';let t=(Math.atan2(v,u)+w)/(Math.PI*2);t-=Math.floor(t);let m=9;for(let k=0;k<3;k++){const d=r-(.2+(t+k)*4);if(Math.abs(d)<Math.abs(m))m=d}return Math.abs(m)<=.95?'w':Math.abs(m)<=1.6?'x':''};
AT3ARSENALBILD.neu('ns077',{
 satz:'Named after an ancestor. He also took one for the family.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#b8402b','#dc6a45','#7c241d']:['#c2502f','#e07b4c','#86301f'],W='#f2ead4',w='#cfc4a6',l='#fffbea',X='#241b18',x1='#40302a';
  for(let y=-22;y<=17;y++)for(let x=-11;x<=11;x++)z.pix(x,y,x<-5?F[1]:x>5?F[2]:F[0]);
  // zwei große Schnecken, gegenläufig, durch den Grat verbunden
  for(let y=-13;y<=17;y++)for(let x=-10;x<=10;x++){const a=schnecke(x,y,0,-4,1,2.6,7.6)||schnecke(x,y,0,9,-1,-.6,6.8);if(a)z.pix(x,y,a==='x'?X:x<-3?l:x<5?W:w)}
  // kleine Zapfen in den Zwickeln, wie Zähne
  for(const [x,y] of [[-8,3],[8,3],[-6,-10],[6,-10]]){z.pix(x,y,W);z.pix(x,y+1,w)}
  // weißer Saum mit schwarzer Rille und Kerben
  for(let y=-13;y<=17;y++)for(let x=-11;x<=11;x++){const k=rand(x,y);if(k===2)z.pix(x,y,(y+60)%4===0?X:x+y*.3<-4?l:x+y*.3<6?W:w);else if(k===3)z.pix(x,y,x<0?x1:X)}
  // Fuß: im Schlamm gestanden, Farbe abgewetzt
  for(let x=-8;x<=8;x++){z.pix(x,16,(x+20)%3?'#8a6a48':'#5d4530');if((x*7+30)%5<2)z.pix(x,15,'#a98a62')}
  // Aufsatz: weiß mit rotem Kern
  for(let y=-22;y<=-13;y++)for(let x=-5;x<=5;x++)z.pix(x,y,x===0?F[0]:x<0?l:w);
  z.rect(-1,-15,3,2,X);z.pix(0,-15,F[1]);z.pix(0,-14,F[0]);for(const s of [-1,1]){z.line(s*2,-19,s*2,-17,X);z.pix(s*3,-18,F[0])}},
 hinten(z,q){const f=z.farben,W='#8d6a45',V='#b08a5c',D='#694b2e',X='#3b2616',H='#cda674',R='#b8402b',w='#e6dcc0';
  // rohes Wurzelholz, senkrecht gemasert, Beilspuren
  for(let y=-22;y<=17;y++)for(let x=-11;x<=11;x++)z.pix(x,y,x<-6?D:x<4?W:V);
  for(let y=-22;y<=17;y++)for(let x=-11;x<=11;x++)if(rand(x,y)===2)z.pix(x,y,x+y*.3>2?H:D);
  for(const [x,y,n] of [[-6,-3,5],[-4,8,4],[-3,-9,3],[4,9,5],[6,-1,6],[3,-10,3],[-8,5,3]])z.line(x,y,x,y+n,D);
  for(const [x,y] of [[-5,5],[5,5],[-6,11],[2,13],[5,-6]]){z.pix(x,y,H);z.pix(x+1,y+1,D)}
  // schwarzer Querstrich, Reste von Rot und Weiß
  z.rect(-9,-8,19,1,X);z.line(-7,-7,-3,-7,R);z.line(3,-7,7,-7,R);z.pix(-5,-6,w);z.pix(5,-6,w);
  // langer senkrechter Griff aus dem vollen Holz, dahinter Schatten, mit Bast umwickelt
  z.rect(-4,-6,9,15,X);z.rect(-3,-5,7,13,'#21140b');z.rect(-1,-7,4,17,X);z.rect(-1,-7,3,17,W);z.line(-1,-6,-1,8,H);for(let y=-3;y<=4;y+=2){z.rect(-1,y,3,1,'#dcc48a');z.pix(1,y,'#a98c56')}
  z.rect(-1,-20,3,3,D);z.pix(0,-20,H)}
})})();
