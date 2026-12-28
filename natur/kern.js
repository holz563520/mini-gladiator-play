// WAS DIE DATEI TUT: FS3 (NATUERLICH_FAHRPLAN.md): Bewegungskern für natürliche Kampfbewegungen (M.natur.kern). Nur Bild, nur im Kampffenster von AT3, seit FS10 für Faustkämpfer, seit FS19 für alle eingeschaltet, aus mit ?fs3=0.
// Selbst zeigt der Kern nichts: Jede Bewegung meldet sich aus ihrer eigenen Datei an (dist/natur/*.js). Ohne laufende Bewegung malt arena.js genau wie bisher.
//
// M.natur.kern.zug('name',{…}) meldet eine Bewegung an:
//   gilt(z)      → falsch (gilt gerade nicht) oder ein Schlüssel (Zahl, Wort). Ändert sich der Schlüssel, beginnt die Bewegung neu. {links:true, key:…} = die hintere Hand schlägt
//   haltung(z)   → Haltung für diesen Augenblick (siehe unten), null = heutiges Bild. Bei links wird sie danach von selbst getauscht
//   rang         höhere Zahl gewinnt (Vorschlag: Deckung 0, Schlag 20, Getroffen 30) · weich  Sekunden zum Überblenden (Vorgabe .16)
//   lauf:true    Arme und Rumpf auch beim Gehen (Beine bleiben dann die heutigen) · trotz:['stagger'] gilt auch in Zuständen, in denen sonst das heutige Bild bleibt (SPERRE)
//   schneide(z)  FS20: wahr = trifft mit der Schneide statt mit der Spitze, der gezeichnete Winkel der Klinge bleibt dabei möglichst erhalten · wende(a, schlag)  FS20: 0 bis 1, so weit hat er sich um sich selbst gedreht (arena.js malt ihn dann wirklich von der Seite und von hinten)
//   bremst:true  FS20: nach dem Treffer ragt die Spitze nicht hinter der getroffenen Stelle heraus
//   ellbogen:true  FS20: liegt eine Hand hinter der Schulter, zeigt der Ellbogen nach hinten unten statt vors Gesicht
//   schneide(z) als Zahl  FS23: trifft nur mit dem Stück der Waffe ab diesem Anteil ihrer Länge (Axtkopf) · zielt  FS23: so viele Sekunden vor dem Treffer beginnt das Zielen (Vorgabe .13)
//   steckt(z)    FS23: {bis, weg} oder null: so viele Sekunden nach dem Treffer klebt die Waffe an der Stelle, dann löst sie sich in weg Sekunden
//   zweihand(z)  FS23: wahr = beide Hände am Stiel, die hintere 9 Punkte dahinter. Gezielt wird nur so weit, wie beide Arme reichen
//   anker(z)     FS23: null oder {x, y, k, am}: der Stiel liegt beim Anteil am seiner Länge auf diesem Punkt im Feld (eingehakt am Schild; zeigt:true FS26 = der Stiel dreht sich dorthin), auch wenn die Arme sonst block-contact.js gehörten. Den heruntergerissenen Schild des anderen meldet N.axt.riss(a)
//   stich:true   FS25: beim Zielen bleibt die Hand auf der Höhe, auf der sie gezeichnet ist (Hüfte, Kopf), und die Waffe dreht sich zur Stelle. Ohne das kommt jeder Stich aus der Schulter
//   ende(z)      FS25: Zahl = getroffen wird mit dem hinteren Ende der Waffe, so viele Punkte hinter der Hand (Schaftstoß)
//   stich(z), ende(z) mit zweihand  FS22: stich darf auch eine Frage an z sein; beim Stoß mit zwei Händen reicht auch die hintere bis an den Griff · wendeNach:true  FS22: wende(a, schlag) gilt auch nach dem Treffer (schlag.nach > 0)
//   griff:true  FS22: beide Hände werden im gemalten Bild genau auf den Griff gesetzt, 9 Punkte auseinander
//   v  FS22 (in der Haltung): Länge der gemalten Waffe, 1 wie immer, kleiner = sie zeigt schräg zum Betrachter hin oder von ihm weg. Im Treffer immer 1 · q  FS22: freier Wert, läuft durch kurve() mit (Neigung des Kreises, zweihand.js)
//   wurf  FS29 (in der Haltung): {leer} die Waffenhand ist leer, bis er die nächste Waffe geholt hat (wurf.js)
//   sb, sq, sv  FS27: Lage des Schilds und Schulter des Schildarms (Anleitung oben in schild.js). Der Schildarm (o) wird in jeder Bewegung mit Schild von N.schild.trage gesetzt
//   FS30: Klinge an Klinge (parade.js): N.parade.kreuzung(z, D) gibt den gemeinsamen Punkt, N.parade.kreuz Hand und Winkel dazu; N.parade.mitten färbt den eigenen Schlag kurz nach der Abwehr
//   ausdruck:false  FS34: diese Bewegung bringt ihre Stimmung selbst mit, die Färbung aus haltung.js bleibt weg
//   imLauf(z, P)  FS35: gilt auch im neuen Gehen (at3/kampflauf/gehen.js). Gibt {arme: Haltung nur mit m, o, w …, farbe: Färbung wie in haltung.js für Kopf und Vorlage}
//   eigenerSchild:true  FS35: die Haltung bringt die Lage des Schilds selbst mit (sb, sq, sv, o), schild.js legt nichts darüber
//   versatz(z)   FS7: [x, y] im Figurenmaß, so weit neben der Mitte der Trefferstelle landet die Faust (Kinn statt Nase) · beine:true  FS7: die Beine der Haltung gelten auch, wenn er sich dabei noch bewegt (Tritt)
//   daneben(z)   FS6: wahr = der Schlag ging vorbei, die Faust löst sich sofort von der Trefferstelle
//   ziel:false   nicht von selbst auf die Trefferstelle zielen · platz:false  Vorlage nicht kürzen, wenn der Gegner sehr nah steht (PLATZ)
//   FS57 (Handgemenge, nur wo window.FS57 gesetzt ist): sehr nah rücken beide im Bild auseinander (px, py im Stand, steckt in B.vx und B.vy), die Köpfe weichen einander aus, die ruhende Waffe weicht dem eigenen Gesicht. z.abstand ist der gemalte Abstand
// Haltung im Figurenmaß, Blick nach rechts, Boden bei 0, wie tools/fs-skizze/posen.js:
//   t Körper tiefer · l Vorlage der Brust · n Neigung des ganzen Körpers · x Hüfte nach vorn · r, f vorderer und hinterer Fuß [x, y, Zehe] · m, o vordere und hintere Hand [x, y] · k Kopf [drehen, x, y] · w Winkel der Waffe (freiwillig)
//   s  FS5: Drehung der Schultern (freiwillig, 0 = wie immer): über 0 kommt die hintere Schulter so weit nach vorn und die vordere geht zurück, unter 0 umgekehrt
//   um FS8: Gesicht vom Gegner weggedreht (freiwillig), 0 bis 1, .5 ist ganz schmal, 1 schaut er nach hinten
//   e  FS6: {r, l} Beugung des Ellbogens (freiwillig, nach kurve() selbst setzen): 1 nach unten wie immer, 0 zum Betrachter, −1 nach oben (Haken)
//   vorn:true  die hintere Hand greift vor den eigenen Körper (freiwillig, nach kurve() selbst setzen). Sonst liegt der hintere Arm samt Hand hinter Rumpf und Kopf und ist nur zu sehen, wo er darüber hinausragt
//   g  FS25: der Schaft gleitet durch die andere Hand (freiwillig, nur rechts geführt): so viele Punkte vor der Waffenhand greift sie. Reicht ihr Arm nicht, rutscht sie am Schaft, bis er reicht (dazu vorn:true)
//   d  FS26 (nur Hellebarde): der Schaft rückt in der Waffenhand so viele Punkte vor (über 0, sie greift weit hinten, großer Radius) oder zurück (unter 0, kurz gefasst). Zielen und Spitze rechnen damit
//   schneide(z) als {von, bis, am, fest}  FS26: trifft zwischen diesen Anteilen der Länge, am liebsten bei am (fest: möglichst genau dort) · N.hellebarde.riss(a, 'r'|'l')  FS26: so weit wird ihm ein Bein weggezogen
//   Hellebarde mit g  FS26: beide Hände liegen immer genau auf dem Schaft, auch wenn sie von hinter der Waffenhand nach vorn wandern
//   el FS28: {x, y, k} Ellbogen des hinteren Arms neben der Schulter, k = wie sehr · fern FS28: Bogen und Armbrust (Anleitung oben in bogen.js)
//   Fehlt etwas, bleibt dort das heutige Bild.
// z = {a, w Waffe, t Bilduhr, seit Sekunden seit Beginn der Bewegung, geht, vor/tief Blickrichtung (−1 hinten … 1 zum Betrachter), hinten, abstand zum Gegner im Figurenmaß, arm {r, l} heil?, block hier wird gleich oder gerade geblockt,
//      schlag: null oder {art, nr, bis Sekunden bis zum Treffer, nach Sekunden danach, gesamt Sekunden vom Ausholen bis zum Treffer, stelle, wen, rest}, treffer: null oder {seit, stelle, schaden, art, von, geblockt, nr}, wurf(n) eigener Darstellungszufall 0 bis 1,
//      koennen {eigen, stufe dieses Schlags, r Regler} aus koennen.js oder null, mut 0 bis 100 aus mut.js (FS4)}
//   frei:true, steck  FS32: anker(z) gilt auch ohne laufenden Schlag (Abstechen, Urteil) · steck:true in der Haltung: v gilt auch, während die Spitze geführt wird (Klinge steckt)
//   FS34: N.kern.ausdruck = z => null oder Färbung (Aufbau siehe haltung.js) legt sich über jede Bewegung und über das heutige Bild. Mitten im Treffer muss sie 0 sein
// Hilfen: kurve(K, ms) weiche Kurve durch [[ms, Haltung], …] ohne Überschwingen · schlagzeit(z.schlag, H) Millisekunden in K, H = Treffer · mische(a, b, u) · links(p) · federn(t, s, o) Federn und Gewicht von Fuß zu Fuß · RUHE.
//
// So geht es: Jeder Wert läuft durch einen Kanal, der sich merkt, wo er zuletzt gemalt wurde und wie schnell er war. Wechselt die Quelle (heute → Bewegung → andere Bewegung → heute),
// geht es von dort weiter, und der Rest klingt weich ab. Darum gibt es keinen Sprung, gleich wann unterbrochen wird. Vor einem Treffer ist der Rest rechtzeitig weg.
// Füße: Ein stehender Fuß bleibt auf seinem Fleck im Feld. Muss er weiter als HALT, wird er angehoben und gesetzt, immer nur einer. Zielen: Faust oder Spitze endet im Treffer an der gemalten Stelle.
// Nichts steht am Kämpfer außer den Merkern für ebenen.js (fsHand, fsSchlag, fsStoss, fsZiel, nicht aufzählbar), kein Kampfzufall, kein Spielstand. Wirft etwas einen Fehler, ist nur diese Bewegung aus (kern.aus).
(()=>{
const M=window.MG;if(!M)return;const N=M.natur=M.natur||{};
const F46=!/[?&]fs46=0(?![0-9])/.test(typeof location==='undefined'?'':location.search);
const TEMPO=()=>M.combatStepRate||1.12;                      // die Kampfuhren der Kämpfer laufen so viel schneller als das Bild
const HALT=4.5,SCHRITT=.15,ARM=26.8,BEIN=31.5,GLEIT=[6,31]/* FS25 */,LUECKE=.25,PLATZ=[32,66];    // Fuß darf so weit neben seinem Ziel stehen · Dauer eines Schritts · Reichweite · so lange ohne Bild gilt als neu
const HALB={head:5,neck:3,chest:7,belly:7,ls:4,rs:4,lua:3,rua:3,lfa:2.5,rfa:2.5,lh:2,rh:2,lt:4,rt:4,lsh:3,rsh:3,lf:2,rf:2},FAUST=4;
const kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},dreh=d=>Math.atan2(Math.sin(d),Math.cos(d));

// ══════ Haltungen ══════
const RUHE={t:2,l:3,n:0,x:0,r:[9,0,0],f:[-9,0,.05],m:[17,-56],o:[14,-53],k:[0,0,0]};
const mische=(a,b,u)=>{const o={};for(const k in a){const p=a[k],q=b[k];o[k]=q===undefined?p:Array.isArray(p)?p.map((v,i)=>v+(q[i]-v)*u):p+(q-p)*u}for(const k in b)if(o[k]===undefined)o[k]=b[k];return o};
// FS34: Färbung [stark, Ziel, dazu] auf einen Wert
const faerbe=(v,q)=>v+(q[1]-v)*q[0]+q[2],plus3=(p,q)=>p?[p[0]+q[0],p[1]+q[1],p[2]+q[2]]:p;
const koerper=(P,A)=>P.t===undefined?P:Object.assign({},P,{t:faerbe(P.t,A.t),l:faerbe(P.l||0,A.l),n:faerbe(P.n||0,A.n),x:faerbe(P.x||0,A.x),k:plus3(P.k||[0,0,0],A.k),r:plus3(P.r,A.r),f:plus3(P.f,A.f)});
const links=p=>Object.assign({},p,{m:p.o,o:p.m});
// Monotone kubische Kurve je Wert: läuft durch jedes Schlüsselbild und nie darüber hinaus. Einmal je Bewegung vorbereitet
const FELD=['t','l','n','x','r','f','m','o','k','w','s','um'/* FS8 */,'g'/* FS25 */,'q'/* FS22 */],LANG={r:3,f:3,m:2,o:2,k:3},FERTIG=new WeakMap();
function bereite(K){const n=K.length,F=FELD.filter(k=>K.every(q=>q[1][k]!==undefined)),T=K.map(q=>q[0]),V=K.map(q=>F.flatMap(k=>q[1][k])),c=V[0].length,S=V.map(()=>new Float64Array(c)),d=(j,i)=>(V[j+1][i]-V[j][i])/(T[j+1]-T[j]);
 for(let j=1;j<n-1;j++)for(let i=0;i<c;i++){const a=d(j-1,i),b=d(j,i);S[j][i]=a*b<=0?0:2*a*b/(a+b)}const R={F,T,V,S,c};FERTIG.set(K,R);return R}
function kurve(K,ms){const{F,T,V,S,c}=FERTIG.get(K)||bereite(K),n=T.length;let W;if(ms<=T[0])W=V[0];else if(ms>=T[n-1])W=V[n-1];else{let i=0;while(ms>T[i+1])i++;const h=T[i+1]-T[i],u=(ms-T[i])/h,u2=u*u,u3=u2*u,a=2*u3-3*u2+1,b=(u3-2*u2+u)*h,e=3*u2-2*u3,g=(u3-u2)*h;W=new Array(c);for(let j=0;j<c;j++)W[j]=a*V[i][j]+b*S[i][j]+e*V[i+1][j]+g*S[i+1][j]}
 const o={};let j=0;for(const k of F){const l=LANG[k];if(l){o[k]=W.slice(j,j+l);j+=l}else o[k]=W[j++]}return o}
// Federn in den Knien, Gewicht wandert von Fuß zu Fuß. takt = Wippen je Sekunde, stark 0 bis 1.5, s = Versatz je Mann
function federn(t,s=0,{takt=1.35,stark=1,basis=RUHE}={}){const w=t*2*Math.PI*takt+s,b=Math.sin(w*2)*stark,c=Math.sin(w)*stark,p=mische(basis,{},0);
 p.t+=1.2+b*1.5;p.l+=c*2.2;p.n+=c*.018;p.x+=c*1.1;p.f=[p.f[0],p.f[1],p.f[2]+.1*Math.max(0,c)];p.m=[p.m[0]+c*1.6,p.m[1]+b*1.4];p.o=[p.o[0]-c*1.8,p.o[1]-b*1.2];p.k=[p.k[0]+c*.03,p.k[1]+c*.7,p.k[2]+b*.3];return p}
const schlagzeit=(s,H)=>s.nach>0||!(s.bis>0)?H+s.nach*1000:H*(1-kl(s.bis/s.gesamt,0,1));

// ══════ Bewegungen ══════
const zuege=new Map(),aus={};let reihe=[];
const ordnen=()=>{reihe=[...zuege.values()].filter(q=>!aus[q.id]).sort((a,b)=>(b.rang||0)-(a.rang||0))};
function zug(id,def){if(!id||!def||!def.gilt||!def.haltung)return false;zuege.set(id,Object.assign({},def,{id}));delete aus[id];ordnen();return true}
const ohne=id=>{zuege.delete(id);ordnen()};

// ══════ Treffer mitlesen: nur merken, nie eingreifen ══════
const TREFFER=new WeakMap();let trefferNr=0;
{const R=M.combatResponses,merke=(b,e)=>{if(!b||typeof b!=='object'||!reihe.length)return;let L=TREFFER.get(b);if(!L)TREFFER.set(b,L=[]);e.t=M.s.battle?.time||0;e.nr=++trefferNr;L.push(e);if(L.length>6)L.shift()};
 if(R){const i0=R.impact,b0=R.block;if(i0)R.impact=function(a,b,dmg,proj,w,part){const r=i0.apply(this,arguments);try{merke(b,{von:a,stelle:part||'chest',schaden:dmg||0,fern:!!proj,art:a&&a.swingKind,geblockt:false,waffe:w&&w.id/* FS31 */})}catch(e){}return r};
  if(b0)R.block=function(a,b,proj,w){const r=b0.apply(this,arguments);try{merke(b,{von:a,stelle:null,schaden:0,fern:!!proj,art:a&&a.swingKind,geblockt:true})}catch(e){}return r}}}

// ══════ Zustand je Kämpfer ══════
// Kanäle: 0 tiefer 1 Neigung 2 Hüfte vor 3 Vorlage 4,5 Kopf 6 Kopfdrehung 7,8,9 Fuß vorn 10,11,12 Fuß hinten (am Boden) 13,14 vordere Hand 15,16 hintere Hand 17 Winkel der Waffe 18 Schulterdrehung (FS5) 19,20 Schulter des Schildarms 21 Kippen und 22 Breite des Schilds (FS27) 23 Länge der Waffe (FS22) 24 Schaft vor oder zurück (FS26)
const KN=25,WINKEL={1:1,6:1,9:1,12:1,17:1},MERK=new WeakMap();let kampf=null;
const neuerStand=()=>({t:-1e9,gut:false,p:new Float64Array(KN),v:new Float64Array(KN),o:new Float64Array(KN),ov:new Float64Array(KN),t0:new Float64Array(KN),T:new Float64Array(KN),q:new Array(KN).fill('alt'),da:0,facing:0,ang:null,geht:false,vorn:false,
 um:0,sch:0,eng:0,senk:0,gk:0/* FS25 */,gv:0/* FS26 */,nx:0,ny:0,nt:0,vx:0,vy:0,px:0,py:0,kf:0,kr:0,gs:0,gs9:null/* FS57 */,tr:null/* FS17: Schritte */,X:0,Y:0,zug:null,key:null,seit:0,schlag:null,fuss:{r:null,l:null},bug:{r:1,l:1}});
function kopiere(z,s){z.bug={r:s.bug.r,l:s.bug.l};z.t=s.t;z.gut=s.gut;for(const k of['p','v','o','ov','t0','T'])z[k].set(s[k]);for(let i=0;i<KN;i++)z.q[i]=s.q[i];z.da=s.da;z.facing=s.facing;z.ang=s.ang;z.geht=s.geht;z.vorn=s.vorn;z.um=s.um;z.sch=s.sch;z.eng=s.eng;z.senk=s.senk;z.gk=s.gk;z.gv=s.gv;z.nx=s.nx;z.ny=s.ny;z.nt=s.nt;z.vx=s.vx;z.vy=s.vy;z.px=s.px;z.py=s.py;z.kf=s.kf;z.kr=s.kr;z.gs=s.gs;z.gs9=s.gs9;z.tr=s.tr;z.zug=s.zug;z.key=s.key;z.seit=s.seit;z.schlag=s.schlag&&{...s.schlag};z.X=s.X;z.Y=s.Y;z.fuss={r:s.fuss.r&&{...s.fuss.r},l:s.fuss.l&&{...s.fuss.l}}}
// Rest eines Wechsels: beginnt bei x0 mit Tempo v0, endet nach T ruhig bei 0 und geht nie auf die andere Seite
function rest(x0,v0,T,t){if(t>=T||T<=0)return 0;if(x0*v0>0)v0=0;if(v0&&x0)T=Math.min(T,-4*x0/v0);if(t>=T)return 0;const u=t/T,a=v0*T;return x0*(1-u*u*u*(10-15*u+6*u*u))+a*(u-u*u*u*(6-8*u+3*u*u))}
class Bild{
 constructor(){this.vor=neuerStand();this.nun=neuerStand()}
 // Ein Kanal: wert von der Quelle q. Gibt den gemalten Wert zurück
 kanal(i,wert,q,weich){const V=this.vor,S=this.nun,t=S.t,dt=t-V.t;
  if(!V.gut||!(V.da&1<<i)){S.o[i]=S.ov[i]=0;S.q[i]=q;S.p[i]=wert;S.v[i]=0;S.da|=1<<i;return wert}
  if(V.q[i]!==q){let d=V.p[i]-wert;if(WINKEL[i])d=dreh(d);let v=V.v[i];const x=d+v*dt;if(Math.abs(x)<1e-6){S.o[i]=0;S.ov[i]=0}else{S.o[i]=x;S.ov[i]=v}S.t0[i]=t;S.T[i]=weich;S.q[i]=q}
  else{S.o[i]=V.o[i];S.ov[i]=V.ov[i];S.t0[i]=V.t0[i];S.T[i]=V.T[i];S.q[i]=q}
  const r=S.o[i]?rest(S.o[i],S.ov[i],S.T[i],t-S.t0[i]):0;if(!r&&S.o[i]&&t-S.t0[i]>=S.T[i])S.o[i]=0;const x=r?wert+r:wert;S.p[i]=x;if(dt>0){let d=x-V.p[i];if(WINKEL[i])d=dreh(d);S.v[i]=d/dt}S.da|=1<<i;return x}
 // ── Anschlüsse in arena.js, in dieser Reihenfolge gerufen ──
 lift(v){return this.L=this.kanal(0,this.K?this.K.t:this.G?faerbe(v,this.G.t):v,this.qk,this.T)}
 tilt(v){return this.N=this.kanal(1,this.K?this.K.n:this.G?faerbe(v,this.G.n):v,this.qk,this.T)}
 tx(){return this.X=this.kanal(2,this.K?this.K.x:0,this.qk,this.T)}
 lean(v){return this.l=this.kanal(3,this.K?this.K.l:this.G?faerbe(v,this.G.l):v,this.qk,this.T)}
 // Gedreht wird im Nacken (10 unter der Kopfmitte); arena.js dreht um die Kopfmitte, der Versatz steckt in der Lage. So stimmt auch die Trefferstelle
 kopf(h,c,sh){const k=this.K&&this.K.k,S=this.nun;if(sh&&N.schild){/* FS27 */const v=this.K&&this.K.sv,x=this.kanal(19,v?v[0]*this.dr:0,this.qk,this.T),y=this.kanal(20,v?v[1]:0,this.qk,this.T);if(x||y){sh.l.x+=x;sh.l.y+=y;sh.r.x-=x*.45;sh.r.y-=y*.4}}if(sh&&S.sch){sh.l.y-=S.sch;sh.r.y-=S.sch}/* FS34 */let x=h.x-this.l-1,y=h.y-c.y+16,w=0;if(k){w=k[0];x=k[1]+10*Math.sin(w);y=k[2]+10*(1-Math.cos(w))}else if(this.G){const q=this.G.k;w=q[0];x+=q[1]+10*Math.sin(w);y+=q[2]+10*(1-Math.cos(w))}
  this.dreh=this.kanal(6,w,this.qk,this.T);if(Math.abs(this.dreh)<.004)this.dreh=0;h.x=this.l+1+this.kanal(4,x,this.qk,this.T);h.y=c.y-16+this.kanal(5,y,this.qk,this.T);this.kp=[h.x,h.y]/* FS30 */}
 // Punkt am Boden (Figurenmaß, vor der Neigung) ↔ Punkt in der Figur
 zuBoden(x,y){const c=Math.cos(this.N),s=Math.sin(this.N);return[c*x-s*y+this.X,s*x+c*y+this.L]}
 vonBoden(x,y){const c=Math.cos(this.N),s=Math.sin(this.N),X=x-this.X,Y=y-this.L;return[c*X+s*Y,-s*X+c*Y]}
 leg(side,hip,foot,knee,ft){if(this.B&&this.W)return this.W.bein(this,side,hip,foot,knee);/* FS17 */const R=side==='r',i=R?7:10,S=this.nun,V=this.vor,P=this.B&&this.B[R?'r':'f'];
  if(!P&&this.G&&!S.geht&&!this.lauf){/* FS34: heutiges Bein, der Fuß steht etwas anders */S.fuss[side]=null;const q=this.G[R?'r':'f'];foot.x+=q[0];const kn=gelenk(hip,foot,16,-1);knee.x=kn.x;knee.y=kn.y;return this.altBein(i,foot,knee,hip,ft+q[2],'alt~')}
  if(!P){// heutiges Bein, beim Zurückgehen weich und leicht angehoben
   S.fuss[side]=null;if(!this.ruht)return this.altBein(i,foot,knee,hip,ft);const g=this.zuBoden(foot.x,foot.y);for(const[k,w]of[[0,g[0]],[1,g[1]],[2,ft+this.N]]){this.kanal(i+k,w,'alt',this.T)}return ft}
  const c=this.c,t=S.t,F=S.fuss[side]=V.gut&&V.fuss[side]&&V.facing===S.facing?{...V.fuss[side]}:null,zx=P[0]*c.fx,zy=P[1]+P[0]*c.fy,frei=P[1]<-.5,W=q=>[(q[0]-c.X)/c.sx,(q[1]-c.Y)/c.sy],O=(x,y)=>[c.X+x*c.sx,c.Y+y*c.sy];
  let f=F,gx=zx,gy=zy;
  if(!f){// Beginn: der Fuß steht noch, wo er zuletzt gemalt wurde
   const da=V.gut&&V.da&1<<i&&V.facing===S.facing,s=da?O(V.p[i],V.p[i+1]):O(zx,zy);if(da){s[0]=c.VX+V.p[i]*c.sx;s[1]=c.VY+V.p[i+1]*c.sy}f=S.fuss[side]={x:s[0],y:s[1],seit:-1,hoch:0,dauer:SCHRITT}}
  const[lx,ly]=W([f.x,f.y]),ab=Math.hypot(zx-lx,(zy-ly)*1.3),andere=S.fuss[R?'l':'r']||V.fuss[R?'l':'r'],anderer=andere&&andere.seit>=0&&t-andere.seit<andere.dauer;
  /* FS28: kommt der Schütze aus dem Lauf, setzt er schwebende Füße sofort auf */if(this.A&&this.A.fern&&!frei&&f.seit<0&&ly<zy-1.2){f.seit=t;f.dauer=.07;f.tief=true}
  if(f.seit<0&&!frei&&(ab>HALT&&!anderer||ab>13)){f.seit=t;f.dauer=SCHRITT*kl(.75+ab/30,.8,1.5);if(this.eile>0)f.dauer=Math.min(f.dauer,Math.max(.07,this.eile*.8))}
  if(frei){gx=zx;gy=zy;const d=Math.hypot(gx-lx,gy-ly),e=kl((t-(f.frei??(f.frei=t)))/.06,0,1);gx=lx+(gx-lx)*e;gy=ly+(gy-ly)*e;if(e>=1||d<.3){[f.x,f.y]=O(gx,gy)}f.seit=-1}
  else{if(f.frei!=null){f.frei=null;if(ab>1.5||ly<-.5){f.seit=t;f.dauer=.09}}
   if(f.seit>=0){const u=kl((t-f.seit)/f.dauer,0,1),e=sanft(u);gx=lx+(zx-lx)*e;gy=ly+(zy-ly)*e-(f.tief?0:Math.sin(Math.PI*u)*Math.min(3.6,.7+ab*.28));if(u>=1){f.tief=false;gx=zx;gy=zy;[f.x,f.y]=O(zx,zy);f.seit=-1}}else{gx=lx;gy=ly}}
  // Reicht das Bein nicht, kommt der Fuß am Boden heran
  {const h=this.zuBoden(hip.x,hip.y),dy=gy-h[1],m=Math.sqrt(Math.max(0,BEIN*BEIN-dy*dy)),d=gx-h[0];if(Math.abs(d)>m){gx=h[0]+Math.sign(d)*m;if(f.seit<0){f.x=O(gx,gy)[0];if(Math.abs(d)-m>1&&!anderer){f.seit=t;f.dauer=SCHRITT}}}}
  // Der Merker im Feld ersetzt die Überblendung; der Kanal merkt sich nur die Lage
  S.p[i]=gx;S.p[i+1]=gy;S.v[i]=S.v[i+1]=0;S.o[i]=S.o[i+1]=0;S.q[i]=S.q[i+1]='fuss';S.da|=3<<i;const z=this.kanal(i+2,P[2],this.qb,this.T);
  const q=this.vonBoden(gx,gy);foot.x=q[0];foot.y=q[1];const kn=gelenk(hip,foot,16,-1);knee.x=kn.x;knee.y=kn.y;return z-this.N}
 altBein(i,foot,knee,hip,ft,q0='alt'){const g=this.zuBoden(foot.x,foot.y),V=this.vor;let x0=g[0],y0=g[1];const x=this.kanal(i,x0,q0,this.T),S=this.nun,y=this.kanal(i+1,y0,q0,this.T),w=this.kanal(i+2,ft+this.N,q0,this.T)-this.N;if(!S.o[i]&&!S.o[i+1])return w;
  const u=kl((S.t-S.t0[i])/Math.max(.01,S.T[i]),0,1),heb=Math.abs(S.o[i])>2?Math.sin(Math.PI*u)*Math.min(3,Math.abs(S.o[i])*.35):0,q=this.vonBoden(x,y-heb);foot.x=q[0];foot.y=q[1];const dx=foot.x-hip.x,dy=foot.y-hip.y,d=Math.hypot(dx,dy);if(d>BEIN){foot.x=hip.x+dx/d*BEIN;foot.y=hip.y+dy/d*BEIN}const kn=gelenk(hip,foot,16,-1);knee.x=kn.x;knee.y=kn.y;return w}
 hands(m,o,wa,sh){const A=this.A,S=this.nun,c=this.c;
  /* FS5: Schultern drehen, bevor die Arme gerechnet und gemalt werden */{const d=this.kanal(18,A&&A.s?A.s*this.dr:0,this.qa,this.T);if(d){sh.l.x+=d;sh.r.x-=d*.7}}
  const RI=N.axt&&N.axt.riss(this.a);/* FS23: eine Axt hat sich an seinem Schild eingehakt */
  let M1=A&&A.m?{x:A.m[0],y:A.m[1]}:{x:m.x,y:m.y},O1=A&&A.o?{x:A.o[0],y:A.o[1]}:{x:o.x,y:o.y},w=A&&A.w!==undefined?A.w:wa,k=0;const F=this.F;
  if(A&&this.GS){/* FS27 */const Q=N.schild.rand(this.GS),g=Q?Q.k:0,H=c.links?O1:M1;if(g>0){H.x+=(Q.x-H.x)*g;H.y+=(Q.y-H.y)*g;w+=(Q.wh==null?dreh(Q.w-w):dreh(Q.w-Q.wh)+Q.wh-w)*g}}
  if(F){// FS34: Waffe vor sich halten oder locker sinken lassen. Die Klinge steht dabei nie weiter in den Gegner hinein als ohne Färbung
   const li=c.links,W=li?O1:M1,R=li?M1:O1,r0=W.x+Math.cos(w)*c.spitze,g=F.g,z=F.zwei&&F.w==='vor'?[21,-50]:F.m;W.x+=(z[0]-W.x)*g+F.zm[0];W.y+=(z[1]-W.y)*g+F.zm[1];
   if(c.spitze){const vor=F.w==='vor',frei=vor?F.frei:F.frei-16*g/* unten steht das Bein des Gegners weiter vorn */,zu=vor?-Math.max(.14,Math.acos(kl((F.frei-W.x)/c.spitze,.3,1))):Math.min(Math.max(F.w,Math.acos(kl((frei-10)/c.spitze,0,1))),Math.asin(Math.min(1,32/c.spitze)))/* die Spitze bleibt über dem Sand */;w+=dreh(zu-w)*g+F.zw;const v=W.x+Math.cos(w)*c.spitze-(vor?Math.max(frei,r0):Math.max(frei,F.frei+(r0-F.frei)*(1-g)));if(v>0)W.x-=Math.min(v,Math.max(0,W.x-6))}
   if(F.andere){R.x+=(F.o[0]-R.x)*g+F.zo[0];R.y+=(F.o[1]-R.y)*g+F.zo[1]}}
  if(A){if(c.tief&&!c.hinten){const q=c.tief*3;M1.y+=q*.6;O1.y+=q*.6}
   const Z=this.Z;if(Z&&Z.k>0){k=Z.k;const li=Z.links,H=li?O1:M1,root=li?sh.l:sh.r,p=this.vonBoden((Z.x-c.X)/c.sx,(Z.y-c.Y)/c.sy),dx=p[0]-root.x,dy=p[1]-root.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
    if(c.spitze&&Z.kreuz){/* FS30 */const q=N.parade.kreuz(p,root,H,w,c.spitze,Z,Z.zweiH&&(li?sh.r:sh.l),this.kp||[this.l+1,-65]);H.x+=(q[0]-H.x)*k;H.y+=(q[1]-H.y)*k;w+=(q[2]-w)*k;if(k>.97)this.vor.da&=~(31<<13)/* im Kontakt darf kein Rest der vorigen Bewegung mehr mitschwingen */}
    else if(c.spitze&&Z.am){if(Z.zeigt)/* FS26: der Schaft dreht sich zur Stelle, die Hände bleiben, wo sie gezeichnet sind */{let v=Math.atan2(p[1]-H.y,p[0]-H.x);if(c.tief<.5)v=Math.min(v,Math.asin(kl(13/((1-Z.am)*c.spitze),.2,1)))/* die Spitze bleibt über dem Sand */;w+=dreh(v-w)*k}const hx=p[0]-Math.cos(w)*Z.am*c.spitze,hy=p[1]-Math.sin(w)*Z.am*c.spitze;H.x+=(hx-H.x)*k;H.y+=(hy-H.y)*k}/* FS23: eingehakt */
    else if(c.spitze&&(Z.stich&&!Z.schneide||Z.ende)){const q=stich(p,root,H,Z.ende||c.spitze,(Z.gl||Z.zwei)&&(li?sh.r:sh.l),Z.zwei&&!Z.gl?-1.5/* FS22: 9 hinter der Waffenhand */:Z.ende?-1:1);H.x+=(q[0]-H.x)*k;H.y+=(q[1]-H.y)*k;w+=dreh(q[2]+(Z.ende?Math.PI:0)-w)*k}/* FS25 */
    else if(c.spitze&&Z.schneide){const q=schneide(p,root,H,w,c.spitze,Z.schneide,(Z.zwei||Z.vorn)&&(li?sh.r:sh.l),Z.vorn?-7/* FS26: die andere Hand greift davor */:9);H.x+=(q[0]-H.x)*k;H.y+=(q[1]-H.y)*k;w+=(q[2]-w)*k}/* FS20 */
    else if(c.spitze){const r=kl(d-c.spitze+Z.tief,-22,ARM);const T={x:root.x+ux*r,y:root.y+uy*r};H.x+=(T.x-H.x)*k;H.y+=(T.y-H.y)*k;const an=Math.atan2(p[1]-H.y,p[0]-H.x);w+=dreh(an-w)*k}
    else{const r=kl(d-Z.dick-FAUST+1.5,6,ARM);H.x+=(root.x+ux*r-H.x)*k;H.y+=(root.y+uy*r-H.y)*k}}}
  if(A&&this.Y)/* FS56 */{const Y=this.Y,H=Y.links?O1:M1,root=Y.links?sh.l:sh.r,p=this.vonBoden((Y.x-c.X)/c.sx,(Y.y-c.Y)/c.sy),dx=p[0]-root.x,dy=p[1]-root.y,d=Math.hypot(dx,dy)||1,r=kl(d-FAUST+1.5,6,ARM);H.x+=(root.x+dx/d*r-H.x)*Y.k;H.y+=(root.y+dy/d*r-H.y)*Y.k}if(A&&this.Z&&this.Z.fs56&&k>.97)this.vor.da&=~(3<<(this.Z.links?15:13));
  // FS20: nach dem Treffer sticht die Klinge nicht hinten wieder heraus. Was über die Trefferstelle hinausginge, bleibt zurück, bis er sie herausgezogen hat
  if(A&&this.S&&c.spitze){const q=this.S,p=this.vonBoden((q.x-c.X)/c.sx,(q.y-c.Y)/c.sy),H=q.links?O1:M1,cx=Math.cos(w),cy=Math.sin(w),v=(H.x+cx*c.spitze-p[0])*cx+(H.y+cy*c.spitze-p[1])*cy-q.frei,quer=Math.abs((p[0]-H.x)*cy-(p[1]-H.y)*cx);if(v>0){const f=q.k*(1-sanft((quer-9)/9));H.x-=cx*v*f;H.y-=cy*v*f}}
  if(RI){O1.x+=RI.x;O1.y+=RI.y}
  /* FS27 */this.SL=null;if(N.schild&&c.schild){if(this.SH&&A){const q=N.schild.fuehre(this,this.SH,O1,o,sh);O1={x:q.x,y:q.y}}const P=this.SP,sb=this.kanal(21,P&&P.sb||0,this.qa,this.T),sq=this.kanal(22,P&&P.sq||1,this.qa,this.T);if(sb||sq!==1||P)this.SL={tilt:sb,sq}}
  /* FS57 */if(window.FS57||S.gs)gesicht(this,A,M1,O1,w,k);
  this.zk=k;const T=this.T,q=this.qa;if(k>.5&&this.vor.q[13]==='gedreht')for(let i=13;i<18;i++)this.vor.da&=~(1<<i);      // dreht er sich genau im Treffer um, zählt die Trefferstelle
M1.x=this.kanal(13,M1.x,q,T);M1.y=this.kanal(14,M1.y,q,T);O1.x=this.kanal(15,O1.x,q,T);O1.y=this.kanal(16,O1.y,q,T);w=this.kanal(17,w,q,T);
  /* FS22 */{const v=this.kanal(23,A&&A.v!==undefined?A.steck?A.v/* FS32: die Klinge steckt im Liegenden */:A.v+(1-A.v)*k:1,q,T);this.lang=v>.995?1:Math.max(.2,v);if(A&&N.parade&&N.parade.kurz)this.lang*=N.parade.kurz(this,w,k)/* FS56: die Klinge dreht sich zum Betrachter hin nach unten */}
  for(const[H,r]of[[M1,sh.r],[O1,sh.l]]){const dx=H.x-r.x,dy=H.y-r.y,d=Math.hypot(dx,dy);if(d>27){H.x=r.x+dx/d*27;H.y=r.y+dy/d*27}}
  /* FS28 (bogen.js): Zughand und Sehne, Armbrust unter dem Fuß */this.fern=this.pfeil=this.ort=null;if(N.bogen&&w===w)w=N.bogen.hand(this,M1,O1,w,sh);this.wurf=null;if(N.wurf)N.wurf.hand(this,M1,O1,w);/* FS29 (wurf.js) */
  /* JB5 (jubel/angeben.js): die Waffe ist gerade in der Luft oder liegt im Sand */if(A&&A.greif){const q=this.vonBoden(A.greif[0],A.greif[1]),H=c.links?O1:M1;H.x+=(q[0]-H.x)*A.greif[2];H.y+=(q[1]-H.y)*A.greif[2]}if(A&&A.wo&&w===w){const q=this.vonBoden(A.wo.x,A.wo.y);this.ort={x:q[0],y:q[1]};w=A.wo.w-this.N}
  /* FS26 */this.schub=0;if(c.hb){const d=this.kanal(24,A&&A.d||0,q,T);this.schub=Math.abs(d)<.05?0:d;/* das Eisen geht über den eigenen Kopf, nicht durchs Gesicht: kommt es ihm zu nah, hebt er die Hände */const h=this.kp;if(h&&A&&k<1){const e=(36+d)*this.lang,x=M1.x+Math.cos(w)*e-h[0],y=M1.y+Math.sin(w)*e-h[1],v=sanft((24-Math.hypot(x,y*.8))/12)*sanft((14-y)/12)*(1-k)*15;M1.y-=v;O1.y-=v}}
  // FS25: die führende Hand liegt immer auf dem Schaft, er gleitet durch sie hindurch
  if(c.stange&&!(A&&(A.wo||A.greif))){/* FS26: Ohne g liegt sie wie bei jeder Zweihandwaffe 9 hinter der Waffenhand. Kommt oder geht g, wandert sie am Schaft dorthin */const g=A&&A.g!==undefined?A.g:null,dt=this.vor.gut?S.t-this.vor.t:9;if(g!==null)S.gv=gleite(M1,w,sh.l,g)[3];S.gk+=((g!==null?1:0)-S.gk)*(1-Math.exp(-17*dt));if(S.gk>.995)S.gk=1;if(S.gk<.02&&g===null)S.gk=0;this.gleit=S.gk>0;if(this.gleit){const v=-9+(S.gv+9)*S.gk;const fq=N.drohen?N.drohen.griff(this.a):1/* FS35 */,m0=M1.x,m1=M1.y,o0=O1.x,o1=O1.y;M.supportGrip(M1,O1,sh.r,sh.l,w,Math.abs(v)<.01?0:-v/9);if(fq<1){M1.x=m0+(M1.x-m0)*fq;M1.y=m1+(M1.y-m1)*fq;O1.x=o0+(O1.x-o0)*fq;O1.y=o1+(O1.y-o1)*fq}S.p[13]=M1.x;S.p[14]=M1.y;S.p[15]=O1.x;S.p[16]=O1.y;this.streck=Math.hypot(O1.x-sh.l.x,O1.y-sh.l.y)}}
  else{const g=A&&A.g!==undefined&&!c.links&&c.spitze?A.g:null,dt=this.vor.gut?S.t-this.vor.t:9;let P=null;if(g!==null){P=gleite(M1,w,sh.l,g);S.gk+=((P[2]>9?0:1)-S.gk)*(1-Math.exp(-(P[2]>9?16:40)*dt))}else S.gk=0;if(P){O1.x+=(P[0]-O1.x)*S.gk;O1.y+=(P[1]-O1.y)*S.gk;S.p[15]=O1.x;S.p[16]=O1.y;S.o[15]=S.o[16]=S.o[15]&&S.gk<.9?S.o[15]:0}this.gleit=g!==null&&S.gk>.6}
  /* FS22: beide Hände sitzen genau am Griff, auch wenn das Zielen oder ein Übergang sie verschoben hat (dieselbe Rechnung wie danach in arena.js) */if(A&&this.griff&&M.supportGrip&&!(c.stange&&this.gleit)){const li=c.links,H=li?O1:M1,R=li?M1:O1,a=li?15:13,b=li?13:15,r=li?sh.l:sh.r,z=li?sh.r:sh.l;const fq=N.drohen?N.drohen.griff(this.a):1/* FS35: nach dem Drohen kommt die hintere Hand weich zurück */,h0=H.x,h1=H.y,r0=R.x,r1=R.y;M.supportGrip(H,R,r,z,w,this.lang);if(fq<1){H.x=h0+(H.x-h0)*fq;H.y=h1+(H.y-h1)*fq;R.x=r0+(R.x-r0)*fq;R.y=r1+(R.y-r1)*fq}S.p[a]=H.x;S.p[a+1]=H.y;S.p[b]=R.x;S.p[b+1]=R.y;S.v[b]=S.v[b+1]=0;this.streck=Math.hypot(R.x-z.x,R.y-z.y)}
  if(this.SH&&A&&this.SH.art==='block')N.schild.gemalt(this.a,O1);/* FS27 */
  // FS20: Liegt die Hand hinter oder über der Schulter, zeigt der Ellbogen nach hinten unten statt nach vorn vors Gesicht. Dazwischen dreht er sich weich hindurch
  {const dt=this.vor.gut?S.t-this.vor.t:9;for(const[sd,H,r]of[['r',M1,sh.r],['l',O1,sh.l]]){const ziel=A&&A.e&&A.e[sd]!=null?A.e[sd]/* FS6 */:this.ellbogen?bug(H.x-r.x,H.y-r.y):1;S.bug[sd]+=(ziel-S.bug[sd])*(1-Math.exp(-26*dt))}}
  // Der hintere Arm bleibt ganz hinter dem Körper, was dahinter ist, sieht man nicht. Nach vorn kommt er nur, wenn die Haltung es ausdrücklich will (vorn:true); den Wechsel selbst regelt ebenen.js
  S.vorn=!!(A&&A.vorn);if(!A&&!F&&!RI&&!(c.stange&&this.gleit)&&!this.schub&&!S.o[13]&&!S.o[14]&&!S.o[15]&&!S.o[16]&&!S.o[17])return null;return{m:M1,o:O1,a:w,front:S.vorn,hinten:!!(A&&A.o||F&&F.andere&&!F.schild&&!F.zwei)&&!S.vorn}}
}
// FS20: Hand und Winkel, mit denen die Schneide (vordere Hälfte der Klinge) an p liegt: so nah wie möglich an der gezeichneten Haltung. Erst grob, dann fein gesucht
// FS23: ab = von diesem Anteil an trifft sie, sup = Schulter der zweiten Hand am Stiel
function schneide(p,root,H,w,T,ab,sup,hg=9){let b=null,W=1e9;const A0=ab.von||(ab>0&&ab<1?ab:.5),A1=ab.bis||.99,AM=ab.am||.9,AG=ab.fest?6000:ab.am?1500:260,ST=!ab.von&&A0===.5?.098:(A1-A0)/5,probe=(L,d)=>{if(L<A0||L>A1||Math.abs(d)>1.5)return;const x=p[0]-Math.cos(w+d)*L*T,y=p[1]-Math.sin(w+d)*L*T,q=Math.hypot(x-root.x,y-root.y),zu=q>ARM?q-ARM:q<7?7-q:0,z2=sup?Math.max(0,Math.hypot(x-hg*Math.cos(w+d)-sup.x,y-hg*Math.sin(w+d)-sup.y)-ARM):0,e=(x-H.x)**2+(y-H.y)**2+d*d*170+zu*zu*60+z2*z2*60+(L-AM)**2*AG;if(e<W){W=e;b=[L,d]}};
 for(let i=0;i<6;i++)for(let j=-7;j<=7;j++)probe(A0+i*ST,j*.2);for(const f of[.35,.12,.04,.013]){const[l,d]=b;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)probe(l+i*.09*f,d+j*.2*f)}
 let x=p[0]-Math.cos(w+b[1])*b[0]*T,y=p[1]-Math.sin(w+b[1])*b[0]*T;return[x,y,w+b[1]]}
