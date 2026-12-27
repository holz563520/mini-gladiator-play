// WAS DIE DATEI TUT: FS27 (NATUERLICH_FAHRPLAN.md): alle fünf Schilde: tragen, sich dahinter ducken, blocken, ablenken, zustoßen, Stufe 1 bis 10. Der Treffer drückt Schild, Arm und Schulter zurück. Nur Bild, nur im Kampffenster mit ?fs=1, aus mit ?fs27=0.
// Was geschieht, entscheidet allein der Kampf (geblockt, abgeglitten, durchschlagen, Schildstoß, Deckung), hier wird es nur gemalt.
//   tragen    legt sich über jede Grundhaltung (Rang 0 und darunter) und jeden Schlag, gleich mit welcher Waffe: trage(z, P, rang). Neue Waffen (FS21, FS24, FS25) brauchen dafür nichts zu tun
//   ducken    hebt er die Deckung (a.block, guardTime) oder zielt ein Schütze auf ihn, macht er sich hinter dem Schild klein
//   blocken   der Ort im Treffer kommt aus block-contact.js, die Klinge endet am gemalten Schildrand. Danach führt diese Datei den Schild und meldet block-contact.js, wo er wirklich gemalt ist (gemalt), darum bleibt die Klinge daran
//             fest (stemmen) · ablenken (der Schild dreht sich weg, die Klinge rutscht ab) · entgegen (Könner stößt dem Schlag entgegen) · durch (der Schild wird zur Seite gerissen)
//             Schlägt er gerade selbst, bleibt sein Schlag, nur Schild, Schulter und Rumpf geben nach
//   stoßen    gerade (Buckel voran) · Kante (von unten, Rand ans Kinn) · Schulter (das ganze Gewicht dahinter). Die Schildfläche endet im Treffer am Gegner
// Zusätzlich zur Haltung aus kern.js (dort gelesen, FS27): sb Kippen des Schilds (über 0 oberer Rand nach vorn) · sq Breite (1 gerade von vorn, kleiner = weggedreht) · sv [x, y] Schulter des Schildarms, die andere geht dagegen
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||N.schild)return;const{mische,zug,stelle,federn}=N.kern;
const kl=(x,a,b)=>x<a?a:x>b?b:x,zw=(a,b,u)=>a+(b-a)*u,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},jetzt=()=>M.s.battle?.time||0;
const OHNE={stufe:6,s:5/9,offen:.38},regler=l=>N.koennen?N.koennen.regler(l):OHNE,stufe=z=>z.koennen?z.koennen.eigen:6;

// ══════ Die fünf Schilde ══════
// hw, hh halbe Breite und Höhe (wie schild-art.js) · o Hand in der Grundhaltung · d Hand in der Deckung · tief so weit geht er dahinter in die Knie · kopf so weit zieht er den Kopf ein · masse gibt weniger nach · lenkt wie gern er ablenkt
const ART={
 buckler:    {hw:8, hh:8, o:[23,-52],d:[27,-56],tief:5, kopf:2.2,masse:.62,lenkt:.85,stoss:['gerade','gerade','kante']},
 smallshield:{hw:10,hh:10,o:[20,-51],d:[25,-55],tief:7, kopf:3.2,masse:.8, lenkt:.6, stoss:['gerade','kante','gerade']},
 roundshield:{hw:13,hh:13,o:[19,-50],d:[23,-53],tief:9, kopf:4.2,masse:1,  lenkt:.45,stoss:['gerade','kante','schulter']},
 scutum:     {hw:9, hh:14,o:[20,-47],d:[23,-51],tief:10.5,kopf:4.8,masse:1.2,lenkt:.3,stoss:['schulter','gerade','kante']},
 tower:      {hw:12,hh:18,o:[19,-43],d:[21,-47],tief:12.5,kopf:5.4,masse:1.5,lenkt:.18,stoss:['schulter','schulter','gerade']}};
const schildVon=a=>{const s=M.usableShield?.(a);return s&&!M.weapon(a).twoHand&&ART[s.def]?s:null},artVon=a=>{const s=schildVon(a);return s?ART[s.def]:null};
const plus=(p,x,y)=>[p[0]+x,p[1]+y].concat(p.slice(2));

