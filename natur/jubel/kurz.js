// WAS DIE DATEI TUT: JB6 (JUBEL_FAHRPLAN.md): kurzer Jubel mitten im Kampf, unter einer Sekunde, nach einem starken Treffer oder einem gefallenen Gegner (M.natur.jubel.kurz). Nur Bild, Arena und Boxring, seit JB7 eingeschaltet, aus mit ?jb6=0, ?jb=0, ?jb1=0 oder ?fs=0.
// Elf Arten: faust (Faust hoch), schrei, huepf (Hüpfer), rang (zur Tribüne zeigen), horch (Hand ans Ohr), abwink (abwinken), brust (Faust auf die Brust), komm (heranwinken), waffe (Waffe hoch), achsel (Achselzucken), nick (knappes Nicken der Könner).
//
// kurz.melde('name',{…}):
//   titel · dauer [kürzeste, längste] Sekunden echte Zeit · haltung(z) → Haltung wie in natur/kern.js; z.u = 0 bis 1 durch die Geste, z.v = Sekunden, z.J = {hand, frei, waffe, schild, …} wie in jubel/kern.js, z.wild = Überschwang (Anfänger 1,25, Veteran 0,7)
//   gewicht(stufe, fiel) wie oft (0 = nie) · steht:true nur im Stehen und mit gesunden Beinen · platz  so weit muss der nächste stehende Gegner weg sein (Figurenmaß) · rueck:true auch, wenn man ihn von hinten sieht · nah:true nur, wenn die vordere Hand zeigt · frei:true nur, wenn die zeigende Hand leer ist (nicht mit Schild) · waffe:true nur mit Waffe
//   miene(u) · finger(u) null, 'zeig', 'offen' · hoch(v) so hoch ist er in der Luft
//
// So geht es: Jeder Treffer wird nur mitgelesen. War er stark (STARK) oder fällt der Getroffene, darf der Schläger bis zu WARTE Sekunden später jubeln, sobald eine Pause da ist:
//   Arena: Er holt nicht aus, schlägt, blockt, taumelt, rennt nicht, und nach seiner eigenen Schlagpause (a.cool) und der des nächsten Gegners bleibt genug Zeit (frist). Die Rechnung selbst wird nie gefragt, angehalten oder geändert.
//   Boxring: Der Ablauf steht fest (AT3BOXKAMPF.stand().T), dort ist die Pause genau bekannt.
// Sofort vorbei ist es, sobald er ausholt, blockt, getroffen wird oder ein Schlag gegen ihn in weniger als ALARM Sekunden ankommt. Der Bewegungskern führt die Haltung dann weich weiter, und bis zum Treffer ist nichts mehr davon übrig.
// In einem Kampf mit Waffen malt der Bewegungskern sonst nichts (nur die Fäuste sind eingeschaltet). Er übernimmt darum nur den einen, der jubelt, VORLAUF Sekunden vorher und bis NACHLAUF Sekunden der Kampfuhr danach, so lange klingt die Haltung ab (malt()).
// Auswahl aus eigenem Darstellungszufall, nie zweimal dasselbe hintereinander, höchstens VOLL zugleich. Wer wie jubelt, verfeinert JB7. Nichts steht am Kämpfer. Einen erzwingen: ?jbkurz=name, öfter: ?jbkurz=oft (Prüfseite). Zahlen sind Vorschläge.
(()=>{
const M=window.MG,N=M&&M.natur,J=N&&N.jubel;if(!J||J.kurz)return;const K=N.kern,{sanft,rollen,huepf}=J;
const STARK=16,WARTE=1.1,ALARM=.34,VORLAUF=.05,NACHLAUF=.18,VOLL=3,PAUSE=4.5,FALLPAUSE=2,KUERZEST=.5,RANG=12,GROSS=60;
const kl=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,u)=>a+(b-a)*u,sin=Math.sin,PI=Math.PI,arten=new Map(),KU={};
const wuerfel=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};
const heil=(g,L)=>L.every(k=>{const p=g.body[k];return !(p&&(p.missing||p.fracture))}),BEINE=['lt','rt','lsh','rsh','lf','rf'],ARMR=['rs','rua','rfa','rh'],ARML=['ls','lua','lfa','lh'];
const melde=(id,q)=>arten.set(id,Object.assign({dauer:[.52,.9],platz:0,gewicht:()=>1},q,{id}));

