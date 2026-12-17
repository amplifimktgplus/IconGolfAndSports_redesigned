/* hero.js: the storefront, alive. One WebGL pass over the operator's photograph: foliage sways (mask R), and the
   photo's own leaf shadows sway with the same wind on the facade, side wall and pavement (mask G shifts the light
   map in B, never the surface), the low sun breathes. The storefront,
   its glass and its lettering are outside both masks, so they never move. Birds are CSS (site markup).
   Draws only while on screen and in a visible tab, at about 30 fps; nothing runs under reduced motion,
   and the still photograph underneath is the fallback everywhere. */
(function (W, d) {
  'use strict';
  const el = d.querySelector('[data-cine]');
  if (!el || W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cv = el.querySelector('canvas'), base = el.querySelector('img');
  const gl = cv && cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  const IA = Number(el.dataset.w) / Number(el.dataset.h);
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  varying vec2 v;uniform sampler2D I,M;uniform float T;uniform vec2 S,O,SUN;
  float h(vec2 p){p=mod(p,289.);return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec2 uv=(v-.5)*S+.5+O;
    vec4 m=texture2D(M,uv);
    float g=.6+.4*sin(T*.29)*sin(T*.17+1.3);
    vec2 br=vec2(n(uv*vec2(6.,4.5)+vec2(T*.5,T*.27))-.5,n(uv*vec2(4.5,7.)-vec2(T*.36,T*.55))-.5);
    br+=.5*vec2(sin(T*1.15+uv.y*8.+uv.x*3.),.6*cos(T*.9+uv.x*6.));
    vec2 lf=vec2(n(uv*vec2(46.,34.)+T*1.6)-.5,n(uv*vec2(34.,46.)-T*1.4)-.5);
    vec2 off=(br*vec2(.0056,.0034)*g+lf*.0011*(.5+g))*m.r;
    vec3 c=texture2D(I,uv+off).rgb;
    float pv=1.-smoothstep(.13,.15,uv.y);
    vec2 sd=br*vec2(.0056,mix(.001,.0042,pv))*g+lf*vec2(.0005,.0002);
    float b0=m.b,b1=texture2D(M,uv+sd).b;
    c*=mix(1.,clamp((b1*b1+.012)/(b0*b0+.012),.8,1.24),m.g);
    vec2 a=vec2(1.7758,1.);float ds=distance(uv*a,SUN*a);
    c+=vec3(1.,.7,.36)*.08*(1.+.3*sin(T*.7))*exp(-ds*13.);
    gl_FragColor=vec4(c,1.);
  }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['I', 'M', 'T', 'S', 'O', 'SUN'].forEach((k) => { U[k] = gl.getUniformLocation(pr, k); });
  gl.uniform2f(U.SUN, 60 / 1671, 1 - 310 / 941);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  function tex(unit, image) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
  }
  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = rej; i.src = src; });
  let on = false, raf = 0, last = 0;
  const t0 = performance.now();
  function size() {
    const k = Math.min(W.devicePixelRatio || 1, 1.5), w = Math.round(cv.clientWidth * k), h = Math.round(cv.clientHeight * k);
    if (w && h && (cv.width !== w || cv.height !== h)) {
      cv.width = w; cv.height = h; gl.viewport(0, 0, w, h);
      // object-fit: cover, kept centred so the storefront stays where it is
      const ca = w / h;
      if (ca > IA) gl.uniform2f(U.S, 1, IA / ca); else gl.uniform2f(U.S, ca / IA, 1);
      gl.uniform2f(U.O, 0, 0);
    }
  }
  function frame(t) {
    raf = 0;
    if (!on || d.hidden) return;
    if (t - last > 32) { last = t; size(); gl.uniform1f(U.T, ((t - t0) / 1000) % 3600); gl.drawArrays(gl.TRIANGLES, 0, 3); el.classList.add('is-live'); }
    raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (on && !raf && !d.hidden) raf = requestAnimationFrame(frame); };
  Promise.all([load(base.currentSrc || base.src), load(el.dataset.mask)]).then(([a, b]) => {
    tex(0, a); tex(1, b); gl.uniform1i(U.I, 0); gl.uniform1i(U.M, 1);
    new IntersectionObserver((e) => { on = e[0].isIntersecting; kick(); }, { rootMargin: '60px' }).observe(el);
    d.addEventListener('visibilitychange', kick);
    W.addEventListener('resize', kick, { passive: true });
  }).catch(() => { /* the still photograph stays */ });
})(window, document);
