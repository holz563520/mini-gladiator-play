// NW229 Naginata (Hellebarde 2+). Vorbild: Naginata, Japan, 16. bis 18. Jh.: schlanke, zur Spitze hin stärker gebogene Schwertklinge mit wolkiger Härtelinie, breiter Kehle nahe am Heft und Kupferzwinge; kleines ovales Stichblatt, Schaft aus schwarzem Lack mit goldenem Rankenmuster, Rattanringen und Eisenschuh.
AT3ARSENALBILD.neu('nw229',{
 satz:'Swept courtyards in peacetime. The motion is the same.',
 spitze:56,
 flaechen:[[32,-3,24,10]],
 male(z,q){const R='#17161a',M='#a4b1b8',L='#d0dade',H='#f6fbfc',D='#5e6c75',K='#7f8e96',N='#e4ecee',S='#2a262c',SH='#5a5460',SD='#1d1a1f',G='#c79a42',C='#f3d58a',O='#a5432f',OH='#d6694a',T='#b98a4e',TH='#e0b878',TD='#7c5729',B='#a8623a',BH='#e09a62';
  // Schaft: schwarzer Lack, oben ein langer Glanzstreifen, goldene Ranken
  z.rect(-17,-2,45,4,R);z.rect(-16,-1,43,2,S);z.line(-16,-1,26,-1,SH);z.line(-16,0,26,0,SD);
  for(const x of[-14,11,16]){z.pix(x,0,G);z.pix(x+1,-1,C);z.pix(x+2,0,G)}
  // Eisenschuh, stumpf
  z.poly([[-20,-1],[-18,-3],[-14,-3],[-14,3],[-18,3],[-20,1]],R);z.rect(-18,-2,3,4,K);z.line(-18,-2,-16,-2,L);z.line(-18,1,-16,1,D);z.pix(-19,0,D);z.pix(-19,-1,K);
  // Griff: rote Schnur über Kreuz, an beiden Enden Rattan
  z.rect(-10,-3,20,6,R);z.rect(-9,-2,18,4,O);for(let x=-7;x<6;x+=3){z.line(x,1,x+2,-2,OH);z.pix(x+1,1,'#6d271f')}
  for(const x of[-9,7]){z.rect(x,-2,2,4,T);z.line(x,-2,x+1,-2,TH);z.line(x,1,x+1,1,TD)}
  // Rattanringe unter dem Stichblatt
  for(const x of[20,23]){z.rect(x-1,-3,3,6,R);z.rect(x,-2,1,4,T);z.pix(x,-2,TH);z.pix(x,1,TD)}
  // Klinge: ein Bogen, der unten durchhängt und auf der Achse endet; Rücken, Kehle, Härtelinie, Schneide
  const zug=(x0,x1,f)=>{for(let x=x0;x<=x1;x++){const t=(x-30)/25,c=3.6*4*t*(1-t)*(.7+.6*t),b=x>51?[3,2,1,0][x-52]:t>.55?4:3;f(x,Math.round(c-1.5+Math.max(0,x-51)*.4),b)}};
  zug(30,55,(x,o,b)=>z.rect(x,o-1,1,b+3,R));
  zug(30,55,(x,o,b)=>{for(let k=0;k<=b;k++)z.pix(x,o+k,k===b?H:k===b-1?((x*3)%7<3?N:L):k?M:x%9===4?K:D)});
  // Kupferzwinge und kleines Stichblatt mit Goldrand
  z.rect(29,-3,5,7,R);z.rect(29,-2,4,5,B);z.line(29,-2,32,-2,BH);z.line(29,2,32,2,'#6b3a20');z.pix(30,0,BH);
  z.rect(26,-5,4,11,R);z.rect(27,-6,2,13,R);z.rect(27,-4,2,9,S);z.line(27,-4,27,3,SH);z.rect(27,-5,2,1,C);z.rect(27,5,2,1,G);z.pix(28,-2,G);z.pix(28,2,G)}
});
