// WAS DIE DATEI TUT: BF16 (BEWEGUNG3D_FAHRPLAN.md): Der Stich in 3D, Vorabfassung vor dem Muster BF4. thrust (zustechen) und pierce (durchstechen) in drei Ausführungen: aus der Hüfte, hoch über die Deckung, von unten herauf. Der Ausfallschritt trägt den Stich, danach geht er mit einem Schritt zurück in die Grundstellung, die der Kern übergibt.
// Alle Zahlen, die das Aussehen bestimmen, stehen im Block SCHRAUBEN. Darunter wird nur gerechnet.
// Durchstechen: KA.greife('pierce',{form,ziel}) (Schlagart, angemeldet am Ende der Datei). KA.tat.durch=true nach KA.greife('thrust',…) geht weiter und ist Bild für Bild dasselbe (tests/bf2-3a.cjs).
// Uhr: bis zum Treffer die des Schlags (kampf.js holt aus, wartet auf den Abstand, stößt zu), danach die eigene (Sekunden seit dem Treffer). Vorlage: dist/natur/schwert.js (FS20), neu in der Tiefe entworfen.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG;W.KD_BEWEGUNG=B;
// ══════ SCHRAUBEN ══════ je Zeile [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Punkte (42,3 = ein Meter), Grad, Millisekunden
const SCHRAUBEN={
 // Ausholen
 ausholen:      [1.08,.94,.9],     // wie weit die Hand zurückgeht (1 = wie in FORMEN)
 ausholenTempo: [209,200,207],    // ms bis er voll ausgeholt hat (über 200 wartet er schon auf den Abstand)
 gewichtZurueck:[-6,-6,-5],   // Becken beim Ausholen nach hinten: Das Gewicht geht erst auf das hintere Bein (Punkte)
 lehntZurueck:  [-12,-12,-5],       // Brust beim Ausholen (Grad, minus = nach hinten)
 // Zustoßen
 huefteAus:     [-11,-9,-2],    // Becken dreht beim Ausholen zur Waffenseite (Grad)
 huefteVor:     [14,18,22],       // … und im Treffer nach vorn
 schulterAus:   [-38,-30,-32],    // Brust gegen das Becken beim Ausholen
 schulterVor:   [21,17,22],       // … und im Treffer
 huefteEher:    [40,55,90],       // so viele ms ist die Hüfte der Hand voraus (Kraft vom Boden in die Hand)
 schulterEher:  [4,13,20],        // so viele ms ist die Schulter der Hand voraus
 // Schritt
 gewichtVor:    [1,5,8],        // Becken im Treffer über das vordere Knie hinaus (Punkte)
 lehntVor:      [21,20,22],       // Brust im Treffer nach vorn (Grad), der Tölpel fällt hinterher
 tiefAus:       [3,2.5,4.5],      // Knie beim Ausholen
 tiefVor:       [1.5,3.5,6],          // Knie im Ausfallschritt
 abstand:       [10,10,9],          // so viele Punkte früher als in kampf-werte.js bleibt er stehen, damit der Arm sich strecken kann
 schrittWeit:   [1.8,1.8,1.8],    // wie kräftig der Ausfallschritt wird, wenn der andere weiter weg steht. Steht er schon nah, sticht er fast aus dem Stand, sonst nützte Zurückspringen nichts
 // Nachschwingen und zurück
 haelt:         [90,76,50],     // ms bleibt er gestreckt, bevor er zurückzieht
 sackt:         [5,1.5,0],        // so weit sinkt die Hand dabei ab
 zieht:         [270,280,250],    // ms, bis die Hand wieder an der Hüfte ist
 deckung:       [436,325,310],    // ms von dort in die Grundstellung
 zurueckTempo:  [60,62,56],       // Schritt zurück (Punkte je Sekunde)
 zurueckZieht:  [290,260,260],    // … und wie entschlossen er losgeht
 // Andere Hand
 linksWirft:    [1.2,1.05,1.2],      // wie weit die andere Hand ausgleicht
 // Führung des Arms
 vorhalt:       [12,5,10],       // so viele ms eher will der Arm, was er soll, weil er seinem Ziel nachhinkt
 zieltWeit:     [22,22,22]        // so weit darf das Zielen die Faust von der Bahn wegführen (Punkte)
};
// Durchstechen gegen Zustechen: dieselbe Bewegung, tiefer hinein, länger drin, dann mit dem ganzen Körper herausgerissen
const DURCH={ausholen:1,gewichtVor:1,lehntVor:4,abstand:-1,haelt:70,zieht:.85,tiefVor:1.5};
// Je Ausführung: Hand von der Mitte der Brust aus [nach links, nach unten, nach vorn], Winkel der Klinge wie in FS20 (Bogenmaß, minus = Spitze hoch)
const FORMEN=[
 {name:'aus der Hüfte',  aus:[-14.5,11,-5],wAus:-.05,vor:[-5,3,26], zug:[-12,11,2], wZug:-.15,polAus:[-.55,.05,-.85],tief:0, neig:0,  links:[7,-1,20],linksVor:[13,7,-3],kinn:0},
 {name:'hoch darüber',   aus:[-15,-9.5,0],wAus:.1,  vor:[-5,-7,26],zug:[-11,2,5],  wZug:-.2, polAus:[-.95,.25,-.2],polVor:[-.95,.4,-.2],tief:-1.5,neig:0,links:[8,0,20],linksVor:[13,8,-2],kinn:3},
 {name:'von unten',      aus:[-13,15,-4],wAus:-.2, vor:[-5,4,26], zug:[-12,13,3], wZug:-.3, polAus:[-.6,0,-.8],  tief:.8, neig:7,  links:[8,2,18], linksVor:[13,8,-2],kinn:-4}];
