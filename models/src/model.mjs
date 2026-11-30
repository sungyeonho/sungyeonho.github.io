// 저폴리 로켓 모델 (단위: mm, 높이 약 120mm)
export function buildRocket(THREE, mats) {
  const g = new THREE.Group();
  const add = (geo, mat, f) => { const m = new THREE.Mesh(geo, mat); f && f(m); m.name = mat.name; g.add(m); return m; };
  const S = 12; // 둘레 분할 수 (저폴리 느낌)
  // 받침대 (육각)
  add(new THREE.CylinderGeometry(30, 32, 6, 6), mats.base, m => m.position.y = 3);
  add(new THREE.CylinderGeometry(9, 11, 6, S), mats.dark, m => m.position.y = 9);
  // 노즐
  add(new THREE.CylinderGeometry(8, 11, 8, S), mats.dark, m => m.position.y = 16);
  // 몸통 (회전체)
  const prof = [[0,20],[13,20],[16,30],[17,45],[17,65],[15.5,80],[12,92],[0,92]].map(p => new THREE.Vector2(p[0], p[1]));
  add(new THREE.LatheGeometry(prof, S), mats.body);
  // 띠
  add(new THREE.CylinderGeometry(17.6, 17.6, 5, S), mats.accent, m => m.position.y = 40);
  // 노즈콘
  const nose = [[0,90],[12.6,90],[10,100],[6,110],[0,118]].map(p => new THREE.Vector2(p[0], p[1]));
  add(new THREE.LatheGeometry(nose, S), mats.accent);
  // 창문
  add(new THREE.TorusGeometry(6, 1.6, 6, S), mats.dark, m => { m.position.set(0, 66, 16.6); m.rotation.x = -0.09; });
  add(new THREE.CircleGeometry(6, S), mats.glass, m => { m.position.set(0, 66, 16.9); m.rotation.x = -0.09; });
  // 날개 3개
  const fin = new THREE.Shape();
  fin.moveTo(0, 0); fin.lineTo(15, -6); fin.lineTo(15, 4); fin.lineTo(0, 30); fin.lineTo(0, 0);
  const finGeo = new THREE.ExtrudeGeometry(fin, { depth: 3, bevelEnabled: false });
  finGeo.translate(13, 0, -1.5);
  for (let i = 0; i < 3; i++) add(finGeo, mats.accent, m => { m.position.y = 22; m.rotation.y = i * Math.PI * 2 / 3 + Math.PI / 2; });
  return g;
}
