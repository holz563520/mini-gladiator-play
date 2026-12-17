// WAS DIE DATEI TUT: Antreten in fremden Arenen, Hauptkern (AT3 Schritt N18c5 Teil B). Der Weltkern (fremdarena.js, Teil A) lässt die eigenen Gladiatoren echt zur Town Arena
// einer Stadt reisen (ab Ortsgröße 5) und zurück, bucht Preisgeld, Ruf, Ruhm und Tote. Hier nur Oberfläche und Kampf:
// - Fenster „Away Fixture“ (aus der Stadtansicht, Kopf der Stadt oder Gebäude Town Arena): Stadt, Preisgeld je Zahl der Kämpfer, Ruf, Reisezeit, Auswahl 1–3 eigene
//   Gladiatoren, Vorschau der Gegner, „Send them“ → Befehl fremdKampf. Der Seed des Kampfs wird beim Öffnen gewürfelt, darum zeigt die Vorschau genau die Gegner des Kampfs.
// - Gegner: echte 1.0-Gladiatorfiguren (stadtfigur.js gladiator wie angriff.js kaempfer) aus Welt-Seed, Stadt und Kader-Nummer, ohne Math.random (gleicher Kampf auf jedem Gerät).
//   Werte nach Ortsgröße (Vorschlag Regel 11): Grundwert 40 + 8 × (Größe − 5), je Wert ± 10 fest aus der Nummer, Gladiatorenwaffen, Güte Größe − 4, Rüstung Leder/verstärkt/Metall.
// - Bei der Ankunft fragt das Spiel: ansehen (Kampffenster) oder nur Ergebnis (Kampfkern); nie zwei Fragen gleichzeitig (Weltuhr steht solange). Ergebnis → Befehl fremdErgebnis
//   (nur eigene Einheiten, Kader-Nummern der gestorbenen Stadtgladiatoren), Satz in die Infoleiste, Ruhm am Plantisch +3 bei Sieg (wie Teil A im Weltkern).
// Kosten: nichts je Bild oder Tick; Fenster und Gegner nur beim Öffnen, bei Auswahl und beim Kampf (höchstens 3 Figuren). Notausschalter ?n18c5=0 (kein Knopf, keine Frage).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n18c5=0/.test(root.location.search||''));
var SIEG_RUHM=3, BEI=12, KULTUREN=24, TAG=12000, NR0=900000;   // Vorschläge (Regel 11); NR0: Figurennummern der Stadtgladiatoren, abseits der Stadtleute
var WERTE=['strength','stamina','condition','agility','dexterity','reflex','precision','block','balance','toughness','pain','will','aggression','tactics','teamwork','experience','morale'];
var WAFFEN=[['gladius','smallshield'],['gladius','scutum'],['spear','roundshield'],['trident',''],['short','buckler'],['axe','smallshield'],['mace','roundshield'],['long','']];   // Gladiatorenwaffen, keine Zivilknüppel
var STOFF=['leather','medium','metal'];
function req(f){if(typeof module!=='undefined'&&module.exports&&typeof require==='function')try{return require(f)}catch(e){}return null}
function FA(){return root.AT3FREMDARENA||req('./fremdarena.js')}
function SF(){return root.AT3STADTFIGUR||req('./stadtfigur.js')}
function HR(){return root.AT3HERRSCHER||req('./herrscher.js')}
function AZ(){return root.AT3ANGRIFFZUG||null}
function KAN(){return root.AT3Kampf||req('./kampfanschluss.js')}
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
function kl(x,a,b){return Math.max(a,Math.min(b,x))}
var UI={T:null,L:null,laeuft:false,fertig:{},F:null,n:0,wartet:{},letztQ:''};
function tx(k,w){var s=UI.T&&UI.T[k];if(s==null)return k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function laden(json){if(UI.L)return UI.L;return UI.L=json('sprache/fremdarena-en.json').then(function(d){UI.T=d.texte;return true},function(x){UI.L=null;throw x})}

// ── Schalter und Erkennung ──
function an(G){var F=FA();return !AUS&&!!F&&!F.AUS&&!!G&&!!G.fa&&!G.fa.aus}
function istArena(g){return !!g&&g.id==='town-arena'}
function hatArena(ORT){return !!ORT&&(ORT.g|0)>=5&&Array.isArray(ORT.geb)&&ORT.geb.some(istArena)}
function maxt(G){var F=FA();return (G&&G.fa&&G.fa.maxt)|0||(F&&F.MAXT)|0||3}
function maxz(G){var F=FA();return (G&&G.fa&&G.fa.maxz)|0||(F&&F.MAXZ)|0||3}
function preis(gr,n){var F=FA();return F&&F.preis?F.preis(gr|0,n|0)|0:100*(n|0)*Math.max(0,(gr|0)-4)}

// ── Gegner: Stadtgladiator Nummer nr der Stadt k (fest aus Welt-Seed, Stadt, Nummer) ──
function item(kind,def,q,mat,id){var o={id:id,kind:kind,def:def,q:q,durability:100+q*10,maxDurability:100+q*10,up:{sharp:0,durable:0,balance:0,penetration:0}};if(kind==='armor')o.material=mat||'leather';return o}
function kenn(ws,k,nr){return mix(mix(((k|0)+1)*0x9e3779b1^(ws>>>0))^mix((nr|0)+0x51ed27))}
function name(p,h){var H=HR(),b=H&&H.name?H.name(p):'Champion '+(p.nr-NR0),e=UI.T&&UI.T['fa.bei.'+(mix(h^0x66)%BEI)];return e?b+' '+e:b}
function kaempfer(k,ort,gr,nr,ws){var h=kenn(ws,k,nr),f=SF();gr=kl(gr|0,5,7);
 var p={k:k|0,nr:NR0+(nr|0),alter:19+h%14,stand:3,kultur:1+mix(h^0x11)%KULTUREN,vor:mix(h^0x22)%8,fam:mix(h^0x33)%6,zug:mix(h^0x44)%16,laster:mix(h^0x55)%12};
 var nm=name(p,h),g=f.gladiator(p,nm),b=40+8*(gr-5),s=0;
 WERTE.forEach(function(w,i){var v=kl(b+(mix(h^(i+1)*0x9e37)%21)-10,5,95);g.stats[w]=v;s+=v});
 var q=kl(gr-4,0,6),W=WAFFEN[mix(h^0x51)%WAFFEN.length],m=STOFF[gr-5];
 g.enemyGear={weapon:item('weapon',W[0],q,'',g.id+':w'),secondary:null,shield:W[1]?item('shield',W[1],q,'',g.id+':s'):null,armor:{chestplate:item('armor','chestplate',q,m,g.id+':a')}};
 if(gr>=6)g.enemyGear.armor.helm=item('armor','helm',q,m,g.id+':h');
 g.role='Soldat';   // 1.0 kennt nur Soldat, Assassine, Fernkämpfer
 return{id:'f:'+nr,nr:nr|0,name:nm,art:'human',waffe:W[0],staerke:Math.round(s/WERTE.length),herkunft:{art:'stadt',ortId:k|0,name:String(ort||'')},geburtsort:{ortId:k|0,name:String(ort||'')},g:g}}
// D = {zug:{seed,k,ort,gr}, tot:[nr]}; n Gegner (so viele wie eigene)
function gegner(D,n,ws){var Z=D.zug,F=FA();if(!F||!Z)return[];var L=F.gegnerNr(Z.seed>>>0,Z.k|0,D.tot||[],kl(n|0,1,3))||[];
 return L.map(function(nr){return kaempfer(Z.k,Z.ort,Z.gr,nr,ws)})}
function trupp(kd){if(AZ())return AZ().trupp(kd);return kd.map(function(k){var h=k.her&&k.her.name&&k.her.ortId!=null?k.her:{art:'schule',ortId:0,name:'The Ludus'},b=k.geb&&k.geb.name&&k.geb.ortId!=null?k.geb:{ortId:h.ortId,name:h.name};
 return{id:String(k.g.id),name:k.g.name,art:'human',herkunft:{art:h.art||'stadt',ortId:h.ortId,name:h.name},geburtsort:b,g:k.g}})}
function teams(D,ws){var B=trupp(D.kader);return{blau:B.map(function(k){return{kaempfer:k,reihe:'front'}}),rot:gegner(D,B.length,ws).map(function(k){return{kaempfer:k,reihe:'front'}})}}
// Ergebnis → Befehl fremdErgebnis: nur eigene Einheiten (Team 0), Kader-Nummern der gestorbenen Stadtgladiatoren
function ergebnisBefehl(D,erg){var E=(erg&&erg.einheiten)||[],F=FA(),mx=(F&&F.MAXT)|0||3;
 return{q:D.zug.q,sieger:erg.sieger==null?-1:kl(erg.sieger|0,-1,2),
  einheiten:E.filter(function(u){return u.team===0}).slice(0,mx).map(function(u){return{key:String(u.key),g:u.g||null,tot:!!u.tot,unten:!!u.unten,leben:+u.leben||0,verletzt:!!u.verletzt,schwer:!!u.schwer,verletzungen:Array.isArray(u.verletzungen)?u.verletzungen:[],ursache:typeof u.ursache==='string'?u.ursache.slice(0,120):'',toeter:String(u.toeter||'').slice(0,80),waffe:KAN().tod(erg,u).waffe,taten:u.taten,kopf:u.kopf?1:0}}),
  wk:{kills:KAN().kills({einheiten:E})},      // WS4
  koepfe:E.filter(function(u){return u.team===1&&u.kopf&&u.g}).map(function(u){return Object.assign({key:String(u.key),g:u.g,ursache:String(u.ursache||'').slice(0,120),verletzungen:u.verletzungen||[],taten:u.taten},KAN().tod(erg,u))}),      // MV13a: geköpfte Gegner mit Aussehen und Daten (koepfe.js)
  gtot:E.filter(function(u){return u.team===1&&u.tot&&/^f:\d+$/.test(String(u.key))}).map(function(u){return +String(u.key).slice(2)})}}
function satz(D,B){var Z=D.zug,n=D.kader.length,s=tx(B.sieger===0?'fa.sieg':B.sieger===1?'fa.niederlage':'fa.offen',{ort:Z.ort,gold:preis(Z.gr,n)}),nm={};
 D.kader.forEach(function(k){if(k.g)nm[String(k.g.id)]=k.g.name});var tote=B.einheiten.filter(function(u){return u.tot}).map(function(u){return nm[u.key]||'?'});
 if(tote.length)s+=' '+tx('fa.tote',{namen:tote.join(', ')});if(B.gtot.length)s+=' '+tx('fa.gtot',{n:B.gtot.length});return s}

// ── Kampf eines fälligen Zugs: o = {kern (befehl, glaDaten), anschluss(), json, V, pause, weiter, info(text), sprich(text), ruhm(n), wseed} ──
function kampf(o,q,modus){if(UI.laeuft)return Promise.resolve(null);UI.laeuft=true;var D=null,ws=0;
 return laden(o.json).then(function(){return Promise.all([o.anschluss(),o.kern.glaDaten({fremd:q})])}).then(function(r){var KA=r[0];D=r[1];
  if(!D||!D.zug||!D.kader||!D.kader.length)throw new Error('no data');ws=o.wseed!=null?o.wseed>>>0:0;var T=teams(D,ws);if(!T.rot.length)throw new Error('nobody');
  var A=KA.auftrag(q,D.zug.seed,T,tx('fa.titel.kampf',{ort:D.zug.ort}));
  return modus==='kampf'?KA.fenster(A,{basis:'',v:o.V,pause:o.pause,weiter:o.weiter}):KA.rechne(A,'',o.V)}).then(function(erg){UI.laeuft=false;
  var B=ergebnisBefehl(D,erg);UI.fertig[q]=1;o.kern.befehl('fremdErgebnis',B);if(B.sieger===0&&o.ruhm)o.ruhm(SIEG_RUHM);
  var s=satz(D,B);o.info(s);if(o.sprich)o.sprich(s);return B},
  function(e){UI.laeuft=false;var x=e&&e.message||'';if(x!=='abgebrochen'&&x!=='closed'){if(root.console)console.warn('Away fixture:',e);o.info(tx('fa.fehler',{e:x}))}return null})}
function frageOffen(){var d=root.document;return !d||!!(d.getElementById('fremdFrage')||d.getElementById('turnierFrage')||d.getElementById('angriffFrage')||d.getElementById('arenaFrage'))}
// Frage bei der Ankunft; einmal je Zug, solange sie offen ist, steht die Weltuhr
function melden(G,o){if(!an(G))return;var t=null;(G.fa.zug||[]).forEach(function(x){if(x.zu===1&&!t&&!UI.fertig[x.q])t=x});if(!t||UI.laeuft||frageOffen())return;
 laden(o.json).then(function(){if(UI.laeuft||frageOffen()||UI.fertig[t.q])return;o.pause();var doc=root.document,d=doc.createElement('div'),es=o.esc;d.id='fremdFrage';d.className='arena-frage';
  d.innerHTML='<div class="arena-frage-box"><b>'+es(tx('fa.frage',{ort:t.ort}))+'</b><br><span class="leise">'+es(tx('fa.frage.leise',{n:t.ids.length}))+'</span><br>'+
   '<button class="knopf" data-wahl="kampf">'+es(tx('fa.ansehen'))+'</button> <button class="knopf" data-wahl="ergebnis">'+es(tx('fa.nurerg'))+'</button></div>';
  doc.body.appendChild(d);if(o.sprich)o.sprich(tx('fa.frage',{ort:t.ort}));
  [].forEach.call(d.querySelectorAll('[data-wahl]'),function(b){b.onclick=function(){d.remove();o.weiter();kampf(o,t.q,b.dataset.wahl)}})},function(e){if(root.console)console.warn('Away fixture:',e)})}

// ── Stadtansicht: Zeilen im Kopf, Auswahl, Befehl ──
function zeilen(G,k){var R=[];if(!an(G)||!UI.T)return R;var A=G.fa,r=A.ruf&&A.ruf[k],tick=(G.heute|0)*TAG;
 R.push(r&&(r[0]|0)+(r[1]|0)>0?tx('fa.z.ruf',{s:r[0]|0,n:r[1]|0}):tx('fa.z.ruf0'));
 (A.zug||[]).forEach(function(t){if(t.k!==k)return;R.push(t.zu===0?tx('fa.z.hin',{n:t.ids.length,tage:Math.max(0,Math.ceil((t.an-tick)/TAG))}):t.zu===1?tx('fa.z.da',{n:t.ids.length}):tx('fa.z.heim',{n:t.ids.length}))});
 var l=A.letzt;if(l&&l.k===k&&(l.sieger===0||l.sieger===1))R.push(tx(l.sieger===0?'fa.z.sieg':'fa.z.niederlage'));return R}
// Meldungen des Weltkerns zu fremden Arenen: letzte (fa.meld) und die Liste der Gladiatorenmeldung (m.fa)
function meldungen(G){var A=G&&G.fa,m=A&&A.meld,L=Array.isArray(m)?m.slice():m?[m]:[];((G&&G.meld)||[]).forEach(function(x){if(x&&x.fa&&L.indexOf(x)<0)L.push(x)});return L}
function aufraeumen(G){var jetzt=Date.now(),Z=(G&&G.fa&&G.fa.zug)||[],M=meldungen(G);Object.keys(UI.wartet).forEach(function(q){
 if(jetzt-UI.wartet[q].t>15000||Z.some(function(t){return t.q===q})||M.some(function(m){return m&&m.q===q}))delete UI.wartet[q]})}
// eigene Gladiatoren: frei, verletzt, in der Arena eingeplant, unterwegs (fremde Arena, Angriff, gerade geschickt)
function kader(G){if(!G||!G.per)return[];aufraeumen(G);var T=G.arena&&G.arena.termin,Z=[].concat((G.fa&&G.fa.zug)||[],(G.ang&&G.ang.zug)||[]),W=[],L=[];
 Object.keys(UI.wartet).forEach(function(q){W=W.concat(UI.wartet[q].ids)});
 Object.keys(G.per).map(Number).sort(function(a,b){return a-b}).forEach(function(id){var p=G.per[id],g='';
  if(W.indexOf(id)>=0||Z.some(function(t){return t.ids&&t.ids.indexOf(id)>=0})||p.weg||p.fort)g='fa.g.weg';else if(T&&T.ids&&T.ids.indexOf(id)>=0)g='fa.g.arena';else if(p.ruht)g='fa.g.ruht';
  L.push({id:id,name:p.name,grund:g,hp:p.hp==null?100:p.hp|0})});return L}
function befehlFuer(o,ids,seed,q){if(!o.punkt||!ids.length)return null;
 return{q:q,k:o.k|0,ort:String(o.ort||'').slice(0,80),gr:o.gr|0,x:o.punkt[0]|0,y:o.punkt[1]|0,ids:ids.slice(0,3),seed:seed>>>0}}
function wuerfel(){return(Math.random()*4294967296)>>>0}
function glad(o){return typeof o.glad==='function'?o.glad():o.glad}
var STIL=false;
function stil(){if(STIL||!root.document)return;STIL=true;var s=root.document.createElement('style');
 s.textContent='.fa .fa-wahl{display:flex;flex-wrap:wrap;gap:6px;margin:4px 0}.fa .fa-wahl .knopf{min-width:9em;text-align:left}.fa .fa-wahl .knopf small{display:block}'+
  '.fa .fa-wahl .knopf.an{background:var(--blut,#6a0c06);color:var(--papier,#e2cc9a)}.fa .fa-wahl .knopf.an small{color:var(--papier,#e2cc9a)}.fa ul{margin:4px 0 4px 18px;padding:0}.fa .fa-knoepfe{display:flex;gap:8px;flex-wrap:wrap;margin-top:6px}';
 root.document.head.appendChild(s)}
// Fenster „Away Fixture“ in el. o = {k, ort, gr, punkt [x,y], heim [x,y]|null, glad (Meldung oder Funktion), befehl(w), esc}
function zeigen(el,o){if(!el)return;stil();UI.F={el:el,o:o,sel:[],seed:wuerfel(),meld:''};el.dataset.k=String(o.k);el.hidden=false;
 if(!el._fa){el._fa=1;el.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-fa]');if(!b||!UI.F||UI.F.el!==el)return;klick(b.dataset.fa,b.dataset.v)})}
 malen();if(el.scrollIntoView)try{el.scrollIntoView({block:'nearest'})}catch(x){}}
function zu(el){if(el){el.hidden=true;el.innerHTML=''}if(UI.F&&UI.F.el===el)UI.F=null}
function klick(a,v){var F=UI.F,o=F.o,G=glad(o);
 if(a==='zu')return zu(F.el);
 if(a==='w'){var id=+v,i=F.sel.indexOf(id);if(i>=0)F.sel.splice(i,1);else if(F.sel.length<maxt(G))F.sel.push(id);return malen()}
 if(a==='los'){if(!F.sel.length||!an(G))return;var q='fa'+Date.now().toString(36)+(UI.n++).toString(36),w=befehlFuer(o,F.sel,F.seed,q);if(!w)return;
  o.befehl(w);UI.wartet[q]={ids:w.ids.slice(),t:Date.now()};UI.letztQ=q;F.meld=tx('fa.gesendet',{n:w.ids.length,ort:w.ort});F.sel=[];F.seed=wuerfel();return malen()}}
function meldText(G){var q=UI.letztQ,M=meldungen(G),m=null;if(!q)return '';M.forEach(function(x){if(x&&x.q===q)m=x});if(!m)return '';
 if(m.ok)return tx('fa.m.ok');var s=tx('fa.m.'+m.grund);return s==='fa.m.'+m.grund?tx('fa.m.nein'):s}
function vorschau(o,G,n){if(!n)return[];var tot=(G.fa.tot&&G.fa.tot[o.k])||[];return gegner({zug:{seed:UI.F?UI.F.seed:0,k:o.k,ort:o.ort,gr:o.gr},tot:tot},n,G.wseed>>>0)}
function malen(){var F=UI.F;if(!F)return;var o=F.o,G=glad(o),e=o.esc,el=F.el,h='';if(!an(G)){zu(el);return}
 var gr=kl(o.gr|0,5,7),r=G.fa.ruf&&G.fa.ruf[o.k],K=kader(G),Z=G.fa.zug||[],voll=Z.length>=maxz(G);
 F.sel=F.sel.filter(function(id){return K.some(function(k){return k.id===id&&!k.grund})});
 h+='<h3>'+e(tx('fa.titel'))+'</h3><p><b>'+e(tx('fa.ort',{ort:o.ort,gr:tx('fa.gr.'+gr)}))+'</b></p><p class="leise">'+e(tx('fa.witz'))+'</p>';
 h+='<p>'+e(r&&(r[0]|0)+(r[1]|0)>0?tx('fa.ruf',{s:r[0]|0,n:r[1]|0}):tx('fa.ruf0'))+'</p>';
 var tage=AZ()&&o.heim&&o.punkt?AZ().reise(o.heim,o.punkt).tage:0;h+='<p class="leise">'+e(tage?tx('fa.reise',{tage:tage}):tx('fa.reise0'))+'</p>';
 h+='<p class="leise">'+e(tx('fa.preise',{a:preis(gr,1),b:preis(gr,2),c:preis(gr,3)}))+'</p>';
 if(!K.length)h+='<p>'+e(tx('fa.keiner'))+'</p>';
 else{h+='<p>'+e(tx('fa.wahl',{n:maxt(G)}))+'</p><div class="fa-wahl">';K.forEach(function(k){var s=F.sel.indexOf(k.id)>=0;
   h+='<button type="button" class="knopf klein'+(s?' an':'')+'" data-fa="w" data-v="'+k.id+'" aria-pressed="'+(s?'true':'false')+'"'+(k.grund?' disabled':'')+'>'+e(k.name||'?')+'<small>'+e(k.grund?tx(k.grund):tx('fa.g.frei',{hp:k.hp}))+'</small></button>'});h+='</div>'}
 var n=F.sel.length,V=vorschau(o,G,n);
 if(!n)h+='<p class="leise">'+e(tx('fa.gegner0'))+'</p>';
 else{h+='<p>'+e(tx('fa.gegner'))+'</p><ul>';V.forEach(function(x){h+='<li>'+e(tx('fa.gegner.zeile',{name:x.name,w:x.staerke,st:tx('fa.st.'+(x.staerke<45?0:x.staerke<55?1:2))}))+'</li>'});h+='</ul><p><b>'+e(tx('fa.preis',{n:n,gold:preis(gr,n)}))+'</b></p>'}
 if(voll)h+='<p class="leise">'+e(tx('fa.voll'))+'</p>';
 var m=meldText(G)||F.meld;if(m)h+='<p class="leise" id="faMeld">'+e(m)+'</p>';
 h+='<div class="fa-knoepfe"><button type="button" class="knopf" data-fa="los"'+(n&&!voll&&o.punkt?'':' disabled')+'>'+e(tx('fa.los'))+'</button> <button type="button" class="knopf klein" data-fa="zu">'+e(tx('fa.zu'))+'</button></div>';
 el.innerHTML=h}
// neue Gladiatorenmeldung: offenes Fenster nachziehen (nur wenn es offen ist)
function neu(){if(UI.F&&UI.F.el&&!UI.F.el.hidden)malen()}

var FU={AUS:AUS,SIEG_RUHM:SIEG_RUHM,WERTE:WERTE,WAFFEN:WAFFEN,an:an,istArena:istArena,hatArena:hatArena,preis:preis,kaempfer:kaempfer,gegner:gegner,trupp:trupp,teams:teams,ergebnisBefehl:ergebnisBefehl,satz:satz,
 kampf:kampf,melden:melden,zeilen:zeilen,kader:kader,befehlFuer:befehlFuer,zeigen:zeigen,zu:zu,neu:neu,laden:laden,tx:tx,_ui:UI};
if(typeof module!=='undefined'&&module.exports)module.exports=FU;else root.AT3FREMDARENAUI=FU;
})(typeof self!=='undefined'?self:this);
