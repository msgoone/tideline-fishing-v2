// Chunky arcade drawing helpers. Big shapes, thick outlines, readable at thumbnail size.
'use strict';
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function pill(g,x,y,w,h,fill,stroke){rr(g,x,y,w,h,h/2);g.fillStyle=fill;g.fill();if(stroke){g.lineWidth=3;g.strokeStyle=stroke;g.stroke();}}
function txt(g,s,x,y,size,col,align,weight){g.font=(weight||900)+' '+size+'px "Arial Black",Arial,sans-serif';g.textAlign=align||'left';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y);}
function txtO(g,s,x,y,size,col,align){g.font='900 '+size+'px "Arial Black",Arial,sans-serif';g.textAlign=align||'center';g.textBaseline='middle';g.lineWidth=Math.max(4,size/6);g.strokeStyle='rgba(20,8,40,.85)';g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y);}
// One giant fish. dir = 1 faces right, -1 faces left. s = body length px.
function drawFish(g,f,x,y,s,dir,t){
  const sp=SPECIES[f.sp], wag=Math.sin(t*6+f.ph)*0.18;
  g.save();g.translate(x,y);g.scale(dir,1);
  // tail
  g.fillStyle=sp[4];g.strokeStyle='rgba(10,20,50,.55)';g.lineWidth=3;
  g.beginPath();g.moveTo(-s*0.42,0);g.lineTo(-s*0.72,-s*0.30+wag*s*0.2);g.lineTo(-s*0.66,0);g.lineTo(-s*0.72,s*0.30+wag*s*0.2);g.closePath();g.fill();g.stroke();
  // body
  const grd=g.createLinearGradient(0,-s*0.32,0,s*0.32);grd.addColorStop(0,sp[4]);grd.addColorStop(1,sp[5]);
  g.fillStyle=grd;g.beginPath();g.ellipse(0,0,s*0.5,s*0.31,0,0,Math.PI*2);g.fill();g.stroke();
  // pattern
  g.save();g.beginPath();g.ellipse(0,0,s*0.5,s*0.31,0,0,Math.PI*2);g.clip();
  g.fillStyle='rgba(255,255,255,.45)';
  if(sp[6]==='bands'||sp[6]==='stripe'){for(let i=-2;i<3;i++){g.fillRect(i*s*0.18-4,-s*0.32,9,s*0.64);}}
  else if(sp[6]==='dots'){for(let i=0;i<7;i++){g.beginPath();g.arc(-s*0.3+i*s*0.1,((i*37)%3-1)*s*0.13,4.5,0,7);g.fill();}}
  else if(sp[6]==='patch'){g.beginPath();g.ellipse(-s*0.1,-s*0.08,s*0.2,s*0.15,0.4,0,7);g.fill();g.beginPath();g.ellipse(s*0.18,s*0.1,s*0.15,s*0.11,-0.3,0,7);g.fill();}
  else if(sp[6]==='scales'||sp[6]==='plates'){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.arc(-s*0.28+i*s*0.15,0,s*0.13,-1.1,1.1);g.stroke();}}
  g.restore();
  // fin
  g.fillStyle=sp[4];g.beginPath();g.moveTo(-s*0.05,-s*0.28);g.lineTo(s*0.14,-s*0.48);g.lineTo(s*0.24,-s*0.24);g.closePath();g.fill();g.stroke();
  if(sp[6]==='sword'){g.strokeStyle='#e7f5ff';g.lineWidth=5;g.beginPath();g.moveTo(s*0.46,-2);g.lineTo(s*0.95,-6);g.stroke();}
  if(sp[6]==='crown'){g.fillStyle='#ffe066';g.strokeStyle='#e67700';g.lineWidth=2;g.beginPath();g.moveTo(s*0.12,-s*0.3);g.lineTo(s*0.16,-s*0.52);g.lineTo(s*0.26,-s*0.36);g.lineTo(s*0.34,-s*0.54);g.lineTo(s*0.4,-s*0.3);g.closePath();g.fill();g.stroke();}
  if(sp[6]==='whisker'){g.strokeStyle='#e5dbff';g.lineWidth=3;g.beginPath();g.moveTo(s*0.42,4);g.quadraticCurveTo(s*0.62,10,s*0.72,2);g.moveTo(s*0.42,8);g.quadraticCurveTo(s*0.6,18,s*0.68,14);g.stroke();}
  // eye + mouth
  g.fillStyle='#fff';g.beginPath();g.arc(s*0.3,-s*0.08,s*0.09,0,7);g.fill();
  g.fillStyle='#14213d';g.beginPath();g.arc(s*0.33,-s*0.08,s*0.045,0,7);g.fill();
  g.strokeStyle='#14213d';g.lineWidth=3;g.beginPath();g.arc(s*0.44,s*0.08,s*0.07,0.4,2.2);g.stroke();
  g.restore();
}
// The giant claw: hub at (x,y), open 0..1, three prongs.
function drawClaw(g,x,y,open,tilt){
  g.save();g.translate(x,y);g.rotate(tilt||0);
  g.strokeStyle='#ced4da';g.lineWidth=13;g.lineCap='round';
  for(const a of[-0.85,0,0.85]){
    const spread=a*(0.35+open*0.85), len=86;
    const kx=Math.sin(spread)*len*0.55, ky=Math.cos(spread)*len*0.55;
    const tx=Math.sin(spread*1.25)*len, ty=Math.cos(spread*0.72)*len;
    g.beginPath();g.moveTo(0,6);g.quadraticCurveTo(kx,ky,tx,ty);g.stroke();
    g.strokeStyle='#868e96';g.lineWidth=5;g.beginPath();g.moveTo(tx,ty);g.lineTo(tx-Math.sin(spread)*16,ty+14);g.stroke();
    g.strokeStyle='#ced4da';g.lineWidth=13;
  }
  const grd=g.createRadialGradient(-8,-10,4,0,0,34);grd.addColorStop(0,'#ffe066');grd.addColorStop(1,'#e67700');
  g.fillStyle=grd;g.strokeStyle='#7a3b00';g.lineWidth=4;
  g.beginPath();g.arc(0,0,30,0,7);g.fill();g.stroke();
  g.fillStyle='#fff3bf';g.beginPath();g.arc(0,0,13,0,7);g.fill();
  g.fillStyle='#e67700';txt(g,'★',0,1,20,'#e67700','center');
  g.restore();
}
function bubble(g,x,y,r,a){g.strokeStyle='rgba(255,255,255,'+a+')';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.fillStyle='rgba(255,255,255,'+(a*0.7)+')';g.beginPath();g.arc(x-r*0.35,y-r*0.35,r*0.22,0,7);g.fill();}
