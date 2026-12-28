// WAS DIE DATEI TUT: FS39 (NATUERLICH_FAHRPLAN.md): Kameraden und Verlierer nach dem letzten Schlag. Nur Bild, nur im Kampffenster von AT3, seit FS40 eingeschaltet, aus mit ?fs39=0.
// klopf (Schulterklopfen) · arm (Arm um die Schulter) · rempel (Schulter an Schulter, geht auch mit Schild) · stuetz (Verletzten stützen) · toter (um den Gefallenen versammeln, einer kniet) · hand (Handschlag mit dem Verlierer) · verlierer (hängender Kopf)
// So geht es: Sobald die Waffen ruhen (b.finale, im Boxring der Zustand celebrate), sucht takt() Leute, die ohnehin nebeneinander stehen (NAEHE), und stellt sie im Bild die letzten Schritte zusammen. Kampf, Zeiten und Orte in der Rechnung bleiben, wie sie sind.
// Bei zweien steht der Handelnde (Rolle A) immer etwas näher am Betrachter. Sein Arm liegt dann von selbst auf dem Rücken des anderen (Rolle B). Einzige Ausnahme ist ueber(): der Arm geht hinter dem Kopf des anderen durch.
// Hände, die jemanden berühren, werden aus dessen Haltung gerechnet (feld, lokal), darum rutschen sie nicht. Handelt nur, wer eine Hand frei hat; mit Schild und Waffe bleibt rempel.
// Wer gerade jubelt (natur/jubel), gehört dem Jubel. Der Vollstrecker eines Urteils verlässt seine Gruppe sofort. Auswahl aus Kennungen (eigener Darstellungszufall), kein Kampfzufall, nichts steht am Kämpfer.
// M.natur.gruppe: von(a) → {G, rolle, q} oder null · seit(G) Sekunden seit Beginn (unter 0 = noch auf dem Weg) · wunsch = Name einer Geste für Prüfstand und Tests · arten
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||!N.eb||N.gruppe)return;
const NAEHE=95,WEG=52/* so weit geht im Bild höchstens einer */,TEMPO=78,VOR=.1,GRUPPEN=3,VERLIERER=4,GROSS=60,PI=Math.PI;
const kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},auf=(v,a,d)=>sanft((v-a)/d),zwischen=(v,a,b,d=.25)=>auf(v,a,d)*(1-auf(v,b-d,d)),mix=(a,b,u)=>Array.isArray(a)?a.map((x,i)=>x+(b[i]-x)*u):a+(b-a)*u;
const wuerfel=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};
const heil=(g,L)=>L.every(k=>{const p=g.body[k];return!(p&&(p.missing||p.fracture))}),BEINE=['lt','rt','lsh','rsh','lf','rf'],ARM={nah:['rs','rua','rfa','rh'],fern:['ls','lua','lfa','lh']};

// ══════ Hände, Waffe, Maße ══════ hand = die freie Hand, 'nah' (vorn) oder 'fern' (hinten), null = keine frei
function zeug(a){const w=M.weapon(a),waffe=w.id!=='fist',schild=!w.twoHand&&!!M.usableShield?.(a),links=waffe&&w.hand==='l',T=N.kern.spitze(w);let hand=links?'nah':schild&&waffe?null:schild?'nah':'fern';if(hand&&!heil(a.g,ARM[hand]))hand=!waffe&&!schild&&heil(a.g,ARM[hand==='nah'?'fern':'nah'])?(hand==='nah'?'fern':'nah'):null;return{waffe,schild,links,T,lang:T>54,bogen:['bow','crossbow'].includes(w.id),hand}}
const mass=a=>{const B=N.kern.von(a),c=B&&B.c;if(c&&c.sx)return[Math.abs(c.sx),c.sy];const s=(a.g.height||180)/180*1.14*(a.renderScale||1);return[s,s]};
// Punkt der Figur (vor Neigung, Hüfte, Tiefe) ↔ Punkt im Feld. S = Platz eines Mannes in seiner Gruppe
const ortVon=S=>[S.a.x+S.v0[0]+S.dx,S.a.y+S.v0[1]+S.dy];
function feld(S,P,x,y){const n=P.n||0,c=Math.cos(n),s=Math.sin(n),[X,Y]=ortVon(S),m=mass(S.a);return[X+S.blick*m[0]*(c*x-s*y+(P.x||0)),Y+m[1]*(s*x+c*y+(P.t||0))]}
function lokal(S,P,q){const n=P.n||0,c=Math.cos(n),s=Math.sin(n),[X,Y]=ortVon(S),m=mass(S.a),x=(q[0]-X)/m[0]*S.blick-(P.x||0),y=(q[1]-Y)/m[1]-(P.t||0);return[c*x+s*y,-s*x+c*y]}
// Die freie Hand: ist es die hintere und greift sie wirklich zum anderen hinüber (k), kommt der Unterarm vor den eigenen Körper, der Oberarm bleibt dahinter (Regel 3)
const frei=(z,P,h,k=0,dreh=6)=>{if(z.J.hand==='nah')P.m=h;else{P.o=h;P.s=(P.s||0)+dreh*k;if(k>.3)P.vorn=true}return P};
const RUHT=z=>z.J.hand==='nah'?[15,-34]:[-13,-34];
// Waffe und Schild in Ruhe: 'haengt' Spitze unten vor ihm · 'schulter' geschultert, zeigt nach hinten oben · 'steil' aufrecht dicht am Mann
function trage(z,P,wie='haengt'){const j=z.J;let h=[15,-34],w=0;if(j.waffe){if(wie==='haengt'&&(j.lang||j.bogen||z.liegt))wie='steil';if(wie==='schulter'&&j.bogen)wie='steil';
  if(wie==='haengt'){h=[15,-33];w=Math.asin(kl(24/Math.max(20,j.T),.05,.95))}else if(wie==='schulter'){h=[-2,-41];w=j.lang?-2.12:-2.25}else{h=j.bogen?[12,-33]:[18,-42];w=j.bogen?-.6:-1.42}P.w=w}
 const l=P.l||0;if(j.links){P.o=[h[0]-2+l*.4,h[1]];P.m=[15+l*.3,-34]}else{P.m=[h[0]+l*.4,h[1]];P.o=j.schild?[6+l*.4,-41]:[-13+l*.4,-34]}return P}
