// WAS DIE DATEI TUT: BF8c (BEWEGUNG3D_FAHRPLAN.md): Sprinten in 3D mit dem Gladius, Vorabfassung („Vorabrunde: Laufen“). So schnell er kann, geradeaus: weite Schritte, lange Flugphase, Knie hoch, Ferse zum Gesäß, kräftiger Armschwung, Blick nach vorn. Eigene Bewegung, kein schneller abgespieltes Laufen (BF8b).
// Alle Zahlen, die das Aussehen bestimmen, stehen im Block SCHRAUBEN. Darunter wird nur gerechnet. Flug, Füße und Gewicht rechnet der Kern (BF2-13, F.rennt), hier stehen Takt, Weite, Oberkörper, Arme und Klinge.
// Aufruf: KA.sprint={ziel:[x,z]} je Mann, null = auslaufen und stehen. Ohne Aufruf bleibt jeder Kampf auf das letzte Bit, wie er ist: Im normalen Kampf ruft es noch niemand, einschalten soll es BF8 nach der Freigabe. Schlag, Block, Treffer und Sturz unterbrechen jederzeit.
// Anlaufen (BF8a) und Abbremsen (BF8e) sind hier nur das, was der Kern von selbst kann. Anfang und Ende kommen aus der Haltung g, nie abgeschrieben.
// Vorlage: dist/at3/kampflauf.js, dist/at3/kampflauf/ansturm.js (Phase RN), in der Tiefe neu entworfen. Achsen und Haltung: oben in kern.js.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('../kern.js'):W.KD_BEWEGUNG,PH=node?require('../../physik.js'):W.KD3PHYSIK;W.KD_BEWEGUNG=B;
// ══════ SCHRAUBEN ══════ je Zeile [Stufe 1, Stufe 5, Stufe 10], dazwischen wird gemischt. Punkte (42,3 = ein Meter), Grad, Sekunden
const SCHRAUBEN={
 // Schritt
 tempo:        [162,159.9,159.6],                            // gewollt, Punkte je Sekunde. Gelaufen werden rund 150, so schnell wie in 2D (dort 170 im Maßstab 1,127)
 takt:         [.3562,.3675,.4011],                          // Sekunden von Fuß zu Fuß: Der Tölpel trippelt hastiger, die Legende macht weite Schritte (Weite = Tempo mal Takt). Beim Laufen (B.rennwerte) sind es .375 bei viel kleinerem Tempo
 flug:         [.1855,.1849,.1956],                          // davon ganz in der Luft
 vorn:         [.4463,.42,.3216],                            // Anteil des Bodenwegs vor dem Becken: Der Tölpel tritt zu weit vorn auf und bremst sich
 steigt:       [.43,.392,.3951],                             // Anteil der Flugzeit nach oben: Der Tölpel hüpft mehr
 federt:       [.4318,.4521,.3726],                          // Einsinken beim Aufsetzen
 frueh:        [.328,.2334,.2963],                           // tiefster Punkt als Anteil der Zeit am Boden
 tiefer:       [-1.3,-1.048,-.6338],                         // Becken tiefer (minus = höher)
 ferse:        [9.517,10.57,11.04],                          // so hoch schwingt der Fuß hinten, die Ferse geht zum Gesäß. Ab 11 beugt das Knie beim Aufsetzen des anderen Fußes über 142 Grad (Grenze im Kern, BF2-25)
 reicht:       [15.07,14.75,15.52],                          // so weit greift das Bein nach vorn und hinten: hohes Knie
 breit:        [4.421,5.819,5.992],                          // Fuß neben der Mitte: im Sprint laufen die Füße fast auf einer Linie
 rollt:        [1.672,1.726,1.916],                          // so weit rollt er über den Ballen ab, bevor er abdrückt
 haeltKnoechel:[80,67.84,67.84],                             // so viel fester bremst der Knöchel, sonst flattert der Fuß (aus BF8b)
 haeltKnie:    [41.76,28.02,53.36],                          // … und das Knie
 // Oberkörper
 lehntBecken:  [12,20,23],                                   // Vorlage des Beckens
 lehntBrust:   [16,26,28],                                   // … dazu die Brust gegen das Becken
 kopfHoch:     [.7,.92,.95],                                 // so viel der Vorlage nimmt der Kopf zurück: Er schaut nach vorn, der Tölpel auf den Boden
 dreht:        [5.246,4.255,4.042],                          // Becken dreht mit dem Bein nach vorn
 schulter:     [15.4,15.54,10.02],                           // Brust dreht dagegen, mit den Armen
 wiegt:        [2.85,0,0],                                   // Oberkörper kippt zur Seite des stehenden Fußes
 // Arme (BF8c-3, aus BF8b-3): Der Arm schwingt aus der Schulter vor und zurück am Rumpf vorbei. Je [Oberarm vor dem Lot (minus = Ellbogen hinten), Ellbogen gebeugt, Oberarm seitlich vom Rumpf weg, Faust nach innen], alles in Grad, ganz vorn und ganz hinten
 frei:         {vorn:[[11.54,80.82,16.81,8.075],[30,102.3,12.47,27.55],[26.87,106.6,11.31,30.32]],hinten:[[-71.79,100.8,22,1.81],[-57.08,104.3,13.76,3.535],[-51.87,91.79,8.554,7.419]]},
 waffe:        {vorn:[[-10.07,115,17.36,14.24],[5.495,111.9,8.725,2.27],[-13.48,115,18.8,2]],hinten:[[-32.46,109.8,15.23,9.936],[-20,105.1,17.6,4.439],[-34.33,111.4,14.26,5.979]]},             // dasselbe kleiner, die Klinge bleibt ruhig und weg vom Körper
 waffeRuhig:   [.5,.5,.5],                                   // so viel der Abwechslung von Schritt zu Schritt macht der Waffenarm mit, sonst bebt die Klinge
 bauch:        {ab:8,innen:32,tief:[6.5,11]},                // ein dicker Bauch drückt den Unterarm nach außen, darum schwingt der Dicke gerader daran vorbei (wie in bf8b.js)
 last:         {waffe:[-3.81,1.294,-.7989],frei:[4.311,-.3691,4.735]},    // so viel Grad geben die Ellbogen beim Aufkommen nach
 lastSpaet:    {waffe:[.3173,.467,.2961],frei:[.2695,.5,.1879]},      // … so viel später als der Fuß (Anteil eines Doppelschritts)
 wippt:        {waffe:[[6.584,4.998],[-3.822,8],[2.613,8]],frei:[[5.409,5.201],[-7.952,8],[6.328,-5.711]]},               // Gegenschwung des Oberarms im Takt der Schritte [cos, sin], Grad: fängt ab, was das Aufsetzen in den Arm schüttelt
 spaet:        {waffe:[-.05372,-.07622,-.0798],frei:[.01185,-.07978,-.08]},    // so viel hinkt der Arm den Beinen nach
 // Jeder auf seine Art (N13, BF8c-3), je [Stufe 1, 5, 10]. eigen: so weit weicht der Mann von den Zahlen oben ab, sein Leben lang gleich, aus seinem Startwert. schritt: dazu jeder Doppelschritt, weich übergeblendet. Immer nach beiden Seiten
 eigen:        {takt:[.028,.026,.024],                       // Schritte kürzer und schneller oder länger und langsamer, das Tempo bleibt. Mit schritt zusammen höchstens 4 Prozent, wie in 2D (kampflauf/schwung.js)
                vorlage:[6,5.5,4],                           // Oberkörper steiler oder flacher, Grad
                schulter:[.3,.3,.25],                        // Schultern drehen mehr oder weniger, Anteil
                weite:[.28,.26,.2],                          // Armschwung weiter oder enger, jeder Arm für sich, Anteil
                beuge:[15,14,11],                            // Ellbogen spitzer oder offener, Grad
                traegt:[9,8,7],                              // Arme weiter vorn oder hinten getragen, Grad
                nickt:[8,7,5],neigt:[7,6,4],schaut:[6,5,4],  // Kopf: hebt oder senkt ihn, legt ihn schief, schaut etwas zur Seite, Grad
                klinge:[14,13,10]},                          // Klinge steiler oder flacher, Grad
 reagiert:     .32,                                          // so viele Sekunden braucht der Langsamste, bis er losrennt, jeder seine eigene Zeit: So laufen zwei, die zugleich losrennen, nicht im Gleichschritt
 schritt:      {takt:[.012,.01,.008],vorlage:[1.5,1,.6],schulter:[.12,.1,.08],weite:[.16,.12,.08],beuge:[6,4,3],traegt:[0,0,0],nickt:[2.5,1.5,1],neigt:[1.5,1,.7],schaut:[2,1.2,.8],klinge:[3,2,1.5]},
 // Klinge, Winkel wie in 2D: −90 = steil nach oben, 0 = waagrecht nach vorn
 klingeVorn:   [-58,-60,-62],                                // wenn die Faust vorn ist
 klingeHinten: [-34,-36,-38],                                // wenn sie hinten ist
 klingeAussen: [16,14,14],                                   // so weit kippt die Spitze vom Körper weg
 // Führung der Arme [zieht zum Ziel, bremst (Sekunden)]
 armRechts:    [[.3618,.02208],[.438,.01947],[.379,.007936]],
 armLinks:     [[.3177,.01006],[.383,.005132],[.3072,.004]],
 uebergang:    [.445,.772,.516]                              // Sekunden, in denen er aus der Wache in den Sprint und zurück findet
};
// ══════ WAHLFASSUNG ══════ Versuch mit den Wahlregeln N14 bis N24, wartet auf Freigabe. Nur wenn KD_SPRINT.wahl an ist, gelten diese Zahlen statt der oben. Aus = die freigegebene Fassung, auf das letzte Bit
const WAHL={// je Zeile [Stufe 1, 5, 10]. Was hier fehlt, gilt wie oben
 tempo: [157.3,158.5,156.4],
 takt: [0.3805,0.3731,0.4114],
 flug: [0.1847,0.1815,0.1899],
 vorn: [0.46,0.3829,0.3809],
 steigt: [0.4408,0.4092,0.4224],
 federt: [0.4391,0.407,0.4314],
 frueh: [0.2728,0.2,0.3045],
 tiefer: [-0.6972,-0.9405,-0.7772],
 ferse: [9.641,10.72,10.68],
 reicht: [18.36,17,20.05], // weiter offene Beine: das Bein greift weiter vor und zurück
 breit: [5.988,5.45,5.414],
 rollt: [2.002,1.921,1.922],
 haeltKnoechel: [84.7,62.37,109.7],
 haeltKnie: [25.29,23.81,20],
 hocke: [25.48,25.83,26.18], // N22: das Becken sackt beim Aufsetzen weniger tief, weniger Hocke und weniger Stoß
 abdruck: [19.72,17.6,18.81], // N17, N23: so weit hinten darf der Fuß noch drücken, das Bein streckt sich
 greift: [11.63,11.58,10.54], // … und so weit vorn aufsetzen
 schulter: [16.08,17.11,15.89], // N14, N15: die Schultern drehen stärker gegen das Becken, der Arm schwingt nicht allein
 dreht: [6.667,5.722,5.869], // … und das Becken geht mit dem Bein nach vorn
 auslauf: {rollt:.5,abdruck:14.5}, // N24: beim Auslaufen rollt der Fuß nur noch so weit ab, sonst rutscht er beim Wechsel in den Schritt
 X: [[0,-1.042,-0.7703,0.3649,0.8857,0],[0,-1.045,-0.7937,0.4165,1.089,0],[0,-1.115,-0.7092,0.4334,0.8646,0]], // Weg des freien Fußes vor und zurück, Stellen wie RENNEN.Q
 Y: [[0,-1,-0.9273,-0.8778,-0.1986,0],[0,-0.9531,-1.05,-0.7309,-0.2912,0],[0,-0.9711,-0.9982,-0.7057,-0.5,0]], // … und hoch: Ferse hinten hoch, Knie vorn hoch
 Z: [[0.62,0.7,0.683,0.1658,-0.0162,-0.06],[0.62,0.7057,0.8932,0.2294,-0.1456,-0.06],[0.62,0.7,0.7767,0.2724,-0.1145,-0.06]], // … und Neigung des Fußes, beim Aufsetzen flacht er weich ab
 frei: {vorn:[[15.92,82.68,14.36,4],[30.92,111.1,16,26.1],[36.16,102.9,13.84,21.32]],hinten:[[-78.65,96.97,23.24,2.128],[-54.92,102.2,12.74,1.65],[-50.76,102.1,18,4.06]]},
 waffe: {vorn:[[-8.253,115.1,18,17.99],[2.064,116,11.89,0],[3.928,116,17,6.41]],hinten:[[-28.79,111,15.91,9.326],[-24.77,106.5,12.59,9.299],[-26.44,110.5,12.62,9.542]]},
 last: {waffe:[4.098,2.99,1.316],frei:[-5.151,1.181,-8]},
 lastSpaet: {waffe:[0.4206,0.436,0.3525],frei:[0.4861,0.5161,0.498]},
 wippt: {waffe:[[-5.458,6.869],[-2.107,9],[-7.286,2.531]],frei:[[-7.161,6.199],[-9,5.475],[-9,-2.413]]},
 spaet: {waffe:[-0.04702,-0.05833,-0.09],frei:[-0.0497,-0.09,0.003317]},
 armRechts: [[0.3866,0.01753],[0.4647,0.01782],[0.5371,0.01609]],
 armLinks: [[0.3283,0.009631],[0.3479,0.00658],[0.277,0.01717]]
};
const SCHALTER=W.KD_SPRINTWAHL=W.KD_SPRINTWAHL||{an:!!(node&&process.env.SPRINT_WAHL==='1'),zahl:WAHL}/* einmal für alle: In der Testseite ist diese Datei zweimal geladen */;
const ZAHL=new Proxy(SCHRAUBEN,{get:(o,k)=>SCHALTER.an&&k in SCHALTER.zahl?SCHALTER.zahl[k]:o[k]});
const{T,G,lies,qm,qk,qv,qr,qd,qa,qR,RAD}=PH,cl=(v,a,b)=>v<a?a:v>b?b:v,zw=(a,b,u)=>a+(b-a)*u,M5=4/9,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
// Wert für die Könnerstufe u (0 bis 1), auch für Listen
const st=(L,u)=>{const[a,b,e]=u<M5?[L[0],L[1],u/M5]:[L[1],L[2],(u-M5)/(1-M5)];return Array.isArray(a)?a.map((v,i)=>zw(v,b[i],e)):zw(a,b,e)};
const lage=(w,tau)=>qm(qa(0,0,1,-tau),qm(qa(1,0,0,Math.PI/2-w),qa(0,1,0,Math.PI/2)));/* wie KD4KAMPF.lageKlinge */
// ── Geführter Arm ── wie fuehre in ../muster-hieb.js (BF4d): schaut auf Schulter und Ellbogen, spannt mehr oder weniger an, die Höchstkraft bleibt
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v};
const ARM=14,HOECHST=1.2/* weiter eilt die Führung dem Arm nie voraus (Bogenmaß) */,gelenke=(p,pol)=>{const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>({p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])});
const fuehre=(z,S,s,o,e)=>{const n=s?'L':'R',[fg,fd]=st(ZAHL[s?'armLinks':'armRechts'],z.u),M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const O=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(O(T['oberarm'+n]),O(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(O(T['unterarm'+n]),O(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fg),sub(ws,wi),fd),HOECHST),zb=cl((soll.b-bi)*fg+(wbs-wb)*fd,-HOECHST,HOECHST);
 const v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4)),f=1-Math.exp(-30*z.dt)/* muskeln.js zieht die Hand nur ein Stück je Bild nach, das wird hier vorweggenommen */,Z=M.Z,p=add(Z.hand[s],sub(v.p,Z.hand[s]),1/f),pol=add(Z.pol[s],sub(v.pol,Z.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=o['hand'+n].map((x,i)=>zw(x,h[i],e));o['pol'+n]=o['pol'+n].map((x,i)=>zw(x,pol[i],e))};

// ══════ Arme als Winkel und eigene Art ══════ arm, schwung, wuerfel und welle aus bf8b.js (BF8b-3)
const P2=Math.PI*2,arm=(s,[vor,beuge,ab,innen],lehnt)=>{const x=s?1:-1,o=vor*RAD+lehnt,u=o+beuge*RAD,a=ab*RAD,i=innen*RAD,E=[x*Math.sin(a),Math.cos(a)*Math.cos(o),Math.cos(a)*Math.sin(o)],f=[-x*Math.sin(i),Math.cos(i)*Math.cos(u),Math.cos(i)*Math.sin(u)];return{p:add(E,f).map(v=>v*ARM),pol:norm(sub(E,f))}};
// ruhiger Zufall aus dem Startwert, −1 bis 1. n = Nummer der Reihe, i = Doppelschritt, t = Doppelschritte seit Beginn
const wuerfel=(saat,n,i)=>{let t=Math.imul((saat^Math.imul(i+1,0x9E3779B1)^Math.imul(n+1,0x85EBCA6B))|0,0x6D2B79F5);t^=t>>>15;t=Math.imul(t,0x2C1B3C6D);t^=t>>>12;return((t^t>>>14)>>>0)/2147483648-1},welle=(saat,n,t)=>{const i=Math.floor(t);return zw(wuerfel(saat,n,i),wuerfel(saat,n,i+1),sanft(t-i))};
// Der Startwert des Manns: nr0 zieht kampf.js einmal, wenn er entsteht. So wird hier nichts gewürfelt, und er rennt immer auf dieselbe Art, auch beim zweiten Mal
const startwert=KA=>Math.floor((KA.nr0||0)/6*2**31),REIHE={takt:0,vorlage:1,schulter:2,weite:3,beuge:5,traegt:7,nickt:9,neigt:10,schaut:11,klinge:12};
// Abweichung von den ZAHL: eigene Art und dieser Doppelschritt. s = 1 für den freien Arm, damit die Arme verschieden sind
const art=(S,n)=>{const x=wuerfel(S.saat,n,-9);return Math.sign(x)*Math.sqrt(Math.abs(x))/* selten Mittelmaß */},anders=(S,n,u,t,s=0,m=1)=>st(ZAHL.eigen[n],u)*art(S,REIHE[n]+s)+m*st(ZAHL.schritt[n],u)*welle(S.saat,20+REIHE[n]+s,t);
// Winkel eines Arms im Takt ph
function schwung(S,s,u,ph,dick){const Z=ZAHL,n=s?'frei':'waffe',A=Z[n],c=(s?1:-1)*Math.cos(P2*(ph-st(Z.spaet[n],u))),m=s?1:st(Z.waffeRuhig,u),t=S.runde+ph+(s?.5:0)/* gewechselt wird, wenn der Arm hinten ist */,v=st(A.vorn,u),h=st(A.hinten,u),w=c*(1+anders(S,'weite',u,t,s,m)),W=v.map((x,i)=>(x+h[i])/2+(x-h[i])/2*(i?c:w));
 const q=st(Z.wippt[n],u);W[0]+=anders(S,'traegt',u,t,s,m)+q[0]*Math.cos(2*P2*ph)+q[1]*Math.sin(2*P2*ph);W[1]+=anders(S,'beuge',u,t,s,m)-st(Z.last[n],u)*Math.cos(2*P2*(ph-st(Z.lastSpaet[n],u)));W[2]-=Z.bauch.ab*dick;W[3]-=Z.bauch.innen*dick*(1+c)/2;return W}

// ══════ Die Bewegung ══════
const LAUF=new WeakMap();
// Knöchel und Knie bremsen im Sprint fester (wie haelt in bf8b.js). Gelöst wird am Ende, bei jeder Unterbrechung und beim Sturz (kanal.leer)
function haelt(z,an){const L=z.M.K.locker,n=z.KA.kanal,w=k=>an?st(ZAHL[k],z.u):1;if(an&&!n.bf8c){const leer=n.leer;n.bf8c=true;n.leer=()=>{if(LAUF.has(z.KA))haelt(z,false);leer()}}if(L)for(const s of['R','L']){L[G['knoechel'+s]]=w('haeltKnoechel');L[G['knie'+s]]=w('haeltKnie')}if(!an)LAUF.delete(z.KA)}
const gilt=z=>{const KA=z.KA;let S=LAUF.get(KA);if(S&&z.M.zeit-S.zeit>.05){haelt(z,false);S=null}if(z.tat||!KA.sprint&&!(S&&z.F.renntGerade)){if(S)haelt(z,false);return false}if(!S)LAUF.set(KA,S={k:0,ph:0,runde:0,wartet:0,saat:startwert(KA)});S.zeit=z.M.zeit;return 1};
// Haltung im vollen Sprint ohne die Arme. ph = 0 rechter Fuß setzt auf, .5 linker. c = 1: rechtes Bein vorn, also rechter Arm hinten, linker vorn
function bild(S,u,ph){const w=n=>st(ZAHL[n],u),t=S.runde+ph,a=n=>anders(S,n,u,t),c=Math.cos(P2*(ph-.03)),c1=Math.cos(P2*ph),s1=Math.sin(P2*ph),v=a('vorlage')*RAD,lb=w('lehntBecken')*RAD+v*.35,lr=w('lehntBrust')*RAD+v*.65,db=w('dreht')*RAD*c1,ds=w('schulter')*(1+a('schulter'))*RAD*c,wi=w('wiegt')*RAD*s1;
 return{becken:[db,lb,0],brust:[-db-ds,lr,-wi],kopf:[ds+a('schaut')*RAD,-(lb+lr)*w('kopfHoch')+a('nickt')*RAD,wi+a('neigt')*RAD],lehnt:lb+lr,klinge:lage((zw(w('klingeHinten'),w('klingeVorn'),.5-.5*c)+a('klinge'))*RAD,-w('klingeAussen')*RAD)}}
function haltung(z,g){const S=LAUF.get(z.KA),r=z.F.renntGerade;if(!S)return null;haelt(z,true);/* wie sehr sprintet er schon: aus dem Tempo, weich */const v=r?sanft((r.tempo-15)/85):0;S.k+=(v-S.k)*(1-Math.exp(-z.dt/st(ZAHL.uebergang,z.u)*3));if(r){if(r.phase<S.ph-.5)S.runde++;S.ph=r.phase}
 const h=bild(S,z.u,S.ph),K=z.M.K,rf=K.mann.rumpf,BA=ZAHL.bauch.tief,dick=rf?cl((rf.bt-BA[0])/(BA[1]-BA[0]),0,1):0,qb=lies.q(K,T.brust),mb=lies.bezug(K,T.brust),FR=qa(0,1,0,z.M.blick);
 /* die Arme hängen an der wirklichen Brust */for(const s of[0,1]){const n=s?'L':'R',a=arm(s,schwung(S,s,z.u,S.ph,dick),h.lehnt);h['hand'+n]=qd(qk(FR),sub(add(lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),qd(qb,a.p)),mb));h['pol'+n]=a.pol}delete h.lehnt;
 const o=B.mische(g,h,S.k),e=S.k*sanft(z.seit/.2);fuehre(z,S,0,o,e);fuehre(z,S,1,o,e);return o}
