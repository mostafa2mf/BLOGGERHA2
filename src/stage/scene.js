// The phone and its light. Loaded only where it is shown, because three.js is large.
import * as T from 'three';
import { MARK, MARK_BOX } from '../lib/mark.js';

const TAU = Math.PI * 2;
const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new T.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};
const group = (...kids) => {
  const g = new T.Group();
  g.add(...kids);
  return g;
};
/** Real refraction: whatever solid thing is behind it bends. */
const glass = (more) =>
  new T.MeshPhysicalMaterial({
    transmission: 1,
    roughness: 0.03,
    thickness: 0.6,
    ior: 1.45,
    envMapIntensity: 1.3,
    specularIntensity: 1,
    ...more,
  });

function gradient(stops) {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 512;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, 512);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  x.fillStyle = g;
  x.fillRect(0, 0, 32, 512);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}

/** A small photo studio of coloured light panels. This is what the glass reflects. */
function studio(renderer, sky, floor, panels) {
  const s = new T.Scene();
  s.add(
    new T.Mesh(
      new T.SphereGeometry(20, 32, 16),
      new T.MeshBasicMaterial({
        map: gradient([
          [0, sky],
          [1, floor],
        ]),
        side: T.BackSide,
      }),
    ),
  );
  panels.forEach(([color, k, w, h, x, y, z]) => {
    const m = mesh(new T.PlaneGeometry(w, h), glow(color, k), x, y, z);
    m.material.side = T.DoubleSide;
    m.lookAt(0, 0, 0);
    s.add(m);
  });
  const p = new T.PMREMGenerator(renderer);
  const t = p.fromScene(s, 0.02).texture;
  p.dispose();
  return t;
}

const glow = (color, k) => new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) });
const WARP = 'float w(vec3 p){return sin(p.x*1.3+sin(p.y*1.7+p.z)*1.1)*.5+sin(p.y*1.1+sin(p.z*1.3+p.x*.9)*1.3)*.5;}';

/** Text and thin lines of a glass panel, drawn sharp. `paint` gets a 2D context in CSS-like pixels. */
function screen(w, h, paint, k = 340) {
  const c = document.createElement('canvas');
  [c.width, c.height] = [w * k, h * k].map(Math.round);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 8;
  const m = mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false }));
  m.redraw = (info) => {
    const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, c.width, c.height);
    const z = k / 200;
    x.scale(z, z);
    paint(x, w * 200, h * 200, info);
    map.needsUpdate = true;
  };
  return m;
}

/* small drawing vocabulary for the panels */
const round = (x, a, b, w, h, r) => {
  x.beginPath();
  x.roundRect(a, b, w, h, r);
};
const edge = (x, w, h, r, light, dim) => {
  const g = x.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, light);
  g.addColorStop(0.3, dim);
  g.addColorStop(0.72, dim);
  g.addColorStop(1, light);
  x.strokeStyle = g;
  x.lineWidth = 1.4;
  round(x, 1, 1, w - 2, h - 2, r);
  x.stroke();
};
const say = (x, text, at, y, size, weight, color, max) => {
  x.font = `${weight} ${size}px "Vazirmatn Variable"`;
  x.fillStyle = color;
  x.fillText(text, at, y, max);
};
const start = (x, i, w, pad) => {
  x.direction = i.rtl ? 'rtl' : 'ltr';
  x.textAlign = 'start';
  return i.rtl ? [w - pad, -1] : [pad, 1];
};

function invite(x, w, h, i) {
  const c = i.ink;
  const pad = 26;
  const [at, d] = start(x, i, w, pad);
  edge(x, w, h, 34, i.accent, c.line);
  x.fillStyle = i.accent;
  x.beginPath();
  x.arc(at + d * 4, 38, 4, 0, TAU);
  x.fill();
  say(x, i.t.tag, at + d * 18, 43, 14, 500, c.soft);
  say(x, i.t.title, at, 92, 27, 700, c.main, w - pad * 2);
  say(x, i.t.place, at, 122, 15, 400, c.soft, w - pad * 2);
  x.strokeStyle = c.line;
  x.lineWidth = 1;
  x.beginPath();
  x.moveTo(pad, 146);
  x.lineTo(w - pad, 146);
  x.stroke();
  i.t.rows.forEach(([k, v], n) => {
    const col = at + d * n * ((w - pad * 2) / 2);
    say(x, k, col, 176, 13, 400, c.soft);
    say(x, v, col, 202, 17, 600, c.main, (w - pad * 2) / 2 - 8);
  });
  round(x, pad, h - 78, w - pad * 2, 52, 26);
  x.fillStyle = i.accent;
  x.fill();
  x.textAlign = 'center';
  say(x, i.t.go, w / 2, h - 46, 17, 700, '#14100a');
}

