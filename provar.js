// o = [ombro esq, ombro dir, quadril esq, quadril dir, tornozelo médio] da pessoa na foto original 720x1280
const PECAS=[
 {id:'vermelho',n:'Vestido longo vermelho',o:[[429,363],[253,380],[406,636],[307,639],[357,1090]]},
 {id:'bordado',n:'Vestido manteiga com renda',o:[[405,298],[227,267],[361,546],[255,544],[315,985]]},
 {id:'folhas',n:'Macacão azul com folhas',o:[[347,398],[184,393],[322,654],[236,654],[305,1085]]},
 {id:'branco',n:'Vestido branco bordado',o:[[387,329],[218,309],[353,565],[259,562],[320,975]]},
 {id:'manteiga',n:'Macacão amarelo-manteiga',o:[[416,284],[231,303],[369,588],[266,581],[334,1010]]},
 {id:'rosa',n:'Conjunto rosa',o:[[328,315],[162,294],[297,561],[210,567],[277,975]]}];
const $=s=>document.querySelector(s),cam=$('#cam'),cv=$('#roupa'),W=720,H=1280,NX=22,NY=44;
let lm,atual,lado='user',alvo=null,corpo=null,visto=0,brilho=1,revela=0,quadro=0,ultT=-1,ligado=false,contando=false,fluxo;
const gl=cv.getContext('webgl',{premultipliedAlpha:true,preserveDrawingBuffer:true,alpha:true});
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec2 p,q;varying vec2 v;void main(){v=q;gl_Position=vec4(p,0.,1.);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,`precision mediump float;uniform sampler2D m;uniform float b,r;varying vec2 v;
float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*4375.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec4 c=texture2D(m,v);float k=n(v*vec2(24.,42.))*.35+v.y*.65;float e=smoothstep(k-.05,k+.02,r*1.1);float g=(1.-abs(e*2.-1.))*c.a;gl_FragColor=vec4(c.rgb*b*e+vec3(1.,.8,.4)*g,c.a*e);}`));
gl.linkProgram(pr);gl.useProgram(pr);
const pos=new Float32Array((NX+1)*(NY+1)*2),uv=[],ix=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){uv.push(i/NX,j/NY);if(i<NX&&j<NY){const a=j*(NX+1)+i;ix.push(a,a+1,a+NX+1,a+1,a+NX+2,a+NX+1)}}
const bp=gl.createBuffer(),bu=gl.createBuffer(),bi=gl.createBuffer(),ap=gl.getAttribLocation(pr,'p'),aq=gl.getAttribLocation(pr,'q'),ub=gl.getUniformLocation(pr,'b'),ur=gl.getUniformLocation(pr,'r');
gl.bindBuffer(gl.ARRAY_BUFFER,bu);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(uv),gl.STATIC_DRAW);gl.enableVertexAttribArray(aq);gl.vertexAttribPointer(aq,2,gl.FLOAT,false,0,0);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bi);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
// contas de vetor
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],tam=a=>Math.hypot(a[0],a[1]),uni=a=>{const l=tam(a)||1;return[a[0]/l,a[1]/l]},lim=(x,a,b)=>Math.min(b,Math.max(a,x)),dot=(a,b)=>a[0]*b[0]+a[1]*b[1];
function medidas(o){const S=mix(o[0],o[1],.5),Q=mix(o[2],o[3],.5);return{S,Q,A:o[4],eixo:sub(Q,S),L:tam(sub(Q,S)),us:uni(sub(o[0],o[1])),uq:uni(sub(o[2],o[3])),ls:tam(sub(o[0],o[1])),lq:tam(sub(o[2],o[3]))}}
function veste(){const f=medidas(atual.o),c=medidas(corpo),larg=$('#larg').value/100,vw=cv.width,vh=cv.height;
 const fe=uni(f.eixo),desceF=sub(f.A,f.Q),desceC=sub(c.A,c.Q),dirF=uni(mix(uni(desceF),fe,.4)),dirC=uni(mix(uni(desceC),uni(c.eixo),.4));
 const eT=c.L/f.L,eP=lim(tam(desceC)/tam(desceF),eT*.75,eT*1.3),rs=c.ls/f.ls*larg,rq=lim(c.lq/f.lq,c.ls/f.ls*.85,c.ls/f.ls*1.35)*larg;let k=0;
 for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const p=[i/NX*W,j/NY*H],t=dot(sub(p,f.S),fe)/f.L,u=lim(t,0,1);let Cf,Cc;
  if(t<=1){Cf=[f.S[0]+f.eixo[0]*t,f.S[1]+f.eixo[1]*t];Cc=[c.S[0]+c.eixo[0]*t,c.S[1]+c.eixo[1]*t]}else{const d=(t-1)*f.L;Cf=[f.Q[0]+dirF[0]*d,f.Q[1]+dirF[1]*d];Cc=[c.Q[0]+dirC[0]*d*eP,c.Q[1]+dirC[1]*d*eP]}
  const af=uni(mix(f.us,f.uq,u)),ac=uni(mix(c.us,c.uq,u)),s=dot(sub(p,Cf),af)*(rs+(rq-rs)*u);
  pos[k++]=(Cc[0]+ac[0]*s)/vw*2-1;pos[k++]=1-(Cc[1]+ac[1]*s)/vh*2}
}
function pinta(){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);if(!corpo||!atual?.tx||visto<.05)return;veste();gl.bindTexture(gl.TEXTURE_2D,atual.tx);gl.bindBuffer(gl.ARRAY_BUFFER,bp);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);gl.uniform1f(ub,brilho);gl.uniform1f(ur,revela);gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0)}
const luz=document.createElement('canvas');luz.width=luz.height=12;const lx=luz.getContext('2d',{willReadFrequently:true});
const guia=t=>{$('#guia').hidden=!t||contando;if(t&&$('#guia').textContent!==t)$('#guia').textContent=t};
function passo(){if(!ligado)return;requestAnimationFrame(passo);if(cam.readyState<2||cam.currentTime===ultT)return;ultT=cam.currentTime;const w=cam.videoWidth,h=cam.videoHeight;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;corpo=null}
 const r=lm.detectForVideo(cam,performance.now()).landmarks[0],P=i=>[r[i].x*w,r[i].y*h],ok=i=>r[i].visibility>.5&&r[i].y>-.02&&r[i].y<1.02;let msg='';
 if(!r||![11,12].every(ok))msg='Fique de frente, com os ombros aparecendo';else if(![23,24].every(ok))msg='Afaste mais um pouco, até aparecer o quadril';else if(r[11].x<r[12].x)msg='Vire de frente para a câmera';
 if(!msg){const pe=ok(27)&&ok(28)?mix(P(27),P(28),.5):null,S=mix(P(11),P(12),.5),Q=mix(P(23),P(24),.5);alvo=[P(11),P(12),P(23),P(24),pe||[Q[0]+(Q[0]-S[0])*1.65,Q[1]+(Q[1]-S[1])*1.65]];
  if(!corpo)corpo=alvo.map(q=>q.slice());const esc=tam(sub(S,Q));corpo.forEach((q,i)=>{const d=tam(sub(alvo[i],q))/esc,k=lim(.18+d*5,.18,.85);q[0]+=(alvo[i][0]-q[0])*k;q[1]+=(alvo[i][1]-q[1])*k});visto=1;if(!pe)msg='Se der, afaste até aparecerem os pés'}else visto*=.8;
 guia(msg);revela=visto>.5?Math.min(1.05,revela+.025):revela*.9;
 if(quadro++%20===0){lx.drawImage(cam,0,0,12,12);const d=lx.getImageData(0,0,12,12).data;let s=0;for(let i=0;i<d.length;i+=4)s+=d[i]*.3+d[i+1]*.59+d[i+2]*.11;brilho+=(lim(.62+s/144/255*.75,.62,1.05)-brilho)*.4}
 pinta()}
