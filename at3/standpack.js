// WAS DIE DATEI TUT: Kompakter Spielstand für Arena Theory 3.0 (SB9). Packt den Zustand des Weltkerns zum Speichern: lange Base64-Felder (Reisen, Routen,
// Byte-Felder anderer Teile) werden als echte Bytes abgelegt, der Rest bleibt JSON, beides zusammen wird komprimiert (deflate, wo CompressionStream da ist).
// Beim Laden entsteht daraus genau derselbe Zustand wie vorher (jedes Base64-Feld wieder als derselbe Text), darum ändert sich in keinem Spielteil etwas.
// Kerne: zerlegen + packen laufen im Weltkern (weltkern.js „stand“ mit pack), auf dem Hauptkern nur entpacken beim Laden (einmal) und nichts beim Speichern.
// Form der Bytes vor dem Komprimieren: „AT3P“, Fassung 1, Textlänge (u32 LE), JSON-Text (UTF-8), Byteblock; Platzhalter im JSON {"$B64":[Lage, Länge]}.
// Prüfsumme FNV-1a über die gespeicherten Bytes (gleiche Zahlen wie spielstand.js pruefsumme über Text). Ohne CompressionStream: Bytes ungepackt (z = '').
// Notausschalter: ?sb9=0 (spielstand.js fragt nicht nach dem Packen, Spielstand wie vorher als ein Text).
(function(root){
'use strict';
var MAGIC=[65,84,51,80], FASSUNG=1, MIN=1024, B64=/^[A-Za-z0-9+/]+={0,2}$/;
function fnv(u8){var h=0x811c9dc5;for(var i=0;i<u8.length;i++){h^=u8[i];h=Math.imul(h,0x01000193)}return('0000000'+(h>>>0).toString(16)).slice(-8)}
function ab(s){var t=root.atob?root.atob(s):Buffer.from(s,'base64').toString('binary'),u=new Uint8Array(t.length);for(var i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return u}
function zu(u8){var s='',C=8192;for(var i=0;i<u8.length;i+=C)s+=String.fromCharCode.apply(null,u8.subarray(i,i+C));return root.btoa?root.btoa(s):Buffer.from(s,'binary').toString('base64')}
// Exakt umkehrbar, wenn die Füllbits vor '=' null sind (so schreibt btoa; atob liest auch andere, die kämen anders zurück)
var ALPH='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function genau(v){var n=v.length,q=v.charCodeAt(n-2)===61?2:v.charCodeAt(n-1)===61?1:0;if(!q)return true;var c=ALPH.indexOf(v.charAt(n-1-q));return q===2?(c&15)===0:(c&3)===0}
function utf8(s){return new TextEncoder().encode(s)}
function text(u8){return new TextDecoder().decode(u8)}

// Synchron (an der Tickgrenze, gleich nach kern.stand): Zustand → rohe Bytes. Nur Felder, die exakt zurückkommen, werden zu Bytes.
function zerlegen(st){var teile=[],lage=0;
 var t=JSON.stringify(st,function(k,v){if(typeof v!=='string'||v.length<MIN||v.length%4||!B64.test(v))return v;var b;try{b=ab(v)}catch(e){return v}
  if(!genau(v))return v;teile.push(b);var p=[lage,b.length];lage+=b.length;return{$B64:p}});
 var tx=utf8(t),out=new Uint8Array(9+tx.length+lage),o=0;out.set(MAGIC,0);out[4]=FASSUNG;
 new DataView(out.buffer).setUint32(5,tx.length,true);out.set(tx,9);o=9+tx.length;for(var i=0;i<teile.length;i++){out.set(teile[i],o);o+=teile[i].length}
 return out}
function strom(u8,art,richtung){var C=richtung?root.CompressionStream:root.DecompressionStream;return new Response(new Blob([u8]).stream().pipeThrough(new C(art))).arrayBuffer().then(function(b){return new Uint8Array(b)})}
function kannPacken(){return typeof root.CompressionStream==='function'&&typeof root.DecompressionStream==='function'&&typeof Response==='function'&&typeof Blob==='function'}
// Asynchron: rohe Bytes → {bytes, z, pruef}
function packen(roh){var z=kannPacken()?'deflate':'';
 return(z?strom(roh,z,1).catch(function(){z='';return roh}):Promise.resolve(roh)).then(function(b){return{bytes:b,z:z,pruef:fnv(b)}})}
// Laden: gespeicherte Bytes → Zustand (wirft bei Fehlern)
function entpacken(bytes,z){return(z?strom(bytes,z,0):Promise.resolve(bytes)).then(function(u){
 if(u.length<9||u[0]!==MAGIC[0]||u[1]!==MAGIC[1]||u[2]!==MAGIC[2]||u[3]!==MAGIC[3]||u[4]!==FASSUNG)throw new Error('pack form');
 var n=new DataView(u.buffer,u.byteOffset,u.byteLength).getUint32(5,true);if(9+n>u.length)throw new Error('pack length');var blk=u.subarray(9+n),max=blk.length;
 return JSON.parse(text(u.subarray(9,9+n)),function(k,v){if(v&&typeof v==='object'&&!Array.isArray(v)&&Array.isArray(v.$B64)){var p=v.$B64;
  if(p.length!==2||!(p[0]>=0)||!(p[1]>0)||p[0]+p[1]>max)throw new Error('pack field');return zu(blk.subarray(p[0],p[0]+p[1]))}return v})})}

var API={zerlegen:zerlegen,packen:packen,entpacken:entpacken,fnv:fnv,kannPacken:kannPacken,FASSUNG:FASSUNG};
root.AT3STANDPACK=API;if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof self!=='undefined'?self:typeof globalThis!=='undefined'?globalThis:this);
