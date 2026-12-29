// WAS DIE DATEI TUT: BF22c (BEWEGUNG3D_FAHRPLAN.md): die gerade Faust rechts in 3D, Vorabfassung vor dem Muster BF4. Der hintere Fuß drückt, die Hüfte dreht, die Schulter folgt, zuletzt streckt sich der Arm. Die Faust kommt auf derselben Linie zurück ans Kinn, die andere deckt.
// Gilt für die Schlagart 'faust-rechts' (angemeldet in ../anschluss-koerper.js, dort stehen Abstand und Ausfallschritt). Alle Zahlen, die das Aussehen bestimmen, stehen im Block SCHRAUBEN, darunter wird nur gerechnet.
// Uhr: bis zum Treffer die des Schlags (kampf.js), danach die eigene (Sekunden seit dem Treffer). Vorlage: dist/natur/faust-gerade.js (FS5), neu in der Tiefe entworfen. Aufbau wie ../stich.js (BF16).
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;
// ══════ SCHRAUBEN ══════ je Zeile [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Punkte (42,3 = ein Meter), Grad, Millisekunden
const SCHRAUBEN={
 // Ausholen
 ausholen:      [1,1,1],          // wie weit die Faust neben die Schulter zurückgeht (1 = wie in FAUST.aus). Der Tölpel verrät sich
 losAb:         [.48,.46,.42],    // ab diesem Teil des Schlags geht die Faust nach vorn
 ausholenTempo: [190,157,130],    // ms bis er voll ausgeholt hat
 gewichtZurueck:[-5.5,-3.8,0],     // Becken beim Ausholen nach hinten: erst aufs hintere Bein (Punkte)
 lehntZurueck:  [-9.3,-5.7,-.8],       // Brust beim Ausholen (Grad, minus = nach hinten)
 huefteAus:     [2,-.1,-11.8],      // Becken dreht beim Ausholen zur Schlaghand (Grad)
 schulterAus:   [-24.9,-10.8,-7.8],    // Brust gegen das Becken beim Ausholen
 // Zuschlagen
 huefteVor:     [31,28.1,27.7],       // Becken im Treffer nach vorn gedreht. Der Tölpel schlägt fast nur aus dem Arm
 schulterVor:   [33,25.7,26.1],       // … und die Brust gegen das Becken
 huefteEher:    [10,55,63],       // so viele ms ist die Hüfte der Faust voraus (Kraft vom Boden in die Hand)
 schulterEher:  [19.6,36,47],        // so viele ms ist die Schulter der Faust voraus
 // Gewicht und Schritt
 gewichtVor:    [1,3.7,6.1],          // Becken im Treffer nach vorn (Punkte)
 lehntVor:      [6.8,10.9,11.3],       // Brust im Treffer nach vorn (Grad), der Tölpel fällt hinterher
 tiefAus:       [1.7,3.7,2.8],      // Knie beim Ausholen
 tiefVor:       [1.4,2.6,4.6],        // Knie im Treffer
 schrittKuerzer:[.1,-.7,.1],          // um so viele Punkte ist der Ausfallschritt kürzer als in kampf.js
 macht_platz:   [9.7,10,14],          // steht der andere zu nah, geht er beim Ausholen so weit zurück, damit der Arm sich strecken kann (Punkte)
 // Nachschwingen und Rückweg
 haelt:         [55,90,23.9],       // ms bleibt der Arm vorn, wenn er nichts trifft
 sitzt:         [61,60,70],       // … und wenn er trifft
 sackt:         [1,2.9,.2],          // so weit sinkt die Faust dabei ab
 zieht:         [342,352,330],    // ms, bis die Faust wieder am Kinn ist
 deckung:       [507,316,267],    // ms von dort in die Grundstellung
 zurueckTempo:  [40,68,50],       // Schritt zurück (Punkte je Sekunde)
 zurueckZieht:  [296,303,219],    // … und wie entschlossen er losgeht
 haeltFest:     [25.3,27.3,35],       // so fest führt er Schulter und Ellbogen beim Ausholen (1 = schlaff)
 loest:         [14.2,16.4,15],          // … und im Schlag: locker, sonst bremst er sich selbst
 spannt:        [44,57,60],          // so viel fester spannt er Schulter und Ellbogen nach dem Treffer an. Ohne das ist der Arm dort fast lose und schwingt am Kinn vorbei
 // Andere Hand
 linksDeckt:    [.6,.8,1],       // wie weit die andere Faust zum Kinn kommt
 linksFest:     [33,26,28.3],       // so fest hält er sie
 linksHaengt:   [5.2,1.2,3.6],          // beim Anfänger sinkt sie stattdessen (Punkte)
 // Führung des Arms
 vorhalt:       [0,0,1.5],       // so viele ms eher will der Arm, was er soll, weil er nachhinkt
 zieltWeit:     [24,24,24],       // so weit darf das Zielen die Faust von der Bahn wegführen (Punkte)
 tief:          [-7.9,-4.7,-5.2],   // so weit hinter die Mitte des Ziels schlägt er durch (minus = davor, der Kopf ist dort schon rund 10 Punkte dick)
 hoeher:        [.6,.2,.8]           // so viele Punkte höher zielt er, als kampf.js es schon tut
};
// Faust von der Mitte der Brust aus [nach links, nach unten, nach vorn], in den Achsen des Mannes; Ellbogen in den Achsen der Brust
// Die Schulter sitzt bei [-10,1,1]. Näher als 10,5 Punkte darf die Faust ihr nie kommen, so weit beugt der Ellbogen, sonst schlägt der Arm aus
const FAUST={
 aus:    [[-10.3,-4.6,8.1],[-9.7,-7.5,8],[-9,-5,8.4]],      // ausgeholt
 vor:    [[-3,-17,23],[-3,-17,23],[-3,-17,23]],   // im Treffer (das Ziel rückt sie noch zurecht)
 kinn:   [[-9.7,-7.7,10.8],[-8.3,-5.8,16.3],[-10.6,-7.9,11.1]],      // zurück am Kinn
 polAus: [[-.49,.74,.02],[-.68,.91,-.58],[-.53,.65,-.06]],
 polVor: [[-.57,.94,-.53],[-.38,.94,-.16],[-.89,.98,-.34]],
 polKinn:[[-.7,.79,-.59],[-.63,.45,.24],[-.53,.51,-.59]],
 links:  [[4.2,-6,13.5],[5.8,-6.2,9.3],[4.3,-7.9,12.7]],         // die andere Faust deckt
 polL:   [[.74,.43,-.23],[.59,.72,-.27],[.95,.97,-.67]]};
