// WAS DIE DATEI TUT: JB1 (JUBEL_FAHRPLAN.md): Grundlage für alle Jubel (M.natur.jubel). Nur Bild, nur im Kampffenster von AT3, Arena und Boxring. Seit JB7 eingeschaltet, aus mit ?jb=0, ?jb1=0 oder ?fs=0.
// Selbst zeigt die Datei nichts: Jeder Jubel meldet sich aus seiner eigenen Datei an (dist/natur/jubel/*.js, Vorbild muster.js).
//
// M.natur.jubel.melde('name',{…}) meldet einen Jubel an:
//   titel        für Prüfseite und Bogen · dauer  Sekunden vom ersten bis zum letzten Bild (2,5 bis 5), ohne den Weg dorthin
//   haltung(z)   → Haltung wie im Bewegungskern (natur/kern.js). z.v = Sekunden seit Beginn, z.dauer, z.J = {hand 'nah'|'fern' (welche Hand zeigt, droht, winkt), frei (leere Hand?), waffe, lang, schild}, z.wurf(n), z.g der Liegende
//   ruhe(z)      freiwillig: Haltung danach, bis das Bild wechselt (z.v läuft weiter). Vorgabe: er steht und atmet
//   boden:true   geht gegen einen Liegenden: der Sieger tritt neben ihn (ohne in ihm zu stehen) und sieht ihn an. Ohne Liegenden in der Nähe wird ein anderer Jubel gewählt
//   beine:true   braucht zwei gesunde Beine · miene(v, dauer)  'laugh'|'shout'|'angry'|'happy'|'focused' · finger(v)  null, 'zeig', 'daumen' oder 'offen' (JB4) (an der zeigenden Hand)
//   blick(v)     freiwillig: 1 oder −1, −1 = er dreht sich zur anderen Seite · hoch(v)  freiwillig: so hoch ist er in der Luft (Schatten) · staub(v)  freiwillig: Liste der Augenblicke [Sekunde, Stärke], in denen Sand aufwirbelt
//   auf  FS54: {ab, von, T, haltung(z, t)} für Jubel auf den Knien: ab = von da an kniet er, von = Beginn des Aufstehens, T = Dauer. Endet der Jubel vorher (angetippt), steht er trotzdem in Ruhe auf
//   passt(a, b)  JB5: falsch = geht hier nicht (nur im Ring) · fuer  JB5: für wen, siehe angeben.js; gilt nur bei der Zufallswahl
//   kopf:true    JB4, mit boden:true: er tritt an den Kopf des Liegenden, wenn nötig vorn um ihn herum (Blick beim Gehen nach vorn) · ab  JB4: Abstand dort (Vorgabe 25) · ruf  JB4: [von, bis] Sekunden der Sprechblase, Texte in at3/sprache/jubel-en.json, gemalt von spotten.js
// Hilfen: sprung(h) → {v, T} Abstoßtempo und Flugdauer · flug(h, t) Höhe · feder(v0, t) hartes Landen und Nachfedern · huepf(liste) ganze Sprungfolge mit echter Schwerkraft · rollen(z, zeig, rest, P) verteilt zeigende und ruhende Hand auf nah und fern · haengt(z), schulter(z)  Hand und Winkel der Waffe
//
// So geht es: Wer jubelt, steht im Zustand „celebrate“ (sim.js, boxkampf.js), daran ändert sich nichts. Vor jedem Bild (M.presentationStep) wird nachgesehen, wer das ist, und einmal je Auftritt ein Jubel gewählt (eigener Darstellungszufall aus Kennungen, kein Kampfzufall).
// Auftritte in der Arena: vor dem ersten Urteil und ganz am Ende. Während Urteil, Gnade und Nahaufnahmen steht er ruhig. Die Uhr ist die echte Zeit, nicht das Kampftempo von 70 %, sonst schwebte er.
// Zeit am Ende: Reichen die rund zwei Sekunden der Rechnung nicht, wartet sie (Hülle um M.fixedStep, sie rechnet in der Zeit nichts), bis der Jubel zu Ende ist. Antippen beendet das Warten. Im Boxring wartet die Tafel (haelt()).
// Nichts steht am Kämpfer. Höchstens VOLL Leute jubeln ganz, die anderen einfach (wahl.js, JB7). Wer was jubelt, entscheidet wahl.js; ohne sie lost kern.js.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.jubel)return;
const G=412/* Punkte je s², 42 Punkte sind ein Meter */,VOLL=3,NAEHE=95,TEMPO=72,VOR=.12,NACH=.3,GROSS=60;
const kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},arten=new Map(),JB={};
const BEINE=['lt','rt','lsh','rsh','lf','rf'],heil=(g,L)=>L.every(k=>{const p=g.body[k];return !(p&&(p.missing||p.fracture))});
// FS54 (NATUERLICH_FAHRPLAN.md): Nacharbeit Jubel, aus mit ?fs54=0: hinter dem Liegenden vorbei (umweg), mit Gewicht vom Knie hoch (q.auf), der Anfänger sitzt nach dem Salto nicht still (springen.js), kurzer Jubel ohne Rest im Treffer (kurz.js)
{let q=location.search;try{q+='&'+window.parent.location.search.slice(1)}catch(e){}JB.fs54=!/[?&]fs54=0/.test(q)}
const wuerfel=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};

