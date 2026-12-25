// Giao diện "Mil Giáng sinh": hình do ChatGPT viết theo ý anh Kiên. Ghép vào trạm có thêm: chừa chỗ cho chữ (setArea), tạm dừng (pause), toạ độ lõi (getCore).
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


  const disc = new T.PlaneGeometry(2, 2);
  function body(isCity) {
    const uniforms = { ...U,  center: uniform(new T.Vector2()), size: uniform(1), opacityK: uniform(1) };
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
        if(p.y<0.)discard;
        vec3 surface=city*1.4;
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
 uniform vec2 screenSize,origin;uniform float radius,heat,phase;
 void main(){
 vec2 p=(vec2(v.x,1.-v.y)*screenSize-origin)/radius;
 float r=length(p);
 vec3 c=texture2D(raw,v).rgb;
 vec3 glow=texture2D(nearGlow,v).rgb*.82+texture2D(farGlow,v).rgb*1.32;
 float h=v.y+.062*sin(v.x*7.+phase*.21)+.033*cos(v.x*21.-phase*.15);
 float aurora=exp(-6.*abs(h-.82))*(.54+.19*cos(v.x*38.+h*5.)+.18*sin(v.x*17.-phase*.3));
 vec3 bg=vec3(.002,.015,.033)+vec3(.012,.17,.15)*aurora
          +vec3(.0,.074,.07)*exp(-1.8*abs(r-1.))
          +vec3(.016,.032,.053)*pow(1.-v.y,3.);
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
// Mil, articulated in local units. The feet are at zero and the roof reaches 4.15.
const studio=new T.Scene(), lens=new T.OrthographicCamera(-1,1,1,-1,.01,10000);
lens.position.z=5000;
function joint(parent,x=0,y=0,z=0){
 const obj=new T.Group();
 obj.position.set(x,y,z);
 parent.add(obj);
 return obj;
}
const stage=joint(studio),mil=joint(stage),jacket=joint(mil,0,1),head=joint(jacket,0,1.78);
const paint=(color,roughness=.65,metalness=.04)=>new T.MeshStandardMaterial({color,roughness,metalness});
const vermilion=paint(0xe00812,.4),cream=paint(0xffdfb9),dark=paint(0x25252b),ink=paint(0x141318),sole=paint(0x514845),silver=paint(0xc2cdd2,.46,.56),shirt=paint(0xfff6e7),eyeMat=paint(0x100e10,.21),glass=paint(0xeb8f34),tongue=paint(0xee4352);
const neon=color=>new T.MeshBasicMaterial({color});
const cyanLamp=neon(0x8befff), redLamp=neon(0xff2632),whiteLamp=neon(0xffffff);
function add(parent,geo,mat,x,y,z){
 const obj=new T.Mesh(geo,mat);
 obj.position.set(x,y,z);parent.add(obj);return obj;
}
const sphere=new T.SphereGeometry(1,22,16);
function oval(parent,mat,x,y,z,w,h,d){
 const o=add(parent,sphere,mat,x,y,z);o.scale.set(w,h,d);return o;
}
function block(parent,mat,x,y,z,w,h,d,b=.035){
 const geom=new T.BoxGeometry(w,h,d,8,8,8),points=geom.attributes.position,normals=geom.attributes.normal;
 const v=new T.Vector3(),p=new T.Vector3();
 b=Math.min(b,w*.49,h*.49,d*.49);
 for(let i=0;i<points.count;i++){
 v.fromBufferAttribute(points,i);
 p.set(clamp(v.x,b-w/2,w/2-b),clamp(v.y,b-h/2,h/2-b),clamp(v.z,b-d/2,d/2-b));
 v.sub(p).normalize();
 normals.setXYZ(i,v.x,v.y,v.z);
 p.addScaledVector(v,b);points.setXYZ(i,p.x,p.y,p.z);
 }
 return add(parent,geom,mat,x,y,z);
}
function form(parent,mat,path,x,y,z,d,b=.012){
 const shape=new T.Shape(path.map(([u,v])=>new T.Vector2(u,v)));
 return add(parent,new T.ExtrudeGeometry(shape,{depth:d,bevelThickness:b,bevelSize:b,bevelSegments:3}),mat,x,y,z);
}
function stroke(parent,mat,coords,r){
 const curve=new T.CatmullRomCurve3(coords.map(q=>new T.Vector3(...q)));
 return add(parent,new T.TubeGeometry(curve,18,r,7,false),mat,0,0,0);
}
function mBay(parent,x,y,z,w,h,d,b){
 const pts=[[0,0],[0,1],[1,1],[1,0],[.71,0],[.71,.57],[.63,.57],[.63,0],[.36,0],[.36,.57],[.28,.57],[.28,0]];
 return form(parent,vermilion,pts.map(([u,v])=>[w*u,h*v]),x,y,z,d,b);
}
// House-shaped head, recessed side windows and twin roof trusses.
block(head,cream,0,0,0,1.96,1.38,1.34,.15);
for(const sign of [-1,1]){
 block(head,sole,.981*sign,.01,0,.018,.52,.38);
 block(head,glass,.994*sign,.01,0,.02,.43,.29);
 block(head,cream,1.004*sign,.01,0,.02,.42,.035);
}
block(head,vermilion,0,.632,-.05,2.12,.45,1.4,.063);
mBay(head,-1.08,.39,.608,1.048,.515,.181,.018);
mBay(head,.032,.39,.608,1.048,.515,.181,.018);
block(head,vermilion,.735,.93,-.28,.19,.26,.2);
form(head,vermilion,[[0,.22],[.012,.29],[.06,.332],[.216,.332],[.26,.30],[.27,.20],[.23,.15],[.085,.09],[.085,.072],[.272,.072],[.272,0],[0,0],[0,.105],[.037,.15],[.19,.22],[.19,.26],[.077,.26],[.077,.22]],.602,1.03,-.34,.14);
const eyes=[],brows=[],shut=[];
for(const side of [-1,1]){
 const eye=joint(head,side*.445,-.017,.68);
 oval(eye,eyeMat,0,0,0,.092,.14,.049);
 oval(eye,whiteLamp,-.022,.049,.048,.018,.021,.008);
 eyes.push(eye);
 const brow=block(head,ink,side*.45,.22,.69,.338,.087,.085,.038);
 brows.push(brow);
 shut.push(stroke(head,ink,[[side*.55,.002,.69],[side*.44,-.039,.695],[side*.33,.002,.69]],.021));
}
const smile=stroke(head,ink,[[-.193,-.26,.69],[-.08,-.311,.69],[.057,-.316,.69],[.17,-.27,.69],[.237,-.206,.69]],.018);
const mouth=joint(head,0,-.275,.696);
oval(mouth,ink,0,0,0,.17,.118,.031);
oval(mouth,tongue,.016,-.055,.024,.102,.044,.013);
const worry=stroke(head,ink,[[-.13,-.34,.69],[0,-.28,.69],[.13,-.34,.69]],.019);
oval(jacket,shirt,0,1,0,.29,.25,.28);
block(jacket,dark,0,.48,0,1.13,1.03,.74,.17);
block(jacket,shirt,0,.55,.35,.45,.84,.1);
for(const side of [-1,1]){
 const panel=block(jacket,dark,side*.37,.48,.365,.43,.93,.15,.06);
 panel.rotation.z=-side*.06;
 form(jacket,ink,[[0,0],[side*.18,.37],[side*.32,.30]],side*.13,.64,.443,.05);
 block(jacket,ink,.385*side,.48,.45,.31,.23,.052);
 block(jacket,dark,.385*side,.57,.485,.32,.07,.044);
 block(jacket,ink,side*.29,-.445,0,.51,.99,.59,.135);
 block(jacket,dark,side*.32,-.36,0,.52,.33,.61,.07);
 block(jacket,sole,side*.32,-.914,.108,.616,.163,.92,.067);
 block(jacket,ink,side*.32,-.793,.1,.615,.32,.89,.115);
 for(let j=0;j<3;j++)block(jacket,dark,side*.32,-.665+j*.058,.403,.36,.033,.07);
 block(jacket,vermilion,side*.32,-.902,.566,.195,.047,.034);
}
mBay(jacket,.24,.46,.52,.123,.115,.012,.003);
mBay(jacket,.374,.46,.52,.123,.115,.012,.003);
block(jacket,vermilion,.52,.606,.514,.044,.043,.021);
const arm=joint(jacket,-.55,.8,0);
oval(arm,dark,-.15,-.17,.045,.208,.372,.21).rotation.z=-.72;
oval(arm,dark,-.37,-.121,.194,.177,.31,.19).rotation.z=.36;
oval(arm,ink,-.45,.076,.261,.203,.105,.206);
const hand=joint(arm,-.51,.214,.332);
oval(hand,cream,0,0,0,.185,.205,.176);
const ruler=joint(hand,.045,.06,.095);
ruler.rotation.z=.36;
const triangle=new T.Shape([new T.Vector2(-.66,0),new T.Vector2(.13,0),new T.Vector2(.13,.92)]);
triangle.holes.push(new T.Path([new T.Vector2(-.397,.122),new T.Vector2(.024,.61),new T.Vector2(.024,.122)]));
add(ruler,new T.ExtrudeGeometry(triangle,{depth:.054,bevelThickness:.009,bevelSize:.009,bevelSegments:2}),silver,0,0,0);
for(let i=0;i<17;i++)block(ruler,ink,.111,i*.046+.04,.063,i%4?.027:.055,.008,.008,.002);
for(let j=0;j<3;j++)oval(hand,cream,-.099,.113-j*.079,.159,.098,.051,.066);
oval(hand,cream,.083,.035,.165,.071,.14,.067).rotation.z=-.42;
oval(jacket,dark,.641,.583,0,.2,.365,.226).rotation.z=.51;
oval(jacket,ink,.704,.299,.11,.19,.291,.198).rotation.z=-.47;
oval(jacket,cream,.62,.174,.217,.128,.155,.143);
const pencil=joint(jacket,.56,.25,.366);
pencil.rotation.z=.27;
block(pencil,vermilion,0,0,0,.069,.49,.068);
add(pencil,new T.ConeGeometry(.05,.124,8),cream,0,.304,0);
add(pencil,new T.ConeGeometry(.021,.062,8),ink,0,.355,0);
// Physical circular drafting platform.
const plinth=joint(stage);
function deck(radius,y,h,mat){
 add(plinth,new T.CylinderGeometry(radius,radius,h,80),mat,0,y,0);
}
deck(1.39,-.11,.16,ink);
deck(1.38,-.195,.022,cyanLamp);
deck(1.30,-.225,.041,dark);
deck(1.28,-.036,.021,dark);
for(const r of [1.08,1.27]){
 const ring=add(plinth,new T.TorusGeometry(r,.009,6,90),r===1.08?redLamp:cyanLamp,0,-.019,0);
 ring.rotation.x=PI/2;
}
for(const side of [-1,1])oval(mil,ink,side*.32,-.014,.12,.416,.012,.55);
studio.add(new T.HemisphereLight(0xfff4e6,0x98acdf,1.65));
function light(c,intensity,x,y,z){
 const source=new T.DirectionalLight(c,intensity);
 source.position.set(x,y,z);studio.add(source);return source;
}
light(0xfff2e8,2.16,-3,5,4);
light(0x8edaff,3.6,3,2,-3);
light(0xff3933,1.52,-3,1,-3);
const warning=light(0xff3212,0,1,1,3);
let yaw=-.28,pitch=0;
// Christmas accessories, all parented to the original articulated rig.
const snow=paint(0xfffaf2),fir=paint(0x055741),pine=paint(0x008264),gold=paint(0xffad28,.34,.45);
const fairy=neon(0xffdc74),mint=neon(0x61ffce);
const cap=joint(head,-.19,.905,0);
const rings=[[-.02,0,.814],[.03,.26,.666],[-.02,.55,.49],[-.24,.76,.327],[-.56,.79,.224],[-.83,.67,.151],[-.99,.45,.084],[-1.052,.30,.028]];
const verts=[],faces=[];
rings.forEach(([x,y,r],j)=>{
 const A=rings[Math.max(0,j-1)],B=rings[Math.min(j+1,rings.length-1)];
 const tilt=Math.atan2(B[0]-A[0],B[1]-A[1]);
 for(let k=0;k<32;k++){
 const a=tau*k/32,dr=r*(1+.035*sin(7*a+j*.27));
 verts.push(x+dr*cos(a)*cos(tilt),y-dr*cos(a)*sin(tilt),dr*sin(a));
 if(j>0){
 const i=(j-1)*32+k,m=(j-1)*32+(k+1)%32;
 faces.push(i,i+32,m,m,i+32,m+32);
 }
 }
});
const velvet=new T.BufferGeometry();
velvet.setAttribute("position",new T.BufferAttribute(new Float32Array(verts),3));
velvet.setIndex(faces);velvet.computeVertexNormals();
add(cap,velvet,vermilion,0,0,0);
const brim=add(cap,new T.TorusGeometry(.779,.132,12,52),snow,0,.07,0);
brim.rotation.x=PI/2;
const pom=joint(cap,-1.055,.32,0);
oval(pom,snow,0,0,0,.193,.196,.195);
for(let i=0;i<10;i++)oval(pom,snow,.132*cos(i*.628),.13*sin(i*.628),.053,.08,.08,.082);
block(jacket,fir,0,1.017,0,1.34,.234,.94,.11);
block(jacket,vermilion,0,.935,.03,1.28,.115,.95,.049);
const scarf=joint(jacket,-.273,.944,.546);
block(scarf,fir,0,-.315,0,.216,.66,.104);
for(let j=0;j<3;j++)block(scarf,j===1?vermilion:snow,0,-.46-j*.057,.054,.216,.043,.02);
for(let i=-2;i<=2;i++)block(scarf,snow,i*.042,-.68,0,.022,.106,.06);
for(const side of [-1,1])oval(head,paint(0xffaa93),side*.675,-.176,.673,.092,.047,.009);
deck(1.42,-.055,.104,snow);
deck(1.45,-.153,.042,gold);
const lightDots=new T.SphereGeometry(1,8,6);
function bulb(parent,color,x,y,z,r){
 const b=add(parent,lightDots,color,x,y,z); b.scale.setScalar(r);return b;
}
function tree(x,z,h){
 const treeRoot=joint(stage,x,0,z);treeRoot.scale.setScalar(h);
 for(let j=0;j<3;j++){
  const r=.32-j*.064,y=.31+j*.238;
  add(treeRoot,new T.ConeGeometry(r,.535,10),j===1?pine:fir,0,y,0);
  add(treeRoot,new T.ConeGeometry(r*.79,.439,10),snow,0,y+.072,0);
  for(let i=0;i<6;i++){
   const a=i*tau/6+.38*j;bulb(treeRoot,[fairy,redLamp,mint][(i+j)%3],r*.88*cos(a),y-.184,r*.88*sin(a),.029);
  }
 }
 const pts=Array.from({length:10},(_,i)=>{const a=PI/2+i*PI/5,r=i%2?.047:.108;return [r*cos(a),r*sin(a)]});
 form(treeRoot,fairy,pts,0,1.102,0,.026,.002);
}
tree(1.086,-.36,1.91);tree(-1.14,-.31,1.09);
function gift(x,z,size,wrap,ribbon){
 const box=joint(stage,x,size*.48,z);box.rotation.y=.32;
 block(box,wrap,0,0,0,size,size*.94,size,.024);
 block(box,ribbon,0,0,0,size*.19,size*.98,size*1.024);
 block(box,ribbon,0,.18*size,0,size*1.02,.15*size,size*1.02);
 for(const side of [-1,1])oval(box,ribbon,side*.109*size,.534*size,0,.145*size,.089*size,.084*size).rotation.z=side*.41;
}
gift(.98,.53,.51,vermilion,gold);gift(-1,.41,.37,fir,gold);
gift(-.76,.83,.29,vermilion,snow);
const warm=[1,.54,.125],emerald=[.05,.9,.49];
let flurryStart=-100;
window.addEventListener('mil-avatar',()=>{flurryStart=time});
function snowfall(){
 const burst= time-flurryStart;
 for(let i=0;i<[165,325,480][quality];i++){
   const [a,b,k]=specks[i];
   const xx=(a/tau*W+19*sin(time*.53+a*7)+W+time*5)%W;
   const yy=(b*H+time*(9+k*k*56))%(H+12)-6;
   dot(xx,yy,white,.31+.71*k,2.6+5*k*k);
   if(i%31===0){
     const size=3+k*4;
     for(let j=0;j<3;j++){
       const theta=j*PI/3+time*.28+a, dx=size*cos(theta),dy=size*sin(theta);
       line(xx-dx,yy-dy,xx+dx,yy+dy,white,.6);
     }
   }
 }
 if(burst<1.65)for(let i=0;i<86;i++){
    const [a,b,k]=specks[i],dist=R*(.72+b+burst*.96);
    dot(X+cos(a)*dist,Y+sin(a)*dist+burst*burst*R*.54,[warm,red,emerald,white][i%4],1.6-burst,6+k*6);
 }
}

function drawMil(){
 pom.position.y=.313+.04*sin(time*2.3);
 scarf.rotation.z=-.15+.084*cos(time*1.84);

 const selected=tasks.find(t=>t.id===focusId);
 const rest=mode==='nghi', listen=mode==='nghe', talk=mode==='noi', error=mode==='loi';
 const horizontal=selected?clamp((selected.x-X)/R,-1,1):mx;
 const vertical=selected?clamp((selected.y-Y)/R,-1,1):my;
 yaw+=.11*((selected?0:-.25)+horizontal*.48+.065*sin(time*.89)-yaw);
 pitch+=.115*((rest?.27:vertical*.26)+.026*sin(time*2)-pitch);
 const blink=rest||((time+1.5)%4.6<.129);
 for(let j=0;j<2;j++){
  eyes[j].visible=!blink;shut[j].visible=blink;
  eyes[j].scale.y=error?1.21:listen?1.13:.97;
  brows[j].rotation.z=(j?1:-1)*(error?-.36:rest?-.14:listen?.29:.15)+.05;
  brows[j].position.y=.223+(j===1?.044:0)+(listen?.049:0);
 }
 smile.visible=!error&&!talk&&!rest;
 worry.visible=error;
 mouth.visible=talk||rest;
 mouth.scale.set(rest?.46:1,rest?.31:.46+U.voice.value+.22*sin(time*18),1);
 warning.intensity=error?1.2+sin(time*6):0;
 head.rotation.set(pitch,yaw,(rest?-.25:listen?.16:.044)+.033*sin(time*1.3));
 head.position.y=1.79+.024*sin(time*2.3)+U.voice.value*.048;
 arm.rotation.z=(rest?.74:listen?-.12:.03)+.078*sin(time*1.76);
 arm.rotation.y=.16+.087*sin(time*1.17);
 mil.rotation.y=-.14+.11*horizontal;
 const scale=R*.512;
 stage.scale.setScalar(scale);
 stage.position.set(X-W/2,H/2-Y-R*.91,0);
 stage.rotation.x=.127;
 lens.left=-W/2;lens.right=W/2;lens.top=H/2;lens.bottom=-H/2;
 lens.updateProjectionMatrix();
 renderer.autoClear=false;
 renderer.state.buffers.depth.setMask(true);
 renderer.clearDepth();
 renderer.render(studio,lens);
 renderer.autoClear=true;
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
    place(planet, X, Y+R*.92, R*.68, .82);
    for (const m of worlds) m.visible = false;
    snowfall();
    for(let j=0;j<3;j++){
      const r=R*(1+j*.111);
      arc(X,Y,r,r*1.04,0,tau,j===1?warm:emerald,.4,0,144);
      for(let k=0;k<5;k++){
        const a=k*tau/5+clock*(.12+j*.08);
        arc(X,Y,r,r*1.04,a,.265,k%2?warm:red,.95,0,24);
        if(j===2)dot(X+r*cos(a),Y+r*1.04*sin(a),k%2?warm:red,1.4,10);
      }
    }
    for(let i=0;i<48;i++){
      const a=i*tau/48+time*.06;
      const x=X+R*1.21*cos(a),y=Y+R*1.26*sin(a);
      dot(x,y,[warm,red,emerald,warm][i%4],1.24+.56*sin(i*3+time*2),10);
      dot(x,y,white,.86,3);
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
    function E(p,q,c=warm,f=.7){line(...p,...q,c,g*f)}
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
    for(let j=0;j<14;j++){
      const a=j*tau/14;
      dot(x+s*.96*cos(a),base+s*.234*sin(a),j%2?warm:red,g,6);
    }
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
      return tracks < 2 ? 1 : 1 - (0.105 * ((i * 7) % tracks)) / (tracks - 1);
    }
    for (let j = 0; j < tracks; j++) {
      const factor = track(j);
      arc(X, cy, rx * factor, ry * factor, 0, tau, ice, 0.17 * (1 - (window.MilGoc ? MilGoc.h : 0)), slope, 260);
      arc(X, cy, rx * factor, ry * factor, j + time * 0.035, 0.36, white, 0.67 * (1 - (window.MilGoc ? MilGoc.h : 0)), slope, 48);
    }
    // Festoon lighting on the outer orbit.
    for(let j=0;j<84*(1-(window.MilGoc?MilGoc.h:0));j++){
      const a=tau*j/84+time*.013;
      const dx=rx*cos(a),dy=ry*sin(a);
      const xx=X+dx*cos(slope)-dy*sin(slope),yy=cy+dy*cos(slope)+dx*sin(slope);
      const color=[warm,emerald,warm,red][j%4];
      dot(xx,yy,color,1.19+.52*sin(j*5.+time*2.),9);
      dot(xx,yy,color,1.7,4);
      if(j%12===0){
        const size=portrait?4:6;
        line(xx,yy,xx,yy+size*2,warm,.61);
        for(let k=0;k<10;k++){
          const a=k*PI/5-PI/2,b=a+PI/5,r=k%2?.42:1,v=k%2?1:.42;
          line(xx+r*size*cos(a),yy+size*(3+r*sin(a)),xx+v*size*cos(b),yy+size*(3+v*sin(b)),warm,1.35);
        }
      }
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
  (window.MilKieu = window.MilKieu || {}).noel = {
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
    if (!hit && Math.abs(e.clientX-X)<.73*R && Math.abs(e.clientY-Y+.21*R)<1.08*R){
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
    R = Math.min(W * (portrait ? 0.166 : 0.14), free() * (portrait ? 0.137 : 0.150));
    R *= 1 + breath * .12;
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
    if (window.MilMenuVe) { const m = Math.max(1, Math.sqrt(dpr)); window.MilMenuVe('noel', { line: (a, b, c, d, e, g) => line(a, b, c, d, e, g * m), dot: (a, b, c, g, z) => dot(a, b, c, g * m, z), arc: (a, b, c, d, e, f, h, g, i, j) => arc(a, b, c, d, e, f, h, g * m, i, j), ice, white, red, gold: [1, 0.62, 0.2], time, clock, level: U.voice.value, mx, my, quality, W: W - areaRight, H, X, Y, R, portrait }); }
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
