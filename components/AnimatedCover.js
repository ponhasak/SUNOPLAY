'use client';
import { useEffect, useRef } from 'react';
import Cover from './Cover';

// Brings a cover picture to life, like a looping video, while its song plays.
// The picture itself is moved by a small WebGL shader, so there are no video files to make or
// download, and new songs get it too. The music is never routed through here: connecting it to
// the page's graphics would stop it when a phone locks.
// If WebGL is missing, or the visitor asked for less motion, the normal picture is shown.

const FPS = 30;
const PHOTO = 0, SUN = 1, WAVES = 2, CITY = 3, VINYL = 4, SHAPES = 5, PALMS = 6, GLOW = 7, BARS = 8;
// Style of each built-in cover, public/covers/cover-01.jpg to cover-60.jpg: [last number, style].
const LIB = [[12, SUN], [24, WAVES], [30, CITY], [36, VINYL], [42, SHAPES], [48, PALMS], [54, GLOW], [60, BARS]];
// Middle of the record in cover-31 to cover-36.
const DISCS = [[0.546, 0.445], [0.45, 0.463], [0.442, 0.477], [0.5525, 0.549], [0.5325, 0.543], [0.485, 0.562]];
// How many bars are across cover-55 to cover-60.
const BAR_COUNT = [15, 21, 22, 18, 18, 16];

function styleOf(src) {
  const m = /\/covers\/cover-(\d\d)\.jpg$/.exec(src);
  const n = m ? Number(m[1]) : 0;
  const hit = n ? LIB.find(([last]) => n <= last) : null;
  return { style: hit ? hit[1] : PHOTO, disc: DISCS[n - 31] || [0.5, 0.5], bars: BAR_COUNT[n - 55] || 16 };
}