// ══════ Springen mit Schwerkraft ══════
const sprung=h=>{const v=Math.sqrt(2*G*h);return{v,T:2*v/G}},flug=(h,t)=>{const q=sprung(h);return t<=0||t>=q.T?0:q.v*t-G*t*t/2};
const feder=(v0,t)=>t<0?0:v0/13*Math.exp(-5.2*t)*Math.sin(13*t);
// Folge von Sprüngen: ab = erster Abstoß, C = Bodenzeit dazwischen. lage(v) → {t Körper tiefer, hoch, i Sprung, u Anteil des Flugs 0 bis 1 oder −1 am Boden, seit letzter Landung}. Am Boden drückt ihn genau das Tempo in die Knie, mit dem er kam, und genauso schnell stößt er wieder ab
function huepf(H,ab=.42,C=.34){const L=[];let t=ab;for(const h of H){const q=sprung(h);L.push({h,v:q.v,T:q.T,ab:t,auf:t+q.T});t+=q.T+C}const ende=L[L.length-1].auf,tief=10,run=.16;
 return{L,ende,lage(v){const e=L[0];if(v<e.ab-run)return{t:tief*sanft(v/(e.ab-run)),hoch:0,i:-1,u:-1,seit:9};
  if(v<e.ab){const u=(v-e.ab+run)/run,m=-e.v*run;return{t:tief*(2*u*u*u-3*u*u+1)+m*(u*u*u-u*u),hoch:0,i:-1,u:-1,seit:9}}
  for(let i=0;i<L.length;i++){const q=L[i];if(v<q.auf){const h=flug(q.h,v-q.ab);return{t:-h,hoch:h,i,u:(v-q.ab)/q.T,seit:9}}const n=L[i+1];if(n&&v<n.ab){const u=(v-q.auf)/C;return{t:C*((u*u*u-2*u*u+u)*q.v-(u*u*u-u*u)*n.v),hoch:0,i,u:-1,seit:v-q.auf}}}
  const q=L[L.length-1];return{t:feder(q.v,v-q.auf),hoch:0,i:L.length-1,u:-1,seit:v-q.auf}},staub:L.map(q=>[q.auf,q.h/20])}}

// ══════ Hände und Waffe ══════
const rolle=(a,w,arm)=>{const waffe=w.id!=='fist',schild=!w.twoHand&&!!M.usableShield?.(a),T=N.kern.spitze(w),links=w.hand==='l';let hand=!waffe||schild?(links&&waffe?'fern':'nah'):links?'nah':'fern';/* mit Schild zeigt und droht die Waffenhand, sonst die leere */if(hand==='nah'&&!arm.r)hand='fern';else if(hand==='fern'&&!arm.l)hand='nah';const inWaffe=waffe&&(links?'fern':'nah')===hand;return{waffe,schild,daumen:waffe&&!links&&arm.r/* der Daumen an der Waffenhand */,lang:T>54,T,links,hand,frei:!inWaffe,bogen:['bow','crossbow'].includes(w.id)}};
// zeig = zeigende Hand, rest = die andere, beide [x, y]. Greift die hintere vor den Körper, kommt ihre Schulter mit
function rollen(z,zeig,rest,P,vorn=true){const nah=z.J.hand==='nah';P.m=nah?zeig:rest;P.o=nah?rest:zeig;if(!nah&&vorn){P.vorn=true;P.s=(P.s||0)+6}return P}
// Waffe hängen lassen: die Spitze bleibt über dem Sand, lange Waffen stehen aufrecht
const haengt=(z,h=33)=>{const J=z.J;return J.lang||J.bogen?{h:[17,-43],w:-1.42}:{h:[15,-h],w:Math.asin(kl((h-9)/Math.max(20,J.T),.05,.95))}};
// Geschultert: neben dem Liegenden, damit die Klinge nicht auf ihm liegt und die zeigende Hand frei zu sehen ist
const schulter=z=>z.J.bogen?{h:[-5,-31],w:-1.2}:{h:[-1,-41],w:-2.25};

