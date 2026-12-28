// Bến sông: Mil là con cò trắng. Hai cách nhìn: hồ sơ Mil đang soi (setTasks), hoặc hợp đồng của công ty (setBen, số ở ben-hd.js): thuyền rời kè gần, qua 4 khúc sông để cập phố bên kia, đứng lâu quá thì dạt vào cát.
(()=>{
"use strict";
const host=document.getElementById("mc"),make=()=>document.createElement("canvas"),
 canvas=make(),bg=make(),ctx=canvas.getContext("2d"),rm=matchMedia("(prefers-reduced-motion: reduce)"),
 {min,max,abs,sin,cos,floor,ceil,hypot,PI}=Math,cl=(x,a=0,b=1)=>min(b,max(a,x)),
 send=(k,d={})=>window.dispatchEvent(new CustomEvent("mil-"+k,{detail:d})),
 sound=ten=>send("tieng",{ten}),gold="#ffda82",ink="#35232a",white="#fffbe8";
host.append(canvas);
canvas.style.cssText="display:block;width:100%;height:100%;touch-action:none;user-select:none";
let c=ctx,W,H,D,w,h,A=0,B=0,R=0,top,end,cols,rows,gap,limit,pan=0,to=0,post,
 zoom=1,seed,hour=null,hr,night,dusk,sun,lights=[],boats=[],lamps=[],waves=[],
 mode="nghi",level=0,focus=null,held=null,raf,paused=false,last=0,time=0,clock=0,dirty=true,build=true;
let song=null,doi=[],khuc=[],loc=-1,chon=null,mau=null;
const rand=()=>(seed=seed*16807%2147483647)/2147483647;
function at(x,y,s=1){c.save();c.translate(x,y);c.scale(s,s)}
function grad(y,v,...colors){let g=c.createLinearGradient(0,y,0,v);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
function box(f,x,y,a,b){c.fillStyle=f;c.fillRect(x,y,a,b)}
function oval(f,x,y,a,b=a,r=0){c.fillStyle=f;c.beginPath();c.ellipse(x,y,max(0,a),max(0,b),r,0,7);c.fill()}
function glow(x,y,r,f){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+"00");oval(g,x,y,r)}
function draw(f,l,p){
 c.beginPath();
 for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 if(l){c.lineWidth=l;c.strokeStyle=f;c.stroke()}else{c.fillStyle=f;c.fill()}
}
const poly=(f,...p)=>draw(f,0,p),line=(f,l,...p)=>draw(f,l,p);
function path(f,d,l=0){let p=new Path2D(d);if(l){c.lineWidth=l;c.strokeStyle=f;c.stroke(p)}else{c.fillStyle=f;c.fill(p)}}

function palm(x,y,s){
 at(x,y);
 c.scale(s,abs(s));
 for(let i=0;i<10;i++){
  let u=rand()*96-42,v=-rand()*55-24;
  for(let j=1;j<25;j++){
   let a=j/25,X=u*a,Y=v*a-26*sin(a*PI);
   line(night?i%2?"#102135":"#0a1826":i%2?"#24504a":"#46704b",2.7,X,Y,X+u*.09,Y+4+16*sin(a*PI))
  }
  line(night?"#243845":"#8f994f",1,0,0,u/2,v/2-26,u,v)
 }
 c.restore()
}
function town(x,y,s){
 at(x,y,s);
 let a=rand()*16+28,b=rand()>.55?29:43;
 box(night?"#ad683b":"#eeb654",-a,-b,2*a,b);
 box(night?"#513539":"#9c5737",a-11,-b,11,b);
 for(let i=-a+4;i<a-11;i+=13){
  box("#51322c",i,-18,10,18);
  box(night?gold:"#714338",i+1,-16,7,14);
  box(ink,i+4,-17,1,17);
  if(b>30){box(ink,i,-36,10,12);box(night?"#e99c44":"#555042",i+2,-34,6,8)}
 }
 for(let v of b>30?[-b,-20]:[-b]){
  poly("#432634",-a-6,v+3,a+6,v+3,a-4,v-9,-a+4,v-9);
  for(let j=-a+5;j<a-4;j+=3)line(night?"#814344":"#bc5737",1,j,v-9,j*1.13,v+1);
  line("#f49357",1,-a+3,v-9,a-3,v-9)
 }
 for(let i of [-a+3,a-13]){
  line(ink,.8,i,-18,i,-7);
  glow(i,-12,11,"#ff932399");
  oval("#e24024",i,-12,3.5,5);
  oval(gold,i,-12,1.7,4);
  lights.push([x+i*s,rand()*70+44])
 }
 c.restore()
}
function shore(){
 seed=93;lights=[];
 c=bg.getContext("2d");
 // nền vẽ thêm trời phía trên và bậc kè phía dưới cho liền cả màn
 const E=h+B;
 c.setTransform(D,0,0,D,0,A*D);
 c.lineJoin="round";c.lineCap="round";
 let sky=night?["#08152f","#435080","#ce8981"]:dusk?["#855685","#fa9564","#ffdd9e"]:["#63b7cf","#bbe3d9","#fff6c9"];
 box(grad(-A,top,...sky),0,-A,w,h);
 sun=w*.63;
 for(let i=0;i<w/2;i++){
  let x=rand()*w,v=rand()*(80+A)-A;
  if(night)oval("#fff9cb92",x,v,rand()*.9);else oval("#fff4c61c",x,v,rand()*44,rand()*2)
 }
 glow(sun,31,60,night?"#b8dfff88":"#ffe98ada");
 oval(night?"#fff9db":"#fff0ae",sun,31,15);
 for(let j=0;j<3;j++){
  let p=[0,top];
  for(let x=0;x<w+6;x+=5)p.push(x,top-41+j*13+10*sin(x*.021+j)+5*sin(x*.073)+rand()*4);
  draw((night?["#514663","#393958","#182c43"]:["#82939999","#698b87","#466e62"])[j],0,[...p,w,top])
 }
 for(let x=0;x<w+40;x+=59)if(abs(x-sun)>w*.1+10)town(x,top-5,.8+rand()*.33);
 box(night?"#17243b":"#87563f",0,top-7,w,7);
 for(let i=0;i<w;i+=15)box("#ffd79365",i,top-7,13,2);
 box(grad(top,h,...(night?["#493c53","#16334e","#081d32"]:dusk?["#f69c6e","#4b6572","#194052"]:["#9ebfae","#387e83","#174858"])),0,top,w,E-top);
 for(let j=0;j<top;j+=2){
  c.globalAlpha=.46*(1-j/top);
  c.drawImage(bg,0,(A+top-j-2)*D,w*D,2*D,rand()*7-3,top+j,w,2)
 }
 c.globalAlpha=1;
 for(let i=0;i<w*h/105;i++){let v=top+rand()*(h-top);oval(i%2?"#ffe8bd17":"#061d361c",rand()*w,v,rand()*15,.6)}
 if(w>700){
  palm(0,h-18,2.8);palm(w,h-17,-2.7);
  for(let j=0;j<56;j++){
   let x=j%2?w-rand()*130:rand()*130,y=end-rand()*75;
   oval("#124145",x,y,16,5);
   oval(night?"#285051":"#608858",x,y-2,14,4);
   if(j%5===0)for(let i=-2;i<=2;i++)oval("#ffc1aa",x+i*3,y-7,3,6,i*.47)
  }
 }
 let bridge=min(w*.31,225);
 for(let i=0;i<bridge;i+=22){let v=top+30-i*.31;line("#3e2d2b",4,i,v-13,i,v+14);line("#945c37",2,i-1,v-14,i-1,v+9)}
 for(let j of [-11,0,4])line(j===0?"#d79961":"#4d3131",j===-11?2:4,0,top+30+j,bridge,top+30+j-bridge*.31);
 at(w-9,top+67,min(1,w/480));
 line(ink,3,0,5,-47,-43,-100,-64);
 path("#563928","M-122 -2 Q-73 -103 -23 1 M-97 19 Q-76 -88 -52 -24",1.7);
 poly("#ffdf9066",-122,-2,-97,19,-23,1,-52,-24);
 for(let i=0;i<10;i++)line("#ffe6a550",.6,-122+2.5*i,-2+2*i,-52+3*i,-24+2.5*i);
 c.restore();
 if(song)bai();
 for(let i=0;end+i*20<E;i++){
  let y=end+i*20;
  box(grad(y,y+20,night?"#514657":"#af8560","#443939"),0,y,w,20);
  for(let x=-(i%4)*16;x<w;x+=55)box("#221e2c88",x,y,2,19);
  line("#ffe6b25c",1,0,y,w,y)
 }
 box(grad(end+30,E,"#140d1400","#140d14c8"),0,end+30,w,E-end-30);
 for(let x of [0,w]){palm(x,end+8,x?-.83:.83);palm(x,top+31,x?-.61:.57)}
 if(hr<9&&!night)box(grad(-A,top+58,"#ffecd591","#ffecd500"),0,-A,w,A+top+58);
 c=ctx;build=false
}
// ---- cảnh hợp đồng
function xep(){ // chia sông thành 4 khúc, khúc 1 sát kè; khúc nào nhiều thuyền mắc thì bãi cát lấn ra
 khuc=[];doi=[];if(!song||!W)return;
 let T=song.ds,n=[0,1,2,3].map(i=>T.filter(t=>t.k===i+1).length),q=n.map(a=>max(3.7,Math.sqrt(a))),S=q.reduce((a,b)=>a+b),y=end-4,big=w>700,ds=big?1.45:1,most=max(1,...[1,2,3,4].map(k=>T.filter(t=>t.k===k&&t.m>1).length));
 for(let i=0;i<4;i++){
  let hh=(end-top-40)*q[i]/S,ya=y-hh,L=T.filter(t=>t.k===i+1),ket=L.filter(t=>t.m>1).sort((a,b)=>a.ngay-b.ngay),di=L.filter(t=>t.m<2).sort((a,b)=>b.m-a.m||b.ngay-a.ngay),r=ket.length?(big?.15:.17)+(big?.3:.37)*ket.length/most:.05,x0=w*(1-r);
  khuc.push({i,ya,yb:y,x0,n:L.length,ket:ket.length});
  let dat=(D,xa,xb,ta,tb,phai)=>{if(!D.length)return;let a=max(18,xb-xa),b=max(14,tb-ta),c=max(1,min(D.length,Math.round(Math.sqrt(D.length*a/b*(big?.62:.86))))),m=ceil(D.length/c),u=a/c,v=b/m;
   D.forEach((t,j)=>{let e=j%c,f=floor(j/c),g=(f%2?.22:-.22)*u;seed=(t.hat*7919)%2147483646+1;for(let z=0;z<4;z++)rand();
    let px=phai?xb-(e+.5)*u+g*.6:xa+(e+.5)*u+g*.6;doi.push(Object.assign(t,{X:cl(px+(rand()-.5)*u*.26,xa+6,xb-6),Y:ta+(f+.72)*v+(rand()-.5)*v*.2,dx:0,dy:0,vx:0,vy:0,bob:0,vb:0,s:ds*cl(min(u/30,v/19)/ds,.62,1),ngh:rand()}))})};
  // sát bãi là thuyền chậm nhất, xa dần ra lòng sông là thuyền mới đi
  dat(di,big?w*.13:8,x0-(big?26:10),ya+(big?20:34),y-6,true);
  dat(ket,x0+(big?20:9),w-(big?70:5),ya+12,y-6,false);
  y=ya
 }
 doi.sort((a,b)=>a.Y-b.Y)
}
function bai(){
 for(let u of [...khuc].reverse()){
  if(!u.ket)continue;let hh=u.yb-u.ya,p=[],lop=(d,f)=>{let g=[w+4,u.ya+6-d*.4];for(let j=0;j<=26;j++){let t=j/26,a=sin(t*PI);g.push(u.x0-d+(1-Math.pow(a,.55))*(w-u.x0)*.55+4*sin(j*1.7+u.i*3)+3*sin(j*.8),u.ya+5-d*.35+t*(hh-8+d*.7))}g.push(w+4,u.yb-2+d*.35);draw(f,0,g)};
  seed=311+u.i*57;
  lop(13,night?"#9fb4c91f":"#e9f3dc3d");lop(7,night?"#5b5f7466":"#c9b98a88");lop(2,night?"#4b4a5c":"#b79a68");lop(-5,night?"#5d596a":dusk?"#d9a878":"#dcc18c");
  c.save();c.beginPath();c.rect(u.x0-4,u.ya,w,hh);c.clip();
  for(let i=0;i<(w-u.x0)*hh/70;i++){let t=rand(),x=u.x0+18+rand()*(w-u.x0),v=u.ya+16+t*(hh-26);if(x<u.x0+18+(1-Math.pow(sin(t*PI),.55))*(w-u.x0)*.55)continue;oval(i%3?(night?"#7a758433":"#f6e3b255"):(night?"#2f2f4266":"#9a7a4a44"),x,v,2+rand()*6,.7)}
  c.restore()
 }
}
// 4 dáng thuyền vẽ sẵn 1 lần rồi in ra nhiều chiếc cho nhẹ máy: đang trôi, chậm, mắc cạn, nằm bãi
function dungMau(){
 let giu=c;mau=[0,1,2,3].map(m=>{let v=make();v.width=v.height=96*D;c=v.getContext("2d");c.setTransform(D*1.6,0,0,D*1.6,48*D,64*D);c.lineJoin=c.lineCap="round";
  let cu=m===3,kho=m===2;
  oval(m<2?"#02192d59":"#3a28145c",1,m<2?1:2,18,m<2?3.4:3);
  if(m<2)for(let i=0;i<2;i++)line("#d8f3e555",.8,-16-i*4,2+i,-9-i*4,3+i);
  c.save();if(kho)c.rotate(.13);if(cu)c.rotate(-.17);
  path(cu?grad(-9,2,"#8d8376","#5d554e","#3b3634"):kho?grad(-9,2,"#a57a4a","#6b4030","#3a2723"):grad(-9,2,"#c98a48","#743828","#341f26"),"M-18 -7 Q-4 -3 19 -9.5 L13 -1.5 Q3 2.4 -13 -1Z");
  path(cu?"#b5aa98":"#f5be6c","M-17.6 -7 Q-4 -3 18.6 -9.4",1);
  if(!cu)path(kho?"#3b7470":"#26908a","M-15 -4.4 Q1 -.6 16 -6.4",1.3);
  if(cu){for(let i=-9;i<12;i+=5)line("#2c282a",.9,i,-4.6,i+1,.6);poly("#2a2527",-3,-3.4,4,-4,3,-.4,-1,0)}
  else{oval(white,14,-5.4,1.5,.9);oval(ink,14.3,-5.4,.7)}
  if(m===0){line("#4b3125",1.3,-1,-5,-1,-27);path("#fff0cd","M.4 -27 Q10 -22 13 -10 L.4 -10.5Z");path("#e9cf9b","M-2.2 -24 Q-9 -18 -10 -10.5 L-2.2 -10.5Z");line("#d9a45c",.7,.8,-18.5,10.5,-16.5)}
  if(m===1){line("#4b3125",1.3,-3,-5,-3,-22);path("#f3dcae","M-1.8 -13 Q5 -13 8 -8 L-1.8 -8.4Z");glow(-3,-22,10,"#ffb52bcc");oval("#ffe19a",-3,-22,2,2.6)}
  if(kho){path("#8a5a35","M-9 -7 Q-6 -15 0 -13 Q5 -11.6 6 -6.6Z");for(let i=0;i<4;i++)line("#c08a55",.6,-7+i*3.4,-7,-5+i*2.8,-12)}
  c.restore();
  if(cu){for(let [x,b] of [[-15,1],[-12,.7],[10,1],[13,.8],[16,.6]])for(let i=-1;i<2;i++)line(night?"#4d6a5a":i?"#7f9a4e":"#5f7f3f",.9,x,2.4,x+i*2.4,2.4-7*b)}
  return v});
 c=giu
}
function veDoi(){
 if(!mau)dungMau();
 // vạch giữa hai khúc: hàng cọc và phao
 for(let u of khuc){if(!u.i)continue;let y=u.yb;for(let x=w>700?w*.12:6;x<u.x0-14;x+=w>700?34:22){let z=y+sin(time*1.6+x)*.9;oval("#02192d44",x+1,z+2,3.4,1.2);oval("#d9502f",x,z-.6,2.4,2);oval("#ffe6c4",x-.4,z-1.4,1.1,.7)}}
 for(let t of doi){
  let tat=loc>=0&&t.vp!==loc,di=t.m<2,b=di?sin(time*1.5+t.X*.3+t.Y)*1.1+t.bob:0,z=t.s*(chon===t.id?1.22:1),S=60*z;
  c.globalAlpha=tat?.13:1;
  c.save();c.translate(t.X+(di?sin(time*.35+t.ngh*9)*2.2:0),t.Y+b);if(t.ngh>.5&&!di)c.scale(-1,1);if(di)c.rotate(.03*sin(time*1.2+t.X));else c.rotate((t.ngh-.5)*.16);
  if(chon===t.id)glow(0,-8*z,30*z,"#ffd97ad0");
  c.drawImage(mau[t.m],-S/2,-S*2/3,S,S);
  if(t.xong){line("#5a4636",.9*z,-9*z,-4*z,-9*z,-19*z);path("#fbf7ea",`M${-9*z} ${-19*z} q${4*z} ${-1.6+sin(time*3+t.X)} ${8*z} 0 v${5*z} q${-4*z} ${1.4} ${-8*z} 0Z`)}
  c.restore()
 }
 c.globalAlpha=1
}
function veXong(){ // tháng này cập phố bên kia
 let n=song.xong;if(!n)return;let a=w*.36,b=w-14,m=min(n,w>700?40:16);
 for(let i=0;i<m;i++){let x=a+(b-a)*(i+.5)/m,y=top+17+(i%2)*6+sin(time*1.3+i)*.7;poly("#4a2c24",x-6,y-2,x+7,y-3,x+4,y+1,x-4,y+1);poly("#fff3d2",x,y-13,x+6,y-3.4,x,y-3.4);poly("#edd3a0",x-1,y-11,x-5,y-3.2,x-1,y-3.2)}
}
function ripple(x,y){if(rm.matches)return;waves.push({x,y,t:clock});if(waves.length>9)waves.shift()}
function water(){
 seed=61;
 waves=waves.filter(a=>clock-a.t<2.6);
 for(let i=0;i<195;i++){
  let v=top+rand()*(end-top),x=(rand()*(w+66)+time*10)%(w+66)-33;
  oval("#defaf840",x,v,2+rand()*13,.5+.25*sin(i+time*3))
 }
 if(night||dusk)for(let [x,l] of lights)for(let j=1;j<l;j+=3){
  c.globalAlpha=(1-j/l)*.78;
  oval(j%2?gold:"#ff7642",x+sin(j+time*3)*4,top+j,2+rand()*6,1)
 }
 c.globalAlpha=1;
 for(let j=1;j<end-top;j+=2){
  let v=top+j,z=0;
  for(let a of waves){let d=hypot(sun-a.x,(v-a.y)*2)-(clock-a.t)*91;z+=sin(d*.27)*24*cl(1-abs(d)/65)}
  let m=1-j/(end-top);
  c.globalAlpha=m*(.3+rand()*.57);
  let lun=max(0,225-(j-43)**2);
  oval(night?"#fff8ce":"#fff1ab",sun+z+sin(time*2+j)*4+(rand()-.5)*(lun?4:36),v,lun?Math.sqrt(lun):rand()*16,.98)
 }
 c.globalAlpha=1;
 for(let a of waves)for(let i=0;i<3;i++){
  let t=clock-a.t-i*.13;
  if(t<=0)continue;
  c.strokeStyle="#d6fff2";
  c.globalAlpha=cl(.72-t*.33);
  c.lineWidth=1.5;
  c.beginPath();c.ellipse(a.x,a.y,t*91,t*43,0,0,7);c.stroke()
 }
 c.globalAlpha=1
}
function place(){
 if(!W)return;
 let d=min(88,(w-8)/max(1,lamps.length));
 lamps.forEach((g,i)=>{g.x=w/2+(i-(lamps.length-1)/2)*d;g.y=end+12;g.w=d})
}
function layout(){
 if(!W)return;
 w=W-R;h=H-A-B;
 top=100;end=h-62;
 cols=max(1,min(6,floor(w/164)));
 rows=max(1,ceil(boats.length/cols));
 gap=cl((end-top-9)/rows,142,192);
 limit=max(0,rows*gap+9-(end-top));
 to=cl(to,0,limit);pan=cl(pan,0,limit);
 zoom=cl(w/840,1,rows>1?min(1.44,(gap-70)/70):1.44);
 let roof=top+69+max(0,end-top-rows*gap-9)*.38;
 boats.forEach((t,i)=>{
  let j=i%cols,n=min(cols,boats.length-floor(i/cols)*cols),cell=w/n;
  t.X=cell*(j+.5)+min(21,(cell-144)*.35)*sin(i*2.7-1);
  t.Y=roof+floor(i/cols)*gap+(j%2?1:-1)*min(16,(gap-140)/2);
  if(rows===1&&n>1)t.Y+=j%2?min(115,h*.16):-34;
  if(rows>1)t.Y=min(t.Y,end+limit-70)
 });
 post={x:w*.84,y:end-31};
 if(boats.length&&abs(boats[boats.length-1].X-post.x)<84)post.x=w*.5;
 xep();
 place();
 let a=ceil(w*D),b=ceil(H*D);
 if(bg.width!==a||bg.height!==b||bg.A!==A){bg.width=a;bg.height=b;bg.A=A;build=true}
 dirty=true
}
function resize(){
 let a=host.clientWidth||innerWidth,b=host.clientHeight||innerHeight,d=min(2,devicePixelRatio||1);
 if(a===W&&b===H&&d===D)return;
 W=a;H=b;D=d;mau=null;
 canvas.width=a*d;canvas.height=b*d;
 build=true;layout()
}
const pos=t=>({x:t.X+t.dx,y:t.Y+t.dy-pan+sin(time*1.7+t.X)*1.6+t.bob});
function boat(t){
 let {x,y}=pos(t),k=t.hinh,q=cl((t.pct??0)/100),round=k==="phieu",buoy=k==="dongho";
 at(x,y,zoom);
 c.rotate(.035*sin(time+t.X)+cl(t.vx*.0003,-.18,.18));
 oval("#02192d66",2,-2,round?30:51,8);
 if(t.dang&&!buoy)for(let i=0;i<4;i++){
  let u=(time*.8+i/4)%1;
  c.globalAlpha=1-u;
  line("#bfe8d8",1,-35-u*37,-7-u*6,-26,-2,-38-u*38,4+u*8)
 }
 c.globalAlpha=1;
 if(buoy){
  oval("#a63f2b",0,-8,19,8);
  box(gold,-14,-13,28,4);
  line(ink,4,-9,-13,0,-44,9,-13);
  box("#a33c29",-7,-48,14,14);
  box(white,-5,-46,10,9);
  glow(0,-41,24,"#ffb52ba6")
 }else if(round){
  oval("#90502a",0,-16,30,17);
  for(let i=0;i<5;i++)oval("#d69b52",0,-15-i*2,28+i*.6,8);
  oval("#492e2b",0,-24,29,7);
  for(let i=-24;i<25;i+=4)line("#814227",.7,i,-18,i*.8,-6);
  line("#65372b",2,-30,-21,-9,-40)
 }else{
  path(grad(-25,0,"#c48546","#703427","#341f26"),"M-55 -22 Q-11 -10 57 -29 L39 -6 Q10 6 -41 -5Z");
  path("#f5be6c","M-54 -22 Q-10 -10 56 -29",2);
  path("#26908a","M-47 -14 Q4 -3 48 -20",3);
  oval(white,42,-16,4,2);
  oval(ink,43,-16,1.7);
  if(k==="nha"||k==="banve"){
   box("#734325",-30,-35,33,14);
   for(let i=-27;i<4;i+=9)box("#312831",i,-34,6,12);
   if(k==="nha")poly("#b64726",-36,-34,-23,-49,1,-49,11,-34);
   else path("#e2b56a","M-36 -27 Q-31 -56 -6 -43 Q3 -38 7 -27Z");
   for(let i=0;i<5;i++)line("#f2cd80",1,-23+i*5,-45,-31+i*8,-34)
  }
  if(k==="song"){
   line(ink,3,-20,-21,-20,-48,3,-48,3,-20);
   oval(gold,-9,-36,7,9);
   box("#eea634",-18,-32,18,3);
   oval(ink,-9,-27,2)
  }
 }
 for(let j=0;j<ceil(q*6);j++){
  let u=round?-12:buoy?-22:6,v=(round?-25:-21)-j*3;
  box(round?j%2?"#923725":"#216367":j%2?"#f4c477":"#a46432",u,v-3,24,3);
  if(k==="banve"){box("#f2dfaa",u,v-4,21,3);oval(white,u+21,v-2,2)}
  if(k==="nha")oval("#663c28",u+22,v-2,1.5)
 }
 if(q===1){
  line(ink,1.6,12,-24,12,-67);
  path("#ffe6af","M13 -66 Q36 -56 45 -32 L13 -38Z");
  line("#d9924c",1,14,-57,33,-44,14,-48)
 }
 if(t.dang&&!buoy){
  let u=sin(time*3)*6;
  line("#553526",2,-23+u,-34,-49-u,0);
  oval("#244654",-31,-27,6,10);
  oval("#d89357",-30,-39,4);
  poly(gold,-42,-40,-31,-50,-20,-40)
 }
 c.restore()
}
function lantern(g){
 let d=rm.matches?0:cl(1-(clock-g.start)/1.2),red=g.loai==="quyet";
 at(g.x+sin(PI*d)*8,g.y-19*d+sin(time*2+g.x),min(1.2,zoom));
 glow(0,-10,32,red?"#ff421888":"#ffc92d77");
 for(let i=-2;i<=2;i++)oval(red?"#eb372b":"#ef9b22",i*5,-9,6,11,i*.47);
 oval(gold,0,-10,6,9);
 oval(white,0,-17,2,5);
 line("#ffcf72",2,-12,-2,12,-2);
 c.restore()
}
// cò: khách ở bến > thuyền đang chạy > đứng cọc; quay cổ nhìn trước, nhún, rồi bay
let bird={x:0,y:0},origin,target=null,resume=null,stage="stay",age=0,duration=0,side=-1;
function perch(t){
 if(!t)return post;
 if(t.lamp)return{x:t.x,y:end-4};
 if(t.ngh!==undefined)return{x:cl(t.X+22*t.s,22,w-20),y:t.Y-2};
 let {x,y}=pos(t),off=t.hinh==="phieu"?27:t.hinh==="dongho"?12:46;
 return{x:cl(x+off*zoom,22,w-20),y:y-(t.hinh==="dongho"?12:24)*zoom}
}
function think(dt){
 if(!bird.x)bird={...post};
 let g=lamps.find(a=>!a.seen&&clock-a.start>.2),chT=chon&&doi.find(t=>t.id===chon),
 job=boats.find(t=>t===resume&&t.dang)||boats.find(t=>t.id===focus)||boats.find(t=>t.dang),
 next=g||chT||job||null;
 if(next&&!next.lamp&&(pos(next).y<top+30||pos(next).y>end))next=null;
 if(next!==target){
  if(g&&!target?.lamp)resume=target;
  target=next;age=0;stage="watch";origin={...bird}
 }
 age+=dt;
 let b=perch(target);
 if(stage==="watch"){
  side=b.x>=bird.x?1:-1;
  if(age>.42||rm.matches){duration=cl(hypot(b.x-bird.x,b.y-bird.y)/245,.58,2.9);stage="fly";age=0}
 }
 if(stage==="fly"){
  let p=rm.matches?1:cl(age/duration),u=p*p*(3-2*p);
  bird.x=origin.x+(b.x-origin.x)*u;
  bird.y=origin.y+(b.y-origin.y)*u-min(78,max(0,min(b.y,origin.y)-72))*sin(PI*p);
  if(p===1){stage="stay";age=0;side=b.x<45?1:-1;if(target)ripple(b.x,b.y+13)}
 }
 if(stage==="stay"){
  bird={...b};
  if(target?.lamp&&age>2.3)target.seen=true;
  if(!target?.lamp)resume=null
 }
 return stage!=="stay"
}
// đường cong nhiều điểm, thuôn dần: dùng cho cổ và lông
function curve(f,l,p,l2=l){
 let n=26,[a,b,u,v,q,r,x,y]=p,X=a,Y=b;
 c.strokeStyle=f;
 for(let i=1;i<=n;i++){
  let t=i/n,k=1-t,e=k*k*k*a+3*k*k*t*u+3*k*t*t*q+t*t*t*x,g=k*k*k*b+3*k*k*t*v+3*k*t*t*r+t*t*t*y;
  c.lineWidth=l+(l2-l)*t;c.beginPath();c.moveTo(X,Y);c.lineTo(e,g);c.stroke();X=e;Y=g
 }
}
let neck={x:14,y:-52,r:0};
function heron(dt){
 let fly=stage==="fly",watch=stage==="watch",listen=mode==="nghe",
 preen=!target&&!fly&&age>6&&time%19>16&&!listen,
 crouch=watch&&age>.24?cl((age-.24)*6):0,
 f=fly?sin(clock*11):0,shade=night?"#b9c4dc":"#e3e0d2",body=night?"#dfe6f5":white;
 // đầu là nơi để ý: mỗi trạng thái một chỗ, đi tới bằng lò xo mềm nên luôn quay trước thân
 let hx=13,hy=-55,hr=.06*sin(time*.9);
 if(fly){hx=22;hy=-27+f*1.5;hr=.08}
 else if(listen){hx=6;hy=-66;hr=-.38}
 else if(watch){hx=19;hy=-56;hr=.12}
 else if(preen){hx=-5+2*sin(time*7);hy=-31;hr=2.2}
 else if(target&&!target.lamp){let u=time%6;hx=24;hy=u<4?-34+3*sin(time*2.2):-50;hr=u<4?.72:.1}
 else if(target){hx=21;hy=-44;hr=.45}
 else if(mode==="loi"){hx=9;hy=-42;hr=.3}
 let e=1-Math.exp(-dt*9);
 neck.x+=(hx-neck.x)*e;neck.y+=(hy-neck.y)*e;neck.r+=(hr-neck.r)*e;
 if(!target&&stage==="stay"){ // cọc tre của nó
  at(post.x,post.y,zoom);
  oval("#02192d66",3,24,13,4);
  for(let i of [-6,0,6]){line("#4c3a2a",5,i,i?4:0,i*1.25,26);line("#b9965a",2,i-1,i?4:0,i*1.25-1,26)}
  line("#e0c083",3,-9,8,9,8);
  c.restore()
 }
 at(bird.x,bird.y,1.12*zoom);
 c.scale(side,1);
 c.lineCap="round";c.lineJoin="round";
 if(!fly)oval("#09192855",0,1,13,3);
 let up=crouch*5;
 // chân
 if(fly){line("#c59853",1.7,-6,-19,-20,-15,-34,-13);line("#a87f42",1.7,-5,-18,-20,-12,-33,-10)}
 else{
  let lift=!target&&mode==="nghi"&&age>4&&!listen&&!preen;
  line("#b98d4b",1.8,2,-19+up,3,-9+up*.4,1,0);line("#b98d4b",1.6,1,0,6,1.2);line("#b98d4b",1.6,1,0,-3,1);
  if(lift)line("#c9a05c",1.8,-3,-19,2,-13,-3,-10);
  else{line("#c9a05c",1.8,-3,-19+up,-4,-9+up*.4,-4,0);line("#c9a05c",1.6,-4,0,1,1.2)}
 }
 c.translate(0,up);
 // cánh xa
 if(fly){c.save();c.translate(1,-24);c.rotate(-.12);c.fillStyle=shade;c.beginPath();c.moveTo(8,0);c.quadraticCurveTo(2,-26*f-6,-14,-40*f-4);c.quadraticCurveTo(-22,-20*f,-16,3);c.fill();c.restore()}
 // đuôi, thân
 c.fillStyle=shade;c.beginPath();c.moveTo(-10,-26);c.quadraticCurveTo(-22,-20,-27,-13);c.quadraticCurveTo(-16,-13,-6,-15);c.fill();
 c.fillStyle=body;c.beginPath();c.moveTo(-16,-19);c.quadraticCurveTo(-11,-33,4,-31);c.quadraticCurveTo(13,-29,11,-21);c.quadraticCurveTo(4,-13,-16,-19);c.fill();
 // cổ chữ S
 let nx=neck.x,ny=neck.y,s=fly?0:cl((-ny-28)/30);
 curve(shade,6.4,[7,-23,17,-29+s*4,-4+s*2,ny+15*s,nx-1,ny+1.6],3.6);
 curve(body,5.4,[6,-25,16,-31+s*4,-5+s*2,ny+14*s,nx-1,ny+.6],3.4);
 // lông ngực phất nhẹ
 for(let i=0;i<4;i++)curve(body,.9,[8,-22,12,-18,10+i,-14+i,8+i*1.5+sin(time*2+i),-10+i*1.2]);
 // đầu, mào, mỏ
 c.save();c.translate(nx,ny);c.rotate(neck.r);
 let open=mode==="noi"?level*.34:0,puff=mode==="loi"?1.5:1;
 for(let i=0;i<3;i++)curve(body,1.1*puff,[-2,-1,-7,-2-i,-11*puff,1+i*(listen?-3:1.6),-15*puff,5+i*2-(listen||mode==="loi"?9:0)+sin(time*2.4+i)]);
 oval(body,0,0,4.6,3.7);
 c.fillStyle="#e7a43c";
 c.save();c.rotate(-open*.5);c.beginPath();c.moveTo(3,-1.9);c.lineTo(20,.6);c.lineTo(3,.6);c.fill();c.restore();
 c.save();c.rotate(open);c.fillStyle="#c97f2b";c.beginPath();c.moveTo(3,.4);c.lineTo(18,.9);c.lineTo(3,2);c.fill();c.restore();
 oval("#7fb4a0",2.6,-.5,2.1,1.3);
 let blink=(time+1.3)%5.3<.13;
 if(blink)line(ink,.9,.6,-.7,3,-.7);else{oval("#ffe07a",1.7,-.8,1.5);oval("#1c1420",2,-.8,.85)}
 c.restore();
 // cánh gần
 if(fly){
  c.fillStyle=body;c.beginPath();c.moveTo(9,-26);
  c.quadraticCurveTo(4,-30-30*f,-15,-32-46*f);c.quadraticCurveTo(-24,-22-24*f,-17,-19);c.fill();
  for(let i=0;i<5;i++)curve(shade,1,[-2-i*2.6,-24,-6-i*2.6,-28-12*f,-10-i*2,-30-24*f,-12-i*2.2,-29-(40-i*4)*f],.6)
 }else{
  let w=preen?.12*sin(time*7):mode==="loi"?-.14:0;
  c.save();c.translate(4,-28);c.rotate(w);
  c.fillStyle=night?"#cfd8ec":"#f3efe0";c.beginPath();c.moveTo(3,1);c.quadraticCurveTo(-10,-5,-24,11);c.quadraticCurveTo(-8,16,3,8);c.fill();
  for(let i=0;i<4;i++)curve(shade,1,[0-i*2,3+i*1.6,-8,3+i*2,-14,7+i*1.6,-21+i*1.6,11+i*.7],.5);
  c.restore()
 }
 c.restore()
}

function render(dt){
 if(build)shore();
 c.setTransform(D,0,0,D,0,0);
 box("#17120f",0,0,W,H);
 c.save();
 c.translate(0,A);
 c.drawImage(bg,0,-A,w,H);
 c.save();
 c.beginPath();c.rect(0,top,w,end-top);c.clip();
 water();
 c.restore();
 c.save();
 c.beginPath();c.rect(0,limit?top+4:0,w,limit?end-top-4:h);c.clip();
 for(let t of [...boats].sort((a,b)=>a.Y+a.dy-b.Y-b.dy)){
  let {x,y}=pos(t);
  if(y<top-10||y>end+90)continue;
  at(x,y+42*zoom);c.scale(1,.5);glow(0,0,92*zoom,"#03111fc0");c.restore();
  boat(t)
 }
 if(song){veXong();veDoi()}
 c.restore();
 lamps.forEach(lantern);
 heron(dt);
 c.restore()
}
function loop(n){
 if(paused||document.hidden)return;
 raf=requestAnimationFrame(loop);
 if(!dirty&&!held&&n-last<48)return;
 let dt=min(.07,(n-last)/1000);
 last=n;clock+=dt;if(!rm.matches)time+=dt;dirty=waves.length>0;
 let d=new Date(),k=floor((hour??(d.getHours()+d.getMinutes()/60))*4)/4;
 if(k!==hr){hr=k;mau=null;night=k<5.5||k>=18.25;dusk=!night&&(k>=16.5||k<6.25);build=true}
 if(think(dt))dirty=true;
 for(let t of boats){ // dây neo kéo về từ từ, sóng làm thuyền dập dềnh
  if(held?.boat!==t){
   t.vx+=(-t.dx*9-t.vx*3)*dt;t.vy+=(-t.dy*9-t.vy*3)*dt;
   t.dx+=t.vx*dt;t.dy+=t.vy*dt
  }
  let f=0,{x,y}=pos(t);
  for(let a of waves){let g=hypot(x-a.x,(y-a.y)*2)-(clock-a.t)*91;f+=cos(g*.09)*cl(1-abs(g)/46)*cl(1.6-(clock-a.t)*.6)*160}
  t.vb+=(f-t.bob*60-t.vb*5)*dt;t.bob+=t.vb*dt;
  if(abs(t.dx)+abs(t.dy)+abs(t.vx)+abs(t.vb)>.6)dirty=true
 }
 if(abs(to-pan)>.3){pan+=(to-pan)*min(1,dt*12);dirty=true}else pan=to;
 render(dt)
}
function restart(){cancelAnimationFrame(raf);last=0;held=null;if(!paused&&!document.hidden)raf=requestAnimationFrame(loop)}

// ---- tay chạm
const point=e=>{let b=canvas.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top-A]};
canvas.onpointerdown=e=>{
 if(held||paused||e.button!==0||!e.isPrimary)return;
 let [x,y]=point(e);
 if(x>w||y<0||y>h+20)return;
 let mil=hypot(x-bird.x,y-bird.y+28*zoom)<34*zoom,
 lamp=!mil&&lamps.find(g=>abs(x-g.x)<max(22,g.w*.48)&&y>g.y-42&&y<g.y+34),
 ch=!mil&&!lamp&&song&&y<end&&doi.filter(t=>loc<0||t.vp===loc).map(t=>[t,hypot(t.X-x,(t.Y-8*t.s-y)*1.15)]).sort((a,b)=>a[1]-b[1])[0],
 boat=!mil&&!lamp&&[...boats].reverse().find(t=>{let p=pos(t);return p.y>top&&abs(x-p.x)<58*zoom&&y>p.y-56*zoom&&y<p.y+74});
 canvas.setPointerCapture(e.pointerId);
 held={id:e.pointerId,x,y,ch:ch&&ch[1]<26?ch[0]:null,mil,lamp,boat,pan,dx:boat?.dx||0,dy:boat?.dy||0,moved:false,t:performance.now()};
 if(!mil&&!lamp&&!boat&&y>=top&&y<end)ripple(x,y);
 dirty=true
};
canvas.onpointermove=e=>{
 let p=held;if(!p||p.id!==e.pointerId)return;
 let [x,y]=point(e),u=x-p.x,v=y-p.y;
 if(hypot(u,v)>8)p.moved=true;
 if(!p.moved)return;
 if(p.boat&&!(limit&&abs(v)>abs(u)*1.6&&!p.drag)){
  p.drag=1;let t=p.boat;
  t.dx=cl(p.dx+u,34-t.X,w-34-t.X);t.dy=cl(p.dy+v,top+42-t.Y+pan,end-10-t.Y+pan);t.vx=t.vy=0;
  if(clock-(p.r||0)>.16){ripple(x,min(end,pos(t).y));p.r=clock}
 }else if(!p.mil&&!p.lamp)to=pan=cl(p.pan-v,0,limit);
 dirty=true
};
canvas.onpointerup=e=>{
 let p=held;if(!p||p.id!==e.pointerId)return;
 held=null;dirty=true;
 if(p.moved||performance.now()-p.t>600){if(p.drag)sound("giay");return}
 if(p.mil){send("avatar");sound("diem")}
 else if(p.lamp){send("cho-mo",{id:p.lamp.id});sound("diem")}
 else if(p.ch){chon=p.ch.id;ripple(p.ch.X,p.ch.Y);send("ben",{id:p.ch.id});sound("go")}
 else if(p.boat){let q=pos(p.boat);ripple(q.x,q.y);send("task",{id:p.boat.id});sound("go")}
};
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(held?.id===e.pointerId){held=null;dirty=true}};
canvas.addEventListener("wheel",e=>{if(limit&&!paused){e.preventDefault();to=cl(to+e.deltaY,0,limit);dirty=true}},{passive:false});