const wild=z=>1.2-.045*kl(z.koennen&&z.koennen.eigen||5,1,10);                 // Anfänger übertreibt, der Veteran spart
function stand(z,o,wie){const s=z.wurf(3)*6,at=Math.sin(z.uhr*1.7+s),P=Object.assign({t:2-.5*at,l:1,n:0,x:.8*Math.sin(z.uhr*.9+s),k:[.02*Math.sin(z.uhr*.7+s),0,-.35*at],s:0,r:[8,0,0],f:[-8,0,.03]},o);if(o)for(const k of['r','f','k'])if(o[k])P[k]=o[k].slice();return trage(z,P,wie)}
// Die letzten Schritte zueinander, Füße im Takt des Wegs
function gang(z,S,P){const L=17,p=S.lauf/(2*L),rueck=S.dx*S.blick<0?-1:1,fuss=q=>{q-=Math.floor(q);if(q<.5)return[(L/2-q*2*L)*rueck,0,0];const u=(q-.5)*2;return[(-L/2+L*sanft(u))*rueck,-4.6*Math.sin(PI*u),.3*(1-u)]},r=fuss(p),f=fuss(p+.5),k=S.gehK;P.r=[8+(r[0]-5)*k,r[1]*k,r[2]*k];P.f=[-8+(f[0]+5)*k,f[1]*k,f[2]*k];P.t+=(1.4-2*Math.abs(Math.sin(p*2*PI)))*k;P.x+=1.4*k*Math.sin(p*2*PI);return P}

// ══════ Die Gesten ══════ je Rolle eine Haltung aus z.v (Sekunden). D = Abstand in Figurenmaß, gleich = beide schauen in dieselbe Richtung
const arten={};
// Wie B steht, brauchen beide: er selbst zum Malen, A für die Hand. Darum hängt es nur an der Uhr der Gruppe
const beide=(z,rolle)=>{const S=z.G.L.find(q=>q.rolle===rolle),y=Object.assign({},z,{a:S.a,J:S.J,q:S,wurf:n=>wuerfel(S.a.id+'|'+n),koennen:null});return{S,P:arten[z.G.art][rolle](y)}};
// Hand von A auf den Punkt (x, y) an B, soweit der Arm reicht
function fasst(z,P,x,y,k){const{S,P:Q}=beide(z,'B'),q=lokal(z.q,P,feld(S,Q,x,y));return frei(z,P,mix(RUHT(z),q,k),k)}

const HIEBE=[.5,.88,1.26];                                      // so oft klopft er
arten.klopf={titel:'Schulterklopfen',D:33,gleich:true,dauer:2.6,hand:true,
 A(z){const v=z.v,g=wild(z),P=stand(z,{l:3,n:.02},'schulter'),an=auf(v,.05,.35)*(1-auf(v,2.1,.4));let hoch=an;for(const h of HIEBE)hoch=v<h?hoch*Math.min(1,Math.abs(v-h)/.16):v<h+.3?Math.min(1,(v-h)/.2)*(h===HIEBE[2]?0:1):h===HIEBE[2]?0:hoch;hoch=sanft(hoch)*g;
  P.l+=4*an;P.k[0]+=.1*an+.06*zwischen(v,1.3,2,.2);P.t+=.8*an*(1-hoch);return hebe(z,fasst(z,P,z.J.hand==='nah'?-7:-5,-52.5,an),-7*hoch*an,-7.5*hoch*an)},
 B(z){const v=z.v,P=stand(z,{l:1.5},'haengt');let st=0;for(const h of HIEBE)if(v>h)st+=Math.exp(-8*(v-h))*Math.min(1,(v-h)*40);const um=zwischen(v,.75,2.3,.13);P.t+=2.2*st;P.l+=2.6*st;P.k[0]+=.12*st;P.k[2]+=.8*st;P.um=um;P.k[0]*=1-um;return P},
 miene:(r,v)=>r==='A'?(v<.4?'happy':'laugh'):v<.5?'focused':'happy'};
