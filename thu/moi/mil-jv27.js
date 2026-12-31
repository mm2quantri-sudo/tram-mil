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
  // Vỏ khối vuông: mỗi khối bám mặt cầu, mảng khối trôi như lục địa, nhô ra theo tiếng nói
  const VO = 1150, hop = new T.InstancedBufferGeometry(), hopGoc = new T.BoxGeometry(1, 1, 1), huong = new Float32Array(VO * 3), so = new Float32Array(VO * 3);
  hop.index = hopGoc.index; hop.setAttribute("position", hopGoc.attributes.position); hop.setAttribute("normal", hopGoc.attributes.normal);
  for (let i = 0; i < VO; i++) { const z = 1 - (2 * i + 1) / VO, a = i * 2.399963, q = Math.sqrt(1 - z * z); huong.set([q * cos(a), z, q * sin(a)], i * 3); so.set([random(), random(), random()], i * 3); }
  hop.setAttribute("huong", new T.InstancedBufferAttribute(huong, 3)); hop.setAttribute("so", new T.InstancedBufferAttribute(so, 3)); hop.instanceCount = VO;
  for (const mat of [-1, 1]) {
    const m = new T.Mesh(hop, new T.ShaderMaterial({ uniforms: { ...U, mat: uniform(mat) }, depthTest: true, depthWrite: true, transparent: true, blending: T.NoBlending,
      vertexShader: `uniform vec2 screenSize,origin,tilt;uniform float radius,phase,voice,heat,mat;attribute vec3 huong,so;varying vec4 mau;
void main(){float c=cos(phase*.16+tilt.x*.5),s=sin(phase*.16+tilt.x*.5),kx=.30+tilt.y*.25,cx=cos(kx),sx=sin(kx);
 vec3 h=huong;float m=sin(h.x*3.1+phase*.21+1.7*h.y)+sin(h.y*4.3-phase*.17+2.*h.z)+sin(h.z*3.7+phase*.13+h.x*2.2);
 float hien=smoothstep(.18,.62,m+so.x*.5-.25);
 float nho=.055*so.y*so.y+.10*voice*(.5+.5*sin(h.y*9.-phase*7.+so.x*3.))+.05*smoothstep(1.2,2.2,m);
 vec3 up=abs(h.y)>.98?vec3(1.,0.,0.):vec3(0.,1.,0.),u=normalize(cross(up,h)),v=cross(h,u);
 float co=.078*hien*(.86+.14*so.z);vec3 l=(u*position.x+v*position.y+h*position.z*1.15)*co,n=u*normal.x+v*normal.y+h*normal.z,p=h*(1.03+nho)+l;
 p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);h=vec3(c*h.x+s*h.z,h.y,-s*h.x+c*h.z);
 p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);n=vec3(n.x,cx*n.y-sx*n.z,sx*n.y+cx*n.z);h=vec3(h.x,cx*h.y-sx*h.z,sx*h.y+cx*h.z);
 vec2 px=origin+vec2(p.x,-p.y)*radius*(1.+.10*p.z);
 float g=.50+.86*max(0.,dot(n,normalize(vec3(.42,.66,.62)))),trong=max(0.,-dot(n,h));
 float doBat=step(.86,so.z);vec3 goc=mix(vec3(.93,.98,1.),vec3(.93,.075,.035),max(doBat,heat*.8));
 vec3 k=goc*mix(vec3(.16,.40,.52),vec3(1.),clamp(g,0.,1.))*g+vec3(.10,.75,.80)*trong*.7+goc*smoothstep(.93,1.,sin(phase*1.1-so.x*6.283))*.35;
 k+=vec3(.10,.55,.62)*pow(1.-abs(n.z),3.)*.35;
 if(mat<0.)k*=vec3(.22,.42,.48);
 mau=vec4(k,1.);gl_Position=(hien<.02||h.z*mat<0.)?vec4(9.,9.,9.,1.):vec4((px/screenSize*2.-1.)*vec2(1.,-1.),clamp(-p.z*.4,-.95,.95),1.);}`,
      fragmentShader: `varying vec4 mau;void main(){gl_FragColor=mau;}` }));
    m.frustumCulled = false; m.renderOrder = mat; scene.add(m);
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
// Rạng đông 2027 trên thành phố khối vuông: bảng màu trời và quầng sáng theo bản vẽ của GPT, phần thành phố viết gọn cho iPad.
float n27_h(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n27_n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(n27_h(i),n27_h(i+vec2(1.,0.)),f.x),mix(n27_h(i+vec2(0.,1.)),n27_h(i+1.),f.x),f.y);}
float n27_g(float x){return exp(-x*x);}
vec3 n27_troi(vec2 uv,float x,float asp,float t,vec2 loi,float bk,float sx){
 float y=uv.y,h=y-.30,am=exp(-abs(x-sx)*1.65);
 vec3 c=mix(vec3(.018,.029,.082),vec3(.056,.080,.182),1.-smoothstep(.48,1.05,y));
 c=mix(c,vec3(.145,.155,.292),1.-smoothstep(.375,.66,y));
 c=mix(c,vec3(.335,.225,.36),1.-smoothstep(.325,.465,y));
 c=mix(c,vec3(.74,.345,.30),1.-smoothstep(.298,.371,y));
 c=mix(c,vec3(1.,.72,.43),(1.-smoothstep(.295,.331,y))*(.35+.65*am));
 c+=vec3(.20,.13,.06)*n27_g(h*40.)*am;
 vec2 q=vec2(x*2.2+t*.004,h*17.);float m=.6*n27_n(q+3.)+.28*n27_n(q*2.1+9.)+.12*n27_n(q*4.3);
 c+=vec3(.16,.07,.07)*(smoothstep(.36,.78,m)-.35)*n27_g((h-.075)*8.);
 vec2 d=(uv-loi)*vec2(asp,1.);float l=length(d),r=clamp(bk*2.3+.04,.2,.43),e=abs(l-r),duoi=1.-smoothstep(-.24,.24,d.y);
 c+=mix(vec3(.31,.39,.65),vec3(1.,.585,.315),duoi)*(.13*n27_g(e/.0022)+.05*n27_g(e/.010)+.03*n27_g(e/.05))*(.35+.65*duoi);
 return c;}
