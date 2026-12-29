// WAS DIE DATEI TUT: KD6h (KAMPF3D_FAHRPLAN.md): Bogen, Armbrust, Pfeil und Bolzen als 3D-Formen für den Grafikchip. Vorlage sind Soldatenbogen und Wacharmbrust aus dist/weapon-art.js (Güte 2 wie beim Gladius), Punkt für Punkt übernommen.
// Nach waffen.js laden, dort meldet sich die Datei unter F3.WAFFEN an: Trägt der Mann bow oder crossbow, baut F3.baue diese Form. Gewicht, Griffe und Trefferstellen stehen in kampf-werte.js, Schaden in schaden-werte.js.
// Achsen der Waffe: y in Schussrichtung (P.waffe.ri), x die Wurfarme entlang, z = P.waffe.flach: beim Bogen zur Seite ([1,0,0], dann steht er senkrecht), bei der Armbrust nach oben ([0,-1,0]). 0 = Hand an der Waffe. Den Bogen hält die linke Hand (P.waffe.hand 'l'), die rechte zieht die Sehne bis hinters Ohr (Thomas, 29.12.2026), voller Auszug 26 wie in arena.js (fullDraw).
// Neu in der Haltung P (Bewegungen baut BF38): P.waffe.spann 0..1 = Zug der Sehne, die Wurfarme biegen sich mit · P.geschoss: 'sehne' = liegt auf · {ort,ri,flach} = frei in Achsen des Mannes, ort = Kerbe hinten (Zughand, Flug) · fehlt = keins zu sehen.
// KD6l: P.pfeil={spitze} wählt eine von drei Spitzen, ohne Angabe die normale, siehe F3.pfeilNetz.
// Das Geschoss hängt am Knochen „schild“: Beide Waffen brauchen zwei Hände, ein Schild ist also nie dabei.
(function(){'use strict';const{K,add,mal,norm,kreuz,dot,fest,weich,RAD}=F3;
// ruht/zug: Sehnenmitte in Ruhe und Weg bis voll gespannt · spitze: Ende des Wurfarms · biegt: so weit wandert es bei vollem Zug, damit die Sehne gleich lang bleibt · hoch: Höhe der Sehne über der Hand · kerbe/seite: Beim Bogen liegt der Pfeil über der Faust und neben dem Griff, nicht mitten hindurch
const FERN=F3.FERN={bow:{ruht:-10,zug:26,spitze:[22,-10],biegt:[-8.7,-8.7],hoch:0,kerbe:-3.5,seite:2.8,geschoss:'arrow',lang:44},crossbow:{ruht:12,zug:17,spitze:[22,11],biegt:[-3.6,-4],hoch:5.2,kerbe:0,seite:0,geschoss:'bolt',lang:26}};
const T=(name,o={})=>({name,gruppe:'waffe',licht:4,kn:K.waffe,...o}),zu=(k,s=.05)=>({...k,r:k.r.map(()=>s)});
// Schlauch entlang der y-Achse. L: [y, halbe Breite x, halbe Höhe z, Mitte z]
const laengs=(n,t,L,farbe,S=10,e=2.6,x=0)=>{const R=L.map(([y,b,h,z=0])=>({c:[x,y,z],r:[b,b,h,h],u:y,e}));n.schlauch(t,[zu(R[0]),...R,zu(R.at(-1))],farbe,S)};
// KD6h-2 Wurfarme: ein Zug von Spitze zu Spitze. A: Punkte in Ruhe [x,y] von der Mitte zur Spitze, E: dieselben Punkte voll gespannt, w: halbe Dicke Mitte → Spitze, d: halbe Breite quer dazu, z(u): Höhe. Beim Spannen dreht sich auch der Querschnitt mit, sonst werden die Enden platt
// Runde Linie durch die Punkte (Catmull-Rom), an der Mitte gespiegelt, damit der Bogen dort nicht knickt
const rund=(P,u)=>{const m=P.length-1,q=Math.min(m-1e-6,u*m),i=Math.floor(q),f=q-i,g=k=>k<0?[-P[-k][0],P[-k][1]]:k>m?[2*P[m][0]-P[m-1][0],2*P[m][1]-P[m-1][1]]:P[k],[a,b,c,d]=[g(i-1),g(i),g(i+1),g(i+2)];return[0,1].map(k=>.5*(2*b[k]+(c[k]-a[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(3*(b[k]-c[k])+d[k]-a[k])*f**3))};
const wurfarme=(n,t,A,E,w,d,z,farbe,N=14)=>{const L=[],lauf=(P,i)=>{const s=i<0?-1:1,o=u=>rund(P,u),u=Math.abs(i)/N,a=o(Math.max(0,u-.03)),b=o(Math.min(1,u+.03)),p=o(u),q=norm(i?[b[0]-a[0],(b[1]-a[1])*s,0]:[1,0,0]);return{c:[p[0]*s,p[1],z(u)],X:[-q[1],q[0],0]}};
 for(let i=-N;i<=N;i++){const u=Math.abs(i)/N,wi=weich(w,u*(w.length-1)),di=weich(d,u*(d.length-1));L.push({...lauf(A,i),Z:[0,0,1],r:[wi,wi,di,di],u:i/N,e:2.6,zug:lauf(E,i)})}
 biege(n,t,[zu(L[0]),...L,zu(L.at(-1))],farbe,12)};
// Wie n.schlauch, dazu wandert jeder Punkt beim Spannen (die Spalten „Beugen“ des Netzes, gezogen über den Knochen der Waffe). k.weg: ganzer Ring · k.zug {c,X}: Mitte und Richtung voll gespannt
const biege=(n,t,L,farbe,S)=>{const a=n.V.length;n.schlauch(t,L.map(({zug,weg,...k})=>k),farbe,S);const B=F3.BREIT;for(let i=0;i<L.length;i++)for(let j=0;j<=S;j++){const o=a+(i*(S+1)+j)*B,k=L[i];let w=k.weg||[0,0,0];if(k.zug){const p=[0,1,2].map(c=>n.V[o+c]),q=dot(add(p,k.c,-1),k.X),h=p[2]-k.c[2];w=add([k.zug.c[0]+k.zug.X[0]*q,k.zug.c[1]+k.zug.X[1]*q,k.zug.c[2]+h],p,-1)}for(let c=0;c<3;c++)n.V[o+8+c]=w[c]}};
// Sehne: Gruppe 11 = Faden, chip.js malt keinen Umriss darum, sonst ist sie drei Punkte dick. In der Mitte mit Garn umwickelt, wo Finger oder Nuss greifen
const sehne=(n,F,r)=>{const ST=n.stoff('sehne',['#f6e9c8','#e6d8b2','#d0bf94','#b5a57f']),GA=n.stoff('garn',['#d8b47c','#bd965f','#947245','#6b5030']),[x,y]=F.spitze,O=[[x,y],[x+F.biegt[0],y+F.biegt[1]]],M=[F.ruht,F.ruht-F.zug],R=(u,mitte)=>{const f=Math.abs(u),v=u<0?-1:1,ort=k=>[F.kerbe+(O[k][0]*v-F.kerbe)*f,M[k]+(O[k][1]-M[k])*f,F.hoch],quer=k=>{if(mitte)return[0,1,0];const q=norm([O[k][0]*v-F.kerbe,O[k][1]-M[k],0]).map(w=>w*v);return[-q[1],q[0],0]};return{c:ort(0),X:quer(0),Z:[0,0,1],r:[r,r,r,r],u,zug:{c:ort(1),X:quer(1)}}};
 biege(n,T('sehne',{gruppe:11,ohneKante:1}),[-1,-.12,-.03,0,.03,.12,1].map(u=>R(u,!u)),q=>Math.abs(q.u)<.12?[GA,fest(0)]:[ST,fest(0)],8)};
F3.bogen=function(B){const n=B.n,F=FERN.bow,HO=n.stoff('bogenholz',['#c08a52','#96613a','#6f472b','#4d301e','#3a2618']),RU=n.stoff('bogenruecken',['#7d4a2c','#5d3622','#452717','#301b10']),HR=n.stoff('horn',['#fbf0d0','#e6d5a8','#bfa878','#8b7653']),LE=n.stoff('griffleder',['#a8503a','#84392b','#612a20','#431d17']),WI=n.stoff('wicklung',['#efdcae','#d3ba82','#a48c5c','#6f5d3c']);
 // Zurückgeschwungene Arme: am Griff schmal, in der Mitte breit und flach, vorn Hornspitzen, die sich wegbiegen
 wurfarme(n,T('wurfarm'),[[0,0],[4,.8],[8,2.6],[12,2],[15.6,-1.2],[18.6,-5.6],[21,-9],[22.8,-9.7]],[[0,0],[4,-.4],[8,-2],[11.4,-5.2],[13.4,-9.6],[13.8,-14.4],[12.9,-18.2],[14.6,-20]],[1.6,1.6,1.55,1.45,1.3,1.1,.95,.7],[1.8,1.9,2.1,2.1,1.9,1.5,1.1,.75],()=>0,q=>{const a=Math.abs(q.u);if(a>.8)return[HR,q.s<-.3?1:0];if(a>.76)return[LE,0];if(a>.42&&a<.47)return[WI,0];return q.s>.3?[RU,0]:[HO,q.s<-.75?1:q.s>-.2?0:3]});
 // Griff: rotes Leder, darüber gekreuzte helle Schnur, an beiden Enden ein Wulst
 const R=[[-5,1.9],[-4.6,2.5],[-3.7,2.5],[-3.3,2.1],[0,2.4],[3.3,2.1],[3.7,2.5],[4.6,2.5],[5,1.9]].map(([x,r])=>({c:[x,.1,0],X:[0,1,0],Z:[0,0,1],r:Array(4).fill(r),u:x,e:2.4}));n.schlauch(T('griff'),[zu(R[0]),...R,zu(R.at(-1))],q=>Math.abs(q.u)>3.5?[WI,0]:(q.u+8)%2.3<.75?[LE,2]:[LE,0],12);
 sehne(n,F,.56);geschoss(n,'arrow')};
F3.armbrust=function(B){const n=B.n,F=FERN.crossbow,HO=n.stoff('schaftholz',['#b87d48','#8f5c35','#6b4429','#4d301e','#3a2618']),HR=n.stoff('horn',['#f3e2b8','#dfc793','#bb9d68','#8d7345']),LE=n.stoff('wickelleder',['#8c4632','#6e3226','#552519','#3c1a13']),EI=n.stoff('eisen',['#b9c8cc','#84979f','#586b75','#3c4d55','#27333a']),WI=n.stoff('schnur',['#c9a468','#a8834c','#7d5f36','#574126']),zm=2.2;
 // Schaft: hoher Kolben mit Eisenplatte, am Hals schlank für die Faust, vorn kräftig. Oben die Rinne
 laengs(n,T('schaft'),[[-15.5,2.9,4.1,zm-2.3],[-13,3.1,4.2,zm-2.2],[-9.6,2.9,3.4,zm-1.5],[-6.6,2.4,2.7,zm-.6],[-2.5,2.1,2.3,zm-.1],[3,2.2,2.4,zm],[7,2.7,2.8,zm],[17,2.8,2.9,zm],[22,2.5,2.6,zm]],q=>{const oben=q.v>.75;if(q.u<-14.9)return[EI,0];if(oben&&q.u>-5&&Math.abs(q.s)<.34)return[HO,fest(4)];if((Math.floor(q.u*2)*5+(q.v>0?4:0))%23<1&&Math.abs(q.s)>.5)return[HO,2];return[HO,oben?3:q.v<-.7?2:0]},12,3.2);
 // Schloss: Eisenplatte, Nuss aus Horn, langer Abzug unter dem Schaft
 laengs(n,T('schloss'),[[-7.4,2.9,1.5,zm],[-3.6,2.9,1.5,zm]],()=>[EI,0],12,3.4);
 n.kugel(T('nuss'),[0,-5.6,zm+2.7],[1.7,1.8,1.6],()=>[HR,0],10);
 {const V=[[-3.4,.2],[-3.6,-2.2],[-5,-4.4],[-8,-5.6],[-11.4,-6]],r=.85;n.schlauch(T('abzug'),V.map(([y,z],i)=>{const t=norm([0,V[Math.min(4,i+1)][0]-V[Math.max(0,i-1)][0],V[Math.min(4,i+1)][1]-V[Math.max(0,i-1)][1]]);return{c:[0,y,z],X:[1,0,0],Z:[0,-t[2],t[1]],r:Array(4).fill(r),u:i}}),()=>[EI,0],8)}
 // Kräftiger Hornbogen: steckt vorn im Schaft und steigt zu den Spitzen bis auf die Höhe der Sehne an, darum sieht man ihn auch von der Seite
 wurfarme(n,T('wurfarm'),[[0,18.5],[5,19.6],[11,18.8],[17,15.3],[21,11.3],[22.5,12.6]],[[0,18.5],[5,19],[10.6,17],[15.6,12.6],[17.6,7.3],[19.4,7.6]],[2.4,2.4,2.1,1.7,1.2,.8],[2.3,2.3,2.1,1.7,1.2,.9],u=>zm-.6+(F.hoch-zm+.6)*u**1.5,q=>{const a=Math.abs(q.u);if(a>.9)return[LE,2];if(a>.5&&a<.56)return[LE,0];return [HR,q.s>.2?3:q.s<-.45?1:0]});
 // Schnur, die den Bogen am Schaft hält
 laengs(n,T('band'),[[14.3,3.3,3.4,zm],[16.3,3.3,3.4,zm]],q=>[WI,q.u*3%2<.8?2:0],12,3.2);laengs(n,T('band'),[[20.4,3.1,3.2,zm],[22,3.1,3.2,zm]],q=>[WI,q.u*3%2<.8?2:0],12,3.2);
 // Spannbügel vorn: Fuß hinein, Sehne hoch
 const V=[[-2.4,21],[-4.4,22.4],[-5.2,24.4],[-4.6,26.4],[-2.4,27.2],[0,27.4],[2.4,27.2],[4.6,26.4],[5.2,24.4],[4.4,22.4],[2.4,21]].map(([x,y])=>[x,y,zm]);n.schlauch(T('buegel'),V.map((c,i)=>{const t=norm(add(V[Math.min(10,i+1)],V[Math.max(0,i-1)],-1));return{c,X:[-t[1],t[0],0],Z:[0,0,1],r:[.75,.75,.9,.9],u:i}}),()=>[EI,0],8);
 sehne(n,F,.6);geschoss(n,'bolt')};
// Geschoss: y = 0 Kerbe, Spitze vorn. Länge, Kerbe und Auflage sind bei allen gleich
// KD6l: spitze 'duenn' | 'normal' | 'breit', ohne Angabe normal. Rückgabe: Dreiecke der Spitze [von, bis) in n.I
// Rückmeldung von Thomas (29.12.2026): wie ein echter Pfeil, das Verhältnis von Schaft, Spitze und Federn muss stimmen, kleine scharfe Spitze mit kleinem Widerhaken. Das Gewicht sieht man nicht, es steckt nur in der Physik (pfeil.js). Maß: 44 Punkte = 80 cm, also 1 Punkt rund 1,8 cm: Schaft ein Punkt (dünner geht nicht), Spitze 12 bis 14 cm lang und 3 bis 11 cm breit (eine Spur größer als echt, sonst sind die drei nicht zu unterscheiden), Federn 15 cm
// Alles liegt in Gruppe 11 (Faden, ohne Umriss), sonst ist ein Schaft von einem Punkt drei dick und jede Schneide rund
// Klinge: [Länge, halbe Breite, so lang ist der Widerhaken, halbe Breite quer dazu]
const KLINGE={arrow:{duenn:[8,.8,0,.8],normal:[6.6,2.05,1.7,1.1],breit:[7.6,3.2,2.4,1.8]},bolt:{duenn:[6.4,.8,0,.8],normal:[5.6,2.05,1.5,2],breit:[6.4,3.1,2.1,3]}},SCHAFT={arrow:.58,bolt:.95};
const geschoss=F3.geschoss=function(n,art,{spitze='normal'}={}){const pf=art==='arrow',L=FERN[pf?'bow':'crossbow'].lang,t=name=>T(name,{gruppe:11,ohneKante:1,kn:K.schild}),SC=n.stoff(pf?'pfeilholz':'bolzenholz',pf?['#f0dcae','#dcc290','#a58a5c','#7a6440']:['#7d4c28','#68401f','#523217','#3a2310']),EI=n.stoff('spitze',['#ffffff','#e4edf0','#93a7b1','#4a5b66']),GA=n.stoff('bindung',['#a8503a','#84392b','#612a20','#3a1512']),r=SCHAFT[art],fe=pf?9.5:7,[lang,b,kerb,qb]=KLINGE[art][spitze],y0=L-lang,D=pf?r+.12:r;
 laengs(n,t('pfeilschaft'),[[0,r,r],[L-4.6,r,r]],q=>q.u<1||q.u>y0-1.2?[GA,fest(1)]:[SC,fest(0)],8,2);/* ein fester Ton, sonst flackert ein Schaft von einem Punkt beim Drehen */
 const von=n.I.length;
 laengs(n,t('pfeilspitze'),[[y0,D,D],[y0+lang*.5,D,D],[L-.1,.3,.3]],()=>[EI,fest(1)],8,2);
 // Blätter: gerade Schneiden bis zur Spitze, hinten steht ein kleiner Widerhaken ab
 const blatt=(w,B,haken,dunkel)=>{const c=Math.cos(w*RAD),s=Math.sin(w*RAD),N=6,R=[];for(let i=0;i<=N;i++){const y=y0+lang*i/N,u=i/N,aus=Math.max(.15,B*(1-u)),inn=haken&&y<y0+haken?(B-.8)*(1-(y-y0)/haken):0,m=(aus+Math.max(0,Math.min(inn,aus-.1)))/2,h=aus-m;R.push({c:[c*m,y,s*m],X:[c,0,s],Z:[-s,0,c],r:[h,h,.4,.4],u:y,e:2.4})}n.schlauch(t('pfeilblatt'),R,()=>[EI,fest(dunkel?2:1)],8)};
 blatt(0,b,kerb,0);blatt(180,b,kerb,1);blatt(90,qb,pf?0:kerb,0);if(pf)blatt(270,qb,0,1);/* Bolzen: unten liegt die Rinne */
 const bis=n.I.length;
 // Drei Federn rundum, schmal und lang. Beim Pfeil eine rot, die anderen hell (ein graues Ende verschwindet im Sand, dann sieht der Pfeil zerbrochen aus)
 const FE=n.stoff('feder',['#fbf4e0','#e2d8b8','#b3a780','#857a58']),FR=n.stoff('leitfeder',['#dd5a42','#b5402f','#8c2d22','#651e18']);
 for(const w of[90,210,330]){const c=Math.cos(w*RAD),s=Math.sin(w*RAD),a=pf?[[1,.2],[2.4,1.25],[5,1.15],[9.4,.15]]:[[.8,.2],[2,1.35],[4,1.15],[6.9,.15]];
  // Feder als dünner Keil, zwei Seiten, damit sie aus keiner Richtung verschwindet
  n.schlauch(t('feder'),a.map(([y,h])=>({c:[c*(r+h/2-.2),y,s*(r+h/2-.2)],X:[c,0,s],Z:[-s,0,c],r:[h/2+.2,h/2+.2,.4,.4],u:y,e:3})),()=>[pf&&w===90?FR:FE,0],6)}return[von,bis]};
// KD6l: welcher Pfeil? P.pfeil={spitze} in der Haltung (dazu stumpf: ohne Spitze, sie steckt im Mann · art, wenn m keine Fernwaffe trägt). gramm und pfund dürfen dabeistehen, das Bild liest sie nicht. Ohne P.pfeil malt chip.js den normalen aus dem Netz des Mannes, sonst lässt er den weg und malt einen aus diesem Netz, an demselben Knochen „schild“. Es entsteht beim ersten Mal und gehört allen Schützen
// Rückgabe {m, von, bis} = diese Dreiecke. Je Pfeil liegen Schaft und Federn vorn, die Spitze dahinter (stumpf lässt sie weg)
let ALLE=null;const alle=()=>{const n=new F3.Netz(),wo={},I=[];for(const a of['arrow','bolt'])for(const spitze of['duenn','normal','breit']){n.teil=200;/* eigene Teilnummern, sonst fehlen die Kanten zum Mann */n.I=[];const[x,y]=geschoss(n,a,{spitze}),P=n.I,q=wo[a+spitze]=[I.length];I.push(...P.slice(0,x),...P.slice(y));q.push(I.length);I.push(...P.slice(x,y));q.push(I.length)}
 return{wo,m:{netz:{V:new Float32Array(n.V),I:new Uint16Array(I),tb:n.tb,farben:n.farben,teile:n.teil,namen:n.namen}}}};
F3.pfeilNetz=(m,P)=>{const q=P.pfeil;if(!q||!P.geschoss)return null;const a=q.art||FERN[art(m)]?.geschoss;if(!a)return null;ALLE??=alle();const[z,v,b]=ALLE.wo[a+(q.spitze||'normal')];return{m:ALLE.m,von:z,bis:q.stumpf?v:b}};
// ══════ Anschluss ══════ F3.knochen bekommt nur bei Bogen und Armbrust den Zug und das Geschoss dazu, form.js und chip.js bleiben, wie sie sind
const art=m=>{const d=typeof m.waffe==='string'?m.waffe:m.waffe&&m.g?.enemyGear?.weapon?.def;return FERN[d]?d:null},lage=F3.knochen;
F3.fernArt=art;F3.WAFFEN.bow=F3.bogen;F3.WAFFEN.crossbow=F3.armbrust;
// Wo greift die zweite Hand? Sehnenmitte bei diesem Zug, in Achsen der Waffe
F3.sehnenmitte=(def,zug=0)=>[FERN[def].kerbe,FERN[def].ruht-FERN[def].zug*zug,FERN[def].hoch];
// Achsen des aufgelegten Geschosses: von der Sehne zur Auflage neben dem Griff
F3.auflage=(def,R,zug=0)=>{const E=norm(mal(R,[0,FERN[def].zug*zug-FERN[def].ruht,def==='bow'?FERN[def].seite:0].map((v,i)=>def==='bow'?v:i===1?1:0))),Z=norm(add(R[2],E,-dot(R[2],E)));return[kreuz(E,Z),E,Z]};
F3.knochen=function(m,P,sicht){const k=lage(m,P,sicht),a=art(m);if(!a)return k;const w=P.waffe||{},T0=Math.max(0,Math.min(1,w.spann||0)),i=K.schild*16,g=P.geschoss;k.D[K.waffe*16+7]=T0;let R=null,O=k.VO.waffe;
 if(g==='sehne'){O=add(O,mal(k.VR.waffe,F3.sehnenmitte(a,T0)));R=F3.auflage(a,k.VR.waffe,T0)}
 else if(g){const o=k.ort([0,0,0]),d=v=>norm(add(k.ort(v),o,-1)),E=d(g.ri),f=d(g.flach||[1,0,0]),N=norm(kreuz(E,Math.abs(dot(E,f))<.95?f:d([0,1,0])));R=[N,E,kreuz(N,E)];O=k.ort(g.ort)}
 for(let z=0;z<3;z++)k.D.set(R?R[z]:[0,0,0],i+z*4);k.D[i+3]=k.D[i+7]=k.D[i+11]=0;k.D.set(O,i+12);k.VR.schild=R;k.VO.schild=O;return k};
})();
