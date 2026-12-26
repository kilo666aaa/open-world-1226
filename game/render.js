'use strict';
function siteArt(s){
  const x=s.x,y=s.y;
  if(s.type==='lighthouse')return;
  if(s.type==='rescue'){
    if(G.rescued)return;
    oval(x,y+8,34,13,'#b6d8bf30');
    ctx.save();ctx.translate(x,y+Math.sin(G.time*2)*3);ctx.rotate(.16);
    ctx.fillStyle='#b48758';ctx.fillRect(-20,-14,40,28);
    line([[-20,-5],[20,-5]],'#f0d19a',4);line([[0,-14],[0,14]],'#f0d19a',4);
    ctx.fillStyle='#f7e8bb';ctx.fillRect(-9,-11,18,12);line([[-9,-11],[0,-4],[9,-11]],'#bd805b',1);ctx.restore();
  }else{
    oval(x,y+6,112,61,lowTide()?'#c2c6a0':'#5c9f9a');
    oval(x,y+4,100,51,lowTide()?'#d8c99b':'#73ada1');
    ctx.save();ctx.globalAlpha=lowTide()?1:.4;
    if(s.id==='wreck'){
      ctx.save();ctx.translate(x,y);ctx.rotate(-.25);
      poly([[-84,-29],[45,-32],[82,0],[50,29],[-77,22]],'#715d4d');
      poly([[-71,-22],[42,-23],[64,0],[43,20],[-67,15]],'#a48e66');
      for(let n=0;n<7;n++)line([[-60+n*18,-22],[-60+n*18,18]],'#5e6255',5);
      line([[-15,10],[-15,-75]],'#695a49',7);line([[-15,-65],[25,-45]],'#c5b88e',3);
      poly([[-12,-63],[-12,-27],[19,-41]],'#dfd1a5');ctx.restore();
    }else{
      oval(x,y,66,28,'#83968a');
      for(const dx of [-65,65]){poly([[x+dx-12,y+6],[x+dx+12,y+6],[x+dx+10,y-80],[x+dx-10,y-80]],'#c6c6a7');ctx.fillStyle='#dcd5b2';ctx.fillRect(x+dx-17,y-85,34,12);}
      poly([[x-82,y-85],[x+82,y-85],[x+68,y-105],[x-68,y-105]],'#c9c9aa');
      oval(x,y-16,17,23,G.parts.prism?'#94aba0':'#f2dca4');
    }
    ctx.restore();
    if(!lowTide()){for(let n=0;n<4;n++)line([[x-100,y-15+n*16],[x-35,y-18+n*16],[x+38,y-12+n*16],[x+96,y-15+n*16]],'#bbe0c766',2);}
  }
  const completed=s.type==='salvage'&&G.parts[s.part];
  marker(x,y+50,completed?'✓':s.type==='rescue'?'✉':lowTide()?'◇':'≈',completed?'#9dcab0':'#f7d48f');
  label(s.name,x,y+83,13);
}
function marker(x,y,text,color){
  const b=Math.sin(G.time*2.8+x)*3;
  oval(x,y+b,15,15,'#204e58');
  ctx.strokeStyle=color;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y+b,14,0,Math.PI*2);ctx.stroke();
  label(text,x,y+5+b,16,color);
}
function drawSea(){
  const grad=ctx.createLinearGradient(0,0,1152,720);grad.addColorStop(0,'#4b9698');grad.addColorStop(.55,'#357d89');grad.addColorStop(1,'#215d76');ctx.fillStyle=grad;ctx.fillRect(0,0,1152,720);
  ctx.save();ctx.translate(650,389);ctx.scale(W.zoom,W.zoom);ctx.translate(-G.camX,-G.camY);
  const sx=Math.floor((G.camX-850)/85),sy=Math.floor((G.camY-550)/70);
  for(let i=sx;i<sx+22;i++)for(let j=sy;j<sy+17;j++){
    const h=hash(i*53+j*17),x=i*85+h*50,y=j*70+hash(i+j*33)*30;
    const length=9+h*22,drift=Math.sin(G.time*.55+h*6)*7;
    line([[x+drift,y],[x+length*.5+drift,y+2],[x+length+drift,y-1]],h>.6?'#a8d2bb36':'#81b9b826',1.5);
  }
  for(let n=0;n<14;n++){const x=hash(n+74)*2800,y=hash(n+216)*2100;oval(x,y,35,17,'#1d667329');}
  for(const i of islands)islandArt(i);
  for(const s of sites)siteArt(s);
  lighthouse();
  shells.forEach((s,n)=>{if(G.shells.includes(n))return;oval(s.x,s.y,7,5,'#fff0c2');for(let j=0;j<3;j++)line([[s.x-5+j*4,s.y-3],[s.x,s.y+4]],'#c4a87e',1);if(distance(G,s)<160)marker(s.x,s.y-25,'✧','#fff0bb');});
  for(const p of people){person(p.x,p.y,p.coat);marker(p.x,p.y-70,p.letter===undefined?'…':G.delivered[p.letter]?'✓':'✉',p.letter!==undefined&&G.delivered[p.letter]?'#a5d8ad':'#ffdb91');label(p.name,p.x,p.y+22,12);}
  G.wake.forEach(p=>{ctx.globalAlpha=p.life*.28;oval(p.x,p.y,12+(1.4-p.life)*17,5+(1.4-p.life)*8,'#d2ecd0');});ctx.globalAlpha=1;
  if(G.target){
    ctx.setLineDash([6,10]);line([[G.x,G.y],[G.target.x,G.target.y]],'#ffe4a475',2);ctx.setLineDash([]);
    ctx.strokeStyle='#ffe3a2';ctx.lineWidth=2;ctx.beginPath();ctx.arc(G.target.x,G.target.y,18+Math.sin(G.time*3)*3,0,Math.PI*2);ctx.stroke();
    line([[G.target.x-6,G.target.y],[G.target.x+6,G.target.y]],'#ffedbf',2);
  }
  if(G.land)person(G.x,G.y,'#e8b960',true);else boat();
  G.particles.forEach(p=>{ctx.globalAlpha=Math.min(1,p.life);oval(p.x,p.y,3,3,p.color);});ctx.globalAlpha=1;
  if(G.repaired){for(let n=0;n<20;n++){const a=G.time*.2+n;const x=650+Math.cos(a)*260,y=1200+Math.sin(a*.7)*200;oval(x,y,2,2,'#ffecae');}}
  for(let n=0;n<7;n++){const x=G.camX-600+((n*193+G.time*19)%1400),y=G.camY-300+Math.sin(n*14+G.time*.1)*180;const wing=Math.sin(G.time*4+n)*4;line([[x-9,y+wing],[x,y],[x+9,y+wing]],'#e5e6c9b0',2);}
  ctx.restore();
  const vignette=ctx.createRadialGradient(650,350,220,600,360,760);vignette.addColorStop(0,'#102d3b00');vignette.addColorStop(1,'#102d3b48');ctx.fillStyle=vignette;ctx.fillRect(0,0,1152,720);
}
function drawMap(c,big=false){
  const m=c.getContext('2d'),w=c.width,h=c.height,pad=big?35:12;
  const scale=Math.min((w-pad*2)/W.width,(h-pad*2)/W.height);
  const ox=(w-W.width*scale)/2,oy=(h-W.height*scale)/2;
  c.mapMetrics={scale,ox,oy};
  const px=x=>ox+x*scale,py=y=>oy+y*scale;
  m.fillStyle=big?'#d5dfc4':'#234f5c';m.fillRect(0,0,w,h);
  m.strokeStyle=big?'#7b9c8e30':'#99bfa821';m.lineWidth=1;
  for(let x=0;x<w;x+=big?40:25){m.beginPath();m.moveTo(x,0);m.lineTo(x,h);m.stroke();}
  for(let y=0;y<h;y+=big?40:25){m.beginPath();m.moveTo(0,y);m.lineTo(w,y);m.stroke();}
  m.setLineDash([4,4]);m.strokeStyle=big?'#a18d62':'#c8ba8466';m.beginPath();[[650,1210],[1480,1510],[2220,850],[1170,510],[650,1210]].forEach((p,i)=>i?m.lineTo(px(p[0]),py(p[1])):m.moveTo(px(p[0]),py(p[1])));m.stroke();m.setLineDash([]);
  for(const i of islands){m.fillStyle=big?'#a9bb8c':'#9cb68b';m.beginPath();m.ellipse(px(i.x),py(i.y),i.rx*scale,i.ry*scale,0,0,6.29);m.fill();m.strokeStyle=big?'#f3e5b5':'#dfd4a0';m.lineWidth=big?4:1.5;m.stroke();
    if(big){m.fillStyle='#2c535a';m.textAlign='center';m.font='bold 14px Segoe UI,Microsoft YaHei';m.fillText(i.name,px(i.x),py(i.y+i.ry)+20);}
  }
  const dots=[...people.filter(p=>p.letter!==undefined),...sites];
  for(const p of dots){const done=p.letter!==undefined?G.delivered[p.letter]:p.part?G.parts[p.part]:p.type==='rescue'?G.rescued:G.repaired;
    m.fillStyle=done?'#63966f':big?'#b97846':'#ffcf77';m.beginPath();m.arc(px(p.x),py(p.y),big?5:3,0,6.29);m.fill();
    if(big&&p.type){m.font='12px Segoe UI,Microsoft YaHei';m.fillStyle='#3e6464';m.fillText((done?'✓ ':'')+p.name,px(p.x),py(p.y)-15);}
  }
  if(G.target){m.strokeStyle=big?'#b97445':'#ffe1a1';m.setLineDash([3,4]);m.beginPath();m.moveTo(px(G.x),py(G.y));m.lineTo(px(G.target.x),py(G.target.y));m.stroke();m.setLineDash([]);m.strokeRect(px(G.target.x)-4,py(G.target.y)-4,8,8);}
  m.fillStyle=big?'#a94f3b':'#fff3c7';m.strokeStyle=big?'#f7e5b3':'#254e58';m.lineWidth=2;
  m.beginPath();m.arc(px(G.x),py(G.y),big?7:4.5,0,6.29);m.fill();m.stroke();
  if(big){m.font='12px Segoe UI';m.textAlign='left';m.fillStyle='#456d6b';m.fillText('N ↑',22,25);m.fillText('0 ───── 500 m',22,h-20);m.textAlign='right';m.fillText('点击任意位置，设置航点',w-20,h-20);}
}
let previous=0;
function frame(now){
  const dt=Math.min(.04,(now-previous)/1000||.016);previous=now;
  update(dt);drawSea();drawMap(document.getElementById('minimap'));
  if(G.chart)drawMap(document.getElementById('bigmap'),true);
  updateUI();requestAnimationFrame(frame);
}
