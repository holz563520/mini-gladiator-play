'use strict';
// WAS DIE DATEI TUT: „Choose your Lanista“ (INTRO_FAHRPLAN.md, VB5-1): sein Gesicht groß bei Kerzenlicht, dazu Haut, Haar, Bart, Gesicht, Name, Roll und „This is me“. Danach die Verjüngung (Sequenz „jung“): Kerze aus, im Dunkeln wird genau
// dieses Gesicht wieder 18, nur die Augen bleiben stehen. Läuft im Rahmen vorgeschichte.html.
// · Gesicht, Frisuren, Bärte und Farben kommen aus 1.0 (face-shots.js, data.js). Hier nur: zehn feste Gesichter (GESICHTER), Zeichen des Alters (alter) und Augen, die dem Finger folgen (augen).
// · Dass ihm ein Arm fehlt, verrät die Auswahl nicht: es ist nur der Kopf zu sehen, die Schultern liegen im Dunkeln.
// · Ergebnis: VG.held = {wahl, alt, jung, name}. alt = Gladiator mit 40, jung = derselbe mit 18, beide fürs Zeichnen mit den 1.0-Figuren. Gespeichert wird im Spiel (ankunft.js, Nachricht 'lanista' an die Seite).
(()=>{
const VG=window.VG,{cl,sm,mix,rampe,hsh,mk,F,mixHex,$,B,G,TAU}=VG,M=window.MG;
const TX={titel:'Choose your Lanista',haut:'Skin',haar:'Hair',bart:'Beard',gesicht:'Face',name:'Your name',wurf:'Roll',los:'This is me',vor:'previous',nach:'next'};
const FRISUR=['Cropped','Short','Swept back','Long','Long, tied','Stubborn','Fringe','None left','Ponytail','Curls','Going','Braids'],BART=['Clean','Stubble','Full','Chin','Moustache','Pointed','Sideburns','Long'];
const NAMEN=['Marcus','Titus','Gaius','Quintus','Decimus','Lucius','Servius','Cassius','Varro','Drusus','Otho','Nero','Brutus','Galba','Sulla','Crassus','Festus','Rufus','Silvanus','Corvus'];
// Zehn Gesichter: Züge aus 1.0 (M.faceTraits), dazu Name, Nasenbruch und drei Narben aus NARBE
const T=(n,seed,z,narben,nase)=>({n,seed:'lanista-'+seed,z,narben,nase});
const GESICHTER=[T('Honest','a1',{iris:'#6f8a62',brow:1,chin:2,cheek:true},[0,3,5]),T('Tax man','b4',{iris:'#7f93a3',brow:0,browArch:true,nose:0,chin:1,mouth:'firm'},[1,4,5]),T('Broken','c2',{iris:'#74583a',brow:2,browLow:true,nose:2,chin:2},[2,3,4],{type:'zickzack',dir:-1,k:.8,bend:-.8}),T('Noble','d7',{iris:'#5f7fa8',brow:1,nose:3,chin:3,cheek:true},[0,4,5]),T('Butcher','e3',{iris:'#5e4a34',brow:2,nose:2,chin:2,chubby:true},[1,2,3]),
 T('Survivor','f9',{iris:'#8a9a5a',brow:1,browLow:true,chin:3,cheek:true,cauli:true},[0,2,4],{type:'schief',dir:1,k:.7,bend:.7}),T('Gambler','g5',{iris:'#86683a',brow:1,browArch:true,chin:0,nose:1,gap:1},[1,3,5]),T('Ox','h8',{iris:'#63543f',brow:3,browLow:true,ridge:true,chin:2,nose:2},[2,4,5]),T('Poet','k6',{iris:'#7aa0a0',brow:0,nose:0,chin:1,size:2},[0,3,4]),T('Creditor','m1',{iris:'#9aa0a8',brow:2,browArch:true,nose:3,chin:2,mouth:'firm'},[1,2,5],{type:'hoecker',dir:1,k:.8,bend:.8})];
{const alt=M.faceTraits,N=alt.neutral,A=GESICHTER.map(f=>Object.freeze({...N,...f.z,eyeBags:true})),J=GESICHTER.map(f=>Object.freeze({...N,...f.z,cheek:false,chubby:false,cauli:false,doubleChin:false,ridge:false,browLow:false,brow:Math.min(1,f.z.brow??1),mouth:'line'})),neu=g=>{const m=g?.appearance?.mark;return m==='lanista'?A[g.appearance.kopf]:m==='lanista-jung'?J[g.appearance.kopf]:alt(g);};Object.assign(neu,alt);neu.neutral=N;M.faceTraits=neu;}

// ---------- Person ----------
let W={haut:2,haar:1,frisur:2,bart:2,kopf:0,name:''};
const zufall=n=>Math.floor((VG.TEST?VG.R():Math.random())*n);
const wuerfeln=()=>{const n=W.name;W={haut:zufall(M.skinPalette.length),haar:zufall(M.hairPalette.length),frisur:zufall(FRISUR.length),bart:zufall(BART.length),kopf:zufall(GESICHTER.length),name:n&&!NAMEN.includes(n)?n:NAMEN[zufall(NAMEN.length)]};};
const GRAU='#a39c90';
function person(jung,stufe={}){const f=GESICHTER[W.kopf],[skin,shade]=M.skinPalette[W.haut],hair=M.hairPalette[W.haar],kahl=[7,10].includes(W.frisur);// mit 18 hat er noch Haare
 const o={skin:jung?mixHex(skin,'#f0c8a0',.08):mixHex(skin,'#8a5a3c',.07),shade,hair:stufe.grau===false||jung?hair:mixHex(hair,GRAU,.3),style:jung&&kahl?1:W.frisur,beard:stufe.bart??(jung?0:W.bart),cloth:'#6a4a34',voice:1,faceSeed:f.seed,mark:jung?'lanista-jung':'lanista',kopf:W.kopf};
 const g=VG.mensch({look:o,height:184,weight:jung?74:92,id:'lanista',name:W.name||'Marcus'});g.age=jung?18:40;g.nose=!jung&&f.nase?{...f.nase}:undefined;return g;}

// ---------- Gesicht ----------
// Alles im kleinen Bild 160 × 104 wie face-shots.js; o.haut = Alter 0–1 (Falten), o.narbe = Narben 0–1 (schließen sich von den Enden her), o.grau = graue Strähnen, o.blick = [x,y] wohin er sieht
const mass=seed=>{let s=2166136261;for(const c of String(seed))s=Math.imul(s^c.charCodeAt(0),16777619);s>>>=0;return [.96+(s%9)*.01,.98+((s>>>5)%5)*.01];};
// Narben als Punktfolgen in Kopfkoordinaten (Augenhöhe 27, Mund 51), nie über ein Auge
const NARBE=[[[-23,34],[-20,38],[-17,42],[-13,46]],[[17,10],[18,13],[16,16],[18,20]],[[8,46],[10,49],[9,53],[11,57]],[[22,33],[19,37],[20,41],[17,45]],[[-13,10],[-11,12],[-12,15],[-10,18]],[[-6,53],[-9,56],[-8,60]]];
function zeichen(q,Z,t,yaw,g,o){const [sx,sy]=mass(g.appearance.faceSeed),cx=80+Math.round(yaw*4),X=(x,f=1)=>cx+x*sx+(f?yaw*5:0),Y=y=>10+y*sy,ap=g.appearance,P=(x,y,w,h,c,f)=>Z.r(X(x,f),Y(y),w*sx,h*sy,c),tief=mixHex(ap.shade,'#3b2523',.3),falte=mixHex(ap.skin,ap.shade,.75),hell=mixHex(ap.skin,'#f6d2a0',.35);
 const A=o.haut||0;if(A>0){q.globalAlpha=A;P(-13,10,24,1,falte);P(-10,14,20,1,falte);P(-9,15,16,1,hell);P(-1,17,1,4,falte);P(2,18,1,3,falte);// Stirn
  for(const s of [-1,1]){P(s<0?-26:23,26,3,1,tief);P(s<0?-26:23,30,3,1,falte);P(s<0?-25:23,33,2,1,falte);for(const [x,y] of [[8,43],[10,45],[12,47],[13,50]])P(s*x-(s<0?1:0),y,1,3,falte);}q.globalAlpha=1;}
 const gr=o.grau||0;if(gr>0&&ap.style!==7){const H=mixHex(ap.hair,'#d8d2c6',.6);q.globalAlpha=gr;for(const s of [-1,1])for(let i=0;i<7;i++)if(hsh(i*3+s*7)<.8)P(s<0?-26+(i&1):24-(i&1),11+i*2,2,1,H,0);if([2,3,4,6,8].includes(ap.style))for(let i=0;i<6;i++)P(-16+i*6,-1+hsh(i)*4,3,1,H,0);if([2,5,7].includes(ap.beard))for(let i=0;i<9;i++)P(-7+i*1.8,57+hsh(i*5)*5,1,2,H);q.globalAlpha=1;}
 const na=o.narbe||0;if(na>0)for(const i of GESICHTER[W.kopf].narben){const L=NARBE[i],n=(L.length-1)*4;for(let j=0;j<=n;j++){if(Math.abs(j/n-.5)*2>na)continue;const k=Math.min(L.length-2,Math.floor(j/4)),u=j/4-k,x=mix(L[k][0],L[k+1][0],u),y=mix(L[k][1],L[k+1][1],u);P(x+1,y,1,1,tief);P(x,y,1,1,mixHex(ap.skin,'#ffd9c8',.6));}}
 if(o.blick)augen(q,P,t,yaw,g,o);}
// Augapfel und Iris neu gesetzt: dieselbe Lage und Größe wie in face-shots.js (eye), nur die Blickrichtung kommt von hier
const OFFEN={calm:1,confident:.75,determined:.8,nervous:1.1,scared:1.35};
function augen(q,P,t,yaw,g,o){const op=OFFEN[o.mood||'calm'];if(!op||(t%4.4)<.12)return;const Z=M.faceTraits(g),gap=Z.gap||0,[bx,by]=o.blick;
 for(const far of [false,true]){const x=far?9+gap:-22-gap,w=(far?10:12)+(Z.size-1),eh=Math.max(1,Math.round(op*3)+(Z.size===2?1:0)),yy=27,ix=x+Math.floor(w/2)-1+cl(Math.round(bx*3),-3,3),iy=yy+1+Math.max(0,Math.floor((eh-3)/2))+(by<-.45&&eh>2?-1:by>.45&&eh>3?1:0),ih=Math.min(3,eh);
  P(x+1,yy+1,w-2,eh,'#c6b89c');P(x+2,yy+1,w-4,Math.max(1,eh-1),'#e0d4b7');P(ix,iy,3,ih,Z.iris);P(ix+1,iy,1,ih,'#1c1f1a');P(ix,iy,1,1,'#f5efcf');P(x,yy,w,1,mixHex(g.appearance.shade,'#3b2523',.4));P(x+w-1,yy+1,1,eh,mixHex(g.appearance.shade,'#3b2523',.4));}}
const FW=160,FH=104,uz=t=>1/(1.12*(1+.07*sm(t/5)));// hebt den eingebauten Zug ins Bild auf: genau ein Bildpunkt je Kunstpunkt
function gesicht(c,g,o,t){const x=c.getContext('2d');M.faceShot.paint(x,FW,FH,{g,team:2,scar:false,shake:0,clear:true,talk:0,_sprech:true,mood:'calm',yaw:0,...o,zoom:uz(t),onHead:(q,Z,t2,yaw)=>zeichen(q,Z,t2,yaw,g,o)},t);x.setTransform(1,0,0,1,0,0);return c;}

// ---------- Kerzenzimmer ----------
let zimmer=null;
// Bild auf der Bühne: s Bildpunkte je Kunstpunkt, Kopfmitte bei (mx,my)
let HOEHE=.358;// Höhe der Kopfmitte im Hochformat; im Dunkeln rückt er zur Bildmitte
let FOK=0;// 0 = Kopfmitte, 1 = sein linkes Auge: dorthin zieht die Kamera am Schluss
function ort(zug=1){const h=VG.hoch(),{W:w,H}=B,s=(h?Math.min(w/84,H*.5/92):Math.min(H/98,w*.5/92))*zug;const fx=mix(80,94,FOK),fy=mix(51,40,FOK);return {s,x:(h?w*.5:w*mix(.27,.5,FOK))-fx*s,y:h?H*mix(HOEHE,.46,FOK)-fy*s:H*.5-(fy-1)*s,h};}
function zimmerBild(){const {W:w,H}=B,k=w+'x'+H;if(zimmer?.fuer===k)return zimmer;const p=Math.max(2,Math.round(ort().s/1.5)),c=mk(w/p,H/p),g=c.getContext('2d');c.fuer=k;c.p=p;F(g,0,0,c.width,c.height,'#1a100b');
 for(let y=0,r=0;y<c.height;y+=13,r++)for(let x=-(r&1)*14;x<c.width;x+=28){const n=hsh(x*.7+r*31);F(g,x+1,y+1,26,11,n<.3?'#2a1b13':n<.7?'#322117':'#3b281b');F(g,x+1,y+1,26,1,'#4a3424');if(n>.86)F(g,x+6+n*9,y+5,6,1,'#1a100b');}
 // Strichliste an der Wand, ganz nebenbei
 const h=VG.hoch(),x0=h?c.width*.05:c.width*.03,y0=c.height*(h?.2:.16);for(let i=0;i<4;i++)for(let j=0;j<5;j++){const x=x0+i*13,y=y0;if(j<4)F(g,Math.round(x+j*2),Math.round(y+hsh(i*5+j)*2),1,8,'#120a07');else for(let q=0;q<10;q++)F(g,Math.round(x-1+q),Math.round(y+7-q*.7),1,1,'#120a07');}
 return zimmer=c;}
// Die Kerze steckt in einem alten Schädel (VB5-12). 27 × 29 Punkte, linke Hälfte gezeichnet und gespiegelt: O Rand, B/b Knochen, S Augenhöhle, N Nase, T Zahn, t Lücke. Dazu Wachs (W/w), ein Sprung (c) und ein Schneidezahn aus Gold (G/g)
const SCHAEDEL=['.........OOOOO','......OOObbbbB','....OObBBBBBBB','...ObBBBBBBBBB','..ObBBBBBBBBBB','..OBBBBBBBBBBB','.ObBBBBBBBBBBB','.ObBBBBBBBBBBB','.ObBBBBBBBBBBB','.ObBBbbbbbBBBB','.ObBbSSSSSbBBB','.ObbSSSSSSSbBB','..ObSSSSSSSbBB','..ObSSSSSSSbBN','..OBbSSSSSbBNN','..OBBbbbbbBBNN','...ObBBBBBBNNN','...OObBBBBBbNb','.....OObBBBBbb','......OObbbbbb','......OtTTtTTt','......OtTTtTTt','......OtTTtTTt','......Ottttttt','.....ObtTTtTTt','.....ObtTTtTTt','.....ObBBBBBBB','......ObBBBBBB','.......OOOObbb'],
 WACHS=[[8,18,0,1],[7,19,1,2],[6,7,2,9],[9,10,2,17],[12,13,2,6],[16,16,2,5],[18,19,2,13],[20,20,2,21],[21,21,4,8]],KFARBE={O:'#4e3a22',B:'#dcc48a',b:'#b3965e',S:'#150b09',N:'#1a0e0b',T:'#eadbaa',t:'#352416',W:'#f4e8c6',w:'#cdb98a',c:'#6b5230',G:'#ffc83c',g:'#c8841a'};
let SK0=null;const SKB=[];function schaedelBild(n){if(SKB[n])return SKB[n];if(!SK0){SK0=SCHAEDEL.map(z=>[...z,...[...z].reverse().slice(1)]);for(const [x0,x1,y0,y1] of WACHS)for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(SK0[y][x]!=='.'||y<3)SK0[y][x]=x===x1&&x1>x0||y===y1?'w':'W';for(const [x,y] of [[22,5],[22,6],[23,7],[22,8],[23,9]])SK0[y][x]='c';for(const y of [20,21,22]){SK0[y][14]='G';SK0[y][15]=y===22?'g':'G';}}
 /* dieselben sieben Lichtstufen wie im Gesicht, das Licht sitzt über dem Scheitel; die Höhlen bleiben immer dunkel */const c=mk(27,29),g=c.getContext('2d'),zu=[-.35,0,.35,2.2,4.2,6.1][n];for(let y=0;y<29;y++)for(let x=0;x<27;x++){const k=SK0[y][x];if(k==='.')continue;const nx=(x-13)/13,ny=(y-13)/15,hell='SN'.includes(k)?0:Math.max(0,Math.min(6,Math.round(6.7-Math.hypot(x-13,(y+8)*.85)*.09-ny*.8-Math.pow(Math.abs(nx),2)*1.9+(k==='G'?1.2:'Ww'.includes(k)?.5:0)+BAY[(y&3)*4+(x&3)]*.7-zu))),L=WARM[hell],q=VG.rgb(KFARBE[k]).map((v,i)=>Math.min(255,v*L[i])|0);F(g,x,y,1,1,'SN'.includes(k)?(n>3?'#060404':KFARBE[k]):`rgb(${q})`);}
 return SKB[n]=c;}
const ZAHN=[1,-8.5];// Mitte des Goldzahns, vom Fuß aus
// Fuß (Kinn) bei x,y; k Flamme 0–1; die Kerze steckt oben in der Schädeldecke
function kerze(x,y,s,t,k,wind){flachS();G.translate(Math.round(x),Math.round(y));G.scale(s,s);const f0=flackern(t);
 G.drawImage(schaedelBild(k<=.02?5:k<.4?4:k<.8?3:1+Math.round(-f0)),-13.5,-29);
 const O=-29;F(G,-4,O-8,8,10,k>.02?'#d9c9a2':'#2a2018');if(k>.02){F(G,-4,O-8,2,10,'#f2e7c8');F(G,3,O-7,1,9,'#a8946a');F(G,-5,O-5,1,6,'#d9c9a2');F(G,4,O-6,1,5,'#c8b688');F(G,-2,O-8,4,1,'#fff6d8');}F(G,0,O-10,1,2,'#1a100b');
 if(k>.02){const fl=f0;for(let i=0;i<11*k;i++){const u=i/11,b=Math.sin(Math.min(1,u*1.5+.25)*Math.PI*.9)*2.6*k,o=wind*u*u*9+fl*u*u*1.4;F(G,.5+o-b,O-11-i,Math.max(1,b*2),1.1,i<2?'#5a78c8':u<.35?'#fff0b0':u<.7?'#ffc04a':'#e8762a');}
  /* ab und zu fängt der Goldzahn das Flackern: ein kleiner Stern, zwei Größen */const z=(t+1.2)%2.9;if(z<.34){const r=z<.09||z>.25?1:2;F(G,ZAHN[0],ZAHN[1]-r,1,r*2+1,'#ffe9a0');F(G,ZAHN[0]-r,ZAHN[1],r*2+1,1,'#ffe9a0');F(G,ZAHN[0],ZAHN[1],1,1,'#ffffff');if(r>1)for(const q of [-1,1]){F(G,ZAHN[0]+q,ZAHN[1]+q,1,1,'#ffb43a');F(G,ZAHN[0]+q,ZAHN[1]-q,1,1,'#ffb43a');}}}
 else if(k>=0)F(G,0,O-11,1,1,t%1<.5?'#c8461e':'#7a2a14');flachS();}
// Nachglimmen: Das Licht ist aus, der Goldzahn glüht als Letztes, in vier festen Stufen. k 1 … 0
function zahnGlut(x,y,s,k){const n=Math.ceil(k*4);if(n<=0)return;flachS();G.translate(Math.round(x),Math.round(y));G.scale(s,s);const C=[['#3a1c08','#241004'],['#8a4a10','#4a2408'],['#d88a20','#7a4410'],['#ffd45a','#b8701a']][n-1];F(G,.5,-9,2,2,C[0]);F(G,.5,-7,2,1,C[1]);if(n>2){F(G,-.5,-8,1,1,C[1]);F(G,2.5,-8,1,1,C[1]);F(G,.5,-10,2,1,C[1]);}if(n>3)F(G,.5,-9,1,1,'#fff6d0');flachS();}
const flachS=()=>VG.flach();
let rauch=[];const KX=L=>L.h?107.5:117,KYL=L=>L.h?102:97.5;// Fuß des Schädels im Gesichtsbild
// Licht in festen Stufen wie in vorgeschichte-10.js (belichten), nie ein weicher Verlauf (VB5-11, Wunsch Thomas: alles Pixelgrafik): je Bildpunkt eine von sieben Helligkeiten, an den Grenzen gerastert.
// WARM = Kerze rechts unten, KALT = Licht des Herzschlags links oben. Flackert die Kerze, wandern nur die Grenzen der Stufen
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47),flackern=t=>Math.sin(t*11)*Math.sin(t*7.3);
const WARM=[[.05,.035,.04],[.17,.10,.075],[.34,.215,.14],[.54,.36,.23],[.76,.54,.35],[.95,.74,.50],[1.12,.95,.70]],KALT=[[.03,.032,.045],[.09,.11,.16],[.19,.23,.31],[.33,.39,.50],[.49,.57,.69],[.66,.75,.87],[.84,.92,1.04]];
let LB=null,LBI=null,FELD=null;function beleuchten(c,warm,kalt,t){if(!LB){LB=mk(FW,FH);LBI=LB.getContext('2d').createImageData(FW,FH);FELD=[new Float32Array(FW*FH),new Float32Array(FW*FH)];for(let y=0,i=0;y<FH;y++)for(let x=0;x<FW;x++,i++){const b=BAY[(y&3)*4+(x&3)]*.5,/* zu den Schultern hin versinkt er im Dunkeln */u=cl((y-74)/24)*6.4;FELD[0][i]=(1.34-Math.hypot(x-110,(y-76)*.9)/90)*6+b-u;FELD[1][i]=(1.2-Math.hypot(x-66,(y-22)*.95)/78)*6+b-u;}}
 const D=new Uint32Array(c.getContext('2d').getImageData(0,0,FW,FH).data.buffer),O=new Uint32Array(LBI.data.buffer),kt=kalt>warm,L=kt?KALT:WARM,A=FELD[kt?1:0],st=kt?kalt:warm,zu=(1-st)*6.4-(kt?0:flackern(t)*.22);
 for(let i=0;i<O.length;i++){const v=D[i];if((v>>>24)<120){O[i]=0;continue;}let n=Math.round(A[i]-zu);n=n<0?0:n>6?6:n;const k=L[n],r=(v&255)*k[0],g=(v>>8&255)*k[1],b=(v>>16&255)*k[2];O[i]=st<=0?0xff060407:0xff000000|(b>255?255:b)<<16|(g>255?255:g)<<8|(r>255?255:r);}
 LB.getContext('2d').putImageData(LBI,0,0);return LB;}
// Das Zimmer in denselben Stufen, für jede Flamme (drei Größen im Flackern, zwei im Verlöschen) einmal gerechnet
let ZL=null;function zimmerLicht(L,stufe){const Z=zimmerBild(),{W:w,H}=B,k=Z.fuer;if(ZL?.fuer!==k){ZL=[];ZL.fuer=k;ZL.roh=new Uint32Array(Z.getContext('2d').getImageData(0,0,Z.width,Z.height).data.buffer.slice(0));}if(ZL[stufe])return ZL[stufe];
 const c=mk(Z.width,Z.height),g=c.getContext('2d'),im=g.createImageData(c.width,c.height),O=new Uint32Array(im.data.buffer),kx=(L.x+KX(L)*L.s)/Z.p,ky=(L.y+70*L.s)/Z.p,R0=L.s*105/Z.p,y0=(L.y+74*L.s)/Z.p,y1=(L.y+101*L.s)/Z.p,zu=[-.2,0,.2,2.2,4.2][stufe],rechts=L.h?1e9:(L.x+FW*L.s)/Z.p,LW=[[.05,.04,.045],[.14,.085,.065],[.27,.165,.11],[.45,.28,.17],[.68,.44,.27],[.92,.64,.4],[1.2,.9,.58]];
 for(let y=0,i=0;y<c.height;y++)for(let x=0;x<c.width;x++,i++){const v=ZL.roh[i],b=BAY[(y&3)*4+(x&3)]*.55,q=Math.max(0,1.14-Math.hypot(x-kx,y-ky)/R0),u=x<rechts?cl((y-y0)/(y1-y0))*6.4:0,n=Math.max(0,Math.min(6,Math.round(q*6+b-zu-u))),m=LW[n];O[i]=n===0&&u>5?0xff060407:0xff000000|Math.min(255,(v>>16&255)*m[2])<<16|Math.min(255,(v>>8&255)*m[1])<<8|Math.min(255,(v&255)*m[0]);}
 g.putImageData(im,0,0);return ZL[stufe]=c;}

// ---------- Auswahl ----------
let A=null,uhr=0,ziel=[0,0],blick=[0,0],yaw=0,laune='calm',launeBis=0,bildA=mk(FW,FH,{willReadFrequently:true}),zeiger=0,nick=0;
const neu=()=>{A=person(false);};
function zeigen(){wuerfeln();neu();const e=$('vgWahl');e.hidden=false;const K=(n,k)=>`<div class="vgStep"><small id="vgL${k}"></small><div><button type="button" data-k="${k}" data-d="-1" aria-label="${n}, ${TX.vor}">‹</button><button type="button" data-k="${k}" data-d="1" aria-label="${n}, ${TX.nach}">›</button></div></div>`,P=(k,L,n)=>`<div class="vgFarben" role="group" aria-label="${n}">${L.map((f,i)=>`<button type="button" data-k="${k}" data-v="${i}" style="--f:${f}" aria-label="${n} ${i+1}"></button>`).join('')}</div>`;
 e.innerHTML=`<h1>${TX.titel}</h1>${P('haut',M.skinPalette.map(s=>s[0]),TX.haut)}${P('haar',M.hairPalette,TX.haar)}<div class="vgDrei">${K(TX.haar,'frisur')}${K(TX.bart,'bart')}${K(TX.gesicht,'kopf')}</div><div class="vgName"><input id="vgName" maxlength="32" autocomplete="off" spellcheck="false" enterkeyhint="done" aria-label="${TX.name}" placeholder="${TX.name}"><button type="button" data-k="wurf">${TX.wurf}</button></div><button type="button" class="vgLos" data-k="los">${TX.los}</button>`;
 const n=$('vgName');n.oninput=()=>{W.name=n.value;};n.onkeydown=v=>{if(v.key==='Enter')n.blur();v.stopPropagation();};
 e.onclick=v=>{const b=v.target.closest('[data-k]');if(!b||e.classList.contains('weg'))return;const k=b.dataset.k;if(k==='los')return los();VG.eigen('tick',.3);if(k==='wurf'){wuerfeln();n.value=W.name;stimmung(['confident','determined','grin'][zufall(3)],1.1);nick=1;}else if(b.dataset.v!=null)W[k]=+b.dataset.v;else{const L={frisur:FRISUR,bart:BART,kopf:GESICHTER}[k].length;W[k]=(W[k]+ +b.dataset.d+L)%L;if(k==='kopf')stimmung('determined',.8);}neu();zeile();};
 n.value=W.name;zeile();addEventListener('pointermove',folgen);addEventListener('pointerdown',folgen);
 VG.raumLaut('knistern',1,.8);VG.schleife=dt=>{wahlSchritt(dt);wahlMalen();};}
const stimmung=(m,d)=>{laune=m;launeBis=uhr+d;};
function folgen(v){const o=ort(),k=B.k||1;ziel=[cl((v.clientX*k-(o.x+80*o.s))/(46*o.s),-1.2,1.2),cl((v.clientY*k-(o.y+47*o.s))/(60*o.s),-1,1)];zeiger=uhr;}
function zeile(){for(const b of $('vgWahl').querySelectorAll('[data-v]'))b.setAttribute('aria-pressed',W[b.dataset.k]===+b.dataset.v);$('vgLfrisur').textContent=TX.haar+': '+FRISUR[W.frisur];$('vgLbart').textContent=TX.bart+': '+BART[W.bart];$('vgLkopf').textContent=TX.gesicht+': '+GESICHTER[W.kopf].n;}
function wahlSchritt(dt){uhr+=dt;if(uhr-zeiger>2.5){// niemand da: er sieht sich um
  const n=Math.floor(uhr/1.9);ziel=[(hsh(n)-.5)*1.5,(hsh(n*3)-.5)*.9];}
 const e=1-Math.exp(-dt*14),h=1-Math.exp(-dt*3.6);blick[0]+=(ziel[0]-yaw*.7-blick[0])*e;blick[1]+=(ziel[1]-blick[1])*e;yaw+=(cl(ziel[0]*.62,-.7,.7)-yaw)*h;nick=Math.max(0,nick-dt*2.2);if(uhr>launeBis)laune='calm';}
// ganzes Bild: Zimmer, Gesicht, Kerze. o = {warm, kalt, zug, c: fertiges Gesicht, flamme, wind}
function buehne(o){const L=ort(o.zug),{W:w,H}=B,t=o.t;flachS();F(G,0,0,w,H,'#070406');
 if(o.warm>0){const Z=zimmerLicht(L,o.warm<.4?4:o.warm<.8?3:1+Math.round(-flackern(t)));G.drawImage(Z,0,0,Z.width*zimmer.p,Z.height*zimmer.p);}
 const dy=Math.round(Math.sin(t*1.5)*L.s*.55+(o.nick||0)*L.s*4);G.drawImage(beleuchten(o.c,o.warm,o.kalt||0,t),Math.round(L.x),Math.round(L.y)+dy,Math.round(FW*L.s),Math.round(FH*L.s));
 return {...L,dy};}
function wahlMalen(){const c=gesicht(bildA,A,{haut:1,narbe:1,grau:1,yaw:Math.round(yaw*20)/20,blick,mood:laune,sink:0},uhr+5),L=buehne({t:uhr,warm:1,c,zug:1,nick:Math.sin(nick*Math.PI)*.5});
 kerze(L.x+KX(L)*L.s,L.y+KYL(L)*L.s,L.s*.8,uhr,1,Math.sin(uhr*1.3)*.15);VG.rand(.6,false,180);}

// ---------- „This is me“ ----------
function los(){const n=$('vgName');W.name=(n?.value||W.name||'').trim().slice(0,32)||NAMEN[zufall(NAMEN.length)];n?.blur();fertig();const e=$('vgWahl');e.classList.add('weg');setTimeout(()=>{e.hidden=true;},500);removeEventListener('pointermove',folgen);removeEventListener('pointerdown',folgen);VG.eigen('tick',.5);VG.start(VG.reihe());}
function fertig(){VG.held={wahl:{...W,appearance:{...person(false).appearance}},alt:person(false),jung:person(true),name:W.name};VG.melde('lanista',{wahl:VG.held.wahl});}
VG.wahl={zimmerBild,kerze,zeigen,los,W:()=>({...W}),setzen(o){Object.assign(W,o);neu();if($('vgLkopf'))zeile();},vorgabe(o={}){W={haut:2,haar:1,frisur:2,bart:2,kopf:0,name:'Marcus'};for(const k in W)if(o[k]!=null)W[k]=o[k];neu();fertig();},person,gesicht,FRISUR,BART,GESICHTER,NAMEN,
 schritt(dt){VG.figurenUhr(dt);wahlSchritt(dt);},malen:wahlMalen,ziel(x,y){ziel=[x,y];zeiger=uhr;}};

// ---------- Verjüngung ----------
// Vier Schläge eines Herzens, bei jedem wird das Gesicht kurz im kalten Licht sichtbar und verliert etwas: 1 Grau, 2 Bart, 3 Narben und Falten, 4 zwanzig Jahre. Die Augen leuchten durch und rühren sich nicht.
let ST=null,mischB=null,start=null;const SCHLAG=[2.5,3.75,5,6.25],LANG=[.95,.95,.95,1.05];
function stufen(){const t=6,Bl={yaw:0,blick:[0,0],mood:'calm'},P=[[person(false),{haut:1,narbe:1,grau:1}],[person(false,{grau:false}),{haut:1,narbe:1}],[person(false,{grau:false,bart:W.bart?1:0}),{haut:1,narbe:1}],[person(false,{grau:false,bart:0}),{haut:0,narbe:0}],[person(true),{}]];
 // Narben schließen sich eigens: dafür Zwischenbilder mit schrumpfenden Narben
 ST=P.map(([g,o])=>gesicht(mk(FW,FH,{willReadFrequently:true}),g,{...Bl,...o},t).getContext('2d').getImageData(0,0,FW,FH));ST.narbe=[.75,.5,.25].map(n=>gesicht(mk(FW,FH,{willReadFrequently:true}),person(false,{grau:false,bart:W.bart?1:0}),{...Bl,haut:n,narbe:n},t).getContext('2d').getImageData(0,0,FW,FH));mischB=mk(FW,FH,{willReadFrequently:true});}
// Wer wann umspringt: Grau von den Schläfen nach oben, Bart vom Kinn herauf zu den Ohren, der Rest als feines Korn
function wann(i,x,y){const n=hsh(x*1.7+y*57.3+i*11);if(i===0)return cl(.75*(1-y/70)+n*.3);if(i===1)return cl(.8*(1-(y-52)/44)+n*.22);return n;}
let WANN=null;
function misch(i,k){WANN??=[0,1,2,3].map(j=>{const w=new Float32Array(FW*FH);for(let y=0;y<FH;y++)for(let x=0;x<FW;x++)w[y*FW+x]=wann(j,x,y);return w;});
 const g=mischB.getContext('2d');let a=ST[i],b=ST[Math.min(4,i+1)];if(i===2&&k<.75){const q=Math.floor(k*4);a=q?ST.narbe[q-1]:ST[2];b=ST.narbe[q];k=k*4-q;}else if(i===2){a=ST.narbe[2];k=k*4-3;}
 if(k<=0){g.putImageData(a,0,0);return mischB;}if(k>=1){g.putImageData(b,0,0);return mischB;}
 const o=misch.o??=g.createImageData(FW,FH),A=new Uint32Array(a.data.buffer),C=new Uint32Array(b.data.buffer),O=new Uint32Array(o.data.buffer),w=WANN[i];for(let j=0;j<O.length;j++)O[j]=w[j]<k?C[j]:A[j];g.putImageData(o,0,0);return mischB;}
let AB=null,ABI=null,AM=null;function augenLicht(L,c,k){k=Math.round(k*6)/6;if(k<=0)return;if(!AB){AB=mk(FW,FH);ABI=AB.getContext('2d').createImageData(FW,FH);AM=new Uint8Array(FW*FH);const [sx,sy]=mass(GESICHTER[W.kopf].seed);
  // Lage wie im kleinen Bild von face-shots.js: Kopf liegt dort 20 tiefer und wird um (80,70)−(80,90) versetzt; Augenhöhe 27 bis 31. Rand gerastert statt weich
  const y0=10+28.5*sy;for(const x0 of [80-16*sx,80+14*sx])for(let y=0,i=0;y<FH;y++)for(let x=0;x<FW;x++,i++){const r=Math.hypot(x+.5-x0,(y+.5-y0)/.42)/8.5;if(r<.8+BAY[(y&3)*4+(x&3)]*.35)AM[i]=1;}}
 const D=new Uint32Array(c.getContext('2d').getImageData(0,0,FW,FH).data.buffer),O=new Uint32Array(ABI.data.buffer);for(let i=0;i<O.length;i++){const v=D[i];O[i]=AM[i]&&(v>>>24)>120?0xff000000|(v>>16&255)*k<<16|(v>>8&255)*k<<8|(v&255)*k:0;}AB.getContext('2d').putImageData(ABI,0,0);
 flachS();G.drawImage(AB,Math.round(L.x),Math.round(L.y)+L.dy,Math.round(FW*L.s),Math.round(FH*L.s));flachS();}
VG.sequenz({id:'jung',klang:['breath'],bauen(){if(!A)neu();AB=null;stufen();},szenen:[{id:'jung',len:9.6,
 an(){FOK=0;HOEHE=.358;start={yaw,blick:[...blick]};rauch=[];if(!A)neu();VG.raumLaut('knistern',1,.2);},
 schritt(t,dt){uhr+=dt;VG.einmal('hauch',t,.95,()=>{VG.eigen('hauch',.8);});VG.einmal('still',t,1.2,()=>VG.raumLaut('knistern',0,.05));VG.einmal('groll',t,1.6,()=>VG.eigen('grollen',.5));
  SCHLAG.forEach((s,i)=>{VG.einmal('h'+i,t,s-.02,()=>{VG.eigen('herz',1);});VG.einmal('r'+i,t,s+.12,()=>VG.eigen('rueck',.16+.04*i));});
  VG.einmal('h5',t,7.75,()=>VG.eigen('herz',.8));VG.einmal('h6',t,8.45,()=>VG.eigen('herz',1));VG.einmal('h7',t,8.95,()=>VG.eigen('herz',1.1));
  if(t>1.15&&t<2.6&&VG.R()<dt*26)rauch.push({x:0,y:0,l:1,v:VG.rnd(.8,1.2),w:VG.R()*6});for(const p of rauch){p.l-=dt*.55;p.y-=dt*17*p.v;p.x+=(Math.sin(p.w+p.y*.12)*5+3)*dt;}rauch=rauch.filter(p=>p.l>0);},
 malen(t){const g=sm(t/.8),y0=Math.round(mix(start.yaw,0,g)*20)/20,aus=sm(rampe(t,1,1.16)),zug=mix(1,1.16,sm(rampe(t,2,7.2)))*(1+9*Math.pow(rampe(t,8.1,9.6),2.8));FOK=sm(rampe(t,7.9,9.2));HOEHE=mix(.358,.455,sm(rampe(t,1.3,2.4)));
  let c,warm=1-aus,kalt=0,auge=0;
  if(t<1.7){c=gesicht(bildA,A,{haut:1,narbe:1,grau:1,yaw:y0,blick:[mix(start.blick[0],0,g),mix(start.blick[1],0,g)],mood:t>.35&&t<.92?'confident':'calm'},6);}
  else if(t<7.35){let i=SCHLAG.findIndex((s,j)=>t<(SCHLAG[j+1]??99));if(t<SCHLAG[0])i=-1;c=i<0?misch(0,0):misch(i,sm((t-SCHLAG[i]-.1)/LANG[i]*1.05));if(i>=0){const u=t-SCHLAG[i];kalt=(.85+.05*i)*sm(u/.07)*(1-sm((u-.55)/.55));}}
  else{// er ist achtzehn: atmet, blinzelt einmal, sieht sich um
   c=gesicht(bildA,VG.held.jung,{yaw:0,blick:[0,0],mood:t>7.9?'nervous':'calm'},t<7.62&&t>7.5?4.41:t+.2>8.7?6:6);kalt=.92*sm(rampe(t,7.35,7.8));}
  auge=t<2?0:.85*sm(rampe(t,2.05,2.5))*(1-kalt*.4);/* erst wenn auch der Goldzahn erloschen ist */const L=buehne({t:uhr,warm,kalt,c,zug});
  // Kamera zieht zuletzt in sein Auge: das Bild wird so groß, dass nur die Pupille bleibt
  augenLicht(L,c,auge);const kx=L.x+KX(L)*L.s,ky=L.y+KYL(L)*L.s;if(t<2.48){kerze(kx,ky,L.s*.8,uhr,t>1.42?-1:1-sm(rampe(t,1.02,1.14)),-sm(rampe(t,.95,1.02))*1.3);if(t>1.02){VG.ton2('#070406',.84*Math.round(aus*3)/3);augenLicht(L,c,auge);if(t>1.1)zahnGlut(kx,ky,L.s*.8,1-rampe(t,1.38,2.12));}}
  flachS();for(const p of rauch){const n=Math.ceil(4*p.l*Math.min(1,(1-p.l)*8)),r=Math.round(L.s*(1+Math.floor((1-p.l)*2.6))),o=v=>Math.round(v/L.s)*L.s;if(n>0)F(G,Math.round(o(kx+p.x*L.s*.55)),Math.round(o(ky-31*L.s+p.y*L.s*.55)),r,r,['#15151a','#23252c','#33363f','#454954'][n-1]);}flachS();
  VG.rand(.8,false,180);VG.ton2('#000000',Math.floor(sm(rampe(t,9.05,9.5))*5+.01)/5);}}]});
})();
