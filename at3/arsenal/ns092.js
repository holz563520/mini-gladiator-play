// NS092 Dayak Long (Turmschild 3+). Vorbild: der „Klebit Bok“ der Kenyah und Kayan auf Borneo (Pitt Rivers Museum, 19. Jh.): langes Sechseck aus leichtem Holz, oben und unten spitz, Rotangbindungen, rot, schwarz und weiß bemalt mit einer Schreckfratze aus Ranken (Schmuck, kein Bild eines Menschen), Büschel aus echtem Haar mit Harz eingeklebt. Die Haare wehen.
(function(){
const holz=(x,y)=>Math.abs(x)<=(Math.abs(y)<=14?10:10-(Math.abs(y)-14)*1.08)&&Math.abs(y)<=23;
// acht Büschel an den Kanten: Spalten [a, von, bis] ab der Wurzel
const H0=[-13,-6,1,8],BU=[[11,0,3],[12,0,4],[13,1,5],[14,3,5]];
const haar=(x,y)=>{const a=Math.abs(x),k=x<0?1:0;return H0.some((h,i)=>BU.some(([b,u,o])=>a===b&&y>=h+u+k&&y<=h+o+k-(i+k)%2))};
const da=(x,y)=>{x=Math.round(x);y=Math.round(y);return holz(x,y)||haar(x,y)};
const S='#1c1512',s='#3a2a22',g='#6b5242',W='#efe3c6',w='#c9b68f',R=['#a83a26','#cc5a3a','#742317'],D='#24140e';
const haare=z=>{for(let y=-14;y<=15;y++)for(let x=-15;x<=15;x++)if(haar(x,y)&&!holz(x,y))z.pix(x,y,(Math.abs(x)*2+y+60)%4===0?g:(x+y+60)%3?S:s)};
// Ranke: Haken aus Punkten, spiegelgleich
const spiegel=(z,P,c)=>{for(const [x,y] of P){z.pix(x,y,c);z.pix(-x,y,c)}};
const rotang=(z,y,h)=>{z.rect(-h,y-1,h*2+1,4,D);for(let x=-h;x<=h;x++){z.pix(x,y,(x+40)%3===0?'#8a6430':'#e3bf78');z.pix(x,y+1,(x+41)%3===0?'#8a6430':'#bb9250')}};
AT3ARSENALBILD.neu('ns092',{
 satz:'The hair is real. The donors have stopped growing it.',
 umriss:da,
 vorn(z,q){const f=z.farben;z.rect(-16,-24,33,48,D);haare(z);
  for(let y=-23;y<=23;y++)for(let x=-11;x<=11;x++){if(!holz(x,y))continue;const h=10-Math.max(0,Math.abs(y)-14)*1.08,t=h-Math.abs(x);
   // zwei Flächen am Mittelgrat: links Licht, rechts Schatten; weißer Randstreifen, schwarze Linie
   z.pix(x,y,t<2?(x<0?W:w):t<3?S:x<-5?R[1]:x>4?R[2]:R[0])}
  // Spitzen in der Farbe des Hauses
  for(const k of [-1,1])for(let y=17;y<=21;y++){const h=Math.floor(10-(y-14)*1.08)-2;if(h>=0)z.rect(-h,k*y,h*2+1,1,f.stoff)}
  // Fratze: große Augen, Rankenbrauen, Hauer
  for(const m of [-4,4]){z.kreis(m,-5,3,S);z.kreis(m,-5,2,W);z.pix(m,-5,S);z.pix(m-1,-5,R[0]);z.pix(m+1,-5,R[0]);z.pix(m,-6,R[0]);z.pix(m,-4,R[0])}
  // Rankenbrauen und Schnörkel an den Schläfen
  spiegel(z,[[1,-10],[2,-11],[3,-11],[4,-11],[5,-11],[6,-10],[7,-9],[7,-8],[1,-9]],S);spiegel(z,[[3,-10],[4,-10],[5,-10],[2,-10]],W);
  // Schnauze aus zwei gegenläufigen Ranken
  z.rect(0,-8,1,9,S);spiegel(z,[[1,-1],[2,0],[3,0],[4,-1],[1,2],[2,2],[3,2]],S);spiegel(z,[[2,-1],[3,-1]],W);
  // Rachen mit Zackenreihen, vier lange gebogene Hauer
  z.rect(-5,4,11,6,S);for(const x of [-4,-2,0,2,4]){z.pix(x,4,W);z.pix(x,9,W)}for(const x of [-3,-1,1,3])z.pix(x,8,w);z.rect(-2,6,5,1,R[0]);
  spiegel(z,[[5,8],[5,7],[6,6],[6,5],[6,4],[6,3],[5,2]],W);spiegel(z,[[4,5],[4,6],[7,4],[7,5],[7,3],[6,2],[6,7],[6,8]],S);
  // Kinnranken
  spiegel(z,[[1,11],[2,12],[3,12],[4,11],[5,11],[6,12]],S);spiegel(z,[[2,11],[3,11]],W);
  rotang(z,15,8);rotang(z,-16,8);z.pix(0,-19,W);z.pix(0,20,W);
  // Haarwurzeln mit Harz
  for(const h of H0)for(const m of [-1,1]){z.pix(m*9,h+(m<0?1:0),'#d79a3a');z.pix(m*9,h+1+(m<0?1:0),'#8a4f1c')}},
 hinten(z,q){const f=z.farben,B=['#a97b48','#cfa269','#7d5630'];z.rect(-16,-24,33,48,D);
  for(let y=-14;y<=15;y++)for(let x=-15;x<=15;x++)if(haar(-x,y)&&!holz(x,y))z.pix(x,y,(Math.abs(x)*2+y+60)%4===0?g:(x+y+60)%3?S:s);
  for(let y=-23;y<=23;y++)for(let x=-11;x<=11;x++)if(holz(x,y)){const h=10-Math.max(0,Math.abs(y)-14)*1.08,t=h-Math.abs(x);z.pix(x,y,t<2?(x<0?B[1]:B[2]):(x*7+Math.floor((y+40)/6)*5+90)%9===0?B[2]:x<-4?B[1]:B[0])}
  // Rückseite nur mit schwarzen Ranken
  spiegel(z,[[8,-9],[7,-10],[6,-10],[5,-9],[5,-8],[6,-7],[7,-7],[8,-6],[8,-5],[8,-4],[7,-3],[6,-3],[8,9],[7,10],[6,10],[5,9],[5,8],[6,7],[7,7],[8,6],[8,5],[8,4],[7,3],[6,3]],S);spiegel(z,[[7,-8],[7,8],[7,-5],[7,5]],R[0]);
  rotang(z,15,8);rotang(z,-16,8);
  // Griff, aus dem Brett herausgeschnitzt, in der Mitte umwickelt
  z.rect(-2,-11,5,23,D);z.rect(-1,-10,3,21,B[0]);z.rect(-1,-10,1,21,B[1]);z.rect(1,-10,1,21,B[2]);z.rect(-2,-3,5,7,D);z.rect(-2,-2,5,5,f.leder);for(const y of [-2,0,2])z.line(-2,y,2,y,'#c39a63')},
 // Haarenden: hängen nach unten, auch wenn der Schild kippt, und wehen in ganzen Bildpunkten
 lebt(ctx,t,p){const a=p.angle||0,gx=Math.sin(a),gy=Math.cos(a),m=p.hinten?-1:1;ctx.fillStyle=S;
  for(let i=0;i<8;i++){const e=i<4?1:-1,h=H0[i%4]+(e<0?1:0),b=Math.sin(t*3.1+i*1.7),x=m*e*(12+(i%2)),y=h+4;
   for(let k=0;k<3;k++)ctx.fillRect(Math.round(x+gx*k*1.4+b*k*.5)-.5,Math.round(y+gy*k*1.4)-.5,1,2)}
  if(!p.hinten){for(let i=0;i<5;i++){const b=Math.sin(t*2.6+i*1.3),x=i*3-6;ctx.fillRect(x-.5,-13.5,1,2);ctx.fillRect(Math.round(x+gx*2+b*.9)-.5,-11.5,1,2)}}}
});
})();