function escolhe(p){atual=p;revela=0;document.querySelectorAll('#pecas button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===p.id));$('#volta').href='index.html?peca='+p.id;
 if(p.tx)return;const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=512;c.height=1024;c.getContext('2d').drawImage(i,0,0,512,1024);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);p.tx=t;revela=0};i.src=`img/${p.id}-roupa.webp?v=2`}
$('#pecas').innerHTML=PECAS.map(p=>`<button data-id="${p.id}" aria-label="${p.n}"><img src="img/${p.id}-roupa.webp?v=2" alt=""></button>`).join('');
$('#pecas').onclick=e=>{const b=e.target.closest('button');if(b)escolhe(PECAS.find(p=>p.id===b.dataset.id))};
async function abreCam(){fluxo?.getTracks().forEach(t=>t.stop());fluxo=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:lado,width:{ideal:1280},height:{ideal:720}}});cam.srcObject=fluxo;for(const e of[cam,cv])e.classList.toggle('espelho',lado==='user');corpo=null;await cam.play()}
$('#ligar').onclick=async()=>{const b=$('#ligar');b.disabled=true;b.textContent='Preparando o espelho…';
 try{if(!navigator.mediaDevices)throw{name:'sem'};await abreCam();
  if(!lm){const{PoseLandmarker}=await import('./lib/corpo/vision_bundle.mjs'),d='lib/corpo/',f={wasmLoaderPath:d+'vision_wasm_internal.js',wasmBinaryPath:d+'vision_wasm_internal.wasm'},op=g=>({baseOptions:{modelAssetPath:d+'pose_lite.task',delegate:g},runningMode:'VIDEO',numPoses:1});try{lm=await PoseLandmarker.createFromOptions(f,op('GPU'))}catch{lm=await PoseLandmarker.createFromOptions(f,op('CPU'))}}
  $('#comeco').hidden=true;$('#painel').hidden=false;if(!ligado){ligado=true;passo()}
 }catch(e){console.error(e);fluxo?.getTracks().forEach(t=>t.stop());b.textContent='Tentar de novo';document.querySelector('#comeco p').textContent=e.name==='NotAllowedError'?'A câmera está bloqueada. Libere a câmera para este site nos ajustes do navegador e tente de novo.':'Não consegui abrir o espelho aqui. Abra este link no Safari (iPhone) ou no Chrome (Android).'}b.disabled=false};
