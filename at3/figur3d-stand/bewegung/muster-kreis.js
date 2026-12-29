// WAS DIE DATEI TUT: BF4c, zweite Runde BF4c-2, Drehen dritte Runde BF4c-3 (BEWEGUNG3D_FAHRPLAN.md): Umkreisen, Seitschritt und Drehen auf der Stelle in Kampfstellung. Blick und Klinge bleiben beim Gegner, die Füße werden umgesetzt und drehen nie am Boden, der linke Fuß bleibt immer links. Beginnt und endet in der Grundstellung, die der Kern übergibt (g). Vorlage: dist/koennen/kampfschritt.js (FS17).
//
// ══ So ruft man es auf (BF4, BF7c, BF7d) ══ gilt nur, solange er nichts anderes tut (kein Schlag, Block, Ausweichen). Von selbst passiert nichts, das Lauern aus kampf.js ist unverändert.
//   KA.kreise = {seite:1 nach links, -1 nach rechts, tempo? Punkte je Sekunde, abstand? Becken zu Becken, sonst der, den er am Anfang hat}   … solange es gesetzt ist, geht er. KA.kreise = null: er läuft aus, setzt die Füße zurück und steht
//   KA.wende  = Blick im Bogenmaß (Welt)   dreht sich dorthin, auf dem kürzeren Weg, und löscht sich selbst, wenn er steht. Danach schaut ihn kampf.js wieder zum Gegner
//
// ══ Wie es geht ══ Die Richtung der Füße (M.blick) eilt dem Körper voraus, darum setzt jeder Fuß schon vorgedreht auf und steht dann still, während der Körper über ihm weiterdreht. Becken, Hände und Klinge rechnet haltung() um denselben Winkel zurück, der Kopf schaut zum Ziel.
// Vor dem ersten Schritt wandert erst das Gewicht aufs Standbein, dann hebt sich der Fuß (N4). Die Arme werden geführt (fuehre), Knöchel und Knie des freien Fußes halten an (beine), beides wird bei jeder Unterbrechung gelöst (BF4c-2).
// Drei Eingriffe, die eigentlich in den Kern gehören (Zettel pruef/bf4c.json): die Uhr des Schritts, die Fußrichtung im Stand und der Ausgleich für das eckige Wiegen des Beckens.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG,P=node?require('../physik.js'):W.KD3PHYSIK,{qm,qa,qd,qk,qr,qv,qR,cl,ein,lies,T,G}=P;W.KD_BEWEGUNG=B;
const RAD=Math.PI/180,zw=(L,u)=>L[0]+(L[1]-L[0])*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
// Alle Zahlen. Paare gelten für [Stufe 1, Stufe 10], Winkel in Grad, Zeiten in Sekunden. Vorschläge
const Z={
 tempo:[28,34],zieht:[75,105],voraus:30,                 // so schnell geht er, so weich kommt er darauf, so weit liegt sein Ziel auf dem Kreis vor ihm
 dauer:{links:[.29,.24],rechts:[.29,.24],wende:[.33,.36]}, // so lange ist ein Fuß in der Luft
 fussVor:{links:[14,16],rechts:[-5,-7]},folgt:9,            // so weit eilen die Füße dem Körper voraus; so eng folgt der Körper dem Gegner
 links:{links:-8,rechts:20,wende:-24},                    // so viel weiter auswärts als im Stand steht der linke, hintere Fuß dabei, sonst knickt sein Knöchel
 dreht:[128,135],wartet:.06,drehVor:[49,52],kappt:20,linksAus:[.4,.75], // Drehen: Grad je Sekunde im Schnitt, so lange zögert der Körper, bis der erste Fuß unterwegs ist, so weit eilen die Füße voraus, so weich halten sie am Ziel an (Grad), in diesem Teil der Drehung verliert der linke Fuß sein Auswärts
 kopfVor:[14,42],                                         // so weit schaut er voraus: der Tölpel dreht sich steif im Ganzen, beim Könner geht der Kopf zuerst
 fussHaelt:[100,60],                                     // so viel fester bremsen Knöchel und Knie
 zurueckWeich:7,tief:{kreis:[1.6,1.1],wende:[1.6,.8]},zurueck:{rechts:[-1.3,-3.3],wende:[0,-1]},  // tiefer in den Knien, Becken etwas zurück über den hinteren Fuß
 vorher:{kreis:[.2,.18],wende:[.2,.2]},verlagert:{kreis:[2,1.7],wende:[1.4,1.2]},verlagertWeich:10,bleibt:0,neigt:.012, // N4: so lange (s) wandert vor dem ersten Schritt nur das Gewicht, so weit (Punkte) aufs Standbein, so weich; dieser Teil davon bleibt bei den weiteren Schritten; so viel neigt sich der Körper mit
 arm:[{g:.3,d:.02,hoechst:.55},{g:.4,d:.03,hoechst:.55}],nach:.6,armZieht:.6,holt:3, // Waffenarm, anderer Arm: g zieht zurück auf die Bahn, d bremst das Pendeln, mehr als hoechst (Bogenmaß) bringt keine Kraft mehr; nach = so lange auch noch nach dem Drehen; armZieht = so lange (s) braucht der Zug der Waffenhand beim Losdrehen bis zur vollen Stärke; holt = so gemächlich kommt sie von dort, wo sie wirklich ist, in die Deckung
 // Schwert beim Drehen (Rückmeldung zu BF4c-3): Mit gestreckter Klinge dreht man langsamer. Darum nimmt er sie erst an den Körper, dreht sich und streckt sie zum Schluss wieder vor. Der Tölpel lässt sie sinken, wer es kann, nimmt sie steil hoch
 nah:{ab:.25,hand:[[-14,13,10],[-11,7,10],[-11,5,8.5]],kippt:[-24,32,45],weich:8,anlauf:7,streckt:[.5,.68],gestreckt:.7,ganz:80}, // ab dieser Könnerstufe (0 bis 1) hoch statt tief; Hand (von der Brust aus) und um so viel Grad kippt die Klinge hoch, je Tölpel, Stufe 5, Stufe 10; so weich und mit so viel Anlauf; ab diesem Teil der Drehung streckt er sie wieder; so schnell dreht er mit gestreckter Klinge (1 = wie mit angezogener); ab so viel Grad Drehung zieht er sie ganz heran
 takt:4,schwingt:0};                                     // Schultern gegen Hüfte im Takt der Schritte