// FS25: Hand und Winkel für einen Stoß mit einer Stange der Länge T auf p, so nah wie möglich an der gezeichneten Hand. sup = Schulter der führenden Hand, seite 1 greift sie vor, −1 hinter der Waffenhand (vom Ziel aus gesehen)
function stich(p,root,H,T,sup,seite){let x=H.x,y=H.y,a=0;const zu=(cx,cy)=>{const dx=x-cx,dy=y-cy,d=Math.hypot(dx,dy);if(d>ARM){x=cx+dx/d*ARM;y=cy+dy/d*ARM}};for(let i=0;i<7;i++){a=Math.atan2(p[1]-y,p[0]-x);const ux=Math.cos(a),uy=Math.sin(a);x=p[0]-ux*T;y=p[1]-uy*T;if(sup)zu(sup.x-ux*GLEIT[0]*seite,sup.y-uy*GLEIT[0]*seite);zu(root.x,root.y)}return[x,y,Math.atan2(p[1]-y,p[0]-x)]}
// FS25: Punkt auf dem Schaft, den die führende Hand (Schulter L) erreicht, möglichst g Punkte vor der Waffenhand. [x, y, so weit fehlt es]
function gleite(m,w,L,g){const ux=Math.cos(w),uy=Math.sin(w),qx=m.x-L.x,qy=m.y-L.y,b=qx*ux+qy*uy,D=b*b-(qx*qx+qy*qy-ARM*ARM),r=D>0?Math.sqrt(D):0,v=kl(kl(g,-b-r,-b+r),GLEIT[0],GLEIT[1]),x=m.x+ux*v,y=m.y+uy*v;return[x,y,Math.max(0,Math.hypot(x-L.x,y-L.y)-ARM),v]}
// FS20: Beugung des Ellbogens, 1 wie bisher (Hand vorn: nach unten), −1 andersherum, dazwischen zeigt er zum Betrachter. Nur für Bewegungen mit ellbogen:true
function bug(x,y){const w=Math.atan2(y,x)*57.3;return w<-140||w>172?-1:w<-65?1-2*sanft((-65-w)/75):w>125?1-2*sanft((w-125)/47):1}
// FS26: die Hellebarde zieht ihm ein Bein weg. Nur der gemalte Fuß rückt, sein Platz bleibt
const leg0=Bild.prototype.leg;Bild.prototype.leg=function(side,hip,foot,knee,ft){const z=leg0.call(this,side,hip,foot,knee,ft),R=N.hellebarde&&N.hellebarde.riss(this.a,side);if(R){foot.x+=R.x*Math.sign(this.c.sx);foot.y+=R.y;const dx=foot.x-hip.x,dy=foot.y-hip.y,d=Math.hypot(dx,dy);if(d>BEIN){foot.x=hip.x+dx/d*BEIN;foot.y=hip.y+dy/d*BEIN}const k=gelenk(hip,foot,16,-1);knee.x=k.x;knee.y=k.y}return z};
Bild.prototype.beuge=function(side,r,z){const E=side==='l'&&this.A&&this.A.el;if(E){/* FS28: Ellbogen beim Ziehen hoch und nach hinten */const q=gelenk(r,z,14,1);const X=E.am?E.am[0]:r.x+E.x,Y=E.am?E.am[1]:r.y+E.y;return{x:q.x+(X-q.x)*E.k,y:q.y+(Y-q.y)*E.k}}const b=this.nun.bug[side];if(!this.ellbogen&&b>.985)return null;const dx=z.x-r.x,dy=z.y-r.y,d=Math.hypot(dx,dy)||1,q=Math.sqrt(Math.max(0,196-d*d/4))*b;return{x:(r.x+z.x)/2-dy/d*q,y:(r.y+z.y)/2+dx/d*q}};
// FS31: beim Griff an die Wunde entscheidet der wirklich gemalte Ellbogen, ob der Unterarm vor dem Körper liegen darf
Bild.prototype.ell=function(r,z){if(this.A&&this.A.el)return this.beuge('l',r,z);/* FS28 */return(this.nun.vorn||N.eb&&N.eb.vorn(this.a)/* FS33: ebenso, solange der Arm auf dem Rückweg noch vorn liegt, sonst zeigte der Ellbogen schon hinter den Rücken */)&&!/^faust-/.test(this.nun.zug||'')/* FS30: für jede Waffe, sonst ging der vordere Arm am Speer manchmal durch den Körper */&&this.beuge('l',r,z)||undefined};
function gelenk(r,z,l,b){const dx=z.x-r.x,dy=z.y-r.y,d=Math.hypot(dx,dy);if(d>=l*2-.2)return{x:(r.x+z.x)/2,y:(r.y+z.y)/2};const a=Math.atan2(dy,dx),q=Math.acos(kl(d/(2*l),-1,1));return{x:r.x+Math.cos(a+q*b)*l,y:r.y+Math.sin(a+q*b)*l}}

