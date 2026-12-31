// Jarvis 2027: bản nâng cấp của Jarvis 2, có vỏ khối vuông (milimét vuông) quanh lõi, bầu trời trước bình minh, sàn bóng.
// All coordinates exposed to callers are CSS pixels.
(() => {
  "use strict";
  const T = THREE,
    tau = Math.PI * 2,
    { sin, cos, PI } = Math;
  const clamp = (x, l = 0, h = 1) => Math.min(h, Math.max(l, x));
  const renderer = new T.WebGLRenderer({
    alpha: false,
    antialias: false,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  document.getElementById("mc").append(canvas);
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  camera.position.z = 1;
  const uniform = (value) => ({ value });
  const U = {
    screenSize: uniform(new T.Vector2()),
    origin: uniform(new T.Vector2()),
    tilt: uniform(new T.Vector2()),
    radius: uniform(1),
    phase: uniform(0),
    voice: uniform(0),
    gain: uniform(1),
    heat: uniform(0),
    density: uniform(1),
  };
  let W,
    H,
    X,
    Y,
    R,
    portrait,
    dpr,
    quality = 2,
    time = 0,
    clock = 0,
    mode = "lam",
    level = 0,
    focusId = null,
    areaTop = 0,
    areaBottom = 0,
    areaRight = 0,
    paused = false;
  const free = () => Math.max(120, H - areaTop - areaBottom);
  let mouseX = 0,
    mouseY = 0,
    mx = 0,
    my = 0;
  const modes = {
    nghi: [0.27, 0.67, 0.45],
    lam: [1, 1, 1],
    noi: [1.35, 1.13, 1.4],
    nghe: [0.64, 0.91, 0.75],
    loi: [1.8, 1.18, 2.5],
  };
  let speed = 1;
  function layer(geometry, vertexShader, fragmentShader, points = false) {
    const material = new T.ShaderMaterial({
      uniforms: U,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.ZeroFactor, blendDstAlpha: T.OneFactor,
    });
    const object = points ? new T.Points(geometry, material) : new T.LineSegments(geometry, material);
    object.frustumCulled = false;
    scene.add(object);
    return object;
  }
  const colorShader = `varying vec3 tint;
void main(){gl_FragColor=vec4(tint,1.0);}`;

  // Three bundles of 240 continuous filaments. Angle and depth are deformed on GPU.
  const fibers = new T.BufferGeometry(),
    params = [],
    indices = [];
  let seed = 7219;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const steps = 152;
  for (let strand = 0; strand < 240; strand++) {
    const offset = random() * 2 - 1;
    for (let band = 0; band < 3; band++) {
      const base = params.length / 3;
      for (let i = 0; i <= steps; i++) {
        params.push((tau * i) / steps, offset, band + randomSeed(strand) * 0.96);
        if (i) indices.push(base + i - 1, base + i);
      }
    }
  }
  function randomSeed(i) {
    return (i * 0.61803398875) % 1;
  }
  fibers.setAttribute("position", new T.BufferAttribute(new Float32Array(params), 3));
  fibers.setIndex(indices);
  layer(
    fibers,
    `
uniform vec2 screenSize,origin,tilt;
uniform float radius,phase,voice,gain,heat,density;
varying vec3 tint;
void main(){
 float u=position.y, k=fract(position.z), b=floor(position.z)*2.0943951;
 float a=position.x;
 float twist=a+b+phase*.30+u*1.06+.18*sin(2.*a+phase*.53+u);
 float z=sin(twist);
 float ripples=.009*sin(4.*a+32.*k+phase)+.005*sin(7.*a+65.*k-phase);
 float rad=.674+(.287+.03*u)*cos(twist)+.057*u+.03*(k-.5)+ripples;
 rad+=voice*(.042*sin(9.*a+phase*6.+u)+.019*sin(17.*a-phase*4.));
 float theta=a+.61*z+.61*u+.09*sin(a*3.+phase*.45)+phase*.115;
 vec2 p=vec2(cos(theta),sin(theta))*rad;
 p.y*=.965;
 p+=vec2(.043,-.072)*z+tilt*z*.055;
 p*=1.+.067*z;
 vec2 pixel=origin+p*radius;
 gl_Position=vec4((pixel/screenSize*2.-1.)*vec2(1.,-1.),-.2*z,1.);
 vec3 blue=mix(vec3(.05,.52,.70),vec3(.62,1.,.97),smoothstep(.62,.98,rad));
 vec3 red=mix(vec3(1.,.10,.04),vec3(1.,.42,.20),smoothstep(.38,.57,rad));
 red+=vec3(.8,.28,.19)*pow(max(0.,-cos(twist)),10.);
 vec3 hue=mix(red,blue,smoothstep(.51,.69,rad+.07*z));
 hue=mix(hue,vec3(1.,.11,.035),heat*.83);
 float flash=pow(max(0.,cos(3.*a-phase*1.9+6.28*k)),18.);
 float intensity=(.066+.66*pow(k,8.)+.25*flash)*(1.+.49*z);
 tint=hue*intensity*gain*density*(.84+.16*cos(3.*theta-phase*.81));
}`,
    colorShader
  );

  // One dynamic buffer for all projected line art, another for soft moving points.
  function batch(capacity, points) {
    const geo = new T.BufferGeometry(),
      xyz = new Float32Array(capacity * 3),
      rgb = new Float32Array(capacity * 3);
    for (const [name, array] of [
      ["position", xyz],
      ["shade", rgb],
    ])
      geo.setAttribute(name, new T.BufferAttribute(array, 3).setUsage(T.DynamicDrawUsage));
    layer(
      geo,
      `uniform vec2 screenSize; attribute vec3 shade; varying vec3 tint;
 void main(){
 gl_Position=vec4((position.xy/screenSize*2.-1.)*vec2(1.,-1.),0.,1.);
 gl_PointSize=position.z;
 tint=shade;
 }`,
      points
        ? `varying vec3 tint;void main(){
 vec2 p=2.*gl_PointCoord-1.;
 float d=dot(p,p);
 gl_FragColor=vec4(tint*(exp(-d*6.)+.85*exp(-d*30.)),1.);
 }`
        : colorShader,
      points
    );
    let n = 0;
    return {
      put(x, y, color, strength, size = 1) {
        xyz[n] = x;
        rgb[n++] = color[0] * strength;
        xyz[n] = y;
        rgb[n++] = color[1] * strength;
        xyz[n] = size;
        rgb[n++] = color[2] * strength;
      },
      flush() {
        geo.setDrawRange(0, n / 3);
        for (const attr of Object.values(geo.attributes)) {
          attr.clearUpdateRanges();
          attr.addUpdateRange(0, n);
          attr.needsUpdate = true;
        }
        n = 0;
      },
    };
  }
  const lines = batch(120000, false),
    dots = batch(6000, true);
  const ice = [0.42, 0.95, 0.96],
    white = [0.79, 0.95, 1],
    red = [1, 0.085, 0.028],
    blue = [0.1, 0.6, 0.78];
  function line(x, y, x2, y2, c = ice, g = 1) {
    lines.put(x, y, c, g);
    lines.put(x2, y2, c, g);
  }
  function dot(x, y, c, g, size) {
    dots.put(x, y, c, g, size * dpr);
  }
  function arc(x, y, rx, ry, start, length, c, g, rot = 0, segments = 64) {
    let px, py;
    const cs = cos(rot),
      sn = sin(rot);
    for (let j = 0; j <= segments; j++) {
      const a = start + (length * j) / segments,
        dx = rx * cos(a),
        dy = ry * sin(a);
      const xx = x + dx * cs - dy * sn,
        yy = y + dx * sn + dy * cs;
      if (j) line(px, py, xx, yy, c, g);
      px = xx;
      py = yy;
    }
  }
  // Two scales of separable Gaussian bloom. All textures stay on the GPU.
  const target = () => new T.WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false });
  const base = new T.WebGLRenderTarget(1, 1, { depthBuffer: true, stencilBuffer: false, samples: 4 }),
    halfX = target(),
    halfY = target(),
    wideX = target(),
    wideY = target();
  const post = new T.Scene();
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  post.add(quad);
  function pass(uniforms, fragmentShader) {
    return new T.ShaderMaterial({
      uniforms,
      blending: T.NoBlending,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader,
    });
  }
  const blur = pass(
    { src: uniform(null), delta: uniform(new T.Vector2()) },
    `
 varying vec2 v; uniform sampler2D src; uniform vec2 delta;
 void main(){
 vec4 k=texture2D(src,v);vec3 c=k.rgb*(1.-.86*k.a)*.227;
 for(int i=0;i<2;i++){
 vec2 d=delta*(i==0?1.3846:3.2308);
 vec4 e=texture2D(src,v+d),f=texture2D(src,v-d);c+=(e.rgb*(1.-.86*e.a)+f.rgb*(1.-.86*f.a))*(i==0?.3162:.0703);
 }
 gl_FragColor=vec4(c,0.);
 }`
  );
  const gioNen = uniform(0), nenT = new T.WebGLRenderTarget(1, 1, { depthBuffer: false, stencilBuffer: false });
  const nenP = pass({ ...U, gioNen }, `varying vec2 v;uniform vec2 screenSize,origin;uniform float radius,gioNen;
float n27_h(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n27_n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(n27_h(i),n27_h(i+vec2(1.,0.)),f.x),mix(n27_h(i+vec2(0.,1.)),n27_h(i+1.),f.x),f.y);}
float n27_f(vec2 p){return .53*n27_n(p)+.27*n27_n(p*2.07+7.)+.13*n27_n(p*4.3+3.)+.07*n27_n(p*8.9);}
// Nhìn từ quỹ đạo: rìa Trái Đất, mặt trời đầu tiên của 2027 vừa ló, đèn thành phố bên dưới, vành quỹ đạo khổng lồ phía sau lõi
vec3 nen27(vec2 uv,float asp,float t,vec2 loi,float bk){
 vec2 p=vec2((uv.x-.5)*asp,uv.y);float Rb=1.9,dinh=mix(.37,.32,smoothstep(.6,1.2,asp));vec2 q=p-vec2(.04*asp,dinh-Rb);float h=length(q)-Rb,goc=atan(q.x,q.y);
 float gs=-.20*min(asp,1.5)/1.0*.95,xa=abs(goc-gs)*Rb,am=exp(-xa*2.6),rat=exp(-xa*9.);
 vec3 c=mix(vec3(.010,.016,.040),vec3(.003,.005,.013),smoothstep(.3,1.,uv.y));
 float tv=n27_f(vec2(p.x*1.5+p.y*1.1,p.y*2.4-p.x*.7)*1.6+vec2(t*.004,2.));c+=vec3(.020,.060,.105)*smoothstep(.40,.85,tv)*1.2+vec3(.10,.018,.022)*smoothstep(.52,.9,n27_f(p*2.1+11.))*.7;
 // vành quỹ đạo: nghiêng, mảnh, có khớp nối và đèn
 {vec2 a=(uv-loi)*vec2(asp,1.);float k=-.30;a=mat2(cos(k),sin(k),-sin(k),cos(k))*a;vec2 ab=vec2(bk*3.35,bk*.86);vec2 e=a/ab;float l=length(e),d=(l-1.)*l/length(e/ab);float w=bk*.040*clamp(1.-.45*e.y,.5,1.5),g=atan(e.y,e.x),o=g*48./6.2831853+t*.10,m=1.-smoothstep(w*.80,w,abs(d));
  float sau=smoothstep(-.25,.35,e.y),khop=smoothstep(.44,.48,abs(fract(o)-.5)),v=d/w;vec3 kl=mix(vec3(.05,.075,.115),vec3(.30,.40,.52),pow(max(0.,1.-abs(v-.35)),3.))*(.6+.4*n27_h(vec2(floor(o),3.)));kl=mix(kl,vec3(.012,.02,.035),khop);kl+=vec3(1.,.50,.22)*am*.10+vec3(.35,.95,1.)*step(.8,n27_h(vec2(floor(o*4.),9.)))*exp(-pow((v+.35)*7.,2.))*.9;
  c=mix(c,kl*(.42+.58*(1.-sau)),m*(.95-.35*sau));c+=vec3(.05,.20,.28)*exp(-abs(d)/(w*2.2))*.16;}
 vec3 nenTroi=c;if(h>-.004){float y=max(h,0.);nenTroi+=vec3(.06,.30,.72)*exp(-y*13.)*(.42+.85*am)+vec3(.25,.75,1.)*exp(-y*62.)*(.42+.8*am)+vec3(1.,.50,.20)*exp(-y*24.)*am*.55+vec3(1.,.80,.55)*exp(-y*90.)*am*.9;}
 if(h<.004){float z=sqrt(max(0.,1.-pow(length(q)/Rb,2.)));vec2 g=vec2(goc*Rb*2.2,z*5.2)+vec2(0.,t*.006);float dat=smoothstep(.44,.56,n27_f(g*1.05+4.)),may1=smoothstep(.48,.82,n27_f(g*vec2(1.5,2.6)+vec2(t*.008,20.)));
  c=mix(vec3(.006,.016,.036),vec3(.012,.017,.026),dat);float mang=pow(n27_n(g*5.),2.5),l=n27_n(g*42.)*n27_n(g*19.+5.);vec2 o=fract(g*vec2(17.,15.))-.5;float duong=exp(-abs(o.x)*20.)+exp(-abs(o.y)*20.);
  c+=vec3(1.,.62,.26)*dat*(smoothstep(.30,.66,l)*1.25+duong*.10)*smoothstep(.10,.6,mang)*(1.-.75*may1)*smoothstep(.02,.22,z)*1.1;
  c+=vec3(.045,.075,.12)*may1*(.6+1.6*am)+vec3(1.,.45,.18)*may1*am*exp(h*11.)*.35;
  c+=vec3(.10,.44,.85)*exp(h*30.)*(.38+.6*am)+vec3(1.,.55,.25)*exp(h*20.)*am*.42;c*=.55+.45*smoothstep(0.,.2,uv.y);c=mix(c,nenTroi,smoothstep(-.0022,.0022,h));}else c=nenTroi;
 // mặt trời
 vec2 m=p-vec2(.04*asp+sin(gs)*Rb,dinh-Rb+cos(gs)*Rb+.004);float r=length(m*vec2(1.,1.35));c+=vec3(1.,.88,.68)*(.0007/(r*r+.0007))*1.25+vec3(1.,.55,.26)*exp(-r*12.)*.32+vec3(.9,.75,.6)*exp(-abs(m.y)*150.)*exp(-abs(m.x)*4.2)*.55;
 return c;}

void main(){vec3 c=nen27(v,screenSize.x/screenSize.y,gioNen,vec2(origin.x/screenSize.x,1.-origin.y/screenSize.y),radius/screenSize.y);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
  const finish = pass(
    {
      ...U,
      gioNen,
      nenAnh: uniform(nenT.texture),
      raw: uniform(base.texture),
      nearGlow: uniform(halfY.texture),
      farGlow: uniform(wideY.texture),
    },
    `
 varying vec2 v; uniform sampler2D raw,nearGlow,farGlow;
 uniform vec2 screenSize,origin;uniform float radius,heat,gioNen,voice;uniform vec2 tilt;uniform sampler2D nenAnh;
float ha(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 moiTruong(vec3 r){vec3 c=mix(vec3(.020,.032,.060),vec3(.16,.23,.34),smoothstep(-.2,1.,r.y));
 c+=vec3(1.5,1.62,1.75)*smoothstep(.30,.42,r.y+.35*r.x)*(1.-smoothstep(.62,.78,r.y+.35*r.x))*smoothstep(-.75,.1,r.z+.45);
 c+=vec3(.35,.75,1.)*smoothstep(.55,.95,r.x-.25*r.y)*.8+vec3(1.5,.62,.24)*exp(-pow((r.y+.42)*4.2,2.))*smoothstep(.7,-.7,r.x);return c;}
// thép giáp: d khoảng cách tới mép mảnh, n pháp tuyến, g màu gốc
vec3 thep(vec3 n,float d,vec2 gr,vec3 g,float bong){float be=1.-smoothstep(.006,.040,d);n=normalize(n+vec3(-gr*be*.95,0.));vec3 r=reflect(vec3(0.,0.,-1.),n);float f=pow(1.-max(n.z,0.),4.);
 return g*(moiTruong(r)*bong+.10+.42*max(0.,dot(n,normalize(vec3(-.45,.62,.64)))))+moiTruong(r)*(.07+.55*f)+vec3(.55,.85,1.)*be*pow(max(0.,dot(n,normalize(vec3(-.4,.75,.5)))),6.)*.55;}
 void main(){
 vec2 p=(vec2(v.x,1.-v.y)*screenSize-origin)/radius;float r=length(p),px=1./radius,t=gioNen;
 const float RV=1.10;vec2 q=vec2(p.x,-p.y);
 // lõi năng lượng thu gọn vào trong khoang giáp
 vec2 u=v;if(r<RV){vec2 w=(p*1.27)*radius+origin;u=vec2(w.x/screenSize.x,1.-w.y/screenSize.y);}
 vec4 k=texture2D(raw,u);if(r<RV)k.a=0.;
 vec3 glow=texture2D(nearGlow,u).rgb*.60+texture2D(farGlow,u).rgb*.95;if(r>=RV)glow=texture2D(nearGlow,v).rgb*.55+texture2D(farGlow,v).rgb*.55;
 vec3 bg=texture2D(nenAnh,v).rgb;{vec2 e=gl_FragCoord.xy/screenSize.y*150.,i=floor(e);float h=ha(i);if(h>.988&&v.y>.40){vec2 o=(fract(e)-.5-(vec2(ha(i+3.),ha(i+9.))-.5)*.6);bg+=vec3(.7,.85,1.)*exp(-dot(o,o)*110.)*(h-.988)*75.*smoothstep(.40,.55,v.y)*(.65+.35*sin(t*(1.+h*2.)+h*900.));}}bg*=1.-.45*exp(-3.*max(0.,r-1.05));bg+=vec3(.02,.12,.17)*exp(-5.*max(0.,r-RV));
 bg=mix(bg,bg*vec3(1.7,.35,.3)+vec3(.03,0.,0.),heat*.6);
 vec3 nang=mix(vec3(.30,.93,1.),vec3(1.,.20,.10),heat);
 vec3 giap=vec3(0.),phat=vec3(0.);float ag=0.;
 if(r<RV){vec3 n=vec3(q/RV,0.);n.z=sqrt(max(0.,1.-dot(n.xy,n.xy)));
  float ax=.20*sin(t*.31)+tilt.y*.30,ay=.26*sin(t*.23+1.)+tilt.x*.35;vec3 m=n;m=vec3(cos(ay)*m.x-sin(ay)*m.z,m.y,sin(ay)*m.x+cos(ay)*m.z);m=vec3(m.x,cos(ax)*m.y-sin(ax)*m.z,sin(ax)*m.y+cos(ax)*m.z);
  float th=acos(clamp(m.z,-1.,1.)),ph=atan(m.y,m.x),b0=.70+.09*voice+.018*sin(t*1.3);
  // 4 lớp giáp đồng tâm, xoay ngược nhau
  float lo=b0,hi=b0+.17,N=12.,sp=.10,L=0.;if(th>hi){lo=hi;hi=1.17;N=7.;sp=-.055;L=1.;}if(th>1.17&&L>.5){lo=1.17;hi=1.47;N=10.;sp=.035;L=2.;}if(th>1.47){lo=1.47;hi=2.4;N=14.;sp=-.03;L=3.;}
  float a=(ph+t*sp+L*.7)*N/6.2831853,id=floor(a),f=fract(a),st=sin(th),rong=6.2831853/N*st;
  // mép xéo như mảnh giáp thật
  float xeo=L==1.?(th-lo)/(hi-lo)*.16:L==2.?-(th-lo)/(hi-lo)*.12:0.;f=fract(a+xeo);id=floor(a+xeo);
  float du=min(f,1.-f)*rong,dv=min(th-lo,hi-th),d=min(min(du,dv),(du+dv)*.74-.026),h=ha(vec2(id,L*7.+2.));
  if(L==1.){float kh=max(abs(f-.5)*rong-.085,(lo+.055)-th);d=min(d,length(max(vec2(abs(f-.5)*rong-.085,th-lo-.055),0.))+min(max(abs(f-.5)*rong-.085,th-lo-.055),0.));}
  float khe=L==0.?.007:.009,aa=max(fwidth(d),px*.7);if(aa>.05)aa=.05;float mk=smoothstep(khe-aa*.5,khe+aa,d);
  vec2 gr=vec2(dFdx(d),dFdy(d));gr/=max(length(gr),1e-5);
  float xung=pow(.5+.5*sin(ph*2.-t*1.1+L*2.1),6.);
  if(th>b0){ag=1.;
   vec3 g=L==0.?vec3(.13,.16,.21):L==1.?vec3(.74,.80,.88):L==2.?(h>.60?vec3(.70,.022,.018):vec3(.20,.24,.31)):vec3(.50,.55,.63);
   float vach=0.;if(L==1.){float e=abs(d-.060);vach=1.-smoothstep(.002,.002+aa,e);g=mix(g,h>.72&&d>.060?vec3(.70,.028,.022):g,1.);}
   if(L==2.)vach=(1.-smoothstep(.002,.002+aa,abs(d-.045)))*.8;
   g*=.90+.16*ha(floor(vec2(ph*260.,th*7.+L)))*step(L,2.);
   giap=thep(n,d-khe,gr,g,L==0.?.9:1.15);giap*=1.-.55*vach;
   // đèn nhỏ trên mảnh
   if(L==2.){float den=(1.-smoothstep(.010,.010+aa,length(vec2((f-.5)*rong,(th-hi)+.10)*vec2(.35,1.))))*step(h,.70);phat+=nang*den*(.7+.6*xung);}
   if(L==0.){float r2=length(vec2((f-.5)*rong,th-lo-.085));phat+=mix(nang,vec3(1.,.16,.08),step(.75,h))*(1.-smoothstep(.014,.014+aa,r2))*(.55+.8*voice+.4*xung);}
   vec3 kheS=nang*(L<.5?1.15:L<1.5?.85:.55)*(.55+.75*xung+voice);giap=mix(kheS*.9+vec3(.0,.02,.03),giap,mk);phat+=nang*exp(-max(0.,d-khe)*60.)*(.05+.20*xung+.2*voice)*(1.-.18*L);
   giap*=mix(1.,.42,smoothstep(.80,1.,r/RV));giap+=mix(vec3(.10,.42,.60),vec3(1.05,.46,.18),smoothstep(.1,-.8,q.y-.35*q.x))*pow(r/RV,9.)*.55;
   giap+=nang*exp(-(th-b0)*22.)*.30;
  }else{float w=b0-th;ag=(1.-smoothstep(.045,.045+aa,w))*.96;giap=vec3(.05,.07,.10)+nang*exp(-abs(w-.045)*60.)*1.1+moiTruong(vec3(n.xy,.2))*.12;
   glow+=nang*.10*exp(-w*9.);bg*=.16;bg+=vec3(.004,.03,.045);}
  float ra=smoothstep(RV,RV-px*2.,r);ag*=ra;if(ra<1.)bg=mix(texture2D(nenAnh,v).rgb*.6,bg,ra);
 }
 // cánh giáp rời: 3 cung lớn trôi quanh thân
 float wg=0.;{float x=(r-1.265),g=atan(q.y,q.x)+t*.07;float a=g*3./6.2831853,f=abs(fract(a)-.5),lech=ha(vec2(floor(a),4.));float du=(.36-.05*lech-f)*6.2831853/3.*1.26,w=.040+.020*smoothstep(.30,.0,f),dv=w-abs(x),d=min(min(du,dv),(du+dv)*.72-.018);
  float aa=px*1.2;wg=smoothstep(-aa,aa,d);if(d>-.03){vec2 gr=vec2(dFdx(d),dFdy(d));gr/=max(length(gr),1e-5);vec3 n=normalize(vec3(q/r*x*9.,1.));float do1=step(.30,f);
   vec3 e=thep(n,max(d,0.),gr,mix(vec3(.40,.45,.53),vec3(.62,.022,.018),do1),.8);float ke=(1.-smoothstep(.003,.003+aa,abs(x+.004)))*step(f,.24);e=mix(e,nang*(.6+.8*pow(.5+.5*sin(g*3.-t*1.6),4.)),ke);
   giap=mix(giap,e*(.75+.25*q.y),wg);ag=max(ag,wg);}}
 vec3 sang=1.-exp(-1.45*k.rgb);float ao=r<RV?ag:max(wg,0.);
 vec3 ngoai=r<RV?vec3(0.):vec3(0.);
 vec3 c=bg*(1.-k.a)+mix(sang,min(k.rgb,1.),k.a)+(1.-exp(-glow))*(1.-.55*k.a);
 giap=giap*1.12/(1.+.30*giap);c=mix(c,giap+(1.-exp(-glow))*.10,ao);c+=phat*(r<RV?1.:0.);
 float hat=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);c+=(hat-.5)/170.;
 gl_FragColor=vec4(c,1.);
 }`
  );
  function soften(src, dst, x, y) {
    blur.uniforms.src.value = src.texture;
    blur.uniforms.delta.value.set(x / dst.width, y / dst.height);
    quad.material = blur;
    renderer.setRenderTarget(dst);
    renderer.render(post, camera);
  }
  function render() {
    lines.flush();
    dots.flush();
    renderer.setRenderTarget(base);
    renderer.render(scene, camera);
    soften(base, halfX, 1, 0);
    soften(halfX, halfY, 0, 1);
    soften(halfY, wideX, 1.35, 0);
    soften(wideX, wideY, 0, 1.35);
    quad.material = nenP;
    renderer.setRenderTarget(nenT);
    renderer.render(post, camera);
    quad.material = finish;
    renderer.setRenderTarget(null);
    renderer.render(post, camera);
  }
  function resize() {
    W = Math.max(innerWidth, 1);
    H = Math.max(innerHeight, 1);
    portrait = H > W * 1.12;
    dpr = Math.min(
      devicePixelRatio * (quality === 0 ? 0.82 : 1),
      [1, 1.45, 2][quality],
      Math.sqrt([850000, 1700000, 3300000][quality] / (W * H))
    );
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    for (const [buffer, divisor] of [
      [base, 1],
      [nenT, [2.4, 1.8, 1.4][quality]],
      [halfX, 2],
      [halfY, 2],
      [wideX, 7],
      [wideY, 7],
    ]) {
      buffer.setSize(
        Math.max(1, Math.floor(canvas.width / divisor)),
        Math.max(1, Math.floor(canvas.height / divisor))
      );
    }
    U.screenSize.value.set(W, H);
    const count = [92, 160, 240][quality];
    fibers.setDrawRange(0, count * steps * 6);
    U.density.value = clamp(((240 / count) * Math.min(W * 0.205, H * 0.29) * dpr) / 310, 0.44, 2.2);
  }
  addEventListener("resize", resize);
  resize();
  const specks = Array.from({ length: 480 }, () => [random() * tau, random(), random()]);
  function orbits() {
    for (let i = 5; i < 5; i++) {
      const a = i < 3 ? 1.1 + 0.062 * i : 1.48 + (i - 3) * 0.16;
      const b = i < 3 ? a * 0.978 : i === 3 ? 0.43 : 0.73;
      const rot = [-0.14, 0.16, 0.04, -0.34, 0.28][i] + 0.07 * sin(time * 0.18 + i) + my * 0.055;
      const cs = cos(rot),
        sn = sin(rot);
      const start = (i % 2 ? -1 : 1) * time * (0.041 + i * 0.016) + i;
      const x = X + mx * R * 0.026 * i,
        y = Y + my * R * 0.026 * i;
      arc(x, y, R * a, R * b, 0, tau, blue, i === 4 ? 0.23 : 0.43, rot, 200);
      for (let j = 0; j < 6; j++) {
        const angle = start + (j * tau) / 6;
        const len = 0.15 + 0.22 * sin(j * 3 + i) ** 2;
        arc(x, y, R * a, R * b, angle, len, j % 3 ? ice : red, i === 4 ? 0.35 : 0.85, rot, 26);
        const dx = R * a * cos(angle),
          dy = R * b * sin(angle);
        const px = x + dx * cs - dy * sn,
          py = y + dy * cs + dx * sn;
        if (i === 3 || j === 2) {
          dot(px, py, red, 1.4, R * 0.115);
          dot(px, py, white, 1.6, R * 0.032);
          line(px - R * 0.04, py, px + R * 0.04, py, red, 0.85);
        }
      }
      if (i === 1 || i === 3)
        for (let j = 0; j < 240; j++) {
          if (j % 60 > 48) continue;
          const t = start + (tau * j) / 240,
            dx = R * a * cos(t),
            dy = R * b * sin(t);
          const px = x + dx * cs - dy * sn,
            py = y + dy * cs + dx * sn;
          const l = R * (j % 10 === 0 ? 0.047 : j % 5 === 0 ? 0.026 : 0.012);
          line(px, py, px + l * cos(t + rot), py + l * sin(t + rot), ice, j % 5 ? 0.48 : 1.15);
        }
    }
    for (let i = 0; i < [30, 60, 90][quality]; i++) {
      const [angle, k, z] = specks[i],
        t = angle + time * (z + 0.15) * 0.092;
      const r = R * (0.72 + 2.1 * k * k);
      dot(
        X + r * cos(t) + mx * R * z * 0.12,
        Y + r * sin(t) * 0.88 + my * R * z * 0.12,
        i % 13 ? ice : red,
        0.22 + 0.32 * sin(time * z + i) ** 2,
        1.6 + z * 3
      );
    }
  }

  // Local hologram drawings. One unit is the nominal half width.
  function hologram(task, s, g) {
    const { x, y, hinh, dang } = task;
    function L(a, b, c, d, col = ice, f = 1) {
      line(x + s * a, y + s * b, x + s * c, y + s * d, col, g * f);
    }
    function rect(a, b, w, h, c, f) {
      L(a, b, a + w, b, c, f);
      L(a + w, b, a + w, b + h, c, f);
      L(a + w, b + h, a, b + h, c, f);
      L(a, b + h, a, b, c, f);
    }
    function circle(r, c, f) {
      arc(x, y, r * s, r * s, 0, tau, c, g * f, 0, 72);
    }
    switch (hinh) {
      case "nha": {
        // Isometric projection of two floors, glazing, parapet, stairs and scanner.
        const P = (a, b, h) => [0.62 * a - 0.38 * b, 0.28 * a + 0.23 * b - h];
        function edge(a, b, h, c, d, k, col, f) {
          L(...P(a, b, h), ...P(c, d, k), col, f);
        }
        function floor(h, col, f, w = 1) {
          for (const sign of [-w, w]) {
            edge(-w, sign, h, w, sign, h, col, f);
            edge(sign, -w, h, sign, w, h, col, f);
          }
        }
        for (const h of [-0.54, -0.49, 0.04, 0.09, 0.63, 0.68]) floor(h, h === 0.68 ? white : ice, 0.87);
        for (const a of [-0.91, 0, 0.91])
          for (const b of [-0.9, 0.9]) edge(a, b, -0.5, a, b, 0.63, white, 0.88);
        for (let i = 0; i <= 10; i++) {
          const a = i * 0.18 - 0.9;
          edge(a, 0.9, -0.5, a, 0.9, 0.63, ice, 0.36);
          edge(0.91, a, -0.5, 0.91, a, 0.63, ice, 0.46);
          edge(a, -0.9, 0.68, a, 0.9, 0.68, blue, 0.23);
        }
        for (let i = 0; i < 6; i++)
          edge(
            -0.65 + i * 0.11,
            -0.7,
            -0.5 + i * 0.09,
            -0.65 + i * 0.11,
            0.25,
            -0.5 + i * 0.09,
            white,
            0.58
          );
        floor(0.28, ice, 0.67, 0.95);
        const h = 0.035 + 0.49 * sin(dang ? time * 1.5 : 0.25);
        floor(h, red, 2, 1.11);
        floor(h + 0.018, red, 1.3, 1.11);
        for (let j = 0; j < 34; j++)
          edge(-1.11, j * 0.066 - 1.1, h, 1.11, j * 0.066 - 1.1, h, red, 0.28);
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            const [dx, dy] = P(a, b, h);
            dot(x + dx * s, y + dy * s, red, g, 12);
          }
        break;
      }
      case "banve": {
        const B = (a, b) => [a + 0.3 * b, b * 0.79 - 0.15 * a];
        function plan(a, b, w, h, c, f) {
          for (const u of [a, a + w]) L(...B(u, b), ...B(u, b + h), c, f);
          for (const v of [b, b + h]) L(...B(a, v), ...B(a + w, v), c, f);
        }
        for (let i = 0; i < 4; i++)
          plan(-0.8, -0.92 + 0.095 * i, 1.6, 1.53, i ? blue : white, i ? 0.75 : 1.2);
        plan(-0.69, -0.79, 1.38, 1.22, ice, 0.9);
        plan(-0.61, -0.7, 0.48, 0.7, ice, 1);
        plan(-0.07, -0.7, 0.66, 0.43, ice, 1);
        plan(0.12, -0.17, 0.47, 0.46, ice, 1);
        for (let i = 0; i < 7; i++) plan(-0.6 + i * 0.08, 0.12, 0.07, 0.2, ice, 0.48);
        plan(0.03, -0.28, 0.62, 0.64, red, 2.2);
        plan(0.01, -0.3, 0.66, 0.68, red, 1.3);
        break;
      }
      case "phieu":
        rect(-0.56, -0.76, 1.12, 1.5, white, 1.2);
        rect(-0.49, -0.68, 0.98, 1.34, ice, 0.46);
        rect(-0.2, -0.84, 0.4, 0.18, ice, 1);
        for (let i = 0; i < 3; i++) {
          let v = -0.48 + i * 0.21;
          rect(-0.38, v, 0.1, 0.1, ice, 0.85);
          L(-0.18, v + 0.05, 0.36, v + 0.05, ice, 0.86);
        }
        for (let j = 0; j < 3; j++) {
          const b = 0.34 + j * 0.022;
          L(-0.27, b, -0.08, b + 0.17, red, 1.5);
          L(-0.08, b + 0.17, 0.32, b - 0.21, red, 1.5);
        }
        break;
      case "song":
        circle(0.84, ice, 0.88);
        circle(0.76, blue, 0.65);
        for (let i = -16; i <= 16; i++) {
          const v = i * 0.038,
            amp =
              (0.065 + 0.44 * cos(i * 0.76 + (dang ? clock * 4 : 0)) ** 2) *
              (1 - Math.abs(i) / 18) *
              (1 + level * 0.38);
          L(v, -amp, v, amp, i % 4 ? ice : white, 1.35);
        }
        break;
      case "dongho":
        circle(0.78, white, 0.97);
        circle(0.84, ice, 0.54);
        for (let i = 0; i < 60; i++) {
          const a = (tau * i) / 60,
            r = i % 5 ? 0.713 : 0.625;
          L(r * cos(a), r * sin(a), 0.76 * cos(a), 0.76 * sin(a), ice, i % 5 ? 0.57 : 1.23);
        }
        L(0, 0, -0.34, -0.25, white, 1.55);
        L(0, 0, 0.39, -0.44, white, 1.55);
        L(0, 0, 0.66 * sin(time), -0.66 * cos(time), red, 1.7);
        dot(x, y, red, g, 9);
        break;
      default: {
        const nodes = [];
        for (let j = 0; j < 10; j++) {
          const a = (j * PI) / 5 + time * 0.41;
          nodes.push([0.78 * cos(a), 0.28 * sin(a) + (j % 2 ? 0.35 : -0.35)]);
        }
        nodes.forEach((p, j) => {
          L(...p, ...nodes[(j + 1) % 10], ice, 0.88);
          L(...p, ...nodes[(j + 2) % 10], ice, 0.93);
          L(...p, 0, j % 2 ? 0.91 : -0.91, white, 0.87);
          dot(x + p[0] * s, y + p[1] * s, red, g, 6);
        });
      }
    }
  }
  // Mỗi việc nằm trong một thấu kính kính tối, viền giáp thép, cung tiến độ phát sáng
  const vHop = new T.InstancedBufferGeometry(), UT = { ...U, dat: uniform(Array.from({ length: 12 }, () => new T.Vector4())), dat2: uniform(Array.from({ length: 12 }, () => new T.Vector4())), gio: uniform(0) };
  { const v = new T.PlaneGeometry(2, 2); vHop.index = v.index; vHop.setAttribute("position", v.attributes.position); vHop.setAttribute("so", new T.InstancedBufferAttribute(Float32Array.from({ length: 12 }, (_, i) => i), 1)); vHop.instanceCount = 0; }
  { const m = new T.Mesh(vHop, new T.ShaderMaterial({ uniforms: UT, depthTest: false, depthWrite: false, transparent: true, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.SrcAlphaFactor, blendDst: T.OneMinusSrcAlphaFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneMinusSrcAlphaFactor, vertexShader: `uniform vec2 screenSize;uniform vec4 dat[12],dat2[12];attribute float so;varying vec2 p;varying vec4 e;varying float al,co;
void main(){int i=int(so+.5);vec4 d=dat[i];e=dat2[i];al=d.w;co=d.z;p=position.xy*1.3;vec2 x=d.xy+vec2(p.x,-p.y)*d.z;gl_Position=d.w<.02?vec4(9.,9.,9.,1.):vec4((x/screenSize*2.-1.)*vec2(1.,-1.),0.,1.);}`, fragmentShader: `varying vec2 p;varying vec4 e;varying float al,co;uniform float gio;
void main(){float r=length(p),a=1.3/co,g=atan(p.x,p.y);if(r>1.25)discard;
 float kinh=smoothstep(1.+a,1.-a,r);vec3 c=mix(vec3(.012,.035,.055),vec3(.03,.11,.15),pow(r,4.));c+=vec3(.25,.55,.65)*smoothstep(.55,1.,p.y+.25*p.x)*smoothstep(1.,.86,r)*.30+vec3(.5,.24,.1)*smoothstep(.72,1.,-p.y-.2*p.x)*.35;float A=kinh*.80;
 float s=(g+e.x)*3./6.2831853,f=abs(fract(s)-.5),d=min(.082-abs(r-1.09),(.43-f)*2.2);float m=smoothstep(-a,a,d);float x=(r-1.09)/.082;vec2 n=p/r*x;float l=clamp(.5+.5*dot(n,normalize(vec2(-.45,.8))),0.,1.);vec3 th=mix(vec3(.10,.13,.18),vec3(.78,.86,.95),pow(l,2.2))*(.45+.55*smoothstep(-1.,1.,p.y-.4*p.x))+vec3(.55,.24,.08)*max(0.,-p.y)*pow(l,2.);if(fract(s*.33334)<.3334)th*=vec3(.95,.13,.11);
 c=mix(c,th,m);A=max(A,m);
 float q=mod(g,6.2831853)/6.2831853,v=smoothstep(.022+a,.022,abs(r-.93));if(e.w>=0.){float co2=step(q,e.w);c=mix(c,mix(vec3(.08,.20,.25),vec3(1.,.22,.12),co2),v);}else c+=vec3(.30,.90,1.)*v*(.25+(e.y>.5?.75*pow(.5+.5*sin(g*1.+gio*2.),5.):0.));
 gl_FragColor=vec4(c,A*al);}` })); m.frustumCulled = false; m.renderOrder = -2; scene.add(m); }
  function datVat(i, t) { if (i > 11) return; UT.dat.value[i].set(t.x, t.y, t.s * 0.95, Math.min(1, t.alpha * 1.15)); UT.dat2.value[i].set(time * (t.dang ? 0.5 : 0.12) + i, t.dang ? 1 : 0, 0, t.pct === null ? -1 : t.pct / 100); UT.gio.value = time; }
  // Orbit layout and data streams. All picking uses the exact last projected frame.
  let tasks = [],
    angle = PI,
    freeAngle = PI,
    orbitRate = 0.043;
  function stream(task, size, g) {
    const dx = task.x - X,
      dy = task.y - Y,
      d = Math.hypot(dx, dy) || 1;
    const ux = dx / d,
      uy = dy / d,
      start = R * 1.33,
      end = d - size * 0.94;
    if (end < start) return;
    const active = task.dang,
      strands = active ? 4 : 1;
    const w = R * 0.042;
    for (let j = 0; j < strands; j++) {
      let px, py;
      const path = (t, particle) => {
        const along = start + (end - start) * t;
        const bend =
          sin(t * PI) *
            (task.side * Math.min(R * 0.155, (end - start) * 0.3) +
              w * sin(t * 5 + j * 2.4 - clock * 1.5)) +
          w * (1 - t) * sin(7 * t + j + clock);
        const x = X + along * ux - uy * bend,
          y = Y + along * uy + ux * bend;
        if (particle) {
          dot(x, y, j % 2 ? ice : red, g, 11);
          dot(x, y, white, g * 1.4, 3.6);
        } else {
          if (t > 0) line(px, py, x, y, j % 4 ? ice : red, g * (active ? 0.4 : 0.22));
          px = x;
          py = y;
        }
      };
      for (let i = 0; i <= 32; i++) path(i / 32, false);
      if ((active && j < quality + 2) || (!active && j === 0))
        path((clock * (active ? 0.39 : 0.09) + j * 0.283) % 1, true);
    }
  }
  function layout(dt, instant = false, draw = true) {
    const n = tasks.length;
    const selected = tasks.findIndex((t) => t.id === focusId);
    if (selected >= 0) {
      const target = PI * 0.5 - (selected * tau) / n;
      angle += Math.atan2(sin(target - angle), cos(target - angle)) * (1 - Math.exp(-dt * 4.8));
    } else {
      freeAngle += dt * orbitRate;
      angle += dt * orbitRate;
      angle += Math.atan2(sin(freeAngle - angle), cos(freeAngle - angle)) * (1 - Math.exp(-dt * 4.8));
    }
    const rx = (W - areaRight) * (portrait ? 0.373 : 0.375),
      ry = portrait ? Math.min(free() * 0.4, W * 0.72) : free() * 0.426;
    const nominal = Math.min(
      portrait ? W * 0.099 : W * 0.065,
      free() * 0.105,
      (2.18 * Math.min(rx, ry)) / Math.max(n, 1)
    );
    const cy = Y;
    tasks.forEach((task, i) => {
      const target = angle + (i * tau) / n;
      if (instant || task.angle === undefined) task.angle = target;
      else
        task.angle +=
          Math.atan2(sin(target - task.angle), cos(target - task.angle)) * (1 - Math.exp(-dt * 8));
      const a = task.angle;
      const z = 0.5 + 0.5 * sin(a - 0.46);
      const chosen = task.id === focusId;
      task.near += ((chosen ? 1 : 0) - task.near) * (1 - Math.exp(-dt * 6));
      const f = task.near;
      task.scale = 0.68 + z * 0.42 + f * 0.34;
      task.alpha = (0.5 + 0.5 * z) * (task.dang ? 1 : 0.76);
      if (selected >= 0) task.alpha = chosen ? 1 : task.alpha * 0.62;
      task.side = cos(a) > 0 ? 1 : -1;
      task.s = nominal * task.scale;
      const pad = task.s * 1.25;
      task.x = clamp(X + rx * cos(a) + mx * R * 0.12 * z, pad, W - pad);
      task.y = clamp(
        cy + ry * sin(a) + my * R * 0.1 * z + sin(time * 0.85 + i) * R * 0.014,
        pad,
        H - pad
      );
      { const q = window.MilHut || 0; if (q) { task.x += (X - task.x) * q; task.y += (Y - task.y) * q; task.s *= 1 - 0.8 * q; task.alpha *= 1 - q; if (q > 0.98) { task.alpha = 0; if (i < 12) UT.dat.value[i].w = 0; return; } } }
      if (!draw) return;
      const g = task.alpha * 1.28 * Math.max(1, Math.sqrt(dpr));
      stream(task, task.s, g);
      hologram(task, task.s * 0.66, g * 1.25);
      datVat(i, task);
      const r = task.s * 1.18;
      arc(task.x, task.y, r, r * 0.982, -PI * 0.5, tau, blue, g * 0.29, 0, 96);
      if (task.pct !== null) {
        arc(
          task.x,
          task.y,
          r,
          r * 0.982,
          -PI * 0.5,
          (tau * task.pct) / 100,
          task.dang ? red : ice,
          g,
          0,
          84
        );
        const p = (tau * task.pct) / 100;
        dot(task.x + r * sin(p), task.y - r * 0.982 * cos(p), task.dang ? red : ice, g * 1.4, 9);
      }
    });
  }
  // IDs may be strings or numbers. Percentages are shown by the outer arc.
  // Setting dang=false makes the hologram dimmer and slows the stream.
  function setTasks(ds) {
    if (!Array.isArray(ds) || ds.length > 12) throw new RangeError("Expected at most 12 tasks");
    const old = new Map(tasks.map((t) => [t.id, t])),
      seen = new Set();
    const next = ds.map(({ id, hinh, dang, pct }) => {
      if (id == null || seen.has(id)) throw new TypeError("Each task needs a unique id");
      seen.add(id);
      return {
        ...(old.get(id) || { near: 0 }),
        id,
        hinh,
        dang: !!dang,
        pct: Number.isFinite(pct) ? clamp(pct, 0, 100) : null,
      };
    });
    tasks = next;
    for (const v of UT.dat.value) v.w = 0;
    vHop.instanceCount = Math.min(12, next.length);
    if (!seen.has(focusId)) focusId = null;
    layout(0, false, false);
  }
  // focus(null) eases back to the earlier orbit.
  // getPositions returns centers in viewport CSS pixels; scale is relative to task size.
  // Listen on window for "mil-task" and read event.detail.id.
  (window.MilKieu = window.MilKieu || {}).jv27 = {
    setTasks,
    setMode(m) {
      if (Object.hasOwn(modes, m)) mode = m;
    },
    setLevel(x) {
      level = Number.isFinite(x) ? clamp(x) : 0;
    },
    focus(id) {
      focusId = tasks.some((t) => t.id === id) ? id : null;
    },
    getPositions() {
      return tasks.map(({ id, x, y, scale, alpha, s }) => ({ id, x, y, scale, alpha, size: s }));
    },
    canvas,
    spin(d) {
      freeAngle += d;
      angle += d;
    },
    getCore() {
      return { x: X, y: Y, r: R };
    },
    setArea(t, b, r = 0) {
      areaTop = t;
      areaBottom = b;
      areaRight = r;
    },
    pause(p) {
      if (p === paused) return;
      paused = p;
      cancelAnimationFrame(request);
      last = 0;
      if (!p) request = requestAnimationFrame(frame);
    },
  };
  canvas.addEventListener("pointermove", (e) => {
    mouseX = (2 * e.clientX) / W - 1;
    mouseY = (2 * e.clientY) / H - 1;
  });
  canvas.addEventListener("pointerleave", () => {
    mouseX = mouseY = 0;
  });
  canvas.addEventListener("click", (e) => {
    let best = Infinity,
      hit;
    for (const t of tasks) {
      const dist = Math.hypot(t.x - e.clientX, t.y - e.clientY) / Math.max(21, t.s * 1.24);
      if (dist <= 1 && dist < best) {
        best = dist;
        hit = t;
      }
    }
    if (hit) window.dispatchEvent(new CustomEvent("mil-task", { detail: { id: hit.id } }));
  });
  let request = 0,
    last = 0,
    samples = 0,
    elapsed = 0,
    slow = 0;
  function frame(now) {
    if (document.hidden || paused) return;
    const duration = last ? (now - last) * 0.001 : 0.016;
    last = now;
    const dt = Math.min(duration, 0.066);
    time += dt;
    const fade = 1 - Math.exp(-dt * 6);
    mx += (mouseX - mx) * fade;
    my += (mouseY - my) * fade;
    const [rate, brightness, pulse] = modes[mode];
    speed += (rate - speed) * fade;
    clock += dt * speed;
    U.voice.value += (level - U.voice.value) * (1 - Math.exp(-dt * 16));
    U.heat.value += ((mode === "loi" ? 1 : 0) - U.heat.value) * fade;
    const breath = sin(clock * 1.63 + time * 0.48) * 0.036 * pulse;
    U.gain.value += (brightness * (1 + breath * 2 + level * 0.31) - U.gain.value) * fade;
    U.phase.value = clock;
    gioNen.value = time;
    R = Math.min(W * (portrait ? 0.2 : 0.2), free() * (portrait ? 0.196 : 0.262));
    R *= 1 + breath + U.voice.value * (0.045 + 0.022 * sin(time * 24));
    X = (W - areaRight) * 0.5 + mx * R * 0.047;
    Y = areaTop + free() * 0.5 + my * R * 0.042;
    if (window.MilLech) Y += (MilLech.y * H - Y) * MilLech.h;
    U.origin.value.set(X, Y);
    U.tilt.value.set(mx, my);
    R *= 1 - (window.MilThu || 0);
    { window.MilGoc0 = { X, Y, R }; const g = window.MilGoc; if (g && g.h > 0) { X += (g.x - X) * g.h; Y += (g.y - Y) * g.h; R += (g.r - R) * g.h; U.origin.value.set(X, Y); } }
    U.radius.value = R;
    orbits();
    layout(dt);
    if (window.MilMenuVe) { const m = Math.max(1, Math.sqrt(dpr)); window.MilMenuVe('core', { line: (a, b, c, d, e, g) => line(a, b, c, d, e, g * m), dot: (a, b, c, g, z) => dot(a, b, c, g * m, z), arc: (a, b, c, d, e, f, h, g, i, j) => arc(a, b, c, d, e, f, h, g * m, i, j), ice, white, red, gold: [1, 0.62, 0.2], time, clock, level: U.voice.value, mx, my, quality, W: W - areaRight, H, X, Y, R, portrait }); }
    render();
    // Require two consecutive slow measurement windows before dropping a tier.
    samples++;
    elapsed += duration;
    if (elapsed > 1.45) {
      const fps = samples / elapsed;
      slow = fps < (matchMedia("(pointer:coarse)").matches ? 33 : 51) ? slow + 1 : 0;
      if (slow >= 2 && quality > 0) {
        quality--;
        resize();
        slow = 0;
      }
      samples = elapsed = 0;
    }
    request = requestAnimationFrame(frame);
  }
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(request);
    last = 0;
    if (!document.hidden && !paused) request = requestAnimationFrame(frame);
  });
  frame(performance.now());
})();
