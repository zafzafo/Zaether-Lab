import * as THREE from 'three';

export function synthesizeHybrid(speciesList) {
  if (!speciesList || speciesList.length < 2) {
    throw new Error('Select at least 2 species to synthesize a hybrid.');
  }

  // Generate hybrid name & scientific designation
  const nameParts = speciesList.map((s, i) => {
    const words = s.name.split(' ');
    const w = words[words.length - 1];
    if (i === 0) return w.slice(0, Math.ceil(w.length * 0.55));
    if (i === speciesList.length - 1) return w.slice(Math.floor(w.length * 0.4));
    return w.slice(1, 4);
  });
  const hybridName = nameParts.join('').replace(/[^a-zA-Z]/g, '');
  const formattedName = hybridName.charAt(0).toUpperCase() + hybridName.slice(1).toLowerCase();

  const sciParts = speciesList.map(s => s.scientific.split(' ')[0].slice(0, 4).toLowerCase());
  const scientific = `Hybrida ${sciParts.join('-')}ensis`;

  // Average & boost stats (multi-genome synergy)
  const statKeys = ['strength', 'speed', 'intelligence', 'armor', 'agility', 'size'];
  const stats = {};
  const synergyBonus = Math.min(18, (speciesList.length - 1) * 3);
  for (const k of statKeys) {
    const maxVal = Math.max(...speciesList.map(s => s.stats[k]));
    const avgVal = speciesList.reduce((acc, s) => acc + s.stats[k], 0) / speciesList.length;
    stats[k] = Math.min(100, Math.round(avgVal * 0.6 + maxVal * 0.4 + synergyBonus * 0.5));
  }

  // Diet & Temperament
  const hasCarnivore = speciesList.some(s => s.diet === 'Carnivore');
  const hasHerbivore = speciesList.some(s => s.diet === 'Herbivore');
  const diet = hasCarnivore && hasHerbivore ? 'Omnivore (Apex)' : hasCarnivore ? 'Hyper-Carnivore' : 'Mega-Herbivore';

  const temperament =
    stats.strength > 85 && hasCarnivore ? 'Hyper-Aggressive / Apex Territorial' :
    stats.intelligence > 82 ? 'Calculated / Pack-Tactical' :
    hasHerbivore && stats.armor > 75 ? 'Defensive Juggernaut' : 'Curious / Opportunistic';

  // Morphology
  const wings = speciesList.some(s => s.wings);
  const horns = speciesList.some(s => s.horns);
  const tail = speciesList.some(s => s.tail);
  const fins = speciesList.some(s => s.fins);
  const limbs = Math.max(...speciesList.map(s => s.limbs));

  // Blend colors
  const primaryColor = speciesList[0].color;
  const accentColor = speciesList[speciesList.length - 1].accent;

  // Combine traits (pick top unique traits)
  const allTraits = [...new Set(speciesList.flatMap(s => s.traits))];
  const selectedTraits = allTraits.slice(0, Math.min(6, allTraits.length));

  const lifespan = Math.round(25 + stats.size * 0.6 + stats.armor * 0.4);

  return {
    id: `hybrid-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    isHybrid: true,
    name: formattedName,
    scientific,
    parents: speciesList.map(s => s.name),
    genomeCount: speciesList.length,
    diet,
    temperament,
    lifespan: `${lifespan}–${lifespan + 20} years`,
    stats,
    traits: selectedTraits,
    color: primaryColor,
    accent: accentColor,
    wings,
    horns,
    tail,
    fins,
    limbs
  };
}

// Procedural AI Concept Art Generator on Canvas
export function renderHybridAIArt(hybrid, canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  // Deep sci-fi studio backdrop
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.7);
  bg.addColorStop(0, '#0c2340');
  bg.addColorStop(0.6, '#050d1a');
  bg.addColorStop(1, '#02040a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Grid lines
  ctx.strokeStyle = 'rgba(0, 240, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 24) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 24) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  const primaryHex = '#' + hybrid.color.toString(16).padStart(6, '0');
  const accentHex = '#' + hybrid.accent.toString(16).padStart(6, '0');

  ctx.save();
  ctx.translate(w * 0.5, h * 0.54);

  // Aura glow
  const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 125);
  aura.addColorStop(0, accentHex + '44');
  aura.addColorStop(1, 'transparent');
  ctx.fillStyle = aura;
  ctx.beginPath(); ctx.arc(0, 0, 125, 0, Math.PI * 2); ctx.fill();

  // Wings if present
  if (hybrid.wings) {
    ctx.fillStyle = accentHex + 'aa';
    ctx.strokeStyle = '#00f0ff';
    ctx.lineWidth = 1.5;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 18, -15);
      ctx.quadraticCurveTo(dir * 130, -110, dir * 155, -20);
      ctx.quadraticCurveTo(dir * 95, 10, dir * 22, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Tail if present
  if (hybrid.tail) {
    ctx.strokeStyle = primaryHex;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-40, 25);
    ctx.bezierCurveTo(-110, 45, -135, -10, -105, -45);
    ctx.stroke();
  }

  // Torso
  ctx.fillStyle = primaryHex;
  ctx.beginPath();
  ctx.ellipse(0, 8, 56, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Head
  ctx.fillStyle = primaryHex;
  ctx.beginPath();
  ctx.arc(46, -26, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Horns if present
  if (hybrid.horns) {
    ctx.fillStyle = accentHex;
    for (const offset of [-8, 8]) {
      ctx.beginPath();
      ctx.moveTo(46 + offset, -48);
      ctx.lineTo(54 + offset * 1.4, -82);
      ctx.lineTo(56 + offset, -46);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Glowing Eye
  ctx.fillStyle = '#00ff9d';
  ctx.shadowColor = '#00ff9d';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(56, -30, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Limbs
  const limbCount = Math.min(6, Math.max(2, hybrid.limbs || 2));
  ctx.strokeStyle = primaryHex;
  ctx.lineWidth = 9;
  for (let i = 0; i < limbCount; i++) {
    const x = -32 + (i / (limbCount - 1)) * 64;
    ctx.beginPath();
    ctx.moveTo(x, 32);
    ctx.lineTo(x + (i % 2 === 0 ? -8 : 8), 76);
    ctx.stroke();
  }

  ctx.restore();

  // HUD Frame text
  ctx.fillStyle = '#00f0ff';
  ctx.font = '600 11px "JetBrains Mono", monospace';
  ctx.fillText(`AI-SYNTH // ${hybrid.name.toUpperCase()}`, 14, 22);
  ctx.fillStyle = '#00ff9d';
  ctx.fillText(`GENOMES: ${hybrid.genomeCount} | CONFIDENCE: 99.4%`, 14, h - 14);
}

// Procedural 3D Creature Mesh Builder (Three.js)
export function buildCreatureMesh(creature) {
  const group = new THREE.Group();
  const scale = 0.55 + ((creature.stats?.size || 60) / 100) * 0.9;

  const mainMat = new THREE.MeshStandardMaterial({
    color: creature.color ?? 0x00f0ff,
    roughness: 0.45,
    metalness: 0.25
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: creature.accent ?? 0x00ff9d,
    roughness: 0.3,
    metalness: 0.4,
    emissive: creature.accent ?? 0x00ff9d,
    emissiveIntensity: 0.18
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x00ff9d });

  // Torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.9, 8, 16), mainMat);
  torso.rotation.z = Math.PI / 2;
  torso.position.y = 0.75;
  torso.castShadow = true;
  group.add(torso);

  // Head
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), mainMat);
  head.position.set(0.75, 1.0, 0);
  head.castShadow = true;
  group.add(head);

  // Eyes
  for (const z of [-0.14, 0.14]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeMat);
    eye.position.set(1.0, 1.08, z);
    group.add(eye);
  }

  // Horns
  if (creature.horns) {
    for (const z of [-0.14, 0.14]) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.42, 8), accentMat);
      horn.position.set(0.78, 1.38, z);
      horn.rotation.z = -0.35;
      group.add(horn);
    }
  }

  // Wings
  if (creature.wings) {
    for (const dir of [-1, 1]) {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 1.15), accentMat);
      wing.position.set(0.05, 1.05, dir * 0.85);
      wing.rotation.x = dir * 0.28;
      group.add(wing);
    }
  }

  // Tail
  if (creature.tail) {
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.95, 8), mainMat);
    tail.rotation.z = Math.PI / 2 + 0.3;
    tail.position.set(-0.95, 0.72, 0);
    group.add(tail);
  }

  // Limbs
  const limbCount = Math.min(6, Math.max(2, creature.limbs || 2));
  for (let i = 0; i < limbCount; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const xPos = -0.35 + Math.floor(i / 2) * 0.45;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.65, 8), mainMat);
    leg.position.set(xPos, 0.32, side * 0.3);
    leg.castShadow = true;
    group.add(leg);
  }

  group.scale.setScalar(scale);
  return group;
}
