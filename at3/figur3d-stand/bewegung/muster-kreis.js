// WAS DIE DATEI TUT: BF4c (BEWEGUNG3D_FAHRPLAN.md): Umkreisen, Seitschritt und Drehen auf der Stelle in Kampfstellung. Blick und Klinge bleiben beim Gegner, die Füße werden umgesetzt und drehen nie am Boden, der linke Fuß bleibt immer links. Beginnt und endet in der Grundstellung, die der Kern übergibt (g). Vorlage: dist/koennen/kampfschritt.js (FS17).
//
// ══ So ruft man es auf (BF4, BF7c, BF7d) ══ gilt nur, solange er nichts anderes tut (kein Schlag, Block, Ausweichen). Von selbst passiert nichts, das Lauern aus kampf.js ist unverändert.
//   KA.kreise = {seite:1 nach links, -1 nach rechts, tempo? Punkte je Sekunde, abstand? Becken zu Becken, sonst der, den er am Anfang hat}   … solange es gesetzt ist, geht er. KA.kreise = null: er läuft aus, setzt die Füße zurück und steht
//   KA.wende  = Blick im Bogenmaß (Welt)   dreht sich dorthin, auf dem kürzeren Weg, und löscht sich selbst, wenn er steht. Danach schaut ihn kampf.js wieder zum Gegner
//
// ══ Wie es geht ══ Die Richtung der Füße (M.blick) eilt dem Körper voraus, darum setzt jeder Fuß schon vorgedreht auf und steht dann still, während der Körper über ihm weiterdreht. Becken, Hände und Klinge rechnet haltung() um denselben Winkel zurück, der Kopf schaut zum Ziel.
// Drei Eingriffe, die eigentlich in den Kern gehören (Zettel pruef/bf4c.json): die Uhr des Schritts, die Fußrichtung im Stand und der Ausgleich für das eckige Wiegen des Beckens.
(function(W){'use strict';
const node=typeof module==='object'&&module.exports,B=node?require('./kern.js'):W.KD_BEWEGUNG,P=node?require('../physik.js'):W.KD3PHYSIK,{qm,qa,qd,cl,ein,lies,T}=P;W.KD_BEWEGUNG=B;
const RAD=Math.PI/180,zw=(L,u)=>L[0]+(L[1]-L[0])*u,sanft=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
// Alle Zahlen. Paare gelten für [Stufe 1, Stufe 10], Winkel in Grad, Zeiten in Sekunden. Vorschläge
const Z={
 tempo:[28,34],zieht:[90,130],voraus:30,                 // so schnell geht er, so weich kommt er darauf, so weit liegt sein Ziel auf dem Kreis vor ihm
 dauer:{links:[.29,.24],rechts:[.29,.24],wende:[.36,.33]}, // so lange ist ein Fuß in der Luft
 fussVor:{links:[14,16],rechts:[-5,-7]},folgt:9,            // so weit eilen die Füße dem Körper voraus; so eng folgt der Körper dem Gegner
 links:{links:-8,rechts:20,wende:-24},                    // so viel weiter auswärts als im Stand steht der linke, hintere Fuß dabei, sonst knickt sein Knöchel
 dreht:[115,130],wartet:.12,drehVor:[50,54],              // Drehen: Grad je Sekunde im Schnitt, so lange zögert der Körper, bis der erste Fuß unterwegs ist, so weit eilen die Füße voraus
 kopfVor:[14,42],                                         // so weit schaut er voraus: der Tölpel dreht sich steif im Ganzen, beim Könner geht der Kopf zuerst
 tief:[1,.6],zurueck:{rechts:[-1.3,-3],wende:[-1.5,-3]},  // tiefer in den Knien, Becken etwas zurück über den hinteren Fuß
 takt:9,schwingt:.7};                                     // Schultern gegen Hüfte im Takt der Schritte
const feder=(s,k,kv,ziel,w,dt)=>{s[kv]+=((ziel-s[k])*w*w-2*w*s[kv])*dt;s[k]+=s[kv]*dt};
const neu=(art,M,F)=>({art,koerper:M.blick,v:0,blick:M.blick,vor:0,vv:0,kopf:0,seite:0,los:0,warte:0,aus:0,seitAus:0,fertig:0,links:0,t:0,zu:null,r:F.r.slice(),geht:0,takt:0,tv:0,quer:0,qv:0,fl:null,zur:0,hR:null,hL:null,peil:null,rate:0});
const ortVon=KA=>{const g=KA.gegner,k=g.kampf,b=lies.bezug(g.K,T.becken);return k&&k.fu.da&&k.fu.halt>.8?k.fu.r:[b[0],b[2]]};
// Drehweg 0 bis 1: weich an, gleichmäßig, weich aus. An der schnellsten Stelle nur 1,3-mal so schnell wie im Schnitt, damit die Füße mitkommen
const fahrt=x=>{x=cl(x,0,1);const a=.23,f=t=>{const y=cl(t,0,a)/a;return a*(y*y*y-y*y*y*y/2)};return(x<=a?f(x):x<1-a?a/2+(x-a):1-a-f(1-x))/(1-a)};
// Der Schrittplan setzt die Füße. Hier läuft nur die Uhr des Schritts so, dass er die eigene Dauer hat und in einem Zug durchgeht
function uhr(F,d,dt){for(const q of F.luft)if(q&&!q.kreis){if(q.mk==null){q.mk=0;q.x0=q.t/q.d}q.mk+=dt;const x=q.mk/(d-dt);if(x<1)q.t=q.d*(q.x0+(1-q.x0)*x)-dt}}
// Der hintere Fuß steht hier anders auswärts als im Stand. Eigene Fassung der Werte nur für diesen Mann, null = wieder die gemeinsame
function fussdreh(KA,d){const s=KA.mk,WE=s.WE||(s.WE=KA.werte);KA.werte=d?{...WE,stand:{...WE.stand,dreh:[WE.stand.dreh[0],WE.stand.dreh[1]+d]}}:WE}

function planeWende(s,z){const{KA,F,dt,u}=z;
 if(s.zu!==KA.wende){s.zu=KA.wende;s.t=0;s.b0=s.koerper;s.weit=ein(KA.wende-s.koerper);s.d=Math.max(.55,Math.abs(s.weit)/RAD/zw(Z.dreht,u)*1.3)}
 s.t+=dt;const x=Math.max(0,s.t-Z.wartet)/s.d,ri=Math.sign(s.weit),vor=ri*zw(Z.drehVor,u)*RAD*Math.min(1,Math.abs(s.weit)/1.2)*sanft(s.t/.14)*(1-sanft((x-.45)/.35));
 s.koerper=ein(s.b0+s.weit*fahrt(x));s.blick=ein(s.koerper+vor);s.kopf=ein(KA.wende-s.koerper);
 F.ziel=s.r;F.tempo=20;F.zieht=80;F.eile=1;fussdreh(KA,ri<0?Z.links.wende*(1-sanft((x-.75)/.2)):0);
 if(x>1+.15/s.d&&F.fest())KA.wende=null}

function planeKreis(s,z){const{M,KA,F,dt,u}=z,r=F.r,g=ortVon(KA),aus=!KA.kreise,q=KA.kreise||{seite:s.seite};
 if(aus&&!s.aus){/* Ende: noch den Bremsweg, dann stehen */const w=Math.min(5,F.lauf*.15)/(F.lauf||1);s.halt=[r[0]+F.v[0]*w,r[1]+F.v[1]*w];s.seitAus=0;s.fertig=0}s.aus=aus?1:0;s.seitAus+=dt;
 /* Richtungswechsel: erst setzt der Fuß auf, der gerade unterwegs ist */if(s.seite!==q.seite&&!(s.seite&&(F.luft[0]||F.luft[1]))){s.seite=q.seite;s.los=0;s.warte=0}
 const wie=s.seite>0?'links':'rechts',dx=g[0]-r[0],dz=g[1]-r[1],e=Math.hypot(dx,dz)||1,peil=Math.atan2(dx,dz);
 s.links+=((aus?0:Z.links[wie])-s.links)*Math.min(1,8*dt);fussdreh(KA,s.links);
 // Das Ziel liegt immer ein Stück vor ihm, quer zur Linie zum Gegner. Der Abstand wird dabei richtiggestellt, sonst würde er den Bogen abschneiden und immer näher kommen
 const nx=dx/e,nz=dz/e,ab=cl((e-(q.abstand||(s.e0??=e)))*.8,-12,12);F.ziel=aus?s.halt:[r[0]+nz*s.seite*Z.voraus+nx*ab,r[1]-nx*s.seite*Z.voraus+nz*ab];
 F.tempo=(q.tempo||zw(Z.tempo,u))*(.35+.65*M.innen.tempo);F.zieht=zw(Z.zieht,u);F.eile=1;
 if(!s.los&&!aus){/* Los geht immer der Fuß in Laufrichtung, erst dann folgt der Körper: so kommt nie ein Bein vor das andere */if(F.luft[s.seite>0?1:0]||(s.warte+=dt)>.5)s.los=1;else{const k=5/Z.voraus;F.ziel=[r[0]+(F.ziel[0]-r[0])*k,r[1]+(F.ziel[1]-r[1])*k]}}
 // Der Körper schaut zum Gegner, ohne nachzuhinken. Die Füße eilen voraus
 const rate=s.peil==null?0:ein(peil-s.peil)/dt;s.peil=peil;s.rate+=(rate-s.rate)*Math.min(1,6*dt);s.v+=(ein(peil-s.koerper)*Z.folgt*Z.folgt+2*Z.folgt*(s.rate-s.v))*dt;s.koerper=ein(s.koerper+s.v*dt);
 feder(s,'vor','vv',aus?0:-s.seite*zw(Z.fussVor[wie],u)*RAD*cl(Math.abs(s.rate)/.4,0,1),7,dt);s.blick=ein(s.koerper+s.vor);s.kopf=ein(peil-s.koerper);
 if(aus&&(s.seitAus>.25&&!F.luft[0]&&!F.luft[1]&&F.lauf<2&&Math.abs(s.vor)<.03||s.seitAus>1.2))s.fertig=1}

function haltung(z,g){const{M,KA,F,dt,u}=z,art=KA.wende!=null?'wende':'kreis';let s=KA.mk;if(!s||s.art!==art||M.zeit-s.zeit>.05/* er lag oder taumelte dazwischen: neu beginnen, wo er wirklich steht */){if(s&&s.WE)KA.werte=s.WE;s=KA.mk=neu(art,M,F)}s.zeit=M.zeit;
 const wie=art==='wende'?'wende':s.seite<0?'rechts':'links';uhr(F,zw(Z.dauer[wie],u),dt);if(art==='wende')planeWende(s,z);else planeKreis(s,z);
 // Hände und Klinge rechnet kampf.js mit dem Blick von eben, das Becken mit dem neuen
 const d=ein(s.koerper-M.blick),db=ein(s.koerper-s.blick),um=p=>qd(qa(0,1,0,d),p),h={...g};
 s.geht+=((s.aus?0:1)-s.geht)*Math.min(1,6*dt);h.tief=g.tief+zw(Z.tief,u)*sanft(s.geht);h.gewicht=.5;
 // Schultern gegen Hüfte: weich durchlaufend. Die Wache aus kampf.js knickt dabei an jedem Fußwechsel, das wird hier ersetzt
 {const a=F.luft[0]?F.luft[0].t/F.luft[0].d:-1,c=F.luft[1]?F.luft[1].t/F.luft[1].d:-1,ge=(a>=0?1:c>=0?-1:0)*Math.sin(Math.PI*Math.max(0,a,c))*(.4+.6*cl(F.lauf/26,0,1));feder(s,'takt','tv',ge,Z.takt,dt);const w=ge-s.takt*Z.schwingt;
  h.becken=[g.becken[0]+db+w*.07,g.becken[1],g.becken[2]-w*zw([.05,.03],u)];h.brust=[g.brust[0]-w*.12,g.brust[1],g.brust[2]+w*zw([.08,.048],u)];
  const k=zw(Z.kopfVor,u)*RAD;h.kopf=[g.kopf[0]+w*.046+cl(s.kopf,-k,k),g.kopf[1],g.kopf[2]-w*zw([.024,.0144],u)]}
 // Die Hände halten die Deckung ruhig
 if(!s.hR){s.hR=g.handR.slice();s.hL=g.handL.slice()}const fL=1-Math.exp(-3*dt),fR=1-Math.exp(-12*dt);for(const c of[0,1,2]){s.hR[c]+=(g.handR[c]-s.hR[c])*fR;s.hL[c]+=(g.handL[c]-s.hL[c])*fL}
 h.handR=um([s.hR[0]+s.takt*.8,s.hR[1],s.hR[2]]);h.handL=um([s.hL[0]-s.takt*1.2,s.hL[1],s.hL[2]-s.takt]);h.klinge=qm(qa(0,1,0,d),g.klinge);
 // Der Kern wiegt das Becken bei jedem Fußwechsel ruckartig auf den Standfuß. Beim Kreisen trägt ihn schon der Weg dorthin, beim Drehen bleibt ein Fünftel. Er rechnet erst nach der Haltung, darum vorausschauen, wer jetzt landet und wer sich hebt
 {const A=KA.werte.fuehrung,fl=F.luft[0]?0:F.luft[1]?1:-1;if(fl>=0)s.fl=fl;const landet=fl>=0&&F.luft[fl].t+dt>=F.luft[fl].d-1e-9,wer=landet?-1:fl>=0?fl:art==='kreis'&&s.fl!=null?1-s.fl:-1,st=wer===0?1:wer===1?-1:0;
  s.qv+=((st*zw(A.wiegt,u)-s.quer)*A.wiegtFeder[0]-s.qv*A.wiegtFeder[1])*dt;s.quer+=s.qv*dt;s.zur+=((s.aus||!Z.zurueck[wie]?0:zw(Z.zurueck[wie],u))-s.zur)*Math.min(1,6*dt);h.huefte=[g.huefte[0]-s.quer*(art==='kreis'?1:.8),g.huefte[1]+s.zur]}
 return h}
const weg=(z,F)=>{const s=z.KA.mk;z.M.blick=s.blick;F.blick=s.blick;F.dreht=0};
const gilt=z=>{const KA=z.KA,s=KA.mk;if(!z.tat){if(KA.wende!=null)return'wende';if(KA.gegner&&(KA.kreise||s&&s.art==='kreis'&&!s.fertig&&z.M.zeit-s.zeit<.05))return'kreis'}if(s){if(s.WE)KA.werte=s.WE;KA.mk=null}return false};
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
