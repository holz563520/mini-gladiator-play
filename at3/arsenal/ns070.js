// NS070 Kite (Scutum 3). Vorbild: normannischer Mandelschild des 11. Jh. wie auf dem Teppich von Bayeux (um 1070) und zwei Funde aus Stettin (12. Jh.): dünne Bretter mit bemaltem Leder, oben rund, unten spitz bis zum Schienbein, noch mit Buckel, innen Armriemen (Enarmes) und ein langer Tragriemen (Guige). Bemalt mit geschwungenen Armen statt des Kreuzes.
(()=>{const drin=(x,y)=>{const a=Math.abs(x);if(y<-18||y>22)return false;return y<-8?Math.hypot(x,y+8)<=10.3:a<=10.3*(1-Math.pow((y+8)/30.6,1.5))+.1};
// Abstand vom Rand: 1 = dunkle Kante, 2 = Lederkante
const rand=(x,y)=>{for(let n=1;n<4;n++)if(!drin(x-n,y)||!drin(x+n,y)||!drin(x,y-n)||!drin(x,y+n))return n;return 4};
AT3ARSENALBILD.neu('ns070',{
 satz:'Covers the leg you never think about until it is gone.',
 umriss:drin,
 vorn(z,q){const rot=z.farben.stoff==='#854b3e',F=rot?['#a3392d','#cf6a4c','#6d231f']:['#2b6673','#4f98a0','#19414d'],C='#e0cc9c',c='#c8ae78',d='#a68a58',l='#f3e6c0',L='#7a4a2b',H='#b67a48',D='#4a2a18',E='#a3adb1',S='#56636a',W='#e8eeec',X='#262d32';
  // helles Leder, leicht gewölbt: links Licht, rechts Schatten
  for(let y=-19;y<=22;y++)for(let x=-11;x<=11;x++)z.pix(x,y,x<-6?l:x<3?C:x<7?c:d);
  // geschwungene Arme: P = Mitte, b = Breite; oben hell, unten dunkel abgesetzt
  const arm=(f,n,b)=>{for(let i=0;i<=n;i++){const [x,y]=f(i/n),r=b(i/n);z.kreis(x+.6,y+.6,r,F[2])}for(let i=0;i<=n;i++){const [x,y]=f(i/n),r=b(i/n);z.kreis(x,y,r,F[0])}for(let i=0;i<=n;i++){const [x,y]=f(i/n);if(i%3)z.pix(x-.6,y-.6,F[1])}};
  arm(t=>[2.3*Math.sin(t*Math.PI*2.1),t*19],32,t=>1.5-t*1.1);
  arm(t=>[-2.4*Math.sin(t*Math.PI*1.3),-3-t*11],18,t=>1.4-t*.8);
  arm(t=>[3+t*4,-3-4.5*Math.sin(t*Math.PI*.62)],14,t=>1.3-t*.8);
  arm(t=>[-3-t*4,-1+4.5*Math.sin(t*Math.PI*.62)],14,t=>1.3-t*.8);
  // Punkte zwischen den Armen
  for(const [x,y] of [[-6,-9],[4,-14],[4,3],[-4,9]]){z.rect(x,y,2,2,F[0]);z.pix(x+1,y+1,F[2])}
  // Lederkante mit Stichen
  for(let y=-19;y<=22;y++)for(let x=-11;x<=11;x++){const r=rand(x,y);if(r===2)z.pix(x,y,(x+y*2+60)%6===0?C:x+y*.3<-4?H:x+y*.3<5?L:D);else if(r===3&&(x>2||y>17))z.pix(x,y,d)}
  // Eisenbuckel mit breitem Rand
  z.kreis(1,-1,4,D);z.kreis(0,-2,4,X);z.kreis(0,-2,3,S);z.kreis(0,-2,2,E);z.pix(-1,-3,W);z.pix(0,-3,W);z.pix(-1,-2,W);z.pix(1,-1,S);z.pix(2,-2,S);
  for(const [x,y] of [[-3,-4],[3,-4],[-3,0],[3,0]])z.pix(x,y,W)},
 hinten(z,q){const f=z.farben,W='#94683f',V='#b5875a',D='#6d4a2b',X='#432b19',L='#7a4a2b',H='#b67a48',R='#8d3a2c',r='#5c231c',h='#bd5f45';
  // senkrechte Bretter, gewölbt, umgeschlagene Lederkante
  for(let y=-19;y<=22;y++)for(let x=-11;x<=11;x++)z.pix(x,y,x%5===3||x%5===-2?X:x<-5?D:x>4?V:W);
  for(const [x,y] of [[-4,8],[1,13],[5,2],[-7,-9],[6,-9]])z.line(x,y,x,y+3,D);
  for(let y=-19;y<=22;y++)for(let x=-11;x<=11;x++){const k=rand(x,y);if(k===2)z.pix(x,y,(x+y*2+60)%5===0?'#e0cc9c':x+y*.3<4?H:L)}
  // Tragriemen: hängt in weitem Bogen von den oberen Nieten
  for(let i=0;i<=40;i++){const t=i/40,x=-7+14*t,y=-10+17*Math.sin(t*Math.PI);z.rect(x-1,y,3,3,X)}
  for(let i=0;i<=40;i++){const t=i/40,x=-7+14*t,y=-10+17*Math.sin(t*Math.PI);z.rect(x,y,1,2,t<.5?H:L)}
  // Polster und gekreuzte Armriemen
  z.rect(-5,-7,11,10,X);z.rect(-4,-6,9,8,R);z.line(-4,-6,4,-6,h);z.line(-4,1,4,1,r);z.line(4,-5,4,1,r);
  for(const s of [-1,1]){z.line(-7,-2-s*4,7,-2+s*4,X);z.line(-7,-1-s*4,7,-1+s*4,f.leder);z.line(-7,0-s*4,7,0+s*4,X)}
  for(const [x,y] of [[-7,-10],[7,-10],[-7,-5],[7,-5],[-7,3],[7,3]]){z.pix(x,y,'#dfe6e4');z.pix(x+1,y+1,X)}
  z.rect(-1,-5,3,7,X);z.rect(-1,-5,2,6,f.leder);z.line(-1,-5,-1,0,V)}
})})();
