// Xóm thợ mộc: mỗi hồ sơ là ngôi nhà đang dựng, Mil là chú trâu kéo xe. GPT vẽ, Trạm nối (xua.js).
(()=>{
"use strict";
const host=document.getElementById("mc"),make=()=>document.createElement("canvas"),
 canvas=make(),bg=make(),ctx=canvas.getContext("2d"),slow=matchMedia("(prefers-reduced-motion: reduce)"),
 {min,max,abs,sin,cos,floor,ceil,hypot,PI}=Math,cl=(v,a=0,b=1)=>min(b,max(a,v)),
 emit=(k,d={})=>window.dispatchEvent(new CustomEvent("mil-"+k,{detail:d})),
 sound=ten=>emit("tieng",{ten});
host.append(canvas);
canvas.style.cssText="display:block;width:100%;height:100%;touch-action:none;user-select:none";
let c=ctx,W,H,D,w,h,M,A=0,B=0,R=0,mid,N,pitch,base,unit,seed,
 tasks=[],guests=[],mode="nghi",level=0,focus=null,hour=null,hr,night,dusk,
 rebuild=true,dirty=true,paused=false,raf,last=0,time=0,touch=null,pan=0,to=0,
 y=90,face=1,walk=0,rest=0,look=1,goal="",delay=0,back=null,seen=new Set(),
 idle=0,big=1,curious=0,next=35,arrive=0;
const rnd=()=>(seed=seed*16807%2147483647)/2147483647,
 dark="#382e25",gold="#ffdc83",shade="#251c2c55";
function grad(x,y,u,v,...s){let g=c.createLinearGradient(x,y,u,v);s.forEach((f,i)=>g.addColorStop(i/(s.length-1),f));return g}
function box(f,x,y,a,b){c.fillStyle=f;c.fillRect(x,y,a,b)}
function dot(f,x,y,a,b=a,r=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fill()}
function draw(f,p,l=0){
 c.beginPath();
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 if(l){c.lineWidth=l;c.strokeStyle=f;c.stroke()}else{c.fillStyle=f;c.fill()}
}
const poly=(f,...p)=>draw(f,p),line=(f,l,...p)=>draw(f,p,l);
function at(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s)}
function cloud(x,y,r){
 for(let i=0;i<65;i++){
  let a=rnd()*6.28,d=rnd()*r,u=cos(a)*d,v=sin(a)*d*.65;
  dot(["#223f35","#385a35","#567238","#81933e","#c7bc51"][cl(floor(2-(u+v)/r*2.4+rnd()),0,4)],x+u,y+v,r*(.1+rnd()*.25),r*.19)
 }
}
function tree(x,y,s=1,palm=false){
 at(x,y,s);
 dot(shade,9,0,23,6,.14);
 if(palm){
  line("#584632",3,0,0,-4,-32,0,-65);
  line("#e6bf74",1,-1,0,-5,-32,-1,-65);
  for(let i=-4;i<=4;i++){
   let a=i*.65,u=25*sin(a),v=-66-21*cos(a);
   for(let j=1;j<13;j++){
    let k=j/13,b=u*k,d=-65+(v+65)*k-6*sin(k*PI);
    line(i%2?"#345633":"#738a39",1.6,b,d,b+u*.12,d+9*sin(k*PI))
   }
   line("#3d602f",1,0,-65,u*.55,(v-65)/2-6,u,v)
  }
 }else{
  poly("#52412b",-11,0,-4,-18,-7,-39,5,-39,4,-10,13,0);
  for(let i=-2;i<=2;i++){
   line("#6c4e2b",4,0,-16,i*12,-42);
   line("#574322",.8,i*10,-42,i*10-2,-9);
   cloud(i*13,-43+abs(i)*4,17)
  }
  cloud(-3,-53,22)
 }
 c.restore()
}
const road=v=>mid+sin(v*.026)*6;
function glow(x,y,r,f){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+"00");dot(g,x,y,r)}

