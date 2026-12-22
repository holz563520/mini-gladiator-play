'use strict';
// The existing request and response remain synchronous inside this worker.
// Only explicit numeric priorities opt into the bounded waiting queue.
self.window=self;
const V=self.location.search||'';
importScripts('stimme-en-lex.js'+V,'stimme-en.js'+V);
let lexKey='',bytes=0;
const cache=new Map(),budget=2*1024*1024,queue=[];
function cacheKey(text,voice,opt){
 // Never coalesce random lines, non-scalar controls, or ambiguous JSON values.
 if(!Number.isFinite(opt.seed)||typeof text!=='string'||typeof voice!=='string')return;
 if(!Object.values(opt).every(x=>typeof x==='string'||typeof x==='boolean'||
    (Number.isFinite(x)&&!Object.is(x,-0))))return;
 const k=JSON.stringify([text,voice,opt]);
 if(k.length<=2048)return k;
}
// Zusatz des Spiels (22.12.2026, nicht in Astra): laut = Ziel-Lautheit in dB (RMS der lauten Stellen). Hebt Verständlichkeitsband an, verdichtet
// leise Silben und begrenzt weich, damit der Erzähler in Filmen über Lied und Lärm liegt. Rechnet nur hier im Hintergrundkern.
function lauter(x,sr,ziel){
 for(const [f,g,q] of [[1800,4,.8],[3200,3,.9]]){const A=10**(g/40),o=2*Math.PI*f/sr,a=Math.sin(o)/2/q,c=Math.cos(o),n=1+a/A,b0=(1+a*A)/n,b1=-2*c/n,b2=(1-a*A)/n,a2=(1-a/A)/n;let x1=0,x2=0,y1=0,y2=0;
  for(let i=0;i<x.length;i++){const v=x[i],y=b0*v+b1*x1+b2*x2-b1*y1-a2*y2;x2=x1;x1=v;y2=y1;y1=y;x[i]=y;}}
 const auf=1-Math.exp(-1/(.004*sr)),ab=1-Math.exp(-1/(.09*sr));let h=0,m=0;for(let i=0;i<x.length;i++)m=Math.max(m,Math.abs(x[i]));if(!m)return;const s=.18*m;
 for(let i=0;i<x.length;i++){const v=Math.abs(x[i]);h+=(v>h?auf:ab)*(v-h);if(h>s)x[i]*=(s/h)**.6;}
 const F=sr*.05|0,e=[];for(let i=0;i+F<=x.length;i+=F){let q=0;for(let j=i;j<i+F;j++)q+=x[j]*x[j];e.push(q/F);}e.sort((a,b)=>b-a);const k=Math.max(1,e.length>>1);let q=0;for(let i=0;i<k;i++)q+=e[i];
 const g=10**(ziel/20)/Math.sqrt(q/k||1);for(let i=0;i<x.length;i++){const v=x[i]*g,a=Math.abs(v);x[i]=a<=.6?v:Math.sign(v)*(.6+.24*Math.tanh((a-.6)/.24));}
}
function answer({id,text,voice,seed,opt,lex,accent,laut}){
 try{
  const S=self.StimmeEN,key=lex?JSON.stringify(lex):'';
  if(key!==lexKey){S.setLexicon(lex||{});lexKey=key;cache.clear();bytes=0;}
  const options={...opt};
  if(seed!=null)options.seed=seed;
  if(!options.accent&&accent)options.accent=accent;
  const k=laut==null?cacheKey(text,voice,options):undefined,hit=cache.get(k);
  if(hit){
   cache.delete(k);cache.set(k,hit);
   const data=hit.data.slice();
   self.postMessage({id,data,dur:hit.dur,mouth:hit.mouth,sr:hit.sr},[data.buffer]);
   return;
  }
  const {data,dur,mouth,sr}=S.render(text,voice,options);
  if(laut!=null)lauter(data,sr,laut);
  if(k){
   const cost=data.byteLength+mouth.length*64+2*k.length+256;
   if(cost<=budget/2){
    while(bytes+cost>budget||cache.size>=16){
     const oldest=cache.keys().next().value;
     bytes-=cache.get(oldest).cost;cache.delete(oldest);
    }
    cache.set(k,{data:data.slice(),dur,mouth,sr,cost});bytes+=cost;
   }
  }
  self.postMessage({id,data,dur,mouth,sr},[data.buffer]);
 }catch(err){self.postMessage({id,error:String(err)});}
}
function drain(){
 if(queue.length)answer(queue.shift());
 if(queue.length)setTimeout(drain,0);
}
self.onmessage=({data:m})=>{
 if(m?.cancelId!=null){
  const i=queue.findIndex(q=>q.id===m.cancelId);
  if(i>=0)self.postMessage({id:queue.splice(i,1)[0].id,error:'cancelled'});
  return;
 }
 if(!Number.isFinite(m?.priority))return answer(m||{});
 queue.push(m);queue.sort((a,b)=>b.priority-a.priority);
 if(queue.length>32)self.postMessage({id:queue.pop().id,error:'queue full'});
 if(queue.length===1)setTimeout(drain,0);
};