const weg=(z,F)=>{const q=z.KA.sprint,S=LAUF.get(z.KA);if(!q||!S||!z.F.renntGerade&&(S.wartet+=z.dt)<ZAHL.reagiert*(wuerfel(S.saat,13,-9)+1)/2)return;const w=n=>st(ZAHL[n],z.u),f=1+anders(S,'takt',z.u,S.runde+S.ph),takt=w('takt')*f;/* Takt, Flug und Weite wachsen miteinander, das Tempo bleibt */F.ziel=q.ziel;F.rennt={takt,flug:w('flug')*f,weite:w('tempo')*takt,vorn:w('vorn'),steigt:w('steigt'),federt:w('federt'),frueh:w('frueh'),tiefer:w('tiefer'),ferse:w('ferse'),reicht:w('reicht'),breit:w('breit'),rollt:w('rollt')};if(SCHALTER.an)F.rennt.auslauf=SCHALTER.zahl.auslauf;if(SCHALTER.an)for(const k of['hocke','abdruck','greift','X','Y','Z'])if(k in SCHALTER.zahl)F.rennt[k]=w(k)};
W.KD_BEWEGUNG.zug('sprinten',{rang:10,weich:.2,gilt,haltung,weg});
// ══════ Prüfstand ══════ sprintGerade: nur der Sprint in voller Fahrt, beide Seiten laufen sich ungesehen ein. sprinten: aus dem Stand los und auslaufen, das zeigt den Übergang, gehört aber BF8a und BF8e. Der Gegner steht weit weg und tut nichts
const KAMERA="const w=(R.o.w||0)*Math.PI/180;R.cx=A.x+30*Math.cos(w);R.cy=A.y+30*Math.sin(w);return 0"/* die Kamera schaut voraus, sonst liefe er aus dem Bild */,
 lauf=(Q,o,vor,an)=>{const q=Q.duell(o,{d:1100,vor}),[A,C]=q.leute,w=(o.w||0)*RAD;A.M.K.wand=C.M.K.wand=null;A.KA.steh=C.KA.steh=1;let i=-40;return{leute:[A]/* nur er, damit das Bild ihm folgt */,schritt:()=>{const t=i++/60,X=A.M.K.X;A.KA.sprint=an(t)&&A.M.modus==='steht'?{ziel:[X[0]+Math.cos(w)*500,X[2]+Math.sin(w)*500]}:null;q.schritt()}}};
