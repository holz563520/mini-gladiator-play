// NS025 Targe (Kleiner Rundschild 1+). Vorbild: Highland-Targe, Schottland, 17. und 18. Jh., um 49 cm: Holz mit geprägtem Leder, Messingnägel in Kreisen, Messingbuckel mit eingeschraubtem Dorn, hinten Fell, Griff und Armriemen. In der Schildhand steckte oft noch ein Dirk: Sein Griff schaut oben rechts, die Klinge unten links heraus. Oben links hat ein Breitschwert eine Kerbe hinterlassen.
(function(){
// u längs des Dirks (nach unten links), v quer dazu
const U=(x,y)=>(y-x)*.7071,V=(x,y)=>(x+y)*.7071,
 dirk=(x,y)=>{const u=U(x,y),v=Math.abs(V(x,y));return u>0?u<=17.2&&v<=Math.min(2,(18-u)*.42):u>=-14.2&&(u<-12?v<=2.2:v<=1.3)},
 kerbe=(x,y)=>x<0&&y<0&&Math.abs(x-y+3)<(-(x+y)-9.4)*.6;
// Klinge und Griff in den Farben von Stahl, Wurzelholz und Messing; s = Spiegelung für die Rückseite
function male(z,s,von){for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){if(!dirk(x,y))continue;const u=U(x,y),v=V(x,y);if(u>-9&&u<von)continue;
 z.pix(s*x,y,u>0?(v<-.8?'#f2f8f6':v<.5?'#b9c6ca':'#6f8087'):u<-12?(v<0?'#f4d583':'#b98a35'):Math.round(u)%2?'#3c241a':'#7a4d30')}}
AT3ARSENALBILD.neu('ns025',{
 satz:'The spike is for hugs. The dirk is for goodbyes.',
 umriss:(x,y)=>x*x+y*y<=98&&!kerbe(x,y)||dirk(x,y),
 vorn(z,q){const f=z.farben,L='#8a4f2c',H='#b8743f',D='#5e321c',X='#3a1d11',G='#dba844',g='#ffe395',k='#8b6124';
  z.rect(-17,-17,35,35,D);male(z,1,9);
  // Leder: Rand, äußeres Band, dunkler Ring in der Farbe des Hauses, inneres Feld
  for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){const r=Math.hypot(x,y),l=-x-y;if(r>10)continue;
   z.pix(x,y,r>8.2?(l>5?H:l<-6?X:D):r>5.4?(l>4?H:l<-5?D:L):r>4.3?f.stoff:l>2?H:L)}
  // frisches Holz in der Kerbe
  for(const[x,y]of[[-5,-3],[-4,-4],[-6,-2],[-5,-4]])z.pix(x,y,'#e3bd88');
  // zwei Nagelkreise aus Messing
  for(let i=0;i<14;i++){const a=(i+.5)/14*Math.PI*2,x=Math.round(7.2*Math.cos(a)),y=Math.round(7.2*Math.sin(a));if(!(x<-2&&y<-2))z.pix(x,y,x+y<0?g:G)}
  for(const[x,y]of[[0,-5],[5,0],[0,5],[-5,0],[4,-3],[4,3],[-4,3]])z.pix(x,y,x+y<0?g:G);
  // Messingbuckel, darauf der Dorn: man sieht von vorn auf die Spitze, sein Schatten fällt nach unten rechts
  z.kreis(0,0,2.8,k);z.kreis(0,0,2,G);z.pix(-1,-2,g);z.pix(-2,-1,g);z.pix(1,2,k);z.pix(2,1,k);
  z.line(1,1,3,3,X);z.rect(-1,-1,2,2,'#7d8d94');z.pix(-1,-1,'#ffffff');z.pix(0,-1,'#d3dee0')},
 hinten(z,q){const f=z.farben,W='#a98a62',V='#cbb089',X='#75583a',D='#3f2718',G='#dba844';
  z.rect(-17,-17,35,35,X);
  // Futter aus Hirschfell: kurze Haarstriche, Lederkante umgeschlagen
  for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++){const r=Math.hypot(x,y),n=((x*5+y*8)%11+11)%11;if(r<=10)z.pix(x,y,r>8.4?(x+y<0?'#8a4f2c':'#5e321c'):n<2?V:n<4?X:W)}
  for(const[x,y]of[[5,-3],[4,-4],[6,-2],[5,-4]])z.pix(x,y,'#e3bd88');
  // Armriemen links, Griff rechts; der Dirk steckt davor in der Hand
  z.rect(-5,-6,4,12,D);z.rect(-5,-6,3,12,f.leder);z.line(-5,-5,-5,4,'#a97c4e');for(const y of[-6,5])z.rect(-5,y,3,1,G);
  male(z,-1,-9);
  z.rect(2,-5,4,10,D);z.rect(2,-5,3,10,'#8f5b34');for(let y=-4;y<5;y+=2)z.pix(3,y,'#c08a56');for(const y of[-5,4])z.rect(2,y,3,1,G)}
});
})();
