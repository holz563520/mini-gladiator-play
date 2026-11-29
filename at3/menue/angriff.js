// WAS DIE DATEI TUT: Teil „Angreifen“ im Menü „Deal with it“ des AT3-Master-Editors (Schritt N10b1). Eigener Abschnitt neben Bestechen und Gerücht:
// Trupp wählen (1–5 Laborgladiatoren, Stufe 0–6, im Kampfkern nach 1.0 erzeugt), Plan (Zielort, Reisetage, Preis, Gegner aus dem Profil mit Stand, Zweig, Waffe),
// „Kampf rechnen“ (nur Ergebnis im Kampfkern) oder „Kampf ansehen“ (Kampffenster wie 1.0), danach Folgen über den Handlungskern (Tote, Nachfolger, Ruf, Haltung, Ortsbilanz).
// Kerne: Erzeugen und Kampf im Kampfkern (kampfkern.js, unverändert), der Hauptkern baut nur Auftrag und Anzeige. Nichts wird dauerhaft gespeichert.
(function(){
'use strict';
var V=((document.currentScript&&document.currentScript.src||'').match(/[?&]v=([^&]*)/)||[])[1]||'';
var S={n:3,stufe:2,seed:7,laeuft:false,letzt:null};
function opt(L,w){return L.map(function(x){return '<option value="'+x[0]+'"'+(String(x[0])===String(w)?' selected':'')+'>'+x[1]+'</option>'}).join('')}
// c = {H,K,N,C,HD,W,auf,esc} → HTML des Abschnitts
function html(c){var AG=window.AT3ANGRIFF,e=c.esc,auf=Object.assign({},c.auf,{trupp:S.n}),V0=c.HD.vorschau(c.H,c.K,c.W,c.C,auf),P=V0.plan||AG.plan(c.H,c.K,c.W,c.C,auf);
 var h='<div class="karte" id="hVorschau"><p>Trupp: <select id="aN">'+opt([[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']],S.n)+'</select> Gladiatoren, Stufe <select id="aStufe">'+
  opt([[0,'0'],[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']],S.stufe)+'</select> <small class="leise">Laborkämpfer aus dem Kampfkern (im Spiel: eigene Gladiatoren, N10b2)</small></p>';
 h+='<p><i>'+e(V0.satz)+'</i></p>';
 h+='<p class="leise">Ziel in '+e(P.ort.name)+' · Reise '+P.tage+' Tag'+(P.tage>1?'e':'')+' · Preis '+(V0.preis|0)+' Gold</p>';
 h+='<table class="tabelle" id="aGegner"><tr><th>Gegner</th><th>Stand</th><th>Zweig</th><th>Waffe</th></tr>'+P.gegner.map(function(g){return '<tr><td>'+e(g.name)+(g.wache?' <small>(Leibwache)</small>':'')+'</td><td>'+g.stand+'</td><td>'+e(g.zweig||'–')+'</td><td>'+e(g.waffe||'Fäuste')+'</td></tr>'}).join('')+'</table>';
 if(V0.ok)h+='<p><button class="knopf" id="aRechne"'+(S.laeuft?' disabled':'')+'>Kampf rechnen<small>nur Ergebnis, danach Do it</small></button> <button class="knopf" id="aAnsehen"'+(S.laeuft?' disabled':'')+'>Kampf ansehen<small>Kampffenster wie 1.0</small></button></p>';
 if(S.laeuft)h+='<p class="leise" id="aLaeuft">Die Gladiatoren sind unterwegs …</p>';
 h+='</div>';return h}
function teams(c){var KA=window.AT3Kampf,AG=window.AT3ANGRIFF,k=KA.starteKern('',V);
 return k.bereit.then(function(){return KA.erzeuge({seed:S.seed,teams:{blau:{art:'human',n:S.n,stufe:S.stufe},rot:{art:'human',n:1,stufe:0}}},'',V)}).then(function(T){
  var trupp=T.blau.map(function(x){return x.kaempfer}),auf=Object.assign({},c.auf,{trupp:trupp.length});
  return{auf:auf,auftrag:KA.auftrag('angriff-'+S.seed+'-'+S.n+'-'+S.stufe+'-'+Date.now().toString(36),S.seed,AG.kampfTeams(c.H,c.W,auf,trupp),'Attack')}})}
// Kampf rechnen oder ansehen, dann über den Handlungskern ausführen; fertig(R, ergebnis) zeichnet das Menü neu
function los(c,ansehen,fertig){if(S.laeuft)return;S.laeuft=true;var KA=window.AT3Kampf,A=null;c.zeichne();
 teams(c).then(function(x){A=x;return ansehen?KA.fenster(x.auftrag,{basis:'',v:V}):KA.rechne(x.auftrag,'',V)}).then(function(erg){S.laeuft=false;
  var auf=Object.assign({},A.auf,{ergebnis:{sieger:erg.sieger,einheiten:erg.einheiten.map(function(u){return{key:u.key,team:u.team,tot:u.tot,verletzt:u.verletzt,schwer:u.schwer,kills:u.kills,name:u.name}})}});
  S.letzt=erg;fertig(c.HD.ausfuehren(c.H,c.N,c.K,c.W,c.C,auf),erg)},function(e){S.laeuft=false;fertig({ok:false,satz:'Kampf nicht gerechnet: '+(e&&e.message||e)},null)})}
function binde(el,c,fertig){var n=el.querySelector('#aN'),s=el.querySelector('#aStufe');if(n)n.onchange=function(){S.n=+n.value;c.zeichne()};if(s)s.onchange=function(){S.stufe=+s.value;c.zeichne()};
 var r=el.querySelector('#aRechne'),a=el.querySelector('#aAnsehen');if(r)r.onclick=function(){los(c,false,fertig)};if(a)a.onclick=function(){los(c,true,fertig)}}
// Ergebnis in Worten (je Kämpfer ein Zustand)
function bericht(erg,esc){if(!erg)return '';var z=function(u){return u.tot?'tot':u.schwer?'schwer verletzt':u.verletzt?'verletzt':'heil'};
 return '<p class="leise" id="aBericht">'+(erg.sieger===0?'Sieg':erg.sieger===1?'Niederlage':'Unentschieden')+' nach '+Math.round(erg.zeit||0)+' s · '+erg.einheiten.map(function(u){return esc((u.team?'⚔ ':'')+(u.name||u.key))+': '+z(u)}).join(' · ')+'</p>'}
window.AT3ED_ANGRIFF={html:html,binde:binde,bericht:bericht,S:S};
})();
