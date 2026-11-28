'use strict';
// WAS DIE DATEI TUT: BÄRENKOPF UND TATZE FÜR DIE NAHAUFNAHMEN je Sorte (window.BAER_NAH; Wunsch Thomas 28.11.2026: „jeder Bär bekommt in der
// Nahaufnahme einen passenden Kopf und eine passende Tatze, Kopf in der Qualität der Tatze“). Gehört zu dist/tier-shots.js, nur im Bären-Kampf-Editor geladen.
// · BAER_NAH.look(bear): Aussehen der Sorte: Fellfarben (Kopf, Körper, Beine), Kopfform (Schnauzenlänge, Profil, Schädel, Ohren, Zottel, Krause),
//   Zeichnung (Brille, Panda-Flecken, helle Schnauze, Silberspitzen) und Krallen (Länge, Biegung, Farbe). Hat eine Sorte in dist/baer.js schon eigene
//   Fellfarben (BAER.COATS[id]), gelten deren Farben; sonst die Farben hier (bis die Sorte gebaut ist, B9–B27).
// · BAER_NAH.head(look,pc,f,blood): Kopf von der Seite als Pixelbild, Punkt für Punkt gemalt wie die Tatze (Fell in Strähnen, ausgefranster Rand,
//   Licht von oben vorn, Nasenleder, Auge mit Glanz, Lefzen, Zahnfleisch, Zähne, Maul auf/zu um das Kiefergelenk). pc = Bildpunkte je Kopfeinheit.
//   Kopfrahmen wie BAER.HEADS: Schädelmitte 0,0, Schnauze nach +x, oben −y. Die Mundhöhle trägt genau die drei Schlüsselfarben von TIER_SHOTS.bear
//   (#3a1512 Rachen, #6e2a25 Gaumen, #b65c53 Zunge), damit der Kopf des Opfers im Maul zu sehen bleibt.
// · Leistung: ein Bild je Größe, Maulstufe (12 Stufen) und Blutstufe, einmal gemalt und gemerkt (rund 1–3 ms je neues Bild), danach nur drawImage.
// Notausschalter: ?baerNahKopf=0 (alter Kopf aus dem Spiel-Zeichner).
(()=>{
const cl=(v,a=0,b=1)=>v<a?a:v>b?b:v,ease=v=>{v=cl(v);return v*v*(3-2*v);},hsh=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mixA=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),hex=c=>'#'+c.map(v=>cl(v,0,255).toString(16).padStart(2,'0')).join('');
const OFF=/[?&]baerNahKopf=0/.test(location.search);

// ---------------------------------------------------------------- Aussehen je Bauart und Sorte
// Farben: base Fell, light Licht, shade Schatten, dark Tiefe, muzzle Schnauze, nose Nasenleder, leg Beine/Pranke, mark Zeichnung (Brille, Flecken), frost Spitzen
// Form: sn Schnauzenlänge (1 = Braunbär), crW/crH Schädel breit/hoch, prof Profil (dish eingedellt, straight gerade, roman gewölbt, dome steile Stirn),
// ear Ohrgröße, earT Ohr hoch, shag Zottellänge, ruff Krause/Mähne hinter dem Kopf, lip Lippen (Lippenbär), cheek Backen (Panda)
// Krallen: cl Länge (cm bei 250 kg), cw Dicke, curl Biegung, claw Farbe
const C3=(base,light,shade,dark)=>({base,light,shade,dark});
const BAU={
 A:{...C3('#1d1916','#3b342e','#13100e','#0a0807'),muzzle:'#c9965a',nose:'#2a1d16',leg:'#1d1916',sn:.72,crW:1.04,crH:1.02,prof:'straight',ear:.7,earT:1,shag:.35,ruff:0,cl:8,cw:1.25,curl:.45,claw:'#d9cdb2',eyeMuz:1},
 B:{...C3('#1f1b19','#3d3632','#141110','#0a0808'),muzzle:'#c9c1b2',nose:'#3a2f2a',leg:'#1f1b19',sn:1.12,crW:.98,crH:.98,prof:'straight',ear:1.15,earT:1.05,shag:2.2,ruff:1.4,lip:1,cl:9.5,cw:1.1,curl:.5,claw:'#efe9dc'},
 C:{...C3('#241e1a','#41372f','#16120f','#0b0908'),muzzle:'#d8c69c',nose:'#1b1310',leg:'#211b17',mark:'#d9c69a',spec:1,sn:.66,crW:1.02,crH:1.02,prof:'straight',ear:.9,earT:1,shag:.7,ruff:0,cl:6,cw:1.4,curl:.4,claw:'#bfb398'},
 D:{...C3('#e6e1d4','#f7f3ea','#c6bfae','#958e7f'),muzzle:'#eeeae0',nose:'#141210',leg:'#191716',mark:'#191716',panda:1,sn:.5,crW:1.16,crH:1.12,cheek:1.3,prof:'dome',ear:1.05,earT:1,earDark:1,shag:.6,ruff:0,cl:5.5,cw:1.5,curl:.35,claw:'#cfc6b2'},
 E:{...C3('#191613','#38322c','#100e0c','#080706'),muzzle:'#a1886a',nose:'#1a1310',leg:'#171411',sn:.88,crW:1.02,crH:1.02,prof:'straight',ear:1.45,earT:.95,earOut:1,shag:1.1,ruff:1.6,cl:5.5,cw:1.5,curl:.55,claw:'#bdb19a'},
 F:{...C3('#1c1915','#3a342e','#120f0d','#090807'),muzzle:'#ae8c62',nose:'#1b1411',leg:'#1a1714',sn:1,crW:.96,crH:.98,prof:'straight',ear:1.1,earT:1.3,shag:.6,ruff:0,cl:5,cw:1.5,curl:.55,claw:'#8f8473'},
 G:{...C3('#6b4a2e','#8c6843','#4c3320','#2c1d12'),muzzle:'#a78760',nose:'#17100c',leg:'#4a3220',sn:1,crW:1.05,crH:1.02,prof:'dish',ear:1,earT:1,shag:1,ruff:.5,cl:8,cw:1.45,curl:.25,claw:'#d8c8a2'},
 H:{...C3('#e8e0c8','#f7f2e2','#cdc2a2','#a1957a'),muzzle:'#ece5d0',nose:'#100d0c',leg:'#e2d9be',sn:1.35,crW:.9,crH:.86,prof:'roman',ear:.6,earT:.9,shag:.9,ruff:.3,cl:4.5,cw:1.45,curl:.35,claw:'#2a231d',polar:1},
 I:{...C3('#56402e','#755b42','#3c2c1f','#21170f'),muzzle:'#8a7052',nose:'#17100c',leg:'#3e2d20',sn:.85,crW:1.1,crH:1.1,prof:'dome',ear:.8,earT:1,shag:1.2,ruff:.6,cl:7,cw:1.6,curl:.3,claw:'#cbbb98'}};
// Sorten, die vom Bild der Bauart abweichen (Farbe, Form)
const SORT={
 sunborneo:{muzzle:'#d2a466'},
 slothlanka:{shag:1.6,ruff:1},
 floridacave:{...C3('#3a2b21','#574334','#281d16','#140e0a'),muzzle:'#a98d67',mark:'#9c8462',sn:.58,crW:1.1},
 pandaqinling:{...C3('#cdbba1','#e2d4bd','#ae9c82','#7d6d57'),muzzle:'#ddd0bb',leg:'#5a3d2c',mark:'#5a3d2c',nose:'#2a1e18'},
 moonbaloch:{...C3('#2a221c','#4a3f35','#1c1712','#0e0b09'),muzzle:'#b39470',ruff:1.1,ear:1.3},
 moontibet:{ruff:2,shag:1.4},moonussuri:{ruff:1.8,crW:1.06},
 kermode:{...C3('#e4dcc6','#f4eee0','#c8bea4','#968c74'),muzzle:'#eae3d0',nose:'#4a3a30',leg:'#ded5bd',claw:'#d8ceb8'},
 cinnamon:{...C3('#8a512b','#ab6f42','#663a1d','#3b210f'),muzzle:'#b8936a',nose:'#2a1a12',leg:'#6e4122'},
 glacier:{...C3('#69727a','#8d969c','#4c545b','#2b3136'),muzzle:'#a9a79c',nose:'#1a1716',leg:'#535b62'},
 blacklouisiana:{sn:1.12},blackhaida:{crW:1.02,sn:1.05},
 gobi:{...C3('#8b6a48','#ad8b64','#6a4e33','#3c2b1b'),muzzle:'#b59a76',leg:'#5a412a',ruff:.3},
 isabelline:{...C3('#b48a5c','#d2ab7c','#8f6a43','#5a4028'),muzzle:'#c9ad86',leg:'#7a5634',claw:'#ece2cc'},
 syrian:{...C3('#b89b72','#d6bd94','#93795a','#5c4a36'),muzzle:'#cdb592',leg:'#7a6244',claw:'#e6dcc4'},
 cantabrian:{...C3('#7a5636','#9c7650','#5a3e26','#331f12'),muzzle:'#aa8a62'},
 marsican:{...C3('#5e432c','#7d5f43','#43301f','#251910'),sn:.95},
 pyrenean:{...C3('#6f4e30','#906b48','#4f3621','#2c1d11')},
 tianshan:{...C3('#9b7a52','#bb9a70','#7a5c3a','#463420'),muzzle:'#bfa27c',leg:'#6e5236',claw:'#f0e9d8',cl:9},
 tibetanblue:{...C3('#55524f','#8f8a82','#3c3a38','#211f1e'),muzzle:'#a49b8c',leg:'#3a3836',ruff:1.4,frost:'#b9b1a2'},
 caucasian:{...C3('#5f4430','#7f6047','#45301f','#261a10')},
 atlas:{...C3('#5a3a24','#7c5638','#402817','#22150b'),muzzle:'#9c7a58',ruff:.9},
 brown:{},carpathian:{},
 mexicangrizzly:{...C3('#7d6a56','#a6937c','#5c4c3c','#342a20'),muzzle:'#b3a088',frost:'#d2c6b4'},
 grizzly:{...C3('#6a4c33','#8f6c4c','#4d3624','#2b1e13'),muzzle:'#a88a66',leg:'#3a2819',frost:'#c9ad86',ruff:.9},
 californiagrizzly:{...C3('#946a36','#bc8f55','#6e4d26','#3e2a14'),muzzle:'#c2a072',leg:'#5a3e20',frost:'#e0c48a',ruff:.9},
 siberian:{...C3('#4f3826','#6e5139','#38281a','#1d140c')},
 abc:{...C3('#3d2b1f','#5a4232','#2b1e15','#150e0a'),sn:1.1},
 ussuribrown:{...C3('#33251b','#4f3b2c','#241a13','#110c08'),muzzle:'#7d6650',leg:'#241a12'},
 kamchatka:{...C3('#563a22','#775536','#3d2817','#21150b'),sn:1.05},
 alaska:{...C3('#5a3e26','#7c5a3c','#402b19','#22170c'),crW:1.08},
 kodiak:{...C3('#4f3421','#6f4d33','#382416','#1d120a'),crW:1.1,crH:1.05,sn:1.05},
 pizzly:{...C3('#cdb994','#e2d2b2','#ab9672','#776548'),muzzle:'#ddcfb2',leg:'#9c8462',sn:1.2,prof:'straight',ear:.72,claw:'#5a4c3e',cl:6},
 auvergne:{...C3('#5c4632','#7c624a','#423222','#241a10'),sn:.95,crW:1,crH:1,prof:'straight',ruff:.3},
 etruscan:{...C3('#5e432c','#7f6044','#43301f','#251910'),prof:'dish',sn:.95},
 smallcave:{sn:.9},deninger:{sn:.88},cave:{...C3('#4f3a2a','#6d543f','#382a1e','#1d150e'),sn:.86,crW:1.14,crH:1.14},
 agriotherium:{...C3('#5c4a3a','#7d6955','#433528','#231b13'),muzzle:'#7f6b56',sn:.7,crW:1.15,crH:1.05,prof:'straight',ear:.7,cl:8,cw:1.8},
 shortfaced:{...C3('#5e4532','#80654d','#433122','#241a11'),muzzle:'#8f765a',sn:.55,crW:1.08,crH:1.08,prof:'dome',earT:1.15,cl:7.5},
 arctotherium:{...C3('#4a3627','#6a503c','#34261b','#1b130d'),sn:.6,crW:1.15,crH:1.1,cl:8.5,cw:1.9}};
const LOOKS=new Map();
function look(bear){const id=bear?.breed||'brown',key=id+'|'+(bear?.appearance?.coat||'');if(LOOKS.has(key))return LOOKS.get(key);
 const BA=window.BAER,Br=BA?.breed?.(id),L={...BAU[Br?.bauart||'G'],...(SORT[id]||{}),id,bauart:Br?.bauart||'G'};
 const own=BA?.COATS?.[id]&&bear?.appearance?.colors;// Sorte schon gebaut: ihre echten Fellfarben
 if(own){const c=bear.appearance.colors;for(const k of ['base','light','shade','dark','muzzle','claw'])if(c[k])L[k]=c[k];}
 L.col={base:L.base,light:L.light,shade:L.shade,dark:L.dark,muzzle:L.muzzle,claw:L.claw};
 const lg=rgb(L.leg),hell=lg[0]+lg[1]+lg[2]>450,tief=hell?[0x8a,0x7d,0x62]:[0,0,0];// helles Fell (Eisbär, Geisterbär): Schatten warmgrau statt schwarz
 L.paw={base:L.leg,light:hex(mixA(lg,[255,255,255],.14)),shade:hex(mixA(lg,tief,hell?.35:.3)),dark:hex(mixA(lg,tief,hell?.75:.6)),claw:L.claw};
 LOOKS.set(key,L);return L;}

// ---------------------------------------------------------------- Kopf von der Seite, Punkt für Punkt
const THROAT=[0x3a,0x15,0x12],PALATE=[0x6e,0x2a,0x25],TONGUE=[0xb6,0x5c,0x53],GUM=[0x84,0x34,0x2c],GUM2=[0x5e,0x1d,0x18],TOOTH=[0xe8,0xdc,0xc0],TOOTH2=[0xb5,0xa4,0x84],LIPC=[0x1a,0x12,0x10];
const BLOOD=[[0x8d,0x22,0x19],[0x5a,0x0e,0x0a],[0xa8,0x2c,0x20]];
// Maße des Kopfs je Sorte (Kopfeinheiten): Schädel, Backen, Schnauze (Ober- und Unterkante), Kiefergelenk, Auge, Ohren
function geo(L){if(L.geo)return L.geo;const sn=L.sn,tip=6.4+8*sn,crH=L.crH,crW=L.crW,ck=L.cheek||1,Hx=2.6+.6*(sn-1),Hy=2.7,jl=tip-1.2-Hx;
 const cr={x:-1.2,y:-1,rx:7.4*crW,ry:6.9*crH},ch={x:-.8,y:2.4,rx:6.6*crW*Math.sqrt(ck),ry:4.9*Math.pow(ck,.4)};
 const crTop=X=>{const u=(X-cr.x)/cr.rx;return Math.abs(u)>=1?cr.y:cr.y-cr.ry*Math.sqrt(1-u*u);};
 const x0=.6,yF=crTop(x0),yN=-2.5-.3*(1-sn);
 const prof=u=>L.prof==='dish'?1-Math.pow(1-u,2.1)*(1-.25*u):L.prof==='roman'?Math.pow(u,1.4):L.prof==='dome'?Math.min(1,.8*Math.pow(cl(u/.4),.8)+.2*u):Math.pow(u,.92);
 const top=X=>X<x0?crTop(X):yF+(yN-yF)*prof(cl((X-x0)/(tip-x0)));
 const lipY=X=>{const u=cl((X-Hx)/(tip-Hx));return Hy+.15-(Hy-1.05)*u+(L.lip?.5*u:0);};
 const ex=3.4+1.4*(sn-1)+(L.prof==='dome'?.3:0),ey=top(ex)+1.45*Math.min(crH,1.05);
 const er=2.5*L.ear,ea=-3.1-(L.earOut?.5:0),fa=ea+2.5;
 return L.geo={sn,tip,crH,crW,Hx,Hy,jl,top,lipY,cr,ch,crTop,eye:[ex,ey],er,ear:[ea,crTop(ea)+er*(L.earOut?.15:.32)-(L.earT-1)*1.1],far:[fa,crTop(fa)+er*.5-(L.earT-1)*1.1]};}
const jawTop=(G,x)=>G.lipY(G.Hx+x)-G.Hy+.02;
const jawBot=(G,L,x)=>{const f=jawTop(G,G.jl)+(L.lip?2.9:2.5);return 3.6+(f-3.4)*Math.pow(cl((x+2.5)/(G.jl+2.5)),1.1);};
// Lage im Kopf: 0 nichts, 1 Schädel/Backen, 2 Schnauze oben, 3 Unterkiefer, 4 Nase, 5 Rachen, 6 Gaumen, 7 Zunge, 8 Zahnfleisch, 9 Zahn, 10 Auge, 11 Ohr innen, 12 Ohr, 13 fernes Ohr, 14 Hals/Krause, 15 Lippe
// Drei Ebenen (Leistung): Oberkopf (einmal je Größe), Unterkiefer im eigenen Rahmen (einmal je Größe, beim Zeichnen um das Gelenk gedreht), Mundhöhle (klein, je Maulstufe).
function upperPart(L,G,X,Y,lp){const {tip,Hx,top,lipY,cr,ch}=G;
 const lipUp=X2=>lipY(X2)-lp*1.0*ease((X2-Hx-.6)/2.4)*(1-.35*ease((X2-(tip-1.6))/1.3));
 const mid=(top(tip)+lipY(tip))/2,hh=(lipY(tip)-top(tip))/2+.25,front=Y2=>tip+.3-1.0*((Y2-mid)/hh)**2;
 const nx=tip-.5,ny=top(tip)+1.25;if(((X-nx)/1.4)**2+((Y-ny)/1.3)**2<=1&&X<=front(Y)+.5)return 4;// Nasenleder
 const E=G.ear,er=G.er;if(((X-E[0])/er)**2+((Y-E[1])/(er*L.earT))**2<=1){const iq=((X-E[0]-.3*er)/(er*.5))**2+((Y-E[1]+.05*er)/(er*.58*L.earT))**2;return iq<=1&&!L.earDark&&Y<G.crTop(X)+.6?11:12;}
 let up=0;if(((X-cr.x)/cr.rx)**2+((Y-cr.y)/cr.ry)**2<=1||((X-ch.x)/ch.rx)**2+((Y-ch.y)/ch.ry)**2<=1)up=1;
 const lu=lipUp(X),ly=lipY(X);
 if(X>=.6&&X<=front(Y)&&Y>=top(X)&&Y<=lu)up=2;
 if(up){const ex=G.eye[0],ey=G.eye[1];if(((X-ex)/.9)**2+((Y-ey)/.78)**2<=1)return 10;
  if(X>Hx-.3&&X<tip-.1&&Y<=lu&&Y>lu-.32)return 15;
  if(Y<=lu||X<Hx-.3)return up;}
 const inX=X>Hx-.2&&X<tip-.15;
 if(inX&&Y>lu&&Y<=ly)return 8;
 if(inX&&Y>ly-.02){const xc=tip-2.55,yy=Y-ly;
  if(Math.abs(X-xc)<.5*(1-yy/1.9)&&yy<1.9)return 9;
  if(X>tip-1.75&&X<tip-.35&&yy<.6)return 9;
  for(let i=0;i<3;i++){const c=xc-1.35-1.15*i;if(c>Hx+.6&&Math.abs(X-c)<.38*(1-yy/.6)&&yy<.6)return 9;}}
 if(up)return 0;// unter der Lefze liegt der Unterkiefer (eigene Ebene)
 const F=G.far,fr=er*.92;if(((X-F[0])/fr)**2+((Y-F[1])/(fr*L.earT))**2<=1)return 13;
 const rr=L.ruff||0;if(X<0&&((X+4.6)/(5.2+1.6*rr))**2+((Y-2.4)/(6.2+1.5*rr))**2<=1)return 14;
 return 0;}
// Unterkiefer im eigenen Rahmen (x längs vom Gelenk, y nach unten): Fell, Unterlippe, untere Zähne (die Zunge liegt in der Mundhöhle)
function jawPart(L,G,jx,jy){const jl=G.jl,jt=jawTop(G,jx);
 if(jx>-3.2&&jx<=jl+.3&&jy>=jt&&jy<=jawBot(G,L,jx)){const jb=jawBot(G,L,jl),fm=(jt+jb)/2;if(!(jx>jl-.6&&(jx-(jl-.6))/.9>Math.sqrt(Math.max(0,1-((jy-fm)/((jb-jawTop(G,jl))/2+.05))**2))))return jy<jt+.32&&jx>-.6?15:3;}
 if(jx>.2&&jx<jl+.05&&jy<jt&&jy>jt-1.8){const xc=jl-1.45,yy=jt-jy;
  if(Math.abs(jx-xc)<.45*(1-yy/1.6)&&yy<1.6)return 9;if(jx>jl-.95&&jx<jl-.1&&yy<.55)return 9;
  for(let i=0;i<3;i++){const c=xc-1.3-1.15*i;if(c>.6&&Math.abs(jx-c)<.36*(1-yy/.55)&&yy<.55)return 9;}}
 return 0;}
// Fluss des Fells: vom Nasenrücken nach hinten, an der Stirn leicht hoch, an Backen und Kehle nach hinten unten
const flow=(X,Y)=>{const th=Math.PI-.55*cl(Y/4,-.8,1.3)+(X<-5?.25*cl((-5-X)/4):0);return [Math.cos(th),Math.sin(th)];};
const seedOf=L=>(L.id.length*31+L.id.charCodeAt(0)*7+L.id.charCodeAt(L.id.length-1)*13)|0;
// Eine Ebene malen: part(X,Y) liefert die Lage, (X,Y) in Kopfeinheiten des Rahmens der Ebene; jaw: Unterkiefer (Licht und Fluss im Kieferrahmen)
function paintLayer(L,G,pc,X0,Y0,X1,Y1,part,jaw){{const ax=jaw?G.Hx:0,ay=jaw?G.Hy:0;X0=Math.floor((X0+ax)*pc)/pc-ax;Y0=Math.floor((Y0+ay)*pc)/pc-ay;}// Raster aller Ebenen deckungsgleich
 const W=Math.ceil((X1-X0)*pc),H=Math.ceil((Y1-Y0)*pc),cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const q=cv.getContext('2d'),im=q.createImageData(W,H),d=im.data,P=new Uint8Array(W*H),sd=seedOf(L),{Hx,Hy,top,lipY,cr,tip}=G,eyeX=G.eye[0],eyeY=G.eye[1];
 for(let v=0;v<H;v++)for(let u=0;u<W;u++)P[v*W+u]=part(X0+(u+.5)/pc,Y0+(v+.5)/pc);
 // im Kieferrahmen liegt der Kiefer bei Hx,Hy; Fluss und Licht rechnen im Kopfrahmen bei geschlossenem Maul
 const HX=jaw?X=>X+Hx:X=>X,HY=jaw?Y=>Y+Hy:Y=>Y;
 const strand=(X,Y,muz)=>{const [fx,fy]=flow(X,Y),al=-(X*fx+Y*fy),ac=-X*fy+Y*fx,rw=Math.max(1,pc*(muz?.24:.3)),row=Math.floor(ac*pc/rw),Ln=Math.max(muz?2.6:3.6,pc*(muz?.7:1+.5*L.shag)),s=al*pc/Ln+hsh(sd+row*7.7)*3,col=Math.floor(s);return {n:hsh(sd+row*13.7+col*3.1),tk:s-col};};
 // ausgefranster Rand: Strähnen reichen in Flussrichtung über den Umriss hinaus (hinten, unten, an Krause und Ohren), je Reihe verschieden lang
 const FUR=p=>p===1||p===14||p===12||p===13||p===3,P2=P.slice();
 for(let v=1;v<H-1;v++)for(let u=1;u<W-1;u++){const k=v*W+u;if(P[k])continue;const X=HX(X0+(u+.5)/pc),Y=HY(Y0+(v+.5)/pc);if(!jaw&&X>Hx-1&&Y<3)continue;if(jaw&&Y<Hy+.5)continue;
  const [fx,fy]=flow(X,Y),st=strand(X,Y,false),len=(.35+L.shag*.75)*(.25+st.n*1.3)*pc*(1-.6*st.tk)*(jaw?.55:1);
  for(let s=1;s<=len;s++){const uu=Math.round(u-fx*s),vv=Math.round(v-fy*s);if(uu<0||vv<0||uu>=W||vv>=H)break;const pp=P[vv*W+uu];if(FUR(pp)){P2[k]=pp;break;}if(pp)break;}}
 const RAMP=c0=>{const c=rgb(c0);return [mixA(c,[0,0,0],.62),mixA(c,[0,0,0],.4),mixA(c,[0,0,0],.2),c,mixA(c,[255,255,255],.12),mixA(c,[255,255,255],.24)];};
 const furR=[rgb(L.dark),rgb(L.shade),mixA(rgb(L.base),rgb(L.shade),.5),rgb(L.base),mixA(rgb(L.base),rgb(L.light),.5),rgb(L.light)],muzR=RAMP(L.muzzle),mkR=L.mark?RAMP(L.mark):null,cF=L.frost?rgb(L.frost):null,cN=rgb(L.nose);
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){const k=v*W+u,p=P2[k];if(!p)continue;const X=HX(X0+(u+.5)/pc),Y=HY(Y0+(v+.5)/pc),tuft=!P[k];let c;
  if(p<=3||p>=12&&p<=14){const muz=p===2||p===3&&X>Hx+.5,st=strand(X,Y,muz);let lv;
   if(p===2){const t=top(X),b=lipY(X),ny=(Y-t)/(b-t+.01);lv=.75-1.4*ny;}
   else if(p===3)lv=-.2-cl((Y-Hy-.6)/2.4)*.7+(X>Hx?.2:0);
   else if(p===14)lv=-.5-cl((Y-2)/8)*.4+cl((X+8)/8)*.25;
   else if(p===13)lv=-.9;
   else if(p===12)lv=.2-(Y-G.ear[1])/G.er*.6;
   else{const nx=(X-cr.x)/cr.rx,ny=(Y-cr.y)/cr.ry;lv=.3*nx-.95*ny-.05;if(Y>2.2)lv-=.25*cl((Y-2.2)/3);}
   const de=Math.hypot((X-eyeX)/1.9,(Y-eyeY)/1.5);if(p<=2&&de<1){if(Y<eyeY-.6)lv+=.25*(1-de);else lv-=.35*(1-de);}// Braue hell, Augenhöhle dunkel
   let i=Math.round(2.7+lv*2.1+(st.n-.5)*(muz?.9:1.4)+(st.tk>.72?.45:0)-(tuft?.4:0));i=i<0?0:i>5?5:i;
   const tm=X-eyeX+.55*(Y-eyeY)+(L.eyeMuz?.7:0),mw=p===2||p===1&&L.eyeMuz?cl((tm+.3)/2.6):p===3?cl((X-Hx+.5)/3)*.85:0,mz=mw,isM=mz>0&&st.n<mz*1.1-.05;// Grenze schräg von der Stirn zum Mundwinkel, in Strähnen ausgefranst
   c=isM?muzR[i]:furR[i];
   if(cF&&st.n>.74&&st.tk>.62&&lv>-.45&&p!==13&&!isM)c=mixA(c,cF,.45);// Silberspitzen
   if(mkR&&(p===12||p===13)&&L.earDark)c=mkR[Math.max(0,i-(p===13?1:0))];
   if(mkR&&p<=2){const ex=X-eyeX,ey=Y-eyeY;
    if(L.spec){const r=Math.hypot(ex*.95,ey*1.05),wob=.4*hsh(sd+Math.round(Math.atan2(ey,ex)*4));if(r>1.2&&r<2.05+wob&&!(ex<-1.3&&ey>.4)||ey>.6&&ey<1.7+.6*hsh(sd+Math.round(X*2.5))&&ex>-.4&&ex<4.2-ey)c=mkR[i];}
    if(L.panda){const a=ex*Math.cos(.5)+ey*Math.sin(.5),b=-ex*Math.sin(.5)+ey*Math.cos(.5);if((a/2.5)**2+((b-.1)/1.5)**2<=1+(st.n-.5)*.3)c=mkR[Math.min(i,3)];}}
   if(p===13)c=mixA(c,furR[0],.35);}
  else if(p===4){const rx=(X-(tip-.5))/1.4,ry=(Y-(top(tip)+1.25))/1.3;c=cN;if(ry<-.4&&rx<.4&&rx>-.6)c=mixA(cN,[255,255,255],.22);if(ry<-.6&&rx>-.25&&rx<.12)c=mixA(cN,[255,255,255],.42);
   if(rx>.2&&ry>-.1&&ry<.55)c=mixA(cN,[0,0,0],.65);if(ry>.7||rx<-.75)c=mixA(cN,[0,0,0],.35);}
  else if(p===10){const rx=(X-eyeX)/.9,ry=(Y-eyeY)/.78;c=rx*rx+ry*ry>.5?[0x2e,0x1c,0x12]:[0x0b,0x07,0x05];if(L.bauart==='H'||L.bauart==='D'||L.bauart==='B')c=[0x0b,0x07,0x05];if(rx>0&&rx<.6&&ry<-.05&&ry>-.7)c=[0xf2,0xe8,0xd8];}
  else if(p===11)c=mixA(furR[0],[0x6a,0x44,0x3a],.25);
  else if(p===15)c=LIPC;else if(p===8)c=(u+v*3)%5===0?GUM2:GUM;
  else if(p===9)c=(u+v)%4===0?TOOTH2:TOOTH;
  else if(p===7)c=TONGUE;
  const i4=k*4;d[i4]=c[0];d[i4+1]=c[1];d[i4+2]=c[2];d[i4+3]=255;}
 // dunkler Rand an Kinn, Kehle und Schnauze, damit der Kopf vor dem Opfer steht (nicht an den Fellspitzen)
 for(let v=1;v<H-1;v++)for(let u=1;u<W-1;u++){const k=v*W+u,p=P2[k];if(!(p===2||p===3||p===15)||!P[k])continue;if(!P2[k+W]||!P2[k+1]){const i4=k*4;d[i4]=d[i4]*.5|0;d[i4+1]=d[i4+1]*.5|0;d[i4+2]=d[i4+2]*.5|0;}}
 q.putImageData(im,0,0);return {cv,P:P2,W,H,ox:-X0*pc,oy:-Y0*pc,X0,Y0,pc};}
