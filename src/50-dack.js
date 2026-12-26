// ===== UPPDRAG 1, LARMSTART. Varva upp, rulla, lyft och kämpa dig upp ur vågorna =====
const GR=.11;
function aero(o,thr){const a=o.ang,v=o.vx,lift=.0083*v*v*(.45+.06*a),drag=.0009*v*v*(1+Math.max(0,a)**2*.018);o.vx+=thr-drag-Math.sin(a*Math.PI/180)*.03;o.vy+=GR-lift;o.vy*=.982;o.vx=clamp(o.vx,.6,7)}
const BANK=[1500,2450,3050,3900];
const L1={live:true,LEN:4700,enter(){this.t=0;this.reset();this.won=0;msg('ALLA MAN TILL DÄCK',130,10);fx('larm');G.rk=0;this.tips=0},
 reset(){this.x=150;this.vx=0;this.vy=0;this.ang=0;this.pow=0;this.ph=0;this.hot=0;this.cx=40;this.cy=0;SHIP.set(this.t,0);this.y=SHIP.deck(150)-9},
 wave(x){let h=seaY(x,this.t);for(let i=0;i<BANK.length;i++){const c=BANK[i]-((this.t*.5)%160)+80,d=(x-c)/46;if(d*d<9)h-=(58+i*6)*Math.exp(-d*d)}return h},
 step(){const t=++this.t;G.t=t;SHIP.set(t,0);tickClock();if(t%330===200)bolt();this.cx+=(clamp(this.x-84-this.vx*2,0,1e9)-this.cx)*.12;this.cy+=(clamp((this.y-62)*.85,-150,0)-this.cy)*.08;
  if(deadStep(()=>{this.reset();msg('NYTT PLAN PÅ KATAPULTEN',80)}))return;
  if(this.won){this.won++;this.vy-=.05;this.x+=this.vx;this.y+=this.vy;this.ang+=(18-this.ang)*.05;engine(.9,1.4);if(this.won>70)fade=-Math.min(6,(this.won-70)/6);if(this.won===108)win();return}
  if(G.inv>0)G.inv--;
  if(this.ph===0){if(K.fire){this.pow+=.0028+this.pow*.0082;if(this.pow>=1){this.pow=1;if(++this.hot>55){this.hot=0;this.pow=.25;fx('pang');shake=6;msg('ÖVERHETTAD. BÖRJA OM',80,10);if(hurt(12))this.die();G.inv=0;for(let i=0;i<20;i++)part(this.x-30,this.y,rnd(-3,0),rnd(-1,1),30,RF,3)}}}
   else{if(this.pow>=.5){this.ph=1;fx('robot',.7);msg(this.pow>.82&&this.pow<.999?'PERFEKT KRAFT':this.pow>=.999?'FÖR VARMT':'SVAG START',70,this.pow>.82?13:10);if(this.pow>.82&&this.pow<.999)add(1000)}else this.pow*=.97;this.hot=0}
   shake=Math.max(shake,this.pow*1.8);this.y=SHIP.deck(this.x)-9;this.ang=SHIP.th*57;if(this.pow>.15)for(let i=0;i<2;i++)part(this.x-32-rnd(8),this.y+7,-rnd(1,4)*this.pow,rnd(-.8,.2),ri(14,34),[11,12,15,1],rnd(2,4),-.01,.96);engine(this.pow,1.1);return}
  const ab=K.fire&&this.ph===2&&G.fuel>0?.015:0,thr=.035*(.45+.55*this.pow)+ab;G.fuel=Math.max(0,G.fuel-(ab?.07:.012));engine(.6+this.pow*.3+(ab?.3:0),1.2);const want=K.up?13:K.down?-9:2;
  if(this.ph===1){this.vx+=thr*(.55+.45*Math.min(1,this.vx/2));this.x+=this.vx;const dk=SHIP.deck(this.x)-9,dn=SHIP.deck(this.x+8)-9;this.ang+=((this.vx>2.4?want:0)+Math.atan2(dk-dn,8)*57*.6-this.ang)*.07;if(this.vx>1)shake=Math.max(shake,1.4);if(t%2)part(this.x-34,dk+7,-rnd(1,2),rnd(-.3,0),16,[11,12],2);
   if(this.x>566){this.ph=2;this.y=dk;this.vy=(dn-dk)/8*this.vx*.75;msg(this.vx>4.4?'I LUFTEN':'FÖR LÅNGSAMT. TRYCK NER NOSEN',70,this.vx>4.4?0:10)}else{this.y=dk;const l=.0083*this.vx**2*(.45+.06*this.ang);if(l>GR*1.12&&this.ang>5){this.ph=2;this.vy=-.3}}return}
  this.ang+=(want-this.ang)*.055;aero(this,thr);if(this.y<-52){this.vx+=rnd(-.12,.08);this.vy+=rnd(-.16,.22);shake=Math.max(shake,2.5);if(t%70===0){bolt();if(hurt(16))this.die()}if(t%60===0)msg('ÅSKMOLN. GÅ LÄGRE',60,10)}this.x+=this.vx;this.y+=this.vy;
  if(this.y<this.clampTop())this.y=this.clampTop();const d=this.wave(this.x)-this.y;if(d<7){this.die();return}if(d<30&&t%2)for(let i=0;i<2;i++)part(this.x-rnd(30),this.wave(this.x)-2,-rnd(1,3),-rnd(.6,2.2),ri(16,30),[6,14,3,1],rnd(1,3),.07);if(d<16&&t%8===0){add(50);fx('skrap',.6,.5)}
  for(const m of[1120,2750]){const u=this.x-m,dk=seaY(m,t)-20;if(Math.abs(u)<44&&this.y>dk-8||Math.abs(u-6)<16&&this.y>dk-50){if(hurt(45))this.die();this.vy=-1.6;this.y-=4}}
  if(ab&&t%2)part(this.x-36,this.y+1,-2+this.vx*.3,rnd(-.4,.4),16,RF,2);if(this.x>this.LEN&&!G.dead){this.won=1;add(1500);msg('KURS MOT FJORDEN',90);fx('honung',.7)}},
 clampTop(){return-118},die(){if(G.dead)return;G.dead=96;engine(0);fx('stor');boom(this.x,this.y,34);boom(this.x+6,this.y-8,16);for(let i=0;i<30;i++)part(this.x,this.y,rnd(-3,4),rnd(-5,0),ri(30,60),i&1?[6,14,3,1]:R.steel,rnd(2,4),.1,.99)},
 draw(){const t=this.t,cx=this.cx,cy=this.cy|0;border();clipB=VH;stormSky(cx,cy,t,dawn());seaLayer(cx,cy,t,0);seaLayer(cx,cy,t,1);
  for(const m of[1120,2750]){const X=m-cx,Y=seaY(m,t)-18-cy;if(X>-70&&X<390)escort(X,Y,t)}
  SHIP.draw(cx,cy,t);drawWaves(this,cx,cy,t);
  if(!G.dead&&(!G.inv||(G.inv>>2)&1)){const on=this.ph===0?this.pow:.5+this.pow*.3+(K.fire&&this.ph===2?.7:0),Y=this.y-cy+(this.ph===0?rnd(-this.pow,this.pow):0),n=jetSide(this.x-cx,Y,this.ang,Math.sin(t*.05)*.06);if(on>.12)jetFlame((n[0][0]+n[1][0])/2,(n[0][1]+n[1][1])/2,this.ang,3+on*24*rnd(.85,1.1),3.2)}
  if(this.ph===2||G.dead)seaFront(this,cx,cy,t);drawFx(cx,cy);rain(t,1,this.vx*.5);
  if(this.ph===0){const x=70,y=136;rect(x-3,y-3,186,20,0);rect(x-3,y-3,186,1,14);for(let i=0;i<180;i++){const q=i/180,on=q<this.pow,c=q<.5?6:q<.82?14:q<.985?13:10;if(i%5===4)continue;for(let j=0;j<8;j++)px(x+i,y+j,on?(j<2&&c!==6?LITE[c]:c):(j===7?c:0))}rect(x+180*this.pow-1,y-2,2,12,1);if(!K.fire&&this.pow<.1)tag('HÅLL IN FIRE',120,(t>>4)&1?7:1);else if(this.pow>.82&&this.pow<.99)tag('SLÄPP NU',120,(t>>2)&1?13:1);else if(this.pow>=.99)tag('FÖR VARMT',120,(t>>2)&1?10:1)}
  if(this.ph===1&&this.vx>2.6&&!K.up&&(t>>3)&1)tag('UPP',120,7);drawMsgs(t);hud('FART',this.ph?this.vx/6*100:0,[2,8,5,13],0);const w=clamp(this.x/this.LEN,0,1)*82|0;rect(120,VH+15,82,3,6);rect(120,VH+15,w,3,3);px(120+w,VH+14,1);px(120+w,VH+18,1)}};
