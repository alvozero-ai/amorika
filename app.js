import * as T from './lib/three.module.min.js';
const $=s=>document.querySelector(s), calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Peças reais do Instagram @amorikass. tam = tamanhos escritos nas legendas da loja.
// c = centro do ombro, y = altura do ombro, l = largura do cabide, h = altura da pessoa (px na foto 720x1280)
const PECAS=[
 {id:'bordado',ra:1,capa:'Aurora',nome:'Vestido manteiga com barra de renda',d:'Algodão com flores bordadas e barra de renda.',tam:[46,48,50,52],c:316,y:246,l:168,h:992,cor:'#6f5228'},
 {id:'vermelho',capa:'Rubi',nome:'Vestido longo vermelho',d:'Cintura marcada, saia fluida e bolsos.',tam:[38,40,42,44],c:340,y:336,l:166,h:945,cor:'#561018'},
 {id:'folhas',capa:'Outono',nome:'Macacão azul com folhas',d:'Pernas amplas, bolsos e ajuste nas costas.',tam:[38,40,42,44],c:268,y:364,l:176,h:984,cor:'#6e3420'},
 {id:'branco',capa:'Luar',nome:'Vestido branco bordado',d:'Renda bordada e mangas delicadas.',tam:[46,48,50,52],c:303,y:288,l:196,h:936,cor:'#3a4763'},
 {id:'magenta',capa:'Encanto',nome:'Vestido longo pink',d:'Decote em V, manga leve e muito movimento.',tam:[],c:352,y:312,l:150,h:862,cor:'#4d143b'},
 {id:'manteiga',capa:'Sol',nome:'Macacão amarelo-manteiga',d:'Decote em V com gola e pernas amplas.',tam:[48,50,52],c:322,y:276,l:210,h:1003,cor:'#5f4a22'},
 {id:'azul',capa:'Céu',nome:'Conjunto azul cropped e pantalona',d:'Detalhe delicado no busto e calça pantalona.',tam:[38,40,42,44],c:363,y:262,l:140,h:1232,cor:'#1d4259'},
 {id:'rosa',capa:'Pétala',nome:'Conjunto rosa',d:'Blusa de alças e short saia com amarração.',tam:[46,48,50,52],c:246,y:278,l:158,h:996,cor:'#6b3843'}];
const W=720,H=1280,ALT=1.68,PROVA=['vermelho','bordado','folhas','branco','manteiga','rosa'];
let R;
try{R=new T.WebGLRenderer({canvas:$('#cena'),antialias:true,powerPreference:'high-performance'})}
catch(e){document.body.insertAdjacentHTML('beforeend','<p style="position:fixed;top:40%;left:10%;right:10%;text-align:center">Seu navegador não conseguiu abrir o guarda-roupa em 3D. Veja as peças em @amorikass.</p>');throw e}
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const S=new T.Scene();S.background=new T.Color('#050f0c');S.fog=new T.FogExp2('#071812',.062);
const C=new T.PerspectiveCamera(32,1,.1,60);
const em=(a,b,x)=>a+(b-a)*x, lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), suave=x=>x*x*(3-2*x);
let sem=7;const rnd=()=>(sem=(sem*16807)%2147483647)/2147483647;

/* ---------- reflexos dourados ---------- */
{const e=new T.Scene();e.background=new T.Color('#0a1712');
 const lz=(c,i,x,y,z,s)=>{const m=new T.Mesh(new T.SphereGeometry(s,16,12),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i)}));m.position.set(x,y,z);e.add(m)};
 lz('#ffd98a',9,3,4,4,1.1);lz('#ffe9b8',6,-4,2,5,1);lz('#7fc4a0',2.5,-5,5,-2,1.6);lz('#ffb347',5,5,-1,2,.8);lz('#fff',4,0,6,1,.9);
 const p=new T.PMREMGenerator(R);S.environment=p.fromScene(e,.03).texture;}
const ouro=new T.MeshStandardMaterial({color:'#d9b98a',metalness:1,roughness:.24});
const ouroClaro=new T.MeshStandardMaterial({color:'#ffcf5e',metalness:.75,roughness:.3,emissive:'#5a3a05',emissiveIntensity:.7});
const laca=new T.MeshStandardMaterial({color:'#0f2b21',metalness:.12,roughness:.32});
const laca2=new T.MeshLambertMaterial({color:'#1a3328',side:T.DoubleSide});
const L0=new T.HemisphereLight('#a8dcc0','#1c1a0c',1.15);S.add(L0);
const lua=new T.DirectionalLight('#cfe4ff',1.7);lua.position.set(-5,7,6);S.add(lua);
const quente=new T.PointLight('#ffcf70',0,9,1.6);quente.position.set(0,1.5,-.35);S.add(quente);
const frente=new T.PointLight('#ffe2a0',16,14,1.6);frente.position.set(2.2,3.6,4.2);S.add(frente);