const POL={vor:[-.55,.8,-.25],zug:[-.6,.45,-.65],links:[.75,.45,-.5]};// wohin der Ellbogen zeigt
// Für alle Stufen gleich
const GLEICH={
 gewicht:{aus:.3,vor:.68,zug:.45},          // Anteil auf dem vorderen Fuß: ausgeholt, im Treffer, beim Zurückziehen
 kopf:{gegen:.92,aus:.6,vor:.75,zug:2},     // so weit dreht der Kopf gegen Becken und Brust zurück, so viel der Vorlage hebt er wieder auf, Neigung beim Zurückziehen (Grad)
 beckenNeigt:3,spitzeHinein:.2,             // Becken im Treffer nach vorn (Grad), Spitze beim Ausholen zur Mitte (Bogenmaß)
 zug:{becken:-4,brust:-6,lehnt:2,huefte:-1,tief:.6,links:.3,spitze:.12}, // Haltung beim Zurückziehen: Drehung und Vorlage (Grad), Becken (Punkte), Knie und andere Hand (Anteil), Spitze zur Mitte (Bogenmaß)
 tiefBleibt:{vor:.6,zug:.4},                // so viel vom Ducken der dritten Ausführung bleibt im Treffer und danach
 abgewehrt:{ab:.55,nah:2.2,haelt:0,zieht:.75,spitze:-.5}, // wird der Stich weggedrückt: ab diesem Teil des Schlags, wenn die Klingen einander so nahe sind (Punkte); so lange bleibt er dann (ms), so viel schneller zieht er zurück, Winkel der Klinge dabei
 loest:.02,steht:60,                        // kleiner Vorlauf aus dem Ausholen heraus (Anteil), so lange steht er im Treffpunkt, wenn er nichts trifft (ms)
 genauAb:.72,                              // ab diesem Teil des Schlags rechnet er mit der Brust, wo sie ist, statt wo sie sein wird
 lenktAb:.5,lenktBis:.92,                   // in diesem Teil des Schlags lenkt er die Faust von der freien Bahn auf das Ziel
 rueckt:.7,zurueckAb:.8,                    // bis auf so viel Ausfallschritt rückt er vorher heran; nach so viel vom Halten geht er zurück
 arm:[{g:1.8,d:.06,hoechst:.55},{g:.8,d:.03,hoechst:.55}],// Waffenarm, anderer Arm (Werte aus BF4d): g zieht zurück auf die Bahn, d bremst das Pendeln, hoechst = Bogenmaß, mehr wollen bringt keine Kraft mehr
 fuehrt:.1,                                 // so lange (Sekunden) setzt die Führung des Arms ein und klingt am Ende aus
 bleibt:3,                                  // so viele Punkte vor dem Platz aus kampf.js endet auch der weiteste Ausfallschritt
 weich:.12};                                // Übergang aus der Grundstellung (Sekunden)