// ══════ Tragen ══════
// Tölpel: der Schild hängt, kippt nach außen und wippt, die Schulter schläft. Legende: ruhig vor der Brust, Schulter dahinter
function lage(A,l,t,v){const r=regler(l),s=r.s,b=1-s,u=t*zw(2.6,1.5,s)+v;return{o:[A.o[0]-5*b+1.5*s+Math.sin(u)*zw(.9,.35,s),A.o[1]+7*b*Math.min(1.3,.6+A.masse*.6)+Math.sin(u*.5+1)*zw(1.3,.45,s)],sb:-.02+.26*b+Math.sin(u*.5)*zw(.05,.012,s),sq:1-.1*b,sv:[4.5*s,0]}}
function trage(z,P,rang){const A=z.fs27a;if(!A||!P||!P.o&&!z.w.ammo||!P.o&&M.woundCare?.(z.a)?.holding)return P;const l=stufe(z),s=regler(l).s,T=lage(A,l,z.t,z.wurf(3)*6),o=Object.assign({},P);
 if(rang<=0){o.o=T.o;o.sb=T.sb;o.sq=T.sq;o.sv=T.sv;return druck(z,o)}
 // Im eigenen Schlag: der Könner lässt die Deckung stehen, dem Anfänger fliegt der Schild mit nach hinten
 if(!P.o||rang>=24)return P;const g=zw(.42,.74,s)*(A.masse>1.1?1.1:1),x=T.o[0]+.45*((P.l||0)-3);/* aber nie hinter den Rücken: dort nützt er nichts und sähe aus wie ein Rucksack */o.o=[Math.max(zw(P.o[0],x,g),(P.l||0)+zw(7,14,s)),zw(P.o[1],T.o[1],g)];o.sb=T.sb+.18*(1-s)*sanft((8-o.o[0])/14);o.sq=T.sq;o.sv=[T.sv[0]*g,0];return druck(z,o)}

// ══════ Die Waffenhand hinter dem Schild ══════ dieselbe Grundhaltung wie sonst, nur zurückgenommen. Meldet eine neue Waffe eine eigene Wache an, hier eintragen
const NORM={t:3,l:3,n:0,x:0,r:[10,0,0],f:[-10,0,.05],m:[16,-44],o:[18,-50],k:[0,0,0],w:-.6};
function grund(z){const l=stufe(z),w=z.w,K=window.AT3LAUF&&AT3LAUF.kampfschritt;let B=null;if(w.id==='fist')B=N.faust&&N.faust.deckung(l);else if(N.schwert&&N.schwert.WAFFEN[w.id])B=N.schwert.wache(l);else if(N.kurz&&N.kurz.WAFFEN[w.id])B=N.kurz.wacheVon(z)/* FS21 */;else if(N.axt&&w.id==='axe')B=N.axt.wache('axe',l);else if(N.wucht&&(w.id==='club'||w.id==='mace'))B=N.wucht.wache(w.id,l)/* FS24 */;else if(N.speer&&(w.id==='spear'||w.id==='trident'))B=N.speer.wache(w.id,false,l);else if(K&&K.form)B=K.form(w,l,true);const p=Object.assign({},NORM,B||{});if(w.ammo){delete p.m;delete p.w}return p}
// Die Waffe steckt nie im Gegner: steht er zu nah, zeigt sie steiler
function frei(z,p){if(!p.m||p.w===undefined)return p;const L=N.kern.spitze(z.w);if(!L)return p;const v=p.m[0]+(p.x||0)+Math.cos(p.w)*L-(z.abstand-14);if(!(v>0))return p;const zu=Math.min(v,8);p.m=plus(p.m,-zu,0);const c=(z.abstand-14-(p.x||0)-p.m[0])/L;if(Math.cos(p.w)>c)p.w=-Math.min(1.5,Math.max(Math.acos(kl(c,.07,1)),-p.w));return p}

// ══════ Ducken ══════ g 0 bis 1: wie klein er sich macht. Der Tölpel reißt den Schild zu hoch vors Gesicht, zieht den Kopf weg und sieht nichts mehr; der Könner geht in die Knie und schaut über den Rand
function geduckt(z,g){const A=z.fs27a,l=stufe(z),r=regler(l),s=r.s,b=1-s,G=grund(z),T=lage(A,l,z.t,z.wurf(3)*6),geh=z.geht?.55:1,zi=Math.sin(z.t*47+z.wurf(3)*6)*.5*b*g,atem=Math.sin(z.t*2.6+z.wurf(3)*6)*.35;
 const p=Object.assign({},G,{t:G.t+(A.tief*zw(.62,1,s)-1)*g*geh+atem*.5,l:zw(G.l,zw(1.5,4.5,s),g),n:(G.n||0)+zw(-.05,.035,s)*g,x:(G.x||0)-zw(4.5,1.5,s)*g,r:[zw(G.r[0],zw(8,13,s),g),0,0],f:[zw(G.f[0],zw(-9,-14,s),g),0,zw(G.f[2]||0,.22,g)],k:[(G.k[0]||0)+zw(.2,-.02,s)*g,(G.k[1]||0)-zw(2.6,-.6,s)*g,(G.k[2]||0)+A.kopf*zw(1.15,.85,s)*g]});
 p.o=[zw(T.o[0],A.d[0]+zw(-6,0,s),g),zw(T.o[1],A.d[1]+zw(-5,0,s),g)+zi+atem];p.sb=zw(T.sb,zw(-.2,.05,s),g);p.sq=zw(T.sq,1,g);p.sv=[zw(T.sv[0],zw(1,8,s),g),0];
 if(p.m){p.m=[zw(p.m[0],zw(9,10,s),g),zw(p.m[1],zw(-38,-44,s),g)];p.w=zw(p.w,zw(.35,-.3,s),g*.8)}return p}