// ══════ Hilfen für die Haltungen ══════
// Stationen [Anteil, Werte], fehlt ein Wert, gilt die Grundhaltung. Weiche Kurve aus dem Kern
const GRUND={t:2,l:3,n:0,x:0,r:[9,0,0],f:[-9,0,.04],m:[16,-50],k:[0,0,0]};
const reihe=L=>L.map(([u,q])=>[u,Object.assign({},GRUND,q)]);
const zwischen=(u,a,b,w=.1)=>sanft((u-a)/w)*(1-sanft((u-b+w)/w));
// P.m = zeigende Hand. Die andere bleibt kampfbereit: Waffe aufrecht vor sich, Schild davor, leere Faust in Deckung. Ein Feind kann einen Schritt weiter stehen, darum zeigt keine Klinge nach vorn
function fertig(z,P,{w=-1.3,rest=null,vorn=false}={}){const j=z.J,zeig=P.m;delete P.m;let R=rest;
 if(!j.waffe)R=R||(j.hand==='nah'?[13,-51]:[16,-52]);else if(j.frei){const lang=j.lang||j.bogen;R=[(lang?16:17)+P.l*.4,-44+P.t*.5];P.w=lang?-1.45:-1.12}else R=j.schild?[8+P.l*.4,-42+P.t*.5]:R||[-13,-36];
 if(j.waffe&&!j.frei)P.w=w;rollen(z,zeig,R,P,vorn);if(j.bogen&&P.w!==undefined)P.w=(P.w+1.5)*.5;
 if(z.geht){/* die Beine gehören dem Gehen */P.t=Math.min(P.t,2.5);P.x=0;delete P.r;delete P.f}return P}
const hinten=z=>z.J.hand==='fern';

// ══════ Die elf Arten ══════ Blick nach rechts, Boden 0, Schulter −49, Reichweite 26
// Faust hoch: erst an die Hüfte reißen, dann stoßen, oben einmal nachpumpen
const FA=reihe([[0,{}],[.2,{t:5,l:4,n:.03,k:[.12,0,1],m:[13,-41]}],[.42,{t:0,l:0,n:-.03,k:[-.2,0,-1],m:[15,-74]}],[.58,{t:2,l:1,k:[-.1,0,0],m:[16,-66]}],[.72,{t:0,l:0,n:-.03,k:[-.2,0,-1],m:[15,-74]}],[1,{t:2,l:2,m:[13,-58]}]]);
melde('faust',{frei:true,rueck:true,titel:'Faust hoch',gewicht:l=>l>7?.6:1.3,miene:u=>u<.25?'angry':'shout',haltung(z){const P=K.kurve(FA,z.u);if(hinten(z)){const h=sanft((-52-P.m[1])/14);P.m=[mix(-13,-19,h),P.m[1]+2.5*h]}return fertig(z,P,{w:-1.5})}});
// Schrei: Brust heraus, Kopf in den Nacken, beide Arme gespannt nach unten, der ganze Mann bebt
const SC=reihe([[0,{}],[.2,{t:5,l:7,n:.05,k:[.25,1,1],m:[14,-41]}],[.4,{t:4,l:-3,n:-.05,k:[-.34,0,0],r:[11,0,0],f:[-12,0,.05],m:[20,-38]}],[.78,{t:4.5,l:-3,n:-.05,k:[-.36,0,0],r:[11,0,0],f:[-12,0,.05],m:[20,-37]}],[1,{t:2,l:2,m:[16,-45]}]]);
melde('schrei',{titel:'Kampfschrei',gewicht:l=>l>7?.5:1.2,miene:u=>u<.2?'angry':'shout',haltung(z){const P=K.kurve(SC,z.u),b=zwischen(z.u,.36,.82)*z.wild*sin(z.v*2*PI*11);P.k[1]+=.5*b;P.m[0]+=.7*b;P.t+=.3*b;const s=zwischen(z.u,.2,1,.25);
 if(hinten(z))P.m=[mix(-11,-21,s),mix(-40,-38,s)];return fertig(z,P,{w:-1.05,rest:hinten(z)?null:[mix(12,-20,s),mix(-50,-38,s)]})}});
