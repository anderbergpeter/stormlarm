// ===== Huvudslinga, 60 steg per sekund oavsett skärm =====
load();let acc=0,last=0,tick=0;
function stepGame(){tick++;readInput();cycles(tick);
 if(NEXT){fade+=fade<0?-.4:.4;if(Math.abs(fade)>=6){const[q,a]=NEXT,w=fade<0;setScene(q,a);if(w)fade=-6;return}if(fade<0)return}
 else if(fade)fade=Math.abs(fade)<=.4?0:fade-Math.sign(fade)*.4;
 stepFx();SC.step()}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(100,now-last);last=now;if(paused){drawPause();return}acc+=dt;let n=0;while(acc>=16.6&&n<4){acc-=16.667;stepGame();n++}if(acc>50)acc=0;if(acc<-17)acc=0;if(n){SC.draw();present(tick)}}
let pauseSeen=0;function drawPause(){readInput();if(pauseSeen!==tick){pauseSeen=tick;clipB=VH;for(let y=0;y<VH;y++)for(let x=0;x<PW;x++)if((x+y)&1)FB[y*PW+x]=0;rect(84,64,152,46,0);for(let i=0;i<2;i++){rect(84+i,64+i,152-2*i,1,7-i*0);rect(84+i,109-i,152-2*i,1,8)}ctext('PAUS',72,1,-1,2);ctext(touch?'TRYCK PÅ SKÄRMEN':'P FORTSÄTTER',94,7)}present(tick)}
setScene(BOOT);
// Behåll plats i spelet om sidan uppdateras
if(window.claude&&window.claude.hot){try{window.claude.hot.snapshot(()=>({l:G.lvl,s:G.score,v:G.lives,c:G.clock,on:!!(SC&&SC.live)}));window.claude.hot.ready(d=>{if(d&&d.on){G.score=d.s|0;G.lives=d.v|0;G.clock=(d.c|0)||20000;G.lvl=clamp(d.l|0,0,4);setScene(BRIEF)}})}catch(e){}}
requestAnimationFrame(n=>{last=n;requestAnimationFrame(frame)});
