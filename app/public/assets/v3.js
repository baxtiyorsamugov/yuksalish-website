// «Возвышение»: одна сцена на всю страницу. Прокрутка поднимает камеру сквозь облака, курсор или палец их разгоняет.
{
const root = document.documentElement, body = document.body, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = k => k * k * (3 - 2 * k);
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

// Состояния неба: alt — высота камеры, pitch — наклон, mist — мы внутри облака.
const S = (alt, pitch, mist, star, sun, ...c) => ({n: [alt, pitch, mist, star, sun], c: c.map(rgb)});
const skies = {
  dawn: S(1.5, 1.42, 0, 0, .5, '#1358ba', '#3a8fe6', '#a9d6fb', '#ffffff', '#7fa8dc'),
  dive: S(1.15, .72, .5, 0, .4, '#3a8fe6', '#8cc6fa', '#dff0ff', '#ffffff', '#a9c8ec'),
  mist: S(1.45, .95, 1, 0, 0, '#d3ebff', '#ecf6ff', '#ffffff', '#ffffff', '#d4e5f8'),
  day: S(1.8, 1.02, 0, 0, .9, '#59b0f8', '#94d0ff', '#e6f5ff', '#ffffff', '#a3c6ee'),
  warm: S(2.05, 1.08, 0, 0, 1, '#66b6f8', '#b3dcfd', '#ffe6d3', '#fffaf3', '#b3c5e8'),
  azure: S(2.6, 1.05, 0, 0, .8, '#4da8f5', '#8acbff', '#d8efff', '#ffffff', '#98bfeb'),
  space: S(3.4, 1.38, 0, 1, 0, '#050a2a', '#1a2f80', '#b57fb4', '#c3a2d6', '#3b408f'),
};

const frag = `precision highp float;
uniform vec2 R,look,shift;uniform float T,alt,pitch,mist,gust,calmTop,keep,tick;uniform vec3 lit,shade,haze,sun;uniform sampler2D N,W,P;
float n3(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 g=texture2D(N,(p.xy+vec2(37.,239.)*p.z+f.xy+.5)/256.).xy;return mix(g.x,g.y,f.z);}
const mat2 M=mat2(.8,.6,-.6,.8);
float map(vec3 p,float far){vec3 q=p*.78;q.xz=M*q.xz;q+=vec3(T*.035,gust,T*.08);float f=.46*n3(q);q=q*2.03+1.7;q.xz=M*q.xz;f+=.34*abs(n3(q)*2.-1.);q=q*2.05;q.xz=M*q.xz;f+=.17*abs(n3(q)*2.-1.);
 if(far<16.){q=q*2.1+vec3(0.,T*.05,0.);f+=.085*n3(q)*smoothstep(16.,9.,far);if(far<7.)f+=.04*n3(q*2.2)*smoothstep(7.,4.,far);}
 float big=smoothstep(.38,.86,n3(vec3(p.x*.24+3.,.5,p.z*.24+T*.02)));return clamp((-1.-p.y+f*1.75+big*1.75)*1.7,0.,1.);}
float grain(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))+tick*.61803);}
void main(){vec2 s=gl_FragCoord.xy/R,uv=(2.*gl_FragCoord.xy-R)/min(R.y,R.x*1.4);
 vec3 ro=vec3(look.x*.5,alt,0.),rd=normalize(vec3(uv.x+look.x*.12,uv.y+pitch-1.+look.y*.08,1.55));
 vec3 w3=texture2D(W,s).rgb;float wipe=w3.r;vec2 flow=(w3.gb-128./255.)*2.;float part=wipe*(.6+.8*n3(vec3(uv*3.2-flow,T*.15))),rim=wipe*(1.-wipe);float hold=calmTop*smoothstep(.16,.5,s.y);vec4 sum=vec4(0.);
 float top=2.35,t=.25;if(ro.y>top)t=rd.y<-.002?(top-ro.y)/rd.y:1e3;float end=rd.y>.002?(top-ro.y)/rd.y:46.;
 float st=mix(.048,.036,smoothstep(2.8,3.3,alt));t+=max(.075,st*t)*grain(gl_FragCoord.xy);
 for(int i=0;i<52;i++){if(sum.a>.985||t>end||t>46.)break;vec3 p=ro+rd*t;p.xy-=flow*vec2(.62,.4)*min(t,6.);
  float d=map(p,t)-part*1.2+rim*.55-hold*1.1;
  if(d>.01){float l=clamp((d-map(p+sun*.42,t+3.)+part*.3)/.62,0.,1.);vec3 c=mix(shade,lit,clamp(l*.8+.42*smoothstep(-.7,1.6,p.y),0.,1.));
   c=mix(mix(c,lit,wipe*.4),haze,1.-exp(-.0014*t*t));float a=min(d*(.42+.02*t)*st/.048,1.)*(1.-smoothstep(34.,46.,t));sum+=vec4(c*a,a)*(1.-sum.a);}
  t+=max(.075,st*t);}
 if(rd.y>.02){vec2 c=rd.xz/(rd.y+.16)-flow*.5;float w=n3(vec3(c.x*.7+T*.012,c.y*1.9,5.))*.55+n3(vec3(c.x*1.9+T*.02,c.y*5.2,9.))*.3+n3(vec3(c.x*4.6,c.y*11.,2.))*.15;
  float ci=smoothstep(.46,.8,w)*smoothstep(.02,.34,rd.y)*.62*(1.-calmTop*.85)*(1.-part*.6);sum+=vec4(lit*ci,ci)*(1.-sum.a);}
 float fog=n3(vec3(uv*1.5-flow*.7,T*.12))*.6+n3(vec3(uv*3.4+4.-flow*1.4,T*.17))*.4;float m=smoothstep(0.,1.,mist*2.1-fog*1.1)*(1.-part*.5);
 vec3 mc=mix(vec3(.9,.955,1.),vec3(1.),smoothstep(.25,.75,fog));sum=sum*(1.-m)+vec4(mc,1.)*m;
 vec2 was=s+shift;float k=was.x<0.||was.x>1.||was.y<0.||was.y>1.?1.:keep;gl_FragColor=mix(texture2D(P,was),sum,k);}`;
// Вывод на экран: лёгкое сглаживание при увеличении и дизеринг против полос на градиенте.
const show = `precision highp float;uniform vec2 R,Q;uniform sampler2D P;
void main(){vec2 s=gl_FragCoord.xy/R,o=.42/Q;vec4 c=(texture2D(P,s+o)+texture2D(P,s-o)+texture2D(P,s+vec2(o.x,-o.y))+texture2D(P,s+vec2(-o.x,o.y)))*.25;
 float g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;gl_FragColor=clamp(c+g/255.*c.a,0.,1.);}`;

const cv = $('.clouds'), gl = cv.getContext('webgl', {alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance'});
const WX = 96, WY = 54, wind = [0, 1, 2].map(() => new Float32Array(WX * WY)), [wipe, wx, wy] = wind, windOut = new Uint8Array(WX * WY * 3).fill(128);
let U = null, V, sky, out, half, past = [], pw = 0, ph = 0, tick = 0, was = null, scale = innerWidth < 760 ? .5 : .55;
const tex = (unit, wrap) => { const o = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, o); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return o; };
// Два кадра истории: новый кадр подмешивается к прошлому, поэтому зерно лучей усредняется и облака не мерцают.
function history() {
  past.forEach(p => { gl.deleteTexture(p.t); gl.deleteFramebuffer(p.f); });
  const make = type => [0, 1].map(() => { const t = tex(2, gl.CLAMP_TO_EDGE), f = gl.createFramebuffer(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, pw, ph, 0, gl.RGBA, type, null); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return {t, f, ok: gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE}; });
  past = make(half || gl.UNSIGNED_BYTE); if (half && !past[0].ok) { half = null; past = make(gl.UNSIGNED_BYTE); } was = null;
}
function setup() {
  if (!gl) return;
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const link = src => { const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, src)); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); return gl.getProgramParameter(pr, gl.LINK_STATUS) && pr; };
  sky = link(frag); out = link(show); if (!sky || !out) return;
  half = gl.getExtension('OES_texture_half_float_linear') && gl.getExtension('EXT_color_buffer_half_float') && gl.getExtension('OES_texture_half_float')?.HALF_FLOAT_OES; past = []; pw = 0;
  gl.useProgram(sky); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  // Шум: G — это R со сдвигом (37, 239), так одна выборка даёт два соседних слоя по z.
  let seed = 7; const r = new Uint8Array(65536).map(() => (seed = seed * 16807 % 2147483647) % 256), px = new Uint8Array(65536 * 4);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { const i = y * 256 + x; px[i * 4] = r[i]; px[i * 4 + 1] = r[((y + 239) & 255) * 256 + ((x + 37) & 255)]; px[i * 4 + 3] = 255; }
  tex(0, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); tex(1, gl.CLAMP_TO_EDGE);
  U = {}; for (const k of ['R', 'look', 'T', 'alt', 'pitch', 'mist', 'gust', 'calmTop', 'keep', 'tick', 'shift', 'lit', 'shade', 'haze', 'sun', 'N', 'W', 'P']) U[k] = gl.getUniformLocation(sky, k);
  V = {}; for (const k of ['R', 'Q', 'P']) V[k] = gl.getUniformLocation(out, k);
  gl.uniform1i(U.N, 0); gl.uniform1i(U.W, 1); gl.uniform1i(U.P, 2); gl.uniform3fv(U.sun, [.52, .64, .35].map(v => v / .895));
}
setup();
cv.addEventListener('webglcontextlost', ev => { ev.preventDefault(); U = null; });
cv.addEventListener('webglcontextrestored', () => { setup(); size(); });

