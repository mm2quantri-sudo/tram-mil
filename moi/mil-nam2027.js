// Cảnh Năm mới 2027, ChatGPT vẽ
// Trạm Mil • Đêm bên sông 2027. Load after THREE and #mc.
// All coordinates exposed to callers are CSS pixels.
(() => {
  "use strict";
  const T = THREE,
    tau = Math.PI * 2,
    { sin, cos, PI } = Math;
  const clamp = (x, l = 0, h = 1) => Math.min(h, Math.max(l, x));
  const renderer = new T.WebGLRenderer({
    alpha: false,
    antialias: true,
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
      points,
    );
    let n = 0;
    return {
      put(x, y, color, strength, size = 1) {
        if (n >= xyz.length) return;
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
    dots = batch(13000, true);
  const ice = [0.35, 0.82, 1],
    white = [0.79, 0.95, 1],
    red = [1, 0.085, 0.028],
    blue = [0.09, 0.46, 0.87];
  function line(x, y, x2, y2, c = ice, g = 1) {
    if (background) g *= attenuate((x + x2) * 0.5, (y + y2) * 0.5);
    lines.put(x, y, c, g);
    lines.put(x2, y2, c, g);
  }
  function dot(x, y, c, g, size) {
    if (background) g *= attenuate(x, y);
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
 }`,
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
 uniform vec2 screenSize,origin;uniform float radius,heat,phase;
 void main(){
 vec2 p=(vec2(v.x,1.-v.y)*screenSize-origin)/max(radius,1.);
 float r=length(p);
 vec3 c=texture2D(raw,v).rgb;
 vec3 glow=texture2D(nearGlow,v).rgb*.82+texture2D(farGlow,v).rgb*1.32;
 float h=abs(v.y-.186);
 vec3 bg=vec3(.009,.024,.071)+vec3(.022,.083,.154)*exp(-7.*h)
 +vec3(.04,.025,.08)*exp(-3.*abs(v.y-.52))
 +vec3(.013,.071,.094)*exp(-2.*abs(r-1.));
 if(v.y<.186) bg*=.63;
 vec3 outColor=bg+1.-exp(-1.45*c-glow);
 gl_FragColor=vec4(outColor,1.);
 }`,
  );
  function soften(src, dst, x, y) {
    blur.uniforms.src.value = src.texture;
    blur.uniforms.delta.value.set(x / dst.width, y / dst.height);
    quad.material = blur;
    renderer.setRenderTarget(dst);
    renderer.render(post, camera);
  }
  // Mil, articulated in local units. The feet are at zero and the roof reaches 4.15.
  const studio = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 10000);
  lens.position.z = 5000;
  function joint(parent, x = 0, y = 0, z = 0) {
    const obj = new T.Group();
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const stage = joint(studio),
    mil = joint(stage),
    jacket = joint(mil, 0, 1),
    head = joint(jacket, 0, 1.78);
  const paint = (color, roughness = 0.65, metalness = 0.04) =>
    new T.MeshStandardMaterial({ color, roughness, metalness });
  const vermilion = paint(0xe00812, 0.4),
    cream = paint(0xffdfb9),
    dark = paint(0x25252b),
    ink = paint(0x141318),
    sole = paint(0x514845),
    silver = paint(0xc2cdd2, 0.46, 0.56),
    shirt = paint(0xfff6e7),
    eyeMat = paint(0x100e10, 0.21),
    glass = paint(0xeb8f34),
    tongue = paint(0xee4352);
  const neon = (color) => new T.MeshBasicMaterial({ color });
  const cyanLamp = neon(0x8befff),
    redLamp = neon(0xff2632),
    whiteLamp = neon(0xffffff);
  function add(parent, geo, mat, x, y, z) {
    const obj = new T.Mesh(geo, mat);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const sphere = new T.SphereGeometry(1, 22, 16);
  function oval(parent, mat, x, y, z, w, h, d) {
    const o = add(parent, sphere, mat, x, y, z);
    o.scale.set(w, h, d);
    return o;
  }
  function block(parent, mat, x, y, z, w, h, d, b = 0.035) {
    const geom = new T.BoxGeometry(w, h, d, 8, 8, 8),
      points = geom.attributes.position,
      normals = geom.attributes.normal;
    const v = new T.Vector3(),
      p = new T.Vector3();
    b = Math.min(b, w * 0.49, h * 0.49, d * 0.49);
    for (let i = 0; i < points.count; i++) {
      v.fromBufferAttribute(points, i);
      p.set(
        clamp(v.x, b - w / 2, w / 2 - b),
        clamp(v.y, b - h / 2, h / 2 - b),
        clamp(v.z, b - d / 2, d / 2 - b),
      );
      v.sub(p).normalize();
      normals.setXYZ(i, v.x, v.y, v.z);
      p.addScaledVector(v, b);
      points.setXYZ(i, p.x, p.y, p.z);
    }
    return add(parent, geom, mat, x, y, z);
  }
  function form(parent, mat, path, x, y, z, d, b = 0.012) {
    const shape = new T.Shape(path.map(([u, v]) => new T.Vector2(u, v)));
    return add(
      parent,
      new T.ExtrudeGeometry(shape, { depth: d, bevelThickness: b, bevelSize: b, bevelSegments: 3 }),
      mat,
      x,
      y,
      z,
    );
  }
  function stroke(parent, mat, coords, r) {
    const curve = new T.CatmullRomCurve3(coords.map((q) => new T.Vector3(...q)));
    return add(parent, new T.TubeGeometry(curve, 18, r, 7, false), mat, 0, 0, 0);
  }
  function mBay(parent, x, y, z, w, h, d, b) {
    const pts = [
      [0, 0],
      [0, 1],
      [1, 1],
      [1, 0],
      [0.71, 0],
      [0.71, 0.57],
      [0.63, 0.57],
      [0.63, 0],
      [0.36, 0],
      [0.36, 0.57],
      [0.28, 0.57],
      [0.28, 0],
    ];
    return form(
      parent,
      vermilion,
      pts.map(([u, v]) => [w * u, h * v]),
      x,
      y,
      z,
      d,
      b,
    );
  }
  // House-shaped head, recessed side windows and twin roof trusses.
  block(head, cream, 0, 0, 0, 1.96, 1.38, 1.34, 0.15);
  for (const sign of [-1, 1]) {
    block(head, sole, 0.981 * sign, 0.01, 0, 0.018, 0.52, 0.38);
    block(head, glass, 0.994 * sign, 0.01, 0, 0.02, 0.43, 0.29);
    block(head, cream, 1.004 * sign, 0.01, 0, 0.02, 0.42, 0.035);
  }
  block(head, vermilion, 0, 0.632, -0.05, 2.12, 0.45, 1.4, 0.063);
  mBay(head, -1.08, 0.39, 0.608, 1.048, 0.515, 0.181, 0.018);
  mBay(head, 0.032, 0.39, 0.608, 1.048, 0.515, 0.181, 0.018);
  block(head, vermilion, 0.735, 0.93, -0.28, 0.19, 0.26, 0.2);
  form(
    head,
    vermilion,
    [
      [0, 0.22],
      [0.012, 0.29],
      [0.06, 0.332],
      [0.216, 0.332],
      [0.26, 0.3],
      [0.27, 0.2],
      [0.23, 0.15],
      [0.085, 0.09],
      [0.085, 0.072],
      [0.272, 0.072],
      [0.272, 0],
      [0, 0],
      [0, 0.105],
      [0.037, 0.15],
      [0.19, 0.22],
      [0.19, 0.26],
      [0.077, 0.26],
      [0.077, 0.22],
    ],
    0.602,
    1.03,
    -0.34,
    0.14,
  );
  const eyes = [],
    brows = [],
    shut = [];
  for (const side of [-1, 1]) {
    const eye = joint(head, side * 0.445, -0.017, 0.68);
    oval(eye, eyeMat, 0, 0, 0, 0.092, 0.14, 0.049);
    oval(eye, whiteLamp, -0.022, 0.049, 0.048, 0.018, 0.021, 0.008);
    eyes.push(eye);
    const brow = block(head, ink, side * 0.45, 0.22, 0.69, 0.338, 0.087, 0.085, 0.038);
    brows.push(brow);
    shut.push(
      stroke(
        head,
        ink,
        [
          [side * 0.55, 0.002, 0.69],
          [side * 0.44, -0.039, 0.695],
          [side * 0.33, 0.002, 0.69],
        ],
        0.021,
      ),
    );
  }
  const smile = stroke(
    head,
    ink,
    [
      [-0.193, -0.26, 0.69],
      [-0.08, -0.311, 0.69],
      [0.057, -0.316, 0.69],
      [0.17, -0.27, 0.69],
      [0.237, -0.206, 0.69],
    ],
    0.018,
  );
  const mouth = joint(head, 0, -0.275, 0.696);
  oval(mouth, ink, 0, 0, 0, 0.17, 0.118, 0.031);
  oval(mouth, tongue, 0.016, -0.055, 0.024, 0.102, 0.044, 0.013);
  const worry = stroke(
    head,
    ink,
    [
      [-0.13, -0.34, 0.69],
      [0, -0.28, 0.69],
      [0.13, -0.34, 0.69],
    ],
    0.019,
  );
  oval(jacket, shirt, 0, 1, 0, 0.29, 0.25, 0.28);
  block(jacket, dark, 0, 0.48, 0, 1.13, 1.03, 0.74, 0.17);
  block(jacket, shirt, 0, 0.55, 0.35, 0.45, 0.84, 0.1);
  for (const side of [-1, 1]) {
    const panel = block(jacket, dark, side * 0.37, 0.48, 0.365, 0.43, 0.93, 0.15, 0.06);
    panel.rotation.z = -side * 0.06;
    form(
      jacket,
      ink,
      [
        [0, 0],
        [side * 0.18, 0.37],
        [side * 0.32, 0.3],
      ],
      side * 0.13,
      0.64,
      0.443,
      0.05,
    );
    block(jacket, ink, 0.385 * side, 0.48, 0.45, 0.31, 0.23, 0.052);
    block(jacket, dark, 0.385 * side, 0.57, 0.485, 0.32, 0.07, 0.044);
    block(jacket, ink, side * 0.29, -0.445, 0, 0.51, 0.99, 0.59, 0.135);
    block(jacket, dark, side * 0.32, -0.36, 0, 0.52, 0.33, 0.61, 0.07);
    block(jacket, sole, side * 0.32, -0.914, 0.108, 0.616, 0.163, 0.92, 0.067);
    block(jacket, ink, side * 0.32, -0.793, 0.1, 0.615, 0.32, 0.89, 0.115);
    for (let j = 0; j < 3; j++)
      block(jacket, dark, side * 0.32, -0.665 + j * 0.058, 0.403, 0.36, 0.033, 0.07);
    block(jacket, vermilion, side * 0.32, -0.902, 0.566, 0.195, 0.047, 0.034);
  }
  mBay(jacket, 0.24, 0.46, 0.52, 0.123, 0.115, 0.012, 0.003);
  mBay(jacket, 0.374, 0.46, 0.52, 0.123, 0.115, 0.012, 0.003);
  block(jacket, vermilion, 0.52, 0.606, 0.514, 0.044, 0.043, 0.021);
  const arm = joint(jacket, -0.55, 0.8, 0);
  oval(arm, dark, -0.15, -0.17, 0.045, 0.208, 0.372, 0.21).rotation.z = -0.72;
  oval(arm, dark, -0.37, -0.121, 0.194, 0.177, 0.31, 0.19).rotation.z = 0.36;
  oval(arm, ink, -0.45, 0.076, 0.261, 0.203, 0.105, 0.206);
  const hand = joint(arm, -0.51, 0.214, 0.332);
  oval(hand, cream, 0, 0, 0, 0.185, 0.205, 0.176);
  const ruler = joint(hand, 0.045, 0.06, 0.095);
  ruler.rotation.z = 0.36;
  ruler.rotation.z = 0.57;
  block(ruler, silver, 0, 0.61, 0, 0.032, 1.36, 0.032, 0.006);
  const tip = joint(ruler, 0, 1.32, 0);
  oval(tip, whiteLamp, 0, 0, 0, 0.086, 0.086, 0.086);
  for (let j = 0; j < 3; j++) oval(hand, cream, -0.099, 0.113 - j * 0.079, 0.159, 0.098, 0.051, 0.066);
  oval(hand, cream, 0.083, 0.035, 0.165, 0.071, 0.14, 0.067).rotation.z = -0.42;
  oval(jacket, dark, 0.641, 0.583, 0, 0.2, 0.365, 0.226).rotation.z = 0.51;
  oval(jacket, ink, 0.704, 0.299, 0.11, 0.19, 0.291, 0.198).rotation.z = -0.47;
  oval(jacket, cream, 0.62, 0.174, 0.217, 0.128, 0.155, 0.143);
  const pencil = joint(jacket, 0.56, 0.25, 0.366);
  pencil.rotation.z = 0.27;
  block(pencil, vermilion, 0, 0, 0, 0.069, 0.49, 0.068);
  add(pencil, new T.ConeGeometry(0.05, 0.124, 8), cream, 0, 0.304, 0);
  add(pencil, new T.ConeGeometry(0.021, 0.062, 8), ink, 0, 0.355, 0);
  // Physical circular drafting platform.
  const plinth = joint(stage);
  function deck(radius, y, h, mat) {
    add(plinth, new T.CylinderGeometry(radius, radius, h, 80), mat, 0, y, 0);
  }
  deck(1.39, -0.11, 0.16, ink);
  deck(1.38, -0.195, 0.022, cyanLamp);
  deck(1.3, -0.225, 0.041, dark);
  deck(1.28, -0.036, 0.021, dark);
  for (const r of [1.08, 1.27]) {
    const ring = add(
      plinth,
      new T.TorusGeometry(r, 0.009, 6, 90),
      r === 1.08 ? redLamp : cyanLamp,
      0,
      -0.019,
      0,
    );
    ring.rotation.x = PI / 2;
  }
  for (const side of [-1, 1]) oval(mil, ink, side * 0.32, -0.014, 0.12, 0.416, 0.012, 0.55);
  studio.add(new T.HemisphereLight(0xfff4e6, 0x98acdf, 1.65));
  function light(c, intensity, x, y, z) {
    const source = new T.DirectionalLight(c, intensity);
    source.position.set(x, y, z);
    studio.add(source);
    return source;
  }
  light(0xfff2e8, 2.16, -3, 5, 4);
  light(0x8edaff, 3.6, 3, 2, -3);
  light(0xff3933, 1.52, -3, 1, -3);
  const warning = light(0xff3212, 0, 1, 1, 3);
  let yaw = -0.28,
    pitch = 0;
  const warm = [1, 0.64, 0.26],
    pink = [1, 0.18, 0.39],
    aqua = [0.07, 0.89, 0.84];
  const brass = paint(0xffbe48, 0.29, 0.46),
    spark = neon(0xffdf88);
  const cap = joint(head, -0.24, 0.85, 0);
  cap.rotation.z = 0.27;
  add(cap, new T.ConeGeometry(0.54, 1.25, 28), brass, 0, 0.625, 0);
  for (let i = 0; i < 4; i++) {
    const r = 0.54 - i * 0.13;
    add(
      cap,
      new T.CylinderGeometry(r - 0.045, r, 0.11, 32),
      i % 2 ? spark : vermilion,
      0,
      i * 0.3 + 0.055,
      0,
    );
  }
  oval(cap, spark, 0, 1.26, 0, 0.119, 0.119, 0.119);
  block(jacket, vermilion, 0, 0.98, 0, 1.36, 0.22, 0.94, 0.09);
  const scarf = joint(jacket, -0.28, 0.97, 0.54);
  block(scarf, vermilion, 0, -0.31, 0, 0.21, 0.68, 0.105);
  for (let j = 0; j < 4; j++)
    block(scarf, spark, 0, -0.58 + j * 0.135, 0.06, 0.21, 0.04, 0.019, 0.005).rotation.z = 0.23;
  for (const k of [-1, 1]) oval(head, paint(0xffaa93), k * 0.675, -0.176, 0.673, 0.092, 0.047, 0.009);
  deck(1.56, -0.083, 0.12, brass);
  deck(1.53, -0.016, 0.03, ink);
  const ticks = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), spark, 60),
    tick = new T.Object3D();
  plinth.add(ticks);
  for (let j = 0; j < 60; j++) {
    const a = (tau * j) / 60;
    tick.position.set(1.37 * sin(a), 0.01, 1.37 * cos(a));
    tick.rotation.y = a;
    tick.scale.set(j % 5 ? 0.022 : 0.057, 0.022, j % 5 ? 0.13 : 0.29);
    tick.updateMatrix();
    ticks.setMatrixAt(j, tick.matrix);
  }
  const hands = [1.13, 0.85].map((l) => {
    const h = joint(plinth);
    block(h, spark, 0, 0.02, l / 2, 0.052, 0.025, l, 0.006);
    return h;
  });
  const pos = new T.Vector3();
  let salute = -9;
  window.addEventListener("mil-avatar", () => (salute = time));
  function poseMil() {
    if (R < 0.1) return;
    scarf.rotation.z = -0.16 + 0.08 * cos(time * 1.84);
    const selected = tasks.find((t) => t.id === focusId);
    const rest = mode === "nghi",
      listen = mode === "nghe",
      talk = mode === "noi",
      error = mode === "loi";
    const horizontal = selected ? clamp((selected.x - X) / R, -1, 1) : mx;
    const vertical = selected ? clamp((selected.y - Y) / R, -1, 1) : my;
    yaw += 0.11 * ((selected ? 0 : -0.25) + horizontal * 0.48 + 0.065 * sin(time * 0.89) - yaw);
    pitch += 0.115 * ((rest ? 0.27 : vertical * 0.26) + 0.026 * sin(time * 2) - pitch);
    const blink = rest || (time + 1.5) % 4.6 < 0.129;
    for (let j = 0; j < 2; j++) {
      eyes[j].visible = !blink;
      shut[j].visible = blink;
      eyes[j].scale.y = error ? 1.21 : listen ? 1.13 : 0.97;
      brows[j].rotation.z = (j ? 1 : -1) * (error ? -0.36 : rest ? -0.14 : listen ? 0.29 : 0.15) + 0.05;
      brows[j].position.y = 0.223 + (j === 1 ? 0.044 : 0) + (listen ? 0.049 : 0);
    }
    smile.visible = !error && !talk && !rest;
    worry.visible = error;
    mouth.visible = talk || rest;
    mouth.scale.set(rest ? 0.46 : 1, rest ? 0.31 : 0.46 + U.voice.value + 0.22 * sin(time * 18), 1);
    warning.intensity = error ? 1.2 + sin(time * 6) : 0;
    head.rotation.set(pitch, yaw, (rest ? -0.25 : listen ? 0.16 : 0.044) + 0.033 * sin(time * 1.3));
    head.position.y = 1.79 + 0.024 * sin(time * 2.3) + U.voice.value * 0.048;
    arm.rotation.z = (rest ? 0.74 : listen ? -0.12 : 0.03) + 0.078 * sin(time * 1.76);
    arm.rotation.y = 0.16 + 0.087 * sin(time * 1.17);
    mil.rotation.y = -0.14 + 0.11 * horizontal;
    const scale = R * 0.455;
    stage.scale.setScalar(scale);
    stage.position.set(X - W / 2, H / 2 - Y - R * 0.91, 0);
    stage.rotation.x = 0.19;
    lens.left = -W / 2;
    lens.right = W / 2;
    lens.top = H / 2;
    lens.bottom = -H / 2;
    lens.updateProjectionMatrix();
  }
  function drawMil() {
    if (R < 0.1) return;
    renderer.autoClear = false;
    renderer.state.buffers.depth.setMask(true);
    renderer.clearDepth();
    renderer.render(studio, lens);
    renderer.autoClear = true;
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
    drawMil();
  }
  function resize() {
    W = Math.max(innerWidth, 1);
    H = Math.max(innerHeight, 1);
    portrait = H > W * 1.12;
    dpr = Math.min(
      devicePixelRatio * (quality === 0 ? 0.82 : 1),
      [1, 1.45, 2][quality],
      Math.sqrt([850000, 1700000, 3300000][quality] / (W * H)),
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
        Math.max(1, Math.floor(canvas.height / divisor)),
      );
    }
    U.screenSize.value.set(W, H);
  }
  addEventListener("resize", resize);
  resize();
  const stars = Array.from({ length: 400 }, () => [random(), random(), random()]);
  const hash = (i) => {
    const a = sin(i * 71.321 + 47) * 4217.73;
    return a - Math.floor(a);
  };
  const colors = [warm, pink, ice, warm, red, aqua];
  let background = false;
  function attenuate(x, y) {
    if (window.MilHut) return window.MilGoc && window.MilGoc.h > 0 && y > H * 0.24 && y < H * 0.73 ? 0.45 : 1;
    if (y < topY + height * 1.72 && Math.abs(x - (W - areaRight) * 0.5) < height * 3.94) return 0.085;
    for (let i = 0; i < tasks.length; i++) {
      const b = tasks[i],
        dy = y - b.y;
      if (dy > -1.3 * b.s && dy < b.s * 1.44 + 65 && Math.abs(x - b.x) < (portrait ? 51 : 83))
        return dy > b.s ? 0.13 : 0.27;
    }
    return 1;
  }
  function night() {
    background = true;
    const q = quality,
      sea = H * 0.814,
      dim = window.MilHut ? 0.175 : 0.56;
    for (let i = 0; i < 140 + q * 110; i++) {
      const [u, v, b] = stars[i];
      dot(W * u, v * sea, i % 4 ? white : warm, 0.55 + b * 0.45 * sin(time * 1.7 + i), 1 + b * 3);
    }
    // Two banks, terraced towers, luminous windows and broken reflections.
    const bw = portrait ? 16 : 26;
    for (let i = 0; i < W / bw; i++) {
      const x = i * bw,
        w = bw - 2,
        b = hash(i),
        h = (0.023 + 0.185 * b * b) * H * (0.42 + 1.2 * Math.abs(x / W - 0.5));
      const y = sea - h,
        c = colors[i % 6],
        l = dim * (0.48 + b * 0.36);
      line(x, sea, x, y, ice, l);
      line(x, y, x + w, y, c, l);
      line(x + w, y, x + w, sea, ice, l * 0.55);
      if (b > 0.64) {
        line(x + 4, y, x + 4, y - 9, c, l);
        line(x + 4, y - 9, x + w - 4, y - 9, c, l);
        line(x + w - 4, y - 9, x + w - 4, y, c, l);
        line(x + w / 2, y - 9, x + w / 2, y - 24, c, l);
        dot(x + w / 2, y - 24, red, l * 2, 7);
      }
      for (let j = 4; j < h; j += q ? 5 : 8)
        for (let k = 3; k < w - 2; k += 5) {
          const a = hash(233 * i + j * 7 + k);
          if (a > 0.52) line(x + k, y + j, x + k + 2, y + j, a > 0.83 ? warm : ice, l * a);
        }
      for (let j = 0; j < 22 + q * 12; j++) {
        const u = hash(i * 59 + j),
          v = hash(i * 32 + j + 5),
          xx = x + w * u + 4 * sin(time * 2 + v * 67),
          yy = sea + v * H * 0.19;
        line(xx, yy, xx + 2 + u * 10, yy, j % 3 ? c : warm, dim * (1 - v) * u);
      }
      dot(x, sea, c, dim * 2, 10);
    }
    line(0, sea, W, sea, ice, dim);
    // Twin inclined pylons and fan cables.
    const deckY = sea - H * 0.039;
    for (const side of [-1, 1]) {
      const x = W * (0.5 + side * 0.295),
        y = deckY - H * 0.135;
      for (let j = -2; j <= 2; j++) line(x + j, y, x + side * W * 0.035 + j * 2, sea, warm, dim * 0.65);
      for (let j = -13; j <= 13; j++)
        line(x, y + Math.abs(j) * 0.7, x + j * W * 0.015, deckY, j % 4 ? ice : warm, dim * 0.51);
      dot(x, y, warm, 1.5, 11);
    }
    for (let i = 0; i < 3; i++) line(0, deckY + i * 3, W, deckY + i * 3, i === 1 ? red : warm, dim);
    for (let j = 0; j < 80; j++)
      dot((W * ((j + time * 0.7) % 80)) / 80, deckY - 1, j % 3 ? warm : red, dim, 5);
    const show = elapsedYear >= 0 && elapsedYear < 180;
    const interval = show ? 0.33 : 1.28;
    for (let j = 0; j < (show ? 13 : 3); j++) {
      const k = Math.floor(time / interval) - j;
      shell(k + 12, time - k * interval, show ? 0.88 : 0.94);
    }
    const beat = (show ? elapsedYear : time + 23) % 60;
    if (beat < 5) for (let i = 0; i < 7; i++) shell(772 + i, beat - i * 0.22, 1.27);
    // Staggered fan volley from the waterline.
    const volley = (show ? elapsedYear : time) % 14;
    if (volley < 4.3) for (let j = 0; j < 5; j++) shell(842 + j, volley - 0.14 * j, show ? 0.83 : 0.7);
    if (time - salute < 4) shell(43, time - salute, 1.18);
    background = false;
    if (R > 1) {
      for (let j = 0; j < 2; j++)
        arc(X, Y, R * (1.01 + j * 0.08), R * (1.01 + j * 0.08), 0, tau, j ? warm : ice, 0.49);
      for (let j = 0; j < 60; j++) {
        const a = (j * tau) / 60 + time * 0.05;
        dot(X + R * 1.09 * cos(a), Y + R * 1.09 * sin(a), j % 5 ? warm : red, 1, j % 5 ? 4 : 9);
      }
      tip.getWorldPosition(pos);
      const x = pos.x + W / 2,
        y = H / 2 - pos.y;
      for (let j = 0; j < 24; j++) {
        const a = j * 2.4,
          l = R * 0.36 * ((time * 3.2 + hash(j)) % 1);
        line(
          x + l * 0.25 * cos(a),
          y + l * 0.25 * sin(a),
          x + l * cos(a),
          y + l * sin(a),
          j % 3 ? warm : white,
          1,
        );
        dot(x + l * cos(a), y + l * sin(a), warm, 1, 5);
      }
    }
  }
  function shell(k, t, g) {
    if (t < 0 || t > 3.5) return;
    const a = hash(k),
      x = W * ((k % 2 ? 0.702 : 0.11) + a * 0.18),
      y = H * (0.16 + hash(k + 54) * 0.235);
    if (portrait && celebrate && y < 0.245 * H) g *= 0.35;
    const c = colors[Math.abs(k) % 6],
      kind = Math.abs(k) % 4;
    if (window.MilHut) g *= 0.24;
    const u = t - 0.86;
    if (u < 0) {
      for (let j = 0; j < 22; j++) {
        const v = 1 - t / 0.86 + j * 0.012;
        dot(x + v * W * 0.087, y + v * v * (H * 0.79 - y), warm, g * (1 - j / 22), j ? 4 : 10);
      }
      return;
    }
    const r = Math.min(W * 0.244, H * 0.186) * (0.66 + a * 0.65) * g ** 0.35;
    const N = (quality + 2) * (kind === 1 ? 14 : 23),
      b = g * (1 - u / 2.65);
    dot(x, y, c, 1.2 * b * Math.exp(-7 * u), 65);
    for (let j = 0; j < N; j++) {
      const h = hash(j * 23 + k),
        angle = j * 2.39996;
      const d = r * (kind === 1 ? (j % 4 === 0 ? 0.59 : 1) : kind === 2 ? 0.78 + 0.22 * h : Math.sqrt(h));
      const dx = cos(angle) * d,
        dy = sin(angle) * d * (kind === 1 ? 0.77 : 1);
      const fall = r * (kind === 2 ? 0.23 : 0.07);
      let px, py;
      for (let l = 0; l <= (kind === 2 ? 7 : 4); l++) {
        const v = Math.max(0, u - l * (kind === 2 ? 0.091 : 0.088)),
          s = 1 - Math.exp(-2.3 * v);
        const xx = x + s * dx,
          yy = y + s * dy + fall * v * v;
        if (l) line(px, py, xx, yy, j % 6 ? c : warm, b * (1 - l * 0.126) * 0.91);
        else if (kind === 1) {
          line(x + dx * s * 0.62, y + dy * s * 0.62 + fall * v * v, xx, yy, c, b * 0.56);
          dot(xx, yy, j % 4 ? c : warm, b * 2, 6);
        } else dot(xx, yy, j % 5 ? c : white, b * (kind === 3 ? 1.2 + sin(time * 23 + j) : 1.5), 4 + h * 4);
        px = xx;
        py = yy;
      }
    }
  }
  const year = Date.parse("2026-12-31T17:00:00Z"),
    tet = Date.parse("2027-02-05T17:00:00Z");
  let now, elapsedYear, remaining, finale, celebrate, orbitY, span, topY, height;
  // Tết remains in celebration mode once both targets have passed.
  function updateDate() {
    now = typeof window.MIL_GIO === "function" ? window.MIL_GIO() : Date.now();
    elapsedYear = (now - year) / 1000;
    const dt = (now - tet) / 1000;
    if (dt >= 0) elapsedYear = dt;
    celebrate = elapsedYear >= 0 && (elapsedYear < 10 || dt >= 0);
    remaining = Math.max(0, Math.ceil(((now < year ? year : tet) - now) / 1000));
    finale = !celebrate && remaining <= 10 && !window.MilHut;
    hands[0].rotation.y = PI - (tau * ((now / 60000) % 60)) / 60;
    hands[1].rotation.y = PI - (tau * ((now / 3600000 + 7) % 12)) / 12;
    height = Math.min((W - areaRight) / 9.65, H * 0.085, portrait ? 43 : 65);
    topY = portrait ? Math.max(70, areaTop + 8) : 20;
    const start = topY + height + 24 + (portrait ? 42 : 66);
    const end = H - Math.max(areaBottom, portrait ? 102 : 95) - (portrait ? 88 : 115);
    orbitY = (start + end) / 2;
    span = Math.max(54, (end - start) / 2);
    Y = orbitY + (portrait ? 17 : 21);
    if (!portrait && !window.MilHut) R = Math.min(R, span * 0.423);
    if (finale) {
      R *= 0.54;
      Y = orbitY + span * 0.43;
    }
  }
  const glyph = {
    0: "105061685919080210",
    1: "033039 0969",
    2: "021050616354080969",
    3: "005061635424 5465685909",
    4: "5059 400666",
    5: "600004546568591908",
    6: "60100208195968655404",
    7: "00606219",
    8: "105061635414030210 1405081959686554",
    9: "64140301105061685919",
    N: "09006960",
    G: "61501002081959686535",
    A: "090210506269 0565",
    Y: "003560 3539",
    I: "0060 3039 0969",
    P: "09005061635404",
    H: "0009 0464 6069",
    U: "000819596860",
    T: "0060 3039",
  };
  glyph.O = glyph[0];
  function path(code, x, y, w, h, c, g, thick = 1, fire = false) {
    for (const part of code.split(" ")) {
      let u, v;
      for (let j = 0; j < part.length; j += 2) {
        const a = x + (w * Number(part[j])) / 6,
          b = y + (h * Number(part[j + 1])) / 9;
        if (j) {
          const l = Math.hypot(a - u, b - v) || 1;
          for (let z = 0; z < thick; z++) {
            const d = (z - (thick - 1) / 2) / dpr;
            line(
              u + (d * (b - v)) / l,
              v - (d * (a - u)) / l,
              a + (d * (b - v)) / l,
              b - (d * (a - u)) / l,
              c,
              g,
            );
          }
          if (fire)
            for (let k = 0; k < l; k += 2) {
              const t = k / l,
                m = hash(k + j + x),
                r = 1.7 + 3 * sin(k + time * 5) + Math.max(0, 0.65 - elapsedYear) * 75;
              const xx = u + t * (a - u) + r * cos(m * 27),
                yy = v + t * (b - v) + r * sin(m * 27);
              dot(xx, yy, k % 6 ? warm : white, 1.7, 4 + m * 5);
              if (m > 0.75) dot(xx, yy + ((time * 33 + k) % 29), warm, 0.65, 4);
            }
        }
        u = a;
        v = b;
      }
    }
  }
  function label(text, x, y, h) {
    const w = h * 0.68;
    for (let i = 0; i < text.length; i++) {
      const u = x + (i - (text.length - 1) / 2) * h * 1.1 - w / 2,
        c = text[i];
      path(glyph[{ À: "A", Ờ: "O", Ú: "U", Â: "A" }[c] || c], u, y, w, h, ice, 1.65);
      if ("ÀỜÚÂ".includes(c)) {
        const z = u + w / 2;
        line(z, y - 2, z + (c === "Ú" || c === "Â" ? 2 : -2), y - 4, white, 1.5);
        if (c === "Â") line(z - 2, y - 2, z, y - 4, white, 1.5);
        if (c === "Ờ") line(u + w, y + 2, u + w + 2, y - 2, white, 1.5);
      }
    }
  }
  function countdown() {
    const mini = window.MilHut > 0,
      x = (W - areaRight) * (mini && portrait ? 0.405 : 0.5);
    const yearArt = celebrate && !mini,
      big = finale || yearArt;
    const h = mini
      ? Math.min(15, (W - areaRight) / 25)
      : yearArt
        ? height * 1.34
        : finale
          ? Math.min(span * 0.515, portrait && remaining === 10 ? 86 : 126) *
            (1 + 0.1 * (1 - (now % 1000) / 1000))
          : height;
    const y = mini ? (portrait ? 21 : 9) : finale ? orbitY - h * 0.89 : topY;
    const pitch = h * 0.806;
    const digits = (n) =>
      [86400, 3600, 60, 1]
        .map((d, i) => String(Math.floor(n / d) % [100, 24, 60, 60][i]).padStart(2, "0"))
        .join("");
    const str = yearArt ? "2027" : finale ? String(remaining) : digits(remaining);
    const old = digits(remaining + 1);
    const t = clamp((now % 1000) / 260);
    for (let i = 0; i < str.length; i++) {
      const a = big
        ? x + (i - (str.length - 1) / 2) * pitch
        : x + (Math.floor(i / 2) - 1.5) * pitch * 2.6 + ((i % 2) - 0.5) * pitch;
      const flip = elapsedYear !== 10 && !big && old[i] !== str[i];
      const scale = flip ? 0.24 + 0.76 * Math.abs(cos(PI * t)) : 1;
      const c = big || i < 6 ? warm : white;
      path(
        glyph[flip && t < 0.5 ? old[i] : str[i]],
        a - h * 0.302,
        y + (h * (1 - scale)) / 2,
        h * 0.604,
        h * scale,
        c,
        1.65,
        Math.ceil(dpr * h * (yearArt ? 0.029 : 0.055)),
        yearArt,
      );
    }
    if (!big) {
      for (let j = -1; j <= 1; j++)
        for (const v of [0.34, 0.67]) dot(x + j * pitch * 2.6, y + h * v, warm, 2, h * 0.23);
      if (!mini)
        ["NGÀY", "GIỜ", "PHÚT", "GIÂY"].forEach((s, i) =>
          label(s, x + (i - 1.5) * pitch * 2.6, y + h + 11, portrait ? 9 : 11),
        );
    }
    if (!mini) {
      const r = big ? pitch * str.length * 0.5 + 12 : h * 3.92;
      for (const d of [-1, 1]) {
        const u = x + d * r,
          v = y + h * 0.51;
        line(u, v, u + d * h * (finale ? 0.19 : 0.66), v, warm, 0.82);
        dot(u, v, warm, 2, 10);
        line(u, v - h * 0.12, u, v + h * 0.12, warm, 1.6);
      }
    }
  }
  // Each satellite is an independent miniature building, projected from its own local axes.
  function pavilion(task, s, g) {
    const { x, y, hinh, dang } = task;
    const t = clock * (dang ? 1 : 0.24);
    const a = 0.54 + 0.27 * sin(time * 0.29 + x / W) + mx * 0.14;
    const cs = cos(a),
      sn = sin(a);
    function P(u, v, h) {
      return [x + s * (cs * u - sn * v), y + s * ((sn * u + cs * v) * 0.39 - 0.9 * h)];
    }
    function E(p, q, c = warm, f = 0.7) {
      line(...p, ...q, c, g * f);
    }
    function lamp(p, c = red, k = 1) {
      dot(...p, c, g * 1.55, 10 * k);
      dot(...p, white, g, 3 * k);
    }
    function slab(h, w, d, c = ice, k = 0.8, offset = 0) {
      for (const side of [-1, 1]) {
        E(P(-w + offset, d * side, h), P(w + offset, d * side, h), c, k);
        E(P(w * side + offset, -d, h), P(w * side + offset, d, h), c, k);
      }
    }
    function circle3(radius, h, c = ice, k = 0.8, n = 60) {
      let prev;
      for (let j = 0; j <= n; j++) {
        const a = (tau * j) / n,
          p = P(radius * cos(a), radius * sin(a), h);
        if (prev) E(prev, p, c, k);
        prev = p;
      }
    }
    function skin(j, n, h, r, angle = 0) {
      const th = (j * tau) / n + angle;
      return P(r * cos(th), r * sin(th), h);
    }
    if (hinh === "nha") {
      // Cantilevered courtyard villa, three terraces, illuminated stairs.
      for (let i = 0; i < 3; i++) {
        const h = -0.5 + i * 0.52,
          u = i === 1 ? -0.14 : 0.06;
        slab(h, 0.82, 0.57, white, 1.15, u);
        slab(h + 0.052, 0.82, 0.57, ice, 0.66, u);
        if (i === 2) break;
        for (let j = -4; j <= 4; j++) {
          E(P(j * 0.15, 0.46, h), P(j * 0.15, 0.46, h + 0.52), ice, j % 4 ? 0.36 : 1);
          E(P(0.62, j * 0.11, h), P(0.62, j * 0.11, h + 0.52), ice, 0.53);
        }
        for (let j = 0; j < 6; j++)
          E(P(-0.56 + j * 0.07, 0.52, h + j * 0.083), P(-0.56 + j * 0.07, 0.75, h + j * 0.083), white, 0.62);
      }
      const scan = 0.49 * sin(t * 1.52);
      slab(scan, 0.92, 0.64, red, 1.72);
      for (let j = 0; j < 19; j++)
        E(P(-0.92, j * 0.07 - 0.63, scan), P(0.92, j * 0.07 - 0.63, scan), red, 0.2);
      lamp(P(0.92, 0.64, scan));
    } else if (hinh === "banve") {
      // Exploded structural model. Each plan lifts from its columns.
      const lift = 0.37 + 0.044 * sin(t);
      for (let i = -2; i <= 2; i++) {
        const h = i * lift;
        slab(h, 0.69, 0.54, i === 0 ? red : white, 1.1);
        for (let j = -2; j <= 2; j++) E(P(j * 0.24, -0.52, h), P(j * 0.24, 0.54, h), ice, 0.38);
        E(P(-0.68, 0, h), P(0.68, 0, h), ice, 0.61);
        E(P(-0.22, 0, h), P(-0.22, 0.54, h), white, 0.93);
      }
      for (const j of [-1, 1])
        for (const k of [-1, 1]) E(P(0.57 * j, 0.44 * k, -0.95), P(0.57 * j, 0.44 * k, 0.95), ice, 0.58);
      slab(0, 0.18, 0.19, red, 2, 0.35);
      lamp(P(0.53, 0.19, 0));
    } else if (hinh === "song") {
      // Acoustic pavilion, a pair of oscillating ruled shells.
      for (let j = 0; j <= 40; j++) {
        const u = j / 20 - 1;
        const h = 0.21 + 0.29 * cos(u * 3.9 + t * 0.75) + 0.11 * sin(8 * u - t) * (1 + level);
        const l = P(u, -0.5, h),
          r = P(u, 0.5, 0.42 - h);
        E(l, r, j % 8 ? ice : white, 0.64);
        E(r, P(u, 0.56, -0.43), ice, 0.42);
        if (j % 5 === 0) E(P(u, 0, -0.44), P(u, 0, 0.15 + 0.26 * cos(t * 4 + u * 5)), red, 1.1);
      }
      slab(-0.44, 1, 0.56, white, 1);
    } else if (hinh === "phieu") {
      // Twisted diagrid tower with a red inspection lift.
      for (let j = 0; j < 11; j++) {
        const h = j * 0.158 - 0.78;
        const twist = j * 0.098 + 0.14 * sin(t * 0.74);
        const r = 0.43 + 0.15 * cos(j * 0.61);
        for (let i = 0; i < 8; i++) {
          const p = skin(i, 8, h, r, twist);
          E(p, skin(i + 1, 8, h, r, twist), j === 7 ? red : ice, 0.63);
          if (j < 10)
            E(
              p,
              skin(i + (j % 2), 8, h + 0.158, 0.43 + 0.15 * cos((j + 1) * 0.61), twist + 0.098),
              white,
              0.68,
            );
        }
      }
      circle3(0.67, 0.68 * sin(t), red, 1.4);
      lamp(P(0, 0, 0.94));
      E(P(0, 0, 0.74), P(0, 0, 0.94), white);
    } else if (hinh === "dongho") {
      // Orbital observatory with a meridian arch and a moving gnomon.
      circle3(0.82, -0.35, white, 1);
      circle3(0.66, -0.48, ice);
      for (let i = 0; i < 32; i++) {
        const p = skin(i, 32, -0.35, 0.82);
        E(p, skin(i, 32, -0.48, 0.66), ice, 0.52);
        E(p, skin(i, 32, -0.35, i % 4 ? 0.75 : 0.59), white, 1);
      }
      for (let k = 0; k < 4; k++) {
        let prev;
        for (let i = 0; i <= 40; i++) {
          const th = (i * PI) / 40;
          const p = skin(k, 8, 0.83 * sin(th) - 0.35, 0.77 * cos(th), time * 0.09);
          if (prev) E(prev, p, ice, 0.82);
          prev = p;
        }
      }
      const tip = P(0.56 * cos(time), 0.56 * sin(time), 0.62);
      E(P(0, 0, -0.35), tip, red, 1.8);
      lamp(tip);
    } else {
      for (let j = 0; j < 8; j++)
        for (let i = 0; i < 12; i++) {
          const point = (k, m) =>
            skin(k, 12, 0.79 * sin((m * PI) / 8), 0.83 * cos((m * PI) / 8), m * 0.25 + t * 0.2);
          E(point(i, j), point(i + 1, j), ice, 0.65);
          E(point(i, j), point(i, j + 1), j === 3 ? red : white, 0.73);
          E(point(i, j), point(i + 1, j + 1), ice, 0.32);
        }
    }

    const r = s * 1.56;
    arc(x, y, r, r, 0, tau, warm, g * 0.58);
    arc(x, y, r * 0.94, r * 0.94, 0, tau, ice, g * 0.28);
    for (let i = 0; i < 36; i++) {
      const a = (i * tau) / 36 + clock * 0.14,
        u = cos(a),
        v = sin(a),
        k = i % 3 ? 1.04 : 1.12;
      line(x + r * u, y + r * v, x + r * k * u, y + r * k * v, warm, g * 0.86);
      if (i % 3 === 0) dot(x + r * u, y + r * v, i % 2 ? warm : ice, g, 6);
    }
    const startAngle = task.pct === null ? clock : -PI / 2,
      len = task.pct === null ? 0.8 : (tau * task.pct) / 100;
    arc(x, y, r, r, startAngle, len, dang ? warm : ice, g * 1.65);
    lamp([x + r * cos(startAngle + len), y + r * sin(startAngle + len)], dang ? red : ice, 0.85);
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
            (task.side * Math.min(R * 0.155, (end - start) * 0.3) + w * sin(t * 5 + j * 2.4 - clock * 1.5)) +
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
    const rx = (W - areaRight) * (portrait ? 0.358 : 0.374),
      ry = span;
    const nominal = Math.min(
      portrait ? W * 0.076 : W * 0.043,
      free() * 0.079,
      (2.43 * Math.min(rx, ry)) / Math.max(n, 1),
    );
    const cy = orbitY,
      slope = 0;
    const track = (i) => 1 - 0.015 * (i % 3);
    tasks.forEach((task, i) => {
      const target = angle + (i * tau) / n;
      if (instant || task.angle === undefined) task.angle = target;
      else
        task.angle +=
          Math.atan2(sin(target - task.angle), cos(target - task.angle)) * (1 - Math.exp(-dt * 8));
      const a = task.angle + 0.062 * sin(task.angle * 2 + time * 0.19) * (selected < 0 ? 1 : 0);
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

      task.x = clamp(X + tx, pad, W - areaRight - pad);
      task.y = cy + ty;
      // Reserve space below the upper orbit for host captions.
      const centre = clamp(1 - Math.abs(tx) / (portrait ? 112 : 193));
      if (ty < 0 && !window.MilHut) {
        task.s *= 1 - centre * (finale ? 0.27 : 0.11);
        task.y -= finale
          ? clamp(1 - Math.max(0, Math.abs(tx) - 92) / 105) *
            (portrait ? 58 : 82) *
            clamp(-ty / (span * 0.42))
          : centre * 6;
      }
      if (chosen) task.y -= task.near * nominal * 0.44;
      if (ty > 0 && finale) task.y += centre * 8;
      {
        const q = window.MilHut || 0;
        if (q) {
          task.x += (X - task.x) * q;
          task.y += (Y - task.y) * q;
          task.s *= 1 - 0.8 * q;
          task.alpha *= 1 - q;
          if (q > 0.98) {
            task.alpha = 0;
            return;
          }
        }
      }
    });
    if (!draw) return;
    poseMil();
    night();
    countdown();
    if (n && !window.MilHut) {
      for (let j = 0; j < 3; j++)
        arc(X, cy, rx - j * 4, ry - j * 4, 0, tau, j === 1 ? warm : ice, 0.21, 0, 180);
    }
    tasks.forEach((task) => {
      if (!task.alpha) return;
      const g = task.alpha * 1.07 * Math.max(1, Math.sqrt(dpr));
      stream(task, task.s, g * 0.59);
      pavilion(task, task.s * 0.79, g);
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
  (window.MilKieu = window.MilKieu || {}).nam2027 = {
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
      if (t.alpha <= 0) continue;
      const dist = Math.hypot(t.x - e.clientX, t.y - e.clientY) / Math.max(21, t.s * 1.24);
      if (dist <= 1 && dist < best) {
        best = dist;
        hit = t;
      }
    }
    if (!hit && Math.abs(e.clientX - X) < 0.73 * R && Math.abs(e.clientY - Y + 0.21 * R) < 1.08 * R) {
      window.dispatchEvent(new CustomEvent("mil-avatar"));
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
    R = Math.min((W - areaRight) * (portrait ? 0.166 : 0.14), free() * (portrait ? 0.137 : 0.15));
    R *= 1 + breath * 0.12;
    X = (W - areaRight) * 0.5 + mx * R * 0.047;
    Y = areaTop + free() * 0.5 + my * R * 0.042;
    updateDate();
    U.origin.value.set(X, Y);
    U.tilt.value.set(mx, my);
    R *= 1 - (window.MilThu || 0);
    U.radius.value = R;
    {
      const e = window.MilLech;
      if (e && !portrait) Y += (e.y * H - Y) * e.h;
      U.origin.value.set(X, Y);
      window.MilGoc0 = { X, Y, R };
      const g = window.MilGoc;
      if (g && g.h > 0) {
        X += (g.x - X) * g.h;
        Y += (g.y - Y) * g.h;
        R += (g.r - R) * g.h;
        U.origin.value.set(X, Y);
      }
    }
    layout(dt);
    const gain = Math.max(1, Math.sqrt(dpr));
    if (window.MilMenuVe) {
      const K = {
        line: (x, y, u, v, c, g = 1) => line(x, y, u, v, c, g * gain),
        dot: (x, y, c, g, r) => dot(x, y, c, g * gain, r),
        arc: (x, y, u, v, a, l, c, g = 1, b, n) => arc(x, y, u, v, a, l, c, g * gain, b, n),
        ice,
        white,
        red,
        gold: [1, 0.62, 0.2],
        time,
        clock,
        level: U.voice.value,
        mx,
        my,
        quality,
        W: W - areaRight,
        H,
        X,
        Y,
        R,
        portrait,
      };
      window.MilMenuVe("nam2027", K);
    }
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

