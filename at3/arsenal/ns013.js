// NS013 Grotesque Face (Buckler 4). Vorbild: getriebene Fratzen der Renaissance: Augsburger Maskenvisiere um 1515 (Kolman Helmschmid, Metropolitan Museum 04.3.286a) und getriebene Prunkschilde des 16. Jh. aus Mailand und Augsburg. Die Fratze selbst ist frei erfunden: Fledermausohren, Knollennase, herausgestreckte Zunge; reines Ornament.
(function(){
// halbe Breite des Gesichts je Zeile, unten hängt die Zunge heraus; Ohren als [von, bis]
const B={'-8':3,'-7':4,'-6':5,'-5':6,'-4':6,'-3':6,'-2':6,'-1':6,0:6,1:6,2:5,3:5,4:5,5:4,6:3,7:2,8:2,9:1};
const O={'-8':[10,11],'-7':[9,11],'-6':[9,11],'-5':[7,11],'-4':[7,10],'-3':[7,9],'-2':[7,8],'-1':[7,7]};
// gerundet, weil die Nahaufnahme feiner abfragt als in ganzen Bildpunkten
const kopf=(x,y)=>Math.round(Math.abs(x))<=B[Math.round(y)],ohr=(x,y)=>{const o=O[Math.round(y)],a=Math.round(Math.abs(x));return !!o&&a>=o[0]&&a<=o[1]};
const F={H:'#f8fcfb',L:'#cbd6d9',M:'#95a3a9',m:'#74828a',D:'#4b575e',X:'#161a1d',G:'#d8a638',K:'#ffeaa8',g:'#8a5e1f',R:'#c0483a',r:'#7c2622',P:'#ec8a74'};
// Zeilen y −7 … 8, je Zeichen ein Bildpunkt x −6 … 6
const BILD=[
'...LHLLMMm...',
'..LHLLDMMmD..',
'.KGLLMDMMGgD.',
'.LKGGLDMGGgD.',
'.LXXKGDGgXXD.',
'.LXKXLHmXKXD.',
'.LDXDLHmDXDD.',
'.LHLLHLMmMmD.',
'.HHLMXLXmMmD.',
'.LLDDmmmDDmD.',
'..DXHXHXHXD..',
'..mXXPRrXXD..',
'...mXPRrXD...',
'....XPRrX....',
'.....PRr.....',
'.....RRr.....'];
AT3ARSENALBILD.neu('ns013',{
 satz:'It has seen worse faces. It broke most of them.',
 umriss:(x,y)=>kopf(x,y)||ohr(x,y),
 vorn(z,q){
  for(const y in O)for(let a=O[y][0]-1;a<=O[y][1];a++){z.pix(-a,+y,a>=O[y][1]-1?F.L:a<=O[y][0]?F.D:F.g);z.pix(a,+y,a>=O[y][1]-1?F.M:a<=O[y][0]?F.D:F.g)}
  BILD.forEach((s,i)=>{for(let k=0;k<13;k++)z.pix(k-6,i-7,F[s[k]]||(k<6?F.L:F.D))})},
 hinten(z,q){const f=z.farben;
  // Rückseite des Treibens: hohl, Licht unten rechts; Augen und Mund als Dellen
  for(let y=-8;y<=9;y++)for(let x=-11;x<=11;x++)if(ohr(x,y))z.pix(x,y,x<0?F.m:F.M);else if(kopf(x,y)){const r=Math.hypot(x*1.3,y);z.pix(x,y,Math.abs(x)>=B[y]-1||y<-6?F.M:r>5&&x+y>2?F.m:F.D)}
  for(const x of[-3,3]){z.rect(x-1,-4,3,2,F.M);z.pix(x,-4,F.L)}z.rect(-3,4,7,1,F.M);z.rect(-1,5,3,4,F.m);z.pix(0,6,F.M);
  // Ledergriff quer, goldene Nieten
  z.rect(-6,-1,13,4,F.X);z.rect(-5,0,11,2,f.leder);z.rect(-5,0,11,1,'#a8754c');for(const x of[-2,0,2])z.line(x,0,x,1,'#4a3020');for(const x of[-5,5]){z.pix(x,0,F.K);z.pix(x,1,F.G)}}
});
})();
