// Giải trí: sân thượng bên sông, màn chiếu ngoài trời, Mil là chú mèo tam thể ngồi cạnh loa. GPT vẽ, Trạm nối (giaitri.js).
(()=>{
"use strict";
const host=document.getElementById("mc"),make=()=>document.createElement("canvas"),
 canvas=make(),bg=make(),ctx=canvas.getContext("2d"),
 rm=matchMedia("(prefers-reduced-motion: reduce)"),
 {min,max,sin,cos,abs,floor,ceil,hypot,PI}=Math,
 clamp=(x,a=0,b=1)=>min(b,max(a,x)),tau=PI*2,
 emit=(k,d={})=>window.dispatchEvent(new CustomEvent("mil-"+k,{detail:d})),
 gold="#ffcd83",cream="#fff2d2",ink="#39232c",black="#100e1b";

host.append(canvas);

canvas.style.cssText="display:block;width:100%;height:100%;touch-action:none;user-select:none";

let c=ctx,W,H,D,w,h,A=0,B=0,R=0,wide,screen,cat,amp,deck,bank,seed,
 hour=null,hr,cache=true,active=true,paused=false,req,last=0,clock=0,
 mode="nghi",level=0,focus=null,tasks=[],guests=[],touch=null,dust=[],
 title="",playing=false,type="",real=false,phase=0,angle=0,energy=0,
 voice=0,turn=0,notice=0,scroll=0,want=0,twist=0;

const bins=Array(24).fill(0),raw=bins.slice(),
 rand=()=> (seed=seed*16807%2147483647)/2147483647;

function at(x,y,s=1){
 c.save();
 c.translate(x,y);
 c.scale(s,s)
}

function grad(y,v,...colors){
 let g=c.createLinearGradient(0,y,0,v);
 colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));
 return g
}

function box(f,x,y,a,b){
 c.fillStyle=f;
 c.fillRect(x,y,a,b)
}

function dot(f,x,y,a,b=a,r=0){
 c.fillStyle=f;
 c.beginPath();
 c.ellipse(x,y,max(0,a),max(0,b),r,0,tau);
 c.fill()
}

function glow(x,y,r,f){
 let g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,f);
 g.addColorStop(1,f.slice(0,7)+"00");
 dot(g,x,y,r)
}

function path(f,d,l=0){
 let p=new Path2D(d);
 if(l){
  c.lineWidth=l;
  c.strokeStyle=f;
  c.stroke(p)
 }else{
  c.fillStyle=f;
  c.fill(p)
 }
}

function line(f,l,...p){
 c.beginPath();
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.strokeStyle=f;
 c.lineWidth=l;
 c.stroke()
}

function layout(){
 w=max(1,W-R);
 h=max(1,H-A-B);
 wide=w>h*1.12;

 let a=min(w*(wide?.46:.86),h*(wide?.91:.695)),
 b=a*9/16;

 screen={
  x:(w-a)*(wide?.14:.5),
  y:h*.135,
  w:a,h:b
 };

 deck=h*.81;
 bank=h*.642;

 cat={
  x:w*(wide?.78:.767),
  y:h*.787,
  s:min(w/372,h/590,1.65)*(wide?1.19:1)
 };

 amp={
  x:screen.x+a*(wide?.5:.294),
  y:h*.813,
  s:min(w/386,h/608)*(wide?min(1.45,w/h*.9):1)
 };

 bg.width=ceil(w*D);
 bg.height=ceil(h*D);

 cache=active=true
}

function resize(){
 let x=host.clientWidth||innerWidth,
 y=host.clientHeight||innerHeight,
 d=min(2,devicePixelRatio||1);

 if(W===x&&H===y&&D===d)return;

 W=x;
 H=y;
 D=d;

 canvas.width=x*d;
 canvas.height=y*d;

 layout()
}

