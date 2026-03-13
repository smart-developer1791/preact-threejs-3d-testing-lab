import { useEffect, useRef, useImperativeHandle } from "preact/hooks";
import { forwardRef } from "preact/compat";
import * as THREE from "three";

export const ThreeBackground = forwardRef((props, ref) => {
  const containerRef = useRef(null);
  const stateRef = useRef({
    targetMood: 0,
    currentMood: 0,
    celebrating: false,
  });

  useImperativeHandle(ref, () => ({
    setMood: (progress) => {
      stateRef.current.targetMood = progress;
    },
    celebrate: () => {
      stateRef.current.celebrating = true;
      setTimeout(() => {
        stateRef.current.celebrating = false;
      }, 4000);
    },
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // ── Setup ────────────────────────────────
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000,
    );
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x050510, 1);
    container.appendChild(renderer.domElement);

    // ── Particles ────────────────────────────
    const COUNT = 2000;
    const TUNNEL_R = 4;
    const TUNNEL_D = 30;

    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const siz = new Float32Array(COUNT);
    const spd = new Float32Array(COUNT);
    const ang = new Float32Array(COUNT);
    const rad = new Float32Array(COUNT);

    const c1 = new THREE.Color(0x6c63ff);
    const c2 = new THREE.Color(0x8b85ff);
    const c3 = new THREE.Color(0xa78bfa);
    const cc1 = new THREE.Color(0x00e676);
    const cc2 = new THREE.Color(0xffd740);
    const cc3 = new THREE.Color(0xff6e40);

    for (let i = 0; i < COUNT; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = TUNNEL_R * (0.3 + Math.random() * 0.7);
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = Math.sin(a) * r;
      pos[i * 3 + 2] = (Math.random() - 0.5) * TUNNEL_D;

      const t = Math.random();
      const color =
        t < 0.33
          ? c1.clone().lerp(c2, t * 3)
          : t < 0.66
            ? c2.clone().lerp(c3, (t - 0.33) * 3)
            : c3.clone().lerp(c1, (t - 0.66) * 3);
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;

      siz[i] = 0.02 + Math.random() * 0.06;
      spd[i] = 0.5 + Math.random() * 2.0;
      ang[i] = a;
      rad[i] = r;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(siz, 1));

    const mat = new THREE.ShaderMaterial({
      vertexShader: `
        attribute float size;
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          vColor = color;
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vAlpha = smoothstep(15.0, 2.0, length(mv.xyz)) * 0.85;
          gl_PointSize = size * (200.0 / -mv.z);
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float d = length(gl_PointCoord - vec2(0.5));
          if (d > 0.5) discard;
          float glow = exp(-d * 4.0) * 0.5;
          float core = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(vColor, (core + glow) * vAlpha);
        }
      `,
      transparent: true,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    scene.add(points);

    // ── Rings ────────────────────────────────
    const rings = [];
    for (let i = 0; i < 4; i++) {
      const rGeo = new THREE.TorusGeometry(1.5 + i * 0.8, 0.008, 6, 48);
      const rMat = new THREE.MeshBasicMaterial({
        color: 0x6c63ff,
        transparent: true,
        opacity: 0.05 - i * 0.008,
        wireframe: true,
      });
      const ring = new THREE.Mesh(rGeo, rMat);
      ring.position.z = -3 - i * 3;
      ring.userData = { bz: ring.position.z, sp: 0.1 + i * 0.05 };
      scene.add(ring);
      rings.push(ring);
    }

    // ── Mouse ────────────────────────────────
    let mx = 0,
      my = 0;
    const onMove = (e) => {
      const cx = e.touches ? e.touches[0].clientX : e.clientX;
      const cy = e.touches ? e.touches[0].clientY : e.clientY;
      mx = (cx / window.innerWidth) * 2 - 1;
      my = -(cy / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });

    // ── Loop ─────────────────────────────────
    const clock = new THREE.Clock();
    let raf;

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.getElapsedTime();
      const s = stateRef.current;

      s.currentMood += (s.targetMood - s.currentMood) * dt * 2;

      const pArr = geo.attributes.position.array;
      const cArr = geo.attributes.color.array;
      const sm = s.celebrating ? 3.0 : 0.8 + s.currentMood * 0.5;
      const rm = s.celebrating ? 0.4 : 0.08 + s.currentMood * 0.12;

      for (let i = 0; i < COUNT; i++) {
        const ix = i * 3;
        ang[i] += rm * dt * spd[i];
        const rMod = s.celebrating
          ? rad[i] * (1 + Math.sin(t * 3 + i) * 0.3)
          : rad[i] * (1 + Math.sin(t + i * 0.01) * 0.05);

        pArr[ix] = Math.cos(ang[i]) * rMod;
        pArr[ix + 1] = Math.sin(ang[i]) * rMod;
        pArr[ix + 2] += dt * spd[i] * sm;
        if (pArr[ix + 2] > TUNNEL_D / 2) pArr[ix + 2] = -TUNNEL_D / 2;

        if (s.celebrating) {
          const ct = (Math.sin(t * 2 + i * 0.5) + 1) / 2;
          const clr =
            ct < 0.33
              ? cc1.clone().lerp(cc2, ct * 3)
              : ct < 0.66
                ? cc2.clone().lerp(cc3, (ct - 0.33) * 3)
                : cc3.clone().lerp(cc1, (ct - 0.66) * 3);
          cArr[ix] = clr.r;
          cArr[ix + 1] = clr.g;
          cArr[ix + 2] = clr.b;
        } else {
          const bl = c1.clone().lerp(c3, s.currentMood);
          const w = (Math.sin(t * 0.5 + i * 0.002) + 1) / 2;
          bl.lerp(c2, w * 0.3);
          cArr[ix] += (bl.r - cArr[ix]) * dt * 2;
          cArr[ix + 1] += (bl.g - cArr[ix + 1]) * dt * 2;
          cArr[ix + 2] += (bl.b - cArr[ix + 2]) * dt * 2;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.attributes.color.needsUpdate = true;

      camera.position.x += (mx * 0.4 - camera.position.x) * dt * 2;
      camera.position.y += (my * 0.25 - camera.position.y) * dt * 2;
      camera.lookAt(0, 0, -5);

      rings.forEach((r, i) => {
        r.rotation.x = t * r.userData.sp * 0.3;
        r.rotation.y = t * r.userData.sp * 0.2;
        r.position.z = r.userData.bz + Math.sin(t * 0.3 + i) * 0.5;
        r.material.opacity = s.celebrating ? 0.12 - i * 0.02 : 0.05 - i * 0.008;
      });

      points.rotation.z = t * 0.015;
      renderer.render(scene, camera);
    };
    tick();

    // ── Resize ───────────────────────────────
    const onResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("resize", onResize);
      geo.dispose();
      mat.dispose();
      rings.forEach((r) => {
        r.geometry.dispose();
        r.material.dispose();
      });
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      class="fixed inset-0 z-0"
      style="pointer-events:none"
      aria-hidden="true"
    />
  );
});
