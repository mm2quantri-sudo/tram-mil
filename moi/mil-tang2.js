// Lớp tổng quan của Jarvis 1, Jarvis 2, Archiverse, Noel và menu Noel, hình do ChatGPT vẽ
// Load after mil-menu.js. CSS pixels, bottom = last usable y.
// Host draws title, sat, core and HTML at (14,14). Reserve 108px for text.
(() => {
  "use strict";
  const {sin,cos,abs,min,max,PI}=Math, T=2*PI, mint=[.05,.92,.49];
  const clamp=x=>max(0,min(1,x)), mix=(x,y,f)=>x+(y-x)*f;
  const small=K=>K.portrait||K.W<880;

  function pen(K,x,y,g){
    const I=K.ice,W=K.white,R=K.red,G=K.gold||[1,.63,.2];
    const L=(a,b,c,d,col=I,v=1)=>K.line(x+a,y+b,x+c,y+d,col,g*v);
    const D=(a,b,col=W,v=1,r=7)=>K.dot(x+a,y+b,col,g*v,r);
    const A=(a,b,r,h,col=I,v=1,start=0,len=T,N=24,rot=0)=>
      K.arc(x+a,y+b,r,h,start,len,col,g*v,rot,N);
    function path(fn,n,col,v=1,f=1){
      let p=fn(0);
      for(let i=1;i<=n;i++){
        const q=fn(i*f/n);
        L(...p,...q,col,v);
        p=q;
      }
    }
    function star(a,b,r,col=G){
      path(t=>{
        const u=T*t-PI/2,d=Math.round(t*10)%2?r*.44:r;
        return [a+cos(u)*d,b+sin(u)*d];
      },10,col,1.3);
      D(a,b,col,1.5,r*1.5);
    }
    function bow(a,b,r){
      for(const j of [-1,1]){
        A(a+j*r*.62,b-r*.44,r*.75,r*.38,R,1.6,0,T,14,j*-.55);
        L(a,b,a+j*r*.83,b+r*.46,R,1.7);
      }
      D(a,b,G,2,9);
    }
    function lights(x,y,u,v,sag,n){
      const p=t=>[mix(x,u,t),mix(y,v,t)+4*sag*t*(1-t)];
      path(p,24,G,.55);
      for(let i=0;i<n;i++){
        const q=p((i+.5)/n);
        D(...q,[R,G,mint,G][i%4],1.8+.6*sin(K.time*2+i),10);
        D(...q,W,.94,3);
      }
    }
    return {I,W,R,G,L,D,A,path,star,bow,lights};
  }

  function layout(z,K,n){
    const X=K.W/2,H=K.bottom-K.top,p=small(K), city=z===2;
    const title={x:X,y:K.top+6};
    const s=min(p?38:55,H*.061), sat={x:X,y:title.y+57+s,s};
    const start=sat.y+s, blocks=[];
    let r,y;
    if(p){
      const rows=n===2?1:2, w=X-29, gap=z===3?38:26;
      const top=start+(rows===1?H*.115:gap+5);
      const h=max(138,min(rows===1?214:181,(K.bottom-top-gap*(rows-1)-H*.215)/rows));
      const end=top+rows*h+gap*(rows-1);
      r=min(X*.57,(K.bottom-end-12)/(z===3?3.15:2.85));
      y=(end+K.bottom)/2;
      for(let i=0;i<n;i++){
        const j=i>>1, side=n===3&&i===2?0:i%2?1:-1;
        blocks.push({x:X+side*(w/2+10)-w/2,y:top+j*(h+gap),w,h});
      }
    }else if(city){
      const w=min(356,(K.W-130)/n-32),h=min(208,H*.31);
      const base=K.bottom-H*.105;
      r=min(91,(base-h-start-48)/2.7);
      y=start+1.4*r+14;
      for(let i=0;i<n;i++){
        const u=i-(n-1)/2;
        blocks.push({x:X+u*(w+32)-w/2,y:base-h+14*abs(u),w,h});
      }
    }else{
      const w=min(350,X*.54),h=min(205,H*.305);
      y=K.top+H*.58;
      r=min(X*.23,(y-start)/(z===3?1.73:1.5));
      for(let i=0;i<n;i++){
        const side=i%2?1:-1,pair=i%2+2<n;
        const v=pair?(i<2?-1:1):0;
        const dx=min(X-w-42,X*.36+(z===0?v*24:0));
        blocks.push({x:X+side*(dx+w/2)-w/2,y:y-h/2+v*(h/2+28),w,h});
      }
    }
    return {core:{x:X,y,r},sat,title,blocks};
  }

  function stage(z,K,M){
    if(!M.open) return;
    const {x,y,r}=M.core,t=K.clock,p=small(K),B=M.blocks;
    const {I,W,G,R,L,D,A,path,lights}=pen(K,0,0,M.open);
    if(z===0){
      for(let i=0;i<6;i++)
        A(x,y,1.48*r,(.43+.035*i)*r,I,.35,0,T,54,.23*sin(t+i*.24));
    }else if(z===1){
      for(let i=0;i<12;i++){
        const a=i*T/12+t*.13;
        A(x,y,1.29*r,1.29*r,i%3?I:R,1,a,.39,12);
        for(let j=0;j<6;j++){
          const u=a+j*.061;
          L(x+1.32*r*cos(u),y+1.32*r*sin(u),x+1.38*r*cos(u),y+1.38*r*sin(u),W,.73);
        }
      }
    }else if(z===2){
      const floor=p?y-r:Math.max(...B.map(b=>b.y+b.h))+10;
      for(let i=-18;i<=18;i++) L(x+i*K.W/36,floor,x+i*K.W/15,K.bottom,I,.31);
      for(let i=0;i<=12;i++){
        const h=mix(floor,K.bottom,(i/12)**1.6);
        L(0,h,K.W,h,I,i%4?.27:.62);
      }
    }
    B.forEach((b,i)=>{
      const u=b.x+b.w/2,j=Math.sign(u-x),v=b.y+b.h;
      const f=clamp(b.open),g=f*(1+.65*b.hot);
      if(!g) return;
      if(z===3){
        const h=b.y-24;
        lights(b.x-10,h,b.x+b.w+10,h,12,p?9:17);
        if(!p && i<2) lights(u+j*(b.w/2+10),h,u+j*(b.w/2+37),h-39,6,3);
        L(u,h+12,u,b.y,G,g);
        D(u,h+12,W,1.5*g);
        return;
      }
      if(z===2){
        for(const k of [-1,1]){
          const a=u+k*(b.w/2-6);
          L(a,v,a+8,v+13,I,.73*g);
          L(a,b.y-13,a,b.y,I,g);
          A(a,b.y-13,4,4,W,g,0,T,12);
        }
        L(b.x+2,v+13,b.x+b.w+14,v+13,W,g);
        L(b.x+b.w,b.y,b.x+b.w+8,b.y-6,I,g);
        for(let k=0;k<4;k++){
          const a=b.x+b.w+k*2;
          L(a,b.y-k*1.5,a,v-k*1.5,I,g*.49);
        }
        for(let k=0;k<6;k++){
          const a=b.x+k*b.w/5;
          L(a-2,v+16,a+2,v+10,k%5?I:R,g);
        }
        return;
      }
      const upper=p&&B.length>2&&i<2;
      const a=p?(upper?u+j*(b.w/2+6):u):u-j*b.w/2;
      const d=p?v:b.y+b.h/2;
      const sx=x+(p?j*.63:j)*r,sy=y-(p?(upper?.18:.55):0)*r;
      if(z===0){
        for(let k=-3;k<=3;k++){
          const curve=q=>{
            const w=sin(q*PI)*(k*2.1+5*sin(5*q+t+k*.55));
            const bend=upper?1-(1-clamp(q*3.8))**2:q;
            return [mix(sx,a,bend)+(p?w*(upper?.43:1):0),mix(sy,d,q)+(p?0:w*2)];
          };
          path(curve,32,k?I:W,g*(k?.36:.9),f);
          if(!k) D(...curve(f*((t*.42+i*.27)%1)),G,g*1.7,9);
        }
      }else{
        const cx=p?a:mix(sx,a,.53),cy=p?sy:d;
        for(let k=-1;k<=1;k++){
          const h=k*3;
          L(sx,sy+h,cx+h,sy+h,I,.6*g);
          L(cx+h,sy+h,cx+h,cy+h,I,.6*g);
          L(cx+h,cy+h,a+h,d+h,k?I:G,g);
        }
        A(cx,sy,7,7,W,g,0,T,16);
        D(cx,sy,R,1.6*g);
      }
      D(a,d,W,g*1.7,10);
    });
  }

  function block(z,K,b,data,g,hot){
    const {w,h}=b,f=clamp(b.open);
    if(!f) return;
    const {I,W,G,R,L,D,A,path,bow,star}=pen(K,b.x,b.y,g*f*(1+.6*hot));
    const C=data.xau?R:[I,I,W,G][z], H=data.xau?R:[G,G,R,mint][z];
    const X=w/2,t=K.time;
    for(const j of [-1,1]){
      const x=X+j*X;
      if(z===0){
        for(let k=-1;k<=1;k++){
          const wave=q=>sin(q*T+t+k)*3+k*1.8;
          for(const y of [0,h])
            path(q=>[X+j*(X-6)*q,y+wave(q)],20,C,k?.46:.88,f);
          path(q=>[x+j*(wave(q)-6*(2*q-1)**6),h*q],24,C,k?.51:1,f);
        }
        D(x,h*(.5+.44*sin(t+j)),W,1.4,9);
      }else if(z===1){
        for(const y of [0,h]){
          const d=y?-1:1;
          L(X,y,X+j*(X-16)*f,y,C,.84);
          L(x-j*16,y,x,y+d*16,W,1.21);
          L(x,y+d*16,x,y+d*h*.5*f,C,.91);
          L(x-j*5,y+d*17,x-j*5,y+d*42,H,1.5);
          for(let i=0;i<9;i++){
            const a=x-j*(21+i*5);
            L(a,y,a+j*3,y+5*d,i<3?H:C,1.18);
          }
        }
        for(let i=-3;i<=3;i++) L(x,h/2+i*4,x+j*4,h/2+i*4,W,.84);
      }else if(z===2){
        L(x,h,x,h*(1-f),C,1);
        L(x-j*5,h,x-j*5,h*(1-f),I,.65);
        L(X,0,X+X*j*f,0,C,1);
        L(X,h,X+X*j*f,h,C,1.2);
        L(x-3,h+8,x+4,h+1,H,1.4);
        L(x,0,x+8,-6,C,.94);
        for(let i=1;i<=8;i++) L(x,i*h/9,x-j*(i%3?4:9),i*h/9,I,.9);
      }else{
        L(x,0,x,h*f,C,.9);
        L(X,h,X+j*X*f,h,C,1.14);
        path(q=>[X+j*X*q,2*sin(q*PI*7)],32,W,1.32,f);
        for(let i=1;i<=15;i++){
          const a=X+j*i*X/16;
          D(a,2*sin(i*PI*7/16),W,1,4+i%4);
          L(a,h-4,a+j*2,h-1,i%2?R:mint,1.2);
        }
      }
    }
    if(z===2){
      L(8,-6,w+8,-6,I,.72);
      for(let i=0;i<9;i++) L(w-13-i*5,h-6,w-10-i*5,h-6,C,.9);
    }
    if(z===3) bow(X,-1,11);
    const a=clamp((f-.34)/.66);
    if(!a) return;
    const Y=(h+108)/2,r=min(37,(h-124)/2),m=w-36;
    const raw=data.v||[], kind=data.kieu;
    const v=raw.length>96?Array.from({length:96},(_,i)=>raw[Math.round(i*(raw.length-1)/95)]):raw;
    const n=v.length, polar=(q,l=r)=>[X+l*cos(q),Y+l*sin(q)];
    function mark(x,y,col){
      if(z===3) star(x,y,5,col);
      else if(z===2){
        L(x-4,y,x+4,y,col,1.35);
        L(x,y-4,x,y+4,col,1.35);
      }else D(x,y,col,2,z?8:12);
    }
    if(kind==="cot"||kind==="song"){
      const bars=kind==="cot",peak=max(.0001,...v),dx=m/max(1,n-(bars?0:1));
      const base=Y+r*.8;
      let prev;
      L(18,base,w-18,base,C,.56);
      v.forEach((value,i)=>{
        const x=18+dx*(i+(bars?.5:0)),y=base-1.65*r*a*value/peak;
        const col=i===n-1?H:C;
        if(bars){
          const d=min(7,dx*.32);
          if(z===0){
            for(let k=-1;k<=1;k++) L(x+k*d,base,x,y,col,.96);
            D(x,y,col,1.3,6);
          }else if(z===1){
            for(let k=0;k<7;k++){
              const b=mix(base,y,k/7);
              L(x-d,b,x+d,b,col,1.32);
            }
          }else if(z===2){
            L(x-d,base,x-d,y,col);
            L(x+d,base,x+d,y,col);
            L(x-d,y,x+d,y,col);
            L(x+d,y,x+d+2,y-3,H);
          }else{
            L(x,base,x,y,col,.92);
            D(x,y,i%2?H:C,1.65,9);
          }
        }else{
          if(prev){
            if(z===1){
              L(...prev,x,prev[1],col,1.22);
              L(x,prev[1],x,y,col,1.22);
            }else L(...prev,x,y,col,1.3);
          }
          if(z===3) D(x,y,i%2?H:C,1.4,7);
          else L(x,y,x,base,col,z===2?.53:.27);
          prev=[x,y];
        }
        if(i===n-1) mark(x,y,H);
      });
    }else if(kind==="vong"||kind==="gio"){
      const clock=kind==="gio",u=clock?-PI/2:.75*PI,len=clock?T:1.5*PI;
      const q=len*(clock?1:clamp(data.pct))*a;
      A(X,Y,r,r,C,.68,u,len,48);
      if(z===2){
        L(X-r-7,Y,X+r+7,Y,C,.52);
        L(X,Y-r-4,X,Y+r+4,C,.52);
      }
      if(z===1) for(let i=0;i<6;i++)
        A(X,Y,r+3,r+3,i?C:H,.95,i*T/6+t*.24,.61,8);
      for(let i=0;i<36;i++){
        const angle=u+len*i/36;
        if(z===3) D(...polar(angle),i%2?C:H,i*len/36<q?1.4:.38,5);
        else L(...polar(angle,r*(i%3?.91:.79)),...polar(angle),C,z===1?1.5:.83);
      }
      if(clock){
        const minute=v[1]/60;
        L(X,Y,...polar(u+T*(v[0]+minute)/12,r*.53),C,1.6);
        L(X,Y,...polar(u+T*minute,r*.83),H,1.8);
        mark(X,Y,H);
      }else{
        for(let k=0;k<2;k++) A(X,Y,r*.72-k,r*.72-k,C,1.25,u,q,42);
        L(...polar(u+len,r*.52),...polar(u+len,r*1.14),G,1.9);
        mark(...polar(u+q,r*.72),H);
      }
    }else if(kind==="chong"){
      const count=min(8,v[0]);
      for(let i=0;i<count;i++){
        const y=Y+((count-1)/2-i)*.17*r*a;
        const d=[.26,.16,.39,.32][z]*r;
        for(const j of [-1,1]){
          L(X-1.32*r,y,X,y+j*d,i===count-1?H:C,1.22);
          L(X,y+j*d,X+1.32*r,y,i===count-1?H:C,1.22);
        }
      }
      if(z===3) bow(X,Y-r*.48,6);
    }else{
      const net=kind==="mang",N=v[1],cols=Math.ceil(Math.sqrt(N*m/(2*r)));
      const rows=Math.ceil(N/cols);
      let prev;
      for(let i=0;i<N;i++){
        const on=i<Math.round(v[0]*a);
        const pt=net?polar(i*T/N,r*.84):[
          X+(i%cols-(cols-1)/2)*m/cols,Y+(Math.floor(i/cols)-(rows-1)/2)*2*r/rows
        ];
        if(net&&i<90){
          L(X,Y,...pt,C,on?.97:.32);
          if(prev) L(...prev,...pt,C,.6);
          prev=pt;
        }
        D(...pt,on?H:C,on?1.8:.47,net?9:min(10,m/cols));
        if((z===1||z===2)&&on&&i<110) L(pt[0]-2,pt[1],pt[0]+2,pt[1],C);
      }
      if(net) mark(X,Y,H);
    }
  }

  // Christmas carousel. Only one 210 x 48 label, even at a half-step.
  function menuLayout(K,d){
    const p=small(K),X=K.W/2,H=K.bottom-K.top,t=min(2.5,abs(d));
    const q=t*2,i=min(4,Math.floor(q)),u=q-i;
    const at=a=>mix(a[i],a[i+1],u);
    const dx=p?(X-49)*at([0,.6,.98,1,.78,.5]):(X-60)*t*.4;
    const x=X+Math.sign(d)*dx;
    const s=min(p?52:76,H*.077)*at([1,.74,.62,.55,.48,.41]);
    const h=p?[.194,.231,.375,.55,.755,.87]:[.19,.22,.36,.54,.72,.87];
    const y=max(K.top+s+58,K.top+H*at(h));
    return {x,y,s,alpha:(1-.18*t)*clamp((2.5-t)*2.4),lx:x,
      ly:y-s-56+30*clamp((t-.5)*2)};
  }

  function menuStage(K,M){
    const {lights,A,G,star}=pen(K,0,0,M.open);
    for(const j of [-1,1]){
      const {x,y,s}=menuLayout(K,0);
      let prev={x,y:y+s};
      for(let i=1;i<=10;i++){
        const b=menuLayout(K,j*i/4);
        const dx=small(K)?j*58*clamp(i/2):0;
        const next={x:b.x+dx,y:small(K)&&i<=3?y+s+4*i:b.y+b.s+6};
        next.x=max(6,min(K.W-6,next.x));
        const clear=M.items.every(m=>{
          const dx=m.x-(prev.x+next.x)/2;
          const dy=m.y-(prev.y+next.y)/2;
          return m.alpha<.1||abs(dx)>Math.max(m.s,42)+abs(next.x-prev.x)/2||
            dy< -m.s+1||dy>m.s+57+abs(next.y-prev.y)/2;
        });
        if(clear) lights(prev.x,prev.y,next.x,next.y,2,3);
        prev=next;
      }
    }
    for(const b of M.items){
      const y=b.y+b.s;
      A(b.x,y,b.s*.55,3,G,.72*b.alpha);
      star(b.x,y+6,3+sin(K.time+b.d),G);
    }
  }

  function item(K,id,x,y,s,g,near){
    const {W,R,G,A,L,D,path,star,bow}=pen(K,x,y,g);
    const t=K.clock*(1+near*.3),r=s*.78;
    if(id==="tram"){
      for(let i=0;i<3;i++){
        const h=r*(-.78+i*.44),d=r*(.46+.2*i);
        for(const j of [-1,1]){
          L(0,h,j*d,h+r*.72,mint,1.55);
          L(j*d,h+r*.72,0,h+r*.66,W);
          D(j*d*.69,h+r*.52,i%2?G:R,2,8);
        }
      }
      star(0,-r*.85,r*.225);
      L(0,r*.76,0,r,G,1.4);
    }else if(id==="hom"){
      for(let i=0;i<6;i++){
        const a=i*T/6+.14*sin(t),p=(l,d)=>[r*(l*cos(a)-d*sin(a)),r*(l*sin(a)+d*cos(a))];
        L(0,0,...p(1,0),W,1.45);
        for(const j of [-1,1]) L(...p(.54,0),...p(.8,j*.23),G,1.2);
        D(...p(1,0),W,1.42,7);
      }
      star(0,0,r*.32);
    }else if(id==="viec"){
      for(const j of [-1,1]){
        L(j*r*.8,-.3*r,j*r*.8,.78*r,W,1.3);
        L(-.8*r,j<0?-.3*r:.78*r,.8*r,j<0?-.3*r:.78*r,G,1.4);
        L(j*r*.12,-.3*r,j*r*.12,.78*r,R,1.65);
      }
      L(-r,0,r,0,G,1.4);
      bow(0,-.32*r,r*.52);
    }else if(id==="cho"){
      for(const j of [-1,1])
        path(q=>[j*r*(.53*Math.sqrt(q*(2-q))+.29*q**6),r*(1.24*q-.73)],24,G,1.48);
      A(0,r*.51,r*.82,r*.16,G,1.44);
      D(.24*r*sin(t*4),r*.73,R,2.2,r*.42);
      bow(0,-.68*r,r*.36);
    }else{
      for(const j of [-1,1]){
        const a=j*r*.43,b=j*r*.17;
        A(a,b,r*.42,r*.57,W,1.5);
        A(a-j*r*.29,b-r*.05,r*.15,r*.28,G,1.2);
        for(let i=0;i<3;i++) L(a-r*.36,b+r*.45+i*2,a+r*.36,b+r*.45+i*2,R,1.4);
        star(a,b-r*.09,r*.22);
      }
      path(q=>[r*(q-.5),r*(.48+.45*sin(q*PI))],20,mint);
    }
  }

  const family=z=>({
    layout:(K,n)=>layout(z,K,n),
    stage:(K,M)=>stage(z,K,M),
    block:(K,b,data,g,hot)=>block(z,K,b,data,g,hot)
  });
  window.MilTang2={jarvis:family(0),core:family(1),arch:family(2),noel:family(3)};
  window.MilMenu=window.MilMenu||{};
  window.MilMenu.noel={layout:menuLayout,stage:menuStage,item};
})();
