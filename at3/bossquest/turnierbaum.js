// WAS DIE DATEI TUT: Sir Pells Grand Tournament of Nowhere (AT3 Schritt BO13, BOSSE_FAHRPLAN.md; window.AT3BOSSTURNIER): der gemalte Turnierbaum mit acht Plätzen und seine drei Kämpfe in der Arena, mit Rängen und Publikum.
// Geladen von bossquest/ablauf.js, sobald ein Boss eine Kampfform art 'turnier' hat. Regeln stehen im Weltkern (bossquest.js r.tu, bossquest/nirgendritter.js), hier ist nur Seite und Auftrag. Texte: gang.turnier in sprache/bossquest/nirgendritter-en.json.
// Eigener Baum: Die gewöhnlichen Turniere (arenaturnier.js, arenaturnier-ui.js) bleiben unverändert, von dort kommt nur die Rechnung der Plätze (plaetze).
//  zeige(d, T)  T = Bausteine aus ablauf.js. Baum → Mann eintragen → Kampf → bqRunde → Baum … → Endkampf → bqErgebnis. Zumachen geht jederzeit, der Stand bleibt; über Nacht heilt der Mann nicht (bossquest.js heilung).
//  baum(n)      {F, baum} für plaetze() nach n gewonnenen Runden. Platz 0 = unser Mann, 7 = Pell. Pell steht in seiner Hälfte von Anfang an bis ins Finale.
//  gast(e, q)   der Fremde e = {id, name, waffe, basis} als fertiger Kämpfer, im Baum und im Kampf derselbe
//  auftrag({K, kader, q, welt, worte, titel, platz, per}) → Promise<Auftrag> · befehl(a, erg, {q, k}) → Daten für bqRunde und bqErgebnis
// Kampfort: arena, pit und amphitheater = echte Arena (gewöhnlicher Kampfauftrag mit platz und arenaboss). Beim zweiten Anlauf ist die Arena verbraucht (kein Kampfort zweimal): dann Zweikampf auf der Ersatzkarte über bosskampf.js.
//  Geschützte tragen im Kampf das Merkmal g.lebt3 (niedergeschlagen statt tot) und verlieren es im Ergebnis wieder. Rasend stellt AT3BOSSKAMPF.arena nach dem Aufbau ein, befehl nimmt es zurück.
// Kosten: geschlossen nichts; offen nichts je Bild, acht Gesichter als Standbilder nacheinander. Nichts im Spielstand. Notausschalter ?bo13=0, ?bo=0 (Pell kommt gar nicht).
(function(root){
'use strict';
var NODE=typeof module!=='undefined'&&module.exports,D=root.document,ARENA={arena:1,pit:1,amphitheater:1},P={};
function kopie(x){return JSON.parse(JSON.stringify(x))}
function hash(s){var h=2166136261,i;s=String(s);for(i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);h^=h>>>15;h=Math.imul(h,0x846ca68b);return(h^h>>>16)>>>0}
// ══ Rechnung (auch in Node) ══
// Plätze: 0 wir, 1 Cuthbert, 2 Oswin, 3 Humphrey | 4 Nod, 5 Wat, 6 Hob, 7 Pell. raus = Runde, in der einer ausschied. Unsere Hälfte geht so aus, dass Oswin wartet, Pells Hälfte so, wie er sie gemalt hat
var FELD=['','cuthbert','oswin','humphrey','nod','wat','hob','pell'];
function baum(n){var F=FELD.map(function(id){return{id:id,raus:0}}),B=[[0,1,2,3,4,5,6,7]];if(n>0){F[1].raus=F[3].raus=F[5].raus=F[6].raus=1;B.push([0,2,4,7])}if(n>1){F[2].raus=F[4].raus=2;B.push([0,7])}return{F:F,baum:B}}
// Reihen von unten nach oben mit Pells Farbe: Seine Plätze stehen schon da, bevor er gekämpft hat
function reihen(n){var U=root.AT3ARENATURNIERUI||require('../arenaturnier-ui.js'),b=baum(n),R=U.plaetze(b.F,b.baum).slice(0,3);while(R.length<3)R.push(R.length===1?[null,null,null,null]:[null,null]);R[1][3]=7;R[2][1]=7;return{F:b.F,R:R}}
function gast(e,q){var k=root.AT3BOSSKAMPF._bandit({namen:[e.name],waffen:[e.waffe],basis:e.basis,stufe:0},0,'pell-'+e.id,hash('pell:'+q));k.g.name=e.name;var U=root.AT3FREMDARENAUI||(NODE?require('../fremdarena-ui.js'):null);if(U)U.aussehen(k.g);return k}
function auftrag(o){var K=o.K,BK=root.AT3BOSSKAMPF,s=K.sie[0],e=s.gast&&K.gegner.filter(function(x){return x.id===s.gast})[0];return BK.lade().then(function(){return e?gast(e,o.q):BK.boss(s.boss,o.welt||0).then(function(){return null})}).then(function(G){
 if(!ARENA[K.ort.id]){var f=Object.assign({},kopie(K),{art:'duell',sie:[G?{gast:G}:s]});return BK.auftrag({id:'bq:'+K.k,seed:K.seed,form:f,kader:o.kader,per:o.per,platz:o.platz,welt:o.welt,worte:o.worte})}
 return(G?Promise.resolve(G):BK.boss(s.boss,o.welt||0,s.basis)).then(function(R){var KA=root.AT3Kampf,L=o.kader.map(BK._eigener),S=K.schutz||[];
  o.kader.forEach(function(x,i){if(S.indexOf(x.pid)>=0)L[i].g.lebt3=1});var reihe=function(k){return{kaempfer:k,reihe:'front'}},a=KA.auftrag('bq:'+K.k,K.seed,{blau:L.map(reihe),rot:[reihe(R)]},o.titel||'');
  a.platz={klasse:1,stufe:0,stil:'holz',spiele:1,seed:hash('arena:'+K.ort.x+':'+K.ort.y)};a.rot=R.name||R.g.name;if(K.zustand&&K.zustand.rasend)a.arenaboss={rasend:[R.id]};a.turnier={schutz:o.kader.filter(function(x){return S.indexOf(x.pid)>=0}).map(function(x){return String(x.g.id)})};return a})})}
function befehl(a,e,o){if(a.boss)return root.AT3BOSSKAMPF.befehl(a,e,o);var KA=root.AT3Kampf,B=root.AT3BEUTE,rot={},blau={};a.spec.red.forEach(function(u){rot[u.key]=u.g});a.spec.blue.forEach(function(u){blau[u.key]=u.g});      // Verlorene Waffen hebt er auf, sonst stünde er in der nächsten Runde mit leeren Händen da
 e=Object.assign({},e,{einheiten:e.einheiten.map(function(u){u=Object.assign({},u);if(!u.g)return u;u.g=kopie(u.g);
  if(a.arenaboss&&rot[u.key]){u.g.stats.strength=rot[u.key].stats.strength;u.g.stats.block=rot[u.key].stats.block}if(a.turnier.schutz.indexOf(String(u.key))>=0)delete u.g.lebt3;var v=blau[u.key]&&blau[u.key].enemyGear,h=u.g.enemyGear;if(v&&h)['weapon','secondary','shield'].forEach(function(p){if(v[p]&&!h[p])h[p]=kopie(v[p])});return u})});
 var bo=B&&B.bossAus?B.bossAus(e,a.spec.red.map(function(u){return{id:u.key,g:u.g}})):null;return{q:o.q,k:o.k,sieger:e.sieger,wk:{kills:KA.kills(e)},boss:bo||undefined,einheiten:e.einheiten.filter(function(u){return u.team===0}).map(function(u){return{key:String(u.key),g:u.g||null,tot:!!u.tot,unten:!!u.unten,leben:u.leben,verletzt:u.verletzt,schwer:u.schwer,verletzungen:u.verletzungen,ursache:u.ursache,toeter:String(u.toeter||'').slice(0,80),waffe:KA.tod(e,u).waffe,taten:u.taten}})}}
P.baum=baum;P.reihen=reihen;P.gast=gast;P.auftrag=auftrag;P.befehl=befehl;root.AT3BOSSTURNIER=P;
if(NODE){module.exports=P;return}

// ══ Seite ══
var CSS="#bgF .tb{flex:none;background:#ead9ad;border:2px solid #b79f6c;padding:8px 6px 9px;text-align:center}#bgF .tb>p{font-size:19px;line-height:1;color:var(--i2);margin:0 0 7px}#bgF .tb .r{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);justify-items:center}"+
 "#bgF .tb .l>i{display:block;width:50%;height:14px;background:linear-gradient(#6a0c06,#6a0c06) 50% 0/3px 7px no-repeat,linear-gradient(#6a0c06,#6a0c06) 0 6px/100% 3px no-repeat,linear-gradient(#6a0c06,#6a0c06) 0 100%/3px 7px no-repeat,linear-gradient(#6a0c06,#6a0c06) 100% 100%/3px 7px no-repeat}"+
 "#bgF .tp{position:relative;border:3px solid #a5804f;background:#4a2c1c;color:#f2c14e;overflow:hidden;line-height:1}#bgF .tp canvas{display:block;width:100%;height:auto}#bgF .tp span{display:block;font-size:18px;line-height:20px;height:20px;color:#fff3d2;overflow:hidden;white-space:nowrap}#bgF .tp.wir{border-color:#1d5479;background:#1d5479}#bgF .tp.er{border-color:#c49a3c;background:#5d0b07}#bgF .tp.raus{border-color:#7d6446;background:#7d6446}#bgF .tp.raus canvas{filter:grayscale(1) brightness(.62)}"+
 "#bgF .tp.dran{outline:3px solid #5d0b07;outline-offset:1px}#bgF .tp u{position:absolute;inset:0;background:linear-gradient(to top right,transparent 46%,#8e1a0e 46%,#8e1a0e 54%,transparent 54%)}#bgF .tp em{display:flex;align-items:center;justify-content:center;font-style:normal;font-size:30px;width:100%;aspect-ratio:var(--a)}"+
 "#bgF .s2 .tp{width:108px;--a:124/92}#bgF .s1 .tp{width:min(80px,calc(100% - 6px));--a:124/104}#bgF .s0 .tp{width:calc(100% - 4px);max-width:46px;border-width:2px;--a:1}#bgF .s0 .tp em{font-size:22px}"+
 "#bgF .tnext{flex:none;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:center;background:#1c1610;color:#f6ecd0;border:2px solid #7d5834;padding:7px 10px;line-height:1}#bgF .tnext small{color:#c8b083;font-size:17px}#bgF .tnext b{font-weight:normal;font-size:26px;color:#ff9a7a}#bgF .tnext p{grid-column:1/3;font-size:19px;line-height:1;color:#e8d9b0}#bgF .tnext .ch{text-align:right}#bgF .tnext .ch b{color:#f0c777;font-size:22px;display:block}#bgF .tnext .sk{display:flex;gap:2px;justify-content:flex-end}#bgF .tnext .sk img{width:18px;height:18px}#bgF .tnext .sk .blass{opacity:.22}"+
 "#bgF .tman{flex:none;font-size:20px;line-height:1.02}#bgF .tman .hpb{height:10px;background:#2a1710;border:2px solid #2a1710;margin-top:4px}#bgF .tman .hpb i{display:block;height:100%;background:#5f8a2c}#bgF .tman .hpb.halb i{background:#c08a24}#bgF .tman .hpb.arg i{background:#b3261a}"+
 "#bgF .fuss.drei{grid-template-columns:repeat(2,minmax(0,1fr))}#bgF .fuss.drei .haupt,#bgF .fuss.drei .breit{grid-column:1/3}#bgF .fuss.drei .neben{min-width:0;min-height:52px;padding:3px 6px;line-height:1}#bgF .fuss.drei .neben small{display:block;font-size:17px}#bgF .fuss.drei .neben.frag{background:#5d0b07;color:#ffe6cf}"+
 "@media (orientation:landscape) and (max-height:560px){#bgF .blatt.tseite{display:flex;flex-direction:column}#bgF .tseite .rolle{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-content:start;gap:8px}#bgF .tseite .tb{grid-row:1/9}#bgF .tseite .fuss.drei{grid-template-columns:minmax(0,2fr) repeat(3,minmax(0,1fr))}#bgF .tseite .fuss.drei .haupt,#bgF .tseite .fuss.drei .breit{grid-column:auto}}";
function stil(){if(D.getElementById('btCss'))return;var s=D.createElement('style');s.id='btCss';s.textContent=CSS;D.head.appendChild(s)}
P.zeige=function(d,T){var X=T.offen(),O=T.O,_=T._,el=_.el,dazu=_.dazu,G=T.G(d).turnier,f1=T.f1,C=null,merk={sehen:null};
 function lib(f){return O.skript(f[0],f[1])}
 function finale(K){return K.runde>=K.gegner.length-4}
 function rn(K){return finale(K)?'finale':'runde'+(K.runde+1)}
 function frisch(pid){delete X.dat[pid];return T.person(pid)}
 stil();T.warten(T.TX.laedt);
 return T.lib({art:'turnier',sie:[]}).then(function(){return lib(['fremdarena.js','AT3FREMDARENA'])}).then(function(){return lib(['fremdarena-ui.js','AT3FREMDARENAUI'])}).then(function(){return lib(['arenaturnier-ui.js','AT3ARENATURNIERUI'])}).then(function(){return lib(['beute.js','AT3BEUTE'])}).then(function(){return lib(['kampfchance.js','AT3CHANCE']).then(function(){C=root.AT3CHANCE},function(){})})
  .then(function(){return d.kampf.mann?frisch(d.kampf.mann):null}).then(function(){return seite(d)});

 function platzBild(i,stufe,F,K,hoch){var e=el('div','tp'),wir=i===0,er=i===7,c,x;if(i==null){e.appendChild(el('em','',G.offen));return e}
  var raus=F[i].raus===stufe+1;e.className='tp'+(wir?' wir':er?' er':'')+(raus?' raus':'')+(!raus&&(stufe===K.runde&&(wir||F[i].id===K.sie[0].gast)||stufe===2&&K.runde===2)?' dran':'');e.dataset.i=i;
  if(wir&&!K.stand)e.appendChild(el('em','','?'));else{c=stufe===2?_.leinwand(124,92):stufe===1?_.leinwand(124,104):_.leinwand(96,96);if(wir)_.mannStand(c,K.mann,0);else if(er)_.bossStand(c,d.id,_.ku(d));else{x=K.gegner.filter(function(y){return y.id===F[i].id})[0];_.fremdStand(c,gast(x,d.q).g)}e.appendChild(c)}
  if(raus)e.appendChild(el('u'));var n=wir?K.stand?T.rufname(K.stand.name):G.du:G.gegner[F[i].id];if(stufe)e.appendChild(el('span','',n.split(' ')[stufe===2||!er?0:1]+(er&&stufe===2?' Pell':'')));e.setAttribute('role','img');e.setAttribute('aria-label',n+(raus?', out':''));return e}
 function malBaum(K){var R=reihen(K.runde),b=el('div','tb'),l,z,j,r;b.appendChild(el('p','',G.untertitel));for(l=2;l>=0;l--){r=el('div','r s'+l);R.R[l].forEach(function(i){r.appendChild(platzBild(i,l,R.F,K))});b.appendChild(r);if(l){z=el('div','r l');for(j=0;j<R.R[l].length;j++)z.appendChild(el('i'));b.appendChild(z)}}return b}
 function schaedel(c){var s=el('div','sk'),i,q;if(c.skulls)for(i=1;i<=5;i++){q=_.bildchen('schaedel');if(i>c.skulls)q.className='blass';s.appendChild(q)}return s}

 // Der Baum: wer ist dran, wie steht es um den Mann, was tun
 function seite(d){var K=d.kampf,sicher=false,F=finale(K),da=K.mann&&K.stand,m=da&&X.dat[K.mann],name=da?T.rufname(K.stand.name):'',krank=!!da&&!!K.stand.ruht;
  if(!K.stand&&K.mann)return fort(d);
  var c=m&&C?T.chance(C,[{g:m.g,id:K.mann,u:(O.glad().per[K.mann]||{}).u||0}],K.basis,1):null,bis=K.preise.slice(0,K.runde).reduce(function(a,b){return a+b},0);
  return new Promise(function(ja){function mal(){var B=T.seite(),r=el('div','rolle'),f=el('div','fuss drei'),n=el('div','tnext'),h,x;B.classList.add('tseite');dazu(B,T.kopf(G.titel,function(){ja('zu')}),r);r.appendChild(malBaum(K));
    if(!K.runde)r.appendChild(el('p','satzk',K.ort.ersatz?G.umzug:G.nass));
    dazu(n,dazu(el('div'),el('small','',G.dran[rn(K)]+' · '+f1(G.preis,{gold:K.preise[K.runde]})),el('br'),el('b','',F?G.gegner.pell:G.gegner[K.sie[0].gast])));if(c&&!krank)n.appendChild(dazu(el('div','ch'),el('b','',c.wort),schaedel(c)));n.appendChild(el('p','',G.ueber[F?K.lage:K.sie[0].gast]));r.appendChild(n);
    if(da){var hp=K.stand.hp,b=dazu(el('div','hpb'+(hp<35?' arg':hp<70?' halb':'')),el('i'));b.firstChild.style.width=Math.max(3,hp)+'%';r.appendChild(dazu(el('div','tman'),el('div','',krank?f1(K.verbunden?G.liegt2:G.liegt,{name:name}):f1(G.gesund,{name:name,n:hp})),b))}
    if(!da){h=T.haupt(G.wer,G.werSatz,function(){ja('wer')});h.dataset.los='wer';f.appendChild(h)}
    else if(!krank){h=T.haupt(G.kaempfen,T.TX.ansehen,function(){ja('sehen')});h.dataset.los='sehen';f.appendChild(h)}
    else if(!K.verbunden){h=T.haupt(G.flicken,G['flicken.frei'],function(){ja('pflege')});h.dataset.los='pflege';f.appendChild(h)}
    function neben(t,k,los,fu){var q=dazu(T.klick(el('button','neben'),fu),D.createTextNode(t));if(k)q.appendChild(el('small','',k));q.dataset.los=los;f.appendChild(q);return q}
    if(da&&!krank){neben(G.nur,'','nur',function(){ja('nur')});if(K.runde){x=neben(K.verbunden?G.geflickt:G.flicken,K.verbunden?'':G['flicken.frei'],'pflege',function(){ja('pflege')});if(K.verbunden)x.setAttribute('aria-disabled','true')}}
    x=neben(sicher?G['auf.sicher']:G.auf,bis?f1(G['auf.text'],{gold:bis}):G['auf.nichts'],'auf',function(){if(!sicher){sicher=true;return mal()}ja('auf')});if(sicher)x.classList.add('frag');if(!(da&&!krank&&!K.runde))x.classList.add('breit');
    B.appendChild(f)}mal()}).then(function(w){
   if(w==='zu')return T.zumBuch();if(w==='auf')return auf(d);if(w==='pflege')return pflege(d,name);
   if(w==='wer')return T.aufstellung(d,{titel:G.wer,satz:G.werSatz,gegner:G.werGegner,los:G.eintragen,max:1,basis:K.ganz,wo:_.ortName(K.ort)}).then(function(r){return kampf(d,r.kader,r.sehen)});
   return kampf(d,[{pid:K.mann,g:m.g,her:m.her,geb:m.geb}],w==='sehen')})}
 // Der Mann ist verkauft oder tot: Es bleibt nur aufgeben
 function fort(d){return T.meldung([G.titel,G.fort],{knopf:G.auf}).then(function(){return auf(d)})}
 function auf(d){return T.schicke('bqErgebnis',{k:d.kampf.k,sieger:-1,einheiten:[],wk:{kills:[]}}).then(T.ende)}
 function pflege(d,name){var K=d.kampf,g=X.dat[K.mann].g;T.warten(T.TX.laedt);return O.anschluss().then(function(KA){return KA.heile({tag:_.heute(),tage:1,spital:0,gs:[g]},'',O.v)}).then(function(H){var h=H[0];if(!h||!h.g||h.g.dead)throw new Error('no healing');
   return T.schicke('bqPflege',{k:K.k,pid:K.mann,gv:K.stand.gv,g:h.g,hp:h.hp,ruht:h.ruht})}).then(function(n){return frisch(K.mann).then(function(){return T.meldung([G.verbunden[0],f1(G.verbunden[1],{name:name,n:n.kampf.stand.hp})],{knopf:G.weiter})}).then(function(){return seite(n)})})}
 function kampf(d,kader,sehen){var K=d.kampf,F=finale(K),name=T.rufname(kader[0].g.name),a;T.warten(T.TX.laedt);
  return T.schicke('bqKampf',{k:K.k}).then(function(n){K=n.kampf;return auftrag({K:K,kader:kader,q:d.q,welt:T.welt(),worte:(T.G(d).kampf||{}).worte,titel:f1(G.kampf[rn(K)],{name:name}),platz:ARENA[K.ort.id]?null:root.AT3BOSSKAMPF.platz(K.ort,{uhr:T.tick()}),per:function(){return null}})})
  .then(function(x){a=x;if(!a.boss)a.lohn={gold:K.preise[K.runde],ruhm:0,kasse:O.gold()|0};/* Bericht von 1.0: unser Preisgeld, keine Beute */return T.fechte(a.boss?root.AT3BOSSKAMPF:ARENAKAMPF,a,sehen)}).then(function(e){var b=befehl(a,e,{q:d.q,k:K.k});return T.schicke(F?'bqErgebnis':'bqRunde',b)}).then(function(n){
   if(F||n.st===5)return T.ende();var x=G.sieg[rn(K)],L=[x[0],f1(x[1],{gold:K.preise[K.runde]})];if(n.kampf.runde===2&&n.weg==='straight')L.push(f1(G.stolpern,{name:name}));
   return frisch(n.kampf.mann).then(function(){return T.meldung(L,{knopf:G.weiter})}).then(function(){return seite(n)})})}};
// Gewöhnlicher Arenakampf, dieselbe Bedienung wie bosskampf.js
var ARENAKAMPF={oeffne:function(a,o){return root.AT3Kampf.fenster(a,{basis:'',v:o.v})},nur:function(a,v){return root.AT3Kampf.rechne(a,'',v)}};
})(typeof self!=='undefined'?self:globalThis);
