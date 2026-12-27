// WAS DIE DATEI TUT: FS4 (NATUERLICH_FAHRPLAN.md): Selbstsicherheit je Kämpfer, 0 (Todesangst) bis 100 (unerschütterlich), M.natur.mut. Nur Bild, nur im Kampffenster von AT3, seit FS10 für Faustkämpfer eingeschaltet, aus mit ?fs4=0 (dann ist jeder bei 50).
// Hat nichts mit der Könnerstufe zu tun: Ein Anfänger kann übermütig sein, ein Könner unter Druck geraten. Ändert nie die Kampfkraft.
//
// In einer Bewegung (kern.js): z.mut. Allein: von(a) = geglätteter Wert · teile(a) = woraus er sich gerade ergibt · angst(m) und sicher(m) = 0 bis 1 zum Mischen von Haltungen (dazwischen, 45 bis 55, beide 0).
// So geht es: 50 als Mitte, dazu Erfahrung, Moral, Stärke gegen den Gegner und Überzahl; ab gehen Wunden, Blutverlust, Erschöpfung und gefallene Kameraden, beim Erfahrenen bis zu 60 % weniger.
// Der Wert läuft träge hinterher (Zeit bis auf ein Drittel des Wegs): hinauf 2,2 s, hinab 1,1 s beim Neuling bis 4 s beim Veteranen. Neu gerechnet wird viermal je Sekunde Kampfzeit und nur, wenn eine Bewegung danach fragt.
// Alle Zahlen sind Vorschläge (Regel 11). fest(a, wert) stellt ihn von Hand, nur für die Prüfseite natur-editor.html. Liest nur: kein Kampfzufall, kein Spielstand, keine Merker am Kämpfer.
(()=>{
const M=window.MG,N=M&&M.natur;if(!N||N.mut)return;
const kl=(x,a,b)=>x<a?a:x>b?b:x,sanft=u=>{u=kl(u,0,1);return u*u*(3-2*u)};
const P={mitte:50,erfahrung:[-9,15],moral:.28,gegner:.75,gegnerMax:26,wunden:.42,blut:.4,puste:13,muede:.05,ueberzahl:22,gefallen:16,halt:.6,hinauf:2.2,hinab:[1.1,4],takt:.25};
const mittel=(o,L)=>{let s=0,n=0;for(const k of L){const v=+(o&&o[k]);if(v===v){s+=v;n++}}return n?s/n:50};
const KOERPER=['strength','agility','reflex','block','toughness','stamina'],ANGRIFF=['slash','thrust','overhead','spin'],da=a=>!a.down&&!a.surrendered&&!(a.g&&a.g.dead);
const erfahren=a=>kl((a.g?.stats?.experience??40)/100,0,1),gesund=g=>{try{return kl(M.health(g),0,100)}catch(e){return 100}};
// Wie stark einer aussieht, 0 bis 100: Körper, Technik, Erfahrung, gemindert durch sichtbare Wunden
function staerke(a){if(a.rex)return 100;if(a.lion)return 85;if(a.hahn)return 5;const g=a.g;if(!g||!g.stats)return 50;return(mittel(g.stats,KOERPER)*.5+mittel(g.moves,ANGRIFF)*.3+(g.stats.experience??50)*.2)*(.6+.4*gesund(g)/100)}
function gegnerVon(a){const t=a.target;if(t==null)return null;const id=t.id||t,g=M.s.battle?.actors.find(x=>x.id===id);return g&&g!==a&&da(g)?g:null}
function teile(a){const g=a.g,st=g&&g.stats,b=M.s.battle,o={mitte:P.mitte,erfahrung:0,moral:0,gegner:0,ueberzahl:0,wunden:0,blut:0,puste:0,gefallen:0};if(!st||!b)return Object.assign(o,{summe:P.mitte});
 const e=erfahren(a),halt=1-P.halt*e,geg=gegnerVon(a);let ich=0,wir=0,sie=0;for(const x of b.actors){if(x.fs43)continue;/* Ringrichter und Betreuer zählen nicht */if(x.team===a.team){ich++;if(da(x))wir++}else if(da(x))sie++}
 o.erfahrung=P.erfahrung[0]+(P.erfahrung[1]-P.erfahrung[0])*e;
 o.moral=(kl((st.morale??50)+(b.moraleBonus?.[a.team]||0)-(b.moralePressure?.[a.team]||0),0,100)-50)*P.moral;
 if(geg)o.gegner=kl((staerke(a)-staerke(geg))*P.gegner,-P.gegnerMax,P.gegnerMax);
 if(wir&&sie)o.ueberzahl=(wir-sie)/Math.max(wir,sie)*P.ueberzahl;
 o.wunden=-(100-gesund(g))*P.wunden*halt;o.blut=-(100-kl(g.blood??100,0,100))*P.blut*halt;
 const T=M.T||{},voll=T.startEnergyBase>=0?T.startEnergyBase+(st.stamina||0)*T.startEnergyPer:100;o.puste=-(kl(1-(a.energy??voll)/Math.max(1,voll),0,1)*P.puste+kl(g.fatigue||0,0,100)*P.muede)*halt;
 if(ich>1)o.gefallen=-(ich-wir)/(ich-1)*P.gefallen*halt;
 let s=0;for(const k in o)s+=o[k];o.summe=kl(s,0,100);return o}
const MERK=new WeakMap(),FEST=new WeakMap();
function von(a){const f=FEST.get(a);if(f!==undefined)return f;const t=M.s.battle?.time||0;let q=MERK.get(a);if(!q){const z=teile(a).summe;MERK.set(a,q={t,z,naechst:t+P.takt,w:z});return z}
 const dt=t-q.t;if(!(dt>0))return q.w;/* Wiederholung in Zeitlupe: Wert bleibt */if(t>=q.naechst){q.z=teile(a).summe;q.naechst=t+P.takt}
 const T=q.z>q.w?P.hinauf:P.hinab[0]+(P.hinab[1]-P.hinab[0])*erfahren(a);q.w+=(q.z-q.w)*(1-Math.exp(-dt/T));q.t=t;return q.w}
N.mut={von,teile,staerke,P,angst:m=>sanft((45-m)/40),sicher:m=>sanft((m-55)/40),fest(a,w){w==null?FEST.delete(a):FEST.set(a,kl(+w||0,0,100))}};
})();
