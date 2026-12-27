// NW178 Anvil on Tour (Hammer 6+). Vorbild: der Amboss selbst, mit blanker Bahn, rundem Horn, schmaler Taille und breitem Fuß. Reich verzierte Ambosse aus Schmiedeeisen gibt es seit der Renaissance (ein signiertes Stück mit Löwentatzen und Masken stand bei Proantic zum Verkauf). Erfunden sind der Stiel, die Goldranken und die drei Wappen der Städte, in denen er schon war.
// Regel 9: Der Kopf ist 27 lang, weil man den Amboss nur mit Horn und Fuß erkennt; der Stiel bleibt 5 dünn.
AT3ARSENALBILD.neu('nw178',{
 satz:'Three cities so far. None of them invited it back.',
 spitze:40,
 flaechen:[[14,-18,26,8]],
 male(z,q){const R='#12141b',H='#ffffff',L='#cfdbe3',M='#8d9cab',a='#66768a',b='#485669',k='#333f50',K='#212937',N='#ffeca2',G='#e2a93c',B='#8f601f',W='#8a5a38',w='#b98352',X='#533220',S=new Map;
  const p=(x,y,c)=>S.set(x+','+y,[x,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+u<40&&!S.has((x+u)+','+(y+v)))z.pix(x+u,y+v,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // Stiel: Eschenholz, Griff mit Leder und Golddraht, hinten Stahlschuh; vorn kommt er wieder heraus und ist verkeilt
  for(let x=-19;x<35;x++)for(let y=-1;y<2;y++)p(x,y,x<-16?(y<0?L:y?b:M):x>32?(y<0?w:W):x>-11&&x<8?((x-y+30)%5===0?(y<1?G:B):y<0?'#7f3440':y?'#3d141c':'#5c212b'):y<0?w:y?X:(x%7===0?X:W));
  for(const x of[-11,8,14])for(let y=-2;y<3;y++)p(x,y,y<0?N:y?B:G);p(34,0,N);p(33,0,G);rand();
  // Fuß: breit, in der Mitte unten ausgeschnitten
  for(let y=5;y<11;y++){const h=y<6?5:y<7?6:y<8?7:9;for(let x=25-h;x<=25+h;x++){if(y>9&&Math.abs(x-25)<4)continue;p(x,y,y===8&&Math.abs(x-25)>7||x===25-h?a:y===10||x===25+h?K:x<26?b:k)}}
  // Taille
  for(let y=-10;y<5;y++){const h=y<-8?6:y<-6?5:y<3?4:5;for(let x=25-h;x<=25+h;x++)p(x,y,x===25-h?M:x===24-h+2?a:x===25+h?K:x<26?b:k)}
  // Goldranken: gehen von der Mitte in Schnecken auseinander
  for(const[x,y,c]of[[25,-8,N],[25,-7,G],[24,-6,G],[23,-5,G],[23,-4,B],[24,-4,G],[26,-6,G],[27,-5,G],[27,-4,B],[26,-4,B],[25,-5,G],[25,5,N],[24,6,G],[23,7,G],[22,7,G],[21,8,B],[21,9,G],[26,6,G],[27,7,G],[28,7,B],[29,8,B],[29,9,G],[25,7,G],[18,9,G],[19,9,B],[32,9,B],[31,9,G]])p(x,y,c);
  // drei Stadtwappen aus Schmelz
  for(const[x,o,u]of[[22,'#d4463a','#8e2020'],[25,'#f1f4f6','#3f78c9'],[28,'#e7bd3f','#2f8a5a']]){p(x-1,1,o);p(x,1,o);p(x-1,2,u);p(x,2,u);p(x-1,0,N);p(x,0,G)}rand();
  // Bahn und Horn: oben spiegelblank, hinten eckig, vorn läuft das Horn spitz aus und hebt sich
  for(let y=-17;y<-10;y++)for(let x=15;x<40;x++){const u=x<31?(x<18?-13:-11):x<34?-12:x<36?-13:x<38?-14:-15,o=x<31?-17:-16;if(y<o||y>u)continue;p(x,y,y===o?H:y===o+1?L:y===u?k:x<31?(y===-14?(x%3?G:N):y<-14?M:a):y<-14?M:b)}
  for(const x of[20,21])p(x,-17,'#2b3340');p(24,-17,L);p(28,-17,L);p(31,-15,K);p(31,-14,K);p(31,-13,K);p(39,-15,H);p(38,-16,H);p(32,-15,G);p(32,-14,G);p(32,-13,B);rand()}
});