const feder=(s,k,kv,ziel,w,dt)=>{s[kv]+=((ziel-s[k])*w*w-2*w*s[kv])*dt;s[k]+=s[kv]*dt};
const neu=(art,M,F)=>({art,koerper:M.blick,v:0,blick:M.blick,vor:0,vv:0,kopf:0,seite:0,los:0,warte:0,aus:0,seitAus:0,fertig:0,links:0,t:0,zu:null,r:F.r.slice(),geht:0,takt:0,tv:0,quer:0,qv:0,fl:null,zur:0,zurv:0,hR:null,hL:null,g:0,gv:0,erst:0,nach:0,fuehrt:0,x:0,zieht:0,will:0,zug:0,zugv:0,armR:null,armL:null,peil:null,rate:0,lauf:0});
// Geführter Arm, übernommen aus muster-hieb.js (BF4d): Der Arm hängt an weichen Muskeln, kommt beim Drehen zu spät und pendelt nach. Darum schaut er in jedem Bild, wie Schulter und Ellbogen stehen und wie schnell sie sich drehen, und spannt entsprechend mehr oder weniger an. Die Höchstkraft bleibt
const add=(a,b,f=1)=>a.map((v,i)=>v+b[i]*f),sub=(a,b)=>add(a,b,-1),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],norm=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)},kreuz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],kurz=(v,m)=>{const l=Math.hypot(...v);return l>m?v.map(x=>x*m/l):v};
// Hand p von der Schulter aus und Ellbogenrichtung → Drehung des Oberarms und Beugung, und zurück
const ARM=14,gelenke=(p,pol)=>{const d=cl(Math.hypot(...p),ARM*.55,2*ARM-.05),e=norm(p);p=e.map(v=>v*d);const n=norm(sub(pol,e.map(v=>v*dot(pol,e)))),m=add(p.map(v=>v/2),n,Math.sqrt(ARM*ARM-d*d/4)),E=norm(m),z=norm(sub(p.map(v=>v/2),m)),Z=norm(sub(z,E.map(v=>v*dot(z,E))));return{q:qR([kreuz(E,Z),E,Z]),b:Math.acos(cl(dot(E,norm(sub(p,m))),-1,1))}},
 ort=(q,b)=>({p:add(qd(q,[0,ARM,0]),qd(qm(q,qa(1,0,0,b)),[0,ARM,0])),pol:qd(q,[0,0,-1])});