function scenery(){
 seed=41;

 c=bg.getContext("2d");
 c.setTransform(D,0,0,D,0,0);

 let day=hr>=7&&hr<16,
 night=hr<5||hr>=19,

 sky=day
  ?["#256790","#88ccdf","#ffebbe"]
  :night
   ?["#080c25","#282859","#b66583"]
   :["#24235c","#cb6585","#ffc377"],

 moon=w*(wide?.78:.79),
 my=h*(wide?.22:.084);

 box(grad(0,bank,...sky),0,0,w,h);

 for(let i=0;i<w*.58;i++){
  let x=rand()*w,y=rand()*bank;

  if(!day)dot("#ffefd999",x,y,rand()*.95);

  if(i%4===0){
   dot("#ffe2bd12",x,y,rand()*80,1+rand()*3)
  }
 }

 let r=min(w*.041,h*.053);

 glow(moon,my,r*4,"#ffba7977");
 dot(cream,moon,my,r);

 for(let j=0;j<3;j++){
  c.beginPath();
  c.moveTo(0,bank);

  for(let x=0;x<=w+6;x+=6){
   c.lineTo(
    x,
    bank-h*(.147-.031*j)+
    h*.026*sin(x*.023+j)+rand()*5
   )
  }

  c.lineTo(w,bank);

  c.fillStyle=[
   "#45345a44",
   "#40345377",
   "#282742aa"
  ][j];

  c.fill()
 }

 box(
  grad(bank,deck,
   day?"#528292":"#915470",
   "#263654","#0e172c"
  ),
  0,bank,w,h-bank
 );

 for(let x=-10;x<w;){
  let a=11+rand()*29,
  b=(.04+rand()**2*.175)*h;

  box(
   rand()<.4?"#182038":"#292841",
   x,bank-b,a,b
  );

  box("#0b142778",x,bank-b,a*.26,b);

  line("#1a2034",1,x+6,bank-b,x+6,bank-b-10);

  for(let i=4;i<a-3;i+=6){
   for(let j=4;j<b;j+=8){
    if(rand()<.47){
     box(
      rand()<.57?"#ffce83ac":"#9cd9ed80",
      x+i,bank-j,3,4
     )
    }
   }
  }

  for(let j=0;j<38;j++){
   dot(
    j%2?"#ffc67755":"#14163588",
    x+rand()*a,
    bank+rand()*(deck-bank),
    rand()*9,.8
   )
  }

  x+=a-1
 }

 for(let j=0;j<100;j++){
  dot(
   "#ffe6b54d",
   moon+(rand()-.5)*r*2,
   bank+rand()*(deck-bank),
   rand()*15,.8
  )
 }

 let bx=w*.77;

 for(let u of [-1,1]){
  for(let i=1;i<13;i++){
   line(
    "#f8b27592",.9,
    bx,bank-h*.13+i*2,
    bx+u*i*w*.016,bank-5
   )
  }
 }

 line("#151829",5,bx,bank+4,bx,bank-h*.14);

 box("#121527",0,bank-5,w,7);

 for(let x=0;x<w;x+=9){
  dot(gold,x,bank-5,1.3)
 }

 box(
  grad(deck,h,"#ae6943","#63362f","#201522"),
  0,deck,w,h-deck
 );

 for(let i=0;i<7;i++){
  box("#200f2099",0,deck+i*i*h*.006,w,1.4)
 }

 for(let i=0;i<900;i++){
  box(
   "#ffb46520",
   rand()*w,
   deck+rand()*h*.19,
   rand()*34,.7
  )
 }

 box("#181425",0,deck-6,w,7);

 let {x,y,w:a,h:b}=screen;

 for(let u of [x-5,x+a+5]){
  box("#211829",u-4,y-12,8,deck-y+13);
  box("#bc8059",u-3,y-11,1,deck-y+11)
 }

 box("#110e20",x-7,y-6,a+14,b+14);
 box("#d99665",x-4,y-3,a+8,b+6);
 box("#492b29",x-9,y+b+3,a+18,5);

 for(let i=0;i<=100;i++){
  let u=i/100,
  v=3+h*.063*sin(u*PI);

  line(
   "#171321",2,
   u*w,v,
   (u+.01)*w,
   3+h*.063*sin((u+.01)*PI)
  );

  if(i%(wide?5:10)===0){
   line(black,2,u*w,v,u*w,v+7);

   glow(u*w,v+10,21,"#ffae4aac");

   dot(gold,u*w,v+10,3.6,5);
   dot(cream,u*w,v+9,2)
  }
 }

 for(let u of [0,w]){
  at(u,deck);

  if(u)c.scale(-1,1);

  for(let i=0;i<22;i++){
   let p=rand()*58,
   q=-rand()*119-18;

   line("#102332",2,0,0,p,q);

   dot(
    i%2?"#17363c":"#0d222d",
    p,q,9,27,
    rand()*1.6
   )
  }

  c.restore()
 }

 c=ctx;
 cache=false
}

