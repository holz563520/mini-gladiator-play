// WAS DIE DATEI TUT: JB7 (JUBEL_FAHRPLAN.md): Wer jubelt wie (M.natur.jubel.wahl), dazu die Kamera am Kampfende und der einfache Jubel der übrigen Sieger. Nur Bild, nur im Kampffenster von AT3, Arena und Boxring. Eingeschaltet, aus mit ?jb7=0 (dann losen alle ohne Ansehen der Person wie in JB1), ?jb=0, ?jb1=0 oder ?fs=0.
//
// Zwei Lieblingsjubel je Gladiator, fest aus seiner Kennung (nichts im Spielstand): einer geht immer, der andere ist von anderer Art, oft gegen den Liegenden. Veteranen (ab Stufe 8) haben als zweiten Nicken oder Gruß. In LIEB von 100 Fällen kommt einer davon.
// Sonst entscheidet das Gewicht: Art (GRUPPE) × Könnerstufe × Selbstsicherheit × Verletzung × knapper oder leichter Sieg × Wesen × Waffe. Jede Gruppe zählt gleich viel, egal wie viele Jubel sie hat.
// Nie zweimal dasselbe hintereinander: weder derselbe Mann, noch der nächste Sieger, den man sieht, auch über Kämpfe hinweg (nur im Speicher dieses Browser-Reiters, sessionStorage, nicht im Spielstand). Mehrere Sieger: jeder etwas anderes, möglichst auch aus einer anderen Gruppe.
// Einen Toten verspottet nur, wer böse ist (boese). Ein Verletzter bleibt leise, nach einem knappen Sieg wird aufgeatmet, nach einem leichten gespottet.
//
// lage(a, b)      {stufe, mut, wund, knapp, leicht, trauer, boese, waffe, schild, bogen, bein, ring}: alles, wonach gewählt wird
// gewicht(id, L)  wie oft, 0 = nie · lieblinge(a, stufe) → [id, id] · reihe(b, a, schon) → alle Jubel, der erste ist dran (kern.js prüft Platz, Beine und Liegende) · merke(a, id) · gerade(a, id)
// einfach.*       ab dem vierten Sieger: Gesten aus kurz.js im Wechsel mit ruhigem Stehen, nebeneinander nie dieselbe
// Kamera: Am Kampfende zeigt 1.0 das ganze Feld, dort ist ein Jubelnder kaum zu sehen. Solange gejubelt wird, bleibt sie nah bei den Jubelnden und ihrem Liegenden; vor dem Urteil fährt sie wieder zurück. Wer das ganze Feld eingestellt oder selbst gezoomt hat, behält seine Ansicht.
// Alle Zahlen sind Vorschläge. Eigener Darstellungszufall, kein Kampfzufall, nichts steht am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur,J=N&&N.jubel;if(!J||J.wahl)return;const K=N.kern,LIEB=.58,GEDAECHTNIS=60;
const kl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,u)=>a+(b-a)*u,sanft=J.sanft;
const wuerfel=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};
const heil=(g,L)=>L.every(k=>{const p=g.body[k];return !(p&&(p.missing||p.fracture))}),BEINE=['lt','rt','lsh','rsh','lf','rf'],ARMR=['rs','rua','rfa','rh'],ARML=['ls','lua','lfa','lh'];

