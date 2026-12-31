// ============================================================
// 3D BOUQUET OF 12 MULTI-COLORED TULIPS + BUTTERFLIES (Three.js)
// Hinay-hinay mo-form ang 12 ka lahi-lahi ug color nga tulips,
// naay paper wrap + ribbon bow, ug mga butterflies nga molupad
// ug mamatong sa tulips before mo-gawas ang "I LOVE YOU BABY".
// ============================================================

(function () {
  function clamp01(v) {
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp01(t), 3);
  }

  function easeInOutCubic(t) {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function easeOutBack(t) {
    const x = clamp01(t);
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  // Sculpted concave tulip petal BufferGeometry
  function buildPetalGeometry(widthScale, heightScale, cupScale) {
    const uSegs = 12;
    const vSegs = 18;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      const widthEnv = Math.sin(Math.pow(v, 0.72) * Math.PI) * 0.43 * widthScale + 0.025 * (1 - v);
      const radialCurve =
        (0.04 + 0.33 * Math.sin(v * Math.PI * 0.88) - 0.055 * Math.pow(v, 3)) * cupScale;
      const y = v * 1.12 * heightScale;

      for (let iu = 0; iu <= uSegs; iu++) {
        const u = (iu / uSegs) * 2 - 1;
        const x = u * widthEnv;
        const z = radialCurve - (u * u) * 0.14 * Math.sin(v * Math.PI) * cupScale;

        positions.push(x, y, z);
        uvs.push(iu / uSegs, v);
      }
    }

    const row = uSegs + 1;
    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = iv * row + iu;
        const b = a + 1;
        const c = (iv + 1) * row + iu;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Curved lanceolate tulip leaf BufferGeometry
  function buildLeafGeometry(length, maxWidth, arch) {
    const uSegs = 6;
    const vSegs = 16;
    const positions = [];
    const indices = [];

    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      const w = Math.sin(Math.pow(v, 0.65) * Math.PI) * maxWidth;
      const y = v * length - Math.pow(v, 2.2) * arch * 0.45;
      const zCurve = Math.pow(v, 1.55) * arch;

      for (let iu = 0; iu <= uSegs; iu++) {
        const u = (iu / uSegs) * 2 - 1;
        const x = u * w;
        const z = zCurve - Math.abs(u) * 0.055 * Math.sin(v * Math.PI);
        positions.push(x, y, z);
      }
    }

    const row = uSegs + 1;
    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = iv * row + iu;
        const b = a + 1;
        const c = (iv + 1) * row + iu;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  // Flared pleated bouquet wrapping paper cone
  function buildWrapConeGeometry(topR, botR, height, waveAmp) {
    const rSegs = 44;
    const hSegs = 14;
    const positions = [];
    const indices = [];

    for (let ih = 0; ih <= hSegs; ih++) {
      const v = ih / hSegs;
      const y = -1.78 + v * height;
      const baseR = botR + (topR - botR) * Math.pow(v, 1.15);

      for (let ir = 0; ir <= rSegs; ir++) {
        const theta = (ir / rSegs) * Math.PI * 2;
        const pleat = Math.sin(theta * 10) * waveAmp * v;
        const backLift = Math.max(0, -Math.cos(theta)) * 0.38 * v;
        const r = baseR + pleat;
        const x = Math.sin(theta) * r;
        const z = Math.cos(theta) * r;
        positions.push(x, y + backLift, z);
      }
    }

    const row = rSegs + 1;
    for (let ih = 0; ih < hSegs; ih++) {
      for (let ir = 0; ir < rSegs; ir++) {
        const a = ih * row + ir;
        const b = a + 1;
        const c = (ih + 1) * row + ir;
        const d = c + 1;
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    return geom;
  }

  function createGlowTexture() {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.35, "rgba(255, 224, 236, 0.85)");
    grad.addColorStop(1, "rgba(255, 190, 212, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    return new THREE.CanvasTexture(c);
  }

  // Painted butterfly wing texture (for right wing; mirrored for left wing)
  function createWingTexture(primaryHex, accentHex) {
    const size = 128;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");

    ctx.clearRect(0, 0, size, size);

    // Forewing shape (upper right)
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(4, 62);
    ctx.bezierCurveTo(18, 12, 92, 2, 118, 22);
    ctx.bezierCurveTo(126, 44, 102, 74, 48, 72);
    ctx.closePath();

    // Hindwing shape (lower right)
    ctx.moveTo(4, 64);
    ctx.bezierCurveTo(45, 62, 98, 74, 92, 104);
    ctx.bezierCurveTo(82, 124, 34, 122, 8, 86);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, 20, 120, 110);
    grad.addColorStop(0, accentHex);
    grad.addColorStop(0.45, primaryHex);
    grad.addColorStop(1, "#2b1620");
    ctx.fillStyle = grad;
    ctx.fill();

    // Dark outer border & subtle veins
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(42, 16, 28, 0.72)";
    ctx.stroke();

    ctx.lineWidth = 1.6;
    ctx.strokeStyle = "rgba(42, 16, 28, 0.42)";
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(6, 62);
      ctx.quadraticCurveTo(54, 30 + i * 14, 106 - i * 8, 26 + i * 19);
      ctx.stroke();
    }

    // Tiny white pearl spots along wing rim
    ctx.fillStyle = "rgba(255, 248, 252, 0.9)";
    const spots = [
      [108, 28, 3.2],
      [110, 40, 2.7],
      [103, 52, 2.5],
      [82, 98, 2.8],
      [70, 109, 2.4]
    ];
    spots.forEach((s) => {
      ctx.beginPath();
      ctx.arc(s[0], s[1], s[2], 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildWingPlaneGeometry() {
    const geom = new THREE.PlaneGeometry(0.42, 0.42, 4, 4);
    // Shift pivot to inner edge (x = 0) and lay flat in XZ plane with forewing (v=1) facing +Z (head)
    geom.translate(0.21, 0, 0);
    geom.rotateX(Math.PI / 2);
    // Gentle natural camber arc across wing
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setY(i, pos.getY(i) + Math.sin((x / 0.42) * Math.PI) * 0.035);
    }
    geom.computeVertexNormals();
    return geom;
  }

  function createButterfly(primaryHex, accentHex, sharedWingGeom) {
    const root = new THREE.Group();

    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x3b1f29,
      roughness: 0.55
    });

    // Slender thorax + abdomen
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.012, 0.24, 8), bodyMat);
    body.rotation.x = Math.PI / 2;
    root.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), bodyMat);
    head.position.set(0, 0.01, 0.125);
    root.add(head);

    // Tiny antennae
    const antGeom = new THREE.CylinderGeometry(0.004, 0.004, 0.1, 4);
    [-1, 1].forEach((dir) => {
      const ant = new THREE.Mesh(antGeom, bodyMat);
      ant.position.set(dir * 0.022, 0.05, 0.16);
      ant.rotation.set(0.55, 0, -dir * 0.35);
      root.add(ant);
    });

    const tex = createWingTexture(primaryHex, accentHex);
    const wingMat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.12,
      roughness: 0.35,
      metalness: 0.15,
      side: THREE.DoubleSide
    });

    const rightPivot = new THREE.Group();
    const rightWing = new THREE.Mesh(sharedWingGeom, wingMat);
    rightPivot.add(rightWing);
    root.add(rightPivot);

    const leftPivot = new THREE.Group();
    const leftWing = new THREE.Mesh(sharedWingGeom, wingMat);
    leftWing.scale.x = -1;
    leftPivot.add(leftWing);
    root.add(leftPivot);

    return {
      root: root,
      leftPivot: leftPivot,
      rightPivot: rightPivot
    };
  }

  window.TulipBouquet3D = function (canvas, options) {
    const opts = options || {};
    const onComplete = typeof opts.onComplete === "function" ? opts.onComplete : function () {};

    let renderer = null;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance"
      });
    } catch (e) {
      setTimeout(onComplete, 900);
      return {
        restart: function () { setTimeout(onComplete, 900); },
        dispose: function () {}
      };
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 50);

    // Balanced lighting so every tulip hue reads richly without washing out
    const hemi = new THREE.HemisphereLight(0xfff5f8, 0x6f1a33, 0.88);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff8f3, 1.18);
    keyLight.position.set(3.4, 5.5, 4.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffc2d6, 0.85);
    rimLight.position.set(-4.2, 3.4, -3.0);
    scene.add(rimLight);

    const centerGlow = new THREE.PointLight(0xffd7e5, 0.55, 11);
    centerGlow.position.set(0, 1.2, 2.5);
    scene.add(centerGlow);

    const bouquetGroup = new THREE.Group();
    scene.add(bouquetGroup);

    const innerPetalGeom = buildPetalGeometry(0.90, 0.98, 0.95);
    const outerPetalGeom = buildPetalGeometry(1.06, 0.94, 1.12);
    const leafGeomA = buildLeafGeometry(1.68, 0.23, 0.42);
    const leafGeomB = buildLeafGeometry(1.48, 0.20, 0.36);

    const stemMaterial = new THREE.MeshStandardMaterial({
      color: 0x458642,
      roughness: 0.56,
      metalness: 0.04
    });

    const leafMaterialA = new THREE.MeshStandardMaterial({
      color: 0x3d7d3c,
      roughness: 0.5,
      metalness: 0.05,
      side: THREE.DoubleSide
    });

    const leafMaterialB = new THREE.MeshStandardMaterial({
      color: 0x53964d,
      roughness: 0.48,
      metalness: 0.05,
      side: THREE.DoubleSide
    });

    const stamenMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd252,
      emissive: 0x4a2c00,
      emissiveIntensity: 0.25,
      roughness: 0.4
    });

    // 12 Multi-Colored Tulips arranged in a balanced 4-4-4 dome so every bloom is visible
    const tulipSpecs = [
      // Top / Back Crown (4)
      { top: [-0.24, 2.22, -0.14], base: [-0.02, -1.68, 0.0], tilt: [0.06, 0.08, 0.08], color: 0xd92344, scale: 1.03, delay: 0.10 },   // 1. Crimson Red
      { top: [0.28, 2.18, -0.18], base: [0.02, -1.68, -0.02], tilt: [0.04, -0.08, -0.10], color: 0xa864e0, scale: 1.01, delay: 0.22 }, // 2. Royal Lilac
      { top: [-0.74, 2.02, -0.28], base: [-0.06, -1.68, -0.03], tilt: [0.06, 0.22, 0.24], color: 0xd93884, scale: 0.96, delay: 0.34 }, // 3. Deep Magenta
      { top: [0.76, 2.00, -0.30], base: [0.06, -1.68, -0.03], tilt: [0.06, -0.22, -0.24], color: 0x5b95f5, scale: 0.96, delay: 0.46 }, // 4. Sky Blue

      // Middle Ring (4)
      { top: [-0.96, 1.66, 0.12], base: [-0.08, -1.68, 0.02], tilt: [0.16, 0.2, 0.34], color: 0xffcc33, scale: 0.96, delay: 0.58 },   // 5. Sunny Yellow
      { top: [-0.34, 1.68, 0.38], base: [-0.03, -1.68, 0.05], tilt: [0.24, 0.06, 0.12], color: 0xff8559, scale: 0.97, delay: 0.70 },  // 6. Coral Peach
      { top: [0.36, 1.70, 0.36], base: [0.03, -1.68, 0.05], tilt: [0.22, -0.08, -0.14], color: 0xfff0f4, scale: 0.96, delay: 0.82 },  // 7. Creamy White
      { top: [0.96, 1.64, 0.12], base: [0.08, -1.68, 0.02], tilt: [0.16, -0.2, -0.34], color: 0xff5f93, scale: 0.95, delay: 0.94 },   // 8. Rose Pink

      // Lower Front Framing Ring (4)
      { top: [-1.24, 1.24, 0.40], base: [-0.11, -1.68, 0.05], tilt: [0.26, 0.25, 0.48], color: 0xff6b35, scale: 0.91, delay: 1.06 }, // 9. Tangerine Orange
      { top: [-0.52, 1.20, 0.70], base: [-0.06, -1.68, 0.09], tilt: [0.38, 0.12, 0.22], color: 0x8d42b8, scale: 0.93, delay: 1.18 }, // 10. Violet Plum
      { top: [0.22, 1.16, 0.76], base: [0.02, -1.68, 0.10], tilt: [0.42, -0.05, -0.08], color: 0xffe07d, scale: 0.94, delay: 1.30 },  // 11. Champagne Buttercream
      { top: [1.18, 1.24, 0.44], base: [0.11, -1.68, 0.05], tilt: [0.26, -0.25, -0.46], color: 0xffa6c9, scale: 0.92, delay: 1.42 }  // 12. Soft Blush Pink
    ];

    const stems = [];
    const tulips = [];
    const leaves = [];

    tulipSpecs.forEach((spec, idx) => {
      const p0 = new THREE.Vector3(spec.base[0], spec.base[1], spec.base[2]);
      const p3 = new THREE.Vector3(spec.top[0], spec.top[1], spec.top[2]);
      const midY = (p0.y + p3.y) * 0.52;
      const p1 = new THREE.Vector3(p0.x * 1.5, -0.45, p0.z * 1.5);
      const p2 = new THREE.Vector3(p3.x * 0.62, midY + 0.35, p3.z * 0.62);

      const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
      const tubularSegs = 24;
      const radialSegs = 8;
      const tubeGeom = new THREE.TubeGeometry(curve, tubularSegs, 0.038, radialSegs, false);
      tubeGeom.setDrawRange(0, 0);

      const stemMesh = new THREE.Mesh(tubeGeom, stemMaterial);
      bouquetGroup.add(stemMesh);

      stems.push({
        geom: tubeGeom,
        tubularSegs: tubularSegs,
        radialSegs: radialSegs,
        delay: spec.delay * 0.55
      });

      const headGroup = new THREE.Group();
      headGroup.position.copy(p3);
      headGroup.rotation.set(spec.tilt[0], spec.tilt[1], spec.tilt[2]);
      headGroup.scale.setScalar(0.001);

      const petalMat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.08,
        roughness: 0.36,
        metalness: 0.04,
        side: THREE.DoubleSide
      });

      const petals = [];
      for (let i = 0; i < 3; i++) {
        const pivot = new THREE.Group();
        pivot.rotation.y = (i * Math.PI * 2) / 3;
        const mesh = new THREE.Mesh(innerPetalGeom, petalMat);
        mesh.position.set(0, -0.02, 0.02);
        pivot.add(mesh);
        headGroup.add(pivot);
        petals.push({ mesh: mesh, closedPitch: -0.22, openPitch: 0.13 });
      }

      for (let i = 0; i < 3; i++) {
        const pivot = new THREE.Group();
        pivot.rotation.y = (i * Math.PI * 2) / 3 + Math.PI / 3;
        const mesh = new THREE.Mesh(outerPetalGeom, petalMat);
        mesh.position.set(0, -0.03, 0.03);
        pivot.add(mesh);
        headGroup.add(pivot);
        petals.push({ mesh: mesh, closedPitch: -0.18, openPitch: 0.25 });
      }

      for (let s = 0; s < 5; s++) {
        const st = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.32, 6), stamenMaterial);
        const angle = (s * Math.PI * 2) / 5;
        st.position.set(Math.sin(angle) * 0.048, 0.2, Math.cos(angle) * 0.048);
        st.rotation.set(Math.cos(angle) * 0.15, 0, -Math.sin(angle) * 0.15);
        headGroup.add(st);
      }

      bouquetGroup.add(headGroup);
      tulips.push({
        group: headGroup,
        petals: petals,
        targetScale: spec.scale,
        delay: spec.delay
      });

      const leafMesh = new THREE.Mesh(
        idx % 2 === 0 ? leafGeomA : leafGeomB,
        idx % 2 === 0 ? leafMaterialA : leafMaterialB
      );
      const leafAngle = (idx * Math.PI * 2) / tulipSpecs.length + 0.25;
      leafMesh.position.set(Math.sin(leafAngle) * 0.20, -0.25 + (idx % 3) * 0.11, Math.cos(leafAngle) * 0.20);
      leafMesh.rotation.set(0.34 + (idx % 2) * 0.12, leafAngle, 0);
      leafMesh.scale.set(0.001, 0.001, 0.001);
      bouquetGroup.add(leafMesh);

      leaves.push({
        mesh: leafMesh,
        targetScale: 0.90 + (idx % 3) * 0.09,
        delay: 0.45 + idx * 0.08
      });
    });

    // Wider florist paper cone wrap for 12 tulips
    const wrapGroup = new THREE.Group();
    wrapGroup.position.set(0, 0, 0);
    wrapGroup.scale.set(0.001, 0.001, 0.001);

    const outerWrapMat = new THREE.MeshStandardMaterial({
      color: 0xfff3f6,
      roughness: 0.72,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    const innerWrapMat = new THREE.MeshStandardMaterial({
      color: 0xffd2e0,
      roughness: 0.65,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    const outerWrap = new THREE.Mesh(buildWrapConeGeometry(1.32, 0.26, 2.15, 0.09), outerWrapMat);
    const innerWrap = new THREE.Mesh(buildWrapConeGeometry(1.16, 0.22, 2.22, 0.06), innerWrapMat);
    innerWrap.rotation.y = 0.32;
    wrapGroup.add(outerWrap);
    wrapGroup.add(innerWrap);
    bouquetGroup.add(wrapGroup);

    // Satin ribbon band & bow around the waist
    const ribbonGroup = new THREE.Group();
    ribbonGroup.position.set(0, -1.14, 0);
    ribbonGroup.scale.setScalar(0.001);

    const ribbonMat = new THREE.MeshStandardMaterial({
      color: 0xd6244b,
      emissive: 0x3b0411,
      emissiveIntensity: 0.25,
      roughness: 0.28,
      metalness: 0.18
    });

    const band = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.056, 12, 36), ribbonMat);
    band.rotation.x = Math.PI / 2;
    ribbonGroup.add(band);

    const knot = new THREE.Mesh(new THREE.SphereGeometry(0.088, 12, 12), ribbonMat);
    knot.position.set(0, 0, 0.59);
    ribbonGroup.add(knot);

    const loopGeom = new THREE.TorusGeometry(0.18, 0.046, 10, 24);
    const leftLoop = new THREE.Mesh(loopGeom, ribbonMat);
    leftLoop.position.set(-0.19, 0.04, 0.60);
    leftLoop.rotation.set(0.25, -0.4, 0.35);
    leftLoop.scale.set(1.2, 0.72, 0.7);
    ribbonGroup.add(leftLoop);

    const rightLoop = new THREE.Mesh(loopGeom, ribbonMat);
    rightLoop.position.set(0.19, 0.04, 0.60);
    rightLoop.rotation.set(0.25, 0.4, -0.35);
    rightLoop.scale.set(1.2, 0.72, 0.7);
    ribbonGroup.add(rightLoop);

    const tailGeom = new THREE.BoxGeometry(0.075, 0.56, 0.018);
    const leftTail = new THREE.Mesh(tailGeom, ribbonMat);
    leftTail.position.set(-0.12, -0.28, 0.59);
    leftTail.rotation.set(-0.15, 0, -0.22);
    ribbonGroup.add(leftTail);

    const rightTail = new THREE.Mesh(tailGeom, ribbonMat);
    rightTail.position.set(0.12, -0.28, 0.59);
    rightTail.rotation.set(-0.15, 0, 0.22);
    ribbonGroup.add(rightTail);

    bouquetGroup.add(ribbonGroup);

    // --------------------------------------------------------
    // 4 ANIMATED 3D BUTTERFLIES THAT FLY IN & LAND ON TULIPS
    // --------------------------------------------------------
    const sharedWingGeom = buildWingPlaneGeometry();
    const butterflySpecs = [
      {
        // Golden monarch lands on Top Crimson Red tulip (index 0)
        primary: "#ffb830",
        accent: "#ffe787",
        tulipIdx: 0,
        perchOffset: new THREE.Vector3(-0.18, 1.02, 0.16),
        perchRot: new THREE.Euler(0.18, 0.55, -0.18),
        startPos: new THREE.Vector3(-3.8, 3.6, 1.8),
        midPos: new THREE.Vector3(-1.4, 3.2, 1.6),
        delay: 2.35,
        duration: 1.85,
        phase: 0.0
      },
      {
        // Sky Morpho blue butterfly lands on Sunny Yellow tulip (index 4)
        primary: "#43b5ff",
        accent: "#b5ebff",
        tulipIdx: 4,
        perchOffset: new THREE.Vector3(0.08, 1.04, 0.22),
        perchRot: new THREE.Euler(0.22, -0.45, 0.15),
        startPos: new THREE.Vector3(-4.2, 1.8, 2.4),
        midPos: new THREE.Vector3(-2.1, 2.7, 1.2),
        delay: 2.65,
        duration: 1.85,
        phase: 1.4
      },
      {
        // Iridescent Lilac butterfly lands on Creamy White tulip (index 6)
        primary: "#c57bff",
        accent: "#f2d6ff",
        tulipIdx: 6,
        perchOffset: new THREE.Vector3(0.15, 1.02, 0.18),
        perchRot: new THREE.Euler(0.25, -0.75, -0.12),
        startPos: new THREE.Vector3(4.0, 3.4, 2.0),
        midPos: new THREE.Vector3(1.8, 3.0, 1.5),
        delay: 2.90,
        duration: 1.85,
        phase: 2.8
      },
      {
        // Rose-Gold butterfly lands on Soft Blush Pink tulip (index 11)
        primary: "#ff6699",
        accent: "#ffd1e3",
        tulipIdx: 11,
        perchOffset: new THREE.Vector3(-0.10, 0.98, 0.22),
        perchRot: new THREE.Euler(0.20, 0.35, 0.12),
        startPos: new THREE.Vector3(3.8, 1.2, 2.6),
        midPos: new THREE.Vector3(2.2, 2.3, 1.4),
        delay: 3.15,
        duration: 1.75,
        phase: 4.1
      }
    ];

    const butterflies = butterflySpecs.map((spec) => {
      const bf = createButterfly(spec.primary, spec.accent, sharedWingGeom);
      bf.root.scale.setScalar(0.001);
      // Initially child of bouquetGroup so flight path stays relative to bouquet frame
      bouquetGroup.add(bf.root);

      const targetTulip = tulips[spec.tulipIdx];
      // Compute perch destination in bouquetGroup local space using tulip position + rotated offset
      const localOffset = spec.perchOffset.clone().multiplyScalar(spec.tulipIdx === 0 ? 1.04 : 0.95);
      localOffset.applyEuler(targetTulip.group.rotation);
      const endPos = targetTulip.group.position.clone().add(localOffset);

      const flightCurve = new THREE.CatmullRomCurve3([
        spec.startPos,
        spec.midPos,
        endPos.clone().add(new THREE.Vector3(0, 0.45, 0.35)),
        endPos
      ]);

      return {
        bf: bf,
        spec: spec,
        targetTulip: targetTulip,
        endPos: endPos,
        flightCurve: flightCurve,
        tmpPos: new THREE.Vector3(),
        tmpNext: new THREE.Vector3()
      };
    });

    // Floating 3D sparkle dust around bouquet
    const sparkCount = 75;
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkPhases = [];
    for (let i = 0; i < sparkCount; i++) {
      const r = 0.9 + Math.random() * 2.4;
      const a = Math.random() * Math.PI * 2;
      sparkPos[i * 3] = Math.cos(a) * r;
      sparkPos[i * 3 + 1] = -1.2 + Math.random() * 4.0;
      sparkPos[i * 3 + 2] = Math.sin(a) * r;
      sparkPhases.push(Math.random() * Math.PI * 2);
    }
    const sparkGeom = new THREE.BufferGeometry();
    sparkGeom.setAttribute("position", new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      size: 0.16,
      map: createGlowTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const sparkles = new THREE.Points(sparkGeom, sparkMat);
    scene.add(sparkles);

    function handleResize() {
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / Math.max(h, 1);
      const isNarrow = camera.aspect < 0.85;
      camera.position.set(0, 0.88, isNarrow ? 10.8 : 8.6);
      camera.updateProjectionMatrix();
    }
    handleResize();
    window.addEventListener("resize", handleResize);

    let pointerX = 0;
    let pointerY = 0;
    function onPointerMove(e) {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      pointerX = (clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      pointerY = (clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onPointerMove, { passive: true });

    let startTime = performance.now();
    let completeFired = false;
    let rafId = 0;
    let disposed = false;

    const TOTAL_FORM_SECONDS = 5.1;

    function animate(now) {
      if (disposed) return;
      rafId = requestAnimationFrame(animate);

      const elapsed = (now - startTime) / 1000;

      // 1. Stems grow progressively along their 3D curve
      stems.forEach((s) => {
        const t = easeInOutCubic((elapsed - s.delay) / 1.15);
        const segCount = Math.floor(t * s.tubularSegs);
        s.geom.setDrawRange(0, segCount * s.radialSegs * 6);
      });

      // 2. Leaves unfurl
      leaves.forEach((l) => {
        const t = easeOutBack((elapsed - l.delay) / 0.95);
        const s = Math.max(0.001, t * l.targetScale);
        l.mesh.scale.set(s, s, s);
      });

      // 3. 12 Tulips appear & bloom open petal-by-petal
      tulips.forEach((tp) => {
        const appearT = easeOutBack((elapsed - (tp.delay + 0.50)) / 0.80);
        const bloomT = easeInOutCubic((elapsed - (tp.delay + 0.95)) / 1.30);
        const sc = Math.max(0.001, appearT * tp.targetScale);
        tp.group.scale.set(sc, sc, sc);

        tp.petals.forEach((p) => {
          p.mesh.rotation.x = p.closedPitch + (p.openPitch - p.closedPitch) * bloomT;
        });
      });

      // 4. Wrapping cone wraps upward around bouquet
      const wrapT = easeOutCubic((elapsed - 2.45) / 1.15);
      const wrapScale = Math.max(0.001, wrapT);
      wrapGroup.scale.set(wrapScale, wrapScale, wrapScale);
      wrapGroup.position.y = -0.35 * (1 - wrapT);

      // 5. Ribbon bow ties neatly around waist
      const ribT = easeOutBack((elapsed - 3.25) / 0.85);
      const ribScale = Math.max(0.001, ribT);
      ribbonGroup.scale.set(ribScale, ribScale, ribScale);

      // 6. Butterflies flutter in along 3D curves & perch onto tulips
      butterflies.forEach((b) => {
        const localT = (elapsed - b.spec.delay) / b.spec.duration;
        if (localT <= 0) {
          b.bf.root.scale.setScalar(0.001);
          return;
        }

        const flightT = easeInOutCubic(localT);
        const appearScale = easeOutCubic(localT * 3.5);
        b.bf.root.scale.setScalar(Math.max(0.001, appearScale * 0.92));

        if (localT < 1) {
          // Flutter along flight curve toward the tulip
          b.flightCurve.getPointAt(flightT, b.tmpPos);
          // Add lively vertical flutter bob that settles to 0 on landing
          const flutterAmp = (1 - flightT) * 0.14;
          b.tmpPos.y += Math.sin(elapsed * 12 + b.spec.phase) * flutterAmp;
          b.bf.root.position.copy(b.tmpPos);

          // Orient along flight tangent, blending to final perch orientation near end
          const nextT = Math.min(1, flightT + 0.03);
          b.flightCurve.getPointAt(nextT, b.tmpNext);
          b.bf.root.lookAt(bouquetGroup.localToWorld(b.tmpNext.clone()));

          // Rapid joyful wingbeats during flight
          const flap = Math.sin(elapsed * 22 + b.spec.phase) * 0.92 + 0.18;
          b.bf.leftPivot.rotation.z = -flap;
          b.bf.rightPivot.rotation.z = flap;
        } else {
          // Perched delicately right on the tulip!
          b.bf.root.position.copy(b.endPos);
          b.bf.root.rotation.copy(b.spec.perchRot);
          // Gentle slow breathing wing flaps while resting on petal
          const restFlap = (Math.sin(elapsed * 3.2 + b.spec.phase) * 0.5 + 0.5) * 0.72 + 0.14;
          b.bf.leftPivot.rotation.z = -restFlap;
          b.bf.rightPivot.rotation.z = restFlap;
        }
      });

      // 7. Smoothly lift bouquet to rest cleanly above "I love you so much SHIANE LIBREA"
      const liftT = easeInOutCubic((elapsed - 4.55) / 0.95);
      const isNarrow = camera.aspect < 0.85;
      const baseScale = 0.90;
      const revealedScale = isNarrow ? 0.67 : 0.67;
      const targetScale = baseScale + (revealedScale - baseScale) * liftT;
      const targetY = -0.15 + (isNarrow ? 1.20 : 1.24) * liftT;
      const bob = Math.sin(elapsed * 1.4) * 0.04;

      bouquetGroup.position.y = targetY + bob;
      bouquetGroup.scale.setScalar(targetScale);

      const spin = elapsed < 4.8
        ? Math.sin(elapsed * 0.65) * 0.30
        : Math.sin(elapsed * 0.50) * 0.26;
      bouquetGroup.rotation.y += (spin + pointerX * 0.35 - bouquetGroup.rotation.y) * 0.05;
      bouquetGroup.rotation.x += (0.14 + pointerY * 0.14 - bouquetGroup.rotation.x) * 0.05;

      // Sparkles drift softly
      const posAttr = sparkGeom.getAttribute("position");
      for (let i = 0; i < sparkCount; i++) {
        let y = posAttr.getY(i) + 0.0045;
        if (y > 2.9) y = -1.4;
        posAttr.setY(i, y);
        posAttr.setX(i, posAttr.getX(i) + Math.sin(elapsed + sparkPhases[i]) * 0.0015);
      }
      posAttr.needsUpdate = true;

      camera.lookAt(0, 0.45, 0);
      renderer.render(scene, camera);

      if (!completeFired && elapsed >= TOTAL_FORM_SECONDS) {
        completeFired = true;
        onComplete();
      }
    }

    rafId = requestAnimationFrame(animate);

    return {
      restart: function () {
        startTime = performance.now();
        completeFired = false;
        stems.forEach((s) => s.geom.setDrawRange(0, 0));
        leaves.forEach((l) => l.mesh.scale.set(0.001, 0.001, 0.001));
        tulips.forEach((tp) => tp.group.scale.set(0.001, 0.001, 0.001));
        wrapGroup.scale.set(0.001, 0.001, 0.001);
        ribbonGroup.scale.set(0.001, 0.001, 0.001);
        butterflies.forEach((b) => b.bf.root.scale.setScalar(0.001));
      },
      dispose: function () {
        disposed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("touchmove", onPointerMove);
        renderer.dispose();
      }
    };
  };
})();