// Hüpfer mit Schwerkraft: in die Knie, ab, Beine kurz angezogen, hart landen
const HU=huepf([7.5],.24,.3);
melde('huepf',{rueck:true,titel:'Hüpfer',steht:true,dauer:[.9,.95],gewicht:(l,f)=>l>7?.12:f?1.4:.9,hoch:v=>HU.lage(v).hoch,miene:u=>u<.2?'happy':'shout',haltung(z){const v=z.v,q=HU.lage(v),luft=q.u>=0,an=luft?sin(PI*q.u):0,h=sanft((v-.14)/.16)*(1-sanft((v-HU.ende-.03)/.24)),P=Object.assign({},GRUND,{t:q.t,l:luft?1:3,n:-.03*an,k:[-.16*h,0,luft?-1:Math.min(2,Math.max(0,q.t)*.2)]});
 P.r=[8,luft?q.t-4*an:0,luft?.3:0];P.f=[-8,luft?q.t-7*an:0,luft?.55:q.i<0&&v>.14?.3:.03];P.m=hinten(z)?[mix(-12,-19,h),mix(-44,-72,h)]:[mix(15,z.J.frei?15:9,h),mix(-46,-74.5,h)];return fertig(z,P,{w:mix(-1.25,-1.5,h)})}});
// Zur Tribüne zeigen: streckt den Arm schräg hinauf und nickt den Leuten zu
const RA=reihe([[0,{}],[.16,{l:1,m:[13,-53]}],[.36,{t:1,l:2,n:-.02,k:[-.22,0,-1],m:[32,-62]}],[.8,{t:1,l:2,n:-.02,k:[-.2,0,-1],m:[32,-63]}],[1,{m:[16,-55]}]]);
melde('rang',{titel:'Zur Tribüne zeigen',platz:62,finger:u=>u>.24&&u<.86?'zeig':null,miene:u=>u<.3?'happy':'laugh',haltung(z){const P=K.kurve(RA,z.u),n=zwischen(z.u,.4,.82)*sin((z.u-.4)*2*PI*4.5);P.k[2]+=.8*n;P.m[1]+=1.1*n*z.wild;if(hinten(z)){const s=sanft((z.u-.05)/.28)*(1-sanft((z.u-.82)/.18));P.m=[mix(-13,-24,s),mix(-44,-66,s)+1.1*n]}return fertig(z,P,{w:-1.0})}});
// Hand ans Ohr: beugt sich vor, lauscht dem Jubel
const HO=reihe([[0,{}],[.28,{t:3,l:7,n:.05,k:[.12,1,0],m:[13,-65]}],[.8,{t:3.4,l:8,n:.06,k:[.16,1,0],m:[14,-65]}],[1,{l:4,m:[15,-55]}]]);
melde('horch',{frei:true,titel:'Hand ans Ohr',gewicht:l=>l>7?.7:1,finger:u=>u>.2&&u<.88?'offen':null,miene:u=>u<.45?'focused':'laugh',haltung(z){const P=K.kurve(HO,z.u);P.k[0]+=.05*zwischen(z.u,.3,.8)*sin(z.u*2*PI*3);if(hinten(z)){const s=sanft(z.u/.26)*(1-sanft((z.u-.8)/.2));P.m=[mix(-13,-9.5+P.l*.8,s),mix(-42,-66,s)]}return fertig(z,P,{w:-2})}});
// Abwinken: schlägt die Hand nach unten weg und dreht den Kopf zur Seite, der war nichts
const AB=reihe([[0,{}],[.26,{t:1,l:0,n:-.02,k:[-.12,0,0],m:[13,-68]}],[.46,{t:3,l:5,n:.03,k:[.1,0,1],m:[24,-45]}],[.62,{t:3,l:4,n:.02,k:[.08,0,1],m:[23,-41]}],[1,{m:[15,-47]}]]);
melde('abwink',{frei:true,titel:'Abwinken',platz:58,gewicht:l=>l>7?1.6:l<4?.5:1,finger:u=>u>.12&&u<.85?'offen':null,miene:u=>u<.4?'angry':'happy',haltung(z){const P=K.kurve(AB,z.u),s=zwischen(z.u,.5,1,.14)*sin((z.u-.5)*2*PI*2.6);P.k[0]+=.07*s;P.k[1]+=1.1*s;if(hinten(z))P.m=[-P.m[0]*.9-1,P.m[1]];return fertig(z,P,{w:-1.0})}});
// Faust auf die Brust, zweimal
const br=(u,d)=>[u,{t:d?3:1.5,l:d?1:-1,n:d?.01:-.03,k:[d?.04:-.12,0,d?.6:0],m:d?[7.5,-45]:[18,-49]}],BR=reihe([[0,{}],br(.2,0),br(.34,1),br(.52,0),br(.66,1),[.8,{l:-1,n:-.03,k:[-.14,0,0],m:[9,-46]}],[1,{m:[15,-49]}]]);
melde('brust',{titel:'Faust auf die Brust',nah:true,gewicht:l=>l>7?.8:1,miene:u=>u<.7?'angry':'shout',haltung(z){return fertig(z,K.kurve(BR,z.u),{w:-1.45})}});
// Heranwinken: Arm vor, die Hand holt zweimal
const KO=reihe([[0,{}],[.22,{t:3,l:5,k:[.05,0,0],m:[24,-52]}],[.38,{t:2,l:3,k:[-.1,0,0],m:[16,-58]}],[.54,{t:3,l:5,k:[.05,0,0],m:[24,-52]}],[.7,{t:2,l:3,k:[-.1,0,0],m:[16,-58]}],[1,{m:[16,-52]}]]);
melde('komm',{frei:true,titel:'Heranwinken',nah:true,platz:64,gewicht:(l,f)=>f?.3:1.2,finger:u=>u>.12&&u<.86?'offen':null,miene:u=>u<.5?'happy':'laugh',haltung(z){return fertig(z,K.kurve(KO,z.u),{w:-1.2})}});
// Waffe hoch: die Waffenhand selbst stößt nach oben, die andere bleibt unten
const WA=reihe([[0,{}],[.2,{t:4.5,l:4,n:.03,k:[.08,0,1],m:[15,-45]}],[.44,{t:0,l:0,n:-.03,k:[-.24,0,-1],m:[9,-72]}],[.76,{t:.4,l:0,n:-.03,k:[-.24,0,-1],m:[9,-72.5]}],[1,{m:[14,-54]}]]);
melde('waffe',{rueck:true,titel:'Waffe hoch',waffe:true,gewicht:l=>l>7?1.1:1.2,miene:u=>u<.25?'angry':'shout',haltung(z){const P=K.kurve(WA,z.u),j=z.J,h=sanft((-45-P.m[1])/24),b=zwischen(z.u,.42,.8)*sin(z.v*2*PI*6)*z.wild;P.m[1]+=.8*b;const m=P.m,fern=j.links;delete P.m;P.w=mix(-1.2,-1.55,h)+.03*b;const o=j.schild?[8+P.l*.4,-42+P.t*.5]:[mix(12,-14,zwischen(z.u,0,1,.24)),mix(-50,-37,zwischen(z.u,0,1,.24))];
 if(fern){P.o=[mix(-6,-9,h),m[1]];P.m=[15,-48]}else{P.m=m;P.o=o}if(j.bogen)P.w=(P.w+1.5)*.5;if(z.geht){P.t=Math.min(P.t,2.5);delete P.r;delete P.f}return P}});