// ══════ Gruppen ══════
const GRUPPE={};for(const[k,s]of Object.entries({sprung:'sprung hopser hampel graetsche fersen dreher rad salto rutsch seile',tanz:'tanz huefte stampf kasa ente gleit partnerin schulter kreis esel',spott:'spott lach affen sand gaehn ohr wink hand staub schlaf',droh:'droh fuss nase klinge',wild:'knien trommel anfeuern',stolz:'muskel kuss beuge wurf runde riemen seil',leise:'schweiss unglaub stuetz nick gruss wund'}))for(const id of s.split(' '))GRUPPE[id]=k;
const gruppe=id=>GRUPPE[id]||'stolz',anzahl={};for(const id in GRUPPE)anzahl[GRUPPE[id]]=(anzahl[GRUPPE[id]]||0)+1;
//                Anfänger  geübt  Veteran
const STUFE={sprung:[1.6,1.1,.16],tanz:[1.5,1.1,.12],spott:[1,1.15,.3],droh:[.6,1,.8],wild:[.7,.6,.15],stolz:[.9,1.25,.55],leise:[.45,.35,3.4]};
const nachStufe=(k,l)=>{const q=STUFE[k];return l<=2?q[0]:l<5?mix(q[0],q[1],(l-2)/3):l<=6?q[1]:l<8?mix(q[1],q[2],(l-6)/2.4):q[2]};
// Wesen (g.traits, Schlüssel aus data.js)
const WESEN={Aggressiv:{droh:1.8,spott:1.3,tanz:.6},'Blutrünstig':{droh:2.2,spott:1.7,tanz:.5,leise:.6},Berserker:{wild:2,sprung:1.3,leise:.6},Mutig:{stolz:1.4,droh:1.2},Feige:{droh:.4,leise:1.6,wild:1.3},Diszipliniert:{leise:1.8,tanz:.5,spott:.6},Gelassen:{leise:1.9,wild:.5,droh:.6},Loyal:{spott:.5,droh:.6},Teamspieler:{spott:.6,stolz:.8,wild:1.3},Egoistisch:{stolz:2,spott:1.3},Taktiker:{leise:1.4,sprung:.7}};
const hat=(g,w)=>Array.isArray(g.traits)&&g.traits.includes(w),gesund=g=>{try{return kl(M.health(g),0,100)}catch(e){return 100}};
const boese=(g,l)=>hat(g,'Blutrünstig')||l<8&&(hat(g,'Aggressiv')||hat(g,'Berserker')||hat(g,'Egoistisch'))&&!hat(g,'Loyal')&&!hat(g,'Gelassen')&&!hat(g,'Diszipliniert');
const ring=b=>!!b.actors[0].riemen;
function lage(a,b){const g=a.g,R=ring(b),w=M.weapon(a);let stufe=5,mut=50,h=gesund(g),blut=g.blood??100,knapp=0,leicht=0;try{if(J.stufe)stufe=J.stufe;else if(N.koennen)stufe=N.koennen.eigen(a)}catch(e){}try{if(N.mut)mut=N.mut.von(a)}catch(e){}
 if(R){/* im Ring sagt die Engine, wie viel Kraft jedem blieb (Boxer kämpfen mit Kopien, ihr Körper zeigt es nicht) */const X=window.AT3BOXKAMPF&&AT3BOXKAMPF.stand(),T=X&&X.T,z=T&&T.z[T.n-1],i=b.actors.indexOf(a);if(z){const ich=z[i*3],er=z[(1-i)*3];knapp=ich<.35||T.ko==null&&Math.abs(ich-er)<.15?1:0;leicht=!knapp&&ich>.7?1:0}}
 else{knapp=h<62||blut<70?1:0;leicht=!knapp&&h>86&&blut>92?1:0}
 const wir=b.actors.filter(x=>x!==a&&x.team===a.team&&x.g),bein=heil(g,BEINE)&&!(M.legImpairment&&(M.legImpairment(g,'l')>.3||M.legImpairment(g,'r')>.3));
 return{stufe,mut,knapp,leicht,wund:!heil(g,BEINE)||!heil(g,ARML)||!heil(g,ARMR)||blut<60||h<45,trauer:wir.some(x=>x.g.dead),boese:boese(g,stufe),waffe:w.id!=='fist',schild:!w.twoHand&&!!M.usableShield?.(a),bogen:['bow','crossbow'].includes(w.id),bein,ring:R,traits:g.traits||[]}}
function gewicht(id,L){const k=gruppe(id),l=L.stufe;let w=nachStufe(k,l)/(anzahl[k]||6);
 for(const t of L.traits)w*=WESEN[t]&&WESEN[t][k]||1;
 const s=sanft((L.mut-55)/30),x=sanft((45-L.mut)/30);w*=1+s*({stolz:.6,droh:.6,spott:.4,leise:-.3}[k]||0)+x*({leise:1.2,wild:.4,droh:-.6,spott:-.5,stolz:-.4}[k]||0);
 if(L.knapp)w*={leise:2.6,wild:1.6,stolz:.8,droh:.8,spott:.45,sprung:.55,tanz:.35}[k];if(L.leicht)w*={spott:1.6,tanz:1.3,stolz:1.2,leise:.6}[k]||1;if(L.wund)w*={leise:3.5,wild:.7,stolz:.5,droh:.6,spott:.5,sprung:.12,tanz:.08}[k];if(L.trauer)w*={leise:2.2,tanz:.3,sprung:.4,spott:.7,droh:1.3}[k]||1;
 // Einzelne
 if(id==='knien'&&L.knapp)w*=1.7;if(id==='gaehn'||id==='staub')w*=L.leicht?2:L.knapp?.15:1;if(id==='unglaub')w*=l<=3&&L.knapp?3:1;if(id==='schweiss'||id==='stuetz')w*=L.leicht?.3:1.3;if(id==='wund')w*=L.wund?3:0;if(id==='salto')w*=l>=6?1.8:.8;if(id==='seil'&&L.ring)w*=2.5;if(id==='riemen'&&L.ring)w*=1.6;
 // Was mit dieser Ausrüstung schlecht zu erkennen ist (Notizen zu JB1 bis JB5)
 if(L.bogen&&['droh','muskel','riemen','huefte','partnerin','nase','klinge','spott'].includes(id))w*=.12;if(L.waffe&&['staub','schlaf','unglaub'].includes(id))w*=.35;if(L.schild&&['kuss','muskel','lach'].includes(id))w*=.7;if(!L.waffe&&['partnerin','klinge'].includes(id))w*=.5;
 return Math.max(0,w)}