// Blut als eigene dünne Schicht über Lefzen, Zähnen, Kinn (Stufe 0,1 … 0,4); am Kiefer tropft es vom Kinn
function bloodLayer(L,G,S,bq,jaw){const cv=document.createElement('canvas');cv.width=S.W;cv.height=S.H;const q=cv.getContext('2d'),im=q.createImageData(S.W,S.H),d=im.data,sd=seedOf(L)*3,{W,H,P,X0,Y0,pc}=S;
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){const p=P[v*W+u];if(!(p===15||p===9||p===3||p===2))continue;const X=X0+(u+.5)/pc,Y=Y0+(v+.5)/pc;let w=1;
  if(jaw){if(p===3)w=X<0?0:1-(Y-jawTop(G,X))/1.4;}else{if(p===3)continue;if(p===2)w=X>G.Hx?1-(G.lipY(X)-Y)/1.6:0;}
  const bn=hsh(sd+u*1.7+Math.floor(v/2)*7.3);if(w>0&&bn<bq*(p===2?.55:1.8)*w){const c=BLOOD[(bn*31|0)%3],i4=(v*W+u)*4;d[i4]=c[0];d[i4+1]=c[1];d[i4+2]=c[2];d[i4+3]=255;}}
 if(jaw&&bq>.15)for(let i=0;i<3;i++){const X=1.2+i*1.7+hsh(sd+i)*.8,u=Math.round((X-X0)*pc);if(u<0||u>=W)continue;let v0=-1;for(let v=H-1;v>0;v--){const pp=P[v*W+u];if(pp===3||pp===15){v0=v;break;}}if(v0<0)continue;
  const n=Math.round(bq*pc*4*(.5+hsh(sd+i*3)));for(let j=1;j<=n&&v0+j<H;j++){const i4=((v0+j)*W+u)*4,c=BLOOD[j%2];d[i4]=c[0];d[i4+1]=c[1];d[i4+2]=c[2];d[i4+3]=255;}}
 q.putImageData(im,0,0);return cv;}