// ══════ Stehen und atmen, davor der Weg zum Liegenden ══════
function stand(z){const P=N.kern.federn(z.uhr*.8,z.wurf(3)*6,{takt:.55,stark:.55}),g=Z.b.actors.some(x=>liegt(x)&&Math.abs(x.y-z.a.y)<60&&Math.abs(x.x-z.a.x)<130)/* liegt einer in der Nähe, zeigt die Klinge nicht nach unten */,q=!g?haengt(z):z.J.frei&&!z.J.links?schulter(z):{h:[16,-44],w:-1.2};P.t-=.6;P.l=1+(P.l-3)*.6;P.r=[8,0,0];P.f=[-8,0,.03];if(z.J.waffe&&!z.J.links){P.m=q.h;P.w=q.w}else{P.m=[15,-34];if(z.J.waffe){P.o=q.h;P.w=q.w}}if(!z.J.links||!z.J.waffe)P.o=z.J.schild?[6,-41]:[-13,-34];return P}
function gang(z,S){const P=stand(z),L=19,w=S.lauf*(1/S.gross),p=w/(2*L),rueck=S.richtung<0?-1:1,fuss=q=>{q-=Math.floor(q);if(q<.5)return[(L/2-q*2*L)*rueck,0,.0];const u=(q-.5)*2;return[(-L/2+L*sanft(u))*rueck,-5.2*Math.sin(Math.PI*u),.35*(1-u)]},r=fuss(p),f=fuss(p+.5),k=S.gehK;P.r=[8+(r[0]-3-5)*k,r[1]*k,r[2]*k];P.f=[-8+(f[0]+3+5)*k,f[1]*k,f[2]*k];P.t+=(1.6-2.2*Math.abs(Math.sin(p*2*Math.PI)))*k;P.x+=1.6*k*Math.sin(p*2*Math.PI);P.n+=.04*k*Math.sin(p*2*Math.PI);if(!z.J.schild)P.o=[-13+7*k*Math.sin(p*2*Math.PI),-35];return P}

