// ===== Grafikmotor. Allt ritas som färgindex i en 320x200 buffert med 16 färger =====
const W=384,H=272,OX=32,OY=36,PW=320,PH=200,VH=176;
const FB=new Uint8Array(PW*PH),BORD=new Uint8Array(H);
const PALHEX=['000000','ffffff','8a3338','70d4cc','8f3f9e','56b04c','2f2d9f','f2f56c','95552a','5a3b00','cb7177','4a4a4a','7d7d7d','aaffa0','726ff0','b4b4b4'];
const PAL=new Uint32Array(16),PRGB=[];
PALHEX.forEach((h,i)=>{const r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4),16);PRGB.push([r,g,b]);PAL[i]=(255<<24|b<<16|g<<8|r)>>>0});
const DARK=[0,15,9,14,6,11,0,10,2,0,8,0,11,5,6,12],LITE=[11,1,10,1,14,13,14,1,7,8,7,12,15,1,3,1];
const FADE=[];for(let l=-6;l<=6;l++){const a=[];for(let c=0;c<16;c++){let k=c;for(let i=0;i<Math.abs(l);i++)k=l<0?LITE[k]:DARK[k];a.push(k)}FADE.push(a)}
let fade=0;                      // 0 normal, 6 svart, minus 6 vitt
const CYC=new Uint8Array(48),LUT=new Uint32Array(256);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const R={ice:[0,6,14,3,1],night:[0,6,4,14,3],fire:[0,9,2,8,7,1],honey:[0,9,8,7,1],steel:[0,11,12,15,1],purp:[0,6,4,10,7],green:[0,11,5,13,1],dawn:[6,4,2,8,7,1],hot:[2,8,7,1],frost:[6,14,3,1]};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.random()*a.length|0];
function dith(r,v,x,y){const f=v*(r.length-1);if(f<=0)return r[0];const i=f|0;if(i>=r.length-1)return r[r.length-1];return r[f-i>BAY[(y&3)*4+((x>>1)&3)]?i+1:i]}
const hard=(r,v)=>r[clamp(v*r.length|0,0,r.length-1)];
function hash(x,y,s=0){let h=(x*374761393+y*668265263+s*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function vnoise(x,y,per,s){const xi=Math.floor(x),yi=Math.floor(y),fx=smooth(x-xi),fy=smooth(y-yi),m=v=>((v%per)+per)%per;return lerp(lerp(hash(m(xi),yi,s),hash(m(xi+1),yi,s),fx),lerp(hash(m(xi),yi+1,s),hash(m(xi+1),yi+1,s),fx),fy)}
function fbm(x,y,per,s,o=4){let v=0,a=.5,t=0;for(let i=0;i<o;i++){v+=a*vnoise(x,y,per,s+i);t+=a;a*=.5;x*=2;y*=2;per*=2}return v/t}

let clipB=PH;
function px(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x>=0&&x<PW&&y>=0&&y<clipB)FB[y*PW+x]=c}
function rect(x,y,w,h,c){let x0=Math.max(0,x|0),y0=Math.max(0,y|0),x1=Math.min(PW,(x|0)+(w|0)),y1=Math.min(clipB,(y|0)+(h|0));if(x1<=x0)return;for(let j=y0;j<y1;j++)FB.fill(c,j*PW+x0,j*PW+x1)}
function line(x0,y0,x1,y1,c){x0|=0;y0|=0;x1|=0;y1|=0;if(Math.abs(x0)>2000||Math.abs(x1)>2000||Math.abs(y0)>2000||Math.abs(y1)>2000)return;const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(;;){if(x0>=0&&x0<PW&&y0>=0&&y0<clipB)FB[y0*PW+x0]=c;if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}}
function disc(cx,cy,r,c){for(let y=Math.max(0,Math.ceil(cy-r));y<=Math.min(clipB-1,cy+r);y++){const w=Math.sqrt(Math.max(0,r*r-(y-cy)*(y-cy)));const a=Math.max(0,Math.round(cx-w)),b=Math.min(PW,Math.round(cx+w)+1);if(b>a)FB.fill(c,y*PW+a,y*PW+b)}}
function ring(cx,cy,r,c,n){n=n||Math.max(12,r*3|0);for(let i=0;i<n;i++){const a=i/n*6.2832;px(cx+Math.cos(a)*r,cy+Math.sin(a)*r,c)}}
function poly(cx,cy,r,n,rot,c,sq=1){let ax,ay;for(let i=0;i<=n;i++){const a=rot+i/n*6.28319,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*sq;if(i)line(ax,ay,x,y,c);ax=x;ay=y}}
function ball(cx,cy,r,ramp,lx=-.5,ly=-.6,amb=.12){for(let y=Math.max(0,Math.ceil(cy-r));y<=Math.min(clipB-1,cy+r);y++)for(let x=Math.max(0,Math.ceil(cx-r));x<=Math.min(PW-1,cx+r);x++){const nx=(x-cx)/r,ny=(y-cy)/r,q=nx*nx+ny*ny;if(q<1){const l=nx*lx+ny*ly+Math.sqrt(1-q)*.62;FB[y*PW+x]=dith(ramp,clamp(amb+l*.95,0,1),x,y)}}}

// Sprites: w, h, d (255 = genomskinlig)
function bake(w,h,fn,outline=true){const d=new Uint8Array(w*h).fill(255);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=fn(x-w/2+.5,y-h/2+.5,x,y);if(c>=0)d[y*w+x]=c}
 if(outline){const o=d.slice();for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(o[y*w+x]===255&&((x&&o[y*w+x-1]<255)||(x<w-1&&o[y*w+x+1]<255)||(y&&o[(y-1)*w+x]<255)||(y<h-1&&o[(y+1)*w+x]<255)))d[y*w+x]=0}
 return{w,h,d}}