const hebe=(z,P,x,y)=>{const h=z.J.hand==='nah'?P.m:P.o;h[0]+=x;h[1]+=y;return P};

arten.arm={titel:'Arm um die Schulter',D:29,gleich:true,dauer:3.6,hand:true,fern:true,
 A(z){const v=z.v,an=auf(v,.05,.45),w=wiege(z),P=stand(z,{l:2.5,n:.012,t:2.4},'schulter'),dr=zwischen(v,.55,.95,.15);P.x+=2.2*w*an;P.n+=.012*w*an;P.l+=2.5*an+1.4*dr;P.k[0]+=.05*w*an-.12*zwischen(v,1.4,2.6,.3);return fasst(z,P,-4.5,-51.5,an)},
 B(z){const v=z.v,w=wiege(z)*auf(v,.05,.45),dr=zwischen(v,.55,.95,.15),jub=zwischen(v,1.35,2.75,.25)*(z.q.matt?0:1),P=stand(z,{l:1.5,t:2.4},'haengt');P.x+=2.2*w-1.8*dr;P.n+=.012*w-.018*dr;P.k[0]+=.05*w;P.um=zwischen(v,.35,1.3,.13);
  // Er reckt die Waffe oder die vordere Faust
  if(jub&&!z.J.links){P.m=mix(P.m,[19+P.l,-69+2*Math.sin(v*11)*jub],jub);if(z.J.waffe)P.w=mix(P.w,-1.25,jub);P.k[0]-=.16*jub}return P},
 miene:(r,v)=>v<.4?'happy':v<3?'laugh':'happy'};
const wiege=z=>Math.sin(2*PI*.42*Math.max(0,z.v-.4))*auf(z.v,.4,.6);

const STOSS=[.62,1.36];
arten.rempel={titel:'Schulter an Schulter',D:34,dauer:2.3,
 A:z=>rempel(z),B:z=>rempel(z),miene:(r,v)=>v<.5?'happy':v<1.6?'shout':'laugh'};
function rempel(z){const v=z.v,g=.75+.3*wild(z),P=stand(z,{l:1},'schulter');let vor=0,ab=0;for(const h of STOSS){vor+=v<h?sanft((v-h+.2)/.2):Math.exp(-7*(v-h));ab+=v<h?zwischen(v,h-.45,h-.05,.18):0;if(v>h)P.t+=1.8*Math.exp(-9*(v-h))*Math.sin(Math.min(PI,(v-h)*20))}
 vor=Math.min(1,vor);P.x+=(6.4*vor-3*ab)*g;P.n+=(.035*vor-.03*ab)*g;P.l+=-2*vor-ab;P.k[0]-=.16*vor;P.k[1]-=3.2*vor;P.r=[8+3*vor,0,0];P.f=[-8,0,.03+.2*vor];if(!z.J.waffe)P.m=mix(P.m,[12,-42],vor);return P}

arten.stuetz={titel:'Verletzten stützen',D:28,gleich:true,dauer:3.8,hand:true,fern:true,
 A(z){const v=z.v,an=auf(v,.05,.4),s=sackt(v),P=stand(z,{l:4,n:.03,t:3,r:[10,0,0],f:[-10,0,.08]},'schulter');P.t+=2.2*s;P.l+=1.5*s;P.x+=1.5*an;P.k[0]+=.14*an;return fasst(z,P,-3,-38,an)},
 B(z){const v=z.v,an=auf(v,.1,.6),s=sackt(v),at=Math.sin(z.uhr*3.1),P=stand(z,{l:3,t:3},'haengt');P.t+=(2.5+.6*at)*an+3.6*s;P.n-=.1*an;P.x+=2.5*an;P.l+=(.8*at-1)*an+2*s;P.k=[P.k[0]+(.34+.14*s)*an,2*an,(2.5+.6*at)*an];P.r=[9+3*an,-1.6*an*(1-s),.35*an];
  // Die Waffe wird zur Krücke
  if(z.J.waffe&&!z.J.links&&!z.J.bogen){const y=-kl(z.J.T*.94,24,41),w=Math.asin(kl((-y-P.t-1)/z.J.T,.3,.98));P.m=mix(P.m,[18+P.l*.5,y],an);P.w=z.J.lang?mix(-1.5,-1.4,an):mix(P.w,w,an);if(z.J.lang)P.m=[19,-46]}else if(!z.J.waffe)P.m=mix(P.m,[8+P.l*.6,-33],an);return P},
 miene:(r,v)=>r==='A'?'focused':'pain'};