// ══════ Zwei Lieblinge ══════ erster ohne Bedingung, zweiter aus einer anderen Gruppe
const NIE=['wund','unglaub','seil','nick','gruss','schweiss','stuetz'];
const wer=a=>String(a.g&&a.g.id||a.id);
function lieblinge(a,stufe){const k=wer(a),L=[...J.arten.values()].filter(q=>!NIE.includes(q.id)),z=(q,n)=>Math.pow(wuerfel(k+'|lieb'+n+'|'+q.id),(anzahl[gruppe(q.id)]||6)/4),best=(L,n)=>L.reduce((b,q)=>!b||z(q,n)>z(b,n)?q:b,null),a1=best(L.filter(q=>!q.boden),1);if(!a1)return[];
 if(stufe>=8&&J.arten.has('nick')&&J.arten.has('gruss'))return[wuerfel(k+'|ruhig')<.5?'nick':'gruss',a1.id];const a2=best(L.filter(q=>gruppe(q.id)!==gruppe(a1.id)),2);return a2?[a1.id,a2.id]:[a1.id]}

// ══════ Was gab es zuletzt? ══════
const SCHL='at3-jubel-zuletzt';let ged=null;/* {l: zuletzt gesehen, m: [[Kennung, id] …]} */
function gedaechtnis(){if(ged)return ged;try{const q=JSON.parse(sessionStorage.getItem(SCHL)||'null');if(q&&Array.isArray(q.m))ged=q}catch(e){}return ged=ged||{l:null,m:[]}}
const gerade=(a,id)=>{const G=gedaechtnis(),k=wer(a),q=G.m.find(x=>x[0]===k);return!!q&&q[1]===id||G.l===id};
function merke(a,id,erster){const G=gedaechtnis(),k=wer(a);G.m=G.m.filter(x=>x[0]!==k);G.m.push([k,id]);if(G.m.length>GEDAECHTNIS)G.m.shift();if(erster)G.l=id;try{sessionStorage.setItem(SCHL,JSON.stringify(G))}catch(e){}}

// ══════ Reihenfolge für einen Mann ══════
function reihe(b,a,schon){const L=lage(a,b),key=b.id+'|'+a.id+'|'+J.stand0().key,da=new Set([...schon].map(gruppe)),F=lieblinge(a,L.stufe),W=[];
 for(const q of J.arten.values()){let w=gewicht(q.id,L);if(!(w>0)||q.beine&&!L.bein)continue;if(da.has(gruppe(q.id)))w*=.12;W.push([q,-Math.log(Math.max(1e-9,wuerfel(key+'|'+q.id)))/w])}
 W.sort((p,q)=>p[1]-q[1]);const R=W.map(p=>p[0]);
 // Ein Schwerverletzter tut, was er noch kann, nicht was er am liebsten täte
 if(!L.wund&&wuerfel(key+'|lieb')<LIEB){const zuerst=F.length>1&&wuerfel(key+'|welcher')<(L.stufe>=8?.22:.5)?[F[1],F[0]]:F;for(const id of zuerst.slice().reverse()){const i=R.findIndex(q=>q.id===id);if(i>=0)R.unshift(R.splice(i,1)[0])}}
 return R}