// ══════ Ende der SCHRAUBEN ══════
const RAD=Math.PI/180,cl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)},P=()=>node?require('../physik.js'):W.KD3PHYSIK,KK=()=>W.KD4KAMPF;
const wert=(n,s)=>{const L=SCHRAUBEN[n];return s<=5?zw(L[0],L[1],(s-1)/4):zw(L[1],L[2],(s-5)/5)};
const istDurch=z=>!!(z.tat&&(z.tat.durch||z.tat.schlag==='pierce'));
// Klinge: Neigung w wie in FS20, dazu zur Seite gedreht, damit die Spitze beim Ausholen auf den Gegner zeigt
const klinge=(w,gier)=>{const p=P();return p.qm(p.qa(0,1,0,gier),KK().lageKlinge(w,0))};
function baue(z,g,i){const s=z.stufe,d=istDurch(z),S={};for(const n in SCHRAUBEN)S[n]=wert(n,s);if(d)for(const n in DURCH)n==='ausholen'||n==='zieht'?S[n]*=DURCH[n]:S[n]+=DURCH[n];
 const F=FORMEN[i],G=g,hit=z.schlag.hit,blick=(be,br,ni)=>[-(be+br)*RAD*GLEICH.kopf.gegen,ni*RAD,0],um=(a,f)=>a.map((v,c)=>G.handR[c]+(v-G.handR[c])*f),li=(a,f)=>a.map((v,c)=>G.handL[c]+(v-G.handL[c])*f),wT=z.tat.S?KK().FS.schlag.thrust[i].K[z.stufe<3?1:z.stufe<7.5?5:10].find(k=>k[0]===hit).flat()[18]:0;/* der letzte Wert im Schlüsselbild ist der Winkel der Klinge im Treffer */
 /* Er lehnt sich zum Gegner, nicht in die Richtung, in die seine Schultern gerade zeigen: Steht die Brust um so viel Grad gedreht, teilt sich die Vorlage in Neigen und Kippen */const lehnt=(be,br,vo)=>[br*RAD,vo*RAD*Math.cos((be+br)*RAD),-vo*RAD*Math.sin((be+br)*RAD)];
 const aus={tief:S.tiefAus+Math.max(0,F.tief),gewicht:GLEICH.gewicht.aus,huefte:[0,S.gewichtZurueck],becken:[S.huefteAus*RAD,0,0],brust:lehnt(S.huefteAus,S.schulterAus,S.lehntZurueck+F.neig),kopf:blick(S.huefteAus,S.schulterAus,-(S.lehntZurueck+F.neig)*GLEICH.kopf.aus+F.kinn),handR:um(F.aus,S.ausholen),handL:li(F.links,S.linksWirft),polR:F.polAus,polL:POL.links,klinge:klinge(F.wAus,GLEICH.spitzeHinein)};
 const vor={tief:Math.max(.3,S.tiefVor+F.tief*GLEICH.tiefBleibt.vor),gewicht:GLEICH.gewicht.vor,huefte:[0,S.gewichtVor],becken:[S.huefteVor*RAD,GLEICH.beckenNeigt*RAD,0],brust:lehnt(S.huefteVor,S.schulterVor,S.lehntVor),kopf:blick(S.huefteVor,S.schulterVor,-S.lehntVor*GLEICH.kopf.vor),handR:F.vor,handL:li(F.linksVor,S.linksWirft),polR:F.polVor||POL.vor,polL:POL.links,klinge:klinge(wT,0)};
 const Z=GLEICH.zug,zug={tief:S.tiefVor*Z.tief+Math.max(0,F.tief*GLEICH.tiefBleibt.zug),gewicht:GLEICH.gewicht.zug,huefte:[0,Z.huefte],becken:[Z.becken*RAD,0,0],brust:lehnt(Z.becken,Z.brust,Z.lehnt),kopf:blick(Z.becken,Z.brust,-GLEICH.kopf.zug),handR:F.zug,handL:li(F.links,Z.links),polR:POL.zug,polL:POL.links,klinge:klinge(F.wZug,Z.spitze)};
 return{S,i,d,hit,aus,vor,zug,K:[[0,G],[S.ausholenTempo,aus],[Math.max(hit*.56,S.ausholenTempo+15),B.mische(aus,vor,GLEICH.loest)],[hit,vor],[hit+GLEICH.steht,{...vor}]]}}