function note(x, w, h, i) {
  const [at, d] = start(x, i, w, 20);
  edge(x, w, h, 26, i.accent, i.ink.line);
  x.strokeStyle = i.accent;
  x.lineWidth = 2.4;
  x.lineCap = 'round';
  x.beginPath();
  x.arc(at + d * 20, h / 2, 19, 0, TAU);
  x.stroke();
  x.beginPath();
  x.moveTo(at + d * 20 - 8, h / 2);
  x.lineTo(at + d * 20 - 2, h / 2 + 6);
  x.lineTo(at + d * 20 + 9, h / 2 - 6);
  x.stroke();
  say(x, i.t.note[0], at + d * 54, h / 2 - 3, 17, 700, i.ink.main, w - 90);
  say(x, i.t.note[1], at + d * 54, h / 2 + 20, 13.5, 400, i.ink.soft, w - 90);
}

function gauge(x, w, h, i) {
  edge(x, w, h, 30, i.accent, i.ink.line);
  const [cx, cy, r] = [w / 2, h * 0.42, w * 0.27];
  x.lineWidth = 7;
  x.lineCap = 'round';
  x.strokeStyle = i.ink.line;
  x.beginPath();
  x.arc(cx, cy, r, 0, TAU);
  x.stroke();
  x.strokeStyle = i.accent;
  x.beginPath();
  x.arc(cx, cy, r, -TAU / 4, -TAU / 4 + TAU * i.t.part);
  x.stroke();
  x.textAlign = 'center';
  x.direction = i.rtl ? 'rtl' : 'ltr';
  say(x, i.t.big, cx, cy + 9, 26, 700, i.ink.main);
  say(x, i.t.small, cx, h - 24, 14, 500, i.ink.soft, w - 20);
}

const DARK = { main: '#fff', soft: '#d3cdc2', line: '#ffffff3d' };
const LIGHT = { main: '#1d1a16', soft: '#514a40', line: '#1d1a1630' };

function panels(material, ink) {
  const make = (w, h, r, paint) => {
    const face = screen(w, h, paint);
    face.position.z = 0.045;
    // the flat slab gets its round corners from an extruded outline
    const s = new T.Shape();
    s.moveTo(-w / 2 + r, -h / 2)
      .lineTo(w / 2 - r, -h / 2)
      .quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
      .lineTo(w / 2, h / 2 - r);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
      .lineTo(-w / 2 + r, h / 2)
      .quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    s.lineTo(-w / 2, -h / 2 + r).quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    const slab = mesh(
      new T.ExtrudeGeometry(s, {
        depth: 0.05,
        bevelEnabled: true,
        bevelSize: 0.012,
        bevelThickness: 0.012,
        bevelSegments: 3,
        curveSegments: 12,
      }),
      material,
      0,
      0,
      -0.03,
    );
    const o = group(slab, face);
    o.redraw = (i) => face.redraw({ ...i, ink });
    return o;
  };
  const all = [make(1.74, 1.62, 0.17, invite), make(1.42, 0.42, 0.13, note), make(0.92, 0.98, 0.15, gauge)];
  return { all, write: (i) => all.forEach((o) => ((o.userData.side = i.rtl ? 1 : -1), o.redraw(i))) };
}

