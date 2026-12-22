// WAS DIE DATEI TUT: Jagd in First Person (AT3 Schritt T3d, Phase T, Regel 24: Tiere nur fangen oder erlegen, nie kaufen). Der Spieler pirscht sich in First Person an
// sichtbare Wildtiere der Tierwelt (T2, tierwelt-karte.js) heran und erlegt sie mit dem Speer oder fängt sie lebend mit dem Netz. Die Tiere fliehen wie in T2
// (der Spieler ist dort schon ein Störer); Schleichen macht langsam (Rennen aus) und die Hand ruhig (mehr Treffer, mehr Wucht auf ruhige Tiere).
// Zwei Teile in einer Datei wie wildfang.js:
// 1) Weltkern (über waren.js, Befehl fpJagd {id, wie, hp}): wie 1 erlegt (tierWeg 1, Beute wie wildfang.js: Fleisch als Stapel am Zwingertor bzw. am Markt des Parks,
//    Häute, Felle, Knochen, Talg als Gold), wie 2 lebend gefangen (tierWeg 2, einsperren in wildfang.js: Zwinger, Tierschau), wie 3 verletzt (tierWunde, hp).
//    Geprüft wird, dass das Tier in seinem Kartenstück noch lebt (tiere.js lebend); ohne Käfig, ohne Zwinger oder bei vollem Zwinger kein Fang. Kein eigener Spielstand.
// 2) Hauptkern: Fadenkreuz und drei Knöpfe (Spear, Net, Stalk) über dem First-Person-Bild, Ziel = nächstes Wildtier im Fadenkreuz (Lage aus der FP-Ansicht,
//    fpspiel.js w.bew, also genau das, was man sieht), keine Wand davor (Wandtiefe der Bildmitte). Treffer würfelt der Hauptkern, der Weltkern bucht.
// Kosten (Regel 14): Zielsuche höchstens 5× je Sekunde über die bewegten Objekte der Sichtweite (höchstens einige Dutzend), nichts hängt an der Weltgröße;
// Weltkern: ein Kartenstück (aus dem Fenster oder einmal gerechnet, höchstens 4 gemerkt). Nichts gezeichnet außer dem Fadenkreuz (ein Element, CSS).
// Kerne: Buchung im Weltkern (Regel 13), Hauptkern nur Zielen, Würfeln, Knöpfe. Wiederverwendet (Regel 17): Tiere, Kennungen und Änderungen aus tiere.js,
// Beute, Gold und Käfige aus wildfang.js (T3a), Stapel aus waren.js, Bewegung und Flucht aus tierwelt.js (T2), Ansicht aus fpspiel.js. Notausschalter ?t3d=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]t3d=0/.test(root.location.search||''));
var TAG=12000, ST=64, AM=64, ZG_H=4, WX=64*9600, CACHE=4;
var DAT=null;
function lade(){if(typeof module!=='undefined'&&module.exports)return require('./daten/fpjagd.json');return null}
function D(){if(!DAT)DAT=lade();return DAT}
function setzeDaten(j){DAT=j;return DAT}
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function um(x){return((x%WX)+WX)%WX}
function imp(d){if(typeof root.importScripts==='function')try{root.importScripts(d+(root.location&&root.location.search||''))}catch(e){}}
function TI(){if(root.AT3TIERE)return root.AT3TIERE;if(typeof module!=='undefined'&&module.exports)return require('./tiere.js');imp('tiere.js');return root.AT3TIERE||null}
function WF(){if(root.AT3WILDFANG)return root.AT3WILDFANG;if(typeof module!=='undefined'&&module.exports)return require('./wildfang.js');return null}
function WG(){return root.AT3WG||(typeof module!=='undefined'&&module.exports?require('./weltgen.js'):null)}
function WAR(){return root.AT3WAREN||(typeof module!=='undefined'&&module.exports?require('./waren.js'):null)}
function BAU(){return root.AT3BAU||(typeof module!=='undefined'&&module.exports?require('./bau.js'):null)}

