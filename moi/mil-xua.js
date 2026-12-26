// Ngày xưa: mặt bàn thầy ký, vẽ bằng Canvas 2D. GPT vẽ, Trạm nối (xua.js).
(() => {
"use strict";
const host=document.getElementById("mc"), make=()=>document.createElement("canvas"),
 canvas=make(), c=canvas.getContext("2d"), motion=matchMedia("(prefers-reduced-motion: reduce)"),
 {sin,cos,min,max,abs,hypot,ceil,floor}=Math,
 clip=(v,a=0,b=1)=>min(b,max(a,v)), red="#a32914", ink="#472718",
 emit=(n,detail={})=>window.dispatchEvent(new CustomEvent("mil-"+n,{detail})),
 sound=ten=>emit("tieng",{ten});
host.append(canvas);
canvas.style.cssText="display:block;width:100%;height:100%;touch-action:none;user-select:none";

function texture(wood){
 const a=make(), g=a.getContext("2d");
 a.width=800;a.height=600;
 let seed=123,rand=()=>(seed=seed*16807%2147483647)/2147483647;
 g.fillStyle=wood?"#754025":"#ebce94";
 g.fillRect(0,0,800,600);
 if(wood){
  for(let i=0;i<2200;i++){
   let y=rand()*600;
   g.strokeStyle=rand()<.55?"#1e08002a":"#ffbe6917";
   g.lineWidth=.2+rand()*1.5;
   g.beginPath();
   for(let x=0;x<=800;x+=5){
    let d=y-314;
    g.lineTo(x,y+4*sin(x*.016+y*.04)+2*sin(x*.037+y*.11)+d*2*Math.exp(-((x-530)**2/8500+d*d/900))+rand());
   }
   g.stroke();
  }
  for(let y=148;y<600;y+=150){
   g.fillStyle="#240e08";g.fillRect(0,y,800,2);
   g.fillStyle="#eda25760";g.fillRect(0,y+2,800,1);
  }
  for(let i=0;i<24;i++){
   g.strokeStyle="#270e061c";
   g.beginPath();
   g.ellipse(652,87,56+rand()*10,47+rand()*7,0,.4,5.7);
   g.stroke();
  }
 }
 for(let i=0;i<48000;i++){
  let x=rand()*800,y=rand()*600;
  g.strokeStyle=rand()<.5?"#42140020":"#fff9d636";
  g.beginPath();
  g.moveTo(x,y);
  g.lineTo(x+rand()**4*10,y+(rand()-.5)*(wood?1:8));
  g.stroke();
 }
 return a;
}
const wood=texture(true),paper=texture(false);

function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function grad(x,y,u,v,...colors){
 const g=c.createLinearGradient(x,y,u,v);
 colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
 return g
}
function path(d,f,w=0){
 const p=new Path2D(d);
 if(w){c.strokeStyle=f;c.lineWidth=w;c.stroke(p)}
 else{c.fillStyle=f;c.fill(p)}
}
function sheet(x,y,w,h,lift=4){
 rect(x+lift,y+lift,w,h,"#17080277");
 rect(x,y+2,w,h,"#99612b");
 c.drawImage(paper,x,y,w,h);
 rect(x,y,w,h,grad(x,y,x+w,y+h,"#fff3b956","#fff0","#8b43092e"));
 rect(x,y,w,1,"#fff1ba")
}
function brass(x,w){return grad(x,0,x+w,0,"#43200e","#c38a43","#ffe296","#9a5721","#44210f")}
function seal(x,y,r){
 oval(x+1,y+2,r,r*.9,"#5d160c");
 oval(x,y,r,r*.9,grad(x-r,y-r,x+r,y+r,"#ff7241",red,"#631609"));
 oval(x,y,r*.72,r*.65,"#761908");
 c.save();c.translate(x,y);path("M-5 2L0 -4L5 2M-3 1V4H3V1","#ff9560",1.3);c.restore()
}

const K=1.45,G=112;
let Z=1,caoThu=420,W,H,D,A=0,B=0,F=0,U,V,T,L,cols,row,cw,limit,core,
 letters=[],tasks=[],opened=null,
 mode="nghi",level=0,focus=null,p=null,time=0,
 paused=false,last=0,raf,dirty=true,smudge=0,locked=false;
const axis=()=>({x:0,v:0,to:0}),
 drift=axis(),scroll=axis(),sx=axis(),sy=axis(),slide=axis(),press=axis(),lamp=axis(),
 drawers=["hom","cho","viec","nguoi"].map(t=>({t,...axis()}));
function reset(a,x=0){a.x=a.to=x;a.v=0}

function layout(){
 U=W-F;V=H-A-B;
 Z=W<760?1.12:clip(V/420,1.1,1.6);
 let den=92*Z,n=max(1,floor((U-den)/52)),lines=ceil(letters.length/n);
 T=A+max(96*Z,lines*46+16);
 L=A+V-65;
 core={x:W<760?50:78,y:A+(T-A)*.48,r:32*Z};
 letters.forEach((e,i)=>{
  let k=min(n,letters.length-floor(i/n)*n),w=min(82*Z,(U-den)/k);
  e.x=U-(W<760?4:24)-(k-i%n-.5)*w;
  e.y=A+(floor(i/n)+.5)*(T-A-10)/lines;
  e.w=w;e.h=min(16*Z,w*.21);
 });
 cols=max(1,min(floor(U/138),max(2,ceil(Math.sqrt(tasks.length*U/max(1,L-T))))));
 cw=U/cols;
 let rows=max(1,ceil(tasks.length/cols));
 row=clip((L-T)/rows,138,230);
 limit=max(0,rows*row-(L-T));
 scroll.to=clip(scroll.to,0,limit);
 scroll.x=clip(scroll.x,0,limit);
 dirty=true
}
function resize(){
 const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight,d=min(2,devicePixelRatio||1);
 if(W===w&&H===h&&D===d)return;
 cancel();
 W=w;H=h;D=d;
 canvas.width=W*D;canvas.height=H*D;
 layout()
}
function pos(t,i){
 let y=T+max(0,(L-T-ceil(tasks.length/cols)*row)/2)+(floor(i/cols)+.5)*row-scroll.x-28,
 x=(i%cols+(cols-min(cols,tasks.length-floor(i/cols)*cols)+1)/2)*cw+drift.x,
 size=min(W<760?38:58,row*.25,cw*.2);
 return{id:t.id,x,y,scale:1,size,alpha:opened||y-size<T||y+size+36>L?0:focus!=null&&focus!==t.id?.62:1}
}
function bins(){return drawers.map((a,i)=>({t:a.t,x:i*U/4+drift.x,y:L+9-a.x,w:U/4,h:54}))}
function frame(){
 if(!opened)return null;
 let w=min(U-28,540),h=min(V-20,caoThu),x=(U-w)/2+slide.x,y=A+(V-h)/2;
 return{x:x+18,y:y+18,w:w-36,h:h-132,triX:x+w-156,triY:y+h-58,triR:36}
}

function oil(){
 c.save();
 c.translate(core.x+drift.x,core.y+lamp.x);c.scale(Z,Z);
 const t=motion.matches?0:time,bad=mode==="loi",
 h=({nghi:11,lam:23,noi:16+17*level,nghe:18,loi:15})[mode]+sin(t*7),
 bend=mode==="nghe"?-5:sin(t*12)*(mode==="noi"?level*6:1);
 oval(6,32,34,9,"#1a080689");
 oval(0,29,28,8,brass(-28,56));
 oval(0,22,24,12,brass(-24,48));
 rect(-10,6,20,13,brass(-10,20));
 oval(0,8,17,5,brass(-17,34));
 path("M-13 6C-30 -8 -10 -19 -14 -36L14 -36C10 -19 30 -8 13 6Z",grad(-20,0,20,0,"#ffcb7477","#fff6cc33","#fff0","#ffd28866"));
 path("M-14 1Q-20 -6 -13 -18M11 -32L12 -24","#fff3beaa",2);
 oval(0,-36,15,3,"#ffdf9f77");
 oval(0,-36,13,2,"#442315");
 rect(-5,-2,10,10,brass(-5,10));
 let g=c.createRadialGradient(0,-8,0,0,-8,h*3);
 g.addColorStop(0,bad?"#f13417":"#ffb52acc");
 g.addColorStop(1,"#ff850000");
 rect(-110,-120,220,220,g);
 path("M0 0Q-13 -4 "+bend+" -"+h+"Q13 -4 0 0",bad?"#991907":"#ffdf59");
 oval(0,-4,3,5,bad?"#ff6b22":"#fffddd");
 if(bad)for(let i=0;i<9;i++)oval(4*sin(i+t*3),-21-i*3,4+i,6,"#22191035");
 c.restore()
}

const plans={
 nha:"M4 29H76M12 29V13L36 3L62 13V29M6 15L36 2L69 15M31 29V17H42V29M15 17H24V23H15Z",
 banve:"M7 4H70V29H7ZM33 4V19H54V29M7 22H22V4M60 4V17H70",
 phieu:"M11 6H19V14H11ZM26 10H65M11 20H19V28H11ZM26 24H55M12 9L16 12L23 3",
 song:"M4 18Q13 2 22 18T40 18T58 18T76 18M4 24Q13 8 22 24T40 24T58 24T76 24",
 dongho:"M39 3A13 13 0 1 0 39.1 3M39 6V16L47 20M20 30H59",
 khac:"M9 24L28 6L45 24L58 12L73 26M6 29H75"
};
function roll(t,i){
 let {x,y,size:s,alpha}=pos(t,i);
 if(opened||y+s<T||y-s>L)return;
 let a=t.a.x,w=min(cw-28,s*3.4),k=t.pct==null?.32:clip(t.pct/100),
 b=w*(.36+.51*k),l=-b/2+min(0,a),r=b/2+max(0,a);
 c.save();
 c.translate(x,y);
 c.rotate((i%3-1)*.032-a*.001);
 c.globalAlpha=alpha||.48;
 sheet(l,-s*.8,r-l,s*1.6,4+abs(a)*.12);
 c.save();
 c.translate(l+4,-s*.68);
 c.scale(max(.1,(r-l-8)/80),s*.042);
 path(plans[t.hinh]||plans.khac,ink,1.45);
 c.restore();
 for(let z of [l,r]){
  rect(z-5,-s-2,10,2*s+5,brass(z-5,10));
  rect(z-7,-s*.88,14,s*1.76,grad(z-7,0,z+7,0,"#805020","#ffedba","#e3bf79","#74421e"));
  oval(z,-s*.88,7,2,"#fff1c1");
  oval(z,-s*.88,4,1.5,"#75411c");
 }
 if(t.dang||focus===t.id)rect(l-7,s*.31,14,4,red);
 c.restore()
}

function desk(){
 c.save();
 c.translate(drift.x,0);
 for(const e of letters){
  c.save();
  c.translate(e.x,e.y+(p?.obj===e?3:0));
  c.rotate(.045);
  let w=e.w*.44;
  sheet(-w,-e.h,2*w,2*e.h);
  path("M-"+w+" -"+(e.h-1)+"L0 4L"+w+" -"+(e.h-1),"#8d532a",1);
  if(e.loai==="quyet")seal(0,1,7*min(1.4,e.h/15));else rect(-w,-2,2*w,3,"#92632e");
  c.restore()
 }
 c.restore();
 oil();
 let now=new Date(),hx=core.x+40*Z,hy=T-9,len=min(260,U-hx-24),
 end=hx+len*(1-now.getMinutes()/60-now.getSeconds()/3600);
 rect(hx-2,hy-1,len+5,6,"#31170e");
 rect(hx,hy,end-hx,3,"#ad6537");
 rect(end,hy,hx+len-end,2,"#948476");
 oval(end,hy+1,2,2,"#ff7731");
 if(!motion.matches)for(let i=0;i<7;i++)oval(end+sin(time*.9+i*.8)*i*.7,hy-3-i*4-time*5%4,1+i*.35,1.6+i*.3,"#d9c7ab"+["55","4a","40","34","28","1c","10"][i]);
 c.save();
 c.beginPath();
 c.rect(0,T,U,max(0,L-T));
 c.clip();
 tasks.forEach(roll);
 c.restore();
 bins().forEach(({x,y,w})=>{
  rect(x,L+6,w,59,"#200e07");
  rect(x+2,y+6,w-4,55,"#180902ac");
  c.drawImage(wood,60,30,400,110,x+2,y,w-4,53);
  rect(x+2,y,w-4,53,grad(0,y,0,y+53,"#f2ab5555","#290d0699","#18050399"));
  rect(x+2,y,w-4,2,"#d68c47");
  oval(x+w/2,y+43,15,6,"#301506");
  oval(x+w/2,y+41,14,5,brass(x+w/2-14,28));
 })
}

function letter(){
 let {x,y,w,h,triX:X,triY:Y}=frame();
 rect(0,0,W,H,"#150804ac");
 sheet(x-18,y-18,w+36,h+132,10);
 rect(x-11,y+h+3,w+22,1,"#96532f70");
 if(opened.loai!=="quyet")return;
 c.save();
 c.translate(X,Y);c.scale(K,K);
 c.strokeStyle="#9b311880";
 c.lineWidth=1;
 c.strokeRect(-22,-22,44,44);
 let f=locked?1:p?.fill||0;
 if(f)rect(-24,24,48*f,3,red);
 if(smudge>0){c.globalAlpha=smudge;oval(6,4,24,15,"#af301459");c.globalAlpha=1}
 if(f){
  c.save();
  c.beginPath();
  c.rect(-22,22-44*f,44,44*f);
  c.clip();
  c.strokeStyle=red;
  c.lineWidth=3;
  c.strokeRect(-20,-20,40,40);
  path("M-15 0L0 -14L15 0M-12 0V14H12V0M-4 14V3H4V14",red,3);
  c.restore()
 }
 c.translate((G+sx.x)/K,sy.x/K);
 let z=press.x;
 rect(-18+6-z*5,-15+6-z*5,37,37,"#2a0e0370");
 rect(-18,-15,36,36,red);
 rect(-18,-19,36,36,grad(-18,-19,18,18,"#bd6e33",ink,"#251108"));
 rect(-16,-17,32,2,"#f9b964");
 oval(0,-3,14,13,brass(-14,28));
 rect(-9,-26+8*z,18,24-8*z,grad(-9,0,9,0,ink,"#a55a29","#2d1108"));
 oval(0,-26+8*z,15,12,grad(-9,-35,7,-14,"#da9250","#743416","#260e05"));
 c.restore()
}

function paint(){
 c.setTransform(D,0,0,D,0,0);
 for(let i=-1,x=drift.x-800;x<W;x+=800,i++)for(let y=0;y<H;y+=600){
  // lật gương ô kề nhau để vân gỗ chạy liền, không lộ mối nối
  if(i%2){c.save();c.translate(x+800,y);c.scale(-1,1);c.drawImage(wood,0,0);c.restore()}else c.drawImage(wood,x,y)
 }
 let g=c.createRadialGradient(core.x,core.y,0,core.x,core.y,max(U,V)*1.15);
 g.addColorStop(0,"#ffad474a");
 g.addColorStop(.48,"#2e0e0466");
 g.addColorStop(1,"#170603bf");
 rect(0,0,W,H,g);
 c.save();
 c.beginPath();
 c.rect(0,0,W,H);
 c.clip();
 desk();
 if(opened)letter();
 c.restore()
}

function point(e){
 let b=canvas.getBoundingClientRect();
 return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]
}
const e2=a=>a.h+6;
function cancel(){
 p=null;
 for(let a of [sx,sy,slide,press,drift,lamp,...drawers,...tasks.map(t=>t.a)])a.to=0;
 scroll.to=clip(scroll.to,0,limit||0);
 dirty=true
}

canvas.onpointerdown=e=>{
 if(p||paused||e.button!==0||!e.isPrimary)return;
 let [x,y]=point(e),kind="desk",obj;
 if(x<0||x>U||y<A||y>A+V)return;
 if(opened){
  if(locked||opened.loai!=="quyet"||abs(slide.x)>3||abs(sx.x)+abs(sy.x)>4)return;
  let b=frame();
  if(abs(x-b.triX-G)<=38&&abs(y-b.triY+10)<=48)kind="stamp";
  else if(x>=b.x-18&&x<=b.x+b.w+18&&y>=b.y-18&&y<b.triY-60)kind="reject";
  else return
 }else if(y>=L){
  kind="drawer";
  obj=drawers[clip(floor((x-drift.x)*4/U),0,3)]
 }else if(y<T){
  if(abs(x-core.x-drift.x)<34*Z&&abs(y-core.y)<42*Z){kind="lamp";lamp.to=3}
  else if(obj=letters.find(a=>abs(x-a.x-drift.x)<=a.w/2&&abs(y-a.y)<=max(22,e2(a))))kind="mail"
 }else if(obj=tasks.find((t,i)=>{
  let b=pos(t,i);
  return b.y>=T&&b.y<L&&abs(x-b.x)<cw*.45&&y>b.y-b.size-4&&y<b.y+b.size+70
 }))kind="task";
 canvas.setPointerCapture(e.pointerId);
 p={id:e.pointerId,x,y,kind,obj,start:performance.now(),base:scroll.x,dist:0,fill:0,dx:0,dy:0};
 dirty=true
};

function move(e){
 if(!p||p.id!==e.pointerId)return;
 let [x,y]=point(e),a=x-p.x,b=y-p.y,n=performance.now();
 p.dist=max(p.dist,hypot(a,b));
 if(!p.axis&&p.dist>7)p.axis=abs(a)>abs(b)?"x":"y";
 if((p.kind==="desk"||p.kind==="task")&&p.axis==="y"&&limit)p.kind="scroll";
 switch(p.kind){
 case "scroll":scroll.to=clip(p.base-b,0,limit);break;
 case "desk":drift.to=clip(a*.14,-10,10);break;
 case "lamp":lamp.to=clip(3+b*.15,0,6);break;
 case "task":
  if(p.axis==="x"){
   let t=p.obj,m=min(cw-28,min(W<760?38:58,row*.25,cw*.2)*3.4),
   room=(cw-m*(.36+.51*(t.pct==null?.32:clip(t.pct/100))))/2-7;
   t.a.to=room*Math.tanh(a/room)
  }
  break;
 case "drawer":p.obj.to=36*Math.tanh(max(0,-b)/42);break;
 case "stamp":{
  let ok=hypot(a+G,b)<24;
  sx.to=ok?-G:a;
  sy.to=ok?0:b;
  if(!ok||p.at&&hypot(a-p.ax,b-p.ay)>14){
   if(p.at)smudge=.85;
   p.at=0;p.fill=0;press.to=0
  }
  if(ok&&!p.at){p.at=n;p.ax=a;p.ay=b;press.to=1;sound("go")}
  break
 }
 case "reject":
  if(p.axis==="x")slide.to=a*.94;
  break
 }
 p.dx=a;p.dy=b
}
canvas.onpointermove=move;

canvas.onpointerup=e=>{
 if(!p||p.id!==e.pointerId)return;
 move(e);
 let q=p,n=performance.now(),tap=q.dist<8&&n-q.start<550,id=q.obj?.id,action,detail={id},noise;
 switch(q.kind){
 case "lamp":if(tap){action="avatar";detail={};noise="diem"}break;
 case "task":if(tap)action="task";noise="giay";break;
 case "mail":if(tap){action="cho-mo";noise="giay"}break;
 case "drawer":
  if(q.dy<-26&&abs(q.dx)<-q.dy||tap){action="ngan";detail={t:q.obj.t}}
  noise="ngan";break;
 case "scroll":
  scroll.to=clip(Math.round((scroll.to+scroll.v*.04)/row)*row,0,limit);
  if(q.base-q.dy>=limit-min(15,limit/2))scroll.to=limit;
  break;
 case "stamp":
  if(q.at&&q.fill===1&&n-q.at>=900&&abs(sx.x+G)+abs(sy.x)<4){
   action="duyet";detail={id:opened.id};locked=true;noise="trien"
  }else if(q.at){smudge=1;noise="giay"}
  break;
 case "reject":
  if(q.axis==="x"&&abs(q.dx)>max(108,min(U,760)*.38)&&abs(q.dy)<abs(q.dx)*.42&&n-q.start>200&&
   abs(slide.x)>min(U,760)*.29&&Math.sign(slide.x)===Math.sign(q.dx)&&
   (U>760||(q.dx>0?q.x+q.dx>U-24:q.x+q.dx<24))){
   action="khong";detail={id:opened.id};locked=true
  }
  noise="giay";break
 }
 cancel();
 if(action==="khong")slide.to=Math.sign(q.dx)*U;
 if(action)emit(action,detail);
 if(noise)sound(noise)
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(p?.id===e.pointerId)cancel()};
window.addEventListener("blur",cancel);
canvas.addEventListener("wheel",e=>{
 if(!opened&&limit&&!paused){e.preventDefault();scroll.to=clip(scroll.to+e.deltaY,0,limit);dirty=true}
},{passive:false});

function open(id,cao){
 cancel();
 if(cao)caoThu=max(330,cao);
 opened=id==null?null:letters.find(a=>a.id===id)||null;
 locked=false;smudge=0;
 [slide,sx,sy,press].forEach(a=>reset(a))
}

function loop(n){
 if(paused||document.hidden)return;
 raf=requestAnimationFrame(loop);
 if(!dirty&&!p&&n-last<(motion.matches?500:48))return;
 let dt=min(.05,(n-last)/1000);
 last=n;time+=dt;dirty=false;
 if(p?.at){
  let f=clip((n-p.at)/900);
  if(f===1&&p.fill<1)sound("diem");
  p.fill=f
 }
 if(smudge>0){smudge-=dt*.68;dirty=true}
 for(let a of [scroll,drift,sx,sy,slide,press,lamp,...drawers,...tasks.map(t=>t.a)]){
  if(motion.matches||abs(a.to-a.x)+abs(a.v)<.08){reset(a,a.to);continue}
  dirty=true;
  let k=a===scroll?19:a===sx||a===sy?36:26;
  for(let d=dt;d>0;d-=.008){
   let h=min(d,.008);
   a.v+=((a.to-a.x)*k*k-(a.to===0?1.32:1.75)*k*a.v)*h;
   a.x+=a.v*h
  }
 }
 paint()
}
function restart(){
 cancelAnimationFrame(raf);
 cancel();
 last=0;
 if(!paused&&!document.hidden)raf=requestAnimationFrame(loop)
}

(window.MilKieu=window.MilKieu||{}).xua={
 canvas,
 setTasks(list){
  let m=new Map(list.slice(0,12).map(t=>[t.id,t])),slots=tasks.map(t=>m.has(t.id)?t:null);
  tasks=slots.filter(Boolean);
  for(let t of tasks){Object.assign(t,m.get(t.id));m.delete(t.id)}
  for(let t of m.values()){let i=slots.indexOf(null);slots[i<0?slots.length:i]={...t,a:axis()}}
  tasks=slots.filter(Boolean);
  if(p?.kind==="task"&&!tasks.includes(p.obj))cancel();
  if(!tasks.some(t=>t.id===focus))focus=null;
  layout()
 },
 setCho(list){
  letters=list.slice(0,6).map(a=>({...a}));
  if(opened){let e=letters.find(a=>a.id===opened.id);if(!e||e.loai!==opened.loai)open(null)}
  if(p?.kind==="mail"&&!letters.some(e=>e.id===p.obj.id))cancel();
  layout()
 },
 // Trạm gọi 4 hàm dưới mỗi khung hình nên chỉ làm khi có đổi, kẻo ngắt tay đang kéo
 setMode(m){if(m!==mode&&["nghi","lam","noi","nghe","loi"].includes(m)){mode=m;dirty=true}},
 setLevel(v){v=clip(+v||0);if(abs(v-level)>.02){level=v;dirty=true}},
 focus(id){
  let i=tasks.findIndex(t=>t.id===id),f=i<0?null:id;
  if(f===focus)return;
  focus=f;
  if(i>=0)scroll.to=clip((floor(i/cols)+.5)*row-(L-T)/2,0,limit);
  dirty=true
 },
 getPositions:()=>tasks.map(pos),
 getCore:()=>({...core,x:core.x+drift.x,y:core.y+lamp.x}),
 getNgan:bins,
 getCho:()=>opened?[]:letters.map(e=>({id:e.id,x:e.x+drift.x,y:e.y+e.h,w:e.w})),
 getThu:frame,
 moThu:open,
 spin(d){if(!opened&&!motion.matches){drift.v+=clip(d*100,-130,130);dirty=true}},
 setArea(t,b,r=0){
  t=Math.round(t);b=Math.round(b);r=Math.round(r);
  if(t===A&&b===B&&r===F)return;
  A=t;B=b;F=r;
  if(W)layout()
 },
 pause(v){v=!!v;if(v===paused)return;paused=v;restart()}
};
new ResizeObserver(resize).observe(host);
window.addEventListener("resize",resize);
document.addEventListener("visibilitychange",restart);
resize();
restart();
})();