/** Fine threads of light. Every point is moved on the graphics card. */
function threads(count, points, tint) {
  const u = [];
  for (let k = 0; k < count; k += 1)
    for (let i = 0; i < points - 1; i += 1) u.push(i / (points - 1), k / count, 0, (i + 1) / (points - 1), k / count, 0);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(u, 3));
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { t: { value: 0 }, c: { value: tint } },
    vertexShader: `uniform float t;varying float a;varying float h;${WARP}void main(){float u=position.x,k=position.y;float x=(u-.5)*11.;float s=k-.5;
vec3 p=vec3(x,0.,0.);float q=t*.22;p.y=sin(x*.55+q*1.7+s*2.2)*.75+w(vec3(x*.5,s*1.6,q))*.55+s*(.35+1.5*pow(sin(x*.42+q),2.));p.z=cos(x*.5+q+s*3.)*.9-.6+s*1.2;
a=smoothstep(0.,.3,u)*smoothstep(1.,.7,u);h=pow(abs(sin(k*9.+x*.6-q*5.)),6.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:
      'uniform vec3 c;varying float a;varying float h;void main(){gl_FragColor=vec4(mix(c,vec3(1.,.96,.88),h*.6)*a*(.2+h*.95),1.);}',
  });
  const o = new T.LineSegments(g, m);
  o.frustumCulled = false;
  return o;
}

/** A veil that glows where it folds away from the viewer. */
function veil(tint, seed, k) {
  const m = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { t: { value: 0 }, c: { value: tint }, k: { value: k } },
    vertexShader: `uniform float t;varying vec3 e;varying vec2 q;${WARP}void main(){q=uv;float x=position.x,s=uv.y-.5,z=t*.2+${seed.toFixed(1)};vec3 p=vec3(x,sin(x*.55+z*1.6)*.8+s*2.1*(.35+pow(sin(x*.4+z),2.)),0.);p.y+=w(vec3(x*.6,s*2.,z))*.4;p.z=sin(x*.7+z+s*4.)*.9-1.2;vec4 m=modelViewMatrix*vec4(p,1.);e=m.xyz;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `uniform vec3 c;uniform float k;varying vec3 e;varying vec2 q;void main(){vec3 n=normalize(cross(dFdx(e),dFdy(e)));float f=pow(1.-abs(dot(n,normalize(e))),2.2);float a=smoothstep(0.,.25,q.x)*smoothstep(1.,.75,q.x)*smoothstep(0.,.35,q.y)*smoothstep(1.,.65,q.y);gl_FragColor=vec4(c*f*a*k,1.);}`,
  });
  const o = mesh(new T.PlaneGeometry(11, 1, 260, 50), m);
  o.frustumCulled = false;
  return o;
}

