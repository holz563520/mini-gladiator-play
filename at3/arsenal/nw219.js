// NW219 Tide Clock (Dreizack 6++). Vorbild für die Scheibe: astronomische Uhren mit Mondalter und Gezeiten, etwa die Standuhr „Graves Tompion“ (Metropolitan Museum 1999.48.2) oder James Fergusons Gezeitenuhr, 18. Jh., deren Drehscheibe das Hochwasser an der London Bridge anzeigt. An einem Dreizack gab es das nie, das ist erfunden: Silber, Außenzinken als brechende Wellen, am Hals dreht sich eine kleine Mondscheibe in einem Stundenring.
(function(){
// Mondscheibe um 24/0: je Zeile teilt die gedrehte Mittellinie Licht und Schatten, so bleiben es wenige Rechtecke
const MX=24,RAD=[2,3,4,4,4,4,4,3,2];
function mond(re,w){const c=Math.cos(w),s=Math.sin(w);
 for(let y=-4;y<=4;y++){const h=RAD[y+4],hell=x=>x*c+y*s>0;let a=-h;while(a<=h){const f=hell(a);let b=a;while(b<h&&hell(b+1)===f)b++;re(MX+a,y,b-a+1,1,f?'#eef3f4':'#1d2f5c');a=b+1}}
 const p=(r,d,f)=>re(MX+Math.round(Math.cos(w+d)*r),Math.round(Math.sin(w+d)*r),1,1,f);p(2.6,.5,'#aab9c4');p(2.4,-.7,'#c3d0d8');p(2.7,Math.PI+.6,'#f4d98a');p(2.6,Math.PI-.7,'#8fb0e0')}
// 48 Stellungen, jede erst beim ersten Zeigen gemalt: im Kampf bleibt ein einziges kleines Bild je Figur
const N=48,TAU=Math.PI*2,BILD=[];
function stellung(i){const b=typeof OffscreenCanvas==='function'?new OffscreenCanvas(9,9):Object.assign(document.createElement('canvas'),{width:9,height:9}),c=b.getContext('2d');mond((x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x-MX+4,y+4,w,h)},i/N*TAU-.6);return b}
AT3ARSENALBILD.neu('nw219',{
 satz:'High tide twice a day. Yours goes out once.',
 spitze:52,
 flaechen:[[31,-19,21,39]],
 male(z,q){const R='#121823',D='#56687a',M='#a3b4c0',L='#cddae1',H='#ffffff',B='#2f6f9e',O='#0f1524',W='#1f3157',V='#4a6aa3',X='#141f3a',G='#d3a648',C='#fbe7a8',g='#83611f';
  // Schaft: nachtblauer Lack, darauf laufen Silberwellen; hinten eine Silberkappe mit Mondstein
  z.rect(-15,-2,33,5,O);z.rect(-15,-1,33,3,W);z.line(-15,-1,17,-1,V);z.line(-15,1,17,1,X);for(const x of[-14,-11,9,12,15]){z.pix(x,0,L);z.pix(x+1,-1,H);z.pix(x+2,0,M)}
  z.poly([[-21,0],[-19,-3],[-15,-3],[-15,4],[-19,4],[-21,1]],R);z.rect(-18,-2,3,5,M);z.line(-18,-2,-16,-2,H);z.line(-18,2,-16,2,D);z.rect(-20,-1,2,3,'#bfe0f2');z.pix(-20,-1,H);z.pix(-19,1,'#7fa8c8');
  // Griff: Silberdraht über blauem Leder
  z.rect(-8,-2,16,5,O);z.rect(-7,-1,14,3,'#33456b');for(let x=-7;x<6;x+=3)z.line(x,1,x+2,-1,L);for(const x of[-9,7]){z.rect(x,-2,2,5,D);z.rect(x,-1,2,2,L);z.pix(x,-1,H)}
  // Zinken: Mittellinien, gerastert, gerandet
  const k=(x,y)=>x+','+y,ast=(L0,F)=>{const m=new Map();for(const P of L0)for(let i=0;i<P.length-1;i++){const A=P[Math.max(0,i-1)],a=P[i],b=P[i+1],E=P[Math.min(P.length-1,i+2)];for(let j=0;j<=16;j++){const t=j/16,f=n=>.5*(2*a[n]+(b[n]-A[n])*t+(2*A[n]-5*a[n]+4*b[n]-E[n])*t*t+(3*a[n]-A[n]-3*b[n]+E[n])*t*t*t),cx=f(0),cy=f(1),r=a[2]+(b[2]-a[2])*t;for(let x=Math.floor(cx-4);x<=cx+4;x++)for(let y=Math.floor(cy-4);y<=cy+4;y++)if(x<52&&Math.hypot(x-cx,y-cy)<=r+.2)m.set(k(x,y),[x,y])}}
   for(const[x,y]of m.values())for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+a<52&&!m.has(k(x+a,y+b)))z.pix(x+a,y+b,R);
   for(const[x,y]of m.values()){const o=!m.has(k(x,y-1)),u=!m.has(k(x,y+1));z.pix(x,y,o?H:u?D:(x*3+y*5+200)%11===0?B:!m.has(k(x,y-2))?L:M)}};
  // außen: Welle, die nach außen bricht, mit einer kleinen Gischtlocke
  for(const s of[-1,1]){const f=P=>P.map(([x,y,r])=>[x,s*y+.0,r]);ast([f([[25,5,1.5],[29,9.5,2.1],[35,10.8,2.1],[40,9.4,1.7],[44.5,10.6,1.2],[48.5,14.5,.2]]),f([[33,11,1.6],[34.5,14.5,1.5],[38.5,16.2,1.1],[41,14.2,.5]])])}
  // Mitte: schmales Blatt mit blauer Rinne
  z.poly([[29,-2],[34,-2],[38,-4],[42,-4],[47,-2],[52,0],[52,1],[47,3],[42,5],[38,5],[34,3],[29,3]],R);z.poly([[29,-1],[34,-1],[38,-3],[42,-3],[47,-1],[51,0],[51,1],[47,2],[42,4],[38,4],[34,2],[29,2]],M);
  z.line(30,-1,34,-1,H);z.line(35,-2,38,-3,H);z.line(38,-3,41,-3,H);z.line(42,-3,46,-1,H);z.line(47,0,51,0,H);z.line(37,-2,42,-2,L);z.line(32,0,46,0,B);z.line(33,1,44,1,D);z.line(38,3,41,3,D);z.line(42,3,46,1,D);
  // Stundenring: vergoldet, zwölf Kerben, vor den Wurzeln der Zinken
  z.rect(16,-2,3,5,R);z.rect(16,-1,3,3,L);z.pix(17,-1,H);z.pix(17,1,D);
  for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){const h=Math.hypot(x,y);if(h>7.3)continue;z.pix(MX+x,y,h>6.4?R:h>4.7?(x+y<-3?C:x+y>4?g:G):R)}
  for(let i=0;i<12;i++){const a=i*Math.PI/6;if(i%3===0)z.pix(MX+Math.round(Math.cos(a)*5.6),Math.round(Math.sin(a)*5.6),'#4a2f10')}
  mond((x,y,b,h,f)=>z.rect(x,y,b,h,f),-.6)},
 lebt(c,t,pose){const i=((Math.round(t*.7/TAU*N)%N)+N)%N;c.imageSmoothingEnabled=false;c.drawImage(BILD[i]||(BILD[i]=stellung(i)),MX-4,-4)}
});
})();
