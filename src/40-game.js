// ===== Spelets ramverk =====
const DIFF=[{n:'LÄTT',dmg:.55,lives:6,en:.7,tid:540},{n:'NORMAL',dmg:1,lives:4,en:1,tid:330},{n:'BRUTAL',dmg:1.5,lives:3,en:1.4,tid:250}];
const G={score:0,hi:0,lives:3,hull:100,fuel:100,lvl:0,diff:1,top:0,t:0,inv:0,dead:0,clock:19800,why:'',rk:0,kills:0};const D=()=>DIFF[G.diff];
let SC=null,NEXT=null,msgs=[];
function go(sc,...a){if(!NEXT)NEXT=[sc,a]}
function setScene(sc,a=[]){NEXT=null;G.dead=0;parts=[];waves=[];fires=[];p3=[];shake=0;flash=0;msgs=[];SC=sc;G.inv=0;engine(0);clipB=PH;BORD.fill(0);sc.enter&&sc.enter(...a);fade=6}
function add(n){G.score+=n;if(G.score>G.hi)G.hi=G.score}
function msg(s,n=110,c){msgs=[{s,l:n,m:n,c}]}
function hurt(n){if(G.inv>0||G.dead)return false;G.hull-=n*D().dmg;G.inv=42;redFlash=9;shake=Math.min(9,shake+3+n*.09);fx('small',.8);if(G.hull<=0){G.hull=0;return true}return false}
function tickClock(){if(G.clock>0&&!G.dead){G.clock--;if(G.clock<3600&&G.clock%60===0)fx('tick',1,1.6);if(G.clock===3600)msg('EN MINUT TILL GRYNING',120,10);if(G.clock<=0){G.why='GRYNINGEN KOM FÖR TIDIGT';go(OVER)}}}
const dawn=()=>clamp(1-G.clock/(D().tid*60),0,1)**1.4*.92;
function deadStep(re){if(!G.dead)return false;if(--G.dead===26){G.lives--;if(G.lives<0){G.dead=0;G.why='INGA PLAN KVAR';go(OVER);return true}}if(G.dead===0){G.hull=100;G.fuel=Math.max(G.fuel,70);G.inv=110;re()}return true}
function bar(x,y,w,v,r,warn){rect(x-1,y-1,w+2,7,0);rect(x-1,y+6,w+2,1,12);const n=Math.round(clamp(v,0,100)/100*w);for(let i=0;i<n;i++){if((i%4)===3)continue;const c=r[Math.min(r.length-1,i/w*r.length|0)],k=warn&&(warn>0?v<30:v>70)&&(G.t>>3)&1?10:c;for(let j=0;j<5;j++)FB[(y+j)*PW+x+i]=j===0?1:j===4?LITE[DARK[DARK[k]]]:k}for(let i=n;i<w;i+=4)px(x+i,y+2,11)}
const MINI=bake(15,9,(x,y)=>{if(Math.abs(y)<1.1&&x>-6&&x<7)return y<0?1:15;if(x<1.5&&x>-4&&Math.abs(y)<(1.8-x)*.95)return 12;if(x<-4&&x>-7&&y<0&&y>-3.5)return 8;return-1},false);
function hud(lab,val,ramp,warn){clipB=PH;tight=true;const y=VH;for(let j=0;j<24;j++)for(let x=0;x<PW;x++)FB[(y+j)*PW+x]=j===0?0:j===1?15:j<4?12:j>21?0:(x+j)%2&&j<8?12:11;
 for(const[a,b]of[[4,108],[118,86],[210,106]]){rect(a,y+5,b,16,0);rect(a,y+21,b,1,12)}
 text('POÄNG',6,y+5,14);text(String(G.score).padStart(6,'0'),62,y+5,[7,7,7,7,8,8,8,8]);text('GRYNING',6,y+13,G.clock<3600&&(G.t>>4)&1?10:14);const s=Math.ceil(G.clock/60);text((s/60|0)+':'+String(s%60).padStart(2,'0'),78,y+13,G.clock<3600?10:3);
 for(let i=0;i<Math.min(5,Math.max(0,G.lives));i++)blit(MINI,127+i*16,y+9);for(let i=0;i<Math.min(16,G.rk);i++){const x=121+i*5;rect(x,y+15,3,5,8);px(x+1,y+14,1);rect(x,y+19,3,1,2);px(x,y+15,7)}
 text('SKROV',212,y+5,14);bar(256,y+7,56,G.hull,[2,8,5,13],1);text(lab,212,y+13,14);bar(256,y+15,56,val,ramp||[8,8,7,7],warn);clipB=VH;tight=false}
