// NW155 Bulawa (Streitkolben 5). Vorbild: der Hetmansstab, in Polen das Zeichen des Oberbefehlshabers, 17. Jh.: runder Kopf auf geradem Stiel, oft persische oder türkische Arbeit, ganz mit Gold überzogen, dazu blauer Schmelz, Türkise und Rubine (Schatzkammer auf dem Wawel).
// Frei erfunden: die Anordnung der Steine und wo der blaue Schmelz sitzt. Der Kopf ist eine Kugel, daran erkennt man ihn.
AT3ARSENALBILD.neu('nw155',{
 satz:'Point it at an army and the army moves. Point it at a man...',
 spitze:37,
 flaechen:[[19,-9,18,19]],
 male(z,q){const R='#20130a',G='#d79f35',c='#f1c65c',C='#fff0b2',g='#9a661f',t='#5f3b13',T='#2fa9a4',b='#8df0e2',v='#12605f',A='#c32a36',a='#ff8d84',B='#274d95',s='#6a94d8';
  const P=new Map(),p=(x,y,f)=>P.set(x+','+y,[x,y,f]);
  // Stiel: Goldrohr mit blauen Schmelzfeldern, Ringe, Griff aus gepunztem Gold
  for(let x=-13;x<21;x++)for(let y=-1;y<2;y++)p(x,y,y<0?c:y?g:G);
  for(let x=-10;x<7;x++)for(let y=-1;y<2;y++)if((x+y*2+30)%4===0)p(x,y,y>0?t:g);else if((x+y*2+30)%4===1&&y<1)p(x,y,C);
  for(let x=10;x<17;x++){p(x,0,x===13?C:B);p(x,-1,x%2?s:B);p(x,1,x===13?G:'#152c5c')}
  for(const x of[-11,7,9,17])for(let y=-2;y<3;y++)p(x,y,y<-1?C:y>1?t:y<1?c:G);
  // Knauf: kleine Kugel mit Tuerkis
  for(let x=-18;x<-12;x++)for(let y=-3;y<4;y++)if(Math.hypot(x+15,y)<3.2)p(x,y,y<-1?C:y>1?g:G);p(-15,0,T);p(-15,-1,b);p(-14,0,v);
  // Hals: schmaler Ring, dann sitzt die Kugel frei auf
  for(let x=18;x<21;x++){const h=x===19?3:2;for(let y=-h;y<=h;y++)p(x,y,y===-h?C:y<0?c:y===h?t:G)}
  // Kopf: Kugel mit Licht von links oben und Gegenlicht unten, zwei gepunzte Laengengrade
  const X=27.5,r=8.1;for(let y=-8;y<9;y++)for(let x=19;x<36;x++){const e=Math.hypot(x-X,y);if(e>r)continue;const l=(-(x-X)*.55-y)/r,m=Math.sqrt(Math.max(0,1-(y/r)**2))*r,st=Math.abs(Math.abs(x-X)-m*.56)<.55;
   p(x,y,st?(l>.35?G:t):l>.8?C:l>.3?c:l>-.4?G:l>-.95?g:t)}
  p(23,-5,'#ffffff');p(24,-6,C);
  // Steine: ein Rubin in der Mitte, vier Tuerkise im Kreuz darum, jeder in dunkler Fassung
  for(let x=-2;x<4;x++)for(let y=-2;y<3;y++)if(Math.abs(x-.5)+Math.abs(y)<3.6)p(27+x,y,Math.abs(x-.5)+Math.abs(y)>2.4?t:x<1&&y<0?a:y>0?'#7d1520':A);
  for(const[x,y]of[[27,-6],[27,5],[22,-1],[32,-1]]){p(x,y,b);p(x+1,y,T);p(x,y+1,T);p(x+1,y+1,v);if(x===27){p(x-1,y,t);p(x+2,y,t);p(x-1,y+1,t);p(x+2,y+1,t)}else{p(x,y-1,t);p(x+1,y-1,t);p(x,y+2,t);p(x+1,y+2,t);p(x,y,b)}}
  // Schraube oben: kleiner Goldknopf haelt den Kopf
  for(let y=-1;y<2;y++)p(35,y,y<0?C:y?g:c);
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,f]of P.values())z.pix(x,y,f)}
});
