'use strict';
// WAS DIE DATEI TUT: Kampf-Editor-Anschluss für ST7e2 (stier-kampf.html, Reiter Nahaufnahmen): „Ebenen und Bildfolgen“: Ebenen einer Schlüsselhaltung ansehen, Bildfolgen als ZIP speichern (dist/stier-ebenen.js).
(()=>{
const M=window.MG,K=window.STIER?.K,TS=window.TIER_SHOTS,E=TS?.EBENEN,$=id=>document.getElementById(id),ED=window.STIER_KAMPF_ED;if(!M||!K||!E||!ED||!$('ebArt'))return;
let busy=false;const info=t=>{$('ebInfo').textContent=t;};
E.FAELLE.forEach(([n],i)=>$('ebArt').add(new Option(n,i)));
// Nahaufnahme aus der Galerie: Mann und Stier des aufgebauten Kampfs, der Kampf selbst bleibt unverändert
function neu(){const b=M.s.battle;if(!b)return null;const B=b.actors.find(a=>a.stier),V=b.actors.find(a=>!a.stier&&a.g?.equipment||!a.stier&&a.g?.enemyGear);if(!B||!V)return null;const o=E.FAELLE[+$('ebArt').value][1];return TS.make({victim:V,bull:B,preview:true,...(o.kind==='stamp'?{helm:K.helmMat(V),n:1}:{}),...o});}
function liste(){const e=neu(),s=$('ebKey'),alt=s.value;s.length=0;if(!e)return;for(const [n,t] of E.keys(e))s.add(new Option(n+' ('+t.toLocaleString('de-DE')+' s)',n));if([...s.options].some(o=>o.value===alt))s.value=alt;}
$('ebArt').addEventListener('change',liste);$('ebKey').addEventListener('focus',()=>{if(!$('ebKey').length)liste();});
function bogen(e){const L=E.zerlege(e),N=Object.keys(L),w=L.mann.width,h=L.mann.height,cols=4,n=N.length+1,c=$('ebCanvas'),z=20;c.width=w*cols;c.height=(h+z)*Math.ceil(n/cols);const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#101719';g.fillRect(0,0,c.width,c.height);
 const malt=(i,cv,name)=>{const x=(i%cols)*w,y=((i/cols)|0)*(h+z);for(let yy=0;yy<h;yy+=8)for(let xx=0;xx<w;xx+=8){g.fillStyle=(xx+yy)/8&1?'#2a3436':'#222b2d';g.fillRect(x+xx,y+z+yy,8,8);}g.drawImage(cv,x,y+z);g.fillStyle='#f2d36b';g.font='14px monospace';g.fillText(name,x+4,y+14);};
 N.forEach((k,i)=>malt(i,L[k],(i+1)+' '+k));malt(N.length,E.stapel(L),'alle zusammen');c.hidden=false;return N;}
$('ebZeigen').onclick=()=>{if(busy)return;TS.skip?.();ED.build();M.s.battle.paused=true;liste();const e=neu();if(!e){info('Erst einen Kampf mit einem Mann auf Seite B aufbauen.');return;}const key=$('ebKey').value,t=E.keys(e).find(k=>k[0]===key)?.[1]??0;while(e.t<t&&TS.stepEntry(e,1/60));
 const N=bogen(e);info(E.FAELLE[+$('ebArt').value][0]+', Haltung „'+key+'“: '+N.length+' Ebenen, '+$('ebCanvas').width/4+' Rasterpunkte breit, 2,05 je cm.');};
async function speichern(nurKeys){if(busy)return;busy=true;try{TS.skip?.();ED.build();M.s.battle.paused=true;liste();const e=neu();if(!e){info('Erst einen Kampf mit einem Mann auf Seite B aufbauen.');return;}
  const R=await E.folge(e,{fps:+$('ebFps').value,nurKeys,fort:(i,n)=>info('Zerlege Bild '+i+' von '+n+' …')}),b=await E.packe(R),a=document.createElement('a'),name='stier-'+e.kind+(nurKeys?'-haltungen':'-bildfolge')+'.zip';a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);
  info('Gespeichert: '+name+' ('+R.json.bilder+' Bilder, '+R.json.ebenenVonHintenNachVorn.length+' Ebenen, '+(b.size/1024).toLocaleString('de-DE',{maximumFractionDigits:0})+' KB).');}finally{busy=false;}}
$('ebKeys').onclick=()=>speichern(true);$('ebFolge').onclick=()=>speichern(false);liste();
})();