// ══════ Wer jubelt, und wie? ══════
let Z=null;/* {b, uhr, key, S: Map Kämpfer → Auftritt, zuletzt: Map Kämpfer → Name, ort: Map Kämpfer → wo er danach stehen bleibt, weiter, staub} */
const mensch=a=>!a.fs43/* Ringrichter, Betreuer */&&a.g&&a.g.body&&a.g.appearance&&!a.lion&&!a.rex&&!a.hahn&&!a.dog&&!a.D,liegt=a=>!!(a.down||a.g&&a.g.dead),box=b=>!!b.actors[0].riemen;
const jubler=b=>b.actors.filter(a=>a.state==='celebrate'&&mensch(a)&&!liegt(a)&&!a.netTimer);
// Auftritt: 'vor' = vor dem ersten Urteil, 'ende' = danach ist der Kampf aus, null = jetzt wird nicht getanzt
function auftritt(b){if(box(b))return'ende';const f=b.finale;if(!f||b.result||b.cinematic)return Z.key==='ende'&&f?'ende':null;const j=f.judgments[f.index];return !j?'ende':f.stage==='cheer'&&!f.index?'vor':null}
// Welche Strecke am Boden belegt ein Liegender?
function strecke(g){let x0=1e9,x1=-1e9;for(const k of['head','chest','belly','lf','rf','lsh','rsh']){let p=null;try{p=N.kern.stelle(g,k)}catch(e){}if(p&&isFinite(p.x)&&Math.abs(p.x-g.x)<130){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x)}}if(x1<x0){x0=g.x-45;x1=g.x+45}return[x0-5,x1+5]}
const gross=a=>(a.g.height||180)/180*1.14*(a.renderScale||1);
const grenzen=b=>box(b)?[1040-150,1040+150]:[46,(b.width||1040)-46];
// Platz neben dem Liegenden g, so nah wie möglich am eigenen: [x, y, Blick] oder null
function daneben(b,a,g,besetzt,q){const[x0,x1]=strecke(g),ab=(q&&q.ab||25)*gross(a),weit=q&&q.kopf?200:NAEHE,kx=q&&q.kopf?N.kern.stelle(g,'head'):null,[l,r]=grenzen(b),y=kl(a.y,g.y+(kx?2:-5),g.y+9),K=[[x0-ab,y,1],[x1+ab,y,-1]].filter(p=>(!kx||(p[2]>0)===(kx.x<(x0+x1)/2))/* JB4: nur am Kopf */&&p[0]>l&&p[0]<r&&Math.hypot(p[0]-a.x,p[1]-a.y)<=weit&&!besetzt.some(q=>Math.hypot(p[0]-q[0],(p[1]-q[1])*1.6)<46)&&!b.actors.some(q=>q!==a&&q!==g&&(liegt(q)?(s=>p[0]>s[0]-10&&p[0]<s[1]+10&&Math.abs(q.y-p[1])<14)(strecke(q)):Math.hypot(p[0]-q.x,(p[1]-q.y)*1.6)<34)));K.sort((p,q)=>Math.abs(p[0]-a.x)-Math.abs(q[0]-a.x));return K[0]||null}
// FS54: Weg zum Kopf hinter dem Liegenden herum, damit man ihn die ganze Zeit sieht: ab, neben ihm nach hinten, hinten vorbei, wieder heran. [Punkte, Länge] oder null (hinten sind die Seile, oder da steht jemand; dann wie bisher vorn)
const HINTEN=27;
function umweg(b,a,g,ort,v0){const[x0,x1]=strecke(g),X=a.x+v0[0],Y=a.y+v0[1],d=Math.sign(ort[0]-X),nah=d>0?x0:x1,y=Math.min(g.y-HINTEN,ort[1]);if(y<(box(b)?714:40)||b.actors.some(q=>q!==a&&q!==g&&q.g&&Math.abs(q.y-y)<(liegt(q)?12:15)&&(liegt(q)?(s=>s[1]>Math.min(X,ort[0])&&s[0]<Math.max(X,ort[0]))(strecke(q)):q.x>Math.min(X,ort[0])-20&&q.x<Math.max(X,ort[0])+20)))return null;
 const ein=d*(nah-d*8-X)>0?nah-d*8:X/* steht er schon über ihm, geht er gerade nach hinten */,P=[[X,Y],[ein,y],[ort[0]-d*6,y],[ort[0],ort[1]]],L=[0],W=[[0,0]];
 // Ecken rund: zwischen den Punkten weich weiter (Bezier durch die Seitenmitten)
 const m=(p,q)=>[(p[0]+q[0])/2,(p[1]+q[1])/2],B=[[P[0],P[0],P[1],m(P[1],P[2])],[m(P[1],P[2]),P[2],P[2],P[3]]];for(const[p,q,r,s]of B)for(let i=1;i<=24;i++){const u=i/24,w=1-u,k=[w*w*w,3*w*w*u,3*w*u*u,u*u*u],z=[0,1].map(j=>k[0]*p[j]+k[1]*q[j]+k[2]*r[j]+k[3]*s[j]-(j?Y:X)),l=W[W.length-1];L.push(L[L.length-1]+Math.hypot(z[0]-l[0],z[1]-l[1]));W.push(z)}
 return{L,W,lang:L[L.length-1]}}