$('#vira').onclick=async()=>{lado=lado==='user'?'environment':'user';try{await abreCam()}catch{lado=lado==='user'?'environment':'user';await abreCam().catch(()=>{})}};
let arquivo;
$('#foto').onclick=async()=>{if(contando)return;contando=true;$('#guia').hidden=true;$('#painel').style.visibility='hidden';for(let i=5;i;i--){$('#conta').textContent=i;await new Promise(r=>setTimeout(r,1000))}$('#conta').textContent='';
 const c=document.createElement('canvas'),x=c.getContext('2d');c.width=cv.width;c.height=cv.height;x.save();if(lado==='user'){x.translate(c.width,0);x.scale(-1,1)}x.drawImage(cam,0,0,c.width,c.height);x.drawImage(cv,0,0);x.restore();
 const l=$('.t img'),lw=Math.min(c.width,c.height)*.3;x.drawImage(l,(c.width-lw)/2,c.height*.03,lw,lw*220/682);
 c.toBlob(b=>{arquivo=new File([b],'amorika-provador.jpg',{type:'image/jpeg'});URL.revokeObjectURL($('#saida').src);$('#saida').src=URL.createObjectURL(b);$('#pronta').hidden=false;$('#painel').style.visibility='';contando=false},'image/jpeg',.92)};
$('#outra').onclick=()=>$('#pronta').hidden=true;
$('#salvar').onclick=async()=>{if(navigator.canShare?.({files:[arquivo]})){try{await navigator.share({files:[arquivo]})}catch{}}else{const a=document.createElement('a');a.href=$('#saida').src;a.download=arquivo.name;a.click()}};
addEventListener('pagehide',()=>fluxo?.getTracks().forEach(t=>t.stop()));
document.addEventListener('visibilitychange',()=>{if(!ligado)return;if(document.hidden)fluxo?.getTracks().forEach(t=>t.stop());else abreCam().catch(()=>{})});
escolhe(PECAS.find(p=>p.id===new URLSearchParams(location.search).get('p'))||PECAS[0]);
