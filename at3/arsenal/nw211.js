// NW211 Wave Fork (Dreizack 3). Vorbild: dreizackige Lanzenspitzen aus Java (Trisula) mit gewellten Zinken wie beim Kris, hier frei in Bronze gegossen und grün angelaufen; blankes Metall nur noch an den Schneiden, Hals als Wulst mit Ringen, Schaft aus dunklem Palmholz, Griff mit heller Schnur.
AT3ARSENALBILD.neu('nw211',{
 satz:'The smith was not drunk. The sea was.',
 spitze:52,
 flaechen:[[31,-15,21,31]],
 male(z,q){const R='#14211d',G='#4c9680',L='#7cc4a6',H='#c4efd6',D='#2a5d52',B='#c98f45',S='#f2cf86',K='#754a1e',O='#17100c',W='#4b2d1f',V='#7d5136',X='#2f1b13',T='#cdbb8c',U='#8d7a50';
  // Schaft: dunkles Palmholz mit hellen Fasern, hinten Bronzekappe
  z.rect(-13,-2,34,5,O);z.rect(-13,-1,34,3,W);z.line(-12,-1,19,-1,V);z.line(-12,1,19,1,X);for(const x of [9,12,17])z.line(x,0,x+2,0,V);
  z.rect(-17,-2,5,5,R);z.rect(-16,-1,3,3,G);z.line(-16,-1,-14,-1,L);z.line(-16,1,-14,1,D);z.pix(-15,0,B);
  // Griff: Schnur, schräg gelegt
  z.rect(-9,-2,17,5,O);for(let x=-8;x<7;x++)for(let y=-1;y<2;y++)z.pix(x,y,(x+y+12)%3===0?'#5d4c2e':y<1?T:U);
  // Hals: gegossene Tülle, zwei Ringe, Wulst
  z.rect(18,-2,14,5,R);z.rect(19,-1,12,3,G);z.line(19,-1,30,-1,L);z.line(19,1,30,1,D);
  for(const x of [19,23]){z.rect(x-1,-3,4,7,R);z.rect(x,-2,2,5,B);z.pix(x,-2,S);z.pix(x+1,-2,S);z.rect(x,2,2,1,K)}
  z.poly([[24,-2],[26,-4],[30,-4],[32,-2],[32,3],[30,5],[26,5],[24,3]],R);z.poly([[25,-1],[27,-3],[30,-3],[31,-1],[31,2],[30,4],[27,4],[25,2]],G);z.line(26,-2,28,-3,H);z.line(27,3,30,2,D);z.pix(28,0,B);z.pix(27,-1,L);
  // Drei Zinken: Mittellinie mit Wellen, gerastert, gerandet, Licht von oben
  const m=new Set(),k=(x,y)=>x+','+y,tupf=(cx,cy,r)=>{for(let x=Math.floor(cx-3);x<=cx+3;x++)for(let y=Math.floor(cy-3);y<=cy+3;y++)if(Math.hypot(x-cx,y-cy)<=r+.2)m.add(k(x,y))};
  const welle=(x0,x1,y,a,ph,s)=>{for(let i=0;i<=60;i++){const t=i/60,x=x0+(x1-x0)*t;tupf(x,y+s*a*Math.sin(t*Math.PI*4+ph)*(1-t*.35)*Math.min(1,(1-t)*5),1.55-1.35*t*t)}};
  welle(31,51,0,2.1,0,1);for(const s of [-1,1]){for(let i=0;i<=20;i++){const w=i/20*Math.PI/2;tupf(30+3*(1-Math.cos(w)),s*(2+8*Math.sin(w)),1.5)}welle(33,48,s*10.5,2.1,0,s)}
  const alle=[...m].map(p=>p.split(',').map(Number)).filter(p=>p[0]<52);
  for(const [x,y] of alle)for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])if(!m.has(k(x+a,y+b))&&x+a<52)z.pix(x+a,y+b,R);
  for(const [x,y] of alle){const o=!m.has(k(x,y-1)),u=!m.has(k(x,y+1));z.pix(x,y,o?(x>42?S:H):u?(x>42?B:D):(x*3+y*5+40)%11===0?B:(x+y*2+40)%5===0?L:G)}
  // Grünspan läuft vom Hals auf das Holz
  z.pix(17,-1,G);z.pix(16,-1,D);z.pix(17,1,D)}
});