function drawMsgs(t){const m=msgs[0];if(!m)return;const k=Math.min(1,(m.m-m.l)/10),y=24-(1-k)*20|0;if(m.l<20&&m.l&2)return;const w=m.s.length*8+16;rect(160-w/2,y-5,w,16,0);rect(160-w/2,y-5,w,1,m.c===10?2:14);rect(160-w/2,y+10,w,1,m.c===10?2:14);ctext(m.s,y,m.c||icy(t),0)}
function tag(s,y,c){const w=s.length*8+16;rect(160-w/2,y-5,w,16,0);ctext(s,y,c)}
let flash=0;function bolt(){flash=calm?3:9;fx('ask',rnd(.8,1.2),.8)}
function border(c=0){for(let y=0;y<H;y++)BORD[y]=redFlash>0&&!calm?((y+redFlash*3)&8?2:10):flash>5?14:flash>2?6:c}
function copper(t,ramp,base,n,sp,h){BORD.fill(base);for(let k=0;k<n;k++){const c=H/2+Math.sin(t*sp+k*6.283/n)*(H/2-h);for(let j=-h;j<=h;j++){const y=Math.round(c+j);if(y>=0&&y<H)BORD[y]=ramp[Math.round((1-Math.abs(j)/h)*(ramp.length-1))]}}}

// ===== Stormhav och oväder för scenerna från sidan =====
const seaY=(x,t)=>152+Math.sin(x*.019+t*.024)*8+Math.sin(x*.043-t*.033+1)*4+Math.sin(x*.0097+t*.012+2)*6;
function stormSky(cx,cy,t,d){const f=clamp(d,0,.999)*4,i=f|0,q=f-i,A=SKY[i],B=SKY[i+1],hz=132-cy;for(let y=0;y<clipB;y++){const v=clamp((hz-y)/130,0,.999)*4,k=v|0,cl=clamp((86-y-cy*1.0)/92,0,1.2);for(let x=0;x<PW;x+=2){const bx=(x>>1)&3,b=BAY[(y&3)*4+bx],r=q>BAY[((y+2)&3)*4+((bx+1)&3)]?B:A;let c=v-k>b?r[k+1]:r[k];
  if(cl>0){const X=(x+cx*.18+t*.35)*.42,Y=(y+cy)*.9,n=VW[((X|0)&127)*128+((Y|0)&127)]/255*.62+VW[(((X*2.1+t*.1)|0)&127)*128+(((Y*2)|0)&127)]/255*.38,u=n*1.25+cl*.95-.98;if(u>b*.34){const l=clamp((n-.36)*2.4+(flash>4?.55:flash>0?.25:0)-u*.25,0,1);c=dith(flash>4?[11,12,15,1,1]:[0,0,11,6,12,14],l,x,y)}}
  const o=y*PW+x;FB[o]=c;FB[o+1]=c}}
 if(flash>4){let x=(t*77)%300+10,y=0;while(y<118-cy){const nx=x+rnd(-9,9),ny=y+rnd(5,12);line(x,y,nx,ny,1);line(x+1,y,nx+1,ny,3);if(Math.random()<.2)line(nx,ny,nx+rnd(-24,24),ny+rnd(10,24),14);x=nx;y=ny}}}
