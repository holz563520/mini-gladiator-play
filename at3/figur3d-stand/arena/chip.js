// WAS DIE DATEI TUT: KD4a: malt die 3D-Fighting-Pit mit dem Grafikchip (WebGL2). Das Feste liegt als fertige Tonkarte mit Nähe auf dem Chip und wird nur noch gelesen, die Kämpfer malt chip.js (KD2) hinein, danach kommt alles Bewegte (Publikum, Staub, Feuer, Fahnen) in EINEM Zug.
// Ein Arenapunkt = ein Figurenpunkt = ein Punkt der Zeichenfläche; vergrößert wird erst beim Anzeigen, ohne Weichzeichnen. Schatten und Feuerschein verschieben nur den gemalten Ton. Schatten fallen nach rechts vorn, wie der Schatten der Wände.
// const C=ARCHIP(F3CHIP(cv)); C.lade(bau,volk) · C.sand(stücke) · C.male({b,h,kx,ky,leute,teile,anzahl,t}) · C.lies() → RGBA
(function(){'use strict';const A=ARENA,W=500,ATB=1024;
const VT=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`;
const FT=`#version 300 es
precision highp float;precision highp int;uniform sampler2D AT;uniform ivec2 ort;void main(){vec4 q=floor(texelFetch(AT,ivec2(gl_FragCoord.xy)+ort,0)*255.+.5);float z=(q.x*256.+q.y)/65535.*1000.-500.;gl_FragDepth=.5-z/2000.;}`;
// Schatten: je Glied eine Kapsel auf dem Boden
const VK=`#version 300 es
layout(location=0)in vec4 p;layout(location=1)in vec2 r;uniform vec2 gr;out vec2 q;flat out vec4 S;flat out vec2 R;void main(){vec2 e=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float m=max(r.x,r.y)+1.;vec2 lo=min(p.xy,p.zw)-vec2(m,m*.5+1.),hi=max(p.xy,p.zw)+vec2(m,m*.5+1.);q=mix(lo,hi,e*.5+.5);S=p;R=r;gl_Position=vec4(q/gr*2.-1.,0,1);}`;
const FK=`#version 300 es
precision highp float;in vec2 q;flat in vec4 S;flat in vec2 R;out vec4 o;void main(){vec2 k=vec2(1,2),a=(floor(q)+.5-S.xy)*k,b=(S.zw-S.xy)*k;float u=clamp(dot(a,b)/max(dot(b,b),.01),0.,1.);if(length(a-b*u)>mix(R.x,R.y,u))discard;o=vec4(1);}`;
const FM=`
uniform sampler2D AR,AT,PAL,SC;uniform ivec2 ort;uniform vec4 feuer[4];
float zA(ivec2 i){vec4 q=floor(texelFetch(AT,i+ort,0)*255.+.5);return(q.x*256.+q.y)/65535.*1000.-500.;}
void main(){ivec2 i=ivec2(gl_FragCoord.xy);figur(i);if(o.a>.5&&!voll(i)){float n=-1e9;for(int d=0;d<4;d++)if(voll(i+D[d]))n=max(n,z(i+D[d]));if(zA(i)>n+1.)o.a=0.;}
 if(o.a>.5)return;ivec4 q=ivec4(texelFetch(AR,i+ort,0)*255.+.5);int t=q.g;if(q.r>1){
  if((q.b&1)==1&&texelFetch(SC,i,0).r>.5)t+=(q.b&2)==2?1:2;
  vec2 p=vec2(i+ort);float m=fract(dot(floor(p),vec2(.5,.25))+.125);for(int k=0;k<4;k++){vec2 v=(p-feuer[k].xy)*vec2(1.,1.35);float d=length(v)/feuer[k].z+m*.34;if(d<1.)t-=d<.5?2:1;}}
 o=vec4(texelFetch(PAL,ivec2(clamp(t,0,7),q.r),0).rgb,1);}`;
const VS=`#version 300 es
layout(location=0)in vec4 p;layout(location=1)in vec2 s;uniform highp sampler2D KA;uniform vec2 gr;uniform ivec2 ort;out vec2 q;out float z;flat out int st;
void main(){int k=int(p.w);vec4 r=texelFetch(KA,ivec2(0,k),0),a=texelFetch(KA,ivec2(1,k),0);vec2 e=vec2(gl_VertexID&1,gl_VertexID>>1);vec2 P=p.xy-vec2(ort)-a.xy+e*r.zw;q=r.xy+e*r.zw;st=int(s.x);z=p.z+(a.y-e.y*r.w)*(s.y>.5?.577:0.);gl_Position=vec4(P/gr*2.-1.,-z/1000.,1);}`;
const FSP=`#version 300 es
precision highp float;precision highp int;in vec2 q;in float z;flat in int st;uniform sampler2D AB,PAL;out vec4 o;void main(){vec4 c=texelFetch(AB,ivec2(q),0);int a=int(c.a*255.+.5);if(a==0)discard;o=a<8?vec4(texelFetch(PAL,ivec2(a-1,64+st),0).rgb,1):vec4(c.rgb,1);}`;
window.ARCHIP=function(C){const g=C.g,I=C.intern,PT=I.prog(VT,FT),PK=I.prog(VK,FK),PM=I.prog(I.VS3,I.FS3+FM),PS=I.prog(VS,FSP),hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
 const PAL=I.tex(8,128);let AR,AT,AB,KA,NR={},Z=null;
 const kv=g.createVertexArray(),kb=g.createBuffer(),sv=g.createVertexArray(),sb=g.createBuffer();
 for(const[v,b,n,m]of[[kv,kb,4,2],[sv,sb,4,2]]){g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,b);for(const[i,c,o]of[[0,n,0],[1,m,n]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,c,g.FLOAT,false,24,o*4);g.vertexAttribDivisor(i,1)}}g.bindVertexArray(null);
 const tx=(i,t,l)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(l,i)};
 // Kacheln packen: Publikum im festen Gitter, darunter die kleinen Stücke
 const lade=(bau,volk)=>{const n=bau.b*bau.h,a=new Uint8Array(n*4),t=new Uint8Array(n*4);for(let i=0;i<n;i++){a[i*4]=bau.M[i];a[i*4+1]=bau.G[i];a[i*4+2]=bau.F[i];a[i*4+3]=255;t[i*4]=bau.Z[i]>>8;t[i*4+1]=bau.Z[i]&255;t[i*4+3]=255}AR=I.tex(bau.b,bau.h,a);AT=I.tex(bau.b,bau.h,t);
  const P=new Uint8Array(8*128*4);bau.NAME.forEach((k,i)=>bau.TON[k].forEach((c,j)=>P.set([...hex(c),255],(i*8+j)*4)));volk.stoffe.forEach((R,i)=>R.forEach((c,j)=>P.set([...hex(c),255],((64+i)*8+j)*4)));g.bindTexture(g.TEXTURE_2D,PAL);g.texSubImage2D(g.TEXTURE_2D,0,0,0,8,128,g.RGBA,g.UNSIGNED_BYTE,P);
  const R=[],sp=Math.floor(ATB/volk.b),K=[];let y=Math.ceil(volk.bilder.length/sp)*volk.h,x=0,zh=0;volk.bilder.forEach((d,i)=>{const X=(i%sp)*volk.b,Y=(i/sp|0)*volk.h;R.push([X,Y,volk.b,volk.h,d]);K.push([X,Y,volk.b,volk.h,volk.ax,volk.ay,0,0])});
  for(const k of Object.keys(bau.TEILE).sort((p,q)=>bau.TEILE[q].h-bau.TEILE[p].h)){const e=bau.TEILE[k];if(x+e.b>ATB){x=0;y+=zh;zh=0}R.push([x,y,e.b,e.h,e.d]);NR[k]=K.length;K.push([x,y,e.b,e.h,e.ax,e.ay,0,0]);x+=e.b;zh=Math.max(zh,e.h)}const hoch=y+zh;AB=I.tex(ATB,hoch);for(const[X,Y,b,h,d]of R)g.texSubImage2D(g.TEXTURE_2D,0,X,Y,b,h,g.RGBA,g.UNSIGNED_BYTE,d);
  KA=g.createTexture();g.bindTexture(g.TEXTURE_2D,KA);g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,2,K.length,0,g.RGBA,g.FLOAT,new Float32Array(K.flat()));for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);C2.speicher=(n*8+ATB*hoch*4)/1e6;return NR};
 const sand=L=>{g.bindTexture(g.TEXTURE_2D,AR);for(const q of L)g.texSubImage2D(g.TEXTURE_2D,0,q.x,q.y,q.b,q.h,g.RGBA,g.UNSIGNED_BYTE,q.d)};
 // Schatten eines Mannes: Gelenke auf den Boden geworfen, Licht von links oben
 const KAP=[['becken','brust',8.5,9.5],['brust','kopf',7,7.5],['schulterR','ellbogenR',3.6,3.2],['ellbogenR','handR',3.2,3],['schulterL','ellbogenL',3.6,3.2],['ellbogenL','handL',3.2,3],['huefteR','knieR',5,4.2],['knieR','fussR',4,3.4],['huefteL','knieL',5,4.2],['knieL','fussL',4,3.4]];
 const wurf=(k,kx,ky,aus)=>{const P={};for(const n in k.A){const q=k.ort(k.A[n]),X=q[0]+kx+A.X0,vy=q[1]+ky+A.Y0,Y=vy*A.CH-q[2]*A.SH,ZZ=vy*A.SH+q[2]*A.CH,h=Math.max(0,A.BODEN-Y),b=A.bild(X+h*.5,A.BODEN,ZZ+h*.24);P[n]=[b[0]-kx,b[1]-ky]}for(const[a,b,r,s]of KAP)if(P[a]&&P[b])aus.push(...P[a],...P[b],r,s)};
 const ziel=(b,h,z)=>{if(Z&&Z.b===b&&Z.h===h&&Z.d===z.d)return Z;if(Z){g.deleteFramebuffer(Z.fs);g.deleteFramebuffer(Z.fz);g.deleteTexture(Z.S);g.deleteTexture(Z.E)}const S=I.tex(b,h),E=I.tex(b,h),fs=I.rahmen(S),fz=I.rahmen(E);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,z.d);return Z={b,h,d:z.d,S,E,fs,fz}};
 const C2={g,NR,lade,sand,speicher:0,
 male({b,h,kx,ky,leute,teile,anzahl,t=0,zeigen}){kx=Math.max(0,Math.min(A.B-b,Math.round(kx)));ky=Math.max(0,Math.min(A.H-h,Math.round(ky)));
  const vorher=()=>{g.useProgram(PT.p);tx(0,AT,PT.u.AT);g.uniform2i(PT.u.ort,kx,ky);g.bindVertexArray(I.leer);g.colorMask(false,false,false,false);g.depthFunc(g.ALWAYS);g.drawArrays(g.TRIANGLES,0,3);g.depthFunc(g.LESS);g.colorMask(true,true,true,true)};
  const z=I.rechne({b,h,weite:W,vorher,leute:leute.map(l=>{const q=l.welt?A.bild(...l.welt):[-A.X0,-A.Y0],n=l.welt?A.tiefe(...l.welt):0;return{m:l.m,P:l.P,dreh:l.dreh||0,hoch:30,x:q[0]-kx,y:q[1]-ky,z:n}})}),e=ziel(b,h,z),K=[];for(const l of z.L)wurf(l.k,kx,ky,K);
  g.disable(g.DEPTH_TEST);g.bindFramebuffer(g.FRAMEBUFFER,e.fs);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);if(K.length){g.useProgram(PK.p);g.uniform2f(PK.u.gr,b,h);g.bindVertexArray(kv);g.bindBuffer(g.ARRAY_BUFFER,kb);g.bufferData(g.ARRAY_BUFFER,new Float32Array(K),g.STREAM_DRAW);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,K.length/6)}
  g.bindFramebuffer(g.FRAMEBUFFER,e.fz);g.useProgram(PM.p);const u=PM.u;g.uniform1f(u.weite,W);g.uniform2i(u.gr,b,h);g.uniform2i(u.ort,kx,ky);tx(0,z.A,u.A);tx(1,z.B,u.B);tx(2,z.C,u.C);tx(3,I.TAF,u.F);tx(4,AR,u.AR);tx(5,AT,u.AT);tx(6,PAL,u.PAL);tx(7,e.S,u.SC);
  g.uniform4fv(u.feuer,new Float32Array(A.FACKEL.flatMap(([x,y,zz],i)=>{const q=A.bild(x,y-6,zz);return[q[0],q[1],(zz<20?40:34)+Math.round(Math.sin(t*9+i*2)*1.5+Math.sin(t*23+i)*1.5),0]})));g.bindVertexArray(I.leer);g.drawArrays(g.TRIANGLES,0,3);
  if(anzahl){g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.useProgram(PS.p);g.uniform2f(PS.u.gr,b,h);g.uniform2i(PS.u.ort,kx,ky);tx(0,AB,PS.u.AB);tx(1,PAL,PS.u.PAL);tx(2,KA,PS.u.KA);g.bindVertexArray(sv);g.bindBuffer(g.ARRAY_BUFFER,sb);g.bufferData(g.ARRAY_BUFFER,teile.subarray(0,anzahl*6),g.STREAM_DRAW);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,anzahl);g.disable(g.DEPTH_TEST)}
  if(zeigen){g.bindFramebuffer(g.READ_FRAMEBUFFER,e.fz);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,null);g.blitFramebuffer(0,0,b,h,0,h,b,0,g.COLOR_BUFFER_BIT,g.NEAREST)}},
 lies(){const px=new Uint8Array(Z.b*Z.h*4);g.bindFramebuffer(g.FRAMEBUFFER,Z.fz);g.readPixels(0,0,Z.b,Z.h,g.RGBA,g.UNSIGNED_BYTE,px);const e=g.getError();if(e)throw Error('GL '+e);return px}};return C2};
// ── Laden hinter dem Tor (ID5) ── kleine Aufgaben, je Bild höchstens so viele, wie in die Frist passen. Das Tor geht erst ganz auf, wenn alles liegt
ARCHIP.lader=(C,I,leute,bild)=>{const L=[...new Set(leute.map(l=>l.m))].map(m=>()=>I.mann(m));L.push(()=>bild());let i=0;return{zahl:L.length,fertig:()=>i>=L.length,anteil:()=>i/L.length,stueck(frist=4){const t=performance.now();do{if(i>=L.length)break;L[i++]()}while(performance.now()-t<frist);return performance.now()-t},tor(sekunden,dauer=1.4){return Math.min(sekunden/dauer,i/L.length)}}};
})();
