'use strict';
// WAS DIE DATEI TUT: KATZENKOPF UND PRANKE FÜR DIE NAHAUFNAHMEN je Sorte (window.KATZE_NAH; Katzen KA5a, 29.11.2026; Wunsch Thomas 28.11.2026:
// „jede Katze bekommt für die Nahaufnahmen einen eigenen Kopf und eine eigene Pranke, Punkt für Punkt gemalt wie beim Bären“). Gehört zu dist/katze-shots.js,
// nur im Katzen-Kampf-Editor geladen. Vorbild: dist/baer-nahkopf.js (Aufbau, Ebenen, Vormalen), Pranke wie pawSprite in dist/tier-shots.js.
// · KATZE_NAH.look(katze): Aussehen der Sorte (Tabelle für alle 42 Sorten, wie BAER_NAH.look): Fellfarben, Kopfform (Schnauze, Schädel, Ohren, Pinsel,
//   Mähne, Backenbart, Säbel), Muster (Streifen, Rosetten, Jaguar-Rosetten mit Punkt, Wolkenflecken, Vollflecken, Tränenstreifen, Schwärzling mit
//   durchscheinendem Muster) und Krallen (Länge, Biegung, Farbe; beim Gepard stumpf). Hat eine Sorte in dist/katze.js schon eigene Fellfarben
//   (KATZE.COATS[id]), gelten deren Farben.
// · Kopf von der Seite, Punkt für Punkt: Fell in Strähnen nach der Wuchsrichtung, ausgefranster Rand, Licht von oben vorn, Nasenleder, Auge mit Glanz,
//   Schnurrhaarkissen mit Punkten und Schnurrhaaren, Lefzen, Zahnfleisch, Zähne, Säbel; Unterkiefer dreht um das Gelenk. Kopfrahmen wie KATZE.HEADS:
//   Schädelmitte 0,0, Schnauze nach +x, oben −y. Zwischen den Zähnen ist es durchsichtig (keine Mundhöhle): im Maul sieht man Opfer oder Hintergrund.
// · Drei Ebenen je Größe: hinten (Mähne, fernes Ohr), Unterkiefer (eigener Rahmen, wird nur gedreht), Oberkopf; Lippenstufe 0…4, Blutstufe 0…0,4.
//   Einmal gemalt und gemerkt, in Leerlaufpausen vorgemalt (prewarm), danach nur drawImage.
// · KATZE_NAH.paw(look,kg,pxcm,bloody,seed): Vorderpranke als Bild in Bildpunkten je cm (Krallen nach +x, tip = Spitze der mittleren Kralle).
// · KATZE_NAH.furAt(look,X,Y,s): Muster an einer Stelle (für Körper und Pranke).
// · KA5c: bewegte, bedrohliche Augen (eyeAt, eyeLayer): fixieren, Blicksprünge, enge Pupillen und schmale Lider vor dem Zuschlagen, Stirnfurchen, selten Blinzeln.
// · KA16b: abgebrochene Säbel: f.brk in drawHead/head (1 = der nahe Säbel ist ein Stumpf und der ferne steht dahinter, 2 = beide), sabrePt (Punkt auf dem
//   Säbel im Kopfrahmen), shard (das abgebrochene Stück als Bild), STUMP (so viel vom Säbel bleibt stehen). Ohne brk Bild für Bild wie vorher.
// Notausschalter: ?katzeNahKopf=0 (Kopf aus dem Katzen-Zeichner, Pranke wie beim Bären).
// Notausschalter Augen: ?katzeAugen=0 (altes starres Auge).
(()=>{
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixA=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),hex=c=>'#'+c.map(v=>cl(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');
const OFF=/[?&]katzeNahKopf=0/.test(location.search);

// ---------------------------------------------------------------- Aussehen je Bauart und Sorte
// Farben: base Fell, light Bauch/Innenseiten, shade Schatten, dark Tiefe, muzzle weiße Teile (Kinn, Lippen, Schnurrhaarkissen, unter dem Auge), nose Nasenleder,
// mane/maneDark Mähne innen/außen, eye Iris, patC Musterfarbe, claw Krallen
// Form: sn Schnauze (1 = Löwe), crW/crH Schädel, ear Ohrgröße, earPt Ohr spitz (0 rund … 1 spitz), tuftE Pinsel am Ohr, ruff Mähne, cheekR Backenbart,
// shag Felllänge, sabre Säbelzähne (0 … 2), slit Schlitzpupille (Kleinkatzen), eyeS Augengröße, earSpot weißer Fleck hinten am Ohr
// Muster: pat none|stripe|rosette|jaguar|spot|cloud|ocelot|king, patS Größe, patW Breite (Streifen), patA Stärke (schwach bei Mischlingen und Urzeit), tear Tränenstreifen,
// melan Schwärzling (Muster scheint nur dunkel durch), muzMark dunkler Fleck an der Schnurrhaarwurzel (Puma, Karakal)
// Krallen: cl Länge in cm bei 190 kg, curl Biegung, blunt stumpf (Gepard)
const C4=(base,light,shade,dark)=>({base,light,shade,dark});
const BAU={
 A:{...C4('#b8975f','#dcc79c','#927548','#5c4529'),muzzle:'#efe6d2',nose:'#b67766',mane:'#8a6a3c',maneDark:'#3a2a1b',eye:'#c9962e',patC:'#3a2a1b',claw:'#e9e0c9',
  sn:1,crW:1.04,crH:1,ear:.9,earPt:0,tuftE:0,ruff:1,cheekR:0,shag:.5,sabre:0,eyeS:1,pat:'none',muzMark:.6,cl:3.8,curl:.75},
 B:{...C4('#c8752e','#f1e6d2','#9e5520','#5a2c10'),muzzle:'#f4ece0',nose:'#c98c7e',mane:'#f1e6d2',maneDark:'#c8752e',eye:'#d8b234',patC:'#1b120c',claw:'#ece4d0',
  sn:.9,crW:1.06,crH:1,ear:.85,earPt:0,tuftE:0,ruff:0,cheekR:1,shag:.55,sabre:0,eyeS:1,earSpot:1,pat:'stripe',patS:1,patW:1,cl:4.2,curl:.75},
 C:{...C4('#c99a52','#efe3c8','#a07534','#5e421f'),muzzle:'#f2ead8',nose:'#c88a80',mane:'#efe3c8',maneDark:'#c99a52',eye:'#c7b13a',patC:'#1e1610',claw:'#ece4d0',
  sn:.8,crW:.96,crH:1,ear:.82,earPt:.05,tuftE:0,ruff:0,cheekR:.25,shag:.4,sabre:0,eyeS:1.05,earSpot:1,pat:'rosette',patS:1,cl:3.2,curl:.8},
 D:{...C4('#c8913e','#efe2c4','#a06d27','#5c3d18'),muzzle:'#f2e9d6',nose:'#c08478',mane:'#efe2c4',maneDark:'#c8913e',eye:'#c9a43a',patC:'#18120d',claw:'#ece4d0',
  sn:.85,crW:1.14,crH:1.04,ear:.78,earPt:0,tuftE:0,ruff:0,cheekR:.2,shag:.4,sabre:0,eyeS:.95,earSpot:1,pat:'jaguar',patS:1.1,cl:3.6,curl:.8},
 E:{...C4('#a89a78','#ddd5bf','#7d6f52','#4a3f2c'),muzzle:'#efe9da',nose:'#b88482',mane:'#ddd5bf',maneDark:'#a89a78',eye:'#c8b860',patC:'#2a2418',claw:'#ece4d0',
  sn:.9,crW:.9,crH:.96,ear:.8,earPt:.05,tuftE:0,ruff:0,cheekR:.2,shag:.6,sabre:.45,eyeS:1,earSpot:1,pat:'cloud',patS:1.2,cl:2.8,curl:.85},
 F:{...C4('#b98e5e','#e7d9c2','#93683f','#5a3e24'),muzzle:'#f1e9dc',nose:'#c08070',mane:'#e7d9c2',maneDark:'#b98e5e',eye:'#c9a644',patC:'#3a2a20',claw:'#ece4d0',
  sn:.78,crW:.94,crH:.98,ear:.85,earPt:.15,tuftE:0,ruff:0,cheekR:0,shag:.35,sabre:0,eyeS:1.05,pat:'none',muzMark:1,cl:3,curl:.8},
 G:{...C4('#d6a85c','#f3e7c8','#b0823c','#6a4c22'),muzzle:'#f4ecda',nose:'#1c1612',mane:'#f3e7c8',maneDark:'#d6a85c',eye:'#c8932e',patC:'#16110c',claw:'#5a5048',
  sn:.66,crW:.88,crH:.95,ear:.8,earPt:.1,tuftE:0,ruff:0,cheekR:0,shag:.35,sabre:0,eyeS:1.1,pat:'spot',patS:.85,tear:1,cl:1.8,curl:.25,blunt:1},
 H:{...C4('#b59672','#e8dcc6','#8d7050','#544230'),muzzle:'#f2ece0',nose:'#c28a82',mane:'#e8dcc6',maneDark:'#b59672',eye:'#c9a84a',patC:'#2e2218',claw:'#ece4d0',
  sn:.62,crW:.9,crH:1,ear:1,earPt:.55,tuftE:.6,ruff:0,cheekR:.9,shag:.6,sabre:0,eyeS:1.2,slit:1,pat:'spot',patS:.75,patA:.6,cl:1.9,curl:.85},
 I:{...C4('#b8945e','#e2d2b2','#906f40','#56411f'),muzzle:'#efe4cc',nose:'#9c6a5c',mane:'#e2d2b2',maneDark:'#b8945e',eye:'#c79a34',patC:'#4a3620',claw:'#e6dcc2',
  sn:.8,crW:1.1,crH:1.02,ear:.72,earPt:0,tuftE:0,ruff:0,cheekR:.3,shag:.45,sabre:1.5,eyeS:.95,pat:'spot',patS:1.3,patA:.3,cl:4.4,curl:.7},
 J:{...C4('#c4a676','#e6dbc2','#9c7f52','#5e4a2c'),muzzle:'#efe7d4',nose:'#b07868',mane:'#a88a5c',maneDark:'#5e4a2c',eye:'#c9962e',patC:'#4a3820',claw:'#e9e0c9',
  sn:1,crW:1.08,crH:1.02,ear:.85,earPt:0,tuftE:0,ruff:.1,cheekR:.2,shag:.55,sabre:0,eyeS:.95,pat:'none',muzMark:.5,cl:4.2,curl:.75},
 K:{...C4('#c98a48','#f0e2c6','#a0672c','#5e3a18'),muzzle:'#f3eadb',nose:'#c08676',mane:'#b8844a',maneDark:'#6a4422',eye:'#cfa43a',patC:'#4a2a16',claw:'#ece4d0',
  sn:.95,crW:1.08,crH:1.02,ear:.85,earPt:0,tuftE:0,ruff:.4,cheekR:.5,shag:.5,sabre:0,eyeS:1,earSpot:1,pat:'stripe',patS:1.1,patW:.8,patA:.55,cl:4.2,curl:.75}};
const SORT={
 asiatic:{ruff:.6,cheekR:.2},tsavo:{ruff:.12,base:'#bd9b66',muzMark:.8},masai:{ruff:.9,mane:'#9c7a46',maneDark:'#4a3520'},
 whitelion:{...C4('#e6dcc4','#f5efe2','#c9bc9e','#9a8b6c'),muzzle:'#f7f3ea',nose:'#d79e94',mane:'#ebe2ca',maneDark:'#c4b592',eye:'#9fb2a2',ruff:.95,muzMark:.2},
 barbary:{ruff:1.35,crW:1.1,mane:'#8c6b3d',maneDark:'#33261a'},cape:{ruff:1.3,mane:'#4a3826',maneDark:'#161210',crW:1.08},
 bali:{...C4('#b5602a','#ecdcc6','#8e4618','#4e240c'),patS:.8,patW:1.15,sn:.86},sumatran:{...C4('#ba642a','#efe2cf','#924a1a','#50260e'),patS:.82,patW:1.2,cheekR:1.35},
 javan:{...C4('#b8642c','#ece0cc','#904a1c','#4e260e'),patS:.72,patW:.8,sn:.88},southchina:{...C4('#c66d2c','#f0e3cf','#9c5020','#56290e'),patS:1.15,patW:1.25},
 indochinese:{...C4('#c06a2e','#efe2ce','#985020','#552a10'),patS:.9},caspian:{...C4('#c88a48','#eee2cc','#a0682e','#5e3a18'),patC:'#3e2614',patW:.75,cheekR:1.25,shag:.75},
 bengal:{},siberian:{...C4('#cf8d4e','#f3e9d8','#a86c34','#62401e'),patC:'#2a1a10',patS:1.15,patW:.85,cheekR:1.45,shag:.85,crW:1.1},
 amur:{...C4('#d9b27a','#f3e9d6','#b08a52','#6e5230'),patS:1.25,shag:.75,eye:'#b9b048'},leopard:{},
 blackpanther:{...C4('#26211d','#36302b','#181412','#0a0908'),muzzle:'#3a332e',nose:'#221a16',patC:'#090706',melan:1,eye:'#cfc43c',claw:'#cfc6b2'},
 persian:{...C4('#cdb08a','#f0e6d4','#a68c66','#6a583e'),patS:1.3,shag:.6},
 jaguar:{},pantanal:{crW:1.2,crH:1.06,patS:1.2},
 clouded:{},snow:{...C4('#cfcabd','#efece4','#a6a090','#6e685c'),muzzle:'#f4f2eb',nose:'#b78a8a',patC:'#3a3631',pat:'rosette',patS:1.5,shag:1.4,eye:'#aab88c',sn:.72,crW:1,sabre:0},
 floridapuma:{...C4('#a8794a','#e0cfb4','#845a33','#4e341c')},patagonian:{...C4('#b39674','#e8dcc8','#8d7452','#584530'),crW:.98},
 cheetah:{},kingcheetah:{pat:'king',patS:1},
 bobcat:{...C4('#a98458','#e6dac4','#84643e','#4e3a22'),tuftE:.35,patA:.5,ear:.9,earPt:.5},serval:{...C4('#d4a85a','#f2e8d0','#ac8236','#664a1c'),ear:1.55,earPt:.3,tuftE:0,cheekR:0,crW:.82,sn:.7,patS:.9,patA:1},
 ocelot:{...C4('#c9a066','#f1e6d0','#a27a40','#604624'),pat:'ocelot',patA:1,tuftE:0,earPt:.15,ear:.85,cheekR:.2,earSpot:1},
 caracal:{...C4('#b07c4c','#eadfcc','#8a5a32','#52341c'),pat:'none',tuftE:1.15,earPt:.85,ear:1.35,cheekR:0,muzMark:1,shag:.35},lynx:{tuftE:.95,cheekR:1.35,shag:1,earPt:.7},
 megantereon:{sabre:1.15,sn:.82,crW:1.02,patA:.25},dinofelis:{...C4('#c49a5a','#e9dcc0','#9c7438','#5c4320'),sabre:.5,pat:'rosette',patA:.45},
 homotherium:{...C4('#c7a978','#ebe0c8','#a08458','#625034'),sabre:.85,sn:.9,ear:.7,pat:'none'},smilodon:{sabre:1.6,crW:1.12,cl:4.6},populator:{...C4('#a98450','#dccaa6','#83623a','#4e3a1f'),sabre:1.85,crW:1.18,cl:4.8},
 americancheetah:{...C4('#c49a60','#ead9bc','#9c7440','#5e4424'),sn:.66,crW:.9,crH:.96,eyeS:1.05,ruff:0,muzMark:.8,cl:2.6,curl:.5},
 cavelion:{...C4('#c9b28a','#ebe1cc','#a08c66','#62553c'),ruff:.1,pat:'stripe',patA:.22,patS:1.3,patC:'#7a6648'},
 ngandong:{...BAU.B,...C4('#c27030','#efe2ce','#9a5222','#562c10'),crW:1.14,patS:1.15,ruff:0},americanlion:{...C4('#b9935e','#e0cda8','#946f40','#5a4222'),ruff:.25,sn:1.05,crW:1.12},
 tigon:{},liger:{...C4('#c8a064','#efe4cc','#a07c42','#604826'),patA:.28,patS:1.3,ruff:.55,crW:1.12,cheekR:.3}};
const LOOKS=new Map();
function look(cat){const KZ=window.KATZE,id=cat?.breed||'barbary',key=id+'|'+(cat?.appearance?.coat||'');if(LOOKS.has(key))return LOOKS.get(key);
 const Br=KZ?.breed?.(id),ba=Br?.bauart||'A',L={...BAU[ba],...(SORT[id]||{}),id,bauart:ba};L.patA??=1;L.patS??=1;L.patW??=1;
 const own=KZ?.COATS?.[id]&&cat?.appearance?.colors;// Sorte schon gebaut: ihre echten Fellfarben
 if(own){const c=cat.appearance.colors;for(const k of ['base','light','shade','dark','muzzle','mane','maneDark','eye'])if(c[k])L[k]=c[k];if(c.pat)L.patC=c.pat;}// Musterfarbe der Tiger (KA9)
 L.col={base:L.base,light:L.light,shade:L.shade,dark:L.dark,muzzle:L.muzzle,nose:L.nose,mane:L.mane,maneDark:L.maneDark,eye:L.eye,tuft:L.patC};
 L.paw={base:L.base,light:L.light,shade:L.shade,dark:L.dark,claw:L.claw};
 LOOKS.set(key,L);return L;}

// ---------------------------------------------------------------- Muster (Kopf in Kopfeinheiten, Pranke und Körper in cm/2,2)
// liefert 0 (kein Muster), 1 (Muster dunkel), .5 (Mitte der Rosette, etwas dunkler als das Fell)
const seedOf=L=>(L.id.length*31+L.id.charCodeAt(0)*7+L.id.charCodeAt(L.id.length-1)*13)|0;
function furAt(L,X,Y,s,ang=0){const p=L.pat;if(!p||p==='none')return 0;const sd=seedOf(L);s*=L.patS;
 if(p==='stripe'){const ca=Math.cos(ang),sa=Math.sin(ang),u=X*ca+Y*sa,w=-X*sa+Y*ca,ph=u/(1.9*s)*Math.PI*2+2.1*Math.sin(w/(2.6*s)+sd)+.9*Math.sin(u/(3.4*s)+w/(1.7*s)+sd*.3),k=Math.floor(ph/(Math.PI*2)),
   band=(Math.sin(ph)+1)/2,wid=.2*L.patW*(.55+.9*hsh(sd+k*3.1));if(band<1-wid)return 0;if(hsh(sd+k*7.3+Math.floor((w+hsh(k)*5)/(2.2*s)))<.2)return 0;// Streifen brechen ab und gabeln sich
  const fork=hsh(sd+k*1.7+Math.floor(w/(1.4*s))*5.3);return band>1-wid*.45||fork>.5?1:0;}
 const cs=(p==='cloud'?1.9:p==='king'?1.5:1.25)*s,gx=Math.floor(X/cs),gy=Math.floor(Y/cs);let best=1e9,bh=0,bx=0,by=0;
 for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=gx+i,cy=gy+j,h=hsh(sd+cx*17.3+cy*31.7),h2=hsh(sd+cx*5.1+cy*13.9),px=(cx+.5+(h-.5)*.6)*cs,py=(cy+.5+(h2-.5)*.6)*cs;
  const dx=(X-px)*(p==='ocelot'?.62:1),dy=Y-py,d=Math.hypot(dx,dy);if(d<best){best=d;bh=h;bx=dx;by=dy;}}
 const r=best/cs,ga=Math.atan2(by,bx),gap=hsh(sd+bh*91+Math.floor((ga+Math.PI)*1.6))<.3;
 if(p==='spot')return r<.2+.12*bh?1:0;
 if(p==='king')return r<.3+.18*bh?1:0;
 if(p==='rosette'||p==='ocelot'||p==='jaguar'){const r1=.2+.04*bh,r2=.37+.05*bh;if(r>r1&&r<r2&&!gap)return 1;if(r<=r1){if(p==='jaguar'&&r<.08+.04*bh)return 1;return .5;}return 0;}
 if(p==='cloud'){const rr=.42+.08*bh;if(r<rr)return r>rr-.1?1:.5;return 0;}
 return 0;}

// ---------------------------------------------------------------- Kopf von der Seite, Punkt für Punkt
const GUM=[0x9a,0x44,0x46],GUM2=[0x72,0x2a,0x2c],TOOTH=[0xf2,0xec,0xdc],TOOTH2=[0xc6,0xb8,0x98],LIPC=[0x22,0x16,0x12],FRAC=[0xa8,0x7c,0x5a],PULP=[0x5e,0x1c,0x18],TOOTHF=[0xb4,0xa6,0x86];
const BLOOD=[[0x8d,0x22,0x19],[0x5a,0x0e,0x0a],[0xa8,0x2c,0x20]];
// Maße (Kopfeinheiten wie KATZE.HEADS.lion: Schädel rund 7, Schnauzenspitze 5,6 + 7 × Schnauze)
function geo(L){if(L.geo)return L.geo;const sn=L.sn,tip=4.9+5.4*sn,crW=L.crW,crH=L.crH,Hx=1.2,Hy=3.4;
 const cr={x:-.6,y:-.8,rx:7.3*crW,ry:6.7*crH},ch={x:1.4,y:2.3,rx:5.6*crW,ry:4.6};
 const crTop=X=>{const u=(X-cr.x)/cr.rx;return Math.abs(u)>=1?cr.y:cr.y-cr.ry*Math.sqrt(1-u*u);};
 const x0=1.6,yF=crTop(x0),yN=-3.4-.5*(sn-1)+(L.bauart==='G'?.3:0);
 const top=X=>X<x0?crTop(X):yF+(yN-yF)*Math.pow(cl((X-x0)/(tip-x0)),L.bauart==='A'||L.bauart==='K'?1.05:.82);
 const lipF=2.55+.2*(1-sn),lipY=X=>{const u=cl((X-Hx)/(tip-Hx));return Hy-(Hy-lipF)*Math.pow(u,.75)+.45*Math.sin(Math.PI*cl((X-(tip-4.2))/4.2));};// Schnurrhaarkissen hängen vorn über
 const mid=(yN+lipY(tip))/2,hh=(lipY(tip)-yN)/2+.25,front=Y=>tip+.25-.85*((Y-mid)/hh)**2;
 const es=L.eyeS,ex=3.3+1.2*(sn-1),ey=top(ex)+1.5;
 const er=2.35*L.ear,ea=-3.4+.4*(1-L.ear),E=[ea,crTop(ea)-er*.35];
 return L.geo={sn,tip,crW,crH,Hx,Hy,jl:tip-.7-Hx,top,lipY,yN,front,cr,ch,crTop,eye:[ex,ey],erx:1.05*es,ery:.78*es,er,ear:E,far:[ea+2.3,crTop(ea+2.3)-er*.2],cL:1.75+L.sabre*5.4,cW:.56+.3*L.sabre};}
const jawTop=(G,x)=>G.lipY(G.Hx+x)-G.Hy+.02;
const jawBot=(G,x)=>jawTop(G,x)+3.1-.95*cl(x/G.jl);
// Lage: 0 nichts, 1 Schädel/Backen, 2 Schnauze, 3 Unterkiefer, 4 Nase, 8 Zahnfleisch, 9 Zahn, 10 Auge, 18 Augenrand, 11 Ohr innen, 12 Ohr, 17 Pinsel,
// 13 fernes Ohr, 14 Mähne, 15 Lippe, 16 Backenbart
function earPart(L,G,X,Y,E,er,far){const dy=(Y-E[1])/(er*1.05),dx=(X-E[0])/(er*.82);if(dy>1||dy<-1.25)return 0;
 const w=dy>=0?Math.sqrt(Math.max(0,1-dy*dy)):Math.max(0,1-Math.pow(-dy/1.25,1.4-.9*L.earPt))*(1-.25*L.earPt);if(Math.abs(dx)>w)return 0;
 if(far)return 13;const inner=dx>-.15&&Math.abs(dx-.25)<w*.55&&dy>-.95&&dy<.65;return inner?11:12;}
// KA16b: Säbelform (Mitte und halbe Breite in der Tiefe yy unter der Lippe), Bruchkante je Spalte schräg und gezackt: hinten bleibt mehr stehen als vorn
const STUMP=.3,sabX=(L,G,yy)=>G.tip-2.05-(.1+.05*L.sabre)*yy-.018*L.sabre*yy*yy,sabW=(G,yy)=>G.cW*.5*Math.pow(Math.max(0,1-yy/G.cL),.6)+.05;
const breakY=(L,G,X,fern)=>{const u=cl((X-sabX(L,G,G.cL*STUMP))/(G.cW*.5),-1,1);return G.cL*(STUMP+(fern?.03:0))-u*G.cW*.15+(hsh(Math.floor((X+9)*4.5)*3.7+(fern?5:0)+L.id.length)-.5)*G.cW*.5;};
// Punkt auf dem Säbel (u 0 Wurzel … 1 Spitze; fern = der hintere Säbel, der nach dem ersten Bruch bleibt) im Kopfrahmen
// sichtbare Länge: sehr lange, stark gebogene Säbel (populator) enden im Bild an der Maulecke
const sabVis=(L,G)=>{if(G.cV)return G.cV;let y=G.cL;while(y>1&&sabX(L,G,y)<=G.Hx+.32)y-=.05;return G.cV=y;};
function sabrePt(L,u,fern){const G=geo(L),yy=Math.min(G.cL*(fern?.95:1)*u,sabVis(L,G)),x=sabX(L,G,yy)+(fern?G.cW*.5+.12:0);return {x,y:G.lipY(x)+yy};}
// das abgebrochene Stück (Bruchkante bis Spitze) als Bild, pc Bildpunkte je Kopfeinheit; Drehpunkt ox,oy = Mitte des Stücks
function shard(L,pc){const G=geo(L),key=pcQ(pc);L.shards??=new Map();let S=L.shards.get(key);if(S)return S;pc=key;const mx=sabX(L,G,G.cL*.6),my=G.cL*.6,hw=Math.abs(sabX(L,G,G.cL)-sabX(L,G,0))/2+G.cW+.4,hh=G.cL*.5+.3,W=Math.ceil(hw*2*pc),H=Math.ceil(hh*2*pc),cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const q=cv.getContext('2d'),im=q.createImageData(W,H),d=im.data;for(let v=0;v<H;v++)for(let u=0;u<W;u++){const X=mx-hw+(u+.5)/pc,yy=my-hh+(v+.5)/pc,dx=X-sabX(L,G,yy),w=sabW(G,yy),by=breakY(L,G,X);if(yy<by||yy>=sabVis(L,G)||Math.abs(dx)>=w)continue;
  const c=yy<by+1.2/pc?FRAC:dx<-w*.35?TOOTH2:(u+v)%7===0?TOOTH2:TOOTH,i4=(v*W+u)*4;d[i4]=c[0];d[i4+1]=c[1];d[i4+2]=c[2];d[i4+3]=255;}
 q.putImageData(im,0,0);S={cv,ox:W/2,oy:H/2};if(L.shards.size>6)L.shards.clear();L.shards.set(key,S);return S;}
function upperPart(L,G,X,Y,lp,brk=0){const {tip,Hx,top,lipY,front,cr,ch}=G;
 const lipUp=X2=>lipY(X2)-lp*.9*ease((X2-Hx-.4)/2.2)*(1-.4*ease((X2-(tip-1.4))/1.2));
 const nx=tip-.5,ny=G.yN+.75;if(((X-nx)/.95)**2+((Y-ny)/.68)**2<=1&&Y>=G.yN+.1&&X<=front(Y)+.3)return 4;// Nasenleder
 const E=G.ear,er=G.er;
 if(L.tuftE>0){const tx=E[0]+er*.08,ty=E[1]-er*1.25,len=L.tuftE*er*1.5,q=(ty-Y)/len;if(q>=0&&q<=1&&Math.abs(X-(tx-.25*q*er))<.22+.25*(1-q))return 17;}
 const ep=earPart(L,G,X,Y,E,er,false);if(ep&&Y<G.crTop(X)+.9)return ep;
 let up=0;if(((X-cr.x)/cr.rx)**2+((Y-cr.y)/cr.ry)**2<=1||((X-ch.x)/ch.rx)**2+((Y-ch.y)/ch.ry)**2<=1)up=1;
 const lu=lipUp(X),ly=lipY(X);
 if(X>=1.2&&X<=front(Y)&&Y>=top(X)&&Y<=lu)up=2;
 if(up){const ex=G.eye[0],ey=G.eye[1],ed=((X-ex)/G.erx)**2+((Y-ey)/G.ery)**2;if(ed<=1)return 10;if(ed<=1.5&&X>ex-G.erx*1.25)return 18;
  if(X>Hx+.2&&X<tip-.1&&Y<=lu&&Y>lu-.3)return 15;
  if(Y<=lu||X<Hx-.2)return up;}
 const inX=X>Hx+.3&&X<tip-.1;
 if(inX&&Y>lu&&Y<=ly&&lp>0)return 8;
 if(inX&&Y>ly-.05){const xc=tip-2.05,yy=Y-ly,cL=G.cL,cw=G.cW,bend=-(.1+.05*L.sabre)*yy-.018*L.sabre*yy*yy;
  if(brk){const dx=X-(xc+bend);// KA16b: Stumpf mit Bruchkante (Zahnbein, dunkler Kern); der ferne Säbel steht etwas weiter vorn dahinter
   if(yy<cL&&Math.abs(dx)<sabW(G,yy)){const by=breakY(L,G,X);if(yy<by)return yy>by-.34?(Math.abs(dx)<cw*.16?20:19):9;}
   const fx=dx-cw*.5-.12,fl=cL*.96;if(yy<fl&&Math.abs(fx)<cw*.45*Math.pow(1-yy/fl,.6)+.09){if(brk<2)return 21;if(yy<breakY(L,G,X-cw*.5-.12,true)*.85)return 21;}}
  else if(yy<cL&&Math.abs(X-(xc+bend))<cw*.5*Math.pow(1-yy/cL,.6)+.05)return 9;// Eckzahn (Säbel)
  if(X>tip-1.35&&X<tip-.3&&yy<.42)return 9;// Schneidezähne
  for(let i=0;i<2;i++){const c=xc-1.5-1.05*i;if(c>Hx+.6&&Math.abs(X-c)<.32*(1-yy/.5)&&yy<.5)return 9;}}
 if(up)return 0;
 return 0;}
function backPart(L,G,X,Y){const F=G.far,fe=earPart(L,G,X,Y,F,G.er*.9,true);if(fe&&Y<G.crTop(X)+1)return 13;
 if(L.cheekR>0){const r=L.cheekR,u=(X+2.2)/(3.8*Math.sqrt(r)),v=(Y-3.9)/(2.2+1.1*r);if(u*u+v*v<=1)return 16;}// Backenbart hinter dem Kiefer
 const r=L.ruff||0;if(r>.05){const u=(X+3.6)/(5.6+5.4*r),v=(Y-1.3)/(6.6+5.8*r);if(u*u+v*v<=1&&X<1.6+Math.max(0,Y-2.6)*1.1)return 14;}
 return 0;}
// Unterkiefer im eigenen Rahmen (x längs vom Gelenk, y nach unten): Fell, helles Kinn, Unterlippe, untere Zähne
function jawPart(L,G,jx,jy){const jl=G.jl,jt=jawTop(G,jx);
 if(jx>-2.8&&jx<=jl+.25&&jy>=jt&&jy<=jawBot(G,jx)){const jb=jawBot(G,jl),fm=(jt+jb)/2;if(!(jx>jl-.7&&(jx-(jl-.7))/.95>Math.sqrt(Math.max(0,1-((jy-fm)/((jb-jawTop(G,jl))/2+.05))**2))))return jy<jt+.3&&jx>-.4?15:3;}
 if(jx>.3&&jx<jl+.05&&jy<jt&&jy>jt-1.7){const xc=jl-1.0,yy=jt-jy,cL=1.35-.4*cl(L.sabre),cw=.46;
  if(Math.abs(jx-(xc+.08*yy))<cw*.5*Math.pow(1-yy/cL,.6)+.04&&yy<cL)return 9;if(jx>jl-.6&&jx<jl-.05&&yy<.4)return 9;
  for(let i=0;i<2;i++){const c=xc-1.45-1.05*i;if(c>.5&&Math.abs(jx-c)<.3*(1-yy/.45)&&yy<.45)return 9;}}
 return 0;}
// Fluss des Fells: vom Nasenrücken nach hinten, an der Stirn leicht hoch, an Backen und Kehle nach hinten unten; Mähne strahlt vom Gesicht weg
const flow=(X,Y,p)=>{if(p===14){const a=Math.atan2(Y-1.2,X+.5);return [Math.cos(a),Math.sin(a)];}if(p===16){const a=2.3+.25*cl((Y-3)/3);return [Math.cos(a),Math.sin(a)];}
 const th=Math.PI-.5*cl(Y/4,-.8,1.3)+(X<-5?.25*cl((-5-X)/4):0);return [Math.cos(th),Math.sin(th)];};
function paintLayer(L,G,pc,X0,Y0,X1,Y1,part,kind){{const ax=kind==='jaw'?G.Hx:0,ay=kind==='jaw'?G.Hy:0;X0=Math.floor((X0+ax)*pc)/pc-ax;Y0=Math.floor((Y0+ay)*pc)/pc-ay;}
 const jaw=kind==='jaw',W=Math.ceil((X1-X0)*pc),H=Math.ceil((Y1-Y0)*pc),cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const q=cv.getContext('2d'),im=q.createImageData(W,H),d=im.data,P=new Uint8Array(W*H),sd=seedOf(L),{Hx,Hy,top,lipY,cr,tip}=G,eyeX=G.eye[0],eyeY=G.eye[1];
 for(let v=0;v<H;v++)for(let u=0;u<W;u++)P[v*W+u]=part(X0+(u+.5)/pc,Y0+(v+.5)/pc);
 const HX=jaw?X=>X+Hx:X=>X,HY=jaw?Y=>Y+Hy:Y=>Y;
 const strand=(X,Y,p,muz)=>{if(p===14){const a=Math.atan2(Y-1.2,X+.5),r=Math.hypot(Y-1.2,X+.5),row=Math.floor(a*7*pc/Math.max(1,pc*.36)),Ln=Math.max(3,pc*(1.6+.8*L.ruff)),s=r*pc/Ln+hsh(sd+row*7.7)*3,col=Math.floor(s);return {n:hsh(sd+row*13.7+col*3.1),tk:s-col};}const [fx,fy]=flow(X,Y,p),al=-(X*fx+Y*fy),ac=-X*fy+Y*fx,rw=Math.max(1,pc*(muz?.2:p===14?.36:.26)),row=Math.floor(ac*pc/rw),
   Ln=Math.max(muz?2.2:3,pc*(muz?.5:p===14?1.6+.8*L.ruff:p===16?1.2:.7+.5*L.shag)),s=al*pc/Ln+hsh(sd+row*7.7)*3,col=Math.floor(s);return {n:hsh(sd+row*13.7+col*3.1),tk:s-col};};
 // ausgefranster Rand: Strähnen reichen in Flussrichtung über den Umriss hinaus (Mähne weit, Backenbart spitz, sonst kurz)
 const FUR=p=>p===1||p===14||p===12||p===13||p===3||p===16,P2=P.slice(),BK=p=>kind==='back'?(p===16?16:14):1;
 for(let v=1;v<H-1;v++)for(let u=1;u<W-1;u++){const k=v*W+u;if(P[k])continue;const X=HX(X0+(u+.5)/pc),Y=HY(Y0+(v+.5)/pc);if(!jaw&&kind!=='back'&&X>Hx-1&&Y<3.2&&Y>-2)continue;if(jaw&&Y<Hy+.5)continue;
  for(const sgn of [1]){const nb=kind==='back'&&L.cheekR>0&&Y>2.5&&X>-6.5?16:BK(0),[fx,fy]=flow(X,Y,nb),st=strand(X,Y,nb,false),
    len=(nb===16?(.6+L.cheekR*1.3):kind==='back'?(.5+1.6*L.ruff):(.22+L.shag*.5))*(.25+st.n*1.3)*pc*(1-.6*st.tk)*(jaw?.6:1)*sgn;
   for(let s=1;s<=len;s++){const uu=Math.round(u-fx*s),vv=Math.round(v-fy*s);if(uu<0||vv<0||uu>=W||vv>=H)break;const pp=P[vv*W+uu];if(FUR(pp)){P2[k]=pp;break;}if(pp)break;}}}
 // Backenbart: spitze Strähnen nach hinten unten
 if(false)for(let v=1;v<H-1;v++)for(let u=1;u<W-1;u++){const k=v*W+u;if(P2[k])continue;const X=X0+(u+.5)/pc,Y=Y0+(v+.5)/pc;if(Y<2.5||X>Hx+1)continue;
  const st=strand(X,Y,16,false),len=(.6+L.cheekR*1.4)*(.2+st.n*1.4)*pc*(1-.7*st.tk);const [fx,fy]=flow(X,Y,16);for(let s=1;s<=len;s++){const uu=Math.round(u-fx*s),vv=Math.round(v-fy*s);if(uu<0||vv<0||uu>=W||vv>=H)break;if(P[vv*W+uu]===16){P2[k]=16;break;}if(P[vv*W+uu])break;}}
 const furR=[rgb(L.dark),rgb(L.shade),mixA(rgb(L.base),rgb(L.shade),.5),rgb(L.base),mixA(rgb(L.base),rgb(L.light),.45),rgb(L.light)];
 const RAMP=c0=>{const c=rgb(c0);return [mixA(c,[0,0,0],.55),mixA(c,[0,0,0],.36),mixA(c,[0,0,0],.18),c,mixA(c,[255,255,255],.12),mixA(c,[255,255,255],.24)];};
 const muzR=RAMP(L.muzzle),maneR=[rgb(L.maneDark),mixA(rgb(L.maneDark),rgb(L.mane),.35),mixA(rgb(L.maneDark),rgb(L.mane),.65),rgb(L.mane),mixA(rgb(L.mane),[255,240,210],.18),mixA(rgb(L.mane),[255,240,210],.32)],
  patC=rgb(L.patC),cN=rgb(L.nose),cE=rgb(L.eye);
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){const k=v*W+u,p=P2[k];if(!p)continue;const X=HX(X0+(u+.5)/pc),Y=HY(Y0+(v+.5)/pc),tuft=!P[k];let c;
  if(p<=3||p>=12&&p<=14||p===16){const muz=p===2||p===3&&X>Hx+.5,st=strand(X,Y,p,muz);let lv;
   if(p===2){const t=top(X),b=lipY(X),ny=(Y-t)/(b-t+.01);lv=.75-1.3*ny;}
   else if(p===3)lv=-.15-cl((Y-Hy-.5)/2.4)*.7+(X>Hx?.2:0);
   else if(p===14)lv=.3-cl(Math.hypot((X+1)/(6+5*L.ruff),(Y-1)/(7+5*L.ruff)))*1.6;
   else if(p===16)lv=.45-cl((Y-3)/4)*.6;
   else if(p===13)lv=-.9;
   else if(p===12)lv=.1-(Y-G.ear[1])/G.er*.5;
   else{const nx=(X-cr.x)/cr.rx,ny=(Y-cr.y)/cr.ry;lv=.3*nx-.95*ny-.05;if(Y>2.2)lv-=.2*cl((Y-2.2)/3);}
   const de=Math.hypot((X-eyeX)/2,(Y-eyeY)/1.5);if(p<=2&&de<1){if(Y<eyeY-.6)lv+=.25*(1-de);else lv-=.25*(1-de);}
   let i=Math.round(2.7+lv*2.1+(st.n-.5)*(muz?.8:1.3)+(st.tk>.72?.45:0)-(tuft?.4:0));i=i<0?0:i>5?5:i;
   if(p===14){c=maneR[i];if(st.n<.18)c=maneR[Math.max(0,i-2)];}
   else{// weiße Teile: Kinn und Unterkiefer vorn, Schnurrhaarkissen, Fleck unter dem Auge, beim Tiger die Backen; Grenze in Strähnen ausgefranst
    let mw=0;if(p===3)mw=cl((X-Hx+.6)/2.2);else if(p===2)mw=cl((Y-(G.yN+1.2))/1.1)*cl((X-(tip-5.2))/2.2);else if(p===16)mw=L.bauart==='B'||L.bauart==='K'||L.id==='lynx'||L.id==='bobcat'?.95:.5;
    if(p<=2){const ux=X-eyeX,uy=Y-eyeY;if(uy>.5&&uy<1.6&&Math.abs(ux+.2)<1.1)mw=Math.max(mw,.8);if(uy<-.75&&uy>-1.5&&ux>-.9&&ux<.9)mw=Math.max(mw,.55);// unter und über dem Auge hell
     if((L.bauart==='B'||L.bauart==='K'||L.id==='ngandong')&&p===1)mw=Math.max(mw,cl((1-Math.hypot((X+.2)/3.4,(Y-3.7)/1.9))*2.2)*.95);}// Tiger: weiße Backen, weich begrenzt
    const isM=mw>0&&st.n<mw*1.1-.05;c=isM?muzR[Math.min(5,i+(p===1?1:0))]:furR[i];
    if(!isM&&L.melan)c=mixA(c,[0,0,0],.05);
    // Muster (Streifen, Rosetten, Flecken) auf dem Fell, auf den weißen Teilen schwächer
    if(p!==13&&p!==12){const ang=p===16||Y>1.5?.55:.18,f=furAt(L,X,Y+(p===3?Hy:0),1.05,ang)*(isM?.65:1)*(L.patA??1);if(f>0){c=L.melan?mixA(c,patC,.45*f):mixA(c,patC,f>=1?.88*Math.min(1,L.patA*1.15):.32);}}
    if(L.tear&&p<=2){const ax=eyeX+.35,ay=eyeY+.55,bx=tip-3.1,by=lipY(tip-3.1)-.1,t=cl(((X-ax)*(bx-ax)+(Y-ay)*(by-ay))/((bx-ax)**2+(by-ay)**2)),dd=Math.hypot(X-(ax+(bx-ax)*t),Y-(ay+(by-ay)*t));if(dd<.3+.12*t)c=mixA(c,patC,.92);}
    if(L.muzMark&&p===2){const dd=((X-(tip-3.4))/1.1)**2+((Y-(lipY(tip-3.4)-.75))/.6)**2;if(dd<1&&st.n<L.muzMark*1.1)c=mixA(furR[0],patC,.5);}
    if(p===2&&X>tip-4.2&&Y>G.yN+1.5&&Y<lipY(X)-.25){const ox=X-(tip-4.2),oy=Y-(G.yN+1.5),row=Math.round(oy/.55),cx=Math.round((ox-row*.25)/.62);// Schnurrhaarpunkte in Reihen
     if(cx>=0&&cx<5&&row>=0&&row<4&&Math.hypot(ox-row*.25-cx*.62,oy-row*.55)<.13)c=mixA(furR[0],[0,0,0],.3);}
    if(p===12&&L.earSpot){const dx=(X-G.ear[0]-.05*G.er)/(G.er*.38),dy=(Y-G.ear[1]+.05*G.er)/(G.er*.42);c=dx*dx+dy*dy<1?muzR[Math.min(i+1,5)]:mixA(furR[0],patC,.6);}// Rückseite des Ohrs dunkel mit weißem Fleck
    if(p===13)c=mixA(c,furR[0],L.earSpot?.6:.35);}}
  else if(p===17)c=mixA(patC,[0,0,0],.2);
  else if(p===4){const rx=(X-(tip-.5))/.95,ry=(Y-(G.yN+.75))/.68;c=cN;if(ry<-.35&&rx<.35&&rx>-.6)c=mixA(cN,[255,255,255],.22);if(ry<-.55&&rx>-.25&&rx<.1)c=mixA(cN,[255,255,255],.4);
   if(rx>.25&&ry>-.1&&ry<.5)c=mixA(cN,[0,0,0],.62);if(ry>.65||rx<-.75)c=mixA(cN,[0,0,0],.3);}
  else if(p===10){const rx=(X-eyeX)/G.erx,ry=(Y-eyeY)/G.ery,r2=rx*rx+ry*ry;c=r2>.72?mixA(cE,[0,0,0],.35):ry<-.25?mixA(cE,[0,0,0],.18):cE;// Iris, oben vom Lid beschattet
   const pr=L.slit?(Math.abs(rx-.15)<.16&&Math.abs(ry)<.85):((rx-.12)**2+ry*ry<.17);if(pr)c=[0x0b,0x07,0x05];
   if(rx>.25&&rx<.6&&ry<-.15&&ry>-.6)c=[0xf6,0xf0,0xe2];}
  else if(p===18)c=[0x16,0x0e,0x0a];
  else if(p===11)c=mixA(rgb(L.light),[0x8a,0x60,0x58],.25);
  else if(p===15)c=LIPC;else if(p===8)c=(u+v*3)%5===0?GUM2:GUM;
  else if(p===9)c=(u+v)%4===0?TOOTH2:TOOTH;
  else if(p===19)c=FRAC;else if(p===20)c=PULP;else if(p===21)c=(u+v)%4===0?TOOTH2:TOOTHF;// KA16b: Bruchkante, Kern, ferner Säbel
  const i4=k*4;d[i4]=c[0];d[i4+1]=c[1];d[i4+2]=c[2];d[i4+3]=255;}
 // dunkler Rand an Kinn und Schnauze (nicht an den Fellspitzen), damit der Kopf vor dem Opfer steht
 for(let v=1;v<H-1;v++)for(let u=1;u<W-1;u++){const k=v*W+u,p=P2[k];if(!(p===2||p===3||p===15)||!P[k])continue;if(!P2[k+W]||!P2[k+1]){const i4=k*4;d[i4]=d[i4]*.5|0;d[i4+1]=d[i4+1]*.5|0;d[i4+2]=d[i4+2]*.5|0;}}
 q.putImageData(im,0,0);
 // Schnurrhaare: lang und hell, aus den Kissen nach vorn unten und nach hinten geschwungen
 if(kind==='up'){q.globalAlpha=.75;const wc=L.melan?'#bdb6a8':'#f3eee2';q.fillStyle=wc;
  for(let i=0;i<7;i++){const sx=tip-3.6+(i%4)*.62+.2,sy=G.yN+1.7+(i>>1)*.38,an=-.25+i*.12+(hsh(sd+i)-.5)*.2,len=(4.8+2.2*hsh(sd+i*3))*(L.bauart==='H'?1.25:1);
   for(let s=0;s<len;s+=.5/pc*2){const bend=s*s*.02,x=sx+Math.cos(an)*s,y=sy+Math.sin(an)*s+bend;q.fillRect(Math.round((x-X0)*pc),Math.round((y-Y0)*pc),1,1);}}
  q.globalAlpha=1;}
 return {cv,P:P2,W,H,ox:-X0*pc,oy:-Y0*pc,X0,Y0,pc};}
function bloodLayer(L,G,S,bq,jaw){const cv=document.createElement('canvas');cv.width=S.W;cv.height=S.H;const q=cv.getContext('2d'),im=q.createImageData(S.W,S.H),d=im.data,sd=seedOf(L)*3,{W,H,P,X0,Y0,pc}=S;
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){const p=P[v*W+u];if(!(p===15||p===9||p===3||p===2||p>=19))continue;const X=X0+(u+.5)/pc,Y=Y0+(v+.5)/pc;let w=1;
  if(jaw){if(p===3)w=X<0?0:1-(Y-jawTop(G,X))/1.4;}else{if(p===3)continue;if(p===2)w=X>G.Hx?1-(G.lipY(X)-Y)/1.5:0;}
  const bn=hsh(sd+u*1.7+Math.floor(v/2)*7.3);if(w>0&&bn<bq*(p===2?.6:1.8)*w){const c=BLOOD[(bn*31|0)%3],i4=(v*W+u)*4;d[i4]=c[0];d[i4+1]=c[1];d[i4+2]=c[2];d[i4+3]=255;}}
 if(jaw&&bq>.15)for(let i=0;i<3;i++){const X=1+i*1.5+hsh(sd+i)*.7,u=Math.round((X-X0)*pc);if(u<0||u>=W)continue;let v0=-1;for(let v=H-1;v>0;v--){const pp=P[v*W+u];if(pp===3||pp===15){v0=v;break;}}if(v0<0)continue;
  const n=Math.round(bq*pc*4*(.5+hsh(sd+i*3)));for(let j=1;j<=n&&v0+j<H;j++){const i4=((v0+j)*W+u)*4,c=BLOOD[j%2];d[i4]=c[0];d[i4+1]=c[1];d[i4+2]=c[2];d[i4+3]=255;}}
 q.putImageData(im,0,0);return cv;}