function seaLayer(cx,cy,t,l){const pf=[.45,.72,1,1.35][l],off=[-16,-9,0,15][l],r=[[0,6,6,14],[0,6,14,3],[0,6,14,3,1],[0,0,6,14,3]][l],am=[.55,.75,1,1.25][l];for(let x=0;x<PW;x+=2){const wx=(x+cx)*1+cx*(pf-1),h=(l===2?seaY(x+cx,t):152+(seaY(wx+l*400,t*(.8+l*.1))-152)*am)+off-cy*(.8+l*.1),y0=Math.max(0,h|0);const s=Math.cos(wx*.019+t*.024+(l===2?0:l));for(let y=y0;y<clipB;y++){const d=y-h;let c;if(d<1.6)c=l===0?14:s>.1?1:3;else{const n=VW[(((wx*.8+d)|0)&127)*128+(((d*2.2+t*.12)|0)&127)]/255;c=dith(r,clamp(.62-d/40-(s<0?.14:-.05)+(n-.5)*.9+(flash>4?.3:0),0,1),x,y)}const o=y*PW+x;FB[o]=c;FB[o+1]=c}
  if(s>.75&&hash((wx/2|0),(t>>3)&15,l)>.8)px(x,h-2-hash(x,t>>2,3)*5,1)}}
function rain(t,k=1,vx=0){for(let i=0;i<70*k;i++){const s=2+(i%3),x=((hash(i,1)*400-t*(1.4+vx*.7)*s*.5)%400+400)%400-30,y=(hash(i,2)*VH+t*s*3.4)%VH;line(x,y,x-2-s*.5-vx*.8,y+4+s*1.5,i%3===2?14:i%3?6:11)}}

// ===== Fartyget STORMFÅGELN, hangarfartyg med hopp i fören =====
const CW=590,CH=164,CD=92;const ramp0=x=>x>478?((x-478)/92)**2*13:0;
const CARR=(()=>{const d=new Uint8Array(CW*CH).fill(255),s=(x,y,c)=>{x|=0;y|=0;if(x>=0&&x<CW&&y>=0&&y<CH)d[y*CW+x]=c},b=(x,y,w,h,f)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=typeof f==='function'?f(i,j):f;if(c>=0)s(x+i,y+j,c)}};
 // ö med brygga
 b(318,46,86,46,(i,j)=>i<2?15:i>82?0:j%15===14?11:j%15>4&&j%15<9&&i%8>1&&i%8<6&&i>6&&i<78?(hash(i>>3,j/15|0,3)>.35?7:6):dith([11,12,15],.75-i/110-j/140,i,j));
 b(330,24,58,22,(i,j)=>j<2?1:j>5&&j<13?(i%7<5&&i>2&&i<55?(i%7===0?1:i>28?8:7):0):i>54?0:dith([11,12,15],.85-i/80,i,j));
 b(344,10,30,14,(i,j)=>j===0?1:i%6===5?11:12);b(356,-12+12,4,12,15);b(390,20,3,30,12);b(325,30,3,20,12);
 b(411,64,30,28,(i,j)=>j<2?15:i>27?0:(j%7===6?0:12));b(280,70,34,22,(i,j)=>j<2?15:i>31?0:i%11===10?0:11);
 // parkerade plan i skugga
 for(const X of[22,62,452]){for(let i=0;i<34;i++){const h=i<8?1.4+i*.2:i<24?3.4:2.4;for(let j=-h;j<h;j++)s(X+34-i,CD-6-ramp0(X+30)+j,j<-h+1?12:11)}for(let j=0;j<10;j++)for(let i=0;i<7-j*.4;i++)s(X+2+i+j*.2,CD-8-j-ramp0(X),j>7?8:11);b(X+8,CD-3,1,3,0);b(X+24,CD-3,1,3,0)}
 // skrov
 for(let x=0;x<CW-14;x++){const yt=CD-ramp0(x);for(let y=Math.floor(yt);y<CH;y++){const dy=y-yt,bow=(CW-16)-dy*1.35,st=dy*.35;if(x>bow||x<st)continue;let c;if(dy<1)c=1;else if(dy<4)c=x%22<11?15:12;else if(dy<6)c=0;else{const k=.72-dy/90+(x<st+3?.25:0)-(x>bow-60?(x-bow+60)/220:0);c=dith([0,6,11,12,15],clamp(k+(hash(x>>5,dy/13|0,7)-.5)*.16,0,1),x,y);if((dy|0)%13===12)c=0;if(x%64===0&&dy>6)c=11;if((dy|0)>16&&(dy|0)<19&&x%26>9&&x%26<12)c=hash(x/26|0,1,9)>.3?7:0;if(dy>58)c=dith([0,9,2],clamp(1.1-(dy-58)/16,0,1),x,y)}s(x,y,c)}}
 '27'.split('').forEach((q,i)=>{FONT[q].forEach((r,j)=>{for(let k=0;k<8;k++)if(r&128>>k)for(let u=0;u<4;u++)for(let v=0;v<3;v++)s(92+i*36+k*4+u,CD+22+j*3+v,1)})});
 return d})();