vec3 nen27(vec2 uv,float asp,float t,vec2 loi,float bk){
 float x=(uv.x-.5)*asp,sx=(loi.x-.5)*asp-.135*min(asp,1.35);
 vec3 c=n27_troi(uv,x,asp,t,loi,bk,sx);
 if(uv.y<.30){
  float am=exp(-abs(x-sx)*1.9);
  vec3 suong=mix(vec3(.34,.24,.38),vec3(.95,.60,.36),am),rd=normalize(vec3(x,uv.y-.30,.82)),ro=vec3(3.4,5.2,t*.16);
  float s=2.5/-rd.y;vec2 inv=1./max(abs(rd.xz),1e-4),buoc=vec2(rd.x<0.?-1.:1.,1.),p=ro.xz+rd.xz*s,o=floor(p),bien;
  bien=(o+max(buoc,0.)-p)*buoc*inv;float xa=60.;vec3 mau=suong;
  if(s<48.){
   for(int i=0;i<44;i++){
    float a=n27_h(o),b=n27_h(o+37.),cao=.22+1.15*a*a+(b>.86?1.3*a:0.);if(n27_h(floor(o/4.)+5.)<.16)cao*=.3;
    float le=.07+.07*b,ra=s+min(bien.x,bien.y);
    // hộp nhà trong ô, chừa khe đường
    vec3 lo=vec3(o.x+le,-.1,o.y+le),hi=vec3(o.x+1.-le,cao,o.y+1.-le),t0=(lo-ro)/rd,t1=(hi-ro)/rd,g=min(t0,t1),k=max(t0,t1);
    float vao=max(max(g.x,g.y),g.z),het=min(min(k.x,k.y),k.z);
    if(vao<het&&vao>0.){
     xa=vao;vec3 q=ro+rd*vao;float doBat=step(.955,n27_h(o+71.));
     vec3 giay=mix(mix(vec3(.40,.45,.57),vec3(.90,.86,.80),n27_h(o+11.)),vec3(.88,.075,.035),doBat);
     float day=.35+.65*clamp(q.y/1.1,0.,1.);
     if(g.y>=max(g.x,g.z)){vec2 w=min(q.xz-lo.xz,hi.xz-q.xz);float mep=1.-smoothstep(.0,.03+.0012*vao,min(w.x,w.y));mau=giay*(vec3(.20,.22,.33)+vec3(.42,.24,.14)*am)+vec3(.55,.34,.20)*mep*(.25+.75*am);}
     else{bool ben=g.x>g.z;float nang=ben?((ro.x+rd.x*vao>o.x+.5)==(x<sx)?.95:.12):.05;
      mau=giay*(vec3(.085,.10,.18)*day+vec3(.95,.46,.20)*nang*day*(.35+.65*am));
      vec2 w=vec2(ben?q.z:q.x,q.y)*vec2(7.,8.),cw=floor(w),fw=abs(fract(w)-.5);
      float den=step(.80,n27_h(cw+o*13.1))*step(fw.x,.27)*step(fw.y,.30)*(1.-smoothstep(16.,34.,vao));
      den*=.55+.45*sin(t*.5+n27_h(cw+o)*40.);mau+=vec3(1.,.66,.30)*den*.85*(1.-doBat);}
     break;}
    float dat=ro.y/-rd.y;if(dat<ra){xa=dat;mau=vec3(.055,.055,.10)+vec3(.30,.14,.07)*am*.5;break;}
    if(bien.x<bien.y){s=s*1.;bien.x+=inv.x;o.x+=buoc.x;}else{bien.y+=inv.y;o.y+=buoc.y;}
   }
   if(xa>59.)mau=suong;
  }
  vec3 q=ro+rd*min(xa,60.);
  float mu=1.-exp(-pow(xa*.030,2.1));mu=max(mu,(1.-smoothstep(.0,.75,q.y))*.34*n27_n(q.xz*.35+vec2(t*.05,0.)));
  c=mix(mau,suong,clamp(mu,0.,1.));
  c=mix(c,n27_troi(vec2(uv.x,.30),x,asp,t,loi,bk,sx),smoothstep(.275,.30,uv.y));
  c*=.42+.58*smoothstep(0.,.25,uv.y);
 }
 vec2 vg=uv-.5;c*=1.-.35*dot(vg,vg)*2.;
 return c;}