const vit=new T.SpotLight('#ffe9cc',80,14,.42,.9,1.5);vit.position.set(-1.6,5.6,5.2);vit.target.position.set(0,1.5,0);S.add(vit,vit.target);const vit2=new T.SpotLight('#ffdcae',38,14,.4,1,1.5);vit2.position.set(2.6,4.8,4.6);vit2.target.position.set(.3,1.3,0);S.add(vit2,vit2.target);
/* ---------- texturas desenhadas ---------- */
const tela=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
const halo=tela(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.55)');g.addColorStop(.5,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)});
const samambaia=tela(256,640,(x,w,h)=>{for(let i=0;i<46;i++){const t=i/46,y=h-t*h*.97,b=(1-t)*(.35+Math.min(1,t*5)*.65)*112+3;for(const s of[-1,1]){x.save();x.translate(w/2,y);x.rotate(s*(.35+.25*t));const g=x.createLinearGradient(0,0,s*b,0);g.addColorStop(0,'#1d5a34');g.addColorStop(1,'#5fa04c');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(s*b*.5,-11,s*b,-3);x.quadraticCurveTo(s*b*.5,9,0,5);x.fill();x.restore()}}x.strokeStyle='#2f6b38';x.lineWidth=4;x.beginPath();x.moveTo(w/2,h);x.lineTo(w/2,12);x.stroke()});

/* ---------- jardim ---------- */
{const g=new T.PlaneGeometry(.62,1.55,1,10);g.translate(0,.775,0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,.42*y*y);p.setY(i,y-.16*y*y)}g.computeVertexNormals();
 const m=new T.MeshLambertMaterial({map:samambaia,alphaTest:.45,side:T.DoubleSide});
 const n=360,I=new T.InstancedMesh(g,m,n),o=new T.Object3D(),cor=new T.Color();let k=0;
 for(let v=0;v<30;v++){const lado=v%2?1:-1,x=lado*(3.05+rnd()*3.3),z=-2.6+rnd()*(Math.abs(x)<3.6?2.1:3.6),alto=v<14?0:1.6+rnd()*2.2;
  for(let f=0;f<12;f++){o.position.set(x,alto?alto+.6:-.02,alto?z-1.6:z);o.rotation.set(alto?1.2+rnd()*.7:.15+rnd()*.45,f/12*6.283+rnd()*.4,0,'YXZ');o.scale.setScalar(.65+rnd()*.7);o.updateMatrix();I.setMatrixAt(k,o.matrix);I.setColorAt(k++,cor.setHSL(.36+rnd()*.06,.18+rnd()*.14,.2+rnd()*.22))}}
 S.add(I);}
const marmore=tela(1024,1024,(x,w,h)=>{x.fillStyle='#0d1411';x.fillRect(0,0,w,h);for(let i=0;i<34;i++){let a=rnd()*w,b=rnd()*h,d=.5+rnd()*.7;const forte=i%7===0;x.strokeStyle=forte?'rgba(214,190,146,.16)':`rgba(150,175,160,${.02+rnd()*.05})`;x.lineWidth=forte?1.6:1+rnd()*5;x.beginPath();x.moveTo(a,b);for(let k=0;k<26;k++){d+=(rnd()-.5)*.32;a+=Math.cos(d)*26;b+=Math.sin(d)*26;x.lineTo(a,b)}x.stroke()}});marmore.wrapS=marmore.wrapT=T.RepeatWrapping;marmore.anisotropy=8;
const mMarm=new T.MeshStandardMaterial({map:marmore,roughness:.16,metalness:.15,color:'#ffffff'});
const mPiso=mMarm.clone();mPiso.map=marmore.clone();mPiso.map.repeat.set(4,4);
const chao=new T.Mesh(new T.CircleGeometry(14,48),mPiso);chao.rotation.x=-Math.PI/2;S.add(chao);
const luzChao=new T.Mesh(new T.PlaneGeometry(6,5),new T.MeshBasicMaterial({map:halo,color:'#ffc65a',transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false}));luzChao.rotation.x=-Math.PI/2;luzChao.position.set(0,.012,1.5);S.add(luzChao);

/* ---------- pontos de luz: varal colorido, vaga-lumes, faísca ---------- */
const mPt=(anim)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},px:{value:1},forca:{value:1},mapa:{value:halo}},
 vertexShader:`attribute float tam;attribute float fase;attribute vec3 cor;uniform float t,px;varying vec3 vc;varying float va;void main(){vec3 p=position;${anim}vc=cor;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=tam*px/-m.z;gl_Position=projectionMatrix*m;}`,
 fragmentShader:`uniform sampler2D mapa;uniform float forca;varying vec3 vc;varying float va;void main(){float a=texture2D(mapa,gl_PointCoord).a;gl_FragColor=vec4(vc*(.7+a*1.5),a*va*forca);}`});