function fuehre(z,S,s,o,e){const n=s?'L':'R',fu=Z.arm[s],M=z.M,K=M.K,qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]),FR=qa(0,1,0,M.blick),soll=gelenke(qd(qk(qb),sub(add(br,qd(FR,o['hand'+n])),sc)),o['pol'+n]),a=S['arm'+n],qo=lies.q(K,T['oberarm'+n]),qi=qm(qk(qb),qo),bi=lies.winkel(K,G['ellbogen'+n]).beuge*RAD;S['arm'+n]=soll;if(!a||e<=0)return;
 /* Beim Losdrehen wird die Waffenhand nur gebremst und erst nach und nach auf ihre Bahn gezogen, sonst zuckt sie (BF4c-3) */const fg=fu.g*(S.art==='wende'&&!s?sanft(S.lauf/Z.armZieht):1),W=i=>[K.O[3*i],K.O[3*i+1],K.O[3*i+2]],wi=qd(qk(qb),sub(W(T['oberarm'+n]),W(T.brust))),ws=qr(qm(soll.q,qk(a.q))).map(v=>v/z.dt),wb=dot(qd(qk(qo),sub(W(T['unterarm'+n]),W(T['oberarm'+n]))),[1,0,0]),wbs=(soll.b-a.b)/z.dt,
  zq=kurz(add(qr(qm(soll.q,qk(qi))).map(v=>v*fg),sub(ws,wi),fu.d),fu.hoechst),zb=cl((soll.b-bi)*fg+(wbs-wb)*fu.d,-fu.hoechst,fu.hoechst),v=ort(qm(qv(zq),qi),cl(bi+zb,.15,2.4));
 /* muskeln.js zieht die Hand nur ein Stück je Bild nach, das wird hier vorweggenommen */const f=1-Math.exp(-30*z.dt),B=M.Z,p=add(B.hand[s],sub(v.p,B.hand[s]),1/f),pol=add(B.pol[s],sub(v.pol,B.pol[s]),1/f),h=qd(qk(FR),sub(add(sc,qd(qb,p)),br));
 o['hand'+n]=o['hand'+n].map((x,i)=>zw([x,h[i]],e));o['pol'+n]=o['pol'+n].map((x,i)=>zw([x,pol[i]],e))}
