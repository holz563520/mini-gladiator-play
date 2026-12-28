// NS020 The Encore (Buckler, Turnierpreis). Erfunden, nach zwei Vorbildern: der griechische und etruskische Handspiegel aus blank polierter Bronze und der goldene Lorbeerkranz des Siegers, mit Band gebunden. Im blanken Gold spiegeln sich die Ränge als Bogen aus Köpfen. Bewegt: alle paar Sekunden wandert ein Lichtstreif über das Metall und blitzt am Rand auf.
(function(){
const R=8.3,LN=4.9,LB=1.9;
// Lorbeerblätter, links gespiegelt: Winkel vom unteren Ende hinauf, jedes schräg nach außen; [Mitte x, Mitte y, Richtung]
const BL=[];for(let i=0;i<6;i++){const p=1.13-i*.46,r=10.7+(i===5?-.2:0);BL.push([Math.cos(p)*r,Math.sin(p)*r,p-Math.PI/2+.72-i*.09])}
// Blatt unter x/y: [Nummer, längs −1 … 1, quer −1 … 1] oder null (das obere liegt über dem unteren)
const blatt=(x,y)=>{const a=Math.abs(x);let f=null;BL.forEach((b,i)=>{const dx=a-b[0],dy=y-b[1],u=(dx*Math.cos(b[2])+dy*Math.sin(b[2]))/LN,v=(dy*Math.cos(b[2])-dx*Math.sin(b[2]))/LB;if(Math.abs(u)<=1&&Math.abs(v)<=1-u*u+.12)f=[i,u,v]});return f};
// Fuge zwischen zwei Blättern
const fuge=(x,y,b)=>[[1,0],[-1,0],[0,1]].some(([i,j])=>{const n=blatt(x+i,y+j);return n&&n[0]<b[0]});
// Band: unter dem Spiegel geknotet, ein breites, spitzes Ende mit Goldsaum
const band=(x,y)=>{const a=Math.abs(x);return y>=7&&y<=18.4&&a<=(y<14.5?4.4:4.4-(y-14.5)*1.1)};
const drin=(x,y)=>x*x+y*y<=R*R||!!blatt(x,y)||band(x,y);
const G='#dda32c',C='#ffdd72',W='#fffbe2',M='#b67a1e',S='#7a4a12',X='#3a210a';
// Zeilen des Spiegels für den Lichtstreif: halbe Breite je y
const ZL=[];for(let y=-6;y<=6;y++)ZL.push([y,Math.floor(Math.sqrt(6.2*6.2-y*y))]);
AT3ARSENALBILD.neu('ns020',{
 satz:'The crowd wants it again. You are what they want again.',
 umriss:drin,
 vorn(z,q){const f=z.farben;
  // Band zuerst, der Kranz liegt darüber
  for(let y=9;y<=19;y++)for(let x=-7;x<=7;x++)if(band(x,y)){z.pix(x,y,y===11?X:!band(Math.abs(x)+2,y)&&Math.abs(x)>0&&y>11?(x<0?C:G):y===12?S:f.stoff)}
  // Kranz: Blätter mit Mittelrippe, oben hell, die Wurzel im Schatten
  for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){const b=blatt(x,y);if(!b)continue;const l=x<0?-b[2]:b[2],o=x+y<2;z.pix(x,y,fuge(x,y,b)?X:Math.abs(b[2])<.27?(o?W:C):b[2]<0?(o?C:G):(x<0||y<-6?G:M))}
  // Fassung des Spiegels: Wulst mit Perlen
  for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const r=Math.hypot(x,y),l=(-x-y)/(r||1);if(r>R)continue;z.pix(x,y,r>7.3?X:r>6.2?(l>.5?W:l>-.4?C:G):S)}
  // blankes Gold: das Abendlicht läuft in schrägen Bahnen darüber, unten rechts spiegeln sich die Ränge als Bogen aus Köpfen
  for(const[y,w]of ZL)for(let x=-w;x<=w;x++){if(Math.hypot(x,y)>6.2)continue;const l=x+y*.8;z.pix(x,y,l<-6?'#ffe9a0':l<-4?'#f3cd68':l<-3?'#ffefb4':l<.6?'#ecbf55':l<2.4?'#dfab3e':l<4.6?'#cc922f':'#b67c24')}
  for(let i=0;i<9;i++){const t=-.35+i*.27;z.pix(Math.cos(t)*4.9,Math.sin(t)*4.9,i%2?'#5f380e':'#8d5618');z.pix(Math.cos(t)*3.7,Math.sin(t)*3.7,i%2?'#f0cb74':'#94601d')}
  // Knoten des Bandes mit goldener Spange
  z.rect(-3,8,7,4,X);z.rect(-3,8,7,3,f.stoff);z.rect(-1,8,3,3,S);z.rect(-1,8,2,2,C);z.pix(-1,8,W)},
 hinten(z,q){const f=z.farben;
  for(let y=9;y<=19;y++)for(let x=-7;x<=7;x++)if(band(x,y)){z.pix(x,y,y===11?X:!band(Math.abs(x)+2,y)&&x?M:f.stoff)}
  for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){const b=blatt(x,y);if(b)z.pix(x,y,fuge(x,y,b)?X:Math.abs(b[2])<.24?S:x+y<2?G:M)}
  // Rückseite des Spiegels: Goldrand, Ring aus Punkten, dunkelroter Samt
  for(let y=-9;y<=9;y++)for(let x=-9;x<=9;x++){const r=Math.hypot(x,y),l=(-x-y)/(r||1);if(r<=R)z.pix(x,y,r>7.3?X:r>6.2?(l>.2?C:l>-.5?G:M):r>5.4?S:l>.4?'#9c3440':l>-.5?'#7b2431':'#571722')}
  for(let i=0;i<12;i++){const a=(i+.5)*Math.PI/6;z.pix(Math.cos(a)*5.8,Math.sin(a)*5.8,C)}
  // Faust: Höhlung, Griff mit weißem Leder, goldene Laschen
  z.kreis(0,0,3,'#2c0c14');z.kreis(0,0,2,'#1a0a0e');z.rect(-5,-1,11,3,'#2c0c14');z.rect(-5,-1,11,2,'#d8c7a2');z.line(-4,-1,4,-1,'#fff6dc');for(const x of[-3,-1,1,3])z.pix(x,0,'#9a835c');
  for(const x of[-6,5]){z.rect(x,-2,2,5,S);z.rect(x,-2,1,4,C);z.pix(x,-2,W)}
  z.rect(-2,8,5,3,X);z.rect(-2,8,5,2,f.stoff);z.pix(-1,8,'#ffffff')},
 // Licht der Arena: alle 4 s wandert ein schräger Streif in 1,1 s von links nach rechts, danach blitzt der Rand
 lebt(c,t,p){if(p.hinten)return;const u=(t%4)/1.1;if(u>=1.35)return;
  if(u<1){const m=Math.round(-11+u*22);for(const[y,w]of ZL){const s=m-(y>>1),a=Math.max(-w,s-2),b=Math.min(w,s+1);if(b<a)continue;c.fillStyle='#fff3bf';c.fillRect(a-.5,y-.5,b-a+1,1);if(s>=-w&&s<=w){c.fillStyle='#ffffff';c.fillRect(s-.5,y-.5,1,1)}}}
  else{const l=u<1.18?3:2;c.fillStyle='#fff6cf';c.fillRect(5.5-l,-5.5,l*2+1,1);c.fillRect(5.5,-5.5-l,1,l*2+1);c.fillStyle='#ffffff';c.fillRect(4.5,-6.5,3,3)}}
});
})();
