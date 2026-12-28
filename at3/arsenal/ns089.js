// NS089 Assyrian Siege (Turmschild 2+). Vorbild: der mannshohe Belagerungsschild auf den Reliefs von Nimrud und Ninive (9. bis 7. Jh. v. Chr.): Schilfbündel oder Flechtwerk, mit Leder gebunden, das obere Ende zum Träger hin umgebogen, damit auch von oben nichts trifft. Schräg von vorn gemalt, sonst sähe man die Krümmung nicht.
(function(){
// unten gerade (Achse x), oben ein Bogen um C nach hinten (links); r = Lage quer (0 innen … 24 außen), v = Weg nach oben; nach oben hin wird der Schild schmaler
const CX=-16.5,CY=0,IN=6.1,AU=29.9;
const lage=(x,y)=>{if(y>=CY)return[(x-CX-IN)/(AU-IN)*24,CY-y];const r=Math.hypot(x-CX,y-CY),v=Math.atan2(CY-y,x-CX)*20,a=IN+v*.27,b=AU-v*.22;return[(r-a)/(b-a)*24,v]};
const ENDE=[25,28,26,29,27,28],UNTEN=[23,22,23,21,23,22];
const da=(x,y)=>{x=Math.round(x);y=Math.round(y);const [r,v]=lage(x,y);if(r<0||r>24||y>23)return false;const i=Math.min(5,Math.floor(r/4));return v<=ENDE[i]&&y<=UNTEN[i]};
const S=['#c4a65e','#e6cf8c','#8f7438'],D='#33230f';
function schilf(z,m,dunkel){for(let y=-24;y<=23;y++)for(let x=-16;x<=16;x++){const u=m?-x:x;if(!da(u,y))continue;const [r,v]=lage(u,y),t=r/4,i=Math.floor(t),k=t-i,h=k<.2?3:k<.5?1:k<.78?0:2;
 // jedes Bündel rund: heller Rücken, dunkle Fuge; oben im Bogen fällt mehr Licht darauf
 z.pix(x,y,h===3?'#5a431d':(Math.round(v)+i*5+90)%13===0&&h<2?S[2]:dunkel?['#a88b4c','#c5a866','#79602f'][h]:v>16&&h===0?S[1]:S[h])}}
// Bindung quer über alle Bündel bei Höhe v
const band=(z,m,v0,dick,f)=>{for(let y=-24;y<=23;y++)for(let x=-16;x<=16;x++){const u=m?-x:x;if(!da(u,y))continue;const [r,v]=lage(u,y),d=v-v0;if(d>=-1&&d<dick+1)z.pix(x,y,d<0||d>=dick?D:f(r,d))}};
AT3ARSENALBILD.neu('ns089',{
 satz:'Bends backwards for you. Nobody else here will.',
 umriss:da,
 vorn(z,q){const f=z.farben,L=['#8a4d2b','#b06d40','#5e311a'];schilf(z);
  const leder=(r,d)=>{const k=(r/4)%1;return k<.2?L[2]:d>=2&&k<.8?L[1]:L[0]};
  for(const v of [-20,-1,20])band(z,0,v,3,leder);
  // breites Tuchband in der Farbe des Hauses, weiße Stufenzinnen darauf
  band(z,0,-13,6,(r,d)=>{const k=Math.floor(r)%6;return d>=5||d<1?'#efe0b4':(k===0||k===1)&&d>=1&&d<4||(k===5||k===2)&&d<2.5?'#efe0b4':f.stoff});
  // Bronzekante rechts, wo die Schläge ankommen
  for(let y=-24;y<=22;y++)for(let x=-14;x<=14;x++)if(da(x,y)){const [r,v]=lage(x,y);if(r>21.4)z.pix(x,y,r>22.4?'#8b5f28':(Math.round(v)+60)%7===0?'#fff0bd':'#cf9a4a')}
  // zwei Pfeile, die es nicht geschafft haben
  for(const [x,y] of [[2,4],[7,-7]]){z.rect(x-1,y-1,3,3,D);z.line(x,y,x+4,y-3,'#5b3a1c');z.line(x,y-1,x+4,y-4,'#e2c088');z.pix(x+5,y-4,'#efe6d8');z.pix(x+4,y-5,'#efe6d8');z.pix(x+5,y-5,'#b0473a')}
  for(const [x,y] of [[-5,8],[-1,14],[4,10]]){z.pix(x,y,'#f6e7b0');z.pix(x+1,y-1,'#f6e7b0')}},
 hinten(z,q){const f=z.farben,H=['#8f6038','#c08d58','#5b3a20'];schilf(z,1,1);
  for(const v of [-20,20])band(z,1,v,3,()=>'#6d3c20');
  // gebogene Rute als Rückgrat, folgt der Krümmung
  for(let y=-24;y<=23;y++)for(let x=-16;x<=16;x++)if(da(-x,y)){const [r,v]=lage(-x,y),d=r-12;if(v<26&&Math.abs(d)<=2.4)z.pix(x,y,Math.abs(d)>1.5?D:d>.4?H[1]:d<-.6?H[2]:H[0])}
  // Querleisten, Griff und Armschlaufe
  for(const y of [-1,13]){z.rect(-12,y-1,19,5,D);z.rect(-12,y,19,3,H[0]);z.rect(-12,y,19,1,H[1]);for(const x of [-10,-3,4]){z.line(x-1,y-1,x+1,y+2,'#ead9ac');z.line(x+1,y-1,x-1,y+2,'#ead9ac')}}
  z.rect(-8,4,11,7,D);z.rect(-7,5,9,5,f.leder);z.rect(-7,5,9,1,'#b17e4b');for(const x of [-5,-3,-1])z.line(x,6,x,9,D)}
});
})();