function blit(s,cx,cy,tint=-1,flip=false){const x0=Math.round(cx-s.w/2),y0=Math.round(cy-s.h/2);for(let y=0;y<s.h;y++){const Y=y0+y;if(Y<0||Y>=clipB)continue;for(let x=0;x<s.w;x++){const X=x0+x;if(X<0||X>=PW)continue;const c=s.d[y*s.w+(flip?s.w-1-x:x)];if(c!==255)FB[Y*PW+X]=tint>=0&&c?tint:c}}}
// Ljusstyrkesprites skalas fritt och rastreras först på skärmen
function bakeShade(n,fn){const s=new Uint8Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=fn((x+.5)/n*2-1,(y+.5)/n*2-1);if(v>=0)s[y*n+x]=1+clamp(v,0,1)*254}return{n,s}}
function shade(sp,cx,cy,r,ramp,br=1){if(r<1){px(cx,cy,ramp[ramp.length-2]);return}const x0=Math.max(0,Math.ceil(cx-r)),x1=Math.min(PW-1,cx+r),y0=Math.max(0,Math.ceil(cy-r)),y1=Math.min(clipB-1,cy+r),k=sp.n/(2*r);for(let y=y0;y<=y1;y++){const sy=Math.min(sp.n-1,(y-cy+r)*k|0)*sp.n;for(let x=x0;x<=x1;x++){const v=sp.s[sy+Math.min(sp.n-1,(x-cx+r)*k|0)];if(v)FB[y*PW+x]=dith(ramp,(v-1)/254*br,x,y)}}}