/** The room for each colour mode: black with threads of light, or pearl silk. */
function room(renderer, tint, light, { lines = 1, wave = 1, far = 0, fill = false } = {}) {
  const scene = new T.Scene();
  if (light) {
    scene.background = new T.Color('#efe9e1');
    scene.environment = studio(renderer, '#ffffff', '#d9cbb8', [
      ['#ffffff', 5, 8, 4, 0, 9, 3],
      ['#ffe7c2', 3, 2, 9, 9, 0, 3],
      ['#cfe9da', 2, 2, 9, -9, 0, 3],
      ['#2b241c', 1, 9, 0.7, 0, 3, 9],
      ['#2b241c', 1, 0.6, 9, 5, 0, 9],
    ]);
    const silk = new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, c: { value: tint.value } },
      vertexShader: `uniform float t;varying vec3 n;varying float d;${WARP}
float f(vec2 p){float q=t*.16;vec2 r=mat2(.8,.6,-.6,.8)*p;float a=r.y*1.15+w(vec3(r*.5,q))*1.1;return sin(a*2.1+q*2.)*.3+pow(abs(sin(a*1.25+q+r.x*.18)),3.)*.42+w(vec3(r*.8,q+3.))*.16;}
void main(){vec2 p=position.xy;d=f(p);float e=.02;n=normalize(vec3((d-f(p+vec2(e,0.)))/e,(d-f(p+vec2(0.,e)))/e,1.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,d,1.);}`,
      fragmentShader: `uniform vec3 c;varying vec3 n;varying float d;void main(){vec3 m=normalize(n);float l=dot(m,normalize(vec3(-.45,.7,.75)));vec3 a=mix(vec3(.60,.53,.47),vec3(.985,.965,.94),smoothstep(-.1,.9,l));a=mix(a,c*.75+.25,.28*smoothstep(.55,-.2,l));a+=vec3(1.,.93,.82)*pow(max(dot(m,normalize(vec3(-.3,.45,1.))),0.),26.)*.22;a=mix(a,vec3(.93,.965,.95),.35*smoothstep(.1,.8,m.x));gl_FragColor=vec4(a,1.);}`,
    });
    scene.add(mesh(new T.PlaneGeometry(24, 13, 320, 200), silk, 0, 0, -3));
    return { scene, flow: (t) => (silk.uniforms.t.value = t * wave) };
  }
  scene.background = new T.Color('#060505');
  scene.environment = studio(renderer, '#1a1510', '#030303', [
    ['#ffe9c4', 5, 9, 1.2, 0, 8, 4],
    ['#ffd9a0', 5, 1, 9, 9, 1, 3],
    ['#ffffff', 2, 1, 9, -9, 1, 4],
    ...(fill ? [['#ffdfae', 3, 4, 2.4, -2, 3, 8]] : []),
  ]);
  const c = tint.value;
  const veils = [veil(c, 0, 1.15 * lines), veil(c, 2.4, 0.8 * lines), veil(c, 4.6, 0.6 * lines)];
  const moving = lines === 1 ? [threads(130, 150, c), ...veils] : veils;
  const glowing = group(...moving);
  glowing.scale.set(0.62, 0.95, 1);
  glowing.rotation.z = 0.2;
  glowing.position.z = far;
  scene.add(glowing);
  return { scene, flow: (t) => moving.forEach((m) => (m.material.uniforms.t.value = t)) };
}
const slabs = (light, solidness = 0.8) =>
  light
    ? panels(
        glass({ roughness: solidness > 0.9 ? 0.42 : 0.12, thickness: 0.5, ior: 1.25, color: '#ffffff', envMapIntensity: 1, clearcoat: 1 }),
        LIGHT,
      )
    : panels(
        new T.MeshPhysicalMaterial({
          color: '#0b0a08',
          transparent: true,
          opacity: solidness,
          roughness: 0.16,
          clearcoat: 1,
          clearcoatRoughness: 0.05,
          envMapIntensity: 1.1,
        }),
        DARK,
      );
const metal = (light) =>
  new T.MeshStandardMaterial({ color: light ? '#c99645' : '#e9bd6c', metalness: 1, roughness: 0.2, envMapIntensity: 1.5 });

function outline(w, h, r) {
  const s = new T.Shape();
  s.moveTo(-w / 2 + r, -h / 2)
    .lineTo(w / 2 - r, -h / 2)
    .quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
    .lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
    .lineTo(-w / 2 + r, h / 2)
    .quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  return s.lineTo(-w / 2, -h / 2 + r).quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
}
const solid = (w, h, r, depth, material, bevel = 0.02) =>
  mesh(
    new T.ExtrudeGeometry(outline(w, h, r), {
      depth,
      bevelEnabled: true,
      bevelSize: bevel,
      bevelThickness: bevel,
      bevelSegments: 5,
      curveSegments: 20,
    }),
    material,
  );