function escort(X,Y,t){for(let x=-46;x<=50;x++){const h=x>30?(50-x)*.2:4;for(let y=0;y<24;y++){if(x>50-y*.9||x<-46+y*.2)continue;px(X+x,Y-h+y+4,y<1?15:y<3?12:dith([0,6,11,12],.6-y/36,X+x,y))}}rect(X-14,Y-16,34,18,12);rect(X-14,Y-16,34,1,1);for(let i=0;i<6;i++)rect(X-11+i*5,Y-11,3,3,i%3?7:0);rect(X-4,Y-30,16,14,11);rect(X-4,Y-30,16,1,15);rect(X+4,Y-50,2,20,15);line(X-5,Y-42,X+14,Y-42,12);if((t>>4)&1)disc(X+5,Y-51,2,10);rect(X+26,Y-4,9,5,11);line(X+34,Y-3,X+44,Y-7,15)}
function drawWaves(S,cx,cy,t){for(let x=0;x<PW;x+=2){const wx=x+cx,h=(S.wave?S.wave(wx):seaY(wx,t))-cy,b=seaY(wx,t)-cy-h,s=Math.cos(wx*.019+t*.024);for(let y=Math.max(0,h|0);y<clipB;y++){const d=y-h;let c;if(d<2+b*.06)c=1;else{const n=VW[(((wx*.8+d)|0)&127)*128+(((d*2.2+t*(.12+b*.01))|0)&127)]/255;c=dith([0,6,14,3,1],clamp(.6-d/(38+b)-(s<0?.14:-.05)+(n-.5)*.95+(b>12?.14:0)+(flash>4?.3:0),0,1),x,y)}const o=y*PW+x;FB[o]=c;FB[o+1]=c}if(b>18&&hash(x,t>>1,4)>.55)px(x-hash(x,t>>1,5)*12,h-hash(x,t>>1,6)*12,1)}}
function seaFront(S,cx,cy,t){seaLayer(cx,cy,t,3)}

