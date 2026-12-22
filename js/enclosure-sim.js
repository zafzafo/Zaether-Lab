import * as THREE from 'three';
import { buildCreatureMesh } from './hybrid-engine.js';

const BIOMES = {
  savanna: { ground: 0x3f3522, fog: 0x1a150c, accent: 0xd97706 },
  jungle: { ground: 0x0d2b1d, fog: 0x04140e, accent: 0x00ff9d },
  arctic: { ground: 0xcbe4f5, fog: 0x0c1b2a, accent: 0x00f0ff },
  volcanic: { ground: 0x241212, fog: 0x170707, accent: 0xff3b5c }
};

export function createEnclosureSim(scene, onLog) {
  const group = new THREE.Group();
  group.visible = false;

  // Dome Floor
  const groundMat = new THREE.MeshStandardMaterial({
    color: BIOMES.savanna.ground,
    roughness: 0.85,
    metalness: 0.1
  });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(22, 48), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  group.add(ground);

  // Containment Dome Wireframe
  const domeMat = new THREE.MeshBasicMaterial({
    color: 0x00ff9d,
    wireframe: true,
    transparent: true,
    opacity: 0.12
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(22, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    domeMat
  );
  group.add(dome);

  const agents = [];
  let logTimer = 0;

  function setBiome(biomeKey) {
    const b = BIOMES[biomeKey] || BIOMES.savanna;
    groundMat.color.setHex(b.ground);
    domeMat.color.setHex(b.accent);
    onLog(`Biome shifted to ${biomeKey.toUpperCase()}`, 'info');
  }

  function addCreature(specimen) {
    const mesh = buildCreatureMesh(specimen);
    const angle = Math.random() * Math.PI * 2;
    const r = 3 + Math.random() * 12;
    mesh.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
    group.add(mesh);

    const agent = {
      id: `${specimen.id}-${Date.now()}-${Math.random()}`,
      specimen,
      mesh,
      vx: (Math.random() - 0.5) * 2,
      vz: (Math.random() - 0.5) * 2,
      state: 'roaming',
      targetAngle: Math.random() * Math.PI * 2
    };
    agents.push(agent);
    onLog(`${specimen.name} (${specimen.isHybrid ? 'HYBRID' : 'NATIVE'}) released into dome.`, 'info');
    return agent;
  }

  function removeAgent(agentId) {
    const idx = agents.findIndex(a => a.id === agentId);
    if (idx !== -1) {
      group.remove(agents[idx].mesh);
      agents.splice(idx, 1);
    }
  }

  function clear() {
    while (agents.length > 0) {
      const a = agents.pop();
      group.remove(a.mesh);
    }
    onLog('Enclosure purged.', 'warn');
  }

  function update(dt) {
    if (!group.visible) return;
    logTimer += dt;

    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      const speed = 1.2 + ((a.specimen.stats?.speed || 50) / 100) * 3.0;
      const isCarnivore = a.specimen.diet.includes('Carnivore') || a.specimen.diet.includes('Omnivore');

      // Check nearest neighbor for interaction
      let nearest = null;
      let nearestDist = Infinity;
      for (let j = 0; j < agents.length; j++) {
        if (i === j) continue;
        const d = a.mesh.position.distanceTo(agents[j].mesh.position);
        if (d < nearestDist) {
          nearestDist = d;
          nearest = agents[j];
        }
      }

      if (nearest && nearestDist < 8) {
        const dx = nearest.mesh.position.x - a.mesh.position.x;
        const dz = nearest.mesh.position.z - a.mesh.position.z;
        const otherIsPredator = nearest.specimen.diet.includes('Carnivore') &&
          (nearest.specimen.stats?.strength || 50) > (a.specimen.stats?.strength || 50);

        if (otherIsPredator && !isCarnivore) {
          // Flee
          a.targetAngle = Math.atan2(-dz, -dx);
          a.state = 'fleeing';
        } else if (isCarnivore && nearest.specimen.name !== a.specimen.name && nearestDist < 6) {
          // Stalk / Chase
          a.targetAngle = Math.atan2(dz, dx);
          a.state = 'stalking';
        } else {
          a.state = 'observing';
        }
      } else {
        a.state = 'roaming';
        if (Math.random() < 0.02) {
          a.targetAngle += (Math.random() - 0.5) * 1.6;
        }
      }

      const moveSpeed = a.state === 'fleeing' ? speed * 1.45 : a.state === 'stalking' ? speed * 1.2 : speed * 0.7;
      a.mesh.position.x += Math.cos(a.targetAngle) * moveSpeed * dt;
      a.mesh.position.z += Math.sin(a.targetAngle) * moveSpeed * dt;

      // Keep inside dome radius 19
      const distFromCenter = Math.hypot(a.mesh.position.x, a.mesh.position.z);
      if (distFromCenter > 19) {
        a.targetAngle = Math.atan2(-a.mesh.position.z, -a.mesh.position.x);
      }

      // Face movement direction
      a.mesh.rotation.y = -a.targetAngle;
    }

    // Periodic behavioral log
    if (logTimer > 3.5 && agents.length >= 2) {
      logTimer = 0;
      const a = agents[Math.floor(Math.random() * agents.length)];
      const b = agents[Math.floor(Math.random() * agents.length)];
      if (a !== b) {
        if (a.state === 'stalking') {
          onLog(`${a.specimen.name} is stalking ${b.specimen.name}!`, 'danger');
        } else if (a.state === 'fleeing') {
          onLog(`${a.specimen.name} is evading ${b.specimen.name}.`, 'warn');
        } else {
          onLog(`${a.specimen.name} and ${b.specimen.name} are coexisting in the dome.`, 'info');
        }
      }
    }
  }

  scene.add(group);

  return {
    group,
    agents,
    setBiome,
    addCreature,
    removeAgent,
    clear,
    update
  };
}