// Разметка сцен по высоте страницы и предметов с собственной глубиной.
let vh, vw, marks = [], floats = [], words = [], sayTop = 0, sayH = 0, landTop = 0, landEnd = 0;
const say = $('.say'); say.innerHTML = ''; say.append(...say.dataset.t.split(/\s+/).flatMap(w => { const s = document.createElement('span'); s.textContent = w; words.push(s); return [s, ' ']; }));
const depth = [['.ways h2', .1], ['.way:nth-of-type(1)', -.06], ['.way:nth-of-type(2)', -.16], ['.way:nth-of-type(3)', -.02], ['.job>div', -.16], ['.way:nth-of-type(1) p', -.05], ['dl div:nth-child(1)', -.04], ['dl div:nth-child(2)', -.16], ['dl div:nth-child(3)', -.28]].flatMap(([s, d]) => $$(s).map(el => ({el, d})));
const topOf = el => { let y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };
function size() {
  vh = innerHeight; vw = innerWidth;
  cv.width = vw; cv.height = vh;
  marks = [];
  for (const el of $$('[data-sky]')) { const y = topOf(el), h = el.offsetHeight, sky = skies[el.dataset.sky];
    if (el.matches('.hero')) { marks.push([0, sky], [vh * .12, sky], [h - vh * .95, skies.dive]); continue; }
    const a = y - vh * .12, b = y + h - vh * .88; marks.push(...(b > a ? [[a, sky], [b, sky]] : [[(a + b) / 2, sky]])); }
  marks.at(-2)[0] += vh * .02; // к звёздам выходим, когда белый текст ещё за нижним краем
  floats = depth.map(o => ({...o, c: topOf(o.el.closest('.job') || o.el) + (o.el.closest('.job') || o.el).offsetHeight / 2, k: vw < 760 ? .25 : 1}));
  sayTop = topOf(say); sayH = say.offsetHeight; const land = $('.land'); landTop = topOf(land); landEnd = landTop + land.offsetHeight;
  names.forEach(n => { n.hx = topLeft(n.el); n.hy = topOf(n.el) + n.el.offsetHeight / 2; });
  const dpr = Math.min(devicePixelRatio || 1, 2); sky2.width = Math.round(vw * dpr); sky2.height = Math.round(vh * dpr);
  const st = $('.stars'), g = st.getContext('2d'); st.width = vw; st.height = vh; g.fillStyle = '#fff';
  for (let i = 0; i < vw * vh / 5200; i++) { g.globalAlpha = .25 + Math.random() * .75; g.beginPath(); g.arc(Math.random() * vw, Math.random() ** 1.5 * vh * .8, Math.random() ** 3 * 1.5 + .35, 0, 7); g.fill(); }
}
const topLeft = el => { let x = el.offsetWidth / 2; for (; el; el = el.offsetParent) x += el.offsetLeft; return x; };
function skyAt(y) {
  let i = marks.findIndex(m => m[0] >= y); if (i === 0) return marks[0][1]; if (i < 0) return marks.at(-1)[1];
  const [a, A] = marks[i - 1], [b, B] = marks[i], k = ease(clamp((y - a) / (b - a || 1)));
  return {n: A.n.map((v, j) => mix(v, B.n[j], k)), c: A.c.map((c, j) => c.map((v, q) => mix(v, B.c[j][q], k)))};
}

