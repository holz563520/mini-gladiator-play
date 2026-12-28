// NS093 Tate (Turmschild 4). Vorbild: der japanische Setzschild des Mittelalters: zwei bis vier dicke Bretter, hinten durch zwei Querleisten verbunden, mit einer Klappstütze zum Hinstellen, vorn das Zeichen des Hauses in Schwarz. Hier ein erfundenes: Ring mit Punkt, darunter zwei Balken. Die Bretter sind verschieden lang, Leisten und Stütze ragen seitlich hinaus.
(function(){
// drei Bretter [von x, bis x, oben, unten]
const BR=[[-11,-4,-17,19],[-3,3,-22,20],[4,11,-19,18]];
const brett=(x,y)=>BR.findIndex(([a,b,o,u])=>x>=a&&x<=b&&y>=o&&y<=u&&!((x===a||x===b)&&y===o));
const leiste=(x,y)=>Math.abs(x)>=12&&Math.abs(x)<=14&&(y>=-12&&y<=-9||y>=9&&y<=12);
// Klappstütze: schräg nach links unten
const stuetze=(x,y)=>y>=9&&y<=22&&Math.abs(x+9.5+(y-9)*.42)<=(y>20?2.6:1.6);
const da=(x,y)=>{x=Math.round(x);y=Math.round(y);return brett(x,y)>=0||leiste(x,y)||stuetze(x,y)};
const C=[['#c89a5e','#e6c288','#9b713f'],['#d2a669','#f0cf97','#a67a46'],['#be9056','#dcb67c','#8f673a']],D='#22160f',S='#1b1a1f',T='#43444f',H=['#7d5630','#a87a48','#553820'],E='#59636b',e='#a9b5ba',G='#d9a945',L='#ffe9a8';
const bretter=(z,m)=>{for(let y=-22;y<=22;y++)for(let x=-11;x<=11;x++){const u=m?-x:x,i=brett(u,y);if(i<0)continue;const [a,b,o]=BR[i],k=m?b-u:u-a,w=b-a,c=C[i];
 // Fase links hell, rechts dunkel, Fuge; Maserung in langen Zügen, ein Ast im rechten Brett
 z.pix(x,y,k===w?D:k===0?c[1]:k===w-1?c[2]:y-o<3?c[1]:((k*5+i*3+Math.floor((y+k*2+60)/8)*7)%10<2)?c[2]:c[0])}};
const beschlag=(z,m)=>{for(const y of [-12,9])for(const s of [-1,1]){const x=s<0?-14:12;z.rect(x,y,3,4,H[0]);z.rect(x,y,3,1,H[1]);z.rect(x,y+3,3,1,H[2])}};
const bein=(z,m)=>{for(let y=9;y<=22;y++)for(let x=-17;x<=-6;x++)if(stuetze(x,y)){const d=x+9.5+(y-9)*.42;z.pix(m*x,y,y>20?(d*m<0?e:E):d*m<-.5?H[1]:d*m>.6?H[2]:H[0])}};
AT3ARSENALBILD.neu('ns093',{
 satz:'Also a table, a bridge and a stretcher. Mostly a stretcher.',
 umriss:da,
 vorn(z,q){const f=z.farben;z.rect(-18,-23,34,47,D);bein(z,1);beschlag(z);
  // Schatten des Schilds auf der Stütze
  for(let y=9;y<=19;y++)if(stuetze(-12,y))z.pix(-12,y,H[2]);
  bretter(z);
  // Zeichen in schwarzem Lack: Ring und Punkt, über die Fugen hinweg, mit Glanz oben links
  for(let y=-14;y<=6;y++)for(let x=-10;x<=10;x++){if(brett(x,y)<0)continue;const r=Math.hypot(x,y+4);if(r<=9.4&&r>=6.4||r<=3.4){const l=x+y+4,fu=x===-4||x===3;z.pix(x,y,fu?D:(r>6.4&&l<-9&&r<8.2)||(r<=3.4&&l<-2&&r<2.8)?T:S)}}
  z.pix(-1,-6,'#8d90a0');z.pix(-6,-9,'#8d90a0');z.pix(-5,-10,'#8d90a0');
  // zwei Balken darunter, dazwischen die Farbe des Hauses
  for(let x=-10;x<=10;x++){const fu=x===-4||x===3;for(let y=9;y<=16;y++)if(brett(x,y)>=0)z.pix(x,y,fu?D:y===11||y===14?C[1][1]:y===12||y===13?f.stoff:y===9||y===15?T:S)}
  // Eisenschuhe oben mit vergoldeten Nieten
  for(const [a,b,o] of BR){z.rect(a,o,b-a,3,E);z.rect(a,o,b-a,1,e);z.rect(a,o+3,b-a,1,D);z.pix(a+2,o+1,L);z.pix(b-2,o+1,L);z.pix(a+2,o+2,G);z.pix(b-2,o+2,G)}
  // Nägel der Leisten
  // zwei Pfeile, federnah abgebrochen
  for(const [x,y,n] of [[7,5,4],[-8,6,3]]){z.rect(x-1,y-1,3,3,D);for(let k=0;k<=n;k++){z.pix(x+k,y-k,'#6b4a26');z.pix(x+k,y-k-1,'#e8cb92')}z.pix(x+n+1,y-n-2,'#f4efe2');z.pix(x+n,y-n-2,'#f4efe2');z.pix(x+n+1,y-n-1,'#b9b3a3')}},
 hinten(z,q){const f=z.farben;z.rect(-18,-23,36,47,D);beschlag(z,1);bretter(z,1);
  // Pfeilspitzen, die durchgekommen sind
  for(const [x,y] of [[-7,4],[8,5]]){z.rect(x-1,y-1,3,3,D);z.pix(x,y,'#eef4f5');z.pix(x,y+1,E);z.pix(x-1,y,X)}
  for(const y of [-12,9]){z.rect(-14,y,29,4,H[0]);z.rect(-14,y,29,1,H[1]);z.rect(-14,y+3,29,1,H[2]);z.rect(-11,y+4,23,1,D);for(const x of [-9,-1,1,9]){z.pix(x,y+1,L);z.pix(x+1,y+2,D)}}
  // Klappstütze am Scharnier
  bein(z,-1);z.rect(6,7,6,5,D);z.rect(7,8,4,3,E);z.rect(7,8,4,1,e);z.pix(8,9,L);z.pix(10,9,L);
  // Griff und Armschlaufe
  z.rect(-3,-7,7,15,D);z.rect(-2,-6,5,13,H[0]);z.rect(-2,-6,1,13,H[1]);z.rect(-4,-3,9,7,D);z.rect(-3,-2,7,5,f.leder);for(const x of [-2,0,2])z.line(x,-2,x+1,2,'#c79a62')}
});
const X='#7d1f16';
})();