// ══════ Was ist geschehen? Nur mitlesen ══════
const DA=new WeakMap();let nr=0;const mensch=a=>a&&a.g&&a.g.body&&!a.lion&&!a.rex&&!a.hahn;
const wuerfel=(a,n)=>{let h=n*374761393>>>0;const s=String(a.id);for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};      // eigener Darstellungszufall
// Wie stark drückt der Schlag? Dieselbe Rechnung wie block-contact.js (Wucht gegen Halt), ohne Zufall
function wucht(a,b,w,art,sid){let q=.8,aus='clean';try{const c=M.blockContact.classify(w.id,['slash','thrust','overhead','spin'].includes(art)?art:'slash',M.weapon(b).id,sid,b.g.stats.block||0,'wood',a.g.stats.strength||50,b.g.stats.strength||50);q=kl(c.force/Math.max(.5,c.hold),.6,1.6);aus=c.outcome;if(aus==='broken'&&M.blockContact.rules&&M.blockContact.rules.broken===false)aus='clean'}catch(e){}return{q,aus}}
function beginn(b,a,art,bis,o={}){const s=schildVon(b);if(!s)return null;nr++;const A=ART[s.def],l=N.koennen?N.koennen.von(b,null)?.eigen||6:6,k=regler(l).s,w=o.w||M.weapon(a),W=o.fern?{q:o.q||.55,aus:'clean'}:wucht(a,b,w,art,s.def),x=wuerfel(b,nr);
 let wie=o.fern?'fest':W.aus==='broken'?'durch':W.aus==='glance'||art!=='overhead'&&x<A.lenkt*zw(.25,1.1,k)?'ablenken':k>.6&&x>.72?'entgegen':'fest';if(N.schild.nur)wie=N.schild.nur;
 const e={nr,von:a,art,wie,q:W.q*(art==='overhead'?1.15:1)/Math.sqrt(A.masse),t:jetzt(),bis,tat:null,null:null,fern:!!o.fern,C:null,ri:null};DA.set(b,e);return e}
{const B=M.blockContact,C=M.combatResponses,still=f=>{try{f()}catch(e){console.error('FS27 mitlesen:',e)}};
 if(B&&B.plan){const o=B.plan,f=B.plan=function(a,b,ef){const r=o.apply(this,arguments);still(()=>{if(mensch(a)&&mensch(b)&&B.planned(b)&&schildVon(b)&&!['kick','shieldBash','groundFinish'].includes(a.technique))beginn(b,a,a.technique,(a.pendingStrike?a.pendingStrike.left:.55*(a.swingMax||.3))/(M.combatStepRate||1.12),{w:ef&&ef.w})});return r};f._sf=o._sf}
 if(C&&C.block){const o=C.block;C.block=function(a,b,fern,w){const r=o.apply(this,arguments);still(()=>{if(!mensch(b)||!schildVon(b))return;let e=DA.get(b);const t=jetzt();if(!(e&&e.von===a&&e.tat==null&&!fern&&t-e.t<e.bis+.3))e=beginn(b,a,a&&a.swingKind||'slash',0,{w,fern:!!fern,q:w&&w.id==='crossbow'?.8:w&&['javelin','throwaxe'].includes(w.id)?.95:.5});if(e){e.tat=t;e.bis=t-e.t}});return r}}}
const dauer=(e,s)=>e.wie==='durch'?620:zw(640,430,s)-(e.fern?120:0);
// ms: Millisekunden seit dem Kontakt (davor negativ), läuft mit der Bilduhr, damit nichts ruckt
function laeuft(z){const e=DA.get(z.a);if(!e)return null;const d=jetzt()-e.t;if(d<-.001||d>3){DA.delete(z.a);return null}if(e.null==null||e.null>z.t+.5||Math.abs(z.t-e.null-d)>.25)e.null=z.t-d;const ms=(z.t-e.null-e.bis)*1000;if(ms>70&&e.tat==null||ms>dauer(e,regler(stufe(z)).s))return null;return{e,ms}}

