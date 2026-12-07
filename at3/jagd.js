// WAS DIE DATEI TUT: Jägerhütte jagt echtes Wild (AT3 Schritt T3b, Phase T, Regel 24). Löst die Rehe der G8-Jagdreviere (ketten.js) ab: die Jäger der Jägerhütte
// pirschen zu echten Tieren der Tierwelt (tiere.js, T1) im Revier (32 Felder um die Hütte) und erlegen sie über tiere.js (wie tierWeg 1). Beute aus tiere.json:
// Fleisch als Stapel neben dem Jäger (Träger bringen es ins Lager, Kette aus G8), Häute, Felle, Knochen und Talg wie in wildfang.js (T3a) als Gold.
// Bestandsschonung wie T3a: nur Jagdwild (daten/jagd.json gruppen), das Leittier nie, Arten mit weniger als `schon` Tieren im Revier bleiben verschont.
// Spielzustand: z.ket.jg = laufende Jagden [Person, Hütte, Tier, x, y] (gespeichert mit ketten.js), Tierkennungen bis 1,5 · 10¹² passen nicht in c.kr, darum hier.
// Die Person trägt c.kr = Hütte. Das Tier bewegt sich im Spielzustand nicht (Tiere bewegen sich nur im Sichtbereich, T2, nur als Bild): der Jäger pirscht zu
// dem Feld, auf dem es laut Seed steht. Ein erlegtes Tier verschwindet aus Karte und Tierwelt (wildsicht.js sieht die Änderung) und wächst nach (tiere.js).
// Alte Stände: Rehe aus G8 (z.ket.reh) werden beim ersten Takt verworfen, Jäger auf alte Rehe gehen frei; das Revier (z.ket.rev) bleibt wie in G8.
// Kosten (Regel 14): Revier fest höchstens 2 × 2 Kartenstücke, unabhängig von der Weltgröße; Kartenstücke aus dem Fenster des Weltstroms, sonst einmal aus der
// Erde gerechnet und gemerkt (höchstens 16). Gesucht wird nur, wenn Fleisch fehlt und eine Hütte frei ist (einmal je Sekunde, nach Fehlschlag 10 s Pause).
// Kerne: nur Weltkern (Regel 13), aufgerufen von ketten.js an fünf kleinen Stellen. Hauptkern unverändert (Hüttenkarte zeigt den Zustand wie in B0).
// Wiederverwendet (Regel 17): Entstehen, Änderungen, Kennung aus tiere.js; Beutepreise aus daten/wildfang.json (T3a); Kartenstück wie wildfang.js; Laufen,
// Zuteilung und Stapel aus personen.js, ketten.js und waren.js. Notausschalter ?t3b=0 (oder ?t1a=0): ketten.js jagt wieder die G8-Rehe.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&](t3b|t1a)=0/.test(root.location.search||''))||(typeof process!=='undefined'&&process.env&&process.env.AT3_T3B==='0');
var ST=64, SX=9600, SY=4800, WX=ST*SX, WY=ST*SY, TAG=12000, CACHE=16, MAX_JG=64, MAX_SPERR=16, ZEIT=200;
var DX=[0,-1,0,1], DY=[-1,0,1,0];
var DAT=null, BG=null;
function json(n){if(typeof module!=='undefined'&&module.exports)return require('./daten/'+n);
 var x=new XMLHttpRequest();x.open('GET','daten/'+n+(root.location&&root.location.search||''),false);x.send();return JSON.parse(x.responseText)}