// ── Rechnung (beide Kerne, Tests) ──
// Trefferchance in % für Speer (w = 'speer') oder Netz ('netz'): d Abstand in Feldern, z {geht, rennt}, sch Schleichen, art (Kennung), kraft, hp
function chance(w,art,d,z,sch,kraft,hp){var q=D(),s=q[w],c=s.basis-d*s.proFeld-(z&&z.rennt?s.rennt:z&&z.geht?s.geht:0)+(sch?s.schleichen:0)+((q.groesse[art])|0);
 if(w==='netz'){c-=Math.floor(((kraft==null?50:kraft)-50)/s.kraftTeiler);c+=Math.floor((100-(hp==null?100:hp))/s.wundTeiler)}
 c=Math.round(c);return c<s.min?s.min:c>s.max?s.max:c}
// Wirkung eines Speertreffers (r1 Zufall 0..1): neue Lebenskraft (≤ 0 = erlegt)
function speerHp(art,hp,r1,sch,ruhig){var s=D().speer,w=s.wucht[0]+r1*(s.wucht[1]-s.wucht[0])+(sch&&ruhig?s.ruhig:0);return Math.floor((hp==null?100:hp)-w/(D().zaeh[art]||1))}

// ── 1) Weltkern ──
var ARTEN={fpJagd:function(w){return !AUS&&!!w&&ganz(w.id,0,1.6e12)&&(w.wie===1||w.wie===2||(w.wie===3&&ganz(w.hp,1,99)))}};
var C={seed:-1,gen:-1,m:new Map()};
function stueck(z,cx,cy){var w=z.wg;if(!w)return null;var k=cx*8192+cy,p=w.stuecke&&w.stuecke.get(k);if(p)return p;
 if(C.seed!==(w.seed>>>0)||C.gen!==w.gen){C.seed=w.seed>>>0;C.gen=w.gen;C.m=new Map()}if(C.m.has(k))return C.m.get(k);if(!w.ans||!WG()||!WG().stueck)return null;
 try{p=WG().stueck(w.seed,w.ans,cx,cy)}catch(e){p=null}if(p){if(C.m.size>=CACHE)C.m.delete(C.m.keys().next().value);C.m.set(k,p)}return p}
// lebendes Tier zur Kennung: {w, hp, leit} oder null
function tier(z,id){var T=TI(),P=T&&T.teile(id);if(!P||!z.wg)return null;var p=stueck(z,P.cx,P.cy);if(!p)return null;var L=T.lebend(z,z.wg.seed>>>0,P.cx,P.cy,p),i,j;
 for(i=0;i<L.length;i++){var g=L[i];if(g.g!==P.g||g.a!==P.a)continue;for(j=0;j<g.t.length;j++)if(g.t[j].m===P.m)return{w:g.t[j].w,hp:g.t[j].hp==null?100:g.t[j].hp,P:P,weib:g.t[j].weib?1:0,rasse:g.t[j].rasse||''}}return null}
// Beute wie wildfang.js aufloesen: Fleisch als Stapel (Zwingertor, sonst Markt des Parks), der Rest als Gold
function beute(z,s,m){var a=z.gla,Wn=WAR(),wf=WF(),BG=wf?wf.D().beuteGold:{},g=0,ort=a&&a.zg?[um(a.zg[0]+2),a.zg[1]+ZG_H]:a&&a.platz?[a.mx,a.my]:null;
 s.beute.forEach(function(q){var b=q[0],n=q[1]|0;if(b==='meat'){if(ort&&Wn&&z.war){Wn.stapelNeu(z,ort[0],ort[1],Wn.FLEISCH,n);m.fleisch=n}}else g+=n*((BG[b])|0)});
 if(g&&BAU()){if(!z.bau)z.bau=BAU().neu();z.bau.gold+=g;z.bau.zaehler=(z.bau.zaehler|0)+1;m.gold=g}}
