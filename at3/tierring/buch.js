// WAS DIE DATEI TUT: The Bite Book (TIERTURNIER_FAHRPLAN.md, Schritt TK14; L4BISSBUCH): das Buch eines Tiers als Seite über dem Spiel, dazu der Titel am Namen und die goldene Plakette am Käfig.
// · auf(id, {bild}) öffnet das Buch zur Kennung des Tierstalls (h:<id>, t:<id>, t:hahn:<id>). Inhalt nur aus kern.tierstall(id): die letzten zwölf Kämpfe (Gegner, Runde, Handtuch, Gesundheit danach),
//   Kurve über 30 Tage (Gesundheit und Gelerntes), Bilanz gegen Rivalen, Titel, am Ende die Champions, die fort sind (eine Zeile je Tier).
// · Echt gegen geschätzt: Gemessenes ist eine durchgezogene Linie. Fehlende Tage zwischen zwei Messungen und die Prognose der Plantage (tierstall.js prognose) sind gestrichelt und tragen ~.
//   Die Zahlen über der Liste zählen nur die Kämpfe, die in der Liste stehen.
// · Tote und verkaufte Tiere stehen ohne Witz da; alle Sätze dafür liegen unter tot.* und fort.* in sprache/bissbuch-en.json.
// · Angeschlossen in ludus/unten/beastrium.js: knopf(tier) gibt Titel und Knopf für die Tierkarte, an(karte) verdrahtet, titel(tier) sagt, ob das Namensbrett golden ist, plakette(g, name, w) malt es.
// · Kosten: nichts je Bild im Spiel. Die Seite baut einmal je Antwort; das Tierbild oben (Streifen aus dem Beastrium) wechselt sechsmal je Sekunde und steht bei „Bewegung reduzieren“ still,
//   dann steht auch die Kurve sofort da. Die Liste wird höchstens alle 5 s und nur bei offener Karte oder Seite nachgefragt. Notausschalter ?tk14=0 und ?tk=0: kein Knopf, keine Plakette.
// Probe ohne Spiel: probe({liste, buch:{id:daten}}) (tools/tk14-buch.cjs). Texte sprache/bissbuch-en.json.
(function(root){
'use strict';
var D=root.document;if(!D||root.L4BISSBUCH)return;
var Q=root.location&&root.location.search||'',AUS=/[?&]tk(14)?=0(?![0-9])/.test(Q),SRC=D.currentScript&&D.currentScript.src||'',V=(SRC.match(/[?&]v=([^&#]+)/)||[])[1]||'',BASIS=SRC.replace(/[^/?#]*([?#].*)?$/,'');
var TX=null,LISTE=null,ZEIT=0,HOLT=false,PROBE=null,OFFEN=null,FOKUS=null,UHR=0,NR=0,TAGE=30,SCHR='"AT3 Text",monospace';
var GOLD=['#f3dc86','#d9b548','#b08a2a','#7c5c16','#4a3408'];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function t(k,w){return String(TX&&TX[k]!=null?TX[k]:k).replace(/\{(\w+)\}/g,function(m,n){return w&&w[n]!=null?w[n]:m})}
function kern(){var S=root.AT3SPIEL,k=S&&S.kern&&S.kern();return k&&k.tierstall?k:null}
function ruhig(){return !!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion: reduce)').matches)}
function stallId(x){if(!x)return '';if(typeof x==='string')return x;return x.stall||(x.quelle==='zwinger'?'h:':'t:')+x.id}

// ── Liste aller Tiere mit Titel (für Karte und Plakette) ──
function setze(d){var alt=JSON.stringify(titelListe());LISTE=d||null;ZEIT=Date.now();if(JSON.stringify(titelListe())!==alt){var B=root.L4BEAST;if(B&&B.schilder)B.schilder();if(B&&B.karteNeu)B.karteNeu()}}
function titelListe(){var R={};((LISTE&&LISTE.tiere)||[]).forEach(function(x){if(x.titel)R[x.id]=x.titel});return R}
function holen(){var k=kern();if(AUS||PROBE||HOLT||!k)return;HOLT=true;ZEIT=Date.now();Promise.resolve(k.tierstall()).then(function(d){HOLT=false;setze(d)},function(){HOLT=false})}
function frisch(){if(Date.now()-ZEIT>5000)holen()}
function titel(x){if(AUS||!TX)return null;return titelListe()[stallId(x)]||null}

// ── Goldene Plakette am Käfig: gleiche Maße wie das Namensbrett (w × 11, Haken 4 darüber), dazu ein kleiner Kranz über der Mitte ──
function px(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function plakette(g,name,w){var m=Math.round(w/2),i;
 px(g,2,-4,1,4,'#3a3a3e');px(g,w-3,-4,1,4,'#3a3a3e');                                    // dieselben Haken wie am Holzbrett
 px(g,0,0,w,11,GOLD[4]);px(g,1,1,w-2,9,GOLD[1]);px(g,1,1,w-2,1,GOLD[0]);px(g,1,9,w-2,1,GOLD[2]);px(g,1,2,1,7,GOLD[0]);px(g,w-2,2,1,7,GOLD[2]);
 for(i=0;i<3;i++)px(g,4+((i*37+w)%Math.max(1,w-12)),3+i*2,2,1,GOLD[2]);                 // Kratzer vom Putzen
 px(g,3,3,1,1,GOLD[3]);px(g,w-4,3,1,1,GOLD[3]);px(g,3,7,1,1,GOLD[3]);px(g,w-4,7,1,1,GOLD[3]);      // vier Nieten
 px(g,m-4,-3,9,3,GOLD[4]);px(g,m-3,-3,7,2,GOLD[1]);px(g,m-3,-4,1,1,GOLD[1]);px(g,m,-4,1,1,GOLD[0]);px(g,m+3,-4,1,1,GOLD[1]);px(g,m-2,-3,5,1,GOLD[0]);      // Kranz
 g.font='8px '+SCHR;g.textAlign='center';g.textBaseline='middle';g.fillStyle='#2a1a04';g.fillText(name,w/2,6,w-10)}

// ── Tierkarte im Beastrium: Titel unter dem Namen und der eine Knopf ──
function knopf(x){if(AUS||!TX||!x||!(kern()||PROBE))return '';frisch();stil();var id=stallId(x),ti=titel(x);
 return '<div class="tk14k">'+(ti?'<span class="tk14ti" title="'+esc(t('titel.von'))+'">'+esc(ti)+'</span>':'')+'<button type="button" class="knopf klein" data-tk14="'+esc(id)+'">'+esc(t('knopf'))+'</button></div>'}
function an(karte,x){if(AUS||!karte)return;[].forEach.call(karte.querySelectorAll('[data-tk14]'),function(b){b.onclick=function(){auf(b.getAttribute('data-tk14'),{bild:x&&x.streifen||null})}})}

// ── Die Seite ──
function artName(s){return t('art.'+s)==='art.'+s?s:t('art.'+s)}
function gegner(d,g){var w=d.wer&&d.wer[g];return g==='men'?t('gegner.men'):w?w.name:g||t('gegner.leer')}
function balken(k,p){p=Math.max(0,Math.min(100,Math.round(p)));return '<div class="tk14b"><span>'+esc(t(k))+'</span><span class="tk14r" role="meter" aria-label="'+esc(t(k))+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+p+'"><i class="tk14-'+k+'" style="width:'+p+'%"></i></span><b>'+p+'%</b></div>'}
// Kurve: x = Tage heute−29 … heute (+ Plantage), y = 0 … 100. Stücke: [[x,y],[x,y],fest?]
function kurve(d){var K=d.buch.kurve||[],T=d.tier,heute=d.tag,vor=T&&T.da?d.vor||[]:[],W=328,H=136,L=26,R=8,O=12,U=22,von=Math.max(0,heute-(TAGE-1)),bis=heute+(vor.length?vor[vor.length-1][0]-heute:0),iw=W-L-R,ih=H-O-U;
 if(T&&T.tot!=null)bis=heute;
 var X=function(tag){return L+(bis===von?iw:(tag-von)/(bis-von)*iw)},Y=function(v){return O+ih-Math.max(0,Math.min(100,v))/100*ih},f=function(n){return Math.round(n*10)/10};
 var P=K.filter(function(p){return p[0]>=von&&p[0]<=heute}),s='',ende=T&&T.tot!=null?T.tot:null,i;
 if(T&&T.da&&(!P.length||P[P.length-1][0]<heute))P=P.concat([[heute,T.hp,T.gelernt]]);                    // der heutige Stand ist echt (Tierstall), auch ohne Eintrag in der Kurve
 function linie(nr,kl){var fest='',lose='',pkt='';for(i=0;i<P.length;i++){var a=P[i],b=P[i+1];pkt+='<rect class="'+kl+'" x="'+f(X(a[0])-1.5)+'" y="'+f(Y(a[nr])-1.5)+'" width="3" height="3"/>';if(!b)break;
   var st='M'+f(X(a[0]))+' '+f(Y(a[nr]))+'L'+f(X(b[0]))+' '+f(Y(b[nr]));if(b[0]-a[0]>1)lose+=st;else fest+=st}
  return (fest?'<path class="'+kl+' fest" d="'+fest+'"/>':'')+(lose?'<path class="'+kl+' lose" d="'+lose+'"/>':'')+pkt}
 s+='<svg class="tk14svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(t('kurve.aria',{n:P.length}))+'">';
 [0,50,100].forEach(function(v){s+='<line class="gitter" x1="'+L+'" x2="'+(W-R)+'" y1="'+f(Y(v))+'" y2="'+f(Y(v))+'"/><text class="achse" x="'+(L-4)+'" y="'+f(Y(v)+4)+'" text-anchor="end">'+v+'</text>'});
 s+='<text class="achse" x="'+L+'" y="'+(H-4)+'">'+esc(t('tag',{tag:von}))+'</text>';
 if(ende==null){s+='<line class="heute" x1="'+f(X(heute))+'" x2="'+f(X(heute))+'" y1="'+O+'" y2="'+(O+ih)+'"/><text class="achse" x="'+f(Math.min(X(heute),W-R))+'" y="'+(H-4)+'" text-anchor="'+(vor.length?'middle':'end')+'">'+esc(t('heute'))+'</text>'}
 else if(ende>=von){s+='<line class="schluss" x1="'+f(X(ende))+'" x2="'+f(X(ende))+'" y1="'+O+'" y2="'+(O+ih)+'"/><text class="achse" x="'+f(Math.min(X(ende),W-R))+'" y="'+(H-4)+'" text-anchor="end">'+esc(t('tag',{tag:ende}))+'</text>'}
 (d.buch.kaempfe||[]).forEach(function(k){if(k.tag<von||k.tag>heute)return;var x=f(X(k.tag)),y=O+ih;s+=k.sieg===1?'<rect class="kampf sieg" x="'+(x-2)+'" y="'+(y+2)+'" width="4" height="4"/>':'<rect class="kampf" x="'+(x-1.5)+'" y="'+(y+2.5)+'" width="3" height="3"/>'});
 s+='<g class="tk14zug">'+linie(2,'gelernt')+linie(1,'gesund')+'</g>';
 if(vor.length&&P.length){var a=P[P.length-1],weg='M'+f(X(a[0]))+' '+f(Y(a[1]));vor.forEach(function(p){weg+='L'+f(X(p[0]))+' '+f(Y(p[1]))});var z=vor[vor.length-1];
  s+='<path class="gesund lose" d="'+weg+'"/><text class="schaetz" x="'+f(Math.min(X(z[0]),W-R))+'" y="'+f(Y(z[1])<O+18?Y(z[1])+15:Y(z[1])-5)+'" text-anchor="end">~'+z[1]+'%</text>'}
 s+='</svg>';
 var lose=/class="[a-z]+ lose"/.test(s),leg='<p class="tk14leg"><span><i class="l-gesund"></i>'+esc(t('gesund'))+'</span><span><i class="l-gelernt"></i>'+esc(t('gelernt'))+'</span><span><i class="l-kampf"></i>'+esc(t('legende.kampf'))+'</span>'+(lose?'<span class="tk14ca"><i class="l-lose"></i>'+esc(t(vor.length?'legende.lose.vor':'legende.lose'))+'</span>':'')+'</p>';
 var satz=!P.length?t(T&&T.tot!=null?'tot.kurve.leer':'kurve.leer'):P.length===1?t(T&&T.da?'kurve.eins':'kurve.eins.fort',{tag:P[0][0]}):t('kurve.seit',{tag:P[0][0],n:P.length});
 return '<h3>'+esc(t('kurve.titel'))+'</h3>'+(P.length?s+leg:'')+'<p class="leise">'+esc(satz)+'</p>'}
function kaempfe(d){var L=(d.buch.kaempfe||[]).slice().reverse(),T=d.tier,tot=T&&T.tot!=null,s=0,n=0,u=0,h='<h3>'+esc(L.length===1?t('kaempfe.titel.1'):L.length?t('kaempfe.titel',{n:L.length}):t('kaempfe.titel.0'))+'</h3>';
 if(!L.length)return h+'<p class="leise">'+esc(t(tot?'tot.kaempfe.0':T&&!T.da?'fort.kaempfe.0':'kaempfe.0'))+'</p>';
 L.forEach(function(k){if(k.sieg===1)s++;else if(k.sieg===0)n++;else u++});
 h+='<p class="tk14bil">'+esc(t('bilanz',{s:s,n:n}))+(u?esc(t('bilanz.u',{u:u})):'')+'</p><ol class="tk14l">';
 L.forEach(function(k,i){var gest=tot&&i===0&&k.hp===0&&k.tag===T.tot,e=gest?'tot':k.sieg===1?'1':k.sieg===0?'0':'u';
  h+='<li><b class="tk14e e'+e+'">'+esc(t('erg.'+e))+'</b><span class="tk14g">'+esc(gegner(d,k.gegner))+'</span><span class="tk14z">'+esc(t('zeile',{tag:k.tag,runde:k.runde||1,tuch:k.tuch?t('tuch',{p:k.tuch}):t('tuch.0')}))+'</span>'+
   '<span class="tk14h"><span>'+esc(t('danach'))+'</span><span class="tk14r" role="meter" aria-label="'+esc(t('danach'))+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+k.hp+'"><i class="tk14-gesund" style="width:'+k.hp+'%"></i></span><b>'+k.hp+'%</b></span></li>'});
 return h+'</ol>'}
function rivalen(d){var R=d.buch.rivalen||{},L=Object.keys(R).sort(function(a,b){return R[b][0]+R[b][1]-R[a][0]-R[a][1]||(a<b?-1:1)}),T=d.tier,h='<h3>'+esc(t('rivalen.titel'))+'</h3>';
 if(!L.length)return h+'<p class="leise">'+esc(t(T&&!T.da?'fort.rivalen.0':'rivalen.0'))+'</p>';
 return h+'<ul class="tk14rv">'+L.map(function(g){var w=d.wer&&d.wer[g];return '<li><span>'+esc(gegner(d,g))+(w&&w.besitzer?'<small>'+esc(w.besitzer)+'</small>':'')+'</span><b>'+esc(t('rivale',{s:R[g][0],n:R[g][1]}))+'</b></li>'}).join('')+'</ul>'}
function ehre(d,id){var L=(d.ehre||[]).filter(function(r){return r.id!==id});if(!L.length)return '';
 return '<h3>'+esc(t('ehre.titel'))+'</h3><ul class="tk14eh">'+L.map(function(r){var z=esc(t('ehre.'+(r.wie==='x'?'x':'s'),{tag:r.tag}));return '<li>'+(r.buch?'<button type="button" data-tk14="'+esc(r.id)+'">':'<span>')+'<b>'+esc(r.name)+'</b> <span class="tk14ti">'+esc(r.titel)+'</span><i>'+z+'</i>'+(r.buch?'</button>':'</span>')+'</li>'}).join('')+'</ul>'}
function seite(d,id){var T=d&&d.tier,h='<header class="tk14kopf"><div class="tk14tit"><small>'+esc(t('buch'))+'</small>';
 if(!T){return h+'<h2>'+esc(t('fehlt.titel'))+'</h2></div><button type="button" class="tk14zu" aria-label="'+esc(t('zu'))+'">×</button></header><div class="tk14in"><p>'+esc(t('fehlt'))+'</p>'+ehre(d||{},id)+'</div>'}
 var tot=T.tot!=null,fort=!T.da&&!tot,B=d.buch,leer=!B.kaempfe.length&&!B.kurve.length;
 h+='<h2>'+esc(T.name||t('ohneName'))+'</h2>'+(T.titel?'<p class="tk14ti gross">'+esc(T.titel)+'</p>':'')+
  '<p class="leise">'+esc(T.da?t('kopf',{art:artName(T.sorte),kg:T.kg>=10?Math.round(T.kg):Math.round(T.kg*10)/10,stufe:(+T.stufe||0).toFixed(1)}):artName(T.sorte))+'</p></div>'+
  (T.da?'<canvas class="tk14bild" width="96" height="72" aria-hidden="true"></canvas>':'')+'<button type="button" class="tk14zu" aria-label="'+esc(t('zu'))+'">×</button></header><div class="tk14in">';
 if(tot){var k=B.kaempfe[B.kaempfe.length-1],im=k&&k.tag===T.tot&&k.hp===0;h+='<p class="tk14still">'+esc(im?t('tot.ring',{tag:T.tot,runde:k.runde||1,gegner:gegner(d,k.gegner)}):t('tot.zeile',{tag:T.tot}))+'</p><p class="leise">'+esc(t(T.titel?'tot.buch.titel':'tot.buch'))+'</p>'}
 else if(fort){h+='<p class="tk14still">'+esc(t('fort.zeile',{tag:T.fort}))+'</p><p class="leise">'+esc(t('fort.buch'))+'</p>'}
 else{h+=balken('gesund',T.hp)+balken('gelernt',T.stufe>=6?100:T.gelernt);if(leer)h+='<p class="tk14neu">'+esc(t('neu'))+'</p>'}
 if(!fort||B.kaempfe.length||B.kurve.length)h+=kurve(d)+kaempfe(d)+rivalen(d);
 return h+ehre(d,id)+'<p class="tk14fuss leise">'+esc(t('fuss'))+'</p></div>'}

// Tierbild oben: Streifen aus dem Beastrium (0–5 gehen, 6 stehen, 7 liegen), sechs Bilder je Sekunde, bei „Bewegung reduzieren“ steht es
function malen(){var o=OFFEN,c=o&&o.el.querySelector('.tk14bild'),S=o&&o.bild;if(!c)return;var g=c.getContext('2d'),w=c.width,h=c.height,i;g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);
 px(g,0,h-10,w,10,'#6a5c38');for(i=0;i<w;i+=7)px(g,i,h-10+(i*5)%6,4,1,i%2?'#8a7848':'#564a2c');px(g,0,h-11,w,1,'#3a3020');                  // Stroh wie im Käfig
 if(S&&S.bild){var n=o.takt||0,ph=n%40,b=ruhig()?6:ph<14?6:ph<26?ph%6:ph<36?7:6,kl=Math.min((w-6)/S.cw,(h-8)/S.ch,1.4);try{g.drawImage(S.bild,b*S.cw,0,S.cw,S.ch,Math.round((w-S.cw*kl)/2),Math.round(h-5-S.ch*kl),Math.round(S.cw*kl),Math.round(S.ch*kl))}catch(e){}}
 for(i=4;i<w;i+=11){px(g,i,0,2,h,'#2c2c30');px(g,i,0,1,h,'#4a4a50')}px(g,0,0,w,3,'#2c2c30');px(g,0,h-3,w,3,'#2c2c30')}                       // Gitter davor: das Tier steht dahinter
function takt(){if(!OFFEN)return;OFFEN.takt=(OFFEN.takt||0)+1;if(D.hidden||ruhig())return;malen()}
function bauen(d,id){var o=OFFEN;if(!o||o.id!==id)return;o.daten=d;var in0=o.el.querySelector('.tk14in'),oben=in0?in0.scrollTop:0;o.el.querySelector('.tk14blatt').innerHTML=seite(d,id);
 if(o.neu){o.neu=0;oben=0}else o.el.classList.add('still');var in1=o.el.querySelector('.tk14in');if(in1)in1.scrollTop=oben;
 o.el.querySelector('.tk14zu').onclick=zu;[].forEach.call(o.el.querySelectorAll('[data-tk14]'),function(b){b.onclick=function(){auf(b.getAttribute('data-tk14'))}});malen();
 var z=o.el.querySelector('.tk14zu');if(!o.el.contains(D.activeElement))z.focus({preventScroll:true})}
function frage(id){var nr=++NR,o=OFFEN;if(PROBE){bauen(PROBE.buch&&PROBE.buch[id]||{tier:null},id);return}
 var k=kern();if(!k){bauen(null,id);return}Promise.resolve(k.tierstall(id)).then(function(d){if(OFFEN===o&&nr===NR)bauen(d,id)},function(){if(OFFEN===o&&nr===NR)bauen(null,id)})}
function taste(e){if(e.key==='Escape'&&OFFEN){e.preventDefault();e.stopPropagation();zu()}}
function auf(id,o){if(AUS||!TX||!id)return false;stil();id=stallId(id);
 if(!OFFEN){var el=D.createElement('div');el.id='tk14';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',t('buch'));
  el.innerHTML='<div class="tk14blatt"><header class="tk14kopf"><div class="tk14tit"><small>'+esc(t('buch'))+'</small><h2>'+esc(t('laedt'))+'</h2></div><button type="button" class="tk14zu" aria-label="'+esc(t('zu'))+'">×</button></header><div class="tk14in"></div></div>';
  FOKUS=D.activeElement;D.body.appendChild(el);OFFEN={el:el};el.querySelector('.tk14zu').onclick=zu;el.addEventListener('click',function(e){if(e.target===el)zu()});root.addEventListener('keydown',taste,true);UHR=root.setInterval(takt,166)}
 OFFEN.id=id;OFFEN.bild=o&&o.bild||null;OFFEN.neu=1;OFFEN.el.classList.remove('still');frage(id);return true}
function zu(){if(!OFFEN)return;root.clearInterval(UHR);root.removeEventListener('keydown',taste,true);OFFEN.el.remove();OFFEN=null;NR++;if(FOKUS&&FOKUS.focus&&D.contains(FOKUS))try{FOKUS.focus({preventScroll:true})}catch(e){}FOKUS=null}
function stil(){if(D.getElementById('tk14Css'))return;var c=D.createElement('style');c.id='tk14Css';c.textContent=
 '#ludus4 .tk14k{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0}#ludus4 .tk14k .knopf{min-height:44px}'+
 '.tk14ti{display:inline-block;padding:1px 7px 2px;background:#d9b548;color:#2a1a04;box-shadow:inset 0 0 0 2px #7c5c16,inset 0 3px 0 0 #f3dc86;overflow-wrap:anywhere}.tk14ti.gross{display:table;margin:4px 0 2px;font-size:22px;line-height:1;padding:3px 9px 4px}'+
 '#tk14{position:fixed;inset:0;z-index:56;background:rgba(14,12,11,.82);display:flex;justify-content:center;color:var(--tinte,#2a1608);font-family:var(--schrift);font-size:20px;line-height:1.1}#tk14 button{font-family:inherit;font-size:inherit;touch-action:manipulation;cursor:pointer;color:inherit}#tk14 p{margin:0}'+
 '#tk14 .tk14blatt{display:flex;flex-direction:column;width:100%;max-width:520px;height:100%;box-sizing:border-box;background:var(--papier,#e2cc9a);border:3px solid var(--rand,#3a1a08);box-shadow:inset 0 0 0 3px var(--papier2,#d4ba82);padding:max(8px,env(safe-area-inset-top)) 10px max(6px,env(safe-area-inset-bottom))}'+
 '#tk14 .tk14kopf{display:flex;align-items:flex-start;gap:8px;flex:none;padding-bottom:6px;border-bottom:3px solid var(--rand,#3a1a08)}#tk14 .tk14tit{flex:1;min-width:0}#tk14 .tk14tit small{display:block;font-size:17px;color:var(--tinte2,#5a3a22);text-transform:uppercase;letter-spacing:1px}'+
 '#tk14 h2{margin:0;font-weight:normal;font-size:34px;line-height:.95;color:var(--blut,#6a0c06);overflow-wrap:anywhere}#tk14 h3{margin:12px 0 4px;font-weight:normal;font-size:22px;color:var(--blut,#6a0c06);border-bottom:1px dotted var(--rand,#3a1a08)}'+
 '#tk14 .leise{color:var(--tinte2,#5a3a22);font-size:18px}#tk14 .tk14bild{flex:none;width:96px;height:72px;image-rendering:pixelated;box-shadow:0 0 0 2px var(--rand,#3a1a08);background:#2a2420}#tk14 .tk14zu{flex:none;width:44px;height:44px;margin:-4px -6px 0 -4px;font-size:34px;line-height:1;background:none;border:0}'+
 '#tk14 .tk14in{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:8px 0 4px}'+
 '#tk14 .tk14b{display:grid;grid-template-columns:72px 1fr 48px;gap:8px;align-items:center;margin:4px 0}#tk14 .tk14b b,#tk14 .tk14h b{font-weight:normal;text-align:right}#tk14 .tk14r{display:block;height:12px;background:var(--papier2,#d4ba82);box-shadow:inset 0 0 0 2px var(--rand,#3a1a08);padding:2px;box-sizing:border-box}#tk14 .tk14r i{display:block;height:100%}'+
 '#tk14 .tk14-gesund{background:var(--blut,#6a0c06)}#tk14 .tk14-gelernt{background:var(--gut,#3c5a1e)}#tk14 .tk14neu{margin-top:6px}#tk14 .tk14still{font-size:22px;margin-top:2px}'+
 '#tk14 .tk14svg{display:block;width:100%;max-width:480px;height:auto;margin-top:4px;background:var(--papier2,#d4ba82);box-shadow:inset 0 0 0 2px var(--rand,#3a1a08);shape-rendering:crispEdges}#tk14 .tk14svg text{font-size:13px;fill:var(--tinte2,#5a3a22)}#tk14 .tk14svg .schaetz{fill:var(--blut,#6a0c06);font-size:14px}'+
 '#tk14 .gitter{stroke:var(--rand,#3a1a08);stroke-opacity:.25;stroke-width:1}#tk14 .heute{stroke:var(--tinte2,#5a3a22);stroke-width:1}#tk14 .schluss{stroke:var(--tinte,#2a1608);stroke-width:2}'+
 '#tk14 path{fill:none}#tk14 path.gesund{stroke:var(--blut,#6a0c06);stroke-width:3}#tk14 path.gelernt{stroke:var(--gut,#3c5a1e);stroke-width:2}#tk14 path.lose{stroke-dasharray:4 4;stroke-width:2}#tk14 rect.gesund{fill:var(--blut,#6a0c06)}#tk14 rect.gelernt{fill:var(--gut,#3c5a1e)}'+
 '#tk14 .kampf{fill:var(--papier,#e2cc9a);stroke:var(--tinte,#2a1608);stroke-width:1}#tk14 .kampf.sieg{fill:var(--tinte,#2a1608)}'+
 '#tk14 .tk14zug{animation:tk14zug .7s steps(14) both}#tk14.still .tk14zug{animation:none}@keyframes tk14zug{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}@media (prefers-reduced-motion:reduce){#tk14 .tk14zug{animation:none}}'+
 '#tk14 .tk14leg{display:flex;flex-wrap:wrap;gap:2px 12px;margin-top:4px;font-size:17px;color:var(--tinte2,#5a3a22)}#tk14 .tk14leg span{white-space:nowrap}#tk14 .tk14leg .tk14ca{white-space:normal}#tk14 .tk14leg i{display:inline-block;vertical-align:middle;margin-right:4px;width:16px;height:0;border-top:3px solid var(--blut,#6a0c06)}#tk14 .tk14leg .l-gelernt{border-top:2px solid var(--gut,#3c5a1e)}#tk14 .tk14leg .l-lose{border-top:2px dashed var(--tinte,#2a1608)}#tk14 .tk14leg .l-kampf{width:5px;height:5px;border:1px solid var(--tinte,#2a1608);background:var(--tinte,#2a1608)}'+
 '#tk14 .tk14bil{font-size:22px}#tk14 .tk14l,#tk14 .tk14rv,#tk14 .tk14eh{list-style:none;margin:4px 0 0;padding:0}#tk14 .tk14l li{display:grid;grid-template-columns:auto 1fr;gap:1px 8px;align-items:baseline;padding:6px 0;border-bottom:1px dotted var(--rand,#3a1a08)}'+
 '#tk14 .tk14e{font-weight:normal;min-width:44px;text-align:center;padding:1px 5px;box-shadow:inset 0 0 0 2px var(--rand,#3a1a08)}#tk14 .tk14e.e1{background:var(--gut,#3c5a1e);color:#f6ecd0}#tk14 .tk14e.e0{background:var(--papier2,#d4ba82)}#tk14 .tk14e.eu{background:var(--papier,#e2cc9a)}#tk14 .tk14e.etot{background:var(--tinte,#2a1608);color:#f6ecd0}'+
 '#tk14 .tk14g{min-width:0;overflow-wrap:anywhere}#tk14 .tk14z{grid-column:1/-1;color:var(--tinte2,#5a3a22);font-size:18px}#tk14 .tk14h{grid-column:1/-1;display:grid;grid-template-columns:auto 1fr 44px;gap:8px;align-items:center;font-size:18px;color:var(--tinte2,#5a3a22)}'+
 '#tk14 .tk14rv li{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:4px 0;border-bottom:1px dotted var(--rand,#3a1a08)}#tk14 .tk14rv span{min-width:0;overflow-wrap:anywhere}#tk14 .tk14rv small{display:block;font-size:17px;color:var(--tinte2,#5a3a22)}#tk14 .tk14rv b{font-weight:normal;flex:none}'+
 '#tk14 .tk14eh li{padding:4px 0;border-bottom:1px dotted var(--rand,#3a1a08)}#tk14 .tk14eh b{font-weight:normal}#tk14 .tk14eh i{display:block;font-style:normal;font-size:18px;color:var(--tinte2,#5a3a22);margin-top:2px}#tk14 .tk14eh button{display:block;width:100%;min-height:44px;text-align:left;background:none;border:0;padding:0}'+
 '#tk14 .tk14fuss{margin-top:12px}';D.head.appendChild(c)}
root.addEventListener('at3:tierstall',function(e){if(AUS||!TX||PROBE)return;if(e.detail)setze(e.detail);if(OFFEN)frage(OFFEN.id)});
root.L4BISSBUCH={AUS:AUS,auf:auf,zu:zu,knopf:knopf,an:an,titel:titel,plakette:plakette,holen:holen,offen:function(){return OFFEN?OFFEN.id:null},
 probe:function(p){PROBE=p||null;LISTE=null;if(p&&p.liste)setze(p.liste);else setze(null);return PROBE},
 bereit:AUS?Promise.resolve():root.fetch(BASIS+'../sprache/bissbuch-en.json'+(V?'?v='+V:'')).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(j){TX=j;holen();var B=root.L4BEAST;if(B&&B.karteNeu)B.karteNeu()}).catch(function(e){if(root.console)console.warn('TK14 texts:',e)})};
})(typeof self!=='undefined'?self:this);
