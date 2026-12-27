// NW174 Ram's Head (Hammer 4+). Vorbild: der bronzene Widderkopf griechischer und römischer Rammböcke, hier als Hammer auf einen Eschenstiel gesteckt: mit dem flachen Maul wird geschlagen, die gerippten Hörner rollen sich nach hinten ein, die Spitze steht vorn wieder ab. Etwas Grünspan in den Tiefen, der Kopf ist nur Schmuck aus Metall. Hörner aus heller Bronze, damit sie sich vom Kopf abheben.
AT3ARSENALBILD.neu('nw174',{
 satz:'It knocks once. Doors and people answer the same way.',
 spitze:40,
 flaechen:[[21,-18,16,10],[37,-2,3,5]],
 male(z,q){const R='#1c140d',B='#8f5a2a',b='#bd8240',H='#f7cf85',D='#643b1a',X='#3b2210',e='#dcc08a',E='#fff2cd',f='#a98450',F='#6b4a27',v='#4f8a74',u='#7cb59a',W='#7a4d2e',V='#ad7a49',S='#472a19',M='#8b989e',L='#d8e3e4',N='#5d2a22',n='#8b4635',K='#331511';
  // Stiel: Esche, hinten Bronzeschuh
  z.rect(-18,-2,48,5,R);z.rect(-17,-1,46,3,W);z.line(-17,-1,20,-1,V);z.line(-17,1,20,1,S);z.line(12,0,16,0,S);
  z.rect(-20,-3,5,7,R);z.rect(-19,-2,3,5,B);z.line(-19,-2,-17,-2,H);z.line(-19,2,-17,2,D);
  // Griff: rotes Leder, zwei Bronzeringe
  z.rect(-10,-2,19,5,R);z.rect(-9,-1,17,3,N);for(let x=-9;x<7;x+=4){z.line(x,1,x+2,-1,n);z.pix(x+3,0,K);z.pix(x+3,1,K)}
  z.rect(-11,-2,2,5,B);z.pix(-11,-2,H);z.pix(-10,2,D);z.rect(8,-2,2,5,B);z.pix(8,-2,H);z.pix(9,2,D);
  // Dorn vorn auf der Achse, hält den Kopf am Stiel
  z.poly([[34,-3],[37,-3],[40,-1],[40,1],[37,4],[34,4]],R);z.rect(35,-2,2,5,B);z.line(35,-2,36,-2,H);z.rect(37,-1,1,3,L);z.rect(38,0,2,1,L);z.pix(37,1,M);
  // Widderkopf von der Seite: Maul nach oben, Stirn rechts
  z.poly([[23,-18],[34,-18],[35,-16],[35,-12],[37,-7],[37,2],[35,5],[23,5],[20,2],[20,-4],[23,-9],[22,-13],[22,-16]],R);
  z.poly([[24,-17],[33,-17],[34,-15],[34,-12],[36,-7],[36,2],[34,4],[24,4],[21,1],[21,-4],[24,-9],[23,-13],[23,-16]],B);
  z.poly([[31,-15],[33,-15],[34,-12],[36,-7],[36,-1],[33,-3],[31,-8]],b);z.line(33,-14,35,-8,H);z.line(35,-7,35,-3,H);
  z.line(22,-4,24,-9,D);z.line(24,-9,24,-13,D);z.line(22,-3,22,1,D);z.line(23,-3,25,-8,D);
  // Schlagfläche: blank gehämmert, mit Scharten
  z.rect(23,-17,11,2,b);z.line(24,-17,33,-17,H);z.pix(27,-17,D);z.pix(31,-16,D);
  // Maul, Nüster, Auge, Stirnlocken
  z.line(23,-12,27,-11,X);z.pix(28,-11,X);z.line(23,-13,26,-12,b);z.rect(30,-14,2,2,X);z.pix(29,-14,D);
  z.rect(27,-8,5,4,R);z.rect(28,-7,3,2,'#ffe9a8');z.rect(29,-7,1,2,R);z.line(27,-9,32,-10,H);z.pix(28,-4,v);
  for(const y of [-9,-6,-3]){z.pix(34,y,D);z.pix(33,y+1,D)}
  // Horn: gerippte Rolle nach hinten, dicker Anfang an der Stirn, Spitze steht vorn wieder ab
  const P=[];for(let i=0;i<=40;i++){const t=i/40,w=(-62+t*262)*Math.PI/180,r=8.2-t*.6;P.push([28+Math.cos(w)*r,6+Math.sin(w)*r,3-t*1.5])}P.push([19,1,1.3],[18,0,1.1],[17,-1,.9],[16,-2,.6],[15,-3,.4]);
  for(const [x,y,h] of P)z.rect(Math.round(x-h)-1,Math.round(y-h)-1,Math.round(2*h)+2,Math.round(2*h)+2,R);
  for(const [x,y,h] of P)z.rect(Math.round(x-h),Math.round(y-h),Math.max(1,Math.round(2*h)),Math.max(1,Math.round(2*h)),e);
  P.forEach(([x,y,h],i)=>{if(i>40)return;const g=(x-28)/8,d=(y-6)/8;z.pix(x+g*h*.8,y+d*h*.8,i<14||i>32?E:f);z.pix(x-g*h*.7,y-d*h*.7,i<18?f:e);if(i%5===2)for(let k=-1;k<=1;k+=.5)z.pix(x+g*h*k*.8,y+d*h*k*.8,F)});
  z.pix(17,-1,E);z.pix(24,3,v);z.pix(22,0,v)}
});