// ===== Egen teckenuppsättning 8x8 =====
const GL={A:'7CC6C6FEC6C6C6',B:'FCC6C6FCC6C6FC',C:'7EC0C0C0C0C07E',D:'FCC6C6C6C6C6FC',E:'FEC0C0F8C0C0FE',F:'FEC0C0F8C0C0C0',G:'7EC0C0CEC6C67E',H:'C6C6C6FEC6C6C6',I:'7E18181818187E',J:'1E06060606C67C',K:'C6CCD8F0D8CCC6',L:'C0C0C0C0C0C0FE',M:'C6EEFED6C6C6C6',N:'C6E6F6DECEC6C6',O:'7CC6C6C6C6C67C',P:'FCC6C6FCC0C0C0',Q:'7CC6C6C6D6CC76',R:'FCC6C6FCD8CCC6',S:'7EC0C07C0606FC',T:'7E181818181818',U:'C6C6C6C6C6C67C',V:'C6C6C6C66C3810',W:'C6C6C6D6FEEEC6',X:'C6C66C386CC6C6',Y:'C6C6C67E06067C',Z:'FE060C3860C0FE','Å':'3828387CC6FEC6','Ä':'6C007CC6FEC6C6','Ö':'6C007CC6C6C67C',
0:'7CC6CED6E6C67C',1:'1838781818187E',2:'FC06067CC0C0FE',3:'FC06063C0606FC',4:'C6C6C6FE060606',5:'FEC0C0FC0606FC',6:'7EC0C0FCC6C67C',7:'FE060C18303030',8:'7CC6C67CC6C67C',9:'7CC6C67E0606FC','.':'00000000001818',',':'00000000181830','!':'18181818180018','?':'7CC6061C300030',':':'00181800181800','"':'6C6C4800000000','/':'060C18183060C0','*':'006C38FE386C00','(':'1C30303030301C',')':'380C0C0C0C0C38','<':'0C18306030180C','>':'6030180C183060','+':'0018187E181800','%':'C6CC183066C600','=':'007E00007E0000','\u2588':'FFFFFFFFFFFFFFFF','\u2665':'6CFEFEFE7C3810'};
// Å Ä Ö får full höjd med prickar ovanför, utom i trånga rader
const ACC={'Å':['A',[0x38,0x28,0x38]],'Ä':['A',[0x6C,0x6C,0]],'Ö':['O',[0x6C,0x6C,0]]};let tight=false;
const FONT={};for(const k in GL){const a=[];for(let i=0;i<8;i++)a.push(parseInt(GL[k].substr(i*2,2)||'0',16)||0);FONT[k]=a}
// c kan vara en färg eller en lista med åtta färger, en per rad
function text(s,x,y,c,sh=-1,sc=1){s=String(s).toUpperCase();for(let i=0;i<s.length;i++){const ac=!tight&&ACC[s[i]],g=FONT[ac?ac[0]:s[i]];if(!g)continue;const X=x+i*8*sc;if(X>PW||X<-8*sc)continue;if(ac){const q=typeof c==='number'?c:c[0]===9?8:c[0];ac[1].forEach((b,r)=>{for(let k=0;k<8;k++)if(b&128>>k){if(sh>=0)rect(X+k*sc+1,y+(r-3)*sc+1,sc,sc,sh);rect(X+k*sc,y+(r-3)*sc,sc,sc,q)}})}for(let r=0;r<8;r++){const b=g[r];if(!b)continue;const col=typeof c==='number'?c:c[r%c.length];for(let k=0;k<8;k++)if(b&128>>k){if(sc===1){if(sh>=0)px(X+k+1,y+r+1,sh);px(X+k,y+r,col)}else{if(sh>=0)rect(X+k*sc+1,y+r*sc+1,sc,sc,sh);rect(X+k*sc,y+r*sc,sc,sc,col)}}}}}
const ctext=(s,y,c,sh=-1,sc=1)=>text(s,Math.round(160-String(s).length*4*sc),y,c,sh,sc);
function wrap(s,n){const o=[];let l='';for(const w of s.split(' ')){if((l+' '+w).trim().length>n){o.push(l);l=w}else l=(l+' '+w).trim()}o.push(l);return o}
const shine=t=>{const a=[];for(let r=0;r<8;r++)a.push([10,7,7,1,1,7,7,8][(r+(t>>2))&7]);return a},icy=t=>{const a=[];for(let r=0;r<8;r++)a.push([14,14,3,1,1,3,3,14][(r+(t>>2))&7]);return a};

// ===== Partiklar, stötvågor, skak =====
let parts=[],waves=[],shake=0,shx=0,shy=0,redFlash=0;
function part(x,y,vx,vy,life,ramp,size=1,g=0,drag=.98){if(parts.length>520)parts.shift();parts.push({x,y,vx,vy,l:life,m:life,ramp,s:size,g,d:drag})}
function stepFx(){for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=p.d;p.vy*=p.d;p.l--}parts=parts.filter(p=>p.l>0);for(const w of waves){w.r+=w.v;w.v*=.965;w.l--}waves=waves.filter(w=>w.l>0);shake*=.9;if(shake<.3)shake=0;const k=calm?0:shake;shx=Math.round(rnd(-k,k));shy=Math.round(rnd(-k,k)*.7);if(redFlash>0)redFlash--;if(flash>0)flash--;if(msgs[0]&&--msgs[0].l<=0)msgs.shift()}
function drawFx(ox=0,oy=0){for(const w of waves){const c=w.ramp[clamp((w.l/w.m)*w.ramp.length|0,0,w.ramp.length-1)];if(w.hex){ring(w.x-ox,w.y-oy,w.r,c);ring(w.x-ox,w.y-oy,w.r-3,c)}else{ring(w.x-ox,w.y-oy,w.r,c);ring(w.x-ox,w.y-oy,w.r-1,c)}}
 for(const p of parts){const c=p.ramp[clamp((p.l/p.m)*p.ramp.length|0,0,p.ramp.length-1)],s=p.s*(p.l/p.m>.5?1:.6);if(s>=1.5)rect(p.x-ox-s/2,p.y-oy-s/2,Math.ceil(s),Math.ceil(s),c);else px(p.x-ox,p.y-oy,c)}}