// ══════ Wann bleibt das heutige Bild? ══════
const SPERRE=['fallTimer','kneeTimer','netTimer','jumpTimer','dodgeTimer','kickTimer','postKickPose','shieldBashTimer','riseHold','wipeTimer','mercyTimer','sandKick','neckFinishTimer','stagger'],
 FEST=['down','grabbedBy','rearFinish','finishPush','finisher','stowed','lift','lieWarp','draggedBy','pinnedBy','pierceContact','splitPiece','reach','armYankAt'],ZUSTAND=new Set(['fallen','crawl','rising','grabbed','reargrab','finishpush','mercy','celebrate','bandage','reload','charge','execute']);
function gesperrt(a,c){const g=a.g;if(!g||g.dead||g.bisected||a.lion||a.rex||a.hahn||c.grounded||c.rising)return'fest';for(const k of FEST)if(a[k]!=null&&a[k]!==false&&a[k]!==0&&!(k==='finisher'&&window.AT3LAUF&&AT3LAUF.kampfschritt&&!(a.wind>0||a.swing>0||a.finHold>0))&&!(k==='finisher'&&(N.speer&&N.speer.SCHLAG[M.weapon(a).id]||N.zweihand&&M.weapon(a).id==='greatsword'/* FS22 */||N.hellebarde&&M.weapon(a).id==='halberd'/* FS26 */||N.kurz&&N.kurz.WAFFEN[M.weapon(a).id]/* FS21 */)&&!(a.finHold>0||a.wind>0&&a.technique==='groundFinish'||a.swing>0&&a.swingKind==='groundFinish')/* FS25: für Speer und Dreizack auch mitten im nächsten Schlag */)&&!(k==='finisher'&&N.wucht&&N.wucht.SCHLAG[M.weapon(a).id]&&!(a.finHold>0||a.wind>0&&a.technique==='groundFinish'||a.swing>0&&a.swingKind==='groundFinish')/* FS24: ebenso Keule, Streitkolben, Hammer */)&&!(k==='finisher'&&N.waffen&&N.waffen.offen(a))/* FS33: ebenso jede andere Waffe */&&!(k==='finisher'&&N.parade&&N.parade.offen(a)&&!(a.finHold>0||a.wind>0&&a.technique==='groundFinish'||a.swing>0&&a.swingKind==='groundFinish')/* FS30: ebenso mitten im Block */)/* FS17: Nach einem abgebrochenen Stoß am Boden bleibt finisher stehen, oft bis Kampfende (siehe sticht in kampflauf.js) */)return k;if(ZUSTAND.has(a.state))return a.state;for(const k of SPERRE)if(a[k]>0)return k;
 if(a.technique==='groundFinish'&&a.wind>0||a.swingKind==='groundFinish'&&a.swing>0)return'groundFinish';return null}
