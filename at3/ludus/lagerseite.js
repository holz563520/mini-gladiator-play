// WAS DIE DATEI TUT: Die Seiten der Lagerhalle „The Stockpile“ (LAGERHALLE_FAHRPLAN.md, Schritt LH7): self.L4LAGERSEITE. gewoelbe(id) = Liste eines Gewölbes, ware(id) = eine Ware; false = nichts zu zeigen, die Halle antwortet selbst.
// · Geladen von ludus/unten/lagerhalle.js (Stelle Seiten), sobald das Warehouse angetippt wird. Aussehen aus lagerhalle/seiten.css (LH2). Oben bleibt die echte Halle: ihr Feld (.l4u-feld) zieht in die Bühne der Seite um und beim Schließen zurück.
// · Zahlen nur aus kern.lagerhalle (LH1: liste, ware, preise), Verkaufsorte aus AT3LAGERPREIS.orte (LH6, eine Frage je geöffneter Ware; ändert sich die Menge, rechnet erloes() ohne neue Frage). Der Preisverlauf gilt für die Warengruppe
//   und steht in Prozent des üblichen Preises; unter drei Tagen heißt es „Too early to tell“. Geschätztes trägt ein ~, der eigene Stand nicht (fester Wert).
// · Verkaufen und Laden: L4STOCK (LH8); fehlt es, öffnen die Knöpfe den Marktstand (L4STAENDE.ansicht) und den Karrenplatz (L4KARREN.oeffne, Ziel schon gewählt).
// · Zurück (Knopf, Escape, Zurücktaste des Handys): Ware → Liste → Halle → Spielfeld. Ein Eintrag im Verlauf, solange die Halle offen ist.
// · Leistung: nichts je Bild außer der kleinen Marke an der Ware; Warenbilder der Liste in Häppchen. Texte sprache/lagerseite-en.json. Notausschalter ?lh=0, ?lh7=0. Werkzeug tools/lh7-bilder.cjs, Test tests/at3-lh7.cjs.
(function(root){
'use strict';
var D=root.document;if(!D||/[?&](lh|lh1|lh4|lh7)=0(?![0-9])/.test(root.location&&root.location.search||''))return;
var SKRIPT=D.currentScript&&D.currentScript.src||'',BASIS=SKRIPT.replace(/[^/?#]*([?#].*)?$/,'')+'../',V=(SKRIPT.match(/[?&]v=([^&#]+)/)||[])[1]||'',VQ=V?'?v='+V:'';
// Tage zählen im Spielstand ab 0, der Spieler liest überall Tag + 1 (wie im Tagesbericht)
var TAG=12000,MIND=3,TAGE=30,FARBEN={r:['#8e4a2a','#b0683c'],k:['#6d7a2a','#93a044'],n:['#4f7082','#7496a8'],w:['#a8842c','#c8a850']},GRAU='#8a7f6a',RUHIG=!!(root.matchMedia&&root.matchMedia('(prefers-reduced-motion:reduce)').matches);
var TX=null,X=null,PROBE=null,ZAEHL={},M={auf:0,orte:0,fragen:0,ms:0};
var ESC=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
function zahl(n){return Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g,',')}
function t(k,w){var a=k.split('.'),s=TX;for(var i=0;i<a.length&&s!=null;i++)s=s[a[i]];return fuell(s==null?'':s,w)}
function fuell(s,w){for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function reihum(L,k){if(!L||!L.length)return '';ZAEHL[k]=((ZAEHL[k]==null?-1:ZAEHL[k])+1)%L.length;return L[ZAEHL[k]]}
function H(){return root.L4LAGERHALLE}
function kern(){if(PROBE&&PROBE.kern)return PROBE.kern;var S=root.AT3SPIEL;return S&&S.kern?S.kern():null}
function preisKern(){return PROBE&&PROBE.preis!==undefined?PROBE.preis:root.AT3LAGERPREIS}
function heute(){if(PROBE&&PROBE.tag!=null)return PROBE.tag;var k=kern(),z=k&&k.zustand;return z?Math.floor((z.tick|0)/TAG):-1}
function leise(p){return Promise.resolve(p).then(function(a){return a==null?null:a},function(){return null})}
function frage(o){var k=kern();M.fragen++;return k&&k.lagerhalle?leise(k.lagerhalle(o)):Promise.resolve(null)}
function ziele(){var k=kern();return k&&k.fuhrZiele?leise(k.fuhrZiele()):Promise.resolve(null)}

// ══════ Rahmen: Kopf, Bühne mit dem echten Feld, Rolle, Fuß ══════
var STIL='.l4u>.lh{z-index:3}.lh-buehne>.l4u-feld{position:absolute!important;inset:0}.lh .lh-rolle{touch-action:pan-y}'+
 '.lh .lh-kopf .lh-k{flex:none}.lh button.lh-ware{color:var(--tinte);box-shadow:none}.lh .lh-fuss .lh-k{white-space:nowrap}'+
 '.lh-paar{display:flex;gap:12px;align-items:center}.lh-paar canvas{flex:none;width:104px;height:88px;image-rendering:pixelated;background:#573a24;border:3px solid #412614}'+
 '.lh .lh-strich{margin-top:8px;padding-top:6px}.lh .lh-kurve{height:78px;margin-top:4px}.lh .lh-ort{min-height:34px}.lh .lh-balken{height:20px;margin:5px 0 4px}.lh-achse{margin-top:3px;white-space:nowrap}.lh-mitte{color:var(--tinte)}.lh-frueh{padding:9px 10px 8px;margin-top:6px;background:#e4d2a2;border:2px dashed #8a6a44}'+
 '.lh .lh-nachbar{display:flex;justify-content:space-between;gap:8px;margin-top:10px;border-top:2px dotted #b59a68;padding-top:4px}.lh .lh-nachbar button{background:none;border:0;min-height:44px;padding:0 4px;color:var(--blass)}'+
 '.lh-orte{min-height:166px}.lh-spruch{margin-top:10px;color:var(--blass)}.lh-ort span{white-space:nowrap}'+
 '@media not all and (orientation:landscape) and (max-height:520px){.lh[data-seite=ware] .lh-buehne{height:min(118px,18%)}}'+
 '@media(min-width:900px) and (min-height:521px){.lh[data-seite]{display:grid;grid-template:56px 1fr auto/1fr 440px}.lh[data-seite] .lh-kopf{grid-area:1/1/2/3}.lh[data-seite] .lh-buehne{grid-area:2/1/4/2;height:auto;border-bottom:0}.lh[data-seite] .lh-rolle{grid-area:2/2}.lh[data-seite] .lh-fuss{grid-area:3/2}}';
function stil(){if(D.getElementById('lh7Stil'))return;var l=D.createElement('link');l.rel='stylesheet';l.href=BASIS+'lagerhalle/seiten.css'+VQ;l.id='lh7Css';D.head.appendChild(l);var s=D.createElement('style');s.id='lh7Stil';s.textContent=STIL;D.head.appendChild(s)}
function instanz(){var U=root.L4U;return U&&U.offen()==='lagerhalle'?U.instanz():null}
function rahmen(){if(X)return true;var K=instanz(),feld=K&&K._cv()&&K._cv().closest('.l4u-feld'),ui=feld&&feld.parentNode;if(!ui)return false;stil();
 var el=D.createElement('div');el.className='lh';el.setAttribute('role','region');
 el.innerHTML='<header class="lh-kopf"><button class="lh-k" data-lh="zurueck">'+ESC(t('zurueck'))+'</button><h1></h1><button class="lh-k schmal" data-lh="zu" aria-label="'+ESC(t('zu'))+'">×</button></header><div class="lh-buehne"></div><div class="lh-rolle"></div><footer class="lh-fuss"></footer>';
 X={K:K,ui:ui,el:el,feld:feld,neben:feld.nextSibling,pfad:[],nr:0,h1:el.querySelector('h1'),rolle:el.querySelector('.lh-rolle'),fuss:el.querySelector('.lh-fuss'),marke:null,orte:null,rolls:{},redeAb:0};
 ui.appendChild(el);el.querySelector('.lh-buehne').appendChild(feld);el.addEventListener('pointerdown',function(e){X&&(X.druck=e.target.closest('button'))},true);el.addEventListener('click',klick);wischen(X.rolle);M.auf++;return true}
function weg(){if(!X)return;var A=X;X=null;A.nr=-1;if(A.marke)A.K.entferne(A.marke.id);if(A.ui.isConnected&&instanz()===A.K)A.ui.insertBefore(A.feld,A.neben&&A.neben.parentNode===A.ui?A.neben:null);if(A.el.parentNode)A.el.parentNode.removeChild(A.el);clearTimeout(redeUhr)}
function schliessen(){if(!X)return;var g=oben().gew,x=X.K.kamera().x;weg();nachher(function(){if(instanz())H().gew(g,x)})}
// Das Feld bekommt seine neue Größe erst nach dem Umbruch: zwei Bilder warten
function nachher(f){root.requestAnimationFrame(function(){root.requestAnimationFrame(f)})}
function oben(){return X&&X.pfad[X.pfad.length-1]}
function gewVon(id){var u=H().stand(),g;if(u)for(g in u.gew)for(var i=0,P=u.gew[g].plaetze;i<P.length;i++)if(P[i][0]===id)return{gew:g,i:i,m:P[i][1]};return null}

// ══════ Wege ══════
function gewoelbe(id){if(!TX||!t('gewoelbe.'+id)||!instanz())return false;var o=oben();if(o&&o.art==='liste'&&o.gew===id)return false;if(!rahmen())return false;X.pfad=[{art:'liste',gew:id}];zeige();return true}
function ware(id){if(!TX||!instanz())return false;var q=gewVon(id),o=oben();if(!q||!q.m||!t('gewoelbe.'+q.gew))return false;if(!rahmen())return false;var n={art:'ware',id:id,gew:q.gew,i:q.i};
 if(o&&o.art==='ware'){if(o.id===id)return true;X.pfad.pop();o=oben()}if(o&&o.gew!==n.gew)X.pfad=[{art:'liste',gew:n.gew}];X.pfad.push(n);zeige();return true}
function zurueck(){if(!X)return false;if(X.pfad.length>1){X.pfad.pop();zeige()}else schliessen();return true}
function nachbar(d){var o=oben(),L=Object.keys(TX.gewoelbe),i=L.indexOf(o.gew);return L[(i+d+L.length)%L.length]}
function zeige(){var o=oben(),t0=root.performance.now();if(X.seite)X.rolls[X.seite]=X.rolle.scrollTop;X.seite=o.art+':'+(o.id||o.gew);X.nr++;X.orte=null;X.letzt='';X.el.dataset.seite=o.art;X.h1.textContent=o.art==='liste'?t('gewoelbe.'+o.gew):H().name(o.id);X.el.setAttribute('aria-label',X.h1.textContent);
 X.rolle.innerHTML='<p class="lh-klein">'+ESC(t('laedt'))+'</p>';X.fuss.innerHTML='';marke(o);clearTimeout(redeUhr);if(X.K.zeige)X.K.zeige(null);
 var nr=X.nr;nachher(function(){if(X&&X.nr===nr)blick(o)});laden(true);if(o.art==='liste')redeUhr=setTimeout(rede,900);M.ms=root.performance.now()-t0}
// Liste: linker Anfang des Regals, dort brennt die Fackel und stehen die ersten Waren (wie 4-seiten.png)
function blick(o){var c=X.K.kamera(),q=H().ORT[o.gew],p,z;if(o.art==='ware'){p=root.L4LAGERREGAL.platz(o.gew,o.i);z=c.ch>210?3:2;H().fahre(p.x,p.b-9,z);return}
 z=Math.max(1.5,Math.min(2.4,Math.max(2,c.ch/300)));var h=c.cw/2/z,l=q[0]-4+h,r=q[0]+468-h;H().fahre(l>r?q[0]+232:Math.min(r,l+(H().masse(o.gew).li?70:0)),q[1]+(c.ch/z>220?0:-62),z)}
// Marke um die gewählte Ware, das Einzige, was hier je Bild gemalt wird
function marke(o){if(X.marke){X.K.entferne(X.marke.id);X.marke=null}if(o.art!=='ware')return;var p=root.L4LAGERREGAL.platz(o.gew,o.i),x=Math.round(p.x)-22,y=p.b-35,w=43,h=53;
 X.marke=X.K.leben({id:'lh7-marke',rect:{x:x-5,y:y-5,w:w+10,h:h+10},fps:RUHIG?.2:3,ebene:'oben',male:function(g,u){var a=RUHIG?0:Math.floor(u*2)&1;[[0,0,1,1],[1,0,-1,1],[0,1,1,-1],[1,1,-1,-1]].forEach(function(q){var X0=x+q[0]*w-a*q[2],Y0=y+q[1]*h-a*q[3],l=q[2]<0?-7:0,o2=q[3]<0?-7:0;
  g.fillStyle='#24140a';g.fillRect(X0+l-1,Y0-1,10,4);g.fillRect(X0-1,Y0+o2-1,4,10);g.fillStyle='#ffd35c';g.fillRect(X0+l,Y0,8,2);g.fillRect(X0,Y0+o2,2,8)})}})}
var redeUhr=0;
function rede(){var o=oben();if(!X||!o||o.art!=='liste')return;var c=X.K.kamera(),u=H().stand(),da=u&&u.gew[o.gew].n;if(da)H().sage(c.x+(c.cw/c.z>180?26:0),c.y+c.ch/c.z*.36,reihum(TX.liste[o.gew],o.gew));if(!RUHIG)redeUhr=setTimeout(rede,15000)}

// ══════ Inhalt ══════
function laden(neu){var o=oben(),nr=X.nr,da=function(){return X&&X.nr===nr};
 if(o.art==='liste')return Promise.all([frage({was:'liste',gew:o.gew,sort:'wert'}),frage({was:'preise',gruppe:0,n:MIND})]).then(function(a){if(da())liste(o,a[0]||{n:0,zeilen:[]},(a[1]||[]).length>=MIND,neu)});
 return frage({was:'ware',id:o.id}).then(function(w){if(!da())return;if(!w||!w.m){zurueck();return}
  return Promise.all([neu?w.gruppe?frage({was:'preise',gruppe:w.gruppe,n:60}):[]:X.preise,neu?ziele():X.ziele]).then(function(a){if(!da())return;if(!neu&&X.w&&w.m<X.w.m)X.spruch=reihum(TX.trost,'trost');if(neu)X.spruch=reihum(TX.ware[w.gruppe]||TX.ware[''],'w:'+w.gruppe);X.w=w;X.preise=a[0]||[];X.ziele=a[1];wareSeite(neu);if(neu)orteFragen()})})}
function fertig(neu){if(neu)X.rolle.scrollTop=X.rolls[X.seite]&&oben().art==='liste'?X.rolls[X.seite]:0}
function pfeil(v,echt){var a=!echt?t('frueh'):t(v>0?'steigt':v<0?'faellt':'gleich');return '<svg class="lh-pf" viewBox="0 0 16 12" role="img" aria-label="'+ESC(a)+'">'+(!echt?'':v>0?'<path fill="#2f5a14" d="M7 0h2v2h2v3h2v3h2v3H1V8h2V5h2V2h2z"/>':v<0?'<path fill="#8e1f2a" d="M1 1h14v3h-2v3h-2v3H9v2H7v-2H5V7H3V4H1z"/>':'<path fill="#8a6a44" d="M3 5h10v2H3z"/>')+'</svg>'}
function liste(o,L,echt,neu){var u=H().stand(),k=u?u.gew[o.gew].plaetze.length:L.n,w=0,s=JSON.stringify([L,echt]);if(s===X.letzt)return;X.letzt=s;L.zeilen.forEach(function(e){w+=e.wert});var alt=X.rolle.scrollTop;
 X.rolle.innerHTML='<div class="lh-zeile"><h2>'+t('sorten',{n:L.n,k:k})+'</h2><span>'+t('wertAlle',{g:zahl(w)})+'</span></div>'+(L.n?'<div class="lh-tab lh-spalten"><span></span><span>'+ESC(TX.spalten[0])+'</span><span style="white-space:nowrap;justify-self:end">'+ESC(TX.spalten[1])+'</span><span>'+ESC(TX.spalten[2])+'</span><span></span></div>'+
  L.zeilen.map(function(e){return '<button class="lh-tab lh-ware" data-id="'+ESC(e.id)+'"><canvas width="46" height="42"></canvas><span>'+ESC(H().name(e.id))+(e.frei<e.m?'<small>'+t('gesperrt',{n:zahl(e.m-e.frei)})+'</small>':'')+'</span><span>'+zahl(e.m)+'</span><span>'+t('g',{g:zahl(e.wert)})+'</span><span>'+pfeil(e.pfeil,echt)+'</span></button>'}).join(''):'<div class="lh-leer"><h2>'+ESC(TX.leer[0])+'</h2><p>'+ESC(TX.leer[1])+'</p></div>')+
  '<div class="lh-nachbar"><button data-lh="nach" data-d="-1">‹ '+ESC(t('gewoelbe.'+nachbar(-1)))+'</button><button data-lh="nach" data-d="1">'+ESC(t('gewoelbe.'+nachbar(1)))+' ›</button></div>';
 X.fuss.innerHTML='<button class="lh-k" data-lh="alle">'+ESC(t('alle'))+'</button><button class="lh-k rot" data-lh="abhier"'+(L.n?'':' disabled')+'>'+ESC(t('abHier'))+'</button>';fertig(neu);if(!neu)X.rolle.scrollTop=alt;
 var A=[].slice.call(X.rolle.querySelectorAll('.lh-ware')).map(function(b,i){return[b.firstChild,L.zeilen[i]]}),nr=X.nr;(function weiter(){if(!X||X.nr!==nr||X.letzt!==s)return;var bis=root.performance.now()+5,a;while((a=A.shift())){bild(a[0],a[1].id,a[1].m);if(root.performance.now()>bis)break}if(A.length)root.requestAnimationFrame(weiter);else if(!root.L4LAGERREGAL.offen())root.L4LAGERREGAL.frei()})()}
function stufe(m){return m>=1000?5:m>=200?4:m>=50?3:m>=10?2:1}
function bild(c,id,m){var q=root.L4LAGERREGAL.bildchen(id,m,stufe(m),c.width,c.height),g=c.getContext('2d');g.drawImage(q,0,0);q.width=q.height=0}

function verlauf(w){var h=heute(),P=X.preise.filter(function(e){return h<0||e[0]>h-TAGE}),g=t('gruppe.'+w.gruppe),n=P.length,ort=X.ziele&&X.ziele.ziele&&X.ziele.ziele[0];ort=ort&&ort.name||'';if(!g)return '';
 if(n<MIND)return '<div class="lh-strich" data-teil="preis"><h2>'+ESC(t('preis',{gruppe:g}))+'</h2><div class="lh-frueh"><b>'+ESC(t('zuFrueh'))+'</b><br><span class="lh-klein">'+ESC(TX.zuFruehN[n])+'</span></div></div>';
 var v=P.map(function(e){return e[1]}),a=Math.min.apply(0,v),b=Math.max.apply(0,v),t0=P[0][0],t1=P[n-1][0],r=Math.max(b-a,.04),mitte=(a+b)/2,X1=function(i){return Math.round((P[i][0]-t0)/(t1-t0)*346)+4},Y=function(q){return Math.round(42-(q-mitte)/r*62)},d='M'+X1(0)+' '+Y(v[0]),i,p=function(q){return Math.round(q*100)};
 for(i=1;i<n;i++)d+='H'+X1(i)+'V'+Y(v[i]);var hier=t1===h;
 return '<div class="lh-strich" data-teil="preis"><h2>'+ESC(t('preisTage',{gruppe:g,n:Math.min(TAGE,t1-t0+1)}))+'</h2><div class="lh-klein">'+ESC(t(ort?'ueblichOrt':'ueblich',{ort:ort}))+'</div><svg class="lh-kurve" viewBox="0 0 354 88" preserveAspectRatio="none" aria-hidden="true"><path d="'+d+'V88H4Z" fill="#b08a48" opacity=".45"/>'+(a<=1&&b>=1?'<path d="M0 '+Y(1)+'H354" stroke="#8a6a44" stroke-width="2" stroke-dasharray="4 6"/>':'')+'<path d="'+d+'" fill="none" stroke="#5a2f12" stroke-width="3"/><path d="M'+(X1(n-1)-3)+' '+(Y(v[n-1])-4)+'h7v7h-7z" fill="#8e1f2a" stroke="#24140a" stroke-width="2"/></svg>'+
  '<div class="lh-zeile lh-klein lh-achse"><span>'+t('tag',{n:t0+1})+'</span><span class="lh-mitte">'+t('tief',{n:p(a)})+' · <b>'+(hier?t('jetzt',{n:p(v[n-1])}):p(v[n-1])+'%')+'</b> · '+t('hoch',{n:p(b)})+'</span><span>'+(hier?t('heute'):t('tag',{n:t1+1}))+'</span></div></div>'}
// Farbe je Art der Herkunft, zweite Zeile derselben Art heller
function herkunft(w){var J={},L=w.her.map(function(h){var n=J[h.art]=(J[h.art]||0)+1,F=FARBEN[h.art]||FARBEN.r;return{m:h.m,f:F[(n-1)%2],s:fuell((TX.herArt[h.art]||TX.herArt.r)[h.ort?0:1],{n:zahl(h.m),ort:h.ort,tag:h.tag+1})}});if(w.unbekannt)L.push({m:w.unbekannt,f:GRAU,s:L.length?t('herWeg',{n:zahl(w.unbekannt)}):t('herAlle')});
 return '<div class="lh-strich" data-teil="her"><h2>'+ESC(t('her'))+'</h2><div class="lh-balken">'+L.map(function(h){return '<i style="flex:'+h.m+';background:'+h.f+'"></i>'}).join('')+'</div><ul class="lh-her">'+L.map(function(h){return '<li><i style="background:'+h.f+'"></i><span>'+ESC(h.s)+'</span></li>'}).join('')+'</ul></div>'}
function verboten(w){var G=X.ziele&&X.ziele.grenzen;return !!(G&&G.nie&&G.nie.indexOf(w.id)>=0)}
// Zeilen der Verkaufsorte für die freie Menge. Die Angebote der Städte gelten weiter, wenn sich nur die Menge ändert (LH6, Punkt 5)
function orteZeilen(w){var P=preisKern(),L=[{stand:1,name:t('stand'),tage:0,gold:Math.round(w.wert*w.frei/w.m)}];
 if(X.orte&&P&&!verboten(w))X.orte.forEach(function(e){if(!e.stand)L.push({stand:0,ort:e.ort,name:e.name,tage:e.tage,gold:P.erloes(e.angebot,w.id,w.frei)})});return L.sort(function(a,b){return b.gold-a.gold||a.tage-b.tage})}
function orteTeil(w){if(!w.frei)return '<div class="lh-strich" data-teil="orte"><p>'+ESC(t('allesGesperrt'))+'</p></div>';var L=orteZeilen(w),nie=verboten(w),satz=nie?t('nie'):!X.orte?t('fragt'):X.orte.still?t('still'):L.length<2?t('keinOrt'):'';
 return '<div class="lh-strich lh-orte" data-teil="orte"><div class="lh-zeile" style="margin-bottom:5px"><h2>'+ESC(w.frei===1?t('orteEins'):t('orte',{n:zahl(w.frei)}))+'</h2>'+(L.length>1?'<span class="lh-klein">'+ESC(t('schaetzung'))+'</span>':'')+'</div>'+L.map(function(e,i){return '<div class="lh-ort'+(i||L.length<2?'':' best')+'"><div>'+ESC(e.name)+'</div><span>'+(e.stand?t('hier'):e.tage>0?t('tage',{n:e.tage.toFixed(1)}):t('nah'))+'</span><b>'+(e.stand?'':'~')+t('g',{g:zahl(e.gold)})+'</b></div>'}).join('')+(satz?'<p class="lh-klein" style="padding:7px 6px 0">'+ESC(satz)+'</p>':'')+'</div>'}
function bestes(w){return orteZeilen(w).filter(function(e){return !e.stand})[0]||null}
function karren(w){var G=X.ziele&&X.ziele.grenzen,p=G?G.zieher*G.jeKopf:60;return Math.max(1,Math.min(G&&G.karren||5,Math.ceil(w.frei/p)))}
function fuss(w){var n=karren(w);X.fuss.innerHTML='<button class="lh-k" data-lh="verkaufen"'+(w.frei?'':' disabled')+'>'+ESC(t('verkaufen'))+'</button><button class="lh-k rot" data-lh="laden"'+(w.frei&&!verboten(w)?'':' disabled')+'>'+ESC(n>1?t('laden',{n:n}):t('laden1'))+'</button>'}
function wareSeite(neu){var w=X.w,alt=X.rolle.scrollTop;X.rolle.innerHTML='<div class="lh-paar"><canvas width="49" height="41"></canvas><div><div class="lh-gross">'+zahl(w.m)+'</div><div class="lh-klein" style="margin:4px 0 5px">'+ESC(t('imLager',{ort:t('gewoelbe.'+w.gew)}))+(w.frei<w.m?' · '+t('gesperrt',{n:zahl(w.m-w.frei)}):'')+'</div><div><b>'+t('wert',{g:zahl(w.wert)})+'</b> '+ESC(t('amStand'))+'</div></div></div>'+verlauf(w)+herkunft(w)+orteTeil(w)+'<p class="lh-spruch">“'+ESC(X.spruch)+'”</p>';
 fuss(w);bild(X.rolle.querySelector('canvas'),w.id,w.m);fertig(neu);if(!neu)X.rolle.scrollTop=alt}
function orteFragen(){var w=X.w,P=preisKern(),nr=X.nr;if(!w.frei||verboten(w))return;if(!P){X.orte=[];X.orte.still=1;orteNeu();return}M.orte++;P.orte(w.id,w.frei).then(function(L){if(!X||X.nr!==nr)return;X.orte=L;orteNeu()},function(){if(!X||X.nr!==nr)return;X.orte=[];X.orte.still=1;orteNeu()})}
function orteNeu(){var e=X.rolle.querySelector('[data-teil=orte]');if(!e)return;e.outerHTML=orteTeil(X.w);fuss(X.w)}

// ══════ Knöpfe ══════
// Erst hinauf, dann oben öffnen: Marktstand und Karrenplatz liegen auf dem Spielfeld
function hinauf(f){root.addEventListener('ludus4u:zu',function g(){root.removeEventListener('ludus4u:zu',g);setTimeout(f,0)});root.L4U.zu()}
function stock(was,a,b){var A=root.L4STOCK;return !!(A&&A[was])&&A[was](a,b)!==false}
function zumStand(id){hinauf(function(){var S=root.L4STAENDE;if(S&&S.ansicht)S.ansicht(id)})}
function verkaufen(){var w=X.w;if(stock('verkaufe',[{id:w.id,m:w.frei}]))return;zumStand(w.beute*2>w.m?'fenced':'goods')}
function laden2(){var w=X.w,b=bestes(w),ort=b?b.ort:null;if(stock('lade',[{id:w.id,m:w.frei}],ort))return;
 hinauf(function(){var A=root.L4KARREN,k=kern(),F=k&&k.zustand&&k.zustand.fuhren&&k.zustand.fuhren.f||[],nr=1,i;if(!A||!A.oeffne)return;for(i=1;i<=5;i++)if(!F[i-1]||!F[i-1].stand){nr=i;break}A.oeffne(nr);if(ort!=null&&A.wahl)A.wahl().ort=ort})}
function alle(){if(stock('auf',{}))return;var K=X.K;weg();nachher(function(){if(instanz()===K){var c=K.kamera();H().fahre(736,512,Math.max(c.zmin,Math.min(c.cw/1472,c.ch/1024)))}})}
function abHier(){var g=oben().gew,u=H().stand(),b=0;if(stock('auf',{gew:g,sort:'wert'}))return;frage({was:'liste',gew:g}).then(function(L){(L&&L.zeilen||[]).forEach(function(e){b+=e.beute*2>e.m?1:-1});zumStand(b>0?'fenced':'goods')})}
// Ein Tipp auf die Halle öffnet die Seite unter dem Finger; der Klick danach darf nicht gleich die Zeile darunter treffen: nur, was auch auf dem Knopf begann
function klick(e){var b=e.target.closest&&e.target.closest('button');if(!b||!X||!X.el.contains(b)||b.disabled)return;if(e.detail&&X.druck!==b)return;X.druck=null;if(X.gewischt&&root.performance.now()-X.gewischt<350)return;if(b.dataset.id){ware(b.dataset.id);return}
 switch(b.dataset.lh){case 'zurueck':zurueck();break;case 'zu':schliessen();break;case 'nach':gewoelbe(nachbar(+b.dataset.d));break;case 'alle':alle();break;case 'abhier':abHier();break;case 'verkaufen':verkaufen();break;case 'laden':laden2()}}
// Wischen in der Liste: nächstes Gewölbe
function wischen(el){var s=null;el.addEventListener('pointerdown',function(e){s={x:e.clientX,y:e.clientY,id:e.pointerId}});el.addEventListener('pointercancel',function(){s=null});
 el.addEventListener('pointerup',function(e){if(!s||s.id!==e.pointerId||!X)return;var dx=e.clientX-s.x,dy=e.clientY-s.y;s=null;if(Math.abs(dx)<56||Math.abs(dx)<2*Math.abs(dy)||oben().art!=='liste')return;X.gewischt=root.performance.now();gewoelbe(nachbar(dx<0?1:-1))})}

// ══════ Zurücktaste: ein Eintrag im Verlauf, solange die Halle offen ist (Muster: ludus/finanzstand.js) ══════
var IM=false,ERW=0;
function verlaufAn(){if(IM||ERW)return;try{root.history.pushState({lh7:1},'');IM=true}catch(x){}}
function verlaufAus(){if(!IM)return;IM=false;ERW++;try{root.history.back()}catch(x){ERW--}}
root.addEventListener('popstate',function(e){if(ERW){ERW--;e.stopImmediatePropagation();if(instanz())verlaufAn();return}if(!IM||e.state&&e.state.lh7)return;IM=false;e.stopImmediatePropagation();if(X){zurueck();verlaufAn()}else if(instanz())root.L4U.zu()},true);
root.addEventListener('ludus4u:auf',function(e){if(e.detail&&e.detail.id==='lagerhalle')verlaufAn()});
root.addEventListener('ludus4u:zu',function(e){if(e.detail&&e.detail.id==='lagerhalle'){weg();verlaufAus()}});
D.addEventListener('keydown',function(e){if(!X||e.defaultPrevented)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();zurueck()}else if(oben().art==='liste'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();gewoelbe(nachbar(e.key==='ArrowRight'?1:-1))}});
// Neuer Bestand: dieselbe Seite nachrechnen, nachdem die Halle gefragt hat (sie wartet 250 ms); ohne neue Frage an die Märkte
var lUhr=0;root.addEventListener('at3:lager',function(){if(!X)return;clearTimeout(lUhr);lUhr=setTimeout(function(){if(X)laden(false)},320)});
root.addEventListener('resize',function(){if(X){var nr=X.nr;nachher(function(){if(X&&X.nr===nr)blick(oben())})}});

root.L4LAGERSEITE={gewoelbe:gewoelbe,ware:ware,zurueck:zurueck,zu:schliessen,offen:function(){var o=oben();return o?{art:o.art,gew:o.gew,id:o.id||null,tiefe:X.pfad.length}:null},mess:M,texte:function(){return TX},
 probe:function(o){PROBE=o||null},      // nur für Bilder und Tests: {kern, preis, tag}
 bereit:root.fetch(BASIS+'sprache/lagerseite-en.json'+VQ).then(function(r){if(!r.ok)throw new Error('lagerseite-en.json '+r.status);return r.json()}).then(function(j){TX=j;stil();if(instanz())verlaufAn()}).catch(function(e){if(root.console)console.warn('LH7 texts:',e)})};
})(typeof self!=='undefined'?self:this);