function land(){
 seed=17;
 c=bg.getContext("2d");
 c.setTransform(D,0,0,D,0,A*D);
 const E=M+B;
 box(grad(0,-A,0,125,night?"#132141":dusk?"#ec9865":"#89c7ce",night?"#7a8492":"#ffe4a5","#afad55"),0,-A,w,A+M);
 let sun=w*(night?.24:.16+.67*cl((hr-5)/14));
 glow(sun,31,60,night?"#b9daff77":"#fff3b8cd");
 dot(night?"#ffefc5":"#fff2ad",sun,31,14);
 for(let i=0;i<3;i++){
  let p=[0,120];
  for(let x=0;x<w+9;x+=8)p.push(x,45+i*16+11*sin(x*.03+i)+9*sin(x*.065)+rnd()*4);
  draw(["#85968f99","#58796ecc","#386052"][i],[...p,w,120])
 }
 box(grad(0,75,0,M,"#a2a852","#72863d","#536c36"),0,85,w,E);
 for(let i=0;i<w*E/60;i++){let x=rnd()*w,v=86+rnd()*(E-86);dot(i%2?"#f4df7433":"#153d2836",x,v,rnd()*5,1.3,-.32)}
 for(let i=0;i<80;i++)cloud(rnd()*w,84+rnd()*10,6+rnd()*10);
 for(let j=0;j<ceil(tasks.length/N)+1;j++){
  let v=base+j*pitch-19;
  if(v<M-80){line("#877039",34,0,v-8,w,v+8);line("#d6a764",29,0,v-8,w,v+8)}
 }
 for(let i=0;i<E;i++){let a=32*big+sin(i*.051)*4+rnd()*4;if(i>80)box(i%3?"#d9ac68":"#dbae69",road(i)-a,i,a*2,1.4)}
 for(let i=0;i<E*2;i++){let v=83+rnd()*(E-83);dot(i%2?"#77471d44":"#fff3ab77",road(v)+(rnd()-.5)*67*big,v,rnd()*3,.7)}
 for(let k=0;k<2;k++){
  let x=k?w-5:5;
  for(let v=110;v<M-40;v+=120){
   for(let i=0;i<11;i++){
    let u=x+rnd()*28-14;
    line("#40572b",2,x,v,u,v-56);
    for(let j=0;j<14;j++)dot(j%2?"#345329":"#75913c",u+rnd()*20-10,v-rnd()*42-23,6,1.5,rnd()*3)
   }
   tree(x+(k?-17:17),v+8,.85,true)
  }
 }
 let ax=w*.78,ay=M-160;
 if(tasks.length%N===0&&tasks.length){ax=w*.86;ay=M-95}
 at(ax,ay,min(1.35,w/420));
 dot("#375c42",0,0,81,59);
 dot(grad(0,-55,0,52,"#2f605b","#65a798","#b6c880"),0,0,77,54);
 for(let i=0;i<110;i++){
  let u=rnd()*125-64,v=rnd()*74-37;
  dot("#f7ecad77",u,v,rnd()*10,.6);
  if(i%5===0){dot("#38683e",u,v,6,2.6);dot("#90ac47",u,v-1,5,2);if(i%3)dot("#ffd1a5",u,v-3,2)}
 }
 c.restore();
 for(let i=0;i<10;i++){let v=ay+12+i*3;dot("#e8dd9b80",ax+sin(i)*6,v,9+rnd()*14,.7)}
 at(w-(w<500?-90:70),base+pitch*.5+20,w<500?.78:1.3);
 dot(shade,5,2,22,6);
 line(dark,3,0,-48,0,0);
 for(let i=0;i<75;i++){let x=rnd()*42-21;line(x>4?"#9a5b20":"#f3bc4c",2,x*.24,-39+rnd()*7,x,-5+rnd()*9)}
 c.restore();
 for(let x=38;x<w;x+=103)tree(x,96,.66,true);
 tree(mid,91,1.05);
 for(let x=8;x<w;x+=56){if(abs(x-mid)<48*big)continue;dot("#355333",x,M-60,36,14);cloud(x,M-67,23)}
 at(mid,M-62);
 for(let u of [-39,34]){box("#825033",u,-38,8,40);box("#eac583",u,-38,5,40)}
 box(dark,-45,-40,90,6);
 poly("#712f20",-52,-39,-39,-53,42,-53,54,-39);
 for(let i=-38;i<=40;i+=4)line("#d78143",1,i,-52,i*1.25,-39);
 c.restore();
 box(grad(0,M-71,0,M,"#1f2a1a00","#1f2a1a99"),0,M-71,w,71);box(grad(0,M,0,E+1,"#1f2a1a99","#1a1f16e0"),0,M,w,B+1);
 if(hr<9&&!night)box(grad(0,-A,0,212,"#ffefdb88","#fff8e000"),0,-A,w,A+212);
 if(night)box(grad(0,30,0,90,"#08184100","#0613409c"),0,30,w,E);
 else if(dusk)box("#ed782313",0,-A,w,A+E);
 c=ctx;
 rebuild=false
}
function layout(){
 if(!W)return;
 w=W-R;h=H-A-B;mid=w/2;
 const rong=w>=700;
 N=rong?tasks.length>8?6:4:2;
 let rows=max(1,ceil(tasks.length/N));
 base=rong?212:179;
 pitch=cl((h-base-(rong?178:162))/max(1,rows-1),rong?196:148,rong?270:206);
 M=max(h,ceil(base+(rows-1)*pitch+(rong?178:162)));
 unit=min(1.5,(w-78)/N/150,rong?pitch/138:pitch/157);
 big=rong?1.42:1;
 tasks.forEach((t,i)=>{let j=i%N;t.x=(j+.5)*(w-78*big)/N+(j>=N/2?78*big:0);t.y=base+floor(i/N)*pitch});
 y=cl(y,90,M-65);
 pan=cl(pan,0,M-h);to=cl(to,0,M-h);
 let b=ceil(w*D),d=ceil((A+M+B)*D);
 if(bg.A!==A||bg.width!==b||bg.height!==d||bg.rows!==rows||bg.full!==(tasks.length%N===0)){
  bg.width=b;bg.height=d;bg.A=A;bg.rows=rows;bg.full=tasks.length%N===0;rebuild=true
 }
 dirty=true
}
function resize(){
 let a=host.clientWidth||innerWidth,b=host.clientHeight||innerHeight,d=min(2,devicePixelRatio||1);
 if(a===W&&b===H&&d===D)return;
 W=a;H=b;D=d;
 canvas.width=W*D;canvas.height=H*D;
 rebuild=true;layout();place()
}
function place(){if(!W)return;let n=guests.length,k=min(58*big,(w-30)/max(1,n));guests.forEach((g,i)=>{g.x=mid+(i-(n-1)/2)*k;g.y=M-34;g.w=k});dirty=true}