const pcQ=pc=>Math.max(1,Math.round(pc*4)/4);
function bounds(L,G){const r=L.ruff||0;return {X0:-11-6*r-L.shag,Y0:-11.5-5.5*r-L.tuftE*4.2-G.er*.5,X1:G.tip+6.5,Y1:G.Hy+4.5+G.cL+6*r+2.5*L.cheekR};}
function layers(L,pc,lp,brk=0){const G=geo(L),key=pc+'|'+lp+(brk?'|b'+brk:'');L.lay??=new Map();let S=L.lay.get(key);if(!S){if(L.lay.size>12)L.lay.clear();
 const B=bounds(L,G),U={};
 S={get up(){return U.up??=paintLayer(L,G,pc,B.X0,B.Y0,B.X1,B.Y1,(X,Y)=>upperPart(L,G,X,Y,lp,brk),'up');},
  get back(){return U.back??=(lp||brk?layers(L,pc,0).back:paintLayer(L,G,pc,B.X0,B.Y0,3.5+5*(L.ruff||0),B.Y1,(X,Y)=>backPart(L,G,X,Y),'back'));},// Mähne und Kiefer hängen nicht an der Lefze
  get jaw(){return U.jaw??=(lp||brk?layers(L,pc,0).jaw:paintLayer(L,G,pc,-3.2,-2.6,G.jl+.6,4.8+L.shag*.5,(x,y)=>jawPart(L,G,x,y),'jaw'));},U,bl:new Map()};L.lay.set(key,S);}
 return S;}