const aufWeg=(R,e)=>{const s=R.lang*kl(e,0,1);let i=1;while(i<R.L.length-1&&R.L[i]<s)i++;const u=(s-R.L[i-1])/Math.max(1e-6,R.L[i]-R.L[i-1]);return[0,1].map(j=>R.W[i-1][j]+(R.W[i][j]-R.W[i-1][j])*u)};
// Freier Platz für alles andere: steht er in einem Liegenden, tritt er heraus
function freier(b,a){let x=a.x,y=a.y;const w=17*gross(a),[l,r]=grenzen(b);for(const g of b.actors){if(g===a||!liegt(g)||!g.g||g.g.bisected||Math.abs(g.y-y)>15)continue;const[x0,x1]=strecke(g);if(x<x0-w||x>x1+w)continue;const v=g.y+17-y,li=x0-w-x,re=x1+w-x;if(v<=Math.min(Math.abs(li),re)){const h=g.y-22;/* FS54: lieber hinter ihn als vor ihn, dann bleibt er zu sehen */y=JB.fs54&&h>=(box(b)?716:46)&&!b.actors.some(q=>q!==a&&q!==g&&q.g&&Math.abs(q.y-h)<15&&Math.abs(q.x-x)<(liegt(q)?60:34))?h:y+v}else x=kl(Math.abs(li)<re?x+li:x+re,l,r)}return[x,y,Math.cos(a.a||0)>=0?1:-1]}
function waehle(b,a,nr,schon,besetzt){const leute=b.actors.filter(g=>g.team!==a.team&&g.g&&liegt(g)&&!g.g.bisected&&mensch(g)).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y)),beine=heil(a.g,BEINE),arme=heil(a.g,['rs','rua','rfa','rh'])||heil(a.g,['ls','lua','lfa','lh']);if(!arme)return null;
 const wunsch=JB.wunsch&&arten.has(JB.wunsch)&&!nr?JB.wunsch:null,L=JB.wahl?JB.wahl.reihe(b,a,schon)/* JB7 */:[...arten.values()].map(q=>[q,wuerfel(b.id+'|'+a.id+'|'+Z.key+'|'+q.id)]).sort((p,q)=>p[1]-q[1]).map(p=>p[0]);if(wunsch)L.unshift(arten.get(wunsch));
 // Einen Toten verspottet nur, wer böse ist (Regel 6, wahl.js), ohne JB7 keiner von selbst
 const toteAuch=!!JB.wahl&&JB.wahl.boese(a);
 for(const streng of[true,false])for(const q of L){const w=q.id===wunsch;if(q.passt&&!q.passt(a,b)||!w&&q.fuer&&JB.fuer5&&!JB.fuer5(q,a))continue;/* JB5 */if(q.beine&&!beine||streng&&!w&&(schon.has(q.id)||Z.zuletzt.get(a)===q.id||JB.wahl&&JB.wahl.gerade(a,q.id)))continue;if(!q.boden)return{q,ort:freier(b,a),g:null};for(const g of leute.slice(0,3)){if(g.g.dead&&!w&&!toteAuch)continue;const ort=daneben(b,a,g,besetzt,q);if(ort)return{q,ort,g}}}
 return null}
function plane(b){Z.S=new Map();Z.weiter=false;if(!Z.key||!arten.size||b.actors.length>GROSS)return;const L=jubler(b),tief=b.actors.filter(liegt),nah=a=>tief.reduce((m,g)=>Math.min(m,Math.hypot(g.x-a.x,g.y-a.y)),1e9),schon=new Set(),orte=[];L.sort((p,q)=>nah(p)-nah(q)||(String(p.id)<String(q.id)?-1:1));
 for(const a of L.slice(0,N.regie?Math.min(VOLL,N.regie.jubler(b,L)):VOLL)/* FS40 */){const w=waehle(b,a,Z.S.size,schon,orte);if(!w)continue;schon.add(w.q.id);orte.push(w.ort);Z.zuletzt.set(a,w.q.id);if(JB.wahl)JB.wahl.merke(a,w.q.id,Z.S.size===0);const B=N.kern.von(a),v0=B?[B.vx||0,B.vy||0]:[0,0],dx=w.ort[0]-a.x-v0[0],dy=w.ort[1]-a.y-v0[1],um=!!w.q.kopf&&dx*w.ort[2]<0&&Math.hypot(dx,dy)>30/* JB4: um den Liegenden herum */,R=um&&JB.fs54?umweg(b,a,w.g,w.ort,v0):null/* FS54 */,d=R?R.lang:Math.hypot(dx,dy);
  Z.S.set(a,{q:w.q,g:w.g,ab:Z.uhr,v0,dx,dy,d,R,weg:d>2?Math.max(.3,d/(um?TEMPO*1.35:TEMPO)+.12):0,blick:w.ort[2],um,richtung:um?1:dx*w.ort[2],gross:gross(a),lauf:0,gehK:0,staub:0})}}