// ===== UPPDRAG 5, HEMÅT. Sätt ett skadat plan på ett gungande däck =====
const L5={live:true,SX:2700,enter(){this.t=0;this.reset();this.done=0;this.tries=0;G.fuel=100;G.rk=0;msg('FÖLJ RUTERNA',120)},
 reset(){this.x=0;this.y=-46;this.vx=5.1;this.vy=0;this.ang=2;this.cx=-90;this.cy=-60;this.thr=.6;this.bolt=0},sx(){return this.SX+this.t*.0},
 path(x){return SHIP.deck(this.SX+120)-4-Math.max(0,this.SX+130-x)*.052},
 wave(x){return seaY(x,this.t)},
 step(){const t=++this.t;G.t=t;SHIP.set(t,this.SX,.62);if(!this.done)tickClock();if(t%420===220)bolt();this.cx+=(this.x-92-this.cx)*.14;this.cy+=(clamp((this.y-62)*.85,-170,0)-this.cy)*.08;
  if(deadStep(()=>{this.reset();msg('ETT RESERVPLAN KOMMER IN',80)}))return;
  if(this.done){this.done++;if(this.vx>0){this.vx=Math.max(0,this.vx-.12);this.x+=this.vx;if(t%2)part(this.x-20,SHIP.deck(this.x)-2,rnd(-2,0),rnd(-1.4,0),20,[8,7,1],2);engine(this.vx*.1)}else engine(0);this.y=SHIP.deck(this.x)-9;this.ang+=(SHIP.th*57-this.ang)*.12;if(this.done>150)fade=-Math.min(6,(this.done-150)/7);if(this.done===196){add(5000);go(END)}return}
  if(G.inv>0)G.inv--;const gas=K.fire&&G.fuel>0;this.thr+=((gas?1:0)-this.thr)*.05;G.fuel=Math.max(0,G.fuel-(gas?.055:.022));engine(.25+this.thr*.6,1);const want=K.up?11:K.down?-8:2.4;this.ang+=(want-this.ang)*.06;aero(this,this.thr*.043+.006);this.vy+=Math.sin(t*.041)*.008+rnd(-.012,.012);this.x+=this.vx;this.y+=this.vy;
  if(t%3===0)part(this.x-16,this.y-2,-rnd(.5,1.5),rnd(-.5,.1),50,[0,11,11,12],rnd(2,5),-.006,.98);if(t%9===0)part(this.x-18,this.y,-1,0,20,RF,3);
  if(this.y<-116){this.y=-116;this.vy=Math.max(this.vy,0)}const u=this.x-this.SX,dk=SHIP.deck(this.x)-9;
  if(u>4&&u<560){if(this.y>=dk){if(this.y>dk+16&&u<30){this.die();return}const hard=this.vy-SHIP.th*this.vx;this.y=dk;if(hard>1.9||this.ang<-6.5){this.ang=1;if(hurt(Math.max(14,hard*18))){this.die();return}this.vy=-1.1;fx('pang');msg('FÖR HÅRT',60,10)}else if(u<330&&this.vx<5.5){this.done=1;fx('vajer');shake=6;const q=u>50&&u<230;add(q?4000:1500);msg(q?'PERFEKT LANDNING':'VAJERN TOG',120,13);music('klar')}else{this.vy=Math.min(this.vy,0);if(this.vx>=5.5&&u<330&&t%10===0)msg('FÖR FORT',50,10);if(t%2)part(this.x-10,dk+8,-2,-.5,14,[8,7,1],2)}}}
  else if(u<=4&&u>-30&&this.y>dk+4&&this.y<dk+80){this.die();return}if(seaY(this.x,t)-this.y<7){this.die();return}
  if(u>680||(u>560&&this.y<40)){this.tries++;this.x=-200;this.cx=-292;this.y=-50;this.vy=0;this.vx=5;G.clock=Math.max(60,G.clock-600);G.fuel=Math.max(35,G.fuel);msg('GÅ OM. TIO SEKUNDER BORTA',90,10)}},
 die(){L1.die.call(this)},
 draw(){const t=this.t,cx=this.cx,cy=this.cy|0;border();clipB=VH;stormSky(cx,cy,t,Math.max(.62,dawn()));seaLayer(cx,cy,t,0);seaLayer(cx,cy,t,1);SHIP.draw(cx,cy,t);drawWaves({},cx,cy,t);
  if(!this.done&&!G.dead)for(let i=0;i<30;i++){const X=this.SX+130-i*92-cx;if(X<this.x-cx+20||X>330)continue;const Y=this.path(X+cx)-cy,off=Math.abs(this.path(this.x)-this.y),c=off<14?13:off<34?7:10,w=9,k=((t>>2)+i)%6===0?1:c;for(const s of[-1,1]){line(X-w,Y+s*w,X-w+5,Y+s*w,k);line(X+w,Y+s*w,X+w-5,Y+s*w,k);line(X+s*w,Y-w,X+s*w,Y-w+5,k);line(X+s*w,Y+w,X+s*w,Y+w-5,k)}}
  if(!G.dead&&(!G.inv||(G.inv>>2)&1)){const n=jetSide(this.x-cx,this.y-cy,this.ang,Math.sin(t*.07)*.1);if(this.thr>.1&&!this.done)jetFlame(n[0][0],n[0][1],this.ang,4+this.thr*18*rnd(.6,1.1),2.6)}
  seaFront(this,cx,cy,t);drawFx(cx,cy);rain(t,.6,this.vx*.4);if(!this.done){const d=Math.max(0,this.SX+100-this.x);if(this.vx>5.5&&d<900&&(t>>3)&1)tag('SLÄPP GASEN',130,10);else if(this.vx<3.7&&(t>>3)&1)tag('MER GAS',130,10);rect(120,VH+15,82,3,6);}
  drawMsgs(t);hud('TANK',G.fuel,[8,8,7,7],1);const w=clamp(this.x/this.SX,0,1)*82|0;rect(120,VH+15,82,3,6);rect(120,VH+15,w,3,3);const v=clamp((this.vx-2.5)/4,0,1);clipB=PH;rect(204-84,VH+12,82,1,11);px(120+v*82,VH+12,this.vx>5.5?10:this.vx<3.7?10:13);clipB=VH}};