function display(){
 let {x,y,w:a,h:b}=screen;

 if(type==="yt"){
  c.clearRect(x,y,a,b);
  return
 }

 at(x,y,a/400);

 box(
  grad(0,225,"#21182e","#431e32","#1a1527"),
  0,0,400,225
 );

 glow(119,115,154,"#fb753696");

 for(let j=0;j<29;j++){
  let v=93+j*2.7;

  path(
   "#ffb07738",
   "M0 "+v+
   " Q100 "+(v-115)+
   " 218 "+v+
   " T405 "+(v-17),
   .85
  )
 }

 at(106,96);

 dot("#0b071784",4,6,85);

 dot(
  grad(-82,82,
   "#514151",
   "#0e0e17",
   "#201b2b",
   "#080811"
  ),
  0,0,83
 );

 for(let i=36;i<82;i+=2.6){
  c.strokeStyle="#b5a4bc3b";
  c.lineWidth=.65;

  c.beginPath();
  c.arc(0,0,i,0,tau);
  c.stroke()
 }

 path(
  "#f6daf227",
  "M-15 -81 A82 82 0 0 1 24 -78 L-23 78 A82 82 0 0 1 -51 64Z"
 );

 c.rotate(angle);

 dot("#ec5e38",0,0,33);
 dot("#ffb05c",0,0,29);

 path(
  "#ac392f",
  "M-27 2 Q-13 -6 0 2 T27 2 A27 27 0 0 1 -27 2"
 );

 dot(cream,8,-14,6);
 dot(black,0,0,4);

 c.restore();

 for(let i=0;i<24;i++){
  let x=209+7*i,
  v=3+bins[i]*63;

  box(
   grad(35,155,cream,"#ff9753","#d75149"),
   x,96-v,4,v*2
  );

  box(gold,x,91-v,4,2)
 }

 box("#170f1cda",0,181,400,44);

 c.beginPath();
 c.rect(14,181,372,44);
 c.clip();

 c.font='italic 600 20px "Be Vietnam Pro", "Segoe UI", "Noto Sans", Arial, sans-serif';
 c.fillStyle=cream;
 c.textBaseline="middle";

 let text=title||"Trạm Mil",
 width=c.measureText(text).width;

 if(width<=367){
  c.fillText(text,(400-width)/2,203)
 }

 else if(rm.matches){
  let cut=text.slice(0,48);

  while(c.measureText(cut+"…").width>365){
   cut=cut.slice(0,-1)
  }

  c.fillText(cut+"…",15,203)
 }

 else{
  let v=scroll%(width+53);

  c.fillText(text,16-v,203);
  c.fillText(text,69+width-v,203)
 }

 c.restore()
}

function speaker(){
 at(amp.x,amp.y,amp.s);

 dot("#180f1bb0",4,30,100,9);

 box(
  grad(-36,36,"#e09960","#803f29","#412229"),
  -86,-36,172,68
 );

 box("#281a20",-80,-30,160,56);

 for(let i=-78;i<80;i+=3){
  box("#da985430",i,-30,1,56)
 }

 for(let i of [-49,49]){
  dot("#bd7047",i,-2,26);
  dot("#0e0e13",i,-2,24);

  dot(
   grad(-24,20,"#65484a","#1a131c","#493b3c"),
   i,-2,20
  );

  dot("#120e16",i,-2,13+energy*2);

  dot(
   grad(-13,10,gold,"#94532e"),
   i,-2,9+energy*2
  )
 }

 box("#090913",-19,-19,38,15);

 for(let i=0;i<8;i++){
  box(
   gold,
   -16+4*i,
   -7-bins[i*3]*10,
   2,
   1+bins[i*3]*10
  )
 }

 dot("#a56641",0,11,11);
 dot("#231928",0,11,8);

 line(cream,1.4,0,11,4,6);

 c.restore()
}

