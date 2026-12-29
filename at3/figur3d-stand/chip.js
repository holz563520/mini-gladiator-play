// WAS DIE DATEI TUT: KD2: malt die 3D-Figuren mit dem Grafikchip (WebGL2, nur RGBA8-Flächen, läuft auch auf Handys). Ein Figurenpunkt = ein Bildpunkt.
// Drei Durchgänge: 1 Netze → je Punkt Stoff, Ton, Teil und Tiefe · 2 Gesicht und Schnalle als ganze Flecken · 3 Krümel weg, innere Kanten, Umriss nur außen, Farbe aus der Farbtafel. Es entstehen nur Töne, die in der Tafel stehen.
// KD4a: weite (halber Tiefenbereich, sonst 200) und vorher (malt vorab in den Tiefenpuffer) nur für arena/chip.js, dazu intern.
// const C=F3CHIP(); C.male({b,h,leute:[{m,P,dreh,hoch,x,y,z}],licht}) → Uint8Array RGBA (oder C.zeige(…) ohne Zurücklesen). m kommt aus F3.baue.
(function(){'use strict';const{TB,BREIT}=F3,TAFEL=2048/* KD9a0: Verwundete haben eigene Zeilen */;
const VS1=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 uv;layout(location=3)in vec3 f;layout(location=4)in vec3 k;layout(location=5)in vec3 t;
uniform float weite;uniform mat4 K[24];uniform highp sampler2D RK;uniform int rock;uniform float deckt;uniform vec4 G[60];uniform vec2 gr;uniform vec3 U7[63];/* KD8g0 */out vec3 N;out vec2 U;out float tief,ho;flat out ivec4 T;
vec3 rockOrt(int j,int z){return texelFetch(RK,ivec2(j,rock+z),0).xyz;}
/* KD8f0: Behang am Gürtel. Zwölf Ketten zu fünf Punkten, dazwischen weich gebogen; c = Kette, r = Glied */
vec3 kette(int i,int r,float f){i=(i+24)%12;return mix(G[i*5+r].xyz,G[i*5+r+1].xyz,f);}
// KD8g0: Tuch des Umhangs, 7 × 9 Knoten im Bildraum, dazwischen weich. p = Spalte, Reihe, Seite; f = Tiefe der Falte und ihre Steigung. Gerechnet in ruestung/umhang.js
vec4 g0(float t){return .5*vec4(-t+2.*t*t-t*t*t,2.-5.*t*t+3.*t*t*t,t+4.*t*t-3.*t*t*t,t*t*t-t*t);}vec4 g1(float t){return .5*vec4(-1.+4.*t-3.*t*t,-10.*t+9.*t*t,1.+8.*t-9.*t*t,3.*t*t-2.*t);}
void tuch(){int i=int(min(p.x,5.)),j=int(min(p.y,7.));float x=p.x-float(i),y=p.y-float(j);vec4 a=g0(x),b=g0(y),c=g1(x),d=g1(y);vec3 P=vec3(0),S=vec3(0),V=vec3(0);for(int r=0;r<4;r++){vec3 z=vec3(0),e=vec3(0);for(int s=0;s<4;s++){vec3 u=U7[clamp(j+r-1,0,8)*7+clamp(i+s-1,0,6)];z+=u*a[s];e+=u*c[s];}P+=z*b[r];S+=e*b[r];V+=z*d[r];}
 vec3 m=normalize(cross(V,S)+vec3(0,0,1e-5));N=cross(V+m*f.z,S+m*f.y)*p.z;P+=m*(f.x+.3*p.z);U=uv;tief=P.z;ho=99.;T=ivec4(int(t.x),int(t.y),int(mod(t.z,16.)),0);gl_Position=vec4(P.x/gr.x*2.-1.,P.y/gr.y*2.-1.,-P.z/(2.*weite),1);}
void main(){if(int(k.x)==41){tuch();return;}if(int(k.x)==45){int i=int(floor(p.x)),r=int(clamp(floor(p.y),0.,3.));float u=p.x-float(i),f1=p.y-float(r),g=G[0].w;vec3 a=kette(i-1,r,f1),b=kette(i,r,f1),c=kette(i+1,r,f1),d=kette(i+2,r,f1);
  vec3 o=b+.5*u*(c-a+u*(2.*a-5.*b+4.*c-d+u*(3.*(b-c)+d-a))),l=normalize(mix(kette(i,r,1.)-kette(i,r,0.),kette(i+1,r,1.)-kette(i+1,r,0.),u)+vec3(0,1e-4,0)),q=mix(c-a,d-b,u);q=normalize(q-l*dot(q,l)+vec3(1e-4,0,0));vec3 m=cross(q,l),P=o+(q*f.x+m*p.z)*g;
  N=q*n.x+l*n.y+m*n.z;U=uv;tief=P.z;ho=99.;T=ivec4(int(t.x),int(t.y),int(mod(t.z,16.)),0);gl_Position=vec4(P.x/gr.x*2.-1.,P.y/gr.y*2.-1.,-(P.z+floor(t.z/16.)*.6)/(2.*weite),1);return;}
 int a=int(k.x),b=int(k.y);vec3 q=p,m=n;if(a==40){/* KD8a0-2: Rock. Das Tuch liegt fertig gerechnet in RK (F3.knochen), hier nur noch lesen und die Richtung aus den Nachbarn */
  int z=int(p.y);q=rockOrt(p.x>.5?48:b,z);m=cross(rockOrt(b,min(z+1,8))-rockOrt(b,max(z-1,0)),rockOrt((b+1)%48,z)-rockOrt((b+47)%48,z));if(p.x>.5)m=vec3(0,-1,0);a=0;b=0;}
 else if(a==42){/* KD8g3: was vor dem Rock hängt. p = Spalte, Zeile (auch dazwischen und darunter), Abstand vom Tuch */
  int j=int(floor(p.x)),z=clamp(int(floor(p.y)),0,7);float u=p.x-float(j),h=p.y-float(z);j=(j+96)%48;int i=(j+1)%48;vec3 A=rockOrt(j,z),B=rockOrt(i,z),C=rockOrt(j,z+1),D=rockOrt(i,z+1);vec3 o=normalize(cross(mix(C,D,u)-mix(A,B,u),mix(B,D,.5)-mix(A,C,.5)));q=mix(mix(A,B,u),mix(C,D,u),h)+o*p.z;m=n;a=0;b=0;}
 q+=f*K[a][1].w;vec3 A=mat3(K[a])*q+K[a][3].xyz,B=mat3(K[b])*q+K[b][3].xyz,P=mix(A,B,k.z);N=mix(mat3(K[a])*m,mat3(K[b])*m,k.z);U=uv;tief=P.z;
 float art=mod(t.z,16.),heb=floor(t.z/16.);ho=(a==11||a==12)?q.y-deckt:99.;T=ivec4(int(t.x),int(t.y),int(art),int(K[a][0].w));
 gl_Position=vec4(P.x/gr.x*2.-1.,P.y/gr.y*2.-1.,-(P.z+heb*.6)/(2.*weite),1);}`;
const FS1=`#version 300 es
precision highp float;precision highp int;in vec3 N;in vec2 U;in float tief,ho;flat in ivec4 T;uniform sampler2D tb;uniform vec3 L;uniform float weite;uniform int basis,figur,streifen;layout(location=0)out vec4 a;layout(location=1)out vec4 b;
void main(){if(ho<0.)discard;ivec4 q=ivec4(texelFetch(tb,ivec2(U),0)*255.+.5);if(q.a==0)discard;int t,k=q.g;
 if((q.b&2)==2){if((streifen>>k&1)==0)q.r=q.b>>2;k=0;}/* KD8a0: Tuchstreifen am Rock, zu schmal für ein ganzes Band: Leder statt Lücken */
 vec3 n=normalize(N);if(n.z<0.)n=T.z>=3?-n:n;float l=dot(n,L);
 if((q.b&1)==1){float s=max(abs(dFdx(U.x)),abs(dFdy(U.y))*.8);if(s>5.)k=0;else if(s>3.6&&k==2)k=1;}
 bool innen=(T.y&127)==10&&n.z<-.05;/* KD8a0-2: Innenseite des Rocks, ein ruhiger Schatten ohne Falten */
 if(k>=16)t=k-16;else if(innen)t=3;
 else if(T.z==3){t=l>.975?0:l>.87?1:l>.64?2:l>.38?3:l>.08?4:l>-.2?5:6;t=clamp(t+(k==1?1:k==2?2:k==3?-1:0),0,6);}
 else{vec3 g=T.z==0?vec3(.08,.31,.88):T.z==1?vec3(-.24,-.04,2.):T.z==2?vec3(-.36,-.24,2.):vec3(-.1,.2,.9);t=l<g.x?3:l<g.y?2:l>g.z?0:1;if(k==3){if(t==1)t=0;}else t=max(t,k==2?3:k==1?2:0);}
 if(T.w>0&&k<16)t=t==0?1+T.w:t+T.w;
 int m=basis+q.r;float z=clamp((tief+weite)/(2.*weite),0.,1.)*65535.;a=vec4(float(m&255),float(t|((m>>8)<<4)),float(T.x),float(T.y))/255.;b=vec4(floor(z/256.),floor(mod(z,256.)),float(figur),255.)/255.;}`;
const VS2=`#version 300 es
layout(location=0)in vec4 p;layout(location=1)in vec4 m;layout(location=2)in vec2 z;uniform vec2 gr;out vec2 q;flat out vec4 M;flat out vec2 Z;void main(){q=p.zw;M=m;Z=z;gl_Position=vec4(p.xy/gr*2.-1.,0,1);}`;
const FS2=`#version 300 es
precision highp float;precision highp int;in vec2 q;flat in vec4 M;flat in vec2 Z;uniform sampler2D tb,A,B;uniform float weite;uniform int basis,figur;out vec4 o;
void main(){vec2 u=floor(q+1e-3);if(u.x<0.||u.y<0.||u.x>=M.z||u.y>=M.w)discard;ivec4 t=ivec4(texelFetch(tb,ivec2(M.xy+u),0)*255.+.5);if(t.a==0)discard;ivec2 i=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(A,i,0)*255.,b=texelFetch(B,i,0)*255.;
 if(b.a<128.||int(b.z+.5)!=figur||(int(a.w+.5)&127)!=int(Z.y))discard;float z=(floor(b.x+.5)*256.+floor(b.y+.5))/65535.*(2.*weite)-weite;if(z<Z.x)discard;int m=basis+t.r;o=vec4(float(m&255),float((t.g-16)|((m>>8)<<4)),0,255)/255.;}`;
const VS3=`#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`;
const FS3=`#version 300 es
precision highp float;precision highp int;uniform sampler2D A,B,C,F;uniform ivec2 gr;uniform float weite;out vec4 o;
const ivec2 D[4]=ivec2[4](ivec2(-1,0),ivec2(1,0),ivec2(0,-1),ivec2(0,1));const vec3 U=vec3(51,55,43)/255.;
ivec4 a(ivec2 i){return ivec4(texelFetch(A,i,0)*255.+.5);}bool da(ivec2 i){return i.x>=0&&i.y>=0&&i.x<gr.x&&i.y<gr.y&&texelFetch(B,i,0).a>.5;}
bool voll(ivec2 i){if(!da(i))return false;int g=a(i).w&127;if(g==8||g==9||g==11)return true;int n=0;for(int d=0;d<4;d++)if(da(i+D[d]))n++;return n>1;}
bool faden(ivec2 i){return(a(i).w&127)==11;}/* KD6h-2: Bogensehne, ein Punkt dünn, bekommt keinen Umriss */
float z(ivec2 i){vec4 b=floor(texelFetch(B,i,0)*255.+.5);return(b.x*256.+b.y)/65535.*(2.*weite)-weite;}
vec3 farbe(int m,int t){return texelFetch(F,ivec2(t,m),0).rgb;}
void figur(ivec2 i){if(!voll(i)){bool r=false;for(int d=0;d<4;d++)if(voll(i+D[d])&&!faden(i+D[d]))r=true;o=r?vec4(U,1):vec4(0);return;}
 ivec4 q=a(i),fl=ivec4(texelFetch(C,i,0)*255.+.5);int m=q.x+((q.y>>4)<<8),t=q.y&15,g=q.w&127;float zi=z(i);int fi=int(texelFetch(B,i,0).z*255.+.5);
 int gl=0,k=0,b=-1;ivec4 N[4];for(int d=0;d<4;d++){N[d]=da(i+D[d])?a(i+D[d]):ivec4(-1);if(N[d].x==q.x&&(N[d].y>>4)==(q.y>>4)){k++;if((N[d].y&15)==t)gl++;}}
 if(gl==0&&k>1)for(int d=0;d<4;d++)for(int e=d+1;e<4;e++)if(N[d].x==q.x&&N[e].x==q.x&&(N[d].y&15)==(N[e].y&15))b=N[d].y&15;if(b>=0)t=b;
 bool kante=false,aussen=false;for(int d=0;d<4;d++){ivec2 j=i+D[d];if(!voll(j))continue;float dz=z(j)-zi;int h=N[d].w&127,fj=int(texelFetch(B,j,0).z*255.+.5);
  if(fj!=fi){if(dz>1.3&&h!=11)aussen=true;continue;}if(g==1&&t<3&&(h==2||h==3)&&abs(dz)<=1.3)t=3;
  if(h==120&&g!=120&&dz>2.2)aussen=true;/* Haar hängt davor: feine Linie wie am Umriss */
  if(N[d].z!=q.z&&dz>(h==g?3.2:1.3)&&N[d].w<128)kante=true;}
 if(aussen){o=vec4(U,1);return;}vec3 c=fl.w>0?farbe(fl.x+((fl.y>>4)<<8),fl.y&15):farbe(m,t);
 if(kante&&distance(c,U)>.01)c=floor(c*255.*(c.r>c.b*1.2?vec3(.64,.6,.56):vec3(.56))+.5)/255.;o=vec4(c,1);}`,FS3M='\nvoid main(){figur(ivec2(gl_FragCoord.xy));}';
window.F3CHIP=(cv=document.createElement('canvas'))=>{const g=cv.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:false,preserveDrawingBuffer:true});if(!g)throw Error('kein WebGL2');
 const prog=(v,f)=>{const p=g.createProgram();for(const[a,s]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(a);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h));g.attachShader(p,h)}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));const u={},n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const k=g.getActiveUniform(p,i).name.replace('[0]','');u[k]=g.getUniformLocation(p,k)}return{p,u}};
 const P1=prog(VS1,FS1),P2=prog(VS2,FS2),P3=prog(VS3,FS3+FS3M),tex=(b,h,d)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,b,h,0,g.RGBA,g.UNSIGNED_BYTE,d||null);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);for(const k of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE);return t};
 const TAF=tex(8,TAFEL),leer=g.createVertexArray(),fv=g.createVertexArray(),fb=g.createBuffer();g.bindVertexArray(fv);g.bindBuffer(g.ARRAY_BUFFER,fb);[[4,0],[4,4],[2,8]].forEach(([n,o],i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,40,o*4)});
 let zeile=1,Z=null;const kennt=new WeakMap(),stat={leute:0,punkte:0};
 const reihen=new WeakMap(),/* KD8h1: neue Spur → Tonbild und verbeultes Netz neu laden, sonst nie */frisch=(q,N)=>{g.bindTexture(g.TEXTURE_2D,q.tb);g.texSubImage2D(g.TEXTURE_2D,0,0,0,TB,TB,g.RGBA,g.UNSIGNED_BYTE,N.tb);beule(q,N)},beule=(q,N)=>{q.stand=N.stand;if(!N.maske||N.V===q.V)return;if(q.vb)g.deleteBuffer(q.vb);else q.v=g.createVertexArray();q.vb=g.createBuffer();g.bindVertexArray(q.v);netzAn(N.V,q.vb);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,q.eb);g.bindVertexArray(null)},netzAn=(V,b)=>{g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,V,g.STATIC_DRAW);[[3,0],[3,3],[2,6],[3,8],[3,11],[3,14]].forEach(([n,o],i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,BREIT*4,o*4)})},
  mann=m=>{let q=kennt.get(m);if(q){if(q.stand!==m.netz.stand)frisch(q,m.netz);return q}const N=m.netz;if(m.vorlage){/* KD4c1: Blut und Blässe */const a=mann(m.vorlage);q={eb:a.eb,V:a.V,stand:N.stand,wstand:N.wstand/* KD9a0 */,v:a.v,n:a.n,sp:a.sp,tb:tex(TB,TB,N.tb),basis:reihen.get(N.farben)??farbreihen(N)};if(N.V!==a.V&&!m.vorlage.narben)beule(q,N);kennt.set(m,q);return q}const v=g.createVertexArray();g.bindVertexArray(v);netzAn(N.V,g.createBuffer());const eb=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,eb);g.bufferData(g.ELEMENT_ARRAY_BUFFER,N.I,g.STATIC_DRAW);g.bindVertexArray(null);
  q={v,eb,V:N.V,n:N.I.length,sp:N.spannen,tb:tex(TB,TB,N.tb),basis:farbreihen(N)};kennt.set(m,q);stat.leute++;stat.punkte+=N.V.length/BREIT;return q},farbreihen=N=>{const n=N.farben.length,D=new Uint8Array(32*n);N.farben.forEach((F,i)=>{for(let k=0;k<8;k++){const c=F[Math.min(k,F.length-1)];D.set([parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),255],(i*8+k)*4)}});if(zeile+n>TAFEL)throw Error('Farbtafel voll');g.bindTexture(g.TEXTURE_2D,TAF);g.texSubImage2D(g.TEXTURE_2D,0,0,zeile,8,n,g.RGBA,g.UNSIGNED_BYTE,D);
  const b=zeile-1;zeile+=n;reihen.set(N.farben,b);return b};
 // KD9a0 (wunden/grundlage.js): nur geänderte Zeilen des Tonbilds nachladen, die Mulden der Wunden liegen in einem eigenen kleinen Netz mit denselben Knochen
 const wunden=(q,N)=>{if(q.wstand!==N.wstand){g.bindTexture(g.TEXTURE_2D,q.tb);const A=N.zeilen,s=q.wstand||0;for(let y=0;y<TB;y++){if(A[y]<=s)continue;let e=y;while(e+1<TB&&A[e+1]>s)e++;g.texSubImage2D(g.TEXTURE_2D,0,0,y,TB,e-y+1,g.RGBA,g.UNSIGNED_BYTE,N.tb.subarray(y*TB*4,(e+1)*TB*4));y=e}q.wstand=N.wstand}
  const w=N.wund;if(!w||N.ohneMulde)return 0;if(q.ws!==w.stand){q.ws=w.stand;if(!q.wv){q.wv=g.createVertexArray();q.wb=[g.createBuffer(),g.createBuffer()]}g.bindVertexArray(q.wv);g.bindBuffer(g.ARRAY_BUFFER,q.wb[0]);g.bufferData(g.ARRAY_BUFFER,w.V,g.STATIC_DRAW);[[3,0],[3,3],[2,6],[3,8],[3,11],[3,14]].forEach(([n,o],i)=>{g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,BREIT*4,o*4)});g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,q.wb[1]);g.bufferData(g.ELEMENT_ARRAY_BUFFER,w.I,g.STATIC_DRAW)}return w.I.length};
 // KD4b Hautton: −1 kreidebleich, 0 wie immer, 1 rot vor Anstrengung, in Sechsteln. Nur drei Zeilen der Farbtafel werden dafür neu geschrieben, und nur, wenn sich der Ton ändert
 const ton=new Map(),haut=(m,q,h)=>{if((ton.get(q.basis)||0)===h)return;ton.set(q.basis,h);for(const[z,F]of F3.hautton(m,h)){const D=new Uint8Array(32);for(let k=0;k<8;k++){const c=F[Math.min(k,F.length-1)];D.set([parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),255],k*4)}g.bindTexture(g.TEXTURE_2D,TAF);g.texSubImage2D(g.TEXTURE_2D,0,0,q.basis+1+z,8,1,g.RGBA,g.UNSIGNED_BYTE,D)}};
 const rahmen=(...t)=>{const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);t.forEach((x,i)=>g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0+i,g.TEXTURE_2D,x,0));g.drawBuffers(t.map((_,i)=>g.COLOR_ATTACHMENT0+i));return f};
 const ziel=(b,h)=>{if(Z&&Z.b===b&&Z.h===h)return Z;if(Z){for(const t of[Z.A,Z.B,Z.C,Z.E])g.deleteTexture(t);for(const f of[Z.f1,Z.f2,Z.f3])g.deleteFramebuffer(f);g.deleteRenderbuffer(Z.d)}const A=tex(b,h),B=tex(b,h),C=tex(b,h),E=tex(b,h),f1=rahmen(A,B),d=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,d);g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,b,h);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d);return Z={b,h,A,B,C,E,d,f1,f2:rahmen(C),f3:rahmen(E)}};
 // KD8a0-2: die Röcke aller Männer in einer kleinen Tafel (49 × 9 Orte je Mann), je Bild einmal hochgeladen
 let RK=null,RKn=0,RKd;const roecke=L=>{g.activeTexture(g.TEXTURE4);if(L.length>RKn){if(RK)g.deleteTexture(RK);RKn=Math.max(L.length,RKn*2,2);RKd=new Float32Array(RKn*9*49*4);RK=g.createTexture();g.bindTexture(g.TEXTURE_2D,RK);g.texImage2D(g.TEXTURE_2D,0,g.RGBA32F,49,RKn*9,0,g.RGBA,g.FLOAT,null);for(const k of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST)}g.bindTexture(g.TEXTURE_2D,RK);L.forEach(({k},i)=>RKd.set(k.rock,i*9*49*4));if(L.length)g.texSubImage2D(g.TEXTURE_2D,0,0,0,49,L.length*9,g.RGBA,g.FLOAT,RKd);g.uniform1i(P1.u.RK,4);g.activeTexture(g.TEXTURE0)/* sonst hängt das nächste Nachladen (KD9a0, KD8h1) sein Tonbild an die Stelle der Röcke */};
 const tx=(i,t,l)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);g.uniform1i(l,i)},LICHT=F3.norm([-.62,-.52,.59])/* von links oben */;
 const rechne=({b,h,leute,licht=LICHT,weite=200,vorher})=>{const z=ziel(b,h),L=leute.map(l=>({q:mann(l.m),k:F3.knochen(l.m,l.P,{dreh:l.dreh||0,hoch:l.hoch||0,x:l.x,y:l.y,z:l.z||0})}));leute.forEach((l,i)=>l.P.nurHelm||haut(l.m,L[i].q,l.P.leben?.haut||0));g.viewport(0,0,b,h);g.disable(g.BLEND);g.disable(g.DITHER);
  g.bindFramebuffer(g.FRAMEBUFFER,z.f1);g.clearColor(0,0,0,0);g.clearDepth(1);g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);if(vorher)vorher();g.useProgram(P1.p);g.uniform1f(P1.u.weite,weite);g.uniform2f(P1.u.gr,b,h);g.uniform3fv(P1.u.L,F3.norm(licht));roecke(L);
  L.forEach(({q,k},i)=>{const N=leute[i].m.netz,wn=N.zeilen&&!leute[i].P.nurHelm?wunden(q,N):0;/* KD9a0 */tx(0,q.tb,P1.u.tb);g.uniform1i(P1.u.basis,q.basis);g.uniform1i(P1.u.figur,i+1);g.uniformMatrix4fv(P1.u.K,false,k.D);g.uniform1i(P1.u.rock,i*9);if(k.umhang)g.uniform3fv(P1.u.U7,k.umhang);/* KD8g0 */if(k.behang)g.uniform4fv(P1.u.G,k.behang);g.uniform1f(P1.u.deckt,k.deckt-(N.saumHoch||0)*(k.knie<.35?1:k.knie<.7?(.7-k.knie)/.35:0));g.uniform1i(P1.u.streifen,k.streifen);g.bindVertexArray(q.v);const[i0,i1]=F3.helmSpanne?F3.helmSpanne(q,leute[i].P):[0,q.n];/* KD8b0 */g.drawElements(g.TRIANGLES,i1-i0,g.UNSIGNED_SHORT,i0*2);if(wn){g.bindVertexArray(q.wv);g.drawElements(g.TRIANGLES,wn,g.UNSIGNED_SHORT,0)}});
  g.disable(g.DEPTH_TEST);g.bindFramebuffer(g.FRAMEBUFFER,z.f2);g.clear(g.COLOR_BUFFER_BIT);g.useProgram(P2.p);g.uniform1f(P2.u.weite,weite);g.uniform2f(P2.u.gr,b,h);tx(1,z.A,P2.u.A);tx(2,z.B,P2.u.B);g.bindVertexArray(fv);g.bindBuffer(g.ARRAY_BUFFER,fb);
  L.forEach(({q,k},i)=>{if(!k.flecken.length)return;tx(0,q.tb,P2.u.tb);g.uniform1i(P2.u.basis,q.basis);g.uniform1i(P2.u.figur,i+1);g.bufferData(g.ARRAY_BUFFER,k.flecken,g.STREAM_DRAW);g.drawArrays(g.TRIANGLES,0,k.flecken.length/10)});
  z.L=L;g.useProgram(P3.p);g.uniform1f(P3.u.weite,weite);g.uniform2i(P3.u.gr,b,h);tx(0,z.A,P3.u.A);tx(1,z.B,P3.u.B);tx(2,z.C,P3.u.C);tx(3,TAF,P3.u.F);g.bindVertexArray(leer);return z};
 return{g,stat,vergiss(m){/* Blutbild eines Mannes, das nicht mehr gebraucht wird: Tonbild freigeben */const q=kennt.get(m);if(q&&m.vorlage){g.deleteTexture(q.tb);kennt.delete(m)}},intern:{mann,prog,tex,rahmen,rechne,TAF,leer,VS3,FS3},male(o){const z=rechne(o);g.bindFramebuffer(g.FRAMEBUFFER,z.f3);g.drawArrays(g.TRIANGLES,0,3);const px=new Uint8Array(o.b*o.h*4);g.readPixels(0,0,o.b,o.h,g.RGBA,g.UNSIGNED_BYTE,px);const e=g.getError();if(e)throw Error('GL '+e);return px}}};
})();
