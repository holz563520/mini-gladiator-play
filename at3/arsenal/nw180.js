// NW180 The Closing Argument (Hammer T, Turnierpreis). Erfunden: ein ionisches Säulenkapitell aus weißem Marmor, von einem Gerichtsgebäude abgebrochen, quer auf einen goldenen Stiel gesteckt. Oben Deckplatte und zwei Schnecken als Schlagfläche, unten der gerillte Säulenstumpf mit Bruchkante. Der Riss ist mit Gold ausgegossen, ein Lichtpunkt läuft langsam daran hinunter (bewegt).
// Regel 9: Der Kopf ist 26 breit und 33 hoch, weil man das Kapitell nur mit Platte, Schnecken und Schaft erkennt; der Stiel bleibt 5 dünn.
(function(){
// der Riss, von der Deckplatte bis zur Bruchkante
const RISS=[[28,-17],[28,-16],[27,-15],[27,-14],[26,-13],[27,-12],[27,-11],[26,-10],[25,-9],[25,-8],[24,-7],[25,-6],[25,-5],[26,-4],[25,-3],[25,4],[24,5],[23,6],[23,7],[24,8],[24,9],[23,10],[22,11],[22,12]];
AT3ARSENALBILD.neu('nw180',{
 satz:'It fell off a courthouse. Nobody has argued with it since.',
 spitze:40,
 flaechen:[[12,-18,27,6]],
 male(z,q){const R='#17151c',H='#ffffff',L='#f0f1ee',M='#d5d8d8',a='#b2b8be',D='#868f9b',K='#5b6473',G='#e2a836',N='#fff0a8',g='#96621c',X='#5d390f',P='#5b2348',p='#8f4274',S=new Map;let o=0;
  const s=(x,y,c)=>S.set((x+o)+','+y,[x+o,y,c]),rand=()=>{for(const[x,y]of S.values())for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1]])if(x+u<40&&!S.has((x+u)+','+(y+v)))z.pix(x+u,y+v,R);for(const[x,y,c]of S.values())z.pix(x,y,c);S.clear()};
  // Stiel: Gold, Griff mit Purpurleder, hinten eine kleine Eichel
  for(let x=-17;x<39;x++)for(let y=-1;y<2;y++)s(x,y,x>-10&&x<8?((x+y+30)%4===0?(y>0?g:G):y<0?p:y?'#34122a':P):y<0?N:y?g:G);
  for(const x of[-11,8,13])for(let y=-2;y<3;y++)s(x,y,y<0?N:y>0?g:G);
  for(let y=-2;y<3;y++)for(let x=-21;x<-17;x++)if(!(x===-21&&Math.abs(y)>0))s(x,y,y<-1?N:y<1?G:y<2?g:X);s(-19,-2,N);s(-20,-1,N);s(39,0,N);rand();
  o=-2;// Kopf sitzt zwei Punkte weiter hinten, damit sein dunkler Rand ganz ins Bild passt
  // Säulenstumpf: Rillen, unten unregelmäßig abgebrochen
  const br=[12,13,14,13,12,14,15,14,12,11,12,13,12];
  for(let i=0;i<13;i++)for(let y=-7;y<=br[i];y++){const f=i%3;s(21+i,y,y===br[i]?(i%2?L:a):i===0?L:i===12?K:f===0?(i<7?L:a):f===1?(i<7?M:a):i<7?a:D)}
  // Perlstab unter den Schnecken
  for(let x=21;x<34;x++){s(x,-5,x%3===1?H:x%3===2?M:D);s(x,-4,x%3?a:K)}
  rand();
  // Schnecken: zwei Scheiben mit eingedrehter Rille, dazwischen das Polster mit Eierstab
  for(let y=-13;y<-6;y++)for(let x=19;x<36;x++)s(x,y,y<-11?L:y>-8?D:x%4===3?D:x%4===1?H:M);
  const rolle=(X,k)=>{for(let y=-4;y<5;y++)for(let x=-4;x<5;x++){if(x*x+y*y>19)continue;s(X+x,-9+y,x*k+y*1.2<-3.2?H:y>2?a:x*k>2?M:L)}
   for(const[x,y]of[[-3,1],[-2,2],[-1,3],[0,3],[1,3],[2,2],[3,1],[3,0],[3,-1],[2,-2],[1,-2],[0,-2],[-1,-1],[-1,0],[0,1]])s(X+x*k,-9+y,y>0?D:'#9aa2ac');s(X,-9,G);s(X+k,-9,N)};
  rolle(18,1);rolle(35,-1);
  // Deckplatte
  for(let x=14;x<40;x++){s(x,-17,H);s(x,-16,L);s(x,-15,x>36?a:M);if(x>15&&x<38)s(x,-14,D)}s(14,-17,M);s(39,-17,M);s(20,-17,M);s(35,-16,a);
  rand();
  // Goldhülse, wo der Stiel durch den Marmor geht, vorn die Kappe
  z.rect(17,-3,2,7,R);z.rect(18,-2,1,5,G);z.pix(18,-2,N);z.pix(18,2,g);z.rect(32,-3,3,7,R);z.rect(32,-2,2,5,G);z.line(32,-2,33,-2,N);z.line(32,2,33,2,g);
  // Riss: Gold mit dunkler Kante
  for(const[x,y]of RISS){z.pix(x+1,y,g);z.pix(x,y,y%3?G:N)}z.line(25,-2,25,3,G);z.line(26,-2,26,3,g);z.pix(26,-13,G);z.pix(25,-13,g);z.pix(24,-12,G);z.pix(23,-11,g);z.pix(22,6,G);z.pix(21,7,g)},
 lebt(ctx,t){const i=Math.floor((t||0)*9)%70;for(let k=0;k<3;k++){const c=RISS[i-k];if(!c)continue;ctx.fillStyle=k?'#fff0a8':'#ffffff';ctx.fillRect(c[0],c[1],1,1);if(!k)ctx.fillRect(c[0]+1,c[1],1,1)}}
});
})();
