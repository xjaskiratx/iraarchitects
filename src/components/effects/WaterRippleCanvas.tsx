import { useEffect, useRef } from 'react'

interface WaterRippleCanvasProps {
  video: HTMLVideoElement | null
  origin: { x: number; y: number }
  onWhiteReached: () => void
}

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    // Flip Y for HTML video texture coordinates
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`

const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D u_video;
  uniform vec2 u_resolution;
  uniform vec2 u_origin;
  uniform float u_time;
  uniform vec2 u_videoSize;

  varying vec2 v_uv;

  // Compute object-fit: cover UV mapping so the shader matches <video class="object-cover">
  vec2 getCoverUv(vec2 uv, vec2 screenRes, vec2 mediaRes) {
    float screenAspect = screenRes.x / max(screenRes.y, 1.0);
    float mediaAspect = mediaRes.x / max(mediaRes.y, 1.0);
    vec2 scale = vec2(1.0);
    if (screenAspect > mediaAspect) {
      scale.y = mediaAspect / screenAspect;
    } else {
      scale.x = screenAspect / mediaAspect;
    }
    return (uv - 0.5) * scale + 0.5;
  }

  void main() {
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 uv = v_uv;

    // Aspect-corrected vector from click origin
    vec2 originUv = vec2(u_origin.x / max(u_resolution.x, 1.0), u_origin.y / max(u_resolution.y, 1.0));
    vec2 delta = uv - originUv;
    delta.x *= aspect;
    float dist = length(delta);
    vec2 dir = dist > 0.0001 ? delta / dist : vec2(0.0);

    // Staggered concentric wave train accelerating outward
    float t = u_time;
    float totalHeight = 0.0;
    float totalSlope = 0.0;

    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float lag = fi * 0.14;
      float localT = max(0.0, t - lag);
      if (localT > 0.0) {
        float ringRadius = 0.015 + 0.88 * pow(localT, 1.75);
        float d = dist - ringRadius;
        float width = 0.032 + fi * 0.006;

        // Smooth Gaussian envelope * sinusoidal peak & valley
        float env = exp(-(d * d) / (width * width));
        float wave = sin(d / (width * 0.42));
        float cosWave = cos(d / (width * 0.42));

        // Derivative gives physical slope for refraction & lighting
        float dWave = (cosWave / (width * 0.42) - (2.0 * d / (width * width)) * wave) * env;
        float amp = (1.0 - fi * 0.13) * smoothstep(0.0, 0.12, localT);

        totalHeight += wave * env * amp;
        totalSlope += dWave * amp;
      }
    }

    // Physical UV refraction along radial wave normal
    float refractStrength = 0.0028;
    vec2 displacedUv = uv - dir * (totalSlope * refractStrength) / vec2(aspect, 1.0);
    vec2 coverUv = clamp(getCoverUv(displacedUv, u_resolution, u_videoSize), 0.001, 0.999);

    vec4 color = texture2D(u_video, coverUv);

    // Subtle specular highlight on peaks and soft shadow in valleys
    float crest = max(0.0, totalHeight);
    float valley = max(0.0, -totalHeight);
    color.rgb += vec3(0.18) * crest;
    color.rgb -= vec3(0.10) * valley;

    // Start whitening as the 4th ripple (i = 3, lag = 0.42s) emerges
    float whiteFade = smoothstep(0.42, 1.45, t);
    color.rgb = mix(color.rgb, vec3(1.0), whiteFade);

    gl_FragColor = vec4(color.rgb, 1.0);
  }
`

function compileShader(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export function WaterRippleCanvas({ video, origin, onWhiteReached }: WaterRippleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const onWhiteRef = useRef(onWhiteReached)
  useEffect(() => {
    onWhiteRef.current = onWhiteReached
  }, [onWhiteReached])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !video) {
      const timer = window.setTimeout(() => onWhiteRef.current(), 600)
      return () => window.clearTimeout(timer)
    }

    const gl = canvas.getContext('webgl', { alpha: false, antialias: true })
    if (!gl) {
      const timer = window.setTimeout(() => onWhiteRef.current(), 600)
      return () => window.clearTimeout(timer)
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    if (!vs || !fs) return

    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return

    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    )

    const posLoc = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0)

    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    const uRes = gl.getUniformLocation(program, 'u_resolution')
    const uOrigin = gl.getUniformLocation(program, 'u_origin')
    const uTime = gl.getUniformLocation(program, 'u_time')
    const uVideoSize = gl.getUniformLocation(program, 'u_videoSize')

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const resize = () => {
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const startTime = performance.now()
    let rafId = 0
    let notified = false

    // Ensure video keeps playing smoothly without any pause on click
    if (video.paused && !video.ended) {
      void video.play().catch(() => {})
    }

    const render = (now: number) => {
      const elapsedSec = (now - startTime) / 1000

      if (video.readyState >= 2) {
        gl.bindTexture(gl.TEXTURE_2D, texture)
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video)
      }

      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform2f(uOrigin, origin.x * dpr, origin.y * dpr)
      gl.uniform1f(uTime, elapsedSec)
      gl.uniform2f(uVideoSize, video.videoWidth || 1280, video.videoHeight || 720)

      gl.drawArrays(gl.TRIANGLES, 0, 6)

      if (elapsedSec >= 1.5 && !notified) {
        notified = true
        onWhiteRef.current()
        return
      }

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      gl.deleteTexture(texture)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [video, origin])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  )
}