// Камера плывёт за прокруткой с инерцией: быстрый скролл не дёргает облака. Числа — время отклика в секундах.
const LAG = [1.7, 1.7, .45, .4, .8]; let cam = null;
function glide(to, dt) {
  if (!cam || calm) return cam = to;
  return cam = {n: to.n.map((v, i) => mix(cam.n[i], v, 1 - Math.exp(-dt / LAG[i]))), c: to.c.map((c, i) => c.map((v, q) => mix(cam.c[i][q], v, 1 - Math.exp(-dt / .5))))};
}

// Стая из 14 птиц, по одной на каждую область: держит строй, облетает курсор.
const sky2 = $('.birds'), pen = sky2.getContext('2d'), flock = Array.from({length: 14}, (_, i) => { const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1; return {ox: -row * 34 - (i * 37 % 11), oy: side * row * 17 + (i * 53 % 9), s: 13 - row * .55, ph: i * 1.7, x: 0, y: 0, vx: 0, vy: 0}; });
function birds(dt, y, vy, mist, star) {
  pen.clearRect(0, 0, sky2.width, sky2.height); const show = clamp(1 - mist * 1.6) * (1 - star); if (show < .02) return;
  const d = sky2.width / vw, small = vw < 760 ? .7 : 1, span = vw + 700, lx = (T * 34 + 260) % span - 80, ly = vh * (.4 + .07 * Math.sin(T * .16)) - (lx / vw) * vh * .16;
  pen.setTransform(d, 0, 0, d, 0, 0); pen.fillStyle = body.classList.contains('high') ? '#fff' : '#0a2350'; pen.globalAlpha = show * .5;
  for (const b of flock) {
    const hx = lx + b.ox * small + Math.sin(T * .5 + b.ph) * 7, hy = ly + b.oy * small + Math.cos(T * .6 + b.ph) * 6, dx = hx + b.x - ptr.x, dy = hy + b.y - ptr.y, q = Math.hypot(dx, dy) || 1, push = ptr.on && q < 150 ? (1 - q / 150) * 1500 : 0;
    b.vx += (-9 * b.x - 3 * b.vx + dx / q * push) * dt; b.vy += (-9 * b.y - 3 * b.vy + dy / q * push - clamp(vy, -30, 30) * 9) * dt; b.x += b.vx * dt; b.y += b.vy * dt;
    const s = b.s * small, beat = Math.sin(T * 5.2 + b.ph) * clamp(Math.sin(T * .7 + b.ph) + .75, .12, 1), w = -s * (.22 + beat * .5), m = -s * (.42 + beat * .22);
    pen.save(); pen.translate(hx + b.x, hy + b.y); pen.rotate(-.14 + clamp(b.vy * .003, -.4, .4)); pen.beginPath(); pen.moveTo(-s, w); pen.quadraticCurveTo(-s * .42, m, 0, 0); pen.quadraticCurveTo(s * .42, m, s, w); pen.quadraticCurveTo(s * .4, m + s * .24, 0, s * .2); pen.quadraticCurveTo(-s * .4, m + s * .24, -s, w); pen.fill(); pen.restore();
  }
}

