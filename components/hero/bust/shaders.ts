/**
 * Vertex: a pinch. Skin near the fingers gathers toward the pinch point, the gathered patch follows
 * the pull, a wider area is dragged along a little, and the head leans after it.
 */
export const bustVertex = /* glsl */ `
  uniform vec2 uGrab;
  uniform vec2 uPull;
  uniform vec2 uSize;
  uniform float uRadius;
  uniform float uPinch;
  varying vec2 vUv;
  varying float vPinched;
  varying float vTrailing;

  void main() {
    vUv = uv;
    vec2 p = position.xy;
    vec2 d = (uv - uGrab) * vec2(uSize.x / uSize.y, 1.0);
    float pullLength = length(uPull);
    vec2 pullDir = pullLength > 0.5 ? uPull / pullLength : vec2(0.0);
    float ahead = dot(d, pullDir);
    // Which side of the pinch this point is on relative to the pull: the skin behind it folds.
    vTrailing = max(0.0, -ahead / (length(d) + 1e-5));
    // Skin ahead of the pull is pushed over a longer distance, so the surface never folds over itself.
    float spread = max(1.0, 0.95 * pullLength / (uRadius * uSize.y));
    d -= pullDir * max(0.0, ahead) * (1.0 - 1.0 / spread);
    // Behind the pull the grip ends sooner, so a pinched cheek stretches instead of taking the nose along.
    d += pullDir * min(0.0, ahead) * 0.5;

    float r2 = dot(d, d);
    float tight = exp(-r2 / (2.0 * uRadius * uRadius));
    float wide = exp(-r2 / (2.0 * (uRadius * 2.2) * (uRadius * 2.2)));
    vPinched = tight;
    p += ((uGrab - 0.5) * uSize - p) * 0.32 * tight * uPinch;
    float onHead = smoothstep(0.46, 0.6, uv.y);
    p += uPull * (tight + 0.1 * wide + 0.07 * onHead * (1.0 - tight));

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 0.0, 1.0);
  }
`;

/**
 * Fragment. Positions are texture coordinates measured on idle.webp (1080x1170).
 *
 * - Wave (uMix): cross-fades to the video, which holds colour in its top half and alpha in its bottom half.
 * - Squint / blink (uSquint): the skin around each eye opening closes over it.
 * - Pinch (uPinch): he smiles, his cheeks blush and the pinched spot reddens; the stretched skin
 *   catches light, a soft crease shadow rings the pinch, and the skin trailing behind it darkens.
 *
 * Colours are premultiplied, so they are scaled rather than offset.
 */
export const bustFragment = /* glsl */ `
  uniform sampler2D uIdle;
  uniform sampler2D uSmiling;
  uniform sampler2D uVideo;
  uniform float uMix;
  uniform float uSquint;
  uniform float uPinch;
  varying vec2 vUv;
  varying float vPinched;
  varying float vTrailing;

  const vec2 EYE_L = vec2(0.4514, 0.7423);
  const vec2 EYE_R = vec2(0.5792, 0.7436);
  const vec2 EYE_SIZE = vec2(0.0306, 0.0107);
  const float LID = 0.022;
  const vec2 CHEEK_L = vec2(0.4222, 0.6667);
  const vec2 CHEEK_R = vec2(0.6028, 0.6667);
  const vec2 CHEEK_SIZE = vec2(0.035, 0.0295);

  float inside(vec2 uv, vec2 centre, vec2 size, float core) {
    return 1.0 - smoothstep(core, 1.0, length((uv - centre) / size));
  }

  vec2 closeEye(vec2 uv, vec2 centre) {
    vec2 d = uv - centre;
    float t = abs(d.y) / LID;
    if (t < 1.0) {
      float across = 1.0 - smoothstep(0.9, 1.6, abs(d.x) / EYE_SIZE.x);
      uv.y = centre.y + sign(d.y) * LID * pow(t, mix(1.0, 0.25, uSquint * across));
    }
    return uv;
  }

  vec4 waving(vec2 uv) {
    vec3 color = texture2D(uVideo, vec2(uv.x, 0.5 + 0.5 * uv.y)).rgb;
    // Stay clear of the seam between the two halves, and drop the codec's near-black noise.
    float alpha = texture2D(uVideo, vec2(uv.x, 0.5 * min(uv.y, 0.997))).g;
    alpha = smoothstep(0.03, 0.97, alpha);
    return vec4(color * alpha, alpha);
  }

  void main() {
    vec2 uv = closeEye(closeEye(vUv, EYE_L), EYE_R);
    vec4 color = mix(texture2D(uIdle, uv), texture2D(uSmiling, uv), uPinch);

    // Nearly closed: what is left of the opening becomes a dark lash line.
    float opening = max(inside(uv, EYE_L, EYE_SIZE * 1.1, 0.75), inside(uv, EYE_R, EYE_SIZE * 1.1, 0.75));
    color.rgb = mix(color.rgb, vec3(0.13, 0.07, 0.06) * color.a, opening * smoothstep(0.4, 0.8, uSquint));

    float blush = max(inside(vUv, CHEEK_L, CHEEK_SIZE, 0.0), inside(vUv, CHEEK_R, CHEEK_SIZE, 0.0));
    float red = (0.55 * blush + 0.45 * vPinched) * uPinch;
    color.rgb *= mix(vec3(1.0), vec3(1.06, 0.8, 0.8), red);

    float crease = smoothstep(0.12, 0.45, vPinched) * (1.0 - smoothstep(0.45, 0.85, vPinched));
    float light = 1.0 + 0.1 * smoothstep(0.6, 1.0, vPinched) - 0.16 * crease - 0.14 * vTrailing * vPinched;
    color.rgb *= mix(1.0, light, uPinch);

    if (uMix > 0.0) color = mix(color, waving(vUv), uMix);

    // The gown runs off the bottom and, at the sleeves, the sides of the clip.
    float sides = smoothstep(0.0, 0.035, vUv.x) * smoothstep(0.0, 0.035, 1.0 - vUv.x);
    gl_FragColor = color * smoothstep(0.0, 0.09, vUv.y) * sides;
  }
`;