function house(t){
 let {hinh:k,pct:p}=t,q=p??100,shop=k==="banve",well=k==="dongho",hut=k==="khac",high=k==="song",hall=k==="phieu",
 a=shop?46:hall?41:high||hut?23:36,b=high?15:20,z=high?44:28;
 at(t.x,t.y,unit);
 const P=(x,v,u=0)=>[.94*x-.7*v,.31*x+.44*v-u-24],
 Q=(f,x,v,d,e,u)=>poly(f,...P(x,v,u),...P(d,v,u),...P(d,e,u),...P(x,e,u)),
 beam=(x,v,h,X,V,H,l=2,f=dark)=>line(f,l,...P(x,v,h),...P(X,V,H));
 poly(shade,-46,-28,6,-53,66,-24,77,0,39,10,-27,-9);
 dot(shade,17,-14,55,17,.23);
 Q("#795235",-a-7,-b-5,a+7,b+7,-3);
 Q("#d4ac70",-a-7,-b-5,a+7,b+7,0);
 if(well){
  tree(-14,-16,.85);
  if(q<25)for(let i of [10,38])line(dark,3,i,-9,i,-16);
  if(q>=25){dot("#814e2b",24,-10,15,7);box("#b57a49",9,-22,30,12);dot("#ffdd91",24,-22,16,8);dot("#213d38",24,-22,12,5)}
  if(q>=50)line(dark,2,9,-20,9,-43,39,-43,39,-20);
  if(q>=75)line("#e3bb78",1,24,-43,24,-18);
  if(q===100)dot("#a66739",24,-19,4,5)
 }else{
  if(q>=25)Q("#9a8566",-a,-b,a,b,2);
  if(t.lift>0){
   Q("#c99552",-a,-b,a,b,3);
   Q("#754126",-14,-9,14,5,10);
   for(let x of [-12,12])beam(x,3,3,x,3,10);
   beam(-a,-b,z,a,-b,z,4,"#7f4126");
   dot(gold,-2,-37,3,2)
  }
  if(q>=75&&!high){
   poly("#a06636",...P(a,b),...P(a,-b),...P(a,-b,z),...P(a,0,z+17),...P(a,b,z));
   poly("#f1ce87",...P(-a,b),...P(a,b),...P(a,b,z),...P(-a,b,z))
  }
  for(let i=0;i<=3;i++){
   let x=a*(i*2/3-1);
   for(let v of [-b,b])beam(x,v,0,x,v,q<25?6:z,3,"#65371f");
   if(q>=25&&q<50)beam(x,b,0,x,b,z*.86,2,"#855034");
   if(q>=50){beam(x,-b,z,x,0,z+17);beam(x,0,z+17,x,b,z);beam(x,b,z,x,-b,z)}
   if(i<3&&q>=75){
    let u=x+a/3;
    beam(u,b,2,u,b,z-4,a*.42,dark);
    beam(u,b,3,u,b,z-8,a*.29,(t.den??night)?gold:t.den===false?"#2a1c1c":"#844222");
    beam(u,b,2,u,b,z-4,1,dark)
   }
  }
  if(q>=25){
   for(let j=0;j<3;j++)beam(-14,b+2*j,2,17,b+2*j,2,2,j%2?"#76563a":"#f1d5a2");
   beam(-a,b,3,a,b,3,1,"#ffde93")
  }
  if(q>=75){
   beam(-a,b,z-3,a,b,z-3,6,"#4c2417");
   beam(-a,b,z-5,a,b,z-5,1,"#d38a3e");
   if(t.den??night)glow(-12,-25,28,"#ffc03577")
  }
  if(q>=50)beam(-a,0,z+17,a,0,z+17,3);
  if(high&&q>=50){dot(gold,-6,-45,6,8);line(dark,2,-10,-45,-2,-45)}
  if(shop)for(let j=0;j<5;j++)beam(5,31,j*2,43,31,j*2,2,j%2?"#ad6833":"#ffd28a");
  if(q>50){
   c.save();
   c.translate(0,-t.lift);
   for(let side of [-1,1]){
    let l=-a-6,r=l+(2*a+12)*cl((q-50)/50),v=(b+6)*side,top=z+19,end=z-2;
    beam(l,v,end-2,r,v,end-2,5,dark);
    poly(side<0?"#813923":hut?"#cd8e36":grad(-32,-66,27,-21,"#e57b3f","#ad4225","#612918"),...P(l,0,top),...P(r,0,top),...P(r,v,end),...P(l,v,end));
    for(let x=l;x<r;x+=3)beam(x,0,top,x,v,end,1,side<0?"#502e22":hut?"#ffe08a":"#f78543");
    for(let j=1;j<=6;j++){let d=j/6;beam(l,v*d,top+(end-top)*d,r,v*d,top+(end-top)*d,.7,"#46201b88")}
   }
   beam(-a-6,0,z+19,-a-6+(2*a+12)*cl((q-50)/50),0,z+19,3,"#ffae5c");
   if(hall){
    beam(-a-7,0,z+21,a+7,0,z+21,5,"#663528");
    for(let x of [-a,0,a]){beam(x,0,z+21,x,0,z+28,4,"#e1ac61");beam(x-4,0,z+27,x+4,0,z+27,2,"#774331")}
    for(let x of [-28,27]){beam(x,b+5,0,x,b+5,z-3,4,"#8c2115");beam(x,b+5,0,x,b+5,4,6,"#e2bd84")}
   }
   c.restore()
  }
 }
 if(t.dang){
  person(-33,-2,false,.58);
  for(let j=0;j<6;j++){let d=(time*2+j/6)%1;dot(gold,-28+16*d,-6-10*sin(d*PI),1,.6)}
 }
 if(p===100&&!well&&t.den!==false)for(let j=0;j<5;j++){let d=(time*.23+j/5)%1;dot("#fff5dc55",25+9*d+3*sin(d*8),-61-25*d,2+4*d)}
 c.restore()
}
function person(x,v,mail,s=1){
 at(x,v,s);
 let d=sin(time*1.7+x)*1.3;
 dot(shade,5,0,13,3);
 line(dark,4,-4,-13,-4+d,0);
 line(dark,4,3,-13,5,0);
 c.translate(d,0);
 poly(mail?"#274652":"#8c4025",-5,-25,5,-25,8,-9,-7,-9);
 dot("#ca8550",0,-26,5,6);
 dot("#f3cc85",0,-30,13,4);
 poly("#ffe29a",-13,-30,0,-40,13,-30);
 if(mail){box("#df2817",1,-21,14,10);line(gold,1,1,-21,8,-16,15,-21)}
 c.restore()
}
function buffalo(){
 let s=min(1.12,w/374)*1.18*big,u=walk*8,b=rest*6;
 at(road(y),y,s);
 c.scale(face,1);
 dot(shade,3,2,29,6);
 at(-18,-11,.79);
 line("#613c24",3,-12,-3,23,20);
 poly("#a05b2c",-19,-8,6,-8,4,3,-16,3);
 for(let i=0;i<3;i++)box("#dfa45a",-19,-8+i*4,25,1);
 at(-12,3);
 c.rotate(-walk*3);
 for(let i=0;i<4;i++)line("#583525",1.5,8*cos(i*.79),8*sin(i*.79),-8*cos(i*.79),-8*sin(i*.79));
 c.strokeStyle="#613d21";c.lineWidth=2.5;
 c.beginPath();c.arc(0,0,8,0,7);c.stroke();
 c.restore();
 c.restore();
 c.translate(0,b+sin(u*2)*.85);
 let tail=sin(time*3)*4;
 line(dark,1.6,-13,-16,-21,-12,-23+tail,-5);
 dot(dark,-23+tail,-5,2,3);
 for(let i=0;i<4;i++){
  let x=(i%2?9:-10)+(i<2?3:-2),a=sin(u+(i===0||i===3?PI:0));
  line(i<2?"#282333":"#484450",4,x,-12,x+a*3,-b-max(0,a)*3)
 }
 dot(grad(0,-24,0,-3,"#92847c","#514c56","#292635"),0,-13,17,10);
 line("#eea84a",2,7,-22,5,-14,10,-6);
 dot(gold,9,-6,2);
 at(10+look*3,-16+rest*3+(mode==="nghe"?-4:0));
 c.rotate((look-1)*.32+sin(time*2)*.05+(mode==="loi"?.26:0));
 for(let i of [-1,1]){
  let a=i*(mode==="nghe"||delay>0?-.55:.25+sin(4*time+i)**9*.28);
  dot("#302933",i*10,-3,7,3.4,a);
  dot("#bb7d68",i*11,-3,4,1.6,a);
  line("#302528",3,i*5,-7,i*10,-10,i*12,-15);
  line("#ffe3a5",1.5,i*6,-8,i*10,-11,i*12,-15)
 }
 dot("#48414b",0,0,10,10);
 dot("#71636a",-2,-4,6,4);
 for(let i of [-1,1]){
  let blink=(time+2)%4.7<.14;
  dot("#170f1b",i*5,0,2.3,blink?.4:3);
  if(!blink)dot("white",i*5+.6,-1,.92)
 }
 dot("#c0917b",2,6,8,4.7);
 for(let i of [-1,1])dot(dark,2+i*3,5,1.1);
 let jaw=mode==="noi"?level*4:rest*(1+sin(time*5));
 dot(dark,2,9,3,.5+jaw);
 if(rest>.6)line("#81a537",1.5,4,9,13,8+jaw,17,4+jaw);
 c.restore();
 c.restore()
}
// chú ý: khách ở cổng > nhà đang dựng > tò mò; nhìn trước, đi sau; xong khách thì quay lại nhà đang dở
function brain(dt){
 let guest=guests.find(g=>!seen.has(g.id)),
 job=tasks.find(t=>t.id===back&&t.dang)||tasks.find(t=>t.id===focus)||tasks.find(t=>t.dang);
 if(!guest&&!job&&!slow.matches&&time>next&&tasks.length){curious=time+7;next=time+620}
 let dest=guest?M-68:job?job.y-19:time<curious&&tasks.length?tasks[0].y-19:90,
 key=guest?"g"+guest.id:job?"j"+job.id:"r"+dest;
 if(key!==goal){if(guest&&job)back=job.id;goal=key;delay=guest?.32:.19;arrive=0}
 delay-=dt;
 let dir=guest?guest.x:job?.x||mid+30;
 if(!guest||delay<.18)look+=((dir<mid?-1:1)*face-look)*min(1,dt*18);
 if(delay<=0&&mode!=="nghe")face=dir<mid?-1:1;
 let moving=abs(dest-y)>1;
 if(delay<=0&&mode!=="nghe"){
  if(moving){let d=cl(dest-y,-dt*85,dt*85);y+=d;walk+=abs(d)*.024;if(slow.matches)y=dest}
  else{arrive+=dt;if(guest&&arrive>2.4)for(let g of guests)seen.add(g.id);if(!guest)back=null}
 }
 rest+=((!moving&&dest===90&&mode==="nghi"?1:0)-rest)*min(1,dt*5);
 return moving&&mode!=="nghe"||delay>0
}
function render(){
 if(rebuild)land();
 c.setTransform(D,0,0,D,0,0);
 // trên và dưới vùng trống: kéo dài trời và đất cho liền tranh
 box(night?"#111d3a":"#2c3a20",0,0,W,H);
 c.save();
 c.translate(0,A-pan);
 c.drawImage(bg,0,-A,w,A+M+B);
 for(let t of tasks){
  if(t.y<pan-80||t.y>pan+h+180)continue;
  at(t.x,t.y+39);c.scale(1,.58);glow(0,0,98*max(1,unit),"#0c1915ed");c.restore();
  seed=99;house(t)
 }
 for(let g of guests){let d=slow.matches?0:cl(1-(performance.now()-g.born)/350);person(g.x,g.y+d*14,g.loai==="quyet",1.15*(big>1?1.25:1))}
 if(night)for(let i=0;i<32;i++){
  let x=w*(.5+.47*sin(i*84)),v=M*(.56+.4*cos(i*2))+sin(time+i)*4;
  dot("#fff57944",x,v,3);dot("#ffe879",x,v,1+sin(time+i)*.8)
 }
 buffalo();
 if(night){
  box("#0b1a4258",0,-A,w,A+M+B);
  for(let t of tasks)if(t.den===false){c.save();c.translate(t.x,t.y-14*unit);c.scale(1,.72);glow(0,0,82*unit,"#060d22c8");c.restore()}
  c.globalCompositeOperation="lighter";
  for(let t of tasks)if((t.pct??100)>=75&&t.hinh!=="dongho"&&t.den!==false)glow(t.x-6*unit,t.y-24*unit,(t.den?66:46)*unit,t.den?"#ffab3a99":"#ff9a2a66");
  glow(road(y)+12*big,y-20*big,30*big,"#ffb64a40");
  c.globalCompositeOperation="source-over"
 }
 c.restore()
}
function loop(n){
 if(paused||document.hidden)return;
 raf=requestAnimationFrame(loop);
 if(!dirty&&!touch&&n-last<48)return;
 let dt=min(.08,(n-last)/1000);
 last=n;idle+=dt;time+=dt;dirty=false;
 let date=new Date(),k=floor((hour??(date.getHours()+date.getMinutes()/60))*4)/4;
 if(k!==hr){hr=k;night=k<5.5||k>=18.25;dusk=!night&&(k>=16.5||k<6.25);rebuild=true}
 if(brain(dt))dirty=true;
 for(let t of tasks){ // mái nhà: lò xo, thả ra rơi về có nảy
  if(abs(t.goal-t.lift)+abs(t.v)<.1){t.lift=t.goal;t.v=0;continue}
  t.v+=((t.goal-t.lift)*(t.goal?420:300)-t.v*(t.goal?34:13))*dt;t.lift+=t.v*dt;
  if(t.lift<0){t.lift=0;if(t.v<-40)sound("go");t.v*=-.35}
  dirty=true
 }
 if(abs(to-pan)>.3){pan+=(to-pan)*min(1,dt*12);dirty=true}else pan=to;
 render()
}
function restart(){cancelAnimationFrame(raf);last=0;if(!paused&&!document.hidden)raf=requestAnimationFrame(loop)}