// Achselzucken: beide Hände offen zur Seite, Kopf schief. War es das schon?
const AC=reihe([[0,{}],[.3,{t:.5,l:0,n:-.02,k:[.16,0,1.6],m:[23,-46]}],[.62,{t:.3,l:0,n:-.02,k:[.2,0,1.8],m:[24,-47]}],[.78,{t:3,l:2,k:[.05,0,0],m:[20,-40]}],[1,{m:[15,-47]}]]);
melde('achsel',{frei:true,titel:'Achselzucken',platz:50,gewicht:l=>l>7?1.2:.8,finger:u=>u>.15&&u<.85?'offen':null,miene:u=>u<.6?'happy':'laugh',haltung(z){const P=K.kurve(AC,z.u),s=zwischen(z.u,0,1,.34);if(hinten(z))P.m=[mix(-13,-23,s),mix(-42,-46,s)];return fertig(z,P,{w:-.95,rest:hinten(z)?null:[mix(12,-22,s),mix(-50,-46,s)]})}});
// Knappes Nicken: Waffe sinkt einen Augenblick, Kinn hoch, Kinn runter
const NI=reihe([[0,{}],[.28,{t:1.2,l:1,n:-.02,k:[-.16,0,-.6],m:[16,-46]}],[.5,{t:2,l:3,k:[.24,.8,1.4],m:[16,-44]}],[.7,{t:1.6,l:2,k:[.18,.5,1],m:[16,-44]}],[1,{m:[16,-49]}]]);
melde('nick',{titel:'Knappes Nicken',gewicht:l=>l>7?2.6:l>5?.7:0,miene:()=>'focused',haltung(z){const P=K.kurve(NI,z.u);if(hinten(z))P.m=[-13,-38];return fertig(z,P,{w:-1.05})}});

