// WAS DIE DATEI TUT: Figuren und Profile der Stadtleute (AT3 Schritt N9c, Rangordnung „The Pecking Order“): macht aus einer Person der Stadtansicht (stadtleute.js)
// eine echte 1.0-Gladiatorfigur (Felder wie data.js makeGladiator, ohne 1.0-Zufall, Regel 22: keine gemalte Figur), dazu Profilwerte wie beim Gladiator
// (Größe, Gewicht, Wuchs wie 1.0) und einen Satz mit schwarzem Humor aus Bausteinen nach Rolle, Stand, Alter und Laster.
// Gleiche Person = gleiche Figur und gleicher Satz auf jedem Gerät: alles nur aus den Personendaten (Ort, Nummer, Kultur, Name, Alter, Zug, Laster), nichts gespeichert.
// Gesicht und Figur zeichnet der Kampfkern (kampfkern.js KK.leutebild, 1.0 renderPortrait und renderSimpleFigure, Aussehen aus 1.0 ensureIdentity über die Kennung,
// Kleidfarbe je Stand wie die Besucher aus 2.0). Hier nur reine Rechnung, ohne Bildschirm, ohne Abhängigkeiten, auf jedem Kern (Regel 13).
// Zahlen sind Vorschläge (Regel 11): Wuchs je Stand und Alter (Reiche fetter, Arbeiter muskulöser, Alte weicher). Kosten je Person unter 0,05 ms, nichts wächst mit der Welt.
// Notausschalter ?n9c=0 (stadtansicht.js zeigt das Profil wie N9b, ohne Figur und Satz).
(function(root){
'use strict';
var AUS=!!(root.location&&/[?&]n9c=0/.test(root.location.search||''));
var TEILE=['head','neck','chest','belly','ls','rs','lua','rua','lfa','rfa','lh','rh','lt','rt','lsh','rsh','lf','rf'];      // data.js parts
var WERTE=['strength','stamina','condition','agility','dexterity','reflex','precision','block','balance','toughness','pain','will','aggression','tactics','teamwork','experience','morale'];
// Kleidfarben je Stand 1–6 (aus den Besucherständen von 2.0, figurbild.js STAND: Tagelöhner, Bauer, Handwerker, Händler, Bürger, Edelmann)
var TUCH=[['#77705f','#665a4a','#8a8370'],['#8a6f4a','#7a7446','#6f5a3c','#93805a','#5f6a44'],['#7d8a8c','#a08a52','#6a7f5e','#8c6f5a'],
 ['#3f6f8f','#c27a2e','#4f8a6a','#b0553a'],['#c9b99a','#b8a27c','#d8cdb4','#a9b0a0'],['#f1ead8','#7a3f8c','#a32f2a','#e8dcc0','#5a3a8a']];
// Wuchs (Vorschlag Regel 11): Verschiebung von Muskel und Fett je Stand 1–6
var MUSKEL=[-3,4,2,-2,-4,-5], FETT=[-4,-1,1,4,6,7];
var WUCHS={'Kräftig':'burly','Kompakt':'compact','Sehnig':'wiry','Athletisch':'athletic'};
// Anzahl der Bausteine je Gruppe (Texte in sprache/leute-en.json „figur.satz.<gruppe>.<i>“)
var SAETZE={chef:4,kopf:4,vorarbeiter:4,arbeiter:4,stand1:3,stand2:3,stand3:3,stand4:3,stand5:3,stand6:3,alt:3,jung:3,laster:12};
function mix(a){a=Math.imul(a^a>>>16,0x7feb352d);a=Math.imul(a^a>>>15,0x846ca68b);return(a^a>>>16)>>>0}
// Kennzahl der Person (fest aus Ort, Nummer und den Personendaten)
function kenn(p){var h=mix(((p.k|0)+1)*0x9e3779b1^mix((p.nr|0)+0x51ed27));[p.kultur,p.vor,p.fam,p.alter,p.zug,p.laster,p.stand].forEach(function(v){h=mix(h^((v|0)+0x632be5ab))});return h}
function zz(h,q){return mix(h^Math.imul(q+1,0x85ebca77))/4294967296}
function gauss(h,q,m,s){var u=Math.max(1e-9,zz(h,q)),v=zz(h,q+50);return m+s*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function standVon(p){return clamp(p.stand|0||2,1,6)}
// Körpermaße wie 1.0 makeGladiator (Größe 179±9, Muskel 40±5, Fett 16±4, Gewicht und Wuchs nach derselben Formel), verschoben nach Stand und Alter
function masse(p){var h=kenn(p),st=standVon(p),a=p.alter|0,alt=a>=50?1:0;
 var height=Math.round(clamp(gauss(h,1,179,9)-(st===1?3:0),152,202)),muscle=Math.round(clamp(gauss(h,3,40,5)+MUSKEL[st-1]-alt*4-(a<18?6:0),18,65)),
  fat=Math.round(clamp(gauss(h,5,16,4)+FETT[st-1]+alt*3,6,36)),weight=Math.round((height-100)*.62+muscle*.58+fat*.6);
 var build=weight>95?'Kräftig':height<171?'Kompakt':fat<13?'Sehnig':'Athletisch';
 return{height:height,weight:weight,muscle:muscle,fat:fat,build:build,wuchs:WUCHS[build]}}
function kennung(p){return 'at3p-'+(p.k|0)+'-'+(p.nr|0)+'-'+(kenn(p)>>>8).toString(36)}
// Echte 1.0-Gladiatorfigur aus der Person (ohne Aussehen: das setzt der Kampfkern mit 1.0 ensureIdentity aus der Kennung, dazu die Kleidfarbe tuch)
function gladiator(p,name){var m=masse(p),st={},body={},h=kenn(p),T=TUCH[standVon(p)-1];
 TEILE.forEach(function(k){body[k]={hp:100,max:100,strength:35,agility:35,robust:35,protection:0,pain:0,bleed:0,grade:0,chronic:0,missing:false,injury:'',wounds:[]}});
 WERTE.forEach(function(k){st[k]=30});
 return{id:kennung(p),name:name||'',age:p.alter|0,height:m.height,weight:m.weight,arm:Math.round(m.height*.43),leg:Math.round(m.height*.49),fat:m.fat,muscle:m.muscle,
  origin:'',build:m.build,quality:0,traits:[],stats:st,potential:0,body:body,scars:[],history:[],wins:0,losses:0,kills:0,fights:0,fame:0,highest:0,fatigue:0,blood:100,
  role:'Soldat',stadtperson:true,equipment:{weapon:null,secondary:null,shield:null,armor:{}},enemyGear:{weapon:null,secondary:null,shield:null,armor:{}},skills:{},mastery:{},
  moves:{charge:10,backstep:10,thrust:8,spin:6,sand:4},dead:false,retired:false,healing:null,created:1,tuch:T[h%T.length]}}
// Satz mit schwarzem Humor: ein Baustein aus Rolle, Stand, Alter oder Laster, fest je Person. Gibt den Schlüssel und die Platzhalter zurück.
function satz(p){var h=kenn(p),G=[],r=p.rolle,a=p.alter|0;
 if(SAETZE[r])G.push(r);G.push('stand'+standVon(p));if(a>=55)G.push('alt');else if(a<20)G.push('jung');G.push('laster');
 var g=G[mix(h^0x5a7e)%G.length],i=g==='laster'?clamp(p.laster|0,0,SAETZE.laster-1):mix(h^0x7e57)%SAETZE[g];
 return{key:'figur.satz.'+g+'.'+i,gruppe:g,i:i}}
// Profil wie ein Gladiator: Werte für die Anzeige (Texte macht stadtansicht.js)
function profil(p){var m=masse(p);return{kennung:kennung(p),alter:p.alter|0,groesse:m.height,gewicht:m.weight,wuchs:m.wuchs,satz:satz(p)}}
// Alle Satzschlüssel (für Prüfer und Tests)
function schluessel(){var L=[];Object.keys(SAETZE).forEach(function(g){for(var i=0;i<SAETZE[g];i++)L.push('figur.satz.'+g+'.'+i)});return L}
var A={AUS:AUS,TUCH:TUCH,MUSKEL:MUSKEL,FETT:FETT,SAETZE:SAETZE,WUCHS:WUCHS,kenn:kenn,masse:masse,kennung:kennung,gladiator:gladiator,satz:satz,profil:profil,schluessel:schluessel};
if(typeof module!=='undefined'&&module.exports)module.exports=A;else root.AT3STADTFIGUR=A;
})(typeof self!=='undefined'?self:this);
