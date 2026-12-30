/*
  Vinayak Gopakumar — Portfolio Landscape
  Mobile optimised version

  Original ink-ridges GLSL:
  ryanonline1234 / ease-atlas
  https://github.com/ryanonline1234/ease-atlas
  MIT component adapted for portfolio use.
*/

const VERT = `#version 300 es

in vec2 aPos;
out vec2 vUv;

void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `#version 300 es

precision highp float;
precision highp int;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uPageScale;
uniform float uTime;
uniform float uSeed;
uniform float uMist;
uniform float uDrift;
uniform float uGrain;

uniform int uLayers;
uniform vec4 uLayer[5];
uniform float uPaint[5];
uniform float uPaintAll;

uniform vec2 uShift;
uniform vec3 uPaper;
uniform vec3 uInk;
uniform vec3 uSunColor;
uniform vec4 uSun;

uniform float uInkScale;
uniform float uClouds;
uniform float uGlow;
uniform float uHorizonY;

uniform int uBirdCount;
uniform vec4 uBird[8];
uniform float uBirdAlpha;
uniform float uBirdDir;
uniform int uBirdLayer;

uniform float uMoon;
uniform float uSunGrow;
uniform float uDrop;


/* HIGH PRECISION TERRAIN NOISE */

uint hashU(uvec2 p) {
  uint n = p.x * 1664525u ^
    (p.y * 22695477u + 12345u);

  n ^= n >> 15u;
  n *= 2246822519u;

  n ^= n >> 13u;
  n *= 3266489917u;

  n ^= n >> 16u;

  return n;
}

float hash2(vec2 p) {
  ivec2 ip = ivec2(floor(p)) + 32768;

  return float(hashU(uvec2(ip))) /
    4294967295.0;
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);

  vec2 u = f * f * (3.0 - 2.0 * f);

  return mix(
    mix(
      hash2(i),
      hash2(i + vec2(1.0, 0.0)),
      u.x
    ),
    mix(
      hash2(i + vec2(0.0, 1.0)),
      hash2(i + vec2(1.0, 1.0)),
      u.x
    ),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;

  mat2 m = mat2(
    0.8, 0.6,
    -0.6, 0.8
  );

  for (int i = 0; i < 5; i++) {
    v += a * vnoise(p);
    p = m * p * 2.03 + 11.7;
    a *= 0.5;
  }

  return v;
}

float fbm3(vec2 p) {
  float v = 0.0;
  float a = 0.5;

  mat2 m = mat2(
    0.8, 0.6,
    -0.6, 0.8
  );

  for (int i = 0; i < 3; i++) {
    v += a * vnoise(p);
    p = m * p * 2.03 + 11.7;
    a *= 0.5;
  }

  return v / 0.875 * 0.96875;
}


/* FLYING BIRDS */

float birdInk(vec2 uv, float aspect) {
  float ink = 0.0;

  for (int b = 0; b < 8; b++) {
    if (b >= uBirdCount) break;

    vec4 B = uBird[b];

    vec2 q =
      (uv - B.xy) *
      vec2(aspect, 1.0) / B.z;

    if (
      abs(q.x) > 1.25 ||
      abs(q.y) > 1.25
    ) continue;

    q.x *= uBirdDir;

    float ax = abs(q.x);

    float wingY =
      B.w * ax -
      0.28 * ax * ax +
      0.06;

    float thick =
      0.11 * (1.0 - ax) + 0.03;

    float wing =
      (1.0 - smoothstep(
        thick,
        thick + 0.05,
        abs(q.y - wingY)
      )) *
      (1.0 - smoothstep(
        0.95,
        1.05,
        ax
      ));

    float body =
      1.0 - smoothstep(
        0.08,
        0.13,
        length(vec2(
          q.x * 0.8 - 0.05,
          q.y * 1.4
        ))
      );

    ink = max(ink, max(wing, body));
  }

  return ink * uBirdAlpha;
}


/* MAIN LANDSCAPE */