// Mundhöhle je Maulstufe: nur das kleine Feld zwischen Oberkiefer und gedrehtem Unterkiefer (Rachen hinten und unten, Gaumen oben, Zunge auf dem Kieferboden); Schlüsselfarben
function cavity(L,G,pc,m){const an=m*.72,ca=Math.cos(an),sa=Math.sin(an),{Hx,Hy,jl,tip,lipY}=G,X0=Math.floor((Hx-1.4)*pc)/pc,X1=tip,Y0=Math.floor((Hy-2.2)*pc)/pc,Y1=Hy+jl*sa+1,W=Math.max(1,Math.ceil((X1-X0)*pc)),H=Math.max(1,Math.ceil((Y1-Y0)*pc));
 const cv=document.createElement('canvas');cv.width=W;cv.height=H;const q=cv.getContext('2d'),im=q.createImageData(W,H),d=im.data;
 for(let v=0;v<H;v++)for(let u=0;u<W;u++){const X=X0+(u+.5)/pc,Y=Y0+(v+.5)/pc,ly=lipY(X);if(X<Hx-1.1||X>tip-.15||Y<=ly-.2)continue;const dx=X-Hx,dy=Y-Hy,jx=dx*ca+dy*sa,jy=-dx*sa+dy*ca;
  const jt=jawTop(G,jx);if(jy>=jt+.1||jx<-1.2||jx>jl+.1)continue;const c=m>.2&&jy>jt-.9&&jx>.5&&jx<jl-1?TONGUE:X<Hx+1.5?THROAT:Y<ly+.9?PALATE:THROAT,i4=(v*W+u)*4;d[i4]=c[0];d[i4+1]=c[1];d[i4+2]=c[2];d[i4+3]=255;}
 q.putImageData(im,0,0);return {cv,X0,Y0,pc};}
