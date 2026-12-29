// WAS DIE DATEI TUT: „The Encore Wing“, Schritt BG9 (GEFAENGNIS_FAHRPLAN.md): der gefangene Boss singt bei den Barden mit. self.AT3BOSSAUFTRITT im Hauptkern, zwischen Regie (auftritt.js), Bild (ludus/boss-pfahl.js) und Kerkerbuch (kerker.js).
// · Singen: Steht jemand am Pfosten, singt er etwa jedes zweite Lied (Ziehung mit Gedächtnis), das erste nach seiner Ankunft sicher und gleich. Er hat die Stimme von Tullius, der spielt nur noch dazu und verdreht die Augen.
//   Nie: Lieder mit eigener Szene, der Medicus, der Hund und Lieder, die einen Barden beim Namen nennen (NAMEN, im Text oder Titel). Der letzte Kampf bleibt zuerst dran. Topf und Gold ändern sich nicht.
//   In Liedern ohne Tullius singt er dort mit, wo es der Gesang tut (mitZeilen = gastZeilen in gesang-worker.js, der Test vergleicht).
// · Kommt im Lied seine eigene Niederlage vor, protestiert er danach, egal wer gesungen hat (Meldung mit seinem Namen unter den Besiegten, Sätze eigenlied aus bossrede.js).
// · Zwischenrufe zwischen den Liedern: eigene und gemeinsame Sätze (bossrede.js, Thema zwischenruf) mit Antwort eines Barden, dazu fertige Wortwechsel gegen jeden der drei (sprache/boss-auftritt-en.json). Mit Voice gesprochen, wenn man nah genug ist.
//   Schweigen die Barden („Shut up“), schweigt auch er.
// · Tauschen: Gast antippen → Karte mit Untertiteln, Swap (Liste aller Gefangenen), Back to the cell. Leere Kette antippen → gleich die Liste. Ein Tipp genügt, beliebig oft. Der Wunsch gilt sofort, auch wenn die Weltuhr steht und
//   der Befehl (kerkerPfahl, kerkerZelle) erst später ankommt. Singt er, endet das Lied am Taktende. Dann geht er durchs Tor hinaus, der Neue kommt herein (Bilder aus kerker-leute.js); sieht niemand hin, geht es ohne Weg.
//   Schnelles Tauschen: Es zählt der letzte Wunsch, wer noch unterwegs ist, dreht um. Beim Laden steht der Gast schon da.
// Leistung: ohne Gast nichts als ein Blick alle 250 ms; Figuren laufen nur beim Tauschen. Nichts im Spielstand, kein Spielzufall. Notausschalter ?bg9=0, ?bg=0 (dann steht er nur da wie in BG8); mit ?bg4=0 singt Tullius weiter selbst.
(function(root){
'use strict';
function pk7(u){var F=self.AT3FELDFIGUR;return F?F.pfad(u):u}/* PK7a (feldfigur.js): neue Köpfe und Körper */
var NAMEN=/\b(tullius|offkey|gluttonius|dormius)\b/i,TEMPO=46,PFAD=[{x:746,y:1421},{x:784,y:1411},{x:798,y:1386},{x:798,y:1304}];      // hinter der Torfront ist man auf y 1304 ganz verdeckt
// ── Reine Rechnung (auch in Node) ──
function darf(l){return !!l&&!l.medicus&&!NAMEN.test(l.titel||'')&&!l.zeilen.some(function(z){return NAMEN.test(z.text)})}
// zahl = [Lieder ohne ihn, mit ihm]: was zu selten kam, kommt eher
function dran(zahl,r){var n=2+zahl[0]+zahl[1],a=Math.max(.03,n/2-zahl[0]),b=Math.max(.03,n/2-zahl[1]);return r()*(a+b)>=a}
// Zeilen, in denen er in einem Lied ohne Tullius mitsingt: {Nummer: 1}; mit Tullius leer (dann singt er dessen Zeilen)
function mitZeilen(l){var Z=l.zeilen,R={},n=0;function w(z){return z.wer&&z.wer.length?z.wer:['T']}if(Z.some(function(z){return w(z).indexOf('T')>=0}))return R;
 function nimm(f){Z.forEach(function(z,i){if(f(z)){R[i]=1;n++}})}nimm(function(z){return w(z).length>1});if(!n)nimm(function(z){return/^(refrain|chorus)$/i.test(z.teil||'')});if(!n)R[Z.length-1]=1;return R}
function besetze(F,id){var l=F.lied,A=F.auf,n={},a={},k;for(k in l)n[k]=l[k];n.gast=id;for(k in A)a[k]=A[k];a.gast=id;a.ohne={lied:l,auf:A};a.gz=mitZeilen(l);a.zu={};for(k in A.zu)if(k!=='T')a.zu[k]=A.zu[k];
 if(A.band.indexOf('T')<0){a.zahl=A.band.length;a.band=['T'].concat(A.band)}if(A.spielt.indexOf('T')<0)a.spielt=['T'].concat(A.spielt);return{m:F.m,lied:n,auf:a,neu:F.neu}}
function wer(W,A,i){W=W.map(function(k){return k==='T'?'X':k});return A.gz[i]&&W.indexOf('X')<0?['X'].concat(W):W}
function eigene(m,name){return !!m&&!!name&&m.sieg===1&&(m.die||[]).some(function(p){return p[1]===name})}
var REIN={NAMEN:NAMEN,PFAD:PFAD,darf:darf,dran:dran,mitZeilen:mitZeilen,besetze:besetze,wer:wer,eigene:eigene};
if(typeof module!=='undefined'&&module.exports){module.exports=REIN;return}

var L4=root.L4,G=root.L4BOSSPFAHL,B=root.L4BARDE,A=root.AT3AUFTRITT,LOC=root.location&&root.location.search||'';if(!L4||!G||!B||!A||!A.gast||/[?&]bg9?=0(?![0-9])/.test(LOC))return;
var D=root.document,SKRIPT=D.currentScript&&D.currentScript.src||'',AT3=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',Q=V?'?v='+V:'',OHNESTIMME=/[?&]bg4=0(?![0-9])/.test(LOC);
var TX=null,LISTE={},STIMMEN={},BUCH=null,WILL=null,PREM=false,ZAHL=[0,0],GEHABT=[],MESS={wechsel:0,fehler:'',ms:0,satz:''},H=null;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function fehler(e){MESS.fehler=String(e&&e.stack||e).slice(0,300);if(root.console)console.warn('BG9:',e)}
function jetzt(){return H.jetzt()}
function zf(a,b){return a+Math.random()*(b-a)}      // nur Darstellung
function zieh(L){if(!L||!L.length)return'';var i=Math.floor(Math.random()*L.length);if(i===L._i)i=(i+1)%L.length;L._i=i;return L[i]}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k||null}
function buch(){if(BUCH)return BUCH;var k=kern(),d=k&&k.zustand&&k.zustand.kerker;return d&&Array.isArray(d.L)?d:null}
function drin(){var d=buch(),w=d&&d.unterwegs||[];return d?d.L.filter(function(e){return LISTE[e.id]&&w.indexOf(e.id)<0}):[]}
function eintrag(id){var d=buch();return d&&d.L.filter(function(e){return e.id===id})[0]||null}
function sie(id){return G._daten().sie.indexOf(id)>=0}
function ist(){return G.lage().id||null}

// ── Wer soll dort stehen? Der letzte Wunsch, sonst das Kerkerbuch ──
var KAPUTT={};      // sein Bild lädt nicht: dann bleibt die Kette leer
function soll(){if(WILL)return KAPUTT[WILL.id]?null:WILL.id;var d=buch(),p=d&&d.pfahl&&d.pfahl[0]||null;return p&&LISTE[p]&&!KAPUTT[p]?p:null}
function wuensche(id){var k=kern(),d=buch(),p=d&&d.pfahl&&d.pfahl[0]||null;id=id||null;if(id===soll())return false;WILL={id:id,t:Date.now()};if(k&&k.befehl){if(id)k.befehl('kerkerPfahl',{id:id});else if(p||WAR)k.befehl('kerkerZelle',{id:WAR||p})}WAR=id;pruefe();return true}
var WAR=null;      // zuletzt gewünschter Gast: den holt „Back to the cell“, auch wenn das Buch noch nachhinkt
function abgleich(){var d=buch(),p=d&&d.pfahl&&d.pfahl[0]||null,S=root.AT3SPIEL;if(!WILL){WAR=p;return}if(p===WILL.id){WILL=null;return}
 if(S&&S.tempo&&S.tempo()===0)WILL.t=Date.now();else if(Date.now()-WILL.t>8000){WILL=null;WAR=p}}      // abgelehnt oder verloren: Das Buch hat recht

// ── Gehen: höchstens einer kommt (ZU), mehrere dürfen gehen ──
var ZU=null,AB=[],LAED=null,RAF=0,LETZT=0,NR=0,ERST=true,ABNR=0;
var LEN=[0];(function(){for(var i=1;i<PFAD.length;i++)LEN.push(LEN[i-1]+Math.hypot(PFAD[i].x-PFAD[i-1].x,PFAD[i].y-PFAD[i-1].y))})();var WEG=LEN[LEN.length-1];
function ort(d){var i=1;while(i<LEN.length-1&&LEN[i]<d)i++;var a=PFAD[i-1],b=PFAD[i],u=(d-LEN[i-1])/(LEN[i]-LEN[i-1]);return{x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,i:i}}
// Sieht jemand Pfosten, Weg oder Tor?
function gesehen(){if(!L4.laeuft())return false;var U=root.L4U,K=root.AT3Kampf;if(K&&K.offen||U&&U.offen&&U.offen())return false;var k=L4.kamera(),w=k.cw/2/k.z,h=k.ch/2/k.z;return k.x+w>695&&k.x-w<840&&k.y+h>1250&&k.y-h<1430}
// r = +1 geht hinaus (d wächst vom Pfosten zum Tor), −1 kommt herein. s = Bildstreifen
function laeufer(id,s,d,r){var q=ort(d),z={id:id,s:s,d:d,r:r,g:0};z.f=L4.figur({id:'bg9-'+(NR++),art:'gefangener',x:Math.round(q.x),y:Math.round(q.y),fy:Math.round(q.y),bw:150,bh:96,unten:8,tw:22,th:62,male:function(g){malen(g,z)},tippen:function(){return true}});if(!RAF){LETZT=0;RAF=root.requestAnimationFrame(schritt)}return z}
function malen(g,z){var i=z.r?Math.floor(z.g/4.2)&7:0,K=root.L4KERKERLEUTE,x=z.f.x+(z.r>0?-6:z.r<0&&z.d>20?6:0),links=z.r<0;if(!links){K.malen(g,z.s,i,x,z.f.y);return}g.save();g.translate(x,0);g.scale(-1,1);K.malen(g,z.s,i,0,z.f.y);g.restore()}      // sie gehen aneinander vorbei
function fort(z){L4.entferne(z.f.id);root.L4KERKERLEUTE.los(z.s)}
function setzen(z){z.f.x=Math.round(ort(z.d).x);z.f.y=z.f.fy=Math.round(ort(z.d).y)}
function schritt(ts){RAF=0;lauf(LETZT?Math.min(.1,(ts-LETZT)/1000):0);LETZT=ts;if(ZU||AB.length)RAF=root.requestAnimationFrame(schritt)}
function lauf(dt){var sicht=gesehen();AB=AB.filter(function(z){z.d+=TEMPO*dt;z.g+=TEMPO*dt;if(z.d>=WEG||!sicht){fort(z);return false}setzen(z);return true});
 if(ZU&&ZU.r){ZU.d-=TEMPO*dt;ZU.g+=TEMPO*dt;if(ZU.d<=0||!sicht){ZU.d=0;ZU.r=0;ankommen(ZU)}setzen(ZU)}}
function ankommen(z){G.setze(z.id).then(function(ok){if(ZU!==z)return;ZU=null;fort(z);if(ok)da(z.id);else defekt(z.id);pruefe()})}
function defekt(id){if(id&&soll()===id&&ist()!==id)KAPUTT[id]=1}
function streifen(id){var K=root.L4KERKERLEUTE;return K&&K.gang?K.gang(id).catch(function(e){fehler(e);return null}):Promise.resolve(null)}
function da(id){MESS.wechsel++;NAECHST=0;TEXT=null;if(id&&id===soll()){PREM=true;A.gastNeu();ANKUNFT=id}}
var ANKUNFT=null;
// Einmal nachsehen, ob der Richtige dort steht, und genau den nächsten Schritt tun; ruft sich nach jedem Schritt selbst wieder
function pruefe(){if(!TX||!G.mess.bereit)return;var s=soll(),i=ist();if(ZU&&ZU.id!==s){var z=ZU;ZU=null;if(z.r||z.d>0){z.r=1;AB.push(z)}else if(i!==z.id){G.setze(null);z.r=1;AB.push(z)}else fort(z)}      // dreht um
 if(i===s){if(ERST&&buch()){ERST=false;if(s)PREM=true}LAED=null;return}
 if(i&&A.gastEnde())return;      // das Lied endet erst am Taktende, der nächste Blick kommt in 250 ms
 var sicht=gesehen()&&!ERST&&root.L4KERKERLEUTE&&root.L4KERKERLEUTE.gang;ERST=false;
 if(!sicht){if(LAED===s+'!')return;LAED=s+'!';if(ZU){fort(ZU);ZU=null}G.setze(s).then(function(ok){LAED=null;if(ok)da(s);else defekt(s);pruefe()});return}
 if(i){if(LAED==='-'+i)return;LAED='-'+i;var nr=++ABNR;streifen(i).then(function(b){if(nr!==ABNR||LAED!=='-'+i){if(b)root.L4KERKERLEUTE.los(b);return}LAED=null;if(soll()===i||ist()!==i){if(b)root.L4KERKERLEUTE.los(b);pruefe();return}
   H.stumm();G.setze(null).then(function(){if(b)AB.push(laeufer(i,b,0,1));MESS.wechsel++;pruefe()})});return}
 if(!s||ZU)return;if(LAED==='+'+s)return;LAED='+'+s;blatt(s);streifen(s).then(function(b){if(LAED!=='+'+s||soll()!==s||ZU||ist()){if(b)root.L4KERKERLEUTE.los(b);if(LAED==='+'+s)LAED=null;pruefe();return}LAED=null;
  if(!b){G.setze(s).then(function(ok){if(ok)da(s);else defekt(s)});return}ZU=laeufer(s,b,WEG,-1)})}
function blatt(id){var im=new root.Image();im.src=pk7(AT3+'ludus/gast/'+id+'.webp'+Q)}      // schon holen, während er noch geht

// ── Reden ──
function lage(){return{saat:GEHABT.length}}
function satz(thema){var id=ist(),e=eintrag(id)||{},R=root.AT3BOSSREDE,s=R&&R.satz(id,thema,{wer:e.wer,ort:typeof e.ort==='string'?e.ort:null,tage:e.tage,wunden:e.wunden},lage(),GEHABT);if(!s)return'';GEHABT.push(s.kennung);if(GEHABT.length>60)GEHABT.shift();return s.text}
function klang(k){var R=root.L4KERKERREDE;return R&&R.stimme?k==='X'?R.stimme(STIMMEN[ist()],sie(ist())):R.stimme(TX.stimmen[k],false):null}
function St(){var S=root.AT3SPIEL,s=S&&S.stimme&&S.stimme();return s&&s.istAn&&s.istAn()?s:null}
function sprich(k,t){var s=St(),v=s&&klang(k);if(v)s.sag(t,{stimme:v});return !!v}
// Ein Satz auf dem Feld: Blase, dazu die Stimme, wenn man nah genug steht. ms = so lange steht die Blase
function sage(k,t,ms){if(!t||H.karteAuf())return 0;ms=ms||Math.max(2800,1100+t.length*52);MESS.satz=t;if(k==='X'&&G.lage().haltung==='stehen')G.haltung('meckern',Math.min(ms,4200));H.redet([k],t,ms);if(H.laut()>.3)sprich(k,t);return ms}
var TEXT=null,NAECHST=0;      // TEXT = laufender Wortwechsel {S:[[wer, Text]…], i, bis, spaet}
function schlaeft(k){return k!=='T'&&H.schlaeft(k)}
function wechsel(){var id=ist(),k,P,p;if(!TX.allein[id]&&Math.random()<.5){P=zieh(TX.zank);k=P[0];return[['X',lispelt(id,P[1])],[k,schlaeft(k)?zieh(TX.schlaf[k]):P[2]]]}
 p=satz('zwischenruf');if(!p)return null;k=/\btullius\b|lut(e|ist)\b/i.test(p)?'T':/dormius/i.test(p)?'D':/gluttonius/i.test(p)?'G':'TTGD'.charAt(Math.floor(Math.random()*4));if(!H.trio())k='T';return[['X',p],[k,schlaeft(k)?zieh(TX.schlaf[k]):zieh(TX.antwort[k])]]}
function lispelt(id,t){return STIMMEN[id]&&STIMMEN[id].lispelt&&root.AT3BOSSREDE?root.AT3BOSSREDE.lispel(t):t}
// In der Pause zweimal je Sekunde: true, solange geredet wird. rest = ms bis zum nächsten Lied
function zwischen(t,rest,nacht){var s=ist();if(!s||s!==soll()||nacht||H.karteAuf()||H.schweigt()){TEXT=null;return false}
 if(ANKUNFT===s){ANKUNFT=null;NAECHST=t+zf(16000,26000);sage('X',satz('pfahl'));return true}ANKUNFT=null;
 if(TEXT){if(t<TEXT.bis)return true;var S=St(),l=S&&S.lage&&S.lage();if(l&&l.text===TEXT.text&&t<TEXT.spaet)return true;if(++TEXT.i<TEXT.S.length){var x=TEXT.S[TEXT.i],ms=sage(x[0],x[1]);TEXT.text=x[1];TEXT.bis=t+ms;TEXT.spaet=t+ms+5000;return true}TEXT=null;NAECHST=t+zf(40000,75000);return false}
 if(!NAECHST||t<NAECHST-90000)NAECHST=t+zf(7000,13000);if(t<NAECHST||rest<14000)return false;if(!H.sieht(G.ort)&&!H.sieht(B.ort)){NAECHST=t+5000;return false}
 var W=wechsel();if(!W){NAECHST=t+60000;return false}var m=sage(W[0][0],W[0][1]);TEXT={S:W,i:0,text:W[0][1],bis:t+m,spaet:t+m+5000};return true}

// ── Für die Regie (auftritt.js) ──
function name(){var i=ist();return LISTE[i]?LISTE[i].name:''}
var AUGEN=null,AT=0,ROLL=0,OFFEN=false;
var HAND={ort:G.ort,da:function(){var i=ist();return i&&i===soll()?i:null},name:name,wer:wer,karteOffen:function(){return offen()},premiere:function(){return PREM&&!!HAND.da()&&!OHNESTIMME},
 besetze:function(F,muss){var id=HAND.da();if(!id||OHNESTIMME||!STIMMEN[id]||!darf(F.lied)||!(muss||PREM||dran(ZAHL,Math.random)))return F;return besetze(F,id)},
 zaehle:function(g){if(!HAND.da())return;ZAHL[g?1:0]++;if(g)PREM=false},
 blase:function(s,ms,o){if(ist())G.blase(s,ms,o)},
 // vor seinem Lied: Tullius stimmt und ist beleidigt
 begleitet:function(){TEXT=null;ANKUNFT=null;if(!schlaeft('T'))sage('T',zieh(sie(ist())?TX.begleitetSie:TX.begleitet),3000)},
 // zu jeder Zeile: W = singt er sie? Hört er nur zu, wird es ihm mittendrin zu bunt
 stelle:function(a,singt,z,m){if(!ist()||G.lage().nacht)return;if(a.gast){if(z<0){B.szene(augen);laden2()}var n=singt?'singen':'stehen';if(G.lage().haltung!==n)G.haltung(n);return}
  if(z===2&&eigene(m,name()))G.haltung('meckern');else if(z===3&&Math.random()<.4)G.haltung(Math.random()<.5?'schmollen':'meckern',5200)},
 fuehre:function(v,neu){OFFEN=v>.15;if(OFFEN&&G.lage().haltung==='stehen')G.haltung('singen');G.mund(v);if(neu)G.schlag()},
 fertig:function(){B.szene(null);G.mund(0);G.haltung('stehen')},
 // nach dem Lied: true = es ist schon jemand am Wort
 danach:function(m,a){var s,g=!!a&&a.gast;if(!HAND.da()||H.karteAuf())return false;NAECHST=jetzt()+zf(9000,16000);if(eigene(m,name())){s=satz('eigenlied');G.haltung('meckern',4200);sage('X',s);return !!s}
  if(g&&Math.random()<.6){B.haltung('meckern',2600);sage('T',zieh(TX.danach),2600);return true}return false},
 zwischen:zwischen};
// Tullius verdreht die Augen: seine vier Bilder mit geschlossenem Mund, Augen neu gemalt (rund 0,4 MB, erst mit dem ersten Gastlied)
var LADT=null;function laden2(){if(!LADT)LADT=Promise.all([hole('ludus/barde-tullius.json'),new Promise(function(ok,no){var im=new root.Image();im.onload=function(){ok(im)};im.onerror=function(){no(Error('barde-tullius.png'))};im.src=AT3+'ludus/barde-tullius.png'+Q})]).then(function(a){
  var T=a[0],w=T.cw*T.sk,h=T.ch*T.sk,c=L4._leinwand(w*4,h),g=c.getContext('2d',{willReadFrequently:true}),p=[],i,n,m,mx,my;for(i=0;i<4;i++){n=T.col.singen[0]+i*3;p.push(T.p[n]);g.drawImage(a[1],(n%T.spalten)*w,Math.floor(n/T.spalten)*h,w,h,i*w,0,w,h);m=T.p[n].mund;mx=Math.round(i*w+(T.ax+m[0])*T.sk);my=Math.round((T.ay+m[1])*T.sk);rollen(g,mx-5,my-14);rollen(g,mx+4,my-14)}
  AUGEN={bogen:c,col:{singen:[0,4]},p:p,spalten:4,cw:T.cw,ch:T.ch,ax:T.ax,ay:T.ay,sk:T.sk}}).catch(function(e){LADT=null;fehler(e)})}
// Ein Auge im Kasten 8 × 9 ab x, y: gefunden am Weiß, dann alles weiß und die Pupille nach ganz oben
function rollen(g,x,y){var I=g.getImageData(x,y,8,9),d=I.data,l=9,r=-1,o=9,u=-1,i,j,k;for(j=0;j<9;j++)for(i=0;i<8;i++){k=(j*8+i)*4;if(d[k]>205&&d[k+1]>195&&d[k+2]>165){l=Math.min(l,i);r=Math.max(r,i);o=Math.min(o,j);u=Math.max(u,j)}}if(r<0)return;
 for(j=o;j<=Math.min(u,o+3);j++)for(i=l;i<=r;i++){g.fillStyle='#efe8d6';g.fillRect(x+i,y+j,1,1)}g.fillStyle='#2b3a40';g.fillRect(x+l+Math.max(0,(r-l-1)>>1),y+o,Math.min(2,r-l+1),1)}
function augen(E,m,s){var t=jetzt(),Hd=root.L4BARDEHAENDE;if(t>AT+2600||t<AT-20000){AT=t+zf(3500,8000);ROLL=AT}if(!AUGEN||t<ROLL||t>ROLL+1700||Hd&&Hd.lage().T&&Hd.lage().T!=='laute')return null;E[0]='singen';E[1]=Math.max(0,Math.min(3,s));E[2]=0;MESS.augen=(MESS.augen|0)+1;return AUGEN}

// ── Karte ──
var SICHT='',TIMER=0,SP=null,U={},SEIT=0;
function kart(){return D.querySelector('#ludus4 .l4karte')}
function offen(){var k=SICHT&&kart();return !!(k&&!k.hidden&&k.dataset.id==='bg9')}
function stil(){if(D.getElementById('bg9Stil'))return;var s=D.createElement('style'),K='#ludus4 .l4karte[data-id=bg9]';s.id='bg9Stil';s.textContent=K+'{max-width:520px;max-height:calc(100% - 16px);overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;padding:8px 10px}'+K+' .bg9kopf{margin:0 38px 4px 0;line-height:1.2}'+K+' .bg9kopf img,'+K+' .bg9liste img{width:14px;height:14px;image-rendering:pixelated;vertical-align:-2px;margin-left:1px}'+
 K+' .bg9oben{display:flex;gap:9px;margin:0 0 6px}'+K+' canvas{flex:none;width:112px;height:112px;border:2px solid #3b2a1e;background:#15110e;image-rendering:pixelated}'+K+' .bg9text{flex:1;min-width:0;min-height:112px;line-height:1.2}'+K+' .bg9text p{margin:0 0 3px}'+K+' .bg9satz{font-style:italic}'+K+' .bg9titel{color:var(--blut)}'+K+' .bg9zeile{font-size:1.15em}'+K+' .bg9zeile span{color:var(--tinte2)}'+K+' .bg9zeile .war{color:var(--tinte)}'+K+' .bg9zeile .an{color:var(--papier);background:var(--blut)}'+K+' .bg9naechst{opacity:.55}'+
 K+' .bg9kn{display:flex;gap:6px}'+K+' .bg9kn .knopf{flex:1 1 0;min-height:46px;margin:0;padding:5px 3px;line-height:1.05}'+K+' .bg9liste{max-height:46vh;overflow-y:auto;overscroll-behavior:contain;margin:4px 0 6px}'+K+' .bg9wahl{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;min-height:44px;padding:4px 2px;font:inherit;line-height:1.15;text-align:left;background:none;border:0;border-bottom:1px dotted var(--rand);color:var(--tinte);cursor:pointer}'+K+' .bg9wahl:disabled{opacity:.5;cursor:default}'+K+' .bg9wahl span:last-child{flex:none}';D.head.appendChild(s)}
function schaedel(n){var h='';for(var i=0;i<n;i++)h+='<img src="'+AT3+'kampfwahl/schaedel.png'+Q+'" alt="">';return '<i role="img" aria-label="'+n+' skulls">'+h+'</i>'}
function gross(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function auf(sicht){var k=kart();if(!k||!TX)return false;stil();if(!k.bg9){k.bg9=1;k.addEventListener('click',function(e){if(offen()&&Date.now()-SEIT<350){e.stopPropagation();e.preventDefault()}},true);k.addEventListener('click',klick)}      // dasselbe Fingertippen schickt noch einen Klick
 if(!offen()){SEIT=Date.now();if(root.AT3NAH&&root.AT3NAH.zustand())root.AT3NAH.stopp()}H.stumm();TEXT=null;k.dataset.id='bg9';k.hidden=false;SICHT=sicht;SP=null;U={};if(sicht==='gast')vorn();else liste();if(!TIMER)TIMER=setInterval(bild,80);return true}
function zu(){var k=kart(),s=St();SICHT='';clearInterval(TIMER);TIMER=0;if(k&&k.dataset.id==='bg9')k.hidden=true;if(s&&SP&&s.lage&&s.lage()&&s.lage().text===SP)s.still();SP=null;AKT=null}
var AKT=null;      // wen die Karte zeigt
function vorn(){var k=kart(),id=AKT=ist(),b=LISTE[id];k.innerHTML='<button class="l4zu" aria-label="Close">×</button><p class="bg9kopf"><b>'+esc(b.name)+'</b> '+schaedel(b.stufe)+'<br><span class="leise">'+esc(TX.karte.sub.replace('{bande}',b.bande))+'</span></p><div class="bg9oben"><canvas width="224" height="224"></canvas><div class="bg9text"></div></div><div class="bg9kn"><button type="button" class="knopf" data-bg9="rede">'+esc(TX.karte.rede)+'</button><button type="button" class="knopf" data-bg9="tausch">'+esc(TX.karte.tausch)+'</button><button type="button" class="knopf" data-bg9="zelle">'+esc(TX.karte.zelle)+'</button></div>';k.scrollTop=0;if(!A.lage())rede();bild()}
function liste(){var k=kart(),s=soll(),L=drin().slice().sort(function(a,b){return LISTE[b.id].stufe-LISTE[a.id].stufe||(LISTE[a.id].name<LISTE[b.id].name?-1:1)});AKT=null;
 k.innerHTML='<button class="l4zu" aria-label="Close">×</button><p class="bg9kopf"><b>'+esc(s?TX.karte.wer:TX.karte.leer)+'</b><br><span class="leise">'+esc(L.length>(s?1:0)?TX.karte.tippe:s?TX.karte.allein:TX.karte.niemand)+'</span></p><div class="bg9liste">'+L.map(function(e){var b=LISTE[e.id],hier=e.id===s;return '<button type="button" class="bg9wahl" data-bg9="nimm" data-id="'+esc(e.id)+'"'+(hier?' disabled':'')+'><span>'+esc(b.name)+'<br><span class="leise">'+esc(hier?TX.karte.hier:gross(TX.karte.sub.replace('{bande}',b.bande)))+'</span></span><span>'+schaedel(b.stufe)+'</span></button>'}).join('')+'</div>'+(s&&ist()===s?'<div class="bg9kn"><button type="button" class="knopf" data-bg9="zurueck">'+esc(TX.karte.zurueck)+'</button></div>':'');k.scrollTop=0}
function klick(e){if(!offen())return;var b=e.target&&e.target.closest?e.target.closest('[data-bg9]'):null,w=b&&b.dataset.bg9;if(!w)return;if(w==='rede')rede();else if(w==='tausch')auf('liste');else if(w==='zurueck'){if(ist())auf('gast')}else if(w==='nimm'){zu();wuensche(b.dataset.id)}else if(w==='zelle'){zu();wuensche(null)}}
function rede(){if(A.lage())return;var s=satz(Math.random()<.7?'pfahl':'zwischenruf');if(!s)return;SP=s;U={};var e=kart().querySelector('.bg9text');e.innerHTML='<p class="bg9satz" aria-live="polite"></p>';e.firstChild.textContent='“'+s+'”';if(root.L4TONSCHRIFT)root.L4TONSCHRIFT.zeig(e.firstChild,'“'+s+'”');G.blase('');sprich('X',s);U.t=jetzt();U.ms=s.length*58+400}
// Untertitel wie im Liederbuch (BD8): Titel, laufende Zeile mit hervorgehobenem Wort, nächste Zeile
function untertitel(l){var e=kart().querySelector('.bg9text'),Z=l.lied.zeilen,R=root.AT3LIEDERBUCH&&root.AT3LIEDERBUCH._rein,wr=l.wer&&l.wer.length?l.wer.map(function(k){return TX.namen[k]||k}).join(', ')+': ':'',i,n;
 if(U.lied!==l.lied||U.zeile!==l.zeile||U.wer!==wr){U={lied:l.lied,zeile:l.zeile,wer:wr,wort:-2};SP=null;n=l.zeile<0?[]:R?R.woerter(Z[l.zeile]):[{t:Z[l.zeile].text}];U.W=n;e.innerHTML='<p class="bg9titel">'+esc(l.lied.titel)+'</p><p class="bg9zeile">'+(l.zeile<0?'':esc(wr))+n.map(function(w){return '<span>'+esc(w.t)+'</span>'}).join(' ')+'</p><p class="bg9naechst">'+esc(Z[l.zeile+1]?Z[l.zeile+1].text:'')+'</p>';U.s=e.querySelectorAll('.bg9zeile span')}
 i=l.zeile<0||!R?-1:R.wortBei(U.W,l.silbe);if(i!==U.wort){U.wort=i;for(n=0;n<U.s.length;n++)U.s[n].className=n<i?'war':n===i?'an':''}}
function bild(){if(!offen()){if(SICHT)zu();return}if(SICHT!=='gast')return;if(ist()!==AKT){zu();return}var l=A.lage();if(l)untertitel(l);else if(U.lied)rede();
 if(SP){var s=St(),v=s&&s.lage&&s.lage(),t=jetzt()-U.t;G.mund(v&&v.text===SP?v.mund:!s&&t<U.ms?[.8,.1,.5,.9,0,.6][Math.floor(t/110)%6]:0)}
 var c=kart().querySelector('canvas'),g=c&&c.getContext('2d'),f=L4.figuren().filter(function(f){return f.id==='bg8-gast'})[0],o=G._daten().b[AKT];if(!g||!f||!o)return;var h=Math.min(56,Math.max(40,-o[8]+4)),z=224/h;      // Ausschnitt: ganze Figur, bei Riesen Kopf und Brust
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.fillStyle='#2c231a';g.fillRect(0,0,224,224);g.fillStyle='#463626';g.fillRect(0,196,224,28);g.setTransform(z,0,0,z,-(G.ort.x+(o[6]+o[7])/2-h/2)*z,-(G.ort.y+o[8]-5)*z);f.male(g);g.setTransform(1,0,0,1,0,0)}

// ── Anmelden ──
function hole(f){return root.fetch(AT3+f+Q).then(function(r){if(!r.ok)throw Error(f+' '+r.status);return r.json()})}
function redeLaden(){return root.AT3BOSSREDE?root.AT3BOSSREDE.laden():new Promise(function(ok,no){var s=D.createElement('script');s.src=AT3+'bossrede.js'+Q;s.onload=ok;s.onerror=function(){no(Error('bossrede.js'))};D.head.appendChild(s)}).then(function(){return root.AT3BOSSREDE.laden()})}
var REDE=false;
function blick(){try{abgleich();if(soll()||ist()||ZU){if(!REDE){REDE=true;redeLaden().catch(function(e){REDE=false;fehler(e)})}}pruefe()}catch(e){fehler(e)}}
var alt=G.tippen;G.folgen=false;
var P=root.AT3BOSSAUFTRITT={_rein:REIN,mess:MESS,wuensche:wuensche,karte:auf,zu:zu,offen:offen,_buch:function(d){BUCH=d;G._buch(d);blick()},_lauf:function(s){lauf(s)},_blick:blick,_hand:HAND,
 _bald:function(){NAECHST=1;TEXT=null;ANKUNFT=null},lage:function(){return{ist:ist(),soll:soll(),kommt:ZU&&ZU.id,gehen:AB.length,will:WILL&&WILL.id,premiere:PREM,zahl:ZAHL.slice(),sicht:offen()?SICHT:'',redet:!!TEXT}},_ende:function(){clearInterval(UHR)}};
var UHR=0;
P.bereit=Promise.all([hole('sprache/boss-auftritt-en.json'),hole('daten/beruechtigte.json'),hole('barde/boss-stimmen.json'),G.bereit]).then(function(a){if(!a[3])throw Error('boss-pfahl.js');TX=a[0];a[1].liste.forEach(function(b){LISTE[b.id]={name:b.name,stufe:b.stufe,bande:b.bande}});STIMMEN=a[2];H=A.gast(HAND);
 G.tippen=function(){return ist()?auf('gast'):false};G.leer=function(){return auf('liste')};root.addEventListener('at3:kerker',blick);UHR=setInterval(blick,250);blick();return true}).catch(function(e){G.folgen=true;G.tippen=alt;fehler(e);return false});
})(typeof self!=='undefined'?self:this);