const RF=[0,9,2,8,7,1],RI=[0,6,14,3,1],RH=[9,8,7,1],RG=[11,5,13,1];
function boom(x,y,s,cold){const n=Math.min(90,s*4|0),r=cold?RI:RF;for(let i=0;i<n;i++){const a=rnd(6.283),v=rnd(.2,1)*Math.sqrt(s)*.7;part(x+rnd(-s,s)*.2,y+rnd(-s,s)*.2,Math.cos(a)*v,Math.sin(a)*v,ri(18,46),i%4?r:(cold?R.steel:RF),rnd(1,1+s*.16),.02,.95)}waves.push({x,y,r:s*.3,v:s*.11,l:22,m:22,ramp:r,hex:s>14});if(s>24)waves.push({x,y,r:2,v:s*.17,l:34,m:34,ramp:r,hex:true});shake=Math.min(9,shake+s*.2)}

// Stjärnfält för titel och bakgrunder
const ST=[];for(let i=0;i<150;i++)ST.push([rnd(320),rnd(200),ri(0,2)]);
function stars(t,dx=.3,h=VH,dy=0){for(const s of ST){const k=(s[2]+1)*.5,x=((s[0]-t*dx*k)%320+320)%320,y=((s[1]+t*dy*k)%h+h)%h;px(x,y,[11,14,1][s[2]]);if(s[2]===2&&((t>>4)+(s[0]|0))%9===0){px(x-1,y,3);px(x+1,y,3);px(x,y-1,3);px(x,y+1,3)}}}


// ===== Titellogga, bokstäver av streck med stålglans =====
const LS={S:[[1,.12,.8,0],[.8,0,.2,0],[.2,0,0,.16],[0,.16,0,.34],[0,.34,.2,.48],[.2,.48,.8,.52],[.8,.52,1,.66],[1,.66,1,.84],[1,.84,.8,1],[.8,1,.2,1],[.2,1,0,.88]],T:[[0,0,1,0],[.5,0,.5,1]],O:[[.25,0,.75,0],[.75,0,1,.2],[1,.2,1,.8],[1,.8,.75,1],[.75,1,.25,1],[.25,1,0,.8],[0,.8,0,.2],[0,.2,.25,0]],R:[[0,0,0,1],[0,0,.75,0],[.75,0,1,.16],[1,.16,1,.4],[1,.4,.75,.56],[.75,.56,0,.56],[.5,.56,1,1]],M:[[0,1,0,0],[0,0,.5,.5],[.5,.5,1,0],[1,0,1,1]],L:[[0,0,0,1],[0,1,1,1]],A:[[0,1,0,.34],[0,.34,.5,0],[.5,0,1,.34],[1,.34,1,1],[0,.66,1,.66]]};
const LOGO=(()=>{const w=312,h=50,d=new Float32Array(w*h).fill(99),n=new Float32Array(w*h),lw=21,lh=33;'STORMLARM'.split('').forEach((ch,i)=>{const ox=11+i*33.3,sl=.16;const segs=LS[ch].map(s=>[ox+s[0]*lw+(1-s[1])*lh*sl,8+s[1]*lh,ox+s[2]*lw+(1-s[3])*lh*sl,8+s[3]*lh]);
 for(let y=0;y<h;y++)for(let x=Math.max(0,ox-9|0);x<Math.min(w,ox+lw+16);x++)for(const s of segs){const vx=s[2]-s[0],vy=s[3]-s[1],t=clamp(((x-s[0])*vx+(y-s[1])*vy)/(vx*vx+vy*vy),0,1),ax=x-s[0]-vx*t,ay=y-s[1]-vy*t,q=Math.max(Math.abs(ax),Math.abs(ay))*.8+Math.hypot(ax,ay)*.25;if(q<d[y*w+x]){d[y*w+x]=q;n[y*w+x]=q>.01?(-ax*.5-ay*.86)/Math.hypot(ax,ay):0}}});return{w,h,d,n}})();
function logo(x0,y0,t){const L=LOGO;for(let y=0;y<L.h;y++)for(let x=0;x<L.w;x++){const d=L.d[y*L.w+x];if(d>7)continue;const X=x0+x,Y=y0+y;let c;if(d>5.6)c=0;else if(d>3.9){const l=L.n[y*L.w+x];c=l>.3?1:l>-.25?14:6}else{const v=(y-6)/36,sw=((x+y*.7-t*2.4)%460+460)%460;if(v<.5){let k=1-v*1.5;if(sw<30)k+=.7*(1-Math.abs(sw-15)/15);c=dith([6,14,3,1],clamp(k,0,1),X,Y)}else{let k=(v-.5)*2;if(sw<30)k+=.7*(1-Math.abs(sw-15)/15);c=dith([0,2,8,7,1],clamp(.12+k*.75,0,1),X,Y)}}px(X,Y,c)}}