// ══════ Mitlesen: wer trifft wen wie stark ══════
let Z=null;/* {b, uhr, S: Map Kämpfer → {q, ab, v, dauer, aus, nr, …}, L: offene Anlässe, zuletzt: Map → {id, t}, nr, n, voll} */
const box=()=>{const X=window.AT3BOXKAMPF&&AT3BOXKAMPF.stand();return X&&X.b===M.s.battle&&X.T?X:null};
const mensch=a=>!a.fs43/* Ringrichter, Betreuer */&&a.g&&a.g.body&&a.g.appearance&&!a.lion&&!a.rex&&!a.hahn&&!a.dog&&!a.D,raus=a=>!!(a.down||a.g&&a.g.dead),unten=a=>raus(a)||a.fallTimer>0||a.kneeTimer>0/* auf den Knien */;
{const R=M.combatResponses,i0=R&&R.impact;if(i0)R.impact=function(a,g,dmg,proj,w,part){const lag=!!g&&unten(g),r=i0.apply(this,arguments);try{const b=M.s.battle;if(Z&&b&&Z.b===b&&a&&g&&a!==g&&a.team!==g.team&&mensch(a)){let e=Z.L.find(e=>e.a===a&&e.g===g&&Z.uhr-e.t<.2);if(!e)Z.L.push(e={a,g,d:0,t:Z.uhr,lag,fiel:false});e.d+=(dmg||0)*(box()?5:M.weapon(a).id==='fist'?4.6:1)/* Fäuste schaden viel weniger, gemessen */}}catch(e){}return r}}

// ══════ Ist gerade Pause? ══════
const stoert=(a,b)=>{if(a.wind>0||a.swing>0||a.pendingStrike||a.stagger>0||a.hit>0||a.block||a.surrendered||unten(a)||a.moveSpeed>70||a.finHold>0||a.rearFinish||a.warCry>0||a.shoutTimer>0)return true;
 const s=K.gesperrt(a,{});if(s&&s!=='finisher'&&s!=='postKickPose')return true; {const B=K.von(a),q=B&&B.nun.zug,D=q&&K.zuege.get(q);if(D&&(D.rang||0)>RANG)return true/* sein Schlag schwingt im Bild noch aus */}
 try{if(M.blockContact&&(M.blockContact.ownsStrike?.(a)||M.blockContact.planned?.(a)))return true}catch(e){}return false};
