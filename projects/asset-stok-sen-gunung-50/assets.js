// Stok aset 3D MURNI kit Sen Yapardin — perpustakaan aset reusable buat episode cerita panjang.
// Pakai: import {makeAssets} from './assets.js'; const A = makeAssets(L);
//        A.gunung({x: 0, z: -6, variant: 2, seed: 7});  A.rumah({x: -2, z: -3, variant: 1});
// Semua aset dibangun pakai API kit (paint/box/tex/brush/line) di atas look.js + person.js
// kit apa adanya: outline tinta cokelat gelap, warna flat painted, haze/bloom/blur dari makeLook.
// TIDAK ada cone/piramida buat gunung, tidak glossy, tidak fotorealistik, tidak ada karakter baru.
// Deterministik: seed sama = hasil sama (RNG lokal per aset, bukan Math.random).
// Tiap fungsi mengembalikan THREE.Group; origin di tanah (y=0) kecuali props tangan
// (origin di titik genggaman tangan bola kit — lihat README).

export function makeAssets(L) {
  const {THREE, scene, tex, line, brush, paint, add, box} = L;

  // RNG deterministik per aset
  const RNG = seed => {
    let s = ((seed | 0) * 2654435761) >>> 0 || 123456789;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  };
  const pick = (r, arr) => arr[Math.floor(r() * arr.length) % arr.length];

  // ---------- tekstur painted kit (flat + brush + garis cokelat) ----------
  const mountainTex = tex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#96836c'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(196,175,146,0.55)';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.3, h); g.lineTo(0, h); g.closePath(); g.fill();
    g.fillStyle = 'rgba(110,94,74,0.5)';
    g.beginPath(); g.moveTo(w * 0.62, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w * 0.3, h); g.closePath(); g.fill();
    brush(g, w, h, '#b3a28a', 130, 85, 0.38); brush(g, w, h, '#7d6f5c', 110, 70, 0.36);
    brush(g, w, h, '#c9b797', 60, 55, 0.3);
    for (let i = 0; i < 15; i++) {                       // strata batu bergelombang
      const y0 = 40 + i * 66 + L.rnd() * 26;
      for (let x = -20; x < w; x += 90)
        line(g, x, y0 + Math.sin(x * 0.01 + i * 2.3) * 16, x + 90, y0 + Math.sin((x + 90) * 0.01 + i * 2.3) * 16,
             4 + L.rnd() * 5, i % 3 ? 'rgba(67,41,28,0.42)' : 'rgba(233,219,192,0.5)');
    }
    for (let i = 0; i < 46; i++) {                       // retakan + guratan lereng
      const x = L.rnd() * w, y = L.rnd() * h, len = 70 + L.rnd() * 190, dx = (L.rnd() - 0.35) * 130;
      line(g, x, y, x + dx, y + len, 3.5 + L.rnd() * 3.5, 'rgba(67,41,28,0.55)');
      if (i % 3 === 0) line(g, x + dx * 0.55, y + len * 0.55, x + dx * 0.55 + 34 + L.rnd() * 50,
                            y + len * 0.55 + 40 + L.rnd() * 60, 3, 'rgba(67,41,28,0.45)');
    }
    // TIDAK ada ijo-ijo semak di muka gunung (ditolak Baginda Raja 2026-12-22:
    // "Itu yang ijo ijo apaan" / "Jelek amat") — muka gunung dominan batu.
  }, [0.28, 0.28]);
  const hillTex = tex(1024, 512, (g, w, h) => {
    g.fillStyle = '#6f9a52'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#87b364', 110, 80, 0.4); brush(g, w, h, '#557c3e', 90, 65, 0.38);
    brush(g, w, h, '#a8c47a', 50, 50, 0.3);
    for (let i = 0; i < 9; i++) {
      const y0 = 30 + i * 56 + L.rnd() * 20;
      for (let x = -20; x < w; x += 110)
        line(g, x, y0 + Math.sin(x * 0.008 + i * 1.9) * 13, x + 110, y0 + Math.sin((x + 110) * 0.008 + i * 1.9) * 13,
             4 + L.rnd() * 4, i % 2 ? 'rgba(53,84,40,0.45)' : 'rgba(196,222,150,0.5)');
    }
    for (let i = 0; i < 90; i++) {
      const x = L.rnd() * w, y = h * 0.25 + Math.pow(L.rnd(), 0.6) * h * 0.75, r = 8 + L.rnd() * 18;
      g.fillStyle = i % 3 ? 'rgba(62,107,48,0.8)' : 'rgba(125,175,92,0.8)';
      g.beginPath(); g.ellipse(x, y, r * 1.4, r * 0.75, L.rnd() * 0.8 - 0.4, 0, 7); g.fill();
    }
  }, [0.3, 0.3]);
  const rockTex = tex(1024, 1024, (g, w, h) => {
    g.fillStyle = '#9a8a76'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#b3a28a', 120, 80, 0.4); brush(g, w, h, '#7d6f5c', 90, 65, 0.35);
    for (let i = 0; i < 20; i++) {
      const x = L.rnd() * w, y = L.rnd() * h;
      line(g, x, y, x + (L.rnd() - 0.5) * 160, y + 90 + L.rnd() * 160, 5, 'rgba(67,41,28,0.55)');
    }
  });
  const woodTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#8a6238'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#a1764a', 70, 55, 0.35); brush(g, w, h, '#6e4a26', 50, 45, 0.3);
    for (let i = 0; i <= 4; i++) line(g, 0, i * h / 4, w, i * h / 4, 6, 'rgba(67,41,28,0.6)');
    for (let i = 0; i < 30; i++) {
      const x = L.rnd() * w, y = L.rnd() * h;
      line(g, x, y, x + 60 + L.rnd() * 90, y + (L.rnd() - 0.5) * 14, 3, 'rgba(90,58,32,0.55)');
    }
  });
  const wallTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#efe2c8'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#f7ecd6', 70, 55, 0.3); brush(g, w, h, '#dccbaa', 45, 45, 0.25);
    g.fillStyle = '#c95b4a'; g.fillRect(0, h * 0.85, w, 14); line(g, 0, h * 0.85, w, h * 0.85, 4);
  });
  const thatchTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#b08b4a'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#c9a35e', 80, 60, 0.4); brush(g, w, h, '#8a6a34', 60, 50, 0.35);
    for (let i = 0; i < 700; i++) {
      const x = L.rnd() * w, y = L.rnd() * h;
      line(g, x, y, x + (L.rnd() - 0.5) * 18, y + 34 + L.rnd() * 40, 3.5,
           i % 3 ? 'rgba(122,92,44,0.7)' : 'rgba(224,192,116,0.7)');
    }
    for (let i = 1; i < 5; i++) line(g, 0, i * h / 5, w, i * h / 5, 7, 'rgba(90,64,30,0.55)');
  }, [2, 1]);
  const weaveTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#c2a05e'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      g.fillStyle = (x + y) % 2 ? 'rgba(146,110,56,0.85)' : 'rgba(214,182,112,0.85)';
      g.fillRect(x * w / 8 + 3, y * h / 8 + 3, w / 8 - 6, h / 8 - 6);
    }
    brush(g, w, h, '#a8843f', 40, 50, 0.3);
    for (let i = 0; i <= 8; i++) { line(g, i * w / 8, 0, i * w / 8, h, 4, 'rgba(90,64,30,0.6)'); line(g, 0, i * h / 8, w, i * h / 8, 4, 'rgba(90,64,30,0.6)'); }
  }, [2, 1]);
  const roadTex = tex(512, 1024, (g, w, h) => {
    g.fillStyle = '#a9835a'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#c09a68', 90, 60, 0.35); brush(g, w, h, '#8a6a44', 60, 45, 0.3);
    line(g, 14, 0, 14, h, 7); line(g, w - 14, 0, w - 14, h, 7);
    for (let y = 40; y < h; y += 90) line(g, w * 0.3, y, w * 0.7, y + 22, 4, 'rgba(107,74,44,0.45)');
    for (let i = 0; i < 60; i++) {
      const x = 30 + L.rnd() * (w - 60), y = L.rnd() * h, r = 5 + L.rnd() * 11;
      g.fillStyle = 'rgba(125,110,92,0.8)'; g.beginPath(); g.ellipse(x, y, r * 1.3, r * 0.75, 0, 0, 7); g.fill();
    }
  }, [1, 3]);
  const waterTex = tex(512, 1024, (g, w, h) => {
    g.fillStyle = '#5d9db8'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#7fb8cc', 80, 60, 0.4); brush(g, w, h, '#487e99', 60, 50, 0.35);
    for (let i = 0; i < 46; i++) {
      const x = L.rnd() * w * 0.7, y = L.rnd() * h, len = 50 + L.rnd() * 110;
      line(g, x, y, x + len, y + (L.rnd() - 0.5) * 16, 5, i % 3 ? 'rgba(230,246,250,0.75)' : 'rgba(52,100,124,0.55)');
    }
  }, [1, 3]);
  const tileTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#a8573b'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#bc6a48', 60, 55, 0.35); brush(g, w, h, '#8c4230', 45, 45, 0.3);
    for (let y = 0; y < 6; y++) {
      line(g, 0, y * h / 6, w, y * h / 6, 7, 'rgba(90,40,28,0.6)');
      for (let x = 0; x < 6; x++) line(g, (x + (y % 2) * 0.5) * w / 6, y * h / 6, (x + (y % 2) * 0.5) * w / 6, (y + 1) * h / 6, 5, 'rgba(90,40,28,0.5)');
    }
  }, [2, 2]);

  // ---------- material (cache; tint = variasi warna tanpa tekstur baru) ----------
  const matCache = new Map();
  const M = (key, params) => {
    if (!matCache.has(key)) matCache.set(key, paint(params));
    return matCache.get(key);
  };
  const col = c => M('c' + c, {color: c});
  const tint = (map, c) => M('t' + c + map.uuid.slice(0, 6), {map, color: c});
  const MAT = {
    mountain: M('mountain', {map: mountainTex}),
    mountainFar: M('mountainFar', {map: mountainTex, color: '#cbbca4'}),
    hill: M('hill', {map: hillTex}),
    rock: M('rock', {map: rockTex}),
    wood: M('wood', {map: woodTex}),
    wall: M('wall', {map: wallTex}),
    thatch: M('thatch', {map: thatchTex}),
    weave: M('weave', {map: weaveTex}),
    road: M('road', {map: roadTex}),
    water: M('water', {map: waterTex}),
    tile: M('tile', {map: tileTex}),
    trunk: col('#6e4a26'), leaf: col('#4e7d3f'), leafL: col('#6da354'), leafD: col('#3c6530'),
    pine: col('#3f7048'), pineL: col('#57875a'),
    rockD: col('#7d6f5c'), rockL: col('#b3a28a'), path: col('#d8bd8a'),
    steel: M('steel', {color: '#aeb9c6', metalness: 0.05, roughness: 0.55}),
    steelD: M('steelD', {color: '#87919e', metalness: 0.05, roughness: 0.6}),
    dark: col('#43291c'), rope: col('#b59a68'), sack: col('#c8b088'),
    clay: col('#b06a44'), clayD: col('#8f5133'), zinc: col('#9aa3a8'),
    facetL: M('facetL', {color: '#c0ab8d', side: THREE.DoubleSide}),
    facetD: M('facetD', {color: '#77664f', side: THREE.DoubleSide}),
    facetGL: M('facetGL', {color: '#87b364', side: THREE.DoubleSide}),
    facetGD: M('facetGD', {color: '#557c3e', side: THREE.DoubleSide}),
    crest: col('#d6c3a2'), cloud: col('#ffffff'),
  };

  // ---------- kerangka grup: bangun di koordinat lokal, lalu posisikan ----------
  function grp(o, build) {
    const before = new Set(scene.children);
    build();
    const g = new THREE.Group();
    for (const c of [...scene.children]) if (!before.has(c)) g.add(c);
    g.position.set(o.x || 0, o.y || 0, o.z || 0);
    g.rotation.y = o.rotY || 0;
    const s = o.scale == null ? 1 : o.scale;
    if (Array.isArray(s)) g.scale.set(...s); else g.scale.setScalar(s);
    scene.add(g);
    return g;
  }
  // primitif lokal
  const sph = (r, mat, at, sx = 1, sy = 1, sz = 1, shadow = true) => {
    const m = add(new THREE.SphereGeometry(r, 14, 11), mat, at, [0, 0, 0], shadow);
    m.scale.set(sx, sy, sz); return m;
  };
  const cyl = (r1, r2, h, mat, at, rot = [0, 0, 0], seg = 12) =>
    add(new THREE.CylinderGeometry(r1, r2, h, seg), mat, at, rot);
  const tor = (r, tube, mat, at, rot = [0, 0, 0], arc = Math.PI * 2) =>
    add(new THREE.TorusGeometry(r, tube, 10, 28, arc), mat, at, rot);
  // prisma atap (gable) — bukan cone/piramida: penampang segitiga diekstrusi memanjang
  function gable(w, h, d, mat, at, rotY = 0) {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {depth: d, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1});
    return add(geo, mat, [at[0], at[1], at[2] - d / 2], [0, rotY, 0]);
  }
  // siluet punggungan diekstrusi (gunung/bukit): profil [x,y] tidak beraturan
  function ridge(pts, depth, mat, zOff = 0) {
    const s = new THREE.Shape();
    s.moveTo(pts[0][0], -0.3);
    for (const [x, y] of pts) s.lineTo(x, y);
    s.lineTo(pts[pts.length - 1][0], -0.3); s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {depth, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 2, steps: 1});
    return add(geo, mat, [0, 0, zOff - depth]);
  }
  function facet(a, b, c, mat, z) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...a, z, ...b, z, ...c, z]), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0.5, 1]), 2));
    geo.computeVertexNormals();
    return add(geo, mat, [0, 0, 0], [0, 0, 0], false);
  }
  const heightAt = (pts, x) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
      if (x >= x1 && x <= x2) return y1 + (y2 - y1) * ((x - x1) / (x2 - x1 || 1));
    }
    return 0;
  };
  function slopeBush(x, y, z, s, r) {
    sph(0.13 * s, r() > 0.45 ? MAT.leaf : MAT.leafL, [x, y, z], 1.45, 0.72, 0.55, false);
    sph(0.09 * s, MAT.leafL, [x + 0.13 * s, y + 0.05 * s, z + 0.02], 1.3, 0.7, 0.5, false);
  }
  function slopeTree(x, y, z, s) {
    cyl(0.018 * s, 0.03 * s, 0.3 * s, MAT.trunk, [x, y + 0.13 * s, z], [0, 0, 0.08], 7);
    sph(0.17 * s, MAT.leaf, [x + 0.03 * s, y + 0.38 * s, z], 1.2, 0.9, 0.6, false);
    sph(0.12 * s, MAT.leafL, [x + 0.16 * s, y + 0.3 * s, z + 0.02], 1.15, 0.85, 0.55, false);
  }

  // ============================================================ ALAM
  // ============================================================ GUNUNG v3
  // REVISI TOTAL 2026-12-22 — v2 ditolak Baginda Raja ("Itu yang ijo ijo apaan",
  // "Jelek amat"): siluet ekstrusi pipih + gumpalan semak/pohon lollipop nempel
  // lereng. v3 = massa 3D beneran: heightfield berfaset painted (flat shading +
  // vertex color), beberapa puncak plateau membulat menyatu lewat punggungan,
  // bahu depan lebih rendah/gelap, muka dominan BATU (nol ijo-ijo di lereng;
  // pohon kecil beneran hanya 3-5 di kaki gunung). Bukan cone/piramida/segitiga:
  // puncak super-Gaussian berplateau, lembah jelas, lereng asimetris.
  // Lebar ±11,2 · dalam ±4,8 · tinggi ±4,7 (menjulang, bukan perbukitan rendah).
  const PEAKS = [
    // v1 · satu massa plateau lebar + bahu kiri/kanan + kaki depan
    [{x: -0.7, z: -0.8, h: 4.35, rx: 3.85, rz: 1.95}, {x: 0.9, z: -1.15, h: 3.7, rx: 2.2, rz: 1.5}, {x: -3.8, z: 0.1, h: 2.25, rx: 2.2, rz: 1.5},
     {x: 3.3, z: -0.3, h: 2.95, rx: 2.6, rz: 1.65}, {x: 1.9, z: 1.25, h: 0.8, rx: 2.4, rz: 1.15},
     {x: -2.4, z: 1.35, h: 0.7, rx: 2.1, rz: 1.05}],
    // v2 · punggungan panjang diagonal, puncak tertinggi agak kiri-tengah
    [{x: -4.0, z: -0.15, h: 3.1, rx: 2.3, rz: 1.6}, {x: -1.5, z: -0.85, h: 4.6, rx: 2.7, rz: 1.85},
     {x: 1.3, z: -0.55, h: 3.95, rx: 2.5, rz: 1.7}, {x: 3.9, z: 0.05, h: 2.75, rx: 2.2, rz: 1.45},
     {x: 0.2, z: 1.3, h: 0.75, rx: 2.6, rz: 1.1}, {x: -3.4, z: 1.25, h: 0.85, rx: 1.9, rz: 1.0}],
    // v3 · dua massa besar berlembah tengah jelas
    [{x: -2.85, z: -0.7, h: 4.3, rx: 3.25, rz: 1.95}, {x: 2.9, z: -0.75, h: 4.55, rx: 3.3, rz: 2.0},
     {x: -1.55, z: -1.25, h: 3.55, rx: 2.0, rz: 1.45}, {x: 4.15, z: -1.2, h: 3.6, rx: 2.05, rz: 1.45},
     {x: -4.6, z: 0.35, h: 2.0, rx: 1.9, rz: 1.35}, {x: 4.65, z: 0.3, h: 2.2, rx: 1.9, rz: 1.4},
     {x: -1.7, z: 1.35, h: 0.72, rx: 2.0, rz: 1.05}, {x: 2.0, z: 1.35, h: 0.78, rx: 2.1, rz: 1.05}],
  ];
  // value-noise deterministik (hash kisi) + fbm — guratan punggungan batu
  const hash2 = (ix, iz, seed) => {
    let n = (ix * 374761393 + iz * 668265263 + seed * 974634211) | 0;
    n = Math.imul(n ^ (n >> 13), 1274126177);
    return ((n ^ (n >> 16)) >>> 0) / 4294967296;
  };
  const vnoise = (x, z, seed) => {
    const ix = Math.floor(x), iz = Math.floor(z), fx = x - ix, fz = z - iz;
    const sx = fx * fx * (3 - 2 * fx), sz = fz * fz * (3 - 2 * fz);
    const a = hash2(ix, iz, seed), b = hash2(ix + 1, iz, seed);
    const c = hash2(ix, iz + 1, seed), d = hash2(ix + 1, iz + 1, seed);
    return a + (b - a) * sx + (c - a) * sz + (a - b - c + d) * sx * sz;
  };
  const fbm = (x, z, seed) =>
    vnoise(x, z, seed) * 0.55 + vnoise(x * 2.13 + 7.3, z * 2.13 + 3.1, seed + 5) * 0.3 +
    vnoise(x * 4.31 + 13.7, z * 4.31 + 9.2, seed + 11) * 0.15;
  const clamp01 = v => Math.min(1, Math.max(0, v));
  const sstep = (a, b, v) => { const t = clamp01((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  function mountainHeight(peaks, seed, valleyX) {
    return (x, z) => {
      let h = 0;
      for (const p of peaks) {
        const dx = (x - p.x) / p.rx, dz = (z - p.z) / p.rz;
        const d2 = dx * dx + dz * dz;
        // super-Gaussian: puncak plateau membulat, lereng turun tegas tapi melengkung
        h = Math.max(h, p.h * Math.exp(-Math.pow(d2, 1.45)));
      }
      // punggungan/guratan batu: ridged noise, kuat di massa tinggi, hilang di kaki
      const ridge = 1 - Math.abs(2 * fbm(x * 0.78 + 3.7, z * 0.62 + 8.1, seed) - 1);
      const detail = fbm(x * 1.5 + 11.2, z * 1.5 + 4.6, seed + 23) - 0.5;
      h += (ridge - 0.62) * 1.3 * sstep(0.4, 2.6, h) + detail * 0.42 * sstep(0.2, 1.8, h);
      // alur erosi vertikal di muka lereng: kanal sempit memanjang turun
      const gully = Math.pow(1 - Math.abs(2 * fbm(x * 1.45 + 17.9, z * 0.38 + 2.4, seed + 31) - 1), 3);
      h -= gully * 0.42 * sstep(0.5, 2.4, h) * sstep(-1.6, 0.6, z);
      if (valleyX != null) {           // lembah tengah v3: ukir alur dari depan ke belakang
        const g = Math.exp(-Math.pow((x - valleyX) / 0.95, 2));
        h -= g * 1.25 * sstep(2.4, 0.6, z) * sstep(0.3, 2.2, h);
      }
      // envelope: kaki menyatu tanah di semua tepi, tidak ada dinding potongan
      const env = sstep(5.65, 4.55, Math.abs(x)) * sstep(2.75, 1.75, Math.abs(z + 0.15));
      return Math.max(0, h * (0.12 + 0.88 * env) - (1 - env) * 0.25);
    };
  }
  // REVISI PEGUNUNGAN INDONESIA 2026-12-22 — katalog 50 variasi sebelumnya
  // ditolak Baginda Raja: "Pwgunungan nya khas indo ada pegetasi ino" / "Ijo" /
  // "Jngan kaya pegunungan gurum". Palet muka gunung sekarang vegetasi tropis
  // berlapis: hijau tua lembah/kaki -> hijau sedang lereng -> hijau kekuningan
  // kena cahaya di punggungan/puncak. Tanah cokelat HANYA aksen bidang sangat
  // curam (tebing kecil) + jalur. Vegetasi digambar sebagai mottling faset
  // berlapis gelap->terang (teknik daun-rimbun.js), bukan gumpalan blob ijo
  // yang dulu ditolak ("Itu yang ijo ijo apaan" / "Jelek amat").
  const VEG_RAMP = [[0, '#2f6132'], [0.24, '#40743a'], [0.48, '#558a40'], [0.72, '#74a44c'], [0.9, '#97ba5e'], [1, '#b7c876']]
    .map(([t, c]) => [t, new THREE.Color(c)]);
  const VEG_DARK = new THREE.Color('#23482a');      // rumpun hutan rapat di bayangan
  const VEG_LIT = new THREE.Color('#c4cf7d');       // tajuk kena matahari tropis
  const CLIFF = new THREE.Color('#7a6248');         // aksen tebing tanah, minoritas
  const HAZE = new THREE.Color('#d7e6cf');          // kabut putih-hijau pegunungan Indo
  function rockColor(h, ny, light, patch, pale, out) {
    const t = clamp01(h / 4.7);
    let i = 0; while (i < VEG_RAMP.length - 2 && t > VEG_RAMP[i + 1][0]) i++;
    const [t0, c0] = VEG_RAMP[i], [t1, c1] = VEG_RAMP[i + 1];
    out.copy(c0).lerp(c1, clamp01((t - t0) / (t1 - t0 || 1)));
    // mottling hutan: petak gelap/terang tajuk pohon mengikuti patch noise
    out.lerp(VEG_DARK, sstep(0.62, 0.28, patch) * 0.55);
    out.lerp(VEG_LIT, sstep(0.66, 0.92, patch) * 0.38);
    // bidang SANGAT curam saja yang jadi tebing tanah cokelat (aksen, bukan dominan)
    out.lerp(CLIFF, sstep(0.62, 0.3, ny) * 0.55);
    out.lerp(VEG_DARK, sstep(0.42, 0.05, light) * 0.5);            // membelakangi cahaya
    out.lerp(VEG_LIT, sstep(0.62, 0.95, light) * 0.42);           // menghadap cahaya
    // pita kontur vegetasi mengikuti tinggi (lapisan hutan pegunungan)
    const band = 1 + Math.sin(h * 9.5 + patch * 7.0) * 0.1;
    out.multiplyScalar(band * (0.82 + patch * 0.36));
    if (pale) out.lerp(HAZE, pale);
    return out;
  }
  function mountainMesh(peaks, seed, {pale = 0, tintCol = null, valleyX = null} = {}) {
    const heightAt = mountainHeight(peaks, seed, valleyX);
    const NX = 52, NZ = 26, X0 = -5.6, X1 = 5.6, Z0 = -2.6, Z1 = 2.2;
    const pos = [], idx = [];
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const x = X0 + (X1 - X0) * i / NX, z = Z0 + (Z1 - Z0) * j / NZ;
      pos.push(x, heightAt(x, z) - 0.06, z);
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    let geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo = geo.toNonIndexed();                       // faset datar = bidang batu painted
    geo.computeVertexNormals();
    const p = geo.getAttribute('position'), n = geo.getAttribute('normal');
    const colors = new Float32Array(p.count * 3);
    const sunDir = new THREE.Vector3(0.42, 0.78, 0.46).normalize();
    const col = new THREE.Color(), nrm = new THREE.Vector3();
    for (let f = 0; f < p.count; f += 3) {          // satu warna per faset
      const cx = (p.getX(f) + p.getX(f + 1) + p.getX(f + 2)) / 3;
      const cy = (p.getY(f) + p.getY(f + 1) + p.getY(f + 2)) / 3;
      const cz = (p.getZ(f) + p.getZ(f + 1) + p.getZ(f + 2)) / 3;
      nrm.set(n.getX(f), n.getY(f), n.getZ(f));
      const light = clamp01(nrm.dot(sunDir) * 0.5 + 0.5);
      const patch = fbm(cx * 0.8 + 21.4, cz * 0.8 + 6.9, seed + 41);
      rockColor(cy + 0.06, nrm.y, light, patch, pale, col);
      if (tintCol) col.multiply(tintCol);
      for (let k = 0; k < 3; k++) colors.set([col.r, col.g, col.b], (f + k) * 3);
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = paint({vertexColors: true, roughness: 0.95, flatShading: true});
    const mesh = add(geo, mat, [0, 0, 0]);
    return {mesh, heightAt};
  }
  // pohon kaki gunung beneran: batang miring + tajuk berlapis (bukan lollipop/blob)
  function footTree(x, z, s, r) {
    const lean = (r() - 0.5) * 0.22;
    cyl(0.04 * s, 0.07 * s, 0.66 * s, MAT.trunk, [x, 0.32 * s, z], [0, 0, lean], 8);
    const tx = x - lean * 0.6 * s;
    cyl(0.02 * s, 0.035 * s, 0.42 * s, MAT.trunk, [tx + 0.14 * s, 0.72 * s, z], [0, 0, -0.65], 7);
    cyl(0.018 * s, 0.032 * s, 0.38 * s, MAT.trunk, [tx - 0.13 * s, 0.74 * s, z], [0, 0, 0.6], 7);
    sph(0.3 * s, MAT.leafD, [tx - 0.24 * s, 0.86 * s, z], 1.3, 0.66, 1.05);
    sph(0.34 * s, MAT.leaf, [tx + 0.05 * s, 1.0 * s, z + 0.04], 1.28, 0.68, 1.05);
    sph(0.26 * s, MAT.leafD, [tx + 0.34 * s, 0.88 * s, z - 0.02], 1.22, 0.64, 1.0);
    sph(0.2 * s, MAT.leafL, [tx - 0.05 * s, 1.14 * s, z + 0.06], 1.18, 0.62, 0.95);
  }
  // gunung({variant:1|2|3, seed, lapisan:1|2, jalur:false, pohon:true, color})
  // latar jauh, taruh z -5..-7. lapisan:2 = barisan jauh lebih pucat kena haze
  // di belakang massa utama. jalur:true = jalan tanah zigzag di lereng depan.
  //
  // gunung({variasi:1..50}) — 50 variasi stok basis V1 (pilihan Baginda Raja
  // 2026-12-22: "V1, tapi bikin 50 variasi agar kalo ada eps yang pake gunung
  // lagi tidak sama itu itu aja"). Nomor 1 = basis V1 persis (variant 1, seed 7,
  // lapisan 2). Nomor 2-50 deterministik per nomor dan beda nyata di siluet
  // dulu (10 arketipe profil: plateau, dua massa berlembah, punggungan panjang,
  // tangga naik/turun, bertangga tiga, massa kiri/kanan, menjulang sempit,
  // massif lebar rendah), lalu tinggi-lebar, warna batu, lapisan haze, jalur,
  // pohon kaki, dan batu berserak. Opsi eksplisit (lapisan/jalur/pohon/color)
  // menimpa bawaan variasi; posisi/skala/rotY tetap bebas diatur scene.
  const GUNUNG_TINT = ['#ffffff', '#eef3d8', '#dcead2', '#e2efd6', '#f3ecd2',
                       '#d9ecd9', '#e8f0dc', '#eef0d4'];
  const GUNUNG_TINT_NAMA = ['hijau tropis basis', 'hijau kekuningan', 'hijau kabut',
                            'hijau muda lembah', 'hijau sawah hangat', 'hijau hutan basah',
                            'hijau punggungan', 'hijau kemarau lembut'];
  const ARKETIPE = [
    {nama: 'massa plateau lebar', peaks: PEAKS[0]},
    {nama: 'dua massa berlembah', peaks: PEAKS[2], valleyX: 0.05},
    {nama: 'punggungan panjang', peaks: PEAKS[1]},
    {nama: 'tangga naik ke kanan', peaks: [
      {x: -4.1, z: -0.2, h: 2.15, rx: 2.1, rz: 1.45}, {x: -1.5, z: -0.7, h: 3.05, rx: 2.4, rz: 1.65},
      {x: 1.2, z: -0.9, h: 3.95, rx: 2.5, rz: 1.75}, {x: 3.85, z: -0.7, h: 4.7, rx: 2.45, rz: 1.8},
      {x: -2.6, z: 1.3, h: 0.72, rx: 2.0, rz: 1.05}, {x: 2.2, z: 1.3, h: 0.8, rx: 2.2, rz: 1.1}]},
    {nama: 'tangga turun ke kanan', peaks: [
      {x: -3.85, z: -0.7, h: 4.7, rx: 2.45, rz: 1.8}, {x: -1.2, z: -0.9, h: 3.9, rx: 2.5, rz: 1.75},
      {x: 1.5, z: -0.7, h: 3.0, rx: 2.4, rz: 1.65}, {x: 4.1, z: -0.2, h: 2.1, rx: 2.1, rz: 1.45},
      {x: -2.2, z: 1.3, h: 0.8, rx: 2.2, rz: 1.1}, {x: 2.6, z: 1.3, h: 0.72, rx: 2.0, rz: 1.05}]},
    {nama: 'bertangga tiga massa', peaks: [
      {x: -3.3, z: -0.75, h: 4.45, rx: 2.9, rz: 1.85}, {x: 0.05, z: -0.95, h: 3.6, rx: 2.75, rz: 1.75},
      {x: 3.35, z: -0.6, h: 2.7, rx: 2.6, rz: 1.6}, {x: -4.5, z: 0.45, h: 1.85, rx: 1.8, rz: 1.3},
      {x: -1.4, z: 1.35, h: 0.7, rx: 2.0, rz: 1.05}, {x: 2.3, z: 1.35, h: 0.76, rx: 2.1, rz: 1.05}]},
    {nama: 'massa utama kiri', peaks: [
      {x: -2.7, z: -0.8, h: 4.9, rx: 2.55, rz: 1.85}, {x: -0.7, z: -1.2, h: 3.5, rx: 2.1, rz: 1.5},
      {x: 2.4, z: -0.35, h: 2.45, rx: 3.0, rz: 1.6}, {x: 4.35, z: 0.35, h: 1.7, rx: 1.85, rz: 1.3},
      {x: -3.9, z: 0.6, h: 1.9, rx: 1.8, rz: 1.3}, {x: 0.6, z: 1.35, h: 0.74, rx: 2.3, rz: 1.1}]},
    {nama: 'massa utama kanan', peaks: [
      {x: 2.7, z: -0.8, h: 4.9, rx: 2.55, rz: 1.85}, {x: 0.7, z: -1.2, h: 3.5, rx: 2.1, rz: 1.5},
      {x: -2.4, z: -0.35, h: 2.45, rx: 3.0, rz: 1.6}, {x: -4.35, z: 0.35, h: 1.7, rx: 1.85, rz: 1.3},
      {x: 3.9, z: 0.6, h: 1.9, rx: 1.8, rz: 1.3}, {x: -0.6, z: 1.35, h: 0.74, rx: 2.3, rz: 1.1}]},
    {nama: 'menjulang plateau sempit', peaks: [
      {x: -0.25, z: -0.85, h: 5.15, rx: 2.65, rz: 1.8}, {x: 1.35, z: -1.2, h: 4.0, rx: 2.0, rz: 1.45},
      {x: -3.55, z: -0.1, h: 2.35, rx: 2.2, rz: 1.5}, {x: 3.6, z: -0.15, h: 2.55, rx: 2.3, rz: 1.55},
      {x: -1.9, z: 1.3, h: 0.78, rx: 2.0, rz: 1.05}, {x: 2.0, z: 1.3, h: 0.72, rx: 2.0, rz: 1.05}]},
    {nama: 'massif lebar rendah', peaks: [
      {x: -1.15, z: -0.7, h: 3.15, rx: 4.35, rz: 1.95}, {x: 2.55, z: -0.85, h: 2.85, rx: 2.9, rz: 1.7},
      {x: -4.3, z: 0.25, h: 1.9, rx: 2.0, rz: 1.4}, {x: 4.45, z: 0.3, h: 2.0, rx: 1.95, rz: 1.4},
      {x: -2.2, z: 1.35, h: 0.68, rx: 2.2, rz: 1.05}, {x: 1.8, z: 1.35, h: 0.74, rx: 2.3, rz: 1.1}]},
  ];
  function gunungVariasiSpec(n) {
    n = Math.min(50, Math.max(1, Math.round(n) || 1));
    if (n === 1) return {variasi: 1, arketipe: 'basis V1 · massa plateau hijau', lapisan: 2,
                         jalur: false, warna: GUNUNG_TINT_NAMA[0], ciri: 'hutan pinus'};
    const r = RNG(7919 + n * 104729);
    const ark = ARKETIPE[(n - 1) % 10];
    const sub = Math.floor((n - 1) / 10);              // 0..4, putaran arketipe yang sama
    const hScale = [0.84, 0.97, 1.08, 0.9, 1.12][sub] * (0.96 + r() * 0.08);
    const wScale = [1.04, 0.92, 0.86, 1.1, 0.8][sub] * (0.96 + r() * 0.08);
    const geser = (r() - 0.5) * 0.9;                  // massa utama geser kiri/kanan
    const peaks = ark.peaks.map(p => ({
      x: p.x * wScale + geser + (r() - 0.5) * 0.55,
      z: p.z + (r() - 0.5) * 0.3,
      h: Math.min(5.05, p.h * hScale * (0.9 + r() * 0.2)),
      // puncak tinggi dilebarkan: jangan sampai terbaca kerucut/runcing segitiga
      rx: p.rx * wScale * (0.88 + r() * 0.24) * (p.h > 4 ? 1.22 : p.h > 3.4 ? 1.1 : 1),
      rz: p.rz * (0.9 + r() * 0.2),
    }));
    const tintIdx = (n * 7 + sub * 3) % GUNUNG_TINT.length;
    // ciri khas Indonesia bergantian per nomor (tidak ditumpuk semua):
    const CIRI = ['terasering sawah', 'air terjun', 'kawah gunung berapi',
                  'hutan pinus', 'rumpun bambu tropis'];
    const ciri = CIRI[(n + sub) % CIRI.length];
    const lapisan = n % 3 === 0 ? 1 : 2;
    const jalur = n % 4 === 1 || n % 4 === 2;
    const pohonN = (n * 3 + sub) % 7;                 // 0..6 pohon kaki
    const pohonSpots = [];
    for (let i = 0; i < pohonN; i++)
      pohonSpots.push([-4.5 + (9 * (i + 0.5)) / Math.max(1, pohonN) + (r() - 0.5) * 0.8,
                       1.95 + r() * 0.45, 0.55 + r() * 0.45]);
    return {
      variasi: n, arketipe: ark.nama, peaks,
      valleyX: ark.valleyX != null ? ark.valleyX * wScale + geser : null,
      farArk: ARKETIPE[(n + 2) % 10], pale: 0.3 + ((n * 13) % 4) * 0.09,
      tint: GUNUNG_TINT[tintIdx], warna: GUNUNG_TINT_NAMA[tintIdx],
      lapisan, jalur, jalurX: [-2.35, 0.1, 2.35][n % 3], ciri,
      pohonSpots, batuN: 5 + ((n * 5) % 10), seed: 3000 + n * 37,
    };
  }

  // ---------- vegetasi lereng kualitas daun-rimbun: helai/rumpun berlapis
  // gelap->terang mengikuti kontur, BUKAN blob/lollipop ijo ----------
  const VEG_MATS = ['#2c5227', '#35612d', '#3f7034', '#4e7d3f', '#6da354', '#93b25c'].map(c => col(c));
  function leafTuft(x, y, z, s, r) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + r() * 0.7;
      const m = sph(0.11 * s, VEG_MATS[Math.min(5, (r() * r() * 6) | 0)],
                    [x + Math.cos(a) * 0.1 * s, y + 0.05 * s + r() * 0.09 * s, z + Math.sin(a) * 0.05 * s],
                    1.9, 0.42, 0.7, false);
      m.rotation.set((r() - 0.5) * 0.5, -a, 0.5 + r() * 0.4);
    }
    sph(0.09 * s, VEG_MATS[4], [x, y + 0.13 * s, z + 0.02], 1.5, 0.55, 0.8, false);
  }
  function slopePine(x, y, z, s, r) {
    cyl(0.016 * s, 0.03 * s, 0.34 * s, MAT.trunk, [x, y + 0.16 * s, z], [0, 0, (r() - 0.5) * 0.12], 7);
    const tiers = [[0.34, 0.21], [0.52, 0.165], [0.68, 0.12]];
    tiers.forEach(([dy, rad], i) => {
      sph(rad * s, i % 2 ? MAT.pineL : MAT.pine, [x + (r() - 0.5) * 0.04 * s, y + dy * s, z], 1.35, 0.5, 1.05, false);
      sph(rad * 0.62 * s, MAT.pineL, [x + rad * 0.62 * s, y + (dy - 0.05) * s, z + 0.02], 1.3, 0.42, 0.9, false);
    });
  }
  function bambooClump(x, y, z, s, r) {
    for (let i = 0; i < 6; i++) {
      const bx = x + (r() - 0.5) * 0.3 * s, h = (0.75 + r() * 0.5) * s, lean = (r() - 0.5) * 0.24;
      cyl(0.016 * s, 0.022 * s, h, col(i % 2 ? '#7d9a4a' : '#97ad55'),
          [bx, y + h / 2, z + (r() - 0.5) * 0.12 * s], [0, 0, lean], 7);
      leafTuft(bx - lean * h * 0.8, y + h, z, 0.62 * s, r);
    }
  }
  function plantSlopeVegetation(main, r, ciri) {
    // hutan lereng bawah-tengah: pinus + rumpun daun tropis mengikuti kontur
    const pinusPadat = ciri === 'hutan pinus';
    let planted = 0;
    for (let i = 0; i < 90 && planted < (pinusPadat ? 34 : 24); i++) {
      const x = -4.9 + r() * 9.8, z = -0.9 + r() * 2.9;
      const y = main.heightAt(x, z);
      if (y < 0.32 || y > 3.15) continue;
      const s = 0.75 + r() * 0.75 - y * 0.07;
      if (r() < (pinusPadat ? 0.72 : 0.45)) slopePine(x, y - 0.03, z, s, r);
      else leafTuft(x, y, z, s * 1.15, r);
      planted++;
    }
    // semak rimbun di kaki gunung
    for (let i = 0; i < 9; i++) {
      const x = -4.8 + r() * 9.6, z = 1.85 + r() * 0.5;
      leafTuft(x, Math.max(0.02, main.heightAt(x, z)), z, 1.15 + r() * 0.8, r);
    }
    if (ciri === 'rumpun bambu tropis')
      for (const bx of [-3.9, -1.4, 1.7, 4.1]) bambooClump(bx + (r() - 0.5) * 0.6, 0.02, 2.05 + r() * 0.3, 1.05, r);
  }
  function mistBands(r) {
    const mat = new THREE.MeshBasicMaterial({color: '#f4f8ee', transparent: true, opacity: 0.3, depthWrite: false});
    for (const [y, z, w] of [[1.15, 1.35, 3.6], [2.05, 0.55, 2.9], [2.85, -0.35, 2.2]]) {
      const m = add(new THREE.SphereGeometry(1, 18, 12), mat,
                    [(r() - 0.5) * 3.4, y, z], [0, 0, 0], false);
      m.scale.set(w, 0.2, 0.55); m.castShadow = false; m.receiveShadow = false;
    }
  }
  function terraces(r) {
    // terasering sawah hijau di kaki gunung: undakan melengkung mengikuti kaki
    const cx = r() > 0.5 ? -2.1 : 2.1;
    const sawah = ['#8fbc5a', '#a9c95e', '#7cab4e', '#c2d06a'].map(c => col(c));
    for (let lvl = 0; lvl < 4; lvl++) {
      const w = 3.9 - lvl * 0.55, y = 0.1 + lvl * 0.17, z = 2.3 - lvl * 0.3;
      for (let seg = -2; seg <= 2; seg++) {
        const x = cx + seg * (w / 5);
        box(w / 5 + 0.03, 0.13, 0.36, sawah[(lvl + seg + 2) % 4],
            [x, y, z + Math.abs(seg) * 0.07], 0.03, [0, -seg * 0.1, 0]);
        box(w / 5 + 0.03, 0.05, 0.05, MAT.trunk, [x, y - 0.05, z + 0.19 + Math.abs(seg) * 0.07], 0.015, [0, -seg * 0.1, 0]);
      }
    }
  }
  function waterfall(main, r) {
    const x0 = [-2.6, -0.6, 1.5, 3.1][(r() * 4) | 0];
    const pts = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20, z = -0.75 + t * 2.85, x = x0 + Math.sin(t * 5.2) * 0.22;
      pts.push(new THREE.Vector3(x, Math.max(0.06, main.heightAt(x, z)) + 0.05, z));
    }
    const fallMat = new THREE.MeshBasicMaterial({color: '#eaf6f8', transparent: true, opacity: 0.92});
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.075, 7), fallMat);
    tube.castShadow = false; scene.add(tube);
    const tube2 = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(
      pts.map(p => new THREE.Vector3(p.x + 0.13, p.y, p.z))), 60, 0.04, 6),
      new THREE.MeshBasicMaterial({color: '#bfe0ea', transparent: true, opacity: 0.85}));
    tube2.castShadow = false; scene.add(tube2);
    const base = pts[pts.length - 1];
    const pond = add(new THREE.CircleGeometry(0.55, 20), col('#6fa8b8'), [base.x, 0.045, base.z + 0.35], [-Math.PI / 2, 0, 0], false);
    pond.scale.set(1.35, 0.8, 1);
    for (let i = 0; i < 6; i++)
      sph(0.09 + r() * 0.07, MAT.cloud, [base.x + (r() - 0.5) * 0.55, 0.09, base.z + 0.12 + r() * 0.25], 1.5, 0.5, 0.9, false);
  }
  function crater(cfg, main, r) {
    // kawah kecil gunung berapi di puncak tertinggi: bibir membulat, bukan runcing
    const top = cfg.peaks.reduce((a, b) => (b.h > a.h ? b : a));
    const y = main.heightAt(top.x, top.z);
    const rim = tor(0.52, 0.17, col('#5d6b3f'), [top.x, y + 0.02, top.z], [Math.PI / 2, 0, 0]);
    rim.scale.set(1.25, 0.85, 0.5);
    const bowl = add(new THREE.CircleGeometry(0.5, 22), col('#3c4a33'),
                     [top.x, y + 0.07, top.z], [-Math.PI / 2, 0, 0], false);
    bowl.scale.set(1.25, 0.85, 1);
    const smokeMat = new THREE.MeshBasicMaterial({color: '#f6f8f2', transparent: true, opacity: 0.25, depthWrite: false});
    for (let i = 0; i < 3; i++) {
      const m = add(new THREE.SphereGeometry(0.3 + i * 0.14, 14, 10), smokeMat,
                    [top.x + 0.22 * i, y + 0.42 + i * 0.3, top.z - 0.08 * i], [0, 0, 0], false);
      m.scale.set(1.45, 0.55, 0.8); m.castShadow = false;
    }
  }
  function buildGunung(o, cfg) {
    const r = cfg.r;
    return grp(o, () => {
      if (cfg.farPeaks) {
        const far = mountainMesh(cfg.farPeaks, cfg.seed + 101,
                                 {pale: cfg.pale ?? 0.42, tintCol: cfg.tintCol, valleyX: cfg.farValleyX ?? null});
        far.mesh.position.set(cfg.farX ?? -1.1, 0.55, -2.6);
        const fs = cfg.farScale ?? [1.14, 1.13];
        far.mesh.scale.set(fs[0], fs[1], 1);
      }
      const main = mountainMesh(cfg.peaks, cfg.seed,
                                {tintCol: cfg.tintCol, valleyX: cfg.valleyX ?? null});
      plantSlopeVegetation(main, r, cfg.ciri);
      if (cfg.ciri === 'terasering sawah') terraces(r);
      else if (cfg.ciri === 'air terjun') waterfall(main, r);
      else if (cfg.ciri === 'kawah gunung berapi') crater(cfg, main, r);
      // kabut lembah dari lapisan jauh pucat kehijauan (mistBands piringan dihapus: outline-nya terbaca UFO)
      // batu berserak di kaki depan: menyambungkan massa ke tanah
      for (let i = 0; i < cfg.batuN; i++) {
        const x = -4.6 + r() * 9.2, z = 1.75 + r() * 0.55, s = 0.14 + r() * 0.22;
        const rock = add(new THREE.DodecahedronGeometry(s, 0),
                         i % 2 ? MAT.rockD : MAT.rockL, [x, s * 0.42, z], [r() * 0.8, r() * 3, r() * 0.6]);
        rock.scale.set(1.3, 0.75, 1);
      }
      cfg.plantTrees(r);                // sedikit saja, hanya di kaki/lembah depan
      if (cfg.jalurX != null) {         // jalur zigzag menempel permukaan lereng depan
        const pts = [];
        for (let i = 0; i <= 24; i++) {
          const t = i / 24, x = cfg.jalurX + Math.sin(t * Math.PI * 3.2) * 0.55, z = 2.05 - t * 2.5;
          pts.push(new THREE.Vector3(x, main.heightAt(x, z) + 0.045, z));
        }
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 72, 0.055, 7), MAT.path);
        tube.castShadow = false; tube.receiveShadow = true; scene.add(tube);
      }
    });
  }
  function gunung(o = {}) {
    if (o.variasi != null) {
      const n = Math.min(50, Math.max(1, Math.round(o.variasi) || 1));
      if (n === 1) {                    // basis V1 persis seperti preview v3 baris v1
        const {variasi, ...rest} = o;
        return gunung({variant: 1, seed: 7, lapisan: 2, ...rest});
      }
      const spec = gunungVariasiSpec(n);
      const r = RNG(spec.seed);
      const lapisan = o.lapisan ?? spec.lapisan;
      const jalur = o.jalur ?? spec.jalur;
      const farR = RNG(spec.seed + 555);
      const farPeaks = lapisan > 1 ? spec.farArk.peaks.map(p => ({
        x: p.x * 0.98 + (farR() - 0.5) * 0.5, z: p.z + (farR() - 0.5) * 0.25,
        h: p.h * (0.92 + farR() * 0.16), rx: p.rx * (0.92 + farR() * 0.16), rz: p.rz,
      })) : null;
      return buildGunung(o, {
        r, seed: spec.seed, peaks: spec.peaks, valleyX: spec.valleyX,
        farPeaks, farValleyX: spec.farArk.valleyX ?? null, pale: spec.pale,
        farX: -1.1 + ((n * 11) % 5 - 2) * 0.45, farScale: [1.08, 0.97],
        tintCol: new THREE.Color(o.color || spec.tint),
        batuN: spec.batuN, jalurX: jalur ? spec.jalurX : null, ciri: spec.ciri,
        plantTrees: rr => {
          if (o.pohon === false) return;
          for (const [x, z, s] of spec.pohonSpots) footTree(x, z, s, rr);
        },
      });
    }
    const r = RNG(o.seed ?? 7);
    const seed = (o.seed ?? 7) | 0;
    const v = ((o.variant || 1) - 1 + 3) % 3;
    const jitter = peaks => peaks.map(p => ({
      ...p, x: p.x + (r() - 0.5) * 0.35, z: p.z + (r() - 0.5) * 0.22,
      h: p.h * (0.94 + r() * 0.12), rx: p.rx * (0.94 + r() * 0.12),
    }));
    const tintCol = o.color ? new THREE.Color(o.color) : null;
    const farPeaks = (o.lapisan || 1) > 1 ? jitter(PEAKS[(v + 1) % 3]) : null;
    const peaks = jitter(PEAKS[v]);
    return buildGunung(o, {
      r, seed, peaks, valleyX: v === 2 ? 0.05 : null,
      farPeaks, farValleyX: v === 1 ? 0.1 : null, pale: 0.42, tintCol,
      batuN: 8, jalurX: o.jalur ? 2.35 : null, ciri: o.ciri || (v === 2 ? 'air terjun' : 'hutan pinus'),
      plantTrees: rr => {
        if (o.pohon === false) return;
        const spots = [[-4.15, 2.05], [-2.5, 2.25], [0.55, 2.3], [3.1, 2.15], [4.5, 1.95]];
        for (const [x, z] of spots) if (rr() > 0.18) footTree(x + (rr() - 0.5) * 0.5, z, 0.62 + rr() * 0.34, rr);
      },
    });
  }
  function smoothProfile(ctrl, r, jitter = 0.07) {
    const c = ctrl.map(([x, y], i) =>
      [x, y + (i === 0 || i === ctrl.length - 1 ? 0 : (r() - 0.5) * 2 * jitter)]);
    const pts = [];
    for (let i = 0; i < c.length - 1; i++) {
      const [x1, y1] = c[i], [x2, y2] = c[i + 1];
      const n = Math.max(4, Math.round((x2 - x1) / 0.14));
      for (let j = 0; j < n; j++) {
        const t = j / n, k = (1 - Math.cos(Math.PI * t)) / 2;
        pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * k]);
      }
    }
    pts.push(c[c.length - 1]);
    return pts;
  }
  function ridgeDecor(pts, r, {facetL, facetD, crestMat, bushes = 14, trees = 6, path = false,
                               facets = true, contours = false}) {
    const FZ = 0.03;
    if (contours) {                                      // garis strata mengikuti lereng
      for (const [k, mat, rad] of [[0.78, MAT.rockD, 0.02], [0.58, MAT.crest, 0.018], [0.38, MAT.rockD, 0.02]]) {
        const cp = pts.filter((_, i) => i % 3 === 0 || i === pts.length - 1)
                      .map(([x, y]) => new THREE.Vector3(x, Math.max(0.22, y * k), FZ + 0.012));
        const tube = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cp, false, 'catmullrom', 0.1), 120, rad, 6), mat);
        tube.castShadow = false; tube.receiveShadow = true; scene.add(tube);
      }
    }
    for (let i = 1; facets && i < pts.length - 1; i++) { // facet terang/gelap tiap puncak
      const [x, y] = pts[i];
      if (y >= pts[i - 1][1] && y >= pts[i + 1][1] && y > 1.6) {
        facet([x, y - 0.05], [pts[i - 1][0], pts[i - 1][1]], [x - 0.35, Math.max(0.55, y * 0.38)], facetL, FZ);
        facet([x, y - 0.05], [pts[i + 1][0], pts[i + 1][1]], [x + 0.35, Math.max(0.55, y * 0.38)], facetD, FZ);
      }
    }
    const crestPts = pts.map(([x, y]) => new THREE.Vector3(x, y - 0.03, FZ + 0.015));
    const crest = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(crestPts, false, 'catmullrom', 0.08), 140, 0.032, 7), crestMat);
    crest.castShadow = false; crest.receiveShadow = true; scene.add(crest);
    if (path) {                                          // jalur tanah zigzag naik satu lereng
      const px = 1.7 + r() * 1.2;
      let [ax, ay] = [px, 0.3];
      for (let i = 0; i < 4; i++) {
        const bx = px + (i % 2 ? -0.35 : 0.4), by = ay + 0.3;
        box(Math.hypot(bx - ax, by - ay), 0.075, 0.03, MAT.path, [(ax + bx) / 2, (ay + by) / 2, FZ + 0.01],
            0.03, [0, 0, Math.atan2(by - ay, bx - ax)]);
        [ax, ay] = [bx, by];
      }
    }
    for (let i = 0; i < bushes; i++) {
      const x = -4.9 + r() * 9.8, top = heightAt(pts, x);
      if (top > 0.9) slopeBush(x, top * (0.38 + r() * 0.34), FZ + 0.03, 0.8 + r() * 0.5, r);
    }
    for (let i = 0; i < trees; i++) {
      const x = -4.8 + r() * 9.6, top = heightAt(pts, x);
      if (top > 1.2) slopeTree(x, top * (0.45 + r() * 0.25), FZ + 0.04, 0.75 + r() * 0.4);
    }
  }
  // bukit({seed, color}) — punggungan hijau rendah lebar ±9, tinggi ±1,6, buat latar tengah.
  function bukit(o = {}) {
    const r = RNG(o.seed ?? 11);
    const base = [[-4.6, 0.35], [-3.9, 0.95], [-3.45, 1.08], [-2.8, 0.78], [-2.05, 1.35], [-1.65, 1.42],
                  [-1.0, 0.95], [-0.3, 1.18], [0.45, 0.88], [1.15, 1.45], [1.6, 1.38], [2.3, 0.95],
                  [3.05, 1.22], [3.6, 0.85], [4.25, 1.05], [4.6, 0.45]];
    const pts = base.map(([x, y]) => [x, y * (0.9 + r() * 0.25)]);
    return grp(o, () => {
      ridge(pts, 0.8, o.color ? tint(hillTex, o.color) : MAT.hill, 0);
      ridgeDecor(pts, r, {facetL: MAT.facetGL, facetD: MAT.facetGD, crestMat: MAT.leafL,
                          bushes: 10, trees: 5, path: false});
    });
  }
  // tebing({seed, tinggi:3.3}) — dinding batu tumpuk + bahu gunung di belakangnya,
  // terbaca satu dinding gunung. Muka tebing menghadap +z (ke kamera/aktor).
  function tebing(o = {}) {
    const r = RNG(o.seed ?? 5);
    const H = o.tinggi || 3.3;
    return grp(o, () => {
      const rows = Math.max(3, Math.round(H / 0.82));
      for (let i = 0; i < rows; i++) {
        const k = i / rows, w = 1.55 - k * 0.55 + r() * 0.15;
        box(w, 0.92, 1.05 - k * 0.2, i % 3 === 1 ? MAT.rockL : MAT.rock,
            [(r() - 0.5) * 0.22 + k * 0.3, 0.46 + i * 0.8, -0.55 - k * 0.14], 0.1, [0, r() * 0.7, (r() - 0.5) * 0.16]);
        if (i % 2 === 0)
          box(0.62, 0.58, 0.75, MAT.rock, [-w / 2 + 0.12, 0.32 + i * 0.8, -0.3], 0.08, [0, r() * 0.8, (r() - 0.5) * 0.24]);
      }
      // bahu batu miring naik ke belakang, tekstur gunung sama (z di belakang muka tebing)
      for (const [x, y, z, w, h, d, ry, rz] of [
        [0.55, H * 0.36, -1.3, 1.7, H * 0.72, 0.9, 0.35, 0.1], [0.95, H * 0.52, -2.1, 1.9, H * 0.94, 0.95, 0.5, -0.06],
        [1.3, H * 0.66, -3.0, 2.1, H * 1.14, 1.0, 0.42, 0.08], [0.25, H * 0.24, -1.65, 1.15, H * 0.46, 0.85, -0.3, 0.16],
      ]) box(w, h, d, MAT.mountain, [x, y, z], 0.14, [0, ry, rz]);
      slopeBush(0.75, H * 0.78, -1.85, 0.9, r); slopeBush(1.15, H * 0.96, -2.7, 1, r);
      box(0.34, 0.5, 0.12, MAT.rockL, [-0.52, 1.28, 0.02], 0.05, [0, 0.3, 0.15]);   // takik bekas pukulan
      for (let i = 0; i < 9; i++) {                                                  // puing kaki tebing
        const s = 0.1 + r() * 0.12;
        box(s * 1.5, s, s * 1.2, i % 2 ? MAT.rockD : MAT.rockL,
            [-0.75 + r() * 1.5, s / 2, 0.35 + r() * 0.45], 0.03, [0, r() * 3, 0]);
      }
    });
  }
  // batuBesar({seed, color}) — bongkahan ±1,1 m, setengah tertanam.
  function batuBesar(o = {}) {
    const r = RNG(o.seed ?? 3);
    return grp(o, () => {
      const m = add(new THREE.DodecahedronGeometry(0.58, 0), o.color ? tint(rockTex, o.color) : MAT.rock,
                    [0, 0.34, 0], [r() * 0.7, r() * 3, r() * 0.5]);
      m.scale.set(1.25, 0.85, 0.95);
      const m2 = add(new THREE.DodecahedronGeometry(0.3, 0), MAT.rockL, [0.55, 0.16, 0.28], [0.4, r() * 3, 0.2]);
      m2.scale.set(1.2, 0.8, 0.9);
      slopeBush(-0.42, 0.62, 0.18, 0.85, r);
    });
  }
  // batuKecil({seed, jumlah:9, sebar:1.4}) — kerikil/batu berserak di tanah.
  function batuKecil(o = {}) {
    const r = RNG(o.seed ?? 9);
    const n = o.jumlah || 9, sebar = o.sebar || 1.4;
    return grp(o, () => {
      for (let i = 0; i < n; i++) {
        const s = 0.07 + r() * 0.13;
        const m = add(new THREE.DodecahedronGeometry(s, 0), i % 3 ? MAT.rockL : MAT.rockD,
                      [(r() - 0.5) * sebar * 2, s * 0.45, (r() - 0.5) * sebar * 1.2], [r(), r() * 3, r()]);
        m.scale.set(1.3, 0.7, 1);
      }
    });
  }
  function canopyTree(o, {trunkH, trunkR, blobs, lean = 0}) {
    const r = RNG(o.seed ?? 13);
    return grp(o, () => {
      cyl(trunkR * 0.62, trunkR, trunkH, MAT.trunk, [0, trunkH / 2, 0], [0, 0, lean], 10);
      cyl(trunkR * 0.4, trunkR * 0.55, trunkH * 0.55, MAT.trunk,
          [trunkH * 0.16, trunkH * 0.82, 0], [0, 0, -0.62], 8);                    // cabang miring
      const topX = -Math.sin(lean) * trunkH;
      for (const [dx, dy, rad, light] of blobs)
        sph(rad * (0.92 + r() * 0.16), light ? MAT.leafL : (o.color ? col(o.color) : MAT.leaf),
            [topX + dx, trunkH + dy, (r() - 0.5) * 0.14], 1.15, 0.85, 0.9);
    });
  }
  // pohonRindang({seed, color}) — tinggi ±2,9 m, tajuk lebar.
  const pohonRindang = (o = {}) => canopyTree(o, {trunkH: 1.35, trunkR: 0.13, lean: 0.05,
    blobs: [[0, 0.42, 0.62, 0], [-0.48, 0.14, 0.46, 0], [0.48, 0.18, 0.48, 1], [0.06, 0.82, 0.48, 1], [-0.2, 0.55, 0.4, 0]]});
  // pohonKurus({seed, color}) — batang tinggi ramping, tajuk kecil di atas (±3,1 m).
  const pohonKurus = (o = {}) => canopyTree(o, {trunkH: 2.15, trunkR: 0.075, lean: -0.06,
    blobs: [[0, 0.3, 0.42, 0], [-0.3, 0.08, 0.3, 1], [0.3, 0.12, 0.32, 0], [0.02, 0.62, 0.34, 1]]});
  // pohonPinus({seed}) — tingkat daun pipih bertumpuk mengecil ke atas (±3,2 m), tanpa cone.
  function pohonPinus(o = {}) {
    const r = RNG(o.seed ?? 17);
    return grp(o, () => {
      cyl(0.055, 0.1, 1.15, MAT.trunk, [0, 0.57, 0], [0, 0, 0.03], 9);
      const tiers = [[1.05, 0.62], [1.5, 0.52], [1.92, 0.42], [2.3, 0.32], [2.62, 0.22]];
      tiers.forEach(([y, rad], i) => {
        sph(rad, i % 2 ? MAT.pineL : MAT.pine, [(r() - 0.5) * 0.07, y, 0], 1.25, 0.52, 1.0);
        sph(rad * 0.62, MAT.pineL, [rad * 0.55, y - 0.1, 0.08], 1.2, 0.4, 0.9);
        sph(rad * 0.58, MAT.pine, [-rad * 0.58, y - 0.08, -0.05], 1.2, 0.4, 0.9);
      });
      sph(0.13, MAT.pineL, [0, 2.88, 0], 1, 1.25, 1);
    });
  }
  // semak({seed, color}) — rumpun daun ±0,55 m.
  function semak(o = {}) {
    const r = RNG(o.seed ?? 19);
    return grp(o, () => {
      const base = o.color ? col(o.color) : MAT.leaf;
      sph(0.34, base, [0, 0.26, 0], 1.3, 0.78, 0.95);
      sph(0.25, MAT.leafL, [0.32, 0.2, 0.1], 1.25, 0.75, 0.9);
      sph(0.23, base, [-0.33, 0.18, -0.04], 1.2, 0.72, 0.9);
      sph(0.19, MAT.leafL, [0.05, 0.44, -0.06], 1.2, 0.8, 0.9);
      for (let i = 0; i < 5; i++)                                                  // bunga kecil
        sph(0.035, col(pick(r, ['#e86a8a', '#f2c14e', '#ffffff'])),
            [(r() - 0.5) * 0.75, 0.3 + r() * 0.28, 0.24 + r() * 0.1], 1, 1, 1, false);
    });
  }
  // rumput({seed, jumlah:14, sebar:1.2, color}) — rumpun helai rumput painted.
  function rumput(o = {}) {
    const r = RNG(o.seed ?? 23);
    const n = o.jumlah || 14, sebar = o.sebar || 1.2;
    const mat = o.color ? col(o.color) : MAT.leafL;
    return grp(o, () => {
      for (let i = 0; i < n; i++) {
        const x = (r() - 0.5) * sebar * 2, z = (r() - 0.5) * sebar * 1.1, h = 0.2 + r() * 0.22;
        for (let k = -1; k <= 1; k++)
          cyl(0.004, 0.016, h, k ? mat : MAT.leaf, [x + k * 0.035, h / 2, z], [k * 0.16, 0, k * 0.3], 5);
      }
    });
  }
  // awan({seed}) — gumpalan putih pipih; taruh y 3..4,5, z jauh. Origin tengah awan.
  function awan(o = {}) {
    const r = RNG(o.seed ?? 29);
    return grp(o, () => {
      for (const [dx, dy, rad] of [[0, 0, 0.36], [0.38, -0.05, 0.27], [-0.38, -0.04, 0.26], [0.14, 0.14, 0.28], [-0.16, 0.1, 0.24]])
        sph(rad * (0.92 + r() * 0.18), MAT.cloud, [dx, dy, (r() - 0.5) * 0.1], 1.5, 0.55, 0.5, false);
    });
  }
  // jembatan({seed, panjang:2.6}) — jembatan kayu melengkung ringan + pagar tali/kayu.
  function jembatan(o = {}) {
    const r = RNG(o.seed ?? 31);
    const len = o.panjang || 2.6;
    return grp(o, () => {
      const planks = 9;
      for (let i = 0; i < planks; i++) {
        const k = i / (planks - 1), x = (k - 0.5) * len, y = 0.32 + Math.sin(k * Math.PI) * 0.3;
        box(len / planks + 0.03, 0.07, 0.95, MAT.wood, [x, y, 0], 0.02, [0, 0, Math.cos(k * Math.PI) * 0.34]);
      }
      for (const side of [-0.44, 0.44]) {
        for (let i = 0; i <= 4; i++) {
          const k = i / 4, x = (k - 0.5) * len, y = 0.32 + Math.sin(k * Math.PI) * 0.3;
          cyl(0.032, 0.04, 0.56, MAT.trunk, [x, y + 0.27, side], [0, 0, (r() - 0.5) * 0.06], 8);
        }
        for (let i = 0; i < 4; i++) {
          const k1 = i / 4, k2 = (i + 1) / 4;
          const x1 = (k1 - 0.5) * len, y1 = 0.94 + Math.sin(k1 * Math.PI) * 0.3;
          const x2 = (k2 - 0.5) * len, y2 = 0.94 + Math.sin(k2 * Math.PI) * 0.3;
          cyl(0.028, 0.028, Math.hypot(x2 - x1, y2 - y1) + 0.05, MAT.wood,
              [(x1 + x2) / 2, (y1 + y2) / 2 - 0.04, side], [0, 0, Math.PI / 2 - Math.atan2(y2 - y1, x2 - x1)], 8);
          cyl(0.02, 0.02, Math.hypot(x2 - x1, y2 - y1) + 0.04, MAT.wood,
              [(x1 + x2) / 2, (y1 + y2) / 2 - 0.34, side], [0, 0, Math.PI / 2 - Math.atan2(y2 - y1, x2 - x1)], 8);
        }
      }
      for (const sx of [-1, 1]) for (const sz of [-0.38, 0.38])
        cyl(0.05, 0.065, 0.55, MAT.trunk, [sx * (len / 2 - 0.15), 0.16, sz], [0, 0, sx * 0.1], 8);
    });
  }
  // sungai({seed, panjang:7, lebar:1.5, jembatan:true}) — aliran air + tepi batu;
  // aliran memanjang sumbu z, jembatan melintang sumbu x di tengah.
  function sungai(o = {}) {
    const r = RNG(o.seed ?? 37);
    const len = o.panjang || 7, w = o.lebar || 1.5;
    return grp(o, () => {
      add(new THREE.PlaneGeometry(w, len), MAT.water, [0, 0.03, 0], [-Math.PI / 2, 0, 0], false);
      add(new THREE.PlaneGeometry(w + 0.55, len), MAT.path, [0, 0.012, 0], [-Math.PI / 2, 0, 0], false);
      for (let i = 0; i < 22; i++) {
        const side = i % 2 ? 1 : -1, s = 0.09 + r() * 0.15;
        const m = add(new THREE.DodecahedronGeometry(s, 0), i % 3 ? MAT.rockL : MAT.rockD,
                      [side * (w / 2 + 0.1 + r() * 0.22), s * 0.4, (r() - 0.5) * len], [r(), r() * 3, r()]);
        m.scale.set(1.3, 0.7, 1);
      }
      if (o.jembatan !== false) jembatan({seed: (o.seed ?? 37) + 1, panjang: w + 1.5});
    });
  }

  // ============================================================ DESA
  function windowUnit(x, y, z, lit) {
    box(0.34, 0.42, 0.05, MAT.wood, [x, y, z], 0.015);
    const pane = lit
      ? new THREE.MeshBasicMaterial({color: '#ffd98a', toneMapped: false})
      : col('#7fa8b8');
    box(0.26, 0.34, 0.03, pane, [x, y, z + 0.02], 0.01);
    box(0.035, 0.34, 0.035, MAT.wood, [x, y, z + 0.035], 0.008);
    box(0.26, 0.035, 0.035, MAT.wood, [x, y, z + 0.035], 0.008);
  }
  // rumah({variant:1|2|3, seed, color:dinding, atap:warna, jendelaNyala:false})
  // v1 genteng merah + teras, v2 atap seng miring satu sisi, v3 atap jerami tinggi.
  // Badan ±1,7×1,25×1,4 m, total tinggi ±2,1 m. Muka rumah menghadap +z.
  function rumah(o = {}) {
    const r = RNG(o.seed ?? 41);
    const v = ((o.variant || 1) - 1 + 3) % 3 + 1;
    const wallMat = o.color ? tint(wallTex, o.color) : MAT.wall;
    return grp(o, () => {
      box(1.7, 1.25, 1.4, wallMat, [0, 0.625, 0], 0.03);
      box(1.78, 0.14, 1.48, MAT.rockL, [0, 0.07, 0], 0.03);                        // fondasi batu
      if (v === 1) {
        gable(2.05, 0.72, 1.75, o.atap ? tint(tileTex, o.atap) : MAT.tile, [0, 1.25, 0]);
        box(0.09, 0.09, 1.8, MAT.dark, [0, 1.99, 0], 0.03);                        // bubungan
        for (const sx of [-0.72, 0.72]) cyl(0.04, 0.05, 1.02, MAT.trunk, [sx, 0.51, 0.98], [0, 0, 0], 8);
        box(1.85, 0.07, 0.62, MAT.tile, [0, 1.06, 0.88], 0.02, [0.32, 0, 0]);      // atap teras
      } else if (v === 2) {
        box(2.0, 0.08, 1.85, o.atap ? col(o.atap) : MAT.zinc, [0, 1.52, 0], 0.02, [0.24, 0, 0]);
        for (let i = -3; i <= 3; i++)
          box(0.045, 0.045, 1.85, MAT.steelD, [i * 0.27, 1.55, 0], 0.015, [0.24, 0, 0]); // alur seng
        box(1.7, 0.34, 0.06, wallMat, [0, 1.4, -0.67], 0.02);
      } else {
        gable(2.15, 1.0, 1.85, o.atap ? tint(thatchTex, o.atap) : MAT.thatch, [0, 1.22, 0]);
        cyl(0.07, 0.07, 1.9, MAT.rope, [0, 2.24, 0], [Math.PI / 2, 0, 0], 9);      // ikatan bubungan jerami
      }
      box(0.42, 0.85, 0.06, MAT.wood, [-0.42, 0.5, 0.71], 0.02);                   // pintu
      sph(0.035, MAT.dark, [-0.27, 0.52, 0.76], 1, 1, 1, false);
      windowUnit(0.45, 0.82, 0.71, o.jendelaNyala);
      if (v !== 2) windowUnit(-0.45, 0.95, 0.71, false);
      if (r() > 0.4) {                                                             // cerobong kecil
        box(0.2, 0.5, 0.2, MAT.rock, [0.58, v === 3 ? 1.95 : 1.78, -0.3], 0.03);
        box(0.28, 0.08, 0.28, MAT.rockD, [0.58, v === 3 ? 2.22 : 2.05, -0.3], 0.02);
      }
    });
  }
  // gubuk({seed}) — dinding anyaman bambu, atap jerami besar, tiang penyangga. ±1,5 m lebar.
  function gubuk(o = {}) {
    return grp(o, () => {
      box(1.35, 0.95, 1.15, MAT.weave, [0, 0.55, 0], 0.03);
      for (const [sx, sz] of [[-0.72, 0.62], [0.72, 0.62], [-0.72, -0.62], [0.72, -0.62]])
        cyl(0.045, 0.055, 1.25, MAT.trunk, [sx, 0.62, sz], [0, 0, sx * 0.04], 8);
      gable(1.95, 0.78, 1.7, MAT.thatch, [0, 1.12, 0]);
      cyl(0.06, 0.06, 1.75, MAT.rope, [0, 1.92, 0], [Math.PI / 2, 0, 0], 9);
      box(0.4, 0.72, 0.05, MAT.dark, [0.18, 0.46, 0.59], 0.02);                    // lubang pintu gelap
      box(0.44, 0.76, 0.04, MAT.wood, [-0.38, 0.48, 0.6], 0.02, [0, 0.5, 0]);      // daun pintu terbuka
    });
  }
  // sumur({seed}) — bibir batu, tiang + atap kecil, ember gantung. Tinggi ±1,7 m.
  function sumur(o = {}) {
    const r = RNG(o.seed ?? 43);
    return grp(o, () => {
      cyl(0.42, 0.48, 0.62, MAT.rock, [0, 0.31, 0], [0, 0, 0], 16);
      tor(0.42, 0.07, MAT.rockL, [0, 0.64, 0], [Math.PI / 2, 0, 0]);
      const water = add(new THREE.CircleGeometry(0.38, 20), col('#3d6e84'), [0, 0.5, 0], [-Math.PI / 2, 0, 0], false);
      water.receiveShadow = true;
      for (const sx of [-0.52, 0.52]) cyl(0.04, 0.05, 1.55, MAT.trunk, [sx, 0.78, 0], [0, 0, sx * 0.05], 8);
      cyl(0.035, 0.035, 1.15, MAT.wood, [0, 1.42, 0], [0, 0, Math.PI / 2], 8);     // palang putar
      gable(1.35, 0.42, 0.95, MAT.thatch, [0, 1.58, 0]);
      cyl(0.012, 0.012, 0.55, MAT.rope, [0, 1.15, 0], [0, 0, 0], 6);              // tali ember
      cyl(0.13, 0.1, 0.2, MAT.wood, [0, 0.78, 0], [0, 0, 0], 12);
      tor(0.12, 0.016, MAT.dark, [0, 0.9, 0], [0, 0, 0], Math.PI);
      for (let i = 0; i < 5; i++) {
        const s = 0.08 + r() * 0.07;
        const m = add(new THREE.DodecahedronGeometry(s, 0), MAT.rockL,
                      [Math.cos(i * 1.7) * 0.62, s * 0.4, Math.sin(i * 1.7) * 0.62], [r(), r() * 3, r()]);
        m.scale.set(1.3, 0.7, 1);
      }
    });
  }
  // pagar({seed, panjang:2.4}) — pagar kayu desa, tiang agak miring alami. Tinggi ±0,85 m.
  function pagar(o = {}) {
    const r = RNG(o.seed ?? 47);
    const len = o.panjang || 2.4, n = Math.max(2, Math.round(len / 0.6));
    return grp(o, () => {
      for (let i = 0; i <= n; i++) {
        const x = -len / 2 + (i / n) * len, h = 0.8 + r() * 0.12;
        cyl(0.04, 0.05, h, MAT.trunk, [x, h / 2, (r() - 0.5) * 0.04], [0, 0, (r() - 0.5) * 0.09], 8);
        sph(0.055, MAT.wood, [x, h + 0.02, 0], 1, 0.8, 1, false);
      }
      for (const y of [0.34, 0.66])
        box(len + 0.15, 0.09, 0.045, MAT.wood, [0, y, 0.055], 0.02, [0, 0, (r() - 0.5) * 0.02]);
    });
  }
  // jalanTanah({panjang:8, lebar:1.5}) — strip jalan tanah memanjang sumbu z.
  function jalanTanah(o = {}) {
    return grp(o, () => {
      add(new THREE.PlaneGeometry(o.lebar || 1.5, o.panjang || 8), MAT.road, [0, 0.015, 0], [-Math.PI / 2, 0, 0], false);
    });
  }
  // papanNama({teks:'', color}) — papan kayu di tiang, teks bisa diganti (kosong = papan polos).
  function papanNama(o = {}) {
    return grp(o, () => {
      cyl(0.035, 0.045, 1.6, MAT.trunk, [0, 0.8, -0.07], [0, 0, 0.02], 8);
      const boardTex = tex(1024, 360, (g, w, h) => {
        g.fillStyle = o.color || '#7a5330'; g.fillRect(0, 0, w, h);
        brush(g, w, h, '#8f653c', 40, 70, 0.4);
        if (o.teks) {
          g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff3d6';
          const size = o.teks.length > 9 ? 108 : 150;
          g.font = `900 ${size}px "Arial Rounded MT Bold", "Nunito", "Arial Black", "Segoe UI Black", "DejaVu Sans", sans-serif`;
          g.fillText(o.teks, w / 2, h / 2 + 6);
        }
        line(g, 10, 10, w - 10, 10, 11); line(g, w - 10, 10, w - 10, h - 10, 13);
        line(g, w - 10, h - 10, 10, h - 10, 13); line(g, 10, h - 10, 10, 10, 10);
      });
      box(0.98, 0.36, 0.05, paint({map: boardTex}), [0, 1.62, 0.02], 0.015, [0, 0, -0.015]);
    });
  }
  // tiangLampu({nyala:true}) — tiang kayu + lentera menyala hangat. Tinggi ±2,3 m.
  function tiangLampu(o = {}) {
    return grp(o, () => {
      cyl(0.045, 0.065, 2.25, MAT.trunk, [0, 1.12, 0], [0, 0, 0.015], 9);
      cyl(0.03, 0.03, 0.62, MAT.trunk, [0.26, 2.18, 0], [0, 0, Math.PI / 2 - 0.12], 8);
      cyl(0.012, 0.012, 0.18, MAT.dark, [0.52, 2.1, 0], [0, 0, 0], 6);
      box(0.24, 0.3, 0.24, MAT.dark, [0.52, 1.86, 0], 0.02);
      const glow = o.nyala === false ? col('#7fa8b8')
        : new THREE.MeshBasicMaterial({color: '#ffce7a', toneMapped: false});
      box(0.18, 0.23, 0.18, glow, [0.52, 1.86, 0], 0.015);
      gable(0.36, 0.14, 0.36, MAT.tile, [0.52, 2.02, 0]);
      sph(0.16, MAT.rockL, [0, 0.07, 0], 1.3, 0.55, 1.3);
    });
  }
  // gerobak({seed, muatan:true}) — gerobak dorong kayu roda dua + karung muatan.
  function gerobak(o = {}) {
    const r = RNG(o.seed ?? 53);
    return grp(o, () => {
      box(1.15, 0.09, 0.72, MAT.wood, [0, 0.52, 0], 0.02);                         // alas bak
      for (const sz of [-0.34, 0.34]) box(1.15, 0.34, 0.05, MAT.wood, [0, 0.72, sz], 0.02);
      for (const sx of [-0.56, 0.56]) box(0.05, 0.34, 0.72, MAT.wood, [sx, 0.72, 0], 0.02);
      for (const sz of [-0.42, 0.42]) {                                            // roda
        tor(0.3, 0.045, MAT.trunk, [0.08, 0.32, sz]);
        cyl(0.07, 0.07, 0.07, MAT.wood, [0.08, 0.32, sz], [Math.PI / 2, 0, 0], 10);
        for (let i = 0; i < 4; i++)
          cyl(0.022, 0.022, 0.56, MAT.wood, [0.08, 0.32, sz], [0, 0, i * Math.PI / 4], 6);
      }
      cyl(0.035, 0.035, 0.9, MAT.dark, [0.08, 0.32, 0], [Math.PI / 2, 0, 0], 8);   // as roda
      for (const sz of [-0.26, 0.26]) {                                            // gagang dorong + kaki
        cyl(0.03, 0.035, 0.95, MAT.trunk, [-0.95, 0.62, sz], [0, 0, Math.PI / 2 - 0.28], 8);
        cyl(0.03, 0.04, 0.5, MAT.trunk, [-0.42, 0.25, sz], [0, 0, 0.12], 8);
      }
      if (o.muatan !== false) {
        sph(0.3, MAT.sack, [-0.22, 0.82, 0.05], 1.15, 0.85, 0.95);
        sph(0.26, tint(weaveTex, '#e8dcc0'), [0.3, 0.8, -0.08], 1.1, 0.85, 0.95);
        cyl(0.07, 0.1, 0.16, MAT.sack, [-0.22, 1.08, 0.05], [0, 0, 0.25], 8);
      }
    });
  }
  // kayuBakar({seed}) — tumpukan batang kayu bakar ±1,1 m lebar.
  function kayuBakar(o = {}) {
    const r = RNG(o.seed ?? 59);
    return grp(o, () => {
      const rows = [5, 4, 3];
      rows.forEach((n, row) => {
        for (let i = 0; i < n; i++) {
          const x = (i - (n - 1) / 2) * 0.21 + (r() - 0.5) * 0.03;
          const y = 0.11 + row * 0.19, len = 0.85 + r() * 0.2;
          cyl(0.095, 0.105, len, MAT.trunk, [x, y, (r() - 0.5) * 0.06], [Math.PI / 2, 0, (r() - 0.5) * 0.05], 10);
          const cap = add(new THREE.CircleGeometry(0.088, 12), col('#e3c98f'), [x, y, len / 2 + 0.005], [0, 0, 0], false);
          tor(0.05, 0.012, MAT.wood, [x, y, len / 2 + 0.012]);
        }
      });
    });
  }
  // gentong({color}) — gentong tanah liat ±0,85 m + tutup kayu.
  function gentong(o = {}) {
    return grp(o, () => {
      const pts = [[0.01, 0], [0.3, 0.02], [0.42, 0.22], [0.46, 0.48], [0.38, 0.72], [0.27, 0.82], [0.3, 0.88]]
        .map(([x, y]) => new THREE.Vector2(x, y));
      add(new THREE.LatheGeometry(pts, 22), o.color ? col(o.color) : MAT.clay, [0, 0, 0]);
      tor(0.44, 0.035, MAT.clayD, [0, 0.48, 0], [Math.PI / 2, 0, 0]);
      cyl(0.31, 0.31, 0.05, MAT.wood, [0, 0.9, 0], [0, 0, 0.04], 18);
      sph(0.05, MAT.dark, [0, 0.96, 0], 1, 0.8, 1, false);
    });
  }
  // ember({color}) — ember seng/kayu ±0,34 m + gagang.
  function ember(o = {}) {
    return grp(o, () => {
      cyl(0.19, 0.145, 0.34, o.color ? col(o.color) : MAT.zinc, [0, 0.17, 0], [0, 0, 0], 16);
      tor(0.19, 0.02, MAT.steelD, [0, 0.35, 0], [Math.PI / 2, 0, 0]);
      tor(0.155, 0.014, MAT.steelD, [0, 0.17, 0], [Math.PI / 2, 0, 0]);
      const water = add(new THREE.CircleGeometry(0.175, 18), col('#5d9db8'), [0, 0.31, 0], [-Math.PI / 2, 0, 0], false);
      tor(0.185, 0.014, MAT.dark, [0, 0.36, 0], [0, 0, 0.12], Math.PI);
    });
  }

  // ============================================================ PROPS TANGAN/KERJA
  // Origin props genggam = titik tangan bola kit memegang gagang; gagang naik +y.
  // Ukuran relatif person kit (tinggi 1,74 m): palu 0,55 · pahat 0,34 · kapak 0,62 ·
  // cangkul 0,95 · sekop 1,0 — tangan bola kit radius ±0,05 m, gagang Ø 0,035–0,045 m.
  // palu() — palu godam kecil buat memukul batu/pahat.
  function palu(o = {}) {
    return grp(o, () => {
      cyl(0.017, 0.021, 0.5, MAT.wood, [0, 0.25, 0], [0, 0, 0], 10);
      box(0.22, 0.105, 0.105, MAT.steel, [0, 0.52, 0], 0.02);
      box(0.05, 0.12, 0.12, MAT.steelD, [0.12, 0.52, 0], 0.015);
      box(0.05, 0.12, 0.12, MAT.steelD, [-0.12, 0.52, 0], 0.015);
    });
  }
  // pahat() — pahat baja, origin di tengah; putar rotZ ±1,25 buat nempel tebing.
  function pahat(o = {}) {
    return grp(o, () => {
      cyl(0.017, 0.027, 0.34, MAT.steel, [0, 0, 0], [0, 0, 0], 8);
      cyl(0.03, 0.03, 0.05, MAT.steelD, [0, 0.18, 0], [0, 0, 0], 8);
    });
  }
  // kapak() — kapak belah kayu, mata baja melengkung.
  function kapak(o = {}) {
    return grp(o, () => {
      cyl(0.019, 0.024, 0.62, MAT.wood, [0, 0.31, 0], [0, 0, 0.03], 10);
      const s = new THREE.Shape();
      s.moveTo(-0.03, 0.11); s.quadraticCurveTo(0.16, 0.13, 0.2, 0.01);
      s.quadraticCurveTo(0.21, -0.08, 0.15, -0.13); s.quadraticCurveTo(0.06, -0.09, -0.03, -0.08);
      s.closePath();
      const blade = add(new THREE.ExtrudeGeometry(s, {depth: 0.045, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1}),
                        MAT.steel, [0, 0.56, -0.022]);
      box(0.09, 0.13, 0.07, MAT.steelD, [-0.045, 0.56, 0], 0.015);
    });
  }
  // cangkul() — cangkul kebun, mata lebar miring di ujung gagang panjang.
  function cangkul(o = {}) {
    return grp(o, () => {
      cyl(0.02, 0.025, 0.95, MAT.wood, [0, 0.475, 0], [0, 0, 0], 10);
      cyl(0.045, 0.045, 0.09, MAT.steelD, [0, 0.93, 0], [0, 0, 0], 10);
      box(0.3, 0.035, 0.24, MAT.steel, [0.1, 0.99, 0], 0.012, [0, 0, -0.5]);
      box(0.3, 0.03, 0.05, MAT.steelD, [0.22, 0.92, 0], 0.01, [0, 0, -0.5]);
    });
  }
  // sekop() — sekop tanah, daun baja membulat + gagang D.
  function sekop(o = {}) {
    return grp(o, () => {
      cyl(0.02, 0.024, 0.78, MAT.wood, [0, 0.52, 0], [0, 0, 0], 10);
      tor(0.075, 0.02, MAT.wood, [0, 0.97, 0], [0, 0, 0], Math.PI);
      cyl(0.02, 0.02, 0.15, MAT.wood, [0, 0.9, 0], [0, 0, Math.PI / 2], 8);
      const s = new THREE.Shape();
      s.moveTo(-0.13, 0.16); s.lineTo(0.13, 0.16); s.quadraticCurveTo(0.15, -0.08, 0, -0.2);
      s.quadraticCurveTo(-0.15, -0.08, -0.13, 0.16);
      add(new THREE.ExtrudeGeometry(s, {depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 1}),
          MAT.steel, [0, 0.16, -0.015], [0.1, 0, 0]);
      cyl(0.035, 0.04, 0.12, MAT.steelD, [0, 0.18, 0], [0, 0, 0], 9);
    });
  }
  // keranjang({isi:true}) — keranjang anyaman ±0,45 m + gagang lengkung; origin dasar.
  function keranjang(o = {}) {
    const r = RNG(o.seed ?? 61);
    return grp(o, () => {
      cyl(0.27, 0.19, 0.36, MAT.weave, [0, 0.18, 0], [0, 0, 0], 18);
      tor(0.27, 0.028, MAT.rope, [0, 0.37, 0], [Math.PI / 2, 0, 0]);
      tor(0.24, 0.02, MAT.rope, [0, 0.42, 0], [0, 0, 0.06], Math.PI);
      if (o.isi !== false)
        for (let i = 0; i < 6; i++)
          sph(0.075, col(pick(r, ['#d96f32', '#c95b4a', '#7fae4c', '#e8b84b'])),
              [Math.cos(i * 1.15) * 0.13, 0.4 + (i % 2) * 0.05, Math.sin(i * 1.15) * 0.13], 1, 0.92, 1);
    });
  }
  // karung({color}) — karung goni terisi, leher terikat. Tinggi ±0,72 m, origin dasar.
  function karung(o = {}) {
    return grp(o, () => {
      sph(0.36, o.color ? col(o.color) : MAT.sack, [0, 0.28, 0], 1.08, 0.84, 0.95);
      cyl(0.08, 0.14, 0.16, o.color ? col(o.color) : MAT.sack, [0.02, 0.56, 0], [0, 0, 0.22], 10);
      tor(0.1, 0.022, MAT.rope, [0, 0.5, 0], [Math.PI / 2, 0, 0.1]);
      box(0.3, 0.2, 0.03, tint(weaveTex, '#f0e2c4'), [0, 0.32, 0.3], 0.01, [0.12, 0, 0.04]); // label tambalan
    });
  }
  // tali() — gulungan tali tambang melingkar bertumpuk, origin dasar.
  function tali(o = {}) {
    return grp(o, () => {
      tor(0.24, 0.05, MAT.rope, [0, 0.05, 0], [Math.PI / 2, 0, 0]);
      tor(0.21, 0.048, MAT.rope, [0.015, 0.13, -0.01], [Math.PI / 2, 0, 0.15]);
      tor(0.17, 0.045, MAT.rope, [-0.01, 0.21, 0.01], [Math.PI / 2, 0, -0.1]);
      const tail = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.22, 0.16, 0.1), new THREE.Vector3(0.42, 0.07, 0.24),
          new THREE.Vector3(0.62, 0.035, 0.16), new THREE.Vector3(0.78, 0.035, 0.3)]), 24, 0.032, 8), MAT.rope);
      tail.castShadow = true; tail.receiveShadow = true; scene.add(tail);
    });
  }

  return {
    // alam
    gunung, bukit, tebing, batuBesar, batuKecil, pohonRindang, pohonKurus, pohonPinus,
    // info 50 variasi gunung: {variasi, arketipe, lapisan, jalur, warna}
    gunungVariasiInfo: n => { const s = gunungVariasiSpec(n);
      return {variasi: s.variasi, arketipe: s.arketipe, lapisan: s.lapisan, jalur: s.jalur, warna: s.warna, ciri: s.ciri}; },
    semak, rumput, awan, sungai, jembatan,
    // desa
    rumah, gubuk, sumur, pagar, jalanTanah, papanNama, tiangLampu, gerobak, kayuBakar,
    gentong, ember,
    // props
    palu, pahat, kapak, cangkul, sekop, keranjang, karung, tali,
    // bahan mentah buat aset episode spesifik (tetap gaya kit)
    MAT, textures: {mountainTex, hillTex, rockTex, woodTex, wallTex, thatchTex, weaveTex, roadTex, waterTex, tileTex},
  };
}
