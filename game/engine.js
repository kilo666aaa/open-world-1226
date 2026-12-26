'use strict';
function nearest(){
  const candidates=[...people,...sites,...shells.map((s,n)=>({...s,id:'shell'+n,type:'shell',index:n,name:'珍珠贝壳'}))];
  let best=null,dist=90;
  for(const item of candidates){
    if(item.type==='shell'&&G.shells.includes(item.index))continue;
    if(item.type==='rescue'&&G.rescued)continue;
    if(item.type==='salvage'&&G.parts[item.part])continue;
    const d=distance(G,item);
    if(d<dist){best=item;dist=d;}
  }
  return best;
}
function interact(){
  if(G.chart||G.ending)return;
  const n=nearest();
  if(!n){tell('沿着海图航行。靠近居民或金色标记，再按 E。');return;}
  if(n.id==='post'){
    G.met=true;
    tell(G.repaired?'奶奶：灯亮了，回家的路也亮了。谢谢你，小邮差。':'奶奶：三封信交给你。渔村有木料，沉船有齿轮，潮下回廊藏着棱镜。');
  }else if(n.letter!==undefined){
    if(G.delivered[n.letter]){tell(['阿苇：这片海，总有人等你回来。','小穗：新帆已经装好，按住 Shift 乘风吧！','守星人：退潮时，回廊的三枚石印会露出海面。'][n.letter]);return;}
    G.delivered[n.letter]=true;
    if(n.letter===0)G.parts.wood=true;
    burst(n.x,n.y,'#ffe1a1');
    tell(['家书送达！阿苇赠送修塔木料，渔村重新升起炊烟。','种子信送达！获得轻风帆，航速提升，花园重新绽放。','旧星图送达！星台点亮，去西侧的潮下回廊寻找棱镜。'][n.letter]);
  }else if(n.type==='salvage'){
    if(!lowTide()){
      G.clock+=tideRemaining()+0.1;
      tell('你系好缆绳，耐心等到海水退去。现在可以安全打捞了。');
      return;
    }
    G.target=null;G.salvage={site:n,step:0};
    tell('按铭牌顺序点击石印：'+n.order.join(' → ')+'。涨潮前完成打捞！');
  }else if(n.type==='rescue'){
    G.rescued=true;burst(n.x,n.y,'#ffdfa0');tell('漂流邮包已救回！里面是群岛居民的回信。灯亮时一起寄出。');
  }else if(n.type==='shell'){
    G.shells.push(n.index);burst(n.x,n.y,'#fff3c7');tell('发现珍珠贝壳 '+G.shells.length+'/5 · 扬帆耐力恢复得更快了。');
  }else if(n.type==='lighthouse'){
    if(G.repaired){tell('灯塔已修复。你仍可以自由探索，或按 R 重新出航。');return;}
    if(G.delivered.every(Boolean)&&Object.values(G.parts).every(Boolean)){
      G.repaired=true;G.ending=true;G.target=null;burst(n.x,n.y-160,'#fff0ac');
      tell('灯湾的光，终于再次照向整个群岛。');
    }else{tell('修塔需要：送达三封信，以及木料、黄铜齿轮、潮光棱镜。海图上可查看位置。');}
  }
}
function salvageClick(value){
  const work=G.salvage;if(!work)return;
  if(value!==work.site.order[work.step]){work.step=0;tell('石印顺序不对，轻轻松开缆绳，再试一次。');return;}
  burst(work.site.x,work.site.y,'#f4dfa1');work.step++;
  if(work.step===3){G.parts[work.site.part]=true;tell('打捞成功！获得'+work.site.label+'。');G.salvage=null;}
}
function update(dt){
  G.time+=dt;G.clock+=dt;
  if(G.salvage&&(!lowTide()||distance(G,G.salvage.site)>115)){G.salvage=null;tell('潮水漫过遗迹。零件仍然安全，等下一次退潮再来。');}
  let dx=0,dy=0;
  if(!G.chart&&!G.ending&&!G.salvage){
    dx=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0);
    dy=(keys.s||keys.ArrowDown?1:0)-(keys.w||keys.ArrowUp?1:0);
    if(dx||dy)G.target=null;
    else if(G.target){
      const d=distance(G,G.target);
      if(d<12)G.target=null;
      else {dx=(G.target.x-G.x)/d;dy=(G.target.y-G.y)/d;}
    }
  }
  const magnitude=Math.hypot(dx,dy);
  if(magnitude>1){dx/=magnitude;dy/=magnitude;}
  G.land=!!onLand(G.x,G.y);
  const boost=!!keys.Shift&&!G.land&&G.energy>1&&magnitude>0;
  G.energy=Math.max(0,Math.min(100,G.energy+dt*(boost?-19:12+G.shells.length*2)));
  const speed=G.land?170:(G.delivered[1]?268:230)*(boost?1.5:1);
  const smoothing=1-Math.exp(-dt*(G.land?12:5));
  G.vx+=(dx*speed-G.vx)*smoothing;G.vy+=(dy*speed-G.vy)*smoothing;
  G.x=Math.max(45,Math.min(W.width-45,G.x+G.vx*dt));
  G.y=Math.max(45,Math.min(W.height-45,G.y+G.vy*dt));
  if(Math.hypot(G.vx,G.vy)>15)G.angle=Math.atan2(G.vy,G.vx);
  G.camX+=(G.x-G.camX)*(1-Math.exp(-dt*4));G.camY+=(G.y-G.camY)*(1-Math.exp(-dt*4));
  G.step+=dt;
  if(!G.land&&Math.hypot(G.vx,G.vy)>30&&G.step>.075){G.step=0;G.wake.push({x:G.x-Math.cos(G.angle)*28,y:G.y-Math.sin(G.angle)*28,life:1.4});}
  G.wake.forEach(p=>p.life-=dt);G.wake=G.wake.filter(p=>p.life>0);
  G.particles.forEach(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;});G.particles=G.particles.filter(p=>p.life>0);
  const place=onLand(G.x,G.y);
  if(place&&!G.visited.includes(place.id)){G.visited.push(place.id);tell('发现 '+place.name+' · '+G.visited.length+'/5 座岛屿');}
  G.near=nearest();
}
window.addEventListener('keydown',e=>{
  const k=e.key.length===1?e.key.toLowerCase():e.key;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(k))e.preventDefault();
  keys[k]=true;
  if(e.repeat)return;
  if(k==='e')interact();
  if(k==='m')toggleChart();
  if(k==='r')resetGame();
  if(k==='Escape'){G.salvage=null;if(G.chart)toggleChart();}
});
window.addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key]=false;});
window.addEventListener('blur',()=>Object.keys(keys).forEach(k=>keys[k]=false));
canvas.addEventListener('click',e=>{
  if(G.ending||G.chart)return;
  const r=canvas.getBoundingClientRect();
  const p=worldPoint((e.clientX-r.left)*1152/r.width,(e.clientY-r.top)*720/r.height);
  if(G.near&&distance(p,G.near)<40)interact();
  else {G.salvage=null;waypoint(p.x,p.y);}
});