(window.MilKieu=window.MilKieu||{}).ben={
 canvas,
 setTasks(list){
  let old=new Map(boats.map(t=>[t.id,t])),now=new Map(list.slice(0,12).map(t=>[t.id,t]));
  boats=[...boats.filter(t=>now.has(t.id)).map(t=>Object.assign(t,now.get(t.id))),...[...now.values()].filter(t=>!old.has(t.id)).map(t=>({...t,dx:0,dy:0,vx:0,vy:0,bob:0,vb:0}))];
  if(target&&!target.lamp&&!boats.includes(target)&&!doi.includes(target))target=null;
  if(!boats.some(t=>t.id===focus))focus=null;
  layout()
 },
 setCho(list){
  let old=new Map(lamps.map(g=>[g.id,g]));
  lamps=list.slice(0,6).map(g=>Object.assign(old.get(g.id)||{lamp:true,start:clock},g));
  if(target?.lamp&&!lamps.includes(target))target=null;
  place();dirty=true
 },
 // o: {ds:[{id,k:1..4,m:0..3,ngay,vp,xong,hat}],xong:số}, null là về cảnh hồ sơ
 setBen(o){song=o;chon=null;if(target&&!boats.includes(target)&&!target.lamp)target=null;build=true;layout()},
 locBen(v){loc=v;if(chon&&!doi.some(t=>t.id===chon&&(v<0||t.vp===v)))chon=null;dirty=true},
 chonBen(id){chon=id||null;dirty=true},
 getKhuc:()=>khuc.map(u=>({i:u.i,x:w>700?16:10,y:u.ya+A,b:u.yb+A,x0:u.x0,n:u.n,ket:u.ket})),getVung:()=>({top:top+A,end:end+A,w,A,toi:!!(night||dusk)}),
 setMode(m){if(m!==mode&&["nghi","lam","noi","nghe","loi"].includes(m)){mode=m;dirty=true}},
 setLevel(v){v=cl(+v||0);if(abs(v-level)>.03){level=v;dirty=true}},
 focus(id){id=boats.some(t=>t.id===id)?id:null;if(id===focus)return;focus=id;let t=boats.find(t=>t.id===id);if(t)to=cl(t.Y-h/2,0,limit);dirty=true},
 getPositions:()=>boats.map(t=>{let {x,y}=pos(t);return{id:t.id,x,y:y+A,scale:1,size:9*zoom,alpha:y<top+20||y+66>end+16?0:focus!=null&&focus!==t.id?.7:1}}),
 getCho:()=>lamps.map(g=>({id:g.id,x:g.x,y:g.y+A+2,w:g.w})),
 getCore:()=>({x:bird.x,y:bird.y+A-28*zoom,r:30*zoom}),
 setGio(v){hour=v;dirty=true},
 spin(){},
 setArea(t,b,r=0){t=Math.round(t);b=Math.round(b);r=Math.round(r);if(t===A&&b===B&&r===R)return;A=t;B=b;R=r;build=true;layout()},
 pause(v){v=!!v;if(v===paused)return;paused=v;restart()}
};
new ResizeObserver(resize).observe(host);
window.addEventListener("resize",resize);
document.addEventListener("visibilitychange",restart);
resize();restart();
})();