const VERT = 'attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }';
const FRAG = `
precision highp float;
varying vec2 v;
uniform sampler2D tex;
uniform float t;      // seconds played
uniform float a;      // 0 to 1, eases the motion in
uniform int style;
uniform float rain;
uniform vec2 disc;
uniform float bars;

float hash(vec2 p){ p = fract(p*vec2(123.34, 345.45)); p += dot(p, p+34.345); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
}
vec2 flow(vec2 p, float s){ return vec2(noise(p+vec2(s, 0.)), noise(p+vec2(5.2, s+1.3)))-.5; }
vec3 pic(vec2 u){ return texture2D(tex, u).rgb; }
vec3 soft(vec2 u){ return texture2D(tex, u, 5.).rgb; }
float lum(vec3 c){ return dot(c, vec3(.3, .59, .11)); }
vec2 zoom(vec2 u, float z){ return (u-.5)/(1.+z*a)+.5; }

float motes(vec2 u, float n, float s){
  vec2 q = u*n + vec2(sin(t*.2+u.y*3.)*.4, t*s), id = floor(q);
  float r = hash(id);
  vec2 c = vec2(.25+.5*hash(id+7.), .25+.5*hash(id+13.));
  float d = length(fract(q)-c);
  return step(.72, r)*smoothstep(.02+.07*r, 0., d)*(.5+.5*sin(t*(.6+r)+r*40.));
}
float drops(vec2 u, float n, float s){
  vec2 q = vec2(u.x*n + u.y*n*.07, u.y*2.2 - t*s);
  float col = floor(q.x);
  q.y += hash(vec2(col, 3.))*17.;
  float r = hash(vec2(col, floor(q.y)));
  float y = fract(q.y);
  return step(.62, r)*smoothstep(.16, .0, abs(fract(q.x)-.5))*smoothstep(.45, .8, y)*smoothstep(.84, .8, y);
}

void main(){
  vec2 u = v;
  vec3 c;
  if (style == 1) {            // sun over mountains: the sun floats, its glow breathes, light drifts
    float sky = smoothstep(.62, .45, u.y);
    u.y += a*sky*.016*sin(t*.8);
    c = pic(u);
    vec2 f = flow(v*1.6, t*.22);
    c += a*sky*soft(v+f*.35)*(.12+.5*f.x);
    c += a*max(soft(v)-.35, 0.)*.28*(.5+.5*sin(t*1.3));
    c += a*(1.-sky)*.05*noise(vec2(v.x*3.-t*.25, v.y*7.))*soft(vec2(v.x, .3));
  } else if (style == 2) {     // lines: a swell travels through them
    u = zoom(u, .07);
    u.y += a*(.022*sin(u.x*9.-t*1.5+u.y*4.)+.01*sin(u.x*17.+t*1.1));
    u.x += a*.012*sin(u.y*8.+t*.8);
    c = pic(u);
    c *= 1.+a*.22*sin(v.x*5.+v.y*3.-t*1.2);
  } else if (style == 3) {     // city: windows and stars twinkle, a shooting star now and then
    c = pic(u);
    float up = step(u.y, .46), l = lum(c);
    float star = up*smoothstep(.03, .12, l-lum(texture2D(tex, u, 3.).rgb));
    c += a*star*.8*max(noise(vec2(u.x*9.+t*.8, u.y*9.-t*.6))-.4, 0.);
    float e = .007, top = max(l, max(max(lum(pic(u+vec2(e, 0.))), lum(pic(u-vec2(e, 0.)))), max(lum(pic(u+vec2(0., e))), lum(pic(u-vec2(0., e))))));
    float win = (1.-up)*smoothstep(.47, .54, top);
    vec3 w1 = pic(u+vec2(0., .02)), w2 = pic(u-vec2(0., .02));
    vec3 wall = lum(w1) < lum(w2) ? w1 : w2;
    float lit = smoothstep(.34, .46, noise(vec2(u.x*26., u.y*20.+t*.22)+floor(u.x*9.)*7.));
    c = mix(c, wall, a*win*(1.-lit)*.92);
    float k = floor(t/7.), s = fract(t/7.)*7.;
    vec2 p0 = vec2(.25+.6*hash(vec2(k, 2.)), .04+.14*hash(vec2(k, 9.))), dir = normalize(vec2(-1., .42));
    vec2 w = u-(p0+dir*s*.55);
    float al = dot(w, -dir), ac = abs(dot(w, vec2(dir.y, -dir.x)));
    c += a*step(s, 1.)*step(0., al)*smoothstep(.16, 0., al)*smoothstep(.004, 0., ac)*(1.-s)*up*step(1., k);
  } else if (style == 4) {     // record: spins, with a still shine on top
    vec2 d = u-disc; float r = length(d);
    float an = -t*1.15;
    vec2 q = mat2(cos(an), sin(an), -sin(an), cos(an))*d;
    c = mix(pic(u), pic(disc+q), smoothstep(.384, .380, r));
    float on = smoothstep(.382, .376, r)*smoothstep(.125, .135, r);
    float g = atan(d.y, d.x);
    c += a*on*.10*pow(abs(cos(g-.7+.05*sin(t*2.3))), 14.)*(.8+.2*sin(r*420.));
    c += a*smoothstep(.38, .40, r)*.10*sin(v.x*3.+v.y*4.-t*.9)*c;
  } else if (style == 5) {     // shapes: float around slowly
    u = zoom(u, .14);
    float an = a*.045*sin(t*.35);
    u = mat2(cos(an), sin(an), -sin(an), cos(an))*(u-.5)+.5;
    u += a*.035*vec2(sin(t*.5+u.y*3.), cos(t*.42+u.x*3.));
    c = pic(u);
    c *= 1.+a*.10*sin(v.x*4.-v.y*3.+t*.9);
  } else if (style == 6) {     // palms: sway in the wind, water moves below
    float h = .545;
    if (u.y < h) {
      float k = (h-u.y)/h;
      u.x += a*k*k*.055*(sin(t*1.1+v.x*2.5)+.4*sin(t*2.3+v.x*5.));
      u.x = clamp(u.x, .002, .998);
      c = pic(u);
      c += a*max(soft(v)-.55, 0.)*.18*(.5+.5*sin(t*.9));
    } else {
      float k = smoothstep(h+.02, h+.12, u.y);
      u.y += a*k*.014*sin(u.x*9.+t*1.3+u.y*30.);
      u.x += a*k*.02*sin(u.y*45.-t*1.7);
      c = pic(u);
      float gl = smoothstep(.62, .85, noise(vec2(v.x*14.+sin(t*.6), v.y*75.-t*1.4)));
      c += a*k*gl*.2*soft(vec2(v.x, .42))*(1.2-v.y);
    }
  } else if (style == 7) {     // glow: colours drift like ink
    vec2 f = flow(u*1.5, t*.16);
    f += .5*flow(u*2.6+f*2., t*.23);
    u += a*f*.5;
    u = 1.-abs(1.-mod(u, 2.));  // mirror at the edges
    c = pic(clamp(u, .003, .997));
    c *= 1.+a*.15*sin(t*.7);
  } else if (style == 8) {     // bars: move like an equalizer
    float id = floor(u.x*bars);  // each bar moves as one piece
    float n = noise(vec2(id*.9, t*1.9))*.75+noise(vec2(id*.4+9., t*3.1))*.45;
    float s = mix(1., .45+n*1.05, a);
    u.y = clamp(.5+(u.y-.5)/s, .01, .99);
    c = texture2D(tex, u, -8.).rgb;  // sharpest version, or seams show between bars
  } else {                     // photo: slow camera, flickering fire and lamps, rain or dust in the light
    u = zoom(u, .09);
    float near = u.y-.45;
    u += a*vec2(sin(t*.33)*(.012+.030*near), .012*sin(t*.24+1.)-.012*.84);
    vec3 b = texture2D(tex, u, 3.).rgb;
    float warm = smoothstep(.28, .5, b.r-b.b)*smoothstep(.62, .88, b.r);
    u.x += a*warm*.016*sin(u.y*60.+t*7.)*noise(vec2(t*3., u.y*9.));
    u.y += a*warm*.014*(noise(vec2(u.x*26., u.y*12.+t*4.))-.5);
    c = pic(u);
    vec3 g = soft(u);
    float gw = smoothstep(.12, .4, g.r-g.b)*smoothstep(.4, .8, g.r);
    float fl = noise(vec2(t*5., 1.))*.7+noise(vec2(t*11., 4.))*.3-.5;
    c *= 1.+a*(warm*.45+gw*.22)*fl;
    c += a*g*g*.22*(noise(vec2((v.x+v.y*.6)*3.2-t*.12, t*.13))-.35)*(1.-rain*.5);
    if (rain > .5) c += a*(drops(v, 46., 2.6)*.16+drops(v+.37, 80., 3.3)*.09)*vec3(.8, .9, 1.);
    else c += a*(motes(v, 7., .12)+.6*motes(v+.5, 12., .2))*vec3(1., .86, .6)*(.15+lum(g))*.9;
  }
  gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
}`;