const sackt=v=>v<1.5?0:zwischen((v-1.5)%2.6,0,.75,.28);

// ══════ Am Gefallenen ══════ einer kniet und legt ihm die Hand auf die Stirn, die anderen stehen still mit gesenktem Kopf
arten.toter={titel:'Um den Toten versammeln',dauer:4,
 K(z){const v=z.v,u=sanft((v-.15)/.6),at=Math.sin(z.uhr*1.6),P=stand(z,{l:1},'steil');P.t=mix(P.t,14.8+.4*at,u);P.l=mix(P.l,9-.5*at,u);P.n=.045*u;P.k=[.36*u+.03*at*u,1.8*u,3*u];const heb=u>0&&u<1?-2.2*Math.sin(PI*u):0;P.r=mix([8,0,0],[10,0,0],u);P.f=mix([-8,0,.03],[-15,0,1.2],u);P.f[1]+=heb;
  if(z.J.waffe&&!z.J.links){P.m=mix(P.m,[23,-35],u);P.w=mix(P.w,-1.2,u)}
  if(z.J.hand){const g=z.G.g;let c=z.G.stirn;if(!c){try{c=N.kern.stelle(g,'head')}catch(e){}c=z.G.stirn=c&&isFinite(c.x)?[c.x,c.y-5]:[g.x,g.y-9]}const q=lokal(z.q,P,c),nah=z.J.hand==='nah',sx=P.l+(nah?9:-3),d=Math.hypot(q[0]-sx,q[1]+49)||1,k=Math.min(1,25/d);frei(z,P,mix(RUHT(z),[sx+(q[0]-sx)*k,-49+(q[1]+49)*k],auf(v,.6,.6)),auf(v,.6,.6))}return P},
 S(z){const v=z.v,an=auf(v,.15,.8),at=Math.sin(z.uhr*1.4+z.wurf(2)*6),nick=zwischen(v,1.9,2.7,.3),P=stand(z,{l:2,t:2.2},'steil');P.t+=.5*an+.4*at;P.l+=3*an-.4*at+nick;P.k=[(.4+.03*at+.1*nick)*an,2*an,(3+.4*at)*an];if(z.J.waffe&&!z.J.links){P.m=[21+P.l*.3,-37+2*an];P.w=-1.42+.2*an}
  // Faust auf die Brust
  if(z.J.hand==='fern'){const k=auf(v,.7,.5);if(k>0){P.o=mix(P.o,[10+P.l*.6,-45],k);P.vorn=k>.35;P.s=5*k}}else if(z.J.hand==='nah')P.m=mix(P.m,[7+P.l*.6,-45],auf(v,.7,.5));return P},
 miene:(r,v)=>'tired'};

// ══════ Handschlag nach gutem Kampf ══════ beide hinteren Hände, die Waffen ruhen auf der Schulter
const GRIFF=.8;
arten.hand={titel:'Handschlag nach gutem Kampf',D:47,dauer:3,hand:true,
 A:z=>schlag(z,0),B:z=>schlag(z,.22),miene:(r,v)=>r==='A'?(v<.6?'focused':'happy'):v<1.2?'tired':'focused'};
function schlag(z,spaet){const v=z.v,an=auf(v,.05+spaet,GRIFF-.05-spaet)*(1-auf(v,2.25,.45)),sch=zwischen(v,GRIFF+.05,1.95,.15)*Math.sin(2*PI*2.6*(v-GRIFF)),nick=zwischen(v,1.85+spaet,2.6+spaet,.3),P=stand(z,{l:1},'schulter');P.l+=5*an+1.5*nick;P.n+=.02*an;P.t+=.5*Math.abs(sch);P.k[0]+=.05*an+(spaet?.3:.17)*nick;P.k[2]+=(spaet?1.6:.8)*nick;if(spaet){P.k[0]+=.12*(1-an);P.t+=1}
 // Griffpunkt im Feld: Mitte zwischen beiden, für beide derselbe
 const[a,b]=z.G.L.map(ortVon),m=(mass(z.G.L[0].a)[1]+mass(z.G.L[1].a)[1])/2,q=[(a[0]+b[0])/2-z.q.blick*2.2,(a[1]+b[1])/2-m*(45-2.6*sch)];return frei(z,P,mix(RUHT(z),lokal(z.q,P,q),an),an,7)}