void main(){vec3 c=nen27(v,screenSize.x/screenSize.y,gioNen,vec2(origin.x/screenSize.x,1.-origin.y/screenSize.y),radius/screenSize.y);gl_FragColor=vec4(clamp(c,0.,1.),1.);}`);
  const finish = pass(
    {
      ...U,
      nenAnh: uniform(nenT.texture),
      raw: uniform(base.texture),
      nearGlow: uniform(halfY.texture),
      farGlow: uniform(wideY.texture),
    },
    `
 varying vec2 v; uniform sampler2D raw,nearGlow,farGlow;
 uniform vec2 screenSize,origin;uniform float radius,heat;uniform sampler2D nenAnh;
 void main(){
 vec2 p=(vec2(v.x,1.-v.y)*screenSize-origin)/radius;float r=length(p);
 vec4 k=texture2D(raw,v);
 vec3 glow=texture2D(nearGlow,v).rgb*.60+texture2D(farGlow,v).rgb*.95;
 vec3 bg=texture2D(nenAnh,v).rgb;
 bg*=1.-.38*exp(-2.4*max(0.,r-.8));
 bg=mix(bg,bg*vec3(1.6,.4,.34),heat*.6);
 float hat=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);bg+=(hat-.5)/200.;
 vec3 sang=1.-exp(-1.45*k.rgb);
 gl_FragColor=vec4(bg*(1.-k.a)+mix(sang,min(k.rgb,1.),k.a)+(1.-exp(-glow))*(1.-.55*k.a),1.);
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
      [nenT, [2.8, 2.2, 1.8][quality]],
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
    for (let i = 1; i < 2; i++) {
      const a = i < 3 ? 1.1 + 0.062 * i : 1.48 + (i - 3) * 0.16;
      const b = i < 3 ? a * 0.978 : i === 3 ? 0.43 : 0.73;
      const rot = [-0.14, 0.16, 0.04, -0.34, 0.28][i] + 0.07 * sin(time * 0.18 + i) + my * 0.055;
      const cs = cos(rot),
        sn = sin(rot);
      const start = (i % 2 ? -1 : 1) * time * (0.041 + i * 0.016) + i;
      const x = X + mx * R * 0.026 * i,
        y = Y + my * R * 0.026 * i;
      arc(x, y, R * a, R * b, 0, tau, blue, 0.16, rot, 200);
      for (let j = 0; j < 6; j++) {
        const angle = start + (j * tau) / 6;
        const len = 0.15 + 0.22 * sin(j * 3 + i) ** 2;
        arc(x, y, R * a, R * b, angle, len, j % 3 ? ice : red, 0.5, rot, 26);
        const dx = R * a * cos(angle),
          dy = R * b * sin(angle);
        const px = x + dx * cs - dy * sn,
          py = y + dy * cs + dx * sn;
        if (false) {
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
          line(px, py, px + l * cos(t + rot), py + l * sin(t + rot), ice, j % 5 ? 0.22 : 0.6);
        }
    }
    for (let i = 0; i < [40, 70, 110][quality]; i++) {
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
  // Mô hình khối của từng việc: [x, y, z, rộng, cao, sâu, màu, kiểu động, pha]. Màu 0 trắng, 1 đỏ, 2 kính xanh, 3 đèn ấm, 4 xám
  const MH = {
    nha: () => { const m = [[0, -.62, 0, 1.7, .08, 1.3, 4], [-.1, -.36, 0, 1.15, .44, .86, 2], [-.62, -.36, .1, .12, .44, 1, 0], [.05, -.1, .04, 1.5, .08, 1.12, 0], [.18, .18, 0, 1.12, .48, .9, 0], [.18, .18, .4, .8, .3, .14, 3], [-.5, .18, -.05, .3, .48, .7, 1], [.12, .46, 0, 1.36, .07, 1.04, 0], [.45, .56, -.15, .34, .16, .34, 4], [.62, -.36, .3, .06, .44, .06, 0], [.62, -.36, -.3, .06, .44, .06, 0]]; for (const [x, z] of [[-.7, .52], [.72, .54]]) m.push([x, -.5, z, .06, .2, .06, 4], [x, -.34, z, .2, .2, .2, 5]); for (let i = 0; i < 5; i++) m.push([-.32 + i * .17, -.36, .44, .02, .44, .03, 0]); return m; },
    banve: () => { const m = [[0, -.3, 0, 1.75, .05, 1.35, 4], [.05, -.2, -.04, 1.68, .05, 1.28, 0], [0, -.1, 0, 1.6, .05, 1.2, 0]], w = (x, z, a, b, c = 2, h = .2) => m.push([x, -.07 + h / 2, z, a, h, b, c]); w(0, -.5, 1.4, .06); w(0, .5, 1.4, .06); w(-.68, 0, .06, 1.02); w(.68, 0, .06, 1.02); w(-.12, -.2, .06, .62); w(-.4, .1, .6, .06); w(.28, .06, .8, .06); w(.3, .3, .06, .44); m.push([.42, -.02, -.22, .46, .1, .46, 1, 2, 0]); return m; },
    phieu: () => { const m = [[0, 0, 0, 1.1, 1.5, .1, 0], [0, .74, .04, .46, .14, .2, 1]]; for (let i = 0; i < 3; i++) m.push([-.36, .42 - i * .25, .08, .13, .13, .08, 2], [.1, .42 - i * .25, .07, .56, .07, .05, 4]); for (const [x, y] of [[-.26, -.42], [-.15, -.53], [-.04, -.42], [.07, -.31], [.18, -.2], [.29, -.09 - .02]]) m.push([x, y - .02, .1, .13, .13, .12, 1]); return m; },
    song: () => { const m = [[0, -.72, 0, 1.7, .07, .5, 4]]; for (let i = -6; i <= 6; i++) m.push([i * .13, 0, 0, .09, 1.25 * (1 - Math.abs(i) / 9), .3, i % 4 ? 0 : 1, 1, i]); return m; },
    dongho: () => { const m = [[0, 0, -.12, .16, .16, .1, 1]]; for (let i = 0; i < 12; i++) { const a = i * tau / 12, d = i % 3 ? .12 : .2; m.push([.78 * sin(a), .78 * cos(a), 0, d, d, .16, i ? 0 : 1]); } m.push([0, .2, 0, .08, .5, .08, 0, 3, 5.2], [0, .28, .06, .06, .7, .06, 0, 3, .9], [0, .3, .12, .035, .76, .04, 1, 4, 0]); return m; },
    khac: () => { const m = []; for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) if (Math.abs(x) + Math.abs(y) + Math.abs(z) !== 1) m.push([x * .42, y * .42, z * .42, .36, .36, .36, x === 1 && y === 1 && z === 1 ? 1 : 0, 2, x + y * 2 + z]); m.push([0, 0, 0, .3, .3, .3, 3]); return m; },
  };
  const VM = 420, vHop = new T.InstancedBufferGeometry(), vA = new Float32Array(VM * 3), vB = new Float32Array(VM * 3), vC = new Float32Array(VM * 4), UT = { ...U, dat: uniform(Array.from({ length: 12 }, () => new T.Vector4())), dat2: uniform(Array.from({ length: 12 }, () => new T.Vector4())), gio: uniform(0) };
  vHop.index = hopGoc.index; vHop.setAttribute("position", hopGoc.attributes.position); vHop.setAttribute("normal", hopGoc.attributes.normal); vHop.setAttribute("tam", new T.InstancedBufferAttribute(vA, 3)); vHop.setAttribute("cot", new T.InstancedBufferAttribute(vB, 3)); vHop.setAttribute("khac", new T.InstancedBufferAttribute(vC, 4)); vHop.instanceCount = 0;
  { const m = new T.Mesh(vHop, new T.ShaderMaterial({ uniforms: UT, depthTest: true, depthWrite: true, transparent: true, blending: T.NoBlending, vertexShader: `uniform vec2 screenSize;uniform vec4 dat[12],dat2[12];uniform float gio,voice;attribute vec3 tam,cot;attribute vec4 khac;varying vec4 mau;
void main(){int i=int(khac.w+.5);vec4 d=dat[i],e=dat2[i];vec3 c=tam,z=cot;float k=khac.y;
 if(k>.5&&k<1.5)z.y*=.22+.78*pow(.5+.5*sin(khac.z*1.7+gio*(e.y>.5?5.:1.3)),1.4)*(1.+voice*.5);
 if(k>1.5&&k<2.5)c.y+=(.05+.05*sin(gio*1.4+khac.z))*(e.y>.5?1.:.35);
 vec3 l=c+position*z,n=normal;
 if(k>2.5){float a=k>3.5?-gio:-khac.z-gio*.01;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));l.xy=r*l.xy;n.xy=r*n.xy;}
 float a=e.x,b=e.z;l=vec3(cos(a)*l.x+sin(a)*l.z,l.y,-sin(a)*l.x+cos(a)*l.z);n=vec3(cos(a)*n.x+sin(a)*n.z,n.y,-sin(a)*n.x+cos(a)*n.z);
 l=vec3(l.x,cos(b)*l.y-sin(b)*l.z,sin(b)*l.y+cos(b)*l.z);n=vec3(n.x,cos(b)*n.y-sin(b)*n.z,sin(b)*n.y+cos(b)*n.z);
 vec2 px=d.xy+vec2(l.x,-l.y)*d.z*(1.+.12*l.z);
 vec3 g=khac.x<.5?vec3(.95,.97,1.):khac.x<1.5?vec3(.93,.075,.035):khac.x<2.5?vec3(.10,.30,.46):khac.x<3.5?vec3(1.,.78,.45):khac.x<4.5?vec3(.52,.60,.70):vec3(.20,.52,.42);
 float chinh=max(0.,dot(n,normalize(vec3(.45,.62,.64)))),am=max(0.,dot(n,normalize(vec3(-.75,-.12,.35))));
 vec3 m=g*(vec3(.24,.30,.46)+vec3(.98,.95,.92)*chinh+vec3(.95,.46,.20)*am*.42);if(khac.x>2.5&&khac.x<3.5)m=g*1.05;
 mau=vec4(m*mix(.62,1.,d.w),1.);gl_Position=d.w<.02?vec4(9.,9.,9.,1.):vec4((px/screenSize*2.-1.)*vec2(1.,-1.),-.96+float(i)*.002-l.z*.0009,1.);}`, fragmentShader: `varying vec4 mau;void main(){gl_FragColor=mau;}` })); m.frustumCulled = false; m.renderOrder = 3; scene.add(m); }
  function dungVat() { let n = 0; tasks.forEach((t, i) => { const L = (MH[t.hinh] || MH.khac)().slice(); if (t.pct !== null) for (let j = 0; j < 10; j++) L.push([(j - 4.5) * .17, -1.02, .1, .13, .07, .13, j < t.pct / 10 - .01 ? 1 : 4]); for (const v of L) { if (n >= VM) return; vA.set(v.slice(0, 3), n * 3); vB.set(v.slice(3, 6), n * 3); vC.set([v[6], v[7] || 0, v[8] || 0, i], n * 4); n++; } }); vHop.instanceCount = n; for (const k of ["tam", "cot", "khac"]) vHop.attributes[k].needsUpdate = true; }
  function datVat(i, t) { if (i > 11) return; const nam = t.hinh === "banve"; UT.dat.value[i].set(t.x, t.y, t.s * .92, t.alpha); UT.dat2.value[i].set((t.hinh === "khac" ? time * .5 : -.55 + .3 * sin(time * .45 + i * 1.7)), t.dang ? 1 : 0, nam ? .95 : t.hinh === "nha" ? .42 : .2, 0); UT.gio.value = time; }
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
      start = R * 0.81,
      end = d - size * 0.94;
    if (end < start) return;
    const active = task.dang,
      strands = active ? 3 : 1;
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
          dot(x, y, [1, 0.55, 0.3], g, 12);
          dot(x, y, white, g * 1.4, 3.6);
        } else {
          if (t > 0) line(px, py, x, y, j ? [1, 0.62, 0.42] : white, g * (active ? 0.3 : 0.16));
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
      datVat(i, task);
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
    dungVat();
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