function kitten(){
 let s=cat.s,
 f=turn,

 nod=energy*4*sin(phase*3)-notice*7,

 eye=mode==="nghe"
  ?1
  :playing?.78:.58;

 at(cat.x,cat.y,s);

 dot("#180b1abd",4,31,53,9);

 path(
  "#dc7436",
  "M8 28 Q65 40 56 -3 Q53 -16 "+
  (64+energy*8)+" -17",
  13
 );

 path(
  "#492935",
  "M56 -2 Q53 -16 "+
  (64+energy*8)+" -17",
  12
 );

 dot(
  grad(-22,34,"#ffa350","#b94e28"),
  3,3,33,32
 );

 for(let i=0;i<3;i++){
  path(
   "#863634",
   "M32 "+(i*9-6)+
   " q-10 3 -14 -1 q7 7 15 6"
  )
 }

 dot("#ffdeb2",-7,5,23,29);

 for(let u of [-14,9]){
  dot(cream,u,29,13,6)
 }

 c.translate(-5+f*5,-30+nod);

 c.rotate(
  -.09+f*.17+
  energy*sin(phase*2)*.07
 );

 path(
  "#e48644",
  "M-31 2 L-35 -34 Q-32 -42 -10 -21 L12 -21 Q32 -41 34 -33 L30 1Z"
 );

 path(
  "#793943",
  "M-29 -10 L-30 -29 L-14 -16 M15 -16 L30 -29 L28 -7"
 );

 dot(cream,0,1,35,27);

 path(
  "#df7736",
  "M-35 1 Q-35 -25 -5 -26 Q-6 1 -23 5Z"
 );

 path(
  "#472937",
  "M6 -26 Q31 -24 35 -1 Q16 11 6 -26"
 );

 c.translate(-5+5*f,-notice*3);

 for(let i of [-1,1]){
  let x=i*14;

  if(
   !rm.matches&&(clock+2)%5.7>5.55||
   (!playing&&mode==="nghi"&&clock%17>12)
  ){
   path(
    ink,
    "M"+(x-5)+" 3 q5 5 10 0",
    2
   )
  }else{
   dot(ink,x,2,4.6,6*eye);
   dot(cream,x-1,.5,1.45)
  }

  for(let j=0;j<3;j++){
   line(
    "#774733",.75,
    i*20,10+j*3,
    i*39,7+j*6
   )
  }
 }

 dot("#ffad924d",-15,10,6,3);
 dot("#ffad924d",15,10,6,3);

 path(
  "#a64740",
  "M-4 8 L4 8 Q0 15 -4 8"
 );

 if(voice>.02){
  dot("#602638",0,15,4,2+voice*5)
 }

 path(
  ink,
  "M-6 14 Q-3 17 0 12 Q3 17 6 14",
  1.2
 );

 c.restore()
}

function positions(){
 let left=wide
  ?screen.x+screen.w+18
  :0,

 span=w-left,

 n=max(1,min(12,floor(span/43))),
 k=tasks.length;

 return tasks.map((t,i)=>{
  let row=floor(i/n),

  m=min(n,k-row*n),

  d=min(83,(span-14)/m);

  return {
   id:t.id,
   x:left+span/2+(i%n-(m-1)/2)*d,
   y:A+bank-15-row*36,
   scale:.36,
   alpha:.065,
   size:6
  }
 })
}

function spots(){
 let d=min(92,(w-20)/max(1,guests.length));

 return guests.map((t,i)=>({
  id:t.id,
  x:w/2+(i-(guests.length-1)/2)*d,
  y:A+h-14,
  w:d
 }))
}

function details(){
 positions().forEach(({x,y,id},i)=>{
  let t=tasks[i];

  y-=A;

  c.globalAlpha=clamp(
   .38+
   (t.pct??45)*.006+
   (t.dang?.073*sin(clock*3+i):0)
  );

  glow(
   x,y,
   focus===id?24:14,
   "#ffb34aad"
  );

  box("#422130",x-8,y-10,16,18);
  box(gold,x-6,y-8,12,14);

  box("#5d3240",x-1,y-8,2,14);
  box("#5d3240",x-6,y-3,12,2);

  c.globalAlpha=1
 });

 spots().forEach(({x,y},i)=>{
  y-=A;

  glow(x,y-14,32,"#ff8c3299");

  box(
   guests[i].loai==="quyet"
    ?"#cf452d"
    :"#ffb455",
   x-8,y-12,16,12
  );

  dot(cream,x,y-12,8,2);

  dot(
   gold,x,y-18,3,6,
   .14*sin(clock*4+i)
  )
 });

 for(let p of dust){
  let t=clock-p.t;

  c.globalAlpha=clamp(1-t*1.5);

  dot(
   gold,
   p.x+p.u*t,
   p.y+p.v*t+43*t*t,
   1.7
  )
 }

 c.globalAlpha=1;

 dust=dust.filter(p=>clock-p.t<.67)
}