// Steht der Gegner näher, als die Haltungen gedacht sind, kommt der Körper weniger weit nach vorn und die Hüfte etwas zurück, sonst steckten die Köpfe ineinander. Getroffen wird trotzdem genau, das macht das Zielen
const enger=(P,e)=>{if(!(e>0))return P;const q=1-.85*e,z=3.5*e,o=Object.assign({},P);if(P.l!==undefined)o.l=P.l>0?P.l*q-z:P.l-z;if(P.n>0)o.n=P.n*q;o.x=(P.x>0?P.x*q:P.x||0)-6*e;const d=(P.l||0)-(o.l||0);for(const k of['m','o'])if(P[k])o[k]=[P[k][0]-d,P[k][1]];for(const k of['r','f'])if(P[k])o[k]=[P[k][0]-5*e,P[k][1],P[k][2]];return o};
// ══════ FS57: Handgemenge ══════ nur im Bild, für die Rechnung bleibt jeder, wo er ist
// NAH: ab diesem Abstand rückt jeder vom Gegner ab, so viel je Punkt, höchstens so weit · KOPF: so weit bleiben die Kopfmitten auseinander · GES: so weit bleibt eine ruhende Klinge von der Mitte des eigenen Gesichts weg
const NAH=[58,.36,10],KOPF=25,GES=11,HAELT=['grabbedBy','rearFinish','finishPush','lift','draggedBy','pinnedBy','pierceContact','splitPiece','reach','armYankAt'],haelt=a=>HAELT.some(k=>a[k]!=null&&a[k]!==false&&a[k]!==0)||a.neckFinishTimer>0;
// Abstand im Bild: weich hin und weich zurück, nie schneller als ein ruhiger Schritt. kr = was dem Kopf danach noch fehlt
function ruecke(V,S,a,g,d,c,t,sperre){const dt=kl(t-V.t,0,.05);let x=0,y=0;if(window.FS57&&g&&sperre!=='fest'&&!(a.fallTimer>0)&&!haelt(a)&&!haelt(g)&&!g.lion&&!g.rex&&!g.hahn&&g.g&&g.g.body){const r=kl((NAH[0]-d)*NAH[1],0,NAH[2])+S.kr,dx=(a.x-g.x)/Math.abs(c.sx),dy=(a.y-g.y)/c.sy,l=Math.hypot(dx,dy);if(l>1){x=dx/l*r*Math.abs(c.sx);y=dy/l*r*.5*c.sy}else x=-c.facing*r*Math.abs(c.sx)}
 if(!V.gut){S.px=x;S.py=y;return}const e=1-Math.exp(-9*dt),vx=(x-S.px)*e,vy=(y-S.py)*e,v=Math.hypot(vx,vy),f=v>60*dt?60*dt/v:1;S.px+=vx*f;S.py+=vy*f;if(!x&&!y&&Math.hypot(S.px,S.py)<.08)S.px=S.py=0}
