import * as THREE from 'three';

export function createUniverseSim(scene, onLog) {
  const group = new THREE.Group();
  group.visible = false;

  let currentScale = 'solar';
  const activeEvents = [];
  const scaleGroups = {
    solar: new THREE.Group(),
    galaxy: new THREE.Group(),
    cosmic: new THREE.Group()
  };

  // --- 1. SOLAR SYSTEM ---
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(2.2, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0xffaa00 })
  );
  scaleGroups.solar.add(sun);

  const planets = [];
  const planetDefs = [
    { r: 4.5, size: 0.3, color: 0x9ca3af, speed: 1.6 },
    { r: 6.5, size: 0.45, color: 0xf59e0b, speed: 1.2 },
    { r: 9.0, size: 0.5, color: 0x3b82f6, speed: 0.95 },
    { r: 11.8, size: 0.4, color: 0xef4444, speed: 0.75 },
    { r: 16.0, size: 1.0, color: 0xd97706, speed: 0.45 }
  ];
  for (const pd of planetDefs) {
    const orbit = new THREE.Mesh(
      new THREE.RingGeometry(pd.r - 0.03, pd.r + 0.03, 64),
      new THREE.MeshBasicMaterial({ color: 0x1e3a5f, side: THREE.DoubleSide })
    );
    orbit.rotation.x = Math.PI / 2;
    scaleGroups.solar.add(orbit);

    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(pd.size, 16, 16),
      new THREE.MeshStandardMaterial({ color: pd.color, roughness: 0.6 })
    );
    scaleGroups.solar.add(mesh);
    planets.push({ mesh, ...pd, angle: Math.random() * Math.PI * 2 });
  }

  // --- 2. GALAXY (SPIRAL) ---
  const starCount = 4500;
  const starGeo = new THREE.BufferGeometry();
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const radius = Math.random() * 24;
    const spin = radius * 0.45;
    const branch = (i % 4) * ((Math.PI * 2) / 4);
    const angle = branch + spin + (Math.random() - 0.5) * 0.5;
    starPos[i * 3] = Math.cos(angle) * radius;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * (1.8 - radius * 0.05);
    starPos[i * 3 + 2] = Math.sin(angle) * radius;

    const c = new THREE.Color().setHSL(0.55 + (radius / 24) * 0.25, 0.85, 0.65);
    starCol[i * 3] = c.r;
    starCol[i * 3 + 1] = c.g;
    starCol[i * 3 + 2] = c.b;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const galaxyPoints = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ size: 0.18, vertexColors: true, transparent: true, opacity: 0.9 })
  );
  scaleGroups.galaxy.add(galaxyPoints);

  // --- 3. COSMIC WEB ---
  const webCount = 3000;
  const webGeo = new THREE.BufferGeometry();
  const webPos = new Float32Array(webCount * 3);
  for (let i = 0; i < webCount; i++) {
    webPos[i * 3] = (Math.random() - 0.5) * 55;
    webPos[i * 3 + 1] = (Math.random() - 0.5) * 35;
    webPos[i * 3 + 2] = (Math.random() - 0.5) * 55;
  }
  webGeo.setAttribute('position', new THREE.BufferAttribute(webPos, 3));
  const webPoints = new THREE.Points(
    webGeo,
    new THREE.PointsMaterial({ size: 0.25, color: 0xa855f7, transparent: true, opacity: 0.8 })
  );
  scaleGroups.cosmic.add(webPoints);

  Object.values(scaleGroups).forEach(g => group.add(g));
  setScale('solar');

  function setScale(scale) {
    currentScale = scale;
    scaleGroups.solar.visible = scale === 'solar';
    scaleGroups.galaxy.visible = scale === 'galaxy';
    scaleGroups.cosmic.visible = scale === 'cosmic';
    onLog(`Observatory scale set to ${scale.toUpperCase()}.`, 'cosmic');
  }

  function triggerEvent(type) {
    const pos = new THREE.Vector3(
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 4,
      (Math.random() - 0.5) * 14
    );

    if (type === 'blackhole') {
      const bh = new THREE.Group();
      const core = new THREE.Mesh(
        new THREE.SphereGeometry(1.1, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0x000000 })
      );
      const disk = new THREE.Mesh(
        new THREE.TorusGeometry(2.1, 0.22, 12, 48),
        new THREE.MeshBasicMaterial({ color: 0xff6b00 })
      );
      disk.rotation.x = Math.PI / 2.4;
      bh.add(core, disk);
      bh.position.copy(pos);
      group.add(bh);
      activeEvents.push({ type, mesh: bh, life: 18 });
      onLog('Singularity spawned! Accretion disk stabilizing.', 'cosmic');
    } else if (type === 'supernova') {
      const wave = new THREE.Mesh(
        new THREE.SphereGeometry(0.5, 24, 24),
        new THREE.MeshBasicMaterial({ color: 0x00f0ff, wireframe: true, transparent: true, opacity: 0.9 })
      );
      wave.position.copy(pos);
      group.add(wave);
      activeEvents.push({ type, mesh: wave, life: 6 });
      onLog('SUPERNOVA DETONATION! Expanding shockwave.', 'danger');
    } else if (type === 'collision') {
      const miniGal = galaxyPoints.clone();
      miniGal.scale.setScalar(0.55);
      miniGal.position.set(14, 2, -10);
      group.add(miniGal);
      activeEvents.push({ type, mesh: miniGal, life: 15 });
      onLog('Andromeda-class galaxy collision initiated!', 'cosmic');
    } else if (type === 'neutron') {
      const pair = new THREE.Group();
      const n1 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), new THREE.MeshBasicMaterial({ color: 0x00f0ff }));
      const n2 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      n1.position.x = 1.5;
      n2.position.x = -1.5;
      pair.add(n1, n2);
      pair.position.copy(pos);
      group.add(pair);
      activeEvents.push({ type, mesh: pair, life: 10 });
      onLog('Binary Neutron Star inspiral & kilonova!', 'cosmic');
    } else if (type === 'wormhole') {
      const portal = new THREE.Mesh(
        new THREE.TorusGeometry(2.2, 0.35, 16, 48),
        new THREE.MeshBasicMaterial({ color: 0xa855f7, wireframe: true })
      );
      portal.position.copy(pos);
      group.add(portal);
      activeEvents.push({ type, mesh: portal, life: 14 });
      onLog('Einstein-Rosen Bridge (Wormhole) opened.', 'cosmic');
    } else if (type === 'darkenergy') {
      const surge = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.5, 2),
        new THREE.MeshBasicMaterial({ color: 0x7c3aed, wireframe: true, transparent: true, opacity: 0.65 })
      );
      group.add(surge);
      activeEvents.push({ type, mesh: surge, life: 8 });
      onLog('Dark Energy surge accelerating cosmic expansion!', 'warn');
    }
  }

  function reset() {
    while (activeEvents.length > 0) {
      const ev = activeEvents.pop();
      group.remove(ev.mesh);
    }
    onLog('Cosmic timeline reset.', 'info');
  }

  function update(dt) {
    if (!group.visible) return;

    if (currentScale === 'solar') {
      for (const p of planets) {
        p.angle += dt * p.speed * 0.5;
        p.mesh.position.set(Math.cos(p.angle) * p.r, 0, Math.sin(p.angle) * p.r);
      }
    } else if (currentScale === 'galaxy') {
      galaxyPoints.rotation.y += dt * 0.08;
    } else {
      webPoints.rotation.y += dt * 0.03;
    }

    for (let i = activeEvents.length - 1; i >= 0; i--) {
      const ev = activeEvents[i];
      ev.life -= dt;
      if (ev.type === 'supernova' || ev.type === 'darkenergy') {
        ev.mesh.scale.addScalar(dt * 3.2);
        ev.mesh.material.opacity = Math.max(0, ev.life / 8);
      } else if (ev.type === 'blackhole' || ev.type === 'wormhole') {
        ev.mesh.rotation.y += dt * 1.8;
        ev.mesh.rotation.z += dt * 0.6;
      } else if (ev.type === 'neutron') {
        ev.mesh.rotation.y += dt * 7.5;
      } else if (ev.type === 'collision') {
        ev.mesh.position.lerp(new THREE.Vector3(0, 0, 0), dt * 0.25);
        ev.mesh.rotation.y += dt * 0.4;
      }

      if (ev.life <= 0) {
        group.remove(ev.mesh);
        activeEvents.splice(i, 1);
      }
    }
  }

  scene.add(group);

  return {
    group,
    setScale,
    triggerEvent,
    reset,
    update
  };
}