// letzte Ergebnisse (nicht gespeichert, nur zum Prüfen): {id, wie, ok, grund, fleisch, gold, name}
var LOG=[];
function befehl(z,art,w){if(AUS||art!=='fpJagd')return;var T=TI(),m={id:w.id,wie:w.wie,ok:0};LOG.push(m);if(LOG.length>8)LOG.shift();if(!T)return;
 var t=tier(z,w.id);if(!t){m.grund='gone';return}var A=T.D().arten,s=A[t.P.a];if(!s){m.grund='gone';return}
 if(w.wie===3){m.ok=T.aendern(z,w.id,3,w.hp)?1:0;return}
 if(w.wie===2){var a=z.gla,wf=WF();if(!wf||wf.AUS||!wf.einsperren||!a||!a.platz||!a.zg){m.grund='no_kennels';return}
  if(!wf.D().kaefig[s.id]){m.grund='no_cage';return}if(a.wf&&a.wf.tiere.length>=wf.D().maxGefangen){m.grund='full';return}
  if(!T.aendern(z,w.id,2,0)){m.grund='gone';return}var e=wf.einsperren(z,{id:w.id,wa:t.P.a,w:t.w,weib:t.weib,rasse:t.rasse});m.ok=e?1:0;if(e)m.name=e.name;return}
 if(!T.aendern(z,w.id,1,0)){m.grund='gone';return}m.ok=1;beute(z,s,m)}

// ── 2) Hauptkern ──
var UI={T:null,L:null,o:null,el:null,tm:0,ziel:null,bis:{speer:0,netz:0},weg:new Map(),TJ:null,schleich:false,ms:[]};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;var t4=/[?&]t4=0/.test((root.location&&root.location.search)||'')?Promise.resolve(null):json('daten/tierkatalog.json').catch(function(){return null});      // T4: Katalogarten (Name, Kraft, Beute)
 return UI.L=Promise.all([json('daten/fpjagd.json'),json('sprache/fpjagd-en.json'),json('daten/tiere.json'),json('daten/wildfang.json'),t4]).then(function(r){setzeDaten(r[0]);UI.T=r[1].texte;UI.TJ=r[4]?{arten:r[2].arten.concat(r[4].arten)}:r[2];UI.WFD=Object.assign({},r[3],{kaefig:Object.assign({},r[3].kaefig,/[?&]tf(3b?)?=0(?![0-9])/.test(root.location&&root.location.search||'')?null:r[3].kaefigTF3b)});/* TF3b: Käfige wie wildfang.js */return true},function(x){UI.L=null;throw x})}
// Daten des Wildfangs (Käfige, Plätze, Gold je Beute): im Weltkern aus wildfang.js, im Hauptkern einmal geladen
function wfD(){if(UI.WFD)return UI.WFD;var w=WF();return w&&w.D?w.D():null}
function artDaten(art){var L=UI.TJ&&UI.TJ.arten||[];for(var i=0;i<L.length;i++)if(L[i].id===art)return L[i];return null}
function mitte(v){return Array.isArray(v)?(v[0]+v[1])/2:50}
// Ziel: nächstes Wildtier im Fadenkreuz in Speerweite, ohne Wand davor. Lage, Art und Kennung aus der FP-Ansicht (w.bew), hp aus der Tierliste, Gang aus den Lagen.
function ziel(){var o=UI.o,S=o.fp.zustand(),w=S&&S.w,c=S&&S.cam;if(!w||!c||!w.bew)return null;var q=D(),best=null,t=performance.now(),i;
 var wa=S.letzt&&S.letzt.wand,Xm=Math.floor(o.fp.OPT.W/2),wand=wa&&wa.d&&wa.d[Xm]<1e8?wa.d[Xm]:1e9;
 for(i=0;i<w.bew.length;i++){var e=w.bew[i];if(e.typ!=='tier'||!e.karte||e.karte.wild==null)continue;var id=e.karte.wild,bis=UI.weg.get(id);if(bis&&bis>t)continue;
  var dx=e.x-c.x,dy=e.y-c.y,d=Math.hypot(dx,dy);if(d>q.speer.weite+2||d<.2)continue;
  var an=Math.atan2(dy,dx)-c.a;an=Math.atan2(Math.sin(an),Math.cos(an));if(Math.abs(an)>q.zielWinkel+Math.atan(q.groesseZiel/d))continue;
  if(!best||d<best.d)best={id:id,art:e.karte.art,d:d,hinter:d>wand}}
 if(!best)return null;var TW=o.tierwelt&&o.tierwelt(),g=TW&&TW.lagen().get(best.id),Lw=TW?TW.liste():[],hp=100;
 for(i=0;i<Lw.length;i++)if(Lw[i].id===best.id){hp=Lw[i].hp||100;break}
 var pose=g?g.pose|0:0;best.z={geht:pose===1,rennt:pose===2};best.hp=hp;best.ad=artDaten(best.art);best.kraft=best.ad?mitte(best.ad.werte&&best.ad.werte.kraft):50;
 var wd=wfD();best.kaefig=!!(wd&&wd.kaefig[best.art]);
 best.cs=chance('speer',best.art,best.d,best.z,UI.schleich,best.kraft,hp);best.cn=best.kaefig?chance('netz',best.art,best.d,best.z,UI.schleich,best.kraft,hp):0;return best}