const QUEUE=[];let busy=false;
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:1500}):f=>setTimeout(f,50);
function pump(){if(!QUEUE.length){busy=false;return;}busy=true;idle(()=>{const t0=performance.now();while(QUEUE.length&&performance.now()-t0<12)QUEUE.shift()();pump();});}
function prewarm(L,pcs,lp=1,brk=0){if(OFF)return;for(const p0 of pcs){const S=layers(L,pcQ(p0),lp,brk);for(const k of ['back','jaw','up'])if(!S.U[k])QUEUE.push(()=>S[k]);}if(!busy)pump();}
function bloodOf(L,S,bq){let B=S.bl.get(bq);if(!B){const G=geo(L);B={up:bloodLayer(L,G,S.up,bq,false),jaw:bloodLayer(L,G,S.jaw,bq,true)};S.bl.set(bq,B);}return B;}
// Öffnung des Mauls (Kopfeinheiten): Gelenk dreht bis 0,85 rad, mit Säbeln weiter (Säbelzahnkatzen reißen das Maul bis 95° auf)
const gape=(L,m)=>m*(.85+.55*cl(L.sabre/1.6));
// ---------------------------------------------------------------- Augen (KA5c, Rückmeldung Thomas 30.11.2026: „bedrohliche Augen, echt bewegt“)
// Echtes Tier: eine jagende Großkatze fixiert ihr Opfer, der Kopf steht still, nur die Augen springen in kleinen schnellen Sprüngen (Sakkaden) und kehren
// zum Ziel zurück; kurz vor dem Zuschlagen ziehen sich die Pupillen zusammen, die Lider werden schmal, Brauen und Stirn ziehen sich nach vorn unten
// zusammen (Furchen über dem Auge). Geblinzelt wird selten und nie im Angriff. Sterbend: Lider halb zu, Pupillen weit, Blick sinkt.
// Zustand E: gx,gy Blick (−1…1, +x zur Schnauze, +y nach unten), pu Pupille (0 eng … 1 weit), lid Oberlid (0 offen … 1 zu), low Unterlid, brow Stirn (0…1).
// eyeAt(t,o): Zustand aus der Zeit t (s); o.strike 0…1 (gleich wird zugeschlagen), o.mouth, o.die 0…1, o.seed, o.gx/o.gy Blickziel.
// Bild: kleines Pixelbild über dem Auge im Raster des Oberkopfs, je Zustand (gerastert) einmal gemalt und gemerkt; Notausschalter ?katzeAugen=0,
// KATZE_NAH.eyesOld=true zeigt das alte starre Auge (alt neben neu in der Galerie).
const EYE_OFF=/[?&]katzeAugen=0/.test(location.search);
function eyeAt(t,o={}){const sd=(o.seed||0)%97,st=cl(o.strike||0),m=cl(o.mouth||0),die=cl(o.die||0),live=1-die,T=t+sd*.37;
 const sac=n=>hsh(sd+n*9.1)<.35?[0,0]:[(hsh(sd+n*3.1)-.5)*.62,(hsh(sd+n*5.7)-.5)*.42];// Sprungziel, oft zurück aufs Opfer
 const n=Math.floor(T/.42),u=T-n*.42,k=ease(u/.045),a0=sac(n-1),a1=sac(n),amp=live*(1-.55*st);
 const gx=(o.gx??.42)+(a0[0]+(a1[0]-a0[0])*k)*amp,gy=(o.gy??.22)+(a0[1]+(a1[1]-a0[1])*k)*amp+.55*die;
 let lid=.24+.24*st+.1*m,low=.08+.26*st+.08*m,brow=cl(.3+.6*st+.4*m),pu=cl(.5-.4*st+.05*Math.sin(T*1.3));
 const b=Math.floor(T/5.3),bt=b*5.3+.6+hsh(sd+b*2.3)*3.4,bu=(T-bt)/.15;if(bu>0&&bu<1&&st<.3&&live>.5)lid=Math.max(lid,Math.sin(Math.PI*bu)*1.05);
 lid=lid+(.62-lid)*die;low=low*(1-die);brow*=live;pu=pu+(.95-pu)*die;
 return {gx:cl(gx,-1,1),gy:cl(gy,-1,1),pu,lid:cl(lid),low:cl(low),brow};}
