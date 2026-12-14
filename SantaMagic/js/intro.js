/**
 * SantaMagic — Cinematic Opening Experience
 * Full-screen midnight Christmas introduction featuring a sculpted 3D portrait
 * of Santa Claus smiling, blinking, holding a warm lantern, and waving warmly,
 * synchronized with snowfall, golden greeting choreography, voiceover, and
 * seamless transition into the homepage without restarting background music.
 */
(function (global) {
  'use strict';

  const INTRO_SEEN_KEY = 'santamagic_intro_seen_v1';
  const prefersReducedMotion =
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function createPortraitTextures() {
    function makeTex(w, h, drawFn) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      drawFn(ctx, w, h);
      const t = new THREE.CanvasTexture(c);
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      return t;
    }

    const velvetDiff = makeTex(256, 256, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, '#7c0c17');
      g.addColorStop(0.5, '#640811');
      g.addColorStop(1, '#48040b');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2400; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? '#961724' : '#320207';
        ctx.globalAlpha = 0.08 + Math.random() * 0.12;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    });

    const furDiff = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f8f9fc';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        ctx.strokeStyle = Math.random() > 0.45 ? '#dce3ef' : '#ffffff';
        ctx.globalAlpha = 0.25 + Math.random() * 0.35;
        ctx.lineWidth = 1.2;
        const x = Math.random() * w;
        const y = Math.random() * h;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + (Math.random() - 0.5) * 6, y + 7, x + (Math.random() - 0.5) * 8, y + 14);
        ctx.stroke();
      }
    });

    const skinDiff = makeTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#efc0a4';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1200; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? '#f6d2bc' : '#dfa486';
        ctx.globalAlpha = 0.09;
        ctx.beginPath();
        ctx.arc(Math.random() * w, Math.random() * h, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    return { velvetDiff, furDiff, skinDiff };
  }

  function initIntroExperience() {
    const overlay = document.getElementById('cinematic-intro');
    const snowCanvas = document.getElementById('intro-snow-canvas');
    const santaCanvas = document.getElementById('intro-santa-canvas');
    const enterBtn = document.getElementById('enter-world-btn');
    const skipBtn = document.getElementById('skip-intro-btn');
    const hearBtn = document.getElementById('hear-santa-btn');
    const replayBtn = document.getElementById('replay-intro-btn');

    if (!overlay) return;

    let isActive = false;
    let rafSnow = null;
    let rafSanta = null;
    let santaRenderer = null;

    function hasSeenIntro() {
      try {
        return sessionStorage.getItem(INTRO_SEEN_KEY) === '1';
      } catch (_) {
        return false;
      }
    }

    function markIntroSeen() {
      try {
        sessionStorage.setItem(INTRO_SEEN_KEY, '1');
      } catch (_) {}
    }

    /* ---------------- Intro Snowfall Canvas ---------------- */
    function startIntroSnow() {
      if (!snowCanvas) return;
      const ctx = snowCanvas.getContext('2d');
      if (!ctx) return;

      let w = 0;
      let h = 0;
      const flakes = [];
      const sparkles = [];

      function resize() {
        w = overlay.clientWidth || global.innerWidth;
        h = overlay.clientHeight || global.innerHeight;
        snowCanvas.width = w;
        snowCanvas.height = h;
        flakes.length = 0;
        const count = prefersReducedMotion ? 22 : 95;
        for (let i = 0; i < count; i++) {
          const depth = Math.random();
          flakes.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 1 + depth * 2.8,
            vy: 0.4 + depth * 1.15,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.28 + depth * 0.6
          });
        }
        sparkles.length = 0;
        for (let i = 0; i < (prefersReducedMotion ? 8 : 28); i++) {
          sparkles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 1.5 + Math.random() * 2.5,
            vy: -(0.18 + Math.random() * 0.35),
            phase: Math.random() * Math.PI * 2
          });
        }
      }

      let t = 0;
      function tick() {
        if (!isActive) return;
        t += 0.016;
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < flakes.length; i++) {
          const f = flakes[i];
          if (!prefersReducedMotion) {
            f.y += f.vy;
            f.x += Math.sin(t + f.phase) * 0.45;
            if (f.y > h + 8) { f.y = -8; f.x = Math.random() * w; }
          }
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(246, 250, 255, ${f.alpha.toFixed(2)})`;
          ctx.fill();
        }

        for (let i = 0; i < sparkles.length; i++) {
          const s = sparkles[i];
          if (!prefersReducedMotion) {
            s.y += s.vy;
            if (s.y < -10) { s.y = h + 10; s.x = Math.random() * w; }
          }
          const a = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 + s.phase));
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 3.5);
          g.addColorStop(0, `rgba(255, 232, 162, ${a.toFixed(2)})`);
          g.addColorStop(1, 'rgba(255, 210, 120, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 3.5, 0, Math.PI * 2);
          ctx.fill();
        }

        if (!prefersReducedMotion) {
          rafSnow = global.requestAnimationFrame(tick);
        }
      }

      resize();
      global.addEventListener('resize', resize, { passive: true });
      tick();
    }

    /* ---------------- Movie-Quality 3D Portrait Santa Claus ---------------- */
    function startIntroSanta3D() {
      if (!santaCanvas || typeof THREE === 'undefined') return;

      if (!santaRenderer) {
        try {
          santaRenderer = new THREE.WebGLRenderer({
            canvas: santaCanvas,
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance'
          });
        } catch (_) {
          return;
        }
      }

      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      santaRenderer.setPixelRatio(dpr);
      santaRenderer.outputEncoding = THREE.sRGBEncoding;
      santaRenderer.toneMapping = THREE.ACESFilmicToneMapping;
      santaRenderer.toneMappingExposure = 1.08;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(34, 16 / 9, 0.1, 60);

      function handleResize() {
        const w = overlay.clientWidth || global.innerWidth;
        const h = overlay.clientHeight || global.innerHeight;
        camera.aspect = w / Math.max(1, h);
        // Frame Santa in the upper-center clearing above the greeting card
        camera.position.set(0, w < 640 ? 0.55 : 0.72, w < 640 ? 9.4 : 7.6);
        camera.lookAt(0, w < 640 ? 0.45 : 0.65, 0);
        camera.updateProjectionMatrix();
        santaRenderer.setSize(w, h, false);
      }
      handleResize();
      global.addEventListener('resize', handleResize, { passive: true });

      // Cinematic Three-Point + Lantern Lighting
      scene.add(new THREE.HemisphereLight(0xa7caff, 0x102820, 0.85));

      const moonRim = new THREE.DirectionalLight(0xcfe4ff, 1.55);
      moonRim.position.set(4, 6, -5);
      scene.add(moonRim);

      const keyLight = new THREE.DirectionalLight(0xfff0d4, 1.35);
      keyLight.position.set(-4, 4, 6);
      scene.add(keyLight);

      const warmHearth = new THREE.PointLight(0xffc966, 2.5, 11);
      warmHearth.position.set(-1.6, 0.8, 2.2);
      scene.add(warmHearth);

      const tex = createPortraitTextures();
      const velvetMat = new THREE.MeshStandardMaterial({
        map: tex.velvetDiff,
        bumpMap: tex.velvetDiff,
        bumpScale: 0.025,
        roughness: 0.72,
        metalness: 0.05
      });
      const furMat = new THREE.MeshStandardMaterial({
        map: tex.furDiff,
        bumpMap: tex.furDiff,
        bumpScale: 0.045,
        roughness: 0.92,
        metalness: 0.02
      });
      const skinMat = new THREE.MeshStandardMaterial({
        map: tex.skinDiff,
        roughness: 0.62,
        metalness: 0.02
      });
      const cheekMat = new THREE.MeshStandardMaterial({
        color: 0xe38474,
        roughness: 0.68
      });
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xe8c36c,
        roughness: 0.22,
        metalness: 0.9
      });
      const leatherMat = new THREE.MeshStandardMaterial({
        color: 0x241512,
        roughness: 0.48,
        metalness: 0.15
      });
      const irisMat = new THREE.MeshStandardMaterial({
        color: 0x3b2619,
        roughness: 0.15,
        metalness: 0.2
      });
      const scleraMat = new THREE.MeshStandardMaterial({
        color: 0xf9fbff,
        roughness: 0.2
      });

      const santaRoot = new THREE.Group();
      santaRoot.position.set(0, 0.45, 0);
      scene.add(santaRoot);

      // Sculpted Torso (Coat Profile via LatheGeometry)
      const coatPoints = [
        new THREE.Vector2(0.01, -1.65),
        new THREE.Vector2(1.08, -1.65),
        new THREE.Vector2(1.12, -1.0),
        new THREE.Vector2(1.02, -0.35),
        new THREE.Vector2(0.86, 0.32),
        new THREE.Vector2(0.56, 0.72),
        new THREE.Vector2(0.01, 0.78)
      ];
      const torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(coatPoints, 32), velvetMat);
      santaRoot.add(torsoMesh);

      // Center Fur Placket & Gold Buttons
      const placket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.85, 0.18), furMat);
      placket.position.set(0, -0.42, 0.92);
      santaRoot.add(placket);

      [-0.08, -0.44, -0.82].forEach((yBtn) => {
        const btn = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 12), goldMat);
        btn.position.set(0, yBtn, 1.02);
        santaRoot.add(btn);
      });

      // Plush Fur Collar & Belt
      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.18, 16, 32), furMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.set(0, 0.68, 0.04);
      santaRoot.add(collar);

      const belt = new THREE.Mesh(new THREE.CylinderGeometry(1.04, 1.08, 0.22, 32), leatherMat);
      belt.position.set(0, -0.58, 0);
      santaRoot.add(belt);

      const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.036, 10, 20), goldMat);
      buckle.position.set(0, -0.58, 1.06);
      santaRoot.add(buckle);

      // Head Group (Warmly smiling & nodding)
      const headGroup = new THREE.Group();
      headGroup.position.set(0, 1.18, 0.06);
      santaRoot.add(headGroup);

      const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.49, 28, 24), skinMat);
      cranium.scale.set(0.96, 1.08, 0.98);
      headGroup.add(cranium);

      // Rosy Cheeks & Nose
      [-0.22, 0.22].forEach((xSide) => {
        const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), cheekMat);
        cheek.scale.set(1.1, 0.82, 0.6);
        cheek.position.set(xSide, -0.04, 0.4);
        headGroup.add(cheek);
      });

      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), cheekMat);
      nose.scale.set(1.05, 0.92, 1.15);
      nose.position.set(0, 0.02, 0.5);
      headGroup.add(nose);

      // Warm Smile
      const smileCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.16, -0.14, 0.43),
        new THREE.Vector3(-0.07, -0.19, 0.47),
        new THREE.Vector3(0.07, -0.19, 0.47),
        new THREE.Vector3(0.16, -0.14, 0.43)
      ]);
      headGroup.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(smileCurve, 14, 0.025, 8, false),
          new THREE.MeshStandardMaterial({ color: 0x8f282c, roughness: 0.45 })
        )
      );

      // Expressive Eyes + Blinking Eyelids + Bushy White Eyebrows
      const eyelids = [];
      [-0.17, 0.17].forEach((xEye) => {
        const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.075, 14, 14), scleraMat);
        sclera.scale.set(1.05, 0.92, 0.65);
        sclera.position.set(xEye, 0.12, 0.43);
        headGroup.add(sclera);

        const iris = new THREE.Mesh(new THREE.SphereGeometry(0.046, 12, 12), irisMat);
        iris.position.set(xEye, 0.12, 0.468);
        headGroup.add(iris);

        const catchlight = new THREE.Mesh(
          new THREE.SphereGeometry(0.014, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        catchlight.position.set(xEye + 0.018, 0.14, 0.506);
        headGroup.add(catchlight);

        const lid = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), skinMat);
        lid.position.set(xEye, 0.12, 0.432);
        lid.rotation.x = -Math.PI * 0.38;
        headGroup.add(lid);
        eyelids.push(lid);

        const browCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(xEye - 0.11, 0.22, 0.44),
          new THREE.Vector3(xEye, 0.27, 0.46),
          new THREE.Vector3(xEye + 0.11, 0.23, 0.43)
        ]);
        headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(browCurve, 10, 0.042, 8, false), furMat));
      });

      // Sculpted Flowing Multi-Lock White Beard & Handlebar Mustache
      [-1, 1].forEach((side) => {
        const stacheCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.05, 0.5),
          new THREE.Vector3(side * 0.14, -0.06, 0.52),
          new THREE.Vector3(side * 0.28, -0.12, 0.45),
          new THREE.Vector3(side * 0.36, -0.08, 0.38)
        ]);
        headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(stacheCurve, 14, 0.068, 10, false), furMat));
      });

      const beardBase = new THREE.Mesh(new THREE.ConeGeometry(0.47, 0.95, 22), furMat);
      beardBase.rotation.x = Math.PI;
      beardBase.scale.set(1.05, 1, 0.68);
      beardBase.position.set(0, -0.52, 0.34);
      headGroup.add(beardBase);

      for (let i = -3; i <= 3; i++) {
        const lockCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(i * 0.11, -0.14, 0.42 - Math.abs(i) * 0.04),
          new THREE.Vector3(i * 0.13, -0.45, 0.46 - Math.abs(i) * 0.05),
          new THREE.Vector3(i * 0.09, -0.82 + Math.abs(i) * 0.07, 0.36 - Math.abs(i) * 0.05)
        ]);
        headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lockCurve, 12, 0.095, 8, false), furMat));
      }

      // Velvet Santa Hat + Fur Trim + Pom-Pom
      const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.125, 14, 28), furMat);
      hatBrim.rotation.x = Math.PI / 2;
      hatBrim.rotation.y = -0.08;
      hatBrim.position.set(0, 0.35, 0);
      headGroup.add(hatBrim);

      const hatCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.38, 0),
        new THREE.Vector3(-0.08, 0.85, -0.02),
        new THREE.Vector3(-0.42, 1.02, 0.04),
        new THREE.Vector3(-0.76, 0.72, 0.14)
      ]);
      headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(hatCurve, 18, 0.25, 14, false), velvetMat));

      const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), furMat);
      pomPom.position.set(-0.78, 0.68, 0.16);
      headGroup.add(pomPom);

      // Left Arm Holding Warm Glowing Brass Lantern
      const leftArm = new THREE.Group();
      leftArm.position.set(-0.78, 0.45, 0.05);
      santaRoot.add(leftArm);

      const lUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.72, 14), velvetMat);
      lUpper.rotation.z = 0.45;
      lUpper.rotation.x = -0.35;
      lUpper.position.set(-0.22, -0.25, 0.18);
      leftArm.add(lUpper);

      const lCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.16, 14), furMat);
      lCuff.rotation.z = 0.45;
      lCuff.rotation.x = -0.35;
      lCuff.position.set(-0.38, -0.52, 0.36);
      leftArm.add(lCuff);

      const lGlove = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 12), leatherMat);
      lGlove.position.set(-0.45, -0.6, 0.45);
      leftArm.add(lGlove);

      // Brass Lantern in Left Hand
      const lantern = new THREE.Group();
      lantern.position.set(-0.45, -0.92, 0.48);
      const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 6), goldMat);
      lCap.position.y = 0.18;
      const lCore = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.1, 0.26, 8),
        new THREE.MeshStandardMaterial({ color: 0xfff5d4, emissive: 0xffc85a, emissiveIntensity: 3.5 })
      );
      const lBase = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.07, 6), goldMat);
      lBase.position.y = -0.15;
      lantern.add(lCap, lCore, lBase);
      leftArm.add(lantern);

      // Right Arm Articulated for Warm Natural Waving
      const rightShoulder = new THREE.Group();
      rightShoulder.position.set(0.76, 0.48, 0.08);
      santaRoot.add(rightShoulder);

      const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.64, 14), velvetMat);
      rUpper.rotation.z = -1.15;
      rUpper.position.set(0.28, 0.1, 0.1);
      rightShoulder.add(rUpper);

      const rightElbow = new THREE.Group();
      rightElbow.position.set(0.55, 0.22, 0.22);
      rightShoulder.add(rightElbow);

      const rFore = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.54, 14), velvetMat);
      rFore.position.set(0, 0.26, 0.04);
      rightElbow.add(rFore);

      const rCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.16, 14), furMat);
      rCuff.position.set(0, 0.5, 0.06);
      rightElbow.add(rCuff);

      const rGlove = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 14), leatherMat);
      rGlove.scale.set(1.05, 1.25, 0.72);
      rGlove.position.set(0, 0.66, 0.08);
      rightElbow.add(rGlove);

      const startTime = performance.now();

      function animateSanta(now) {
        if (!isActive) return;
        const t = (now - startTime) / 1000;

        // Smooth entrance rise
        const enterEase = Math.min(1, t / 1.4);
        const smoothEnter = 1 - Math.pow(1 - enterEase, 3);
        santaRoot.position.y = -0.6 + smoothEnter * 1.05 + Math.sin(t * 1.6) * 0.04;
        santaRoot.rotation.y = Math.sin(t * 0.75) * 0.08;

        // Warm nod & breathing
        headGroup.rotation.x = Math.sin(t * 1.5) * 0.05;
        headGroup.rotation.z = Math.sin(t * 0.9) * 0.04;

        // Natural friendly wave
        if (!prefersReducedMotion) {
          rightShoulder.rotation.z = Math.sin(t * 2.2) * 0.08;
          rightElbow.rotation.z = -0.18 + Math.sin(t * 4.4) * 0.34;
          rightElbow.rotation.x = 0.22 + Math.cos(t * 2.2) * 0.06;
        }

        // Natural blinking every ~4.2 seconds
        const blinkCycle = t % 4.2;
        const blinkAmount = blinkCycle > 4.02 ? Math.sin(((blinkCycle - 4.02) / 0.18) * Math.PI) : 0;
        eyelids.forEach((lid) => {
          lid.rotation.x = -Math.PI * 0.38 + blinkAmount * 0.95;
        });

        warmHearth.intensity = 2.35 + Math.sin(t * 7.5) * 0.22;

        santaRenderer.render(scene, camera);
        if (!prefersReducedMotion) {
          rafSanta = global.requestAnimationFrame(animateSanta);
        }
      }

      animateSanta(performance.now());
    }

    function openIntro(forceReplay = false) {
      if (!forceReplay && hasSeenIntro()) {
        overlay.classList.add('hidden');
        return;
      }

      isActive = true;
      overlay.classList.remove('hidden', 'intro-fading');
      document.body.style.overflow = 'hidden';

      startIntroSnow();
     // Use the realistic Santa photograph instead of the geometric 3D model.

      if (!prefersReducedMotion && typeof gsap !== 'undefined') {
        gsap.fromTo(
          '.intro-greeting-card > *',
          { y: 18, opacity: 0.15 },
          { y: 0, opacity: 1, duration: 0.85, stagger: 0.14, ease: 'power3.out', clearProps: 'transform,opacity' }
        );
      }
    }

    function closeIntro(withMagicTransition = true) {
      if (!isActive) return;
      isActive = false;
      markIntroSeen();

      if (rafSnow) cancelAnimationFrame(rafSnow);
      if (rafSanta) cancelAnimationFrame(rafSanta);

      if (withMagicTransition && global.SantaAudio) {
        if (!global.SantaAudio.isMuted && !global.SantaAudio.isPlaying) {
          global.SantaAudio.startMusic();
        }
        global.SantaAudio.playIntroTransition();
      }

      if (global.SantaCelebration && withMagicTransition) {
        global.SantaCelebration.burstAt(global.innerWidth * 0.5, global.innerHeight * 0.45, 55);
      }

      overlay.classList.add('intro-fading');
      document.body.style.overflow = '';
      setTimeout(() => {
        overlay.classList.add('hidden');
        overlay.classList.remove('intro-fading');
      }, prefersReducedMotion ? 20 : 880);
    }

    if (hearBtn) {
      hearBtn.addEventListener('click', () => {
        if (global.SantaAudio) {
          if (!global.SantaAudio.isPlaying && !global.SantaAudio.isMuted) {
            global.SantaAudio.startMusic();
          }
          global.SantaAudio.playIntroVoiceover();
        }
      });
    }

    if (enterBtn) {
      enterBtn.addEventListener('click', () => closeIntro(true));
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', () => closeIntro(false));
    }

    if (replayBtn) {
      replayBtn.addEventListener('click', () => openIntro(true));
    }

    global.SantaIntro = {
      replay: () => openIntro(true),
      close: () => closeIntro(false)
    };

    openIntro(false);
  }

  document.addEventListener('DOMContentLoaded', initIntroExperience);
})(window);
