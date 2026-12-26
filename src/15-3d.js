// ===== 3D motor. Polygoner och landskap rastreras till samma 16 färger, med djupbuffert =====
const F=200,VZ=new Float32Array(PW*VH);let TB=FB,TZ=VZ,TW=PW,TT=VH;
const cam={x:0,y:0,z:0,yaw:0,tr:0,hor:80,cx:160};
function useBuf(b,z,w,h){TB=b;TZ=z;TW=w;TT=h}
const L0=(v=>{const l=Math.hypot(...v);return v.map(a=>a/l)})([-.55,.75,-.45]);
function fillTri(a,b,c,ramp,v){if(b[1]<a[1]){const t=a;a=b;b=t}if(c[1]<a[1]){const t=a;a=c;c=t}if(c[1]<b[1]){const t=b;b=c;c=t}
 const y0=Math.max(0,Math.ceil(a[1])),y1=Math.min(TT-1,Math.ceil(c[1])-1);if(y1<y0)return;const n=ramp.length-1,f=clamp(v,0,1)*n,i=Math.min(n,f|0),lo=ramp[i],hi=ramp[Math.min(n,i+1)],fr=f-i,H=c[1]-a[1];
 for(let y=y0;y<=y1;y++){const t=(y-a[1])/H;let xl=a[0]+(c[0]-a[0])*t,zl=a[2]+(c[2]-a[2])*t,xr,zr;if(y<b[1]){const u=(y-a[1])/(b[1]-a[1]);xr=a[0]+(b[0]-a[0])*u;zr=a[2]+(b[2]-a[2])*u}else{const q=c[1]-b[1],u=q?(y-b[1])/q:0;xr=b[0]+(c[0]-b[0])*u;zr=b[2]+(c[2]-b[2])*u}
  if(xl>xr){let q=xl;xl=xr;xr=q;q=zl;zl=zr;zr=q}const x0=Math.max(0,Math.ceil(xl)),x1=Math.min(TW-1,Math.ceil(xr)-1);if(x1<x0)continue;const dz=(zr-zl)/((xr-xl)||1);let z=zl+(x0-xl)*dz,o=y*TW+x0;const br=(y&3)*4;for(let x=x0;x<=x1;x++,o++,z+=dz)if(z>TZ[o]){TZ[o]=z;TB[o]=fr>BAY[br+((x>>1)&3)]?hi:lo}}}
// polygon i världen, klipps mot närplanet
function poly3(P,ramp,v){const C=[];for(const p of P){const dz=p[2]-cam.z;C.push([p[0]-cam.x-cam.yaw*dz,p[1]-cam.y,dz])}const near=2,O=[];for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length],ia=a[2]>=near,ib=b[2]>=near;if(ia)O.push(a);if(ia!==ib){const t=(near-a[2])/(b[2]-a[2]);O.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,near])}}
 if(O.length<3)return;const S=O.map(p=>{const k=F/p[2],x=cam.cx+p[0]*k;return[x,cam.hor-p[1]*k+(x-cam.cx)*cam.tr,1/p[2]]});for(let i=1;i<S.length-1;i++)fillTri(S[0],S[i],S[i+1],ramp,v)}
