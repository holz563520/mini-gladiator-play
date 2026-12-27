// NW235 Couse (Hellebarde 5). Vorbild: Couse der Leibwachen, erst in Burgund, dann bei den Habsburgern, 15. und 16. Jh.: eine Klinge wie ein großes Küchenmesser auf der Stange, zu zwei Dritteln mit Bandwerk auf dunklem Punktgrund geätzt, Reste von Gold, der Schaft mit Samt und Ziernägeln, unter der Tülle eine Quaste (Metropolitan Museum 22899, Augsburg um 1577).
// Frei erfunden: das genaue Muster der Ätzung und das Feuerstahl-Zeichen darin.
AT3ARSENALBILD.neu('nw235',{
 satz:'A kitchen knife that made it to court. Still carves.',
 spitze:57,
 flaechen:[[30,-6,27,13]],
 male(z,q){const R='#15161c',M='#93a3ad',L='#c6d3d8',H='#fafffd',D='#5c6b76',E='#2a2d38',G='#dba640',C='#ffe8a0',g='#8a5b1d',S='#8c1f34',s1='#c24a5c',s2='#560f21',F='#e2b24c';
  const P=new Map(),p=(x,y,c)=>P.set(x+','+y,[x,y,c]);
  // Schaft: karminroter Samt, darauf Reihen goldener Naegel, Eisenschuh
  for(let x=-19;x<26;x++)for(let y=-1;y<2;y++)p(x,y,y<0?s1:y?s2:S);
  for(let x=-15;x<17;x+=4){p(x,-1,C);p(x+2,1,G)}
  for(let x=-22;x<-17;x++){const h=x<-21?0:1;for(let y=-h;y<=h;y++)p(x,y,y<0?L:y?D:M)}
  // Fransen: zwei Kraenze aus Rot und Gold, der vordere laenger
  for(const[X,n]of[[18,5],[24,6]]){for(let i=0;i<n;i++)for(const s of[-1,1]){const h=2+Math.round(i*.7),l=h-(i%2);for(let y=2;y<=l;y++)p(X-i,s*y,(y+i)%3===0?C:(i+y)%3===1?(s<0?s1:S):s<0?F:g)}for(let y=-2;y<3;y++){p(X+1,y,y<-1?C:y>1?g:G);p(X,y,y<0?G:g)}}
  // Tuelle mit Wulst
  for(let x=26;x<31;x++){const h=x===29?3:2;for(let y=-h;y<=h;y++)p(x,y,x===29?(y<-1?C:y>1?g:G):y<-1?H:y<1?L:y<2?M:D)}
  // Klinge: Ruecken gerade, Schneide baucht sich zum Ort hin, scharfe Spitze auf der Achse
  const o=x=>x<46?-3:-Math.round(3*Math.pow(Math.max(0,(55-x)/9),.8)),u=x=>x<33?x-29:x<45?Math.round(3+(x-33)/6):Math.round(5*Math.max(0,1-Math.pow((x-44)/11.4,1.8)));
  for(let x=31;x<56;x++)for(let y=o(x);y<=u(x);y++)p(x,y,y===u(x)||y>u(x+1)&&x>45?H:y===o(x)?(x>45?H:L):y===u(x)-1?L:x<49?E:y<1?L:M);
  // Aetzung: goldene Ranke auf dunklem Punktgrund, am Ende ein Feuerstahl; vorn bleibt der Stahl blank
  for(let x=33;x<46;x++){const y=[0,1,2,1,0,-1][x%6];if(y<u(x)-1){p(x,y,x%3?G:C);if(x%6===2&&u(x)>4)p(x,-1,g);if(x%6===5&&u(x)>3)p(x,2,g)}}
  for(const[x,y,c]of[[46,-1,C],[47,-1,G],[46,0,G],[46,1,C],[47,1,G],[48,0,C]])p(x,y,c);
  for(let y=-3;y<3;y++)p(31,y,y<0?C:G);
  // kleiner Dorn am Klingenruecken, wo sie auf der Tuelle sitzt
  p(32,-4,L);p(33,-4,M);p(31,-4,L);p(31,-5,H);p(32,-5,L);p(30,-6,H);p(31,-6,L);
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,c]of P.values())z.pix(x,y,c)}
});
