// WAS DIE DATEI TUT: Beastmaster-Mission (AT3 Schritt T3c, Phase T, Regel 24: Tiere nur fangen und verkaufen, nie kaufen). Hundefang aus 1.0 (über hundfang.js,
// N10c2b2c) auf echte Wildtiere der Tierwelt (tiere.js, T1) im Gebiet um den Park übertragen: Wolf und Streuner kämpfen als „dog“, der Löwe als „lion“
// (Kampfkern KK.erzeuge); Arten ohne Kampfmodell (Reh, Wildschwein, Hase, Bär) werden nicht angeboten. Täglich bis zu fünf Gerüchte mit 1–5 Totenköpfen,
// jedes nennt ein echtes Tier (Kennung aus tiere.js), die Totenköpfe folgen seiner Stärke (Gefahr der Art plus Kraft und Wildheit, Stufe nach 1.0 DOG.SKULLS).
// Trupp wie im Hundefang: unbewaffneter Lockvogel und bis zu zwei Kämpfer, Kampf „nur Ergebnis“ im Kampfkern (unveränderte 1.0-Logik), Ausgang wie 1.0
// (hundfang.js ausgang: bewusstlos statt tot, ohne Netz reißt sich die Hälfte los). Gefangen → Tierschau über wildfang.js einsperren (tiere.js aendern wie 2),
// getötet → tiere.js aendern wie 1 (wächst nach), entkommen → bleibt in der Welt. Bestandsschonung des Wildfangs gilt mit (kleine Bestände und Leittiere nicht).
// Zwei Teile in einer Datei wie hundfang.js:
// 1) Weltkern (über gladiatoren.js, Spielstand z.gla.bst): Aufträge des Tags (aus Welt-Seed, Tag und dem Bestand im Gebiet; nichts gespeichert), Befehl
//    „bmErgebnis“ (einmal je Spieltag; Tier muss noch im Auftrag stehen, Datenstand gv muss passen; Wunden und Tod wie im Arenakampf).
// 2) Hauptkern: Knopf „Beastmaster“ an der Zwingerkarte (Auftragsbrett, Tierbuch, Trupp, Kampf, Bericht). Texte englisch (sprache/beastmaster-en.json).
// Kosten (Regel 14): Gebiet fest 3 × 3 Kartenstücke um den Zwinger (wildfang.js bestand), gezählt nur auf Nachfrage und beim Befehl, nichts je Tick, nichts je
// Weltgröße. Ein Kampf mit höchstens 3 Menschen und 1 Tier nur auf Knopfdruck. Nichts wird bewegt (Tiere bewegen sich nur im Sichtbereich, T2), nichts gezeichnet.
// Kerne: Weltkern (Regel 13), Kampfkern rechnet, Hauptkern nur Brett. Wiederverwendet (Regel 17): Trupp, Ausgang, Bewaffnung aus hundfang.js, Bestand, Stufe,
// Käfigart und Tierschau aus wildfang.js, Tiere aus tiere.js, Kampf und Zurückschreiben aus kampfanschluss.js. Notausschalter ?t3c=0 (auch ?t3a=0).
(function(root){
'use strict';
function SMH(z,id){var S=z.smi&&(root.AT3SCHMIED||(typeof module!=='undefined'&&module.exports?require('./schmied.js'):null));return !!S&&S.hilft(z,id)}      // WS9b: wer Grom in der Schmiede hilft, ist nicht frei
var AUS=!!(root.location&&/[?&](t3c|t3a)=0/.test(root.location.search||''));
var STAND=1, TAG=12000, JOBS=5, MANN=2, BUCH=20, GERUECHTE=4, MAXTXT=8, ST=64, WX=64*9600;
var KAMPF={dog:1,lion:1};                                        // Kampfmodelle im Kampfkern (tiere.json quelle.kampf); Arten ohne werden nicht angeboten
var STUFE=[[0],[1],[2,3],[4],[5,6]];                             // Totenköpfe → Stufe wie hundfang.js (1.0 DOG.SKULLS)
var AUSGANG=['fang','tot','flucht','niederlage','totmann','zeit'];
function ganz(v,a,b){return typeof v==='number'&&v===Math.floor(v)&&v>=a&&v<=b}
function txt(s,n){return typeof s==='string'&&s.length<=n}
function mix(a){a=a>>>0;a^=a>>>16;a=Math.imul(a,0x7feb352d);a^=a>>>15;a=Math.imul(a,0x846ca68b);a^=a>>>16;return a>>>0}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function lo(id){return (id%4294967296)>>>0}
function hi(id){return Math.floor(id/4294967296)>>>0}
function um(x){return((x%WX)+WX)%WX}
function tagVon(z){return Math.floor((z.tick|0)/TAG)}
function weltSeed(z){return z.wg?z.wg.seed>>>0:z.seed>>>0}
function req(n){return typeof module!=='undefined'&&module.exports?require(n):null}
function WF(){var h=root.AT3WILDFANG||req('./wildfang.js');return h&&!h.AUS?h:null}
function TI(){return root.AT3TIERE||req('./tiere.js')}
function HF(){return root.AT3HUNDFANG||req('./hundfang.js')}
function GLM(){return root.AT3GLAD||req('./gladiatoren.js')}
function PERS(){return root.AT3PERS||req('./personen.js')}
function KA(){return root.AT3Kampf||req('./kampfanschluss.js')}
function ANG(){var a=root.AT3ANGRIFFZUG||req('./angriffzug.js');return a&&!a.AUS?a:null}
function kseed(id){return mix(lo(id)^mix(hi(id)^0xb57))||1}       // gleiches Tier = gleicher Kämpfer

// ── 1) Weltkern ──
// Aufträge des Tags aus dem Bestand im Gebiet (in beiden Kernen gleich: der Hauptkern bekommt sie fertig aus daten()).
function auftraege(z,a){var W=WF(),T=TI();if(AUS||!W||!T||!a||!a.zg)return[];var A=T.D().arten,B=W.bestand(z,a,true).a,seed=weltSeed(z),tag=tagVon(z),
  schon=a.wf?a.wf.schon!==0:true,min=W.D().schon,C=[];
 for(var k in B){var s=A[k],ka=s&&s.quelle&&KAMPF[s.quelle.kampf]?s.quelle.kampf:'';if(!ka)continue;var L=B[k];if(schon&&L.length<min)continue;
  L.forEach(function(t){if((schon&&t.leit)||t.hp<=0)return;var sk=schaedel(s,t);C.push({id:t.id,wa:+k,art:ka,sp:s.id,name:s.name,skulls:sk[0],stufe:sk[1],
   w:t.w,weib:t.weib,rasse:t.rasse,h:mix(seed^mix(Math.imul(tag+1,0x9e3779b1)^lo(t.id))^Math.imul(hi(t.id)+1,0x85ebca6b))})})}
 C.sort(function(x,y){return x.h-y.h||x.id-y.id});
 var wahl=[],i;for(var sk=1;sk<=5;sk++)for(i=0;i<C.length;i++)if(C[i].skulls===sk&&wahl.indexOf(C[i])<0){wahl.push(C[i]);break}
 for(i=0;i<C.length&&wahl.length<JOBS;i++)if(wahl.indexOf(C[i])<0)wahl.push(C[i]);
 wahl.sort(function(x,y){return x.skulls-y.skulls||x.h-y.h});
 return wahl.slice(0,JOBS).map(function(c,j){var P=T.teile(c.id);return{j:j,id:c.id,wa:c.wa,w:c.w,weib:c.weib,rasse:c.rasse,art:c.art,sp:c.sp,name:c.name,skulls:c.skulls,stufe:c.stufe,seed:kseed(c.id),
  t:((mix(seed^(tag+7))>>>8)+j)%GERUECHTE,stueck:[P.cx,P.cy],ort:naechster(a.orte,P.cx*ST+32,P.cy*ST+32)}})}
// Totenköpfe eines echten Tiers: Gefahr der Art (tiere.json) plus 0–2 nach Kraft und Wildheit innerhalb der Spanne der Art, minus 1 je 34 fehlender Lebenspunkte;
// Stufe des Kämpfers daraus wie im Hundefang (STUFE), bei zwei Stufen die obere für die stärkere Hälfte. Nur ganze Zahlen. Gibt [Totenköpfe, Stufe].
function schaedel(s,t){var V=s.werte||{},kr=(Array.isArray(V)?V[0]:V.kraft)||[0,100],wi=(Array.isArray(V)?V[3]:V.wild)||[0,100],lo0=kr[0]+wi[0],sp=Math.max(1,kr[1]+wi[1]-lo0),x=Math.max(0,Math.min(sp,(t.w[0]|0)+(t.w[3]|0)-lo0)),
  r=Math.min(2,Math.floor(x*3/(sp+1))),n=Math.max(1,Math.min(5,(s.gefahr|0)+r-Math.floor((100-(t.hp==null?100:t.hp))/34))),S=STUFE[n-1];return[n,S[x*2>=sp?S.length-1:0]]}
function naechster(orte,x,y){var b=null,be=Infinity;(orte||[]).forEach(function(o){var dx=Math.abs(um(o[2])-x);if(dx>WX/2)dx=WX-dx;var dy=o[3]-y,e=dx*dx+dy*dy;
  if(e<be){be=e;b=o}});return b?{ortId:b[0],art:b[1],x:b[2],y:b[3],name:String(b[4]||'')}:null}
function TOB(){return root.AT3TOTENBUCH||(typeof module!=='undefined'&&module.exports?require('./totenbuch.js'):null)}      // TH0: Totenbuch, im Weltkern lädt es kern.js mit den Gladiatoren
function neu(){return{used:-1,n:0,buch:{erledigt:{}},letzt:null}}
function istG(g){var G=GLM();return G&&G.istG?G.istG(g):!!g&&typeof g==='object'&&typeof g.name==='string'&&!!g.stats}
var ARTEN={bmErgebnis:function(w){return !AUS&&!!w&&txt(w.q,40)&&!!w.q&&ganz(w.tag,0,1e9)&&ganz(w.j,0,JOBS-1)&&ganz(w.id,0,2e12)&&AUSGANG.indexOf(w.ausgang)>=0&&
 Array.isArray(w.ids)&&w.ids.length>=1&&w.ids.length<=1+MANN&&w.ids.every(function(v){return ganz(v,1,1e9)})&&w.ids[0]===w.bait&&
 Array.isArray(w.gv)&&w.gv.length===w.ids.length&&w.gv.every(function(v){return ganz(v,0,1e9)})&&
 Array.isArray(w.einheiten)&&w.einheiten.length===w.ids.length&&w.einheiten.every(function(e){return !!e&&txt(e.key,24)&&istG(e.g)})&&
 Array.isArray(w.text)&&w.text.length<=MAXTXT&&w.text.every(function(s){return txt(s,240)})}};
function weg(z,a,id){if(SMH(z,id)||(ANG()&&ANG().weg(z,id))||RUHT(z,id))return true;var t=a.ar&&a.ar.termin;return !!t&&t.ids.indexOf(id)>=0}
function RUHT(z,id){var k=root.AT3KH||(typeof module!=='undefined'&&module.exports?require('./krankenhaus.js'):null);return !!k&&k.bettruhe(z,id)>0}      // KH3: Bettruhe nach einem Eingriff, auch nicht als Köder
function frei(a){var W=WF();return W?W.D().maxGefangen-(a.wf?a.wf.tiere.length:0):0}
function grundVon(z,a,B,tag){if(!a.zg)return 'no_kennels';if(B.used===tag)return 'used';return ''}
function befehl(z,art,w){var a=z.gla;if(AUS||art!=='bmErgebnis'||!a||!a.platz||!WF())return;var B=a.bst||(a.bst=neu()),tag=tagVon(z),m={tick:z.tick,ok:0,q:w.q};
 if(w.tag!==tag){m.grund='late';B.meld=m;a.zaehler++;return}
 var g=grundVon(z,a,B,tag);if(g){m.grund=g;B.meld=m;a.zaehler++;return}
 var J=auftraege(z,a)[w.j];if(!J||J.id!==w.id){m.grund='job';B.meld=m;a.zaehler++;return}
 var P=PERS(),k={},i;for(i=0;i<w.ids.length;i++){var id=w.ids[i],p=a.per[id];
  if(!p||!p.g||p.g.dead||(p.gv|0)!==w.gv[i]||weg(z,a,id)||!(z.per&&P.finde(z.per,id))||w.ids.indexOf(id)!==i||(i>0&&p.ruht)){m.grund='changed';B.meld=m;a.zaehler++;return}
  k['g:'+id]=p}
 var erg={auftrag:w.q,sieger:w.ausgang==='fang'||w.ausgang==='tot'?0:1,zeit:0,einheiten:w.einheiten.map(function(e){var g=JSON.parse(JSON.stringify(e.g));delete g.enemyGear;delete g.hfBait;
  return{key:e.key,g:g,tot:!!e.tot,unten:!!e.unten,leben:+e.leben||0,verletzt:!!e.verletzt,schwer:!!e.schwer,verletzungen:Array.isArray(e.verletzungen)?e.verletzungen.slice(0,40):[],ursache:txt(e.ursache,120)?e.ursache:''}})};
 if(!KA().zurueckschreiben(B.buch,{id:w.q,ch:{z:z,art:'tierjagd',aus:w.ausgang,tier:J.name,w:w.einheiten,tag:tag,kampf:'Beast hunt'+(J.ort?' near '+J.ort.name:''),skulls:J.skulls,sieg:erg.sieger===0}},erg,k))return;
 var ks=Object.keys(B.buch.erledigt);if(ks.length>BUCH)ks.slice(0,ks.length-BUCH).forEach(function(x){delete B.buch.erledigt[x]});
 // Folgen wie hundfang.js (arena.js folgen): Tote verlassen den Ludus, Lebende bekommen Gesundheit und „ruht“
 var tote=[];w.ids.forEach(function(id){var p=a.per[id],zs=p.zustand||{};p.gv=(p.gv|0)+1;
  if(zs.tot||p.g.dead){if(TOB())TOB().eintragen(z,{g:p.g,r:p,pid:id,e:w.einheiten.filter(function(e){return e.key==='g:'+id})[0],ursache:zs.ursache,ort:J.ort?J.ort.name:'the wilds',kampf:'Beast hunt'+(J.ort?' near '+J.ort.name:''),skulls:J.skulls});      // TH0: bisher nirgends eingetragen
   if(z.per&&P.finde(z.per,id))P.weg(z,id);delete a.per[id];tote.push(String(p.g.name||'?').slice(0,80));return}
  var hp=Math.round(+zs.leben);p.hp=hp>=0&&hp<=100?hp:100;p.ruht=zs.schwer?1:0});
 var T=TI(),A=T.D().arten,rein=0,nm='';
 if(w.ausgang==='fang'&&frei(a)>0&&WF().D().kaefig[A[J.wa].id]){T.aendern(z,J.id,2,0);var e=WF().einsperren(z,{id:J.id,wa:J.wa,w:J.w,weib:J.weib,rasse:J.rasse});      // gefangen: verlässt die Welt (wächst nach),
  if(e){rein=1;nm=e.name}}                                          // Platz in der Tierschau (wildfang.js einsperren, T3d)
 else if(w.ausgang==='tot')T.aendern(z,J.id,1,0);                   // erlegt
 B.used=tag;B.n++;B.letzt={q:w.q,tag:tag,j:w.j,id:J.id,sp:J.sp,skulls:J.skulls,ausgang:w.ausgang,rein:rein,name:nm,ort:J.ort?J.ort.name:'',tote:tote,text:w.text.slice(0,MAXTXT)};
 B.meld={tick:z.tick,ok:1,q:w.q,ausgang:w.ausgang,rein:rein};a.zaehler++}
// volle Daten fürs Brett (nur auf Nachfrage)
function daten(z){var a=z.gla;if(AUS||!a||!WF())return null;var B=a.bst||neu(),tag=tagVon(z),K=[];
 for(var id in a.per){var p=a.per[id];if(!p||!p.g||p.g.dead)continue;K.push({pid:+id,gv:p.gv|0,g:p.g,her:p.her,geb:p.geb,hp:p.hp==null?100:p.hp,ruht:p.ruht|0,weg:weg(z,a,+id)?1:0})}
 return JSON.parse(JSON.stringify({tag:tag,jobs:auftraege(z,a),kader:K,grund:grundVon(z,a,B,tag),letzt:B.letzt,meld:B.meld||null,frei:frei(a),max:WF().D().maxGefangen,mann:MANN,n:B.n}))}
function abdruck(B,f){if(!B)return;f(B.used);f(B.n)}
function stand(B){return B?JSON.parse(JSON.stringify({format:STAND,used:B.used,n:B.n,buch:B.buch,letzt:B.letzt})):null}
function ausStand(d){if(d==null)return null;if(!d||d.format!==STAND||!ganz(d.used,-1,1e9)||!d.buch||typeof d.buch.erledigt!=='object')return false;
 return{used:d.used,n:d.n|0,buch:{erledigt:JSON.parse(JSON.stringify(d.buch.erledigt||{}))},letzt:d.letzt&&typeof d.letzt==='object'?JSON.parse(JSON.stringify(d.letzt)):null}}

// ── 2) Hauptkern: Brett an der Zwingerkarte ──
var UI={T:null,G:null,X:null,L:null,laeuft:false,sel:-1,bait:0,men:[],buch:{},D:null,bw:null};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;return UI.L=json('sprache/beastmaster-en.json').then(function(d){UI.T=d.texte;UI.G=d.geruechte;UI.X=d.ausgang;return true},function(x){UI.L=null;throw x})}
function zeile(L,salt){return L&&L.length?L[(salt>>>0)%L.length]:''}
function wo(J){return J.ort?J.ort.name:tx('bm.wildnis')}
function geruecht(J){var L=UI.G&&UI.G[J.sp]||[];return String(L[J.t%Math.max(1,L.length)]||'').split('{ort}').join(wo(J))}
function totenkoepfe(n){return new Array(n+1).join('☠')}
function wildnis(J){var o=J.ort;return o?{h:{art:'wildnis',ortId:o.ortId,name:o.name},b:{ortId:o.ortId,name:o.name,x:o.x,y:o.y}}:{h:{art:'wildnis',ortId:0,name:'the wilds'},b:{ortId:0,name:'the wilds'}}}
function wunsch(J){var t={blau:{art:J.art,n:1,stufe:J.stufe},rot:{art:'human',n:1,stufe:0}};return{seed:J.seed>>>0,teams:t}}
function tierVon(o,J){var key=J.seed+':'+J.art+':'+J.stufe;if(UI.buch[key])return Promise.resolve(UI.buch[key]);
 return o.anschluss().then(function(K){return K.erzeuge(wunsch(J),'',o.V)}).then(function(T){var k=T&&T.blau&&T.blau[0]&&T.blau[0].kaempfer;if(k)UI.buch[key]=k;return k})}
var WERTE=['biss','kraft','tempo','ausdauer','zaeh','wild','mut','str','agi','end'];
function buchHtml(k,J,esc){if(!k||!k.g)return '<span class="leise">'+esc(tx('bm.buch.rechnet'))+'</span>';var g=k.g,st=g.stats||{};
 var w=WERTE.filter(function(n){return typeof st[n]==='number'}).map(function(n){return (tx('bm.w.'+n)!=='bm.w.'+n?tx('bm.w.'+n):n)+' '+Math.round(st[n])});
 return '<b>'+esc(tx('bm.buch.titel',{art:J.name}))+'</b><br>'+esc(tx('bm.buch.art',{rolle:k.rolle||'?',kw:k.kw!=null?k.kw:'?'}))+(w.length?'<br>'+esc(w.join(' · ')):'')}
function gName(g){return String(g&&g.name||'?')}
// o = {el, kern (glaDaten, befehl), anschluss(), V, esc, json, sprich, info, zurueck(), angetippt(t)}
function brett(o){if(AUS)return Promise.resolve(false);o.angetippt('beast');
 return laden(o.json).then(function(){return o.kern.glaDaten({bm:1})}).then(function(D){if(o.angetippt()!=='beast')return false;if(!D){o.el.textContent=tx('bm.fehler');return false}
  UI.D=D;if(UI.sel>=D.jobs.length)UI.sel=-1;malen(o);o.sprich(tx('bm.titel')+'. '+tx('bm.gruss'));return true})}
function grundText(D){if(D.grund)return tx('bm.grund.'+D.grund);if(D.frei<=0)return tx('bm.grund.full',{max:D.max});if(!D.jobs.length)return tx('bm.grund.none');return ''}
function malen(o){var e=o.el,esc=o.esc,D=UI.D,gr=grundText(D),H=HF(),C=H.kandidaten(D),h='<b>'+esc(tx('bm.titel'))+'</b><br><span class="leise">'+esc(tx('bm.gruss'))+'</span><br>';
 h+=esc(tx('bm.platz',{n:D.max-D.frei,max:D.max}))+'<br>';
 if(D.letzt&&D.letzt.tag===D.tag)h+='<span class="leise">'+esc(tx('bm.heute',{s:totenkoepfe(D.letzt.skulls),ort:D.letzt.ort||tx('bm.wildnis'),a:tx('bm.a.'+D.letzt.ausgang)}))+'</span><br>';
 if(gr)h+='<span class="schlecht">'+esc(gr)+'</span><br>';
 if(UI.sel<0){D.jobs.forEach(function(J,i){h+='<button class="knopf klein" data-bm="'+i+'">'+esc(totenkoepfe(J.skulls)+' · '+J.name+' · '+wo(J))+'</button> <span class="leise">'+esc(geruecht(J))+'</span><br>'});
  h+='<span class="leise">'+esc(tx('bm.regel'))+'</span><br><button class="knopf klein" id="bmZu">'+esc(tx('bm.zurueck'))+'</button>';e.innerHTML=h;
  Array.prototype.forEach.call(e.querySelectorAll('[data-bm]'),function(b){b.onclick=function(){UI.sel=+b.getAttribute('data-bm');UI.bait=0;UI.men=[];malen(o)}});
  e.querySelector('#bmZu').onclick=function(){UI.sel=-1;o.zurueck()};return}
 var J=D.jobs[UI.sel];h+='<b>'+esc(totenkoepfe(J.skulls)+' · '+J.name+' · '+wo(J))+'</b><br>'+esc(geruecht(J))+'<br><span id="bmBuch"><span class="leise">'+esc(tx('bm.buch.rechnet'))+'</span></span><br>';
 if(!UI.bait||!C.bait.some(function(k){return k.pid===UI.bait}))UI.bait=C.bait.length?C.bait[0].pid:0;
 UI.men=UI.men.filter(function(p){return p!==UI.bait&&C.men.some(function(k){return k.pid===p})});
 h+='<b>'+esc(tx('bm.lockvogel'))+'</b> <span class="leise">'+esc(tx('bm.lockvogel.info'))+'</span><br>';
 if(!C.bait.length)h+='<span class="leise">'+esc(tx('bm.niemand'))+'</span><br>';
 C.bait.forEach(function(k){h+='<button class="knopf klein'+(k.pid===UI.bait?' an':'')+'" data-bait="'+k.pid+'">'+(k.pid===UI.bait?'🍖 ':'')+esc(tx('bm.mann',{name:gName(k.g),hp:k.hp}))+(k.ruht?' · '+esc(tx('bm.ruht')):'')+'</button> '});
 h+='<br><b>'+esc(tx('bm.kaempfer',{n:D.mann}))+'</b><br>';
 C.men.filter(function(k){return k.pid!==UI.bait}).forEach(function(k){var an=UI.men.indexOf(k.pid)>=0;h+='<button class="knopf klein'+(an?' an':'')+'" data-mann="'+k.pid+'">'+(an?'⚔ ':'')+esc(tx('bm.mann',{name:gName(k.g),hp:k.hp}))+'</button> '});
 var los=!gr&&!!UI.bait&&!UI.laeuft;
 h+='<br><span class="leise">'+esc(UI.men.length?tx('bm.urteil.mit'):tx('bm.urteil.ohne'))+'</span><br><button class="knopf" id="bmLos"'+(los?'':' disabled')+'>'+esc(tx(UI.laeuft?'bm.laeuft':'bm.los'))+'</button> <button class="knopf klein" id="bmBrett">'+esc(tx('bm.brett'))+'</button>';
 e.innerHTML=h;
 Array.prototype.forEach.call(e.querySelectorAll('[data-bait]'),function(b){b.onclick=function(){UI.bait=+b.getAttribute('data-bait');malen(o)}});
 Array.prototype.forEach.call(e.querySelectorAll('[data-mann]'),function(b){b.onclick=function(){var p=+b.getAttribute('data-mann'),i=UI.men.indexOf(p);if(i>=0)UI.men.splice(i,1);else if(UI.men.length<D.mann)UI.men.push(p);malen(o)}});
 e.querySelector('#bmBrett').onclick=function(){UI.sel=-1;malen(o)};
 e.querySelector('#bmLos').onclick=function(){if(los)jagd(o,J)};
 tierVon(o,J).then(function(k){var b=o.el.querySelector('#bmBuch');if(b&&UI.D===D&&UI.sel===J.j)b.innerHTML=buchHtml(k,J,esc)},function(x){console.warn('Tierbuch:',x)})}
// Kampf „nur Ergebnis“ im Kampfkern, Ausgang wie 1.0 (hundfang.js), Befehl bmErgebnis, Bericht
function jagd(o,J){var D=UI.D,H=HF(),K=null,tier=null,bait=UI.bait,men=UI.men.slice(),q='bm:'+D.tag+':'+J.j,P={},key='b:'+J.j;D.kader.forEach(function(k){P[k.pid]=k});
 if(UI.laeuft||!P[bait])return Promise.resolve(null);UI.laeuft=true;malen(o);o.info(tx('bm.laeuft'));
 return o.anschluss().then(function(x){K=x;return tierVon(o,J)}).then(function(k){if(!k)throw new Error('no beast');var W=wildnis(J);
  tier=JSON.parse(JSON.stringify(k));tier.id=key;tier.name=J.name;tier.herkunft=W.h;tier.geburtsort=W.b;
  var mk=function(pid,lock){var Kd=P[pid],g=JSON.parse(JSON.stringify(Kd.g));if(lock){g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};g.hfBait=true}
   return{kaempfer:{id:'g:'+pid,name:gName(g),art:'human',herkunft:Kd.her,geburtsort:Kd.geb,g:g},reihe:'front'}};
  var blau=[mk(bait,1)].concat(men.map(function(p){return mk(p,0)})),A=K.auftrag(q,hash(q),{blau:blau,rot:[{kaempfer:tier,reihe:'front'}]},'Beastmaster');
  UI.bw=H.bewaffnung(men.map(function(p){return P[p].g}));return K.rechne(A,'',o.V)})
 .then(function(erg){var ids=[bait].concat(men),keys=ids.map(function(p){return 'g:'+p}),X=H.ausgang(erg,key,keys,{q:q,stumpf:UI.bw.stumpf,net:UI.bw.net}),
   E={};erg.einheiten.forEach(function(u){E[u.key]=u});var salt=hash(q),bt=E['g:'+bait]||{},name=J.name;
   var text=[tx('bm.a.'+X.a)+': '+zeile(UI.X&&UI.X[X.a],salt).split('{tier}').join(name)];
   if(X.a==='fang'&&X.ko)text.push(zeile(UI.X&&UI.X.ko,salt>>>3).split('{tier}').join(name));
   if(X.a==='fang'&&D.frei<=0)text.push(tx('bm.voll'));
   if(bt.tot&&X.a!=='totmann')text.push(zeile(UI.X&&UI.X.lockTot,salt>>>5).split('{name}').join(gName(P[bait].g)));else if(!bt.tot&&(X.a==='fang'||X.a==='tot'))text.push(zeile(UI.X&&UI.X.lockLebt,salt>>>5).split('{name}').join(gName(P[bait].g)));
   var B={q:q,tag:D.tag,j:J.j,id:J.id,bait:bait,ids:ids,gv:ids.map(function(p){return P[p].gv|0}),ausgang:X.a,
    einheiten:keys.map(function(k){var u=E[k]||{},td=KA().tod(erg,u);return{key:k,toeter:td.toeter,waffe:td.waffe,g:u.g||P[+k.slice(2)].g,tot:!!u.tot,unten:!!u.unten,leben:+u.leben||0,verletzt:!!u.verletzt,schwer:!!u.schwer,verletzungen:u.verletzungen||[],ursache:u.ursache||'',taten:u.taten}}),
    text:text.map(function(s){return String(s).slice(0,240)})};
   o.kern.befehl('bmErgebnis',B);UI.laeuft=false;UI.sel=-1;
   var R={J:J,X:X,name:name,men:keys.map(function(k,i){var u=E[k]||{};return{name:gName(P[ids[i]].g),lock:i===0,tot:!!u.tot,schwer:!!u.schwer,verletzt:!!u.verletzt,kills:u.kills|0}}),text:text,zeit:Math.round(+erg.zeit||0),befehl:B};
   bericht(o,R);o.info(text[0]);o.sprich(text[0]);return R},
  function(x){UI.laeuft=false;console.warn('Beastmaster:',x);o.info(tx('bm.fehler'));if(o.angetippt()==='beast')malen(o);return null})}
