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
 tempo:        [163,158.623,160.884],                        // gewollt, Punkte je Sekunde. Gelaufen werden rund 150, so schnell wie in 2D (dort 170 im Maßstab 1,127)
 takt:         [.358,.36,.393],                              // Sekunden von Fuß zu Fuß: Der Tölpel trippelt hastiger, die Legende macht weite Schritte (Weite = Tempo mal Takt). Beim Laufen (B.rennwerte) sind es .375 bei viel kleinerem Tempo
 flug:         [.181,.191,.2],                               // davon ganz in der Luft
 vorn:         [.45,.404,.306],                              // Anteil des Bodenwegs vor dem Becken: Der Tölpel tritt zu weit vorn auf und bremst sich
 steigt:       [.408,.402,.383],                             // Anteil der Flugzeit nach oben: Der Tölpel hüpft mehr
 federt:       [.418,.2,.453],                               // Einsinken beim Aufsetzen
 frueh:        [.32,.24,.24],                                // tiefster Punkt als Anteil der Zeit am Boden
 tiefer:       [-1,-1,-.559],                                // Becken tiefer (minus = höher)
 ferse:        [10.67,11.1,11.6],                            // so hoch schwingt der Fuß hinten, die Ferse geht zum Gesäß. Ab 11 beugt das Knie beim Aufsetzen des anderen Fußes über 142 Grad (Grenze im Kern, BF2-25)
 reicht:       [14.3,16.29,14.43],                           // so weit greift das Bein nach vorn und hinten: hohes Knie
 breit:        [3.56,5.37,4.7],                              // Fuß neben der Mitte: im Sprint laufen die Füße fast auf einer Linie
 rollt:        [1.64,1.764,1.609],                           // so weit rollt er über den Ballen ab, bevor er abdrückt
 haeltKnoechel:[51.06,42.13,60.46],                          // so viel fester bremst der Knöchel, sonst flattert der Fuß (aus BF8b)
 haeltKnie:    [47.17,36.32,71.91],                          // … und das Knie
 // Oberkörper
 lehntBecken:  [12,20,23],                                   // Vorlage des Beckens
 lehntBrust:   [16,26,28],                                   // … dazu die Brust gegen das Becken
 kopfHoch:     [.7,.92,.95],                                 // so viel der Vorlage nimmt der Kopf zurück: Er schaut nach vorn, der Tölpel auf den Boden
 dreht:        [7.13,8.27,5.46],                             // Becken dreht mit dem Bein nach vorn
 schulter:     [16.21,12,14.03],                             // Brust dreht dagegen, mit den Armen
 wiegt:        [2.85,0,0],                                   // Oberkörper kippt zur Seite des stehenden Fußes
 // Arme: Mitte und Weg der Faust von der Mitte der Brust aus. vorn = Umkehr vorn, hinten = Umkehr hinten [zur Seite, nach unten, nach vorn]
 rechtsVorn:   [[-13,9,11],[-12,6.499,10.051],[-11,6.763,16.268]],
 rechtsHinten: [[-16,14.247,3.48],[-15,12.33,3.773],[-13,8.872,1.433]],
 linksVorn:    [[10,0,15],[7,-3.526,20],[5,-1.526,17]],
 linksHinten:  [[17,12,-6],[14,12.369,-12],[12,11.761,-8]],
 beugt:        [2.297,5.558,5.836],                          // so weit hängt die Faust in der Mitte des Wegs durch (Bogen um den Ellbogen)
 wipptR:       [[.691,-.583],[.574,.117],[1.589,.764]],      // Gegenschwung der Waffenhand im Takt der Schritte [cos, sin], Punkte nach unten: fängt ab, was das Aufsetzen in den Arm schüttelt
 wipptL:       [[1.266,.936],[1.49,1.416],[2.114,2.731]],    // … der leeren Hand
 eilt:         [-.071,-.018,-.106],                          // die Arme sind dem Schritt so viel voraus, minus = hinterher (Anteil eines Doppelschritts)
 ellbogen:     [.05,-.287,-.314],                            // so weit zeigt der Ellbogen zur Seite, minus = an den Rumpf (N12: Oberarm in der Mitte höchstens 18 Grad ab)
 ellbogenTief: [.646,.845,1.675],                            // … und zeigen nach unten, wenn die Faust vorn ist, sonst stünde der Arm waagrecht zur Seite
 // Klinge, Winkel wie in 2D: −90 = steil nach oben, 0 = waagrecht nach vorn
 klingeVorn:   [-58,-60,-62],                                // wenn die Faust vorn ist
 klingeHinten: [-34,-36,-38],                                // wenn sie hinten ist
 klingeAussen: [16,14,14],                                   // so weit kippt die Spitze vom Körper weg
 // Führung der Arme [zieht zum Ziel, bremst (Sekunden)]
 armRechts:    [[.349,.019],[.153,.028],[.379,.014]],
 armLinks:     [[.058,.027],[.266,.012],[.219,.007]],
 uebergang:    [.445,.772,.516]                              // Sekunden, in denen er aus der Wache in den Sprint und zurück findet
};
const{T,G,lies,qm,qk,qv,qr,qd,qa,qR,RAD}=PH,cl=(v,a,b)=>v<a?a:v>b?b:v,zw=(a,b,u)=>a+(b-a)*u,M5=4/9,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
// Wert für die Könnerstufe u (0 bis 1), auch für Listen
const st=(L,u)=>{const[a,b,e]=u<M5?[L[0],L[1],u/M5]:[L[1],L[2],(u-M5)/(1-M5)];return Array.isArray(a)?a.map((v,i)=>zw(v,b[i],e)):zw(a,b,e)};
const lage=(w,tau)=>qm(qa(0,0,1,-tau),qm(qa(1,0,0,Math.PI/2-w),qa(0,1,0,Math.PI/2)));/* wie KD4KAMPF.lageKlinge */
// ── Geführter Arm ── wie fuehre in ../muster-hieb.js (BF4d): schaut auf Schulter und Ellbogen, spannt mehr oder weniger an, die Höchstkraft bleibt
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>{const l=len(a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=len(v);return l>m?v.map(x=>x*m/l):v};
const ARM=14,HOECHST=1.2/* weiter eilt die Führung dem Arm nie voraus (Bogenmaß) */,gelenke=(p,pol)=>{const d=cl(len(p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>({p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])});
const fuehre=(z,S,s,o,e)=>{const n=s?'L':'R',[fg,fd]=st(SCHRAUBEN[s?'armLinks':'armRechts'],z.u),M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 const O=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(O(T['oberarm'+n]),O(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(O(T['unterarm'+n]),O(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fg),sub(ws,wi),fd),HOECHST),zb=cl((soll.b-bi)*fg+(wbs-wb)*fd,-HOECHST,HOECHST);
 const v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4)),f=1-Math.exp(-30*z.dt)/* muskeln.js zieht die Hand nur ein Stück je Bild nach, das wird hier vorweggenommen */,Z=M.Z,p=add(Z.hand[s],sub(v.p,Z.hand[s]),1/f),pol=add(Z.pol[s],sub(v.pol,Z.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=o['hand'+n].map((x,i)=>zw(x,h[i],e));o['pol'+n]=o['pol'+n].map((x,i)=>zw(x,pol[i],e))};

// ══════ Die Bewegung ══════
const LAUF=new WeakMap();
// Knöchel und Knie bremsen im Sprint fester (wie haelt in bf8b.js). Gelöst wird am Ende, bei jeder Unterbrechung und beim Sturz (kanal.leer)
function haelt(z,an){const L=z.M.K.locker,n=z.KA.kanal,w=k=>an?st(SCHRAUBEN[k],z.u):1;if(an&&!n.bf8c){const leer=n.leer;n.bf8c=true;n.leer=()=>{if(LAUF.has(z.KA))haelt(z,false);leer()}}if(L)for(const s of['R','L']){L[G['knoechel'+s]]=w('haeltKnoechel');L[G['knie'+s]]=w('haeltKnie')}if(!an)LAUF.delete(z.KA)}
const gilt=z=>{const KA=z.KA;let S=LAUF.get(KA);if(S&&z.M.zeit-S.zeit>.05){haelt(z,false);S=null}if(z.tat||!KA.sprint&&!(S&&z.F.renntGerade)){if(S)haelt(z,false);return false}if(!S)LAUF.set(KA,S={k:0,ph:0});S.zeit=z.M.zeit;return 1};
// Haltung im vollen Sprint. ph = 0 rechter Fuß setzt auf, .5 linker
function bild(u,ph){const w=n=>st(SCHRAUBEN[n],u),c=Math.cos(2*Math.PI*(ph+w('eilt'))),c1=Math.cos(2*Math.PI*ph),s1=Math.sin(2*Math.PI*ph),b=w('beugt'),el=w('ellbogen');
 // c = 1: rechtes Bein vorn, also rechter Arm hinten, linker vorn
 const arm=(v,h,k)=>v.map((x,i)=>zw(h[i],x,.5+.5*k)+(i===1?b*(1-k*k):0)),R=arm(w('rechtsVorn'),w('rechtsHinten'),-c),L=arm(w('linksVorn'),w('linksHinten'),c),c2=Math.cos(4*Math.PI*ph),s2=Math.sin(4*Math.PI*ph),lb=w('lehntBecken')*RAD,lr=w('lehntBrust')*RAD,db=w('dreht')*RAD*c1,ds=w('schulter')*RAD*c,wi=w('wiegt')*RAD*s1;
 for(const[H,n]of[[R,'wipptR'],[L,'wipptL']]){const q=w(n);H[1]+=q[0]*c2+q[1]*s2}
 return{becken:[db,lb,0],brust:[-db-ds,lr,-wi],kopf:[ds,-(lb+lr)*w('kopfHoch'),wi],handR:R,handL:L,polR:[-el,w('ellbogenTief'),-1],polL:[el,w('ellbogenTief'),-1],klinge:lage(zw(w('klingeHinten'),w('klingeVorn'),.5-.5*c)*RAD,-w('klingeAussen')*RAD)}}
function haltung(z,g){const S=LAUF.get(z.KA),r=z.F.renntGerade;if(!S)return null;haelt(z,true);/* wie sehr sprintet er schon: aus dem Tempo, weich */const v=r?sanft((r.tempo-15)/85):0;S.k+=(v-S.k)*(1-Math.exp(-z.dt/st(SCHRAUBEN.uebergang,z.u)*3));if(r)S.ph=r.phase;
 const o=B.mische(g,bild(z.u,S.ph),S.k),e=S.k*sanft(z.seit/.2);fuehre(z,S,0,o,e);fuehre(z,S,1,o,e);return o}
const weg=(z,F)=>{const q=z.KA.sprint;if(!q)return;const w=n=>st(SCHRAUBEN[n],z.u),takt=w('takt');F.ziel=q.ziel;F.rennt={takt,flug:w('flug'),weite:w('tempo')*takt,vorn:w('vorn'),steigt:w('steigt'),federt:w('federt'),frueh:w('frueh'),tiefer:w('tiefer'),ferse:w('ferse'),reicht:w('reicht'),breit:w('breit'),rollt:w('rollt')}};
W.KD_BEWEGUNG.zug('sprinten',{rang:10,weich:.2,gilt,haltung,weg});
// ══════ Prüfstand ══════ sprintGerade: nur der Sprint in voller Fahrt, beide Seiten laufen sich ungesehen ein. sprinten: aus dem Stand los und auslaufen, das zeigt den Übergang, gehört aber BF8a und BF8e. Der Gegner steht weit weg und tut nichts
const KAMERA="const w=(R.o.w||0)*Math.PI/180;R.cx=A.x+30*Math.cos(w);R.cy=A.y+30*Math.sin(w);return 0"/* die Kamera schaut voraus, sonst liefe er aus dem Bild */,
 lauf=(Q,o,vor,an)=>{const q=Q.duell(o,{d:1100,vor}),[A,C]=q.leute,w=(o.w||0)*RAD;A.M.K.wand=C.M.K.wand=null;A.KA.steh=C.KA.steh=1;let i=-40;return{leute:[A]/* nur er, damit das Bild ihm folgt */,schritt:()=>{const t=i++/60,X=A.M.K.X;A.KA.sprint=an(t)&&A.M.modus==='steht'?{ziel:[X[0]+Math.cos(w)*500,X[2]+Math.sin(w)*500]}:null;q.schritt()}}};
const PRUEF={sprintGerade:{schritt:'BF8c',titel:'Sprinten, in voller Fahrt',art:'geht',dauer:2.2,voraus:34,zwei:{bahn:'sprint8c',fern:1,skript:"(()=>{const V=170,EIN=54;BF2D.BAHN.sprint8c=t=>[(t<.4?V*t*t/.8:V*(t-.2))-170,0,'move',1,0,'lauf'];let da=0;return (R,A)=>{if(!da){da=1;for(let i=0;i<EIN;i++)R.takt()}"+KAMERA+"}})()"},
  drei:(Q,o)=>{const q=lauf(Q,o,300,()=>true);for(let i=0;i<24;i++)q.schritt();return q}},
 sprinten:{schritt:'BF8a BF8e',titel:'Aus dem Stand sprinten und auslaufen',art:'geht',dauer:3.8,voraus:34,zwei:{bahn:'sprinten',fern:1,skript:"function(R,A){"+KAMERA+"}"},drei:(Q,o)=>lauf(Q,o,380,t=>t>=.4&&t<(o.bis||2.35))}};
const API={SCHRAUBEN,bild,pruef:PRUEF};W.KD_SPRINT=API;if(node)module.exports=API;else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