function proj(x,y,z){const dz=z-cam.z;if(dz<2)return null;const k=F/dz,sx=cam.cx+(x-cam.x-cam.yaw*dz)*k;return[sx,cam.hor-(y-cam.y)*k+(sx-cam.cx)*cam.tr,dz,k]}
function pz(x,y,iz,c){x|=0;y|=0;if(x<0||y<0||x>=TW||y>=TT)return;const o=y*TW+x;if(iz>=TZ[o])TB[o]=c}
function line3(a,b,c,th=0){let p=proj(...a),q=proj(...b);if(!p||!q)return;const n=Math.min(700,Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]),1)|0);for(let i=0;i<=n;i++){const t=i/n,x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t,iz=1/p[2]+(1/q[2]-1/p[2])*t+.0004;pz(x,y,iz,c);if(th)pz(x+1,y,iz,c)}}
function disc3(x,y,z,r,c){const p=proj(x,y,z);if(!p)return;const R=Math.max(.6,r*p[3]),iz=1/p[2]+.001;if(R>90)return;for(let j=-R;j<=R;j++){const w=Math.sqrt(Math.max(0,R*R-j*j));for(let i=-w;i<=w;i++)pz(p[0]+i,p[1]+j,iz,c)}}
function ball3(x,y,z,r,ramp){const p=proj(x,y,z);if(!p)return;const R=r*p[3];if(R<1.2){disc3(x,y,z,r,ramp[ramp.length-1]);return}if(R>140)return;const iz=1/p[2]+.0006;for(let j=Math.max(-R,-p[1]);j<=R;j++)for(let i=-R;i<=R;i++){const q=(i*i+j*j)/(R*R);if(q<1){const l=.12+(-i*.5-j*.6)/R*.9+Math.sqrt(1-q)*.55,X=p[0]+i|0,Y=p[1]+j|0;pz(X,Y,iz,dith(ramp,clamp(l,0,1),X,Y))}}}
const rot=(yaw,pit,rol)=>{const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pit),d=Math.sin(pit),e=Math.cos(rol),f=Math.sin(rol);return[a*e+b*d*f,a*f-b*d*e,b*c,-c*f,c*e,d,-b*e+a*d*f,-b*f-a*d*e,a*c]};
function mesh(m,R3,s,X,Y,Z,amb=.24,dim=1,over){const V=m.v.map(p=>{const x=p[0]*s,y=p[1]*s,z=p[2]*s;return[X+R3[0]*x+R3[1]*y+R3[2]*z,Y+R3[3]*x+R3[4]*y+R3[5]*z,Z+R3[6]*x+R3[7]*y+R3[8]*z]});
 for(const f of m.f){const P=f[0].map(i=>V[i]),a=P[0],b=P[1],c=P[2],ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],wx=c[0]-a[0],wy=c[1]-a[1],wz=c[2]-a[2];let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;const face=nx*(a[0]-cam.x-cam.yaw*(a[2]-cam.z))+ny*(a[1]-cam.y)+nz*(a[2]-cam.z);if(face>0){if(!f[2])continue;nx=-nx;ny=-ny;nz=-nz}
  const li=nx*L0[0]+ny*L0[1]+nz*L0[2];poly3(P,over||f[1],f[3]!==undefined?f[3]:(amb+Math.max(0,li)*.8+Math.max(0,-li)*.06)*dim)}}
// Modeller byggs av tvärsnitt och plattor
function loft(m,secs,ramp,sides=6,rampTop){const base=m.v.length;for(const[z,w,h,y,sq=0]of secs)for(let i=0;i<sides;i++){const a=(i+.5)/sides*6.28319;const c=Math.cos(a),s=Math.sin(a),k=1+sq*.3*Math.abs(Math.sin(2*a));m.v.push([c*w*k,y+s*h*k,z])}
 for(let k=0;k<secs.length-1;k++)for(let i=0;i<sides;i++){const j=(i+1)%sides,a=base+k*sides;m.f.push([[a+i,a+j,a+sides+j,a+sides+i],rampTop&&i<sides/2?rampTop:ramp,1])}
 const e=base+(secs.length-1)*sides;m.f.push([[...Array(sides).keys()].map(i=>e+i),ramp,1]);m.f.push([[...Array(sides).keys()].map(i=>base+i),ramp,1])}