// ══════ Der Verlierer ══════ allein: Kopf hängt, Schultern sinken, dazu eine von drei Regungen
arten.verlierer={titel:'Verlierer mit hängendem Kopf',dauer:4.4,
 V(z){const u=z.v,v=u<0?0:u%4.4,an=auf(u,0,.7),g=wild(z),at=Math.sin(z.uhr*1.5+z.wurf(2)*6),j=z.J,w=z.q.regung,P=stand(z,{t:2,l:2},'haengt');P.t+=(2.4+.7*at)*an;P.l+=(4.5-.6*at)*an;P.n+=.03*an;P.k=[(.44+.03*at)*an,2.4*an,(3.6+.5*at)*an];P.r=[7,0,0];P.f=[-7,0,.03];
  if(j.waffe&&!j.links)if(j.lang){P.m=[16,-39+3*an];P.w=-1.42}else if(!j.bogen&&!z.liegt){P.m=[13+P.l*.3,-29];P.w=mix(P.w,Math.asin(kl(24/Math.max(26,j.T),.1,.9)),an)}
  if(!j.links)P.o=j.schild?[4+P.l*.4,-41+5*an]:[-8+P.l*.4,-30];
  if(w===0){// tritt in den Sand
   const h=zwischen(v,1.5,2.7,.2),q=v<1.95?-sanft((v-1.5)/.4):v<2.15?-1+2.3*sanft((v-1.95)/.2):1.3-1.3*sanft((v-2.15)/.5);if(h){P.r=[7+10*q*g*h,-2.6*h*Math.abs(q)-.5*h,-.25*q*h];P.n-=.02*q*h}}
  else if(w===1){// schüttelt den Kopf
   const h=zwischen(v,1.2,3,.3)*Math.sin(2*PI*1.25*(v-1.2))*g;P.k[1]+=2.6*h;P.k[0]+=.05*h}
  else{// sieht zum Himmel, seufzt, sackt wieder zusammen
   const h=zwischen(v,1.1,2.5,.5),s=zwischen(v,2.35,3.2,.3);P.k[0]-=.78*h;P.k[1]-=2.5*h;P.k[2]-=3.6*h;P.l-=5*h;P.n-=.04*h;P.t-=2*h-1.6*s}
  return P},miene:(r,v)=>'tired'};

const unter=n=>n!=='armN'&&n!=='kopf'&&n!=='vorn';
// ══════ Wer mit wem? ══════
let Z=null;/* {b, uhr, plan nächste Suche, S: Map Kämpfer → Platz, G: Gruppen, ort: Map Kämpfer → wo er danach stehen bleibt, zuletzt} */
const mensch=a=>!a.fs43/* Ringrichter, Betreuer */&&a.g&&a.g.body&&a.g.appearance&&!a.lion&&!a.rex&&!a.hahn&&!a.dog&&!a.D,liegt=a=>!!(a.down||a.g&&a.g.dead),jubelt=a=>!!(N.jubel&&N.jubel.von(a)||N.ende&&N.ende.tut(a)/* FS32: er zieht noch die Waffe heraus und macht sie sauber */),box=b=>!!b.actors[0].riemen;
const steht=a=>mensch(a)&&!liegt(a)&&!(a.fallTimer>0||a.kneeTimer>0||a.netTimer>0||a.wind>0||a.swing>0)&&!['fallen','crawl','rising','mercy','execute'].includes(a.state)&&!M.battleHidden?.(a);
const jetzt=a=>{const B=N.kern.von(a);return[a.x+(B&&B.vx||0),a.y+(B&&B.vy||0)]},siegerVon=b=>b.finale?b.finale.winner:(b.actors.find(a=>a.state==='celebrate')||{}).team;
const wund=a=>M.health(a.g)<62||a.g.blood<52||!!(M.legImpairment&&Math.max(M.legImpairment(a.g,'l'),M.legImpairment(a.g,'r'))>.3);
function strecke(g){let x0=1e9,x1=-1e9;for(const k of['head','chest','belly','lf','rf']){let p=null;try{p=N.kern.stelle(g,k)}catch(e){}if(p&&isFinite(p.x)&&Math.abs(p.x-g.x)<130){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x)}}return x1<x0?[g.x-45,g.x+45]:[x0-5,x1+5]}
const HELM=18;/* so weit ragt der Helm über die Mitte des Kopfs hinaus */
const grenzen=b=>box(b)?[890,1190]:[46,(b.width||1040)-46];
// Ist der Platz frei? Niemand steht dort, und er steht in keinem Liegenden
function platz(b,x,y,nicht){const[l,r]=grenzen(b);if(x<l||x>r)return false;return!b.actors.some(q=>{if(nicht.includes(q)||!q.g)return false;if(liegt(q)){if(q.g.bisected||Math.abs(q.y-y)>=13)return false;const s=strecke(q);return x>s[0]-8&&x<s[1]+8}const S=Z.S.get(q),p=S?ortVon(S):jetzt(q);return Math.hypot(x-p[0],(y-p[1])*1.6)<34})}
function dazu(G,a,rolle,x,y,blick){const v0=jetzt(a);v0[0]-=a.x;v0[1]-=a.y;const dx=x-a.x-v0[0],dy=y-a.y-v0[1],d=Math.hypot(dx,dy);const S={G,a,rolle,v0,dx,dy,d,blick,weg:d>2?Math.max(.28,d/TEMPO+.1):0,lauf:0,gehK:0,J:zeug(a),matt:wund(a),regung:Math.floor(wuerfel(a.id+'|regung|'+Z.b.id)*3)};G.L.push(S);G.weg=Math.max(G.weg,S.weg);return S}
function neu(art,g){return{art,g:g||null,L:[],ab:Z.uhr,weg:0}}
const nimm=G=>{Z.G.push(G);for(const S of G.L){Z.S.set(S.a,S);Z.ort.delete(S.a)}return true};
// Zwei nebeneinander: A links oder rechts von B, etwas näher am Betrachter
function paar(b,art,A,B){const q=arten[art],p=jetzt(A),r=jetzt(B);if(Math.hypot(p[0]-r[0],(p[1]-r[1])*1.4)>NAEHE)return false;const s=(r[0]-p[0]||(wuerfel(A.id+B.id)<.5?-1:1))>0?1:-1,D=q.D*(mass(A)[0]+mass(B)[0])/2,mx=(p[0]+r[0])/2,my=(p[1]+r[1])/2;
 for(const o of[0,17,-17]){const xa=mx-s*D/2,xb=mx+s*D/2,ya=my+o+4,yb=my+o-4;if(Math.hypot(xa-p[0],ya-p[1])>WEG||Math.hypot(xb-r[0],yb-r[1])>WEG||!platz(b,xa,ya,[A,B])||!platz(b,xb,yb,[A,B]))continue;const G=neu(art);dazu(G,A,'A',xa,ya,s);dazu(G,B,'B',xb,yb,q.gleich?s:-s);return nimm(G)}return false}
