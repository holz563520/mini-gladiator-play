// WAS DIE DATEI TUT: Übungskämpfe für die Kampfformen der Bosse mit Tieren (BOSSE_FAHRPLAN.md BO4b): fertige Formen je Fall, für die Probeseite bosstier-probe.html und die Tests at3-bo4b.cjs, at3-bo4b-browser.cjs. Kein Spielstand.
(function(G){
'use strict';
var GAP={bande:2,stufe:0,namen:['Gappy Tom','Gappy Jill'],waffen:['club']},WIESE={id:'grasland',von:'karte',bio:13},WALD={id:'wald',von:'karte',bio:5};
// n = eigene Leute, q = ihre Stufe, h = eigene Hunde, hs = ihre Stufe, hahn = eigener Hahn (Totenköpfe)
var F={
 molar:{t:'Hund gegen Molar',h:1,hs:1,ort:{id:'goat-pen',von:'betrieb',bio:8},form:{art:'hunde',sie:[{tier:'molar'}]}},
 meute:{t:'Zwei Hunde gegen Harls Meute',h:2,hs:2,ort:WALD,form:{art:'hunde',sie:[{tier:'harl',n:2}]}},
 allein:{t:'Ein Hund gegen zwei',h:1,hs:4,ort:WALD,form:{art:'hunde',sie:[{tier:'harl',n:2}]}},
 mann:{t:'Mann gegen Hund',n:1,q:1,ort:WIESE,form:{art:'duell',sie:[{tier:'hund',name:'Receipt'}]}},
 mutter:{t:'Mann gegen Mother',n:1,q:3,ort:WALD,form:{art:'duell',sie:[{tier:'mother'}]}},
 odo:{t:'Odo, zwei Gap Teeth und Molar',n:3,q:1,ort:{id:'dorf',von:'karte'},form:{art:'gruppe',sie:[{boss:'zahnlos'},GAP,{tier:'molar'}]}},
 huette:{t:'Harl mit halber Meute',n:2,q:3,ort:WALD,form:{art:'gruppe',sie:[{boss:'saujaeger'},{tier:'harl',n:1}]}},
 wald:{t:'Allein gegen Harl und zwei Hunde',n:1,q:5,ort:WALD,form:{art:'gruppe',sie:[{boss:'saujaeger'},{tier:'harl',n:2}]}},
 wette:{t:'Die Wette in drei Runden',n:1,q:3,h:1,hs:2,hahn:2,ort:{id:'strand',von:'karte',bio:2},form:{art:'wette',sie:[{hahn:{name:'Alibi',stufe:2}},{tier:'hund',name:'Receipt'},{boss:'haken'}]}}
};
var RASSE=['boxer','metzgerhund','schaeferhund','airedale','hovawart'],NAME=['Biscuit','Gravy','Button','Crumb','Pudding'];
function hund(i,saat,stufe){var k=(saat*3+i)%5;return{id:'hund-'+(i+1),name:NAME[k],klasse:'hund',sorte:RASSE[k],seed:saat*131+i*17+1,stufe:stufe,hp:90+(saat+i)%11}}
function hahn(H,CF,saat,st){var R=H.neu(CF,saat*613+5,{rasse:H.waehle(saat*613+5,{min:st,max:st}),tag:3});return{id:String(R.id),name:R.name,hahn:H.schlank(R,CF)}}
// lab(n, stufe, seed) → Promise<[g …]> Trupp aus dem Kampfkern · o: {schutz, zustand, ohne:['hahn','hund'], geschenkt, q, hs}
function fall(name,saat,lab,A,o){o=o||{};var f=F[name],n=f.n||0,form=JSON.parse(JSON.stringify(f.form)),T={hunde:[],hahn:null,tag:3},i,ohne=o.ohne||[];for(i=0;i<(f.h||0)&&ohne.indexOf('hund')<0;i++)T.hunde.push(hund(i,saat,o.hs==null?f.hs:o.hs));if(f.hahn&&ohne.indexOf('hahn')<0)T.hahn=hahn(G.AT3HAHN,G.CF,saat,f.hahn);
 form.wir={min:n,max:n};form.schutz=o.schutz||[];form.schonen=[];if(o.geschenkt)form.geschenkt=o.geschenkt;form.sie.forEach(function(s){if(s.tier&&s.tier!=='molar'&&s.tier!=='mother')s.seed=9000+saat*41;if(s.hahn)s.hahn.seed=saat*877+11});
 return A.lade().then(function(){return n?lab(n,o.q==null?f.q:o.q,saat*7+n):[]}).then(function(L){return A.auftrag({id:'bt:'+name+':'+saat,seed:saat*977+3,form:form,kader:L.map(function(g,i){return{pid:i+1,g:g}}),tiere:T,platz:G.AT3BOSSKAMPF.platz(f.ort,{seed:saat*7919}),welt:563520})})}
var P={F:F,fall:fall,hund:hund,hahn:hahn};G.AT3BOSSTIERPROBE=P;if(typeof module!=='undefined'&&module.exports)module.exports=P;
if(!G.document)return;
var V='2133fbb4',$=function(i){return document.getElementById(i)},saat=1,A=G.AT3BOSSTIER,lab=function(n,q,s){return G.AT3Kampf.erzeuge({seed:s,teams:{blau:{art:'human',n:n,stufe:q},rot:{art:'human',n:1,stufe:1}}},'',V).then(function(T){return T.blau.map(function(e){return e.kaempfer.g})})};
P.auftrag=function(name,s,o){return fall(name,s,lab,A,o)};
if(!$('form'))return;
Object.keys(F).forEach(function(k){$('form').add(new Option(F[k].t,k))});
function zeile(e){return e.einheiten.map(function(u){return(u.team?'  ':'▸ ')+u.name+': '+(u.tot?'tot':u.weg?'weggelaufen':u.unten||u.aufgabe?'am Boden':'steht')+', '+u.leben+' %'}).join('\n')}
function lauf(f){$('aus').textContent='…';P.auftrag($('form').value,saat,$('ohne').value?{ohne:$('ohne').value.split(',')}:{}).then(f).then(function(e){$('aus').textContent=({sieg:'Gewonnen',verloren:'Verloren',rueckzug:'Zurückgezogen'})[e.ausgang]+(e.stand?' · '+e.stand.join(' : '):'')+' · '+e.zeit+' s\n'+(e.runden?e.runden.map(function(r){return r.wir+' gegen '+r.sie+': '+(r.sieger?'verloren':'gewonnen')+(r.kampflos?' (kampflos)':'')}).join('\n'):zeile(e))}).catch(function(e){$('aus').textContent='Fehler: '+(e&&e.message||e)})}
$('los').onclick=function(){lauf(function(a){return A.oeffne(a,{v:V})})};$('nur').onclick=function(){lauf(function(a){return A.nur(a,V)})};$('neu').onclick=function(){saat++;$('aus').textContent='Kampf '+saat};
})(typeof self!=='undefined'?self:globalThis);