// ══════ Einfacher Jubel ab dem vierten Sieger ══════ Gesten aus kurz.js, je Mann eigener Takt; die Reihe ist versetzt, darum macht der Nachbar etwas anderes
const EINF=['faust','waffe','schrei','brust','abwink','nick'],RUHIG=['brust','abwink','nick']/* FS40: zwei jubeln groß, die anderen bleiben ruhig */,platz=new WeakMap();
function gesten(z){const Q=J.kurz&&J.kurz.arten,j=z.J,von=Math.sin(z.a.a||0)<-.36;if(!Q)return[];return(N.regie?RUHIG:EINF).map(n=>Q.get(n)).filter(q=>q&&(!q.frei||j.frei)&&(!q.nah||j.hand==='nah')&&(!q.waffe||j.waffe&&(j.links?z.arm.l:z.arm.r))&&(!von||q.rueck))}
function takt4(z){const Z=J.stand0();let p=platz.get(z.a);if(!p||p.Z!==Z){const L=Z.b.actors.filter(x=>x.state==='celebrate'&&!Z.S.has(x));p={Z,nr:Math.max(0,L.indexOf(z.a)),C:1.7+.9*wuerfel(z.a.id+'|takt'),ab:1.3*wuerfel(z.a.id+'|ab')};platz.set(z.a,p)}
 const t=Z.uhr+p.ab,n=Math.floor(t/p.C),v=t-n*p.C-.35,G=gesten(z),q=v>=0&&v<.9&&G.length?G[(n+p.nr)%G.length]:null;return{q,v,n}}
const einfach={gilt(z){if(!z.arm.r&&!z.arm.l||J.stand0().b.actors.length>24/* Leistung: im großen Kampf bleibt es beim bisherigen */)return false;z.J=J.rolle(z.a,z.w,z.arm);const T=takt4(z);return T.q?'einfach|'+T.q.id+T.n:'einfach'},
 haltung(z){const T=takt4(z);if(!T.q)return J.stand(z);z.v=T.v;z.u=T.v/.9;z.geht=false;z.dauer=.9;let l=5;try{l=N.koennen?N.koennen.eigen(z.a):5}catch(e){}z.wild=kl(1.33-.065*l,.7,1.25);return T.q.haltung(z)}};

// ══════ Kamera ══════
let klein=false,C=null,frei=false,weg=null,letzt=null;/* letzter Ausschnitt der Kampfkamera */
const bereit=b=>{const Z=J.stand0();return !!b&&!!b.finale&&!b.result&&!b.mission&&!ring(b)&&!b.cinematic&&!!Z&&Z.b===b&&!!Z.key&&Z.S.size>0&&!M.injuryShots?.frozen};
// Oben liegt die Schlusstafel, unten der Knopf zum Überspringen (kampffenster-stil.css macht beide klein): Anteil der Bildhöhe, der frei bleiben soll, viermal je Sekunde gemessen
let RA={t:-1e9,o:0,u:0};
function rand(t){if(t-RA.t<250&&t>=RA.t)return RA;RA={t,o:0,u:0};const c=document.getElementById('arenaCanvas'),R=c&&c.getBoundingClientRect();if(!R||!(R.height>40))return RA;for(const id of['finaleBanner','verdictSkip']){const e=document.getElementById(id),q=e&&!e.hidden&&e.getBoundingClientRect();if(!q||!q.height)continue;if((q.top+q.bottom)/2<(R.top+R.bottom)/2)RA.o=Math.max(RA.o,(q.bottom-R.top)/R.height);else RA.u=Math.max(RA.u,(R.bottom-q.top)/R.height)}RA.o=kl(RA.o,0,.24);RA.u=kl(RA.u,0,.24);return RA}
// Ausschnitt um alle, die ganz jubeln, und ihre Liegenden; wer zu weit weg ist, bleibt draußen
function ausschnitt(b,w,h){const Z=J.stand0();let R=null;for(const[a,S]of Z.S){const v=J.versatz(a)||[0,0],m=S.gross,x=a.x+v[0],y=a.y+v[1];const oben=(S.J&&S.J.lang?112:98)+(S.q.hoch||S.q.extra&&S.q.extra.hoch?16:0),g=S.g||b.actors.reduce((n,k)=>k!==a&&(k.down||k.g&&k.g.dead)&&Math.hypot(k.x-x,k.y-y)<(n?Math.hypot(n.x-x,n.y-y):115)?k:n,null);let q=[x-44*m,y-oben*m,x+44*m,y+16];if(g){for(const k of['head','chest','belly']){let p=null;try{p=K.stelle(g,k)}catch(e){}if(p&&isFinite(p.x)&&Math.abs(p.x-x)<170)q=[Math.min(q[0],p.x-14),q[1],Math.max(q[2],p.x+14),Math.max(q[3],p.y+14)]}}
  if(!R){R=q;continue}const n=[Math.min(R[0],q[0]),Math.min(R[1],q[1]),Math.max(R[2],q[2]),Math.max(R[3],q[3])];if(n[2]-n[0]<460&&n[3]-n[1]<330)R=n}
 const F=rand(performance.now()),s=Math.min(w/Math.max(190,R[2]-R[0]+24),h*(1-F.o-F.u)/Math.max(124,R[3]-R[1]+8));return{x:(R[0]+R[2])/2,y:(R[1]+R[3])/2-h*(F.o-F.u)/2/s,s}}
