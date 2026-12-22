// Aset stok 100 DAUN / TANAMAN khas Indonesia — murni kit Sen Yapardin.
// Perintah Baginda Raja 2026-12-22: "Daun variasi dari smeua daun yang ada
// minimal 100", "Kaya daun singkng, kelapa, rumput ilalang kaya gitu",
// "Tanaman rambat juga".
//
// Pakai: import {makeDaun100} from './daun-100.js'; const T = makeDaun100(L);
//        T.tanaman({nama: 'singkong', x: -1.5, z: -2, seed: 7});
//        T.tanaman({nomor: 2, x: 2, z: -3, seed: 3});          // kelapa
//        T.tanaman({nama: 'sirih', mode: 'pagar', x: 0, z: -1.5});
//        T.daftarTanaman();  // [{nomor, nama, kelompok, bentuk, daun, tinggi}]
//
// Tiap tanaman bentuk daunnya sesuai spesiesnya: singkong menjari 7, kelapa
// pelepah menyirip panjang melengkung, ilalang rumpun daun pita + bunga putih
// berbulu, pisang lebar sobek, pakis menyirip halus, talas hati lebar, dst.
// BUKAN satu daun diganti warna. Daun berlapis gelap belakang/bawah ke terang
// depan/atas, siluet tidak beraturan, BUKAN bola hijau/lollipop/blob.
// Kelompok rambat (81-100) benar merambat: sulur + daun sepanjang batang
// rambat, mode 'dinding' | 'pagar' | 'pohon' | 'tanah' bisa diganti per panggilan.
// look.js + person.js kit apa adanya (outline tinta cokelat edge pass kit,
// haze/bloom/blur makeLook). Deterministik: seed sama = hasil sama.
// Semua geometri satu tanaman digabung jadi 2-3 mesh (vertex color), jadi
// 100 tanaman dalam satu scene katalog tetap ringan dirender GitHub Actions.

// [nama, kelompok, bentuk, daun, warna daun, tinggi alami m, lebar alami m, opsi]
// bentuk: pohon|palem|pisang|pepaya|semak|rumpun|roset|bambu|pakis|talas|
//         jagung|padi|tebu|kamboja|anggrek|air|bakau|rambat
// daun:   oval|lebar|hati|menjari|menjariLebar|belah3|pita|jarum|sobek|
//         bergerigi|monstera|pedang|bulat|kipas|lonjong|kecil|majemuk|
//         menyirip|pakis|variegata
// opsi:   buah:[warna,jenis] jenis bola|cluster|gantung|polong|besar|tandan
//         bunga:warna, payung, kerucut, akarGantung, tingkat, batangPucat,
//         mode (rambat), plume, bulir, tongkol, buahBatang, dll.
export const DAUN100 = [
  // 1-10 ikonik desa
  ['Singkong','ikonik desa','rumpun','menjari','#3f7a34',1.9,1.5,{batang:5}],
  ['Kelapa','ikonik desa','palem','menyirip','#4a8a3c',7,4.6,{buah:['#7a9a3a','cluster']}],
  ['Ilalang','ikonik desa','rumpun','pita','#8ab84e',1.6,1.4,{plume:true,batang:11}],
  ['Pisang','ikonik desa','pisang','sobek','#57a047',3.4,3.2,{buah:['#e8c93a','tandan']}],
  ['Bambu','ikonik desa','bambu','kecil','#5d9a44',6,2.6,{}],
  ['Pakis','ikonik desa','pakis','pakis','#3e7d3a',1.1,1.7,{}],
  ['Talas','ikonik desa','talas','hati','#4c8a4a',1.2,1.6,{}],
  ['Jagung','ikonik desa','jagung','pita','#5da244',2.2,1.3,{tongkol:true}],
  ['Padi','ikonik desa','padi','pita','#8ab84e',1.1,1.2,{bulir:true}],
  ['Tebu','ikonik desa','tebu','pita','#6da854',3,1.8,{}],
  // 11-26 pohon hutan / peneduh
  ['Pepaya','pohon','pepaya','menjariLebar','#4e9040',3.5,2.4,{buah:['#e8912d','batang']}],
  ['Beringin','pohon','pohon','lebar','#356b30',6,5.4,{akarGantung:true}],
  ['Jati','pohon','pohon','lebar','#5d8a3e',7,3.6,{}],
  ['Mahoni','pohon','pohon','majemuk','#3c7434',6.5,3.8,{buah:['#8a6a42','gantung']}],
  ['Pinus','pohon','pohon','jarum','#2f6b3e',7,3,{kerucut:true}],
  ['Cemara','pohon','pohon','jarum','#35704a',6,2.2,{kerucut:true,rapat:true}],
  ['Akasia','pohon','pohon','majemuk','#6da34a',5,4.4,{payung:true,bunga:'#f2d24b'}],
  ['Trembesi','pohon','pohon','majemuk','#3f7d38',5.5,6,{payung:true}],
  ['Flamboyan','pohon','pohon','majemuk','#4c8a3c',5,5,{payung:true,bunga:'#e2483a'}],
  ['Ketapang','pohon','pohon','lebar','#4a8540',6,4.2,{tingkat:true,buah:['#7a9a4a','bola']}],
  ['Waru','pohon','pohon','hati','#55883e',5,3.8,{bunga:'#f2c93a'}],
  ['Randu','pohon','pohon','menjari','#5d9448',7,3.6,{buah:['#cbb98a','gantung']}],
  ['Sengon','pohon','pohon','majemuk','#6fa854',7,3.4,{}],
  ['Eukaliptus','pohon','pohon','lonjong','#6f9a7a',7,3,{batangPucat:true}],
  ['Asam Jawa','pohon','pohon','majemuk','#4c8440',6,4.6,{buah:['#8a5a34','polong']}],
  ['Bungur','pohon','pohon','oval','#3e7a36',5.5,3.8,{bunga:'#c86ab8'}],
  // 27-44 pohon buah
  ['Mangga','buah','pohon','lonjong','#35703a',6,4.6,{buah:['#e8a83a','bola']}],
  ['Rambutan','buah','pohon','majemuk','#2f6b34',5.5,4.2,{buah:['#d93a2e','cluster']}],
  ['Durian','buah','pohon','lonjong','#3a7340',7,4,{buah:['#8a9a3a','duri']}],
  ['Nangka','buah','pohon','lebar','#2e6630',6,4,{buah:['#7a9a3a','besarBatang']}],
  ['Jambu Biji','buah','pohon','oval','#4c8a44',4,3.4,{buah:['#a8c46a','bola']}],
  ['Jambu Air','buah','pohon','lonjong','#3c7a3c',5,3.8,{buah:['#e86a8a','lonceng']}],
  ['Jeruk','buah','pohon','oval','#2f7038',3.5,3,{buah:['#f08a1d','bola']}],
  ['Belimbing','buah','pohon','majemuk','#4a8a3e',4.5,3.4,{buah:['#e8d24b','bintang']}],
  ['Sawo','buah','pohon','lonjong','#356b34',5.5,3.8,{buah:['#9a6a3e','bola']}],
  ['Alpukat','buah','pohon','lebar','#2e6636',6,4.2,{buah:['#4a7a34','bola']}],
  ['Kelengkeng','buah','pohon','majemuk','#3a743c',5.5,4,{buah:['#b88a52','cluster']}],
  ['Sirsak','buah','pohon','lonjong','#3f7d3a',4.5,3.4,{buah:['#6da34a','duri']}],
  ['Sukun','buah','pohon','menjariLebar','#35703a',6,4.4,{buah:['#8ab84e','bola']}],
  ['Melinjo','buah','pohon','oval','#2f6b38',6,3.6,{buah:['#d94a3a','cluster']}],
  ['Petai','buah','pohon','majemuk','#4c8a42',7,4.4,{buah:['#6da34a','polongPanjang']}],
  ['Manggis','buah','pohon','oval','#2a5f30',5.5,3.6,{buah:['#6a2e5a','bola']}],
  ['Bunga Liar','buah','semak','oval','#5d9a46',0.9,1.3,{bunga:'#f2c93a',bungaBanyak:true}],
  ['Jamblang','buah','pohon','lonjong','#336e3a',6,4,{buah:['#4a2e5e','cluster']}],
  // 45-54 palem & pantai
  ['Sawit','palem pantai','palem','menyirip','#3f7d34',7,5,{buah:['#e86a1d','tandanBulat'],kasar:true}],
  ['Aren','palem pantai','palem','menyirip','#4a8540',7,4.8,{ijuk:true,buah:['#5a7a3a','cluster']}],
  ['Lontar','palem pantai','palem','kipas','#5d9a4a',7,4.4,{buah:['#4a3a5e','cluster']}],
  ['Nipah','palem pantai','palem','menyirip','#3e7d3e',3.5,4.6,{tanpaBatang:true,buah:['#8a6a42','tandanBulat']}],
  ['Pinang','palem pantai','palem','menyirip','#57a047',7,3.4,{ramping:true,buah:['#e86a2d','cluster']}],
  ['Palem Raja','palem pantai','palem','menyirip','#4c9448',6.5,4,{botol:true}],
  ['Sagu','palem pantai','palem','menyirip','#457f3a',5,5,{rumpunPalem:true}],
  ['Pandan','palem pantai','roset','pedang','#4a8a4e',2.2,2.2,{spiral:true,buah:['#e86a3a','bola']}],
  ['Bakau','palem pantai','bakau','oval','#3a7a44',4.5,3.8,{buah:['#7ab84e','polong']}],
  ['Salak','palem pantai','palem','menyirip','#3c7a36',3,4.2,{tanpaBatang:true,buah:['#8a4a2e','cluster'],duriPelepah:true}],
  // 55-80 kebun, semak, bunga, air
  ['Kopi','kebun','semak','oval','#2e6634',2.2,1.9,{buah:['#d93a2e','cluster'],batang:1}],
  ['Teh','kebun','semak','bergerigi','#3c7a3a',1.1,1.8,{pangkas:true}],
  ['Karet','kebun','pohon','belah3','#4a8a42',7,3.6,{sadap:true}],
  ['Kakao','kebun','pohon','lebar','#3a743c',4,3.2,{buah:['#e8912d','besarBatang']}],
  ['Cengkeh','kebun','pohon','lonjong','#2f6b34',6,3.8,{bunga:'#d94a4a'}],
  ['Pala','kebun','pohon','lonjong','#356e38',6,3.8,{buah:['#e8c93a','bola']}],
  ['Jahe','kebun','rumpun','pita','#57a047',0.9,1.1,{batang:7,lebarPita:2}],
  ['Kunyit','kebun','rumpun','lebar','#6db84e',1,1.2,{batang:5,daunBesar:true}],
  ['Serai','kebun','rumpun','pita','#7ab84e',1.1,1.2,{batang:12}],
  ['Nanas','kebun','roset','pedang','#5d9a52',1,1.2,{nanas:true}],
  ['Rumput Liar','kebun','rumpun','pita','#6da34a',0.8,1.3,{batang:16,biji:true}],
  ['Tembakau','kebun','semak','lebar','#5da24e',1.6,1.4,{batang:1,daunBesar:true,bunga:'#e8a2c4'}],
  ['Cabai','kebun','semak','oval','#3f8a3c',1,1.1,{buah:['#e02e22','kecil'],batang:3}],
  ['Tomat','kebun','semak','bergerigi','#4c9448',1.2,1.2,{buah:['#e83a2e','bola'],batang:3}],
  ['Terong','kebun','semak','lebar','#4a7a44',1.1,1.2,{buah:['#6a3a8a','lonjong'],batang:3}],
  ['Kembang Sepatu','bunga','semak','bergerigi','#35703a',1.8,1.7,{bunga:'#e02e3a',bungaBesar:true,batang:3}],
  ['Melati','bunga','semak','oval','#3c7a3e',1.2,1.4,{bunga:'#ffffff',bungaBanyak:true,batang:4}],
  ['Kamboja','bunga','kamboja','lonjong','#4c8a4a',3,2.6,{bunga:'#fff3d6'}],
  ['Bougenville','bunga','semak','oval','#3a743c',1.8,1.9,{bunga:'#e84a9a',bungaBanyak:true,batang:3}],
  ['Mawar','bunga','semak','bergerigi','#2f6b38',1.1,1.2,{bunga:'#d92638',batang:4}],
  ['Kenanga','bunga','pohon','lonjong','#3e7a3a',6,3.2,{bunga:'#e8d24b',juntai:true}],
  ['Anggrek','bunga','anggrek','lebar','#4a8a52',1.1,1,{bunga:'#c86ab8'}],
  ['Lidah Mertua','bunga','roset','variegata','#3f7a4a',0.9,0.9,{pedangTegak:true}],
  ['Monstera','bunga','semak','monstera','#2e6b3e',1.3,1.6,{batang:4,daunBesar:true}],
  ['Teratai','air','air','bulat','#3f8a4e',0.5,1.9,{bunga:'#f2a2c4',bungaBesar:true}],
  ['Eceng Gondok','air','air','lebar','#57a04e',0.6,1.4,{bunga:'#a27ad9',eceng:true}],
  // 81-100 tanaman rambat
  ['Sirih','rambat','rambat','hati','#2e7a3a',2.6,2,{mode:'dinding'}],
  ['Sirih Gading','rambat','rambat','variegata','#4c9448',2.6,2,{mode:'dinding'}],
  ['Labu','rambat','rambat','menjariLebar','#4c9440',1,3.2,{mode:'tanah',buah:['#e8912d','besar'],bunga:'#f2c93a'}],
  ['Kacang Panjang','rambat','rambat','belah3','#57a047',2.4,2.2,{mode:'pagar',buah:['#6db84e','polongPanjang'],bunga:'#a27ad9'}],
  ['Mentimun','rambat','rambat','menjariLebar','#4a8a3e',2.2,2.2,{mode:'pagar',buah:['#5da24e','lonjong'],bunga:'#f2d24b'}],
  ['Anggur','rambat','rambat','menjariLebar','#3f7d38',2.4,2.6,{mode:'pagar',buah:['#5e2e7a','cluster'],batangTebal:true}],
  ['Markisa','rambat','rambat','belah3','#35703a',2.6,2.2,{mode:'dinding',buah:['#6a2e5a','bola'],bunga:'#e8e3f2'}],
  ['Bunga Kertas Rambat','rambat','rambat','oval','#3a743c',2.6,2.4,{mode:'pagar',bunga:'#e84a9a',bungaBanyak:true}],
  ['Ivy','rambat','rambat','menjari','#2f6b3a',2.6,2,{mode:'dinding',daunKecil:true}],
  ['Monstera Rambat','rambat','rambat','monstera','#2e6b3e',2.8,1.8,{mode:'pohon'}],
  ['Ubi Jalar','rambat','rambat','hati','#4c9448',0.7,3,{mode:'tanah',bunga:'#c4a2e8'}],
  ['Pare','rambat','rambat','menjari','#57a047',2.4,2.2,{mode:'pagar',buah:['#7ab84e','lonjong'],bunga:'#f2d24b'}],
  ['Gambas','rambat','rambat','menjariLebar','#4a8a42',2.4,2.2,{mode:'pagar',buah:['#5d9a4a','polongPanjang'],bunga:'#f2d24b'}],
  ['Kacang Koro','rambat','rambat','belah3','#4c8a44',2.4,2.2,{mode:'pagar',bunga:'#a27ad9',buah:['#7ab84e','polong']}],
  ['Liana Hutan','rambat','rambat','oval','#356b34',3,2,{mode:'pohon',batangTebal:true,sulurPanjang:true}],
  ['Rambat Dinding','rambat','rambat','hati','#3c7a3e',2.8,2.6,{mode:'dinding',padat:true}],
  ['Rambat Pagar','rambat','rambat','oval','#4a8a42',2,2.8,{mode:'pagar',bunga:'#f2a2c4'}],
  ['Rambat Pohon','rambat','rambat','lebar','#3a7a3c',3,1.9,{mode:'pohon'}],
  ['Lada','rambat','rambat','oval','#2e6634',2.6,1.6,{mode:'pohon',buah:['#d93a2e','cluster']}],
  ['Vanili','rambat','rambat','lonjong','#4c8a4e',2.8,1.8,{mode:'pohon',bunga:'#e8d98a',daunTebal:true}],
];