// ══════ Der Druck des Treffers ══════ 0 bis 1: schlägt in 45 ms durch, der Könner federt sofort zurück, den Tölpel schiebt es weit
const stoss=(ms,s)=>ms<=0?0:ms<45?sanft(ms/45*.5+.25)*1.16-.16*1.16*(1-ms/45):Math.exp(-(ms-45)/zw(190,85,s));
const weite=(e,s)=>Math.min(1.75,e.q*zw(1.9,1.02,s))*(e.wie==='ablenken'?.68:e.wie==='entgegen'?.6:e.wie==='durch'?.8:1);
// Rumpf, Schulter, Füße und Kopf geben nach. Bei Schlägen von oben geht es in die Knie statt nach hinten
function druck(z,p,B){const L=B||z.fs27;if(!L||L.ms<=0)return p;const{e,ms}=L,s=regler(stufe(z)).s,b=1-s,q=kl(stoss(ms,s),0,1)*weite(e,s),oben=e.art==='overhead'?1:0,wa=Math.sin(ms*.036+e.nr)*b*q*(ms>45?1:0),o=Object.assign({},p);
 o.x=(p.x||0)-(5.2-2.4*oben)*q;o.l=(p.l||0)-(4.6-2.2*oben)*q+wa*.8;o.n=(p.n||0)-(.05-.03*oben)*q;o.t=Math.min(15,(p.t||0)+(1.8+4.6*oben)*q);if(p.k)o.k=[p.k[0]+(.04+.1*b)*q,p.k[1]-1.5*q,p.k[2]+(1.2+1.4*oben)*q];
 if(p.f&&!z.geht)o.f=[p.f[0]-(2.2+3.6*b)*q,p.f[1],p.f[2]];const v=p.sv||[0,0];o.sv=[v[0]-8.5*q,v[1]+1.6*q];o.sb=(p.sb||0)+(oben?.16:-.2)*q+wa*.09;
 if(p.m&&!(z.schlag&&!z.schlag.traf))o.m=plus(p.m,-2.5*q-3*b*q,1.5*q-5*b*q);return o}
// So weit schiebt es die Schildhand selbst zurück, in Richtung des Schlags
function hin(e,ms,s){const q=kl(stoss(ms,s),0,1)*weite(e,s),r=e.ri||(e.art==='overhead'?[-.55,.83]:[-1,.1]);return[r[0]*7.2*q,r[1]*6*q]}

// ══════ Was gilt für diesen Augenblick? ══════ gerufen aus kern.js, bevor die Bewegungen gefragt werden
function vor(z){z.fs27a=artVon(z.a);z.fs27=z.fs27a&&z.w.hand!=='l'?laeuft(z):null;if(z.w.hand==='l')z.fs27a=null}
const hebt=z=>!!z.fs27a&&!z.a.surrendered&&!z.a.wipeTimer;
const imSchlag=z=>{const s=z.schlag;return!!s&&(!s.traf||s.nach<.22)};
zug('schild-block',{rang:26,weich:.06,lauf:true,ellbogen:true,ziel:false,ausdruck:false,trotz:['stagger'],
 gilt:z=>{const L=z.fs27;if(!L||!hebt(z)||z.a.shieldBashTimer>0||imSchlag(z)||z.a.stagger>0&&L.e.wie!=='durch')return false;return'b'+L.e.nr},
 haltung:z=>{const{e,ms}=z.fs27,A=z.fs27a,s=regler(stufe(z)).s,b=1-s,D=dauer(e,s),rein=e.fern?1:sanft((ms+zw(95,150,s))/zw(80,120,s)),raus=1-sanft((ms-D*.55)/(D*.45)),g=zw(.62,.85,s)*rein*(e.fern?1:raus);
  let p=geduckt(z,z.a.block||z.a.guardTime>0?Math.max(g,.6*rein):g);
  if(e.art==='overhead'){p.t+=2.5*g;p.o=plus(p.o,-1,-6*g)}
  if(e.wie==='entgegen'){/* erst zurückgenommen, dann mit dem Bein in den Schlag hinein */const u=sanft((ms+110)/110)*(1-sanft((ms-90)/190));p.x+=4.5*u;p.l+=4*u;p.n+=.03*u;p.f=[p.f[0],p.f[1],p.f[2]+.3*u];p.r=[p.r[0]+4*u,p.r[1],p.r[2]]}
  if(e.wie==='ablenken'){/* Schulter und Schild drehen mit der Klinge weg, die Waffe kommt dahinter hervor */const u=sanft(ms/110)*(1-sanft((ms-190)/200)),auf=e.art==='slash'?-1:1;p.sq=zw(p.sq,.55,u);p.sb+=.42*auf*u;p.sv=[p.sv[0]+2*u,p.sv[1]];if(p.m){p.m=plus(p.m,4*s*u,-1*u);p.w=zw(p.w,-.1,s*u)}}
  if(e.wie==='durch'){/* der Schild wird weggerissen, der ganze Mann hinterher */const u=sanft(ms/70)*(1-sanft((ms-330)/290));p.o=[zw(p.o[0],zw(-6,4,s),u),zw(p.o[1],-40,u)];p.sb=zw(p.sb,-.95,u);p.sq=zw(p.sq,.6,u);p.sv=[zw(p.sv[0],-7,u),2*u];p.l-=3.5*u;p.n-=.035*u;if(p.m){p.m=[zw(p.m[0],9,u),zw(p.m[1],-60,u*b)];p.w=zw(p.w,-1.3,u*b)}}
  p=druck(z,p);p.l=Math.max(p.l,-7.5);p.n=Math.max(p.n,-.12);return frei(z,p)}});