function plate(m,pts,ramp,mir,v){const b=m.v.length;m.v.push(...pts);const f=[pts.map((_,i)=>b+i),ramp,1];if(v!==undefined)f.push(v);m.f.push(f);if(mir){const c=m.v.length;m.v.push(...pts.map(p=>[-p[0],p[1],p[2]]));const g=[pts.map((_,i)=>c+i),ramp,1];if(v!==undefined)g.push(v);m.f.push(g)}}
function boxM(m,x0,x1,y0,y1,z0,z1,r,rt){const q=(p,a)=>plate(m,p,a);q([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],r);q([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],r);q([[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],r);q([[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[x1,y0,z1]],r);q([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],rt||r)}
const mk=f=>{const m={v:[],f:[]};f(m);return m};
const ST1=[0,11,12,15,1],ST2=[11,12,15,15,1],OR=[9,2,8,7,1],RD=[0,9,2,10,1];
// Eget plan. Tung tvåmotorig jakt med nosvingar, kapade vingar och lutande fenor
const JET=mk(m=>{loft(m,[[7,.06,.06,-.15],[5.4,.4,.34,-.08],[3.4,.72,.6,.06],[1,1.05,.74,.05,.4],[-2,1.35,.62,0,.8],[-4.6,1.25,.52,0,.8]],ST1,8);
 loft(m,[[4.4,.05,.05,.56],[3.5,.36,.36,.68],[2.3,.42,.44,.74],[.7,.2,.16,.8]],[6,14,3,1],6);
 plate(m,[[1,.05,1.9],[5.6,-.2,-1.9],[5.6,-.2,-3.5],[1.2,.05,-3.6]],ST2,1);plate(m,[[4.6,-.12,-1.1],[5.62,-.19,-1.9],[5.62,-.19,-3.5],[4.6,-.12,-3.52]],OR,1);
 plate(m,[[.7,.2,3.6],[2.6,.3,2.3],[2.6,.3,1.7],[.9,.2,2]],ST1,1);
 plate(m,[[.95,.5,-1.7],[1.9,2.7,-3.9],[1.9,2.7,-5],[1.05,.5,-4.5]],ST1,1);plate(m,[[1.62,2.05,-3.24],[1.92,2.72,-3.9],[1.92,2.72,-5],[1.64,2.05,-4.86]],OR,1);
 for(const s of[-1,1]){const n={v:[],f:[]};loft(n,[[2.2,.42,.42,-.42,1],[-1,.5,.5,-.3,1],[-4.8,.56,.54,-.1],[-5.6,.42,.42,-.1]],[0,11,11,12,15],8);const b=m.v.length;m.v.push(...n.v.map(p=>[p[0]+s*.72,p[1],p[2]]));m.f.push(...n.f.map(f=>[f[0].map(i=>i+b),...f.slice(1)]))}
 boxM(m,-5.75,-5.5,-.4,0,-3.9,-.7,ST1);boxM(m,5.5,5.75,-.4,0,-3.9,-.7,ST1)});
const DRONE=mk(m=>{plate(m,[[0,.25,2],[3,0,-1.4],[1.1,.1,-.7],[0,.35,-1.3]],[2,2,10,7,1],1);plate(m,[[0,.25,2],[3,0,-1.4],[1.1,-.2,-.7],[0,-.4,-1.3]],[0,9,9,2],1);plate(m,[[0,.3,-.2],[0,1.4,-1.7],[0,1.2,-2.1],[0,.3,-1.4]],RD)});
const MISS=mk(m=>{loft(m,[[1.6,.03,.03,0],[1,.2,.2,0],[-1.4,.2,.2,0]],[11,12,15,1],6);plate(m,[[.15,0,-.7],[.7,0,-1.4],[.15,0,-1.4]],RD,1);plate(m,[[0,.15,-.7],[0,.7,-1.4],[0,.15,-1.4]],RD)});
const BOAT=mk(m=>{for(const s of[-1,1])plate(m,[[s*2.4,0,-9],[s*3,2.6,-9.4],[s*3,2.8,4],[0,3.4,11],[0,0,8.6],[s*2.4,0,4]],[0,6,11,12]);plate(m,[[-3,2.6,-9.4],[3,2.6,-9.4],[3,2.8,4],[0,3.4,11],[-3,2.8,4]],[0,11,12,15]);plate(m,[[-2.4,0,-9],[2.4,0,-9],[3,2.6,-9.4],[-3,2.6,-9.4]],[0,6,11,12]);boxM(m,-1.8,1.8,2.7,5.6,-4.5,1,ST1);boxM(m,-1.2,1.2,5.6,7.4,-3.6,-.4,[0,11,12,15]);boxM(m,-.2,.2,7.4,11,-2.6,-2.2,ST1);boxM(m,-1,1,2.8,4,4,6,[0,9,2,8])});
const TOWER=mk(m=>{plate(m,[[-3,0,-3],[3,0,-3],[1.6,12,-1.6],[-1.6,12,-1.6]],ST1);plate(m,[[-3,0,-3],[-1.6,12,-1.6],[-1.6,12,1.6],[-3,0,3]],ST1);plate(m,[[3,0,-3],[1.6,12,-1.6],[1.6,12,1.6],[3,0,3]],ST1);boxM(m,-2.4,2.4,12,14.4,-2.4,2.4,[0,9,2,8,7],ST1)});
const DISH=mk(m=>{for(let i=0;i<8;i++){const a=i/8*6.283,b=(i+1)/8*6.283;plate(m,[[0,0,0],[Math.cos(a)*4.4,Math.sin(a)*2.6,1.7],[Math.cos(b)*4.4,Math.sin(b)*2.6,1.7]],i&1?ST1:[0,11,12,15,15])}});
const GUN=mk(m=>{boxM(m,-3,3,0,2.4,-3,3,[0,11,12,15]);boxM(m,-1.8,1.8,2.4,4.4,-1.8,1.8,[0,9,2,8])});

// Spelarplanet ritas i egen buffert så att det får en svart kontur
const JW=170,JH=130,JB=new Uint8Array(JW*JH),JZ=new Float32Array(JW*JH);
function jet(sx,sy,R3,s,dist=26,tint){const sv={...cam};JB.fill(255);JZ.fill(0);useBuf(JB,JZ,JW,JH);cam.x=cam.y=cam.z=cam.yaw=cam.tr=0;cam.cx=JW/2;cam.hor=JH/2;mesh(JET,R3,s,0,0,dist,.26,1,tint);const noz=[-.72,.72].map(x=>{const p=[x*s,-.1*s,-5.6*s],X=R3[0]*p[0]+R3[1]*p[1]+R3[2]*p[2],Y=R3[3]*p[0]+R3[4]*p[1]+R3[5]*p[2],Z=dist+R3[6]*p[0]+R3[7]*p[1]+R3[8]*p[2];return[sx+X*F/Z,sy-Y*F/Z,F/Z*s]});useBuf(FB,VZ,PW,VH);Object.assign(cam,sv);
 const x0=Math.round(sx-JW/2),y0=Math.round(sy-JH/2);for(let y=1;y<JH-1;y++){const Y=y0+y;if(Y<0||Y>=clipB)continue;for(let x=1;x<JW-1;x++){const X=x0+x;if(X<0||X>=PW)continue;const o=y*JW+x,c=JB[o];if(c<255)FB[Y*PW+X]=c;else if(JB[o-1]<255||JB[o+1]<255||JB[o-JW]<255||JB[o+JW]<255)FB[Y*PW+X]=0}}return noz}

// ===== Landskap. Kolumn för kolumn framifrån och bakåt =====
const CELL=2,YB=new Int16Array(160),HC=new Float32Array(160);
function mkMap(mx,mz,fn){const h=new Uint8Array(mx*mz),s=new Uint8Array(mx*mz),m=new Uint8Array(mx*mz);for(let z=0;z<mz;z++)for(let x=0;x<mx;x++){const r=fn(x*CELL,z*CELL);h[z*mx+x]=clamp(r[0]*2,0,255);m[z*mx+x]=r[1]}
 for(let z=0;z<mz;z++)for(let x=0;x<mx;x++){const o=z*mx+x,a=h[z*mx+Math.max(0,x-1)],b=h[z*mx+Math.min(mx-1,x+1)],c=h[Math.max(0,z-1)*mx+x],d=h[Math.min(mz-1,z+1)*mx+x],nx=(a-b)*.25,nz=(c-d)*.25,l=Math.hypot(nx,1,nz);s[o]=clamp(.21+Math.max(-.08,(nx*.62+.5+nz*-.42)/l)*.78+(hash(x,z,5)-.5)*.16,0,1)*255}return{mx,mz,h,s,m}}
function ground(M,x,z){x/=CELL;z/=CELL;const xi=clamp(Math.floor(x),0,M.mx-2),zi=clamp(Math.floor(z),0,M.mz-2),fx=clamp(x-xi,0,1),fz=clamp(z-zi,0,1),o=zi*M.mx+xi;return((M.h[o]*(1-fx)+M.h[o+1]*fx)*(1-fz)+(M.h[o+M.mx]*(1-fx)+M.h[o+M.mx+1]*fx)*fz)/2}
const TR=[[0,6,6,14,3,1],[0,6,11,12,15],[0,0,11,11,5],[6,14,3,1,1],[0,11,11,12,15],[9,8,7,1]];
const VW=new Uint8Array(16384);for(let y=0;y<128;y++)for(let x=0;x<128;x++)VW[x*128+y]=fbm(x/8,y/8,16,91,3)*255;
function terrain(M,t,fogC,moonX,far=430){for(let c=0;c<160;c++){YB[c]=VH;HC[c]=cam.hor+(c*2+1-cam.cx)*cam.tr}const mx=M.mx,mz=M.mz,H=M.h,S=M.s,MM=M.m;
 for(let d=5;d<far;d+=Math.max(.55,d*.0175)){const k=F/d,z=(cam.z+d)/CELL,zi=Math.floor(z);if(zi<0||zi>=mz-1)continue;const fz=z-zi,row=zi*mx,fog=d<150?0:(d-150)/(far-150),iz=1/d,near=d<90;let x=(cam.x+((1-cam.cx)/F+cam.yaw)*d)/CELL;const dx=2/F*d/CELL;
  for(let c=0;c<160;c++,x+=dx){const yb=YB[c];if(yb<=0)continue;let xi=x|0,fx=x-xi;if(xi<0||x<0){xi=0;fx=0}else if(xi>=mx-1){xi=mx-2;fx=1}const o=row+xi;let h;if(near)h=((H[o]*(1-fx)+H[o+1]*fx)*(1-fz)+(H[o+mx]*(1-fx)+H[o+mx+1]*fx)*fz)*.5;else h=H[o]*.5;
   let y=Math.ceil(HC[c]-(h-cam.y)*k);if(y>=yb)continue;if(y<0)y=0;const mat=MM[o];let v,ramp;if(mat===0){const wx=xi+fx,rip=VW[(((wx*3+t*.05)|0)&127)*128+(((z*2.6-t*.03)|0)&127)]/255,g=Math.abs(c*2-moonX);v=.1+rip*.24+(g<46?(1-g/46)*(rip>.52?.75:.12):0);ramp=TR[0]}else{v=(near?S[o]*(1-fx)+S[o+1]*fx:S[o])/255;ramp=TR[mat]}
   const n=ramp.length-1,f=clamp(v,0,.999)*n,i=f|0,fr=f-i,lo=ramp[i],hi=ramp[i+1],cc=c&3;for(let q=y;q<yb;q++){const b=BAY[(q&3)*4+cc],P=q*PW+c*2,C=fog>b?fogC:fr>b?hi:lo;FB[P]=C;FB[P+1]=C;VZ[P]=iz;VZ[P+1]=iz}YB[c]=y}}}
// Himmel som går från natt till gryning
const SKY=[[14,6,6,0,0],[4,6,6,6,0],[10,4,4,6,6],[8,2,4,4,6],[7,8,10,4,4]];
function sky3(dawn){const f=clamp(dawn,0,.999)*4,i=f|0,q=f-i,A=SKY[i],B=SKY[i+1];for(let c=0;c<160;c++){const hc=cam.hor+(c*2+1-cam.cx)*cam.tr,e=Math.min(VH-1,Math.ceil(hc)+2);for(let y=0;y<=e;y++){const v=clamp((hc-y)/96,0,.999)*4,k=v|0,b=BAY[(y&3)*4+(c&3)],R0=q>BAY[((y+2)&3)*4+((c+1)&3)]?B:A,C=v-k>b?R0[k+1]:R0[k],o=y*PW+c*2;FB[o]=C;FB[o+1]=C}}return q>.5?B[0]:A[0]}

// Eldklot och gnistor i rymden
const R3F=[0,9,2,8,7,1,1],R3I=[6,14,3,1,1];
let fires=[],p3=[];function boom3(x,y,z,r,cold){fires.push({x,y,z,r,l:34,m:34,s:rnd(99),c:cold});const n=Math.min(40,8+r*3);for(let i=0;i<n;i++)p3.push({x,y,z,vx:rnd(-1,1)*(.3+r*.05),vy:rnd(-.3,1.1)*(.3+r*.05),vz:rnd(-1,1)*.5+.5,l:ri(20,50),m:50,r:cold?RI:RF,s:rnd(.2,.5)});if(p3.length>300)p3.splice(0,p3.length-300)}
function step3(){for(const f of fires)f.l--;fires=fires.filter(f=>f.l>0);for(const p of p3){p.x+=p.vx;p.y+=p.vy;p.z+=p.vz;p.vy-=p.g===undefined?.022:p.g;p.l--}p3=p3.filter(p=>p.l>0&&p.y>-1)}
function draw3(){for(const f of fires){const p=proj(f.x,f.y,f.z);if(!p)continue;const a=1-f.l/f.m,R=Math.min(120,f.r*p[3]*(.45+Math.sqrt(a)*.95)),iz=1/p[2]+.004,rp=f.c?R3I:R3F;for(let j=-R;j<=R;j++)for(let i=-R;i<=R;i+=1){const d=Math.hypot(i,j)/R;if(d>1)continue;const X=p[0]+i|0,Y=p[1]+j|0,n=VW[((X+f.s*7|0)&127)*128+((Y+(a*40|0))&127)]/255,v=(1-d)*1.25+n*.8-a*1.35-.1;if(v>BAY[(Y&3)*4+((X>>1)&3)]*.5)pz(X,Y,iz,dith(rp,clamp(v*1.1-a*.25,0,1),X,Y))}}
 for(const p of p3)disc3(p.x,p.y,p.z,p.s*(p.l/p.m*.6+.5),p.r[clamp(p.l/p.m*p.r.length|0,0,p.r.length-1)])}