export function makeDaun100(L) {
  const {THREE, scene, tex, line, brush, paint, add} = L;
  const RNG = seed => {
    let s = ((seed | 0) * 2654435761) >>> 0 || 123456789;
    return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  };

  // ---------- tekstur painted kit ----------
  const leafTex = tex(256, 256, (g, w, h) => {
    g.fillStyle = '#eef3df'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#ffffff', 24, 46, 0.5);
    brush(g, w, h, '#c9d8ae', 20, 40, 0.45);
    g.fillStyle = 'rgba(255,255,240,0.32)';
    g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w / 2, h); g.closePath(); g.fill();
    g.fillStyle = 'rgba(70,90,50,0.15)';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 2, 0); g.lineTo(w / 2, h); g.lineTo(0, h); g.closePath(); g.fill();
    line(g, w / 2, h - 4, w / 2, 6, 7, 'rgba(67,41,28,0.5)');
    for (let i = 0; i < 7; i++) {
      const y = h - 30 - i * 30;
      line(g, w / 2, y, w / 2 - 76, y - 42, 4, 'rgba(67,41,28,0.3)');
      line(g, w / 2, y, w / 2 + 76, y - 42, 4, 'rgba(67,41,28,0.3)');
    }
  });
  const varTex = tex(256, 256, (g, w, h) => {           // variegata kuning-hijau
    g.fillStyle = '#dfe8b8'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#f2e58a', 34, 60, 0.75);
    brush(g, w, h, '#ffffff', 16, 44, 0.6);
    brush(g, w, h, '#9ab86a', 18, 42, 0.5);
    line(g, w / 2, h - 4, w / 2, 6, 6, 'rgba(67,41,28,0.4)');
  });
  const barkTex = tex(512, 512, (g, w, h) => {
    g.fillStyle = '#8a6a48'; g.fillRect(0, 0, w, h);
    brush(g, w, h, '#9c7a52', 55, 55, 0.4); brush(g, w, h, '#6a4c2e', 48, 45, 0.4);
    const r = RNG(99173);
    for (let i = 0; i < 60; i++) {
      const x = r() * w, y = r() * h;
      line(g, x, y, x + (r() - 0.5) * 24, y + 55 + r() * 110, 4.5, 'rgba(67,41,28,0.5)');
    }
  }, [2, 2]);

  const MATS = {
    leaf: paint({map: leafTex, vertexColors: true, side: THREE.DoubleSide}),
    var: paint({map: varTex, vertexColors: true, side: THREE.DoubleSide}),
    bark: paint({map: barkTex, vertexColors: true}),
    plain: paint({vertexColors: true, side: THREE.DoubleSide}),
  };

  // ---------- penggabung geometri per material (vertex color = cahaya) ----------
  function bucket() { return {pos: [], nor: [], uv: [], col: [], idx: [], n: 0}; }
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const _v = new THREE.Vector3(), _nm = new THREE.Matrix3(), _c = new THREE.Color();
  function put(b, geo, x, y, z, rx, ry, rz, sx, sy, sz, color, light = 0.55) {
    const g = geo.index ? geo : geo.toNonIndexed();
    _e.set(rx, ry, rz); _q.setFromEuler(_e);
    _m.compose(_v.set(x, y, z), _q, new THREE.Vector3(sx, sy, sz));
    _nm.getNormalMatrix(_m);
    _c.set(color); _c.offsetHSL(0, -0.02, (light - 0.36) * 0.42);
    const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(_m);
      b.pos.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(n, i).applyMatrix3(_nm).normalize();
      b.nor.push(_v.x, _v.y, _v.z);
      b.uv.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0);
      b.col.push(_c.r, _c.g, _c.b);
    }
    const ix = g.index;
    for (let i = 0; i < ix.count; i++) b.idx.push(ix.getX(i) + b.n);
    b.n += p.count;
  }
  function flush(buckets) {
    for (const k of Object.keys(buckets)) {
      const b = buckets[k];
      if (!b.n) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.uv, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(b.col, 3));
      geo.setIndex(b.idx);
      const m = add(geo, MATS[k], [0, 0, 0]);
      m.castShadow = true; m.receiveShadow = true;
    }
  }

  // ---------- geometri helai daun per bentuk (panjang 1, pangkal origin) ----------
  function shapeGeo(pts, fold = 0.5, bend = 0.08, holes = null) {
    const s = new THREE.Shape();
    s.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
    s.closePath();
    if (holes) for (const [hx, hy, hr] of holes) {
      const p = new THREE.Path();
      p.absellipse(hx, hy, hr * 0.55, hr, 0.5, 0, Math.PI * 2, true);
      s.holes.push(p);
    }
    const geo = new THREE.ShapeGeometry(s, 4);
    const pos = geo.attributes.position, uv = geo.attributes.uv;
    let minX = 9, maxX = -9, minY = 9, maxY = -9;
    for (let i = 0; i < pos.count; i++) {
      minX = Math.min(minX, pos.getX(i)); maxX = Math.max(maxX, pos.getX(i));
      minY = Math.min(minY, pos.getY(i)); maxY = Math.max(maxY, pos.getY(i));
    }
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, -Math.abs(x) * fold + Math.sin(Math.max(0, y) * Math.PI) * bend - y * y * bend * 0.7);
      uv.setXY(i, (x - minX) / (maxX - minX || 1), (y - minY) / (maxY - minY || 1));
    }
    geo.computeVertexNormals();
    return geo;
  }
  function ovalPts(hw, tip = 1, base = 0.12, serr = 0, notch = 0) {
    const pts = [], N = 14;
    for (let i = 0; i <= N; i++) {           // sisi kanan pangkal -> ujung
      const t = i / N, y = t;
      let w = hw * Math.sin(Math.PI * Math.pow(t, 0.78)) ** 0.8 + hw * base * (1 - t);
      if (serr) w *= 1 + serr * (i % 2 ? 1 : -1);
      if (notch && i % 3 === 2 && t > 0.2 && t < 0.9) w *= 1 - notch;
      pts.push([w, y * tip]);
    }
    for (let i = N - 1; i >= 1; i--) {
      const t = i / N;
      let w = hw * Math.sin(Math.PI * Math.pow(t, 0.78)) ** 0.8 + hw * base * (1 - t);
      if (serr) w *= 1 + serr * (i % 2 ? -1 : 1);
      if (notch && i % 3 === 1 && t > 0.2 && t < 0.9) w *= 1 - notch;
      pts.push([-w, t * tip]);
    }
    return pts;
  }
  function palmatePts(lobes, spread, lobeW, lenVar = 0.32) {
    const pts = [[0, -0.06]];
    for (let i = 0; i < lobes; i++) {
      const a = -spread + (2 * spread * i) / (lobes - 1);      // dari kiri ke kanan
      const len = 1 - lenVar * Math.abs(Math.sin(a)) ** 1.4;
      const dx = Math.sin(a), dy = Math.cos(a), px = Math.cos(a), py = -Math.sin(a);
      const mx = dx * len * 0.52, my = dy * len * 0.52;
      pts.push([mx - px * lobeW, my - py * lobeW]);
      pts.push([dx * len, dy * len]);
      pts.push([mx + px * lobeW, my + py * lobeW]);
      if (i < lobes - 1) {
        const a2 = a + spread / (lobes - 1);
        pts.push([Math.sin(a2) * 0.3, Math.cos(a2) * 0.3]);
      }
    }
    return pts;
  }
  const GEO = {};
  function leafGeo(type) {
    if (GEO[type]) return GEO[type];
    let g;
    switch (type) {
      case 'lebar': g = shapeGeo(ovalPts(0.34, 0.94, 0.3)); break;
      case 'lonjong': g = shapeGeo(ovalPts(0.17, 1.05, 0.08)); break;
      case 'kecil': g = shapeGeo(ovalPts(0.2, 0.9, 0.1)); break;
      case 'bergerigi': g = shapeGeo(ovalPts(0.27, 0.96, 0.16, 0.13)); break;
      case 'sobek': g = shapeGeo(ovalPts(0.3, 1, 0.34, 0, 0.55), 0.35, 0.12); break;
      case 'hati': {
        const pts = [];
        for (let i = 0; i <= 22; i++) {
          const t = (i / 22) * Math.PI * 2;
          const x = 0.42 * Math.sin(t) ** 3;
          const y = 0.52 + 0.34 * Math.cos(t) - 0.13 * Math.cos(2 * t) - 0.05 * Math.cos(3 * t);
          pts.push([x, y * 0.92]);
        }
        g = shapeGeo(pts, 0.4, 0.06); break;
      }
      case 'menjari': g = shapeGeo(palmatePts(7, 1.25, 0.075), 0.25, 0.05); break;
      case 'menjariLebar': g = shapeGeo(palmatePts(5, 1.15, 0.17, 0.22), 0.3, 0.06); break;
      case 'pita': g = shapeGeo(ovalPts(0.075, 1, 0.5), 0.9, 0.34); break;
      case 'jarum': g = shapeGeo(ovalPts(0.03, 1, 0.6), 0.6, 0.16); break;
      case 'pedang': g = shapeGeo([[0.11, 0], [0.1, 0.55], [0.045, 0.88], [0, 1], [-0.045, 0.88], [-0.1, 0.55], [-0.11, 0]], 0.7, 0.05); break;
      case 'monstera': g = shapeGeo(ovalPts(0.36, 0.98, 0.3), 0.35, 0.07,
        [[-0.17, 0.62, 0.13], [0.17, 0.62, 0.13], [-0.2, 0.36, 0.11], [0.2, 0.36, 0.11], [0, 0.8, 0.09]]); break;
      case 'bulat': {
        const pts = [[0, 0]];
        for (let i = 0; i <= 26; i++) {
          const a = 0.32 + (i / 26) * (Math.PI * 2 - 0.64);
          pts.push([Math.sin(a) * 0.5, 0.5 - Math.cos(a) * 0.5]);
        }
        g = shapeGeo(pts, 0.12, 0.02); break;
      }
      case 'kipas': {
        const pts = [[0, 0]];
        for (let i = 0; i <= 18; i++) {
          const a = -1.35 + (i / 18) * 2.7;
          const rr = 1 - (i % 2) * 0.07;
          pts.push([Math.sin(a) * rr, Math.cos(a) * rr]);
        }
        g = shapeGeo(pts, 0.22, 0.05); break;
      }
      case 'belah3': case 'majemuk': case 'variegata': case 'oval': default:
        g = shapeGeo(ovalPts(0.26, 1, 0.14)); break;
    }
    GEO[type] = g;
    return g;
  }
  const SPHERE = new THREE.SphereGeometry(1, 10, 8);
  const CYL = new THREE.CylinderGeometry(0.72, 1, 1, 8);
  const CYL_T = new THREE.CylinderGeometry(0.25, 1, 1, 8);
  const TORUS = new THREE.TorusGeometry(1, 0.14, 5, 14, 4.2);

  // ---------- primitif tanaman ----------
  function tube(B, x1, y1, z1, x2, y2, z2, r1, r2, color, light = 0.5, bark = true) {
    const dx = x2 - x1, dy = y2 - y1, dz = z2 - z1;
    const len = Math.hypot(dx, dy, dz) || 0.001;
    const q = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / len, dy / len, dz / len));
    const e = new THREE.Euler().setFromQuaternion(q);
    put(bark ? B.bark : B.plain, CYL, (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2,
        e.x, e.y, e.z, r1, len, r1, color, light);
    if (r2 != null && Math.abs(r2 - r1) > 0.001) { /* taper kasar via CYL 0.72 cukup */ }
  }
  function ball(B, x, y, z, r, color, light = 0.6, sy = 1) {
    put(B.plain, SPHERE, x, y, z, 0, 0, 0, r, r * sy, r, color, light);
  }
  function leaf(B, type, x, y, z, len, angZ, tiltX, rotY, color, light) {
    const key = type === 'variegata' ? 'var' : 'leaf';
    const geoType = type === 'variegata' ? 'hati' : type;
    if (type === 'majemuk' || type === 'belah3') return compound(B, type, x, y, z, len, angZ, tiltX, rotY, color, light);
    const sx = type === 'pita' ? len * 0.5 : type === 'jarum' ? len * 0.7 : len;
    put(B[key], leafGeo(geoType), x, y, z, tiltX, rotY, angZ, sx, len, len, color, light);
  }
  // daun majemuk / belah tiga: tangkai + anak daun oval berpasangan
  function compound(B, type, x, y, z, len, angZ, tiltX, rotY, color, light) {
    const pairs = type === 'belah3' ? 1 : 5;
    const dir = [Math.sin(-angZ), Math.cos(angZ)];   // arah sumbu daun di bidang XY
    const ex = x + dir[0] * len * Math.cos(tiltX), ey = y + dir[1] * len;
    tube(B, x, y, z, ex, ey, z + Math.sin(rotY) * len * 0.3, len * 0.016, null, '#4a6a34', light - 0.1, false);
    for (let i = 0; i < pairs; i++) {
      const t = type === 'belah3' ? 0.55 : 0.25 + (i / pairs) * 0.62;
      const px = x + dir[0] * len * t, py = y + dir[1] * len * t;
      const ll = len * (type === 'belah3' ? 0.52 : 0.34 - Math.abs(t - 0.55) * 0.22);
      for (const s of [-1, 1])
        put(B.leaf, leafGeo('oval'), px, py, z + 0.01, tiltX, rotY + s * 0.35, angZ + s * 0.95,
            ll, ll, ll, color, light + (s > 0 ? 0.05 : -0.03));
    }
    const tl = len * (type === 'belah3' ? 0.56 : 0.3);
    put(B.leaf, leafGeo('oval'), ex, ey, z + 0.01, tiltX, rotY, angZ, tl, tl, tl, color, light + 0.08);
  }
  // pelepah menyirip (kelapa/sawit/pinang) atau pakis halus: tulang melengkung
  // + anak daun pita dua sisi mengecil ke ujung
  function frond(B, r, x, y, z, len, angZ, rotY, color, light, halus = false, kasar = false) {
    const segs = halus ? 16 : 13;
    let px = x, py = y, pz = z;
    const droop = halus ? 0.85 : 0.62;
    for (let i = 1; i <= segs; i++) {
      const t = i / segs;
      const a = angZ + droop * t * t;                       // makin menjuntai
      const step = len / segs;
      const nx = px + Math.sin(-a) * step * Math.cos(rotY);
      const ny = py + Math.cos(a) * step;
      const nz = pz + Math.sin(-a) * step * Math.sin(rotY) * -1 + Math.sin(rotY) * step * 0.4;
      tube(B, px, py, pz, nx, ny, nz, (halus ? 0.012 : 0.03) * (1 - t * 0.6), null,
           halus ? '#4a7a34' : '#7a8a3e', light - 0.08, false);
      if (i > 1) {
        const ll = len * (halus ? 0.3 : 0.36) * Math.sin(Math.PI * (0.15 + t * 0.8)) * (kasar ? 0.9 : 1);
        for (const s of [-1, 1]) {
          put(B.leaf, leafGeo('kecil'), nx, ny, nz,
              0.5 + r() * 0.4, rotY * 0.55 + s * (0.4 + r() * 0.25), a + s * (halus ? 1.05 : 1.25),
              ll * (halus ? 0.42 : 0.58), ll, ll, color, light + (s > 0 ? 0.07 : -0.05) + (r() - 0.5) * 0.12);
        }
      }
      px = nx; py = ny; pz = nz;
    }
  }
  function flower(B, r, x, y, z, rad, color, light = 0.72) {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + r() * 0.3;
      put(B.plain, leafGeo('lebar'), x, y, z, -0.5, 0, a, rad, rad, rad, color, light);
    }
    ball(B, x, y, z + rad * 0.24, rad * 0.3, '#f2c93a', 0.75);
  }
  function fruitSet(B, r, spec, spots, scaleF = 1) {
    if (!spec) return;
    const [color, kind] = spec;
    for (const [x, y, z] of spots) {
      const s = scaleF;
      if (kind === 'cluster' || kind === 'tandanBulat') {
        const n = kind === 'cluster' ? 9 : 16, rr = (kind === 'cluster' ? 0.11 : 0.17) * s;
        for (let i = 0; i < n; i++) {
          const a = r() * Math.PI * 2, yy = -r() * rr * 1.7;
          ball(B, x + Math.cos(a) * rr * (0.4 + r() * 0.7), y + yy, z + Math.sin(a) * rr * 0.7 + 0.04,
               rr * (0.34 + r() * 0.14), color, 0.5 + r() * 0.35);
        }
      } else if (kind === 'polong' || kind === 'polongPanjang') {
        const len = (kind === 'polong' ? 0.34 : 0.62) * s;
        tube(B, x, y, z, x + (r() - 0.5) * 0.08, y - len, z + 0.03, 0.028 * s, null, color, 0.58, false);
      } else if (kind === 'gantung') {
        tube(B, x, y + 0.1 * s, z, x, y, z, 0.012 * s, null, '#6a5a34', 0.45, false);
        ball(B, x, y - 0.09 * s, z, 0.085 * s, color, 0.6, 1.35);
      } else if (kind === 'duri') {
        ball(B, x, y - 0.1 * s, z, 0.15 * s, color, 0.55, 1.15);
        for (let i = 0; i < 14; i++) {
          const a = r() * Math.PI * 2, b = r() * Math.PI;
          put(B.plain, CYL_T, x + Math.sin(b) * Math.cos(a) * 0.15 * s, y - 0.1 * s + Math.cos(b) * 0.16 * s,
              z + Math.sin(b) * Math.sin(a) * 0.12 * s, b, 0, a, 0.02 * s, 0.07 * s, 0.02 * s, color, 0.42);
        }
      } else if (kind === 'besar' || kind === 'besarBatang') {
        ball(B, x, y - 0.16 * s, z + 0.05, 0.19 * s, color, 0.58, 1.3);
      } else if (kind === 'lonceng') {
        put(B.plain, CYL_T, x, y - 0.09 * s, z, Math.PI, 0, 0, 0.085 * s, 0.17 * s, 0.085 * s, color, 0.65);
      } else if (kind === 'bintang') {
        ball(B, x, y - 0.08 * s, z, 0.09 * s, color, 0.68, 1.5);
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          tube(B, x, y + 0.02 * s, z, x + Math.cos(a) * 0.075 * s, y - 0.18 * s, z + Math.sin(a) * 0.05 * s,
               0.016 * s, null, color, 0.6, false);
        }
      } else if (kind === 'lonjong') {
        ball(B, x, y - 0.1 * s, z, 0.07 * s, color, 0.6, 2.1);
      } else if (kind === 'kecil') {
        put(B.plain, CYL_T, x, y - 0.05 * s, z, Math.PI + (r() - 0.5), 0, (r() - 0.5) * 0.8,
            0.028 * s, 0.13 * s, 0.028 * s, color, 0.66);
      } else if (kind === 'tandan') {           // pisang: sisir buah melengkung ke atas
        tube(B, x, y + 0.25 * s, z, x, y - 0.35 * s, z, 0.035 * s, null, '#7a6a34', 0.5, false);
        for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2 + row * 0.5;
          put(B.plain, CYL_T, x + Math.cos(a) * 0.1 * s, y - row * 0.13 * s, z + Math.sin(a) * 0.09 * s,
              Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9, 0.038 * s, 0.2 * s, 0.038 * s, color, 0.62);
        }
        ball(B, x, y - 0.52 * s, z, 0.07 * s, '#8a3a4e', 0.55, 1.4);   // jantung pisang
      } else {                                   // bola
        ball(B, x, y - 0.07 * s, z, 0.095 * s, color, 0.62, 1.08);
      }
    }
  }
  // tajuk: kulit ellipsoid + muka depan, gelap bawah/belakang terang atas/depan
  function canopy(B, r, cx, cy, cz, rx, ry, rz, type, color, count, leafLen, opt = {}) {
    const spots = [];
    for (let i = 0; i < count; i++) {
      let x, y, z, light, ang;
      if (i >= count * 0.5) {
        const th = r() * Math.PI * 2, rr = Math.sqrt(r()) * 0.95;
        const ux = Math.cos(th) * rr, uy = Math.sin(th) * rr;
        x = cx + ux * rx; y = cy + uy * ry;
        z = cz + rz * Math.sqrt(Math.max(0, 1 - rr * rr)) * (0.8 + r() * 0.3);
        light = 0.34 + 0.42 * (uy * 0.5 + 0.5) + 0.16 * (1 - rr);
        ang = Math.atan2(ux, uy + 0.001) + (r() - 0.5) * 0.9;
        if (uy < -0.35 && r() < 0.6) spots.push([x, y, z]);
      } else {
        const th = r() * Math.PI * 2, yy = 1 - 2 * r(), rad = Math.sqrt(Math.max(0, 1 - yy * yy));
        const dx = rad * Math.cos(th), dz = rad * Math.sin(th);
        const f = (0.72 + 0.28 * Math.pow(r(), 0.55)) * (1 + 0.12 * Math.sin(th * 3 + cx * 7));
        x = cx + dx * rx * f; y = cy + yy * ry * f; z = cz + dz * rz * f;
        light = 0.22 + 0.48 * (yy * 0.5 + 0.5) + 0.24 * (dz * 0.5 + 0.5);
        ang = Math.atan2(dx, yy + 0.001) + (r() - 0.5) * 0.9;
        if (yy < -0.4 && dz > 0.1 && r() < 0.5) spots.push([x, y, z]);
      }
      leaf(B, type, x, y, z, leafLen * (0.75 + r() * 0.65), ang, (r() - 0.5) * 1.1,
           (r() - 0.5) * 1.4, color, light);
    }
    return spots;
  }

  // ---------- bentuk tumbuh ----------
  function buildPohon(B, r, d, color) {
    const h = d.h, trunkH = h * (d.o.payung ? 0.52 : 0.55);
    const barkC = d.o.batangPucat ? '#d8cfc0' : '#7a5330';
    const lean = (r() - 0.5) * 0.35;
    tube(B, 0, 0, 0, lean, trunkH, 0, h * 0.032, null, barkC, 0.48);
    for (let i = 0; i < 5; i++) {
      const th = (i / 5) * Math.PI * 2 + r() * 0.6;
      tube(B, 0, 0.16, 0, Math.cos(th) * h * 0.09, 0, Math.sin(th) * h * 0.07, h * 0.016, null, barkC, 0.42);
    }
    if (d.o.sadap) tube(B, h * 0.03, trunkH * 0.75, h * 0.03, -h * 0.02, trunkH * 0.3, h * 0.045,
                        0.014, null, '#e8e0cc', 0.7, false);
    const cy = trunkH + h * 0.24;
    let spots = [];
    if (d.o.kerucut) {                       // pinus/cemara: tingkat jarum meruncing
      const tiers = d.o.rapat ? 7 : 5;
      for (let i = 0; i < tiers; i++) {
        const t = i / (tiers - 1), y = trunkH * 0.55 + t * h * 0.52;
        const rad = (d.w / 2) * (1 - t * 0.78);
        const n = Math.round(26 - t * 10);
        for (let k = 0; k < n; k++) {
          const a = (k / n) * Math.PI * 2 + r() * 0.4;
          leaf(B, 'jarum', lean + Math.cos(a) * rad * 0.55, y, Math.sin(a) * rad * 0.5,
               rad * 0.95, Math.cos(a) * 1.25, 0.5, a, color, 0.3 + t * 0.4 + (Math.sin(a) > 0 ? 0.14 : 0));
        }
        ball(B, lean, y + 0.05, 0, rad * 0.52, color, 0.26 + t * 0.3, 0.42);
      }
    } else if (d.o.tingkat) {                // ketapang: cabang bertingkat mendatar
      for (let i = 0; i < 4; i++) {
        const y = trunkH + i * h * 0.13, rad = d.w / 2 * (1 - i * 0.14);
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * Math.PI * 2 + i * 0.7;
          tube(B, lean, y - h * 0.1, 0, lean + Math.cos(a) * rad * 0.8, y, Math.sin(a) * rad * 0.6,
               0.035, null, barkC, 0.45);
        }
        spots = spots.concat(canopy(B, r, lean, y + h * 0.05, 0, rad, h * 0.07, rad * 0.62,
                                    d.daun, color, 46, h * 0.085));
      }
    } else {
      const rx = d.w / 2, ry = d.o.payung ? h * 0.13 : h * 0.27;
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + r() * 0.8;
        tube(B, lean, trunkH * 0.92, 0, lean + Math.cos(a) * rx * 0.62, cy - ry * 0.4,
             Math.sin(a) * rx * 0.42, h * 0.014, null, barkC, 0.45);
      }
      const leafLen = d.daun === 'majemuk' ? h * 0.16 : h * (d.daun === 'menjariLebar' ? 0.13 : 0.11);
      spots = canopy(B, r, lean, cy, 0, rx * 1.05, ry, rx * 0.7, d.daun, color,
                     d.o.juntai ? 185 : 175, leafLen);
      if (d.o.juntai) for (let i = 0; i < 26; i++) {   // kenanga: daun menjuntai
        const a = r() * Math.PI * 2;
        leaf(B, d.daun, lean + Math.cos(a) * rx * 0.85, cy - ry * 0.5 - r() * h * 0.12,
             Math.sin(a) * rx * 0.55, leafLen, Math.cos(a) * 0.6 + Math.PI, 0.4, a, color, 0.4);
      }
    }
    if (d.o.akarGantung) for (let i = 0; i < 9; i++) {  // beringin
      const a = r() * Math.PI * 2, rad = d.w * (0.22 + r() * 0.22);
      const x = lean + Math.cos(a) * rad, z = Math.sin(a) * rad * 0.65;
      tube(B, x, cy - h * 0.1, z, x + (r() - 0.5) * 0.2, 0, z, 0.028, null, '#6a4c2e', 0.44);
    }
    const pick = spots.filter(() => r() < 0.55).slice(0, 9);
    if (d.o.buah && d.o.buah[1] === 'besarBatang')
      fruitSet(B, r, d.o.buah, [[lean + h * 0.05, trunkH * 0.62, h * 0.04], [lean - h * 0.045, trunkH * 0.4, h * 0.03],
                                [lean + h * 0.02, trunkH * 0.82, h * 0.05]], h / 4.5);
    else fruitSet(B, r, d.o.buah, pick, h / 5);
    if (d.o.bunga) for (const [x, y, z] of spots.filter(() => r() < 0.4).slice(0, 12))
      flower(B, r, x, y, z + 0.06, h * 0.028, d.o.bunga);
  }

  function buildPalem(B, r, d, color) {
    const h = d.h, noTrunk = d.o.tanpaBatang;
    const crownY = noTrunk ? h * 0.22 : h * 0.78;
    const bend = noTrunk ? 0 : (r() - 0.5) * h * 0.14;
    if (!noTrunk) {
      const seg = 9, rad = d.o.ramping ? 0.09 : d.o.botol ? 0.24 : 0.15;
      let px = 0, py = 0;
      for (let i = 1; i <= seg; i++) {
        const t = i / seg, nx = bend * t * t, ny = crownY * t;
        const rr = rad * (d.o.botol ? 0.65 + Math.sin(t * Math.PI) * 0.75 : 1 - t * 0.35);
        tube(B, px, py, 0, nx, ny, 0, rr, null, d.o.ijuk ? '#4a3826' : '#9a7a52', 0.46 + (i % 2) * 0.07);
        px = nx; py = ny;
      }
      if (d.o.ijuk) for (let i = 0; i < 26; i++) {      // serat ijuk aren
        const y = crownY * (0.35 + r() * 0.6), a = r() * Math.PI * 2;
        tube(B, bend * (y / crownY) ** 2 + Math.cos(a) * 0.14, y, Math.sin(a) * 0.12,
             bend * (y / crownY) ** 2 + Math.cos(a) * 0.24, y - 0.4 - r() * 0.4, Math.sin(a) * 0.2,
             0.012, null, '#33241a', 0.4, false);
      }
    }
    const crowns = d.o.rumpunPalem ? [[-0.7, crownY, 0], [0.65, crownY * 1.25, -0.2], [0, crownY * 1.6, 0.15]]
                                   : [[bend, crownY, 0]];
    for (const [cx, cy, cz] of crowns) {
      const fronds = d.daun === 'kipas' ? 11 : 14;
      for (let i = 0; i < fronds; i++) {
        const a = (i / fronds) * Math.PI * 2 + r() * 0.5;
        const tilt = 0.7 + (i % 3) * 0.4 + r() * 0.25;   // tingkat pelepah
        if (d.daun === 'kipas') {
          const len = d.w * 0.5;
          put(B.leaf, leafGeo('kipas'), cx, cy, cz, tilt * 0.4, Math.sin(a) * 0.6, Math.cos(a) * tilt * 0.85, len, len, len,
              color, 0.42 + (i % 3) * 0.13);
          tube(B, cx, cy, cz, cx + Math.sin(a) * len * 0.4, cy + len * 0.42, cz + Math.cos(a) * len * 0.3,
               0.03, null, '#7a8a3e', 0.48, false);
        } else {
          frond(B, r, cx, cy, cz, d.w * (d.o.kasar ? 0.68 : 0.76), tilt, a, color,
                0.4 + (i % 3) * 0.14, false, d.o.kasar);
        }
      }
      ball(B, cx, cy, cz, 0.17, '#6a5a34', 0.48, 0.9);
      if (d.o.buah) fruitSet(B, r, d.o.buah,
        [[cx + 0.22, cy - 0.12, cz + 0.14], [cx - 0.24, cy - 0.16, cz + 0.1]], h / 5.2);
    }
    if (noTrunk) for (let i = 0; i < 7; i++) {           // pelepah muda tegak
      const a = r() * Math.PI * 2;
      frond(B, r, Math.cos(a) * 0.3, 0.1, Math.sin(a) * 0.25, d.w * 0.4, 0.35 + r() * 0.4, a, color, 0.62);
    }
  }

  function buildSemak(B, r, d, color) {
    const h = d.h, stems = d.o.batang || 4;
    for (let i = 0; i < stems; i++) {
      const a = (i / stems) * Math.PI * 2 + r();
      tube(B, 0, 0, 0, Math.cos(a) * d.w * 0.2, h * 0.55, Math.sin(a) * d.w * 0.14,
           0.03, null, '#6a4c2e', 0.45);
    }
    const leafLen = d.daun === 'monstera' ? h * 0.3 : d.o.daunBesar ? h * 0.36 : d.daun === 'majemuk' ? h * 0.26 : h * 0.16;
    const spots = canopy(B, r, 0, h * 0.62, 0, d.w / 2, d.o.pangkas ? h * 0.3 : h * 0.42,
                         d.w * 0.36, d.daun, color, d.o.pangkas ? 160 : d.daun === 'monstera' ? 72 : 135, leafLen);
    fruitSet(B, r, d.o.buah, spots.filter(() => r() < 0.6).slice(0, 10), Math.max(0.7, h / 1.8));
    if (d.o.bunga) {
      const n = d.o.bungaBesar ? 7 : d.o.bungaBanyak ? 20 : 11;
      for (const [x, y, z] of spots.filter(() => r() < 0.75).slice(0, n))
        flower(B, r, x, y, z + 0.07, d.o.bungaBesar ? h * 0.11 : h * 0.055, d.o.bunga);
    }
  }

  function buildRumpun(B, r, d, color) {
    const h = d.h, stems = d.o.batang || 9;
    for (let i = 0; i < stems; i++) {
      const a = r() * Math.PI * 2, rad = r() * d.w * 0.3;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad * 0.7;
      const topY = h * (0.72 + r() * 0.3), leanA = (r() - 0.5) * 0.85;
      tube(B, x, 0, z, x + Math.sin(leanA) * topY * 0.35, topY, z, 0.022, null,
           d.daun === 'menjari' ? '#8a7a52' : '#5d7d3e', 0.48, false);
      const tx = x + Math.sin(leanA) * topY * 0.35;
      if (d.daun === 'pita') {
        const blades = d.o.lebarPita ? 8 : 14;
        for (let k = 0; k < blades; k++) {
          const ba = r() * Math.PI * 2, by = topY * (0.25 + r() * 0.7);
          leaf(B, 'pita', x + Math.sin(leanA) * by * 0.35, by, z, h * (0.36 + r() * 0.3),
               Math.cos(ba) * (0.3 + r() * 0.5), (r() - 0.5) * 0.7, Math.sin(ba) * 0.6, color,
               0.34 + (by / h) * 0.42);
        }
        if (d.o.plume) {                  // bunga ilalang putih berbulu
          ball(B, tx, topY + h * 0.15, z, h * 0.07, '#f4ecd8', 0.88, 3.2);
          ball(B, tx + 0.04, topY + h * 0.1, z, h * 0.04, '#e8dcc0', 0.8, 3);
        }
        if (d.o.biji && i % 3 === 0) ball(B, tx, topY + h * 0.05, z, h * 0.035, '#c9a85a', 0.7, 2.6);
      } else {                                           // singkong/kunyit: daun di ujung batang
        const n = d.daun === 'menjari' ? 7 : 5;
        for (let k = 0; k < n; k++) {
          const ba = (k / n) * Math.PI * 2 + r() * 0.7;
          const ll = h * (d.o.daunBesar ? 0.34 : 0.27) * (0.8 + r() * 0.45);
          const px = tx + Math.cos(ba) * ll * 0.55, py = topY - k * h * 0.045;
          tube(B, tx, py - h * 0.06, z, px, py, z + Math.sin(ba) * ll * 0.4, 0.012, null,
               d.daun === 'menjari' ? '#b85a4a' : '#5d7d3e', 0.5, false);
          leaf(B, d.daun, px, py, z + Math.sin(ba) * ll * 0.4, ll,
               Math.cos(ba) * 1.05, 0.55 + r() * 0.4, Math.sin(ba) * 0.55, color, 0.45 + r() * 0.35);
        }
      }
    }
  }

  function buildKhusus(B, r, d, color) {
    const h = d.h;
    if (d.bentuk === 'pisang') {
      tube(B, 0, 0, 0, 0.08, h * 0.62, 0, 0.17, null, '#7ab84e', 0.52, false);
      tube(B, 0, 0, 0, 0.05, h * 0.3, 0.05, 0.2, null, '#5d9a44', 0.44, false);
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + r() * 0.4;
        leaf(B, 'sobek', 0.08, h * 0.62, 0, h * (0.52 + r() * 0.16),
             Math.cos(a) * (0.75 + (i % 3) * 0.3), 0.35, Math.sin(a) * 0.55, color, 0.42 + (i % 3) * 0.15);
      }
      leaf(B, 'sobek', 0.08, h * 0.64, 0, h * 0.42, 0.12, 0.2, 0.6, color, 0.78);  // daun muda tegak
      fruitSet(B, r, d.o.buah, [[0.34, h * 0.58, 0.3]], 1.5);
    } else if (d.bentuk === 'pepaya') {
      tube(B, 0, 0, 0, 0.05, h * 0.8, 0, 0.11, null, '#a8a06a', 0.5, false);
      for (let i = 0; i < 7; i++)
        ball(B, 0.02, h * (0.12 + i * 0.1), 0.1, 0.045, '#8a8452', 0.45, 0.5);   // bekas daun
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + r() * 0.4, ll = h * 0.3;
        const px = 0.05 + Math.cos(a) * ll * 0.75, py = h * 0.8 + (i % 3) * h * 0.05;
        tube(B, 0.05, h * 0.78, 0, px, py, Math.sin(a) * ll * 0.55, 0.018, null, '#7ab84e', 0.52, false);
        leaf(B, 'menjariLebar', px, py, Math.sin(a) * ll * 0.55, ll,
             Math.cos(a) * 1.1, 0.6, Math.sin(a) * 0.55, color, 0.45 + (i % 3) * 0.14);
      }
      fruitSet(B, r, ['#e8912d', 'bola'],
        [[0.2, h * 0.72, 0.12], [-0.16, h * 0.68, 0.14], [0.1, h * 0.62, 0.18], [-0.05, h * 0.76, 0.16]], 1.5);
    } else if (d.bentuk === 'bambu') {
      for (let i = 0; i < 7; i++) {
        const x = (r() - 0.5) * 1.7, z = (r() - 0.5) * 0.7, hh = h * (0.72 + r() * 0.32);
        const lean = (r() - 0.5) * 0.5;
        const seg = 8;
        for (let k = 0; k < seg; k++) {
          const t0 = k / seg, t1 = (k + 1) / seg;
          tube(B, x + lean * t0 * t0, hh * t0, z, x + lean * t1 * t1, hh * t1, z,
               0.07 * (1 - t0 * 0.4), null, k % 2 ? '#6da34a' : '#7ab84e', 0.5, false);
          if (k > 2) for (let j = 0; j < 6; j++) {
            const a = r() * Math.PI * 2;
            leaf(B, 'kecil', x + lean * t1 * t1, hh * t1, z, 0.55 + r() * 0.35,
                 Math.cos(a) * 1.15, 0.5, Math.sin(a) * 0.6, color, 0.4 + t1 * 0.35);
          }
        }
      }
    } else if (d.bentuk === 'pakis') {
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * Math.PI * 2 + r() * 0.5;
        frond(B, r, Math.cos(a) * 0.12, 0.08, Math.sin(a) * 0.1, h * (0.95 + r() * 0.4),
              0.65 + (i % 3) * 0.3, a, color, 0.42 + (i % 3) * 0.13, true);
      }
      for (let i = 0; i < 3; i++) {                      // daun muda menggulung
        const a = r() * Math.PI * 2;
        tube(B, 0, 0.05, 0, Math.cos(a) * 0.16, h * 0.42, Math.sin(a) * 0.12, 0.02, null, '#7ab84e', 0.6, false);
        put(B.plain, TORUS, Math.cos(a) * 0.2, h * 0.46, Math.sin(a) * 0.14, 0.4, a, 0,
            0.07, 0.07, 0.07, '#8ac46a', 0.66);
      }
    } else if (d.bentuk === 'talas') {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + r() * 0.6, ll = h * (0.42 + r() * 0.24);
        const px = Math.cos(a) * ll * 0.72, py = h * (0.55 + r() * 0.42);
        tube(B, 0, 0, 0, px, py, Math.sin(a) * ll * 0.5, 0.028, null, '#6da34a', 0.5, false);
        leaf(B, 'hati', px, py, Math.sin(a) * ll * 0.5, ll,
             Math.cos(a) * 0.85, 0.85, Math.sin(a) * 0.5, color, 0.42 + r() * 0.36);
      }
    } else if (d.bentuk === 'jagung') {
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 0.42, hh = h * (0.88 + r() * 0.18);
        tube(B, x, 0, 0, x + 0.05, hh, 0, 0.04, null, '#7ab84e', 0.5, false);
        for (let k = 0; k < 9; k++) {
          const a = (k / 9) * Math.PI * 2 + i, y = hh * (0.2 + k * 0.085);
          leaf(B, 'pita', x, y, 0, h * 0.42, Math.cos(a) * 1.05, 0.45, a, color, 0.36 + k * 0.05);
        }
        ball(B, x + 0.05, hh + 0.14, 0, 0.05, '#e8d98a', 0.72, 3);        // bunga jantan
        put(B.plain, CYL_T, x + 0.17, hh * 0.52, 0.1, 0, 0, -0.5, 0.075, 0.34, 0.075, '#f2c93a', 0.7);
        leaf(B, 'pita', x + 0.1, hh * 0.42, 0.08, 0.42, -0.7, 0.4, 0.4, color, 0.5);  // kelobot
      }
    } else if (d.bentuk === 'padi') {
      for (let i = 0; i < 13; i++) {
        const a = r() * Math.PI * 2, rad = r() * 0.42;
        const x = Math.cos(a) * rad, z = Math.sin(a) * rad * 0.7, hh = h * (0.8 + r() * 0.28);
        tube(B, x, 0, z, x + (r() - 0.5) * 0.2, hh, z, 0.014, null, '#8ab84e', 0.52, false);
        for (let k = 0; k < 5; k++) {
          const ba = r() * Math.PI * 2;
          leaf(B, 'pita', x, hh * (0.3 + k * 0.15), z, h * 0.52,
               Math.cos(ba) * 0.85, 0.5, ba, color, 0.4 + k * 0.08);
        }
        // malai padi merunduk berisi bulir emas
        let px = x, py = hh;
        for (let k = 0; k < 7; k++) {
          const nx = px + 0.055, ny = py - k * 0.016;
          tube(B, px, py, z, nx, ny, z, 0.008, null, '#c9a85a', 0.62, false);
          ball(B, nx, ny - 0.03, z + 0.02, 0.02, '#e8c93a', 0.72, 1.7);
          ball(B, nx, ny - 0.026, z - 0.025, 0.018, '#d9b83a', 0.66, 1.7);
          px = nx; py = ny;
        }
      }
    } else if (d.bentuk === 'tebu') {
      for (let i = 0; i < 6; i++) {
        const x = (r() - 0.5) * 0.95, z = (r() - 0.5) * 0.6, hh = h * (0.8 + r() * 0.28);
        const seg = 9;
        for (let k = 0; k < seg; k++) {
          tube(B, x, hh * k / seg, z, x + (r() - 0.5) * 0.03, hh * (k + 1) / seg, z,
               0.045, null, k % 2 ? '#a8b84e' : '#8aa83e', 0.52, false);
          if (k > 4) for (let j = 0; j < 3; j++) {
            const a = r() * Math.PI * 2;
            leaf(B, 'pita', x, hh * (k + 1) / seg, z, h * 0.34,
                 Math.cos(a) * 1.2, 0.55, a, color, 0.42 + k * 0.045);
          }
        }
      }
    } else if (d.bentuk === 'roset') {
      const n = d.o.pedangTegak ? 15 : d.o.nanas ? 17 : 13;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + r() * 0.4;
        const ring = i % 3, ll = h * (0.62 - ring * 0.1) * (0.85 + r() * 0.3);
        const tilt = d.o.pedangTegak ? 0.14 + ring * 0.16 : 0.45 + ring * 0.3;
        const type = d.daun === 'variegata' ? 'variegata' : 'pedang';
        if (type === 'variegata')
          put(B.var, leafGeo('pedang'), Math.cos(a) * 0.1, 0, Math.sin(a) * 0.08,
              Math.sin(a) * tilt, a, -Math.cos(a) * tilt, ll, ll, ll, '#a8bc88', 0.42 + ring * 0.08);
        else
          put(B.leaf, leafGeo('pedang'), Math.cos(a) * 0.12, 0.02, Math.sin(a) * 0.1,
              Math.sin(a) * tilt, a, -Math.cos(a) * tilt, ll, ll, ll, color, 0.4 + ring * 0.14);
      }
      if (d.o.nanas) {
        tube(B, 0, 0.1, 0, 0, h * 0.42, 0, 0.035, null, '#5d7d3e', 0.5, false);
        ball(B, 0, h * 0.58, 0, h * 0.17, '#d9a83a', 0.66, 1.35);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          leaf(B, 'pedang', 0, h * 0.78, 0, h * 0.34, Math.cos(a) * 0.55, 0.3, a, color, 0.66);
        }
      }
      if (d.o.spiral) {                                  // pandan: daun spiral + akar tunjang
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          tube(B, 0, h * 0.42, 0, Math.cos(a) * 0.42, 0, Math.sin(a) * 0.34, 0.035, null, '#8a7a52', 0.48, false);
        }
        tube(B, 0, 0, 0, 0, h * 0.55, 0, 0.09, null, '#9a8a5e', 0.5, false);
        fruitSet(B, r, d.o.buah, [[0.3, h * 0.5, 0.24]], 1.6);
      }
    } else if (d.bentuk === 'kamboja') {
      const ends = [];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + r() * 0.5;
        const ex = Math.cos(a) * d.w * 0.36, ey = h * (0.62 + r() * 0.3), ez = Math.sin(a) * d.w * 0.26;
        tube(B, 0, 0, 0, ex * 0.4, h * 0.45, ez * 0.4, 0.11, null, '#9a8a72', 0.5);
        tube(B, ex * 0.4, h * 0.45, ez * 0.4, ex, ey, ez, 0.07, null, '#a89a7e', 0.54);
        ends.push([ex, ey, ez]);
      }
      for (const [ex, ey, ez] of ends) {
        for (let k = 0; k < 9; k++) {
          const a = (k / 9) * Math.PI * 2 + r() * 0.5;
          leaf(B, 'lonjong', ex, ey, ez, h * 0.23, Math.cos(a) * 0.95, 0.5, Math.sin(a) * 0.5, color, 0.45 + r() * 0.3);
        }
        for (let k = 0; k < 3; k++)
          flower(B, r, ex + (r() - 0.5) * 0.3, ey + 0.1, ez + 0.14, 0.09, d.o.bunga || '#fff3d6');
      }
    } else if (d.bentuk === 'anggrek') {
      tube(B, -0.34, 0.1, 0, 0.34, 0.16, 0, 0.13, null, '#7a5a3a', 0.48);   // batang kayu tumpangan
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + r() * 0.5;
        leaf(B, 'lebar', Math.cos(a) * 0.14, 0.24, Math.sin(a) * 0.1, h * 0.42,
             Math.cos(a) * 0.9, 0.6, Math.sin(a) * 0.5, color, 0.45 + r() * 0.3);
      }
      for (let s = 0; s < 2; s++) {                      // tangkai bunga melengkung
        let px = s ? -0.12 : 0.14, py = 0.3;
        for (let k = 1; k <= 6; k++) {
          const nx = px + (s ? -0.09 : 0.1), ny = py + 0.11 - k * 0.012;
          tube(B, px, py, 0.1, nx, ny, 0.12, 0.012, null, '#5d7d3e', 0.52, false);
          if (k > 2) flower(B, r, nx, ny - 0.05, 0.2, 0.115, d.o.bunga || '#c86ab8', 0.74);
          px = nx; py = ny;
        }
      }
    } else if (d.bentuk === 'air') {
      if (d.o.eceng) {
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + r() * 0.5, rad = 0.22 + r() * 0.4;
          const x = Math.cos(a) * rad, z = Math.sin(a) * rad * 0.7;
          ball(B, x, 0.1, z, 0.09, '#8ac46a', 0.55, 1.25);          // kantung pelampung
          leaf(B, 'lebar', x, 0.16, z, 0.42 + r() * 0.18, Math.cos(a) * 0.6, 0.7, a, color, 0.5 + r() * 0.3);
        }
        tube(B, 0, 0.15, 0, 0.05, h * 0.85, 0, 0.02, null, '#6da34a', 0.55, false);
        for (let i = 0; i < 6; i++)
          flower(B, r, (r() - 0.5) * 0.22, h * (0.7 + r() * 0.3), 0.14, 0.1, d.o.bunga || '#a27ad9');
      } else {                                           // teratai
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2 + r() * 0.6, rad = 0.3 + r() * 0.55;
          const x = Math.cos(a) * rad, z = Math.sin(a) * rad * 0.72;
          put(B.leaf, leafGeo('bulat'), x, 0.04 + r() * 0.05, z, -Math.PI / 2 + 0.14, 0, a,
              0.85 + r() * 0.4, 0.85 + r() * 0.4, 0.85, color, 0.45 + r() * 0.32);
        }
        tube(B, 0.1, 0, 0.1, 0.14, h * 0.75, 0.12, 0.02, null, '#5d8a4a', 0.52, false);
        flower(B, r, 0.14, h * 0.82, 0.2, 0.2, d.o.bunga || '#f2a2c4', 0.78);
        ball(B, -0.3, 0.22, 0.24, 0.09, '#e8c93a', 0.7, 1.2);        // kuncup
      }
    } else if (d.bentuk === 'bakau') {
      for (let i = 0; i < 9; i++) {                      // akar tunjang melengkung
        const a = (i / 9) * Math.PI * 2 + r() * 0.4;
        const x = Math.cos(a) * d.w * 0.3, z = Math.sin(a) * d.w * 0.22;
        tube(B, x, 0, z, x * 0.45, h * 0.34, z * 0.45, 0.04, null, '#6a4c34', 0.46);
        tube(B, x * 0.45, h * 0.34, z * 0.45, 0, h * 0.48, 0, 0.05, null, '#75543a', 0.48);
      }
      tube(B, 0, h * 0.42, 0, 0.06, h * 0.66, 0, 0.11, null, '#7a5330', 0.48);
      const spots = canopy(B, r, 0.06, h * 0.8, 0, d.w / 2, h * 0.22, d.w * 0.34, d.daun, color, 105, h * 0.09);
      fruitSet(B, r, d.o.buah, spots.filter(() => r() < 0.5).slice(0, 8), h / 4.5);
    }
  }

  // ---------- tanaman rambat: sulur + daun sepanjang batang rambat ----------
  function vine(B, r, pts, d, color, leafLen, thick = 0.022) {
    const spots = [];
    for (let i = 1; i < pts.length; i++) {
      const [x1, y1, z1] = pts[i - 1], [x2, y2, z2] = pts[i];
      tube(B, x1, y1, z1, x2, y2, z2, thick, null,
           d.o.batangTebal ? '#6a4c2e' : '#5d7d3e', 0.46, false);
      const steps = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1, z2 - z1) / 0.19));
      for (let k = 0; k < steps; k++) {
        const t = (k + 0.5) / steps;
        const x = x1 + (x2 - x1) * t, y = y1 + (y2 - y1) * t, z = z1 + (z2 - z1) * t;
        const side = (i + k) % 2 ? 1 : -1;
        const ll = leafLen * (0.75 + r() * 0.55) * (d.o.daunKecil ? 0.82 : 1);
        leaf(B, d.daun, x + side * ll * 0.32, y + (r() - 0.5) * 0.08, z + 0.05 + r() * 0.06,
             ll, side * (0.75 + r() * 0.65), 0.35 + r() * 0.45, (r() - 0.5) * 0.9,
             color, 0.38 + Math.min(0.45, y * 0.13) + r() * 0.14);
        if (r() < 0.4)                                   // daun pasangan lebih kecil
          leaf(B, d.daun, x - side * ll * 0.26, y - 0.05, z + 0.03, ll * 0.68,
               -side * (0.8 + r() * 0.5), 0.45, (r() - 0.5) * 0.9, color, 0.34 + r() * 0.2);
        if (r() < 0.3)                                   // sulur melingkar
          put(B.plain, TORUS, x + side * 0.12, y + 0.04, z + 0.09, r() * 1.2, r() * 1.2, 0,
              0.055, 0.055, 0.055, '#7ab84e', 0.6);
        if (r() < 0.35) spots.push([x + side * 0.14, y - 0.04, z + 0.12]);
      }
    }
    return spots;
  }
  function buildRambat(B, r, d, color, mode) {
    const h = d.h, w = d.w;
    const leafLen = d.daun === 'monstera' ? 0.58 : d.o.daunTebal ? 0.46 : 0.42;
    let spots = [];
    if (mode === 'dinding') {
      const vines = d.o.padat ? 7 : 5;
      for (let i = 0; i < vines; i++) {
        const x0 = -w / 2 + (i / (vines - 1)) * w + (r() - 0.5) * 0.2;
        const pts = [];
        const top = h * (0.78 + r() * 0.26);
        for (let k = 0; k <= 7; k++) {
          const t = k / 7;
          pts.push([x0 + Math.sin(t * 5.2 + i * 1.7) * 0.24 * t, top * t, 0.05 + Math.sin(t * 7 + i) * 0.045]);
        }
        spots = spots.concat(vine(B, r, pts, d, color, leafLen));
      }
      // sulur mendatar penghubung di atas
      spots = spots.concat(vine(B, r, [[-w / 2, h * 0.72, 0.07], [-w * 0.18, h * 0.86, 0.09],
                                        [w * 0.2, h * 0.78, 0.07], [w / 2, h * 0.92, 0.09]], d, color, leafLen * 0.9));
    } else if (mode === 'pagar') {
      for (const x of [-w / 2, 0, w / 2])
        tube(B, x, 0, -0.06, x, h * 0.92, -0.06, 0.045, null, '#8a6a48', 0.48);
      for (const y of [h * 0.32, h * 0.62, h * 0.9])
        tube(B, -w / 2 - 0.08, y, -0.06, w / 2 + 0.08, y, -0.06, 0.032, null, '#9a7a52', 0.5);
      for (let i = 0; i < 4; i++) {
        const pts = [];
        const yBase = h * (0.16 + i * 0.2);
        for (let k = 0; k <= 8; k++) {
          const t = k / 8;
          pts.push([-w / 2 + t * w, yBase + Math.sin(t * 9 + i * 2.1) * h * 0.1,
                    0.04 + Math.cos(t * 9 + i * 2.1) * 0.07]);
        }
        spots = spots.concat(vine(B, r, pts, d, color, leafLen));
      }
      for (let i = 0; i < 3; i++) {                      // sulur naik tiang
        const x0 = -w / 2 + i * w / 2;
        spots = spots.concat(vine(B, r, [[x0, 0, 0.04], [x0 + 0.16, h * 0.4, 0.07],
                                          [x0 - 0.1, h * 0.75, 0.05], [x0 + 0.14, h * 1.0, 0.08]], d, color, leafLen));
      }
    } else if (mode === 'pohon') {
      tube(B, 0, 0, -0.08, 0.06, h * 1.04, -0.08, 0.17, null, '#7a5330', 0.47);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + r();
        tube(B, 0, 0.14, -0.08, Math.cos(a) * 0.42, 0, Math.sin(a) * 0.34 - 0.08, 0.05, null, '#6a4c2e', 0.44);
      }
      const vines = d.o.sulurPanjang ? 3 : 2;
      for (let i = 0; i < vines; i++) {
        const pts = [], turns = 2.1 + r() * 0.7, phase = i * 2.2;
        for (let k = 0; k <= 16; k++) {
          const t = k / 16, a = phase + t * turns * Math.PI * 2;
          pts.push([Math.cos(a) * 0.33 + 0.03 * t, h * t, Math.sin(a) * 0.28 - 0.02]);
        }
        spots = spots.concat(vine(B, r, pts, d, color, leafLen, d.o.batangTebal ? 0.04 : 0.024));
      }
      if (d.o.sulurPanjang) for (let i = 0; i < 3; i++) {   // liana menjuntai
        const x = (r() - 0.5) * 1.1;
        spots = spots.concat(vine(B, r, [[x, h * 1.02, 0.12], [x + 0.14, h * 0.72, 0.18],
                                          [x - 0.08, h * 0.42, 0.14], [x + 0.1, h * 0.16, 0.2]],
                                  d, color, leafLen * 0.9, 0.032));
      }
    } else {                                             // tanah: menjalar menyebar
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + r() * 0.6;
        const pts = [];
        for (let k = 0; k <= 5; k++) {
          const t = k / 5, rad = t * w * 0.52;
          pts.push([Math.cos(a + Math.sin(t * 4 + i) * 0.24) * rad, 0.07 + Math.sin(t * Math.PI) * 0.09,
                    Math.sin(a + Math.sin(t * 4 + i) * 0.24) * rad * 0.72]);
        }
        spots = spots.concat(vine(B, r, pts, d, color, leafLen * 1.15, 0.026));
      }
      canopy(B, r, 0, 0.3, 0, w * 0.3, 0.24, w * 0.22, d.daun, color, 62, leafLen * 1.05);
    }
    fruitSet(B, r, d.o.buah, spots.filter(() => r() < 0.5).slice(0, d.o.buah && d.o.buah[1] === 'besar' ? 3 : 8),
             d.o.buah && d.o.buah[1] === 'besar' ? 2.1 : 1.15);
    if (d.o.bunga) {
      const n = d.o.bungaBanyak ? 18 : 9;
      for (const [x, y, z] of spots.filter(() => r() < 0.7).slice(0, n))
        flower(B, r, x, y, z + 0.06, 0.1, d.o.bunga);
    }
  }

  // ---------- API ----------
  const byName = new Map(DAUN100.map((d, i) => [d[0].toLowerCase(), i]));
  function info(i) {
    const d = DAUN100[i];
    return {nomor: i + 1, nama: d[0], kelompok: d[1], bentuk: d[2], daun: d[3],
            tinggi: d[5], lebar: d[6], mode: d[7].mode || null};
  }
  function tanaman(o = {}) {
    let i = null;
    if (o.nomor != null) i = Math.max(1, Math.min(100, o.nomor | 0)) - 1;
    else if (o.variasi != null) i = Math.max(1, Math.min(100, o.variasi | 0)) - 1;
    else if (o.nama) i = byName.get(String(o.nama).toLowerCase()) ?? 0;
    else i = 0;
    const raw = DAUN100[i];
    const d = {nama: raw[0], kelompok: raw[1], bentuk: raw[2], daun: raw[3],
               color: o.color || raw[4], h: raw[5], w: raw[6], o: raw[7]};
    const r = RNG((o.seed ?? 7) * 131 + i * 17 + 5);
    const B = {leaf: bucket(), var: bucket(), bark: bucket(), plain: bucket()};
    const before = new Set(scene.children);
    if (d.bentuk === 'pohon') buildPohon(B, r, d, d.color);
    else if (d.bentuk === 'palem') buildPalem(B, r, d, d.color);
    else if (d.bentuk === 'semak') buildSemak(B, r, d, d.color);
    else if (d.bentuk === 'rumpun') buildRumpun(B, r, d, d.color);
    else if (d.bentuk === 'rambat') buildRambat(B, r, d, d.color, o.mode || d.o.mode || 'dinding');
    else buildKhusus(B, r, d, d.color);
    flush(B);
    const g = new THREE.Group();
    for (const c of [...scene.children]) if (!before.has(c)) g.add(c);
    g.position.set(o.x || 0, o.y || 0, o.z || 0);
    g.rotation.y = o.rotY || 0;
    const s = o.scale == null ? 1 : o.scale;
    if (Array.isArray(s)) g.scale.set(...s); else g.scale.setScalar(s);
    g.userData.tanaman = info(i);
    scene.add(g);
    return g;
  }
  return {
    tanaman,
    daun100: tanaman,
    daftarTanaman: () => DAUN100.map((_, i) => info(i)),
    infoTanaman: q => info(typeof q === 'number' ? q - 1 : byName.get(String(q).toLowerCase()) ?? 0),
  };
}