// Der Kopf weicht dem gemalten Kopf des Gegners aus: erst richtet er sich auf, dann nimmt er die Brust zurück, dann rückt er ab. Jeder trägt seinen Teil, darum .75
function kopfFrei(B,V,S,P,g,c,co,t){const dt=kl(t-V.t,0,.05);let soll=0;if(g&&P&&window.FS57&&P.l!==undefined&&P.t!==undefined){let p=null;try{p=stelle(g,'head')}catch(e){}if(p){const k=P.k||[0,0,0],n=(P.n||0)*(.5+.5*co),C=Math.cos(n),s=Math.sin(n),hx=P.l+1+k[1]+10*Math.sin(k[0]),hy=-66+k[2]+10*(1-Math.cos(k[0])),dx=(p.x-B.c.X-V.vx/* Schritt mit der Faust, FS10 */)/c.sx-(C*hx-s*hy+(P.x||0)*(.4+.6*co)),dy=(p.y-B.c.Y-V.vy)/c.sy-(s*hx+C*hy+P.t);if(Math.abs(dy)<KOPF&&dx>-24)soll=kl((Math.sqrt(KOPF*KOPF-dy*dy)-dx)*.75,0,20)}}
 S.kf+=kl((soll-S.kf)*(1-Math.exp(-(soll>S.kf?24:9)*dt)),-90*dt,170*dt);if(!soll&&S.kf<.05)S.kf=0;let v=S.kf;S.kr=0;if(!(v>0)||!P||P.l===undefined)return P;
 const o=Object.assign({},P),n=Math.min(v*.5/58,Math.max(0,(P.n||0)+.05));if(n>0){o.n=(P.n||0)-n;v-=n*58*(.5+.5*co)}const l=Math.min(v,Math.max(0,P.l+3));if(l>0){o.l=P.l-l;v-=l;for(const h of['m','o'])if(P[h])o[h]=[P[h][0]-l*.7,P[h][1]]}S.kr=Math.min(8,Math.max(0,v));return o}
// Die Waffe liegt in Ruhe nicht vor dem eigenen Gesicht: Die Hand weicht quer zur Klinge aus, nach vorn oder oben. Ein schneller Schwung geht wie bisher vorbei, im Treffer zählt nur die Trefferstelle
function gesicht(B,A,M1,O1,w,k){const S=B.nun,c=B.c,h=B.kp,dt=kl(S.t-B.vor.t,0,.05);let v=0,nx=0,ny=0;S.gs9=null;if(window.FS57&&A&&h&&c.spitze&&!c.hinten&&!c.links&&!(B.Z&&(B.Z.kreuz||B.Z.am))&&!B.GS&&!A.wo&&!A.greif&&!A.steck&&w===w){const ux=Math.cos(w),uy=Math.sin(w),m=1-sanft((M1.y-h[1]-2)/10)/* Hand unter dem Gesicht: nach vorn, daneben: nach oben */,q=(m*ux+uy)/Math.hypot(1,m)*1.41,sg=q>0?-1:1;nx=-uy*sg;ny=ux*sg;const L=c.spitze*(A.v||1),x=h[0]+2-M1.x,y=h[1]-M1.y,l=x*ux+y*uy,s=-(x*nx+y*ny);const ruh=B.vor.gs9===null||!dt?0:1-sanft(Math.abs(s-B.vor.gs9)/dt/170);S.gs9=s;/* liegt sie still quer vor dem Gesicht, weicht sie ganz nach vorn aus, schwingt sie nur vorbei, geht es auf der anderen Seite weiter */v=(s>0?Math.max(0,GES-s):Math.max(0,GES+s)*(1-ruh)+(GES-s)*ruh*sanft((s+GES+4)/4))*sanft(Math.abs(q)/.42)*sanft((l+3)/6)*sanft((L+6-l)/6)*(1-k)}
 S.gs+=(v-S.gs)*(1-Math.exp(-(v>S.gs?16:22)*dt));if(!v&&S.gs<.05)S.gs=0;const z=S.gs*(1-k);if(z>0){M1.x+=nx*z;M1.y+=ny*z;if(B.griff||c.stange){O1.x+=nx*z;O1.y+=ny*z}}}