const EYE_DK=[0x16,0x0e,0x0a],PUP=[0x0b,0x07,0x05],GLINT=[0xf6,0xf0,0xe2];
function eyeLayer(L,G,pc,E){const r=(v,n)=>Math.round(v*n)/n,gx=r(E.gx,6),gy=r(E.gy,6),pu=r(E.pu,5),lid=r(E.lid,8),low=r(E.low,4),brow=r(E.brow,4),key=pc+'|'+gx+'|'+gy+'|'+pu+'|'+lid+'|'+low+'|'+brow;
 L.eyes??=new Map();let S=L.eyes.get(key);if(S)return S;if(L.eyes.size>240)L.eyes.clear();
 const [ex,ey]=G.eye,erx=G.erx,ery=G.ery,X0=Math.floor((ex-erx*1.8)*pc)/pc,Y0=Math.floor((ey-ery*3.3)*pc)/pc,W=Math.ceil(erx*3.6*pc)+1,H=Math.ceil(ery*4.8*pc)+1;
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d'),im=q.createImageData(W,H),d=im.data;
 const cE=rgb(L.eye),cB=rgb(L.base),cS=rgb(L.shade),cD=rgb(L.dark),cLt=rgb(L.light),lidC=mixA(cB,cS,.35),lowC=mixA(cLt,cB,.45),sd=seedOf(L),px1=1/pc;
 const pcx=.1+gx*.34,pcy=gy*.3,rp=.17+.3*pu,sw=.05+.27*pu,closed=lid>=.97;
 const browY=rx=>-1.22+.2*rx*rx+.42*brow*(.35+.65*cl((rx+1)/2)),lidK=rx=>cl(lid*(.72+.55*rx)),topOf=(rx,s)=>-s+2*s*lidK(rx);// Stirn und Lid senken sich nach vorn (böser Schrägblick)
 const set=(u,v,c,a=255)=>{const i4=(v*W+u)*4;d[i4]=c[0];d[i4+1]=c[1];d[i4+2]=c[2];d[i4+3]=a;};
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){const X=X0+(u+.5)/pc,Y=Y0+(v+.5)/pc,rx=(X-ex)/erx,ry=(Y-ey)/ery,r2=rx*rx+ry*ry;
  if(r2<=1){const s=Math.sqrt(1-rx*rx),top=topOf(rx,s),bot=s-1.4*s*low*(.8+.2*rx),edge=1.2*px1/ery;
   if(closed||ry<=top||ry>=bot){const up=closed?ry<s*.25:ry<=top;let c=up?lidC:lowC;if(hsh(sd+u*3.3+v*7.1)<.22)c=up?cS:cB;
    if(Math.abs(ry-(closed?s*.25:up?top:bot))<edge)c=EYE_DK;set(u,v,c);continue;}
   if(ry-top<edge||bot-ry<edge){set(u,v,EYE_DK);continue;}
   let c=r2>.72?mixA(cE,[0,0,0],.35):cE;if(ry-top<.38)c=mixA(c,[0,0,0],.3+.25*brow);// Schatten von Lid und Stirn
   const pr=L.slit?(Math.abs(rx-pcx)<sw&&Math.abs(ry-pcy)<.82):((rx-pcx)**2+(ry-pcy)**2<rp*rp);if(pr)c=PUP;
   if(rx>.26&&rx<.5&&ry<-.2&&ry>-.5&&ry>top+.12)c=GLINT;
   set(u,v,c);continue;}
  if(r2<=1.5&&ry<0&&X>ex-erx*1.25&&lid>.04){const rc=cl(rx,-.999,.999),s=Math.sqrt(1-rc*rc),top=topOf(rc,s)*Math.sqrt(1.5);// Rand über dem gesenkten Lid wird Lidfell
   if(ry<top-1.2*px1/ery){let c=lidC;if(hsh(sd+u*3.3+v*7.1)<.22)c=cS;set(u,v,c);continue;}}
  if(brow>.25&&Math.abs(rx)<1.15&&ry<-.7){const by=browY(rx),ba=brow-.25;
   if(ry>by-.36&&ry<by+.06){set(u,v,cD,Math.round(60+150*ba));continue;}// Brauenwulst
   if(brow>.45&&ry<by-.55&&ry>by-1.3)for(let j=0;j<2;j++){const lx=-.35+.7*j+.45*(ry-by+.55);if(Math.abs(rx-lx)*erx<.55*px1+.04&&hsh(sd+j*7+v*.13)<.95){set(u,v,cD,Math.round(60+160*(brow-.45)));break;}}}}// Stirnfurchen
 q.putImageData(im,0,0);S={cv,W,H,ox:-X0*pc,oy:-Y0*pc};L.eyes.set(key,S);return S;}