// Für alle Stufen gleich
const GLEICH={
 gewicht:{aus:.32,vor:.68,zug:.5},          // Anteil auf dem vorderen Fuß: ausgeholt, im Treffer, zurück am Kinn
 kopf:{gegen:.95,neigt:.7,kinn:3},          // so weit dreht der Kopf gegen Becken und Brust zurück, so viel der Vorlage hebt er auf, Kinn auf die Brust (Grad)
 beckenNeigt:3,                             // Becken im Treffer nach vorn (Grad)
 zug:{becken:.25,brust:.2,lehnt:.35,huefte:.2,tief:.9}, // so viel vom Treffer ist noch da, wenn die Faust wieder am Kinn ist
 takt:400,                                  // auf so viele ms bis zum Treffpunkt ist ausholenTempo gedacht, schlägt er rascher, holt er auch rascher aus
 loestBis:.6,                              // ab diesem Teil des Schlags ist er ganz locker
 loest:.03,                                 // kleiner Vorlauf aus dem Ausholen heraus (Anteil)
 fest:.85,lenkt:90,                          // ab diesem Teil des Schlags folgt er dem Kopf nur noch mit so vielen Punkten je Sekunde
 genauAb:.6,                                // ab diesem Teil rechnet er mit der Brust, wo sie ist, statt wo sie sein wird
 lenktAb:.45,lenktBis:.85,                  // in diesem Teil lenkt er die Faust von der freien Bahn auf das Ziel
 engAb:4,                                   // erst wenn so viele Punkte zum richtigen Abstand fehlen, macht er sich Platz
 rueckt:.7,zurueckAb:.9,                    // bis auf so viel Ausfallschritt rückt er vorher heran; nach so viel vom Halten geht er zurück
 arm:{g:2.4,sanft:1.1,festAb:.35,festBis:.8,eilt:.0008,grund:.01,hoechst:.9,drall:.35},// Schlagarm: g zieht ihn auf die Bahn zurück (sanft: beim Ausholen bis festAb und nach festBis des Rückwegs), eilt und grund: so weit eilt der Befehl voraus, hoechst und drall = Bogenmaß, mehr will er nie auf einmal
 bremst:.12,schwung:60,                   // so lange (Sekunden) läuft der Schwung der Faust nach dem Treffer aus, höchstens so viel davon (Punkte je Sekunde)
 prallt:.13,nimmtAuf:30,                    // so lange nach dem Treffer (Sekunden) nimmt er die Faust dort auf, wo der Aufprall sie hingestoßen hat, und wie rasch (je Sekunde)
 streckt:26.6,                              // weiter als so viele Punkte (von 28) streckt er den Arm nie, sonst schlägt er den Ellbogen durch
 fuehrt:.1,                                 // so lange (Sekunden) setzt die Führung des Arms ein und klingt am Ende aus
 lebt:180,                                  // ms, um aus der Grundstellung vom Anfang in die lebende zu kommen
 weich:.12};                                // Übergang aus der Grundstellung (Sekunden)
