// Aset stok DAUN RIMBUN — murni kit Sen Yapardin, modul terpisah dari assets.js.
// Pakai: import {makeDaunRimbun} from './daun-rimbun.js'; const D = makeDaunRimbun(L);
//        D.pohonRimbun({x: -1.6, z: -1.8, seed: 7});
//        D.daunRimbun({x: 1.8, y: 2.4, z: -2, variant: 1, seed: 21});   // tajuk saja
//        D.daunRimbun({x: 0.4, z: -0.6, variant: 2, seed: 5});          // semak rimbun
//        D.daunRimbun({x: 0, y: 3.1, z: -1.2, variant: 3, seed: 9});    // kanopi menjuntai
//
// Daun dibangun dari ratusan HELAI daun bentuk lancip (geometri bersama, tekstur
// urat daun painted kit) yang disusun berlapis: belakang/bawah gelap, depan/atas
// kena cahaya terang. BUKAN bola hijau, BUKAN lollipop, BUKAN blob polos —
// siluet tajuk tidak beraturan dan tiap helai terbaca dari kamera portrait.
// look.js + person.js kit dipakai apa adanya (outline tinta cokelat dari edge
// pass kit, haze/bloom/blur dari makeLook). Deterministik: seed sama = sama.

export function makeDaunRimbun(L) {
  const {THREE, scene, tex, line, brush, paint, add} = L;

  const RNG = seed => {
    let s = ((seed | 0) * 2654435761) >>> 0 || 123456789;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  };

  // ---------- tekstur helai daun: dasar pucat (ditint warna material),
  // urat tengah + urat samping tinta cokelat, sapuan brush kit ----------
  const leafTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#eef3df'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#ffffff', 26, 46, 0.5);
    brush(g, w, h, '#c9d8ae', 22, 40, 0.45);
    // belahan terang/gelap sepanjang urat tengah (daun melipat)
    g.fillStyle = 'rgba(255,255,240,0.35)';
    g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w / 2, h); g.closePath(); g.fill();
    g.fillStyle = 'rgba(70,90,50,0.16)';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, 0); g.lineTo(w / 2, h); g.lineTo(0, h); g.closePath(); g.fill();
    line(g, w / 2, h - 4, w / 2, 6, 7, 'rgba(67,41,28,0.55)');          // urat tengah
    for (let i = 0; i < 7; i++) {                                        // urat samping
      const y = h - 30 - i * 30;
      line(g, w / 2, y, w / 2 - 78, y - 44, 4, 'rgba(67,41,28,0.34)');
      line(g, w / 2, y, w / 2 + 78, y - 44, 4, 'rgba(67,41,28,0.34)');
    }
  });

  // ---------- tekstur inti tajuk: ratusan daun kecil painted + outline tinta,
  // supaya celah antar helai tetap terbaca dedaunan, bukan permukaan polos ----------
  const coreTex = (() => {
    const r = RNG(712367);
    return tex(1024, 1024, (g, w, h) => {
      g.fillStyle = '#2c5227'; g.fillRect(0, 0, w, h);
      const greens = ['#35612d', '#3f7034', '#4e7d3f', '#5d8f47', '#6da354', '#86b45e'];
      for (let i = 0; i < 520; i++) {
        const x = r() * w, y = r() * h, len = 46 + r() * 78, wid = len * (0.34 + r() * 0.16);
        const ang = r() * Math.PI * 2, c = greens[Math.min(5, (r() * r() * 6) | 0)];
        g.save(); g.translate(x, y); g.rotate(ang);
        g.beginPath();
        g.moveTo(0, len / 2);
        g.bezierCurveTo(wid, len * 0.18, wid * 0.82, -len * 0.28, 0, -len / 2);
        g.bezierCurveTo(-wid * 0.82, -len * 0.28, -wid, len * 0.18, 0, len / 2);
        g.fillStyle = c; g.fill();
        g.strokeStyle = 'rgba(43,33,28,0.55)'; g.lineWidth = 3.4; g.stroke();
        g.beginPath(); g.moveTo(0, len / 2 - 4); g.lineTo(0, -len / 2 + 6);
        g.strokeStyle = 'rgba(43,33,28,0.4)'; g.lineWidth = 2.6; g.stroke();
        g.restore();
      }
      brush(g, w, h, '#a8c47a', 40, 70, 0.16);
    }, [2, 2]);
  })();

  const barkTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#7a5330'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#8f653c', 60, 55, 0.4); brush(g, w, h, '#5d4023', 50, 45, 0.4);
    const r = RNG(99173);
    for (let i = 0; i < 64; i++) {
      const x = r() * w, y = r() * h;
      line(g, x, y, x + (r() - 0.5) * 26, y + 60 + r() * 120, 4.5, 'rgba(67,41,28,0.55)');
    }
  }, [2, 2]);

  // ---------- geometri helai daun bersama: lancip, melipat di urat tengah ----------
  function leafGeo(halfW) {
    const s = new THREE.Shape();
    s.moveTo(0, 0);
    s.bezierCurveTo(halfW, 0.16, halfW * 0.9, 0.62, 0, 1);
    s.bezierCurveTo(-halfW * 0.9, 0.62, -halfW, 0.16, 0, 0);
    const geo = new THREE.ShapeGeometry(s, 7);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, -Math.abs(x) * 0.55 + Math.sin(y * Math.PI) * 0.07);   // lipatan + lengkung
      uv.setXY(i, x / (halfW * 2) + 0.5, y);
    }
    geo.computeVertexNormals();
    return geo;
  }
  const LEAF_GEOS = [leafGeo(0.21), leafGeo(0.27), leafGeo(0.16)];        // sedang, lebar, ramping

  // ---------- palet hijau dari warna dasar (parameter color = musim/tempat) ----------
  const matCache = new Map();
  function palette(base) {
    if (matCache.has(base)) return matCache.get(base);
    const offs = [-0.1, -0.05, 0.0, 0.05, 0.11, 0.175];
    const mats = offs.map((dl, i) => {
      const c = new THREE.Color(base);
      c.offsetHSL((i - 2.5) * 0.006, i < 2 ? 0.03 : -0.02, dl);
      return paint({map: leafTex, color: '#' + c.getHexString(), side: THREE.DoubleSide});
    });
    // tekstur inti sudah berwarna hijau penuh: tint harus PUCAT, kalau gelap
    // hasil kalinya hampir hitam (cacat ronde 1)
    const coreC = new THREE.Color(base); coreC.offsetHSL(0, -0.28, 0.36);
    const core = paint({map: coreTex, color: '#' + coreC.getHexString(), flatShading: true});
    const out = {mats, core};
    matCache.set(base, out);
    return out;
  }
  const barkMat = paint({map: barkTex});
  const twigMat = paint({color: '#4a5d33'});
  const budMats = ['#f2e3b3', '#e8a2b4', '#ffffff'].map(c => paint({color: c}));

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

  // satu helai daun di posisi lokal, ujung mengarah keluar + sedikit menjuntai
  function leaf(r, pal, x, y, z, len, dirX, dirY, light) {
    const idx = Math.max(0, Math.min(5, Math.round(light * 5 + (r() - 0.5) * 1.1)));
    const m = add(LEAF_GEOS[(r() * 3) | 0], pal.mats[idx], [x, y, z],
      [(r() - 0.5) * 1.15, (r() - 0.5) * 1.5 - dirX * 0.45,
       Math.atan2(dirY, dirX) - Math.PI / 2 + (r() - 0.5) * 0.85], false);
    m.scale.setScalar(len);
    m.receiveShadow = true;
    return m;
  }

  // inti tajuk: gumpalan tidak beraturan bertekstur daun (bukan bola halus)
  function coreBlob(r, pal, x, y, z, rad, sx, sy, sz) {
    const geo = new THREE.IcosahedronGeometry(rad * 0.84, 2);
    const pos = geo.attributes.position, v = new THREE.Vector3();
    const ph1 = r() * 9, ph2 = r() * 9;
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = 1 + 0.16 * Math.sin(v.x * 5.1 + ph1) * Math.cos(v.y * 4.3 + ph2)
                  + 0.1 * Math.sin(v.z * 6.7 + ph1 * 2);
      pos.setXYZ(i, v.x * n, v.y * n, v.z * n);
    }
    geo.computeVertexNormals();
    const m = add(geo, pal.core, [x, y, z], [r() * 0.6, r() * 3, r() * 0.4]);
    m.scale.set(sx, sy, sz);
    return m;
  }

  // rumpun helai daun mengisi volume ellipsoid: kulit luar terang, dalam gelap
  function cluster(r, pal, cx, cy, cz, rx, ry, rz, count, leafLen, floorY = -Infinity) {
    for (let i = 0; i < count; i++) {
      if (i >= count * 0.52) {
        // pengisi MUKA DEPAN: daun di permukaan depan ellipsoid menghadap kamera,
        // supaya inti tidak kelihatan sebagai lubang gelap di tengah tajuk
        const th = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.94;
        const ux = Math.cos(th) * rr, uy = Math.sin(th) * rr;
        const x = cx + ux * rx, y = Math.max(floorY, cy + uy * ry);
        const z = cz + rz * Math.sqrt(Math.max(0, 1 - rr * rr)) * (0.82 + r() * 0.25);
        const light = 0.3 + 0.45 * (uy * 0.5 + 0.5) + 0.18 * (1 - rr);
        leaf(r, pal, x, y, z, leafLen * (0.8 + r() * 0.65), ux * 0.9, uy - 0.55, light);
        continue;
      }
      let dx = 0, dy = 0, dz = 0, tries = 0;
      do {                                   // arah acak, belakang dikurangi (tidak terlihat)
        const th = r() * Math.PI * 2, yy = 1 - 2 * r(), rad = Math.sqrt(Math.max(0, 1 - yy * yy));
        dx = rad * Math.cos(th); dy = yy; dz = rad * Math.sin(th);
      } while (dz < -0.45 && ++tries < 4);
      let f = 0.7 + 0.3 * Math.pow(r(), 0.55);
      f *= 1 + 0.13 * Math.sin(Math.atan2(dy, dx) * 3 + cx * 7) + (r() - 0.5) * 0.16;  // tepi tak beraturan
      const x = cx + dx * rx * f, z = cz + dz * rz * f;
      let y = cy + dy * ry * f;
      if (y < floorY) y = floorY + r() * 0.08;
      const light = 0.2 + 0.5 * (dy * 0.5 + 0.5) + 0.24 * (dz * 0.5 + 0.5);
      leaf(r, pal, x, y, z, leafLen * (0.72 + r() * 0.75), dx, dy - 0.38, light);
    }
  }

  // ---------- daunRimbun({variant, seed, color}) ----------
  // variant 1: tajuk pohon rindang lebar (origin tengah tajuk, lebar ±2,6 m)
  // variant 2: semak rimbun rendah    (origin tanah, lebar ±1,9 m, tinggi ±0,95 m)
  // variant 3: kanopi menjuntai       (origin titik gantung atas, lebar ±3,0 m,
  //                                     juntai turun 0,7–1,7 m)
  function daunRimbun(o = {}) {
    const r = RNG(o.seed ?? 7);
    const pal = palette(o.color || '#4e7d3f');
    const variant = o.variant || 1;
    return grp(o, () => {
      if (variant === 1) {
        coreBlob(r, pal, 0, 0.02, -0.08, 0.78, 1.45, 0.88, 0.82);
        coreBlob(r, pal, -0.72, -0.18, 0.05, 0.5, 1.25, 0.8, 0.8);
        coreBlob(r, pal, 0.74, -0.1, 0.02, 0.52, 1.25, 0.82, 0.8);
        coreBlob(r, pal, 0.08, 0.42, -0.05, 0.5, 1.3, 0.78, 0.78);
        cluster(r, pal, 0, 0, 0, 1.28, 0.8, 0.74, 340, 0.31);
        cluster(r, pal, -0.78, -0.3, 0.1, 0.55, 0.4, 0.42, 90, 0.27);
        cluster(r, pal, 0.8, -0.22, 0.08, 0.57, 0.42, 0.42, 90, 0.27);
      } else if (variant === 2) {
        coreBlob(r, pal, 0, 0.34, -0.05, 0.55, 1.55, 0.78, 0.95);
        coreBlob(r, pal, -0.55, 0.24, 0.08, 0.38, 1.3, 0.72, 0.85);
        coreBlob(r, pal, 0.56, 0.27, 0.04, 0.4, 1.3, 0.74, 0.85);
        cluster(r, pal, 0, 0.46, 0, 0.98, 0.5, 0.62, 330, 0.25, 0.07);
        for (let i = 0; i < 7; i++) {        // ranting kecil menyembul di kaki semak
          const x = (r() - 0.5) * 1.3;
          add(new THREE.CylinderGeometry(0.012, 0.02, 0.34, 6), twigMat,
              [x, 0.15, 0.34 + r() * 0.14], [0.5 + r() * 0.4, 0, (r() - 0.5) * 0.9], false);
        }
        for (let i = 0; i < 10; i++) {       // kuncup bunga mungil, jarang saja
          const th = r() * Math.PI * 2;
          add(new THREE.SphereGeometry(0.032, 8, 7), budMats[(r() * 3) | 0],
              [Math.cos(th) * (0.5 + r() * 0.45), 0.55 + r() * 0.34, 0.3 + r() * 0.3],
              [0, 0, 0], false);
        }
      } else {
        coreBlob(r, pal, 0, 0.16, -0.06, 0.62, 2.2, 0.62, 0.8);
        coreBlob(r, pal, -1.05, 0.05, 0.02, 0.42, 1.5, 0.66, 0.78);
        coreBlob(r, pal, 1.05, 0.08, 0, 0.44, 1.5, 0.68, 0.78);
        cluster(r, pal, 0, 0.14, 0, 1.52, 0.42, 0.58, 300, 0.28);
        const strands = 30;
        for (let i = 0; i < strands; i++) {  // juntai: sulur + daun berselang turun
          const x0 = -1.42 + (i / (strands - 1)) * 2.84 + (r() - 0.5) * 0.12;
          const z0 = (r() - 0.5) * 0.66 + 0.14;
          const len = 0.6 + Math.pow(r(), 1.4) * 0.95 + 0.3 * Math.cos(x0 * 1.6);
          const sway = (r() - 0.5) * 0.3, steps = Math.max(3, Math.round(len / 0.145));
          add(new THREE.CylinderGeometry(0.008, 0.013, len, 5), twigMat,
              [x0 + sway * 0.4, -len / 2, z0], [0, 0, sway * 0.55], false);
          for (let k = 0; k < steps; k++) {
            const t = (k + 0.6) / steps, side = k % 2 ? 1 : -1;
            const x = x0 + sway * t * t + side * 0.07, y = -len * t, z = z0 + (r() - 0.5) * 0.05;
            leaf(r, pal, x, y, z, 0.32 * (1 - t * 0.35) * (0.8 + r() * 0.45),
                 side * 0.85, -0.75, 0.42 + (1 - t) * 0.3);
            if (r() > 0.45)
              leaf(r, pal, x - side * 0.05, y - 0.05, z + 0.03, 0.26 * (1 - t * 0.3),
                   -side * 0.8, -0.85, 0.36 + (1 - t) * 0.28);
          }
        }
      }
    });
  }

  // ---------- pohonRimbun({seed, color}) — pohon utuh berbatang, origin tanah,
  // tinggi ±3,2 m, tajuk lebar ±2,7 m menaungi person kit 1,74 m ----------
  function pohonRimbun(o = {}) {
    const r = RNG(o.seed ?? 11);
    const pal = palette(o.color || '#4e7d3f');
    return grp(o, () => {
      const lean = (r() - 0.5) * 0.07;
      add(new THREE.CylinderGeometry(0.085, 0.17, 1.62, 11), barkMat, [0, 0.81, 0], [0, 0, lean]);
      for (let i = 0; i < 5; i++) {          // akar menyembul di pangkal
        const th = (i / 5) * Math.PI * 2 + r() * 0.5;
        add(new THREE.CylinderGeometry(0.028, 0.075, 0.42, 7), barkMat,
            [Math.cos(th) * 0.17, 0.07, Math.sin(th) * 0.15],
            [Math.sin(th) * 1.15, 0, -Math.cos(th) * 1.15]);
      }
      const branchEnds = [[-0.78, 2.05, 0.08], [0.8, 2.12, 0.02], [0.1, 2.3, -0.12],
                          [-0.35, 2.22, 0.22], [0.45, 2.0, 0.26]];
      for (const [ex, ey, ez] of branchEnds) {   // cabang masuk ke bawah tajuk
        const sx = -Math.sin(lean) * 1.5, sy = 1.48;
        const dx = ex - sx, dy = ey - sy, len = Math.hypot(dx, dy);
        add(new THREE.CylinderGeometry(0.032, 0.062, len, 8), barkMat,
            [(sx + ex) / 2, (sy + ey) / 2, ez / 2], [0, 0, Math.atan2(dy, dx) - Math.PI / 2]);
      }
      coreBlob(r, pal, 0, 2.42, -0.08, 0.8, 1.5, 0.9, 0.85);
      coreBlob(r, pal, -0.78, 2.18, 0.06, 0.52, 1.28, 0.82, 0.82);
      coreBlob(r, pal, 0.8, 2.26, 0.03, 0.54, 1.28, 0.84, 0.82);
      coreBlob(r, pal, 0.1, 2.82, -0.05, 0.52, 1.32, 0.8, 0.8);
      cluster(r, pal, 0, 2.42, 0, 1.34, 0.84, 0.78, 380, 0.32);
      cluster(r, pal, -0.85, 2.08, 0.12, 0.56, 0.42, 0.44, 95, 0.28);
      cluster(r, pal, 0.87, 2.16, 0.1, 0.58, 0.44, 0.44, 95, 0.28);
    });
  }

  return {daunRimbun, pohonRimbun};
}