const RANG=21,MANN=new WeakMap();
const vorn=M=>[Math.sin(M.blick),Math.cos(M.blick)],insMann=(M,d)=>{const c=Math.cos(M.blick),n=Math.sin(M.blick);return[d[0]*c-d[2]*n,d[1],d[0]*n+d[2]*c]};
// Wo die Faust im Treffer steht, von der Brust aus: schon beim Losgehen vorausgerechnet, mit dem Platz, an dem die Brust am Ende des Ausfallschritts ist. Kurz vor dem Treffer gilt, wo sie wirklich ist. Ist der Stich unterwegs, kann er ihn kaum noch lenken (zielt.fest und lenkt aus kampf-werte.js): Wer dann ausweicht oder wegdrückt, ist weg
const istHand=z=>{const p=P(),K=z.M.K,br=p.lies.bezug(K,p.T.brust);return insMann(z.M,p.lies.punkt(K,p.T.unterarmR,[0,14,0]).map((v,c)=>v-br[c]))};
function voraus(q,z){const p=P(),D=q.D,KA=z.KA,K=z.M.K,t=z.tat,v=vorn(z.M),le=D.S.lehntVor*RAD+.05,be=p.lies.bezug(K,p.T.becken),br=p.lies.bezug(K,p.T.brust),R=Math.hypot(be[0]-br[0],be[1]-br[1],be[2]-br[2]),vo=D.S.gewichtVor+R*Math.sin(le),o=q.landet||[z.F.r[0],z.F.r[1]],c=[o[0]+v[0]*vo,be[1]+(D.vor.tief-z.KA.tief)*.7-R*Math.cos(le),o[1]+v[1]*vo],WZ=KA.werte.zielt,jetzt=KA.ziel(t.ziel),li=WZ.lenkt*z.dt,zi=q.zp=!q.zp||t.ms<t.hit*WZ.fest?jetzt:q.zp.map((x,i)=>x+cl(jetzt[i]-x,-li,li)),nah=sanft((t.ms/t.hit-GLEICH.genauAb)/(1-GLEICH.genauAb)),y=insMann(z.M,[0,1,2].map(i=>zi[i]+t.daneben[i]-zw(c[i],br[i],nah))),r=p.qd(D.vor.klinge,[0,1,0]),tief=KA.werte.zielt.durch-KA.klinge.laenge;return y.map((x,i)=>x+r[i]*tief)}
// Haltung zu einem Zeitpunkt, auch ein wenig vorher und nachher: daraus kommt der Schwung, den der Arm braucht
function lage(q,ms,nach,g){const D=q.D,S=D.S;if(nach<0){const h=B.kurve(D.K,ms,{becken:S.huefteEher,huefte:S.huefteEher,tief:S.huefteEher,brust:S.schulterEher,kopf:S.schulterEher,handL:S.schulterEher});const e=sanft((ms/D.hit-GLEICH.lenktAb)/(GLEICH.lenktBis-GLEICH.lenktAb));if(q.hand)h.handR=h.handR.map((v,c)=>v+(q.hand[c]-D.vor.handR[c])*e);return h}
 const n=nach*1000,ende=S.haelt+S.zieht,h=B.kurve(q.N,n,{});if(n<=ende)return h;const f={};for(const k in B.FELD)f[k]=g[k];f.klinge=g.klinge;return B.mische(h,f,sanft((n-ende)/S.deckung))}