const SHIP={x0:0,set(t,x0,amp=1){this.x0=x0;this.th=Math.sin(t*.019)*.036*amp;this.hv=Math.sin(t*.027+1)*4*amp;this.t=t},deck(x){const u=x-this.x0;return 92+this.hv-(u-290)*this.th-ramp0(u)},
 draw(cx,cy,t){const X0=Math.round(this.x0-cx);if(X0>PW||X0<-CW)return;for(let sx=Math.max(0,X0);sx<Math.min(PW,X0+CW);sx++){const u=sx-X0,top=Math.round(92+this.hv-(u-290)*this.th-CD-cy);for(let y=Math.max(0,-top);y<CH;y++){const Y=top+y;if(Y>=clipB)break;const c=CARR[y*CW+u];if(c<255)FB[Y*PW+sx]=c}}
  // radar, lampor, vajrar
  const at=(u,v)=>[X0+u,92+this.hv-(u-290)*this.th-v-cy];const r=at(358,94),w=Math.cos(t*.07)*13;line(r[0]-w,r[1]-1,r[0]+w,r[1]+1,1);line(r[0]-w,r[1],r[0]+w,r[1]+2,14);if((t>>4)&1){const q=at(358,97);disc(q[0],q[1],1.6,10)}
  for(let i=0;i<20;i++){const q=at(28+i*27,ramp0(28+i*27)+1);px(q[0],q[1],(i-(t>>2))%5===0?1:8);px(q[0]+1,q[1],(i-(t>>2))%5===0?7:2)}for(let i=0;i<4;i++){const q=at(74+i*30,2);line(q[0]-2,q[1],q[0]+2,q[1],3)}}};
const jetSide=(x,y,ang,roll=0,s=1,tint)=>jet(x,y,mulR(rotZ(ang*Math.PI/180),rot(1.5708,0,roll)),s*.72,28,tint);
function rotZ(a){const c=Math.cos(a),s=Math.sin(a);return[c,-s,0,s,c,0,0,0,1]}
function mulR(a,b){const o=[];for(let i=0;i<3;i++)for(let j=0;j<3;j++)o.push(a[i*3]*b[j]+a[i*3+1]*b[3+j]+a[i*3+2]*b[6+j]);return o}
function jetFlame(x,y,ang,len,w){const a=ang*Math.PI/180,bx=-Math.cos(a),by=Math.sin(a);for(let i=0;i<len;i++){const q=i/len,ww=w*(1-q)*rnd(.7,1.15)*(1+.25*Math.sin(i*1.1)),c=q<.22?1:q<.42?3:q<.6?7:q<.8?8:2;for(let k=-ww;k<=ww;k++)px(x+bx*i,y+by*i+k,c)}}

