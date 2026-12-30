// o = [ombro esq, ombro dir, quadril esq, quadril dir, tornozelo médio] da pessoa na foto original 720x1280
const PECAS=[
 {id:'vermelho',n:'Vestido longo vermelho',o:[[429,363],[253,380],[406,636],[307,639],[357,1090]]},
 {id:'bordado',n:'Vestido manteiga com renda',o:[[405,298],[227,267],[361,546],[255,544],[315,985]]},
 {id:'folhas',n:'Macacão azul com folhas',o:[[347,398],[184,393],[322,654],[236,654],[305,1085]]},
 {id:'branco',manga:1,n:'Vestido branco bordado',o:[[387,329],[218,309],[353,565],[259,562],[320,975]]},
 {id:'manteiga',manga:1,n:'Macacão amarelo-manteiga',o:[[416,284],[231,303],[369,588],[266,581],[334,1010]]},
 {id:'rosa',n:'Conjunto rosa',o:[[328,315],[162,294],[297,561],[210,567],[277,975]]}];
const $=s=>document.querySelector(s),cam=$('#cam'),cv=$('#roupa'),W=720,H=1280,NX=26,NY=54;
let lm,atual,lado='user',corpo=null,visto=0,revela=0,ligado=false,contando=false,fluxo,ultT=-1,pele=null,mascara=null,guarda=null,mw=0,mh=0,cintura=0,bal=0,balV=0,qAnt=null,tAnt=0,bracos=[],cena={b:1,cor:[1,1,1],dir:0},medidor={n:0,ms:0};
const gl=cv.getContext('webgl',{alpha:false,preserveDrawingBuffer:true,antialias:true});
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const VS='attribute vec2 p,q;varying vec2 v,f;void main(){v=q;f=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const prog=fs=>{const o=gl.createProgram();gl.attachShader(o,sh(gl.VERTEX_SHADER,VS));gl.attachShader(o,sh(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 v,f;uniform sampler2D m,k,c;'+fs));gl.bindAttribLocation(o,0,'p');gl.bindAttribLocation(o,1,'q');gl.linkProgram(o);const u={};for(let i=0;i<gl.getProgramParameter(o,gl.ACTIVE_UNIFORMS);i++){const n=gl.getActiveUniform(o,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(o,n)}gl.useProgram(o);if(u.m)gl.uniform1i(u.m,0);if(u.k)gl.uniform1i(u.k,1);if(u.c)gl.uniform1i(u.c,2);return{o,u}};
const RU='float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*4375.5);}float n(vec2 p){vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);return mix(mix(h(i),h(i+vec2(1,0)),g.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),g.x),g.y);}';
const pFundo=prog('void main(){gl_FragColor=vec4(texture2D(c,f).rgb,1.);}');
// sombra macia da roupa, só em cima do corpo
const pSombra=prog('uniform float r;void main(){float a=texture2D(m,v,4.2).a*texture2D(k,f).r*.42*clamp(r*1.6-v.y,0.,1.);gl_FragColor=vec4(0.,0.,0.,a);}');
const pRoupa=prog(RU+'float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/max(dot(d,d),1.),0.,1.));}uniform vec3 cor;uniform float b,r,dir,t,R;uniform vec2 tam,a[8];uniform vec4 g;void main(){vec2 px=f*tam;float ds=min(min(seg(px,a[0],a[1])+(1.-g.x)*9e3,seg(px,a[1],a[2])+(1.-g.y)*9e3),min(seg(px,a[4],a[5])+(1.-g.z)*9e3,seg(px,a[5],a[6])+(1.-g.w)*9e3))/R;float som=1.-.2*(1.-smoothstep(.12,.32,ds));vec4 x=texture2D(m,v,.25);float q=n(v*vec2(24.,42.))*.35+v.y*.65,e=smoothstep(q-.05,q+.02,r*1.1),g=(1.-abs(e*2.-1.))*x.a;float lado=1.+dir*(v.x-.5)*1.5;float gr=(h(f*900.+t)-.5)*.035;vec3 y=x.rgb/max(x.a,.001);y=mix(vec3(dot(y,vec3(.3,.59,.11))),y,.93);y=y*b*cor*lado*som+gr;gl_FragColor=vec4(clamp(y,0.,1.)*x.a*e+vec3(1.,.8,.4)*g,x.a*e);}');
// braços e mãos voltam para a frente da roupa
const pBraco=prog(`uniform vec2 tam,S,E,P,M;uniform float R,ini,forca;uniform vec3 g;uniform vec3 cu,cf,cm;
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/max(dot(d,d),1.),0.,1.));}
float igual(vec3 x,vec3 y){float a=dot(x,vec3(.333)),b=dot(y,vec3(.333));vec3 q=x/max(a,.03)-y/max(b,.03);return (1.-smoothstep(.16,.34,length(q)))*(1.-smoothstep(.22,.42,abs(a-b)));}
float pele(vec3 x,vec3 y){float a=dot(x,vec3(.333)),b=dot(y,vec3(.333));vec3 q=x/max(a,.03)-y/max(b,.03);return (1.-smoothstep(.16,.31,length(q)))*(1.-smoothstep(.42,.65,abs(a-b)));}
float parte(float d,float n,float g,vec3 x,vec3 y){return max(1.-smoothstep(n*.75,n,d),(1.-smoothstep(g*.8,g,d))*igual(x,y));}
void main(){vec2 p=f*tam;vec3 x=texture2D(c,f).rgb;float du=seg(p,mix(S,E,ini),E)/R,df=seg(p,E,P)/R,dm=seg(p,P,P+(M-P)*1.7)/R;float corpo=smoothstep(.35,.7,texture2D(k,f).r);
float maos=0.;if(g.z>.02&&dm<.24){vec2 e=vec2(R*.028)/tam;for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)maos+=pele(texture2D(c,f+vec2(float(i),float(j))*e).rgb,cm);maos/=25.;}
float a=g.x*parte(du,.07,.2,x,cu);a=max(a,max(g.y*parte(df,.065,.17,x,cf),g.z*(1.-smoothstep(.15,.21,dm))*smoothstep(.3,.62,maos)));a*=corpo*forca;gl_FragColor=vec4(x*a,a);}`);
const pos=new Float32Array((NX+1)*(NY+1)*2),uv=[],ix=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){uv.push(i/NX,j/NY);if(i<NX&&j<NY){const a=j*(NX+1)+i;ix.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}}
const buf=(d,t=gl.ARRAY_BUFFER)=>{const o=gl.createBuffer();gl.bindBuffer(t,o);gl.bufferData(t,d,gl.STATIC_DRAW);return o};
const bp=gl.createBuffer(),bu=buf(new Float32Array(uv)),bq=buf(new Float32Array([-1,-1,1,-1,-1,1,1,1]));buf(new Uint16Array(ix),gl.ELEMENT_ARRAY_BUFFER);gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
const tex=()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);return t};
const tCena=tex(),tMasc=tex();gl.enable(gl.BLEND);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
// quadro congelado: o corpo é lido na MESMA imagem que aparece, então a roupa não atrasa
const foto=document.createElement('canvas'),fx=foto.getContext('2d'),mini=document.createElement('canvas'),nx=mini.getContext('2d',{willReadFrequently:true});
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],tam=a=>Math.hypot(a[0],a[1]),uni=a=>{const l=tam(a)||1;return[a[0]/l,a[1]/l]},lim=(x,a,b)=>Math.min(b,Math.max(a,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1],suave=x=>x*x*(3-2*x);
function medidas(o){const S=mix(o[0],o[1],.5),Q=mix(o[2],o[3],.5);return{S,Q,A:o[4],eixo:sub(Q,S),L:tam(sub(Q,S)),us:uni(sub(o[0],o[1])),uq:uni(sub(o[2],o[3])),ls:tam(sub(o[0],o[1])),lq:tam(sub(o[2],o[3]))}}
const dSeg=(p,a,b)=>{const d=sub(b,a),t=lim(dot(sub(p,a),d)/(dot(d,d)||1),0,1);return tam(sub(p,[a[0]+d[0]*t,a[1]+d[1]*t]))};
const TC=.68; // altura da cintura entre ombro e quadril
// meia largura do corpo na cintura, andando do centro para fora e parando antes do braço
function mede(o,dentro,brs,max){const c=medidas(o),u=uni(mix(c.us,c.uq,TC)),C=mix(c.S,c.Q,TC),r=[];for(const s of[-1,1]){let d=0,braco=false;for(;d<max;d+=c.ls/90){const p=[C[0]+u[0]*s*d,C[1]+u[1]*s*d];if(brs.some(b=>(Math.min(dSeg(p,b[0],b[1]),dSeg(p,b[1],b[2]))<c.ls*.13||dSeg(p,b[2],[b[2][0]+(b[3][0]-b[2][0])*1.8,b[2][1]+(b[3][1]-b[2][1])*1.8])<c.ls*.2))){braco=true;break}if(!dentro(p))break}r.push([d,braco])}const l=r.filter(x=>!x[1]).map(x=>x[0]);return l.length===2?(l[0]+l[1])/2:l.length?l[0]:0}
function veste(){const f=medidas(atual.o),c=medidas(corpo),vw=cv.width,vh=cv.height,larg=$('#larg').value/100,sobe=$('#alt').value/100*c.L;
 const fe=uni(f.eixo),ce=uni(c.eixo),desceF=sub(f.A,f.Q),desceC=sub(c.A,c.Q),dirF=uni(mix(uni(desceF),fe,.4)),dirC=uni(mix(uni(desceC),ce,.4)),eT=c.L/f.L,eP=lim(tam(desceC)/tam(desceF),eT*.8,eT*1.25);
 const rs=c.ls/f.ls,rc=(cintura&&atual.cint?lim(cintura/atual.cint,rs*.84,rs*1.24):lim(c.lq/f.lq,rs*.9,rs*1.25)),Sx=[c.S[0]-ce[0]*sobe,c.S[1]-ce[1]*sobe];let k=0;
 for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const p=[i/NX*W,j/NY*H],t=dot(sub(p,f.S),fe)/f.L,u=lim(t,0,1);let Cf,Cc;
  if(t<=1){Cf=[f.S[0]+f.eixo[0]*t,f.S[1]+f.eixo[1]*t];Cc=[Sx[0]+c.eixo[0]*t,Sx[1]+c.eixo[1]*t]}else{const d=(t-1)*f.L,z=Math.pow(t-1,1.4)*bal;Cf=[f.Q[0]+dirF[0]*d,f.Q[1]+dirF[1]*d];Cc=[Sx[0]+c.eixo[0]+dirC[0]*d*eP+z,Sx[1]+c.eixo[1]+dirC[1]*d*eP-Math.abs(z)*.12]}
  const af=uni(mix(f.us,f.uq,u)),ac=uni(mix(c.us,c.uq,u)),w=(rs+(rc-rs)*suave(lim(t/TC,0,1)))*(1+(larg-1)*suave(lim((t+.1)/.4,.35,1))),s=dot(sub(p,Cf),af)*w;
  pos[k++]=(Cc[0]+ac[0]*s)/vw*2-1;pos[k++]=1-(Cc[1]+ac[1]*s)/vh*2}
}
const uso=(p,malha)=>{gl.useProgram(p.o);gl.bindBuffer(gl.ARRAY_BUFFER,malha?bp:bq);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,malha?bu:bq);gl.vertexAttribPointer(1,2,gl.FLOAT,false,0,0)};
function pinta(){gl.viewport(0,0,cv.width,cv.height);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,tCena);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,foto);
 gl.blendFunc(gl.ONE,gl.ZERO);uso(pFundo);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);if(!corpo||!atual?.tx||visto<.05)return;
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tMasc);if(mascara)gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,mw,mh,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,mascara);else gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,1,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,new Uint8Array([255]));gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atual.tx);
 veste();gl.bindBuffer(gl.ARRAY_BUFFER,bp);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 uso(pSombra,1);gl.uniform1f(pSombra.u.r,revela);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
 uso(pRoupa,1);const u=pRoupa.u;gl.uniform3fv(u.cor,cena.cor);gl.uniform1f(u.b,cena.b);gl.uniform1f(u.r,revela);gl.uniform1f(u.dir,cena.dir);gl.uniform1f(u.t,performance.now()%997/997);gl.uniform2f(u.tam,cv.width,cv.height);gl.uniform1f(u.R,medidas(corpo).ls);{const z=[0,1].map(i=>bracos[i]?.ok?bracos[i]:null),n=[0,0];gl.uniform2fv(u.a,z.flatMap(b=>b?[...b.S,...b.E,...b.P,...b.M]:[...n,...n,...n,...n]));gl.uniform4fv(u.g,z.flatMap(b=>b?[b.g[0],b.g[1]]:[0,0]))}gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);
 uso(pBraco);const q=pBraco.u;gl.uniform2f(q.tam,cv.width,cv.height);gl.uniform1f(q.R,medidas(corpo).ls);gl.uniform1f(q.ini,atual.manga?.72:.3);gl.uniform1f(q.forca,lim(revela*2-.4,0,1));
 for(const b of bracos){if(!b.ok)continue;gl.uniform2fv(q.S,b.S);gl.uniform2fv(q.E,b.E);gl.uniform2fv(q.P,b.P);gl.uniform2fv(q.M,b.M);gl.uniform3fv(q.g,b.g);gl.uniform3fv(q.cu,b.cu);gl.uniform3fv(q.cf,b.cf);gl.uniform3fv(q.cm,b.cm);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}}
