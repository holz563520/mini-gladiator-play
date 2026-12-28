// WAS DIE DATEI TUT: FS34 (NATUERLICH_FAHRPLAN.md): Ausstrahlung aus der Selbstsicherheit (mut.js), stufenlos von Todesangst bis unerschütterlich. Nur Bild, nur im Kampffenster von AT3, seit FS40 eingeschaltet, aus mit ?fs34=0.
// Keine eigene Bewegung, sondern eine Färbung: kern.js legt sie über jede laufende Bewegung und, wo es noch keine gibt, über das heutige Bild. Darum wirkt sie bei allen Waffen, beim Stehen und beim Gehen. Im Treffer ist sie weg, die Waffe trifft genau wie ohne.
// Selbstsicher: aufrecht, Brust heraus, Waffe und Schild locker unten, ruhiger langsamer Blick, setzt den vorderen Fuß vor. Ängstlich: Schultern hoch, Kopf dazwischen, Gewicht hinten, Waffe weit vorgestreckt, zittert, schluckt, sieht sich nach Kameraden um.
// Kippt die Selbstsicherheit über die Mitte, sieht man den Augenblick (KIPP): er fährt zusammen und sieht sich um, oder er atmet durch und richtet sich auf. Der Könner zittert weniger und bleibt gefasst.
//
// M.natur.haltung.von(z) → null (Mitte, 45 bis 55) oder A. Jeder Wert ist [wie stark 0 bis 1, Ziel, dazu]: gemalt wird v + (Ziel − v) · stark + dazu.
//   A.t A.l A.n A.x Körper wie in kern.js · A.k [drehen, x, y] dazu · A.r A.f Füße dazu (nicht beim Gehen) · A.sch Schultern höher · A.um 0 bis 1 Kopf nach hinten gewandt · A.arme null oder {g, m, o, w, zm, zo, zw, hoch}
// Für FS35 bis FS39: angst, sicher (0 bis 1, steiler als in mut.js), kipp(a, t) = {art:'bricht'|'fasst', seit} oder null.
// Liest nur. Kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||!N.kern||!N.mut||N.haltung)return;
const kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)},zw=(a,b,u)=>a+(b-a)*u;
// Im Kampf liegen die Werte meist zwischen 15 und 85, darum steiler als mut.angst und mut.sicher. Zwischen 45 und 55 zeigt sich nichts
const angst=m=>sanft((45-m)/30),sicher=m=>sanft((m-55)/30);
const KIPP={bricht:1.15,fasst:1.3,tief:42,hoch:58,pause:4};
const wuerfel=(n,s)=>{const x=Math.sin(n*127.1+s*311.7)*43758.5453;return x-Math.floor(x)};

// ══════ Der Augenblick, in dem es kippt ══════ Lage −1, 0, 1; neu erst, wenn die andere Seite wirklich erreicht ist
const MERK=new WeakMap();
function kipp(a,t,m){let q=MERK.get(a);if(!q||t<q.t-.5){if(m===undefined)return null;MERK.set(a,q={t,seite:m<KIPP.tief?-1:m>KIPP.hoch?1:0,ab:-99,art:null})}
 if(m!==undefined&&t>=q.t){const s=m<KIPP.tief?-1:m>KIPP.hoch?1:0;if(s&&s!==q.seite){if(q.seite&&t-q.ab>KIPP.pause){q.ab=t;q.art=s<0?'bricht':'fasst'}q.seite=s}q.t=t}
 const d=t-q.ab;return q.art&&d>=0&&d<KIPP[q.art]?{art:q.art,seit:d}:null}

// ══════ Wohin sieht er sich um? ══════ 1 = der nächste Kamerad (oder der Ausgang) ist hinter ihm, −1 = vor ihm
function kamerad(a){let b=null,w=1e9;for(const x of M.s.battle.actors){if(x===a||x.team!==a.team||x.down||x.surrendered||x.g&&x.g.dead)continue;const d=(x.x-a.x)**2+(x.y-a.y)**2;if(d<w){w=d;b=x}}return b&&(b.x-a.x)*Math.cos(a.a||0)>12?-1:1}
// Blick über die Schulter: alle paar Sekunden, je ängstlicher, desto öfter. 0 bis 1, weich hin und zurück
function blick(z,s,a){const T=2.3,u=z.t/T+s,i=Math.floor(u),d=(u-i)*T-.25*wuerfel(i,s+3),L=.95;if(wuerfel(i,s)>zw(.1,.85,a)||d<0||d>L)return 0;return sanft(d/.13)*(1-sanft((d-L+.13)/.13))}

// Ein Schlag gehört der Kraft, nicht der Stimmung: beim Ausholen klingt sie ab, nach dem Treffer kommt sie wieder
const ruhe=s=>{if(!s)return 1;if(!s.traf)return 1-sanft((1-kl(s.bis/s.gesamt,0,1))*1.7);return sanft((s.nach-.16)/.5)};
// Nie ein Sprung: höchstens so schnell weg oder wieder da. In der Wiederholung und beim zweiten Malen desselben Bilds bleibt es richtig
const FREI=new WeakMap();
function sacht(a,t,soll){let q=FREI.get(a);if(!q||t<q.t||t-q.t>.25){FREI.set(a,{t,g:soll});return soll}const d=t-q.t;q.g=kl(soll,q.g-9*d,q.g+3.2*d);q.t=t;return q.g}