// ===== Start, titel, uppdrag, slut =====
const BOOT={enter(){this.t=0;this.load=0;music('')},step(){this.t++;if(this.load){this.load++;if(this.load===140)go(TITLE)}else if(HIT.fire&&this.t>10)this.load=1},
 draw(){const t=this.t;tight=true;FB.fill(6);if(this.load>0&&this.load<140){const s=calm?0:this.load*7;for(let y=0;y<H;y++)BORD[y]=[7,8,2,4,6,14,3,13,5,11][((y*.37+s+((y*s)&7))|0)%10]}else BORD.fill(14);
  ctext('* * *  NORDSKÄR 64  * * *',8,14);ctext('64K MINNE  16 FÄRGER  STORMVARNING',24,14);text('KLAR.',0,48,14);const s='LADDA"STORMLARM",8,1',n=clamp((t-30)/3|0,0,s.length);text(s.slice(0,n),0,56,14);
  if(this.load){text('SÖKER STORMLARM',0,72,14);if(this.load>25)text('LADDAR',0,80,14);if(this.load>105){text('KLAR.',0,88,14);text('KÖR',0,96,14)}}else{if((t>>4)&1&&n<s.length)rect(n*8,56,8,8,14);if(n>=s.length&&(t>>5)&1)ctext(touch?'TRYCK PÅ SKÄRMEN':'TRYCK PÅ MELLANSLAG',150,1);if(t>1600)this.t=200}tight=false}};
const SCROLL='KLOCKAN ÄR 03:14 OCH STORMEN SLITER I DÄCKET PÅ STORMFÅGELN.   INNE I SVARTBERGET RULLAR EN MASKIN SOM KALLAS NORDAN MOT SIN ÖPPNING.   NÄR SOLEN GÅR UPP SLÄCKER DEN VARENDA LAMPA I HELA NORR.   ETT ENDA PLAN KAN HINNA FRAM.   DET ÄR TUNGT, DET ÄR GAMMALT OCH DET ÄR DITT.   *   PILAR ELLER WASD STYR.  MELLANSLAG ÄR FIRE.  P PAUSAR.  M STÄNGER AV LJUDET.   *   KOM TILLBAKA INNAN GRYNINGEN.          ';
const TITLE={enter(){this.t=0;this.sc=-330;this.from=0;music('titel')},
 tap(x,y){if(y>136&&y<150){G.diff=(G.diff+(x<160?2:1))%3;fx('val');save();return true}if(G.top>0&&y>=150&&y<161){this.from=(this.from+1)%(G.top+1);fx('val');return true}return false},
 step(){this.t++;this.sc+=1.25;if(this.sc>SCROLL.length*8+20)this.sc=-330;if(HIT.left){G.diff=(G.diff+2)%3;fx('val');save()}if(HIT.right){G.diff=(G.diff+1)%3;fx('val');save()}if(G.top>0){if(HIT.up){this.from=(this.from+1)%(G.top+1);fx('val')}if(HIT.down){this.from=(this.from+G.top)%(G.top+1);fx('val')}}
  if(HIT.fire&&this.t>25&&!NEXT){fx('larm');newGame(this.from)}if(this.t%260===120||this.t%610===300)bolt()},
 draw(){const t=this.t;copper(t,[0,6,14,3],0,3,.017,9);if(flash>4)BORD.fill(14);clipB=178;stormSky(t*1.6,0,t,.3);seaLayer(t*2.4,-8,t,0);seaLayer(t*2.8,-10,t,1);
  const by=92+Math.sin(t*.03)*5,ro=Math.sin(t*.013)*.55,ya=1.18+Math.sin(t*.009)*.42;const n=jet(158,by,mulR(rotZ(.12+Math.sin(t*.02)*.05),rot(ya,0,ro)),1.6,26);for(const p of n){const a=8+Math.sin(t*.5)*2;for(let i=0;i<30+rnd(8);i++){const q=i/36,w=5.4*(1-q)*rnd(.75,1.1);const c=q<.2?1:q<.4?3:q<.55?7:q<.78?8:2;for(let k=-w;k<=w;k++)px(p[0]-Math.sin(ya)*i*1.15,p[1]+i*.14+k,c)}}
  seaLayer(t*3.4,-24,t,3);rain(t,1,2.4);logo(4,6,t);ctext('FEM UPPDRAG INNAN GRYNINGEN',60,[1,1,3,3,14,14,14,14],0);
  rect(0,134,320,44,0);rect(0,133,320,1,6);text('SVÅRIGHET',64,141,15);text('<',146,141,(t>>3)&1?3:14);text(D().n,160,141,1);text('>',164+D().n.length*8,141,(t>>3)&1?3:14);
  if(G.top>0){text('STARTA PÅ',64,153,15);text(LV[this.from].n,160,153,3)}else{text('REKORD',64,153,15);text(String(G.hi).padStart(6,'0'),160,153,3)}
  if((t>>4)&3)ctext(touch?'TRYCK PÅ FIRE':'TRYCK PÅ MELLANSLAG',167,shine(t));clipB=PH;
  rect(0,178,320,22,0);rect(0,178,320,1,6);const i0=Math.max(0,this.sc/8|0);for(let i=i0;i<Math.min(SCROLL.length,i0+42);i++){const x=i*8-this.sc;text(SCROLL[i],x|0,186+Math.sin(x*.035+t*.06)*3|0,[1,1,3,3,14,14,14,6])}}};