// ---- tay chạm
const point=e=>{let b=canvas.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top-A+pan]};
function cancel(){if(touch?.t)touch.t.goal=0;touch=null;dirty=true}
canvas.onpointerdown=e=>{
 if(touch||paused||e.button!==0||!e.isPrimary)return;
 let [x,v]=point(e),t,g;
 if(v<pan||v>pan+h||x>w)return;
 idle=0;
 g=guests.find(g=>abs(x-g.x)<max(22,g.w*.48)&&v>g.y-52&&v<g.y+34);
 let bull=!g&&hypot(x-road(y),v-y+14)<40*big;
 if(!g&&!bull)t=tasks.find(t=>abs(x-t.x)<68*unit&&v>t.y-82*unit&&v<t.y+72);
 touch={id:e.pointerId,x,v:e.clientY,base:pan,t,g,bull,start:performance.now(),dist:0};
 canvas.setPointerCapture(e.pointerId);dirty=true
};
canvas.onpointermove=e=>{
 let p=touch;if(!p||p.id!==e.pointerId)return;
 let [x]=point(e),d=e.clientY-p.v;
 p.dist=max(p.dist,hypot(x-p.x,d));
 if(p.dist<8)return;
 if(!p.kind)p.kind=p.t&&d<0&&(p.t.pct??100)>50&&p.t.hinh!=="dongho"?"roof":"pan";
 if(p.kind==="roof"){if(!p.up){p.up=1;sound("giay")}p.t.goal=52*Math.tanh(max(0,-d)/60)}
 else to=pan=cl(p.base-d,0,M-h);
 dirty=true
};
canvas.onpointerup=e=>{
 let p=touch;if(!p||p.id!==e.pointerId)return;
 let tap=p.dist<8&&performance.now()-p.start<600;
 cancel();
 if(!tap)return;
 if(p.g){emit("cho-mo",{id:p.g.id});sound("giay")}
 else if(p.bull){emit("avatar");sound("diem")}
 else if(p.t){emit("task",{id:p.t.id});sound("go")}
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(touch?.id===e.pointerId)cancel()};
canvas.addEventListener("wheel",e=>{if(M>h&&!paused){e.preventDefault();to=cl(to+e.deltaY,0,M-h);dirty=true}},{passive:false});

