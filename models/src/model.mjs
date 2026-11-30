// 로켓 마크 II (단위: mm, 받침대 포함 높이 약 135mm, 3D 프린팅 가능한 한 덩어리)
// 각 부품의 userData.ex 는 분해도에서 움직일 방향, userData.pad 는 발사 때 땅에 남는 부품
export function buildRocket(THREE, mats) {
  const g = new THREE.Group();
  const V = (x, y) => new THREE.Vector2(x, y);
  const S = 20; // 둘레 분할 수
  const add = (obj, ex = [0, 0, 0], pad = false, name = '') => {
    if (!obj.isObject3D) obj = new THREE.Mesh(obj[0], obj[1]);
    obj.userData.ex = ex; obj.userData.pad = pad; obj.name = name; g.add(obj); return obj;
  };
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); return m; };
  // 몸통 단면 (높이 y, 반지름 r)
  const BODY = [[24, 12], [28, 15], [36, 17.5], [70, 18], [86, 16.5], [98, 12.6]];
  const r = y => { for (let i = 1; i < BODY.length; i++) { const [y0, r0] = BODY[i - 1], [y1, r1] = BODY[i]; if (y <= y1) return r0 + (r1 - r0) * Math.max(0, y - y0) / (y1 - y0); } return BODY[BODY.length - 1][1]; };
  const slope = y => (r(y + 1) - r(y - 1)) / 2;

  // 받침대 + 기둥 (기둥이 노즐을 받쳐서 프린팅 때 한 덩어리가 됨)
  const base = new THREE.Group();
  base.add(mesh(new THREE.CylinderGeometry(30, 33, 6, 6), mats.base, 0, 3));
  base.add(mesh(new THREE.CylinderGeometry(25, 25, 1.2, 6), mats.dark, 0, 6.6));
  base.add(mesh(new THREE.CylinderGeometry(8.4, 6, 6, S), mats.dark, 0, 9));
  add(base, [0, -16, 0], true, '받침대');

  // 노즐 (속이 빈 종 모양)
  const bell = [[6, 20], [7.6, 15], [10.5, 10], [11.2, 9.2], [9.6, 9.6], [6.6, 15], [5.2, 20], [6, 20]].map(p => V(p[0], p[1]));
  add([new THREE.LatheGeometry(bell, S), mats.metal], [0, -26, 0], false, '노즐');
  add([new THREE.CylinderGeometry(12.2, 11, 5, S), mats.dark], [0, -12, 0], false, '엔진 스커트').position.y = 21.5;

  // 몸통
  add([new THREE.LatheGeometry([V(0, 24), ...BODY.map(([y, rr]) => V(rr, y)), V(0, 98)], S), mats.body], [0, 0, 0], false, '몸통');
  const band = (y, h, mat, name, out = 0.45) => add([new THREE.CylinderGeometry(r(y + h / 2) + out, r(y - h / 2) + out, h, S), mat], [0, 0, 0], false, name).position.y = y;
  band(44, 6, mats.accent, '띠');
  band(33, 2, mats.accent, '아래 띠');
  band(62, 0.7, mats.dark, '패널 선');
  band(80, 0.7, mats.dark, '패널 선');
  band(92, 1.2, mats.dark, '노즈 이음새');

  // 노즈콘 + 안테나
  add([new THREE.LatheGeometry([V(0, 97.5), V(12.9, 97.5), V(10.8, 106), V(7.2, 114), V(3.2, 120), V(0, 123)], S), mats.accent], [0, 24, 0], false, '노즈콘');
  const ant = new THREE.Group();
  ant.add(mesh(new THREE.CylinderGeometry(0.8, 1.1, 10, 8), mats.metal, 0, 127));
  ant.add(mesh(new THREE.SphereGeometry(1.8, 8, 6), mats.accent, 0, 132.5));
  add(ant, [0, 36, 0], false, '안테나');

  // 둥근 창 (볼트 8개 포함)
  const port = (y, size) => {
    const p = new THREE.Group(); p.position.set(0, y, r(y)); p.rotation.x = Math.atan(slope(y));
    p.add(mesh(new THREE.CircleGeometry(size, S), mats.glass, 0, 0, 0.4));
    p.add(mesh(new THREE.TorusGeometry(size, 1.4, 6, S), mats.dark, 0, 0, 0.6));
    const bolt = new THREE.SphereGeometry(0.55, 6, 4);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.add(mesh(bolt, mats.metal, Math.cos(a) * size, Math.sin(a) * size, 1.9)); }
    add(p, [0, 0, 10], false, '창문');
  };
  port(76, 5.5); port(58, 4);

  // 뒤쪽 해치
  const hatch = new THREE.Group();
  hatch.add(mesh(new THREE.BoxGeometry(10, 15, 1), mats.panel, 0, 52, -r(52) - 0.1));
  hatch.add(mesh(new THREE.BoxGeometry(4, 1, 1.2), mats.dark, 0, 48, -r(52) - 0.8));
  add(hatch, [0, 0, -10], false, '해치');

  // 자세제어 분사구 4개 + 날개 4개 (창문을 피해 45도 방향)
  const rcs = new THREE.BoxGeometry(2.4, 4, 2.4);
  const fin = new THREE.Shape();
  fin.moveTo(0, 0); fin.lineTo(16, -8); fin.lineTo(19, -8); fin.lineTo(17, 0); fin.lineTo(5, 26); fin.lineTo(0, 30); fin.lineTo(0, 0);
  const finGeo = new THREE.ExtrudeGeometry(fin, { depth: 2.6, bevelEnabled: true, bevelThickness: 0.5, bevelSize: 0.5, bevelSegments: 1 });
  finGeo.translate(14, 0, -1.3);
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2 + Math.PI / 4, dx = Math.cos(a), dz = -Math.sin(a);
    const f = add([finGeo, mats.accent], [dx * 14, -6, dz * 14], false, '날개');
    f.position.y = 27; f.rotation.y = a;
    const R = r(88) + 0.6;
    add([rcs, mats.dark], [dx * 8, 4, dz * 8], false, '분사구').position.set(dx * R, 88, dz * R);
  }
  return g;
}