// Ветер: курсор или палец увлекает облака за собой и раздвигает их, след сносит потоком, потом облака смыкаются.
const ptr = {x: innerWidth * .6, y: innerHeight * .5, lx: 0, ly: 0, v: 0, on: false}, look = {x: 0, y: 0};
addEventListener('pointermove', ev => { if (ptr.on) blow(ev.clientX, ev.clientY); else { ptr.lx = ev.clientX; ptr.ly = ev.clientY; ptr.on = true; } ptr.x = ev.clientX; ptr.y = ev.clientY; }, {passive: true});
addEventListener('touchmove', ev => { const t = ev.touches[0]; blow(t.clientX, t.clientY); }, {passive: true});
addEventListener('touchend', () => { ptr.on = false; }); root.addEventListener('pointerleave', () => { ptr.on = false; });
function blow(x, y) {
  if (calm) return;
  const dx = x - ptr.lx, dy = y - ptr.ly, len = Math.hypot(dx, dy); if (len > vw * .5) { ptr.lx = x; ptr.ly = y; return; }
  const n = Math.ceil(len / 24), rad = Math.max(vw, vh) * .06, force = clamp(len / 26) * .34, gx = vw / WX, gy = vh / WY;
  for (let i = 1; i <= n; i++) puff(ptr.lx + dx * i / n, ptr.ly + dy * i / n, rad, force, clamp(dx / gx * 9, -16, 16), clamp(-dy / gy * 9, -16, 16));
  ptr.lx = x; ptr.ly = y;
}
function puff(px, py, rad, force, u, v) {
  const gx = vw / WX, gy = vh / WY; awake = 4;
  for (let cy = Math.max(0, Math.floor((py - rad * 2) / gy)); cy < Math.min(WY, (py + rad * 2) / gy); cy++) for (let cx = Math.max(0, Math.floor((px - rad * 2) / gx)); cx < Math.min(WX, (px + rad * 2) / gx); cx++) {
      const q = ((cx + .5) * gx - px) ** 2 + ((cy + .5) * gy - py) ** 2, j = (WY - 1 - cy) * WX + cx, g = force * Math.exp(-q / (rad * rad)); wipe[j] += (.92 - wipe[j]) * g; if (u || v) { wx[j] += (u - wx[j]) * g; wy[j] += (v - wy[j]) * g; } }
}
// Поле ветра переносит само себя (сетка 96×54), поэтому след закручивается и тает, а не стоит дырой.
let awake = 0; const old = wind.map(a => new Float32Array(a));
function blowOn(dt) {
  if (ptr.on) puff(ptr.x, ptr.y, Math.max(vw, vh) * .05, dt * .9, 0, 0);
  if ((awake -= dt) < 0) return;
  wind.forEach((a, i) => old[i].set(a)); const fade = [Math.exp(-dt * .6), Math.exp(-dt * 1.3), Math.exp(-dt * 1.3)];
  for (let y = 0, j = 0; y < WY; y++) for (let x = 0; x < WX; x++, j++) {
    const sx = clamp(x - old[1][j] * dt, 0, WX - 1.001), sy = clamp(y - old[2][j] * dt, 0, WY - 1.001), ix = sx | 0, iy = sy | 0, fx = sx - ix, fy = sy - iy, a = iy * WX + ix;
    const l = x ? j - 1 : j, r = x < WX - 1 ? j + 1 : j, d = y ? j - WX : j, u = y < WY - 1 ? j + WX : j;
    for (let i = 0; i < 3; i++) { const o = old[i]; wind[i][j] = mix(mix(mix(o[a], o[a + 1], fx), mix(o[a + WX], o[a + WX + 1], fx), fy), (o[l] + o[r] + o[d] + o[u]) / 4, .16) * fade[i]; }
    windOut[j * 3] = wipe[j] * 255; windOut[j * 3 + 1] = 128 + wx[j] * 7.5; windOut[j * 3 + 2] = 128 + wy[j] * 7.5;
  }
}