void main() {

  float originalY =
    1.0 - (1.0 - vUv.y) * uPageScale;

  vec2 grainUV = vec2(
    vUv.x,
    originalY
  );

  vec2 uv = vec2(
    vUv.x,
    originalY < 0.0
      ? originalY * 0.14
      : originalY
  );

  float aspect =
    uResolution.x / uResolution.y;

  vec3 col = uPaper;


  /* SKY */

  col = mix(
    col,
    uInk,
    0.05 *
    smoothstep(0.45, 1.0, uv.y) *
    uInkScale
  );


  /* SUN AND MOON */

  vec2 sc =
    uSun.xy +
    uShift * 0.1 -
    vec2(0.0, uDrop * 2.2);

  float bloom = smoothstep(
    0.0,
    0.2,
    uSunGrow
  );

  if (uSun.w > 0.5 && uGlow > 0.0) {

    float ds = length(
      (uv - sc) * vec2(aspect, 1.0)
    );

    float halo = exp(
      -pow(ds / (uSun.z * 3.2), 2.0)
    );

    float hazeY =
      (uv.y + uDrop - uHorizonY) /
      0.12;

    float haze = exp(
      -hazeY * hazeY
    );

    col = mix(
      col,
      uSunColor,
      uGlow * (
        mix(0.22, 0.12, uMoon) * halo +
        mix(0.06, 0.02, uMoon) * haze
      ) * bloom
    );
  }

  vec3 skyBack = col;

  if (uSun.w > 0.5) {

    vec2 dv =
      (uv - sc) * vec2(aspect, 1.0);

    float d = length(dv);

    float R =
      uSun.z *
      mix(0.15, 1.0, uSunGrow);

    if (d < R * 1.2) {

      vec2 dir =
        dv / max(d, 0.00001);

      float wob =
        (
          fbm3(
            dir * 1.6 +
            uSeed * 0.37
          ) - 0.5
        ) *
        mix(0.07, 0.025, uMoon) +
        (
          vnoise(
            dir * 11.0 + uSeed
          ) - 0.5
        ) *
        mix(0.03, 0.01, uMoon);

      float r = R * (1.0 + wob);

      float disc =
        1.0 - smoothstep(
          r - R * 0.03,
          r + R * 0.02,
          d
        );

      vec2 lq = dv / R;

      float gran =
        fbm3(
          lq * 7.0 +
          uSeed * 1.3
        ) - 0.5;

      float pool = smoothstep(
        0.6,
        1.0,
        d / r
      );

      float wash = clamp(
        dot(lq, vec2(-0.6, 0.8)) *
        0.5 + 0.5,
        0.0,
        1.0
      );

      float dens =
        0.78 +
        0.16 * pool -
        0.12 * wash +
        0.16 * gran;

      vec3 pig =
        uSunColor *
        (1.0 - 0.14 * pool * pool);

      if (uMoon > 0.5) {

        dens =
          0.86 -
          0.16 * smoothstep(
            0.45,
            0.72,
            fbm3(
              lq * 1.9 +
              3.0 +
              uSeed * 0.2
            )
          ) +
          0.06 * gran;

        pig = uSunColor;
      }

      col = mix(
        col,
        pig,
        clamp(
          disc * dens,
          0.0,
          1.0
        ) * bloom
      );
    }


    /* MIST ACROSS SUN */

    if (
      uClouds > 0.0 &&
      d < uSun.z * 3.2
    ) {

      vec2 mq = dv / uSun.z;

      float streak = fbm3(
        vec2(
          mq.x * 0.55 +
          uTime * uDrift * 0.6 +
          uSeed * 0.7,

          mq.y * 2.6 + uSeed
        )
      );

      float stripY =
        (mq.y + 0.42) / 0.32;

      float strip = exp(
        -stripY * stripY
      );

      float wisp =
        smoothstep(0.42, 0.72, streak) *
        strip *
        (1.0 - smoothstep(
          1.4,
          3.2,
          length(mq)
        )) *
        smoothstep(0.0, 0.5, uClouds);

      col = mix(
        col,
        uPaper,
        wisp * 0.8 * bloom
      );
    }
  }


  /* CLOUDS */

  if (uClouds > 0.0) {

    vec2 cq = vec2(
      uv.x * aspect * 0.8 +
      uTime * uDrift * 0.15 +
      uSeed * 0.53,

      (uv.y + uDrop) * 11.0
    );

    float streak = smoothstep(
      0.5,
      0.8,
      fbm3(cq)
    );

    float inSky =
      smoothstep(
        uHorizonY - 0.02,
        uHorizonY + 0.2,
        uv.y + uDrop
      ) *
      (1.0 - smoothstep(
        0.92,
        1.0,
        uv.y
      ));

    col = mix(
      col,
      uInk,
      uClouds *
      0.26 *
      streak *
      inSky *
      uInkScale *
      smoothstep(0.0, 0.4, uPaintAll)
    );
  }


  /* RESPONSIVE MOUNTAINS */

  for (int i = 0; i < 5; i++) {

    if (i >= uLayers) break;

    vec4 L = uLayer[i];

    float fi = float(i);

    float depth =
      uLayers > 1
        ? fi / float(uLayers - 1)
        : 1.0;

    vec2 p =
      uv +
      uShift * (0.25 + depth) +
      vec2(
        0.0,
        uDrop * (1.0 - depth)
      );

    /* Mobile terrain correction */

    float x =
      p.x * max(1.24, aspect);

    float n = fbm(
      vec2(
        x * L.z +
        uSeed * 1.37 +
        fi * 7.31,

        fi * 3.7 +
        uSeed * 0.71
      )
    );

    float ridged =
      1.0 - abs(
        2.0 * vnoise(
          vec2(
            x * L.z * 2.3 +
            fi * 5.1 +
            uSeed,

            fi + uSeed * 0.3
          )
        ) - 1.0
      );

    float h =
      L.x +
      L.y * (
        (n - 0.5) * 2.0 +
        (ridged - 0.5) * 0.35
      );

    float bleed =
      0.0025 +
      0.004 * vnoise(
        vec2(
          x * 40.0,
          fi * 9.0
        )
      );

    /* Cross-device rendering correction */

    float below =
      1.0 - smoothstep(
        h - bleed,
        h + bleed,
        p.y
      );

    if (below > 0.0) {

      if (i == 0) {
        col = mix(
          col,
          skyBack,
          below
        );
      }

      float fall = clamp(
        (h - p.y) /
        (0.12 + 0.08 * depth),
        0.0,
        1.0
      );

      float tex = fbm3(
        vec2(
          x * 18.0,
          p.y * 22.0
        ) +
        fi * 4.0 +
        uSeed
      );

      float dens =
        L.w *
        uInkScale *
        (1.0 - uMist * 0.95 * fall) *
        (0.82 + 0.36 * tex);

      float fog = smoothstep(
        0.42,
        0.78,
        fbm3(
          vec2(
            x * 1.6 +
            uTime *
            uDrift *
            (0.4 + depth),

            p.y * 5.0 +
            fi * 2.0
          )
        )
      );

      dens *=
        1.0 -
        uMist * fog * fall * 0.9;


      /* MOUNTAIN EDGES */

      float under = h - p.y;

      if (under < 0.03) {

        float crest =
          1.0 - smoothstep(
            0.0,
            0.004 + 0.01 * depth,
            under
          );

        float press = smoothstep(
          0.25,
          0.7,
          vnoise(
            vec2(
              x * 9.0 + fi * 13.0,
              fi * 2.0 + uSeed
            )
          )
        );

        dens +=
          crest *
          crest *
          press *
          0.45 *
          L.w *
          uInkScale;
      }


      /* INK PAINT REVEAL */

      float edge =
        mix(-0.2, 1.2, uPaint[i]) +
        (
          fbm3(
            vec2(
              p.y * 14.0,
              fi * 3.0 + uSeed
            )
          ) - 0.5
        ) * 0.18;

      float painted =
        1.0 - smoothstep(
          edge - 0.035,
          edge + 0.035,
          uv.x
        );

      col = mix(
        col,
        uInk,
        clamp(
          below * dens * painted,
          0.0,
          1.0
        )
      );
    }


    /* BIRDS BETWEEN MOUNTAINS */

    if (
      i == uBirdLayer &&
      uBirdCount > 0
    ) {
      col = mix(
        col,
        uInk,
        birdInk(uv, aspect) *
        0.8 *
        uInkScale
      );
    }
  }


  /* PAPER GRAIN */

  col += (
    hash2(
      grainUV * uResolution * 0.5
    ) - 0.5
  ) * uGrain * 0.1;


  /* FADE INTO SELECTED WORK */

  vec3 ridgeSurface = mix(
    vec3(86.0 / 255.0),
    vec3(65.0 / 255.0),
    uMoon
  );

  col = mix(
    col,
    ridgeSurface,
    smoothstep(
      0.0,
      0.30,
      -originalY
    )
  );

  fragColor = vec4(
    clamp(col, 0.0, 1.0),
    1.0
  );
}
`;


/* HTML ELEMENTS */

const hero = document.querySelector("#hero");

const homepage =
  document.querySelector("#homepage");

const canvas =
  document.querySelector("#landscape");

const reduced = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);


/* LANDSCAPE SETTINGS */

const config = {
  seed: 10,
  layers: 4,
  horizon: 0.62,
  mist: 0.6,
  drift: 0.05,
  parallax: 0.055,
  paintIn: 2600,
  glow: 0.45,
  clouds: 0.35,
  birds: 4,
  birdsEvery: 38,
  grain: 0.3,
  scrollDepth: 0.35,
  sunPosition: [0.78, 0.74],
  sunSize: 0.07
};


/* ANIMATION STATE */

let night = false;
let raf = 0;
let visible = true;
let coverVisible = true;
let clock = 0;
let last = 0;

let paintStart = performance.now();

let ptr = [0, 0];
let target = [0, 0];

let flight = null;
let nextFlight = paintStart + 8000;

let gl = null;
let program = null;
let loc = {};

let lastTitleSample = -Infinity;
let lastLandscapeFrame = 0;


/* HELPERS */

const clamp01 = x =>
  Math.max(0, Math.min(1, x));

const mix = (a, b, t) =>
  a + (b - a) * t;


function layerAt(i, n, horizon) {

  const depth =
    n <= 1 ? 1 : i / (n - 1);

  const h = Math.min(
    0.82,
    Math.max(0.3, horizon)
  );

  return {
    base:
      n <= 1
        ? h
        : h - (h - 0.2) * depth,

    amp: 0.07 + 0.06 * depth,

    freq: 1.3 + 1.9 * depth,

    ink: 0.22 + 0.5 * depth,

    depth
  };
}


function paintAt(p, i, n) {

  if (n <= 1) return clamp01(p);

  const s = Math.min(
    0.18,
    0.6 / (n - 1)
  );

  return clamp01(
    (p - i * s) /
    (1 - s * (n - 1))
  );
}


function brush(x) {

  if (x <= 0) return 0;
  if (x >= 1) return 1;

  let lo = 0;
  let hi = 1;
  let t = x;

  for (let i = 0; i < 24; i++) {

    t = (lo + hi) / 2;

    const b =
      3 * (1 - t) ** 2 * t * 0.7 +
      3 * (1 - t) * t * t * 0.2 +
      t * t * t;

    if (b < x) {
      lo = t;
    } else {
      hi = t;
    }
  }

  return (
    3 * (1 - t) * t * t +
    t * t * t
  );
}


/* TERRAIN CALCULATIONS */

function hashU(x, y) {

  let n = (
    Math.imul(x, 1664525) ^
    (Math.imul(y, 22695477) + 12345)
  ) >>> 0;

  n = (n ^ (n >>> 15)) >>> 0;
  n = Math.imul(n, 2246822519) >>> 0;

  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 3266489917) >>> 0;

  n = (n ^ (n >>> 16)) >>> 0;

  return n;
}


function hash2(x, y) {

  return hashU(
    Math.floor(x) + 32768,
    Math.floor(y) + 32768
  ) / 4294967295;
}


function vnoise(x, y) {

  const ix = Math.floor(x);
  const iy = Math.floor(y);

  const fx = x - ix;
  const fy = y - iy;

  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  return mix(
    mix(
      hash2(ix, iy),
      hash2(ix + 1, iy),
      ux
    ),
    mix(
      hash2(ix, iy + 1),
      hash2(ix + 1, iy + 1),
      ux
    ),
    uy
  );
}


function fbm(x, y) {

  let v = 0;
  let a = 0.5;

  for (let i = 0; i < 5; i++) {

    v += a * vnoise(x, y);

    const nx =
      (0.8 * x - 0.6 * y) *
      2.03 + 11.7;

    const ny =
      (0.6 * x + 0.8 * y) *
      2.03 + 11.7;

    x = nx;
    y = ny;

    a *= 0.5;
  }

  return v;
}


function ridgeLineAt(i, uvx, o) {

  const L = layerAt(
    i,
    o.n,
    o.horizon
  );

  const k = 0.25 + L.depth;

  const x =
    (uvx + o.shift[0] * k) *
    o.aspect;

  const n = fbm(
    x * L.freq +
    o.seed * 1.37 +
    i * 7.31,

    i * 3.7 +
    o.seed * 0.71
  );

  const ridged =
    1 - Math.abs(
      2 * vnoise(
        x * L.freq * 2.3 +
        i * 5.1 +
        o.seed,

        i + o.seed * 0.3
      ) - 1
    );

  return (
    L.base +
    L.amp * (
      (n - 0.5) * 2 +
      (ridged - 0.5) * 0.35
    ) -
    o.shift[1] * k -
    o.drop * (1 - L.depth)
  );
}


/* BIRD ANIMATION */

function birdsAt(f, t, o) {

  const u = clamp01(t / f.duration);

  const lead =
    f.dir > 0
      ? -0.12 + 1.3 * u
      : 1.12 - 1.3 * u;

  const alpha = clamp01(
    Math.min(
      u / 0.08,
      (1 - u) / 0.08,
      1
    )
  );

  const L = layerAt(
    f.layer,
    o.n,
    o.horizon
  );

  const cruise = L.base + L.amp;

  const birds = [];

  for (let k = 0; k < f.count; k++) {

    const rank = Math.ceil(k / 2);

    const side =
      k === 0 ? 0 : k % 2 ? 1 : -1;

    const r = hash2(
      k * 3.1 + f.seed * 7.7,
      f.seed * 1.3 + k
    );

    const x =
      lead -
      f.dir *
      rank *
      (0.028 + 0.008 * r);

    const ridge = ridgeLineAt(
      f.layer,
      x,
      o
    );

    const bob =
      0.005 * Math.sin(t * 1.6 + k * 1.9);

    const y =
      Math.max(
        ridge + 0.07,
        0.5 * (cruise + ridge) + 0.08
      ) +
      side * rank * 0.018 +
      bob;

    const glide =
      0.5 +
      0.5 * Math.sin(t * 0.8 + k * 2.3);

    const flap =
      (0.15 + 0.4 * glide) *
      Math.sin(
        t * (8 + 2 * r) +
        k * 1.3
      );

    birds.push([
      x,
      y,
      0.011 + 0.004 * r,
      flap
    ]);
  }

  return { alpha, birds };
}


/* INITIALISE WEBGL */

function init() {

  try {

    gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power"
    });

    if (!gl) {
      throw new Error("WebGL2 unavailable");
    }

    const compile = (type, source) => {

      const shader = gl.createShader(type);

      gl.shaderSource(shader, source);
      gl.compileShader(shader);

      if (
        !gl.getShaderParameter(
          shader,
          gl.COMPILE_STATUS
        )
      ) {
        throw new Error(
          gl.getShaderInfoLog(shader)
        );
      }

      return shader;
    };

    program = gl.createProgram();

    gl.attachShader(
      program,
      compile(gl.VERTEX_SHADER, VERT)
    );

    gl.attachShader(
      program,
      compile(gl.FRAGMENT_SHADER, FRAG)
    );

    gl.linkProgram(program);

    if (
      !gl.getProgramParameter(
        program,
        gl.LINK_STATUS
      )
    ) {
      throw new Error(
        gl.getProgramInfoLog(program)
      );
    }

    gl.useProgram(program);

    gl.bindVertexArray(
      gl.createVertexArray()
    );

    gl.bindBuffer(
      gl.ARRAY_BUFFER,
      gl.createBuffer()
    );

    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([
        -1, -1,
         1, -1,
        -1,  1,
         1,  1
      ]),
      gl.STATIC_DRAW
    );

    const pos = gl.getAttribLocation(
      program,
      "aPos"
    );

    gl.enableVertexAttribArray(pos);

    gl.vertexAttribPointer(
      pos,
      2,
      gl.FLOAT,
      false,
      0,
      0
    );

    const uniforms = [
      "uResolution",
      "uPageScale",
      "uTime",
      "uSeed",
      "uMist",
      "uDrift",
      "uGrain",
      "uLayers",
      "uLayer",
      "uPaint",
      "uPaintAll",
      "uShift",
      "uPaper",
      "uInk",
      "uSunColor",
      "uSun",
      "uInkScale",
      "uClouds",
      "uGlow",
      "uHorizonY",
      "uBirdCount",
      "uBird",
      "uBirdAlpha",
      "uBirdDir",
      "uBirdLayer",
      "uMoon",
      "uSunGrow",
      "uDrop"
    ];

    for (const name of uniforms) {

      loc[name] = gl.getUniformLocation(
        program,
        name
      );
    }

    canvas.hidden = false;

    const error =
      document.querySelector("#error");

    if (error) {
      error.style.display = "none";
    }

    return true;

  } catch (error) {

    console.warn(
      "Using static landscape fallback.",
      error
    );

    canvas.hidden = true;

    const message =
      document.querySelector("#error");

    if (message) {
      message.style.display = "none";
    }

    gl = null;

    return false;
  }
}


/* ARTWORK BLENDING THROUGH TITLE */

const titleSample =
  document.createElement("canvas");

titleSample.width = 240;
titleSample.height = 54;

const titleSampleCtx =
  titleSample.getContext("2d", {
    alpha: false
  });


function paintTitleTexture(now, still) {

  if (
    !titleSampleCtx ||
    !coverVisible ||
    now - lastTitleSample < (still ? 60 : 700)
  ) {
    return;
  }

  const heading = hero.querySelector("h1");

  if (!heading) return;

  const r = heading.getBoundingClientRect();

  const cr = canvas.getBoundingClientRect();

  if (
    !r.width ||
    !r.height ||
    !cr.width ||
    !cr.height ||
    r.bottom < 0 ||
    r.top > innerHeight
  ) {
    return;
  }

  try {

    const sx =
      (r.left - cr.left) *
      canvas.width / cr.width;

    const sy =
      (r.top - cr.top) *
      canvas.height / cr.height;

    const sw =
      r.width * canvas.width / cr.width;

    const sh =
      r.height * canvas.height / cr.height;

    titleSampleCtx.drawImage(
      canvas,
      sx,
      sy,
      sw,
      sh,
      0,
      0,
      titleSample.width,
      titleSample.height
    );

    const texture = titleSample.toDataURL(
      "image/webp",
      0.62
    );

    heading.style.setProperty(
      "--title-painted-art",
      'url("' + texture + '")'
    );

    lastTitleSample = now;

  } catch (error) {
    // Keep the CSS artwork fallback.
  }
}


/* ANIMATION LOOP */

function kick() {

  if (
    gl &&
    !raf &&
    visible &&
    !document.hidden &&
    !gl.isContextLost()
  ) {
    raf = requestAnimationFrame(draw);
  }
}


/* REUSABLE GPU DATA */

const layerData = new Float32Array(20);
const paintData = new Float32Array(5);
const birdData = new Float32Array(32);


function draw(now) {

  raf = 0;

  if (
    !gl ||
    !visible ||
    document.hidden ||
    gl.isContextLost()
  ) {
    return;
  }


  /* MOBILE PERFORMANCE */

  const mobile = innerWidth <= 640;

  const frameInterval = mobile ? 40 : 32;

  if (
    !reduced.matches &&
    coverVisible &&
    now - lastLandscapeFrame < frameInterval
  ) {
    kick();
    return;
  }

  lastLandscapeFrame = now;

  const still = reduced.matches;

  const dt = last
    ? Math.min(0.05, (now - last) / 1000)
    : 0;

  last = now;

  const p = still
    ? 1
    : clamp01(
        (now - paintStart) /
        config.paintIn
      );


  /* PARALLAX */

  if (!still) {

    clock += dt;

    for (let i = 0; i < 2; i++) {

      ptr[i] =
        target[i] +
        (ptr[i] - target[i]) *
        Math.exp(-6 * dt);
    }

  } else {

    ptr = [0, 0];
  }


  /* RESPONSIVE CANVAS */

  const width = hero.clientWidth;
  const height = hero.clientHeight;

  if (!width || !height) return;

  const portrait =
    width / height <= 0.85;

  const horizon = portrait
    ? height < 680
      ? 0.38
      : 0.44
    : config.horizon;

  const terrainAspect = Math.max(
    1.24,
    width / height
  );

  const ratio = Math.min(
    window.devicePixelRatio || 1,
    1.5,
    Math.sqrt(
      2300000 /
      (width * (height + 90))
    )
  );

  const W = Math.max(
    1,
    Math.round(width * ratio)
  );

  const heroH = Math.max(
    1,
    Math.round(height * ratio)
  );

  const H = Math.max(
    heroH,
    Math.round((height + 90) * ratio)
  );

  canvas.style.height =
    (height + 90) + "px";

  homepage.style.setProperty(
    "--cover-height",
    height + "px"
  );

  if (
    canvas.width !== W ||
    canvas.height !== H
  ) {
    canvas.width = W;
    canvas.height = H;
  }

  gl.viewport(0, 0, W, H);


  /* SCROLL DEPTH */

  const drop = still
    ? 0
    : clamp01(
        -hero.getBoundingClientRect().top /
        Math.max(1, height)
      ) * config.scrollDepth;

  const n = config.layers;

  const terrain = {
    n,
    horizon,
    seed: config.seed,
    aspect: terrainAspect,
    shift: ptr,
    drop
  };


  /* OCCASIONAL BIRD FLIGHTS */

  if (
    !flight &&
    !still &&
    p >= 1 &&
    now >= nextFlight
  ) {

    flight = {
      start: now,
      duration: 10,
      dir: Math.random() < 0.5 ? 1 : -1,
      count: config.birds,
      layer: 1,
      seed: Math.floor(Math.random() * 1000)
    };
  }

  let flock = {
    alpha: 0,
    birds: []
  };

  if (flight) {

    const t =
      (now - flight.start) / 1000;

    if (
      t >= flight.duration ||
      still
    ) {

      flight = null;

      nextFlight =
        now + config.birdsEvery * 1000;

    } else {

      flock = birdsAt(
        flight,
        t,
        terrain
      );
    }
  }


  /* LIGHT AND DARK MODE */

  const paper = night
    ? [18 / 255, 18 / 255, 18 / 255]
    : [1, 1, 1];

  const ink = night
    ? [244 / 255, 244 / 255, 244 / 255]
    : [0.1, 0.1, 0.1];

  const scale = night
    ? 0.62 + paper[0] / 0.35 * 0.38
    : 1;


  /* MOUNTAIN LAYERS */

  birdData.fill(0);

  for (let j = 0; j < n; j++) {

    const layer = layerAt(
      j,
      n,
      horizon
    );

    layerData.set([
      layer.base,
      layer.amp,
      layer.freq,
      layer.ink
    ], j * 4);

    paintData[j] = brush(
      paintAt(p, j, n)
    );
  }

  flock.birds.forEach((bird, index) => {
    birdData.set(bird, index * 4);
  });


  /* SEND DATA TO GPU */

  const L = key => loc[key];

  const f = (key, value) => {
    gl.uniform1f(L(key), value);
  };

  const i = (key, value) => {
    gl.uniform1i(L(key), value);
  };

  gl.uniform2f(
    L("uResolution"),
    W,
    heroH
  );

  f("uPageScale", H / heroH);
  f("uTime", clock);
  f("uSeed", config.seed);
  f("uMist", config.mist);

  f(
    "uDrift",
    still ? 0 : config.drift
  );

  f("uGrain", config.grain);

  i("uLayers", n);

  gl.uniform4fv(
    L("uLayer"),
    layerData
  );

  gl.uniform1fv(
    L("uPaint"),
    paintData
  );

  f("uPaintAll", p);

  gl.uniform2f(
    L("uShift"),
    ...ptr
  );

  gl.uniform3f(
    L("uPaper"),
    ...paper
  );

  gl.uniform3f(
    L("uInk"),
    ...ink
  );

  gl.uniform3f(
    L("uSunColor"),
    ...(
      night
        ? ink
        : [
            226 / 255,
            118 / 255,
            47 / 255
          ]
    )
  );


  /* RESPONSIVE SUN AND MOON */

  const sunPosition = portrait
    ? [
        0.77,
        height < 680 ? 0.81 : 0.79
      ]
    : config.sunPosition;

  const sunSize = portrait
    ? Math.min(
        0.055,
        0.105 * width / height
      )
    : config.sunSize;

  gl.uniform4f(
    L("uSun"),
    sunPosition[0],
    sunPosition[1],
    sunSize,
    1
  );


  /* ENVIRONMENT SETTINGS */

  f("uInkScale", scale);
  f("uClouds", config.clouds);
  f("uGlow", config.glow);
  f("uHorizonY", horizon);

  i(
    "uBirdCount",
    flock.birds.length
  );

  gl.uniform4fv(
    L("uBird"),
    birdData
  );

  f("uBirdAlpha", flock.alpha);

  f(
    "uBirdDir",
    flight?.dir ?? 1
  );

  i(
    "uBirdLayer",
    flight?.layer ?? -1
  );

  f("uMoon", night ? 1 : 0);

  f(
    "uSunGrow",
    1 - (
      1 - clamp01(
        (p - 0.55) / 0.4
      )
    ) ** 3
  );

  f("uDrop", drop);


  /* RENDER */

  gl.drawArrays(
    gl.TRIANGLE_STRIP,
    0,
    4
  );

  paintTitleTexture(now, still);

  if (!still && coverVisible) {
    kick();
  }
}


/* COVER TEXT COLOURS */

function syncCoverForeground() {

  const foreground = night
    ? "#f6f6f6"
    : "#161616";

  const muted = night
    ? "#e2e2e2"
    : "#333333";

  hero.dataset.coverTheme = night
    ? "dark"
    : "light";

  const elements = hero.querySelectorAll(
    "h1," +
    ".byline," +
    ".byline span," +
    ".brand," +
    "#theme," +
    ".scroll," +
    ".scroll span," +
    ".role," +
    ".hero-about," +
    ".hero-all-work," +
    ".positioning"
  );

  for (const node of elements) {

    const color =
      node.classList.contains("role")
        ? muted
        : foreground;

    node.style.setProperty(
      "color",
      color,
      "important"
    );

    node.style.setProperty(
      "-webkit-text-fill-color",
      color,
      "important"
    );
  }

  hero.style.setProperty(
    "color-scheme",
    "only light",
    "important"
  );
}


/* THEME SWITCH */

function syncThemeButtons() {

  const mode = night
    ? "dark"
    : "light";

  document.documentElement.dataset.theme =
    mode;

  document.body.dataset.portfolioTheme =
    mode;

  syncCoverForeground();

  lastTitleSample = -Infinity;

  document.dispatchEvent(
    new CustomEvent(
      "portfolio:themechange",
      {
        detail: {
          theme: mode
        }
      }
    )
  );

  const toggles =
    document.querySelectorAll(
      "[data-theme-toggle]"
    );

  for (const toggle of toggles) {

    const label = night
      ? "Switch to light mode"
      : "Switch to dark mode";

    toggle.setAttribute(
      "aria-label",
      label
    );

    toggle.title = label;

    const text = toggle.querySelector(
      "span"
    );

    const icon = toggle.querySelector(
      "svg"
    );

    if (text) {
      text.textContent = night
        ? "Light mode"
        : "Dark mode";
    }

    if (icon) {

      icon.innerHTML = night
        ? `
          <circle
            cx="12"
            cy="12"
            r="4"
          />
          <path
            d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"
          />
        `
        : `
          <path
            d="M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z"
          />
        `;
    }
  }
}


document.querySelectorAll(
  "[data-theme-toggle]"
).forEach(toggle => {

  toggle.addEventListener(
    "click",
    () => {

      night = !night;

      syncThemeButtons();

      lastLandscapeFrame = 0;

      kick();
    }
  );
});

syncThemeButtons();


/* MOUSE PARALLAX */

hero.addEventListener(
  "pointermove",
  event => {

    if (
      reduced.matches ||
      event.pointerType === "touch"
    ) {
      return;
    }

    const rect =
      hero.getBoundingClientRect();

    target = [
      (
        (event.clientX - rect.left) /
        rect.width - 0.5
      ) * config.parallax,

      -(
        (event.clientY - rect.top) /
        rect.height - 0.5
      ) * config.parallax
    ];

    kick();
  }
);


hero.addEventListener(
  "pointerleave",
  () => {

    target = [0, 0];

    kick();
  }
);


/* SCROLL AND RESIZE */

window.addEventListener(
  "scroll",
  () => {

    if (coverVisible) {
      kick();
    }
  },
  { passive: true }
);


window.addEventListener(
  "resize",
  () => {

    lastLandscapeFrame = 0;
    lastTitleSample = -Infinity;

    kick();
  },
  { passive: true }
);


if ("ResizeObserver" in window) {

  new ResizeObserver(() => {

    lastLandscapeFrame = 0;

    kick();

  }).observe(hero);
}


/* PAUSE WHEN OFF SCREEN */

if ("IntersectionObserver" in window) {

  new IntersectionObserver(
    ([entry]) => {

      coverVisible =
        entry.isIntersecting;

      if (coverVisible) {

        lastLandscapeFrame = 0;
        last = 0;

        kick();
      }
    }
  ).observe(hero);


  new IntersectionObserver(
    ([entry]) => {

      visible =
        entry.isIntersecting;

      last = 0;

      if (visible) {

        kick();

      } else if (raf) {

        cancelAnimationFrame(raf);

        raf = 0;
      }
    }
  ).observe(homepage);
}


/* TAB VISIBILITY */

document.addEventListener(
  "visibilitychange",
  () => {

    last = 0;

    if (document.hidden && raf) {

      cancelAnimationFrame(raf);

      raf = 0;

    } else {

      kick();
    }
  }
);


/* ACCESSIBILITY */

const handleMotionChange = () => {

  lastLandscapeFrame = 0;

  ptr = [0, 0];
  target = [0, 0];

  if (reduced.matches) {
    flight = null;
  }

  kick();
};

if (reduced.addEventListener) {

  reduced.addEventListener(
    "change",
    handleMotionChange
  );

} else {

  reduced.addListener(
    handleMotionChange
  );
}


/* WEBGL RECOVERY */

canvas.addEventListener(
  "webglcontextlost",
  event => {

    event.preventDefault();

    canvas.hidden = true;

    if (raf) {
      cancelAnimationFrame(raf);
    }

    raf = 0;
  }
);


canvas.addEventListener(
  "webglcontextrestored",
  () => {

    lastLandscapeFrame = 0;
    lastTitleSample = -Infinity;

    if (init()) {
      kick();
    }
  }
);


/* START LANDSCAPE */

if (init()) {
  kick();
}