// ══════ Ende der SCHRAUBEN ══════
const RAD=Math.PI/180,cl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},P=()=>node?require('../../physik.js'):W.KD3PHYSIK;
const punkt=(n,s)=>FAUST[n][0].map((v,c)=>s<=5?zw(v,FAUST[n][1][c],(s-1)/4):zw(FAUST[n][1][c],FAUST[n][2][c],(s-5)/5));
const wert=(n,s)=>{const L=SCHRAUBEN[n];return s<=5?zw(L[0],L[1],(s-1)/4):zw(L[1],L[2],(s-5)/5)};
function baue(z,g){const S={};for(const n in SCHRAUBEN)S[n]=wert(n,z.stufe);
 S.ausholenTempo*=z.schlag.hit/GLEICH.takt;
 const G=g,hit=z.schlag.hit,F=Object.fromEntries(Object.keys(FAUST).map(n=>[n,punkt(n,z.stufe)])),k=GLEICH.kopf,blick=(be,br,vo)=>[-(be+br)*RAD*k.gegen,(k.kinn-vo*k.neigt)*RAD,0],um=(a,b,f)=>a.map((v,c)=>v+(b[c]-v)*f);
 /* Er lehnt sich zum Gegner, nicht dorthin, wohin die Schultern gerade zeigen (Lehre aus BF16) */const lehnt=(be,br,vo)=>[br*RAD,vo*RAD*Math.cos((be+br)*RAD),-vo*RAD*Math.sin((be+br)*RAD)];
 const L=um(G.handL,F.links,S.linksDeckt);L[1]+=S.linksHaengt;
 const aus={tief:S.tiefAus,gewicht:GLEICH.gewicht.aus,huefte:[0,S.gewichtZurueck],becken:[S.huefteAus*RAD,0,0],brust:lehnt(S.huefteAus,S.schulterAus,S.lehntZurueck),kopf:blick(S.huefteAus,S.schulterAus,S.lehntZurueck),handR:um(G.handR,F.aus,S.ausholen),handL:L,polR:F.polAus,polL:F.polL,klinge:G.klinge};
 const vor={tief:S.tiefVor,gewicht:GLEICH.gewicht.vor,huefte:[0,S.gewichtVor],becken:[S.huefteVor*RAD,GLEICH.beckenNeigt*RAD,0],brust:lehnt(S.huefteVor,S.schulterVor,S.lehntVor),kopf:blick(S.huefteVor,S.schulterVor,S.lehntVor),handR:F.vor,handL:L,polR:F.polVor,polL:F.polL,klinge:G.klinge};
 const Z=GLEICH.zug,zb=S.huefteVor*Z.becken,zs=S.schulterVor*Z.brust,zl=S.lehntVor*Z.lehnt,zug={tief:S.tiefVor*Z.tief,gewicht:GLEICH.gewicht.zug,huefte:[0,S.gewichtVor*Z.huefte],becken:[zb*RAD,0,0],brust:lehnt(zb,zs,zl),kopf:blick(zb,zs,zl),handR:F.kinn,handL:L,polR:F.polKinn,polL:F.polL,klinge:G.klinge};
 return{S,hit,aus,vor,zug,K:[[0,G],[S.ausholenTempo,aus],[Math.max(hit*S.losAb,S.ausholenTempo+12),B.mische(aus,vor,GLEICH.loest)],[hit,vor]]}}