const heil=(g,L)=>{for(const k of L){const p=g.body[k];if(p&&(p.missing||p.fracture))return false}return true},ARMR=['rs','rua','rfa','rh'],ARML=['ls','lua','lfa','lh'],BEINE=['lt','rt','lsh','rsh','lf','rf'];
// RN: rennt er gerade im neuen Lauf, gehört ihm der ganze Körper
const rennt=(a,w)=>{const B=window.AT3LAUF&&AT3LAUF.bild;if(!B||!B.hol||!(a.moveSpeed>1.5))return false;try{const q=B.hol(a,w);return!!q&&q.k>.05}catch(e){return false}};
const spitze=w=>w.id==='fist'?0:(M.bladeSurface?.(w.id,w.item?.q||0,w.item)?.tip||({mace:32,hammer:33,club:30})[w.id]||30)*(w.id==='greatsword'?1.22:w.sprite===1?1.1:1);
const fest=(a,k,v)=>{if(a[k]===v)return;if(Object.prototype.hasOwnProperty.call(a,k))a[k]=v;else if(v!==undefined)Object.defineProperty(a,k,{value:v,writable:true,configurable:true,enumerable:false})};

// ══════ Der laufende Schlag: ab dem Ausholen, bis die nächste Bewegung kommt ══════
function schlagVon(a,w,S,V,t){const nah=!w.ammo&&!['shoot','groundFinish','kick','shieldBash'].includes(a.wind>0?a.technique:a.swingKind),wi=a.wind>0&&nah,sw=a.swing>0&&nah,p=a.pendingStrike,R=TEMPO();let s=V.gut?V.schlag&&{...V.schlag}:null;
 const neu=wi&&(!s||s.traf||s.phase!=='w'||a.wind>s.uhr+.02)||sw&&!wi&&(!s||s.traf&&s.phase==='s'&&a.swing>s.uhr+.02||s.traf&&s.phase==='aus');
 let bis=null;if(wi){let T=.3;try{T=M.meleeTiming(a.g,w,a.technique).swing}catch(e){}bis=(a.wind+.55*T)/R}else if(sw&&p)bis=Math.max(0,p.left)/R;
 if(neu&&bis!=null)s={nr:(s?s.nr:0)+1,art:wi?a.technique:a.swingKind,tT:t+bis,t0:t,gesamt:Math.max(.05,bis),traf:false,phase:'',uhr:0,stelle:null,wen:null};
 if(!s)return null;
 if(!s.traf){if(bis!=null){const d=t+bis-s.tT;if(Math.abs(d)>.034)s.tT+=d;else s.tT+=d*.15}else if(sw||s.phase==='s'){s.traf=true;s.tT=Math.min(s.tT,t)}else return null}      // Ausholen abgebrochen
 if(p&&sw){s.stelle=p.ef&&p.ef.partId||s.stelle;s.wen=p.target&&p.target.id||p.target}
 /* FS46: Steht der Kampf in der Nahaufnahme oder Zeitlupe still, läuft die Bilduhr weiter. Dann hält auch der Schlag an, sonst wäre er zu Ende, während der Getroffene noch im Treffer steht */if(F46){const bt=M.s.battle?.time,d=t-V.t;if(V.gut&&s.bt===bt&&!M.kinoReplay?.active){if(d>0){s.still=(s.still||0)+d;if(s.still>.05&&s.traf)s.tT+=d}}else s.still=0;s.bt=bt}
 s.phase=wi?'w':sw?'s':'aus';s.uhr=wi?a.wind:sw?a.swing:0;s.bis=s.traf?0:Math.max(.001,s.tT-t);s.nach=s.traf?Math.max(0,t-s.tT):0;s.rest=sw?a.swing/R:0;return s.nach>3?null:s}
function trefferVon(a,t){const L=TREFFER.get(a);if(!L)return null;const u=M.s.battle?.time||0;for(let i=L.length-1;i>=0;i--){const e=L[i],d=u-e.t;if(d>=-1e-6&&d<2.5)return Object.assign({},e,{seit:Math.max(0,d)})}return null}
// Wo ist eine Stelle gerade gemalt? Beine kennt gangarten.js nur ungefähr (Mitte des Körpers), darum hier aus den gemerkten Gelenken
function stelle(v,id){const q=/^[lr](t|sh|f)$/.test(id)&&v._vK&&v._anch&&v._anch[id];if(q){const m=v._vK;return{x:v.x+m.a*q.x+m.c*q.y+m.e,y:v.y+m.b*q.x+m.d*q.y+m.f}}return M.gait?.anchor?.(v,id)||M.contactAnchor?.(v,id)||null}
const streu=(a,n)=>{const s=String(a.id);let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h=Math.imul(h^(n|0)+0x9e37,0x5bd1e995);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return((h^h>>>15)>>>0)/4294967296};

// FS10: Der Schläger geht im Bild einen Schritt auf den Gegner zu, wenn die Faust sonst nicht ankäme (Weg und Grenzen: naeher in faust.js). nx, ny = Rest des vorigen Schritts, klingt ab; vx, vy = Versatz jetzt, im Feldmaß.
// Nach dem Treffer hält er kurz und geht dann zurück. Trifft er gleich noch einmal, geht es von dort weiter
const ZURUECK=4.2,unten=v=>!!(v.down||v.g&&v.g.dead||v.fallTimer>0);
function schritt10(B,V,S,P,a,v,s,g,li,c,X,Y,dick,an){const t=S.t,d=t-V.t;if(!(d>0&&d<LUECKE))V.vx=V.vy=V.nx=V.ny=0;const e=Math.exp(-ZURUECK*kl(d,0,LUECKE));if(s.traf&&s.nach>.07||!an){S.nx=S.vx=V.vx*e;S.ny=S.vy=V.vy*e;return true}
 const n=B.K.n,cc=Math.cos(n),ss=Math.sin(n),sd=(P.s||0)*B.dr,rx=B.K.l+(li?sd-9:9-sd*.7),Q=MERK.get(v),vv=Q&&Q.nun?Q.nun:null,q=N.kern.naeher((g.x-X)/c.sx,(g.y-Y)/c.sy,cc*rx+ss*49+B.K.x,ss*rx-cc*49+B.K.t,(v.x+(vv?vv.vx+vv.px:0)-a.x-S.px)/c.sx,(v.y+(vv?vv.vy+vv.py:0)-a.y-S.py)/c.sy,ARM-.5+dick+4,unten(v));
 // Der Weg beginnt schon beim Ausholen (Ziel Brust); steht die wirkliche Stelle fest, geht es von dort weich weiter dorthin
 const neu=s.w10!==(s.stelle?2:1);if(neu){s.w10=s.stelle?2:1;s.b10=Math.max(.03,s.bis)}const u=s.traf?1:sanft(1-(s.bis-.012)/s.b10);S.nx=neu?V.vx:V.nx*e;S.ny=neu?V.vy:V.ny*e;S.vx=S.nx+(q[0]*c.sx-S.nx)*u;S.vy=S.ny+(q[1]*c.sy-S.ny)*u;if(s.traf){S.nx=S.vx;S.ny=S.vy}
 B.q10=q;if(q[2]>0&&s.stelle){B.K.t=Math.min(15,B.K.t+q[2]*u);B.K.l+=q[2]*.25*u}return true}