function D(){if(!DAT)DAT=json('jagd.json');return DAT}
function setzeDaten(j){DAT=j;return DAT}
function beuteGold(){if(!BG){try{BG=json('wildfang.json').beuteGold||{}}catch(e){BG={}}}return BG}      // T3a: Preise der Beute, die der Park nicht lagert
function TI(){if(root.AT3TIERE)return root.AT3TIERE;if(typeof module!=='undefined'&&module.exports)return require('./tiere.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('tiere.js'+(root.location&&root.location.search||''))}catch(e){return null}}return root.AT3TIERE||null}
function WG(){return root.AT3WG||(typeof module!=='undefined'&&module.exports?require('./weltgen.js'):null)}
function P(){return root.AT3PERS||(typeof module!=='undefined'&&module.exports?require('./personen.js'):null)}
function W(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}
function um(x){return((x%WX)+WX)%WX}
function ab(a,b){var d=Math.abs(a-b);return d>WX/2?WX-d:d}
function weit(x,y,x2,y2){return Math.max(ab(x,x2),Math.abs(y-y2))}
function JG(k){return k.jg||(k.jg=[])}
function von(k,hut){var L=k.jg;if(L)for(var i=0;i<L.length;i++)if(L[i][1]===hut)return true;return false}
function jagd(k,pid){var L=k.jg;if(L)for(var i=0;i<L.length;i++)if(L[i][0]===pid)return L[i];return null}
function weg(k,pid){var L=k.jg;if(L)for(var i=L.length-1;i>=0;i--)if(L[i][0]===pid)L.splice(i,1)}

// ── Kartenstücke (wie wildfang.js): aus dem Fenster, sonst einmal gerechnet und gemerkt ──
var C={seed:-1,gen:-1,m:new Map()};
function stueck(z,cx,cy){var w=z.wg;if(!w)return null;var key=cx*8192+cy,p=w.stuecke&&w.stuecke.get(key);if(p)return p;
 if(C.seed!==(w.seed>>>0)||C.gen!==w.gen){C.seed=w.seed>>>0;C.gen=w.gen;C.m=new Map()}
 if(C.m.has(key))return C.m.get(key);if(!w.ans||!WG()||!WG().stueck)return null;
 try{p=WG().stueck(w.seed,w.ans,cx,cy)}catch(e){p=null}
 if(p){if(C.m.size>=CACHE)C.m.delete(C.m.keys().next().value);C.m.set(key,p)}return p}
// Kartenstücke des Reviers (höchstens 2 × 2 bei Revier 32)
function stuecke(hx,hy,R){var L=[],x0=Math.floor((hx-R)/ST),x1=Math.floor((hx+R)/ST),y0=Math.max(0,Math.floor((hy-R)/ST)),y1=Math.min(SY-1,Math.floor((hy+R)/ST));
 for(var cy=y0;cy<=y1;cy++)for(var cx=x0;cx<=x1;cx++){var X=((cx%SX)+SX)%SX;if(!L.some(function(c){return c[0]===X&&c[1]===cy}))L.push([X,cy])}return L}

// ── Wild im Revier: je erlaubter Art alle lebenden Tiere (Zählung für die Schonung) und die jagdbaren (kein Leittier) ──
function revier(z,hx,hy){var T=TI(),d=D(),R=d.revier|0,A=T?T.D().arten:[],arten={},fehlt=0;if(!T||!z.wg)return{arten:arten,fehlt:1};var seed=z.wg.seed>>>0;
 stuecke(hx,hy,R).forEach(function(c){var p=stueck(z,c[0],c[1]);if(!p){fehlt++;return}
  T.lebend(z,seed,c[0],c[1],p).forEach(function(g){var s=A[g.a];if(!s||d.gruppen.indexOf(s.gruppe)<0)return;
   g.t.forEach(function(t){if(weit(t.x,t.y,hx,hy)>R)return;var e=arten[g.a]||(arten[g.a]={n:0,L:[]});e.n++;
    if(!(s.leit&&t.m===0))e.L.push({id:T.kennung(c[0],c[1],g.g,t.m,g.a),x:t.x,y:t.y,a:g.a})})})});
 return{arten:arten,fehlt:fehlt}}
function gesperrt(k,X,Y,tick){for(var i=0;i<k.sperr.length;i++)if(k.sperr[i][0]===X&&k.sperr[i][1]===Y&&k.sperr[i][2]>tick)return true;return false}
// Feld, von dem aus der Jäger schießt: das Tierfeld selbst oder ein begehbarer Nachbar (der Hütte nächste)
function stand(z,x,y,hx,hy){var Pn=P();if(Pn.gangbar(z,x,y))return[x,y];var best=null,bd=0;
 for(var s=0;s<4;s++){var X=um(x+DX[s]),Y=y+DY[s];if(Y<0||Y>=WY||!Pn.gangbar(z,X,Y))continue;var e=weit(X,Y,hx,hy);if(!best||e<bd){best=[X,Y];bd=e}}return best}
// Ziel für die Hütte i: nächstes jagdbares Tier einer nicht geschonten Art, das niemand jagt und das nicht gesperrt ist. {id, x, y, sx, sy} oder null.
function ziel(z,k,i){var B=revier(z,i.x,i.y),d=D(),C2=[],a,j;
 for(a in B.arten){var e=B.arten[a];if(e.n<d.schon)continue;for(j=0;j<e.L.length;j++)C2.push(e.L[j])}
 C2.sort(function(p,q){return weit(p.x,p.y,i.x,i.y)-weit(q.x,q.y,i.x,i.y)||p.id-q.id});
 for(j=0;j<C2.length;j++){var t=C2[j],frei=true;for(var q=0;q<JG(k).length;q++)if(k.jg[q][2]===t.id){frei=false;break}
  if(!frei||gesperrt(k,t.x,t.y,z.tick))continue;var f=stand(z,t.x,t.y,i.x,i.y);if(!f)continue;return{id:t.id,x:t.x,y:t.y,sx:f[0],sy:f[1]}}
 return null}
function los(k,pid,hut,t){if(JG(k).length>=MAX_JG)k.jg.shift();k.jg.push([pid,hut,t.id,t.x,t.y])}

// ── Je Sekunde (statt reviere() aus G8): Reviere wie G8 mitführen, G8-Rehe verwerfen, verwaiste Jagden lösen ──
function pflege(z,k,A_JAGEN){var Wn=W(),g=z.war,da=new Set(),i,q;if(k.reh.length)k.reh=[];
 g.inv.forEach(function(v){if(v.t!==Wn.T_WERK||Wn.werkArt(z,v.id)!==5)return;da.add(v.id);for(q=0;q<k.rev.length;q++)if(k.rev[q].id===v.id){k.rev[q].x=v.x;k.rev[q].y=v.y;return}if(k.rev.length<64)k.rev.push({id:v.id,x:v.x,y:v.y,t:z.tick})});
 for(i=k.rev.length-1;i>=0;i--)if(!da.has(k.rev[i].id))k.rev.splice(i,1);
 if(k.jg)for(i=k.jg.length-1;i>=0;i--){var h=k.jg[i],c=P().finde(z.per,h[0]);if(!c||c.auf!==A_JAGEN||c.kr!==h[1]||!da.has(h[1]))k.jg.splice(i,1)}}
// Ankunft: nah genug → anpirschen und erlegen (Arbeit), sonst noch einmal hin
function ankunft(z,k,c,nah,zeit,versuche){var Pn=P(),h=jagd(k,c.id);if(!h||c.kr!==h[1]){weg(k,c.id);Pn.los(z.per,c);return}
 if(weit(c.x,c.y,h[3],h[4])<=nah){c.zust=Pn.Z_ARBEITET;c.kt=zeit*200;return}
 if(++c.leer>versuche){weg(k,c.id);Pn.los(z.per,c);return}var f=stand(z,h[3],h[4],c.x,c.y);if(!f){gescheitert(z,k,c);Pn.los(z.per,c);return}Pn.geh(z,c,f[0],f[1])}
function gold(z){if(!z.bau&&BAU())z.bau=BAU().neu();return z.bau}
// Erlegen nach der Pirsch: true, wenn das Tier noch lebte (Beute verteilt). Die Jagd ist danach vorbei.
function erlegen(z,k,c){var h=jagd(k,c.id),T=TI(),Wn=W();weg(k,c.id);if(!h||!T||c.kr!==h[1])return false;
 var P0=T.teile(h[2]),s=P0&&T.D().arten[P0.a];if(!s||!T.aendern(z,h[2],1,0))return false;
 var gd=0,G=beuteGold();s.beute.forEach(function(b){var n=b[1]|0;if(b[0]==='meat')Wn.stapelNeu(z,c.x,c.y,Wn.FLEISCH,n);else gd+=n*((G[b[0]])|0)});
 if(gd){var b=gold(z);b.gold+=gd;b.zaehler=(b.zaehler|0)+1}
 k.jn=(k.jn|0)+1;return true}
// Kein Weg: Tier eine Weile meiden, Jagd lösen
function gescheitert(z,k,c){var h=jagd(k,c.id);weg(k,c.id);if(!h)return;if(k.sperr.length>=MAX_SPERR)k.sperr.shift();k.sperr.push([h[3],h[4],z.tick+(D().sperre|0||1)*TAG])}
// Zustand der Hütte für die Gebäudekarte (B0): 1 jagt, 0 steht still, 3 wartet auf eine Person, 2 | WS_WILD << 4 kein jagdbares Wild. Nur Anzeige, gemerkt 10 s.
var STAT=new Map();
function status(z,k,i,fehlt,WS_WILD){if(von(k,i.id))return 1;if(!fehlt)return 0;var m=STAT.get(i.id),key=i.x+':'+i.y+':'+(z.tie?z.tie.n:0);
 if(!m||m.k!==key||z.tick-m.t>ZEIT||m.t>z.tick){m={k:key,t:z.tick,ok:!!ziel(z,k,i)};STAT.set(i.id,m);if(STAT.size>64)STAT.delete(STAT.keys().next().value)}
 return m.ok?3:2|WS_WILD<<4}

// ── Spielstand (über ketten.js): jg und jn ──
function G(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function abdruck(k,f){f(k.jn|0);var L=k.jg||[];f(L.length);for(var i=0;i<L.length;i++){var h=L[i];f(h[0]);f(h[1]);f(h[2]%4294967296);f(Math.floor(h[2]/4294967296));f(h[3]);f(h[4])}}
function standVon(k){return{jg:(k.jg||[]).map(function(h){return h.slice()}),jn:k.jn|0}}
// d = Ketten-Stand; fehlt jg (Stand von vor T3b), bleibt alles leer. false = kaputt.
function ausStand(d,k){if(d.jg==null&&d.jn==null)return true;if(!Array.isArray(d.jg)||d.jg.length>MAX_JG||!G(d.jn,0,2147483647))return false;
 for(var i=0;i<d.jg.length;i++){var h=d.jg[i];if(!Array.isArray(h)||h.length!==5||!G(h[0],0,4294967295)||!G(h[1],1,4294967295)||!G(h[2],0,1.5e13)||!G(h[3],0,WX-1)||!G(h[4],0,WY-1))return false}
 k.jg=d.jg.map(function(h){return h.slice()});k.jn=d.jn;return true}

var J={AUS:AUS,D:D,setzeDaten:setzeDaten,revier:revier,ziel:ziel,von:von,jagd:jagd,los:los,pflege:pflege,ankunft:ankunft,erlegen:erlegen,gescheitert:gescheitert,status:status,
 abdruck:abdruck,stand:standVon,ausStand:ausStand,stuecke:stuecke,_cache:C};
if(typeof module!=='undefined'&&module.exports)module.exports=J;else root.AT3JAGD=J;
})(typeof self!=='undefined'?self:this);