const guia=t=>{$('#guia').hidden=!t||contando;if(t&&$('#guia').textContent!==t)$('#guia').textContent=t};
function passo(){if(!ligado)return;requestAnimationFrame(passo);if(cam.readyState<2||cam.currentTime===ultT||!$('#pronta').hidden)return;ultT=cam.currentTime;const w=cam.videoWidth,h=cam.videoHeight,ag=performance.now(),dt=lim((ag-tAnt)/1000,.01,.1);tAnt=ag;
 if(cv.width!==w||cv.height!==h){cv.width=foto.width=w;cv.height=foto.height=h;const e=Math.min(1,480/Math.max(w,h));mini.width=Math.round(w*e);mini.height=Math.round(h*e);corpo=null;cintura=0;bracos=[]}
 fx.drawImage(cam,0,0);nx.drawImage(foto,0,0,mini.width,mini.height);let r;
 const res=lm.detectForVideo(mini,ag);r=res.landmarks[0];const M0=res.segmentationMasks?.[0];mascara=null;
 if(M0){const F=M0.getAsFloat32Array();mw=M0.width;mh=M0.height;if(!guarda||guarda.length!==F.length)guarda=new Uint8Array(F.length);let mx=0;for(let i=0;i<F.length;i++){const v=F[i]*255;guarda[i]=v;if(v>mx)mx=v}if(mx>128)mascara=guarda;M0.close()}
 const P=i=>[r[i].x*w,r[i].y*h],ok=i=>r[i].visibility>.5&&r[i].y>-.02&&r[i].y<1.02;let msg='';
 if(!r||![11,12].every(ok))msg='Fique de frente, com os ombros aparecendo';else if(![23,24].every(ok))msg='Afaste mais um pouco, até aparecer o quadril';else if(r[11].x<r[12].x)msg='Vire de frente para a câmera';
 if(!msg){const pe=ok(27)&&ok(28)?mix(P(27),P(28),.5):null,S=mix(P(11),P(12),.5),Q=mix(P(23),P(24),.5),alvo=[P(11),P(12),P(23),P(24),pe||[Q[0]+(Q[0]-S[0])*1.65,Q[1]+(Q[1]-S[1])*1.65]],novo=!corpo||visto<.1;if(novo){corpo=alvo.map(q=>q.slice());cintura=0;bracos=[];pele=null;bal=balV=0;qAnt=null}
  // firme parado, solto em movimento
  const esc=tam(sub(S,Q));corpo.forEach((q,i)=>{const d=tam(sub(alvo[i],q))/esc,k=i===4?lim(.12+d*2,.12,.6):lim(.22+d*11,.22,1);q[0]+=(alvo[i][0]-q[0])*k;q[1]+=(alvo[i][1]-q[1])*k});visto=1;if(!pe)msg='Se der, afaste até aparecerem os pés';
  const qx=(corpo[2][0]+corpo[3][0])/2,v=qAnt===null?0:(qx-qAnt)/dt;qAnt=qx;balV+=(-v*2.6-bal*70-balV*9)*dt;bal=lim(bal+balV*dt,-esc*.16,esc*.16);
  const d=nx.getImageData(0,0,mini.width,mini.height).data,ex=mini.width/w,cor=(a,b)=>{const o=[0,0,0];let n=0;for(let t=.3;t<.75;t+=.1){const p=mix(a,b,t),X=Math.round(p[0]*ex),Y=Math.round(p[1]*ex);if(X<1||Y<1||X>=mini.width-1||Y>=mini.height-1)continue;const z=(Y*mini.width+X)*4;for(let c=0;c<3;c++)o[c]+=d[z+c]/255;n++}return n?o.map(x=>x/n):null};
  const face=cor(P(0),mix(P(9),P(10),.5))||cor(P(7),P(8));if(face)pele=pele?pele.map((q,i)=>q+(face[i]-q)*.2):face;const ehPele=c=>{if(!pele)return 1;const a=(c[0]+c[1]+c[2])/3||.01,b=(pele[0]+pele[1]+pele[2])/3||.01;return 1-suave(lim((Math.hypot(...c.map((x,i)=>x/a-pele[i]/b))-.2)/.16,0,1))};
  bracos=[[11,13,15,19],[12,14,16,20]].map((I,i)=>{const a=bracos[i],pt=I.map(P),n={ok:r[I[1]].visibility>.45,S:pt[0],E:pt[1],P:pt[2],M:pt[3]},fr=r[I[2]].visibility>.45&&r[I[2]].z<(r[23].z+r[24].z)/2+.12?1:0;n.frente=a?a.frente+(fr-a.frente)*.25:fr;n.z=r[I[2]].z;n.vis=r[I[2]].visibility;for(const[c,x,y]of[['cu',0,1],['cf',1,2],['cm',2,3]]){const z=cor(pt[x],pt[y])||a?.[c]||[.6,.45,.38];n[c]=a?a[c].map((q,g)=>q+(z[g]-q)*.3):z}const sf=ehPele(n.cf);if(sf>.5)n.cm=n.cf;const gm=Math.max(sf,ehPele(n.cm))*n.frente,gu=ehPele(n.cu);n.g=[gu,Math.max(ehPele(n.cf)*n.frente,gm),gm];n.g=a?.g?a.g.map((q,i)=>q+(n.g[i]-q)*.3):n.g;return n});
  if(mascara){const m=mede(corpo,p=>{const X=Math.round(p[0]/w*mw),Y=Math.round(p[1]/h*mh);return X>=0&&Y>=0&&X<mw&&Y<mh&&mascara[Y*mw+X]>127},bracos.filter(b=>b.ok).map(b=>[b.S,b.E,b.P,b.M]),medidas(corpo).ls*1.6);if(m>medidas(corpo).ls*.3)cintura=cintura?cintura+(m-cintura)*.08:m}
  // luz do ambiente: intensidade, cor e lado mais claro
  if(medidor.n%10===0){let R=0,G=0,B=0,n=0,E=0,D=0,ne=0,nd=0;const mx=(corpo[0][0]+corpo[1][0])/2*ex;for(let y=2;y<mini.height;y+=6)for(let x=2;x<mini.width;x+=6){const z=(y*mini.width+x)*4,l=(d[z]*.3+d[z+1]*.59+d[z+2]*.11)/255;R+=d[z];G+=d[z+1];B+=d[z+2];n++;if(mascara&&mascara[Math.floor(y/mini.height*mh)*mw+Math.floor(x/mini.width*mw)]>127){if(x<mx){E+=l;ne++}else{D+=l;nd++}}}
   const me=(R+G+B)/3||1,k=.07,al=[1+(R/me-1)*k,1+(G/me-1)*k,1+(B/me-1)*k],lu=me/n/255,L=ne&&nd?lim((D/nd-E/ne)/((D/nd+E/ne)||1)*.8,-.22,.22):0,b=lim(.68+lu*.75,.7,1.05);if(novo)cena={b,cor:al,dir:L};else{cena.b+=(b-cena.b)*.25;cena.dir+=(L-cena.dir)*.15;cena.cor=cena.cor.map((q,i)=>q+(al[i]-q)*.25)}}
 }else visto*=.8;
 guia(msg);revela=visto>.5?Math.min(1.05,revela+dt*.8):revela*.9;pinta();medidor.n++;medidor.ms+=(performance.now()-ag-medidor.ms)*.1}
