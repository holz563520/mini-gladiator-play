// WAS DIE DATEI TUT: Probekämpfe der Prüfseite (pruefen/kampf.html). Würfelt Kämpfer im echten Kampfkern aus und zeigt den Kampf im echten Kampffenster; für „ring“ legt es danach den Boxring aus natur/ring.js darunter (im Spiel macht das erst FS42).
(function(){
'use strict';
if(!window.AT3PRUEF)return;
var V='f82a2e26',D=document,art=(/[?&]kampf=([a-z]+)/.exec(location.search)||[])[1]||'rennen',aus=D.getElementById('aus'),neu=D.getElementById('neu'),nr=0;
// n je Seite, Stufe der Kämpfer, Arena (Klasse, Stufe, Baustoff)
var A={ring:{n:1,q:3,szene:'faust',platz:{klasse:1,stufe:2,stil:'holz'}},sturz:{n:3,q:2,platz:{klasse:1,stufe:2,stil:'stein'}},schwert:{n:2,q:5,waffen:['gladius','long'],platz:{klasse:1,stufe:2,stil:'stein'}},axt:{n:2,q:4,waffen:['axe','doubleaxe'],schild:'roundshield',platz:{klasse:1,stufe:2,stil:'stein'}},faust:{n:1,q:4,platz:{klasse:1,stufe:2,stil:'lehm'}},mut:{n:2,q:3,mut:1,waffen:['gladius','long'],platz:{klasse:1,stufe:2,stil:'stein'}},schritt:{n:2,q:5,waffen:['mace','spear'],platz:{klasse:1,stufe:2,stil:'stein'}}/* FS17 */,rennen:{n:6,q:3,platz:{klasse:2,stufe:3,stil:'stein'}},sand:{n:2,q:3}}[art];
var SAND=[{klasse:1,stufe:2,stil:'lehm'},{klasse:1,stufe:3,stil:'holz'},{klasse:2,stufe:5,stil:'stein'}];
function auftrag(){var s=1000+nr*37+Math.floor(Math.random()*30);return window.AT3Kampf.erzeuge({seed:s,teams:{blau:{art:'human',n:A.n,stufe:A.q},rot:{art:'human',n:A.n,stufe:A.q}}},'../',V).then(function(T){
 var seite=function(L,k){return L.map(function(e,i){var g=e.kaempfer.g;if(art==='ring'||art==='faust'){g.enemyGear={weapon:null,secondary:null,shield:null,armor:{}};if(g.equipment)g.equipment={weapon:null,secondary:null,shield:null,armor:{}}}if(A.mut){/* FS34: blau sind Neulinge, rot die Stärkeren */var v=k==='b'?34:66;[g.stats,g.moves,g.mastery].forEach(function(o){for(var x in o||{})if(typeof o[x]==='number')o[x]=v})}if(A.waffen){var st=function(id,kind,def){return{id:id,kind:kind,def:def,q:3,durability:130,maxDurability:130,up:{sharp:0,durable:0,balance:0,penetration:0}}};g.role='Soldat';g.enemyGear=Object.assign({},g.enemyGear,{weapon:null,secondary:st('pw'+k+i,'weapon',A.waffen[i%2]),shield:i%2?null:st('ps'+k+i,'shield',A.schild||'scutum')})}
  return{kind:'human',key:k+i,row:g.role==='Fernkämpfer'?'back':'front',g:g}})};
 var a={id:'pruef-'+art+'-'+s,seed:s,spec:{title:'',blue:seite(T.blau,'b'),red:seite(T.rot,'r')},platz:Object.assign({spiele:3,seed:5+nr},A.platz||SAND[nr%3])};if(A.szene)a.szene=A.szene;return a})}
// Sobald das Kampffenster steht: Vorstellung überspringen, für „ring“ den Ring darunter legen und beide hineinstellen (im Spiel macht das erst FS42)
function beiKampf(f){var t=Date.now(),z=setInterval(function(){var r=D.querySelector('#at3Kampffenster iframe'),w=r&&r.contentWindow;if(Date.now()-t>90000)return clearInterval(z);
 try{if(!w||!w.MG||!w.MG.s.battle||w.document.getElementById('kfBoot'))return}catch(e){return}clearInterval(z);f(w)},120)}
function vorstellungWeg(w){var t=Date.now(),z=setInterval(function(){if(Date.now()-t>15000||!w.document)return clearInterval(z);var u=w.document.querySelector('[data-mod="skip"]');if(u&&u.getClientRects().length){u.click();clearInterval(z)}},150)}
function ring(w){var M=w.MG,b=M.s.battle,s=w.document.createElement('script');b.obstacles=[];
 b.actors.forEach(function(a){var x=a.team===0||a.team==='blue'||a===b.actors[0]?950:1130,dx=x-a.x,dy=788-a.y;a.x+=dx;a.y+=dy;['baseX','px','prevX','lastX'].forEach(function(k){if(typeof a[k]==='number'&&a[k]>100)a[k]+=dx});['baseY','py','prevY','lastY'].forEach(function(k){if(typeof a[k]==='number'&&a[k]>100)a[k]+=dy})});
 s.src=new URL('../../natur/ring.js?v='+V,location.href).href;s.onload=function(){M.natur.ring.starte({seed:7}).catch(function(e){console.warn('Prüfseite Ring:',e)})};w.document.head.appendChild(s)}
function los(){nr++;neu.hidden=true;aus.textContent='Die Kämpfer kommen …';auftrag().then(function(a){beiKampf(function(w){if(art==='ring')ring(w);vorstellungWeg(w)});return window.AT3Kampf.fenster(a,{basis:'../',v:V})}).then(function(){aus.textContent='Der Kampf ist vorbei.';neu.hidden=false},function(e){aus.textContent=/cancel|abbruch|abgebrochen/i.test(e&&e.message||'')?'Kampf geschlossen.':'Das hat nicht geklappt: '+(e&&e.message||e);neu.hidden=false})}
neu.onclick=los;window.AT3PRUEFKAMPF={los:los};los();
})();