// Zielt ein Schütze auf ihn? Dann bleibt der Schild oben, solange noch keiner nah ist
const ZIEL=new WeakMap();
function bedroht(z){const a=z.a;let q=ZIEL.get(a);if(!q||q.b!==M.s.battle||z.t<q.t)ZIEL.set(a,q={b:M.s.battle,t:-9,bis:-9});if(z.t-q.t>.08){q.t=z.t;if(z.abstand>95)for(const x of M.s.battle.actors)if(x.team!==a.team&&!x.down&&!x.g?.dead&&(x.target&&x.target.id||x.target)===a.id&&(x.fullDraw||x.wind>0||x.swing>0)&&M.weapon(x)?.ammo&&Math.hypot(x.x-a.x,x.y-a.y)>70){q.bis=z.t+.55;break}}return z.t<q.bis}
zug('schild-deckung',{rang:5,weich:.12,lauf:true,ellbogen:true,ziel:false,ausdruck:false,
 gilt:z=>{const a=z.a;if(!hebt(z)||imSchlag(z)||a.wind>0||a.swing>0||a.pendingStrike||a.fullDraw||a.reloadTimer>0||a.stun>0||a.warCry>0||M.woundCare?.(a)?.holding)return false;if(a.block||a.guardTime>0)return'd';return bedroht(z)?'z':false},
 haltung:z=>frei(z,druck(z,geduckt(z,z.a.block||z.a.guardTime>0?.78:1)))});