function bericht(o,R){var e=o.el,esc=o.esc;if(o.angetippt()!=='beast')return;
 var h='<b>'+esc(tx('bm.bericht',{s:totenkoepfe(R.J.skulls),art:R.J.name,ort:wo(R.J)}))+'</b><br>';
 R.text.forEach(function(s){h+=esc(s)+'<br>'});
 R.men.forEach(function(m){var z=m.tot?tx('bm.z.tot'):m.schwer?tx('bm.z.schwer'):m.verletzt?tx('bm.z.leicht'):tx('bm.z.heil');
  h+='<span class="'+(m.tot||m.schwer?'schlecht':'leise')+'">'+esc(m.name+(m.lock?' 🍖':'')+': '+z)+'</span><br>'});
 h+='<span class="leise">'+esc(tx('bm.z.tier',{art:R.name,z:R.X.a==='fang'?(R.X.ko?tx('bm.h.ko'):tx('bm.h.unterworfen')):R.X.a==='tot'?tx('bm.h.tot'):R.X.a==='flucht'?tx('bm.h.weg'):tx('bm.h.frei'),t:R.zeit}))+'</span><br>';
 h+='<button class="knopf klein" id="bmWeiter">'+esc(tx(R.X.a==='fang'?'bm.inschau':'bm.brett'))+'</button>';e.innerHTML=h;
 e.querySelector('#bmWeiter').onclick=function(){if(R.X.a==='fang')o.zurueck();else brett(o)}}

var BM={AUS:AUS,STAND:STAND,JOBS:JOBS,MANN:MANN,KAMPF:KAMPF,STUFE:STUFE,schaedel:schaedel,ARTEN:ARTEN,auftraege:auftraege,kseed:kseed,neu:neu,befehl:befehl,daten:daten,abdruck:abdruck,stand:stand,ausStand:ausStand,
 laden:laden,tx:tx,geruecht:geruecht,wunsch:wunsch,brett:brett,jagd:jagd,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=BM;else root.AT3BEAST=BM;
})(typeof self!=='undefined'?self:this);