function escolhe(p){atual=p;revela=0;document.querySelectorAll('#pecas button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===p.id));$('#volta').href='index.html?peca='+p.id;
 if(p.tx)return;const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');x.drawImage(i,0,0,512,1024);const a=x.getImageData(0,0,512,1024).data;p.cint=mede(p.o,q=>{const X=Math.round(q[0]/W*512),Y=Math.round(q[1]/H*1024);return X>=0&&X<512&&Y>=0&&Y<1024&&a[(Y*512+X)*4+3]>127},[],400);gl.activeTexture(gl.TEXTURE0);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);p.tx=t;revela=0};i.src=`img/${p.id}-roupa.webp?v=2`}
$('#pecas').innerHTML=PECAS.map(p=>`<button data-id="${p.id}" aria-label="${p.n}"><img src="img/${p.id}-roupa.webp?v=2" alt=""></button>`).join('');
$('#pecas').onclick=e=>{const b=e.target.closest('button');if(b)escolhe(PECAS.find(p=>p.id===b.dataset.id))};
async function abreCam(){fluxo?.getTracks().forEach(t=>t.stop());fluxo=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:lado,width:{ideal:1280},height:{ideal:720}}});cam.srcObject=fluxo;for(const e of[cam,cv])e.classList.toggle('espelho',lado==='user');corpo=null;await cam.play()}
$('#ligar').onclick=async()=>{const b=$('#ligar');b.disabled=true;b.textContent='Preparando o espelho…';
 try{if(!navigator.mediaDevices)throw{name:'sem'};await abreCam();
  if(!lm){const{PoseLandmarker}=await import('./lib/corpo/vision_bundle.mjs'),d='lib/corpo/',f={wasmLoaderPath:d+'vision_wasm_internal.js',wasmBinaryPath:d+'vision_wasm_internal.wasm'},op=g=>({baseOptions:{modelAssetPath:d+'pose_lite.task',delegate:g},runningMode:'VIDEO',numPoses:1,outputSegmentationMasks:g==='GPU'});try{lm=await PoseLandmarker.createFromOptions(f,op('GPU'))}catch{lm=await PoseLandmarker.createFromOptions(f,op('CPU'))}}
  $('#comeco').hidden=true;$('#painel').hidden=false;if(!ligado){ligado=true;passo()}
 }catch(e){console.error(e);fluxo?.getTracks().forEach(t=>t.stop());b.textContent='Tentar de novo';document.querySelector('#comeco p').textContent=e.name==='NotAllowedError'?'A câmera está bloqueada. Libere a câmera para este site nos ajustes do navegador e tente de novo.':'Não consegui abrir o espelho aqui. Abra este link no Safari (iPhone) ou no Chrome (Android).'}b.disabled=false};