function tick(n){
 if(paused||document.hidden)return;

 req=requestAnimationFrame(tick);

 if(!active&&n-last<49)return;

 let dt=min(.07,(n-last)/1000);

 last=n;

 if(!rm.matches){
  clock+=dt
 }else{
  twist=0
 }

 let k=floor(hour??new Date().getHours());

 if(hr!==k){
  hr=k;
  cache=true
 }

 if(cache)scenery();

 if(playing&&!rm.matches){
  phase+=dt
 }

 energy=0;
 active=playing&&!rm.matches;

 for(let i=0;i<24;i++){
  let synth=
   .33+
   .14*sin(phase*3.1+i*.39)+
   .12*cos(phase*5.3-i*.2)+
   .29*(.5+.5*sin(phase*10-i*.15))**4;

  let u=!playing
   ?0
   :real
    ?raw[i]
    :type==="yt"?synth:0;

  bins[i]+=(u-bins[i])*(
   1-Math.exp(-dt*(u>bins[i]?19:6))
  );

  if(abs(u-bins[i])<.001){
   bins[i]=u
  }else{
   active=true
  }

  if(i<8){
   energy+=bins[i]/8
  }
 }

 let a=mode==="noi"?level:0,

 b=mode==="nghe"||mode==="noi"?1:0;

 voice+=(a-voice)*min(1,dt*18);
 turn+=(b-turn)*min(1,dt*7);

 if(!rm.matches){
  angle+=dt*(
   (playing?.47:0)+
   energy*.7+
   twist
  );

  if(playing){
   scroll+=dt*23
  }

  twist*=Math.exp(-5*dt)
 }

 notice=max(0,notice-dt*1.4);

 if(
  notice||
  dust.length||
  abs(twist)>.02||
  abs(b-turn)>.01
 ){
  active=true
 }

 c.setTransform(D,0,0,D,0,0);

 box(black,0,0,W,H);

 at(0,A);

 c.beginPath();
 c.rect(0,0,w,h);
 c.clip();

 c.drawImage(bg,0,0,w,h);

 display();
 details();
 speaker();
 kitten();

 c.restore()
}

function point(e){
 let r=canvas.getBoundingClientRect();

 return [
  (e.clientX-r.left)*W/r.width,
  (e.clientY-r.top)*H/r.height-A
 ]
}

canvas.onpointerdown=e=>{
 if(paused||touch||e.button)return;

 let [x,y]=point(e),
 s=screen;

 if(x<0||x>w||y<0||y>h)return;

 let isCat=hypot(
  (x-cat.x)/cat.s,
  (y-cat.y+12*cat.s)/cat.s
 )<45,

 music=
  x>=s.x&&
  x<=s.x+s.w&&
  y>=s.y&&
  y<=s.y+s.h||
  abs(x-amp.x)<86*amp.s&&
  abs(y-amp.y)<36*amp.s,

 lamp=spots().find(p=>
  abs(p.x-x)<p.w/2&&
  abs(p.y-A-12-y)<22
 ),

 job=positions().find(p=>
  abs(x-p.x)<21&&
  abs(y+A-p.y)<18
 );

 canvas.setPointerCapture(e.pointerId);

 touch={
  id:e.pointerId,
  x,y,
  isCat,
  music,
  lamp,
  job,
  start:performance.now()
 };

 if(
  !music&&
  !isCat&&
  !lamp&&
  !job&&
  !rm.matches
 ){
  for(let i=0;i<12;i++){
   dust.push({
    x,y,
    t:clock,
    u:sin(i*2.4)*55,
    v:cos(i*2.4)*46-44
   })
  }

  dust=dust.slice(-48)
 }

 active=true
};