// ══════ Ein Bild vorbereiten, gerufen aus drawGladiatorBody. null = heutiges Bild ══════
// FS10: Sind nur die Fäuste eingeschaltet (seit FS19 nur noch mit ?fs19=0), läuft der Kern nur, solange im Kampf jemand mit bloßen Händen dabei ist (einmal je Bilduhr nachgesehen). Dann für alle, damit einer, dem die Waffe aus der Hand fällt, weich in die Deckung kommt
const NUR=window.FSNUR||null;let nurT=-1,nurDa=false;
const dabei=(t,a)=>{if(!NUR||N.regie&&N.regie.dabei(a)/* FS40 */||N.jubel&&N.jubel.laeuft(a)/* JB1: beim Jubeln alle, JB6: mitten im Kampf nur der eine */)return true;if(t!==nurT){nurT=t;nurDa=M.s.battle.actors.some(a=>a.g&&a.g.body&&!a.g.dead&&!a.down&&M.weapon(a).id===NUR)}return nurDa};
function bild(a,w,t,c){if(!reihe.length&&!N.kern.ausdruck||!M.s.battle||!(t===t)||!dabei(t,a))return null;if(kampf!==M.s.battle){kampf=M.s.battle}
 let B=MERK.get(a);if(!B){MERK.set(a,B=new Bild());B.a=a/* FS23 */}
 // Dasselbe Bild noch einmal gemalt: vom vorigen Bild aus neu rechnen. Zeitsprung (Wiederholung, lange nicht gemalt): neu anfangen
 if(B.nun.t!==t){const V=B.vor;B.vor=B.nun;B.nun=V;const d=t-B.vor.t;if(!(d>0&&d<LUECKE))B.vor.gut=false}
 const V=B.vor,S=B.nun;kopiere(S,V);S.t=t;S.gut=true;S.da=0;S.facing=c.facing;
 if(V.tr&&V.gut&&V.facing!==c.facing)V.tr=AT3LAUF.kampfschritt.gedreht(V.tr);/* FS17 */
 /* FS20: dreht er sich gerade um sich selbst, bleibt die Haltung in ihm dieselbe, nur die Füße wechseln die Seite */const W=B.wende||0;if(W&&V.gut&&V.facing!==c.facing||!W&&B.wendeAlt&&V.gut&&V.facing!==c.facing){V.facing=c.facing;V.fuss={r:null,l:null};V.da&=~(63<<7)}B.wendeAlt=W;const gewendet=W&&Math.cos((a.a||0)-W)*c.facing<0;
 let X=a.x+c.ox,Y=a.y+c.oy;
 /* FS4: lief keine Bewegung, dreht er sich um wie im heutigen Bild, sonst hinge die Waffe im Treffer kurz hinterher */if(V.gut&&V.facing!==c.facing&&!V.zug&&V.q.every((x,i)=>x==='alt'&&!V.o[i]))V.gut=false;
 if(V.gut&&V.facing!==c.facing){for(const i of[1,2,3,4,6,13,15,19/* FS27 */]){V.p[i]=-V.p[i];V.v[i]=-V.v[i]}V.p[17]=Math.PI-V.p[17];V.facing=c.facing;V.fuss={r:null,l:null};V.da&=~(63<<7);for(let i=0;i<KN;i++)V.q[i]='gedreht'}      // umgedreht: von der gespiegelten Haltung aus weiter
 let an=(a.a||0)-W;if(V.gut&&V.ang!=null)an=V.ang+dreh(an-V.ang)*(1-Math.exp(-14*(t-V.t)));S.ang=an;S.geht=a.moveSpeed>(V.gut&&V.geht?6:16);
 const co=Math.abs(Math.cos(an)),si=Math.sin(an);B.c={X,Y,VX:V.gut?V.X:X,VY:V.gut?V.Y:Y,sx:c.sx,sy:c.sy,fx:.55+.45*co,fy:.28*si*(1-co*.5),tief:si,hinten:c.back,spitze:0};S.X=X;S.Y=Y;
 S.schlag=schlagVon(a,w,S,V,t);const sperre=gesperrt(a,c),lauf=!sperre&&rennt(a,w);
 const z={a,w,t,seit:0,geht:S.geht,vor:Math.cos(an)*c.facing,tief:si,hinten:c.back,schlag:S.schlag,treffer:trefferVon(a,t),wurf:n=>streu(a,n),abstand:999,/* FS4 */get koennen(){return N.koennen?N.koennen.von(a,S.schlag):null},get mut(){return N.mut?N.mut.von(a):50},block:!!(M.blockContact?.ownsStrike?.(a)||M.blockContact?.planned?.(a)),arm:{r:heil(a.g,ARMR),l:heil(a.g,ARML)}};
 let z57=null,roh=999;{const g=a.target!=null&&M.s.battle.actors.find(x=>x.id===(a.target.id||a.target));if(g&&!g.down&&!(g.g&&g.g.dead)&&!(g.fallTimer>0)){z.abstand=Math.hypot((g.x-a.x)/c.sx,(g.y-a.y)/c.sy*1.4);roh=z.abstand;z57=g}/* FS57 */if(window.FS57||V.px||V.py){ruecke(V,S,a,z57,z.abstand,c,t,sperre);X+=S.px;Y+=S.py;B.c.X=S.X=X;B.c.Y=S.Y=Y;if(z57){const G=MERK.get(z57),q=G&&G.nun;z.abstand=Math.hypot((z57.x+(q?q.px:0)-a.x-S.px)/c.sx,(z57.y+(q?q.py:0)-a.y-S.py)/c.sy*1.4)}}}
 if(N.schild)N.schild.vor(z);/* FS27 */if(N.parade)N.parade.vor(z);/* FS30 */
 let D=null,P=null,P0=null,li=false;if(sperre!=='fest')for(const q of reihe){if(lauf&&!q.imLauf/* FS35 */||sperre&&!(q.trotz&&q.trotz.includes(sperre))&&!(N.parade&&N.parade.trotzdem&&N.parade.trotzdem(z,q,sperre))/* FS56 */||S.geht&&!q.lauf)continue;try{let g=q.gilt(z);if(g===false||g==null)continue;if(typeof g==='object'){li=!!g.links;g=g.key??1}else li=false;if(w.id==='fist'&&S.schlag&&(li?!z.arm.l&&z.arm.r:!z.arm.r&&z.arm.l))li=!li;/* gebrochener oder fehlender Arm: die andere Hand schlägt */const key=q.id+'|'+g+(li?'|l':'');z.seit=S.key===key?t-S.seit:0;let h=q.haltung(z);if(!h)continue;if(N.parade)h=N.parade.mitten(z,h,q.rang||0);/* FS30: Konter aus der Abwehr */if(S.key!==key){S.key=key;S.seit=t}D=q;P=P0=li?links(h):h;/* FS8: mitten im eigenen Schlag getroffen, der Kopf zuckt */if(N.kern.zucken&&z.treffer)P=P0=N.kern.zucken(z,P0,q.id);break}catch(e){aus[q.id]=e;console.error('FS3 Bewegung '+q.id+' abgeschaltet:',e);ordnen();return bild(a,w,t,c)}}
 /* FS35: im Gehen gehören Beine und Pendeln dem Lauf (gehen.js), die Bewegung bringt nur Arme und Kopf mit */const imLauf=lauf&&D?D.imLauf(z,P):null;if(imLauf)P=P0=imLauf.arme;
 S.zug=D?D.id:null;if(!D)S.key=null;
 // FS34: Färbung aus der Selbstsicherheit (haltung.js)
 let A=null;if(N.kern.ausdruck&&(!lauf||a.moveSpeed<50)&&(D?D.ausdruck!==false:!sperre))try{A=N.kern.ausdruck(z);if(A&&lauf){/* FS16: im neuen Gehen gehören Arme, Beine und das Pendeln dem Lauf, nur Rumpf, Schultern und Kopf färben sich */A.arme=null;A.t[0]*=.2}}catch(e){aus.ausdruck=e;N.kern.ausdruck=null;console.error('FS34 abgeschaltet:',e)}
 /* FS18 (at3/kampflauf/gang.js): Atem, Schwanken, Last */const G18=window.AT3LAUF&&AT3LAUF.manier;if(G18&&G18.an&&!imLauf/* FS35 bringt seine Farbe mit */&&(!lauf||a.moveSpeed<50)&&(D?D.ausdruck!==false:!sperre))try{A=G18.faerbe(z,A,lauf,!!(P&&P.vorn))}catch(e){aus.manier=e;G18.an=false;console.error('FS18 abgeschaltet:',e)}
 if(imLauf)A=imLauf.farbe;/* FS35 */
 /* FS24: ein Schlag mit Keule, Streitkolben oder Hammer drückt ihn zusammen */if(N.wucht&&sperre!=='fest'&&!lauf&&!(D&&D.id==='waffen-treffer')/* FS31: die eigene Antwort staucht schon */)try{A=N.wucht.stauch(a,A)}catch(e){aus.stauch=e;N.wucht.stauch=(a,A)=>A;console.error('FS24 Stauchen abgeschaltet:',e)}
 /* FS17 (at3/kampflauf/schritt.js): Gewicht, Laufrichtung und Antäuschen färben die Grundhaltung */const KS17=window.AT3LAUF&&AT3LAUF.kampfschritt,W17=KS17&&KS17.an&&P?KS17:null;if(D&&P&&N.schild&&z.fs27a&&!li&&(D.rang||0)<24&&!/^schild-/.test(D.id)&&!D.eigenerSchild/* FS35 */)P=P0=N.schild.trage(z,P0,D.rang||0);/* FS27 */if(W17&&(D.rang||0)<=0)P=P0=W17.haltung(z,P0,V.tr);
 if(A&&P)P=P0=koerper(P0,A);if(P&&D.platz!==false){/* FS8: fällt der Gegner um oder wechselt das Ziel, springt der Abstand; der Körper braucht dafür einen Augenblick */const e=sanft((PLATZ[1]-(w.id==='fist'?roh/* FS57: mit der Faust geht er gleich wieder heran */:z.abstand))/(PLATZ[1]-PLATZ[0])),h=V.gut&&V.zug?7*(t-V.t):9;S.eng=kl(e,V.eng-h,V.eng+h);P=enger(P,S.eng)}
 /* FS57 */if(window.FS57||S.kf||S.kr)P=kopfFrei(B,V,S,P,z57&&D&&D.platz!==false&&!W&&!lauf?z57:null,c,co,t);
 {const d=V.gut?1-Math.exp(-24*(t-V.t)):1;S.um+=(Math.max(A?A.um:0,P&&P.um||0/* FS8 */)-S.um)*(P&&P.um?1-Math.exp(-48*(V.gut?t-V.t:1)):d);S.sch+=((A?A.sch:0)-S.sch)*d;if(S.um<.002)S.um=0;if(Math.abs(S.sch)<.01)S.sch=0;/* Kopf wenden: erst schmal, dann nach hinten */B.um=S.um?(S.um<.5?1-S.um*1.1:-.45-(S.um-.5)*1.1):1}
 const s=S.schlag,q=D?S.key:'alt',mit=A?'~':'',eile=s&&!s.traf?s.bis:0;B.eile=D?eile:0;B.T=Math.max(.03,Math.min(D&&D.weich||.16,eile>0&&(D||V.zug==='jubel-kurz'/* JB6: der Rest des Jubels ist vor dem eigenen Schlag weg */)?Math.max(.05,eile*.75):9));
 /* FS54: gleich trifft ihn etwas, und im Bild klingt noch ein kurzer Jubel ab: der Rest ist ein Bild vorher weg, auch einer, der schon länger ausklingt */{const J6=N.jubel&&N.jubel.kurz,n=J6&&J6.eile?J6.eile(a,t):9;if(n<.4&&V.gut){const l=n-(t-V.t)-.016/* so lange noch, gut ein Bild abgezogen */,T=Math.max(.012,l*.7);B.T=Math.min(B.T,Math.max(.012,l*.9));if(t!==V.t)for(let i=0;i<KN;i++)if(V.o[i]&&V.T[i]-(t-V.t0[i])>Math.max(.012,l*.97)){V.q[i]='eile';B.T=Math.min(B.T,T)}}}
 /* FS23 */let AN=null;if(D&&D.anker&&(s||D.frei/* FS32 */))try{AN=D.anker(z)}catch(e){}
 /* FS27: blockt nur der Schild, bleibt die Waffenhand bei ihrer Bewegung, den Schild führt schild.js am Kontaktpunkt weiter */const SB=!!(D&&P&&N.schild&&z.fs27a&&!li&&z.arm.l&&!M.blockContact?.ownsStrike?.(a)),
  /* … und schlägt er selbst auf einen Schild, führt seine Bewegung den Arm, bis die Klinge am gemalten Schildrand (block-contact.js) ankommt */GS=D&&P&&N.schild&&!AN&&s?N.schild.klinge(a,s,z,D):null;
 const PA=!!(D&&P&&N.parade&&N.parade.eigen(z,D));/* FS30: Klinge an Klinge führt parade.js, nicht block-contact.js */const body=D&&P,aR=z.arm.r,aL=z.arm.l,arm=body&&(P.m||P.o)&&(aR||aL)&&(!spitze(w)||(w.hand==='l'?aL:aR))&&!(z.block&&!AN&&!SB&&!GS&&!PA&&(w.id!=='fist'||M.usableShield?.(a)))/* Klinge oder Schild im Block: die Arme gehören block-contact.js */,trr=W17?W17.lage(V,S,B.c,z,P,D):null,bein=body&&P.r&&P.f&&(!S.geht||D.beine/* FS7: Tritt */||P.beine/* FS15: Nachschritte beim Taumeln */||trr&&trr.r)&&(D.knie/* FS15: auch das verletzte Bein kniet */||(D.rang||0)<=0&&G18&&G18.traegt&&G18.traegt(a)/* FS52: im Stehen und im Kampfschritt trägt auch das schwer verletzte Bein */||heil(a.g,BEINE)&&!(M.legImpairment&&(M.legImpairment(a.g,'l')>.5||M.legImpairment(a.g,'r')>.5)));
 S.tr=trr;B.W=trr&&trr.r?W17:null;/* FS17 */
 B.K=body&&P.t!==undefined?{t:P.t,n:(P.n||0)*(.5+.5*co),x:(P.x||0)*(.4+.6*co),l:P.l||0,k:P.k||[0,0,0],sv:P.sv/* FS27 */}:null;B.A=arm?(aR&&aL?P:Object.assign({},P,{m:aR?P.m:undefined,o:aL?P.o:undefined})):null;B.B=bein?P:null;B.knie=!!(bein&&D.knie)/* FS15 */;B.G=A&&!B.K?A:null;B.lauf=lauf;B.F=null;if(A&&A.arme&&(w.hand==='l'?aL:aR))B.F=Object.assign(A.arme,{zwei:!!w.twoHand,andere:!w.twoHand&&(w.hand==='l'?aR:aL),frei:z.abstand-13-(B.K?B.K.x:0)});B.c.links=w.hand==='l';/* FS26 */B.c.hb=!!N.hellebarde&&w.id==='halberd';B.c.stange=B.c.hb&&w.hand!=='l'&&aR&&aL&&!c.grounded&&!c.rising&&!ZUSTAND.has(a.state)&&!(N.gruppe&&N.gruppe.einhand&&N.gruppe.einhand(a))&&(!sperre||/^(stagger|dodgeTimer|jumpTimer|kickTimer|postKickPose|sandKick)$/.test(sperre));B.c.facing=c.facing;B.c.schild=!!z.fs27a;B.SP=arm&&z.fs27a&&P.o?P:null;B.GS=arm&&GS?GS:null;B.SH=SB&&arm&&P.o?N.schild.hand(z,D):null;/* FS27 */B.qk=(B.K?q:'alt')+mit;B.qa=(arm?q+(B.SH&&B.SH.art==='block'?'b':'')/* FS27 */:'alt')+(B.F?'~':'');B.qb=bein?q:'alt';B.koerper=!!B.K;B.dr=.25+.75*co;B.dreh=0;B.lang=1;B.griff=!!(D&&(typeof D.griff==='function'?D.griff(z)/* FS30 */:D.griff)&&arm&&aR&&aL);B.ellbogen=!!(D&&D.ellbogen);
 // FS10: Beim Ausholen steht noch nicht fest, was er trifft. Er geht schon einmal auf die Brust des Gegners zu
 let ab=null;if(arm&&s&&!s.stelle&&!s.traf&&N.kern.naeher&&w.id==='fist'&&B.K&&/^faust-(gerade|haken|tief|mitten)$/.test(D.id)&&a.target!=null&&z.abstand<95)try{const v=M.s.battle.actors.find(x=>x.id===(a.target.id||a.target)),g=v&&stelle(v,'chest');if(g){ab=schritt10(B,V,S,P,a,v,s,g,li,c,X,Y,FAUST+5.5,true);X+=S.vx;Y+=S.vy}}catch(e){}
 // Trefferstelle: dort, wo sie gerade gemalt ist. Vor dem Treffer wächst das Zielen, danach klebt die Faust noch kurz daran
 B.Z=B.S=null;B.c.spitze=spitze(w)+(B.c.hb&&arm&&P.d||0)/* FS26 */;if(arm&&s&&!GS&&D.ziel!==false&&s.stelle&&s.wen!=null){const v=M.s.battle.actors.find(x=>x.id===s.wen);let g=null;try{g=v&&stelle(v,s.stelle);if(g&&D.versatz){const q=D.versatz(z);if(q)g={x:g.x+q[0]*c.sx,y:g.y+q[1]*c.sy}}/* FS7, FS23 */if(g&&N.abwehr)g=N.abwehr.ziel(v,a,s,g);/* FS9: auf die Deckung oder dorthin, wo er eben noch war */if(g&&N.parade)g=N.parade.ziel(v,a,s,g);/* FS30: auf die Klinge des anderen */if(g&&N.kern.liegend&&w.id==='fist'&&unten(v))g=N.kern.liegend(v,s,g,q=>(q.x-X)/c.sx)/* FS10 */}catch(e){}
  const ST=s.traf&&D.steckt?D.steckt(z):null/* FS23 */,k=s.traf?D.daneben&&D.daneben(z)?1-sanft(s.nach/.08)/* FS6: vorbei, die Faust klebt nicht */:ST?1-sanft((s.nach-ST.bis)/ST.weg):1-sanft((s.nach-.04)/.13):sanft(1-(s.bis-.012)/Math.min(D.zielt||.13,s.gesamt*.5));B.S=g&&(typeof D.bremst==='function'?D.bremst(z)/* FS22 */:D.bremst)&&!(D.ende&&D.ende(z))&&s.traf&&!(D.daneben&&D.daneben(z))&&s.nach<.42?{x:g.x,y:g.y,links:li,frei:D.schneide&&D.schneide(z)?6:3,k:1-sanft((s.nach-.26)/.16)}:null;
  if(g&&!gewendet&&N.kern.naeher&&w.id==='fist'){ab=schritt10(B,V,S,P,a,v,s,g,li,c,X,Y,(g.dick??HALB[s.stelle]??5)+FAUST-1.5,B.K&&t);X+=S.vx;Y+=S.vy}
  if(g&&k>0&&!gewendet){B.Z={x:g.x,y:g.y,k,links:li,dick:g.dick??HALB[s.stelle]??5,tief:0,schneide:D.schneide&&D.schneide(z)||false,zwei:!!(D.zweihand&&D.zweihand(z)),vorn:!!D.vorn&&P.g!==undefined&&!li&&z.arm.l/* FS26 */,stich:typeof D.stich==='function'?!!D.stich(z)/* FS22 */:!!D.stich,ende:D.ende&&D.ende(z)||0,gl:P.g!==undefined&&!li&&z.arm.l/* FS25 */};
   // Reicht der Arm nicht, geht die Hüfte mit
   if(B.K){const cc=Math.cos(B.K.n),ss=Math.sin(B.K.n),sd=(P.s||0)*B.dr,rx=B.K.l+(li?sd-9:9-sd*.7),ry=-49,gx=cc*rx-ss*ry+B.K.x,gy=ss*rx+cc*ry+B.K.t,dx=(g.x-X)/c.sx-gx,dy=(g.y-Y)/c.sy-gy,LT=B.Z.ende||B.c.spitze*(B.Z.schneide&&B.Z.schneide.fest?B.Z.schneide.am:1)/* FS25, FS26 */,d=Math.hypot(dx,dy)-(LT||B.Z.dick+FAUST-1.5);let m=d-ARM+.5;if(B.Z.gl){/* FS25: die führende Hand greift am Schaft und muss auch reichen */const rx=B.K.l+sd-9,ex=(g.x-X)/c.sx-(cc*rx-ss*ry+B.K.x),ey=(g.y-Y)/c.sy-(ss*rx+cc*ry+B.K.t);m=Math.max(m,Math.hypot(ex,ey)-LT-ARM+(B.Z.ende?-6:6.5))}if(B.Z.zwei){/* FS23: die hintere Schulter muss auch reichen */const rx=B.K.l+(li?9-sd*.7:sd-9),ex=(g.x-X)/c.sx-(cc*rx-ss*ry+B.K.x),ey=(g.y-Y)/c.sy-(ss*rx+cc*ry+B.K.t);m=Math.max(m,Math.hypot(ex,ey)-B.c.spitze-ARM-8.5)}if(m>0){const v=Math.min(B.Z.zwei||B.Z.stich?13+7*sanft((z.abstand-52)/20)+(B.Z.vorn?9*sanft((z.abstand-100)/25):0):B.Z.vorn?13+16*sanft((z.abstand-85)/40)/* FS26: der lange Schritt */:13,m)*k,ux=(N.kern.naeher?dx/* FS10: steht er schon hinter ihm, beugt er sich nicht noch weiter weg */:Math.abs(dx))/(Math.hypot(dx,dy)||1),uy=Math.max(0,dy/(Math.hypot(dx,dy)||1));B.K.x+=v*.6*ux;B.K.l+=v*.4*ux+v*.35*uy;B.K.t+=v*.7*uy}else if(d<9&&!B.Z.stich){B.K.l-=Math.min(5,9-d)*k}}}}
 // FS10: kein Schlag, der Reichweite braucht: der Versatz im Bild klingt ab, er geht zurück an seinen Platz
 if(!ab&&t-V.t<LUECKE&&t>V.t&&(V.vx||V.vy)/* auch wenn er sich gerade umdreht und die Haltung neu beginnt: sein Platz springt nicht */){const e=Math.exp(-ZURUECK*(t-V.t));S.nx=S.vx=Math.abs(V.vx)<.15?0:V.vx*e;S.ny=S.vy=Math.abs(V.vy)<.15?0:V.vy*e;S.nt=0;X+=S.vx;Y+=S.vy}else if(!ab)S.nx=S.ny=S.nt=S.vx=S.vy=0;
 /* JB1: der Jubelnde tritt im Bild neben den Liegenden; danach klingt der Versatz wie oben ab */{const q=N.gruppe&&N.gruppe.versatz(a)/* FS39 */||N.jubel&&N.jubel.versatz(a)||N.ende&&N.ende.versatz(a)/* FS32: er tritt an den Liegenden heran */||N.wurf&&N.wurf.versatz(a)/* FS29: Anlauf */;if(q){X+=q[0]-S.vx;Y+=q[1]-S.vy;S.vx=q[0];S.vy=q[1]}}
 B.vx=S.vx+S.px;B.vy=S.vy+S.py;/* FS57 */B.c.X=S.X=X;B.c.Y=S.Y=Y;
 if(AN){B.S=null;B.Z=AN.k>0&&B.A?{x:AN.x,y:AN.y,k:AN.k,links:li,am:AN.am,zeigt:AN.zeigt,dick:0,tief:0}:null}/* FS23 */
 /* FS30: beide Waffen gehen durch denselben Punkt */if(PA&&arm){const PK=N.parade.kreuzung(z,D),F=z.fs30k&&z.fs30k.rolle==='a'?z.fs30k.e:null;/* FS33: fällt der geplante Block aus, zielt er wieder wie sonst auf die Stelle, die er trifft (weicher Weg dorthin: N.parade.ziel). Vorher zielte er dann auf gar nichts, und rund jeder sechste Treffer ging im Bild daneben */if(!(F&&F.ab!=null&&F.tat==null&&B.Z)&&(PK||F)){B.S=null;B.Z=PK}}
 B.Y=arm&&D&&w.id==='fist'&&N.parade&&N.parade.hand2?N.parade.hand2(z,D):null;/* FS56: die freie Hand am Stiel */
 // Weit auseinander stehende Füße: der Körper geht so tief, dass beide Beine reichen, statt einen Fuß nachzuziehen
 if(B.K&&bein){const c1=Math.cos(B.K.n),s1=Math.sin(B.K.n);let t1=B.K.t;for(const[sd,hx,Q]of[['r',6,P.r],['l',-6,P.f]]){if(B.W){t1=Math.max(t1,Math.min(15,B.W.tief(B,sd,hx,c1,s1)));continue}/* FS17 */const F=V.gut&&V.fuss[sd],gx=F&&F.seit<0?(F.x-X)/c.sx:Q[0]*B.c.fx,gy=F&&F.seit<0?(F.y-Y)/c.sy:Q[1]+Q[0]*B.c.fy,d=Math.min(29,Math.abs(gx-c1*hx-30*s1-B.K.x));t1=Math.max(t1,Math.min(15,gy-Math.sqrt((BEIN-.3)*(BEIN-.3)-d*d)-s1*hx+30*c1))}/* FS8: hebt er den Fuß, kommt der Körper weich wieder hoch */const h=t1-B.K.t,v=V.gut&&V.zug?V.senk-90*(t-V.t):0;S.senk=Math.max(h,v,0);/* FS51: setzt er den Fuß weit weg, geht der Körper in ein paar Bildern hinunter statt in einem */if(!window.FS51AUS&&V.gut&&D&&V.zug===D.id&&/^(faust-treffer$|gleich-)/.test(D.id))S.senk=Math.min(S.senk,Math.max(V.senk,0)+200*(t-V.t));B.K.t=Math.max(B.K.t,Math.min(15,B.K.t+S.senk))}else{/* FS10: gehören die Beine ein Bild lang dem Gehen, kommt der Körper auch dann weich hoch */S.senk=V.gut&&V.zug?Math.max(0,V.senk-90*(t-V.t)):0;if(B.K&&S.senk)B.K.t=Math.max(B.K.t,Math.min(15,B.K.t+S.senk))}
 const st=!!(arm&&s);fest(a,'fsHand',st&&li?'l':undefined);fest(a,'fsSchlag',st&&(!s.traf||s.nach<.16)||undefined);fest(a,'fsStoss',st&&(s.traf?s.nach<.05:s.bis<.03)||undefined);fest(a,'fsZiel',st&&s.stelle&&(!s.traf||s.nach<.3)?(N.abwehr&&N.abwehr.teil(a,s))/* FS9: die Faust landet auf dem Arm */||(N.parade&&N.parade.teil(a,s))/* FS30: die Klinge auf der Waffe des anderen */||s.stelle:undefined);
 B.ruht=!D&&V.gut&&V.q.every((x,i)=>x==='alt'&&!V.o[i]);return B}