const steigt=a=>{const O=Z.auf.get(a);return O&&Z.uhr-O.ab<O.A.T?O:null};/* FS54: drückt sich gerade vom Knie hoch */
const seit=S=>Z.uhr-S.ab-VOR-S.weg;
const gilt=a=>Z&&Z.b===M.s.battle&&Z.S.get(a)||null;

// ══════ Anschlüsse ══════
// Läuft im Kampf schon der Jubel (oder gleich)? Dann malen Kern und Ebenen alle Leute, auch wenn sonst nur die Fäuste eingeschaltet sind. b.endAt = der letzte Gegner ist gefallen, so beginnt der Jubel aus der letzten Kampfhaltung
JB.laeuft=a=>{const b=M.s.battle;if(a&&JB.kurz&&JB.kurz.malt(a))return true;/* JB6: nur dieser eine */return !!b&&arten.size>0&&!!(b.finale||b.endAt!=null&&b.time-b.endAt>.75/* der letzte Treffer bleibt, wie er ist */||box(b))&&b.actors.length<=GROSS};
JB.haelt=()=>{if(!Z||Z.b!==M.s.battle||Z.weiter||!Z.key)return false;if(N.regie&&N.regie.haelt())return true;/* FS40 */for(const S of Z.S.values())if(seit(S)<S.q.dauer+NACH)return true;return false};
// Die Rechnung wartet kurz vor dem Schluss (sim.js: 2,1 s ohne, 2,2 s vor einem Urteil)
JB.wartet=()=>{const b=M.s.battle,f=b&&b.finale;if(!f||b.result||JB.halten===false||!JB.haelt())return false;const j=f.judgments[f.index];return j?f.stage==='cheer'&&!f.index&&f.elapsed>=2.15&&f.elapsed<2.19:f.elapsed>2.05&&f.elapsed<2.1};
let meins=null;function huelle(){if(M.fixedStep===meins)return;const innen=M.fixedStep;meins=M.fixedStep=function(){if(JB.wartet())return;return innen.apply(this,arguments)};if(innen.at3)meins.at3=innen.at3}
JB.takt=dt=>{const b=M.s.battle;if(!b){Z=null;return}if(!b.finale&&!box(b)){if(Z&&Z.b!==b)Z=null;return}if(!Z||Z.b!==b)Z={b,uhr:0,key:undefined,S:new Map(),zuletzt:new Map(),ort:new Map(),auf:new Map(),weiter:false,staub:[]};if(b.finale)huelle();
 const kino=M.injuryShots?.frozen||b.paused?0:(M.kinoCam?.slow||1)*(box(b)?M.s.options.speed||1:1);Z.uhr+=kl(dt||0,0,.1)*kino;
 const key=jubler(b).length?auftritt(b):null;if(key!==Z.key){for(const[a,S]of Z.S){if(JB.fs54&&S.q.auf&&!liegt(a)){/* FS54: er kniet noch */const v=seit(S),A=S.q.auf;if(v>A.ab&&v<A.von+A.T)Z.auf.set(a,{A,ab:Z.uhr-Math.max(0,v-A.von)})}const q=JB.versatz(a);Z.ort.set(a,{x:q[0],y:q[1],blick:S.blick})}Z.key=key;plane(b)}
 for(const[a,S]of Z.S){const u=Z.uhr-S.ab-VOR;if(S.weg){const v=kl(u/S.weg,0,1),e=v*v*(3-2*v)*.55+v*.45;S.lauf=S.d*e*(S.richtung<0?-1:1);S.gehK=sanft(u/.12)*(1-sanft((u-S.weg+.16)/.2))}
  const L=S.q.staub;if(L){const D=typeof L==='function'?L(S):L,v=seit(S);while(S.staub<D.length&&v>=D[S.staub][0]){const q=N.kern.von(a);if(M.s.options.shake!==false&&v<S.q.dauer)for(let i=0;i<9;i++){const r=wuerfel(a.id+'s'+S.staub+'|'+i),r2=wuerfel(a.id+'t'+S.staub+'|'+i),s=i%2?1:-1;Z.staub.push({x:a.x+(q&&q.vx||0)+s*(5+r*9)*S.gross,y:a.y+(q&&q.vy||0)+1+r2*5,vx:s*(16+r*34)*D[S.staub][1],vy:-(8+r2*20)*D[S.staub][1],g:1.6+r*2.2,t:0,T:.45+r2*.35})}S.staub++}}}
 for(const p of Z.staub){const d=kl(dt||0,0,.05)*kino;p.t+=d;p.x+=p.vx*d;p.y+=p.vy*d;p.vx*=Math.exp(-4*d);p.vy=p.vy*Math.exp(-4*d)+22*d}Z.staub=Z.staub.filter(p=>p.t<p.T)};