function versammeln(b,g,leute){const[x0,x1]=strecke(g),kopf=N.kern.stelle(g,'head'),links=kopf&&kopf.x<(x0+x1)/2,w=20*mass(leute[0])[0],K=/* am Kopf · an den Füßen · hinter dem Knienden. Nie hinter dem Körper, sonst stünde er im Bild auf ihm (Regel 5) */[[links?x0-w*.75-HELM:x1+w*.75+HELM,g.y+4,links?1:-1],[links?x1+w:x0-w,g.y+2,links?-1:1],[links?x0-w*1.95-HELM:x1+w*1.95+HELM,g.y-13,links?1:-1]],G=neu('toter',g),da=[];
 for(const a of leute){if(da.length>=3)break;const p=jetzt(a),L=K.map((k,i)=>[k,i,Math.hypot(k[0]-p[0],k[1]-p[1])]).filter(([k,i,d])=>!da.includes(i)&&d<=NAEHE&&platz(b,k[0],k[1],leute.concat(g))).sort((s,t)=>s[2]-t[2]);if(!L.length)continue;const[k,i]=L[0];da.push(i);dazu(G,a,'S',k[0],k[1],k[2]).stelle=i}
 for(const S of G.L.slice().sort((p,q)=>p.stelle-q.stelle))if(S.stelle<2&&heil(S.a.g,BEINE)){S.rolle='K';break}      // wer am Kopf steht, kniet
 return G.L.length?nimm(G):false}
