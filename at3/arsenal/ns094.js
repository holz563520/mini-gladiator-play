// NS094 Gate Guard (Turmschild 4+). Vorbild: das Stadttor im Kleinen, mit dem vergitterten Guckloch des Torwächters: Eichenbohlen, Eisenbänder mit Buckelnägeln, oben Zinnen aus Eisenblech, unten die Spitzen des Fallgitters. Durch das Gitter sieht man wirklich hindurch (Löcher im Umriss).
(function(){
const zinne=(x,y)=>y>=-22&&y<-18&&(Math.abs(x)<=2||Math.abs(x)>=8&&Math.abs(x)<=12),
 spitze=(x,y)=>y>18&&y<=22&&[-10,-5,0,5,10].some(m=>Math.abs(x-m)<=(y<21?1:0)),
 loch=(x,y)=>y>=-14&&y<=-7&&(Math.abs(x)<=1||Math.abs(x)>=5&&Math.abs(x)<=7);
const da=(x,y)=>{x=Math.round(x);y=Math.round(y);return zinne(x,y)||spitze(x,y)||Math.abs(x)<=12&&y>=-18&&y<=18&&!loch(x,y)};
const D='#1a1410',E=['#5c6871','#93a1a8','#38424a'],B=[['#6e4a2e','#8f6440','#4c3220'],['#65432a','#855b3a','#452d1c'],['#75502f','#976b44','#503521']],G=['#d3a13f','#ffe9a0','#80591f'],X='#7b1d15';
const bohlen=(z,m)=>{for(let y=-18;y<=18;y++)for(let x=-12;x<=12;x++){const u=(m?-x:x)+12,i=Math.floor(u/5),k=u%5,c=B[(i*2+1)%3];z.pix(x,y,k===4?D:k===0?c[1]:k===3?c[2]:(k*3+i*5+Math.floor((y+40+i*3)/7)*3)%7===0?c[2]:c[0])}};
const band=(z,y,h)=>{z.rect(-12,y,25,h,E[0]);z.rect(-12,y,25,1,E[1]);z.rect(-12,y+h-1,25,1,E[2]);z.rect(-12,y+h,25,1,D)};
const niete=(z,x,y)=>{z.pix(x,y,G[1]);z.pix(x+1,y,G[0]);z.pix(x,y+1,G[0]);z.pix(x+1,y+1,G[2])};
// Zinnen und Fallgitterspitzen
const eisen=z=>{for(const [a,b] of [[-12,-8],[-2,2],[8,12]]){z.rect(a,-22,b-a+1,5,E[0]);z.rect(a,-21,b-a+1,1,E[1]);z.rect(a+1,-21,1,4,E[1]);z.rect(b-1,-20,1,3,E[2])}
 for(const m of [-10,-5,0,5,10]){z.rect(m-1,18,3,3,E[0]);z.pix(m-1,18,E[1]);z.rect(m,18,1,4,E[1]);z.pix(m+1,19,E[2])}};
// Rahmen des Gucklochs und zwei runde Stäbe
const gitter=(z,hell)=>{z.rect(-10,-17,21,14,D);z.rect(-9,-16,19,12,E[0]);z.rect(-9,-16,19,1,E[1]);z.rect(-9,-16,1,12,E[1]);z.rect(-9,-5,19,1,E[2]);z.rect(9,-16,1,12,E[2]);
 for(const x of [-3,3]){z.rect(x-1,-15,3,10,D);z.rect(x,-15,1,10,E[1]);for(const y of [-15,-6])z.rect(x-1,y,3,1,E[0])}
 for(const [x,y] of [[-9,-16],[8,-16],[-9,-6],[8,-6]])niete(z,x,y)};
AT3ARSENALBILD.neu('ns094',{
 satz:'Who goes there? Never mind, nobody does.',
 umriss:da,
 vorn(z,q){const f=z.farben;z.rect(-14,-24,29,48,D);bohlen(z);eisen(z);
  band(z,-1,4);band(z,13,4);for(const y of [0,14])for(const x of [-11,-6,5,10])niete(z,x,y);
  gitter(z);
  // Farbe des Hauses: Torbalken mit Messingrand
  z.rect(-11,5,23,6,D);z.rect(-11,6,23,4,f.stoff);z.rect(-11,6,23,1,'#e8d6a4');z.rect(-11,9,23,1,'#e8d6a4');
  // Schlossblech mit Schlüsselloch, blank gegriffen
  z.rect(-4,1,9,13,D);z.rect(-3,2,7,11,G[0]);z.rect(-3,2,7,1,G[1]);z.rect(-3,2,1,11,G[1]);z.rect(3,3,1,10,G[2]);z.rect(-3,12,7,1,G[2]);z.rect(-1,5,3,3,D);z.rect(0,8,1,3,D);z.pix(-1,4,G[1]);z.pix(0,4,G[1]);
  for(const [x,y] of [[-2,3],[2,3],[-2,11],[2,11]])z.pix(x,y,'#fff6d2');
  // jemand wollte hindurchgreifen: Finger abgerutscht, Blut läuft
  for(const [x,n] of [[-7,5],[-6,3],[6,6],[7,3]])z.line(x,-4,x,-4+n,X);z.pix(-7,-5,'#a83224');z.pix(6,-5,'#a83224');
  // Hiebe im Holz
  for(const [a,b,c,d] of [[-10,4,-7,2],[7,12,10,10],[-9,12,-7,10]]){z.line(a,b+1,c,d+1,D);z.line(a,b,c,d,'#c49460')}},
 hinten(z,q){const f=z.farben;z.rect(-14,-24,29,48,D);bohlen(z,1);eisen(z);gitter(z);
  // Schieber vor dem Guckloch, zur Seite geschoben
  z.rect(-9,-4,19,2,E[2]);z.rect(-9,-4,19,1,E[1]);
  // zwei Querbalken, der Torriegel in seinen Haken
  for(const y of [0,12]){z.rect(-11,y,23,4,'#7d5630');z.rect(-11,y,23,1,'#a87a48');z.rect(-11,y+3,23,1,'#553820');z.rect(-11,y+4,23,1,D);for(const x of [-10,8])niete(z,x,y+1)}
  // Griff mit Lederwicklung und Armschlaufe
  z.rect(-5,-1,11,6,D);z.rect(-4,0,9,4,f.leder);z.rect(-4,0,9,1,'#b17e4b');for(const x of [-2,0,2])z.line(x,1,x,3,D);
  z.rect(-7,7,15,4,D);z.rect(-6,8,13,2,E[0]);z.rect(-6,8,13,1,E[1]);for(const x of [-5,4]){z.rect(x-1,6,3,6,D);z.rect(x,7,1,4,E[1])}
  // Strichliste des Wächters: wer nicht hineindurfte
  for(const x of [-9,-7])for(let i=0;i<2;i++)z.line(x+i,6,x+i,10,'#cfa775')}
});
})();
