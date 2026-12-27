// NW238 Bat Wing (Hellebarde 6+). Vorbild: die italienische Corsesca „Pipistrello“ (Fledermaus, französisch chauve-souris), frühes 16. Jh.: lange gerade Klinge mit Mittelgrat, daneben zwei hochgezogene Flügelklingen mit zackigem Rand, die fremde Waffen fangen (Worcester Art Museum 48652, Cleveland 1916.1535).
// Frei erfunden: schwarzer Stahl, die Fingerknochen in den Flügeln und die roten Augen am Klingenhals. Flügel breiter als Regel 9, daran erkennt man sie.
AT3ARSENALBILD.neu('nw238',{
 satz:'Sleeps upside down. Wakes up inside someone.',
 spitze:57,
 flaechen:[[33,-5,24,11],[27,-20,18,14],[27,7,18,14]],
 male(z,q){const R='#07080c',B='#2b2f3d',b='#444b60',L='#7c88a6',H='#dfe7f7',k='#1a1c27',K='#ffffff',G='#b9892f',C='#f4d27c',g='#6b4a17',A='#ff3b2f',a='#8f1717',W='#3a2531',w='#66465a',X='#22141d';
  const P=new Map(),p=(x,y,c)=>P.set(x+','+y,[x,y,c]);
  const F=Q=>{const S=new Set();for(let y=0;y<24;y++)for(let x=14;x<60;x++){let n=0;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const s=Q[i],c=Q[j];if((s[1]>y+.5)!==(c[1]>y+.5)&&x+.5<(c[0]-s[0])*(y+.5-s[1])/(c[1]-s[1])+s[0])n^=1}if(n)S.add(x+','+y)}return S};
  // Schaft: schwarzviolettes Holz, enge Lederschnur an den Haenden, Krallenschuh
  for(let x=-19;x<27;x++)for(let y=-1;y<2;y++)p(x,y,y<0?w:y?X:W);
  for(let x=-9;x<8;x++)for(let y=-1;y<2;y++)p(x,y,(x+y+30)%3?(y<0?'#3b3f4f':k):L);
  for(const x of[-11,9,18])for(let y=-2;y<3;y++)p(x,y,y<-1?C:y>1?g:G);
  for(let x=-22;x<-18;x++){const h=x<-21?0:x<-19?1:2;for(let y=-h;y<=h;y++)p(x,y,y<0?L:y?k:b)}
  // Fluegel: vorn die hochgezogene Kralle, hinten der gezackte Saum
  const S=F([[27,2],[33,2],[34,7],[37,12],[41,16],[46,19],[40,20.5],[35,18.5],[33,15],[29,19],[28,13.5],[22,16],[25,10],[20,10],[25,5]]);
  for(const s of[-1,1]){for(const e of S){const[x,y]=e.split(',').map(Number),vorn=!S.has((x+1)+','+y)&&!S.has(x+','+(y-1))||!S.has((x+1)+','+y),saum=!S.has((x-1)+','+y)||!S.has(x+','+(y+1));p(x,s*y,vorn&&y>6?H:saum&&y>6?L:s<0?b:B)}
   // Fingerknochen laufen vom Hals in die Zacken
   for(const[X0,Y0,X1,Y1]of[[30,4,22,9],[30,4,24,14],[31,5,29,17],[32,6,38,17]])for(let i=0;i<=12;i++){const x=Math.round(X0+(X1-X0)*i/12),y=Math.round(Y0+(Y1-Y0)*i/12);if(S.has(x+','+y))p(x,s*y,s<0?k:R)}
   for(const[x,y]of[[30,17],[24,14]])if(S.has(x+','+y))p(x,s*y,K)}
  // lange Klinge mit Grat
  const h=x=>x<37?2+(x-31)*.35:x<42?4:Math.max(0,4*(1-(x-41)/14.6));
  for(let x=31;x<56;x++){const n=Math.round(h(x));for(let y=-n;y<=n;y++)p(x,y,Math.abs(y)===n?(y<0?H:L):y===0?k:y<0?b:B)}for(let x=48;x<56;x++)p(x,0,H);
  // Tuelle: Goldring, daran der Kopf mit zwei Ohren und roten Augen
  for(let x=23;x<33;x++){const n=x<26?2:3;for(let y=-n;y<=n;y++)p(x,y,y===-n?L:y===n?k:y<0?b:B)}
  for(let y=-3;y<4;y++)p(24,y,y<-1?C:y>1?g:G);
  for(const s of[-1,1]){p(30,s*2,A);p(29,s*2,a);p(27,s*4,L);p(26,s*5,H);p(26,s*4,b)}p(33,0,L);p(34,-1,K);p(34,1,K);
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,c]of P.values())z.pix(x,y,c)}
});