const PRUEF={sprintGerade:{schritt:'BF8c',titel:'Sprinten, in voller Fahrt',art:'geht',dauer:2.2,voraus:34,zwei:{bahn:'sprint8c',fern:1,skript:"(()=>{const V=170,EIN=54;BF2D.BAHN.sprint8c=t=>[(t<.4?V*t*t/.8:V*(t-.2))-170,0,'move',1,0,'lauf'];let da=0;return (R,A)=>{if(!da){da=1;for(let i=0;i<EIN;i++)R.takt()}"+KAMERA+"}})()"},
  drei:(Q,o)=>{const q=lauf(Q,o,300,()=>true);for(let i=0;i<24;i++)q.schritt();return q}},
 sprinten:{schritt:'BF8a BF8e',titel:'Aus dem Stand sprinten und auslaufen',art:'geht',dauer:3.8,voraus:34,zwei:{bahn:'sprinten',fern:1,skript:"function(R,A){"+KAMERA+"}"},drei:(Q,o)=>lauf(Q,o,380,t=>t>=.4&&t<(o.bis||2.35))}};
const API={SCHRAUBEN,WAHL:SCHALTER.zahl,get wahl(){return SCHALTER.an},set wahl(v){SCHALTER.an=!!v},pruef:PRUEF};W.KD_SPRINT=API;if(node)module.exports=API;else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
