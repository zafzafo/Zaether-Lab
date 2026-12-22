import * as THREE from 'three';

export function createLabLobby(scene) {
  const group = new THREE.Group();

  // Floor
  const floorGeo = new THREE.CircleGeometry(28, 64);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x050b16,
    roughness: 0.25,
    metalness: 0.8
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  const grid = new THREE.GridHelper(52, 52, 0x00f0ff, 0x0a2540);
  grid.position.y = 0.02;
  group.add(grid);

  // Futuristic Rotunda Pillars
  const pillarGeo = new THREE.CylinderGeometry(0.28, 0.35, 11, 12);
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x0f1f38,
    metalness: 0.7,
    roughness: 0.3
  });
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const pillar = new THREE.Mesh(pillarGeo, pillarMat);
    pillar.position.set(Math.cos(angle) * 18, 5.5, Math.sin(angle) * 18);
    group.add(pillar);
  }

  // Overhead Glowing Ring
  const ringGeo = new THREE.TorusGeometry(13, 0.14, 16, 80);
  const ringMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 10.5;
  group.add(ring);

  // Central Quantum Core
  const coreGeo = new THREE.IcosahedronGeometry(1.1, 1);
  const coreMat = new THREE.MeshBasicMaterial({ color: 0x00ff9d, wireframe: true });
  const core = new THREE.Mesh(coreGeo, coreMat);
  core.position.set(0, 2.2, 0);
  group.add(core);

  // Interactive Holographic Stations
  const stations = [
    { id: 'dna', label: 'DNA & HYBRID LAB', angle: -Math.PI / 3, color: 0x00f0ff },
    { id: 'enclosure', label: 'BIO-ENCLOSURE DOME', angle: 0, color: 0x00ff9d },
    { id: 'universe', label: 'UNIVERSE SIMULATOR', angle: Math.PI / 3, color: 0xa855f7 }
  ];

  const interactiveMeshes = [];
  for (const st of stations) {
    const radius = 9.5;
    const x = Math.sin(st.angle) * radius;
    const z = -Math.cos(st.angle) * radius;

    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.5, 1.1, 24),
      new THREE.MeshStandardMaterial({ color: 0x0c192c, metalness: 0.8, roughness: 0.2 })
    );
    pedestal.position.set(x, 0.55, z);
    group.add(pedestal);

    const holo = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.85, 0),
      new THREE.MeshBasicMaterial({ color: st.color, wireframe: true })
    );
    holo.position.set(x, 2.3, z);
    holo.userData = { stationId: st.id, label: st.label };
    group.add(holo);
    interactiveMeshes.push(holo);
  }

  scene.add(group);

  return {
    group,
    interactiveMeshes,
    update(dt, elapsed) {
      core.rotation.y += dt * 0.6;
      core.rotation.x += dt * 0.25;
      core.position.y = 2.2 + Math.sin(elapsed * 2) * 0.15;
      for (const m of interactiveMeshes) {
        m.rotation.y += dt * 0.9;
        m.position.y = 2.3 + Math.sin(elapsed * 2.4 + m.position.x) * 0.12;
      }
    }
  };
}
