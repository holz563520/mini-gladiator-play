// NW119 Carian Thunder (Doppelaxt 6++). Vorbild: die Doppelaxt des Zeus von Labraunda in Karien, Zeichen des Sturmgottes; auf Münzen der Satrapen des 4. Jh. v. Chr. hält er sie in der rechten Hand, auf Münzen von Mylasa liegt ein Lorbeerkranz um den Stiel.
// Frei erfunden: der Stiel als Blitzbündel, wie Zeus es auf griechischen Bildern wirft, und die gezackten Hälse der Blätter.
AT3ARSENALBILD.neu('nw119',{
 satz:'The weather report. It is addressed to you.',
 spitze:36,
 flaechen:[[8,8,22,15],[8,-22,22,15],[27,-3,9,7]],
 male(z,q){const R='#1a1420',G='#e0a53a',C='#ffeaa0',g='#96601d',t='#5d3812',M='#a9b9d6',L='#d3e0f2',K='#ffffff',D='#6d7ea6',d='#46557c',Z='#9fe6ff',V='#3f63b8',B='#4f7d3a',b='#8fbf5a',F='#2b2347',f='#54468a';
  const P=new Map(),p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);P.set(x+','+y,[x,y,c])};
  // Blitzbuendel: drei Straenge winden sich umeinander, zum Haus hin dicker
  for(let x=-14;x<27;x++){const r=x<8?1:x<13?2:3;for(let y=-r;y<=r;y++){const k=((x*1.0+y*2)%6+6)%6;p(x,y,k<1?t:y===-r?C:y===r?g:k<3?C:G)}}
  // Griff: dunkelblaues Leder mit Silberdraht
  for(let x=-9;x<6;x++)for(let y=-1;y<2;y++)p(x,y,(x-y+30)%4===0?L:y<0?f:F);
  for(const x of[-10,6])for(let y=-2;y<3;y++)p(x,y,y<-1?C:y>1?g:G);
  // Flammen an beiden Enden: ein Dorn in der Mitte, zwei geschwungene daneben
  for(const s of[1,-1]){const o=s>0?26:-13;
   for(let i=0;i<=8;i++){const h=i<2?2:i<6?1:0;for(let y=-h;y<=h;y++)p(o+s*i,y,i>6?K:y<0?C:y>0?g:G)}
   const A=[[0,3],[1,4],[2,5],[3,6],[4,6],[5,5],[6,5],[7,4]];
   for(const v of[-1,1])A.forEach(([x,y],i)=>{const X=o+s*(x-(s>0?0:-0));p(X,v*y,i>5?K:v<0?C:G);if(i<6)p(X,v*(y-1),i<2?G:v<0?G:g)})}
  // Lorbeerkranz um den Stiel
  for(const[x,y,c]of[[9,-3,b],[10,-4,b],[8,-2,B],[9,3,B],[10,4,B],[8,2,B],[12,-3,b],[13,-4,b],[12,3,B],[13,4,B]])p(x,y,c);for(let y=-2;y<3;y++)p(10,y,y&1?b:B);
  // Haelse als gezackte Blitze, dann zwei schlanke, geschwungene Blaetter
  for(const s of[-1,1]){
   const N=[[21,3],[21,4],[22,5],[23,6],[20,7],[18,8],[19,9],[20,10]];
   for(const[x,y]of N)for(let e=-1;e<2;e++)p(x+e,s*y,e<0?C:e?g:G);p(19,s*7,G);p(21,s*7,G);p(22,s*7,g);
   for(let y=9;y<22;y++)for(let x=6;x<34;x++){const u=(x-20)*s,k=y-9,h=2.4+Math.pow(k/9,1.5)*8.2-(y>18?(y-18)*2.1:0),bo=21.4-u*u/26;
    if(Math.abs(u)>h||y>bo)continue;
    const e=y+1>bo,e2=y+2>bo;p(x,s*y,e?K:e2?L:y+3>bo?d:Math.abs(u)>h-1?(s<0?L:D):s<0?M:D)}
   // Zickzack aus Elektron im Blatt
   for(const[x,y]of[[20,11],[21,12],[22,13],[19,13],[20,13],[21,13],[18,14],[19,15],[20,16],[21,16],[20,17],[14,17],[15,16],[16,16],[17,17],[24,16],[25,17],[26,17],[23,17]])p(20+(x-20)*s,s*y,s<0?C:Z)}
  // Haus: Goldblock mit Sturmstein
  for(let x=16;x<26;x++)for(let y=-3;y<4;y++)p(x,y,y===-3?C:y===3?t:x===16||x===25?g:G);
  for(let x=19;x<23;x++)for(let y=-1;y<2;y++)p(x,y,y<0?Z:y?'#22356e':V);p(19,-1,K);
  for(const[x,y]of P.values()){z.rect(x-1,y,3,1,R);z.rect(x,y-1,1,3,R)}for(const[x,y,c]of P.values())z.pix(x,y,c)}
});
