'use strict';
// WAS DIE DATEI TUT: SK3a (BAER_FAHRPLAN.md „Skalpieren“, LOEWE_FAHRPLAN.md L4b): bleibendes abgezogenes Gesicht in 1.0. Zustand am Gladiator
// (g.faceFlayed: fresh → healing → scar), Narbe und Verletzungsgeschichte, Veteranenmaske (g.faceMask: iron/silver/gold, nur aufwerten), Zeichnung
// an Arena-Figur, Porträt und Listen über einen Anschluss in arena.js (M.flayFace, ersetzt Gesicht und Bart; Haar davor, Helm und Wunden danach bleiben
// darüber). Schalter: ?skalp3=1 an, ?skalp3=0 aus, ohne Angabe AUS (bis Thomas abnimmt; window.SKALP3=true schaltet ebenfalls an).
// Ist der Schalter aus, wird nichts markiert und nichts gezeichnet; schon markierte Gladiatoren sehen dann wieder heil aus (Spielstand bleibt).
(()=>{
const M=window.MG;if(!M)return;
let q=null;try{q=((typeof location!=='undefined'&&location.search)||'').match(/[?&]skalp3=([01])/)?.[1]||null;}catch{}
const SK={on:q==='1'||q!=='0'&&!!window.SKALP3,
 // Empfehlung SK1 (Vorschlag): guter Veteran = mindestens 10 Kämpfe und mehr Siege als Niederlagen; Maske nach Ruhm
 VET:{fights:10},MASK:[['gold',600],['silver',350],['iron',150]],
 // Kopf gilt als verheilt (Narbengesicht), wenn er so weit ist; vorher „im Heilen“
 HEALED:{hp:80}};
const S=()=>M.s;
const inBattle=g=>!!S()?.battle?.actors?.some?.(a=>a.g===g||a.g?.id===g.id);
function headHealed(g){const p=g.body?.head;if(!p)return true;return p.hp>=SK.HEALED.hp&&!(p.bleed>0)&&!p.fracture&&!(p.wounds?.length);}
// Zustand fortschreiben (leicht, ohne Zufall): fresh nur im laufenden Kampf, danach healing, verheilt → scar; Maske nur bei scar
function update(g){const F=g?.faceFlayed;if(!F)return null;
 if(F.s==='fresh'&&!inBattle(g))F.s='healing';
 if(F.s==='healing'&&!inBattle(g)&&headHealed(g)){F.s='scar';F.healed=S()?.day??0;}
 if(F.s==='scar'&&!g.enemy&&(g.fights||0)>=SK.VET.fights&&(g.wins||0)>(g.fights||0)-(g.wins||0)){const fame=g.fame||0,rank={iron:1,silver:2,gold:3};
  for(const [m,min] of SK.MASK)if(fame>=min){if((rank[m]||0)>(rank[g.faceMask]||0))g.faceMask=m;break;}}
 return F.s;}
// Gesicht abziehen (aus dem Kampf: Löwe, später Hunde ☠5). Höchstens einmal, für immer.
function mark(g,by,kind){if(!SK.on||!g||g.faceFlayed||g.body?.head?.missing)return false;g.faceFlayed={s:'fresh',day:S()?.day??0,by:by||'',kind:kind||''};
 try{M.addScar?.(g,'head','Gesicht abgezogen');}catch{}try{if(g.history)g.history.unshift({day:S()?.day??0,text:'Kopf: Gesicht abgezogen'+(by?' ('+by+')':'')});}catch{}return true;}
// Anzeige: welcher Zustand ist zu sehen (Maske nicht an Leichen: die fällt ab)
function look(g){if(!SK.on||!g?.faceFlayed)return null;let s=g._skalpView||update(g);/* _skalpView: nur Prüfbilder (tools/sk3a-bilder.cjs) */if(MET[s]&&g.dead)s='scar';if(s==='scar'&&g.faceMask&&!g.dead&&!g._skalpView)return g.faceMask;return s;}
// ---------- Zeichnung in Kopfkoordinaten von arena.js (wie drawFace: Gesicht x−5…x+8, y−5…y+10; Ohr bei x−6…x−4 bleibt Haut) ----------
const H=(x,y,s)=>{let n=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return n-Math.floor(n);};
const seedOf=g=>{const t=String(g.id??g.name??'');let h=7;for(let i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))%9973;return h;};
const hx=s=>{const n=parseInt(s.slice(1,7),16);return [n>>16&255,n>>8&255,n&255];},mix=(a,b,k)=>{const A=hx(a),B=hx(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('');};
const RAW={base:'#9b2a21',lite:'#c4564a',dark:'#6b140f',wet:'#e07a6a',sock:'#4e0c08',fat:'#dcc08e',gum:'#b8443a',tooth:'#efe6d0',gap:'#3a0a06',blood:'#8a1a12',blood2:'#b3261a'};
const MET={iron:{b:'#5e6167',l:'#8f9298',d:'#34373c',r:'#b0b4b9',x:'#6b4128'},silver:{b:'#b9bdc4',l:'#eceef2',d:'#767b83',r:'#ffffff',x:'#9aa0a8'},gold:{b:'#c99a32',l:'#f2d36e',d:'#7c5c16',r:'#fff2b0',x:'#9e7420'}};
// Gesichtsfläche (wie drawFace sie mit Haut füllt)
function inFace(i,j){return (i>=-5&&i<=5&&j>=-3&&j<=9)||(i>=-4&&i<=3&&j>=-5&&j<=-4)||(i>=6&&i<=8&&j>=2&&j<=6);}
function edgeOf(i,j){return !inFace(i-1,j)||!inFace(i+1,j)||!inFace(i,j-1)||!inFace(i,j+1);}
function draw(rect,h,a,skin){const g=a.g,st=look(g);if(!st)return false;const x=Math.round(h.x),y=Math.round(h.y),sd=seedOf(g),shade=g.appearance?.shade||skin,
 F=M.faceTraits?.(g)||M.faceTraits?.neutral||{},gap=F.gap>0?F.gap:0,eyes=[-4-gap,3+gap],met=MET[st];
 // 1) Fläche: erst Grundfarbe in drei großen Stücken (wie drawFace), dann Flecken zeilenweise als Läufe gleicher Farbe (keine Nähte beim Vergrößern)
 const base=st==='fresh'?RAW.base:st==='healing'?'#8e3428':st==='scar'?mix(skin,'#d9928a',.5):met.b;rect(x-5,y-3,11,13,base);rect(x-4,y-5,8,2,base);rect(x+6,y+2,3,5,base);
 for(let j=-5;j<=9;j++){let run=null,rx=0,rn=0;const flush=()=>{if(run&&run!==base)rect(x+rx,y+j,rn,1,run);};
  for(let i=-5;i<=9;i++){let c=null;if(i<=8&&inFace(i,j)){const n=H(i,j,sd),n2=H(i+31,j+17,sd),e=edgeOf(i,j);
   if(st==='fresh'){c=n<.3?RAW.dark:n>.68?RAW.lite:RAW.base;if(n2>.9)c=RAW.wet;if(e&&n2>.4)c=j<=-4?RAW.fat:mix(skin,RAW.fat,.4);}// Rand: zerrissene Haut, an der Stirn Fett
   else if(st==='healing'){c=n<.34?'#4a1a12':n>.7?'#b85a4a':'#8e3428';if(n2>.88)c='#d4b56a';if(e)c=mix(skin,'#e0a090',.5);}// Wundbelag, vom Rand neue Haut
   else if(st==='scar'){c=base;if(n<.26)c=mix(skin,'#9a5650',.45);else if(n>.78)c=mix(skin,'#f2cfc4',.4);if(n2>.86&&!e)c=mix(skin,'#f6d8cc',.6);if(e&&n2>.5)c=mix(c,skin,.5);}// wulstige, fleckige Narbenhaut
   else{c=met.b;if(i<=-3||j<=-4)c=met.l;if(i>=8||j>=9)c=met.d;if(e)c=met.d;if(st==='iron'&&n2<.12&&!e)c=met.x;}}
   if(c===run){rn++;continue;}flush();run=c;rx=i;rn=1;}flush();}
 // 2) Augen: lidlos (Augapfel frei, dunkle Höhle drumherum); Maske: dunkles Augenloch, darin ein Schimmer des Augapfels
 for(const ex of eyes){if(met){rect(x+ex,y+2,3,3,'#0e0806');rect(x+ex+1,y+3,1,1,'#bdb5a6');continue;}
  const sock=st==='scar'?mix(skin,'#a04c46',.65):st==='healing'?'#4a140e':RAW.sock;
  rect(x+ex,y+1,3,1,sock);rect(x+ex,y+5,3,1,sock);rect(x+ex,y+2,3,3,st==='scar'?'#e4dccd':'#ece4d6');rect(x+ex+1,y+3,1,2,'#1d1410');rect(x+ex+(ex<0?2:0),y+3,1,1,F.iris||'#4c5a4e');}
 // 3) Nase: keine, nur die Löcher; Maske: Nasengrat
 if(met){rect(x+1,y-2,1,8,met.l);rect(x+2,y-2,1,8,met.d);}else{const nc=st==='scar'?'#3a1210':RAW.gap;rect(x+1,y+5,1,1,nc);rect(x+3,y+5,1,1,nc);}
 // 4) Mund: ohne Lippen liegen die Zähne frei (oben und unten, dazwischen der Rachen); Maske: Schlitz
 if(met){rect(x-2,y+8,6,1,'#120806');}
 else{const tc=st==='scar'?'#e2d6bc':RAW.tooth;if(st==='fresh')rect(x-3,y+7,8,1,RAW.gum);for(let i=-2;i<=3;i++){rect(x+i,y+8,1,1,(i&1)?tc:mix(tc,'#3a0a06',.35));rect(x+i,y+9,1,1,(i&1)?RAW.gap:tc);}}
 // 5) Maske: Nieten, Zierde, Riemen zum Ohr; frisch: Blut läuft über Kinn und Hals
 if(met){rect(x-4,y-1,1,1,met.r);rect(x+4,y-1,1,1,met.r);rect(x-4,y+7,1,1,met.r);rect(x+4,y+7,1,1,met.r);if(st==='gold')for(let i=-3;i<=3;i+=2)rect(x+i,y-4,1,1,met.r);if(st==='silver')rect(x-3,y-3,3,1,met.r);rect(x-7,y+1,2,1,'#3a2618');}
 else if(st==='fresh'||st==='healing'){const fr=st==='fresh';for(let i=-3;i<=4;i++){const n=H(i,40,sd);if(n<(fr?.45:.8))continue;const len=fr?2+Math.floor(H(i,41,sd)*4):1+Math.floor(H(i,41,sd)*2);for(let k=0;k<len;k++)rect(x+i,y+10+k,1,1,fr?(k>len*.6?RAW.blood:RAW.blood2):'#5a1c14');}}
 return true;}
M.flayFace=(rect,h,a,skin)=>{if(!SK.on||!a?.g?.faceFlayed)return false;try{return draw(rect,h,a,skin);}catch(e){return false;}};
SK.update=update;SK.mark=mark;SK.look=look;SK.draw=draw;M.skalp=SK;window.SKALP=SK;
})();
