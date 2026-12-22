// WAS DIE DATEI TUT: Prüffälle für den Kampf der Nachtarbeit (NA11, NACHTARBEIT_FAHRPLAN.md): baut ohne Welt und Spielstand die Antwort, die sonst kern.nacht() gibt (nachtzug.js, Stand 5 oder 6), dazu erfundene Leute.
// Nur für die Probeseite nachtkampf-probe.html, tools/na-kampf.cjs und tests/at3-na11*.cjs, nie im Spiel. fall({art, stil, stand, gegner, stadtwache, garnison, ort:'raum'|'gasse', laut:3|4, ue, seed, kader, dach}) → {nacht, leute}.
(function(G){
'use strict';
var NAMEN=['Marcus Vell','Livia Vell','Titus Orn','Drusa Pell','Quint Sabbo','Hesper Lune','Otho Brand','Vesna Kirr','Galen Moss','Petra Dunn','Silas Wex','Nerva Holt'];
function fall(o){o=o||{};var NR=G.AT3NACHTREGELN,n=o.gegner==null?5:o.gegner,sw=o.stadtwache|0,ga=o.garnison==null?4:o.garnison,gasse=o.ort==='gasse',seed=(o.seed>>>0)||1,g=gasse&&!o.laut?3:o.laut||3,L=[],leute={},namen={},stadt=[],i,nr=100;
 function wer(art,stand){var k=nr++;namen[k]=art==='stadtwache'?'Watchman '+(k-99):NAMEN[(k-100+seed)%NAMEN.length];leute[k]={k:7,nr:k,alter:19+(k*13+seed*7)%48,stand:stand,kultur:1+k%5,vor:k%9,fam:k%7,zug:k%6,laster:k%12,name:namen[k]};return{art:art,nr:k}}
 var ziel=wer('ziel',o.stand||6),haus=[],wache=[];for(i=1;i<n-sw;i++)(i<=Math.floor((n-sw)/5)?wache:haus).push(wer(i<=Math.floor((n-sw)/5)?'wache':'haus',2));for(i=0;i<ga;i++)stadt.push(wer('stadtwache',2).nr);
 var h={k:7,nr:100,name:namen[100],ort:'Port Maudlin',stand:o.stand||6,id:'domus',q:seed,stil:o.stil||'marble',biom:'grassland',skulls:3,wachsam:0,schloss:[45,45],ohren:45,gasse:45,ziel:1,wachen:wache.length,stadtwache:ga,stadt:stadt,wache:wache.map(function(e){return e.nr}),namen:namen,
  raeume:[{art:'vorhalle',tuer:1,schlaefer:haus.slice(2).map(function(e){return e.nr}),truhen:0},{art:o.art||'schlafzimmer',tuer:1,schlaefer:haus.slice(0,2).map(function(e){return e.nr}),truhen:2}],beute:[{gold:80,waren:[],stueck:null},{gold:40,waren:[],stueck:null}]};
 L=gasse?stadt.map(function(x){return{art:'stadtwache',nr:x}}):[ziel].concat(wache,haus,stadt.slice(0,sw).map(function(x){return{art:'stadtwache',nr:x}}));
 var ids=o.kader.map(function(k){return k.pid}),N=NR.neu(h,o.kader.map(function(k){return{id:k.pid,w:NR.werte(k.g)}}),seed);N.n=3;N.z.r=1;N.z.q=0;N.z.g=g;N.z.w=1;N.z.ue=o.ue?1:0;N.z.tb=1;N.z.tn=1;
 if(gasse){if(o.dach){N.h.raeume[0].art='treppe';h.raeume[0].art='treppe';N.z.g=4;var W=NR.wege(N).filter(function(w){return w.id==='dach'})[0];N.p=[[W.wer,'f',W.p,0]]}N.z.aus='gestellt';N.z.ort='gasse'}else{N.z.aus='kampf';N.z.ort='raum'}
 return{nacht:{n:1,st:gasse?6:5,q:'probe'+seed,k:7,nr:100,name:h.name,ort:h.ort,wie:'',ids:ids,haus:h,N:N,kampf:{i:N.n,seed:(Math.imul(seed,2654435761)>>>0)||1,ort:gasse?'gasse':'raum',raum:1,ids:ids,gegner:L},kader:o.kader},leute:leute}}
// Eigene Leute aus dem Kampfkern (KK.erzeuge) als Kader: der Erste ist Assassine
function kader(T){return T.map(function(x,i){var k=x.kaempfer||x,g=JSON.parse(JSON.stringify(k.g));return{pid:11+i,gv:0,g:g,her:null,geb:null,hp:100}})}
var P={fall:fall,kader:kader};G.AT3NACHTPROBE=P;if(typeof module!=='undefined'&&module.exports)module.exports=P;
})(typeof self!=='undefined'?self:globalThis);