// Wo die Hand gerade wirklich ist, von der Brust aus in den Achsen des Mannes
const wirklich=(M,s)=>{const K=M.K,n=s?'L':'R',qb=lies.q(K,T.brust),br=lies.bezug(K,T.brust),sc=lies.punkt(K,T.brust,[(s?1:-1)*K.sw,1,-.4]);return qd(qk(qa(0,1,0,M.blick)),sub(add(sc,qd(lies.q(K,T['oberarm'+n]),ort([0,0,0,1],lies.winkel(K,G['ellbogen'+n]).beuge*RAD).p)),br))};
// Der freie Fuß flattert sonst am losen Knöchel (BF4a): Solange diese Bewegung läuft, halten Knöchel und Knie an. Gelöst wird am Ende, bei jeder Unterbrechung und, wenn er fällt, über kanal.leer, das kampf.js dann in jedem Bild ruft
function beine(z,an){const L=z.M.K.locker,n=z.KA.kanal;if(an&&!n.bf4c){const leer=n.leer;n.bf4c=true;n.leer=()=>{beine(z,false);leer()}}if(L)for(const s of['R','L']){L[G['knoechel'+s]]=an?Z.fussHaelt[0]:1;L[G['knie'+s]]=an?Z.fussHaelt[1]:1}}
const ortVon=KA=>{const g=KA.gegner,k=g.kampf,b=lies.bezug(g.K,T.becken);return k&&k.fu.da&&k.fu.halt>.8?k.fu.r:[b[0],b[2]]};
// Drehweg 0 bis 1: weich an, gleichmäßig, weich aus. An der schnellsten Stelle nur 1,3-mal so schnell wie im Schnitt, damit die Füße mitkommen
const fahrt=x=>{x=cl(x,0,1);const a=.23,f=t=>{const y=cl(t,0,a)/a;return a*(y*y*y-y*y*y*y/2)};return(x<=a?f(x):x<1-a?a/2+(x-a):1-a-f(1-x))/(1-a)};
// Der Schrittplan setzt die Füße. Hier läuft nur die Uhr des Schritts so, dass er die eigene Dauer hat und in einem Zug durchgeht
function uhr(F,d,dt){for(const q of F.luft)if(q&&!q.kreis){if(q.mk==null){q.mk=0;q.x0=q.t/q.d}q.mk+=dt;const x=q.mk/(d-dt);if(x<1)q.t=q.d*(q.x0+(1-q.x0)*x)-dt}}
// Der hintere Fuß steht hier anders auswärts als im Stand. Eigene Fassung der Werte nur für diesen Mann, null = wieder die gemeinsame
function fussdreh(KA,d){const s=KA.mk,WE=s.WE||(s.WE=KA.werte);KA.werte=d?{...WE,stand:{...WE.stand,dreh:[WE.stand.dreh[0],WE.stand.dreh[1]+d]}}:WE}

// Welcher Fuß hebt sich beim Drehen zuerst? Dieselbe Regel wie im Schrittplan (kern.js): der, dem zu seinem Platz oder seiner Richtung am meisten fehlt, sobald die Füße vorauseilen
function ersterFuss(z,s,ri){const{M,KA,F,u}=z,A=KA.werte.fuehrung,w0=s.koerper+ri*zw(A.dreh.fuss,u)*RAD;let wer=0,w=-1;for(const f of[0,1]){const a=M.K.anker[f];if(!a)continue;const p=F.platz(f,F.r,w0),soll=w0+(KA.werte.stand.dreh[f]+(f&&ri<0?Z.links.wende:0))*RAD,n=Math.max(Math.hypot(p[0]-a.ort[0],p[2]-a.ort[2])/zw(A.duldet,u),Math.abs(ein(soll-a.dreh))/zw(A.dreh.fuss,u)/RAD);if(n>w){w=n;wer=f}}return wer}