// Названия областей парят: расступаются перед курсором, их можно взять и бросить.
const names = $$('.land li a').map((el, i) => ({el, i, x: 0, y: 0, vx: 0, vy: 0, held: false}));
names.forEach(n => {
  let sx, sy, moved = 0;
  n.el.addEventListener('pointerdown', ev => { if (calm || ev.button || ev.pointerType === 'touch') return; n.held = true; moved = 0; sx = ev.clientX - n.x; sy = ev.clientY - n.y; n.el.setPointerCapture(ev.pointerId); n.el.classList.add('held'); });
  n.el.addEventListener('pointermove', ev => { if (!n.held) return; const x = ev.clientX - sx, y = ev.clientY - sy; moved += Math.abs(x - n.x) + Math.abs(y - n.y); n.vx = mix(n.vx, (x - n.x) * 40, .4); n.vy = mix(n.vy, (y - n.y) * 40, .4); n.x = x; n.y = y; });
  const drop = () => { n.held = false; n.el.classList.remove('held'); }; n.el.addEventListener('pointerup', drop); n.el.addEventListener('pointercancel', drop);
  n.el.addEventListener('click', ev => { if (moved > 8) ev.preventDefault(); moved = 0; });
});
if (!calm && matchMedia('(hover:hover)').matches) {
  $$('[data-pull]').forEach(el => { el.addEventListener('pointermove', ev => { const b = el.getBoundingClientRect(); el.style.transform = `translate(${(ev.clientX - b.left - b.width / 2) * .28}px,${(ev.clientY - b.top - b.height / 2) * .4}px)`; }); el.addEventListener('pointerleave', () => { el.style.transform = ''; }); });
  $$('.job').forEach(el => { const f = el.querySelector('figure'); el.addEventListener('pointermove', ev => { const b = f.getBoundingClientRect(); f.style.transform = `perspective(1400px) rotateY(${((ev.clientX - b.left) / b.width - .5) * 7}deg) rotateX(${-((ev.clientY - b.top) / b.height - .5) * 6}deg) scale(1.015)`; }); el.addEventListener('pointerleave', () => { f.style.transform = ''; }); });
}

