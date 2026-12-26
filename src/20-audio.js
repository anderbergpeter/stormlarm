// ===== Ljud. En liten egen synt i SID anda som räknar fram alla låtar och effekter =====
const SR=32000;let AC=null,mGain,sGain,muted=false,curSong='',songNode=null,eng=null;const SONGBUF={},FXBUF={};
const NN={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
function noteHz(s){const m=/^([A-G])([#b]?)(\d)$/.exec(s);return 440*Math.pow(2,(NN[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0)+(m[3]-4)*12-9)/12)}
const INS={
 bass:{w:'pulse',a:.002,d:.18,s:.45,r:.03,pw:[.28,.16,.7],lp:[420,2600,.09],v:.34},
 sub:{w:'tri',a:.004,d:.3,s:.6,r:.05,v:.4},
 arp:{w:'pulse',a:.002,d:.12,s:.35,r:.04,pw:[.5,.3,.35],v:.13},
 run:{w:'pulse',a:.002,d:.09,s:.12,r:.09,pw:[.3,.2,.5],v:.17},
 lead:{w:'pulse',a:.008,d:.2,s:.7,r:.09,pw:[.42,.3,1.1],vib:[.28,5.6,.16],v:.22},
 soft:{w:'tri',a:.02,d:.3,s:.75,r:.16,vib:[.3,5,.2],v:.32},
 saw:{w:'saw',a:.006,d:.25,s:.65,r:.08,vib:[.3,6,.14],lp:[1500,3200,.3],v:.22},
 pad:{w:'pulse',a:.16,d:.6,s:.6,r:.3,pw:[.5,.42,.22],lp:[700,900,.8],v:.12}};
const rep=(s,n)=>Array(n).fill(s).join(' ');
const bassA=r=>`${r}2:2 ${r}3:2 ${r}2:1 ${r}2:1 ${r}3:2 ${r}2:2 ${r}3:2 ${r}2:2 ${r}3:2`;
const bassG=r=>rep(`${r}2:2 ${r}2:1 ${r}3:1`,4);
const ch=(n,q,oct=4,len=2)=>rep(`${n}${oct}+${q==='m'?'0.3.7':q==='7'?'0.4.10':'0.4.7'}:${len}`,16/len);
const D1='K:2 H:2 S:2 H:2 K:2 K:2 S:2 H:2',D2='K:2 H:1 H:1 S:2 K:2 H:2 K:2 S:2 S:1 H:1';
const SONGS={
 titel:{sp:6,tr:[
  ['bass',['E','C','G','D','E','C','A','B','E','C','G','D','A','C','B','B'].map(bassG).join(' ')],
  ['arp',[['E','m'],['C',''],['G','',3],['D',''],['E','m'],['C',''],['A','m',3],['B','7',3],['E','m'],['C',''],['G','',3],['D',''],['A','m',3],['C',''],['B','',3],['B','7',3]].map(c=>ch(...c)).join(' ')],
  ['saw','B4:4 E5:4 G5:6 F#5:2 E5:8 r:2 D5:2 E5:4 D5:6 B4:2 G4:4 B4:4 A4:12 r:4 B4:4 E5:4 G5:6 A5:2 B5:8 A5:4 G5:4 A5:6 G5:2 E5:4 C5:4 D#5:6 F#5:2 B5:8 E6:6 D6:2 B5:4 G5:4 C6:6 B5:2 G5:8 B5:6 A5:2 G5:4 D5:4 F#5:6 G5:2 A5:8 C6:4 B5:4 A5:4 E5:4 G5:6 E5:2 C5:8 F#5:4 D#5:4 B4:4 F#5:4 B5:12 r:4'],
  ['drum',rep(rep(D1,3)+' '+D2,4)]]},
 larm:{sp:6,tr:[
  ['bass',['D','D','D','D','Bb','Bb','A','A'].map(bassG).join(' ')],
  ['pad','D4+0.3.7:32 D4+0.3.8:32 Bb3+0.4.7:32 A3+0.4.10:32'],
  ['lead','A4:2 r:2 A4:2 r:2 G#4:4 A4:4 D5:6 C5:2 A4:8 A4:2 r:2 A4:2 r:2 C5:4 D5:4 F5:6 E5:2 D5:8 F5:4 D5:4 Bb4:8 D5:4 F5:4 Bb5:8 A5:6 G5:2 E5:4 C#5:4 A4:12 r:4'],
  ['drum',rep('K:2 H:1 H:1 K:2 H:2 S:2 H:1 H:1 K:2 S:2',8)]]},
 fjord:{sp:5,tr:[
  ['bass',['C','Ab','Eb','Bb','C','Ab','F','G'].map(bassG).join(' ')],
  ['run',[['C',4,'m'],['Ab',3,''],['Eb',4,''],['Bb',3,''],['C',4,'m'],['Ab',3,''],['F',3,'m'],['G',3,'']].map(([n,o,q])=>rep((q==='m'?[0,7,12,7,3,7,12,15]:[0,7,12,7,4,7,12,16]).map(k=>`${n}${o}+${k}:1`).join(' '),2)).join(' ')],
  ['saw','G5:3 Eb5:3 C5:2 G5:4 Ab5:4 C6:6 Bb5:2 Ab5:8 G5:3 Bb5:3 Eb6:2 D6:4 Bb5:4 F5:6 G5:2 Bb5:8 G5:3 Eb5:3 C5:2 Eb5:4 G5:4 Ab5:6 C6:2 Eb6:8 F5:4 Ab5:4 C6:4 Ab5:4 B5:6 D6:2 G5:8'],
  ['drum',rep(rep(D2,3)+' '+D1,2)]]},
 kupan:{sp:7,tr:[
  ['bass',['C','C','Ab','G','C','C','F','G'].map(r=>`${r}2:2 r:2 ${r}2:2 r:2 ${r}2:2 r:1 ${r}2:1 ${r}3:2 r:2`).join(' ')],
  ['pad','C4+0.3.7:32 Ab3+0.4.7:16 G3+0.4.7:16 C4+0.3.7:32 F3+0.3.8:16 G3+0.4.10:16'],
  ['soft','r:8 G4:4 Ab4:4 G4:12 r:4 C5:6 Bb4:2 Ab4:8 B4:4 D5:4 G4:8 r:8 Eb5:4 D5:4 C5:12 r:4 F5:6 Eb5:2 C5:4 Ab4:4 B4:8 G4:8'],
  ['drum',rep('K:4 H:4 K:2 K:2 H:2 H:2',8)]]},
 rymd:{sp:5,tr:[
  ['bass',['A','F','C','G','A','F','C','E'].map(r=>rep(`${r}2:4 ${r}2:2 ${r}3:2`,2)).join(' ')],
  ['run',[['A',3,'m'],['F',3,''],['C',4,''],['G',3,''],['A',3,'m'],['F',3,''],['C',4,''],['E',3,'']].map(([n,o,q])=>{const t=q==='m'?[0,3,7,12,15,12,7,3]:[0,4,7,12,16,12,7,4];return rep(t.map(k=>`${n}${o}+${k}:1`).join(' '),2)}).join(' ')],
  ['lead','E5:12 D5:4 C5:16 G5:12 E5:4 D5:16 A5:12 G5:4 F5:8 E5:8 E5:8 G5:8 B4:16'],
  ['drum',rep(D1,8)]]},
 ishamn:{sp:5,tr:[
  ['bass',rep(['E','E','C','D','E','G','A','B'].map(bassG).join(' '),2)],
  ['arp',rep([['E','m'],['E','m'],['C',''],['D',''],['E','m'],['G',''],['A','m'],['B','7']].map(c=>ch(...c)).join(' '),2)],
  ['saw','E5:3 B4:3 E5:2 G5:4 F#5:4 E5:3 F#5:3 G5:2 B5:8 C6:3 B5:3 G5:2 E5:4 G5:4 A5:3 F#5:3 D5:2 F#5:4 A5:4 G5:6 F#5:2 E5:4 B4:4 D5:3 G5:3 B5:2 A5:4 G5:4 C6:4 B5:2 A5:2 E5:4 A5:4 B5:6 A5:2 F#5:4 D#5:4 '+
   'B4:8 r:4 E5:2 F#5:2 G5:8 F#5:4 E5:4 E5:12 G5:4 F#5:12 D5:4 E5:6 G5:2 B5:8 A5:4 G5:4 D5:8 C5:4 E5:4 A5:8 B5:12 r:4'],
  ['drum',rep(rep(D2,3)+' '+D1,4)]]},
 kronan:{sp:4,tr:[
  ['bass',['C','C','Ab','Db','C','C','F#','G'].map(r=>rep(`${r}2:1 ${r}2:1 ${r}3:1 ${r}2:1 ${r}2:1 ${r}3:1 ${r}2:1 ${r}3:1`,2)).join(' ')],
  ['arp',[['C','m'],['C','m'],['Ab',''],['Db',''],['C','m'],['C','m'],['F#',''],['G','7']].map(c=>ch(...c)).join(' ')],
  ['saw','C5:2 r:2 Db5:2 r:2 C5:2 Eb5:2 Db5:4 C5:2 r:2 G5:2 r:2 F#5:2 G5:2 C6:4 Ab5:6 G5:2 Eb5:4 C5:4 Db5:3 F5:3 Ab5:2 G5:4 F5:4 Eb5:2 r:2 Eb5:2 D5:2 C5:2 Eb5:2 G5:4 C6:3 B5:3 G5:2 Eb5:8 F#5:4 Bb5:4 C#6:4 Bb5:4 B5:6 G5:2 D5:4 F5:4'],
  ['drum',rep(D2,8)]]},
 varen:{sp:7,tr:[
  ['sub',['D','A','B','G','D','A','G','D'].map(r=>`${r}2:6 ${r}2:2 ${r}3:4 ${r}2:4`).join(' ')],
  ['arp',[['D',''],['A','',3],['B','m',3],['G','',3],['D',''],['A','',3],['G','',3],['D','']].map(c=>ch(...c)).join(' ')],
  ['lead','F#5:4 E5:2 D5:2 A5:8 C#5:4 E5:4 A5:8 B5:4 A5:2 F#5:2 D5:8 G5:4 B5:4 A5:4 G5:4 F#5:4 A5:4 D6:8 C#6:4 B5:4 A5:8 B5:4 G5:4 E5:4 G5:4 D5:12 r:4'],
  ['drum',rep('K:4 H:2 H:2 S:4 H:4',8)]]},
 klar:{sp:5,once:1,tr:[['lead','D5:2 F#5:2 A5:2 D6:4 C#6:2 D6:10'],['arp','D4+0.4.7:2 D4+0.4.7:2 D4+0.4.7:2 G4+0.4.7:4 A4+0.4.7:2 D4+0.4.7:10'],['sub','D2:6 G2:4 A2:2 D2:10']]},
 slut:{sp:8,once:1,tr:[['lead','A5:3 G5:3 F5:2 E5:4 C#5:4 D5:12'],['arp','D4+0.3.7:8 A3+0.4.10:8 D4+0.3.7:12'],['sub','D2:8 A2:8 D2:12']]}};
function renderSong(name){if(SONGBUF[name])return SONGBUF[name];const S=SONGS[name],fr=SR/50,step=S.sp*fr;const parsed=S.tr.map(([i,s])=>[i,s.trim().split(/\s+/).map(t=>{const p=t.split(':');return[p[0],+p[1]]})]);const steps=Math.max(...parsed.map(p=>p[1].reduce((a,t)=>a+t[1],0))),N=Math.round(steps*step),out=new Float32Array(N+(S.once?SR*.5:0)),M=out.length;let seed=12345;const nz=()=>{seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x3fffffff-1};
 for(const[iname,toks]of parsed){let pos=0;const I=INS[iname];for(const[n,len]of toks){const st=Math.round(pos*step),gl=len*step;pos+=len;if(n==='r')continue;
  if(iname==='drum'){let ph=0,hold=0;const L=n==='K'?SR*.16:n==='S'?SR*.15:SR*.04;for(let i=0;i<L;i++){const t=i/SR;let v=0;if(n==='K'){ph+=(46+190*Math.exp(-t*42))/SR;v=(Math.abs((ph%1)*4-2)-1)*Math.exp(-t*17)*.75}else if(n==='S'){if(i%3===0)hold=nz();ph+=(170+120*Math.exp(-t*60))/SR;v=hold*Math.exp(-t*24)*.32+(ph%1<.5?.16:-.16)*Math.exp(-t*34)}else{if(i%2===0)hold=nz();v=hold*Math.exp(-t*95)*.13}out[(st+i)%M]+=v}continue}
  const[nm,off]=n.split('+'),arp=off?off.split('.').map(Number):[0],f0=noteHz(nm),rel=I.r*SR|0,L=gl*.94+rel|0;let ph=hash(st,3),low=0,band=0,f=0;
  for(let i=0;i<L;i++){const t=i/SR;if(i%64===0){let s=arp[((i/fr)|0)%arp.length];if(I.vib&&t>I.vib[2])s+=Math.sin((t-I.vib[2])*6.283*I.vib[1])*I.vib[0]*Math.min(1,(t-I.vib[2])*5);f=f0*Math.pow(2,s/12)/SR}
   ph+=f;if(ph>=1)ph-=1;let v;if(I.w==='pulse'){const pw=clamp(I.pw[0]+I.pw[1]*Math.sin((st/SR+t)*6.283*I.pw[2]),.06,.94);v=ph<pw?1:-1;let q=ph;if(q<f){q/=f;v+=q+q-q*q-1}else if(q>1-f){q=(q-1)/f;v+=q*q+q+q+1}q=ph-pw;if(q<0)q+=1;if(q<f){q/=f;v-=q+q-q*q-1}else if(q>1-f){q=(q-1)/f;v-=q*q+q+q+1}}else if(I.w==='saw'){v=ph*2-1;let q=ph;if(q<f){q/=f;v-=q+q-q*q-1}else if(q>1-f){q=(q-1)/f;v-=q*q+q+q+1}}else v=Math.abs(ph*4-2)-1;
   if(I.lp){const cf=I.lp[0]+I.lp[1]*Math.exp(-t/I.lp[2]),k=2*Math.sin(Math.PI*Math.min(cf,SR*.16)/SR);low+=k*band;const hi=v-low-.7*band;band+=k*hi;v=low}
   let e=t<I.a?t/I.a:I.s+(1-I.s)*Math.exp(-(t-I.a)/I.d*2.4);const rr=i-(L-rel);if(rr>0)e*=1-rr/rel;out[(st+i)%M]+=v*e*I.v}}}
 for(let i=0;i<M;i++)out[i]=Math.tanh(out[i]*.95);const b=AC.createBuffer(1,M,SR);b.copyToChannel(out,0);b._once=S.once;return SONGBUF[name]=b}
function music(name){curSong=name;if(!AC)return;if(songNode){try{songNode.stop()}catch(e){}songNode=null}if(!name)return;const b=renderSong(name),n=AC.createBufferSource();n.buffer=b;n.loop=!b._once;n.connect(mGain);n.start();songNode=n}
const pul=(p,w=.5)=>(p%1)<w?1:-1,tri=p=>Math.abs((p%1)*4-2)-1;
const FX={
 skott:[.16,(t,s)=>{s.p=(s.p||0)+(240+1500*Math.exp(-t*26))/SR;return pul(s.p,.3)*Math.exp(-t*20)*.4}],
 bomb:[.5,(t,s)=>{s.p=(s.p||0)+(900-1300*t)/SR;return pul(s.p,.5)*.13*(1-t*2)}],
 pang:[.55,(t,s,n)=>{s.q=(s.q||0)+(1-Math.min(.9,t*1.7));if(s.q>=1){s.q=0;s.h=n()}s.l=(s.l||0)+(s.h-(s.l||0))*.5;return s.l*Math.exp(-t*7)*.75}],
 stor:[1.5,(t,s,n)=>{s.q=(s.q||0)+.55*Math.exp(-t*1.8);if(s.q>=1){s.q=0;s.h=n()}s.l=(s.l||0)+((s.h||0)-(s.l||0))*.35;s.p=(s.p||0)+(90*Math.exp(-t*4)+28)/SR;return(s.l*.85+tri(s.p)*.5)*Math.exp(-t*2.6)}],
 small:[.2,(t,s,n)=>{s.p=(s.p||0)+(320*Math.exp(-t*18)+70)/SR;return(pul(s.p,.5)*.3+n()*.35)*Math.exp(-t*20)}],
 skrap:[.09,(t,s,n)=>n()*Math.exp(-t*40)*.25],
 honung:[.34,(t,s)=>{const k=[0,4,7,12,16,19][Math.min(5,t*22|0)];s.p=(s.p||0)+523*Math.pow(2,k/12)/SR;return pul(s.p,.5)*.24*(1-t/.34)}],
 ring:[.5,(t,s)=>{s.p=(s.p||0)+784/SR;s.r=(s.r||0)+2093/SR;return tri(s.p)*(pul(s.r,.5)*.5+.5)*Math.exp(-t*8)*.6}],
 varna:[.22,(t,s)=>{s.p=(s.p||0)+(t<.1?880:660)/SR;return pul(s.p,.25)*.2}],
 lucka:[.3,(t,s,n)=>{s.p=(s.p||0)+(58+18*Math.sin(t*200))/SR;return(pul(s.p,.2)*.3+n()*.14)*Math.exp(-t*8)}],
 is:[.35,(t,s,n)=>{s.p=(s.p||0)+(2400-3000*t+500*Math.sin(t*300))/SR;return(tri(s.p)*.3+n()*.12)*Math.exp(-t*11)}],
 strale:[1.1,(t,s,n)=>{s.p=(s.p||0)+(110+7*Math.sin(t*90))/SR;s.r=(s.r||0)+331/SR;return(pul(s.p,.4)*pul(s.r,.5)*.28+n()*.08)*Math.min(1,t*12)*Math.min(1,(1.1-t)*6)}],
 ladda:[.7,(t,s)=>{s.p=(s.p||0)+(180+900*t*t)/SR;return pul(s.p,.2)*.13*t*1.4}],
 larm:[1.1,(t,s)=>{const u=t%.55;s.p=(s.p||0)+(420+520*u)/SR;return pul(s.p,.3)*.16*(u<.48?1:0)}],
 robot:[1,(t,s,n)=>{s.l=(s.l||0)+(n()-(s.l||0))*(.12+.5*t);s.p=(s.p||0)+(160+500*t)/SR;return(s.l*.7+tri(s.p)*.2)*Math.min(1,t*30)*Math.exp(-t*2.6)}],
 las:[.07,(t,s)=>{s.p=(s.p||0)+1760/SR;return pul(s.p,.5)*.13}],
 ask:[2,(t,s,n)=>{s.q=(s.q||0)+.3*Math.exp(-t*.9)+.03;if(s.q>=1){s.q=0;s.h=n()}s.l=(s.l||0)+(s.h-(s.l||0))*.14;return s.l*Math.exp(-t*1.7)*(.7+.3*Math.sin(t*23))*1.1}],
 vajer:[.7,(t,s,n)=>{s.p=(s.p||0)+(700*Math.exp(-t*5)+60)/SR;return(pul(s.p,.2)*.25+n()*.3*Math.exp(-t*9))*Math.exp(-t*4)}],
 kanon:[.1,(t,s,n)=>{s.p=(s.p||0)+(420*Math.exp(-t*40)+60)/SR;return(pul(s.p,.4)*.2+n()*.22)*Math.exp(-t*34)}],
 val:[.09,(t,s)=>{s.p=(s.p||0)+(t<.04?660:990)/SR;return pul(s.p,.5)*.2}],
 tick:[.03,(t,s)=>{s.p=(s.p||0)+1500/SR;return pul(s.p,.5)*.07}]};
function fx(name,rate=1,vol=1){if(!AC||muted)return;let b=FXBUF[name];if(!b){const[d,f]=FX[name],n=d*SR|0,a=new Float32Array(n),s={h:0};for(let i=0;i<n;i++)a[i]=clamp(f(i/SR,s,()=>Math.random()*2-1),-1,1);b=FXBUF[name]=AC.createBuffer(1,n,SR);b.copyToChannel(a,0)}const o=AC.createBufferSource(),g=AC.createGain();o.buffer=b;o.playbackRate.value=rate;g.gain.value=vol;o.connect(g).connect(sGain);o.start()}
function audioOn(){if(AC){if(AC.state==='suspended')AC.resume();return}const C=window.AudioContext||window.webkitAudioContext;if(!C)return;try{AC=new C();const m=AC.createDynamicsCompressor();m.connect(AC.destination);mGain=AC.createGain();mGain.gain.value=.5;mGain.connect(m);sGain=AC.createGain();sGain.gain.value=.75;sGain.connect(m);
  const n=SR,b=AC.createBuffer(1,n,SR),a=b.getChannelData(0);let h=0;for(let i=0;i<n;i++){if(i%5===0)h=Math.random()*2-1;a[i]=h*.7+pul(i*48/SR,.3)*.35}const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=200;const g=AC.createGain();g.gain.value=0;s.connect(f).connect(g).connect(sGain);s.start();eng={g,f,s};
  if(AC.state==='suspended')AC.resume();if(curSong)music(curSong);setMute(muted)}catch(e){AC=null}}
function engine(v,b=1){if(!eng)return;const t=AC.currentTime;eng.g.gain.setTargetAtTime(v*.5,t,.05);eng.f.frequency.setTargetAtTime(140+v*760*b,t,.07);eng.s.playbackRate.setTargetAtTime(.5+v*.55*b,t,.12)}
function setMute(m){muted=m;if(AC){mGain.gain.value=m?0:.5;sGain.gain.value=m?0:.75}}