function kamera(b,w,h,W,H,zoom){if(!bereit(b)||zoom>1||!frei){C=null;/* Im ersten Augenblick steht noch nicht fest, wer jubelt: nicht kurz aufs ganze Feld springen */const f=b&&b.finale;return f&&frei&&!(zoom>1)&&letzt&&letzt.b===b&&!b.result&&!b.cinematic&&!b.verdictCamera&&!f.index&&f.stage==='cheer'&&f.elapsed<.25&&!ring(b)?letzt.q:null}
 const Z=J.stand0(),basis=Math.min(w/W,h/H),A=M.arenaView,ganz={x:W/2,y:H/2-(M.arenaViewUp||0),s:basis};if(!C||C.b!==b){C={b,t:performance.now(),x:A?A.cx:ganz.x,y:A?A.cy:ganz.y,s:A&&A.width===w?A.scale:basis}}
 const t=performance.now(),d=kl((t-C.t)/1000,0,.1);C.t=t;
 /* Vor dem Urteil zurück aufs ganze Feld, von dort beginnt die Fahrt zum Verlierer (sim.js, verdictCamera) */let rest=-9;for(const S of Z.S.values())rest=Math.max(rest,S.q.dauer-J.seit(S));const aus=Z.key==='vor'&&(rest<.3||Z.weiter);
 if(aus){const z=C.z||(C.z={t,x:C.x,y:C.y,s:C.s}),u=sanft((t-z.t)/560);C.x=mix(z.x,ganz.x,u);C.y=mix(z.y,ganz.y,u);C.s=z.s*Math.pow(basis/z.s,u)}
 else{const q=ausschnitt(b,w,h),e=1-Math.exp(-3.4*d);C.x+=(q.x-C.x)*e;C.y+=(q.y-C.y)*e;C.s*=Math.pow(q.s/C.s,e)}
 const vw=w/C.s/2,vh=h/C.s/2,UP=M.arenaViewUp||0;return{zoom:C.s/basis,x:vw>=W/2?W/2:kl(C.x,vw,W-vw),y:vh>=H/2+UP?H/2-UP:kl(C.y,vh-UP,H-vh)}}
if(typeof M.battleCamera==='function'){const c0=M.battleCamera;M.battleCamera=function(b,w,h,W,H,zoom){let r=null;try{r=kamera(b,w,h,W,H,zoom)}catch(e){if(!weg){weg=e;console.error('JB7 Kamera abgeschaltet:',e)}}if(r&&!weg)return r;const q=c0.apply(this,arguments);/* Folgt die Kampfkamera den Kämpfern, oder will der Spieler das ganze Feld sehen? */if(b&&!b.finale&&!b.cinematic&&!(zoom>1)){frei=!!q;letzt=q?{b,q:{zoom:q.zoom,x:q.x,y:q.y}}:null}return q}}
// Nach dem letzten Urteil steht die Kamera noch beim Verlierer und blendet alle anderen ab: Für den Schlussjubel gehört sie den Siegern (nur ein Bildfeld, die Rechnung liest es dort nicht mehr)
{const t0=J.takt;J.takt=function(){const r=t0.apply(this,arguments),b=M.s.battle,Z=J.stand0();if(b&&b.verdictCamera&&frei&&!weg&&Z&&Z.key==='ende'&&bereit(b)&&b.finale.index>=b.finale.judgments.length)b.verdictCamera=null;const an=bereit(b)&&frei&&!weg&&!(Z.key==='vor'&&C&&C.z);if(an!==klein){klein=an;document.body.classList.toggle('at3-jubel',an)}return r}}

J.einfach=einfach;J.wahl={GRUPPE,gruppe,lage,gewicht,lieblinge,reihe,merke,gerade,boese:a=>{let l=5;try{l=J.stufe||(N.koennen?N.koennen.eigen(a):5)}catch(e){}return boese(a.g,l)},vergiss(){ged={l:null,m:[]};try{sessionStorage.removeItem(SCHL)}catch(e){}},kamera:()=>C,fehler:()=>weg};
})();
