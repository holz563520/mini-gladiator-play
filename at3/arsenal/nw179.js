// NW179 Volcano's Knuckle (Hammer 6++). Erfunden: eine Faust aus Obsidian an einem verkohlten Stiel. Belegt ist nur der Stoff: Obsidian ist vulkanisches Glas aus schnell erkalteter Lava und bricht in muscheligen, scharfen Flächen; in Mittelamerika saß er in Keulen, Speeren und Messern. Echter Obsidian glimmt nicht mehr, hier schon: Das Rot wandert durch die Risse zwischen den Bruchflächen, im Sieg schneller.
(function(){
// Bruchflächen: Mittelpunkte mit Farbe; jeder Bildpunkt gehört zur nächsten Fläche, wo zwei fast gleich weit sind, läuft ein Riss
const F=[[22,-11,3],[27,-12,4],[31,-12,2],[35,-10,1],[21,-4,2],[26,-6,1],[31,-5,3],[36,-4,0],[22,2,1],[27,1,2],[32,2,1],[36,3,0],[24,7,2],[29,8,0],[33,8,1],[29,13,1]],FARBE=['#15121d','#211d2c','#322c42','#4a4260','#6d638a'],KN=[[21.6,-12,2.7],[26.5,-13.6,2.7],[31.5,-13.3,2.7],[35.8,-11,2.3]],P=[[19,-10],[37,-9],[38,3],[35,8],[31,15],[28,14],[22,8],[19,3]];
const innen=(x,y)=>{if(KN.some(k=>(x-k[0])**2+(y-k[1])**2<k[2]**2))return true;let r=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r};
const kopf=()=>{const A=[];for(let y=-17;y<17;y++)for(let x=17;x<40;x++){if(!innen(x,y))continue;const d=F.map((f,i)=>[Math.hypot(x-f[0],(y-f[1])*.9),i]).sort((a,b)=>a[0]-b[0]),f=F[d[0][1]],r=d[1][0]-d[0][0]<.75&&y>-10&&innen(x-1,y)&&innen(x+1,y)&&innen(x,y+1);A.push([x,y,f[2],r,x-f[0]+y-f[1]])}return A};
// Glut in sechs Bildern vorgezeichnet (hält die Zeichenzeit klein), erst beim ersten Zeichnen, denn tools/arsenal-index.cjs liest die Datei ohne Browser
let GLUT=null;const vor=()=>{const A=kopf().filter(a=>a[3]&&!(a[0]<25&&Math.abs(a[1])<5)/* dort liegen die Klammern darüber */);return[0,1,2,3,4,5].map(n=>{const k=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(24,34):Object.assign(document.createElement('canvas'),{width:24,height:34}),m=k.getContext('2d');
 for(const[x,y]of A){const w=Math.sin(n*Math.PI/3+x*.33+y*.27);m.fillStyle=w>.72?'#fff0a0':w>.25?'#ffa53a':w>-.35?'#ee4a1c':'#a01e14';m.fillRect(x-17,y+17,1,1)}return k})};
AT3ARSENALBILD.neu('nw179',{
 satz:'The mountain made a fist once. This is what was left on the ground.',
 spitze:40,
 flaechen:[[18,-17,20,11],[21,7,15,10],[37,-2,3,5]],
 male(z,q){const R='#08070c',N='#ffd98a',G='#c98a3c',B='#7d4a1c',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+u<40&&!S.has((x+u)+','+(y+v)))z.pix(x+u,y+v,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // Stiel: verkohltes Holz mit Glutpunkten, Griff mit grauem Leder, Kupferringe
  for(let x=-19;x<20;x++)for(let y=-1;y<2;y++)p(x,y,x>-11&&x<8?((x+y+30)%4===0?'#2d2a30':y<0?'#8a8288':y?'#454049':'#645d66'):y<0?((x%5)?'#5b4a46':'#8d7a72'):y?'#231b1c':(x%4?'#3b2f2e':'#231b1c'));
  for(const x of[-14,-17,12])p(x,0,'#e0521f');p(13,1,'#a01e14');for(const x of[-11,8])for(let y=-2;y<3;y++)p(x,y,y<0?N:y?B:G);
  for(let y=-2;y<3;y++){p(-20,y,y<0?N:y?B:G);p(-19,y,y<0?G:B)}rand();
  // Splitter auf der Achse
  for(let x=36;x<40;x++){const h=x<38?1:0;for(let y=-h;y<=h;y++)p(x,y,y<0||!h?'#cfc8ea':y?FARBE[1]:FARBE[4])}rand();
  // Faust: Flächen, Glanzlicht oben links in jeder, Risse in der Grundglut
  for(const[x,y,f,r,s]of kopf())p(x,y,r?'#a01e14':FARBE[Math.max(0,Math.min(4,f+(s<-2?1:s>3?-1:0)))]);
  // Glanz auf den Knöcheln und dunkle Kerben dazwischen
  for(const[a,b]of[[21,-13],[26,-15],[31,-15],[35,-12]]){p(a,b,'#ffffff');p(a-1,b,'#b9b0dc');p(a+1,b,'#b9b0dc');p(a-1,b+1,'#8d83b4')}for(const[x,y]of[[24,-11],[24,-10],[24,-9],[29,-12],[29,-11],[29,-10],[34,-11],[34,-10],[34,-9]])p(x,y,R);
  p(20,-6,'#b9b0dc');p(20,-5,'#8d83b4');p(30,-7,'#b9b0dc');p(24,5,'#8d83b4');p(23,6,'#b9b0dc');rand();
  // zwei Kupferklammern halten die Faust am Stiel
  for(const s of[-1,1])for(let x=15;x<24;x++){const y=s*(x<19?2:3);p(x,y,s<0?(x%3?G:N):x%3?B:G)}for(let y=-2;y<3;y++)p(15,y,y<0?N:y?B:G);p(23,-3,N);p(23,3,N);rand()},
 lebt(c,t,p){GLUT=GLUT||vor();c.imageSmoothingEnabled=false;c.drawImage(GLUT[Math.floor(t*(p.sieg?7:3))%6],17,-17)}
});
})();