const K9=9/* so fest hält kampf.js den ruhenden Arm (armHaelt) */,RANG=21,MANN=new WeakMap();
const vorn=M=>[Math.sin(M.blick),Math.cos(M.blick)],insMann=(M,d)=>{const c=Math.cos(M.blick),n=Math.sin(M.blick);return[d[0]*c-d[2]*n,d[1],d[0]*n+d[2]*c]};
const istHand=z=>{const p=P(),K=z.M.K,br=p.lies.bezug(K,p.T.brust);return insMann(z.M,p.lies.punkt(K,p.T.unterarmR,[0,14,0]).map((v,c)=>v-br[c]))};
// Wo die Faust im Treffer steht, von der Brust aus: schon beim Losgehen vorausgerechnet, mit dem Platz, an dem die Brust am Ende des Ausfallschritts ist. Kurz vor dem Treffer gilt, wo sie wirklich ist. Ist die Faust unterwegs, lenkt er kaum noch nach: Wer dann ausweicht, ist weg
function voraus(q,z){const p=P(),D=q.D,S=D.S,KA=z.KA,K=z.M.K,t=z.tat,v=vorn(z.M),le=S.lehntVor*RAD+.05,be=p.lies.bezug(K,p.T.becken),br=p.lies.bezug(K,p.T.brust),R=Math.hypot(be[0]-br[0],be[1]-br[1],be[2]-br[2]),vo=S.gewichtVor+R*Math.sin(le),o=q.landet||[z.F.r[0],z.F.r[1]],c=[o[0]+v[0]*vo,be[1]+(S.tiefVor-KA.tief)*.7-R*Math.cos(le),o[1]+v[1]*vo],jetzt=KA.ziel(t.ziel),li=GLEICH.lenkt*z.dt,zi=q.zp=!q.zp||t.ms<t.hit*GLEICH.fest?jetzt:q.zp.map((x,i)=>x+cl(jetzt[i]-x,-li,li)),nah=sanft((t.ms/t.hit-GLEICH.genauAb)/(1-GLEICH.genauAb)),y=insMann(z.M,[0,1,2].map(i=>zi[i]+t.daneben[i]-(i===1?S.hoeher:0)-zw(c[i],br[i],nah))),n=Math.hypot(...y)||1;return y.map(x=>x*(1+S.tief/n))}
// Haltung zu einem Zeitpunkt, auch ein wenig voraus
function lage(q,ms,nach,g){const D=q.D,S=D.S;if(nach<0){const h=B.kurve(D.K,ms,{becken:S.huefteEher,huefte:S.huefteEher,tief:S.huefteEher,gewicht:S.huefteEher,brust:S.schulterEher,kopf:S.schulterEher});const e=sanft((ms/D.hit-GLEICH.lenktAb)/(GLEICH.lenktBis-GLEICH.lenktAb));if(q.hand)h.handR=h.handR.map((v,c)=>v+(q.hand[c]-D.vor.handR[c])*e);return h}
 // Rückweg: Hüfte und Schulter schwingen noch aus, die Faust bremst mit dem Schwung, den sie wirklich hat, und kommt auf gerader Linie ans Kinn
 const n=nach*1000,x=sanft((n-q.hl)/S.zieht),h=B.mische(lage(q,Math.min(D.hit,q.ms+n*q.eil),-1,g),D.zug,x),br=cl(1-nach/GLEICH.bremst,0,1)**2*nach;h.handR=q.ab.map((v,c)=>zw(v+(c===1?S.sackt*sanft(n/Math.max(1,q.hl)):0),D.zug.handR[c],x)+q.vh[c]*br);
 if(n<=q.zugEnde)return h;/* Solange der Schlag in kampf.js noch läuft, zeigt g die vorgestreckte Faust. Darum zuerst zurück in die Grundstellung vom Anfang, danach weich in die lebende */const f=B.mische(q.G,Object.fromEntries([...Object.keys(B.FELD),'klinge'].map(k=>[k,g[k]])),q.frei==null?0:sanft((n-q.frei)/GLEICH.lebt));return B.mische(h,f,sanft((n-q.zugEnde)/S.deckung))}
