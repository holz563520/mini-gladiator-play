// WAS DIE DATEI TUT: AT3 Schritt N15e5 „Sucht sichtbar und Statistik“: im Profil jeder angetippten Person (Bürger, Arbeiter, Herrscher, eigene Gladiatoren) ob und wonach
// süchtig, wie stark, seit wann, Entzug und bekannter Lieferant; Statistik je Ort (Ortsinfo), Herrschaft (Stadtansicht) und Welt (Weltkarten-Schalter „Addiction“).
// Die Zahlen kommen aus der Stadtrechnung im Marktkern (stadtrechnung.js sucht/stat/schild, N15e1a); die einzelne Person wird daraus fest gezogen (Seed aus Ort und
// Personennummer, gleich auf jedem Gerät): Anteil Abhängiger ihrer Zeile (Stand bzw. Elendsviertel) je Vice = Wahrscheinlichkeit. Nur Anzeige, ändert nichts am Spiel.
// Vorbereitet: p.sucht bzw. gl.sucht (N15e4 „Süchtig machen“) gehen der Ziehung vor; Verbote (N15e2) werden angezeigt, sobald es sie gibt. Notausschalter ?n15e5=0.
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n15e5=0/.test(root.location.search||''));
var O=null, TX=null, NS=6, NR=7, ZN=0;

