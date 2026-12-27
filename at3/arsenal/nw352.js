// NW352 Chu Ko Nu (Armbrust 3+). Vorbild: chinesische Repetierarmbrust (zhuge nu), im Gebrauch bis ins 19. Jh. (Royal Ontario Museum, Royal Armouries): schlanker Schaft mit quer stehender Hüftstütze, obenauf ein hoher Holzkasten für zehn Bolzen, der an einem langen Hebel hängt. Hebel vor: der Kasten holt sich die Sehne; Hebel zurück: er spannt, der nächste Bolzen fällt herunter und fliegt. Bogen aus drei Lagen Bambus, rot lackiert.
// Kasten und Hebel malt lebt, sie wandern mit der Spannung: gespannt hinten, nach dem Schuss vorn. Darunter liegt fest nur die Schiene.
(()=>{
// Kasten einmal vorgemalt (20 x 15), danach je Bild nur noch ein Abdruck
let K=null;const kasten=()=>{if(K)return K;K=document.createElement('canvas');K.width=22;K.height=15;const g=K.getContext('2d'),f=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)},R='#1a1213';
 f(1,1,20,14,R);f(2,2,18,12,'#8d5430');f(2,3,1,10,'#c08248');f(2,13,18,1,'#53301c');f(19,3,1,10,'#53301c');f(0,0,22,2,R);f(1,0,20,1,'#c2473a');f(2,2,18,1,'#e0ab6c');
 f(5,4,12,8,R);for(let i=0;i<4;i++){f(6,5+i*2-(i>2?1:0),8,1,i%2?'#c9a468':'#e6c98d');f(14,5+i*2-(i>2?1:0),2,1,'#c3cfd3')}
 for(const x of [3,18])for(const y of [4,11])f(x,y,1,1,'#f3d686');return K};
AT3ARSENALBILD.neu('nw352',{
 satz:'Ten bolts in a hurry. Aiming is for people with one.',
 spitze:32,
 flaechen:[[10,-8,20,16]],
 male(z,q){const R='#1a1213',W='#7a4526',V='#ab6d3e',H='#d59f63',X='#4a2817',C='#9c2f29',CH='#cf5e49',CD='#5c1a1a',Y='#d9b45f',YD='#97733a',B='#c2973f',G='#f3d686';
  const rund=(p,w,c)=>{for(let i=1;i<p.length;i++){const [a,b]=p[i-1],[e,f]=p[i],n=Math.ceil(Math.hypot(e-a,f-b)*2),h=w>>1;for(let k=0;k<=n;k++)z.rect(Math.round(a+(e-a)*k/n)-h,Math.round(b+(f-b)*k/n)-h,w,w,c)}};
  // Bogen: drei Lagen Bambus, jede kürzer als die davor, mit Rohr umwickelt, Enden rot
  for(const s of [-1,1]){const p=[[25,0],[25,s*6],[23,s*12],[19,s*17],[14,s*21],[10,s*23]];rund(p,4,R);rund([[21,0],[21,s*6],[20,s*11],[17,s*14]],4,R);
   for(let i=1;i<p.length;i++){z.line(p[i-1][0],p[i-1][1],p[i][0],p[i][1],Y);z.line(p[i-1][0]-1,p[i-1][1],p[i][0]-1,p[i][1],YD)}
   z.line(21,s*3,21,s*6,Y);z.line(21,s*6,20,s*11,Y);z.line(20,s*3,20,s*6,YD);z.line(20,s*6,19,s*11,YD);z.line(19,s*12,17,s*14,YD);
   for(const [x,y] of [[20,5],[20,10]])z.rect(x-1,y*s-(s<0?1:0),7-(y>5?2:0),2,C);z.line(12,s*22,10,s*23,CH);z.line(14,s*20,13,s*21,C)}
  // Hüftstütze: quer, geschweift wie ein Joch
  z.poly([[-20,-7],[-17,-7],[-15,-4],[-15,5],[-17,8],[-20,8],[-19,4],[-19,-3]],R);z.poly([[-19,-6],[-17,-6],[-16,-4],[-16,5],[-17,7],[-19,7],[-18,4],[-18,-3]],W);z.line(-18,-6,-17,-3,H);z.line(-17,-3,-17,3,V);z.pix(-18,6,X);z.pix(-17,6,X);
  // Schaft: vorn schmal und leicht hochgezogen, unten eine geschnitzte Welle
  z.poly([[-16,-2],[30,-2],[32,0],[32,1],[29,3],[17,3],[14,5],[9,5],[6,3],[-16,3]],R);z.poly([[-15,-1],[29,-1],[31,0],[31,1],[28,2],[16,2],[13,4],[10,4],[7,2],[-15,2]],W);
  z.line(-15,-1,29,-1,V);z.line(-15,1,6,1,X);z.line(17,1,28,1,X);z.line(9,3,13,3,X);z.line(-12,0,-4,0,V);
  z.pix(11,2,G);z.pix(12,2,B);z.rect(29,-1,2,3,B);z.pix(29,-1,G);
  // Schiene für den Kasten, rot lackiert
  z.rect(-9,-3,29,2,R);z.line(-8,-2,18,-2,C);z.pix(-8,-2,G);z.pix(18,-2,G);
  // Bindung des Bogens am Schaft
  z.rect(20,-3,6,7,R);for(let x=21;x<25;x++)z.line(x,-2,x,3,x%2?CH:CD)},
 lebt(c,t,p){const n=p.tension==null?1:Math.max(0,Math.min(1,p.tension)),dx=Math.round(6-10*n),glatt=c.imageSmoothingEnabled;c.imageSmoothingEnabled=false;c.drawImage(kasten(),dx-4,-17);c.imageSmoothingEnabled=glatt;
  // Hebel: dreht sich am Schaft, zieht den Kasten mit, oben der Quergriff
  const bx=dx+1,L=Math.hypot(bx,11),ux=bx/L,uy=-11/L,X=i=>Math.round(3+ux*i),Y=i=>Math.round(1+uy*i),x=X(23),y=Y(23);
  c.fillStyle='#1a1213';for(let i=0;i<23;i+=2)c.fillRect(X(i)-1,Y(i)-1,4,3);c.fillRect(x-4,y-2,9,5);
  c.fillStyle='#c07c46';for(let i=0;i<22;i+=2)c.fillRect(X(i),Y(i)-1,2,2);
  c.fillStyle='#9c2f29';c.fillRect(x-3,y-1,7,3);c.fillStyle='#cf5e49';c.fillRect(x-3,y-1,7,1);
  c.fillStyle='#f3d686';c.fillRect(3,1,2,1);c.fillRect(dx+4,-10,2,1)}
})})();
