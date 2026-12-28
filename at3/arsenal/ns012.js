// NS012 Madu (Buckler 3+). Vorbild: indischer Parierschild Madu oder Maru, 18. und 19. Jh. (Pitt Rivers Museum 692–694, Fitzwilliam Museum O.168-1879): zwei Hörner der Hirschziegenantilope, an den dicken Enden verbunden, die Spitzen nach beiden Seiten und mit Stahl beschlagen; vor der Verbindung eine kleine gewölbte Stahlscheibe mit vier Messingbuckeln und Halbmond.
(function(){
// Hörner: l = Weg längs der Achse (rechts oben positiv), q = quer; das zweite ist das erste, um die Mitte gedreht
const CA=Math.cos(-1.05),SA=Math.sin(-1.05),LG=19.5;
const eins=(x,y)=>{const l=x*CA+y*SA,q=y*CA-x*SA;if(l<-3.6||l>LG)return null;const t=Math.max(0,l/LG),c=1.4+Math.sin(t*4.4)*1.5-t*t*3.2,w=t>.84?2-(t-.84)*7:2.9-t*t*1.2;return Math.abs(q-c)<=w?[t,(q-c)/w,l]:null};
const horn=(x,y)=>eins(x,y)||eins(-x,-y),teller=(x,y)=>x*x+y*y<=32;
const M='#8d9aa0',L='#c6d1d4',H='#f7fbfa',D='#515d64',X='#1f1712',G='#d2a040',K='#ffe7a4',g='#84591f';
// Hornfarbe: gewundene Rillen, Licht von links oben, Stahlspitze
const farbe=(h,oben)=>{const[t,s,l]=h,li=oben?s:-s;if(t>.74)return li<-.25?H:li<.45?L:D;if(t>.68)return s<0===oben?g:G;const r=((l*1.0+s*1.1)%3+3)%3;return li<-.2?(r<1?'#7d6248':'#c4a67c'):li<.45?(r<1?'#4a3524':'#8a6a4a'):r<1?'#2a1d14':'#553e2b'};
const hoerner=(z,s)=>{for(let y=-20;y<=20;y++)for(let x=-16;x<=16;x++){const a=eins(s*x,y),b=!a&&eins(-s*x,-y);if(a)z.pix(x,y,farbe(a,s>0));else if(b)z.pix(x,y,farbe(b,s<0))}};
AT3ARSENALBILD.neu('ns012',{
 satz:'The antelope is still trying to stab someone.',
 umriss:(x,y)=>teller(x,y)||!!horn(x,y),
 vorn(z,q){hoerner(z,1);
  // Scheibe wirft Schatten auf die Hörner, blanker Rand, gewölbt
  z.kreis(0,0,6.4,X);
  for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)if(teller(x,y)){const r=Math.hypot(x,y),l=(-x-y)/(r||1);z.pix(x,y,r>4.6?(l>.2?D:'#39444a'):r>3.6&&l>.6?H:l>.3?L:l>-.7?M:'#6d7a81')}
  // vier Messingbuckel, darüber der Halbmond
  for(const[x,y]of[[-2,-1],[2,-1],[-2,3],[2,3]]){z.rect(x-1,y,3,1,g);z.rect(x-1,y-1,2,2,G);z.pix(x-1,y-1,K)}
  z.pix(-1,-4,G);z.pix(0,-3,K);z.pix(1,-4,G)},
 hinten(z,q){const f=z.farben;
  // hinten liegt der Teller unter den Hörnern; sie sind zugleich der Griff
  hoerner(z,-1);
  for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)if(teller(x,y)){const r=Math.hypot(x,y),l=(-x-y)/(r||1);if(!horn(-x,y))z.pix(x,y,r>4.6?(l>0?M:D):'#5b2a24')}
  // zwei Messingklammern halten die Hörner, dazwischen Leder und Stoff in der Farbe des Hauses
  for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++)if(horn(-x,y)){const l=-x*CA+y*SA,q=y*CA+x*SA;if(Math.abs(l)<=2.4)z.pix(x,y,((Math.round(l)%2)+2)%2?f.stoff:q<0?'#8a5a3a':'#4c2f1f');else if(Math.abs(l)<=3.7)z.pix(x,y,q<-2?K:q<2?G:g)}}
});
})();