// In den Kopfrahmen der Zeichenfläche legen (c steht auf Kopfeinheiten, pc = Bildpunkte je Einheit): Mähne, gedrehter Unterkiefer, Oberkopf, Blut.
// Vorher wird die Fläche zwischen den Kiefern ausgestanzt, damit dort auch der Hals des Zeichners nicht durchscheint.
function drawHead(c,L,pc0,f,blood){const G=geo(L),pc=pcQ(pc0),m=Math.round(cl(f.mouth||0)*16)/16,lp=Math.round(cl(f.lip||0)*4)/4,bq=Math.round(cl(blood||0,0,.4)*10)/10,S=layers(L,pc,lp,L.bauart==='I'?cl(f.brk|0,0,2):0),al=gape(L,m);
 const put=(T,cv)=>c.drawImage(cv||T.cv,-T.ox/pc,-T.oy/pc,T.W/pc,T.H/pc);c.save();c.imageSmoothingEnabled=false;
 if(al>.03){c.save();c.globalCompositeOperation='destination-out';c.beginPath();const ca=Math.cos(al),sa=Math.sin(al),J=(x,y)=>[G.Hx+(x-G.Hx)*ca-(y-G.Hy)*sa,G.Hy+(x-G.Hx)*sa+(y-G.Hy)*ca];
  c.moveTo(G.Hx-.3,G.Hy-.1);for(let x=G.Hx;x<=G.tip-.1;x+=.5)c.lineTo(x,G.lipY(x)-.1);for(let x=G.tip-.3;x>=G.Hx;x-=.5){const p=J(x,G.lipY(x)+.1);c.lineTo(p[0],p[1]);}c.closePath();c.fill();c.restore();}
 const B=bq>0?bloodOf(L,S,bq):null;
 put(S.back);
 c.save();c.translate(G.Hx,G.Hy);c.rotate(al);put(S.jaw);if(B)put(S.jaw,B.jaw);c.restore();
 put(S.up);if(B)put(S.up,B.up);
 if(!EYE_OFF&&!API.eyesOld&&f.eye!==false){const E=f.eye||eyeAt(f.t??performance.now()/1000,{mouth:f.mouth,strike:f.strike,die:f.die,seed:seedOf(L)});put(eyeLayer(L,G,pc,E));}// Augen (KA5c)
 c.restore();}