function newGame(l){G.score=0;G.lives=D().lives;G.hull=100;G.fuel=100;G.kills=0;G.lvl=l;G.clock=Math.round(D().tid*60*(1-l*.15));go(BRIEF)}
const LV=[{n:'LARMSTART',s:'DÄCKET, STORMFÅGELN',b:'PLANET ÄR TUNGT OCH STORMEN HÅRD. HÅLL FIRE SÅ VARVAR MOTORERNA UPP. SLÄPP NÄR MÄTAREN ÄR GRÖN OCH LYFT NOSEN NÄR DU HAR FART.',k:'UPP LYFTER NOSEN. FIRE I LUFTEN GER EFTERBRÄNNKAMMARE.',m:'larm'},
 {n:'FJORDEN',s:'UNDER RADARN',b:'FLYG LÅGT. ÖVER STRECKET SER RADARN DIG OCH SKICKAR ROBOTAR. JU NÄRMARE VATTNET DU LIGGER, DESTO MER POÄNG FÅR DU.',k:'HÅLL FIRE FÖR KANON. RÖTT SIKTE SKICKAR IVÄG ROBOT.',m:'fjord'},
 {n:'SVARTBERGET',s:'FEM MASTER, EN PORT',b:'MASTERNA GER STRÖM TILL PORTEN. SPRÄNG MINST TRE AV FEM SÅ ÖPPNAS DEN. DU HAR ÅTTA ROBOTAR. MISSA INTE.',k:'SIKTA PÅ MASTEN TILLS SIKTET BLIR RÖTT.',m:'ishamn'},
 {n:'TUNNELN',s:'JAGA NORDAN',b:'MASKINEN RULLAR PÅ RÄLS GENOM BERGET. TA DIG FÖRBI SPÄRRARNA, SKJUT SÖNDER DE FYRA MOTORERNA OCH SEDAN KÄRNAN.',k:'HÅLL FIRE. HÅLL DIG BORTA FRÅN VÄGGARNA.',m:'kronan'},
 {n:'HEMÅT',s:'SAMMA DÄCK, HALVT PLAN',b:'PLANET ÄR SKADAT OCH TANKEN NÄSTAN TOM. FÖLJ RUTERNA NER MOT AKTERN OCH SÄTT PLANET MJUKT PÅ DÄCKET.',k:'FIRE GER GAS. UPP OCH NER STYR NOSEN.',m:'rymd'}];
