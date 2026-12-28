// WAS DIE DATEI TUT: PK3b (KOERPER_FAHRPLAN.md): Arsenal-Rüstungen (NR…) auf dem neuen Körper, nur mit ?pk=1: 17 Sätze in groben Punkten (NR001, NR021 und NR051 stehen in ruestung.js) und die Teile, die abstehen. Wird nach teile.js und vor maler.js geladen. MG.figurArsenal, das Muster eines Satzes steht danach in figurTeile.RUESTUNG.SAETZE.
// Die Form gehört dem Körper, hier stehen nur Farben je Körperpunkt. Dieselben Dinge und Farben wie in dist/at3/arsenal/nr….js, so grob wie der Kopf: Flächen und Bänder ab zwei Punkten, je Fläche Grund, Schatten, ein Licht.
// NEUER SATZ: kein Eintrag hier. Der Satz bringt sein Muster in seiner eigenen Datei mit: koerper(K) → dasselbe wie die Einträge unten (Anleitung in ARSENAL_FAHRPLAN.md). Zählen und ansehen: node tools/pk3b.cjs satz nr052
// Ein Satz: farben {g,d,h,l Grund, Schatten, Halbschatten, Licht; b Besatz (auch Zierstück); s Stein; rock Farbe des Rocks; schuh Farbe des Schuhs; weitere Töne nach Wunsch}
//   brust(T,o)    o: dx Punkte von der Mitte (−links im Bild), a = |dx|, w halbe Breite, z Zeile ab Kragen, zu Zeile über dem Gurt (0 unten), br Brustunterkante, back, sch Schattenrand, hs Halbschatten, eng (am Rand gestaucht: nur Fläche)
//   glied(T,o)    o: teil 'lua' 'lfa' 'lt' 'lsh' (r… rechts), k ohne Seite, u Weg vom Körper weg, L Länge, ende Rest bis zum Ende, s quer, t quer −1…1 (+ Licht), sch, li, unten, knoechel (die letzten Zeilen über dem Fuß)
//   schulter(T,o) o: side 'l' 'r', u, ende, f quer −1…1, z Zeile, x,y Punkt, mx,cy Mitte, sch, li, back
//   rock(T,o)     freiwillig, sonst Lederstreifen · zier [[Winkel 90 vorn 270 hinten, Zeile ab Brustunterkante, Bild aus g d h l s .]] · ab {schulter, ellbogen, knie, rumpf}: abstehende Teile, siehe LAPPEN, KNIE, BUCKEL
// null = nichts, darunter bleiben Haut oder Ärmel zu sehen.
(()=>{'use strict';const M=self.MG,TK=M&&M.figurTeile,RU=TK&&TK.RUESTUNG;if(!RU)return;
const{satz,oval,ton,muschel}=RU.WERK,{dunkel,misch}=TK,mod=(a,n)=>((a%n)+n)%n,HAUT=null;
// ══════ Baukasten ══════
const licht=(F,o)=>ton(F,o.sch,o.t>.1&&o.t<.8),flach=(F,o)=>o.sch?F.d:F.g,
 // Reihen quer zum Glied oder Rumpf: v Lage, n Höhe, erste Zeile hell, letzte Fuge
 reihe=(F,v,n,o,fuge=F.d)=>{const k=mod(v,n);return k>=n-1?fuge:o.sch?F.d:k<1?F.l:F.g},
 wulst=(F,o,fuge=F.d,n=4)=>{const k=mod(o.u,n);return k>=n-1.1?fuge:o.sch?F.h:o.t>-.1&&o.t<.75?F.l:F.g},
 // Schuppen: b breit, h hoch, jede Reihe um eine halbe versetzt
 schuppe=(F,x,v,o,b=5,h=4)=>{const r=Math.floor(v/h),k=mod(v,h),q=mod(x+(r&1?b/2:0),b);if(k>=h-1)return q<1.4?F.g:F.d;if(q<1&&k>=1)return F.d;return o.sch?F.d:k<1&&q>=1&&q<4?F.l:F.g},
 // Kettengeflecht: kurze Striche, jede zweite Reihe versetzt
 kette=(F,x,v,o)=>{const r=Math.floor(v/2);return v-r*2<1&&mod(x+(r&1)*2,4)<2?o.sch?F.g:F.l:o.sch?F.d:F.g},
 // Schiene am Bein oder Arm: Rand oben und unten, Grat im Licht
 schiene=(F,B,o,oben=1.6)=>o.u<oben||o.ende<(o.k==='sh'?1.6:2)?licht(B,o):o.sch?F.d:o.t>.05&&o.t<.5?F.l:o.t<-.1&&o.rand<2.7?F.h:F.g,
 naht=o=>Math.abs(o.s)>.95&&o.z>6&&!o.eng,rand=(F,o)=>o.sch?F.d:F.g,oben=(F,o)=>o.sch?F.d:o.back||o.eng||o.dx<-o.w*.1||o.dx>o.w*.55?F.g:F.l,
 // Schräger Riemen, zwei Punkte breit und dunkel gesäumt: von Schulter (Seite r) zur anderen Hüfte
 riemen=(F,o,r,von=.62,steil=.9,bis=9)=>{if(o.eng||o.z>bis)return;const e=o.dx*r-(o.w*von-o.z*steil);return Math.abs(e)<1.1?o.sch?F.d:F.g:Math.abs(e)<2.1&&e<0?F.d:undefined},
 // Kappe des Schulterstücks, wenn auf der linken Seite nur ein Riemen liegt
 nurRiemen=(F,o)=>o.z<3?o.z===2?F.d:o.li?F.l:F.g:HAUT;
// LAPPEN: steht außen von der Schulter ab. P = Vieleck, f = Farbe; u nach außen, v nach unten, 0/0 = Gelenk. Von der Seite gesehen nichts
const LAPPEN=(P,f,seite)=>(T,o)=>{const s=o.aus;if(!s||seite&&o.side!==seite)return;const w=(o.d-.75)*2;o.stueck(P.map(([u,v])=>[o.x+s*(u+(u>2?w:0)),o.y+v]),(X,Y)=>f(T,(X+.5-o.x)*s,Y-o.y,X,o),o.far)};
// KNIE: Schiene, die über das Knie reicht. F = Töne, Z = Scheibe in der Mitte
const KNIE=(F,B,Z,seite)=>(T,o)=>{if(seite&&o.side!==seite)return;const x=o.p.x+Math.round(o.hin.x*1.2),y=o.p.y,f=T[F]||T,b=T[B]||T;o.stueck([[x-3.4,y+2],[x-3.6,y-2],[x-1.6,y-5],[x+1.6,y-5],[x+3.6,y-2],[x+3.4,y+2]],(X,Y)=>{const a=X+.5-x,c=Y-y;if(c<=-4)return b.l;if(Z&&Math.abs(a)<1.1&&c>=-2&&c<0)return T[Z].l;return a<-2||c>0?f.d:a>0&&a<2.2?f.l:f.g},o.far)};
// BUCKEL: runde Scheibe auf Knie oder Ellbogen
const BUCKEL=(F,B,r=3.4,weit=1.6,seite,ring)=>(T,o)=>{if(seite&&o.side!==seite)return;const x=o.p.x+Math.round(o.hin.x*weit),y=o.p.y+Math.round(o.hin.y*weit*.5),f=T[F]||T,b=T[B]||T,k=r*.42;o.stueck([[x-r,y-k],[x-k,y-r],[x+k,y-r],[x+r,y-k],[x+r,y+k],[x+k,y+r],[x-k,y+r],[x-r,y+k]],(X,Y)=>{const a=X+.5-x,c=Y+.5-y;if(ring&&Math.max(Math.abs(a),Math.abs(c),(Math.abs(a)+Math.abs(c))*.72)>r-1.1)return a+c>r*.6?b.d:b.g;return Math.abs(a)<1.1&&Math.abs(c)<1.1?b.l:a+c<-r*.55?f.l:a+c>r*.75?f.d:f.g},o.far)};
const SCHEIBE=['.gg.','gllg','glsg','.dd.'],KREIS=['..gg..','.gllg.','glssdg','gdssdg','.gddg.','..gg..'],SCHNALLE=['llll','ldds','ldds','gggg'];
const S=RU.SAETZE,neu=(nr,E)=>{E.eigen=true;if(!E.farben.rock)E.farben.rock='#5b4632';S[nr]=E};

// ══════ Leder ══════
// NR003 Subarmalis: ärmellose Lederweste, vorn geschnürt, Streifen an Schulter und Hüfte; ab: die Streifen fächern über dem Arm auf
neu('nr003',{farben:{...satz('#a8743f','#d3a366',.32),e:satz('#dccaa0','#f0e4c4',.4),b:satz('#d9bf7a',null,.34),tief:'#4c2e1c',s:'#8b5a32',rock:'#74472a'},
 brust(T,o){if(o.z===0||o.zu===0)return T.d;if(o.zu===4)return T.tief;if(o.zu<4)return o.sch||mod(o.dx+.5,5)<1?T.d:o.zu===3?T.l:T.g;if(o.sch||naht(o))return T.d;if(o.eng)return T.g;
  if(o.a<1.1)return o.back?T.d:T.tief;if(!o.back&&o.a<3.1&&mod(o.z,4)<2&&o.z>1)return T.e.g;if(o.back&&o.z===5&&o.a<o.w*.6)return T.d;if(o.a>o.w*.7)return T.h;return!o.back&&oval(o.dx,o.z,o.w*.48,o.br-4.5,o.w*.2,1.6)?T.l:T.g},
 glied(T,o){if(o.k==='ua'||o.knoechel)return HAUT;if(o.k==='t'){const q=mod(o.s+10,3.4);return o.ende<(Math.floor((o.s+10)/3.4)&1?4:2)?HAUT:q<1?T.d:o.sch?T.h:q<2?T.l:T.g}
  if(o.u<1.6)return o.k==='sh'?T.d:HAUT;if(o.k==='fa')return o.u<3||o.ende<2?licht(T.e,o):Math.abs(o.s)<1&&mod(o.u,4)<2?T.e.g:ton(T,o.sch,o.t>.3);return mod(o.u+Math.abs(o.s)*1.1,5)<1.6?o.sch?T.e.d:T.e.g:flach(T,o)},
 schulter(T,o){return o.z<4?ton(T,o.sch,o.li):o.z===4?T.e.g:mod(o.x-o.mx,4)<1?T.d:o.ende<1.4?T.d:flach(T,o)},
 ab:{schulter:LAPPEN([[1,-1],[5,0],[8,5],[7,7],[1.5,6]],(T,u,v)=>v>=6?T.d:mod(u-v*.45,3)<1?T.d:v<1?T.l:T.g)}});

// NR004 Venator: helle Tunika mit roten Streifen, Lederplatte an Riemen, links dick gewickelt; ab: Enden der roten Knieschleifen
neu('nr004',{farben:{...satz('#dccda6','#f6eed4',.24),e:satz('#6d4029','#a96f45',.34),b:satz('#e0b45a','#fff0bd',.36),rot:satz('#a83f2c','#cc5a42',.3),s:'#8a5a26',rock:'#6d4029'},
 brust(T,o){const E=T.e;if(o.zu===0||o.z===0)return o.zu?T.d:E.d;if(o.zu<3)return oben(E,o);if(o.eng)return o.hs?T.d:T.g;
  if(o.back){const e=Math.abs(o.a-Math.abs(o.z-o.br+1)*.85);if(oval(o.dx,o.z,0,o.br-1,2.4,2))return T.b.g;if(e<1.2&&o.z<o.br+6)return E.g}
  else{const b=o.w*.5,u=o.br+3;if(o.a<b&&o.z>=3&&o.z<=u&&!(o.a>b-1.4&&(o.z===3||o.z===u)))return o.z===u||o.dx<-b+1.4?E.d:o.z===3?E.l:E.g;if(o.z<3&&Math.abs(o.a-b)<1.2)return E.g;if(o.a>b&&Math.abs(o.z-o.br)<1.1)return E.g}
  if(Math.abs(o.a-o.w*.7)<1.1)return o.sch?T.rot.d:T.rot.g;return o.sch||naht(o)?T.d:o.hs?T.h:T.g},
 glied(T,o){const E=T.e,W=F=>mod(o.u,4)<1.1?F.d:o.sch?F.d:o.t>.1&&o.t<.7?F.l:F.g;if(o.teil==='rfa')return o.ende<5&&o.ende>1?licht(E,o):HAUT;if(o.teil==='rua')return o.ende<2?HAUT:o.ende<4?licht(T.rot,o):ton(T,o.sch,o.li);if(o.k==='t')return o.ende<2.4?HAUT:o.ende<4.4?licht(T.rot,o):ton(T,o.sch,o.li);
  if(o.teil==='lfa'&&(Math.abs(o.u-3.5)<1.1||Math.abs(o.ende-4)<1.1))return licht(E,o);if(o.k==='sh'&&o.u<2.4)return licht(T.rot,o);return W(T)},
 schulter(T,o){const E=T.e;if(o.side==='l')return o.z<4?ton(E,o.sch,o.li):o.z===4?E.l:o.ende<1.4?T.d:flach(T,o);if(oval(o.x+.5,o.y+.5,o.mx,o.cy,2.6,2.6))return T.rot.g;return o.ende<2?ton(T.rot,o.sch,false):ton(T,o.sch,o.li)},
 zier:[[90,-2,SCHEIBE]],
 ab:{knie(T,o){const s=-Math.sign(o.hin.x)||-1,x=o.p.x,y=o.p.y+2;for(const k of[0,2])o.stueck([[x+s,y-1+k*.4],[x+s*2,y-2+k*.4],[x+s*(7-k),y+2+k],[x+s*(5-k),y+4+k]],(X,Y)=>k?T.rot.g:T.rot.l,o.far)}}});

// NR006 Phrygian Rider: Lederjacke mit schräger Borte, Ärmel und Hosen voller Muster; ab: Fransen am Jackenärmel
neu('nr006',{farben:{...satz('#7d4b2c','#b97a48',.32),e:satz('#d2b882','#ecdcae',.32),b:satz('#dcb35c','#f8e09a',.36),rot:satz('#a6382c','#cf5a44',.3),blau:satz('#33524c','#5a857a',.3),s:'#a6382c',rock:'#7d4b2c'},
 brust(T,o){const E=T.e;if(o.z===0)return o.back?T.rot.g:T.d;if(o.zu===0)return T.d;if(o.zu<3)return o.eng?E.g:mod(o.dx,5)<2?T.rot.g:rand(E,o);if(o.zu===3)return T.d;if(o.zu<6)return o.sch?'#2c1a10':mod(o.dx+1,6)<2&&o.zu===4?T.b.l:'#3f2616';if(o.sch||naht(o))return T.d;if(o.eng)return o.hs?T.h:T.g;
  if(o.back)return o.z<3?T.rot.g:o.a<1?mod(o.z,4)<2?T.l:T.d:o.hs?T.h:T.g;const e=o.dx-(o.w*.5-o.z*.72);if(Math.abs(e)<2.2)return mod(o.z,4)<2&&Math.abs(e)<1.2?T.rot.g:E.g;if(Math.abs(e)<3.2)return T.d;return oval(o.dx,o.z,o.w*.6,o.br-1,o.w*.18,2)?T.l:o.hs?T.h:T.g},
 glied(T,o){const E=T.e,muster=(A,B)=>{const v=mod(o.u,7),q=mod(o.s+20,4);if(v<3)return(v<1.5?q<2:q>=2)?o.sch?A.d:A.g:o.sch?E.d:E.g;if(v>=4&&v<6&&Math.abs(o.s)<1.2)return B.g;return o.sch?E.d:o.li&&o.t>.3?E.l:E.g};
  if(o.k==='fa'&&o.ende<4)return licht(T,o);if(o.k==='sh'){const m=o.L*.42;if(o.u>=m)return o.u<m+2?licht({...T,g:T.l},o):o.ende<2&&!o.knoechel?T.rot.g:ton(T,o.sch,o.t>.2&&o.t<.6)}return o.k==='ua'||o.k==='t'?muster(T.rot,T.blau):muster(T.blau,T.rot)},
 schulter(T,o){return o.ende<1.4?T.d:o.ende<3.6?mod(o.x-o.mx,4)<2?T.rot.g:o.sch?T.e.d:T.e.g:ton(T,o.sch,o.li)},
 ab:{schulter:LAPPEN([[1,2],[6,2],[7.4,4],[6.6,8],[1.6,7]],(T,u,v)=>v<4?mod(u,4)<2?T.rot.g:T.e.g:mod(u,3)<1?T.d:v>=7?T.d:T.l)}});

// NR007 Scythian Scale Hide: Lederschuppen, blaues Untergewand mit Gold; ab: Schuppenkragen über den Schultern
neu('nr007',{farben:{...satz('#9c6a3c','#cf9d62',.5),e:satz('#3d5470','#5f7c9a',.32),b:satz('#f0c14e','#fff0b4',.36),l2:satz('#7d5230','#a87548',.34),s:'#a8792a',rock:'#7d5230'},
 brust(T,o){if(o.z===0)return o.eng?T.d:T.e.g;if(o.zu===0)return T.d;const v=o.z-o.br;if(v>=2&&v<7){if(v===2||v===6)return'#2a1a10';return o.sch?T.l2.d:mod(o.dx-1,5)<3&&v<5&&!o.eng?v===3?T.b.l:T.b.g:v===3?T.l2.l:T.l2.g}if(o.sch)return T.d;if(o.eng)return T.g;
  if(!o.back&&o.z<6){const e=o.a-(6-o.z);if(e<0)return T.e.g;if(e<2)return T.b.g}if(o.back&&o.a<1.2&&v<2)return mod(o.z,4)<2?T.l:'#2a1a10';return schuppe(T,o.dx+60,o.z,o)},
 zier:[[90,4,SCHNALLE]],
 glied(T,o){const E=T.e,hose=()=>mod(o.u-1,5)<2&&Math.abs(o.s)<1.1?T.b.g:ton(E,o.sch,o.t>.4);
  if(o.k==='ua')return schuppe(T,o.s+20,o.u,o);if(o.k==='fa')return o.ende<2.4?licht(T.b,o):o.u<1?T.d:mod(o.u+o.s*.6,4)<1.3?T.l2.d:ton(T.l2,o.sch,o.li);if(o.k==='t')return o.ende<3.4?hose():schuppe(T,o.s+20,o.u,o);
  const m=o.L*.5;return o.u<m?hose():o.u<m+2?licht({...T.l2,g:T.l},o):o.ende<1.8&&!o.knoechel?licht(T.b,o):ton(T.l2,o.sch,o.li)},
 schulter(T,o){return schuppe(T,o.x-o.mx+30,o.z,o)},
 ab:{schulter:LAPPEN([[0,-3],[4,-3],[7,0],[8,5],[7,7],[1.5,6]],(T,u,v)=>{const k=mod(v+3,4),r=Math.floor((v+3)/4);return v>=6?T.d:k>=3?mod(u+r*2,4)<1?T.g:T.d:k<1?T.l:mod(u+r*2,4)<1?T.h:T.g})}});

// NR010 Arctic Bone Row: Knochenplättchen auf Robbenfell, Pelz an Hand und Stiefel; ab: Knochenplatten stehen über die Schultern hinaus
{const kn=(T,x,v,o)=>{const E=T.e,k=mod(v,6);return k>=5?T.b.d:mod(x+(Math.floor(v/6)&1),4)<1?E.d:o.sch?E.h:k<1?E.l:E.g},fell=(T,x,v,o)=>o.sch?T.d:mod(x*3+Math.floor(v/2)*5,11)<2?T.l:T.g;
neu('nr010',{farben:{...satz('#6f4a30','#8c6140',.36),e:satz('#dccfa8','#fbf5dc',.5),b:satz('#a4532f','#c9764c',.36),p:satz('#b9ad97','#ece4d0',.4),s:'#fbf5dc',rock:'#6f4a30'},
 brust(T,o){if(o.z===0||o.zu===0)return T.d;if(o.z<4)return o.z===3?T.d:o.eng?T.g:fell(T,Math.floor(o.dx+40),o.z,o);if(o.zu===2||o.zu===3)return o.sch?T.b.d:!o.eng&&mod(o.dx,6)<2?T.e.l:T.b.g;if(o.zu===1||o.zu===4)return T.e.d;if(o.eng)return o.sch?T.e.d:T.e.g;if(o.a<1.2&&o.back)return mod(o.z,4)<2?T.e.l:T.d;return kn(T,Math.floor(o.dx+40),o.z-4,o)},
 glied(T,o){const x=Math.floor(o.s+20),P=T.p,pelz=()=>mod(x,3)<1?P.d:o.sch?P.g:P.l;if(o.k==='ua')return o.u<7?kn(T,x,o.u,o):fell(T,x,o.u,o);if(o.k==='fa')return o.ende<3?pelz():Math.abs(o.u-6)<1.1?T.b.g:mod(x,3)<1?T.e.d:o.sch?T.e.h:o.t>.1?T.e.l:T.e.g;
  if(o.k==='t')return o.ende<2?fell(T,x,o.u,o):kn(T,x,o.u,o);const m=o.L*.5;return o.u<m?kn(T,x,o.u,o):o.u<m+3?pelz():fell(T,x,o.u,o)},
 schulter(T,o){return o.z<2?o.sch?T.d:T.l:o.ende<1.5?T.b.g:mod(o.x-o.mx,3)<1?T.e.d:o.sch?T.e.h:o.z<4?T.e.l:T.e.g},
 ab:{schulter:LAPPEN([[1,-3],[5,-3],[8,1],[8,6],[1.5,6]],(T,u,v)=>v<-1?T.g:v>=5&&mod(u,3)<1?null:mod(u,3)<1?T.e.d:v<1?T.e.l:v>=5?T.e.d:T.e.g)}})}

// NR011 Boar-Tusk Hunter: überlappende Lederbahnen, Kette aus Hauern, Zahnschienen; ab: Zahnreihe am Rand der Schultern
{const bahn=(T,v,o)=>{const k=mod(v,4);return k>=3?T.d:o.sch?T.d:k<1?T.l:T.g},zahn=(T,x,o)=>{const k=mod(x,3);return k<1?T.e.d:o.sch?T.e.h:k<2?T.e.l:T.e.g};
neu('nr011',{farben:{...satz('#8a5031','#b9774a',.44),e:satz('#e6d5a6','#fff8de',.42),b:satz('#d99f4b','#ffe3a0',.38),w:satz('#d8cba8','#f3ead0',.3),s:'#8f5f24',rock:'#6d3d25'},
 brust(T,o){if(o.zu===0||o.zu===4)return'#2c1810';if(o.zu<4)return o.sch?T.d:mod(o.dx,6)<2&&o.zu===2&&!o.eng?T.b.g:o.zu===3?T.l:'#6d3d25';if(o.sch)return T.d;if(o.eng)return T.g;
  if(o.back){if(o.a<1.2)return mod(o.z,4)<2?T.e.g:T.d}else{if(o.z<3&&o.a<4.5-o.z)return T.w.g;const y0=6-Math.round(o.a*.42),q=o.a-Math.round(o.a/4)*4,n=o.a<2?6:o.a<6?5:3;if(o.a<o.w*.86&&o.z===y0)return'#2c1810';if(o.a<o.w*.86&&o.z>y0&&o.z<=y0+n&&Math.abs(q)<1.1)return o.z>y0+n-1?T.e.d:q<0?T.e.l:T.e.g}
  return bahn(T,o.z+Math.round(o.a*o.a/36),o)},
 zier:[[90,5,SCHEIBE]],
 glied(T,o){if(o.k==='ua')return bahn(T,o.u,o);if(o.k==='fa')return o.u<2||o.ende<2?licht(T,o):zahn(T,Math.floor(o.s+20),o);
  if(o.k==='t'){const r=Math.floor((o.s+12)/3.4),q=mod(o.s+12,3.4);if(o.ende>(r&1?5:3))return q<1?T.d:o.sch?T.h:Math.abs(o.ende-6.5)<1.1?T.b.g:q<2?T.l:T.g}else if(o.u>=1&&o.u<4)return zahn(T,Math.floor(o.s+20),o);
  return o.k==='sh'&&o.u<1?T.d:mod(o.u+o.s*(mod(o.u,10)<5?.8:-.8),5)<1.5?T.g:licht(T.w,o)},
 schulter(T,o){return o.ende<2.6?zahn(T,Math.floor(o.x-o.mx+30),o):bahn(T,o.z,o)},
 ab:{schulter:LAPPEN([[0,-3],[4,-3],[7,0],[8,4],[8,7],[1.5,7]],(T,u,v)=>v>=4?mod(u,3)<1?v>5?null:T.e.d:v>=6?T.e.g:T.e.l:mod(v+3,4)>=3?T.d:mod(v+3,4)<1?T.l:T.g)}})}

// ══════ Verstärkt ══════
// NR023 Provocator: halbe Brustplatte an Riemen, blanke Haut, gesteppter Schwertarm, linke Schiene; ab: Schiene bis über das linke Knie
neu('nr023',{farben:{...satz('#8e9ba0','#dfe8ea',.34),b:satz('#c08f42','#f2d288',.36),e:satz('#7c4b2c','#a56c42',.36),w:satz('#d8c7a0','#f1e6c6',.3),s:'#39444a',rock:'#7c4b2c'},
 brust(T,o){const E=T.e;if(o.zu===0||o.zu===5)return E.d;if(o.zu<5)return o.sch?E.d:mod(o.dx-1,5)<3&&!o.eng?o.zu===4?T.b.l:T.b.g:E.g;if(o.eng)return HAUT;
  if(o.back){if(oval(o.dx,o.z,0,o.br-3,2.6,2.6))return T.b.g;return Math.abs(o.a-Math.abs(o.z-o.br+3)*.9)<1.3?o.sch?E.d:E.g:HAUT}
  const z0=2,u=o.br+3,f=(o.z-z0)/(u-z0),b=o.w*.8*Math.sqrt(Math.max(0,1-Math.pow(Math.max(0,f-.25)/.75,2)));if(o.z>=z0&&o.z<=u&&o.a<b){if(o.z===z0)return T.b.l;if(o.a>b-2.2||o.z>=u-1)return o.sch?T.b.d:T.b.g;return oval(o.dx,o.z,-o.w*.32,5.5,o.w*.22,1.6)?T.l:o.dx>o.w*.35&&o.z>6?T.h:T.g}
  if(o.z<z0&&Math.abs(o.a-o.w*.6)<1.3)return E.g;return o.a>=b&&Math.abs(o.z-6)<1.1?E.g:HAUT},
 zier:[[90,-2,SCHEIBE]],
 glied(T,o){const E=T.e;if(o.teil==='rua'||o.teil==='rfa')return Math.abs(o.u-7)<1.1?licht(E,o):wulst(T.w,o);if(o.teil==='lfa')return o.u<2?HAUT:Math.abs(o.u-4)<1.1||Math.abs(o.ende-3)<1.1?licht(T.b,o):flach(E,o);if(o.teil==='lsh')return schiene(T,T.b,o);if(o.teil==='rsh')return o.u<3?HAUT:wulst(T.w,o);return HAUT},
 schulter(T,o){return o.side==='l'?nurRiemen(T.e,o):Math.abs(o.x+.5-o.mx)<1.1?T.e.g:o.z===4||o.ende<1.4?T.w.d:ton(T.w,o.sch,o.li)},
 ab:{knie:KNIE('',  'b','b','l')}});

// NR024 Thraex: blanke Brust, hochgezogener Blechgürtel, dunkle Schuppen am Schwertarm, zwei hohe Kupferschienen; ab: beide Schienen reichen spitz über das Knie
neu('nr024',{farben:{...satz('#b5683a','#f0b378',.34),b:satz('#c98a3a','#ffd79c',.36),e:satz('#5a3423','#8a553c',.36),w:satz('#dcd3b8','#fbf5e2',.3),t:satz('#2f7a74','#5cb0a4',.3),s:'#24160f',rock:'#5f3626'},
 brust(T,o){const E=T.e,H=o.back||o.eng?5:5+Math.max(0,3-Math.floor(o.a/2));if(o.zu===0)return o.sch?T.t.d:T.t.g;if(o.zu<H)return o.zu===H-1?oben({...T.b,g:T.b.l},o):o.sch?T.b.d:!o.eng&&o.a>5&&mod(o.a,5)<2&&(o.zu===2||o.zu===3)?T.b.d:T.b.g;if(o.zu===H)return E.d;if(o.eng)return HAUT;const v=o.z-4-Math.round(o.dx*(o.back?.12:-.12));return v===0||v===1?o.sch?E.d:!o.back&&Math.abs(o.dx+2)<1.1?T.b.l:E.l:v===2?E.d:HAUT},
 zier:[[90,5,SCHEIBE]],
 glied(T,o){const E=T.e;if(o.teil==='rua'||o.teil==='rfa'){const k=mod(o.u,4);return k<1?T.d:k<2?licht({...T,g:E.l,l:T.g},o):o.sch?E.d:E.g}if(o.teil==='lfa')return o.ende<6&&o.ende>1?licht(E,o):HAUT;if(o.k==='t')return wulst(T.w,o,T.t.g);if(o.k==='sh')return o.ende<1.6?T.t.g:schiene(T,T.b,o);return HAUT},
 schulter(T,o){if(o.side==='l')return nurRiemen(T.e,o);const k=mod(o.x-o.mx,4),v=mod(o.z,3);return v<2&&k<3?o.sch?T.d:v<1?T.l:T.g:T.e.d},
 ab:{knie:KNIE('','b','b')}});

// NR026 Brigandine: roter Samt, vergoldete Nieten, Stahl an Knie und Ellbogen; ab: runde Buckel an Ellbogen und Knie, Achselscheibe rechts
{const samt=(T,x,v,o)=>{const k=mod(v,5),r=Math.floor(v/5);return k>=4?T.d:o.sch?T.d:k>=1&&k<3&&mod(x+(r&1)*3,6)<2?k<2?T.b.l:T.b.g:T.g};
neu('nr026',{farben:{...satz('#8c2436','#c8485a',.36),b:satz('#c99a3e','#ffd87c',.36),e:satz('#8f9a9f','#dfe7e8',.32),l2:satz('#5b3522','#7c4b2c',.4),s:'#2a1812',rock:'#5b3522',schuh:'#5b3522'},
 brust(T,o){if(o.z===0)return o.sch?T.b.d:T.b.g;if(o.zu===0)return T.d;if(o.zu<3)return o.sch?T.d:!o.eng&&mod(o.dx,5)<2?T.b.g:T.g;if(o.zu<6)return o.sch?T.l2.d:o.zu===5?T.l2.l:T.l2.g;if(o.sch||naht(o))return T.d;if(o.eng)return o.hs?T.h:T.g;
  if(o.a<1.2)return o.back?T.d:mod(o.z,4)<2&&o.z>2?T.b.l:T.d;if(!o.back&&o.dx<-1&&o.dx>-2.6)return T.l;return samt(T,Math.floor(o.dx+60),o.z,o)},
 zier:[[90,4,SCHNALLE]],
 glied(T,o){const E=T.e,x=Math.floor(o.s+20);if(o.k==='ua')return samt(T,x,o.u,o);if(o.k==='fa')return o.ende<1.8?licht(T.b,o):o.ende<6?licht(E,o):o.ende<7?T.d:ton(T,o.sch,o.li);if(o.k==='t')return o.ende<4?flach(T.l2,o):o.ende<6?licht(T.b,o):samt(T,x,o.u,o);
  return Math.abs(o.u-o.L*.55)<1.1?licht(T.b,o):o.sch?E.d:o.t>.05&&o.t<.5?E.l:o.t<-.1&&o.rand<2.7?E.h:E.g},
 schulter(T,o){return o.ende<1.8?o.sch?T.b.d:T.b.g:o.ende<2.8?T.d:o.z===3&&mod(o.x-o.mx,4)<2?T.b.l:ton(T,o.sch,o.li)},
 ab:{ellbogen:BUCKEL('e','b',3.4),knie:BUCKEL('e','b',3.8,1.8)}})}

// NR027 Lamellar Steppe: Eisenplättchen in Reihen, dazwischen rote Schnur, Fell am Kragen und Saum; ab: eckige Schulterlappen
{const lam=(T,x,v,o)=>{const k=mod(v,4),r=Math.floor(v/4);return k>=3?o.sch?T.b.d:T.b.g:o.sch?T.d:mod(x+(r&1)*2,4)<1?T.d:k<1?T.l:T.g},pelz=(T,x)=>mod(x,4)<2?T.f.l:T.f.g;
neu('nr027',{farben:{...satz('#8b989d','#dbe4e4',.34),b:satz('#c23a2e','#ea6a55',.4),f:satz('#5b4131','#93704f',.34),l2:satz('#6a4a33','#96704d',.36),gold:satz('#e0b45c','#fff0bc',.36),s:'#96692a',rock:'#6a4a33',schuh:'#6b5a4a'},
 brust(T,o){const x=Math.floor(o.dx+60);if(o.zu===0)return T.d;if(o.zu>=3&&o.zu<6)return o.sch?T.l2.d:o.zu===5?T.l2.l:T.l2.g;if(o.z<2||!o.back&&!o.eng&&o.z<5&&o.a<7-o.z)return o.eng?T.f.g:pelz(T,x+o.z*2);if(o.eng)return o.sch?T.d:mod(o.z-2,4)>=3?T.b.g:T.g;
  if(!o.back){const r=Math.hypot(o.dx,o.z-o.br+.5);if(r<2.4)return o.dx<0?T.gold.l:T.gold.g;if(r<3.5)return T.gold.d}return lam(T,x,o.z-2,o)},
 glied(T,o){const x=Math.floor(o.s+20);if(o.k==='ua')return mod(o.u,4)<1?T.b.d:o.sch?T.b.d:dunkel(T.b.g,.22);if(o.k==='fa')return o.u<3||o.ende<2?licht(T.l2,o):Math.abs(o.u-4)<1||Math.abs(o.ende-3)<1?T.b.g:licht(T,o);
  if(o.k==='t')return o.ende<2.2?pelz(T,x):lam(T,x,o.u,o);if(o.u<2.2)return pelz(T,x);if(o.ende<2.4||o.knoechel)return o.sch?'#453a30':'#6b5a4a';return lam(T,x,o.u-2,o)},
 schulter(T,o){return o.z<1?T.f.l:lam(T,Math.floor(o.x-o.mx+30),o.z,o)},
 ab:{schulter:LAPPEN([[0,-3],[5,-3],[8,-1],[8.4,7],[1,7]],(T,u,v)=>v>=6?T.d:mod(v+3,4)>=3?T.b.g:mod(v+3,4)<1?T.l:mod(u,4)<1?T.d:T.g)}})}

// NR030 Hoplomachus: Kreuzgurt über blanker Brust, gewickelte Schenkel, zwei hohe Schienen; ab: beide Schienen spitz über dem Knie
neu('nr030',{farben:{...satz('#a3aeb0','#f2f8f6',.36),b:satz('#d3a040','#f6d684',.36),e:satz('#8e3a32','#c56450',.34),w:satz('#ddd0ae','#faf3dc',.3),s:'#6e161c',rock:'#6d2a26'},
 brust(T,o){const E=T.e;if(o.zu===0||o.zu===6)return o.sch?T.d:o.zu?T.l:T.g;if(o.zu===7)return E.d;if(o.zu<6)return o.sch?E.d:!o.eng&&mod(o.dx+1,5)<2&&(o.zu===3||o.zu===2)?T.b.l:o.eng?E.g:dunkel(E.g,.15);if(o.eng)return HAUT;
  if(o.back&&oval(o.dx,o.z,0,o.br-2,2.6,2.6))return T.b.g;const e=o.a-Math.abs(o.z-o.br+2)*.95;return Math.abs(e)<1.2?o.sch?E.d:E.g:e>0&&e<2.2?E.d:HAUT},
 zier:[[90,-2,KREIS]],
 glied(T,o){const W=T.w;if(o.teil==='rua'||o.teil==='rfa')return o.k==='fa'&&o.ende<2.4?licht(T,o):Math.abs(o.s)<1.1&&mod(o.u,8)<3?T.e.g:wulst(W,o);if(o.teil==='lfa')return o.ende<7&&o.ende>1?wulst(W,o):HAUT;
  if(o.k==='t'){const q=mod(o.u,8)-4;return Math.abs(Math.abs(q)-Math.abs(o.s)*.9)<.8?T.e.g:o.sch?W.d:o.t>.1&&o.t<.7?W.l:W.g}return o.k==='sh'?schiene(T,T.b,o):HAUT},
 schulter(T,o){if(o.side==='l')return nurRiemen(T.e,o);return o.ende<1.5?T.e.g:o.ende<3?o.sch?T.w.d:T.w.g:o.ende<4.2?o.sch?T.b.d:T.b.g:ton(T,o.sch,o.li)},
 ab:{knie:KNIE('','b','b')}});

// NR031 Char-Aina: vier Spiegelplatten über Kettenhemd, grüner Samt, Gold; ab: goldene Kniescheiben, spitze Schienen am Ellbogen
{const ringe={g:'#55626a',d:'#343e44',h:'#46525a',l:'#8b999f'};
neu('nr031',{farben:{...satz('#a3b0b5','#ffffff',.36),b:satz('#e0b04a','#ffe9a0',.38),k:ringe,v:satz('#1f6a58','#3a937c',.36),e:satz('#6a3d25','#a06a40',.36),s:'#8f6526',rock:'#6a3d25',schuh:'#6a3d25'},
 brust(T,o){const K=T.k,x=Math.floor(o.dx+60);if(o.zu===0)return K.d;if(o.zu<5)return o.sch?T.v.d:o.zu===4?T.v.l:!o.eng&&mod(o.dx,5)<2&&o.zu===2?T.b.g:T.v.g;if(o.zu===5)return'#171c20';if(o.eng)return o.z>3&&o.z<o.br+3?o.sch?T.d:o.z===4?T.b.g:T.h:o.sch?K.d:K.g;
  const b=o.w*.52,z0=2,z1=o.br+2;if(o.z>=z0&&o.z<=z1&&o.a<b+2){if(o.a>=b)return'#171c20';if(o.z===z0||o.a>b-1.2)return o.dx>b-1.2?T.b.d:T.b.g;if(o.z===z1)return T.b.d;const q=mod(o.dx+o.z+30,12);return q<2.4?T.l:q>8?T.h:T.g}
  if(Math.abs(o.z-4)<1.1&&o.a>b)return o.sch?T.e.d:T.e.g;if(o.a>o.w*.84&&o.z>5&&o.z<=z1)return o.sch?T.d:T.g;return kette(K,x,o.z,o)},
 glied(T,o){const K=T.k,x=Math.floor(o.s+20);if(o.k==='ua')return o.ende<1.6?flach(T.v,o):o.ende<3.2?T.b.g:kette(K,x,o.u,o);if(o.k==='fa')return o.ende<2.2?licht(T.b,o):o.sch?T.d:o.t>.05&&o.t<.5?T.l:T.g;if(o.k==='t'){const m=o.L*.62;return o.u<m?kette(K,x,o.u,o):o.u<m+1.6?T.b.g:licht(T.v,o)}
  return o.ende<1.8?licht(T.b,o):o.sch?T.d:Math.abs(o.t-.25)<.25?T.l:T.g},
 schulter(T,o){return o.ende<1.6?mod(o.x-o.mx,4)<2?T.b.g:T.k.d:kette(T.k,Math.floor(o.x-o.mx+30),o.z,o)},
 ab:{knie:BUCKEL('','b',4,1.6,'',true),ellbogen(T,o){const{p,hin:h,quer:q}=o,P=(a,b)=>[p.x+h.x*a+q.x*b,p.y+h.y*a+q.y*b];o.stueck([P(-1,-3),P(2,-2.6),P(5.4,0),P(2,2.6),P(-1,3)],(X,Y)=>{const a=(X+.5-p.x)*h.x+(Y+.5-p.y)*h.y;return a>3?T.b.g:Y>p.y?T.d:T.l},o.far)}}})}

// ══════ Metall ══════
// NR043 Segmentata: Brustplatten und Reifen, Messingscharniere, roter Saum; ab: gestaffelte Schienen über den Schultern
neu('nr043',{farben:{...satz('#98a3a8','#e2e9ea',.4),b:satz('#c79a45','#ecd07f',.36),e:satz('#7a4a2c','#a56c42',.36),r:satz('#97392e','#bd5946',.34),s:'#4d585e',rock:'#7a4a2c'},
 brust(T,o){if(o.zu===0)return T.e.g;if(o.z===0)return T.d;const v=o.z-6,k=mod(v,4);if(o.sch||naht(o))return T.d;if(o.eng)return v>=0&&k===3?T.d:T.g;if(o.a<1.1)return!o.back&&v>=0&&k<2?T.e.g:T.d;
  if(v<0){if(Math.abs(o.a-o.w*.58)<1.2&&o.z>1&&o.z<6)return o.z<4?T.b.l:T.b.g;return o.z===1?T.l:v===-1?T.d:T.g}if(o.a<3.2&&k<2)return T.b.g;return k===3?T.d:k===0?T.l:T.g},
 glied(T,o){if(o.k==='ua')return HAUT;if(o.k==='fa')return o.u<2?HAUT:o.u<4||o.ende<2?licht(T.b,o):licht(T,o);if(o.k==='t')return o.u>o.L*.6?HAUT:o.u>o.L*.6-1.6?T.r.d:ton(T.r,o.sch,o.li);if(!o.knoechel&&(Math.abs(o.u-5)<1||Math.abs(o.ende-4.5)<1))return licht(T.e,o);return schiene(T,T.b,o)},
 schulter(T,o){const k=mod(o.z,3);return o.ende<1.2?T.d:k===2?T.d:Math.abs(o.x+.5-o.mx)<1.1&&o.z<2?T.b.l:o.sch?T.d:k===0?T.l:T.g},
 ab:{schulter:LAPPEN([[0,-3],[4,-3],[7,-1],[8.4,3],[8.4,8],[1,8]],(T,u,v)=>{const k=mod(v+3,3);return v>=7?T.d:k===2?T.d:Math.abs(u-4)<1&&k<2?T.b.g:k===0?T.l:T.g})}});

// NR044 Murmillo: blanke Brust, Schulterriemen, breiter Plattengürtel, Reifen am Schwertarm, links hohe Schiene; ab: Schiene über das linke Knie, Kappe rechts
neu('nr044',{farben:{...satz('#a9803f','#e8c47c',.36),b:satz('#e8c47c','#fbe6b4',.44),e:satz('#7a4a2c','#a56c42',.4),w:satz('#c9b48c','#e4d4b0',.32),s:'#4a3218',rock:'#7a4a2c'},
 brust(T,o){const E=T.e;if(o.zu===0||o.zu===6)return'#2b2015';if(o.zu<6)return o.sch?T.d:o.zu===5?T.l:o.zu===1?T.d:!o.eng&&mod(o.dx+1,6)<2?T.d:T.g;if(o.eng)return HAUT;const r=riemen(E,o,o.back?-1:1,.72,1.05,12);if(r===E.g&&!o.back&&mod(o.z,5)<2)return T.b.g;return r||HAUT},
 zier:[[90,5,SCHNALLE]],
 glied(T,o){const E=T.e;if(o.teil==='rua'||o.teil==='rfa')return reihe(T,o.u,4,o);if(o.teil==='lfa')return o.u<2?HAUT:Math.abs(o.u-4)<1.1||Math.abs(o.ende-3)<1.1?licht(E,o):licht(T,o);if(o.teil==='lsh')return schiene(T,{...T,g:T.l},o);if(o.teil==='rsh')return o.u<1?HAUT:o.u>5&&o.ende>3&&o.t>-.2?licht(T,o):wulst(T.w,o);if(o.teil==='lt')return o.u<4?HAUT:wulst(T.w,o);return HAUT},
 schulter(T,o){return o.side==='l'?nurRiemen(T.e,o):o.ende<1.2?T.d:mod(o.z,4)===3?T.d:o.sch?T.d:mod(o.z,4)===0?T.l:T.g},
 ab:{knie:KNIE('','b','b','l'),schulter:LAPPEN([[1,1],[5,1],[7,4],[7,7],[1.5,7]],(T,u,v)=>v>=6?T.d:v===4?T.d:v===1||v===5?T.l:T.g,'r')}});

// NR046 Secutor: blanke Brust, breiter Eisengürtel mit großer Schnalle, gesteppter Schwertarm, linke Schiene; ab: glatte Kappe rechts, linkes Knie
neu('nr046',{farben:{...satz('#87939a','#dbe4e6',.38),b:satz('#e0b660','#fbe2a2',.36),e:satz('#6d4229','#97623f',.42),w:satz('#d8c7a0','#f1e4c4',.32),s:'#333d43',rock:'#6d4229'},
 brust(T,o){const E=T.e;if(o.zu===0||o.zu===7)return E.d;if(o.zu===1||o.zu===6)return o.sch?E.d:E.g;if(o.zu<6)return o.sch?T.d:o.back&&o.a<1.2&&!o.eng?E.g:o.zu===5?T.l:o.zu===2?T.d:T.g;if(o.eng)return HAUT;const v=o.z-3-Math.round(o.dx*(o.back?-.15:.15));return v===0||v===1?o.sch?E.d:!o.back&&Math.abs(o.dx-1)<1.1?T.b.g:E.l:v===2?E.d:HAUT},
 zier:[[90,5,['llllll','lssssg','lssssg','lssssg','gggggd']]],
 glied(T,o){const E=T.e;if(o.teil==='rua'||o.teil==='rfa')return Math.abs(o.s)<.8?E.g:wulst(T.w,o);if(o.teil==='lfa')return o.u<2?HAUT:o.ende<2?licht(E,o):licht(T,o);if(o.teil==='lsh')return!o.knoechel&&(Math.abs(o.u-4)<1.1||Math.abs(o.ende-4)<1.1)?licht(E,o):schiene(T,{...T,g:T.l},o);if(o.teil==='rsh')return o.ende<5?wulst(T.w,o):HAUT;if(o.teil==='lt')return o.u>o.L*.4?wulst(T.w,o):HAUT;return HAUT},
 schulter(T,o){return o.side==='l'?nurRiemen(T.e,o):o.ende<1.2?T.d:o.ende<2.4?T.l:o.ende<3.4?T.d:ton(T,o.sch,o.li)},
 ab:{knie:KNIE('','e','','l'),schulter:LAPPEN([[1,0],[5,0],[8,4],[8,7],[1.5,7]],(T,u,v)=>v>=6?T.d:v===5?T.l:v===4?T.d:u<5&&v<3?T.l:T.g,'r')}});

// NR047 Corinthian Hoplite: Glockenpanzer aus Bronze mit eingerollten Brustbögen, blanke Arme; ab: ausgestellter Rand an der Hüfte, Schienen über dem Knie
neu('nr047',{farben:{...satz('#b57a34','#f3cd84',.36),b:satz('#f3cd84','#ffe7ae',.4),w:satz('#d9cbae','#efe4cc',.3),bl:satz('#2f4668','#4a6892',.3),s:'#7f5020',rock:'#6d4229'},
 brust(T,o){if(o.z<2)return o.sch?T.d:o.z?T.l:T.b.l;if(o.z===2)return T.d;if(o.zu===0)return T.d;if(o.zu<3)return o.sch?T.d:o.zu===2?T.b.l:T.b.g;if(o.zu===3)return'#432812';if(o.sch||naht(o))return T.d;if(o.eng)return o.hs?T.h:T.g;const n=o.a/o.w;
  if(o.back){if(o.a<1)return T.d;const e=Math.hypot((n-.5)*9,o.z-o.br+4);return Math.abs(e-3)<.9&&o.z>o.br-5?T.d:n>.3&&n<.65&&o.z>o.br-6&&o.z<o.br-3?T.l:o.hs?T.h:T.g}
  const m=Math.hypot(o.a-o.w*.5,(o.z-o.br+4)*1.1),r=o.w*.36;if(Math.abs(m-r)<.9&&(o.z>o.br-4||o.a>o.w*.5))return T.d;if(m<1.8&&o.z<o.br-2)return T.l;const u=o.z-(o.br+3+o.a*.35);if(u>=0&&u<1.2)return T.l;if(u>=1.2&&u<2.2)return T.d;return o.a<1&&o.z<o.br+3?T.d:o.hs?T.h:T.g},
 glied(T,o){if(o.k==='ua')return o.u<6?licht(T.w,o):o.u<7.6?T.bl.g:HAUT;if(o.k==='fa')return o.u<1.4?HAUT:o.u<3?licht(T.b,o):schiene(T,T.b,o,0);if(o.k==='t')return HAUT;const v=o.u-o.L*.55-Math.abs(o.s)*-.8;return!o.knoechel&&Math.abs(v)<.8&&!o.sch?T.d:schiene(T,T.b,o)},
 schulter(T,o){return o.ende<1.8?o.sch?T.b.d:T.b.l:o.ende<2.8?T.d:ton(T,o.sch,o.li)},
 ab:{knie:KNIE('','b','b'),rumpf(T,o){for(const w of[0,180]){const q=o.ort(w);if(Math.abs(q.zu)>.8)continue;const s=q.x>(o.U.l+o.U.r)/2?1:-1,x=q.x-s*2.4,y=-36;o.stueck([[x,y],[x+s*3,y],[x+s*6,y+3],[x+s*6,y+5],[x,y+5]],(X,Y)=>Y>=y+4?T.d:Y>=y+3?T.b.g:Y<y+1?T.g:T.b.l)}}}});

// NR050 Great Helm: Kette von Kopf bis Fuß, darüber ein geteilter Rock in Rot und Sand; ab: Stoff über den Schultern, Kniekacheln
{const ringe={g:'#5f6b71',d:'#3a454b',h:'#4e5960',l:'#a3aeb2'};
neu('nr050',{farben:{...satz('#8c979d','#dbe3e4',.36),k:ringe,r:satz('#a33a2c','#c9604c',.36),w:satz('#d8c08a','#f0dfb4',.32),b:satz('#d9b45c','#f8e2a0',.36),e:satz('#6d4229','#97623f',.42),s:'#24160f',rock:'#6d4229'},
 brust(T,o){const F=(o.back?o.dx<0:o.dx>=0)?T.w:T.r;if(o.zu===0)return F.d;if(o.zu>=3&&o.zu<6)return o.sch?T.e.d:o.zu===5?T.e.l:T.e.g;if(o.eng)return o.sch?F.d:F.g;if(o.z<3&&o.a<4.6)return o.z===2?T.b.g:kette(T.k,Math.floor(o.dx+60),o.z,o);if(o.sch)return F.d;if(o.a<.9)return T.r.d;
  const q=o.a+o.z*.14;if(o.z>3&&o.zu>5&&Math.abs(q-o.w*.42)<.6||Math.abs(q-o.w*.82)<.6&&o.z>5)return F.d;return Math.abs(q-o.w*.62)<1.1&&o.z>2&&o.zu>6?F.l:F.g},
 zier:[[90,4,SCHNALLE]],
 glied(T,o){const x=Math.floor(o.s+20);if(o.k==='fa'&&o.ende<4&&o.ende>2)return licht(T.e,o);if(o.k==='t'){const F=o.teil==='lt'?T.w:T.r;return o.ende<2?kette(T.k,x,o.u,o):o.ende<3.6?licht(T.b,o):Math.abs(o.s+1)<.6?F.d:ton(F,o.sch,o.li)}if(o.k==='sh'&&!o.knoechel&&Math.abs(o.u-o.L*.6)<1.1)return licht(T.e,o);return kette(T.k,x,o.u,o)},
 schulter(T,o){const F=o.side==='l'?T.w:T.r;return o.z<4?ton(F,o.sch,o.li):o.z===4?T.b.g:kette(T.k,Math.floor(o.x-o.mx+30),o.z,o)},
 ab:{knie:BUCKEL('','',3.2,1.4),schulter:LAPPEN([[0,-3],[4,-3],[7,0],[7.6,3],[1,3]],(T,u,v,X,o)=>{const F=o.side==='l'?T.w:T.r;return v>=2?T.b.g:v<-1?F.l:F.g})}})}

// ══════ Anschluss an maler.js ══════
const K={satz,oval,ton,dunkel,misch,mod,licht,flach,reihe,wulst,schuppe,kette,schiene,naht,rand,oben,riemen,nurRiemen,muschel,LAPPEN,KNIE,BUCKEL,SCHEIBE,KREIS,SCHNALLE},KAPUTT=new Set();
M.figurArsenal={K,
 // Kennt der neue Körper diesen Satz? Neue Sätze bringen ihr Muster selbst mit (koerper). Ein Fehler darin schaltet nur diesen Satz auf den alten Körper zurück
 hat(nr){if(S[nr])return true;if(KAPUTT.has(nr))return false;const e=self.AT3ARSENALBILD?.eintrag?.(nr);if(!e)return false;KAPUTT.add(nr);if(typeof e.koerper!=='function')return false;try{const E=e.koerper(K);if(!E.farben||!['brust','glied','schulter'].every(n=>typeof E[n]==='function'))throw Error('farben, brust, glied oder schulter fehlt');neu(nr,E);KAPUTT.delete(nr);return true}catch(f){console.warn('PK3b '+nr,f);return false}},
 // Bild des Satzes schon da? Sonst gilt überall das Grundstück, wie bei arsenalruestung.js
 nr(it){return it.modell&&M.modellRuestung?.(it)?it.modell:''},
 // trägt der neue Körper dieses Stück?
 passt(it){const nr=this.nr(it);return!nr||this.hat(nr)},
 teile:(nr,ort)=>!!S[nr]?.ab?.[ort],
 // Abstehende Teile malen: F Figur aus teile.js, m Stoffe, um 0,-50 herum. p: {v −1, 0, 1 Bildseite, side, far, d, hin 0…15 Richtung des Ellbogens}
 ab(F,m,ort,p){const A=S[m.NR.nr].ab[ort],T=RU.toene(m),stueck=(P,fn,far)=>F.anbau(P,fn,far,p.side,1,T),o={far:p.far,side:p.side,d:p.d,stueck};if(ort==='schulter')A(T,{...o,x:0,y:-50,aus:p.v,S:p.v?0:1});
  else{const w=p.hin/8*Math.PI,hin=ort==='knie'?{x:p.v*.99,y:-.12}:{x:Math.cos(w),y:Math.sin(w)};A(T,{...o,p:{x:0,y:-50},hin,quer:{x:-hin.y,y:hin.x},vorn:true})}}};
})();