(window.MilKieu=window.MilKieu||{}).xom={
 canvas,
 setTasks(list){
  let old=new Map(tasks.map(t=>[t.id,t])),now=new Map(list.slice(0,18).map(t=>[t.id,t]));
  tasks=[...tasks.filter(t=>now.has(t.id)).map(t=>Object.assign(t,now.get(t.id))),...[...now.values()].filter(t=>!old.has(t.id)).map(t=>({...t,lift:0,v:0,goal:0}))];
  if(!tasks.some(t=>t.id===focus))focus=null;
  layout();place()
 },
 setCho(list){
  let old=new Map(guests.map(g=>[g.id,g]));
  guests=list.slice(0,6).map(g=>({born:performance.now(),...old.get(g.id),...g}));
  place()
 },
 setMode(m){if(m!==mode&&["nghi","lam","noi","nghe","loi"].includes(m)){mode=m;dirty=true}},
 setLevel(v){v=cl(+v||0);if(abs(v-level)>.03){level=v;dirty=true}},
 focus(id){id=tasks.some(t=>t.id===id)?id:null;if(id!==focus){focus=id;let t=tasks.find(t=>t.id===id);if(t)to=cl(t.y-h/2,0,M-h);dirty=true}},
 getPositions:()=>tasks.map(t=>{let v=t.y-pan;return{id:t.id,x:t.x,y:v+A,scale:1,size:9*unit,alpha:v<34||v+66>h?0:focus!=null&&focus!==t.id?.7:1}}),
 getCho:()=>guests.map(g=>({id:g.id,x:g.x,y:g.y+A-pan,w:g.w,alpha:g.y-pan<h?1:0})),
 getCore:()=>({x:road(y),y:y+A-pan-14,r:30}),
 setGio(v){hour=v;dirty=true},
 spin(){},
 setArea(t,b,r=0){t=Math.round(t);b=Math.round(b);r=Math.round(r);if(t===A&&b===B&&r===R)return;A=t;B=b;R=r;layout();place()},
 pause(v){v=!!v;if(v===paused)return;paused=v;restart()}
};
new ResizeObserver(resize).observe(host);
window.addEventListener("resize",resize);
document.addEventListener("visibilitychange",restart);
resize();restart();
})();