// ── Geführter Arm ── nach fuehre aus muster-hieb.js (BF4d): Er schaut, wie Schulter und Ellbogen wirklich stehen, und spannt mehr oder weniger an. Die Höchstkraft der Muskeln bleibt
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v};
const ARM=14,gelenke=(p,pol)=>{const{qR}=P();const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>{const{qm,qa,qd}=P();return{p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])}};
const fuehre=(z,S,o,e)=>{const{lies,T,G,qk,qd,qa,qm,qr,qv}=P(),fu=GLEICH.arm,M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[-K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(kurz(qd(qk(qb),sub(add(br,qd(FR,o.handR)),sc)),GLEICH.streckt),o.polR),a=S.armR,qi=qm(qk(qb),lies.q(K,T.oberarmR)),bi=lies.winkel(K,G.ellbogenR).beuge*RAD;S.armR=soll;if(!a||e<=0)return;
 /* eilt: Je fester er anspannt, desto weiter eilt der Befehl der Bahn voraus, sonst bremst er sich selbst. Das eigene Tempo geht absichtlich nicht ein: Mit einem Bild Verzug schaukelt es sich auf, bremsen tut das Anspannen */const ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wbs=(soll.b-a.b)/z.dt,eilt=fu.eilt*S.fest+fu.grund;
 /* Drall um die Längsachse des Oberarms und Richtung getrennt begrenzen: Fast gestreckt springt der Drall und nähme der Richtung die Kraft weg */const v0=add(qr(qm(soll.q,qk(qi))).map(v=>v*S.g),ws,eilt),E=qd(soll.q,[0,1,0]),d=dot(v0,E),zq=add(kurz(add(v0,E,-d),fu.hoechst),E,cl(d,-fu.drall,fu.drall)),zb=cl((soll.b-bi)*S.g+wbs*eilt,-fu.hoechst,fu.hoechst);
 const v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4));/* muskeln.js zieht die Hand nur ein Stück je Bild nach, das wird hier vorweggenommen */
 const f=1-Math.exp(-(z.tat?60:30)*z.dt),Z=M.Z,p=add(Z.hand[0],sub(v.p,Z.hand[0]),1/f),pol=add(Z.pol[0],sub(v.pol,Z.pol[0]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o.handR=o.handR.map((x,i)=>zw(x,h[i],e));o.polR=o.polR.map((x,i)=>zw(x,pol[i],e))};
// ── Anspannen ── kampf.js lässt die Gelenkbremse des Schlagarms bis 0,2 s nach dem Treffpunkt fast los (locker .3), damit eine Klinge durchzieht. Eine leere Faust schwingt dann nach. Darum spannt er in jedem Bild des Rückwegs selbst an. Gilt nur für das Bild, in dem es verlangt wird: Fällt er oder wird er unterbrochen, ist es von selbst vorbei
const FEST=new WeakMap(),bremse=(z,f,links)=>{const{G}=P(),M=z.M,K=M.K;let b=FEST.get(K);if(!b){b={bis:-1,f:[1,1]};FEST.set(K,b);[[G.schulterR,0],[G.ellbogenR,0],[G.schulterL,1],[G.ellbogenL,1]].forEach(([k,s])=>{const L={...K.LG[k]},d=L.daempf;Object.defineProperty(L,'daempf',{enumerable:true,configurable:true,get:()=>M.zeit<=b.bis?d*Math.max(1,b.f[s]/Math.max(.3,K.locker[k])):d});K.LG[k]=L})}b.f=[f,links];b.bis=M.zeit+z.dt*1.5};
W.KD_BEWEGUNG.zug('faust-rechts',{rang:RANG,weich:GLEICH.weich,zielt:false,
 gilt:z=>{let q=MANN.get(z.KA);
  if(z.schlag&&z.schlag.art==='faust-rechts'){if(!q||q.nr!==z.tat.nr){q={nr:z.tat.nr,nach:-1};MANN.set(z.KA,q);/* Bewegungen mit niedrigerem Rang erfahren sonst nicht, dass sie unterbrochen sind (Lehre aus BF4d) */for(const d of B.zuege.values())if((d.rang||0)<RANG)d.gilt(z)}return q.nr}
  // Der Schlag ist vorbei, der Rückweg noch nicht: Er bleibt in der eigenen Bewegung, bis er steht. Greift er neu an, wehrt sich oder wird getroffen, gilt sie nicht mehr
  if(q&&q.D&&!z.tat&&q.nach>=0&&q.nach<q.dauer&&z.F.halt>.55)return q.nr;if(q)MANN.delete(z.KA);return false},
 haltung:(z,g)=>{const q=MANN.get(z.KA),t=z.schlag;if(!q.D){q.D=baue(z,g);q.G=Object.fromEntries([...Object.keys(B.FELD),'klinge'].map(k=>[k,g[k]]));q.r0=z.F.da?z.F.r.slice():null;q.ms=0;q.eil=0}
  const D=q.D,S=D.S;
  if(q.nach<0&&(!t||t.ms>=D.hit||z.tat.aus||z.tat.traf)){/* Von dort, wo Faust und Ellbogen wirklich sind, kommt sie auf derselben Linie zurück */q.nach=0;const sitzt=!!(z.tat&&(z.tat.traf||z.tat.aus));q.hl=sitzt?S.sitzt:S.haelt;q.zugEnde=q.hl+S.zieht;q.dauer=(q.zugEnde+S.deckung)/1000;q.ab=istHand(z);q.vh=q.ist?kurz(q.ab.map((v,c)=>(v-q.ist[c])/z.dt),GLEICH.schwung):[0,0,0]}
  let h;
  if(q.nach<0){q.eil+=((t.ms-q.ms)/z.dt/1000-q.eil)*.35;q.ms=t.ms;q.hand=voraus(q,z).map((x,c)=>D.vor.handR[c]+cl(x-D.vor.handR[c],-S.zieltWeit,S.zieltWeit));q.war=lage(q,t.ms,-1,g);h={...q.war};q.soll=q.war.handR;const w=lage(q,Math.min(D.hit,t.ms+S.vorhalt*q.eil),-1,g);for(const k of['handR','handL','polR','polL'])h[k]=w[k]}
  else{q.nach+=z.dt;if(!z.tat&&q.frei==null)q.frei=q.nach*1000;h=lage(q,0,q.nach,g);
   /* Der Aufprall stößt die Faust aus der Bahn. Kurz danach nimmt er sie dort auf, wo sie wirklich ist, und führt sie von da heim, statt sie auf die alte Linie zu reißen */if(q.nach<GLEICH.prallt){const ist=istHand(z),f=1-Math.exp(-GLEICH.nimmtAuf*z.dt);q.ab=q.ab.map((v,c)=>v+(ist[c]-h.handR[c])*f)}q.soll=h.handR;}
  q.seit=(q.seit||0)+z.dt;const e=sanft(q.seit/GLEICH.fuehrt)*(q.nach<0?1:sanft((q.dauer-q.nach)/GLEICH.fuehrt));q.ist=istHand(z);h={...h};q.fest=q.nach<0?zw(S.haeltFest,S.loest,sanft((t.ms-S.ausholenTempo)/(D.hit*GLEICH.loestBis-S.ausholenTempo))):S.spannt;if(q.nach<0||q.nach<q.zugEnde/1000+.05)bremse(z,q.fest,S.linksFest);else q.fest=K9;/* Beim Ausholen und auf dem letzten Stück in die Deckung zieht er nur sanft auf die Bahn, sonst zittert die Hand. Die andere Hand braucht keine Führung, sie spannt nur an */const A=GLEICH.arm,fest=q.nach<0?sanft((t.ms/D.hit-A.festAb)/.2):1-sanft((q.nach*1000-q.hl-S.zieht*A.festBis)/150);q.g=zw(A.sanft,A.g,fest);fuehre(z,q,h,e);return h},
 weg:(z,F)=>{const q=MANN.get(z.KA);if(!q||!q.D)return;const S=q.D.S,t=z.tat;if(!q.r0)q.r0=F.r.slice();
  if(q.nach<0&&t){const weit=t.ausfall||0;/* Kurz vor dem Ausfallschritt rückt er nur so weit nach, wie der Schritt nicht trägt */
   if(!t.los&&t.rest!=null){const mehr=Math.max(0,t.rest-weit*GLEICH.rueckt);F.ziel=t.rest>.1?[0,1].map(c=>F.r[c]+(t.hin[c]-F.r[c])/t.rest*mehr):F.r.slice();if(q.nah==null){const e=z.KA.weite();q.nah=cl(t.abstand-GLEICH.engAb-e,0,S.macht_platz);const v=vorn(z.M);q.weicht=[F.r[0]-v[0]*q.nah,F.r[1]-v[1]*q.nah]}if(q.nah>1){F.ziel=q.weicht;F.tempo=S.zurueckTempo;F.zieht=S.zurueckZieht}}
   if(t.los&&!q.los){q.los=1;const x=t.hin[0]-F.r[0],y=t.hin[1]-F.r[1],n=Math.hypot(x,y)||1,m=Math.max(0,Math.min(n,weit*1.25)-S.schrittKuerzer);q.landet=[F.r[0]+x/n*m,F.r[1]+y/n*m];F.ausfall(q.landet,(t.hit-t.ms)/1000/t.tempo*.96)}}
  else if(q.nach*1000>(q.zugEnde-S.zieht)*GLEICH.zurueckAb&&!F.imAusfall()){F.ziel=q.r0;F.tempo=S.zurueckTempo;F.zieht=S.zurueckZieht}}});
// ══════ Prüfstand ══════ dieselbe Bewegung wie dort eingerichtet, aber mit der Schlagart 'faust-rechts' statt der alten KA.faust
const VOR=.6,EIN=40,PRUEF={'faust-gerade-r':{schritt:'BF22c',titel:'Faust: Gerade rechts',art:'schlag',dauer:2.6,zwei:{d:56,waffe:null,gegen:null,tut:[{was:'schlag',ab:VOR,art:'thrust',hand:'r',nur:0,stelle:'head'}]},drei:(Q,o)=>{const q=Q.duell(o,{d:66,waffe:null}),A=q.leute[0];for(const l of q.leute)l.KA.steh=1;{/* auch der andere kämpft mit Fäusten, wie in 2D: seine Klinge kommt weit weg */const K=q.leute[1].M.K;K.waffe.greift=false;K.waffe.leer=true;K.X[39]=K.X[41]=5000;K.X[40]=-1;K.V[39]=K.V[40]=K.V[41]=0;q.leute[1].traegt={waffe:null}}q.schlag=()=>A.KA.tat;let i=-EIN,da=0;const s0=q.schritt;q.schritt=()=>{if(!da&&i/60>=VOR){da=1;A.KA.greife('faust-rechts',{ziel:'kopf',genau:o.stufe>7})}i++;s0()};return q}}};
if(node)module.exports={SCHRAUBEN,FAUST,GLEICH,pruef:PRUEF,laeuft:KA=>MANN.get(KA)};else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