// FS20: gerufen aus arena.js, bevor die Figur gemalt wird: um wie viel ist sie gedreht? Immer erst der Rücken. schmal macht sie dabei seitlich schmaler
function wende(a,t){const B=MERK.get(a);if(!B)return 0;B.wende=0;if(N.parade&&t-B.nun.t<LUECKE){/* FS30: dreht sich beim Ausweichen weg */const u=N.parade.wende(a,t);if(u>0)return B.wende=(Math.cos(a.a||0)>=0?-1:1)*2*Math.PI*u}const S=B.nun,s=S.schlag,D=s&&S.zug&&t-S.t<LUECKE&&(!s.traf||zuege.get(S.zug)?.wendeNach/* FS22 */)&&zuege.get(S.zug);if(!D||!D.wende||aus[D.id])return 0;const bis=s.tT-t,u=D.wende(a,{...s,bis:Math.max(0,bis),nach:Math.max(0,-bis)});if(!(u>0&&u<1))return 0;return B.wende=(Math.cos(a.a||0)>=0?-1:1)*2*Math.PI*u}
Bild.prototype.schmal=function(){return this.wende?this.nun.zug==='waffen-weichen'?.66+.34*Math.abs(Math.cos(this.wende))/* FS30 */:.45+.55*Math.abs(Math.cos(this.wende)):1};
N.kern={spitze/* FS17 */,gesperrt/* JB6 */,zug,wende,ohne,zuege,aus,bild,kurve,mische,links,federn,schlagzeit,stelle,RUHE,HALT,vergiss(){for(const b of M.s.battle?.actors||[])MERK.delete(b)},von:a=>MERK.get(a)};
if(window.AT3LAUF&&AT3LAUF.kampfschritt)AT3LAUF.kampfschritt.haenge(M,N);/* FS17 */
if(window.AT3LAUF&&AT3LAUF.manier)AT3LAUF.manier.haenge(M,N);/* FS18 */
})();