const pts=(n,f,mat)=>{const g=new T.BufferGeometry(),p=[],s=[],h=[],c=[];for(let i=0;i<n;i++){const q=f(i);p.push(...q.p);s.push(q.s);h.push(rnd()*6.28);const k=new T.Color(q.c);c.push(k.r,k.g,k.b)}
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('tam',new T.Float32BufferAttribute(s,1));g.setAttribute('fase',new T.Float32BufferAttribute(h,1));g.setAttribute('cor',new T.Float32BufferAttribute(c,3));const o=new T.Points(g,mat);o.frustumCulled=false;S.add(o);return o};
const CORES=['#ffdca0','#ffe9c4','#ffd08a','#fff1d8','#ffdca0','#ffe3b0','#ffcf90'];
const varal=pts(150,i=>{const f=i%5,u=(i-f)/150;return{p:[-6+12*u+rnd()*.1,3.9+f*.28-Math.sin(u*Math.PI*3+f)*.32-f*.1,-1.9-f*.35+(f%2)*.7],s:120+rnd()*150,c:CORES[(i*3+f)%7]}},mPt('va=.55+.45*sin(t*1.3+fase);'));
const vaga=pts(130,()=>({p:[(rnd()-.5)*10,rnd()*4,(rnd()-.4)*5],s:35+rnd()*55,c:'#ffe38a'}),mPt('p.x+=sin(t*.35+fase)*.5;p.y+=sin(t*.5+fase*2.)*.35;p.z+=cos(t*.3+fase)*.4;va=pow(.5+.5*sin(t*1.1+fase*3.),3.);'));
const magia=pts(420,()=>{const a=rnd()*6.283,r=.25+rnd()*.5;return{p:[Math.cos(a)*r,rnd()*1.9,Math.sin(a)*r*.5],s:30+rnd()*70,c:rnd()<.3?'#fffa9a':'#ffc94a'}},mPt('float u=fract(fase/6.28+t);p.y=mix(-.2,1.95,u);float an=fase*3.+u*5.;float r=length(position.xz)*(1.15-.35*u);p.x=cos(an)*r;p.z=sin(an)*r*.7;va=sin(u*3.14);'));
magia.material.uniforms.forca.value=0;

/* ---------- guarda-roupa ---------- */
const movel=new T.Group();S.add(movel);
let LG,portaE,portaD,trilho,fundo,letreiro,miolo;
const arco=(w,h,r)=>{const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h-r);s.bezierCurveTo(w/2,h-r*.38,w*.3,h,0,h);s.bezierCurveTo(-w*.3,h,-w/2,h-r*.38,-w/2,h-r);s.closePath();return s};
const meia=(w,h,r,l)=>{const s=new T.Shape();s.moveTo(0,0);s.lineTo(l*w,0);s.lineTo(l*w,h-r);s.bezierCurveTo(l*w,h-r*.38,l*w*.6,h,0,h);s.closePath();return s};
const fio=(pts,r,fe,m=ouro)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts,fe,'catmullrom',.1),Math.max(24,pts.length*2),r,8,fe),m);
const contorno=(sh,z,r,esc=1,ox=0,oy=0)=>{const p=sh.getSpacedPoints(110);p.pop();return fio(p.map(q=>new T.Vector3((q.x-ox)*esc+ox,(q.y-oy)*esc+oy,z)),r,true)};
const estrela=(R1,r1,e)=>{const v=[],P=[];for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?r1:R1;P.push([Math.cos(a)*r,Math.sin(a)*r])}for(let i=0;i<10;i++){const a=P[i],b=P[(i+1)%10];v.push(0,0,e*1.7,a[0],a[1],0,b[0],b[1],0, 0,0,-e*1.7,b[0],b[1],0,a[0],a[1],0)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();return new T.Mesh(g,ouroClaro)};
const ramo=(l,alt)=>{const g=new T.Group(),p=[];for(let i=0;i<=26;i++){const t=i/26;p.push(new T.Vector3(l*(.0+Math.sin(t*9)*.085),t*alt,0))}g.add(fio(p,.0085,false));
 const f=new T.SphereGeometry(1,10,8);for(let i=1;i<26;i++){const m=new T.Mesh(f,ouro),s=i%2?1:-1;m.scale.set(.052*(1-i/40),.02,.008);m.position.copy(p[i]).add(new T.Vector3(s*.045,.018,0));m.rotation.z=s*.75;g.add(m)}return g};