// ══════ Schildstoß ══════ [Tausendstel der Kampfuhr, Haltung], der Kampf trifft bei 220 von 440. o ist gegen die Grundhaltung gemessen, im Treffer sucht die Schildfläche den Gegner
const Q=o=>Object.assign({t:3,l:3,n:0,x:0,r:[10,0,0],f:[-10,0,.05],m:[14,-44],o:[19,-50],k:[0,0,0],w:-.5,sb:0,sq:1,sv:[3,0]},o),G0=Q({});
const STOSS={
 gerade:{name:'Buckel voran',stelle:'chest',K:[[0,G0],
  [95,Q({t:7,l:-2.5,n:-.035,x:-3,o:[9,-49],m:[17,-42],sv:[-6,0],f:[-12,0,0],r:[11,0,0],k:[.02,-.6,1]})],
  [165,Q({t:6,l:4,n:.01,x:3,o:[17,-51],m:[13,-41],sv:[1,0],r:[17,-2,-.1],f:[-13,0,.35],k:[0,-.4,.8]})],
  [220,Q({t:5,l:10,n:.06,x:7,o:[36,-53],m:[5,-41],sv:[9,0],r:[19,0,0],f:[-13,0,.6],k:[-.04,0,.8]})],
  [275,Q({t:6,l:11,n:.07,x:9,o:[37,-52],m:[3,-41],sv:[9,0],r:[19,0,0],f:[-13,0,.65],k:[-.04,.3,1]})],
  [390,Q({t:5,l:7,n:.03,x:5,o:[27,-51],m:[9,-43],w:-.3,sv:[6,0],r:[17,0,0],f:[-12,0,.35]})],[560,G0]]},
 kante:{name:'Kante ans Kinn',stelle:'neck',K:[[0,G0],
  [95,Q({t:10,l:1,n:0,x:-2,o:[12,-38],m:[17,-41],sb:.25,sq:.72,sv:[-4,2],r:[12,0,0],f:[-12,0,.05],k:[-.02,.6,2]})],
  [165,Q({t:9,l:5,n:.02,x:3,o:[20,-43],m:[13,-41],sb:-.1,sq:.5,sv:[2,1],r:[17,0,0],f:[-13,0,.4],k:[-.04,.4,1.4]})],
  [220,Q({t:3,l:9,n:.045,x:6,o:[33,-60],m:[5,-41],sb:-.38,sq:.42,sv:[8,-2],r:[18,0,0],f:[-13,0,.7],k:[.02,-.4,.2]})],
  [275,Q({t:2,l:9,n:.04,x:7,o:[32,-65],m:[4,-42],sb:-.5,sq:.42,sv:[8,-3],r:[18,0,0],f:[-13,0,.7],k:[.05,-.6,0]})],
  [390,Q({t:4,l:6,n:.02,x:4,o:[24,-57],m:[10,-43],w:-.35,sb:-.15,sq:.8,sv:[5,0],r:[16,0,0],f:[-12,0,.35]})],[560,G0]]},
 schulter:{name:'Schulter dahinter',stelle:'chest',K:[[0,G0],
  [95,Q({t:10,l:0,n:-.01,x:-4,o:[15,-47],m:[13,-41],sv:[1,1],r:[11,0,0],f:[-14,0,.1],k:[-.02,.6,2.4]})],
  [165,Q({t:11,l:7,n:.04,x:3,o:[19,-48],m:[10,-40],sv:[6,1],r:[18,-2,-.1],f:[-15,0,.45],k:[-.06,1.2,3]})],
  [220,Q({t:9,l:13,n:.09,x:10,o:[32,-50],m:[3,-40],sv:[10,0],r:[21,0,0],f:[-15,0,.75],k:[-.1,1.4,3]})],
  [290,Q({t:9,l:14,n:.1,x:13,o:[32,-49],m:[2,-40],sv:[10,0],r:[21,0,0],f:[-14,0,.75],k:[-.1,1.4,3]})],
  [420,Q({t:7,l:8,n:.04,x:7,o:[25,-49],m:[9,-42],w:-.35,sv:[7,0],r:[19,0,0],f:[-12,0,.4],k:[-.04,.6,1.6]})],[620,G0]]}};
const FELD=['t','l','n','x','w','sb','sq'],FELDER=['r','f','m','o','k','sv'];
function bei(K,ms){let i=0;while(i<K.length-2&&ms>K[i+1][0])i++;const[a,p]=K[i],[b,q]=K[i+1],u=kl((ms-a)/(b-a),0,1);
 // zwischen zwei Schlüsselbildern mit der Steigung der Nachbarn, ohne Überschwingen (wie kurve() im Kern, der kennt sb, sq und sv nicht)
 const vorn=K[i-1],nach=K[i+2],h=b-a,m=(x0,x1,x2,d0,d1)=>{const e=(x1-x0)/d0,f=(x2-x1)/d1;return e*f<=0?0:2*e*f/(e+f)},w=g=>{const y0=g(p),y1=g(q),s0=vorn?m(g(vorn[1]),y0,y1,a-vorn[0],h):0,s1=nach?m(y0,y1,g(nach[1]),h,nach[0]-b):0,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*y0+(u3-2*u2+u)*h*s0+(3*u2-2*u3)*y1+(u3-u2)*h*s1},o={};
 for(const k of FELD)o[k]=w(x=>x[k]);for(const k of FELDER)o[k]=p[k].map((_,j)=>w(x=>x[k][j]));return o}
const BASH=new WeakMap();
// Beginn, Ausführung und Uhr eines Stoßes: läuft mit shieldBashTimer, danach mit der Bilduhr aus
function stossVon(z){const a=z.a,t=a.shieldBashTimer||0,T=(M.T?.sbTime||.44);let q=BASH.get(a);if(q&&(z.t<q.t-.02||z.t-q.t>.6))q=null;if(t>0){if(!q||q.ende!=null||t>q.uhr+.02){nr++;const L=z.fs27a.stoss;q={nr,wie:N.schild.nurStoss||L[Math.floor(wuerfel(a,nr)*L.length)],wen:null};BASH.set(a,q)}q.ende=null;q.ms=(T-t)*1000;q.uhr=t;const p=a.pendingStrike;if(p&&p.kind==='shieldBash')q.wen=p.target&&p.target.id||p.target}
 else if(q){if(q.ende==null)q.ende=z.t;q.ms=T*1000+(z.t-q.ende)*1120}if(!q)return null;q.t=z.t;return q}