const kannHand=(a,fern)=>{const h=zeug(a).hand;return fern?h==='fern':!!h};
// Berühren sich zwei schon, bevor sie zusammenrücken, darf die Reihenfolge nicht mehr springen (Regel 6). Dann geht nur, was zur gemalten Reihenfolge passt: nichts von A liegt unter dem Rumpf von B, und sein Arm nicht über dessen Kopf
const TEILE=['hinten','armF','beinF','guert','rumpf','beinN','rock','mantel','foreF','kopf','armN','vorn'],passt=(A,B)=>{const g=N.eb.gemerkt;for(const p of TEILE)for(const q of TEILE){const w=g(A,p,B,q);if(w&&(q==='kopf'&&unter(p)?w>0:w<0&&!(unter(p)&&!unter(q))))return false}return true};
function plane(b){Z.plan=Z.uhr+.7;const f=b.finale,sieger=siegerVon(b);if(sieger===undefined||b.actors.length>GROSS)return;const W=x=>wuerfel(b.id+'|'+x),nurFuer=G.wunsch,will=n=>!nurFuer||nurFuer===n,frei=a=>steht(a)&&!Z.S.has(a)&&!jubelt(a)&&!N.angst?.hat(a)/* FS38: wer aufgibt, gehört angst.js */&&!(f&&f.executor===a.id),paare=()=>Z.G.filter(g=>g.art!=='verlierer').length,voll=()=>paare()>=GRUPPEN||!!N.regie&&!nurFuer&&!N.regie.frei()/* FS40: höchstens zwei große Gesten zugleich */;
 const S=b.actors.filter(a=>a.team===sieger&&a.state==='celebrate'&&frei(a)),V=b.actors.filter(a=>a.team!==sieger&&frei(a)&&a.state!=='celebrate'),noch=L=>L.filter(a=>!Z.S.has(a)),nah=(L,a)=>noch(L).filter(q=>q!==a).sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y));
 // Handschlag nur nach gutem Kampf: er hat gedauert, und keiner hält sich kaum noch auf den Beinen
 if(will('hand'))for(const v of V){if(voll())break;if(!kannHand(v)||!nurFuer&&(b.time<12||M.health(v.g)<35||W('hand'+v.id)>.7))continue;for(const s of nah(S,v).slice(0,2))if(kannHand(s)&&paar(b,'hand',s,v))break}
 if(will('toter'))for(const g of b.actors){if(paare()>=GRUPPEN)break;if(!g.g||!g.g.dead||g.g.bisected||!mensch(g)||Z.G.some(q=>q.g===g))continue;const L=nah(g.team===sieger?S:V,g).filter(a=>Math.hypot(a.x-g.x,a.y-g.y)<NAEHE+15);if(L.length)versammeln(b,g,L.slice(0,3))}
 if(will('stuetz'))for(const w of S.concat(V)){if(voll())break;if(Z.S.has(w)||!nurFuer&&!wund(w))continue;for(const h of nah(S.includes(w)?S:V,w).slice(0,3))if((nurFuer||!wund(h))&&kannHand(h,true)&&passt(h,w)&&paar(b,'stuetz',h,w))break}
 for(const L of[S,V])for(const a of L){if(voll())break;if(Z.S.has(a))continue;for(const q of nah(L,a).slice(0,2)){if(L===V&&!nurFuer)break;const ja=(A,B)=>kannHand(A)&&passt(A,B),[A,B]=ja(a,q)&&!(ja(q,a)&&W('wer'+a.id)<.5)?[a,q]:[q,a],arm=ja(A,B)&&kannHand(A,true),w=W('art'+A.id);const K=nurFuer?nurFuer!=='rempel'&&!ja(A,B)?[]:[nurFuer]:!ja(A,B)?['rempel']:arm&&w<.45?['arm','klopf']:w<.8?['klopf']:['rempel'];
   if(K.some(k=>['klopf','arm','rempel'].includes(k)&&(!arten[k].hand||kannHand(A,arten[k].fern))&&paar(b,k,A,B)))break}}
 if(will('verlierer'))for(const a of noch(V)){if(Z.G.filter(g=>g.art==='verlierer').length>=VERLIERER)break;const p=jetzt(a),s=b.actors.filter(q=>q.team===sieger&&!liegt(q)).sort((q,r)=>Math.hypot(q.x-p[0],q.y-p[1])-Math.hypot(r.x-p[0],r.y-p[1]))[0],g=neu('verlierer');dazu(g,a,'V',p[0],p[1],s&&Math.abs(s.x-p[0])<140?(s.x>p[0]?-1:1):Math.cos(a.a||0)>=0?1:-1);nimm(g)}}
const seit=g=>Z.uhr-g.ab-VOR-g.weg;
function loese(g){for(const S of g.L){if(Z.S.get(S.a)!==S)continue;const p=versatz(S.a);Z.ort.set(S.a,{x:p[0],y:p[1],blick:S.blick});Z.S.delete(S.a)}Z.G=Z.G.filter(q=>q!==g)}
const gilt=a=>{if(!Z||Z.b!==M.s.battle)return null;const S=Z.S.get(a);return S&&!jubelt(a)?S:null};
const rest=a=>Z&&Z.b===M.s.battle&&!liegt(a)&&a.state==='celebrate'&&!(Z.b.finale&&Z.b.finale.executor===a.id)&&Z.ort.get(a)||null;
function takt(dt){const b=M.s.battle;if(!b||!b.finale&&!(box(b)&&b.actors.some(a=>a.state==='celebrate'))){Z=null;return}if(!Z||Z.b!==b)Z={b,uhr:0,plan:0,S:new Map(),G:[],ort:new Map()};
 const f=b.finale;Z.uhr+=kl(dt||0,0,.1)*(M.injuryShots?.frozen||b.paused?0:(M.kinoCam?.slow||1)*(box(b)?M.s.options.speed||1:1));
 // Wer jubeln, vollstrecken oder umfallen muss, verlässt die Gruppe, dann löst sie sich auf
 for(const g of Z.G.slice())if(g.L.some(S=>jubelt(S.a)||liegt(S.a)||f&&f.executor===S.a.id||['mercy','execute'].includes(S.a.state)))loese(g);
 if(Z.uhr>=Z.plan)plane(b);
 for(const S of Z.S.values()){const u=Z.uhr-S.G.ab-VOR;if(S.weg){S.lauf=S.d*weg(u/S.weg);S.gehK=sanft(u/.1)*(1-sanft((u-S.weg+.14)/.18))}}}