const luzEmb=new T.MeshBasicMaterial({color:'#ffe6bd',toneMapped:false});
const gCan=new T.CylinderGeometry(1,1,1,14,1);gCan.translate(0,.5,0);
function montaMovel(l){LG=l;movel.clear();const h=3.04,r=retrato?.8:1.05,b=.13,A=h+.14;
 const fr=arco(l+b*2,A+.13,r+.12);fr.holes.push(new T.Path(arco(l,h,r).getPoints(48).map(p=>new T.Vector2(p.x,p.y+.14))));
 const corpo=new T.Mesh(new T.ExtrudeGeometry(fr,{depth:.2,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:48}),laca);corpo.position.z=-.04;movel.add(corpo);
 const c1=contorno(arco(l,h,r),.172,.011);c1.position.y=.14;movel.add(c1);
 const led=contorno(arco(l-.05,h-.03,r),-.13,.008);led.material=luzEmb;led.position.y=.155;led.name='led';movel.add(led);
 {const p=arco(l+.01,h+.005,r).getPoints(48),v=[],ix=[];p.forEach((q,i)=>{v.push(q.x,q.y+.138,.0,q.x,q.y+.138,-1);if(i)ix.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)});const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();movel.add(new T.Mesh(g,laca2))}
 fundo=new T.Mesh(new T.ShapeGeometry(arco(l+.1,h+.02,r),48),new T.ShaderMaterial({uniforms:{cor:{value:new T.Color('#6f5228')},luz:{value:0},l:{value:l},h:{value:h}},vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform vec3 cor;uniform float luz,l,h;varying vec2 v;void main(){vec2 q=vec2(v.x/(l*.6),(v.y-1.75)/1.75);float d=length(q);float g=fract(v.x*7.4+.5)-.5;float gomo=sqrt(max(0.,1.-g*g*3.7));vec3 c=mix(cor*1.75+vec3(.05,.035,.015),cor*.3,smoothstep(0.,1.2,d));c*=.42+.62*gomo+.1*g;float borda=smoothstep(.34,.0,l*.5-abs(v.x));c+=vec3(.34,.23,.11)*borda*borda*(.25+.35*gomo);c+=vec3(.3,.2,.09)*smoothstep(1.,3.,v.y)*.22*gomo;gl_FragColor=vec4(c*luz,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));fundo.position.set(0,.13,-.98);movel.add(fundo);
 const d1=new T.Mesh(new T.BoxGeometry(l+b*2+.1,.15,1.3),mMarm);d1.position.set(0,.075,-.42);const d2=new T.Mesh(new T.BoxGeometry(l+b*2+.5,.05,1.7),mMarm);d2.position.set(0,.025,-.35);movel.add(d1,d2);
 const pf=new T.Mesh(new T.BoxGeometry(l+b*2+.1,.008,.01),ouro);pf.position.set(0,.146,.232);movel.add(pf);
 trilho=new T.Mesh(new T.CylinderGeometry(.012,.012,l+.02,16),ouro);trilho.rotation.z=Math.PI/2;trilho.position.set(0,YT,-.42);movel.add(trilho);
 const porta=s=>{const g=new T.Group(),d=new T.Group(),w=l/2-.003,hh=h-.01,sh=meia(w,hh,r,s);
  d.add(new T.Mesh(new T.ExtrudeGeometry(sh,{depth:.045,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2,curveSegments:40}),laca));
  const topo=sh.getPoints(60).filter(p=>p.y>hh-r-.001).map(p=>[Math.abs(p.x),p.y]).sort((p,q)=>p[0]-q[0]);
  const alt=x=>{for(let i=1;i<topo.length;i++)if(topo[i][0]>=x){const[a,c]=topo[i-1],[e,f]=topo[i];return c+(f-c)*(x-a)/Math.max(.0001,e-a)}return hh-r};
  const m=.085,n=Math.round((w-m*2)/.052),pas=(w-m*2)/n;for(const z of[.045,0]){const I=new T.InstancedMesh(gCan,laca,n),o=new T.Object3D();for(let i=0;i<n;i++){const x=m+pas*(i+.5);o.position.set(s*x,m,z);o.scale.set(pas*.5,Math.min(alt(x-pas*.5),alt(x+pas*.5))-m*2,.02);o.updateMatrix();I.setMatrixAt(i,o.matrix)}I.frustumCulled=false;d.add(I);
   const P=[[m,m],[m,alt(m)-m]];for(let i=0;i<=40;i++){const x=m+(w-m*2)*i/40;P.push([x,alt(x)-m])}P.push([w-m,m]);const V=P.map(p=>new T.Vector3(s*p[0],p[1],z+(z?.024:-.024)));V.push(V[0].clone());const cu=new T.CurvePath();for(let i=1;i<V.length;i++)cu.add(new T.LineCurve3(V[i-1],V[i]));d.add(new T.Mesh(new T.TubeGeometry(cu,220,.006,6,false),ouro))}
  const px=new T.Mesh(new T.CylinderGeometry(.011,.011,1.15,14),ouro);px.position.set(s*.043,h*.47,.105);d.add(px);for(const y of[-.5,.5]){const q=new T.Mesh(new T.CylinderGeometry(.008,.008,.06,10),ouro);q.rotation.x=Math.PI/2;q.position.set(s*.043,h*.47+y,.076);d.add(q)}
  d.position.x=-s*l/2;g.add(d);g.position.set(s*l/2,.145,.1);return g};
 portaD=porta(1);portaE=porta(-1);movel.add(portaD,portaE);
 letreiro=new T.Mesh(new T.PlaneGeometry(1.25,1.25*220/682),new T.MeshBasicMaterial({map:logo,transparent:true,toneMapped:false,fog:false}));letreiro.position.set(0,A+.42,.1);movel.add(letreiro);
}
const YT=2.42,carrega=new T.TextureLoader(),tx=u=>{const t=carrega.load(u);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const logo=tx('img/logo.png');

/* ---------- roupas no cabide ---------- */
const gPano=new T.PlaneGeometry(1,1,26,46);
const mPano=(map,pele)=>new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:true,uniforms:{mapa:{value:map},t:{value:0},bal:{value:0},alfa:{value:1},luz:{value:1},rev:{value:pele?0:1},cor:{value:new T.Color('#fff')},topo:{value:.8},vol:{value:pele?0:1}},
 vertexShader:`uniform float t,bal,topo,vol;varying vec2 v;varying float dob;void main(){v=uv;vec3 p=position;float q=clamp((topo-uv.y)/topo,0.,1.);q*=q;float o=sin(uv.x*17.+t*1.25)*.012+sin(uv.x*31.-t*.9+uv.y*7.)*.006;p.z+=vol*(o*q*1.6+.09*cos((uv.x-.5)*5.));p.x+=vol*(bal*q*.34+sin(t*.8+uv.y*4.)*.008*q);dob=vol*cos(uv.x*17.+t*1.25)*q;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
 fragmentShader:`uniform sampler2D mapa;uniform float alfa,luz,rev,t;uniform vec3 cor;varying vec2 v;varying float dob;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec4 c=texture2D(mapa,v);float br=0.;if(rev<1.){float k=n(v*vec2(26.,46.))*.35+(1.-v.y)*.65;float e=smoothstep(k-.06,k+.02,rev*1.12-.03);br=(1.-abs(e*2.-1.))*step(.01,rev);c.a*=e;}
 if(c.a*alfa<.03)discard;vec3 k=c.rgb*(1.+dob*.09)*luz*cor;k+=vec3(1.,.75,.25)*br*1.6;gl_FragColor=vec4(k,c.a*alfa);
 #include <colorspace_fragment>
 }`});
function cabide(larg){const g=new T.Group(),p=[];for(let i=0;i<=14;i++){const a=-2.5+i/14*4.1;p.push(new T.Vector3(Math.cos(a)*.036,.125+Math.sin(a)*.036,0))}p.reverse();
 const gancho=[...p.slice(0),new T.Vector3(0,.075,0),new T.Vector3(0,.0,0)];g.add(fio(gancho,.0055,false));
 const b=larg/2,a=[[-b,-.075],[-b*.6,-.038],[-b*.2,-.006],[0,.004],[b*.2,-.006],[b*.6,-.038],[b,-.075]].map(q=>new T.Vector3(q[0],q[1],0));const m=fio(a,.009,false);m.scale.z=1.3;g.add(m);
 for(const s of[-1,1]){const e=new T.Mesh(new T.SphereGeometry(.0105,12,10),ouro);e.position.set(s*b,-.076,0);g.add(e)}return g}
const arara=new T.Group();S.add(arara);
const itens=PECAS.map((p,i)=>{const e=ALT/p.h,g=new T.Group(),lg=p.l*e+.05;
 const roupa=new T.Mesh(gPano,mPano(tx(`img/${p.id}-roupa.webp?v=2`),false));const pes=new T.Mesh(gPano,mPano(null,true));
 for(const m of[roupa,pes]){m.scale.set(W*e,H*e,1);m.position.set(-(p.c-W/2)*e,-(H/2-p.y)*e,0);m.material.uniforms.topo.value=1-p.y/H}
 pes.position.z=-.012;pes.visible=false;roupa.material.uniforms.t.value=i*3;
 const cab=cabide(lg);cab.position.set(0,.045,-.02);
 const s=new T.Mesh(new T.PlaneGeometry(1.1,.5),new T.MeshBasicMaterial({map:halo,color:'#000',transparent:true,opacity:0,depthWrite:false}));s.rotation.x=-Math.PI/2;
 const corpo=new T.Group();corpo.add(roupa,pes,cab);g.add(corpo);arara.add(g);g.userData.i=i;roupa.userData.i=i;
 return{p,g,corpo,roupa,pes,cab,e,s,d:9,vis:0,vestida:0,x:0}});
// nome gigante atrás da peça
const nomes={};const mNome=new T.MeshBasicMaterial({color:'#fffbe8',transparent:true,opacity:0,depthWrite:false,toneMapped:false,fog:false});const gig=new T.Mesh(new T.PlaneGeometry(1,1),mNome);gig.position.z=-.93;gig.renderOrder=1;S.add(gig);
const texNome=n=>nomes[n]||=(()=>{const c=document.createElement('canvas'),x=c.getContext('2d'),L=[...n.toUpperCase()];c.width=2048;c.height=560;const mede=f=>{x.font=`300 ${f}px Jost`;return L.reduce((a,q)=>a+x.measureText(q).width,0)+f*.12*(L.length-1)};const f=Math.min(400,400*1900/mede(400)),w=mede(f);x.textBaseline='middle';x.fillStyle='#f3e6cf';let p=1024-w/2;for(const q of L){x.fillText(q,p,300);p+=x.measureText(q).width+f*.12}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.userData={w:w/2048};return t})();

/* ---------- estado ---------- */
function lerSacola(){try{return JSON.parse(sessionStorage.sacola||'[]').map(s=>({p:PECAS.find(p=>p.id===s.id),t:s.t})).filter(s=>s.p)}catch{return[]}}
const inicio=Math.max(0,PECAS.findIndex(p=>p.id===new URLSearchParams(location.search).get('peca')));
let filtro='todas',vis=itens.slice(),pos=inicio,alvo=inicio,vel=0,foco=-1,aberto=0,querAbrir=0,vestir=0,querVestir=0,tempo=0,arrasta=null,retrato=false,tamEsc={},sacola=lerSacola(),somOn=true,ac;
const n=()=>vis.length, atual=()=>vis[((Math.round(alvo)%n())+n())%n()];
function tamanho(){const w=innerWidth,h=innerHeight;R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?2:1.5)*escala);R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix();retrato=w/h<.8;const l=retrato?1.7:2.7;if(l!==LG)montaMovel(l);const px=h*R.getPixelRatio()/700;for(const p of[varal,vaga,magia])p.material.uniforms.px.value=px*.62}
/* ---------- som ---------- */
function toca(notas,passo=.09,tipo='sine',v=.07){if(!somOn||!ac)return;notas.forEach((f,i)=>{const t=ac.currentTime+i*passo,o=ac.createOscillator(),g=ac.createGain();o.type=tipo;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+1.5);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1.6)})}
const harpa=[392,494,587,740,880,988,1175,1480];
/* ---------- interface ---------- */
const mostra=(s,v)=>document.querySelectorAll(s).forEach(e=>e.classList.toggle('some',!v));
function ficha(){const it=atual();if(!it)return;const p=it.p,k=vis.indexOf(it);$('#cap').textContent=`Capítulo ${k+1} de ${n()}: ${p.capa}`;$('#nome').textContent=p.nome;$('#desc').textContent=p.d;
 $('#tams').innerHTML=p.tam.length?p.tam.map(t=>`<button data-t="${t}" aria-label="Tamanho ${t}" aria-pressed="${tamEsc[p.id]==t}">${t}</button>`).join(''):'<span>Pergunte seu tamanho no direct</span>';$('#vestir').textContent=querVestir?'Devolver':'Vestir';$('#ra').href='ra.html?p='+p.id;$('#provar').hidden=!PROVA.includes(p.id);$('#provar').href='provar.html?v=2&p='+p.id;
 const tam=itens[p&&itens.findIndex(q=>q.p===p)];tam.pes.material.uniforms.mapa.value||=tx(`img/${p.id}-pessoa.webp`)}
function vai(d){if(!querAbrir)return;querVestir=0;alvo=Math.round(alvo)+d;vel=d*.9;mostra('#dica',false);toca([harpa[((Math.round(alvo)%8)+8)%8]],0,'sine',.05);ficha()}
function abre(){if(querAbrir)return;ac||=new(window.AudioContext||window.webkitAudioContext)();querAbrir=1;toca(harpa);mostra('#intro',false);setTimeout(()=>{mostra('header,#ficha,.seta,#dica,#som',true);ficha();setTimeout(()=>mostra('#dica',false),4500)},calmo?100:2100)}
$('#abrir').onclick=abre;$('#ant').onclick=()=>vai(-1);$('#prox').onclick=()=>vai(1);
$('#vestir').onclick=()=>{querVestir=querVestir?0:1;toca(querVestir?harpa.slice(2):harpa.slice(0,4).reverse(),.07);ficha()};
$('#tams').onclick=e=>{const t=e.target.dataset.t;if(!t)return;tamEsc[atual().p.id]=+t;ficha()};
document.querySelectorAll('.tam button').forEach(b=>b.onclick=()=>{filtro=b.dataset.f;document.querySelectorAll('.tam button').forEach(q=>q.setAttribute('aria-pressed',q===b));const f=q=>filtro==='todas'||(filtro==='plus'?q.p.tam.some(t=>t>=46):q.p.tam.some(t=>t<=44));vis=itens.filter(f);pos=alvo=0;querVestir=0;itens.forEach(q=>{if(!vis.includes(q))q.vis=0});ficha()});
$('#guardar').onclick=()=>{const p=atual().p;if(p.tam.length&&!tamEsc[p.id]){const e=$('#tams');e.classList.remove('falta');void e.offsetWidth;e.classList.add('falta');$('#guardar').textContent='Escolha o tamanho';setTimeout(()=>$('#guardar').textContent='Pôr na sacola',1600);return}
 if(!sacola.some(s=>s.p===p&&s.t===tamEsc[p.id]))sacola.push({p,t:tamEsc[p.id]});toca([880,1175,1480],.06);pinta();$('#guardar').textContent='Está na sacola';setTimeout(()=>$('#guardar').textContent='Pôr na sacola',1600)};
function pinta(){try{sessionStorage.sacola=JSON.stringify(sacola.map(s=>({id:s.p.id,t:s.t})))}catch{}$('#qtd').textContent=sacola.length;$('#vazia').hidden=!!sacola.length;$('#enviar').disabled=!sacola.length;$('#lista').innerHTML=sacola.map((s,i)=>`<li><img src="img/${s.p.id}-roupa.webp" alt=""><span><b>${s.p.nome}</b><br>${s.t?'Tamanho '+s.t:'Tamanho a combinar'}</span><button data-i="${i}">Tirar</button></li>`).join('')}
$('#lista').onclick=e=>{if(e.target.dataset.i){sacola.splice(+e.target.dataset.i,1);pinta()}};
const gaveta=v=>{const s=$('#sacola');s.classList.toggle('on',v);s.inert=!v;s.setAttribute('aria-hidden',!v);(v?$('#fechaSacola'):$('#abreSacola')).focus()};
$('#abreSacola').onclick=()=>gaveta(true);$('#fechaSacola').onclick=()=>gaveta(false);
$('#enviar').onclick=async()=>{const t='Olá, Amorika! Escolhi no guarda-roupa encantado:\n'+sacola.map(s=>`- ${s.p.nome}${s.t?', tamanho '+s.t:', tamanho a combinar'}`).join('\n')+'\nTem disponível? Qual o valor?';const j=window.open('about:blank','_blank');let ok=true;try{await navigator.clipboard.writeText(t)}catch(e){ok=false}
 $('#aviso').textContent=ok?'Pedido copiado. Cole no direct e envie.':t;if(j){j.opener=null;j.location='https://ig.me/m/amorikass'}};
$('#som').onclick=e=>{somOn=!somOn;e.target.textContent=somOn?'Som ligado':'Som desligado';e.target.setAttribute('aria-pressed',somOn)};
addEventListener('keydown',e=>{if(e.key==='Escape')gaveta(false);if($('#sacola').classList.contains('on'))return;if(e.key==='ArrowRight')vai(1);if(e.key==='ArrowLeft')vai(-1)});
/* ---------- arrastar e tocar ---------- */
const cv=$('#cena'),raio=new T.Raycaster(),mouse=new T.Vector2();let olho={x:0,y:0};
cv.addEventListener('pointerdown',e=>{arrasta={x:e.clientX,a:alvo,m:0,t:performance.now()};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{olho.x=e.clientX/innerWidth*2-1;olho.y=e.clientY/innerHeight*2-1;if(!arrasta||!querAbrir)return;const d=e.clientX-arrasta.x;arrasta.m=Math.max(arrasta.m,Math.abs(d));if(arrasta.m>8){if(querVestir){querVestir=0;ficha()}alvo=arrasta.a-d/(innerWidth*(retrato?.42:.2))}});
const solta=e=>{if(!arrasta)return;const a=arrasta;arrasta=null;if(!querAbrir)return abre();if(a.m>8){const d=e.clientX-a.x,rap=performance.now()-a.t<260&&Math.abs(d)>30;alvo=rap?Math.round(a.a)-Math.sign(d):Math.round(alvo);mostra('#dica',false);ficha();return}
 mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);raio.setFromCamera(mouse,C);const h=raio.intersectObjects(vis.filter(q=>q.g.visible).map(q=>q.roupa))[0];if(h){const q=itens[h.object.userData.i],k=Math.round(q.d);k?vai(k):$('#vestir').click()}};
cv.addEventListener('pointerup',solta);cv.addEventListener('pointercancel',()=>{arrasta=null;alvo=Math.round(alvo)});
let roda=0;addEventListener('wheel',e=>{if($('#sacola').classList.contains('on'))return;const d=e.deltaY+e.deltaX;if(Math.abs(d)<12||performance.now()-roda<420)return;roda=performance.now();querAbrir?vai(Math.sign(d)):abre()},{passive:true});
/* ---------- quadro a quadro ---------- */
const corAlvo=new T.Color(),tmp=new T.Vector3(),mira=new T.Vector3(0,1.6,0);let ult=performance.now();
let lento=0,conta=0,escala=1;function quadro(ag){const bruto=ag-ult,dt=Math.min(.05,bruto/1000);if(bruto<200){lento+=bruto;if(++conta===50){if(lento/50>24&&escala>.75){escala-=.15;R.setPixelRatio(Math.min(devicePixelRatio,innerWidth<760?2:1.5)*escala);R.setSize(innerWidth,innerHeight,false)}lento=conta=0}}ult=ag;passo(dt);R.render(S,C);requestAnimationFrame(quadro)}
function passo(dt){tempo+=dt;const k=v=>1-Math.exp(-dt*v);
 aberto=lim(aberto+(querAbrir?dt/(calmo?.01:2.6):0));const ab=suave(lim(aberto/.62)),dentro=suave(lim((aberto-.3)/.7));
 portaD.rotation.y=ab*2.12;portaE.rotation.y=-ab*2.12;
 const ant=pos;pos+=(alvo-pos)*k(7);vel+=((pos-ant)/Math.max(dt,.001)*.55-vel)*k(5);
 vestir+=(querVestir-vestir)*k(querVestir?1.7:4);if(!querVestir&&vestir<.004)vestir=0;const vs=suave(lim(vestir*1.03));
 const it=atual(),brilho=ab*(1+.03*Math.sin(tempo*2));
 corAlvo.set(it?it.p.cor:'#c98a1e');fundo.material.uniforms.cor.value.lerp(corAlvo,k(3));fundo.material.uniforms.luz.value=.04+brilho*1.05;
 quente.intensity=brilho*6;quente.color.copy(fundo.material.uniforms.cor.value).lerp(tmp2,.62);luzChao.material.opacity=brilho*.55;luzChao.material.color.copy(quente.color);
 fresta.material.opacity=(1-lim(aberto*3))*(.5+.25*Math.sin(tempo*1.8));fresta.visible=aberto<.34;
 // câmera
 const zF=retrato?5.6:4.75,z=em(retrato?10.3:9.5,zF,dentro)+vs*(retrato?.95:.5),yM=em(retrato?1.62:1.68,retrato?1.4:1.56,dentro)-vs*(retrato?.56:.58);
 C.position.set(olho.x*.16*(retrato?0:1)+Math.sin(tempo*.25)*.05*(calmo?0:1),em(1.75,1.62,dentro)-olho.y*.06-vs*.12,z);mira.set(0,yM,0);C.lookAt(mira);
 if(!retrato){C.setViewOffset(innerWidth,innerHeight,-innerWidth*.03*dentro,0,innerWidth,innerHeight)}else C.clearViewOffset();
 // peças
 const N=n();for(const q of itens){const vi=vis.indexOf(q);let d=9;if(vi>=0){d=((vi-pos)%N+N)%N;if(d>N/2)d-=N}
  const salto=Math.abs(d-q.d)>N/2&&q.d!==9;q.d=d;const a=Math.abs(d),s=Math.sign(d),f=1-suave(lim(a)),meio=LG/2-.16;
  const gap=retrato?.3:.36,x=s*(suave(lim(a))*(retrato?.4:.62)+Math.max(0,a-1)*gap),lado=lim((meio-Math.abs(x))/.22+.0)*(vi>=0?1:0);
  q.vis=salto?0:q.vis+(lado-q.vis)*k(8);q.g.visible=q.vis>.02&&aberto>.02;if(!q.g.visible)continue;
  const sou=q===it?f*vs:0;
  q.g.position.set(x+0,YT-.21-f*.02-sou*(YT-.21-(q.p.h-(q.p.y-(yTopo[q.p.id]||100)))*q.e-.1),em(-.42,.95,f)+sou*.1);
  q.corpo.rotation.y=-s*(1-f)*1.08+(calmo?0:Math.sin(tempo*.7+q.p.c)*.05*(1-sou));q.corpo.rotation.z=lim(-vel*.035,-.16,.16)*(1-sou);
  const u=q.roupa.material.uniforms;u.t.value+=dt*(calmo?0:1);u.bal.value=lim(vel*.10,-.6,.6)*(1-sou);u.vol.value=1-sou;u.luz.value=em(.62,1.02,f)*(.3+.7*ab);u.alfa.value=q.vis*(1-suave(lim((sou-.93)/.06)));q.roupa.material.depthWrite=sou<.9;
  q.pes.visible=sou>.01;const w=q.pes.material.uniforms;w.rev.value=lim((sou-.08)/.88);w.topo.value=u.topo.value;w.alfa.value=1;q.pes.renderOrder=30;q.roupa.renderOrder=q===it&&f>.5?31:12-Math.round(a);
  q.cab.position.y=.045+sou*.75;q.cab.visible=sou<.7&&q.vis>.4;q.cab.traverse(m=>m.renderOrder=q.pes.renderOrder-1);}
 // nome gigante
 if(it){const pert=1-lim(Math.abs(pos-Math.round(pos))*3.2);if(mNome.map===null||(gig.userData.n!==it.p.capa&&mNome.opacity<.03)){if(fontes){mNome.map=texNome(it.p.capa);mNome.needsUpdate=true;gig.userData.n=it.p.capa}}
  const q=gig.userData.n===it.p.capa?pert*dentro*.93:0;mNome.opacity+=(q-mNome.opacity)*k(6);const larg=LG*.93,e=Math.min(larg/(mNome.map?.userData.w||1),(retrato?.8:1.35)*2048/560);gig.scale.set(e,e*560/2048,1);gig.position.y=retrato?1.5:1.32}
 magia.position.set(0,.1,1.0);const fm=querVestir?Math.sin(lim(vestir)*Math.PI):0;magia.material.uniforms.forca.value+=(fm*1.1-magia.material.uniforms.forca.value)*k(6);magia.visible=magia.material.uniforms.forca.value>.01;
 magia.material.uniforms.t.value=tempo*.32;varal.material.uniforms.t.value=vaga.material.uniforms.t.value=calmo?1:tempo;}
const fresta=new T.Mesh(new T.PlaneGeometry(.5,3.1),new T.MeshBasicMaterial({map:halo,color:'#ffdfa8',transparent:true,blending:T.AdditiveBlending,depthWrite:false}));fresta.position.set(0,1.6,.26);S.add(fresta);
const tmp2=new T.Color('#ffdf9a'),yTopo={vermelho:168,manteiga:92,bordado:80,branco:132,rosa:84,folhas:188,magenta:168,azul:48};let fontes=false;
document.fonts.load('300 60px Jost','ÉÇAR').then(()=>fontes=true,()=>fontes=true);
addEventListener('resize',tamanho);pinta();
window.__am={passo,R,S,C,itens,abre,vai,estado:()=>({aberto,pos,alvo,vestir,retrato,calls:R.info.render.calls,tri:R.info.render.triangles})};
tamanho();requestAnimationFrame(quadro);
