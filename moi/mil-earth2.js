// Lớp tổng quan của Earth, hình do ChatGPT vẽ
(() => {
  "use strict";
  const {min,max,sin,cos,PI,sqrt,abs} = Math, tau = 2*PI;
  const unit = x => max(0,min(1,x));
  const mix = (a,b,t) => a+(b-a)*t;

  // CSS pixels. bottom is the last usable y. Text starts at (14,14).
  // Preview: Earth shader gain .54 portrait / .32 landscape. Host draws sat and HTML.
  function layout(K,n) {
    const W=K.W, X=W/2, H=K.bottom-K.top, p=K.portrait || W<820;
    const rows=p && n>2 ? 2 : 1, cols=rows===2 ? 2 : n;
    const s=min(p?44:65,H*(rows===2?.055:.09));
    const title={x:X,y:K.top+6};
    const sat={x:X,y:title.y+59+s,s};
    const gap=p?16:32, w=min(358,(W-(p?36:112)-gap*(cols-1))/cols);
    const start=sat.y+s+H*(rows===2?.048:.117);
    const h=max(138,min(rows===2?184:p?221:197,(K.bottom-start-H*.15-24*(rows-1))/rows));
    const r=W*(p?1.08:.84);
    const core={x:X,y:K.bottom-H*(rows===2?.122:.175)+r,r};
    const blocks=Array.from({length:n},(_,i)=>{
      const j=Math.floor(i/cols), m=min(cols,n-j*cols);
      const u=i%cols-(m-1)/2;
      return {x:X+u*(w+gap)-w/2,y:start+j*(h+24)+(p?0:22*u*u),w,h};
    });
    return {core,sat,title,blocks};
  }

  function stage(K,M) {
    const {core:c,sat:s,blocks}=M, a=unit(M.open);
    if(!a) return;
    const {ice:I,white:W,gold:G}=K, t=K.clock;
    const L=(x,y,u,v,col,g)=>K.line(x,y,u,v,col,a*g);
    const D=(x,y,col,g,r)=>K.dot(x,y,col,a*g,r);
    const surface=x=>c.y-sqrt(max(0,c.r*c.r-(x-c.x)**2));
    const span=Math.asin(min(.99,K.W*.53/c.r));
    for(let j=0;j<3;j++){
      const r=c.r+5+j*9;
      K.arc(c.x,c.y,r,r,-PI/2-span,2*span,I,a*(j?.24:.63),0,90);
    }
    let last;
    for(let i=0;i<=32;i++){
      const x=c.x+(i-16)*min(K.W/33,c.r/21);
      const y=surface(x)+16+22*(1+sin(i*7.71));
      if(last) L(...last,x,y,I,.36);
      if(i%2) L(x,y,x-9,surface(x-9)+6,I,.38);
      D(x,y,i%5?I:G,1,4+sin(t+i));
      last=[x,y];
    }
    const split=blocks.some(b=>b.y>blocks[0].y+blocks[0].h);
    blocks.forEach((b,i)=>{
      const f=unit(b.open), g=f*(1+.6*b.hot);
      if(!f) return;
      const x=b.x+b.w/2, side=Math.sign(x-c.x), low=split && i>1;
      const u=low?x-side*(b.w/2+3):x, y=s.y+.82*s.s;
      const k=low?side*4:0;
      const ray=(q,z)=>[mix(s.x+k,u,q)+z*q,mix(y,b.y,q)];
      for(let j=-5;j<=5;j++){
        const z=j*(low?.55:3.6);
        L(s.x+k,y,...ray(f,z),abs(j)===5?W:G,g*(abs(j)===5?.55:.11));
      }
      D(...ray(f*((t*.38+i*.27)%1),0),G,1.6*g,9);
      D(u,b.y,W,g*2,10);
      const outer=split && !low;
      const from=x+(outer?side*(b.w/2-6):0);
      const to=outer?from-side*28:c.x+(x-c.x)*.78;
      const base=b.y+b.h, hit=surface(to)+22;
      const point=(q,j)=>[
        mix(from,to,outer?unit((q-.73)/.27):q)+sin(q*PI)*(j*2.5+side*(outer?16:14)),
        mix(base,hit,q)
      ];
      for(let j=-1;j<=1;j++){
        let prev=point(0,j);
        for(let l=1;l<=24;l++){
          const next=point(f*l/24,j);
          L(...prev,...next,j?I:W,g*(j?.39:.82));
          prev=next;
        }
      }
      D(...point(f*((t*.52+i*.32)%1),0),I,2*g,8);
      for(let j=1;j<=2;j++) K.arc(to,hit,9*j,3*j,0,tau,j===1?G:I,g*a*.91,0,28);
      D(to,hit,G,2*g,14);
    });
  }

  function block(K,b,data,g,hot) {
    const {x,y,w,h}=b, f=unit(b.open);
    if(!f) return;
    const {white:W,ice:I,red:R}=K, C=data.xau?R:I, G=data.xau?R:K.gold;
    const t=K.time, gain=g*f*(1+.55*hot);
    const L=(a,b,c,d,col=C,k=1)=>K.line(x+a,y+b,x+c,y+d,col,gain*k);
    const D=(a,b,col,k,r)=>K.dot(x+a,y+b,col,gain*k,r);
    const A=(a,b,r,start,len,col,k,N=48)=>K.arc(x+a,y+b,r,r,start,len,col,gain*k,0,N);
    for(const j of [-1,1]){
      const e=w/2+j*(w/2-11), v=w/2+j*w/2;
      const q=unit(f*3), z=unit(f*3-1), l=unit(f*3-2);
      L(w/2,0,mix(w/2,e,q),0,C,.72);
      L(e,0,mix(e,v,z),11*z,C,1.4);
      L(v,11,v,11+(h-22)*z,C,.42);
      L(v,h-11,mix(v,e,l),h-11+11*l,C,1.5);
      L(e,h,mix(e,w/2,l),h,C,.72);
      L(v,11,v,11+18*z,W,.97);
      L(e,h,e-j*22*l,h,G,1.2);
      D(e,0,C,z,5);
      const scan=14+(h-28)*((t*.23+x*.001)%1);
      D(v,scan,C,z*1.45,8);
      for(let i=0;i<7;i++) L(v,h-20-i*4,v-j*(i%3?3:6),h-20-i*4,C,l*.6);
    }
    const a=unit((f-.38)/.62);
    if(!a) return;
    const X=w/2, Y=(h+102)/2, r=min(35,(h-118)/2), m=w-38;
    const raw=data.v||[], kind=data.kieu;
    const v=raw.length>240?Array.from({length:240},(_,i)=>raw[Math.round(i*(raw.length-1)/239)]):raw;
    const n=v.length;
    const bottom=Y+r*.82;
    const polar=(angle,d=r)=>[X+d*cos(angle),Y+d*sin(angle)];
    for(let i=0;i<5;i++) L(w-43+i*5,7,w-40+i*5,4,C,a*(.4+i*.15));
    if(kind==="cot" || kind==="song"){
      const peak=max(.000001,...v), bars=kind==="cot";
      const dx=m/max(1,n-(bars?0:1));
      L(19,bottom,w-19,bottom,C,.5*a);
      let prev;
      v.forEach((value,i)=>{
        const x=19+(i+(bars?.5:0))*dx, y=bottom-a*1.68*r*value/peak;
        const last=i===n-1;
        if(bars){
          const d=min(10,Math.floor(420/n),max(2,Math.floor(dx*.68)));
          for(let j=0;j<d;j++) L(x+j-d/2,y,x+j-d/2,bottom,last?G:C,last?1.18:.53);
          L(x-d/2,y,x+d/2,y,last?G:W,1);
        }else{
          if(prev) L(...prev,x,y,C,1.35);
          if(i%max(1,Math.ceil(n/32))===0) L(x,y,x,bottom,C,.26);
          prev=[x,y];
        }
        if(last) D(x,y,G,1.7*a,9);
      });
    }else if(kind==="vong" || kind==="gio"){
      const clock=kind==="gio", start=clock?-PI/2:PI*.73, len=clock?tau:PI*1.54;
      A(X,Y,r,start,len*a,C,.76);
      for(let i=0;i<=40*a;i++){
        const angle=start+len*i/40;
        L(...polar(angle,r*.83),...polar(angle,r*(i%5?.94:1.06)),C,.8);
      }
      if(clock){
        const minute=v[1]/60, hour=(v[0]+minute)/12;
        L(X,Y,...polar(start+hour*tau,r*.51),W,1.65);
        L(X,Y,...polar(start+minute*tau,r*.76),G,1.6);
      }else{
        const q=len*unit(data.pct)*a;
        for(let i=0;i<3;i++) A(X,Y,r*.74-i,start,q,C,1.05);
        L(...polar(start+len,r*.54),...polar(start+len,r*1.16),G,2);
        D(...polar(start+q,r*.74),W,1.65,7);
      }
      D(X,Y,G,1.5,6);
    }else if(kind==="chong"){
      const n=min(8,v[0]);
      for(let j=0;j<n;j++){
        const y=Y+(.5*(n-1)-j)*r*.18*a;
        for(const k of [-1,1]){
          L(X-r*1.34,y,X,y+k*r*.39,j===n-1?G:C,1);
          L(X,y+k*r*.39,X+r*1.34,y,j===n-1?G:C,1);
        }
      }
    }else{
      const net=kind==="mang", count=v[1];
      const cols=Math.ceil(sqrt(count*m/(2*r))), rows=Math.ceil(count/cols);
      let prev;
      for(let i=0;i<count;i++){
        const on=i<Math.round(v[0]*a);
        const u=net?polar(i*tau/count,r*.82):[
          X+(i%cols-(cols-1)/2)*m/cols,
          Y+(Math.floor(i/cols)-(rows-1)/2)*2*r/rows
        ];
        if(net && i<240){
          L(X,Y,...u,C,on?.9:.28);
          if(prev) L(...prev,...u,C,.55);
          prev=u;
        }
        D(...u,on?G:C,on?1.75:.46,net?9:min(10,m/cols));
      }
      if(net && prev){ L(...prev,...polar(0,r*.82),C,.55); D(X,Y,W,2,12); }
    }
  }
  window.MilEarth2={layout,stage,block};
})();
