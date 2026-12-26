'use strict';
function oval(x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function line(points,color,width=2){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();}
function poly(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();}
function label(text,x,y,size=13,color='#fff1cc'){ctx.font='600 '+size+'px Segoe UI, Microsoft YaHei, sans-serif';ctx.textAlign='center';ctx.fillStyle=color;ctx.fillText(text,x,y);}
function tree(x,y,s=1){
  oval(x+9*s,y+3*s,24*s,10*s,'#244f5340');
  line([[x,y],[x-2*s,y-36*s]],'#72594b',6*s);
  oval(x-12*s,y-38*s,19*s,23*s,'#3b7265');
  oval(x+11*s,y-45*s,23*s,25*s,'#53876b');
  oval(x-3*s,y-57*s,21*s,22*s,'#75a077');
  oval(x-9*s,y-65*s,12*s,10*s,'#a1bc82');
}
function house(x,y,color='#b96f50',scale=1){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  oval(6,9,63,20,'#365e5540');
  poly([[-47,0],[38,0],[38,-65],[-47,-65]],'#ead8a7');
  poly([[38,0],[56,-13],[56,-69],[38,-65]],'#baa679');
  poly([[-60,-60],[-8,-104],[52,-62]],color);
  poly([[-8,-104],[13,-113],[67,-74],[52,-62]],'#7c5148');
  for(let n=0;n<5;n++)line([[-43+n*16,-67],[-10+n*10,-94]],'#e4a27a',2);
  ctx.fillStyle='#466568';ctx.fillRect(-12,-35,22,35);
  ctx.fillStyle='#83a39a';ctx.fillRect(-37,-44,17,18);ctx.fillRect(17,-44,15,18);
  line([[-29,-43],[-29,-27]],'#f8e5b1',2);line([[24,-43],[24,-27]],'#f8e5b1',2);
  ctx.fillStyle='#d3bd87';ctx.fillRect(-16,0,30,5);
  ctx.restore();
}
function islandShape(i,extra,dy,color){
  ctx.beginPath();
  for(let n=0;n<=90;n++){const a=n/90*Math.PI*2;const r=1+Math.sin(a*5+i.x)*.035+Math.cos(a*9)*.025;const x=i.x+Math.cos(a)*(i.rx+extra)*r;const y=i.y+dy+Math.sin(a)*(i.ry+extra)*r;n?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  ctx.closePath();ctx.fillStyle=color;ctx.fill();
}
function islandArt(i){
  islandShape(i,43,15,'#70bbb035');
  islandShape(i,27,17,'#265e66');
  islandShape(i,18,7,'#d3b982');
  islandShape(i,lowTide()?17:8,0,'#eed7a0');
  islandShape(i,-17,-8,i.color);
  islandShape(i,-39,-10,i.kind==='ruins'?'#8fa78b':'#97b882');
  line([[i.x-i.rx*.73,i.y+60],[i.x-60,i.y+20],[i.x+30,i.y+35],[i.x+i.rx*.5,i.y+65]],'#d6c58e',22);
  line([[i.x-25,i.y+22],[i.x,i.y-60]],'#cfbd86',17);
  for(let n=0;n<85;n++){const a=hash(n+i.x)*6.28;const r=Math.sqrt(hash(n+21+i.y))*.82;const x=i.x+Math.cos(a)*i.rx*r;const y=i.y+Math.sin(a)*i.ry*r;
    if(Math.abs(y-i.y)>48||Math.abs(x-i.x)>120){oval(x,y,2+hash(n)*3,1.5,'#c3cd8d');if(n%4===0){line([[x,y],[x-3,y-7]],'#608e68',1.5);oval(x-3,y-8,2,2,i.kind==='garden'?'#f4cba0':'#ebdfa2');}}
  }
  for(let n=0;n<12;n++){const a=n/12*6.28+.2;const x=i.x+Math.cos(a)*i.rx*.72;const y=i.y+Math.sin(a)*i.ry*.66;if(y<i.y-48||x<i.x-115)tree(x,y,.65+hash(n+i.x)*.4);}
  const dx=i.x-60,dy=i.y+i.ry-30;
  poly([[dx-20,dy-25],[dx+20,dy-25],[dx+20,dy+80],[dx-20,dy+80]],'#8d7656');
  for(let n=0;n<12;n++)line([[dx-20,dy-22+n*9],[dx+20,dy-22+n*9]],'#c8ad79',3);
  for(const yy of [dy-15,dy+65])for(const xx of [dx-23,dx+23]){line([[xx,yy+6],[xx,yy-12]],'#655d4d',6);oval(xx,yy-12,4,3,'#ead7aa');}
  if(i.kind==='harbor'){house(i.x-80,i.y-25);house(i.x-165,i.y+63,'#588f88',.65);label('POST',i.x-80,i.y-66,12,'#fff0c7');
    line([[i.x-40,i.y-5],[i.x-40,i.y-58]],'#866a4a',5);poly([[i.x-40,i.y-58],[i.x-5,i.y-48],[i.x-40,i.y-39]],'#eab776');}
  if(i.kind==='village'){house(i.x-45,i.y-40,'#608f92');house(i.x+90,i.y+20,'#b87958',.8);
    for(let n=0;n<5;n++)line([[i.x-140+n*15,i.y+30],[i.x-110+n*15,i.y+80]],'#d5d3a0',1);line([[i.x-140,i.y+30],[i.x-80,i.y+30],[i.x-50,i.y+80],[i.x-110,i.y+80],[i.x-140,i.y+30]],'#725e4b',3);}
  if(i.kind==='garden'){house(i.x+90,i.y+20,'#d29165',.8);
    poly([[i.x-70,i.y-30],[i.x-12,i.y-30],[i.x-24,i.y-148],[i.x-58,i.y-148]],'#eadbb5');poly([[i.x-67,i.y-145],[i.x-40,i.y-179],[i.x-14,i.y-145]],'#b87555');
    ctx.save();ctx.translate(i.x-40,i.y-118);ctx.rotate(G.time*.35);for(let n=0;n<4;n++){ctx.rotate(Math.PI/2);line([[0,0],[0,-70]],'#6d6853',4);poly([[2,-25],[20,-25],[20,-68],[2,-68]],'#fff0c4');}oval(0,0,8,8,'#b3855b');ctx.restore();
    for(let n=0;n<5;n++){line([[i.x-70+n*25,i.y+70],[i.x-55+n*25,i.y+110]],'#6d875c',8);for(let k=0;k<4;k++)oval(i.x-70+n*25+k*4,i.y+70+k*12,4,3,['#e8ba6a','#efc4a2','#e5dcac'][n%3]);}}
  if(i.kind==='ruins'){for(let n=0;n<5;n++){const x=i.x-90+n*43,y=i.y-40-Math.sin(n)*20;poly([[x-10,y],[x+11,y],[x+9,y-75],[x-8,y-75]],'#c4c7ad');ctx.fillStyle='#e1ddbf';ctx.fillRect(x-14,y-78,28,10);line([[x-3,y-5],[x-3,y-68]],'#a1af9e',3);}oval(i.x,i.y+30,65,24,'#637f77');oval(i.x,i.y+27,56,20,'#b4b79a');for(let n=0;n<8;n++){const a=n/8*6.28;line([[i.x+Math.cos(a)*18,i.y+27+Math.sin(a)*6],[i.x+Math.cos(a)*46,i.y+27+Math.sin(a)*16]],'#728e83',2);}}
  if(i.kind==='rest'){house(i.x+20,i.y,'#729a89',.65);oval(i.x-48,i.y+25,26,10,'#eee3b7');}
}
function lighthouse(){const s=sites[3],x=s.x,y=s.y;
  oval(x+12,y+8,60,23,'#355f544d');
  poly([[x-37,y],[x+35,y],[x+24,y-150],[x-23,y-150]],'#f4e4b9');
  poly([[x+13,y],[x+35,y],[x+24,y-150],[x+8,y-150]],'#c6c5a2');
  poly([[x-32,y-35],[x+31,y-35],[x+29,y-64],[x-29,y-64]],'#ca805d');
  poly([[x-26,y-112],[x+26,y-112],[x+24,y-133],[x-24,y-133]],'#ca805d');
  ctx.fillStyle='#315763';ctx.fillRect(x-10,y-29,20,29);
  ctx.fillStyle='#476f72';ctx.fillRect(x-28,y-185,56,36);ctx.fillStyle=G.repaired?'#ffe4a2':'#91b8ab';ctx.fillRect(x-19,y-181,38,26);
  for(const dx of [-22,0,22])line([[x+dx,y-184],[x+dx,y-150]],'#e6d6aa',4);
  poly([[x-38,y-185],[x,y-217],[x+38,y-185]],'#b96a50');line([[x-38,y-148],[x+38,y-148]],'#526e69',6);
  if(G.repaired){ctx.save();ctx.globalAlpha=.18;const a=G.time*.3;poly([[x,y-168],[x+Math.cos(a)*900,y-168+Math.sin(a)*500],[x+Math.cos(a+.32)*900,y-168+Math.sin(a+.32)*500]],'#fff3b8');ctx.restore();oval(x,y-168,11,10,'#fff2bb');}
}
function person(x,y,coat,player=false){
  const bob=player&&Math.hypot(G.vx,G.vy)>10?Math.sin(G.time*13)*2:Math.sin(G.time*2)*.7;
  oval(x+3,y+2,13,5,'#28535a55');
  line([[x-5,y-1],[x-5+(player?bob:0),y-11]],'#34525a',5);line([[x+5,y-1],[x+5-(player?bob:0),y-11]],'#34525a',5);
  oval(x,y-19+bob,11,14,coat);
  if(player){ctx.fillStyle='#b7794e';ctx.fillRect(x-14,y-25+bob,9,16);line([[x+5,y-28+bob],[x-10,y-11+bob]],'#f3d89b',3);poly([[x+7,y-25+bob],[x+27,y-17+bob],[x+12,y-14+bob]],'#d66c50');}
  oval(x,y-38+bob,9,10,'#e9ba88');
  oval(x-1,y-45+bob,12,6,player?'#f8d581':'#d9ce9b');oval(x-1,y-48+bob,8,6,player?'#eabc62':'#8e9c78');
  oval(x+4,y-38+bob,1.2,1.5,'#294b53');
}
function boat(){
  ctx.save();ctx.translate(G.x,G.y);ctx.rotate(G.angle);
  oval(3,9,35,16,'#153f5350');
  poly([[-31,-15],[17,-17],[40,0],[17,17],[-31,15],[-38,0]],'#714d3e');
  poly([[-29,-12],[15,-13],[33,0],[15,13],[-29,12]],'#e5bf82');
  line([[-16,-11],[-16,11]],'#947250',5);line([[12,-11],[12,11]],'#947250',5);
  ctx.fillStyle='#9c6f4c';ctx.fillRect(-29,-9,13,17);ctx.fillStyle='#efe2b3';ctx.fillRect(-27,-7,9,7);
  line([[3,0],[3,-42]],'#6b6551',3);poly([[5,-40],[5,-5],[30,-5]],'#fff0c8');
  poly([[1,-37],[1,-7],[-15,-7]],G.delivered[1]?'#e5a561':'#a1c3b4');
  ctx.restore();
  person(G.x-3,G.y-1,'#e6b65e',true);
}
