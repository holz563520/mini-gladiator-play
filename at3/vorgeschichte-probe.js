'use strict';
// WAS DIE DATEI TUT: Zwei Proben zur Vorgeschichte (INTRO_FAHRPLAN.md, VB5-1), Muster für die Sequenzen 02 bis 10. „probe“: zehn Sekunden Kreisfahrt, der gewählte Lanista in voller legendärer Rüstung mit wehendem Mantel der Unendlichkeit, die Kamera
// fährt einmal ganz um ihn herum. „bewegung“ (nur mit ?seq=bewegung): Gehen, Laufen, Bremsen, Hiebe nach Können, Treffer, Taumeln, Sturz und Aufstehen am Stück, zum Prüfen der Füße und Übergänge. Fällt weg, sobald die erste echte Sequenz da ist (DA in vorgeschichte.js).
(()=>{
const VG=window.VG,{cl,sm,mix,rampe,hsh,mk,F,R,rnd,TAU,bahn,G,B}=VG,M=window.MG;
// ---------- Kreisfahrt ----------
let D,P,AR,HELD,TUCH,HF,DINGE,STAUB,bild=0;
const SONNE=.42,HOEHE=.4,LICHT=[Math.sin(SONNE)*Math.cos(HOEHE),Math.sin(HOEHE),Math.cos(SONNE)*Math.cos(HOEHE)];// Sonne steht vor ihm: von vorn liegt er im Licht, von hinten ist er Schattenriss
const L={licht:LICHT,grund:[.4,.36,.43],sonneLicht:[.7,.6,.43],saum:[255,206,120]};
// Kamera: unten an den Stiefeln los, steigt im Vorbeifahren, hinter ihm weit und tief gegen die Sonne, zuletzt nah ans Gesicht. Eine volle Runde in 9,2 s
const KAM=bahn([[0,{w:-.5,h:9,d:118,z:44,m:.5}],[1.5,{w:.18,h:20,d:142,z:50,m:.51}],[3.2,{w:1.55,h:52,d:176,z:52,m:.51}],[5.1,{w:3.1,h:24,d:206,z:60,m:.55}],[6.9,{w:4.55,h:34,d:172,z:58,m:.53}],[8.5,{w:5.6,h:58,d:126,z:64,m:.5}],[10,{w:TAU-.1,h:68,d:108,z:80,m:.47}]]);
function speer(id,fahne){const c=mk(70,190),g=c.getContext('2d');F(g,33,10,4,180,'#5a3b22');F(g,33,10,1,180,'#8a6440');for(let i=0;i<14;i++)F(g,35-i*.35-.5,Math.round(-2+i)+2,Math.max(1,i*.7),1,'#aeb7ad');if(fahne){F(g,14,24,42,4,'#4a3321');for(let y=0;y<62;y++){const b=y>50?(62-y)*1.6:19;F(g,Math.round(35-b),28+y,Math.round(b*2),1,y<3||y%30>27?'#d6b45a':'#8f2a24');}F(g,31,46,8,14,'#d6b45a');F(g,27,50,16,5,'#d6b45a');}return c;}
function waffe(id,b,h,w,k){const c=mk(b,h),g=c.getContext('2d');g.translate(b/2,h*.52);g.rotate(w);g.scale(k,k);M.weaponArt.draw(g,M.makeItem('weapon',id,3),{blood:.6});return c;}
VG.sequenz({id:'probe',lied:32,laden:['vorgeschichte-dreh.js','../sturz-fx.js','../gangarten.js','../koennen-stufen.js','vorgeschichte-bewegung.js'],klang:['crowd','cheer1','ooh2','swingHeavy','tr_klinge','step'],saetze:['You kept getting up. It was not talent. It was a habit.'],
 async bauen(){D=window.VGDREH;P=D.Puffer();AR=D.arena({sonne:SONNE,voll:.93});await VG.luft();const g={...VG.held.alt,appearance:{...VG.held.alt.appearance}};VG.ruesten(g,6,{waffe:'gladius'});HF=VGBEW.neu(g,{stufe:10,kampf:true});HELD=D.koerper(g,HF.a);HF.schritt(1/60);HELD.fassen();await VG.luft();
  TUCH=D.mantel(50);for(let i=0;i<150;i++)TUCH.schritt(1/60,[40,40,-260]);AR.schatten=D.Schatten();HELD.schatten(AR.schatten.fest,LICHT);
  DINGE=[[.55,96,0],[.92,112,1],[2.2,122,0],[2.62,138,1],[3.75,140,0],[4.2,118,1],[4.9,100,0]].map(([w,r,f])=>D.ding(speer(0,f),{x:Math.sin(w)*r,z:Math.cos(w)*r,m:f?.62:.5}));
  for(const [id,x,z,w] of [['gladius',70,-58,1.35],['axe',-96,-22,-1.75],['trident',-52,-84,1.8]])DINGE.push(D.ding(waffe(id,90,90,w,1),{x,z,m:.72,y:-14}));
  STAUB=[];for(let i=0;i<70;i++)STAUB.push({w:hsh(i)*TAU,r:20+hsh(i*3)*170,y:hsh(i*7)*120,v:.5+hsh(i*5),f:i%5===0});},
 szenen:[{id:'kreis',len:10,
  an(){VG.raumLaut('menge',.8,.1);VG.raumLaut('wind',.5,.2);VG.spiel('crowd',1);VG.spiel('cheer1',.9,.1);B.blitz=.9;bild=0;tF=-1;},
  schritt(t,dt){const b=.5+.5*Math.sin(t*.9);TUCH.schritt(dt,[mix(-60,130,b),mix(20,120,b),mix(-330,-190,b)]);HF.schritt(dt);
   VG.einmal('satz',t,1.5,()=>VG.sag('You kept getting up. It was not talent. It was a habit.',5));
   /* Treffer genau auf dem Schlag bei 35,31 s im Lied */VG.einmal('hieb',t,2.51,()=>HF.schlag({art:'slash',ausholen:.55,schwung:.45,treffer(){VG.spiel('swingHeavy',.8);VG.spiel('tr_klinge',.35,.05);}}));
   VG.einmal('hoch',t,7.38,()=>{HF.haltung({m:{x:19,y:-74},o:{x:-15,y:-27},a:-1.5});VG.spiel('crowd',1);VG.spiel('cheer1',1,.15);VG.raumLaut('menge',1.3,.2);B.wackel=.8;});
   for(const s of STAUB){s.w+=dt*.1*s.v;s.y+=dt*(s.f?16:4)*s.v;if(s.y>130)s.y=0;}},
  malen(t){const k=KAM(VG.RUHIG?1.5:t),h=VG.hoch(),pw=h?180:Math.round(180*B.W/B.H),ph=h?Math.round(180*B.H/B.W):180,s=B.wackel;P.groesse(pw,ph);P.kamera({winkel:k.w,hoehe:Math.max(4,k.h+(s?rnd(-1,1)*s:0)),abstand:k.d*(h?1:.94),ziel:k.z,brenn:h?.93:.98,mitte:k.m,seit:s?rnd(-1,1)*s*.004:0});
   // Während er sich rührt, wird er laufend neu abgenommen, sonst nur das Atmen gerechnet
   const f=HF.F,rege=HF.a.wind>0||HF.a.swing>0||f.k>.002;if(rege){if(t-tF>=1/25){HELD.fassen(k.w);tF=t;}}else if(bild<2||K1!==rege||f.lage!==lF)HELD.fassen();K1=rege;lF=f.lage;bild++;
   AR.schatten.jetzt.fill(0);TUCH.schatten(AR.schatten.jetzt,LICHT);
   D.arenaMalen(P,AR,{licht:LICHT,t,jubel:t<1.6||t>7.5?.75:.3});for(const q of DINGE)D.dingMalen(P,q,L);HELD.malen(P,{...L,atem:Math.sin(t*2.3)});TUCH.malen(P,L);
   for(const q of STAUB)D.punkt(P,Math.sin(q.w)*q.r,q.y,Math.cos(q.w)*q.r,q.f?.7:.55,q.f?0xff6ab4ff:0xff9cc8e6,q.f?.9:.5);
   VG.flach();P.fertig(G,0,0,B.W,B.H);
   // Sonne blendet, wenn sie im Bild steht
   const o=P.ort(Math.sin(SONNE)*430,305,Math.cos(SONNE)*430,[0,0,0]);if(o[2]>0){const x=o[0]/P.w*B.W,y=o[1]/P.h*B.H,a=cl(1-Math.abs(x/B.W-.5)*1.5);if(a>0){const r=Math.max(B.W,B.H)*.6,q=G.createRadialGradient(x,y,2,x,y,r);q.addColorStop(0,'#ffcf86');q.addColorStop(.25,'#8a4a20');q.addColorStop(1,'#000');G.globalCompositeOperation='screen';G.globalAlpha=.55*a;G.fillStyle=q;G.fillRect(0,0,B.W,B.H);VG.flach();}}
   VG.rand(.62);},ab:.35}]});let K1=false,tF=-1,lF='';

// ---------- Bewegungsprobe ----------
let A1,A2,grund;const Y=0;
VG.sequenz({id:'bewegung',laden:['../sturz-fx.js','../gangarten.js','../koennen-stufen.js','vorgeschichte-bewegung.js'],klang:['swingHeavy','hitBlunt','fall','step'],
 bauen(){const g={...VG.held.alt,appearance:{...VG.held.alt.appearance}};VG.ruesten(g,6,{waffe:'gladius',mantel:50});A1=VGBEW.neu(g,{stufe:10,x:-190,y:Y,kampf:true});const j={...VG.held.jung,appearance:{...VG.held.jung.appearance}};VG.ruesten(j,1,{waffe:'gladius',ohne:['chestplate','leftarm','rightarm','leftshoulder','rightshoulder','leftleg'],art:'leather'});A2=VGBEW.neu(j,{stufe:1,x:95,y:Y-6,blick:-1,saat:9,team:1,kampf:true});
  grund=mk(900,360);const q=grund.getContext('2d');F(q,0,0,900,360,'#b58a55');F(q,0,0,900,190,'#6a5138');for(let y=0;y<12;y++)for(let x=-(y&1)*16;x<900;x+=32)F(q,x+1,y*16,30,14,hsh(x+y*71)<.4?'#5e4731':'#715841');for(let x=0;x<900;x+=20)F(q,x,190,2,170,'#a67c49');VGBEW_P={A1,A2};},
 szenen:[{id:'lauf',len:13,an(){A1.gehe(-60,'walk',{fertig(){A1.gehe(30,'jog');}});},schritt(t,dt){A1.schritt(dt);A2.schritt(dt);
   VG.einmal('h1',t,4.2,()=>A1.schlag({treffer(){VG.spiel('hitBlunt',.8);A2.getroffen({taumeln:.8,stoss:40});}}));VG.einmal('h2',t,5.5,()=>A1.schlag({art:'overhead',richtung:1,treffer(){VG.spiel('hitBlunt',1);A2.sturz({seite:-1,liegen:.8});VG.spiel('fall',.8,.5);}}));
   VG.einmal('z',t,6.4,()=>A1.gehe(-20,'back'));VG.einmal('g',t,9.7,()=>A2.schlag({ausholen:.6,schwung:.4}));VG.einmal('l',t,10.8,()=>A1.gehe(-230,'sprint'));VG.einmal('k',t,11.2,()=>A2.knie(1));},
  malen(){VG.kamera({x:0,y:-38,b:300,h:170});VG.flach();F(G,0,0,B.W,B.H,'#1c120d');VG.welt();G.drawImage(grund,-450,-200);A2.malen(G);A1.malen(G);VG.licht('gold');}}]});let VGBEW_P=null;window.VGPROBE={paar:()=>VGBEW_P,kam:t=>KAM(t),figur:()=>HF,held:()=>HELD,tuch:()=>TUCH};
})();