$('#vira').onclick=async()=>{lado=lado==='user'?'environment':'user';try{await abreCam()}catch{lado=lado==='user'?'environment':'user';await abreCam().catch(()=>{})}};
let arquivo;
$('#foto').onclick=async()=>{if(contando)return;contando=true;$('#guia').hidden=true;$('#painel').style.visibility='hidden';for(let i=5;i;i--){$('#conta').textContent=i;await new Promise(r=>setTimeout(r,1000))}$('#conta').textContent='';
 const c=document.createElement('canvas'),x=c.getContext('2d');c.width=cv.width;c.height=cv.height;x.save();if(lado==='user'){x.translate(c.width,0);x.scale(-1,1)}x.drawImage(cv,0,0);x.restore();
 const l=$('.t img'),lw=Math.min(c.width,c.height)*.3;x.drawImage(l,(c.width-lw)/2,c.height*.03,lw,lw*220/682);
 c.toBlob(b=>{arquivo=new File([b],'amorika-provador.jpg',{type:'image/jpeg'});URL.revokeObjectURL($('#saida').src);$('#saida').src=URL.createObjectURL(b);$('#pronta').hidden=false;$('#painel').style.visibility='';contando=false},'image/jpeg',.92)};
$('#outra').onclick=()=>$('#pronta').hidden=true;
$('#salvar').onclick=async()=>{if(navigator.canShare?.({files:[arquivo]})){try{await navigator.share({files:[arquivo]})}catch{}}else{const a=document.createElement('a');a.href=$('#saida').src;a.download=arquivo.name;a.click()}};
addEventListener('pagehide',()=>fluxo?.getTracks().forEach(t=>t.stop()));
document.addEventListener('visibilitychange',()=>{if(!ligado)return;if(document.hidden)fluxo?.getTracks().forEach(t=>t.stop());else abreCam().catch(()=>{})});
escolhe(PECAS.find(p=>p.id===new URLSearchParams(location.search).get('p'))||PECAS[0]);
