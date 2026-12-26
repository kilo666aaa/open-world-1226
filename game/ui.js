'use strict';
const uiCache={};
function html(id,value){
  if(uiCache[id]===value)return;
  document.getElementById(id).innerHTML=value;uiCache[id]=value;
}
function toggleChart(){
  G.chart=!G.chart;
  document.getElementById('chart').hidden=!G.chart;
}
function updateUI(){
  const count=G.delivered.filter(Boolean).length;
  html('tide',(lowTide()?'☀ <b>退潮 · 潮间带可探索</b>':'≈ <b>涨潮 · 注意遗迹淹没</b>')+'<br>'+tideRemaining()+' 秒后'+(lowTide()?'涨潮':'退潮')+' <span style="color:#a9c8b9"> / 帆力 '+Math.round(G.energy)+'%</span>');
  html('journal','<small>ISLAND POST / 航行日志</small><h3>'+(G.repaired?'群岛重新亮起':'让灯湾再次亮起')+'</h3>'+
    letters.map((name,i)=>'<p class="'+(G.delivered[i]?'done':'')+'">'+(G.delivered[i]?'✓':'○')+' '+name+'</p>').join('')+
    '<p class="stock">修塔物资 '+Object.values(G.parts).filter(Boolean).length+'/3<br>'+
    (G.parts.wood?'✓':'○')+' 木料 · 渔村送信<br>'+
    (G.parts.brass?'✓':'○')+' 齿轮 · 眠鲸号沉船<br>'+
    (G.parts.prism?'✓':'○')+' 棱镜 · 潮下回廊</p>'+
    '<p>探索 '+G.visited.length+'/5 岛 · 贝壳 '+G.shells.length+'/5<br>漂流邮包 '+(G.rescued?'已救回':'等待救援')+'</p>'+
    '<p style="color:#ffdfa2">'+(G.repaired?'灯塔已修复 · 自由探索':count===3&&Object.values(G.parts).every(Boolean)?'返回灯湾灯塔，按 E 修复':'靠近居民按 E 送信<br>点击小海图，自动航行')+'</p>');
  const place=onLand(G.x,G.y);
  html('place','<b>'+(place?place.name:'流金海')+'</b><small>'+(place?place.sub:'风帆之下，每一道浪都是归途')+'</small>');
  html('toast',!G.salvage&&!G.ending&&G.time<G.toastUntil?G.toast:'');
  let prompt='';
  if(G.salvage){
    const work=G.salvage;
    prompt='<div style="background:#173c48f5;border:1px solid #e4c28b;border-radius:13px;padding:14px 24px"><b>'+work.site.name+' · 打捞 '+work.step+'/3</b><p style="font-size:13px;margin:9px 0">按顺序点击：'+work.site.order.join(' → ')+'</p>'+
      [1,2,3].map(v=>'<button data-rune="'+v+'" style="margin:0 5px;padding:10px 18px">'+v+'</button>').join('')+'<small>退潮剩余 '+tideRemaining()+' 秒 · Esc 放下缆绳</small></div>';
  }else if(G.near&&!G.chart&&!G.ending){
    const n=G.near;let verb='交谈';
    if(n.letter!==undefined&&!G.delivered[n.letter])verb='送信';
    if(n.type==='salvage')verb=lowTide()?'开始打捞':'系缆等待退潮';
    if(n.type==='rescue')verb='救回邮包';
    if(n.type==='shell')verb='拾取贝壳';
    if(n.type==='lighthouse')verb=G.repaired?'查看灯塔':'修复灯塔';
    prompt='<button data-interact="true">E · '+verb+' / '+n.name+'</button><small>也可以点击按钮</small>';
  }else if(G.target){prompt='<small style="background:#173c48d9;padding:9px 15px;border-radius:20px">正在前往航点 · '+Math.round(distance(G,G.target))+' m · 方向键可接管</small>';}
  html('prompt',prompt);
  html('mapnotes','金色圆点：待办任务。绿色圆点：已完成。红点：你的位置。<br>沉船与回廊仅在退潮时可打捞；涨潮靠近后按 E，可系缆等待。送达三封信并集齐三种物资，返回灯湾修塔。');
  document.getElementById('ending').hidden=!G.ending;
  if(G.ending)html('ending','<small>THE LIGHT COMES HOME</small><h2>每一封信，都有了归途。</h2><p>三封信送达，旧灯塔重新亮起。<br>灯光越过潮水，把散落的岛屿连成了家。</p><p>发现 '+G.visited.length+'/5 座岛 · 珍珠贝壳 '+G.shells.length+'/5<br>'+(G.rescued?'漂流的回信也平安回家。':'还有一袋漂流的回信，等你找回。')+'</p><button data-continue="true">继续探索</button><button data-restart="true">重新出航 R</button>');
}
document.getElementById('prompt').addEventListener('click',e=>{
  const button=e.target.closest('button');if(!button)return;
  if(button.dataset.rune)salvageClick(Number(button.dataset.rune));
  else interact();
});
document.getElementById('ending').addEventListener('click',e=>{
  if(e.target.dataset.continue){G.ending=false;}
  if(e.target.dataset.restart)resetGame();
});
document.getElementById('chartbtn').onclick=toggleChart;
document.getElementById('closechart').onclick=toggleChart;
document.getElementById('restart').onclick=resetGame;
for(const id of ['minimap','bigmap']){
  const c=document.getElementById(id);
  c.addEventListener('click',e=>{
    const r=c.getBoundingClientRect(),m=c.mapMetrics;if(!m)return;
    const point={
      x:((e.clientX-r.left)*c.width/r.width-m.ox)/m.scale,
      y:((e.clientY-r.top)*c.height/r.height-m.oy)/m.scale
    };
    const destinations=[...people.filter(p=>p.letter!==undefined),...sites];
    let destination=null;
    let closest=(id==='bigmap'?15:7)/m.scale;
    for(const candidate of destinations){
      const gap=distance(point,candidate);
      if(gap<closest){closest=gap;destination=candidate;}
    }
    const target=destination||point;
    const arrivalOffset=destination&&destination.letter!==undefined?38:0;
    waypoint(target.x,target.y+arrivalOffset);
    if(G.chart)toggleChart();
    G.salvage=null;
    tell(destination?'正在前往'+destination.name+'。抵达后按 E 交互。':'航点已设定。小船会自动靠岸；WASD 随时接管。');
  });
}
function fit(){document.getElementById('game').style.transform='scale('+Math.min(innerWidth/1152,innerHeight/720)+')';}
window.addEventListener('resize',fit);fit();
requestAnimationFrame(frame);