// Der kleinere der beiden Werte, mit weichem Übergang der Breite w
const kappe=(a,b,w)=>{const h=Math.max(w-Math.abs(a-b),0)/w;return Math.max(0,Math.min(a,b)-h*h*w/4)};
// Welcher Fuß hebt sich im nächsten Bild? Wieder die Regel des Schrittplans, jetzt mit der Richtung, die er gleich hat. -1 = keiner
function hebtGleich(z,s){const{M,KA,F,u}=z,A=KA.werte.fuehrung;let wer=-1,w=1;for(const f of[0,1]){const a=M.K.anker[f];if(!a)continue;const p=F.platz(f,F.r,s.blick),n=Math.max(Math.hypot(p[0]-a.ort[0],p[2]-a.ort[2])/zw(A.duldet,u),Math.abs(ein(s.blick+KA.werte.stand.dreh[f]*RAD-a.dreh))/zw(A.dreh.fuss,u)/RAD)*(f===s.fl?.55:1);if(n>w){w=n;wer=f}}return wer}
// Das Schwert heranziehen und wieder strecken: weich beginnen und weich enden, sonst zuckt die Hand
const ziehe=(s,ziel,dt)=>{s.will+=(ziel-s.will)*(1-Math.exp(-Z.nah.anlauf*dt));feder(s,'zug','zugv',s.will,Z.nah.weich,dt)};
function planeWende(s,z){const{KA,F,dt,u}=z;
 if(s.zu!==KA.wende){s.zu=KA.wende;s.t=0;s.x=0;s.b0=s.koerper;s.weit=ein(KA.wende-s.koerper);s.vorher=F.luft[0]||F.luft[1]?0:zw(Z.vorher.wende,u);s.d=Math.max(.55,Math.abs(s.weit)/RAD/zw(Z.dreht,u)*1.3)}
 s.t+=dt;const t=Math.max(0,s.t-s.vorher),x=s.x+=t>Z.wartet?dt/s.d*zw([Z.nah.gestreckt,1],s.zieht?cl(s.zug/s.zieht,0,1):1):0,ri=Math.sign(s.weit),weg=s.weit*fahrt(x),/* Die Füße eilen voraus, aber nie über das Ziel: Dort bleiben sie, und der Körper kommt nach. So muss kein Schritt den Vorsprung zurückholen (BF4c-3) */vor=ri*kappe(Math.abs(s.weit-weg),zw(Z.drehVor,u)*RAD*Math.min(1,Math.abs(s.weit)/1.2)*sanft(t/.14),Z.kappt*RAD);
 s.koerper=ein(s.b0+weg);s.blick=ein(s.koerper+vor);s.kopf=ein(KA.wende-s.koerper);s.wartet=t<=0;if(s.wartet)s.erst=ersterFuss(z,s,ri);
 s.zieht=sanft(Math.abs(s.weit)/RAD/Z.nah.ganz);ziehe(s,x<zw(Z.nah.streckt,u)?s.zieht:0,dt);
 F.ziel=s.r;F.tempo=20;F.zieht=80;F.eile=1;fussdreh(KA,ri<0?Z.links.wende*sanft(t/.1)*(1-sanft((x-Z.linksAus[0])/(Z.linksAus[1]-Z.linksAus[0]))):0);
 if(x>1+.15/s.d&&F.fest()){KA.wende=null;s.nach=Z.nach}}

