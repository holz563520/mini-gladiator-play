// WAS DIE DATEI TUT: Die 120 Sprüche von Quintus (AT3 Schritt MA13, MANAGER_FAHRPLAN.md, Schnittstelle Teil 3) und die kleinen Bausteine, die plan.js, buch.js und auftritt.js gemeinsam nutzen. window.L4QUINTUS. Musterstück, wartet auf Freigabe, vom Spiel noch nicht geladen (MA14).
//  lade(daten, saat)   daten = sprache/manager-sprueche-en.json, saat = Zahl (zum Beispiel der Spieltag), mischt die Stapel
//  spruch(anlass, {id, gruppe, name, gold, ohneName}) → Satz | null
//   anlass: 'spieler' | 'mann' (nimmt gruppe 'super'|'talent'|'muell') | 'aufstieg' | 'versprechen.wort|laeuft|kept|nearly|broken|off' | 'vorfall.verletzt|plan|verlust'
//   Keiner kommt wieder, bevor alle passenden des Anlasses dran waren. ohneName: nur Sätze ohne {name} (für „Number five“).
//  trauer(name|null)   Todestag eines eigenen Manns: Er sagt überall nur noch „… is dead. The plan has been updated.“ Aufheben mit null am nächsten Tag.
//  Sätze stehen nie allein: Der Name des Manns und die ehrliche Zahl gehören immer daneben (Regeln 1 und 5 unter „Die Figur“).
// Kosten: nichts je Bild, keine Uhr, nichts gespeichert, kein Spielzufall.
(function(root){
'use strict';
var D=root.document, DAT=null, STAPEL={}, SAAT=1, TOT=null;
function wuerfel(){SAAT=Math.imul(SAAT^SAAT>>>15,0x2c1b3c6d)+0x9e3779b9|0;var q=Math.imul(SAAT^SAAT>>>12,0x297a2d39);return((q^q>>>15)>>>0)/4294967296}
function lade(d,saat){DAT=d;SAAT=(saat||0)*7919+17|0;STAPEL={};return d}
function mische(n){var L=[],i,j,t;for(i=0;i<n;i++)L.push(i);for(i=n-1;i>0;i--){j=Math.floor(wuerfel()*(i+1));t=L[i];L[i]=L[j];L[j]=t}return L}
function fuell(s,w){return String(s).replace(/\{(\w+)\}/g,function(m,k){return w&&w[k]!=null?w[k]:m})}
function spruch(anlass,w){w=w||{};if(!DAT)return null;if(TOT)return fuell(DAT.texte.tod,{name:TOT});
 var k=anlass==='mann'?w.gruppe:anlass,L=DAT.sprueche[k],i,s;if(!L)return null;
 var passt=function(i){return!(/\{name\}/.test(L[i])&&(w.ohneName||!w.name))&&!(/\{gold\}/.test(L[i])&&w.gold==null)};
 var S=STAPEL[k]=STAPEL[k]||mische(L.length);
 for(i=0;i<S.length;i++)if(passt(S[i])){s=L[S.splice(i,1)[0]];return fuell(s,w)}
 // Alle passenden waren dran: Diese (und nur diese) kommen neu gemischt unter die übrigen
 mische(L.length).forEach(function(x){if(passt(x)&&S.indexOf(x)<0)S.push(x)});
 for(i=0;i<S.length;i++)if(passt(S[i])){s=L[S.splice(i,1)[0]];return fuell(s,w)}return null}

// ── Bausteine der Seiten ──
function el(n,k,t){var e=D.createElement(n);if(k)e.className=k;if(t!=null)e.textContent=t;return e}
function dazu(e){for(var i=1;i<arguments.length;i++)if(arguments[i])e.appendChild(arguments[i]);return e}
function zahl(n){return Math.round(n).toLocaleString('en-US')}
function rund(n){return zahl(n>=1000?Math.round(n/10)*10:n)}
function prozent(x){return '~'+Math.max(1,Math.min(99,Math.round(x*100)))+' %'}
function t(k,w){var s=DAT&&DAT.texte[k];return s==null?k:fuell(s,w)}
function kurz(n){return String(n).split(' ')[0]}
function pfad(o,f){return o.wurzel+f+(o.v?'?v='+o.v:'')}
function knopf(k,s,f){var b=el('button',k,s);b.type='button';b.onclick=f;return b}
function bild(src,b,h,k){var i=el('img',k);i.src=src;i.width=b;i.height=h;i.alt='';return i}
function gold(o,n,s,ca){var e=el('span','mq-gold');e.setAttribute('aria-label',t('gold',{n:(ca?'about ':'')+zahl(n)}));return dazu(e,bild(pfad(o,'kampfwahl/muenze.png'),s||18,s||18),el('b','',(ca?'~':'')+(ca?rund(n):zahl(n))))}
function kopf(o,titel,r,zur){var k=el('div','mq-leiste'),b=knopf('mq-k','‹ '+t('zurueck'),zur),x=knopf('mq-k schmal','×',function(){o.tu('zu')});x.setAttribute('aria-label',t('zu'));return dazu(k,b,el('h1',titel.length>18?'lang':'',titel),r&&r.nodeType?r:el('span','r',r||''),x)}
// n = Brustbild im Streifen quintus.png (MA1): 0 redet, 1 poliert die Zähne, 2 Anführungszeichen, 3 spickt, 4 offene Hand, 5 ernst, 6 zwinkert, 7 weiß Rat
function quintus(o,n){var e=el('div','mq-q'),i=el('i');e.setAttribute('role','img');e.setAttribute('aria-label',t('quintus'));i.style.backgroundImage='url('+pfad(o,'manager/quintus.png')+')';i.style.backgroundPosition=-84*n+'px 0';return dazu(e,i)}
function sagt(o,n,s,klein){var p=el('div','mq-pap mq-sagt'),d=el('div','t');return dazu(p,quintus(o,n),dazu(d,el('p','s','“'+s+'”'),klein?el('p','k',klein):null))}
// Zeichen der Gruppen: dieselben Pixel wie dist/sortierung.js (1.0), dazu ein Fragezeichen für Ungeprüfte
var PX={muell:'3,4,10,2,5d6766|2,5,12,1,8b9796|6,3,4,1,5d6766|7,2,2,1,3d4544|3,6,10,9,4a5453|4,6,1,9,6f7b7a|7,7,1,7,38403f|10,7,1,7,38403f|3,14,10,1,2b3130|11,1,1,4,e6dcc0|10,0,3,1,f6efd8|10,4,3,1,d8ccaa|1,1,1,1,6a6a6a|0,0,1,1,d6e6f0|2,0,1,1,d6e6f0|12,9,1,4,6f8a3a|12,13,1,1,8aa84a',
 talent:'6,2,4,1,cfe9ff|4,3,8,1,8fc7f0|3,4,10,1,5aa4dc|3,5,10,3,3f88c4|4,8,8,2,2f6fa8|5,10,6,2,24578a|7,12,2,2,1b4370|5,4,2,1,e8f6ff|4,5,1,2,bfe2ff|9,5,1,1,16304d|10,6,1,1,16304d|9,7,1,2,16304d|8,9,1,1,16304d|13,1,1,1,ffffff|12,2,3,1,cfe9ff|13,3,1,1,ffffff',
 super:'4,3,1,2,f0c46a|7,2,2,3,f0c46a|11,3,1,2,f0c46a|4,5,8,3,dfb66d|4,7,8,1,a8783a|7,5,2,1,c83a3a|5,6,1,1,fff0bc|10,6,1,1,fff0bc|1,6,2,1,6fa04a|1,8,2,1,5c8a3c|2,10,2,1,6fa04a|3,12,2,1,5c8a3c|13,6,2,1,6fa04a|13,8,2,1,5c8a3c|12,10,2,1,6fa04a|11,12,2,1,5c8a3c|2,7,1,5,3f6a2c|13,7,1,5,3f6a2c|5,13,6,1,3f6a2c|0,2,1,1,fff0bc|15,2,1,1,fff0bc|7,0,2,1,fff6d6',
 offen:'4,2,8,2,24140a|3,3,3,4,24140a|10,3,3,5,24140a|7,7,5,2,24140a|7,8,3,3,24140a|7,12,3,3,24140a|4,3,7,1,b49c6c|11,4,1,3,b49c6c|8,8,1,2,b49c6c|8,13,1,1,b49c6c'},PB={};
function zeichen(g,s){if(!PB[g]){var c=el('canvas'),q=c.getContext('2d');c.width=c.height=16;PX[g].split('|').forEach(function(a){a=a.split(',');q.fillStyle='#'+a[4];q.fillRect(+a[0],+a[1],+a[2],+a[3])});PB[g]=c.toDataURL()}return bild(PB[g],s||32,s||32,'mp-z')}
// Gesicht mit Rahmen der Gruppe; strich = nur Vorschlag von Quintus
function gesicht(o,id,g,strich){return dazu(el('span','mp-mini '+g+(strich?' strich':'')),o.wer(id).bild('mini'))}
root.L4QUINTUS={lade:lade,spruch:spruch,trauer:function(n){TOT=n||null},_:{el:el,dazu:dazu,zahl:zahl,rund:rund,prozent:prozent,t:t,kurz:kurz,pfad:pfad,knopf:knopf,bild:bild,gold:gold,kopf:kopf,quintus:quintus,sagt:sagt,zeichen:zeichen,gesicht:gesicht}};
})(typeof self!=='undefined'?self:this);
