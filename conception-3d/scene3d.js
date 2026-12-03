/* =========================================================
   Scènes 3D (Three.js r128) — engrenages du hero + équerre
   de la section "Méthode 3D". Tout est généré en code :
   aucun modèle externe à charger.
   ========================================================= */
(function () {
  'use strict';
  if (!window.THREE) { window.Scene3D = null; return; }
  var T = window.THREE;

  /* ---------- Utilitaires communs ---------- */
  function webglAvailable() {
    try {
      var c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch (e) { return false; }
  }

  function makeRenderer(canvas) {
    var r = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth <= 760 ? 1.5 : 1.75));
    r.outputEncoding = T.sRGBEncoding;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.setClearColor(0x000000, 0);
    return r;
  }

  // Studio d'éclairage virtuel -> carte d'environnement (reflets métalliques)
  function makeEnv(renderer, warm) {
    var env = new T.Scene();
    var room = new T.Mesh(new T.BoxGeometry(30, 30, 30), new T.MeshBasicMaterial({ color: 0x1a1f27, side: T.BackSide }));
    env.add(room);
    function box(w, h, x, y, z, ry, rx, c) {
      var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
      m.position.set(x, y, z); m.rotation.y = ry || 0; m.rotation.x = rx || 0; env.add(m);
    }
    var white = new T.Color(6, 6, 6.2);
    box(14, 4, 0, 13, 0, 0, Math.PI / 2, white);           // softbox plafond
    box(4, 14, -13, 2, 0, Math.PI / 2, 0, new T.Color(3, 3.2, 3.6)); // latéral gauche
    box(2, 14, 13, 0, 4, -Math.PI / 2, 0, new T.Color(4, 4, 4));     // strip droit
    box(10, 2, 0, -4, -13, 0, 0, warm ? new T.Color(3.5, 1.4, 0.5) : new T.Color(0.9, 2, 3)); // liseré couleur
    var pm = new T.PMREMGenerator(renderer);
    var tex = pm.fromScene(env, 0.035).texture;
    pm.dispose();
    return tex;
  }

  function polar(r, a) { return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r); }

  function circleHole(x, y, r) {
    var p = new T.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p;
  }

  // Profil d'engrenage droit (approximation trapézoïdale de la développante)
  function gearShape(N, m, opts) {
    var R = m * N / 2, Ro = R + m, Rr = R - 1.25 * m, p = Math.PI * 2 / N;
    var s = new T.Shape();
    for (var i = 0; i < N; i++) {
      var c = i * p;
      var pts = [
        polar(Rr, c - 0.32 * p), polar(R, c - 0.24 * p), polar(Ro, c - 0.14 * p), polar(Ro, c),
        polar(Ro, c + 0.14 * p), polar(R, c + 0.24 * p), polar(Rr, c + 0.32 * p), polar(Rr, c + 0.5 * p)
      ];
      pts.forEach(function (v, k) { if (i === 0 && k === 0) s.moveTo(v.x, v.y); else s.lineTo(v.x, v.y); });
    }
    s.closePath();
    s.holes.push(circleHole(0, 0, opts.bore));
    if (opts.lightHoles) {
      for (var h = 0; h < opts.lightHoles; h++) {
        var a = h * Math.PI * 2 / opts.lightHoles + Math.PI / opts.lightHoles;
        s.holes.push(circleHole(Math.cos(a) * opts.lhRadius, Math.sin(a) * opts.lhRadius, opts.lhSize));
      }
    }
    return { shape: s, R: R, Ro: Ro };
  }

  function ringShape(rOut, rIn) {
    var s = new T.Shape(); s.absarc(0, 0, rOut, 0, Math.PI * 2, false);
    s.holes.push(circleHole(0, 0, rIn)); return s;
  }

  function extrude(shape, depth, bevel) {
    var g = new T.ExtrudeGeometry(shape, {
      depth: depth, curveSegments: 40, steps: 1,
      bevelEnabled: !!bevel, bevelThickness: bevel || 0, bevelSize: bevel || 0, bevelSegments: 2
    });
    g.translate(0, 0, -depth / 2);
    g.computeVertexNormals();
    return g;
  }

  function dashedCircle(r, color, opacity) {
    var pts = [];
    for (var i = 0; i <= 128; i++) { var a = i / 128 * Math.PI * 2; pts.push(new T.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0)); }
    var g = new T.BufferGeometry().setFromPoints(pts);
    var l = new T.Line(g, new T.LineDashedMaterial({ color: color, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: opacity }));
    l.computeLineDistances();
    return l;
  }

  function visibilityWatcher(el, cb) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (e) { cb(e[0].isIntersecting); }, { rootMargin: '100px' }).observe(el);
  }

  function fit(renderer, camera, el) {
    var w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  /* =========================================================
     HERO — réducteur à deux engrenages
     ========================================================= */
  function initHero(canvas, opts) {
    opts = opts || {};
    var holder = canvas.parentElement;
    var renderer = makeRenderer(canvas);
    var scene = new T.Scene();
    var envTex = makeEnv(renderer, true);
    scene.environment = envTex;

    var camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0, 12.5);

    scene.add(new T.AmbientLight(0xffffff, 0.15));
    var key = new T.DirectionalLight(0xffffff, 0.9); key.position.set(4, 6, 8); scene.add(key);
    var rim = new T.DirectionalLight(0x3ec5ff, 0.7); rim.position.set(-6, -2, -4); scene.add(rim);

    var steel = new T.MeshStandardMaterial({ color: 0xc4ccd6, metalness: 1, roughness: 0.27, envMapIntensity: 1.1 });
    var orange = new T.MeshStandardMaterial({ color: 0xff6b1a, metalness: 0.55, roughness: 0.3, envMapIntensity: 1 });
    var dark = new T.MeshStandardMaterial({ color: 0x59626e, metalness: 1, roughness: 0.18 });

    var root = new T.Group();      // inclinaison + parallaxe souris
    var assembly = new T.Group();  // contenu
    root.add(assembly);
    scene.add(root);

    var m = 0.16, N1 = 24, N2 = 12;
    var g1 = gearShape(N1, m, { bore: 0.36, lightHoles: 5, lhRadius: 1.12, lhSize: 0.34 });
    var g2 = gearShape(N2, m, { bore: 0.22 });
    var depth = 0.46;

    var gear1 = new T.Group(), gear2 = new T.Group();
    var g1Geo = extrude(g1.shape, depth, 0.025);
    gear1.add(new T.Mesh(g1Geo, steel));
    gear1.add(new T.Mesh(extrude(ringShape(0.66, 0.36), depth * 2, 0.02), steel));
    gear2.add(new T.Mesh(extrude(g2.shape, depth, 0.025), orange));
    gear2.add(new T.Mesh(extrude(ringShape(0.44, 0.22), depth * 1.9, 0.02), orange));

    var cx1 = -0.95, cx2 = cx1 + g1.R + g2.R;
    gear1.position.x = cx1; gear2.position.x = cx2;
    assembly.add(gear1, gear2);

    // arbres
    function shaft(r, len, x) {
      var s = new T.Mesh(new T.CylinderGeometry(r, r, len, 48), dark);
      s.rotation.x = Math.PI / 2; s.position.x = x; assembly.add(s);
      // clavette visuelle : petit chanfrein en bout
      var cap = new T.Mesh(new T.CylinderGeometry(r * 0.8, r, 0.06, 48), dark);
      cap.rotation.x = Math.PI / 2; cap.position.set(x, 0, len / 2 + 0.03); assembly.add(cap);
    }
    shaft(0.36, 2.6, cx1); shaft(0.22, 2.2, cx2);

    // calques "plan" : silhouette filaire décalée + cercles primitifs pointillés
    var ghost = new T.LineSegments(new T.EdgesGeometry(g1Geo, 30), new T.LineBasicMaterial({ color: 0x3ec5ff, transparent: true, opacity: 0.22 }));
    ghost.position.set(cx1, 0, -1.25);
    assembly.add(ghost);
    var pc1 = dashedCircle(g1.R, 0x3ec5ff, 0.5); pc1.position.set(cx1, 0, depth / 2 + 0.05);
    var pc2 = dashedCircle(g2.R, 0x3ec5ff, 0.5); pc2.position.set(cx2, 0, depth / 2 + 0.05);
    var axisLine = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(cx1 - 2.6, 0, 0.3), new T.Vector3(cx2 + 1.6, 0, 0.3)]),
      new T.LineDashedMaterial({ color: 0xff6b1a, dashSize: 0.3, gapSize: 0.1, transparent: true, opacity: 0.5 }));
    axisLine.computeLineDistances();
    assembly.add(pc1, pc2, axisLine);
    var overlays = [ghost, pc1, pc2, axisLine];

    assembly.position.x = -(cx1 + cx2) / 2 + 0.05;
    root.rotation.set(-0.42, 0.55, 0.08);
    var baseRot = { x: -0.42, y: 0.55 };

    // phase initiale : un creux de la roue 2 face à une dent de la roue 1
    var phi = Math.PI - 5.5 * (Math.PI * 2 / N2);

    var mouse = { x: 0, y: 0 }, cur = { x: 0, y: 0 };
    window.addEventListener('pointermove', function (e) {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    var running = true, angle = 0, last = performance.now(), speed = opts.reduced ? 0 : 0.32;
    visibilityWatcher(holder, function (v) { running = v; if (v) { last = performance.now(); loop(); } });

    function pose(a) {
      gear1.rotation.z = a;
      gear2.rotation.z = phi - a * N1 / N2;
    }

    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      angle += dt * speed * api.speedBoost;
      pose(angle);
      cur.x += (mouse.x - cur.x) * 0.05; cur.y += (mouse.y - cur.y) * 0.05;
      root.rotation.y = baseRot.y + cur.x * 0.35;
      root.rotation.x = baseRot.x + cur.y * 0.22;
      root.position.y = Math.sin(now / 1400) * 0.08;
      renderer.render(scene, camera);
      if (opts.onFrame) opts.onFrame((angle * 180 / Math.PI) % 360);
    }
    function loop() {
      if (!running) return;
      frame(performance.now());
      requestAnimationFrame(loop);
    }

    function resize() { fit(renderer, camera, holder); }
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(holder); else window.addEventListener('resize', resize);

    // Capture "packshot" pour la carte Rendus
    function snapshot() {
      overlays.forEach(function (o) { o.visible = false; });
      var saveRot = root.rotation.clone(), savePos = root.position.clone(), saveCam = camera.position.clone();
      root.rotation.set(-0.62, 0.78, 0.12); root.position.set(0.1, -0.15, 0);
      camera.position.set(0, 0, 10.8);
      pose(0.12);
      renderer.render(scene, camera);
      var url = null;
      try { url = canvas.toDataURL('image/png'); } catch (e) {}
      overlays.forEach(function (o) { o.visible = true; });
      root.rotation.copy(saveRot); root.position.copy(savePos); camera.position.copy(saveCam);
      pose(angle);
      renderer.render(scene, camera);
      return url;
    }

    var api = { root: root, assembly: assembly, camera: camera, speedBoost: 1, snapshot: snapshot };
    loop();
    return api;
  }

  /* =========================================================
     PIPELINE — équerre renforcée, 4 modes d'affichage
     ========================================================= */

  // Subdivision (non indexée) pour lisser la carte de contraintes
  function subdivide(geo, levels) {
    var g = geo.index ? geo.toNonIndexed() : geo;
    for (var l = 0; l < levels; l++) {
      var P = g.attributes.position.array, Nn = g.attributes.normal.array;
      var outP = new Float32Array(P.length * 4), outN = new Float32Array(Nn.length * 4), o = 0;
      for (var i = 0; i < P.length; i += 9) {
        var a = [P[i], P[i + 1], P[i + 2]], b = [P[i + 3], P[i + 4], P[i + 5]], c = [P[i + 6], P[i + 7], P[i + 8]];
        var na = [Nn[i], Nn[i + 1], Nn[i + 2]], nb = [Nn[i + 3], Nn[i + 4], Nn[i + 5]], nc = [Nn[i + 6], Nn[i + 7], Nn[i + 8]];
        var ab = mid(a, b), bc = mid(b, c), ca = mid(c, a);
        var nab = nmid(na, nb), nbc = nmid(nb, nc), nca = nmid(nc, na);
        [[a, ab, ca, na, nab, nca], [ab, b, bc, nab, nb, nbc], [ca, bc, c, nca, nbc, nc], [ab, bc, ca, nab, nbc, nca]].forEach(function (t) {
          for (var k = 0; k < 3; k++) {
            outP[o] = t[k][0]; outP[o + 1] = t[k][1]; outP[o + 2] = t[k][2];
            outN[o] = t[k + 3][0]; outN[o + 1] = t[k + 3][1]; outN[o + 2] = t[k + 3][2];
            o += 3;
          }
        });
      }
      g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(outP, 3));
      g.setAttribute('normal', new T.BufferAttribute(outN, 3));
    }
    return g;
    function mid(p, q) { return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]; }
    function nmid(p, q) { var v = [(p[0] + q[0]), (p[1] + q[1]), (p[2] + q[2])], L = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / L, v[1] / L, v[2] / L]; }
  }

  var STOPS = [[0, 0x3b2fa8], [0.16, 0x2a7de1], [0.36, 0x26c6a3], [0.56, 0xb6e12b], [0.76, 0xf9a825], [1, 0xe8401c]].map(function (s) {
    return [s[0], new T.Color(s[1]).convertSRGBToLinear()];
  });
  function colormap(v, out) {
    v = Math.max(0, Math.min(1, v));
    for (var i = 1; i < STOPS.length; i++) {
      if (v <= STOPS[i][0]) {
        var t = (v - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]);
        return out.copy(STOPS[i - 1][1]).lerp(STOPS[i][1], t);
      }
    }
    return out.copy(STOPS[STOPS.length - 1][1]);
  }

  function labelSprite(text, color) {
    var c = document.createElement('canvas'); c.width = 256; c.height = 96;
    var x = c.getContext('2d');
    x.font = '500 54px "JetBrains Mono", monospace';
    x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, 128, 50);
    var tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding;
    var s = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    s.scale.set(0.8, 0.3, 1);
    return s;
  }

  function initPipeline(canvas, opts) {
    opts = opts || {};
    var holder = canvas.parentElement;
    var renderer = makeRenderer(canvas);
    var scene = new T.Scene();
    var envTex = makeEnv(renderer, false);

    var camera = new T.PerspectiveCamera(30, 1, 0.1, 100);
    var camBase = new T.Vector3(6.2, 4.6, 8.2);
    camera.position.copy(camBase);
    camera.lookAt(0, 0.2, 0);

    scene.add(new T.HemisphereLight(0xdfe8ff, 0x1a1f27, 0.55));
    var key = new T.DirectionalLight(0xffffff, 0.9); key.position.set(5, 8, 6); scene.add(key);
    var fill = new T.DirectionalLight(0x9fd8ff, 0.35); fill.position.set(-6, 3, -2); scene.add(fill);

    var group = new T.Group(); scene.add(group);
    var part = new T.Group(); group.add(part);
    part.position.y = -1.25;

    /* --- Géométrie de l'équerre (unités ≈ 25 mm) --- */
    var geos = [];
    // semelle
    var base = new T.Shape();
    base.moveTo(-2, -1.2); base.lineTo(2, -1.2); base.lineTo(2, 0.9);
    base.quadraticCurveTo(2, 1.2, 1.7, 1.2); base.lineTo(-1.7, 1.2); base.quadraticCurveTo(-2, 1.2, -2, 0.9); base.closePath();
    // trous oblongs (s = z)
    [-1.3, 1.3].forEach(function (x) {
      var p = new T.Path();
      p.absarc(x, 0.25, 0.2, 0, Math.PI, true);
      p.absarc(x, 0.65, 0.2, Math.PI, 0, true);
      base.holes.push(p);
    });
    var gBase = new T.ExtrudeGeometry(base, { depth: 0.3, bevelEnabled: false, curveSegments: 24 });
    gBase.rotateX(Math.PI / 2); gBase.translate(0, 0.3, 0);
    geos.push(gBase);
    // âme verticale
    var web = new T.Shape();
    web.moveTo(-2, 0); web.lineTo(2, 0); web.lineTo(2, 2.4);
    web.quadraticCurveTo(2, 2.8, 1.6, 2.8); web.lineTo(-1.6, 2.8); web.quadraticCurveTo(-2, 2.8, -2, 2.4); web.closePath();
    web.holes.push(circleHole(0, 1.9, 0.38));
    web.holes.push(circleHole(-1.3, 2.05, 0.17));
    web.holes.push(circleHole(1.3, 2.05, 0.17));
    var gWeb = new T.ExtrudeGeometry(web, { depth: 0.3, bevelEnabled: false, curveSegments: 32 });
    gWeb.translate(0, 0, -1.2);
    geos.push(gWeb);
    // nervures
    [-0.75, 0.75].forEach(function (gx) {
      var tri = new T.Shape(); tri.moveTo(0, 0); tri.lineTo(1.5, 0); tri.lineTo(0, 1.65); tri.closePath();
      var gt = new T.ExtrudeGeometry(tri, { depth: 0.24, bevelEnabled: false });
      gt.rotateY(-Math.PI / 2);
      gt.translate(gx + 0.12, 0.3, -0.9);
      geos.push(gt);
    });

    /* --- Matériaux --- */
    var clay = new T.MeshStandardMaterial({ color: 0xc9ced6, metalness: 0, roughness: 0.6, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    var metal = new T.MeshStandardMaterial({ color: 0xc3c9d1, metalness: 1, roughness: 0.36, envMap: envTex, envMapIntensity: 0.95, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    var fea = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0, roughness: 0.55, transparent: true, opacity: 0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    var mats = [clay, clay, metal, fea];

    var edgeMat = new T.LineBasicMaterial({ color: 0x3ec5ff, transparent: true, opacity: 1 });
    var solids = [];
    var tmpC = new T.Color();
    geos.forEach(function (g) {
      part.add(new T.LineSegments(new T.EdgesGeometry(g, 25), edgeMat));
      var sg = subdivide(g, 3);
      // carte de contraintes (Von Mises qualitative)
      var P = sg.attributes.position.array, col = new Float32Array(P.length);
      for (var i = 0; i < P.length; i += 3) {
        var x = P[i], y = P[i + 1], z = P[i + 2];
        var dRoot = Math.hypot(y - 0.3, z + 0.9);
        var s = 0.95 * Math.exp(-dRoot / 0.85);
        [-0.75, 0.75].forEach(function (gx) {
          var d1 = (x - gx) * (x - gx) + (y - 1.95) * (y - 1.95) + (z + 0.9) * (z + 0.9);
          var d2 = (x - gx) * (x - gx) + (y - 0.3) * (y - 0.3) + (z - 0.6) * (z - 0.6);
          s += 0.55 * Math.exp(-d1 / 0.12) + 0.4 * Math.exp(-d2 / 0.1);
        });
        var dh = Math.hypot(y - 1.9, x);
        if (z < -0.85) s += 0.35 * Math.exp(-Math.pow(dh - 0.38, 2) / 0.015);
        s *= 0.82 + 0.18 * Math.cos(x * 0.9);
        colormap(s, tmpC);
        col[i] = tmpC.r; col[i + 1] = tmpC.g; col[i + 2] = tmpC.b;
      }
      sg.setAttribute('color', new T.BufferAttribute(col, 3));
      var mesh = new T.Mesh(sg, clay);
      solids.push(mesh); part.add(mesh);
    });

    /* --- Cotation (étape esquisse) --- */
    var dims = new T.Group(); part.add(dims);
    var dimMat = new T.LineBasicMaterial({ color: 0xff6b1a, transparent: true, opacity: 1 });
    function seg(pts) {
      var arr = [];
      pts.forEach(function (p) { arr.push(new T.Vector3(p[0], p[1], p[2])); });
      dims.add(new T.LineSegments(new T.BufferGeometry().setFromPoints(arr), dimMat));
    }
    // largeur 100
    seg([[-2, 0, 1.3], [-2, 0, 1.75], [2, 0, 1.3], [2, 0, 1.75], [-2, 0, 1.62], [2, 0, 1.62],
         [-2.08, 0, 1.54], [-1.92, 0, 1.70], [1.92, 0, 1.54], [2.08, 0, 1.70]]);
    // hauteur 70
    seg([[2.1, 2.8, -1.05], [2.6, 2.8, -1.05], [2.1, 0, -1.05], [2.6, 0, -1.05], [2.47, 0, -1.05], [2.47, 2.8, -1.05],
         [2.39, -0.08, -1.05], [2.55, 0.08, -1.05], [2.39, 2.72, -1.05], [2.55, 2.88, -1.05]]);
    // profondeur 60
    seg([[-2.1, 0, -1.2], [-2.6, 0, -1.2], [-2.1, 0, 1.2], [-2.6, 0, 1.2], [-2.47, 0, -1.2], [-2.47, 0, 1.2],
         [-2.55, 0, -1.28], [-2.39, 0, -1.12], [-2.55, 0, 1.12], [-2.39, 0, 1.28]]);
    var labels = [labelSprite('100', '#ff8a4a'), labelSprite('70', '#ff8a4a'), labelSprite('60', '#ff8a4a'), labelSprite('Ø19', '#3ec5ff')];
    labels[0].position.set(0, 0.22, 1.62);
    labels[1].position.set(2.9, 1.4, -1.05);
    labels[2].position.set(-2.85, 0.22, 0);
    labels[3].position.set(0, 2.55, -0.7);
    labels.forEach(function (l) { dims.add(l); });

    var grid = new T.GridHelper(12, 24, 0x2a4a66, 0x15222f);
    grid.position.y = -1.26;
    grid.material.transparent = true;
    scene.add(grid);

    /* --- Modes --- */
    // [opacité solide, opacité arêtes, couleur arêtes, opacité cotes, opacité grille]
    var MODES = [
      [0, 1, 0x3ec5ff, 1, 0.9],
      [1, 0.9, 0x1b222c, 0.35, 0.6],
      [1, 0, 0x1b222c, 0, 0.25],
      [1, 0.35, 0x0b0f15, 0, 0.35]
    ];
    var state = { mode: 0, solidOp: 0, edgeOp: 1, dimOp: 1, gridOp: 0.9, fade: 1, spin: 0, spinTarget: 0, scroll: 0 };
    var edgeColor = new T.Color(0x3ec5ff), edgeTarget = new T.Color(0x3ec5ff);

    function applyMaterial(mode) {
      solids.forEach(function (s) { s.material = mats[mode]; });
    }

    function setMode(m, instant) {
      if (m === state.mode && !instant) return;
      var prev = state.mode;
      state.mode = m;
      edgeTarget.setHex(MODES[m][2]);
      if (instant) {
        applyMaterial(m);
        state.solidOp = MODES[m][0]; state.edgeOp = MODES[m][1]; state.dimOp = MODES[m][3]; state.gridOp = MODES[m][4];
        edgeColor.copy(edgeTarget); state.fade = 1;
        return;
      }
      // transition : fondu sortant -> changement de matière -> fondu entrant
      state.fade = 0; state.pending = m;
      state.spinTarget += (m > prev ? 1 : -1) * Math.PI / 2;
    }

    var running = true, last = performance.now();
    visibilityWatcher(holder, function (v) { running = v; if (v) { last = performance.now(); loop(); } });

    function lerp(a, b, t) { return a + (b - a) * t; }

    function frame(now) {
      var dt = Math.min((now - last) / 1000, 0.05); last = now;
      var k = 1 - Math.pow(0.0015, dt);
      var M = MODES[state.mode];
      // gestion du fondu de matière
      if (state.pending !== undefined) {
        state.fade += dt / 0.28;
        if (state.fade >= 1) { applyMaterial(state.pending); state.pending = undefined; state.fade = 1; state.solidOp = 0; }
      }
      var solidTarget = state.pending !== undefined ? 0 : M[0];
      state.solidOp = lerp(state.solidOp, solidTarget, state.pending !== undefined ? 0.35 : k);
      state.edgeOp = lerp(state.edgeOp, M[1], k);
      state.dimOp = lerp(state.dimOp, M[3], k);
      state.gridOp = lerp(state.gridOp, M[4], k);
      edgeColor.lerp(edgeTarget, k);

      mats.forEach(function (mt) { mt.opacity = state.solidOp; mt.depthWrite = state.solidOp > 0.5; });
      edgeMat.opacity = state.edgeOp; edgeMat.color.copy(edgeColor);
      dimMat.opacity = state.dimOp;
      labels.forEach(function (l) { l.material.opacity = state.dimOp; });
      dims.visible = state.dimOp > 0.02;
      grid.material.opacity = state.gridOp;

      state.spin = lerp(state.spin, state.spinTarget, 1 - Math.pow(0.02, dt));
      var idle = opts.reduced ? 0 : Math.sin(now / 2600) * 0.18;
      group.rotation.y = -0.35 + idle + state.spin * 0.25 + state.scroll * 0.9;
      group.position.y = opts.reduced ? 0 : Math.sin(now / 1800) * 0.05;

      renderer.render(scene, camera);
    }
    function loop() {
      if (!running) return;
      frame(performance.now());
      requestAnimationFrame(loop);
    }
    function resize() {
      fit(renderer, camera, holder);
      // recul de la caméra sur les formats étroits (mobile)
      var a = camera.aspect, f = a < 1 ? 1 + (1 - a) * 0.9 : 1;
      camera.position.copy(camBase).multiplyScalar(f);
      camera.lookAt(0, 0.2, 0);
    }
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(holder); else window.addEventListener('resize', resize);

    // Capture de la carte de contraintes pour la carte "Simulation"
    function snapshotFea() {
      var save = { mode: state.mode, rot: group.rotation.y };
      setMode(3, true);
      mats.forEach(function (mt) { mt.opacity = 1; mt.depthWrite = true; });
      edgeMat.opacity = 0.35; edgeMat.color.setHex(0x0b0f15);
      dims.visible = false; grid.visible = false;
      group.rotation.y = -0.15;
      renderer.setClearColor(0x0a0e14, 1);
      renderer.render(scene, camera);
      var url = null;
      try { url = canvas.toDataURL('image/png'); } catch (e) {}
      renderer.setClearColor(0x000000, 0);
      grid.visible = true;
      setMode(save.mode, true);
      group.rotation.y = save.rot;
      frame(performance.now());
      return url;
    }

    var api = {
      setMode: setMode,
      setScroll: function (p) { state.scroll = p; },
      snapshotFea: snapshotFea
    };
    setMode(0, true);
    loop();
    return api;
  }

  window.Scene3D = webglAvailable() ? { initHero: initHero, initPipeline: initPipeline } : null;
})();