const abstand=(a,g)=>Math.hypot(g.x-a.x,(g.y-a.y)*1.4)/J.gross(a);
const zielt=(g,a)=>g.target===a.id||g.target===a||g.target&&g.target.id===a.id;
// Sekunden Kampfzeit, bis ein Schlag von g ankommt; Infinity = er schlägt gerade nicht
function ankunft(g){const R=M.combatStepRate||1.12;if(g.pendingStrike)return Math.max(0,g.pendingStrike.left||0)/R;if(!(g.wind>0))return Infinity;let T=.3;try{T=M.meleeTiming(g.g,M.weapon(g),g.technique).swing}catch(e){}return(g.wind+.55*T)/R}
const alarm=(a,b,tempo)=>J.fs54&&!box()&&naht(a,b)<ALARM*tempo+.1||b.actors.some(g=>g.team!==a.team&&!unten(g)&&(g.wind>0||g.pendingStrike)&&(zielt(g,a)||abstand(a,g)<60)&&abstand(a,g)<150&&ankunft(g)<ALARM*tempo+.1);
// FS54: Sekunden Kampfzeit, bis ihn ein Schlag oder Geschoss trifft, auch eines, das auf den Nebenmann zielt. Ohne ?fs54=0 bricht er danach ab, und der Bewegungskern lässt den Rest genau bis dahin ausklingen (KU.eile), damit im Treffer nichts vom Jubel im Bild ist
function naht(a,b){let n=9;for(const g of b.actors){if(g===a||g.team===a.team||!g.g||unten(g)||!(g.wind>0||g.pendingStrike))continue;let fern=false;try{fern=!!M.weapon(g).ammo}catch(e){}const p=g.pendingStrike,ihm=p?(p.target&&p.target.id||p.target)===a.id:zielt(g,a),d=abstand(a,g);if(ihm?fern||d<150:d<80&&!fern)n=Math.min(n,ankunft(g))}
 for(const p of M.shots||[]){if(!p.active||p.team===a.team)continue;const v=Math.hypot(p.vx,p.vy);if(!(v>1))continue;const dx=a.x-p.x,dy=a.y-p.y,l=(dx*p.vx+dy*p.vy)/v;if(l>-20&&Math.abs(dx*p.vy-dy*p.vx)/v<34)n=Math.min(n,Math.max(0,l-22)/v)}return n}
// So lange (Sekunden Kampfzeit) lässt der Kampf ihn wohl in Ruhe
function frist(a,b,fiel){const X=box();if(X){const t=X.t,i=b.actors.indexOf(a),ko=X.T.ko;if(ko!=null&&t>ko+.3)return X.jubelt==null&&X.T.f.result.winner===i?ko+1.65-t:0;if(t<.3||ko==null&&t>X.T.ende-.5)return 0;let f=ko!=null?ko+9:X.T.ende-t;
  for(const s of X.T.schlaege){const an=s.t!=null?s.t:s.ab;if(an<t)continue;f=Math.min(f,s.wer===i?s.von-t:s.t!=null?s.t-.3-t:9);if(s.von>t+2)break}return f}
 let f=Math.max(0,a.cool||0)+.12,n=9;/* gemessen: geht der andere zu Boden oder weicht und kreist er selbst, bleibt meist mehr als eine halbe Sekunde */if(fiel)f=Math.max(f,.52);else if(/^(circle|retreat)$/.test(a.state))f=Math.max(f,.44);for(const g of b.actors){if(g.team===a.team||raus(g)||!g.g)continue;const d=abstand(a,g);if(g.fallTimer>0||g.kneeTimer>0){if(d<90)n=Math.min(n,Math.max(g.fallTimer||0,g.kneeTimer||0)+.25);continue}if(d<150&&(g.wind>0||g.pendingStrike)&&zielt(g,a))return 0;if(d<85)n=Math.min(n,zielt(g,a)?Math.max(0,g.cool||0)+.3:.8);else{const w=(d-70)/95;n=Math.min(n,w+.2);if(a.cool<=0&&d<200)f=Math.max(f,w)}}
 if(n>=9)f=Math.max(f,.9);return Math.min(f,n)}
const stufe=a=>{try{return N.koennen?N.koennen.eigen(a):5}catch(e){return 5}};
function waehle(a,b,fiel,z0){const w=M.weapon(a),arm={r:heil(a.g,ARMR),l:heil(a.g,ARML)};if(!arm.r&&!arm.l)return null;const von=rueck(a);const j=J.rolle(a,w,arm),l=stufe(a),beine=heil(a.g,BEINE)&&!(M.legImpairment&&(M.legImpairment(a.g,'l')>.3||M.legImpairment(a.g,'r')>.3));let nah=999;for(const g of b.actors)if(g.team!==a.team&&!unten(g))nah=Math.min(nah,abstand(a,g));
 let best=null,B=-1;for(const q of arten.values()){if(KU.wunsch&&arten.has(KU.wunsch)&&KU.wunsch!==q.id)continue;if(q.waffe&&(!j.waffe||!(j.links?arm.l:arm.r))||q.nah&&j.hand!=='nah'||q.frei&&!j.frei||q.steht&&(!beine||a.moveSpeed>14)||nah<q.platz||von&&!q.rueck||z0&&z0.id===q.id&&!KU.wunsch)continue;const g=q.gewicht(l,fiel);if(!(g>0)&&!KU.wunsch)continue;const s=Math.pow(wuerfel(b.id+'|'+a.id+'|k'+Z.nr+'|'+q.id),1/Math.max(.05,g));if(s>B){B=s;best=q}}return best}