/** The member's app, as it looks on a phone. */
function app(x, w, h, i) {
  const c = i.ink;
  round(x, 0, 0, w, h, 38);
  x.fillStyle = i.light ? '#fbf7f1' : '#0c0a08';
  x.fill();
  x.save();
  x.clip();
  const [at, d] = start(x, i, w, 20);
  round(x, w / 2 - 34, 12, 68, 19, 10);
  x.fillStyle = i.light ? '#1d1a16' : '#000';
  x.fill();
  x.save();
  const tall = 40;
  x.translate(i.rtl ? at - (tall * MARK_BOX[2]) / MARK_BOX[3] : at, 54);
  x.scale(tall / MARK_BOX[3], tall / MARK_BOX[3]);
  x.translate(-MARK_BOX[0], -MARK_BOX[1]);
  x.fillStyle = i.light ? '#1d1a16' : '#d8c9a8';
  x.fill(new Path2D(MARK), 'evenodd');
  x.restore();
  say(x, i.t.hello, at + d * 44, 66, 13, 400, c.soft);
  say(x, i.t.head, at + d * 44, 93, 20, 700, c.main, w - 84);
  // light folded like cloth stands in for the venue's own photo
  const top = 112;
  round(x, 16, top, w - 32, 158, 24);
  x.save();
  x.clip();
  x.fillStyle = i.light ? '#d9c6a6' : '#1b140b';
  x.fillRect(16, top, w - 32, 158);
  for (let n = 0; n < 26; n += 1) {
    x.beginPath();
    x.moveTo(0, top + 130 - n * 4);
    x.bezierCurveTo(w * 0.3, top - 20 + n * 9, w * 0.62, top + 210 - n * 7, w, top + 20 + n * 5);
    x.strokeStyle = i.accent;
    x.globalAlpha = 0.16 + 0.5 * Math.abs(Math.sin(n * 0.31));
    x.lineWidth = 2;
    x.stroke();
  }
  x.globalAlpha = 1;
  const shade = x.createLinearGradient(0, top + 40, 0, top + 158);
  shade.addColorStop(0, '#0000');
  shade.addColorStop(1, '#0b0906ee');
  x.fillStyle = shade;
  x.fillRect(16, top, w - 32, 158);
  x.restore();
  say(x, i.t.title, at + d * 12, top + 118, 17, 700, '#fff', w - 64);
  say(x, i.t.place, at + d * 12, top + 141, 12.5, 400, '#e6ddcd', w - 64);
  i.t.list.forEach(([a, b], n) => {
    const y = 288 + n * 62;
    round(x, 16, y, w - 32, 54, 18);
    x.fillStyle = i.light ? '#efe7da' : '#1a1713';
    x.fill();
    x.fillStyle = i.accent;
    x.beginPath();
    x.arc(at + d * 14, y + 27, 5, 0, TAU);
    x.fill();
    say(x, a, at + d * 32, y + 24, 14, 600, c.main, w - 80);
    say(x, b, at + d * 32, y + 43, 12, 400, c.soft, w - 80);
  });
  round(x, 16, h - 72, w - 32, 50, 25);
  x.fillStyle = i.accent;
  x.fill();
  x.textAlign = 'center';
  say(x, i.t.go, w / 2, h - 41, 16, 700, '#14100a');
  x.restore();
}

/** 2. Phone: the product in the hand, edged in gold. */
export default function phone(renderer, tint, light) {
  const { scene, flow } = room(renderer, tint, light, { far: -1.7, fill: true });
  const { all, write } = slabs(light, 0.96);
  const [w, h] = [1.24, 2.62];
  const frame = solid(w + 0.06, h + 0.06, 0.24, 0.1, metal(light), 0.025);
  frame.position.z = -0.1;
  const face = screen(w, h, app, 380);
  face.position.z = 0.032;
  // counts as solid, so glass in front of it shows the screen and not the metal behind
  face.material.transparent = false;
  face.material.depthWrite = true;
  face.material.alphaTest = 0.5;
  const body = group(frame, face);
  const [, pill, dial] = all;
  scene.add(body, pill, dial);
  if (!light) [pill, dial].forEach((o) => (o.children[0].material.envMapIntensity = 0.3));
  return {
    scene,
    write(i) {
      write(i);
      face.redraw({ ...i, light, ink: light ? LIGHT : DARK });
      body.userData.side = i.rtl ? 1 : -1;
    },
    at: [0, 0, 6.6],
    tick(t, turn) {
      flow(t);
      const side = body.userData.side || 1;
      const e = 1 - (1 - Math.min(1, t * 0.7)) ** 4;
      const swing = Math.sin(t * 0.45) * 0.1 + Math.sin(turn) * 0.9;
      body.rotation.set(-0.5, swing + 0.3 * side, 0.2 * side);
      body.scale.setScalar(0.93);
      body.position.set(0, 0.02 + Math.sin(t * 0.7) * 0.04 - (1 - e) * 2, 0);
      pill.position.set(-0.42 * side, -0.4 + Math.sin(t * 0.8 + 1) * 0.05, 1.0);
      pill.rotation.set(-0.15, swing * 0.8, 0);
      pill.scale.setScalar(0.86 * e + 0.001);
      dial.position.set(0.86 * side, 0.72 + Math.sin(t * 0.7 + 3) * 0.05, 0.55);
      dial.rotation.set(-0.15, swing * 0.8, 0);
      dial.scale.setScalar(0.66 * e + 0.001);
    },
  };
}
