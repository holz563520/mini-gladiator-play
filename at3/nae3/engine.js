// Testseite, kein Import im Spiel. Eine Warteschlange pro Studio.
globalThis.AudioEngine=(()=>{
 const url=new URL('worker.js',document.currentScript.src),cache=new Map(),queue=[];
 let worker,job,serial=0,bytes=0,hits=0,enabled=true,idle,deadline;
 function drop(){clearTimeout(deadline);clearTimeout(idle);worker?.terminate();worker=null}
 function stop(force=false){if(!force&&!job&&!queue.length)return;
  drop();if(job)queue.push(job);job=null;
  for(const item of queue.splice(0))item.reject(new DOMException('Abgebrochen','AbortError'));
 }
 function finish(r){
  clearTimeout(deadline);
  const a=job;job=null;
  if(r.error)a.reject(Error(r.error));
  else{
   const n=r.data.byteLength+(r.right?.byteLength||0)+a.key.length*2;
   if(n<1800000&&a.key.length<16000&&!r.fallback&&a.p.cache!==false){
    if(cache.has(a.key)){bytes-=cache.get(a.key).n;cache.delete(a.key)}while(bytes+n>6000000||cache.size>=12){const k=cache.keys().next().value;bytes-=cache.get(k).n;cache.delete(k)}
    cache.set(a.key,{n,r});bytes+=n;
   }
   a.resolve({...r,elapsed:performance.now()-a.start});
  }
  idle=setTimeout(drop,45000);pump();
 }
 function pump(){
  if(job||!queue.length)return;
  clearTimeout(idle);job=queue.shift();
  if(!worker){
   worker=new Worker(url);
   worker.onmessage=e=>{if(e.data.id===job?.id)finish(e.data)};
   worker.onerror=e=>{drop();finish({error:e.message||'Worker nicht verfügbar'})};
  }
  deadline=setTimeout(()=>{drop();finish({error:'Zeitlimit'})},45000);
  try{worker.postMessage({...job.p,id:job.id})}catch(e){finish({error:e.message})}
 }
 function render(p){
  if(!enabled)return Promise.reject(Error('Ton aus'));
  const key=JSON.stringify(p),v=cache.get(key);
  if(v){hits++;cache.delete(key);cache.set(key,v);return Promise.resolve({...v.r,cached:true,elapsed:0})}
  return new Promise((resolve,reject)=>{
   if(queue.length>=20)return reject(Error('Warteschlange voll'));
   queue.push({p,key,resolve,reject,id:++serial,start:performance.now()});
   queue.sort((a,b)=>(b.p.priority||0)-(a.p.priority||0));pump()
  })
 }
 async function* stream(p){
  const sections=String(p.text||'').match(/[^.!?]+[.!?]*/g)||[];
  let offset=0,i=0;
  for(const sentence of sections){
   for(const text of sentence.match(/.{1,420}(?:\s|$)|.{1,420}/gs)||[]){
    if(!text.trim())continue;
    const r=await render({...p,text,seed:((p.seed||0)+i++)>>>0});
    yield {...r,offset};offset+=r.dur
   }
  }
 }
 return {render,stream,stop,clear(){stop(true);cache.clear();bytes=0},sound(v){enabled=v;if(!v)this.clear()},stats:()=>({bytes,hits,queued:queue.length,worker:!!worker})}
})();
