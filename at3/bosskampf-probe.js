// WAS DIE DATEI TUT: Übungskämpfe für die Kampfformen der Bosse (BOSSE_FAHRPLAN.md BO4a): fertige Formen je Fall, für die Probeseite bosskampf-probe.html und die Tests at3-bo4a.cjs, at3-bo4a-browser.cjs. Kein Spielstand.
(function(G){
'use strict';
var GAP={bande:2,stufe:0,namen:['Gappy Tom','Gappy Jill'],waffen:['club']},REG={bande:5,stufe:0,namen:['Long Tom','Widow Kegg','Quiet Bert','Old Sipper','Loud Meg'],waffen:['club']};
// n = eigene Leute, q = ihre Stufe, ort wie aus bossquest.ort(), form ohne schutz; eigen = Kennung des Manns auf der Gegenseite, gefesselt ebenso (99)
var F={
 duell:{t:'Duell',n:1,q:1,ort:{id:'steppe',von:'karte',bio:4},form:{art:'duell',sie:[{boss:'zahnlos'}]}},
 rasend:{t:'Duell, Boss rasend',n:1,q:2,ort:{id:'grasland',von:'karte',bio:13},form:{art:'duell',sie:[{boss:'zahnlos'}],zustand:{rasend:1}}},
 gift:{t:'Duell, giftiger Dolch',n:1,q:3,ort:{id:'busch',von:'karte',bio:15},form:{art:'duell',sie:[{boss:'giftmischerin'}],zustand:{gift:1}}},
 gruppe:{t:'Gruppe',n:3,q:1,ort:{id:'wald',von:'karte',bio:5},form:{art:'gruppe',sie:[{boss:'zahnlos'},GAP]}},
 wellen:{t:'Zwei Wellen',n:3,q:3,ort:{id:'gasse',von:'karte'},form:{art:'wellen',sie:[{bande:3,stufe:1,waffen:['club','dagger'],namen:['Rag Pete','Rag Moll','Rag Finn']},{bande:1,stufe:1,waffen:['spear'],namen:['Rag Ida']},{boss:'bettelkoenig'}],welle:[3,2]}},
 faust:{t:'Faustkampf, danach Berta',n:5,q:1,ort:{id:'dorf',von:'karte'},form:{art:'faust',sie:[REG,{boss:'wirtin'}],welle:[5,1]}},
 faustpur:{t:'Nur Faustkampf',n:5,q:1,ort:{id:'dorf',von:'karte'},form:{art:'faust',sie:[REG]}},
 eigen:{t:'Eigener Mann drüben',n:3,q:3,eigen:1,ort:{id:'sumpf',von:'karte',bio:6},form:{art:'gruppe',sie:[{boss:'rattenfaenger'},{bande:2,stufe:1,waffen:['club','short'],namen:['Pied Paul','Pied Peg']},{eigen:99}]}},
 angebissen:{t:'Boss angebissen',n:2,q:2,ort:{id:'sumpf',von:'karte',bio:6},form:{art:'gruppe',sie:[{boss:'rattenfaenger'},{bande:1,stufe:1,waffen:['club'],namen:['Pied Paul']}],zustand:{angebissen:1}}},
 gefesselt:{t:'Gefesselter am Block',n:4,q:4,gefesselt:1,ort:{id:'markt',von:'karte'},form:{art:'gruppe',sie:[{boss:'scharfrichter'},{bande:4,stufe:2,waffen:['short','spear','mace'],namen:['Tidy','Noose','Bucket','Basket'],schwer:1}],zustand:{gefesselt:[99]}}},
 karawane:{t:'Karawane',n:3,q:2,strasse:1,ort:{id:'grasland',von:'karte',bio:13},form:{art:'gruppe',sie:[{bande:2,stufe:1,waffen:['club','short'],namen:['Carter Wat','Carter Joan']},{bande:2,stufe:1,waffen:['spear'],schild:1,namen:['Guard One','Guard Too']}],karawane:{wagen:1,ochsen:[{sorte:'maremmana',name:'Barrel'}]}}},
 ueberfall:{t:'Überfall auf den Betrieb',n:4,q:2,ort:{id:'goat-pen',von:'betrieb',bio:8},form:{art:'gruppe',sie:[{bande:4,stufe:1,waffen:['club','spear','short'],namen:['Goatherd Bill','Billy','William','The Other Bill']}]}}
};
// lab(n, stufe, seed) → Promise<[g …]> Trupp aus dem Kampfkern
function fall(name,saat,lab,A,o){o=o||{};var f=F[name],n=o.n||f.n,q=o.q==null?f.q:o.q;return A.lade().then(function(){return lab(n+1,q,saat*7+n)}).then(function(L){
 var form=JSON.parse(JSON.stringify(f.form)),K=L.slice(0,n).map(function(g,i){return{pid:i+1,g:g}}),extra={pid:99,g:L[n]};form.wir={min:n,max:n};form.schutz=o.schutz||[];form.schonen=o.schonen||[];if(o.zustand)form.zustand=Object.assign(form.zustand||{},o.zustand);
 return A.auftrag({id:'bp:'+name+':'+saat,seed:saat*977+3,form:form,kader:K,per:function(p){return p===99?extra:null},platz:A.platz(f.ort,{seed:saat*7919,strasse:f.strasse,uhr:o.uhr}),welt:563520})})}
var P={F:F,fall:fall};G.AT3BOSSPROBE=P;if(typeof module!=='undefined'&&module.exports)module.exports=P;
if(!G.document)return;
var V='4036a7cb',$=function(i){return document.getElementById(i)},saat=1,A=G.AT3BOSSKAMPF,lab=function(n,q,s){return G.AT3Kampf.erzeuge({seed:s,teams:{blau:{art:'human',n:n,stufe:q},rot:{art:'human',n:1,stufe:1}}},'',V).then(function(T){return T.blau.map(function(e){return e.kaempfer.g})})};
P.lab=lab;P.auftrag=function(name,s,o){return fall(name,s,lab,A,o)};
if(!$('form'))return;
Object.keys(F).forEach(function(k){$('form').add(new Option(F[k].t,k))});
function lauf(f){$('aus').textContent='…';P.auftrag($('form').value,saat,$('schutz').checked?{schutz:[1,2,3,4,5,99]}:{}).then(f).then(function(e){$('aus').textContent=({sieg:'Gewonnen',verloren:'Verloren',rueckzug:'Zurückgezogen'})[e.ausgang]+' · '+e.zeit+' s · Wellen '+e.wellen+'\n'+e.einheiten.map(function(u){return(u.team?'  ':'▸ ')+u.name+': '+(u.tot?'tot':u.unten?'am Boden':'steht')+', '+u.leben+' %'}).join('\n')}).catch(function(e){$('aus').textContent='Fehler: '+(e&&e.message||e)})}
$('los').onclick=function(){lauf(function(a){return A.oeffne(a,{v:V})})};$('nur').onclick=function(){lauf(function(a){return A.nur(a,V)})};$('neu').onclick=function(){saat++;$('aus').textContent='Kampf '+saat};
})(typeof self!=='undefined'?self:globalThis);