const pcQ=pc=>Math.max(1,Math.round(pc*4)/4);// Größe in Viertelstufen: wenige Bilder je Bär
// Oberkopf und Unterkiefer werden erst gemalt, wenn sie gebraucht werden (oder vorher in Leerlaufpausen über prewarm)
function layers(L,pc,lp){const G=geo(L),key=pc+'|'+lp;L.lay??=new Map();let S=L.lay.get(key);if(!S){if(L.lay.size>12)L.lay.clear();
 const rr=L.ruff||0,X0=-11.5-1.8*rr-L.shag*1.2,Y0=-11.5-(L.earT-1)*2.5-(L.earOut?1:0),U={};
 S={get up(){return U.up??=paintLayer(L,G,pc,X0,Y0,G.tip+1,G.Hy+5+1.6*rr+L.shag,(X,Y)=>upperPart(L,G,X,Y,lp),false);},
  get jaw(){return U.jaw??=paintLayer(L,G,pc,-3.6,-2.6,G.jl+.6,4.6+L.shag*.6,(x,y)=>jawPart(L,G,x,y),true);},U,cav:new Map(),bl:new Map()};L.lay.set(key,S);}
 return S;}
// Vormalen in Leerlaufpausen (je Pause eine Ebene), damit die erste Nahaufnahme nicht ruckelt: pcs = erwartete Größen
const QUEUE=[];let busy=false;
const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:1500}):f=>setTimeout(f,50);
function pump(){if(!QUEUE.length){busy=false;return;}busy=true;idle(()=>{const t0=performance.now();while(QUEUE.length&&performance.now()-t0<12)QUEUE.shift()();pump();});}
function prewarm(L,pcs,lp=1){if(OFF)return;for(const p0 of pcs){const S=layers(L,pcQ(p0),lp);if(!S.U.up)QUEUE.push(()=>S.up);if(!S.U.jaw)QUEUE.push(()=>S.jaw);}if(!busy)pump();}
function bloodOf(L,S,bq){let B=S.bl.get(bq);if(!B){const G=geo(L);B={up:bloodLayer(L,G,S.up,bq,false),jaw:bloodLayer(L,G,S.jaw,bq,true)};S.bl.set(bq,B);}return B;}
// In den Kopfrahmen der Zeichenfläche legen (c ist schon auf Kopfeinheiten gestellt, pc = Bildpunkte je Einheit): Höhle, gedrehter Unterkiefer, Oberkopf, Blut
function drawHead(c,L,pc0,f,blood){const G=geo(L),pc=pcQ(pc0),m=Math.round(cl(f.mouth||0)*16)/16,lp=Math.round(cl(f.lip||0)*4)/4,bq=Math.round(cl(blood||0,0,.4)*10)/10,S=layers(L,pc,lp);
 const put=(T,cv)=>c.drawImage(cv||T.cv,-T.ox/pc,-T.oy/pc,T.W/pc,T.H/pc);c.save();c.imageSmoothingEnabled=false;
 if(m>.02){let C=S.cav.get(m);if(!C){C=cavity(L,G,pc,m);S.cav.set(m,C);}c.drawImage(C.cv,C.X0,C.Y0,C.cv.width/pc,C.cv.height/pc);}
 const B=bq>0?bloodOf(L,S,bq):null;
 c.save();c.translate(G.Hx,G.Hy);c.rotate(m*.72);put(S.jaw);if(B)put(S.jaw,B.jaw);c.restore();
 put(S.up);if(B)put(S.up,B.up);c.restore();}
// Ganzer Kopf als ein Bild (Vorschau, Abnahmebilder)
function headSprite(L,pc,f,blood){const G=geo(L),rr=L.ruff||0,X0=-11.5-1.8*rr-L.shag*1.2,Y0=-11.5-(L.earT-1)*2.5-(L.earOut?1:0),W=Math.ceil((G.tip+2-X0)*pc),H=Math.ceil((14+1.6*rr+L.shag-Y0)*pc),cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const c=cv.getContext('2d');c.translate(-X0*pc,-Y0*pc);c.scale(pc,pc);drawHead(c,L,pc,f,blood);return {cv,ox:-X0*pc,oy:-Y0*pc,pc};}
window.BAER_NAH={look,head:headSprite,drawHead,prewarm,geo,off:OFF};
})();