function t(k,v){var s=TX&&TX[k];if(s==null)return k;if(v)s=s.replace(/\{(\w+)\}/g,function(m,x){return v[x]!=null?String(v[x]):m});return s}
function e(s){return O&&O.esc?O.esc(String(s)):String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function zahl(n){n=Math.round(n);return O&&O.zahl?O.zahl(n):String(n)}
function pz(x){return x<0.05?'–':(x<10?Math.round(x*10)/10:Math.round(x))+' %'}
// fester Zufall 0…1 aus Ort, Person und Zweck (gleich auf jedem Gerät)
function h01(k,nr,q){var h=Math.imul((k|0)^0x9e3779b9,0x85ebca6b)^Math.imul((nr|0)+0x632be5ab,0xc2b2ae35)^Math.imul(q+1,0x27d4eb2f);
 h^=h>>>15;h=Math.imul(h,0x2c1b3c6d);h^=h>>>12;h=Math.imul(h,0x297a2d39);h^=h>>>15;return (h>>>0)/4294967296}

// Zeile der Person: Stand 1–6 → 0–5; Wretches, die auf der Straße schlafen, gehören zum Elendsviertel, wenn es eins gibt
function zeile(p,SU){var r=Math.max(0,Math.min(NS-1,(p.stand|0)-1));if(r===0&&SU.elend&&p.wohn&&p.wohn.art==='strasse')r=NS;return r}
// Sucht einer Person aus der Ortszeile SU (stadtrechnung.sucht). Rückgabe null (clean) oder {v, ware, name, staerke 0–100, tageHer, entzug, lieferant}
function person(p,SU){if(!p)return null;if(p.sucht)return p.sucht.ware?p.sucht:null;   // N15e4 setzt das später fest
 if(!SU||!SU.abh)return null;var r=zeile(p,SU),NV=SU.NV,u=h01(p.k,p.nr,1),c=0;
 for(var v=0;v<NV;v++){var a=SU.abh[r*NV+v]/100;if(!(a>0))continue;c+=a;if(u<Math.min(1,c)){var X=SU.vices[v],en=a>0?SU.en[r*NV+v]/100/a:0,q=h01(p.k,p.nr,3);
   return{v:v,ware:X.ware,name:X.name,staerke:Math.round(20+80*Math.pow(h01(p.k,p.nr,2),0.7)),tageHer:Math.max(3,Math.round(3+q*q*360)),entzug:h01(p.k,p.nr,4)<en,
    lieferant:X.ban?'schmuggel':X.lokal?'lokal':r===NS||(r===0&&SU.elend)?'schmuggel':'haendler'}}}
 return null}
function staerkeKey(s){return s>=70?'stark':s>=40?'mittel':'leicht'}

// Profilzeilen (Tabelle wie im Profil): Platzhalter sofort, dann aus dem Marktkern füllen
function profilHtml(p){if(AUS||!O||!p)return '';var id='suchtP'+(++ZN);
 if(p.sucht)setTimeout(function(){fuellen(id,p,null)},0);
 else if(O.markt&&p.k!=null)O.markt(p.k|0).then(function(m){fuellen(id,p,m&&m.stadt&&m.stadt.sucht)},function(){fuellen(id,p,null)});
 return '<table class="werte2" id="'+id+'"><tr><th>'+e(t('p.vice'))+'</th><td class="leise">'+e(t('p.laedt'))+'</td></tr></table>'}
function zeileH(k,v,kl){return '<tr><th>'+e(t(k))+'</th><td'+(kl?' class="'+kl+'"':'')+'>'+e(v)+'</td></tr>'}
function personZeilen(S,tag){if(!S)return zeileH('p.vice',t('p.clean'+(1+((tag|0)%3))));
 var h=zeileH('p.vice',t('p.hooked',{v:S.name}),'schlecht')+zeileH('p.staerke',t('p.st.'+staerkeKey(S.staerke),{n:S.staerke}));
 h+=zeileH('p.seit',tag!=null?t('p.seitTag',{d:Math.max(1,(tag|0)-S.tageHer),n:S.tageHer}):t('p.seitTage',{n:S.tageHer}));
 h+=zeileH('p.entzug',t(S.entzug?'p.entzug.ja':'p.entzug.nein'),S.entzug?'schlecht':'');
 h+=zeileH('p.lieferant',t('p.lief.'+(S.lieferant||'haendler')));return h}
function fuellen(id,p,SU){var el=root.document&&document.getElementById(id);if(!el)return;var S=person(p,SU);
 if(!SU&&!p.sucht){el.innerHTML=zeileH('p.vice',t('p.unbekannt'));return}
 el.innerHTML=personZeilen(S,SU?SU.tag:null);if(root.AT3SPIEL)root.AT3SPIEL.suchtProfil={k:p.k,nr:p.nr,sucht:S}}
// Eigene Gladiatoren und Arbeiter: nur, wer vom Spieler einen Mutmacher bekam (gl.sucht aus vicezelt.js, N15e4c)
function gladHtml(gl){if(AUS||!O||!TX)return '';var S=gl&&gl.sucht&&gl.sucht.ware?gl.sucht:null;
 return '<br><span class="'+(S?'schlecht':'leise')+'">'+e(S?t('g.hooked',{v:S.name,s:t('p.st.'+staerkeKey(S.staerke||50),{n:S.staerke||50})})+(S.entzug?' '+t('p.entzug')+': '+t('p.entzug.ja'):''):t('g.clean'))+'</span>'}

// kleiner Verlauf als Balken (8 Wochen, älteste links), Farbe aus dem Text (Rattenpergament)
function verlaufSvg(L){if(!L)return '<span class="leise">'+e(t('s.keinVerlauf'))+'</span>';var mx=1;L.forEach(function(x){if(x!=null&&x>mx)mx=x});
 var h='<svg class="suchtVerlauf" width="88" height="20" viewBox="0 0 88 20" role="img" aria-label="'+e(t('s.verlaufAria'))+'">';
 L.forEach(function(x,i){if(x==null)return;var hh=Math.max(1,Math.round(18*x/mx));h+='<rect x="'+(i*11)+'" y="'+(19-hh)+'" width="9" height="'+hh+'" fill="currentColor"/>'});
 var a=null,b=null;L.forEach(function(x){if(x!=null){if(a==null)a=x;b=x}});
 return h+'</svg> <span class="leise">'+e(t(b>a*1.1+0.1?'s.trend.auf':b<a*0.9-0.1?'s.trend.ab':'s.trend.gleich',{a:pz(a),b:pz(b)}))+'</span>'}
function verboteHtml(V){return '<p class="leise">'+e(V&&V.length?t('s.verbote',{l:V.map(function(x){return x.orte!=null?t('s.verbotOrte',{v:x.name,n:zahl(x.orte)}):x.name}).join(', ')}):t('s.keineVerbote'))+'</p>'}

// Ortsinfo (unter der Tabelle der Vices aus N15c): Abhängige gesamt, Verlauf, Verbote, Lieferanten
function ortHtml(S,ort){if(AUS||!S||!S.staende||!TX)return '';var ein=0,hk=0;S.staende.forEach(function(x){ein+=x.eff;hk+=x.eff*(x.abh||0)/100});
 var el=S.elend||{};if(el.n>0.5){hk+=el.n*(el.abh||0)/100}
 var p=ein>0?100*hk/ein:0,en=S.entzug||0,h='<p><b>'+e(t('o.kopf',{p:pz(p),n:zahl(hk),e:pz(en)}))+'</b></p><p>'+e(t('s.verlauf'))+' '+verlaufSvg(S.verlauf)+'</p>'+(S.verbote&&S.verbote.length?'':verboteHtml(null));   // vorhandene Banne zeigt schon die Vice-Tafel (N15e2a)
 var SU=S.sucht,L=[];if(SU)SU.vices.forEach(function(x){if(x.lokal)L.push(t('o.lief.lokal',{v:x.name}))});
 if((S.vices||[]).some(function(x){return x.zug>0.01}))L.push(t('o.lief.haendler'));if(el.n>0.5)L.push(t('o.lief.schmuggel'));
 h+='<p class="leise">'+e(t('s.lieferanten'))+' '+e(L.length?L.join(' · '):t('s.keineLief'))+'</p>';
 if(root.AT3SPIEL&&root.AT3SPIEL.ort)root.AT3SPIEL.ort.sucht={p:p,hooked:hk,entzug:en,verlauf:S.verlauf,lieferanten:L.length};
 return h}

// Statistik einer Herrschaft oder der Welt (stadtrechnung.stat)
function statHtml(st,titel){if(!st||!st.orte)return '<p class="leise">'+e(t('s.leer'))+'</p>';var P=function(a,b){return pz(b>0?100*a/b:0)};
 var h='<h3>'+e(titel)+'</h3><p><b>'+e(t('s.kopf',{p:P(st.hooked,st.einw),n:zahl(st.hooked),w:zahl(st.einw),o:zahl(st.orte),e:P(st.entzug,st.einw)}))+'</b></p>';
 if(st.vices.length){h+='<table><tr><th>'+e(t('s.vice'))+'</th><th>'+e(t('s.hooked'))+'</th><th>'+e(t('s.anteil'))+'</th><th>'+e(t('s.entzug'))+'</th><th>'+e(t('s.problemOrte'))+'</th></tr>';
  st.vices.slice(0,10).forEach(function(v){h+='<tr><td>'+e(v.name)+'</td><td>'+zahl(v.hooked)+'</td><td>'+P(v.hooked,st.einw)+'</td><td>'+(v.entzug>0.5?zahl(v.entzug):'–')+'</td><td class="'+(v.problemOrte?'schlecht':'')+'">'+(v.problemOrte?zahl(v.problemOrte):'–')+'</td></tr>'});h+='</table>'}
 h+='<table><tr><th>'+e(t('s.stand'))+'</th><th>'+e(t('s.leute'))+'</th><th>'+e(t('s.anteil'))+'</th></tr>';
 st.staende.forEach(function(x){h+='<tr><td>'+e(x.key==='slum'?t('s.slum'):x.name)+'</td><td>'+zahl(x.leute)+'</td><td>'+P(x.hooked,x.leute)+'</td></tr>'});h+='</table>';
 h+='<p>'+e(t('s.verlauf'))+' '+verlaufSvg(st.verlauf)+'</p>'+verboteHtml(st.verbote);
 h+='<p class="leise">'+e(t('s.haupt'))+' '+e(st.lieferanten.length?st.lieferanten.map(function(l){return t('s.liefZeile',{o:l.name,v:l.vice})}).join(' · '):t('s.keineLief'))+'</p>';
 return h+'<p class="leise">'+e(t(st.hooked>st.einw*0.05?'s.witz.viel':'s.witz.wenig'))+'</p>'}
function statFuellen(el,ks,welt,titel,noch){if(AUS||!O||!O.stat||!el)return;var d=root.document.createElement('div');d.className='suchtStat';d.innerHTML='<p class="leise">'+e(t('s.laedt'))+'</p>';el.appendChild(d);
 O.stat(ks,welt).then(function(a){if(noch&&!noch())return;var st=a&&a.stat;d.innerHTML=statHtml(st,titel);if(root.AT3SPIEL)root.AT3SPIEL.suchtStat={welt:!!welt,orte:st?st.orte:0,einw:st?st.einw:0,hooked:st?st.hooked:0,vices:st?st.vices.length:0,ms:st?st.ms:null}},
  function(){d.innerHTML='<p class="leise">'+e(t('s.leer'))+'</p>'})}
function herrschaft(el,ks,noch){if(!ks||!ks.length)return;statFuellen(el,Array.prototype.slice.call(ks),false,t('s.titelReich'),noch)}
function welt(el,noch){statFuellen(el,null,true,t('s.titelWelt'),noch)}

// o: {json, markt(k), stat(ks, welt), esc, zahl}
function init(o){O=o;if(AUS)return Promise.resolve(false);return o.json('sprache/sucht-en.json').then(function(j){TX=j.texte||{};return true},function(){TX={};return false})}
var API={AUS:AUS,t:t,init:init,person:person,profilHtml:profilHtml,personZeilen:personZeilen,gladHtml:gladHtml,ortHtml:ortHtml,statHtml:statHtml,herrschaft:herrschaft,welt:welt,verlaufSvg:verlaufSvg,h01:h01,texte:function(j){TX=j}};
root.AT3SUCHT=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:this);