function artName(z){return z&&z.ad?z.ad.name:'beast'}
function info(s){if(UI.o&&UI.o.info)UI.o.info(s)}
function zeigen(){var z=UI.ziel,el=UI.el;if(!el)return;var lab=el.querySelector('.fjZiel'),k=el.querySelector('.fjKreuz');
 if(!z){lab.textContent=tx('fj.kein');k.className='fjKreuz';return}
 var zu=z.hp<100?'fj.z.wund':z.z.rennt?'fj.z.rennt':z.z.geht?'fj.z.geht':'fj.z.ruhe';
 lab.textContent=tx('fj.ziel',{art:artName(z),m:Math.round(z.d*3),zust:tx(zu),s:z.cs,n:z.kaefig?tx('fj.ziel.np',{n:z.cn}):tx('fj.ziel.kn')});
 k.className='fjKreuz'+(z.hinter?'':z.d<=D().netz.weite&&z.kaefig?' nah':' an')}
function takt(){UI.tm=0;if(!UI.o||!UI.el)return;var t0=performance.now();try{UI.ziel=ziel()}catch(x){UI.ziel=null}zeigen();UI.ms.push(performance.now()-t0);if(UI.ms.length>100)UI.ms.shift();UI.tm=setTimeout(takt,D().takt)}
// Werfen: w 'speer' oder 'netz'
function werfen(w){var z=UI.ziel,q=D(),t=performance.now(),wn=tx('fj.'+w).toLowerCase();if(!z){info(tx('fj.kein'));return null}
 if(t<UI.bis[w]){info(tx('fj.warte',{waffe:wn}));return null}if(z.hinter){info(tx('fj.wand'));return null}
 if(z.d>q[w].weite){info(tx('fj.weit',{waffe:wn}));return null}
 var art=artName(z),G=UI.o.glad&&UI.o.glad();
 if(w==='netz'){if(!z.kaefig){info(tx('fj.keinKaefig',{art:art}));return null}if(!G||!G.zwinger){info(tx('fj.keinZwinger'));return null}
  var wf=G.wf,wd=wfD(),max=wd?wd.maxGefangen:12;if(wf&&wf.tiere>=max){info(tx('fj.voll'));return null}}
 UI.bis[w]=t+q[w].abklingen*1000;var c=w==='speer'?z.cs:z.cn,r=Math.random()*100,ergebnis;
 if(r>=c){ergebnis={w:w,treffer:0};info(w==='netz'?tx('fj.entwischt',{art:art}):tx('fj.daneben',{art:art}));return ergebnis}
 if(w==='netz'){UI.o.kern.befehl('fpJagd',{id:z.id,wie:2});UI.weg.set(z.id,t+q.sperre*1000);info(tx('fj.gefangen',{art:art}));return{w:w,treffer:1,wie:2,id:z.id}}
 var hp=speerHp(z.art,z.hp,Math.random(),UI.schleich,!z.z.geht&&!z.z.rennt);
 if(hp>0){UI.o.kern.befehl('fpJagd',{id:z.id,wie:3,hp:Math.max(1,Math.min(99,hp))});info(tx('fj.wund',{art:art}));return{w:w,treffer:1,wie:3,id:z.id,hp:hp}}
 UI.o.kern.befehl('fpJagd',{id:z.id,wie:1});UI.weg.set(z.id,t+q.sperre*1000);
 var B=z.ad&&z.ad.beute||{},wd2=wfD(),BG=wd2?wd2.beuteGold:{},gold=0;for(var b in B)if(b!=='meat')gold+=(B[b]|0)*((BG[b])|0);
 info(G&&G.platz?tx('fj.erlegt',{art:art,fleisch:B.meat|0,gold:gold}):tx('fj.erlegtOhne',{art:art}));if(UI.o.sprich)UI.o.sprich(tx('fj.erlegt',{art:art,fleisch:B.meat|0,gold:gold}));
 return{w:w,treffer:1,wie:1,id:z.id}}
