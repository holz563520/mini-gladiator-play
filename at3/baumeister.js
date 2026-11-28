// WAS DIE DATEI TUT: Baumeister-Erfinder des Arena-Parks (Schritt N12f2a, AT3_NEUAUSRICHTUNG.md 3.4, E35): eine Figur, Baumeister und Erfinder in einer Person.
// Daten daten/baumeister.json (Figur, Stimmen, Anlässe, Vorstellung), englische Texte sprache/baumeister-en.json (Name, Vorstellung, Sprüche je Anlass und Stimme).
// Wie Schmied und Beastmaster in 1.0 (Regel 17): Vorstellung einmal (forge-intro.js story), Sprüche aus einem eigenen kosmetischen Mischbeutel ohne Wiederholung
// (scene-loader.js SmithQuoteCycle: Beutel mischen, am Übergang nicht denselben Spruch zweimal), kein Spielzufall, kein Kampfzufall.
// Er hält sich für zwei Leute: wo ein Anlass beide Stimmen hat, wechseln sie sich ab (Baumeister lästert über „the Inventor“, Erfinder über „the Builder“).
// gladiator() baut aus den Daten eine echte 1.0-Gladiatorfigur (Regel 22, keine gemalte Figur) für die Kartenblätter im Kampfkern (figurbild.js karte/nahKarte).
// Bauhütte (Bild, N12f2b) und Plantisch (N12f2c) kommen später; hier nur Daten, Figur und Sprüche.
// Reine Rechnung ohne Bildschirm, ohne Abhängigkeiten, läuft auf jedem Kern (Regel 13); Kosten je Spruch unter 0,1 ms, Zustand unter 1 KB, nichts wächst mit der Welt.
(function(root){
'use strict';
var STAND='at3-baumeister-stand-1';
var STIMMEN=['builder','inventor'],WER=['narrator','builder','inventor'];
var ERSATZ={'{building}':'this','{cost}':'the usual price','{invention}':'something new','{name}':'He'};
// Kosmetischer Zufall (xorshift32), Zustand liegt im Spielstand; unabhängig von jedem anderen Strom
function wuerfel(z){var v=z.zufall>>>0||1;v^=v<<13;v>>>=0;v^=v>>>17;v^=v<<5;v>>>=0;z.zufall=v||1;return z.zufall}
function neu(seed){return{format:STAND,zufall:((seed>>>0)^0x9e3779b9)>>>0||1,intro:0,beutel:{},stimme:'',warten:-1e9,zaehler:0}}
function text(T,k){return T&&T.texte&&typeof T.texte[k]==='string'?T.texte[k]:k}
function name(D,T){return text(T,D.figur.name)}
function titel(D,T){return text(T,D.figur.titel)}
function fuellen(s,werte){werte=werte||{};return String(s).replace(/\{(name|building|cost|invention)\}/g,function(m,k){return werte[k]!=null&&werte[k]!==''?String(werte[k]):ERSATZ[m]})}
function liste(T,anlass,st){var L=T&&T.sprueche&&T.sprueche[anlass+'.'+st];return Array.isArray(L)?L:[]}
// Beutel wie 1.0 (scene-loader.js): Reihenfolge mischen, Zeiger, am Übergang kein doppelter Spruch
function ziehen(z,k,n){var b=z.beutel[k];if(!b||b.n!==n||!Array.isArray(b.o)||b.o.length!==n)b=z.beutel[k]={n:n,o:[],c:0,l:-1};
 if(b.c>=b.o.length){b.o=[];for(var i=0;i<n;i++)b.o.push(i);for(i=n-1;i>0;i--){var j=wuerfel(z)%(i+1),t=b.o[i];b.o[i]=b.o[j];b.o[j]=t}
  if(b.o[0]===b.l&&n>1){t=b.o[0];b.o[0]=b.o[1];b.o[1]=t}b.c=0}
 b.l=b.o[b.c++];return b.l}
// Wer spricht: hat der Anlass beide Stimmen, die andere als beim letzten Mal (er kann sich nicht ausstehen, also unterbricht er sich)
function stimmeFuer(z,A){var S=A.stimmen||STIMMEN;if(S.length===1)return S[0];var i=S.indexOf(z.stimme);return S[i<0?0:(i+1)%S.length]}
// Ein Spruch zu einem Anlass. opt.zeit (Sekunden) für „warten“: höchstens alle abstand Sekunden, sonst null. opt.stimme erzwingt eine Stimme.
function spruch(z,D,T,anlass,werte,opt){opt=opt||{};var A=D.anlaesse[anlass];if(!A)return null;
 if(A.abstand&&opt.zeit!=null){if(opt.zeit-z.warten<A.abstand)return null}
 var st=opt.stimme&&(A.stimmen||[]).indexOf(opt.stimme)>=0?opt.stimme:stimmeFuer(z,A),L=liste(T,anlass,st);
 if(!L.length){var andere=(A.stimmen||[]).filter(function(s){return s!==st&&liste(T,anlass,s).length});if(!andere.length)return null;st=andere[0];L=liste(T,anlass,st)}
 var i=ziehen(z,anlass+'.'+st,L.length),w=Object.assign({name:name(D,T)},werte||{}),V=D.stimmen[st]||{};
 z.stimme=st;z.zaehler++;if(A.abstand&&opt.zeit!=null)z.warten=opt.zeit;
 return{anlass:anlass,stimme:st,wer:name(D,T)+' ('+text(T,V.name)+')',nr:i,text:fuellen(L[i],w),ton:{tonhoehe:V.tonhoehe||1,tempo:V.tempo||1}}}
// Vorstellung einmal wie der Schmied in 1.0 (forge-intro.js story): Zeilen mit Sprecher; markiert sie als gesehen
function vorstellung(z,D,T,nochmal){if(z.intro&&!nochmal)return null;var n=name(D,T);z.intro=1;
 return D.vorstellung.map(function(v){var V=D.stimmen[v.wer];return{wer:v.wer,label:v.wer==='narrator'?text(T,'bm.stimme.narrator'):n+' ('+text(T,V.name)+')',
  text:fuellen(text(T,v.text),{name:n}),ton:V?{tonhoehe:V.tonhoehe,tempo:V.tempo}:null}})}
// Echte 1.0-Gladiatorfigur aus den Daten (Felder wie data.js makeGladiator, ohne 1.0-Zufall): für figurbild.js karte({gs:[{pid,g}]}) und nahKarte
var TEILE=['head','neck','chest','belly','ls','rs','lua','rua','lfa','rfa','lh','rh','lt','rt','lsh','rsh','lf','rf'];      // data.js parts
var WERTE=['strength','stamina','condition','agility','dexterity','reflex','precision','block','balance','toughness','pain','will','aggression','tactics','teamwork','experience','morale'];
function gladiator(D,T){var F=D.figur,a=F.aussehen,st={},body={};TEILE.forEach(function(k){body[k]={hp:100,max:100,strength:35,agility:35,robust:35,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[]}});WERTE.forEach(function(k){st[k]=k==='tactics'||k==='experience'?70:k==='aggression'||k==='will'?25:35});
 return{id:F.id,name:name(D,T),age:F.alter,height:F.groesse,weight:F.gewicht,arm:Math.round(F.groesse*.43),leg:Math.round(F.groesse*.49),fat:F.fett,muscle:F.muskel,
  origin:'Italien',build:'Kompakt',quality:0,traits:['Taktiker'],stats:st,potential:0,body:body,scars:[],history:[],wins:0,losses:0,kills:0,fights:0,fame:0,highest:0,fatigue:0,blood:100,
  role:'Soldat',baumeister:true,equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:{weapon:null,secondary:null,shield:null,armor:{}},skills:{},mastery:{},
  moves:{charge:10,backstep:10,thrust:8,spin:6,sand:4},dead:false,retired:false,healing:null,created:1,
  appearance:{skin:a.skin,shade:a.shade,hair:a.hair,style:a.style|0,beard:a.beard|0,cloth:a.cloth,voice:a.voice}}}
// Datenprüfer: Daten gegen Texte (Editor und Tests)
function datenPruefen(D,T){var fehler=[],hinweise=[],F=function(id,t){fehler.push({id:id,text:t})},H=function(id,t){hinweise.push({id:id,text:t})},max=(D.grenzen&&D.grenzen.zeichen)||150;
 if(!D||D.format!=='at3-baumeister')return{fehler:[{id:'format',text:'falsches Format'}],hinweise:hinweise};
 if(!T||T.format!=='at3-text'||T.sprache!=='en')F('texte','Textdatei fehlt oder ist nicht englisch');
 var Fi=D.figur||{},a=Fi.aussehen||{};['name','titel','beschreibung'].forEach(function(k){if(!Fi[k]||text(T,Fi[k])===Fi[k])F('figur.'+k,'Text fehlt: '+Fi[k])});
 (Fi.alternativen||[]).forEach(function(k){if(text(T,k)===k)F('figur.alternativen','Text fehlt: '+k)});
 ['skin','shade','hair','cloth'].forEach(function(k){if(!/^#[0-9a-f]{6}$/i.test(a[k]||''))F('figur.aussehen.'+k,'keine Farbe')});
 if(!(Fi.groesse>=150&&Fi.groesse<=205))F('figur.groesse','außerhalb 150–205 cm (1.0)');
 STIMMEN.forEach(function(s){var V=D.stimmen&&D.stimmen[s];if(!V)F('stimmen.'+s,'fehlt');else if(text(T,V.name)===V.name)F('stimmen.'+s,'Text fehlt')});
 var erlaubt=D.platzhalter||[];
 function zeile(id,s){if(typeof s!=='string'||!s.trim()){F(id,'leer');return}if(s.length>max)F(id,'länger als '+max+' Zeichen');
  if(/[äöüßÄÖÜ„“]/.test(s))F(id,'deutsche Zeichen im englischen Text');(s.match(/\{[a-z]+\}/g)||[]).forEach(function(p){if(erlaubt.indexOf(p)<0)F(id,'unbekannter Platzhalter '+p)})}
 var n=0;Object.keys(D.anlaesse||{}).forEach(function(an){var A=D.anlaesse[an];if(!Array.isArray(A.stimmen)||!A.stimmen.length){F('anlass.'+an,'keine Stimme');return}
  A.stimmen.forEach(function(s){if(STIMMEN.indexOf(s)<0){F('anlass.'+an,'unbekannte Stimme '+s);return}var L=liste(T,an,s);if(!L.length)F('anlass.'+an+'.'+s,'keine Sprüche');
   else if(L.length<2)H('anlass.'+an+'.'+s,'nur ein Spruch, er wiederholt sich');L.forEach(function(x,i){zeile(an+'.'+s+'#'+i,x);n++})})});
 Object.keys((T&&T.sprueche)||{}).forEach(function(k){var p=k.split('.');if(!D.anlaesse[p[0]]||(D.anlaesse[p[0]].stimmen||[]).indexOf(p[1])<0)H('sprueche.'+k,'Liste ohne Anlass, wird nie gesagt')});
 ['warten','gruss'].forEach(function(an){var A=D.anlaesse[an];if(!A)return;var L=liste(T,an,'builder'),K=liste(T,an,'inventor');
  if(L.length&&!L.some(function(s){return /the Inventor/i.test(s)}))H('anlass.'+an+'.builder','der Baumeister lästert nie über the Inventor');
  if(K.length&&!K.some(function(s){return /the Builder/i.test(s)}))H('anlass.'+an+'.inventor','der Erfinder lästert nie über the Builder')});
 (D.vorstellung||[]).forEach(function(v,i){if(WER.indexOf(v.wer)<0)F('vorstellung#'+i,'unbekannter Sprecher');if(text(T,v.text)===v.text)F('vorstellung#'+i,'Text fehlt: '+v.text);else zeile('vorstellung#'+i,text(T,v.text))});
 if(!(D.vorstellung||[]).length)F('vorstellung','leer');
 return{fehler:fehler,hinweise:hinweise,sprueche:n}}
// Spielstand
function stand(z){return JSON.parse(JSON.stringify(z))}
function ausStand(d,seed){if(!d||d.format!==STAND)return neu(seed);var z=neu(seed);z.zufall=(d.zufall>>>0)||z.zufall;z.intro=d.intro?1:0;z.stimme=STIMMEN.indexOf(d.stimme)>=0?d.stimme:'';
 z.warten=typeof d.warten==='number'&&isFinite(d.warten)?d.warten:-1e9;z.zaehler=d.zaehler>>>0;
 var B=d.beutel&&typeof d.beutel==='object'?d.beutel:{};Object.keys(B).forEach(function(k){var b=B[k];if(!b||!Array.isArray(b.o))return;var n=b.n|0;
  if(n<1||b.o.length!==n||new Set(b.o).size!==n||!b.o.every(function(x){return x===(x|0)&&x>=0&&x<n}))return;
  z.beutel[k]={n:n,o:b.o.slice(),c:Math.max(0,Math.min(n,b.c|0)),l:b.l|0}});return z}
function abdruck(z,f){f(z.zufall>>>0);f(z.intro);f(z.zaehler>>>0);f(STIMMEN.indexOf(z.stimme)+1)}
var API={STAND:STAND,STIMMEN:STIMMEN,neu:neu,name:name,titel:titel,text:text,fuellen:fuellen,spruch:spruch,vorstellung:vorstellung,gladiator:gladiator,
 datenPruefen:datenPruefen,stand:stand,ausStand:ausStand,abdruck:abdruck};
if(typeof module!=='undefined'&&module.exports)module.exports=API;root.AT3BAUMEISTER=API;
})(typeof self!=='undefined'?self:typeof window!=='undefined'?window:globalThis);