const rueck=a=>Math.sin(a.a||0)<-.36;/* von hinten gemalt: nur was über den Kopf ragt */
const NIE={id:null,t:-1e9};
function starte(a,q,dauer,fiel){Z.S.set(a,{q,ab:Z.uhr+VORLAUF,v:-VORLAUF,dauer:kl(dauer,q.dauer[0],q.dauer[1]),aus:null,nr:++Z.nr,fiel,vor:Z.zuletzt.get(a),wild:kl(1.33-.065*stufe(a),.7,1.25)});Z.zuletzt.set(a,{id:q.id,t:Z.uhr});KU.zahl.begonnen++}

// ══════ Je Bild: Uhr, abbrechen, beginnen ══════ echte Zeit wie bei jedem Jubel (Schwerkraft), gerufen vor dem Rechnen
KU.takt=dt=>{const b=M.s.battle;if(!b){Z=null;return}if(!Z||Z.b!==b)Z={b,uhr:0,S:new Map(),L:[],zuletzt:new Map(),nr:0};if(b.actors.length>GROSS)return;const X=box(),tempo=X?(M.battleTempo||1):kl(M.battleTempo||.7,.2,2);
 const d=M.injuryShots?.frozen||b.paused?0:kl(dt||0,0,.1)*(M.kinoCam?.slow||1)*(b.cinematic?.25:1)*(X?M.s.options.speed||1:1);Z.uhr+=d;
 const vorbei=!!b.finale||!X&&b.endAt!=null||!!b.result||!!(X&&X.jubelt!=null);
 for(const[a,S]of Z.S){S.v=Z.uhr-S.ab;if(S.aus==null){if(!KU.still&&(vorbei||stoert(a,b)||rueck(a)&&!S.q.rueck||alarm(a,b,tempo))){S.aus=Z.uhr;S.warum=vorbei?'ende':'kampf';KU.zahl.abgebrochen++;if(S.v<=0){/* war nie zu sehen, zählt nicht */if(S.vor)Z.zuletzt.set(a,S.vor);else Z.zuletzt.delete(a)}}else if(S.v>=S.dauer){S.aus=Z.uhr;KU.zahl.fertig++}}else if((Z.uhr-S.aus)*tempo>NACHLAUF)Z.S.delete(a)}
 if(!Z.L.length)return;if(vorbei){Z.L.length=0;return}const oft=KU.wunsch||KU.oft;
 Z.L=Z.L.filter(e=>{const u=Z.uhr-e.t,a=e.a;if(!e.fiel&&!e.lag&&u<.7&&unten(e.g))e.fiel=true;if(u>WARTE+(X&&X.T.ko!=null&&X.t>=X.T.ko-.05?2/* Zeitlupe nach dem K.o. */:e.fiel?.35:0)||raus(a))return false;if(u<.1||!e.fiel&&e.d<STARK)return true;if(!e.fiel&&u<.24)return true;/* fällt er noch? */
  const z0=Z.zuletzt.get(a)||NIE;if(Z.uhr-z0.t<(oft?1.2:e.fiel?FALLPAUSE:PAUSE))return false;if(Z.S.size&&(Z.S.has(a)||[...Z.S.values()].filter(S=>S.aus==null).length>=VOLL))return true;if(N.regie&&!oft&&!N.regie.frei())return true;/* FS40 */
  if(e.will==null){const l=stufe(a),mut=N.mut?N.mut.von(a):50;e.will=oft||mut>=24&&(a.g.blood??100)>45&&wuerfel(b.id+'|'+a.id+'|w'+(++Z.nr))<(e.fiel?mix(.95,.6,(l-1)/9):mix(.8,.4,(l-1)/9))}if(!e.will||N.regie&&!oft&&!N.regie.darf(a,'kurz',e.fiel)/* FS40 */)return false;
  if(b.cinematic||stoert(a,b)||alarm(a,b,tempo))return true;const f=frist(a,b,e.fiel)/tempo;if(f<KUERZEST)return true;const q=waehle(a,b,e.fiel,z0);if(!q)return true;if(f+.1<q.dauer[0]&&!KU.wunsch)return true;if(N.regie)N.regie.nimm(a,'kurz',q.id);starte(a,q,Math.min(f+.05,.95),e.fiel);return false})};
