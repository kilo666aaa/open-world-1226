'use strict';
const W = { width:2800, height:2100, zoom:0.88 };
const islands = [
  {id:'home',name:'灯湾邮局',sub:'旧灯塔守着尚未寄出的希望',x:650,y:1210,rx:275,ry:215,color:'#719b72',kind:'harbor'},
  {id:'willow',name:'柳舟渔村',sub:'晾晒的渔网，等一封远方的信',x:1480,y:1510,rx:240,ry:180,color:'#79a67b',kind:'village'},
  {id:'garden',name:'风车花园',sub:'风把种子的故事带向海面',x:1170,y:510,rx:245,ry:185,color:'#91aa75',kind:'garden'},
  {id:'star',name:'星眠台',sub:'在古老星图里找回灯塔的光',x:2220,y:850,rx:235,ry:205,color:'#809b87',kind:'ruins'},
  {id:'rest',name:'贝壳小憩',sub:'没有急事，也是一种旅程',x:2280,y:1700,rx:155,ry:115,color:'#91b58b',kind:'rest'}
];
const people = [
  {id:'post',x:615,y:1203,name:'邮局奶奶',island:'home',coat:'#c27350'},
  {id:'fisher',x:1440,y:1510,name:'渔夫阿苇',island:'willow',coat:'#637ea0',letter:0},
  {id:'gardener',x:1160,y:530,name:'园丁小穗',island:'garden',coat:'#d29554',letter:1},
  {id:'keeper',x:2200,y:900,name:'守星人',island:'star',coat:'#a07893',letter:2}
];
const sites = [
  {id:'wreck',x:1020,y:1660,name:'眠鲸号沉船',type:'salvage',part:'brass',label:'黄铜齿轮',order:[2,1,3]},
  {id:'arch',x:1810,y:680,name:'潮下回廊',type:'salvage',part:'prism',label:'潮光棱镜',order:[1,3,2]},
  {id:'rescue',x:1830,y:1280,name:'漂流的邮包',type:'rescue'},
  {id:'light',x:780,y:1155,name:'灯湾灯塔',type:'lighthouse'}
];
const shells = [
  {x:2280,y:1705},{x:1320,y:460},{x:2310,y:940},{x:1510,y:1600},{x:520,y:1320}
];
const letters = ['给渔村的家书','给花园的种子信','给星台的旧星图'];
const keys = Object.create(null);
const canvas = document.getElementById('sea');
const ctx = canvas.getContext('2d');
let G;
function resetGame(){
  G = {x:620,y:1260,vx:0,vy:0,angle:-0.3,camX:620,camY:1260,time:0,clock:0,
    delivered:[false,false,false],parts:{wood:false,brass:false,prism:false},
    shells:[],rescued:false,met:false,repaired:false,ending:false,chart:false,
    target:null,near:null,energy:100,toast:'三封信已经装进邮袋。先去和邮局奶奶聊聊吧。',toastUntil:7,
    salvage:null,visited:['home'],particles:[],wake:[],land:true,step:0};
  document.getElementById('ending').hidden=true;
  document.getElementById('chart').hidden=true;
}
function hash(n){const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);}
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y);}
function onLand(x,y){return islands.find(i=>Math.pow((x-i.x)/i.rx,2)+Math.pow((y-i.y)/i.ry,2)<0.84);}
function lowTide(){return G.clock%80<43;}
function tideRemaining(){const t=G.clock%80;return Math.ceil(t<43?43-t:80-t);}
function tell(message){G.toast=message;G.toastUntil=G.time+5.5;}
function burst(x,y,color){for(let n=0;n<22;n++)G.particles.push({x,y,vx:Math.cos(n)*30,vy:Math.sin(n)*30-15,life:1.3,color});}
function waypoint(x,y){G.target={x:Math.max(60,Math.min(W.width-60,x)),y:Math.max(60,Math.min(W.height-60,y))};}
function worldPoint(x,y){return {x:(x-650)/W.zoom+G.camX,y:(y-389)/W.zoom+G.camY};}
resetGame();