function planeKreis(s,z){const{M,KA,F,dt,u}=z,r=F.r,g=ortVon(KA),aus=!KA.kreise,q=KA.kreise||{seite:s.seite};
 if(aus&&!s.aus){/* Ende: noch den Bremsweg, dann stehen */const w=Math.min(5,F.lauf*.15)/(F.lauf||1);s.halt=[r[0]+F.v[0]*w,r[1]+F.v[1]*w];s.seitAus=0;s.fertig=0}s.aus=aus?1:0;s.seitAus+=dt;
 /* Richtungswechsel: erst setzt der Fuß auf, der gerade unterwegs ist */if(s.seite!==q.seite&&!(s.seite&&(F.luft[0]||F.luft[1]))){s.seite=q.seite;s.los=0;s.warte=0}
 const wie=s.seite>0?'links':'rechts',dx=g[0]-r[0],dz=g[1]-r[1],e=Math.hypot(dx,dz)||1,peil=Math.atan2(dx,dz);
 s.links+=((aus||s.wartet?0:Z.links[wie])-s.links)*Math.min(1,8*dt);fussdreh(KA,s.links);
 // Das Ziel liegt immer ein Stück vor ihm, quer zur Linie zum Gegner. Der Abstand wird dabei richtiggestellt, sonst würde er den Bogen abschneiden und immer näher kommen
 const nx=dx/e,nz=dz/e,ab=cl((e-(q.abstand||(s.e0??=e)))*.8,-12,12);F.ziel=aus?s.halt:[r[0]+nz*s.seite*Z.voraus+nx*ab,r[1]-nx*s.seite*Z.voraus+nz*ab];
 F.tempo=(q.tempo||zw(Z.tempo,u))*(.35+.65*M.innen.tempo);F.zieht=zw(Z.zieht,u);F.eile=1;
 if(!s.los&&!aus){/* Los geht immer der Fuß in Laufrichtung, erst dann folgt der Körper: so kommt nie ein Bein vor das andere */if(F.luft[s.seite>0?1:0]||(s.warte+=dt)>.7)s.los=1;else{s.erst=s.seite>0?1:0;s.wartet=!F.luft[0]&&!F.luft[1]&&s.warte<zw(Z.vorher.kreis,u);const k=s.wartet?0:5/Z.voraus;F.ziel=[r[0]+(F.ziel[0]-r[0])*k,r[1]+(F.ziel[1]-r[1])*k]}}
 // Der Körper schaut zum Gegner, ohne nachzuhinken. Die Füße eilen voraus
 const rate=s.peil==null?0:ein(peil-s.peil)/dt;s.peil=peil;s.rate+=(rate-s.rate)*Math.min(1,6*dt);s.v+=(ein(peil-s.koerper)*Z.folgt*Z.folgt+2*Z.folgt*(s.rate-s.v))*dt;s.koerper=ein(s.koerper+s.v*dt);
 feder(s,'vor','vv',aus?0:-s.seite*zw(Z.fussVor[wie],u)*RAD*cl(Math.abs(s.rate)/.4,0,1),7,dt);s.blick=ein(s.koerper+s.vor);s.kopf=ein(peil-s.koerper);
 if(aus&&(s.seitAus>.25&&!F.luft[0]&&!F.luft[1]&&F.lauf<2&&Math.abs(s.vor)<.03||s.seitAus>1.2))s.fertig=1}