// ── Geführter Arm ── übernommen aus muster-hieb.js (BF4d), dort nicht herausgegeben: Er schaut, wie Schulter und Ellbogen wirklich stehen, und spannt mehr oder weniger an. Die Höchstkraft der Muskeln bleibt
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v};
// Hand p von der Schulter aus und Ellbogenrichtung → Drehung des Oberarms und Beugung (wie glied in muskeln.js), und zurück
const ARM=14,gelenke=(p,pol)=>{const{qR}=P();const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>{const{qm,qa,qd}=P();return{p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])}};
const fuehre=(z,S,s,o,e)=>{const{lies,T,G,qk,qd,qa,qm,qr,qv}=P();const n=s?'L':'R',fu=GLEICH.arm[s],M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const W=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(W(T['oberarm'+n]),W(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(W(T['unterarm'+n]),W(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fu.g),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fu.g+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst);
 const v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4));/* muskeln.js zieht die Hand nur ein Stück je Bild nach, das wird hier vorweggenommen */
 const f=1-Math.exp(-(z.tat?60:30)*z.dt),Z=M.Z,p=add(Z.hand[s],sub(v.p,Z.hand[s]),1/f),pol=add(Z.pol[s],sub(v.pol,Z.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=o['hand'+n].map((x,i)=>zw(x,h[i],e));o['pol'+n]=o['pol'+n].map((x,i)=>zw(x,pol[i],e))};
// Drückt der andere die Klinge mit seiner Deckung weg, ist der Stich vorbei. Sonst glitte die Spitze um die fremde Klinge herum und träfe doch noch
function weggedrueckt(z){const A=z.KA,g=A.gegner&&A.gegner.kampf,A1=GLEICH.abgewehrt;if(!g||!g.tat||g.tat.art!=='block'||z.tat.ms<z.tat.hit*A1.ab||!A.gegner.K.waffe.greift)return false;const a=A.stelle(4),e=A.stelle(A.klinge.laenge),b=g.stelle(4),f=g.stelle(g.klinge.laenge),u=f.map((v,i)=>v-b[i]),uu=u[0]*u[0]+u[1]*u[1]+u[2]*u[2];for(let i=0;i<=12;i++){const p=a.map((v,c)=>v+(e[c]-v)*i/12),t=cl(((p[0]-b[0])*u[0]+(p[1]-b[1])*u[1]+(p[2]-b[2])*u[2])/uu,0,1);if(Math.hypot(...p.map((v,c)=>v-b[c]-u[c]*t))<A1.nah)return true}return false}
W.KD_BEWEGUNG.zug('stich',{rang:RANG,weich:GLEICH.weich,zielt:false,
 gilt:z=>{let q=MANN.get(z.KA);const an=z.schlag&&(z.schlag.art==='thrust'||z.schlag.art==='pierce');
  if(an){if(!q||q.nr!==z.tat.nr){q={nr:z.tat.nr,nach:-1,r0:null};MANN.set(z.KA,q);/* Bewegungen mit niedrigerem Rang erfahren sonst nicht, dass sie unterbrochen sind (Lehre aus BF4d) */for(const d of B.zuege.values())if((d.rang||0)<RANG)d.gilt(z)}return q.nr}
  // Der Schlag ist vorbei, der Rückweg noch nicht: Er bleibt in der eigenen Bewegung, bis er steht. Greift er neu an, wehrt sich oder wird getroffen, gilt sie nicht mehr
  if(q&&q.D&&!z.tat&&q.nach>=0&&q.nach<q.dauer&&z.F.halt>.55)return q.nr;if(q)MANN.delete(z.KA);return false},
 haltung:(z,g)=>{const q=MANN.get(z.KA),t=z.schlag;if(!q.D){q.D=baue(z,g,cl(t.i|0,0,2));q.dauer=(q.D.S.haelt+q.D.S.zieht+q.D.S.deckung)/1000;q.r0=z.F.da?z.F.r.slice():null;q.ms=0;q.eil=0}
  const D=q.D,S=D.S;
  if(q.nach<0&&t&&!z.tat.aus&&!z.tat.traf&&weggedrueckt(z))z.tat.aus=true;
  if(q.nach<0&&(t&&(t.ms>=D.hit||z.tat.aus)||!t)){/* Der Rückweg beginnt dort, wohin er gestochen hat */q.nach=0;if(q.war&&z.tat&&z.tat.aus&&!z.tat.traf){/* Weggedrückt (ohne q.war hat er noch gar nicht angefangen, dann geht er einfach zurück): Er stößt nicht nach, sondern zieht gleich zurück, die Spitze geht dabei hoch */const A=GLEICH.abgewehrt;S.haelt=A.haelt;S.zieht*=A.zieht;q.dauer=(S.haelt+S.zieht+S.deckung)/1000;q.N=[[0,{...q.war,handR:q.ist0||q.war.handR}],[S.haelt+S.zieht,{...D.zug,klinge:klinge(A.spitze,GLEICH.zug.spitze)}]]}else{const v={...D.vor,handR:q.hand||D.vor.handR};q.N=[[0,v],[S.haelt,{...v,handR:[v.handR[0],v.handR[1]+S.sackt,v.handR[2]]}],[S.haelt+S.zieht,D.zug]]}}
  let h;const v=S.vorhalt;
  if(q.nach<0){q.eil+=((t.ms-q.ms)/z.dt/1000-q.eil)*.35;q.ms=t.ms;q.hand=voraus(q,z);q.hand=q.hand.map((x,c)=>D.vor.handR[c]+cl(x-D.vor.handR[c],-S.zieltWeit,S.zieltWeit));q.war=lage(q,t.ms,-1,g);h={...q.war};const w=lage(q,t.ms+v*q.eil,-1,g);for(const k of['handR','handL','polR','polL','klinge'])h[k]=w[k]}
  else{q.nach+=z.dt;h=lage(q,0,q.nach,g)}
  q.seit=(q.seit||0)+z.dt;const e=sanft(q.seit/GLEICH.fuehrt)*(q.nach<0?1:sanft((q.dauer-q.nach)/GLEICH.fuehrt));q.ist0=istHand(z);h={...h};fuehre(z,q,0,h,e);fuehre(z,q,1,h,e);return h},
 weg:(z,F)=>{const q=MANN.get(z.KA);if(!q||!q.D)return;const S=q.D.S,t=z.tat,WF=z.KA.werte.fuehrung;if(!q.r0)q.r0=F.r.slice();
  if(q.nach<0&&t){/* Kurz vor dem Ausfallschritt rückt er nur so weit nach, wie der Schritt nicht trägt */
   if(!t.los&&t.rest!=null){const mehr=Math.max(0,t.rest-WF.ausfall.thrust*GLEICH.rueckt);F.ziel=t.rest>.1?[0,1].map(c=>F.r[c]+(t.hin[c]-F.r[c])/t.rest*mehr):F.r.slice()}
   if(t.los&&!q.los){q.los=1;const x=t.hin[0]-F.r[0],y=t.hin[1]-F.r[1],n=Math.hypot(x,y)||1,da=Math.min(n,WF.ausfall.thrust*1.25),m=cl((da-S.abstand)*S.schrittWeit,0,Math.max(0,da-GLEICH.bleibt));q.landet=[F.r[0]+x/n*m,F.r[1]+y/n*m];F.ausfall(q.landet,(t.hit-t.ms)/1000/t.tempo*.96)}}
  else if(q.nach*1000>S.haelt*GLEICH.zurueckAb&&!F.imAusfall()){F.ziel=q.r0;F.tempo=S.zurueckTempo;F.zieht=S.zurueckZieht}}});
// ══════ Schlagart ══════ (BF2-3a) alles wie beim Stich, dazu DURCH oben. Abstand, Ausfall und Ziele kommen von thrust
W.KD_BEWEGUNG.schlagart('pierce',{wie:'thrust',trifft:{stelle:'spitze'}});
// ══════ Prüfstand ══════
// Durchstechen steht nicht in der Liste des Prüfstands: In 2D ist es derselbe Stich, darum misst es sich an denselben Bildern (latte/durch1.json bis durch3.json)
const VOR=.6,EIN=40,durch=(form,ziel)=>(Q,o)=>{const q=Q.duell(o,{d:80}),A=q.leute[0];for(const l of q.leute)l.KA.steh=1;q.schlag=()=>A.KA.tat;let i=-EIN,da=0;const s0=q.schritt;q.schritt=()=>{if(!da&&i/60>=VOR){da=1;if(A.KA.greife('thrust',{form,ziel,genau:o.stufe>7}))A.KA.tat.durch=true}i++;s0()};return q};
const PRUEF={};['bauch','brust','brust'].forEach((ziel,i)=>{PRUEF['durch'+(i+1)]={schritt:'BF16',titel:'Durchstechen, '+FORMEN[i].name,art:'schlag',dauer:2.8,zwei:{d:62,tut:[{was:'schlag',ab:VOR,art:'thrust',nur:i,stelle:i?'chest':'belly'}]},drei:durch(i,ziel)}});
if(node)module.exports={SCHRAUBEN,FORMEN,DURCH,GLEICH,pruef:PRUEF};else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
