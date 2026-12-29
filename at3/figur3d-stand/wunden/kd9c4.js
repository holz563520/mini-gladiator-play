// WAS DIE DATEI TUT: KD9c4 (KAMPF3D_FAHRPLAN.md, „Echte Wunden“, Regel W10): Was abgetrennt wird, löst sich nicht in Luft auf. Hand, Unterarm oder Arm fliegen mit dem Schwung des Hiebs weg, fallen, rollen aus, bluten aus und bleiben bis zum Kampfende im Sand liegen.
// Das Stück ist genau das, was am Mann fehlt: dieselben Hautpunkte, die trenne9 (kd9c1.js) dort wegnimmt, mit Rüstung, Blut und älteren Wunden. Die Schnittfläche ist der gespiegelte Stumpf, darum passt sie Zacke auf Zacke. Trägt der linke Arm einen Schild, fällt der mit.
// Läuft von selbst mit W.schritt. Nur Bild: kein Schaden, kein Zufall, keine Uhr, der Kampf merkt nichts davon.
// ── Malen ── KD9STUECK.leute(W) → Einträge für C.male({leute:[…]}), einfach hinten anhängen: Der Grafikchip malt sie nach ihrer Tiefe vor oder hinter die Männer. Für ganze Kämpfe: class Szene extends KD9STUECK.szene(KD9SZENE){}
//   W.alle = [alle KD9WUNDEN im Kampf]: Männer schieben das Stück mit den Füßen weg, statt darin zu stehen · W.wand = ARENA.kontakt: bleibt in der Grube. Beides setzt KD9STUECK.szene
// ── Für KD9c2 (Bein) und KD9c3 (Kopf): nur anmelden ──
//   KD9STUECK.melde('t',{koerper:[['schenkel',[],8],['wade',[],3.5],['fuss',[],1.1]],gelenk:['knie','knoechel']})   Name wie in I.ab ohne Seite · je Körper [Teil, Knochen, die fest daran hängen, Kilo] · Gelenke dazwischen aus physik.js
//   Mehr ist nicht nötig, wenn W.trenne9 mit den Maßen aus KD9STUMPF.TEILE das Glied wegnimmt. Wer anders trennt (Hals), ruft KD9STUECK.loese(W,kurz,S,()=>{…hier Haut wegnehmen…}). Dazu gehen raeume:[…] (welche Körperräume verlieren Haut) und deckel:(W2,s,S,w)=>true (eigene Schnittfläche statt des gespiegelten Stumpfs)
//   Braucht der deckel viel Zeit, schiebt er mit W2.spaeter9.push(()=>{…}) auf, was man im ersten Bild nicht vermisst
//   W.stuecke = [{kurz, W: eigene Wunden des Stücks, ruht, K: Körper}]
(function(){'use strict';const{K,KN,BREIT,TB,CY,add,sub,dot,kreuz,len,norm,mal,cl,RAD}=F3,PH=KD3PHYSIK,{T,GELENK,G:GNR,qR,Rq,qm,qk,qn,qr,erlaubt}=PH,{Wunden,KOPF,hash}=KD9WUNDEN,P=Wunden.prototype,WE=KD3WERTE;
// ══════ Zahlen ══════ Vorschläge, in Figurenpunkten, Sekunden und Kilo
const M={schwung:.13/* so viel von der Wucht des Hiebs (Joule) steckt danach im Stück */,tempo:[70,140]/* so schnell fliegt es mindestens und höchstens weg */,hoch:.7/* Anteil nach oben */,vor:.75/* Zug zum Betrachter: Die Arena hat einen festen Blick, hinter den Männern sähe man das Stück nicht */,dreh:13/* höchstens so schnell dreht es sich, Bogenmaß je Sekunde */,teile:10/* kleine Schritte je Schritt */,
 reibung:.75,rollt:6.5/* so schnell bremst der Sand das Rollen */,schluckt:.6/* so viel Schwung bleibt beim Aufprall im weichen Sand */,federt:.2,gelenk:7/* Reibung im toten Gelenk */,ruhe:[5,.35,.2]/* unter diesem Tempo und Drehtempo so lange: liegt */,frei:.3/* so lange stört es der eigene Mann nicht */,schieb:70/* so schnell schiebt es ein Fuß höchstens */,
 blutet:[2.6,2.1]/* Prozent je Sekunde am Anfang bei drei Kilo und mehr, klingt ab in */,blass:[1,9]/* von … bis … Sekunden wird die Haut bleich */,schildKilo:4},GLIED={};
const melde=(kurz,d)=>{GLIED[kurz]=d};
melde('h',{koerper:[['unterarm',['hand'],.6]],gelenk:[]});melde('fa',{koerper:[['unterarm',['hand'],1.9]],gelenk:[]});melde('ua',{koerper:[['oberarm',[],2.2],['unterarm',['hand'],1.9]],gelenk:['ellbogen']});
const boden=WE.welt.boden,G0=WE.welt.schwere,JE=WE.welt.meter,EINS=[[1,0,0],[0,1,0],[0,0,1]],WEIT=[0,-1e5,0],um=(R,v)=>[dot(R[0],v),dot(R[1],v),dot(R[2],v)],flip=p=>[p[0],-p[1],p[2]];
// Achsenkreuz B in Achsen von A, und zurück
const inA=(A,B)=>B.map(v=>um(A,v)),ausA=(A,B)=>B.map(v=>mal(A,v));
const richtungen=n=>[...Array(n)].map((_,i)=>{const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.399963;return[r*Math.cos(a),y,r*Math.sin(a)]}),RICHT=richtungen(180),RICHTKOPF=richtungen(420)/* Zöpfe, Helmrand und Busch sind eckiger als ein Glied */;
// KD9c4-3: äußerste Punkte in alle Richtungen. A = Zahlen x,y,z hintereinander, nur Ecken des Netzes und der Schnittrand: ein paar Hundert statt aller rund 21.000 Hautpunkte
const aussen=(A,RI)=>{const n=A.length,da=new Set(),L=[];for(const[x,y,z]of RI){let b=-1,w=-1e9;for(let i=0;i<n;i+=3){const v=A[i]*x+A[i+1]*y+A[i+2]*z;if(v>w){w=v;b=i}}if(b>=0&&!da.has(b)){da.add(b);L.push([A[b],A[b+1],A[b+2]])}}return L};

// ══════ Der Schild am Mann ══════ seine Dreiecke und Flächen im Tonbild
const kisten=(V,I)=>{const F=new Map();for(const i of I){const o=i*BREIT,t=V[o+14],u=V[o+6],v=V[o+7],f=F.get(t);if(!f)F.set(t,[u,v,u,v]);else{if(u<f[0])f[0]=u;if(v<f[1])f[1]=v;if(u>f[2])f[2]=u;if(v>f[3])f[3]=v}}return F.values()};
const flaechen=(V,I)=>{const Q=new Set();for(const[a,b,c,d]of kisten(V,I))for(let y=Math.floor(b);y<=Math.min(TB-1,Math.ceil(d));y++)for(let x=Math.floor(a);x<Math.min(TB,Math.ceil(c));x++)Q.add(y*TB+x);return Q};
// Bis zu welcher Zeile ist jede Spalte des Tonbilds belegt?
const belege=(H,V,I)=>{for(const[a,b,c,d]of kisten(V,I)){const y=Math.min(TB-1,Math.ceil(d))+1;if(y>Math.floor(b))for(let x=Math.floor(a);x<Math.min(TB,Math.ceil(c));x++)if(y>H[x])H[x]=y}};
const schildVon=m=>{const{V,I}=m.netz,L=[];for(let i=0;i<I.length;i+=3)if(V[I[i]*BREIT+11]===K.schild)L.push(I[i],I[i+1],I[i+2]);return L};

// Kleine Schleifen über alle Hautpunkte, jede für sich (KD9c4-3): So übersetzt der Browser sie schon beim ersten Kopf schnell
const nurMit=(L,tb,aus)=>{for(let i=0;i<L.length;i++)if(tb[L[i].q*4+3])aus.push(L[i])},nurOhne=(L,tb)=>{const aus=[];for(let i=0;i<L.length;i++)if(!tb[L[i].q*4+3])aus.push(L[i]);return aus},merke=(L,F)=>{for(let i=0;i<L.length;i++)F[L[i].q]=1};
const abmal=(L,von,nach,auf,stoff,tb,n)=>{for(let j=0;j<L.length;j++){const i=L[j].q*4,s=von[i],t=tb[i];nach[i]=auf[s]||stoff(s);nach[i+1]=von[i+1];nach[i+2]=von[i+2]&1;nach[i+3]=255;if(t&&t<=n&&!auf[t])stoff(t)/* KD9c4-2: Dellen und Kerben im Blech gehen mit */}};
const kasten=(L,r,KO)=>{let a=KO[0],b=KO[1],c=KO[2],d=KO[3],e=KO[4],f=KO[5];for(let i=0;i<L.length;i++){if(L[i].r!==r)continue;const p=L[i].p,x=p[0],y=p[1],z=p[2];if(x<a)a=x;if(y<b)b=y;if(z<c)c=z;if(x>d)d=x;if(y>e)e=y;if(z>f)f=z}KO[0]=a;KO[1]=b;KO[2]=c;KO[3]=d;KO[4]=e;KO[5]=f};

// KD9c4-4: Was nur von der Figur abhängt, einmal je Mann und Glied, am besten vor dem Hieb: das eng gepackte Netz des Stücks, belegte Spalten im Tonbild, beim ganzen Kopf auch die Auflagepunkte
const VORRAT=new WeakMap(),fach=(H,k,f)=>{let F=VORRAT.get(H);if(!F)VORRAT.set(H,F=new Map());let w=F.get(k);if(!w)F.set(k,w=f());return w};
const packe=(H,N,RA,SI)=>{const I=[],neu=new Int32Array(N.length/BREIT).fill(-1),alt=[];const nimm=A=>{for(let k=0;k<A.length;k++){const i=A[k];let j=neu[i];if(j<0){neu[i]=j=alt.length;alt.push(i)}I.push(j)}};for(const r of RA)nimm(H.D[r]||[]);nimm(SI);const V=new Float32Array(alt.length*BREIT);for(let j=0;j<alt.length;j++){const a=alt[j]*BREIT,b=j*BREIT;for(let k=0;k<BREIT;k++)V[b+k]=N[a+k]}const hoch=new Float64Array(TB);belege(hoch,V,I);return{I,V,neu,hoch}};
const netzVon=(H,m,RA,SI)=>SI.length?packe(H,m.netz.V,RA,SI):fach(H,'n'+RA,()=>packe(H,m.netz.V,RA,SI));
const eckenVon=(H,r)=>{const P0=[],da=new Uint8Array(H.P.length/3);for(const j of H.D[r]||[])if(!da[j]){da[j]=1;P0.push(H.P[j*3],H.P[j*3+1],H.P[j*3+2])}return P0},auflage=H=>fach(H,'kopf',()=>aussen(eckenVon(H,KOPF),RICHTKOPF));
// Fehlt am Kopf noch nichts, stehen auch seine Ausmaße, seine Punkte im Tonbild und die Mitte des Schnitts schon fest
const mitteVon=(L,t,C)=>{let b=L[0],w=1e18;const[x,y,z]=C||[0,0,0];for(let i=0;i<L.length;i++){const e=L[i];if(t!=null&&e.r!==t)continue;const p=e.p,d=(p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2;if(d<w){w=d;b=e}}return b};
const ganzerKopf=H=>fach(H,'ganz',()=>{const L=H.punkte(KOPF).L,fort=new Uint8Array(TB*TB),KO=[1e9,1e9,1e9,-1e9,-1e9,-1e9],mitte=new Map();merke(L,fort);kasten(L,KOPF,KO);return{n:L.length,fort,KO,mitte:C=>{const k=C.join();let e=mitte.get(k);if(!e)mitte.set(k,e=mitteVon(L,null,C));return e}}});
// Vor dem Hieb, in vier Stücken. C = Mitte des Schnitts am Kopf (kd9c3.js)
const vorrat=function*(H,m,C){netzVon(H,m,[KOPF],[]);yield;auflage(H);yield;ganzerKopf(H).mitte(C);yield};

// ══════ Aus dem, was am Mann verschwindet, wird ein eigenes Stück ══════
const standVon=(W,mitTon)=>({V:W.n.V.slice(),I:W.n.I.slice(),L:W.L.map(w=>({...w})),weg:W.weg?.slice()||[],nass:new Map(W.nass),haengt:(W.haengt||[]).slice(),tb:mitTon?W.n.tb.slice():null});
// Die Vorarbeit (kd9c4-4.js) geht denselben Weg in Teilen, mit einer Pause bei jedem yield. Im Hieb läuft alles in einem Zug
const zug=g=>{for(;;){const r=g.next();if(r.done)return r.value}},loese=(W,kurz,S,trennen)=>zug(loeseTeile(W,kurz,S,trennen));
function*loeseTeile(W,kurz,S,trennen){const d=GLIED[kurz.slice(1)]||GLIED[kurz],L=W.lage9;if(!d||!L){trennen();return null}
 const g=d.ohneSeite?'':kurz[0]==='l'?'L':'R',raum=n=>n==='kopf'?KOPF:T[n+g],RA=d.raeume||d.koerper.map(q=>raum(q[0])),m=W.m,H=W.haut,tb=W.n.tb;
 // Vorher merken, danach vergleichen: Das Stück ist genau der Unterschied
 // Hing es schon halb ab (KD9c1-2), liegt seine Haut zum Teil an anderer Stelle im Tonbild (HG.kopie), und kd9c1-2 hat es gerade weggeräumt: Dann gilt der Stand davor
 const alt=W.stand9||standVon(W),tbv=alt.tb||tb,HG=alt.haengt.find(q=>KD9HAENGT.selbes(q.kurz,kurz))/* derselbe Arm, dasselbe Bein */,quelle=q=>{const k=HG?.kopie.get(q);return k!=null&&tbv[k*4+3]?k:q},jenseits=e=>S.q&&(S.q.dazu.some(n=>T[n+g]===e.r)||e.r===S.t&&(S.q.hand&&H.V[e.a+11]===K['hand'+g]||e.p[1]>S.kante(e.p)-.12)),da=[];let lebt=[];if(!HG)for(const r of RA)nurMit(H.punkte(r).L,tbv,da);else for(const r of RA)for(const e of H.punkte(r).L)if(tbv[quelle(e.q)*4+3]>0||HG?.k==='h'&&H.V[e.a+11]===K['hand'+g]/* den Rand der Faust am Handgelenk hat kd9c1-2 schon weggenommen */)da.push(e);yield;trennen();yield;
 if(!HG)lebt=d.ganz?da/* der Kopf geht immer als Ganzes, mit jedem Punkt */:nurOhne(da,tb);else for(const e of da)if(quelle(e.q)===e.q?!tb[e.q*4+3]:jenseits(e))lebt.push(e);
 if(!lebt.length)return null;const voll=d.ganz&&!HG&&ganzerKopf(H),heil=voll&&voll.n===lebt.length?voll:null;let fort;if(heil)fort=heil.fort;else{fort=new Uint8Array(TB*TB);merke(lebt,fort)}const noch=new Set(W.weg||[]),loch=alt.weg.filter(q=>!noch.has(q));
 const mitSchild=g==='L'&&!!m.schild&&d.koerper.some(q=>q[0]==='unterarm'),SI=mitSchild?schildVon(m):[],ST=flaechen(m.netz.V,SI);
 // ── Netz: nur die Dreiecke dieses Glieds, eng gepackt ──
 const{I,V,neu,hoch}=netzVon(H,m,RA,SI);yield;
 // ── Nur die Stoffe, die daran vorkommen: Die Farbtafel ist knapp ──
 const o0=m.netz.tb,NA=Object.entries(m.netz.namen),namen={haut:1},farb=[m.netz.farben[m.netz.namen.haut-1]],auf=[],stoff=i=>{if(auf[i])return auf[i];const n=NA.find(q=>q[1]===i)?.[0]||'x'+i;if(namen[n]==null){farb.push(m.netz.farben[i-1]);namen[n]=farb.length}return auf[i]=namen[n]},roh=new Uint8Array(TB*TB*4),hin=q=>{const i=q*4;roh[i]=stoff(o0[i]);roh[i+1]=o0[i+1];roh[i+2]=o0[i+2]&1;roh[i+3]=255};
 if(!HG)abmal(lebt,o0,roh,auf,stoff,tbv,m.netz.farben.length);else for(const{q}of lebt){hin(q);const t=tbv[quelle(q)*4];if(t&&t<=m.netz.farben.length)stoff(t)/* KD9c4-2: Dellen und Kerben im Blech gehen mit */}for(const q of ST)if(o0[q*4+3])hin(q);yield;
 const m9={...m,vorlage:undefined,helm:null,netz:{V:V.slice(),I:new Uint16Array(I),tb:roh,farben:farb,namen,teile:m.netz.teile}},X=KD9WUNDEN(m9);X.oeffne();X.zeit=W.zeit;X.spaeter9=[];/* was ein eigener deckel erst im nächsten Bild malen will */
 // ── Blut und ältere Wunden wandern mit ──
 // Ihre Hautpunkte hat der Mann schon: übernehmen statt neu suchen (KD9c4-3). Die Fächer G, in denen laufendes Blut sucht, erst wenn sie gebraucht werden
 {const HX=X.haut,da2={};X.haut={...HX,punkte:r=>{if(!HX.D[r]||!RA.includes(+r))return HX.punkte(r);if(da2[r])return da2[r];const Hr=H.punkte(r),L=[];const HL=Hr.L;for(let i=0;i<HL.length;i++){const e=HL[i];if(fort[e.q])L.push({q:e.q,p:e.p,r:e.r,a:neu[e.a/BREIT]*BREIT,zu:heil?e.zu:undefined/* am ganzen Kopf verdeckt Haar und Helm dieselben Punkte wie am Mann (KD9c4-4) */})}let G;return da2[r]={L,get G(){if(!G){G=new Map();const M=new Int32Array(TB*TB);for(let i=0;i<L.length;i++)M[L[i].q]=i+1;for(const[z,A]of Hr.G){const B=[];for(let i=0;i<A.length;i++){const n=M[A[i].q];if(n)B.push(L[n-1])}if(B.length)G.set(z,B)}}return G}}}}}
 const nach=[];for(const n in W.n.namen)nach[W.n.namen[n]]=X.n.namen[n];const t2=X.n.tb,hole=(q,k=q)=>{const i=q*4,j=k*4;t2[i]=nach[tbv[j]]||1;t2[i+1]=tbv[j+1];t2[i+2]=tbv[j+2]&1;t2[i+3]=255};for(const{q}of lebt)hole(q,quelle(q));yield;
 // freier Platz im Tonbild beginnt unter allem, was zum Stück gehört
 const HH=X.n.H;for(let x=0;x<TB;x++)HH[x]=hoch[x];
 let E2;const e2=()=>{if(!E2){E2=new Map();for(const r of RA)for(const e of X.haut.punkte(r).L)E2.set(e.q,e)}return E2},zu2=A=>A?.length?A.map(e=>e2().get(e.q)).filter(Boolean):[];
 alt.L.forEach((w,i)=>{if(!W.L[i].fort||w.fort||!w.v9||w===HG?.w||w.haengt)return;const[a,b]=w.v9.map(v=>v/BREIT),von=X.n.V.length,n0=von/BREIT,A=alt.I.filter(j=>j>=a&&j<b);for(let j=w.v9[0];j<w.v9[1];j++)X.n.V.push(alt.V[j]);/* am hängenden Oberarm saß die Wunde am Knochen der Hand */if(HG?.k==='ua'&&w.amStueck&&W.ort(w.s).ra===HG.t)for(let j=von;j<X.n.V.length;j+=BREIT)if(X.n.V[j+11]===K['hand'+g]){X.n.V[j+11]=X.n.V[j+12]=K['oberarm'+g];X.n.V[j+1]+=14}if(HG?.D.bein&&w.amStueck)KD9HAENGT.zurueck(HG,X.n.V,von,X.n.V.length,W.ort(w.s).ra);for(const j of A)X.n.I.push(j-a+n0);const Q=flaechen(alt.V,A);for(const q of Q)if(tbv[q*4+3])hole(q);belege(HH,alt.V,A);
  X.L.push({...w,nr:X.L.length,rand:zu2(w.rand),rand9:zu2(w.rand9),quellen:zu2(w.quellen),innen:w.innen.map(e=>({...e,c:[nach[e.c[0]]||1,e.c[1]]})),rock:null,g:null,fluss:0,voll:0,v9:[von,X.n.V.length]})});
 if(alt.nass.size)for(const{q}of lebt){const t=alt.nass.get(quelle(q));if(t!=null)X.nass.set(q,t)}
 // Ging es weiter oben ab, als es schon halb durch war, bleibt der alte Schnitt als Kerbe rundum
 if(HG&&HG.k!==kurz.slice(1))for(const e of lebt)if(e.r===HG.t&&Math.abs(e.p[1]-HG.S.kante(e.p))<.75&&t2[e.q*4+3])X.malt(e.q,X.S.tief,0);
 X.weg=loch.filter(q=>!t2[q*4+3]||e2().has(q));X.gelesen=1e9;
 // ── Schnittfläche: derselbe Stumpf, am Schnitt gespiegelt ──
 yield;const w={s:S.s,innen:[],rand:[],gefuellt:0,voll:0,menge:0,g:null,quellen:[],fluss:0,an:X.zeit,nr:X.L.length};X.L.push(w);const v0=X.n.V.length,i0=X.n.I.length;try{w.echt=!!(d.deckel||deckel)(X,S.s,S,w)}catch(e){if(e.message!=='Tonbild voll')throw e;X.n.V.length=v0;X.n.I.length=i0}w.v9=[v0,X.n.V.length];if(!w.echt)w.O??=X.ort(S.s).O;
 X.netz.wund={V:new Float32Array(X.n.V),I:new Uint16Array(X.n.I),stand:1};X.stuempfe=[{s:S.s,w,kurz,S}];yield;
 // Der Schild hängt nicht mehr am Mann
 for(const q of ST)if(tb[q*4+3]){tb[q*4+3]=0;W.merk(q)}
 const q=new Stueck(W,X,m9,kurz,S,d,g,L,lebt,SI,HG,heil);m9.stueck9=q;X.figur.stueck9=q;(W.stuecke??=[]).push(q);if(W.einfach)X.fern(true);return q}
function deckel(X,s,S,w){const kn=K[S.q.teil+S.seite],S2={...S,s,N:[-S.N[0],S.N[1],-S.N[2]],C:flip(S.C),kante:p=>-S.kante(p),q:{...S.q,knochen:S.q.knochen.map(([x,z,r,v])=>[x,z,r,v*.5])/* am Stück steht der Knochen weniger weit heraus */}},v0=X.n.V.length;
 const Y=Object.create(X,{schnitt9:{value:S2},strahl:{value:(ra,o,r)=>{const h=X.strahl(ra,flip(o),flip(r));return h&&{...h,p:flip(h.p),n:flip(h.n),f:[0,0,0],kn,k2:kn,w:0}}},haut:{value:{V:X.haut.V,punkte:t=>({L:X.haut.punkte(t).L.map(e=>({...e,p:flip(e.p),o:e}))})}},zu:{value:e=>X.zu(e.o)}});
 const SW=KD9STUMPF.WERTE,bl=SW.blutig;SW.blutig=S.kurz.slice(1)==='h'?[.5,2.4]:[.9,4.2];/* an der Hand wäre sonst alles rot */try{if(!KD9ART.find(a=>a.n==='stumpf').baue(Y,s,w))return false}finally{SW.blutig=bl}
 for(let o=v0;o<X.n.V.length;o+=BREIT){X.n.V[o+1]*=-1;X.n.V[o+4]*=-1;X.n.V[o+9]*=-1}for(const e of w.innen)e.p=flip(e.p);w.rand=w.rand.map(e=>e.o);w.O=flip(w.O);w.h.p=flip(w.h.p);w.h.n=flip(w.h.n);return true}

// ══════ Das Stück bewegt sich ══════ ein bis drei feste Körper mit totem Gelenk dazwischen, wie physik.js, nur viel kleiner. Es berührt den Sand mit den äußersten Punkten seiner echten Haut, darum liegt es auf und steckt nicht darin
class Stueck{constructor(W,X,m9,kurz,S,d,g,L,lebt,SI,HG,heil){this.von=W;this.W=X;this.m=m9;this.kurz=kurz;this.zeit=0;this.still=0;this.ruht=false;this.blass=0;this.prall=null;this.d=d;this.g=g;
 // Alle Knochen im Augenblick des Hiebs, auch Schild, Hals und Gesicht
 const k=F3.knochen(W.m,L.Q,{dreh:0,hoch:0}),gr=W.m.gross||1,R={},O={};for(const n in k.VR)if(k.VR[n].map&&k.VO[n]){const f=/kopf|waffe|schild/.test(n)?1:gr;R[n]=k.VR[n].map(a=>a.map(v=>v/f));O[n]=k.VO[n].map(v=>v/gr)}for(const n in L.R)if(R[n]&&!/becken|brust/.test(n)){R[n]=L.R[n];O[n]=L.O[n]}
 const V0=W.vor9,dt=W.dt9||1/60,fest=n=>n==='gesicht'?'kopf':n;
 this.K=d.koerper.map(([n0,mit,kilo],i)=>{const n=n0+g,RB=R[n],OB=O[n],r=n0==='kopf'?KOPF:T[n],KO=[1e9,1e9,1e9,-1e9,-1e9,-1e9],P0=[],dazu=(x,y,z)=>{if(x<KO[0])KO[0]=x;if(y<KO[1])KO[1]=y;if(z<KO[2])KO[2]=z;if(x>KO[3])KO[3]=x;if(y>KO[4])KO[4]=y;if(z>KO[5])KO[5]=z};
  // Ausmaße aus allen Hautpunkten (in den Achsen ihres Knochens liegen sie schon richtig), zum Auflegen nur die Ecken des Netzes jenseits des Schnitts und die Haut dicht am Schnittrand
  const ganz=!S.q&&r===KOPF&&!d.raeume,nah=S.q&&r===S.t;if(heil&&r===KOPF)for(let j=0;j<6;j++)KO[j]=heil.KO[j];else kasten(lebt,r,KO);if(nah||!i&&d.raeume)for(const e of lebt){const p=e.p;if(e.r===r){if(nah&&p[1]-S.kante(p)<.5)P0.push(p[0],p[1],p[2])}else if(!i&&!d.koerper.some(q=>(q[0]==='kopf'?KOPF:T[q[0]+g])===e.r)){const x=um(RB,sub(W.wo(L,e),OB));dazu(...x);P0.push(...x)}}
  if(!ganz){const H=W.haut,da=new Uint8Array(H.P.length/3);for(const j of H.D[r]||[])if(!da[j]){da[j]=1;const p=[H.P[j*3],H.P[j*3+1],H.P[j*3+2]];if(!S.q||r!==S.t||(S.q.hand&&H.V[j*BREIT+11]===K['hand'+g])||p[1]>S.kante(p))P0.push(p[0],p[1],p[2])}}
  const kn={},an=x=>{const y=R[x+g]?x+g:x;if(R[y])kn[y]={R:inA(RB,R[fest(y)]),o:um(RB,sub(O[y],OB))}};mit.forEach(an);const PS=[];if(n0==='unterarm'&&SI.length){kn.schild={R:inA(RB,R.schild),o:um(RB,sub(O.schild,OB))};for(const j of new Set(SI)){const v=W.m.netz.V,p=j*BREIT;PS.push(add(mal(kn.schild.R,[v[p],v[p+1],v[p+2]]),kn.schild.o))}}
  const mitte=A=>{const a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(const p of A)for(let c=0;c<3;c++){a[c]=Math.min(a[c],p[c]);b[c]=Math.max(b[c],p[c])}return[a.map((v,c)=>(v+b[c])/2),a.map((v,c)=>(b[c]-v)/2)]};
  const leer=KO[0]>KO[3],c1=[0,1,2].map(j=>leer?0:(KO[j]+KO[j+3])/2),h1=[0,1,2].map(j=>leer?0:(KO[j+3]-KO[j])/2),sk=PS.length?KD4SCHADENWERTE.WAFFEN[W.m.schild.def]?.kilo||M.schildKilo:0,ma=kilo+sk,c=PS.length?add(c1.map(v=>v*kilo/ma),mitte(PS)[0],sk/ma):c1,h=PS.length?(PS.forEach(p=>dazu(...p)),[0,1,2].map(j=>(KO[j+3]-KO[j])/2)):h1,pk=ganz?auflage(W.haut).slice():aussen([...P0,...PS.flat()],r===KOPF?RICHTKOPF:RICHT);if(!pk.length)pk.push([0,0,0]);
  const Ib=[h[1]**2+h[2]**2,h[0]**2+h[2]**2,h[0]**2+h[1]**2].map(v=>1/(ma*Math.max(v,5)/3*1.25)),X0=add(OB,mal(RB,c)),b={n,n0,kn,c,im:1/ma,ii:Ib,pk:pk.map(p=>sub(p,c)),X:X0,Q:qR(RB),R:RB,v:[0,0,0],w:[0,0,0],a:sub([c1[0],c1[1]-h1[1],c1[2]],c),e:sub([c1[0],c1[1]+h1[1],c1[2]],c),r:Math.min(h1[0],h1[2]),weit:Math.max(...pk.map(p=>len(sub(p,c)))),trifft:false};
  // Schwung, den das Glied schon hatte
  if(V0?.R[n]){const x1=add(V0.O[n],mal(V0.R[n],c));b.v=sub(X0,x1).map(v=>v/dt);b.w=qr(qm(b.Q,qk(qR(V0.R[n])))).map(v=>v/dt);const l=len(b.v),lw=len(b.w);if(l>220)b.v=b.v.map(v=>v*220/l);if(lw>M.dreh)b.w=b.w.map(v=>v*M.dreh/lw)}return b});
 this.voll=cl(.12+d.koerper.reduce((s,q)=>s+q[2],0)*.3,.2,1);/* in einer Hand ist wenig Blut, sonst sieht man vor Rot keine Haut */
 this.G=d.gelenk.map((n,i)=>{const k=GNR[n+g],b=this.K[i],c=this.K[i+1];return{k,LG:WE.gelenk[GELENK[k][1]],a:um(b.R,sub(O[c.n],b.X)),b:um(c.R,sub(O[c.n],c.X))}});
 // Schwung des Hiebs: Er trifft an der Schnittfläche, darum dreht sich das Stück von selbst
 {const b=this.K[0],Cl=um(b.R,sub(W.wo(L,heil?heil.mitte(S.C):mitteVon(lebt,S.t,S.C)),b.X));
  // Hing es schon, fällt es aus der Lage, in der es hing
  if(HG){const lage={};if(HG.D.bein){/* KD9c2-2 */const wa=HG.k==='t'?[HG.FB,HG.OB]:[HG.FA,HG.OA];if(HG.k==='t')lage['schenkel'+g]=[HG.FA,HG.OA];if(HG.k==='t'||kurz.slice(1)!=='t'){lage['wade'+g]=wa;if(wa[0])lage['fuss'+g]=[HG.fr.map(a=>mal(wa[0],a)),add(wa[1],mal(wa[0],[0,HG.HD,0]))]}}else if(HG.k==='ua'){lage['oberarm'+g]=[HG.FA,HG.OA];lage['unterarm'+g]=[HG.FB,HG.OB]}else if({h:1,fa:2,ua:3}[kurz.slice(1)]<={h:1,fa:2}[HG.k])lage['unterarm'+g]=[HG.FA,HG.OA];for(const q of this.K){const l=lage[q.n];if(!l?.[0])continue;q.R=l[0];q.Q=qR(l[0]);q.X=add(l[1],mal(l[0],q.c));q.v=[0,0,0];q.w=[0,0,0]}}
  const Rt=L.R[PH.TEIL[S.s.t]]||b.R,ri=mal(Rt,norm(S.s.ri)),ma=this.K.reduce((s,q)=>s+1/q.im,0),v=cl(Math.sqrt(2*M.schwung*Math.max(4,S.s.wucht||30)/Math.min(ma,3))*JE,...M.tempo),z=norm([ri[0],Math.min(0,ri[1])*.5-M.hoch,ri[2]+M.vor]),C=add(b.X,mal(b.R,Cl));
  for(const q of this.K)q.v=add(q.v.map(x=>x*.6),z,v);const w=this.traege(b,kreuz(sub(C,b.X),z.map(x=>x*v/b.im*.55)));b.w=add(b.w,w);const l=len(b.w);if(l>M.dreh)b.w=b.w.map(x=>x*M.dreh/l)}
 this.L={R:{},O:{},Q:{stueck9:this},tuch:false};for(const n of KN){this.L.R[n]=EINS;this.L.O[n]=WEIT}this.stelle();this.P={stueck9:1,miene:'dead',leben:{haut:0}}}
 traege(b,v){const u=um(b.R,v);return mal(b.R,[u[0]*b.ii[0],u[1]*b.ii[1],u[2]*b.ii[2]])}
 dreh(b,v){const q=b.Q,[x,y,z]=v;b.Q=qn([q[0]+.5*(x*q[3]+y*q[2]-z*q[1]),q[1]+.5*(y*q[3]+z*q[0]-x*q[2]),q[2]+.5*(z*q[3]+x*q[1]-y*q[0]),q[3]-.5*(x*q[0]+y*q[1]+z*q[2])]);b.R=Rq(b.Q)}
 // Stelle ra an b (und rb an c) um d verschieben, höchstens hoechst. Gibt zurück, wie viel
 zieh(b,ra,d,c,rb,hoechst=1e9){const l=len(d);if(l<1e-9)return 0;const e=d.map(v=>v/l),ta=kreuz(ra,e),ia=this.traege(b,ta);let w=b.im+dot(ta,ia),ib;if(c){const t=kreuz(rb,e);ib=this.traege(c,t);w+=c.im+dot(t,ib)}const p=Math.min(l/w,hoechst);b.X=add(b.X,e,p*b.im);this.dreh(b,ia.map(v=>v*p));if(c){c.X=add(c.X,e,-p*c.im);this.dreh(c,ib.map(v=>-v*p))}return p}
 // Knochen und Gelenke des Bilds aus den Körpern
 stelle(){const{R,O}=this.L;for(const b of this.K){const o=add(b.X,mal(b.R,b.c),-1);R[b.n]=b.R;O[b.n]=o;for(const n in b.kn){R[n]=ausA(b.R,b.kn[n].R);O[n]=add(o,mal(b.R,b.kn[n].o))}}if(R.hals!==EINS)this.L.hals=[R.hals,O.hals];if(this.g===''&&R.kopf!==EINS)R.gesicht=R.kopf}
 schritt(dt){this.zeit+=dt;const n=M.teile,h=dt/n;if(this.ruht)this.weckt();if(!this.ruht){let auf=false;
   for(let i=0;i<n;i++){for(const b of this.K){b.v[1]+=h*G0;b.X0=b.X;b.R0=b.R;b.Q0=b.Q;b.vy=b.v[1];b.X=add(b.X,b.v,h);this.dreh(b,b.w.map(v=>v*h));b.an=0}
    for(let r=0;r<2;r++){for(let j=0;j<this.G.length;j++){const g=this.G[j],b=this.K[j],c=this.K[j+1],q=qm(qk(b.Q),c.Q),z=erlaubt(GELENK[g.k],q,g.LG);if(z){const f=mal(b.R,qr(qm(z,qk(q))));const l=len(f);if(l>1e-6){const e=f.map(v=>v/l),ib=this.traege(b,e),ic=this.traege(c,e),p=l*.35/(dot(e,ib)+dot(e,ic));this.dreh(b,ib.map(v=>-v*p));this.dreh(c,ic.map(v=>v*p))}}const ra=mal(b.R,g.a),rb=mal(c.R,g.b);this.zieh(c,rb,sub(add(b.X,ra),add(c.X,rb)),b,ra)}
     for(const b of this.K)this.boden(b)}
    for(const b of this.K){b.v=sub(b.X,b.X0).map(v=>v/h);b.w=qr(qm(b.Q,qk(b.Q0))).map(v=>v/h);const war=b.trifft;b.trifft=b.an>0;if(b.trifft){auf=true;const sacht=len(b.v)<24&&len(b.w)<4,f=Math.exp(-h*(M.rollt+(sacht?10:0)))/* fast still: kein Wippen, der Sand hält es fest */;b.w=b.w.map(v=>v*f);if(sacht){b.v[0]*=f;b.v[2]*=f}if(!war&&b.vy>70){/* kurzer Hopser, Staub */b.v[0]*=M.schluckt;b.v[2]*=M.schluckt;b.w=b.w.map(v=>v*M.schluckt);b.v[1]=Math.min(b.v[1],-b.vy*M.federt);const p=[b.X[0],boden,b.X[2],b.vy/b.im];if(!this.prall||p[3]>this.prall[3])this.prall=p}}else if(b.v[1]>0)b.vy=b.v[1]}
    for(let j=0;j<this.G.length;j++){const b=this.K[j],c=this.K[j+1],f=1-Math.exp(-h*M.gelenk),d=sub(c.w,b.w),s=b.ii[0]+c.ii[0];b.w=add(b.w,d,f*b.ii[0]/s);c.w=add(c.w,d,-f*c.ii[0]/s)}}
   this.weiche(dt);for(const b of this.K){if(this.von.wand)for(const p of[b.a,b.e]){const x=add(b.X,mal(b.R,p)),c=this.von.wand(x[0],x[1],x[2],b.r);if(c){b.X=[b.X[0]+c[0],b.X[1],b.X[2]+c[1]];const l=Math.hypot(...c)||1,vn=(b.v[0]*c[0]+b.v[2]*c[1])/l;if(vn<0){b.v[0]-=c[0]/l*vn*1.15;b.v[2]-=c[1]/l*vn*1.15}}}if(b.X.some(v=>!Number.isFinite(v)))throw Error('Stück entgleist')}
   const ruhig=auf&&this.K.every(b=>len(b.v)<M.ruhe[0]&&len(b.w)<M.ruhe[1]);this.still=ruhig?this.still+dt:0;if(this.still>M.ruhe[2]){this.ruht=true;this.tief0=null;for(const b of this.K){b.v=[0,0,0];b.w=[0,0,0]}}this.stelle()}
  // Was der deckel aufgeschoben hat, kommt im Bild nach dem Hieb. Der erste Schritt läuft noch im selben Bild wie das Abtrennen, so lange wartet auch das Blut
  if(this.W.spaeter9.length){if(!this.warte){this.warte=dt;return}this.W.offen=false;for(const f of this.W.spaeter9.splice(0))f();dt+=this.warte}
  this.blute(dt)}
 boden(b){if(b.X[1]+b.weit<boden)return;for(const p of b.pk){let r=mal(b.R,p);const y=b.X[1]+r[1]-boden;if(y<=0)continue;const no=this.zieh(b,r,[0,-y,0]);b.an+=no;r=mal(b.R,p);const v=sub(add(b.X0,mal(b.R0,p)),add(b.X,r));v[1]=0;this.zieh(b,r,v,null,null,no*M.reibung)}}
 // Männer: wer darauf tritt oder fällt, schiebt es zur Seite. Nur waagerecht, mit begrenztem Tempo
 stoesse(f){for(const W of this.von.alle||[this.von]){const L=W.lage9;if(!L||W===this.von&&this.zeit<M.frei)continue;const B=L.O.becken,z=this.K[0].X,m=add(B,mal(L.R.becken,[0,-30,0]));if(Math.hypot(m[0]-z[0],m[2]-z[2])>75)continue;for(const[a,e,r]of glieder(W,L))for(const b of this.K){const p=add(b.X,mal(b.R,b.a)),q=add(b.X,mal(b.R,b.e)),[d,x,y]=nah(a,e,p,q),t=r+b.r-d;if(t>0)f(b,t,x,y)}}}
 weiche(dt){const S=[];this.stoesse((b,t,x,y)=>{let n=[y[0]-x[0],0,y[2]-x[2]];if(Math.hypot(n[0],n[2])<.5)n=[b.X[0]-x[0]+.01,0,b.X[2]-x[2]];S.push([b,t,norm(n)])});
  for(const[b,t,n]of S){if(b.trifft&&S.some(q=>q[0]===b&&dot(q[2],n)<-.3)){/* eingeklemmt, etwa zwischen den Beinen eines Liegenden: Beide Seiten schöben es sonst endlos hin und her (KD9c4-3) */b.v[0]*=.8;b.v[2]*=.8;continue}const soll=Math.min(M.schieb,t*14),v=dot(b.v,n);if(v<soll)b.v=add(b.v,n,soll-v)}}
 weckt(){if((this.takt=(this.takt||0)+1)%3)return;let t0=0;this.stoesse((b,t)=>{t0=Math.max(t0,t)});if(this.tief0==null)this.tief0=t0;else if(t0>this.tief0+.7){this.ruht=false;this.still=0}else this.tief0=Math.min(this.tief0,t0)}
 // Kein Herz schiebt mehr: Es läuft aus, wird bleich und trocknet
 blute(dt){const X=this.W,t=this.zeit,b=M.blutet[0]*this.voll*Math.exp(-t/M.blutet[1]);let d=dt;if(this.ruht&&t>14&&!X.laeufer.length){/* kaum noch etwas zu tun */if((this.faul=(this.faul||0)+1)%15)return;d=dt*15;X.tn=14}X.schritt(d,this.L,null,X.L.map((_,i)=>i===X.L.length-1&&b>.02?b:0));
  for(const q of X.tropfen.splice(0))if(this.von.tropfen.length<60)this.von.tropfen.push(q);const h=-Math.round(cl((t-M.blass[0])/(M.blass[1]-M.blass[0]),0,1)*4)/6;if(h!==this.blass)this.P.leben={haut:this.blass=h}}
}
// Kapseln eines Manns: [Anfang, Ende, Halbmesser], ohne das, was ihm fehlt
const glieder=(W,L)=>{if(L.kap9)return L.kap9;const O=L.O,R=L.R,ab=new Set();for(const q of W.stuecke||[])for(const b of q.K)ab.add(b.n);const be=add(O.becken,mal(R.becken,[0,-28,0])),A=[[be,add(O.brust,mal(R.brust,[0,CY+4,0])),7]];if(!ab.has('kopf'))A.push([O.kopf,add(O.kopf,mal(R.kopf,[0,2,0])),7]);
 for(const g of['R','L']){const p=(n,y,r,z=0)=>{if(!ab.has(n+g))A.push([O[n+g],add(O[n+g],mal(R[n+g],[0,y,z])),r])};p('oberarm',14,3);p('unterarm',15,2.8);p('schenkel',15.2,4.4);p('wade',15.2,3.4);p('fuss',1,2.6,6)}return L.kap9=A};
// Kürzester Abstand zweier Strecken: [Abstand, Punkt auf der ersten, Punkt auf der zweiten]
const nah=(p,a,q,b)=>{const u=sub(a,p),v=sub(b,q),c=sub(p,q),A=dot(u,u)||1e-9,D=dot(v,v)||1e-9,E=dot(u,v),C=dot(u,c),F=dot(v,c),N=A*D-E*E;let s=N>1e-6?cl((E*F-C*D)/N,0,1):.5,t=(E*s+F)/D;if(t<0){t=0;s=cl(-C/A,0,1)}else if(t>1){t=1;s=cl((E-C)/A,0,1)}const x=add(p,u,s),y=add(q,v,t);return[len(sub(x,y)),x,y]};

// ══════ Anschluss an die Wunden ══════
const trenne0=P.trenne9;P.trenne9=function(S){loese(this,S.kurz,S,()=>trenne0.call(this,S))};
const neu0=P.neu;P.neu=function(s,L){if(L)this.lage9=L;const w=neu0.call(this,s,L);if(this.haengt&&!this.merkt9){/* kd9c1-2.js räumt ein hängendes Stück weg, bevor es ganz abgeht: Vorher merken, wie es aussah */this.merkt9=true;const n=this.neu;this.neu=function(s1,L1){this.offen=false;/* sonst lädt der Grafikchip nicht nach, was gleich weggeräumt wird, und die Hand bliebe in der Luft */if(this.ab9?.has(s1)&&this.haengt.length)this.stand9=standVon(this,true);try{return n.call(this,s1,L1)}finally{this.stand9=null}}}return w};
const schritt0=P.schritt;P.schritt=function(dt,L,I,fluss){if(L&&L!==this.lage9){this.vor9=this.lage9;this.lage9=L;this.dt9=dt}const aus=schritt0.call(this,dt,L,I,fluss);if(this.stuecke)for(const q of this.stuecke)q.schritt(dt);return aus};
const fern0=P.fern;P.fern=function(an,nochmal){fern0.call(this,an,nochmal);if(!nochmal)for(const q of this.stuecke||[])q.W.fern(an)};

// ══════ Bild ══════ Knochen des Stücks statt des ganzen Manns, sonst malt chip.js wie immer
const LEER=new Float32Array(9*49*4),KEINE=new Float32Array(0),knochen0=F3.knochen;
const knochenVon=(q,m,si)=>{const g=m.gross||1,s=Math.sin((si.dreh||0)*RAD),c=Math.cos((si.dreh||0)*RAD),Sh=Math.sin((si.hoch||0)*RAD),Ch=Math.cos((si.hoch||0)*RAD),dir=v=>{const x=v[0]*c+v[2]*s,d=v[2]*c-v[0]*s;return[x,v[1]*Ch+d*Sh,d*Ch-v[1]*Sh]},ort=p=>{const a=dir(p);return[a[0]*g+(si.x||0),a[1]*g+(si.y||0),a[2]*g+(si.z||0)]},{R,O}=q.L,VR={},VO={},D=new Float32Array(KN.length*16),mitte=ort(q.K[0].X);
 KN.forEach((n,i)=>{if(R[n]===EINS){D.set([0,0,0,0,0,0,0,0,0,0,0,0,...mitte,1],i*16);VR[n]=EINS;VO[n]=mitte;return}const f=/kopf|schild/.test(n)?1:g,r=R[n].map(a=>dir(a).map(v=>v*f)),o=ort(O[n]);VR[n]=r;VO[n]=o;D.set([...r[0],0,...r[1],0,...r[2],0,...o,1],i*16)});
 // Gelenke für den Schatten am Boden
 const A={},G=q.g||'R',ende=(b,p)=>add(b.X,mal(b.R,p)),NA=q.K[0].n0==='kopf'?['brust','kopf']:/arm/.test(q.K[0].n0)?['schulter'+G,'ellbogen'+G,'hand'+G]:['huefte'+G,'knie'+G,'fuss'+G],ab=NA.length-1-q.K.length;q.K.forEach((b,i)=>{const j=Math.max(0,ab)+i;if(!i)A[NA[j]]=ende(b,b.a);A[NA[j+1]]=ende(b,b.e)});
 return{D,knie:0,streifen:0,behang:null,rock:LEER,deckt:-99,VR,VO,A,ort,flecken:KEINE}};
F3.knochen=(m,Q,si)=>m.stueck9?knochenVon(m.stueck9,m,si||{}):knochen0(m,Q,si);
const leute=W=>(W?.stuecke||[]).map(q=>({m:q.W.figur,P:q.P,dreh:0,welt:[0,0,0]}));
// Kampfszene (KD9SZENE) mit Stücken: Staub beim Aufprall, Tropfen im Sand, der Stumpf statt des geschrumpften Glieds
const szene=Klasse=>class extends Klasse{schritt(){super.schritt();if(!this.W)return;for(const w of this.W)if(w.alle!==this.W){w.alle=this.W;w.wand=ARENA.kontakt}for(const w of this.W)for(const q of w.stuecke||[])if(q.prall){const[x,,z,k]=q.prall;q.prall=null;this.S.staub(x,z,Math.round(cl(k/60,2,9)),cl(k/500,.45,1));this.S.kuhle(x,z,5,3,0,1)}}
 leute(){const L=super.leute();return[...L.map((l,i)=>this.W[i]?{...l,P:{...l.P,weg:KD9STUMPF.weg(this.W[i],l.P.weg)}}:l),...this.W.flatMap(leute)]}};
window.KD9STUECK={melde,loese,loeseTeile,zug,vorrat,leute,szene,GLIED,WERTE:M,Stueck};
})();