const lenis = !calm && window.Lenis && matchMedia('(pointer:fine)').matches ? new Lenis({lerp: .085, smoothWheel: true, syncTouch: false}) : null;
const top_ = $('.top'), intro = $('.intro'); let last = 0, lastY = scrollY, hideY = scrollY, gust = 0, T = 20, slow = 0, count = 0, skip = 0, drawnAt = 0;
const css = c => `rgb(${c.map(v => Math.round(v * 255)).join(' ')})`;
function frame(now) {
  if (!calm) requestAnimationFrame(frame);
  const raw = now - last, dt = Math.min(raw / 1000, .05); last = now; lenis?.raf(now);
  const y = scrollY, vy = y - lastY; lastY = y; const s = glide(skyAt(y), dt), [alt, pitch, mist, star, sun] = s.n;
  if (!calm) { T += dt * (1 + Math.min(Math.abs(vy) * .006, .3)); gust += clamp(vy, -30, 30) * .00006; look.x = mix(look.x, (ptr.x / vw - .5) * 2, .035); look.y = mix(look.y, (.5 - ptr.y / vh) * 2, .035); }
  s.c.slice(0, 3).forEach((c, i) => root.style.setProperty('--s' + i, css(c)));
  root.style.setProperty('--star', star.toFixed(3)); root.style.setProperty('--sun', sun.toFixed(3)); root.style.setProperty('--up', clamp(y / (root.scrollHeight - vh)).toFixed(4));
  const c0 = s.c[0]; body.classList.toggle('high', c0[0] * .3 + c0[1] * .59 + c0[2] * .11 < .46 && mist < .4);
  if (Math.abs(y - hideY) > 12) { top_.classList.toggle('away', y > hideY && y > 120); hideY = y; } top_.classList.toggle('solid', y > vh * .9);
  const fade = clamp(1.25 - y / vh * 3.2); intro.style.opacity = fade.toFixed(2); intro.style.visibility = fade ? '' : 'hidden';
  if (!calm) {
    for (const f of floats) { const o = f.c - y - vh / 2; if (Math.abs(o) < vh * 1.4) f.el.style.translate = `0 ${(o * -f.d * f.k).toFixed(1)}px`; }
    if (y > sayTop - vh * 1.2 && y < sayTop + sayH) { const k = clamp((y + vh * .82 - sayTop) / (sayH + vh * .32)) * (words.length + 5); words.forEach((w, i) => { w.style.opacity = mix(.14, 1, clamp((k - i) / 5)).toFixed(2); }); }
    if (y > landTop - vh && y < landEnd) for (const n of names) {
      if (!n.held) { const dx = n.hx + n.x - ptr.x, dy = n.hy + n.y - y - ptr.y, q = Math.hypot(dx * .7, dy * 1.4) || 1, push = q < 190 && ptr.on ? (1 - q / 190) * 900 : 0;
        const fx = -38 * n.x - 4.2 * n.vx + dx / q * push + Math.sin(T * .7 + n.i * 2.1) * 260, fy = -38 * n.y - 4.2 * n.vy + dy / q * push + Math.cos(T * .55 + n.i * 1.3) * 330 - clamp(vy, -40, 40) * 14 * (1 + n.i % 3);
        n.vx += fx * dt; n.vy += fy * dt; n.x += n.vx * dt; n.y += n.vy * dt; }
      n.el.style.transform = `translate3d(${n.x.toFixed(1)}px,${n.y.toFixed(1)}px,0) rotate(${clamp(n.vx * .012, -7, 7).toFixed(2)}deg)`;
    }
  }
  if (!calm) { birds(dt, y, vy, mist, star); blowOn(dt); }
  if (!U || (skip && ++count % skip)) return;
  const w = Math.max(2, Math.round(vw * scale)), h = Math.max(2, Math.round(vh * scale)); if (w !== pw || h !== ph) { pw = w; ph = h; history(); }
  // Поворот камеры компенсируем сдвигом прошлого кадра; чем быстрее подъём, тем меньше доверяем истории.
  const vx_ = look.x * .12, vy_ = pitch + look.y * .08, m = Math.min(ph, pw * 1.4) / 2, step = clamp((now - drawnAt) / 1000, .001, .2); drawnAt = now; tick = (tick + 1) % 1024;
  gl.useProgram(sky); gl.uniform2f(U.shift, was ? (vx_ - was[0]) * m / pw : 0, was ? (vy_ - was[1]) * m / ph : 0); gl.uniform1f(U.keep, was && !calm ? clamp(1 - Math.exp(-step * 6) + Math.abs(alt - was[2]) * 14, 0, .6) : 1); gl.uniform1f(U.tick, tick); was = [vx_, vy_, alt];
  gl.bindFramebuffer(gl.FRAMEBUFFER, past[1].f); gl.viewport(0, 0, pw, ph); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, past[0].t); gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, WX, WY, 0, gl.RGB, gl.UNSIGNED_BYTE, windOut);
  gl.uniform2f(U.R, pw, ph); gl.uniform2f(U.look, look.x, look.y); for (const [k, v] of Object.entries({T, alt, pitch, mist, gust, calmTop: clamp(1.2 - y / vh * 2.6)})) gl.uniform1f(U[k], v);
  gl.uniform3fv(U.haze, s.c[2]); gl.uniform3fv(U.lit, s.c[3]); gl.uniform3fv(U.shade, s.c[4]); gl.drawArrays(gl.TRIANGLES, 0, 3);
  past.reverse(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(out); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, past[0].t); gl.uniform1i(V.P, 2); gl.uniform2f(V.R, cv.width, cv.height); gl.uniform2f(V.Q, pw, ph); gl.drawArrays(gl.TRIANGLES, 0, 3);
  // Слабая видеокарта: сначала снижаем разрешение облаков, затем частоту их кадров.
  if (raw < 400 && now > 3000) slow = mix(slow, raw, .03); if (slow > 23 && now - tuned > 1500) { tuned = now; if (scale > .26) scale *= .78; else if (slow > 45) skip = Math.min(skip + 2, 6); }
}
let tuned = 2500;
size(); new ResizeObserver(size).observe(body); document.fonts?.ready.then(size);
if (calm) { const once = () => frame(performance.now()); addEventListener('scroll', once, {passive: true}); addEventListener('resize', () => { size(); once(); }); once(); } else requestAnimationFrame(frame);
}