zug('schild-stoss',{rang:28,weich:.07,lauf:false,ellbogen:true,ziel:false,ausdruck:false,trotz:['shieldBashTimer'],
 gilt:z=>{if(!hebt(z)||!(z.a.shieldBashTimer>0)&&!BASH.has(z.a))return false;const q=stossVon(z);if(!q)return false;const K=STOSS[q.wie].K,s=z.schlag;if(q.ms>=K[K.length-1][0]+zw(110,0,regler(stufe(z)).s)||q.ende!=null&&(s&&!s.traf||z.a.block||z.fs27)){if(q.ende!=null)BASH.delete(z.a);return false}z.fs27s=q;return's'+q.nr},
 haltung:z=>{const q=z.fs27s,S=STOSS[q.wie],A=z.fs27a,l=stufe(z),r=regler(l),s=r.s,b=1-s,H=220,ms=q.ms,G=grund(z),T=lage(A,l,z.t,z.wurf(3)*6),E=Object.assign({},G,{o:T.o,sb:T.sb,sq:T.sq,sv:T.sv,m:G.m||NORM.m,w:G.w??NORM.w});
  // Der Anfänger holt weit und früh aus, der Könner kaum. Nach dem Treffer fällt der Anfänger seinem Schild hinterher
  const u=ms<H?ms:H+(ms-H)/zw(1.32,1,s),p=bei(S.K,ms<H?H*Math.pow(ms/H,zw(.8,1.12,s)):u),aus=ms<H?1+(zw(1.5,.62,s)-1)*(1-(ms/H)**3):1,o={};
  for(const k of FELD)o[k]=E[k]+(p[k]-G0[k])*aus;for(const k of FELDER)o[k]=E[k].map((v,j)=>v+(p[k][j]-(G0[k][j]))*(k==='r'||k==='f'?1:aus));
  const am=sanft((ms-120)/100)*(1-sanft((ms-300)/200));o.o=o.o.map((v,j)=>zw(v,p.o[j],am));if(ms>H){const n=Math.sin(Math.PI*kl((ms-H)/400,0,1))*b;o.x+=4*n;o.l+=3*n;o.t+=2.5*n;o.r=plus(o.r,6*n,0);o.o=plus(o.o,-2*n,7*n);o.sb+=.3*n;if(o.m)o.m=plus(o.m,-6*n,-7*n)}
  // Reicht der Arm nicht, macht er den Schritt; steht der Gegner zu nah, bleibt die Hüfte zurück
  const not=z.abstand-8-A.hw*(q.wie==='kante'?.6:1)-(p.o[0]+p.x),k=sanft((ms-60)/150)*(1-sanft((ms-290)/200));o.x+=kl(not,-10,12)*k;if(not>0)o.r=plus(o.r,Math.min(5,not*.4)*k,0);o.t=kl(o.t,0,15);
  if(!G.m){delete o.m;delete o.w;return o}
  // Die Waffe ist dabei im Weg: eine kurze zeigt neben der Hüfte schräg nach unten, eine lange lehnt an der Schulter nach hinten, nie quer vors eigene Gesicht
  const L=N.kern.spitze(z.w),weg=sanft(ms/110)*(1-sanft((ms-380)/170)),lang=L>44;if(L){frei(z,o);o.w=zw(o.w,lang?-1.85:.85,weg);if(lang)o.m=[zw(o.m[0],1,weg),zw(o.m[1],-43,weg)]}return o}});

// ══════ Die Schildhand, zuletzt gerechnet ══════ gerufen aus kern.js. art: 'block' die Hand hängt am Kontaktpunkt aus block-contact.js · 'stoss' die Schildfläche endet am Gegner
function hand(z,D){const L=z.fs27;if(D&&D.id==='schild-stoss'){const q=z.fs27s;return{art:'stoss',z,q,k:sanft((q.ms-140)/68)*(1-sanft((q.ms-250)/90))}}
 if(L&&D)return{art:'block',z,L,s:regler(stufe(z)).s};return null}
