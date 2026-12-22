// NB027 World Champion, Locally (Metall T, Turnierpreis): Meistergürtel, goldene Platte breiter als die Hüfte, Pokal auf rotem Email. Alle paar Sekunden läuft ein Glanz über das Gold.
(function(){
const CY=-29,B=11,HO=7;      // Mitte und Halbachsen der großen Platte
const halb=(j,b,h)=>{const u=1-(j*j)/((h+.45)*(h+.45));return u<=0?-1:Math.round(b*Math.sqrt(u))};
AT3ARSENALBILD.neu('nb027',{
 satz:'The world was invited. It sent regrets.',
 guertel(z,q,back){const f=z.f,p=z.p,G='#e3b84e',H='#fff0b0',D='#94692a',R='#8e2233',RH='#c0405a',RD='#5e1522',L='#26202c';
  p.riemen(z,2,-24,9,L,G,{ab:back?14:10,b:3,niet:D});
  z.teil('band');p.band(z,-34,9,L,{hell:'#4c4358'});z.r(-10,-33,20,1,D);z.r(-10,-27,20,1,D);
  if(back){for(const x of [-9,-3,4]){const b=x===-3?6:5;p.schnalle(z,x,-34,b,9,G);z.r(x+1,-32,b-2,5,R);z.r(x+2,-31,b-4,3,H)}return}
  // Seitenplatten, unter der großen
  for(const s of [-1,1]){const x=s<0?-13:9;z.r(x-1,-35,6,12,f.k);z.r(x,-34,4,10,G);z.r(x,-34,4,1,H);z.r(x,-25,4,1,D);z.r(s<0?-13:11,-31,2,4,R);z.r(s<0?-13:11,-31,1,1,RH)}
  const oval=(b,h,c)=>{for(let j=-h;j<=h;j++){const w=halb(j,b,h);if(w>=0)z.r(-w,CY+j,2*w+1,1,typeof c==='function'?c(j):c)}};
  oval(B+1,HO+1,f.k);oval(B,HO,j=>j<-4?H:j>4?D:G);
  // Perlrand
  for(let a=0;a<20;a++){const w=a/20*Math.PI*2;z.r(Math.round(Math.cos(w)*(B-1)),CY+Math.round(Math.sin(w)*(HO-1)),1,1,a>10?'#fffbe6':'#fff0b0')}
  oval(8,5,D);oval(7,4,j=>j<-2?RH:j>2?RD:R);
  // Pokal
  p.karte(z,-3,-32,['hhhhggg','h.hgg.g','.hhggd.','..hgd..','...g...','..hgd..'],{h:H,g:'#f0cc68',d:G});
  z.r(-5,-29,1,1,H);z.r(5,-29,1,1,H)
  // Glanz (Bild 1 bis 10): schräger Streifen über Platte und Seitenplatten, danach (11, 12) ein Funkeln am oberen Rand
  const n=z.bild;if(n>0&&n<11){const m=-20+n*3.6;for(let j=-HO;j<=HO;j++){const w=Math.max(halb(j,B,HO),j>=-5&&j<=4?12:0),x=Math.round(m-j*.7);for(const [a,b,c] of [[-2,1,'#f7dc8e'],[-1,3,'#fffdf0'],[2,1,'#f7dc8e']]){const l=Math.max(-w,x+a),r=Math.min(w+1,x+a+b);if(r>l)z.r(l,CY+j,r-l,1,c)}}}
  else if(n>10){const l=n-10;z.r(7-l,-33,2*l+1,1,'#ffffff');z.r(7,-33-l,1,2*l+1,'#ffffff')}},
 bilder:13,
 // 1 Sekunde Glanz alle 3,4 Sekunden; beim Laufen und Liegen still (spart das Vormalen je Haltung)
 lebt(t,o){if(o.geht||Math.abs(o.neigung||0)>.6)return 0;const u=(((t+1.4)%3.4)+3.4)%3.4;return u<1?1+Math.floor(u*10):u<1.4?(u>1.13&&u<1.27?12:11):0}
});
})();