function radarBg(t){for(let y=0;y<PH;y++)for(let x=0;x<PW;x+=2){const c=((x%32)===0||(y%24)===0)?6:0;FB[y*PW+x]=c;FB[y*PW+x+1]=0}const a=t*.03;for(let i=0;i<260;i++)for(let k=0;k<10;k++){const b=a-k*.022;if((i+k)%2===0)px(160+Math.cos(b)*i,100+Math.sin(b)*i*.8,k<2?14:6)}for(let r=36;r<230;r+=40)for(let i=0;i<r*5;i+=2){const q=i/(r*5)*6.283;px(160+Math.cos(q)*r,100+Math.sin(q)*r*.8,6)}}
const BRIEF={enter(){this.t=0;this.l=LV[G.lvl];this.w=wrap(this.l.b,32);this.k=wrap(this.l.k,32);music(this.l.m);if(G.lvl>G.top){G.top=G.lvl;save()}},step(){this.t++;const n=this.w.join('').length;if(this.t%4===0&&this.t<n+20)fx('tick');if(HIT.fire&&this.t>18){if(this.t*1.3<n+10)this.t=n+20|0;else{fx('val');G.hull=100;go(LEVELS[G.lvl])}}},
 draw(){const t=this.t,l=this.l;copper(t,[0,6,14,3],0,2,.03,8);radarBg(t);rect(16,12,288,176,0);for(const[x,y,w,h,c]of[[16,12,288,1,3],[16,187,288,1,14],[16,12,1,176,14],[303,12,1,176,14],[16,12,14,3,3],[290,185,14,3,3]])rect(x,y,w,h,c);
  text('UPPDRAG '+(G.lvl+1)+' AV 5',32,24,10);text(l.n,32,37,icy(t),6,2);text(l.s,32,58,15);rect(32,70,256,1,6);
  let n=t*1.3|0;this.w.forEach((s,i)=>{text(s.slice(0,Math.max(0,n)),32,78+i*12,1);n-=s.length});if(n>0){this.k.forEach((s,i)=>text(s,32,144+i*11,7));if((t>>4)&1)ctext(touch?'TRYCK PÅ FIRE':'TRYCK PÅ MELLANSLAG',172,shine(t))}
  for(let i=0;i<5;i++){const x=214+i*19;if(i<4)line(x+5,28,x+13,28,i<G.lvl?3:11);rect(x-3,25,7,7,i<G.lvl?3:i===G.lvl?((t>>3)&1?10:1):11);if(i>G.lvl)rect(x-2,26,5,5,0)}}};
const OVER={enter(){this.t=0;music('slut');save()},step(){this.t++;if(this.t%150===40)bolt();if(this.t>50){if(HIT.fire)newGame(G.lvl);else if(HIT.down||this.t>1500)go(TITLE)}},tap(x,y){if(this.t>50&&y>146){go(TITLE);return true}return false},
 draw(){const t=this.t;copper(t,[0,9,2,10],0,2,.015,12);clipB=PH;stormSky(t,0,t,.2);seaLayer(t,-20,t,0);seaLayer(t*1.2,-18,t,1);seaLayer(t*1.4,-16,t,2);rain(t,1);ctext('UPPDRAGET MISSLYCKAT',30,shine(t),0,1);ctext(G.why,46,1,0);ctext('POÄNG  '+String(G.score).padStart(6,'0'),68,3,0);ctext(G.score>=G.hi&&G.score>0?'NYTT REKORD':'REKORD '+String(G.hi).padStart(6,'0'),82,7,0);if(t>50){if((t>>4)&1)tag('FIRE FÖRSÖKER IGEN',116,1);tag('NER GÅR TILL TITELN',152,15)}}};