function schleichen(an){UI.schleich=!!an;var S=UI.o&&UI.o.fp.zustand();if(S)S.schleich=an?D().schleichTempo:0;var b=UI.el&&UI.el.querySelector('.fjSchleich');
 if(b){b.textContent=tx(an?'fj.schleich.an':'fj.schleich.aus');b.classList.toggle('an',!!an);b.setAttribute('aria-pressed',an?'true':'false')}if(UI.ziel)takt()}
// o = {fp (AT3FP), kern (befehl), tierwelt() (AT3TIERWELT), glad(), rahmen, info(s), sprich(s), json(datei)}
function an(o){if(AUS)return Promise.resolve(false);UI.o=o;return laden(o.json).then(function(){if(UI.o!==o)return false;aus(true);UI.o=o;
  var el=document.createElement('div');el.className='fjHud';
  el.innerHTML='<div class="fjKreuz"></div><div class="fjZiel"></div><div class="fjKnoepfe"><button class="knopf klein fjSchleich" aria-pressed="false"></button> <button class="knopf klein fjNetz"></button> <button class="knopf klein fjSpeer"></button></div>';
  el.querySelector('.fjSpeer').textContent=tx('fj.speer');el.querySelector('.fjNetz').textContent=tx('fj.netz');
  ['pointerdown','pointerup','pointermove'].forEach(function(n){el.querySelector('.fjKnoepfe').addEventListener(n,function(e){e.stopPropagation()})});
  el.querySelector('.fjSpeer').onclick=function(){werfen('speer');takt()};el.querySelector('.fjNetz').onclick=function(){werfen('netz');takt()};
  el.querySelector('.fjSchleich').onclick=function(){schleichen(!UI.schleich)};
  if(!document.getElementById('fjStil')){var st=document.createElement('style');st.id='fjStil';
   st.textContent='.fjHud{position:absolute;inset:0;pointer-events:none}.fjKreuz{position:absolute;left:50%;top:50%;width:18px;height:18px;margin:-9px 0 0 -9px;border:2px solid var(--rand);border-radius:50%;opacity:.55}'+
    '.fjKreuz.an{border-color:var(--knopf-an);opacity:.9}.fjKreuz.nah{border-color:var(--gut,#6a8a3c);opacity:1}.fjZiel{position:absolute;left:4px;top:4px;right:4px;font-size:.75em;color:var(--papier,#e8dcc0);text-shadow:0 1px 0 #000,0 0 2px #000}'+
    '.fjKnoepfe{position:absolute;right:4px;bottom:4px;pointer-events:auto}.fjKnoepfe .knopf{font-size:.72em;padding:2px 7px;margin:0}';document.head.appendChild(st)}
  o.rahmen.appendChild(el);UI.el=el;schleichen(false);takt();return true})}
function aus(still){if(UI.tm){clearTimeout(UI.tm);UI.tm=0}if(UI.el&&UI.el.parentNode)UI.el.parentNode.removeChild(UI.el);UI.el=null;
 if(UI.o){var S=UI.o.fp&&UI.o.fp.zustand();if(S)S.schleich=0}UI.schleich=false;UI.ziel=null;if(!still)UI.o=null}

var FJ={AUS:AUS,ARTEN:ARTEN,befehl:befehl,chance:chance,speerHp:speerHp,tier:tier,setzeDaten:setzeDaten,D:D,laden:laden,tx:tx,an:an,aus:aus,werfen:werfen,schleichen:schleichen,
 ziel:function(){return UI.ziel},mess:function(){var L=UI.ms.slice().sort(function(a,b){return a-b});return{n:L.length,p95:L.length?L[Math.min(L.length-1,Math.floor(L.length*.95))]:null,max:L.length?L[L.length-1]:null}},log:function(){return LOG.slice()},_ui:UI,_cache:C};
if(typeof module!=='undefined'&&module.exports)module.exports=FJ;else root.AT3FPJAGD=FJ;
})(typeof self!=='undefined'?self:this);