function haltung(z,g){const{M,KA,F,dt,u}=z,art=KA.wende!=null||KA.mk&&KA.mk.nach>0&&!KA.kreise?'wende':'kreis';let s=KA.mk;if(!s||s.art!==art||M.zeit-s.zeit>.05/* er lag oder taumelte dazwischen: neu beginnen, wo er wirklich steht */){if(s&&s.WE)KA.werte=s.WE;s=KA.mk=neu(art,M,F)}s.zeit=M.zeit;beine(z,true);
 const wie=art==='wende'?'wende':s.seite<0?'rechts':'links';uhr(F,zw(Z.dauer[wie],u),dt);if(KA.wende!=null)planeWende(s,z);else if(art==='wende'){ziehe(s,0,dt);/* steht schon wieder, nur die Hände werden noch ruhig */s.nach-=dt;s.aus=1;s.koerper=s.blick=M.blick;s.kopf=0;fussdreh(KA,0)}else planeKreis(s,z);
 // Hände und Klinge rechnet kampf.js mit dem Blick von eben, das Becken mit dem neuen
 const d=ein(s.koerper-M.blick),db=ein(s.koerper-s.blick),um=p=>qd(qa(0,1,0,d),p),h={...g};
 s.geht+=((s.aus?0:1)-s.geht)*Math.min(1,6*dt);h.tief=g.tief+zw(Z.tief[art],u)*sanft(s.geht);h.gewicht=.5;
 // Schultern gegen Hüfte: weich durchlaufend. Die Wache aus kampf.js knickt dabei an jedem Fußwechsel, das wird hier ersetzt
 {const a=F.luft[0]?F.luft[0].t/F.luft[0].d:-1,c=F.luft[1]?F.luft[1].t/F.luft[1].d:-1,ge=(a>=0?1:c>=0?-1:0)*Math.sin(Math.PI*Math.max(0,a,c))*(.4+.6*cl(F.lauf/26,0,1));feder(s,'takt','tv',ge,Z.takt,dt);const w=ge-s.takt*Z.schwingt;
  h.becken=[g.becken[0]+db+w*.07,g.becken[1],g.becken[2]-w*zw([.05,.03],u)];h.brust=[g.brust[0]-w*.12,g.brust[1],g.brust[2]+w*zw([.08,.048],u)];
  const k=zw(Z.kopfVor,u)*RAD;h.kopf=[g.kopf[0]+w*.046+cl(s.kopf,-k,k),g.kopf[1],g.kopf[2]-w*zw([.024,.0144],u)]}
 // Die Hände halten die Deckung ruhig
 if(!s.hR){s.hR=g.handR.slice();s.hL=g.handL.slice();if(art==='wende')s.hR=wirklich(M,0)}s.lauf+=dt;const fL=1-Math.exp(-3*dt),fR=1-Math.exp(-(art==='wende'&&s.lauf<1?Z.holt:12)*dt);for(const c of[0,1,2]){s.hR[c]+=(g.handR[c]-s.hR[c])*fR;s.hL[c]+=(g.handL[c]-s.hL[c])*fL}
 const N=Z.nah,hoch=u>=N.ab,v=cl((u-.444)/.556,0,1),nahHand=hoch?N.hand[1].map((c,i)=>zw([c,N.hand[2][i]],v)):N.hand[0],kippt=(hoch?zw([N.kippt[1],N.kippt[2]],v):N.kippt[0])*RAD*s.zug;
 h.handR=um([s.hR[0]+s.takt*.8,s.hR[1],s.hR[2]].map((c,i)=>zw([c,nahHand[i]],s.zug)));h.handL=um([s.hL[0]-s.takt*1.2,s.hL[1],s.hL[2]-s.takt]);h.klinge=qm(qa(0,1,0,d),qm(qa(1,0,0,kippt),g.klinge));
 // Der Kern wiegt das Becken bei jedem Fußwechsel ruckartig auf den Standfuß. Beim Kreisen trägt ihn schon der Weg dorthin, beim Drehen auf der Stelle wippte er damit nur hin und her (BF4c-3): beides wird ganz herausgerechnet. Er rechnet erst nach der Haltung, darum vorausschauen, wer jetzt landet und wer sich hebt
 {const A=KA.werte.fuehrung,fl=F.luft[0]?0:F.luft[1]?1:-1;if(fl>=0)s.fl=fl;const landet=fl>=0&&F.luft[fl].t+dt>=F.luft[fl].d-1e-9,wer=landet?-1:fl>=0?fl:art==='kreis'?s.fl!=null?1-s.fl:-1:KA.wende!=null&&!s.wartet?hebtGleich(z,s):-1,st=wer===0?1:wer===1?-1:0;
  s.qv+=((st*zw(A.wiegt,u)-s.quer)*A.wiegtFeder[0]-s.qv*A.wiegtFeder[1])*dt;s.quer+=s.qv*dt;feder(s,'zur','zurv',s.aus||!Z.zurueck[wie]?0:zw(Z.zurueck[wie],u),Z.zurueckWeich,dt);
  // Erst das Gewicht, dann der Fuß (N4): vor dem ersten Schritt weit aufs Standbein, danach nur noch wenig, den Rest trägt der Weg
  const hebt=s.wartet||art==='wende'&&!s.zweit&&fl<0?s.erst:fl,soll=s.aus||hebt<0?0:(hebt?-1:1)*zw(Z.verlagert[art],u)*(s.wartet||(art==='wende'||F.luft[s.erst])&&!s.zweit?1:Z.bleibt);if(!s.wartet&&fl===1-s.erst)s.zweit=1;if(s.wartet)s.zweit=0;feder(s,'g','gv',soll,Z.verlagertWeich,dt);
  /* Der Kern rechnet das Becken in der Richtung der Füße, die vorauseilen. Verlagert wird aber zur Seite des Körpers */const cs=Math.cos(db),sn=Math.sin(db),hg=art==='wende'?/* auch die Lage aus der Wache, sonst rutscht das Becken beim Losdrehen mit den Füßen zur Seite. Beim Drehen kommt er über die Mitte seiner Füße (BF4c-3) */[g.huefte[0]*cs+g.huefte[1]*sn,g.huefte[1]*cs-g.huefte[0]*sn].map(v=>v*(1-sanft(s.geht))):g.huefte;h.huefte=[hg[0]-s.quer+s.g*cs+s.zur*sn,hg[1]+s.zur*cs-s.g*sn];h.becken[2]+=s.g*Z.neigt;h.brust[2]-=s.g*Z.neigt*1.3}
 s.fuehrt=Math.min(1,s.fuehrt+dt/.15);const e=sanft(s.fuehrt)*(s.nach>0&&KA.wende==null?sanft(s.nach/.25):1);fuehre(z,s,0,h,e);fuehre(z,s,1,h,e);
 return h}