const TEX = 1024; // power of two, so blurred versions of the picture come for free

function prepare(img) {
  const c = document.createElement('canvas');
  c.width = c.height = TEX;
  const x = c.getContext('2d');
  const s = Math.min(img.naturalWidth, img.naturalHeight); // same crop as object-fit: cover
  x.drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, TEX, TEX);
  // Dark, cool photos (rainy evenings, mist) get rain; the others get dust in the light.
  const k = document.createElement('canvas');
  k.width = k.height = 16;
  const y = k.getContext('2d');
  y.imageSmoothingQuality = 'high';
  y.drawImage(c, 0, 0, 16, 16);
  const d = y.getImageData(0, 0, 16, 16).data;
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; }
  const n = 256 * 255;
  return { canvas: c, rain: (b - r) / n > -0.02 && (r + g + b) / (3 * n) < 0.42 };
}

function createPlayer(host, src, img) {
  const canvas = document.createElement('canvas');
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const free = () => { canvas.remove(); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
  const prog = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { free(); return null; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const { canvas: pic, rain } = prepare(img);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, pic);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const u = (n) => gl.getUniformLocation(prog, n);
  const { style, disc, bars } = styleOf(src);
  gl.uniform1i(u('style'), style);
  gl.uniform1f(u('rain'), rain ? 1 : 0);
  gl.uniform2f(u('disc'), disc[0], disc[1]);
  gl.uniform1f(u('bars'), bars);
  const uT = u('t'), uA = u('a');

  let raf = 0, last = 0, t = 0;
  const draw = () => {
    const size = Math.min(900, Math.round(host.clientWidth * Math.min(window.devicePixelRatio || 1, 2)));
    if (size && canvas.width !== size) { canvas.width = canvas.height = size; gl.viewport(0, 0, size, size); }
    const e = Math.min(1, t / 1.5);
    gl.uniform1f(uT, t);
    gl.uniform1f(uA, e * e * (3 - 2 * e));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (!last) last = now;
    const dt = now - last;
    if (dt < 1000 / FPS - 4) return;
    last = now;
    t += Math.min(dt, 100) / 1000;
    draw();
  };
  canvas.addEventListener('webglcontextlost', () => { cancelAnimationFrame(raf); raf = 0; canvas.remove(); });
  return {
    run(on) {
      if (on && !raf && !gl.isContextLost()) {
        last = 0;
        if (!canvas.isConnected) host.appendChild(canvas);
        draw();
        raf = requestAnimationFrame(frame);
      } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
    },
    destroy() { cancelAnimationFrame(raf); raf = 0; free(); },
  };
}

export default function AnimatedCover({ src, seed, playing, radius = 8, className = '' }) {
  const host = useRef(null);
  const state = useRef({ playing: false, sync: null });

  useEffect(() => {
    const el = host.current;
    if (!src || !el) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const s = state.current;
    let player = null, img = null, visible = false, dead = false, failed = false;
    s.sync = () => {
      const on = s.playing && visible && !calm.matches && !document.hidden;
      if (player) { player.run(on); return; }
      if (!on || img || failed) return;
      // Loaded on first play only, so pages without music cost nothing extra.
      img = new Image();
      img.onload = () => {
        if (dead) return;
        try { player = createPlayer(el, src, img); } catch { player = null; }
        failed = !player;
        if (player) s.sync();
      };
      img.onerror = () => { failed = true; };
      img.src = src;
    };
    const sync = () => s.sync?.();
    const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; sync(); });
    io.observe(el);
    document.addEventListener('visibilitychange', sync);
    calm.addEventListener?.('change', sync);
    return () => {
      dead = true; s.sync = null;
      io.disconnect();
      document.removeEventListener('visibilitychange', sync);
      calm.removeEventListener?.('change', sync);
      player?.destroy();
    };
  }, [src]);

  useEffect(() => { state.current.playing = !!playing; state.current.sync?.(); }, [playing, src]);

  return (
    <div ref={host} className={`anim-cover ${className}`} style={{ borderRadius: radius }}>
      <Cover src={src} seed={seed} size="100%" radius={radius} />
    </div>
  );
}