// Nach dem Jubel bleibt er stehen, wo er steht, bis die Rechnung etwas anderes mit ihm vorhat (Urteil vollstrecken)
const rest=a=>Z&&Z.b===M.s.battle&&a.state==='celebrate'&&!liegt(a)&&Z.ort.get(a)||null;
JB.wende=a=>{const S=gilt(a),r=S?null:rest(a);if(!S&&!r)return 0;const v=S?seit(S):-1,geht=v<0,b=S&&S.um&&geht?Math.sign(S.dx):(S||r).blick*(geht||!S.q.blick||v>S.q.dauer?1:S.q.blick(v)),soll=b>0?.16:Math.PI-.16;return Math.atan2(Math.sin(soll-(a.a||0)),Math.cos(soll-(a.a||0)))||1e-9};
JB.versatz=a=>{const S=gilt(a);if(!S){const r=rest(a);return r?[r.x,r.y]:null}const u=Z.uhr-S.ab-VOR,v=S.weg?kl(u/S.weg,0,1):1,e=S.weg?v*v*(3-2*v)*.55+v*.45:1;if(S.R){const p=aufWeg(S.R,e);return[S.v0[0]+p[0],S.v0[1]+p[1]]}/* FS54 */return[S.v0[0]+S.dx*e,S.v0[1]+S.dy*e+(S.um?22*Math.sin(Math.PI*e):0)]};
JB.miene=a=>{const S=gilt(a);if(!S){return Z&&Z.b===M.s.battle&&!Z.key&&a.state==='celebrate'?'focused':null}const v=seit(S);return v<0||v>S.q.dauer+.6?'happy':S.q.miene?S.q.miene(v,S.q.dauer):'laugh'};
JB.schatten=a=>{const k6=JB.kurz&&JB.kurz.von(a);if(k6)return k6.q.hoch?1/(1+.035*Math.max(0,k6.q.hoch(k6.v))):1;/* JB6 */const S=gilt(a);if(!S||!S.q.hoch)return 1;const v=seit(S),h=v<0||v>S.q.dauer?0:S.q.hoch(v);return 1/(1+.035*Math.max(0,h))};
// Finger: R = rect aus arena.js, e Ellbogen, h Hand. Gleich nach der Hand gerufen, also auf derselben Ebene
JB.hand=(a,side,R,e,h,haut,fern)=>{const k6=JB.kurz&&JB.kurz.von(a)/* JB6 */,S=k6||gilt(a);if(!S||!S.q.finger)return;const v=k6?0:seit(S);if(v<0||v>S.q.dauer)return;const f=S.q.finger(k6?k6.v/k6.dauer:v);const H=S.J&&S.J.daumen&&f==='daumen'?'nah':S.J&&S.J.hand;if(!f||!H||!S.J.frei&&f!=='daumen'||(H==='nah'?'r':'l')!==side)return;const dx=h.x-e.x,dy=h.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
 if(f==='zeig'){const n=7;for(let i=0;i<n;i++)R(h.x+ux*(3+i*.9)-1.7,h.y+uy*(3+i*.9)-1.7,3.4,3.4,'#22150c');for(let i=0;i<n;i++)R(h.x+ux*(2.6+i*.9)-1,h.y+uy*(2.6+i*.9)-1,2,2,haut)}
 else if(f==='offen'){/* JB4: offene Hand, vier Finger */const qx=-uy,qy=ux;for(const[b,c]of[[3.4,'#22150c'],[2,haut]])for(let j=0;j<4;j++)for(let i=0;i<5;i++){const s=(j-1.5)*(1.5+i*.28);R(h.x+ux*(2.4+i)+qx*s-b/2,h.y+uy*(2.4+i)+qy*s-b/2,b,b,c)}}
 else{/* Daumen nach oben am Hals entlang */R(h.x-2.6,h.y-8.4,4,6,'#22150c');R(h.x-1.7,h.y-7.6,2.2,5.4,haut)}};