function win(){const b=1000*(G.lvl+1)+Math.round(G.hull)*20;add(b);G.lvl++;save();go(CLEAR,b)}
const CLEAR={enter(b){this.t=0;this.b=b;music('klar')},step(){this.t++;if((this.t>30&&HIT.fire)||this.t>200)go(BRIEF)},draw(){const t=this.t;copper(t,[0,5,13,1],0,2,.04,8);radarBg(t);tag(LV[G.lvl-1].n+' KLAR',70,shine(t));ctext('BONUS '+this.b,96,3,0);ctext('SKROV '+Math.round(G.hull)+' %',110,15,0);const s=Math.ceil(G.clock/60);ctext('KVAR TILL GRYNING  '+(s/60|0)+':'+String(s%60).padStart(2,'0'),128,7,0)}};
const RANK=[[0,'KADETT'],[35000,'FÄNRIK'],[55000,'LÖJTNANT'],[75000,'KAPTEN'],[95000,'MAJOR'],[120000,'STORMENS HERRE']];
const END={enter(){this.t=0;music('varen');G.top=4;const s=Math.ceil(G.clock/60);this.b=s*50+G.lives*2000;add(this.b);save();let r='';for(const[k,n]of RANK)if(G.score>=k)r=n;this.r=r},step(){this.t++;if(this.t>260&&HIT.fire)go(TITLE)},
 draw(){const t=this.t,k=smooth(t/360);clipB=PH;for(let y=0;y<PH;y++)for(let x=0;x<PW;x+=2){const v=clamp((120-y)/120,0,1),c=dith(R.dawn,clamp(.94-v*(1-.15*k)-(1-k)*.4,0,1),x,y);FB[y*PW+x]=c;FB[y*PW+x+1]=c}for(let y=0;y<H;y++)BORD[y]=y>OY+112?6:R.dawn[Math.round(clamp(.94-clamp((120-y+OY)/120,0,1)*(1-.15*k)-(1-k)*.4,0,1)*5)];
  const sy=128-k*46;for(let j=-30;j<=30;j++){const w=Math.sqrt(900-j*j),y=sy+j|0;if(j>4&&((j+(t>>3))%8)<j*.15)continue;if(y<118)for(let x=222-w|0;x<222+w;x++)px(x,y,j<-12?1:j<6?7:8)}
  for(let y=112;y<PH;y++){const d=y-112;for(let x=0;x<PW;x+=2){const n=VW[((x*.7+Math.sin(y*.3+t*.03)*4+300|0)&127)*128+((d*3-t*.2+900|0)&127)]/255,g=Math.abs(x-222)<8+d*.8?.5:0;const c=dith([6,6,14,10,7,1],clamp(.12+n*.35+g*n*1.5-d/500,0,1),x,y);FB[y*PW+x]=c;FB[y*PW+x+1]=c}}
  SHIP.set(t*.6,-150,.4);const o=SHIP.hv;SHIP.hv=o+34;SHIP.draw(0,0,t);const y=SHIP.deck(110);jetSide(110,y-9,0,0,.85);for(let yy=170;yy<PH;yy++)for(let x=0;x<PW;x+=2)if(BAY[(yy&3)*4+((x>>1)&3)]<(yy-166)/20){FB[yy*PW+x]=6;FB[yy*PW+x+1]=6}
  if(t>40)ctext('LJUSET ÄR KVAR',10,[1,1,1,7,7,7,8,8],0,2);if(t>120)ctext('NORDAN KOM ALDRIG UT UR BERGET',32,1,0);if(t>180){rect(48,172,224,26,0);ctext('POÄNG '+String(G.score).padStart(6,'0'),175,7);ctext('GRAD  '+this.r,187,(t>>4)&1?1:3)}}};
