// Giao diện "Mil Earth": hình do ChatGPT viết theo ý anh Kiên. Ghép vào trạm có thêm: chừa chỗ cho chữ (setArea), tạm dừng (pause), toạ độ lõi (getCore).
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
  // Geographic data only. Natural Earth land, via
  // https://cdn.jsdelivr.net/npm/world-atlas@2.0.2/land-50m.json
  // Rasterize vector coastlines once, offline. No image assets.
  function makeCoastlines(){
    const data=window.MIL_COAST;
    const map=document.createElement("canvas");
    map.width=2048;
    map.height=1024;
    const ctx=map.getContext("2d");
    ctx.fillStyle="black";
    ctx.fillRect(0,0,map.width,map.height);
    ctx.fillStyle="white";
    const {scale,translate}=data.transform;
    const arcs=data.arcs.map(deltas=>{
      let lon=0,lat=0;
      return deltas.map(([dx,dy])=>{
        lon+=dx;
        lat+=dy;
        return [(180+translate[0]+lon*scale[0])*map.width/360,
                (90-translate[1]-lat*scale[1])*map.height/180];
      });
    });
    for(const polygon of data.objects.land.geometries[0].arcs){
      ctx.beginPath();
      for(const ring of polygon){
        let first=true;
        for(const index of ring){
          const points=index<0?arcs[~index].slice().reverse():arcs[index];
          for(const [x,y] of points){
            if(first) ctx.moveTo(x,y);
            else ctx.lineTo(x,y);
            first=false;
          }
        }
        ctx.closePath();
      }
      ctx.fill("evenodd");
    }
    return new T.CanvasTexture(map);
  }
  const landMask=makeCoastlines();

  const disc = new T.PlaneGeometry(2, 2);
  function body(isEarth) {
    const uniforms = { ...U, land: uniform(landMask), center: uniform(new T.Vector2()), size: uniform(1), opacityK: uniform(1) };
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
      uniform vec2 origin,center;
      uniform sampler2D land;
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
          isEarth
            ? `

        // Inverse orthographic projection, looking at Southeast Asia at startup.
        vec3 normal=vec3(p.x,-p.y,z);
        vec2 axis=mat2(.968,-.25,.25,.968)*normal.xy;
        float latitude=asin(clamp(axis.y*.966+z*.259,-1.,1.));
        float longitude=atan(axis.x,z*.966-axis.y*.259)+1.81+phase*.068;
        vec2 uv=vec2(fract(.5+longitude/6.2831853),.5+latitude/3.14159265);
        float ground=texture2D(land,uv).r;
        vec3 light=normalize(vec3(-.89,.44,.36));
        float face=dot(normal,light);
        float day=smoothstep(-.17,.24,face);
        float sunlit=max(0.,face);
        float terrain=field(uv*vec2(115.,62.));
        vec3 ocean=mix(vec3(.004,.028,.117),vec3(.015,.29,.58),sunlit);
        vec3 soil=mix(vec3(.018,.23,.13),vec3(.62,.55,.29),
          smoothstep(.28,.75,terrain+.13*cos(abs(latitude)*12.)));
        vec3 surface=mix(ocean,soil,ground);
        surface=mix(surface,vec3(.72,.9,1.),smoothstep(1.13,1.46,abs(latitude)+.13*terrain));
        surface*=.16+.84*day*(.44+.56*sunlit);
        float glint=pow(max(0.,dot(normal,normalize(light+vec3(0,0,1)))),42.);
        surface+=vec3(.34,.48,.57)*glint*(1.-ground);
        // Synthetic lights, limited to land on the night side.
        float city=pow(noise(uv*vec2(720.,360.)),7.)*smoothstep(.32,.73,terrain);
        surface+=vec3(2.5,1.26,.41)*city*ground*(1.-day);
        vec2 air=vec2(sin(longitude+phase*.009),latitude)*vec2(9.,8.);
        air.y+=cos(longitude+phase*.009)*2.;
        air+=field(air*.72+phase*.014)*2.9;
        float cloud=smoothstep(.54,.79,field(air*2.1))*.66;
        surface=mix(surface,vec3(.84,.94,1.)*(.08+.92*day),cloud);
        float edge=r-1.;
        float rim=exp(-abs(edge)*48.)+.44*exp(-abs(edge)*11.);
        vec3 haze=mix(vec3(.075,.54,1.),vec3(1.,.12,.03),heat);
        vec3 c=surface*(1.-smoothstep(-.008,.006,edge));
        c+=haze*rim*(.49+.57*day+voice*.34);
        c+=vec3(.43,.74,1.)*exp(-abs(edge)*115.)*(.42+.52*day);
        gl_FragColor=vec4(c*gain,1.);
        `
            : `
        float light=.5+.5*dot(normalize(origin-center),dir);
        float rim=exp(-abs(r-1.)*36.);
        float bands=.55+.45*sin(35.*p.y+6.*z+phase*.55);
        float v=.066*(1.+bands)*step(r,1.)+rim*.89+.27*exp(-abs(r-1.)*6.);
        vec3 c=mix(vec3(.05,.38,.9),vec3(.35,.85,1.),light)*v*(.24+light);
        c+=vec3(1.,.36,.085)*pow(light,12.)*(rim+.42*exp(-abs(r-1.)*5.));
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
  const earth = body(true),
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
 vec3 bg=vec3(.002,.007,.016)+vec3(.004,.05,.125)*exp(-1.52*abs(r-1.))
 + vec3(.002,.012,.027)*exp(-7.*abs(r-.37));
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
    place(earth, X, Y, R, 1);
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
    // Two satellites, occluded by the far side of the globe.
    for(let i=0;i<2;i++){
      const rotation=i===0?-.51:.68;
      const theta=clock*(i===0?.51:-.38)+i*2.5;
      const rx=R*(1.36+i*.12), ry=R*.53;
      const limit=Math.asin(Math.sqrt((rx*rx-R*R)/(rx*rx-ry*ry)));
      arc(X,Y,rx,ry,-limit,PI+limit*2,ice,.42,rotation,132);
      const dx=rx*cos(theta),dy=ry*sin(theta);
      if(dy>0||dx*dx+dy*dy>R*R){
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
      start = R * 1.01,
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
    const rx = (W - areaRight) * (portrait ? 0.367 : 0.41),
      ry = portrait ? Math.min(free() * 0.4, W * 0.72) : free() * 0.418;
    const nominal = Math.min(
      portrait ? W * 0.08 : W * 0.052,
      free() * 0.090,
      (2.18 * Math.min(rx, ry)) / Math.max(n, 1)
    );
    const cy = Y;
    const slope = portrait ? -0.058 : -0.114;
    const tracks = Math.min(6, n);
    function track(i) {
      return tracks < 2 ? 1 : 1 - (0.392 * ((i * 7) % tracks)) / (tracks - 1);
    }
    for (let j = 0; j < tracks; j++) {
      const factor = track(j);
      arc(X, cy, rx * factor, ry * factor, 0, tau, ice, 0.32 * (1 - (window.MilGoc ? MilGoc.h : 0)), slope, 260);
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
      task.scale = 0.68 + z * 0.42 + f * 0.34;
      task.alpha = (0.5 + 0.5 * z) * (task.dang ? 1 : 0.76);
      if (selected >= 0) task.alpha = chosen ? 1 : task.alpha * 0.62;
      task.side = cos(a) > 0 ? 1 : -1;
      task.s = nominal * task.scale;
      const pad = task.s * 1.59;
      const k = track(i) * (1 - f) + f;
      const tx = rx * k * cos(a),
        ty = ry * k * sin(a);
      task.x = clamp(X + tx * cos(slope) - ty * sin(slope), pad, W - pad);
      task.y = clamp(cy + ty * cos(slope) + tx * sin(slope), pad, H - pad);
      { const q = window.MilHut || 0; if (q) { task.x += (X - task.x) * q; task.y += (Y - task.y) * q; task.s *= 1 - 0.8 * q; task.alpha *= 1 - q; if (q > 0.98) { task.alpha = 0; return; } } }
      if (!draw) return;
      const g = task.alpha * 1.28 * Math.max(1, Math.sqrt(dpr));
      place(worlds[i], task.x, task.y, task.s * 1.075, g);
      stream(task, task.s, g * 0.41);
      if (i % 3 === 0) {
        arc(task.x, task.y, task.s * 1.59, task.s * 0.38, 0, tau, ice, 0.7 * g, -0.34, 100);
        arc(task.x, task.y, task.s * 1.51, task.s * 0.35, 0, PI, white, 0.83 * g, -0.34, 60);
      }
      const moon = time * 0.62 + i;
      dot(task.x + task.s * 1.4 * cos(moon), task.y + task.s * 1.4 * sin(moon), white, g, 9);

      hologram(task, task.s * 0.84, g);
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
    if (!seen.has(focusId)) focusId = null;
    layout(0, false, false);
  }
  // focus(null) eases back to the earlier orbit.
  // getPositions returns centers in viewport CSS pixels; scale is relative to task size.
  // Listen on window for "mil-task" and read event.detail.id.
  (window.MilKieu = window.MilKieu || {}).earth = {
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
    U.gain.value += (brightness * (1 + breath * 2 + level * 0.31) * (window.MilGoc ? 1 - (1 - (portrait ? 0.54 : 0.34)) * MilGoc.h : 1) - U.gain.value) * fade;
    U.phase.value = clock;
    R = Math.min(W * (portrait ? 0.132 : 0.11), free() * (portrait ? 0.132 : 0.158));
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
    if (window.MilMenuVe) { const m = Math.max(1, Math.sqrt(dpr)); window.MilMenuVe('earth', { line: (a, b, c, d, e, g) => line(a, b, c, d, e, g * m), dot: (a, b, c, g, z) => dot(a, b, c, g * m, z), arc: (a, b, c, d, e, f, h, g, i, j) => arc(a, b, c, d, e, f, h, g * m, i, j), ice, white, red, gold: [1, 0.62, 0.2], time, clock, level: U.voice.value, mx, my, quality, W: W - areaRight, H, X, Y, R, portrait }); }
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
