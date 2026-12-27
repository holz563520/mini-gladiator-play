// NW239 Swiss Remorse (Hellebarde 6++). Vorbild: die „Sempacher Halbarte“, Schweiz, 17. Jh., benannt nach der Schlacht von 1386: breite flache Spitze mit Mittelgrat und verstärktem Fuß, beilförmiges Blatt mit bauchiger Schneide, kräftiger dreieckiger Haken, runder Schaft mit Zwinge (Lamprecht Koller, Würenlos, lieferte dem Zeughaus Zürich 1663 bis 1685 über 1100 Stück). Ein Stück in Freiburg trägt ein offenes Kreuz im Blatt.
// Frei erfunden: Silberstahl, die gravierten Ränder und die roten Seidenschnüre.
AT3ARSENALBILD.neu('nw239',{
 satz:'Sorry about this. Truly. Please hold still.',
 spitze:57,
 flaechen:[[22,8,25,15],[41,-6,16,13],[24,-17,14,10]],
 male(z,q){const R='#141a22',M='#b9c8d2',L='#dfe9ee',H='#ffffff',D='#8193a2',d='#56687a',W='#5a4634',w='#8d6f52',X='#38291e',S='#b3202c',s='#e4575a',v='#6c1018',N='#eef6fa';
  const P=new Map(),p=(x,y,c)=>P.set(x+','+y,[x,y,c]);
  const F=(Q,y0,y1)=>{const T=new Set();for(let y=y0;y<y1;y++)for(let x=14;x<60;x++){let n=0;for(let i=0,j=Q.length-1;i<Q.length;j=i++){const a=Q[i],c=Q[j];if((a[1]>y+.5)!==(c[1]>y+.5)&&x+.5<(c[0]-a[0])*(y+.5-a[1])/(c[1]-a[1])+a[0])n^=1}if(n)T.add(x+','+y)}return T};
  // Schaft: Esche, rund; Silberzwinge, rote Seidenschnur an den Haenden, Schuh
  for(let x=-19;x<24;x++)for(let y=-1;y<2;y++)p(x,y,y<0?w:y?X:(x*7)%11===0?X:W);
  for(let x=-9;x<8;x++)for(let y=-1;y<2;y++)p(x,y,(x-y+30)%3===0?v:y<0?s:S);
  for(const x of[-10,8,17,18])for(let y=-2;y<3;y++)p(x,y,y<-1?H:y>1?d:L);
  for(let x=-22;x<-18;x++){const h=x<-21?0:x<-19?1:2;for(let y=-h;y<=h;y++)p(x,y,y<0?H:y?D:L)}
  // Tuelle: kurz und rund, laeuft in die Spitze
  for(let x=21;x<43;x++){const h=x<23?3:2;for(let y=-h;y<=h;y++)p(x,y,y===-h?H:y===h?d:y<1?L:M)}
  // Beil: hinten gerade abfallend, vorn schraeg, bauchige Schneide
  const B=F([[25,2],[41,2],[41,6],[44,12],[47,17],[42,20.5],[35,22],[28,21],[22,18],[24,12],[25,7]],2,24);
  for(const e of B){const[x,y]=e.split(',').map(Number),k=i=>!B.has(x+','+(y+i));p(x,y,k(1)?H:k(2)?H:k(3)?D:!B.has((x-1)+','+y)?L:!B.has((x+1)+','+y)?D:(x+y)%13===0?H:x+y<41?L:M)}
  // gravierte Linie im Blatt
  for(const[a,b,c,e]of[[26,16,43,16],[27,5,39,5]])for(let x=a;x<=c;x++)if(B.has(x+','+b)&&x%2)p(x,b,d);
  // Haken: Dreieck, die Kante oben gestuft, Spitze leicht nach hinten geneigt
  const K=F([[27,2],[39,2],[37,7],[33,9],[30,13],[25,18],[26,13],[26,9],[25,6]],2,20);
  for(const e of K){const[x,y]=e.split(',').map(Number);p(x,-y,!K.has((x-1)+','+y)?H:!K.has((x+1)+','+y)?D:y>11?H:x<31?L:M)}p(33,-5,d);p(32,-4,d);p(34,-4,d);p(33,-3,d);
  // Spitze: breit und flach, Mittelgrat, am Fuss ein vierkantiger Block
  const h=x=>x<45?2+(x-42)*1.1:Math.max(0,5.2*Math.pow((56-x)/11.5,.85));
  for(let x=42;x<56;x++){const n=Math.min(5,Math.round(h(x)));for(let y=-n;y<=n;y++)p(x,y,Math.abs(y)===n?H:y===0?N:y<0?L:M)}for(let x=44;x<53;x++)p(x,1,D);
  for(let x=39;x<43;x++)for(let y=-3;y<4;y++)p(x,y,y===-3?H:y===3?d:x===39?D:L);
  // zwei Silbernieten in der Tuelle
  for(const x of[25,29])for(const y of[0])p(x,y,d);
  // rote Seidenquaste unter der Tuelle, kurz geknotet
  for(const e of[-1,1])for(const[x,y]of[[19,3],[18,4],[17,4],[16,5],[15,5],[18,3],[17,3],[16,4]])p(x,e*y,y>4?v:e<0?s:S);
  // Kreuz als Durchbruch
  const loch=[];for(let x=-3;x<4;x++)for(let y=-3;y<4;y++)if(Math.abs(x)<2||Math.abs(y)<2)loch.push([34+x,11+y]);
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,c]of P.values())z.pix(x,y,c);
  for(const[x,y]of loch)z.rect(x-1,y-1,3,3,R);for(const[x,y]of loch)z.loch(x,y,1,1)}
});