function headSprite(L,pc,f,blood){const G=geo(L),B=bounds(L,G),W=Math.ceil((B.X1-B.X0)*pc),H=Math.ceil((B.Y1+2-B.Y0)*pc),cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const c=cv.getContext('2d');c.translate(-B.X0*pc,-B.Y0*pc);c.scale(pc,pc);drawHead(c,L,pc,f,blood);return {cv,ox:-B.X0*pc,oy:-B.Y0*pc,pc};}

// ---------------------------------------------------------------- Vorderpranke
// Echtes Tier: runde, kompakte Pfote, vier Zehen in flachem Bogen und die Daumenzehe (Afterkralle) hoch innen am Lauf; die Krallen sind beim Hieb
// ausgefahren, stark gekrümmte Haken, hell, an der Wurzel dunkler (Gepard: kurz, stumpf, dunkel, nie ganz eingezogen); kurzes Fell mit dem Muster der Sorte,
// Streifen beim Tiger quer über den Lauf. Maße nach Gewicht: Pfotenbreite beim 190-kg-Löwen rund 12 cm. Einmal je Größe gemalt.
function pawDims(L,kg){const f=Math.cbrt((kg||190)/190),w=12*f*(L.bauart==='G'?.8:L.bauart==='I'?1.12:1);
 return {f,pw:w,pl:w*.92,wr:w*.82,arm:w*1.12,cl:(L.cl||3.8)*Math.cbrt((kg||190)/190)*(L.bauart==='H'?1.5:1),cw:(L.blunt?.75:.95)*Math.max(.7,f),curl:L.curl??.75};}
