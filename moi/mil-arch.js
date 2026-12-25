// Giao diện "Archiverse": hình do ChatGPT viết theo ý anh Kiên. Ghép vào trạm có thêm: chừa chỗ cho chữ (setArea), tạm dừng (pause), toạ độ lõi (getCore).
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
      blending: T.AdditiveBlending,
    });
    const object = points ? new T.Points(geometry, material) : new T.LineSegments(geometry, material);
    object.frustumCulled = false;
    scene.add(object);
    return object;
  }
  const colorShader = `varying vec3 tint;
void main(){gl_FragColor=vec4(tint,1.0);}`;

  let seed = 7219;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  // The two architectural bays and raised square are a vector mask.
  // Animate the city inside the outline while keeping the mark legible.
  function makeMark(){
    const map=document.createElement("canvas");
    map.width=1024;
    map.height=584;
    const ctx=map.getContext("2d");
    ctx.scale(1024/789,584/450);
    ctx.fillStyle="white";
    const bay=new Path2D("M0 450 V194 Q0 149 45 149 H327 V450 H231 V279 H211 V450 H115 V279 H95 V450 Z");
    ctx.fill(bay);
    ctx.save();
    ctx.translate(674,0);
    ctx.scale(-1,1);
    ctx.fill(bay);
    ctx.restore();
    ctx.fill(new Path2D("M673 46 Q673 0 718 0 H744 Q789 0 789 46 Q789 92 744 92 H716 Q708 92 708 104 V115 H789 V150 H673 V104 Q673 57 716 57 H744 Q754 57 754 46 Q754 35 744 35 H718 Q708 35 708 46 Z"));
    return new T.CanvasTexture(map);
  }
  const cityMask=makeMark();
  const disc = new T.PlaneGeometry(2, 2);
  function body(isCity) {
    const uniforms = { ...U, mark: uniform(cityMask), center: uniform(new T.Vector2()), size: uniform(1), opacityK: uniform(1) };
    const material = new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `
      varying vec2 p;
      uniform vec2 screenSize,center;
      uniform float size;
      void main(){
        p=position.xy*vec2(1.65,-1.65);
        gl_Position=vec4(((center+p*size)/screenSize*2.-1.)*vec2(1.,-1.),0.,1.);
      }`,
      fragmentShader: `
      varying vec2 p;
      uniform float gain,heat,phase,voice,opacityK;
      uniform vec2 origin,center,tilt;
      uniform sampler2D mark;
      float hash(vec2 q){
        vec3 k=fract(q.xyx*vec3(.1031,.11369,.13787));
        k+=dot(k,k.yzx+19.19);
        return fract((k.x+k.y)*k.z);
      }
      float noise(vec2 q){
        vec2 i=floor(q),u=fract(q);
        u=u*u*(3.-2.*u);
        return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
      }
      float field(vec2 q){
        float a=.5, f=0.;
        for(int i=0;i<6;i++){
          f+=a*noise(q);
          q=mat2(1.7,1.24,-1.24,1.7)*q+3.1;
          a*=.51;
        }
        return f;
      }
      void main(){
        float r=length(p),z=sqrt(max(0.,1.-r*r));
        vec2 dir=p/max(.001,r);
        ${
          isCity
            ? `


        // A slowly rotating street grid with two densities of urban blocks.
        vec2 axis=mat2(.98,-.20,.20,.98)*p;
        vec2 map=vec2(atan(axis.x,z)+phase*.036,asin(clamp(axis.y,-1.,1.)));
        vec2 blocks=map*vec2(24.,21.);
        vec2 inner=abs(fract(blocks)-.5);
        float avenue=smoothstep(.425,.50,max(inner.x,inner.y));
        float district=field(map*3.);
        float height=hash(floor(blocks));
        float lamps=step(.74,hash(floor(blocks*3.)));
        float redRoute=pow(max(0.,cos(map.y*12.+1.5*sin(map.x*3.)-phase*.6)),37.);
        vec3 city=vec3(.17,.38,.54)*(.35+height)*(.27*lamps+.67*avenue+.09);
        city*=smoothstep(.22,.71,district);
        city+=vec3(.92,.045,.02)*avenue*redRoute;
        // The mark is the roof plan. Trace down through storeys to the streets.
        vec2 view=vec2(.28+.12*sin(phase*.18)+tilt.x*.12,.86+tilt.y*.08);
        float az=-.26+.12*sin(.21*phase);
        mat2 rot=mat2(cos(az),sin(az),-sin(az),cos(az));
        vec2 ground=rot*vec2(p.x,p.y+.04-.13*r*r);
        vec2 plan=vec2(ground.x,-ground.y)*vec2(.674,1.54)+vec2(.48,.36);
        vec2 rise=vec2(view.x,-view.y)*vec2(.16,.34);
        vec2 shadowUV=plan+vec2(-.046,.052);
        float shadow=texture2D(mark,clamp(shadowUV,.0,1.)).a*
          step(max(abs(shadowUV.x-.5),abs(shadowUV.y-.5)),.50);
        vec3 surface=city*(.43+.89*smoothstep(.53,.94,r))*(1.-.90*shadow);
        // Access boulevards and contour terraces share the footprint's axes.
        vec2 plaza=abs(ground-vec2(0.,.08));
        float road=min(abs(plaza.x-.048),abs(plaza.x-.49));
        float gate=1.-smoothstep(.002,.013,road);
        float boundary=max(plaza.x*.77,plaza.y);
        float decks=exp(-abs(boundary-.60)*155.)+.42*exp(-abs(boundary-.65)*160.);
        surface+=vec3(.25,.42,.52)*decks*(1.-smoothstep(.81,.95,r));
        surface+=vec3(.64,.065,.032)*gate*smoothstep(.27,.42,ground.y)
                  *(.6+.36*sin(phase*3.-ground.y*37.));
        if(r<.94){
          for(int j=0;j<29;j++){
            float level=float(j)/28.;
            vec2 st=plan+rise*(1.-level);
            if(any(lessThan(st,vec2(0)))||any(greaterThan(st,vec2(1))))continue;
            float inside=texture2D(mark,st).a;
            if(inside<.46)continue;
            vec2 grid=st*vec2(44.,21.);
            float pane=hash(floor(vec2(grid.x,level*7.)));
            float strip=step(.72,fract(grid.x));
            float floorline=1.-step(.2,fract(level*7.));
            vec3 facade=vec3(.028,.036,.058)+vec3(.21,.34,.45)*floorline
              +vec3(.45,.25,.12)*step(.67,pane)*(1.-strip)*.83;
            if(j==0){
              vec2 inset=min(st,1.-st);
              float border=min(min(texture2D(mark,st+vec2(.010,0)).a,texture2D(mark,st-vec2(.010,0)).a),
                         min(texture2D(mark,st+vec2(0,.018)).a,texture2D(mark,st-vec2(0,.018)).a));
              border*=step(.009,inset.x)*step(.018,inset.y);
              float seam=step(.8,fract(grid.x))+step(.8,fract(grid.y));
              float unit=hash(floor(grid*.54));
              float pulse=pow(.5+.5*sin(st.x*13.-phase*2.),4.);
              facade=vec3(1.,.033,.018)*(.16+.19*unit+.28*pulse+.10*seam)
                   +vec3(1.,.13,.065)*(1.-border)*.98;
              facade+=vec3(.085,.13,.15)*step(.86,unit)*step(.45,fract(grid.y));
            }
            surface=facade;
            break;
          }
        }
        float edge=r-1.;
        float rim=exp(-abs(edge)*68.)+.27*exp(-abs(edge)*13.);
        float light=.5+.5*sin(atan(p.y,p.x)*3.+phase*.52);
        vec3 haze=mix(vec3(.14,.57,.87),vec3(1.,.032,.008),max(heat,smoothstep(.45,.97,light)));
        vec3 c=surface*(1.-smoothstep(-.01,.003,edge));
        c+=haze*rim*(.86+voice*.5);
        c+=vec3(.63,.73,.8)*exp(-abs(edge)*147.);
        gl_FragColor=vec4(c*gain,1.);
        `
            : `
        float light=.5+.5*dot(normalize(origin-center),dir);
        float rim=exp(-abs(r-1.)*36.);
        float bands=.55+.45*sin(35.*p.y+6.*z+phase*.55);
        float v=.066*(1.+bands)*step(r,1.)+rim*.89+.27*exp(-abs(r-1.)*6.);
        vec3 c=mix(vec3(.08,.20,.35),vec3(.44,.66,.82),light)*v*(.24+light);
        c+=vec3(1.,.05,.013)*pow(light,12.)*(rim+.42*exp(-abs(r-1.)*5.));
        gl_FragColor=vec4(c*opacityK,1.);
        `
        }
      }`,
    });
    const mesh = new T.Mesh(disc, material);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  }
  const planet = body(true),
    worlds = Array.from({ length: 12 }, () => body(false));
  function place(mesh, x, y, r, g) {
    mesh.visible = true;
    const u = mesh.material.uniforms;
    u.center.value.set(x, y);
    u.size.value = r;
    u.opacityK.value = g;
  }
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
  const ice = [0.35, 0.82, 1],
    white = [0.79, 0.95, 1],
    red = [1, 0.085, 0.028],
    blue = [0.09, 0.46, 0.87];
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
  const base = target(),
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
 vec3 c=texture2D(src,v).rgb*.227;
 for(int i=0;i<2;i++){
 vec2 d=delta*(i==0?1.3846:3.2308);
 c+=(texture2D(src,v+d).rgb+texture2D(src,v-d).rgb)*(i==0?.3162:.0703);
 }
 gl_FragColor=vec4(c,1.);
 }`
  );
  const finish = pass(
    {
      ...U,
      raw: uniform(base.texture),
      nearGlow: uniform(halfY.texture),
      farGlow: uniform(wideY.texture),
    },
    `
 varying vec2 v; uniform sampler2D raw,nearGlow,farGlow;
 uniform vec2 screenSize,origin;uniform float radius,heat;
 void main(){
 vec2 p=(vec2(v.x,1.-v.y)*screenSize-origin)/radius;
 float r=length(p);
 vec3 c=texture2D(raw,v).rgb;
 vec3 glow=texture2D(nearGlow,v).rgb*.82+texture2D(farGlow,v).rgb*1.32;
 vec3 bg=vec3(.002,.007,.016)+vec3(.081,.012,.018)*exp(-1.52*abs(r-1.))
 + vec3(.021,.004,.009)*exp(-7.*abs(r-.37));
 vec3 outColor=bg+1.-exp(-1.45*c-glow);
 gl_FragColor=vec4(outColor,1.);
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
  }
  addEventListener("resize", resize);
  resize();
  const specks = Array.from({ length: 480 }, () => [random() * tau, random(), random()]);
  function orbits() {
    place(planet, X, Y, R, 1);
    for (const m of worlds) m.visible = false;
    for (let i = 0; i < specks.length; i++) {
      const [a, b, c] = specks[i];
      dot(
        (W * a) / tau + mx * c * 8,
        H * b + my * c * 8,
        c > 0.92 ? white : ice,
        0.18 + 0.45 * c * c,
        1.2 + c * 2.2
      );
    }
    // A radial skyline. Each tower has two visible facades and roof lights.
    for(let i=0;i<124;i++){
      const [a,b,c]=specks[i];
      const t=tau*i/124+clock*.021;
      const cluster=.54+.46*cos(t*7+sin(t*3));
      const h=R*(.024+cluster*(.065+.23*b**4));
      const w=R*(.013+.013*c);
      const u=cos(t),v=sin(t);
      const x=X+R*u,y=Y+R*v;
      const tone=i%9===0?red:white;
      const bright=.21+.46*c;
      function edge(l,k,m,n,f){
        line(x+u*k-v*l,y+v*k+u*l,x+u*n-v*m,y+v*n+u*m,tone,bright*f);
      }
      edge(-w,0,-w,h,1);
      edge(w,0,w,h,.49);
      edge(.25*w,0,.25*w,h,1.07);
      edge(-w,h,w,h,1.24);
      for(let j=2;j<h;j+=3.3) edge(-w,j,.22*w,j,.6);
      if(h>.18*R){
        edge(0,h,0,h+R*.052,.94);
        dot(x+u*(h+R*.052),y+v*(h+R*.052),red,1.5,7);
      }
    }
    // Two satellites, occluded by the far side of the globe.
    for(let i=0;i<2;i++){
      const rotation=i===0?-.51:.68;
      const theta=clock*(i===0?.51:-.38)+i*2.5;
      const rx=R*(1.36+i*.12), ry=R*.53;
      const limit=Math.asin(Math.sqrt((rx*rx-R*R)/(rx*rx-ry*ry)));
      arc(X,Y,rx,ry,-limit,limit,i?ice:red,.6,rotation,44);
      arc(X,Y,rx,ry,PI,limit,i?ice:red,.6,rotation,44);
      const dx=rx*cos(theta),dy=ry*sin(theta);
      if(dx*dx+dy*dy>R*R){
        const x=X+dx*cos(rotation)-dy*sin(rotation);
        const y=Y+dx*sin(rotation)+dy*cos(rotation);
        dot(x,y,i?ice:red,1.6,14);
        dot(x,y,white,1.5,5);
      }
    }
    for (let i = 0; i < [110, 240, 440][quality]; i++) {
      const [a, b, c] = specks[i],
        t = a + time * 0.024;
      const dist = 0.322 + 0.019 * b + 0.012 * c;
      dot(
        X + W * dist * cos(t),
        Y + H * dist * sin(t) * (portrait ? 0.71 : 0.93) - W * 0.032 * cos(t),
        i % 8 ? ice : white,
        0.22 + c * 0.38,
        1 + c * 2.6
      );
    }
  }
  // Each satellite is an independent miniature building, projected from its own local axes.
  function pavilion(task,s,g){
    const {x,y,hinh,dang}=task;
    const t=clock*(dang?1:.24);
    const a=.54+.27*sin(time*.29+x/W)+mx*.14;
    const cs=cos(a),sn=sin(a);
    function P(u,v,h){
      return [x+s*(cs*u-sn*v),y+s*((sn*u+cs*v)*.39-.90*h)];
    }
    function E(p,q,c=ice,f=.7){line(...p,...q,c,g*f)}
    function lamp(p,c=red,k=1){dot(...p,c,g*1.55,10*k);dot(...p,white,g,3*k)}
    function slab(h,w,d,c=ice,k=.8,offset=0){
      for(const side of [-1,1]){
        E(P(-w+offset,d*side,h),P(w+offset,d*side,h),c,k);
        E(P(w*side+offset,-d,h),P(w*side+offset,d,h),c,k);
      }
    }
    function circle3(radius,h,c=ice,k=.8,n=60){
      let prev;
      for(let j=0;j<=n;j++){
        const a=tau*j/n, p=P(radius*cos(a),radius*sin(a),h);
        if(prev)E(prev,p,c,k);
        prev=p;
      }
    }
    function skin(j,n,h,r,angle=0){
      const th=j*tau/n+angle;
      return P(r*cos(th),r*sin(th),h);
    }
    if(hinh==='nha'){
      // Cantilevered courtyard villa, three terraces, illuminated stairs.
      for(let i=0;i<3;i++){
        const h=-.5+i*.52,u=i===1?-.14:.06;
        slab(h,.82,.57,white,1.15,u);
        slab(h+.052,.82,.57,ice,.66,u);
        if(i===2)break;
        for(let j=-4;j<=4;j++){
          E(P(j*.15,.46,h),P(j*.15,.46,h+.52),ice,j%4?.36:1);
          E(P(.62,j*.11,h),P(.62,j*.11,h+.52),ice,.53);
        }
        for(let j=0;j<6;j++)E(P(-.56+j*.07,.52,h+j*.083),P(-.56+j*.07,.75,h+j*.083),white,.62);
      }
      const scan=.49*sin(t*1.52);
      slab(scan,.92,.64,red,1.72);
      for(let j=0;j<19;j++)E(P(-.92,j*.07-.63,scan),P(.92,j*.07-.63,scan),red,.2);
      lamp(P(.92,.64,scan));
    }else if(hinh==='banve'){
      // Exploded structural model. Each plan lifts from its columns.
      const lift=.37+.044*sin(t);
      for(let i=-2;i<=2;i++){
        const h=i*lift;
        slab(h,.69,.54,i===0?red:white,1.1);
        for(let j=-2;j<=2;j++)E(P(j*.24,-.52,h),P(j*.24,.54,h),ice,.38);
        E(P(-.68,0,h),P(.68,0,h),ice,.61);
        E(P(-.22,0,h),P(-.22,.54,h),white,.93);
      }
      for(const j of [-1,1])for(const k of [-1,1])
        E(P(.57*j,.44*k,-.95),P(.57*j,.44*k,.95),ice,.58);
      slab(0,.18,.19,red,2,.35);lamp(P(.53,.19,0));
    }else if(hinh==='song'){
      // Acoustic pavilion, a pair of oscillating ruled shells.
      for(let j=0;j<=40;j++){
        const u=j/20-1;
        const h=.21+.29*cos(u*3.9+t*.75)+.11*sin(8*u-t)*(1+level);
        const l=P(u,-.5,h),r=P(u,.5,.42-h);
        E(l,r,j%8?ice:white,.64);
        E(r,P(u,.56,-.43),ice,.42);
        if(j%5===0)E(P(u,0,-.44),P(u,0,.15+.26*cos(t*4+u*5)),red,1.1);
      }
      slab(-.44,1,.56,white,1);
    }else if(hinh==='phieu'){
      // Twisted diagrid tower with a red inspection lift.
      for(let j=0;j<11;j++){
        const h=j*.158-.78;
        const twist=j*.098+.14*sin(t*.74);
        const r=.43+.15*cos(j*.61);
        for(let i=0;i<8;i++){
          const p=skin(i,8,h,r,twist);
          E(p,skin(i+1,8,h,r,twist),j===7?red:ice,.63);
          if(j<10)E(p,skin(i+(j%2),8,h+.158,.43+.15*cos((j+1)*.61),twist+.098),white,.68);
        }
      }
      circle3(.67,.68*sin(t),red,1.4);
      lamp(P(0,0,.94));E(P(0,0,.74),P(0,0,.94),white);
    }else if(hinh==='dongho'){
      // Orbital observatory with a meridian arch and a moving gnomon.
      circle3(.82,-.35,white,1);
      circle3(.66,-.48,ice);
      for(let i=0;i<32;i++){
        const p=skin(i,32,-.35,.82);
        E(p,skin(i,32,-.48,.66),ice,.52);
        E(p,skin(i,32,-.35,i%4?.75:.59),white,1);
      }
      for(let k=0;k<4;k++){
        let prev;
        for(let i=0;i<=40;i++){
          const th=i*PI/40;
          const p=skin(k,8,.83*sin(th)-.35,.77*cos(th),time*.09);
          if(prev)E(prev,p,ice,.82);
          prev=p;
        }
      }
      const tip=P(.56*cos(time),.56*sin(time),.62);
      E(P(0,0,-.35),tip,red,1.8);lamp(tip);
    }else{
      for(let j=0;j<8;j++)for(let i=0;i<12;i++){
        const point=(k,m)=>skin(k,12,.79*sin(m*PI/8),.83*cos(m*PI/8),m*.25+t*.2);
        E(point(i,j),point(i+1,j),ice,.65);
        E(point(i,j),point(i,j+1),j===3?red:white,.73);
        E(point(i,j),point(i+1,j+1),ice,.32);
      }
    }
    // A floating foundation with caissons underneath and a perimeter progress light.
    const floor=(hinh==='phieu'||hinh==='banve')?1.11:.91;
    const base=y+floor*s;
    arc(x,base,s*.96,s*.234,0,tau,ice,g*.68,0,68);
    arc(x,base+s*.075,s*.82,s*.19,0,tau,white,g*.58);
    for(let i=0;i<18;i++){
      const th=tau*i/18;
      E([x+s*.82*cos(th),base+s*(.075+.19*sin(th))],[x+s*.24*cos(th),base+s*(.39+.06*sin(th))],ice,.36);
    }
    const length=task.pct===null?.58:tau*task.pct/100;
    const from=task.pct===null?time*.8:0;
    arc(x,base,s*.96,s*.234,from,length,dang?red:ice,g*1.8,0,70);
    lamp([x+s*.96*cos(from+length),base+s*.234*sin(from+length)],dang?red:ice,.74);
  }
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
      start = R * 1.05,
      end = d - size * 0.94;
    if (end < start) return;
    const active = task.dang,
      strands = active ? [6, 10, 15][quality] : 3;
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
          if (t > 0) line(px, py, x, y, j % 4 ? ice : red, g * (active ? 0.32 : 0.22));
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
    const rx = (W - areaRight) * (portrait ? 0.374 : 0.393),
      ry = portrait ? Math.min(free() * 0.4, W * 0.72) : free() * 0.418;
    const nominal = Math.min(
      portrait ? W * 0.09 : W * 0.061,
      free() * 0.101,
      (2.18 * Math.min(rx, ry)) / Math.max(n, 1)
    );
    const cy = Y;
    const slope = portrait ? -0.058 : -0.114;
    const tracks = Math.min(6, n);
    function track(i) {
      return tracks < 2 ? 1 : 1 - (0.245 * ((i * 7) % tracks)) / (tracks - 1);
    }
    for (let j = 0; j < tracks; j++) {
      const factor = track(j);
      arc(X, cy, rx * factor, ry * factor, 0, tau, ice, 0.17 * (1 - (window.MilGoc ? MilGoc.h : 0)), slope, 260);
      arc(X, cy, rx * factor, ry * factor, j + time * 0.035, 0.36, white, 0.67 * (1 - (window.MilGoc ? MilGoc.h : 0)), slope, 48);
    }
    tasks.forEach((task, i) => {
      const target = angle + (i * tau) / n;
      if (instant || task.angle === undefined) task.angle = target;
      else
        task.angle +=
          Math.atan2(sin(target - task.angle), cos(target - task.angle)) * (1 - Math.exp(-dt * 8));
      const a = task.angle + 0.13 * sin(task.angle * 2 + time * 0.19) * (selected < 0 ? 1 : 0);
      const z = 0.5 + 0.5 * sin(a - 0.46);
      const chosen = task.id === focusId;
      task.near += ((chosen ? 1 : 0) - task.near) * (1 - Math.exp(-dt * 6));
      const f = task.near;
      task.scale = 0.79 + z * 0.32 + f * 0.34;
      task.alpha = (0.65 + 0.35 * z) * (task.dang ? 1 : 0.76);
      if (selected >= 0) task.alpha = chosen ? 1 : task.alpha * 0.62;
      task.side = cos(a) > 0 ? 1 : -1;
      task.s = nominal * task.scale;
      const pad = task.s * 1.39;
      const k = track(i) * (1 - f) + f;
      const tx = rx * k * cos(a),
        ty = ry * k * sin(a);
      task.x = clamp(X + tx * cos(slope) - ty * sin(slope), pad, W - pad);
      task.y = clamp(cy + ty * cos(slope) + tx * sin(slope), pad, H - pad);
      { const q = window.MilHut || 0; if (q) { task.x += (X - task.x) * q; task.y += (Y - task.y) * q; task.s *= 1 - 0.8 * q; task.alpha *= 1 - q; if (q > 0.98) { task.alpha = 0; return; } } }
      if (!draw) return;
      const g = task.alpha * 1.07 * Math.max(1, Math.sqrt(dpr));
      stream(task,task.s,g*.59);
      pavilion(task,task.s,g);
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
    if (!seen.has(focusId)) focusId = null;
    layout(0, false, false);
  }
  // focus(null) eases back to the earlier orbit.
  // getPositions returns centers in viewport CSS pixels; scale is relative to task size.
  // Listen on window for "mil-task" and read event.detail.id.
  (window.MilKieu = window.MilKieu || {}).arch = {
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
    R = Math.min(W * (portrait ? 0.162 : 0.14), free() * (portrait ? 0.149 : 0.196));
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
    if (window.MilMenuVe) { const m = Math.max(1, Math.sqrt(dpr)); window.MilMenuVe('arch', { line: (a, b, c, d, e, g) => line(a, b, c, d, e, g * m), dot: (a, b, c, g, z) => dot(a, b, c, g * m, z), arc: (a, b, c, d, e, f, h, g, i, j) => arc(a, b, c, d, e, f, h, g * m, i, j), ice, white, red, gold: [1, 0.62, 0.2], time, clock, level: U.voice.value, mx, my, quality, W: W - areaRight, H, X, Y, R, portrait }); }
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
