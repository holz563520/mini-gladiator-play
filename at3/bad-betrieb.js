// WAS DIE DATEI TUT: Betrieb der Arena Baths und von Oil & Massage im Park (AT3 Schritt N12k4c1, Fahrplan N12k4c): Badgänge, Massagen, Vorrat und Einkauf.
// Weltkern: einlass(z,a,ids) zählt die Gäste, die parkbetrieb.js nach jeder Vorstellung (alle 30 s) einlässt. Je Vorstellung mit Gästen verbraucht das Bad ein
// Rezept wie daten/rezepte.json „arena-bath#1“ (2 Wasser, 1 Feuerholz, 1 Seife), die Massage eins wie „massage#1“ (1 Olivenöl oder Parfum; Parfum für PARFUM %
// der Vorstellungen, sonst Öl, fehlt eins, das andere). Fehlt etwas, baden die Gäste kalt bzw. werden trocken geknetet (gezählt, im Crowd Ledger; kein Gold zurück).
// Vorrat: eigener kleiner Vorrat des Parks (Zisterne, Holzstapel, Seifenkisten, Ölregal im Bild), nicht in den Lagern (waren.js kennt nur 6 Waren). Der Verwalter
// (einkauf.js, eine kleine Stelle) kauft einmal je Spieltag nach: was unter die Hälfte des Solls SOLL fällt, bis zum Soll, zum Grundpreis aus daten/waren.json
// (PREIS), aus der Parkkasse über der Rücklage; der Bote bringt es am selben Tag (keine eigene Karawane). Soll nur für Bauten, die fertig im Park stehen.
// kurz(z) (Frage „bad“, weltkern.js eine Zeile) liefert je fertigem Bau Lage und Zahlen, dazu Vorrat und den letzten Einkauf; zeile() macht die Objektkarte.
// Spielstand im Parkbetrieb (z.pbt.bd), Fingerabdruck. Kerne: Rechnung nur im Weltkern (Regel 13); Kosten fest je Vorstellung bzw. je Spieltag (Regel 14).
// Zahlen sind Vorschläge (Regel 11). Notausschalter ?n12k4c=0 (wie vorher: Gäste verschwinden im Gebäude, kein Verbrauch, kein Einkauf).
// Wiederverwendet: Aufbau, Spielstand und Fingerabdruck wie totenhalle-betrieb.js, Rezepte und Preise aus den Daten, Kasse und Rücklage wie einkauf.js.
// N12k4c2 (Gladiatoren nach dem Kampf, Vorschlag Regel 11): erholen(z,ids) aus arena.js nach dem Arenaergebnis: die überlebenden eigenen Gladiatoren (nicht schwer
// verletzt) baden im ersten fertigen Arena Baths. Ist Vorrat für ein Bad da, wird EIN Rezept je Kampf verbraucht und jeder bekommt ERH_HEISS Gesundheit dazu, sonst
// (kalt) ERH_KALT; höchstens 100. Die nächste Heilung am Morgen (gladiatoren.js glaHeil, 1.0) rechnet wieder aus den 1.0-Daten: die Wirkung hält bis dahin
// (schneller laufen und arbeiten, personen.js langsam()). Zähler im Spielstand (bd.gl, fehlt in alten Ständen). Notausschalter ?n12k4c2=0.
(function(root){
'use strict';
var STAND=1, M31=2147483647, BAD='arena-bath', MAS='massage', KMAX=2048;
var WAREN=['water','firewood','soap','olive-oil','perfume'], W=0, F=1, S=2, O=3, P=4;
// Vorschläge (Regel 11)
var REZ_BAD=[2,1,1,0,0];                   // je Vorstellung mit Gästen (rezepte.json arena-bath#1)
var SOLL_BAD=[40,20,20,0,0], SOLL_MAS=[0,0,0,20,6];   // ein Spieltag Betrieb (20 Vorstellungen); Massage: Öl je Vorstellung, Parfum selten
var PREIS=[1,1,5,8,28];                    // Grundpreis aus daten/waren.json
var PARFUM=15;                             // % der Massage-Vorstellungen mit Parfum (für die Senatorenrücken)
var SCHWELLE=50, RUECKLAGE=200;            // wie einkauf.js
var AUS=!!(root.location&&/[?&]n12k4c=0/.test(root.location.search||'')), AUS2=!!(root.location&&/[?&]n12k4c2=0/.test(root.location.search||''));
var ERH_HEISS=15, ERH_KALT=5;                // N12k4c2: Gesundheit nach dem Arenakampf je Gladiator (Vorschlag, Regel 11)
var KAUF=new Map();                        // Kennung → 1 heiß, 2 kalt, 3 Öl, 4 Parfum, 5 trocken (nur Anzeige, die letzten KMAX, nicht im Spielstand)
function BDP(){if(root.AT3BAD)return root.AT3BAD;if(typeof module!=='undefined'&&module.exports)return require('./bad.js');
 if(typeof root.importScripts==='function'){try{root.importScripts('bad.js'+((root.location&&root.location.search)||''))}catch(e){return null}}return root.AT3BAD||null}
function h32(seed,a,s){var h=2166136261,i,t=seed+':'+a+':'+s;for(i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h}
function ist(z,a){var b=z&&z.kb&&z.kb.bauten[a];return !AUS&&!!b&&(b.id===BAD||b.id===MAS)}
function nul(){return[0,0,0,0,0]}
function neu(){return{format:STAND,v:{},vor:nul(),ges:{besuche:0,heiss:0,kalt:0,massagen:0,trocken:0,gold:0},ek:null}}
// je Bau: b Gäste, s Vorstellungen, w warm (Bad heiß bzw. Massage mit Öl/Parfum), k kalt bzw. trocken
function T(z){var t=z.pbt;if(!t)return null;return t.bd||(t.bd=neu())}
function eintrag(t,a){return t.v[a]||(t.v[a]={b:0,s:0,w:0,k:0})}
function merk(id,c){if(KAUF.has(id))KAUF.delete(id);KAUF.set(id,c);if(KAUF.size>KMAX)KAUF.delete(KAUF.keys().next().value)}
function hat(vor,R){for(var i=0;i<5;i++)if(vor[i]<R[i])return false;return true}
// Einlass (parkbetrieb.js nach jeder Vorstellung): ids = eingelassene Gäste
function einlass(z,a,ids){if(!ids||!ids.length||!ist(z,a))return;var t=T(z);if(!t)return;var b=z.kb.bauten[a],e=eintrag(t,a),g=t.ges,n=ids.length,c,i,warm;
 e.b=Math.min(M31,e.b+n);e.s=Math.min(M31,e.s+1);g.besuche=Math.min(M31,g.besuche+n);
 if(b.id===BAD){warm=hat(t.vor,REZ_BAD);if(warm)for(i=0;i<5;i++)t.vor[i]-=REZ_BAD[i];c=warm?1:2;if(warm)g.heiss=Math.min(M31,g.heiss+n);else g.kalt=Math.min(M31,g.kalt+n)}
 else{var w=h32(z.seed>>>0,a+':'+e.s,'pf')%100<PARFUM?P:O;if(!t.vor[w])w=w===P?O:P;warm=t.vor[w]>0;if(warm)t.vor[w]--;c=warm?(w===P?4:3):5;
  if(warm)g.massagen=Math.min(M31,g.massagen+n);else g.trocken=Math.min(M31,g.trocken+n)}
 if(warm)e.w=Math.min(M31,e.w+n);else e.k=Math.min(M31,e.k+n);
 for(i=0;i<n;i++)merk(ids[i],c)}
// N12k4c2: eigene Gladiatoren nach dem Arenakampf ins Bad (arena.js, nach folgen()); gibt die Zahl der Badenden zurück
function ersterBad(z){var k=z&&z.kb;if(!k)return -1;for(var a=0;a<k.bauten.length;a++){var b=k.bauten[a];if(b&&b.fertig&&b.id===BAD)return a}return -1}
function erholen(z,ids){if(AUS||AUS2||!z||!z.pbt||!z.gla||!Array.isArray(ids))return 0;var a=ersterBad(z);if(a<0)return 0;var P=z.gla.per,L=[],i;
 for(i=0;i<ids.length;i++){var p=P[ids[i]];if(p&&p.g&&!p.ruht)L.push(p)}if(!L.length)return 0;
 var t=T(z),warm=hat(t.vor,REZ_BAD),plus=warm?ERH_HEISS:ERH_KALT;if(warm)for(i=0;i<5;i++)t.vor[i]-=REZ_BAD[i];
 L.forEach(function(p){var h=p.hp==null?100:p.hp;p.hp=Math.min(100,h+plus)});
 var g=t.gl||(t.gl={n:0,w:0,k:0,tag:-1,ln:0,lw:0});g.n=Math.min(M31,g.n+L.length);if(warm)g.w=Math.min(M31,g.w+L.length);else g.k=Math.min(M31,g.k+L.length);
 g.tag=Math.floor(z.tick/12000);g.ln=L.length;g.lw=warm?1:0;var e=eintrag(t,a);e.b=Math.min(M31,e.b+L.length);return L.length}
// Soll des Parks: nur für fertige Bauten (je Art einmal, auch bei zwei Bädern reicht ein Tag Vorrat je Bad)
function soll(z){var s=nul(),k=z&&z.kb;if(AUS||!k)return s;var nb=0,nm=0;k.bauten.forEach(function(b){if(!b.fertig)return;if(b.id===BAD)nb++;else if(b.id===MAS)nm++});
 for(var i=0;i<5;i++)s[i]=SOLL_BAD[i]*nb+SOLL_MAS[i]*nm;return s}
// Einkauf (einkauf.js einmal je Spieltag): kauft, was unter SCHWELLE % des Solls liegt, bis zum Soll, so weit das Gold über der Rücklage reicht (Reihenfolge
// Wasser, Holz, Seife, Öl, Parfum). Bucht in den Vorrat, zieht das Gold selbst ab und gibt die Kosten zurück (einkauf.js zählt sie zu seinen Ausgaben).
function einkauf(z){if(AUS||!z||!z.kb||!z.bau||!z.pbt)return 0;var S0=soll(z),t,i,m,kosten=0,M=nul(),frei=z.bau.gold-RUECKLAGE;
 if(!S0.some(function(x){return x>0}))return 0;t=T(z);
 for(i=0;i<5;i++){if(!S0[i]||t.vor[i]*100>=S0[i]*SCHWELLE)continue;m=S0[i]-t.vor[i];m=Math.min(m,Math.floor(Math.max(0,frei-kosten)/PREIS[i]));if(m<=0)continue;
  M[i]=m;t.vor[i]+=m;kosten+=m*PREIS[i]}
 var tag=Math.floor(z.tick/12000);
 if(!kosten){t.ek={tag:tag,k:0,m:M,arm:S0.some(function(s,j){return s&&t.vor[j]*100<s*SCHWELLE})?1:0};return 0}
 z.bau.gold-=kosten;z.bau.zaehler++;t.ges.gold=Math.min(M31,t.ges.gold+kosten);t.ek={tag:tag,k:kosten,m:M,arm:0};return kosten}
// ── Meldung (Frage „bad“): höchstens 8 Bauten ──
function kurz(z){var t=z&&z.pbt&&z.pbt.bd;if(AUS||!z||!z.kb)return null;var L=[],G=root.AT3BADGAESTE,BD=BDP();
 z.kb.bauten.forEach(function(b,a){if(L.length>=8||!b.fertig||!ist(z,a))return;var e=t&&t.v[a]||{b:0,s:0,w:0,k:0},dr=G&&G.zaehlen?G.zaehlen(a):null,l=BD?BD.lage(b.id,b.dreh):null;
  L.push({a:a,id:b.id,dreh:b.dreh&3,ox:z.kb.x0+b.x,oy:z.kb.y0+b.y,w:l?l.w:b.w,h:l?l.h:b.h,b:e.b,s:e.s,warm:e.w,kalt:e.k,drin:dr?dr.drin:0,becken:dr?dr.becken:0,bank:dr?dr.bank:0,liege:dr?dr.liege:0})});
 var KF=G&&G.kaempferListe?G.kaempferListe(z):[];
 return{L:L,kf:KF,gl:t&&t.gl?Object.assign({},t.gl):null,erh:[ERH_HEISS,ERH_KALT],vor:t?t.vor.slice():nul(),soll:soll(z),ges:t?Object.assign({},t.ges):null,ek:t&&t.ek?{tag:t.ek.tag,k:t.ek.k,m:t.ek.m.slice(),arm:t.ek.arm}:null,preis:PREIS.slice(),rez:REZ_BAD.slice()}}
// ── Spielstand (im Parkbetrieb; kaputt = verworfen, Zahlen und Vorrat beginnen neu) ──
var GF=['besuche','heiss','kalt','massagen','trocken','gold'];
function G(v,a,c){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=c}
function stand(bd){if(!bd)return null;var v=[];Object.keys(bd.v).forEach(function(a){var e=bd.v[a];v.push([+a,e.b,e.s,e.w,e.k])});
 return{format:STAND,v:v,vor:bd.vor.slice(),ges:GF.map(function(f){return bd.ges[f]}),ek:bd.ek?[bd.ek.tag,bd.ek.k,bd.ek.arm].concat(bd.ek.m):null,gl:bd.gl?[bd.gl.n,bd.gl.w,bd.gl.k,bd.gl.tag,bd.gl.ln,bd.gl.lw]:undefined}}
function ausStand(d){if(!d||d.format!==STAND||!Array.isArray(d.v)||d.v.length>255||!Array.isArray(d.vor)||d.vor.length!==5||!d.vor.every(function(x){return G(x,0,M31)}))return null;
 if(!Array.isArray(d.ges)||d.ges.length!==GF.length||!d.ges.every(function(x){return G(x,0,M31)}))return null;
 if(!d.v.every(function(e){return Array.isArray(e)&&e.length===5&&G(e[0],0,255)&&e.slice(1).every(function(x){return G(x,0,M31)})}))return null;
 if(d.ek!==null&&!(Array.isArray(d.ek)&&d.ek.length===8&&G(d.ek[0],0,M31)&&G(d.ek[1],0,M31)&&G(d.ek[2],0,1)&&d.ek.slice(3).every(function(x){return G(x,0,M31)})))return null;
 var bd=neu();d.v.forEach(function(e){bd.v[e[0]]={b:e[1],s:e[2],w:e[3],k:e[4]}});bd.vor=d.vor.slice();GF.forEach(function(f,i){bd.ges[f]=d.ges[i]});
 bd.ek=d.ek?{tag:d.ek[0],k:d.ek[1],m:d.ek.slice(3),arm:d.ek[2]}:null;
 if(Array.isArray(d.gl)&&d.gl.length===6&&G(d.gl[0],0,M31)&&G(d.gl[1],0,M31)&&G(d.gl[2],0,M31)&&G(d.gl[3],-1,M31)&&G(d.gl[4],0,64)&&G(d.gl[5],0,1))bd.gl={n:d.gl[0],w:d.gl[1],k:d.gl[2],tag:d.gl[3],ln:d.gl[4],lw:d.gl[5]};      // N12k4c2 (fehlt in alten Ständen)
 return bd}
function abdruck(bd,f){if(!bd)return;f(-2161);bd.vor.forEach(f);GF.forEach(function(k){f(bd.ges[k])});Object.keys(bd.v).forEach(function(a){var e=bd.v[a];f(+a);f(e.b);f(e.s);f(e.w);f(e.k)});if(bd.gl){f(-2162);f(bd.gl.n);f(bd.gl.w);f(bd.gl.k);f(bd.gl.tag);f(bd.gl.ln);f(bd.gl.lw)}}
// ── Hauptkern: Objektkarte (T = Texte aus sprache/bad-en.json) ──
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fuell(s,o){return String(s||'').replace(/\{(\w+)\}/g,function(m,k){return o[k]!=null?o[k]:m})}
function zeile(d,T,nur){if(!d||!d.L||!T)return null;var L=d.L.filter(function(h){return !nur||h.id===nur});if(!L.length)return null;var H=[],X=[],bad=nur!==MAS,mas=nur!==BAD;
 L.forEach(function(h,i){var B=h.id===BAD,pre=L.length>1?fuell(T.nr,{n:i+1})+' ':'',z1=pre+(B?fuell(T['bad.jetzt.'+(h.drin?1:0)],{n:h.drin,p:h.becken,b:h.bank}):fuell(T['mas.jetzt.'+(h.drin?1:0)],{n:h.drin,l:h.liege,b:h.bank})),
   z2=fuell(T[B?'bad.zahlen':'mas.zahlen'],{g:h.b,s:h.s,w:h.warm,k:h.kalt});
  H.push('<b>'+esc(z1)+'</b><br><span class="leise">'+esc(z2)+'</span>');X.push(z1)});
 var v=d.vor,s=d.soll,ws=[];WAREN.forEach(function(w,i){if((bad&&i<3||mas&&i>=3)&&s[i])ws.push(fuell(T['ware.'+w],{n:v[i],s:s[i]}))});
 if(ws.length)H.push('<span class="leise">'+esc(fuell(T.vorrat,{l:ws.join(' · ')}))+'</span>');
 var leer=bad&&!(v[W]>=d.rez[W]&&v[F]>=d.rez[F]&&v[S]>=d.rez[S])&&s[W]?T['bad.kalt']:mas&&s[O]&&!v[O]&&!v[P]?T['mas.trocken']:null;if(leer){H.push('<span class="leise">'+esc(leer)+'</span>');X.push(leer)}
 if(d.ek)H.push('<span class="leise">'+esc(d.ek.k?fuell(T['einkauf.1'],{k:d.ek.k,tag:d.ek.tag+1}):T['einkauf.'+(d.ek.arm?'arm':'0')])+'</span>');
 if(bad&&d.kf&&d.kf.length){var kz=fuell(T['kf.'+(d.kf.length>1?2:1)],{n:d.kf.length,namen:d.kf.map(function(k){return k.name}).join(', ')});H.push(esc(kz));X.push(kz)}      // N12k4c2
 if(bad&&d.gl&&d.gl.n&&d.erh)H.push('<span class="leise">'+esc(fuell(T['gl.zahlen'],{n:d.gl.n,w:d.gl.w,k:d.gl.k,h:d.erh[0],c:d.erh[1]}))+'</span>');
 return{html:H.join('<br>'),text:X.join(' ')}}
// Was hat ein Gast bekommen? (Crowd Ledger): 'bath.hot', 'bath.cold', 'massage.oil', 'massage.perfume', 'massage.dry' oder null
function kauf(id){var c=KAUF.get(id);return c?['','bath.hot','bath.cold','massage.oil','massage.perfume','massage.dry'][c]:null}
var BDB={ID_BAD:BAD,ID_MAS:MAS,STAND:STAND,WAREN:WAREN,REZ_BAD:REZ_BAD,SOLL_BAD:SOLL_BAD,SOLL_MAS:SOLL_MAS,PREIS:PREIS,PARFUM:PARFUM,SCHWELLE:SCHWELLE,RUECKLAGE:RUECKLAGE,
 ERH_HEISS:ERH_HEISS,ERH_KALT:ERH_KALT,ist:ist,einlass:einlass,erholen:erholen,ersterBad:ersterBad,soll:soll,einkauf:einkauf,kurz:kurz,stand:stand,ausStand:ausStand,abdruck:abdruck,zeile:zeile,kauf:kauf,
 neu:function(){KAUF=new Map()},an:function(x){AUS=!x},an2:function(x){AUS2=!x},aus:function(){return AUS}};
if(typeof module!=='undefined'&&module.exports)module.exports=BDB;else root.AT3BADBETRIEB=BDB;
})(typeof self!=='undefined'?self:this);