function paw(L,kg,pxcm,bloody,seed=1){const key=pxcm.toFixed(2)+(bloody?'b':'')+'|'+Math.round(kg);L.paws??=new Map();let S=L.paws.get(key);if(S)return S;if(L.paws.size>16)L.paws.clear();
 const D=pawDims(L,kg),AL=30,sd=(seed*7+3)|0,pc=pxcm;
 const Wc=D.arm+6,Lc=AL+D.pl+D.cl+3,cw=Math.ceil(Lc*pc),ch=Math.ceil(Wc*pc),ox=AL*pc,oy=ch/2,cv=document.createElement('canvas');cv.width=cw;cv.height=ch;const q=cv.getContext('2d'),im=q.createImageData(cw,ch),d=im.data;
 const cB=rgb(L.base),cL=rgb(L.light),cS=rgb(L.shade),cD=rgb(L.dark),mid=(a,b)=>a.map((v,i)=>(v+b[i])>>1),cBL=mid(cB,cL),cBS=mid(cB,cS),cP=rgb(L.patC);
 const TO=[-1.5,-.5,.5,1.5].map(i=>({y:i*D.pw*.22,x:D.pl-D.pw*.1-Math.abs(i)*.08*D.pw,r:D.pw*.15}));
 const dew={x:D.pl*.05,y:-D.wr*.52,r:D.pw*.1};// Daumenzehe innen (oben im Bild)
 const armHW=X=>X<-9?D.arm/2:X<0?D.wr/2+(D.arm-D.wr)/2*(-X/9):0;
 const padHW=X=>{const k=(X-D.pl*.4)/(D.pl*.6);return k>1?0:D.pw/2*Math.sqrt(Math.max(0,1-Math.max(0,k)**2));};
 const inside=(X,Y)=>{if(X<0)return Math.abs(Y)<=armHW(X);if(X<=D.pl&&Math.abs(Y)<=Math.max(D.wr/2*(1-X/D.pl),padHW(X)))return true;for(const t of TO)if((X-t.x)**2+(Y-t.y)**2<=t.r*t.r)return true;return (X-dew.x)**2+(Y-dew.y)**2<=dew.r*dew.r;};
 const tuft=(X,side)=>{if(X>D.pl*.4)return 0;const c=Math.floor(X*pc/1.8),n=hsh(sd+c*3.7+side*91),n2=hsh(sd+c*1.3+side*17);return n<.45?0:(side>0?.55:.35)*(n2*1.2+.3)*(X<0?1:.5)*(.6+L.shag*.6);};
 const toeOf=(X,Y)=>{let a1=1e9,a2=1e9,ti=-1;for(let k=0;k<4;k++){const t=TO[k],dd=Math.hypot(X-t.x,Y-t.y)-t.r;if(dd<a1){a2=a1;a1=dd;ti=k;}else if(dd<a2)a2=dd;}return {a1,a2,ti};};
 const ps=2.2*(L.bauart==='H'?.55:L.bauart==='G'?.75:1)*Math.max(.7,D.f);// Größe des Musters in cm: kleine Flecken auf der Pfote
 for(let v=0;v<ch;v++)for(let u=0;u<cw;u++){const X=(u+.5-ox)/pc,Y=(v+.5-oy)/pc;let ins=inside(X,Y),hair=false;
  if(!ins){const hw=X<0?armHW(X):Math.max(D.wr/2*(1-X/D.pl),padHW(X));if(X<D.pl*.4&&(Y<0?-Y<=hw+tuft(X,-1):Y<=hw+tuft(X,1))){ins=true;hair=true;}}
  if(!ins)continue;
  const hw=X<0?armHW(X):Math.max(D.wr/2,padHW(X)),sY=Y/(hw+.01);
  const dirY=X>0?Y/(D.pl+4):0,row=Math.round((Y-dirY*X)*pc/1.3),col=Math.floor((X*pc+hsh(sd+row*7.7)*9)/4),n=hsh(sd+row*13.7+col*3.1),tipK=((X*pc+hsh(sd+row*7.7)*9)%4)/4;
  let c=sY<-.7?cL:sY<-.3?cBL:sY>.8?cD:sY>.45?cS:sY>.15?cBS:cB;
  if(n<.2)c=tipK>.6?(sY<.2?cBL:cB):(sY>.2?cD:cS);else if(n>.84&&tipK>.5&&sY<.55)c=sY<-.2?cL:cBL;
  if(hair)c=sY<0?(n<.5?cBL:cL):(n<.5?cS:cD);
  if(sY>.55&&X>D.pl*.2)c=mixA(c,cL,.35);// Unterseite der Pfote heller
  const f=furAt(L,X/2.2,Y/2.2,ps/2.2,Math.PI/2)*(L.patA??1);if(f>0&&!hair)c=L.melan?mixA(c,cP,.45*f):mixA(c,cP,f>=1?.85*Math.min(1,L.patA*1.15):.3);
  if(X>D.pl*.4&&!hair){const T2=toeOf(X,Y);if(T2.a1<=0){const t=TO[T2.ti],ry=(Y-t.y)/t.r,rx=(X-t.x)/t.r;c=ry<-.45||rx>.55&&ry<.2?cBL:ry>.5?cS:cB;if(ry<-.7&&rx<.3)c=cL;}if(T2.a2-T2.a1<.35&&X>D.pl*.68&&T2.a1<.2)c=cS;if(T2.a2-T2.a1<.2&&X>D.pl*.75&&T2.a1<0)c=cD;}
  const i4=(v*cw+u)*4;d[i4]=c[0];d[i4+1]=c[1];d[i4+2]=c[2];d[i4+3]=255;}
 const A=new Uint8Array(cw*ch);for(let k=0;k<cw*ch;k++)A[k]=d[k*4+3];for(let v=1;v<ch-1;v++)for(let u=1;u<cw-1;u++){const k=v*cw+u;if(A[k]&&(!A[k-1]||!A[k+1]||!A[k-cw]||!A[k+cw])&&(u-ox)/pc>D.pl*.55){const i4=k*4;d[i4]=cD[0];d[i4+1]=cD[1];d[i4+2]=cD[2];}}
 q.putImageData(im,0,0);
 // Krallen: kommen aus den Zehen, an der Wurzel dick und dunkler, zur Spitze hell und spitz, stark gekrümmter Haken nach unten (Gepard: kurz und stumpf)
 const mixC=(a,b,k)=>hex(mixA(rgb(a),rgb(b),k)),cc=L.claw,cRoot=mixC(cc,'#2a2118',.5),cMid=mixC(cc,'#5a4a38',.18),cHi=mixC(cc,'#ffffff',.35),cLo=mixC(cc,'#2a2118',.4),cTip=L.blunt?mixC(cc,'#2a2118',.2):mixC(cc,'#ffffff',.2);
 let tip=null;const claw=(t0x,t0y,L0,sp,isMid)=>{const n=Math.max(8,Math.round(L0*pc*2.5));
  for(let j=0;j<=n;j++){const g=j/n,X=t0x+g*L0*(1-.45*g*D.curl),Y=t0y+g*L0*sp+g*g*L0*D.curl*1.1,w=Math.max(1,D.cw*Math.pow(1-g,L.blunt?.35:.85)*pc),x=ox+X*pc,y=oy+Y*pc;
   for(let k=-w/2;k<=w/2+.01;k+=.5){const top=k<-w*.2,bot=k>w*.2;let c=g<.2?cRoot:g>.8?cTip:top?cHi:bot?cLo:cMid;
    if(bloody&&g>.35&&hsh(sd+j*2.3+t0y*7+k*3)<.55)c=hsh(sd+j*1.7+t0y)<.5?'#8d2219':'#5a0e0a';q.fillStyle=c;q.fillRect(Math.round(x),Math.round(y+k),1,1);}
   if(isMid&&j===n)tip={x,y};}};
 TO.forEach((t,i)=>claw(t.x+t.r*.45,t.y,D.cl*(i===0||i===3?.88:1),(t.y/D.pw)*.3,i===2));
 claw(dew.x+dew.r*.5,dew.y,D.cl*.8,-.15,false);// Afterkralle
 // Fell der Zehen liegt über der Krallenwurzel
 for(const t of [...TO,dew]){const R=t.r*pc*.95;for(let v=-Math.ceil(R);v<=R;v++)for(let u=-Math.ceil(R);u<=R;u++){if(u*u+v*v>R*R)continue;const ry=v/R,rx=u/R,x=Math.round(ox+t.x*pc+u),y=Math.round(oy+t.y*pc+v);const c=ry<-.7&&rx<.3?cL:ry<-.45||rx>.55&&ry<.2?cBL:ry>.5?cS:cB;
  const edge=u*u+v*v>R*R*.8&&rx>.35,c2=edge?cD:c;q.fillStyle=`rgb(${c2[0]},${c2[1]},${c2[2]})`;q.fillRect(x,y,1,1);}}
 S={cv,tip};L.paws.set(key,S);return S;}

const API=window.KATZE_NAH={look,head:headSprite,drawHead,prewarm,geo,paw,furAt,gape,off:OFF,BAU,SORT,eyeAt,eyeLayer,eyesOld:false,sabrePt,shard,STUMP,eyeOff:EYE_OFF};
})();