function von(z){const a=z.a,m=z.mut,q=kipp(a,z.t,m),A0=angst(m),C=sicher(m);if(!A0&&!C&&!q)return null;
 const s=z.wurf(1)*6,t=z.t,koennen=z.koennen?z.koennen.r.s:.5,schuss=!!z.w.ammo,wunde=z.treffer&&!z.treffer.geblockt?sanft((z.treffer.seit-.1)/.45):1,frei=sacht(a,t,(schuss?(a.wind>0||a.swing>0||a.fullDraw?0:.5):ruhe(z.schlag))*wunde),A=A0*frei,c=C*frei;
 const o={t:[0,0,0],l:[0,0,0],n:[0,0,0],x:[0,0,0],k:[0,0,0],r:[0,0,0],f:[0,0,0],sch:0,um:0,arme:null};
 const arm=!schuss&&!z.block&&!(a.block||a.guardTime>0||a.warCry>0||a.wind>0||a.swing>0)&&frei>.02&&!M.woundCare?.(a)?.holding,schild=!!M.usableShield?.(a)&&!z.w.twoHand;
 if(A){// Zittern: schnell und klein, beim Könner nur halb so stark, stoßweise statt gleichmäßig
  const zi=A*zw(1,.4,koennen)*(.65+.35*Math.sin(t*1.7+s)),z1=Math.sin(t*57+s)*zi,z2=Math.sin(t*49+s*2)*zi;
  // Der Blick springt, statt zu wandern
  const u=t*1.7+s,i=Math.floor(u),b0=wuerfel(i-1,s)-.5,b1=wuerfel(i,s)-.5,spr=(b0+(b1-b0)*sanft((u-i)*8))*A;
  // Schlucken: Kopf kurz hinunter
  const sl=((t+s*1.3)%4.3)/.42,schluck=sl<1?Math.sin(Math.PI*sl)*A:0;
  o.t=[0,0,3.2*A];o.l=[.85*A,-4.5,0];o.n=[.7*A,-.045,0];o.x=[0,0,-3*A];o.k=[.17*spr,1.6*A+1.2*spr,3.4*A+schluck*1.1+z1*.22];o.sch=3.6*A+z2*.25;
  // Kleine Schritte nach hinten: das Gewicht steht auf dem hinteren Fuß, der vordere tastet
  const ta=Math.sin(t*1.25+s);o.r=[(-3-2.5*Math.max(0,ta))*A,0,-.1*A];o.f=[-3*A,0,0];
  if(!schuss)o.um=blick(z,s,A)*sanft(A*2.2);if(o.um&&kamerad(a)<0){/* der Kamerad steht vorn neben dem Gegner: nur ein Seitenblick */o.k[0]-=.16*o.um;o.k[1]-=1.5*o.um;o.um=0}
  if(arm)o.arme={g:.9*A,m:[29,-53],o:schild?[20,-57]:[19,-60],w:'vor',zm:[z1*.9,z2*1.1],zo:[z2*.7,-z1*.8],zw:z1*.055,schild}}
 if(c){const at=Math.sin(t*1.5+s),ge=.5+.5*Math.sin(t*.75+s);// ruhiger Atem, das Gewicht wandert langsam nach vorn
  o.t=[.8*c,.2,-.35*at*c];o.l=[.8*c,.8,0];o.n=[.8*c,-.012,0];o.x=[0,0,(1.2+1.6*ge)*c];o.k=[(-.05+.055*Math.sin(t*.62+s))*c,.6*c,(-1.5-.3*at)*c];o.sch=(-1.1-.4*at)*c;
  o.r=[(-4+4.5*sanft(ge*1.8-.4))*c,0,0];o.f=[4*c,0,.1*ge*c];
  if(arm)o.arme={g:.88*c,m:[13,-35],o:schild?[7,-43]:[3,-37],w:.62,zm:[0,at*.5*c],zo:[0,-at*.4*c],zw:.05*Math.sin(t*.9+s)*c,schild}}
 if(q){const u=q.seit/KIPP[q.art],h=Math.sin(Math.PI*u**.55)*frei;
  if(q.art==='bricht'){// fährt zusammen, weicht zurück, sieht sich um
   const w=h*zw(1,.45,koennen);o.t[2]+=4.5*w;o.l[2]-=4*w;o.x[2]-=4*w;o.n[2]-=.04*w;o.k[2]+=2*w;o.sch+=2.4*w;o.f[0]-=5*w;o.r[0]-=3*w;if(!schuss&&koennen<.85&&kamerad(a)>0)o.um=Math.max(o.um,sanft((q.seit-.3)/.13)*(1-sanft((q.seit-.92)/.15))*frei)}
  else{// atmet tief ein, Schultern zurück, richtet sich auf, tritt vor
   o.t[2]-=1.6*h;o.l[2]-=1.5*h;o.n[2]-=.02*h;o.k[2]-=1.8*h;o.k[0]-=.07*h;o.sch-=1.2*h;o.r[0]+=4*h;o.x[2]+=2*h;o.um*=1-h}}
 // Beim Umsehen kommt der Kopf aus den Schultern und geht mit nach hinten, sonst sähe man die Wendung kaum
 if(o.um){o.k[0]*=1-o.um;o.k[1]-=5*o.um;o.k[2]-=2*o.um}
 return o}
N.haltung={von,angst,sicher,kipp:(a,t)=>kipp(a,t),KIPP,vergiss:a=>MERK.delete(a)};
N.kern.ausdruck=von;
})();
