// CLAWLAKE — the lake is a claw machine. One giant claw, 24 fish, 12 drops, 90 seconds.
// Move with mouse or A/D, SPACE / click to drop. Grip decides what stays held.
'use strict';
const cv=document.getElementById('c'), g=cv.getContext('2d');
const W=1280,H=720, TANK={x:36,y:118,w:862,h:520};
const CHUTE_X=110, RAIL_Y=198;
const qs=new URLSearchParams(location.search), SHOT=qs.get('shot')||'';
let seed=(parseInt(qs.get('seed')||'0',10)||0);
function rnd(){seed=(seed*1103515245+12345)&0x7fffffff;return seed/0x7fffffff;}
function daySeed(){const d=new Date();return d.getFullYear()*372+(d.getMonth()+1)*31+d.getDate();}
let S=null, keys={}, mouseX=null, lastTs=0, audio=null, muted=false;
const floaters=[], parts=[];
function newGame(mode){
  seed = mode==='daily' ? daySeed() : (mode==='free' ? 424242 : (Date.now()%100000000));
  S={mode:mode||'tank', t:0, timeLeft:mode==='free'?9999:90, drops:mode==='free'?99:12,
     coins:0, combo:0, bestCombo:0, caught:0, escaped:0, gripKg:12, clawR:78, magnet:0,
     clawX:560, clawY:RAIL_Y, clawOpen:1, phase:'aim', phaseT:0, held:[], log:{}, best:+(localStorage.getItem('clawlakeBest')||0),
     current:2, currentT:15, over:false, rank:'', msg:'DROP THE CLAW ON A FISH!', msgT:3, shake:0, fish:[], upgrades:{grip:0,wide:0,magnet:0}};
  for(let i=0;i<17;i++) spawnFish(true);
  return S;
}
function spawnFish(anywhere){
  // Weighted pick: jackpots are rare, commons fill the tank.
  let r=rnd(), sp=0;
  const weights=SPECIES.map(s=>[26,15,8,3.2,1.1][s[1]]);
  let tot=weights.reduce((a,b)=>a+b,0);
  for(let i=0;i<24;i++){r-=weights[i]/tot; if(r<=0){sp=i;break;}}
  const tier=SPECIES[sp][1], size=64+tier*17+rnd()*26;
  S.fish.push({sp, x:TANK.x+90+rnd()*(TANK.w-180), y:TANK.y+150+rnd()*(TANK.h-230),
    vx:(rnd()<0.5?-1:1)*(14+rnd()*26), size, ph:rnd()*9, held:false, wob:rnd()*9});
}
function beep(f,d,type,vol,slide){
  if(muted) return;
  try{
    audio=audio||new (window.AudioContext||window.webkitAudioContext)();
    const o=audio.createOscillator(), gn=audio.createGain(), t=audio.currentTime;
    o.type=type||'sine'; o.frequency.setValueAtTime(f,t);
    if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(40,slide),t+d);
    gn.gain.setValueAtTime(vol||0.08,t); gn.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(gn).connect(audio.destination); o.start(t); o.stop(t+d);
  }catch(e){}
}
function floater(x,y,s,col,size){floaters.push({x,y,s,col:col||'#ffe066',size:size||30,t:0});}
function splash(x,y,n,col){for(let i=0;i<n;i++)parts.push({x,y,vx:(rnd()-0.5)*260,vy:-60-rnd()*220,t:0,col:col||'#a5d8ff',r:3+rnd()*5});}
function say(s){S.msg=s;S.msgT=2.6;}
function dropClaw(){
  if(!S||S.over||S.phase!=='aim') return;
  if(S.drops<=0){say('NO DROPS LEFT!');beep(160,0.2,'square',0.06);return;}
  S.drops--; S.phase='down'; S.phaseT=0; beep(700,0.35,'sine',0.05,240);
  const near=S.fish.filter(f=>Math.abs(f.x-S.clawX)<S.clawR).sort((a,b)=>Math.abs(a.x-S.clawX)-Math.abs(b.x-S.clawX))[0];
  S.dropY=near?Math.max(RAIL_Y+40,near.y-64):TANK.y+TANK.h-150;
}
function closeClaw(){
  S.phase='close'; S.phaseT=0;
  const cx=S.clawX, cy=S.clawY+64;
  S.held=S.fish.filter(f=>!f.held && Math.hypot(f.x-cx,(f.y-cy)*1.25)<S.clawR+f.size*0.32)
    .sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy)).slice(0,3);
  for(const f of S.held) f.held=true;
  splash(cx,cy,16); beep(220,0.15,'square',0.07,140);
  if(S.held.length) say('GRABBED '+S.held.length+' FISH — HOLD ON!');
  else say('EMPTY CLAW!');
}
function liftDone(){
  // Slip check: total kg vs grip. Heavier haul = drama.
  const kg=S.held.reduce((a,f)=>a+SPECIES[f.sp][2],0);
  const keep=[];
  for(const f of S.held){
    const slip=Math.max(0,(kg-S.gripKg))*0.06 + SPECIES[f.sp][2]*0.006;
    if(rnd()<slip){f.held=false;f.y=S.clawY+120;S.escaped++;floater(f.x,f.y-50,'SLIPPED!','#ff8787',30);beep(500,0.3,'sine',0.06,180);}
    else keep.push(f);
  }
  S.held=keep; S.phase='carry'; S.phaseT=0;
}
function bankFish(){
  let gain=0;
  for(const f of S.held){
    const sp=SPECIES[f.sp]; gain+=sp[3];
    S.log[f.sp]=(S.log[f.sp]||0)+1; S.caught++;
    floater(CHUTE_X+30,300-S.caught*2%120,sp[0].toUpperCase()+' +'+sp[3],'#ffe066',27);
    S.fish.splice(S.fish.indexOf(f),1); spawnFish();
  }
  if(S.held.length){S.combo++;S.bestCombo=Math.max(S.bestCombo,S.combo);}
  else S.combo=0;
  const bonus=S.combo>=2?Math.round(gain*0.25*(S.combo-1)):0;
  S.coins+=gain+bonus;
  if(gain) {say('BANKED +'+(gain+bonus)+' COINS'+(bonus?' (COMBO x'+S.combo+')':''));beep(880,0.18,'triangle',0.09,1320);splash(CHUTE_X+40,560,22,'#ffe066');}
  S.held=[]; S.phase='return'; S.phaseT=0;
  checkEnd();
}
function checkEnd(){
  if(S.mode!=='free'&&(S.drops<=0&&S.phase==='aim'||S.timeLeft<=0)) endGame();
}
function endGame(){
  if(S.over) return; S.over=true;
  const species=Object.keys(S.log).length;
  S.rank=S.coins>=2400?'S':S.coins>=1500?'A':S.coins>=800?'B':S.coins>=350?'C':'D';
  if(S.coins>S.best){S.best=S.coins;try{localStorage.setItem('clawlakeBest',S.best);}catch(e){}}
  say('TANK CLOSED — RANK '+S.rank+' · '+species+'/24 SPECIES');
  beep(660,0.4,'triangle',0.09,990);
}
function buy(i){
  const u=UPGRADES[i]; if(!u||S.over) return;
  const lvl=S.upgrades[u.id], cost=u.cost*(lvl+1);
  if(S.coins<cost){say('NEED '+cost+' COINS FOR '+u.name);beep(180,0.15,'square',0.05);return;}
  S.coins-=cost; S.upgrades[u.id]++;
  if(u.id==='grip')S.gripKg+=4; if(u.id==='wide')S.clawR+=22; if(u.id==='magnet')S.magnet++;
  say(u.name+' INSTALLED!'); beep(990,0.2,'triangle',0.08,1480);
}
// ---------- update ----------
function update(dt){
  if(!S) return;
  S.t+=dt; if(S.msgT>0)S.msgT-=dt; if(S.shake>0)S.shake-=dt*3;
  if(!S.over&&S.mode!=='free'){S.timeLeft-=dt; if(S.timeLeft<=0){S.timeLeft=0; if(S.phase==='aim')endGame();}}
  // living system: the current flips direction and strength every 15s
  S.currentT-=dt;
  if(S.currentT<=0){S.currentT=15;S.current=[-4,-2,2,4][Math.floor(rnd()*4)];say('CURRENT SHIFTS '+(S.current>0?'▶▶':'◀◀')+' '+Math.abs(S.current));beep(440,0.2,'sine',0.05,S.current>0?660:300);}
  // claw movement in aim phase
  if(S.phase==='aim'&&!S.over){
    let mv=0; if(keys['arrowleft']||keys['a'])mv-=1; if(keys['arrowright']||keys['d'])mv+=1;
    if(mv)S.clawX+=mv*430*dt;
    else if(mouseX!==null)S.clawX+=(mouseX-S.clawX)*Math.min(1,dt*7);
    S.clawX=Math.max(CHUTE_X+70,Math.min(TANK.x+TANK.w-70,S.clawX));
    S.clawY=RAIL_Y+Math.sin(S.t*2.2)*5; S.clawOpen=Math.min(1,S.clawOpen+dt*3);
  }
  S.phaseT+=dt;
  if(S.phase==='down'){
    S.clawY+=330*dt; S.clawOpen=Math.max(0.55,S.clawOpen-dt*1.4);
    if(S.clawY>=(S.dropY||TANK.y+TANK.h-150)){S.clawY=S.dropY||TANK.y+TANK.h-150;closeClaw();}
  }else if(S.phase==='close'){
    S.clawOpen=Math.max(0.08,S.clawOpen-dt*4);
    if(S.phaseT>0.45){S.phase='up';S.phaseT=0;}
  }else if(S.phase==='up'){
    S.clawY-=300*dt;
    if(S.clawY<=RAIL_Y+26){S.clawY=RAIL_Y+26;liftDone();}
  }else if(S.phase==='carry'){
    S.clawX+=(CHUTE_X-S.clawX)*Math.min(1,dt*3.2);
    if(Math.abs(S.clawX-CHUTE_X)<14){S.phase='open';S.phaseT=0;S.clawOpen=1;}
  }else if(S.phase==='open'){
    if(S.phaseT>0.4)bankFish();
  }else if(S.phase==='return'){
    S.clawX+=(560-S.clawX)*Math.min(1,dt*2.6); S.clawY=RAIL_Y;
    if(Math.abs(S.clawX-560)<20){S.phase='aim';checkEnd();}
  }
  // fish swim, ride the current, dodge or drift to magnet
  for(const f of S.fish){
    if(f.held){
      const i=S.held.indexOf(f);
      f.x=S.clawX+(i- (S.held.length-1)/2)*96; f.y=S.clawY+86+Math.sin(S.t*9+i)*5;
      continue;
    }
    f.wob+=dt;
    let vx=f.vx+S.current*9;
    if(S.magnet&&S.phase==='aim'&&Math.abs(f.x-S.clawX)<260)vx+=(S.clawX>f.x?1:-1)*26*S.magnet;
    f.x+=vx*dt; f.y+=Math.sin(f.wob*2.1+f.ph)*16*dt;
    if(f.x<TANK.x+80){f.x=TANK.x+80;f.vx=Math.abs(f.vx);}
    if(f.x>TANK.x+TANK.w-80){f.x=TANK.x+TANK.w-80;f.vx=-Math.abs(f.vx);}
    f.y=Math.max(TANK.y+140,Math.min(TANK.y+TANK.h-90,f.y));
  }
  for(let i=floaters.length-1;i>=0;i--){const f=floaters[i];f.t+=dt;f.y-=44*dt;if(f.t>1.5)floaters.splice(i,1);}
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt;if(p.t>0.8)parts.splice(i,1);}
}
// ---------- draw ----------
function draw(){
  g.save();
  if(S.shake>0)g.translate((rnd()-0.5)*S.shake*8,(rnd()-0.5)*S.shake*8);
  // arcade backdrop
  const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2b1055');bg.addColorStop(1,'#160a2e');
  g.fillStyle=bg;g.fillRect(-10,-10,W+20,H+20);
  for(let i=0;i<46;i++){g.fillStyle='rgba(255,224,102,'+(0.25+((i*37)%10)/18)+')';g.beginPath();g.arc((i*173)%W,(i*97)%110+8,2.4,0,7);g.fill();}
  drawHeader(); drawTank(); drawPanel();
  for(const f of floaters)txtO(g,f.s,f.x,f.y,f.size,f.col);
  for(const p of parts){g.fillStyle=p.col;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill();}
  if(S.over)drawEnd();
  g.restore();
}
function drawHeader(){
  txtO(g,'CLAWLAKE',148,38,40,'#ffe066','center');
  txt(g,'THE LAKE IS A CLAW MACHINE',150,68,15,'#e599f7','center');
  const species=Object.keys(S.log).length;
  const items=[
    ['TIME',S.mode==='free'?'∞':Math.ceil(S.timeLeft)+'s','#ff8787'],
    ['DROPS',S.drops,'#ffd43b'],['SPECIES',species+'/24','#8ce99a'],
    ['COINS',S.coins,'#ffe066'],['GRIP',S.gripKg+'kg','#74c0fc'],
    ['COMBO','x'+Math.max(1,S.combo),'#ffa8a8'],['BEST',S.best,'#d0bfff']];
  let x=292;
  for(const [k,v,c] of items){
    pill(g,x,14,128,58,'rgba(20,10,50,.88)',c);
    txt(g,k,x+64,30,14,c,'center'); txt(g,String(v),x+64,56,27,'#ffffff','center');
    x+=138;
  }
}
function drawTank(){
  const {x,y,w,h}=TANK;
  // cabinet frame
  rr(g,x-14,y-14,w+28,h+44,26);g.fillStyle='#c2255c';g.fill();g.lineWidth=5;g.strokeStyle='#ffe066';g.stroke();
  rr(g,x,y,w,h,18);
  const water=g.createLinearGradient(0,y,0,y+h);
  water.addColorStop(0,'#15aabf');water.addColorStop(0.55,'#1971c2');water.addColorStop(1,'#123a7a');
  g.fillStyle=water;g.fill();
  g.save();rr(g,x,y,w,h,18);g.clip();
  // light rays + floor
  g.fillStyle='rgba(255,255,255,.10)';
  for(let i=0;i<5;i++){g.beginPath();g.moveTo(x+120+i*170,y);g.lineTo(x+210+i*170,y);g.lineTo(x+120+i*170,y+h);g.lineTo(x+30+i*170,y+h);g.fill();}
  g.fillStyle='#f2c14e';g.fillRect(x,y+h-44,w,44);
  g.fillStyle='#d99a26';for(let i=0;i<26;i++){g.beginPath();g.ellipse(x+30+i*34,y+h-20+((i*29)%16),17,8,0,0,7);g.fill();}
  // seaweed + coral, chunky
  for(let i=0;i<9;i++){
    const sx=x+70+i*96;g.strokeStyle=i%2?'#2f9e44':'#37b24d';g.lineWidth=11;g.lineCap='round';
    g.beginPath();g.moveTo(sx,y+h-40);g.quadraticCurveTo(sx+Math.sin(S.t*1.6+i)*18,y+h-110,sx+Math.sin(S.t*1.6+i+1)*26,y+h-168-(i%3)*26);g.stroke();
  }
  g.fillStyle='#ff8787';for(const cx of[x+150,x+700,x+480]){g.beginPath();g.arc(cx,y+h-52,26,Math.PI,0);g.fill();g.beginPath();g.arc(cx+34,y+h-46,18,Math.PI,0);g.fill();}
  // bubbles
  for(let i=0;i<26;i++)bubble(g,x+((i*137)%w),y+h-((S.t*34+i*61)%(h-90)),3+(i%4)*1.6,0.5);
  // prize chute
  rr(g,CHUTE_X-58,y+118,116,h-162,16);g.fillStyle='rgba(10,20,60,.55)';g.fill();g.lineWidth=4;g.strokeStyle='#ffe066';g.stroke();
  txtO(g,'PRIZE',CHUTE_X,y+146,24,'#ffe066');txtO(g,'CHUTE ▼',CHUTE_X,y+176,20,'#ffffff');
  txt(g,'caught '+S.caught,CHUTE_X,y+h-70,17,'#ffffff','center');
  // aim guide
  if(S.phase==='aim'&&!S.over){
    g.strokeStyle='rgba(255,224,102,.85)';g.lineWidth=4;g.setLineDash([12,12]);
    g.beginPath();g.moveTo(S.clawX,RAIL_Y+70);g.lineTo(S.clawX,y+h-56);g.stroke();g.setLineDash([]);
    g.strokeStyle='#ffe066';g.lineWidth=5;g.beginPath();g.ellipse(S.clawX,y+h-72,S.clawR,20,0,0,7);g.stroke();
  }
  // fish, biggest last so jackpots sit on top
  const sorted=[...S.fish].sort((a,b)=>a.size-b.size);
  for(const f of sorted){
    const sp=SPECIES[f.sp], dir=f.held?1:(f.vx+S.current*9>=0?1:-1);
    drawFish(g,f,f.x,f.y,f.size,dir,S.t);
    if(sp[1]>=3&&!f.held){
      pill(g,f.x-52,f.y-f.size*0.52-16,104,26,'rgba(15,8,45,.85)',TIER_COLS[sp[1]]);
      txt(g,sp[3]+'c · '+sp[2]+'kg',f.x,f.y-f.size*0.52-2,15,TIER_COLS[sp[1]],'center');
    }
  }
  // rail + cable + claw
  g.fillStyle='#343a40';g.fillRect(x+18,RAIL_Y-44,w-36,16);
  g.fillStyle='#ffe066';for(let i=0;i<12;i++){g.beginPath();g.arc(x+52+i*70,RAIL_Y-36,5,0,7);g.fill();}
  rr(g,S.clawX-52,RAIL_Y-62,104,42,12);g.fillStyle='#e67700';g.fill();g.lineWidth=4;g.strokeStyle='#7a3b00';g.stroke();
  txt(g,'CLAW',S.clawX,RAIL_Y-40,21,'#ffffff','center');
  g.strokeStyle='#e9ecef';g.lineWidth=6;g.beginPath();g.moveTo(S.clawX,RAIL_Y-20);g.lineTo(S.clawX,S.clawY-24);g.stroke();
  drawClaw(g,S.clawX,S.clawY,S.clawOpen,Math.sin(S.t*2.2)*0.05);
  // glass shine
  g.fillStyle='rgba(255,255,255,.08)';g.beginPath();g.moveTo(x+90,y);g.lineTo(x+300,y);g.lineTo(x+120,y+h);g.lineTo(x,y+h);g.lineTo(x,y+140);g.fill();
  g.restore();
  // banner: the twist, one sentence, huge
  pill(g,x+118,y+h+2,w-236,0,'rgba(0,0,0,0)');
  txtO(g,'1 GIANT CLAW · 24 FISH · GRIP BEATS LUCK',x+w/2,y+h+17,25,'#ffffff');
  if(S.msgT>0){pill(g,x+52,y+8,472,40,'rgba(15,8,45,.88)','#ffe066');txtO(g,S.msg,x+288,y+29,21,'#ffe066');}
}
function drawPanel(){
  const x=922,w=322;
  rr(g,x,118,w,520,20);g.fillStyle='rgba(24,12,58,.94)';g.fill();g.lineWidth=4;g.strokeStyle='#9775fa';g.stroke();
  // current: the living system
  txt(g,'🌊 CURRENT '+(S.current>0?'▶▶':'◀◀')+' '+Math.abs(S.current),x+w/2,146,24,S.current>0?'#74c0fc':'#ffa8a8','center');
  txt(g,'shifts in '+Math.ceil(S.currentT)+'s · fish ride it',x+w/2,172,15,'#d0bfff','center');
  // species log grid 24
  txt(g,'FISH LOG '+Object.keys(S.log).length+'/24',x+18,204,21,'#8ce99a');
  for(let i=0;i<24;i++){
    const gx=x+18+(i%6)*49, gy=222+Math.floor(i/6)*49, got=S.log[i];
    rr(g,gx,gy,43,43,9);g.fillStyle=got?'rgba(81,207,102,.28)':'rgba(255,255,255,.07)';g.fill();
    g.lineWidth=2;g.strokeStyle=got?TIER_COLS[SPECIES[i][1]]:'rgba(255,255,255,.18)';g.stroke();
    if(got)drawFish(g,{sp:i,ph:i},gx+21,gy+21,22,1,S.t);
    else txt(g,'?',gx+21,gy+22,20,'rgba(255,255,255,.35)','center');
    if(got&&S.log[i]>1)txt(g,'x'+S.log[i],gx+36,gy+36,13,'#ffe066','center');
  }
  // upgrades
  txt(g,'UPGRADES (keys 1-3)',x+18,440,20,'#ffd43b');
  UPGRADES.forEach((u,i)=>{
    const uy=454+i*54, lvl=S.upgrades[u.id], cost=u.cost*(lvl+1), afford=S.coins>=cost;
    rr(g,x+16,uy,w-32,46,12);g.fillStyle=afford?'rgba(255,212,59,.20)':'rgba(255,255,255,.06)';g.fill();
    g.lineWidth=3;g.strokeStyle=afford?'#ffd43b':'rgba(255,255,255,.22)';g.stroke();
    txt(g,(i+1)+' '+u.name+(lvl?' Lv'+lvl:''),x+30,uy+17,19,afford?'#ffe066':'#ced4da');
    txt(g,u.desc+' · '+cost+'c',x+30,uy+37,14,'#d0bfff');
  });
  txt(g,'←→/mouse aim · SPACE drop · R restart',x+w/2,624,14,'#e5dbff','center');
  // mode chips
  const modes=[['tank','90s TANK'],['daily','DAILY'],['free','FREE']];
  modes.forEach(([id,label],i)=>{
    const mx=x+16+i*102;
    pill(g,mx,84,94,28,S.mode===id?'#e67700':'rgba(255,255,255,.12)',S.mode===id?'#ffe066':null);
    txt(g,label,mx+47,99,14,'#ffffff','center');
  });
}
function drawEnd(){
  g.fillStyle='rgba(12,5,34,.78)';g.fillRect(0,0,W,H);
  rr(g,390,150,500,400,26);g.fillStyle='#fff8e6';g.fill();g.lineWidth=6;g.strokeStyle='#e67700';g.stroke();
  txt(g,'TANK CLOSED!',640,205,42,'#c2255c','center');
  txtO(g,S.rank,640,300,110,'#fab005');
  const species=Object.keys(S.log).length;
  txt(g,S.coins+' coins · '+species+'/24 species',640,382,27,'#343a40','center');
  txt(g,S.caught+' caught · '+S.escaped+' slipped · combo x'+Math.max(1,S.bestCombo),640,424,21,'#666','center');
  txt(g,'best '+S.best+' coins',640,462,20,'#9775fa','center');
  pill(g,500,492,280,46,'#c2255c','#ffe066');txt(g,'▶ PLAY AGAIN (R)',640,516,22,'#ffffff','center');
}
// ---------- input ----------
let paused=false;
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase(); keys[k]=true;
  if(k===' '||k==='arrowdown'){e.preventDefault();dropClaw();}
  if(k==='1'||k==='2'||k==='3')buy(+k-1);
  if(k==='r')newGame(S?S.mode:'tank');
  if(k==='m')muted=!muted;
  if(k==='p')paused=!paused;
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false;});
function canvasPos(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
cv.addEventListener('mousemove',e=>{mouseX=canvasPos(e).x;});
cv.addEventListener('click',e=>{
  const p=canvasPos(e);
  if(S.over){newGame(S.mode);return;}
  if(p.y>440&&p.x>922){buy(Math.floor((p.y-456)/56));return;}
  if(p.y>80&&p.y<118&&p.x>922){newGame(['tank','daily','free'][Math.min(2,Math.floor((p.x-938)/102))]);return;}
  mouseX=p.x; dropClaw();
});
// ---------- screenshot staging: real states, dressed for the cover ----------
function stage(shot){
  newGame('tank'); seed=777;
  S.fish=[]; S.t=4.2; S.timeLeft=63; S.drops=8; S.coins=1240; S.combo=3; S.bestCombo=3; S.caught=11; S.best=1980;
  S.current=4; S.currentT=9; S.gripKg=16; S.upgrades.grip=1;
  const cast=[[23,640,500,148],[20,330,360,104],[16,820,380,100],[10,270,500,88],[7,830,270,84],
    [4,430,300,80],[2,300,600,68],[13,850,570,92],[0,480,420,60],[18,270,300,96],[5,760,600,76],[21,395,600,100]];
  for(const [sp,x,y,size] of cast)S.fish.push({sp,x,y,vx:sp%2?22:-22,size,ph:sp,held:false,wob:sp});
  for(const i of[0,1,2,4,5,7,9,10,13,16,20])S.log[i]=1+(i%3);
  if(shot==='hero'){
    S.clawX=640; S.clawY=RAIL_Y; S.phase='aim'; S.msg='JACKPOT LEVIATHAN IN RANGE — 20kg!'; S.msgT=99;
  }else if(shot==='grab'){
    S.phase='up'; S.clawX=640; S.clawY=300; S.clawOpen=0.1;
    const held=S.fish.filter(f=>[23,20].includes(f.sp));
    S.held=held; held.forEach((f,i)=>{f.held=true;f.x=640+(i-0.5)*170;f.y=400;});
    S.msg='GRABBED 2 FISH — 33kg vs 16kg GRIP!'; S.msgT=99;
    splash(640,430,20);
  }else if(shot==='log'){
    for(let i=0;i<19;i++)S.log[i]=1+(i%4);
    S.clawX=720; S.msg='20/24 SPECIES LOGGED'; S.msgT=99;
  }else if(shot==='shop'){
    S.coins=860; S.upgrades={grip:1,wide:1,magnet:0}; S.clawR=100;
    S.clawX=700; S.msg='SPEND COINS: GRIP · WIDE · MAGNET'; S.msgT=99;
  }
  draw();
}
// ---------- fuzz: simulate whole tanks with a greedy claw ----------
function sim(n){
  let coins=0,caught=0,slipped=0,wins=0;
  for(let run=0;run<n;run++){
    newGame('tank'); seed=1000+run*37; S.fish=[]; for(let i=0;i<17;i++)spawnFish();
    for(let d=0;d<12;d++){
      const target=[...S.fish].sort((a,b)=>SPECIES[b.sp][3]-SPECIES[a.sp][3])[0];
      S.clawX=target.x; S.clawY=target.y-64; closeClaw();
      const kg=S.held.reduce((a,f)=>a+SPECIES[f.sp][2],0);
      S.held=S.held.filter(f=>{const s=Math.max(0,kg-S.gripKg)*0.06+SPECIES[f.sp][2]*0.006;
        if(rnd()<s){f.held=false;slipped++;return false;} return true;});
      S.phase='open'; bankFish(); S.phase='aim';
      if(S.coins>=350&&d===11)wins++;
    }
    coins+=S.coins; caught+=S.caught;
  }
  return {runs:n,avgCoins:Math.round(coins/n),avgCaught:+(caught/n).toFixed(1),slipped,rankCplus:wins};
}
// ---------- boot ----------
if(qs.get('sim')){
  const r=sim(parseInt(qs.get('sim'),10)||100);
  newGame('tank'); draw();
  document.title='SIM '+JSON.stringify(r);
  txtO(g,'SIM '+JSON.stringify(r),640,360,26,'#ffe066');
}else if(SHOT){ stage(SHOT); }
else{
  newGame('tank');
  const loop=ts=>{
    const dt=Math.min(0.05,(ts-lastTs)/1000||0.016); lastTs=ts;
    if(!paused)update(dt);
    draw();
    if(paused)txtO(g,'⏸ PAUSED',640,360,54,'#ffffff');
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