N.kern.zug('jubel',{rang:90,weich:.28,platz:false,ziel:false,ausdruck:false,lauf:true,beine:true,trotz:['celebrate','finisher','riseHold','postKickPose','shieldBashTimer','sandKick'],
 gilt(z){if(z.a.state!=='celebrate'||!Z||Z.b!==M.s.battle)return false;const S=Z.S.get(z.a);if(S){const v=seit(S);return S.q.id+(v<0?'|kommt':v>S.q.dauer?'|steht':'')}/* andere Kennung: weicher Übergang */const O=steigt(z.a);if(O)return'auf';/* FS54 */return Z.key?(JB.einfach&&arten.size&&Z.b.actors.length<=GROSS?JB.einfach.gilt(z):false)/* JB7 */:Z.b.actors.length<=GROSS&&arten.size?'ruhig':false},
 haltung(z){const P=haltung(z);if(P&&z.J.bogen&&P.w!==undefined)P.w=(P.w+1.5)*.5;/* ein Bogen wird aufrecht gehalten, wo eine Klinge nach oben zeigt */return P}});
function haltung(z){const S=Z.S.get(z.a);z.J=rolle(z.a,z.w,z.arm);z.uhr=Z.uhr;const O=!S&&steigt(z.a);if(O)return O.A.haltung(z,Z.uhr-O.ab);/* FS54 */if(!S)return Z.key&&JB.einfach?JB.einfach.haltung(z):stand(z);S.J=z.J;z.g=S.g;z.v=seit(S);z.dauer=S.q.dauer;if(z.v<0)return S.weg?gang(z,S):stand(z);return(z.v>S.q.dauer?S.q.ruhe||stand:S.q.haltung)(z)}
{const p0=M.presentationStep;M.presentationStep=function(dt){try{JB.takt(dt)}catch(e){console.error('JB1 abgeschaltet:',e);arten.clear();Z=null}return p0&&p0.apply(this,arguments)};if(p0&&p0.at3)M.presentationStep.at3=p0.at3}
// Sand, der bei harten Landungen aufwirbelt, unter den Figuren
{const u0=M.battleUnderlay;M.battleUnderlay=function(c){const r=u0&&u0.apply(this,arguments);if(Z&&Z.b===M.s.battle&&Z.staub.length){c.save();for(const p of Z.staub){const k=1-p.t/p.T;c.globalAlpha=.75*k;c.fillStyle='#d8bd8c';const g=p.g*(1+p.t*2.2);c.fillRect(p.x-g/2,p.y-g/2,g,g*.7)}c.restore()}return r}}
// Wer jubelt, wird in jedem Bild frisch gemalt, nicht 15-mal je Sekunde aus dem Zwischenspeicher
if(M.fallFx&&M.fallFx.busy){const b0=M.fallFx.busy;M.fallFx.busy=function(a){return !!gilt(a)||b0.apply(this,arguments)}}
document.addEventListener('pointerdown',e=>{if(JB.haelt()&&!(e.target.closest&&e.target.closest('button,a,input,select')))Z.weiter=true},true);
Object.assign(JB,{G,rolle/* JB6 */,melde(id,q){arten.set(id,Object.assign({},q,{id}))},arten,gross,sprung,flug,feder,huepf,umweg,aufWeg,rollen,haengt,schulter,stand,sanft,stand0:()=>Z,von:gilt,seit,wunsch:null,halten:true,neu(){Z=null}});
{let q=location.search;try{q+='&'+window.parent.location.search.slice(1)}catch(e){}const w=/[?&]jbart=([a-z]+)/.exec(q);if(w)JB.wunsch=w[1]}
N.jubel=JB;
})();
