// WAS DIE DATEI TUT: Fenster der Apotheke im Spiel (AT3 Schritt N15e3a): Zeile im Goods-Fenster, eigenes Fenster mit Bild (Kartei apotheke-sued), Rezeptur mischen
// (Name, Droge, Träger, Namensprüfung sofort beim Tippen, dieselbe wie im Weltkern: apotheke.js pruefeName), Liste der Rezepturen mit Absetzen, Orte mit Verdacht
// und Bann, Kassenbuch. Fragt einmal je Spieltag die Preise und Problemwerte der Orte beim Marktkern (über weltkarte.js einkaufPreise wie der Verwalter) und gibt
// sie dem Weltkern (Befehl apoMarkt). Alle Zahlen kommen fertig aus der Warenmeldung (apo), der Hauptkern rechnet nichts. Texte sprache/apotheke-en.json.
// N15e3b: ohne fertige Bude im Park nur ein Hinweis statt „Open“; Antippen der Bude öffnet das Fenster (spiel.js festKarte), Zeile mit dem Thekenverkauf.
// Rattenpergament: nur die vorhandenen Klassen (karte, knopf, leise, schlecht). Das Formular wird beim Aktualisieren nicht neu gebaut (Tippen bleibt stehen).
(function(root){
'use strict';
var TX=null,A=null,K=null,KA=null,MT={tag:-2,lauf:0},BILD=null,qs=root.location&&root.location.search||'',AUS=/[?&]n15e3=0/.test(qs),v=(/[?&]v=[^&]*/.exec(qs)||[''])[0];
var S=root.AT3APOTHEKE;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function t(k,w){var s=TX&&TX[k]!=null?TX[k]:k;if(w)for(var n in w)s=s.split('{'+n+'}').join(w[n]);return s}
function $(id){return root.document.getElementById(id)}
if(!AUS&&root.fetch)root.fetch('sprache/apotheke-en.json'+v).then(function(r){return r.json()}).then(function(j){TX=j;if(A)liste()},function(){});
// Warenmeldung kommt (spiel.js beiWaren): merken, Preisfrage stellen, offenes Fenster auffrischen
function neu(apo,kern,karte){if(AUS||!apo)return;A=apo;K=kern;KA=karte;markt();druck();if(root.AT3APKUI)root.AT3APKUI.meld(apo);      // N15f: Apotheker kommentiert
 var f=$('apoFenster');if(f&&!f.hidden)liste()}
function markt(){if(!A||!A.frage||!A.frage.length||MT.lauf||A.tag===MT.tag||!KA||!KA.einkaufPreise||!K)return;var tg=Math.max(0,A.tag|0);MT.tag=A.tag;MT.lauf=1;
 KA.einkaufPreise(A.frage,A.waren).then(function(a){MT.lauf=0;if(!a||!a.preise||!a.preise.length)return;var l=[];
  a.preise.forEach(function(x){l.push(x.zelle);for(var j=0;j<4;j++)l.push(+x.p[j]||0);for(j=0;j<4;j++)l.push(x.pw?+x.pw[j]||0:0);for(j=0;j<4;j++)l.push(x.bn?+x.bn[j]||0:0)});
  K.befehl('apoMarkt',{tag:tg,l:l.slice(0,13*3)})},function(){MT.lauf=0})}
// N15e4a: Stammkunden einmal je Spieltag an den Marktkern (dort Abhängige im Ort); Orte, die keine Kunden mehr haben, bekommen einmal 0
var DR={tag:-2,alt:{},kip:''};
function druck(){if(!A||!A.e4||!KA||!KA.anfix)return;var P=(A.kip||[]).slice(),pk=P.join(',');if(A.tag===DR.tag&&pk===DR.kip)return;   // N16d: gekippte Banne gehen sofort mit
 var L=(A.druck||[]).slice(),neu={};for(var i=0;i+3<L.length;i+=4)neu[L[i]+':'+L[i+1]]=1;
 Object.keys(DR.alt).forEach(function(k){if(!neu[k]){var q=k.split(':');L.push(+q[0],+q[1],0,0)}});if(!L.length&&!P.length){DR.tag=A.tag;DR.kip=pk;return}
 if(KA.anfix(L,A.waren,P)){DR.tag=A.tag;DR.alt=neu;DR.kip=pk;if(root.AT3SPIEL)root.AT3SPIEL.apoDruck={tag:A.tag,n:L.length/4,kip:P.length/4}}}
// Zeile im Goods-Fenster
function zeile(apo){if(AUS||!apo)return'';var n=(apo.rez||[]).filter(function(r){return r.an}).length;
 if(apo.bude!=null&&apo.bude<2)return '<p class="leise"><b>'+esc(t('titel'))+'</b> '+esc(t(apo.bude?'zeileBau':'zeileBude'))+'</p>';      // N15e3b: erst mit gebauter Bude
 return '<p class="leise"><b>'+esc(t('titel'))+'</b> '+esc(n?t('zeile',{n:n,g:apo.gold|0}):t('zeileLeer'))+' <button class="knopf klein" id="apoAuf">'+esc(t('oeffnen'))+'</button></p>'}
function binden(){var b=$('apoAuf');if(b)b.onclick=function(){oeffnen(true)}}
// Zustand für die Namensprüfung im Hauptkern (wie im Weltkern)
function zustand(){var a={rez:[],bann:{}};if(!A)return a;a.rez=(A.rez||[]).map(function(r){return{n:r.name,an:r.an}});(A.orte||[]).forEach(function(o){a.bann[o.zelle]=o.bann||[]});return a}
function oeffnen(an){var f=$('apoFenster');if(!f)return;if(an&&A&&A.bude!=null&&A.bude<2)an=false;f.hidden=!an;if(!an)return;if(!f.dataset.gebaut){bauen(f);f.dataset.gebaut=1}liste();if(root.AT3APKUI)root.AT3APKUI.fenster(f,A)}      // N15f: Apotheker redet im Fenster
function bauen(f){var D=(A&&A.drogen)||['Opium','Hashish','Henbane','Mandrake'],T=(A&&A.traeger)||['Wine','Honey','Olive Oil'];
 f.innerHTML='<div class="karte"><button class="knopf klein" id="apoZu" style="float:right">'+esc(t('schliessen'))+'</button><b>'+esc(t('titel'))+'</b>'+
  '<div><canvas id="apoBild" width="1" height="1" style="image-rendering:pixelated;float:left;margin:4px 8px 4px 0"></canvas><p class="leise">'+esc(t('intro'))+(A&&A.e4?' '+esc(t('artInfo')):'')+'</p></div>'+
  '<p style="clear:both"><input id="apoName" maxlength="28" placeholder="'+esc(t('name'))+'" style="width:12em"> '+
  '<select id="apoDroge" aria-label="'+esc(t('droge'))+'">'+D.map(function(d,i){return '<option value="'+i+'">'+esc(d)+'</option>'}).join('')+'</select> '+
  '<select id="apoTraeger" aria-label="'+esc(t('traeger'))+'">'+T.map(function(d,i){return '<option value="'+i+'">'+esc(d)+'</option>'}).join('')+'</select> '+
  '<button class="knopf klein" id="apoBrauen">'+esc(t('brauen'))+'</button></p><p class="leise" id="apoPruef"></p><div id="apoListe"></div></div>';
 $('apoZu').onclick=function(){oeffnen(false)};$('apoName').oninput=pruef;$('apoTraeger').onchange=pruef;
 $('apoBrauen').onclick=function(){var n=$('apoName').value;if(pruef())return;K.befehl('apoRezept',{n:n,d:+$('apoDroge').value,t:+$('apoTraeger').value});$('apoName').value='';$('apoPruef').textContent=''};
 bild();pruef()}
function pruef(){var e=$('apoPruef'),n=$('apoName').value,tr=+$('apoTraeger').value,g='';if(!S)return'';
 if(n)g=S.pruefeName(n,zustand());if(!g&&A&&(A.rez||[]).filter(function(r){return r.an}).length>=S.MAX_REZ)g='voll';
 e.innerHTML=(n?'<span class="'+(g?'schlecht':'')+'">'+esc(g?t('grund.'+g):t('ok'))+'</span> ':'')+esc(t('traegerInfo.'+tr));$('apoBrauen').disabled=!n||!!g;return g||(!n?'leer':'')}
function bild(){var c=$('apoBild');if(!c||!root.fetch||!root.AT3_64)return;var go=function(o){var cv=root.AT3_64.zuCanvas(o.bild,'A');c.width=cv.width;c.height=cv.height;c.style.width=cv.width*2+'px';c.style.height=cv.height*2+'px';c.getContext('2d').drawImage(cv,0,0)};
 if(BILD)return go(BILD);root.fetch('kartei/obj/apotheke-sued.json'+v).then(function(r){return r.json()}).then(function(o){BILD=o;go(o)},function(){})}
function artWahl(r){return '<select data-art="'+r.id+'" aria-label="'+esc(t('spalte.art'))+'">'+[0,1,2].map(function(i){return '<option value="'+i+'"'+((r.a|0)===i?' selected':'')+'>'+esc(t('art.'+i))+'</option>'}).join('')+'</select>'}
function liste(){var e=$('apoListe');if(!e||!A)return;var D=A.drogen||[],T=A.traeger||[],h='',R=A.rez||[],RA=R.filter(function(r){return r.an});
 if(A.abgelehnt)h+='<p class="schlecht">'+esc(t('grund.'+A.abgelehnt))+'</p>';
 if(A.bude!=null)h+='<p class="leise">'+esc(A.tn?t('theke',{n:A.tn|0,g:A.tg|0}):t('thekeLeer'))+'</p>';      // N15e3b: Verkauf an der Theke im Park
 h+='<p><b>'+esc(t('rez'))+'</b></p>';
 if(!R.length)h+='<p class="leise">'+esc(t('rezLeer'))+'</p>';
 else{h+='<table><tr><th>'+esc(t('spalte.name'))+'</th><th>'+esc(t('spalte.mix'))+'</th><th>'+esc(t('spalte.tag'))+'</th>'+(A.e4?'<th>'+esc(t('spalte.art'))+'</th>':'')+'<th>'+esc(t('spalte.summe'))+'</th><th>'+esc(t('spalte.gold'))+'</th><th></th></tr>';
  R.slice().reverse().slice(0,10).forEach(function(r){h+='<tr'+(r.an?'':' class="leise"')+'><td>'+esc(r.name)+'</td><td>'+esc(t('mix',{d:D[r.d]||'',t:T[r.t]||''}))+'</td><td>'+(r.an?r.mt|0:'')+'</td>'+(A.e4?'<td>'+(r.an?artWahl(r):esc(t('art.'+(r.a|0))))+'</td>':'')+'<td>'+(r.m|0)+'</td><td>'+(r.g|0)+'</td><td>'+
   (r.an?'<button class="knopf klein" data-weg="'+r.id+'">'+esc(t('absetzen'))+'</button>':esc(t('abgesetzt')))+'</td></tr>'});h+='</table>'}
 h+='<p><b>'+esc(t('orte'))+'</b></p>';var O=A.orte||[];if(!O.length)h+='<p class="leise">'+esc(t('orteLeer'))+'</p>';
 O.forEach(function(o){var hz=o.hz||[],tx=hz.map(function(x){var r=RA.find(function(q){return q.id===x[0]});if(!r)return'';return esc(r.name)+': '+(x[2]?'<span class="schlecht">'+esc(t('gebannt'))+'</span>':esc(t('verdacht',{p:Math.min(100,Math.round(x[1]*100/((S&&S.SCHWELLE)||80)))})))}).filter(Boolean);
  var ku=A.e4&&o.ku?o.ku.map(function(n,i){return n>0?t('ku.droge',{d:D[i],n:n}):''}).filter(Boolean):[];if(ku.length)tx.push(esc(t('ku',{l:ku.join(', ')})));
  if(A.e4&&!o.elend)tx.push(esc(t('ohneElend')));
  var pw=(o.pw||[]).map(function(p,i){return p>=10?t('problem',{d:D[i],p:p}):''}).filter(Boolean);
  h+='<p class="leise">'+esc(o.name)+(tx.length?' · '+tx.join(' · '):'')+(pw.length?' · '+esc(pw.join(' · ')):'')+'</p>'+hebel(o,D)});
 if(A.dh)h+='<p class="leise">'+esc(t('dh.rat'))+'</p>'+(A.hebelNein?'<p class="schlecht">'+esc(t('dh.nein.'+A.hebelNein))+'</p>':'');
 if(RA.length&&A.tag>=0&&!(A.log||[]).some(function(l){return l.art===1}))h+='<p class="leise">'+esc(t('warte'))+'</p>';
 if((A.log||[]).length){h+='<p><b>'+esc(t('log'))+'</b></p>';A.log.slice(0,6).forEach(function(l){h+='<p class="leise">'+esc(t('log.'+l.art+(l.art===2&&l.w?'p':'')+(l.art===11?'.'+(l.w&3):''),{tag:l.tag+1,w:l.w,ort:l.ort,rez:l.rez,d:l.d||''}))+'</p>'})}
 if(A.e4&&A.ko)h+='<p class="leise">'+esc(t('kosten',{g:A.ko|0}))+'</p>';
 e.innerHTML=h;[].forEach.call(e.querySelectorAll('[data-art]'),function(s){s.onchange=function(){K.befehl('apoArt',{id:+s.dataset.art,a:+s.value})}});[].forEach.call(e.querySelectorAll('[data-zufuhr]'),function(x){x.onchange=function(){var q=x.dataset.zufuhr.split(':');K.befehl('apoHebel',{op:0,zelle:+q[0],d:+q[1],m:+x.value})}});   // N16d
 [].forEach.call(e.querySelectorAll('[data-kipp]'),function(b){b.onclick=function(){var q=b.dataset.kipp.split(':');K.befehl('apoHebel',{op:1,zelle:+q[0],d:+q[1]})}});
 [].forEach.call(e.querySelectorAll('[data-anz]'),function(b){b.onclick=function(){K.befehl('apoHebel',{op:2,zelle:+b.dataset.anz})}});
 [].forEach.call(e.querySelectorAll('[data-weg]'),function(b){b.onclick=function(){K.befehl('apoWeg',{id:+b.dataset.weg})}});if($('apoName'))pruef()}
// N16d Drogenhebel je Ort: Nachschub je Droge, Bann kippen (nur bei Bann), Konkurrenz anschwärzen. Zahlen fertig aus der Meldung (apotheke.js meldOrt)
function hebel(o,D){var x=o.dh;if(!A||!A.dh||!x)return'';var kasse=A.kasse|0,h='<p class="leise" style="margin-left:1em">'+esc(t('dh.zufuhr'))+' ';
 h+=[0,1,2,3].map(function(d){return '<label>'+esc(D[d]||'')+' <select data-zufuhr="'+o.zelle+':'+d+'" aria-label="'+esc(t('dh.zufuhr')+' '+(D[d]||''))+'">'+[0,1,2].map(function(m){return '<option value="'+m+'"'+((x.m[d]|0)===m?' selected':'')+'>'+esc(t('dh.m.'+m))+'</option>'}).join('')+'</select></label>'}).join(' ')+'</p>';
 var b=[];[0,1,2,3].forEach(function(d){if(x.frei[d])b.push(esc(t('dh.frei',{d:D[d],n:x.frei[d]})));else if(x.kp[d])b.push('<button class="knopf klein" data-kipp="'+o.zelle+':'+d+'"'+(kasse<x.kp[d][0]?' disabled':'')+'>'+esc(t('dh.kipp',{d:D[d],g:x.kp[d][0],p:x.kp[d][1]}))+'</button>')});
 var rv=t('rival.'+x.riv);b.push(x.zu?esc(t('dh.zu',{r:rv,n:x.zu})):esc(t('dh.rival',{r:rv}))+' <button class="knopf klein" data-anz="'+o.zelle+'"'+(kasse<x.ap?' disabled':'')+'>'+esc(t('dh.anz',{g:x.ap,p:x.ch}))+'</button>');
 return h+'<p class="leise" style="margin-left:1em">'+b.join(' · ')+'</p>'}
root.AT3APOUI={neu:neu,zeile:zeile,binden:binden,oeffnen:oeffnen,stand:function(){return AUS?null:A}};      // N15e3b: stand für den Plantisch (apothekebude.js)
})(typeof window!=='undefined'?window:this);
