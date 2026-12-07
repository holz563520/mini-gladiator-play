// WAS DIE DATEI TUT: Apotheker als Figur mit Charakter (AT3 Schritt N15f, E34): Lucretius Mendax, echte Figur in Gladiatorenoptik (Regel 22), stellt sich und die Rezepturen vor
// und kommentiert die Apotheke (N15e3a/b, N15e4a, N16d) mit schwarzem Humor. Daten daten/apotheker.json, englische Texte sprache/apotheker-en.json (Spracheditor:
// Master-Editor → Welt & Bau → Apotheker). Wiederverwendet (Regel 17): baumeister.js (Mischbeutel ohne Wiederholung wie 1.0 scene-loader.js, Vorstellung einmal wie
// forge-intro.js, gladiator() = echte 1.0-Figur für figurbild.js, Spielstand), hier nur eigene Platzhalter, Ereignisse aus der Warenmeldung (apo) und der Standplatz
// neben der Bude. Reine Rechnung ohne Bildschirm, läuft auf jedem Kern (Regel 13); Kosten je Meldung ein Vergleich der letzten Kassenbuchzeilen, nichts wächst mit der Welt.
(function(root){
'use strict';
var B=root.AT3BAUMEISTER||(typeof require==='function'?require('./baumeister.js'):null);
var PH=/\{(recipe|drug|carrier|town|gold|n)\}/g,ERSATZ={recipe:'the house tonic',drug:'the usual',carrier:'something sweet',town:'some town',gold:'some',n:'a few'};
function text(T,k){return B.text(T,k)}
function name(D,T){return B.name(D,T)}
function titel(D,T){return B.titel(D,T)}
function fuellen(s,w){w=w||{};return String(s).replace(PH,function(m,k){return w[k]!=null&&w[k]!==''?String(w[k]):ERSATZ[k]})}
// Ein Spruch zu einem Anlass (Beutel aus baumeister.js), Sprecher ist nur sein Name (eine Stimme)
function spruch(z,D,T,anlass,werte,opt){var sp=B.spruch(z,D,T,anlass,werte,opt);if(!sp)return null;sp.wer=name(D,T);sp.text=fuellen(sp.text,werte);return sp}
function vorstellung(z,D,T,nochmal){var V=B.vorstellung(z,D,T,nochmal);if(!V)return null;var n=name(D,T);
 return V.map(function(v){return{wer:v.wer,label:v.wer==='narrator'?text(T,'apk.stimme.narrator'):n,text:v.text,ton:v.ton}})}
function gladiator(D,T){var g=B.gladiator(D,T);delete g.baumeister;g.apotheker=true;g.traits=['Taktiker'];return g}
// ── Ereignisse aus der Warenmeldung apo (apotheke.js meld): neue Kassenbuchzeilen, abgelehnter Name, Thekenverkauf je Spieltag. Erste Meldung nur merken. ──
var LOG={1:'verkauf',2:'bann',3:'rezept',4:'absetzen',6:'proben',7:'gekippt',9:'rivale'};
function merkNeu(){return{an:0,log:{},ab:'',tag:-9,tn:-1}}
function logKey(l){return[l.tag,l.art,l.rez||'',l.ort||'',l.w|0,l.d||''].join('|')}
function ereignisse(m,apo,D){var L=[];if(!apo)return L;var log=apo.log||[],neu={},erst=!m.an;
 log.forEach(function(l){var k=logKey(l);neu[k]=1;if(erst||m.log[k]||!LOG[l.art])return;var a=LOG[l.art],w={gold:l.w|0,town:l.ort||'',recipe:l.rez||'',drug:l.d||''};
  if(a==='rezept'){var r=(apo.rez||[]).filter(function(x){return x.name===l.rez})[0];if(r){w.drug=(apo.drogen||[])[r.d]||'';w.carrier=((apo.traeger||[])[r.t]||'').toLowerCase()}}
  L.push({anlass:a,werte:w})});
 m.log=neu;var ab=apo.abgelehnt?apo.abgelehnt+'|'+(apo.zaehler|0):'';if(ab&&ab!==m.ab&&!erst)L.push({anlass:'abgelehnt',werte:{}});m.ab=ab;
 if(apo.tag!==m.tag){var tn=apo.tn|0;if(!erst&&m.tn>=0&&tn>m.tn)L.push({anlass:'theke',werte:{n:tn-m.tn}});m.tn=tn;m.tag=apo.tag}
 m.an=1;var R=(D&&D.vorrang)||[];L.sort(function(a,b){return R.indexOf(a.anlass)-R.indexOf(b.anlass)});return L}
// ── Standplatz der Figur neben der Bude: seitlich der Theke am Weg (wie gebaeuderegeln.js plan seitlich[0]), Bauplan mit Vorderseite Süd, dreh gegen den Uhrzeigersinn ──
function dreher(w,h,d){d&=3;return d===0?function(i,j){return[i,j]}:d===1?function(i,j){return[j,w-1-i]}:d===2?function(i,j){return[w-1-i,h-1-j]}:function(i,j){return[h-1-j,i]}}
function standplatz(b){var d=(b.dreh|0)&3,w=d&1?b.h:b.w,h=d&1?b.w:b.h,st=(w-1)>>1,p=dreher(w,h,d)(st-1,h);return[b.x+p[0],b.y+p[1]]}
// ── Datenprüfer (Editor und Tests), Regeln wie baumeister.js ──
function datenPruefen(D,T){var fehler=[],hinweise=[],F=function(id,t){fehler.push({id:id,text:t})},H=function(id,t){hinweise.push({id:id,text:t})},max=(D&&D.grenzen&&D.grenzen.zeichen)||150;
 if(!D||D.format!=='at3-apotheker')return{fehler:[{id:'format',text:'falsches Format'}],hinweise:hinweise,sprueche:0};
 if(!T||T.format!=='at3-text'||T.sprache!=='en')F('texte','Textdatei fehlt oder ist nicht englisch');
 var Fi=D.figur||{},a=Fi.aussehen||{},S=Object.keys(D.stimmen||{});['name','titel','beschreibung'].forEach(function(k){if(!Fi[k]||text(T,Fi[k])===Fi[k])F('figur.'+k,'Text fehlt: '+Fi[k])});
 (Fi.alternativen||[]).forEach(function(k){if(text(T,k)===k)F('figur.alternativen','Text fehlt: '+k)});
 ['skin','shade','hair','cloth'].forEach(function(k){if(!/^#[0-9a-f]{6}$/i.test(a[k]||''))F('figur.aussehen.'+k,'keine Farbe')});
 if(!(Fi.groesse>=150&&Fi.groesse<=205))F('figur.groesse','außerhalb 150–205 cm (1.0)');
 if(!(a.style>=0&&a.style<=11))F('figur.aussehen.style','außerhalb 0–11 (1.0)');if(!(a.beard>=0&&a.beard<=7))F('figur.aussehen.beard','außerhalb 0–7 (1.0)');
 if(!S.length)F('stimmen','keine Stimme');S.forEach(function(s){if(text(T,D.stimmen[s].name)===D.stimmen[s].name)F('stimmen.'+s,'Text fehlt')});
 if(text(T,'apk.stimme.narrator')==='apk.stimme.narrator')F('stimmen.narrator','Text fehlt');
 var erlaubt=D.platzhalter||[],n=0;
 function zeile(id,s){if(typeof s!=='string'||!s.trim()){F(id,'leer');return}if(s.length>max)F(id,'länger als '+max+' Zeichen');
  if(/[äöüßÄÖÜ„“”]/.test(s))F(id,'deutsche Zeichen oder Anführungszeichen im englischen Text');(s.match(/\{[a-z]+\}/g)||[]).forEach(function(p){if(erlaubt.indexOf(p)<0)F(id,'unbekannter Platzhalter '+p)})}
 Object.keys(D.anlaesse||{}).forEach(function(an){var A=D.anlaesse[an];if(!Array.isArray(A.stimmen)||!A.stimmen.length){F('anlass.'+an,'keine Stimme');return}
  A.stimmen.forEach(function(s){if(S.indexOf(s)<0){F('anlass.'+an,'unbekannte Stimme '+s);return}var L=(T.sprueche||{})[an+'.'+s]||[];if(!L.length)F('anlass.'+an+'.'+s,'keine Sprüche');
   else if(L.length<2)H('anlass.'+an+'.'+s,'nur ein Spruch, er wiederholt sich');L.forEach(function(x,i){zeile(an+'.'+s+'#'+i,x);n++})})});
 Object.keys((T&&T.sprueche)||{}).forEach(function(k){var i=k.lastIndexOf('.'),an=k.slice(0,i),s=k.slice(i+1);if(!D.anlaesse[an]||(D.anlaesse[an].stimmen||[]).indexOf(s)<0)H('sprueche.'+k,'Liste ohne Anlass, wird nie gesagt')});
 (D.vorrang||[]).forEach(function(an){if(!D.anlaesse[an])F('vorrang.'+an,'unbekannter Anlass')});
 Object.keys(LOG).forEach(function(k){if(!D.anlaesse[LOG[k]])F('anlass.'+LOG[k],'fehlt (Kassenbuchzeile '+k+')')});
 ['gruss','leer','theke','abgelehnt','droge.0','droge.1','droge.2','droge.3','traeger.0','traeger.1','traeger.2'].forEach(function(an){if(!D.anlaesse[an])F('anlass.'+an,'fehlt')});
 (D.vorstellung||[]).forEach(function(v,i){if(v.wer!=='narrator'&&S.indexOf(v.wer)<0)F('vorstellung#'+i,'unbekannter Sprecher');if(text(T,v.text)===v.text)F('vorstellung#'+i,'Text fehlt: '+v.text);else zeile('vorstellung#'+i,text(T,v.text))});
 if(!(D.vorstellung||[]).length)F('vorstellung','leer');
 return{fehler:fehler,hinweise:hinweise,sprueche:n}}
var API={neu:function(seed){return B.neu((seed>>>0)^0x41504f54)},ausStand:function(d,seed){return B.ausStand(d,(seed>>>0)^0x41504f54)},stand:function(z){return B.stand(z)},abdruck:function(z,f){B.abdruck(z,f)},
 name:name,titel:titel,text:text,fuellen:fuellen,spruch:spruch,vorstellung:vorstellung,gladiator:gladiator,merkNeu:merkNeu,ereignisse:ereignisse,standplatz:standplatz,datenPruefen:datenPruefen,LOG:LOG};
if(typeof module!=='undefined'&&module.exports)module.exports=API;root.AT3APOTHEKER_FIGUR=API;
})(typeof self!=='undefined'?self:typeof window!=='undefined'?window:globalThis);
