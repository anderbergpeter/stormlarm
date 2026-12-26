// ===== Bildskärm. Bufferten blir färg, sedan CRT via WebGL (vanlig canvas som reserv) =====
const cv=document.getElementById('spel'),IMG=new Uint32Array(W*H),IMG8=new Uint8Array(IMG.buffer);
const BW=96,BH=68,BL=new Float32Array(BW*BH*3),BT=new Float32Array(BW*BH*3),BL8=new Uint8Array(BW*BH*4);
let crt=1,gl=null,U={},ctx2=null,tmpC=null,SCR={x:0,y:0,w:1,h:1};
function cycles(t){const h=[9,8,8,7,1,7,8,8];for(let i=0;i<8;i++)CYC[i]=h[((t>>3)+i)&7];
 CYC[8]=(t>>4)&1?2:10;CYC[9]=(t>>4)&1?5:13;const ic=[6,14,3,1,3,14,6,6];for(let i=0;i<6;i++)CYC[10+i]=ic[((t>>2)+i)&7];CYC[16]=[4,10,7,10][(t>>2)&3];CYC[17]=[2,8,7,8][(t>>1)&3]}
function composite(){const f=FADE[clamp(Math.round(fade),-6,6)+6];for(let i=0;i<16;i++)LUT[i]=PAL[f[i]];for(let i=0;i<48;i++)LUT[16+i]=PAL[f[CYC[i]]];
 for(let y=0;y<H;y++){const o=y*W,b=LUT[BORD[y]],sy=y-OY-shy;IMG.fill(b,o,o+W);if(y<OY||y>=OY+PH||sy<0||sy>=PH)continue;const a=Math.max(0,shx),e=Math.min(PW,PW+shx),s=sy*PW-shx,d=o+OX;for(let x=a;x<e;x++)IMG[d+x]=LUT[FB[s+x]]}
 // mjuk glöd i låg upplösning
 for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){let r=0,g=0,b=0;for(let j=0;j<4;j+=1){let p=((y*4+j)*W+x*4+(j&1))*4;for(let i=0;i<2;i++,p+=8){r+=IMG8[p];g+=IMG8[p+1];b+=IMG8[p+2]}}const k=(y*BW+x)*3;BL[k]=r/8;BL[k+1]=g/8;BL[k+2]=b/8}
 for(let n=0;n<2;n++){for(let y=0;y<BH;y++)for(let x=0;x<BW;x++)for(let c=0;c<3;c++){const o=y*BW,a=Math.max(0,x-1),b=Math.min(BW-1,x+1),a2=Math.max(0,x-2),b2=Math.min(BW-1,x+2);BT[(o+x)*3+c]=(BL[(o+a2)*3+c]+BL[(o+b2)*3+c]+4*(BL[(o+a)*3+c]+BL[(o+b)*3+c])+6*BL[(o+x)*3+c])/16}
  for(let y=0;y<BH;y++){const a=Math.max(0,y-1)*BW,b=Math.min(BH-1,y+1)*BW,a2=Math.max(0,y-2)*BW,b2=Math.min(BH-1,y+2)*BW,o=y*BW;for(let x=0;x<BW;x++)for(let c=0;c<3;c++)BL[(o+x)*3+c]=(BT[(a2+x)*3+c]+BT[(b2+x)*3+c]+4*(BT[(a+x)*3+c]+BT[(b+x)*3+c])+6*BT[(o+x)*3+c])/16}}
 for(let i=0;i<BW*BH;i++){BL8[i*4]=BL[i*3];BL8[i*4+1]=BL[i*3+1];BL8[i*4+2]=BL[i*3+2];BL8[i*4+3]=255}}
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;uniform sampler2D t,b;uniform vec2 res;uniform vec4 scr;uniform float crt,tm;
const vec2 S=vec2(384.,272.);
float rr(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec3 pix(vec2 uv,float sc){vec2 s=uv*S,f=floor(s),r=s-f-.5;float g=.5-.5/sc;vec2 q=(r-clamp(r,-g,g))*sc+.5;return texture2D(t,(f+q)/S).rgb;}
void main(){vec2 fc=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);vec2 q=(fc-scr.xy)/scr.zw;vec2 c=q*2.-1.;
 vec2 w=c*(1.+crt*vec2(.018,.026)*(c.yx*c.yx));vec2 uv=w*.5+.5;float sc=max(1.,scr.w/S.y);
 float d=rr(w*scr.zw*.5,scr.zw*.5,scr.w*mix(.004,.045,crt));
 vec3 col;
 if(d<0.){vec3 a=pix(uv,sc);if(crt>.5){a.r=mix(a.r,pix(uv+vec2(.45/S.x,0.),sc).r,.55);a.b=mix(a.b,pix(uv-vec2(.45/S.x,0.),sc).b,.55);
   vec3 g=texture2D(b,uv).rgb;a=a*a;g=g*g;float l=dot(a,vec3(.3,.6,.1));float fr=fract(uv.y*S.y)-.5;
   float k=sc>1.7?.52:0.;a*=1.12-k*(1.-.55*l)*4.*fr*fr;
   float m=mod(gl_FragCoord.x,3.);a*=sc>2.2?vec3(m<1.?1.1:.95,m>=1.&&m<2.?1.1:.95,m>=2.?1.1:.95):vec3(1.);
   a+=g*.62;a*=1.-.34*dot(c*c,c*c)*.5;a+=.012*smoothstep(1.2,0.,length(c-vec2(-.55,-.75)));a=sqrt(a);}
  col=a*smoothstep(0.,-1.6,d);}
 else{float u=scr.w;vec2 n=clamp(uv,0.02,.98);vec2 mir=n-(uv-n)*1.6;vec3 g=texture2D(b,clamp(mir,.02,.98)).rgb;
  float bz=rr(w*scr.zw*.5,scr.zw*.5+u*.052,u*.07);
  if(bz<0.){float e=d/(u*.052);vec2 nn=normalize(w*scr.zw*.5+.001);float lit=.5-.5*nn.y;vec3 base=mix(vec3(.055,.05,.06),vec3(.15,.135,.14),lit*e);
   col=base+g*g*.75*pow(1.-e,1.6)+vec3(.16,.14,.13)*smoothstep(.86,1.,e)*(1.-lit*.4);}
  else{float f=exp(-bz/(u*.22));vec3 am=texture2D(b,clamp(uv,.1,.9)).rgb;vec2 v=fc/res;col=vec3(.035,.028,.05)*(1.1-v.y*.5)+am*am*.42*f;col*=mix(.5,1.,smoothstep(0.,u*.03,bz));}}
 col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5)-.5)/255.;
 gl_FragColor=vec4(col,1.);}`;
function initGL(){try{gl=cv.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false})}catch(e){}if(!gl)return false;const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)){console.error(gl.getShaderInfoLog(o));return null}return o};const v=mk(gl.VERTEX_SHADER,VS),f=mk(gl.FRAGMENT_SHADER,FS);if(!v||!f)return false;const p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))return false;gl.useProgram(p);
 const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const l=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
 for(const[u,i]of[['t',0],['b',1]]){gl.activeTexture(gl.TEXTURE0+i);const x=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,x);for(const[k,q]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,q);gl.uniform1i(gl.getUniformLocation(p,u),i)}
 for(const u of['res','scr','crt','tm'])U[u]=gl.getUniformLocation(p,u);return true}
if(!initGL()){gl=null;ctx2=cv.getContext('2d');if(ctx2){tmpC=document.createElement('canvas');tmpC.width=W;tmpC.height=H}}
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>{initGL();layout()});
const touch=matchMedia('(pointer:coarse)').matches||/[?#]touch/.test(location.href);if(touch)document.body.classList.add('touch');
function layout(){const ww=innerWidth,wh=innerHeight,portrait=wh>ww*1.05,AR=1.36;let dpr=Math.min(devicePixelRatio||1,3);if(ww*wh*dpr*dpr>3.4e6)dpr=Math.sqrt(3.4e6/(ww*wh));cv.width=Math.round(ww*dpr);cv.height=Math.round(wh*dpr);
 let w,h,x,y;if(portrait){const m=ww<520?12:34;w=Math.min(ww-2*m,(wh*(touch?.6:.84))*AR);h=w/AR;x=(ww-w)/2;y=touch?Math.max(18,(wh*.6-h)/2):Math.max(20,(wh-h)/2-18)}else{const m=wh<460?10:Math.max(22,wh*.052),b=touch?0:30;h=Math.min(wh-2*m-b,(ww-2*m)/AR);w=h*AR;x=(ww-w)/2;y=(wh-b-h)/2}
 SCR={x,y,w,h,d:dpr};document.body.style.setProperty('--padtop',(portrait?y+h+Math.max(20,h*.06):0)+'px');document.body.classList.toggle('portrait',portrait);
 if(gl)gl.viewport(0,0,cv.width,cv.height)}
addEventListener('resize',layout);layout();
function present(t){composite();if(gl){gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,IMG8);gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,BW,BH,0,gl.RGBA,gl.UNSIGNED_BYTE,BL8);const d=SCR.d;gl.uniform2f(U.res,cv.width,cv.height);gl.uniform4f(U.scr,SCR.x*d,SCR.y*d,SCR.w*d,SCR.h*d);gl.uniform1f(U.crt,crt);gl.uniform1f(U.tm,t);gl.drawArrays(gl.TRIANGLES,0,3)}
 else if(ctx2){tmpC.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(IMG8.buffer),W,H),0,0);const d=SCR.d;ctx2.fillStyle='#0b0910';ctx2.fillRect(0,0,cv.width,cv.height);ctx2.imageSmoothingEnabled=false;ctx2.drawImage(tmpC,SCR.x*d,SCR.y*d,SCR.w*d,SCR.h*d)}}

// ===== Styrning. Tangentbord, handkontroll och pekskärm =====
const K={up:false,down:false,left:false,right:false,fire:false},KB={},TC={x:0,y:0,f:false},HIT={fire:false,left:false,right:false,up:false,down:false,any:false},PREV={};
const KM={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'fire',Enter:'fire',ControlLeft:'fire',KeyX:'fire'};let tapFire=0,tapX=null;
addEventListener('keydown',e=>{if(e.metaKey||e.altKey||(e.ctrlKey&&e.code!=='ControlLeft'))return;if(e.target.closest&&e.target.closest('button')&&(e.code==='Enter'||e.code==='Space'))return;const k=KM[e.code];audioOn();if(k){KB[k]=true;e.preventDefault()}if(!e.repeat){if(e.code==='KeyP'||e.code==='Escape')togglePause();if(e.code==='KeyM')doMute();if(e.code==='KeyC')doCrt();if(e.code==='KeyF')doFull()}});
addEventListener('keyup',e=>{const k=KM[e.code];if(k)KB[k]=false});
addEventListener('blur',()=>{for(const k in KB)KB[k]=false;if(!paused&&SC&&SC.live)togglePause(true)});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!paused&&SC&&SC.live)togglePause(true);if(AC)AC.suspend()}else if(AC)AC.resume()});
cv.addEventListener('pointerdown',e=>{audioOn();window.focus();const q=[(e.clientX-SCR.x)/SCR.w*W-OX,(e.clientY-SCR.y)/SCR.h*H-OY];if(paused){togglePause(false);return}if(SC&&SC.tap&&SC.tap(q[0],q[1]))return;if(!SC||!SC.live)tapFire=3});
const stick=document.getElementById('stick'),knob=document.getElementById('knob'),fbtn=document.getElementById('eld');
{let id=null,cx=0,cy=0;const mv=e=>{if(e.pointerId!==id)return;let x=e.clientX-cx,y=e.clientY-cy;const d=Math.hypot(x,y),m=46;if(d>m){x*=m/d;y*=m/d}TC.x=x/m;TC.y=y/m;knob.style.transform=`translate(${x}px,${y}px)`};
 stick.addEventListener('pointerdown',e=>{audioOn();id=e.pointerId;stick.setPointerCapture(id);const r=stick.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;mv(e);e.preventDefault()});stick.addEventListener('pointermove',mv);const up=e=>{if(e.pointerId===id){id=null;TC.x=TC.y=0;knob.style.transform=''}};stick.addEventListener('pointerup',up);stick.addEventListener('pointercancel',up);
 fbtn.addEventListener('pointerdown',e=>{audioOn();if(paused)togglePause(false);TC.f=true;fbtn.setPointerCapture(e.pointerId);e.preventDefault()});const fu=()=>{TC.f=false};fbtn.addEventListener('pointerup',fu);fbtn.addEventListener('pointercancel',fu);for(const el of[stick,fbtn])el.addEventListener('contextmenu',e=>e.preventDefault())}
function readInput(){let gx=0,gy=0,gf=false;try{for(const g of navigator.getGamepads?navigator.getGamepads():[])if(g&&g.connected){gx=g.axes[0]||0;gy=g.axes[1]||0;const b=g.buttons;if(b[12]&&b[12].pressed)gy=-1;if(b[13]&&b[13].pressed)gy=1;if(b[14]&&b[14].pressed)gx=-1;if(b[15]&&b[15].pressed)gx=1;gf=!!((b[0]&&b[0].pressed)||(b[7]&&b[7].pressed));if(gf)audioOn();break}}catch(e){}
 K.up=!!KB.up||TC.y<-.35||gy<-.4;K.down=!!KB.down||TC.y>.45||gy>.4;K.left=!!KB.left||TC.x<-.35||gx<-.4;K.right=!!KB.right||TC.x>.35||gx>.4;K.fire=!!KB.fire||TC.f||gf||tapFire>0;if(tapFire>0)tapFire--;
 for(const k in K){HIT[k]=K[k]&&!PREV[k];PREV[k]=K[k]}}
let paused=false;const bP=document.getElementById('paus'),bM=document.getElementById('ljud'),bC=document.getElementById('crt'),bF=document.getElementById('full');
function togglePause(v){if(!SC||(!SC.live&&!paused))return;paused=v===undefined?!paused:v;bP.textContent=paused?'Fortsätt':'Paus';if(paused){engine(0);if(songNode)mGain.gain.value=.12}else if(AC)mGain.gain.value=muted?0:.5}
function doMute(){audioOn();setMute(!muted);bM.textContent=muted?'Ljud av':'Ljud på';bM.setAttribute('aria-pressed',!muted);save()}
function doCrt(){crt=crt?0:1;bC.textContent=crt?'CRT på':'CRT av';bC.setAttribute('aria-pressed',!!crt);save()}
function doFull(){const d=document.documentElement;try{if(document.fullscreenElement)document.exitFullscreen();else if(d.requestFullscreen){const p=d.requestFullscreen();if(p&&p.catch)p.catch(()=>{})}}catch(e){}}
for(const[b,f]of[[bP,()=>togglePause()],[bM,doMute],[bC,doCrt],[bF,doFull]])b.addEventListener('click',e=>{f();b.blur()});
if(!document.fullscreenEnabled)bF.hidden=true;
function save(){try{localStorage.setItem('stormlarm',JSON.stringify({hi:G.hi,diff:G.diff,muted,crt,top:G.top}))}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem('stormlarm')||'{}');G.hi=s.hi|0;G.diff=s.diff===undefined?1:clamp(s.diff|0,0,2);G.top=clamp(s.top|0,0,4);if(s.muted)muted=true;if(s.crt===0)crt=0}catch(e){}bM.textContent=muted?'Ljud av':'Ljud på';bC.textContent=crt?'CRT på':'CRT av'}