function fuehre(B,H,O,alt,sh){// O Hand aus der Haltung, alt Hand aus block-contact.js oder dem heutigen Bild
 const c=B.c,A=H.z.fs27a;
 if(H.art==='stoss'){if(!(H.k>0))return O;const v=M.s.battle.actors.find(x=>x.id===(H.q.wen??(H.z.a.target&&H.z.a.target.id||H.z.a.target)));if(!v||v.down||v.g&&v.g.dead)return O;const S=STOSS[H.q.wie],g=stelle(v,S.stelle);if(!g)return O;const p=B.vonBoden((g.x-c.X)/c.sx,(g.y-c.Y)/c.sy),kante=H.q.wie==='kante',x=p[0]-(kante?4:8)-A.hw*(kante?.5:.9),y=kante?p[1]+A.hh*.75:zw(O.y,p[1]+(A.hh>13?3:0),.6);return{x:O.x+(Math.max(x,sh.l.x+8)-O.x)*H.k,y:O.y+(y-O.y)*H.k}}
 const{e,ms}=H.L,s=H.s,plan=M.blockContact&&M.blockContact.planVon&&M.blockContact.planVon(H.z.a);
 /* der Schild liegt hinter dem Rumpf: im Block kommt er so weit nach vorn, dass man ihn sieht, und bei Schlägen von oben hoch genug. Die Klinge folgt ihm */const brust=sh.l.x+9-schulterVor(B),vorn=brust+9+A.hw*.62,hoch=sh.l.y-1-(16-A.hh*.35);
 let x=O.x,y=O.y;if(!e.fern&&plan&&(e.wie!=='durch'||ms<60)){
  if(e.f!==c.facing){e.f=c.facing;e.C=null}if(ms<=0||!e.C){e.C=[Math.max(alt.x,vorn),e.art==='overhead'?Math.min(alt.y,hoch):alt.y];const q=B.vor.gut&&e.von?B.vonBoden((e.von.x-c.X)/c.sx,(e.von.y-58*1-c.Y)/c.sy):null;if(q){const dx=alt.x-q[0],dy=alt.y-q[1],d=Math.hypot(dx,dy)||1;e.ri=e.art==='overhead'?[-.5,.86]:[Math.min(-.75,dx/d),kl(dy/d,-.3,.5)]}}
  // vor dem Kontakt führt block-contact.js, danach hält die Hand den Punkt und geht dann in die Deckung zurück
  const w=ms<=0?sanft((ms+130)/115):1-sanft((ms-zw(230,120,s))/zw(230,170,s)),C={x:e.C[0],y:e.C[1]};x=zw(O.x,C.x,w);y=zw(O.y,C.y,w)}
 const h=hin(e,ms,s);x+=h[0];y+=h[1];
 if(e.wie==='ablenken'&&ms>0){const u=sanft(ms/110)*(1-sanft((ms-180)/200)),auf=e.art==='slash'?-1:1;x+=2.5*u;y+=(auf<0?3.5:7)*auf*u*zw(.7,1,s)}
 if(e.wie==='entgegen'){const u=Math.sin(Math.PI*kl((ms-20)/210,0,1));x+=5*u;y-=1.5*u}
 return{x:Math.max(x,brust+(e.wie==='durch'?-12:11)),y:Math.min(y,-A.hh-4)}}
const schulterVor=B=>B.nun.p[19]||0;
// Wo der Schild wirklich gemalt ist: dort endet die Klinge des Schlägers
function gemalt(a,O){const p=M.blockContact&&M.blockContact.planVon&&M.blockContact.planVon(a),f=p&&p.Sf;if(!f)return;for(const k of['w','s'])if(f[k]&&f[k].toW)f[k].S=f[k].toW(O);p.S=f.w.S}
// Schlägt a auf einen Schild? k 0 bis 1: so weit liegt seine Klinge schon (und noch) am Rand
function klinge(a,s,z,D){const p=M.blockContact&&M.blockContact.schlagVon&&M.blockContact.schlagVon(a);if(!p||!p.shield||!p.will||s.traf!==p.done||s.traf&&Math.abs(jetzt()-p.tc-s.nach)>.1/* gehört zum Schlag davor */||!M.blockContact.ownsStrike(a))return null;
 // Winkel der Waffe im Treffer dieser Bewegung: von dort aus wird gemessen, damit die Klinge ihren Bogen behält und nicht unten herum kommt
 if(p.wh===undefined){const y=Object.create(z);y.schlag=Object.assign({},s,{bis:0,nach:0,traf:false});let h=null;try{h=D.haltung(y)}catch(e){}p.wh=h&&h.w!==undefined?h.w:null}return{p,s}}
// Lage der Klinge am Rand, sobald block-contact.js sie in diesem Bild gerechnet hat. Vom ersten solchen Bild bis zum Treffer wächst der Einfluss auf 1
function rand({p,s}){const Z=p.Z;if(!Z||Math.abs(Z.t-jetzt())>1e-6)return null;if(p.z0==null)p.z0=Math.max(.03,s.traf?.03:s.bis);return{x:Z.x,y:Z.y,w:Z.w,wh:p.wh,k:s.traf?1-sanft((s.nach-.2)/.2):sanft(1-(s.bis-.014)/p.z0)}}
N.schild={klinge,rand,ART,STOSS,vor,trage,hand,fuehre,gemalt,geduckt,von:a=>DA.get(a),stossVon:a=>BASH.get(a),beginn,stoss,nur:null,nurStoss:null};
})();