const weg=u=>{u=kl(u,0,1);return u*u*(3-2*u)*.55+u*.45};
function versatz(a){const S=gilt(a);if(!S){if(N.jubel&&N.jubel.versatz(a))return null;const r=rest(a);return r?[r.x,r.y]:null}const e=S.weg?weg((Z.uhr-S.G.ab-VOR)/S.weg):1;return[S.v0[0]+S.dx*e,S.v0[1]+S.dy*e]}

// ══════ Anschlüsse ══════
N.kern.zug('gruppe',{rang:95,weich:.28,platz:false,ziel:false,ausdruck:false,lauf:true,beine:true,trotz:['celebrate','finisher','riseHold','postKickPose','shieldBashTimer','sandKick'],
 gilt(z){const S=gilt(z.a);if(!S)return false;const v=seit(S.G);return S.G.art+S.rolle+(v<0?'|kommt':'')},
 haltung(z){const S=gilt(z.a);z.q=S;z.G=S.G;z.J=S.J;z.uhr=Z.uhr;z.v=seit(S.G);z.wurf=n=>wuerfel(z.a.id+'|'+n);z.liegt=Z.b.actors.some(x=>liegt(x)&&Math.abs(x.y-z.a.y)<50&&Math.abs(x.x-z.a.x)<120);
  if(z.v<0){const w=S.rolle==='A'||['hand','rempel'].includes(S.G.art)?'schulter':S.rolle==='B'?'haengt':'steil',P=stand(z,null,w);return S.weg?gang(z,S,P):P}return arten[S.G.art][S.rolle](z)}});
{const p0=M.presentationStep;M.presentationStep=function(dt){const r=p0&&p0.apply(this,arguments);try{takt(dt)}catch(e){stopp(e)}return r};if(p0&&p0.at3)M.presentationStep.at3=p0.at3}
const stopp=e=>{console.error('FS39 abgeschaltet:',e);G.fehler=e;N.kern.ohne('gruppe');Z=null;G.takt=()=>{};aus=true};let aus=false;
if(M.fallFx&&M.fallFx.busy){const b0=M.fallFx.busy;M.fallFx.busy=function(a){const S=gilt(a);return!!S&&!(N.regie&&(S.G.art==='verlierer'||S.G.art==='toter')&&seit(S.G)>1.3)/* FS40: wer nur noch still steht, kommt aus dem Zwischenbild, das spart Zeit */||b0.apply(this,arguments)}}      // jedes Bild frisch gemalt, sonst ruckelten die beiden gegeneinander
const G=N.gruppe={arten,von:gilt,seit,versatz,wunsch:null,fehler:null,zeug,takt:dt=>{try{takt(dt)}catch(e){stopp(e)}},stand0:()=>Z,neu(){Z=null},laeuft:()=>!!(Z&&Z.b===M.s.battle&&Z.S.size),
 wende(a){const S=gilt(a),r=S||(N.jubel&&N.jubel.versatz(a)?null:rest(a));if(!r)return 0;const geht=S&&seit(S.G)<0&&S.d>24&&Math.abs(S.dx)>16?Math.sign(S.dx):r.blick,soll=geht>0?.16:PI-.16;return Math.atan2(Math.sin(soll-(a.a||0)),Math.cos(soll-(a.a||0)))||1e-9},
 miene(a){const S=gilt(a);if(!S)return null;const v=seit(S.G),q=arten[S.G.art];return v<0?(['toter','verlierer'].includes(S.G.art)?'tired':'focused'):q.miene(S.rolle,v)},
 einhand:a=>{const S=gilt(a);return!!S&&S.G.art!=='verlierer'},
 // Drunter und drüber in der Gruppe (gefragt aus ebenen.js): +1 = Teil p von a liegt über Teil q von b, 0 = es gilt die Tiefe im Feld
 ueber(a,p,b,q){const S=gilt(a),T=gilt(b);if(!S||!T||S.G!==T.G)return 0;const g=S.G.art;
  if(g==='arm'||g==='klopf'||g==='stuetz'){if(S.rolle==='A'&&S.J.hand==='fern'&&unter(p)&&!unter(q))return-1;if(T.rolle==='A'&&T.J.hand==='fern'&&unter(q)&&!unter(p))return 1;return S.rolle==='A'?1:-1}
  if(g==='hand'){const h=(X,n)=>X.J.hand==='fern'?n==='armF'||n==='foreF':n==='armN',x=h(S,p),y=h(T,q);if(x!==y)return x?1:-1;return S.rolle==='A'?1:-1}
  return 0}};
})();
