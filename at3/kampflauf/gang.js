// WAS DIE DATEI TUT: FS18 (NATUERLICH_FAHRPLAN.md): Gangarten nach Mann und Lage (stolz, müde, hinkend, schwer gepanzert, dick, klein, groß, betrunken vor Blutverlust, Anfänger, Veteran), dazu Stehen mit Atmen und Gewichtsverlagerung. Nur Bild, seit FS19 eingeschaltet, aus mit ?fs18=0.
// Heißt im Code K.manier (K.gang und K.gangart gibt es schon). Baut auf koerper.js (RN6) auf: Der Zustand (schwer, groß, gerüstet, müde, lahm …) kommt von dort, hier kommen Selbstsicherheit, Könnerstufe und Blut dazu. Rennen bleibt genau, wie es ist.
// · zustand(a)    → {stolz, muede, lahm −1 links bis 1 rechts, ruest, dick, klein, gross, blut, neu, alt}, je 0 bis 1, höchstens viermal je Sekunde neu gelesen, dazwischen gleitet es weich. Alles mischt sich.
// · vor(L)        gerufen aus koerper.js: L.mal = Schrittlänge des Manns beim Gehen (kampflauf.js). Bei gleichem Tempo heißt kürzer auch schneller: Der Anfänger trippelt
// · form(L, b)    gerufen aus koerper.js, bevor es die Beine auf ihre Länge bringt: Haltung, Arme, Füße. Wirkt nur mit L.geh (1 = Gehen, 0 = Laufen). Verschobene Füße behalten ihren Versatz, solange sie liegen, darum rutscht nichts
// · faerbe(z, A, lauf, greift)  mit greift = eine Hand liegt vor dem eigenen Körper; gerufen aus natur/kern.js nach der Färbung aus haltung.js (FS34): Atem, Schwanken, Last. Klingt vor einem Schlag ab, im Treffer ist es weg
// · Bewegung „stehen“ (Rang −2): wer ohne Gegner in der Nähe steht. Das Gewicht wandert von Bein zu Bein, das freie Knie wird locker, dazu kleine Dinge (KLEIN). Wer müde oder verletzt ist, stützt sich auf die Waffe
// FS52 (Nacharbeit, aus mit ?fs52=0, dann S.f52=false und alles wie in FS18): Dick und klein übertrieben, Watscheln von vorn (H.wiege in richtung.js, H.spur in kampflauf.js), schwer verletztes Bein schleift nach (Zustand schlepp, traegt(a) statt des alten Hinkens aus arena.js).
// · schrittart(a, t) → wie dieser Mann nah am Gegner schreitet (schritt.js): {weit, dauer, hub, pause, breit, toe, wiege, sack, sinkt, blut, lahm, schlepp}; ohne FS52 null
// Liest nur. Eigener Darstellungszufall, kein Kampfzufall, kein Feld am Kämpfer, nichts im Spielstand. Alle Zahlen sind Vorschläge (Regel 11).
(function(K){'use strict';
var G=typeof self!=='undefined'?self:globalThis,P2=Math.PI*2,MITTE=.18,M=null,N=null,merk=new WeakMap(),FREI=new WeakMap(),NAH=new WeakMap();
// MAL: Schrittlänge mal [mindestens, höchstens]. BLUT: ab hier wankt er, dort ganz. LAST: Zeit auf einem Bein [Anfänger, Veteran]. KLEIN: Abstand der kleinen Dinge in Sekunden [Anfänger, Veteran]
var S={an:true,MAL:[.56,1.13],BLUT:[76,36],LAST:[2.4,6.2],KLEIN:[4.2,8.5],nur:null,f52:true};
var FELD=['stolz','muede','lahm','ruest','dick','klein','gross','blut','neu','alt','schlepp'];
function kl(x,u,o){return x<u?u:x>o?o:x}
function sanft(x){x=kl(x,0,1);return x*x*(3-2*x)}
function zw(a,b,k){return a+(b-a)*k}
function zahl(x,s){return typeof x==='number'&&x===x?x:s}
function wuerfel(n,s){var x=Math.sin(n*127.1+s*311.7)*43758.5453;return x-Math.floor(x)}
function eigen(a){var s=String(a.g&&a.g.id||a.id),h=7,i;for(i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%9973;return h/9973*6.28}
function uhr(){var b=G.MG&&G.MG.s&&G.MG.s.battle;return b?K.bild.uhr?K.bild.uhr(b):b.time:0}

// ── Zustand ──
function lies(a){var g=a.g,A=K.koerper.art(a),l=6,mut=50,h=zahl(g.height,180)/100,bmi=zahl(g.weight,84)/(h*h),z;
 if(N&&N.koennen)l=N.koennen.eigen(a);if(N&&N.mut)mut=N.mut.von(a);
 z={muede:A.mued,lahm:A.lahm,ruest:A.ruest,dick:sanft(Math.max((zahl(g.fat,16)-18)/9,(bmi-30)/7)),klein:A.klein,gross:A.gross,blut:sanft((S.BLUT[0]-zahl(g.blood,100))/(S.BLUT[0]-S.BLUT[1])),neu:sanft((4.6-l)/3.4),alt:sanft((l-6.2)/3)};
 z.schlepp=S.f52?schlepp(g,A.lahm):0;/* FS52 */
 z.stolz=sanft((mut-56)/24)*(1-z.muede)*(1-z.blut)*(1-.75*Math.abs(z.lahm))*(1-A.angst);return z}
// FS52: Wie schlimm ist das kranke Bein? 0 = es hinkt nur, 1 = gebrochen oder fast hin, er zieht es nach
function schlepp(g,lahm){if(!lahm||!M||!M.legImpairment)return 0;var s=lahm>0?'r':'l',i=M.legImpairment(g,s),q=M.limb?M.limb(g,[s+'t',s+'sh',s+'f']):1;return sanft(Math.max((i-.55)/.27,(.55-q)/.2))}
// Beide Beine sind noch dran (ein fehlender Fuß geht): Dann gehört auch das schwer verletzte dem neuen Gang
function traegt(a){var B=a&&a.g&&a.g.body,k;if(!S.an||!S.f52||!B)return false;for(k of['lt','lsh','rt','rsh'])if(!B[k]||B[k].missing)return false;return true}
// Gerufen aus arena.js: Wie sehr führen der neue Gang oder der Kern das gebrochene Bein (0 bis 1)? Dort verschiebt sonst eine alte Regel Knie und Fuß starr nach vorn. Weich, damit beim Wechsel nichts springt
var FUEHRT=new WeakMap();
function fuehrt(a,w,NK){if(!traegt(a))return 0;var t=uhr(),q=FUEHRT.get(a),L=NK&&NK.B?1:0,H;if(!L&&K.bild.hol){H=K.bild.hol(a,w);if(H)L=H.k}if(!q||t<q.t||t-q.t>.25)FUEHRT.set(a,q={t:t,k:L});else if(t>q.t){q.k+=kl(L-q.k,-7*(t-q.t),7*(t-q.t));q.t=t}return q.k}
function zustand(a,t){var q=merk.get(a),i,f,g;if(t===undefined)t=uhr();
 if(S.fest){f=S.fest(a);if(f)return Object.assign({stolz:0,muede:0,lahm:0,ruest:0,dick:0,klein:0,gross:0,blut:0,neu:0,alt:0,schlepp:0},f)}      // nur für die Prüfseite
 if(!q||t<q.t||t-q.t>1){f=lies(a);q={t:t,neu:t,ziel:f,ist:Object.assign({},f)};merk.set(a,q)}
 else if(t>q.t){if(t-q.neu>=.25){q.neu=t;q.ziel=lies(a)}g=1-Math.exp(-2.5*(t-q.t));for(i=0;i<FELD.length;i++)q.ist[FELD[i]]+=(q.ziel[FELD[i]]-q.ist[FELD[i]])*g;q.t=t}
 return q.ist}

// ── Schwanken vor Blutverlust ── langsam, ungleichmäßig, drei Wellen, die nie zusammenpassen: [vor und zurück, seitlich, Kopf], je −1 bis 1
function wanke(t,s){return[.6*Math.sin(t*1.13+s)+.4*Math.sin(t*1.87+s*2.3),.55*Math.sin(t*.83+s*1.7)+.45*Math.sin(t*1.51+s),.6*Math.sin(t*.97+s*.6-.5)+.4*Math.sin(t*2.1+s*1.9)]}

// ── Gehen: Schrittlänge ──
function mal(z){var l=Math.abs(z.lahm),n=S.f52?(1-.16*z.dick)*(1-.2*z.klein)*(1-.2*(z.schlepp||0)):1/* FS52 */;return kl(n*(1+.1*z.stolz)*(1+.05*z.alt)*(1-.36*z.neu)*(1+.07*z.gross)*(1-.1*z.klein)*(1-.13*z.dick)*(1-.1*z.ruest)*(1-.14*z.muede)*(1-.16*z.blut)*(1-.12*l),S.MAL[0],S.MAL[1])}
function vor(L){if(!S.an||!(L.geh>0)){L.mal=1;return}L.mal=mal(zustand(L.a))}

// ── Gehen: Haltung ──
var schritte=new WeakMap();
// Der wievielte Doppelschritt ist das? Zählt mit, wenn der Takt über die Null geht
function nummer(a,p){var q=schritte.get(a);if(!q)schritte.set(a,q={p:p,n:0});if(p<q.p-.5)q.n++;else if(p>q.p+.5)q.n--;q.p=p;return q.n}
// Versatz eines Fußes: fest, solange er liegt, in der Luft weich zum nächsten
function versatz(P,b,s){var k=Math.floor(P),q=P-k,a=wuerfel(k,s)-.5,c;if(q<b)return a;c=wuerfel(k+1,s)-.5;return a+(c-a)*sanft((q-b)/(1-b))}
function form(L,b){var H=L.H,k=L.geh;if(!S.an||!(k>0)||!H.huefte)return;var a=L.a,z=zustand(a),s=eigen(a),t=uhr(),p=L.p,n=nummer(a,p),c=Math.cos(P2*(p-MITTE)),z2=((p-MITTE+b/2)*2%1+1)%1,W=wanke(t,s),B=z.blut,D=z.dick,R=z.ruest,m=z.muede,o=z.stolz,l=Math.abs(z.lahm),re=z.lahm>0,q,arm,u;
 // Rumpf: + lean = nach vorn, brust und nick = tiefer
 H.lean+=k*(1.5*D*c-3.4*o+2.4*m-3.2*D+2.2*z.gross+1.6*z.neu-.8*z.alt-.6*R+B*(1.6+5.6*W[0]));
 H.brust+=k*(-1.7*o+.2*m+.7*z.gross-.5*z.klein+.8*B);H.nick+=k*(-1.9*o+1.1*m+1.8*z.gross-.9*z.klein+B*(1.6+1.2*W[2]));
 H.tilt+=k*(.02*D*c+.028*R*c+.014*o*c+B*.08*W[1]-.012*o);
 // Last: Dicke und Gepanzerte sacken bei jedem Auftritt sichtbar ein, der Stolze federt
 u=z2<.45?Math.sin(Math.PI*z2/.45):0;q=(1.5*D+1.7*R+.7*m)*u*u;H.t+=k*q;H.brust+=k*.35*q;H.nick+=k*.5*q;
 // Hinken: Über dem kranken Bein kommt er steif hoch, auf das gesunde fällt er
 if(l>.01){var g=re?c:-c,f=Math.max(0,g);H.t+=k*l*(1.5*Math.max(0,-g)-1*f);H.lean+=k*l*3.4*f*f;H.nick+=k*l*1.8*f*f;H.tilt+=k*l*.03*f}
 // Schultern und Hüfte: Der Stolze wiegt sich, der Veteran spart jede Bewegung, Panzer und Müdigkeit lassen beide mitgehen
 H.schulter*=zw(1,(1+.7*o)*(1-.45*z.alt*(1-o))*(1-.55*R)*(1-.4*m)*(1+.35*z.neu),k);H.huefte[0]*=zw(1,(1+.35*D)*(1-.3*R),k);H.huefte[1]*=zw(1,(1+1*D)*(1+.25*o),k);
 // Arme
 var w=(2-H.m.x)/19,mt=H.m.y-4-9*w,ot=H.o.y-4+9*w;arm=zw(1,(1+.35*o)*(1-.3*z.alt)*(1-.45*R)*(1-.35*m)*(1+.3*z.neu)*(1-.25*D)*(1-.35*B)*(1-.3*l),k);u=w*arm+k*.16*B*W[2];
 H.m.x=2-19*u+k*1.8*D;H.m.y=4+9*u+mt+k*(2.5*m+2.2*B-1.6*z.neu);H.o.x=17*u-k*1.5*D;H.o.y=4-9*u+ot+k*(2.5*m+2.2*B-1.6*z.neu);H.an+=-.28*(u-w)+k*(.38*m+.42*B+.12*o-.14*z.neu);
 if(S.f52)mehr();
 // FS52: auf den ersten Blick. Der Dicke lehnt sich weit zurück, setzt die Füße breit, wälzt sich von Bein zu Bein und trägt die Arme um den Bauch herum. Der Kleine hüpft fast, Kopf im Nacken, Arme angewinkelt und rudernd. Das schwer verletzte Bein bleibt hinten und schleift
 function mehr(){var C=z.klein*(1-.6*m)*(1-.6*B)*(1-.7*l),d2=Math.cos(2*P2*(p-MITTE)),Q=z.schlepp||0,g=re?c:-c,f=Math.max(0,g);
  H.lean+=k*(-4.8*D*(1-.6*m)+3.4*D*c);H.tilt-=k*.01*D*(1+c);H.brust+=k*(-.8*D);H.nick+=k*(.9*D*Math.abs(c));H.schulter*=1+k*.9*D;H.t+=k*1.1*D*u2(z2);H.wiege=k*(.1*D+.03*R+.03*B*W[1]);H.spur=k*(3.2*D+1.1*R+1.2*B);
  H.m.x+=k*2.4*D;H.o.x+=k*3.4*D;H.m.y-=k*2*D;H.o.y-=k*2*D;
  H.lean+=k*-1.6*C;H.nick+=k*(-1.7*C+1.1*C*d2);H.brust+=k*(.7*C*d2-.8*C);H.t+=k*C*(1.3-1.3*d2);H.m.y+=k*-4*C;H.o.y+=k*-4.5*C;H.m.x+=k*C*(2-5*Math.cos(P2*p));H.o.x+=k*C*(2+6*Math.cos(P2*p));
  H.t+=k*Q*(1.2-1.6*f);H.lean+=k*Q*(2.4+5*f*f);H.nick+=k*Q*(1+1.6*f*f);H.tilt-=k*.03*Q*f;H.wiege+=k*(.03*l+.06*Q)*f}
 function u2(x){return x<.45?Math.sin(Math.PI*x/.45):0}
 // Füße: Müde und Blutleere schlurfen, der Anfänger hebt sie zu hoch, der Betrunkene setzt sie irgendwohin
 fuss(H.r,p+n,0);fuss(H.l,p+n+.5,1);
 function fuss(F,P,i){var q=P-MITTE+b/2,x=versatz(q,b,s+i*3.7),krank=l>.01&&(i?!re:re)?l:0,d=q-Math.floor(q),luft=d>b?Math.sin(Math.PI*(d-b)/(1-b)):0,v=i?-1:1;
  F[0]+=k*(7.5*B*x+1.6*z.neu*x+v*(.8*D+.7*R+.8*B));var Q=S.f52&&krank?z.schlepp||0:0,K2=S.f52?z.klein*(1-m)*(1-l):0;F[0]-=k*4.2*Q;/* FS52: fester Versatz, darum rutscht nichts */
  if(F[1]<0)F[1]*=zw(1,(1-.5*m)*(1-.4*B)*(1+.35*z.neu)*(1+.2*z.klein)*(1-.25*R)*(1-.55*krank)*(1-.8*Q)*(1+.45*K2)*(S.f52?1-.3*D:1),k);
  F[2]=F[2]*zw(1,(1-.35*m)*(1-.6*krank)*(1-.25*R),k)+k*luft*(.2*m+.24*B+.25*krank+.3*Q)}}      // die Zehe schleift

// ── Kampfschritt je Mann (FS52) ── gelesen von schritt.js. 1 bei weit, dauer, hub, pause, breit heißt: wie bisher
function schrittart(a,t){if(!S.an||!S.f52||!a||!a.g||a.lion||a.D)return null;var z=zustand(a,t),m=z.muede,R=z.ruest,D=z.dick,B=z.blut,l=z.lahm,L=Math.abs(l),q=FREI.get(a);
 return{weit:kl((1-.22*m)*(1-.16*R)*(1-.24*D)*(1-.12*B)*(1-.2*L),.5,1),dauer:kl((1+.24*m)*(1+.2*R)*(1+.12*D)*(1+.1*B),1,1.3),hub:(1-.75*m)*(1-.3*B)*(1+.35*R),pause:1+.7*m+.5*R+.35*D+.3*B,breit:1+.24*D+.1*R+.16*B,toe:.2*m+.14*B,
  wiege:1.1*D+.55*R*(1-D)+.35*m+.4*B,sack:2.6*R+2.2*D+1.1*m,sinkt:m+.55*B,blut:B,ruest:R,dick:D,muede:m,lahm:l,schlepp:z.schlepp||0,eigen:eigen(a),frei:q?q.g:1}}

// ── Färbung im Stehen und im Kampfschritt ── Aufbau wie in natur/haltung.js: [stark, Ziel, dazu]
function leer(){return{t:[0,0,0],l:[0,0,0],n:[0,0,0],x:[0,0,0],k:[0,0,0],r:[0,0,0],f:[0,0,0],sch:0,um:0,arme:null}}
function sacht(a,t,soll){var q=FREI.get(a),d;if(!q||t<q.t||t-q.t>.25){FREI.set(a,{t:t,g:soll});return soll}d=t-q.t;q.g=kl(soll,q.g-9*d,q.g+3.2*d);q.t=t;return q.g}
function ruhe(s){if(!s)return 1;if(!s.traf)return 1-sanft((1-kl(s.bis/s.gesamt,0,1))*1.7);return sanft((s.nach-.16)/.5)}
// Atem: ein schneller, hoher Zug hinein, langsam hinaus. −1 bis 1
function atem(t,s,m){var T=zw(3.6,1.25,m),u=((t/T+s)%1+1)%1;return u<.38?-Math.cos(Math.PI*u/.38):Math.cos(Math.PI*(u-.38)/.62)}
function faerbe(z,A,lauf,greift){if(!S.an||!z.a.g||z.a.lion||z.a.D)return A;var a=z.a,t=z.t,q=zustand(a,t),s=eigen(a),W=wanke(t,s),B=q.blut,m=q.muede,o=A||leer(),fr;
 if(lauf){// im neuen Gehen gehört der Körper form(), hier nur der Kopf
  o.k[0]+=.13*m-.07*q.stolz+B*(.09+.19*W[2])+.05*q.neu-.05*q.klein;o.sch+=.8*q.neu-.6*q.stolz;return o}
 var wunde=z.treffer&&!z.treffer.geblockt?sanft((z.treffer.seit-.1)/.45):1;fr=sacht(a,t,ruhe(z.schlag)*wunde*(a.wind>0||a.swing>0?0:1));if(fr<.004)return o;/* leere Färbung statt keiner: Ein Wechsel der Quelle mitten im Schlag ließe die Haltung nachklingen */
 // Nah am Gegner halten die Hände die Waffe vor dem Leib. Beugte er sich dort so weit vor wie allein, käme die Schulter über die Hand und der hintere Ellbogen hinter den Rücken. Weich, weil der Abstand springt, wenn das Ziel wechselt
 var fern=NAH.get(a),ziel=a.target!=null&&z.abstand<999?sanft((z.abstand-120)/60):1;if(greift)ziel=-1/3;/* Wunde halten, beide Hände am Schaft: gar keine eigene Vorlage */if(!fern||t<fern.t||t-fern.t>.25)NAH.set(a,fern={t:t,k:ziel});else{fern.k+=(ziel-fern.k)*(1-Math.exp(-(greift?30:5)*(t-fern.t)));fern.t=t}var vl=Math.max(0,zw(.25,1,fern.k));
 var at=atem(t,s,m),st=fr*zw(.75,2.1,m)*(1-.35*q.ruest);
 o.sch+=st*(.55*at+.2)+fr*(.5*q.neu);o.k[2]-=st*.28*at;o.l[2]-=st*.3*at*Math.min(1,vl*2);
 o.t[2]+=fr*(1.7*m+.8*q.ruest+.9*B+.5*q.dick);o.l[2]+=fr*(vl*(2.4*m+B*(1+2.6*W[0]))-1.4*q.dick);o.n[2]+=fr*vl*(.014*m+B*.04*W[0]);o.x[2]+=fr*B*2.2*W[1];
 o.k[0]+=fr*(.1*m+B*(.06+.17*W[2])-.05*q.klein);o.k[1]+=fr*(.8*m+B*1.2*W[2]);o.k[2]+=fr*(1.6*m+1*B+.7*q.gross-.5*q.klein);
 if(S.f52){/* FS52: Auch nah am Gegner sieht man, wer dick ist, wer schwankt, wer nicht mehr kann. Nach vorn nur so weit wie bisher, nach hinten und zur Seite mehr */var nahe=1-vl;o.l[2]+=fr*nahe*(-1.7*q.dick+3*B*Math.min(0,W[0])-.8*q.klein);o.x[2]+=fr*(1.2*q.dick+1.6*B*W[1]);o.n[2]+=fr*nahe*B*.03*W[1];o.k[0]+=fr*nahe*(.03*m+.08*B*W[2]);o.sch-=fr*1.6*m*nahe;o.t[2]+=fr*.9*m*nahe}
 // Das kranke Bein wird geschont: nur die Zehen stehen auf, die Hüfte liegt über dem anderen
 if(Math.abs(q.lahm)>.01){var l=Math.abs(q.lahm)*fr,re=q.lahm>0;o.x[2]+=(re?-2.4:2.4)*l;o.k[2]+=.5*l;(re?o.r:o.f)[2]+=.3*l;(re?o.r:o.f)[0]+=(re?-2:2)*l}
 return o}

// ── Stehen ──
function gilt(z){var a=z.a,w=z.w;if(!S.an||a.surrendered||!a.g||z.geht||a.target!=null&&z.abstand<=150)return false;
 if(a.wind>0||a.swing>0||a.pendingStrike||a.warCry>0||a.shoutTimer>0||a.fullDraw||a.reloadTimer>0||a.postKickPose>0||a.stun>0||a.block||a.guardTime>0)return false;
 if(z.schlag&&(!z.schlag.traf||z.schlag.rest>0)||z.treffer&&z.treffer.seit<.4)return false;
 return{key:'s',links:w.hand==='l'&&!w.twoHand}}
function griff(m,w){return[m[0]-9*Math.cos(w),m[1]-9*Math.sin(w)]}
// Gewicht: −1 über dem hinteren, 1 über dem vorderen Fuß. Beim Lahmen bleibt es auf dem gesunden Bein
function last(t,s,q){var T=zw(S.LAST[0],S.LAST[1],q.alt)*zw(1,.8,q.muede),u=t/T+s,i=Math.floor(u),seite=function(n){return(n%2?1:-1)*(.7+.3*wuerfel(n,s))},g=zw(seite(i-1),seite(i),sanft((u-i)*T/zw(.55,1.1,q.alt))),l=Math.abs(q.lahm);return g*(1-.85*l)-(q.lahm>0?1:-1)*.85*l}
// Kleine Dinge: umsehen, Waffe wiegen, Bein ausschütteln, Schultern kreisen, tief durchatmen
function klein(t,s,q){var T=zw(S.KLEIN[1],S.KLEIN[0],q.neu)*zw(1,1.15,q.alt),u=t/T+s*1.3,i=Math.floor(u),d=(u-i)*T-.3,art=S.nur!=null?S.nur:Math.floor(wuerfel(i,s+5)*5),L=[1.9,1.5,1.3,1.4,2][art];if(d<0||d>L)return null;if(q.alt>.6&&art===2)art=0;if(q.muede>.5&&(art===2||art===1))art=4;return{art:art,u:d/L,k:sanft(d/.28)*(1-sanft((d-L+.35)/.35)),t:d}}
function stehen(z){var a=z.a,w=z.w,t=z.t,q=zustand(a,t),s=eigen(a),lv=z.koennen?z.koennen.eigen:6,e=(lv-1)/9,schild=!w.twoHand&&!!(M.usableShield&&M.usableShield(a)),g=last(t,s,q),k=klein(t,s,q),L=N.kern.spitze?N.kern.spitze(w):0,spiess=w.sprite===1||w.sprite===5,
  b=zw(6.5,9.5,e)+1.8*q.dick+1.3*q.ruest-1.2*q.klein+1.2*q.blut+3*q.stolz,trip=q.neu*(wuerfel(Math.floor(t/1.3+s),s+9)-.5),
  p={t:-1.4+.6*Math.abs(g)+1.4*q.neu-1.6*q.stolz,l:1.4-.9*g-1.6*q.stolz,n:.013*g-.008*q.stolz,x:2.5*g,r:[b-.8+5*trip,0,.05*Math.max(0,-g)],f:[-b-4*trip,0,.05+.34*Math.max(0,g)],k:[-.035*q.stolz+.03*Math.sin(t*.5+s),.3*g,-.4*q.stolz]};
 if(S.f52){/* FS52 */p.l+=-2.6*q.dick-1.2*q.klein;p.r[0]+=2*q.dick;p.f[0]-=1.6*q.dick;p.t+=-.9*q.klein;p.k[2]-=.7*q.klein;p.k[0]-=.05*q.klein}
 if(k){var c=k.k,wi=Math.sin(P2*k.u);
  if(k.art===0){p.k=[p.k[0]-.1*c*wi,p.k[1]+1.8*c*wi,p.k[2]-.6*c]}
  else if(k.art===2&&g>.3&&!(q.lahm)){p.f=[p.f[0]-1.5*c,-2.6*c*Math.abs(Math.sin(k.t*11)),p.f[2]+.25*c]}
  else if(k.art===3){p.l-=1.6*c*wi;p.k[2]+=.8*c*Math.max(0,-wi)}
  else if(k.art===4){p.t+=1.6*c*Math.max(0,-wi);p.l+=c*(wi>0?-2.2*wi:-2.4*wi);p.k[2]+=1.2*c*Math.max(0,-wi)}}
 if(w.ammo)return p;
 // Arme: Waffe locker unten, beim Anfänger steif vor dem Leib. Speer und Hellebarde stehen neben ihm
 var F=K.kampfschritt?K.kampfschritt.form(w,Math.round(lv),schild):{m:[17,-44],o:[13,-51],w:-.4},auf=q.neu*.7,m,o,x;
 if(w.id==='fist'){p.m=[zw(12,17,auf),zw(-34,-46,auf)+.6*g];p.o=[zw(3,12,auf),zw(-34,-45,auf)-.6*g];return p}
 var ruh=spiess?-1.3:w.twoHand?.72:.52,h=spiess?[15,-45]:w.twoHand?[15,-39]:[13.5,-36.5],waffe=k&&k.art===1?k.k*Math.sin(P2*k.u*1.5):0;
 m=[zw(h[0],F.m[0],auf)+1.1*g,zw(h[1],F.m[1],auf)-.35*g];x=zw(ruh,F.w,auf)+.035*Math.sin(t*1.1+s);
 // Wer nicht mehr kann, stützt sich auf die Waffe: Die Spitze steht vor ihm im Sand
 if(!spiess&&L>37){var st=sanft(Math.max(q.muede,Math.abs(q.lahm)*.9,q.blut*.85)*1.6-.25);if(st>0){m=[zw(m[0],17.5,st),zw(m[1],-37,st)];x=zw(x,Math.asin(Math.min(.97,(35.5-p.t)/L)),st);p.l+=3.2*st;p.n+=.014*st}}
 m=[m[0],m[1]-2.4*Math.abs(waffe)];x-=.32*waffe;
 // Die Spitze bleibt über dem Sand
 if(L)x=Math.min(x,Math.asin(kl((-m[1]-2.2-p.t)/L,-1,1)));
 o=w.twoHand?griff(m,x):schild?[13,-41.5+.5*g]:[3.5-1.2*g,-36.5+.3*g];p.m=m;p.o=o;p.w=x;return p}

function haenge(m,n){M=m;N=n;N.kern.zug('stehen',{rang:-2,weich:.34,lauf:false,ellbogen:true,ziel:false,gilt:gilt,haltung:stehen})}
K.manier=S;S.zustand=zustand;S.vor=vor;S.form=form;S.faerbe=faerbe;S.mal=mal;S.stehen=stehen;S.haenge=haenge;S.schrittart=schrittart;S.traegt=traegt;S.fuehrt=fuehrt;S.vergiss=function(a){merk.delete(a);schritte.delete(a);FREI.delete(a);NAH.delete(a)};
})(typeof self!=='undefined'&&self.AT3LAUF||require('../kampflauf.js'));