const lebt=a=>Z&&Z.b===M.s.battle&&Z.S.get(a)||null,jetzt=a=>{const S=lebt(a);return S&&S.aus==null&&S.v>=0?S:null};
// ══════ Anschlüsse ══════ malt: diesen einen malen Kern und Ebenen, auch wenn sonst nur Fäuste eingeschaltet sind
KU.malt=a=>!!lebt(a);
// FS54: So lange noch (auf t, der Bilduhr des Kerns), bis ein Schlag ihn trifft oder seiner ankommt. In Zeitlupe läuft t langsamer als der Kampf: gerechnet wird mit dem Verhältnis der letzten Bilder. Gilt, bis der Rest des Jubels ausgeklungen ist, sonst 9
const RESTE=new WeakMap();
KU.eile=(a,t)=>{if(!J.fs54||KU.still||!Z||Z.b!==M.s.battle||box())return 9;let r=RESTE.get(a);const bt=Z.b.time;if(lebt(a)){if(!r||t<r.t||t-r.t>.3)RESTE.set(a,r={L:[]});r.t=t}else if(!r||!(t-r.t<.17&&t>=r.t))return 9;
 const L=r.L;if(!L.length||t>L[L.length-1][0])L.push([t,bt]);while(L.length>2&&t-L[1][0]>.09)L.shift();const d=bt-L[0][1],q=d>.03?kl((t-L[0][0])/d,.3,1.05):M.kinoCam?.slow<.9?.5:.9;
 return Math.min(naht(a,Z.b),a.wind>0||a.pendingStrike?ankunft(a):9)*q};KU.von=jetzt;
KU.miene=a=>{const S=jetzt(a);return S?S.q.miene?S.q.miene(S.v/S.dauer):'shout':null};
K.zug('jubel-kurz',{rang:RANG,weich:.11,platz:false,ziel:false,ausdruck:false,lauf:true,trotz:['finisher','postKickPose'],
 gilt(z){const S=jetzt(z.a);return S?S.nr:false},
 haltung(z){const S=jetzt(z.a);z.J=S.J=J.rolle(z.a,z.w,z.arm);z.v=S.v;z.dauer=S.dauer;z.u=kl(S.v/S.dauer,0,1);z.wild=S.wild;return S.q.haltung(z)}});
{const p0=M.presentationStep;M.presentationStep=function(dt){try{KU.takt(dt)}catch(e){console.error('JB6 abgeschaltet:',e);K.ohne('jubel-kurz');arten.clear();Z=null;KU.takt=()=>{}}return p0&&p0.apply(this,arguments)};if(p0&&p0.at3)M.presentationStep.at3=p0.at3}
if(M.fallFx&&M.fallFx.busy){const b0=M.fallFx.busy;M.fallFx.busy=function(a){return !!lebt(a)||b0.apply(this,arguments)}}
// stelle: eine Geste sofort beginnen, nur für tools/jubel-kurz.cjs und Tests
Object.assign(KU,{arten,melde,frist,stoert,ankunft,wunsch:null,oft:false,still:false,zahl:{begonnen:0,fertig:0,abgebrochen:0},stand:()=>Z,neu(){Z=null},stelle(a,id,dauer=.9){if(!Z||Z.b!==M.s.battle)KU.takt(0);starte(a,arten.get(id),dauer,false)}});
{let q=location.search;try{q+='&'+window.parent.location.search.slice(1)}catch(e){}const w=/[?&]jbkurz=([a-z]+)/.exec(q);if(w)if(w[1]==='oft')KU.oft=true;else KU.wunsch=w[1]}
J.kurz=KU;
})();