const weg=(z,F)=>{const s=z.KA.mk;if(s.art==='wende'&&z.KA.wende==null)return;/* Auslauf: kampf.js führt schon wieder */z.M.blick=s.blick;F.blick=s.blick;F.dreht=0};
const gilt=z=>{const KA=z.KA,s=KA.mk;if(!z.tat){if(KA.wende!=null||s&&s.nach>0&&!KA.kreise&&z.M.zeit-s.zeit<.05)return'wende';if(KA.gegner&&(KA.kreise||s&&s.art==='kreis'&&!s.fertig&&z.M.zeit-s.zeit<.05))return'kreis'}if(s){if(s.WE)KA.werte=s.WE;KA.mk=null;beine(z,false)}return false};
W.KD_BEWEGUNG.zug('kreis',{rang:9,weich:.2,gilt,haltung,weg});

// ══════ Prüfstand ══════ dieselben Wege wie in 2D (pruefstand-2d.js)
const mal=(q,f)=>{let i=-40;const s0=q.schritt;return{leute:q.leute,schritt:()=>{f(i/60);i++;s0()},get ereignis(){return q.ereignis}}};
const PRUEF={
 seit:{drei:(Q,o)=>{const q=Q.duell(o),[a,b]=q.leute;a.KA.steh=b.KA.steh=1;return mal(q,t=>{a.KA.kreise=t<.3||t>3.45?null:{seite:t<1.8?-1:1}})}},
 kreis:{drei:(Q,o)=>{const q=Q.duell(o);for(const l of q.leute)l.KA.steh=1;return mal(q,t=>{for(const l of q.leute)l.KA.kreise=t<.3?null:{seite:1,abstand:78}})}},
 // Der Gegner steht ungesehen hinter ihm: Er hört ihn und dreht sich um
 drehen:{drei:(Q,o)=>{const d=-120,q=Q.duell(o,{d,vor:d/2}),A=q.leute[0],b0=A.M.blick,r=[A.M.K.X[0],A.M.K.X[2]];for(const l of q.leute)l.KA.steh=1;let da=0;return mal({leute:[A],schritt:()=>q.schritt()},t=>{if(!da&&t>=.5){da=1;A.KA.wende=b0-Math.PI+1e-3}A.KA.geht=!da||A.KA.wende!=null?{ziel:r,blick:b0}:null})}}};
if(node)module.exports={pruef:PRUEF,Z};else if(W.BFPRUEF)W.BFPRUEF.dazu(PRUEF);
})(typeof self!=='undefined'?self:globalThis);
