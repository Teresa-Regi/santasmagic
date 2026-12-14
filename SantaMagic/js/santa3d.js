/**
 * SantaMagic — Cinematic Real-Time 3D Santa Claus, Ornate Sleigh & Eight Articulated Reindeer
 * Built with Three.js (WebGL) featuring procedural fur/velvet/gold PBR materials,
 * anatomical reindeer galloping kinematics, dynamic reins, glowing sleigh lanterns,
 * golden sparkle trail, subtle velocity motion streaks, and seamless looping flight.
 */
(function (global) {
  'use strict';

  const prefersReducedMotion =
    global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function createNoiseTexture(baseHex, accentHex, streakY = false) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);

    for (let i = 0; i < 950; i++) {
      const x = Math.random() * 128;
      const y = Math.random() * 128;
      const w = streakY ? 1.2 : 3.5;
      const h = streakY ? 6 : 1.6;
      ctx.fillStyle = accentHex;
      ctx.globalAlpha = 0.08 + Math.random() * 0.14;
      ctx.fillRect(x, y, w, h);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function createGlowSpriteTexture(innerColor, outerColor) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    g.addColorStop(0, innerColor);
    g.addColorStop(0.35, outerColor);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }

  function initSanta3D() {
    const canvas = document.getElementById('santa-webgl-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      return;
    }

    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.1, 180);
    camera.position.set(0, 1.4, 26);

    function handleResize() {
      const parent = canvas.parentElement;
      const w = parent ? parent.clientWidth : global.innerWidth;
      const h = parent ? parent.clientHeight : global.innerHeight;
      camera.aspect = w / Math.max(1, h);
      // Keep entire sleigh + 8 reindeer team cleanly framed on all viewports
      camera.position.z = w < 720 ? 38 : w < 1100 ? 31.5 : 28;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    }
    handleResize();
    global.addEventListener('resize', handleResize, { passive: true });

    // Cinematic Midnight Lighting
    const hemiLight = new THREE.HemisphereLight(0x9bc4ff, 0x102820, 0.95);
    scene.add(hemiLight);

    const moonKeyLight = new THREE.DirectionalLight(0xdcebff, 1.85);
    moonKeyLight.position.set(14, 18, 12);
    scene.add(moonKeyLight);

    const rimLight = new THREE.DirectionalLight(0xffe19e, 1.1);
    rimLight.position.set(-12, 8, -10);
    scene.add(rimLight);

    // Shared Procedural PBR Materials (deep cinematic richness under moonlight)
    const furTex = createNoiseTexture('#3b2111', '#633b20', false);
    const velvetTex = createNoiseTexture('#6b0914', '#40030a', false);
    const beardTex = createNoiseTexture('#f7f9fc', '#cfd9e8', true);

    const reindeerCoatMat = new THREE.MeshStandardMaterial({
      map: furTex,
      roughness: 0.85,
      metalness: 0.03
    });
    const reindeerBellyMat = new THREE.MeshStandardMaterial({
      color: 0xa98f73,
      roughness: 0.88,
      metalness: 0.02
    });
    const antlerMat = new THREE.MeshStandardMaterial({
      color: 0xd8cab2,
      roughness: 0.55,
      metalness: 0.06
    });
    const hoofMat = new THREE.MeshStandardMaterial({
      color: 0x1d1715,
      roughness: 0.4,
      metalness: 0.15
    });
    const redVelvetMat = new THREE.MeshStandardMaterial({
      map: velvetTex,
      roughness: 0.7,
      metalness: 0.06
    });
    const whiteFurMat = new THREE.MeshStandardMaterial({
      map: beardTex,
      color: 0xfbfcff,
      roughness: 0.9,
      metalness: 0.02
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c16c,
      roughness: 0.24,
      metalness: 0.88,
      emissive: 0x3b2705,
      emissiveIntensity: 0.25
    });
    const darkLeatherMat = new THREE.MeshStandardMaterial({
      color: 0x241612,
      roughness: 0.55,
      metalness: 0.15
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf1bfa2,
      roughness: 0.65,
      metalness: 0.02
    });
    const lanternCoreMat = new THREE.MeshStandardMaterial({
      color: 0xfff3cb,
      emissive: 0xffc85c,
      emissiveIntensity: 3.4,
      roughness: 0.2
    });

    const glowTex = createGlowSpriteTexture('rgba(255,244,205,1)', 'rgba(255,196,90,0.45)');
    const sparkleTex = createGlowSpriteTexture('rgba(255,250,220,1)', 'rgba(230,190,98,0.55)');

    // Master Rig Group (Faces +X by default; rotated in flight)
    const caravanGroup = new THREE.Group();
    scene.add(caravanGroup);

    /* --------------------------------------------------------------------
       1. ORNATE RED-AND-GOLD SLEIGH + GIFTS + LANTERNS
       -------------------------------------------------------------------- */
    const sleighGroup = new THREE.Group();
    sleighGroup.position.set(-4.6, 0, 0);
    caravanGroup.add(sleighGroup);

    // Sculpted Sleigh Hull Profile (ExtrudeGeometry)
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-2.1, 0.2);
    hullShape.bezierCurveTo(-2.5, 0.9, -2.55, 1.85, -1.9, 2.05);
    hullShape.bezierCurveTo(-1.3, 2.2, -1.0, 1.35, -0.45, 1.18);
    hullShape.lineTo(0.85, 1.12);
    hullShape.bezierCurveTo(1.5, 1.15, 2.05, 1.65, 2.25, 1.9);
    hullShape.bezierCurveTo(2.45, 1.5, 2.25, 0.45, 1.45, 0.15);
    hullShape.lineTo(-1.7, 0.12);
    hullShape.closePath();

    const hullGeom = new THREE.ExtrudeGeometry(hullShape, {
      depth: 1.72,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08
    });
    hullGeom.translate(0, 0, -0.86);
    const hullMesh = new THREE.Mesh(hullGeom, redVelvetMat);
    sleighGroup.add(hullMesh);

    // Gold Trim Rail along upper edge
    const trimCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.1, 1.98, 0.9),
      new THREE.Vector3(-1.35, 1.65, 0.9),
      new THREE.Vector3(-0.35, 1.18, 0.9),
      new THREE.Vector3(0.95, 1.15, 0.9),
      new THREE.Vector3(2.22, 1.85, 0.9)
    ]);
    const trimCurveR = new THREE.CatmullRomCurve3(
      trimCurveL.points.map((p) => new THREE.Vector3(p.x, p.y, -p.z))
    );
    sleighGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trimCurveL, 28, 0.055, 8, false), goldMat));
    sleighGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trimCurveR, 28, 0.055, 8, false), goldMat));

    // Ornate Scrollwork Gold Runners (Left & Right)
    [-0.82, 0.82].forEach((zPos) => {
      const runnerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.45, 0.15, zPos),
        new THREE.Vector3(-1.7, -0.35, zPos),
        new THREE.Vector3(0.1, -0.38, zPos),
        new THREE.Vector3(1.85, -0.34, zPos),
        new THREE.Vector3(2.65, 0.15, zPos),
        new THREE.Vector3(2.95, 0.78, zPos),
        new THREE.Vector3(2.52, 0.96, zPos)
      ]);
      const runnerMesh = new THREE.Mesh(
        new THREE.TubeGeometry(runnerCurve, 36, 0.065, 8, false),
        goldMat
      );
      sleighGroup.add(runnerMesh);

      // Runner struts
      [-1.1, 0.2, 1.35].forEach((xPos) => {
        const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.56, 8), goldMat);
        strut.position.set(xPos, -0.08, zPos);
        sleighGroup.add(strut);
      });
    });

    // Plush Velvet Seat & Fur Trim
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 1.56), redVelvetMat);
    seat.position.set(0.15, 0.95, 0);
    sleighGroup.add(seat);

    // Wrapped Christmas Gifts Stacked in Sleigh Rear
    const giftPalette = [0x0f5c43, 0xb81d2a, 0x16386e, 0xd8a84e, 0x7b1424, 0x1b6d55];
    const giftPositions = [
      [-1.05, 1.25, -0.32, 0.68, 0.58, 0.62, 0.15],
      [-1.15, 1.32, 0.34, 0.62, 0.68, 0.58, -0.22],
      [-0.65, 1.25, 0.0, 0.58, 0.52, 0.72, 0.08],
      [-1.48, 1.48, -0.05, 0.56, 0.54, 0.64, -0.18],
      [-0.95, 1.72, 0.2, 0.44, 0.44, 0.44, 0.32],
      [-1.25, 1.82, -0.25, 0.42, 0.4, 0.42, -0.28]
    ];
    giftPositions.forEach((gp, idx) => {
      const gWrap = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({
        color: giftPalette[idx % giftPalette.length],
        roughness: 0.42,
        metalness: 0.18
      });
      const box = new THREE.Mesh(new THREE.BoxGeometry(gp[3], gp[4], gp[5]), mat);
      const rib1 = new THREE.Mesh(new THREE.BoxGeometry(gp[3] + 0.03, gp[4] + 0.03, 0.08), goldMat);
      const rib2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, gp[4] + 0.03, gp[5] + 0.03), goldMat);
      gWrap.add(box, rib1, rib2);
      gWrap.position.set(gp[0], gp[1], gp[2]);
      gWrap.rotation.y = gp[6];
      sleighGroup.add(gWrap);
    });

    // Two Glowing Brass Sleigh Lanterns + Warm PointLight
    const lanternLight = new THREE.PointLight(0xffcb6b, 3.2, 13);
    lanternLight.position.set(1.4, 2.2, 0);
    sleighGroup.add(lanternLight);

    const lanternWorldAnchors = [];
    [-0.98, 0.98].forEach((zSide) => {
      const lanternGroup = new THREE.Group();
      lanternGroup.position.set(1.75, 1.95, zSide);

      const bracket = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), goldMat);
      bracket.position.y = -0.22;
      lanternGroup.add(bracket);

      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.16, 6), goldMat);
      cap.position.y = 0.24;
      const core = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.26, 8), lanternCoreMat);
      core.position.y = 0.06;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.07, 6), goldMat);
      base.position.y = -0.09;

      const halo = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: 0xffd782,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      halo.scale.set(1.85, 1.85, 1);
      halo.position.y = 0.06;

      lanternGroup.add(cap, core, base, halo);
      sleighGroup.add(lanternGroup);
      lanternWorldAnchors.push(core);
    });

    /* --------------------------------------------------------------------
       2. REALISTIC SANTA CLAUS (Velvet Suit, White Fur, Sculpted Beard)
       -------------------------------------------------------------------- */
    const santaGroup = new THREE.Group();
    santaGroup.position.set(0.28, 1.15, 0);
    sleighGroup.add(santaGroup);

    // Torso
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.48, 0.92, 16), redVelvetMat);
    torso.position.y = 0.45;
    santaGroup.add(torso);

    // Leather Belt & Gold Buckle
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.46, 0.14, 16), darkLeatherMat);
    belt.position.y = 0.28;
    santaGroup.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.18), goldMat);
    buckle.position.set(0.42, 0.28, 0);
    santaGroup.add(buckle);

    // Plush White Fur Collar & Coat Trim
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 10, 20), whiteFurMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.88;
    santaGroup.add(collar);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 16), skinMat);
    head.position.set(0.03, 1.14, 0);
    santaGroup.add(head);

    // Rosy Nose & Eyes
    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), new THREE.MeshStandardMaterial({ color: 0xde7a6b, roughness: 0.5 }));
    nose.position.set(0.28, 1.14, 0);
    santaGroup.add(nose);

    // Detailed Layered White Beard & Mustache
    const beardUpper = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), whiteFurMat);
    beardUpper.scale.set(0.85, 0.95, 1.05);
    beardUpper.position.set(0.14, 0.96, 0);
    santaGroup.add(beardUpper);

    const beardFlow = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.52, 14), whiteFurMat);
    beardFlow.rotation.z = Math.PI * 0.92;
    beardFlow.position.set(0.18, 0.72, 0);
    santaGroup.add(beardFlow);

    [-0.08, 0.08].forEach((zOff) => {
      const stache = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), whiteFurMat);
      stache.scale.set(1.3, 0.7, 0.9);
      stache.position.set(0.25, 1.06, zOff);
      santaGroup.add(stache);
    });

    // Velvet Santa Hat + Fur Brim + Pom-Pom
    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.075, 10, 20), whiteFurMat);
    hatBrim.rotation.x = Math.PI / 2;
    hatBrim.rotation.y = -0.15;
    hatBrim.position.set(0.0, 1.32, 0);
    santaGroup.add(hatBrim);

    const hatCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 1.34, 0),
      new THREE.Vector3(-0.08, 1.62, 0),
      new THREE.Vector3(-0.34, 1.72, 0.08),
      new THREE.Vector3(-0.56, 1.54, 0.14)
    ]);
    const hatCone = new THREE.Mesh(new THREE.TubeGeometry(hatCurve, 14, 0.14, 10, false), redVelvetMat);
    santaGroup.add(hatCone);

    const pomPom = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), whiteFurMat);
    pomPom.position.set(-0.58, 1.51, 0.14);
    santaGroup.add(pomPom);

    // Santa Arms & Gloved Hands Holding Reins
    const handAnchors = [];
    [-0.36, 0.36].forEach((zArm) => {
      const armGroup = new THREE.Group();
      armGroup.position.set(0.08, 0.76, zArm);
      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.56, 10), redVelvetMat);
      upperArm.rotation.z = -Math.PI / 2.6;
      upperArm.position.set(0.24, -0.06, 0);
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.1, 10), whiteFurMat);
      cuff.rotation.z = -Math.PI / 2.6;
      cuff.position.set(0.46, -0.14, 0);
      const glove = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), darkLeatherMat);
      glove.position.set(0.55, -0.17, 0);
      armGroup.add(upperArm, cuff, glove);
      santaGroup.add(armGroup);
      handAnchors.push(glove);
    });

    /* --------------------------------------------------------------------
       3. EIGHT ANATOMICALLY PROPORTIONED ARTICULATED REINDEER
       -------------------------------------------------------------------- */
    function buildReindeer(isLeadPair) {
      const root = new THREE.Group();

      // Spine / Body group that pitches during gallop
      const bodyGroup = new THREE.Group();
      root.add(bodyGroup);

      // Muscular Chest & Ribcage
      const chest = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), reindeerCoatMat);
      chest.scale.set(1.45, 1.05, 0.86);
      chest.position.set(0.32, 0.02, 0);
      bodyGroup.add(chest);

      // Tapered Mid-Torso
      const torsoMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 1.05, 14), reindeerCoatMat);
      torsoMesh.rotation.z = Math.PI / 2;
      torsoMesh.position.set(0.0, 0.0, 0);
      bodyGroup.add(torsoMesh);

      // Hindquarters
      const rump = new THREE.Mesh(new THREE.SphereGeometry(0.38, 16, 14), reindeerCoatMat);
      rump.scale.set(1.25, 1.0, 0.85);
      rump.position.set(-0.42, 0.03, 0);
      bodyGroup.add(rump);

      // Winter Cream Chest Ruff & Belly
      const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 12), reindeerBellyMat);
      ruff.scale.set(0.85, 1.15, 0.72);
      ruff.position.set(0.62, -0.02, 0);
      bodyGroup.add(ruff);

      // Tail
      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 8), reindeerBellyMat);
      tail.rotation.z = Math.PI * 0.72;
      tail.position.set(-0.92, 0.16, 0);
      bodyGroup.add(tail);

      // Harness Saddle & Breast Strap + Gold Bells
      const girth = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.04, 8, 18), redVelvetMat);
      girth.rotation.y = Math.PI / 2;
      girth.position.set(0.18, 0.01, 0);
      bodyGroup.add(girth);

      const collarStrap = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 18), redVelvetMat);
      collarStrap.rotation.y = Math.PI / 2;
      collarStrap.rotation.x = 0.35;
      collarStrap.position.set(0.56, 0.08, 0);
      bodyGroup.add(collarStrap);

      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), goldMat);
      bell.position.set(0.86, -0.08, 0);
      bodyGroup.add(bell);

      // Neck & Head Pivot
      const neckGroup = new THREE.Group();
      neckGroup.position.set(0.65, 0.16, 0);
      bodyGroup.add(neckGroup);

      const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 0.72, 12), reindeerCoatMat);
      neckMesh.rotation.z = -0.52;
      neckMesh.position.set(0.18, 0.28, 0);
      neckGroup.add(neckMesh);

      const headGroup = new THREE.Group();
      headGroup.position.set(0.38, 0.56, 0);
      neckGroup.add(headGroup);

      const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), reindeerCoatMat);
      cranium.scale.set(1.25, 0.95, 0.85);
      headGroup.add(cranium);

      const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.32, 10), reindeerCoatMat);
      muzzle.rotation.z = Math.PI / 2.2;
      muzzle.position.set(0.26, -0.06, 0);
      headGroup.add(muzzle);

      const noseTipMat = isLeadPair
        ? new THREE.MeshStandardMaterial({ color: 0x3a241f, roughness: 0.35 })
        : hoofMat;
      const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), noseTipMat);
      noseTip.position.set(0.43, -0.08, 0);
      headGroup.add(noseTip);

      // Ears & Branched Sculpted Antlers
      [-1, 1].forEach((side) => {
        const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 8), reindeerCoatMat);
        ear.rotation.z = 0.5;
        ear.rotation.x = side * 0.45;
        ear.position.set(-0.08, 0.16, side * 0.14);
        headGroup.add(ear);

        const mainBeam = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.0, 0.16, side * 0.08),
          new THREE.Vector3(-0.08, 0.48, side * 0.24),
          new THREE.Vector3(-0.02, 0.84, side * 0.34),
          new THREE.Vector3(0.18, 1.02, side * 0.26)
        ]);
        headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(mainBeam, 12, 0.026, 6, false), antlerMat));

        const browTine = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.03, 0.35, side * 0.18),
          new THREE.Vector3(0.18, 0.44, side * 0.22),
          new THREE.Vector3(0.26, 0.58, side * 0.18)
        ]);
        headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(browTine, 8, 0.018, 6, false), antlerMat));

        const trezTine = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.04, 0.65, side * 0.28),
          new THREE.Vector3(0.14, 0.78, side * 0.34)
        ]);
        headGroup.add(new THREE.Mesh(new THREE.TubeGeometry(trezTine, 6, 0.017, 6, false), antlerMat));
      });

      // Articulated 4 Legs (Upper + Lower + Hoof)
      function makeLeg(xPos, zPos, isFront) {
        const hip = new THREE.Group();
        hip.position.set(xPos, -0.18, zPos);

        const upper = new THREE.Mesh(
          new THREE.CylinderGeometry(isFront ? 0.09 : 0.11, 0.065, 0.48, 8),
          reindeerCoatMat
        );
        upper.position.y = -0.22;
        hip.add(upper);

        const knee = new THREE.Group();
        knee.position.set(0, -0.45, 0);
        hip.add(knee);

        const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.46, 8), reindeerCoatMat);
        lower.position.y = -0.22;
        knee.add(lower);

        const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.062, 0.09, 8), hoofMat);
        hoof.position.y = -0.46;
        knee.add(hoof);

        bodyGroup.add(hip);
        return { hip, knee };
      }

      const legs = {
        fl: makeLeg(0.46, 0.22, true),
        fr: makeLeg(0.46, -0.22, true),
        bl: makeLeg(-0.48, 0.22, false),
        br: makeLeg(-0.48, -0.22, false)
      };

      const harnessAnchor = new THREE.Object3D();
      harnessAnchor.position.set(0.42, 0.18, 0);
      bodyGroup.add(harnessAnchor);

      return { root, bodyGroup, neckGroup, headGroup, legs, harnessAnchor };
    }

    // Spawn 8 Reindeer in 4 Pairs (Formation forward of sleigh)
    const reindeerTeam = [];
    const rowXs = [0.2, 3.0, 5.8, 8.6];
    rowXs.forEach((rx, rowIdx) => {
      [-0.78, 0.78].forEach((rz, sideIdx) => {
        const deer = buildReindeer(rowIdx === 3);
        deer.root.position.set(rx, 0.18 + rowIdx * 0.14, rz);
        deer.baseY = deer.root.position.y;
        deer.rowIdx = rowIdx;
        deer.phaseOffset = rowIdx * 0.85 + sideIdx * 0.42;
        caravanGroup.add(deer.root);
        reindeerTeam.push(deer);
      });
    });

    /* --------------------------------------------------------------------
       4. DYNAMIC GOLDEN REINS & HARNESS TRACES
       -------------------------------------------------------------------- */
    const reinLines = [];
    const reinMat = new THREE.LineBasicMaterial({
      color: 0xe8c77b,
      transparent: true,
      opacity: 0.85
    });
    for (let i = 0; i < 2; i++) {
      const geom = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3(),
        new THREE.Vector3()
      ]);
      const line = new THREE.Line(geom, reinMat);
      scene.add(line);
      reinLines.push(line);
    }

    /* --------------------------------------------------------------------
       5. GOLDEN SPARKLE TRAIL & SUBTLE VELOCITY MOTION STREAKS
       -------------------------------------------------------------------- */
    const TRAIL_COUNT = prefersReducedMotion ? 40 : 280;
    const trailPositions = new Float32Array(TRAIL_COUNT * 3);
    const trailAlphas = new Float32Array(TRAIL_COUNT);
    const trailVelocities = [];
    for (let i = 0; i < TRAIL_COUNT; i++) {
      trailPositions[i * 3] = -999;
      trailPositions[i * 3 + 1] = -999;
      trailPositions[i * 3 + 2] = 0;
      trailAlphas[i] = 0;
      trailVelocities.push({ vx: 0, vy: 0, vz: 0, life: 0 });
    }

    const trailGeom = new THREE.BufferGeometry();
    trailGeom.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));

    const trailMat = new THREE.PointsMaterial({
      size: 0.92,
      map: sparkleTex,
      color: 0xffe296,
      transparent: true,
      opacity: 0.94,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const trailPoints = new THREE.Points(trailGeom, trailMat);
    scene.add(trailPoints);

    let trailCursor = 0;
    function emitSparkle(worldPos, spread = 0.35) {
      const i = trailCursor % TRAIL_COUNT;
      trailCursor++;
      trailPositions[i * 3] = worldPos.x + (Math.random() - 0.5) * spread;
      trailPositions[i * 3 + 1] = worldPos.y + (Math.random() - 0.5) * spread;
      trailPositions[i * 3 + 2] = worldPos.z + (Math.random() - 0.5) * spread;
      trailVelocities[i].vx = (Math.random() - 0.5) * 0.025;
      trailVelocities[i].vy = -0.015 - Math.random() * 0.025;
      trailVelocities[i].vz = (Math.random() - 0.5) * 0.02;
      trailVelocities[i].life = 1.0;
    }

    /* --------------------------------------------------------------------
       6. CINEMATIC FLIGHT LOOP & ANIMATION UPDATE
       -------------------------------------------------------------------- */
    const LOOP_DURATION = 16.0; // Seconds for complete graceful entrance -> sky sweep -> exit -> loop
    let elapsed = 5.6; // Start with full sleigh & 8 reindeer team prominently sweeping across upper sky!
    let lastTime = performance.now();
    let playedBellThisPass = false;

    const tmpVec = new THREE.Vector3();

    function updateReindeerKinematics(t) {
      reindeerTeam.forEach((deer, idx) => {
        const p = t * 6.8 + deer.phaseOffset;

        // Vertical sinusoidal flight buoyancy per row
        deer.root.position.y = deer.baseY + Math.sin(t * 2.8 + deer.rowIdx * 0.7) * 0.24;

        // Natural rotary gallop: forelegs reach & tuck, hindlegs drive
        const flAngle = Math.sin(p) * 0.68 + 0.12;
        const frAngle = Math.sin(p + 0.55) * 0.68 + 0.12;
        const blAngle = Math.sin(p + Math.PI + 0.2) * 0.74 - 0.08;
        const brAngle = Math.sin(p + Math.PI + 0.75) * 0.74 - 0.08;

        deer.legs.fl.hip.rotation.z = flAngle;
        deer.legs.fl.knee.rotation.z = -Math.max(0, Math.sin(p + 1.1)) * 0.95;

        deer.legs.fr.hip.rotation.z = frAngle;
        deer.legs.fr.knee.rotation.z = -Math.max(0, Math.sin(p + 1.65)) * 0.95;

        deer.legs.bl.hip.rotation.z = blAngle;
        deer.legs.bl.knee.rotation.z = Math.max(0, Math.sin(p + Math.PI + 0.9)) * 0.85;

        deer.legs.br.hip.rotation.z = brAngle;
        deer.legs.br.knee.rotation.z = Math.max(0, Math.sin(p + Math.PI + 1.45)) * 0.85;

        // Spine & Head counter-bob
        deer.bodyGroup.rotation.z = Math.cos(p) * 0.09;
        deer.neckGroup.rotation.z = -Math.cos(p) * 0.07;
        deer.headGroup.rotation.z = Math.sin(p) * 0.06;

        // Subtle hoof sparkles on lead & mid pairs
        if (!prefersReducedMotion && idx % 2 === 0 && Math.random() > 0.65) {
          deer.root.getWorldPosition(tmpVec);
          tmpVec.y -= 0.75;
          emitSparkle(tmpVec, 0.45);
        }
      });
    }

    function updateReins() {
      // Connect left hand to left column of reindeer, right hand to right column
      for (let side = 0; side < 2; side++) {
        const pts = [];
        handAnchors[side].getWorldPosition(tmpVec);
        pts.push(tmpVec.clone());

        for (let row = 0; row < 4; row++) {
          const deer = reindeerTeam[row * 2 + side];
          deer.harnessAnchor.getWorldPosition(tmpVec);
          pts.push(tmpVec.clone());
        }
        reinLines[side].geometry.setFromPoints(pts);
      }
    }

    function animate(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!prefersReducedMotion) {
        elapsed = (elapsed + dt) % LOOP_DURATION;
      }

      // Normalized progress 0..1 across flight cycle
      const u = elapsed / LOOP_DURATION;

      // Smooth cinematic sky pass across UPPER hero sky (well above hero text on desktop & mobile!)
      // Enters from right (+23) -> sweeps gracefully across upper sky -> exits left (-23)
      const isPortraitMobile = camera.aspect < 0.78;
      const xPos = (isPortraitMobile ? 16 : 23) - u * (isPortraitMobile ? 32 : 46);
      const yArc = (isPortraitMobile ? 6.2 : 2.85) + Math.sin(u * Math.PI) * 1.45 + Math.sin(elapsed * 2.1) * 0.2;
      const zArc = -3.0 + Math.sin(u * Math.PI) * 5.0;

      caravanGroup.position.set(xPos, yArc, zArc);

      // Face left (-X) smoothly with gentle banking along the arc
      caravanGroup.rotation.y = Math.PI + Math.cos(u * Math.PI) * 0.14;
      caravanGroup.rotation.z = Math.cos(u * Math.PI) * 0.055;
      caravanGroup.rotation.x = Math.sin(elapsed * 1.4) * 0.035;

      // Scale subtly for depth & responsive viewports
      const scale = isPortraitMobile ? 0.68 : 0.78;
      caravanGroup.scale.setScalar(scale);

      // Play subtle sleigh bells once per sky pass when Santa enters mid-frame
      if (u > 0.22 && u < 0.26 && !playedBellThisPass) {
        playedBellThisPass = true;
        if (global.SantaAudio) global.SantaAudio.playSleighBells();
      } else if (u < 0.1) {
        playedBellThisPass = false;
      }

      // Update sleigh rock & lantern warm flicker
      sleighGroup.rotation.z = Math.sin(elapsed * 2.6) * 0.035;
      lanternLight.intensity = 2.9 + Math.sin(elapsed * 9.0) * 0.35;

      // Update 8 reindeer gallop & reins
      updateReindeerKinematics(elapsed);
      caravanGroup.updateMatrixWorld(true);
      updateReins();

      // Emit golden trail from sleigh runners & lanterns
      if (!prefersReducedMotion) {
        sleighGroup.getWorldPosition(tmpVec);
        tmpVec.y -= 0.2;
        emitSparkle(tmpVec, 0.75);
        emitSparkle(tmpVec, 0.95);

        lanternWorldAnchors.forEach((anchor) => {
          if (Math.random() > 0.35) {
            anchor.getWorldPosition(tmpVec);
            emitSparkle(tmpVec, 0.25);
          }
        });

        // Update trail particle physics
        for (let i = 0; i < TRAIL_COUNT; i++) {
          const v = trailVelocities[i];
          if (v.life > 0) {
            trailPositions[i * 3] += v.vx;
            trailPositions[i * 3 + 1] += v.vy;
            trailPositions[i * 3 + 2] += v.vz;
            v.life -= dt * 0.85;
            if (v.life <= 0) {
              trailPositions[i * 3] = -999;
              trailPositions[i * 3 + 1] = -999;
            }
          }
        }
        trailGeom.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
      if (!prefersReducedMotion) {
        global.requestAnimationFrame(animate);
      }
    }

    // Summon Sleigh Pass button resets Santa cleanly to just before entrance
    const replayBtn = document.getElementById('replay-santa-btn');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        elapsed = 3.6;
        playedBellThisPass = false;
        if (global.SantaAudio) {
          global.SantaAudio.hasUserActivated = true;
          global.SantaAudio.playSleighBells();
        }
        if (prefersReducedMotion) {
          animate(performance.now());
        }
      });
    }

    global.requestAnimationFrame(animate);
  }

  document.addEventListener('DOMContentLoaded', initSanta3D);
})(window);