canvas.onpointerup=e=>{
 let p=touch;

 if(!p||e.pointerId!==p.id)return;

 touch=null;

 let [x,y]=point(e),

 u=x-p.x,
 v=y-p.y,

 tap=hypot(u,v)<10&&
  performance.now()-p.start<700;

 if(p.music&&!p.isCat){
  let lam=tap
   ?playing?"dung":"tiep"
   :abs(u)>36&&abs(u)>abs(v)*1.5
    ?u<0?"sau":"lui"
    :null;

  if(lam){
   emit("nhac",{lam});
   emit("tieng",{ten:"diem"})
  }

 }else if(tap){

  if(p.isCat){
   emit("avatar")
  }

  else if(
   p.lamp&&
   guests.some(g=>g.id===p.lamp.id)
  ){
   emit("cho-mo",{id:p.lamp.id})
  }

  else if(
   p.job&&
   tasks.some(t=>t.id===p.job.id)
  ){
   emit("task",{id:p.job.id})
  }

  else return;

  emit("tieng",{ten:"diem"})
 }
};

canvas.onpointercancel=
canvas.onlostpointercapture=e=>{
 if(touch?.id===e.pointerId){
  touch=null
 }
};

function restart(){
 cancelAnimationFrame(req);

 touch=null;
 last=0;
 active=true;

 if(!paused&&!document.hidden){
  req=requestAnimationFrame(tick)
 }
}

function same(old,list,keys,cap){
 return old.length===min(list.length,cap)&&
  old.every((v,i)=>
   keys.every(k=>v[k]===list[i][k])
  )
}

(window.MilKieu=window.MilKieu||{}).giaitri={

 canvas,

 pause(v){
  if(!!v!==paused){
   paused=!!v;
   restart()
  }
 },

 setArea(a,b,r=0){
  if(A===a&&B===b&&R===r)return;

  A=a;
  B=b;
  R=r;

  layout()
 },

 setMode(m){
  if(m!==mode){
   mode=m;
   active=true
  }
 },

 setLevel(v){
  v=clamp(+v||0);

  if(v!==level){
   level=v;
   active=true
  }
 },

 setGio(v){
  if(v!==hour){
   hour=v;
   active=true
  }
 },

 spin(d){
  if(d&&!rm.matches){
   twist=clamp(twist+d,-6,6);
   active=true
  }
 },

 focus(id){
  if(id!==focus){
   focus=id;
   active=true
  }
 },

 setTasks(list){
  if(same(
   tasks,
   list,
   ["id","hinh","dang","pct"],
   12
  ))return;

  tasks=list.slice(0,12).map(t=>({...t}));

  active=true
 },

 setCho(list){
  if(same(
   guests,
   list,
   ["id","loai"],
   6
  ))return;

  guests=list.slice(0,6).map(t=>({...t}));

  active=true
 },

 getPositions:positions,

 getCho:spots,

 getCore:()=>({
  x:cat.x,
  y:cat.y+A-12*cat.s,
  r:43*cat.s
 }),

 getKhung:()=>({
  ...screen,
  y:screen.y+A
 }),

 setNhac({ten="",choi=false,loai=""}={}){
  ten=String(ten||"")
   .replace(/[\r\n]+/g," ")
   .normalize("NFC");

  if(
   ten===title&&
   !!choi===playing&&
   type===loai
  )return;

  if(ten!==title||loai!==type){
   scroll=0;

   notice=rm.matches||!choi?0:1;

   real=false;
   raw.fill(0)
  }

  title=ten;
  playing=!!choi;
  type=loai;

  active=true
 },

 setPho(a){
  if(a==null||type!=="may"){
   if(real){
    real=false;
    active=true
   }

   return
  }

  if(!real){
   real=true;
   active=true
  }

  for(let i=0;i<24;i++){
   let v=clamp(+a[i]||0);

   if(v!==raw[i]){
    raw[i]=v;
    active=true
   }
  }
 }

};

new ResizeObserver(resize).observe(host);

window.addEventListener("resize",resize);

document.addEventListener(
 "visibilitychange",
 restart
);

resize();
restart();

})();
